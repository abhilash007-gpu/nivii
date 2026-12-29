import { useMemo, useState } from 'react';
import { ArrowRight, Check, Sunset, X } from 'lucide-react';
import {
  addDaysToDateKey,
  formatDurationShort,
  todayDateKey,
} from '@/lib/dateUtils';
import { getTasksForContainer, usePlannerStore } from '@/store/plannerStore';
import { toast } from 'sonner';

const MOODS: Array<{ id: 'great' | 'good' | 'okay' | 'tired'; emoji: string; label: string }> = [
  { id: 'great', emoji: '🤩', label: 'Great' },
  { id: 'good', emoji: '🙂', label: 'Good' },
  { id: 'okay', emoji: '😐', label: 'Okay' },
  { id: 'tired', emoji: '😴', label: 'Tired' },
];

export function DailyShutdownModal() {
  const fullState = usePlannerStore((s) => s);
  const activeModal = usePlannerStore((s) => s.ui.activeModal);
  const setActiveModal = usePlannerStore((s) => s.setActiveModal);
  const moveTaskToContainer = usePlannerStore((s) => s.moveTaskToContainer);
  const toggleTaskComplete = usePlannerStore((s) => s.toggleTaskComplete);
  const saveDailyPlan = usePlannerStore((s) => s.saveDailyPlan);

  const today = todayDateKey();
  const tomorrow = addDaysToDateKey(today, 1);
  const plan = usePlannerStore((s) => s.dailyPlans[today]);

  const [reflection, setReflection] = useState(plan?.shutdownReflection || '');
  const [mood, setMood] = useState<'great' | 'good' | 'okay' | 'tired' | null>(
    plan?.shutdownMood || null
  );

  const todayTasks = useMemo(() => getTasksForContainer(fullState, today), [fullState, today]);
  const incomplete = todayTasks.filter((t) => !t.complete);
  const completed = todayTasks.filter((t) => t.complete);
  const actualSeconds = completed.reduce((acc, t) => acc + (t.actual_time || t.estimated_time || 0), 0);

  if (activeModal !== 'daily_shutdown') return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={() => setActiveModal(null)}
      data-testid="daily-shutdown-modal"
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-[var(--border-color)] bg-[var(--modal-background-color)] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[var(--border-color)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sunset className="w-4 h-4 text-amber-500" />
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Daily Shutdown</h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="p-1 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex flex-col gap-5 max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-[var(--message-background)] p-3.5">
              <div className="text-[var(--text-secondary)]">Tasks Completed Today</div>
              <div className="text-xl font-bold text-emerald-500 mt-0.5">{completed.length}</div>
            </div>
            <div className="rounded-xl bg-[var(--message-background)] p-3.5">
              <div className="text-[var(--text-secondary)]">Focus Time Logged</div>
              <div className="text-xl font-bold text-[var(--primary-color)] mt-0.5">
                {formatDurationShort(actualSeconds) || '0m'}
              </div>
            </div>
          </div>

          {incomplete.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">
                Wrap up unfinished tasks ({incomplete.length})
              </div>
              {incomplete.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-[var(--border-color)] text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleTaskComplete(t.id, true)}
                      className="nivii-check"
                    />
                    <span className="truncate text-[var(--text-primary)]">{t.description}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveTaskToContainer(t.id, tomorrow)}
                      className="px-2 py-1 rounded bg-violet-500/12 text-[var(--primary-color)] font-medium hover:bg-violet-500/20"
                    >
                      Move Tomorrow <ArrowRight className="inline w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveTaskToContainer(t.id, 'brain_dump')}
                      className="px-2 py-1 rounded bg-[var(--message-background)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      Brain Dump
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-[var(--text-secondary)]">How did today feel?</span>
            <div className="flex items-center gap-2">
              {MOODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMood(m.id)}
                  className={`flex-1 py-2 rounded-xl border text-xs font-medium flex flex-col items-center gap-1 transition-all ${
                    mood === m.id
                      ? 'border-[var(--primary-color)] bg-violet-500/12 text-[var(--primary-color)]'
                      : 'border-[var(--border-color)] text-[var(--text-secondary)]'
                  }`}
                >
                  <span className="text-lg">{m.emoji}</span>
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[var(--text-secondary)]">
              Daily reflection
            </label>
            <textarea
              rows={3}
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="What went well today? Anything to carry into tomorrow?"
              className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--background)] p-3 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--primary-color)]"
            />
          </div>
        </div>

        <div className="px-6 py-3 border-t border-[var(--border-color)] bg-[var(--kanban-background-color)] flex justify-end">
          <button
            type="button"
            onClick={() => {
              saveDailyPlan(today, {
                shutdownReflection: reflection,
                shutdownMood: mood,
                completedShutdownAt: new Date().toISOString(),
              });
              setActiveModal(null);
              toast.success('Day wrapped up nicely!');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-[var(--primary-color)] text-white"
          >
            <Check className="w-3.5 h-3.5" /> Complete Shutdown
          </button>
        </div>
      </div>
    </div>
  );
}
