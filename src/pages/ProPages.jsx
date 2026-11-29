import React, { useState } from 'react';
import { BarChart3, CalendarClock, Check, Crown, Download, Play, Sparkles, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  PRO_TIERS,
  RESTAURANT_BASE_FEE,
  RESTAURANT_RATE_PER_KG,
  WASTE_TYPES,
  formatKg,
  formatRp,
} from '../db/schema';
import { Badge, Button, Card, CommandSurface, KVRow, inputClass } from '../components/UI';

const ALL_DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const PRO_PERKS_BY_ROLE = {
  driver: [
    'Prioritas Order Pickup dari Restoran Pro terdekat',
    'Bonus Komisi +15% (Rp 1.380/kg) & Bebas Biaya Admin Penarikan (Rp 0)',
    'Dashboard Analitik Pendapatan & Proyeksi Tahunan',
    'Ekspor Laporan Komisi & Pengantaran (Siap Cetak / PDF)',
  ],
  petani: [
    'Prioritas Alokasi Pasokan Sampah Organik Berkualitas',
    'Dashboard Analitik Biokonversi BSF, Profit Bersih & Ongkos Pasokan',
    'Penjadwalan Penerimaan Otomatis sesuai Kapasitas Harian',
    'Ekspor Laporan Operasional & ESG Mitra Pengolah (Siap Cetak / PDF)',
  ],
};

export function ProPages() {
  const {
    db,
    activeRole,
    setActivePage,
    metrics,
    activatePro,
    updateAutoSchedule,
    triggerAutoPickup,
    addToast,
  } = useApp();
  const user = db.users[activeRole];
  const isRestoran = activeRole === 'restoran';

  const payMethods = isRestoran
    ? ['QRIS (Instan Semua E-Wallet)', 'Virtual Account BCA / Mandiri / BRI', 'Kartu Debit / Kredit Perusahaan']
    : ['QRIS (Instan Semua E-Wallet)', 'Virtual Account BCA / Mandiri / BRI', 'Potong Saldo LimbahKu'];

  const [step, setStep] = useState(user.isPro ? (isRestoran ? 'auto' : 'analytics') : 'plans');
  const [selectedTier, setSelectedTier] = useState(user.proTier || 'umkm');
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [payMethod, setPayMethod] = useState(payMethods[0]);

  const activeTierObj = PRO_TIERS[selectedTier] || PRO_TIERS.umkm;
  const currentRestoranTier = user.proTier ? PRO_TIERS[user.proTier] : null;

  const basePrice = isRestoran
    ? billingCycle === 'yearly'
      ? activeTierObj.yearlyTotal
      : activeTierObj.monthlyPrice
    : billingCycle === 'yearly'
    ? 1428000
    : 149000;
  const discount = billingCycle === 'yearly' ? 0 : 0;
  const finalPrice = basePrice - discount;

  // Auto-schedule local form state
  const autoCfg = user.autoScheduleConfig || {
    enabled: true,
    days: ['Sen', 'Rab', 'Jum'],
    time: '14:00 WIB',
    wasteType: 'Sisa Makanan',
    estimatedWeightKg: 15,
  };
  const [schedDays, setSchedDays] = useState(autoCfg.days || ['Sen', 'Rab', 'Jum']);
  const [schedTime, setSchedTime] = useState(autoCfg.time || '14:00 WIB');
  const [schedWaste, setSchedWaste] = useState(autoCfg.wasteType || 'Sisa Makanan');
  const [schedKg, setSchedKg] = useState(String(autoCfg.estimatedWeightKg || 15));

  const maxAutoDays = currentRestoranTier?.maxAutoDays || 3;

  const toggleDay = (d) => {
    setSchedDays((prev) => {
      if (prev.includes(d)) {
        return prev.length > 1 ? prev.filter((x) => x !== d) : prev;
      }
      if (prev.length >= maxAutoDays) {
        addToast(`Paket ${currentRestoranTier?.name || 'Pro UMKM'} maksimal ${maxAutoDays} hari/minggu.`, 'amber');
        return prev;
      }
      return [...prev, d];
    });
  };

  const handleSaveAutoSchedule = (e) => {
    e.preventDefault();
    updateAutoSchedule({
      enabled: true,
      days: schedDays,
      time: schedTime,
      wasteType: schedWaste,
      estimatedWeightKg: parseFloat(schedKg) || 15,
    });
  };

  const handleRunAutoNow = () => {
    const id = triggerAutoPickup();
    if (id) setActivePage('tracking');
  };

  const handleDownloadReport = () => {
    addToast('Menyiapkan tampilan cetak / PDF Laporan ESG & Operasional...');
    setTimeout(() => window.print(), 300);
  };

  const chartMonths = [
    { m: 'Jun', pct: 40, val: '95 kg' },
    { m: 'Jul', pct: 52, val: '118 kg' },
    { m: 'Agu', pct: 60, val: '136 kg' },
    { m: 'Sep', pct: 72, val: '154 kg' },
    { m: 'Okt', pct: 85, val: '172 kg' },
    { m: 'Nov', pct: 100, val: `${Math.round(metrics.resKg)} kg` },
  ];

  const tabs = isRestoran
    ? [
        ['plans', 'Paket Pro'],
        ['auto', 'Auto-Pickup'],
        ['analytics', 'Analitik Pro'],
        ['member', 'Status Member'],
      ]
    : [
        ['plans', 'Paket Pro'],
        ['analytics', 'Analitik Pro'],
        ['member', 'Status Member'],
      ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold">LimbahKu Pro</h1>
            <Badge tone={user.isPro ? 'gold' : 'amber'}>
              {user.isPro
                ? isRestoran
                  ? `${currentRestoranTier?.name || 'PRO'} · ≤ ${user.freeQuotaKg || 20} kg/pickup`
                  : 'PRO AKTIF'
                : 'Hemat 20% Tahunan'}
            </Badge>
          </div>
          <p className="text-xs text-[var(--muted)] mt-1">
            {isRestoran
              ? 'Gratis pickup hingga batas kuota berat per pickup + fitur Auto-Pickup terjadwal otomatis.'
              : 'Paket langganan premium untuk efisiensi operasional, prioritas order & laporan ESG otomatis.'}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Navigasi Pro"
          className="no-print inline-flex flex-wrap gap-1 rounded-lg bg-[var(--surface-alt)] border border-[var(--line)] p-1"
        >
          {tabs.map(([k, lbl]) => {
            const active = step === k || (step === 'checkout' && k === 'plans');
            return (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStep(k)}
                className={`min-h-[40px] rounded-md px-3 text-xs font-semibold cursor-pointer ${
                  active ? 'bg-[var(--ink)] text-[var(--bg)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {lbl}
              </button>
            );
          })}
        </div>
      </div>

      {/* VIEW 1: PLANS */}
      {step === 'plans' && (
        <div className="space-y-5">
          <CommandSurface className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-amber-400 text-xs font-bold uppercase tracking-wider">
                <Crown className="h-4 w-4" /> LimbahKu Pro Membership
              </div>
              <h2 className="mt-1.5 font-display text-2xl font-bold">
                {isRestoran
                  ? 'Pickup Otomatis & Gratis Hingga Kuota Berat Per Setoran'
                  : 'Maksimalkan Efisiensi & Dampak Operasional Anda'}
              </h2>
              <p className="mt-1 text-xs text-[var(--cmd-muted)] max-w-xl">
                {isRestoran
                  ? 'Pilih kuota gratis 20 kg/pickup (Pro UMKM) atau 50 kg/pickup (Pro Bisnis). Jika suatu hari sampah melebihi kuota, Anda hanya bayar selisih kelebihannya saja (Rp 1.500/kg, tanpa base fee Rp 15.000).'
                  : 'Dirancang untuk driver transporter dan peternak maggot yang membutuhkan prioritas dan analitik terukur.'}
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-white/10 p-1 shrink-0">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`min-h-[40px] rounded-md px-3.5 text-xs font-bold cursor-pointer ${
                  billingCycle === 'monthly' ? 'bg-white text-black' : 'text-[var(--cmd-muted)]'
                }`}
              >
                Bulanan
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('yearly')}
                className={`min-h-[40px] rounded-md px-3.5 text-xs font-bold cursor-pointer ${
                  billingCycle === 'yearly' ? 'bg-amber-400 text-amber-950' : 'text-[var(--cmd-muted)]'
                }`}
              >
                Tahunan (-20%)
              </button>
            </div>
          </CommandSurface>

          {isRestoran ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* BASIC */}
              <Card className="flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold">Basic (Non-Sub)</h3>
                    {!user.isPro && <Badge tone="slate">Aktif</Badge>}
                  </div>
                  <div className="mt-2 font-mono text-2xl font-bold">Bayar / Pickup</div>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    {formatRp(RESTAURANT_BASE_FEE)} + {formatRp(RESTAURANT_RATE_PER_KG)}/kg setiap setoran.
                  </p>
                  <ul className="mt-4 space-y-2.5 text-xs text-[var(--muted)]">
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5" /> Pickup manual sesuai kebutuhan
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5" /> Tracking real-time 9 tahap
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5" /> Bukti bayar digital #1 ke Driver
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5" /> Surat Keterangan & Eco Badge
                    </li>
                  </ul>
                </div>
                <Button variant="outline" disabled>
                  {user.isPro ? 'Paket Dasar' : 'Sedang Digunakan'}
                </Button>
              </Card>

              {/* PRO UMKM */}
              <Card
                className={`flex flex-col justify-between gap-5 border-2 ${
                  user.proTier === 'umkm' ? 'border-[var(--accent)]' : 'border-[var(--pro-border)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold flex items-center gap-1.5">
                      <Crown className="h-4 w-4 text-amber-500" /> Pro UMKM
                    </h3>
                    <Badge tone="gold">Gratis ≤ 20 kg</Badge>
                  </div>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="font-mono text-2xl font-bold">
                      {formatRp(
                        billingCycle === 'yearly' ? PRO_TIERS.umkm.yearlyMonthlyPrice : PRO_TIERS.umkm.monthlyPrice
                      )}
                    </span>
                    <span className="text-xs text-[var(--muted)]">/ bulan</span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Cocok untuk warung, kafe & restoran skala kecil–menengah.
                  </p>
                  <ul className="mt-4 space-y-2.5 text-xs font-medium text-[var(--ink)]">
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5" />
                      <span>
                        <strong>Gratis hingga 20 kg</strong> per sekali pickup
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5" />
                      <span>
                        <strong>Auto-Pickup otomatis</strong> hingga 3x / minggu
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5" />
                      <span>Kelebihan berat hanya Rp 1.500/kg (bebas base fee Rp 15rb)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5" />
                      <span>Prioritas Driver & Surat Kepatuhan DLH / ESG</span>
                    </li>
                  </ul>
                </div>
                <Button
                  onClick={() => {
                    setSelectedTier('umkm');
                    setStep('checkout');
                  }}
                >
                  <Zap className="h-4 w-4" />{' '}
                  {user.proTier === 'umkm' ? 'Paket Aktif Saat Ini' : 'Pilih Pro UMKM'}
                </Button>
              </Card>

              {/* PRO BISNIS */}
              <Card
                className={`flex flex-col justify-between gap-5 border-2 ${
                  user.proTier === 'bisnis' ? 'border-[var(--accent)]' : 'border-[var(--ink)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold flex items-center gap-1.5">
                      <Crown className="h-4 w-4 text-[var(--accent)]" /> Pro Bisnis
                    </h3>
                    <Badge tone="green">Gratis ≤ 50 kg</Badge>
                  </div>
                  <div className="mt-2 flex items-baseline gap-1.5">
                    <span className="font-mono text-2xl font-bold">
                      {formatRp(
                        billingCycle === 'yearly' ? PRO_TIERS.bisnis.yearlyMonthlyPrice : PRO_TIERS.bisnis.monthlyPrice
                      )}
                    </span>
                    <span className="text-xs text-[var(--muted)]">/ bulan</span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    Untuk restoran besar, katering, hotel & dapur sentral.
                  </p>
                  <ul className="mt-4 space-y-2.5 text-xs font-medium text-[var(--ink)]">
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5" />
                      <span>
                        <strong>Gratis hingga 50 kg</strong> per sekali pickup
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5" />
                      <span>
                        <strong>Auto-Pickup Harian</strong> (setiap hari terjadwal)
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5" />
                      <span>Kelebihan berat hanya Rp 1.500/kg (bebas base fee Rp 15rb)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5" />
                      <span>Prioritas Armada Box & Laporan ESG Korporat</span>
                    </li>
                  </ul>
                </div>
                <Button
                  variant={user.proTier === 'bisnis' ? 'outline' : 'primary'}
                  onClick={() => {
                    setSelectedTier('bisnis');
                    setStep('checkout');
                  }}
                >
                  <Zap className="h-4 w-4" />{' '}
                  {user.proTier === 'bisnis' ? 'Paket Aktif Saat Ini' : 'Pilih Pro Bisnis'}
                </Button>
              </Card>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <Card className="lg:col-span-5 flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold">Paket Basic</h3>
                    {!user.isPro && <Badge tone="slate">Aktif</Badge>}
                  </div>
                  <div className="mt-2 font-mono text-3xl font-bold">Gratis</div>
                  <p className="mt-1 text-xs text-[var(--muted)]">Fitur inti operasional LimbahKu.</p>
                </div>
                <Button variant="outline" disabled>
                  {user.isPro ? 'Paket Dasar' : 'Sedang Digunakan'}
                </Button>
              </Card>
              <Card className="lg:col-span-7 border-2 border-[var(--pro-border)] flex flex-col justify-between gap-5">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-bold flex items-center gap-2">
                      <Crown className="h-5 w-5 text-amber-500" /> LimbahKu Pro
                    </h3>
                    <Badge tone="gold">Paling Populer</Badge>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="font-mono text-3xl font-bold">
                      {formatRp(billingCycle === 'yearly' ? 119000 : 149000)}
                    </span>
                    <span className="text-xs text-[var(--muted)]">/ bulan</span>
                  </div>
                  <ul className="mt-4 space-y-2.5 text-xs font-medium text-[var(--ink)]">
                    {(PRO_PERKS_BY_ROLE[activeRole] || PRO_PERKS_BY_ROLE.driver).map((p) => (
                      <li key={p} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-[var(--accent)] shrink-0 mt-0.5" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Button onClick={() => setStep('checkout')}>
                  <Zap className="h-4 w-4" /> {user.isPro ? 'Perpanjang Pro' : 'Upgrade ke LimbahKu Pro'}
                </Button>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* VIEW 1B: AUTO-PICKUP SETTINGS (RESTORAN PRO) */}
      {step === 'auto' && isRestoran && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-7 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold flex items-center gap-2">
                  <CalendarClock className="h-5 w-5 text-[var(--accent)]" /> Pengaturan Auto-Pickup Otomatis
                </h2>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  Driver otomatis ditugaskan sesuai jadwal rutin tanpa perlu mengisi form setiap kali.
                </p>
              </div>
              <Badge tone={user.isPro ? 'green' : 'amber'}>
                {user.isPro ? `Aktif · Maks ${maxAutoDays} hari/mgg` : 'Khusus Member Pro'}
              </Badge>
            </div>

            {!user.isPro && (
              <div className="rounded-lg bg-[var(--pro-bg)] border border-[var(--pro-border)] p-3.5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[var(--pro-ink)]">
                  Aktifkan Pro UMKM atau Pro Bisnis untuk mengaktifkan penjemputan otomatis.
                </span>
                <Button className="text-xs px-3.5" onClick={() => setStep('plans')}>
                  Pilih Paket Pro
                </Button>
              </div>
            )}

            <form onSubmit={handleSaveAutoSchedule} className="space-y-4">
              <div>
                <span className="block text-xs font-semibold text-[var(--ink)] mb-2">
                  Pilih Hari Penjemputan Otomatis ({schedDays.length}/{maxAutoDays} hari)
                </span>
                <div className="flex flex-wrap gap-2">
                  {ALL_DAYS.map((d) => {
                    const active = schedDays.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => toggleDay(d)}
                        className={`min-h-[40px] min-w-[48px] rounded-lg border px-3 text-xs font-bold cursor-pointer ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="auto-time" className="block text-xs font-semibold text-[var(--ink)] mb-1">
                    Jam Pickup
                  </label>
                  <select
                    id="auto-time"
                    value={schedTime}
                    onChange={(e) => setSchedTime(e.target.value)}
                    className={`${inputClass} font-mono`}
                  >
                    <option>09:00 WIB</option>
                    <option>11:00 WIB</option>
                    <option>14:00 WIB</option>
                    <option>16:00 WIB</option>
                    <option>19:00 WIB</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="auto-waste" className="block text-xs font-semibold text-[var(--ink)] mb-1">
                    Jenis Sampah Default
                  </label>
                  <select
                    id="auto-waste"
                    value={schedWaste}
                    onChange={(e) => setSchedWaste(e.target.value)}
                    className={inputClass}
                  >
                    {WASTE_TYPES.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="auto-kg" className="block text-xs font-semibold text-[var(--ink)] mb-1">
                    Estimasi Berat (kg)
                  </label>
                  <input
                    id="auto-kg"
                    type="number"
                    min="5"
                    max="100"
                    step="0.5"
                    value={schedKg}
                    onChange={(e) => setSchedKg(e.target.value)}
                    className={`${inputClass} font-mono font-bold`}
                  />
                </div>
              </div>

              <Button type="submit" variant="outline" className="w-full" disabled={!user.isPro}>
                Simpan Jadwal Auto-Pickup
              </Button>
            </form>
          </Card>

          <CommandSurface className="lg:col-span-5 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="font-mono text-xs uppercase tracking-wider text-[var(--cmd-accent)]">
                SIMULASI AUTO-PICKUP PRO
              </div>
              <h3 className="font-display text-xl font-bold">Uji Penjemputan Otomatis Sekarang</h3>
              <p className="text-xs text-[var(--cmd-muted)] leading-relaxed">
                Sistem akan langsung menerbitkan order pickup otomatis sesuai jadwal Anda ({schedDays.join(', ')} ·{' '}
                {schedTime}) dan mengirim notifikasi ke Driver.
              </p>
              <div className="rounded-lg bg-white/5 border border-[var(--cmd-line)] p-3 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-[var(--cmd-muted)]">Kuota Gratis Paket</span>
                  <span className="font-mono font-bold text-[var(--cmd-accent)]">
                    {user.isPro ? `≤ ${user.freeQuotaKg || 20} kg / pickup` : 'Belum Pro'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--cmd-muted)]">Estimasi Berat Auto</span>
                  <span className="font-mono font-bold">{schedKg} kg</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--cmd-muted)]">Kelebihan (Overage)</span>
                  <span className="font-mono font-bold">
                    {user.isPro
                      ? Number(schedKg) > (user.freeQuotaKg || 20)
                        ? `+${(Number(schedKg) - (user.freeQuotaKg || 20)).toFixed(1)} kg (${formatRp(
                            (Number(schedKg) - (user.freeQuotaKg || 20)) * RESTAURANT_RATE_PER_KG
                          )})`
                        : 'Rp 0 (Dalam Kuota)'
                      : 'Aktifkan Pro dulu'}
                  </span>
                </div>
              </div>
            </div>

            <Button className="w-full" onClick={handleRunAutoNow} disabled={!user.isPro}>
              <Play className="h-4 w-4" /> Jalankan Auto-Pickup Sekarang
            </Button>
          </CommandSurface>
        </div>
      )}

      {/* VIEW 2: CHECKOUT */}
      {step === 'checkout' && (
        <div className="max-w-xl mx-auto space-y-4">
          <CommandSurface>
            <h2 className="font-display text-lg font-bold">
              Konfirmasi Langganan · {isRestoran ? activeTierObj.name : 'LimbahKu Pro'} (
              {billingCycle === 'yearly' ? 'Tahunan' : 'Bulanan'})
            </h2>
            <p className="text-xs text-[var(--cmd-muted)] mt-1">
              Akun: {user.name} ·{' '}
              {isRestoran
                ? `Gratis hingga ${activeTierObj.freeQuotaKg} kg/pickup + Auto-Pickup langsung aktif.`
                : 'Benefit langsung aktif setelah pembayaran.'}
            </p>
          </CommandSurface>

          <Card className="space-y-3">
            <h3 className="font-display text-sm font-bold">Pilih Metode Pembayaran</h3>
            {payMethods.map((m) => {
              const sel = payMethod === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPayMethod(m)}
                  className={`w-full min-h-[44px] text-left flex items-center justify-between rounded-lg border px-4 py-3 text-xs font-semibold cursor-pointer ${
                    sel
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]'
                      : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink)]'
                  }`}
                >
                  <span>{m}</span>
                  {sel && <Badge tone="green">Dipilih</Badge>}
                </button>
              );
            })}
          </Card>

          <Card>
            <KVRow label="Paket Dipilih" value={isRestoran ? activeTierObj.name : 'LimbahKu Pro'} />
            {isRestoran && (
              <KVRow
                label="Kuota Gratis Per Pickup"
                value={`Maks ${activeTierObj.freeQuotaKg} kg (Overage Rp 1.500/kg)`}
                mono
              />
            )}
            <KVRow
              label="Total Pembayaran"
              value={formatRp(finalPrice)}
              valueClass="font-mono text-lg font-bold text-[var(--ink)]"
            />
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" onClick={() => setStep('plans')}>
              Kembali
            </Button>
            <Button
              onClick={() => {
                activatePro(activeRole, payMethod, finalPrice, selectedTier, billingCycle);
                setStep(isRestoran ? 'auto' : 'member');
              }}
            >
              Bayar & Aktifkan {isRestoran ? activeTierObj.name : 'Pro'}
            </Button>
          </div>
        </div>
      )}

      {/* VIEW 3: ANALYTICS PRO */}
      {step === 'analytics' && (
        <div className="space-y-5">
          {!user.isPro && (
            <div className="rounded-xl bg-[var(--pro-bg)] border border-[var(--pro-border)] p-4 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--pro-ink)] flex items-center gap-2">
                <Sparkles className="h-4 w-4" /> Mode pratinjau Analitik Pro. Aktifkan untuk ekspor laporan penuh.
              </span>
              <Button className="text-xs px-3.5" onClick={() => setStep('plans')}>
                Pilih Paket Pro
              </Button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card>
              <div className="text-xs text-[var(--muted)]">Efisiensi Biaya Pickup</div>
              <div className="mt-1 font-mono text-2xl font-bold text-[var(--accent)]">+38%</div>
              <div className="text-[11px] text-[var(--muted)]">Dibanding bayar per pickup</div>
            </Card>
            <Card>
              <div className="text-xs text-[var(--muted)]">Status Kepatuhan ESG / DLH</div>
              <div className="mt-1 font-mono text-2xl font-bold text-[var(--ink)]">100% Patuh</div>
              <div className="text-[11px] text-[var(--muted)]">Jejak audit terverifikasi</div>
            </Card>
            <Card>
              <div className="text-xs text-[var(--muted)]">Total Sampah & CO2</div>
              <div className="mt-1 font-mono text-2xl font-bold text-[var(--accent)]">
                {formatKg(metrics.resKg)} · {metrics.resCo2} kg
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-7">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-base font-bold">Tren Volume Pengolahan Sampah (6 Bulan)</h2>
                <BarChart3 className="h-4 w-4 text-[var(--accent)]" />
              </div>
              <div className="grid grid-cols-6 gap-3 items-end h-48 pt-4 border-t border-[var(--line)]">
                {chartMonths.map((item) => (
                  <div key={item.m} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="font-mono text-[10px] font-bold text-[var(--ink)]">{item.val}</span>
                    <div
                      className={`w-full max-w-12 rounded-t-md ${
                        item.m === 'Nov' ? 'bg-[var(--accent)]' : 'bg-[var(--surface-alt)] border border-[var(--line)]'
                      }`}
                      style={{ height: `${item.pct}%` }}
                    />
                    <span className="font-mono text-xs text-[var(--muted)]">{item.m}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="lg:col-span-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <h2 className="font-display text-base font-bold">Ringkasan Fitur Pro</h2>
                <KVRow
                  label="Kuota Gratis Per Pickup"
                  value={user.isPro && isRestoran ? `Maks ${user.freeQuotaKg || 20} kg` : 'Non-Sub'}
                  valueClass="font-bold text-[var(--accent)]"
                  mono
                />
                <KVRow label="Tarif Kelebihan (Overage)" value="Rp 1.500/kg (Tanpa Base Fee)" mono />
                <KVRow label="Prioritas Penjemputan" value="< 30 Menit" valueClass="font-bold text-[var(--accent)]" mono />
                <KVRow label="Laporan ESG & DLH" value="Siap Cetak / PDF" />
              </div>

              <Button className="no-print w-full" onClick={handleDownloadReport}>
                <Download className="h-4 w-4" /> Unduh / Cetak Laporan ESG (PDF)
              </Button>
            </Card>
          </div>
        </div>
      )}

      {/* VIEW 4: MEMBER STATUS */}
      {step === 'member' && (
        <div className="max-w-xl mx-auto space-y-4">
          <CommandSurface className="border-2 border-[var(--pro-border)] space-y-3">
            <div className="flex items-center justify-between">
              <Badge tone="gold">
                {user.isPro
                  ? isRestoran
                    ? `${(currentRestoranTier?.name || 'PRO').toUpperCase()} MEMBER`
                    : 'LIMBAHKU PRO MEMBER'
                  : 'BASIC MEMBER'}
              </Badge>
              <Crown className="h-6 w-6 text-amber-400" />
            </div>
            <h2 className="font-display text-2xl font-bold">{user.name}</h2>
            <p className="font-mono text-xs text-[var(--cmd-muted)]">
              {user.isPro
                ? `Aktif hingga ${user.proExpiresAt || '29 Desember 2026'} · Perpanjangan Otomatis`
                : 'Upgrade untuk membuka kuota gratis pickup & Auto-Pickup otomatis.'}
            </p>
          </CommandSurface>

          <Card>
            <h3 className="font-display text-sm font-bold mb-2">Status Benefit Pro</h3>
            {isRestoran ? (
              <>
                <KVRow
                  label="Kuota Gratis Per Pickup"
                  value={user.isPro ? `Maks ${user.freeQuotaKg || 20} kg (Rp 0)` : 'Belum Aktif (Bayar Per Pickup)'}
                  valueClass={user.isPro ? 'font-bold text-[var(--accent)]' : 'text-[var(--muted)]'}
                  mono
                />
                <KVRow
                  label="Tarif Kelebihan Berat"
                  value={user.isPro ? 'Rp 1.500/kg (Tanpa Base Fee)' : `${formatRp(RESTAURANT_BASE_FEE)} + Rp 1.500/kg`}
                  mono
                />
                <KVRow
                  label="Auto-Pickup Terjadwal"
                  value={user.isPro ? user.autoScheduleText || 'Aktif' : 'Terkunci'}
                  valueClass={user.isPro ? 'font-bold text-[var(--accent)]' : 'text-[var(--muted)]'}
                />
              </>
            ) : (
              <>
                <KVRow
                  label="Bonus Komisi Driver"
                  value={user.isPro ? '+15% Aktif' : 'Terkunci'}
                  valueClass={user.isPro ? 'font-bold text-[var(--accent)]' : 'text-[var(--muted)]'}
                />
                <KVRow label="Biaya Admin Penarikan" value={user.isPro ? 'Gratis (Rp 0)' : 'Rp 2.500'} mono />
              </>
            )}
          </Card>

          <Card>
            <h3 className="font-display text-sm font-bold mb-2">Riwayat Tagihan</h3>
            {db.subscriptions.filter((s) => s.role === activeRole).length === 0 ? (
              <p className="text-xs text-[var(--muted)] py-2">Belum ada tagihan langganan.</p>
            ) : (
              db.subscriptions
                .filter((s) => s.role === activeRole)
                .map((s) => (
                  <KVRow
                    key={s.id}
                    label={`${s.date} · ${s.plan}`}
                    value={`${formatRp(s.amount)} (${s.status})`}
                    valueClass="font-bold text-[var(--accent)]"
                    mono
                  />
                ))
            )}
          </Card>

          {!user.isPro && (
            <Button className="w-full" onClick={() => setStep('plans')}>
              Upgrade ke LimbahKu Pro Sekarang
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
