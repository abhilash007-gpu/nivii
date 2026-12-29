import { useMemo, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Sparkles, X } from 'lucide-react';
import { formatDurationShort, todayDateKey } from '@/lib/dateUtils';
import { getTasksForContainer, usePlannerStore } from '@/store/plannerStore';
import { toast } from 'sonner';

export function DailyPlanningModal() {
  const fullState = usePlannerStore((s) => s);
  const activeModal = usePlannerStore((s) => s.ui.activeModal);
  const tasks = usePlannerStore((s) => s.tasks);
  const setActiveModal = usePlannerStore((s) => s.setActiveModal);
  const rollOverOverdueTasks = usePlannerStore((s) => s.rollOverOverdueTasks);
  const moveTaskToContainer = usePlannerStore((s) => s.moveTaskToContainer);
  const saveDailyPlan = usePlannerStore((s) => s.saveDailyPlan);
  const updateSettings = usePlannerStore((s) => s.updateSettings);

  const today = todayDateKey();
  const plan = usePlannerStore((s) => s.dailyPlans[today]);

  const [step, setStep] = useState(0);
  const [goalInput, setGoalInput] = useState('');

  const overdueTasks = useMemo(
    () => Object.values(tasks).filter((t) => t.date && !t.complete && t.date < today),
    [tasks, today]
  );
  const brainDumpTasks = useMemo(
    () => getTasksForContainer(fullState, 'brain_dump').filter((t) => !t.complete),
    [fullState]
  );
  const todayTasks = useMemo(
    () => getTasksForContainer(fullState, today),
    [fullState, today]
  );

  if (activeModal !== 'daily_planning') return null;

  const steps = ['Rollover', 'Brain Dump', 'Intentions', 'Ready'];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={() => setActiveModal(null)}
      data-testid="daily-planning-modal"
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-[var(--border-color)] bg-[var(--modal-background-color)] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[var(--border-color)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[var(--primary-color)]" />
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Daily Planning</h2>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              {steps.map((s, idx) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStep(idx)}
                  className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                    step === idx
                      ? 'bg-[var(--primary-color)] text-white'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--option-hover-background-color)]'
                  }`}
                >
                  {idx + 1}. {s}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="p-1 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 min-h-[280px] flex flex-col justify-between gap-4">
          {step === 0 && (
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Review overdue tasks ({overdueTasks.length})
              </h3>
              {overdueTasks.length === 0 ? (
                <div className="rounded-xl bg-[var(--message-background)] p-4 text-xs text-[var(--text-secondary)]">
                  You have no overdue tasks from previous days. Clean slate!
                </div>
              ) : (
                <>
                  <div className="max-h-48 overflow-y-auto flex flex-col gap-2">
                    {overdueTasks.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between px-3 py-2 rounded-xl border border-[var(--border-color)] text-xs"
                      >
                        <span className="text-[var(--text-primary)] font-medium">{t.description}</span>
                        <span className="text-[var(--text-faint)]">{t.date}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const n = rollOverOverdueTasks(today);
                      saveDailyPlan(today, { reviewedOverdue: true });
                      toast.success(`Rolled over ${n} tasks to Today`);
                    }}
                    className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--primary-color)] text-white"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Move all to Today
                  </button>
                </>
              )}
            </div>
          )}

          {step === 1 && (
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Pull tasks from Brain Dump into Today
              </h3>
              {brainDumpTasks.length === 0 ? (
                <div className="rounded-xl bg-[var(--message-background)] p-4 text-xs text-[var(--text-secondary)]">
                  Brain Dump has no remaining unscheduled tasks.
                </div>
              ) : (
                <div className="max-h-52 overflow-y-auto flex flex-col gap-2">
                  {brainDumpTasks.map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between px-3 py-2 rounded-xl border border-[var(--border-color)] text-xs"
                    >
                      <span className="text-[var(--text-primary)]">{t.description}</span>
                      <button
                        type="button"
                        onClick={() => moveTaskToContainer(t.id, today)}
                        className="px-2 py-1 rounded bg-violet-500/12 text-[var(--primary-color)] font-semibold hover:bg-violet-500/20"
                      >
                        + Today
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Set 1-3 key intentions for today
              </h3>
              <div className="flex flex-col gap-2">
                {(plan?.goals || []).map((g, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--message-background)] text-xs text-[var(--text-primary)]"
                  >
                    <span>• {g}</span>
                    <button
                      type="button"
                      onClick={() =>
                        saveDailyPlan(today, {
                          goals: (plan?.goals || []).filter((_, i) => i !== idx),
                        })
                      }
                      className="text-[var(--text-faint)] hover:text-red-500"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!goalInput.trim()) return;
                  saveDailyPlan(today, { goals: [...(plan?.goals || []), goalInput.trim()] });
                  setGoalInput('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  placeholder="Today will be a win if I finish..."
                  className="flex-1 rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--primary-color)]"
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-lg text-xs font-semibold bg-[var(--primary-color)] text-white"
                >
                  Add
                </button>
              </form>
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-col gap-3">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Your day is ready ({todayTasks.length} tasks planned)
              </h3>
              <div className="rounded-xl bg-[var(--message-background)] p-4 text-xs text-[var(--text-secondary)] flex flex-col gap-1.5">
                <div>
                  • Planned workload:{' '}
                  <strong className="text-[var(--text-primary)]">
                    {formatDurationShort(todayTasks.reduce((acc, t) => acc + (t.estimated_time || 0), 0)) || '0m'}
                  </strong>
                </div>
                <div>
                  • Intentions set:{' '}
                  <strong className="text-[var(--text-primary)]">{plan?.goals.length || 0}</strong>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-[var(--border-color)]">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="px-3 py-1.5 rounded-lg text-xs text-[var(--text-secondary)] disabled:opacity-40"
            >
              Back
            </button>
            {step < steps.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-[var(--primary-color)] text-white"
              >
                Next <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  saveDailyPlan(today, { completedPlanningAt: new Date().toISOString() });
                  updateSettings({ mode: 'today' });
                  setActiveModal(null);
                  toast.success('Daily planning complete!');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white"
              >
                <Check className="w-3.5 h-3.5" /> Start My Day
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
