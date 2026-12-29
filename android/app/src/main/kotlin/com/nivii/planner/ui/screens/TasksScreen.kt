package com.nivii.planner.ui.screens

import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nivii.planner.domain.DateTimeUtils
import com.nivii.planner.model.NiviiWorkspaceState
import com.nivii.planner.ui.components.AddTaskInlineBar
import com.nivii.planner.ui.components.MobileHeaderBar
import com.nivii.planner.ui.components.NiviiTaskCard
import com.nivii.planner.ui.theme.LocalNiviiColors

@Composable
fun TasksScreen(
  state: NiviiWorkspaceState,
  selectedDateKey: String,
  tasks: List<com.nivii.planner.model.PlannerTask>,
  onPrevDay: () -> Unit,
  onToday: () -> Unit,
  onNextDay: () -> Unit,
  onAddTask: (String, Int?) -> Unit,
  onToggleComplete: (String) -> Unit,
  onOpenTask: (String) -> Unit,
) {
  val colors = LocalNiviiColors.current
  val heading = DateTimeUtils.formatDayHeading(selectedDateKey)

  val totalActual = tasks.sumOf { it.actual_time }
  val totalEst = tasks.sumOf { it.estimated_time }
  val durationSummary = "${DateTimeUtils.formatDurationBadge(totalActual)} / ${DateTimeUtils.formatDurationBadge(totalEst)}"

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
      emoji = "⛅",
      title = "Tasks",
      showDateArrows = true,
      onPrev = onPrevDay,
      onToday = onToday,
      onNext = onNextDay,
    )

    LazyColumn(
      modifier = Modifier.fillMaxSize(),
      contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 165.dp),
      verticalArrangement = Arrangement.spacedBy(11.dp),
    ) {
      item {
        Row(
          modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 8.dp),
          horizontalArrangement = Arrangement.Center,
          verticalAlignment = Alignment.Bottom,
        ) {
          Text(
            text = heading.weekday,
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold,
            color = colors.textPrimary,
          )
          Spacer(modifier = Modifier.width(6.dp))
          Text(
            text = heading.monthDay,
            fontSize = 24.sp,
            fontWeight = FontWeight.Medium,
            color = colors.textFaint,
          )
          if (heading.isToday) {
            Spacer(modifier = Modifier.width(8.dp))
            Text(
              text = "Today",
              fontSize = 13.sp,
              fontWeight = FontWeight.SemiBold,
              color = colors.todayBlue,
              modifier = Modifier.padding(bottom = 3.dp),
            )
          }
        }
      }

      item {
        AddTaskInlineBar(
          placeholder = "Add a task",
          summaryText = durationSummary,
          onAdd = onAddTask,
        )
        Spacer(modifier = Modifier.height(2.dp))
      }

      items(tasks, key = { it.id }) { task ->
        NiviiTaskCard(
          task = task,
          label = task.label?.let { state.labels[it] },
          timeFormat = state.userSettings.time_format,
          onToggleComplete = { onToggleComplete(task.id) },
          onClick = { onOpenTask(task.id) },
        )
      }
    }
  }
}
