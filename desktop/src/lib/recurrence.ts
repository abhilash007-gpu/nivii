import { rrulestr, RRule } from 'rrule';
import type { RecurringTask, Task } from '@/types/planner';
import { dateFromDateKey, dateKeyFromDate } from './dateUtils';

export interface RecurrencePreset {
  id: string;
  label: string;
  rrule: string;
}

export function buildPresetsForDate(dateKey: string): RecurrencePreset[] {
  const d = dateFromDateKey(dateKey);
  const dayNames = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'] as const;
  const fullDayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const weekday = dayNames[d.getDay()];
  const fullDay = fullDayNames[d.getDay()];
  const monthDay = d.getDate();

  return [
    { id: 'daily', label: 'Every day', rrule: 'FREQ=DAILY;INTERVAL=1' },
    { id: 'weekdays', label: 'Every weekday (Mon-Fri)', rrule: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR' },
    { id: 'weekly', label: `Weekly on ${fullDay}`, rrule: `FREQ=WEEKLY;INTERVAL=1;BYDAY=${weekday}` },
    { id: 'biweekly', label: `Every 2 weeks on ${fullDay}`, rrule: `FREQ=WEEKLY;INTERVAL=2;BYDAY=${weekday}` },
    { id: 'monthly', label: `Monthly on day ${monthDay}`, rrule: `FREQ=MONTHLY;INTERVAL=1;BYMONTHDAY=${monthDay}` },
    { id: 'yearly', label: 'Every year', rrule: 'FREQ=YEARLY;INTERVAL=1' },
  ];
}

export function describeRRule(rruleStr: string): string {
  try {
    const clean = rruleStr.replace(/^RRULE:/i, '');
    const rule = rrulestr(`RRULE:${clean}`);
    const text = rule.toText();
    return text.charAt(0).toUpperCase() + text.slice(1);
  } catch {
    return 'Custom repeat';
  }
}

export function buildRRuleString(options: {
  freq: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  interval: number;
  byweekday?: number[]; // 0 = MO .. 6 = SU (rrule convention)
  bymonthday?: number;
}): string {
  const freqMap = {
    DAILY: RRule.DAILY,
    WEEKLY: RRule.WEEKLY,
    MONTHLY: RRule.MONTHLY,
    YEARLY: RRule.YEARLY,
  };
  const rule = new RRule({
    freq: freqMap[options.freq],
    interval: Math.max(1, options.interval || 1),
    ...(options.freq === 'WEEKLY' && options.byweekday && options.byweekday.length > 0
      ? { byweekday: options.byweekday }
      : {}),
    ...(options.freq === 'MONTHLY' && options.bymonthday ? { bymonthday: options.bymonthday } : {}),
  });
  return rule.toString().replace(/^RRULE:/, '');
}

export function doesRRuleMatchDate(rruleStr: string, createdAtIso: string, targetDateKey: string): boolean {
  try {
    const startDate = dateFromDateKey(dateKeyFromDate(createdAtIso));
    const targetStart = dateFromDateKey(targetDateKey);
    if (targetStart.getTime() < startDate.getTime()) return false;

    const clean = rruleStr.replace(/^RRULE:/i, '');
    const rule = rrulestr(`DTSTART:${startDate.toISOString().replace(/[-:]/g, '').slice(0, 15)}Z\nRRULE:${clean}`);
    const targetUtcStart = new Date(
      Date.UTC(targetStart.getFullYear(), targetStart.getMonth(), targetStart.getDate(), 0, 0, 0)
    );
    const targetUtcEnd = new Date(
      Date.UTC(targetStart.getFullYear(), targetStart.getMonth(), targetStart.getDate(), 23, 59, 59)
    );
    const hits = rule.between(targetUtcStart, targetUtcEnd, true);
    return hits.length > 0;
  } catch {
    return false;
  }
}

export function parseVirtualRecurringTaskId(
  virtualTaskId: string
): { recurringId: string; dateKey: string } | null {
  if (!virtualTaskId.startsWith('rec_')) return null;
  const parts = virtualTaskId.split('_');
  if (parts.length < 3) return null;
  const dateKey = parts[parts.length - 1];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return null;
  const recurringId = parts.slice(1, -1).join('_');
  if (!recurringId) return null;
  return { recurringId, dateKey };
}

export function createVirtualRecurringTask(rec: RecurringTask, dateKey: string): Task {
  let startIso: string | null = null;
  if (rec.task_template.start_time) {
    const [hh, mm] = rec.task_template.start_time.split(':').map(Number);
    if (Number.isFinite(hh) && Number.isFinite(mm)) {
      const d = dateFromDateKey(dateKey);
      d.setHours(hh, mm, 0, 0);
      startIso = d.toISOString();
    }
  }
  return {
    id: `rec_${rec.id}_${dateKey}`,
    description: rec.task_template.description,
    notes: rec.task_template.notes ?? '',
    date: dateKey,
    start: startIso,
    estimated_time: rec.task_template.estimated_time ?? 1800,
    actual_time: 0,
    complete: false,
    completed_at: null,
    created_at: rec.created_at,
    due_date: null,
    label: rec.task_template.label ?? null,
    listId: null,
    priority: rec.task_template.priority ?? null,
    subtasks: (rec.task_template.subtasks ?? []).map((s, idx) => ({
      id: `vsub_${rec.id}_${idx}`,
      description: s.description,
      complete: false,
    })),
    recurring_task_id: rec.id,
    occurrence_date: dateKey,
  };
}
