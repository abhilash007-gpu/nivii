import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  GripHorizontal,
  Pause,
  PictureInPicture2,
  Play,
  SkipForward,
  Square,
} from 'lucide-react';
import { formatDurationColon } from '@/lib/dateUtils';
import { usePlannerStore } from '@/store/plannerStore';

interface FloatingTimerWidgetProps {
  standalone?: boolean;
}

export function FloatingTimerWidget({ standalone = false }: FloatingTimerWidgetProps) {
  const tasks = usePlannerStore((s) => s.tasks);
  const taskTimer = usePlannerStore((s) => s.taskTimer);
  const pomodoro = usePlannerStore((s) => s.pomodoro);
  const floatingEnabled = usePlannerStore((s) => s.userSettings.floating_timer_enabled);

  const toggleTimerPaused = usePlannerStore((s) => s.toggleTimerPaused);
  const stopTimers = usePlannerStore((s) => s.stopTimers);
  const skipPomodoroPhase = usePlannerStore((s) => s.skipPomodoroPhase);
  const toggleTaskComplete = usePlannerStore((s) => s.toggleTaskComplete);
  const tickTimers = usePlannerStore((s) => s.tickTimers);
  const openTaskModal = usePlannerStore((s) => s.openTaskModal);

  const [nowMs, setNowMs] = useState(() => Date.now());
  const containerRef = useRef<HTMLDivElement>(null);

  const isActive = taskTimer.active || pomodoro.active;

  useEffect(() => {
    if (!isActive) return;
    const id = window.setInterval(() => {
      const now = Date.now();
      setNowMs(now);
      tickTimers(now);
    }, 500);
    return () => window.clearInterval(id);
  }, [isActive, tickTimers]);

  // Keep standalone Electron window sized properly
  useEffect(() => {
    if (!standalone || !window.niviiDesktop || !containerRef.current) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = pomodoro.active ? 356 : 220;
        const h = Math.max(66, Math.ceil(entry.contentRect.height) + 12);
        void window.niviiDesktop?.resizeFloatingTimer({ width: w, height: h });
      }
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [standalone, pomodoro.active]);

  // Sync tray title when timer runs in main process
  useEffect(() => {
    if (standalone || !window.niviiDesktop) return;
    if (!isActive) {
      void window.niviiDesktop.setTrayTitle('');
      return;
    }
    if (pomodoro.active) {
      void window.niviiDesktop.setTrayTitle(formatDurationColon(pomodoro.phase_time_left));
    } else if (taskTimer.active && taskTimer.task_id) {
      const elapsed =
        taskTimer.elapsed_at_start +
        (!taskTimer.paused && taskTimer.started_at
          ? Math.max(0, Math.floor((nowMs - taskTimer.started_at) / 1000))
          : 0);
      void window.niviiDesktop.setTrayTitle(formatDurationColon(elapsed));
    }
  }, [standalone, isActive, pomodoro.active, pomodoro.phase_time_left, taskTimer, nowMs]);

  function handleDragWindow(e: React.MouseEvent) {
    if (!standalone || !window.niviiDesktop) return;
    e.preventDefault();
    const startX = e.screenX;
    const startY = e.screenY;
    const initX = window.screenX;
    const initY = window.screenY;
    function onMove(ev: MouseEvent) {
      void window.niviiDesktop?.moveFloatingTimer({
        x: initX + (ev.screenX - startX),
        y: initY + (ev.screenY - startY),
      });
    }
    function onUp() {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    }
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }

  if (!standalone && (!floatingEnabled || !isActive)) {
    return null;
  }

  const activeTaskId = pomodoro.active ? pomodoro.task_id : taskTimer.task_id;
  const activeTask = activeTaskId ? tasks[activeTaskId] : null;
  const paused = pomodoro.active ? pomodoro.paused : taskTimer.paused;

  const liveSeconds = pomodoro.active
    ? pomodoro.phase_time_left
    : taskTimer.elapsed_at_start +
      (!taskTimer.paused && taskTimer.started_at
        ? Math.max(0, Math.floor((nowMs - taskTimer.started_at) / 1000))
        : 0);

  if (standalone && !isActive) {
    return (
      <div className="p-1.5 w-full h-full flex items-center justify-center">
        <div
          ref={containerRef}
          onMouseDown={handleDragWindow}
          className="w-full rounded-2xl bg-[var(--timer-background)] text-[var(--timer-primary-color)] px-4 py-3 shadow-xl border border-white/10 flex items-center justify-between text-xs cursor-move"
        >
          <span className="font-medium opacity-80">No active timer</span>
          <button
            type="button"
            onClick={() => void window.niviiDesktop?.focusMainWindow()}
            className="underline font-semibold text-[var(--primary-color)]"
          >
            Open Nivii
          </button>
        </div>
      </div>
    );
  }

  const phaseLabel =
    pomodoro.phase === 'focus'
      ? 'Focus'
      : pomodoro.phase === 'short_break'
      ? 'Short Break'
      : 'Long Break';

  const progress = pomodoro.active
    ? Math.max(0, Math.min(1, 1 - pomodoro.phase_time_left / Math.max(1, pomodoro.phase_duration)))
    : 0;
  const circumference = 2 * Math.PI * 16;

  return (
    <div
      ref={containerRef}
      className={
        standalone
          ? 'p-1.5 w-full flex items-center justify-center'
          : 'fixed bottom-5 right-7 z-40'
      }
      data-testid="floating-timer-widget"
    >
      <div className="rounded-[20px] bg-[var(--timer-background)] text-[var(--timer-primary-color)] shadow-2xl border border-black/15 dark:border-white/15 px-4 py-2.5 flex flex-col gap-1.5 min-w-[210px] max-w-[350px]">
        {standalone && (
          <div
            onMouseDown={handleDragWindow}
            className="flex justify-center cursor-move opacity-50 hover:opacity-100 -mt-1"
          >
            <GripHorizontal className="w-4 h-3.5" />
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          {pomodoro.active && (
            <div className="relative w-10 h-10 shrink-0 flex items-center justify-center">
              <svg className="w-10 h-10 -rotate-90" viewBox="0 0 40 40">
                <circle
                  cx="20"
                  cy="20"
                  r="16"
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.2"
                  strokeWidth="3.5"
                />
                <circle
                  cx="20"
                  cy="20"
                  r="16"
                  fill="none"
                  stroke={pomodoro.phase === 'focus' ? '#8b5cf6' : '#22c55e'}
                  strokeWidth="3.5"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - progress)}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute text-[9px] font-bold">
                {pomodoro.phase === 'focus' ? 'F' : 'B'}
              </span>
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight tabular-nums leading-none">
                {formatDurationColon(liveSeconds)}
              </span>
              {pomodoro.active && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-violet-500/20 text-violet-300 dark:text-violet-700">
                  {phaseLabel}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                if (!activeTask) return;
                if (standalone) {
                  void window.niviiDesktop?.focusMainWindow();
                } else {
                  openTaskModal(activeTask.id);
                }
              }}
              className="mt-1 block max-w-[190px] truncate text-xs opacity-75 hover:opacity-100 text-left"
              title={activeTask?.description}
            >
              {activeTask?.description || 'Focused session'}
            </button>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={toggleTimerPaused}
              title={paused ? 'Resume' : 'Pause'}
              className="p-1.5 rounded-full hover:bg-[var(--timer-control-hover-background)] hover:text-[var(--timer-control-hover-color)] transition-colors"
            >
              {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>

            {pomodoro.active && (
              <button
                type="button"
                onClick={skipPomodoroPhase}
                title="Skip phase"
                className="p-1.5 rounded-full hover:bg-[var(--timer-control-hover-background)] hover:text-[var(--timer-control-hover-color)] transition-colors"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            )}

            {activeTask && !activeTask.complete && (
              <button
                type="button"
                onClick={() => {
                  toggleTaskComplete(activeTask.id, true);
                  stopTimers(true);
                }}
                title="Complete task & stop"
                className="p-1.5 rounded-full hover:bg-emerald-500 hover:text-white transition-colors"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            )}

            {!standalone && window.niviiDesktop && (
              <button
                type="button"
                onClick={() => void window.niviiDesktop?.openFloatingTimer(pomodoro.active)}
                title="Pop out timer window"
                className="p-1.5 rounded-full hover:bg-[var(--timer-control-hover-background)] hover:text-[var(--timer-control-hover-color)] transition-colors"
              >
                <PictureInPicture2 className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                stopTimers(true);
                if (standalone) void window.niviiDesktop?.closeFloatingTimer();
              }}
              title="Stop timer"
              className="p-1.5 rounded-full hover:bg-red-500 hover:text-white transition-colors"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
