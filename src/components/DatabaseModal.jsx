import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  Database,
  Download,
  RefreshCw,
  RotateCcw,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Badge, Button, inputClass } from './UI';

export function DatabaseModal({ open, onClose }) {
  const { db, supaCfg, syncStatus, syncError, configureSupabase, resetAllData, addToast } = useApp();
  const [url, setUrl] = useState(supaCfg.url || '');
  const [anonKey, setAnonKey] = useState(supaCfg.anonKey || '');
  const [table, setTable] = useState(supaCfg.table || 'limbahku_state');
  const [enabled, setEnabled] = useState(Boolean(supaCfg.enabled));
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `limbahku-database-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    addToast('Database berhasil diekspor ke file JSON!');
  };

  const handleSaveSupa = async (e) => {
    e.preventDefault();
    setSaving(true);
    await configureSupabase({
      url: url.trim(),
      anonKey: anonKey.trim(),
      table: table.trim() || 'limbahku_state',
      enabled,
    });
    setSaving(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="db-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl bg-[var(--surface)] text-[var(--ink)] shadow-2xl border border-[var(--line)]">
        <div className="flex items-center justify-between border-b border-[var(--line)] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 id="db-modal-title" className="font-display text-lg font-bold">
                Penyimpanan & Database
              </h2>
              <p className="text-xs text-[var(--muted)]">Data tersimpan persisten di perangkat & siap sinkron cloud</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)] cursor-pointer"
            aria-label="Tutup modal database"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <div className="rounded-xl border border-[var(--line)] bg-[var(--accent-soft)] p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[var(--accent-soft-ink)]">
                <CheckCircle2 className="h-4 w-4" />
                <span className="text-sm font-bold">Local Browser Database Aktif</span>
              </div>
              <Badge tone="emerald">Persisten</Badge>
            </div>
            <p className="mt-2 font-mono text-xs text-[var(--accent-soft-ink)]">
              {db.pickups.length} pickup · {db.transactions.length} transaksi · {db.notifications.length} notifikasi ·{' '}
              {new Date(db.updatedAt).toLocaleTimeString('id-ID')}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" className="text-xs" onClick={handleExport}>
                <Download className="h-3.5 w-3.5" /> Ekspor JSON
              </Button>
              <Button
                variant="danger"
                className="text-xs"
                onClick={() => {
                  resetAllData();
                  onClose();
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Data Demo
              </Button>
            </div>
          </div>

          <form onSubmit={handleSaveSupa} className="space-y-3 rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cloud className="h-4 w-4 text-[var(--accent)]" />
                <span className="text-sm font-bold">Sinkronisasi Cloud Supabase (Opsional)</span>
              </div>
              <Badge tone={syncStatus === 'synced' ? 'green' : syncStatus === 'error' ? 'red' : 'slate'}>
                {syncStatus === 'synced'
                  ? 'Tersinkron'
                  : syncStatus === 'syncing'
                  ? 'Menyinkron...'
                  : syncStatus === 'error'
                  ? 'Gagal'
                  : 'Mode Lokal'}
              </Badge>
            </div>

            {supaCfg.fromEnv && (
              <div className="rounded-lg bg-[var(--accent-soft)] border border-[var(--accent)]/30 p-3 text-xs text-[var(--accent-soft-ink)] font-semibold">
                Tersambung otomatis via Vercel Environment Variables · Live Sync Laptop ↔ HP aktif setiap 3 detik.
              </div>
            )}

            <label htmlFor="supa-enable" className="flex items-center gap-2.5 min-h-[44px] text-xs font-semibold cursor-pointer">
              <input
                id="supa-enable"
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="h-4 w-4 rounded border-[var(--line)] accent-[var(--accent)]"
              />
              Aktifkan sinkronisasi Supabase Cloud
            </label>

            {enabled && (
              <div className="space-y-3">
                <div>
                  <label htmlFor="supa-url" className="block text-xs font-semibold text-[var(--muted)] mb-1">
                    Supabase Project URL
                  </label>
                  <input
                    id="supa-url"
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://xyzcompany.supabase.co"
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="supa-key" className="block text-xs font-semibold text-[var(--muted)] mb-1">
                    Supabase Anon Key
                  </label>
                  <input
                    id="supa-key"
                    type="password"
                    value={anonKey}
                    onChange={(e) => setAnonKey(e.target.value)}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="supa-table" className="block text-xs font-semibold text-[var(--muted)] mb-1">
                    Nama Tabel
                  </label>
                  <input
                    id="supa-table"
                    type="text"
                    value={table}
                    onChange={(e) => setTable(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end pt-1">
              <Button type="submit" disabled={saving} className="text-xs">
                <RefreshCw className={`h-3.5 w-3.5 ${saving ? 'animate-spin' : ''}`} />
                {saving ? 'Menyimpan...' : 'Simpan Pengaturan DB'}
              </Button>
            </div>
          </form>

          {syncStatus === 'error' && (
            <div className="flex items-start gap-2 rounded-lg bg-[var(--danger-bg)] border border-[var(--danger-border)] p-3 text-xs text-[var(--danger-ink)]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div className="space-y-1 min-w-0 break-words">
                <div className="font-bold">Detail Error Koneksi Supabase:</div>
                <div className="font-mono text-[11px]">
                  {syncError || 'Pastikan tabel limbahku_state sudah dibuat di SQL Editor dan RLS dinonaktifkan.'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
