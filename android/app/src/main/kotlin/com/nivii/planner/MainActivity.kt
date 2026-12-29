package com.nivii.planner

import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.nivii.planner.domain.DateTimeUtils
import com.nivii.planner.ui.MobileTab
import com.nivii.planner.ui.PlannerViewModel
import com.nivii.planner.ui.components.FloatingBottomChrome
import com.nivii.planner.ui.screens.BraindumpScreen
import com.nivii.planner.ui.screens.SettingsScreen
import com.nivii.planner.ui.screens.TasksScreen
import com.nivii.planner.ui.screens.TimeboxScreen
import com.nivii.planner.ui.sheets.AnalyticsSheet
import com.nivii.planner.ui.sheets.DailyPlanningSheet
import com.nivii.planner.ui.sheets.DailyShutdownSheet
import com.nivii.planner.ui.sheets.FilterAndActionsSheet
import com.nivii.planner.ui.sheets.QuickCaptureSheet
import com.nivii.planner.ui.sheets.ScheduleSlotSheet
import com.nivii.planner.ui.sheets.TaskDetailBottomSheet
import com.nivii.planner.ui.sheets.TrashSheet
import com.nivii.planner.ui.theme.LocalNiviiColors
import com.nivii.planner.ui.theme.NiviiTheme

class MainActivity : ComponentActivity() {
  private val viewModel: PlannerViewModel by viewModels()

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    enableEdgeToEdge()

    setContent {
      val state by viewModel.state.collectAsStateWithLifecycle()

      val exportLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.CreateDocument("application/json"),
      ) { uri ->
        if (uri != null) {
          runCatching {
            contentResolver.openOutputStream(uri)?.use { out ->
              out.write(viewModel.repository.exportJson().toByteArray(Charsets.UTF_8))
            }
          }.onSuccess {
            Toast.makeText(this, "Backup exported", Toast.LENGTH_SHORT).show()
          }
        }
      }

      val importLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument(),
      ) { uri ->
        if (uri != null) {
          runCatching {
            val maxBytes = com.nivii.planner.data.PlannerRepository.MAX_IMPORT_BYTES
            contentResolver.openInputStream(uri)?.use { input ->
              val buffer = ByteArray(8192)
              val out = java.io.ByteArrayOutputStream()
              var total = 0
              while (true) {
                val n = input.read(buffer)
                if (n < 0) break
                total += n
                require(total <= maxBytes) { "Backup exceeds 5 MB limit" }
                out.write(buffer, 0, n)
              }
              out.toString(Charsets.UTF_8.name())
            } ?: ""
          }.onSuccess { raw ->
            viewModel.repository.importJson(raw)
              .onSuccess { Toast.makeText(this, "Backup imported", Toast.LENGTH_SHORT).show() }
              .onFailure { Toast.makeText(this, "Invalid or oversized JSON backup", Toast.LENGTH_SHORT).show() }
          }.onFailure { err ->
            Toast.makeText(this, err.message ?: "Failed to read backup", Toast.LENGTH_SHORT).show()
          }
        }
      }

      NiviiTheme(themePreference = state.userSettings.user_theme) {
        NiviiMobileApp(
          viewModel = viewModel,
          onExportBackup = {
            exportLauncher.launch("nivii-backup-${DateTimeUtils.todayKey()}.json")
          },
          onImportBackup = {
            importLauncher.launch(arrayOf("application/json", "text/plain"))
          },
          onNotify = { msg -> Toast.makeText(this, msg, Toast.LENGTH_SHORT).show() },
        )
      }
    }
  }
}

@Composable
fun NiviiMobileApp(
  viewModel: PlannerViewModel,
  onExportBackup: () -> Unit,
  onImportBackup: () -> Unit,
  onNotify: (String) -> Unit,
) {
  val colors = LocalNiviiColors.current
  val state by viewModel.state.collectAsStateWithLifecycle()
  val timer by viewModel.timer.collectAsStateWithLifecycle()
  val activeTab by viewModel.activeTab.collectAsStateWithLifecycle()
  val selectedDate by viewModel.selectedDateKey.collectAsStateWithLifecycle()
  val activeListId by viewModel.activeListId.collectAsStateWithLifecycle()

  val editingTaskId by viewModel.editingTaskId.collectAsStateWithLifecycle()
  val filterSheetOpen by viewModel.filterSheetOpen.collectAsStateWithLifecycle()
  val quickCaptureOpen by viewModel.quickCaptureOpen.collectAsStateWithLifecycle()
  val planningSheetOpen by viewModel.planningSheetOpen.collectAsStateWithLifecycle()
  val shutdownSheetOpen by viewModel.shutdownSheetOpen.collectAsStateWithLifecycle()
  val analyticsSheetOpen by viewModel.analyticsSheetOpen.collectAsStateWithLifecycle()
  val trashSheetOpen by viewModel.trashSheetOpen.collectAsStateWithLifecycle()
  val scheduleSlotMinutes by viewModel.scheduleSlotMinutes.collectAsStateWithLifecycle()

  val today = DateTimeUtils.todayKey()
  val dayTasks = remember(state, selectedDate) {
    viewModel.repository.tasksForContainer(selectedDate, state)
  }
  val activeListTasks = remember(state, activeListId) {
    if (activeListId == "__templates__") emptyList()
    else viewModel.repository.tasksForContainer(activeListId, state)
  }

  Box(
    modifier = Modifier
      .fillMaxSize()
      .background(colors.canvas)
      .statusBarsPadding(),
  ) {
    when (activeTab) {
      MobileTab.TASKS -> {
        TasksScreen(
          state = state,
          selectedDateKey = selectedDate,
          tasks = dayTasks,
          onPrevDay = { viewModel.shiftSelectedDate(-1) },
          onToday = { viewModel.jumpToToday() },
          onNextDay = { viewModel.shiftSelectedDate(1) },
          onAddTask = { text, est -> viewModel.createInlineTask(text, selectedDate, null, est) },
          onToggleComplete = { viewModel.repository.toggleTaskComplete(it) },
          onOpenTask = { viewModel.openTaskDetail(it) },
        )
      }
      MobileTab.BRAINDUMP -> {
        BraindumpScreen(
          state = state,
          activeListId = activeListId,
          tasks = activeListTasks,
          onSelectList = { viewModel.selectList(it) },
          onCreateList = { title, icon ->
            val created = viewModel.repository.createList(title, icon)
            viewModel.selectList(created.id)
          },
          onAddTask = { text, est ->
            viewModel.createInlineTask(text, null, if (activeListId == "__templates__") "brain_dump" else activeListId, est)
          },
          onMoveToToday = { id ->
            viewModel.repository.moveTaskToContainer(id, today)
            onNotify("Moved to Today")
          },
          onToggleComplete = { viewModel.repository.toggleTaskComplete(it) },
          onOpenTask = { viewModel.openTaskDetail(it) },
          onInstantiateTemplate = { tplId ->
            viewModel.repository.instantiateTemplate(tplId, today)
            onNotify("Added template to Today")
          },
        )
      }
      MobileTab.TIMEBOX -> {
        TimeboxScreen(
          state = state,
          selectedDateKey = selectedDate,
          dayTasks = dayTasks,
          onPrevDay = { viewModel.shiftSelectedDate(-1) },
          onToday = { viewModel.jumpToToday() },
          onNextDay = { viewModel.shiftSelectedDate(1) },
          onOpenTask = { viewModel.openTaskDetail(it) },
          onUnscheduleTask = { viewModel.repository.unscheduleTimebox(it) },
          onTapEmptyHour = { mins -> viewModel.openSchedulePickerForSlot(mins) },
        )
      }
      MobileTab.SETTINGS -> {
        SettingsScreen(
          state = state,
          onUpdateSettings = { viewModel.repository.updateSettings(it) },
          onRolloverOverdue = {
            val count = viewModel.repository.rollOverOverdueTasks(today)
            onNotify("Moved $count overdue task(s) to Today")
          },
          onOpenPlanning = { viewModel.setPlanningSheetOpen(true) },
          onOpenShutdown = { viewModel.setShutdownSheetOpen(true) },
          onOpenAnalytics = { viewModel.setAnalyticsSheetOpen(true) },
          onOpenTrash = { viewModel.setTrashSheetOpen(true) },
          onExportJson = onExportBackup,
          onImportJson = onImportBackup,
          onResetDemo = {
            viewModel.repository.resetDemoWorkspace()
            onNotify("Sample workspace restored")
          },
          onClearAll = {
            viewModel.repository.clearWorkspace()
            onNotify("Workspace cleared")
          },
        )
      }
    }

    // Floating Filter Button & Floating Pill Bottom Navigation
    FloatingBottomChrome(
      activeTab = activeTab,
      timerState = timer,
      showFilterFab = activeTab == MobileTab.TASKS || activeTab == MobileTab.BRAINDUMP,
      onSelectTab = { viewModel.selectTab(it) },
      onOpenFilters = { viewModel.setFilterSheetOpen(true) },
      onToggleTimerPause = { viewModel.repository.toggleTimerPause() },
      onSkipPhase = { viewModel.repository.skipPomodoroPhase() },
      onStopTimer = { viewModel.repository.stopTimers(true) },
      modifier = Modifier
        .align(Alignment.BottomCenter)
        .navigationBarsPadding(),
    )

    // Modal Bottom Sheets
    editingTaskId?.let { tid ->
      state.tasks[tid]?.let { activeTask ->
        TaskDetailBottomSheet(
          task = activeTask,
          state = state,
          onDismiss = { viewModel.openTaskDetail(null) },
          onUpdateTask = { updater -> viewModel.repository.updateTask(tid, updater) },
          onToggleComplete = { viewModel.repository.toggleTaskComplete(tid) },
          onDeleteTask = {
            viewModel.repository.deleteTask(tid)
            onNotify("Moved to Trash")
          },
          onSaveTemplate = {
            viewModel.repository.saveTaskAsTemplate(tid)
            onNotify("Saved as template")
          },
          onStartStopwatch = { viewModel.repository.startTimer(tid, pomodoro = false) },
          onStartPomodoro = { viewModel.repository.startTimer(tid, pomodoro = true) },
          onSetRecurring = { rrule ->
            if (rrule == null) {
              activeTask.recurring_task_id?.let { viewModel.repository.removeRecurringSeries(it) }
            } else {
              viewModel.repository.createRecurringFromTask(tid, rrule)
            }
          },
          onScheduleTime = { dk, iso -> viewModel.repository.scheduleTaskTimebox(tid, dk, iso) },
          onUnscheduleTime = { viewModel.repository.unscheduleTimebox(tid) },
        )
      }
    }

    if (filterSheetOpen) {
      FilterAndActionsSheet(
        state = state,
        onDismiss = { viewModel.setFilterSheetOpen(false) },
        onUpdateSettings = { viewModel.repository.updateSettings(it) },
        onOpenQuickCapture = { viewModel.setQuickCaptureOpen(true) },
        onRolloverOverdue = {
          val n = viewModel.repository.rollOverOverdueTasks(today)
          onNotify("Rolled over $n task(s)")
        },
      )
    }

    if (quickCaptureOpen) {
      QuickCaptureSheet(
        state = state,
        onDismiss = { viewModel.setQuickCaptureOpen(false) },
        onSubmit = { raw ->
          viewModel.createInlineTask(raw, null, "brain_dump")
          onNotify("Task added")
        },
      )
    }

    scheduleSlotMinutes?.let { slotMin ->
      val unscheduled = dayTasks.filter { it.start.isNullOrBlank() && !it.complete } +
        viewModel.repository.tasksForContainer("brain_dump", state).filter { !it.complete }
      ScheduleSlotSheet(
        dateKey = selectedDate,
        minutesFromMidnight = slotMin,
        candidateTasks = unscheduled.distinctBy { it.id },
        timeFormat = state.userSettings.time_format,
        onDismiss = { viewModel.openSchedulePickerForSlot(null) },
        onScheduleExisting = { id, iso -> viewModel.repository.scheduleTaskTimebox(id, selectedDate, iso) },
        onCreateAtSlot = { title, iso ->
          viewModel.repository.createTask(
            description = title,
            date = selectedDate,
            start = iso,
            estimatedTime = 1800,
          )
        },
      )
    }

    if (planningSheetOpen) {
      DailyPlanningSheet(
        state = state,
        onDismiss = { viewModel.setPlanningSheetOpen(false) },
        onAddGoal = { goal ->
          viewModel.repository.updateDailyPlan(today) { it.copy(goals = it.goals + goal) }
        },
        onRollover = {
          val n = viewModel.repository.rollOverOverdueTasks(today)
          onNotify("Moved $n overdue task(s)")
        },
      )
    }

    if (shutdownSheetOpen) {
      DailyShutdownSheet(
        state = state,
        onDismiss = { viewModel.setShutdownSheetOpen(false) },
        onSaveReflection = { refl ->
          viewModel.repository.updateDailyPlan(today) { it.copy(shutdownReflection = refl) }
          onNotify("Shutdown saved")
        },
      )
    }

    if (analyticsSheetOpen) {
      AnalyticsSheet(
        state = state,
        onDismiss = { viewModel.setAnalyticsSheetOpen(false) },
      )
    }

    if (trashSheetOpen) {
      TrashSheet(
        state = state,
        onDismiss = { viewModel.setTrashSheetOpen(false) },
        onRestore = {
          viewModel.repository.restoreFromTrash(it)
          onNotify("Restored")
        },
        onEmptyTrash = { viewModel.repository.emptyTrash() },
      )
    }
  }
}
