import { describe, expect, it } from 'vitest';
import {
  findQuickCaptureDate,
  findQuickCaptureDuration,
  formatQuickCaptureDuration,
  parseQuickCaptureInput,
} from '@/lib/quickCaptureParser';
import type { Label, TaskList } from '@/types/planner';

const LABELS: Record<string, Label> = {
  l1: { id: 'l1', name: 'Work', color: '#5B5CE2', created_at: '2026-01-01T00:00:00Z' },
  l2: { id: 'l2', name: 'Health', color: '#2AA876', created_at: '2026-01-01T00:00:00Z' },
};

const LISTS: Record<string, TaskList> = {
  list1: { id: 'list1', title: 'Backlog', icon: '📌', created_at: '2026-01-01T00:00:00Z' },
};

describe('quickCaptureParser', () => {
  it('parses duration tokens accurately without mistaking =1:30 for 1:30am', () => {
    const d1 = findQuickCaptureDuration('Write design doc =1:30');
    expect(d1?.duration).toBe(5400);

    const d2 = findQuickCaptureDuration('Quick triage =45m');
    expect(d2?.duration).toBe(2700);

    const d3 = findQuickCaptureDuration('Read paper for half an hour');
    expect(d3?.duration).toBe(1800);

    const dateMatch = findQuickCaptureDate('Write design doc =1:30', new Date('2026-06-10T09:00:00'));
    expect(dateMatch).toBeNull();
  });

  it('extracts #label, @list, natural date/time, and clean title', () => {
    const ref = new Date('2026-06-10T09:00:00');
    const parsed = parseQuickCaptureInput('Ship roadmap draft #Work tomorrow at 2pm =45m', LABELS, LISTS, ref);
    expect(parsed.taskDescription).toBe('Ship roadmap draft');
    expect(parsed.labelId).toBe('l1');
    expect(parsed.date).toBe('2026-06-11');
    expect(parsed.dateHasExplicitTime).toBe(true);
    expect(parsed.durationSeconds).toBe(2700);
    expect(parsed.durationText).toBe('0:45');
  });

  it('routes dateless tasks with @list to the matched list', () => {
    const parsed = parseQuickCaptureInput('Clean attic #Health @Backlog =30', LABELS, LISTS);
    expect(parsed.taskDescription).toBe('Clean attic');
    expect(parsed.labelId).toBe('l2');
    expect(parsed.listId).toBe('list1');
    expect(parsed.date).toBeNull();
    expect(parsed.durationSeconds).toBe(1800);
  });

  it('formats durations compactly', () => {
    expect(formatQuickCaptureDuration(2700)).toBe('0:45');
    expect(formatQuickCaptureDuration(5400)).toBe('1:30');
    expect(formatQuickCaptureDuration(45)).toBe('45s');
  });
});
