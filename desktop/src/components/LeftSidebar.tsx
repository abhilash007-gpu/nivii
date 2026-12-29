import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarClock,
  Check,
  ChevronsUpDown,
  Layers,
  Plus,
  Trash2,
} from 'lucide-react';
import { NiviiWordmark } from '@/components/BrandMark';
import { InlineTaskCreator } from '@/components/InlineTaskCreator';
import { TaskCard } from '@/components/TaskCard';
import {
  calculateDaysToDueDateText,
  formatDurationShort,
  getIndicatorColorForDueDate,
  todayDateKey,
} from '@/lib/dateUtils';
import { getTasksForContainer, usePlannerStore } from '@/store/plannerStore';
import { toast } from 'sonner';

const LIST_ICON_PRESETS = ['📝', '📌', '🌿', '💡', '📚', '🎯', '⚡', '🏡'];

export function LeftSidebar({ fullWidth = false }: { fullWidth?: boolean }) {
  const fullState = usePlannerStore((s) => s);
  const userSettings = usePlannerStore((s) => s.userSettings);
  const lists = usePlannerStore((s) => s.lists);
  const taskTemplates = usePlannerStore((s) => s.taskTemplates);
  const tasks = usePlannerStore((s) => s.tasks);
  const powerFeatures = usePlannerStore((s) => s.userSettings.power_feature_settings);

  const updateSettings = usePlannerStore((s) => s.updateSettings);
  const moveTaskToContainer = usePlannerStore((s) => s.moveTaskToContainer);
  const createList = usePlannerStore((s) => s.createList);
  const deleteList = usePlannerStore((s) => s.deleteList);
  const instantiateTemplate = usePlannerStore((s) => s.instantiateTemplate);
  const deleteTemplate = usePlannerStore((s) => s.deleteTemplate);
  const openTaskModal = usePlannerStore((s) => s.openTaskModal);

  const [activeListId, setActiveListId] = useState<string>('brain_dump');
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [creatingList, setCreatingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');
  const [newListIcon, setNewListIcon] = useState('📝');
  const [dragOverList, setDragOverList] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  const sidebarMode = userSettings.sidebar_mode;
  const hidden = userSettings.hide_sidebar;
  const today = todayDateKey();

  useEffect(() => {
    if (!switcherOpen) return;
    const onDown = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setSwitcherOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [switcherOpen]);

  // If currently selected custom list was deleted, fall back to Brain Dump
  useEffect(() => {
    if (activeListId !== 'brain_dump' && !lists[activeListId]) {
      setActiveListId('brain_dump');
    }
  }, [activeListId, lists]);

  const activeListTasks = useMemo(
    () => getTasksForContainer(fullState, activeListId),
    [fullState, activeListId]
  );

  const dueDateTasks = useMemo(() => {
    return Object.values(tasks)
      .filter((t) => Boolean(t.due_date) && !t.complete)
      .sort((a, b) => (a.due_date! < b.due_date! ? -1 : a.due_date! > b.due_date! ? 1 : 0));
  }, [tasks]);

  function handleDropToActiveList(e: React.DragEvent) {
    e.preventDefault();
    setDragOverList(false);
    const targetId = sidebarMode === 'lists' ? activeListId : 'brain_dump';

    const rawTask = e.dataTransfer.getData('application/x-nivii-task');
    if (rawTask) {
      try {
        const parsed = JSON.parse(rawTask) as { taskId?: string };
        if (parsed.taskId) moveTaskToContainer(parsed.taskId, targetId);
      } catch {
        // Ignore invalid payload
      }
      return;
    }

    const rawTpl = e.dataTransfer.getData('application/x-nivii-template');
    if (rawTpl) {
      instantiateTemplate(rawTpl, targetId);
    }
  }

  function handleResizeStart(e: React.MouseEvent) {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = userSettings.sidebar_width || 265;
    function onMove(ev: MouseEvent) {
      const next = Math.max(240, Math.min(400, startWidth + (ev.clientX - startX)));
      updateSettings({ sidebar_width: next });
    }
    function onUp() {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    }
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  if (!fullWidth && hidden) return null;

  const activeListMeta =
    activeListId === 'brain_dump'
      ? { id: 'brain_dump', title: 'Brain Dump', icon: '🧠' }
      : lists[activeListId] || { id: 'brain_dump', title: 'Brain Dump', icon: '🧠' };

  const currentHeading =
    sidebarMode === 'due_dates'
      ? { icon: '📅', title: 'Due Dates' }
      : sidebarMode === 'templates'
      ? { icon: '📑', title: 'Templates' }
      : activeListMeta;

  return (
    <aside
      className={`relative h-full flex flex-col bg-[var(--background)] select-none ${
        fullWidth ? 'w-full flex-1 pb-20' : 'shrink-0 border-r border-[var(--border-color)]'
      }`}
      style={fullWidth ? undefined : { width: userSettings.sidebar_width || 265 }}
      data-testid="left-sidebar"
    >
      {/* Top Minimal Wordmark Header (matching uploaded Desktop UI) */}
      <div className="h-[55px] px-4 flex items-center shrink-0 nivii-drag-region">
        <NiviiWordmark compact showIcon={false} />
      </div>

      {/* Switcher Row: Brain Dump ↕ */}
      <div className="px-3.5 pb-2 relative shrink-0" ref={switcherRef}>
        <button
          type="button"
          onClick={() => setSwitcherOpen((v) => !v)}
          data-testid="sidebar-list-switcher"
          className="inline-flex items-center gap-2 py-1 px-1 -ml-1 rounded-lg hover:bg-[var(--option-hover-background-color)] transition-colors text-[16px] font-medium text-[var(--text-primary)]"
        >
          <span>{currentHeading.icon}</span>
          <span>{currentHeading.title}</span>
          <ChevronsUpDown className="w-3.5 h-3.5 text-[var(--text-faint)]" />
        </button>

        {switcherOpen && (
          <div className="absolute left-3.5 top-9 z-50 w-56 rounded-xl border border-[var(--border-color)] bg-[var(--modal-background-color)] shadow-xl p-1.5 text-xs">
            <button
              type="button"
              onClick={() => {
                updateSettings({ sidebar_mode: 'lists' });
                setActiveListId('brain_dump');
                setSwitcherOpen(false);
              }}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-[var(--option-hover-background-color)] text-[var(--text-primary)]"
            >
              <span className="flex items-center gap-2">
                <span>🧠</span>
                <span>Brain Dump</span>
              </span>
              {sidebarMode === 'lists' && activeListId === 'brain_dump' && (
                <Check className="w-3.5 h-3.5 text-[var(--primary-color)]" />
              )}
            </button>

            {Object.values(lists).map((list) => (
              <div key={list.id} className="group flex items-center">
                <button
                  type="button"
                  onClick={() => {
                    updateSettings({ sidebar_mode: 'lists' });
                    setActiveListId(list.id);
                    setSwitcherOpen(false);
                  }}
                  className="flex-1 flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-[var(--option-hover-background-color)] text-[var(--text-primary)] min-w-0"
                >
                  <span className="flex items-center gap-2 truncate">
                    <span>{list.icon}</span>
                    <span className="truncate">{list.title}</span>
                  </span>
                  {sidebarMode === 'lists' && activeListId === list.id && (
                    <Check className="w-3.5 h-3.5 text-[var(--primary-color)] shrink-0" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => deleteList(list.id)}
                  title="Delete list"
                  className="opacity-0 group-hover:opacity-100 p-1 text-[var(--text-faint)] hover:text-red-500"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}

            {(powerFeatures.due_dates.enabled || powerFeatures.templates_enabled) && (
              <div className="my-1 border-t border-[var(--border-color)]" />
            )}

            {powerFeatures.due_dates.enabled && (
              <button
                type="button"
                onClick={() => {
                  updateSettings({ sidebar_mode: 'due_dates' });
                  setSwitcherOpen(false);
                }}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-[var(--option-hover-background-color)] text-[var(--text-primary)]"
              >
                <span className="flex items-center gap-2">
                  <CalendarClock className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                  <span>Due Dates</span>
                </span>
                {sidebarMode === 'due_dates' && (
                  <Check className="w-3.5 h-3.5 text-[var(--primary-color)]" />
                )}
              </button>
            )}

            {powerFeatures.templates_enabled && (
              <button
                type="button"
                onClick={() => {
                  updateSettings({ sidebar_mode: 'templates' });
                  setSwitcherOpen(false);
                }}
                className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-[var(--option-hover-background-color)] text-[var(--text-primary)]"
              >
                <span className="flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                  <span>Templates</span>
                </span>
                {sidebarMode === 'templates' && (
                  <Check className="w-3.5 h-3.5 text-[var(--primary-color)]" />
                )}
              </button>
            )}

            <div className="my-1 border-t border-[var(--border-color)]" />

            {creatingList ? (
              <div className="p-1.5 flex flex-col gap-1.5">
                <div className="flex items-center gap-1 flex-wrap">
                  {LIST_ICON_PRESETS.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setNewListIcon(ic)}
                      className={`w-5 h-5 rounded text-xs flex items-center justify-center ${
                        newListIcon === ic ? 'bg-violet-500/15 ring-1 ring-[var(--primary-color)]' : ''
                      }`}
                    >
                      {ic}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  autoFocus
                  value={newListTitle}
                  onChange={(e) => setNewListTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newListTitle.trim()) {
                      const created = createList(newListTitle.trim(), newListIcon);
                      setActiveListId(created.id);
                      updateSettings({ sidebar_mode: 'lists' });
                      setNewListTitle('');
                      setCreatingList(false);
                      setSwitcherOpen(false);
                    }
                    if (e.key === 'Escape') setCreatingList(false);
                  }}
                  placeholder="New list name..."
                  className="w-full rounded border border-[var(--border-color)] bg-[var(--background)] px-2 py-1 text-xs outline-none focus:border-[var(--primary-color)]"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setCreatingList(true)}
                className="w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[var(--primary-color)] font-medium hover:bg-[var(--option-hover-background-color)]"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create new list</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* List Content */}
      <div
        className={`flex-1 overflow-y-auto px-3 pb-4 transition-colors ${
          dragOverList ? 'bg-violet-500/8' : ''
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOverList(true);
        }}
        onDragLeave={() => setDragOverList(false)}
        onDrop={handleDropToActiveList}
      >
        {sidebarMode === 'lists' && (
          <div className="flex flex-col gap-2.5">
            <InlineTaskCreator containerId={activeListId} placeholder="Add a task" compact />
            {activeListTasks.map((t) => (
              <TaskCard key={t.id} task={t} containerId={activeListId} />
            ))}
          </div>
        )}

        {sidebarMode === 'due_dates' && (
          <div className="flex flex-col gap-2">
            {dueDateTasks.length === 0 ? (
              <div className="text-xs text-[var(--text-faint)] py-8 text-center">
                No tasks with due dates yet.
              </div>
            ) : (
              dueDateTasks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => openTaskModal(t.id)}
                  className="nivii-card p-2.5 text-left flex flex-col gap-1"
                >
                  <span className="text-[13px] font-medium text-[var(--text-primary)]">{t.description}</span>
                  <span
                    className="text-[11px] font-semibold"
                    style={{ color: getIndicatorColorForDueDate(t.due_date!) }}
                  >
                    {calculateDaysToDueDateText(t.due_date!)}
                  </span>
                </button>
              ))
            )}
          </div>
        )}

        {sidebarMode === 'templates' && (
          <div className="flex flex-col gap-2.5">
            {Object.values(taskTemplates).length === 0 ? (
              <div className="text-xs text-[var(--text-faint)] py-8 text-center">
                No templates saved yet.
              </div>
            ) : (
              Object.values(taskTemplates).map((tpl) => (
                <div
                  key={tpl.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('application/x-nivii-template', tpl.id);
                    e.dataTransfer.effectAllowed = 'copy';
                  }}
                  className="rounded-[var(--card-border-radius)] border border-dashed border-[var(--border-color)] bg-[var(--card-background-color)] p-2.5 flex flex-col gap-1.5 cursor-grab"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[13px] font-medium text-[var(--text-primary)]">{tpl.description}</span>
                    <span className="px-1.5 py-0.5 rounded bg-[var(--time-estimate-background)] text-[var(--time-estimate-color)] text-[10px]">
                      {formatDurationShort(tpl.estimated_time) || '0:00'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        instantiateTemplate(tpl.id, today);
                        toast.success(`Added "${tpl.description}" to Today`);
                      }}
                      className="text-[11px] font-semibold text-[var(--primary-color)] hover:underline"
                    >
                      + Add to Today
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteTemplate(tpl.id)}
                      className="text-[11px] text-[var(--text-faint)] hover:text-red-500"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Drag Resize Handle */}
      <div
        onMouseDown={handleResizeStart}
        title="Resize sidebar"
        className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-[var(--primary-color)]/30 transition-colors"
      />
    </aside>
  );
}
