import { contextBridge, ipcRenderer } from 'electron';

export interface WindowActionPayload {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  pomodoroMode?: boolean;
}

export interface NiviiDesktopApi {
  isDesktop: true;
  platform: NodeJS.Platform;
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

const api: NiviiDesktopApi = {
  isDesktop: true,
  platform: process.platform,
  getVersion: () => ipcRenderer.invoke('nivii:get-version'),
  getAlwaysOnTop: () => ipcRenderer.invoke('nivii:get-always-on-top'),
  setAlwaysOnTop: (enabled: boolean) => ipcRenderer.invoke('nivii:set-always-on-top', Boolean(enabled)),
  getLaunchAtLogin: () => ipcRenderer.invoke('nivii:get-launch-at-login'),
  setLaunchAtLogin: (enabled: boolean) => ipcRenderer.invoke('nivii:set-launch-at-login', Boolean(enabled)),
  openFloatingTimer: (pomodoroMode = false) => ipcRenderer.invoke('nivii:open-floating-timer', Boolean(pomodoroMode)),
  closeFloatingTimer: () => ipcRenderer.invoke('nivii:close-floating-timer'),
  resizeFloatingTimer: (payload) => ipcRenderer.invoke('nivii:resize-floating-timer', payload),
  moveFloatingTimer: (payload) => ipcRenderer.invoke('nivii:move-floating-timer', payload),
  openQuickCapture: () => ipcRenderer.invoke('nivii:open-quick-capture'),
  closeQuickCapture: () => ipcRenderer.invoke('nivii:close-quick-capture'),
  resizeQuickCapture: (height: number) => ipcRenderer.invoke('nivii:resize-quick-capture', height),
  moveQuickCapture: (payload) => ipcRenderer.invoke('nivii:move-quick-capture', payload),
  focusMainWindow: (routeHash?: string) => ipcRenderer.invoke('nivii:focus-main', routeHash),
  setGlobalShortcuts: (shortcuts) => ipcRenderer.invoke('nivii:set-global-shortcuts', shortcuts),
  showNotification: (title: string, body: string) => ipcRenderer.invoke('nivii:notify', { title, body }),
  setTrayTitle: (title: string) => ipcRenderer.invoke('nivii:set-tray-title', title),
  openExternalUrl: (url: string) => ipcRenderer.invoke('nivii:open-external', url),
  exportBackupJson: (jsonString: string) => ipcRenderer.invoke('nivii:export-backup', jsonString),
  importBackupJson: () => ipcRenderer.invoke('nivii:import-backup'),
  broadcastStateSync: (payload) => {
    ipcRenderer.send('nivii:state-sync', payload);
  },
  onStateSync: (callback) => {
    const handler = (_event: Electron.IpcRendererEvent, payload: { source: string; timestamp: number }) => {
      callback(payload);
    };
    ipcRenderer.on('nivii:state-sync', handler);
    return () => ipcRenderer.removeListener('nivii:state-sync', handler);
  },
  onDeepLink: (callback) => {
    const handler = (_event: Electron.IpcRendererEvent, action: string) => {
      callback(action);
    };
    ipcRenderer.on('nivii:deep-link', handler);
    return () => ipcRenderer.removeListener('nivii:deep-link', handler);
  },
  onShortcutTriggered: (callback) => {
    const handler = (_event: Electron.IpcRendererEvent, action: string) => {
      callback(action);
    };
    ipcRenderer.on('nivii:shortcut', handler);
    return () => ipcRenderer.removeListener('nivii:shortcut', handler);
  },
};

contextBridge.exposeInMainWorld('niviiDesktop', api);
