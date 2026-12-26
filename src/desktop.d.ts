export {};
type DiagnosticCheck = { id: string; label: string; status: 'ok' | 'warning' | 'error'; detail: string };
type DesktopState = {
  gamePath: string;
  executable: string;
  modsPath: string;
  detected: boolean;
  appDataPath: string;
  checks: DiagnosticCheck[];
  checkedAt: string;
};
type FolderResult = DesktopState | { canceled: boolean; error?: string };
type UpdateStatus = {
  status: 'checking' | 'available' | 'downloading' | 'downloaded' | 'current' | 'error' | 'dev' | 'idle';
  version?: string;
  percent?: number;
  message?: string;
};
declare global {
  interface Window {
    plateupDesktop?: {
      getState: () => Promise<DesktopState>;
      installMod: (mod: {id:string;package_url:string}) => Promise<{ok:boolean;error?:string;installedPath?:string}>;
      uninstallMod: (modId:string) => Promise<{ok:boolean;error?:string}>;
      launchGame: () => Promise<{ok:boolean;error?:string}>;
      chooseGameFolder: () => Promise<FolderResult>;
      openFolder: (kind: 'game' | 'mods' | 'data') => Promise<{ ok: boolean; error?: string }>;
      openExternal: (url: string) => Promise<{ ok: boolean; error?: string }>;
      checkForUpdates: () => Promise<UpdateStatus>;
      installUpdate: () => Promise<{ ok: boolean }>;
      onUpdateStatus: (callback: (status: UpdateStatus) => void) => () => void;
    };
  }
}
