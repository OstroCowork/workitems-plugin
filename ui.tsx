import React, { useCallback, useEffect, useState } from 'react';
import { BoardAndListViews } from './src/BoardAndListViews';
import { ItemDetailView } from './src/ItemDetailAndCreateModal';
import {
  getBridge,
  patchUrlParams,
  readUrlState,
  type RosterOption,
  type WorkItemDTO,
  type WorkItemsMeta,
} from './src/workItemTypes';

export const slot = 'chat.topbar.pill';
export const title = 'Work Items';
export const order = 22;

const DEFAULT_META: WorkItemsMeta = {
  keyPrefix: 'WI',
  issueTypes: ['Bug', 'Story', 'Task', 'Epic', 'Sub-task'],
  statuses: ['Backlog', 'In Progress', 'In Review', 'Done'],
  priorities: ['Low', 'Medium', 'High', 'Critical'],
};

function KanbanIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="2.5" />
      <path d="M8 7v7" />
      <path d="M12 7v4" />
      <path d="M16 7v9" />
    </svg>
  );
}

export default function WorkItemsTrayPill() {
  const [urlState, setUrlState] = useState(() => readUrlState());

  useEffect(() => {
    const sync = (): void => setUrlState(readUrlState());
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => patchUrlParams({ workitems: urlState.open ? '' : 'open' })}
      aria-label="Work Items Board"
      title="Work Items Board"
      className={`flex h-7 w-7 items-center justify-center rounded-lg border transition ${
        urlState.open
          ? 'border-sky-500/60 bg-sky-500/15 text-sky-300'
          : 'border-[#2c2d37] bg-[#21222a] text-slate-300 hover:border-sky-500/40 hover:text-white'
      }`}
    >
      <KanbanIcon className="h-4 w-4 text-sky-400" />
    </button>
  );
}

export const WorkItemsPopupHost: React.FC = () => {
  const [urlState, setUrlState] = useState(() => readUrlState());
  const [meta, setMeta] = useState<WorkItemsMeta>(DEFAULT_META);
  const [items, setItems] = useState<WorkItemDTO[]>([]);
  const [selectedItem, setSelectedItem] = useState<WorkItemDTO | null>(null);
  const [roster, setRoster] = useState<RosterOption[]>([]);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState('Story');
  const [newPriority, setNewPriority] = useState('Medium');
  const [newDesc, setNewDesc] = useState('');

  const refresh = useCallback(async () => {
    const api = getBridge();
    const st = readUrlState();
    setUrlState(st);
    if (!st.open || !api?.executePluginCommand) return;

    const listFilter =
      st.projectName && st.projectName !== 'default' && st.projectName !== 'all'
        ? { projectName: st.projectName }
        : {};
    const [m, list, detail] = await Promise.all([
      api.executePluginCommand('workitems.getMeta').catch(() => DEFAULT_META) as Promise<WorkItemsMeta>,
      api.executePluginCommand('workitems.list', listFilter).catch(() => []) as Promise<WorkItemDTO[]>,
      st.key ? (api.executePluginCommand('workitems.get', st.key).catch(() => null) as Promise<WorkItemDTO | null>) : Promise.resolve(null),
    ]);
    if (m?.statuses) setMeta(m);
    if (Array.isArray(list)) setItems(list);
    setSelectedItem(detail);

    if (st.taskId) {
      const grp = (await api
        .executePluginCommand('team-chat.getSessionGroup', { conversationId: st.taskId })
        .catch(() => null)) as { members?: RosterOption[] } | null;
      if (Array.isArray(grp?.members)) {
        setRoster(grp.members.filter((r) => r.humanName !== 'You'));
      }
    }
  }, []);

  useEffect(() => {
    const onHash = (): void => void refresh();
    window.addEventListener('hashchange', onHash);
    window.addEventListener('popstate', onHash);
    void refresh();
    return () => {
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('popstate', onHash);
    };
  }, [refresh]);

  useEffect(() => {
    const api = getBridge();
    if (!api?.onEvent) return undefined;
    return api.onEvent((ev) => {
      if (ev.topic === 'plugin.slot.updated' && ev.payload && typeof ev.payload === 'object') {
        const p = ev.payload as { slot?: string; key?: string };
        if (p.slot === 'app.modal' && p.key) {
          patchUrlParams({ workitems: 'open', wiKey: p.key });
        }
      } else if (ev.topic === 'ai.loop.tool.finished') {
        void refresh();
      }
    });
  }, [refresh]);

  if (!urlState.open) return null;

  const exec = async (cmd: string, arg: unknown): Promise<void> => {
    await getBridge()?.executePluginCommand?.(cmd, arg);
    await refresh();
  };

  return (
    <div
      onClick={() => patchUrlParams({ workitems: '' })}
      style={{ position: 'fixed', inset: 0, zIndex: 70, backgroundColor: 'rgba(6,8,13,0.72)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ width: '94%', maxWidth: 1180, maxHeight: '90vh', backgroundColor: '#1b1d24', border: '1px solid #323646', borderRadius: 16, display: 'flex', flexDirection: 'column', overflow: 'hidden', color: '#e2e8f0' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid #2b2e3c', backgroundColor: '#15171e' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <KanbanIcon className="h-5 w-5 text-sky-400" />
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#f8fafc' }}>
                Work Items · {selectedItem?.projectName || (urlState.projectName === 'default' ? 'All Projects' : urlState.projectName)}
              </div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>{items.length} item(s)</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              onClick={() => patchUrlParams({ wiView: 'board', wiKey: '' })}
              style={{ padding: '5px 10px', borderRadius: 7, border: '1px solid #323646', backgroundColor: urlState.view === 'board' ? 'rgba(56,189,248,0.18)' : '#222530', color: urlState.view === 'board' ? '#7dd3fc' : '#cbd5e1', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
            >
              Board
            </button>
            <button
              type="button"
              onClick={() => patchUrlParams({ wiView: 'list', wiKey: '' })}
              style={{ padding: '5px 10px', borderRadius: 7, border: '1px solid #323646', backgroundColor: urlState.view === 'list' ? 'rgba(56,189,248,0.18)' : '#222530', color: urlState.view === 'list' ? '#7dd3fc' : '#cbd5e1', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
            >
              List
            </button>
            <button
              type="button"
              onClick={() => setCreating((v) => !v)}
              style={{ padding: '5px 12px', borderRadius: 7, border: 'none', backgroundColor: '#38bdf8', color: '#0f172a', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
            >
              + New Item
            </button>
            <button
              type="button"
              onClick={() => patchUrlParams({ workitems: '', wiKey: '' })}
              style={{ padding: '4px 9px', borderRadius: 7, border: '1px solid #323646', backgroundColor: 'transparent', color: '#94a3b8', fontSize: 13, cursor: 'pointer' }}
            >
              ✕
            </button>
          </div>
        </div>

        {creating && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTitle.trim()) return;
              void exec('workitems.create', {
                projectName: urlState.projectName,
                type: newType,
                priority: newPriority,
                title: newTitle.trim(),
                description: newDesc.trim(),
                conversationId: urlState.taskId,
              }).then(() => {
                setNewTitle('');
                setNewDesc('');
                setCreating(false);
              });
            }}
            style={{ padding: 14, borderBottom: '1px solid #2b2e3c', backgroundColor: '#171921', display: 'flex', flexDirection: 'column', gap: 8 }}
          >
            <div style={{ display: 'flex', gap: 8 }}>
              <select value={newType} onChange={(e) => setNewType(e.target.value)} style={{ padding: '6px 8px', borderRadius: 7, border: '1px solid #303443', backgroundColor: '#101218', color: '#fff', fontSize: 12 }}>
                {meta.issueTypes.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <select value={newPriority} onChange={(e) => setNewPriority(e.target.value)} style={{ padding: '6px 8px', borderRadius: 7, border: '1px solid #303443', backgroundColor: '#101218', color: '#fff', fontSize: 12 }}>
                {meta.priorities.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
              <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Summary / Title..." style={{ flex: 1, padding: '6px 10px', borderRadius: 7, border: '1px solid #303443', backgroundColor: '#101218', color: '#fff', fontSize: 12 }} />
              <button type="submit" style={{ padding: '6px 14px', borderRadius: 7, border: 'none', backgroundColor: '#10b981', color: '#052e16', fontWeight: 700, fontSize: 11.5, cursor: 'pointer' }}>
                Create
              </button>
            </div>
            <input type="text" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Optional description..." style={{ padding: '6px 10px', borderRadius: 7, border: '1px solid #303443', backgroundColor: '#101218', color: '#cbd5e1', fontSize: 12 }} />
          </form>
        )}

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {selectedItem ? (
            <ItemDetailView
              item={selectedItem}
              meta={meta}
              roster={roster}
              onBack={() => patchUrlParams({ wiKey: '' })}
              onSavePatch={(patch) => exec('workitems.update', patch)}
              onAssign={(assigneeName) => exec('workitems.assign', { itemKey: selectedItem.key, assigneeName })}
              onTransition={(toStatus) => exec('workitems.transition', { itemKey: selectedItem.key, toStatus })}
              onAddComment={(body) => exec('workitems.comment', { itemKey: selectedItem.key, body })}
            />
          ) : (
            <BoardAndListViews
              view={urlState.view}
              items={items}
              meta={meta}
              onSelectItem={(key) => patchUrlParams({ wiKey: key })}
              onMoveStatus={(key, toStatus) => void exec('workitems.transition', { itemKey: key, toStatus })}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export const extraSlots = [
  {
    slot: 'app.modal',
    viewId: 'workitems.page',
    title: 'Work Items Board',
    Component: WorkItemsPopupHost,
  },
];
