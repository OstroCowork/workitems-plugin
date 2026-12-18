import React, { useEffect, useState } from 'react';
import type { RosterOption, WorkItemDTO, WorkItemsMeta } from './workItemTypes';

interface DetailProps {
  readonly item: WorkItemDTO;
  readonly meta: WorkItemsMeta;
  readonly roster: ReadonlyArray<RosterOption>;
  readonly onBack: () => void;
  readonly onSavePatch: (patch: Record<string, unknown>) => Promise<void>;
  readonly onAssign: (assigneeName: string) => Promise<void>;
  readonly onTransition: (toStatus: string) => Promise<void>;
  readonly onAddComment: (body: string) => Promise<void>;
}

export const ItemDetailView: React.FC<DetailProps> = ({
  item,
  meta,
  roster,
  onBack,
  onSavePatch,
  onAssign,
  onTransition,
  onAddComment,
}) => {
  const [title, setTitle] = useState(item.title);
  const [description, setDescription] = useState(item.description);
  const [type, setType] = useState(item.type);
  const [priority, setPriority] = useState(item.priority);
  const [commentDraft, setCommentDraft] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTitle(item.title);
    setDescription(item.description);
    setType(item.type);
    setPriority(item.priority);
  }, [item.key, item.version, item.title, item.description, item.type, item.priority]);

  const handleSave = async (): Promise<void> => {
    setSaving(true);
    try {
      await onSavePatch({ itemKey: item.key, title, description, type, priority, expectedVersion: item.version });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <button
          type="button"
          onClick={onBack}
          style={{ padding: '4px 10px', borderRadius: 7, border: '1px solid #333748', backgroundColor: '#232632', color: '#cbd5e1', fontSize: 11.5, cursor: 'pointer' }}
        >
          ← Back to Board
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#7dd3fc', fontSize: 13 }}>{item.key}</span>
          <span style={{ fontSize: 10.5, color: '#64748b' }}>v{item.version}</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 250px', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #333748', backgroundColor: '#161820', color: '#f8fafc', fontSize: 13, fontWeight: 600 }}
          />
          <textarea
            rows={6}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detailed Markdown description & acceptance criteria..."
            style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #333748', backgroundColor: '#161820', color: '#e2e8f0', fontSize: 12 }}
          />
          <div>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              style={{ padding: '6px 14px', borderRadius: 8, border: 'none', backgroundColor: '#38bdf8', color: '#0f172a', fontWeight: 700, fontSize: 11.5, cursor: 'pointer' }}
            >
              {saving ? 'Saving...' : 'Save Content Changes'}
            </button>
          </div>

          <div style={{ borderTop: '1px solid #2a2d3a', paddingTop: 10, marginTop: 4 }}>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: '#e2e8f0', marginBottom: 8 }}>
              Comments ({item.comments?.length ?? 0})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 160, overflowY: 'auto', marginBottom: 8 }}>
              {(item.comments ?? []).map((c) => (
                <div key={c.id} style={{ padding: '7px 10px', borderRadius: 8, backgroundColor: '#1b1d26', border: '1px solid #2b2e3b' }}>
                  <div style={{ fontSize: 10.5, fontWeight: 600, color: '#94a3b8', marginBottom: 3 }}>{c.author_name}</div>
                  <div style={{ fontSize: 12, color: '#e2e8f0', whiteSpace: 'pre-wrap' }}>{c.body_md}</div>
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!commentDraft.trim()) return;
                const txt = commentDraft.trim();
                setCommentDraft('');
                void onAddComment(txt);
              }}
              style={{ display: 'flex', gap: 8 }}
            >
              <input
                type="text"
                value={commentDraft}
                onChange={(e) => setCommentDraft(e.target.value)}
                placeholder="Write a comment..."
                style={{ flex: 1, padding: '6px 10px', borderRadius: 8, border: '1px solid #333748', backgroundColor: '#161820', color: '#f8fafc', fontSize: 12 }}
              />
              <button
                type="submit"
                style={{ padding: '6px 12px', borderRadius: 8, border: 'none', backgroundColor: '#6366f1', color: '#ffffff', fontWeight: 600, fontSize: 11.5, cursor: 'pointer' }}
              >
                Comment
              </button>
            </form>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: 12, borderRadius: 10, backgroundColor: '#161820', border: '1px solid #2a2d3a', height: 'fit-content' }}>
          <div>
            <label style={{ display: 'block', fontSize: 10.5, color: '#94a3b8', marginBottom: 4 }}>Status</label>
            <select
              value={item.status}
              onChange={(e) => void onTransition(e.target.value)}
              style={{ width: '100%', padding: '6px 8px', borderRadius: 7, border: '1px solid #303443', backgroundColor: '#1e212b', color: '#f8fafc', fontSize: 12 }}
            >
              {meta.statuses.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 10.5, color: '#94a3b8', marginBottom: 4 }}>Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              style={{ width: '100%', padding: '6px 8px', borderRadius: 7, border: '1px solid #303443', backgroundColor: '#1e212b', color: '#f8fafc', fontSize: 12 }}
            >
              {meta.issueTypes.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 10.5, color: '#94a3b8', marginBottom: 4 }}>Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              style={{ width: '100%', padding: '6px 8px', borderRadius: 7, border: '1px solid #303443', backgroundColor: '#1e212b', color: '#f8fafc', fontSize: 12 }}
            >
              {meta.priorities.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 10.5, color: '#94a3b8', marginBottom: 4 }}>Assignee</label>
            <select
              value={item.assigneeName}
              onChange={(e) => void onAssign(e.target.value)}
              style={{ width: '100%', padding: '6px 8px', borderRadius: 7, border: '1px solid #303443', backgroundColor: '#1e212b', color: '#f8fafc', fontSize: 12 }}
            >
              <option value="">Unassigned</option>
              <option value="You">You</option>
              {item.assigneeName && item.assigneeName !== 'You' && !roster.some((r) => r.humanName === item.assigneeName) && (
                <option value={item.assigneeName}>{item.assigneeName}</option>
              )}
              {roster.map((r) => (
                <option key={r.agentId} value={r.humanName}>
                  {r.displayName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
