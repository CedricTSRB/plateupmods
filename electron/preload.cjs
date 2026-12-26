const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('plateupDesktop', {
  getState: () => ipcRenderer.invoke('plateup:get-state'),
  chooseGameFolder: () => ipcRenderer.invoke('plateup:choose-game-folder'),
  openFolder: (kind) => ipcRenderer.invoke('plateup:open-folder', kind),
  openExternal: (url) => ipcRenderer.invoke('plateup:open-external', url),
  checkForUpdates: () => ipcRenderer.invoke('plateup:check-updates'),
  installUpdate: () => ipcRenderer.invoke('plateup:install-update'),
  onUpdateStatus: (callback) => {
    const listener = (_event, status) => callback(status);
    ipcRenderer.on('plateup:update-status', listener);
    return () => ipcRenderer.removeListener('plateup:update-status', listener);
  }
});
