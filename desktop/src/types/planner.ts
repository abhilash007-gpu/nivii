export type TaskPriority = '1' | '2' | '3' | null;

export interface Subtask {
  id: string;
  description: string;
  complete: boolean;
}

export interface TaskAttachment {
  id: string;
  name: string;
  type: 'link' | 'file';
  url?: string;
  size?: number;
  createdAt: string;
}

export interface Task {
  id: string;
  description: string;
  notes: string;
  date: string | null; // YYYY-MM-DD (local account date key)
  start: string | null; // ISO timestamp for timeboxed start time
  estimated_time: number; // seconds
  actual_time: number; // seconds
  complete: boolean;
  completed_at: string | null;
  created_at: string;
  due_date: string | null; // YYYY-MM-DD or null
  label: string | null; // Label id or null
  listId: string | null; // 'brain_dump' | list.id | null
  priority: TaskPriority;
  subtasks: Subtask[];
  attachments?: TaskAttachment[];
  recurring_task_id?: string | null;
  occurrence_date?: string | null;
  last_rollover_date?: string | null;
  rolled_over_from?: string | null;
}

export interface DeletedTaskSnapshot {
  id: string;
  task: Task;
  deleted_at: string;
}

export interface Label {
  id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface TaskList {
  id: string;
  title: string;
  icon: string;
  created_at: string;
}

export interface ContainerOrder {
  id: string;
  date: string | null;
  list: boolean;
  order: string[];
}

export interface RecurringTask {
  id: string;
  rrule: string;
  task_template: {
    description: string;
    notes?: string;
    estimated_time: number;
    label: string | null;
    priority?: TaskPriority;
    start_time?: string | null; // HH:mm
    subtasks?: Array<{ description: string }>;
  };
  exclusions: string[]; // YYYY-MM-DD dates skipped
  branched_tasks: Record<string, string>; // YYYY-MM-DD -> concrete taskId
  created_at: string;
}

export interface TaskTemplate {
  id: string;
  description: string;
  notes: string;
  estimated_time: number;
  label: string | null;
  priority: TaskPriority;
  subtasks: Subtask[];
  created_at: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  start: string; // ISO
  end: string; // ISO
  allDay?: boolean;
  color?: string;
  calendarName?: string;
  notes?: string;
}

export interface DailyPlanRecord {
  date: string; // YYYY-MM-DD
  goals: string[];
  reviewedOverdue: boolean;
  completedPlanningAt?: string;
  shutdownReflection?: string;
  shutdownMood?: 'great' | 'good' | 'okay' | 'tired' | null;
  completedShutdownAt?: string;
}

export type PomodoroPhase = 'focus' | 'short_break' | 'long_break' | 'next_focus_ready';

export interface PomodoroSettings {
  focus_duration_seconds: number;
  short_break_duration_seconds: number;
  long_break_duration_seconds: number;
  long_break_interval: number;
  auto_start_breaks: boolean;
  auto_start_focus: boolean;
  phase_end_sound_enabled: boolean;
  phase_end_notification_enabled: boolean;
}

export interface PomodoroState {
  active: boolean;
  paused: boolean;
  session_id: string | null;
  task_id: string | null;
  phase: PomodoroPhase;
  phase_duration: number;
  phase_time_left: number;
  cycle_count: number;
  last_tick_at: number | null;
}

export interface TaskTimerState {
  active: boolean;
  paused: boolean;
  task_id: string | null;
  elapsed_at_start: number;
  started_at: number | null;
  mode: 'stopwatch' | 'pomodoro';
}

export interface KeyboardShortcutSetting {
  enabled: boolean;
  accelerator: string;
}

export interface PowerFeatureSettings {
  analytics_enabled: boolean;
  attachments_enabled: boolean;
  daily_planning_enabled: boolean;
  due_dates: { enabled: boolean };
  pomodoro_enabled: boolean;
  priority_enabled: boolean;
  templates_enabled: boolean;
}

export type AppMode = 'kanban' | 'calendar' | 'today';
export type SidebarMode = 'lists' | 'due_dates' | 'templates';
export type CalendarViewType = 'day' | 'twoDay' | 'threeDay' | 'week' | 'month';
export type ThemePreference = 'light' | 'dark' | 'system';

export interface UserSettings {
  name: string;
  user_theme: ThemePreference;
  mode: AppMode;
  sidebar_mode: SidebarMode;
  sidebar_width: number;
  hide_sidebar: boolean;
  hide_calendar_sidebar: boolean;
  active_calendar_type: CalendarViewType;
  kanban_days_visible: number;
  calendar_zoom_level: number; // 75 - 160
  calendar_first_day_of_week: 0 | 1; // 0 Sun, 1 Mon
  calendar_show_weekends: boolean;
  calendar_snap_duration: '00:15:00' | '00:30:00';
  time_format: '12_hour' | '24_hour';
  slotMinTime: string; // HH:00
  default_estimated_time: number; // seconds
  new_task_position: 'top' | 'bottom';
  inline_label_enabled: boolean;
  hide_complete: boolean;
  hide_timeboxed: boolean;
  label_filters: string[];
  move_task_on_complete_disabled: boolean;
  auto_fill_actual_time_disabled: boolean;
  auto_complete_on_subtasks_disabled: boolean;
  rollover_disabled: boolean;
  rollover_position: 'top' | 'bottom';
  work_threshold: number; // hours
  enable_work_threshold: boolean;
  work_threshold_excluded_labels: string[];
  card_layout: 'comfortable' | 'compact';
  dailyPlanningTime: string;
  dailyPlanningTimeEnabled: boolean;
  dailyShutDownTime: string;
  dailyShutDownTimeEnabled: boolean;
  float_ellie_on_top: boolean;
  floating_timer_enabled: boolean;
  focus_background: string;
  pomodoro_settings: PomodoroSettings;
  power_feature_settings: PowerFeatureSettings;
  keyboard_shortcuts: Record<string, KeyboardShortcutSetting>;
}

export interface NiviiPersistedState {
  version: number;
  userSettings: UserSettings;
  tasks: Record<string, Task>;
  trash: DeletedTaskSnapshot[];
  labels: Record<string, Label>;
  lists: Record<string, TaskList>;
  order: Record<string, ContainerOrder>;
  recurringTasks: Record<string, RecurringTask>;
  taskTemplates: Record<string, TaskTemplate>;
  calendarEvents: Record<string, CalendarEvent>;
  dailyPlans: Record<string, DailyPlanRecord>;
  taskTimer: TaskTimerState;
  pomodoro: PomodoroState;
  demoSeeded: boolean;
}
