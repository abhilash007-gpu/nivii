export function dateKeyFromDate(date: Date | string): string {
  const d = typeof date === 'string' ? (date.length === 10 ? dateFromDateKey(date) : new Date(date)) : date;
  if (Number.isNaN(d.getTime())) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function dateFromDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map((n) => Number.parseInt(n, 10));
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) {
    return new Date();
  }
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

export function addDaysToDateKey(dateKey: string, delta: number): string {
  const d = dateFromDateKey(dateKey);
  d.setDate(d.getDate() + delta);
  return dateKeyFromDate(d);
}

export function todayDateKey(): string {
  return dateKeyFromDate(new Date());
}

export function formatDayHeading(dateKey: string): {
  weekday: string;
  monthDay: string;
  full: string;
  isToday: boolean;
  isTomorrow: boolean;
  isYesterday: boolean;
} {
  const d = dateFromDateKey(dateKey);
  const today = todayDateKey();
  const tomorrow = addDaysToDateKey(today, 1);
  const yesterday = addDaysToDateKey(today, -1);

  const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
  const monthDay = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const full = d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  return {
    weekday,
    monthDay,
    full,
    isToday: dateKey === today,
    isTomorrow: dateKey === tomorrow,
    isYesterday: dateKey === yesterday,
  };
}

export function formatDurationShort(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  const totalMins = Math.round(seconds / 60);
  if (totalMins < 60) {
    return `${totalMins}m`;
  }
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function formatDurationColon(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const rounded = Math.max(0, Math.floor(seconds));
  const h = Math.floor(rounded / 3600);
  const m = Math.floor((rounded % 3600) / 60);
  const s = rounded % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatEstimateBadge(seconds: number, showZero = false): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return showZero ? '0:00' : '';
  const mins = Math.round(seconds / 60);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}:${String(m).padStart(2, '0')}`;
}

export function formatTimeOfDay(isoOrDate: string | Date, timeFormat: '12_hour' | '24_hour' = '12_hour'): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return '';
  const h = d.getHours();
  const m = d.getMinutes();
  if (timeFormat === '24_hour') {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  const suffix = h >= 12 ? 'pm' : 'am';
  const h12 = h % 12 || 12;
  return m === 0 ? `${h12}${suffix}` : `${h12}:${String(m).padStart(2, '0')}${suffix}`;
}

export function formatHourLabel(hour: number, timeFormat: '12_hour' | '24_hour' = '12_hour'): string {
  if (timeFormat === '24_hour') {
    return `${String(hour).padStart(2, '0')}:00`;
  }
  if (hour === 0) return '12 AM';
  if (hour < 12) return `${hour} AM`;
  if (hour === 12) return '12 PM';
  return `${hour - 12} PM`;
}

export function parseDurationInput(raw: string): number | null {
  const input = raw.trim().toLowerCase();
  if (!input) return 0;

  // HH:MM format e.g. 1:30 or 0:45
  const colonMatch = input.match(/^(\d+):(\d{1,2})$/);
  if (colonMatch) {
    const h = Number.parseInt(colonMatch[1], 10);
    const m = Number.parseInt(colonMatch[2], 10);
    if (m <= 59) return h * 3600 + m * 60;
  }

  // Compound/unit formats e.g. 1h 30m, 45m, 1.5h, 90
  let totalSeconds = 0;
  let matched = false;
  const hMatch = input.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours)/);
  if (hMatch) {
    totalSeconds += Math.round(Number.parseFloat(hMatch[1]) * 3600);
    matched = true;
  }
  const mMatch = input.match(/(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes)/);
  if (mMatch) {
    totalSeconds += Math.round(Number.parseFloat(mMatch[1]) * 60);
    matched = true;
  }
  if (matched) return totalSeconds;

  if (/^\d+(?:\.\d+)?$/.test(input)) {
    return Math.round(Number.parseFloat(input) * 60);
  }
  return null;
}

export function calculateDaysToDueDateText(dueDateKey: string): string {
  const today = dateFromDateKey(todayDateKey());
  const due = dateFromDateKey(dueDateKey);
  const diffDays = Math.round((due.getTime() - today.getTime()) / 86400000);
  if (diffDays < -1) return `${Math.abs(diffDays)} days overdue`;
  if (diffDays === -1) return '1 day overdue';
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  if (diffDays <= 6) return `Due in ${diffDays}d`;
  return due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getIndicatorColorForDueDate(dueDateKey: string): string {
  const today = dateFromDateKey(todayDateKey());
  const due = dateFromDateKey(dueDateKey);
  const diffDays = Math.round((due.getTime() - today.getTime()) / 86400000);
  if (diffDays < 0) return '#ef4444';
  if (diffDays === 0) return '#f97316';
  if (diffDays <= 2) return '#eab308';
  return '#8e8e93';
}

export function getVisibleDatesFromStart(
  anchorDateKey: string,
  count: number,
  showWeekends = true
): string[] {
  const dates: string[] = [];
  let cursor = anchorDateKey;
  let guard = 0;
  while (dates.length < count && guard < 30) {
    guard++;
    const day = dateFromDateKey(cursor).getDay();
    if (showWeekends || (day !== 0 && day !== 6)) {
      dates.push(cursor);
    }
    cursor = addDaysToDateKey(cursor, 1);
  }
  return dates;
}

export function getWeekDates(anchorDateKey: string, firstDayOfWeek: 0 | 1, showWeekends = true): string[] {
  const anchor = dateFromDateKey(anchorDateKey);
  const day = anchor.getDay();
  const diff = (day - firstDayOfWeek + 7) % 7;
  const startKey = addDaysToDateKey(anchorDateKey, -diff);
  const all = Array.from({ length: 7 }, (_, i) => addDaysToDateKey(startKey, i));
  return showWeekends ? all : all.filter((k) => {
    const d = dateFromDateKey(k).getDay();
    return d !== 0 && d !== 6;
  });
}

export function getMonthGridDates(anchorDateKey: string, firstDayOfWeek: 0 | 1): string[] {
  const anchor = dateFromDateKey(anchorDateKey);
  const firstOfMonth = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const diff = (firstOfMonth.getDay() - firstDayOfWeek + 7) % 7;
  const gridStart = new Date(firstOfMonth);
  gridStart.setDate(firstOfMonth.getDate() - diff);
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    return dateKeyFromDate(d);
  });
}

export function buildScheduledIso(dateKey: string, minutesFromMidnight: number): string {
  const d = dateFromDateKey(dateKey);
  const clamped = Math.max(0, Math.min(23 * 60 + 55, minutesFromMidnight));
  d.setHours(Math.floor(clamped / 60), clamped % 60, 0, 0);
  return d.toISOString();
}

export function getMinutesFromMidnight(iso: string): number {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 9 * 60;
  return d.getHours() * 60 + d.getMinutes();
}
