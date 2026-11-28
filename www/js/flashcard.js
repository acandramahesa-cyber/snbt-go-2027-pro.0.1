/* ==========================================================================
   js/flashcard.js — Fitur Belajar Flashcard 3D Flip SNBT GO 2027 PRO
   - 3 Navigasi Utama: Beranda, Flashcard (Persiapan Deck & 3D Flip), Progres
   - 4 Mode Belajar: Mulai Belajar, Kuis 10 Soal, Ulang yang Salah, Campuran
   - Interaksi 3D Horizontal Flip 180°: Highlight pilihan -> Putar 3D ->
     Sisi Belakang (Kunci, Pembahasan, Contoh Penggunaan, Indikator Benar/Salah)
     -> Aksi: Sebelumnya | Belum yakin | Hafal
   - Persistensi 100% lokal (HudStorage / localStorage) + Analisis Kemampuan
   ========================================================================== */

(function (global) {
  'use strict';

  const LETTERS_3 = ['A', 'B', 'C'];

  // Contoh data kartu flashcard kurasi khusus (kaya contoh kalimat/penggunaan)
  // yang tampil pertama di tiap deck + dilengkapi dari 1.000 bank soal SNBT!
  const CURATED_STARTER_CARDS = [
    {
      id: 'FC-PU-01',
      deckId: 'PU',
      subMateri: 'Penalaran Deduktif (Silogisme, Logika Matematika, & Simpulan)',
      pertanyaan: 'Jika "Jika hujan turun, maka jalanan licin" benar, dan faktanya "Jalanan TIDAK licin", kesimpulan yang pasti benar adalah...',
      opsi: [
        'Hujan tidak turun',
        'Hujan turun rintik-rintik',
        'Jalanan baru saja diaspal'
      ],
      jawaban: 0,
      pembahasan: 'Gunakan Modus Tollens: P → Q dan ~Q menghasilkan ~P. Karena akibatnya (jalanan licin) tidak terjadi, maka sebabnya (hujan turun) pasti tidak terjadi.',
      contohPenggunaan: 'Penerapan di soal UTBK: "Jika lulus seleksi administrasi (P), maka ikut wawancara (Q). Fakta: Budi tidak ikut wawancara (~Q) → Budi tidak lulus administrasi (~P)."'
    },
    {
      id: 'FC-PU-02',
      deckId: 'PU',
      subMateri: 'Penalaran Induktif (Generalisasi, Analogi, & Sebab-Akibat)',
      pertanyaan: 'Cara PALING KUAT untuk memperlemah klaim sebab-akibat "A menyebabkan B" dalam soal Penalaran Induktif adalah menunjukkan...',
      opsi: [
        'Ada faktor ketiga (penyebab lain) yang terjadi di waktu bersamaan',
        'Biaya pelaksanaan program A cukup terjangkau',
        'Beberapa orang menyukai hasil B di media sosial'
      ],
      jawaban: 0,
      pembahasan: 'Korelasi dua kejadian belum tentu sebab-akibat langsung bila ada variabel pengganggu (confounding factor) lain yang menjelaskan terjadinya B.',
      contohPenggunaan: 'Contoh: "Penjualan es krim naik bersamaan dengan jumlah kasus kulit terbakar. Faktor ketiganya adalah cuaca musim kemarau yang terik, bukan es krim yang membakar kulit."'
    },
    {
      id: 'FC-PU-03',
      deckId: 'PU',
      subMateri: 'Penalaran Kuantitatif (Deret, Persentase, Perbandingan, & Baca Grafik)',
      pertanyaan: 'Suku berikutnya dari deret loncat zig-zag: 5, 40, 9, 36, 13, 32, ... adalah...',
      opsi: ['17', '28', '15'],
      jawaban: 0,
      pembahasan: 'Pisahkan suku urutan ganjil (5, 9, 13, ...) yang bertambah +4 dan suku genap (40, 36, 32) yang berkurang −4. Suku ke-7 ada di jalur ganjil → 13 + 4 = 17.',
      contohPenggunaan: 'Trik cepat: begitu melihat angka barisan naik-turun tajam, langsung loncat 1 suku tanpa menghitung selisih bersebelahan!'
    },
    {
      id: 'FC-PBM-01',
      deckId: 'PBM',
      subMateri: 'EYD V (Huruf Kapital, Tanda Baca, & Kata Baku)',
      pertanyaan: 'Manakah penulisan gabungan bentuk terikat dan nama jenis buah yang BAKU menurut EYD V?',
      opsi: [
        'pascapanen jeruk bali',
        'pasca panen Jeruk Bali',
        'pasca-panen jeruk Bali'
      ],
      jawaban: 0,
      pembahasan: 'Bentuk terikat "pasca-" ditulis serangkai ("pascapanen"), dan nama jenis buah/kuliner ("jeruk bali", "gula jawa") ditulis dengan huruf kecil semua.',
      contohPenggunaan: 'Contoh kalimat baku: "Kegiatan pascapanen jeruk bali dan pengolahan gula jawa di desa itu meningkat tahun ini."'
    },
    {
      id: 'FC-PBM-02',
      deckId: 'PBM',
      subMateri: 'Kalimat Efektif',
      pertanyaan: 'Manakah kalimat berikut yang merupakan KALIMAT EFEKTIF (memiliki Subjek dan Predikat jelas)?',
      opsi: [
        'Seluruh peserta ujian wajib membawa kartu tanda peserta.',
        'Bagi seluruh peserta ujian wajib membawa kartu tanda peserta.',
        'Kepada seluruh peserta ujian diwajibkan untuk membawa kartu peserta.'
      ],
      jawaban: 0,
      pembahasan: 'Menaruh preposisi "Bagi" atau "Kepada" di awal kalimat membuat unsur pertama berubah menjadi Keterangan sehingga kalimat kehilangan Subjek.',
      contohPenggunaan: 'Salah: "Dalam rapat membahas anggaran." → Benar: "Rapat membahas anggaran." atau "Dalam rapat dibahas anggaran."'
    },
    {
      id: 'FC-PBM-03',
      deckId: 'PBM',
      subMateri: 'Konjungsi & Koherensi Paragraf',
      pertanyaan: 'Konjungsi pertentangan yang TEPAT diletakkan di TENGAH kalimat setelah tanda koma adalah...',
      opsi: ['tetapi', 'Namun', 'Oleh karena itu'],
      jawaban: 0,
      pembahasan: '"tetapi" adalah konjungsi intrakalimat (di tengah kalimat sesudah koma), sedangkan "Namun," adalah konjungsi antarkalimat (wajib di awal kalimat baru).',
      contohPenggunaan: 'Contoh kalimat: "Cuaca pagi ini mendung, tetapi lomba lari tetap berlangsung lancar. Namun, panitia tetap menyiapkan tenda darurat."'
    },
    {
      id: 'FC-PPU-01',
      deckId: 'PPU',
      subMateri: 'Makna Kata (Denotatif, Konotatif, & Kontekstual)',
      pertanyaan: 'Dalam kalimat "Upaya mitigasi banjir dilakukan sejak hulu sungai", kata "mitigasi" bermakna...',
      opsi: [
        'Upaya mengurangi risiko dan dampak buruk bencana',
        'Pendataan jumlah korban setelah bencana usai',
        'Pembangunan ulang seluruh kota yang hancur'
      ],
      jawaban: 0,
      pembahasan: 'Sesuai KBBI, mitigasi adalah tindakan terencana untuk memperkecil risiko atau dampak buruk suatu bencana.',
      contohPenggunaan: 'Contoh kalimat: "Penanaman bakau merupakan strategi mitigasi abrasi pantai yang ramah lingkungan."'
    },
    {
      id: 'FC-PPU-02',
      deckId: 'PPU',
      subMateri: 'Bahasa Panda (Kriptografi & Pola Bahasa Buatan)',
      pertanyaan: 'Jika "kora melu" = burung terbang, "melu tana" = burung putih, dan "sira tana" = awan putih, maka "awan terbang" adalah...',
      opsi: ['kora sira', 'sira tana', 'melu sira'],
      jawaban: 0,
      pembahasan: 'Irisan (1) & (2) → melu = burung, kora = terbang (di depan!). Irisan (2) & (3) → tana = putih, sira = awan. Pola Predikat+Subjek → "kora sira".',
      contohPenggunaan: 'Kunci Bahasa Panda: cari kata yang muncul berulang di 2 kalimat contoh, lalu perhatikan urutan posisi katanya!'
    },
    {
      id: 'FC-PPU-03',
      deckId: 'PPU',
      subMateri: 'Sinonim, Antonim, & Asosiasi Kata',
      pertanyaan: 'Lawan kata (ANTONIM) yang paling tepat untuk kata "eksplisit" adalah...',
      opsi: ['implisit', 'gamblang', 'tersurat'],
      jawaban: 0,
      pembahasan: 'Eksplisit berarti dinyatakan secara jelas/tersurat, sehingga antonim langsungnya adalah implisit (tersirat/tersembunyi).',
      contohPenggunaan: 'Contoh kalimat: "Kritik dalam cerpen itu tidak disampaikan secara eksplisit, melainkan secara implisit lewat dialog tokohnya."'
    },
    {
      id: 'FC-PK-01',
      deckId: 'PK',
      subMateri: 'Operasi Bilangan & Eksponen',
      pertanyaan: 'Hasil cepat dari 75² − 71² adalah...',
      opsi: ['584', '146', '604'],
      jawaban: 0,
      pembahasan: 'Gunakan identitas selisih kuadrat a² − b² = (a + b)(a − b) = (75 + 71)(75 − 71) = 146 × 4 = 584.',
      contohPenggunaan: 'Penerapan: rumus a² − b² = (a + b)(a − b) menghemat hingga 35 detik setiap bertemu pengurangan kuadrat angka besar!'
    },
    {
      id: 'FC-PK-02',
      deckId: 'PK',
      subMateri: 'Aljabar & Fungsi',
      pertanyaan: 'Jika x₁ dan x₂ adalah akar-akar x² − 6x + 4 = 0, maka nilai x₁² + x₂² adalah...',
      opsi: ['28', '36', '44'],
      jawaban: 0,
      pembahasan: 'Pakai Vieta: x₁ + x₂ = 6 dan x₁ · x₂ = 4. Maka x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂ = 6² − 2(4) = 36 − 8 = 28.',
      contohPenggunaan: 'Penerapan: tidak perlu repot mencari akar x₁ dan x₂ pakai rumus ABC kalau yang ditanya berbentuk simetris!'
    },
    {
      id: 'FC-PK-03',
      deckId: 'PK',
      subMateri: 'Kecukupan Data & Kuantitas P vs Q',
      pertanyaan: 'Diketahui x² = 16. Manakah hubungan yang benar antara P = x dan Q = 3?',
      opsi: [
        'Informasi tidak cukup untuk memutuskan hubungan P dan Q',
        'P > Q',
        'Q > P'
      ],
      jawaban: 0,
      pembahasan: 'Nilai x yang memenuhi x² = 16 bisa x = +4 (sehingga P > Q) atau x = −4 (sehingga P < Q). Karena tidak tunggal, informasinya belum cukup.',
      contohPenggunaan: 'Peringatan PK: selalu uji bilangan negatif saat soal kuadrat tidak menyebutkan syarat x > 0!'
    },
    {
      id: 'FC-LBI-01',
      deckId: 'LBI',
      subMateri: 'Fakta vs Opini',
      pertanyaan: 'Manakah pernyataan di bawah ini yang merupakan kalimat FAKTA (bukan opini)?',
      opsi: [
        'Uji lapangan di Yogyakarta mencatat penurunan kasus DBD sebesar 77%.',
        'Program tersebut sebaiknya segera diwajibkan di seluruh provinsi.',
        'Inovasi ini tampaknya menjadi penemuan paling menakjubkan abad ini.'
      ],
      jawaban: 0,
      pembahasan: 'Kalimat fakta menyajikan data hasil pengamatan terukur yang telah terjadi (77%), sedangkan kata "sebaiknya" dan "paling menakjubkan" adalah penanda opini.',
      contohPenggunaan: 'Cek cepat: ada kata "sebaiknya / seharusnya / mungkin / paling indah" → langsung tandai sebagai OPINI!'
    },
    {
      id: 'FC-LBI-02',
      deckId: 'LBI',
      subMateri: 'Informasi Tersurat & Tersirat',
      pertanyaan: 'Strategi paling efisien untuk menemukan jawaban soal Informasi Tersurat pada teks LBI sepanjang 4 paragraf adalah...',
      opsi: [
        'Baca pertanyaan dulu, kunci kata uniknya, lalu lakukan scanning ke paragraf terkait',
        'Menghafalkan seluruh paragraf dari awal sampai akhir sebelum melihat soal',
        'Langsung memilih opsi jawaban yang kalimatnya paling panjang'
      ],
      jawaban: 0,
      pembahasan: 'Scanning berbasis kata kunci unik (nama, angka, istilah) langsung mengarahkan mata ke kalimat bukti tanpa membuang waktu membaca ulang seluruh teks.',
      contohPenggunaan: 'Contoh: jika soal menanyakan "dampak di Pulau Sumbawa tahun 2024", pindai teks mencari kata "Sumbawa" atau "2024".'
    },
    {
      id: 'FC-LBE-01',
      deckId: 'LBE',
      subMateri: 'Vocabulary in Context & Reference',
      pertanyaan: '"Flexible wooden joints allow the frame to DISSIPATE seismic energy safely." Kata "dissipate" paling dekat artinya dengan...',
      opsi: [
        'disperse or scatter gradually (menyebarkan/meredam)',
        'concentrate heavily (memusatkan)',
        'trigger suddenly (memicu)'
      ],
      jawaban: 0,
      pembahasan: 'Konteks "allow the frame to ... safely" menunjukkan energi gempa harus disebarkan/diredam agar bangunan tidak runtuh.',
      contohPenggunaan: 'Example: "Morning sunlight quickly helped dissipate the thick fog over the valley."'
    },
    {
      id: 'FC-LBE-02',
      deckId: 'LBE',
      subMateri: "Author's Tone & Text Organization",
      pertanyaan: 'Jika penulis memuji keunggulan teknologi baterai baru di Paragraf 1 lalu membahas hambatan teknisnya di Paragraf 2 ("However, dendrites remain..."), sikap penulis adalah...',
      opsi: [
        'Balanced / Cautiously optimistic',
        'Bitterly hostile and sarcastic',
        'Completely indifferent'
      ],
      jawaban: 0,
      pembahasan: 'Memaparkan manfaat sekaligus mengakui kendala praktis secara objektif menandakan sikap berimbang (cautiously optimistic / balanced).',
      contohPenggunaan: 'Example cue: "While the method cuts costs by 40%, scaling challenges still require careful engineering."'
    },
    {
      id: 'FC-PM-01',
      deckId: 'PM',
      subMateri: 'Aritmetika Sosial',
      pertanyaan: 'Sebuah jaket seharga Rp300.000 mendapat diskon bertingkat 20% + 10%. Berapa harga yang harus dibayar?',
      opsi: ['Rp216.000', 'Rp210.000', 'Rp240.000'],
      jawaban: 0,
      pembahasan: 'Diskon bertingkat dihitung berurutan: 80% × Rp300.000 = Rp240.000, lalu 90% × Rp240.000 = Rp216.000 (diskon efektif 28%, bukan 30%).',
      contohPenggunaan: 'Rumus cepat: Bayar = (100% − 20%) × (100% − 10%) × Harga = 0,8 × 0,9 × Rp300.000 = Rp216.000.'
    },
    {
      id: 'FC-PM-02',
      deckId: 'PM',
      subMateri: 'Pemodelan Aljabar & Fungsi',
      pertanyaan: 'Pompa A mengisi tangki sendirian dalam 6 jam, sedangkan Pompa B dalam 3 jam. Jika dinyalakan bersama-sama, tangki penuh dalam...',
      opsi: ['2 jam', '4,5 jam', '3 jam'],
      jawaban: 0,
      pembahasan: 'Gunakan rumus kerja bersama 2 alat: t = (A × B) / (A + B) = (6 × 3) / (6 + 3) = 18 / 9 = 2 jam.',
      contohPenggunaan: 'Cek logika: waktu bekerja bersama PASTI lebih cepat daripada waktu alat tercepat sendirian (< 3 jam)!'
    }
  ];

  const DECK_ORDER = ['PU', 'PBM', 'PPU', 'PK', 'LBI', 'LBE', 'PM'];
  const DECK_TAHAP = {
    PU: 'Tahap 1 • Pondasi Logika',
    PBM: 'Tahap 1 • Pondasi Bahasa',
    PPU: 'Tahap 1 • Pondasi Bahasa',
    PK: 'Tahap 2 • Pondasi Hitungan',
    LBI: 'Tahap 3 • Literasi & Bacaan',
    LBE: 'Tahap 3 • English Reading',
    PM: 'Tahap 3 • Aplikasi Matematika'
  };

  let allCards = [];
  let cardsById = new Map();
  let cardsByDeck = {};
  let decksMeta = [];

  // UI & Session State
  let activeSubTab = 'home'; // 'home' | 'study' | 'progress'
  let activeDeckId = 'PU';
  let activeSubMateriFilter = 'ALL';
  let sessionActive = false;
  let sessionMode = 'learn'; // 'learn' | 'quiz10' | 'wrong' | 'mix'
  let sessionModeLabel = 'Mulai Belajar';
  let sessionCards = [];
  let sessionIdx = 0;
  let sessionLog = []; // { cardId, chosenIdx, isCorrect, flipped, decision }
  let isFlipping = false;
  let flipTimer = null;

  let onDashboardSync = null;
  let switchViewFn = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function hashString(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  // Konversi deterministik 1 soal 5-opsi dari SoalMaster menjadi 1 Flashcard 3-opsi (A, B, C)
  function convertSoalToFlashcard(q, chapterMap) {
    const seed = hashString(q.id);
    const correctText = String((q.opsi && q.opsi[q.jawaban]) || '').trim();
    const wrongPool = (q.opsi || [])
      .map((opt, idx) => ({ text: String(opt || '').trim(), idx }))
      .filter((o) => o.idx !== q.jawaban && o.text && o.text !== correctText);

    const d1 = wrongPool[seed % Math.max(1, wrongPool.length)] || { text: 'Tidak ada jawaban tepat' };
    const d2 = wrongPool[(seed + 1) % Math.max(1, wrongPool.length)] || { text: 'Informasi tidak relevan' };

    const triple = [
      { text: correctText, isKey: true },
      { text: d1.text, isKey: false },
      { text: d2.text, isKey: false }
    ];

    // Acak deterministik 3 posisi (A/B/C) supaya kunci jawaban merata
    const perms = [
      [0, 1, 2], [0, 2, 1], [1, 0, 2],
      [1, 2, 0], [2, 0, 1], [2, 1, 0]
    ];
    const p = perms[seed % perms.length];
    const opsi3 = p.map((idx) => triple[idx].text);
    const jawaban3 = p.indexOf(0);

    // Susun contoh penggunaan / konteks praktis dari bab atau wacana
    const ch = chapterMap[`${q.subtes}::${q.bab}`];
    let contohText = '';
    if (q.wacana && q.wacana.length <= 240) {
      contohText = `Konteks penggunaan: "${q.wacana.replace(/\n+/g, ' ')}"`;
    } else if (ch && ch.contoh && ch.contoh.soal) {
      contohText = `Contoh penerapan (${q.bab}): ${ch.contoh.soal.replace(/\n+/g, ' ')}`;
    } else {
      contohText = `Tips cepat: ${q.tips || q.firstStepTip || 'Identifikasi kata kunci soal lalu eliminasi pengecoh.'}`;
    }

    const qPrompt = q.wacana
      ? `${q.wacana.length > 260 ? q.wacana.slice(0, 257).trim() + '...' : q.wacana}\n\n${q.pertanyaan}`
      : q.pertanyaan;

    return {
      id: q.id,
      deckId: q.subtes,
      subMateri: q.bab,
      pertanyaan: qPrompt,
      opsi: opsi3,
      jawaban: jawaban3,
      pembahasan: q.pembahasan,
      contohPenggunaan: contohText
    };
  }

  function buildFlashcardLibrary() {
    allCards = [];
    cardsById = new Map();
    cardsByDeck = {};
    DECK_ORDER.forEach((code) => { cardsByDeck[code] = []; });

    const chapterMap = {};
    if (global.SoalMaster && global.SoalMaster.KURIKULUM) {
      Object.keys(global.SoalMaster.KURIKULUM).forEach((code) => {
        (global.SoalMaster.KURIKULUM[code] || []).forEach((ch) => {
          chapterMap[`${code}::${ch.bab}`] = ch;
        });
      });
    }

    // 1. Masukkan kartu starter kurasi terlebih dahulu di tiap deck (paling enak langsung dites!)
    const starterCountByDeck = {};
    CURATED_STARTER_CARDS.forEach((raw) => {
      // Acak posisi A/B/C secara deterministik agar kunci tidak selalu di A
      const seed = hashString(raw.id);
      const perms = [[0, 1, 2], [1, 0, 2], [2, 1, 0], [1, 2, 0], [0, 2, 1], [2, 0, 1]];
      const perm = perms[seed % perms.length];
      const opsi = perm.map((idx) => raw.opsi[idx]);
      const jawaban = perm.indexOf(raw.jawaban);
      const card = Object.assign({}, raw, { opsi, jawaban });

      allCards.push(card);
      cardsById.set(card.id, card);
      if (!cardsByDeck[card.deckId]) cardsByDeck[card.deckId] = [];
      cardsByDeck[card.deckId].push(card);
      starterCountByDeck[card.deckId] = (starterCountByDeck[card.deckId] || 0) + 1;
    });

    // 2. Lengkapi tepat hingga 1.000 kartu dari SoalMaster agar total library 1.000 kartu SNBT penuh!
    if (global.SoalMaster && Array.isArray(global.SoalMaster.ALL)) {
      DECK_ORDER.forEach((code) => {
        const subQs = global.SoalMaster.getBySubtes(code);
        const starterUsed = starterCountByDeck[code] || 0;
        // Ambil (subQs.length - starterUsed) soal sehingga total akhir per deck tetap sama (143 x 6 + 142 = 1.000)
        const needed = Math.max(0, subQs.length - starterUsed);
        for (let i = 0; i < needed; i++) {
          const fcCard = convertSoalToFlashcard(subQs[i], chapterMap);
          allCards.push(fcCard);
          cardsById.set(fcCard.id, fcCard);
          cardsByDeck[code].push(fcCard);
        }
      });
    }

    const SUBTESTS = (global.HudData && global.HudData.SUBTESTS) || {};
    decksMeta = DECK_ORDER.map((code) => {
      const s = SUBTESTS[code] || { code, name: code, color: '#DC2626', bg: '#FEE2E2', crimson: false, iconSvg: '' };
      const list = cardsByDeck[code] || [];
      const subMateriList = Array.from(new Set(list.map((c) => c.subMateri)));
      return {
        id: code,
        code: s.code,
        name: s.name,
        color: s.color,
        bg: s.bg,
        crimson: Boolean(s.crimson),
        iconSvg: s.iconSvg || '',
        tahap: DECK_TAHAP[code] || 'SNBT 2027',
        total: list.length,
        subMateris: subMateriList
      };
    });
  }

  // =========================================================================
  // STATISTIK & ANALISIS KEMAMPUAN (PERSISTEN VIA HudStorage)
  // =========================================================================
  function getTodayCount() {
    const fc = global.HudStorage.getFlashcardState();
    const todayKey = global.HudStorage.getLocalDateKey();
    return Number((fc.dailyCounts && fc.dailyCounts[todayKey]) || 0);
  }

  function incrementTodayCount() {
    const fc = global.HudStorage.getFlashcardState();
    const todayKey = global.HudStorage.getLocalDateKey();
    fc.dailyCounts = fc.dailyCounts || {};
    fc.dailyCounts[todayKey] = Number(fc.dailyCounts[todayKey] || 0) + 1;
    global.HudStorage.saveFlashcardState({ dailyCounts: fc.dailyCounts });
  }

  function computeAbilityAnalysis() {
    const fc = global.HudStorage.getFlashcardState();
    const stats = fc.cardStats || {};
    const answeredIds = Object.keys(stats).filter((id) => stats[id] && stats[id].attempts > 0);
    const totalAnswered = answeredIds.length;
    const latestCorrect = answeredIds.filter((id) => stats[id].lastCorrect === true).length;
    const latestAccuracy = totalAnswered > 0 ? Math.round((latestCorrect / totalAnswered) * 100) : 0;

    let totalAttempts = 0;
    let totalRight = 0;
    answeredIds.forEach((id) => {
      totalAttempts += Number(stats[id].attempts || 0);
      totalRight += Number(stats[id].correctCount || 0);
    });

    const ready = totalAnswered >= 10;
    let levelLabel = 'Belum Cukup Data';
    let summaryText = `Kerjakan minimal 10 kartu dulu agar Analisis Kemampuan muncul akurat (saat ini ${totalAnswered}/10 kartu).`;
    let badgeClass = 'st-idle';

    if (ready) {
      if (latestAccuracy >= 85) {
        levelLabel = `Siap UTBK • ${latestAccuracy}%`;
        summaryText = `Luar biasa! Dari ${totalAnswered} kartu terakhir yang kamu kerjakan, ${latestAccuracy}% dijawab benar. Pertahankan ritme hafalanmu!`;
        badgeClass = 'st-done';
      } else if (latestAccuracy >= 65) {
        levelLabel = `Mantap • ${latestAccuracy}%`;
        summaryText = `Fondasimu makin solid (${latestAccuracy}% benar pada jawaban terbaru). Fokuskan sesi berikutnya pada kartu yang masih sering salah.`;
        badgeClass = 'st-prog';
      } else if (latestAccuracy >= 45) {
        levelLabel = `Berkembang • ${latestAccuracy}%`;
        summaryText = `Kamu sedang membangun pemahaman (${latestAccuracy}% benar). Gunakan mode "Ulang yang Salah" agar konsep makin menempel!`;
        badgeClass = 'st-read';
      } else {
        levelLabel = `Perlu Penguatan • ${latestAccuracy}%`;
        summaryText = `Akurasi jawaban terbaru masih ${latestAccuracy}%. Santai saja—baca sisi belakang kartu baik-baik lalu klik "Belum yakin" supaya diulang lagi.`;
        badgeClass = 'st-wrong';
      }
    }

    return {
      ready,
      totalAnswered,
      totalAttempts,
      totalRight,
      latestCorrect,
      latestAccuracy,
      levelLabel,
      summaryText,
      badgeClass
    };
  }

  function getWrongCardsForScope(deckId, subFilter) {
    const fc = global.HudStorage.getFlashcardState();
    const reviewSet = new Set(fc.reviewIds || []);
    const stats = fc.cardStats || {};
    const pool = deckId === 'ALL' ? allCards : (cardsByDeck[deckId] || []);

    return pool.filter((c) => {
      if (subFilter && subFilter !== 'ALL' && c.subMateri !== subFilter) return false;
      const st = stats[c.id];
      const isMarkedReview = reviewSet.has(c.id);
      const lastWasWrong = Boolean(st && st.attempts > 0 && st.lastCorrect === false);
      return isMarkedReview || lastWasWrong;
    });
  }

  // =========================================================================
  // NAVIGASI 3 TAB UTAMA FLASHCARD: BERANDA | FLASHCARD | PROGRES
  // =========================================================================
  function switchSubTab(tabName) {
    activeSubTab = tabName || 'home';
    if (flipTimer) {
      clearTimeout(flipTimer);
      flipTimer = null;
    }

    document.querySelectorAll('.js-fc-subtab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.fctab === activeSubTab);
    });

    ['home', 'study', 'progress'].forEach((t) => {
      const pane = document.getElementById(`fc-pane-${t}`);
      if (pane) pane.classList.toggle('hidden', t !== activeSubTab);
    });

    if (activeSubTab === 'home') {
      sessionActive = false;
      renderHomeTab();
    } else if (activeSubTab === 'study') {
      if (sessionActive) {
        showStudyScreen('fc-session-stage');
      } else {
        renderDeckPrep();
        showStudyScreen('fc-deck-prep');
      }
    } else if (activeSubTab === 'progress') {
      sessionActive = false;
      renderProgressTab();
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function showStudyScreen(screenId) {
    ['fc-deck-prep', 'fc-session-stage', 'fc-session-complete'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', id !== screenId);
    });
  }

  // =========================================================================
  // TAB 1: BERANDA FLASHCARD
  // =========================================================================
  function renderHomeTab() {
    const fc = global.HudStorage.getFlashcardState();
    const masteredSet = new Set(fc.masteredIds || []);
    const streak = global.HudStorage.getFlashcardStreakDays();
    const analysis = computeAbilityAnalysis();
    const totalCards = allCards.length;

    const streakEl = document.getElementById('fc-home-streak');
    const masteredEl = document.getElementById('fc-home-mastered');
    const abilityEl = document.getElementById('fc-home-ability');
    const abilitySubEl = document.getElementById('fc-home-ability-sub');

    if (streakEl) streakEl.textContent = `${streak} Hari`;
    if (masteredEl) masteredEl.textContent = `${masteredSet.size}/${totalCards}`;
    if (abilityEl) abilityEl.textContent = analysis.ready ? analysis.levelLabel : `${analysis.totalAnswered}/10 Kartu`;
    if (abilitySubEl) abilitySubEl.textContent = analysis.ready ? 'Akurasi terbaru' : 'Minimal 10 kartu';

    // Update badge di Arena & Home Markas juga
    const arenaFcBadge = document.getElementById('arena-fc-badge');
    if (arenaFcBadge) arenaFcBadge.textContent = `${masteredSet.size}/${totalCards} Hafal`;
    const homeFcBadge = document.getElementById('home-fc-badge');
    if (homeFcBadge) homeFcBadge.textContent = `${masteredSet.size}/${totalCards} Hafal`;

    const deckListEl = document.getElementById('fc-home-deck-list');
    if (!deckListEl) return;

    deckListEl.innerHTML = decksMeta
      .map((deck) => {
        const list = cardsByDeck[deck.id] || [];
        const mCount = list.filter((c) => masteredSet.has(c.id)).length;
        const pct = deck.total > 0 ? Math.round((mCount / deck.total) * 100) : 0;
        const wrongCount = getWrongCardsForScope(deck.id, 'ALL').length;
        const wrongBadge = wrongCount > 0
          ? `<span class="chapter-status-pill st-wrong font-num">${wrongCount} perlu ulang</span>`
          : `<span class="chapter-status-pill ${mCount === deck.total && deck.total > 0 ? 'st-done' : 'st-idle'} font-num">${pct}%</span>`;

        return `
          <button type="button" class="bento-card fc-deck-card js-fc-open-deck" data-deck="${escapeHtml(deck.id)}">
            <div class="chapter-card-top">
              <div class="tag-row" style="display:flex;align-items:center;gap:8px;">
                <span class="subtest-emblem ${deck.crimson ? 'crimson-tint' : ''}" style="width:38px;height:38px;border-radius:13px;">${deck.iconSvg || escapeHtml(deck.code)}</span>
                <span class="subtes-icon-box chapter-sub-pill" style="background:${deck.bg};color:${deck.color};">${escapeHtml(deck.code)}</span>
                <span class="chapter-count-pill font-num">${escapeHtml(deck.tahap)}</span>
              </div>
              ${wrongBadge}
            </div>
            <div class="fc-deck-title">${escapeHtml(deck.name)}</div>
            <div class="fc-deck-meta-row">
              <span class="muted font-num">${mCount}/${deck.total} hafal</span>
              <span class="muted">${deck.subMateris.length} topik sub-materi &rsaquo;</span>
            </div>
            <div class="progress-track" style="height:8px;margin-top:8px;">
              <div class="progress-fill-grad" style="width:${pct}%"></div>
            </div>
          </button>
        `;
      })
      .join('');
  }

  // =========================================================================
  // TAB 2A: HALAMAN PERSIAPAN / DETAIL DECK
  // =========================================================================
  function renderDeckPrep() {
    const fc = global.HudStorage.getFlashcardState();
    const deck = decksMeta.find((d) => d.id === activeDeckId) || decksMeta[0];
    if (!deck) return;
    activeDeckId = deck.id;

    const list = cardsByDeck[deck.id] || [];
    const masteredSet = new Set(fc.masteredIds || []);
    const masteredInDeck = list.filter((c) => masteredSet.has(c.id)).length;

    const titleEl = document.getElementById('fc-prep-deck-title');
    const metaEl = document.getElementById('fc-prep-deck-meta');
    const codeBadge = document.getElementById('fc-prep-deck-code');
    if (titleEl) titleEl.textContent = deck.name;
    if (metaEl) metaEl.textContent = `${deck.tahap} • ${masteredInDeck}/${deck.total} kartu sudah hafal`;
    if (codeBadge) {
      codeBadge.textContent = deck.code;
      codeBadge.style.background = deck.bg;
      codeBadge.style.color = deck.color;
    }

    // Target Harian & Progress Bar Harian
    const dailyTarget = Number(fc.dailyTarget || 20);
    const doneToday = getTodayCount();
    const dailyPct = Math.min(100, Math.round((doneToday / Math.max(1, dailyTarget)) * 100));

    const targetInput = document.getElementById('fc-daily-target-input');
    const dailyText = document.getElementById('fc-daily-progress-text');
    const dailyBar = document.getElementById('fc-daily-progress-bar');
    if (targetInput) targetInput.value = String(dailyTarget);
    if (dailyText) dailyText.textContent = `Sudah dipelajari hari ini ${doneToday}/${dailyTarget} (${dailyPct}%)`;
    if (dailyBar) dailyBar.style.width = `${dailyPct}%`;

    // Filter Sub-Materi Chips
    if (activeSubMateriFilter !== 'ALL' && !deck.subMateris.includes(activeSubMateriFilter)) {
      activeSubMateriFilter = 'ALL';
    }
    const chipsWrap = document.getElementById('fc-submateri-chips');
    if (chipsWrap) {
      const chipItems = [{ key: 'ALL', label: `Semua (${list.length})` }].concat(
        deck.subMateris.map((sm) => {
          const cnt = list.filter((c) => c.subMateri === sm).length;
          return { key: sm, label: `${sm} (${cnt})` };
        })
      );
      chipsWrap.innerHTML = chipItems
        .map((c) => `
          <button type="button" class="pill js-fc-filter-chip ${activeSubMateriFilter === c.key ? 'active' : ''}" data-subm="${escapeHtml(c.key)}">
            ${escapeHtml(c.label)}
          </button>
        `)
        .join('');
    }

    // Update jumlah kartu pada tombol 4 Mode Belajar
    const filteredPool = activeSubMateriFilter === 'ALL'
      ? list
      : list.filter((c) => c.subMateri === activeSubMateriFilter);
    const wrongPool = getWrongCardsForScope(deck.id, activeSubMateriFilter);

    const learnSub = document.getElementById('fc-mode-learn-sub');
    if (learnSub) {
      learnSub.textContent = `Pelajari hingga ${Math.min(dailyTarget, filteredPool.length)} kartu sesuai filter topik aktif.`;
    }
    const wrongCountEl = document.getElementById('fc-mode-wrong-count');
    const wrongBtn = document.getElementById('btn-fc-mode-wrong');
    if (wrongCountEl) {
      wrongCountEl.textContent = wrongPool.length > 0
        ? `${wrongPool.length} kartu salah / belum yakin siap diulang`
        : 'Belum ada kartu salah atau belum yakin';
    }
    if (wrongBtn) {
      wrongBtn.classList.toggle('is-muted-card', wrongPool.length === 0);
    }
  }

  // =========================================================================
  // TAB 2B: SESI FLASHCARD 3D FLIP INTERAKTIF
  // =========================================================================
  function startSession(mode) {
    const fc = global.HudStorage.getFlashcardState();
    const dailyTarget = Number(fc.dailyTarget || 20);
    const masteredSet = new Set(fc.masteredIds || []);
    const deckCards = cardsByDeck[activeDeckId] || [];
    const filteredPool = activeSubMateriFilter === 'ALL'
      ? deckCards
      : deckCards.filter((c) => c.subMateri === activeSubMateriFilter);

    let selected = [];
    if (mode === 'learn') {
      sessionModeLabel = 'Mode Mulai Belajar';
      const unmastered = filteredPool.filter((c) => !masteredSet.has(c.id));
      const mastered = filteredPool.filter((c) => masteredSet.has(c.id));
      selected = unmastered.concat(mastered).slice(0, Math.min(dailyTarget, filteredPool.length));
    } else if (mode === 'quiz10') {
      sessionModeLabel = 'Kuis 10 Soal';
      selected = shuffle(filteredPool).slice(0, Math.min(10, filteredPool.length));
    } else if (mode === 'wrong') {
      sessionModeLabel = 'Ulang yang Salah';
      const wrongPool = getWrongCardsForScope(activeDeckId, activeSubMateriFilter);
      if (wrongPool.length === 0) {
        if (typeof global.showHudToast === 'function') {
          global.showHudToast('Belum ada kartu salah atau belum yakin pada filter ini!');
        }
        return;
      }
      selected = shuffle(wrongPool);
    } else if (mode === 'mix') {
      sessionModeLabel = 'Mode Campuran Semua Materi';
      const unmasteredAll = shuffle(allCards.filter((c) => !masteredSet.has(c.id)));
      const masteredAll = shuffle(allCards.filter((c) => masteredSet.has(c.id)));
      selected = unmasteredAll.concat(masteredAll).slice(0, Math.min(dailyTarget, allCards.length));
    }

    if (selected.length === 0) {
      if (typeof global.showHudToast === 'function') {
        global.showHudToast('Tidak ada kartu tersedia pada filter ini.');
      }
      return;
    }

    sessionMode = mode;
    sessionCards = selected;
    sessionIdx = 0;
    sessionLog = selected.map((c) => ({
      cardId: c.id,
      chosenIdx: null,
      isCorrect: null,
      flipped: false,
      decision: null // 'mastered' | 'unsure'
    }));
    sessionActive = true;
    isFlipping = false;

    showStudyScreen('fc-session-stage');
    renderActiveCard();
  }

  function renderActiveCard() {
    if (flipTimer) {
      clearTimeout(flipTimer);
      flipTimer = null;
    }
    isFlipping = false;

    const card = sessionCards[sessionIdx];
    const logItem = sessionLog[sessionIdx];
    if (!card || !logItem) {
      finishSession();
      return;
    }

    const fc = global.HudStorage.getFlashcardState();
    const dailyTarget = Number(fc.dailyTarget || 20);
    const doneToday = getTodayCount();

    document.getElementById('fc-session-mode-pill').textContent = sessionModeLabel;
    document.getElementById('fc-session-counter').textContent = `Kartu ${sessionIdx + 1} / ${sessionCards.length}`;
    const pct = ((sessionIdx) / Math.max(1, sessionCards.length)) * 100;
    document.getElementById('fc-session-bar').style.width = `${pct.toFixed(1)}%`;

    // Sisi Depan
    document.getElementById('fc-front-subtag').textContent = `${card.deckId} • ${card.subMateri}`;
    document.getElementById('fc-front-daily-ind').textContent = `Hari ini: ${Math.min(doneToday + (logItem.chosenIdx === null ? 1 : 0), dailyTarget)}/${dailyTarget}`;
    document.getElementById('fc-front-question').innerHTML = escapeHtml(card.pertanyaan).replace(/\n/g, '<br>');

    const optsWrap = document.getElementById('fc-front-options');
    const ic = global.HudIcons || {};
    optsWrap.innerHTML = '';
    card.opsi.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fc-opt-btn';
      let medContent = LETTERS_3[idx];
      if (logItem.chosenIdx !== null) {
        btn.disabled = true;
        if (idx === card.jawaban) {
          btn.classList.add('is-correct');
          if (ic.check) medContent = ic.check;
        } else if (idx === logItem.chosenIdx && !logItem.isCorrect) {
          btn.classList.add('is-wrong');
          if (ic.cross) medContent = ic.cross;
        }
      }
      btn.innerHTML = `<span class="opt-letter">${medContent}</span><span class="opt-text-body">${escapeHtml(optText)}</span>`;
      btn.addEventListener('click', () => handleOptionSelect(idx));
      optsWrap.appendChild(btn);
    });

    // Sisi Belakang
    populateBackFace(card, logItem);

    // State 3D Flip & Tombol Aksi
    const cardInner = document.getElementById('fc-card-inner');
    const postActions = document.getElementById('fc-post-flip-actions');
    const prevBtn = document.getElementById('btn-fc-prev');
    const peekBackBtn = document.getElementById('btn-fc-peek-back');
    if (cardInner) {
      cardInner.classList.toggle('is-flipped', Boolean(logItem.flipped));
    }
    if (postActions) {
      postActions.classList.toggle('hidden', !logItem.flipped);
    }
    if (peekBackBtn) {
      peekBackBtn.classList.toggle('hidden', !logItem.flipped);
    }
    if (prevBtn) {
      prevBtn.disabled = sessionIdx === 0;
    }

    // Suntik konteks ke Floating AI Bubble jika user mau bertanya tentang kartu ini!
    if (global.HudBelajarDrill && typeof global.HudBelajarDrill.setStudyContext === 'function') {
      const opsiLines = card.opsi.map((o, i) => `${LETTERS_3[i]}. ${o}`).join('\n');
      global.HudBelajarDrill.setStudyContext({
        active: true,
        type: 'soal',
        sourceLabel: 'Flashcard 3D SNBT',
        badgeLabel: `Flashcard ${card.deckId} • ${card.subMateri}`,
        subtes: card.deckId,
        bab: card.subMateri,
        questionId: card.id,
        pertanyaan: card.pertanyaan,
        opsiText: opsiLines,
        tipText: card.contohPenggunaan,
        solutionText: `Kunci: ${LETTERS_3[card.jawaban]} (${card.opsi[card.jawaban]}).\n${card.pembahasan}`,
        answered: logItem.chosenIdx !== null
      });
    }
  }

  function populateBackFace(card, logItem) {
    const verdictEl = document.getElementById('fc-back-verdict');
    const answerEl = document.getElementById('fc-back-answer');
    const expEl = document.getElementById('fc-back-exp');
    const exampleEl = document.getElementById('fc-back-example');

    if (verdictEl) {
      if (logItem.chosenIdx === null) {
        verdictEl.className = 'instant-verdict is-correct';
        verdictEl.textContent = 'Jawaban & Pembahasan';
      } else if (logItem.isCorrect) {
        verdictEl.className = 'instant-verdict is-correct';
        verdictEl.textContent = `Benar! Pilihanmu (${LETTERS_3[logItem.chosenIdx]}) tepat.`;
      } else {
        verdictEl.className = 'instant-verdict is-wrong';
        verdictEl.textContent = `Belum Tepat — Kamu memilih ${LETTERS_3[logItem.chosenIdx]}, seharusnya ${LETTERS_3[card.jawaban]}.`;
      }
    }

    if (answerEl) {
      answerEl.innerHTML = `<strong>${LETTERS_3[card.jawaban]}.</strong> ${escapeHtml(card.opsi[card.jawaban])}`;
    }
    if (expEl) {
      expEl.innerHTML = escapeHtml(card.pembahasan).replace(/\n/g, '<br>');
    }
    if (exampleEl) {
      exampleEl.innerHTML = escapeHtml(card.contohPenggunaan).replace(/\n/g, '<br>');
    }
  }

  function handleOptionSelect(chosenIdx) {
    const card = sessionCards[sessionIdx];
    const logItem = sessionLog[sessionIdx];
    if (!card || !logItem || isFlipping || logItem.chosenIdx !== null) return;

    isFlipping = true;
    const isCorrect = chosenIdx === card.jawaban;
    logItem.chosenIdx = chosenIdx;
    logItem.isCorrect = isCorrect;

    // 1. Highlight singkat pada pilihan user (+ kunci) sebelum 3D flip
    const ic = global.HudIcons || {};
    const optBtns = document.querySelectorAll('#fc-front-options .fc-opt-btn');
    optBtns.forEach((btn, idx) => {
      btn.disabled = true;
      const med = btn.querySelector ? btn.querySelector('.opt-letter') : null;
      if (idx === chosenIdx) {
        btn.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
        if (med && (isCorrect ? ic.check : ic.cross)) med.innerHTML = isCorrect ? ic.check : ic.cross;
      } else if (idx === card.jawaban && !isCorrect) {
        btn.classList.add('is-correct');
        if (med && ic.check) med.innerHTML = ic.check;
      }
    });

    // 2. Catat statistik jawaban ke localStorage (persisten!)
    const fc = global.HudStorage.getFlashcardState();
    const stats = fc.cardStats || {};
    const prev = stats[card.id] || { attempts: 0, correctCount: 0, wrongCount: 0, lastCorrect: null, lastTs: 0 };
    prev.attempts += 1;
    if (isCorrect) prev.correctCount += 1;
    else prev.wrongCount += 1;
    prev.lastCorrect = isCorrect;
    prev.lastTs = Date.now();
    stats[card.id] = prev;

    // Jika salah, otomatis masukkan ke reviewIds agar terdeteksi di "Ulang yang Salah"
    const reviewSet = new Set(fc.reviewIds || []);
    if (!isCorrect) reviewSet.add(card.id);

    global.HudStorage.saveFlashcardState({
      cardStats: stats,
      reviewIds: Array.from(reviewSet)
    });
    incrementTodayCount();

    populateBackFace(card, logItem);

    // 3. Animasi Flip 3D Horizontal 180 derajat setelah highlight singkat (380ms)
    flipTimer = setTimeout(() => {
      flipTimer = null;
      logItem.flipped = true;
      isFlipping = false;
      const cardInner = document.getElementById('fc-card-inner');
      const postActions = document.getElementById('fc-post-flip-actions');
      const peekBackBtn = document.getElementById('btn-fc-peek-back');
      if (cardInner) cardInner.classList.add('is-flipped');
      if (postActions) postActions.classList.remove('hidden');
      if (peekBackBtn) peekBackBtn.classList.remove('hidden');

      if (global.HudBelajarDrill && typeof global.HudBelajarDrill.setStudyContext === 'function') {
        const ctx = global.HudStudyContext || {};
        global.HudBelajarDrill.setStudyContext(Object.assign({}, ctx, { answered: true }));
      }
    }, 380);
  }

  function applyCardDecision(decisionType) {
    const card = sessionCards[sessionIdx];
    const logItem = sessionLog[sessionIdx];
    if (!card || !logItem || isFlipping) return;

    const fc = global.HudStorage.getFlashcardState();
    const masteredSet = new Set(fc.masteredIds || []);
    const reviewSet = new Set(fc.reviewIds || []);

    if (decisionType === 'mastered') {
      masteredSet.add(card.id);
      reviewSet.delete(card.id);
      logItem.decision = 'mastered';
    } else {
      masteredSet.delete(card.id);
      reviewSet.add(card.id);
      logItem.decision = 'unsure';
    }

    global.HudStorage.saveFlashcardState({
      masteredIds: Array.from(masteredSet),
      reviewIds: Array.from(reviewSet)
    });

    // Lanjut ke kartu berikutnya
    if (sessionIdx < sessionCards.length - 1) {
      sessionIdx += 1;
      renderActiveCard();
    } else {
      finishSession();
    }
  }

  function finishSession() {
    sessionActive = false;
    const total = sessionLog.length;
    const answered = sessionLog.filter((x) => x.chosenIdx !== null);
    const correct = answered.filter((x) => x.isCorrect).length;
    const masteredNow = sessionLog.filter((x) => x.decision === 'mastered').length;
    const unsureNow = sessionLog.filter((x) => x.decision === 'unsure').length;
    const acc = answered.length > 0 ? Math.round((correct / answered.length) * 100) : 0;

    document.getElementById('fc-done-score').textContent = `${correct}/${answered.length || total} (${acc}%)`;
    document.getElementById('fc-done-meta').textContent = `${masteredNow} ditandai Hafal • ${unsureNow} ditandai Belum Yakin • Progres tersimpan otomatis.`;

    // Sinkronkan juga ke log harian aplikasi jika ada kartu terjawab
    if (answered.length > 0) {
      global.HudStorage.logStudyMinutes(Math.max(1, Math.round(answered.length * 0.5)), 'light', false);
      if (typeof onDashboardSync === 'function') onDashboardSync();
    }

    showStudyScreen('fc-session-complete');
    renderHomeTab();
  }

  // =========================================================================
  // TAB 3: HALAMAN PROGRES & STATISTIK + MANAJEMEN DATA LOKAL
  // =========================================================================
  function renderProgressTab() {
    const fc = global.HudStorage.getFlashcardState();
    const masteredSet = new Set(fc.masteredIds || []);
    const streak = global.HudStorage.getFlashcardStreakDays();
    const analysis = computeAbilityAnalysis();

    // 1. Analisis Kemampuan
    const abBadge = document.getElementById('fc-prog-ability-badge');
    const abDesc = document.getElementById('fc-prog-ability-desc');
    const abBarWrap = document.getElementById('fc-prog-ability-bar-wrap');
    const abBarFill = document.getElementById('fc-prog-ability-bar');

    if (abBadge) {
      abBadge.textContent = analysis.levelLabel;
      abBadge.className = `chapter-status-pill ${analysis.badgeClass} font-num`;
    }
    if (abDesc) abDesc.textContent = analysis.summaryText;
    if (abBarWrap && abBarFill) {
      const pctBar = analysis.ready ? analysis.latestAccuracy : Math.min(100, Math.round((analysis.totalAnswered / 10) * 100));
      abBarFill.style.width = `${pctBar}%`;
    }

    // 2. Ringkasan 3 KPI
    const overallPct = analysis.totalAttempts > 0
      ? Math.round((analysis.totalRight / analysis.totalAttempts) * 100)
      : 0;
    document.getElementById('fc-stat-answered').textContent = `${analysis.totalAnswered} kartu`;
    document.getElementById('fc-stat-accuracy').textContent = `${overallPct}%`;
    document.getElementById('fc-stat-streak').textContent = `${streak} Hari`;

    // 3. Progres Hafal per Deck
    const deckProgEl = document.getElementById('fc-prog-deck-list');
    if (deckProgEl) {
      deckProgEl.innerHTML = decksMeta
        .map((deck) => {
          const list = cardsByDeck[deck.id] || [];
          const mCount = list.filter((c) => masteredSet.has(c.id)).length;
          const pct = deck.total > 0 ? Math.round((mCount / deck.total) * 100) : 0;
          return `
            <div class="fc-prog-deck-row">
              <div class="fc-prog-deck-head">
                <span><strong>${escapeHtml(deck.code)}</strong> — ${escapeHtml(deck.name)}</span>
                <span class="font-num muted">${mCount}/${deck.total} (${pct}%)</span>
              </div>
              <div class="progress-track" style="height:8px;">
                <div class="progress-fill-grad" style="width:${pct}%"></div>
              </div>
            </div>
          `;
        })
        .join('');
    }

    // 4. Kartu Paling Sering Salah
    const wrongListEl = document.getElementById('fc-most-wrong-list');
    if (wrongListEl) {
      const stats = fc.cardStats || {};
      const frequentWrong = Object.keys(stats)
        .filter((id) => stats[id] && Number(stats[id].wrongCount || 0) > 0 && cardsById.has(id))
        .map((id) => ({ card: cardsById.get(id), stat: stats[id] }))
        .sort((a, b) => (b.stat.wrongCount - a.stat.wrongCount) || (b.stat.lastTs - a.stat.lastTs))
        .slice(0, 10);

      if (frequentWrong.length === 0) {
        wrongListEl.innerHTML = '<div class="muted">Belum ada catatan kartu salah. Mulai sesi Flashcard untuk melihat bahan evaluasi di sini!</div>';
      } else {
        wrongListEl.innerHTML = frequentWrong
          .map(({ card, stat }) => {
            const shortQ = card.pertanyaan.length > 125 ? card.pertanyaan.slice(0, 122).trim() + '...' : card.pertanyaan;
            return `
              <div class="fc-wrong-item">
                <div class="chapter-card-top" style="margin-bottom:4px;">
                  <span class="tag-pill subtes">${escapeHtml(card.deckId)} • ${escapeHtml(card.subMateri)}</span>
                  <span class="chapter-status-pill st-wrong font-num">Salah ${stat.wrongCount}x</span>
                </div>
                <div class="fc-wrong-q">${escapeHtml(shortQ)}</div>
                <div class="fc-wrong-ans">Kunci: <strong>${LETTERS_3[card.jawaban]}. ${escapeHtml(card.opsi[card.jawaban])}</strong></div>
              </div>
            `;
          })
          .join('');
      }
    }
  }

  // =========================================================================
  // MODAL MANAJEMEN DATA LOKAL (GANTI NAMA / KELUAR & RESET PROGRES)
  // =========================================================================
  function openManageModal(mode) {
    const modal = document.getElementById('fc-manage-modal');
    const renamePane = document.getElementById('fc-modal-rename-pane');
    const resetPane = document.getElementById('fc-modal-reset-pane');
    const titleEl = document.getElementById('fc-manage-modal-title');
    if (!modal) return;

    if (mode === 'rename') {
      if (titleEl) titleEl.textContent = 'GANTI NAMA / KELUAR PROFIL';
      if (renamePane) renamePane.classList.remove('hidden');
      if (resetPane) resetPane.classList.add('hidden');
      const p = global.HudStorage.getProfile() || {};
      const inp = document.getElementById('fc-rename-input');
      if (inp) inp.value = p.name || '';
    } else {
      if (titleEl) titleEl.textContent = 'KONFIRMASI RESET PROGRES FLASHCARD';
      if (renamePane) renamePane.classList.add('hidden');
      if (resetPane) resetPane.classList.remove('hidden');
    }

    modal.classList.remove('hidden');
  }

  function closeManageModal() {
    const modal = document.getElementById('fc-manage-modal');
    if (modal) modal.classList.add('hidden');
  }

  // =========================================================================
  // INISIALISASI EVENT LISTENER
  // =========================================================================
  function init(refreshDashboardCb, switchViewCb) {
    onDashboardSync = refreshDashboardCb;
    switchViewFn = switchViewCb;

    buildFlashcardLibrary();
    const fc = global.HudStorage.getFlashcardState();
    activeDeckId = fc.lastDeckId || 'PU';

    // Navigasi 3 tab utama Flashcard (Beranda | Flashcard | Progres)
    document.querySelectorAll('.js-fc-subtab').forEach((btn) => {
      btn.addEventListener('click', () => switchSubTab(btn.dataset.fctab || 'home'));
    });

    // Klik Deck dari Beranda -> Buka Halaman Persiapan Deck
    const deckListEl = document.getElementById('fc-home-deck-list');
    if (deckListEl) {
      deckListEl.addEventListener('click', (e) => {
        const card = e.target.closest('.js-fc-open-deck');
        if (!card) return;
        activeDeckId = card.dataset.deck || 'PU';
        activeSubMateriFilter = 'ALL';
        sessionActive = false;
        global.HudStorage.saveFlashcardState({ lastDeckId: activeDeckId });
        switchSubTab('study');
      });
    }

    // Klik kartu Analisis Kemampuan di Beranda -> Loncat ke tab Progres
    const homeAbCard = document.getElementById('btn-fc-home-to-prog');
    if (homeAbCard) {
      homeAbCard.addEventListener('click', () => switchSubTab('progress'));
    }

    // Tombol kembali ke daftar semua deck
    const backDecksBtn = document.getElementById('btn-fc-back-decks');
    if (backDecksBtn) {
      backDecksBtn.addEventListener('click', () => switchSubTab('home'));
    }

    // Ubah Target Harian (input, +/-, preset)
    function updateDailyTargetVal(nextVal) {
      const clamped = Math.max(5, Math.min(200, Math.round(Number(nextVal) || 20)));
      global.HudStorage.saveFlashcardState({ dailyTarget: clamped });
      renderDeckPrep();
    }

    const targetInp = document.getElementById('fc-daily-target-input');
    if (targetInp) {
      targetInp.addEventListener('change', () => updateDailyTargetVal(targetInp.value));
    }
    const targetMinus = document.getElementById('btn-fc-target-minus');
    const targetPlus = document.getElementById('btn-fc-target-plus');
    if (targetMinus) {
      targetMinus.addEventListener('click', () => {
        const cur = Number(global.HudStorage.getFlashcardState().dailyTarget || 20);
        updateDailyTargetVal(cur - 5);
      });
    }
    if (targetPlus) {
      targetPlus.addEventListener('click', () => {
        const cur = Number(global.HudStorage.getFlashcardState().dailyTarget || 20);
        updateDailyTargetVal(cur + 5);
      });
    }
    document.querySelectorAll('.js-fc-target-preset').forEach((btn) => {
      btn.addEventListener('click', () => updateDailyTargetVal(btn.dataset.val));
    });

    // Filter Sub-Materi Chips
    const chipsWrap = document.getElementById('fc-submateri-chips');
    if (chipsWrap) {
      chipsWrap.addEventListener('click', (e) => {
        const chip = e.target.closest('.js-fc-filter-chip');
        if (!chip) return;
        activeSubMateriFilter = chip.dataset.subm || 'ALL';
        renderDeckPrep();
      });
    }

    // 4 Mode Belajar
    const btnLearn = document.getElementById('btn-fc-mode-learn');
    const btnQuiz10 = document.getElementById('btn-fc-mode-quiz10');
    const btnWrong = document.getElementById('btn-fc-mode-wrong');
    const btnMix = document.getElementById('btn-fc-mode-mix');
    if (btnLearn) btnLearn.addEventListener('click', () => startSession('learn'));
    if (btnQuiz10) btnQuiz10.addEventListener('click', () => startSession('quiz10'));
    if (btnWrong) btnWrong.addEventListener('click', () => startSession('wrong'));
    if (btnMix) btnMix.addEventListener('click', () => startSession('mix'));

    // Kontrol Sesi 3D Flip
    const exitSessBtn = document.getElementById('btn-fc-exit-session');
    if (exitSessBtn) {
      exitSessBtn.addEventListener('click', () => {
        sessionActive = false;
        renderDeckPrep();
        showStudyScreen('fc-deck-prep');
      });
    }

    const peekFrontBtn = document.getElementById('btn-fc-peek-front');
    if (peekFrontBtn) {
      peekFrontBtn.addEventListener('click', () => {
        const inner = document.getElementById('fc-card-inner');
        if (inner) inner.classList.remove('is-flipped');
      });
    }

    const peekBackBtn = document.getElementById('btn-fc-peek-back');
    if (peekBackBtn) {
      peekBackBtn.addEventListener('click', () => {
        const inner = document.getElementById('fc-card-inner');
        if (inner) inner.classList.add('is-flipped');
      });
    }

    const prevBtn = document.getElementById('btn-fc-prev');
    const unsureBtn = document.getElementById('btn-fc-unsure');
    const masteredBtn = document.getElementById('btn-fc-mastered');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (sessionIdx > 0 && !isFlipping) {
          sessionIdx -= 1;
          renderActiveCard();
        }
      });
    }
    if (unsureBtn) unsureBtn.addEventListener('click', () => applyCardDecision('unsure'));
    if (masteredBtn) masteredBtn.addEventListener('click', () => applyCardDecision('mastered'));

    // Tombol Layar Selesai Sesi
    const doneAgainBtn = document.getElementById('btn-fc-done-again');
    const donePrepBtn = document.getElementById('btn-fc-done-prep');
    const doneProgBtn = document.getElementById('btn-fc-done-prog');
    if (doneAgainBtn) doneAgainBtn.addEventListener('click', () => startSession(sessionMode));
    if (donePrepBtn) {
      donePrepBtn.addEventListener('click', () => {
        renderDeckPrep();
        showStudyScreen('fc-deck-prep');
      });
    }
    if (doneProgBtn) doneProgBtn.addEventListener('click', () => switchSubTab('progress'));

    // Tombol Manajemen Data Lokal di Progres
    const openRenameBtn = document.getElementById('btn-fc-rename-logout');
    const openResetBtn = document.getElementById('btn-fc-reset-progress');
    const closeModalBtn = document.getElementById('btn-fc-modal-close');
    const cancelResetBtn = document.getElementById('btn-fc-cancel-reset');
    const confirmResetBtn = document.getElementById('btn-fc-confirm-reset');
    const renameForm = document.getElementById('form-fc-rename');
    const logoutBtn = document.getElementById('btn-fc-logout-profile');

    if (openRenameBtn) openRenameBtn.addEventListener('click', () => openManageModal('rename'));
    if (openResetBtn) openResetBtn.addEventListener('click', () => openManageModal('reset'));
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeManageModal);
    if (cancelResetBtn) cancelResetBtn.addEventListener('click', closeManageModal);

    if (confirmResetBtn) {
      confirmResetBtn.addEventListener('click', () => {
        global.HudStorage.resetFlashcardProgress();
        sessionActive = false;
        closeManageModal();
        renderHomeTab();
        renderDeckPrep();
        renderProgressTab();
        if (typeof global.showHudToast === 'function') {
          global.showHudToast('Progres Flashcard berhasil direset.');
        }
      });
    }

    if (renameForm) {
      renameForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = document.getElementById('fc-rename-input');
        const nextName = inp ? inp.value.trim() : '';
        if (!nextName) return;
        global.HudStorage.saveProfile({ name: nextName, completed: true });
        if (typeof onDashboardSync === 'function') onDashboardSync();
        closeManageModal();
        if (typeof global.showHudToast === 'function') {
          global.showHudToast(`Nama profil diperbarui menjadi "${nextName}"!`);
        }
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        global.HudStorage.saveProfile({ completed: false, name: '' });
        closeManageModal();
        const onbModal = document.getElementById('onboarding-modal');
        if (onbModal) onbModal.classList.remove('hidden');
        if (typeof global.showHudToast === 'function') {
          global.showHudToast('Silakan masukkan nama & profil pengguna baru.');
        }
      });
    }

    const modalBackdrop = document.getElementById('fc-manage-modal');
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', (e) => {
        if (e.target === modalBackdrop) closeManageModal();
      });
    }

    renderHomeTab();
  }

  function onEnter() {
    if (!sessionActive) {
      if (activeSubTab === 'home') renderHomeTab();
      else if (activeSubTab === 'study') renderDeckPrep();
      else if (activeSubTab === 'progress') renderProgressTab();
    }
  }

  global.HudFlashcard = {
    init,
    onEnter,
    switchSubTab,
    getLibrarySize: () => allCards.length,
    getDecksMeta: () => decksMeta.slice()
  };
})(window);
