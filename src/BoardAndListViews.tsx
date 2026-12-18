import React from 'react';
import { priorityBadgeColor, typeBadgeColor, type WorkItemDTO, type WorkItemsMeta } from './workItemTypes';

interface BoardAndListProps {
  readonly view: 'board' | 'list';
  readonly items: ReadonlyArray<WorkItemDTO>;
  readonly meta: WorkItemsMeta;
  readonly onSelectItem: (key: string) => void;
  readonly onMoveStatus: (key: string, toStatus: string) => void;
}

export const BoardAndListViews: React.FC<BoardAndListProps> = ({
  view,
  items,
  meta,
  onSelectItem,
  onMoveStatus,
}) => {
  if (view === 'list') {
    return (
      <div style={{ overflowX: 'auto', padding: 14 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #2b2e3b', color: '#94a3b8', textAlign: 'left', fontSize: 11 }}>
              <th style={{ padding: '7px 10px' }}>Key</th>
              <th style={{ padding: '7px 10px' }}>Type</th>
              <th style={{ padding: '7px 10px' }}>Title</th>
              <th style={{ padding: '7px 10px' }}>Status</th>
              <th style={{ padding: '7px 10px' }}>Priority</th>
              <th style={{ padding: '7px 10px' }}>Assignee</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: 28, textAlign: 'center', color: '#64748b' }}>
                  No work items yet. Create a Bug, Story, or Task above.
                </td>
              </tr>
            ) : (
              items.map((it) => {
                const tb = typeBadgeColor(it.type);
                return (
                  <tr
                    key={it.id}
                    onClick={() => onSelectItem(it.key)}
                    style={{ borderBottom: '1px solid #222530', cursor: 'pointer' }}
                  >
                    <td style={{ padding: '8px 10px', fontFamily: 'monospace', fontWeight: 600, color: '#7dd3fc' }}>
                      {it.key}
                    </td>
                    <td style={{ padding: '8px 10px' }}>
                      <span style={{ backgroundColor: tb.bg, color: tb.fg, padding: '2px 7px', borderRadius: 6, fontSize: 10.5, fontWeight: 600 }}>
                        {it.type}
                      </span>
                    </td>
                    <td style={{ padding: '8px 10px', color: '#f1f5f9', fontWeight: 500 }}>{it.title}</td>
                    <td style={{ padding: '8px 10px' }} onClick={(e) => e.stopPropagation()}>
                      <select
                        value={it.status}
                        onChange={(e) => onMoveStatus(it.key, e.target.value)}
                        style={{ backgroundColor: '#161820', border: '1px solid #303443', borderRadius: 6, color: '#e2e8f0', padding: '3px 6px', fontSize: 11 }}
                      >
                        {meta.statuses.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td style={{ padding: '8px 10px', color: priorityBadgeColor(it.priority), fontWeight: 600 }}>
                      {it.priority}
                    </td>
                    <td style={{ padding: '8px 10px', color: '#cbd5e1' }}>
                      {it.assigneeName || <span style={{ color: '#64748b' }}>Unassigned</span>}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${Math.max(1, meta.statuses.length)}, minmax(210px, 1fr))`,
        gap: 12,
        padding: 14,
        overflowX: 'auto',
      }}
    >
      {meta.statuses.map((col) => {
        const colItems = items.filter((i) => i.status === col);
        return (
          <div
            key={col}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              const key = e.dataTransfer.getData('text/plain');
              if (key) onMoveStatus(key, col);
            }}
            style={{
              backgroundColor: '#161820',
              border: '1px solid #292c38',
              borderRadius: 12,
              padding: 10,
              minHeight: 320,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 4px 6px 4px', borderBottom: '1px solid #242733' }}>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: '#e2e8f0' }}>{col}</span>
              <span style={{ fontSize: 10.5, fontWeight: 600, color: '#94a3b8', backgroundColor: '#232632', padding: '1px 7px', borderRadius: 999 }}>
                {colItems.length}
              </span>
            </div>

            {colItems.map((it) => {
              const tb = typeBadgeColor(it.type);
              return (
                <div
                  key={it.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', it.key)}
                  onClick={() => onSelectItem(it.key)}
                  style={{
                    backgroundColor: '#21242f',
                    border: '1px solid #303445',
                    borderRadius: 10,
                    padding: '9px 10px',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                    <span style={{ fontFamily: 'monospace', fontSize: 10.5, fontWeight: 700, color: '#7dd3fc' }}>
                      {it.key}
                    </span>
                    <span style={{ backgroundColor: tb.bg, color: tb.fg, padding: '1px 6px', borderRadius: 5, fontSize: 10, fontWeight: 600 }}>
                      {it.type}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#f8fafc', lineHeight: 1.35 }}>
                    {it.title}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 10.5, color: '#94a3b8' }}>
                    <span style={{ color: priorityBadgeColor(it.priority), fontWeight: 600 }}>{it.priority}</span>
                    <span>{it.assigneeName || 'Unassigned'}</span>
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
