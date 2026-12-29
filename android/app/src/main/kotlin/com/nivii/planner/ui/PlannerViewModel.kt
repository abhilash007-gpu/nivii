package com.nivii.planner.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.nivii.planner.data.PlannerRepository
import com.nivii.planner.domain.DateTimeUtils
import com.nivii.planner.domain.QuickCaptureParser
import com.nivii.planner.model.ActiveTimerUiState
import com.nivii.planner.model.NiviiWorkspaceState
import com.nivii.planner.model.PlannerTask
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import java.io.File

enum class MobileTab(val title: String) {
  TASKS("Tasks"),
  BRAINDUMP("Braindump"),
  TIMEBOX("Timebox"),
  SETTINGS("Settings"),
}

class PlannerViewModel(application: Application) : AndroidViewModel(application) {
  val repository = PlannerRepository(File(application.filesDir, "nivii_workspace.json"))

  val state: StateFlow<NiviiWorkspaceState> = repository.state
  val timer: StateFlow<ActiveTimerUiState> = repository.timer

  private val _activeTab = MutableStateFlow(MobileTab.TASKS)
  val activeTab: StateFlow<MobileTab> = _activeTab.asStateFlow()

  private val _selectedDateKey = MutableStateFlow(DateTimeUtils.todayKey())
  val selectedDateKey: StateFlow<String> = _selectedDateKey.asStateFlow()

  private val _activeListId = MutableStateFlow("brain_dump")
  val activeListId: StateFlow<String> = _activeListId.asStateFlow()

  private val _editingTaskId = MutableStateFlow<String?>(null)
  val editingTaskId: StateFlow<String?> = _editingTaskId.asStateFlow()

  private val _filterSheetOpen = MutableStateFlow(false)
  val filterSheetOpen: StateFlow<Boolean> = _filterSheetOpen.asStateFlow()

  private val _quickCaptureOpen = MutableStateFlow(false)
  val quickCaptureOpen: StateFlow<Boolean> = _quickCaptureOpen.asStateFlow()

  private val _planningSheetOpen = MutableStateFlow(false)
  val planningSheetOpen: StateFlow<Boolean> = _planningSheetOpen.asStateFlow()

  private val _shutdownSheetOpen = MutableStateFlow(false)
  val shutdownSheetOpen: StateFlow<Boolean> = _shutdownSheetOpen.asStateFlow()

  private val _analyticsSheetOpen = MutableStateFlow(false)
  val analyticsSheetOpen: StateFlow<Boolean> = _analyticsSheetOpen.asStateFlow()

  private val _trashSheetOpen = MutableStateFlow(false)
  val trashSheetOpen: StateFlow<Boolean> = _trashSheetOpen.asStateFlow()

  private val _scheduleSlotMinutes = MutableStateFlow<Int?>(null)
  val scheduleSlotMinutes: StateFlow<Int?> = _scheduleSlotMinutes.asStateFlow()

  init {
    viewModelScope.launch {
      while (isActive) {
        delay(1000L)
        if (repository.timer.value.active && !repository.timer.value.paused) {
          repository.tickTimerOneSecond()
        }
      }
    }
  }

  fun selectTab(tab: MobileTab) {
    _activeTab.value = tab
  }

  fun shiftSelectedDate(delta: Long) {
    _selectedDateKey.value = DateTimeUtils.addDays(_selectedDateKey.value, delta)
  }

  fun jumpToToday() {
    _selectedDateKey.value = DateTimeUtils.todayKey()
  }

  fun selectList(listId: String) {
    _activeListId.value = listId
  }

  fun openTaskDetail(taskId: String?) {
    if (taskId != null && taskId.startsWith("rec_")) {
      val materialized = repository.materializeRecurring(taskId)
      _editingTaskId.value = materialized?.id
    } else {
      _editingTaskId.value = taskId
    }
  }

  fun setFilterSheetOpen(open: Boolean) {
    _filterSheetOpen.value = open
  }

  fun setQuickCaptureOpen(open: Boolean) {
    _quickCaptureOpen.value = open
  }

  fun setPlanningSheetOpen(open: Boolean) {
    _planningSheetOpen.value = open
  }

  fun setShutdownSheetOpen(open: Boolean) {
    _shutdownSheetOpen.value = open
  }

  fun setAnalyticsSheetOpen(open: Boolean) {
    _analyticsSheetOpen.value = open
  }

  fun setTrashSheetOpen(open: Boolean) {
    _trashSheetOpen.value = open
  }

  fun openSchedulePickerForSlot(minutes: Int?) {
    _scheduleSlotMinutes.value = minutes
  }

  fun createInlineTask(rawText: String, targetDateKey: String?, targetListId: String?, estimateOverrideSec: Int? = null): PlannerTask {
    val cur = state.value
    val parsed = QuickCaptureParser.parse(rawText, cur.labels, cur.lists)
    val finalDate = parsed.dateKey ?: targetDateKey
    val finalList = if (finalDate != null) null else (parsed.listId ?: targetListId ?: "brain_dump")
    val finalEst = estimateOverrideSec ?: parsed.durationSeconds ?: cur.userSettings.default_estimated_time
    val title = parsed.description.ifBlank { rawText.trim() }
    return repository.createTask(
      description = title,
      date = finalDate,
      start = parsed.startIso,
      estimatedTime = finalEst,
      labelId = parsed.labelId,
      listId = finalList,
    )
  }
}
