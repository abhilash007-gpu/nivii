import { useState } from 'react';
import { Keyboard, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { usePlannerStore } from '@/store/plannerStore';
import { toast } from 'sonner';

export function SearchModal() {
  const activeModal = usePlannerStore((s) => s.ui.activeModal);
  const setActiveModal = usePlannerStore((s) => s.setActiveModal);
  const tasks = usePlannerStore((s) => s.tasks);
  const labels = usePlannerStore((s) => s.labels);
  const openTaskModal = usePlannerStore((s) => s.openTaskModal);

  const [query, setQuery] = useState('');

  if (activeModal !== 'search') return null;

  const q = query.trim().toLowerCase();
  const results = Object.values(tasks)
    .filter(
      (t) =>
        !q ||
        t.description.toLowerCase().includes(q) ||
        (t.notes && t.notes.toLowerCase().includes(q)) ||
        (t.label && labels[t.label]?.name.toLowerCase().includes(q))
    )
    .slice(0, 15);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-start justify-center pt-[14vh] p-4"
      onClick={() => setActiveModal(null)}
      data-testid="search-modal"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[var(--border-color)] bg-[var(--modal-background-color)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-[var(--border-color)] flex items-center gap-2.5">
          <Search className="w-4 h-4 text-[var(--text-secondary)]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setActiveModal(null);
              if (e.key === 'Enter' && results[0]) {
                setActiveModal(null);
                openTaskModal(results[0].id);
              }
            }}
            placeholder="Search tasks, notes, or labels..."
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-faint)] outline-none"
          />
          <button type="button" onClick={() => setActiveModal(null)} className="text-[var(--text-faint)]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 flex flex-col gap-1">
          {results.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--text-faint)]">
              No matching tasks found.
            </div>
          ) : (
            results.map((t) => {
              const lbl = t.label ? labels[t.label] : null;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveModal(null);
                    openTaskModal(t.id);
                  }}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl hover:bg-[var(--option-hover-background-color)] text-left text-xs"
                >
                  <span className={`truncate font-medium text-[var(--text-primary)] ${t.complete ? 'line-through opacity-60' : ''}`}>
                    {t.description}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    {lbl && (
                      <span
                        className="px-1.5 py-0.5 rounded text-[10px] font-medium"
                        style={{ color: lbl.color }}
                      >
                        {lbl.name}
                      </span>
                    )}
                    <span className="text-[11px] text-[var(--text-faint)]">{t.date || 'Brain Dump'}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

const SHORTCUT_GROUPS = [
  {
    title: 'Global & App Navigation',
    items: [
      { keys: 'Q', label: 'Open Quick Capture' },
      { keys: 'Ctrl + K', label: 'Search tasks' },
      { keys: 'Tab', label: 'Switch Kanban / Calendar' },
      { keys: 'Shift + F', label: 'Switch to Today view' },
      { keys: 'Ctrl + Shift + P', label: 'Open Daily Planning' },
      { keys: 'Ctrl + ,', label: 'Open Settings' },
      { keys: '?', label: 'Keyboard Shortcuts modal' },
      { keys: 'Ctrl + Shift + E', label: 'Show / Hide Nivii Desktop window' },
      { keys: 'Ctrl + Shift + I', label: 'Desktop Floating Quick Capture' },
    ],
  },
  {
    title: 'Selected Task Actions',
    items: [
      { keys: '↑ / ↓', label: 'Navigate tasks in list' },
      { keys: 'Enter', label: 'Open selected task details' },
      { keys: 'C', label: 'Complete / uncomplete task' },
      { keys: 'Ctrl + Shift + Enter', label: 'Start / stop active timer' },
      { keys: 'Delete', label: 'Move selected task to Trash' },
      { keys: 'Esc', label: 'Close modal or deselect' },
    ],
  },
];

export function ShortcutsModal() {
  const activeModal = usePlannerStore((s) => s.ui.activeModal);
  const setActiveModal = usePlannerStore((s) => s.setActiveModal);

  if (activeModal !== 'shortcuts') return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={() => setActiveModal(null)}
      data-testid="shortcuts-modal"
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-[var(--border-color)] bg-[var(--modal-background-color)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[var(--border-color)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-[var(--primary-color)]" />
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Keyboard Shortcuts</h2>
          </div>
          <button type="button" onClick={() => setActiveModal(null)} className="text-[var(--text-secondary)]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-5 max-h-[72vh] overflow-y-auto text-xs">
          {SHORTCUT_GROUPS.map((grp) => (
            <div key={grp.title}>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-faint)] mb-2">
                {grp.title}
              </div>
              <div className="flex flex-col gap-1.5">
                {grp.items.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between py-1.5 px-2.5 rounded-lg bg-[var(--message-background)]"
                  >
                    <span className="text-[var(--text-primary)]">{item.label}</span>
                    <kbd className="px-2 py-0.5 rounded border border-[var(--border-color)] bg-[var(--card-background-color)] text-[11px] font-mono text-[var(--text-secondary)]">
                      {item.keys}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TrashModal() {
  const activeModal = usePlannerStore((s) => s.ui.activeModal);
  const trash = usePlannerStore((s) => s.trash);
  const setActiveModal = usePlannerStore((s) => s.setActiveModal);
  const restoreDeletedTask = usePlannerStore((s) => s.restoreDeletedTask);
  const permanentlyDeleteTrashItem = usePlannerStore((s) => s.permanentlyDeleteTrashItem);
  const emptyTrash = usePlannerStore((s) => s.emptyTrash);

  if (activeModal !== 'trash') return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={() => setActiveModal(null)}
      data-testid="trash-modal"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[var(--border-color)] bg-[var(--modal-background-color)] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[var(--border-color)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-[var(--text-secondary)]" />
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              Trash ({trash.length})
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {trash.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  emptyTrash();
                  toast.success('Trash emptied');
                }}
                className="text-xs font-medium text-red-500 hover:underline"
              >
                Empty trash
              </button>
            )}
            <button type="button" onClick={() => setActiveModal(null)} className="text-[var(--text-secondary)]">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 max-h-80 overflow-y-auto flex flex-col gap-2 text-xs">
          {trash.length === 0 ? (
            <div className="py-10 text-center text-[var(--text-faint)]">Trash is empty.</div>
          ) : (
            trash.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border border-[var(--border-color)]"
              >
                <div className="min-w-0">
                  <div className="font-medium text-[var(--text-primary)] truncate">
                    {entry.task.description}
                  </div>
                  <div className="text-[11px] text-[var(--text-faint)]">
                    Deleted {new Date(entry.deleted_at).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      restoreDeletedTask(entry.id);
                      toast.success('Task restored');
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded bg-violet-500/12 text-[var(--primary-color)] font-medium hover:bg-violet-500/20"
                  >
                    <RotateCcw className="w-3 h-3" /> Restore
                  </button>
                  <button
                    type="button"
                    onClick={() => permanentlyDeleteTrashItem(entry.id)}
                    className="p-1 text-[var(--text-faint)] hover:text-red-500"
                    title="Delete permanently"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
