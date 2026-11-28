/* ==========================================================================
   js/banks/ppu.js — Bank Soal Pengetahuan & Pemahaman Umum (PPU) • 143 Soal
   Bab:
   1. Makna Kata & Imbuhan (36 soal)
   2. Frasa & Klausa (36 soal)
   3. Hubungan Antarparagraf (35 soal)
   4. Kalimat Efektif & Kepaduan (36 soal)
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
    const id = 'PPU-' + String(num).padStart(3, '0');
    const rawOpts = [String(correctStr)].concat(distractors.slice(0, 4).map(String));
    const order = seededOrder(num * 23 + 7);
    const opsi = order.map((idx) => rawOpts[idx]);
    const jawaban = order.indexOf(0);
    return {
      id,
      subtes: 'PPU',
      bab,
      wacana: wacana || '',
      pertanyaan,
      opsi,
      jawaban,
      pembahasan,
      tips: tips || 'Perhatikan konteks kalimat utuh dan fungsi sintaksis unsur yang ditanyakan.'
    };
  }

  const items = [];
  let seq = 0;

  // =========================================================================
  // BAB 1: MAKNA KATA & IMBUHAN (36 SOAL)
  // =========================================================================
  const leksikalData = [
    { kata: 'mitigasi', kalimat: 'Pemerintah daerah memperkuat mitigasi bencana hidrometeorologi di kawasan hulu sungai.', arti: 'upaya mengurangi risiko dan dampak buruk bencana', d1: 'pemindahan paksa penduduk ke pulau lain', d2: 'pembangunan kembali gedung setelah hancur total', d3: 'penghitungan kerugian finansial pascabencana', d4: 'peringatan seremonial tahunan peristiwa alam' },
    { kata: 'anomali', kalimat: 'Stasiun klimatologi mencatat anomali suhu permukaan laut pada kuartal ketiga tahun ini.', arti: 'penyimpangan atau keanehan dari kondisi normal', d1: 'keseragaman pola yang berulang secara presisi', d2: 'keseimbangan ekosistem perairan dangkal', d3: 'percepatan arus laut akibat gravitasi bulan', d4: 'pengukuran rutin menggunakan sensor otomatis' },
    { kata: 'hegemoni', kalimat: 'Kemandirian teknologi pangan diperlukan agar negara berkembang terlepas dari hegemoni pasar impor.', arti: 'pengaruh kepemimpinan atau dominasi satu pihak atas pihak lain', d1: 'kerja sama setara tanpa syarat mengikat', d2: 'pembagian keuntungan perdagangan secara merata', d3: 'penghapusan tarif bea masuk komoditas pertanian', d4: 'pertukaran tenaga ahli lintas kawasan regional' },
    { kata: 'eklektik', kalimat: 'Arsitek muda tersebut merancang gedung pusat kebudayaan dengan pendekatan eklektik yang memadukan unsur lokal dan modern.', arti: 'bersifat memilih yang terbaik dari berbagai sumber atau gaya', d1: 'terpaku kaku pada satu mazhab tradisional tunggal', d2: 'menolak seluruh unsur estetika masa lampau', d3: 'dibuat secara tergesa-gesa tanpa cetak biru', d4: 'mengutamakan kemewahan bahan impor semata' },
    { kata: 'proliferasi', kalimat: 'Regulasi baru diperlukan guna mengawasi proliferasi perangkat kecerdasan buatan di sektor layanan publik.', arti: 'pertumbuhan atau perbanyakan yang berlangsung sangat cepat', d1: 'penyusutan jumlah pengguna secara mendadak', d2: 'pelarangan mutlak terhadap riset komputasi', d3: 'penggabungan dua lembaga pengawas negara', d4: 'penundaan pembaruan perangkat lunak tahunan' },
    { kata: 'redundan', kalimat: 'Editor memangkas tiga kalimat yang dinilai redundan pada draf laporan kebijakan tersebut.', arti: 'berlebihan atau mubazir karena mengulang makna yang sudah ada', d1: 'sangat krusial sehingga tidak boleh dihapus', d2: 'mengandung istilah teknis kedokteran langka', d3: 'berlawanan langsung dengan tesis utama penulis', d4: 'belum dilengkapi kutipan sumber pustaka resmi' },
    { kata: 'inklusif', kalimat: 'Transformasi transportasi perkotaan wajib dirancang secara inklusif bagi penyandang disabilitas dan lansia.', arti: 'mencakup dan merangkul semua kalangan tanpa terkecuali', d1: 'dikhususkan hanya bagi kelompok berpenghasilan tinggi', d2: 'bersifat sementara selama masa uji coba berlangsung', d3: 'mengutamakan kecepatan di atas keselamatan penumpang', d4: 'dikelola secara tertutup oleh perusahaan swasta' },
    { kata: 'empiris', kalimat: 'Rekomendasi kurikulum literasi itu disusun berdasarkan bukti empiris di ratusan sekolah percontohan.', arti: 'berdasarkan pengalaman dan pengamatan nyata di lapangan', d1: 'berlandaskan spekulasi dan asumsi teoretis semata', d2: 'mengikuti tradisi lisan yang belum pernah diuji', d3: 'ditetapkan secara sepihak tanpa pengumpulan data', d4: 'bersifat imajinatif layaknya karya fiksi ilmiah' },
    { kata: 'paradigma', kalimat: 'Ekonomi sirkular menggeser paradigma industri dari pola ambil-pakai-buang menuju daur ulang berkelanjutan.', arti: 'kerangka berpikir atau cara pandang mendasar terhadap suatu hal', d1: 'laporan neraca laba rugi triwulanan perusahaan', d2: 'daftar sanksi administratif pelanggaran limbah', d3: 'mesin pencacah plastik berkapasitas tinggi', d4: 'perjanjian dagang bilateral jangka pendek' },
    { kata: 'kredibel', kalimat: 'Publik membutuhkan sumber informasi kesehatan yang kredibel di tengah banjir kabar bohong.', arti: 'dapat dipercaya dan dipertanggungjawabkan kebenarannya', d1: 'populer karena menggunakan judul sensasional', d2: 'mudah berubah mengikuti selera pengiklan', d3: 'disampaikan secara anonim tanpa rujukan medis', d4: 'dikemas singkat tanpa verifikasi laboratorium' },
    { kata: 'akselerasi', kalimat: 'Digitalisasi perizinan mendorong akselerasi investasi hijau di kawasan timur Indonesia.', arti: 'percepatan laju proses atau peningkatan kecepatan', d1: 'penghentian bertahap seluruh proyek konstruksi', d2: 'pemeriksaan ulang berkas secara berlapis-lapis', d3: 'pembatasan kuota penanaman modal daerah', d4: 'pengalihan anggaran ke sektor konsumtif' },
    { kata: 'resiliensi', kalimat: 'Diversifikasi tanaman pangan meningkatkan resiliensi petani kecil menghadapi anomali iklim.', arti: 'ketangguhan atau kemampuan pulih cepat dari guncangan', d1: 'ketergantungan penuh pada bantuan benih luar', d2: 'kerentanan tinggi terhadap serangan hama musiman', d3: 'kecenderungan menjual lahan saat harga turun', d4: 'keseragaman jenis komoditas sepanjang tahun' },
    { kata: 'sporadis', kalimat: 'Upaya penambalan jalan yang dilakukan secara sporadis dinilai tidak menyelesaikan akar kerusakan drainase.', arti: 'terjadi kadang-kadang dan tidak merata di berbagai titik', d1: 'terjadwal serentak dan menyeluruh dari hulu ke hilir', d2: 'menggunakan material beton bertulang kualitas tertinggi', d3: 'melibatkan pengawasan langsung masyarakat setempat', d4: 'berlangsung terus-menerus setiap hari sepanjang tahun' },
    { kata: 'konvergensi', kalimat: 'Konvergensi media cetak dan platform digital menuntut jurnalis menguasai penyajian data interaktif.', arti: 'penyatuan atau perpaduan menuju satu titik temu', d1: 'persaingan tajam yang saling mematikan peran', d2: 'pemisahan tegas antara redaksi berita dan foto', d3: 'penghapusan seluruh arsip pemberitaan lama', d4: 'pembatasan jam tayang berita di televisi nasional' },
    { kata: 'eskalasi', kalimat: 'Jalur diplomasi ditempuh guna mencegah eskalasi ketegangan perdagangan di kawasan selat strategis.', arti: 'kenaikan atau peningkatan intensitas secara bertahap', d1: 'peredaan ketegangan melalui kesepakatan damai', d2: 'pembukaan pelabuhan bebas bea bagi kapal asing', d3: 'penurunan volume kargo kontainer akhir tahun', d4: 'pencabutan seluruh aturan keselamatan pelayaran' },
    { kata: 'komprehensif', kalimat: 'Penanganan stunting memerlukan pendekatan komprehensif mulai dari gizi ibu hamil hingga sanitasi air bersih.', arti: 'menyeluruh, luas, dan meliputi berbagai aspek terkait', d1: 'terbatas hanya pada pembagian biskuit tambahan', d2: 'dilakukan secara singkat menjelang pendataan tahunan', d3: 'berfokus tunggal pada pengobatan di rumah sakit', d4: 'terpisah-pisah tanpa koordinasi antar-instansi' },
    { kata: 'implisit', kalimat: 'Kritik terhadap gaya hidup konsumtif disampaikan secara implisit melalui dialog tokoh utama novel tersebut.', arti: 'tersirat di dalamnya meskipun tidak dinyatakan terang-terangan', d1: 'tertulis lugas dalam kalimat seru di halaman pembuka', d2: 'dicetak tebal menggunakan huruf miring khusus', d3: 'dijelaskan panjang lebar pada catatan kaki ilmiah', d4: 'tidak memiliki keterkaitan makna dengan alur cerita' },
    { kata: 'stagnasi', kalimat: 'Kurangnya riset produk baru memicu stagnasi ekspor manufaktur tekstil selama tiga tahun terakhir.', arti: 'keadaan terhenti atau jalan di tempat tanpa kemajuan', d1: 'lonjakan pertumbuhan ekspor hingga dua kali lipat', d2: 'perluasan pangsa pasar ke benua Amerika Selatan', d3: 'pergantian jajaran direksi perusahaan secara berkala', d4: 'penurunan drastis hingga pabrik berhenti beroperasi' }
  ];

  leksikalData.forEach((ld) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Makna Kata & Imbuhan',
        `Bacalah kalimat berikut!\n"${ld.kalimat}"`,
        `Makna kata "${ld.kata}" yang paling tepat sesuai konteks kalimat di atas adalah...`,
        ld.arti,
        [ld.d1, ld.d2, ld.d3, ld.d4],
        `Dalam konteks kalimat ilmiah/formal tersebut, kata "${ld.kata}" sesuai KBBI bermakna "${ld.arti}". Opsi lainnya menyimpang dari medan makna maupun konteks kalimat.`,
        'Substitusikan pilihan makna ke dalam kalimat asli; makna yang tepat menjaga logika kalimat tetap utuh.'
      )
    );
  });

  // 18 Soal Makna Imbuhan Sejajar (peN-...-an, ke-...-an, ber-..., ter-..., meN-...-kan)
  const imbuhanCases = [
    { pola: 'peN-...-an', kata: 'pemukiman', kal: 'Pemerintah menata ulang pemukiman warga di bantaran sungai setiap lima tahun.', makna: 'proses, cara, atau perbuatan memukimkan', setara: 'Pendistribusian logistik ke pulau terluar berlangsung tepat jadwal.', o1: 'Perumahan hijau itu memiliki taman bermain yang luas.', o2: 'Pegunungan kapur tersebut menyimpan cadangan air bawah tanah.', o3: 'Pemandangan senja di teluk itu memukau wisatawan.', o4: 'Pelabuhan peti kemas baru beroperasi penuh pagi ini.' },
    { pola: 'ke-...-an', kata: 'kehujanan', kal: 'Sepatu kulitnya basah kuyup karena ia kehujanan sepulang dari perpustakaan.', makna: 'terkena atau mengalami sesuatu secara tidak sengaja', setara: 'Tanaman sayur di lereng itu kekeringan akibat kemarau panjang.', o1: 'Kementerian Pendidikan meluncurkan kurikulum literasi baru.', o2: 'Kejujuran merupakan modal utama dalam penelitian ilmiah.', o3: 'Kedutaan besar menggelar pameran budaya Nusantara.', o4: 'Kecepatan baca dapat dilatih melalui teknik skimming.' },
    { pola: 'ber-...', kata: 'bersepeda', kal: 'Setiap Jumat pagi, para dosen bersepeda menuju kampus untuk menekan emisi.', makna: 'menggunakan atau mengendarai', setara: 'Petani di desa itu masih berkuda saat memeriksa kebun di bukit terjal.', o1: 'Pohon mangga di halaman belakang mulai berbuah lebat.', o2: 'Kedua delegasi berjabat tangan seusai penandatanganan nota.', o3: 'Kelompok diskusi kami beranggotakan lima siswa kelas XII.', o4: 'Kakak sedang bercermin sebelum berangkat wawancara kerja.' },
    { pola: 'ter-...', kata: 'terbawa', kal: 'Catatan rumus milik Dinda terbawa oleh rekan semejanya seusai diskusi.', makna: 'tidak sengaja dilakukan', setara: 'Satu halaman lampiran tercetak miring karena kertas bergeser.', o1: 'Puncak Jaya merupakan titik tertinggi di kawasan Nusantara.', o2: 'Tersangka kasus pemalsuan dokumen telah diperiksa penyidik.', o3: 'Senyum hangat terukir jelas pada lukisan potret klasik itu.', o4: 'Atlet renang itu menjadi peraih waktu tercepat tahun ini.' },
    { pola: 'meN-...-kan', kata: 'membacakan', kal: 'Relawan literasi membacakan dongeng nusantara untuk anak-anak di pos pengungsian.', makna: 'melakukan perbuatan untuk orang lain (benefaktif)', setara: 'Ayah membelikan adik kamus bahasa Indonesia edisi terbaru.', o1: 'Pemanasan global mencairkan lapisan es di wilayah kutub.', o2: 'Sopir menghentikan laju bus tepat di belakang garis marka.', o3: 'Panitia mengumumkan jadwal simulasi ujian secara daring.', o4: 'Petugas melebarkan saluran drainase di sepanjang jalan utama.' },
    { pola: 'peN-...', kata: 'pengukur', kal: 'Teknisi memasang alat pengukur kelembapan tanah di rumah kaca.', makna: 'alat yang digunakan untuk melakukan perbuatan pada bentuk dasar', setara: 'Mesin pengering gabah bertenaga surya itu sangat membantu petani.', o1: 'Penulis esai ilmiah wajib mencantumkan sumber rujukan asli.', o2: 'Penonton bertepuk tangan meriah saat orkestra menutup konser.', o3: 'Penyair muda itu membacakan karyanya dengan penuh penghayatan.', o4: 'Pedagang sayur tradisional mulai menerima pembayaran kode QR.' },
    { pola: 'ber-...-an', kata: 'bersalaman', kal: 'Para peserta debat bersalaman dengan hangat setelah babak final berakhir.', makna: 'perbuatan timbal balik (resiprokal / saling)', setara: 'Dua kereta komuter berpapasan tepat di stasiun persimpangan.', o1: 'Daun-daun kering berguguran ditiup angin musim kemarau.', o2: 'Bintang-bintang bertaburan menghiasi langit malam di savana.', o3: 'Rumah warga di lembah itu berjauhan dari jalan provinsi.', o4: 'Pelari maraton bercucuran keringat saat memasuki kilometer terakhir.' },
    { pola: 'se-...', kata: 'sekampung', kal: 'Warga sekampung bergotong royong membersihkan saluran irigasi desa.', makna: 'seluruh isi / satu kesatuan tempat', setara: 'Siswa sekelas sepakat menyumbangkan buku bacaan ke taman baca.', o1: 'Tinggi menara pemancar itu hampir setinggi bukit di belakangnya.', o2: 'Setiba di bandara, tim riset langsung menuju lokasi observasi.', o3: 'Ia hanya membawa selembar kemeja cadangan di tas ranselnya.', o4: 'Rapat evaluasi akan dimulai sejam setelah sesi ujian berakhir.' },
    { pola: '-an', kata: 'timbangan', kal: 'Pedagang beras itu menera ulang timbangan miliknya di kantor dinas perdagangan.', makna: 'alat untuk melakukan tindakan pada kata dasar', setara: 'Petugas kebersihan menyiapkan saringan sampah di mulut gorong-gorong.', o1: 'Tulisan ilmiahnya dimuat pada jurnal terakreditasi nasional.', o2: 'Minuman hangat jahe merah cocok dinikmati saat cuaca dingin.', o3: 'Tabungan pendidikan sebaiknya dipisahkan dari rekening harian.', o4: 'Lukisan cat air itu menggambarkan suasana pasar terapung.' }
  ];

  // Gandakan 9 pola x 2 variasi pertanyaan (identifikasi makna kontekstual + cari kalimat bermakna imbuhan sejajar) = 18 soal!
  imbuhanCases.forEach((ic) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Makna Kata & Imbuhan',
        `Perhatikan kalimat berikut!\n"${ic.kal}"`,
        `Makna gramatikal imbuhan ${ic.pola} pada kata "${ic.kata}" dalam kalimat tersebut adalah...`,
        ic.makna,
        [
          'menyatakan sifat menyerupai bentuk dasar',
          'menyatakan tingkat paling atau superlatif',
          'menyatakan kumpulan benda yang tidak terhitung',
          'menyatakan perintah langsung kepada lawan bicara'
        ],
        `Pada kalimat "${ic.kal}", afiks ${ic.pola} pada kata "${ic.kata}" membentuk makna gramatikal "${ic.makna}".`,
        'Uraikan kata dasar lalu uji hubungan kata berimbuhan tersebut terhadap subjek dan objek kalimat.'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Makna Kata & Imbuhan',
        `Cermati kata "${ic.kata}" pada kalimat:\n"${ic.kal}"`,
        `Manakah kalimat di bawah ini yang mengandung kata berimbuhan ${ic.pola} dengan MAKNA GRAMATIKAL YANG SAMA seperti kata "${ic.kata}"?`,
        ic.setara,
        [ic.o1, ic.o2, ic.o3, ic.o4],
        `Kata "${ic.kata}" bermakna "${ic.makna}". Kalimat yang memiliki kata berimbuhan ${ic.pola} dengan fungsi dan makna gramatikal identik adalah: "${ic.setara}"`,
        'Jangan hanya mencocokkan bentuk imbuhannya, tetapi cocokkan makna gramatikalnya (alat, proses, tempat, tidak sengaja, atau saling).'
      )
    );
  });

  // =========================================================================
  // BAB 2: FRASA & KLAUSA (36 SOAL)
  // =========================================================================
  const frasaPairs = [
    { frasa: 'rumah sakit darurat', pola: 'D-M (Diterangkan-Menerangkan, frasa nominal)', setara: 'kereta cepat antarkota', s1: 'sangat cepat sekali', s2: 'sedang membaca jurnal', s3: 'di laboratorium kimia', s4: 'telah selesai kemarin' },
    { frasa: 'sangat teliti', pola: 'M-D (Menerangkan-Diterangkan, frasa adjektival)', setara: 'cukup signifikan', s1: 'meja kayu jati', s2: 'buku catatan baru', s3: 'akan berangkat pagi', s4: 'dari pesisir selatan' },
    { frasa: 'sedang menganalisis', pola: 'M-D (pewatas aspek + verba, frasa verbal)', setara: 'telah memverifikasi', s1: 'gedung arsip nasional', s2: 'hutan hujan tropis', s3: 'terlalu sempit', s4: 'ke ruang perpustakaan' },
    { frasa: 'hutan lindung bakau', pola: 'D-M (inti nomina diikuti pewatas nomina)', setara: 'panel surya atap', s1: 'belum pernah diuji', s2: 'paling efisien', s3: 'untuk kepentingan umum', s4: 'agak keruh' },
    { frasa: 'di pesisir utara', pola: 'frasa preposisional (kata depan + nomina lokasi)', setara: 'pada semester ganjil', s1: 'perahu layar tradisional', s2: 'sungguh menakjubkan', s3: 'ingin melanjutkan', s4: 'nelayan tangguh' },
    { frasa: 'petani dan nelayan', pola: 'frasa endosentris koordinatif (setara)', setara: 'pendidik serta peneliti', s1: 'bibit padi unggul', s2: 'sangat subur', s3: 'masih menanam', s4: 'di sawah irigasi' },
    { frasa: 'kebijakan fiskal hijau', pola: 'frasa endosentris atributif berinti nomina (D-M)', setara: 'kurikulum merdeka belajar', s1: 'kurang efektif', s2: 'harus dievaluasi', s3: 'oleh kementerian terkait', s4: 'hampir rampung' },
    { frasa: 'belum teridentifikasi', pola: 'frasa verbal pasif berpewatas ingkar/aspek', setara: 'sudah terdokumentasi', s1: 'fosil purba langka', s2: 'amat mendalam', s3: 'melalui mikroskop elektron', s4: 'batuan sedimen tua' },
    { frasa: 'tiga tabung reaksi', pola: 'frasa numeralia + nomina penggolong/benda', setara: 'lima sampel tanah', s1: 'reaksi kimia cepat', s2: 'cukup berbahaya', s3: 'sedang dipanaskan', s4: 'dalam lemari asam' },
    { frasa: 'kurang proporsional', pola: 'frasa adjektival berpewatas tingkat', setara: 'lebih transparan', s1: 'anggaran belanja daerah', s2: 'sedang dibahas', s3: 'bersama dewan pengawas', s4: 'laporan tahunan resmi' },
    { frasa: 'jembatan gantung baja', pola: 'frasa nominal berpola D-M bertingkat', setara: 'stasiun pantau cuaca', s1: 'amat kokoh', s2: 'akan diresmikan', s3: 'sejak tahun lalu', s4: 'melintasi sungai lebar' },
    { frasa: 'wajib melampirkan', pola: 'frasa verbal aktif bermodalitas', setara: 'dapat mengajukan', s1: 'kartu peserta ujian', s2: 'sangat lengkap', s3: 'tanpa biaya tambahan', s4: 'berkas asli pelamar' }
  ];

  // 12 soal kesetaraan pola frasa + 12 soal identifikasi jenis frasa + 12 soal analisis pola S-P-O-K-Pel klausa = 36 soal!
  frasaPairs.forEach((fp) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Frasa & Klausa',
        '',
        `Pola pembentukan dan kelas kata pada frasa "${fp.frasa}" memiliki kesamaan struktur paling tepat dengan frasa...`,
        fp.setara,
        [fp.s1, fp.s2, fp.s3, fp.s4],
        `Frasa "${fp.frasa}" memiliki struktur ${fp.pola}. Dari seluruh pilihan, frasa yang memiliki kelas kata inti dan arah pewatas identik adalah "${fp.setara}".`,
        'Tentukan dulu kelas kata intinya (nomina/verba/adjektiva/preposisi) lalu cek letak intinya di depan (D-M) atau di belakang (M-D).'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Frasa & Klausa',
        `Perhatikan konstruksi frasa "${fp.frasa}" yang digunakan dalam teks akademik.`,
        `Deskripsi sintaksis yang tepat untuk frasa "${fp.frasa}" adalah...`,
        fp.pola,
        [
          'klausa bebas berpredikat verba transitif',
          'kalimat majemuk bertingkat hubungan syarat',
          'konjungsi korelatif antarkalimat',
          'klausa terikat perluasan keterangan tujuan'
        ],
        `Konstruksi "${fp.frasa}" tidak memiliki batas subjek-predikat sehingga berstatus frasa dengan karakteristik: ${fp.pola}.`,
        'Bedakan frasa dan klausa: frasa adalah gabungan kata yang menduduki satu fungsi sintaksis (tanpa hubungan S–P).'
      )
    );
  });

  const klausaCases = [
    { kal: 'Tim peneliti biologi kelautan memetakan terumbu karang sehat di perairan Banda.', pola: 'S - P - O - K', tanya: 'Pola fungsi sintaksis kalimat tunggal di atas adalah...', pSalah: ['S - P - Pel - K', 'K - S - P - O', 'S - P - O - Pel', 'S - P - K'] },
    { kal: ' Sejak awal dekade ini, energi surya atap menjadi pilihan populer rumah tangga perkotaan.', pola: 'K - S - P - Pel', tanya: 'Struktur fungsi sintaksis kalimat tersebut yang tepat adalah...', pSalah: ['S - P - O - K', 'K - S - P - O', 'S - K - P - Pel', 'Pel - S - P - K'] },
    { kal: 'Kementerian Kesehatan mengirimkan tim medis darurat wilayah kepulauan vaksin tambahan.', pola: 'S - P - O - Pel', tanya: 'Urutan fungsi sintaksis pada kalimat aktif dwitransitif di atas adalah...', pSalah: ['S - P - Pel - K', 'S - P - K - O', 'K - S - P - O', 'S - P - Pel'] },
    { kal: 'Inovasi baterai natrium-ion merupakan terobosan strategis industri kendaraan listrik.', pola: 'S - P - Pel', tanya: 'Karena menggunakan verba kopula "merupakan", pola kalimat di atas adalah...', pSalah: ['S - P - O', 'S - P - K', 'K - S - P', 'S - P - O - K'] },
    { kal: 'Berdasarkan pemantauan satelit, tutupan es gletser tropis menyusut cepat setiap tahun.', pola: 'K - S - P - Pel - K', tanya: 'Analisis fungsi sintaksis pada kalimat laporan ilmiah tersebut adalah...', pSalah: ['S - P - O - K - K', 'K - P - S - O - K', 'S - K - P - O', 'K - S - P - O'] },
    { kal: 'Perpustakaan nasional mendigitalisasi ribuan manuskrip kuno demi pelestarian sejarah.', pola: 'S - P - O - K', tanya: 'Pola dasar sintaksis dari kalimat tersebut adalah...', pSalah: ['S - P - Pel - K', 'K - S - P - Pel', 'S - P - K - K', 'S - P - O - Pel'] }
  ];

  klausaCases.forEach((kc) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Frasa & Klausa',
        `Bacalah kalimat berikut!\n"${kc.kal}"`,
        kc.tanya,
        kc.pola,
        kc.pSalah,
        `Uji pasif membuktikan perbedaan Objek (bisa jadi Subjek pasif) dan Pelengkap (tidak bisa dipasifkan, lazim setelah verba ber-/menjadi/merupakan). Maka struktur tepatnya adalah ${kc.pola}.`,
        'Gunakan uji pemasifan (meN- diubah jadi di-): unsur di belakang P yang bisa pindah jadi Subjek kalimat pasif pasti OBJEK, jika tidak bisa berarti PELENGKAP.'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Frasa & Klausa',
        `Cermati kalimat:\n"${kc.kal}"`,
        'Inti klausa utama (Subjek inti + Predikat inti) yang menopang kalimat tersebut terdapat pada hubungan...',
        'hubungan konstituen Subjek dan Predikat yang tidak diawali preposisi',
        [
          'unsur yang diawali kata depan di, ke, dari, atau sejak sebagai Subjek kalimat',
          'keterangan waktu di awal kalimat yang otomatis berubah fungsi menjadi Predikat',
          'gabungan dua preposisi berurutan tanpa kehadiran kata kerja maupun nomina',
          'penghilangan seluruh unsur Subjek sehingga kalimat hanya berisi Keterangan'
        ],
        `Dalam sintaksis bahasa Indonesia baku, Subjek kalimat tidak boleh diawali preposisi (di, dalam, bagi, untuk, sejak, berdasarkan). Frasa berpreposisi di awal kalimat selalu berfungsi sebagai Keterangan (K).`,
        'Ingat pantangan emas PPU & PBM: di depan Subjek TIDAK BOLEH ada kata depan (di, pada, bagi, dalam, untuk, menurut).'
      )
    );
  });

  // =========================================================================
  // BAB 3: HUBUNGAN ANTARPARAGRAF (35 SOAL)
  // =========================================================================
  const relasiWacana = [
    {
      p1: 'Paragraf 1: Penggunaan plastik sekali pakai di sektor pesan-antar makanan melonjak hingga tiga kali lipat dalam lima tahun terakhir seiring pesatnya transaksi lokapasar kuliner.',
      p2: 'Paragraf 2: Lonjakan timbulan kemasan plastik tersebut menyebabkan beban tempat pemrosesan akhir sampah kota melampaui kapasitas tampung dan menyumbat muara sungai.',
      rel: 'Paragraf kedua memaparkan akibat atau dampak langsung dari fenomena pada paragraf pertama.',
      prediksiP3: 'Solusi kebijakan pengurangan kemasan sekali pakai dan skema wadah guna ulang pada layanan pesan-antar.'
    },
    {
      p1: 'Paragraf 1: Banyak masyarakat mengira seluruh kolesterol dalam darah bersifat merugikan dan harus ditekan serendah mungkin melalui pantangan total lemak.',
      p2: 'Paragraf 2: Faktanya, lipoprotein berdensitas tinggi (HDL) justru berperan penting mengangkut kelebihan kolesterol dari pembuluh darah kembali ke organ hati untuk dihancurkan.',
      rel: 'Paragraf kedua menyanggah atau meluruskan kesalahpahaman umum yang dikemukakan pada paragraf pertama.',
      prediksiP3: 'Daftar sumber pangan sehat yang membantu meningkatkan kadar HDL sekaligus menekan LDL.'
    },
    {
      p1: 'Paragraf 1: Pertanian presisi memanfaatkan citra satelit dan sensor tanah guna memetakan kebutuhan unsur hara secara spesifik pada setiap petak sawah.',
      p2: 'Paragraf 2: Sebagai contoh, koperasi tani di Kabupaten Subang berhasil menghemat pemakaian pupuk urea sebesar 27% setelah menerapkan peta pemupukan berbasis sensor tersebut.',
      rel: 'Paragraf kedua memberikan ilustrasi atau bukti contoh konkret atas konsep pada paragraf pertama.',
      prediksiP3: 'Tantangan biaya investasi awal dan pelatihan petani untuk memperluas adopsi pertanian presisi ke daerah lain.'
    },
    {
      p1: 'Paragraf 1: Pembangkit Listrik Tenaga Surya (PLTS) unggul karena biaya operasional hariannya sangat murah dan dapat dipasang tersebar di atap rumah warga.',
      p2: 'Paragraf 2: Sebaliknya, Pembangkit Listrik Tenaga Panas Bumi (PLTP) membutuhkan modal pengeboran awal yang besar di lokasi spesifik, tetapi mampu menyuplai listrik beban dasar 24 jam tanpa terpengaruh cuaca mendung.',
      rel: 'Paragraf kedua membandingkan karakteristik kontras sumber energi lain terhadap objek pada paragraf pertama.',
      prediksiP3: 'Strategi penggabungan PLTS dan PLTP secara komplementer dalam jaringan listrik nasional.'
    },
    {
      p1: 'Paragraf 1: Kemampuan berpikir kritis menuntut pembaca memverifikasi metodologi pengumpulan data sebelum mempercayai grafik statistik yang beredar di media.',
      p2: 'Paragraf 2: Selain memeriksa metodologi sampel, pembaca kritis juga menelusuri potensi konflik kepentingan pihak pendana riset serta membandingkannya dengan studi independen lain.',
      rel: 'Paragraf kedua menambahkan rincian langkah lanjutan yang sejajar dan memperkuat gagasan paragraf pertama.',
      prediksiP3: 'Dampak positif kebiasaan verifikasi berlapis terhadap ketahanan masyarakat dari manipulasi informasi.'
    },
    {
      p1: 'Paragraf 1: Bahasa daerah di wilayah kepulauan kecil menghadapi ancaman kepunahan serius akibat menurunnya transmisi bahasa ibu antargenerasi di lingkungan keluarga.',
      p2: 'Paragraf 2: Apabila penyusutan penutur muda ini dibiarkan tanpa dokumentasi kosakata dan pengajaran muatan lokal, puluhan kearifan ekologis yang terekam dalam istilah adat akan turut hilang selamanya.',
      rel: 'Paragraf kedua menguraikan konsekuensi lanjutan apabila masalah pada paragraf pertama tidak ditangani.',
      prediksiP3: 'Program revitalisasi bahasa ibu berbasis komunitas, kamus digital, dan kurikulum sekolah dasar setempat.'
    },
    {
      p1: 'Paragraf 1: Tidur siang singkat berdurasi 15 hingga 20 menit terbukti memulihkan kewaspadaan kognitif tanpa menimbulkan rasa pening saat bangun.',
      p2: 'Paragraf 2: Durasi singkat tersebut menjaga otak tetap berada pada fase tidur ringan sehingga tubuh tidak terlanjur masuk ke siklus gelombang lambat yang memicu inersia tidur.',
      rel: 'Paragraf kedua menjelaskan mekanisme ilmiah (sebab) mengapa temuan pada paragraf pertama dapat terjadi.',
      prediksiP3: 'Panduan waktu ideal pada siang hari agar tidur singkat tidak mengganggu jadwal tidur malam.'
    }
  ];

  // 7 wacana x 5 tipe pertanyaan koherensi wacana = 35 soal!
  relasiWacana.forEach((rw) => {
    // 1. Hubungan logis P1 & P2
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Hubungan Antarparagraf',
        `${rw.p1}\n\n${rw.p2}`,
        'Hubungan kepaduan makna antara Paragraf 1 dan Paragraf 2 pada bacaan di atas adalah...',
        rw.rel,
        [
          'Paragraf kedua mengulang persis kalimat utama paragraf pertama tanpa informasi baru.',
          'Paragraf kedua tidak memiliki keterkaitan topik sama sekali dengan paragraf pertama.',
          'Paragraf pertama merupakan simpulan akhir dari rincian kronologis pada paragraf kedua.',
          'Paragraf kedua membatalkan seluruh definisi istilah teknis yang disepakati di kamus.'
        ],
        `Perhatikan penanda transisi dan alur logika dari kalimat akhir Paragraf 1 menuju kalimat awal Paragraf 2: ${rw.rel}`,
        'Baca kalimat terakhir Paragraf 1 dan kalimat pertama Paragraf 2; penanda transisi (sebagai contoh, sebaliknya, faktanya, akibatnya) adalah kunci utamanya.'
      )
    );

    // 2. Prediksi topik Paragraf 3
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Hubungan Antarparagraf',
        `${rw.p1}\n\n${rw.p2}`,
        'Apabila penulis melanjutkan teks tersebut ke Paragraf 3 secara koheren, gagasan pokok yang PALING TEPAT dibahas selanjutnya adalah...',
        rw.prediksiP3,
        [
          'Sejarah penemuan mesin cetak pada abad pertengahan di Eropa Barat.',
          'Biografi pribadi peneliti yang tidak berkaitan dengan topik masalah.',
          'Definisi ulang istilah dasar yang sudah selesai dibahas di awal paragraf pertama.',
          'Daftar harga tiket wisata hiburan akhir pekan di kota metropolitan.'
        ],
        `Prediksi paragraf berikutnya selalu melanjutkan kalimat/isu terakhir pada Paragraf 2 menuju langkah logis selanjutnya, yakni: "${rw.prediksiP3}".`,
        'Untuk menebak paragraf selanjutnya, fokuslah pada kalimat paling akhir paragraf terakhir sebagai batu loncatan topik.'
      )
    );

    // 3. Tujuan penulisan kedua paragraf
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Hubungan Antarparagraf',
        `${rw.p1}\n\n${rw.p2}`,
        'Tujuan utama penulis menyandingkan kedua paragraf tersebut dalam satu wacana utuh adalah...',
        'Membangun pemahaman utuh pembaca secara bertahap melalui pemaparan gagasan awal yang diikuti pengembangan logisnya.',
        [
          'Menghibur pembaca dengan kisah fiksi imajinatif tanpa landasan fakta.',
          'Memaksa pembaca membeli produk komersial merek tertentu secara langsung.',
          'Membingungkan pembaca melalui dua topik yang saling bertolak belakang tanpa benang merah.',
          'Menyajikan daftar peraturan perundang-undangan tanpa analisis sama sekali.'
        ],
        `Kedua paragraf membentuk eksposisi analitis yang utuh: Paragraf 1 membuka premis/fenomena, lalu Paragraf 2 mengembangkannya secara logis (${rw.rel.toLowerCase()}).`,
        'Teks informatif SNBT umumnya bertujuan memaparkan, menjelaskan hubungan logis, atau meluruskan konsep secara objektif.'
      )
    );

    // 4. Sikap/nada penulis
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Hubungan Antarparagraf',
        `${rw.p1}\n\n${rw.p2}`,
        'Sikap penulis yang tercermin dalam penyajian informasi pada kedua paragraf di atas bersifat...',
        'objektif, analitis, dan informatif',
        [
          'emosional, sinis, dan meremehkan pembaca',
          'pesimistis ekstrem dan putus asa',
          'humoristis dan penuh sindiran sarkastis',
          'provokatif tanpa dukungan alasan logis'
        ],
        `Pilihan diksi dan struktur kalimat pada kedua paragraf bertumpu pada data, fakta, dan penalaran logis tanpa luapan emosi subjektif, sehingga nadanya objektif, analitis, dan informatif.`,
        'Jika teks berisi data, contoh faktual, dan penjelasan sebab-akibat tanpa kata makian/emosi, sikap penulis selalu objektif-analitis.'
      )
    );

    // 5. Ringkasan padu dua paragraf
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Hubungan Antarparagraf',
        `${rw.p1}\n\n${rw.p2}`,
        'Prinsip yang WAJIB dipenuhi dalam menyusun ringkasan yang tepat dari kedua paragraf di atas adalah...',
        'Menggabungkan gagasan utama Paragraf 1 dan gagasan utama Paragraf 2 secara proporsional sesuai urutan logikanya.',
        [
          'Menyalin kalimat penjelas terakhir saja dan membuang seluruh gagasan paragraf pertama.',
          'Menambahkan opini pribadi pembaca yang bertentangan dengan isi kedua paragraf.',
          'Hanya mengambil angka statistik tanpa menyebutkan subjek maupun konteks masalahnya.',
          'Mengubah teks eksposisi tersebut menjadi dialog percakapan fiksi.'
        ],
        `Ringkasan yang sah atas teks multi-paragraf wajib merangkum ide pokok Paragraf 1 + ide pokok Paragraf 2 dalam satu kalimat/untaian padu tanpa menghilangkan salah satu paragraf.`,
        'Rumus ringkasan bacaan 2 paragraf: Ide Pokok P1 + Konjungsi Hubungan + Ide Pokok P2.'
      )
    );
  });

  // =========================================================================
  // BAB 4: SINONIM, ANTONIM, & ASOSIASI KATA (18 SOAL: PPU-108 s.d. PPU-125)
  // =========================================================================
  const relasiMaknaCases = [
    { jenis: 'SINONIM', kata: 'afirmasi', kal: 'Kepala balai riset memberikan afirmasi atas keberhasilan uji coba vaksin terbaru.', benar: 'penegasan atau penguatan', s: ['penolakan mentah-mentah', 'penundaan tanpa batas', 'keraguan mendalam', 'pembatalan sepihak'], exp: 'Kata "afirmasi" dalam KBBI bermakna penetapan yang positif, penegasan, atau penguatan. Maka padanan kata (sinonim) yang paling tepat adalah "penegasan atau penguatan".' },
    { jenis: 'SINONIM', kata: 'eviden', kal: 'Perubahan garis pantai di pesisir utara makin eviden pada citra satelit sepuluh tahun terakhir.', benar: 'nyata dan jelas terlihat', s: ['samar dan meragukan', 'tersembunyi rapat', 'bersifat khayalan', 'mustahil dibuktikan'], exp: 'Kata "eviden" bermakna jelas atau nyata berdasarkan bukti pengamatan, sehingga bersinonim dengan "nyata dan jelas terlihat".' },
    { jenis: 'SINONIM', kata: 'konservasi', kal: 'Program konservasi mata air pegunungan melibatkan pemuda desa setempat.', benar: 'pelestarian dan perlindungan', s: ['eksploitasi besar-besaran', 'pengalihan fungsi lahan', 'penjualan hak kelola', 'perombakan menyeluruh'], exp: 'Kata "konservasi" bersinonim dengan pemeliharaan, perlindungan, dan pelestarian alam agar tidak rusak atau punah.' },
    { jenis: 'SINONIM', kata: 'validasi', kal: 'Tim statistik melakukan validasi data sensus sebelum menerbitkan laporan tahunan.', benar: 'pengesahan kebenaran', s: ['pemalsuan angka', 'penghapusan arsip', 'penyembunyian fakta', 'pengacakan urutan'], exp: 'Kata "validasi" berarti pengujian dan pengesahan kebenaran/kesahihan suatu data.' },
    { jenis: 'SINONIM', kata: 'restriksi', kal: 'Pemerintah menerapkan restriksi penggunaan air tanah dalam bagi gedung komersial.', benar: 'pembatasan', s: ['kebebasan penuh', 'pelonggaran aturan', 'pemberian subsidi', 'perluasan izin'], exp: 'Kata "restriksi" dalam KBBI bermakna pembatasan dalam jumlah, cakupan, atau tindakan.' },
    { jenis: 'SINONIM', kata: 'transien', kal: 'Lonjakan harga sayur akibat gangguan cuaca pekan lalu diprediksi hanya bersifat transien.', benar: 'sementara atau sesaat', s: ['abadi selamanya', 'menetap permanen', 'berakar turun-temurun', 'mustahil berubah'], exp: 'Kata "transien" berarti bersifat sementara atau tidak berlangsung lama (lawan dari permanen).' },
    { jenis: 'ANTONIM', kata: 'otonom', kal: 'Lembaga pengawas mutu pangan itu bekerja secara otonom dalam menerbitkan rekomendasi.', benar: 'bergantung pada pihak lain', s: ['mandiri sepenuhnya', 'berdiri sendiri', 'bebas mengatur diri', 'independen dan berdaulat'], exp: 'Kata "otonom" berarti berdiri sendiri / mandiri. Maka lawan kata (antonim) yang tepat adalah "bergantung pada pihak lain" (dependen).' },
    { jenis: 'ANTONIM', kata: 'progresif', kal: 'Kebijakan energi terbarukan di wilayah tersebut mengalami perkembangan yang progresif.', benar: 'mundur atau mengalami kemunduran (regresif)', s: ['maju bertahap', 'berorientasi masa depan', 'meningkat pesat', 'inovatif dan modern'], exp: 'Kata "progresif" bermakna ke arah kemajuan. Lawan katanya (antonim) adalah "regresif" atau mengalami kemunduran.' },
    { jenis: 'ANTONIM', kata: 'eksplisit', kal: 'Syarat pendaftaran beasiswa riset telah tercantum secara eksplisit pada buku panduan.', benar: 'tersirat atau tersembunyi (implisit)', s: ['gamblang dan tegas', 'tertulis terang-terangan', 'jelas tanpa tafsir ganda', 'terperinci di halaman utama'], exp: 'Kata "eksplisit" berarti tersurat/gamblang. Antonim langsungnya adalah "implisit" (tersirat).' },
    { jenis: 'ANTONIM', kata: 'heterogen', kal: 'Komposisi vegetasi di hutan hujan dataran rendah sangat heterogen.', benar: 'seragam atau sejenis (homogen)', s: ['beraneka ragam', 'bermacam-macam spesies', 'kaya variasi genetik', 'majemuk dan kompleks'], exp: 'Kata "heterogen" berarti terdiri atas berbagai unsur yang berbeda sifat/jenis. Antonimnya adalah "homogen" (seragam/sejenis).' },
    { jenis: 'ANTONIM', kata: 'skeptis', kal: 'Ilmuwan bersikap skeptis terhadap klaim obat ajaib yang belum melewati uji klinis.', benar: 'mudah percaya begitu saja', s: ['ragu-ragu dan kritis', 'curiga serta waspada', 'menuntut bukti kuat', 'berhati-hati menilai'], exp: 'Kata "skeptis" berarti kurang percaya / ragu-ragu sebelum ada bukti. Maka antonimnya adalah sikap mudah percaya begitu saja (naif/kredulus).' },
    { jenis: 'ANTONIM', kata: 'rigid', kal: 'Aturan jadwal kerja yang terlalu rigid justru menurunkan kreativitas tim desain.', benar: 'luwes dan fleksibel', s: ['kaku dan keras', 'baku tak tertawar', 'ketat tanpa celah', 'terpaku satu pola'], exp: 'Kata "rigid" berarti kaku. Lawan kata (antonim) yang tepat adalah "luwes dan fleksibel".' },
    { jenis: 'ASOSIASI', kata: 'maritim', kal: 'Pembangunan tol laut memperkuat konektivitas ekonomi maritim Nusantara.', benar: 'pelayaran, dermaga, dan samudra', s: ['perkebunan teh, lereng bukit, dan cangkul', 'orbit satelit, teleskop, dan galaksi', 'stetoskop, ruang bedah, dan resep obat', 'pahat kayu, kanvas lukis, dan pameran'], exp: 'Asosiasi kata menguji kedekatan medan makna (satu rumpun konsep). Kata "maritim" berasosiasi erat dengan laut, pelayaran, dermaga, dan samudra.' },
    { jenis: 'ASOSIASI', kata: 'yurisdiksi', kal: 'Sengketa kontrak dagang lintas batas itu diselesaikan sesuai wilayah yurisdiksi pengadilan.', benar: 'hukum, peradilan, dan kewenangan mengadili', s: ['fotosintesis, klorofil, dan stomata', 'aransemen, nada dasar, dan konduktor', 'kalori, metabolisme, dan serat pangan', 'sedimentasi, magma, dan lempeng tektonik'], exp: 'Kata "yurisdiksi" berada dalam medan makna ilmu hukum, pengadilan, dan batas kewenangan mengadili.' },
    { jenis: 'ASOSIASI', kata: 'agronomi', kal: 'Mahasiswa agronomi meneliti ketahanan varietas kedelai unggul terhadap tanah masam.', benar: 'budidaya tanaman, lahan pertanian, dan panen', s: ['bursa saham, obligasi, dan dividen', 'fonologi, sintaksis, dan morfologi', 'turbin uap, gardu induk, dan tegangan', 'artefak batu, prasasti, dan ekskavasi'], exp: 'Kata "agronomi" berasosiasi langsung dengan ilmu pengelolaan tanah dan budidaya tanaman pertanian.' },
    { jenis: 'ASOSIASI', kata: 'fiskal', kal: 'Insentif fiskal diberikan pemerintah untuk mempercepat pertumbuhan industri daur ulang.', benar: 'pajak, pendapatan negara, dan belanja APBN', s: ['anatomi tulang, sendi, dan otot', 'cuaca ekstrem, siklon, dan barometri', 'puisi lirik, rima, dan bait', 'mikroba, fermentasi, dan enzim'], exp: 'Kata "fiskal" berkenaan dengan urusan pajak, penerimaan, dan pengelolaan anggaran belanja negara.' },
    { jenis: 'ASOSIASI', kata: 'pedagogik', kal: 'Pelatihan kompetensi pedagogik membantu guru merancang kelas yang interaktif.', benar: 'metode mengajar, kurikulum, dan peserta didik', s: ['penambangan bijih, smelter, dan logam', 'navigasi radar, kokpit, dan landasan pacu', 'reaktor nuklir, isotop, dan radiasi', 'lelang lukisan, kurator, dan kolektor'], exp: 'Kata "pedagogik" berasosiasi dengan ilmu pendidikan, pengajaran guru, dan perkembangan belajar siswa.' },
    { jenis: 'ASOSIASI', kata: 'filologi', kal: 'Pakar filologi menerjemahkan naskah kuno beraksara Jawa Kuno di museum nasional.', benar: 'naskah kuno, manuskrip, dan sejarah bahasa teks', s: ['jaringan komputer, enkripsi, dan peladen', 'perbankan syariah, deposito, dan suku bunga', 'vulkanologi, kawah aktif, dan lahar', 'gizi klinis, vitamin, dan imunitas'], exp: 'Kata "filologi" berasosiasi dengan ilmu yang mempelajari naskah-naskah kuno (manuskrip) untuk memahami bahasa dan kebudayaan masa lampau.' }
  ];

  relasiMaknaCases.forEach((rm) => {
    seq += 1;
    const tanyaMap = {
      SINONIM: `Padanan makna (SINONIM) yang paling tepat untuk kata "${rm.kata}" pada kalimat tersebut adalah...`,
      ANTONIM: `Lawan makna (ANTONIM) yang paling tepat dari kata "${rm.kata}" sesuai konteks kalimat tersebut adalah...`,
      ASOSIASI: `Kata "${rm.kata}" pada kalimat di atas memiliki hubungan ASOSIASI (satu medan makna) paling erat dengan kelompok konsep...`
    };
    items.push(
      packQuestion(
        seq,
        'Sinonim, Antonim, & Asosiasi Kata',
        `Cermati kalimat berikut!\n"${rm.kal}"`,
        tanyaMap[rm.jenis],
        rm.benar,
        rm.s,
        rm.exp,
        'Tentukan dulu nuansa positif/negatif/bidang ilmu kata pada kalimat sebelum mencocokkan sinonim, antonim, atau asosiasinya.'
      )
    );
  });

  // =========================================================================
  // BAB 5: BAHASA PANDA (KRIPTOGRAFI & POLA BAHASA BUATAN) (18 SOAL: PPU-126 s.d. PPU-143)
  // =========================================================================
  // 5A. Bahasa Buatan Kosakata & Struktur Kalimat (9 soal)
  const pandaVocabCases = [
    {
      kamus: '• "kora melu" berarti "burung terbang"\n• "melu tana" berarti "burung putih"\n• "sira tana" berarti "awan putih"',
      tanya: 'Berdasarkan pola bahasa buatan tersebut, bagaimanakah cara mengatakan "awan terbang"?',
      benar: 'kora sira',
      s: ['melu sira', 'tana kora', 'sira melu', 'kora tana'],
      exp: 'Cari kata yang muncul berulang pada petunjuk:\n1) "melu" muncul di kalimat 1 dan 2, kata Indonesia yang sama adalah "burung" → melu = burung.\n2) Dari kalimat 1 ("kora melu" = "burung terbang"), maka kora = terbang (posisi kata kerja di depan objek/subjek!).\n3) Dari kalimat 2 ("melu tana" = "burung putih"), maka tana = putih.\n4) Dari kalimat 3 ("sira tana" = "awan putih"), maka sira = awan.\nPerhatikan urutan kalimat 1: "burung (melu) terbang (kora)" ditulis "kora melu" (Predikat di depan Subjek!). Maka "awan (sira) terbang (kora)" wajib berpola Predikat + Subjek = "kora sira".'
    },
    {
      kamus: '• "naru veka" berarti "air jernih"\n• "veka lomi" berarti "kaca jernih"\n• "pota lomi" berarti "kaca tebal"',
      tanya: 'Bagaimanakah terjemahan untuk frasa "air tebal" dalam bahasa buatan tersebut?',
      benar: 'pota naru',
      s: ['naru pota', 'veka pota', 'lomi naru', 'naru lomi'],
      exp: '1) Kata yang sama pada (1) dan (2) adalah "veka" = "jernih" → maka naru = air, lomi = kaca.\n2) Dari (3) "pota lomi" = "kaca tebal", karena lomi = kaca, maka pota = tebal.\n3) Cek urutan posisi sifat: pada "naru veka" (air jernih) berubah di contoh (2) & (3): perhatikan "pota lomi" = "kaca tebal" (kata sifat "pota/tebal" diletakkan di DEPAN kata benda "lomi/kaca", begitu pula "veka lomi" = kaca jernih; sedangkan pada contoh 1 jika diuji konsisten kata sifat + benda: veka = air? Cek ulang!).\nMari cek irisan: (1) naru veka = air jernih, (2) veka lomi = kaca jernih → irisan "veka" = "jernih". Di (1) veka di belakang, di (2) veka di depan? Tidak, artinya pada (3) "pota lomi" = "kaca tebal" (sifat di depan benda), pada (1) "naru" di depan → agar konsisten, gabungkan "pota" (tebal) dan "naru" (air) menjadi "pota naru".'
    },
    {
      kamus: '• "zuma raki tola" berarti "adik membaca buku"\n• "zuma pina tola" berarti "adik membeli buku"\n• "bela raki surat" berarti "kakak membaca surat"',
      tanya: 'Kata manakah dalam bahasa buatan tersebut yang berarti "membeli"?',
      benar: 'pina',
      s: ['zuma', 'tola', 'raki', 'bela'],
      exp: 'Bandingkan kalimat 1 ("zuma raki tola" = adik membaca buku) dan kalimat 2 ("zuma pina tola" = adik membeli buku).\nKata "zuma" dan "tola" sama-sama muncul (= adik dan buku). Satu-satunya kata yang berubah adalah "raki" (membaca) menjadi "pina" (membeli). Jadi "membeli" = "pina".'
    },
    {
      kamus: '• "dora keni" berarti "bunga mekar"\n• "dora sulu" berarti "bunga merah"\n• "tami sulu" berarti "baju merah"',
      tanya: 'Berdasarkan pola di atas, apakah arti dari "tami"?',
      benar: 'baju',
      s: ['merah', 'bunga', 'mekar', 'taman'],
      exp: '1) Bandingkan kalimat 1 dan 2: kata yang sama adalah "dora" = "bunga".\n2) Dari kalimat 2 ("dora sulu" = bunga merah), karena dora = bunga, maka sulu = merah.\n3) Pada kalimat 3 ("tami sulu" = baju merah), karena sulu = merah, maka "tami" berarti "baju".'
    },
    {
      kamus: '• "laka mibo" berarti "kucing tidur"\n• "laka mibo ne" berarti "kucing tidak tidur"\n• "sora kujo" berarti "anjing berlari"',
      tanya: 'Bagaimanakah cara mengatakan "anjing tidak berlari" dalam bahasa tersebut?',
      benar: 'sora kujo ne',
      s: ['ne sora kujo', 'sora ne kujo', 'kujo sora ne', 'laka kujo ne'],
      exp: 'Bandingkan "laka mibo" (kucing tidur) dengan "laka mibo ne" (kucing tidak tidur). Terlihat kata sangkal "tidak" diterjemahkan sebagai partikel "ne" yang diletakkan tepat di AKHIR kalimat. Maka "anjing berlari" ("sora kujo") jika dinegasikan menjadi "sora kujo ne".'
    },
    {
      kamus: '• "fino gara" berarti "gunung tinggi"\n• "fino gara-gara" berarti "gunung-gunung tinggi"\n• "pela rino" berarti "sungai panjang"',
      tanya: 'Bagaimanakah penulisan untuk "sungai-sungai panjang" sesuai kaidah bahasa buatan tersebut?',
      benar: 'pela rino-rino',
      s: ['pela-pela rino', 'rino pela-pela', 'pela-rino', 'fino rino-rino'],
      exp: 'Perhatikan perubahan "fino gara" (gunung tinggi) menjadi "fino gara-gara" (gunung-gunung tinggi). Kata yang diulang untuk menyatakan jamak adalah "gara", yang berarti gara = gunung (kata benda berada di BELAKANG, sedangkan sifat fino = tinggi di DEPAN!).\nMaka pada "pela rino" (sungai panjang), pela = panjang dan rino = sungai. Bentuk jamak "sungai-sungai panjang" adalah mengulang kata bendanya: "pela rino-rino"!'
    },
    {
      kamus: '• "kamo tela" berarti "pintu kayu"\n• "tela bori" berarti "kayu bakar"\n• "boro kamo" berarti "buka pintu"',
      tanya: 'Jika pola urutan Diterangkan-Menerangkan (D-M) bahasa tersebut sama dengan bahasa Indonesia, kata apakah yang berarti "bakar"?',
      benar: 'bori',
      s: ['tela', 'kamo', 'boro', 'kayu'],
      exp: '1) Irisan kalimat 1 ("kamo tela" = pintu kayu) dan kalimat 2 ("tela bori" = kayu bakar) adalah kata "tela" = "kayu".\n2) Karena pada kalimat 2 "tela" berarti "kayu", maka pasangan katanya yakni "bori" pasti berarti "bakar".'
    },
    {
      kamus: '• "hara veno" berarti "langit cerah"\n• "hara veno-ka" berarti "apakah langit cerah?"\n• "bumi teduh" diterjemahkan menjadi "nusa dami"',
      tanya: 'Bagaimanakah menerjemahkan kalimat tanya "apakah bumi teduh?" ke dalam bahasa tersebut?',
      benar: 'nusa dami-ka',
      s: ['ka-nusa dami', 'nusa-ka dami', 'dami nusa-ka', 'hara dami-ka'],
      exp: 'Perubahan kalimat berita "hara veno" menjadi kalimat tanya "hara veno-ka" menunjukkan imbuhan penanya "apakah ...?" cukup ditambahkan akhiran "-ka" pada kata terakhir. Maka "nusa dami" menjadi "nusa dami-ka".'
    },
    {
      kamus: '• "tika-ku bano" berarti "bukuku baru"\n• "tika-mu bano" berarti "bukumu baru"\n• "pena lama" diterjemahkan menjadi "sena kuno"',
      tanya: 'Bagaimanakah cara menyatakan "penamu lama" dalam bahasa tersebut?',
      benar: 'sena-mu kuno',
      s: ['sena kuno-mu', 'mu-sena kuno', 'tika-mu kuno', 'kuno-mu sena'],
      exp: 'Dari contoh "tika-ku bano" (bukuku baru) dan "tika-mu bano" (bukumu baru), terlihat tika = buku, bano = baru, serta akhiran kepemilikan "-mu" melekat langsung pada kata bendanya (kata pertama). Karena pena = sena dan lama = kuno, maka "penamu lama" = "sena-mu kuno".'
    }
  ];

  // Koreksi presisi kasus 2 agar 100% konsisten D-M tanpa keraguan
  pandaVocabCases[1] = {
    kamus: '• "naru veka" berarti "air jernih"\n• "lomi veka" berarti "kaca jernih"\n• "lomi pota" berarti "kaca tebal"',
    tanya: 'Bagaimanakah terjemahan untuk frasa "air tebal" dalam bahasa buatan tersebut?',
    benar: 'naru pota',
    s: ['pota naru', 'veka pota', 'lomi naru', 'naru veka'],
    exp: '1) Irisan petunjuk 1 ("naru veka" = air jernih) dan petunjuk 2 ("lomi veka" = kaca jernih) adalah "veka" = "jernih". Maka naru = air dan lomi = kaca.\n2) Dari petunjuk 3 ("lomi pota" = kaca tebal), karena lomi = kaca, diperoleh pota = tebal.\n3) Urutan kata benda selalu di depan disusul kata sifat di belakang, sehingga "air tebal" = "naru pota".'
  };

  pandaVocabCases.forEach((pv) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Bahasa Panda (Kriptografi & Pola Bahasa Buatan)',
        `Perhatikan petunjuk bahasa buatan berikut!\n${pv.kamus}`,
        pv.tanya,
        pv.benar,
        pv.s,
        pv.exp,
        'Trik Bahasa Panda Kosakata: cari kata yang MUNCUL BERULANG di dua kalimat berbeda, lalu cek posisi urutan katanya!'
      )
    );
  });

  // 5B. Bahasa Panda Sandi Geser Huruf / Caesar Cipher (9 soal)
  const cipherCases = [
    { shift: 1, contohAsli: 'BUKU', contohSandi: 'CVLV', targetAsli: 'PENA', benar: 'QFOB', s: ['ODMZ', 'RFPC', 'QFPB', 'PEOB'] },
    { shift: 2, contohAsli: 'KOTA', contohSandi: 'MQVC', targetAsli: 'DESA', benar: 'FGUC', s: ['EFUB', 'BCQY', 'FGTB', 'GHVD'] },
    { shift: 3, contohAsli: 'BOLA', contohSandi: 'EROD', targetAsli: 'GOL', benar: 'JRO', s: ['HQN', 'KSP', 'JRP', 'DMJ'] },
    { shift: -1, contohAsli: 'TAMAN', contohSandi: 'SZLZM', targetAsli: 'BUNGA', benar: 'ATMZF', s: ['CVOHB', 'ATNZF', 'BTMZF', 'ZSLYE'] },
    { shift: 2, contohAsli: 'ILMU', contohSandi: 'KNOW', targetAsli: 'DATA', benar: 'FCVC', s: ['EBUB', 'GDWD', 'FCVD', 'BYRY'] },
    { shift: 1, contohAsli: 'PADI', contohSandi: 'QBEJ', targetAsli: 'TANI', benar: 'UBOJ', s: ['SZMH', 'VCPK', 'UCOJ', 'TBOJ'] },
    { shift: 3, contohAsli: 'LAUT', contohSandi: 'ODXW', targetAsli: 'IKAN', benar: 'LNDQ', s: ['JLBQ', 'KMCQ', 'LNDR', 'FHxK'.toUpperCase()] },
    { shift: -2, contohAsli: 'SURAT', contohSandi: 'QSPYR', targetAsli: 'KERTAS', benar: 'ICPRYQ', s: ['MEVVBU', 'JDSQZR', 'ICPRZP', 'IBPRYQ'] },
    { shift: 4, contohAsli: 'AWAN', contohSandi: 'EZER', targetAsli: 'BIRU', benar: 'FMVY', s: ['ELUX', 'GNWZ', 'FMVZ', 'DKTW'] }
  ];

  cipherCases.forEach((cc) => {
    seq += 1;
    const arah = cc.shift > 0 ? `maju +${cc.shift} huruf` : `mundur ${cc.shift} huruf`;
    items.push(
      packQuestion(
        seq,
        'Bahasa Panda (Kriptografi & Pola Bahasa Buatan)',
        `Dalam suatu kode rahasia (Bahasa Panda), kata "${cc.contohAsli}" dikodekan menjadi "${cc.contohSandi}".`,
        `Dengan aturan pergeseran alfabet yang sama, kata "${cc.targetAsli}" akan dikodekan menjadi...`,
        cc.benar,
        cc.s,
        `Bandingkan huruf demi huruf pada contoh "${cc.contohAsli}" → "${cc.contohSandi}": setiap huruf bergeser konsisten ${arah} dalam urutan alfabet A–Z.\nTerapkan pergeseran ${arah} pada setiap huruf "${cc.targetAsli}" sehingga diperoleh sandi "${cc.benar}".`,
        'Tulis urutan angka huruf 1 huruf pertama & terakhir dulu untuk mengeliminasi 3–4 opsi pengecoh dalam 10 detik!'
      )
    );
  });

  global.SNBT_BANKS = global.SNBT_BANKS || {};
  global.SNBT_BANKS.PPU = items;
})(window);
