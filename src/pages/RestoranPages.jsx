import React, { useState } from 'react';
import {
  Award,
  Bell,
  Camera,
  CheckCircle2,
  Clock,
  Crown,
  FileCheck2,
  Info,
  Plus,
  Receipt,
  Scale,
  Store,
  Truck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  BADGE_TIERS,
  PAYMENT_METHODS,
  PRO_TIERS,
  RESTAURANT_BASE_FEE,
  RESTAURANT_RATE_PER_KG,
  TRACKING_STEPS,
  WASTE_TYPES,
  calculateRestaurantFee,
  calculateRestaurantFeeDetail,
  formatKg,
  formatRp,
  getRestaurantBadge,
  getStatusMeta,
  getStepIndex,
} from '../db/schema';
import { Badge, Button, Card, CommandSurface, KVRow, RouteMapIllustration, inputClass } from '../components/UI';

export function RestoranPages() {
  const {
    db,
    activePage,
    setActivePage,
    selectedPickupId,
    setSelectedPickupId,
    metrics,
    createPickup,
    triggerAutoPickup,
    confirmWeightAndPayRestaurant,
    updateProfile,
    markNotificationsRead,
    logout,
  } = useApp();

  const user = db.users.restoran;
  const freeQuotaKg = user.freeQuotaKg || (user.isPro ? 20 : 0);
  const activeProTier = user.proTier ? PRO_TIERS[user.proTier] : null;
  const myPickups = db.pickups.filter((p) => p.restaurantName === user.name);
  const activePickup =
    myPickups.find((p) => p.id === selectedPickupId) ||
    myPickups.find((p) => p.status !== 'completed') ||
    myPickups[0];

  const { tier, nextTier } = getRestaurantBadge(metrics.resKg);

  const [wasteType, setWasteType] = useState('Sisa Makanan');
  const [estWeight, setEstWeight] = useState('15');
  const [volume, setVolume] = useState('2 Tong (40L)');
  const [pickupDate, setPickupDate] = useState(new Date().toISOString().slice(0, 10));
  const [pickupTime, setPickupTime] = useState('14:00 WIB');
  const [address, setAddress] = useState(user.address);
  const [notes, setNotes] = useState('Hubungi satpam saat tiba di gerbang dapur belakang.');
  const [justCreatedId, setJustCreatedId] = useState(null);
  const [payMethod, setPayMethod] = useState(PAYMENT_METHODS[0]);

  const [editMode, setEditMode] = useState(false);
  const [profForm, setProfForm] = useState({
    name: user.name,
    ownerName: user.ownerName,
    phone: user.phone,
    email: user.email,
    address: user.address,
    pickupSpot: user.pickupSpot,
  });

  // === 1. DASHBOARD ===
  if (activePage === 'dashboard') {
    const ongoing = myPickups.find((p) => p.status !== 'completed');
    const needsPayment =
      ongoing &&
      ongoing.actualWeightKg &&
      (!ongoing.restaurantConfirmedWeight || ongoing.restaurantPayment?.status === 'unpaid');

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
              ECO-FRIENDLY RESTAURANT · {tier.name}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)] mt-0.5">
              Halo, {user.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge tone="emerald">Eco-Friendly · {tier.name}</Badge>
              {user.isPro ? (
                <Badge tone="gold">
                  {activeProTier?.name || 'Pro'} · Gratis ≤ {freeQuotaKg} kg/pickup
                </Badge>
              ) : (
                <Badge tone="slate">Non-Subscription · Bayar Per Pickup</Badge>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {user.isPro && (
              <Button
                variant="outline"
                onClick={() => {
                  const id = triggerAutoPickup();
                  if (id) setActivePage('tracking');
                }}
              >
                <Clock className="h-4 w-4" /> Jalankan Auto-Pickup
              </Button>
            )}
            <Button onClick={() => { setJustCreatedId(null); setActivePage('setor'); }}>
              <Plus className="h-4 w-4" /> Buat Pickup Baru
            </Button>
          </div>
        </div>

        {/* Command KPI + Subscription & Official Certificate Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <CommandSurface className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="flex items-center justify-between gap-2 text-xs text-[var(--cmd-muted)]">
              <span>Total Sampah Organik Terkelola Mandiri</span>
              <span className="font-mono font-semibold text-[var(--cmd-accent)]">
                ▲ {metrics.resCo2} kg CO2e dihindari
              </span>
            </div>
            <div className="font-mono text-4xl sm:text-5xl font-bold tracking-tight">
              {formatKg(metrics.resKg)}
            </div>
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[var(--cmd-line)]">
              <div>
                <div className="font-mono text-lg font-bold">{metrics.resPickupCount}x</div>
                <div className="text-xs text-[var(--cmd-muted)]">Pickup Selesai</div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold">{metrics.resCo2} kg</div>
                <div className="text-xs text-[var(--cmd-muted)]">Reduksi CO2</div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold text-[var(--cmd-accent)]">
                  {user.isPro ? 'Rp 0' : 'Per Pickup'}
                </div>
                <div className="text-xs text-[var(--cmd-muted)]">
                  {user.isPro ? 'Tercover Pro' : 'Skema Biaya'}
                </div>
              </div>
            </div>
          </CommandSurface>

          <Card className="lg:col-span-5 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--muted)]">
                <span>Keuntungan Mitra Restoran</span>
                <FileCheck2 className="h-4 w-4 text-[var(--accent)]" />
              </div>
              <div className="mt-2 font-display text-xl font-bold text-[var(--ink)]">
                Surat Bukti Resmi Pemerintah & Badge Eco-Friendly
              </div>
              <p className="mt-1.5 text-xs text-[var(--muted)] leading-relaxed">
                No. Surat: <span className="font-mono font-semibold text-[var(--ink)]">{user.certificateNo}</span>.{' '}
                {user.isPro
                  ? 'Langganan Pro aktif — semua setoran sampah gratis Rp 0/pickup.'
                  : 'Upgrade ke Pro (Rp 149rb/bln) agar tidak perlu bayar tiap setoran sampah.'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Button variant="outline" className="text-xs" onClick={() => setActivePage('keuntungan')}>
                Surat Bukti & Badge
              </Button>
              <Button variant="gold" className="text-xs" onClick={() => setActivePage('pro')}>
                <Crown className="h-3.5 w-3.5" /> {user.isPro ? 'Status Pro' : 'Langganan Pro'}
              </Button>
            </div>
          </Card>
        </div>

        {/* Active Shipment & Upcoming Schedule */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <Card className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[var(--ink)]">Status Pengiriman Aktif</h2>
              {ongoing ? (
                <Badge tone={getStatusMeta(ongoing.status).tone}>{getStatusMeta(ongoing.status).label}</Badge>
              ) : (
                <Badge tone="green">Semua Selesai</Badge>
              )}
            </div>

            {ongoing ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]">
                    <Truck className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-sm text-[var(--ink)]">
                      <span className="font-mono">{ongoing.id}</span> · {ongoing.wasteType} (Est.{' '}
                      <span className="font-mono">{formatKg(ongoing.estimatedWeightKg)}</span>)
                    </div>
                    <p className="text-xs text-[var(--muted)] mt-1">
                      {ongoing.driverName
                        ? `Driver: ${ongoing.driverName} (${ongoing.driverPlate}) · ${ongoing.etaText}`
                        : 'Sedang mencarikan driver terdekat di sekitar lokasi Anda.'}
                    </p>
                  </div>
                </div>

                {needsPayment && (
                  <div className="rounded-lg bg-[var(--warn-bg)] border border-[var(--warn-border)] p-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-[var(--warn-ink)]">
                      <strong className="block">
                        {user.isPro
                          ? `Berat aktual ${formatKg(ongoing.actualWeightKg)} siap dikonfirmasi (Rp 0 · Member Pro)`
                          : `Tagihan Pickup: ${formatRp(ongoing.restaurantPayment?.amount)} (${formatKg(ongoing.actualWeightKg)})`}
                      </strong>
                      <span>
                        {user.isPro
                          ? 'Konfirmasi berat agar driver menerima Bukti #1 dan segera mengangkut.'
                          : 'Selesaikan pembayaran di lokasi agar Driver menerima Bukti Pembayaran #1.'}
                      </span>
                    </div>
                    <Button
                      className="text-xs px-3.5"
                      onClick={() => {
                        setSelectedPickupId(ongoing.id);
                        setActivePage('tracking');
                      }}
                    >
                      {user.isPro ? 'Konfirmasi Berat' : 'Konfirmasi & Bayar'}
                    </Button>
                  </div>
                )}

                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => {
                    setSelectedPickupId(ongoing.id);
                    setActivePage('tracking');
                  }}
                >
                  Lacak Pengiriman & Pembayaran (9 Tahap)
                </Button>
              </div>
            ) : (
              <div className="py-6 text-center space-y-3">
                <p className="text-sm text-[var(--muted)]">Belum ada pickup yang sedang berjalan.</p>
                <Button onClick={() => setActivePage('setor')}>Buat Permintaan Pickup</Button>
              </div>
            )}
          </Card>

          <Card className="lg:col-span-5 flex flex-col justify-between gap-4 bg-[var(--surface-alt)]">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--muted)]">
                <span>Jadwal Pickup Terdekat</span>
                <Clock className="h-4 w-4 text-[var(--accent)]" />
              </div>
              <p className="font-display text-base font-bold text-[var(--ink)]">
                Besok · <span className="font-mono">09:00 WIB</span> — Sayuran & Buah (Est. 12 kg)
              </p>
              <p className="text-xs text-[var(--muted)] leading-relaxed">
                {user.isPro
                  ? `Auto-Schedule Pro aktif (${user.autoScheduleText}) · Bebas biaya per pickup.`
                  : 'Non-Sub dikenakan Rp 15.000 + Rp 1.500/kg per pickup. Berlangganan Pro agar Rp 0 per setoran.'}
              </p>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-[var(--line)]">
              <span className="text-xs text-[var(--muted)]">
                Badge Berikutnya: <strong className="text-[var(--ink)]">{nextTier?.name || 'Maksimal'}</strong>
              </span>
              <button
                type="button"
                onClick={() => setActivePage('dampak')}
                className="text-xs font-bold text-[var(--accent)] hover:underline cursor-pointer"
              >
                Lihat Dampak →
              </button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // === 2. SETOR SAMPAH ===
  if (activePage === 'setor') {
    const createdPickup = justCreatedId ? db.pickups.find((p) => p.id === justCreatedId) : null;
    if (createdPickup) {
      return (
        <div className="max-w-xl mx-auto space-y-5">
          <CommandSurface className="text-center space-y-3">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-ink)]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-bold">Permintaan Pickup Terkirim</h1>
            <p className="text-xs text-[var(--cmd-muted)]">
              {user.isPro
                ? 'Biaya pickup Rp 0 (Tercover Langganan Pro). Menunggu driver menjemput.'
                : 'Pembayaran dilakukan di lokasi setelah driver menimbang berat aktual.'}
            </p>
            <div>
              <Badge tone="amber">Status: Menunggu Driver</Badge>
            </div>
          </CommandSurface>

          <Card>
            <h2 className="font-display text-base font-bold text-[var(--ink)] mb-2">
              Ringkasan Permintaan <span className="font-mono">{createdPickup.id}</span>
            </h2>
            <KVRow label="Jenis Sampah" value={createdPickup.wasteType} />
            <KVRow label="Estimasi Berat" value={`${formatKg(createdPickup.estimatedWeightKg)} (${createdPickup.volume})`} mono />
            <KVRow label="Tanggal & Waktu" value={`${createdPickup.pickupDate} · ${createdPickup.pickupTime}`} mono />
            <KVRow label="Alamat Pickup" value={createdPickup.restaurantAddress} />
            <KVRow
              label="Skema Biaya Pickup"
              value={
                user.isPro
                  ? 'Rp 0 (Tercover Subscription Pro)'
                  : `Est. ${formatRp(createdPickup.restaurantPayment?.amount)} (Bayar di lokasi)`
              }
              valueClass="font-bold text-[var(--accent)]"
              mono
            />
          </Card>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button onClick={() => setActivePage('tracking')}>Lihat Tracking & Pembayaran</Button>
            <Button variant="outline" onClick={() => { setJustCreatedId(null); setActivePage('dashboard'); }}>
              Kembali ke Dashboard
            </Button>
          </div>
        </div>
      );
    }

    const estKgNum = parseFloat(estWeight) || 0;
    const estFee = calculateRestaurantFee(estKgNum, user.isPro);

    const handleSubmit = (e) => {
      e.preventDefault();
      const newId = createPickup({
        wasteType,
        estimatedWeightKg: estWeight,
        volume,
        pickupDate,
        pickupTime,
        address,
        notes,
      });
      setJustCreatedId(newId);
    };

    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--ink)]">Setor Sampah / Buat Pickup</h1>
          <p className="text-sm text-[var(--muted)] mt-1">
            Isi estimasi sampah organik untuk menjadwalkan penjemputan oleh driver LimbahKu.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <Card className="space-y-5">
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-2.5">
                Jenis Sampah Organik
              </span>
              <div className="flex flex-wrap gap-2">
                {WASTE_TYPES.map((wt) => {
                  const sel = wasteType === wt;
                  return (
                    <button
                      key={wt}
                      type="button"
                      onClick={() => setWasteType(wt)}
                      className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                        sel
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                          : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--ink)]'
                      }`}
                    >
                      {wt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="est-weight" className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                  Estimasi Berat (kg)
                </label>
                <input
                  id="est-weight"
                  type="number"
                  step="0.5"
                  min="1"
                  value={estWeight}
                  onChange={(e) => setEstWeight(e.target.value)}
                  className={`${inputClass} font-mono font-bold`}
                  required
                />
              </div>
              <div>
                <label htmlFor="est-volume" className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                  Jumlah / Volume Wadah
                </label>
                <input
                  id="est-volume"
                  type="text"
                  value={volume}
                  onChange={(e) => setVolume(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pickup-date" className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                  Tanggal Pickup
                </label>
                <input
                  id="pickup-date"
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className={`${inputClass} font-mono`}
                  required
                />
              </div>
              <div>
                <label htmlFor="pickup-time" className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                  Waktu Pickup
                </label>
                <select
                  id="pickup-time"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className={`${inputClass} font-mono`}
                >
                  <option>09:00 WIB</option>
                  <option>11:00 WIB</option>
                  <option>14:00 WIB</option>
                  <option>16:00 WIB</option>
                  <option>19:00 WIB</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="pickup-addr" className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                Lokasi Pengambilan
              </label>
              <input
                id="pickup-addr"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label htmlFor="pickup-notes" className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
                Catatan Tambahan untuk Driver
              </label>
              <textarea
                id="pickup-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Live Pricing Estimate Box */}
            <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--ink)] flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-[var(--accent)]" /> Estimasi Biaya Jasa Pickup
                </span>
                <Badge tone={user.isPro ? 'gold' : 'slate'}>
                  {user.isPro ? 'Subscription Pro' : 'Non-Subscription'}
                </Badge>
              </div>
              {user.isPro ? (
                (() => {
                  const fd = calculateRestaurantFeeDetail(estKgNum, true, freeQuotaKg);
                  return (
                    <>
                      <KVRow
                        label={`Kuota Gratis ${activeProTier?.name || 'Pro'} (Maks ${freeQuotaKg} kg)`}
                        value={`${fd.freeCoveredKg} kg (Rp 0)`}
                        valueClass="font-bold text-[var(--accent)]"
                        mono
                      />
                      {fd.overageKg > 0 ? (
                        <>
                          <KVRow
                            label={`Kelebihan Berat (+${fd.overageKg} kg × Rp 1.500 · Bebas Base Fee)`}
                            value={formatRp(fd.total)}
                            valueClass="font-bold text-[var(--ink)]"
                            mono
                          />
                          <p className="text-[11px] text-[var(--muted)] pt-1">
                            Karena melebihi kuota {freeQuotaKg} kg/pickup, Anda hanya membayar kelebihan {fd.overageKg} kg di lokasi.
                          </p>
                        </>
                      ) : (
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-xs text-[var(--muted)]">Dalam batas kuota gratis per pickup</span>
                          <span className="font-mono text-lg font-bold text-[var(--accent)]">Rp 0 (Gratis)</span>
                        </div>
                      )}
                    </>
                  );
                })()
              ) : (
                <>
                  <KVRow label="Biaya Jemput Dasar" value={formatRp(RESTAURANT_BASE_FEE)} mono />
                  <KVRow
                    label={`Estimasi Berat (${estKgNum} kg × ${formatRp(RESTAURANT_RATE_PER_KG)})`}
                    value={formatRp(estKgNum * RESTAURANT_RATE_PER_KG)}
                    mono
                  />
                  <KVRow
                    label="Estimasi Total Tagihan"
                    value={formatRp(estFee)}
                    valueClass="font-bold text-base text-[var(--accent)]"
                    mono
                  />
                  <p className="text-[11px] text-[var(--muted)] flex items-start gap-1.5 pt-1">
                    <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[var(--accent)]" />
                    <span>
                      Tagihan final dihitung dari <strong>berat aktual timbangan driver di lokasi</strong>. Bayar di lokasi agar driver menerima Bukti Pembayaran #1.
                    </span>
                  </p>
                </>
              )}
            </div>

            <Button type="submit" className="w-full">
              Konfirmasi Pickup
            </Button>
          </Card>
        </form>
      </div>
    );
  }

  // === 3. LIVE TRACKING & PEMBAYARAN PICKUP DI LOKASI ===
  if (activePage === 'tracking') {
    if (!activePickup) {
      return (
        <Card className="text-center py-10 space-y-3">
          <p className="text-sm text-[var(--muted)]">Belum ada pickup untuk dilacak.</p>
          <Button onClick={() => setActivePage('setor')}>Buat Pickup Sekarang</Button>
        </Card>
      );
    }
    const currentIdx = getStepIndex(activePickup.status);
    const pay = activePickup.restaurantPayment || { status: 'unpaid', amount: 0 };
    const isPaidOrPro = pay.status === 'paid' || pay.status === 'covered_by_pro';
    const wt = activePickup.actualWeightKg || activePickup.estimatedWeightKg;
    const feeDetail = calculateRestaurantFeeDetail(wt, user.isPro, freeQuotaKg);
    const fee = feeDetail.total;
    const isFullyFreePro = user.isPro && fee === 0;

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-[var(--ink)]">Tracking & Pembayaran Pickup</h1>
            <p className="text-xs text-[var(--muted)]">Pantau 9 tahap penyaluran, konfirmasi berat, dan pembayaran di lokasi</p>
          </div>
          <div>
            <label htmlFor="select-pickup-track" className="sr-only">Pilih kode pickup</label>
            <select
              id="select-pickup-track"
              value={activePickup.id}
              onChange={(e) => setSelectedPickupId(e.target.value)}
              className="min-h-[44px] rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-xs font-mono font-semibold text-[var(--ink)]"
            >
              {myPickups.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} · {p.wasteType} ({getStatusMeta(p.status).label})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 space-y-4">
            <RouteMapIllustration
              fromLabel={activePickup.restaurantName}
              toLabel={activePickup.farmerName}
              eta={activePickup.etaText}
            />

            {/* Konfirmasi Berat & Pembayaran di Lokasi */}
            <Card className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-display text-base font-bold">
                  <Scale className="h-4 w-4 text-[var(--accent)]" /> Penimbangan & Pembayaran Lokasi
                </span>
                {pay.status === 'covered_by_pro' ? (
                  <Badge tone="gold">Tercover Pro · Rp 0</Badge>
                ) : pay.status === 'paid' ? (
                  <Badge tone="green">LUNAS</Badge>
                ) : activePickup.actualWeightKg ? (
                  <Badge tone="amber">Menunggu Pembayaran</Badge>
                ) : (
                  <Badge tone="slate">Belum Ditimbang</Badge>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-[var(--bg)] border border-[var(--line)] p-3.5">
                  <div className="text-xs text-[var(--muted)]">Estimasi Awal</div>
                  <div className="font-mono text-2xl font-bold text-[var(--ink)] mt-0.5">
                    {formatKg(activePickup.estimatedWeightKg)}
                  </div>
                </div>
                <div className="rounded-lg bg-[var(--cmd-bg)] text-[var(--cmd-ink)] border border-[var(--line)] p-3.5">
                  <div className="text-xs text-[var(--cmd-muted)]">Berat Aktual Driver</div>
                  <div className="font-mono text-2xl font-bold text-[var(--cmd-accent)] mt-0.5">
                    {activePickup.actualWeightKg ? formatKg(activePickup.actualWeightKg) : 'Menunggu'}
                  </div>
                </div>
              </div>

              {activePickup.proofPhotoName && (
                <div className="rounded-lg border border-dashed border-[var(--line)] bg-[var(--bg)] p-3 flex items-center gap-3">
                  <Camera className="h-5 w-5 text-[var(--accent)] shrink-0" />
                  <div className="text-xs">
                    <div className="font-mono font-semibold text-[var(--ink)]">{activePickup.proofPhotoName}</div>
                    <div className="text-[var(--muted)]">Bukti timbangan oleh {activePickup.driverName || 'Driver'}</div>
                  </div>
                </div>
              )}

              {/* Payment Breakdown & Action */}
              {activePickup.actualWeightKg && (
                <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>Rincian Pembayaran Restoran</span>
                    <span className="font-mono text-[var(--muted)]">{pay.invoiceId}</span>
                  </div>

                  {user.isPro || pay.status === 'covered_by_pro' ? (
                    <div className="space-y-1">
                      <KVRow
                        label="Paket Langganan"
                        value={`${activeProTier?.name || 'LimbahKu Pro'} (Gratis ≤ ${freeQuotaKg || 20} kg/pickup)`}
                        valueClass="font-bold text-[var(--accent)]"
                      />
                      <KVRow
                        label="Berat Tercover Kuota Gratis"
                        value={`${feeDetail.freeCoveredKg} kg · Rp 0`}
                        valueClass="font-bold text-[var(--accent)]"
                        mono
                      />
                      {feeDetail.overageKg > 0 && (
                        <KVRow
                          label={`Kelebihan Berat (+${feeDetail.overageKg} kg × Rp 1.500)`}
                          value={formatRp(fee)}
                          valueClass="font-bold text-base text-[var(--ink)]"
                          mono
                        />
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <KVRow label="Biaya Jemput Dasar" value={formatRp(RESTAURANT_BASE_FEE)} mono />
                      <KVRow
                        label={`Berat Aktual (${wt} kg × ${formatRp(RESTAURANT_RATE_PER_KG)})`}
                        value={formatRp(Math.round(wt * RESTAURANT_RATE_PER_KG))}
                        mono
                      />
                      <KVRow
                        label="Total Tagihan Pickup"
                        value={formatRp(fee)}
                        valueClass="font-bold text-base text-[var(--ink)]"
                        mono
                      />
                    </div>
                  )}

                  {isPaidOrPro && activePickup.restaurantConfirmedWeight ? (
                    <div className="rounded-lg bg-[var(--accent-soft)] border border-[var(--accent)] p-3 text-xs text-[var(--accent-soft-ink)] space-y-1">
                      <div className="font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4" /> Bukti Pembayaran #1 Terkirim ke Driver
                      </div>
                      <div className="font-mono">
                        {pay.invoiceId} · {pay.method} · {pay.paidAt}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 pt-1">
                      {!isFullyFreePro && (
                        <div className="space-y-1.5">
                          <label htmlFor="res-pay-method" className="block text-xs font-semibold text-[var(--ink)]">
                            Pilih Metode Pembayaran {user.isPro ? 'Kelebihan Berat (Overage)' : ''}
                          </label>
                          <select
                            id="res-pay-method"
                            value={payMethod}
                            onChange={(e) => setPayMethod(e.target.value)}
                            className={inputClass}
                          >
                            {PAYMENT_METHODS.map((m) => (
                              <option key={m} value={m}>{m}</option>
                            ))}
                          </select>
                        </div>
                      )}
                      <Button
                        className="w-full"
                        onClick={() => confirmWeightAndPayRestaurant(activePickup.id, payMethod)}
                      >
                        {isFullyFreePro
                          ? `Konfirmasi Berat (${formatKg(wt)}) · Gratis Kuota Pro`
                          : user.isPro
                          ? `Konfirmasi Berat & Bayar Overage ${formatRp(fee)}`
                          : `Konfirmasi Berat & Bayar ${formatRp(fee)}`}
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </Card>

            <Card>
              <h2 className="font-display text-base font-bold mb-2">Informasi Pengiriman</h2>
              <KVRow label="Kode Pickup" value={activePickup.id} mono />
              <KVRow
                label="Driver"
                value={activePickup.driverName ? `${activePickup.driverName} (${activePickup.driverPlate})` : 'Menunggu'}
              />
              <KVRow label="Jenis Sampah" value={activePickup.wasteType} />
              <KVRow label="Tujuan Pengolah" value={activePickup.farmerName} />
            </Card>
          </div>

          <Card className="lg:col-span-6">
            <h2 className="font-display text-base font-bold mb-5">Progres Penyaluran Real-Time (9 Tahap)</h2>
            <div className="space-y-3.5">
              {TRACKING_STEPS.map((st, idx) => {
                const done = idx < currentIdx || activePickup.status === 'completed';
                const active = idx === currentIdx && activePickup.status !== 'completed';
                const ts = activePickup.timestamps?.[st.key];
                return (
                  <div key={st.key} className="flex items-center justify-between gap-3 py-1">
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                          done
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                            : active
                            ? 'bg-[var(--ink)] text-[var(--bg)] ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--surface)]'
                            : 'bg-[var(--surface-alt)] text-[var(--muted)] border border-[var(--line)]'
                        }`}
                      >
                        {st.step}
                      </span>
                      <span
                        className={`text-sm ${
                          active
                            ? 'font-bold text-[var(--ink)]'
                            : done
                            ? 'font-semibold text-[var(--ink)]'
                            : 'text-[var(--muted)]'
                        }`}
                      >
                        {st.label}
                      </span>
                    </div>
                    <span className={`font-mono text-xs ${active ? 'font-bold text-[var(--accent)]' : 'text-[var(--muted)]'}`}>
                      {ts || (active ? 'Aktif' : '—')}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // === 4. HISTORY ===
  if (activePage === 'history') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold">Riwayat Setoran & Pembayaran</h1>
            <p className="text-xs text-[var(--muted)]">Pilih riwayat untuk melihat detail tracking & bukti pembayaran</p>
          </div>
          <Badge tone="emerald">{myPickups.length} Transaksi</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myPickups.map((p) => {
            const meta = getStatusMeta(p.status);
            const pay = p.restaurantPayment;
            return (
              <Card
                key={p.id}
                onClick={() => {
                  setSelectedPickupId(p.id);
                  setActivePage('tracking');
                }}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono font-bold text-sm text-[var(--ink)]">
                    {p.pickupDate} · {p.id}
                  </span>
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                </div>
                <KVRow label="Jenis Sampah" value={p.wasteType} />
                <KVRow
                  label="Berat"
                  value={
                    p.receivedWeightKg
                      ? `${formatKg(p.receivedWeightKg)} (Diterima)`
                      : p.actualWeightKg
                      ? `${formatKg(p.actualWeightKg)} (Aktual)`
                      : `Est. ${formatKg(p.estimatedWeightKg)}`
                  }
                  valueClass="font-bold text-[var(--accent)]"
                  mono
                />
                <KVRow
                  label="Pembayaran Restoran"
                  value={
                    pay?.status === 'covered_by_pro'
                      ? 'Rp 0 (Pro)'
                      : pay?.status === 'paid'
                      ? `${formatRp(pay.amount)} (Lunas)`
                      : `${formatRp(pay?.amount || 0)} (Belum Bayar)`
                  }
                  mono
                />
                <KVRow label="Pengolah" value={p.farmerName} />
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // === 5. DAMPAK & BADGE ===
  if (activePage === 'dampak') {
    const progressPct = nextTier
      ? Math.min(100, Math.round(((metrics.resKg - tier.min) / (nextTier.min - tier.min)) * 100))
      : 100;
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold">Dampak Lingkungan & Badge Eco-Friendly</h1>
            <p className="text-xs text-[var(--muted)]">Rekam jejak kepatuhan pengelolaan sampah organik restoran Anda</p>
          </div>
          <Button variant="secondary" onClick={() => setActivePage('keuntungan')}>
            <FileCheck2 className="h-4 w-4" /> Lihat Surat Bukti Resmi
          </Button>
        </div>

        <CommandSurface className="space-y-4">
          <div className="flex items-center justify-between">
            <Badge tone="gold">Eco-Friendly Restaurant · {tier.name}</Badge>
            <Award className="h-6 w-6 text-amber-400" />
          </div>
          <div className="font-mono text-3xl sm:text-4xl font-bold">{formatKg(metrics.resKg)} Tersalurkan</div>
          <p className="text-xs text-[var(--cmd-muted)]">
            {nextTier
              ? `${(nextTier.min - metrics.resKg).toFixed(1)} kg lagi menuju ${nextTier.name} (${nextTier.min} kg)`
              : 'Anda telah mencapai tingkatan tertinggi Eco Champion.'}
          </p>
          <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
            <div className="h-full rounded-full bg-[var(--cmd-accent)]" style={{ width: `${progressPct}%` }} />
          </div>
        </CommandSurface>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <div className="text-xs text-[var(--muted)]">Estimasi Reduksi CO2</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[var(--accent)]">{metrics.resCo2} kg</div>
          </Card>
          <Card>
            <div className="text-xs text-[var(--muted)]">Total Pickup Selesai</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[var(--ink)]">{metrics.resPickupCount}x</div>
          </Card>
          <Card>
            <div className="text-xs text-[var(--muted)]">No. Surat Bukti Resmi</div>
            <div className="mt-1 font-mono text-sm font-bold text-[var(--accent)]">{user.certificateNo}</div>
          </Card>
        </div>

        <Card>
          <h2 className="font-display text-base font-bold mb-3">Tingkatan Badge Eco-Friendly</h2>
          <div className="divide-y divide-[var(--line)]">
            {BADGE_TIERS.map((bt) => {
              const reached = metrics.resKg >= bt.max;
              const current = bt.name === tier.name;
              return (
                <div key={bt.name} className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-bold text-sm text-[var(--ink)]">{bt.name}</div>
                    <div className="font-mono text-xs text-[var(--muted)]">{bt.range}</div>
                  </div>
                  <Badge tone={current ? 'gold' : reached ? 'green' : 'slate'}>
                    {current ? 'Aktif' : reached ? 'Tercapai' : 'Terkunci'}
                  </Badge>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    );
  }

  // === 6. PROFIL ===
  if (activePage === 'profil') {
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]">
              <Store className="h-7 w-7" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold">{user.name}</h1>
              <p className="font-mono text-xs text-[var(--muted)]">{user.email}</p>
              <div className="mt-1.5 flex gap-2">
                <Badge tone="green">Eco-Friendly · {tier.name}</Badge>
                {user.isPro && <Badge tone="gold">Pro Subscriber</Badge>}
              </div>
            </div>
          </div>
          <Button variant="outline" onClick={() => setEditMode(!editMode)}>
            {editMode ? 'Batal Edit' : 'Edit Profil & Lokasi'}
          </Button>
        </Card>

        {editMode ? (
          <Card>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateProfile('restoran', profForm);
                setEditMode(false);
              }}
              className="space-y-3"
            >
              <h2 className="font-display text-base font-bold">Edit Informasi Restoran</h2>
              {[
                ['name', 'Nama Restoran'],
                ['ownerName', 'Nama Penanggung Jawab'],
                ['phone', 'Nomor Telepon'],
                ['email', 'Email'],
                ['address', 'Alamat Lengkap'],
                ['pickupSpot', 'Titik Lokasi Pickup'],
              ].map(([key, label]) => (
                <div key={key}>
                  <label htmlFor={`res-${key}`} className="block text-xs font-semibold text-[var(--ink)] mb-1">
                    {label}
                  </label>
                  <input
                    id={`res-${key}`}
                    type="text"
                    value={profForm[key]}
                    onChange={(e) => setProfForm({ ...profForm, [key]: e.target.value })}
                    className={inputClass}
                    required
                  />
                </div>
              ))}
              <Button type="submit" className="w-full">Simpan Perubahan</Button>
            </form>
          </Card>
        ) : (
          <Card>
            <h2 className="font-display text-base font-bold mb-2">Informasi Lengkap</h2>
            <KVRow label="Penanggung Jawab" value={user.ownerName} />
            <KVRow label="Nomor Telepon" value={user.phone} mono />
            <KVRow label="Email" value={user.email} />
            <KVRow label="Alamat Restoran" value={user.address} />
            <KVRow label="Lokasi Pickup" value={user.pickupSpot} />
            <KVRow label="No. Sertifikat Eco-Friendly" value={user.certificateNo} mono />
          </Card>
        )}

        <Button variant="danger" className="w-full" onClick={logout}>
          Logout
        </Button>
      </div>
    );
  }

  // === 7. NOTIFIKASI ===
  if (activePage === 'notifikasi') {
    const list = db.notifications.filter((n) => n.role === 'restoran');
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold">Notifikasi Restoran</h1>
          <button
            type="button"
            onClick={() => markNotificationsRead('restoran')}
            className="min-h-[44px] text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
          >
            Tandai semua dibaca
          </button>
        </div>
        <div className="space-y-2.5">
          {list.map((n) => (
            <Card key={n.id} className={n.unread ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : ''}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-3">
                  <Bell className={`h-4 w-4 mt-0.5 shrink-0 ${n.unread ? 'text-[var(--accent-soft-ink)]' : 'text-[var(--muted)]'}`} />
                  <div>
                    <div className="text-sm font-bold text-[var(--ink)]">{n.title}</div>
                    <p className="text-xs text-[var(--muted)] mt-0.5">{n.detail}</p>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-[var(--muted)] whitespace-nowrap">{n.time}</span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
