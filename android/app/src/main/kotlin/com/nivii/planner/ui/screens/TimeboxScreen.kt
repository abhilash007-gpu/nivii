package com.nivii.planner.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nivii.planner.domain.DateTimeUtils
import com.nivii.planner.model.NiviiWorkspaceState
import com.nivii.planner.model.PlannerTask
import com.nivii.planner.ui.components.MobileHeaderBar
import com.nivii.planner.ui.components.parseHexColorSafely
import com.nivii.planner.ui.theme.LocalNiviiColors
import java.time.LocalTime

@Composable
fun TimeboxScreen(
  state: NiviiWorkspaceState,
  selectedDateKey: String,
  dayTasks: List<PlannerTask>,
  onPrevDay: () -> Unit,
  onToday: () -> Unit,
  onNextDay: () -> Unit,
  onOpenTask: (String) -> Unit,
  onUnscheduleTask: (String) -> Unit,
  onTapEmptyHour: (Int) -> Unit,
) {
  val colors = LocalNiviiColors.current
  val heading = DateTimeUtils.formatDayHeading(selectedDateKey)
  val hourHeightDp = 58.dp
  val scrollState = rememberScrollState()
  val density = LocalDensity.current

  LaunchedEffect(selectedDateKey) {
    val targetPx = with(density) { (7.5f * hourHeightDp.value).dp.toPx() }.toInt()
    scrollState.scrollTo(targetPx)
  }

  val timeboxed = dayTasks.filter { !it.start.isNullOrBlank() }
  val dayEvents = state.calendarEvents.values.filter { it.date == selectedDateKey }
  val allDayEvents = dayEvents.filter { it.allDay }
  val timedEvents = dayEvents.filter { !it.allDay }

  val now = LocalTime.now()
  val nowMinutes = now.hour * 60 + now.minute

  var dragAccum by remember { mutableFloatStateOf(0f) }

  Column(
    modifier = Modifier
      .fillMaxSize()
      .pointerInput(selectedDateKey) {
        detectHorizontalDragGestures(
          onDragStart = { dragAccum = 0f },
          onDragEnd = {
            if (dragAccum > 110f) onPrevDay()
            else if (dragAccum < -110f) onNextDay()
            dragAccum = 0f
          },
          onDragCancel = { dragAccum = 0f },
        ) { _, dragAmount ->
          dragAccum += dragAmount
        }
      },
  ) {
    MobileHeaderBar(
      emoji = "🕒",
      title = "Timebox",
      showDateArrows = true,
      onPrev = onPrevDay,
      onToday = onToday,
      onNext = onNextDay,
    )

    // Centered Day Badge: Mon [28]
    Row(
      modifier = Modifier
        .fillMaxWidth()
        .padding(bottom = 6.dp),
      horizontalArrangement = Arrangement.Center,
      verticalAlignment = Alignment.CenterVertically,
    ) {
      Text(text = heading.weekday, fontSize = 14.sp, fontWeight = FontWeight.Medium, color = colors.textPrimary)
      Spacer(modifier = Modifier.width(6.dp))
      Box(
        modifier = Modifier
          .clip(RoundedCornerShape(6.dp))
          .background(if (heading.isToday) colors.primary else Color.Transparent)
          .padding(horizontal = 7.dp, vertical = 2.dp),
      ) {
        Text(
          text = heading.dayOfMonth.toString(),
          fontSize = 13.sp,
          fontWeight = FontWeight.Bold,
          color = if (heading.isToday) Color.White else colors.textPrimary,
        )
      }
    }

    // All Day Row
    HorizontalDivider(color = colors.border)
    Row(
      modifier = Modifier
        .fillMaxWidth()
        .padding(horizontal = 12.dp, vertical = 5.dp),
      verticalAlignment = Alignment.CenterVertically,
    ) {
      Text(
        text = "All Day",
        fontSize = 11.sp,
        color = colors.textSecondary,
        modifier = Modifier.width(48.dp),
      )
      allDayEvents.forEach { ev ->
        Box(
          modifier = Modifier
            .clip(RoundedCornerShape(4.dp))
            .background(parseHexColorSafely(ev.color).copy(alpha = 0.16f))
            .padding(horizontal = 6.dp, vertical = 2.dp),
        ) {
          Text(text = ev.title, fontSize = 11.sp, color = colors.textPrimary)
        }
      }
    }
    HorizontalDivider(color = colors.border)

    // Scrollable Hourly Schedule
    Box(
      modifier = Modifier
        .fillMaxSize()
        .verticalScroll(scrollState)
        .padding(bottom = 140.dp),
    ) {
      Box(modifier = Modifier
        .fillMaxWidth()
        .height(hourHeightDp * 24)) {
        // Hour Axis & Tap Targets
        Column {
          for (hour in 0 until 24) {
            Row(
              modifier = Modifier
                .fillMaxWidth()
                .height(hourHeightDp)
                .clickable { onTapEmptyHour(hour * 60) },
              verticalAlignment = Alignment.Top,
            ) {
              Text(
                text = DateTimeUtils.formatHourAxisLabel(hour, state.userSettings.time_format),
                fontSize = 10.sp,
                color = colors.textSecondary,
                modifier = Modifier
                  .width(50.dp)
                  .padding(end = 6.dp),
              )
              HorizontalDivider(color = colors.border.copy(alpha = 0.7f))
            }
          }
        }

        // Timed Calendar Events
        timedEvents.forEach { ev ->
          val startMin = DateTimeUtils.minutesFromMidnight(ev.start)
          val endMin = DateTimeUtils.minutesFromMidnight(ev.end).coerceAtLeast(startMin + 20)
          val topDp = hourHeightDp * (startMin / 60f)
          val heightDp = (hourHeightDp * ((endMin - startMin) / 60f)).coerceAtLeast(24.dp)
          val accent = parseHexColorSafely(ev.color)
          Surface(
            modifier = Modifier
              .fillMaxWidth()
              .padding(start = 54.dp, end = 14.dp)
              .offset(y = topDp)
              .height(heightDp),
            shape = RoundedCornerShape(6.dp),
            color = accent.copy(alpha = 0.14f),
            border = BorderStroke(1.dp, accent.copy(alpha = 0.35f)),
          ) {
            Column(modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)) {
              Text(
                text = ev.title,
                fontSize = 12.sp,
                fontWeight = FontWeight.Medium,
                color = colors.textPrimary,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
              )
            }
          }
        }

        // Scheduled Task Blocks
        timeboxed.forEach { task ->
          val startMin = DateTimeUtils.minutesFromMidnight(task.start)
          val durationMin = (task.estimated_time / 60).coerceAtLeast(20)
          val topDp = hourHeightDp * (startMin / 60f)
          val heightDp = (hourHeightDp * (durationMin / 60f)).coerceAtLeast(28.dp)
          val lblColor = task.label?.let { state.labels[it]?.color }?.let { parseHexColorSafely(it) }
          val blockBg = lblColor?.copy(alpha = 0.22f) ?: Color(0xFFFFE3C9)
          val blockBorder = lblColor?.copy(alpha = 0.45f) ?: Color(0xFFF6CCA5)

          Surface(
            modifier = Modifier
              .fillMaxWidth()
              .padding(start = 54.dp, end = 14.dp)
              .offset(y = topDp)
              .height(heightDp)
              .clickable { onOpenTask(task.id) },
            shape = RoundedCornerShape(8.dp),
            color = blockBg,
            border = BorderStroke(1.dp, blockBorder),
          ) {
            Row(
              modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 8.dp, vertical = 4.dp),
              horizontalArrangement = Arrangement.SpaceBetween,
              verticalAlignment = Alignment.Top,
            ) {
              Column(modifier = Modifier.weight(1f)) {
                Text(
                  text = task.description,
                  fontSize = 12.sp,
                  fontWeight = FontWeight.SemiBold,
                  color = if (lblColor != null) colors.textPrimary else Color(0xFF231F20),
                  textDecoration = if (task.complete) TextDecoration.LineThrough else TextDecoration.None,
                  maxLines = 1,
                  overflow = TextOverflow.Ellipsis,
                )
                if (heightDp >= 38.dp) {
                  Text(
                    text = DateTimeUtils.formatTimeFromIso(task.start, state.userSettings.time_format),
                    fontSize = 10.sp,
                    color = (if (lblColor != null) colors.textSecondary else Color(0xFF555555)),
                  )
                }
              }
              Box(
                modifier = Modifier
                  .clip(RoundedCornerShape(6.dp))
                  .clickable { onUnscheduleTask(task.id) }
                  .padding(4.dp),
                contentAlignment = Alignment.Center,
              ) {
                Icon(
                  imageVector = Icons.Rounded.Close,
                  contentDescription = "Unschedule",
                  tint = colors.textSecondary,
                  modifier = Modifier.size(15.dp),
                )
              }
            }
          }
        }

        // Current Time Red Indicator Line
        if (heading.isToday) {
          val lineY = hourHeightDp * (nowMinutes / 60f)
          Row(
            modifier = Modifier
              .fillMaxWidth()
              .padding(start = 46.dp)
              .offset(y = lineY),
            verticalAlignment = Alignment.CenterVertically,
          ) {
            Box(
              modifier = Modifier
                .size(8.dp)
                .clip(RoundedCornerShape(4.dp))
                .background(Color(0xFFEF4444)),
            )
            HorizontalDivider(thickness = 1.5.dp, color = Color(0xFFEF4444))
          }
        }
      }
    }
  }
}
