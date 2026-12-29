package com.nivii.planner.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.BarChart
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Download
import androidx.compose.material.icons.rounded.NightlightRound
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Upload
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.nivii.planner.domain.DateTimeUtils
import com.nivii.planner.model.NiviiWorkspaceState
import com.nivii.planner.model.UserSettings
import com.nivii.planner.ui.components.MobileHeaderBar
import com.nivii.planner.ui.theme.LocalNiviiColors

@Composable
fun SettingsScreen(
  state: NiviiWorkspaceState,
  onUpdateSettings: ((UserSettings) -> UserSettings) -> Unit,
  onRolloverOverdue: () -> Unit,
  onOpenPlanning: () -> Unit,
  onOpenShutdown: () -> Unit,
  onOpenAnalytics: () -> Unit,
  onOpenTrash: () -> Unit,
  onExportJson: () -> Unit,
  onImportJson: () -> Unit,
  onResetDemo: () -> Unit,
  onClearAll: () -> Unit,
) {
  val colors = LocalNiviiColors.current
  val settings = state.userSettings
  val today = DateTimeUtils.todayKey()
  val overdueCount = state.tasks.values.count { it.date != null && !it.complete && it.date < today }

  Column(modifier = Modifier.fillMaxSize()) {
    MobileHeaderBar(emoji = "🎨", title = "Settings")

    LazyColumn(
      modifier = Modifier.fillMaxSize(),
      contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 165.dp),
      verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
      // Theme Card
      item {
        SettingsCardSection(title = "Appearance") {
          Text(text = "Theme", fontSize = 13.sp, color = colors.textSecondary)
          Spacer(modifier = Modifier.height(8.dp))
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
            listOf("light" to "Light", "dark" to "Dark", "system" to "System").forEach { (id, label) ->
              val selected = settings.user_theme == id
              Surface(
                onClick = { onUpdateSettings { it.copy(user_theme = id) } },
                modifier = Modifier.weight(1f),
                shape = RoundedCornerShape(10.dp),
                color = if (selected) colors.primary else colors.canvas,
                border = BorderStroke(1.dp, if (selected) colors.primary else colors.border),
              ) {
                Text(
                  text = label,
                  fontSize = 13.sp,
                  fontWeight = FontWeight.Medium,
                  color = if (selected) Color.White else colors.textPrimary,
                  modifier = Modifier.padding(vertical = 8.dp).fillMaxWidth(),
                  textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                )
              }
            }
          }
        }
      }

      // Planning & Time Preferences
      item {
        SettingsCardSection(title = "Time & Pomodoro") {
          Text(text = "Clock format", fontSize = 13.sp, color = colors.textSecondary)
          Spacer(modifier = Modifier.height(8.dp))
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
            listOf("12_hour" to "12-hour", "24_hour" to "24-hour").forEach { (id, label) ->
              val selected = settings.time_format == id
              Surface(
                onClick = { onUpdateSettings { it.copy(time_format = id) } },
                modifier = Modifier.weight(1f),
                shape = RoundedCornerShape(10.dp),
                color = if (selected) colors.primary else colors.canvas,
                border = BorderStroke(1.dp, if (selected) colors.primary else colors.border),
              ) {
                Text(
                  text = label,
                  fontSize = 13.sp,
                  fontWeight = FontWeight.Medium,
                  color = if (selected) Color.White else colors.textPrimary,
                  modifier = Modifier.padding(vertical = 8.dp).fillMaxWidth(),
                  textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                )
              }
            }
          }

          Spacer(modifier = Modifier.height(14.dp))
          Text(text = "Pomodoro focus length", fontSize = 13.sp, color = colors.textSecondary)
          Spacer(modifier = Modifier.height(8.dp))
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
            listOf(15, 25, 45, 60).forEach { mins ->
              val selected = settings.pomodoro_settings.focus_duration_seconds == mins * 60
              Surface(
                onClick = {
                  onUpdateSettings {
                    it.copy(pomodoro_settings = it.pomodoro_settings.copy(focus_duration_seconds = mins * 60))
                  }
                },
                modifier = Modifier.weight(1f),
                shape = RoundedCornerShape(10.dp),
                color = if (selected) colors.primary else colors.canvas,
                border = BorderStroke(1.dp, if (selected) colors.primary else colors.border),
              ) {
                Text(
                  text = "${mins}m",
                  fontSize = 13.sp,
                  fontWeight = FontWeight.Medium,
                  color = if (selected) Color.White else colors.textPrimary,
                  modifier = Modifier.padding(vertical = 8.dp).fillMaxWidth(),
                  textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                )
              }
            }
          }
        }
      }

      // Workflows: Planning, Shutdown, Analytics, Rollover, Trash
      item {
        SettingsCardSection(title = "Rituals & Views") {
          SettingsActionRow(
            icon = Icons.Rounded.AutoAwesome,
            title = "Daily Planning",
            subtitle = "Set intentions and pull tasks for today",
            onClick = onOpenPlanning,
          )
          HorizontalDivider(color = colors.border)
          SettingsActionRow(
            icon = Icons.Rounded.NightlightRound,
            title = "Daily Shutdown",
            subtitle = "Wrap up unfinished tasks and reflect",
            onClick = onOpenShutdown,
          )
          HorizontalDivider(color = colors.border)
          SettingsActionRow(
            icon = Icons.Rounded.BarChart,
            title = "Productivity Analytics",
            subtitle = "${state.tasks.values.count { it.complete }} completed tasks",
            onClick = onOpenAnalytics,
          )
          if (overdueCount > 0) {
            HorizontalDivider(color = colors.border)
            SettingsActionRow(
              icon = Icons.Rounded.Refresh,
              title = "Roll over overdue tasks ($overdueCount)",
              subtitle = "Move incomplete past tasks to today",
              accent = colors.primary,
              onClick = onRolloverOverdue,
            )
          }
          HorizontalDivider(color = colors.border)
          SettingsActionRow(
            icon = Icons.Rounded.DeleteOutline,
            title = "Trash Bin (${state.trash.size})",
            subtitle = "Restore or permanently clear deleted tasks",
            onClick = onOpenTrash,
          )
        }
      }

      // Data Backup & Sync
      item {
        SettingsCardSection(title = "Backup & Workspace Data") {
          SettingsActionRow(
            icon = Icons.Rounded.Download,
            title = "Export Backup (JSON)",
            subtitle = "Compatible with Nivii Desktop JSON format",
            onClick = onExportJson,
          )
          HorizontalDivider(color = colors.border)
          SettingsActionRow(
            icon = Icons.Rounded.Upload,
            title = "Import Backup (JSON)",
            subtitle = "Restore tasks, lists, labels, and settings",
            onClick = onImportJson,
          )
          HorizontalDivider(color = colors.border)
          Row(
            modifier = Modifier
              .fillMaxWidth()
              .padding(top = 12.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
          ) {
            Surface(
              onClick = onResetDemo,
              modifier = Modifier.weight(1f),
              shape = RoundedCornerShape(10.dp),
              color = colors.canvas,
              border = BorderStroke(1.dp, colors.border),
            ) {
              Text(
                text = "Load Sample Data",
                fontSize = 12.5.sp,
                fontWeight = FontWeight.Medium,
                color = colors.textPrimary,
                modifier = Modifier.padding(vertical = 10.dp).fillMaxWidth(),
                textAlign = androidx.compose.ui.text.style.TextAlign.Center,
              )
            }
            Surface(
              onClick = onClearAll,
              modifier = Modifier.weight(1f),
              shape = RoundedCornerShape(10.dp),
              color = Color(0xFFEF4444).copy(alpha = 0.08f),
              border = BorderStroke(1.dp, Color(0xFFEF4444).copy(alpha = 0.4f)),
            ) {
              Text(
                text = "Clear All Data",
                fontSize = 12.5.sp,
                fontWeight = FontWeight.Medium,
                color = Color(0xFFEF4444),
                modifier = Modifier.padding(vertical = 10.dp).fillMaxWidth(),
                textAlign = androidx.compose.ui.text.style.TextAlign.Center,
              )
            }
          }
        }
      }
    }
  }
}

@Composable
private fun SettingsCardSection(
  title: String,
  content: @Composable () -> Unit,
) {
  val colors = LocalNiviiColors.current
  Column {
    Text(
      text = title,
      fontSize = 12.sp,
      fontWeight = FontWeight.SemiBold,
      color = colors.textSecondary,
      modifier = Modifier.padding(start = 4.dp, bottom = 6.dp),
    )
    Surface(
      modifier = Modifier.fillMaxWidth(),
      shape = RoundedCornerShape(16.dp),
      color = colors.surface,
      border = BorderStroke(1.dp, colors.cardBorder),
    ) {
      Column(modifier = Modifier.padding(14.dp)) {
        content()
      }
    }
  }
}

@Composable
private fun SettingsActionRow(
  icon: ImageVector,
  title: String,
  subtitle: String,
  accent: Color? = null,
  onClick: () -> Unit,
) {
  val colors = LocalNiviiColors.current
  Row(
    modifier = Modifier
      .fillMaxWidth()
      .clickable(onClick = onClick)
      .padding(vertical = 10.dp),
    verticalAlignment = Alignment.CenterVertically,
  ) {
    Icon(
      imageVector = icon,
      contentDescription = null,
      tint = accent ?: colors.textSecondary,
    )
    Spacer(modifier = Modifier.width(12.dp))
    Column(modifier = Modifier.weight(1f)) {
      Text(
        text = title,
        fontSize = 14.sp,
        fontWeight = FontWeight.Medium,
        color = accent ?: colors.textPrimary,
      )
      Text(
        text = subtitle,
        fontSize = 12.sp,
        color = colors.textSecondary,
      )
    }
  }
}
