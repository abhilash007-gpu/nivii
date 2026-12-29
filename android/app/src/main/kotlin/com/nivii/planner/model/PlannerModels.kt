package com.nivii.planner.model

import kotlinx.serialization.Serializable

@Serializable
data class Subtask(
  val id: String,
  val description: String,
  val complete: Boolean = false,
)

@Serializable
data class PlannerTask(
  val id: String,
  val description: String,
  val notes: String = "",
  val date: String? = null, // YYYY-MM-DD
  val start: String? = null, // HH:mm local or ISO datetime string
  val estimated_time: Int = 0, // seconds
  val actual_time: Int = 0, // seconds
  val complete: Boolean = false,
  val completed_at: String? = null,
  val created_at: String = "",
  val due_date: String? = null,
  val label: String? = null,
  val listId: String? = null,
  val priority: String? = null, // "1", "2", "3", or null
  val subtasks: List<Subtask> = emptyList(),
  val recurring_task_id: String? = null,
  val occurrence_date: String? = null,
  val rolled_over_from: String? = null,
)

@Serializable
data class DeletedTaskSnapshot(
  val id: String,
  val task: PlannerTask,
  val deleted_at: String,
)

@Serializable
data class TaskLabel(
  val id: String,
  val name: String,
  val color: String,
  val created_at: String = "",
)

@Serializable
data class TaskList(
  val id: String,
  val title: String,
  val icon: String = "📝",
  val created_at: String = "",
)

@Serializable
data class ContainerOrder(
  val id: String,
  val date: String? = null,
  val list: Boolean = false,
  val order: List<String> = emptyList(),
)

@Serializable
data class RecurringTemplateData(
  val description: String,
  val notes: String = "",
  val estimated_time: Int = 1800,
  val label: String? = null,
  val priority: String? = null,
  val start_time: String? = null, // HH:mm
  val subtasks: List<String> = emptyList(),
)

@Serializable
data class RecurringTask(
  val id: String,
  val rrule: String,
  val task_template: RecurringTemplateData,
  val exclusions: List<String> = emptyList(),
  val branched_tasks: Map<String, String> = emptyMap(),
  val created_at: String = "",
)

@Serializable
data class TaskTemplate(
  val id: String,
  val description: String,
  val notes: String = "",
  val estimated_time: Int = 1800,
  val label: String? = null,
  val priority: String? = null,
  val subtasks: List<Subtask> = emptyList(),
  val created_at: String = "",
)

@Serializable
data class CalendarEvent(
  val id: String,
  val title: String,
  val date: String, // YYYY-MM-DD
  val start: String, // ISO string
  val end: String, // ISO string
  val allDay: Boolean = false,
  val color: String = "#4285F4",
  val calendarName: String = "Local Calendar",
)

@Serializable
data class DailyPlanRecord(
  val date: String,
  val goals: List<String> = emptyList(),
  val reviewedOverdue: Boolean = false,
  val shutdownReflection: String = "",
  val shutdownMood: String? = null,
)

@Serializable
data class PomodoroSettings(
  val focus_duration_seconds: Int = 1500,
  val short_break_duration_seconds: Int = 300,
  val long_break_duration_seconds: Int = 900,
  val long_break_interval: Int = 4,
  val phase_end_sound_enabled: Boolean = true,
)

@Serializable
data class UserSettings(
  val name: String = "Alex Patel",
  val user_theme: String = "light", // "light", "dark", "system"
  val time_format: String = "12_hour", // "12_hour", "24_hour"
  val default_estimated_time: Int = 0,
  val new_task_position: String = "top",
  val hide_complete: Boolean = false,
  val hide_timeboxed: Boolean = false,
  val label_filters: List<String> = emptyList(),
  val work_threshold: Int = 8,
  val pomodoro_settings: PomodoroSettings = PomodoroSettings(),
)

@Serializable
data class NiviiWorkspaceState(
  val version: Int = 1,
  val demoSeeded: Boolean = true,
  val userSettings: UserSettings = UserSettings(),
  val tasks: Map<String, PlannerTask> = emptyMap(),
  val trash: List<DeletedTaskSnapshot> = emptyList(),
  val labels: Map<String, TaskLabel> = emptyMap(),
  val lists: Map<String, TaskList> = emptyMap(),
  val order: Map<String, ContainerOrder> = emptyMap(),
  val recurringTasks: Map<String, RecurringTask> = emptyMap(),
  val taskTemplates: Map<String, TaskTemplate> = emptyMap(),
  val calendarEvents: Map<String, CalendarEvent> = emptyMap(),
  val dailyPlans: Map<String, DailyPlanRecord> = emptyMap(),
)

enum class PomodoroPhase { FOCUS, SHORT_BREAK, LONG_BREAK }

data class ActiveTimerUiState(
  val active: Boolean = false,
  val paused: Boolean = false,
  val isPomodoro: Boolean = false,
  val taskId: String? = null,
  val taskTitle: String = "",
  val phase: PomodoroPhase = PomodoroPhase.FOCUS,
  val phaseDurationSec: Int = 1500,
  val remainingOrElapsedSec: Int = 0,
  val cycleCount: Int = 0,
)
