import { createInitialDatabase } from './schema';

const DB_KEY = 'limbahku_db_v3';
const SUPABASE_CFG_KEY = 'limbahku_supabase_cfg_v1';

export function loadLocalDb() {
  try {
    const raw = window.localStorage.getItem(DB_KEY);
    if (!raw) {
      const seed = createInitialDatabase();
      window.localStorage.setItem(DB_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    return createInitialDatabase();
  }
}

export function saveLocalDb(db) {
  const next = { ...db, updatedAt: db.updatedAt || new Date().toISOString() };
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function resetLocalDb() {
  const seed = createInitialDatabase();
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(seed));
  } catch {
    // ignore
  }
  return seed;
}

export function getSupabaseConfig() {
  const envUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
  const envTable = import.meta.env.VITE_SUPABASE_TABLE?.trim() || 'limbahku_state';

  if (envUrl && envKey) {
    return {
      url: envUrl,
      anonKey: envKey,
      table: envTable,
      enabled: true,
      fromEnv: true,
    };
  }

  try {
    const raw = window.localStorage.getItem(SUPABASE_CFG_KEY);
    return raw
      ? { ...JSON.parse(raw), fromEnv: false }
      : { url: '', anonKey: '', table: 'limbahku_state', enabled: false, fromEnv: false };
  } catch {
    return { url: '', anonKey: '', table: 'limbahku_state', enabled: false, fromEnv: false };
  }
}

export function saveSupabaseConfig(cfg) {
  window.localStorage.setItem(SUPABASE_CFG_KEY, JSON.stringify(cfg));
}

function buildSupabaseHeaders(anonKey, extra = {}) {
  const headers = {
    apikey: anonKey,
    ...extra,
  };
  // Legacy anon keys are JWTs (start with eyJ...) and accept Authorization Bearer;
  // new sb_publishable_... keys use apikey header only.
  if (anonKey && !anonKey.startsWith('sb_publishable_')) {
    headers.Authorization = `Bearer ${anonKey}`;
  }
  return headers;
}

function normalizeSupabaseBaseUrl(url) {
  return String(url || '')
    .trim()
    .replace(/\/rest\/v1\/?$/i, '')
    .replace(/\/$/, '');
}

// Optional real cloud sync via Supabase REST API (no heavy SDK required)
export async function pushToSupabase(db, cfg) {
  if (!cfg?.enabled || !cfg?.url || !cfg?.anonKey) return { ok: false, skipped: true };
  const endpoint = `${normalizeSupabaseBaseUrl(cfg.url)}/rest/v1/${cfg.table || 'limbahku_state'}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: buildSupabaseHeaders(cfg.anonKey, {
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates',
    }),
    body: JSON.stringify({
      id: 'main',
      payload: db,
      updated_at: db.updatedAt || new Date().toISOString(),
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Supabase sync gagal (${res.status}): ${text}`);
  }
  return { ok: true };
}

export async function pullFromSupabase(cfg) {
  if (!cfg?.enabled || !cfg?.url || !cfg?.anonKey) return null;
  const endpoint = `${normalizeSupabaseBaseUrl(cfg.url)}/rest/v1/${cfg.table || 'limbahku_state'}?id=eq.main&select=payload,updated_at`;
  const res = await fetch(endpoint, {
    cache: 'no-store',
    headers: buildSupabaseHeaders(cfg.anonKey),
  });
  if (!res.ok) throw new Error(`Supabase fetch gagal (${res.status})`);
  const rows = await res.json();
  if (Array.isArray(rows) && rows[0]?.payload) {
    return rows[0].payload;
  }
  return null;
}
