import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Camera,
  CheckCircle2,
  MapPin,
  Navigation,
  Receipt,
  Scale,
  Truck,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatKg, formatRp, getStatusMeta, getStepIndex } from '../db/schema';
import { Badge, Button, Card, CommandSurface, KVRow, RouteMapIllustration, inputClass } from '../components/UI';

const DELIVERY_STEPS = [
  { num: 1, label: 'Sampah diambil (Bukti Bayar #1 Lunas)' },
  { num: 2, label: 'Sampah sedang dalam perjalanan' },
  { num: 3, label: 'Driver mendekati lokasi pengolah' },
  { num: 4, label: 'Sampah sampai di lokasi pengolah' },
  { num: 5, label: 'Sampah diserahkan ke pengolah' },
  { num: 6, label: 'Petani bayar ongkos ke aplikasi (Bukti #2)' },
  { num: 7, label: 'Pengiriman selesai & komisi cair' },
];

export function DriverPages() {
  const {
    db,
    activePage,
    setActivePage,
    selectedPickupId,
    setSelectedPickupId,
    metrics,
    setDriverStatus,
    acceptPickup,
    startJourneyToRestaurant,
    saveWeighing,
    confirmPickedUp,
    startDeliveryToFarmer,
    submitHandoverToFarmer,
    switchRole,
    updateProfile,
    markNotificationsRead,
    logout,
    addToast,
  } = useApp();

  const user = db.users.driver;
  const pendingOrders = db.pickups.filter((p) => p.status === 'waiting_driver');
  const activeOrders = db.pickups.filter((p) => p.status !== 'waiting_driver' && p.status !== 'completed');
  const completedOrders = db.pickups.filter((p) => p.status === 'completed');

  const currentPickup =
    db.pickups.find((p) => p.id === selectedPickupId) || activeOrders[0] || pendingOrders[0] || db.pickups[0];

  const [showIncomingModal, setShowIncomingModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [actualWeight, setActualWeight] = useState(
    currentPickup?.actualWeightKg ? String(currentPickup.actualWeightKg) : '13.8'
  );
  const [weighNote, setWeighNote] = useState('Kondisi organik terpilah baik, tanpa plastik.');
  const [proofFile, setProofFile] = useState(currentPickup?.proofPhotoName || 'IMG_BUKTI_PICKUP.jpg');
  const [editMode, setEditMode] = useState(false);
  const [profForm, setProfForm] = useState({
    name: user.name,
    phone: user.phone,
    vehicle: user.vehicle,
    plateNumber: user.plateNumber,
  });

  // === 1. DASHBOARD DRIVER ===
  if (activePage === 'dashboard') {
    const incoming = pendingOrders[0];
    const nextTask = activeOrders[0] || incoming;

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
              {user.id} · {user.vehicle} · {user.plateNumber}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)] mt-0.5">
              Halo, {user.name}
            </h1>
          </div>
          {incoming && (
            <Button variant="gold" onClick={() => setShowIncomingModal(true)}>
              <Bell className="h-4 w-4" /> {pendingOrders.length} Permintaan Pickup Baru
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <CommandSurface className="lg:col-span-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--cmd-muted)]">Status Operasional Driver</span>
              <Badge tone="emerald">
                {user.driverStatus === 'online'
                  ? 'Online · Siap'
                  : user.driverStatus === 'delivering'
                  ? 'Mengangkut'
                  : 'Offline'}
              </Badge>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                ['online', 'Online'],
                ['delivering', 'Mengangkut'],
                ['offline', 'Offline'],
              ].map(([st, lbl]) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setDriverStatus(st)}
                  className={`min-h-[44px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    user.driverStatus === st
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'bg-white/10 text-[var(--cmd-ink)] hover:bg-white/20'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </CommandSurface>

          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Card>
              <div className="text-xs text-[var(--muted)]">Pickup Hari Ini</div>
              <div className="mt-1 font-mono text-2xl font-bold text-[var(--ink)]">{user.todayPickupCount}x</div>
            </Card>
            <Card>
              <div className="text-xs text-[var(--muted)]">Total Diangkut</div>
              <div className="mt-1 font-mono text-2xl font-bold text-[var(--accent)]">{formatKg(metrics.drvKg)}</div>
            </Card>
            <Card className="col-span-2 sm:col-span-1" onClick={() => setActivePage('keuntungan')}>
              <div className="text-xs text-[var(--muted)] flex items-center justify-between">
                Saldo Komisi <Wallet className="h-3.5 w-3.5 text-[var(--accent)]" />
              </div>
              <div className="mt-1 font-mono text-xl font-bold text-[var(--ink)]">{formatRp(user.balance)}</div>
            </Card>
          </div>
        </div>

        {nextTask && (
          <Card className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold">
                {activeOrders.length > 0 ? 'Tugas Pickup Sedang Berjalan' : 'Pickup Berikutnya'}
              </h2>
              <Badge tone={getStatusMeta(nextTask.status).tone}>{getStatusMeta(nextTask.status).label}</Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-8 space-y-1">
                <div className="font-bold text-base text-[var(--ink)]">{nextTask.restaurantName}</div>
                <p className="text-xs text-[var(--muted)]">{nextTask.restaurantAddress}</p>
                <div className="font-mono text-xs font-semibold text-[var(--accent)]">
                  {nextTask.wasteType} · Est. {formatKg(nextTask.estimatedWeightKg)} · Bukti #1:{' '}
                  {nextTask.restaurantPayment?.status === 'paid' || nextTask.restaurantPayment?.status === 'covered_by_pro'
                    ? 'LUNAS'
                    : 'MENUNGGU BAYAR'}
                </div>
              </div>
              <div className="md:col-span-4 flex flex-col gap-2">
                {nextTask.status === 'waiting_driver' ? (
                  <Button onClick={() => setShowIncomingModal(true)}>Lihat & Terima Pickup</Button>
                ) : (
                  <Button
                    onClick={() => {
                      setSelectedPickupId(nextTask.id);
                      setActualWeight(String(nextTask.actualWeightKg || nextTask.estimatedWeightKg));
                      setActivePage('workflow');
                    }}
                  >
                    Lanjutkan Proses Pickup
                  </Button>
                )}
              </div>
            </div>
          </Card>
        )}

        {showIncomingModal && incoming && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="incoming-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
          >
            <div className="w-full max-w-md rounded-xl bg-[var(--surface)] text-[var(--ink)] p-6 shadow-2xl border border-[var(--line)] space-y-4">
              <div className="flex items-center justify-between">
                <Badge tone="amber">Permintaan Baru · 2,4 km</Badge>
                <span className="font-mono text-xs font-bold text-[var(--danger-ink)]">00:45</span>
              </div>
              <h2 id="incoming-title" className="font-display text-xl font-bold">
                Permintaan Pickup Baru
              </h2>
              <div className="rounded-lg bg-[var(--bg)] p-3.5 border border-[var(--line)]">
                <KVRow label="Nama Restoran" value={incoming.restaurantName} />
                <KVRow label="Lokasi" value={incoming.restaurantAddress} />
                <KVRow label="Jenis Sampah" value={incoming.wasteType} />
                <KVRow label="Estimasi Berat" value={formatKg(incoming.estimatedWeightKg)} valueClass="font-bold text-[var(--accent)]" mono />
                <KVRow label="Est. Komisi Driver" value={formatRp(incoming.driverCommission)} valueClass="font-bold text-[var(--accent)]" mono />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="danger"
                  onClick={() => {
                    setShowIncomingModal(false);
                    addToast('Permintaan pickup dilewati.', 'slate');
                  }}
                >
                  Tolak
                </Button>
                <Button
                  onClick={() => {
                    acceptPickup(incoming.id);
                    setShowIncomingModal(false);
                    setActualWeight(String(incoming.estimatedWeightKg));
                    setActivePage('workflow');
                  }}
                >
                  Terima Pickup
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // === 2. DAFTAR PICKUP ===
  if (activePage === 'daftar') {
    const filtered = db.pickups.filter((p) => {
      if (filterStatus === 'waiting') return p.status === 'waiting_driver';
      if (filterStatus === 'active') return p.status !== 'waiting_driver' && p.status !== 'completed';
      if (filterStatus === 'done') return p.status === 'completed';
      return true;
    });

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-bold">Daftar Tugas Pickup</h1>
          <div className="flex flex-wrap gap-1.5">
            {[
              ['all', 'Semua'],
              ['waiting', `Menunggu (${pendingOrders.length})`],
              ['active', `Aktif (${activeOrders.length})`],
              ['done', `Selesai (${completedOrders.length})`],
            ].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilterStatus(k)}
                className={`min-h-[40px] rounded-lg px-3 text-xs font-semibold border cursor-pointer ${
                  filterStatus === k
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                    : 'bg-[var(--surface)] text-[var(--muted)] border-[var(--line)] hover:text-[var(--ink)]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((p) => {
            const meta = getStatusMeta(p.status);
            return (
              <Card
                key={p.id}
                onClick={() => {
                  setSelectedPickupId(p.id);
                  setActualWeight(String(p.actualWeightKg || p.estimatedWeightKg));
                  setActivePage('workflow');
                }}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-bold text-sm text-[var(--ink)]">{p.restaurantName}</span>
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                </div>
                <p className="text-xs text-[var(--muted)] mb-2">{p.restaurantAddress}</p>
                <div className="flex items-center justify-between font-mono text-xs font-semibold text-[var(--accent)]">
                  <span>{p.wasteType} · Est. {formatKg(p.estimatedWeightKg)}</span>
                  <span>{p.pickupTime}</span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  // === 3. PROSES PICKUP LENGKAP (DENGAN BUKTI PEMBAYARAN #1 & BUKTI PEMBAYARAN #2) ===
  if (activePage === 'workflow') {
    if (!currentPickup) return null;
    const p = currentPickup;
    const farmer = db.users.petani;
    const remCap = Math.max(0, +(farmer.maxDailyKg - farmer.usedTodayKg).toFixed(1));
    const stepIdx = getStepIndex(p.status);
    const resPay = p.restaurantPayment || { status: 'unpaid', amount: 0, invoiceId: '—' };
    const frmPay = p.farmerPayment || { status: 'unpaid', amount: 0, invoiceId: '—' };
    const isResPaid = resPay.status === 'paid' || resPay.status === 'covered_by_pro';

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold">
              Proses Pickup · <span className="font-mono">{p.id}</span>
            </h1>
            <p className="text-xs text-[var(--muted)]">Verifikasi Bukti Pembayaran #1 (Restoran) dan Bukti Pembayaran #2 (Petani)</p>
          </div>
          <Badge tone={getStatusMeta(p.status).tone}>{getStatusMeta(p.status).label}</Badge>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 space-y-4">
            <RouteMapIllustration
              fromLabel={stepIdx >= 5 ? p.restaurantName : 'Lokasi Driver (Pak Budi)'}
              toLabel={stepIdx >= 5 ? p.farmerName : p.restaurantName}
              eta={p.etaText}
            />

            {/* DUAL PAYMENT RECEIPTS SUMMARY CARD FOR DRIVER */}
            <Card className="space-y-3">
              <div className="flex items-center gap-2 font-display text-base font-bold">
                <Receipt className="h-4 w-4 text-[var(--accent)]" /> Status 2 Bukti Pembayaran
              </div>

              {/* Receipt #1: Restaurant */}
              <div
                className={`rounded-lg border p-3.5 text-xs space-y-1 ${
                  isResPaid
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent-soft-ink)]'
                    : 'bg-[var(--warn-bg)] border-[var(--warn-border)] text-[var(--warn-ink)]'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>Bukti Pembayaran #1 · Restoran (Lokasi Pickup)</span>
                  <span className="font-mono">
                    {resPay.status === 'covered_by_pro' ? 'PRO · Rp 0' : resPay.status === 'paid' ? 'LUNAS' : 'BELUM BAYAR'}
                  </span>
                </div>
                <div className="font-mono">
                  {resPay.invoiceId} · {resPay.status === 'covered_by_pro' ? 'Tercover Langganan Pro' : formatRp(resPay.amount)}
                  {resPay.paidAt ? ` · ${resPay.paidAt}` : ''}
                </div>
              </div>

              {/* Receipt #2: Farmer */}
              <div
                className={`rounded-lg border p-3.5 text-xs space-y-1 ${
                  frmPay.status === 'paid'
                    ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent-soft-ink)]'
                    : 'bg-[var(--bg)] border-[var(--line)] text-[var(--muted)]'
                }`}
              >
                <div className="flex items-center justify-between font-bold">
                  <span>Bukti Pembayaran #2 · Ongkos Petani ke Aplikasi</span>
                  <span className="font-mono">{frmPay.status === 'paid' ? 'LUNAS · CAIR' : 'MENUNGGU ANTAR'}</span>
                </div>
                <div className="font-mono">
                  {frmPay.invoiceId} · Ongkos {formatRp(frmPay.amount)} · Komisi Driver {formatRp(p.driverCommission)}
                  {frmPay.paidAt ? ` · ${frmPay.paidAt}` : ''}
                </div>
              </div>
            </Card>

            <Card>
              <h2 className="font-display text-base font-bold mb-2">Detail Order</h2>
              <KVRow label="Restoran Asal" value={p.restaurantName} />
              <KVRow label="Jenis Sampah" value={p.wasteType} />
              <KVRow label="Estimasi / Aktual" value={`${formatKg(p.estimatedWeightKg)} → ${p.actualWeightKg ? formatKg(p.actualWeightKg) : '—'}`} mono />
              <KVRow label="Tujuan Pengolah" value={`${p.farmerName} (Sisa ${remCap} kg)`} />
            </Card>
          </div>

          <div className="lg:col-span-6 space-y-4">
            {p.status === 'waiting_driver' && (
              <Card className="space-y-4">
                <h2 className="font-display text-lg font-bold">1. Konfirmasi Penerimaan Tugas</h2>
                <Button className="w-full" onClick={() => acceptPickup(p.id)}>
                  Terima Pickup Sekarang
                </Button>
              </Card>
            )}

            {p.status === 'driver_assigned' && (
              <Card className="space-y-4">
                <h2 className="font-display text-lg font-bold">2. Mulai Perjalanan ke Restoran</h2>
                <Button className="w-full" onClick={() => startJourneyToRestaurant(p.id)}>
                  <Navigation className="h-4 w-4" /> Mulai Perjalanan
                </Button>
              </Card>
            )}

            {p.status === 'driver_en_route' && (
              <Card className="space-y-4">
                <h2 className="font-display text-lg font-bold">3. Navigasi Menuju Restoran</h2>
                <div className="rounded-lg bg-[var(--info-bg)] border border-[var(--info-border)] p-3.5 text-xs text-[var(--info-ink)]">
                  <div className="font-mono font-bold text-sm">ETA: 8 menit · 2,4 km</div>
                  <p className="mt-0.5">{p.restaurantAddress}</p>
                </div>
                <Button
                  className="w-full"
                  onClick={() => saveWeighing(p.id, actualWeight || p.estimatedWeightKg, '')}
                >
                  <MapPin className="h-4 w-4" /> Saya Sudah Sampai (Mulai Penimbangan)
                </Button>
              </Card>
            )}

            {p.status === 'weighing' && (
              <Card className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 font-display text-lg font-bold">
                    <Scale className="h-5 w-5 text-[var(--accent)]" /> 4. Timbangan & Verifikasi Bukti #1
                  </span>
                  <span className="font-mono text-xs text-[var(--muted)]">Est. {formatKg(p.estimatedWeightKg)}</span>
                </div>

                <CommandSurface className="text-center py-5">
                  <label htmlFor="drv-weight" className="block font-mono text-[11px] uppercase tracking-wider text-[var(--cmd-muted)] mb-2">
                    Berat Aktual Hasil Timbangan (kg)
                  </label>
                  <input
                    id="drv-weight"
                    type="number"
                    step="0.1"
                    min="0.5"
                    value={actualWeight}
                    onChange={(e) => setActualWeight(e.target.value)}
                    className="w-44 mx-auto block rounded-lg bg-white/10 border border-[var(--cmd-line)] px-3 py-2 font-mono text-4xl font-bold text-[var(--cmd-accent)] text-center"
                  />
                </CommandSurface>

                <div>
                  <label htmlFor="drv-note" className="block text-xs font-semibold text-[var(--ink)] mb-1">
                    Catatan Penimbangan
                  </label>
                  <input
                    id="drv-note"
                    type="text"
                    value={weighNote}
                    onChange={(e) => setWeighNote(e.target.value)}
                    className={inputClass}
                  />
                </div>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => saveWeighing(p.id, actualWeight, weighNote)}
                >
                  Simpan Hasil Timbangan ({actualWeight} kg)
                </Button>

                {/* Payment Gate #1 Verification */}
                <div className="border-t border-[var(--line)] pt-4 space-y-3">
                  {!isResPaid ? (
                    <div className="rounded-lg bg-[var(--warn-bg)] border border-[var(--warn-border)] p-3.5 space-y-2.5 text-xs text-[var(--warn-ink)]">
                      <div className="flex items-start gap-2 font-bold">
                        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>Menunggu Bukti Pembayaran #1 dari Restoran ({formatRp(resPay.amount)})</span>
                      </div>
                      <p>
                        Restoran Non-Subscription harus melunasi biaya pickup terlebih dahulu sebelum sampah dikonfirmasi diambil.
                      </p>
                      <Button variant="gold" className="w-full text-xs" onClick={() => switchRole('restoran')}>
                        Beralih ke Restoran untuk Konfirmasi & Bayar →
                      </Button>
                    </div>
                  ) : (
                    <div className="rounded-lg bg-[var(--accent-soft)] border border-[var(--accent)] p-3.5 text-xs text-[var(--accent-soft-ink)] space-y-1">
                      <div className="font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4" /> Bukti Pembayaran #1 Diterima (LUNAS)
                      </div>
                      <div className="font-mono">
                        {resPay.invoiceId} · {resPay.method} ·{' '}
                        {resPay.status === 'covered_by_pro' ? 'Rp 0 (Pro)' : formatRp(resPay.amount)}
                      </div>
                    </div>
                  )}

                  <label htmlFor="drv-proof" className="flex items-center justify-between min-h-[44px] rounded-lg border border-dashed border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 cursor-pointer">
                    <span className="flex items-center gap-2 font-mono text-xs font-semibold text-[var(--ink)]">
                      <Camera className="h-4 w-4 text-[var(--accent)]" /> {proofFile}
                    </span>
                    <input
                      id="drv-proof"
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setProofFile(f.name);
                      }}
                    />
                    <span className="text-xs font-bold text-[var(--accent)]">Ubah Foto</span>
                  </label>

                  <Button
                    className="w-full"
                    disabled={!isResPaid}
                    onClick={() => confirmPickedUp(p.id, proofFile)}
                  >
                    {isResPaid ? 'Konfirmasi Sampah Diambil (Bukti #1 Valid)' : 'Terkunci — Tunggu Bukti Bayar #1'}
                  </Button>
                </div>
              </Card>
            )}

            {p.status === 'picked_up' && (
              <Card className="space-y-4">
                <h2 className="font-display text-lg font-bold">5. Tujuan Pengiriman Pengolah</h2>
                <div className="rounded-lg bg-[var(--bg)] border border-[var(--line)] p-3.5">
                  <KVRow label="Mitra Pengolah" value={p.farmerName} />
                  <KVRow label="Alamat Tujuan" value={p.farmerAddress} />
                  <KVRow label="Sisa Kapasitas" value={`${remCap} kg / ${farmer.maxDailyKg} kg`} valueClass="font-bold text-[var(--accent)]" mono />
                </div>
                <Button className="w-full" onClick={() => startDeliveryToFarmer(p.id)}>
                  <Truck className="h-4 w-4" /> Mulai Antar ke Petani Maggot
                </Button>
              </Card>
            )}

            {p.status === 'delivering' && (
              <Card className="space-y-4">
                <h2 className="font-display text-lg font-bold">6. Tracking Pengiriman (7 Tahap)</h2>
                <div className="space-y-2.5">
                  {DELIVERY_STEPS.map((st) => {
                    const active = st.num <= 3;
                    return (
                      <div key={st.num} className="flex items-center gap-3 text-xs">
                        <span
                          className={`font-mono flex h-6 w-6 items-center justify-center rounded-md font-bold ${
                            active
                              ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                              : 'bg-[var(--surface-alt)] text-[var(--muted)] border border-[var(--line)]'
                          }`}
                        >
                          {st.num}
                        </span>
                        <span className={active ? 'font-semibold text-[var(--ink)]' : 'text-[var(--muted)]'}>
                          {st.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <Button className="w-full" onClick={() => submitHandoverToFarmer(p.id)}>
                  Selesaikan Penyerahan di Lokasi Pengolah
                </Button>
              </Card>
            )}

            {p.status === 'arrived_farmer' && (
              <Card className="space-y-4 bg-[var(--warn-bg)] border-[var(--warn-border)]">
                <h2 className="font-display text-lg font-bold text-[var(--warn-ink)]">
                  7. Menunggu Konfirmasi & Bukti Pembayaran #2 dari Petani
                </h2>
                <p className="text-xs text-[var(--warn-ink)]">
                  Sampah <strong className="font-mono">{formatKg(p.actualWeightKg)}</strong> telah diserahkan ke{' '}
                  <strong>{p.farmerName}</strong>. Setelah Petani membayar ongkos pasokan ke aplikasi LimbahKu, Bukti Pembayaran #2 & komisi Anda otomatis masuk!
                </p>
                <Button variant="primary" className="w-full" onClick={() => switchRole('petani')}>
                  Beralih ke Petani Maggot untuk Konfirmasi & Bayar Ongkos →
                </Button>
              </Card>
            )}

            {p.status === 'completed' && (
              <CommandSurface className="space-y-4">
                <div className="flex items-center justify-between">
                  <Badge tone="gold">SELESAI · BUKTI #1 & #2 LUNAS</Badge>
                  <CheckCircle2 className="h-6 w-6 text-[var(--cmd-accent)]" />
                </div>
                <h2 className="font-display text-xl font-bold">Pengiriman Selesai & Komisi Cair</h2>
                <div className="space-y-2 text-xs border-t border-[var(--cmd-line)] pt-3">
                  <div className="flex justify-between">
                    <span className="text-[var(--cmd-muted)]">Bukti #1 (Restoran)</span>
                    <span className="font-mono font-semibold">
                      {resPay.invoiceId} · {resPay.status === 'covered_by_pro' ? 'Pro (Rp 0)' : formatRp(resPay.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--cmd-muted)]">Bukti #2 (Ongkos Petani → App)</span>
                    <span className="font-mono font-semibold">
                      {frmPay.invoiceId} · {formatRp(frmPay.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[var(--cmd-line)] text-sm">
                    <span className="text-[var(--cmd-muted)]">Komisi Masuk Saldo Driver</span>
                    <span className="font-mono font-bold text-[var(--cmd-accent)]">+{formatRp(p.driverCommission)}</span>
                  </div>
                </div>
                <Button className="w-full" onClick={() => setActivePage('keuntungan')}>
                  Lihat Saldo & Tarik Komisi
                </Button>
              </CommandSurface>
            )}
          </div>
        </div>
      </div>
    );
  }

  // === 4. HISTORY ===
  if (activePage === 'history') {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-2xl font-bold">Riwayat Pengangkutan & Bukti Bayar</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {completedOrders.map((p) => (
            <Card key={p.id} onClick={() => { setSelectedPickupId(p.id); setActivePage('workflow'); }}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm">{p.restaurantName}</span>
                <Badge tone="green">Lunas #1 & #2</Badge>
              </div>
              <KVRow label="Tanggal" value={p.pickupDate} mono />
              <KVRow label="Jenis & Berat" value={`${p.wasteType} · ${formatKg(p.actualWeightKg)}`} mono />
              <KVRow label="Bukti #1 / #2" value={`${p.restaurantPayment?.invoiceId} · ${p.farmerPayment?.invoiceId}`} mono />
              <KVRow label="Komisi Driver" value={`+${formatRp(p.driverCommission)}`} valueClass="font-bold text-[var(--accent)]" mono />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // === 5. PROFIL ===
  if (activePage === 'profil') {
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <Card className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]">
              <Truck className="h-7 w-7" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold">{user.name}</h1>
              <p className="font-mono text-xs text-[var(--muted)]">{user.id} · {user.plateNumber}</p>
              <div className="mt-1.5 flex gap-2">
                <Badge tone="green">{user.status}</Badge>
                {user.isPro && <Badge tone="gold">Driver Pro</Badge>}
              </div>
            </div>
          </div>
          <Button variant="outline" onClick={() => setEditMode(!editMode)}>
            {editMode ? 'Batal' : 'Edit Profil'}
          </Button>
        </Card>

        {editMode ? (
          <Card>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateProfile('driver', profForm);
                setEditMode(false);
              }}
              className="space-y-3"
            >
              {[
                ['name', 'Nama Driver'],
                ['phone', 'Nomor Telepon'],
                ['vehicle', 'Kendaraan'],
                ['plateNumber', 'Nomor Kendaraan'],
              ].map(([k, l]) => (
                <div key={k}>
                  <label htmlFor={`drv-prof-${k}`} className="block text-xs font-semibold text-[var(--ink)] mb-1">
                    {l}
                  </label>
                  <input
                    id={`drv-prof-${k}`}
                    type="text"
                    value={profForm[k]}
                    onChange={(e) => setProfForm({ ...profForm, [k]: e.target.value })}
                    className={inputClass}
                  />
                </div>
              ))}
              <Button type="submit" className="w-full">Simpan Perubahan</Button>
            </form>
          </Card>
        ) : (
          <Card>
            <KVRow label="Nomor Telepon" value={user.phone} mono />
            <KVRow label="ID Driver" value={user.id} mono />
            <KVRow label="Kendaraan" value={user.vehicle} />
            <KVRow label="Nomor Kendaraan" value={user.plateNumber} mono />
            <KVRow label="Status Akun" value={user.status} valueClass="font-bold text-[var(--accent)]" />
          </Card>
        )}

        <Button variant="danger" className="w-full" onClick={logout}>
          Logout
        </Button>
      </div>
    );
  }

  // === 6. NOTIFIKASI ===
  if (activePage === 'notifikasi') {
    const list = db.notifications.filter((n) => n.role === 'driver');
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold">Notifikasi Driver</h1>
          <button
            type="button"
            onClick={() => markNotificationsRead('driver')}
            className="min-h-[44px] text-xs font-semibold text-[var(--accent)] hover:underline cursor-pointer"
          >
            Tandai semua dibaca
          </button>
        </div>
        <div className="space-y-2.5">
          {list.map((n) => (
            <Card key={n.id} className={n.unread ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : ''}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-bold">{n.title}</div>
                  <p className="text-xs text-[var(--muted)] mt-0.5">{n.detail}</p>
                </div>
                <span className="font-mono text-[11px] text-[var(--muted)]">{n.time}</span>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
