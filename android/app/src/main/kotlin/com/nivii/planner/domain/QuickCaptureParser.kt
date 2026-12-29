package com.nivii.planner.domain

import com.nivii.planner.model.TaskLabel
import com.nivii.planner.model.TaskList
import java.time.DayOfWeek
import java.time.LocalDate
import java.time.LocalTime
import java.time.format.DateTimeFormatter
import java.time.temporal.TemporalAdjusters

data class QuickCaptureParsed(
  val description: String,
  val labelId: String?,
  val listId: String?,
  val dateKey: String?,
  val startIso: String?,
  val hasExplicitTime: Boolean,
  val durationSeconds: Int?,
)

object QuickCaptureParser {
  private val ISO_FMT = DateTimeFormatter.ISO_LOCAL_DATE

  fun parse(
    rawInput: String,
    labels: Map<String, TaskLabel>,
    lists: Map<String, TaskList>,
    referenceDate: LocalDate = LocalDate.now(),
  ): QuickCaptureParsed {
    var working = rawInput
    var labelId: String? = null
    var listId: String? = null

    // 1. Parse #label
    working = Regex("""#([A-Za-z0-9_-]+)""").replace(working) { match ->
      val tag = match.groupValues[1]
      if (labelId == null) {
        val found = labels.values.firstOrNull { it.name.equals(tag, ignoreCase = true) }
        if (found != null) {
          labelId = found.id
          return@replace ""
        }
      }
      match.value
    }

    // 2. Parse @list
    working = Regex("""@([A-Za-z0-9_-]+)""").replace(working) { match ->
      val token = match.groupValues[1]
      if (listId == null) {
        if (token.equals("braindump", ignoreCase = true) || token.equals("brain_dump", ignoreCase = true)) {
          listId = "brain_dump"
          return@replace ""
        }
        val found = lists.values.firstOrNull {
          it.title.replace(" ", "").equals(token.replace(" ", ""), ignoreCase = true)
        }
        if (found != null) {
          listId = found.id
          return@replace ""
        }
      }
      match.value
    }

    // 3. Parse duration (=1:30, =45m, =2h, =30, "for 30m", "half an hour", trailing "45m")
    var durationSeconds: Int? = null

    val colonDur = Regex("""=(\d+):(\d{2})(?=\s|$|[,.;!?])""").find(working)
    if (colonDur != null) {
      val h = colonDur.groupValues[1].toIntOrNull() ?: 0
      val m = colonDur.groupValues[2].toIntOrNull() ?: 0
      if (m in 0..59 && (h > 0 || m > 0)) {
        durationSeconds = h * 3600 + m * 60
        working = working.removeRange(colonDur.range)
      }
    }

    if (durationSeconds == null) {
      val eqUnit = Regex("""=(\d+(?:\.\d+)?)\s*(hours?|hrs?|hr|h|minutes?|mins?|min|m)?(?=\s|$|[,.;!?])""", RegexOption.IGNORE_CASE).find(working)
      if (eqUnit != null) {
        val num = eqUnit.groupValues[1].toDoubleOrNull() ?: 0.0
        val unit = eqUnit.groupValues[2].lowercase()
        val secs = if (unit.startsWith("h")) (num * 3600).toInt() else (num * 60).toInt()
        if (secs > 0) {
          durationSeconds = secs
          working = working.removeRange(eqUnit.range)
        }
      }
    }

    if (durationSeconds == null) {
      val halfHour = Regex("""\b(?:for\s+)?half\s+an?\s+hour\b""", RegexOption.IGNORE_CASE).find(working)
      if (halfHour != null) {
        durationSeconds = 1800
        working = working.removeRange(halfHour.range)
      }
    }

    if (durationSeconds == null) {
      val unitDur = Regex("""(?:^|\s)(?:for\s+)?(\d+(?:\.\d+)?)\s*(hours?|hrs?|hr|h|minutes?|mins?|min|m)(?=\s|$|[,.;!?])""", RegexOption.IGNORE_CASE).find(working)
      if (unitDur != null) {
        val num = unitDur.groupValues[1].toDoubleOrNull() ?: 0.0
        val unit = unitDur.groupValues[2].lowercase()
        val secs = if (unit.startsWith("h")) (num * 3600).toInt() else (num * 60).toInt()
        if (secs > 0) {
          durationSeconds = secs
          working = working.removeRange(unitDur.range)
        }
      }
    }

    // 4. Parse natural time (3pm, 3:45pm, 14:30)
    var matchedTime: LocalTime? = null
    val ampmRegex = Regex("""\b(?:at\s+)?(1[0-2]|0?[1-9])(?::([0-5]\d))?\s*(am|pm)\b""", RegexOption.IGNORE_CASE)
    val ampmMatch = ampmRegex.find(working)
    if (ampmMatch != null) {
      var h = ampmMatch.groupValues[1].toInt() % 12
      val m = ampmMatch.groupValues[2].toIntOrNull() ?: 0
      if (ampmMatch.groupValues[3].equals("pm", ignoreCase = true)) h += 12
      matchedTime = LocalTime.of(h, m)
      working = working.removeRange(ampmMatch.range)
    } else {
      val h24Regex = Regex("""\b(?:at\s+)?([01]?\d|2[0-3]):([0-5]\d)\b""", RegexOption.IGNORE_CASE)
      val h24Match = h24Regex.find(working)
      if (h24Match != null) {
        val h = h24Match.groupValues[1].toInt()
        val m = h24Match.groupValues[2].toInt()
        matchedTime = LocalTime.of(h, m)
        working = working.removeRange(h24Match.range)
      }
    }

    // 5. Parse natural date keywords (today, tonight, tomorrow, tmrw, YYYY-MM-DD, weekdays)
    var matchedDate: LocalDate? = null
    val dateKeyword = Regex(
      """\b(?:(?:on|due)\s+)?(today|tonight|tomorrow|tmrw|tmr|(?:next\s+)?(?:monday|mon|tuesday|tue|wednesday|wed|thursday|thu|friday|fri|saturday|sat|sunday|sun)|\d{4}-\d{2}-\d{2})\b""",
      RegexOption.IGNORE_CASE
    ).find(working)

    if (dateKeyword != null) {
      val tok = dateKeyword.groupValues[1].lowercase().removePrefix("next ").trim()
      matchedDate = when (tok) {
        "today", "tonight" -> referenceDate
        "tomorrow", "tmrw", "tmr" -> referenceDate.plusDays(1)
        "monday", "mon" -> referenceDate.with(TemporalAdjusters.next(DayOfWeek.MONDAY))
        "tuesday", "tue" -> referenceDate.with(TemporalAdjusters.next(DayOfWeek.TUESDAY))
        "wednesday", "wed" -> referenceDate.with(TemporalAdjusters.next(DayOfWeek.WEDNESDAY))
        "thursday", "thu" -> referenceDate.with(TemporalAdjusters.next(DayOfWeek.THURSDAY))
        "friday", "fri" -> referenceDate.with(TemporalAdjusters.next(DayOfWeek.FRIDAY))
        "saturday", "sat" -> referenceDate.with(TemporalAdjusters.next(DayOfWeek.SATURDAY))
        "sunday", "sun" -> referenceDate.with(TemporalAdjusters.next(DayOfWeek.SUNDAY))
        else -> runCatching { LocalDate.parse(tok, ISO_FMT) }.getOrNull()
      }
      if (matchedDate != null) {
        working = working.removeRange(dateKeyword.range)
      }
    }

    if (matchedTime != null && matchedDate == null) {
      matchedDate = referenceDate
    }

    val dateKey = matchedDate?.format(ISO_FMT)
    val startIso = if (dateKey != null && matchedTime != null) {
      DateTimeUtils.buildIsoStart(dateKey, matchedTime.hour * 60 + matchedTime.minute)
    } else {
      null
    }

    val cleanDescription = working.replace(Regex("""\s{2,}"""), " ").trim()

    return QuickCaptureParsed(
      description = cleanDescription,
      labelId = labelId,
      listId = if (dateKey != null) null else listId,
      dateKey = dateKey,
      startIso = startIso,
      hasExplicitTime = matchedTime != null,
      durationSeconds = durationSeconds,
    )
  }
}
