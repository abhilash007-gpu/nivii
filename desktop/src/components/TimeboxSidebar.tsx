import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarPlus, ChevronLeft, ChevronRight, Clock, X } from 'lucide-react';
import {
  buildScheduledIso,
  dateFromDateKey,
  formatDayHeading,
  formatDurationShort,
  formatHourLabel,
  formatTimeOfDay,
  getMinutesFromMidnight,
  todayDateKey,
} from '@/lib/dateUtils';
import { getTasksForContainer, usePlannerStore } from '@/store/plannerStore';
import type { CalendarEvent, Task } from '@/types/planner';

interface TimeboxSidebarProps {
  dateOverride?: string | null;
  hideHeader?: boolean;
  fullWidth?: boolean;
}

export function TimeboxSidebar({
  dateOverride = null,
  hideHeader = false,
  fullWidth = false,
}: TimeboxSidebarProps) {
  const fullState = usePlannerStore((s) => s);
  const storeTimeboxDate = usePlannerStore((s) => s.ui.timeboxDate);
  const userSettings = usePlannerStore((s) => s.userSettings);
  const labels = usePlannerStore((s) => s.labels);
  const calendarEvents = usePlannerStore((s) => s.calendarEvents);

  const shiftTimeboxDate = usePlannerStore((s) => s.shiftTimeboxDate);
  const setTimeboxDate = usePlannerStore((s) => s.setTimeboxDate);
  const scheduleTaskTimebox = usePlannerStore((s) => s.scheduleTaskTimebox);
  const unscheduleTaskTimebox = usePlannerStore((s) => s.unscheduleTaskTimebox);
  const openTaskModal = usePlannerStore((s) => s.openTaskModal);
  const instantiateTemplate = usePlannerStore((s) => s.instantiateTemplate);
  const createCalendarEvent = usePlannerStore((s) => s.createCalendarEvent);
  const deleteCalendarEvent = usePlannerStore((s) => s.deleteCalendarEvent);

  const activeDateKey = dateOverride || storeTimeboxDate;
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [hoverSlotMinutes, setHoverSlotMinutes] = useState<number | null>(null);
  const [resizePreview, setResizePreview] = useState<{ taskId: string; seconds: number } | null>(null);
  const [addingEventOpen, setAddingEventOpen] = useState(false);
  const [newEvtTitle, setNewEvtTitle] = useState('');
  const [newEvtTime, setNewEvtTime] = useState('15:00');
  const [newEvtDur, setNewEvtDur] = useState(45);

  const zoomPct = userSettings.calendar_zoom_level || 100;
  const hourHeight = Math.round(54 * (zoomPct / 100));
  const totalHeight = hourHeight * 24;
  const snapMinutes = userSettings.calendar_snap_duration === '00:30:00' ? 30 : 15;

  const [nowMinutes, setNowMinutes] = useState(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      const d = new Date();
      setNowMinutes(d.getHours() * 60 + d.getMinutes());
    }, 60000);
    return () => window.clearInterval(id);
  }, []);

  // Scroll smoothly near working hours (~7:40am so 8 AM label isn't clipped)
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = Math.max(0, Math.round(7.65 * hourHeight));
    }
  }, [hourHeight]);

  const timeboxedTasks = useMemo(() => {
    return getTasksForContainer(fullState, activeDateKey).filter((t) => Boolean(t.start));
  }, [fullState, activeDateKey]);

  const dayEvents = useMemo(() => {
    return Object.values(calendarEvents).filter((ev) => ev.date === activeDateKey);
  }, [calendarEvents, activeDateKey]);

  if (!fullWidth && !dateOverride && userSettings.hide_calendar_sidebar) {
    return null;
  }

  function minutesFromPointerY(clientY: number, containerEl: HTMLElement): number {
    const rect = containerEl.getBoundingClientRect();
    const relY = clientY - rect.top;
    const rawMinutes = (relY / hourHeight) * 60;
    const snapped = Math.round(rawMinutes / snapMinutes) * snapMinutes;
    return Math.max(0, Math.min(23 * 60 + 45, snapped));
  }

  function handleTimelineDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const dropMinutes = minutesFromPointerY(e.clientY, e.currentTarget);
    setHoverSlotMinutes(null);
    const startIso = buildScheduledIso(activeDateKey, dropMinutes);

    const rawTask = e.dataTransfer.getData('application/x-nivii-task');
    if (rawTask) {
      try {
        const parsed = JSON.parse(rawTask) as { taskId?: string };
        if (parsed.taskId) {
          scheduleTaskTimebox(parsed.taskId, activeDateKey, startIso);
        }
      } catch {
        // Ignore invalid payload
      }
      return;
    }

    const rawTpl = e.dataTransfer.getData('application/x-nivii-template');
    if (rawTpl) {
      instantiateTemplate(rawTpl, activeDateKey, startIso);
    }
  }

  function handleResizeTaskStart(e: React.MouseEvent, task: Task) {
    e.preventDefault();
    e.stopPropagation();
    const startY = e.clientY;
    const initialSecs = Math.max(900, task.estimated_time || 1800);
    let latestSecs = initialSecs;

    function onMove(ev: MouseEvent) {
      const deltaPx = ev.clientY - startY;
      const deltaMinutes = Math.round(((deltaPx / hourHeight) * 60) / 15) * 15;
      latestSecs = Math.max(900, initialSecs + deltaMinutes * 60);
      setResizePreview({ taskId: task.id, seconds: latestSecs });
    }
    function onUp() {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      setResizePreview(null);
      if (latestSecs !== initialSecs) {
        scheduleTaskTimebox(task.id, activeDateKey, task.start, latestSecs);
      }
    }
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  function handleCreateEventSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newEvtTitle.trim()) return;
    const [hh, mm] = newEvtTime.split(':').map(Number);
    const startMin = (hh || 0) * 60 + (mm || 0);
    createCalendarEvent({
      title: newEvtTitle.trim(),
      date: activeDateKey,
      start: buildScheduledIso(activeDateKey, startMin),
      end: buildScheduledIso(activeDateKey, Math.min(23 * 60 + 55, startMin + newEvtDur)),
      color: '#4285F4',
      calendarName: 'Local Calendar',
    });
    setNewEvtTitle('');
    setAddingEventOpen(false);
  }

  const heading = formatDayHeading(activeDateKey);
  const dateObj = dateFromDateKey(activeDateKey);
  const dayNumber = dateObj.getDate();
  const isToday = activeDateKey === todayDateKey();

  return (
    <aside
      className={`${
        fullWidth ? 'w-full' : 'w-[285px] shrink-0 border-l border-[var(--border-color)]'
      } h-full flex flex-col bg-[var(--calendar-background-color)] select-none`}
      data-testid="timebox-sidebar"
    >
      {/* Header matching screenshot: 🕒 Timebox   < Today > */}
      {!hideHeader && (
        <div className="h-[55px] px-3.5 flex items-center justify-between border-b border-[var(--border-color)] shrink-0">
          <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--text-primary)]">
            <Clock className="w-4 h-4 text-[var(--text-secondary)]" />
            <span>Timebox</span>
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => shiftTimeboxDate(-1)}
              aria-label="Previous timebox day"
              className="p-1 rounded text-[var(--topbar-button-third-color)] hover:text-[var(--text-primary)]"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setTimeboxDate(todayDateKey())}
              className="px-2.5 py-0.5 rounded-md text-[11px] font-medium border border-[var(--border-color)] text-[var(--topbar-button-secondary-color)] hover:text-[var(--text-primary)]"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => shiftTimeboxDate(1)}
              aria-label="Next timebox day"
              className="p-1 rounded text-[var(--topbar-button-third-color)] hover:text-[var(--text-primary)]"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Day Header Row: Mon [28] + All Day strip */}
      <div className="border-b border-[var(--calendar-border-color)]/70 shrink-0">
        <div className="h-9 flex items-center justify-center gap-1.5 text-sm">
          <span className="font-medium text-[var(--text-primary)]">{heading.weekday}</span>
          <span
            className={`px-1.5 py-0.5 rounded-md text-xs font-bold leading-none ${
              isToday
                ? 'bg-[var(--primary-color)] text-white'
                : 'text-[var(--text-primary)]'
            }`}
          >
            {dayNumber}
          </span>
        </div>
        <div className="flex items-center border-t border-[var(--calendar-border-color)]/50 min-h-[26px]">
          <span className="w-12 pr-2 text-right text-[10px] font-medium text-[var(--calendar-sidebar-time-color)]">
            All Day
          </span>
          <div className="flex-1 h-full border-l border-[var(--calendar-border-color)]/50 px-2 py-0.5 flex flex-wrap gap-1">
            {dayEvents
              .filter((e) => e.allDay)
              .map((ev) => (
                <span
                  key={ev.id}
                  className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-600 dark:text-blue-300 font-medium"
                >
                  {ev.title}
                </span>
              ))}
          </div>
        </div>
      </div>

      {/* Hourly Timeline Grid */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto relative">
        <div
          className="relative"
          style={{ height: totalHeight }}
          onDragOver={(e) => {
            e.preventDefault();
            setHoverSlotMinutes(minutesFromPointerY(e.clientY, e.currentTarget));
          }}
          onDragLeave={() => setHoverSlotMinutes(null)}
          onDrop={handleTimelineDrop}
        >
          {/* Hour grid lines */}
          {Array.from({ length: 24 }, (_, hour) => (
            <div
              key={hour}
              className="absolute left-0 right-0 flex items-start pointer-events-none"
              style={{ top: hour * hourHeight, height: hourHeight }}
            >
              <span className="w-12 pr-2 -mt-1.5 text-right text-[10px] font-medium text-[var(--calendar-sidebar-time-color)] tabular-nums">
                {hour === 0 ? '' : formatHourLabel(hour, userSettings.time_format)}
              </span>
              <div className="flex-1 h-full border-t border-l border-[var(--calendar-border-color)]/60" />
            </div>
          ))}

          {/* Current time red triangle & line */}
          {isToday && (
            <div
              className="absolute left-[44px] right-0 z-20 pointer-events-none flex items-center"
              style={{ top: (nowMinutes / 60) * hourHeight }}
            >
              <span
                className="w-0 h-0 -ml-1 border-y-[4px] border-y-transparent border-l-[6px] border-l-red-500"
                aria-hidden="true"
              />
              <div className="flex-1 h-[1.5px] bg-red-500" />
            </div>
          )}

          {/* Drag drop preview slot */}
          {hoverSlotMinutes !== null && (
            <div
              className="absolute left-12 right-2 rounded-md border-2 border-dashed border-[var(--primary-color)] bg-violet-500/12 pointer-events-none z-10 px-2 py-0.5 text-[10px] font-semibold text-[var(--primary-color)]"
              style={{
                top: (hoverSlotMinutes / 60) * hourHeight,
                height: Math.max(22, (30 / 60) * hourHeight),
              }}
            >
              Drop at{' '}
              {formatHourLabel(Math.floor(hoverSlotMinutes / 60), userSettings.time_format).replace(
                ':00',
                `:${String(hoverSlotMinutes % 60).padStart(2, '0')}`
              )}
            </div>
          )}

          {/* Local Calendar Events */}
          {dayEvents
            .filter((ev) => !ev.allDay)
            .map((ev: CalendarEvent) => {
              const startMin = getMinutesFromMidnight(ev.start);
              const endMin = Math.max(startMin + 15, getMinutesFromMidnight(ev.end));
              const top = (startMin / 60) * hourHeight;
              const height = Math.max(22, ((endMin - startMin) / 60) * hourHeight);
              const accentColor = ev.color || '#4285F4';
              return (
                <div
                  key={ev.id}
                  className="group absolute left-12 right-2 rounded-md px-2 py-1 text-[11px] border overflow-hidden z-10"
                  style={{
                    top,
                    height,
                    backgroundColor: `color-mix(in srgb, ${accentColor} 14%, var(--calendar-background-color))`,
                    borderColor: `color-mix(in srgb, ${accentColor} 35%, transparent)`,
                    borderLeftWidth: 3,
                    borderLeftColor: accentColor,
                  }}
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className="font-medium text-[var(--calendar-text-color)] truncate">
                      {ev.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteCalendarEvent(ev.id)}
                      className="opacity-0 group-hover:opacity-100 text-[var(--text-faint)] hover:text-red-500"
                      title="Delete event"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="text-[10px] text-[var(--text-secondary)]">
                    {formatTimeOfDay(ev.start, userSettings.time_format)}
                  </div>
                </div>
              );
            })}

          {/* Scheduled Task Timebox Blocks */}
          {timeboxedTasks.map((task) => {
            if (!task.start) return null;
            const startMin = getMinutesFromMidnight(task.start);
            const activeEstimatedSecs =
              resizePreview && resizePreview.taskId === task.id
                ? resizePreview.seconds
                : task.estimated_time || 1800;
            const durationMins = Math.max(15, Math.round(activeEstimatedSecs / 60));
            const top = (startMin / 60) * hourHeight;
            const height = Math.max(24, (durationMins / 60) * hourHeight);
            const labelColor = task.label && labels[task.label] ? labels[task.label].color : null;

            return (
              <div
                key={task.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData(
                    'application/x-nivii-task',
                    JSON.stringify({ taskId: task.id, sourceContainerId: activeDateKey })
                  );
                }}
                onClick={() => openTaskModal(task.id)}
                className={`group absolute left-12 right-2 rounded-md px-2 py-1 text-[11px] cursor-pointer z-20 shadow-sm border transition-opacity overflow-hidden ${
                  task.complete ? 'opacity-60' : ''
                }`}
                style={{
                  top,
                  height,
                  backgroundColor: labelColor
                    ? `color-mix(in srgb, ${labelColor} 20%, var(--calendar-background-color))`
                    : 'rgba(255, 227, 201, 0.92)',
                  borderColor: labelColor
                    ? `color-mix(in srgb, ${labelColor} 45%, transparent)`
                    : '#f6cca5',
                  color: labelColor ? 'var(--text-primary)' : '#231f20',
                }}
              >
                <div className="flex items-start justify-between gap-1">
                  <span className={`font-semibold truncate leading-tight ${task.complete ? 'line-through' : ''}`}>
                    {task.description}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      unscheduleTaskTimebox(task.id);
                    }}
                    title="Unschedule from timebox"
                    className="opacity-0 group-hover:opacity-100 rounded hover:bg-black/10 p-0.5 shrink-0"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
                {height >= 34 && (
                  <div className="text-[10px] opacity-75">
                    {formatTimeOfDay(task.start, userSettings.time_format)} •{' '}
                    {formatDurationShort(task.estimated_time || 1800)}
                  </div>
                )}

                <div
                  onMouseDown={(e) => handleResizeTaskStart(e, task)}
                  title="Drag to resize duration"
                  className="absolute left-0 right-0 bottom-0 h-1.5 cursor-ns-resize opacity-0 group-hover:opacity-100 bg-black/15"
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Minimal Calendar Event Trigger */}
      <div className={`border-t border-[var(--border-color)] px-3 py-2 flex items-center justify-between text-xs shrink-0 ${fullWidth ? 'pb-20' : ''}`}>
        {addingEventOpen ? (
          <form onSubmit={handleCreateEventSubmit} className="w-full flex flex-col gap-1.5">
            <input
              type="text"
              autoFocus
              value={newEvtTitle}
              onChange={(e) => setNewEvtTitle(e.target.value)}
              placeholder="Event title..."
              className="w-full rounded-md border border-[var(--border-color)] bg-[var(--background)] px-2 py-1 text-xs outline-none focus:border-[var(--primary-color)]"
            />
            <div className="flex items-center gap-1.5">
              <input
                type="time"
                value={newEvtTime}
                onChange={(e) => setNewEvtTime(e.target.value)}
                className="rounded border border-[var(--border-color)] bg-[var(--background)] px-1.5 py-0.5 text-[11px]"
              />
              <select
                value={newEvtDur}
                onChange={(e) => setNewEvtDur(Number(e.target.value))}
                className="rounded border border-[var(--border-color)] bg-[var(--background)] px-1.5 py-0.5 text-[11px]"
              >
                <option value={30}>30m</option>
                <option value={45}>45m</option>
                <option value={60}>1h</option>
                <option value={90}>1.5h</option>
              </select>
              <button
                type="submit"
                className="ml-auto px-2 py-0.5 rounded bg-[var(--primary-color)] text-white text-[11px] font-medium"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setAddingEventOpen(false)}
                className="px-1.5 py-0.5 text-[11px] text-[var(--text-secondary)]"
              >
                ×
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setAddingEventOpen(true)}
            title="Add calendar event"
            className="p-1 rounded-md text-[var(--text-secondary)] hover:text-[var(--primary-color)] hover:bg-[var(--option-hover-background-color)] transition-colors"
          >
            <CalendarPlus className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  );
}
