import { create } from 'zustand';
import { createEmptyWorkspaceState, createInitialDemoState } from '@/data/demoSeed';
import { parseAndSanitizeBackup } from '@/lib/backupSchema';
import {
  addDaysToDateKey,
  dateKeyFromDate,
  todayDateKey,
} from '@/lib/dateUtils';
import { createVirtualRecurringTask, doesRRuleMatchDate, parseVirtualRecurringTaskId } from '@/lib/recurrence';
import { playPhaseSound } from '@/lib/sound';
import type {
  CalendarEvent,
  DailyPlanRecord,
  Label,
  NiviiPersistedState,
  PomodoroPhase,
  RecurringTask,
  Subtask,
  Task,
  TaskList,
  TaskPriority,
  TaskTemplate,
  UserSettings,
} from '@/types/planner';

const STORAGE_KEY = 'nivii_planner_state_v1';
const WINDOW_INSTANCE_ID = `win_${Math.random().toString(36).slice(2, 10)}`;

export type ActiveModalType =
  | null
  | 'settings'
  | 'search'
  | 'shortcuts'
  | 'trash'
  | 'quick_capture'
  | 'daily_planning'
  | 'daily_shutdown'
  | 'analytics'
  | 'labels'
  | 'focus_mode';

export interface PlannerUIState {
  selectedTaskId: string | null;
  selectedContainerId: string | null;
  openTaskModalId: string | null;
  activeModal: ActiveModalType;
  settingsSection: string;
  kanbanAnchorDate: string;
  calendarDate: string;
  timeboxDate: string;
  expandedSubtasksByTask: Record<string, boolean>;
}

export interface CreateTaskPayload {
  description: string;
  notes?: string;
  date?: string | null;
  start?: string | null;
  estimated_time?: number;
  actual_time?: number;
  due_date?: string | null;
  label?: string | null;
  listId?: string | null;
  priority?: TaskPriority;
  subtasks?: Subtask[];
  position?: 'top' | 'bottom';
}

export interface PlannerStore extends NiviiPersistedState {
  ui: PlannerUIState;
  // Selection & Navigation
  selectTask: (taskId: string | null, containerId?: string | null) => void;
  openTaskModal: (taskId: string | null) => void;
  setActiveModal: (modal: ActiveModalType, settingsSection?: string) => void;
  setKanbanAnchorDate: (dateKey: string) => void;
  setCalendarDate: (dateKey: string) => void;
  setTimeboxDate: (dateKey: string) => void;
  shiftKanbanWindow: (deltaDays: number) => void;
  shiftTimeboxDate: (deltaDays: number) => void;
  goToTodayAll: () => void;
  toggleSubtaskExpanded: (taskId: string, open?: boolean) => void;

  // Settings
  updateSettings: (partial: Partial<UserSettings>) => void;
  updatePomodoroSettings: (partial: Partial<UserSettings['pomodoro_settings']>) => void;
  updatePowerFeatures: (partial: Partial<UserSettings['power_feature_settings']>) => void;
  updateKeyboardShortcut: (id: string, update: { enabled?: boolean; accelerator?: string }) => void;

  // Tasks CRUD & Ordering
  createTask: (payload: CreateTaskPayload) => Task;
  updateTask: (taskId: string, updates: Partial<Task>) => Task | null;
  toggleTaskComplete: (taskId: string, forceState?: boolean) => void;
  deleteTask: (taskId: string) => void;
  restoreDeletedTask: (taskId: string) => void;
  permanentlyDeleteTrashItem: (taskId: string) => void;
  emptyTrash: () => void;
  duplicateTask: (taskId: string) => Task | null;
  moveTaskToContainer: (
    taskId: string,
    targetContainerId: string,
    targetIndex?: number
  ) => void;
  reorderWithinContainer: (containerId: string, fromIndex: number, toIndex: number) => void;
  scheduleTaskTimebox: (taskId: string, dateKey: string, startIso: string | null, estimatedSeconds?: number) => void;
  unscheduleTaskTimebox: (taskId: string) => void;
  rollOverOverdueTasks: (targetDate?: string) => number;

  // Subtasks
  addSubtask: (taskId: string, description: string, index?: number) => Subtask | null;
  updateSubtask: (taskId: string, subtaskId: string, updates: Partial<Subtask>) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  reorderSubtasks: (taskId: string, fromIdx: number, toIdx: number) => void;

  // Labels & Lists
  createLabel: (name: string, color: string) => Label;
  updateLabel: (labelId: string, updates: Partial<Label>) => void;
  deleteLabel: (labelId: string) => void;
  createList: (title: string, icon?: string) => TaskList;
  updateList: (listId: string, updates: Partial<TaskList>) => void;
  deleteList: (listId: string) => void;

  // Templates & Recurrence
  saveTaskAsTemplate: (taskId: string) => TaskTemplate | null;
  instantiateTemplate: (templateId: string, containerId: string, startIso?: string | null) => Task | null;
  deleteTemplate: (templateId: string) => void;
  createRecurringFromTask: (taskId: string, rruleStr: string) => RecurringTask | null;
  updateRecurringRule: (recurringId: string, rruleStr: string) => void;
  deleteRecurringSeries: (recurringId: string) => void;
  skipRecurringOccurrence: (recurringId: string, dateKey: string) => void;
  materializeRecurringTask: (virtualTaskId: string, extraUpdates?: Partial<Task>) => Task | null;

  // Calendar events & Daily planning
  createCalendarEvent: (evt: Omit<CalendarEvent, 'id'>) => CalendarEvent;
  updateCalendarEvent: (eventId: string, updates: Partial<CalendarEvent>) => void;
  deleteCalendarEvent: (eventId: string) => void;
  saveDailyPlan: (dateKey: string, updates: Partial<DailyPlanRecord>) => void;

  // Timers & Pomodoro
  startTaskTimer: (taskId: string, mode?: 'stopwatch' | 'pomodoro') => void;
  toggleTimerPaused: () => void;
  stopTimers: (commitElapsed?: boolean) => void;
  skipPomodoroPhase: () => void;
  tickTimers: (nowMs?: number) => void;

  // Workspace Data & Sync
  hydrateFromStorage: () => void;
  exportStateJson: () => string;
  importStateJson: (json: string) => { ok: boolean; error?: string };
  resetDemoWorkspace: () => void;
  clearWorkspaceData: () => void;
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function loadInitialPersistedState(): NiviiPersistedState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialDemoState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const demo = createInitialDemoState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
      return demo;
    }
    const parsed = parseAndSanitizeBackup(raw);
    if (parsed.ok) {
      // Also preserve extra slices not yet covered by minimal import check
      const rawObj = JSON.parse(raw) as Partial<NiviiPersistedState>;
      return {
        ...createInitialDemoState(),
        ...parsed.state,
        userSettings: {
          ...createInitialDemoState().userSettings,
          ...(rawObj.userSettings || {}),
          pomodoro_settings: {
            ...createInitialDemoState().userSettings.pomodoro_settings,
            ...(rawObj.userSettings?.pomodoro_settings || {}),
          },
          power_feature_settings: {
            ...createInitialDemoState().userSettings.power_feature_settings,
            ...(rawObj.userSettings?.power_feature_settings || {}),
          },
          keyboard_shortcuts: {
            ...createInitialDemoState().userSettings.keyboard_shortcuts,
            ...(rawObj.userSettings?.keyboard_shortcuts || {}),
          },
        },
        trash: Array.isArray(rawObj.trash) ? rawObj.trash : [],
        recurringTasks: rawObj.recurringTasks || {},
        taskTemplates: rawObj.taskTemplates || {},
        calendarEvents: rawObj.calendarEvents || {},
        dailyPlans: rawObj.dailyPlans || {},
        taskTimer: rawObj.taskTimer || parsed.state.taskTimer,
        pomodoro: rawObj.pomodoro || parsed.state.pomodoro,
      };
    }
  } catch {
    // Fallback cleanly to demo seed
  }
  return createInitialDemoState();
}

let broadcastChannel: BroadcastChannel | null = null;
if (typeof BroadcastChannel !== 'undefined') {
  broadcastChannel = new BroadcastChannel('nivii_sync_v1');
}

function extractPersistedSlice(state: NiviiPersistedState): NiviiPersistedState {
  return {
    version: state.version,
    demoSeeded: state.demoSeeded,
    userSettings: state.userSettings,
    tasks: state.tasks,
    trash: state.trash,
    labels: state.labels,
    lists: state.lists,
    order: state.order,
    recurringTasks: state.recurringTasks,
    taskTemplates: state.taskTemplates,
    calendarEvents: state.calendarEvents,
    dailyPlans: state.dailyPlans,
    taskTimer: state.taskTimer,
    pomodoro: state.pomodoro,
  };
}

function persistAndBroadcast(state: NiviiPersistedState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const slice = extractPersistedSlice(state);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slice));
    const payload = { source: WINDOW_INSTANCE_ID, timestamp: Date.now() };
    broadcastChannel?.postMessage(payload);
    window.niviiDesktop?.broadcastStateSync?.(payload);
  } catch {
    // Ignore storage quota exceptions cleanly
  }
}

function removeTaskFromAllOrders(
  orderMap: NiviiPersistedState['order'],
  taskId: string
): NiviiPersistedState['order'] {
  const next: NiviiPersistedState['order'] = {};
  for (const [k, entry] of Object.entries(orderMap)) {
    next[k] = entry.order.includes(taskId)
      ? { ...entry, order: entry.order.filter((id) => id !== taskId) }
      : entry;
  }
  return next;
}

function ensureOrderEntry(
  orderMap: NiviiPersistedState['order'],
  containerId: string
): NiviiPersistedState['order'] {
  if (orderMap[containerId]) return orderMap;
  const isDate = /^\d{4}-\d{2}-\d{2}$/.test(containerId);
  return {
    ...orderMap,
    [containerId]: {
      id: containerId,
      date: isDate ? containerId : null,
      list: !isDate,
      order: [],
    },
  };
}

const initialPersisted = loadInitialPersistedState();
const initialToday = todayDateKey();

export const usePlannerStore = create<PlannerStore>((set, get) => ({
  ...initialPersisted,
  ui: {
    selectedTaskId: null,
    selectedContainerId: initialToday,
    openTaskModalId: null,
    activeModal: null,
    settingsSection: 'customize',
    kanbanAnchorDate: initialToday,
    calendarDate: initialToday,
    timeboxDate: initialToday,
    expandedSubtasksByTask: {},
  },

  selectTask: (taskId, containerId) =>
    set((s) => ({
      ui: {
        ...s.ui,
        selectedTaskId: taskId,
        selectedContainerId: containerId !== undefined ? containerId : s.ui.selectedContainerId,
      },
    })),

  openTaskModal: (taskId) =>
    set((s) => ({
      ui: { ...s.ui, openTaskModalId: taskId, selectedTaskId: taskId ?? s.ui.selectedTaskId },
    })),

  setActiveModal: (modal, settingsSection) =>
    set((s) => ({
      ui: {
        ...s.ui,
        activeModal: modal,
        settingsSection: settingsSection ?? s.ui.settingsSection,
      },
    })),

  setKanbanAnchorDate: (dateKey) =>
    set((s) => ({ ui: { ...s.ui, kanbanAnchorDate: dateKey } })),

  setCalendarDate: (dateKey) =>
    set((s) => ({ ui: { ...s.ui, calendarDate: dateKey, timeboxDate: dateKey } })),

  setTimeboxDate: (dateKey) =>
    set((s) => ({ ui: { ...s.ui, timeboxDate: dateKey } })),

  shiftKanbanWindow: (deltaDays) =>
    set((s) => ({
      ui: {
        ...s.ui,
        kanbanAnchorDate: addDaysToDateKey(s.ui.kanbanAnchorDate, deltaDays),
      },
    })),

  shiftTimeboxDate: (deltaDays) =>
    set((s) => ({
      ui: {
        ...s.ui,
        timeboxDate: addDaysToDateKey(s.ui.timeboxDate, deltaDays),
      },
    })),

  goToTodayAll: () => {
    const t = todayDateKey();
    set((s) => ({
      ui: {
        ...s.ui,
        kanbanAnchorDate: t,
        calendarDate: t,
        timeboxDate: t,
      },
    }));
  },

  toggleSubtaskExpanded: (taskId, open) =>
    set((s) => ({
      ui: {
        ...s.ui,
        expandedSubtasksByTask: {
          ...s.ui.expandedSubtasksByTask,
          [taskId]: open !== undefined ? open : !s.ui.expandedSubtasksByTask[taskId],
        },
      },
    })),

  updateSettings: (partial) => {
    set((s) => {
      const next: NiviiPersistedState = {
        ...s,
        userSettings: { ...s.userSettings, ...partial },
      };
      persistAndBroadcast(next);
      return { userSettings: next.userSettings };
    });
  },

  updatePomodoroSettings: (partial) => {
    set((s) => {
      const nextPomoSettings = { ...s.userSettings.pomodoro_settings, ...partial };
      const nextUserSettings = { ...s.userSettings, pomodoro_settings: nextPomoSettings };
      const nextPomodoro = !s.pomodoro.active
        ? {
            ...s.pomodoro,
            phase_duration: nextPomoSettings.focus_duration_seconds,
            phase_time_left: nextPomoSettings.focus_duration_seconds,
          }
        : s.pomodoro;
      const next: NiviiPersistedState = {
        ...s,
        userSettings: nextUserSettings,
        pomodoro: nextPomodoro,
      };
      persistAndBroadcast(next);
      return { userSettings: nextUserSettings, pomodoro: nextPomodoro };
    });
  },

  updatePowerFeatures: (partial) => {
    set((s) => {
      const nextUserSettings = {
        ...s.userSettings,
        power_feature_settings: { ...s.userSettings.power_feature_settings, ...partial },
      };
      persistAndBroadcast({ ...s, userSettings: nextUserSettings });
      return { userSettings: nextUserSettings };
    });
  },

  updateKeyboardShortcut: (id, update) => {
    set((s) => {
      const existing = s.userSettings.keyboard_shortcuts[id] || { enabled: true, accelerator: '' };
      const nextUserSettings = {
        ...s.userSettings,
        keyboard_shortcuts: {
          ...s.userSettings.keyboard_shortcuts,
          [id]: { ...existing, ...update },
        },
      };
      persistAndBroadcast({ ...s, userSettings: nextUserSettings });
      return { userSettings: nextUserSettings };
    });
  },

  createTask: (payload) => {
    const state = get();
    const id = makeId('task');
    const dateKey = payload.date ?? (payload.start ? dateKeyFromDate(payload.start) : null);
    const listId = dateKey ? null : payload.listId || 'brain_dump';
    const containerId = dateKey || listId || 'brain_dump';
    const pos = payload.position || state.userSettings.new_task_position;

    const task: Task = {
      id,
      description: payload.description.trim() || 'Untitled task',
      notes: payload.notes ?? '',
      date: dateKey,
      start: payload.start ?? null,
      estimated_time:
        payload.estimated_time !== undefined
          ? payload.estimated_time
          : state.userSettings.default_estimated_time,
      actual_time: payload.actual_time ?? 0,
      complete: false,
      completed_at: null,
      created_at: new Date().toISOString(),
      due_date: payload.due_date ?? null,
      label: payload.label ?? null,
      listId,
      priority: payload.priority ?? null,
      subtasks: payload.subtasks ?? [],
    };

    const nextOrders = ensureOrderEntry(state.order, containerId);
    const existingList = nextOrders[containerId].order;
    const updatedOrder = pos === 'top' ? [id, ...existingList] : [...existingList, id];

    const updated: NiviiPersistedState = {
      ...state,
      tasks: { ...state.tasks, [id]: task },
      order: {
        ...nextOrders,
        [containerId]: { ...nextOrders[containerId], order: updatedOrder },
      },
    };
    persistAndBroadcast(updated);
    set({ tasks: updated.tasks, order: updated.order });
    return task;
  },

  updateTask: (taskId, updates) => {
    const state = get();
    if (taskId.startsWith('rec_')) {
      return state.materializeRecurringTask(taskId, updates);
    }
    const existing = state.tasks[taskId];
    if (!existing) return null;

    const merged: Task = { ...existing, ...updates };
    let nextOrder = state.order;

    // If container changed via date/listId update, sync order containers
    const oldContainer = existing.date || existing.listId || 'brain_dump';
    const newContainer = merged.date || merged.listId || 'brain_dump';
    if (oldContainer !== newContainer) {
      nextOrder = removeTaskFromAllOrders(nextOrder, taskId);
      nextOrder = ensureOrderEntry(nextOrder, newContainer);
      const pos = state.userSettings.new_task_position;
      const list = nextOrder[newContainer].order;
      nextOrder = {
        ...nextOrder,
        [newContainer]: {
          ...nextOrder[newContainer],
          order: pos === 'top' ? [taskId, ...list] : [...list, taskId],
        },
      };
    }

    const nextTasks = { ...state.tasks, [taskId]: merged };
    persistAndBroadcast({ ...state, tasks: nextTasks, order: nextOrder });
    set({ tasks: nextTasks, order: nextOrder });
    return merged;
  },

  toggleTaskComplete: (taskId, forceState) => {
    const state = get();
    if (taskId.startsWith('rec_')) {
      const materialized = state.materializeRecurringTask(taskId);
      if (materialized) {
        get().toggleTaskComplete(materialized.id, forceState ?? true);
      }
      return;
    }

    const existing = state.tasks[taskId];
    if (!existing) return;

    const nextComplete = forceState !== undefined ? forceState : !existing.complete;
    const autoFillDisabled = state.userSettings.auto_fill_actual_time_disabled;
    const actualTime =
      nextComplete && !autoFillDisabled && existing.estimated_time > 0 && (!existing.actual_time || existing.actual_time === 0)
        ? existing.estimated_time
        : existing.actual_time;

    const today = todayDateKey();
    const movedFromListToToday = nextComplete && !existing.date;
    const nextDate = movedFromListToToday ? today : existing.date;
    const nextListId = movedFromListToToday ? null : existing.listId;
    const targetContainer = nextDate || nextListId || 'brain_dump';

    const updatedTask: Task = {
      ...existing,
      complete: nextComplete,
      completed_at: nextComplete ? new Date().toISOString() : null,
      actual_time: actualTime,
      date: nextDate,
      listId: nextListId,
    };

    let nextOrder = state.order;
    if (movedFromListToToday) {
      nextOrder = removeTaskFromAllOrders(nextOrder, taskId);
      nextOrder = ensureOrderEntry(nextOrder, targetContainer);
      nextOrder = {
        ...nextOrder,
        [targetContainer]: {
          ...nextOrder[targetContainer],
          order: [...nextOrder[targetContainer].order, taskId],
        },
      };
    } else if (!state.userSettings.move_task_on_complete_disabled && nextOrder[targetContainer]) {
      const currentList = nextOrder[targetContainer].order.filter((id) => id !== taskId);
      const reordered = nextComplete ? [...currentList, taskId] : [taskId, ...currentList];
      nextOrder = {
        ...nextOrder,
        [targetContainer]: { ...nextOrder[targetContainer], order: reordered },
      };
    }

    const nextTasks = { ...state.tasks, [taskId]: updatedTask };
    persistAndBroadcast({ ...state, tasks: nextTasks, order: nextOrder });
    set({ tasks: nextTasks, order: nextOrder });
  },

  deleteTask: (taskId) => {
    const state = get();
    if (taskId.startsWith('rec_')) {
      const parsed = parseVirtualRecurringTaskId(taskId);
      if (parsed && state.recurringTasks[parsed.recurringId]) {
        state.skipRecurringOccurrence(parsed.recurringId, parsed.dateKey);
      }
      return;
    }

    const existing = state.tasks[taskId];
    if (!existing) return;

    const { [taskId]: _removed, ...remainingTasks } = state.tasks;
    const nextOrder = removeTaskFromAllOrders(state.order, taskId);
    const nextTrash = [
      { id: taskId, task: existing, deleted_at: new Date().toISOString() },
      ...state.trash,
    ].slice(0, 50);

    const stopActiveTimer = state.taskTimer.task_id === taskId;
    const nextTimer = stopActiveTimer
      ? { active: false, paused: false, task_id: null, elapsed_at_start: 0, started_at: null, mode: 'stopwatch' as const }
      : state.taskTimer;

    persistAndBroadcast({
      ...state,
      tasks: remainingTasks,
      order: nextOrder,
      trash: nextTrash,
      taskTimer: nextTimer,
    });
    set((s) => ({
      tasks: remainingTasks,
      order: nextOrder,
      trash: nextTrash,
      taskTimer: nextTimer,
      ui: {
        ...s.ui,
        selectedTaskId: s.ui.selectedTaskId === taskId ? null : s.ui.selectedTaskId,
        openTaskModalId: s.ui.openTaskModalId === taskId ? null : s.ui.openTaskModalId,
      },
    }));
  },

  restoreDeletedTask: (taskId) => {
    const state = get();
    const entry = state.trash.find((t) => t.id === taskId);
    if (!entry) return;
    const restored: Task = { ...entry.task };
    const containerId = restored.date || restored.listId || 'brain_dump';
    const nextOrder = ensureOrderEntry(state.order, containerId);
    const list = nextOrder[containerId].order.filter((id) => id !== taskId);
    const nextTrash = state.trash.filter((t) => t.id !== taskId);
    const nextTasks = { ...state.tasks, [taskId]: restored };
    const updatedOrder = {
      ...nextOrder,
      [containerId]: { ...nextOrder[containerId], order: [taskId, ...list] },
    };
    persistAndBroadcast({ ...state, tasks: nextTasks, order: updatedOrder, trash: nextTrash });
    set({ tasks: nextTasks, order: updatedOrder, trash: nextTrash });
  },

  permanentlyDeleteTrashItem: (taskId) => {
    const state = get();
    const nextTrash = state.trash.filter((t) => t.id !== taskId);
    persistAndBroadcast({ ...state, trash: nextTrash });
    set({ trash: nextTrash });
  },

  emptyTrash: () => {
    const state = get();
    persistAndBroadcast({ ...state, trash: [] });
    set({ trash: [] });
  },

  duplicateTask: (taskId) => {
    const state = get();
    const existing = state.tasks[taskId];
    if (!existing) return null;
    return state.createTask({
      description: `${existing.description} copy`,
      notes: existing.notes,
      date: existing.date,
      start: existing.start,
      estimated_time: existing.estimated_time,
      due_date: existing.due_date,
      label: existing.label,
      listId: existing.listId,
      priority: existing.priority,
      subtasks: existing.subtasks.map((st) => ({ ...st, id: makeId('st') })),
    });
  },

  moveTaskToContainer: (taskId, targetContainerId, targetIndex) => {
    const state = get();
    if (taskId.startsWith('rec_')) {
      const mat = state.materializeRecurringTask(taskId);
      if (mat) {
        get().moveTaskToContainer(mat.id, targetContainerId, targetIndex);
      }
      return;
    }

    const existing = state.tasks[taskId];
    if (!existing) return;

    const isDateTarget = /^\d{4}-\d{2}-\d{2}$/.test(targetContainerId);
    const updatedTask: Task = {
      ...existing,
      date: isDateTarget ? targetContainerId : null,
      listId: isDateTarget ? null : targetContainerId,
      start: isDateTarget && existing.date === targetContainerId ? existing.start : null,
    };

    let nextOrder = removeTaskFromAllOrders(state.order, taskId);
    nextOrder = ensureOrderEntry(nextOrder, targetContainerId);
    const destArr = [...nextOrder[targetContainerId].order];
    const insertIdx =
      targetIndex !== undefined && targetIndex >= 0 && targetIndex <= destArr.length
        ? targetIndex
        : state.userSettings.new_task_position === 'top'
        ? 0
        : destArr.length;
    destArr.splice(insertIdx, 0, taskId);

    const nextTasks = { ...state.tasks, [taskId]: updatedTask };
    const finalOrder = {
      ...nextOrder,
      [targetContainerId]: { ...nextOrder[targetContainerId], order: destArr },
    };
    persistAndBroadcast({ ...state, tasks: nextTasks, order: finalOrder });
    set({ tasks: nextTasks, order: finalOrder });
  },

  reorderWithinContainer: (containerId, fromIndex, toIndex) => {
    const state = get();
    const container = state.order[containerId];
    if (!container) return;
    if (fromIndex < 0 || fromIndex >= container.order.length || toIndex < 0 || toIndex >= container.order.length) {
      return;
    }
    const items = [...container.order];
    const [moved] = items.splice(fromIndex, 1);
    items.splice(toIndex, 0, moved);
    const nextOrder = {
      ...state.order,
      [containerId]: { ...container, order: items },
    };
    persistAndBroadcast({ ...state, order: nextOrder });
    set({ order: nextOrder });
  },

  scheduleTaskTimebox: (taskId, dateKey, startIso, estimatedSeconds) => {
    const state = get();
    if (taskId.startsWith('rec_')) {
      const mat = state.materializeRecurringTask(taskId, {
        date: dateKey,
        start: startIso,
        ...(estimatedSeconds !== undefined ? { estimated_time: estimatedSeconds } : {}),
      });
      return mat;
    }
    const existing = state.tasks[taskId];
    if (!existing) return;

    const est =
      estimatedSeconds !== undefined
        ? estimatedSeconds
        : existing.estimated_time > 0
        ? existing.estimated_time
        : 1800;

    let nextOrder = state.order;
    if (existing.date !== dateKey) {
      nextOrder = removeTaskFromAllOrders(nextOrder, taskId);
      nextOrder = ensureOrderEntry(nextOrder, dateKey);
      nextOrder = {
        ...nextOrder,
        [dateKey]: {
          ...nextOrder[dateKey],
          order: [...nextOrder[dateKey].order, taskId],
        },
      };
    }

    const updatedTask: Task = {
      ...existing,
      date: dateKey,
      listId: null,
      start: startIso,
      estimated_time: est,
    };

    const nextTasks = { ...state.tasks, [taskId]: updatedTask };
    persistAndBroadcast({ ...state, tasks: nextTasks, order: nextOrder });
    set({ tasks: nextTasks, order: nextOrder });
  },

  unscheduleTaskTimebox: (taskId) => {
    const state = get();
    const existing = state.tasks[taskId];
    if (!existing) return;
    const nextTasks = { ...state.tasks, [taskId]: { ...existing, start: null } };
    persistAndBroadcast({ ...state, tasks: nextTasks });
    set({ tasks: nextTasks });
  },

  rollOverOverdueTasks: (targetDate = todayDateKey()) => {
    const state = get();
    const overdue = Object.values(state.tasks).filter(
      (t) => t.date && !t.complete && t.date < targetDate
    );
    if (overdue.length === 0) return 0;

    let nextOrder = ensureOrderEntry(state.order, targetDate);
    const nextTasks = { ...state.tasks };
    const rollPos = state.userSettings.rollover_position;
    const addedIds: string[] = [];

    for (const task of overdue) {
      nextOrder = removeTaskFromAllOrders(nextOrder, task.id);
      nextTasks[task.id] = {
        ...task,
        rolled_over_from: task.rolled_over_from || task.date,
        last_rollover_date: targetDate,
        date: targetDate,
        start: null,
      };
      addedIds.push(task.id);
    }

    const currentTargetOrder = nextOrder[targetDate].order.filter((id) => !addedIds.includes(id));
    nextOrder = {
      ...nextOrder,
      [targetDate]: {
        ...nextOrder[targetDate],
        order: rollPos === 'top' ? [...addedIds, ...currentTargetOrder] : [...currentTargetOrder, ...addedIds],
      },
    };

    persistAndBroadcast({ ...state, tasks: nextTasks, order: nextOrder });
    set({ tasks: nextTasks, order: nextOrder });
    return overdue.length;
  },

  addSubtask: (taskId, description, index) => {
    const state = get();
    const existing = state.tasks[taskId];
    if (!existing) return null;
    const newSub: Subtask = { id: makeId('st'), description, complete: false };
    const nextSubs = [...existing.subtasks];
    const insertAt = index !== undefined ? Math.max(0, Math.min(index, nextSubs.length)) : nextSubs.length;
    nextSubs.splice(insertAt, 0, newSub);
    state.updateTask(taskId, { subtasks: nextSubs });
    return newSub;
  },

  updateSubtask: (taskId, subtaskId, updates) => {
    const state = get();
    const existing = state.tasks[taskId];
    if (!existing) return;
    const nextSubs = existing.subtasks.map((st) => (st.id === subtaskId ? { ...st, ...updates } : st));
    const allDone = nextSubs.length > 0 && nextSubs.every((st) => st.complete);
    state.updateTask(taskId, { subtasks: nextSubs });
    if (allDone && !existing.complete && !state.userSettings.auto_complete_on_subtasks_disabled) {
      get().toggleTaskComplete(taskId, true);
    }
  },

  deleteSubtask: (taskId, subtaskId) => {
    const state = get();
    const existing = state.tasks[taskId];
    if (!existing) return;
    state.updateTask(taskId, {
      subtasks: existing.subtasks.filter((st) => st.id !== subtaskId),
    });
  },

  reorderSubtasks: (taskId, fromIdx, toIdx) => {
    const state = get();
    const existing = state.tasks[taskId];
    if (!existing) return;
    const arr = [...existing.subtasks];
    if (fromIdx < 0 || fromIdx >= arr.length || toIdx < 0 || toIdx >= arr.length) return;
    const [moved] = arr.splice(fromIdx, 1);
    arr.splice(toIdx, 0, moved);
    state.updateTask(taskId, { subtasks: arr });
  },

  createLabel: (name, color) => {
    const state = get();
    const label: Label = {
      id: makeId('lbl'),
      name: name.trim() || 'Label',
      color,
      created_at: new Date().toISOString(),
    };
    const nextLabels = { ...state.labels, [label.id]: label };
    persistAndBroadcast({ ...state, labels: nextLabels });
    set({ labels: nextLabels });
    return label;
  },

  updateLabel: (labelId, updates) => {
    const state = get();
    const existing = state.labels[labelId];
    if (!existing) return;
    const nextLabels = { ...state.labels, [labelId]: { ...existing, ...updates } };
    persistAndBroadcast({ ...state, labels: nextLabels });
    set({ labels: nextLabels });
  },

  deleteLabel: (labelId) => {
    const state = get();
    const { [labelId]: _drop, ...remainingLabels } = state.labels;
    const nextTasks = { ...state.tasks };
    for (const [id, task] of Object.entries(nextTasks)) {
      if (task.label === labelId) {
        nextTasks[id] = { ...task, label: null };
      }
    }
    const nextFilters = state.userSettings.label_filters.filter((f) => f !== labelId);
    const nextSettings = { ...state.userSettings, label_filters: nextFilters };
    persistAndBroadcast({ ...state, labels: remainingLabels, tasks: nextTasks, userSettings: nextSettings });
    set({ labels: remainingLabels, tasks: nextTasks, userSettings: nextSettings });
  },

  createList: (title, icon = '📝') => {
    const state = get();
    const list: TaskList = {
      id: makeId('list'),
      title: title.trim() || 'New List',
      icon,
      created_at: new Date().toISOString(),
    };
    const nextLists = { ...state.lists, [list.id]: list };
    const nextOrder = ensureOrderEntry(state.order, list.id);
    persistAndBroadcast({ ...state, lists: nextLists, order: nextOrder });
    set({ lists: nextLists, order: nextOrder });
    return list;
  },

  updateList: (listId, updates) => {
    const state = get();
    const existing = state.lists[listId];
    if (!existing) return;
    const nextLists = { ...state.lists, [listId]: { ...existing, ...updates } };
    persistAndBroadcast({ ...state, lists: nextLists });
    set({ lists: nextLists });
  },

  deleteList: (listId) => {
    if (listId === 'brain_dump') return;
    const state = get();
    const { [listId]: _drop, ...remainingLists } = state.lists;
    const { [listId]: _dropOrder, ...remainingOrder } = state.order;
    const nextTasks = { ...state.tasks };
    const movedIds: string[] = [];
    for (const [id, task] of Object.entries(nextTasks)) {
      if (task.listId === listId) {
        nextTasks[id] = { ...task, listId: 'brain_dump' };
        movedIds.push(id);
      }
    }
    const brainDumpEntry = remainingOrder.brain_dump || { id: 'brain_dump', date: null, list: true, order: [] };
    remainingOrder.brain_dump = {
      ...brainDumpEntry,
      order: [...brainDumpEntry.order, ...movedIds],
    };
    persistAndBroadcast({ ...state, lists: remainingLists, order: remainingOrder, tasks: nextTasks });
    set({ lists: remainingLists, order: remainingOrder, tasks: nextTasks });
  },

  saveTaskAsTemplate: (taskId) => {
    const state = get();
    const task = state.tasks[taskId];
    if (!task) return null;
    const template: TaskTemplate = {
      id: makeId('tpl'),
      description: task.description,
      notes: task.notes,
      estimated_time: task.estimated_time,
      label: task.label,
      priority: task.priority,
      subtasks: task.subtasks.map((s) => ({ ...s, id: makeId('tst'), complete: false })),
      created_at: new Date().toISOString(),
    };
    const nextTemplates = { ...state.taskTemplates, [template.id]: template };
    persistAndBroadcast({ ...state, taskTemplates: nextTemplates });
    set({ taskTemplates: nextTemplates });
    return template;
  },

  instantiateTemplate: (templateId, containerId, startIso = null) => {
    const state = get();
    const tpl = state.taskTemplates[templateId];
    if (!tpl) return null;
    const isDate = /^\d{4}-\d{2}-\d{2}$/.test(containerId);
    return state.createTask({
      description: tpl.description,
      notes: tpl.notes,
      date: isDate ? containerId : null,
      listId: isDate ? null : containerId,
      start: startIso,
      estimated_time: tpl.estimated_time,
      label: tpl.label,
      priority: tpl.priority,
      subtasks: tpl.subtasks.map((s) => ({ ...s, id: makeId('st'), complete: false })),
    });
  },

  deleteTemplate: (templateId) => {
    const state = get();
    const { [templateId]: _drop, ...remaining } = state.taskTemplates;
    persistAndBroadcast({ ...state, taskTemplates: remaining });
    set({ taskTemplates: remaining });
  },

  createRecurringFromTask: (taskId, rruleStr) => {
    const state = get();
    const task = state.tasks[taskId];
    if (!task) return null;
    const recId = makeId('rec');
    let startTime: string | null = null;
    if (task.start) {
      const d = new Date(task.start);
      startTime = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }
    const baseDate = task.date || todayDateKey();
    const rec: RecurringTask = {
      id: recId,
      rrule: rruleStr,
      task_template: {
        description: task.description,
        notes: task.notes,
        estimated_time: task.estimated_time,
        label: task.label,
        priority: task.priority,
        start_time: startTime,
        subtasks: task.subtasks.map((s) => ({ description: s.description })),
      },
      exclusions: [],
      branched_tasks: { [baseDate]: task.id },
      created_at: baseDate + 'T00:00:00.000Z',
    };
    const updatedTask: Task = { ...task, recurring_task_id: recId, occurrence_date: baseDate };
    const nextTasks = { ...state.tasks, [task.id]: updatedTask };
    const nextRecs = { ...state.recurringTasks, [recId]: rec };
    persistAndBroadcast({ ...state, tasks: nextTasks, recurringTasks: nextRecs });
    set({ tasks: nextTasks, recurringTasks: nextRecs });
    return rec;
  },

  updateRecurringRule: (recurringId, rruleStr) => {
    const state = get();
    const rec = state.recurringTasks[recurringId];
    if (!rec) return;
    const nextRecs = { ...state.recurringTasks, [recurringId]: { ...rec, rrule: rruleStr } };
    persistAndBroadcast({ ...state, recurringTasks: nextRecs });
    set({ recurringTasks: nextRecs });
  },

  deleteRecurringSeries: (recurringId) => {
    const state = get();
    const { [recurringId]: _drop, ...remainingRecs } = state.recurringTasks;
    const nextTasks = { ...state.tasks };
    for (const [id, task] of Object.entries(nextTasks)) {
      if (task.recurring_task_id === recurringId) {
        nextTasks[id] = { ...task, recurring_task_id: null };
      }
    }
    persistAndBroadcast({ ...state, recurringTasks: remainingRecs, tasks: nextTasks });
    set({ recurringTasks: remainingRecs, tasks: nextTasks });
  },

  skipRecurringOccurrence: (recurringId, dateKey) => {
    const state = get();
    const rec = state.recurringTasks[recurringId];
    if (!rec) return;
    const exclusions = Array.from(new Set([...rec.exclusions, dateKey]));
    const nextRecs = { ...state.recurringTasks, [recurringId]: { ...rec, exclusions } };
    persistAndBroadcast({ ...state, recurringTasks: nextRecs });
    set({ recurringTasks: nextRecs });
  },

  materializeRecurringTask: (virtualTaskId, extraUpdates) => {
    const state = get();
    const parsed = parseVirtualRecurringTaskId(virtualTaskId);
    if (!parsed) return null;
    const { recurringId: recId, dateKey } = parsed;
    const rec = state.recurringTasks[recId];
    if (!rec) return null;

    if (rec.branched_tasks[dateKey] && state.tasks[rec.branched_tasks[dateKey]]) {
      const existingConcrete = state.tasks[rec.branched_tasks[dateKey]];
      if (extraUpdates) {
        return state.updateTask(existingConcrete.id, extraUpdates);
      }
      return existingConcrete;
    }

    const vTask = createVirtualRecurringTask(rec, dateKey);
    const created = state.createTask({
      description: extraUpdates?.description ?? vTask.description,
      notes: extraUpdates?.notes ?? vTask.notes,
      date: extraUpdates?.date !== undefined ? extraUpdates.date : dateKey,
      start: extraUpdates?.start !== undefined ? extraUpdates.start : vTask.start,
      estimated_time: extraUpdates?.estimated_time ?? vTask.estimated_time,
      label: extraUpdates?.label !== undefined ? extraUpdates.label : vTask.label,
      priority: extraUpdates?.priority !== undefined ? extraUpdates.priority : vTask.priority,
      subtasks: extraUpdates?.subtasks ?? vTask.subtasks.map((s) => ({ ...s, id: makeId('st') })),
    });

    const latest = get();
    const nextTasks = {
      ...latest.tasks,
      [created.id]: { ...latest.tasks[created.id], recurring_task_id: recId, occurrence_date: dateKey },
    };
    const nextRecs = {
      ...latest.recurringTasks,
      [recId]: {
        ...rec,
        branched_tasks: { ...rec.branched_tasks, [dateKey]: created.id },
      },
    };
    persistAndBroadcast({ ...latest, tasks: nextTasks, recurringTasks: nextRecs });
    set({ tasks: nextTasks, recurringTasks: nextRecs });
    return nextTasks[created.id];
  },

  createCalendarEvent: (evt) => {
    const state = get();
    const id = makeId('evt');
    const created: CalendarEvent = { id, ...evt };
    const nextEvents = { ...state.calendarEvents, [id]: created };
    persistAndBroadcast({ ...state, calendarEvents: nextEvents });
    set({ calendarEvents: nextEvents });
    return created;
  },

  updateCalendarEvent: (eventId, updates) => {
    const state = get();
    const existing = state.calendarEvents[eventId];
    if (!existing) return;
    const nextEvents = { ...state.calendarEvents, [eventId]: { ...existing, ...updates } };
    persistAndBroadcast({ ...state, calendarEvents: nextEvents });
    set({ calendarEvents: nextEvents });
  },

  deleteCalendarEvent: (eventId) => {
    const state = get();
    const { [eventId]: _drop, ...remaining } = state.calendarEvents;
    persistAndBroadcast({ ...state, calendarEvents: remaining });
    set({ calendarEvents: remaining });
  },

  saveDailyPlan: (dateKey, updates) => {
    const state = get();
    const existing = state.dailyPlans[dateKey] || {
      date: dateKey,
      goals: [],
      reviewedOverdue: false,
    };
    const nextPlans = {
      ...state.dailyPlans,
      [dateKey]: { ...existing, ...updates, date: dateKey },
    };
    persistAndBroadcast({ ...state, dailyPlans: nextPlans });
    set({ dailyPlans: nextPlans });
  },

  startTaskTimer: (taskId, mode = 'stopwatch') => {
    const state = get();
    let targetId = taskId;
    if (targetId.startsWith('rec_')) {
      const mat = state.materializeRecurringTask(targetId);
      if (!mat) return;
      targetId = mat.id;
    }

    const latest = get();
    const task = latest.tasks[targetId];
    if (!task) return;

    const now = Date.now();
    if (mode === 'pomodoro') {
      const pSettings = latest.userSettings.pomodoro_settings;
      const nextPomo = {
        active: true,
        paused: false,
        session_id: makeId('pomo'),
        task_id: targetId,
        phase: 'focus' as PomodoroPhase,
        phase_duration: pSettings.focus_duration_seconds,
        phase_time_left: pSettings.focus_duration_seconds,
        cycle_count: 0,
        last_tick_at: now,
      };
      const nextTaskTimer = {
        active: true,
        paused: false,
        task_id: targetId,
        elapsed_at_start: task.actual_time || 0,
        started_at: now,
        mode: 'pomodoro' as const,
      };
      persistAndBroadcast({ ...latest, pomodoro: nextPomo, taskTimer: nextTaskTimer });
      set({ pomodoro: nextPomo, taskTimer: nextTaskTimer });
      return;
    }

    const nextTaskTimer = {
      active: true,
      paused: false,
      task_id: targetId,
      elapsed_at_start: task.actual_time || 0,
      started_at: now,
      mode: 'stopwatch' as const,
    };
    const resetPomo = { ...latest.pomodoro, active: false, paused: false, last_tick_at: null };
    persistAndBroadcast({ ...latest, taskTimer: nextTaskTimer, pomodoro: resetPomo });
    set({ taskTimer: nextTaskTimer, pomodoro: resetPomo });
  },

  toggleTimerPaused: () => {
    const state = get();
    if (!state.taskTimer.active && !state.pomodoro.active) return;

    const now = Date.now();
    const nextPaused = state.pomodoro.active ? !state.pomodoro.paused : !state.taskTimer.paused;

    let nextTasks = state.tasks;
    if (nextPaused && state.taskTimer.started_at && state.taskTimer.task_id && state.tasks[state.taskTimer.task_id]) {
      const delta = Math.max(0, Math.floor((now - state.taskTimer.started_at) / 1000));
      const t = state.tasks[state.taskTimer.task_id];
      nextTasks = {
        ...state.tasks,
        [t.id]: { ...t, actual_time: (t.actual_time || 0) + delta },
      };
    }

    const nextTaskTimer = {
      ...state.taskTimer,
      paused: nextPaused,
      started_at: nextPaused ? null : now,
      elapsed_at_start:
        state.taskTimer.task_id && nextTasks[state.taskTimer.task_id]
          ? nextTasks[state.taskTimer.task_id].actual_time || 0
          : state.taskTimer.elapsed_at_start,
    };
    const nextPomo = {
      ...state.pomodoro,
      paused: nextPaused,
      last_tick_at: nextPaused ? null : now,
    };

    persistAndBroadcast({ ...state, tasks: nextTasks, taskTimer: nextTaskTimer, pomodoro: nextPomo });
    set({ tasks: nextTasks, taskTimer: nextTaskTimer, pomodoro: nextPomo });
  },

  stopTimers: (commitElapsed = true) => {
    const state = get();
    const now = Date.now();
    let nextTasks = state.tasks;
    if (
      commitElapsed &&
      state.taskTimer.active &&
      !state.taskTimer.paused &&
      state.taskTimer.started_at &&
      state.taskTimer.task_id &&
      state.tasks[state.taskTimer.task_id]
    ) {
      const delta = Math.max(0, Math.floor((now - state.taskTimer.started_at) / 1000));
      const t = state.tasks[state.taskTimer.task_id];
      nextTasks = {
        ...state.tasks,
        [t.id]: { ...t, actual_time: (t.actual_time || 0) + delta },
      };
    }
    const nextTaskTimer = {
      active: false,
      paused: false,
      task_id: null,
      elapsed_at_start: 0,
      started_at: null,
      mode: 'stopwatch' as const,
    };
    const nextPomo = {
      ...state.pomodoro,
      active: false,
      paused: false,
      session_id: null,
      task_id: null,
      phase: 'focus' as PomodoroPhase,
      phase_duration: state.userSettings.pomodoro_settings.focus_duration_seconds,
      phase_time_left: state.userSettings.pomodoro_settings.focus_duration_seconds,
      last_tick_at: null,
    };
    persistAndBroadcast({ ...state, tasks: nextTasks, taskTimer: nextTaskTimer, pomodoro: nextPomo });
    set({ tasks: nextTasks, taskTimer: nextTaskTimer, pomodoro: nextPomo });
  },

  skipPomodoroPhase: () => {
    const state = get();
    if (!state.pomodoro.active) return;
    const pSettings = state.userSettings.pomodoro_settings;
    const isFocus = state.pomodoro.phase === 'focus';
    const nextCycles = isFocus ? state.pomodoro.cycle_count + 1 : state.pomodoro.cycle_count;
    let nextPhase: PomodoroPhase;
    let nextDuration: number;

    if (isFocus) {
      const isLong = nextCycles % Math.max(1, pSettings.long_break_interval) === 0;
      nextPhase = isLong ? 'long_break' : 'short_break';
      nextDuration = isLong ? pSettings.long_break_duration_seconds : pSettings.short_break_duration_seconds;
    } else {
      nextPhase = 'focus';
      nextDuration = pSettings.focus_duration_seconds;
    }

    const nextPomo = {
      ...state.pomodoro,
      phase: nextPhase,
      phase_duration: nextDuration,
      phase_time_left: nextDuration,
      cycle_count: nextCycles,
      paused: false,
      last_tick_at: Date.now(),
    };
    persistAndBroadcast({ ...state, pomodoro: nextPomo });
    set({ pomodoro: nextPomo });
  },

  tickTimers: (nowMs = Date.now()) => {
    const state = get();
    if (state.pomodoro.active && !state.pomodoro.paused && state.pomodoro.last_tick_at) {
      const elapsedSec = Math.floor((nowMs - state.pomodoro.last_tick_at) / 1000);
      if (elapsedSec <= 0) return;

      const remaining = state.pomodoro.phase_time_left - elapsedSec;
      const pSettings = state.userSettings.pomodoro_settings;

      // Also track focus seconds on active task
      let nextTasks = state.tasks;
      if (state.pomodoro.phase === 'focus' && state.pomodoro.task_id && state.tasks[state.pomodoro.task_id]) {
        const t = state.tasks[state.pomodoro.task_id];
        nextTasks = {
          ...state.tasks,
          [t.id]: { ...t, actual_time: (t.actual_time || 0) + elapsedSec },
        };
      }

      if (remaining > 0) {
        const nextPomo = {
          ...state.pomodoro,
          phase_time_left: remaining,
          last_tick_at: state.pomodoro.last_tick_at + elapsedSec * 1000,
        };
        set({ tasks: nextTasks, pomodoro: nextPomo });
        return;
      }

      // Phase transition
      const wasFocus = state.pomodoro.phase === 'focus';
      if (pSettings.phase_end_sound_enabled && typeof window !== 'undefined') {
        playPhaseSound(wasFocus ? 'focus_end' : 'break_end');
      }
      if (pSettings.phase_end_notification_enabled && typeof window !== 'undefined') {
        const title = wasFocus ? 'Focus block complete' : 'Break finished';
        const body = wasFocus ? 'Time for a short breather!' : 'Ready to jump back into focus.';
        void window.niviiDesktop?.showNotification(title, body);
      }

      const nextCycles = wasFocus ? state.pomodoro.cycle_count + 1 : state.pomodoro.cycle_count;
      let nextPhase: PomodoroPhase;
      let nextDur: number;
      if (wasFocus) {
        const isLong = nextCycles % Math.max(1, pSettings.long_break_interval) === 0;
        nextPhase = isLong ? 'long_break' : 'short_break';
        nextDur = isLong ? pSettings.long_break_duration_seconds : pSettings.short_break_duration_seconds;
      } else {
        nextPhase = 'focus';
        nextDur = pSettings.focus_duration_seconds;
      }

      const shouldAutoRun = wasFocus ? pSettings.auto_start_breaks : pSettings.auto_start_focus;
      const nextPomo = {
        ...state.pomodoro,
        phase: nextPhase,
        phase_duration: nextDur,
        phase_time_left: nextDur,
        cycle_count: nextCycles,
        paused: !shouldAutoRun,
        last_tick_at: shouldAutoRun ? nowMs : null,
      };
      persistAndBroadcast({ ...state, tasks: nextTasks, pomodoro: nextPomo });
      set({ tasks: nextTasks, pomodoro: nextPomo });
      return;
    }

    // For stopwatch mode, UI derives live seconds cleanly from started_at + elapsed_at_start
    if (state.taskTimer.active && !state.taskTimer.paused && state.taskTimer.started_at && state.taskTimer.task_id) {
      const task = state.tasks[state.taskTimer.task_id];
      if (!task) return;
      const elapsedSec = Math.floor((nowMs - state.taskTimer.started_at) / 1000);
      if (elapsedSec >= 5) {
        const nextTasks = {
          ...state.tasks,
          [task.id]: { ...task, actual_time: (task.actual_time || 0) + elapsedSec },
        };
        const nextTaskTimer = {
          ...state.taskTimer,
          elapsed_at_start: nextTasks[task.id].actual_time,
          started_at: state.taskTimer.started_at + elapsedSec * 1000,
        };
        persistAndBroadcast({ ...state, tasks: nextTasks, taskTimer: nextTaskTimer });
        set({ tasks: nextTasks, taskTimer: nextTaskTimer });
      }
    }
  },

  hydrateFromStorage: () => {
    const fresh = loadInitialPersistedState();
    set({
      version: fresh.version,
      demoSeeded: fresh.demoSeeded,
      userSettings: fresh.userSettings,
      tasks: fresh.tasks,
      trash: fresh.trash,
      labels: fresh.labels,
      lists: fresh.lists,
      order: fresh.order,
      recurringTasks: fresh.recurringTasks,
      taskTemplates: fresh.taskTemplates,
      calendarEvents: fresh.calendarEvents,
      dailyPlans: fresh.dailyPlans,
      taskTimer: fresh.taskTimer,
      pomodoro: fresh.pomodoro,
    });
  },

  exportStateJson: () => {
    return JSON.stringify(extractPersistedSlice(get()), null, 2);
  },

  importStateJson: (json) => {
    const parsed = parseAndSanitizeBackup(json);
    if (!parsed.ok) return { ok: false, error: parsed.error };
    persistAndBroadcast(parsed.state);
    set({
      ...parsed.state,
    });
    return { ok: true };
  },

  resetDemoWorkspace: () => {
    const currentTheme = get().userSettings.user_theme;
    const demo = createInitialDemoState();
    demo.userSettings.user_theme = currentTheme;
    persistAndBroadcast(demo);
    set({ ...demo });
  },

  clearWorkspaceData: () => {
    const currentTheme = get().userSettings.user_theme;
    const empty = createEmptyWorkspaceState(currentTheme);
    persistAndBroadcast(empty);
    set({ ...empty });
  },
}));

// Cross-window state synchronization listeners (web BroadcastChannel + Electron IPC)
if (typeof window !== 'undefined') {
  broadcastChannel?.addEventListener('message', (event) => {
    if (event.data?.source && event.data.source !== WINDOW_INSTANCE_ID) {
      usePlannerStore.getState().hydrateFromStorage();
    }
  });
  window.niviiDesktop?.onStateSync?.((payload) => {
    if (payload.source !== WINDOW_INSTANCE_ID) {
      usePlannerStore.getState().hydrateFromStorage();
    }
  });
}

// Helper selector to get ordered tasks (including virtual recurring tasks) for a container
export function getTasksForContainer(state: PlannerStore, containerId: string): Task[] {
  const isDate = /^\d{4}-\d{2}-\d{2}$/.test(containerId);
  const { hide_complete, hide_timeboxed, label_filters } = state.userSettings;
  const orderIds = state.order[containerId]?.order || [];

  const concreteInContainer: Task[] = [];
  const seen = new Set<string>();

  for (const id of orderIds) {
    const t = state.tasks[id];
    if (!t) continue;
    const matchesContainer = isDate ? t.date === containerId : (t.listId || 'brain_dump') === containerId && !t.date;
    if (matchesContainer) {
      concreteInContainer.push(t);
      seen.add(id);
    }
  }

  for (const t of Object.values(state.tasks)) {
    if (seen.has(t.id)) continue;
    const matchesContainer = isDate ? t.date === containerId : (t.listId || 'brain_dump') === containerId && !t.date;
    if (matchesContainer) {
      concreteInContainer.push(t);
    }
  }

  const virtualRecurring: Task[] = [];
  if (isDate) {
    for (const rec of Object.values(state.recurringTasks)) {
      if (rec.exclusions.includes(containerId)) continue;
      const branchedId = rec.branched_tasks[containerId];
      if (branchedId && state.tasks[branchedId]) continue;
      if (doesRRuleMatchDate(rec.rrule, rec.created_at, containerId)) {
        virtualRecurring.push(createVirtualRecurringTask(rec, containerId));
      }
    }
  }

  const combined = [...concreteInContainer, ...virtualRecurring];
  return combined.filter((t) => {
    if (hide_complete && t.complete) return false;
    if (hide_timeboxed && t.start) return false;
    if (label_filters.length > 0 && (!t.label || !label_filters.includes(t.label))) return false;
    return true;
  });
}

export function getFilteredDayTasksTotalSeconds(
  state: PlannerStore,
  dateKey: string
): { estimated: number; actual: number; count: number; completedCount: number } {
  const excludedLabels = new Set(state.userSettings.work_threshold_excluded_labels || []);
  const tasks = getTasksForContainer(state, dateKey);
  let estimated = 0;
  let actual = 0;
  let completedCount = 0;
  for (const t of tasks) {
    if (t.complete) completedCount++;
    if (t.label && excludedLabels.has(t.label)) continue;
    estimated += t.estimated_time || 0;
    actual += t.actual_time || 0;
  }
  return { estimated, actual, count: tasks.length, completedCount };
}
