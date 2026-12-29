import { useMemo } from 'react';
import { BarChart3, CheckCircle2, Clock, Flame, X } from 'lucide-react';
import {
  addDaysToDateKey,
  dateKeyFromDate,
  formatDurationShort,
  formatDayHeading,
  todayDateKey,
} from '@/lib/dateUtils';
import { usePlannerStore } from '@/store/plannerStore';

export function AnalyticsModal() {
  const activeModal = usePlannerStore((s) => s.ui.activeModal);
  const setActiveModal = usePlannerStore((s) => s.setActiveModal);
  const tasks = usePlannerStore((s) => s.tasks);
  const labels = usePlannerStore((s) => s.labels);

  const today = todayDateKey();

  const stats = useMemo(() => {
    const all = Object.values(tasks);
    const completed = all.filter((t) => t.complete);
    const totalEstimated = all.reduce((a, t) => a + (t.estimated_time || 0), 0);
    const totalActual = all.reduce((a, t) => a + (t.actual_time || 0), 0);
    const last7Keys = Array.from({ length: 7 }, (_, i) => addDaysToDateKey(today, i - 6));

    const dailyBars = last7Keys.map((dateKey) => {
      const doneOnDay = completed.filter(
        (t) => (t.completed_at && dateKeyFromDate(t.completed_at) === dateKey) || t.date === dateKey
      );
      const mins = Math.round(
        doneOnDay.reduce((a, t) => a + (t.actual_time || t.estimated_time || 0), 0) / 60
      );
      return {
        dateKey,
        label: formatDayHeading(dateKey).weekday,
        count: doneOnDay.length,
        mins,
      };
    });

    const maxBarCount = Math.max(1, ...dailyBars.map((b) => b.count));

    const byLabel: Record<string, { name: string; color: string; seconds: number; count: number }> = {};
    for (const t of all) {
      const key = t.label && labels[t.label] ? t.label : 'unlabeled';
      if (!byLabel[key]) {
        byLabel[key] =
          key === 'unlabeled'
            ? { name: 'Unlabeled', color: '#8E8E93', seconds: 0, count: 0 }
            : { name: labels[key].name, color: labels[key].color, seconds: 0, count: 0 };
      }
      byLabel[key].count += 1;
      byLabel[key].seconds += t.actual_time || t.estimated_time || 0;
    }

    const labelBreakdown = Object.values(byLabel).sort((a, b) => b.seconds - a.seconds);
    const maxLabelSecs = Math.max(1, ...labelBreakdown.map((l) => l.seconds));

    return {
      totalTasks: all.length,
      completedCount: completed.length,
      completionRate: all.length ? Math.round((completed.length / all.length) * 100) : 0,
      totalEstimated,
      totalActual,
      dailyBars,
      maxBarCount,
      labelBreakdown,
      maxLabelSecs,
    };
  }, [tasks, labels, today]);

  if (activeModal !== 'analytics') return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={() => setActiveModal(null)}
      data-testid="analytics-modal"
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] rounded-2xl border border-[var(--border-color)] bg-[var(--modal-background-color)] shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[var(--border-color)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[var(--primary-color)]" />
            <h2 className="text-base font-semibold text-[var(--text-primary)]">Productivity Analytics</h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="p-1 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex flex-col gap-6">
          {/* KPI Strip */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-[var(--message-background)] p-4">
              <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span>Tasks Done</span>
              </div>
              <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                {stats.completedCount}{' '}
                <span className="text-xs font-medium text-[var(--text-faint)]">/ {stats.totalTasks}</span>
              </div>
            </div>

            <div className="rounded-xl bg-[var(--message-background)] p-4">
              <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                <Clock className="w-3.5 h-3.5 text-[var(--primary-color)]" />
                <span>Focus Logged</span>
              </div>
              <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                {formatDurationShort(stats.totalActual || stats.totalEstimated) || '0m'}
              </div>
            </div>

            <div className="rounded-xl bg-[var(--message-background)] p-4">
              <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                <span>Completion Rate</span>
              </div>
              <div className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                {stats.completionRate}%
              </div>
            </div>
          </div>

          {/* 7-Day Completed Bar Chart */}
          <div className="rounded-xl border border-[var(--border-color)] p-4">
            <div className="text-xs font-semibold text-[var(--text-primary)] mb-4">
              Completed Tasks — Last 7 Days
            </div>
            <div className="h-36 flex items-end justify-between gap-2 pt-2">
              {stats.dailyBars.map((bar) => {
                const heightPct = Math.max(6, Math.round((bar.count / stats.maxBarCount) * 100));
                return (
                  <div key={bar.dateKey} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                      {bar.count}
                    </span>
                    <div
                      className="w-full max-w-[36px] rounded-t-lg transition-all"
                      style={{
                        height: `${heightPct}%`,
                        backgroundColor:
                          bar.dateKey === today ? 'var(--primary-color)' : 'color-mix(in srgb, var(--primary-color) 45%, transparent)',
                      }}
                    />
                    <span className="text-[11px] text-[var(--text-faint)]">{bar.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Time by Label */}
          <div className="rounded-xl border border-[var(--border-color)] p-4 flex flex-col gap-3">
            <div className="text-xs font-semibold text-[var(--text-primary)]">
              Planned &amp; Focus Time by Label
            </div>
            {stats.labelBreakdown.map((item) => (
              <div key={item.name} className="flex flex-col gap-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.name} ({item.count})
                  </span>
                  <span className="text-[var(--text-secondary)] tabular-nums">
                    {formatDurationShort(item.seconds) || '0m'}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[var(--message-background)] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.round((item.seconds / stats.maxLabelSecs) * 100)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
