import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  Calculator,
  Clock,
  Crown,
  Database,
  Home,
  Inbox,
  Landmark,
  ListChecks,
  LogOut,
  PlusCircle,
  SlidersHorizontal,
  Sprout,
  Store,
  Truck,
  User,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Badge, BrandMark, BrandWordmark, ThemeToggle } from './UI';
import { DatabaseModal } from './DatabaseModal';

const NAV_BY_ROLE = {
  restoran: [
    { id: 'dashboard', label: 'Dashboard', short: 'Home', icon: Home },
    { id: 'setor', label: 'Setor Sampah', short: 'Setor', icon: PlusCircle },
    { id: 'tracking', label: 'Live Tracking', short: 'Track', icon: Truck },
    { id: 'history', label: 'Riwayat Setoran', short: 'History', icon: Clock },
    { id: 'dampak', label: 'Dampak & Badge', short: 'Dampak', icon: Award },
    { id: 'keuntungan', label: 'Keuntungan', short: 'Untung', icon: Wallet },
    { id: 'pro', label: 'LimbahKu Pro', short: 'Pro', icon: Crown },
    { id: 'profil', label: 'Profil Restoran', short: 'Profil', icon: User },
  ],
  driver: [
    { id: 'dashboard', label: 'Dashboard Driver', short: 'Home', icon: Home },
    { id: 'daftar', label: 'Daftar Pickup', short: 'Pickup', icon: ListChecks },
    { id: 'workflow', label: 'Proses Pickup', short: 'Proses', icon: Truck },
    { id: 'history', label: 'Riwayat', short: 'History', icon: Clock },
    { id: 'keuntungan', label: 'Pendapatan', short: 'Saldo', icon: Wallet },
    { id: 'pro', label: 'Driver Pro', short: 'Pro', icon: Crown },
    { id: 'profil', label: 'Profil Driver', short: 'Profil', icon: User },
  ],
  petani: [
    { id: 'dashboard', label: 'Dashboard Mitra', short: 'Home', icon: Home },
    { id: 'masuk', label: 'Pengiriman Masuk', short: 'Masuk', icon: Inbox },
    { id: 'pasokan', label: 'Dashboard Pasokan', short: 'Pasokan', icon: BarChart3 },
    { id: 'kapasitas', label: 'Atur Kapasitas', short: 'Kapasitas', icon: SlidersHorizontal },
    { id: 'history', label: 'Riwayat', short: 'History', icon: Clock },
    { id: 'keuntungan', label: 'Keuntungan', short: 'Profit', icon: Wallet },
    { id: 'pro', label: 'Pengolah Pro', short: 'Pro', icon: Crown },
    { id: 'profil', label: 'Profil Mitra', short: 'Profil', icon: User },
  ],
  admin: [
    { id: 'dashboard', label: 'Profit Platform', short: 'Profit', icon: Landmark },
    { id: 'audit', label: 'Audit Per Pickup', short: 'Audit', icon: ListChecks },
    { id: 'simulasi', label: 'Simulasi Bisnis', short: 'Simulasi', icon: Calculator },
  ],
};

const MOBILE_NAV_IDS = {
  restoran: ['dashboard', 'setor', 'keuntungan', 'pro', 'profil'],
  driver: ['dashboard', 'daftar', 'keuntungan', 'pro', 'profil'],
  petani: ['dashboard', 'masuk', 'keuntungan', 'pro', 'profil'],
  admin: ['dashboard', 'audit', 'simulasi'],
};

const ROLE_INFO = {
  restoran: { label: 'Restoran', icon: Store },
  driver: { label: 'Driver', icon: Truck },
  petani: { label: 'Petani Maggot', icon: Sprout },
  admin: { label: 'Admin Platform', icon: Landmark },
};

export function AppShell({ children }) {
  const {
    db,
    theme,
    toggleTheme,
    activeRole,
    activePage,
    setActivePage,
    switchRole,
    logout,
    unreadCount,
    syncStatus,
    toasts,
  } = useApp();
  const [dbModalOpen, setDbModalOpen] = useState(false);

  const user = db.users[activeRole];
  const navItems = NAV_BY_ROLE[activeRole];
  const mobileNavItems = MOBILE_NAV_IDS[activeRole]
    .map((id) => navItems.find((n) => n.id === id))
    .filter(Boolean);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col lg:flex-row">
      <a className="skip-link" href="#workspace-main">
        Langsung ke konten
      </a>

      {/* DESKTOP FIXED SIDEBAR */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-[var(--line)] bg-[var(--surface)] z-30">
        <div className="flex items-center justify-between px-5 h-[72px] border-b border-[var(--line)]">
          <div className="flex items-center gap-2.5">
            <BrandMark size={34} />
            <div>
              <BrandWordmark className="text-lg text-[var(--ink)] block leading-none" />
              <span className="font-mono text-[10px] text-[var(--muted)]">OPS PLATFORM</span>
            </div>
          </div>
          {user.isPro && <Badge tone="gold">PRO</Badge>}
        </div>

        {/* Role Switcher inside Sidebar */}
        <div className="px-4 pt-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)] mb-2 px-1">
            Peran Aktif (Live Sync)
          </p>
          <div role="tablist" aria-label="Ganti Peran" className="grid grid-cols-2 gap-1 rounded-lg bg-[var(--surface-alt)] p-1 border border-[var(--line)]">
            {['restoran', 'driver', 'petani', 'admin'].map((roleKey) => {
              const active = activeRole === roleKey;
              return (
                <button
                  key={roleKey}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => switchRole(roleKey)}
                  className={`min-h-[36px] rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)]'
                  }`}
                >
                  {roleKey === 'restoran'
                    ? 'Restoran'
                    : roleKey === 'driver'
                    ? 'Driver'
                    : roleKey === 'petani'
                    ? 'Petani'
                    : 'Admin App'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Navigasi utama" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            const isProItem = item.id === 'pro';
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActivePage(item.id)}
                className={`w-full min-h-[44px] flex items-center justify-between gap-3 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? isProItem
                      ? 'bg-[var(--pro-bg)] text-[var(--pro-ink)] border border-[var(--pro-border)]'
                      : 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]'
                    : 'text-[var(--muted)] hover:bg-[var(--surface-alt)] hover:text-[var(--ink)]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 ${
                      active
                        ? isProItem
                          ? 'text-[var(--pro-ink)]'
                          : 'text-[var(--accent-soft-ink)]'
                        : 'text-[var(--muted)]'
                    }`}
                  />
                  {item.label}
                </span>
                {isProItem && !user.isPro && (
                  <span className="font-mono rounded px-1.5 py-0.5 text-[10px] font-bold bg-[var(--pro-bg)] text-[var(--pro-ink)]">
                    PRO
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Theme, Database & Logout Controls */}
        <div className="border-t border-[var(--line)] p-4 space-y-2">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <button
            type="button"
            onClick={() => setDbModalOpen(true)}
            className="w-full min-h-[44px] flex items-center justify-between rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Database className="h-4 w-4 text-[var(--accent)]" />
              <span className="font-mono">{syncStatus === 'synced' ? 'Supabase DB' : 'Local DB'}</span>
            </span>
            <span className="live-dot h-2 w-2 rounded-full bg-[var(--accent)]" />
          </button>
          <button
            type="button"
            onClick={logout}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold text-[var(--danger-ink)] hover:bg-[var(--danger-bg)] transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" /> Keluar Akun
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT WRAPPER */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* TOP HEADER */}
        <header className="no-print sticky top-0 z-20 border-b border-[var(--line)] bg-[var(--surface)]">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 h-[64px] lg:h-[72px] sm:px-6">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="lg:hidden">
                <BrandMark size={30} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-display text-base sm:text-lg font-bold text-[var(--ink)] truncate">
                    {user.name}
                  </span>
                  {user.isPro && <Badge tone="gold">PRO</Badge>}
                </div>
                <p className="font-mono text-[11px] text-[var(--muted)] truncate">
                  {ROLE_INFO[activeRole].label} · {user.status}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="mobile-role-select" className="sr-only">
                Ganti Peran
              </label>
              <select
                id="mobile-role-select"
                value={activeRole}
                onChange={(e) => switchRole(e.target.value)}
                className="lg:hidden min-h-[44px] rounded-lg border border-[var(--line)] bg-[var(--bg)] px-2.5 text-xs font-semibold text-[var(--ink)] cursor-pointer"
              >
                <option value="restoran">Restoran</option>
                <option value="driver">Driver</option>
                <option value="petani">Petani</option>
                <option value="admin">Admin App</option>
              </select>

              <div className="lg:hidden">
                <ThemeToggle theme={theme} onToggle={toggleTheme} compact />
              </div>

              <button
                type="button"
                onClick={() => setDbModalOpen(true)}
                className="lg:hidden flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--accent)] hover:bg-[var(--surface-alt)] cursor-pointer"
                aria-label="Pengaturan Database"
              >
                <Database className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setActivePage('notifikasi')}
                className="relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-alt)] cursor-pointer"
                aria-label="Notifikasi"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="font-mono absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-700 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* PAGE BODY */}
        <main id="workspace-main" className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 pb-28 lg:px-8 lg:py-8 lg:pb-12">
          {children}
        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION */}
      <nav aria-label="Navigasi bawah" className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--line)] bg-[var(--surface)]">
        <div className={`mx-auto grid max-w-md ${mobileNavItems.length === 3 ? 'grid-cols-3' : 'grid-cols-5'} px-1 py-1.5`}>
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActivePage(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-lg transition-colors cursor-pointer ${
                  active ? 'text-[var(--accent)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {active && <span className="absolute top-0 left-3 right-3 h-0.5 rounded-full bg-[var(--accent)]" />}
                <Icon className={`h-5 w-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
                <span className={`text-[11px] ${active ? 'font-bold' : 'font-medium'}`}>{item.short}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* TOAST NOTIFICATIONS */}
      <div role="status" aria-live="polite" className="no-print fixed bottom-20 lg:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rounded-lg px-4 py-3 text-xs font-semibold shadow-lg border ${
              t.tone === 'red'
                ? 'bg-red-800 text-white border-red-700'
                : t.tone === 'amber'
                ? 'bg-amber-900 text-amber-50 border-amber-700'
                : 'bg-[var(--cmd-bg)] text-[var(--cmd-ink)] border-[var(--line)]'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>

      <DatabaseModal open={dbModalOpen} onClose={() => setDbModalOpen(false)} />
    </div>
  );
}
