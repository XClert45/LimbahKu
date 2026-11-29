import React, { useState } from 'react';
import { ArrowRight, Database, Sprout, Store, Truck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Badge, BrandMark, BrandWordmark, Button, ThemeToggle, inputClass } from '../components/UI';

const ROLES = [
  {
    key: 'restoran',
    short: 'Restoran',
    title: 'Restoran & Kuliner',
    metric: '184,3 kg · 14 pickup',
    desc: 'Jadwalkan pickup rutin, konfirmasi berat timbangan driver, dan pantau reduksi CO2.',
    cta: 'Coba Alur Restoran',
    icon: Store,
    defaultEmail: 'restoran.jayaabadi@email.com',
  },
  {
    key: 'driver',
    short: 'Driver',
    title: 'Driver Transporter',
    metric: '4 pickup/hari · Rp 3,84 jt',
    desc: 'Terima order baru, navigasi ke dapur, timbang di lokasi, dan cairkan komisi.',
    cta: 'Coba Alur Driver',
    icon: Truck,
    defaultEmail: 'budi.transporter@email.com',
  },
  {
    key: 'petani',
    short: 'Petani',
    title: 'Petani Maggot BSF',
    metric: '248,5 kg/bln · Sisa 28 kg',
    desc: 'Atur batas kapasitas harian, cek kondisi sampah masuk, dan pantau profit BSF.',
    cta: 'Coba Alur Petani',
    icon: Sprout,
    defaultEmail: 'maggotjaya@email.com',
  },
];

const PREVIEW_TABS = {
  restoran: {
    code: 'LMB-2026-089 · Tahap 5/9',
    status: 'Sedang Ditimbang',
    kpis: [
      { label: 'Estimasi', val: '15,0 kg' },
      { label: 'Aktual', val: '13,8 kg', accent: true },
      { label: 'Reduksi CO2', val: '34,5 kg' },
    ],
    rows: [
      ['Restoran Asal', 'Restoran Jaya Abadi'],
      ['Driver', 'Pak Budi · B 9241 KLM'],
      ['Pengolah', 'Peternak Maggot Jaya'],
      ['Insentif', '+Rp 41.400'],
    ],
  },
  driver: {
    code: 'DRV-042 · Pickup Aktif',
    status: 'Di Lokasi Restoran',
    kpis: [
      { label: 'Hari Ini', val: '4 Pickup' },
      { label: 'Timbangan', val: '13,8 kg', accent: true },
      { label: 'Komisi', val: 'Rp 41,5rb' },
    ],
    rows: [
      ['Lokasi Jemput', 'Jl. Merdeka, Bandung'],
      ['Jenis Sampah', 'Sisa Makanan · 2 Tong'],
      ['Tujuan Antar', 'Maggot Jaya · Lembang'],
      ['Jarak Rute', '5,2 km · 14 menit'],
    ],
  },
  petani: {
    code: 'FRM-007 · Pasokan Masuk',
    status: 'Sisa 28 / 100 kg',
    kpis: [
      { label: 'Bulan Ini', val: '248,5 kg' },
      { label: 'Masuk', val: '13,8 kg', accent: true },
      { label: 'Est. Profit', val: 'Rp 6,25 jt' },
    ],
    rows: [
      ['Pengirim', 'Restoran Jaya Abadi'],
      ['Transporter', 'Pak Budi Santoso'],
      ['Terisi Hari Ini', '72,0 kg / 100 kg'],
      ['Hasil Olah', 'Fresh Maggot & Kasgot'],
    ],
  },
};

export function AuthPage() {
  const { theme, toggleTheme, loginAs } = useApp();
  const [previewRole, setPreviewRole] = useState('restoran');
  const [mode, setMode] = useState('login');
  const [selectedRole, setSelectedRole] = useState('restoran');
  const [email, setEmail] = useState('restoran.jayaabadi@email.com');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('limbahku2026');
  const [formStatus, setFormStatus] = useState('');

  const activePreview = PREVIEW_TABS[previewRole];

  const handleSelectRole = (rKey) => {
    setSelectedRole(rKey);
    const found = ROLES.find((r) => r.key === rKey);
    if (found) setEmail(found.defaultEmail);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormStatus(`Mengautentikasi akun ${selectedRole}...`);
    loginAs(selectedRole, mode === 'register' && name.trim() ? name.trim() : undefined);
  };

  return (
    <>
      <header className="nav fixed top-0 inset-x-0 z-30 h-[var(--nav-h)] border-b border-[var(--line)] bg-[var(--bg)]">
        <div className="wrap h-full flex items-center justify-between gap-4">
          <a className="skip-link" href="#top">
            Langsung ke konten
          </a>

          <a href="#top" className="inline-flex items-center gap-2.5 min-h-[44px] text-base font-bold text-[var(--ink)] no-underline">
            <BrandMark size={34} />
            <BrandWordmark className="text-lg" />
          </a>

          <nav aria-label="Navigasi halaman" className="hidden md:flex items-center gap-7 text-sm font-medium">
            <a href="#alur" className="min-h-[44px] inline-flex items-center text-[var(--muted)] hover:text-[var(--ink)] transition-colors">
              Peran
            </a>
            <a href="#masuk" className="min-h-[44px] inline-flex items-center text-[var(--muted)] hover:text-[var(--ink)] transition-colors">
              Masuk
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle theme={theme} onToggle={toggleTheme} compact />
            <Button onClick={() => loginAs('restoran')} className="px-4 text-sm">
              Buka Demo Restoran
            </Button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* SECTION 1: HERO (100SVH, SINGLE H1, TOP-ALIGNED SPLIT, LIVE APP-FRAME) */}
        <section className="landing-hero bg-[var(--bg)]" data-enter>
          <div className="wrap">
            <div className="hero-text grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Cols 1-5 */}
              <div className="lg:col-span-5 space-y-5">
                <p className="font-mono text-xs font-medium text-[var(--muted)]">
                  184,3 kg tersalurkan · 9 tahap tracking · timbang di lokasi
                </p>

                <h1 className="font-display text-[34px] sm:text-[44px] lg:text-[48px] font-bold leading-[1.06] text-[var(--ink)]">
                  Kelola sampah organik dari dapur ke maggot.
                </h1>

                <p className="text-base leading-relaxed text-[var(--ink)] max-w-md">
                  Platform operasional untuk penjemputan terjadwal, timbang aktual di lokasi, dan laporan keuntungan otomatis.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <Button onClick={() => loginAs('restoran')} className="w-full sm:w-auto px-5">
                    Buka Demo Restoran <ArrowRight className="h-4 w-4" />
                  </Button>
                  <a
                    href="#masuk"
                    className="inline-flex items-center justify-center min-h-[44px] rounded-lg border border-[var(--line)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] hover:bg-[var(--surface-alt)] hover:border-[var(--ink)] transition-colors no-underline w-full sm:w-auto"
                  >
                    Masuk ke Akun
                  </a>
                </div>
              </div>

              {/* Right: Cols 6-12 (Split k=5) — LIVE INTERACTIVE APP-FRAME */}
              <div
                data-visual="app-frame"
                className="app-frame lg:col-span-7 rounded-xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--surface-alt)] px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="live-dot h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
                    <span className="font-mono text-xs font-semibold text-[var(--ink)]">{activePreview.code}</span>
                  </div>
                  <div role="tablist" aria-label="Pratinjau peran" className="inline-flex gap-1 rounded-lg bg-[var(--bg)] p-1 border border-[var(--line)]">
                    {['restoran', 'driver', 'petani'].map((rk) => {
                      const active = previewRole === rk;
                      return (
                        <button
                          key={rk}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setPreviewRole(rk)}
                          className={`min-h-[36px] px-2.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                              : 'text-[var(--muted)] hover:text-[var(--ink)]'
                          }`}
                        >
                          {rk === 'restoran' ? 'Restoran' : rk === 'driver' ? 'Driver' : 'Petani'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Embedded Telemetry Visual SVG */}
                <svg
                  viewBox="0 0 640 132"
                  className="w-full h-28 sm:h-32 border-b border-[var(--line)] block"
                  fill="none"
                  role="img"
                  aria-label="Diagram alur penyaluran sampah organik real-time LimbahKu"
                >
                  <rect width="640" height="132" fill="var(--cmd-bg)" />
                  <path d="M96 66 H544" stroke="var(--cmd-line)" strokeWidth="2" strokeDasharray="6 6" />
                  <path d="M96 66 H380" stroke="var(--cmd-accent)" strokeWidth="3" />
                  <circle cx="96" cy="66" r="18" fill="var(--accent)" />
                  <text x="96" y="70" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="monospace">01</text>
                  <text x="96" y="106" textAnchor="middle" fill="#F5F7F5" fontSize="12" fontWeight="600">Restoran</text>
                  <circle cx="320" cy="66" r="18" fill="var(--accent)" />
                  <text x="320" y="70" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700" fontFamily="monospace">05</text>
                  <text x="320" y="106" textAnchor="middle" fill="#4ADE80" fontSize="12" fontWeight="600">Timbang 13,8 kg</text>
                  <circle cx="544" cy="66" r="18" fill="#1C2320" stroke="#4ADE80" strokeWidth="2" />
                  <text x="544" y="70" textAnchor="middle" fill="#F5F7F5" fontSize="11" fontWeight="700" fontFamily="monospace">09</text>
                  <text x="544" y="106" textAnchor="middle" fill="#A1AFA6" fontSize="12" fontWeight="600">Maggot BSF</text>
                </svg>

                <div className="p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--muted)]">Ringkasan Operasional Langsung</span>
                    <Badge tone="emerald">{activePreview.status}</Badge>
                  </div>

                  <div className="flex gap-3">
                    {activePreview.kpis.map((item) => (
                      <div
                        key={item.label}
                        className={`flex-1 rounded-lg border p-3 ${
                          item.accent
                            ? 'bg-[var(--cmd-bg)] text-[var(--cmd-ink)] border-[var(--line)]'
                            : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)]'
                        }`}
                      >
                        <div className={`text-xs ${item.accent ? 'text-[var(--cmd-muted)]' : 'text-[var(--muted)]'}`}>
                          {item.label}
                        </div>
                        <div className={`font-mono text-base sm:text-lg font-bold mt-0.5 ${item.accent ? 'text-[var(--cmd-accent)]' : ''}`}>
                          {item.val}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="divide-y divide-[var(--line)] border-t border-[var(--line)] text-sm">
                    {activePreview.rows.map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between py-2">
                        <span className="text-[var(--muted)]">{k}</span>
                        <span className="font-mono font-semibold text-[var(--ink)]">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: THREE ROLES */}
        <section id="alur" className="landing-section bg-[var(--surface)] border-t border-[var(--line)]">
          <div className="wrap space-y-8">
            <div className="max-w-2xl space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink)]">
                Peran terhubung dalam satu database.
              </h2>
              <p className="text-base text-[var(--ink)]">
                Satu pickup dari dapur langsung mengalir ke driver dan memperbarui pasokan peternak maggot.
              </p>
            </div>

            {/* Visual Flow Diagram */}
            <div data-visual="flow-diagram" className="rounded-xl border border-[var(--line)] bg-[var(--bg)] overflow-hidden">
              <svg
                viewBox="0 0 1200 136"
                className="w-full h-24 sm:h-28 block"
                fill="none"
                role="img"
                aria-label="Alur data terpadu Restoran ke Driver ke Petani Maggot dan Laporan Digital"
              >
                <rect width="1200" height="136" fill="var(--bg)" />
                <line x1="150" y1="68" x2="1050" y2="68" stroke="var(--line)" strokeWidth="2" strokeDasharray="8 6" />
                <rect x="60" y="38" width="210" height="60" rx="10" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" />
                <text x="165" y="64" textAnchor="middle" fill="var(--ink)" fontSize="14" fontWeight="700">1. Setor Sampah</text>
                <text x="165" y="84" textAnchor="middle" fill="var(--muted)" fontSize="12" fontFamily="monospace">Restoran · Est. kg</text>

                <rect x="370" y="38" width="210" height="60" rx="10" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2" />
                <text x="475" y="64" textAnchor="middle" fill="var(--ink)" fontSize="14" fontWeight="700">2. Timbang Lokasi</text>
                <text x="475" y="84" textAnchor="middle" fill="var(--accent)" fontSize="12" fontFamily="monospace">Driver · Berat Aktual</text>

                <rect x="680" y="38" width="210" height="60" rx="10" fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" />
                <text x="785" y="64" textAnchor="middle" fill="var(--ink)" fontSize="14" fontWeight="700">3. Konfirmasi Olah</text>
                <text x="785" y="84" textAnchor="middle" fill="var(--muted)" fontSize="12" fontFamily="monospace">Petani · Kapasitas</text>

                <rect x="960" y="38" width="180" height="60" rx="10" fill="var(--cmd-bg)" />
                <text x="1050" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700">4. Profit & CO2</text>
                <text x="1050" y="84" textAnchor="middle" fill="#4ADE80" fontSize="12" fontFamily="monospace">Auto Laporan</text>
              </svg>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {ROLES.map((r) => {
                const Icon = r.icon;
                return (
                  <div
                    key={r.key}
                    className="card-lift flex flex-col justify-between gap-5 rounded-xl border border-[var(--line)] bg-[var(--bg)] p-6"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="font-mono text-xs font-semibold text-[var(--muted)]">{r.metric}</span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-[var(--ink)]">{r.title}</h3>
                      <p className="text-base leading-relaxed text-[var(--ink)]">{r.desc}</p>
                    </div>
                    <Button variant="outline" className="w-full" onClick={() => loginAs(r.key)}>
                      {r.cta} <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 3: LOGIN & REGISTER */}
        <section id="masuk" className="landing-section bg-[var(--bg)] border-t border-[var(--line)]">
          <div className="wrap">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Cols 1-5 */}
              <div className="lg:col-span-5 space-y-5">
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--ink)]">
                  {mode === 'login' ? 'Masuk ke akun mitra.' : 'Daftar akun mitra baru.'}
                </h2>
                <p className="text-base text-[var(--ink)]">
                  Dashboard menyesuaikan peran Anda secara otomatis. Seluruh transaksi tersimpan nyata di database perangkat dan siap sinkron ke Supabase.
                </p>

                <div data-visual="db-card" className="rounded-xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
                  <svg viewBox="0 0 420 120" className="w-full h-24 block border-b border-[var(--line)]" fill="none" role="img" aria-label="Ilustrasi penyimpanan database hybrid lokal dan Supabase">
                    <rect width="420" height="120" fill="var(--cmd-bg)" />
                    <rect x="28" y="34" width="144" height="52" rx="8" fill="#1C2320" stroke="#4ADE80" strokeWidth="1.5" />
                    <text x="100" y="57" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">Local Storage DB</text>
                    <text x="100" y="75" textAnchor="middle" fill="#4ADE80" fontSize="11" fontFamily="monospace">Aktif Otomatis</text>
                    <line x1="176" y1="60" x2="244" y2="60" stroke="#4ADE80" strokeWidth="2" strokeDasharray="5 5" />
                    <rect x="248" y="34" width="144" height="52" rx="8" fill="#1C2320" stroke="#525A54" strokeWidth="1.5" />
                    <text x="320" y="57" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">Supabase Cloud</text>
                    <text x="320" y="75" textAnchor="middle" fill="#A1AFA6" fontSize="11" fontFamily="monospace">Opsional Sync</text>
                  </svg>
                  <div className="p-4 flex items-center justify-between gap-2 text-xs text-[var(--muted)]">
                    <span className="inline-flex items-center gap-2 font-semibold text-[var(--ink)]">
                      <Database className="h-4 w-4 text-[var(--accent)]" /> Data Persisten 3 Role
                    </span>
                    <button
                      type="button"
                      onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                      className="min-h-[44px] inline-flex items-center font-bold text-[var(--accent)] underline underline-offset-4 cursor-pointer"
                    >
                      {mode === 'login' ? 'Daftar akun baru' : 'Masuk akun lama'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right: Cols 6-12 (Split k=5) */}
              <div className="lg:col-span-7 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8">
                <div
                  role="tablist"
                  aria-label="Pilih peran akun"
                  className="grid grid-cols-3 gap-1.5 rounded-lg bg-[var(--surface-alt)] p-1.5 border border-[var(--line)] mb-6"
                >
                  {ROLES.map((r) => {
                    const active = selectedRole === r.key;
                    return (
                      <button
                        key={r.key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleSelectRole(r.key)}
                        className={`min-h-[44px] rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {r.short}
                      </button>
                    );
                  })}
                </div>

                <form onSubmit={handleSubmit} action="#top" method="get" className="space-y-4">
                  {mode === 'register' && (
                    <div>
                      <label htmlFor="auth-name" className="block text-sm font-semibold text-[var(--ink)] mb-1.5">
                        Nama Usaha atau Lengkap
                      </label>
                      <input
                        id="auth-name"
                        name="name"
                        type="text"
                        autoComplete="organization"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={
                          selectedRole === 'restoran'
                            ? 'Restoran Jaya Abadi'
                            : selectedRole === 'driver'
                            ? 'Pak Budi Santoso'
                            : 'Peternak Maggot Jaya'
                        }
                        className={inputClass}
                        required
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="auth-email" className="block text-sm font-semibold text-[var(--ink)] mb-1.5">
                      Email atau Nomor HP
                    </label>
                    <input
                      id="auth-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputClass}
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="auth-password" className="block text-sm font-semibold text-[var(--ink)] mb-1.5">
                      Kata Sandi
                    </label>
                    <input
                      id="auth-password"
                      name="password"
                      type="password"
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={inputClass}
                      required
                    />
                  </div>

                  <div className="pt-2">
                    <Button type="submit" className="w-full">
                      {mode === 'login' ? 'Masuk Dashboard' : 'Daftar Mitra'} ({ROLES.find((r) => r.key === selectedRole)?.short})
                    </Button>
                  </div>

                  <p role="status" aria-live="polite" className="text-xs font-medium text-[var(--muted)] min-h-[20px]">
                    {formStatus || 'Siap masuk dengan akun demo atau akun baru Anda.'}
                  </p>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="closing landing-closing bg-[var(--cmd-bg)] text-[var(--cmd-ink)] border-t border-[var(--line)]">
        <div className="wrap flex-1 flex flex-col justify-between gap-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-xl space-y-3">
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-[var(--cmd-ink)]">
                Mulai kelola limbah organik secara terukur.
              </h2>
              <p className="text-base text-[var(--cmd-muted)]">
                Gratis untuk restoran, driver transporter, dan peternak maggot — dengan opsi upgrade ke LimbahKu Pro.
              </p>
            </div>
            <Button onClick={() => loginAs('restoran')} className="px-6 shrink-0">
              Buka Demo Restoran <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-8 border-t border-[var(--cmd-line)] text-sm text-[var(--cmd-muted)]">
            <div className="flex items-center gap-2.5 text-[var(--cmd-ink)] font-semibold">
              <BrandMark size={28} />
              <span>
                <BrandWordmark /> · © 2026
              </span>
            </div>
            <div className="flex items-center gap-6">
              <a href="#top" className="min-h-[44px] inline-flex items-center text-[var(--cmd-muted)] hover:text-[var(--cmd-ink)]">
                Beranda
              </a>
              <a href="#alur" className="min-h-[44px] inline-flex items-center text-[var(--cmd-muted)] hover:text-[var(--cmd-ink)]">
                Peran
              </a>
              <a href="#masuk" className="min-h-[44px] inline-flex items-center text-[var(--cmd-muted)] hover:text-[var(--cmd-ink)]">
                Masuk
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
