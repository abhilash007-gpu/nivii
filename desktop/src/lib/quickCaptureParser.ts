import * as chrono from 'chrono-node';
import type { Label, TaskList } from '@/types/planner';
import { dateKeyFromDate } from './dateUtils';

export interface QuickCaptureParsedResult {
  rawText: string;
  taskDescription: string;
  labelId: string | null;
  listId: string | null;
  date: string | null;
  startIso: string | null;
  dateHasExplicitTime: boolean;
  dateText: string | null;
  durationSeconds: number | null;
  durationText: string | null;
}

const NUMBER_WORDS: Record<string, number> = {
  a: 1,
  an: 1,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  fifteen: 15,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fortyfive: 45,
  fifty: 50,
  sixty: 60,
  ninety: 90,
};

const MENTION_MARKUP_RE = /([@%])\s*\[([^\]]+)\]\(([^)]+)\)/g;

export function stripMentionMarkup(text: string): string {
  return text.replace(MENTION_MARKUP_RE, '$2');
}

export function formatQuickCaptureDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const rounded = Math.round(seconds);
  if (rounded < 60) return `${rounded}s`;
  const h = Math.floor(rounded / 3600);
  const m = Math.floor((rounded % 3600) / 60);
  const s = rounded % 60;
  if (s > 0) {
    return [h > 0 ? `${h}h` : null, m > 0 ? `${m}m` : null, `${s}s`].filter(Boolean).join(' ');
  }
  return `${h}:${String(m).padStart(2, '0')}`;
}

function parseUnitDurationText(expr: string): number {
  let normalized = expr
    .toLowerCase()
    .replace(/\b(?:a\s+)?quarter(?:\s+of)?\s+an?\s+hour\b/g, '0.25 hour')
    .replace(/\bhalf\s+an?\s+(hour|hr)\b/g, '0.5 hour')
    .replace(/\bhalf\s+an?\s+(minute|min)\b/g, '0.5 minute')
    .replace(/\b([a-z0-9.]+)\s+and\s+a\s+half\s+(hours?|hrs?|hr|h)\b/g, (_, num, u) => {
      const n = Number.isNaN(Number(num)) ? (NUMBER_WORDS[num] ?? 1) : Number(num);
      return `${n + 0.5} ${u}`;
    });

  for (const [word, val] of Object.entries(NUMBER_WORDS)) {
    normalized = normalized.replace(new RegExp(`\\b${word}\\b`, 'g'), String(val));
  }

  let totalSeconds = 0;
  const hourMatches = normalized.matchAll(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|hr|h)(?![a-z])/g);
  for (const m of hourMatches) {
    totalSeconds += Math.round(Number.parseFloat(m[1]) * 3600);
  }
  const minMatches = normalized.matchAll(/(\d+(?:\.\d+)?)\s*(?:minutes?|mins?|min|m)(?![a-z])/g);
  for (const m of minMatches) {
    totalSeconds += Math.round(Number.parseFloat(m[1]) * 60);
  }
  const secMatches = normalized.matchAll(/(\d+(?:\.\d+)?)\s*(?:seconds?|secs?|sec|s)(?![a-z])/g);
  for (const m of secMatches) {
    totalSeconds += Math.round(Number.parseFloat(m[1]));
  }
  return totalSeconds;
}

export function findQuickCaptureDuration(
  input: string
): { index: number; text: string; duration: number } | null {
  if (!input || typeof input !== 'string') return null;

  const candidates: Array<{ index: number; text: string; duration: number; priority: number }> = [];

  // Priority 3: =1:30
  for (const m of input.matchAll(/=(\d+):(\d{2})(?![\dA-Za-z])(?!\s*(?:a\.?m\.?|p\.?m\.?)(?=\s|$|[,.;!?)}\]]))/gi)) {
    const h = Number.parseInt(m[1], 10);
    const mins = Number.parseInt(m[2], 10);
    const secs = h * 3600 + mins * 60;
    if (mins <= 59 && secs > 0) {
      candidates.push({ index: m.index ?? 0, text: m[0], duration: secs, priority: 3 });
    }
  }

  // Priority 3: =45m / =1.5h / =1h30m
  for (const m of input.matchAll(/=(\d+(?:\.\d+)?\s*(?:hours?|hrs?|hr|h|minutes?|mins?|min|m)(?:\s*\d+(?:\.\d+)?\s*(?:minutes?|mins?|min|m))?)(?=\s|$|[,.;!?)}\]])/gi)) {
    const secs = parseUnitDurationText(m[1]);
    if (secs > 0) {
      candidates.push({ index: m.index ?? 0, text: m[0], duration: secs, priority: 3 });
    }
  }

  // Priority 3: =30 (plain minutes)
  for (const m of input.matchAll(/=(\d+(?:\.\d+)?)(?!\.\d)(?=\s|$|[,.;!?)}\]])/g)) {
    const secs = Math.round(Number.parseFloat(m[1]) * 60);
    if (secs > 0) {
      candidates.push({ index: m.index ?? 0, text: m[0], duration: secs, priority: 3 });
    }
  }

  // Priority 2: "for 30 minutes", "for half an hour", "for 1h 15m"
  for (const m of input.matchAll(/\bfor\s+((?:(?:a\s+)?quarter(?:\s+of)?\s+an?\s+hour|half\s+an?\s+(?:hour|hr|minute|min)|(?:\d+(?:\.\d+)?|a|an|one|two|three|four|five|six|seven|eight|nine|ten|fifteen|twenty|thirty|forty|fifty|sixty|ninety)\s*(?:and\s+a\s+half\s+)?(?:hours?|hrs?|hr|h|minutes?|mins?|min|m))(?:\s*(?:,|and)?\s*(?:\d+(?:\.\d+)?\s*(?:minutes?|mins?|min|m)))*)/gi)) {
    const secs = parseUnitDurationText(m[1]);
    if (secs > 0) {
      candidates.push({ index: m.index ?? 0, text: m[0].trim(), duration: secs, priority: 2 });
    }
  }

  // Priority 1: trailing standalone duration e.g. "30m" / "1h" / "25 mins"
  const standaloneRe = /(?:^|\s)((?:\d+(?:\.\d+)?)\s*(?:hours?|hrs?|hr|h|minutes?|mins?|min|m)(?:\s+\d+(?:\.\d+)?\s*(?:minutes?|mins?|min|m))?|\bhalf\s+an?\s+hour\b)(?=\s*$|\s*[,.;!?)}\]])/gi;
  for (const m of input.matchAll(standaloneRe)) {
    const full = m[0];
    const token = m[1].trim();
    const tokenStart = (m.index ?? 0) + full.indexOf(token);
    const beforeWords = input.slice(0, tokenStart).trim().toLowerCase().split(/\s+/);
    const lastWord = beforeWords[beforeWords.length - 1] ?? '';
    if (['in', 'within', 'every', 'past', 'last', 'next', 'after', 'before'].includes(lastWord)) {
      continue;
    }
    const secs = parseUnitDurationText(token);
    if (secs > 0) {
      candidates.push({ index: tokenStart, text: token, duration: secs, priority: 1 });
    }
  }

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a.priority - b.priority || a.index - b.index || a.text.length - b.text.length);
  const best = candidates[candidates.length - 1];
  return { index: best.index, text: best.text, duration: best.duration };
}

export function findQuickCaptureDate(
  input: string,
  referenceDate: Date = new Date()
): { date: Date; hasExplicitTime: boolean; text: string; index: number } | null {
  if (!input || typeof input !== 'string') return null;

  // Mask explicit durations like =1:30 so chrono doesn't mistake them for 1:30am
  const dur = findQuickCaptureDuration(input);
  const masked = dur
    ? `${input.slice(0, dur.index)}${' '.repeat(dur.text.length)}${input.slice(dur.index + dur.text.length)}`
    : input;

  // Mask semver / decimal numbers like 1.2.3 or #tags/@lists
  const sanitized = masked.replace(/\bv?\d+\.\d+\.\d+\b/gi, (m) => ' '.repeat(m.length));

  const results = chrono.parse(sanitized, referenceDate, { forwardDate: true });
  if (results.length === 0) return null;

  const match = results[results.length - 1];
  const parsedDate = match.start.date();
  if (!parsedDate || Number.isNaN(parsedDate.getTime())) return null;

  const hasExplicitTime =
    match.start.isCertain('hour') ||
    match.start.isCertain('minute') ||
    /\b(?:morning|afternoon|evening|night|noon|midnight|eod|tonight)\b/i.test(match.text);

  if (!hasExplicitTime) {
    parsedDate.setHours(0, 0, 0, 0);
  } else if (/\beod\b/i.test(match.text) && !match.start.isCertain('hour')) {
    parsedDate.setHours(21, 0, 0, 0);
  }

  // Pull leading connector ("on tomorrow", "at 3pm", "due Friday") into span if present
  const before = input.slice(0, match.index);
  const connectorMatch = before.match(/(?:^|\s)((?:due(?:\s+(?:on|at|by))?|on|at|by)\s+)$/i);
  const fullIndex = connectorMatch ? match.index - connectorMatch[1].length : match.index;
  const fullText = connectorMatch ? `${connectorMatch[1]}${match.text}` : match.text;

  return {
    date: parsedDate,
    hasExplicitTime,
    text: fullText,
    index: fullIndex,
  };
}

export function parseQuickCaptureInput(
  rawInput: string,
  labels: Record<string, Label>,
  lists: Record<string, TaskList>,
  referenceDate: Date = new Date()
): QuickCaptureParsedResult {
  let working = rawInput;
  let labelId: string | null = null;
  let listId: string | null = null;

  const labelList = Object.values(labels);
  const listList = Object.values(lists);

  // 1. Parse #label tokens (both markup and plain #name)
  working = working.replace(/#([A-Za-z0-9_-]+)/g, (full, tag: string) => {
    if (!labelId) {
      const found = labelList.find((l) => l.name.toLowerCase() === tag.toLowerCase());
      if (found) {
        labelId = found.id;
        return '';
      }
    }
    return full;
  });

  // 2. Parse @list tokens
  working = working.replace(/@([A-Za-z0-9_-]+)/g, (full, listName: string) => {
    if (!listId) {
      if (listName.toLowerCase() === 'brain_dump' || listName.toLowerCase() === 'braindump') {
        listId = 'brain_dump';
        return '';
      }
      const found = listList.find(
        (l) => l.title.toLowerCase().replace(/\s+/g, '') === listName.toLowerCase().replace(/\s+/g, '')
      );
      if (found) {
        listId = found.id;
        return '';
      }
    }
    return full;
  });

  // Also check explicit mention markup if provided
  working = working.replace(/@\[([^\]]+)\]\(([^)]+)\)/g, (_full, _disp, id) => {
    if (!labelId && labels[id]) labelId = id;
    return '';
  });
  working = working.replace(/%\[([^\]]+)\]\(([^)]+)\)/g, (_full, _disp, id) => {
    if (!listId && (id === 'brain_dump' || lists[id])) listId = id;
    return '';
  });

  // 3. Parse duration
  const dur = findQuickCaptureDuration(working);
  if (dur) {
    working = `${working.slice(0, dur.index)} ${working.slice(dur.index + dur.text.length)}`;
  }

  // 4. Parse natural date/time
  const dateMatch = findQuickCaptureDate(working, referenceDate);
  let dateKey: string | null = null;
  let startIso: string | null = null;
  if (dateMatch) {
    dateKey = dateKeyFromDate(dateMatch.date);
    if (dateMatch.hasExplicitTime) {
      startIso = dateMatch.date.toISOString();
    }
    working = `${working.slice(0, dateMatch.index)} ${working.slice(dateMatch.index + dateMatch.text.length)}`;
  }

  const taskDescription = working.replace(/\s{2,}/g, ' ').trim();

  return {
    rawText: rawInput,
    taskDescription,
    labelId,
    listId: dateKey ? null : listId,
    date: dateKey,
    startIso,
    dateHasExplicitTime: Boolean(dateMatch?.hasExplicitTime),
    dateText: dateMatch?.text ?? null,
    durationSeconds: dur?.duration ?? null,
    durationText: dur ? formatQuickCaptureDuration(dur.duration) : null,
  };
}
