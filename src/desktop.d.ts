export {};
type DesktopState = { gamePath: string; executable: string; modsPath: string; detected: boolean; appDataPath: string };
type FolderResult = DesktopState | { canceled: boolean; error?: string };
declare global {
  interface Window {
    plateupDesktop?: {
      getState: () => Promise<DesktopState>;
      chooseGameFolder: () => Promise<FolderResult>;
      openFolder: (kind: 'game' | 'mods' | 'data') => Promise<{ ok: boolean; error?: string }>;
    };
  }
}
