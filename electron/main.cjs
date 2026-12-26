const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const { autoUpdater } = require('electron-updater');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const execFileAsync = promisify(execFile);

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
  const modsPath = path.join(gamePath, 'Mods');
  return { gamePath, executable, modsPath, detected: fs.existsSync(executable) };
}
function getDiagnostics() {
  const settings = readSettings();
  const paths = getGamePaths(settings.gamePath);
  const checks = [];
  if (!paths.gamePath) {
    checks.push({ id: 'game', label: 'PlateUp!-Spielordner', status: 'warning', detail: 'Noch kein Spielordner ausgewählt.' });
    checks.push({ id: 'mods', label: 'PlateUp-Mod-Ordner', status: 'warning', detail: 'Wird beim ersten Installieren automatisch angelegt.' });
    checks.push({ id: 'plugins', label: 'Mod-Ordner', status: 'warning', detail: 'Kann erst geprüft werden, wenn der Spielordner festgelegt ist.' });
  } else {
    checks.push(paths.detected
      ? { id: 'game', label: 'PlateUp.exe', status: 'ok', detail: 'Spiel wurde am ausgewählten Speicherort gefunden.' }
      : { id: 'game', label: 'PlateUp.exe', status: 'error', detail: 'Datei fehlt. Bitte den Ordner mit der PlateUp.exe erneut auswählen.' });
    const hasMods = fs.existsSync(paths.modsPath);
    let modCount = 0;
    if (hasMods) {
      try { modCount = fs.readdirSync(paths.modsPath, { withFileTypes: true }).filter(entry => entry.isDirectory() && fs.existsSync(path.join(paths.modsPath, entry.name)) && fs.readdirSync(path.join(paths.modsPath, entry.name)).some(file => file.toLowerCase().endsWith('.dll'))).length; } catch {}
    }
    checks.push(hasMods
      ? { id: 'mods', label: 'PlateUp-Mod-Ordner', status: 'ok', detail: modCount + ' installierte Mod(s) gefunden.' }
      : { id: 'mods', label: 'PlateUp-Mod-Ordner', status: 'warning', detail: 'Wird beim Installieren automatisch angelegt.' });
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
  ipcMain.handle('plateup:install-mod', async (_event, mod) => {
    const gamePath = readSettings().gamePath;
    if (!gamePath || !fs.existsSync(path.join(gamePath, 'PlateUp.exe'))) return { ok: false, error: 'Bitte zuerst den PlateUp!-Spielordner auswählen.' };
    if (!mod || !/^[a-z0-9][a-z0-9-]{1,60}$/i.test(mod.id || '') || !/^https:\/\//i.test(mod.package_url || '')) return { ok: false, error: 'Ungültige Mod-Informationen oder Download-Adresse.' };
    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'plateupmods-'));
    const zipPath = path.join(tempRoot, 'package.zip');
    const extractPath = path.join(tempRoot, 'extracted');
    try {
      const response = await fetch(mod.package_url, { redirect: 'follow' });
      if (!response.ok) throw new Error('Download fehlgeschlagen (HTTP ' + response.status + ').');
      const finalUrl = new URL(response.url);
      if (finalUrl.protocol !== 'https:') throw new Error('Unsicheres Download-Ziel wurde blockiert.');
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length < 22 || bytes.length > 250 * 1024 * 1024 || bytes[0] !== 0x50 || bytes[1] !== 0x4b) throw new Error('Die heruntergeladene Datei ist keine gültige ZIP-Datei oder zu groß.');
      fs.writeFileSync(zipPath, bytes);
      fs.mkdirSync(extractPath, { recursive: true });
      const ps = "$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory('" + zipPath.replace(/'/g,"''") + "','" + extractPath.replace(/'/g,"''") + "')";
      await execFileAsync('powershell.exe', ['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-Command',ps], { windowsHide:true, timeout:120000 });
      const findDll = (dir) => {
        for (const entry of fs.readdirSync(dir, {withFileTypes:true})) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) { const found = findDll(full); if (found) return found; }
          else if (entry.isFile() && entry.name.toLowerCase().endsWith('.dll')) return full;
        }
        return null;
      };
      const dll = findDll(extractPath);
      if (!dll) throw new Error('Im ZIP wurde keine DLL gefunden. Die Mod wurde nicht installiert.');
      const sourceDir = path.dirname(dll);
      const targetDir = path.join(gamePath, 'Mods', mod.id);
      fs.mkdirSync(path.dirname(targetDir), {recursive:true});
      const staging = targetDir + '.installing';
      fs.rmSync(staging,{recursive:true,force:true});
      fs.cpSync(sourceDir,staging,{recursive:true});
      fs.rmSync(targetDir,{recursive:true,force:true});
      fs.renameSync(staging,targetDir);
      return { ok:true, installedPath:targetDir };
    } catch (error) {
      return { ok:false, error:error?.message || 'Installation fehlgeschlagen.' };
    } finally { fs.rmSync(tempRoot,{recursive:true,force:true}); }
  });
  ipcMain.handle('plateup:uninstall-mod', async (_event, modId) => {
    if (!/^[a-z0-9][a-z0-9-]{1,60}$/i.test(modId || '')) return {ok:false,error:'Ungültige Mod-ID.'};
    const gamePath = readSettings().gamePath;
    if (!gamePath) return {ok:false,error:'Bitte zuerst den Spielordner auswählen.'};
    const target = path.join(gamePath,'Mods',modId);
    if (!target.startsWith(path.join(gamePath,'Mods') + path.sep)) return {ok:false,error:'Ungültiger Installationspfad.'};
    fs.rmSync(target,{recursive:true,force:true});
    return {ok:true};
  });
  ipcMain.handle('plateup:launch-game', async () => {
    const gamePath = readSettings().gamePath;
    const exe = gamePath && path.join(gamePath,'PlateUp.exe');
    if (!exe || !fs.existsSync(exe)) return {ok:false,error:'PlateUp.exe wurde nicht gefunden. Bitte den Spielordner auswählen.'};
    const { spawn } = require('node:child_process');
    const child = spawn(exe, [], {cwd:gamePath,detached:true,stdio:'ignore'});
    child.unref();
    return {ok:true};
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
