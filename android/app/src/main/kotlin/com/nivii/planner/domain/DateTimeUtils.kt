package com.nivii.planner.domain

import java.time.Instant
import java.time.LocalDate
import java.time.LocalDateTime
import java.time.LocalTime
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.time.temporal.ChronoUnit
import java.util.Locale

data class DayHeadingInfo(
  val weekday: String,
  val monthDay: String,
  val dayOfMonth: Int,
  val isToday: Boolean,
)

object DateTimeUtils {
  private val dateFormatter = DateTimeFormatter.ISO_LOCAL_DATE
  private val weekdayFmt = DateTimeFormatter.ofPattern("EEE", Locale.US)
  private val monthDayFmt = DateTimeFormatter.ofPattern("MMM d", Locale.US)

  fun todayKey(): String = LocalDate.now().format(dateFormatter)

  fun parseDateKey(dateKey: String): LocalDate =
    runCatching { LocalDate.parse(dateKey, dateFormatter) }.getOrElse { LocalDate.now() }

  fun addDays(dateKey: String, delta: Long): String =
    parseDateKey(dateKey).plusDays(delta).format(dateFormatter)

  fun formatDayHeading(dateKey: String, referenceToday: String = todayKey()): DayHeadingInfo {
    val d = parseDateKey(dateKey)
    return DayHeadingInfo(
      weekday = d.format(weekdayFmt),
      monthDay = d.format(monthDayFmt),
      dayOfMonth = d.dayOfMonth,
      isToday = dateKey == referenceToday,
    )
  }

  fun formatDurationBadge(seconds: Int): String {
    val clamped = seconds.coerceAtLeast(0)
    val mins = clamped / 60
    val h = mins / 60
    val m = mins % 60
    return String.format(Locale.US, "%d:%02d", h, m)
  }

  fun formatTimerClock(seconds: Int): String {
    val s = seconds.coerceAtLeast(0)
    val h = s / 3600
    val m = (s % 3600) / 60
    val rem = s % 60
    return if (h > 0) {
      String.format(Locale.US, "%d:%02d:%02d", h, m, rem)
    } else {
      String.format(Locale.US, "%02d:%02d", m, rem)
    }
  }

  fun formatTimeFromIso(isoOrTime: String?, timeFormat: String): String {
    if (isoOrTime.isNullOrBlank()) return ""
    val localTime = parseLocalTime(isoOrTime) ?: return ""
    return formatLocalTime(localTime, timeFormat)
  }

  fun formatLocalTime(time: LocalTime, timeFormat: String): String {
    if (timeFormat == "24_hour") {
      return String.format(Locale.US, "%02d:%02d", time.hour, time.minute)
    }
    val h12 = if (time.hour % 12 == 0) 12 else time.hour % 12
    val suffix = if (time.hour >= 12) "pm" else "am"
    return if (time.minute == 0) {
      "$h12$suffix"
    } else {
      String.format(Locale.US, "%d:%02d%s", h12, time.minute, suffix)
    }
  }

  fun formatHourAxisLabel(hour: Int, timeFormat: String): String {
    if (timeFormat == "24_hour") {
      return String.format(Locale.US, "%02d:00", hour)
    }
    return when {
      hour == 0 -> ""
      hour < 12 -> "${hour}AM"
      hour == 12 -> "12PM"
      else -> "${hour - 12}PM"
    }
  }

  fun parseLocalTime(isoOrTime: String): LocalTime? {
    val trimmed = isoOrTime.trim()
    // HH:mm
    runCatching {
      if (Regex("""^\d{1,2}:\d{2}$""").matches(trimmed)) {
        val parts = trimmed.split(":")
        return LocalTime.of(parts[0].toInt().coerceIn(0, 23), parts[1].toInt().coerceIn(0, 59))
      }
    }
    // ISO Instant
    runCatching {
      val instant = Instant.parse(trimmed)
      return instant.atZone(ZoneId.systemDefault()).toLocalTime()
    }
    // ISO LocalDateTime
    runCatching {
      return LocalDateTime.parse(trimmed).toLocalTime()
    }
    return null
  }

  fun minutesFromMidnight(isoOrTime: String?): Int {
    val t = isoOrTime?.let(::parseLocalTime) ?: return 9 * 60
    return t.hour * 60 + t.minute
  }

  fun buildIsoStart(dateKey: String, minutesFromMidnight: Int): String {
    val clamped = minutesFromMidnight.coerceIn(0, 23 * 60 + 55)
    val d = parseDateKey(dateKey)
    val dt = d.atTime(clamped / 60, clamped % 60)
    return dt.atZone(ZoneId.systemDefault()).toInstant().toString()
  }

  fun dueDateDisplayText(dueDateKey: String, today: String = todayKey()): Pair<String, Long> {
    val dToday = parseDateKey(today)
    val dDue = parseDateKey(dueDateKey)
    val diff = ChronoUnit.DAYS.between(dToday, dDue)
    val text = when {
      diff < -1 -> "${-diff}d overdue"
      diff == -1L -> "1d overdue"
      diff == 0L -> "Due today"
      diff == 1L -> "Due tomorrow"
      diff <= 6L -> "Due in ${diff}d"
      else -> dDue.format(monthDayFmt)
    }
    return text to diff
  }
}
