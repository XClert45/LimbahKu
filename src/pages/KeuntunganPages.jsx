import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Crown,
  FileCheck2,
  Printer,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  FARMER_RATE_PER_KG,
  RESTAURANT_BASE_FEE,
  RESTAURANT_RATE_PER_KG,
  formatKg,
  formatRp,
  getRestaurantBadge,
} from '../db/schema';
import { Badge, Button, Card, CommandSurface, KVRow, inputClass } from '../components/UI';

const DESTINATIONS = [
  { id: 'Bank BCA · 8820-xxxx-412', sub: 'Transfer rekening utama' },
  { id: 'GoPay · 0812-3456-7890', sub: 'Instan tanpa antre' },
  { id: 'Bank Mandiri · 1310-xxxx-908', sub: 'Transfer reguler' },
];

export function KeuntunganPages() {
  const { db, activeRole, setActivePage, metrics, withdrawBalance, addToast } = useApp();
  const user = db.users[activeRole];
  const roleTransactions = db.transactions.filter((t) => t.role === activeRole);

  const [showWithdraw, setShowWithdraw] = useState(false);
  const [amount, setAmount] = useState('250000');
  const [destination, setDestination] = useState(DESTINATIONS[0].id);

  const handlePrintCertificate = () => {
    addToast('Menyiapkan dokumen Surat Keterangan Resmi untuk dicetak / disimpan sebagai PDF...');
    setTimeout(() => window.print(), 250);
  };

  // =========================================================================
  // ROLE 1: RESTORAN — SURAT BUKTI KEPATUHAN PEMERINTAH & ECO-FRIENDLY BADGE
  // =========================================================================
  if (activeRole === 'restoran') {
    const { tier, nextTier } = getRestaurantBadge(metrics.resKg);
    const pctToNext = nextTier
      ? Math.min(100, Math.round(((metrics.resKg - tier.min) / (nextTier.min - tier.min)) * 100))
      : 100;
    const totalPaidPickup = user.totalPaidPickup || 0;

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
              KEPATUHAN & CITRA ECO-FRIENDLY · RESTORAN
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-0.5">
              Surat Bukti Resmi & Eco-Friendly Badge
            </h1>
          </div>
          <div className="no-print flex flex-wrap gap-2">
            <Button onClick={handlePrintCertificate}>
              <Printer className="h-4 w-4" /> Cetak / PDF Surat Bukti
            </Button>
            <Button variant="gold" onClick={() => setActivePage('pro')}>
              <Crown className="h-4 w-4" /> {user.isPro ? 'Member Pro Aktif' : 'Langganan Pro'}
            </Button>
          </div>
        </div>

        {/* Hero Eco-Friendly Status + Badge Progress */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <CommandSurface className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[var(--cmd-accent)]">
                <ShieldCheck className="h-4 w-4" /> Terverifikasi Eco-Friendly Restaurant
              </span>
              <Badge tone={user.isPro ? 'gold' : 'emerald'}>
                {user.isPro ? 'LIMBAHKU PRO · RP 0/PICKUP' : `TIER: ${tier.name.toUpperCase()}`}
              </Badge>
            </div>

            <div>
              <div className="text-xs text-[var(--cmd-muted)]">Total Sampah Organik Terkelola Resmi</div>
              <div className="font-mono text-4xl sm:text-5xl font-bold mt-1">{formatKg(metrics.resKg)}</div>
              <p className="text-xs text-[var(--cmd-muted)] mt-2">
                Setara <span className="font-mono font-bold text-[var(--cmd-accent)]">{metrics.resCo2} kg CO2e</span>{' '}
                emisi metana dihindari dari TPA melalui biokonversi maggot BSF.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[var(--cmd-line)]">
              <div>
                <div className="font-mono text-sm font-bold">{user.certificateNo || 'SK-LMB/DLH/2026/0184'}</div>
                <div className="text-xs text-[var(--cmd-muted)]">Nomor Surat Keterangan Resmi</div>
              </div>
              <div>
                <div className="font-mono text-sm font-bold text-[var(--cmd-accent)]">
                  {user.isPro ? 'Subscription Pro (Rp 0/pickup)' : 'Non-Subscription (Bayar/pickup)'}
                </div>
                <div className="text-xs text-[var(--cmd-muted)]">Skema Pembayaran Pickup</div>
              </div>
            </div>
          </CommandSurface>

          <Card className="lg:col-span-5 flex flex-col justify-between gap-4 bg-[var(--surface-alt)]">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sm text-[var(--ink)]">
                  <Award className="h-4 w-4 text-[var(--accent)]" /> Lencana Restoran Ramah Lingkungan
                </div>
                <Badge tone="green">{tier.name}</Badge>
              </div>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                Lencana ini membuktikan kepada pelanggan, mitra, dan pemerintah bahwa restoran Anda mengelola limbah
                organik secara bertanggung jawab dan terverifikasi.
              </p>
              <div className="rounded-lg bg-[var(--surface)] border border-[var(--line)] p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--ink)]">
                    {nextTier ? `Progres menuju ${nextTier.name}` : 'Tingkat Tertinggi Tercapai'}
                  </span>
                  <span className="font-mono font-bold text-[var(--accent)]">{pctToNext}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[var(--surface-alt)] overflow-hidden">
                  <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${pctToNext}%` }} />
                </div>
                <div className="font-mono text-[11px] text-[var(--muted)]">
                  {nextTier
                    ? `Butuh ${formatKg(Math.max(0, nextTier.min - metrics.resKg))} lagi (${tier.range})`
                    : `Total ${formatKg(metrics.resKg)} (${tier.range})`}
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-[var(--accent-soft)] border border-[var(--accent)]/30 px-3.5 py-2.5 flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[var(--accent-soft-ink)] shrink-0" />
              <span className="text-xs font-semibold text-[var(--accent-soft-ink)]">
                Siap dipajang di gerai & profil Google Maps sebagai Eco-Friendly Restaurant.
              </span>
            </div>
          </Card>
        </div>

        {/* Printable Official Certificate Card */}
        <Card className="border-2 border-[var(--line-strong)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[var(--line)]">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--muted)]">
                  DOKUMEN KEPATUHAN PEMERINTAH / DLH & ESG
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--ink)]">
                  Surat Keterangan Pengelolaan Sampah Organik Terverifikasi
                </h2>
                <p className="font-mono text-xs text-[var(--muted)] mt-0.5">
                  No. Surat: {user.certificateNo || 'SK-LMB/DLH/2026/0184'} · Diterbitkan oleh Sistem LimbahKu
                </p>
              </div>
            </div>
            <Badge tone="green">SAH & TERVERIFIKASI</Badge>
          </div>

          <p className="text-xs text-[var(--muted)] leading-relaxed">
            Dengan ini menerangkan bahwa pelaku usaha di bawah ini secara aktif menyalurkan dan mengelola limbah
            organik dapur melalui jaringan transporter dan fasilitas biokonversi resmi LimbahKu sesuai standar
            pengurangan sampah ke TPA:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 rounded-lg bg-[var(--bg)] border border-[var(--line)] px-4 py-2">
            <div>
              <KVRow label="Nama Restoran / Usaha" value={user.name} valueClass="font-bold text-[var(--ink)]" />
              <KVRow label="Penanggung Jawab" value={user.ownerName || 'Ibu Ratna Sari'} />
              <KVRow label="Alamat Operasional" value={user.address} />
              <KVRow label="Status Lencana" value={`Eco-Friendly · ${tier.name}`} valueClass="font-bold text-[var(--accent)]" />
            </div>
            <div>
              <KVRow label="Total Volume Terkelola" value={formatKg(metrics.resKg)} valueClass="font-bold text-[var(--accent)]" mono />
              <KVRow label="Total Pickup Selesai" value={`${metrics.resCount} kali`} mono />
              <KVRow label="Estimasi Reduksi CO2" value={`${metrics.resCo2} kg CO2e`} mono />
              <KVRow label="Mitra Pengolah Resmi" value="Peternak Maggot Jaya (BSF)" />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <p className="font-mono text-[11px] text-[var(--muted)]">
              Verifikasi digital: Setiap penimbangan & serah terima tercatat permanen dalam log audit LimbahKu.
            </p>
            <Button variant="outline" className="no-print shrink-0" onClick={handlePrintCertificate}>
              <Printer className="h-4 w-4" /> Cetak / Unduh PDF
            </Button>
          </div>
        </Card>

        {/* Pickup Payment Summary vs Pro Savings */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <Card className="lg:col-span-5 flex flex-col justify-between gap-4 bg-[var(--surface-alt)]">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-[var(--ink)]">
                <Crown className="h-4 w-4 text-amber-500" />
                {user.isPro ? 'Hemat dengan Langganan Pro' : 'Perbandingan Biaya Pickup vs Pro'}
              </div>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                {user.isPro
                  ? 'Akun Anda aktif berlangganan LimbahKu Pro. Setiap setoran sampah dikenakan Rp 0 di lokasi.'
                  : `Tarif Non-Subscription adalah ${formatRp(RESTAURANT_BASE_FEE)} + ${formatRp(RESTAURANT_RATE_PER_KG)}/kg setiap pickup. Dengan LimbahKu Pro (Rp 149.000/bln), semua setoran sampah gratis di lokasi.`}
              </p>
            </div>
            <div className="rounded-lg bg-[var(--surface)] border border-[var(--line)] px-3.5 py-2">
              <KVRow label="Total Biaya Pickup Dibayar" value={formatRp(totalPaidPickup)} valueClass="font-bold text-[var(--ink)]" mono />
              <KVRow
                label="Tarif Saat Ini"
                value={user.isPro ? 'Rp 0 / pickup (Pro)' : `${formatRp(RESTAURANT_BASE_FEE)} + ${formatRp(RESTAURANT_RATE_PER_KG)}/kg`}
                valueClass={user.isPro ? 'font-bold text-[var(--accent)]' : 'font-semibold'}
                mono
              />
            </div>
            {!user.isPro && (
              <Button variant="gold" className="no-print w-full" onClick={() => setActivePage('pro')}>
                <Crown className="h-4 w-4" /> Upgrade ke Pro (Rp 0/pickup)
              </Button>
            )}
          </Card>

          <Card className="lg:col-span-7">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-base font-bold">Riwayat Pembayaran Pickup & Langganan</h2>
              <Badge tone="slate">{roleTransactions.length} Transaksi</Badge>
            </div>
            {roleTransactions.length === 0 ? (
              <p className="text-xs text-[var(--muted)] py-6 text-center">Belum ada riwayat pembayaran.</p>
            ) : (
              <div className="divide-y divide-[var(--line)]">
                {roleTransactions.map((trx) => (
                  <div key={trx.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-alt)] text-[var(--ink)]">
                        <ArrowUpRight className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[var(--ink)] truncate">{trx.title}</div>
                        <div className="font-mono text-xs text-[var(--muted)]">
                          {trx.date} · {trx.id}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-sm font-bold whitespace-nowrap text-[var(--ink)]">
                      {trx.amount === 0 ? 'Rp 0 (Pro)' : formatRp(trx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    );
  }

  // =========================================================================
  // ROLE 2 & 3: DRIVER (Komisi + Tarik Saldo) & PETANI (Net Profit - Ongkos)
  // =========================================================================
  const isDriver = activeRole === 'driver';
  const adminFee = user.isPro ? 0 : 2500;
  const grossFarmerProfit = !isDriver
    ? (user.maggotRevenue || 0) + (user.feedSavings || 0) + (user.kasgotRevenue || 0)
    : 0;
  const totalShippingFees = !isDriver ? user.totalShippingFeesPaid || 0 : 0;
  const netFarmerProfit = grossFarmerProfit - totalShippingFees;

  const handleWithdraw = (e) => {
    e.preventDefault();
    const ok = withdrawBalance(activeRole, amount, destination);
    if (ok) setShowWithdraw(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
            LEDGER FINANSIAL · {activeRole.toUpperCase()}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-0.5">
            {isDriver ? 'Pendapatan & Komisi Driver' : 'Profit Bersih & Ongkos Pasokan BSF'}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {isDriver && (
            <Button onClick={() => setShowWithdraw(!showWithdraw)}>
              <Wallet className="h-4 w-4" /> {showWithdraw ? 'Tutup Form' : 'Tarik Saldo'}
            </Button>
          )}
          <Button variant="gold" onClick={() => setActivePage('pro')}>
            <Crown className="h-4 w-4" /> {user.isPro ? 'Benefit Pro' : 'LimbahKu Pro'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <CommandSurface className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--cmd-muted)]">
              {isDriver ? 'Total Pendapatan Driver Bulan Ini' : 'Estimasi Keuntungan Bersih (Net Profit)'}
            </span>
            {user.isPro && <Badge tone="gold">Bonus Pro Aktif</Badge>}
          </div>
          <div className="font-mono text-4xl sm:text-5xl font-bold">
            {formatRp(isDriver ? user.monthlyRevenue : netFarmerProfit)}
          </div>

          {isDriver ? (
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[var(--cmd-line)]">
              <div>
                <div className="font-mono text-lg font-bold text-[var(--cmd-accent)]">{formatRp(user.balance)}</div>
                <div className="text-xs text-[var(--cmd-muted)]">Saldo Komisi Siap Tarik</div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold">{user.isPro ? 'Rp 1.380/kg' : 'Rp 1.200/kg'}</div>
                <div className="text-xs text-[var(--cmd-muted)]">Komisi + Rp 25.000/pickup</div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[var(--cmd-line)]">
              <div>
                <div className="font-mono text-sm font-bold text-[var(--cmd-accent)]">
                  {formatRp(user.maggotRevenue)}
                </div>
                <div className="text-[11px] text-[var(--cmd-muted)]">Fresh Maggot</div>
              </div>
              <div>
                <div className="font-mono text-sm font-bold">{formatRp(user.feedSavings)}</div>
                <div className="text-[11px] text-[var(--cmd-muted)]">Hemat Pakan</div>
              </div>
              <div>
                <div className="font-mono text-sm font-bold">{formatRp(user.kasgotRevenue)}</div>
                <div className="text-[11px] text-[var(--cmd-muted)]">Pupuk Kasgot</div>
              </div>
              <div>
                <div className="font-mono text-sm font-bold text-amber-400">-{formatRp(totalShippingFees)}</div>
                <div className="text-[11px] text-[var(--cmd-muted)]">Ongkos ke Aplikasi</div>
              </div>
            </div>
          )}
        </CommandSurface>

        <Card className="lg:col-span-5 flex flex-col justify-between gap-4 bg-[var(--surface-alt)]">
          {isDriver ? (
            <>
              <div>
                <div className="flex items-center gap-2 font-bold text-sm text-[var(--ink)]">
                  <Crown className="h-4 w-4 text-amber-500" />
                  {user.isPro ? 'Tarif Driver Pro Aktif' : 'Komisi +15% & Admin Rp 0 dengan Pro'}
                </div>
                <p className="mt-2 text-xs text-[var(--muted)] leading-relaxed">
                  Komisi driver otomatis cair setelah Bukti Pembayaran #1 (Restoran) dan Bukti Pembayaran #2 (Ongkos
                  Petani) terverifikasi lunas.
                </p>
              </div>
              <div className="rounded-lg bg-[var(--surface)] border border-[var(--line)] px-3.5 py-2">
                <KVRow label="Saldo Siap Cair" value={formatRp(user.balance)} valueClass="font-bold text-[var(--accent)]" mono />
                <KVRow label="Biaya Admin Tarik" value={adminFee === 0 ? 'Rp 0 (Gratis Pro)' : formatRp(adminFee)} mono />
                <KVRow label="Total Diangkut" value={formatKg(metrics.drvKg)} mono />
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="flex items-center gap-2 font-bold text-sm text-[var(--ink)]">
                  <ShieldCheck className="h-4 w-4 text-[var(--accent)]" />
                  Ringkasan Biaya Pasokan ke LimbahKu
                </div>
                <p className="mt-2 text-xs text-[var(--muted)] leading-relaxed">
                  Petani membayar ongkos pengiriman pasokan ke aplikasi LimbahKu sebesar{' '}
                  <span className="font-mono font-bold text-[var(--ink)]">{formatRp(FARMER_RATE_PER_KG)}/kg</span>{' '}
                  berdasarkan berat aktual yang dikonfirmasi diterima.
                </p>
              </div>
              <div className="rounded-lg bg-[var(--surface)] border border-[var(--line)] px-3.5 py-2">
                <KVRow label="Pendapatan Kotor BSF" value={formatRp(grossFarmerProfit)} mono />
                <KVRow
                  label="Total Ongkos Pasokan"
                  value={`-${formatRp(totalShippingFees)}`}
                  valueClass="font-bold text-[var(--danger-ink)]"
                  mono
                />
                <KVRow label="Total Pasokan Diterima" value={formatKg(metrics.frmKg)} valueClass="font-bold text-[var(--accent)]" mono />
              </div>
            </>
          )}
        </Card>
      </div>

      {isDriver && showWithdraw && (
        <Card className="border-[var(--accent)]">
          <form onSubmit={handleWithdraw} className="space-y-4">
            <h2 className="font-display text-lg font-bold">Tarik Saldo Komisi Driver</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <span className="block text-xs font-bold text-[var(--muted)]">Pilih Tujuan Pencairan</span>
                {DESTINATIONS.map((d) => {
                  const sel = destination === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setDestination(d.id)}
                      className={`w-full min-h-[44px] text-left flex items-center justify-between rounded-lg border p-3 cursor-pointer ${
                        sel ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-[var(--line)] bg-[var(--bg)]'
                      }`}
                    >
                      <div>
                        <div className="font-mono text-xs font-bold text-[var(--ink)]">{d.id}</div>
                        <div className="text-[11px] text-[var(--muted)]">{d.sub}</div>
                      </div>
                      {sel && <Badge tone="green">Dipilih</Badge>}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-3">
                <div>
                  <label htmlFor="wd-amount" className="block text-xs font-bold text-[var(--ink)] mb-1">
                    Nominal Penarikan (Rp)
                  </label>
                  <input
                    id="wd-amount"
                    type="number"
                    min="10000"
                    step="10000"
                    max={user.balance}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className={`${inputClass} font-mono text-lg font-bold`}
                    required
                  />
                </div>
                <div className="rounded-lg bg-[var(--bg)] border border-[var(--line)] px-3.5 py-2">
                  <KVRow label="Saldo Tersedia" value={formatRp(user.balance)} mono />
                  <KVRow
                    label="Biaya Admin"
                    value={adminFee === 0 ? 'Rp 0 (Gratis Pro)' : formatRp(adminFee)}
                    valueClass={adminFee === 0 ? 'font-bold text-[var(--accent)]' : 'font-semibold'}
                    mono
                  />
                  <KVRow
                    label="Total Dipotong"
                    value={formatRp((parseInt(amount, 10) || 0) + adminFee)}
                    valueClass="font-bold text-[var(--ink)]"
                    mono
                  />
                </div>
                <Button type="submit" className="w-full">
                  Konfirmasi Penarikan ({formatRp(parseInt(amount, 10) || 0)})
                </Button>
              </div>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-base font-bold">
            {isDriver ? 'Riwayat Mutasi Komisi & Pencairan' : 'Riwayat Pendapatan Panen & Ongkos Pasokan'}
          </h2>
          <Badge tone="slate">{roleTransactions.length} Riwayat</Badge>
        </div>
        <div className="divide-y divide-[var(--line)]">
          {roleTransactions.map((trx) => {
            const isCredit = trx.type === 'credit';
            return (
              <div key={trx.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      isCredit
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]'
                        : 'bg-[var(--danger-bg)] text-[var(--danger-ink)]'
                    }`}
                  >
                    {isCredit ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--ink)] truncate">{trx.title}</div>
                    <div className="font-mono text-xs text-[var(--muted)]">
                      {trx.date} · {trx.id}
                    </div>
                  </div>
                </div>
                <span
                  className={`font-mono text-sm font-bold whitespace-nowrap ${
                    isCredit ? 'text-[var(--accent)]' : 'text-[var(--danger-ink)]'
                  }`}
                >
                  {isCredit ? '+' : '-'}
                  {formatRp(trx.amount)}
                </span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
