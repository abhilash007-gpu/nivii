import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Palette,
  Pause,
  Play,
  SkipForward,
  Timer,
  X,
} from 'lucide-react';
import { FOCUS_BACKDROP_PRESETS } from '@/components/BrandMark';
import { formatDurationColon, todayDateKey } from '@/lib/dateUtils';
import { getTasksForContainer, usePlannerStore } from '@/store/plannerStore';

export function FocusModeOverlay() {
  const fullState = usePlannerStore((s) => s);
  const activeModal = usePlannerStore((s) => s.ui.activeModal);
  const focusBgId = usePlannerStore((s) => s.userSettings.focus_background);
  const taskTimer = usePlannerStore((s) => s.taskTimer);
  const pomodoro = usePlannerStore((s) => s.pomodoro);

  const setActiveModal = usePlannerStore((s) => s.setActiveModal);
  const updateSettings = usePlannerStore((s) => s.updateSettings);
  const startTaskTimer = usePlannerStore((s) => s.startTaskTimer);
  const toggleTimerPaused = usePlannerStore((s) => s.toggleTimerPaused);
  const skipPomodoroPhase = usePlannerStore((s) => s.skipPomodoroPhase);
  const toggleTaskComplete = usePlannerStore((s) => s.toggleTaskComplete);
  const updateSubtask = usePlannerStore((s) => s.updateSubtask);

  const [bgPickerOpen, setBgPickerOpen] = useState(false);
  const [focusIdx, setFocusIdx] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const today = todayDateKey();
  const incompleteTodayTasks = useMemo(
    () => getTasksForContainer(fullState, today).filter((t) => !t.complete),
    [fullState, today]
  );

  useEffect(() => {
    if (activeModal !== 'focus_mode') return;
    const id = window.setInterval(() => setNowMs(Date.now()), 500);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('keydown', onKey);
    };
  }, [activeModal, setActiveModal]);

  if (activeModal !== 'focus_mode') return null;

  const currentBackdrop =
    FOCUS_BACKDROP_PRESETS.find((b) => b.id === focusBgId) || FOCUS_BACKDROP_PRESETS[0];

  const activeTask =
    incompleteTodayTasks[Math.min(focusIdx, Math.max(0, incompleteTodayTasks.length - 1))] || null;

  const isRunningHere =
    activeTask &&
    ((taskTimer.active && taskTimer.task_id === activeTask.id) ||
      (pomodoro.active && pomodoro.task_id === activeTask.id));

  const displayTime = pomodoro.active
    ? formatDurationColon(pomodoro.phase_time_left)
    : isRunningHere
    ? formatDurationColon(
        taskTimer.elapsed_at_start +
          (!taskTimer.paused && taskTimer.started_at
            ? Math.max(0, Math.floor((nowMs - taskTimer.started_at) / 1000))
            : 0)
      )
    : formatDurationColon(activeTask?.estimated_time || 1500);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between p-8 transition-all duration-500"
      style={{ background: currentBackdrop.background, color: currentBackdrop.textColor }}
      data-testid="focus-mode-overlay"
    >
      {/* Top Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 relative">
          <button
            type="button"
            onClick={() => setBgPickerOpen((v) => !v)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/15 backdrop-blur-md text-xs font-semibold hover:bg-white/25 transition-colors"
          >
            <Palette className="w-4 h-4" />
            <span>{currentBackdrop.name}</span>
          </button>

          {bgPickerOpen && (
            <div className="absolute left-0 top-12 w-56 rounded-2xl bg-[var(--modal-background-color)] text-[var(--text-primary)] shadow-2xl border border-[var(--border-color)] p-2 z-50 flex flex-col gap-1">
              {FOCUS_BACKDROP_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    updateSettings({ focus_background: preset.id });
                    setBgPickerOpen(false);
                  }}
                  className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium hover:bg-[var(--option-hover-background-color)] text-left"
                >
                  <span
                    className="w-4 h-4 rounded-full border border-black/15"
                    style={{ backgroundColor: preset.swatch }}
                  />
                  <span>{preset.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setActiveModal(null)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 backdrop-blur-md text-xs font-semibold hover:bg-white/25 transition-colors"
        >
          <X className="w-4 h-4" /> Exit Focus
        </button>
      </div>

      {/* Center Focus Stage */}
      <div className="max-w-xl w-full mx-auto flex flex-col items-center text-center gap-6">
        <div className="text-6xl sm:text-7xl font-bold tracking-tight tabular-nums drop-shadow-sm">
          {displayTime}
        </div>

        {activeTask ? (
          <div className="w-full rounded-2xl bg-white/95 text-[#172b4d] shadow-2xl p-5 text-left">
            <div className="flex items-start gap-3">
              <button
                type="button"
                onClick={() => toggleTaskComplete(activeTask.id, true)}
                className="nivii-check w-5 h-5 mt-0.5 border-neutral-300"
                title="Complete task"
              />
              <div className="flex-1 min-w-0">
                <div className="text-lg font-semibold leading-snug">{activeTask.description}</div>
                {activeTask.notes && (
                  <p className="mt-1 text-xs text-neutral-600 line-clamp-2">{activeTask.notes}</p>
                )}
              </div>
            </div>

            {activeTask.subtasks.length > 0 && (
              <div className="mt-4 pt-3 border-t border-neutral-200 flex flex-col gap-2">
                {activeTask.subtasks.map((st) => (
                  <label key={st.id} className="flex items-center gap-2 text-xs cursor-pointer">
                    <button
                      type="button"
                      onClick={() => updateSubtask(activeTask.id, st.id, { complete: !st.complete })}
                      className={`nivii-check w-4 h-4 ${st.complete ? 'is-complete' : ''}`}
                    >
                      {st.complete && <Check className="w-2.5 h-2.5 stroke-[2.75]" />}
                    </button>
                    <span className={st.complete ? 'line-through text-neutral-400' : ''}>
                      {st.description}
                    </span>
                  </label>
                ))}
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-neutral-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isRunningHere ? (
                  <>
                    <button
                      type="button"
                      onClick={toggleTimerPaused}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#640ff5] text-white"
                    >
                      {(pomodoro.active ? pomodoro.paused : taskTimer.paused) ? (
                        <>
                          <Play className="w-3.5 h-3.5" /> Resume
                        </>
                      ) : (
                        <>
                          <Pause className="w-3.5 h-3.5" /> Pause
                        </>
                      )}
                    </button>
                    {pomodoro.active && (
                      <button
                        type="button"
                        onClick={skipPomodoroPhase}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-neutral-100 hover:bg-neutral-200"
                      >
                        <SkipForward className="w-3.5 h-3.5" /> Skip
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => startTaskTimer(activeTask.id, 'pomodoro')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#640ff5] text-white"
                    >
                      <Timer className="w-3.5 h-3.5" /> Start Pomodoro
                    </button>
                    <button
                      type="button"
                      onClick={() => startTaskTimer(activeTask.id, 'stopwatch')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-neutral-100 hover:bg-neutral-200"
                    >
                      <Play className="w-3.5 h-3.5" /> Stopwatch
                    </button>
                  </>
                )}
              </div>

              {incompleteTodayTasks.length > 1 && (
                <div className="flex items-center gap-1 text-xs text-neutral-500">
                  <button
                    type="button"
                    onClick={() => setFocusIdx((i) => (i - 1 + incompleteTodayTasks.length) % incompleteTodayTasks.length)}
                    className="p-1 rounded hover:bg-neutral-100"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span>
                    {(focusIdx % incompleteTodayTasks.length) + 1} / {incompleteTodayTasks.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFocusIdx((i) => (i + 1) % incompleteTodayTasks.length)}
                    className="p-1 rounded hover:bg-neutral-100"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-white/15 backdrop-blur-md px-8 py-6 text-sm font-medium">
            All tasks for today are complete! Enjoy the calm.
          </div>
        )}
      </div>

      <div className="text-center text-xs opacity-70">Press Esc to exit Focus Mode</div>
    </div>
  );
}
