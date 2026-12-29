package com.nivii.planner.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Today
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nivii.planner.domain.DateTimeUtils
import com.nivii.planner.model.NiviiWorkspaceState
import com.nivii.planner.model.PlannerTask
import com.nivii.planner.ui.components.AddTaskInlineBar
import com.nivii.planner.ui.components.MobileHeaderBar
import com.nivii.planner.ui.components.NiviiTaskCard
import com.nivii.planner.ui.theme.LocalNiviiColors

@Composable
fun BraindumpScreen(
  state: NiviiWorkspaceState,
  activeListId: String,
  tasks: List<PlannerTask>,
  onSelectList: (String) -> Unit,
  onCreateList: (String, String) -> Unit,
  onAddTask: (String, Int?) -> Unit,
  onMoveToToday: (String) -> Unit,
  onToggleComplete: (String) -> Unit,
  onOpenTask: (String) -> Unit,
  onInstantiateTemplate: (String) -> Unit,
) {
  val colors = LocalNiviiColors.current
  var creatingListDialog by remember { mutableStateOf(false) }
  var newListTitle by remember { mutableStateOf("") }

  Column(modifier = Modifier.fillMaxSize()) {
    MobileHeaderBar(emoji = "🧠", title = "Braindump")

    // List Selector Chips (Brain Dump | Backlog | Personal | Templates | + New)
    Row(
      modifier = Modifier
        .fillMaxWidth()
        .horizontalScroll(rememberScrollState())
        .padding(horizontal = 16.dp, vertical = 6.dp),
      horizontalArrangement = Arrangement.spacedBy(8.dp),
      verticalAlignment = Alignment.CenterVertically,
    ) {
      val listChoices = buildList {
        add(Triple("brain_dump", "🧠", "Brain Dump"))
        state.lists.values.forEach { add(Triple(it.id, it.icon, it.title)) }
        add(Triple("__templates__", "📑", "Templates"))
      }

      listChoices.forEach { (id, icon, title) ->
        val selected = activeListId == id
        Surface(
          onClick = { onSelectList(id) },
          shape = RoundedCornerShape(10.dp),
          color = if (selected) colors.primary.copy(alpha = 0.14f) else colors.surface,
          border = BorderStroke(1.dp, if (selected) colors.primary else colors.cardBorder),
        ) {
          Row(
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
          ) {
            Text(text = icon, fontSize = 13.sp)
            Spacer(modifier = Modifier.width(5.dp))
            Text(
              text = title,
              fontSize = 12.5.sp,
              fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium,
              color = if (selected) colors.primary else colors.textPrimary,
            )
          }
        }
      }

      Surface(
        onClick = { creatingListDialog = true },
        shape = RoundedCornerShape(10.dp),
        color = colors.surface,
        border = BorderStroke(1.dp, colors.cardBorder),
      ) {
        Row(
          modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
          verticalAlignment = Alignment.CenterVertically,
        ) {
          Icon(imageVector = Icons.Rounded.Add, contentDescription = null, tint = colors.primary, modifier = Modifier.size(14.dp))
          Spacer(modifier = Modifier.width(3.dp))
          Text(text = "New", fontSize = 12.5.sp, fontWeight = FontWeight.Medium, color = colors.primary)
        }
      }
    }

    LazyColumn(
      modifier = Modifier.fillMaxSize(),
      contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 165.dp),
      verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
      if (activeListId == "__templates__") {
        items(state.taskTemplates.values.toList(), key = { it.id }) { tpl ->
          Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(14.dp),
            color = colors.surface,
            border = BorderStroke(1.dp, colors.cardBorder),
          ) {
            Row(
              modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
              horizontalArrangement = Arrangement.SpaceBetween,
              verticalAlignment = Alignment.CenterVertically,
            ) {
              Column(modifier = Modifier.weight(1f)) {
                Text(text = tpl.description, fontSize = 14.sp, fontWeight = FontWeight.Medium, color = colors.textPrimary)
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                  text = DateTimeUtils.formatDurationBadge(tpl.estimated_time),
                  fontSize = 11.5.sp,
                  color = colors.textSecondary,
                )
              }
              Surface(
                onClick = { onInstantiateTemplate(tpl.id) },
                shape = RoundedCornerShape(8.dp),
                color = colors.primary,
              ) {
                Text(
                  text = "+ Today",
                  fontSize = 12.sp,
                  fontWeight = FontWeight.SemiBold,
                  color = Color.White,
                  modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                )
              }
            }
          }
        }
      } else {
        item {
          AddTaskInlineBar(placeholder = "Add a task", onAdd = onAddTask)
        }
        items(tasks, key = { it.id }) { task ->
          NiviiTaskCard(
            task = task,
            label = task.label?.let { state.labels[it] },
            timeFormat = state.userSettings.time_format,
            onToggleComplete = { onToggleComplete(task.id) },
            onClick = { onOpenTask(task.id) },
            trailingQuickAction = {
              Icon(
                imageVector = Icons.Rounded.Today,
                contentDescription = "Move to Today",
                tint = colors.primary,
                modifier = Modifier
                  .size(18.dp)
                  .clickable { onMoveToToday(task.id) },
              )
            },
          )
        }
      }
    }
  }

  if (creatingListDialog) {
    AlertDialog(
      onDismissRequest = { creatingListDialog = false },
      title = { Text("New list") },
      text = {
        OutlinedTextField(
          value = newListTitle,
          onValueChange = { newListTitle = it },
          label = { Text("List name") },
          singleLine = true,
        )
      },
      confirmButton = {
        TextButton(onClick = {
          if (newListTitle.isNotBlank()) {
            onCreateList(newListTitle.trim(), "📝")
            newListTitle = ""
            creatingListDialog = false
          }
        }) { Text("Create") }
      },
      dismissButton = {
        TextButton(onClick = { creatingListDialog = false }) { Text("Cancel") }
      },
    )
  }
}
