import { describe, expect, it } from 'vitest';
import { parseAndSanitizeBackup } from '@/lib/backupSchema';

describe('backupSchema sanitization', () => {
  it('ignores prototype pollution keys and clamps invalid values', () => {
    const maliciousJson = `{
      "__proto__": { "polluted": true },
      "tasks": {
        "__proto__": { "id": "bad" },
        "t1": {
          "id": "t1",
          "description": "Legit task",
          "estimated_time": -999,
          "priority": "99",
          "date": "not-a-date",
          "subtasks": [{"id": "s1", "description": "Sub", "complete": true}]
        }
      },
      "labels": {
        "l1": { "id": "l1", "name": "Work", "color": "javascript:alert(1)" }
      },
      "order": {
        "brain_dump": { "id": "brain_dump", "list": true, "order": ["t1", "missing_id"] }
      }
    }`;

    const res = parseAndSanitizeBackup(maliciousJson);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
    expect(res.state.tasks['t1'].estimated_time).toBe(0);
    expect(res.state.tasks['t1'].priority).toBeNull();
    expect(res.state.tasks['t1'].date).toBeNull();
    expect(res.state.labels['l1'].color).toBe('#5B5CE2');
    expect(res.state.order['brain_dump'].order).toEqual(['t1']);
  });

  it('rejects non-object JSON or syntax errors cleanly', () => {
    expect(parseAndSanitizeBackup('[]').ok).toBe(false);
    expect(parseAndSanitizeBackup('{broken').ok).toBe(false);
  });
});
