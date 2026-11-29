import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Building2,
  Calculator,
  Crown,
  Landmark,
  Receipt,
  TrendingUp,
  Truck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  PRO_TIERS,
  calculateDriverCommission,
  calculateFarmerFee,
  calculateRestaurantFee,
  formatKg,
  formatRp,
  getStatusMeta,
} from '../db/schema';
import { Badge, Card, CommandSurface, KVRow, inputClass } from '../components/UI';

export function AdminPages() {
  const { activePage, platformMetrics } = useApp();

  // Interactive Monthly Unit Economics Simulator state
  const [simNonSubPickups, setSimNonSubPickups] = useState(120);
  const [simProUmkm, setSimProUmkm] = useState(25);
  const [simProBisnis, setSimProBisnis] = useState(10);
  const [simAvgKg, setSimAvgKg] = useState(16);

  // Simulator math:
  // Non-Sub: avg simNonSubPickups pickups/month
  // Pro UMKM: avg 6 pickups/month each @ simAvgKg (within 20 kg quota)
  // Pro Bisnis: avg 12 pickups/month each @ 35 kg (within 50 kg quota)
  const simNonSubResRev = simNonSubPickups * calculateRestaurantFee(simAvgKg, false);
  const simNonSubFrmRev = simNonSubPickups * calculateFarmerFee(simAvgKg);
  const simNonSubDrvCost = simNonSubPickups * calculateDriverCommission(simAvgKg, false);

  const simProUmkmSubRev = simProUmkm * PRO_TIERS.umkm.monthlyPrice;
  const simProUmkmPickups = simProUmkm * 5; // 5 pickups/bln avg
  const simProUmkmFrmRev = simProUmkmPickups * calculateFarmerFee(simAvgKg);
  const simProUmkmDrvCost = simProUmkmPickups * calculateDriverCommission(simAvgKg, false);

  const simProBisnisSubRev = simProBisnis * PRO_TIERS.bisnis.monthlyPrice;
  const simProBisnisPickups = simProBisnis * 8; // 8 pickups/bln avg
  const simProBisnisFrmRev = simProBisnisPickups * calculateFarmerFee(35);
  const simProBisnisDrvCost = simProBisnisPickups * calculateDriverCommission(35, false);

  const simTotalRevenue =
    simNonSubResRev +
    simNonSubFrmRev +
    simProUmkmSubRev +
    simProUmkmFrmRev +
    simProBisnisSubRev +
    simProBisnisFrmRev;
  const simTotalDriverCost = simNonSubDrvCost + simProUmkmDrvCost + simProBisnisDrvCost;
  const simNetProfit = simTotalRevenue - simTotalDriverCost;
  const simMarginPct = simTotalRevenue > 0 ? Math.round((simNetProfit / simTotalRevenue) * 100) : 0;

  const showSimulatorOnly = activePage === 'simulasi';
  const showAuditOnly = activePage === 'audit';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
            OWNER DASHBOARD · PLATFORM REVENUE & UNIT ECONOMICS
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-0.5">
            {showSimulatorOnly
              ? 'Simulasi Proyeksi Profit Aplikasi'
              : showAuditOnly
              ? 'Audit Margin Transaksi Per Pickup'
              : 'Keuntungan Pemilik Aplikasi LimbahKu'}
          </h1>
        </div>
        <Badge tone="gold">LIVE SYNC · SEMUA ROLE</Badge>
      </div>

      {/* SECTION 1: LIVE PLATFORM PROFIT HERO */}
      {!showSimulatorOnly && !showAuditOnly && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <CommandSurface className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[var(--cmd-accent)]">
                  <Landmark className="h-4 w-4" /> Profit Bersih Aplikasi (Real-Time)
                </span>
                <Badge tone={platformMetrics.netPlatformProfit >= 0 ? 'emerald' : 'amber'}>
                  Margin {platformMetrics.marginPercent}%
                </Badge>
              </div>

              <div>
                <div className="font-mono text-4xl sm:text-5xl font-bold">
                  {formatRp(platformMetrics.netPlatformProfit)}
                </div>
                <p className="text-xs text-[var(--cmd-muted)] mt-2">
                  Dihitung otomatis dari seluruh transaksi Restoran (Non-Sub & Overage), Ongkos Petani, Langganan Pro,
                  dan Admin Tarik Saldo dikurangi Komisi Driver.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-[var(--cmd-line)]">
                <div>
                  <div className="font-mono text-base font-bold text-[var(--cmd-accent)]">
                    {formatRp(platformMetrics.totalPlatformRevenue)}
                  </div>
                  <div className="text-xs text-[var(--cmd-muted)]">Total Omzet Masuk</div>
                </div>
                <div>
                  <div className="font-mono text-base font-bold text-amber-400">
                    -{formatRp(platformMetrics.totalDriverPayout)}
                  </div>
                  <div className="text-xs text-[var(--cmd-muted)]">Komisi Driver Keluar</div>
                </div>
                <div>
                  <div className="font-mono text-base font-bold">
                    {platformMetrics.completedCount}/{platformMetrics.totalPickups}
                  </div>
                  <div className="text-xs text-[var(--cmd-muted)]">Pickup Selesai</div>
                </div>
              </div>
            </CommandSurface>

            <Card className="lg:col-span-5 flex flex-col justify-between gap-4 bg-[var(--surface-alt)]">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-sm text-[var(--ink)]">
                  <TrendingUp className="h-4 w-4 text-[var(--accent)]" /> 4 Sumber Pendapatan LimbahKu
                </div>
                <p className="text-xs text-[var(--muted)] leading-relaxed">
                  Setiap peran menyumbang alur kas yang jelas agar platform tetap profitable secara berkelanjutan.
                </p>
              </div>
              <div className="rounded-lg bg-[var(--surface)] border border-[var(--line)] px-3.5 py-2">
                <KVRow
                  label="1. Pickup Non-Sub & Overage Resto"
                  value={formatRp(platformMetrics.pickupRestaurantRevenue)}
                  valueClass="font-bold text-[var(--ink)]"
                  mono
                />
                <KVRow
                  label="2. Ongkos Pasokan Petani (Rp 1rb/kg)"
                  value={formatRp(platformMetrics.farmerShippingRevenue)}
                  valueClass="font-bold text-[var(--ink)]"
                  mono
                />
                <KVRow
                  label="3. Langganan LimbahKu Pro"
                  value={formatRp(platformMetrics.subscriptionRevenue)}
                  valueClass="font-bold text-[var(--accent)]"
                  mono
                />
                <KVRow
                  label="4. Admin Tarik Saldo Driver"
                  value={formatRp(platformMetrics.withdrawAdminRevenue)}
                  mono
                />
              </div>
            </Card>
          </div>

          {/* 4 REVENUE CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="space-y-1">
              <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                <span>Restoran (Pickup/Overage)</span>
                <Receipt className="h-4 w-4 text-[var(--accent)]" />
              </div>
              <div className="font-mono text-xl font-bold text-[var(--ink)]">
                {formatRp(platformMetrics.pickupRestaurantRevenue)}
              </div>
              <div className="text-[11px] text-[var(--muted)]">Rp 15rb + Rp 1.500/kg / Overage Pro</div>
            </Card>

            <Card className="space-y-1">
              <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                <span>Petani (Ongkos Pasokan)</span>
                <ArrowDownLeft className="h-4 w-4 text-[var(--accent)]" />
              </div>
              <div className="font-mono text-xl font-bold text-[var(--ink)]">
                {formatRp(platformMetrics.farmerShippingRevenue)}
              </div>
              <div className="text-[11px] text-[var(--muted)]">Rp 1.000/kg dibayar saat terima</div>
            </Card>

            <Card className="space-y-1">
              <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                <span>Subscription Pro</span>
                <Crown className="h-4 w-4 text-amber-500" />
              </div>
              <div className="font-mono text-xl font-bold text-[var(--accent)]">
                {formatRp(platformMetrics.subscriptionRevenue)}
              </div>
              <div className="text-[11px] text-[var(--muted)]">Pro UMKM 149rb · Bisnis 349rb</div>
            </Card>

            <Card className="space-y-1">
              <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                <span>Beban Komisi Driver</span>
                <Truck className="h-4 w-4 text-[var(--danger-ink)]" />
              </div>
              <div className="font-mono text-xl font-bold text-[var(--danger-ink)]">
                -{formatRp(platformMetrics.totalDriverPayout)}
              </div>
              <div className="text-[11px] text-[var(--muted)]">Rp 25rb + Rp 1.200/kg (cair saat lunas)</div>
            </Card>
          </div>
        </>
      )}

      {/* SECTION 2: AUDIT MARGIN PER PICKUP */}
      {!showSimulatorOnly && (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[var(--accent)]" /> Audit Margin Aplikasi Per Pickup
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Rumus per transaksi: (Bayaran Restoran + Ongkos Petani) − Komisi Driver = Margin Aplikasi
              </p>
            </div>
            <Badge tone="slate">{platformMetrics.pickupAuditRows.length} Order</Badge>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--line)] font-mono text-[11px] text-[var(--muted)] uppercase">
                  <th className="py-2.5 pr-3">Kode</th>
                  <th className="py-2.5 pr-3">Restoran & Status</th>
                  <th className="py-2.5 pr-3 text-right">Berat</th>
                  <th className="py-2.5 pr-3 text-right">Masuk Resto</th>
                  <th className="py-2.5 pr-3 text-right">Masuk Petani</th>
                  <th className="py-2.5 pr-3 text-right">Keluar Driver</th>
                  <th className="py-2.5 text-right">Margin App</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {platformMetrics.pickupAuditRows.map((row) => (
                  <tr key={row.id}>
                    <td className="py-3 pr-3 font-mono font-bold text-[var(--ink)] whitespace-nowrap">{row.id}</td>
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-[var(--ink)]">{row.restaurantName}</div>
                      <div className="mt-0.5 flex flex-wrap gap-1">
                        <Badge tone={getStatusMeta(row.status).tone}>{getStatusMeta(row.status).label}</Badge>
                        {row.isProCovered && <Badge tone="gold">Kuota Pro</Badge>}
                        {row.overageKg > 0 && <Badge tone="amber">Overage +{row.overageKg} kg</Badge>}
                      </div>
                    </td>
                    <td className="py-3 pr-3 font-mono text-right whitespace-nowrap">{formatKg(row.weightKg)}</td>
                    <td className="py-3 pr-3 font-mono text-right whitespace-nowrap text-[var(--ink)]">
                      {row.isProCovered ? 'Rp 0 (Pro)' : formatRp(row.resPaid)}
                    </td>
                    <td className="py-3 pr-3 font-mono text-right whitespace-nowrap text-[var(--ink)]">
                      {formatRp(row.frmPaid)}
                    </td>
                    <td className="py-3 pr-3 font-mono text-right whitespace-nowrap text-[var(--danger-ink)]">
                      {row.drvCost > 0 ? `-${formatRp(row.drvCost)}` : '—'}
                    </td>
                    <td
                      className={`py-3 font-mono font-bold text-right whitespace-nowrap ${
                        row.margin >= 0 ? 'text-[var(--accent)]' : 'text-[var(--danger-ink)]'
                      }`}
                    >
                      {row.margin >= 0 ? `+${formatRp(row.margin)}` : formatRp(row.margin)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* SECTION 3: INTERACTIVE MONTHLY BUSINESS SIMULATOR */}
      {!showAuditOnly && (
        <Card className="space-y-5 border-2 border-[var(--line-strong)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold flex items-center gap-2">
                <Calculator className="h-5 w-5 text-[var(--accent)]" /> Simulasi Proyeksi Profit Bulanan LimbahKu
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Geser atau ubah angka di bawah untuk memproyeksikan keuntungan bisnis saat skala mitra bertambah.
              </p>
            </div>
            <Badge tone="green">Unit Economics Simulator</Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="sim-nonsub" className="block text-xs font-semibold text-[var(--ink)] mb-1">
                  Pickup Non-Sub / Bulan
                </label>
                <input
                  id="sim-nonsub"
                  type="number"
                  min="0"
                  step="10"
                  value={simNonSubPickups}
                  onChange={(e) => setSimNonSubPickups(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className={`${inputClass} font-mono font-bold`}
                />
              </div>
              <div>
                <label htmlFor="sim-kg" className="block text-xs font-semibold text-[var(--ink)] mb-1">
                  Rata-rata Berat / Pickup (kg)
                </label>
                <input
                  id="sim-kg"
                  type="number"
                  min="5"
                  max="50"
                  value={simAvgKg}
                  onChange={(e) => setSimAvgKg(Math.max(1, parseInt(e.target.value, 10) || 10))}
                  className={`${inputClass} font-mono font-bold`}
                />
              </div>
              <div>
                <label htmlFor="sim-umkm" className="block text-xs font-semibold text-[var(--ink)] mb-1">
                  Member Pro UMKM (149rb/bln)
                </label>
                <input
                  id="sim-umkm"
                  type="number"
                  min="0"
                  value={simProUmkm}
                  onChange={(e) => setSimProUmkm(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className={`${inputClass} font-mono font-bold`}
                />
              </div>
              <div>
                <label htmlFor="sim-bisnis" className="block text-xs font-semibold text-[var(--ink)] mb-1">
                  Member Pro Bisnis (349rb/bln)
                </label>
                <input
                  id="sim-bisnis"
                  type="number"
                  min="0"
                  value={simProBisnis}
                  onChange={(e) => setSimProBisnis(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className={`${inputClass} font-mono font-bold`}
                />
              </div>
            </div>

            <div className="lg:col-span-6 rounded-xl bg-[var(--bg)] border border-[var(--line)] p-4 space-y-2">
              <KVRow
                label="Omzet Pickup Non-Sub (Resto + Petani)"
                value={formatRp(simNonSubResRev + simNonSubFrmRev)}
                mono
              />
              <KVRow
                label="Omzet Subscription Pro (UMKM + Bisnis)"
                value={formatRp(simProUmkmSubRev + simProBisnisSubRev)}
                valueClass="font-bold text-[var(--accent)]"
                mono
              />
              <KVRow
                label="Ongkos Pasokan Petani (dari Order Pro)"
                value={formatRp(simProUmkmFrmRev + simProBisnisFrmRev)}
                mono
              />
              <KVRow
                label="Total Beban Komisi Driver"
                value={`-${formatRp(simTotalDriverCost)}`}
                valueClass="font-bold text-[var(--danger-ink)]"
                mono
              />
              <div className="pt-2 mt-2 border-t border-[var(--line)] flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[var(--ink)]">Proyeksi Profit Bersih / Bulan</div>
                  <div className="font-mono text-[11px] text-[var(--muted)]">
                    Margin Bersih {simMarginPct}% dari {formatRp(simTotalRevenue)}
                  </div>
                </div>
                <div
                  className={`font-mono text-2xl font-bold ${
                    simNetProfit >= 0 ? 'text-[var(--accent)]' : 'text-[var(--danger-ink)]'
                  }`}
                >
                  {formatRp(simNetProfit)}
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
