import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  getSupabaseConfig,
  loadLocalDb,
  pullFromSupabase,
  pushToSupabase,
  resetLocalDb,
  saveLocalDb,
  saveSupabaseConfig,
} from '../db/storage';
import {
  PRO_TIERS,
  calculateDriverCommission,
  calculateFarmerFee,
  calculateRestaurantFee,
  calculateRestaurantFeeDetail,
  formatRp,
} from '../db/schema';

const AppContext = createContext(null);

function nowTime() {
  return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function todayDateLabel() {
  return new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function AppProvider({ children }) {
  const [db, setDb] = useState(() => loadLocalDb());
  const [theme, setTheme] = useState(() => {
    try {
      return window.localStorage.getItem('limbahku_theme_v1') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeRole, setActiveRole] = useState('restoran');
  const [activePage, setActivePage] = useState('dashboard');
  const [selectedPickupId, setSelectedPickupId] = useState('LMB-2026-089');
  const [toasts, setToasts] = useState([]);
  const [supaCfg, setSupaCfg] = useState(() => getSupabaseConfig());
  const [syncStatus, setSyncStatus] = useState(() => (getSupabaseConfig().enabled ? 'syncing' : 'local'));
  const [syncError, setSyncError] = useState('');
  const lastUpdatedAtRef = useRef(db.updatedAt || '');
  const isPushingRef = useRef(false);

  const addToast = (message, tone = 'emerald') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const commitDb = (updater) => {
    setDb((prev) => {
      const nextRaw = typeof updater === 'function' ? updater(prev) : updater;
      const stamped = { ...nextRaw, updatedAt: new Date().toISOString() };
      const saved = saveLocalDb(stamped);
      lastUpdatedAtRef.current = saved.updatedAt;
      if (supaCfg.enabled && supaCfg.url && supaCfg.anonKey) {
        isPushingRef.current = true;
        setSyncStatus('syncing');
        pushToSupabase(saved, supaCfg)
          .then(() => {
            setSyncError('');
            setSyncStatus('synced');
          })
          .catch((err) => {
            setSyncError(err?.message || 'Gagal mengirim ke Supabase');
            setSyncStatus('error');
          })
          .finally(() => {
            isPushingRef.current = false;
          });
      }
      return saved;
    });
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem('limbahku_theme_v1', theme);
    } catch {}
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      addToast(next === 'dark' ? 'Mode Gelap Obsidian aktif' : 'Mode Terang Nordic aktif', 'slate');
      return next;
    });
  };

  // Initial pull & 3-second live polling for multi-device demo (Laptop <-> HP)
  useEffect(() => {
    if (!supaCfg.enabled || !supaCfg.url || !supaCfg.anonKey) return undefined;
    let cancelled = false;

    const syncFromRemote = async (isInitial = false) => {
      if (isPushingRef.current) return;
      if (isInitial) setSyncStatus('syncing');
      try {
        const remoteDb = await pullFromSupabase(supaCfg);
        if (cancelled) return;
        if (remoteDb && remoteDb.users?.admin && remoteDb.pickups) {
          const remoteTs = Date.parse(remoteDb.updatedAt || 0) || 0;
          const localTs = Date.parse(lastUpdatedAtRef.current || 0) || 0;
          if (isInitial || remoteTs > localTs) {
            saveLocalDb(remoteDb);
            lastUpdatedAtRef.current = remoteDb.updatedAt || new Date().toISOString();
            setDb(remoteDb);
          }
          setSyncError('');
          setSyncStatus('synced');
        } else if (isInitial) {
          // Table empty or older schema version: push current v3 seed so all devices share it
          const seedToPush = saveLocalDb({ ...db, updatedAt: new Date().toISOString() });
          lastUpdatedAtRef.current = seedToPush.updatedAt;
          await pushToSupabase(seedToPush, supaCfg);
          if (!cancelled) {
            setSyncError('');
            setSyncStatus('synced');
          }
        }
      } catch (err) {
        if (!cancelled) {
          setSyncError(err?.message || 'Gagal membaca dari Supabase');
          setSyncStatus('error');
        }
      }
    };

    syncFromRemote(true);
    const intervalId = window.setInterval(() => syncFromRemote(false), 3000);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [supaCfg.enabled, supaCfg.url, supaCfg.anonKey, supaCfg.table]);

  const roleLabel = (role) =>
    role === 'restoran'
      ? 'Restoran'
      : role === 'driver'
      ? 'Driver'
      : role === 'petani'
      ? 'Petani Maggot'
      : 'Admin Platform';

  const loginAs = (role, customName) => {
    if (customName) {
      commitDb((prev) => ({
        ...prev,
        users: {
          ...prev.users,
          [role]: { ...prev.users[role], name: customName },
        },
      }));
    }
    setActiveRole(role);
    setActivePage('dashboard');
    setIsAuthenticated(true);
    addToast(`Masuk sebagai ${roleLabel(role)}`);
  };

  const switchRole = (role) => {
    setActiveRole(role);
    setActivePage('dashboard');
    setIsAuthenticated(true);
    addToast(`Beralih ke tampilan ${roleLabel(role)}`, 'blue');
  };

  const logout = () => {
    setIsAuthenticated(false);
    setActivePage('dashboard');
    addToast('Anda telah keluar dari akun', 'slate');
  };

  const pushNotif = (prev, role, title, detail) => [
    {
      id: 'NTF-' + Date.now() + Math.floor(Math.random() * 1000),
      role,
      title,
      detail,
      time: 'Baru saja',
      unread: true,
    },
    ...prev.notifications,
  ];

  // === RESTORAN: BUAT PICKUP ===
  const createPickup = (form, isAutoTriggered = false) => {
    const seq = 90 + db.pickups.length;
    const id = `LMB-2026-0${seq}`;
    const t = nowTime();
    const estKg = parseFloat(form.estimatedWeightKg) || 10;
    const resUser = db.users.restoran;
    const isResPro = Boolean(resUser.isPro);
    const freeQuotaKg = resUser.freeQuotaKg || (isResPro ? 20 : 0);
    const feeDetail = calculateRestaurantFeeDetail(estKg, isResPro, freeQuotaKg);
    const fullyCovered = isResPro && feeDetail.total === 0;

    const newPickup = {
      id,
      isAutoPickup: isAutoTriggered,
      restaurantName: resUser.name,
      restaurantAddress: form.address || resUser.address,
      wasteType: form.wasteType,
      estimatedWeightKg: estKg,
      volume: form.volume || '1 Tong (40L)',
      actualWeightKg: null,
      receivedWeightKg: null,
      restaurantConfirmedWeight: false,
      restaurantPayment: {
        status: fullyCovered ? 'covered_by_pro' : 'unpaid',
        invoiceId: `INV-RES-0${seq}`,
        amount: feeDetail.total,
        overageKg: feeDetail.overageKg,
        freeCoveredKg: feeDetail.freeCoveredKg,
        freeQuotaKg: feeDetail.freeQuotaKg,
        method: fullyCovered ? `Langganan ${PRO_TIERS[resUser.proTier]?.name || 'LimbahKu Pro'}` : null,
        paidAt: fullyCovered ? `${todayDateLabel()} · ${t} WIB` : null,
      },
      farmerPayment: {
        status: 'unpaid',
        invoiceId: `INV-FRM-0${seq}`,
        amount: calculateFarmerFee(estKg),
        method: null,
        paidAt: null,
      },
      driverCommission: calculateDriverCommission(estKg, db.users.driver.isPro),
      farmerCondition: null,
      farmerNote: '',
      pickupDate: form.pickupDate || new Date().toISOString().slice(0, 10),
      pickupTime: form.pickupTime || '14:00 WIB',
      notes: isAutoTriggered
        ? `[Auto-Pickup Pro] ${form.notes || 'Penjemputan terjadwal otomatis.'}`
        : form.notes || '',
      driverName: null,
      driverPlate: null,
      farmerName: db.users.petani.name,
      farmerAddress: db.users.petani.address,
      etaText: 'Menunggu driver',
      status: 'waiting_driver',
      proofPhotoName: null,
      timestamps: { created: t, waiting_driver: t },
      createdAt: new Date().toISOString(),
    };

    commitDb((prev) => ({
      ...prev,
      pickups: [newPickup, ...prev.pickups],
      notifications: pushNotif(
        {
          notifications: pushNotif(
            prev,
            'driver',
            `${isAutoTriggered ? '[Auto-Pickup Pro] ' : ''}Order Baru: ${newPickup.restaurantName} (Est. ${estKg} kg)`,
            `${newPickup.wasteType} · ${
              fullyCovered
                ? `Member Pro (Gratis ≤ ${freeQuotaKg} kg)`
                : isResPro
                ? `Pro + Overage ${feeDetail.overageKg} kg (${formatRp(feeDetail.total)})`
                : `Est. Tagihan ${formatRp(feeDetail.total)}`
            }`
          ),
        },
        'restoran',
        `${isAutoTriggered ? 'Auto-Pickup Pro ' : 'Pickup '}${id} berhasil dibuat.`,
        fullyCovered
          ? `Tercover Langganan Pro (Gratis hingga ${freeQuotaKg} kg/pickup). Menunggu penjemputan driver.`
          : isResPro
          ? `Kuota gratis ${freeQuotaKg} kg · Estimasi kelebihan ${feeDetail.overageKg} kg = ${formatRp(feeDetail.total)} dibayar di lokasi.`
          : `Estimasi biaya ${formatRp(feeDetail.total)}. Pembayaran dilakukan setelah driver menimbang di lokasi.`
      ),
    }));
    setSelectedPickupId(id);
    addToast(isAutoTriggered ? `Auto-Pickup Pro ${id} berhasil dijalankan!` : `Pickup ${id} berhasil dibuat!`);
    return id;
  };

  // === RESTORAN PRO: UPDATE & TRIGGER AUTO-PICKUP ===
  const updateAutoSchedule = (patch) => {
    commitDb((prev) => {
      const current = prev.users.restoran.autoScheduleConfig || {
        enabled: true,
        days: ['Sen', 'Rab', 'Jum'],
        time: '14:00 WIB',
        wasteType: 'Sisa Makanan',
        estimatedWeightKg: 15,
      };
      const nextCfg = { ...current, ...patch };
      const text = `${nextCfg.days.join(', ')} · ${nextCfg.time}`;
      return {
        ...prev,
        users: {
          ...prev.users,
          restoran: {
            ...prev.users.restoran,
            autoSchedule: nextCfg.enabled,
            autoScheduleText: text,
            autoScheduleConfig: nextCfg,
          },
        },
      };
    });
    addToast('Jadwal Auto-Pickup Pro disimpan!');
  };

  const triggerAutoPickup = () => {
    const resUser = db.users.restoran;
    if (!resUser.isPro) {
      addToast('Fitur Auto-Pickup hanya tersedia untuk Member LimbahKu Pro.', 'amber');
      return null;
    }
    const cfg = resUser.autoScheduleConfig || {
      wasteType: 'Sisa Makanan',
      estimatedWeightKg: 15,
      time: '14:00 WIB',
    };
    return createPickup(
      {
        wasteType: cfg.wasteType,
        estimatedWeightKg: cfg.estimatedWeightKg,
        volume: cfg.estimatedWeightKg > 25 ? '3 Tong (50L)' : '2 Tong (40L)',
        pickupDate: new Date().toISOString().slice(0, 10),
        pickupTime: cfg.time,
        address: resUser.address,
        notes: `Jadwal rutin (${resUser.autoScheduleText || 'Auto-Schedule'}).`,
      },
      true
    );
  };

  // === RESTORAN: KONFIRMASI BERAT & BAYAR DI LOKASI (MENERBITKAN BUKTI PEMBAYARAN #1 KE DRIVER) ===
  const confirmWeightAndPayRestaurant = (pickupId, paymentMethod = 'QRIS (Instan Semua E-Wallet)') => {
    const t = nowTime();
    const dt = todayDateLabel();
    commitDb((prev) => {
      const target = prev.pickups.find((p) => p.id === pickupId);
      if (!target) return prev;
      const resUser = prev.users.restoran;
      const isPro = Boolean(resUser.isPro);
      const freeQuotaKg = resUser.freeQuotaKg || (isPro ? 20 : 0);
      const wt = target.actualWeightKg || target.estimatedWeightKg;
      const feeDetail = calculateRestaurantFeeDetail(wt, isPro, freeQuotaKg);
      const fullyCovered = isPro && feeDetail.total === 0;
      const invId = target.restaurantPayment?.invoiceId || `INV-RES-${pickupId.slice(-3)}`;

      const nextPayment = {
        status: fullyCovered ? 'covered_by_pro' : 'paid',
        invoiceId: invId,
        amount: feeDetail.total,
        overageKg: feeDetail.overageKg,
        freeCoveredKg: feeDetail.freeCoveredKg,
        freeQuotaKg: feeDetail.freeQuotaKg,
        method: fullyCovered
          ? `Langganan ${PRO_TIERS[resUser.proTier]?.name || 'LimbahKu Pro'}`
          : paymentMethod,
        paidAt: `${dt} · ${t} WIB`,
      };

      const nextTransactions =
        feeDetail.total === 0
          ? prev.transactions
          : [
              {
                id: invId,
                role: 'restoran',
                title: isPro
                  ? `Overage Pro ${pickupId} (+${feeDetail.overageKg} kg di atas kuota ${freeQuotaKg} kg)`
                  : `Biaya Pickup ${pickupId} (${wt} kg · ${paymentMethod.split(' ')[0]})`,
                amount: feeDetail.total,
                type: 'debit',
                date: dt,
              },
              ...prev.transactions,
            ];

      return {
        ...prev,
        users: {
          ...prev.users,
          restoran: {
            ...prev.users.restoran,
            totalPaidPickup: (prev.users.restoran.totalPaidPickup || 0) + feeDetail.total,
          },
        },
        pickups: prev.pickups.map((p) =>
          p.id === pickupId
            ? { ...p, restaurantConfirmedWeight: true, restaurantPayment: nextPayment }
            : p
        ),
        transactions: nextTransactions,
        notifications: pushNotif(
          {
            notifications: pushNotif(
              prev,
              'driver',
              `Bukti Pembayaran #1 LUNAS (${pickupId})`,
              fullyCovered
                ? `Restoran Member Pro (${invId} · Rp 0 Tercover Kuota ${freeQuotaKg} kg). Sampah siap diangkut!`
                : isPro
                ? `Restoran Pro bayar overage ${feeDetail.overageKg} kg (${formatRp(feeDetail.total)} via ${paymentMethod.split(' ')[0]}). Siap diangkut!`
                : `Restoran telah membayar ${formatRp(feeDetail.total)} via ${paymentMethod.split(' ')[0]} (${invId}). Sampah siap diangkut!`
            ),
          },
          'restoran',
          fullyCovered
            ? `Berat ${wt} kg terkonfirmasi (Gratis · Kuota Pro ${freeQuotaKg} kg)`
            : isPro
            ? `Overage ${feeDetail.overageKg} kg (${formatRp(feeDetail.total)}) Lunas (${invId})`
            : `Pembayaran ${formatRp(feeDetail.total)} Lunas (${invId})`,
          'Bukti pembayaran otomatis terkirim ke aplikasi Driver di lokasi.'
        ),
      };
    });
    const resUser = db.users.restoran;
    const target = db.pickups.find((p) => p.id === pickupId);
    const wt = target?.actualWeightKg || target?.estimatedWeightKg || 0;
    const feeDetail = calculateRestaurantFeeDetail(wt, Boolean(resUser.isPro), resUser.freeQuotaKg || 20);
    addToast(
      resUser.isPro && feeDetail.total === 0
        ? 'Berat dikonfirmasi (Gratis · Tercover Kuota Pro)! Bukti Lunas #1 terkirim ke Driver.'
        : resUser.isPro
        ? `Kelebihan berat ${feeDetail.overageKg} kg (${formatRp(feeDetail.total)}) LUNAS! Bukti #1 terkirim ke Driver.`
        : 'Pembayaran pickup LUNAS! Bukti Pembayaran #1 terkirim ke Driver.'
    );
  };

  // === DRIVER ACTIONS ===
  const setDriverStatus = (status) => {
    commitDb((prev) => ({
      ...prev,
      users: { ...prev.users, driver: { ...prev.users.driver, driverStatus: status } },
    }));
    addToast(`Status driver: ${status === 'online' ? 'Online' : status === 'delivering' ? 'Mengangkut' : 'Offline'}`);
  };

  const acceptPickup = (pickupId) => {
    const t = nowTime();
    commitDb((prev) => ({
      ...prev,
      pickups: prev.pickups.map((p) =>
        p.id === pickupId
          ? {
              ...p,
              status: 'driver_assigned',
              driverName: prev.users.driver.name,
              driverPlate: prev.users.driver.plateNumber,
              etaText: '10 menit · 2,4 km',
              timestamps: { ...p.timestamps, driver_assigned: t },
            }
          : p
      ),
      notifications: pushNotif(
        prev,
        'restoran',
        `Driver ditugaskan untuk ${pickupId}.`,
        `${prev.users.driver.name} (${prev.users.driver.plateNumber}) menerima order Anda.`
      ),
    }));
    setSelectedPickupId(pickupId);
    addToast(`Pickup ${pickupId} diterima!`);
  };

  const startJourneyToRestaurant = (pickupId) => {
    const t = nowTime();
    commitDb((prev) => ({
      ...prev,
      users: { ...prev.users, driver: { ...prev.users.driver, driverStatus: 'delivering' } },
      pickups: prev.pickups.map((p) =>
        p.id === pickupId
          ? {
              ...p,
              status: 'driver_en_route',
              etaText: '8 menit · 2,4 km',
              timestamps: { ...p.timestamps, driver_en_route: t },
            }
          : p
      ),
      notifications: pushNotif(
        prev,
        'restoran',
        'Driver sedang menuju lokasi restoran.',
        `${prev.users.driver.name} dalam perjalanan menuju lokasi penjemputan.`
      ),
    }));
    addToast('Status: Driver menuju lokasi restoran');
  };

  const saveWeighing = (pickupId, actualWeightKg, note) => {
    const t = nowTime();
    const dt = todayDateLabel();
    const wt = parseFloat(actualWeightKg);
    commitDb((prev) => {
      const resUser = prev.users.restoran;
      const isResPro = Boolean(resUser.isPro);
      const freeQuotaKg = resUser.freeQuotaKg || (isResPro ? 20 : 0);
      const feeDetail = calculateRestaurantFeeDetail(wt, isResPro, freeQuotaKg);
      const fullyCovered = isResPro && feeDetail.total === 0;
      const frmFee = calculateFarmerFee(wt);
      const drvComm = calculateDriverCommission(wt, prev.users.driver.isPro);

      return {
        ...prev,
        pickups: prev.pickups.map((p) =>
          p.id === pickupId
            ? {
                ...p,
                actualWeightKg: wt,
                status: 'weighing',
                etaText: 'Di lokasi restoran',
                driverCommission: drvComm,
                restaurantPayment: {
                  ...p.restaurantPayment,
                  status: fullyCovered ? 'covered_by_pro' : p.restaurantPayment?.status === 'paid' ? 'paid' : 'unpaid',
                  amount: feeDetail.total,
                  overageKg: feeDetail.overageKg,
                  freeCoveredKg: feeDetail.freeCoveredKg,
                  freeQuotaKg: feeDetail.freeQuotaKg,
                  method: fullyCovered
                    ? `Langganan ${PRO_TIERS[resUser.proTier]?.name || 'LimbahKu Pro'}`
                    : p.restaurantPayment?.method,
                  paidAt: fullyCovered ? `${dt} · ${t} WIB` : p.restaurantPayment?.paidAt,
                },
                farmerPayment: {
                  ...p.farmerPayment,
                  amount: frmFee,
                },
                notes: note ? `${p.notes ? p.notes + ' | ' : ''}Driver: ${note}` : p.notes,
                timestamps: { ...p.timestamps, weighing: t },
              }
            : p
        ),
        notifications: pushNotif(
          {
            notifications: pushNotif(
              prev,
              'petani',
              `Berat aktual ${pickupId} tercatat ${wt} kg (Est. ongkos ${formatRp(frmFee)})`,
              'Menunggu pengangkutan menuju lokasi Anda.'
            ),
          },
          'restoran',
          fullyCovered
            ? `Timbangan ${pickupId} tercatat ${wt} kg (Gratis · Kuota Pro ${freeQuotaKg} kg)`
            : isResPro
            ? `Timbangan ${pickupId}: ${wt} kg · Kelebihan ${feeDetail.overageKg} kg (${formatRp(feeDetail.total)})`
            : `Timbangan ${pickupId}: ${wt} kg · Tagihan ${formatRp(feeDetail.total)}`,
          fullyCovered
            ? 'Konfirmasi berat di aplikasi. Biaya pickup Rp 0 tercover kuota langganan Pro.'
            : isResPro
            ? `Kuota gratis ${freeQuotaKg} kg terpakai. Bayar selisih ${formatRp(feeDetail.total)} agar Driver menerima Bukti #1.`
            : 'Selesaikan pembayaran di halaman Tracking agar Driver menerima Bukti Lunas #1.'
        ),
      };
    });
    addToast(`Hasil timbangan ${wt} kg tersimpan!`);
  };

  const confirmPickedUp = (pickupId, proofPhotoName) => {
    const t = nowTime();
    const target = db.pickups.find((p) => p.id === pickupId);
    const payStatus = target?.restaurantPayment?.status;
    if (payStatus !== 'paid' && payStatus !== 'covered_by_pro') {
      addToast('Tunggu Bukti Pembayaran #1 (LUNAS) dari Restoran sebelum mengangkut!', 'red');
      return false;
    }
    commitDb((prev) => ({
      ...prev,
      pickups: prev.pickups.map((p) =>
        p.id === pickupId
          ? {
              ...p,
              status: 'picked_up',
              proofPhotoName: proofPhotoName || `BUKTI_${pickupId}.jpg`,
              timestamps: { ...p.timestamps, picked_up: t },
            }
          : p
      ),
      notifications: pushNotif(
        prev,
        'restoran',
        `Sampah ${pickupId} telah diangkut driver.`,
        'Bukti pembayaran terverifikasi. Sampah segera dikirim ke Peternak Maggot.'
      ),
    }));
    addToast('Sampah dikonfirmasi diambil! Siap diantar ke Petani Maggot.');
    return true;
  };

  const startDeliveryToFarmer = (pickupId) => {
    const t = nowTime();
    commitDb((prev) => ({
      ...prev,
      pickups: prev.pickups.map((p) =>
        p.id === pickupId
          ? {
              ...p,
              status: 'delivering',
              etaText: '14 menit · 5,2 km',
              timestamps: { ...p.timestamps, delivering: t },
            }
          : p
      ),
      notifications: pushNotif(
        prev,
        'petani',
        `Driver menuju lokasi Anda membawa ${pickupId}.`,
        `Estimasi tiba 14 menit oleh ${prev.users.driver.name}.`
      ),
    }));
    addToast('Perjalanan menuju Peternak Maggot dimulai!');
  };

  const submitHandoverToFarmer = (pickupId) => {
    const t = nowTime();
    commitDb((prev) => ({
      ...prev,
      pickups: prev.pickups.map((p) =>
        p.id === pickupId
          ? {
              ...p,
              status: 'arrived_farmer',
              etaText: 'Tiba di lokasi pengolah',
              timestamps: { ...p.timestamps, arrived_farmer: t },
            }
          : p
      ),
      notifications: pushNotif(
        prev,
        'petani',
        `Sampah ${pickupId} tiba di lokasi Anda.`,
        'Periksa berat & selesaikan pembayaran ongkos pasokan ke aplikasi LimbahKu.'
      ),
    }));
    addToast('Menunggu konfirmasi & pembayaran ongkos dari Petani Maggot.');
  };

  // === PETANI: KONFIRMASI PENERIMAAN & BAYAR ONGKOS KE APLIKASI (MENERBITKAN BUKTI PEMBAYARAN #2 KE DRIVER) ===
  const confirmFarmerReceipt = (
    pickupId,
    condition,
    receivedWeightKg,
    farmerNote,
    paymentMethod = 'QRIS (Instan Semua E-Wallet)'
  ) => {
    const t = nowTime();
    const dtLabel = todayDateLabel();
    commitDb((prev) => {
      const target = prev.pickups.find((p) => p.id === pickupId);
      if (!target) return prev;
      const finalKg = parseFloat(receivedWeightKg) || target.actualWeightKg || target.estimatedWeightKg;
      const farmerFee = calculateFarmerFee(finalKg);
      const drvGain = calculateDriverCommission(finalKg, prev.users.driver.isPro);
      const frmGross = Math.round(finalKg * 18500);
      const frmInvId = target.farmerPayment?.invoiceId || `INV-FRM-${pickupId.slice(-3)}`;

      const updatedPickups = prev.pickups.map((p) =>
        p.id === pickupId
          ? {
              ...p,
              status: 'completed',
              receivedWeightKg: finalKg,
              farmerCondition: condition,
              farmerNote: farmerNote || (condition === 'sesuai' ? 'Sesuai & kondisi baik.' : ''),
              farmerPayment: {
                status: 'paid',
                invoiceId: frmInvId,
                amount: farmerFee,
                method: paymentMethod,
                paidAt: `${dtLabel} · ${t} WIB`,
              },
              driverCommission: drvGain,
              etaText: 'Selesai',
              timestamps: { ...p.timestamps, completed: t },
            }
          : p
      );

      const nextNotifs = [
        {
          id: 'NTF-R-' + Date.now(),
          role: 'restoran',
          title: `Pickup ${pickupId} selesai! ${finalKg} kg tercatat di Surat Bukti Resmi.`,
          detail: `Diterima oleh ${prev.users.petani.name}. Badge Eco-Friendly & reduksi CO2 diperbarui.`,
          time: 'Baru saja',
          unread: true,
        },
        {
          id: 'NTF-D-' + Date.now(),
          role: 'driver',
          title: `Bukti Pembayaran #2 LUNAS (${frmInvId}) · Komisi +${formatRp(drvGain)} Cair!`,
          detail: `Petani telah membayar ongkos ${formatRp(farmerFee)} ke aplikasi. Komisi masuk saldo Anda.`,
          time: 'Baru saja',
          unread: true,
        },
        {
          id: 'NTF-P-' + Date.now(),
          role: 'petani',
          title: `Penerimaan ${pickupId} (${finalKg} kg) & ongkos ${formatRp(farmerFee)} Lunas.`,
          detail: `Invoice ${frmInvId} tercatat. Kapasitas harian & laporan pasokan diperbarui.`,
          time: 'Baru saja',
          unread: true,
        },
        ...prev.notifications,
      ];

      return {
        ...prev,
        pickups: updatedPickups,
        users: {
          ...prev.users,
          driver: {
            ...prev.users.driver,
            driverStatus: 'online',
            balance: prev.users.driver.balance + drvGain,
            monthlyRevenue: prev.users.driver.monthlyRevenue + drvGain,
            todayPickupCount: prev.users.driver.todayPickupCount + 1,
          },
          petani: {
            ...prev.users.petani,
            usedTodayKg: Math.min(prev.users.petani.maxDailyKg, +(prev.users.petani.usedTodayKg + finalKg).toFixed(1)),
            totalShippingFeesPaid: (prev.users.petani.totalShippingFeesPaid || 0) + farmerFee,
            balance: Math.max(0, prev.users.petani.balance - (paymentMethod.includes('Saldo') ? farmerFee : 0)),
            maggotRevenue: prev.users.petani.maggotRevenue + Math.round(frmGross * 0.55),
            feedSavings: prev.users.petani.feedSavings + Math.round(finalKg * 7500),
          },
        },
        transactions: [
          { id: 'TRX-D-' + Date.now(), role: 'driver', title: `Komisi ${pickupId} (${finalKg} kg · Bukti #2 Lunas)`, amount: drvGain, type: 'credit', date: dtLabel },
          { id: frmInvId, role: 'petani', title: `Ongkos Pasokan ke Aplikasi ${pickupId} (${finalKg} kg)`, amount: farmerFee, type: 'debit', date: dtLabel },
          ...prev.transactions,
        ],
        notifications: nextNotifs,
      };
    });
    addToast('Penerimaan & pembayaran ongkos LUNAS! Bukti Pembayaran #2 terkirim ke Driver.');
  };

  const updateFarmerCapacity = (maxDailyKg, acceptedTypes) => {
    commitDb((prev) => ({
      ...prev,
      users: {
        ...prev.users,
        petani: {
          ...prev.users.petani,
          maxDailyKg: Math.max(10, parseFloat(maxDailyKg) || 100),
          acceptedTypes,
        },
      },
    }));
    addToast('Pengaturan kapasitas harian disimpan!');
  };

  const updateProfile = (role, patch) => {
    commitDb((prev) => ({
      ...prev,
      users: { ...prev.users, [role]: { ...prev.users[role], ...patch } },
    }));
    addToast('Profil berhasil diperbarui!');
  };

  const withdrawBalance = (role, amount, destination) => {
    const val = parseInt(amount, 10) || 0;
    const user = db.users[role];
    const adminFee = user.isPro ? 0 : 2500;
    if (val <= 0 || val + adminFee > (user.balance || 0)) {
      addToast('Saldo tidak mencukupi untuk penarikan ini.', 'red');
      return false;
    }
    commitDb((prev) => ({
      ...prev,
      users: {
        ...prev.users,
        [role]: { ...prev.users[role], balance: prev.users[role].balance - (val + adminFee) },
      },
      transactions: [
        {
          id: 'WD-' + Date.now(),
          role,
          title: `Penarikan ke ${destination}${adminFee === 0 ? ' (Gratis Admin Pro)' : ''}`,
          amount: val + adminFee,
          adminFee,
          type: 'debit',
          date: todayDateLabel(),
        },
        ...prev.transactions,
      ],
    }));
    addToast(`Penarikan ${formatRp(val)} ke ${destination} diproses!`);
    return true;
  };

  const activatePro = (role, paymentMethod, totalPrice = 120000, tierId = 'umkm', billingCycle = 'monthly') => {
    const exp = new Date();
    exp.setMonth(exp.getMonth() + (billingCycle === 'yearly' ? 12 : 1));
    const expStr = exp.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
    const dt = todayDateLabel();
    const t = nowTime();
    const tier = PRO_TIERS[tierId] || PRO_TIERS.umkm;
    const quotaKg = role === 'restoran' ? tier.freeQuotaKg : 0;

    commitDb((prev) => ({
      ...prev,
      users: {
        ...prev.users,
        [role]: {
          ...prev.users[role],
          isPro: true,
          proTier: role === 'restoran' ? tier.id : 'pro',
          freeQuotaKg: quotaKg,
          proExpiresAt: expStr,
        },
      },
      // If Restoran upgrades to Pro, recalculate unpaid pickups against the new freeQuotaKg!
      pickups:
        role === 'restoran'
          ? prev.pickups.map((p) => {
              if (p.restaurantName !== prev.users.restoran.name || p.restaurantPayment?.status !== 'unpaid') {
                return p;
              }
              const wt = p.actualWeightKg || p.estimatedWeightKg || 0;
              const fd = calculateRestaurantFeeDetail(wt, true, quotaKg);
              const covered = fd.total === 0;
              return {
                ...p,
                restaurantPayment: {
                  ...p.restaurantPayment,
                  status: covered ? 'covered_by_pro' : 'unpaid',
                  amount: fd.total,
                  overageKg: fd.overageKg,
                  freeCoveredKg: fd.freeCoveredKg,
                  freeQuotaKg: quotaKg,
                  method: covered ? `Langganan ${tier.name}` : p.restaurantPayment?.method,
                  paidAt: covered ? `${dt} · ${t} WIB` : p.restaurantPayment?.paidAt,
                },
              };
            })
          : prev.pickups,
      subscriptions: [
        {
          id: 'SUB-' + Date.now(),
          role,
          plan:
            role === 'restoran'
              ? `${tier.name} (Gratis ≤ ${quotaKg} kg/pickup · ${billingCycle === 'yearly' ? 'Tahunan' : 'Bulanan'})`
              : `LimbahKu Pro (${billingCycle === 'yearly' ? 'Tahunan' : 'Bulanan'})`,
          method: paymentMethod,
          amount: totalPrice,
          status: 'Lunas',
          date: dt,
        },
        ...prev.subscriptions,
      ],
      notifications: pushNotif(
        prev,
        role,
        role === 'restoran' ? `${tier.name} aktif! Gratis ≤ ${quotaKg} kg/pickup.` : 'LimbahKu Pro aktif!',
        role === 'restoran'
          ? `Kuota gratis hingga ${quotaKg} kg per pickup & Auto-Pickup aktif hingga ${expStr}.`
          : `Benefit Pro aktif hingga ${expStr}.`
      ),
    }));
    addToast(
      role === 'restoran'
        ? `${tier.name} aktif! Gratis maks ${quotaKg} kg/pickup & Auto-Pickup siap digunakan.`
        : 'LimbahKu Pro aktif!',
      'amber'
    );
  };

  const markNotificationsRead = (role) => {
    commitDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.role === role ? { ...n, unread: false } : n)),
    }));
  };

  const resetAllData = () => {
    const fresh = resetLocalDb();
    lastUpdatedAtRef.current = fresh.updatedAt;
    setDb(fresh);
    setSelectedPickupId('LMB-2026-089');
    if (supaCfg.enabled && supaCfg.url && supaCfg.anonKey) {
      pushToSupabase(fresh, supaCfg).catch(() => {});
    }
    addToast('Database di-reset ke data awal (lokal & cloud)!', 'blue');
  };

  const configureSupabase = async (cfg) => {
    saveSupabaseConfig(cfg);
    setSupaCfg(cfg);
    if (cfg.enabled && cfg.url && cfg.anonKey) {
      setSyncStatus('syncing');
      try {
        await pushToSupabase(db, cfg);
        setSyncError('');
        setSyncStatus('synced');
        addToast('Tersambung & tersinkron ke Supabase Cloud DB!', 'emerald');
      } catch (err) {
        setSyncError(err?.message || 'Gagal terhubung ke Supabase.');
        setSyncStatus('error');
        addToast(err.message || 'Gagal terhubung ke Supabase.', 'red');
      }
    } else {
      setSyncStatus('local');
      addToast('Mode penyimpanan: Local Browser Database aktif.', 'blue');
    }
  };

  const metrics = useMemo(() => {
    const resPickups = db.pickups.filter((p) => p.restaurantName === db.users.restoran.name);
    const resCompleted = resPickups.filter((p) => p.status === 'completed');
    const resKg =
      db.users.restoran.historicalKgOffset +
      resCompleted.reduce((sum, p) => sum + (p.receivedWeightKg || p.actualWeightKg || 0), 0);
    const resPickupCount = db.users.restoran.historicalPickupOffset + resCompleted.length;
    const resCo2 = +(resKg * 2.5).toFixed(1);

    const frmCompleted = db.pickups.filter((p) => p.status === 'completed');
    const frmKg =
      db.users.petani.historicalKgOffset +
      frmCompleted.reduce((sum, p) => sum + (p.receivedWeightKg || p.actualWeightKg || 0), 0);
    const frmCount = db.users.petani.historicalDeliveryOffset + frmCompleted.length;

    const drvCompleted = db.pickups.filter((p) => p.status === 'completed');
    const drvKg = 25.2 + drvCompleted.reduce((sum, p) => sum + (p.actualWeightKg || 0), 0);

    return {
      resKg: +resKg.toFixed(1),
      resPickupCount,
      resCount: resPickupCount,
      resCo2,
      frmKg: +frmKg.toFixed(1),
      frmCount,
      drvKg: +drvKg.toFixed(1),
    };
  }, [db]);

  const platformMetrics = useMemo(() => {
    const completed = db.pickups.filter((p) => p.status === 'completed');
    const pickupRestaurantRevenue = db.pickups.reduce((sum, p) => {
      if (p.restaurantPayment?.status === 'paid') {
        return sum + (p.restaurantPayment.amount || 0);
      }
      return sum;
    }, 0);
    const farmerShippingRevenue = db.pickups.reduce((sum, p) => {
      if (p.farmerPayment?.status === 'paid') {
        return sum + (p.farmerPayment.amount || 0);
      }
      return sum;
    }, 0);
    const subscriptionRevenue = db.subscriptions.reduce((sum, s) => sum + (s.amount || 0), 0);
    const withdrawAdminRevenue = db.transactions.reduce((sum, t) => sum + (t.adminFee || 0), 0);

    const totalPlatformRevenue =
      pickupRestaurantRevenue + farmerShippingRevenue + subscriptionRevenue + withdrawAdminRevenue;
    const totalDriverPayout = completed.reduce((sum, p) => sum + (p.driverCommission || 0), 0);
    const netPlatformProfit = totalPlatformRevenue - totalDriverPayout;
    const marginPercent =
      totalPlatformRevenue > 0 ? Math.round((netPlatformProfit / totalPlatformRevenue) * 100) : 0;

    const pickupAuditRows = db.pickups.map((p) => {
      const resPaid = p.restaurantPayment?.status === 'paid' ? p.restaurantPayment.amount || 0 : 0;
      const frmPaid = p.farmerPayment?.status === 'paid' ? p.farmerPayment.amount || 0 : 0;
      const drvCost = p.status === 'completed' ? p.driverCommission || 0 : 0;
      return {
        id: p.id,
        status: p.status,
        restaurantName: p.restaurantName,
        weightKg: p.receivedWeightKg || p.actualWeightKg || p.estimatedWeightKg || 0,
        isProCovered: p.restaurantPayment?.status === 'covered_by_pro',
        overageKg: p.restaurantPayment?.overageKg || 0,
        resPaid,
        frmPaid,
        drvCost,
        margin: resPaid + frmPaid - drvCost,
      };
    });

    return {
      pickupRestaurantRevenue,
      farmerShippingRevenue,
      subscriptionRevenue,
      withdrawAdminRevenue,
      totalPlatformRevenue,
      totalDriverPayout,
      netPlatformProfit,
      marginPercent,
      completedCount: completed.length,
      totalPickups: db.pickups.length,
      pickupAuditRows,
    };
  }, [db]);

  const unreadCount = useMemo(
    () => db.notifications.filter((n) => n.role === activeRole && n.unread).length,
    [db.notifications, activeRole]
  );

  const value = {
    db,
    theme,
    toggleTheme,
    isAuthenticated,
    activeRole,
    activePage,
    setActivePage,
    selectedPickupId,
    setSelectedPickupId,
    toasts,
    addToast,
    metrics,
    platformMetrics,
    unreadCount,
    supaCfg,
    syncStatus,
    syncError,
    loginAs,
    switchRole,
    logout,
    createPickup,
    updateAutoSchedule,
    triggerAutoPickup,
    confirmWeightAndPayRestaurant,
    setDriverStatus,
    acceptPickup,
    startJourneyToRestaurant,
    saveWeighing,
    confirmPickedUp,
    startDeliveryToFarmer,
    submitHandoverToFarmer,
    confirmFarmerReceipt,
    updateFarmerCapacity,
    updateProfile,
    withdrawBalance,
    activatePro,
    markNotificationsRead,
    resetAllData,
    configureSupabase,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
