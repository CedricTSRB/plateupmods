import { useEffect, useState } from 'react';
import { Folder, FolderOpen, HardDrive, RefreshCw, ShieldCheck } from 'lucide-react';

type State = { gamePath: string; executable: string; modsPath: string; detected: boolean; appDataPath: string };

export default function DesktopBridge() {
  const [state, setState] = useState<State | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const desktop = window.plateupDesktop;

  useEffect(() => {
    if (desktop) desktop.getState().then(setState).catch(() => setMessage('Desktop-Status konnte nicht geladen werden.'));
  }, []);

  if (!desktop) return null;

  async function chooseFolder() {
    setBusy(true); setMessage('');
    try {
      const result = await desktop!.chooseGameFolder();
      if ('error' in result && result.error) setMessage(result.error);
      else if ('gamePath' in result) { setState(result); setMessage('PlateUp!-Spielordner wurde gespeichert.'); }
    } catch { setMessage('Der Spielordner konnte nicht ausgewählt werden.'); }
    finally { setBusy(false); }
  }
  async function openFolder(kind: 'game' | 'mods' | 'data') {
    const result = await desktop!.openFolder(kind);
    if (!result.ok) setMessage(result.error || 'Ordner konnte nicht geöffnet werden.');
  }

  return <section className="desktop-setup">
    <div className="desktop-heading"><div><span className="eyebrow muted">WINDOWS DESKTOP</span><h2>Deine Spielinstallation</h2></div><span className={state?.detected ? 'desktop-status ready' : 'desktop-status'}>{state?.detected ? 'Spielordner verbunden' : 'Spielordner fehlt'}</span></div>
    <p>Wähle den Ordner, in dem <b>PlateUp.exe</b> liegt. PlateUpMods merkt sich den Pfad auf diesem PC.</p>
    <div className="desktop-path"><FolderOpen size={17}/><span>{state?.gamePath || 'Noch kein Spielordner ausgewählt'}</span></div>
    <div className="desktop-actions">
      <button className="primary" onClick={chooseFolder} disabled={busy}><Folder size={15}/>{busy ? 'Bitte warten…' : 'Spielordner auswählen'}</button>
      <button className="secondary" onClick={() => openFolder('game')} disabled={!state?.detected}><HardDrive size={15}/>Spielordner öffnen</button>
      <button className="secondary" onClick={() => openFolder('mods')} disabled={!state?.detected}><FolderOpen size={15}/>Mods-Ordner öffnen</button>
      <button className="secondary" onClick={() => openFolder('data')}><ShieldCheck size={15}/>App-Daten</button>
    </div>
    <small className="desktop-hint"><RefreshCw size={13}/> Mod-Zielordner: {state?.modsPath || 'wird nach Auswahl des Spielordners angezeigt'}. Für diesen Ordner wird BepInEx verwendet.</small>
    {message && <small className="desktop-message">{message}</small>}
  </section>;
}
