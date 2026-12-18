export interface WorkItemComment {
  readonly id: string;
  readonly item_key: string;
  readonly author_id: string;
  readonly author_name: string;
  readonly body_md: string;
  readonly created_at: number;
}

export interface WorkItemTransition {
  readonly id: string;
  readonly from_status: string;
  readonly to_status: string;
  readonly actor_id: string;
  readonly created_at: number;
}

export interface WorkItemDTO {
  readonly id: string;
  readonly key: string;
  readonly projectName: string;
  readonly type: string;
  readonly title: string;
  readonly description: string;
  readonly status: string;
  readonly priority: string;
  readonly assigneeId: string;
  readonly assigneeName: string;
  readonly reporterId: string;
  readonly parentKey: string;
  readonly labels: ReadonlyArray<string>;
  readonly conversationId: string;
  readonly externalRef?: { readonly system?: string; readonly key?: string; readonly url?: string };
  readonly version: number;
  readonly createdAt: number;
  readonly updatedAt: number;
  readonly comments?: ReadonlyArray<WorkItemComment>;
  readonly transitions?: ReadonlyArray<WorkItemTransition>;
}

export interface WorkItemsMeta {
  readonly keyPrefix: string;
  readonly issueTypes: ReadonlyArray<string>;
  readonly statuses: ReadonlyArray<string>;
  readonly priorities: ReadonlyArray<string>;
}

export interface RosterOption {
  readonly agentId: string;
  readonly humanName: string;
  readonly displayName: string;
  readonly role: string;
}

export interface BridgeApi {
  executePluginCommand?: (id: string, ...args: unknown[]) => Promise<unknown>;
  onEvent?: (cb: (ev: { topic: string; payload: unknown }) => void) => () => void;
}

export function getBridge(): BridgeApi | undefined {
  return (window as unknown as { electron?: BridgeApi }).electron;
}

export interface WorkItemsUrlState {
  readonly open: boolean;
  readonly view: 'board' | 'list';
  readonly key: string;
  readonly projectName: string;
  readonly taskId: string;
  readonly statusFilter: string;
  readonly typeFilter: string;
}

export function readUrlState(): WorkItemsUrlState {
  const hash = location.hash || '';
  const qIdx = hash.indexOf('?');
  const params = new URLSearchParams(qIdx >= 0 ? hash.slice(qIdx + 1) : '');
  const proj = params.get('project') || '';
  return {
    open: params.get('workitems') === 'open',
    view: params.get('wiView') === 'list' ? 'list' : 'board',
    key: params.get('wiKey') || '',
    projectName: proj && proj !== 'No Project' ? proj : 'default',
    taskId: params.get('taskId') || '',
    statusFilter: params.get('wiStatus') || '',
    typeFilter: params.get('wiType') || '',
  };
}

export function patchUrlParams(patch: Record<string, string>): void {
  const hash = location.hash || '#/';
  const qIdx = hash.indexOf('?');
  const base = qIdx >= 0 ? hash.slice(0, qIdx) : '#/';
  const params = new URLSearchParams(qIdx >= 0 ? hash.slice(qIdx + 1) : '');
  for (const [k, v] of Object.entries(patch)) {
    if (!v) params.delete(k);
    else params.set(k, v);
  }
  const qs = params.toString();
  location.hash = qs ? `${base}?${qs}` : base;
}

export function typeBadgeColor(type: string): { bg: string; fg: string } {
  const t = type.toLowerCase();
  if (t === 'bug') return { bg: 'rgba(244,63,94,0.18)', fg: '#fda4af' };
  if (t === 'story') return { bg: 'rgba(16,185,129,0.18)', fg: '#6ee7b7' };
  if (t === 'epic') return { bg: 'rgba(168,85,247,0.18)', fg: '#d8b4fe' };
  return { bg: 'rgba(56,189,248,0.18)', fg: '#7dd3fc' };
}

export function priorityBadgeColor(priority: string): string {
  const p = priority.toLowerCase();
  if (p === 'critical' || p === 'high') return '#fbbf24';
  if (p === 'low') return '#94a3b8';
  return '#60a5fa';
}
