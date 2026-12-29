package com.nivii.planner.ui.sheets

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Layers
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Restore
import androidx.compose.material.icons.rounded.Timer
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nivii.planner.domain.DateTimeUtils
import com.nivii.planner.domain.QuickCaptureParser
import com.nivii.planner.domain.RecurrenceEngine
import com.nivii.planner.model.NiviiWorkspaceState
import com.nivii.planner.model.PlannerTask
import com.nivii.planner.model.Subtask
import com.nivii.planner.model.UserSettings
import com.nivii.planner.ui.components.parseHexColorSafely
import com.nivii.planner.ui.theme.LocalNiviiColors
import java.util.UUID

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TaskDetailBottomSheet(
  task: PlannerTask,
  state: NiviiWorkspaceState,
  onDismiss: () -> Unit,
  onUpdateTask: ((PlannerTask) -> PlannerTask) -> Unit,
  onToggleComplete: () -> Unit,
  onDeleteTask: () -> Unit,
  onSaveTemplate: () -> Unit,
  onStartStopwatch: () -> Unit,
  onStartPomodoro: () -> Unit,
  onSetRecurring: (String?) -> Unit,
  onScheduleTime: (String, String) -> Unit,
  onUnscheduleTime: () -> Unit,
) {
  val colors = LocalNiviiColors.current
  val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)

  var title by remember(task.id) { mutableStateOf(task.description) }
  var notes by remember(task.id) { mutableStateOf(task.notes) }
  var newSubtask by remember(task.id) { mutableStateOf("") }

  val today = DateTimeUtils.todayKey()
  val tomorrow = DateTimeUtils.addDays(today, 1)

  ModalBottomSheet(
    onDismissRequest = {
      if (title.isNotBlank() && title.trim() != task.description) {
        onUpdateTask { it.copy(description = title.trim(), notes = notes) }
      } else if (notes != task.notes) {
        onUpdateTask { it.copy(notes = notes) }
      }
      onDismiss()
    },
    sheetState = sheetState,
    containerColor = colors.surface,
  ) {
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .verticalScroll(rememberScrollState())
        .padding(horizontal = 20.dp, vertical = 8.dp),
      verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
      // Header Row: Checkbox + Editable Title
      Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
        Box(
          modifier = Modifier
            .size(22.dp)
            .clip(RoundedCornerShape(6.dp))
            .background(if (task.complete) colors.completeGreen else colors.canvas)
            .clickable(onClick = onToggleComplete),
          contentAlignment = Alignment.Center,
        ) {
          Icon(
            imageVector = Icons.Rounded.Check,
            contentDescription = "Toggle complete",
            tint = if (task.complete) Color.White else colors.textFaint,
            modifier = Modifier.size(15.dp),
          )
        }
        Spacer(modifier = Modifier.width(12.dp))
        OutlinedTextField(
          value = title,
          onValueChange = { title = it },
          modifier = Modifier.weight(1f),
          singleLine = true,
          label = { Text("Task") },
        )
      }

      // Focus Timers Action Row
      Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
        Button(
          onClick = {
            onStartStopwatch()
            onDismiss()
          },
          modifier = Modifier.weight(1f),
          colors = ButtonDefaults.buttonColors(containerColor = colors.primary),
        ) {
          Icon(imageVector = Icons.Rounded.PlayArrow, contentDescription = null, modifier = Modifier.size(18.dp))
          Spacer(modifier = Modifier.width(6.dp))
          Text("Stopwatch")
        }
        Button(
          onClick = {
            onStartPomodoro()
            onDismiss()
          },
          modifier = Modifier.weight(1f),
          colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF59E0B)),
        ) {
          Icon(imageVector = Icons.Rounded.Timer, contentDescription = null, modifier = Modifier.size(18.dp))
          Spacer(modifier = Modifier.width(6.dp))
          Text("Pomodoro")
        }
      }

      // Schedule Date Chips
      Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text("Schedule Day", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = colors.textSecondary)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
          SheetChip("Today", task.date == today) {
            onUpdateTask { it.copy(date = today, listId = null) }
          }
          SheetChip("Tomorrow", task.date == tomorrow) {
            onUpdateTask { it.copy(date = tomorrow, listId = null, start = null) }
          }
          SheetChip("Brain Dump", task.date == null) {
            onUpdateTask { it.copy(date = null, listId = "brain_dump", start = null) }
          }
        }
      }

      // Timebox Start Time Chips
      Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text("Timebox Slot", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = colors.textSecondary)
        Row(
          horizontalArrangement = Arrangement.spacedBy(8.dp),
          modifier = Modifier.horizontalScroll(rememberScrollState()),
        ) {
          val targetDay = task.date ?: today
          listOf(9 * 60 to "9:00 AM", 12 * 60 to "12:00 PM", 14 * 60 to "2:00 PM", 16 * 60 to "4:00 PM", 19 * 60 to "7:00 PM").forEach { (mins, lbl) ->
            val currentMin = task.start?.let { DateTimeUtils.minutesFromMidnight(it) }
            SheetChip(lbl, currentMin == mins) {
              onScheduleTime(targetDay, DateTimeUtils.buildIsoStart(targetDay, mins))
            }
          }
          if (!task.start.isNullOrBlank()) {
            SheetChip("Clear time", false) { onUnscheduleTime() }
          }
        }
      }

      // Planned Duration Chips
      Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text("Estimated Time", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = colors.textSecondary)
        Row(
          horizontalArrangement = Arrangement.spacedBy(8.dp),
          modifier = Modifier.horizontalScroll(rememberScrollState()),
        ) {
          listOf(0 to "0m", 900 to "15m", 1800 to "30m", 2700 to "45m", 3600 to "1h", 5400 to "1h 30m").forEach { (secs, lbl) ->
            SheetChip(lbl, task.estimated_time == secs) {
              onUpdateTask { it.copy(estimated_time = secs) }
            }
          }
        }
      }

      // Labels
      Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text("Label", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = colors.textSecondary)
        Row(
          horizontalArrangement = Arrangement.spacedBy(8.dp),
          modifier = Modifier.horizontalScroll(rememberScrollState()),
        ) {
          SheetChip("None", task.label == null) { onUpdateTask { it.copy(label = null) } }
          state.labels.values.forEach { lbl ->
            SheetChip(lbl.name, task.label == lbl.id, dotColor = parseHexColorSafely(lbl.color)) {
              onUpdateTask { it.copy(label = lbl.id) }
            }
          }
        }
      }

      // Priority & Repeat
      Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
          Text("Priority", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = colors.textSecondary)
          Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf(null to "-", "1" to "P1", "2" to "P2", "3" to "P3").forEach { (p, txt) ->
              SheetChip(txt, task.priority == p) { onUpdateTask { it.copy(priority = p) } }
            }
          }
        }
      }

      Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Text("Repeat", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = colors.textSecondary)
        val presets = RecurrenceEngine.presetsForDate(task.date ?: today)
        Row(
          horizontalArrangement = Arrangement.spacedBy(8.dp),
          modifier = Modifier.horizontalScroll(rememberScrollState()),
        ) {
          SheetChip("Never", task.recurring_task_id == null) { onSetRecurring(null) }
          presets.forEach { preset ->
            val activeRule = task.recurring_task_id?.let { state.recurringTasks[it]?.rrule }
            SheetChip(preset.label, activeRule == preset.rrule) { onSetRecurring(preset.rrule) }
          }
        }
      }

      // Notes
      OutlinedTextField(
        value = notes,
        onValueChange = { notes = it },
        label = { Text("Notes") },
        modifier = Modifier.fillMaxWidth(),
        minLines = 3,
      )

      // Subtasks
      Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text(
          text = "Subtasks (${task.subtasks.count { it.complete }}/${task.subtasks.size})",
          fontSize = 12.sp,
          fontWeight = FontWeight.SemiBold,
          color = colors.textSecondary,
        )
        task.subtasks.forEach { st ->
          Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
          ) {
            Box(
              modifier = Modifier
                .size(18.dp)
                .clip(RoundedCornerShape(5.dp))
                .background(if (st.complete) colors.completeGreen else colors.canvas)
                .clickable {
                  val nextSubs = task.subtasks.map { if (it.id == st.id) it.copy(complete = !it.complete) else it }
                  onUpdateTask { it.copy(subtasks = nextSubs) }
                },
              contentAlignment = Alignment.Center,
            ) {
              if (st.complete) {
                Icon(imageVector = Icons.Rounded.Check, contentDescription = null, tint = Color.White, modifier = Modifier.size(12.dp))
              }
            }
            Spacer(modifier = Modifier.width(10.dp))
            Text(text = st.description, modifier = Modifier.weight(1f), fontSize = 13.5.sp, color = colors.textPrimary)
            IconButton(
              onClick = {
                onUpdateTask { it.copy(subtasks = it.subtasks.filterNot { s -> s.id == st.id }) }
              },
              modifier = Modifier.size(28.dp),
            ) {
              Icon(imageVector = Icons.Rounded.Close, contentDescription = "Delete subtask", tint = colors.textFaint, modifier = Modifier.size(15.dp))
            }
          }
        }
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
          OutlinedTextField(
            value = newSubtask,
            onValueChange = { newSubtask = it },
            label = { Text("Add subtask") },
            modifier = Modifier.weight(1f),
            singleLine = true,
          )
          IconButton(onClick = {
            if (newSubtask.isNotBlank()) {
              val item = Subtask("st_${UUID.randomUUID().toString().take(6)}", newSubtask.trim(), false)
              onUpdateTask { it.copy(subtasks = it.subtasks + item) }
              newSubtask = ""
            }
          }) {
            Icon(imageVector = Icons.Rounded.Add, contentDescription = "Add subtask", tint = colors.primary)
          }
        }
      }

      HorizontalDivider(color = colors.border)

      // Bottom Footer Actions: Save Template + Delete
      Row(
        modifier = Modifier
          .fillMaxWidth()
          .padding(bottom = 20.dp),
        horizontalArrangement = Arrangement.SpaceBetween,
      ) {
        TextButton(onClick = {
          onSaveTemplate()
          onDismiss()
        }) {
          Icon(imageVector = Icons.Rounded.Layers, contentDescription = null, modifier = Modifier.size(16.dp))
          Spacer(modifier = Modifier.width(6.dp))
          Text("Save Template")
        }
        TextButton(onClick = {
          onDeleteTask()
          onDismiss()
        }) {
          Icon(imageVector = Icons.Rounded.Delete, contentDescription = null, tint = Color(0xFFEF4444), modifier = Modifier.size(16.dp))
          Spacer(modifier = Modifier.width(6.dp))
          Text("Delete Task", color = Color(0xFFEF4444))
        }
      }
    }
  }
}

@Composable
private fun SheetChip(
  label: String,
  selected: Boolean,
  dotColor: Color? = null,
  onClick: () -> Unit,
) {
  val colors = LocalNiviiColors.current
  Surface(
    onClick = onClick,
    shape = RoundedCornerShape(10.dp),
    color = if (selected) colors.primary.copy(alpha = 0.14f) else colors.canvas,
    border = BorderStroke(1.dp, if (selected) colors.primary else colors.border),
  ) {
    Row(
      modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
      verticalAlignment = Alignment.CenterVertically,
    ) {
      if (dotColor != null) {
        Box(modifier = Modifier.size(7.dp).clip(CircleShape).background(dotColor))
        Spacer(modifier = Modifier.width(5.dp))
      }
      Text(
        text = label,
        fontSize = 12.sp,
        fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium,
        color = if (selected) colors.primary else colors.textPrimary,
      )
    }
  }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FilterAndActionsSheet(
  state: NiviiWorkspaceState,
  onDismiss: () -> Unit,
  onUpdateSettings: ((UserSettings) -> UserSettings) -> Unit,
  onOpenQuickCapture: () -> Unit,
  onRolloverOverdue: () -> Unit,
) {
  val colors = LocalNiviiColors.current
  val settings = state.userSettings

  ModalBottomSheet(onDismissRequest = onDismiss, containerColor = colors.surface) {
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .padding(horizontal = 20.dp, vertical = 12.dp),
      verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Text("Filters & Quick Actions", fontSize = 17.sp, fontWeight = FontWeight.SemiBold, color = colors.textPrimary)
        Button(
          onClick = {
            onDismiss()
            onOpenQuickCapture()
          },
          colors = ButtonDefaults.buttonColors(containerColor = colors.primary),
        ) {
          Text("Quick Capture")
        }
      }

      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Text("Hide completed tasks", fontSize = 14.sp, color = colors.textPrimary)
        Switch(
          checked = settings.hide_complete,
          onCheckedChange = { checked -> onUpdateSettings { it.copy(hide_complete = checked) } },
        )
      }

      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Text("Hide timeboxed tasks", fontSize = 14.sp, color = colors.textPrimary)
        Switch(
          checked = settings.hide_timeboxed,
          onCheckedChange = { checked -> onUpdateSettings { it.copy(hide_timeboxed = checked) } },
        )
      }

      Text("Filter by Label", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = colors.textSecondary)
      Row(
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        modifier = Modifier.horizontalScroll(rememberScrollState()),
      ) {
        state.labels.values.forEach { lbl ->
          val active = lbl.id in settings.label_filters
          SheetChip(lbl.name, active, parseHexColorSafely(lbl.color)) {
            onUpdateSettings { s ->
              val next = if (active) s.label_filters - lbl.id else s.label_filters + lbl.id
              s.copy(label_filters = next)
            }
          }
        }
      }

      TextButton(onClick = {
        onRolloverOverdue()
        onDismiss()
      }) {
        Text("Move overdue tasks to Today")
      }
      Spacer(modifier = Modifier.height(14.dp))
    }
  }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun QuickCaptureSheet(
  state: NiviiWorkspaceState,
  onDismiss: () -> Unit,
  onSubmit: (String) -> Unit,
) {
  val colors = LocalNiviiColors.current
  var input by remember { mutableStateOf("") }
  val parsed = remember(input, state.labels, state.lists) {
    QuickCaptureParser.parse(input, state.labels, state.lists)
  }

  ModalBottomSheet(onDismissRequest = onDismiss, containerColor = colors.surface) {
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .padding(horizontal = 20.dp, vertical = 10.dp),
      verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
      Text("Quick Capture", fontSize = 17.sp, fontWeight = FontWeight.SemiBold, color = colors.textPrimary)
      OutlinedTextField(
        value = input,
        onValueChange = { input = it },
        label = { Text("Try: Ship release #Work tomorrow 2pm =45m") },
        modifier = Modifier.fillMaxWidth(),
        singleLine = true,
      )
      if (input.isNotBlank()) {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
          parsed.labelId?.let { state.labels[it] }?.let { lbl ->
            SheetChip(lbl.name, true, parseHexColorSafely(lbl.color)) {}
          }
          parsed.dateKey?.let { dk ->
            val info = DateTimeUtils.formatDayHeading(dk)
            SheetChip("${info.weekday} ${info.monthDay}", true) {}
          }
          parsed.durationSeconds?.let { dur ->
            SheetChip(DateTimeUtils.formatDurationBadge(dur), true) {}
          }
        }
      }
      Button(
        onClick = {
          if (input.isNotBlank()) {
            onSubmit(input)
            onDismiss()
          }
        },
        enabled = input.isNotBlank(),
        modifier = Modifier.fillMaxWidth(),
        colors = ButtonDefaults.buttonColors(containerColor = colors.primary),
      ) {
        Text("Save Task")
      }
      Spacer(modifier = Modifier.height(16.dp))
    }
  }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ScheduleSlotSheet(
  dateKey: String,
  minutesFromMidnight: Int,
  candidateTasks: List<PlannerTask>,
  timeFormat: String,
  onDismiss: () -> Unit,
  onScheduleExisting: (String, String) -> Unit,
  onCreateAtSlot: (String, String) -> Unit,
) {
  val colors = LocalNiviiColors.current
  val iso = DateTimeUtils.buildIsoStart(dateKey, minutesFromMidnight)
  val formattedTime = DateTimeUtils.formatTimeFromIso(iso, timeFormat)
  var newTitle by remember { mutableStateOf("") }

  ModalBottomSheet(onDismissRequest = onDismiss, containerColor = colors.surface) {
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .padding(horizontal = 20.dp, vertical = 10.dp),
      verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
      Text("Schedule at $formattedTime", fontSize = 17.sp, fontWeight = FontWeight.SemiBold, color = colors.textPrimary)
      Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        OutlinedTextField(
          value = newTitle,
          onValueChange = { newTitle = it },
          label = { Text("Create new task here") },
          modifier = Modifier.weight(1f),
          singleLine = true,
        )
        Button(
          onClick = {
            if (newTitle.isNotBlank()) {
              onCreateAtSlot(newTitle.trim(), iso)
              onDismiss()
            }
          },
          enabled = newTitle.isNotBlank(),
          colors = ButtonDefaults.buttonColors(containerColor = colors.primary),
        ) { Text("Add") }
      }

      if (candidateTasks.isNotEmpty()) {
        Text("Or schedule an existing task:", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = colors.textSecondary)
        Column(modifier = Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(8.dp)) {
          candidateTasks.take(10).forEach { task ->
            Surface(
              onClick = {
                onScheduleExisting(task.id, iso)
                onDismiss()
              },
              shape = RoundedCornerShape(10.dp),
              color = colors.canvas,
              border = BorderStroke(1.dp, colors.border),
              modifier = Modifier.fillMaxWidth(),
            ) {
              Text(
                text = task.description,
                fontSize = 13.5.sp,
                color = colors.textPrimary,
                modifier = Modifier.padding(12.dp),
              )
            }
          }
        }
      }
      Spacer(modifier = Modifier.height(16.dp))
    }
  }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DailyPlanningSheet(
  state: NiviiWorkspaceState,
  onDismiss: () -> Unit,
  onAddGoal: (String) -> Unit,
  onRollover: () -> Unit,
) {
  val colors = LocalNiviiColors.current
  val today = DateTimeUtils.todayKey()
  val goals = state.dailyPlans[today]?.goals.orEmpty()
  var goalInput by remember { mutableStateOf("") }

  ModalBottomSheet(onDismissRequest = onDismiss, containerColor = colors.surface) {
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .padding(horizontal = 20.dp, vertical = 10.dp),
      verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
      Text("Daily Planning", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = colors.textPrimary)
      TextButton(onClick = onRollover) { Text("Roll over incomplete past tasks to Today") }
      goals.forEach { g ->
        Text(text = "• $g", fontSize = 14.sp, color = colors.textPrimary)
      }
      Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
        OutlinedTextField(
          value = goalInput,
          onValueChange = { goalInput = it },
          label = { Text("Today's intention...") },
          modifier = Modifier.weight(1f),
          singleLine = true,
        )
        Button(
          onClick = {
            if (goalInput.isNotBlank()) {
              onAddGoal(goalInput.trim())
              goalInput = ""
            }
          },
          colors = ButtonDefaults.buttonColors(containerColor = colors.primary),
        ) { Text("Add") }
      }
      Spacer(modifier = Modifier.height(18.dp))
    }
  }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DailyShutdownSheet(
  state: NiviiWorkspaceState,
  onDismiss: () -> Unit,
  onSaveReflection: (String) -> Unit,
) {
  val colors = LocalNiviiColors.current
  val today = DateTimeUtils.todayKey()
  val existing = state.dailyPlans[today]?.shutdownReflection.orEmpty()
  var reflection by remember(existing) { mutableStateOf(existing) }
  val completedToday = state.tasks.values.count { it.date == today && it.complete }

  ModalBottomSheet(onDismissRequest = onDismiss, containerColor = colors.surface) {
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .padding(horizontal = 20.dp, vertical = 10.dp),
      verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
      Text("Daily Shutdown", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = colors.textPrimary)
      Text("Completed today: $completedToday tasks", fontSize = 14.sp, color = colors.completeGreen, fontWeight = FontWeight.SemiBold)
      OutlinedTextField(
        value = reflection,
        onValueChange = { reflection = it },
        label = { Text("Daily reflection") },
        modifier = Modifier.fillMaxWidth(),
        minLines = 3,
      )
      Button(
        onClick = {
          onSaveReflection(reflection)
          onDismiss()
        },
        modifier = Modifier.fillMaxWidth(),
        colors = ButtonDefaults.buttonColors(containerColor = colors.primary),
      ) { Text("Save & Wrap Up") }
      Spacer(modifier = Modifier.height(16.dp))
    }
  }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AnalyticsSheet(
  state: NiviiWorkspaceState,
  onDismiss: () -> Unit,
) {
  val colors = LocalNiviiColors.current
  val all = state.tasks.values
  val done = all.count { it.complete }
  val focusSecs = all.sumOf { it.actual_time }

  ModalBottomSheet(onDismissRequest = onDismiss, containerColor = colors.surface) {
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .padding(horizontal = 20.dp, vertical = 12.dp),
      verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
      Text("Productivity Analytics", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = colors.textPrimary)
      Text("Tasks completed: $done / ${all.size}", fontSize = 14.sp, color = colors.textPrimary)
      Text("Logged focus time: ${DateTimeUtils.formatDurationBadge(focusSecs)} hrs", fontSize = 14.sp, color = colors.primary, fontWeight = FontWeight.SemiBold)
      Spacer(modifier = Modifier.height(16.dp))
    }
  }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TrashSheet(
  state: NiviiWorkspaceState,
  onDismiss: () -> Unit,
  onRestore: (String) -> Unit,
  onEmptyTrash: () -> Unit,
) {
  val colors = LocalNiviiColors.current

  ModalBottomSheet(onDismissRequest = onDismiss, containerColor = colors.surface) {
    Column(
      modifier = Modifier
        .fillMaxWidth()
        .padding(horizontal = 20.dp, vertical = 10.dp),
      verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
      Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
        Text("Trash (${state.trash.size})", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = colors.textPrimary)
        if (state.trash.isNotEmpty()) {
          TextButton(onClick = onEmptyTrash) { Text("Empty", color = Color(0xFFEF4444)) }
        }
      }
      if (state.trash.isEmpty()) {
        Text("Trash is empty.", fontSize = 13.5.sp, color = colors.textFaint, modifier = Modifier.padding(vertical = 16.dp))
      } else {
        state.trash.forEach { snap ->
          Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
            Text(snap.task.description, modifier = Modifier.weight(1f), fontSize = 14.sp, color = colors.textPrimary)
            IconButton(onClick = { onRestore(snap.id) }) {
              Icon(imageVector = Icons.Rounded.Restore, contentDescription = "Restore", tint = colors.primary)
            }
          }
        }
      }
      Spacer(modifier = Modifier.height(16.dp))
    }
  }
}
