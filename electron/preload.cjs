const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('plateupDesktop', {
  getState: () => ipcRenderer.invoke('plateup:get-state'),
  chooseGameFolder: () => ipcRenderer.invoke('plateup:choose-game-folder'),
  openFolder: (kind) => ipcRenderer.invoke('plateup:open-folder', kind)
});
