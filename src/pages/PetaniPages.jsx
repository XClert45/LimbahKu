import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Crown,
  Receipt,
  SlidersHorizontal,
  Sprout,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  FARMER_RATE_PER_KG,
  PAYMENT_METHODS,
  WASTE_TYPES,
  calculateFarmerFee,
  formatKg,
  formatRp,
  getStatusMeta,
} from '../db/schema';
import { Badge, Button, Card, CommandSurface, KVRow, inputClass } from '../components/UI';

const FARMER_PAY_METHODS = [...PAYMENT_METHODS, 'Potong Saldo Keuntungan Petani'];

export function PetaniPages() {
  const {
    db,
    activePage,
    setActivePage,
    selectedPickupId,
    setSelectedPickupId,
    metrics,
    confirmFarmerReceipt,
    updateFarmerCapacity,
    updateProfile,
    markNotificationsRead,
    logout,
  } = useApp();

  const user = db.users.petani;
  const incomingList = db.pickups.filter((p) => p.status !== 'completed');
  const completedList = db.pickups.filter((p) => p.status === 'completed');
  const selected =
    db.pickups.find((p) => p.id === selectedPickupId) || incomingList[0] || completedList[0];

  const remainingCap = Math.max(0, +(user.maxDailyKg - user.usedTodayKg).toFixed(1));
  const capPercent = Math.min(100, Math.round((user.usedTodayKg / user.maxDailyKg) * 100));
  const netProfit = user.maggotRevenue + user.feedSavings + user.kasgotRevenue - (user.totalShippingFeesPaid || 0);

  const [condition, setCondition] = useState('sesuai');
  const [receivedWeight, setReceivedWeight] = useState(
    String(selected?.actualWeightKg || selected?.estimatedWeightKg || 13.8)
  );
  const [farmerNote, setFarmerNote] = useState('Terdapat selisih berat 0,6 kg karena penyusutan kadar air.');
  const [payMethod, setPayMethod] = useState(FARMER_PAY_METHODS[0]);

  const [maxKgInput, setMaxKgInput] = useState(String(user.maxDailyKg));
  const [acceptedInput, setAcceptedInput] = useState(user.acceptedTypes);

  const [editMode, setEditMode] = useState(false);
  const [profForm, setProfForm] = useState({
    name: user.name,
    ownerName: user.ownerName,
    phone: user.phone,
    address: user.address,
    processingType: user.processingType,
  });

  // === 1. DASHBOARD PETANI MAGGOT ===
  if (activePage === 'dashboard') {
    const nextDelivery = incomingList[0];
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--muted)]">
              MITRA PENGOLAH BSF · {user.id}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-0.5">Halo, {user.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge tone={remainingCap > 10 ? 'green' : 'amber'}>
                {remainingCap > 0 ? `Buka · Sisa ${remainingCap} kg` : 'Kapasitas Penuh'}
              </Badge>
              {user.isPro && <Badge tone="gold">Pengolah Pro</Badge>}
            </div>
          </div>
          <Button variant="outline" onClick={() => setActivePage('kapasitas')}>
            <SlidersHorizontal className="h-4 w-4" /> Atur Kapasitas Harian
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <CommandSurface className="lg:col-span-7 flex flex-col justify-between gap-6">
            <span className="text-xs text-[var(--cmd-muted)]">Total Sampah Organik Diterima Bulan Ini</span>
            <div className="font-mono text-4xl sm:text-5xl font-bold">{formatKg(metrics.frmKg)}</div>
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[var(--cmd-line)]">
              <div>
                <div className="font-mono text-lg font-bold">{metrics.frmCount}x</div>
                <div className="text-xs text-[var(--cmd-muted)]">Diterima</div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold">{incomingList.length}</div>
                <div className="text-xs text-[var(--cmd-muted)]">Menuju Lokasi</div>
              </div>
              <div>
                <div className="font-mono text-lg font-bold text-[var(--cmd-accent)]">{formatRp(netProfit)}</div>
                <div className="text-xs text-[var(--cmd-muted)]">Est. Net Profit</div>
              </div>
            </div>
          </CommandSurface>

          <Card className="lg:col-span-5 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[var(--muted)]">Kapasitas Penerimaan Hari Ini</span>
                <span className="font-mono font-bold text-[var(--accent)]">
                  {user.usedTodayKg} / {user.maxDailyKg} kg
                </span>
              </div>
              <div className="mt-3 h-3 w-full rounded-full bg-[var(--surface-alt)] overflow-hidden border border-[var(--line)]">
                <div
                  className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
                  style={{ width: `${capPercent}%` }}
                />
              </div>
              <p className="mt-2.5 text-xs text-[var(--muted)]">
                Ongkos pasokan ke aplikasi: <strong className="font-mono text-[var(--ink)]">{formatRp(FARMER_RATE_PER_KG)}/kg</strong> saat konfirmasi penerimaan.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Button variant="outline" className="text-xs" onClick={() => setActivePage('keuntungan')}>
                <Wallet className="h-3.5 w-3.5" /> Profit BSF
              </Button>
              <Button variant="gold" className="text-xs" onClick={() => setActivePage('pro')}>
                <Crown className="h-3.5 w-3.5" /> Pengolah Pro
              </Button>
            </div>
          </Card>
        </div>

        {nextDelivery && (
          <Card className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold">Pengiriman Masuk Berikutnya</h2>
              <Badge tone={getStatusMeta(nextDelivery.status).tone}>
                {getStatusMeta(nextDelivery.status).label}
              </Badge>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="font-bold text-base text-[var(--ink)]">
                  {nextDelivery.restaurantName} —{' '}
                  <span className="font-mono text-[var(--accent)]">
                    {nextDelivery.actualWeightKg
                      ? formatKg(nextDelivery.actualWeightKg)
                      : `Est. ${formatKg(nextDelivery.estimatedWeightKg)}`}
                  </span>
                </div>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  {nextDelivery.wasteType} · Ongkos pasokan ke app:{' '}
                  <strong className="font-mono text-[var(--ink)]">
                    {formatRp(calculateFarmerFee(nextDelivery.actualWeightKg || nextDelivery.estimatedWeightKg))}
                  </strong>
                </p>
              </div>
              <Button
                onClick={() => {
                  setSelectedPickupId(nextDelivery.id);
                  setReceivedWeight(String(nextDelivery.actualWeightKg || nextDelivery.estimatedWeightKg));
                  setActivePage('masuk');
                }}
              >
                Konfirmasi & Bayar Ongkos
              </Button>
            </div>
          </Card>
        )}
      </div>
    );
  }

  // === 2. PENGIRIMAN MASUK + KONFIRMASI + BAYAR ONGKOS KE APLIKASI ===
  if (activePage === 'masuk') {
    const p = selected;
    const systemKg = p?.actualWeightKg || p?.estimatedWeightKg || 0;
    const effectiveKg = condition === 'sesuai' ? systemKg : parseFloat(receivedWeight) || 0;
    const farmerFee = calculateFarmerFee(effectiveKg);
    const diffKg = +(systemKg - effectiveKg).toFixed(1);

    return (
      <div className="space-y-5">
        <div>
          <h1 className="font-display text-2xl font-bold">Pengiriman Masuk & Bayar Ongkos</h1>
          <p className="text-xs text-[var(--muted)]">
            Cek berat diterima & bayar ongkos pasokan ({formatRp(FARMER_RATE_PER_KG)}/kg) ke aplikasi LimbahKu
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-3">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              Daftar Masuk ({incomingList.length})
            </h2>
            {incomingList.length === 0 ? (
              <Card className="text-center py-8 text-sm text-[var(--muted)]">
                Semua pengiriman masuk sudah dikonfirmasi & lunas.
              </Card>
            ) : (
              incomingList.map((item) => {
                const isSel = p?.id === item.id;
                const meta = getStatusMeta(item.status);
                return (
                  <Card
                    key={item.id}
                    onClick={() => {
                      setSelectedPickupId(item.id);
                      setReceivedWeight(String(item.actualWeightKg || item.estimatedWeightKg));
                    }}
                    className={isSel ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : ''}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-bold text-sm">{item.restaurantName}</span>
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                    </div>
                    <div className="font-mono text-xs text-[var(--muted)]">{item.wasteType} · {item.id}</div>
                    <div className="mt-1.5 flex items-center justify-between text-xs">
                      <span className="text-[var(--muted)]">Driver: {item.driverName || 'Menunggu'}</span>
                      <span className="font-mono font-bold text-[var(--accent)]">
                        {item.actualWeightKg ? formatKg(item.actualWeightKg) : `Est. ${formatKg(item.estimatedWeightKg)}`}
                      </span>
                    </div>
                  </Card>
                );
              })
            )}
          </div>

          {p && (
            <div className="lg:col-span-7 space-y-4">
              <Card className="bg-[var(--surface-alt)]">
                <div className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--muted)] mb-3">
                  Alur Penyaluran Real-Time
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1 rounded-lg bg-[var(--cmd-bg)] text-[var(--cmd-ink)] p-2.5 text-center">
                    <div className="text-xs font-bold">Restoran</div>
                    <div className="text-[11px] text-[var(--cmd-muted)] truncate">{p.restaurantName}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[var(--accent)] shrink-0" />
                  <div className="flex-1 rounded-lg bg-[var(--cmd-bg)] text-[var(--cmd-ink)] p-2.5 text-center">
                    <div className="text-xs font-bold">Driver</div>
                    <div className="text-[11px] text-[var(--cmd-muted)] truncate">{p.driverName || 'Menunggu'}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[var(--accent)] shrink-0" />
                  <div className="flex-1 rounded-lg bg-[var(--surface)] text-[var(--ink)] border border-[var(--accent)] p-2.5 text-center">
                    <div className="text-xs font-bold">Pengolah</div>
                    <div className="text-[11px] text-[var(--muted)] truncate">{user.name}</div>
                  </div>
                </div>
              </Card>

              <Card>
                <h2 className="font-display text-base font-bold mb-2">
                  Detail Pengiriman <span className="font-mono">{p.id}</span>
                </h2>
                <KVRow label="Asal Restoran" value={p.restaurantName} />
                <KVRow label="Jenis Sampah" value={p.wasteType} />
                <KVRow label="Berat Timbangan Driver" value={formatKg(systemKg)} valueClass="font-bold text-[var(--accent)]" mono />
                <KVRow label="Driver Pengantar" value={p.driverName || 'Belum ditugaskan'} />
              </Card>

              {p.status !== 'completed' ? (
                <Card className="space-y-4">
                  <h2 className="font-display text-base font-bold">Konfirmasi Penerimaan & Bayar Ongkos ke Aplikasi</h2>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setCondition('sesuai');
                        setReceivedWeight(String(systemKg));
                      }}
                      className={`min-h-[44px] rounded-lg border text-sm font-bold cursor-pointer ${
                        condition === 'sesuai'
                          ? 'bg-[var(--accent)] text-[var(--accent-ink)] border-[var(--accent)]'
                          : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)]'
                      }`}
                    >
                      Sesuai ({formatKg(systemKg)})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCondition('tidak_sesuai');
                        setReceivedWeight(String(Math.max(1, +(systemKg - 0.6).toFixed(1))));
                      }}
                      className={`min-h-[44px] rounded-lg border text-sm font-bold cursor-pointer ${
                        condition === 'tidak_sesuai'
                          ? 'bg-red-700 text-white border-red-700'
                          : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)]'
                      }`}
                    >
                      Tidak Sesuai (Selisih)
                    </button>
                  </div>

                  {condition === 'tidak_sesuai' && (
                    <div className="rounded-lg bg-[var(--warn-bg)] border border-[var(--warn-border)] p-4 space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="frm-wt" className="block text-xs font-semibold text-[var(--warn-ink)] mb-1">
                            Berat Diterima Aktual (kg)
                          </label>
                          <input
                            id="frm-wt"
                            type="number"
                            step="0.1"
                            value={receivedWeight}
                            onChange={(e) => setReceivedWeight(e.target.value)}
                            className={`${inputClass} font-mono font-bold`}
                          />
                        </div>
                        <div className="flex flex-col justify-center">
                          <span className="text-xs text-[var(--warn-ink)]">Selisih vs Sistem</span>
                          <span className="font-mono text-lg font-bold text-[var(--danger-ink)]">
                            {diffKg > 0 ? `-${diffKg} kg` : `+${Math.abs(diffKg)} kg`}
                          </span>
                        </div>
                      </div>
                      <div>
                        <label htmlFor="frm-note" className="block text-xs font-semibold text-[var(--warn-ink)] mb-1">
                          Catatan Ketidaksesuaian
                        </label>
                        <textarea
                          id="frm-note"
                          rows={2}
                          value={farmerNote}
                          onChange={(e) => setFarmerNote(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                    </div>
                  )}

                  {/* Farmer Fee to App Box */}
                  <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="flex items-center gap-1.5">
                        <Receipt className="h-4 w-4 text-[var(--accent)]" /> Ongkos Pasokan ke Aplikasi LimbahKu
                      </span>
                      <span className="font-mono text-[var(--muted)]">{p.farmerPayment?.invoiceId}</span>
                    </div>
                    <KVRow
                      label={`Berat Diterima (${effectiveKg} kg × ${formatRp(FARMER_RATE_PER_KG)})`}
                      value={formatRp(farmerFee)}
                      valueClass="font-bold text-base text-[var(--accent)]"
                      mono
                    />
                    <div>
                      <label htmlFor="frm-pay-method" className="block text-xs font-semibold text-[var(--ink)] mb-1">
                        Metode Pembayaran Ongkos
                      </label>
                      <select
                        id="frm-pay-method"
                        value={payMethod}
                        onChange={(e) => setPayMethod(e.target.value)}
                        className={inputClass}
                      >
                        {FARMER_PAY_METHODS.map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>
                    <p className="text-[11px] text-[var(--muted)]">
                      Setelah pembayaran lunas, <strong>Bukti Pembayaran #2</strong> otomatis dikirim ke aplikasi Driver & komisi Driver langsung cair.
                    </p>
                  </div>

                  <Button
                    className="w-full"
                    onClick={() => {
                      confirmFarmerReceipt(
                        p.id,
                        condition,
                        effectiveKg,
                        condition === 'sesuai' ? 'Sesuai & kondisi baik.' : farmerNote,
                        payMethod
                      );
                      setActivePage('history');
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4" /> Konfirmasi Penerimaan & Bayar {formatRp(farmerFee)}
                  </Button>
                </Card>
              ) : (
                <CommandSurface className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge tone="gold">LUNAS · BUKTI #2 TERBIT</Badge>
                    <CheckCircle2 className="h-5 w-5 text-[var(--cmd-accent)]" />
                  </div>
                  <div className="font-bold">Penerimaan & Ongkos Pasokan Selesai</div>
                  <div className="font-mono text-xs text-[var(--cmd-muted)]">
                    {p.farmerPayment?.invoiceId} · {formatRp(p.farmerPayment?.amount)} · {p.farmerPayment?.method}
                  </div>
                </CommandSurface>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // === 3. DASHBOARD PASOKAN ===
  if (activePage === 'pasokan') {
    const weeklyData = [
      { day: 'Sen', kg: 32 },
      { day: 'Sel', kg: 44 },
      { day: 'Rab', kg: 38 },
      { day: 'Kam', kg: 58 },
      { day: 'Jum', kg: 52 },
      { day: 'Sab', kg: 68 },
      { day: 'Min', kg: Math.round(user.usedTodayKg * 0.7) },
    ];
    const maxVal = Math.max(...weeklyData.map((d) => d.kg), 70);

    return (
      <div className="space-y-5">
        <h1 className="font-display text-2xl font-bold">Dashboard Pasokan Organik</h1>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <div className="text-xs text-[var(--muted)]">Pasokan Bulan Ini</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[var(--accent)]">{formatKg(metrics.frmKg)}</div>
          </Card>
          <Card>
            <div className="text-xs text-[var(--muted)]">Total Ongkos ke Aplikasi</div>
            <div className="mt-1 font-mono text-2xl font-bold">{formatRp(user.totalShippingFeesPaid || 0)}</div>
          </Card>
          <Card>
            <div className="text-xs text-[var(--muted)]">Jumlah Pengiriman</div>
            <div className="mt-1 font-mono text-2xl font-bold">{metrics.frmCount}x</div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-7">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold">Tren Pasokan 7 Hari Terakhir (kg)</h2>
              <BarChart3 className="h-4 w-4 text-[var(--accent)]" />
            </div>
            <div className="grid grid-cols-7 gap-3 items-end h-48 pt-4 border-t border-[var(--line)]">
              {weeklyData.map((d) => (
                <div key={d.day} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="font-mono text-[11px] font-bold text-[var(--ink)]">{d.kg}</span>
                  <div
                    className={`w-full max-w-10 rounded-t-md transition-all ${
                      d.day === 'Sab' ? 'bg-[var(--accent)]' : 'bg-[var(--surface-alt)] border border-[var(--line)]'
                    }`}
                    style={{ height: `${Math.round((d.kg / maxVal) * 100)}%` }}
                  />
                  <span className="font-mono text-xs text-[var(--muted)]">{d.day}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="lg:col-span-5">
            <h2 className="font-display text-base font-bold mb-2">Jenis Sampah Terbanyak</h2>
            <KVRow label="1. Sisa Makanan" value="142,0 kg (57%)" valueClass="font-bold text-[var(--accent)]" mono />
            <KVRow label="2. Sayuran & Buah" value="68,5 kg (28%)" mono />
            <KVRow label="3. Sisa Nasi & Ampas" value="38,0 kg (15%)" mono />
          </Card>
        </div>
      </div>
    );
  }

  // === 4. PENGATURAN KAPASITAS ===
  if (activePage === 'kapasitas') {
    const toggleWaste = (wt) => {
      setAcceptedInput((prev) => (prev.includes(wt) ? prev.filter((x) => x !== wt) : [...prev, wt]));
    };
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <h1 className="font-display text-2xl font-bold">Pengaturan Kapasitas Harian</h1>

        <CommandSurface className="space-y-3">
          <div className="text-xs text-[var(--cmd-muted)]">Status Kapasitas Hari Ini</div>
          <div className="font-mono text-3xl font-bold">
            Sisa {remainingCap} kg / {user.maxDailyKg} kg
          </div>
          <div className="h-3 w-full rounded-full bg-white/15 overflow-hidden">
            <div className="h-full rounded-full bg-[var(--cmd-accent)]" style={{ width: `${capPercent}%` }} />
          </div>
          <div className="flex justify-between font-mono text-xs text-[var(--cmd-muted)]">
            <span>Terisi: {user.usedTodayKg} kg</span>
            <span>Maksimal: {user.maxDailyKg} kg/hari</span>
          </div>
        </CommandSurface>

        <Card className="space-y-4">
          <div>
            <label htmlFor="cap-max" className="block text-xs font-bold text-[var(--ink)] mb-1.5">
              Kapasitas Maksimal per Hari (kg)
            </label>
            <input
              id="cap-max"
              type="number"
              min="20"
              max="1000"
              value={maxKgInput}
              onChange={(e) => setMaxKgInput(e.target.value)}
              className={`${inputClass} font-mono font-bold`}
            />
          </div>

          <div>
            <span className="block text-xs font-bold text-[var(--ink)] mb-2">
              Jenis Sampah yang Dapat Diterima
            </span>
            <div className="space-y-2">
              {WASTE_TYPES.map((wt) => {
                const active = acceptedInput.includes(wt);
                return (
                  <button
                    key={wt}
                    type="button"
                    onClick={() => toggleWaste(wt)}
                    className={`w-full min-h-[44px] flex items-center justify-between rounded-lg border px-4 py-2.5 text-sm font-semibold cursor-pointer ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]'
                        : 'border-[var(--line)] bg-[var(--bg)] text-[var(--muted)]'
                    }`}
                  >
                    <span>{wt}</span>
                    <Badge tone={active ? 'green' : 'slate'}>{active ? 'Aktif' : 'Nonaktif'}</Badge>
                  </button>
                );
              })}
            </div>
          </div>

          <Button className="w-full" onClick={() => updateFarmerCapacity(maxKgInput, acceptedInput)}>
            Simpan Pengaturan Kapasitas
          </Button>
        </Card>
      </div>
    );
  }

  // === 5. RIWAYAT ===
  if (activePage === 'history') {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-2xl font-bold">Riwayat Penerimaan & Pembayaran Ongkos</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {completedList.map((p) => (
            <Card key={p.id}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono font-bold text-sm">{p.pickupDate} · {p.id}</span>
                <Badge tone="green">Diterima & Lunas</Badge>
              </div>
              <KVRow label="Restoran Asal" value={p.restaurantName} />
              <KVRow label="Jenis & Berat" value={`${p.wasteType} · ${formatKg(p.receivedWeightKg || p.actualWeightKg)}`} mono />
              <KVRow
                label="Ongkos ke Aplikasi"
                value={`${formatRp(p.farmerPayment?.amount)} (${p.farmerPayment?.invoiceId})`}
                valueClass="font-bold text-[var(--accent)]"
                mono
              />
              {p.farmerNote && <p className="mt-2 text-xs text-[var(--muted)]">Catatan: {p.farmerNote}</p>}
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // === 6. PROFIL ===
  if (activePage === 'profil') {
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <Card className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]">
              <Sprout className="h-7 w-7" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold">{user.name}</h1>
              <p className="text-xs text-[var(--muted)]">Pemilik: {user.ownerName}</p>
              <div className="mt-1.5 flex gap-2">
                <Badge tone="green">{user.maxDailyKg} kg/hari</Badge>
                {user.isPro && <Badge tone="gold">Pengolah Pro</Badge>}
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
                updateProfile('petani', profForm);
                setEditMode(false);
              }}
              className="space-y-3"
            >
              {[
                ['name', 'Nama Peternakan'],
                ['ownerName', 'Nama Pemilik'],
                ['phone', 'Nomor Telepon'],
                ['address', 'Alamat'],
                ['processingType', 'Jenis Pengolahan'],
              ].map(([k, l]) => (
                <div key={k}>
                  <label htmlFor={`frm-prof-${k}`} className="block text-xs font-semibold text-[var(--ink)] mb-1">
                    {l}
                  </label>
                  <input
                    id={`frm-prof-${k}`}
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
            <KVRow label="Pemilik" value={user.ownerName} />
            <KVRow label="Telepon" value={user.phone} mono />
            <KVRow label="Alamat" value={user.address} />
            <KVRow label="Jenis Pengolahan" value={user.processingType} />
            <KVRow label="Sampah Diterima" value={user.acceptedTypes.join(', ')} />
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
    const list = db.notifications.filter((n) => n.role === 'petani');
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-2xl font-bold">Notifikasi Mitra Pengolah</h1>
          <button
            type="button"
            onClick={() => markNotificationsRead('petani')}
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
