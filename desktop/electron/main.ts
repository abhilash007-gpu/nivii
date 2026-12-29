import {
  app,
  BrowserWindow,
  dialog,
  globalShortcut,
  ipcMain,
  Menu,
  nativeImage,
  Notification,
  screen,
  session,
  shell,
  Tray,
} from 'electron';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  clampWindowBounds,
  isSafeExternalUrl,
  isTrustedRendererOrigin,
  isValidAccelerator,
  parseSafeDeepLink,
} from './security';

const DEV_URL = process.env.VITE_DEV_SERVER_URL || 'http://127.0.0.1:5173';
const IS_DEV = Boolean(process.env.VITE_DEV_SERVER_URL);
const MAX_IMPORT_BYTES = 20 * 1024 * 1024;
const DIST_INDEX_PATH = path.resolve(__dirname, '..', 'dist', 'index.html');
const APP_ICON_PATH = path.resolve(__dirname, '..', 'assets', 'nivii.ico');

let mainWindow: BrowserWindow | null = null;
let floatingTimerWindow: BrowserWindow | null = null;
let quickCaptureWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let isQuitting = false;
let currentShortcuts = {
  showApp: 'CommandOrControl+Shift+E',
  quickCapture: 'CommandOrControl+Shift+I',
};

function createTrayIcon(): Electron.NativeImage {
  // 16x16 minimal crisp purple flower SVG data URL (works across Win/macOS/Linux cleanly)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
    <g fill="#640ff5">
      <circle cx="16" cy="7" r="4.5"/>
      <circle cx="23.8" cy="11.5" r="4.5"/>
      <circle cx="23.8" cy="20.5" r="4.5"/>
      <circle cx="16" cy="25" r="4.5"/>
      <circle cx="8.2" cy="20.5" r="4.5"/>
      <circle cx="8.2" cy="11.5" r="4.5"/>
    </g>
    <circle cx="16" cy="16" r="4.8" fill="#ffffff"/>
    <circle cx="16" cy="16" r="2.8" fill="#9a5fff"/>
  </svg>`;
  const img = nativeImage.createFromDataURL(`data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`);
  return img.resize({ width: 16, height: 16 });
}

function getRendererUrl(hashRoute = ''): string {
  const normalized = hashRoute ? (hashRoute.startsWith('#') ? hashRoute : `#${hashRoute}`) : '';
  if (IS_DEV) {
    return `${DEV_URL}/${normalized}`;
  }
  const indexPath = path.join(__dirname, '..', 'dist', 'index.html');
  return `file://${indexPath}${normalized}`;
}

function hardenWebContents(win: BrowserWindow): void {
  win.webContents.on('will-navigate', (event, targetUrl) => {
    if (!isTrustedRendererOrigin(targetUrl, DEV_URL, DIST_INDEX_PATH)) {
      event.preventDefault();
    }
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isSafeExternalUrl(url)) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });
}

function verifyIpcSender(event: Electron.IpcMainInvokeEvent | Electron.IpcMainEvent): boolean {
  const senderUrl = event.senderFrame?.url || event.sender.getURL();
  return isTrustedRendererOrigin(senderUrl, DEV_URL, DIST_INDEX_PATH);
}

function createMainWindow(): BrowserWindow {
  const primary = screen.getPrimaryDisplay().workArea;
  const width = Math.min(1350, Math.max(960, primary.width - 80));
  const height = Math.min(750, Math.max(620, primary.height - 80));

  const win = new BrowserWindow({
    width,
    height,
    minWidth: 940,
    minHeight: 580,
    title: 'Nivii',
    icon: APP_ICON_PATH,
    backgroundColor: '#fafbfd',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      webviewTag: false,
    },
  });

  hardenWebContents(win);
  void win.loadURL(getRendererUrl());

  win.once('ready-to-show', () => {
    win.show();
  });

  win.on('close', (event) => {
    if (!isQuitting && process.platform === 'darwin') {
      event.preventDefault();
      win.hide();
    }
  });

  win.on('closed', () => {
    mainWindow = null;
  });

  return win;
}

function ensureMainWindowVisible(routeHash?: string): BrowserWindow {
  if (!mainWindow || mainWindow.isDestroyed()) {
    mainWindow = createMainWindow();
  }
  if (mainWindow.isMinimized()) {
    mainWindow.restore();
  }
  mainWindow.show();
  mainWindow.focus();
  if (routeHash && typeof routeHash === 'string' && routeHash.length <= 64) {
    mainWindow.webContents.send('nivii:deep-link', routeHash.replace(/^#\/?/, ''));
  }
  return mainWindow;
}

function getOrCreateFloatingTimerWindow(pomodoroMode = false): BrowserWindow {
  if (floatingTimerWindow && !floatingTimerWindow.isDestroyed()) {
    const size = pomodoroMode ? { width: 360, height: 114 } : { width: 220, height: 74 };
    const workArea = screen.getDisplayMatching(floatingTimerWindow.getBounds()).workArea;
    const currentBounds = floatingTimerWindow.getBounds();
    const clamped = clampWindowBounds(
      { x: currentBounds.x, y: currentBounds.y, ...size },
      workArea,
      { minWidth: 180, maxWidth: 420, minHeight: 58, maxHeight: 160 }
    );
    floatingTimerWindow.setBounds(clamped);
    return floatingTimerWindow;
  }

  const workArea = screen.getPrimaryDisplay().workArea;
  const initWidth = pomodoroMode ? 360 : 220;
  const initHeight = pomodoroMode ? 114 : 74;
  const initialBounds = clampWindowBounds(
    {
      x: workArea.x + workArea.width - initWidth - 28,
      y: workArea.y + workArea.height - initHeight - 28,
      width: initWidth,
      height: initHeight,
    },
    workArea,
    { minWidth: 180, maxWidth: 420, minHeight: 58, maxHeight: 160 }
  );

  const win = new BrowserWindow({
    ...initialBounds,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      webviewTag: false,
    },
  });

  if (process.platform === 'darwin') {
    win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  } else {
    win.setVisibleOnAllWorkspaces(true);
  }
  hardenWebContents(win);
  void win.loadURL(getRendererUrl('#/floating-timer'));
  win.once('ready-to-show', () => win.showInactive());
  win.on('closed', () => {
    floatingTimerWindow = null;
  });

  floatingTimerWindow = win;
  return win;
}

function getOrCreateQuickCaptureWindow(): BrowserWindow {
  if (quickCaptureWindow && !quickCaptureWindow.isDestroyed()) {
    return quickCaptureWindow;
  }

  const cursorPoint = screen.getCursorScreenPoint();
  const workArea = screen.getDisplayNearestPoint(cursorPoint).workArea;
  const initBounds = clampWindowBounds(
    {
      x: workArea.x + Math.round((workArea.width - 652) / 2),
      y: workArea.y + Math.round(workArea.height * 0.22),
      width: 652,
      height: 82,
    },
    workArea,
    { minWidth: 620, maxWidth: 680, minHeight: 68, maxHeight: 475 }
  );

  const win = new BrowserWindow({
    ...initBounds,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      webviewTag: false,
    },
  });

  hardenWebContents(win);
  void win.loadURL(getRendererUrl('#/quick-capture'));
  win.once('ready-to-show', () => {
    win.show();
    win.focus();
  });
  win.on('blur', () => {
    if (!win.isDestroyed() && win.isVisible()) {
      win.hide();
    }
  });
  win.on('closed', () => {
    quickCaptureWindow = null;
  });

  quickCaptureWindow = win;
  return win;
}

function toggleQuickCapture(): boolean {
  const win = getOrCreateQuickCaptureWindow();
  if (win.isVisible()) {
    win.hide();
    return false;
  }
  const workArea = screen.getDisplayNearestPoint(screen.getCursorScreenPoint()).workArea;
  const nextBounds = clampWindowBounds(
    {
      x: workArea.x + Math.round((workArea.width - 652) / 2),
      y: workArea.y + Math.round(workArea.height * 0.22),
      width: 652,
      height: 82,
    },
    workArea,
    { minWidth: 620, maxWidth: 680, minHeight: 68, maxHeight: 475 }
  );
  win.setBounds(nextBounds);
  win.show();
  win.focus();
  win.webContents.send('nivii:shortcut', 'focus-quick-capture');
  return true;
}

function toggleShowApp(): void {
  if (!mainWindow || mainWindow.isDestroyed()) {
    ensureMainWindowVisible();
    return;
  }
  if (mainWindow.isVisible() && mainWindow.isFocused()) {
    mainWindow.hide();
  } else {
    ensureMainWindowVisible();
  }
}

function registerShortcuts(next: { showApp?: string | null; quickCapture?: string | null }): {
  showApp: boolean;
  quickCapture: boolean;
} {
  globalShortcut.unregisterAll();
  const status = { showApp: false, quickCapture: false };

  const showAccel = next.showApp === null ? '' : next.showApp || currentShortcuts.showApp;
  if (showAccel && isValidAccelerator(showAccel)) {
    try {
      status.showApp = globalShortcut.register(showAccel, toggleShowApp);
      if (status.showApp) currentShortcuts.showApp = showAccel;
    } catch {
      status.showApp = false;
    }
  }

  const qcAccel = next.quickCapture === null ? '' : next.quickCapture || currentShortcuts.quickCapture;
  if (qcAccel && isValidAccelerator(qcAccel) && qcAccel !== showAccel) {
    try {
      status.quickCapture = globalShortcut.register(qcAccel, () => {
        toggleQuickCapture();
      });
      if (status.quickCapture) currentShortcuts.quickCapture = qcAccel;
    } catch {
      status.quickCapture = false;
    }
  }

  return status;
}

function setupTray(): void {
  let trayIcon: Electron.NativeImage;
  try {
    const ico = nativeImage.createFromPath(APP_ICON_PATH);
    trayIcon = ico.isEmpty() ? createTrayIcon() : ico.resize({ width: 16, height: 16 });
  } catch {
    trayIcon = createTrayIcon();
  }
  tray = new Tray(trayIcon);
  tray.setToolTip('Nivii Planner');
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Show Nivii', click: () => ensureMainWindowVisible() },
    { label: 'Quick Capture', click: () => toggleQuickCapture() },
    {
      label: 'Floating Timer',
      click: () => {
        const win = getOrCreateFloatingTimerWindow();
        win.showInactive();
      },
    },
    { type: 'separator' },
    {
      label: 'Quit Nivii',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);
  tray.setContextMenu(contextMenu);
  tray.on('click', () => ensureMainWindowVisible());
}

function registerIpcHandlers(): void {
  ipcMain.handle('nivii:get-version', (event) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    return app.getVersion();
  });

  ipcMain.handle('nivii:get-always-on-top', (event) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    return Boolean(mainWindow?.isAlwaysOnTop());
  });

  ipcMain.handle('nivii:set-always-on-top', (event, enabled: unknown) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    const flag = Boolean(enabled);
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setAlwaysOnTop(flag);
    }
    return flag;
  });

  ipcMain.handle('nivii:get-launch-at-login', (event) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    return app.getLoginItemSettings().openAtLogin;
  });

  ipcMain.handle('nivii:set-launch-at-login', (event, enabled: unknown) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    const flag = Boolean(enabled);
    app.setLoginItemSettings({ openAtLogin: flag });
    return app.getLoginItemSettings().openAtLogin;
  });

  ipcMain.handle('nivii:open-floating-timer', (event, pomodoroMode: unknown) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    const win = getOrCreateFloatingTimerWindow(Boolean(pomodoroMode));
    win.showInactive();
    return true;
  });

  ipcMain.handle('nivii:close-floating-timer', (event) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    if (floatingTimerWindow && !floatingTimerWindow.isDestroyed()) {
      floatingTimerWindow.hide();
    }
    return true;
  });

  ipcMain.handle('nivii:resize-floating-timer', (event, payload: { width?: number; height?: number }) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    if (!floatingTimerWindow || floatingTimerWindow.isDestroyed()) return;
    const current = floatingTimerWindow.getBounds();
    const workArea = screen.getDisplayMatching(current).workArea;
    const clamped = clampWindowBounds(
      { x: current.x, y: current.y, width: payload?.width, height: payload?.height },
      workArea,
      { minWidth: 180, maxWidth: 420, minHeight: 58, maxHeight: 160 }
    );
    floatingTimerWindow.setBounds(clamped);
  });

  ipcMain.handle('nivii:move-floating-timer', (event, payload: { x?: number; y?: number }) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    if (!floatingTimerWindow || floatingTimerWindow.isDestroyed()) return;
    const current = floatingTimerWindow.getBounds();
    const workArea = screen.getDisplayMatching(current).workArea;
    const clamped = clampWindowBounds(
      { x: payload?.x, y: payload?.y, width: current.width, height: current.height },
      workArea,
      { minWidth: 180, maxWidth: 420, minHeight: 58, maxHeight: 160 }
    );
    floatingTimerWindow.setPosition(clamped.x, clamped.y);
  });

  ipcMain.handle('nivii:open-quick-capture', (event) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    const win = getOrCreateQuickCaptureWindow();
    win.show();
    win.focus();
    return true;
  });

  ipcMain.handle('nivii:close-quick-capture', (event) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    if (quickCaptureWindow && !quickCaptureWindow.isDestroyed()) {
      quickCaptureWindow.hide();
    }
    return true;
  });

  ipcMain.handle('nivii:resize-quick-capture', (event, height: unknown) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    if (!quickCaptureWindow || quickCaptureWindow.isDestroyed()) return;
    const current = quickCaptureWindow.getBounds();
    const workArea = screen.getDisplayMatching(current).workArea;
    const clamped = clampWindowBounds(
      { x: current.x, y: current.y, width: current.width, height: Number(height) },
      workArea,
      { minWidth: 620, maxWidth: 680, minHeight: 68, maxHeight: 475 }
    );
    quickCaptureWindow.setBounds(clamped);
  });

  ipcMain.handle('nivii:move-quick-capture', (event, payload: { x?: number; y?: number }) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    if (!quickCaptureWindow || quickCaptureWindow.isDestroyed()) return;
    const current = quickCaptureWindow.getBounds();
    const workArea = screen.getDisplayMatching(current).workArea;
    const clamped = clampWindowBounds(
      { x: payload?.x, y: payload?.y, width: current.width, height: current.height },
      workArea,
      { minWidth: 620, maxWidth: 680, minHeight: 68, maxHeight: 475 }
    );
    quickCaptureWindow.setPosition(clamped.x, clamped.y);
  });

  ipcMain.handle('nivii:focus-main', (event, routeHash: unknown) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    ensureMainWindowVisible(typeof routeHash === 'string' ? routeHash : undefined);
  });

  ipcMain.handle(
    'nivii:set-global-shortcuts',
    (event, shortcuts: { showApp?: string | null; quickCapture?: string | null }) => {
      if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
      return registerShortcuts(shortcuts || {});
    }
  );

  ipcMain.handle('nivii:notify', (event, payload: { title?: unknown; body?: unknown }) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    if (!Notification.isSupported()) return false;
    const title = String(payload?.title || 'Nivii').slice(0, 120);
    const body = String(payload?.body || '').slice(0, 320);
    new Notification({ title, body }).show();
    return true;
  });

  ipcMain.handle('nivii:set-tray-title', (event, title: unknown) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    if (!tray) return;
    const text = String(title || '').slice(0, 32);
    if (process.platform === 'darwin') {
      tray.setTitle(text);
    }
    tray.setToolTip(text ? `Nivii — ${text}` : 'Nivii Planner');
  });

  ipcMain.handle('nivii:open-external', async (event, rawUrl: unknown) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    if (!isSafeExternalUrl(rawUrl)) return false;
    await shell.openExternal(rawUrl);
    return true;
  });

  ipcMain.handle('nivii:export-backup', async (event, jsonString: unknown) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    if (typeof jsonString !== 'string' || jsonString.length > MAX_IMPORT_BYTES) {
      throw new Error('Invalid backup payload');
    }
    const target = mainWindow || BrowserWindow.getFocusedWindow();
    const saveOpts: Electron.SaveDialogOptions = {
      title: 'Export Nivii Data',
      defaultPath: `nivii-backup-${new Date().toISOString().slice(0, 10)}.json`,
      filters: [{ name: 'Nivii Backup (JSON)', extensions: ['json'] }],
    };
    const res = target ? await dialog.showSaveDialog(target, saveOpts) : await dialog.showSaveDialog(saveOpts);
    if (res.canceled || !res.filePath) return { saved: false };
    await fs.writeFile(res.filePath, jsonString, 'utf8');
    return { saved: true, path: res.filePath };
  });

  ipcMain.handle('nivii:import-backup', async (event) => {
    if (!verifyIpcSender(event)) throw new Error('Untrusted sender');
    const target = mainWindow || BrowserWindow.getFocusedWindow();
    const openOpts: Electron.OpenDialogOptions = {
      title: 'Import Nivii Backup',
      properties: ['openFile'],
      filters: [{ name: 'JSON Files', extensions: ['json'] }],
    };
    const res = target ? await dialog.showOpenDialog(target, openOpts) : await dialog.showOpenDialog(openOpts);
    if (res.canceled || res.filePaths.length === 0) return { canceled: true };
    const stat = await fs.stat(res.filePaths[0]);
    if (stat.size > MAX_IMPORT_BYTES) {
      return { canceled: false, error: 'Backup file exceeds 20 MB limit.' };
    }
    const data = await fs.readFile(res.filePaths[0], 'utf8');
    return { canceled: false, data };
  });

  ipcMain.on('nivii:state-sync', (event, payload: { source?: unknown; timestamp?: unknown }) => {
    if (!verifyIpcSender(event)) return;
    const safePayload = {
      source: String(payload?.source || 'unknown').slice(0, 32),
      timestamp: Number(payload?.timestamp) || Date.now(),
    };
    for (const win of BrowserWindow.getAllWindows()) {
      if (!win.isDestroyed() && win.webContents.id !== event.sender.id) {
        win.webContents.send('nivii:state-sync', safePayload);
      }
    }
  });
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  if (process.defaultApp && process.argv.length >= 2) {
    app.setAsDefaultProtocolClient('nivii', process.execPath, [path.resolve(process.argv[1])]);
  } else {
    app.setAsDefaultProtocolClient('nivii');
  }

  app.on('second-instance', (_event, commandLine) => {
    const deepLinkArg = commandLine.find((arg) => arg.startsWith('nivii://'));
    const parsed = deepLinkArg ? parseSafeDeepLink(deepLinkArg) : null;
    if (parsed?.action === 'quick-capture') {
      toggleQuickCapture();
      return;
    }
    if (parsed?.action === 'timer') {
      getOrCreateFloatingTimerWindow().showInactive();
      return;
    }
    ensureMainWindowVisible(parsed?.action);
  });

  app.on('open-url', (event, rawUrl) => {
    event.preventDefault();
    const parsed = parseSafeDeepLink(rawUrl);
    if (!parsed) return;
    if (parsed.action === 'quick-capture') {
      toggleQuickCapture();
    } else if (parsed.action === 'timer') {
      getOrCreateFloatingTimerWindow().showInactive();
    } else {
      ensureMainWindowVisible(parsed.action);
    }
  });

  app.whenReady().then(() => {
    session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
      callback(permission === 'notifications');
    });

    registerIpcHandlers();
    setupTray();
    mainWindow = createMainWindow();
    registerShortcuts(currentShortcuts);

    app.on('activate', () => {
      ensureMainWindowVisible();
    });
  });

  app.on('will-quit', () => {
    globalShortcut.unregisterAll();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
