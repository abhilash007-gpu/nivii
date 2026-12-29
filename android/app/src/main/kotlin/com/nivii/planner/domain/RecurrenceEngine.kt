package com.nivii.planner.domain

import com.nivii.planner.model.PlannerTask
import com.nivii.planner.model.RecurringTask
import com.nivii.planner.model.Subtask
import java.time.DayOfWeek
import java.time.LocalDate
import java.time.temporal.ChronoUnit

data class RecurrencePreset(
  val id: String,
  val label: String,
  val rrule: String,
)

object RecurrenceEngine {
  private val dayCodes = mapOf(
    DayOfWeek.MONDAY to "MO",
    DayOfWeek.TUESDAY to "TU",
    DayOfWeek.WEDNESDAY to "WE",
    DayOfWeek.THURSDAY to "TH",
    DayOfWeek.FRIDAY to "FR",
    DayOfWeek.SATURDAY to "SA",
    DayOfWeek.SUNDAY to "SU",
  )

  fun presetsForDate(dateKey: String): List<RecurrencePreset> {
    val d = DateTimeUtils.parseDateKey(dateKey)
    val code = dayCodes[d.dayOfWeek] ?: "MO"
    val fullDay = d.dayOfWeek.name.lowercase().replaceFirstChar { it.uppercase() }
    return listOf(
      RecurrencePreset("daily", "Every day", "FREQ=DAILY;INTERVAL=1"),
      RecurrencePreset("weekdays", "Every weekday (Mon-Fri)", "FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR"),
      RecurrencePreset("weekly", "Weekly on $fullDay", "FREQ=WEEKLY;INTERVAL=1;BYDAY=$code"),
      RecurrencePreset("monthly", "Monthly on day ${d.dayOfMonth}", "FREQ=MONTHLY;INTERVAL=1;BYMONTHDAY=${d.dayOfMonth}"),
      RecurrencePreset("yearly", "Every year", "FREQ=YEARLY;INTERVAL=1"),
    )
  }

  fun describeRRule(rruleStr: String): String {
    val parts = parseRuleMap(rruleStr)
    val freq = parts["FREQ"] ?: return "Repeats"
    val byDay = parts["BYDAY"]
    val interval = parts["INTERVAL"]?.toIntOrNull() ?: 1
    if (byDay == "MO,TU,WE,TH,FR") return "Every weekday"
    return when (freq) {
      "DAILY" -> if (interval == 1) "Daily" else "Every $interval days"
      "WEEKLY" -> if (interval == 1) "Weekly" else "Every $interval weeks"
      "MONTHLY" -> if (interval == 1) "Monthly" else "Every $interval months"
      "YEARLY" -> if (interval == 1) "Yearly" else "Every $interval years"
      else -> "Custom repeat"
    }
  }

  fun matchesDate(rruleStr: String, createdAtIso: String, targetDateKey: String): Boolean {
    val startKey = createdAtIso.take(10)
    val startDate = if (Regex("""\d{4}-\d{2}-\d{2}""").matches(startKey)) {
      DateTimeUtils.parseDateKey(startKey)
    } else {
      LocalDate.now()
    }
    val targetDate = DateTimeUtils.parseDateKey(targetDateKey)
    if (targetDate.isBefore(startDate)) return false

    val map = parseRuleMap(rruleStr)
    val freq = map["FREQ"] ?: return false
    val interval = (map["INTERVAL"]?.toLongOrNull() ?: 1L).coerceAtLeast(1L)

    return when (freq) {
      "DAILY" -> {
        val diff = ChronoUnit.DAYS.between(startDate, targetDate)
        diff >= 0 && diff % interval == 0L
      }
      "WEEKLY" -> {
        val startWeek = startDate.with(java.time.temporal.TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY))
        val targetWeek = targetDate.with(java.time.temporal.TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY))
        val weeks = ChronoUnit.WEEKS.between(startWeek, targetWeek)
        if (weeks < 0 || weeks % interval != 0L) return false
        val byDay = map["BYDAY"]
        if (byDay.isNullOrBlank()) {
          targetDate.dayOfWeek == startDate.dayOfWeek
        } else {
          val targetCode = dayCodes[targetDate.dayOfWeek]
          byDay.split(",").any { it.trim().equals(targetCode, ignoreCase = true) }
        }
      }
      "MONTHLY" -> {
        val months = ChronoUnit.MONTHS.between(startDate.withDayOfMonth(1), targetDate.withDayOfMonth(1))
        if (months < 0 || months % interval != 0L) return false
        val day = map["BYMONTHDAY"]?.toIntOrNull() ?: startDate.dayOfMonth
        targetDate.dayOfMonth == day.coerceAtMost(targetDate.lengthOfMonth())
      }
      "YEARLY" -> {
        val years = ChronoUnit.YEARS.between(startDate.withDayOfYear(1), targetDate.withDayOfYear(1))
        years >= 0 && years % interval == 0L &&
          targetDate.month == startDate.month &&
          targetDate.dayOfMonth == startDate.dayOfMonth
      }
      else -> false
    }
  }

  fun parseVirtualTaskId(virtualId: String): Pair<String, String>? {
    if (!virtualId.startsWith("rec_")) return null
    val parts = virtualId.split("_")
    if (parts.size < 3) return null
    val dateKey = parts.last()
    if (!Regex("""\d{4}-\d{2}-\d{2}""").matches(dateKey)) return null
    val recurringId = parts.subList(1, parts.size - 1).joinToString("_")
    if (recurringId.isBlank()) return null
    return recurringId to dateKey
  }

  fun toVirtualTask(rec: RecurringTask, dateKey: String): PlannerTask {
    val startIso = rec.task_template.start_time?.let { hm ->
      DateTimeUtils.parseLocalTime(hm)?.let { t ->
        DateTimeUtils.buildIsoStart(dateKey, t.hour * 60 + t.minute)
      }
    }
    return PlannerTask(
      id = "rec_${rec.id}_$dateKey",
      description = rec.task_template.description,
      notes = rec.task_template.notes,
      date = dateKey,
      start = startIso,
      estimated_time = rec.task_template.estimated_time,
      actual_time = 0,
      complete = false,
      created_at = rec.created_at,
      label = rec.task_template.label,
      priority = rec.task_template.priority,
      subtasks = rec.task_template.subtasks.mapIndexed { idx, s ->
        Subtask(id = "vsub_${rec.id}_$idx", description = s, complete = false)
      },
      recurring_task_id = rec.id,
      occurrence_date = dateKey,
    )
  }

  private fun parseRuleMap(raw: String): Map<String, String> =
    raw.removePrefix("RRULE:")
      .split(";")
      .mapNotNull { entry ->
        val idx = entry.indexOf('=')
        if (idx <= 0) null else entry.substring(0, idx).uppercase() to entry.substring(idx + 1)
      }
      .toMap()
}
