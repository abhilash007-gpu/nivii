import { useEffect, useState } from 'react';
import {
  Database,
  Download,
  Keyboard,
  Monitor,
  Palette,
  RotateCcw,
  Sliders,
  Sparkles,
  Timer,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { NiviiWordmark } from '@/components/BrandMark';
import { exportWorkspaceBackup, importWorkspaceBackup } from '@/lib/backupIO';
import { usePlannerStore } from '@/store/plannerStore';
import { toast } from 'sonner';

const SETTINGS_NAV = [
  { id: 'customize', label: 'Customize', icon: Palette },
  { id: 'pomodoro', label: 'Timers & Pomodoro', icon: Timer },
  { id: 'workflow', label: 'Work & Rollover', icon: Sliders },
  { id: 'power', label: 'Power Features', icon: Sparkles },
  { id: 'keyboard', label: 'Keyboard Shortcuts', icon: Keyboard },
  { id: 'desktop', label: 'Desktop App', icon: Monitor },
  { id: 'data', label: 'Account & Data', icon: Database },
];

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors ${
        checked ? 'bg-[var(--primary-color)]' : 'bg-[var(--switch-background)] border border-[var(--border-color)]'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-[1.5px] ${
          checked ? 'translate-x-4' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

export function SettingsModal() {
  const activeModal = usePlannerStore((s) => s.ui.activeModal);
  const settingsSection = usePlannerStore((s) => s.ui.settingsSection);
  const userSettings = usePlannerStore((s) => s.userSettings);

  const setActiveModal = usePlannerStore((s) => s.setActiveModal);
  const updateSettings = usePlannerStore((s) => s.updateSettings);
  const updatePomodoroSettings = usePlannerStore((s) => s.updatePomodoroSettings);
  const updatePowerFeatures = usePlannerStore((s) => s.updatePowerFeatures);
  const updateKeyboardShortcut = usePlannerStore((s) => s.updateKeyboardShortcut);
  const resetDemoWorkspace = usePlannerStore((s) => s.resetDemoWorkspace);
  const clearWorkspaceData = usePlannerStore((s) => s.clearWorkspaceData);

  const [alwaysOnTop, setAlwaysOnTop] = useState(userSettings.float_ellie_on_top);
  const [launchAtLogin, setLaunchAtLogin] = useState(false);

  useEffect(() => {
    if (activeModal !== 'settings' || !window.niviiDesktop) return;
    void window.niviiDesktop.getAlwaysOnTop().then(setAlwaysOnTop);
    void window.niviiDesktop.getLaunchAtLogin().then(setLaunchAtLogin);
  }, [activeModal]);

  if (activeModal !== 'settings') return null;

  const section = settingsSection || 'customize';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={() => setActiveModal(null)}
      data-testid="settings-modal"
    >
      <div
        className="w-full max-w-4xl h-[620px] max-h-[88vh] rounded-2xl border border-[var(--border-color)] bg-[var(--modal-background-color)] shadow-2xl overflow-hidden flex flex-col sm:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left Navigation Sidebar (horizontal scroll bar on phones) */}
        <div className="w-full sm:w-56 shrink-0 bg-[var(--settings-sidebar-background-color)] border-b sm:border-b-0 sm:border-r border-[var(--border-color)] p-3 sm:p-4 flex flex-col justify-between">
          <div>
            <div className="hidden sm:block px-2 pb-4 mb-2 border-b border-[var(--border-color)]">
              <NiviiWordmark compact />
            </div>
            <nav className="flex flex-row sm:flex-col gap-1 overflow-x-auto sm:overflow-visible">
              {SETTINGS_NAV.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveModal('settings', item.id)}
                    className={`flex items-center gap-2 sm:gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-left whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[var(--option-hover-background-color)] text-[var(--primary-color)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--option-hover-background-color)]/60'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="hidden sm:block px-2 text-[11px] text-[var(--text-faint)]">Nivii v1.0.0</div>
        </div>

        {/* Right Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="h-14 px-6 border-b border-[var(--border-color)] flex items-center justify-between shrink-0">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              {SETTINGS_NAV.find((n) => n.id === section)?.label || 'Settings'}
            </h2>
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              aria-label="Close settings"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5 text-xs">
            {section === 'customize' && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">Workspace display name</div>
                    <div className="text-[var(--text-secondary)]">Shown in your workspace menu</div>
                  </div>
                  <input
                    type="text"
                    value={userSettings.name}
                    onChange={(e) => updateSettings({ name: e.target.value })}
                    className="w-40 rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3 py-1.5 text-[var(--text-primary)]"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">Theme</div>
                    <div className="text-[var(--text-secondary)]">Switch between Light, Dark, or OS theme</div>
                  </div>
                  <select
                    value={userSettings.user_theme}
                    onChange={(e) =>
                      updateSettings({ user_theme: e.target.value as 'light' | 'dark' | 'system' })
                    }
                    className="rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3 py-1.5 text-[var(--text-primary)]"
                  >
                    <option value="light">Light</option>
                    <option value="dark">Dark</option>
                    <option value="system">System</option>
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">Visible Kanban Days</div>
                    <div className="text-[var(--text-secondary)]">Number of day columns shown in Kanban board</div>
                  </div>
                  <select
                    value={userSettings.kanban_days_visible}
                    onChange={(e) => updateSettings({ kanban_days_visible: Number(e.target.value) })}
                    className="rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3 py-1.5 text-[var(--text-primary)]"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n} day{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">Time format</div>
                    <div className="text-[var(--text-secondary)]">12-hour or 24-hour clock across Timebox</div>
                  </div>
                  <select
                    value={userSettings.time_format}
                    onChange={(e) =>
                      updateSettings({ time_format: e.target.value as '12_hour' | '24_hour' })
                    }
                    className="rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3 py-1.5 text-[var(--text-primary)]"
                  >
                    <option value="12_hour">12-hour (2:00pm)</option>
                    <option value="24_hour">24-hour (14:00)</option>
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">Card density</div>
                    <div className="text-[var(--text-secondary)]">Comfortable spacing vs compact dense cards</div>
                  </div>
                  <select
                    value={userSettings.card_layout}
                    onChange={(e) =>
                      updateSettings({ card_layout: e.target.value as 'comfortable' | 'compact' })
                    }
                    className="rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3 py-1.5 text-[var(--text-primary)]"
                  >
                    <option value="comfortable">Comfortable</option>
                    <option value="compact">Compact</option>
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">Show weekends</div>
                    <div className="text-[var(--text-secondary)]">Include Saturday and Sunday in Kanban &amp; Calendar</div>
                  </div>
                  <Toggle
                    label="Show weekends"
                    checked={userSettings.calendar_show_weekends}
                    onChange={(v) => updateSettings({ calendar_show_weekends: v })}
                  />
                </div>
              </>
            )}

            {section === 'pomodoro' && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">Focus duration (minutes)</div>
                    <div className="text-[var(--text-secondary)]">Length of each Pomodoro focus sprint</div>
                  </div>
                  <select
                    value={Math.round(userSettings.pomodoro_settings.focus_duration_seconds / 60)}
                    onChange={(e) =>
                      updatePomodoroSettings({ focus_duration_seconds: Number(e.target.value) * 60 })
                    }
                    className="rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3 py-1.5"
                  >
                    {[15, 25, 30, 45, 50, 60, 90].map((m) => (
                      <option key={m} value={m}>
                        {m} min
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">Short break duration (minutes)</div>
                  </div>
                  <select
                    value={Math.round(userSettings.pomodoro_settings.short_break_duration_seconds / 60)}
                    onChange={(e) =>
                      updatePomodoroSettings({ short_break_duration_seconds: Number(e.target.value) * 60 })
                    }
                    className="rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3 py-1.5"
                  >
                    {[3, 5, 10, 15].map((m) => (
                      <option key={m} value={m}>
                        {m} min
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">Phase completion chime</div>
                    <div className="text-[var(--text-secondary)]">Play calm synthesized bell when sprint finishes</div>
                  </div>
                  <Toggle
                    label="Phase sound"
                    checked={userSettings.pomodoro_settings.phase_end_sound_enabled}
                    onChange={(v) => updatePomodoroSettings({ phase_end_sound_enabled: v })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">Show floating timer overlay</div>
                  </div>
                  <Toggle
                    label="Floating timer"
                    checked={userSettings.floating_timer_enabled}
                    onChange={(v) => updateSettings({ floating_timer_enabled: v })}
                  />
                </div>
              </>
            )}

            {section === 'workflow' && (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">Default estimated duration</div>
                    <div className="text-[var(--text-secondary)]">Applied automatically to new tasks</div>
                  </div>
                  <select
                    value={userSettings.default_estimated_time}
                    onChange={(e) => updateSettings({ default_estimated_time: Number(e.target.value) })}
                    className="rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-3 py-1.5"
                  >
                    <option value={0}>None</option>
                    <option value={900}>15 minutes</option>
                    <option value={1800}>30 minutes</option>
                    <option value={2700}>45 minutes</option>
                    <option value={3600}>1 hour</option>
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">Daily workload threshold</div>
                    <div className="text-[var(--text-secondary)]">Warn when Today planned hours exceed target</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={16}
                      value={userSettings.work_threshold}
                      onChange={(e) => updateSettings({ work_threshold: Math.max(1, Number(e.target.value)) })}
                      className="w-16 rounded-lg border border-[var(--border-color)] bg-[var(--background)] px-2 py-1 text-center"
                    />
                    <Toggle
                      label="Enable work threshold"
                      checked={userSettings.enable_work_threshold}
                      onChange={(v) => updateSettings({ enable_work_threshold: v })}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">Move completed tasks to bottom</div>
                  </div>
                  <Toggle
                    label="Move completed tasks"
                    checked={!userSettings.move_task_on_complete_disabled}
                    onChange={(v) => updateSettings({ move_task_on_complete_disabled: !v })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-[var(--text-primary)]">Auto-fill actual time from estimate on complete</div>
                  </div>
                  <Toggle
                    label="Auto fill actual time"
                    checked={!userSettings.auto_fill_actual_time_disabled}
                    onChange={(v) => updateSettings({ auto_fill_actual_time_disabled: !v })}
                  />
                </div>
              </>
            )}

            {section === 'power' && (
              <div className="flex flex-col gap-4">
                {(
                  [
                    { key: 'analytics_enabled', title: 'Productivity Analytics', desc: 'Show 7-day charts & time-by-label breakdown' },
                    { key: 'daily_planning_enabled', title: 'Daily Planning & Shutdown', desc: 'Guided morning planning and evening reflection workflows' },
                    { key: 'pomodoro_enabled', title: 'Pomodoro Focus Timer', desc: 'Focus & break cycles with progress ring' },
                    { key: 'priority_enabled', title: 'Task Priorities (P1-P3)', desc: 'Priority flags inside task cards and detail modal' },
                    { key: 'templates_enabled', title: 'Task Templates', desc: 'Save reusable task & subtask templates in sidebar' },
                  ] as const
                ).map((item) => (
                  <div key={item.key} className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-[var(--text-primary)]">{item.title}</div>
                      <div className="text-[var(--text-secondary)]">{item.desc}</div>
                    </div>
                    <Toggle
                      label={item.title}
                      checked={Boolean(userSettings.power_feature_settings[item.key])}
                      onChange={(v) => updatePowerFeatures({ [item.key]: v })}
                    />
                  </div>
                ))}
              </div>
            )}

            {section === 'keyboard' && (
              <div className="flex flex-col gap-3">
                {Object.entries(userSettings.keyboard_shortcuts).map(([id, cfg]) => (
                  <div key={id} className="flex items-center justify-between py-1.5 border-b border-[var(--border-color)]/60">
                    <div>
                      <div className="font-medium text-[var(--text-primary)] capitalize">
                        {id.replace(/_/g, ' ')}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={cfg.accelerator}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateKeyboardShortcut(id, { accelerator: val });
                          if (window.niviiDesktop && (id === 'show_app' || id === 'quick_capture')) {
                            void window.niviiDesktop.setGlobalShortcuts({
                              showApp: id === 'show_app' ? val : userSettings.keyboard_shortcuts.show_app?.accelerator,
                              quickCapture:
                                id === 'quick_capture' ? val : userSettings.keyboard_shortcuts.quick_capture?.accelerator,
                            });
                          }
                        }}
                        className="w-44 rounded border border-[var(--border-color)] bg-[var(--background)] px-2 py-1 font-mono text-[11px]"
                      />
                      <Toggle
                        label={`Enable ${id}`}
                        checked={cfg.enabled}
                        onChange={(v) => updateKeyboardShortcut(id, { enabled: v })}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {section === 'desktop' && (
              <div className="flex flex-col gap-4">
                <div className="rounded-xl bg-[var(--message-background)] p-4 text-[var(--text-secondary)]">
                  {window.niviiDesktop
                    ? `Running inside Nivii Desktop (${window.niviiDesktop.platform}) with strict context isolation & global shortcuts.`
                    : 'Running in Web Browser mode. All tasks, Brain Dump lists, timeboxes, and settings are stored locally in your browser (localStorage) — export or import JSON anytime in Account & Data.'}
                </div>

                {window.niviiDesktop && (
                  <>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-[var(--text-primary)]">Float main window on top</div>
                      </div>
                      <Toggle
                        label="Always on top"
                        checked={alwaysOnTop}
                        onChange={async (v) => {
                          const next = await window.niviiDesktop!.setAlwaysOnTop(v);
                          setAlwaysOnTop(next);
                          updateSettings({ float_ellie_on_top: next });
                        }}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-[var(--text-primary)]">Launch Nivii on system startup</div>
                      </div>
                      <Toggle
                        label="Launch at login"
                        checked={launchAtLogin}
                        onChange={async (v) => {
                          const next = await window.niviiDesktop!.setLaunchAtLogin(v);
                          setLaunchAtLogin(next);
                        }}
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => void window.niviiDesktop?.openQuickCapture()}
                        className="px-3 py-1.5 rounded-lg border border-[var(--border-color)] hover:bg-[var(--option-hover-background-color)] font-medium"
                      >
                        Test Desktop Quick Capture Window
                      </button>
                      <button
                        type="button"
                        onClick={() => void window.niviiDesktop?.openFloatingTimer(false)}
                        className="px-3 py-1.5 rounded-lg border border-[var(--border-color)] hover:bg-[var(--option-hover-background-color)] font-medium"
                      >
                        Open Floating Timer Window
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {section === 'data' && (
              <div className="flex flex-col gap-4">
                <div className="rounded-xl border border-[var(--border-color)] bg-[var(--background)] p-3.5 text-[var(--text-secondary)] leading-relaxed">
                  <div className="font-semibold text-[var(--text-primary)] mb-1">
                    Local-First Storage (Offline & Private)
                  </div>
                  Your workspace data stays directly on this device inside your browser’s local storage. Export a JSON backup anytime to transfer to Windows Desktop, Mac, or Android.
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => void exportWorkspaceBackup()}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[var(--border-color)] hover:bg-[var(--option-hover-background-color)] font-medium"
                  >
                    <Download className="w-3.5 h-3.5" /> Export Data (JSON)
                  </button>

                  <button
                    type="button"
                    onClick={() => void importWorkspaceBackup()}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[var(--border-color)] hover:bg-[var(--option-hover-background-color)] font-medium"
                  >
                    <Upload className="w-3.5 h-3.5" /> Import Data (JSON)
                  </button>
                </div>

                <div className="border-t border-[var(--border-color)] pt-4 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoWorkspace();
                      toast.success('Sample workspace loaded');
                    }}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[var(--border-color)] hover:bg-[var(--option-hover-background-color)] font-medium"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Restore Sample Workspace
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      clearWorkspaceData();
                      toast.success('Workspace cleared to empty state');
                    }}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-red-400/50 text-red-500 hover:bg-red-500/10 font-medium"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear All Data
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
