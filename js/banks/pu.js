/* ==========================================================================
   js/banks/pu.js — Bank Soal Penalaran Umum (PU) • Tepat 143 Soal (PU-001..PU-143)
   Bab:
   1. Silogisme & Deduksi (36 soal)
   2. Ekuivalensi & Negasi Logika (36 soal)
   3. Penalaran Induktif & Kausalitas (35 soal)
   4. Pola Bilangan & Penalaran Kuantitatif (36 soal)
   ========================================================================== */

(function (global) {
  'use strict';

  function seededOrder(seed) {
    const arr = [0, 1, 2, 3, 4];
    let s = (seed * 9301 + 49297) % 233280;
    for (let i = 4; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = s % (i + 1);
      const t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  function packQuestion(num, bab, wacana, pertanyaan, correctStr, distractors, pembahasan, tips) {
    const id = 'PU-' + String(num).padStart(3, '0');
    const rawOpts = [String(correctStr)].concat(distractors.slice(0, 4).map(String));
    const order = seededOrder(num * 17 + 3);
    const opsi = order.map((idx) => rawOpts[idx]);
    const jawaban = order.indexOf(0);
    return {
      id,
      subtes: 'PU',
      bab,
      wacana: wacana || '',
      pertanyaan,
      opsi,
      jawaban,
      pembahasan,
      tips: tips || 'Identifikasi struktur premis utama sebelum menarik simpulan logis.'
    };
  }

  const items = [];
  let seq = 0;

  // =========================================================================
  // BAB 1: SILOGISME & DEDUKSI (36 SOAL)
  // =========================================================================
  const silogDomains = [
    { p: 'peserta latihan rutin', q: 'memahami konsep dasar subtes', r: 'mampu menyelesaikan soal HOTS tepat waktu', subj: 'Raka' },
    { p: 'kota yang memperluas ruang terbuka hijau', q: 'mengalami penurunan suhu permukaan', r: 'lebih nyaman dihuni pejalan kaki', subj: 'Kota Mandiri' },
    { p: 'produk pangan berlabel organik resmi', q: 'lolos uji residu pestisida sintetis', r: 'aman dikonsumsi jangka panjang', subj: 'Beras Merah Lestari' },
    { p: 'startup yang menerapkan audit keamanan berlapis', q: 'mencegah kebocoran data pengguna', r: 'mendapat sertifikasi ISO keamanan informasi', subj: 'Aplikasi NusantaraPay' },
    { p: 'peneliti yang mempublikasikan jurnal bereputasi', q: 'melalui proses telaah sejawat ketat', r: 'menyertakan metodologi yang transparan', subj: 'Tim Riset Bioteknologi' },
    { p: 'kendaraan listrik generasi terbaru', q: 'dilengkapi sistem pengereman regeneratif', r: 'menghemat konsumsi energi baterai di jalan menurun', subj: 'Bus Trans-Eko' },
    { p: 'petani yang memakai irigasi tetes otomatis', q: 'mengurangi pemborosan air hingga 40%', r: 'mempertahankan kelembapan akar tanaman saat kemarau', subj: 'Kelompok Tani Makmur' },
    { p: 'perpustakaan daerah yang terdigitalisasi', q: 'menyediakan katalog daring 24 jam', r: 'memudahkan pelajar mengakses referensi ilmiah', subj: 'Perpustakaan Pustaka Jaya' },
    { p: 'rumah sakit rujukan provinsi', q: 'memiliki laboratorium diagnostik molekuler', r: 'mampu memproses sampel klinis dalam 6 jam', subj: 'RSUD Harapan Sehat' },
    { p: 'sekolah yang menerapkan kurikulum berbasis proyek', q: 'melatih kolaborasi lintas disiplin', r: 'meningkatkan keterampilan pemecahan masalah siswa', subj: 'SMA Negeri 1 Cendekia' },
    { p: 'kawasan industri rendah emisi', q: 'menggunakan panel surya atap terpadu', r: 'menekan jejak karbon tahunan pabrik', subj: 'Kawasan Hijau Cikarang' },
    { p: 'atlet pelatnas cabang atletik', q: 'menjalani pemantauan nutrisi harian', r: 'memiliki daya tahan kardiovaskular optimal', subj: 'Bagas' }
  ];

  // Tipe A: Silogisme Berantai (12 soal): P -> Q, Q -> R => P -> R
  silogDomains.forEach((d) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Silogisme & Deduksi',
        `Premis 1: Setiap ${d.p} pasti ${d.q}.\nPremis 2: Setiap pihak yang ${d.q} akan ${d.r}.`,
        'Simpulan yang PALING TEPAT berdasarkan kedua premis tersebut adalah...',
        `Setiap ${d.p} akan ${d.r}.`,
        [
          `Sebagian ${d.p} tidak ${d.r}.`,
          `Setiap yang ${d.r} pastilah ${d.p}.`,
          `Jika tidak ${d.p}, maka pasti tidak ${d.r}.`,
          `Hanya ${d.p} yang dapat ${d.r}.`
        ],
        `Gunakan aturan Silogisme Hipotetis: (1) P → Q, (2) Q → R, maka kesimpulan sahihnya adalah P → R, yakni "Setiap ${d.p} akan ${d.r}." Membalik arah implikasi (R → P) atau menegasikan anteseden (~P → ~R) adalah sesat pikir formal.`,
        'Susun rantai P → Q dan Q → R, lalu coret jembatan tengah Q untuk memperoleh P → R.'
      )
    );
  });

  // Tipe B: Modus Tollens Kontekstual (12 soal): P -> Q, Q -> R, ~R pada subjek => ~P
  silogDomains.forEach((d) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Silogisme & Deduksi',
        `Diketahui:\n(1) Jika ${d.subj} termasuk ${d.p}, maka ia ${d.q}.\n(2) Jika ia ${d.q}, maka ia ${d.r}.\nFakta di lapangan menunjukkan bahwa ${d.subj} TIDAK ${d.r}.`,
        'Simpulan deduktif yang pasti benar mengenai fakta tersebut adalah...',
        `${d.subj} bukan termasuk ${d.p}.`,
        [
          `${d.subj} tetap termasuk ${d.p} namun belum optimal.`,
          `${d.subj} sudah ${d.q} meskipun tidak ${d.r}.`,
          `Semua ${d.p} selain ${d.subj} juga tidak ${d.r}.`,
          `Tidak dapat ditarik simpulan mengenai status ${d.subj}.`
        ],
        `Dari (1) P → Q dan (2) Q → R diperoleh P → R. Fakta menyatakan ~R (${d.subj} tidak ${d.r}). Berdasarkan Modus Tollens (P → R dan ~R), kesimpulan mutlaknya adalah ~P: "${d.subj} bukan termasuk ${d.p}."`,
        'Jika fakta mengingkari akibat akhir (~R), gunakan Modus Tollens mundur hingga menggugurkan sebab awal (~P).'
      )
    );
  });

  // Tipe C: Kuantor Semua + Sebagian (12 soal): Semua A adalah B; Sebagian C adalah A => Sebagian C adalah B
  const kuantorCases = [
    { a: 'penerima beasiswa riset', b: 'wajib menyusun laporan kemajuan triwulanan', c: 'mahasiswa semester akhir' },
    { a: 'obat golongan antibiotik', b: 'harus ditebus menggunakan resep dokter', c: 'sediaan farmasi di klinik tersebut' },
    { a: 'anggota tim ekspedisi gunung', b: 'telah lulus pelatihan pertolongan pertama', c: 'mahasiswa pecinta alam' },
    { a: 'sensor gempa generasi keempat', b: 'mampu mengirim peringatan dini via satelit', c: 'perangkat pemantau di pesisir selatan' },
    { a: 'buku koleksi langka nasional', b: 'disimpan di ruang berpengatur kelembapan khusus', c: 'naskah sejarah Nusantara' },
    { a: 'desa wisata mandiri energi', b: 'memanfaatkan pembangkit mikrohidro lokal', c: 'desa di lereng pegunungan tengah' },
    { a: 'peserta olimpiade sains nasional', b: 'lolos seleksi tingkat provinsi', c: 'siswa kelas XI IPA' },
    { a: 'bahan kemasan ramah lingkungan', b: 'dapat terurai alami dalam 180 hari', c: 'kantong belanja ritel modern' },
    { a: 'dokumen kontrak pengadaan publik', b: 'diaudit oleh inspektorat independen', c: 'berkas proyek infrastruktur daerah' },
    { a: 'kereta cepat antarkota', b: 'menggunakan jalur rel tanpa persimpangan sebidang', c: 'moda transportasi massal baru' },
    { a: 'relawan tanggap bencana', b: 'menguasai komunikasi radio darurat', c: 'pemuda karang taruna kecamatan' },
    { a: 'jurnal ilmiah terindeks global', b: 'menerapkan pemeriksaan kemiripan naskah', c: 'publikasi dosen fakultas teknik' }
  ];

  kuantorCases.forEach((k) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Silogisme & Deduksi',
        `Semua ${k.a} ${k.b}. Sebagian ${k.c} merupakan ${k.a}.`,
        'Berdasarkan informasi di atas, simpulan yang PASTI BENAR adalah...',
        `Sebagian ${k.c} ${k.b}.`,
        [
          `Semua ${k.c} ${k.b}.`,
          `Semua yang ${k.b} adalah ${k.c}.`,
          `Sebagian ${k.a} tidak ${k.b}.`,
          `Tidak ada ${k.c} yang ${k.b}.`
        ],
        `Himpunan ${k.a} seluruhnya berada di dalam himpunan pihak yang ${k.b} (Semua A ⊂ B). Karena ada irisan antara ${k.c} dan ${k.a} (Sebagian C ∈ A), maka irisan tersebut pasti berada di dalam B, yakni "Sebagian ${k.c} ${k.b}."`,
        'Ingat hukum kuantor: Semua A adalah B + Sebagian C adalah A → Sebagian C adalah B (tidak boleh digeneralisasi jadi Semua C).'
      )
    );
  });

  // =========================================================================
  // BAB 2: EKUIVALENSI & NEGASI LOGIKA (36 SOAL)
  // =========================================================================
  const logicPairs = [
    { p: 'curah hujan melebihi 150 mm per hari', np: 'curah hujan tidak melebihi 150 mm per hari', q: 'pintu air siaga dibuka penuh', nq: 'pintu air siaga tidak dibuka penuh' },
    { p: 'indeks kualitas udara berada di zona merah', np: 'indeks kualitas udara tidak berada di zona merah', q: 'kegiatan olahraga luar ruang dihentikan', nq: 'kegiatan olahraga luar ruang tidak dihentikan' },
    { p: 'suhu reaktor melampaui ambang aman', np: 'suhu reaktor tidak melampaui ambang aman', q: 'katup pendingin cadangan aktif otomatis', nq: 'katup pendingin cadangan tidak aktif otomatis' },
    { p: 'skor literasi membaca meningkat signifikan', np: 'skor literasi membaca tidak meningkat signifikan', q: 'program pojok baca kelas diperluas', nq: 'program pojok baca kelas tidak diperluas' },
    { p: 'nilai tukar rupiah menguat tiga pekan berturut-turut', np: 'nilai tukar rupiah tidak menguat tiga pekan berturut-turut', q: 'biaya impor bahan baku industri turun', nq: 'biaya impor bahan baku industri tidak turun' },
    { p: 'jaringan serat optik bawah laut tersambung', np: 'jaringan serat optik bawah laut belum tersambung', q: 'latensi internet pulau terluar berkurang drastis', nq: 'latensi internet pulau terluar tidak berkurang drastis' },
    { p: 'mahasiswa menyelesaikan minimal 144 SKS', np: 'mahasiswa belum menyelesaikan minimal 144 SKS', q: 'ia berhak mendaftar sidang tugas akhir', nq: 'ia tidak berhak mendaftar sidang tugas akhir' },
    { p: 'kadar gula darah puasa di atas 126 mg/dL', np: 'kadar gula darah puasa tidak di atas 126 mg/dL', q: 'dokter menyarankan pemeriksaan HbA1c lanjutan', nq: 'dokter tidak menyarankan pemeriksaan HbA1c lanjutan' },
    { p: 'subsidi pupuk tepat sasaran berjalan lancar', np: 'subsidi pupuk tepat sasaran tidak berjalan lancar', q: 'produktivitas panen padi nasional naik', nq: 'produktivitas panen padi nasional tidak naik' },
    { p: 'sistem tiket elektronik diterapkan di pelabuhan', np: 'sistem tiket elektronik tidak diterapkan di pelabuhan', q: 'antrean kendaraan di dermaga terurai cepat', nq: 'antrean kendaraan di dermaga tidak terurai cepat' },
    { p: 'intensitas angin kencang melampaui 35 knot', np: 'intensitas angin kencang tidak melampaui 35 knot', q: 'pelayaran kapal feri ditunda sementara', nq: 'pelayaran kapal feri tidak ditunda sementara' },
    { p: 'audit energi gedung perkantoran dilakukan rutin', np: 'audit energi gedung perkantoran tidak dilakukan rutin', q: 'tagihan listrik bulanan turun minimal 15%', nq: 'tagihan listrik bulanan tidak turun minimal 15%' }
  ];

  // Tipe A: Kontraposisi P -> Q === ~Q -> ~P (12 soal)
  logicPairs.forEach((lp) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Ekuivalensi & Negasi Logika',
        `Pernyataan: "Jika ${lp.p}, maka ${lp.q}."`,
        'Pernyataan di bawah ini yang EKUIVALEN (setara nilai kebenarannya) dengan pernyataan tersebut adalah...',
        `Jika ${lp.nq}, maka ${lp.np}.`,
        [
          `Jika ${lp.q}, maka ${lp.p}.`,
          `Jika ${lp.np}, maka ${lp.nq}.`,
          `${lp.p} dan ${lp.nq}.`,
          `Jika ${lp.nq}, maka ${lp.p}.`
        ],
        `Implikasi P → Q secara logis ekuivalen dengan Kontraposisinya (~Q → ~P), yaitu: "Jika ${lp.nq}, maka ${lp.np}." Bentuk Q → P (konvers) dan ~P → ~Q (invers) tidak ekuivalen dengan P → Q.`,
        'Rumus wajib ekuivalensi implikasi: P → Q ≡ ~Q → ~P (balik posisi DAN negasikan kedua ruas).'
      )
    );
  });

  // Tipe B: Ekuivalensi Disjungsi P -> Q === ~P v Q (12 soal)
  logicPairs.forEach((lp) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Ekuivalensi & Negasi Logika',
        `Diketahui aturan: "Jika ${lp.p}, maka ${lp.q}."`,
        'Bentuk kalimat "ATAU" yang memiliki makna logis SAMA PERSIS dengan aturan di atas adalah...',
        `Kondisi bahwa ${lp.np} atau ${lp.q}.`,
        [
          `Kondisi bahwa ${lp.p} atau ${lp.q}.`,
          `Kondisi bahwa ${lp.p} atau ${lp.nq}.`,
          `Kondisi bahwa ${lp.np} dan ${lp.nq}.`,
          `Kondisi bahwa ${lp.np} atau ${lp.nq}.`
        ],
        `Berdasarkan hukum ekuivalensi implikasi ke disjungsi: (P → Q) ≡ (~P ∨ Q). Artinya, "${lp.np} ATAU ${lp.q}."`,
        'Ubah "Jika P maka Q" menjadi kata "atau" cukup dengan rumus: ~P atau Q.'
      )
    );
  });

  // Tipe C: Negasi / Ingkaran Implikasi ~(P -> Q) === P ^ ~Q (12 soal)
  logicPairs.forEach((lp) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Ekuivalensi & Negasi Logika',
        `Klaim pengelola: "Jika ${lp.p}, maka ${lp.q}."`,
        'Kondisi manakah yang MEMBUKTIKAN bahwa klaim pengelola tersebut SALAH (ingkaran/negasi)?',
        `Terjadi kondisi ${lp.p}, tetapi ${lp.nq}.`,
        [
          `Terjadi kondisi ${lp.np}, sehingga ${lp.nq}.`,
          `Jika ${lp.np}, maka ${lp.nq}.`,
          `Terjadi kondisi ${lp.np}, tetapi ${lp.q}.`,
          `Jika ${lp.nq}, maka ${lp.np}.`
        ],
        `Ingkaran (negasi) dari implikasi ~(P → Q) adalah konjungsi (P ∧ ~Q) tanpa kata "jika": sebab P benar-benar terjadi, TETAPI akibat Q gagal terjadi ("${lp.p}, tetapi ${lp.nq}").`,
        'Hati-hati! Ingkaran "Jika P maka Q" BUKAN "Jika P maka ~Q", melainkan "P terjadi TETAPI ~Q".'
      )
    );
  });

  // =========================================================================
  // BAB 3: PENALARAN INDUKTIF & KAUSALITAS (35 SOAL)
  // =========================================================================
  const kausalCases = [
    {
      fenomena: 'Studi terhadap 1.200 siswa SMA menunjukkan bahwa siswa yang tidur malam minimal 7,5 jam memiliki skor daya ingat kerja 24% lebih tinggi dibandingkan siswa yang tidur kurang dari 6 jam.',
      klaim: 'Tidur cukup membantu proses konsolidasi memori di otak remaja.',
      perkuat: 'Pemindaian gelombang otak membuktikan fase tidur dalam mengaktifkan transfer informasi dari hipokampus ke korteks jangka panjang.',
      perlemah: 'Sebagian besar siswa yang tidur 7,5 jam dalam studi tersebut ternyata sudah mengikuti kursus pelatihan memori intensif sejak SMP.',
      asumsi: 'Kualitas dan durasi tidur berperan langsung pada fungsi kognitif, bukan sekadar kebetulan statistik.'
    },
    {
      fenomena: 'Setelah Pemerintah Kota X memberlakukan jalur khusus sepeda terproteksi sepanjang 35 km, volume kemacetan mobil pribadi di jalan protokol turun 18% dalam enam bulan.',
      klaim: 'Pembangunan jalur sepeda terproteksi mendorong pekerja komuter beralih dari mobil pribadi ke sepeda.',
      perkuat: 'Data survei komuter mencatat kenaikan 42% pengguna sepeda harian yang sebelumnya menggunakan mobil pribadi di rute protokol tersebut.',
      perlemah: 'Penurunan volume mobil di jalan protokol terjadi bersamaan dengan penutupan dua kawasan perkantoran besar yang pindah ke luar kota.',
      asumsi: 'Pengendara mobil bersedia beralih moda apabila keamanan fisik pesepeda di jalan raya terjamin.'
    },
    {
      fenomena: 'Perkebunan kopi di lereng Gunung Y yang menanam pohon penaung lamtoro menghasilkan biji kopi dengan tingkat cacat 30% lebih rendah dibandingkan kebun kopi monokultur terbuka.',
      klaim: 'Pohon penaung menstabilkan suhu mikro sehingga buah kopi matang lebih merata dan tahan hama penggerek.',
      perkuat: 'Pengukuran sensor mikroklimat menunjukkan fluktuasi suhu harian di bawah pohon penaung 4°C lebih stabil dan populasi predator alami hama meningkat.',
      perlemah: 'Kebun kopi berpohon penaung dalam sampel tersebut kebetulan menggunakan varietas bibit unggul tahan hama yang berbeda dari kebun monokultur.',
      asumsi: 'Kondisi lingkungan mikro di sekitar tajuk kopi memengaruhi kualitas pematangan buah kopi.'
    },
    {
      fenomena: 'UMKM kuliner yang mengadopsi pencatatan kas digital mengalami peningkatan rasio persetujuan kredit perbankan sebesar 35% dibandingkan UMKM yang masih mencatat secara manual.',
      klaim: 'Rekam jejak transaksi digital mempermudah bank memverifikasi arus kas riil usaha mikro.',
      perkuat: 'Analis kredit perbankan menyatakan laporan arus kas digital otomatis memangkas waktu verifikasi kelayakan usaha dari 14 hari menjadi 2 hari.',
      perlemah: 'UMKM yang memakai aplikasi kas digital dalam survei tersebut rata-rata sudah memiliki aset agunan tanah yang jauh lebih besar sejak awal.',
      asumsi: 'Transparansi dan keterlacakan riwayat transaksi menjadi indikator penting dalam penilaian risiko kredit bank.'
    },
    {
      fenomena: 'Di Wilayah Pesisir Z, desa-desa yang merestorasi sabuk mangrove selebar minimal 100 meter mengalami kerusakan tambak akibat abrasi 60% lebih kecil saat musim gelombang pasang.',
      klaim: 'Akar napas mangrove efektif meredam energi kinetik gelombang laut sebelum menghantam tanggul tambak.',
      perkuat: 'Uji hidrodinamika pantai membuktikan kerapatan akar mangrove selebar 100 meter menyerap hingga 70% tinggi gelombang pasang.',
      perlemah: 'Desa-desa yang merestorasi mangrove tersebut memang terletak di teluk tertutup yang secara alami terlindung oleh tanjung karang dari ombak besar.',
      asumsi: 'Sabuk vegetasi pantai berkontribusi langsung menahan gempuran fisik gelombang terhadap garis pantai.'
    },
    {
      fenomena: 'Rumah sakit yang menerapkan daftar periksa keselamatan bedah 90 detik sebelum operasi mencatat penurunan komplikasi pascaoperasi sebesar 32% dalam setahun.',
      klaim: 'Verifikasi silang singkat antar-tim medis mencegah kesalahan prosedur dan pemberian dosis profilaksis.',
      perkuat: 'Log audit ruang operasi menunjukkan 88% potensi salah dosis antibiotik praoperasi berhasil terdeteksi tepat saat pembacaan daftar periksa.',
      perlemah: 'Pada tahun yang sama, rumah sakit tersebut mengganti seluruh peralatan bedah lama dengan sistem bedah robotik invasif minimal.',
      asumsi: 'Komunikasi terstandar di ruang operasi mampu menangkap kekeliruan manusia sebelum tindakan medis dimulai.'
    },
    {
      fenomena: 'Sekolah dasar yang mengganti minuman manis kemasan di kantin dengan dispenser air mineral gratis melaporkan penurunan keluhan sakit gigi siswa sebesar 28% dalam dua semester.',
      klaim: 'Pembatasan akses gula cair di lingkungan sekolah menekan pertumbuhan bakteri pembentuk karies gigi anak.',
      perkuat: 'Pemeriksaan pH saliva siswa setelah jam istirahat menunjukkan tingkat keasaman mulut jauh lebih netral dibandingkan sebelum kebijakan berlaku.',
      perlemah: 'Bersamaan dengan kebijakan kantin tersebut, puskesmas setempat baru saja memulai program pelapisan fluoride gratis setiap tiga bulan bagi seluruh siswa.',
      asumsi: 'Konsumsi minuman manis di jam sekolah menyumbang porsi bermakna terhadap paparan gula harian gigi siswa.'
    }
  ];

  // 7 kasus x 5 sudut pertanyaan induktif (Memperkuat, Memperlemah, Asumsi Dasar, Evaluasi Kausalitas, Simpulan Paling Mungkin) = 35 soal!
  kausalCases.forEach((kc) => {
    // 1. Memperkuat argumen
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Penalaran Induktif & Kausalitas',
        `${kc.fenomena}\nPeneliti menyimpulkan: "${kc.klaim}"`,
        'Pernyataan manakah yang PALING MEMPERKUAT simpulan peneliti tersebut?',
        kc.perkuat,
        [
          kc.perlemah,
          'Biaya pelaksanaan program serupa di wilayah lain masih diperdebatkan oleh sejumlah pengamat.',
          'Jumlah responden penelitian pada sepuluh tahun lalu lebih sedikit dibandingkan penelitian terbaru.',
          'Masyarakat umum menyukai berita mengenai inovasi kesehatan dan lingkungan di media sosial.'
        ],
        `Pernyataan yang paling memperkuat harus memberikan bukti mekanisme kausal langsung antara sebab dan akibat pada klaim peneliti. Fakta bahwa "${kc.perkuat}" secara langsung mengonfirmasi mekanisme tersebut.`,
        'Untuk soal MEMPERKUAT, cari opsi yang membuktikan mekanisme langsung bahwa X benar-benar menyebabkan Y.'
      )
    );

    // 2. Memperlemah argumen
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Penalaran Induktif & Kausalitas',
        `${kc.fenomena}\nBerdasarkan data itu, diklaim bahwa: "${kc.klaim}"`,
        'Manakah temuan baru yang PALING MEMPERLEMAH klaim di atas?',
        kc.perlemah,
        [
          kc.perkuat,
          'Penelitian lanjutan di tiga provinsi lain juga menemukan kecenderungan hasil yang serupa.',
          'Metode pengukuran yang digunakan dalam studi tersebut telah terkalibrasi secara baku.',
          'Sebagian partisipan berharap program tersebut tetap dilanjutkan pada tahun depan.'
        ],
        `Cara paling kuat memperlemah klaim sebab-akibat adalah menunjukkan adanya faktor perancu (confounding variable / penyebab alternatif). Fakta bahwa "${kc.perlemah}" menunjukkan hasil positif bisa disebabkan faktor lain, bukan klaim utama.`,
        'Untuk soal MEMPERLEMAH, cari variabel pengganggu (faktor ketiga) yang menjelaskan hasil tanpa melalui sebab yang diklaim.'
      )
    );

    // 3. Asumsi mendasar
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Penalaran Induktif & Kausalitas',
        `${kc.fenomena}\nOleh sebab itu, tim ahli berargumen: "${kc.klaim}"`,
        'Argumen tim ahli tersebut dibangun di atas ASUMSI MENDASAR bahwa...',
        kc.asumsi,
        [
          'Seluruh wilayah di dunia memiliki kondisi demografis yang seratus persen identik.',
          'Tidak diperlukan biaya sama sekali untuk menjalankan intervensi tersebut.',
          'Faktor-faktor di luar penelitian sama sekali tidak pernah berubah sepanjang sejarah.',
          'Hasil penelitian tahun pertama pasti meningkat dua kali lipat setiap bulan berikutnya.'
        ],
        `Asumsi dasar adalah jembatan tak tertulis yang wajib benar agar data pengamatan sah dihubungkan ke simpulan. Tanpa asumsi bahwa "${kc.asumsi}", argumen tim ahli akan runtuh.`,
        'Uji Negasi Asumsi: jika asumsi diingkari dan argumen langsung gugur, itulah asumsi dasarnya!'
      )
    );

    // 4. Informasi tambahan untuk mengevaluasi argumen
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Penalaran Induktif & Kausalitas',
        `${kc.fenomena}\nPengambil kebijakan menyimpulkan: "${kc.klaim}"`,
        'Untuk MENGEVALUASI secara objektif apakah simpulan kausal tersebut valid, pertanyaan manakah yang paling krusial untuk dijawab terlebih dahulu?',
        'Apakah terdapat perubahan faktor eksternal besar lainnya yang terjadi bersamaan pada kelompok yang diamati?',
        [
          'Siapakah nama desainer grafis yang menyusun sampul laporan penelitian tersebut?',
          'Pada hari apa rilis pers hasil penelitian tersebut dibacakan kepada wartawan?',
          'Berapa jumlah halaman daftar pustaka yang dilampirkan pada dokumen ringkasan?',
          'Warna seragam apakah yang dikenakan petugas pengumpul data di lapangan?'
        ],
        `Dalam penalaran induktif kausal, validitas hubungan sebab-akibat bergantung pada ada tidaknya faktor perancu (confounding factor) yang terjadi bersamaan. Menanyakan perubahan faktor eksternal lain secara langsung menguji kemurnian hubungan kausal.`,
        'Evaluasi argumen selalu menguji "apakah ada faktor lain yang ikut bermain di waktu bersamaan?".'
      )
    );

    // 5. Simpulan paling mungkin / berhati-hati (tidak overclaim)
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Penalaran Induktif & Kausalitas',
        kc.fenomena,
        'Pernyataan manakah yang merupakan simpulan induktif PALING MUNGKIN BENAR tanpa melampaui data pada teks?',
        `Terdapat korelasi positif yang konsisten sehingga pendekatan pada studi tersebut berpotensi memberi manfaat serupa pada kondisi sejenis.`,
        [
          'Pendekatan tersebut dijamin seratus persen berhasil menghilangkan seluruh masalah tanpa pengecualian di semua kondisi.',
          'Satu-satunya faktor yang menentukan keberhasilan di seluruh aspek kehidupan hanyalah variabel pada studi tersebut.',
          'Kelompok pembanding dipastikan mengalami kegagalan total akibat menolak seluruh kemajuan ilmu pengetahuan.',
          'Data persentase pada studi tersebut tidak memiliki arti apa pun dalam pengambilan keputusan praktis.'
        ],
        `Simpulan induktif yang kuat wajib proporsional terhadap bukti (menggunakan kata terukur seperti "berkorelasi", "berpotensi", "cenderung") dan menghindari klaim absolut ekstrem ("satu-satunya", "dijamin 100%").`,
        'Hindari opsi ekstrem ("pasti 100%", "satu-satunya", "tidak pernah") pada soal simpulan induktif!'
      )
    );
  });

  // =========================================================================
  // BAB 4: POLA BILANGAN & PENALARAN KUANTITATIF (36 SOAL)
  // =========================================================================
  function uniqueNumericDistractors(ans, candidates) {
    const seen = new Set([Number(ans)]);
    const out = [];
    candidates.forEach((c) => {
      let v = Number(c);
      let step = 3;
      while (seen.has(v)) {
        v += step;
        step += 2;
      }
      seen.add(v);
      out.push(v);
    });
    return out;
  }

  // A. Pola Selisih Bertingkat (12 soal): u_n = a + d0*(n-1) + k*(n-1)*(n-2)/2
  for (let i = 1; i <= 12; i++) {
    seq += 1;
    const a = 2 + i * 2;
    const d0 = 3 + (i % 4);
    const step = 2 + (i % 3);
    const terms = [];
    let cur = a;
    let diff = d0;
    for (let t = 0; t < 6; t++) {
      terms.push(cur);
      cur += diff;
      diff += step;
    }
    const ans = cur; // suku ke-7
    const diffsShown = [];
    for (let t = 0; t < 5; t++) diffsShown.push('+' + (d0 + t * step));
    const nextDiff = d0 + 5 * step;

    items.push(
      packQuestion(
        seq,
        'Pola Bilangan & Penalaran Kuantitatif',
        '',
        `Perhatikan barisan bilangan berikut: ${terms.join(', ')}, ... Bilangan yang tepat untuk mengisi suku berikutnya adalah...`,
        ans,
        uniqueNumericDistractors(ans, [ans - step, ans + step, ans + 2 * step, ans - step - 3]),
        `Cek selisih antar-suku berurutan: ${diffsShown.join(', ')}. Terlihat selisihnya bertambah tetap sebesar +${step} setiap langkah (barisan aritmetika tingkat dua). Maka selisih berikutnya adalah +${nextDiff}, sehingga suku selanjutnya = ${terms[5]} + ${nextDiff} = ${ans}.`,
        'Hitung selisih antar-suku terlebih dahulu; jika selisihnya teratur (+2, +3, dst.), lanjutkan polanya satu langkah.'
      )
    );
  }

  // B. Pola Larik Selang-Seling / Dua Sub-Barisan (12 soal)
  for (let i = 1; i <= 12; i++) {
    seq += 1;
    const oddStart = 4 + i * 3;
    const oddStep = 4 + (i % 5);
    const evenStart = 50 - i * 2;
    const evenStep = 3 + (i % 4);
    // Suku: U1(ganjil), U2(genap), U3(ganjil), U4(genap), U5(ganjil), U6(genap), ditanya U7(ganjil)!
    const u1 = oddStart;
    const u2 = evenStart;
    const u3 = oddStart + oddStep;
    const u4 = evenStart - evenStep;
    const u5 = oddStart + 2 * oddStep;
    const u6 = evenStart - 2 * evenStep;
    const ans = oddStart + 3 * oddStep;

    items.push(
      packQuestion(
        seq,
        'Pola Bilangan & Penalaran Kuantitatif',
        '',
        `Tentukan suku berikutnya dari barisan: ${u1}, ${u2}, ${u3}, ${u4}, ${u5}, ${u6}, ...`,
        ans,
        uniqueNumericDistractors(ans, [evenStart - 3 * evenStep, ans + oddStep, ans - 2, u6 + oddStep]),
        `Barisan ini terdiri atas dua pola selang-seling (loncat 1 suku):\n• Suku ganjil (U1, U3, U5, U7): ${u1}, ${u3}, ${u5}, ... selalu bertambah +${oddStep}.\n• Suku genap (U2, U4, U6): ${u2}, ${u4}, ${u6} selalu berkurang −${evenStep}.\nKarena yang ditanyakan adalah suku ke-7 (urutan ganjil), maka U7 = ${u5} + ${oddStep} = ${ans}.`,
        'Jika angka barisan naik-turun tajam, segera pisahkan suku urutan ganjil (1, 3, 5, 7) dan suku urutan genap (2, 4, 6)!'
      )
    );
  }

  // C. Penalaran Operasi & Tabel Kuantitatif Kontekstual (12 soal)
  for (let i = 1; i <= 12; i++) {
    seq += 1;
    const pA = 3 + (i % 4);
    const pB = 2 + ((i + 1) % 3);
    const x1 = 4 + i;
    const y1 = 2 + (i % 5);
    const z1 = pA * x1 - pB * y1;

    const x2 = 5 + i;
    const y2 = 3 + (i % 4);
    const z2 = pA * x2 - pB * y2;

    const x3 = 7 + i;
    const y3 = 2 + (i % 3);
    const ans = pA * x3 - pB * y3;

    items.push(
      packQuestion(
        seq,
        'Pola Bilangan & Penalaran Kuantitatif',
        `Operasi khusus ◈ didefinisikan dengan pola konsisten berdasarkan dua contoh berikut:\n• ${x1} ◈ ${y1} = ${z1}\n• ${x2} ◈ ${y2} = ${z2}\n(Rumus pola: mengalikan bilangan pertama dengan ${pA}, lalu dikurangi ${pB} kali bilangan kedua).`,
        `Berdasarkan aturan pola operasi tersebut, nilai dari ${x3} ◈ ${y3} adalah...`,
        ans,
        uniqueNumericDistractors(ans, [ans + pB, ans - pA, pA * x3 + pB * y3, ans + 4]),
        `Substitusikan ke dalam pola operasi a ◈ b = ${pA}a − ${pB}b:\n• Uji contoh 1: ${pA}(${x1}) − ${pB}(${y1}) = ${pA * x1} − ${pB * y1} = ${z1} (cocok).\n• Uji contoh 2: ${pA}(${x2}) − ${pB}(${y2}) = ${pA * x2} − ${pB * y2} = ${z2} (cocok).\nMaka ${x3} ◈ ${y3} = ${pA}(${x3}) − ${pB}(${y3}) = ${pA * x3} − ${pB * y3} = ${ans}.`,
        'Uji rumus operasi simbol pada kedua contoh terlebih dahulu sebelum menghitung nilai yang ditanyakan.'
      )
    );
  }

  global.SNBT_BANKS = global.SNBT_BANKS || {};
  global.SNBT_BANKS.PU = items;
})(window);
