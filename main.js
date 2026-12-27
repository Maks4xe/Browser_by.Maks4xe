const { app, BrowserWindow, ipcMain, session, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const defaultSettings = {
  theme: 'dark',
  accent: '#8cf0c8',
  homePage: 'browser-by-maks4xe://home',
  searchEngine: 'https://www.google.com/search?q=',
  verticalTabs: false,
  restoreSession: true,
  blockTrackers: true,
  blockPopups: true,
  sendDoNotTrack: true,
  vpnProvider: 'wireguard',
  vpnAutoConnect: false,
  killSwitch: false,
  fontScale: 100,
  transparency: 88
};

let mainWindow;
let settingsPath;
let dataPath;
let settings = { ...defaultSettings };
let vpnState = { state: 'disconnected', provider: defaultSettings.vpnProvider, endpoint: null, connectedAt: null };

function safeJsonRead(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    console.error(`Could not read ${filePath}:`, error);
    return fallback;
  }
}

function safeJsonWrite(filePath, value) {
  const temporaryPath = `${filePath}.${crypto.randomUUID()}.tmp`;
  try {
    fs.writeFileSync(temporaryPath, JSON.stringify(value, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(temporaryPath, filePath);
  } finally {
    if (fs.existsSync(temporaryPath)) fs.rmSync(temporaryPath, { force: true });
  }
}

function readSettings() {
  try {
    if (fs.existsSync(settingsPath)) {
      settings = { ...defaultSettings, ...safeJsonRead(settingsPath, {}) };
    }
  } catch (error) {
    console.error('Could not read settings:', error);
  }
}

function writeSettings(next) {
  settings = { ...defaultSettings, ...next };
  try { safeJsonWrite(settingsPath, settings); }
  catch (error) { console.error('Could not write settings:', error); }
  return settings;
}

function readStore(name, fallback) {
  return safeJsonRead(path.join(dataPath, `${name}.json`), fallback);
}

function writeStore(name, value) {
  safeJsonWrite(path.join(dataPath, `${name}.json`), value);
  return value;
}

function isAllowedExternalUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 980,
    minHeight: 640,
    backgroundColor: '#0d1118',
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#0d1118', symbolColor: '#9aa7b8', height: 38 },
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
        sandbox: true,
      webviewTag: true,
      allowRunningInsecureContent: false,
      spellcheck: true
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isAllowedExternalUrl(url)) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file://')) event.preventDefault();
  });
  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
}

app.whenReady().then(() => {
  dataPath = path.join(app.getPath('userData'), 'data');
  fs.mkdirSync(dataPath, { recursive: true });
  settingsPath = path.join(app.getPath('userData'), 'settings.json');
  readSettings();
  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));
  if (settings.sendDoNotTrack) session.defaultSession.setUserAgent(session.defaultSession.getUserAgent() + ' Browser_by.Maks4xe/0.1');

  ipcMain.handle('settings:get', () => settings);
  ipcMain.handle('settings:set', (_event, next) => writeSettings(next));
  ipcMain.handle('app:version', () => app.getVersion());
  ipcMain.handle('bookmarks:get', () => readStore('bookmarks', []));
  ipcMain.handle('bookmarks:set', (_event, next) => writeStore('bookmarks', Array.isArray(next) ? next : []));
  ipcMain.handle('history:get', () => readStore('history', []));
  ipcMain.handle('history:add', (_event, entry) => {
    if (!entry || !isAllowedExternalUrl(entry.url)) return readStore('history', []);
    const history = readStore('history', []).filter((item) => item.url !== entry.url);
    history.unshift({ title: String(entry.title || entry.url).slice(0, 300), url: entry.url, visitedAt: Date.now() });
    return writeStore('history', history.slice(0, 1000));
  });
  ipcMain.handle('downloads:get', () => readStore('downloads', []));
  ipcMain.handle('vpn:status', () => vpnState);
  ipcMain.handle('vpn:configure', (_event, config) => {
    if (!config || typeof config !== 'object') throw new Error('Invalid VPN configuration');
    vpnState = { ...vpnState, provider: String(config.provider || settings.vpnProvider), endpoint: config.endpoint ? String(config.endpoint) : null };
    return vpnState;
  });
  ipcMain.handle('vpn:set-state', (_event, nextState) => {
    if (!['connected', 'disconnected', 'error'].includes(nextState)) throw new Error('Invalid VPN state');
    vpnState = { ...vpnState, state: nextState, connectedAt: nextState === 'connected' ? Date.now() : null };
    return vpnState;
  });
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
