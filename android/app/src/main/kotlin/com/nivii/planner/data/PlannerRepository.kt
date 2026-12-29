package com.nivii.planner.data

import com.nivii.planner.domain.DateTimeUtils
import com.nivii.planner.domain.RecurrenceEngine
import com.nivii.planner.model.ActiveTimerUiState
import com.nivii.planner.model.CalendarEvent
import com.nivii.planner.model.ContainerOrder
import com.nivii.planner.model.DailyPlanRecord
import com.nivii.planner.model.DeletedTaskSnapshot
import com.nivii.planner.model.NiviiWorkspaceState
import com.nivii.planner.model.PlannerTask
import com.nivii.planner.model.PomodoroPhase
import com.nivii.planner.model.RecurringTask
import com.nivii.planner.model.RecurringTemplateData
import com.nivii.planner.model.Subtask
import com.nivii.planner.model.TaskLabel
import com.nivii.planner.model.TaskList
import com.nivii.planner.model.TaskTemplate
import com.nivii.planner.model.UserSettings
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.io.File
import java.nio.file.Files
import java.nio.file.StandardCopyOption
import java.time.Instant
import java.util.Locale
import java.util.UUID

class PlannerRepository(
  private val storageFile: File? = null,
) {
  companion object {
    const val MAX_IMPORT_BYTES = 5 * 1024 * 1024 // 5 MB safety limit
    private const val MAX_DURATION_SEC = 7 * 86400
    private val HEX_COLOR_RE = Regex("""^#[0-9A-Fa-f]{6}$""")
    private val FORBIDDEN_KEYS = setOf("__proto__", "constructor", "prototype")
  }

  private val json = Json {
    ignoreUnknownKeys = true
    prettyPrint = true
    encodeDefaults = true
  }

  private val _state = MutableStateFlow(loadInitial())
  val state: StateFlow<NiviiWorkspaceState> = _state.asStateFlow()

  private val _timer = MutableStateFlow(ActiveTimerUiState())
  val timer: StateFlow<ActiveTimerUiState> = _timer.asStateFlow()

  private var timerTickFlushCounter = 0

  private fun loadInitial(): NiviiWorkspaceState {
    val file = storageFile
    if (file != null && file.exists()) {
      val parsed = runCatching {
        val raw = file.readText()
        if (raw.length <= MAX_IMPORT_BYTES) {
          sanitizeWorkspace(json.decodeFromString(NiviiWorkspaceState.serializer(), raw))
        } else {
          null
        }
      }.getOrNull()
      if (parsed != null) return parsed
    }
    return DemoSeed.createInitialState().also { persist(it) }
  }

  private fun persist(snapshot: NiviiWorkspaceState) {
    val file = storageFile ?: return
    runCatching {
      file.parentFile?.mkdirs()
      val tmp = File(file.parentFile, "${file.name}.tmp")
      tmp.writeText(json.encodeToString(snapshot))
      Files.move(
        tmp.toPath(),
        file.toPath(),
        StandardCopyOption.REPLACE_EXISTING,
      )
    }
  }

  private fun mutate(persistToDisk: Boolean = true, block: (NiviiWorkspaceState) -> NiviiWorkspaceState) {
    _state.update { current ->
      val next = block(current)
      if (persistToDisk) persist(next)
      next
    }
  }

  fun tasksForContainer(containerId: String, stateSnapshot: NiviiWorkspaceState = _state.value): List<PlannerTask> {
    val isDate = Regex("""^\d{4}-\d{2}-\d{2}$""").matches(containerId)
    val settings = stateSnapshot.userSettings
    val orderedIds = stateSnapshot.order[containerId]?.order.orEmpty()
    val result = mutableListOf<PlannerTask>()
    val seen = mutableSetOf<String>()

    for (id in orderedIds) {
      val t = stateSnapshot.tasks[id] ?: continue
      val matches = if (isDate) t.date == containerId else t.date == null && (t.listId ?: "brain_dump") == containerId
      if (matches) {
        result += t
        seen += id
      }
    }

    for (t in stateSnapshot.tasks.values) {
      if (t.id in seen) continue
      val matches = if (isDate) t.date == containerId else t.date == null && (t.listId ?: "brain_dump") == containerId
      if (matches) result += t
    }

    if (isDate) {
      for (rec in stateSnapshot.recurringTasks.values) {
        if (containerId in rec.exclusions) continue
        val branched = rec.branched_tasks[containerId]
        if (branched != null && stateSnapshot.tasks.containsKey(branched)) continue
        if (RecurrenceEngine.matchesDate(rec.rrule, rec.created_at, containerId)) {
          result += RecurrenceEngine.toVirtualTask(rec, containerId)
        }
      }
    }

    return result.filter { task ->
      if (settings.hide_complete && task.complete) return@filter false
      if (settings.hide_timeboxed && !task.start.isNullOrBlank()) return@filter false
      if (settings.label_filters.isNotEmpty() && (task.label == null || task.label !in settings.label_filters)) {
        return@filter false
      }
      true
    }
  }

  fun createTask(
    description: String,
    date: String? = null,
    start: String? = null,
    estimatedTime: Int? = null,
    labelId: String? = null,
    listId: String? = null,
    dueDate: String? = null,
    priority: String? = null,
    notes: String = "",
    subtasks: List<Subtask> = emptyList(),
  ): PlannerTask {
    val cleanTitle = description.trim().ifEmpty { "Untitled task" }
    val id = "task_${UUID.randomUUID().toString().take(8)}"
    val targetDate = date
    val targetList = if (targetDate != null) null else (listId ?: "brain_dump")
    val containerId = targetDate ?: targetList ?: "brain_dump"
    val est = estimatedTime ?: _state.value.userSettings.default_estimated_time

    val task = PlannerTask(
      id = id,
      description = cleanTitle,
      notes = notes,
      date = targetDate,
      start = start,
      estimated_time = est,
      created_at = Instant.now().toString(),
      due_date = dueDate,
      label = labelId,
      listId = targetList,
      priority = priority,
      subtasks = subtasks,
    )

    mutate { cur ->
      val orderEntry = cur.order[containerId] ?: ContainerOrder(
        id = containerId,
        date = targetDate,
        list = targetDate == null,
      )
      val updatedList = if (cur.userSettings.new_task_position == "top") {
        listOf(id) + orderEntry.order
      } else {
        orderEntry.order + id
      }
      cur.copy(
        tasks = cur.tasks + (id to task),
        order = cur.order + (containerId to orderEntry.copy(order = updatedList)),
      )
    }
    return task
  }

  fun updateTask(taskId: String, updater: (PlannerTask) -> PlannerTask) {
    if (taskId.startsWith("rec_")) {
      materializeRecurring(taskId) { updater(it) }
      return
    }
    mutate { cur ->
      val existing = cur.tasks[taskId] ?: return@mutate cur
      val updated = updater(existing)
      val oldContainer = existing.date ?: existing.listId ?: "brain_dump"
      val newContainer = updated.date ?: updated.listId ?: "brain_dump"

      var nextOrders = cur.order
      if (oldContainer != newContainer) {
        nextOrders = removeFromAllOrders(nextOrders, taskId)
        val entry = nextOrders[newContainer] ?: ContainerOrder(
          id = newContainer,
          date = updated.date,
          list = updated.date == null,
        )
        nextOrders = nextOrders + (newContainer to entry.copy(order = listOf(taskId) + entry.order))
      }
      cur.copy(
        tasks = cur.tasks + (taskId to updated),
        order = nextOrders,
      )
    }
  }

  fun toggleTaskComplete(taskId: String, forceState: Boolean? = null) {
    if (taskId.startsWith("rec_")) {
      val materialized = materializeRecurring(taskId)
      if (materialized != null) {
        toggleTaskComplete(materialized.id, forceState ?: true)
      }
      return
    }
    mutate { cur ->
      val existing = cur.tasks[taskId] ?: return@mutate cur
      val nextComplete = forceState ?: !existing.complete
      val nextActual = if (nextComplete && existing.actual_time == 0 && existing.estimated_time > 0) {
        existing.estimated_time
      } else {
        existing.actual_time
      }
      val today = DateTimeUtils.todayKey()
      val moveListToToday = nextComplete && existing.date == null
      val nextDate = if (moveListToToday) today else existing.date
      val nextList = if (moveListToToday) null else existing.listId
      val targetContainer = nextDate ?: nextList ?: "brain_dump"

      val updatedTask = existing.copy(
        complete = nextComplete,
        completed_at = if (nextComplete) Instant.now().toString() else null,
        actual_time = nextActual,
        date = nextDate,
        listId = nextList,
      )

      var nextOrders = removeFromAllOrders(cur.order, taskId)
      val destEntry = nextOrders[targetContainer] ?: ContainerOrder(
        id = targetContainer,
        date = nextDate,
        list = nextDate == null,
      )
      val reordered = if (nextComplete) destEntry.order + taskId else listOf(taskId) + destEntry.order
      nextOrders = nextOrders + (targetContainer to destEntry.copy(order = reordered))

      cur.copy(
        tasks = cur.tasks + (taskId to updatedTask),
        order = nextOrders,
      )
    }
  }

  fun deleteTask(taskId: String) {
    if (taskId.startsWith("rec_")) {
      val parsed = RecurrenceEngine.parseVirtualTaskId(taskId) ?: return
      skipRecurringOccurrence(parsed.first, parsed.second)
      return
    }
    mutate { cur ->
      val existing = cur.tasks[taskId] ?: return@mutate cur
      val snap = DeletedTaskSnapshot(taskId, existing, Instant.now().toString())
      if (_timer.value.taskId == taskId) {
        stopTimers(commitElapsed = false)
      }
      cur.copy(
        tasks = cur.tasks - taskId,
        order = removeFromAllOrders(cur.order, taskId),
        trash = (listOf(snap) + cur.trash).take(50),
      )
    }
  }

  fun restoreFromTrash(taskId: String) {
    mutate { cur ->
      val entry = cur.trash.firstOrNull { it.id == taskId } ?: return@mutate cur
      val target = entry.task.date ?: entry.task.listId ?: "brain_dump"
      val container = cur.order[target] ?: ContainerOrder(target, entry.task.date, entry.task.date == null)
      cur.copy(
        tasks = cur.tasks + (taskId to entry.task),
        order = cur.order + (target to container.copy(order = listOf(taskId) + container.order)),
        trash = cur.trash.filterNot { it.id == taskId },
      )
    }
  }

  fun emptyTrash() = mutate { it.copy(trash = emptyList()) }

  fun moveTaskToContainer(taskId: String, targetContainerId: String) {
    if (taskId.startsWith("rec_")) {
      materializeRecurring(taskId)
      return
    }
    val isDate = Regex("""^\d{4}-\d{2}-\d{2}$""").matches(targetContainerId)
    updateTask(taskId) { t ->
      t.copy(
        date = if (isDate) targetContainerId else null,
        listId = if (isDate) null else targetContainerId,
        start = if (isDate && t.date == targetContainerId) t.start else null,
      )
    }
  }

  fun scheduleTaskTimebox(taskId: String, dateKey: String, startIso: String, estimatedSec: Int? = null) {
    if (taskId.startsWith("rec_")) {
      materializeRecurring(taskId) { t ->
        t.copy(
          date = dateKey,
          listId = null,
          start = startIso,
          estimated_time = estimatedSec ?: if (t.estimated_time > 0) t.estimated_time else 1800,
        )
      }
      return
    }
    updateTask(taskId) { t ->
      t.copy(
        date = dateKey,
        listId = null,
        start = startIso,
        estimated_time = estimatedSec ?: if (t.estimated_time > 0) t.estimated_time else 1800,
      )
    }
  }

  fun unscheduleTimebox(taskId: String) = updateTask(taskId) { it.copy(start = null) }

  fun rollOverOverdueTasks(targetDate: String = DateTimeUtils.todayKey()): Int {
    val cur = _state.value
    val overdue = cur.tasks.values.filter { it.date != null && !it.complete && it.date < targetDate }
    if (overdue.isEmpty()) return 0
    mutate { state ->
      var nextTasks = state.tasks
      var nextOrder = state.order
      val movedIds = mutableListOf<String>()
      for (t in overdue) {
        nextOrder = removeFromAllOrders(nextOrder, t.id)
        nextTasks = nextTasks + (t.id to t.copy(
          rolled_over_from = t.rolled_over_from ?: t.date,
          date = targetDate,
          start = null,
        ))
        movedIds += t.id
      }
      val dest = nextOrder[targetDate] ?: ContainerOrder(targetDate, targetDate, false)
      nextOrder = nextOrder + (targetDate to dest.copy(order = movedIds + dest.order))
      state.copy(tasks = nextTasks, order = nextOrder)
    }
    return overdue.size
  }

  fun createLabel(name: String, color: String): TaskLabel {
    val lbl = TaskLabel(
      id = "lbl_${UUID.randomUUID().toString().take(8)}",
      name = name.trim().ifEmpty { "Label" },
      color = color,
      created_at = Instant.now().toString(),
    )
    mutate { it.copy(labels = it.labels + (lbl.id to lbl)) }
    return lbl
  }

  fun createList(title: String, icon: String = "📝"): TaskList {
    val list = TaskList(
      id = "list_${UUID.randomUUID().toString().take(8)}",
      title = title.trim().ifEmpty { "New List" },
      icon = icon,
      created_at = Instant.now().toString(),
    )
    mutate {
      it.copy(
        lists = it.lists + (list.id to list),
        order = it.order + (list.id to ContainerOrder(list.id, null, true)),
      )
    }
    return list
  }

  fun createRecurringFromTask(taskId: String, rrule: String) {
    val task = _state.value.tasks[taskId] ?: return
    val recId = "rec_${UUID.randomUUID().toString().take(6)}"
    val baseDate = task.date ?: DateTimeUtils.todayKey()
    val startHm = task.start?.let { DateTimeUtils.parseLocalTime(it) }?.let {
      String.format(Locale.US, "%02d:%02d", it.hour, it.minute)
    }
    val rec = RecurringTask(
      id = recId,
      rrule = rrule,
      task_template = RecurringTemplateData(
        description = task.description,
        notes = task.notes,
        estimated_time = task.estimated_time,
        label = task.label,
        priority = task.priority,
        start_time = startHm,
        subtasks = task.subtasks.map { it.description },
      ),
      branched_tasks = mapOf(baseDate to taskId),
      created_at = "${baseDate}T00:00:00.000Z",
    )
    mutate { cur ->
      cur.copy(
        recurringTasks = cur.recurringTasks + (recId to rec),
        tasks = cur.tasks + (taskId to task.copy(recurring_task_id = recId, occurrence_date = baseDate)),
      )
    }
  }

  fun removeRecurringSeries(recurringId: String) {
    mutate { cur ->
      val updatedTasks = cur.tasks.mapValues { (_, t) ->
        if (t.recurring_task_id == recurringId) t.copy(recurring_task_id = null) else t
      }
      cur.copy(recurringTasks = cur.recurringTasks - recurringId, tasks = updatedTasks)
    }
  }

  fun skipRecurringOccurrence(recurringId: String, dateKey: String) {
    mutate { cur ->
      val rec = cur.recurringTasks[recurringId] ?: return@mutate cur
      cur.copy(
        recurringTasks = cur.recurringTasks + (recurringId to rec.copy(exclusions = (rec.exclusions + dateKey).distinct()))
      )
    }
  }

  fun materializeRecurring(virtualId: String, transform: (PlannerTask) -> PlannerTask = { it }): PlannerTask? {
    val parsed = RecurrenceEngine.parseVirtualTaskId(virtualId) ?: return null
    val cur = _state.value
    val rec = cur.recurringTasks[parsed.first] ?: return null
    val existingId = rec.branched_tasks[parsed.second]
    if (existingId != null && cur.tasks.containsKey(existingId)) {
      updateTask(existingId, transform)
      return _state.value.tasks[existingId]
    }
    val virtual = transform(RecurrenceEngine.toVirtualTask(rec, parsed.second))
    val created = createTask(
      description = virtual.description,
      date = virtual.date ?: parsed.second,
      start = virtual.start,
      estimatedTime = virtual.estimated_time,
      labelId = virtual.label,
      priority = virtual.priority,
      notes = virtual.notes,
      subtasks = virtual.subtasks.mapIndexed { idx, s -> Subtask("st_${UUID.randomUUID().toString().take(6)}_$idx", s.description, s.complete) },
    )
    mutate { state ->
      val r = state.recurringTasks[parsed.first] ?: return@mutate state
      state.copy(
        tasks = state.tasks + (created.id to state.tasks[created.id]!!.copy(recurring_task_id = parsed.first, occurrence_date = parsed.second)),
        recurringTasks = state.recurringTasks + (parsed.first to r.copy(branched_tasks = r.branched_tasks + (parsed.second to created.id))),
      )
    }
    return _state.value.tasks[created.id]
  }

  fun saveTaskAsTemplate(taskId: String) {
    val task = _state.value.tasks[taskId] ?: return
    val tpl = TaskTemplate(
      id = "tpl_${UUID.randomUUID().toString().take(8)}",
      description = task.description,
      notes = task.notes,
      estimated_time = task.estimated_time,
      label = task.label,
      priority = task.priority,
      subtasks = task.subtasks.map { it.copy(complete = false) },
      created_at = Instant.now().toString(),
    )
    mutate { it.copy(taskTemplates = it.taskTemplates + (tpl.id to tpl)) }
  }

  fun instantiateTemplate(templateId: String, dateKey: String) {
    val tpl = _state.value.taskTemplates[templateId] ?: return
    createTask(
      description = tpl.description,
      date = dateKey,
      estimatedTime = tpl.estimated_time,
      labelId = tpl.label,
      priority = tpl.priority,
      notes = tpl.notes,
      subtasks = tpl.subtasks.map { Subtask("st_${UUID.randomUUID().toString().take(6)}", it.description, false) },
    )
  }

  fun addCalendarEvent(title: String, dateKey: String, startIso: String, endIso: String) {
    val id = "evt_${UUID.randomUUID().toString().take(8)}"
    val evt = CalendarEvent(id = id, title = title.trim(), date = dateKey, start = startIso, end = endIso)
    mutate { it.copy(calendarEvents = it.calendarEvents + (id to evt)) }
  }

  fun updateDailyPlan(dateKey: String, transform: (DailyPlanRecord) -> DailyPlanRecord) {
    mutate { cur ->
      val existing = cur.dailyPlans[dateKey] ?: DailyPlanRecord(date = dateKey)
      cur.copy(dailyPlans = cur.dailyPlans + (dateKey to transform(existing)))
    }
  }

  fun updateSettings(transform: (UserSettings) -> UserSettings) {
    mutate { it.copy(userSettings = transform(it.userSettings)) }
  }

  fun startTimer(taskId: String, pomodoro: Boolean) {
    var resolvedId = taskId
    if (resolvedId.startsWith("rec_")) {
      resolvedId = materializeRecurring(resolvedId)?.id ?: return
    }
    val task = _state.value.tasks[resolvedId] ?: return
    val pSettings = _state.value.userSettings.pomodoro_settings
    _timer.value = ActiveTimerUiState(
      active = true,
      paused = false,
      isPomodoro = pomodoro,
      taskId = task.id,
      taskTitle = task.description,
      phase = PomodoroPhase.FOCUS,
      phaseDurationSec = pSettings.focus_duration_seconds,
      remainingOrElapsedSec = if (pomodoro) pSettings.focus_duration_seconds else task.actual_time,
      cycleCount = 0,
    )
  }

  fun toggleTimerPause() {
    _timer.update { cur ->
      if (!cur.active) cur else cur.copy(paused = !cur.paused)
    }
    persist(_state.value)
  }

  fun tickTimerOneSecond() {
    val cur = _timer.value
    if (!cur.active || cur.paused) return
    val pSettings = _state.value.userSettings.pomodoro_settings

    val shouldAccumulate = (cur.isPomodoro && cur.phase == PomodoroPhase.FOCUS) || !cur.isPomodoro
    if (shouldAccumulate && cur.taskId != null) {
      timerTickFlushCounter = (timerTickFlushCounter + 1) % 15
      val flushNow = timerTickFlushCounter == 0
      val tid = cur.taskId
      if (!tid.startsWith("rec_")) {
        mutate(persistToDisk = flushNow) { snapshot ->
          val existing = snapshot.tasks[tid] ?: return@mutate snapshot
          snapshot.copy(tasks = snapshot.tasks + (tid to existing.copy(actual_time = existing.actual_time + 1)))
        }
      }
    }

    if (!cur.isPomodoro) {
      _timer.update { it.copy(remainingOrElapsedSec = it.remainingOrElapsedSec + 1) }
      return
    }

    val nextLeft = cur.remainingOrElapsedSec - 1
    if (nextLeft > 0) {
      _timer.update { it.copy(remainingOrElapsedSec = nextLeft) }
      return
    }

    persist(_state.value)
    // Pomodoro phase transition
    if (cur.phase == PomodoroPhase.FOCUS) {
      val cycles = cur.cycleCount + 1
      val isLong = cycles % pSettings.long_break_interval.coerceAtLeast(1) == 0
      val nextPhase = if (isLong) PomodoroPhase.LONG_BREAK else PomodoroPhase.SHORT_BREAK
      val dur = if (isLong) pSettings.long_break_duration_seconds else pSettings.short_break_duration_seconds
      _timer.update {
        it.copy(
          phase = nextPhase,
          phaseDurationSec = dur,
          remainingOrElapsedSec = dur,
          cycleCount = cycles,
        )
      }
    } else {
      val dur = pSettings.focus_duration_seconds
      _timer.update {
        it.copy(
          phase = PomodoroPhase.FOCUS,
          phaseDurationSec = dur,
          remainingOrElapsedSec = dur,
        )
      }
    }
  }

  fun skipPomodoroPhase() {
    val cur = _timer.value
    if (!cur.active || !cur.isPomodoro) return
    _timer.update { it.copy(remainingOrElapsedSec = 1) }
    tickTimerOneSecond()
    persist(_state.value)
  }

  fun stopTimers(commitElapsed: Boolean = true) {
    timerTickFlushCounter = 0
    if (commitElapsed) {
      persist(_state.value)
    }
    _timer.value = ActiveTimerUiState()
  }

  fun exportJson(): String = json.encodeToString(_state.value)

  fun importJson(rawJson: String): Result<Unit> = runCatching {
    require(rawJson.isNotBlank() && rawJson.length <= MAX_IMPORT_BYTES) {
      "Backup size out of allowed bounds"
    }
    val decoded = json.decodeFromString(NiviiWorkspaceState.serializer(), rawJson)
    val sanitized = sanitizeWorkspace(decoded)
    mutate { sanitized }
  }

  private fun sanitizeWorkspace(raw: NiviiWorkspaceState): NiviiWorkspaceState {
    val cleanTasks = raw.tasks
      .filterKeys { it.isNotBlank() && it.length <= 80 && it !in FORBIDDEN_KEYS }
      .entries
      .take(5000)
      .associate { (k, t) ->
        k to t.copy(
          id = k,
          description = t.description.take(500),
          notes = t.notes.take(10_000),
          estimated_time = t.estimated_time.coerceIn(0, MAX_DURATION_SEC),
          actual_time = t.actual_time.coerceIn(0, MAX_DURATION_SEC),
          priority = if (t.priority in setOf("1", "2", "3")) t.priority else null,
        )
      }

    val cleanLabels = raw.labels
      .filterKeys { it.isNotBlank() && it.length <= 80 && it !in FORBIDDEN_KEYS }
      .mapValues { (k, l) ->
        l.copy(
          id = k,
          name = l.name.take(64),
          color = if (HEX_COLOR_RE.matches(l.color)) l.color else "#5B5CE2",
        )
      }

    val cleanLists = raw.lists
      .filterKeys { it.isNotBlank() && it.length <= 80 && it !in FORBIDDEN_KEYS }
      .mapValues { (k, l) ->
        l.copy(id = k, title = l.title.take(80), icon = l.icon.take(8).ifEmpty { "📝" })
      }

    val cleanOrder = raw.order
      .filterKeys { it.isNotBlank() && it.length <= 80 && it !in FORBIDDEN_KEYS }
      .mapValues { (k, entry) ->
        entry.copy(id = k, order = entry.order.filter { it !in FORBIDDEN_KEYS })
      }

    val cleanRecurring = raw.recurringTasks
      .filterKeys { it.isNotBlank() && it.length <= 80 && it !in FORBIDDEN_KEYS }
      .mapValues { (k, r) -> r.copy(id = k) }

    val cleanEvents = raw.calendarEvents
      .filterKeys { it.isNotBlank() && it.length <= 80 && it !in FORBIDDEN_KEYS }
      .mapValues { (k, ev) ->
        ev.copy(
          id = k,
          title = ev.title.take(200),
          color = if (HEX_COLOR_RE.matches(ev.color)) ev.color else "#5B5CE2",
        )
      }

    val cleanTemplates = raw.taskTemplates
      .filterKeys { it.isNotBlank() && it.length <= 80 && it !in FORBIDDEN_KEYS }
      .mapValues { (k, tpl) ->
        tpl.copy(
          id = k,
          description = tpl.description.take(500),
          estimated_time = tpl.estimated_time.coerceIn(0, MAX_DURATION_SEC),
        )
      }

    val cleanPlans = raw.dailyPlans
      .filterKeys { it !in FORBIDDEN_KEYS }

    val cleanSettings = raw.userSettings.copy(
      user_theme = if (raw.userSettings.user_theme in setOf("light", "dark", "system")) raw.userSettings.user_theme else "system",
      time_format = if (raw.userSettings.time_format in setOf("12_hour", "24_hour")) raw.userSettings.time_format else "12_hour",
      default_estimated_time = raw.userSettings.default_estimated_time.coerceIn(0, MAX_DURATION_SEC),
    )

    return raw.copy(
      tasks = cleanTasks,
      labels = cleanLabels,
      lists = cleanLists,
      order = cleanOrder,
      recurringTasks = cleanRecurring,
      calendarEvents = cleanEvents,
      taskTemplates = cleanTemplates,
      dailyPlans = cleanPlans,
      userSettings = cleanSettings,
    )
  }

  fun resetDemoWorkspace() = mutate { DemoSeed.createInitialState() }
  fun clearWorkspace() = mutate { DemoSeed.createEmptyState() }

  private fun removeFromAllOrders(
    orders: Map<String, ContainerOrder>,
    taskId: String,
  ): Map<String, ContainerOrder> = orders.mapValues { (_, entry) ->
    if (taskId in entry.order) entry.copy(order = entry.order.filterNot { it == taskId }) else entry
  }
}
