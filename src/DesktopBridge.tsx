import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Folder, FolderOpen, HardDrive, RefreshCw, ShieldAlert, ShieldCheck, Wrench } from 'lucide-react';

type Check = { id: string; label: string; status: 'ok' | 'warning' | 'error'; detail: string };
type State = {
  gamePath: string;
  executable: string;
  modsPath: string;
  detected: boolean;
  appDataPath: string;
  checks: Check[];
  checkedAt: string;
};

export default function DesktopBridge() {
  const [state, setState] = useState<State | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const desktop = window.plateupDesktop;

  const refresh = useCallback(async () => {
    if (!desktop) return;
    setBusy(true);
    try {
      setState(await desktop.getState());
      setMessage('');
    } catch {
      setMessage('Systemprüfung fehlgeschlagen. Bitte starte PlateUpMods neu.');
    } finally {
      setBusy(false);
    }
  }, [desktop]);

  useEffect(() => { void refresh(); }, [refresh]);

  if (!desktop) return <section className="desktop-setup browser-mode">
    <div className="desktop-heading">
      <div><span className="eyebrow muted">LAUNCHER-DIAGNOSE</span><h2>Systemstatus</h2></div>
      <span className="desktop-status">Desktop-Zugriff fehlt</span>
    </div>
    <div className="diagnostics">
      <div className="diagnostic-row">
        <div className="diagnostic-icon warning"><ShieldAlert size={17}/></div>
        <div className="diagnostic-copy">
          <b>Windows-App-Schnittstelle nicht erreichbar</b>
          <span>Die Spielordner-Prüfung ist nur in der installierten PlateUpMods-Windows-App verfügbar. Falls du die EXE bereits gestartet hast, schließe den Launcher vollständig und installiere die aktuelle Version erneut.</span>
        </div>
        <span className="diagnostic-state warning">HINWEIS</span>
      </div>
    </div>
    <small className="diagnostic-footnote">Wenn diese Meldung in der installierten Windows-App erscheint, ist die Verbindung zwischen Oberfläche und Windows-Prüfung nicht geladen.</small>
  </section>;

  async function chooseFolder() {
    setBusy(true);
    setMessage('');
    try {
      const result = await desktop!.chooseGameFolder();
      if ('error' in result && result.error) setMessage(result.error);
      else if ('checks' in result) {
        setState(result);
        setMessage('Spielordner gespeichert und Systemprüfung aktualisiert.');
      }
    } catch {
      setMessage('Der Spielordner konnte nicht ausgewählt werden.');
    } finally {
      setBusy(false);
    }
  }

  async function openFolder(kind: 'game' | 'mods' | 'data') {
    try {
      const result = await desktop!.openFolder(kind);
      if (!result.ok) setMessage(result.error || 'Ordner konnte nicht geöffnet werden.');
      else if (kind === 'mods') await refresh();
    } catch {
      setMessage('Der Ordner konnte nicht geöffnet werden.');
    }
  }

  const errors = state?.checks.filter(check => check.status === 'error').length ?? 0;
  const warnings = state?.checks.filter(check => check.status === 'warning').length ?? 0;
  const overall = errors ? 'Fehler gefunden' : warnings ? 'Hinweise vorhanden' : 'Alles in Ordnung';

  return <section className="desktop-setup">
    <div className="desktop-heading">
      <div><span className="eyebrow muted">WINDOWS DESKTOP</span><h2>Deine Spielinstallation</h2></div>
      <span className={state?.detected ? 'desktop-status ready' : 'desktop-status'}>{state?.detected ? 'Spielordner verbunden' : 'Spielordner fehlt'}</span>
    </div>
    <p>Wähle den Ordner, in dem <b>PlateUp.exe</b> liegt. PlateUpMods merkt sich den Pfad auf diesem PC.</p>
    <div className="desktop-path"><FolderOpen size={17}/><span>{state?.gamePath || 'Noch kein Spielordner ausgewählt'}</span></div>
    <div className="desktop-actions">
      <button className="primary" onClick={chooseFolder} disabled={busy}><Folder size={15}/>{busy ? 'Bitte warten…' : 'Spielordner auswählen'}</button>
      <button className="secondary" onClick={() => openFolder('game')} disabled={!state?.detected}><HardDrive size={15}/>Spielordner öffnen</button>
      <button className="secondary" onClick={() => openFolder('mods')} disabled={!state?.detected}><FolderOpen size={15}/>Mods-Ordner öffnen</button>
      <button className="secondary" onClick={() => openFolder('data')}><ShieldCheck size={15}/>App-Daten</button>
    </div>

    <div className="diagnostics">
      <div className="diagnostics-heading">
        <div><span className="eyebrow muted">AUTOMATISCHE PRÜFUNG</span><h3><Wrench size={17}/> Systemstatus</h3></div>
        <div className="diagnostics-tools">
          <span className={errors ? 'diagnostic-summary has-error' : warnings ? 'diagnostic-summary has-warning' : 'diagnostic-summary'}>
            {state ? overall : 'Prüfung läuft…'}
          </span>
          <button className="diagnostic-refresh" onClick={() => void refresh()} disabled={busy} title="Erneut prüfen"><RefreshCw size={15} className={busy ? 'spinning' : ''}/>{busy ? 'Prüfe…' : 'Erneut prüfen'}</button>
        </div>
      </div>
      <div className="diagnostic-list">
        {state?.checks.map(check => <div className="diagnostic-row" key={check.id}>
          <div className={'diagnostic-icon ' + check.status}>
            {check.status === 'ok' ? <CheckCircle2 size={17}/> : check.status === 'error' ? <AlertCircle size={17}/> : <ShieldAlert size={17}/>}
          </div>
          <div className="diagnostic-copy"><b>{check.label}</b><span>{check.detail}</span></div>
          <span className={'diagnostic-state ' + check.status}>{check.status === 'ok' ? 'OK' : check.status === 'error' ? 'Fehler' : 'Hinweis'}</span>
        </div>)}
        {!state && <div className="diagnostic-loading">Systemstatus wird geladen…</div>}
      </div>
      <small className="diagnostic-footnote">Die Prüfung kontrolliert vorhandene Dateien und Ordner. BepInEx wird noch nicht automatisch installiert und Mod-Dateien werden noch nicht automatisch heruntergeladen.</small>
      {state?.checkedAt && <small className="diagnostic-time">Zuletzt geprüft: {new Date(state.checkedAt).toLocaleString('de-DE')}</small>}
    </div>

    <small className="desktop-hint"><RefreshCw size={13}/> Mod-Zielordner: {state?.modsPath || 'wird nach Auswahl des Spielordners angezeigt'}. Für diesen Ordner wird BepInEx verwendet.</small>
    {message && <small className="desktop-message">{message}</small>}
  </section>;
}
