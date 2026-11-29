export const WASTE_TYPES = [
  'Sisa Makanan',
  'Sayuran & Buah',
  'Sisa Nasi',
  'Ampas Makanan',
  'Sampah Organik Lainnya',
];

export const PAYMENT_METHODS = [
  'QRIS (Instan Semua E-Wallet)',
  'Virtual Account BCA / Mandiri / BRI',
  'GoPay / OVO / Dana',
];

export const RESTAURANT_BASE_FEE = 15000;
export const RESTAURANT_RATE_PER_KG = 1500;
export const FARMER_RATE_PER_KG = 1000;

export const PRO_TIERS = {
  umkm: {
    id: 'umkm',
    name: 'Pro UMKM',
    monthlyPrice: 149000,
    yearlyMonthlyPrice: 119000,
    yearlyTotal: 1428000,
    freeQuotaKg: 20,
    maxAutoDays: 3,
    scheduleLabel: 'Auto-Pickup hingga 3x/minggu',
    desc: 'Gratis maks 20 kg/pickup · Kelebihan berat hanya Rp 1.500/kg (tanpa base fee)',
  },
  bisnis: {
    id: 'bisnis',
    name: 'Pro Bisnis',
    monthlyPrice: 349000,
    yearlyMonthlyPrice: 279000,
    yearlyTotal: 3348000,
    freeQuotaKg: 50,
    maxAutoDays: 7,
    scheduleLabel: 'Auto-Pickup harian (setiap hari)',
    desc: 'Gratis maks 50 kg/pickup · Kelebihan berat hanya Rp 1.500/kg (tanpa base fee)',
  },
};

export function calculateRestaurantFeeDetail(weightKg, isPro = false, freeQuotaKg = 20) {
  const kg = Math.max(0, Number(weightKg) || 0);
  if (!isPro) {
    const weightFee = Math.round(kg * RESTAURANT_RATE_PER_KG);
    return {
      isPro: false,
      freeQuotaKg: 0,
      freeCoveredKg: 0,
      overageKg: 0,
      baseFee: RESTAURANT_BASE_FEE,
      weightFee,
      total: RESTAURANT_BASE_FEE + weightFee,
    };
  }
  const quota = Math.max(0, Number(freeQuotaKg) || 20);
  const freeCoveredKg = Number(Math.min(kg, quota).toFixed(1));
  const overageKg = Number(Math.max(0, kg - quota).toFixed(1));
  const overageFee = Math.round(overageKg * RESTAURANT_RATE_PER_KG);
  return {
    isPro: true,
    freeQuotaKg: quota,
    freeCoveredKg,
    overageKg,
    baseFee: 0,
    weightFee: overageFee,
    total: overageFee,
  };
}

export function calculateRestaurantFee(weightKg, isPro = false, freeQuotaKg = 20) {
  return calculateRestaurantFeeDetail(weightKg, isPro, freeQuotaKg).total;
}

export function calculateFarmerFee(weightKg) {
  const kg = Math.max(0, Number(weightKg) || 0);
  return Math.round(kg * FARMER_RATE_PER_KG);
}

export function calculateDriverCommission(weightKg, isPro = false) {
  const kg = Math.max(0, Number(weightKg) || 0);
  const perKg = isPro ? 1380 : 1200;
  return 25000 + Math.round(kg * perKg);
}

export const TRACKING_STEPS = [
  { key: 'created', step: 1, label: 'Pickup dibuat', driverLabel: 'Order masuk' },
  { key: 'waiting_driver', step: 2, label: 'Menunggu driver', driverLabel: 'Menunggu konfirmasi' },
  { key: 'driver_assigned', step: 3, label: 'Driver ditugaskan', driverLabel: 'Pickup diterima' },
  { key: 'driver_en_route', step: 4, label: 'Driver menuju lokasi', driverLabel: 'Menuju restoran' },
  { key: 'weighing', step: 5, label: 'Timbang & Bayar di Lokasi', driverLabel: 'Penimbangan & Bukti Bayar #1' },
  { key: 'picked_up', step: 6, label: 'Sampah sedang diangkut', driverLabel: 'Sampah diambil (Lunas #1)' },
  { key: 'delivering', step: 7, label: 'Sampah menuju pengolah', driverLabel: 'Menuju petani maggot' },
  { key: 'arrived_farmer', step: 8, label: 'Tiba & Bayar Ongkos Pengolah', driverLabel: 'Menunggu Konfirmasi & Bukti #2' },
  { key: 'completed', step: 9, label: 'Pickup selesai (Lunas)', driverLabel: 'Selesai & Komisi Cair' },
];

export const BADGE_TIERS = [
  { name: 'Pemula', min: 0, max: 50, range: '0–50 kg', color: 'slate' },
  { name: 'Peduli Lingkungan', min: 50, max: 100, range: '50–100 kg', color: 'emerald' },
  { name: 'Eco Partner', min: 100, max: 250, range: '100–250 kg', color: 'amber' },
  { name: 'Green Hero', min: 250, max: 500, range: '250–500 kg', color: 'teal' },
  { name: 'Eco Champion', min: 500, max: Infinity, range: '> 500 kg', color: 'emerald' },
];

export function getStepIndex(statusKey) {
  const idx = TRACKING_STEPS.findIndex((s) => s.key === statusKey);
  return idx === -1 ? 0 : idx;
}

export function getStatusMeta(statusKey) {
  const map = {
    created: { label: 'Pickup Dibuat', tone: 'slate' },
    waiting_driver: { label: 'Menunggu Driver', tone: 'amber' },
    driver_assigned: { label: 'Driver Ditugaskan', tone: 'blue' },
    driver_en_route: { label: 'Driver Menuju Lokasi', tone: 'blue' },
    weighing: { label: 'Timbang & Bayar', tone: 'amber' },
    picked_up: { label: 'Sampah Diangkut', tone: 'emerald' },
    delivering: { label: 'Menuju Pengolah', tone: 'blue' },
    arrived_farmer: { label: 'Menunggu Pengolah', tone: 'amber' },
    completed: { label: 'Selesai & Lunas', tone: 'green' },
  };
  return map[statusKey] || { label: statusKey, tone: 'slate' };
}

export function getRestaurantBadge(totalKg) {
  const tier = BADGE_TIERS.find((t) => totalKg >= t.min && totalKg < t.max) || BADGE_TIERS[BADGE_TIERS.length - 1];
  const nextIdx = BADGE_TIERS.indexOf(tier) + 1;
  const nextTier = nextIdx < BADGE_TIERS.length ? BADGE_TIERS[nextIdx] : null;
  return { tier, nextTier };
}

export function formatRp(num) {
  return 'Rp ' + Math.round(num || 0).toLocaleString('id-ID');
}

export function formatKg(num) {
  if (num === null || num === undefined || Number.isNaN(Number(num))) return '—';
  return Number(num).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' kg';
}

export function createInitialDatabase() {
  return {
    version: 3,
    updatedAt: new Date().toISOString(),
    users: {
      restoran: {
        id: 'USR-RES-01',
        role: 'restoran',
        name: 'Restoran Jaya Abadi',
        ownerName: 'Ibu Ratna Sari',
        phone: '0812-3456-7890',
        email: 'restoran.jayaabadi@email.com',
        address: 'Jl. Merdeka No. 45, Kec. Sumur Bandung, Kota Bandung',
        pickupSpot: 'Pintu Dapur Belakang (Gerbang Selatan)',
        status: 'Terverifikasi · Eco-Friendly',
        certificateNo: 'SK-LMB/DLH/2026/0184',
        isPro: false,
        proTier: null,
        freeQuotaKg: 0,
        proExpiresAt: null,
        autoSchedule: true,
        autoScheduleText: 'Sen, Rab, Jum · 14:00 WIB',
        autoScheduleConfig: {
          enabled: true,
          days: ['Sen', 'Rab', 'Jum'],
          time: '14:00 WIB',
          wasteType: 'Sisa Makanan',
          estimatedWeightKg: 15,
        },
        totalPaidPickup: 125550,
        historicalKgOffset: 130.8,
        historicalPickupOffset: 10,
      },
      admin: {
        id: 'ADM-001',
        role: 'admin',
        name: 'Admin Platform LimbahKu',
        ownerName: 'Pemilik Aplikasi LimbahKu',
        phone: '0811-2026-0001',
        email: 'owner@limbahku.id',
        status: 'Owner · Platform Revenue',
        isPro: true,
      },
      driver: {
        id: 'DRV-042',
        role: 'driver',
        name: 'Pak Budi Santoso',
        phone: '0813-9876-5432',
        email: 'budi.transporter@email.com',
        vehicle: 'Suzuki Carry Pick-up Box',
        plateNumber: 'B 9241 KLM',
        driverStatus: 'online',
        status: 'Driver Aktif',
        isPro: false,
        proExpiresAt: null,
        balance: 920000,
        monthlyRevenue: 3840000,
        todayPickupCount: 4,
      },
      petani: {
        id: 'FRM-007',
        role: 'petani',
        name: 'Peternak Maggot Jaya',
        ownerName: 'Pak Dedi Kurniawan',
        phone: '0815-2233-4455',
        email: 'maggotjaya@email.com',
        address: 'Jl. Raya Lembang KM 8, Kab. Bandung Barat',
        processingType: 'Biokonversi Maggot BSF & Kasgot',
        status: 'Mitra Pengolah Aktif',
        isPro: false,
        proExpiresAt: null,
        balance: 1450000,
        maggotRevenue: 3100000,
        feedSavings: 1850000,
        kasgotRevenue: 1300000,
        totalShippingFeesPaid: 248500,
        maxDailyKg: 100,
        usedTodayKg: 72,
        acceptedTypes: ['Sisa Makanan', 'Sayuran & Buah', 'Sisa Nasi', 'Ampas Makanan'],
        historicalKgOffset: 180.8,
        historicalDeliveryOffset: 14,
      },
    },
    pickups: [
      {
        id: 'LMB-2026-089',
        restaurantName: 'Restoran Jaya Abadi',
        restaurantAddress: 'Jl. Merdeka No. 45, Bandung (Pintu Dapur Belakang)',
        wasteType: 'Sisa Makanan',
        estimatedWeightKg: 15.0,
        volume: '2 Tong (40L)',
        actualWeightKg: 13.8,
        receivedWeightKg: null,
        restaurantConfirmedWeight: false,
        restaurantPayment: {
          status: 'unpaid', // unpaid | paid | covered_by_pro
          invoiceId: 'INV-RES-089',
          amount: calculateRestaurantFee(13.8, false), // Rp 35.700
          method: null,
          paidAt: null,
        },
        farmerPayment: {
          status: 'unpaid', // unpaid | paid
          invoiceId: 'INV-FRM-089',
          amount: calculateFarmerFee(13.8), // Rp 13.800
          method: null,
          paidAt: null,
        },
        driverCommission: calculateDriverCommission(13.8, false),
        farmerCondition: null,
        farmerNote: '',
        pickupDate: '2026-11-29',
        pickupTime: '14:00 WIB',
        notes: 'Hubungi satpam Pak Agus saat tiba di gerbang dapur belakang.',
        driverName: 'Pak Budi Santoso',
        driverPlate: 'B 9241 KLM',
        farmerName: 'Peternak Maggot Jaya',
        farmerAddress: 'Jl. Raya Lembang KM 8, Bandung',
        etaText: 'Di lokasi restoran',
        status: 'weighing',
        proofPhotoName: 'IMG_TIMBANG_138KG.jpg',
        timestamps: {
          created: '13:30',
          waiting_driver: '13:32',
          driver_assigned: '13:35',
          driver_en_route: '13:42',
          weighing: '13:58',
        },
        createdAt: '2026-11-29T06:30:00.000Z',
      },
      {
        id: 'LMB-2026-088',
        restaurantName: 'Warung Sunda Asri',
        restaurantAddress: 'Jl. Riau No. 12, Bandung',
        wasteType: 'Sayuran & Buah',
        estimatedWeightKg: 12.0,
        volume: '1 Tong (50L)',
        actualWeightKg: null,
        receivedWeightKg: null,
        restaurantConfirmedWeight: false,
        restaurantPayment: {
          status: 'unpaid',
          invoiceId: 'INV-RES-088',
          amount: calculateRestaurantFee(12.0, false),
          method: null,
          paidAt: null,
        },
        farmerPayment: {
          status: 'unpaid',
          invoiceId: 'INV-FRM-088',
          amount: calculateFarmerFee(12.0),
          method: null,
          paidAt: null,
        },
        driverCommission: calculateDriverCommission(12.0, false),
        farmerCondition: null,
        farmerNote: '',
        pickupDate: '2026-11-29',
        pickupTime: '15:30 WIB',
        notes: 'Sayuran segar sisa persiapan dapur siang.',
        driverName: null,
        driverPlate: null,
        farmerName: 'Peternak Maggot Jaya',
        farmerAddress: 'Jl. Raya Lembang KM 8, Bandung',
        etaText: '12 menit · 3,1 km',
        status: 'waiting_driver',
        proofPhotoName: null,
        timestamps: {
          created: '13:50',
          waiting_driver: '13:51',
        },
        createdAt: '2026-11-29T06:50:00.000Z',
      },
      {
        id: 'LMB-2026-084',
        restaurantName: 'Restoran Jaya Abadi',
        restaurantAddress: 'Jl. Merdeka No. 45, Bandung',
        wasteType: 'Sisa Makanan',
        estimatedWeightKg: 19.0,
        volume: '2 Tong (50L)',
        actualWeightKg: 18.5,
        receivedWeightKg: 18.5,
        restaurantConfirmedWeight: true,
        restaurantPayment: {
          status: 'paid',
          invoiceId: 'INV-RES-084',
          amount: calculateRestaurantFee(18.5, false), // 42.750
          method: 'QRIS (Instan Semua E-Wallet)',
          paidAt: '22 Nov · 09:54 WIB',
        },
        farmerPayment: {
          status: 'paid',
          invoiceId: 'INV-FRM-084',
          amount: calculateFarmerFee(18.5), // 18.500
          method: 'QRIS (Instan Semua E-Wallet)',
          paidAt: '22 Nov · 10:42 WIB',
        },
        driverCommission: calculateDriverCommission(18.5, false),
        farmerCondition: 'sesuai',
        farmerNote: 'Terpilah bersih dan segar.',
        pickupDate: '2026-11-22',
        pickupTime: '10:00 WIB',
        notes: 'Pickup rutin pagi.',
        driverName: 'Pak Budi Santoso',
        driverPlate: 'B 9241 KLM',
        farmerName: 'Peternak Maggot Jaya',
        farmerAddress: 'Jl. Raya Lembang KM 8, Bandung',
        etaText: 'Selesai',
        status: 'completed',
        proofPhotoName: 'IMG_084.jpg',
        timestamps: {
          created: '09:10',
          waiting_driver: '09:12',
          driver_assigned: '09:18',
          driver_en_route: '09:30',
          weighing: '09:50',
          picked_up: '09:58',
          delivering: '10:05',
          arrived_farmer: '10:35',
          completed: '10:42',
        },
        createdAt: '2026-11-22T02:10:00.000Z',
      },
      {
        id: 'LMB-2026-079',
        restaurantName: 'Restoran Jaya Abadi',
        restaurantAddress: 'Jl. Merdeka No. 45, Bandung',
        wasteType: 'Sayuran & Buah',
        estimatedWeightKg: 15.0,
        volume: '2 Tong (40L)',
        actualWeightKg: 14.2,
        receivedWeightKg: 14.0,
        restaurantConfirmedWeight: true,
        restaurantPayment: {
          status: 'paid',
          invoiceId: 'INV-RES-079',
          amount: calculateRestaurantFee(14.2, false), // 36.300
          method: 'Virtual Account BCA / Mandiri / BRI',
          paidAt: '19 Nov · 14:08 WIB',
        },
        farmerPayment: {
          status: 'paid',
          invoiceId: 'INV-FRM-079',
          amount: calculateFarmerFee(14.0), // 14.000
          method: 'QRIS (Instan Semua E-Wallet)',
          paidAt: '19 Nov · 15:10 WIB',
        },
        driverCommission: calculateDriverCommission(14.2, false),
        farmerCondition: 'tidak_sesuai',
        farmerNote: 'Selisih 0,2 kg penyusutan air.',
        pickupDate: '2026-11-19',
        pickupTime: '14:00 WIB',
        notes: 'Sisa kupasan buah dan sayur.',
        driverName: 'Pak Budi Santoso',
        driverPlate: 'B 9241 KLM',
        farmerName: 'Peternak Maggot Jaya',
        farmerAddress: 'Jl. Raya Lembang KM 8, Bandung',
        etaText: 'Selesai',
        status: 'completed',
        proofPhotoName: 'IMG_079.jpg',
        timestamps: { created: '13:00', completed: '15:10' },
        createdAt: '2026-11-19T06:00:00.000Z',
      },
      {
        id: 'LMB-2026-072',
        restaurantName: 'Restoran Jaya Abadi',
        restaurantAddress: 'Jl. Merdeka No. 45, Bandung',
        wasteType: 'Sisa Nasi',
        estimatedWeightKg: 20.0,
        volume: '2 Tong (50L)',
        actualWeightKg: 21.0,
        receivedWeightKg: 21.0,
        restaurantConfirmedWeight: true,
        restaurantPayment: {
          status: 'paid',
          invoiceId: 'INV-RES-072',
          amount: calculateRestaurantFee(21.0, false), // 46.500
          method: 'QRIS (Instan Semua E-Wallet)',
          paidAt: '15 Nov · 16:04 WIB',
        },
        farmerPayment: {
          status: 'paid',
          invoiceId: 'INV-FRM-072',
          amount: calculateFarmerFee(21.0), // 21.000
          method: 'GoPay / OVO / Dana',
          paidAt: '15 Nov · 17:05 WIB',
        },
        driverCommission: calculateDriverCommission(21.0, false),
        farmerCondition: 'sesuai',
        farmerNote: 'Sesuai timbangan.',
        pickupDate: '2026-11-15',
        pickupTime: '16:00 WIB',
        notes: 'Sisa nasi prasmanan acara.',
        driverName: 'Pak Budi Santoso',
        driverPlate: 'B 9241 KLM',
        farmerName: 'Peternak Maggot Jaya',
        farmerAddress: 'Jl. Raya Lembang KM 8, Bandung',
        etaText: 'Selesai',
        status: 'completed',
        proofPhotoName: 'IMG_072.jpg',
        timestamps: { created: '15:00', completed: '17:05' },
        createdAt: '2026-11-15T08:00:00.000Z',
      },
    ],
    transactions: [
      {
        id: 'INV-RES-084',
        role: 'restoran',
        title: 'Biaya Pickup #LMB-2026-084 (18,5 kg · Non-Sub)',
        amount: 42750,
        type: 'debit',
        date: '22 Nov 2026',
      },
      {
        id: 'INV-RES-079',
        role: 'restoran',
        title: 'Biaya Pickup #LMB-2026-079 (14,2 kg · Non-Sub)',
        amount: 36300,
        type: 'debit',
        date: '19 Nov 2026',
      },
      {
        id: 'TRX-201',
        role: 'driver',
        title: 'Komisi Pengantaran #LMB-2026-084 (18,5 kg · Lunas)',
        amount: 47200,
        type: 'credit',
        date: '22 Nov 2026',
      },
      {
        id: 'TRX-202',
        role: 'driver',
        title: 'Bonus Harian 4 Pickup Tepat Waktu',
        amount: 50000,
        type: 'credit',
        date: '22 Nov 2026',
      },
      {
        id: 'TRX-301',
        role: 'petani',
        title: 'Penjualan Panen Fresh Maggot BSF (25 kg)',
        amount: 1250000,
        type: 'credit',
        date: '21 Nov 2026',
      },
      {
        id: 'INV-FRM-084',
        role: 'petani',
        title: 'Ongkos Pasokan ke Aplikasi #LMB-2026-084 (18,5 kg)',
        amount: 18500,
        type: 'debit',
        date: '22 Nov 2026',
      },
    ],
    subscriptions: [
      {
        id: 'SUB-000',
        role: 'restoran',
        plan: 'Basic (Non-Subscription · Bayar Per Pickup)',
        amount: 0,
        status: 'Aktif',
        date: '01 Nov 2026',
      },
    ],
    notifications: [
      {
        id: 'NTF-1',
        role: 'restoran',
        title: 'Timbangan #LMB-2026-089 tercatat 13,8 kg · Tagihan Rp 35.700',
        detail: 'Konfirmasi berat & selesaikan pembayaran di lokasi agar Driver dapat mengangkut sampah.',
        time: 'Baru saja',
        unread: true,
      },
      {
        id: 'NTF-3',
        role: 'driver',
        title: 'Menunggu Bukti Pembayaran #1 dari Restoran Jaya Abadi',
        detail: 'Tagihan Rp 35.700 untuk 13,8 kg sedang menunggu pembayaran restoran.',
        time: 'Baru saja',
        unread: true,
      },
      {
        id: 'NTF-4',
        role: 'petani',
        title: 'Berat aktual #LMB-2026-089 tercatat 13,8 kg (Est. ongkos Rp 13.800)',
        detail: 'Asal Restoran Jaya Abadi · Sisa Makanan · Driver Pak Budi.',
        time: 'Baru saja',
        unread: true,
      },
    ],
  };
}
