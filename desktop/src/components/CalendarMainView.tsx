import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  addDaysToDateKey,
  buildScheduledIso,
  dateFromDateKey,
  formatDayHeading,
  formatDurationShort,
  formatHourLabel,
  formatTimeOfDay,
  getMinutesFromMidnight,
  getMonthGridDates,
  getVisibleDatesFromStart,
  getWeekDates,
  todayDateKey,
} from '@/lib/dateUtils';
import { getTasksForContainer, usePlannerStore } from '@/store/plannerStore';
import type { CalendarViewType } from '@/types/planner';

export function CalendarMainView() {
  const fullState = usePlannerStore((s) => s);
  const calendarDate = usePlannerStore((s) => s.ui.calendarDate);
  const userSettings = usePlannerStore((s) => s.userSettings);
  const labels = usePlannerStore((s) => s.labels);
  const calendarEvents = usePlannerStore((s) => s.calendarEvents);

  const updateSettings = usePlannerStore((s) => s.updateSettings);
  const setCalendarDate = usePlannerStore((s) => s.setCalendarDate);
  const scheduleTaskTimebox = usePlannerStore((s) => s.scheduleTaskTimebox);
  const unscheduleTaskTimebox = usePlannerStore((s) => s.unscheduleTaskTimebox);
  const openTaskModal = usePlannerStore((s) => s.openTaskModal);
  const instantiateTemplate = usePlannerStore((s) => s.instantiateTemplate);
  const createTask = usePlannerStore((s) => s.createTask);

  const [slotComposer, setSlotComposer] = useState<{ dateKey: string; minutes: number } | null>(null);
  const [slotTitle, setSlotTitle] = useState('');

  const viewType = userSettings.active_calendar_type;
  const hourHeight = Math.round(48 * ((userSettings.calendar_zoom_level || 100) / 100));
  const today = todayDateKey();

  const columns = useMemo(() => {
    if (viewType === 'day') return [calendarDate];
    if (viewType === 'twoDay') return getVisibleDatesFromStart(calendarDate, 2, userSettings.calendar_show_weekends);
    if (viewType === 'threeDay') return getVisibleDatesFromStart(calendarDate, 3, userSettings.calendar_show_weekends);
    if (viewType === 'week') {
      return getWeekDates(calendarDate, userSettings.calendar_first_day_of_week, userSettings.calendar_show_weekends);
    }
    return [];
  }, [calendarDate, viewType, userSettings.calendar_first_day_of_week, userSettings.calendar_show_weekends]);

  const monthDates = useMemo(
    () => getMonthGridDates(calendarDate, userSettings.calendar_first_day_of_week),
    [calendarDate, userSettings.calendar_first_day_of_week]
  );

  function shiftCalendar(delta: number) {
    if (viewType === 'month') {
      const d = dateFromDateKey(calendarDate);
      d.setMonth(d.getMonth() + delta);
      setCalendarDate(
        `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(Math.min(28, d.getDate())).padStart(2, '0')}`
      );
    } else if (viewType === 'week') {
      setCalendarDate(addDaysToDateKey(calendarDate, delta * 7));
    } else if (viewType === 'threeDay') {
      setCalendarDate(addDaysToDateKey(calendarDate, delta * 3));
    } else if (viewType === 'twoDay') {
      setCalendarDate(addDaysToDateKey(calendarDate, delta * 2));
    } else {
      setCalendarDate(addDaysToDateKey(calendarDate, delta));
    }
  }

  function handleColumnDrop(e: React.DragEvent<HTMLDivElement>, dateKey: string) {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const rawMin = ((e.clientY - rect.top) / hourHeight) * 60;
    const snapped = Math.max(0, Math.min(23 * 60 + 45, Math.round(rawMin / 15) * 15));
    const startIso = buildScheduledIso(dateKey, snapped);

    const rawTask = e.dataTransfer.getData('application/x-nivii-task');
    if (rawTask) {
      try {
        const parsed = JSON.parse(rawTask) as { taskId?: string };
        if (parsed.taskId) {
          scheduleTaskTimebox(parsed.taskId, dateKey, startIso);
        }
      } catch {
        // Ignore
      }
      return;
    }

    const rawTpl = e.dataTransfer.getData('application/x-nivii-template');
    if (rawTpl) {
      instantiateTemplate(rawTpl, dateKey, startIso);
    }
  }

  function handleCreateSlotTask(e: React.FormEvent) {
    e.preventDefault();
    if (!slotComposer || !slotTitle.trim()) {
      setSlotComposer(null);
      return;
    }
    createTask({
      description: slotTitle.trim(),
      date: slotComposer.dateKey,
      start: buildScheduledIso(slotComposer.dateKey, slotComposer.minutes),
      estimated_time: userSettings.default_estimated_time || 1800,
    });
    setSlotTitle('');
    setSlotComposer(null);
  }

  const activeMonth = dateFromDateKey(calendarDate).getMonth();

  return (
    <div className="flex-1 h-full flex flex-col bg-[var(--calendar-background-color)] overflow-hidden" data-testid="calendar-view">
      {/* Sub-header for view type switching */}
      <div className="h-11 px-4 border-b border-[var(--border-color)] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => shiftCalendar(-1)}
            className="p-1 rounded hover:bg-[var(--option-hover-background-color)] text-[var(--text-secondary)]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCalendarDate(today)}
            className="px-2.5 py-0.5 rounded-md text-xs font-medium border border-[var(--border-color)] text-[var(--text-primary)]"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => shiftCalendar(1)}
            className="p-1 rounded hover:bg-[var(--option-hover-background-color)] text-[var(--text-secondary)]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <span className="ml-2 text-sm font-semibold text-[var(--text-primary)]">
            {dateFromDateKey(calendarDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </span>
        </div>

        <div className="flex items-center gap-1 bg-[var(--switch-background)] rounded-lg p-0.5 text-xs">
          {(
            [
              { id: 'day', label: 'Day' },
              { id: 'threeDay', label: '3 Days' },
              { id: 'week', label: 'Week' },
              { id: 'month', label: 'Month' },
            ] as Array<{ id: CalendarViewType; label: string }>
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => updateSettings({ active_calendar_type: opt.id })}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                viewType === opt.id
                  ? 'bg-[var(--switch-option-active-background)] text-[var(--switch-option-active-color)] shadow-sm'
                  : 'text-[var(--switch-option-color)] hover:text-[var(--text-primary)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Month View */}
      {viewType === 'month' ? (
        <div className="flex-1 grid grid-cols-7 grid-rows-6 overflow-hidden">
          {monthDates.map((dateKey) => {
            const d = dateFromDateKey(dateKey);
            const inMonth = d.getMonth() === activeMonth;
            const isT = dateKey === today;
            const tasksForDay = getTasksForContainer(fullState, dateKey);
            const eventsForDay = Object.values(calendarEvents).filter((ev) => ev.date === dateKey);
            return (
              <div
                key={dateKey}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleColumnDrop(e, dateKey)}
                onClick={() => {
                  setCalendarDate(dateKey);
                  updateSettings({ active_calendar_type: 'day' });
                }}
                className={`border-r border-b border-[var(--calendar-border-color)]/60 p-1.5 overflow-hidden cursor-pointer hover:bg-[var(--option-hover-background-color)]/40 ${
                  inMonth ? '' : 'opacity-45'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-medium text-[var(--text-secondary)]">
                    {d.toLocaleDateString('en-US', { weekday: 'short' })}
                  </span>
                  <span
                    className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center font-semibold ${
                      isT ? 'bg-[var(--primary-color)] text-white' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {d.getDate()}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  {eventsForDay.slice(0, 2).map((ev) => (
                    <div
                      key={ev.id}
                      className="truncate rounded px-1.5 py-0.5 text-[10px] font-medium bg-blue-500/15 text-blue-600 dark:text-blue-300"
                    >
                      {ev.title}
                    </div>
                  ))}
                  {tasksForDay.slice(0, 3).map((t) => (
                    <div
                      key={t.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        openTaskModal(t.id);
                      }}
                      className={`truncate rounded px-1.5 py-0.5 text-[10px] bg-violet-500/15 text-[var(--text-primary)] ${
                        t.complete ? 'line-through opacity-60' : ''
                      }`}
                    >
                      {t.description}
                    </div>
                  ))}
                  {tasksForDay.length > 3 && (
                    <div className="text-[10px] text-[var(--text-faint)] pl-1">
                      +{tasksForDay.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Day / Multi-Day / Week Timegrid View */
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Column Headers */}
          <div className="flex border-b border-[var(--calendar-border-color)] pl-14 shrink-0">
            {columns.map((dateKey) => {
              const heading = formatDayHeading(dateKey);
              return (
                <div
                  key={dateKey}
                  className="flex-1 py-2 text-center border-l border-[var(--calendar-border-color)]/60"
                >
                  <span className="text-xs font-medium text-[var(--calendar-header-color)] mr-1.5">
                    {heading.weekday}
                  </span>
                  <span
                    className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                      heading.isToday ? 'bg-[var(--primary-color)] text-white' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {heading.monthDay}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Scrollable Time Grid */}
          <div className="flex-1 overflow-y-auto relative">
            <div className="flex relative" style={{ height: hourHeight * 24 }}>
              {/* Hour gutter */}
              <div className="w-14 shrink-0 relative">
                {Array.from({ length: 24 }, (_, hour) => (
                  <div
                    key={hour}
                    className="absolute left-0 right-0 pr-2 text-right text-[10px] font-medium text-[var(--calendar-sidebar-time-color)]"
                    style={{ top: hour * hourHeight - 6 }}
                  >
                    {hour > 0 ? formatHourLabel(hour, userSettings.time_format) : ''}
                  </div>
                ))}
              </div>

              {/* Day Columns */}
              {columns.map((dateKey) => {
                const timeboxed = getTasksForContainer(fullState, dateKey).filter((t) => Boolean(t.start));
                const dayEvents = Object.values(calendarEvents).filter((ev) => ev.date === dateKey);

                return (
                  <div
                    key={dateKey}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleColumnDrop(e, dateKey)}
                    onDoubleClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const mins = Math.round((((e.clientY - rect.top) / hourHeight) * 60) / 15) * 15;
                      setSlotComposer({ dateKey, minutes: Math.max(0, Math.min(23 * 60 + 30, mins)) });
                    }}
                    className="flex-1 relative border-l border-[var(--calendar-border-color)]/60"
                  >
                    {Array.from({ length: 24 }, (_, h) => (
                      <div
                        key={h}
                        className="border-t border-[var(--calendar-border-color)]/50 pointer-events-none"
                        style={{ height: hourHeight }}
                      />
                    ))}

                    {dayEvents.map((ev) => {
                      const startMin = getMinutesFromMidnight(ev.start);
                      const endMin = Math.max(startMin + 15, getMinutesFromMidnight(ev.end));
                      const c = ev.color || '#4285F4';
                      return (
                        <div
                          key={ev.id}
                          className="absolute left-1 right-1 rounded-md px-2 py-1 text-[11px] border overflow-hidden"
                          style={{
                            top: (startMin / 60) * hourHeight,
                            height: Math.max(22, ((endMin - startMin) / 60) * hourHeight),
                            backgroundColor: `color-mix(in srgb, ${c} 14%, var(--calendar-background-color))`,
                            borderColor: `color-mix(in srgb, ${c} 35%, transparent)`,
                            borderLeftWidth: 3,
                            borderLeftColor: c,
                          }}
                        >
                          <div className="font-medium truncate text-[var(--calendar-text-color)]">{ev.title}</div>
                        </div>
                      );
                    })}

                    {timeboxed.map((task) => {
                      if (!task.start) return null;
                      const startMin = getMinutesFromMidnight(task.start);
                      const durMin = Math.max(15, Math.round((task.estimated_time || 1800) / 60));
                      const labelColor = task.label && labels[task.label] ? labels[task.label].color : null;
                      return (
                        <div
                          key={task.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData(
                              'application/x-nivii-task',
                              JSON.stringify({ taskId: task.id, sourceContainerId: dateKey })
                            );
                          }}
                          onClick={() => openTaskModal(task.id)}
                          className={`group absolute left-1 right-1 rounded-md px-2 py-1 text-[11px] cursor-pointer shadow-sm border overflow-hidden ${
                            task.complete ? 'opacity-60' : ''
                          }`}
                          style={{
                            top: (startMin / 60) * hourHeight,
                            height: Math.max(24, (durMin / 60) * hourHeight),
                            backgroundColor: labelColor
                              ? `color-mix(in srgb, ${labelColor} 20%, var(--calendar-background-color))`
                              : '#ffe3c9',
                            borderColor: labelColor
                              ? `color-mix(in srgb, ${labelColor} 45%, transparent)`
                              : '#f6cca5',
                            color: labelColor ? 'var(--text-primary)' : '#231f20',
                          }}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <span className={`font-semibold truncate ${task.complete ? 'line-through' : ''}`}>
                              {task.description}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                unscheduleTaskTimebox(task.id);
                              }}
                              className="opacity-0 group-hover:opacity-100 rounded hover:bg-black/10 p-0.5"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="text-[10px] opacity-75">
                            {formatTimeOfDay(task.start, userSettings.time_format)} •{' '}
                            {formatDurationShort(task.estimated_time || 1800)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Quick Double-Click Slot Creator Popover */}
      {slotComposer && (
        <div
          className="fixed inset-0 z-50 bg-black/25 flex items-center justify-center"
          onClick={() => setSlotComposer(null)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateSlotTask}
            className="w-80 rounded-xl bg-[var(--modal-background-color)] border border-[var(--border-color)] shadow-2xl p-4 flex flex-col gap-3"
          >
            <div className="text-sm font-semibold text-[var(--text-primary)]">
              Schedule task at{' '}
              {formatTimeOfDay(buildScheduledIso(slotComposer.dateKey, slotComposer.minutes), userSettings.time_format)}
            </div>
            <input
              type="text"
              autoFocus
              value={slotTitle}
              onChange={(e) => setSlotTitle(e.target.value)}
              placeholder="What are you working on?"
              className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--primary-color)]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSlotComposer(null)}
                className="px-3 py-1.5 rounded-lg text-xs text-[var(--text-secondary)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--primary-color)] text-white"
              >
                Schedule
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
