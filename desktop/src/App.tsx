import { useEffect, useState } from 'react';
import { Toaster } from 'sonner';
import { AnalyticsModal } from '@/components/AnalyticsModal';
import { CalendarMainView } from '@/components/CalendarMainView';
import { DailyPlanningModal } from '@/components/DailyPlanningModal';
import { DailyShutdownModal } from '@/components/DailyShutdownModal';
import { FloatingTimerWidget } from '@/components/FloatingTimerWidget';
import { FocusModeOverlay } from '@/components/FocusModeOverlay';
import { KanbanBoard } from '@/components/KanbanBoard';
import { LeftSidebar } from '@/components/LeftSidebar';
import { QuickCaptureModal } from '@/components/QuickCaptureModal';
import { SettingsModal } from '@/components/SettingsModal';
import { TaskDetailModal } from '@/components/TaskDetailModal';
import { TimeboxSidebar } from '@/components/TimeboxSidebar';
import { TodayFocusView } from '@/components/TodayFocusView';
import { TopBar } from '@/components/TopBar';
import { SearchModal, ShortcutsModal, TrashModal } from '@/components/UtilityModals';
import { getTasksForContainer, usePlannerStore } from '@/store/plannerStore';

function resolveEffectiveTheme(pref: 'light' | 'dark' | 'system'): 'light' | 'dark' {
  if (pref === 'dark') return 'dark';
  if (pref === 'light') return 'light';
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function getHashRoute(): string {
  if (typeof window === 'undefined') return '/';
  const raw = window.location.hash.replace(/^#/, '');
  return raw || '/';
}

export function App() {
  const userTheme = usePlannerStore((s) => s.userSettings.user_theme);
  const mode = usePlannerStore((s) => s.userSettings.mode);
  const setActiveModal = usePlannerStore((s) => s.setActiveModal);
  const updateSettings = usePlannerStore((s) => s.updateSettings);

  const [route, setRoute] = useState(getHashRoute);

  // Hash navigation listener for standalone floating-timer & quick-capture routes
  useEffect(() => {
    const onHash = () => setRoute(getHashRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Theme application
  useEffect(() => {
    const apply = () => {
      const effective = resolveEffectiveTheme(userTheme);
      document.documentElement.setAttribute('data-theme', effective);
      if (effective === 'dark') document.documentElement.classList.add('dark');
      else document.documentElement.classList.remove('dark');
    };
    apply();
    if (userTheme !== 'system' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [userTheme]);

  // Body transparency class for standalone Electron floating windows
  useEffect(() => {
    const standalone = route === '/floating-timer' || route === '/quick-capture';
    if (standalone) {
      document.body.classList.add('nivii-standalone-transparent');
    } else {
      document.body.classList.remove('nivii-standalone-transparent');
    }
  }, [route]);

  // Deep link events from Electron main process
  useEffect(() => {
    if (!window.niviiDesktop) return;
    return window.niviiDesktop.onDeepLink((action) => {
      if (action === 'today') updateSettings({ mode: 'today' });
      else if (action === 'calendar') updateSettings({ mode: 'calendar' });
      else if (action === 'settings') setActiveModal('settings', 'customize');
    });
  }, [setActiveModal, updateSettings]);

  // Global & in-app keyboard shortcuts inside main workspace
  useEffect(() => {
    if (route === '/floating-timer' || route === '/quick-capture') return;

    function isInputFocused(target: EventTarget | null): boolean {
      const el = target as HTMLElement | null;
      if (!el) return false;
      const tag = el.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
    }

    function handleKeyDown(e: KeyboardEvent) {
      const state = usePlannerStore.getState();
      const mod = e.ctrlKey || e.metaKey;

      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveModal(state.ui.activeModal === 'search' ? null : 'search');
        return;
      }

      if (mod && e.key === ',') {
        e.preventDefault();
        setActiveModal(state.ui.activeModal === 'settings' ? null : 'settings', 'customize');
        return;
      }

      if (mod && e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setActiveModal('daily_planning');
        return;
      }

      if (mod && e.shiftKey && e.key === 'Enter' && state.ui.selectedTaskId) {
        e.preventDefault();
        const isRunning =
          (state.taskTimer.active && state.taskTimer.task_id === state.ui.selectedTaskId) ||
          (state.pomodoro.active && state.pomodoro.task_id === state.ui.selectedTaskId);
        if (isRunning) state.stopTimers(true);
        else state.startTaskTimer(state.ui.selectedTaskId, 'stopwatch');
        return;
      }

      if (isInputFocused(e.target)) return;
      if (state.ui.openTaskModalId || state.ui.activeModal) return;

      if (e.key === '?') {
        e.preventDefault();
        setActiveModal('shortcuts');
        return;
      }

      if (e.key.toLowerCase() === 'q' && !mod && !e.shiftKey) {
        e.preventDefault();
        setActiveModal('quick_capture');
        return;
      }

      if (e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        updateSettings({ mode: state.userSettings.mode === 'today' ? 'kanban' : 'today' });
        return;
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        updateSettings({ mode: state.userSettings.mode === 'calendar' ? 'kanban' : 'calendar' });
        return;
      }

      // Selected task quick actions
      const selId = state.ui.selectedTaskId;
      if (e.key.toLowerCase() === 'c' && selId) {
        e.preventDefault();
        state.toggleTaskComplete(selId);
        return;
      }
      if (e.key === 'Enter' && selId) {
        e.preventDefault();
        state.openTaskModal(selId);
        return;
      }
      if (e.key === 'Delete' && selId) {
        e.preventDefault();
        state.deleteTask(selId);
        return;
      }
      if (e.key === 'Escape' && selId) {
        state.selectTask(null);
        return;
      }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && state.ui.selectedContainerId) {
        const list = getTasksForContainer(state, state.ui.selectedContainerId);
        if (list.length === 0) return;
        e.preventDefault();
        const idx = list.findIndex((t) => t.id === selId);
        const nextIdx =
          e.key === 'ArrowDown'
            ? Math.min(list.length - 1, idx + 1)
            : Math.max(0, idx <= 0 ? 0 : idx - 1);
        state.selectTask(list[nextIdx].id, state.ui.selectedContainerId);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [route, setActiveModal, updateSettings]);

  if (route === '/floating-timer') {
    return <FloatingTimerWidget standalone />;
  }

  if (route === '/quick-capture') {
    return <QuickCaptureModal standalone />;
  }

  return (
    <div
      id="app-container"
      className="h-screen w-screen flex overflow-hidden bg-[var(--background)] text-[var(--text-primary)]"
      data-testid="nivii-workspace"
    >
      {/* Left Brain Dump / Lists / Due Dates / Templates Sidebar */}
      <LeftSidebar />

      {/* Center Workspace Column: TopBar + Active Mode View */}
      <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
        <TopBar />

        <div className="flex-1 min-h-0 flex overflow-hidden">
          {mode === 'kanban' && <KanbanBoard />}
          {mode === 'calendar' && <CalendarMainView />}
          {mode === 'today' && <TodayFocusView />}

          {/* Right Timebox Sidebar (shown in Kanban mode when uncollapsed) */}
          {mode === 'kanban' && <TimeboxSidebar />}
        </div>
      </div>

      {/* Overlays, Timers & Modals */}
      <FloatingTimerWidget />
      <TaskDetailModal />
      <QuickCaptureModal />
      <FocusModeOverlay />
      <DailyPlanningModal />
      <DailyShutdownModal />
      <AnalyticsModal />
      <SettingsModal />
      <SearchModal />
      <ShortcutsModal />
      <TrashModal />

      <Toaster position="bottom-left" richColors />
    </div>
  );
}

export default App;
