export interface SafeRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const ALLOWED_EXTERNAL_PROTOCOLS = new Set(['https:', 'http:']);
const ALLOWED_DEEP_LINK_ACTIONS = new Set(['show', 'quick-capture', 'today', 'calendar', 'timer', 'settings']);
const VALID_ACCELERATOR_RE =
  /^(?:(?:CommandOrControl|CmdOrCtrl|Command|Cmd|Control|Ctrl|Alt|Option|Shift|Super)\+)*(?:[A-Z0-9]|F(?:[1-9]|1[0-9]|2[0-4])|Space|Tab|Enter|Escape|Backspace|Delete|Up|Down|Left|Right|,|\.|\/|;|'|-|=|\[|\]|\\|`)$/i;

export function isTrustedRendererOrigin(
  rawUrl: string | undefined | null,
  devServerOrigin = 'http://127.0.0.1:5173',
  allowedFilePath?: string
): boolean {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'file:') {
      if (!allowedFilePath) return parsed.pathname.toLowerCase().endsWith('/dist/index.html');
      const normalizedReq = decodeURIComponent(parsed.pathname).replace(/^\/([A-Za-z]:)/, '$1').replace(/\\/g, '/').toLowerCase();
      const normalizedAllowed = allowedFilePath.replace(/\\/g, '/').toLowerCase();
      return normalizedReq === normalizedAllowed;
    }
    return parsed.origin === devServerOrigin || parsed.origin === 'http://localhost:5173';
  } catch {
    return false;
  }
}

export function isSafeExternalUrl(rawUrl: unknown): rawUrl is string {
  if (typeof rawUrl !== 'string' || rawUrl.length === 0 || rawUrl.length > 2048) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (!ALLOWED_EXTERNAL_PROTOCOLS.has(parsed.protocol)) return false;
    if (!parsed.hostname) return false;
    return true;
  } catch {
    return false;
  }
}

export function parseSafeDeepLink(rawUrl: unknown): { action: string } | null {
  if (typeof rawUrl !== 'string' || rawUrl.length > 256) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'nivii:') return null;
    const candidate = (parsed.hostname || parsed.pathname.replace(/^\/+/, '')).toLowerCase();
    if (!ALLOWED_DEEP_LINK_ACTIONS.has(candidate)) return null;
    return { action: candidate };
  } catch {
    return null;
  }
}

export function isValidAccelerator(accelerator: unknown): accelerator is string {
  if (typeof accelerator !== 'string') return false;
  const trimmed = accelerator.trim();
  if (!trimmed || trimmed.length > 64) return false;
  return VALID_ACCELERATOR_RE.test(trimmed);
}

export function clampWindowBounds(
  requested: Partial<SafeRect>,
  workArea: SafeRect,
  constraints: { minWidth: number; maxWidth: number; minHeight: number; maxHeight: number }
): SafeRect {
  const width = Math.round(
    Math.min(constraints.maxWidth, Math.max(constraints.minWidth, Number(requested.width) || constraints.minWidth))
  );
  const height = Math.round(
    Math.min(constraints.maxHeight, Math.max(constraints.minHeight, Number(requested.height) || constraints.minHeight))
  );
  const minX = workArea.x;
  const maxX = Math.max(workArea.x, workArea.x + workArea.width - width);
  const minY = workArea.y;
  const maxY = Math.max(workArea.y, workArea.y + workArea.height - height);
  const rawX = Number.isFinite(requested.x) ? Number(requested.x) : workArea.x + Math.round((workArea.width - width) / 2);
  const rawY = Number.isFinite(requested.y) ? Number(requested.y) : workArea.y + Math.round((workArea.height - height) / 3);
  return {
    x: Math.round(Math.min(maxX, Math.max(minX, rawX))),
    y: Math.round(Math.min(maxY, Math.max(minY, rawY))),
    width,
    height,
  };
}
