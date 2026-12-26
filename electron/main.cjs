const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const { autoUpdater } = require('electron-updater');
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
function getDiagnostics() {
  const settings = readSettings();
  const paths = getGamePaths(settings.gamePath);
  const checks = [];
  if (!paths.gamePath) {
    checks.push({ id: 'game', label: 'PlateUp!-Spielordner', status: 'warning', detail: 'Noch kein Spielordner ausgewählt.' });
    checks.push({ id: 'bepinex', label: 'BepInEx', status: 'warning', detail: 'Kann erst geprüft werden, wenn der Spielordner festgelegt ist.' });
    checks.push({ id: 'plugins', label: 'Mod-Ordner', status: 'warning', detail: 'Kann erst geprüft werden, wenn der Spielordner festgelegt ist.' });
  } else {
    checks.push(paths.detected
      ? { id: 'game', label: 'PlateUp.exe', status: 'ok', detail: 'Spiel wurde am ausgewählten Speicherort gefunden.' }
      : { id: 'game', label: 'PlateUp.exe', status: 'error', detail: 'Datei fehlt. Bitte den Ordner mit der PlateUp.exe erneut auswählen.' });
    const bepinexDir = path.join(paths.gamePath, 'BepInEx');
    const coreDll = path.join(bepinexDir, 'core', 'BepInEx.Preloader.dll');
    const hasBepInEx = fs.existsSync(coreDll);
    checks.push(hasBepInEx
      ? { id: 'bepinex', label: 'BepInEx-Installation', status: 'ok', detail: 'BepInEx-Preloader wurde gefunden.' }
      : { id: 'bepinex', label: 'BepInEx-Installation', status: 'warning', detail: 'BepInEx wurde nicht erkannt. Mods, die BepInEx benötigen, können so nicht geladen werden.' });
    const hasPlugins = fs.existsSync(paths.modsPath);
    let modCount = 0;
    if (hasPlugins) {
      try { modCount = fs.readdirSync(paths.modsPath, { withFileTypes: true }).filter(entry => entry.isFile() && entry.name.toLowerCase().endsWith('.dll')).length; } catch {}
    }
    checks.push(hasPlugins
      ? { id: 'plugins', label: 'BepInEx/Plugins', status: 'ok', detail: modCount + ' DLL-Mod-Datei(en) im Ordner gefunden.' }
      : { id: 'plugins', label: 'Mod-Ordner', status: 'warning', detail: 'Der Plugins-Ordner existiert noch nicht. Er wird beim Öffnen angelegt.' });
  }
  return { ...paths, appDataPath: app.getPath('userData'), checks, checkedAt: new Date().toISOString() };
}
function sendUpdateStatus(status) {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('plateup:update-status', status);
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
  ipcMain.handle('plateup:get-state', () => getDiagnostics());
  ipcMain.handle('plateup:check-updates', async () => {
    if (!app.isPackaged) return { status: 'dev', message: 'Updates werden im Entwicklungsmodus nicht geprüft.' };
    try {
      const result = await autoUpdater.checkForUpdates();
      return { status: result?.updateInfo ? 'checking' : 'idle', version: result?.updateInfo?.version };
    } catch (error) {
      return { status: 'error', message: error?.message || 'Update-Prüfung fehlgeschlagen.' };
    }
  });
  ipcMain.handle('plateup:install-update', () => {
    autoUpdater.quitAndInstall(false, true);
    return { ok: true };
  });
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.allowDowngrade = false;
  autoUpdater.on('checking-for-update', () => sendUpdateStatus({ status: 'checking', message: 'Suche nach Updates…' }));
  autoUpdater.on('update-available', info => sendUpdateStatus({ status: 'available', version: info.version, message: 'Update gefunden. Download läuft automatisch…' }));
  autoUpdater.on('download-progress', progress => sendUpdateStatus({ status: 'downloading', percent: Math.round(progress.percent), message: 'Update wird heruntergeladen…' }));
  autoUpdater.on('update-downloaded', info => sendUpdateStatus({ status: 'downloaded', version: info.version, message: 'Update bereit. Beim nächsten Schließen wird es installiert.' }));
  autoUpdater.on('update-not-available', () => sendUpdateStatus({ status: 'current', message: 'Du verwendest die aktuelle Version.' }));
  autoUpdater.on('error', error => sendUpdateStatus({ status: 'error', message: error?.message || 'Update-Fehler.' }));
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
    return { canceled: false, ...getDiagnostics() };
  });
  ipcMain.handle('plateup:open-external', async (_event, value) => {
    try {
      const target = new URL(value);
      if (target.protocol !== 'https:') return { ok: false, error: 'Only HTTPS links can be opened.' };
      await shell.openExternal(target.toString());
      return { ok: true };
    } catch { return { ok: false, error: 'Invalid external link.' }; }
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
  if (app.isPackaged) {
    // First check after the renderer has had time to subscribe to update events.
    setTimeout(() => autoUpdater.checkForUpdates().catch(error => sendUpdateStatus({ status: 'error', message: error?.message || 'Update-Prüfung fehlgeschlagen.' })), 5000);
    // Keep the launcher current while it stays open; electron-updater downloads available updates automatically.
    setInterval(() => autoUpdater.checkForUpdates().catch(error => sendUpdateStatus({ status: 'error', message: error?.message || 'Update-Prüfung fehlgeschlagen.' })), 4 * 60 * 60 * 1000);
  }
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
