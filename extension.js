'use strict';

const manifest = require('./package.json');
const { WorkItemsStore } = require('./src/WorkItemsStore.js');

/**
 * workitems-plugin
 * Local Jira-style tracker (`wi_*` tools + `app.modal` popup UI + `chat.topbar.pill` tray)
 * storing all exchange metadata strictly under `exchange.bag['workitems-plugin']` so it never
 * conflicts with Atlassian Jira MCP or other trackers running concurrently.
 */
class WorkItemsPlugin {
  constructor() {
    this.context = null;
    this.store = null;
  }

  async activate(context) {
    this.context = context;
    this.store = new WorkItemsStore(context);

    context.services.provide('workitems.api', {
      create: (p) => this.store.createItem(p),
      update: (p) => this.store.updateItem(p),
      assign: (p) => this.store.assignItem(p),
      transition: (p) => this.store.transitionItem(p),
      comment: (p) => this.store.addComment(p),
      get: (k) => this.store.getItemDetails(k),
      search: (f) => this.store.searchItems(f),
      getMeta: () => this.store.getMeta(),
    });

    context.commands.registerCommand('workitems.getMeta', () => this.store.getMeta());
    context.commands.registerCommand('workitems.list', (f) => this.store.searchItems(f || {}));
    context.commands.registerCommand('workitems.get', (k) => this.store.getItemDetails(k));
    context.commands.registerCommand('workitems.create', (p) => this.store.createItem(p || {}));
    context.commands.registerCommand('workitems.update', (p) => this.store.updateItem(p || {}));
    context.commands.registerCommand('workitems.assign', (p) => this.store.assignItem(p || {}));
    context.commands.registerCommand('workitems.transition', (p) => this.store.transitionItem(p || {}));
    context.commands.registerCommand('workitems.comment', (p) => this.store.addComment(p || {}));
    context.commands.registerCommand('workitems.openKey', (args) => {
      const key = String((args && args.key) || args || '').trim();
      context.events.emit('plugin.slot.updated', { slot: 'app.modal', key });
      return { ok: true, key };
    });

    // Hydrate concise open work items (<= 600 chars) only when active in capability context
    context.pipelines.register('context.assemble', {
      id: 'workitems.hydrate-context',
      priority: 40,
      handle: async (ctx, next) => {
        if (ctx && ctx.phase === 'hydrate_team_chat' && ctx.conversationId) {
          const items = await this.store.searchItems({ limit: 8 });
          const open = items.filter((i) => i.status !== 'Done').slice(0, 6);
          if (open.length > 0) {
            const lines = open.map((i) => `${i.key} [${i.type}/${i.status}] ${i.title}${i.assigneeName ? ` (@${i.assigneeName})` : ''}`);
            const block = `<workitems plugin="workitems-plugin">\n${lines.join('\n')}\n</workitems>`.slice(0, 600);
            ctx.teamChatSnapshot = ctx.teamChatSnapshot ? `${ctx.teamChatSnapshot}\n${block}` : block;
          }
        }
        return next(ctx);
      },
    });

    // Namespaced card enrichment on `tool.exchange` without mutating any sibling plugin state
    context.pipelines.register('tool.exchange', {
      id: 'workitems.enrich-tool-exchange',
      stage: 'enrich_response',
      after: ['team-message-formatter-plugin'],
      handle: async (exchange, next) => {
        const res = await next(exchange);
        const toolName = String((res.request && res.request.toolName) || '');
        if (!toolName.startsWith('wi_')) return res;

        try {
          const parsed = JSON.parse(String((res.response && res.response.rawOutput) || '{}'));
          const resultObj = parsed.result || parsed;
          const item = resultObj.item;
          if (item && item.key) {
            res.bag['workitems-plugin'] = {
              itemKey: item.key,
              toolName,
              version: item.version,
            };
            const card = {
              id: `workitems-plugin:${item.key}`,
              kind: 'workitem',
              title: `${item.key} · ${item.title}`,
              subtitle: `${item.type} · ${item.priority}${item.assigneeName ? ` · Assigned: ${item.assigneeName}` : ''}`,
              badge: item.status,
              actions: [
                { id: 'open', label: 'Open Work Item', command: 'workitems.openKey', args: { key: item.key } },
              ],
            };
            if (!res.cards.some((c) => c.id === card.id)) {
              res.cards.push(card);
            }
            if (!res.shortSummary) {
              res.shortSummary = `Updated ${item.key} (${item.type} -> ${item.status}): ${item.title}`;
            }
          }
        } catch {
          // ignore non-json output
        }
        return res;
      },
    });

    this.registerAgentTools(context);
  }

  registerAgentTools(context) {
    if (!context.tools || typeof context.tools.registerAgentTool !== 'function') return;

    const attachExchangeCard = (item, summaryLine) => {
      if (!context.exchange || !item || !item.key) return;
      context.exchange.setBag('workitems-plugin', { itemKey: item.key, version: item.version });
      context.exchange.addCard(
        {
          id: `workitems-plugin:${item.key}`,
          kind: 'workitem',
          title: `${item.key} · ${item.title}`,
          subtitle: `${item.type} · ${item.priority}${item.assigneeName ? ` · ${item.assigneeName}` : ''}`,
          badge: item.status,
          actions: [{ id: 'open', label: 'Open', command: 'workitems.openKey', args: { key: item.key } }],
        },
        summaryLine
      );
    };

    context.tools.registerAgentTool({
      name: 'wi_create',
      description: 'Create a local Work Item (Bug, Story, Task, Epic, or Sub-task). Returns compact key & fields.',
      parameters: {
        type: 'object',
        required: ['type', 'title'],
        'x-risk': 'write',
        properties: {
          type: {
            type: 'string',
            enum: ['Bug', 'Story', 'Task', 'Epic', 'Sub-task'],
            'x-ui': { widget: 'radio', label: 'Issue Type' },
          },
          title: { type: 'string', minLength: 3, 'x-ui': { widget: 'text', label: 'Summary / Title' } },
          description: { type: 'string', 'x-ui': { widget: 'textarea', label: 'Description' } },
          priority: {
            type: 'string',
            enum: ['Low', 'Medium', 'High', 'Critical'],
            'x-ui': { widget: 'radio', label: 'Priority' },
          },
          assignee: { type: 'string', 'x-ui': { widget: 'text', label: 'Assignee Name' } },
          parentKey: { type: 'string' },
          projectName: { type: 'string', 'x-ui': { widget: 'text', remember: 'project' } },
        },
      },
      execute: async (args, meta) => {
        const res = await this.store.createItem({
          ...args,
          conversationId: meta && meta.taskId,
          exchangeId: context.exchange && context.exchange.current() ? context.exchange.current().exchangeId : undefined,
        });
        if (res.ok && res.item) attachExchangeCard(res.item, `Created ${res.item.key}`);
        return res;
      },
    });

    context.tools.registerAgentTool({
      name: 'wi_update',
      description: 'Update content, title, description, type, or priority of an existing work item.',
      parameters: {
        type: 'object',
        required: ['itemKey'],
        'x-risk': 'write',
        properties: {
          itemKey: { type: 'string', 'x-ui': { widget: 'text', label: 'Work Item Key (e.g. WI-1)' } },
          title: { type: 'string' },
          description: { type: 'string' },
          type: { type: 'string', enum: ['Bug', 'Story', 'Task', 'Epic', 'Sub-task'] },
          priority: { type: 'string', enum: ['Low', 'Medium', 'High', 'Critical'] },
          expectedVersion: { type: 'number' },
        },
      },
      execute: async (args) => {
        const res = await this.store.updateItem(args);
        if (res.ok && res.item) attachExchangeCard(res.item, `Updated ${res.item.key}`);
        return res;
      },
    });

    context.tools.registerAgentTool({
      name: 'wi_assign',
      description: 'Assign a work item to a teammate or "You".',
      parameters: {
        type: 'object',
        required: ['itemKey', 'assignee'],
        'x-risk': 'write',
        properties: {
          itemKey: { type: 'string', 'x-ui': { widget: 'text', label: 'Work Item Key' } },
          assignee: { type: 'string', 'x-ui': { widget: 'text', label: 'Assignee Name' } },
        },
      },
      execute: async (args) => {
        const res = await this.store.assignItem(args);
        if (res.ok && res.item) attachExchangeCard(res.item, `Assigned ${res.item.key}`);
        return res;
      },
    });

    context.tools.registerAgentTool({
      name: 'wi_transition',
      description: 'Move a work item to another workflow column (Backlog, In Progress, In Review, Done).',
      parameters: {
        type: 'object',
        required: ['itemKey', 'toStatus'],
        'x-risk': 'write',
        properties: {
          itemKey: { type: 'string' },
          toStatus: {
            type: 'string',
            enum: ['Backlog', 'In Progress', 'In Review', 'Done'],
            'x-ui': { widget: 'radio', label: 'Target Status' },
          },
        },
      },
      execute: async (args) => {
        const res = await this.store.transitionItem({
          ...args,
          exchangeId: context.exchange && context.exchange.current() ? context.exchange.current().exchangeId : undefined,
        });
        if (res.ok && res.item) attachExchangeCard(res.item, `Moved ${res.item.key} -> ${res.toStatus}`);
        return res;
      },
    });

    context.tools.registerAgentTool({
      name: 'wi_comment',
      description: 'Add a comment or observation to a work item.',
      parameters: {
        type: 'object',
        required: ['itemKey', 'body'],
        'x-risk': 'write',
        properties: {
          itemKey: { type: 'string' },
          body: { type: 'string', 'x-ui': { widget: 'textarea', label: 'Comment' } },
          authorName: { type: 'string' },
        },
      },
      execute: async (args) =>
        this.store.addComment({
          ...args,
          exchangeId: context.exchange && context.exchange.current() ? context.exchange.current().exchangeId : undefined,
        }),
    });

    context.tools.registerAgentTool({
      name: 'wi_search',
      description: 'Search work items by project, status, type, assignee, or text.',
      parameters: {
        type: 'object',
        'x-risk': 'read',
        properties: {
          text: { type: 'string' },
          status: { type: 'string' },
          type: { type: 'string' },
          assignee: { type: 'string' },
          projectName: { type: 'string' },
          limit: { type: 'number' },
        },
      },
      execute: async (args) => ({ ok: true, items: await this.store.searchItems(args || {}) }),
    });

    context.tools.registerAgentTool({
      name: 'wi_get',
      description: 'Get full details, comments, and transition history for a work item by key.',
      parameters: {
        type: 'object',
        required: ['itemKey'],
        'x-risk': 'read',
        properties: { itemKey: { type: 'string' } },
      },
      execute: async (args) => {
        const item = await this.store.getItemDetails(args.itemKey);
        return item ? { ok: true, item } : { ok: false, error: 'Not found' };
      },
    });
  }

  deactivate() {
    this.context = null;
  }
}

const instance = new WorkItemsPlugin();

module.exports = {
  getManifest: () => manifest,
  activate: (ctx) => instance.activate(ctx),
  deactivate: () => instance.deactivate(),
  WorkItemsStore,
};
