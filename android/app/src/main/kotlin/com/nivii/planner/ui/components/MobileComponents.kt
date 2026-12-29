package com.nivii.planner.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.KeyboardArrowLeft
import androidx.compose.material.icons.automirrored.rounded.KeyboardArrowRight
import androidx.compose.material.icons.outlined.AddCircleOutline
import androidx.compose.material.icons.rounded.AccountTree
import androidx.compose.material.icons.rounded.CalendarMonth
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Description
import androidx.compose.material.icons.rounded.Flag
import androidx.compose.material.icons.rounded.Palette
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Psychology
import androidx.compose.material.icons.rounded.Repeat
import androidx.compose.material.icons.rounded.Schedule
import androidx.compose.material.icons.rounded.SkipNext
import androidx.compose.material.icons.rounded.Stop
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.graphics.toColorInt
import com.nivii.planner.domain.DateTimeUtils
import com.nivii.planner.model.ActiveTimerUiState
import com.nivii.planner.model.PlannerTask
import com.nivii.planner.model.PomodoroPhase
import com.nivii.planner.model.TaskLabel
import com.nivii.planner.ui.MobileTab
import com.nivii.planner.ui.theme.LocalNiviiColors

fun parseHexColorSafely(raw: String?, fallback: Color = Color(0xFF5B5CE2)): Color {
  if (raw.isNullOrBlank()) return fallback
  return runCatching {
    Color(raw.toColorInt())
  }.getOrElse { fallback }
}

@Composable
fun MobileHeaderBar(
  emoji: String,
  title: String,
  showDateArrows: Boolean = false,
  onPrev: () -> Unit = {},
  onToday: () -> Unit = {},
  onNext: () -> Unit = {},
) {
  val colors = LocalNiviiColors.current
  Row(
    modifier = Modifier
      .fillMaxWidth()
      .padding(horizontal = 16.dp, vertical = 10.dp),
    verticalAlignment = Alignment.CenterVertically,
    horizontalArrangement = Arrangement.SpaceBetween,
  ) {
    Row(verticalAlignment = Alignment.CenterVertically) {
      Text(text = emoji, fontSize = 18.sp)
      Spacer(modifier = Modifier.width(8.dp))
      Text(
        text = title,
        fontSize = 17.sp,
        fontWeight = FontWeight.SemiBold,
        color = colors.textPrimary,
      )
    }

    if (showDateArrows) {
      Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
      ) {
        IconButton(onClick = onPrev, modifier = Modifier.size(32.dp)) {
          Icon(
            imageVector = Icons.AutoMirrored.Rounded.KeyboardArrowLeft,
            contentDescription = "Previous day",
            tint = colors.textSecondary,
          )
        }
        Surface(
          onClick = onToday,
          shape = RoundedCornerShape(10.dp),
          color = colors.surface,
          border = BorderStroke(1.dp, colors.border),
        ) {
          Text(
            text = "Today",
            fontSize = 13.sp,
            fontWeight = FontWeight.Medium,
            color = colors.textPrimary,
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp),
          )
        }
        IconButton(onClick = onNext, modifier = Modifier.size(32.dp)) {
          Icon(
            imageVector = Icons.AutoMirrored.Rounded.KeyboardArrowRight,
            contentDescription = "Next day",
            tint = colors.textSecondary,
          )
        }
      }
    }
  }
}

@Composable
fun AddTaskInlineBar(
  placeholder: String = "Add a task",
  summaryText: String? = null,
  onAdd: (String, Int?) -> Unit,
) {
  val colors = LocalNiviiColors.current
  var editing by remember { mutableStateOf(false) }
  var text by remember { mutableStateOf("") }
  var selectedMins by remember { mutableStateOf<Int?>(null) }

  fun submit() {
    val clean = text.trim()
    if (clean.isNotEmpty()) {
      onAdd(clean, selectedMins?.let { it * 60 })
      text = ""
      selectedMins = null
    }
    editing = false
  }

  Surface(
    modifier = Modifier
      .fillMaxWidth()
      .clickable(enabled = !editing) { editing = true },
    shape = RoundedCornerShape(14.dp),
    color = colors.surface,
    border = BorderStroke(1.dp, if (editing) colors.primary else colors.cardBorder),
  ) {
    if (!editing) {
      Row(
        modifier = Modifier
          .fillMaxWidth()
          .padding(horizontal = 14.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
      ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
          Icon(
            imageVector = Icons.Outlined.AddCircleOutline,
            contentDescription = null,
            tint = colors.textFaint,
            modifier = Modifier.size(18.dp),
          )
          Spacer(modifier = Modifier.width(8.dp))
          Text(
            text = placeholder,
            fontSize = 14.sp,
            color = colors.textFaint,
          )
        }
        if (summaryText != null) {
          Box(
            modifier = Modifier
              .clip(RoundedCornerShape(6.dp))
              .background(colors.estimateBg)
              .padding(horizontal = 8.dp, vertical = 3.dp),
          ) {
            Text(
              text = summaryText,
              fontSize = 12.sp,
              fontWeight = FontWeight.Medium,
              color = colors.estimateText,
            )
          }
        }
      }
    } else {
      Column(modifier = Modifier.padding(14.dp)) {
        BasicTextField(
          value = text,
          onValueChange = { text = it },
          singleLine = true,
          cursorBrush = SolidColor(colors.primary),
          textStyle = TextStyle(fontSize = 14.sp, color = colors.textPrimary),
          keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done),
          keyboardActions = KeyboardActions(onDone = { submit() }),
          decorationBox = { inner ->
            if (text.isEmpty()) {
              Text(
                text = "Task name (#label, =30m, 3pm)...",
                fontSize = 14.sp,
                color = colors.textFaint,
              )
            }
            inner()
          },
          modifier = Modifier.fillMaxWidth(),
        )
        Spacer(modifier = Modifier.height(10.dp))
        Row(
          modifier = Modifier.fillMaxWidth(),
          horizontalArrangement = Arrangement.SpaceBetween,
          verticalAlignment = Alignment.CenterVertically,
        ) {
          Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf(15, 30, 60).forEach { mins ->
              val active = selectedMins == mins
              Box(
                modifier = Modifier
                  .clip(RoundedCornerShape(6.dp))
                  .background(if (active) colors.primary else colors.estimateBg)
                  .clickable { selectedMins = if (active) null else mins }
                  .padding(horizontal = 8.dp, vertical = 4.dp),
              ) {
                Text(
                  text = if (mins == 60) "1h" else "${mins}m",
                  fontSize = 11.sp,
                  fontWeight = FontWeight.Medium,
                  color = if (active) Color.White else colors.estimateText,
                )
              }
            }
          }
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            Text(
              text = "Cancel",
              fontSize = 12.sp,
              color = colors.textSecondary,
              modifier = Modifier.clickable {
                text = ""
                editing = false
              },
            )
            Box(
              modifier = Modifier
                .clip(RoundedCornerShape(8.dp))
                .background(colors.primary)
                .clickable { submit() }
                .padding(horizontal = 12.dp, vertical = 5.dp),
            ) {
              Text(text = "Add", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = Color.White)
            }
          }
        }
      }
    }
  }
}

@Composable
fun NiviiTaskCard(
  task: PlannerTask,
  label: TaskLabel?,
  timeFormat: String,
  onToggleComplete: () -> Unit,
  onClick: () -> Unit,
  trailingQuickAction: (@Composable () -> Unit)? = null,
) {
  val colors = LocalNiviiColors.current
  val hasMetadata = label != null ||
    !task.start.isNullOrBlank() ||
    !task.due_date.isNullOrBlank() ||
    !task.priority.isNullOrBlank() ||
    task.subtasks.isNotEmpty() ||
    task.notes.isNotBlank() ||
    !task.recurring_task_id.isNullOrBlank()

  Surface(
    modifier = Modifier
      .fillMaxWidth()
      .clickable(onClick = onClick),
    shape = RoundedCornerShape(14.dp),
    color = colors.surface,
    border = BorderStroke(1.dp, colors.cardBorder),
  ) {
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .padding(horizontal = 14.dp, vertical = 13.dp),
    ) {
      Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.Top,
      ) {
        // Rounded Checkbox
        Box(
          modifier = Modifier
            .padding(top = 1.dp)
            .size(19.dp)
            .clip(RoundedCornerShape(6.dp))
            .background(if (task.complete) colors.completeGreen else Color.Transparent)
            .border(
              width = 1.5.dp,
              color = if (task.complete) colors.completeGreen else colors.checkboxBorder,
              shape = RoundedCornerShape(6.dp),
            )
            .clickable(onClick = onToggleComplete),
          contentAlignment = Alignment.Center,
        ) {
          if (task.complete) {
            Icon(
              imageVector = Icons.Rounded.Check,
              contentDescription = "Completed",
              tint = Color.White,
              modifier = Modifier.size(13.dp),
            )
          }
        }

        Spacer(modifier = Modifier.width(11.dp))

        Text(
          text = task.description,
          modifier = Modifier.weight(1f),
          fontSize = 15.sp,
          lineHeight = 20.sp,
          fontWeight = FontWeight.Normal,
          color = if (task.complete) colors.textSecondary else colors.textPrimary,
          textDecoration = if (task.complete) TextDecoration.LineThrough else TextDecoration.None,
        )

        Spacer(modifier = Modifier.width(8.dp))

        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
          if (trailingQuickAction != null) {
            trailingQuickAction()
          }
          Box(
            modifier = Modifier
              .clip(RoundedCornerShape(6.dp))
              .background(colors.estimateBg)
              .padding(horizontal = 7.dp, vertical = 2.dp),
          ) {
            Text(
              text = DateTimeUtils.formatDurationBadge(task.estimated_time),
              fontSize = 11.5.sp,
              fontWeight = FontWeight.Medium,
              color = colors.estimateText,
            )
          }
        }
      }

      if (hasMetadata) {
        Spacer(modifier = Modifier.height(7.dp))
        Row(
          modifier = Modifier.padding(start = 30.dp),
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
          if (label != null) {
            Row(verticalAlignment = Alignment.CenterVertically) {
              Box(
                modifier = Modifier
                  .size(7.dp)
                  .clip(CircleShape)
                  .background(parseHexColorSafely(label.color)),
              )
              Spacer(modifier = Modifier.width(4.dp))
              Text(text = label.name, fontSize = 11.5.sp, color = colors.textSecondary)
            }
          }

          if (!task.start.isNullOrBlank()) {
            Text(
              text = DateTimeUtils.formatTimeFromIso(task.start, timeFormat),
              fontSize = 11.5.sp,
              color = colors.textSecondary,
            )
          }

          if (!task.recurring_task_id.isNullOrBlank()) {
            Icon(
              imageVector = Icons.Rounded.Repeat,
              contentDescription = "Repeating",
              tint = colors.textSecondary,
              modifier = Modifier.size(13.dp),
            )
          }

          if (!task.due_date.isNullOrBlank()) {
            val (dueText, diff) = DateTimeUtils.dueDateDisplayText(task.due_date)
            val dueColor = when {
              diff < 0 -> Color(0xFFEF4444)
              diff == 0L -> Color(0xFFF97316)
              else -> colors.textSecondary
            }
            Text(text = dueText, fontSize = 11.5.sp, color = dueColor, fontWeight = FontWeight.Medium)
          }

          if (!task.priority.isNullOrBlank()) {
            val pColor = when (task.priority) {
              "1" -> Color(0xFFEF4444)
              "2" -> Color(0xFFF59E0B)
              else -> Color(0xFF3B82F6)
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
              Icon(
                imageVector = Icons.Rounded.Flag,
                contentDescription = "Priority",
                tint = pColor,
                modifier = Modifier.size(12.dp),
              )
              Text(text = "P${task.priority}", fontSize = 11.sp, color = pColor, fontWeight = FontWeight.SemiBold)
            }
          }

          if (task.notes.isNotBlank()) {
            Icon(
              imageVector = Icons.Rounded.Description,
              contentDescription = "Notes",
              tint = colors.textSecondary,
              modifier = Modifier.size(13.dp),
            )
          }

          if (task.subtasks.isNotEmpty()) {
            val done = task.subtasks.count { it.complete }
            Row(verticalAlignment = Alignment.CenterVertically) {
              Icon(
                imageVector = Icons.Rounded.AccountTree,
                contentDescription = "Subtasks",
                tint = colors.textSecondary,
                modifier = Modifier.size(13.dp),
              )
              Spacer(modifier = Modifier.width(3.dp))
              Text(
                text = "$done/${task.subtasks.size}",
                fontSize = 11.5.sp,
                color = colors.textSecondary,
              )
            }
          }
        }
      }
    }
  }
}

@Composable
fun FloatingBottomChrome(
  activeTab: MobileTab,
  timerState: ActiveTimerUiState,
  showFilterFab: Boolean,
  onSelectTab: (MobileTab) -> Unit,
  onOpenFilters: () -> Unit,
  onToggleTimerPause: () -> Unit,
  onSkipPhase: () -> Unit,
  onStopTimer: () -> Unit,
  modifier: Modifier = Modifier,
) {
  val colors = LocalNiviiColors.current

  Column(
    modifier = modifier
      .fillMaxWidth()
      .padding(horizontal = 16.dp, vertical = 14.dp),
    horizontalAlignment = Alignment.CenterHorizontally,
  ) {
    // Live Timer Pill (if active)
    AnimatedVisibility(visible = timerState.active) {
      Surface(
        modifier = Modifier
          .fillMaxWidth()
          .padding(bottom = 10.dp),
        shape = RoundedCornerShape(18.dp),
        color = if (colors.isDark) Color.White else Color(0xFF202024),
        shadowElevation = 8.dp,
      ) {
        val fg = if (colors.isDark) Color.Black else Color.White
        Row(
          modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 14.dp, vertical = 10.dp),
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.SpaceBetween,
        ) {
          Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
            if (timerState.isPomodoro) {
              val progress = (1f - timerState.remainingOrElapsedSec.toFloat() / timerState.phaseDurationSec.coerceAtLeast(1))
                .coerceIn(0f, 1f)
              CircularProgressIndicator(
                progress = { progress },
                modifier = Modifier.size(28.dp),
                color = colors.primary,
                trackColor = fg.copy(alpha = 0.2f),
                strokeWidth = 3.dp,
              )
              Spacer(modifier = Modifier.width(10.dp))
            }
            Column {
              Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(
                  text = DateTimeUtils.formatTimerClock(timerState.remainingOrElapsedSec),
                  fontSize = 16.sp,
                  fontWeight = FontWeight.Bold,
                  color = fg,
                )
                if (timerState.isPomodoro) {
                  val label = when (timerState.phase) {
                    PomodoroPhase.FOCUS -> "Focus"
                    PomodoroPhase.SHORT_BREAK -> "Break"
                    PomodoroPhase.LONG_BREAK -> "Long Break"
                  }
                  Text(text = label, fontSize = 11.sp, color = colors.primary, fontWeight = FontWeight.SemiBold)
                }
              }
              Text(
                text = timerState.taskTitle,
                fontSize = 12.sp,
                color = fg.copy(alpha = 0.78f),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
              )
            }
          }

          Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onToggleTimerPause, modifier = Modifier.size(32.dp)) {
              Icon(
                imageVector = if (timerState.paused) Icons.Rounded.PlayArrow else Icons.Rounded.Pause,
                contentDescription = "Pause or resume timer",
                tint = fg,
                modifier = Modifier.size(18.dp),
              )
            }
            if (timerState.isPomodoro) {
              IconButton(onClick = onSkipPhase, modifier = Modifier.size(32.dp)) {
                Icon(
                  imageVector = Icons.Rounded.SkipNext,
                  contentDescription = "Skip Pomodoro phase",
                  tint = fg,
                  modifier = Modifier.size(18.dp),
                )
              }
            }
            IconButton(onClick = onStopTimer, modifier = Modifier.size(32.dp)) {
              Icon(
                imageVector = Icons.Rounded.Stop,
                contentDescription = "Stop timer",
                tint = fg,
                modifier = Modifier.size(18.dp),
              )
            }
          }
        }
      }
    }

    // Floating Filter Circle FAB aligned bottom-right above floating nav pill
    if (showFilterFab) {
      Box(
        modifier = Modifier
          .fillMaxWidth()
          .padding(bottom = 10.dp),
        contentAlignment = Alignment.CenterEnd,
      ) {
        Surface(
          onClick = onOpenFilters,
          shape = CircleShape,
          color = colors.elevatedPill,
          border = BorderStroke(1.dp, colors.border),
          shadowElevation = 6.dp,
          modifier = Modifier.size(48.dp),
        ) {
          Box(contentAlignment = Alignment.Center) {
            Icon(
              imageVector = Icons.Rounded.Tune,
              contentDescription = "Filters and quick actions",
              tint = colors.textPrimary,
              modifier = Modifier.size(21.dp),
            )
          }
        }
      }
    }

    // Floating Pill Bottom Navigation Bar (Tasks | Braindump | Timebox | Settings)
    Surface(
      shape = RoundedCornerShape(36.dp),
      color = colors.elevatedPill,
      border = BorderStroke(1.dp, colors.border),
      modifier = Modifier
        .shadow(14.dp, RoundedCornerShape(36.dp), clip = false),
    ) {
      Row(
        modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp),
        horizontalArrangement = Arrangement.spacedBy(4.dp),
        verticalAlignment = Alignment.CenterVertically,
      ) {
        val navItems: List<Triple<MobileTab, ImageVector, Color>> = listOf(
          Triple(MobileTab.TASKS, Icons.Rounded.CalendarMonth, Color(0xFF4F6DF5)),
          Triple(MobileTab.BRAINDUMP, Icons.Rounded.Psychology, Color(0xFFEC4899)),
          Triple(MobileTab.TIMEBOX, Icons.Rounded.Schedule, Color(0xFF6B7280)),
          Triple(MobileTab.SETTINGS, Icons.Rounded.Palette, Color(0xFFF59E0B)),
        )
        navItems.forEach { (tab, icon, accentTint) ->
          val selected = activeTab == tab
          Box(
            modifier = Modifier
              .clip(RoundedCornerShape(28.dp))
              .background(if (selected) colors.navActiveCircle else Color.Transparent)
              .clickable { onSelectTab(tab) }
              .padding(horizontal = 14.dp, vertical = 7.dp),
            contentAlignment = Alignment.Center,
          ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
              Icon(
                imageVector = icon,
                contentDescription = tab.title,
                tint = if (selected) accentTint else accentTint.copy(alpha = 0.72f),
                modifier = Modifier.size(20.dp),
              )
              Spacer(modifier = Modifier.height(2.dp))
              Text(
                text = tab.title,
                fontSize = 11.sp,
                fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium,
                color = if (selected) colors.textPrimary else colors.textSecondary,
              )
            }
          }
        }
      }
    }
  }
}
