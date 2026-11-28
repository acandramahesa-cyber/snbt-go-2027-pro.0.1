/* ==========================================================================
   js/soal_master.js — Penggabung 1.000 Soal SNBT + Kurikulum Lengkap Pemula
   - Menggabungkan tepat 1.000 soal unik lintas 7 Subtes UTBK-SNBT.
   - Menyediakan MATERI_KURIKULUM (30 Sub-Materi lengkap & terstruktur khusus
     pemula: Tahap 1 Pondasi Logika & Bahasa -> Tahap 2 Pondasi Hitungan ->
     Tahap 3 Aplikasi & Bacaan Kompleks).
   - Sinkron otomatis dengan global.HudData.QUIZ_BANK dan Latsol per Bab.
   ========================================================================== */

(function (global) {
  'use strict';

  // Urutan belajar strategis untuk pemula (Tahap 1 -> Tahap 2 -> Tahap 3)
  const LEARNING_ORDER = ['PU', 'PBM', 'PPU', 'PK', 'LBI', 'LBE', 'PM'];
  const SUBTES_LIST = ['PU', 'PPU', 'PBM', 'PK', 'LBI', 'LBE', 'PM'];

  const MATERI_KURIKULUM = {
    // =======================================================================
    // TAHAP 1 (PONDASI LOGIKA & BAHASA): PU -> PBM -> PPU
    // =======================================================================
    PU: [
      {
        id: 'pu-1',
        tahap: 'Tahap 1 • Materi 1',
        tahapDesc: 'Tahap 1: Pondasi Logika & Bahasa',
        bab: 'Penalaran Induktif (Generalisasi, Analogi, & Sebab-Akibat)',
        ringkasan: 'Mulai dari sini! Belajar menarik kesimpulan wajar dari fakta sehari-hari, melihat kemiripan pola (analogi), serta membedah hubungan sebab-akibat tanpa terjebak asumsi.',
        konsep: [
          'Penalaran Induktif itu artinya kita berangkat dari contoh-contoh khusus atau kejadian nyata di lapangan, lalu menarik kesimpulan umum yang PALING MUNGKIN benar (bukan mutlak 100%).',
          'Generalisasi: Menarik kesimpulan dari sejumlah data sampel. Ingat aturan emas pemula: karena datanya terbatas, kesimpulan yang baik memakai kata terukur seperti "cenderung", "sebagian besar", atau "berpotensi"—hindari kata ekstrem seperti "pasti semua", "selalu", atau "satu-satunya".',
          'Analogi: Mencari kesamaan pola fungsi atau hubungan antar-dua hal, bukan sekadar mirip wujudnya. Misalnya "Jantung bagi tubuh" sepola dengan "Mesin bagi mobil" karena sama-sama penggerak utama.',
          'Sebab-Akibat (Kausalitas): Hati-hati jebakan dua kejadian yang kebetulan muncul barengan! Untuk MEMPERKUAT klaim "A menyebabkan B", cari bukti yang menjelaskan proses langsung A memicu B. Untuk MEMPERLEMAH klaim, cari "faktor ketiga" (penyebab lain) yang terjadi di waktu bersamaan.'
        ],
        rumusSakti: '• Cari MEMPERKUAT → pilih opsi yang membuktikan mekanisme langsung X memicu Y.\n• Cari MEMPERLEMAH → pilih opsi yang memunculkan "penyebab lain/faktor ketiga" di saat bersamaan.\n• Filter Anti-Jebakan Induktif → coret opsi yang memakai kata mutlak ("pasti 100%", "satu-satunya", "mustahil")!',
        contoh: {
          soal: 'Setelah taman kota dibuka di Kecamatan Maju, kunjungan warga ke klinik pernapasan turun 20%. Peneliti mengklaim pepohonan taman berhasil menyaring polusi udara. Fakta baru manakah yang PALING MEMPERLEMAH klaim peneliti?',
          langkah: '1) Identifikasi klaim sebab-akibat: Taman kota dibuka (Sebab) → Pasien gangguan napas turun 20% (Akibat).\n2) Untuk memperlemah, kita cari faktor lain yang terjadi bersamaan.\n3) Jawaban tepat: "Tepat saat taman kota dibuka, pabrik batu bara terbesar di dekat Kecamatan Maju resmi berhenti beroperasi." Artinya, pasien turun bisa jadi karena pabrik tutup, bukan semata karena taman!'
        }
      },
      {
        id: 'pu-2',
        tahap: 'Tahap 1 • Materi 2',
        tahapDesc: 'Tahap 1: Pondasi Logika & Bahasa',
        bab: 'Penalaran Deduktif (Silogisme, Logika Matematika, & Simpulan)',
        ringkasan: 'Menguasai aturan main kalimat "Jika-Maka", penarikan kesimpulan pasti (silogisme), kalimat setara, serta aturan kata "Semua" dan "Sebagian".',
        konsep: [
          'Berbeda dari induktif yang berupa kemungkinan, Penalaran Deduktif itu 100% PASTI selama kamu patuh pada rumus logikanya. Anggap kalimat "Jika P, maka Q" (P → Q) sebagai janji searah: kalau P terjadi, Q wajib ikut terjadi.',
          'Tiga Jurus Utama Silogisme:\n1) Modus Ponens: Diketahui "Jika P maka Q" dan fakta "P terjadi", kesimpulannya pasti "Q terjadi".\n2) Modus Tollens: Diketahui "Jika P maka Q", ternyata fakta "Q TIDAK terjadi (~Q)", kesimpulannya pasti "P juga TIDAK terjadi (~P)".\n3) Silogisme Berantai: "Jika P maka Q" lanjut "Jika Q maka R", jembatan Q lebur sehingga hasilnya "Jika P maka R".',
          'Kalimat Setara (Ekuivalensi) & Ingkaran (Negasi): Kalimat "Jika P maka Q" punya kembaran identik bernama Kontraposisi ("Jika ~Q maka ~P") dan bentuk ATAU ("~P atau Q"). Sedangkan untuk membantah/mengingkari janji "Jika P maka Q", kondisinya adalah "P sudah terjadi, TETAPI Q tidak terjadi".',
          'Aturan Kuantor (Semua vs Sebagian): Kalau ada kata "Semua A adalah B" bertemu "Sebagian C adalah A", kesimpulannya WAJIB pakai "Sebagian" ("Sebagian C adalah B"). Kata "Sebagian" punya arti minimal satu, jadi dilarang disimpulkan menjadi "Semua"!'
        ],
        rumusSakti: '• Ponens: (P → Q) + P  ⟹  Q\n• Tollens: (P → Q) + ~Q  ⟹  ~P  (JANGAN terbalik menebak ~P → ~Q!)\n• Ekuivalen (Setara): (P → Q) ≡ (~Q → ~P) ≡ (~P atau Q)\n• Ingkaran (Bantahan): ~(P → Q) ≡ P dan ~Q ("Sudah P, tetapi tidak Q")',
        contoh: {
          soal: 'Premis 1: Jika Raka rutin latihan soal setiap pagi, maka ia hafal pola jebakan UTBK.\nPremis 2: Jika ia hafal pola jebakan UTBK, maka skor tryout-nya naik.\nFakta: Skor tryout Raka bulan ini TIDAK naik. Apa kesimpulan yang sah?',
          langkah: '1) Gabungkan Premis 1 & 2 (Silogisme): Rutin latihan pagi (P) → Skor tryout naik (R).\n2) Fakta menunjukkan ~R (skor tidak naik).\n3) Pakai Modus Tollens (~R → ~P): "Raka tidak rutin latihan soal setiap pagi."'
        }
      },
      {
        id: 'pu-3',
        tahap: 'Tahap 1 • Materi 3',
        tahapDesc: 'Tahap 1: Pondasi Logika & Bahasa',
        bab: 'Penalaran Kuantitatif (Deret, Persentase, Perbandingan, & Baca Grafik)',
        ringkasan: 'Pemanasan logika angka yang ramah pemula: menebak pola barisan angka, hitung persentase sederhana, perbandingan, dan membaca grafik secara cepat.',
        konsep: [
          'Tenang, Penalaran Kuantitatif di PU tidak menuntut rumus matematika SMA yang rumit! Fokusnya murni kejelian melihat pola keteraturan angka dan perbandingan logis.',
          'Trik Pola Deret Bilangan: Pertama, cek selisih berurutan di sebelahnya (+3, +5, +7, dst.). Kalau angkanya naik-turun zig-zag tidak beraturan (misal: 4, 50, 8, 45, 12, 40, ...), langsung pisahkan jadi 2 jalur loncat satu suku: jalur suku ganjil (ke-1, ke-3, ke-5) dan jalur suku genap (ke-2, ke-4, ke-6).',
          'Persentase & Perbandingan Cepat: Hafalkan pecahan kembarannya agar tidak perlu perkalian bersusun panjang—misalnya 25% = 1/4, 20% = 1/5, 50% = 1/2, dan 75% = 3/4. Pada perbandingan senilai (makin banyak barang → makin mahal), kalikan silang lurus; pada berbalik nilai (makin banyak pekerja → waktu makin singkat), kalikan sejajar.',
          'Cara Membaca Grafik/Tabel Tanpa Terjebak: Selalu cek 3 hal lebih dulu sebelum menghitung: (1) Judul & satuan angka (apakah dalam ribuan, jutaan, atau persen?), (2) Sumbu mendatar/periode tahun, dan (3) Pertanyaan meminta selisih angka biasa atau persentase kenaikan.'
        ],
        rumusSakti: '• Deret Zig-Zag → Loncat 1 angka (U₁→U₃→U₅→U₇)!\n• % Kenaikan = ((Nilai Baru − Nilai Lama) / Nilai Lama) × 100%\n• Pecahan Kilat: 12,5% = 1/8  |  20% = 1/5  |  25% = 1/4  |  33,3% = 1/3',
        contoh: {
          soal: 'Tentukan bilangan selanjutnya dari deret: 6, 42, 11, 38, 16, 34, ...',
          langkah: '1) Karena angkanya naik-turun tajam, gunakan jurus loncat 1 suku!\n2) Jalur suku ganjil (ke-1, ke-3, ke-5, ke-7): 6 → 11 → 16 → selalu bertambah +5.\n3) Karena yang dicari adalah suku ke-7 (jalur ganjil), maka jawabannya: 16 + 5 = 21.'
        }
      }
    ],

    PBM: [
      {
        id: 'pbm-1',
        tahap: 'Tahap 1 • Materi 4',
        tahapDesc: 'Tahap 1: Pondasi Logika & Bahasa',
        bab: 'EYD V (Huruf Kapital, Tanda Baca, & Kata Baku)',
        ringkasan: 'Kunci panen poin cepat di PBM: aturan huruf besar-kecil, letak koma/titik dua yang benar, serta hafalan kata baku KBBI yang paling sering keluar.',
        konsep: [
          'Aturan Huruf Kapital EYD V: Nama geografi dipakai kapital HANYA jika diikuti nama tempatnya (Sungai Mahakam, Danau Toba). Kalau cuma kata umum ("mandi di sungai") atau merujuk nama jenis makanan/buah khas ("jeruk bali", "gula jawa", "kacang bogor"), tulis huruf kecil semua! Begitu juga jabatan: kapital jika diikuti nama orang/daerah ("Gubernur Jawa Tengah"), kecil jika umum ("seorang gubernur").',
          'Gabungan Kata & Bentuk Terikat: Awalan terikat seperti antar-, non-, pasca-, sub-, multi- wajib ditulis SERANGKAI ("antarkota", "nonformal", "pascapanen"). Adapun gabungan kata seperti "kerja sama" atau "tanggung jawab" ditulis terpisah, KECUALI jika mendapat awalan sekaligus akhiran ("mempertanggungjawabkan").',
          'Aturan Emas Tanda Baca: (1) Anak kalimat di depan wajib diikuti koma ("Jika hujan, kami berteduh"), tapi kalau di belakang TIDAK pakai koma ("Kami berteduh jika hujan"). (2) Perincian 3 hal atau lebih wajib pakai koma sebelum kata dan ("buku, pensil, dan penghapus"). (3) Dilarang menaruh satu koma pemisah di antara Subjek dan Predikat!',
          'Pola Kata Baku KBBI: Bahasa Indonesia menyerap kata asing secara konsisten: akhiran -lysis/-thesis menjadi -lisis/-tesis ("analisis", "hipotesis", "diagnosis"—bukan analisa!), dan kata sifat -if saat diberi -itas berubah menjadi -ivitas ("aktivitas", "efektivitas", "produktivitas").'
        ],
        rumusSakti: '• Kalimat Sakti Hafalan Kata Baku: "ATLET membeli OBAT di APOTEK sesuai JADWAL PRAKTIK dokter tanpa RISIKO menurunkan KUALITAS AKTIVITAS."\n• "di" tempat = PISAH (di rumah, di atas)  |  "di-" pasif kata kerja = SERANGKAI (dibaca, dijual).',
        contoh: {
          soal: 'Manakah penulisan kalimat yang 100% tepat menurut EYD V?\n(A) Pasca panen, petani menjual Jeruk Bali ke apotik.\n(B) Pascapanen, petani menjual jeruk bali ke apotek.',
          langkah: '1) Bentuk terikat "pasca-" wajib serangkai → "Pascapanen".\n2) "jeruk bali" adalah nama jenis buah, bukan asal geografi → huruf kecil semua.\n3) Bentuk baku dari pharmacy adalah "apotek" (karena orangnya "apoteker", pakai huruf e!). Jadi jawaban yang benar adalah (B).'
        }
      },
      {
        id: 'pbm-2',
        tahap: 'Tahap 1 • Materi 5',
        tahapDesc: 'Tahap 1: Pondasi Logika & Bahasa',
        bab: 'Kalimat Efektif',
        ringkasan: 'Belajar membedah struktur kalimat yang rapi, hemat kata, tidak kehilangan Subjek, dan sejajar imbuhannya.',
        konsep: [
          'Kalimat efektif adalah kalimat yang langsung tepat sasaran mewakili pikiran penulis tanpa berbelit-belit. Syarat mutlak pertamanya: WAJIB punya minimal Subjek (S = siapa/apa yang dibicarakan) dan Predikat (P = sedang apa/bagaimana).',
          'Jebakan Nomor 1 di SNBT (Subjek Hilang Gara-Gara Kata Depan): Kalau awal kalimat dipasangi kata depan seperti "Bagi", "Dalam", "Pada", "Kepada", atau "Menurut", unsur itu berubah menjadi Keterangan (K), sehingga kalimat kehilangan Subjek! Contoh salah: "Bagi peserta wajib hadir." → Benar: "Peserta wajib hadir."',
          'Hemat Kata (Bebas Pleonasme): Buang kata yang artinya menumpuk dua kali, seperti "adalah merupakan" (pilih salah satu), "para siswa-siswa" (cukup "para siswa" atau "siswa-siswa"), "naik ke atas" (cukup "naik"), dan "saling bantu-membantu" (cukup "saling membantu").',
          'Keparalelan (Kesejajaran Bentuk): Kalau merinci kegiatan dengan koma, imbuhan kata kerjanya wajib kompak seragam. Kalau yang pertama pakai meN-, lanjutkan meN- semua ("mencuci, menjemur, dan menyetrika").'
        ],
        rumusSakti: '4 Ceklis Kilat Kalimat Efektif:\n1) Cek awal kalimat: hapus "Bagi / Dalam / Kepada" jika membuat Subjek hilang!\n2) Cek konjungsi ganda terlarang: JANGAN gabung "Meskipun ... namun ..." atau "Karena ... maka ...".\n3) Cek pemborosan: coret "adalah merupakan" & "agar supaya".\n4) Cek rincian: samakan imbuhannya (peN-...-an semua atau meN- semua)!',
        contoh: {
          soal: 'Perbaiki kalimat tidak efektif berikut: "Dalam rapat kemarin membahas rencana studi lapangan, pengumpulan dana, dan menyusun panitia."',
          langkah: '1) Hapus kata depan "Dalam" di awal agar "Rapat kemarin" menjadi Subjek yang sah bagi predikat aktif "membahas".\n2) Sejajarkan rincian objek menjadi nomina semua: "penyusunan panitia" (sejajar dengan rencana & pengumpulan).\nHasil efektif: "Rapat kemarin membahas rencana studi lapangan, pengumpulan dana, dan penyusunan panitia."'
        }
      },
      {
        id: 'pbm-3',
        tahap: 'Tahap 1 • Materi 6',
        tahapDesc: 'Tahap 1: Pondasi Logika & Bahasa',
        bab: 'Konjungsi & Koherensi Paragraf',
        ringkasan: 'Memilih kata penghubung (konjungsi) yang pas di tengah maupun awal kalimat, serta membuang kalimat sumbang yang merusak kepaduan paragraf.',
        konsep: [
          'Anggap konjungsi itu seperti jembatan penghubung dua ide: kalau arah idenya sejajar pakai jembatan penambah ("dan", "selain itu"), kalau berlawanan pakai jembatan pertentangan ("tetapi", "namun"), kalau sebab-akibat pakai ("karena", "sehingga", "oleh karena itu").',
          'Beda Konjungsi Tengah Kalimat vs Awal Kalimat: Ini favorit pembuat soal UTBK! Kata "tetapi", "sedangkan", dan "sehingga" HANYA boleh di tengah kalimat (setelah koma atau langsung). Sebaliknya, "Namun,", "Akan tetapi,", dan "Oleh karena itu," WAJIB di awal kalimat baru dan langsung diikuti tanda koma!',
          'Konjungsi Berpasangan (Korelatif): Pasangan jodoh kata hubung yang haram ditukar: "bukan ... melainkan ..." (untuk kata benda), "tidak ... tetapi ..." (untuk kata kerja/sifat), "baik ... maupun ...", serta "tidak hanya ... tetapi juga ...".',
          'Koherensi (Kepaduan Paragraf): Paragraf yang koheren hanya membicarakan SATU topik utama yang saling mengait dari kalimat (1) sampai akhir. Jika ada 1 kalimat yang tiba-tiba melompat membahas topik lain (kalimat sumbang), kalimat itulah yang tidak padu.'
        ],
        rumusSakti: '• Tengah kalimat sesudah koma → ", tetapi"  |  Awal kalimat baru → "Namun,"\n• "Bukan" jodohnya "melainkan"  |  "Tidak" jodohnya "tetapi"\n• Cari Kalimat Sumbang → temukan 1 kalimat yang subjek/topiknya "nyasar sendiri" dibanding 3 kalimat lain!',
        contoh: {
          soal: 'Lengkapi bagian rumpang: "Kenaikan suhu laut bukan disebabkan oleh satu faktor tunggal, [...] dipicu oleh akumulasi emisi gas rumah kaca global."',
          langkah: '1) Perhatikan kata ingkar pada klausa pertama: menggunakan kata "bukan" ("bukan disebabkan...").\n2) Jodoh korelatif resmi untuk kata "bukan" adalah "melainkan" (bukan "tetapi" atau "namun"). Jadi isinya: "melainkan".'
        }
      },
      {
        id: 'pbm-4',
        tahap: 'Tahap 1 • Materi 7',
        tahapDesc: 'Tahap 1: Pondasi Logika & Bahasa',
        bab: 'Ide Pokok & Kalimat Rumpang',
        ringkasan: 'Trik menemukan nyawa utama sebuah paragraf dalam hitungan detik serta menambal kalimat yang bolong (rumpang) agar alurnya mulus.',
        konsep: [
          'Ide Pokok (Gagasan Utama) adalah "payung besar" yang menaungi seluruh isi paragraf. Kalimat lain yang berisi angka contoh, rincian lokasi, atau alasan pendukung hanyalah Kalimat Penjelas.',
          'Di mana letak Ide Pokok? Pada 85% teks UTBK, ide pokok nangkring di KALIMAT PERTAMA (paragraf deduktif). Sisanya sekitar 15% ada di KALIMAT TERAKHIR yang ditandai kata penyimpul seperti "Jadi,", "Oleh sebab itu,", atau "Dengan demikian," (paragraf induktif).',
          'Ciri Khas Kalimat Utama: Bersifat umum dan berdiri sendiri. Kalau di kalimat pertama ada kata tunjuk rujukan seperti "Hal tersebut...", " Kondisi ini...", berarti kalimat pertama itu jelas BUKAN kalimat akhir—tapi kalau kata itu muncul di kalimat kedua, justru membuktikan kalimat pertamalah kalimat utamanya!',
          'Teknik Mengisi Kalimat Rumpang [...]: Lihat kata kunci tepat di kalimat SEBELUM bagian kosong dan kalimat SESUDAH bagian kosong. Pilihan jawaban yang benar wajib berperan sebagai "jembatan" yang menyambungkan subjek dan logika kedua kalimat tetangganya.'
        ],
        rumusSakti: '• Rumus Cepat Ide Pokok: Baca Kalimat ke-1 dulu! Jika Kalimat ke-2 punya kata "Hal ini / Tersebut / Selain itu", maka 100% Ide Pokok ada di Kalimat ke-1!\n• Rumus Kalimat Rumpang: Cocokkan kata ganti ("ini/tersebut") dan topik kalimat tepat sebelum & sesudah titik-titik [...].',
        contoh: {
          soal: '(1) Hutan mangrove memegang peran vital sebagai benteng alami pesisir. (2) Akar rapatnya mampu meredam hingga 70% energi gelombang pasang. (3) [...]. (4) Berkat kedua fungsi ekologis dan ekonomis itulah warga pesisir giat menanam bakau kembali. Kalimat yang tepat mengisi nomor (3) adalah...',
          langkah: '1) Kalimat (2) baru membahas fungsi EKOLOGIS (meredam gelombang).\n2) Padahal kalimat (4) menyebut "Berkat kedua fungsi ekologis DAN EKONOMIS itulah...".\n3) Berarti kalimat (3) wajib berisi fungsi EKONOMIS mangrove, misalnya: "Selain itu, perairan sela akar mangrove menjadi habitat udang dan kepiting yang meningkatkan penghasilan nelayan."'
        }
      }
    ],

    PPU: [
      {
        id: 'ppu-1',
        tahap: 'Tahap 1 • Materi 8',
        tahapDesc: 'Tahap 1: Pondasi Logika & Bahasa',
        bab: 'Makna Kata (Denotatif, Konotatif, & Kontekstual)',
        ringkasan: 'Membedakan makna asli kamus vs makna kiasan, serta cara cerdas menebak arti istilah sulit dari petunjuk kalimatnya.',
        konsep: [
          'Makna Denotatif (Lugas) adalah makna asli apa adanya sesuai kamus tanpa bumbu perasaan atau kiasan. Contoh: "Adik mencuci tangan dengan sabun" (tangan = anggota tubuh asli).',
          'Makna Konotatif (Kias) adalah makna tambahan yang mengandung nilai rasa (positif/halus atau negatif/kasar) maupun perumpamaan. Contoh: "Ia menjadi tangan kanan direktur" (orang kepercayaan—konotasi positif), berbeda dengan "kaki tangan musuh" (antek—konotasi negatif).',
          'Makna Kontekstual: Satu kata yang sama bisa berubah arti tergantung kalimat tempat ia berada! Misalnya kata "kaki" pada "kaki gunung" (bagian lereng bawah) berbeda dengan "kaki meja" (penopang).',
          'Perubahan Makna Populer di PPU: Meluas (dulu "berlayar" khusus perahu layar, kini semua kapal laut), Menyempit (dulu "sarjana" semua orang pandai, kini khusus lulusan S-1), Ameliorasi (makna membaik/lebih sopan, misal "pramuniaga"), dan Peyorasi (makna memburuk, misal "oknum").'
        ],
        rumusSakti: '• Uji Substitusi Konteks: Ganti kata yang ditanyakan di soal dengan opsi jawaban A–E satu per satu. Opsi yang bikin arti kalimat tetap mulus dan logis itulah jawabannya!\n• Denotatif = Makna sebenarnya/ilmiah  |  Konotatif = Kiasan/ungkapan bernilai rasa.',
        contoh: {
          soal: '"Pemerintah daerah memperkuat MITIGASI bencana banjir di hulu sungai." Apakah makna kontekstual kata "mitigasi"?',
          langkah: '1) Lihat konteksnya: dilakukan di hulu sungai terhadap bencana banjir agar daerah aman.\n2) Maka "mitigasi" bukan merayakan atau menghitung kerugian pascabencana, melainkan "upaya mengurangi risiko dan dampak buruk bencana sebelum/saat terjadi".'
        }
      },
      {
        id: 'ppu-2',
        tahap: 'Tahap 1 • Materi 9',
        tahapDesc: 'Tahap 1: Pondasi Logika & Bahasa',
        bab: 'Sinonim, Antonim, & Asosiasi Kata',
        ringkasan: 'Strategi menaklukkan soal padanan kata, lawan kata, dan pengelompokan medan makna tanpa harus menghafal satu kamus tebal.',
        konsep: [
          'Sinonim (Padanan Kata): Dua kata yang maknanya searah atau sangat mirip dalam konteks kalimat. Trik pemula: kalau kamu tidak kenal katanya, rasakan dulu "aura" kalimatnya—apakah kata itu bernada positif (mendukung/maju) atau negatif (menghambat/rusak)? Coret semua opsi yang auranya berlawanan!',
          'Antonim (Lawan Kata): Hati-hati, karena otak kita sering otomatis memilih sinonim saat terburu-buru! Saat soal meminta ANTONIM, garis bawahi dulu di pikiranmu, cari arti aslinya, lalu pilih kutub seberangnya (misal: Eksplisit/tersurat >< Implisit/tersirat; Otonom/mandiri >< Dependen/bergantung).',
          'Asosiasi Kata (Medan Makna): Mencari kata yang berasal dari "satu keluarga bidang" yang sama meskipun bukan sinonim. Contoh: kata "Maritim" berasosiasi dengan dermaga, pelayaran, dan samudra; kata "Fiskal" berasosiasi dengan pajak dan APBN.',
          'Hiponim & Hipernim: Hipernim adalah kata kategori umum/induk ("Bunga", "Unggas"), sedangkan Hiponim adalah anggota spesifik di bawahnya ("Mawar, Melati, Anggrek" adalah hiponim dari "Bunga").'
        ],
        rumusSakti: '• Trik Aura Positif/Negatif: Kata ilmiah berawalan "pro-, ko-, in- (inklusif)" sering positif/menyatu; awalan "de-, dis-, anti-, a- (anomali)" sering berarti pengurangan/penyimpangan.\n• Hipernim = Induk Umum (Buah)  |  Hiponim = Anggota Spesifik (Mangga, Apel).',
        contoh: {
          soal: '"Lonjakan harga cabai akibat cuaca ekstrem pekan lalu diprediksi hanya bersifat TRANSIEN." Lawan kata (antonim) dari "transien" adalah...',
          langkah: '1) Dari petunjuk kata "hanya bersifat...", kita tahu "transien" berarti sementara/sebentar.\n2) Karena yang diminta adalah ANTONIM (lawan kata), lawan dari "sementara" adalah "permanen / menetap selamanya".'
        }
      },
      {
        id: 'ppu-3',
        tahap: 'Tahap 1 • Materi 10',
        tahapDesc: 'Tahap 1: Pondasi Logika & Bahasa',
        bab: 'Afiksasi, Frasa, & Klausa',
        ringkasan: 'Memahami makna imbuhan (afiks), pasangan kata berpola D-M (frasa), serta rumus 3 detik membedakan Subjek, Predikat, Objek, dan Pelengkap.',
        konsep: [
          'Afiksasi (Imbuhan): Satu imbuhan yang sama persis bisa punya arti berbeda! Misalnya ke-...-an pada "kehujanan" berarti tidak sengaja terkena, sedangkan pada "kejujuran" berarti sifat abstrak. Jika ditanya makna imbuhan yang setara, ubah dulu kata soal menjadi kalimat parafrasa sederhana.',
          'Frasa: Gabungan 2 kata atau lebih yang menduduki SATU jabatan saja (belum punya Subjek + Predikat sekaligus). Bahasa Indonesia umumnya berpola D–M (Diterangkan–Menerangkan), misalnya "mobil listrik" (intinya = mobil) atau "rumah sakit baru" (intinya = rumah sakit). Kalau ditanya "frasa berpola sama", samakan kelas kata penyusunnya (misal Benda + Sifat).',
          'Klausa & Bedah S–P–O–Pel–K: Klausa sudah memiliki pasangan Subjek (S) + Predikat (P). Keterangan (K) mudah dikenali karena selalu diawali kata depan (di, ke, dari, pada, sejak, dalam) dan posisinya bebas dipindah ke depan atau belakang.',
          'Cara Membedakan Objek (O) vs Pelengkap (Pel): Keduanya sama-sama muncul di belakang Predikat kerja, tapi Objek BISA maju menjadi Subjek saat kalimat diubah jadi pasif (meN- diubah ke di-), sedangkan Pelengkap TIDAK BISA dipasifkan!'
        ],
        rumusSakti: '• Uji Pasif 3 Detik (O vs Pel):\n  "Adik membaca buku" → bisa jadi "Buku dibaca adik" → berarti "buku" adalah OBJEK (O).\n  "Kakak menjadi dokter" → TIDAK BISA jadi "Dokter dijadi kakak" → berarti "dokter" adalah PELENGKAP (Pel)!\n• Frasa Setara Berpola Sama → cek kelas katanya (Nomina + Adjektiva = Nomina + Adjektiva).',
        contoh: {
          soal: 'Tentukan pola kalimat: "Sejak awal tahun, koperasi desa mengembangkan pupuk organik."',
          langkah: '1) "Sejak awal tahun," = diawali kata depan waktu → Keterangan (K).\n2) "koperasi desa" = pelaku utama → Subjek (S).\n3) "mengembangkan" = kata kerja aktif meN- → Predikat (P).\n4) "pupuk organik" = bisa dipasifkan jadi "Pupuk organik dikembangkan..." → Objek (O). Jadi polanya: K – S – P – O.'
        }
      },
      {
        id: 'ppu-4',
        tahap: 'Tahap 1 • Materi 11',
        tahapDesc: 'Tahap 1: Pondasi Logika & Bahasa',
        bab: 'Hubungan Antarparagraf',
        ringkasan: 'Membaca benang merah penghubung Paragraf 1 dan Paragraf 2, menebak isi paragraf berikutnya, serta merangkai ringkasan yang utuh.',
        konsep: [
          'Dalam wacana akademik, tidak ada paragraf yang berdiri sendiri tanpa tujuan. Paragraf 2 selalu hadir untuk merespons Paragraf 1.',
          '5 Pola Hubungan Paragraf Paling Sering Muncul: (1) Akibat/Dampak dari masalah di P1, (2) Contoh konkret/bukti kasus dari teori di P1, (3) Bantahan/Pertentangan atas anggapan umum di P1 (biasanya diawali "Faktanya," atau "Sebaliknya,"), (4) Penjelasan sebab/mekanisme ilmiah dari temuan P1, dan (5) Penambahan rincian sejajar.',
          'Cara Menebak Topik Paragraf Berikutnya (P3): Jangan baca ulang seluruh teks dari atas! Cukup fokus penuh pada KALIMAT PALING AKHIR di Paragraf 2, karena kalimat terakhir itulah jembatan transisi langsung menuju Paragraf 3.',
          'Cara Menyusun Ringkasan Wacana: Ringkasan yang benar wajib adil—menggabungkan Ide Pokok Paragraf 1 + Ide Pokok Paragraf 2 sesuai urutan aslinya.'
        ],
        rumusSakti: '• Soal Hubungan P1 & P2 → baca kalimat akhir P1 + kata pertama P2!\n• Soal Prediksi Paragraf Selanjutnya → kunci jawabannya 100% nempel di kalimat paling terakhir teks!\n• Ringkasan Tepat = Ide Pokok P1 + Konjungsi + Ide Pokok P2.',
        contoh: {
          soal: 'Paragraf 1 membahas anggapan masyarakat bahwa semua lemak makanan berbahaya. Paragraf 2 diawali kalimat: "Faktanya, asam lemak omega-3 pada ikan laut justru melindungi pembuluh darah jantung." Apa hubungan kedua paragraf?',
          langkah: 'Kata kunci "Faktanya, ... justru ..." di awal Paragraf 2 secara tegas menyanggah/meluruskan kesalahpahaman umum yang disebutkan pada Paragraf 1.'
        }
      },
      {
        id: 'ppu-5',
        tahap: 'Tahap 1 • Materi 12',
        tahapDesc: 'Tahap 1: Pondasi Logika & Bahasa',
        bab: 'Bahasa Panda (Kriptografi & Pola Bahasa Buatan)',
        ringkasan: 'Jangan takut soal Bahasa Panda! Ini dia rumus detektif langkah demi langkah untuk memecahkan bahasa asing buatan dan sandi geser huruf.',
        konsep: [
          'Disebut "Bahasa Panda" karena soalnya menyajikan bahasa aneh buatan (atau sandi huruf acak) yang belum pernah kamu dengar, lalu meminta kamu menerjemahkan satu kalimat baru. Kuncinya 100% LOGIKA POLA, bukan hafalan bahasa!',
          'Tipe 1 — Bahasa Buatan (Kalimat Terjemahan): Cari kata yang MUNCUL BERULANG di contoh ke-1 dan contoh ke-2, lalu cocokkan dengan kata bahasa Indonesia yang juga berulang! Setelah arti tiap kata ketemu, WAJIB cek urutan letaknya (apakah Sifat di depan Benda atau Benda di depan Sifat, apakah Subjek di depan atau di belakang!).',
          'Tipe 2 — Imbuhan/Partikel Bahasa Buatan: Perhatikan perubahan kecil seperti tambahan akhiran "-ka" saat berubah jadi kalimat tanya, kata ulang untuk menyatakan benda jamak (banyak), atau akhiran "-ku/-mu" untuk kepemilikan.',
          'Tipe 3 — Sandi Geser Huruf (Caesar Cipher): Setiap huruf digeser maju atau mundur sejumlah langkah tetap di alfabet A sampai Z (A=1, B=2, ..., Z=26). Contoh: BUKU → CVLV artinya setiap huruf maju +1 langkah (B→C, U→V, K→L, U→V).'
        ],
        rumusSakti: '3 Langkah Detektif Bahasa Panda:\n1) Lingkari kata yang SAMA di dua petunjuk → kunci artinya!\n2) Cek POSISI urutan kata (jangan langsung terjemahkan urut kiri-ke-kanan sebelum cek pola D-M vs M-D)!\n3) Untuk Sandi Huruf → cek huruf PERTAMA & TERAKHIR saja dulu untuk mencoret 4 opsi salah dalam 10 detik!',
        contoh: {
          soal: 'Diketahui:\n• "fino gara" = gunung tinggi\n• "fino gara-gara" = gunung-gunung tinggi\n• "pela rino" = sungai panjang\nBagaimana bahasa buatannya untuk "sungai-sungai panjang"?',
          langkah: '1) Lihat petunjuk 1 & 2: saat "gunung" berubah jamak jadi "gunung-gunung", kata yang diulang adalah "gara" → berarti gara = gunung (kata benda di BELAKANG!) dan fino = tinggi (kata sifat di DEPAN!).\n2) Maka pada "pela rino" (sungai panjang): pela = panjang, rino = sungai.\n3) Untuk "sungai-sungai panjang", ulang kata bendanya ("rino"): jawabannya "pela rino-rino"!'
        }
      }
    ],

    // =======================================================================
    // TAHAP 2 (PONDASI HITUNGAN): PK
    // =======================================================================
    PK: [
      {
        id: 'pk-1',
        tahap: 'Tahap 2 • Materi 13',
        tahapDesc: 'Tahap 2: Pondasi Hitungan',
        bab: 'Operasi Bilangan & Eksponen',
        ringkasan: 'Pondasi wajib berhitung dari nol: aturan prioritas hitung, trik selisih kuadrat tanpa perkalian panjang, bilangan berpangkat (eksponen), dan bentuk akar.',
        konsep: [
          'Selamat masuk ke Tahap 2! Sebelum menyentuh rumus SMA, pastikan urutan operasi dasar selalu patuh aturan KuPaKaBaTaKu: kerjakan dalam Kurung dulu, lalu Pangkat/Akar, lalu Kali/Bagi (setara dari kiri), baru terakhir Tambah/Kurang.',
          'Sifat Bilangan Ganjil-Genap & Pecahan: Ganjil + Ganjil = Genap; Ganjil × Ganjil = Ganjil (satu-satunya perkalian yang hasilnya ganjil!). Untuk membandingkan dua pecahan a/b vs c/d dengan cepat, cukup kali silang ke atas: bandingkan (a × d) dengan (b × c).',
          'Aturan Bilangan Berpangkat (Eksponen): Kalau bilangan pokoknya (basis) sudah sama, perkalian pangkat tinggal DIJUMLAH (aᵐ · aⁿ = aᵐ⁺ⁿ), pembagian pangkat tinggal DIKURANG (aᵐ / aⁿ = aᵐ⁻ⁿ), dan pangkat dipangkatkan lagi tinggal DIKALI ((aᵐ)ⁿ = aᵐⁿ). Ingat juga: a⁰ = 1 dan pangkat negatif a⁻ⁿ = 1/aⁿ.',
          'Bentuk Akar & Selisih Kuadrat: √a × √b = √(a×b). Dan kalau ketemu pengurangan kuadrat angka besar seperti 102² − 98², JANGAN dikali manual! Ubah jadi (102 + 98) × (102 − 98) = 200 × 4 = 800.'
        ],
        rumusSakti: '• Selisih Kuadrat Kilat: a² − b² = (a + b)(a − b)\n• Tiga Hukum Eksponen: aᵐ · aⁿ = aᵐ⁺ⁿ  |  aᵐ / aⁿ = aᵐ⁻ⁿ  |  (aᵐ)ⁿ = aᵐⁿ\n• Samakan Basis Eksponen: ubah 4 = 2², 8 = 2³, 9 = 3², 27 = 3³!',
        contoh: {
          soal: 'Berapakah nilai dari (65² − 55²) / 20 ?',
          langkah: '1) Jangan hitung 65×65! Pakai rumus selisih kuadrat a² − b² = (a + b)(a − b).\n2) 65² − 55² = (65 + 55) × (65 − 55) = 120 × 10 = 1.200.\n3) Bagi dengan 20: 1.200 / 20 = 60. Selesai dalam 8 detik!'
        }
      },
      {
        id: 'pk-2',
        tahap: 'Tahap 2 • Materi 14',
        tahapDesc: 'Tahap 2: Pondasi Hitungan',
        bab: 'Aljabar & Fungsi',
        ringkasan: 'Menaklukkan huruf x dan y dengan santai: eliminasi SPLDV, rumus sakti akar kuadrat Vieta, fungsi komposisi, dan trik invers super cepat.',
        konsep: [
          'Sistem Persamaan Linear Dua Variabel (SPLDV): Saat diberi dua persamaan berhuruf x dan y, lihat dulu apa yang ditanyakan soal! Kadang kamu cukup menjumlahkan atau mengurangkan langsung kedua persamaan tanpa harus mencari x dan y satu-satu.',
          'Persamaan Kuadrat (ax² + bx + c = 0) & Jurus Vieta: Kalau soal menanyakan jumlah akar (x₁ + x₂) atau hasil kali akar (x₁ · x₂), kamu TIDAK PERLU memfaktorkan! Langsung pakai rumus Vieta: x₁ + x₂ = −b/a dan x₁ · x₂ = c/a.',
          'Memahami Fungsi f(x): Bayangkan fungsi f(x) = 3x + 2 itu seperti "mesin jus"—apa pun yang dimasukkan ke dalam kurung x, dikali 3 lalu ditambah 2. Jadi kalau ditanya f(5), ganti x dengan 5 → 3(5) + 2 = 17.',
          'Fungsi Komposisi (f ∘ g)(x) & Invers f⁻¹(x): Komposisi (f ∘ g)(k) artinya f(g(k))—hitung dari fungsi paling KANAN/DALAM dulu (cari g(k), lalu hasilnya masukkan ke f). Sedangkan Invers f⁻¹ adalah kebalikan mesin: jika f(2) = 9, maka otomatis f⁻¹(9) = 2!'
        ],
        rumusSakti: '• Vieta Kuadrat: x₁ + x₂ = −b/a  |  x₁ · x₂ = c/a  |  x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂\n• Trik Invers Angka: Ditanya f⁻¹(10)? JANGAN cari rumus f⁻¹(x)—cukup samakan rumus f(x) = 10 lalu cari x!\n• Invers Pecahan f(x) = (ax + b)/(cx + d)  ⟹  f⁻¹(x) = (−dx + b)/(cx − a).',
        contoh: {
          soal: 'Jika diketahui f(x − 3) = 5x + 2, berapakah nilai f(4)?',
          langkah: '1) Kita ingin isi di dalam kurung bernilai 4: samakan x − 3 = 4 → didapat x = 7.\n2) Ganti x di ruas kanan dengan angka 7: f(4) = 5(7) + 2 = 35 + 2 = 37.'
        }
      },
      {
        id: 'pk-3',
        tahap: 'Tahap 2 • Materi 15',
        tahapDesc: 'Tahap 2: Pondasi Hitungan',
        bab: 'Geometri (Datar & Ruang)',
        ringkasan: 'Menguasai sudut segitiga & lingkaran, hafalan sakti Triple Pythagoras, luas bangun datar, hingga diagonal dan volume bangun ruang.',
        konsep: [
          'Sudut Garis & Segitiga: Total sudut lurus = 180°, total ketiga sudut di dalam segitiga apa pun SELALU 180°. Pada dua garis sejajar yang dipotong garis miring, sudut sehadap dan sudut dalam berseberangan besarnya sama persis.',
          'Lingkaran (Sudut Pusat vs Sudut Keliling): Jika menghadap busur yang sama, Sudut Pusat (di titik tengah O) selalu 2 KALI Sudut Keliling (yang menempel di tepi lingkaran). Khusus sudut keliling yang menghadap garis tengah (diameter), besarnya pasti siku-siku 90°!',
          'Segitiga Siku-Siku & Triple Pythagoras: Daripada capek mengakarkan a² + b² = c², hafalkan 4 pasangan keramat sisi siku-siku dan sisi miring ini: (3, 4, 5), (5, 12, 13), (8, 15, 17), dan (7, 24, 25)—berlaku juga untuk kelipatannya seperti (6, 8, 10) atau (9, 12, 15)!',
          'Bangun Ruang (Kubus, Balok, Tabung): Pada kubus berusuk s, luas permukaannya 6s² (karena ada 6 sisi persegi), volumenya s³, diagonal sisinya s√2, dan diagonal ruangnya s√3. Untuk bangun tegak seperti balok dan tabung, Volume selalu = Luas Alas × Tinggi.'
        ],
        rumusSakti: '• 4 Triple Pythagoras Wajib: (3-4-5), (5-12-13), (8-15-17), (7-24-25)\n• Sudut Pusat Lingkaran = 2 × Sudut Keliling (busur sama)\n• Kubus rusuk s: Diagonal Bidang = s√2  |  Diagonal Ruang = s√3  |  Luas Permukaan = 6s²',
        contoh: {
          soal: 'Sebuah segitiga siku-siku memiliki sisi miring 17 cm dan alas 8 cm. Berapakah luas segitiga tersebut?',
          langkah: '1) Ingat pasangan Triple Pythagoras (8, 15, 17)! Karena miring = 17 dan alas = 8, otomatis tingginya pasti 15 cm (tanpa perlu hitung akar).\n2) Luas segitiga = ½ × alas × tinggi = ½ × 8 × 15 = 60 cm².'
        }
      },
      {
        id: 'pk-4',
        tahap: 'Tahap 2 • Materi 16',
        tahapDesc: 'Tahap 2: Pondasi Hitungan',
        bab: 'Statistika & Peluang Dasar',
        ringkasan: 'Memahami Mean-Median-Modus tanpa tertukar, trik rata-rata gabungan tanpa rumus panjang, serta peluang dasar pengambilan acak.',
        konsep: [
          'Tiga Serangkai Statistika:\n• Mean (Rata-rata) = Jumlah seluruh nilai dibagi banyak data.\n• Median (Nilai Tengah) = WAJIB urutkan dulu data dari terkecil ke terbesar, lalu ambil angka tepat di tengah!\n• Modus = Angka yang paling sering muncul.',
          'Rata-Rata Gabungan: Saat nilai rata-rata Kelas A digabung dengan Kelas B, gunakan rumus total nilai dibagi total siswa, atau pakai "Trik Jungkat-Jungkit" (selisih rata-rata ke titik tengah berbanding terbalik dengan jumlah orangnya).',
          'Sifat Perubahan Data (Sering Keluar!): Kalau SEMUA angka data ditambah 5, maka Rata-rata, Median, dan Modus ikut naik +5, TETAPI Jangkauan (selisih terbesar-terkecil) dan Simpangan Baku TIDAK BERUBAH sama sekali! Sebaliknya jika semua data dikali 2, semuanya ikut dikali 2.',
          'Peluang Dasar: Peluang kejadian A adalah P(A) = Banyak kejadian yang diinginkan n(A) dibagi Total seluruh kemungkinan n(S). Nilainya selalu di antara 0 (mustahil) sampai 1 (pasti terjadi).'
        ],
        rumusSakti: '• Rata-Rata Gabungan: x̄_gab = (n₁·x̄₁ + n₂·x̄₂) / (n₁ + n₂)\n• Peluang Pengambilan 2 Benda Sekaligus dari n benda → pakai C(n, 2) = n(n − 1) / 2\n• Peluang Komplemen: P(Tidak A) = 1 − P(A).',
        contoh: {
          soal: 'Rata-rata nilai 20 siswa kelas A adalah 75. Setelah digabung dengan 10 siswa kelas B, rata-rata seluruhnya menjadi 78. Berapa rata-rata kelas B?',
          langkah: '1) Total nilai gabungan (30 siswa) = 30 × 78 = 2.340.\n2) Total nilai kelas A (20 siswa) = 20 × 75 = 1.500.\n3) Total nilai 10 siswa kelas B = 2.340 − 1.500 = 840 → Rata-rata kelas B = 840 / 10 = 84.'
        }
      },
      {
        id: 'pk-5',
        tahap: 'Tahap 2 • Materi 17',
        tahapDesc: 'Tahap 2: Pondasi Hitungan',
        bab: 'Himpunan & Barisan Deret',
        ringkasan: 'Menyelesaikan soal irisan dua kelompok (Diagram Venn) serta menghitung suku ke-n dan jumlah deret Aritmetika maupun Geometri.',
        konsep: [
          'Himpunan & Diagram Venn (2 Kelompok): Saat di kelas ada yang suka Kopi (A), suka Teh (B), suka Keduanya (Irisan), dan Tidak Suka Keduanya, jangan jumlahkan mentah-mentah! Kurangi dengan yang suka keduanya agar tidak terhitung dua kali.',
          'Rumus Praktis Himpunan "S + I = L" (Semesta + Irisan = Lainnya): Total seluruh orang + yang suka Keduanya = Jumlah suka A + Jumlah suka B + Jumlah yang Tidak Suka Keduanya.',
          'Barisan & Deret Aritmetika (Selisih/Beda Tetap): Cirinya antar-suku selalu ditambah/dikurang angka tetap b (misal 3, 7, 11, 15... bedanya b = +4). Suku ke-n adalah Uₙ = a + (n − 1)b, sedangkan jumlah n suku pertama adalah Sₙ = (n/2) × (suku awal + suku akhir).',
          'Barisan & Deret Geometri (Perkalian/Rasio Tetap): Cirinya antar-suku selalu dikali angka rasio tetap r (misal 2, 6, 18, 54... rasionya r = ×3). Suku ke-n adalah Uₙ = a · rⁿ⁻¹.'
        ],
        rumusSakti: '• Rumus Sakti Himpunan (S + I = L): Total + Keduanya = A + B + Tidak Keduanya\n• Cari Beda Aritmetika Tanpa SPLDV: b = (U₁₀ − U₄) / (10 − 4)\n• Jumlah Deret Aritmetika: Sₙ = (n / 2) × (2a + (n − 1)b).',
        contoh: {
          soal: 'Dari 40 siswa, 25 siswa gemar Basket, 20 siswa gemar Futsal, dan 5 siswa tidak gemar keduanya. Berapa siswa yang gemar KEDUANYA?',
          langkah: '1) Pakai rumus cepat Semesta + Irisan = Lainnya (S + x = A + B + Tidak).\n2) 40 + x = 25 + 20 + 5\n3) 40 + x = 50 → x = 10 siswa gemar keduanya!'
        }
      },
      {
        id: 'pk-6',
        tahap: 'Tahap 2 • Materi 18',
        tahapDesc: 'Tahap 2: Pondasi Hitungan',
        bab: 'Kecukupan Data & Kuantitas P vs Q',
        ringkasan: 'Format soal khas UTBK yang menguji kecerdikan strategi: membandingkan nilai P vs Q dan menilai apakah dua informasi cukup menjawab soal.',
        konsep: [
          'Format Kuantitas P vs Q: Kamu diminta memilih apakah P > Q, Q > P, P = Q, atau Informasi Tidak Cukup. Jebakan utamanya ada di jenis bilangan! Kalau soal cuma bilang "x adalah bilangan real", wajib uji angka ekstrem: coba x = positif, x = negatif, x = 0, atau pecahan x = 1/2. Kalau hasilnya berubah-ubah (kadang P > Q, kadang P < Q), langsung pilih "Informasi tidak cukup"!',
          'Format Kecukupan Data Pernyataan (1) dan (2): Ingat, tugasmu BUKAN menghitung hasil akhirnya sampai tuntas, melainkan hanya mengecek "Apakah informasi ini CUKUP untuk mengunci TEPAT SATU jawaban pasti?"',
          'Disiplin Urutan Mengecek Kecukupan Data:\nLangkah 1: Cek Pernyataan (1) SENDIRIAN dulu (pura-pura Pernyataan 2 tidak ada!).\nLangkah 2: Cek Pernyataan (2) SENDIRIAN dulu (lupakan Pernyataan 1!).\nLangkah 3: HANYA JIKA (1) gagal sendiri DAN (2) gagal sendiri, barulah gabungkan (1) + (2) bersama-sama!',
          'Jebakan Klasik Kuadrat di Kecukupan Data: Jika ditanya "Berapakah nilai x?" dan pernyataan memberi x² = 25, itu BELUM CUKUP! Karena x bisa +5 atau −5 (ada dua nilai berbeda, kecuali soal sejak awal menyebut x > 0).'
        ],
        rumusSakti: '• Hafalan Opsi Kecukupan Data:\n  (A) (1) saja cukup, (2) tidak  |  (B) (2) saja cukup, (1) tidak\n  (C) DUA-DUANYA bersama cukup  |  (D) (1) saja cukup ATAU (2) saja cukup  |  (E) Bersama pun TIDAK cukup.\n• Trik Persen P vs Q: a% dari b SELALU SAMA DENGAN b% dari a (misal 18% dari 50 = 50% dari 18 = 9)!',
        contoh: {
          soal: 'Berapakah nilai bilangan bulat x?\n(1) x² = 9\n(2) x + 3 = 0\nManakah pernyataan yang cukup menjawab pertanyaan?',
          langkah: '1) Uji (1) saja: x² = 9 menghasilkan x = 3 atau x = −3 (masih 2 kemungkinan → TIDAK CUKUP).\n2) Uji (2) saja: x + 3 = 0 menghasilkan tepat satu nilai x = −3 (CUKUP!).\n3) Karena (2) saja cukup sedangkan (1) saja tidak cukup, jawabannya adalah (B).'
        }
      }
    ],

    // =======================================================================
    // TAHAP 3 (APLIKASI & BACAAN KOMPLEKS): LBI -> LBE -> PM
    // =======================================================================
    LBI: [
      {
        id: 'lbi-1',
        tahap: 'Tahap 3 • Materi 19',
        tahapDesc: 'Tahap 3: Aplikasi & Bacaan Kompleks',
        bab: 'Informasi Tersurat & Tersirat',
        ringkasan: 'Trik cepat berburu jawaban pada wacana panjang Bahasa Indonesia tanpa harus membaca ulang dari awal berkali-kali.',
        konsep: [
          'Selamat memasuki Tahap 3! Di Literasi Bahasa Indonesia, teksnya panjang tetapi jawabannya sebenarnya sudah ada di depan mata jika kamu membaca SOALNYA LEBIH DULU baru memindai teksnya!',
          'Informasi Tersurat (Eksplisit): Jawabannya tertulis nyata di dalam bacaan (biasanya ditanyakan dengan kalimat: "Pernyataan yang SESUAI dengan isi bacaan..."). Gunakan teknik Scanning: ambil 1–2 kata unik di soal (nama tempat, angka tahun, istilah khusus), langsung lompat ke kalimat yang memuat kata tersebut.',
          'Informasi Tersirat (Implisit / Inferensi): Jawabannya tidak ditulis kata per kata, melainkan kesimpulan logis yang PASTI terjadi berdasarkan kalimat di teks. Ingat: tersirat tetap wajib berpijak pada bukti teks, dilarang mengarang di luar bacaan!',
          'Waspadai Pelintiran Kata Pembatas: Pembuat soal suka memelintir kata "sebagian" di teks menjadi "seluruh" di opsi, atau kata "menekan risiko" menjadi "menghilangkan risiko seratus persen". Selalu cek kesesuaian kata pembatasnya!'
        ],
        rumusSakti: '• Urutan Anti Habis Waktu: BACA PERTANYAAN DULU → kunci kata unik → SCAN ke paragraf terkait!\n• Tersurat = Tertulis jelas (bisa ditunjuk jarimu di teks)\n• Tersirat = Konsekuensi logis langsung dari fakta teks (bukan karangan bebas).',
        contoh: {
          soal: 'Teks: "Gudang dingin bertenaga surya membantu nelayan pulau kecil menekan penyusutan mutu ikan dari 35% menjadi di bawah 8% tanpa bergantung pada pasokan solar." Apa informasi tersirat yang tepat?',
          langkah: 'Karena gudang surya membuat nelayan tidak bergantung pada pasokan solar, maka secara tersirat dapat disimpulkan: "Gudang pendingin konvensional sebelumnya membutuhkan bahan bakar seperti solar untuk beroperasi."'
        }
      },
      {
        id: 'lbi-2',
        tahap: 'Tahap 3 • Materi 20',
        tahapDesc: 'Tahap 3: Aplikasi & Bacaan Kompleks',
        bab: 'Ide Pokok & Simpulan Bacaan',
        ringkasan: 'Merangkum inti pembicaraan teks panjang multi-paragraf dan menarik simpulan akhir yang utuh serta proporsional.',
        konsep: [
          'Saat wacana terdiri atas 2 sampai 4 paragraf, jangan terkecoh oleh opsi jawaban yang hanya mengambil detail kecil dari satu paragraf saja (terlalu sempit) atau melebar ke luar topik teks (terlalu luas).',
          'Teknik Skimming 25 Detik: Untuk menemukan Ide Pokok Wacana Utuh, cukup baca kalimat pertama Paragraf 1, kalimat pertama Paragraf 2, dan kalimat terakhir paragraf penutup. Gabungan benang merah ketiganya adalah topik utama bacaan!',
          'Syarat Simpulan Bacaan yang Sah: Simpulan merangkum sebab-akibat atau masalah-solusi utama yang dibangun penulis dari awal hingga akhir teks.',
          'Pada teks sastra/cerpen yang sesekali muncul di LBI, tema dan simpulan nilai kehidupan diambil dari cara tokoh utama menyelesaikan konflik utamanya.'
        ],
        rumusSakti: '• Rumus Ide Pokok Teks Panjang = Masalah Utama di P1 + Pengembangan/Solusi di P2.\n• Uji Eliminasi Opsi: Coret opsi yang cuma membahas 1 kalimat contoh, dan coret opsi yang bernada menghakimi ekstrem!',
        contoh: {
          soal: 'P1 mengulas krisis sampah plastik sekali pakai di kota besar. P2 mengulas keberhasilan sistem bank sampah digital warga mendaur ulang 40% plastik rumah tangga. Apa simpulan bacaan tersebut?',
          langkah: 'Gabungkan masalah P1 dan solusi P2 secara seimbang: "Inovasi bank sampah digital berbasis warga efektif membantu menekan permasalahan timbulan sampah plastik rumah tangga di perkotaan."'
        }
      },
      {
        id: 'lbi-3',
        tahap: 'Tahap 3 • Materi 21',
        tahapDesc: 'Tahap 3: Aplikasi & Bacaan Kompleks',
        bab: 'Fakta vs Opini',
        ringkasan: 'Cara instan membedakan kalimat fakta objektif yang sudah teruji dengan kalimat opini/pendapat subjektif penulis.',
        konsep: [
          'Soal Fakta vs Opini sangat sering muncul di LBI, dan kabar baiknya: kamu bisa membedakannya hanya dari penanda katanya!',
          'Ciri Kalimat FAKTA: Berisi keadaan/peristiwa yang benar-benar telah terjadi dan kebenarannya dapat dicek secara objektif oleh siapa saja. Biasanya memuat angka hasil pengukuran pasti, tanggal/tahun kejadian yang sudah lewat, lokasi resmi, atau mekanisme ilmiah yang telah terbukti.',
          'Ciri Kalimat OPINI (Pendapat): Mengandung penilaian pribadi, saran, harapan, atau taksiran masa depan yang belum terjadi. Penanda katanya sangat khas: kata sifat subjektif ("sangat indah", "paling efektif", "kurang memuaskan"), kata saran ("sebaiknya", "seharusnya", "perlu"), atau kata perkiraan ("mungkin", "diperkirakan", "berpotensi").',
          'Hati-hati Jebakan Kutipan Tokoh: Kalimat "Menurut pengamat X, kebijakan ini sebaiknya ditunda" secara penulisan memang mengutip ucapan, tetapi ISI klaim "sebaiknya ditunda" tetap merupakan OPINI/saran, bukan fakta empiris!'
        ],
        rumusSakti: '• Penanda FAKTA: angka riset nyata, tanggal lampau, "tercatat sebesar...", "berdasarkan hasil uji...".\n• Penanda OPINI: "sebaiknya", "seharusnya", "menurut saya", "tampaknya", "diperkirakan", "sangat mengagumkan".',
        contoh: {
          soal: 'Manakah kalimat yang merupakan FAKTA?\n(1) Pelepasan nyamuk ber-Wolbachia di Yogyakarta menurunkan kasus DBD sebesar 77%.\n(2) Program Wolbachia sebaiknya segera diwajibkan di seluruh kabupaten tahun depan.',
          langkah: 'Kalimat (1) memuat data hasil uji lapangan terukur yang sudah terjadi (77%) → FAKTA. Kalimat (2) memuat kata saran masa depan ("sebaiknya") → OPINI. Jadi jawabannya kalimat (1).'
        }
      },
      {
        id: 'lbi-4',
        tahap: 'Tahap 3 • Materi 22',
        tahapDesc: 'Tahap 3: Aplikasi & Bacaan Kompleks',
        bab: 'Evaluasi Argumen & Infografik',
        ringkasan: 'Menilai ketajaman argumen penulis, membaca keberpihakan sikap penulis, serta mencocokkan teks bacaan dengan data tabel/infografik.',
        konsep: [
          'Evaluasi Argumen mengajak kita menjadi pembaca kritis: apakah kesimpulan penulis sudah didukung bukti yang cukup dan relevan, atau masih ada celah kelemahan?',
          'Membaca Sikap & Keberpihakan Penulis: Perhatikan pilihan kata penulis di paragraf terakhir. Jika penulis memaparkan manfaat sekaligus mengingatkan risikonya agar diperbaiki, sikapnya adalah "kritis-konstruktif" atau "optimistis namun tetap waspada". Di UTBK, sikap penulis hampir tidak pernah "apatis/acuh" atau "membenci membabi buta".',
          'Mengawinkan Teks & Infografik/Tabel: Saat bacaan disertai tabel angka, cek apakah pernyataan di opsi benar-benar cocok dengan KEDUANYA (teks dan angka tabel). Perhatikan tren naik-turun antar-tahun serta kategori tertinggi dan terendah.',
          'Menentukan Sasaran Pembaca (Audiens): Lihat pihak mana yang paling disapa atau diajak bertindak pada penutup teks (misalnya pembuat kebijakan daerah, pelaku UMKM, pendidik, atau masyarakat umum).'
        ],
        rumusSakti: '• Sikap Penulis SNBT biasanya: Objektif-Analitis (teks sains murni), Apresiatif (memuji inovasi), atau Kritis-Solutif (mengkritik masalah + memberi solusi).\n• Soal Infografik → cek kesesuaian ANGKA + SATUAN + TAHUN sebelum memilih opsi!',
        contoh: {
          soal: 'Penulis memaparkan kemudahan konsultasi dokter lewat aplikasi daring di pulau terpencil, namun menutup teks dengan kalimat: "Kendati demikian, ketersediaan puskesmas fisik tetap tak tergantikan untuk tindakan darurat." Bagaimana sikap penulis?',
          langkah: 'Penulis mengakui manfaat positif teknologi (apresiatif), tetapi tetap mengingatkan keterbatasannya secara seimbang (realistis/proporsional).'
        }
      }
    ],

    LBE: [
      {
        id: 'lbe-1',
        tahap: 'Tahap 3 • Materi 23',
        tahapDesc: 'Tahap 3: Aplikasi & Bacaan Kompleks',
        bab: 'Main Idea & Purpose',
        ringkasan: 'Panduan santai Bahasa Inggris untuk pemula: cara menangkap Main Idea & tujuan penulis tanpa harus tahu arti semua kosakata!',
        konsep: [
          'Banyak pemula takut LBE karena merasa kosakata bahasa Inggrisnya masih sedikit. Padahal, kamu TIDAK PERLU menerjemahkan kata demi kata! Fokuslah menangkap subjek utama yang terus diulang di awal tiap paragraf.',
          'Cara Menjawab "What is the main idea / topic of the passage?": Baca kalimat pertama Paragraf 1 + kalimat pertama Paragraf 2. Gabungkan keduanya! Hindari opsi yang cuma menyalin satu contoh kecil di tengah teks (terlalu sempit).',
          'Cara Menjawab "What is the author’s primary purpose?": Perhatikan kata kerja pertama di pilihan jawaban A–E!\n• "To explain / To describe" = menjelaskan cara kerja/fenomena sains.\n• "To compare / To contrast" = membandingkan dua hal berbeda.\n• "To argue / To persuade" = mengajak atau membela suatu solusi.\n• "To warn / To highlight risks" = memperingatkan bahaya suatu masalah.',
          'Perhatikan Kata Transisi Pembalik Arah (Pivot Words) di bahasa Inggris seperti "However," (Namun), "Nevertheless," (Meskipun demikian), dan "Instead," (Sebaliknya)—gagasan inti penulis hampir selalu muncul tepat setelah kata-kata ini!'
        ],
        rumusSakti: '• Rumus Main Idea: Kalimat ke-1 Paragraf 1 + Kalimat ke-1 Paragraf 2!\n• Kamus Kata Kerja Purpose:\n  Explain = menjelaskan  |  Contrast = membandingkan perbedaan  |  Evaluate = menilai untung-rugi  |  Advocate = mendukung solusi.',
        contoh: {
          soal: 'Paragraph 1 explains how concrete drains worsen downstream floods. Paragraph 2 shows how porous "sponge cities" absorb 70% of rainwater. What is the primary purpose of the passage?',
          langkah: '1) P1 membahas kelemahan drainase beton lama, sedangkan P2 membahas keunggulan konsep baru sponge city.\n2) Karena membandingkan sistem lama vs solusi ramah lingkungan baru, tujuannya adalah: "To contrast conventional drainage with the ecological benefits of sponge-city infrastructure."'
        }
      },
      {
        id: 'lbe-2',
        tahap: 'Tahap 3 • Materi 24',
        tahapDesc: 'Tahap 3: Aplikasi & Bacaan Kompleks',
        bab: 'Detailed Info & Inference',
        ringkasan: 'Trik berburu detail spesifik (TRUE / NOT TRUE) dan menarik kesimpulan tersirat (Inference) di teks Bahasa Inggris tanpa terjebak.',
        konsep: [
          'Detailed Info (Stated Detail): Biasanya berbunyi "According to the passage, which of the following is TRUE?" atau "All of the following are mentioned EXCEPT...". Jangan mengandalkan ingatan—cari kata kunci unik (nama ilmuwan, angka persen, istilah khusus) di teks, lalu cocokkan arti kalimatnya!',
          'Perhatikan bahwa jawaban benar di LBE jarang menyalin kalimat teks mentah-mentah (copy-paste), melainkan menggunakan kata lain yang artinya sama (sinonim/parafrasa). Misalnya di teks tertulis "rapidly decreases" (turun cepat), di opsi benar tertulis "drops sharply".',
          'Inference (Implied Detail): Berbunyi "What can be inferred / implied from the passage?". Artinya: cari kesimpulan logis yang PASTI didukung fakta teks walaupun tidak ditulis terang-terangan.',
          'Filter Anti-Jebakan LBE: Hati-hati terhadap opsi bahasa Inggris yang memakai kata mutlak/ekstrem seperti "only" (hanya), "always" (selalu), "never" (tidak pernah), "completely" (sepenuhnya), atau "impossible" (mustahil). Di LBE, 95% opsi ekstrem seperti itu adalah jebakan salah!'
        ],
        rumusSakti: '• Ciri Pertanyaan Inference: mengandung kata "inferred", "implied", "likely", atau "suggests".\n• Golden Filter LBE: Coret opsi yang mengandung "only / exclusively / completely / never / all" kecuali teks aslinya memang menyatakan mutlak!',
        contoh: {
          soal: 'Text: "Deep-sea hydrothermal vent organisms thrive thousands of meters below sunlight penetration by relying on chemosynthetic bacteria." What can be inferred from this sentence?',
          langkah: '1) Teks menyatakan makhluk hidup kawah laut dalam tumbuh subur di kedalaman gelap tanpa cahaya matahari.\n2) Kesimpulan logis (inference) yang pasti benar: "Sunlight is not an absolute requirement for sustaining complex life ecosystems."'
        }
      },
      {
        id: 'lbe-3',
        tahap: 'Tahap 3 • Materi 25',
        tahapDesc: 'Tahap 3: Aplikasi & Bacaan Kompleks',
        bab: 'Vocabulary in Context & Reference',
        ringkasan: 'Jurus menebak arti kata sulit Bahasa Inggris yang belum pernah kamu hafal, parafrasa kalimat, dan melacak rujukan kata ganti.',
        konsep: [
          'Vocabulary in Context ("The word X in paragraph 1 is closest in meaning to..."): Kabar gembira untuk pemula—kamu tetap bisa menjawab benar walaupun sama sekali tidak tahu arti kata X! Rahasianya ada pada petunjuk di sebelah kiri-kanan kata tersebut.',
          '3 Petunjuk Konteks Tercepat:\n1) Tanda pisah (—), koma aposisi, atau kata "such as" tepat setelah kata sulit biasanya langsung memberi contoh/penjelasan artinya!\n2) Kata hubung kontras ("unlike", "whereas", "but", "rather than") menunjukkan kata itu berarti KEBALIKAN dari bagian sebelahnya.\n3) Hubungan sebab-akibat ("because", "so", "therefore") menuntun logika artinya.',
          'Restatement (Parafrasa Kalimat): Saat diminta memilih kalimat yang maknanya setara ("best restates"), pastikan subjek utama, hubungan sebab-akibat, dan tingkat kepastiannya tidak berubah.',
          'Pronoun Reference ("The word \'they\' / \'it\' / \'this\' refers to..."): Untuk mencari rujukan kata ganti, baca 1 kalimat MUNDUR ke belakang! Sesuaikan jumlahnya: "it / its" merujuk benda tunggal, sedangkan "they / their / them" merujuk benda jamak.'
        ],
        rumusSakti: '• Tes Ganti Kata (Plug-In Test): Masukkan opsi pilihanmu menggantikan kata tebal di kalimat soal—mana yang bikin alur kalimat paling masuk akal?\n• Reference: "it/its" → cari kata benda TUNGGAL terdekat sebelumnya  |  "they/their" → cari kata benda JAMAK terdekat sebelumnya!',
        contoh: {
          soal: '"Traditional wooden joints allow the building frame to flex and DISSIPATE earthquake energy without collapsing." The word "dissipate" is closest in meaning to...',
          langkah: '1) Lihat petunjuk konteks: rangka kayu melentur dan men-"dissipate" energi gempa sehingga bangunan TIDAK roboh ("without collapsing").\n2) Agar gedung tidak roboh, energi guncangannya pasti disebarkan/diredam, bukan dikumpulkan. Jadi "dissipate" = "disperse / scatter" (menyebarkan).'
        }
      },
      {
        id: 'lbe-4',
        tahap: 'Tahap 3 • Materi 26',
        tahapDesc: 'Tahap 3: Aplikasi & Bacaan Kompleks',
        bab: "Author's Tone & Text Organization",
        ringkasan: 'Mengenali nada emosi/sikap penulis artikel Bahasa Inggris serta membaca pola penyusunan alur paragraf.',
        konsep: [
          'Author’s Tone & Attitude menanyakan bagaimana perasaan atau sikap penulis terhadap topik yang dibahasnya. Kuncinya: perhatikan kata sifat (adjectives) yang dipakai penulis!',
          'Hafalkan 4 Tone Paling Langganan di SNBT LBE:\n1) Objective / Analytical / Informative: Teks murni menjelaskan ilmu pengetahuan/data secara netral tanpa memihak.\n2) Cautiously Optimistic / Balanced: Penulis memuji manfaat teknologi baru, TAPI juga mengingatkan kendala yang masih harus dibereskan.\n3) Concerned / Cautionary: Penulis memperingatkan bahaya lingkungan/kesehatan yang mendesak.\n4) Appreciative / Supportive: Penulis mengagumi suatu kearifan atau mendukung solusi positif.',
          'Tone yang HAMPIR PASTI SALAH di Teks Akademik UTBK: "Indifferent / Apathetic" (masa bodoh—kalau masa bodoh, buat apa penulis capek-capek menulis artikelnya!), "Hostile / Outraged" (marah kasar), atau "Bitterly Sarcastic".',
          'Text Organization & Preceding/Following Paragraph: Text organization menanyakan kerangka alur teks (misal: "problem followed by a proposed solution", "cause and effect", atau "chronological order"). Untuk Preceding Paragraph (paragraf sebelum teks), baca kalimat PALING PERTAMA; untuk Following Paragraph (paragraf sesudah teks), baca kalimat PALING TERAKHIR!'
        ],
        rumusSakti: '• Teks Sains Netral → Objective / Informative\n• Ada Keunggulan + Kendala ("However...") → Balanced / Cautiously Optimistic\n• Peringatan Bahaya → Concerned / Cautionary\n• Preceding Paragraph = cek kalimat ke-1  |  Following Paragraph = cek kalimat terakhir!',
        contoh: {
          soal: 'An author praises solid-state batteries for reducing fire risks, then writes: "However, microscopic dendrites during fast charging remain a hurdle before mass deployment." What is the author’s attitude?',
          langkah: 'Penulis mengakui keunggulan besar baterai padat, namun tetap realistis mencatat hambatan teknis yang tersisa. Maka sikapnya adalah "Balanced / Cautiously optimistic" (optimistis namun tetap terukur).'
        }
      }
    ],

    PM: [
      {
        id: 'pm-1',
        tahap: 'Tahap 3 • Materi 27',
        tahapDesc: 'Tahap 3: Aplikasi & Bacaan Kompleks',
        bab: 'Aritmetika Sosial',
        ringkasan: 'Matematika uang sehari-hari yang dekat dengan hidup kita: hitung diskon ganda mal, untung-rugi dagang, dan bunga tabungan.',
        konsep: [
          'Penalaran Matematika (PM) membungkus matematika dasar ke dalam cerita kehidupan nyata. Kuncinya: jangan terintimidasi cerita panjangnya—catat saja angka-angka pentingnya!',
          'Untung & Rugi Jual-Beli: Patokan 100% SELALU milik Harga Beli (Modal Awal)! Kalau pedagang untung 20%, artinya Harga Jual = 120% dari Modal. Kalau rugi 15%, artinya Harga Jual = 85% dari Modal.',
          'Jebakan Diskon Bertingkat (Misal Diskon 30% + 20%): Di toko pakaian sering tertulis diskon "50% + 20%". Hati-hati, itu BUKAN diskon 70%! Cara hitungnya berurutan: potong dulu 50%, lalu SISA harganya baru dipotong lagi 20%.',
          'Bunga Tunggal Tabungan/Pinjaman: Bank biasanya mencantumkan persen bunga per TAHUN. Kalau menabung selama n bulan saja, jangan lupa kalikan pecahan (n / 12) dikali persen bunga tahunan dikali tabungan awal.'
        ],
        rumusSakti: '• Harga Bayar Diskon Ganda (d₁% + d₂%): Bayar = (100% − d₁%) × (100% − d₂%) × Harga Awal\n• Cari Modal dari Harga Jual Untung p%: Modal = Harga Jual × (100 / (100 + p))\n• Bunga n Bulan = Modal × (p% / 100) × (n / 12).',
        contoh: {
          soal: 'Sepatu seharga Rp400.000 diberi promo diskon bertingkat 25% + 10%. Berapa rupiah yang harus dibayar kasir?',
          langkah: '1) Diskon pertama 25% → sisa bayar 75% × Rp400.000 = Rp300.000.\n2) Diskon tambahan 10% dihitung dari Rp300.000 → bayar 90% × Rp300.000 = Rp270.000.'
        }
      },
      {
        id: 'pm-2',
        tahap: 'Tahap 3 • Materi 28',
        tahapDesc: 'Tahap 3: Aplikasi & Bacaan Kompleks',
        bab: 'Pemodelan Aljabar & Fungsi',
        ringkasan: 'Seni menerjemahkan soal cerita panjang (tarif ojek/taksi, kerja sama dua mesin, hingga proyek konstruksi terhenti) menjadi hitungan simpel.',
        konsep: [
          'Membuat Model Matematika dari Cerita: Setiap kali melihat besaran yang belum diketahui nilainya (misal harga 1 buku atau jumlah bulan), beri nama huruf x dan y. Pisahkan antara "Biaya Tetap" (sekali bayar di awal) dengan "Biaya Variabel" (dikali per km / per jam / per barang).',
          'Contoh Fungsi Tarif: Jika taksi memasang tarif buka pintu Rp8.000 ditambah Rp4.500 per km, maka rumus biayanya untuk x km adalah f(x) = 4.500x + 8.000. Mudah sekali, kan?',
          'Laju Kerja Bersama (2 Pompa / 2 Pekerja): Kalau Mesin A menyelesaikan pesanan dalam 6 jam sendirian dan Mesin B dalam 3 jam sendirian, saat dinyalakan BERSAMA waktunya pasti lebih cepat dari 3 jam! Gunakan rumus perkalian dibagi penjumlahan.',
          'Proyek Terhenti di Tengah Jalan (Perbandingan Berbalik Nilai): Saat proyek bangunan sempat libur beberapa hari karena hujan, sisa hari efektifnya berkurang sehingga butuh tambahan pekerja agar selesai tepat jadwal.'
        ],
        rumusSakti: '• Rumus Kilat Kerja Bersama 2 Alat: t_bersama = (Waktu A × Waktu B) / (Waktu A + Waktu B)\n• Rumus Sakti Pekerja Tambahan Proyek Libur:\n  Tambahan Pekerja = (Pekerja Awal × Lama Hari Libur) / Sisa Hari Efektif Kerja!',
        contoh: {
          soal: 'Renovasi aula ditargetkan selesai 30 hari oleh 15 pekerja. Setelah bekerja 10 hari, proyek libur 5 hari karena cuaca buruk. Berapa pekerja TAMBAHAN agar selesai tepat waktu?',
          langkah: '1) Sisa hari normal = 30 − 10 = 20 hari.\n2) Sisa hari efektif sesudah dipotong libur 5 hari = 20 − 5 = 15 hari.\n3) Pakai Rumus Sakti: Pekerja Tambahan = (15 pekerja × 5 hari libur) / 15 hari efektif = 5 orang tambahan!'
        }
      },
      {
        id: 'pm-3',
        tahap: 'Tahap 3 • Materi 29',
        tahapDesc: 'Tahap 3: Aplikasi & Bacaan Kompleks',
        bab: 'Aplikasi Geometri & Pengukuran',
        ringkasan: 'Penerapan geometri di lapangan nyata: menghitung luas jalan tepi kolam, waktu pengisian tandon air dalam liter, dan tinggi menara.',
        konsep: [
          'Luas Bingkai / Jalan Setapak Mengelilingi Taman: Hati-hati jebakan klasik! Jika kolam ukuran panjang p dan lebar l dikelilingi jalan selebar w di sekeliling luarnya, maka panjang total luar bertambah di KIRI dan KANAN menjadi (p + 2w), serta lebar luar menjadi (l + 2w). Luas jalannya = Luas Luar − Luas Kolam.',
          'Pengukuran Volume & Debit Air: Soal PM sering memberi ukuran bak mandi dalam meter (m), tetapi debit keran air dalam LITER/menit. Wajib ingat konversi emas ini: 1 m³ = 1.000 dm³ = 1.000 liter! Setelah satuannya sama-sama liter, Waktu = Volume / Debit.',
          'Putaran Roda Kendaraan: Satu kali roda berputar penuh di jalan datar sama dengan menempuh jarak sepanjang 1 Keliling Lingkaran (K = π × d atau 2πr). Jadi Jarak Tempuh = Keliling Roda × Banyak Putaran.',
          'Sudut Elevasi Mengukur Tinggi Gedung/Menara: Gambar segitiga siku-siku antara mata pengamat, jarak mendatar ke kaki menara, dan puncak menara. Gunakan nilai tangen (tan = depan / samping), lalu JANGAN LUPA tambahkan tinggi mata pengamat dari tanah!'
        ],
        rumusSakti: '• Konversi Cairan Wajib: 1 m³ = 1.000 liter  |  1 liter = 1 dm³ = 1.000 cm³ (ml)\n• Ukuran Luar Jalan Keliling lebar w: Panjang Luar = p + 2w dan Lebar Luar = l + 2w\n• Sudut Istimewa Elevasi: tan 30° = ⅓√3  |  tan 45° = 1  |  tan 60° = √3.',
        contoh: {
          soal: 'Bak air berbentuk balok berukuran panjang 2 m, lebar 1 m, dan tinggi 1,5 m diisi pompa berdebit 50 liter/menit dari kosong. Berapa menit hingga bak penuh?',
          langkah: '1) Hitung volume dalam m³: 2 × 1 × 1,5 = 3 m³.\n2) Ubah ke liter (× 1.000): 3 m³ = 3.000 liter.\n3) Waktu penuh = Volume / Debit = 3.000 liter / 50 liter/menit = 60 menit (1 jam).'
        }
      },
      {
        id: 'pm-4',
        tahap: 'Tahap 3 • Materi 30',
        tahapDesc: 'Tahap 3: Aplikasi & Bacaan Kompleks',
        bab: 'Analisis Data & Peluang Kontekstual',
        ringkasan: 'Penutup rangkaian belajar: membaca tabel multi-data dengan tajam, menghitung susunan kode/tim bersyarat, dan peluang kejadian terapan.',
        konsep: [
          'Membaca Tabel & Grafik Cerita di PM: Biasanya satu wacana tabel dipakai untuk 2–3 pertanyaan sekaligus. Jangan menghitung seluruh isi tabel! Fokuskan matamu hanya pada baris dan kolom nama/tahun yang ditanyakan soal.',
          'Aturan Pencacahan Kontekstual (Permutasi vs Kombinasi): Pemula sering bingung kapan pakai perkalian berurutan (Permutasi) dan kapan harus dibagi lagi (Kombinasi). Patokannya cuma satu pertanyaan: "Apakah urutan/jabatan membedakan hasil?"\n• Kalau URUTAN PENTING (membuat PIN angka, duduk berjajar, memilih Ketua-Sekretaris): langsung kalikan banyak pilihan tiap kotak!\n• Kalau URUTAN TIDAK PENTING (memilih 3 anggota tim lomba sekaligus, berjabat tangan): gunakan Kombinasi C(n, r).',
          'Kata Hubung "DAN" vs "ATAU" pada Peluang/Kombinatorika: Jika dua syarat wajib terjadi bersamaan (misal memilih 2 putra DAN 2 putri), hasilnya DIKALIKAN (×). Jika memilih salah satu jalur alternatif (jalur A ATAU jalur B), hasilnya DIJUMLAHKAN (+).',
          'Peluang Terapan berdasarkan Tabel Silang: Hati-hati membaca kalimat "peluang terpilihnya siswa berkacamata DARI kelompok siswa putri"—kata "dari kelompok putri" berarti pembaginya (ruang sampel) hanyalah total siswa putri, BUKAN total seluruh siswa sekolah!'
        ],
        rumusSakti: '• Urutan Penting (PIN/Jabatan) → Kali Kotak Tempat: n × (n − 1) × (n − 2)\n• Urutan Tak Penting (Tim) → Kombinasi: C(n, 2) = n(n − 1)/2  |  C(n, 3) = n(n − 1)(n − 2)/6\n• Syarat "DAN" = KALI (×)   |   Syarat "ATAU" = TAMBAH (+).',
        contoh: {
          soal: 'Dari 6 kandidat putra dan 4 kandidat putri akan dibentuk tim olimpiade berisi tepat 2 putra dan 2 putri. Berapa banyak susunan tim berbeda yang dapat dipilih?',
          langkah: '1) Karena anggota tim setara (urutan tidak penting), pakai Kombinasi.\n2) Pilih 2 putra dari 6: C(6, 2) = (6 × 5) / 2 = 15 cara.\n3) Pilih 2 putri dari 4: C(4, 2) = (4 × 3) / 2 = 6 cara.\n4) Karena "2 putra DAN 2 putri", kalikan: 15 × 6 = 90 susunan tim.'
        }
      }
    ]
  };

  // Petakan setiap soal dari 1.000 bank soal secara presisi 1-ke-1 ke dalam 30 Sub-Materi Kurikulum Pemula
  function mapQuestionToCurriculumBab(code, item, indexInSubtes) {
    const num = indexInSubtes + 1; // 1-based index per subtes
    const orig = item.bab || '';

    if (code === 'PU') {
      if (orig.includes('Induktif')) return 'Penalaran Induktif (Generalisasi, Analogi, & Sebab-Akibat)';
      if (orig.includes('Pola Bilangan') || orig.includes('Kuantitatif')) {
        return 'Penalaran Kuantitatif (Deret, Persentase, Perbandingan, & Baca Grafik)';
      }
      return 'Penalaran Deduktif (Silogisme, Logika Matematika, & Simpulan)';
    }

    if (code === 'PBM') {
      if (num <= 108) {
        // Soal suntingan kalimat draf ke bentuk efektif/baku masuk ke Kalimat Efektif; sisanya ke EYD V, Tanda Baca, & Kata Baku
        return (num % 3 === 0)
          ? 'Kalimat Efektif'
          : 'EYD V (Huruf Kapital, Tanda Baca, & Kata Baku)';
      }
      if (num <= 129) return 'Konjungsi & Koherensi Paragraf';
      return 'Ide Pokok & Kalimat Rumpang';
    }

    if (code === 'PPU') {
      if (orig.includes('Sinonim')) return 'Sinonim, Antonim, & Asosiasi Kata';
      if (orig.includes('Bahasa Panda')) return 'Bahasa Panda (Kriptografi & Pola Bahasa Buatan)';
      if (orig.includes('Hubungan Antarparagraf')) return 'Hubungan Antarparagraf';
      if (num <= 18) return 'Makna Kata (Denotatif, Konotatif, & Kontekstual)';
      return 'Afiksasi, Frasa, & Klausa';
    }

    if (code === 'PK') {
      if (orig.includes('Kecukupan Data')) return 'Kecukupan Data & Kuantitas P vs Q';
      if (orig.includes('Statistika')) return 'Statistika & Peluang Dasar';
      if (orig.includes('Geometri')) return 'Geometri (Datar & Ruang)';
      // PK-001..058 (Aljabar, Bilangan/Selisih Kuadrat, Fungsi, & pola deret nilai fungsi):
      if (num >= 21 && num <= 29) return 'Operasi Bilangan & Eksponen';
      if (num >= 45 && num <= 58) return 'Himpunan & Barisan Deret';
      if (num >= 1 && num <= 6) return 'Operasi Bilangan & Eksponen';
      return 'Aljabar & Fungsi';
    }

    if (code === 'LBI') {
      if (orig.includes('Sains Populer')) return 'Fakta vs Opini';
      if (orig.includes('Inferensi')) return 'Evaluasi Argumen & Infografik';
      if (orig.includes('Sastra')) return 'Informasi Tersurat & Tersirat';
      return (num % 2 === 1) ? 'Ide Pokok & Simpulan Bacaan' : 'Informasi Tersurat & Tersirat';
    }

    if (code === 'LBE') {
      if (orig.includes('Main Idea')) return 'Main Idea & Purpose';
      if (orig.includes('Inference')) return 'Detailed Info & Inference';
      if (orig.includes('Vocabulary')) return 'Vocabulary in Context & Reference';
      return "Author's Tone & Text Organization";
    }

    if (code === 'PM') {
      if (orig.includes('Aritmetika Sosial')) return 'Aritmetika Sosial';
      if (orig.includes('Perbandingan')) return 'Pemodelan Aljabar & Fungsi';
      if (orig.includes('Geometri')) return 'Aplikasi Geometri & Pengukuran';
      return 'Analisis Data & Peluang Kontekstual';
    }

    return orig;
  }

  function assembleMasterBank() {
    const rawBanks = global.SNBT_BANKS || {};
    const allQuestions = [];
    const bySubtes = {};

    SUBTES_LIST.forEach((code) => {
      const list = Array.isArray(rawBanks[code]) ? rawBanks[code] : [];
      const normalizedList = list.map((item, idx) => {
        const wacanaClean = String(item.wacana || '').trim();
        const fullPromptForLegacy = wacanaClean
          ? `${wacanaClean}\n\n${item.pertanyaan}`
          : item.pertanyaan;
        const mappedBab = mapQuestionToCurriculumBab(code, item, idx);

        const enriched = {
          id: item.id,
          subtes: item.subtes || code,
          bab: mappedBab,
          rawBab: item.bab,
          wacana: wacanaClean,
          pertanyaan: item.pertanyaan,
          opsi: item.opsi,
          jawaban: item.jawaban,
          pembahasan: item.pembahasan,
          tips: item.tips || '',
          // Alias kompatibilitas mundur penuh untuk quiz.js & fitur terjadwal
          topic: mappedBab,
          q: item.pertanyaan,
          qFull: fullPromptForLegacy,
          options: item.opsi,
          answer: item.jawaban,
          exp: item.pembahasan,
          firstStepTip: item.tips || 'Cermati kata kunci soal dan eliminasi opsi yang bertentangan.'
        };
        allQuestions.push(enriched);
        return enriched;
      });
      bySubtes[code] = normalizedList;
    });

    if (global.HudData) {
      global.HudData.QUIZ_BANK = allQuestions;
    }

    return {
      ALL: allQuestions,
      BY_SUBTES: bySubtes,
      KURIKULUM: MATERI_KURIKULUM,
      LEARNING_ORDER,
      getBySubtes(code) {
        if (!code || code === 'ALL') return allQuestions;
        return bySubtes[code] || [];
      },
      getByBab(code, babName) {
        const list = bySubtes[code] || [];
        return list.filter((q) => q.bab === babName);
      },
      getChapters(code) {
        return MATERI_KURIKULUM[code] || [];
      }
    };
  }

  global.SoalMaster = assembleMasterBank();
})(window);
