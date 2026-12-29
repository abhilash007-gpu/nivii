package com.nivii.planner.data

import com.nivii.planner.domain.DateTimeUtils
import com.nivii.planner.model.CalendarEvent
import com.nivii.planner.model.ContainerOrder
import com.nivii.planner.model.DailyPlanRecord
import com.nivii.planner.model.NiviiWorkspaceState
import com.nivii.planner.model.PlannerTask
import com.nivii.planner.model.RecurringTask
import com.nivii.planner.model.RecurringTemplateData
import com.nivii.planner.model.Subtask
import com.nivii.planner.model.TaskLabel
import com.nivii.planner.model.TaskList
import com.nivii.planner.model.TaskTemplate
import com.nivii.planner.model.UserSettings
import java.time.Instant

object DemoSeed {
  fun createInitialState(): NiviiWorkspaceState {
    val today = DateTimeUtils.todayKey()
    val tomorrow = DateTimeUtils.addDays(today, 1)
    val dayAfter = DateTimeUtils.addDays(today, 2)
    val yesterday = DateTimeUtils.addDays(today, -1)
    val nowIso = Instant.now().toString()

    return NiviiWorkspaceState(
      version = 1,
      demoSeeded = true,
      userSettings = UserSettings(name = "Alex Patel", user_theme = "light"),
      labels = mapOf(
        "lbl_work" to TaskLabel("lbl_work", "Work", "#5B5CE2", nowIso),
        "lbl_personal" to TaskLabel("lbl_personal", "Personal", "#F2994A", nowIso),
        "lbl_health" to TaskLabel("lbl_health", "Health", "#2AA876", nowIso),
        "lbl_errands" to TaskLabel("lbl_errands", "Errands", "#E2557B", nowIso),
        "lbl_admin" to TaskLabel("lbl_admin", "Admin", "#8E8E93", nowIso),
      ),
      lists = mapOf(
        "list_work_backlog" to TaskList("list_work_backlog", "Backlog", "📌", nowIso),
        "list_personal" to TaskList("list_personal", "Personal", "🌿", nowIso),
      ),
      tasks = mapOf(
        "t_1" to PlannerTask(
          id = "t_1",
          description = "Finalize Q2 product roadmap & priorities",
          notes = "Include engineering milestones and mobile sync targets.",
          date = today,
          start = DateTimeUtils.buildIsoStart(today, 9 * 60 + 30),
          estimated_time = 5400,
          actual_time = 0,
          created_at = nowIso,
          due_date = tomorrow,
          label = "lbl_work",
          priority = "1",
          subtasks = listOf(
            Subtask("st_1", "Review top 5 feature requests", true),
            Subtask("st_2", "Estimate sprint capacity", false),
            Subtask("st_3", "Share draft with team", false),
          ),
        ),
        "t_2" to PlannerTask(
          id = "t_2",
          description = "Deep focus: Write design spec for timebox sync",
          notes = "Keep layout minimal and responsive.",
          date = today,
          start = DateTimeUtils.buildIsoStart(today, 14 * 60),
          estimated_time = 3600,
          actual_time = 300,
          created_at = nowIso,
          due_date = today,
          label = "lbl_work",
          priority = "2",
        ),
        "t_3" to PlannerTask(
          id = "t_3",
          description = "30 min afternoon run + stretch",
          date = today,
          start = DateTimeUtils.buildIsoStart(today, 17 * 60),
          estimated_time = 1800,
          created_at = nowIso,
          label = "lbl_health",
        ),
        "t_4" to PlannerTask(
          id = "t_4",
          description = "Clear morning inbox & reply to team",
          date = today,
          estimated_time = 1200,
          actual_time = 1200,
          complete = true,
          completed_at = nowIso,
          created_at = nowIso,
          label = "lbl_admin",
        ),
        "t_5" to PlannerTask(
          id = "t_5",
          description = "Prepare weekly team demo slides",
          date = tomorrow,
          start = DateTimeUtils.buildIsoStart(tomorrow, 10 * 60),
          estimated_time = 2700,
          created_at = nowIso,
          due_date = dayAfter,
          label = "lbl_work",
          priority = "2",
          subtasks = listOf(
            Subtask("st_4", "Capture UI screenshots", false),
            Subtask("st_5", "Summarize latency wins", false),
          ),
        ),
        "t_6" to PlannerTask(
          id = "t_6",
          description = "Pick up groceries & coffee beans",
          notes = "Oat milk, avocados, sourdough",
          date = tomorrow,
          estimated_time = 2400,
          created_at = nowIso,
          label = "lbl_errands",
        ),
        "t_bd_1" to PlannerTask(
          id = "t_bd_1",
          description = "Work on my project",
          estimated_time = 900,
          listId = "brain_dump",
          created_at = nowIso,
          label = "lbl_personal",
          subtasks = listOf(
            Subtask("bd_st1", "Draft mobile architecture", false),
            Subtask("bd_st2", "Verify APK build", false),
          ),
        ),
        "t_bd_2" to PlannerTask(
          id = "t_bd_2",
          description = "Outline blog post on calm timeblocking workflows",
          estimated_time = 3600,
          listId = "brain_dump",
          created_at = nowIso,
          label = "lbl_work",
        ),
        "t_bd_3" to PlannerTask(
          id = "t_bd_3",
          description = "Launch my first app",
          estimated_time = 0,
          listId = "brain_dump",
          created_at = nowIso,
        ),
        "t_old" to PlannerTask(
          id = "t_old",
          description = "Follow up with vendor on annual invoice",
          date = yesterday,
          estimated_time = 900,
          created_at = nowIso,
          label = "lbl_admin",
          priority = "1",
        ),
      ),
      order = mapOf(
        "brain_dump" to ContainerOrder("brain_dump", null, true, listOf("t_bd_1", "t_bd_2", "t_bd_3")),
        "list_work_backlog" to ContainerOrder("list_work_backlog", null, true, emptyList()),
        "list_personal" to ContainerOrder("list_personal", null, true, emptyList()),
        today to ContainerOrder(today, today, false, listOf("t_1", "t_2", "t_3", "t_4")),
        tomorrow to ContainerOrder(tomorrow, tomorrow, false, listOf("t_5", "t_6")),
        yesterday to ContainerOrder(yesterday, yesterday, false, listOf("t_old")),
      ),
      recurringTasks = mapOf(
        "rec_1" to RecurringTask(
          id = "rec_1",
          rrule = "FREQ=DAILY;INTERVAL=1",
          task_template = RecurringTemplateData(
            description = "Morning daily plan check-in",
            notes = "Review priorities before messages.",
            estimated_time = 900,
            label = "lbl_personal",
            priority = "2",
            start_time = "08:45",
          ),
          created_at = "${yesterday}T00:00:00.000Z",
        )
      ),
      taskTemplates = mapOf(
        "tpl_1" to TaskTemplate(
          id = "tpl_1",
          description = "Weekly Shutdown & Reflection",
          notes = "Close open loops and celebrate wins.",
          estimated_time = 1800,
          label = "lbl_admin",
          subtasks = listOf(
            Subtask("tst_1", "Archive completed tasks"),
            Subtask("tst_2", "Pick top 1 goal for Monday"),
          ),
          created_at = nowIso,
        )
      ),
      calendarEvents = mapOf(
        "evt_1" to CalendarEvent(
          id = "evt_1",
          title = "Product Standup",
          date = today,
          start = DateTimeUtils.buildIsoStart(today, 11 * 60),
          end = DateTimeUtils.buildIsoStart(today, 11 * 60 + 30),
          color = "#4285F4",
          calendarName = "Work",
        ),
        "evt_2" to CalendarEvent(
          id = "evt_2",
          title = "Lunch Break",
          date = today,
          start = DateTimeUtils.buildIsoStart(today, 12 * 60 + 30),
          end = DateTimeUtils.buildIsoStart(today, 13 * 60 + 15),
          color = "#2AA876",
          calendarName = "Personal",
        ),
      ),
      dailyPlans = mapOf(
        today to DailyPlanRecord(
          date = today,
          goals = listOf("Finish native Android build", "Keep afternoon deep-work block free"),
        )
      ),
    )
  }

  fun createEmptyState(): NiviiWorkspaceState =
    NiviiWorkspaceState(
      version = 1,
      demoSeeded = false,
      userSettings = UserSettings(),
      labels = mapOf(
        "lbl_work" to TaskLabel("lbl_work", "Work", "#5B5CE2"),
        "lbl_personal" to TaskLabel("lbl_personal", "Personal", "#F2994A"),
      ),
      order = mapOf("brain_dump" to ContainerOrder("brain_dump", null, true, emptyList())),
    )
}
