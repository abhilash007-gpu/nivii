import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  CalendarClock,
  Check,
  Clock,
  Copy,
  Flag,
  Layers,
  ListTodo,
  Play,
  Plus,
  Repeat,
  Square,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import { LabelPicker } from '@/components/LabelPicker';
import {
  buildScheduledIso,
  formatDurationColon,
  parseDurationInput,
  todayDateKey,
} from '@/lib/dateUtils';
import {
  buildPresetsForDate,
  buildRRuleString,
  describeRRule,
} from '@/lib/recurrence';
import { usePlannerStore } from '@/store/plannerStore';
import type { TaskPriority } from '@/types/planner';
import { toast } from 'sonner';

export function TaskDetailModal() {
  const openTaskModalId = usePlannerStore((s) => s.ui.openTaskModalId);
  const tasks = usePlannerStore((s) => s.tasks);
  const labels = usePlannerStore((s) => s.labels);
  const lists = usePlannerStore((s) => s.lists);
  const recurringTasks = usePlannerStore((s) => s.recurringTasks);
  const powerFeatures = usePlannerStore((s) => s.userSettings.power_feature_settings);
  const taskTimer = usePlannerStore((s) => s.taskTimer);
  const pomodoro = usePlannerStore((s) => s.pomodoro);

  const openTaskModal = usePlannerStore((s) => s.openTaskModal);
  const updateTask = usePlannerStore((s) => s.updateTask);
  const toggleTaskComplete = usePlannerStore((s) => s.toggleTaskComplete);
  const deleteTask = usePlannerStore((s) => s.deleteTask);
  const duplicateTask = usePlannerStore((s) => s.duplicateTask);
  const saveTaskAsTemplate = usePlannerStore((s) => s.saveTaskAsTemplate);
  const scheduleTaskTimebox = usePlannerStore((s) => s.scheduleTaskTimebox);
  const unscheduleTaskTimebox = usePlannerStore((s) => s.unscheduleTaskTimebox);
  const addSubtask = usePlannerStore((s) => s.addSubtask);
  const updateSubtask = usePlannerStore((s) => s.updateSubtask);
  const deleteSubtask = usePlannerStore((s) => s.deleteSubtask);
  const reorderSubtasks = usePlannerStore((s) => s.reorderSubtasks);
  const createRecurringFromTask = usePlannerStore((s) => s.createRecurringFromTask);
  const updateRecurringRule = usePlannerStore((s) => s.updateRecurringRule);
  const deleteRecurringSeries = usePlannerStore((s) => s.deleteRecurringSeries);
  const startTaskTimer = usePlannerStore((s) => s.startTaskTimer);
  const stopTimers = usePlannerStore((s) => s.stopTimers);

  const task = openTaskModalId ? tasks[openTaskModalId] : null;

  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [estInput, setEstInput] = useState('');
  const [actualInput, setActualInput] = useState('');
  const [newSubtaskText, setNewSubtaskText] = useState('');
  const [labelPickerOpen, setLabelPickerOpen] = useState(false);
  const [repeatOpen, setRepeatOpen] = useState(false);
  const [customRepeatFreq, setCustomRepeatFreq] = useState<'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY'>('WEEKLY');
  const [customRepeatInterval, setCustomRepeatInterval] = useState(1);

  useEffect(() => {
    if (!task) return;
    setDescription(task.description);
    setNotes(task.notes || '');
    setEstInput(task.estimated_time > 0 ? formatDurationColon(task.estimated_time).replace(/:00$/, '') : '');
    setActualInput(task.actual_time > 0 ? formatDurationColon(task.actual_time).replace(/:00$/, '') : '');
  }, [task?.id, task?.estimated_time, task?.actual_time]);

  useEffect(() => {
    if (!openTaskModalId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        openTaskModal(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openTaskModalId, openTaskModal]);

  if (!task) return null;

  const label = task.label ? labels[task.label] : null;
  const activeRecurring = task.recurring_task_id ? recurringTasks[task.recurring_task_id] : null;
  const isTimerActiveHere =
    (taskTimer.active && taskTimer.task_id === task.id) || (pomodoro.active && pomodoro.task_id === task.id);

  const startTimeValue = task.start
    ? (() => {
        const d = new Date(task.start);
        return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
      })()
    : '';

  const repeatPresets = buildPresetsForDate(task.date || todayDateKey());

  function saveEstimateBlur() {
    if (!task) return;
    const secs = parseDurationInput(estInput);
    if (secs !== null) {
      updateTask(task.id, { estimated_time: secs });
    }
  }

  function saveActualBlur() {
    if (!task) return;
    const secs = parseDurationInput(actualInput);
    if (secs !== null) {
      updateTask(task.id, { actual_time: secs });
    }
  }

  function handleAddSubtask(e: React.FormEvent) {
    e.preventDefault();
    if (!task || !newSubtaskText.trim()) return;
    addSubtask(task.id, newSubtaskText.trim());
    setNewSubtaskText('');
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px] p-4"
      onClick={() => openTaskModal(null)}
      data-testid="task-detail-modal"
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border border-[var(--border-color)] bg-[var(--modal-background-color)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 pt-5 pb-3 border-b border-[var(--modal-section-divider)] flex items-start gap-3">
          <button
            type="button"
            onClick={() => toggleTaskComplete(task.id)}
            aria-label={task.complete ? 'Mark incomplete' : 'Mark complete'}
            className={`nivii-check w-5 h-5 mt-1 ${task.complete ? 'is-complete' : ''}`}
          >
            {task.complete && <Check className="w-3.5 h-3.5 stroke-[2.75]" />}
          </button>

          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={() => {
              const trimmed = description.trim();
              if (trimmed && trimmed !== task.description) {
                updateTask(task.id, { description: trimmed });
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                (e.target as HTMLInputElement).blur();
              }
            }}
            className={`flex-1 bg-transparent text-lg font-semibold outline-none text-[var(--text-primary)] ${
              task.complete ? 'line-through opacity-70' : ''
            }`}
          />

          <div className="flex items-center gap-1 shrink-0">
            {isTimerActiveHere ? (
              <button
                type="button"
                onClick={() => stopTimers(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-red-500/12 text-red-500 hover:bg-red-500/20"
              >
                <Square className="w-3.5 h-3.5" /> Stop
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => startTaskTimer(task.id, 'stopwatch')}
                  title="Start Stopwatch Timer"
                  className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--primary-color)] hover:bg-[var(--option-hover-background-color)]"
                >
                  <Play className="w-4 h-4" />
                </button>
                {powerFeatures.pomodoro_enabled && (
                  <button
                    type="button"
                    onClick={() => startTaskTimer(task.id, 'pomodoro')}
                    title="Start Pomodoro"
                    className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-amber-500 hover:bg-[var(--option-hover-background-color)]"
                  >
                    <Timer className="w-4 h-4" />
                  </button>
                )}
              </>
            )}
            <button
              type="button"
              onClick={() => openTaskModal(null)}
              aria-label="Close modal"
              className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--option-hover-background-color)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-5">
          {/* Properties Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-xs">
            {/* Scheduled Date + Time */}
            <div className="flex items-center gap-3">
              <span className="w-24 shrink-0 flex items-center gap-1.5 text-[var(--text-secondary)] font-medium">
                <Calendar className="w-3.5 h-3.5" /> Scheduled
              </span>
              <div className="flex items-center gap-1.5 flex-1">
                <input
                  type="date"
                  value={task.date || ''}
                  onChange={(e) => {
                    const val = e.target.value || null;
                    updateTask(task.id, {
                      date: val,
                      listId: val ? null : 'brain_dump',
                      start: val && task.start ? task.start : null,
                    });
                  }}
                  className="rounded-md border border-[var(--border-color)] bg-[var(--background)] px-2 py-1 text-xs text-[var(--text-primary)]"
                />
                {task.date && (
                  <input
                    type="time"
                    value={startTimeValue}
                    onChange={(e) => {
                      const v = e.target.value;
                      if (!v) {
                        unscheduleTaskTimebox(task.id);
                      } else {
                        const [hh, mm] = v.split(':').map(Number);
                        scheduleTaskTimebox(
                          task.id,
                          task.date!,
                          buildScheduledIso(task.date!, (hh || 0) * 60 + (mm || 0))
                        );
                      }
                    }}
                    className="rounded-md border border-[var(--border-color)] bg-[var(--background)] px-1.5 py-1 text-xs text-[var(--text-primary)]"
                  />
                )}
              </div>
            </div>

            {/* Label */}
            <div className="flex items-center gap-3 relative">
              <span className="w-24 shrink-0 flex items-center gap-1.5 text-[var(--text-secondary)] font-medium">
                <span className="w-2.5 h-2.5 rounded-full border border-current" /> Label
              </span>
              <button
                type="button"
                onClick={() => setLabelPickerOpen((v) => !v)}
                className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md border border-[var(--border-color)] hover:bg-[var(--option-hover-background-color)] text-[var(--text-primary)]"
              >
                {label ? (
                  <>
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: label.color }} />
                    <span className="font-medium">{label.name}</span>
                  </>
                ) : (
                  <span className="text-[var(--text-faint)]">Add label...</span>
                )}
              </button>
              {labelPickerOpen && (
                <div className="absolute left-24 top-8 z-50">
                  <LabelPicker
                    selectedLabelId={task.label}
                    onSelect={(lid) => updateTask(task.id, { label: lid })}
                    onClose={() => setLabelPickerOpen(false)}
                  />
                </div>
              )}
            </div>

            {/* Estimated Time */}
            <div className="flex items-center gap-3">
              <span className="w-24 shrink-0 flex items-center gap-1.5 text-[var(--text-secondary)] font-medium">
                <Clock className="w-3.5 h-3.5" /> Planned
              </span>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={estInput}
                  onChange={(e) => setEstInput(e.target.value)}
                  onBlur={saveEstimateBlur}
                  placeholder="e.g. 30m or 1:30"
                  className="w-24 rounded-md border border-[var(--border-color)] bg-[var(--background)] px-2 py-1 text-xs text-[var(--text-primary)]"
                />
                {[900, 1800, 3600].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => updateTask(task.id, { estimated_time: s })}
                    className={`px-1.5 py-0.5 rounded text-[11px] ${
                      task.estimated_time === s
                        ? 'bg-[var(--primary-color)] text-white'
                        : 'bg-[var(--time-estimate-background)] text-[var(--time-estimate-color)]'
                    }`}
                  >
                    {s / 60}m
                  </button>
                ))}
              </div>
            </div>

            {/* Actual Time */}
            <div className="flex items-center gap-3">
              <span className="w-24 shrink-0 flex items-center gap-1.5 text-[var(--text-secondary)] font-medium">
                <Timer className="w-3.5 h-3.5" /> Actual
              </span>
              <input
                type="text"
                value={actualInput}
                onChange={(e) => setActualInput(e.target.value)}
                onBlur={saveActualBlur}
                placeholder="0:00"
                className="w-24 rounded-md border border-[var(--border-color)] bg-[var(--background)] px-2 py-1 text-xs text-[var(--text-primary)]"
              />
            </div>

            {/* Due Date */}
            {powerFeatures.due_dates.enabled && (
              <div className="flex items-center gap-3">
                <span className="w-24 shrink-0 flex items-center gap-1.5 text-[var(--text-secondary)] font-medium">
                  <CalendarClock className="w-3.5 h-3.5" /> Due date
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="date"
                    value={task.due_date || ''}
                    onChange={(e) => updateTask(task.id, { due_date: e.target.value || null })}
                    className="rounded-md border border-[var(--border-color)] bg-[var(--background)] px-2 py-1 text-xs text-[var(--text-primary)]"
                  />
                  {task.due_date && (
                    <button
                      type="button"
                      onClick={() => updateTask(task.id, { due_date: null })}
                      className="text-[var(--text-faint)] hover:text-red-500"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Priority */}
            {powerFeatures.priority_enabled && (
              <div className="flex items-center gap-3">
                <span className="w-24 shrink-0 flex items-center gap-1.5 text-[var(--text-secondary)] font-medium">
                  <Flag className="w-3.5 h-3.5" /> Priority
                </span>
                <select
                  value={task.priority || ''}
                  onChange={(e) =>
                    updateTask(task.id, {
                      priority: (e.target.value || null) as TaskPriority,
                    })
                  }
                  className="rounded-md border border-[var(--border-color)] bg-[var(--background)] px-2 py-1 text-xs text-[var(--text-primary)]"
                >
                  <option value="">None</option>
                  <option value="1">High (P1)</option>
                  <option value="2">Medium (P2)</option>
                  <option value="3">Low (P3)</option>
                </select>
              </div>
            )}

            {/* List */}
            {!task.date && (
              <div className="flex items-center gap-3">
                <span className="w-24 shrink-0 flex items-center gap-1.5 text-[var(--text-secondary)] font-medium">
                  <ListTodo className="w-3.5 h-3.5" /> List
                </span>
                <select
                  value={task.listId || 'brain_dump'}
                  onChange={(e) => updateTask(task.id, { listId: e.target.value })}
                  className="rounded-md border border-[var(--border-color)] bg-[var(--background)] px-2 py-1 text-xs text-[var(--text-primary)]"
                >
                  <option value="brain_dump">🧠 Brain Dump</option>
                  {Object.values(lists).map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.icon} {l.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Repeat / Recurrence */}
            <div className="flex items-center gap-3 relative">
              <span className="w-24 shrink-0 flex items-center gap-1.5 text-[var(--text-secondary)] font-medium">
                <Repeat className="w-3.5 h-3.5" /> Repeat
              </span>
              <button
                type="button"
                onClick={() => setRepeatOpen((v) => !v)}
                className="px-2.5 py-1 rounded-md border border-[var(--border-color)] hover:bg-[var(--option-hover-background-color)] text-[var(--text-primary)] truncate max-w-[200px]"
              >
                {activeRecurring ? describeRRule(activeRecurring.rrule) : 'Never'}
              </button>

              {repeatOpen && (
                <div className="absolute left-24 top-8 z-50 w-64 rounded-xl border border-[var(--border-color)] bg-[var(--modal-background-color)] shadow-xl p-2 text-xs">
                  {repeatPresets.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        if (activeRecurring) updateRecurringRule(activeRecurring.id, p.rrule);
                        else createRecurringFromTask(task.id, p.rrule);
                        setRepeatOpen(false);
                      }}
                      className="w-full px-2 py-1.5 rounded-md text-left hover:bg-[var(--option-hover-background-color)] text-[var(--text-primary)]"
                    >
                      {p.label}
                    </button>
                  ))}

                  <div className="my-1.5 border-t border-[var(--border-color)] pt-1.5 flex flex-col gap-1.5 px-1">
                    <span className="font-medium text-[var(--text-secondary)]">Custom repeat</span>
                    <div className="flex items-center gap-1.5">
                      <span>Every</span>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={customRepeatInterval}
                        onChange={(e) => setCustomRepeatInterval(Math.max(1, Number(e.target.value)))}
                        className="w-12 rounded border border-[var(--border-color)] bg-[var(--background)] px-1.5 py-0.5 text-center"
                      />
                      <select
                        value={customRepeatFreq}
                        onChange={(e) =>
                          setCustomRepeatFreq(e.target.value as 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY')
                        }
                        className="flex-1 rounded border border-[var(--border-color)] bg-[var(--background)] px-1.5 py-0.5"
                      >
                        <option value="DAILY">days</option>
                        <option value="WEEKLY">weeks</option>
                        <option value="MONTHLY">months</option>
                        <option value="YEARLY">years</option>
                      </select>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      {activeRecurring ? (
                        <button
                          type="button"
                          onClick={() => {
                            deleteRecurringSeries(activeRecurring.id);
                            setRepeatOpen(false);
                          }}
                          className="text-red-500 hover:underline"
                        >
                          Stop repeating
                        </button>
                      ) : (
                        <span />
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const rule = buildRRuleString({
                            freq: customRepeatFreq,
                            interval: customRepeatInterval,
                          });
                          if (activeRecurring) updateRecurringRule(activeRecurring.id, rule);
                          else createRecurringFromTask(task.id, rule);
                          setRepeatOpen(false);
                        }}
                        className="px-2.5 py-1 rounded bg-[var(--primary-color)] text-white font-medium"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Notes */}
          <div className="border-t border-[var(--modal-section-divider)] pt-4">
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={() => {
                if (notes !== task.notes) {
                  updateTask(task.id, { notes });
                }
              }}
              rows={4}
              placeholder="Add notes, context, or links..."
              className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--background)] p-3 text-[13px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-faint)] outline-none focus:border-[var(--primary-color)] resize-y"
            />
          </div>

          {/* Subtasks */}
          <div className="border-t border-[var(--modal-section-divider)] pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">
                Subtasks ({task.subtasks.filter((s) => s.complete).length}/{task.subtasks.length})
              </span>
            </div>
            <div className="flex flex-col gap-1.5 mb-2">
              {task.subtasks.map((st, idx) => (
                <div
                  key={st.id}
                  className="group flex items-center gap-2 rounded-lg px-2 py-1.5 bg-[var(--message-background)]"
                >
                  <button
                    type="button"
                    onClick={() => updateSubtask(task.id, st.id, { complete: !st.complete })}
                    className={`nivii-check ${st.complete ? 'is-complete' : ''}`}
                  >
                    {st.complete && <Check className="w-3 h-3 stroke-[2.75]" />}
                  </button>
                  <input
                    type="text"
                    value={st.description}
                    onChange={(e) => updateSubtask(task.id, st.id, { description: e.target.value })}
                    className={`flex-1 bg-transparent text-xs outline-none ${
                      st.complete ? 'line-through text-[var(--text-secondary)]' : 'text-[var(--text-primary)]'
                    }`}
                  />
                  <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5">
                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => reorderSubtasks(task.id, idx, idx - 1)}
                        className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        title="Move up"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                    )}
                    {idx < task.subtasks.length - 1 && (
                      <button
                        type="button"
                        onClick={() => reorderSubtasks(task.id, idx, idx + 1)}
                        className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        title="Move down"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => deleteSubtask(task.id, st.id)}
                      className="p-1 text-[var(--text-secondary)] hover:text-red-500"
                      title="Delete subtask"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddSubtask} className="flex items-center gap-2">
              <Plus className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
              <input
                type="text"
                value={newSubtaskText}
                onChange={(e) => setNewSubtaskText(e.target.value)}
                placeholder="Add a subtask..."
                className="flex-1 bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-faint)] outline-none py-1"
              />
              {newSubtaskText.trim() && (
                <button
                  type="submit"
                  className="px-2 py-0.5 rounded bg-[var(--primary-color)] text-white text-[11px] font-medium"
                >
                  Add
                </button>
              )}
            </form>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3 border-t border-[var(--modal-section-divider)] bg-[var(--kanban-background-color)] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                duplicateTask(task.id);
                toast.success('Task duplicated');
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-color)] hover:bg-[var(--option-hover-background-color)] text-[var(--text-primary)]"
            >
              <Copy className="w-3.5 h-3.5" /> Duplicate
            </button>
            {powerFeatures.templates_enabled && (
              <button
                type="button"
                onClick={() => {
                  saveTaskAsTemplate(task.id);
                  toast.success('Saved as template');
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-color)] hover:bg-[var(--option-hover-background-color)] text-[var(--text-primary)]"
              >
                <Layers className="w-3.5 h-3.5" /> Save Template
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              deleteTask(task.id);
              toast.success('Moved to Trash');
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-red-500 hover:bg-red-500/10 font-medium"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete task
          </button>
        </div>
      </div>
    </div>
  );
}
