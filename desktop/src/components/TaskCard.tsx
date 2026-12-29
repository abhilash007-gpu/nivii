import React, { useEffect, useRef, useState } from 'react';
import {
  CalendarClock,
  Check,
  Clock,
  Copy,
  FileText,
  Flag,
  Layers,
  MoreHorizontal,
  Play,
  Repeat,
  Square,
  Timer,
  Trash2,
} from 'lucide-react';
import { SubtaskGlyph } from '@/components/BrandMark';
import { LabelPicker } from '@/components/LabelPicker';
import {
  calculateDaysToDueDateText,
  formatEstimateBadge,
  formatTimeOfDay,
  getIndicatorColorForDueDate,
  todayDateKey,
} from '@/lib/dateUtils';
import { usePlannerStore } from '@/store/plannerStore';
import type { Task } from '@/types/planner';

interface TaskCardProps {
  task: Task;
  containerId: string;
  compact?: boolean;
  onDragStartCard?: (e: React.DragEvent, task: Task, sourceContainerId: string) => void;
}

const PRIORITY_META: Record<'1' | '2' | '3', { label: string; color: string }> = {
  '1': { label: 'P1', color: '#ef4444' },
  '2': { label: 'P2', color: '#f59e0b' },
  '3': { label: 'P3', color: '#3b82f6' },
};

export function TaskCard({ task, containerId, compact = false, onDragStartCard }: TaskCardProps) {
  const labels = usePlannerStore((s) => s.labels);
  const selectedTaskId = usePlannerStore((s) => s.ui.selectedTaskId);
  const expandedSubtasks = usePlannerStore((s) => Boolean(s.ui.expandedSubtasksByTask[task.id]));
  const timeFormat = usePlannerStore((s) => s.userSettings.time_format);
  const cardLayout = usePlannerStore((s) => s.userSettings.card_layout);
  const powerFeatures = usePlannerStore((s) => s.userSettings.power_feature_settings);

  const taskTimer = usePlannerStore((s) => s.taskTimer);
  const pomodoro = usePlannerStore((s) => s.pomodoro);

  const selectTask = usePlannerStore((s) => s.selectTask);
  const openTaskModal = usePlannerStore((s) => s.openTaskModal);
  const toggleTaskComplete = usePlannerStore((s) => s.toggleTaskComplete);
  const updateTask = usePlannerStore((s) => s.updateTask);
  const deleteTask = usePlannerStore((s) => s.deleteTask);
  const duplicateTask = usePlannerStore((s) => s.duplicateTask);
  const saveTaskAsTemplate = usePlannerStore((s) => s.saveTaskAsTemplate);
  const moveTaskToContainer = usePlannerStore((s) => s.moveTaskToContainer);
  const startTaskTimer = usePlannerStore((s) => s.startTaskTimer);
  const stopTimers = usePlannerStore((s) => s.stopTimers);
  const toggleSubtaskExpanded = usePlannerStore((s) => s.toggleSubtaskExpanded);
  const updateSubtask = usePlannerStore((s) => s.updateSubtask);

  const [labelPickerOpen, setLabelPickerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [durationMenuOpen, setDurationMenuOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!labelPickerOpen && !menuOpen && !durationMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (cardRef.current && !cardRef.current.contains(e.target as Node)) {
        setLabelPickerOpen(false);
        setMenuOpen(false);
        setDurationMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [labelPickerOpen, menuOpen, durationMenuOpen]);

  const isSelected = selectedTaskId === task.id;
  const label = task.label ? labels[task.label] : null;
  const isTimerRunningHere =
    (taskTimer.active && taskTimer.task_id === task.id) || (pomodoro.active && pomodoro.task_id === task.id);

  const completedSubtasks = task.subtasks.filter((s) => s.complete).length;
  const hasNotes = Boolean(task.notes && task.notes.trim().length > 0);
  const hasSubtasks = task.subtasks.length > 0;
  const estimateText = formatEstimateBadge(task.estimated_time, true);
  const isCompact = compact || cardLayout === 'compact';

  const hasFooterMetadata =
    Boolean(label) ||
    Boolean(task.due_date && powerFeatures.due_dates.enabled) ||
    Boolean(task.priority && powerFeatures.priority_enabled) ||
    hasSubtasks ||
    hasNotes ||
    Boolean(task.start) ||
    Boolean(task.rolled_over_from) ||
    Boolean(task.recurring_task_id);

  return (
    <div
      ref={cardRef}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData(
          'application/x-nivii-task',
          JSON.stringify({ taskId: task.id, sourceContainerId: containerId })
        );
        e.dataTransfer.effectAllowed = 'move';
        onDragStartCard?.(e, task, containerId);
      }}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button, input, [data-no-open="true"]')) return;
        selectTask(task.id, containerId);
        openTaskModal(task.id);
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        selectTask(task.id, containerId);
        setMenuOpen((v) => !v);
      }}
      data-task-id={task.id}
      className={`group relative nivii-card cursor-pointer select-none ${
        isCompact ? 'px-2.5 py-2' : 'px-3 py-2.5'
      } ${task.complete ? 'is-complete' : ''} ${isSelected ? 'is-selected' : ''}`}
    >
      {/* Active timer indicator stripe */}
      {isTimerRunningHere && (
        <span
          className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r-full bg-[var(--primary-color)]"
          title="Timer active"
        />
      )}

      {/* Header Row: checkbox + title + duration badge */}
      <div className="flex items-start gap-2.5">
        <button
          type="button"
          data-no-open="true"
          aria-label={task.complete ? `Mark "${task.description}" incomplete` : `Complete "${task.description}"`}
          onClick={(e) => {
            e.stopPropagation();
            toggleTaskComplete(task.id);
          }}
          className={`nivii-check mt-[1px] ${task.complete ? 'is-complete' : ''}`}
        >
          {task.complete && <Check className="w-3 h-3 stroke-[2.75]" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="nivii-card-title text-[13px] font-medium leading-[1.38] text-[var(--text-primary)] break-words">
            {task.description}
          </div>
        </div>

        {/* Estimate pill / hover quick actions */}
        <div className="relative flex items-center gap-1 shrink-0" data-no-open="true">
          <button
            type="button"
            title="Change estimated duration"
            onClick={(e) => {
              e.stopPropagation();
              setDurationMenuOpen((v) => !v);
              setMenuOpen(false);
            }}
            className="px-2 py-0.5 rounded-md text-[11px] font-medium tabular-nums bg-[var(--time-estimate-background)] text-[var(--time-estimate-color)] hover:opacity-80 transition-opacity"
          >
            {estimateText}
          </button>

          <button
            type="button"
            aria-label="Task actions"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((v) => !v);
              setDurationMenuOpen(false);
            }}
            className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--option-hover-background-color)] transition-opacity"
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>

          {durationMenuOpen && (
            <div
              className="absolute right-0 top-6 z-50 w-28 rounded-xl border border-[var(--border-color)] bg-[var(--modal-background-color)] shadow-xl p-1 text-xs"
              onClick={(e) => e.stopPropagation()}
            >
              {[
                { label: 'No estimate', secs: 0 },
                { label: '15 min', secs: 900 },
                { label: '30 min', secs: 1800 },
                { label: '45 min', secs: 2700 },
                { label: '1 hour', secs: 3600 },
                { label: '1h 30m', secs: 5400 },
                { label: '2 hours', secs: 7200 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => {
                    updateTask(task.id, { estimated_time: opt.secs });
                    setDurationMenuOpen(false);
                  }}
                  className={`w-full px-2 py-1 rounded-md text-left hover:bg-[var(--option-hover-background-color)] ${
                    task.estimated_time === opt.secs ? 'font-semibold text-[var(--primary-color)]' : 'text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {menuOpen && (
            <div
              className="absolute right-0 top-6 z-50 w-48 rounded-xl border border-[var(--border-color)] bg-[var(--modal-background-color)] shadow-xl p-1.5 text-xs text-[var(--text-primary)]"
              onClick={(e) => e.stopPropagation()}
            >
              {isTimerRunningHere ? (
                <button
                  type="button"
                  onClick={() => {
                    stopTimers(true);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)] text-red-500 font-medium"
                >
                  <Square className="w-3.5 h-3.5" /> Stop Timer
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      startTaskTimer(task.id, 'stopwatch');
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)]"
                  >
                    <Play className="w-3.5 h-3.5 text-[var(--primary-color)]" /> Start Timer
                  </button>
                  {powerFeatures.pomodoro_enabled && (
                    <button
                      type="button"
                      onClick={() => {
                        startTaskTimer(task.id, 'pomodoro');
                        setMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)]"
                    >
                      <Timer className="w-3.5 h-3.5 text-amber-500" /> Start Pomodoro
                    </button>
                  )}
                </>
              )}
              {task.date !== todayDateKey() && (
                <button
                  type="button"
                  onClick={() => {
                    moveTaskToContainer(task.id, todayDateKey());
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)]"
                >
                  <CalendarClock className="w-3.5 h-3.5" /> Move to Today
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  duplicateTask(task.id);
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)]"
              >
                <Copy className="w-3.5 h-3.5" /> Duplicate
              </button>
              {powerFeatures.templates_enabled && (
                <button
                  type="button"
                  onClick={() => {
                    saveTaskAsTemplate(task.id);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)]"
                >
                  <Layers className="w-3.5 h-3.5" /> Save as Template
                </button>
              )}
              <div className="my-1 border-t border-[var(--border-color)]" />
              <button
                type="button"
                onClick={() => {
                  deleteTask(task.id);
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-red-500/10 text-red-500"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Footer Metadata Row */}
      {(hasFooterMetadata || labelPickerOpen) && (
        <div
          className="mt-2 flex flex-wrap items-center gap-2 pl-[26px] text-[11px] text-[var(--text-secondary)]"
          data-no-open="true"
        >
          {task.rolled_over_from && (
            <span className="rounded bg-violet-500/12 px-1.5 py-0.5 text-[10px] font-medium text-violet-600 dark:text-violet-300">
              Rolled over
            </span>
          )}

          {/* Label chip or add label trigger */}
          <div className="relative">
            {label ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLabelPickerOpen((v) => !v);
                }}
                className="inline-flex items-center gap-1.5 font-medium hover:text-[var(--text-primary)]"
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: label.color }} />
                <span>{label.name}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLabelPickerOpen((v) => !v);
                }}
                className="opacity-0 group-hover:opacity-100 inline-flex items-center gap-1 text-[var(--text-faint)] hover:text-[var(--text-primary)] transition-opacity"
              >
                <span className="w-1.5 h-1.5 rounded-full border border-current" />
                <span>Label</span>
              </button>
            )}

            {labelPickerOpen && (
              <div className="absolute left-0 top-5 z-50">
                <LabelPicker
                  selectedLabelId={task.label}
                  onSelect={(labelId) => updateTask(task.id, { label: labelId })}
                  onClose={() => setLabelPickerOpen(false)}
                />
              </div>
            )}
          </div>

          {/* Timeboxed start badge */}
          {task.start && (
            <span className="inline-flex items-center gap-1 text-[var(--primary-color)] font-medium">
              <Clock className="w-3 h-3" />
              {formatTimeOfDay(task.start, timeFormat)}
            </span>
          )}

          {/* Due date indicator */}
          {task.due_date && powerFeatures.due_dates.enabled && (
            <span
              className="inline-flex items-center gap-1 font-medium"
              style={{ color: getIndicatorColorForDueDate(task.due_date) }}
            >
              {calculateDaysToDueDateText(task.due_date)}
            </span>
          )}

          {/* Priority Flag */}
          {task.priority && powerFeatures.priority_enabled && (
            <span
              className="inline-flex items-center gap-0.5 font-semibold"
              style={{ color: PRIORITY_META[task.priority].color }}
            >
              <Flag className="w-3 h-3 fill-current" />
              {PRIORITY_META[task.priority].label}
            </span>
          )}

          {/* Recurring icon */}
          {task.recurring_task_id && (
            <span className="inline-flex items-center" title="Repeating task">
              <Repeat className="w-3 h-3" />
            </span>
          )}

          {/* Notes icon */}
          {hasNotes && (
            <button
              type="button"
              onClick={() => openTaskModal(task.id)}
              title="View notes"
              className="inline-flex items-center hover:text-[var(--text-primary)]"
            >
              <FileText className="w-3 h-3" />
            </button>
          )}

          {/* Subtasks count button */}
          {hasSubtasks && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleSubtaskExpanded(task.id);
              }}
              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] font-medium"
            >
              <SubtaskGlyph className="w-3 h-3" />
              <span>
                {completedSubtasks}/{task.subtasks.length}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Expandable Inline Subtasks */}
      {hasSubtasks && expandedSubtasks && (
        <div
          className="mt-2 pt-2 pl-[26px] border-t border-[var(--border-color)] flex flex-col gap-1.5"
          data-no-open="true"
        >
          {task.subtasks.map((st) => (
            <label
              key={st.id}
              className="flex items-start gap-2 text-xs cursor-pointer text-[var(--text-primary)]"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => updateSubtask(task.id, st.id, { complete: !st.complete })}
                className={`nivii-check w-3.5 h-3.5 mt-0.5 ${st.complete ? 'is-complete' : ''}`}
              >
                {st.complete && <Check className="w-2.5 h-2.5 stroke-[2.75]" />}
              </button>
              <span className={st.complete ? 'line-through text-[var(--text-secondary)]' : ''}>
                {st.description}
              </span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
