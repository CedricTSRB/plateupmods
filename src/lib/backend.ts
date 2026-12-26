import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type BackendConfig = { url: string; key: string };
const STORAGE_KEY = 'plateupmods.backend.config';

export function readBackendConfig(): BackendConfig {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved) as BackendConfig;
  } catch { /* ignore invalid local config */ }
  return {
    url: import.meta.env.VITE_SUPABASE_URL || '',
    key: import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || ''
  };
}

export function saveBackendConfig(config: BackendConfig) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({
    url: config.url.trim().replace(/\/$/, ''),
    key: config.key.trim()
  }));
}

export function createBackend(config: BackendConfig): SupabaseClient | null {
  if (!config.url || !config.key) return null;
  try {
    const url = new URL(config.url);
    if (url.protocol !== 'https:' && url.hostname !== 'localhost') return null;
    return createClient(config.url, config.key, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
  } catch {
    return null;
  }
}

export function formatError(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'object' && error && 'message' in error) return String((error as {message: unknown}).message);
  return 'Unbekannter Fehler. Bitte versuche es erneut.';
}
