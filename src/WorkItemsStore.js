'use strict';

const ITEMS_TABLE = 'plugin_workitems_plugin__items';
const COMMENTS_TABLE = 'plugin_workitems_plugin__comments';
const TRANSITIONS_TABLE = 'plugin_workitems_plugin__transitions';
const COUNTERS_TABLE = 'plugin_workitems_plugin__counters';

/**
 * WorkItemsStore - SQLite repository with optimistic version checks, idempotent
 * `exchangeId` handling, and config-driven issue types/statuses/priorities.
 */
class WorkItemsStore {
  constructor(context) {
    this.context = context;
    this.seenExchanges = new Set();
    this.writeQueue = Promise.resolve();
  }

  async getMeta() {
    const get = async (k, fallback) => {
      if (!this.context.settings || typeof this.context.settings.get !== 'function') return fallback;
      try {
        const val = await this.context.settings.get(k);
        return typeof val === 'string' && val.trim() ? val.trim() : fallback;
      } catch {
        return fallback;
      }
    };
    const keyPrefix = (await get('keyPrefix', 'WI')).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'WI';
    const issueTypes = (await get('issueTypesCsv', 'Bug,Story,Task,Epic,Sub-task')).split(',').map((s) => s.trim()).filter(Boolean);
    const statuses = (await get('statusesCsv', 'Backlog,In Progress,In Review,Done')).split(',').map((s) => s.trim()).filter(Boolean);
    const priorities = (await get('prioritiesCsv', 'Low,Medium,High,Critical')).split(',').map((s) => s.trim()).filter(Boolean);
    return { keyPrefix, issueTypes, statuses, priorities };
  }

  enqueue(fn) {
    const task = this.writeQueue.then(fn, fn);
    this.writeQueue = task.catch(() => undefined);
    return task;
  }

  async nextKey(_projectName, prefix) {
    const existingItems = await this.context.db.select(ITEMS_TABLE, {}, 500);
    let maxExisting = 0;
    const prefixUpper = `${prefix}-`;
    for (const item of existingItems) {
      const k = String(item.item_key || '');
      if (k.startsWith(prefixUpper)) {
        const num = Number(k.slice(prefixUpper.length));
        if (Number.isFinite(num) && num > maxExisting) maxExisting = num;
      }
    }
    const rows = await this.context.db.select(COUNTERS_TABLE, { project_name: '_global' }, 1);
    const nextNum = Math.max(rows[0] ? Number(rows[0].next_n || 1) : 1, maxExisting + 1);
    await this.context.db.upsert(COUNTERS_TABLE, { project_name: '_global', next_n: nextNum + 1 });
    return `${prefix}-${nextNum}`;
  }

  async createItem(input = {}) {
    return this.enqueue(async () => {
      if (input.exchangeId && this.seenExchanges.has(`create:${input.exchangeId}`)) {
        return { ok: true, idempotent: true };
      }
      if (input.exchangeId) this.seenExchanges.add(`create:${input.exchangeId}`);

      const meta = await this.getMeta();
      const proj = String(input.projectName || 'default').trim() || 'default';
      const itemKey = await this.nextKey(proj, meta.keyPrefix);
      const type = meta.issueTypes.includes(input.type) ? input.type : meta.issueTypes[2] || meta.issueTypes[0];
      const status = meta.statuses.includes(input.status) ? input.status : meta.statuses[0];
      const priority = meta.priorities.includes(input.priority) ? input.priority : meta.priorities[1] || 'Medium';
      const now = Date.now();
      const row = {
        id: `wi-${proj}-${itemKey}-${now.toString(36)}`,
        item_key: itemKey,
        project_name: proj,
        type,
        title: String(input.title || 'Untitled Work Item').trim(),
        description_md: String(input.description || input.description_md || '').trim(),
        status,
        priority,
        assignee_id: String(input.assigneeId || input.assignee || '').trim(),
        assignee_name: String(input.assigneeName || input.assignee || '').trim(),
        reporter_id: String(input.reporterId || 'user').trim(),
        parent_key: String(input.parentKey || '').trim(),
        labels_json: JSON.stringify(Array.isArray(input.labels) ? input.labels : []),
        conversation_id: String(input.conversationId || '').trim(),
        external_ref_json: JSON.stringify(input.externalRef || {}),
        version: 1,
        created_at: now,
        updated_at: now,
      };
      await this.context.db.upsert(ITEMS_TABLE, row);
      return { ok: true, item: this.mapItem(row) };
    });
  }

  async updateItem(input = {}) {
    return this.enqueue(async () => {
      const existing = await this.findRawItem(input.itemKey || input.key);
      if (!existing) return { ok: false, error: `Work item "${input.itemKey || input.key}" not found.` };
      if (input.expectedVersion !== undefined && Number(existing.version) !== Number(input.expectedVersion)) {
        return { ok: false, error: `VERSION_CONFLICT: expected v${input.expectedVersion}, found v${existing.version}.` };
      }

      const meta = await this.getMeta();
      const next = {
        ...existing,
        title: input.title !== undefined ? String(input.title).trim() : existing.title,
        description_md:
          input.description !== undefined || input.description_md !== undefined
            ? String(input.description ?? input.description_md).trim()
            : existing.description_md,
        type: input.type && meta.issueTypes.includes(input.type) ? input.type : existing.type,
        priority: input.priority && meta.priorities.includes(input.priority) ? input.priority : existing.priority,
        parent_key: input.parentKey !== undefined ? String(input.parentKey).trim() : existing.parent_key,
        labels_json: input.labels !== undefined ? JSON.stringify(input.labels) : existing.labels_json,
        external_ref_json:
          input.externalRef !== undefined ? JSON.stringify(input.externalRef) : existing.external_ref_json,
        version: Number(existing.version || 1) + 1,
        updated_at: Date.now(),
      };
      await this.context.db.upsert(ITEMS_TABLE, next);
      return { ok: true, item: this.mapItem(next) };
    });
  }

  async assignItem(input = {}) {
    return this.enqueue(async () => {
      const existing = await this.findRawItem(input.itemKey || input.key);
      if (!existing) return { ok: false, error: `Work item "${input.itemKey || input.key}" not found.` };

      const assigneeName = String(input.assigneeName || input.assignee || '').trim();
      const assigneeId = String(input.assigneeId || assigneeName).trim();
      const next = {
        ...existing,
        assignee_id: assigneeId,
        assignee_name: assigneeName || assigneeId,
        version: Number(existing.version || 1) + 1,
        updated_at: Date.now(),
      };
      await this.context.db.upsert(ITEMS_TABLE, next);
      return { ok: true, item: this.mapItem(next) };
    });
  }

  async transitionItem(input = {}) {
    return this.enqueue(async () => {
      if (input.exchangeId && this.seenExchanges.has(`trans:${input.exchangeId}:${input.itemKey || input.key}`)) {
        return { ok: true, idempotent: true };
      }
      const existing = await this.findRawItem(input.itemKey || input.key);
      if (!existing) return { ok: false, error: `Work item "${input.itemKey || input.key}" not found.` };

      const meta = await this.getMeta();
      const targetStatus = String(input.toStatus || input.status || '').trim();
      if (!meta.statuses.includes(targetStatus)) {
        return { ok: false, error: `Invalid status "${targetStatus}". Allowed: ${meta.statuses.join(', ')}.` };
      }

      const now = Date.now();
      const fromStatus = String(existing.status || meta.statuses[0]);
      const next = {
        ...existing,
        status: targetStatus,
        version: Number(existing.version || 1) + 1,
        updated_at: now,
      };
      await this.context.db.upsert(ITEMS_TABLE, next);
      await this.context.db.upsert(TRANSITIONS_TABLE, {
        id: `tr-${existing.item_key}-${now.toString(36)}`,
        item_key: existing.item_key,
        from_status: fromStatus,
        to_status: targetStatus,
        actor_id: String(input.actorId || 'user'),
        exchange_id: String(input.exchangeId || ''),
        created_at: now,
      });
      if (input.exchangeId) this.seenExchanges.add(`trans:${input.exchangeId}:${existing.item_key}`);
      return { ok: true, fromStatus, toStatus: targetStatus, item: this.mapItem(next) };
    });
  }

  async addComment(input = {}) {
    return this.enqueue(async () => {
      const key = String(input.itemKey || input.key || '').trim();
      if (!key) return { ok: false, error: 'itemKey is required.' };
      if (input.exchangeId && this.seenExchanges.has(`cmt:${input.exchangeId}:${key}`)) {
        return { ok: true, idempotent: true };
      }
      const existing = await this.findRawItem(key);
      if (!existing) return { ok: false, error: `Work item "${key}" not found.` };

      const body = String(input.body || input.comment || '').trim();
      if (!body) return { ok: false, error: 'Comment body is required.' };
      const now = Date.now();
      const commentRow = {
        id: `wic-${key}-${now.toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        item_key: existing.item_key,
        author_id: String(input.authorId || 'user'),
        author_name: String(input.authorName || input.authorId || 'You'),
        body_md: body,
        exchange_id: String(input.exchangeId || ''),
        created_at: now,
      };
      await this.context.db.upsert(COMMENTS_TABLE, commentRow);
      if (input.exchangeId) this.seenExchanges.add(`cmt:${input.exchangeId}:${existing.item_key}`);
      return { ok: true, comment: commentRow };
    });
  }

  async getItemDetails(key) {
    const raw = await this.findRawItem(key);
    if (!raw) return null;
    const [comments, transitions] = await Promise.all([
      this.context.db.select(COMMENTS_TABLE, { item_key: raw.item_key }, 100),
      this.context.db.select(TRANSITIONS_TABLE, { item_key: raw.item_key }, 100),
    ]);
    return {
      ...this.mapItem(raw),
      comments: comments.sort((a, b) => Number(a.created_at || 0) - Number(b.created_at || 0)),
      transitions: transitions.sort((a, b) => Number(a.created_at || 0) - Number(b.created_at || 0)),
    };
  }

  async searchItems(filter = {}) {
    const where = {};
    if (filter.projectName) where.project_name = String(filter.projectName);
    if (filter.status) where.status = String(filter.status);
    if (filter.type) where.type = String(filter.type);
    const limit = Math.min(Number(filter.limit) || 50, 100);
    const rows = await this.context.db.select(ITEMS_TABLE, where, limit);
    let mapped = rows.map((r) => this.mapItem(r));
    if (filter.assignee) {
      const target = String(filter.assignee).toLowerCase();
      mapped = mapped.filter(
        (i) => i.assigneeName.toLowerCase().includes(target) || i.assigneeId.toLowerCase().includes(target)
      );
    }
    if (filter.text) {
      const q = String(filter.text).toLowerCase();
      mapped = mapped.filter(
        (i) =>
          i.key.toLowerCase().includes(q) ||
          i.title.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q)
      );
    }
    return mapped.sort((a, b) => b.updatedAt - a.updatedAt);
  }

  async findRawItem(key) {
    const clean = String(key || '').trim();
    if (!clean) return null;
    const rows = await this.context.db.select(ITEMS_TABLE, { item_key: clean }, 1);
    return rows[0] || null;
  }

  mapItem(r) {
    let labels = [];
    let externalRef = {};
    try { labels = JSON.parse(r.labels_json || '[]'); } catch { labels = []; }
    try { externalRef = JSON.parse(r.external_ref_json || '{}'); } catch { externalRef = {}; }
    return {
      id: String(r.id),
      key: String(r.item_key),
      projectName: String(r.project_name || 'default'),
      type: String(r.type || 'Task'),
      title: String(r.title || ''),
      description: String(r.description_md || ''),
      status: String(r.status || 'Backlog'),
      priority: String(r.priority || 'Medium'),
      assigneeId: String(r.assignee_id || ''),
      assigneeName: String(r.assignee_name || ''),
      reporterId: String(r.reporter_id || 'user'),
      parentKey: String(r.parent_key || ''),
      labels: Array.isArray(labels) ? labels : [],
      conversationId: String(r.conversation_id || ''),
      externalRef: externalRef && typeof externalRef === 'object' ? externalRef : {},
      version: Number(r.version || 1),
      createdAt: Number(r.created_at || 0),
      updatedAt: Number(r.updated_at || 0),
    };
  }
}

module.exports = { WorkItemsStore };
