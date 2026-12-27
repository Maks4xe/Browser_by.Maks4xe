const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('browserByMaks4xe', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  setSettings: (settings) => ipcRenderer.invoke('settings:set', settings),
  getVersion: () => ipcRenderer.invoke('app:version'),
  getBookmarks: () => ipcRenderer.invoke('bookmarks:get'),
  setBookmarks: (bookmarks) => ipcRenderer.invoke('bookmarks:set', bookmarks),
  getHistory: () => ipcRenderer.invoke('history:get'),
  addHistory: (entry) => ipcRenderer.invoke('history:add', entry),
  getDownloads: () => ipcRenderer.invoke('downloads:get'),
  getVpnStatus: () => ipcRenderer.invoke('vpn:status'),
  configureVpn: (config) => ipcRenderer.invoke('vpn:configure', config),
  setVpnState: (state) => ipcRenderer.invoke('vpn:set-state', state)
});
