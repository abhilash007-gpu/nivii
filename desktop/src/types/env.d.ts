export interface NiviiDesktopBridge {
  isDesktop: true;
  platform: string;
  getVersion: () => Promise<string>;
  getAlwaysOnTop: () => Promise<boolean>;
  setAlwaysOnTop: (enabled: boolean) => Promise<boolean>;
  getLaunchAtLogin: () => Promise<boolean>;
  setLaunchAtLogin: (enabled: boolean) => Promise<boolean>;
  openFloatingTimer: (pomodoroMode?: boolean) => Promise<boolean>;
  closeFloatingTimer: () => Promise<boolean>;
  resizeFloatingTimer: (payload: { width: number; height: number }) => Promise<void>;
  moveFloatingTimer: (payload: { x: number; y: number }) => Promise<void>;
  openQuickCapture: () => Promise<boolean>;
  closeQuickCapture: () => Promise<boolean>;
  resizeQuickCapture: (height: number) => Promise<void>;
  moveQuickCapture: (payload: { x: number; y: number }) => Promise<void>;
  focusMainWindow: (routeHash?: string) => Promise<void>;
  setGlobalShortcuts: (shortcuts: { showApp?: string | null; quickCapture?: string | null }) => Promise<{
    showApp: boolean;
    quickCapture: boolean;
  }>;
  showNotification: (title: string, body: string) => Promise<boolean>;
  setTrayTitle: (title: string) => Promise<void>;
  openExternalUrl: (url: string) => Promise<boolean>;
  exportBackupJson: (jsonString: string) => Promise<{ saved: boolean; path?: string }>;
  importBackupJson: () => Promise<{ canceled: boolean; data?: string; error?: string }>;
  broadcastStateSync: (payload: { source: string; timestamp: number }) => void;
  onStateSync: (callback: (payload: { source: string; timestamp: number }) => void) => () => void;
  onDeepLink: (callback: (action: string) => void) => () => void;
  onShortcutTriggered: (callback: (action: string) => void) => () => void;
}

declare global {
  interface Window {
    niviiDesktop?: NiviiDesktopBridge;
  }
}
export {};
