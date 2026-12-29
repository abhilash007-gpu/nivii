import { DEFAULT_USER_SETTINGS } from '@/data/demoSeed';
import type { Label, NiviiPersistedState, Task, TaskList } from '@/types/planner';

const HEX_COLOR_RE = /^#[0-9a-f]{3,8}$/i;

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const proto = Object.getPrototypeOf(val);
  return proto === Object.prototype || proto === null;
}

function safeString(val: unknown, fallback = '', maxLen = 4000): string {
  if (typeof val !== 'string') return fallback;
  return val.slice(0, maxLen);
}

function safeNumber(val: unknown, fallback = 0, min = 0, max = 86400 * 7): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function safeColor(val: unknown, fallback = '#5B5CE2'): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return HEX_COLOR_RE.test(trimmed) ? trimmed : fallback;
}

function stripDangerousKeys<T extends Record<string, unknown>>(obj: unknown): Record<string, T> {
  if (!isPlainRecord(obj)) return {};
  const result: Record<string, T> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    if (isPlainRecord(v)) {
      result[k] = v as T;
    }
  }
  return result;
}

export function sanitizeTask(rawId: string, raw: unknown): Task | null {
  if (!isPlainRecord(raw)) return null;
  const id = safeString(raw.id || rawId, rawId, 128);
  if (!id) return null;

  const rawSubtasks = Array.isArray(raw.subtasks) ? raw.subtasks : [];
  const subtasks = rawSubtasks
    .filter((s): s is Record<string, unknown> => isPlainRecord(s))
    .slice(0, 100)
    .map((s, idx) => ({
      id: safeString(s.id, `${id}_st_${idx}`, 128),
      description: safeString(s.description, '', 500),
      complete: Boolean(s.complete),
    }));

  const priority = raw.priority === '1' || raw.priority === '2' || raw.priority === '3' ? raw.priority : null;

  return {
    id,
    description: safeString(raw.description, 'Untitled task', 500),
    notes: safeString(raw.notes, '', 16000),
    date: typeof raw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.date) ? raw.date : null,
    start: typeof raw.start === 'string' && !Number.isNaN(Date.parse(raw.start)) ? raw.start : null,
    estimated_time: safeNumber(raw.estimated_time, 0),
    actual_time: safeNumber(raw.actual_time, 0),
    complete: Boolean(raw.complete),
    completed_at:
      typeof raw.completed_at === 'string' && !Number.isNaN(Date.parse(raw.completed_at)) ? raw.completed_at : null,
    created_at:
      typeof raw.created_at === 'string' && !Number.isNaN(Date.parse(raw.created_at))
        ? raw.created_at
        : new Date().toISOString(),
    due_date: typeof raw.due_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.due_date) ? raw.due_date : null,
    label: typeof raw.label === 'string' ? safeString(raw.label, '', 128) : null,
    listId: typeof raw.listId === 'string' ? safeString(raw.listId, '', 128) : null,
    priority,
    subtasks,
    attachments: [],
    recurring_task_id: typeof raw.recurring_task_id === 'string' ? safeString(raw.recurring_task_id, '', 128) : null,
    occurrence_date:
      typeof raw.occurrence_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.occurrence_date)
        ? raw.occurrence_date
        : null,
    last_rollover_date:
      typeof raw.last_rollover_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.last_rollover_date)
        ? raw.last_rollover_date
        : null,
    rolled_over_from:
      typeof raw.rolled_over_from === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.rolled_over_from)
        ? raw.rolled_over_from
        : null,
  };
}

export function parseAndSanitizeBackup(jsonText: string): { ok: true; state: NiviiPersistedState } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax in backup file.' };
  }

  if (!isPlainRecord(parsed)) {
    return { ok: false, error: 'Backup root must be a JSON object.' };
  }

  const tasks: Record<string, Task> = {};
  if (isPlainRecord(parsed.tasks)) {
    for (const [k, v] of Object.entries(parsed.tasks)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      const sanitized = sanitizeTask(k, v);
      if (sanitized) tasks[sanitized.id] = sanitized;
    }
  }

  const labels: Record<string, Label> = {};
  if (isPlainRecord(parsed.labels)) {
    for (const [k, v] of Object.entries(parsed.labels)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype' || !isPlainRecord(v)) continue;
      const id = safeString(v.id || k, k, 128);
      labels[id] = {
        id,
        name: safeString(v.name, 'Label', 80),
        color: safeColor(v.color),
        created_at: safeString(v.created_at, new Date().toISOString(), 64),
      };
    }
  }

  const lists: Record<string, TaskList> = {};
  if (isPlainRecord(parsed.lists)) {
    for (const [k, v] of Object.entries(parsed.lists)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype' || !isPlainRecord(v)) continue;
      const id = safeString(v.id || k, k, 128);
      lists[id] = {
        id,
        title: safeString(v.title, 'List', 100),
        icon: safeString(v.icon, '📝', 16),
        created_at: safeString(v.created_at, new Date().toISOString(), 64),
      };
    }
  }

  const order: NiviiPersistedState['order'] = {
    brain_dump: { id: 'brain_dump', date: null, list: true, order: [] },
  };
  if (isPlainRecord(parsed.order)) {
    for (const [k, v] of Object.entries(parsed.order)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype' || !isPlainRecord(v)) continue;
      const arr = Array.isArray(v.order)
        ? v.order.filter((id): id is string => typeof id === 'string' && Boolean(tasks[id]))
        : [];
      order[k] = {
        id: safeString(v.id || k, k, 128),
        date: typeof v.date === 'string' ? v.date : null,
        list: Boolean(v.list),
        order: arr,
      };
    }
  }

  const rawSettings = isPlainRecord(parsed.userSettings) ? parsed.userSettings : {};
  const user_theme =
    rawSettings.user_theme === 'light' || rawSettings.user_theme === 'dark' || rawSettings.user_theme === 'system'
      ? rawSettings.user_theme
      : DEFAULT_USER_SETTINGS.user_theme;
  const mode =
    rawSettings.mode === 'kanban' || rawSettings.mode === 'calendar' || rawSettings.mode === 'today'
      ? rawSettings.mode
      : DEFAULT_USER_SETTINGS.mode;
  const time_format =
    rawSettings.time_format === '12_hour' || rawSettings.time_format === '24_hour'
      ? rawSettings.time_format
      : DEFAULT_USER_SETTINGS.time_format;

  const userSettings = {
    ...DEFAULT_USER_SETTINGS,
    ...(typeof rawSettings.name === 'string' ? { name: safeString(rawSettings.name, 'Alex', 80) } : {}),
    user_theme,
    mode,
    time_format,
    work_threshold: safeNumber(rawSettings.work_threshold, DEFAULT_USER_SETTINGS.work_threshold, 1, 24),
    default_estimated_time: safeNumber(
      rawSettings.default_estimated_time,
      DEFAULT_USER_SETTINGS.default_estimated_time,
      0,
      86400
    ),
  };

  return {
    ok: true,
    state: {
      version: 1,
      demoSeeded: Boolean(parsed.demoSeeded),
      userSettings,
      tasks,
      trash: [],
      labels,
      lists,
      order,
      recurringTasks: stripDangerousKeys(parsed.recurringTasks) as unknown as NiviiPersistedState['recurringTasks'],
      taskTemplates: stripDangerousKeys(parsed.taskTemplates) as unknown as NiviiPersistedState['taskTemplates'],
      calendarEvents: stripDangerousKeys(parsed.calendarEvents) as unknown as NiviiPersistedState['calendarEvents'],
      dailyPlans: stripDangerousKeys(parsed.dailyPlans) as unknown as NiviiPersistedState['dailyPlans'],
      taskTimer: {
        active: false,
        paused: false,
        task_id: null,
        elapsed_at_start: 0,
        started_at: null,
        mode: 'stopwatch',
      },
      pomodoro: {
        active: false,
        paused: false,
        session_id: null,
        task_id: null,
        phase: 'focus',
        phase_duration: userSettings.pomodoro_settings.focus_duration_seconds,
        phase_time_left: userSettings.pomodoro_settings.focus_duration_seconds,
        cycle_count: 0,
        last_tick_at: null,
      },
    },
  };
}
