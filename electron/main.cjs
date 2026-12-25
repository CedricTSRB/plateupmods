const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

let mainWindow;
const configPath = () => path.join(app.getPath('userData'), 'settings.json');

function readSettings() {
  try { return JSON.parse(fs.readFileSync(configPath(), 'utf8')); }
  catch { return { gamePath: '' }; }
}
function writeSettings(settings) {
  fs.mkdirSync(path.dirname(configPath()), { recursive: true });
  fs.writeFileSync(configPath(), JSON.stringify(settings, null, 2), 'utf8');
}
function getGamePaths(gamePath) {
  if (!gamePath) return { gamePath: '', executable: '', modsPath: '', detected: false };
  const executable = path.join(gamePath, 'PlateUp.exe');
  const modsPath = path.join(gamePath, 'BepInEx', 'plugins');
  return { gamePath, executable, modsPath, detected: fs.existsSync(executable) };
}
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440, height: 940, minWidth: 980, minHeight: 680,
    backgroundColor: '#171915', title: 'PlateUpMods', autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true, nodeIntegration: false, sandbox: true
    }
  });
  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) mainWindow.loadURL(devUrl);
  else mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://github.com/')) shell.openExternal(url);
    return { action: 'deny' };
  });
}
app.whenReady().then(() => {
  ipcMain.handle('plateup:get-state', () => {
    const settings = readSettings();
    return { ...getGamePaths(settings.gamePath), appDataPath: app.getPath('userData') };
  });
  ipcMain.handle('plateup:choose-game-folder', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'PlateUp!-Spielordner auswählen',
      properties: ['openDirectory'],
      buttonLabel: 'Diesen Ordner verwenden'
    });
    if (result.canceled || !result.filePaths[0]) return { canceled: true };
    const paths = getGamePaths(result.filePaths[0]);
    if (!paths.detected) return { canceled: false, error: 'In diesem Ordner wurde keine PlateUp.exe gefunden. Bitte den eigentlichen Spielordner auswählen.' };
    writeSettings({ ...readSettings(), gamePath: result.filePaths[0] });
    return { canceled: false, ...paths, appDataPath: app.getPath('userData') };
  });
  ipcMain.handle('plateup:open-folder', async (_event, kind) => {
    const paths = getGamePaths(readSettings().gamePath);
    const target = kind === 'mods' ? paths.modsPath : kind === 'game' ? paths.gamePath : app.getPath('userData');
    if (!target) return { ok: false, error: 'Bitte zuerst den Spielordner festlegen.' };
    if (kind === 'mods') fs.mkdirSync(target, { recursive: true });
    const error = await shell.openPath(target);
    return { ok: !error, error: error || undefined };
  });
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
