import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, FolderOpen, RefreshCw, ShieldAlert, Utensils } from 'lucide-react';
import App from './App';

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
  const desktop = window.plateupDesktop;
  const [state, setState] = useState<State | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updateStatus, setUpdateStatus] = useState<{ status: string; version?: string; percent?: number; message?: string } | null>(null);

  const refresh = useCallback(async () => {
    if (!desktop) { setLoading(false); return; }
    setBusy(true);
    try {
      const next = await desktop.getState();
      setState(next);
      setMessage('');
    } catch {
      setMessage('Die Windows-Schnittstelle konnte nicht geladen werden. Bitte PlateUpMods vollständig schließen und erneut starten.');
    } finally {
      setBusy(false);
      setLoading(false);
    }
  }, [desktop]);

  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => {
    if (!desktop) return;
    return desktop.onUpdateStatus(status => setUpdateStatus(status));
  }, [desktop]);

  async function chooseFolder() {
    if (!desktop) return;
    setBusy(true);
    setMessage('');
    try {
      const result = await desktop.chooseGameFolder();
      if ('error' in result && result.error) setMessage(result.error);
      else if ('checks' in result) {
        setState(result);
        setMessage('PlateUp!-Spielordner erfolgreich verbunden.');
      } else if ('canceled' in result && result.canceled) {
        setMessage('Ordnerauswahl abgebrochen. Du kannst sie jederzeit erneut öffnen.');
      }
    } catch {
      setMessage('Der Spielordner konnte nicht ausgewählt werden. Bitte versuche es erneut.');
    } finally {
      setBusy(false);
    }
  }

  const updateNotice = updateStatus && ['available', 'downloading', 'downloaded', 'error'].includes(updateStatus.status);
  if (state?.detected) return <>
    <App />
    {updateNotice && <aside className="update-notice">
      <div className="update-notice-icon"><RefreshCw size={18}/></div>
      <div className="update-notice-copy"><b>{updateStatus.status === 'downloaded' ? 'Update ist bereit' : updateStatus.status === 'error' ? 'Update-Problem' : 'PlateUpMods aktualisiert sich'}</b><span>{updateStatus.message || (updateStatus.version ? 'Version ' + updateStatus.version : 'Update wird verarbeitet.')}</span>
      {updateStatus.status === 'downloading' && <div className="update-progress"><span style={{ width: (updateStatus.percent || 0) + '%' }}/></div>}</div>
      {updateStatus.status === 'downloaded' && <button onClick={() => void desktop?.installUpdate()}>Jetzt neu starten</button>}
      <button className="update-dismiss" aria-label="Schließen" onClick={() => setUpdateStatus(null)}>×</button>
    </aside>}
  </>;

  return <main className="setup-screen">
    <div className="setup-top"><div className="setup-brand"><span className="setup-brand-icon"><Utensils size={23}/></span><span><b>PlateUp<span>Mods</span></b><small>THE MOD KITCHEN</small></span></div><span className="setup-step">ERSTEINRICHTUNG · 1 VON 1</span></div>
    <section className="setup-card">
      <div className="setup-symbol"><FolderOpen size={31}/></div>
      <span className="eyebrow">WILLKOMMEN BEI PLATEUPMODS</span>
      <h1>Verbinde dein<br/><em>PlateUp! Spiel.</em></h1>
      <p className="setup-intro">Bevor du Mods verwalten kannst, muss PlateUpMods wissen, wo PlateUp! auf deinem PC installiert ist. Das funktioniert auch mit der Epic-Games-Version.</p>
      <div className="setup-instruction"><div className="setup-instruction-icon"><FolderOpen size={18}/></div><div><b>Spielordner auswählen</b><span>Wähle den Ordner aus, in dem sich die Datei <code>PlateUp.exe</code> befindet – nicht den übergeordneten Epic-Games-Ordner.</span></div></div>
      {state?.gamePath && <div className="setup-path"><b>Zuletzt gespeicherter Pfad</b><span>{state.gamePath}</span></div>}
      <button className="setup-connect" onClick={chooseFolder} disabled={!desktop || busy}>
        <FolderOpen size={18}/>{busy ? 'Ordner wird geprüft…' : state?.gamePath ? 'Spielordner erneut auswählen' : 'PlateUp!-Spielordner verbinden'}
      </button>
      {loading && <div className="setup-message">Launcher wird vorbereitet…</div>}
      {!desktop && !loading && <div className="setup-error"><ShieldAlert size={17}/><span>Die Windows-App-Schnittstelle ist nicht verfügbar. Öffne bitte die installierte PlateUpMods-EXE und nicht die GitHub-Webseite oder Browser-Vorschau.</span></div>}
      {message && <div className="setup-error"><AlertCircle size={17}/><span>{message}</span></div>}
      <div className="setup-checks">
        <div><CheckCircle2 size={16}/>Der Pfad wird lokal auf deinem PC gespeichert.</div>
        <div><CheckCircle2 size={16}/>Du musst den Ordner nur einmal verbinden.</div>
        <div><CheckCircle2 size={16}/>Epic-Games-Installationen werden unterstützt.</div>
      </div>
      {state?.checks?.length ? <div className="setup-diagnostics"><b>Letzte Prüfung</b>{state.checks.map(check => <div key={check.id}><span>{check.status === 'ok' ? <CheckCircle2 size={14}/> : <ShieldAlert size={14}/>} {check.label}</span><small>{check.detail}</small></div>)}</div> : null}
      <button className="setup-refresh" onClick={() => void refresh()} disabled={busy}><RefreshCw size={14}/> Status erneut prüfen</button>
      {updateStatus?.status === 'downloaded' && <div className="setup-message">Ein Launcher-Update ist heruntergeladen und wird beim Beenden installiert.</div>}
    </section>
    <div className="setup-footer">PlateUpMods · Community-Projekt · Nicht mit den Entwicklern von PlateUp! verbunden</div>
  </main>;
}
