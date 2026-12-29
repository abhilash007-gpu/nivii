import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CalendarCheck2,
  Check,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Download,
  Keyboard,
  Moon,
  PanelLeft,
  PanelRight,
  PictureInPicture2,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Sun,
  Sunset,
  Trash2,
  Upload,
} from 'lucide-react';
import { NiviiFlowerLogo } from '@/components/BrandMark';
import { exportWorkspaceBackup, importWorkspaceBackup } from '@/lib/backupIO';
import { addDaysToDateKey, todayDateKey } from '@/lib/dateUtils';
import { usePlannerStore } from '@/store/plannerStore';
import { toast } from 'sonner';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'N';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function TopBar() {
  const userSettings = usePlannerStore((s) => s.userSettings);
  const tasks = usePlannerStore((s) => s.tasks);
  const labels = usePlannerStore((s) => s.labels);
  const calendarDate = usePlannerStore((s) => s.ui.calendarDate);
  const powerFeatures = usePlannerStore((s) => s.userSettings.power_feature_settings);

  const updateSettings = usePlannerStore((s) => s.updateSettings);
  const shiftKanbanWindow = usePlannerStore((s) => s.shiftKanbanWindow);
  const setCalendarDate = usePlannerStore((s) => s.setCalendarDate);
  const goToTodayAll = usePlannerStore((s) => s.goToTodayAll);
  const setActiveModal = usePlannerStore((s) => s.setActiveModal);
  const rollOverOverdueTasks = usePlannerStore((s) => s.rollOverOverdueTasks);

  const [filterOpen, setFilterOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const filterMenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!filterOpen && !userMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (filterOpen && filterMenuRef.current && !filterMenuRef.current.contains(target)) {
        setFilterOpen(false);
      }
      if (userMenuOpen && userMenuRef.current && !userMenuRef.current.contains(target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [filterOpen, userMenuOpen]);

  const today = todayDateKey();
  const overdueCount = Object.values(tasks).filter((t) => t.date && !t.complete && t.date < today).length;

  const isDark =
    userSettings.user_theme === 'dark' ||
    (userSettings.user_theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches);

  function shiftActivePeriod(delta: number) {
    if (userSettings.mode === 'calendar') {
      setCalendarDate(addDaysToDateKey(calendarDate, delta));
    } else {
      shiftKanbanWindow(delta);
    }
  }

  const activeFiltersCount =
    userSettings.label_filters.length +
    (userSettings.hide_complete ? 1 : 0) +
    (userSettings.hide_timeboxed ? 1 : 0);

  return (
    <header className="shrink-0 bg-[var(--topbar-background-color)] border-b border-[var(--border-color)] nivii-drag-region select-none z-30">
      <div className="h-[55px] px-3.5 flex items-center justify-between gap-2">
        {/* Left: Sidebar Toggle + Today Pill + Arrows */}
        <div className="flex items-center gap-2 nivii-no-drag">
          <button
            type="button"
            onClick={() => updateSettings({ hide_sidebar: !userSettings.hide_sidebar })}
            title={userSettings.hide_sidebar ? 'Show sidebar' : 'Hide sidebar'}
            className="hidden md:inline-flex p-1.5 rounded-lg text-[var(--topbar-button-secondary-color)] hover:bg-[var(--topbar-button-hover-background-color)] hover:text-[var(--topbar-button-primary-color)] transition-colors"
          >
            <PanelLeft className="w-4 h-4" />
          </button>

          {userSettings.hide_sidebar && (
            <button
              type="button"
              onClick={() => updateSettings({ hide_sidebar: false })}
              className="flex items-center pr-1"
              title="Open sidebar"
            >
              <NiviiFlowerLogo className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={goToTodayAll}
            className="px-3 py-1 rounded-lg text-xs font-medium border border-[var(--border-color)] bg-[var(--topbar-button-background-color-filled)] text-[var(--topbar-button-secondary-color)] hover:text-[var(--topbar-button-primary-color)] hover:border-[var(--text-faint)] transition-colors"
          >
            Today
          </button>

          <div className="flex items-center gap-0.5 ml-0.5">
            <button
              type="button"
              aria-label="Previous day"
              onClick={() => shiftActivePeriod(-1)}
              className="p-1 rounded-md text-[var(--topbar-button-third-color)] hover:bg-[var(--topbar-button-hover-background-color)] hover:text-[var(--topbar-button-primary-color)]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next day"
              onClick={() => shiftActivePeriod(1)}
              className="p-1 rounded-md text-[var(--topbar-button-third-color)] hover:bg-[var(--topbar-button-hover-background-color)] hover:text-[var(--topbar-button-primary-color)]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Search + Filter + [Calendar | Tasks] Switch + Avatar + Right Sidebar Toggle */}
        <div className="flex items-center gap-2 nivii-no-drag">
          <button
            type="button"
            onClick={() => setActiveModal('search')}
            title="Search Tasks (Ctrl+K)"
            className="p-1.5 rounded-lg text-[var(--topbar-button-secondary-color)] hover:bg-[var(--topbar-button-hover-background-color)] hover:text-[var(--topbar-button-primary-color)]"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Filter Dropdown */}
          <div className="relative" ref={filterMenuRef}>
            <button
              type="button"
              onClick={() => {
                setFilterOpen((v) => !v);
                setUserMenuOpen(false);
              }}
              title="Filter tasks"
              className={`relative px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                activeFiltersCount > 0
                  ? 'border-[var(--primary-color)] text-[var(--primary-color)] bg-violet-500/10'
                  : 'border-[var(--border-color)] bg-[var(--topbar-button-background-color-filled)] text-[var(--topbar-button-secondary-color)] hover:text-[var(--topbar-button-primary-color)]'
              }`}
            >
              Filter{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ''}
            </button>

            {filterOpen && (
              <div className="absolute right-0 top-9 z-50 w-60 rounded-xl border border-[var(--border-color)] bg-[var(--modal-background-color)] shadow-xl p-2 text-xs">
                <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-faint)]">
                  Display Options
                </div>
                <button
                  type="button"
                  onClick={() => updateSettings({ hide_complete: !userSettings.hide_complete })}
                  className="w-full flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)] text-[var(--text-primary)]"
                >
                  <span>Hide completed tasks</span>
                  {userSettings.hide_complete && <Check className="w-3.5 h-3.5 text-[var(--primary-color)]" />}
                </button>
                <button
                  type="button"
                  onClick={() => updateSettings({ hide_timeboxed: !userSettings.hide_timeboxed })}
                  className="w-full flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)] text-[var(--text-primary)]"
                >
                  <span>Hide timeboxed tasks</span>
                  {userSettings.hide_timeboxed && <Check className="w-3.5 h-3.5 text-[var(--primary-color)]" />}
                </button>

                <div className="mt-2 pt-2 border-t border-[var(--border-color)] px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-faint)]">
                  Filter by Label
                </div>
                <div className="max-h-40 overflow-y-auto flex flex-col gap-0.5">
                  {Object.values(labels).map((lbl) => {
                    const active = userSettings.label_filters.includes(lbl.id);
                    return (
                      <button
                        key={lbl.id}
                        type="button"
                        onClick={() => {
                          const next = active
                            ? userSettings.label_filters.filter((f) => f !== lbl.id)
                            : [...userSettings.label_filters, lbl.id];
                          updateSettings({ label_filters: next });
                        }}
                        className="w-full flex items-center justify-between px-2 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)] text-[var(--text-primary)]"
                      >
                        <span className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: lbl.color }} />
                          <span>{lbl.name}</span>
                        </span>
                        {active && <Check className="w-3.5 h-3.5 text-[var(--primary-color)]" />}
                      </button>
                    );
                  })}
                </div>
                {activeFiltersCount > 0 && (
                  <button
                    type="button"
                    onClick={() => updateSettings({ label_filters: [], hide_complete: false, hide_timeboxed: false })}
                    className="w-full mt-1.5 py-1 rounded-md text-center text-[var(--primary-color)] hover:bg-[var(--option-hover-background-color)] font-medium"
                  >
                    Clear all filters
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Segmented Calendar | Tasks Switch (desktop/tablet; bottom nav handles mobile) */}
          <div
            className="hidden md:flex items-center rounded-lg p-0.5 border border-[var(--border-color)] bg-[var(--switch-background)]"
            role="tablist"
            aria-label="Workspace view mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={userSettings.mode === 'calendar'}
              data-testid="mode-tab-calendar"
              onClick={() => updateSettings({ mode: 'calendar' })}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                userSettings.mode === 'calendar'
                  ? 'bg-[var(--switch-option-active-background)] text-[var(--switch-option-active-color)] shadow-sm'
                  : 'text-[var(--switch-option-color)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Calendar</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={userSettings.mode !== 'calendar'}
              data-testid="mode-tab-kanban"
              onClick={() => updateSettings({ mode: 'kanban' })}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                userSettings.mode !== 'calendar'
                  ? 'bg-[var(--switch-option-active-background)] text-[var(--switch-option-active-color)] shadow-sm'
                  : 'text-[var(--switch-option-color)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>Tasks</span>
            </button>
          </div>

          {/* Initials Avatar & Menu */}
          <div className="relative" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => {
                setUserMenuOpen((v) => !v);
                setFilterOpen(false);
              }}
              aria-label="Workspace menu"
              className="w-7 h-7 rounded-full bg-[#e6e6e8] dark:bg-[#3a3a3c] text-[var(--text-primary)] text-[11px] font-semibold flex items-center justify-center hover:opacity-85 transition-opacity"
            >
              {getInitials(userSettings.name)}
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 top-9 z-50 w-56 rounded-xl border border-[var(--border-color)] bg-[var(--modal-background-color)] shadow-xl p-1.5 text-xs text-[var(--text-primary)]">
                <div className="px-2.5 py-2 border-b border-[var(--border-color)] mb-1">
                  <div className="font-semibold text-[var(--text-primary)]">{userSettings.name}</div>
                  <div className="text-[11px] text-[var(--text-secondary)]">Local-First Private Workspace</div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveModal('quick_capture');
                    setUserMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)]"
                >
                  <span className="flex items-center gap-2">
                    <Plus className="w-3.5 h-3.5 text-[var(--primary-color)]" /> Quick Capture
                  </span>
                  <kbd className="text-[10px] text-[var(--text-faint)]">Q</kbd>
                </button>

                {overdueCount > 0 && !userSettings.rollover_disabled && (
                  <button
                    type="button"
                    onClick={() => {
                      const n = rollOverOverdueTasks();
                      if (n > 0) toast.success(`Rolled over ${n} overdue task${n > 1 ? 's' : ''}`);
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)] text-[var(--primary-color)] font-medium"
                  >
                    <span className="flex items-center gap-2">
                      <RotateCcw className="w-3.5 h-3.5" /> Roll over overdue
                    </span>
                    <span>{overdueCount}</span>
                  </button>
                )}

                {powerFeatures.daily_planning_enabled && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModal('daily_planning');
                        setUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)]"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Daily Planning
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModal('daily_shutdown');
                        setUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)]"
                    >
                      <Sunset className="w-3.5 h-3.5" /> Daily Shutdown
                    </button>
                  </>
                )}

                {powerFeatures.analytics_enabled && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModal('analytics');
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)]"
                  >
                    <BarChart3 className="w-3.5 h-3.5" /> Analytics
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    updateSettings({ mode: userSettings.mode === 'today' ? 'kanban' : 'today' });
                    setUserMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)]"
                >
                  <CalendarCheck2 className="w-3.5 h-3.5" /> Today Split View
                </button>

                <button
                  type="button"
                  onClick={() => updateSettings({ user_theme: isDark ? 'light' : 'dark' })}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)]"
                >
                  <span className="flex items-center gap-2">
                    {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    <span>{isDark ? 'Light theme' : 'Dark theme'}</span>
                  </span>
                </button>

                <div className="my-1 border-t border-[var(--border-color)]" />

                <button
                  type="button"
                  onClick={() => {
                    setActiveModal('settings', 'customize');
                    setUserMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)]"
                >
                  <Settings className="w-3.5 h-3.5" /> Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal('shortcuts');
                    setUserMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)]"
                >
                  <Keyboard className="w-3.5 h-3.5" /> Keyboard Shortcuts
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModal('trash');
                    setUserMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)]"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Trash Bin
                </button>
                {window.niviiDesktop && (
                  <button
                    type="button"
                    onClick={() => {
                      void window.niviiDesktop?.openFloatingTimer(false);
                      setUserMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)]"
                  >
                    <PictureInPicture2 className="w-3.5 h-3.5" /> Pop-out Floating Timer
                  </button>
                )}

                <div className="my-1 border-t border-[var(--border-color)]" />
                <button
                  type="button"
                  onClick={() => {
                    void exportWorkspaceBackup();
                    setUserMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)]"
                >
                  <Download className="w-3.5 h-3.5" /> Export Backup (JSON)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void importWorkspaceBackup();
                    setUserMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-[var(--option-hover-background-color)]"
                >
                  <Upload className="w-3.5 h-3.5" /> Import Backup (JSON)
                </button>
              </div>
            )}
          </div>

          {userSettings.mode !== 'calendar' && (
            <button
              type="button"
              onClick={() => updateSettings({ hide_calendar_sidebar: !userSettings.hide_calendar_sidebar })}
              title={userSettings.hide_calendar_sidebar ? 'Show Timebox' : 'Hide Timebox'}
              className="hidden md:inline-flex p-1.5 rounded-lg text-[var(--topbar-button-secondary-color)] hover:bg-[var(--topbar-button-hover-background-color)] hover:text-[var(--topbar-button-primary-color)]"
            >
              <PanelRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
