/* ==========================================================================
   MUSIO STUDIO — Data & LocalStorage Store (data.js)
   Berisi data studio, layanan sewa, FAQ, tim, promo, dan helper penyimpanan.
   ========================================================================== */

const MUSIO_DATA = {
  adminWhatsApp: "6285892572001",
  operatingHours: {
    open: 10,   // 10:00 WIB
    close: 23,  // 23:00 WIB
    label: "Senin - Minggu",
    timeRange: "10.00 - 23.00 WIB"
  },

  services: {
    per_sif: {
      id: "per_sif",
      name: "Sewa per Sif (3 Jam)",
      shortName: "Per Sif (3 Jam)",
      durationHours: 3,
      badge: "Hemat & Populer",
      description: "Paket latihan band atau vokal selama 3 jam penuh dalam 1 sif dengan harga lebih hemat dibanding tarif per jam.",
      shifts: [
        { id: "sif1", label: "Sif 1 (Pagi - Siang)", start: 10, end: 13, hours: [10, 11, 12] },
        { id: "sif2", label: "Sif 2 (Siang - Sore)", start: 13, end: 16, hours: [13, 14, 15] },
        { id: "sif3", label: "Sif 3 (Sore - Malam)", start: 16, end: 19, hours: [16, 17, 18] },
        { id: "sif4", label: "Sif 4 (Malam)", start: 19, end: 22, hours: [19, 20, 21] }
      ]
    },
    per_jam: {
      id: "per_jam",
      name: "Sewa per Jam (Bebas Pilih)",
      shortName: "Per Jam",
      durationHours: null,
      badge: "Fleksibel",
      description: "Bebas pilih jam mulai dan jam selesai sesuai jadwal latihanmu dari pukul 10.00 hingga 23.00 WIB.",
      hours: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22]
    },
    recording: {
      id: "recording",
      name: "Recording per Sif (6 Jam)",
      shortName: "Recording (6 Jam)",
      durationHours: 6,
      badge: "Termasuk Sound Engineer",
      description: "Sesi rekaman profesional 6 jam lengkap dengan Sound Engineer, tracking multitrack, dan rough mix.",
      shifts: [
        { id: "rec1", label: "Sif Recording Pagi - Siang", start: 10, end: 16, hours: [10, 11, 12, 13, 14, 15] },
        { id: "rec2", label: "Sif Recording Sore - Malam", start: 16, end: 22, hours: [16, 17, 18, 19, 20, 21] }
      ],
      addons: [
        { id: "mixing", name: "Tambahan Mixing & Mastering (1 Lagu)", price: 350000 },
        { id: "video", name: "Dokumentasi Live Session (1 Kamera 4K)", price: 250000 }
      ]
    }
  },

  studios: [
    {
      id: "pop",
      name: "POP Studio",
      category: "pop",
      tagline: "Neon modern dengan akustik bright untuk pop, indie, dan konten musik.",
      size: "4x6m",
      capacity: "Maks. 6 Orang",
      rating: 4.8,
      prices: {
        per_jam: 95000,
        per_sif: 250000,
        recording: 950000,
        composing: 2750000
      },
      image: "assets/images/studio-pop.jpg",
      gallery: [
        "assets/images/studio-pop.jpg",
        "assets/images/studio-recording.jpg",
        "assets/images/studio-mic.jpg",
        "assets/images/studio-guitar.jpg"
      ],
      facilities: [
        "AC",
        "Wifi",
        "Microphone Condenser & Dynamic",
        "Drum Set Akustik",
        "Soundproofing",
        "Guitar & Bass Set",
        "Keyboard Synthesizer",
        "Monitoring Speaker"
      ],
      description: "POP Studio dirancang dengan pencahayaan neon yang energetik dan karakter akustik jernih. Cocok untuk latihan band pop/indie, take vokal, maupun syuting cover lagu untuk media sosial."
    },
    {
      id: "rnb",
      name: "RnB Studio",
      category: "rnb",
      tagline: "Ruang kayu hangat dengan akustik natural untuk RnB, Jazz, Soul & Akustik.",
      size: "5x7m",
      capacity: "Maks. 8 Orang",
      rating: 4.9,
      prices: {
        per_jam: 115000,
        per_sif: 310000,
        recording: 1150000,
        composing: 2750000
      },
      image: "assets/images/studio-rnb.jpg",
      gallery: [
        "assets/images/studio-rnb.jpg",
        "assets/images/studio-mic.jpg",
        "assets/images/studio-recording.jpg",
        "assets/images/studio-guitar.jpg"
      ],
      facilities: [
        "AC",
        "Wifi",
        "Grand Electric Piano",
        "Vocal Booth Kedap",
        "Soundproofing Kayu Akustik",
        "Drum Set Jazz",
        "Tube Preamp",
        "Lounge Area"
      ],
      description: "RnB Studio menghadirkan panel kayu akustik yang menghasilkan reverb alami hangat dan lembut. Ideal untuk sesi rekaman vokal soul/RnB, ansambel akustik, hingga live session intim."
    },
    {
      id: "rockhard",
      name: "RockHard Studio",
      category: "rock",
      tagline: "Studio bertenaga tinggi dengan peredam ekstra untuk Rock, Metal, & Full Band.",
      size: "6x8m",
      capacity: "Maks. 10 Orang",
      rating: 4.7,
      prices: {
        per_jam: 105000,
        per_sif: 280000,
        recording: 1050000,
        composing: 2750000
      },
      image: "assets/images/studio-rockhard.jpg",
      gallery: [
        "assets/images/studio-rockhard.jpg",
        "assets/images/studio-guitar.jpg",
        "assets/images/studio-recording.jpg",
        "assets/images/studio-mic.jpg"
      ],
      facilities: [
        "AC",
        "Wifi",
        "Double Pedal Drum Set",
        "Marshall & Mesa Amp",
        "Extra Soundproofing",
        "Guitar & Bass Cabinet",
        "Keyboard Workstation",
        "PA System 2000W"
      ],
      description: "RockHard Studio dibangun untuk volume tinggi tanpa kebocoran suara. Dilengkapi amplifier tabung bertenaga, drum set double pedal, dan ruang luas untuk formasi full band."
    }
  ],

  promoCodes: {
    MUSIO10: { discountPercent: 10, label: "Diskon 10% Promo Musio" },
    MAHASISWA: { discountPercent: 15, label: "Diskon 15% Khusus Mahasiswa" },
    NEWBAND: { discountPercent: 20, label: "Diskon 20% Booking Pertama" }
  },

  faqs: [
    {
      q: "Apa itu Musio?",
      a: "Musio Studio adalah ruang kreatif latihan band, produksi musik, dan rekaman audio modern di Depok/Jakarta. Kami menyediakan 3 studio berkarakter unik (POP Studio, RnB Studio, dan RockHard Studio) dengan peralatan standar industri dan sistem booking online real-time."
    },
    {
      q: "Cara booking studio",
      a: "Pilih menu 'Sewa', tentukan studio favoritmu, lalu klik 'Book Now'. Pilih jenis layanan (Sewa per Sif 3 Jam, Sewa per Jam bebas pilih, atau Recording per Sif 6 Jam), pilih tanggal di kalender serta jam yang tersedia, konfirmasi data penyewa, dan selesaikan pembayaran. Order Receipt otomatis diterbitkan!"
    },
    {
      q: "Metode pembayaran",
      a: "Kami menerima pembayaran digital yang cepat dan aman melalui QRIS (semua bank & e-wallet), Virtual Account / Transfer Bank (BCA, Mandiri, BNI), serta E-Wallet (GoPay, OVO, Dana). Pembayaran langsung mengunci jadwal studio agar tidak dibooking pihak lain."
    },
    {
      q: "Apakah ada batasan atau larangan dalam studio?",
      a: "Dilarang merokok, membawa makanan/minuman berkuah ke dalam ruang alat, serta mengubah routing kabel mixer tanpa pendampingan kru. Kapasitas maksimal menyesuaikan ukuran ruangan (6–10 orang) demi kenyamanan akustik dan keselamatan peralatan."
    },
    {
      q: "Apakah ada promosi?",
      a: "Tentu! Gunakan kode promo MUSIO10 (diskon 10%), MAHASISWA (diskon 15% untuk pelajar/mahasiswa), atau NEWBAND (diskon 20% untuk pengguna baru) langsung di halaman pembayaran. Paket Sewa per Sif (3 Jam) juga otomatis lebih hemat dibanding tarif per jam."
    }
  ],

  crew: [
    { id: "2606891011", initials: "MR", name: "Muhammad Rafif Ahnaf Rabani", role: "Git Manager & Developer" },
    { id: "2606865392", initials: "NF", name: "Nabil Fakhri Dumayana", role: "Konten & Quality Assurance" },
    { id: "2606867416", initials: "VA", name: "Valezka Alifia Zara", role: "UI/UX Designer" },
    { id: "2606891535", initials: "RA", name: "Rayzan Alzena Sakhi", role: "Alur Fitur & Presentasi" },
    { id: "2606865114", initials: "MF", name: "Muhammad Faiq Hardani", role: "Lead Developer & Git" },
    { id: "2606891762", initials: "SN", name: "Shahla Nadine Alamudi", role: "UI/UX Designer" }
  ],

  defaultReviews: [
    {
      id: "rev-1",
      studioId: "pop",
      author: "Raka Pratama",
      rating: 5,
      comment: "Lighting neon di POP Studio cakep banget buat bikin video cover! Soundproofing mantap, mic dan keyboard siap pakai semua.",
      date: "2026-11-28"
    },
    {
      id: "rev-2",
      studioId: "rnb",
      author: "Nadia Kusuma",
      rating: 5,
      comment: "Akustik kayu di RnB Studio beneran hangat. Ambil sesi Recording 6 Jam bareng sound engineer-nya, hasil take vokal super bersih!",
      date: "2026-12-01"
    },
    {
      id: "rev-3",
      studioId: "rockhard",
      author: "Dimas Aryo",
      rating: 4,
      comment: "Ampli gitar dan drum double pedal-nya nendang banget buat latihan full band. Booking per sif 3 jam lewat web juga super gampang.",
      date: "2026-12-03"
    },
    {
      id: "rev-4",
      studioId: "pop",
      author: "Salsa Azzahra",
      rating: 5,
      comment: "Fitur pilih jam bebasnya jelas banget, langsung kelihatan jam mana yang kosong dan total harganya. Order receipt langsung keluar!",
      date: "2026-12-05"
    }
  ]
};

/* ==========================================================================
   LOCALSTORAGE HELPERS & SEEDING
   ========================================================================== */
const STORAGE_KEYS = {
  USERS: "musio_users_v1",
  SESSION: "musio_session_v1",
  BOOKINGS: "musio_bookings_v1",
  REVIEWS: "musio_reviews_v1",
  THEME: "musio_theme_v1",
  SFX: "musio_sfx_v1"
};

function formatRupiah(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

function formatShortK(num) {
  const k = num / 1000;
  return "Rp " + (Number.isInteger(k) ? k.toLocaleString("id-ID") : k.toFixed(1)) + "k";
}

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatTanggalIndo(isoDate) {
  if (!isoDate) return "-";
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  return `${days[dt.getDay()]}, ${d} ${months[m - 1]} ${y}`;
}

function hashPassword(str) {
  let hash = 2166136261;
  const input = "musio_salt_" + String(str || "");
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return "h_" + (hash >>> 0).toString(16).padStart(8, "0");
}

function getUsers() {
  const raw = localStorage.getItem(STORAGE_KEYS.USERS);
  if (raw) return JSON.parse(raw);
  const seed = [
    {
      id: "usr-demo",
      fullName: "Demo Musisi",
      username: "musisi",
      email: "demo@musiostudio.id",
      whatsapp: "081234567890",
      passwordHash: hashPassword("musio123")
    }
  ];
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(seed));
  return seed;
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

function getCurrentUser() {
  const fromLocal = localStorage.getItem(STORAGE_KEYS.SESSION);
  const fromSession = sessionStorage.getItem(STORAGE_KEYS.SESSION);
  const raw = fromLocal || fromSession;
  return raw ? JSON.parse(raw) : null;
}

function setCurrentUser(user, remember = true) {
  if (!user) {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    sessionStorage.removeItem(STORAGE_KEYS.SESSION);
    return;
  }
  const safeUser = {
    id: user.id,
    fullName: user.fullName,
    username: user.username,
    email: user.email,
    whatsapp: user.whatsapp || ""
  };
  if (remember) {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(safeUser));
    sessionStorage.removeItem(STORAGE_KEYS.SESSION);
  } else {
    sessionStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(safeUser));
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }
}

function getBookings() {
  const raw = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
  if (raw) return JSON.parse(raw);
  const today = getTodayISO();
  const seed = [
    {
      code: "MS-DEMO-1600",
      userId: "usr-seed-public",
      studioId: "pop",
      studioName: "POP Studio",
      serviceType: "per_jam",
      serviceName: "Sewa per Jam (Bebas Pilih)",
      date: today,
      hours: [16],
      timeLabel: "16:00 - 17:00 WIB (1 Jam)",
      customerName: "Band Senja",
      email: "senja@band.id",
      whatsapp: "081299887766",
      paymentMethod: "QRIS",
      promoCode: "",
      discount: 0,
      subtotal: 95000,
      total: 95000,
      status: "paid",
      createdAt: new Date().toISOString()
    }
  ];
  localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(seed));
  return seed;
}

function saveBookings(bookings) {
  localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
}

function getReviews() {
  const raw = localStorage.getItem(STORAGE_KEYS.REVIEWS);
  if (raw) return JSON.parse(raw);
  localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(MUSIO_DATA.defaultReviews));
  return [...MUSIO_DATA.defaultReviews];
}

function saveReviews(reviews) {
  localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews));
}

function getStudioById(id) {
  return MUSIO_DATA.studios.find((s) => s.id === id) || MUSIO_DATA.studios[0];
}

function getStudioAverageRating(studioId) {
  const list = getReviews().filter((r) => r.studioId === studioId);
  if (!list.length) {
    const st = getStudioById(studioId);
    return st ? st.rating.toFixed(1) : "4.8";
  }
  const avg = list.reduce((acc, cur) => acc + Number(cur.rating), 0) / list.length;
  return avg.toFixed(1);
}
