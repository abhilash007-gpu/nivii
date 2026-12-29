import { beforeEach, describe, expect, it } from 'vitest';
import { addDaysToDateKey, todayDateKey } from '@/lib/dateUtils';
import { getTasksForContainer, usePlannerStore } from '@/store/plannerStore';

describe('plannerStore domain workflows', () => {
  beforeEach(() => {
    window.localStorage.clear();
    usePlannerStore.getState().clearWorkspaceData();
  });

  it('creates, moves, completes, trashes, and restores tasks accurately', () => {
    const today = todayDateKey();
    const store = usePlannerStore.getState();

    const task = store.createTask({
      description: 'Draft release notes',
      listId: 'brain_dump',
      estimated_time: 1800,
    });
    expect(usePlannerStore.getState().order.brain_dump.order).toContain(task.id);

    store.moveTaskToContainer(task.id, today);
    expect(usePlannerStore.getState().tasks[task.id].date).toBe(today);
    expect(usePlannerStore.getState().tasks[task.id].listId).toBeNull();
    expect(usePlannerStore.getState().order[today].order).toContain(task.id);

    // Completing should auto-fill actual_time from estimated_time
    store.toggleTaskComplete(task.id, true);
    expect(usePlannerStore.getState().tasks[task.id].complete).toBe(true);
    expect(usePlannerStore.getState().tasks[task.id].actual_time).toBe(1800);

    // Soft-delete -> trash -> restore
    store.deleteTask(task.id);
    expect(usePlannerStore.getState().tasks[task.id]).toBeUndefined();
    expect(usePlannerStore.getState().trash.length).toBe(1);

    store.restoreDeletedTask(task.id);
    expect(usePlannerStore.getState().tasks[task.id].description).toBe('Draft release notes');
    expect(usePlannerStore.getState().trash.length).toBe(0);
  });

  it('rolls over overdue tasks to today', () => {
    const today = todayDateKey();
    const yesterday = addDaysToDateKey(today, -1);
    const store = usePlannerStore.getState();

    const oldTask = store.createTask({ description: 'Overdue follow-up', date: yesterday });
    const count = store.rollOverOverdueTasks(today);

    expect(count).toBe(1);
    const updated = usePlannerStore.getState().tasks[oldTask.id];
    expect(updated.date).toBe(today);
    expect(updated.rolled_over_from).toBe(yesterday);
  });

  it('expands recurring tasks virtually and materializes on completion', () => {
    const today = todayDateKey();
    const tomorrow = addDaysToDateKey(today, 1);
    const store = usePlannerStore.getState();

    const seedTask = store.createTask({ description: 'Daily standup', date: today, estimated_time: 900 });
    const rec = store.createRecurringFromTask(seedTask.id, 'FREQ=DAILY;INTERVAL=1');
    expect(rec).not.toBeNull();

    const tomorrowTasks = getTasksForContainer(usePlannerStore.getState(), tomorrow);
    const virtual = tomorrowTasks.find((t) => t.id.startsWith('rec_'));
    expect(virtual).toBeDefined();
    expect(virtual?.description).toBe('Daily standup');

    store.toggleTaskComplete(virtual!.id, true);
    const afterTomorrow = getTasksForContainer(usePlannerStore.getState(), tomorrow);
    const concrete = afterTomorrow.find((t) => !t.id.startsWith('rec_') && t.description === 'Daily standup');
    expect(concrete?.complete).toBe(true);

    // Skipping/deleting another future virtual occurrence with underscores in rec.id must exclude cleanly
    const dayAfter = addDaysToDateKey(today, 2);
    const dayAfterTasks = getTasksForContainer(usePlannerStore.getState(), dayAfter);
    const virtualDayAfter = dayAfterTasks.find((t) => t.id.startsWith('rec_'));
    expect(virtualDayAfter).toBeDefined();
    store.deleteTask(virtualDayAfter!.id);
    const refreshedDayAfter = getTasksForContainer(usePlannerStore.getState(), dayAfter);
    expect(refreshedDayAfter.find((t) => t.id === virtualDayAfter!.id)).toBeUndefined();
  });

  it('drives Pomodoro focus -> short_break phase transitions and logs focus time', () => {
    const store = usePlannerStore.getState();
    store.updatePomodoroSettings({
      focus_duration_seconds: 60,
      short_break_duration_seconds: 30,
      phase_end_sound_enabled: false,
      phase_end_notification_enabled: false,
    });

    const task = store.createTask({ description: 'Deep work sprint', date: todayDateKey() });
    store.startTaskTimer(task.id, 'pomodoro');

    const startTick = usePlannerStore.getState().pomodoro.last_tick_at!;
    store.tickTimers(startTick + 60_000);

    const after = usePlannerStore.getState();
    expect(after.pomodoro.phase).toBe('short_break');
    expect(after.pomodoro.phase_time_left).toBe(30);
    expect(after.pomodoro.cycle_count).toBe(1);
    expect(after.tasks[task.id].actual_time).toBe(60);
  });
});
