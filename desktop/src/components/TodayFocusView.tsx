import React, { useMemo, useState } from 'react';
import { Maximize2, Plus, Target } from 'lucide-react';
import { InlineTaskCreator } from '@/components/InlineTaskCreator';
import { TaskCard } from '@/components/TaskCard';
import { TimeboxSidebar } from '@/components/TimeboxSidebar';
import {
  formatDurationShort,
  todayDateKey,
} from '@/lib/dateUtils';
import {
  getFilteredDayTasksTotalSeconds,
  getTasksForContainer,
  usePlannerStore,
} from '@/store/plannerStore';

export function TodayFocusView() {
  const fullState = usePlannerStore((s) => s);
  const today = todayDateKey();
  const dailyPlan = usePlannerStore((s) => s.dailyPlans[today]);
  const saveDailyPlan = usePlannerStore((s) => s.saveDailyPlan);
  const setActiveModal = usePlannerStore((s) => s.setActiveModal);

  const [newGoal, setNewGoal] = useState('');

  const todayTasks = useMemo(
    () => getTasksForContainer(fullState, today),
    [fullState, today]
  );
  const totals = useMemo(
    () => getFilteredDayTasksTotalSeconds(fullState, today),
    [fullState, today]
  );

  function addGoal(e: React.FormEvent) {
    e.preventDefault();
    const g = newGoal.trim();
    if (!g) return;
    const current = dailyPlan?.goals || [];
    saveDailyPlan(today, { goals: [...current, g] });
    setNewGoal('');
  }

  return (
    <div
      className="flex-1 h-full grid grid-cols-1 lg:grid-cols-2 overflow-hidden bg-[var(--kanban-background-color)]"
      data-testid="today-focus-view"
    >
      {/* Left: Today's Intentions & Tasks */}
      <div className="h-full overflow-y-auto p-6 flex flex-col gap-5 border-r border-[var(--border-color)]">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
              Today
            </h1>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} •{' '}
              {totals.completedCount}/{totals.count} completed •{' '}
              {formatDurationShort(totals.estimated) || '0m'} planned
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal('focus_mode')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--primary-color)] text-white hover:bg-[var(--primary-color-hover)] shadow-sm"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Zen Focus Mode</span>
          </button>
        </div>

        {/* Daily Goals Card */}
        <div className="nivii-card p-3.5 flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
            <Target className="w-3.5 h-3.5 text-[var(--primary-color)]" />
            <span>Top Intentions for Today</span>
          </div>
          <div className="flex flex-col gap-1.5">
            {(dailyPlan?.goals || []).map((g, i) => (
              <div key={i} className="flex items-center justify-between text-[13px] text-[var(--text-primary)] px-2 py-1 rounded-md bg-[var(--message-background)]">
                <span>• {g}</span>
                <button
                  type="button"
                  onClick={() =>
                    saveDailyPlan(today, {
                      goals: (dailyPlan?.goals || []).filter((_, idx) => idx !== i),
                    })
                  }
                  className="text-xs text-[var(--text-faint)] hover:text-red-500"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <form onSubmit={addGoal} className="flex items-center gap-2 mt-1">
            <input
              type="text"
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
              placeholder="Add an intention for today..."
              className="flex-1 bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-faint)] outline-none border-b border-transparent focus:border-[var(--primary-color)] py-1"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary-color)] hover:opacity-80"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>
        </div>

        {/* Today Tasks */}
        <div className="flex flex-col gap-2.5">
          <InlineTaskCreator containerId={today} placeholder="Add a task for today" />
          {todayTasks.map((t) => (
            <TaskCard key={t.id} task={t} containerId={today} />
          ))}
        </div>
      </div>

      {/* Right: Full Today Timebox */}
      <div className="h-full overflow-hidden">
        <TimeboxSidebar dateOverride={today} hideHeader fullWidth />
      </div>
    </div>
  );
}
