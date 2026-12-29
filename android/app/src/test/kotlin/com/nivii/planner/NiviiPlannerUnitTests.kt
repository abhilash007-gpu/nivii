package com.nivii.planner

import com.nivii.planner.data.PlannerRepository
import com.nivii.planner.domain.DateTimeUtils
import com.nivii.planner.domain.QuickCaptureParser
import com.nivii.planner.domain.RecurrenceEngine
import com.nivii.planner.model.PomodoroPhase
import com.nivii.planner.model.TaskLabel
import com.nivii.planner.model.TaskList
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.LocalDate

class NiviiPlannerUnitTests {
  @Test
  fun quickCaptureParsesLabelDateTimeAndDuration() {
    val labels = mapOf("l1" to TaskLabel("l1", "Work", "#5B5CE2"))
    val lists = mapOf("list1" to TaskList("list1", "Backlog", "📌"))
    val refDate = LocalDate.of(2026, 12, 28)

    val parsed = QuickCaptureParser.parse("Launch Nivii mobile #Work tomorrow 3:45pm =1:30", labels, lists, refDate)
    assertEquals("Launch Nivii mobile", parsed.description)
    assertEquals("l1", parsed.labelId)
    assertEquals("2026-12-29", parsed.dateKey)
    assertTrue(parsed.hasExplicitTime)
    assertEquals(5400, parsed.durationSeconds)
  }

  @Test
  fun repositoryMovesCompletesAndRestoresTasks() {
    val repo = PlannerRepository(storageFile = null)
    repo.clearWorkspace()
    val today = DateTimeUtils.todayKey()

    val created = repo.createTask("Build native Android APK", estimatedTime = 1800, listId = "brain_dump")
    assertTrue(repo.tasksForContainer("brain_dump").any { it.id == created.id })

    repo.moveTaskToContainer(created.id, today)
    assertTrue(repo.tasksForContainer(today).any { it.id == created.id })

    repo.toggleTaskComplete(created.id, true)
    val completed = repo.state.value.tasks[created.id]!!
    assertTrue(completed.complete)
    assertEquals(1800, completed.actual_time)

    repo.deleteTask(created.id)
    assertNull(repo.state.value.tasks[created.id])
    assertEquals(1, repo.state.value.trash.size)

    repo.restoreFromTrash(created.id)
    assertNotNull(repo.state.value.tasks[created.id])
    assertEquals(0, repo.state.value.trash.size)
  }

  @Test
  fun repositoryRollsOverOverdueAndExpandsRecurringOccurrences() {
    val repo = PlannerRepository(storageFile = null)
    repo.clearWorkspace()
    val today = DateTimeUtils.todayKey()
    val yesterday = DateTimeUtils.addDays(today, -1)
    val tomorrow = DateTimeUtils.addDays(today, 1)

    val old = repo.createTask("Overdue vendor email", date = yesterday)
    val moved = repo.rollOverOverdueTasks(today)
    assertEquals(1, moved)
    assertEquals(today, repo.state.value.tasks[old.id]?.date)

    val seed = repo.createTask("Morning stretch", date = today, estimatedTime = 600)
    repo.createRecurringFromTask(seed.id, "FREQ=DAILY;INTERVAL=1")

    val tomorrowTasks = repo.tasksForContainer(tomorrow)
    val virtual = tomorrowTasks.firstOrNull { it.id.startsWith("rec_") }
    assertNotNull(virtual)
    repo.deleteTask(virtual!!.id)

    assertTrue(repo.tasksForContainer(tomorrow).none { it.id == virtual.id })
  }

  @Test
  fun pomodoroCyclesTransitionCleanlyAndExportRoundtrips() {
    val repo = PlannerRepository(storageFile = null)
    repo.clearWorkspace()
    repo.updateSettings {
      it.copy(
        pomodoro_settings = it.pomodoro_settings.copy(
          focus_duration_seconds = 3,
          short_break_duration_seconds = 2,
          long_break_duration_seconds = 4,
          long_break_interval = 2,
        )
      )
    }
    val task = repo.createTask("Focus sprint", date = DateTimeUtils.todayKey())
    repo.startTimer(task.id, pomodoro = true)

    repeat(3) { repo.tickTimerOneSecond() }
    assertEquals(PomodoroPhase.SHORT_BREAK, repo.timer.value.phase)
    assertEquals(2, repo.timer.value.remainingOrElapsedSec)

    repeat(2) { repo.tickTimerOneSecond() }
    assertEquals(PomodoroPhase.FOCUS, repo.timer.value.phase)

    val json = repo.exportJson()
    assertTrue(repo.importJson(json).isSuccess)
    assertEquals("03:00", DateTimeUtils.formatTimerClock(180))
    assertEquals("1:01:05", DateTimeUtils.formatTimerClock(3665))
    assertEquals("Daily", RecurrenceEngine.describeRRule("FREQ=DAILY;INTERVAL=1"))
    assertEquals("Every weekday", RecurrenceEngine.describeRRule("FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR"))

    // Security & sanitization checks on backup import
    val craftedJson = """
      {
        "version": 1,
        "tasks": {
          "__proto__": { "id": "__proto__", "description": "bad" },
          "t_safe": { "id": "t_safe", "description": "Safe task", "estimated_time": -50, "priority": "99" }
        },
        "labels": {
          "lbl_bad": { "id": "lbl_bad", "name": "Sec", "color": "javascript:alert(1)" }
        }
      }
    """.trimIndent()
    assertTrue(repo.importJson(craftedJson).isSuccess)
    val imported = repo.state.value
    assertNull(imported.tasks["__proto__"])
    val safeTask = imported.tasks["t_safe"]
    assertNotNull(safeTask)
    assertEquals(0, safeTask!!.estimated_time)
    assertNull(safeTask.priority)
    assertEquals("#5B5CE2", imported.labels["lbl_bad"]?.color)

    // Oversized payload must be rejected cleanly
    val huge = "x".repeat(PlannerRepository.MAX_IMPORT_BYTES + 10)
    assertTrue(repo.importJson(huge).isFailure)
  }

  @Test
  fun weeklyIntervalUsesCalendarWeekBoundariesAndAtomicDiskOverwrite() {
    // Wednesday 2026-12-30 with interval 2 weekly on Mon/Wed/Fri -> Mon 2027-01-04 is week 1 (false), Mon 2027-01-11 is week 2 (true)
    val rrule = "FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,WE,FR"
    val createdAt = "2026-12-30T00:00:00.000Z"
    assertTrue(RecurrenceEngine.matchesDate(rrule, createdAt, "2026-12-30"))
    assertEquals(false, RecurrenceEngine.matchesDate(rrule, createdAt, "2027-01-04"))
    assertTrue(RecurrenceEngine.matchesDate(rrule, createdAt, "2027-01-11"))

    // Disk persistence overwrite check (verifies Files.move REPLACE_EXISTING)
    val tempFile = java.io.File.createTempFile("nivii_test_", ".json")
    try {
      val repo1 = PlannerRepository(storageFile = tempFile)
      repo1.clearWorkspace()
      val t1 = repo1.createTask("First write", date = "2026-12-28")
      repo1.createTask("Second overwrite", date = "2026-12-28")

      val repo2 = PlannerRepository(storageFile = tempFile)
      assertNotNull(repo2.state.value.tasks[t1.id])
      assertEquals(2, repo2.tasksForContainer("2026-12-28").size)
    } finally {
      tempFile.delete()
    }
  }

  @Test
  fun demoSeedAndAdditionalQuickCaptureEdgeCasesWorkCleanly() {
    val repo = PlannerRepository(storageFile = null)
    val today = DateTimeUtils.todayKey()
    val todayTasks = repo.tasksForContainer(today)
    val brainDumpTasks = repo.tasksForContainer("brain_dump")
    assertTrue(todayTasks.isNotEmpty())
    assertTrue(brainDumpTasks.isNotEmpty())
    assertTrue(repo.state.value.taskTemplates.isNotEmpty())

    val labels = repo.state.value.labels
    val lists = repo.state.value.lists
    val refDate = LocalDate.of(2026, 12, 28)
    val listCapture = QuickCaptureParser.parse("Buy groceries half an hour @braindump", labels, lists, refDate)
    assertEquals("Buy groceries", listCapture.description)
    assertEquals("brain_dump", listCapture.listId)
    assertNull(listCapture.dateKey)
    assertEquals(1800, listCapture.durationSeconds)

    val timedCapture = QuickCaptureParser.parse("Call dentist =25m today 12pm", labels, lists, refDate)
    assertEquals("Call dentist", timedCapture.description)
    assertNull(timedCapture.listId)
    assertEquals("2026-12-28", timedCapture.dateKey)
    assertEquals(1500, timedCapture.durationSeconds)
    assertTrue(timedCapture.hasExplicitTime)
  }
}
