import { describe, expect, it } from 'vitest';
import {
  clampWindowBounds,
  isSafeExternalUrl,
  isTrustedRendererOrigin,
  isValidAccelerator,
  parseSafeDeepLink,
} from './security';

describe('electron security guards', () => {
  it('accepts only our dist/index.html or local Vite dev origins for IPC senders', () => {
    expect(isTrustedRendererOrigin('file:///C:/app/dist/index.html')).toBe(true);
    expect(isTrustedRendererOrigin('file:///C:/Users/evil/Desktop/payload.html')).toBe(false);
    expect(isTrustedRendererOrigin('http://127.0.0.1:5173/#/quick-capture')).toBe(true);
    expect(isTrustedRendererOrigin('https://evil.example.com/phish.html')).toBe(false);
    expect(isTrustedRendererOrigin('http://192.168.1.50:5173')).toBe(false);
    expect(isTrustedRendererOrigin('')).toBe(false);
  });

  it('blocks unsafe external URL protocols', () => {
    expect(isSafeExternalUrl('https://nivii.app/docs')).toBe(true);
    expect(isSafeExternalUrl('http://example.com')).toBe(true);
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeExternalUrl('file:///C:/Windows/System32/calc.exe')).toBe(false);
    expect(isSafeExternalUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeExternalUrl('ms-msdt:/id PCWDiagnostic')).toBe(false);
  });

  it('validates nivii:// deep link actions against allowlist', () => {
    expect(parseSafeDeepLink('nivii://quick-capture')).toEqual({ action: 'quick-capture' });
    expect(parseSafeDeepLink('nivii://today')).toEqual({ action: 'today' });
    expect(parseSafeDeepLink('nivii://arbitrary-command?exec=1')).toBeNull();
    expect(parseSafeDeepLink('https://example.com/today')).toBeNull();
  });

  it('validates global shortcut accelerators', () => {
    expect(isValidAccelerator('CommandOrControl+Shift+I')).toBe(true);
    expect(isValidAccelerator('Ctrl+K')).toBe(true);
    expect(isValidAccelerator('Alt+Shift+F12')).toBe(true);
    expect(isValidAccelerator('')).toBe(false);
    expect(isValidAccelerator('CommandOrControl+Shift+;rm -rf /')).toBe(false);
  });

  it('clamps floating window bounds strictly within display workArea', () => {
    const workArea = { x: 0, y: 0, width: 1920, height: 1040 };
    const clamped = clampWindowBounds(
      { x: -500, y: 5000, width: 1200, height: 999 },
      workArea,
      { minWidth: 200, maxWidth: 420, minHeight: 65, maxHeight: 160 }
    );
    expect(clamped).toEqual({
      x: 0,
      y: 1040 - 160,
      width: 420,
      height: 160,
    });
  });
});
