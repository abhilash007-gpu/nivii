import React, { useMemo, useState } from 'react';
import { InlineTaskCreator } from '@/components/InlineTaskCreator';
import { TaskCard } from '@/components/TaskCard';
import {
  formatDayHeading,
  formatEstimateBadge,
  getVisibleDatesFromStart,
} from '@/lib/dateUtils';
import {
  getFilteredDayTasksTotalSeconds,
  getTasksForContainer,
  usePlannerStore,
} from '@/store/plannerStore';

export function KanbanBoard({ singleDayColumn = false }: { singleDayColumn?: boolean }) {
  const fullState = usePlannerStore((s) => s);
  const kanbanAnchorDate = usePlannerStore((s) => s.ui.kanbanAnchorDate);
  const daysVisible = usePlannerStore((s) => s.userSettings.kanban_days_visible || 4);
  const showWeekends = usePlannerStore((s) => s.userSettings.calendar_show_weekends);
  const moveTaskToContainer = usePlannerStore((s) => s.moveTaskToContainer);
  const instantiateTemplate = usePlannerStore((s) => s.instantiateTemplate);
  const updateSettings = usePlannerStore((s) => s.updateSettings);

  const [dragOverDate, setDragOverDate] = useState<string | null>(null);

  const dayColumns = useMemo(
    () =>
      getVisibleDatesFromStart(
        kanbanAnchorDate,
        singleDayColumn ? 1 : Math.max(1, Math.min(7, daysVisible)),
        showWeekends,
      ),
    [kanbanAnchorDate, daysVisible, showWeekends, singleDayColumn]
  );

  function handleDrop(e: React.DragEvent, dateKey: string) {
    e.preventDefault();
    setDragOverDate(null);

    const rawTask = e.dataTransfer.getData('application/x-nivii-task');
    if (rawTask) {
      try {
        const parsed = JSON.parse(rawTask) as { taskId?: string };
        if (parsed.taskId) {
          moveTaskToContainer(parsed.taskId, dateKey);
        }
      } catch {
        // Ignore invalid payload
      }
      return;
    }

    const rawTpl = e.dataTransfer.getData('application/x-nivii-template');
    if (rawTpl) {
      instantiateTemplate(rawTpl, dateKey);
    }
  }

  return (
    <div
      className="flex-1 h-full overflow-x-auto overflow-y-hidden bg-[var(--kanban-background-color)]"
      data-testid="kanban-board"
    >
      <div
        className="h-full grid grid-flow-col gap-3.5 px-4 pt-3.5 pb-4"
        style={{
          gridAutoColumns: 'minmax(240px, 1fr)',
        }}
      >
        {dayColumns.map((dateKey) => {
          const heading = formatDayHeading(dateKey);
          const dayTasks = getTasksForContainer(fullState, dateKey);
          const totals = getFilteredDayTasksTotalSeconds(fullState, dateKey);
          const isDropHot = dragOverDate === dateKey;

          const actualBadge = formatEstimateBadge(totals.actual, true);
          const estBadge = formatEstimateBadge(totals.estimated, true);

          return (
            <div
              key={dateKey}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverDate(dateKey);
              }}
              onDragLeave={() => setDragOverDate(null)}
              onDrop={(e) => handleDrop(e, dateKey)}
              className={`flex flex-col h-full rounded-2xl p-1 transition-colors ${
                isDropHot ? 'bg-violet-500/8 ring-2 ring-[var(--primary-color)]/40' : ''
              }`}
              data-testid={`kanban-col-${dateKey}`}
            >
              {/* Column Header: Mon Dec 28 Today ... Focus */}
              <div className="flex items-baseline justify-between px-1 pb-3 shrink-0">
                <div className="flex items-baseline gap-1.5 min-w-0">
                  <h2 className="text-[18px] font-semibold text-[var(--text-primary)] tracking-tight">
                    {heading.weekday}
                  </h2>
                  <span className="text-[17px] font-medium text-[var(--text-faint)]">
                    {heading.monthDay}
                  </span>
                  {heading.isToday && (
                    <span className="ml-1 text-[11px] font-medium text-[#2563eb] dark:text-[#60a5fa]">
                      Today
                    </span>
                  )}
                </div>

                {heading.isToday && (
                  <button
                    type="button"
                    onClick={() => updateSettings({ mode: 'today' })}
                    className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--primary-color)] transition-colors"
                  >
                    Focus
                  </button>
                )}
              </div>

              {/* Tasks Scroll List */}
              <div className={`flex-1 overflow-y-auto pr-0.5 flex flex-col gap-2.5 ${singleDayColumn ? 'pb-20' : ''}`}>
                <InlineTaskCreator
                  containerId={dateKey}
                  placeholder="Add a task"
                  rightSummary={`${actualBadge} / ${estBadge}`}
                />

                {dayTasks.map((task) => (
                  <TaskCard key={task.id} task={task} containerId={dateKey} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
