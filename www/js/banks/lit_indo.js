/* ==========================================================================
   js/banks/lit_indo.js — Bank Soal Literasi Bahasa Indonesia (LBI) • 143 Soal
   Berbasis puluhan wacana teks informatif, sains populer, sosial-ekonomi,
   dan teks sastra utuh dengan soal pemahaman mendalam.
   Bab:
   1. Teks Informatif & Gagasan Pokok (36 soal)
   2. Sains Populer & Evaluasi Fakta (36 soal)
   3. Inferensi & Sikap Penulis (36 soal)
   4. Apresiasi Teks Sastra & Nilai Kehidupan (35 soal)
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
    const id = 'LBI-' + String(num).padStart(3, '0');
    const rawOpts = [String(correctStr)].concat(distractors.slice(0, 4).map(String));
    const order = seededOrder(num * 37 + 19);
    const opsi = order.map((idx) => rawOpts[idx]);
    const jawaban = order.indexOf(0);
    return {
      id,
      subtes: 'LBI',
      bab,
      wacana: wacana || '',
      pertanyaan,
      opsi,
      jawaban,
      pembahasan,
      tips: tips || 'Cocokkan setiap pernyataan opsi langsung terhadap bukti eksplisit dan implisit di dalam wacana.'
    };
  }

  const items = [];
  let seq = 0;

  // =========================================================================
  // KUMPULAN WACANA INFORMATIF & SOSIAL-EKONOMI (9 WACANA UTUH x 4 SOAL = 36 SOAL)
  // =========================================================================
  const infoPassages = [
    {
      wacana: 'Transformasi rantai pasok pangan dingin (cold chain) menjadi kunci utama menekan angka susut panen hortikultura dan perikanan tangkap di negara kepulauan seperti Indonesia. Tanpa fasilitas penyimpanan berpendingin sejak titik pendaratan ikan atau kebun petani, hingga 28 persen komoditas segar mengalami penurunan mutu biologis sebelum tiba di pasar konsumen perkotaan. Sayangnya, ketergantungan fasilitas gudang dingin pada jaringan listrik fosil konvensional membuat biaya operasional di pulau-pulau kecil tergolong mahal.\n\nUntuk menjawab hambatan tersebut, sejumlah koperasi pesisir mulai mengintegrasikan gudang dingin bertenaga surya hibrida dengan material penyimpan perubahan fasa termal. Material termal ini membeku pada siang hari saat radiasi matahari melimpah, lalu menjaga suhu ruang tetap stabil pada 0–4 derajat Celsius sepanjang malam tanpa memerlukan baterai litium berkapasitas besar. Skema ini menurunkan biaya susut hasil tangkapan nelayan sekaligus menjaga harga jual ikan tetap kompetitif.',
      idePokok: 'Integrasi gudang dingin surya berpenyimpan termal mengatasi mahalnya rantai pasok pendingin dan menekan susut mutu komoditas di wilayah kepulauan.',
      faktaSesuai: 'Material penyimpan perubahan fasa termal mempertahankan suhu 0–4°C pada malam hari tanpa ketergantungan pada baterai litium besar.',
      tidakSesuai: 'Seluruh fasilitas penyimpanan dingin di pulau kecil telah lama meninggalkan listrik konvensional sejak puluhan tahun silam.',
      solusiImplikasi: 'Memperluas skema pembiayaan koperasi untuk pengadaan gudang dingin surya termal di sentra produksi perikanan dan hortikultura.'
    },
    {
      wacana: 'Fenomena pulau bahang perkotaan (urban heat island) membuat suhu udara di kawasan pusat bisnis rata-rata 3 hingga 5 derajat Celsius lebih panas dibandingkan wilayah pinggiran bervegetasi. Permukaan aspal gelap dan beton gedung bertingkat menyerap radiasi gelombang pendek matahari sepanjang siang, kemudian memancarkannya kembali sebagai panas gelombang panjang pada malam hari. Kondisi ini memicu lingkaran umpan balik: penggunaan penyejuk ruangan melonjak tajam dan justru membuang panas tambahan ke udara luar.\n\nPendekatan tata ruang modern tidak lagi hanya mengandalkan penanaman pohon di trotoar sempit, tetapi mengombinasikan atap reflektif ber-albedo tinggi, koridor angin kota, dan kebun vertikal pada fasad bangunan. Simulasi mikroklimat di tiga kota tropis menunjukkan bahwa pelapisan atap reflektif yang dipadukan dengan tutupan kanopi pohon minimal 30 persen mampu menurunkan beban listrik pendingin gedung hingga seperlima bagian.',
      idePokok: 'Mitigasi pulau bahang perkotaan memerlukan kombinasi material atap reflektif, tata koridor angin, dan tutupan vegetasi untuk memutus siklus panas kota.',
      faktaSesuai: 'Kombinasi atap reflektif dan tutupan kanopi pohon minimal 30% dapat memangkas beban listrik pendingin gedung sekitar 20%.',
      tidakSesuai: 'Penggunaan penyejuk ruangan secara masif membantu menyerap panas udara luar sehingga suhu jalanan kota menjadi sejuk.',
      solusiImplikasi: 'Mewajibkan standar albedo atap dan proporsi ruang hijau dalam izin bangunan gedung komersial baru.'
    },
    {
      wacana: 'Koperasi petani kakao di Sulawesi Selatan mulai beralih dari penjualan biji kakao mentah tanpa fermentasi menuju produksi biji kakao fermentasi terstandar dan cokelat olahan bernilai tambah. Selama puluhan tahun, ekspor biji kakao tanpa fermentasi membuat petani hanya memperoleh porsi nilai ekonomi kurang dari 10 persen dari harga cokelat batangan di pasar global. Selain harganya rendah, biji nonfermentasi rentan berjamur selama pengiriman laut.\n\nMelalui pelatihan fermentasi kotak kayu bertingkat selama lima hari dan pengeringan rumah surya tertutup, senyawa prekursor aroma cokelat terbentuk sempurna dan kadar keasaman biji menjadi seimbang. Industri cokelat spesialti Eropa dan Jepang bersedia membeli biji kakao fermentasi tersertifikasi tersebut dengan harga premium 30 hingga 45 persen di atas harga komoditas biasa.',
      idePokok: 'Penerapan standar fermentasi dan pengeringan higienis meningkatkan mutu aroma serta nilai tambah ekonomi petani kakao lokal di pasar global.',
      faktaSesuai: 'Proses fermentasi kotak kayu bertingkat selama lima hari membentuk prekursor aroma dan menyeimbangkan keasaman biji kakao.',
      tidakSesuai: 'Biji kakao tanpa fermentasi memiliki daya tahan terhadap jamur yang jauh lebih tinggi dibandingkan biji terfermentasi.',
      solusiImplikasi: 'Mendampingi koperasi petani dalam penyediaan rumah pengering surya dan akses sertifikasi pasar cokelat spesialti.'
    },
    {
      wacana: 'Arsip naskah kuno Nusantara yang ditulis di atas daun lontar, daluang, dan kertas Eropa abad ke-18 menyimpan catatan berharga mengenai pengobatan tradisional, astronomi pertanian, hingga sejarah diplomasi maritim. Namun, kelembapan udara tropis yang tinggi serta keasaman tinta besi mempercepat kerapuhan serat naskah sehingga banyak teks terancam hancur sebelum sempat dialihaksarakan oleh filolog.\n\nProgram penyelamatan naskah kini menggabungkan konservasi fisik bebas asam dengan pencitraan multispektral beresolusi tinggi. Kamera multispektral mampu membaca kembali goresan aksara yang telah pudar atau tertutup noda jamur pada permukaan lontar tanpa menyentuh fisik naskah sama sekali. Citra digital yang dihasilkan kemudian dibuka dalam repositori daring agar dapat diteliti bersama oleh akademisi lintas negara.',
      idePokok: 'Pelestarian naskah kuno Nusantara memadukan konservasi fisik dan pencitraan multispektral guna menyelamatkan serta membuka akses pengetahuan sejarah.',
      faktaSesuai: 'Teknologi pencitraan multispektral dapat memunculkan kembali tulisan pudar pada lontar tanpa kontak fisik yang merusak naskah.',
      tidakSesuai: 'Kelembapan udara tropis yang tinggi justru mengawetkan serat kertas Eropa abad ke-18 dari keasaman tinta besi.',
      solusiImplikasi: 'Mempercepat pelatihan konservator daerah dan digitalisasi koleksi naskah pribadi masyarakat sebelum mengalami kerusakan permanen.'
    },
    {
      wacana: 'Sistem pembayaran lintas batas berbasis kode respons cepat (QR lintas negara) di kawasan Asia Tenggara memungkinkan wisatawan dan pelaku usaha mikro bertransaksi langsung menggunakan mata uang lokal masing-masing. Sebelum interkoneksi ini berjalan, transaksi ritel lintas negara harus melewati jaringan kartu internasional dengan potongan biaya konversi berlapis yang membebani pedagang kecil.\n\nMelalui penyelesaian kurs langsung antarbank sentral mitra, nilai transaksi langsung dikonversi secara transparan pada detik pembayaran tanpa memerlukan penukaran uang kertas dolar sebagai perantara. Kemudahan ini memperluas pasar cendera mata, kuliner lokal, dan jasa transportasi UMKM di destinasi wisata perbatasan.',
      idePokok: 'Interkoneksi pembayaran QR lintas negara memotong biaya konversi mata uang dan memperluas akses transaksi langsung bagi UMKM kawasan Asia Tenggara.',
      faktaSesuai: 'Penyelesaian kurs antarbank sentral memungkinkan transaksi langsung memakai mata uang lokal tanpa perantara uang kertas dolar.',
      tidakSesuai: 'Pedagang kecil diwajibkan membuka rekening mata uang asing di luar negeri agar dapat menerima pembayaran QR lintas batas.',
      solusiImplikasi: 'Memperluas literasi keamanan transaksi digital bagi pedagang mikro di kawasan destinasi wisata.'
    },
    {
      wacana: 'Transportasi perairan pedalaman di Kalimantan dan Sumatra kembali dilirik sebagai jalur logistik rendah emisi untuk mengangkut komoditas curah jarak jauh. Satu rangkaian kapal tunda di sungai besar mampu mengangkut muatan setara dengan seratus truk kontainer darat dengan konsumsi bahan bakar per ton-kilometer kurang dari sepertiganya. Selama dua dekade terakhir, pendangkalan alur sungai dan kurangnya dermaga bongkar muat modern membuat distribusi barang terlalu bertumpu pada jalan raya.\n\nAkibat beban truk berlebih, biaya pemeliharaan jalan lintas provinsi membengkak setiap tahun. Revitalisasi alur pelayaran sungai yang terhubung langsung dengan kereta barang dan pelabuhan laut kini dirancang agar beban jalan raya berkurang drastis sekaligus menekan biaya logistik nasional.',
      idePokok: 'Revitalisasi angkutan sungai terintegrasi menawarkan efisiensi bahan bakar tinggi dan mengurangi beban kerusakan jalan raya lintas provinsi.',
      faktaSesuai: 'Konsumsi bahan bakar per ton-kilometer angkutan sungai kurang dari sepertiga dibandingkan angkutan truk darat untuk muatan setara.',
      tidakSesuai: 'Satu truk kontainer besar mampu mengangkut muatan yang sama banyaknya dengan satu rangkaian kapal tunda sungai.',
      solusiImplikasi: 'Mengintegrasikan pengerukan berkala alur sungai dengan pembangunan dermaga multimoda terhubung rel dan pelabuhan.'
    },
    {
      wacana: 'Kesenjangan keterampilan digital tingkat lanjut masih menjadi tantangan struktural bagi lulusan baru di tengah otomasi industri jasa dan manufaktur. Survei ketenagakerjaan menunjukkan bahwa mayoritas pencari kerja muda telah mahir mengoperasikan media sosial dan aplikasi percakapan, tetapi masih kesulitan dalam pengolahan lembar kerja analitis, keamanan siber dasar, serta pemecahan masalah berbasis data.\n\nLembaga pelatihan vokasi mulai merombak kurikulum dari sekadar pengenalan perangkat lunak perkantoran menuju pembelajaran berbasis studi kasus industri nyata selama enam bulan. Peserta magang terstruktur ditugaskan membersihkan kumpulan data mentah, menyusun dasbor pemantauan stok, dan mempresentasikan rekomendasi efisiensi kepada mentor perusahaan.',
      idePokok: 'Perombakan pelatihan vokasi berbasis proyek data nyata diperlukan untuk menjembatani kesenjangan keterampilan digital tingkat lanjut lulusan muda.',
      faktaSesuai: 'Kemahiran menggunakan media sosial belum otomatis mencerminkan penguasaan pengolahan data analitis yang dibutuhkan industri.',
      tidakSesuai: 'Mayoritas pencari kerja muda sama sekali belum mengenal penggunaan aplikasi percakapan di ponsel pintar.',
      solusiImplikasi: 'Menyelaraskan modul praktik sekolah kejuruan dan perguruan tinggi dengan proyek pengolahan data riil bersama mitra industri.'
    },
    {
      wacana: 'Pengelolaan air hujan skala tapak melalui sumur resapan dangkal, biopori, dan taman hujan (rain garden) berperan ganda mencegah genangan lokal sekaligus mengisi ulang akuifer air tanah dangkal. Di kawasan permukiman padat yang hampir seluruh halamannya tertutup semen kedap air, lebih dari 80 persen air hujan langsung terbuang cepat menjadi limpasan permukaan menuju selokan dalam hitungan menit.\n\nTaman hujan dirancang berupa cekungan tanah berlapis pasir, kompos, dan tanaman berakar serabut dalam yang mampu menahan air limpasan atap selama beberapa jam agar meresap perlahan ke pori tanah. Selain menyaring polutan debu jalanan, infrastruktur hijau mikro ini jauh lebih murah dibangun secara swadaya oleh warga dibandingkan pelebaran gorong-gorong beton raksasa.',
      idePokok: 'Infrastruktur hijau skala tapak seperti taman hujan efektif menahan limpasan permukaan, menyaring polutan, dan memulihkan cadangan air tanah permukiman.',
      faktaSesuai: 'Pada permukiman yang tertutup lapisan kedap air, lebih dari 80% curah hujan langsung berubah menjadi limpasan permukaan.',
      tidakSesuai: 'Taman hujan dirancang menggunakan lantai semen kedap air agar air hujan segera mengalir cepat ke gorong-gorong.',
      solusiImplikasi: 'Memberikan insentif pengurangan pajak bumi bangunan bagi rumah tangga yang menyediakan taman hujan atau sumur resapan aktif.'
    },
    {
      wacana: 'Industri garam rakyat di pesisir Madura dan Nusa Tenggara Timur tengah bertransformasi menggunakan teknologi ulir filter dan geomembran guna memenuhi standar kemurnian garam industri kimia dan pangan olahan. Metode tambak tanah tradisional membuat kristal garam mudah bercampur lumpur serta bergantung penuh pada kemarau panjang, sehingga kadar natrium klorida (NaCl) rata-rata baru berkisar 88–91 persen.\n\nSementara itu, industri pengolahan pangan dan farmasi mensyaratkan kadar NaCl minimal 97 persen dengan kandungan mineral pengotor kalsium dan magnesium yang sangat rendah. Penggunaan alas geomembran hitam kedap air yang dipadukan jalur penguapan berulir mempercepat kristalisasi hingga 30 persen lebih singkat dan menghasilkan garam putih bersih berkadar NaCl di atas 96 persen.',
      idePokok: 'Adopsi teknologi ulir filter dan alas geomembran mempercepat kristalisasi serta mendongkrak kemurnian NaCl garam rakyat mendekati standar industri.',
      faktaSesuai: 'Industri pengolahan pangan dan farmasi membutuhkan garam berkadar NaCl minimal 97% dengan pengotor mineral rendah.',
      tidakSesuai: 'Alas tanah tradisional menghasilkan kristal garam yang lebih cepat kering dan lebih murni dibandingkan alas geomembran hitam.',
      solusiImplikasi: 'Memfasilitasi pencucian dan pemurnian akhir terpusat (washing plant) agar garam rakyat geomembran melampaui ambang NaCl 97%.'
    }
  ];

  // Bab 1: 9 wacana x 4 soal pemahaman informatif = 36 soal!
  infoPassages.forEach((ip) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Teks Informatif & Gagasan Pokok',
        ip.wacana,
        'Gagasan pokok yang merangkum keseluruhan isi wacana di atas secara paling tepat adalah...',
        ip.idePokok,
        [
          ip.tidakSesuai,
          'Perbandingan sejarah kebijakan luar negeri antarnegara maju pada abad ke-19.',
          'Penolakan masyarakat terhadap seluruh bentuk inovasi teknologi terapan di daerah.',
          'Penjelasan rinci mengenai tata cara pengajuan paten internasional bagi peneliti.'
        ],
        `Gagasan pokok bacaan dua paragraf harus mencakup masalah inti pada Paragraf 1 sekaligus solusi/pengembangan utama pada Paragraf 2, yaitu: "${ip.idePokok}"`,
        'Gabungkan inti masalah di paragraf pertama dengan inti solusi di paragraf kedua untuk menemukan gagasan pokok wacana utuh.'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Teks Informatif & Gagasan Pokok',
        ip.wacana,
        'Berdasarkan informasi eksplisit dalam bacaan, pernyataan manakah yang PASTI BENAR?',
        ip.faktaSesuai,
        [
          ip.tidakSesuai,
          'Biaya penerapan solusi baru pada paragraf kedua terbukti sepuluh kali lebih mahal daripada cara lama.',
          'Masalah pada paragraf pertama hanya pernah terjadi di negara beriklim subtropis empat musim.',
          'Penulis menyarankan penghentian seluruh aktivitas produksi masyarakat untuk selamanya.'
        ],
        `Pernyataan "${ip.faktaSesuai}" tercantum secara akurat dan selaras dengan data eksplisit pada paragraf kedua wacana.`,
        'Lakukan pemindaian cepat (scanning) kata kunci dan angka pada opsi terhadap kalimat di dalam teks.'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Teks Informatif & Gagasan Pokok',
        ip.wacana,
        'Manakah pernyataan di bawah ini yang TIDAK SESUAI (bertentangan) dengan isi bacaan tersebut?',
        ip.tidakSesuai,
        [
          ip.faktaSesuai,
          ip.idePokok,
          'Paragraf pertama menguraikan akar persoalan sebelum paragraf kedua menawarkan terobosan solusi.',
          'Inovasi yang dibahas pada bacaan memberikan dampak efisiensi teknis maupun manfaat praktis.'
        ],
        `Pernyataan "${ip.tidakSesuai}" bertolak belakang langsung dengan fakta yang dipaparkan penulis di dalam wacana.`,
        'Hati-hati pada soal "TIDAK SESUAI": cari 1 opsi yang membalikkan fakta atau mengganti kata "menurunkan" menjadi "menaikkan"!'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Teks Informatif & Gagasan Pokok',
        ip.wacana,
        'Langkah tindak lanjut kebijakan yang PALING RELEVAN untuk diterapkan berdasarkan temuan pada bacaan di atas adalah...',
        ip.solusiImplikasi,
        [
          'Mengembalikan seluruh sistem ke metode lama meskipun terbukti menimbulkan kerugian besar.',
          'Melarang akademisi dan koperasi melakukan uji coba efisiensi di lapangan.',
          'Mengabaikan kendala biaya operasional karena dianggap tidak memengaruhi kesejahteraan warga.',
          'Menghapus seluruh standar mutu komoditas dan keselamatan lingkungan yang berlaku.'
        ],
        `Rekomendasi kebijakan yang relevan harus menindaklanjuti solusi yang terbukti efektif di Paragraf 2 guna menyelesaikan masalah di Paragraf 1, yakni: "${ip.solusiImplikasi}"`,
        'Pilih tindak lanjut yang paling logis memperluas solusi pada paragraf kedua tanpa melenceng dari konteks teks.'
      )
    );
  });

  // =========================================================================
  // BAB 2: SAINS POPULER & EVALUASI FAKTA (9 WACANA SAINS x 4 SOAL = 36 SOAL)
  // =========================================================================
  const sciencePassages = [
    {
      wacana: 'Mikrobioma usus manusia dihuni triliunan bakteri komensal yang memfermentasi serat pangan tak tercerna menjadi asam lemak rantai pendek, seperti butirat, propionat, dan asetat. Senyawa butirat berfungsi sebagai sumber energi utama bagi sel-sel epitel dinding usus besar serta memperkuat ikatan antarsel agar toksin bakteri patogen tidak merembes ke aliran darah.\n\nSelain menjaga pertahanan dinding cerna, komunikasi dua arah melalui saraf vagus menghubungkan kondisi mikrobioma usus dengan regulasi neurotransmiter di sistem saraf pusat. Pola makan miskin serat nabati dan konsumsi antibiotik tanpa indikasi medis terbukti memangkas keragaman spesies bakteri penghasil butirat dalam waktu kurang dari satu pekan.',
      mekanisme: 'Bakteri komensal memfermentasi serat pangan menjadi asam lemak rantai pendek seperti butirat yang memberi energi dan memperkuat dinding epitel usus.',
      sebabRusak: 'Rendahnya asupan serat nabati serta penggunaan antibiotik tanpa indikasi medis yang tepat.',
      faktaOpini: 'Senyawa butirat berperan memperkuat ikatan antarsel epitel usus besar guna mencegah rembesan toksin ke aliran darah.',
      simpulanSains: 'Kesehatan saluran cerna berkaitan erat dengan pola asupan serat serta berinteraksi dengan sistem saraf pusat melalui saraf vagus.'
    },
    {
      wacana: 'Baterai ion natrium (sodium-ion) kini muncul sebagai pelengkap strategis baterai ion litium untuk penyimpanan energi stasioner pembangkit surya dan angin. Natrium memiliki kemiripan sifat elektrokimia golongan logam alkali dengan litium, tetapi kelimpahan unsur natrium di kerak bumi dan air laut lebih dari seribu kali lipat dibandingkan litium serta tidak membutuhkan kobalt pada katodanya.\n\nKeunggulan teknis lain baterai ion natrium adalah kemampuannya mempertahankan kinerja arus pelepasan daya pada suhu ekstrem di bawah titik beku hingga minus 20 derajat Celsius. Meski demikian, massa atom natrium yang lebih berat membuat rapat energi per kilogramnya masih sekitar 20–30 persen di bawah baterai litium kelas atas, sehingga lebih ideal untuk gardu listrik darat dan mobil kota jarak pendek.',
      mekanisme: 'Memanfaatkan kelimpahan ion logam alkali natrium tanpa komponen kobalt dengan kestabilan pelepasan daya yang baik pada suhu sangat dingin.',
      sebabRusak: 'Massa atom natrium yang lebih besar menyebabkan rapat energi per satuan beratnya lebih rendah dibandingkan baterai ion litium.',
      faktaOpini: 'Kelimpahan natrium di kerak bumi melampaui seribu kali lipat kelimpahan litium dan katodanya bebas unsur kobalt.',
      simpulanSains: 'Baterai ion natrium sangat prospektif untuk gardu penyimpanan energi stasioner meskipun belum menggantikan litium pada wahana yang menuntut bobot super-ringan.'
    },
    {
      wacana: 'Ritme sirkadian manusia diatur oleh sekelompok sekitar 20.000 neuron pada nukleus suprakiasmatik (SCN) di hipotalamus otak yang menerima sinyal cahaya langsung dari sel ganglion retina mata. Paparan cahaya gelombang pendek berwarna biru (sekitar 460–480 nanometer) pada pagi hari menekan sekresi hormon melatonin dan memicu pelepasan kortisol sehat agar tubuh terjaga penuh.\n\nSebaliknya, menatap layar gawai bercahaya biru terang dua jam menjelang waktu tidur malam mengecoh SCN seolah hari masih siang. Akibatnya, pelepasan hormon melatonin tertunda hingga 90 menit, durasi fase tidur restoratif memendek, dan metabolisme glukosa keesokan paginya menjadi kurang sensitif terhadap insulin.',
      mekanisme: 'Sel ganglion retina meneruskan sinyal cahaya biru ke nukleus suprakiasmatik (SCN) di hipotalamus untuk mengatur waktu sekresi melatonin.',
      sebabRusak: 'Paparan cahaya biru berintensitas tinggi pada malam hari mengecoh SCN sehingga menunda pelepasan hormon melatonin.',
      faktaOpini: 'Paparan cahaya gelombang pendek 460–480 nm menjelang tidur dapat menunda sekresi melatonin hingga 90 menit.',
      simpulanSains: 'Waktu paparan cahaya biru menentukan efek biologisnya: bermanfaat memicu kesiagaan pada pagi hari, tetapi mengganggu kualitas tidur pada malam hari.'
    },
    {
      wacana: 'Metode pengendalian demam berdarah dengue berbasis bakteri simbiotik Wolbachia bekerja bukan dengan membunuh nyamuk dewasa menggunakan racun kimia, melainkan dengan menghambat replikasi virus dengue di dalam tubuh nyamuk Aedes aegypti. Bakteri Wolbachia hidup secara alami di dalam sel lebih dari 60 persen spesies serangga di alam, seperti kupu-kupu dan lalat buah, serta sama sekali tidak menginfeksi manusia maupun vertebrata.\n\nKetika nyamuk jantan dan betina ber-Wolbachia dilepas ke lingkungan permukiman, sifat pewarisan maternal membuat bakteri ini diturunkan otomatis dari induk betina ke generasi keturunannya. Uji klinis acak di Yogyakarta menunjukkan penurunan insiden kasus demam berdarah simtomatik sebesar 77 persen di wilayah pelepasan Wolbachia tanpa mengganggu keseimbangan rantai makanan serangga lokal.',
      mekanisme: 'Bakteri Wolbachia menghambat perbanyakan virus dengue di dalam sel nyamuk Aedes aegypti dan diwariskan secara alami melalui induk betina.',
      sebabRusak: 'Penyemprotan insektisida kimia tunggal berulang kali justru berisiko memicu resistansi nyamuk tanpa menghentikan replikasi virus secara permanen.',
      faktaOpini: 'Uji klinis di Yogyakarta mencatat penurunan kasus demam berdarah simtomatik sebesar 77% pada area pelepasan nyamuk ber-Wolbachia.',
      simpulanSains: 'Teknologi Wolbachia menekan penularan virus dengue secara berkelanjutan tanpa memusnahkan populasi serangga secara kimiawi.'
    },
    {
      wacana: 'Fenomena pengasaman laut (ocean acidification) terjadi karena samudra menyerap sekitar 30 persen emisi karbon dioksida antropogenik dari atmosfer bumi. Ketika gas CO2 larut dalam air laut, terbentuk asam karbonat yang melepaskan ion hidrogen bebas dan mengikat ion karbonat yang seharusnya digunakan organisme laut bercangkang.\n\nMenipisnya ketersediaan ion karbonat di perairan tropis menyulitkan polip karang, kerang mutiara, dan pteropoda mikroskopis membentuk kerangka kalsium karbonat (kalsifikasi). Mengingat pteropoda berada di dasar jejaring makanan laut, gangguan pembentukan cangkang pada skala mikro ini berisiko merambat hingga menurunkan stok ikan pelagis yang menjadi tumpuan perikanan tangkap.',
      mekanisme: 'Pelarutan CO2 atmosfer membentuk asam karbonat yang menurunkan pH laut dan mengurangi ketersediaan ion karbonat pembentuk cangkang.',
      sebabRusak: 'Berkurangnya ion karbonat menghambat proses kalsifikasi organisme bercangkang di dasar rantai makanan laut.',
      faktaOpini: 'Samudra menyerap sekitar 30% emisi karbon dioksida antropogenik yang dilepaskan ke atmosfer.',
      simpulanSains: 'Kenaikan emisi CO2 atmosfer tidak hanya memicu pemanasan udara, tetapi juga mengubah kimia air laut yang mengancam jejaring makanan bahari.'
    },
    {
      wacana: 'Beton penyembuh mandiri (self-healing concrete) dikembangkan insinyur material guna mengatasi retakan rambut mikroskopis pada jembatan dan terowongan bawah air sebelum air garam merembes menimbulkan korosi tulangan baja. Di dalam adukan beton tersebut dicampurkan kapsul lempung mikro berisi spora bakteri alkalifilik Bacillus bersama nutrisi kalsium laktat.\n\nSpora bakteri mampu bertahan dalam kondisi dorman selama puluhan tahun di dalam lingkungan beton yang kering dan sangat basa. Begitu retakan mikro muncul lalu air dan oksigen merembes masuk, spora bakteri aktif berkecambah dan memetabolisme kalsium laktat menjadi endapan mineral batu kapur (kalsium karbonat) yang menutup rapat celah retakan hingga lebar 0,8 milimeter secara otonom.',
      mekanisme: 'Rembesan air mengaktifkan spora bakteri Bacillus di dalam beton untuk mengubah kalsium laktat menjadi endapan kalsium karbonat penutup retakan.',
      sebabRusak: 'Retakan mikro yang dibiarkan terbuka memungkinkan air dan garam merembes memicu karat pada tulangan baja beton.',
      faktaOpini: 'Endapan kalsium karbonat hasil metabolisme bakteri mampu menutup celah retakan beton hingga lebar 0,8 milimeter.',
      simpulanSains: 'Integrasi mikrobiologi ke dalam rekayasa sipil memperpanjang umur pakai infrastruktur dengan mencegah korosi sejak tahap retakan mikro.'
    },
    {
      wacana: 'Fotosintesis buatan (artificial photosynthesis) meniru cara kloroplas daun mengubah air dan karbon dioksida menjadi bahan bakar kimia bersih menggunakan bantuan fotokatalis semikonduktor dan cahaya matahari. Pada sel fotoelektrokimia, foton cahaya mengeksitasi elektron pada permukaan katalis titanium dioksida termodifikasi untuk memecah molekul air (H2O) menjadi gas oksigen dan proton hidrogen.\n\nTahap berikutnya menggabungkan hidrogen hasil pemecahan air tersebut dengan tangkapan gas CO2 industri untuk menghasilkan metanol cair atau gas sintesis yang mudah disimpan dalam tangki standar. Berbeda dari listrik panel surya biasa yang harus segera disalurkan atau disimpan di baterai, bahan bakar surya cair menawarkan kepadatan energi tinggi untuk transportasi kapal laut dan penerbangan jarak jauh.',
      mekanisme: 'Fotokatalis semikonduktor menyerap energi foton matahari untuk memecah molekul air lalu mereaksikannya dengan CO2 menjadi bahan bakar cair.',
      sebabRusak: 'Listrik murni sulit disimpan untuk penerbangan jarak jauh karena keterbatasan kepadatan energi baterai berbobot berat.',
      faktaOpini: 'Sel fotoelektrokimia memanfaatkan foton cahaya untuk mengeksitasi elektron pada katalis guna memecah molekul H2O.',
      simpulanSains: 'Fotosintesis buatan berpotensi mendaur ulang emisi CO2 menjadi bahan bakar cair berdensitas tinggi bagi sektor transportasi berat.'
    },
    {
      wacana: 'Jaringan jamur mikoriza arbuskula membentuk simbiosis mutualisme purba dengan lebih dari 80 persen spesies tumbuhan berpembuluh di daratan. Hifa jamur yang berukuran puluhan kali lebih tipis daripada rambut akar tumbuhan merentang jauh menembus pori-pori mikroskopis tanah untuk menyerap mineral fosfor dan nitrogen yang sulit dijangkau akar biasa.\n\nSebagai imbal balik biologis, tumbuhan inang menyalurkan hingga 20 persen senyawa karbon hasil fotosintesisnya kepada koloni jamur mikoriza tersebut. Penelitian ekologi hutan bahkan mengungkap bahwa jaringan hifa bawah tanah ini menghubungkan perakaran antarpohon bertetangga dan meneruskan molekul sinyal kimia peringatan dini ketika salah satu pohon diserang ulat pemakan daun.',
      mekanisme: 'Hifa mikroskopis mikoriza memperluas penyerapan fosfor dan nitrogen tanah bagi tumbuhan dengan imbalan senyawa karbon hasil fotosintesis.',
      sebabRusak: 'Pengolahan tanah ekstrem dan fungisida berlebih dapat memutus jaringan hifa simbiotik yang membantu penyerapan hara akar.',
      faktaOpini: 'Tumbuhan inang menyalurkan hingga 20% karbon hasil fotosintesisnya kepada jamur mikoriza sebagai pertukaran nutrisi.',
      simpulanSains: 'Jaringan mikoriza bawah tanah tidak sekadar membantu pertukaran nutrisi individu pohon, tetapi juga menopang komunikasi pertahanan ekosistem hutan.'
    },
    {
      wacana: 'Pendinginan radiatif pasif siang hari (daytime passive radiative cooling) merupakan terobosan fisika material yang mampu menurunkan suhu permukaan benda hingga 6 derajat Celsius di bawah suhu udara sekitar meskipun terpapar terik matahari langsung tanpa listrik sepeser pun. Kunci fenomena ini terletak pada lapisan polimer metamaterial berpori nano yang memantulkan lebih dari 96 persen spektrum cahaya matahari sekaligus memancarkan panas termal pada panjang gelombang inframerah 8–13 mikrometer.\n\nRentang panjang gelombang 8–13 mikrometer dikenal sebagai "jendela transparansi atmosfer" karena radiasi panas pada pita ini tidak diserap oleh uap air maupun gas rumah kaca di udara, melainkan langsung lolos menembus atmosfer menuju ruang angkasa yang bersuhu sangat dingin.',
      mekanisme: 'Memantulkan >96% cahaya matahari sekaligus membuang radiasi panas melalui pita inframerah 8–13 mikrometer lurus menembus atmosfer ke angkasa.',
      sebabRusak: 'Material atap biasa gagal mendingin sendiri pada siang hari karena menyerap cahaya tampak dan memancarkan panas pada gelombang yang tertahan atmosfer.',
      faktaOpini: 'Panjang gelombang inframerah 8–13 mikrometer disebut jendela transparansi atmosfer karena radiasinya lolos langsung menuju ruang angkasa.',
      simpulanSains: 'Rekayasa optik skala nano memungkinkan pembuangan panas pasif tanpa konsumsi daya listrik dengan memanfaatkan jendela spektrum atmosfer bumi.'
    }
  ];

  // Bab 2: 9 wacana sains x 4 soal evaluasi mendalam = 36 soal!
  sciencePassages.forEach((sp) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Sains Populer & Evaluasi Fakta',
        sp.wacana,
        'Berdasarkan penjelasan ilmiah pada bacaan, bagaimana mekanisme kerja utama fenomena/teknologi yang dibahas?',
        sp.mekanisme,
        [
          'Mengandalkan pembakaran bahan bakar batu bara bersuhu tinggi secara terus-menerus.',
          'Menghilangkan seluruh hukum kekekalan energi tanpa melibatkan interaksi molekul.',
          'Bekerja semata-mata melalui sugesti psikologis tanpa proses fisika maupun biokimia.',
          'Membutuhkan gravitasi nol di luar angkasa agar reaksi dasar dapat berlangsung.'
        ],
        `Teks memaparkan secara rinci mekanisme ilmiahnya, yakni: ${sp.mekanisme}`,
        'Telusuri urutan kata kerja proses ilmiah di dalam teks (misal: menyerap → memecah → menghasilkan).'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Sains Populer & Evaluasi Fakta',
        sp.wacana,
        'Berdasarkan wacana di atas, faktor kendala atau pemicu gangguan yang disoroti penulis adalah...',
        sp.sebabRusak,
        [
          'Kelebihan pasokan oksigen murni di lapisan stratosfer kutub utara.',
          'Larangan publikasi hasil uji laboratorium oleh seluruh universitas dunia.',
          'Tidak tersedianya alat ukur suhu dan massa di laboratorium modern.',
          'Ketiadaan sinar matahari sama sekali di wilayah garis khatulistiwa.'
        ],
        `Sesuai analisis pada bacaan, keterbatasan atau faktor pemicu masalahnya adalah: "${sp.sebabRusak}"`,
        'Perhatikan kalimat yang diawali penanda kontras atau kausal negatif seperti "meski demikian", "akibatnya", atau "pola ... memangkas".'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Sains Populer & Evaluasi Fakta',
        sp.wacana,
        'Manakah di antara pernyataan berikut yang berstatus sebagai FAKTA TERUKUR sesuai teks bacaan?',
        sp.faktaOpini,
        [
          'Teknologi ini merupakan penemuan paling indah dan paling sempurna sepanjang peradaban manusia.',
          'Rasanya semua orang pasti akan langsung terpesona melihat keajaiban mikroskopis tersebut.',
          'Menurut perkiraan sepihak tanpa data, metode ini mungkin saja membosankan bagi sebagian kalangan.',
          'Sebaiknya seluruh cabang ilmu pengetahuan lain ditutup dan digantikan oleh satu topik ini saja.'
        ],
        `Kalimat fakta berisi data kuantitatif atau proses objektif yang dapat diverifikasi sebagaimana tertulis pada teks: "${sp.faktaOpini}". Empat opsi lainnya mengandung kata sifat penilaian subjektif (paling indah, rasanya, sebaiknya).`,
        'Bedakan Fakta vs Opini: Fakta memuat ukuran/proses terverifikasi, sedangkan Opini memuat kata subjektif (sebaiknya, paling indah, mungkin, seharusnya).'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Sains Populer & Evaluasi Fakta',
        sp.wacana,
        'Simpulan sintesis yang PALING TEPAT ditarik dari keseluruhan isi artikel sains populer tersebut adalah...',
        sp.simpulanSains,
        [
          'Seluruh metode konvensional sudah tidak pernah dipakai lagi di satu pun negara di dunia.',
          'Ilmu pengetahuan alam tidak memiliki manfaat praktis bagi kehidupan masyarakat sehari-hari.',
          'Setiap penemuan baru selalu bebas dari keterbatasan fisik maupun tantangan penerapan.',
          'Fenomena alam yang dibahas hanya terjadi satu kali setiap seribu tahun.'
        ],
        `Sintesis wacana mengaitkan mekanisme ilmiah di Paragraf 1 dengan implikasi/konteks penerapan di Paragraf 2: "${sp.simpulanSains}"`,
        'Simpulan sains yang baik merangkum manfaat sekaligus batas penerapannya secara berimbang sesuai teks.'
      )
    );
  });

  // =========================================================================
  // BAB 3: INFERENSI & SIKAP PENULIS (9 WACANA OPINI-ANALITIS x 4 SOAL = 36 SOAL)
  // =========================================================================
  const inferPassages = [
    {
      wacana: 'Perlombaan membangun gedung pencakar langit berkaca penuh di kota-kota beriklim khatulistiwa patut ditinjau ulang secara kritis. Desain fasad kaca tertutup yang ditiru bulat-bulat dari arsitektur kota beriklim dingin di belahan bumi utara memang tampak futuristik di brosur properti, tetapi mengubah interior gedung menjadi rumah kaca penyimpan panas luar biasa sepanjang tahun.\n\nPadahal, arsitektur vernakular Nusantara sejak berabad-abad lalu telah mengajarkan kearifan tritisan lebar, kisi-kisi ventilasi silang, dan orientasi bangunan yang meminimalkan paparan matahari barat. Memadukan prinsip teduh arsitektur tropis dengan rekayasa struktur modern bukanlah langkah mundur, melainkan bentuk kecerdasan ekologis yang menghemat energi puluhan tahun ke depan.',
      inferensi: 'Gedung berkaca tertutup tanpa pelindung panas di wilayah tropis membutuhkan energi pendinginan buatan yang sangat boros.',
      sikap: 'Kritis terhadap peniruan buta arsitektur nontropis dan apresiatif terhadap pengadaptasian prinsip arsitektur tropis Nusantara.',
      audiens: 'Arsitek, pengembang properti, dan perencana tata bangunan perkotaan di wilayah tropis.',
      maknaUngkapan: 'Meniru desain luar secara mentah tanpa menyesuaikan karakteristik iklim lokal.'
    },
    {
      wacana: 'Kemudahan membeli pakaian murah berganti tren setiap pekan (ultra-fast fashion) telah menggeser cara pandang konsumen terhadap sandang dari barang tahan lama menjadi komoditas sekali pakai. Di balik harga sehelai kemeja sintetis yang setara segelas kopi, tersembunyi konsumsi ribuan liter air pencelupan tekstil serta pelepasan serat mikroplastik poliester setiap kali pakaian tersebut dicuci.\n\nTanggung jawab mengatasi gunungan limbah tekstil tentu tidak adil jika hanya dibebankan pada rasa bersalah konsumen individu. Produsen busana global wajib dituntut menerapkan desain pakaian berserat kuat yang mudah didaur ulang serta membuka transparansi jejak lingkungan pada setiap label produknya.',
      inferensi: 'Harga jual ritel pakaian ultra-fast fashion belum mencerminkan ongkos kerusakan ekologis yang ditimbulkan proses produksinya.',
      sikap: 'Prihatin terhadap dampak ekologis limbah tekstil dan tegas menuntut akuntabilitas produsen industri mode.',
      audiens: 'Konsumen produk busana, pelaku industri tekstil, serta pembuat regulasi lingkungan.',
      maknaUngkapan: 'Harga jualnya tampak sangat murah di kasir, tetapi menyembunyikan dampak pencemaran lingkungan yang besar.'
    },
    {
      wacana: 'Kebiasaan merangkum buku atau kuliah menggunakan bantuan kecerdasan buatan dalam satu klik memang menghemat waktu, tetapi menyimpan jebakan kognitif yang jarang disadari pelajar: ilusi kompetensi. Ketika seseorang membaca ringkasan rapi buatan mesin, otaknya merasa seolah-olah telah menguasai materi tersebut hanya karena kalimatnya terdengar familier dan mengalir lancar.\n\nIlmu kognitif justru menunjukkan bahwa pemahaman mendalam baru terbentuk melalui "kesulitan yang produktif"—yakni saat pelajar berjuang menyusun peta konsep dengan kalimatnya sendiri, menguji ingatan tanpa melihat catatan, dan mengoreksi letak kekeliruannya. Alat bantu AI seharusnya diposisikan sebagai lawan diskusi penguji pemahaman, bukan pengganti proses berpikir itu sendiri.',
      inferensi: 'Pelajar yang hanya membaca ringkasan instan buatan mesin berisiko kesulitan saat menghadapi soal aplikasi yang menuntut penalaran mandiri.',
      sikap: 'Waspada dan reflektif agar teknologi kecerdasan buatan digunakan secara bijak tanpa mematikan daya pikir mandiri pelajar.',
      audiens: 'Pelajar, mahasiswa, dan pendidik yang memanfaatkan teknologi digital dalam proses belajar.',
      maknaUngkapan: 'Perasaan semu seolah sudah paham materi padahal otak belum benar-benar mengolah dan menguasainya.'
    },
    {
      wacana: 'Pariwisata massal yang hanya mengejar rekor jumlah kunjungan wisatawan di pulau-pulau konservasi kecil sering kali berujung pada ironi: merusak daya tarik alam yang justru menjadi alasan wisatawan datang. Antrean perahu motor di atas terumbu dangkal, krisis air tawar bagi warga lokal akibat sedotan hotel, hingga timbulan sampah kemasan menjadi gejala melampaui daya dukung lingkungan.\n\nMenggeser orientasi menuju pariwisata berkualitas berbasis kuota kunjungan harian dan durasi tinggal lebih lama justru memberikan pendapatan bersih daerah yang lebih berkelanjutan. Wisatawan minat khusus bersedia membayar tarif konservasi lebih tinggi demi menikmati ekosistem laut yang tetap utuh serta berinteraksi hormat dengan budaya masyarakat lokal.',
      inferensi: 'Jumlah kepala wisatawan yang melimpah tidak selalu berbanding lurus dengan kelestarian ekosistem maupun kesejahteraan warga pulau.',
      sikap: 'Kritis terhadap eksploitasi wisata massal dan mendukung model pariwisata berkelanjutan berbasis daya dukung.',
      audiens: 'Dinas pariwisata daerah, pengelola kawasan konservasi, dan pelaku usaha wisata bahari.',
      maknaUngkapan: 'Batas kemampuan maksimum lingkungan alam dalam menampung aktivitas manusia tanpa mengalami kerusakan.'
    },
    {
      wacana: 'Di tengah derasnya arus informasi pendek berdurasi lima belas detik, kemampuan membaca teks panjang secara utuh kini berubah menjadi keunggulan kompetitif yang langka. Potongan video kilat memang efektif memantik rasa ingin tahu awal, tetapi formatnya yang serba terpotong kerap menyederhanakan persoalan publik yang rumit menjadi sekadar hitam-putih pemicu emosi.\n\nMembaca esai mendalam atau laporan investigasi melatih ketahanan atensi untuk menimbang berbagai sudut pandang, memeriksa konteks sejarah, dan menahan diri dari penghakiman tergesa-gesa. Generasi muda tidak perlu memusuhi media pendek, tetapi wajib merawat "otot baca panjang" agar tidak mudah terombang-ambing oleh potongan narasi sepotong-sepotong.',
      inferensi: 'Konsumsi konten super-pendek secara eksklusif berpotensi menurunkan ketahanan fokus dan kedalaman analisis seseorang terhadap isu kompleks.',
      sikap: 'Berimbang dan persuasif mengajak generasi muda tetap melatih kebiasaan membaca mendalam di era media pendek.',
      audiens: 'Generasi muda pengguna media digital, pendidik literasi, dan pembaca umum.',
      maknaUngkapan: 'Kemampuan dan ketahanan fokus pikiran yang terlatih untuk mencerna bacaan panjang secara mendalam.'
    },
    {
      wacana: 'Program penanaman jutaan bibit pohon seremonial yang kerap diliput meriah setiap peringatan hari lingkungan sering kali berhenti pada angka jumlah bibit yang ditanam, bukan jumlah pohon yang benar-benar tumbuh hidup tiga tahun kemudian. Tanpa pemeliharaan penyulaman, pelindung ternak, dan kesesuaian spesies lokal dengan jenis tanah, sebagian besar bibit mati mengering pada musim kemarau pertama.\n\nKeberhasilan penghijauan semestinya diukur melalui audit tingkat sintasan (kelangsungan hidup) pohon dan keterlibatan ekonomi warga sekitar hutan. Ketika warga dilibatkan menanam pohon serbaguna penghasil buah, getah, atau madu hutan tanpa menebang batangnya, masyarakat memiliki insentif nyata untuk menjaga pohon tersebut tetap tumbuh puluhan tahun.',
      inferensi: 'Angka klaim jumlah penanaman bibit pada acara seremonial belum tentu mencerminkan penambahan tutupan hutan nyata di lapangan.',
      sikap: 'Kritis-konstruktif terhadap seremonialisme penghijauan dan menawarkan tolok ukur keberhasilan berbasis perawatan nyata.',
      audiens: 'Penyelenggara program penghijauan, instansi kehutanan, dan lembaga sosial lingkungan.',
      maknaUngkapan: 'Persentase bibit pohon yang berhasil bertahan hidup dan tumbuh sehat setelah melewati periode waktu tertentu.'
    },
    {
      wacana: 'Perdebatan mengenai transportasi ramah lingkungan sering kali terjebak pada pergantian mesin mobil pribadi dari bensin ke baterai listrik semata. Meskipun mobil listrik menghilangkan emisi knalpot di jalan raya, seratus mobil listrik yang ditumpangi masing-masing satu orang tetap membutuhkan luas ruang aspal dan lahan parkir yang sama persis dengan seratus mobil berbahan bakar fosil.\n\nKota yang benar-benar layak huni dan rendah karbon menempatkan pejalan kaki, pesepeda, serta angkutan umum massal rel dan bus listrik di puncak piramida prioritas jalan raya. Elektrifikasi kendaraan pribadi tetap bermanfaat, tetapi harus berjalan beriringan dengan pembatasan ketergantungan pada kendaraan bermotor perorangan.',
      inferensi: 'Mengganti seluruh mobil bensin menjadi mobil listrik pribadi tanpa membenahi angkutan umum tidak akan menyelesaikan masalah kemacetan ruang jalan kota.',
      sikap: 'Analitis dan objektif mengingatkan bahwa solusi mobilitas perkotaan menuntut prioritas angkutan publik, bukan sekadar elektrifikasi mobil pribadi.',
      audiens: 'Perencana transportasi kota, pembuat kebijakan energi, dan masyarakat pengguna jalan.',
      maknaUngkapan: 'Urutan keutamaan alokasi ruang jalan yang mendahulukan pejalan kaki dan angkutan massal di atas kendaraan pribadi.'
    },
    {
      wacana: 'Kemajuan telemedisin telah memudahkan warga di daerah kepulauan berkonsultasi dengan dokter spesialis di rumah sakit pusat hanya melalui layar ponsel pintar. Keluhan awal penyakit kulit, pemantauan tekanan darah rutin, hingga pembacaan hasil laboratorium kini dapat ditangani cepat tanpa mengharuskan pasien menempuh perjalanan kapal laut berjam-jam.\n\nKendati demikian, layanan konsultasi jarak jauh tidak boleh dijadikan alasan untuk menunda pemerataan fasilitas puskesmas rawat inap dan tenaga medis fisik di daerah terpencil. Tindakan kegawatdaruratan obstetri, bedah trauma, maupun imunisasi tetap membutuhkan sentuhan tangan tenaga kesehatan dan ketersediaan alat medis nyata di tempat pasien berada.',
      inferensi: 'Telemedisin efektif sebagai pelengkap layanan konsultasi dan pemantauan, tetapi tidak dapat menggantikan kehadiran fisik fasilitas darurat medis di daerah.',
      sikap: 'Apresiatif terhadap manfaat telemedisin sekaligus mengingatkan pentingnya pemerataan infrastruktur kesehatan fisik.',
      audiens: 'Kementerian kesehatan, pemerintah daerah kepulauan, dan pengelola layanan kesehatan digital.',
      maknaUngkapan: 'Pelayanan konsultasi dan pemantauan medis jarak jauh memanfaatkan teknologi telekomunikasi.'
    },
    {
      wacana: 'Sistem penilaian kinerja riset yang terlalu mendewakan kuantitas jumlah publikasi tahunan mendorong sebagian akademisi memecah satu penelitian utuh menjadi banyak artikel tipis demi mengejar angka kredit. Akibatnya, energi intelektual habis untuk urusan administratif penerbitan, sementara persoalan nyata di sekitar kampus—seperti tata kelola air desa atau pascapanen petani—kurang mendapat solusi aplikatif.\n\nMenggeser bobot evaluasi riset dari sekadar hitungan jumlah judul menuju kualitas dampak keilmuan dan kemanfaatan solusi lapangan akan mengembalikan marwah perguruan tinggi. Satu penelitian mendalam multi-tahun yang berhasil diterapkan masyarakat jauh lebih bernilai dibandingkan sepuluh makalah seragam yang hanya tersimpan di laci arsip.',
      inferensi: 'Tekanan target kuantitas publikasi yang berlebihan dapat menurunkan kedalaman mutu riset serta relevansi kontribusi praktis perguruan tinggi.',
      sikap: 'Kritis-evaluatif terhadap orientasi kuantitas semata dan mendukung penilaian riset berbasis kualitas dampak.',
      audiens: 'Regulator pendidikan tinggi, pimpinan universitas, dan kalangan dosen peneliti.',
      maknaUngkapan: 'Kehormatan, martabat, dan jati diri luhur lembaga perguruan tinggi sebagai pusat solusi ilmu pengetahuan.'
    }
  ];

  // Bab 3: 9 wacana x 4 soal (Inferensi tersirat, Sikap penulis, Sasaran pembaca, Makna ungkapan kontekstual) = 36 soal!
  inferPassages.forEach((inf) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Inferensi & Sikap Penulis',
        inf.wacana,
        'Simpulan tersirat (inferensi) yang PALING TEPAT ditarik dari pemaparan penulis pada bacaan di atas adalah...',
        inf.inferensi,
        [
          'Penulis menolak seluruh perkembangan ilmu pengetahuan dan teknologi modern tanpa terkecuali.',
          'Masalah yang diangkat dalam bacaan mustahil diperbaiki oleh manusia sampai kapan pun.',
          'Seluruh masyarakat sudah sepakat seratus persen sehingga tidak diperlukan evaluasi kebijakan.',
          'Faktor biaya ekonomi sama sekali tidak pernah disinggung baik secara langsung maupun tersirat.'
        ],
        `Inferensi ditarik dari hubungan logis fakta-fakta di dalam teks meskipun tidak ditulis kata per kata secara harfiah: "${inf.inferensi}"`,
        'Inferensi = kesimpulan logis tak tertulis yang pasti benar berdasarkan premis-premis di dalam teks.'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Inferensi & Sikap Penulis',
        inf.wacana,
        'Bagaimana SIKAP PENULIS terhadap persoalan utama yang dibahas dalam teks tersebut?',
        inf.sikap,
        [
          'Acuh tak acuh dan menyerahkan sepenuhnya tanpa peduli pada dampak masa depan.',
          'Sarkastis ekstrem dengan menyerang pribadi tokoh tertentu tanpa argumen rasional.',
          'Euforis berlebihan dan menganggap tidak ada satu pun kelemahan pada tren yang dibahas.',
          'Bingung dan ragu-ragu sehingga tidak memiliki keberpihakan argumen yang jelas.'
        ],
        `Dari pilihan kata evaluatif pada Paragraf 1 dan saran konstruktif pada Paragraf 2, terlihat jelas sikap penulis: ${inf.sikap}`,
        'Amati diksi penulis (misal: "patut ditinjau ulang", "seharusnya diposisikan", "kendati demikian") untuk membaca sikapnya.'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Inferensi & Sikap Penulis',
        inf.wacana,
        'Berdasarkan topik dan rekomendasi yang diajukan, khalayak pembaca (sasaran audiens) yang paling relevan dituju oleh penulis teks tersebut adalah...',
        inf.audiens,
        [
          'Anak usia prasekolah yang baru belajar mengenal huruf abjad dasar.',
          'Wisatawan asing yang sedang mencari jadwal penerbangan transit malam hari.',
          'Kolektor perangko kuno dari masa kolonial abad ketujuh belas.',
          'Petugas pencatat skor pertandingan olahraga bulu tangkis tingkat kecamatan.'
        ],
        `Berdasarkan ruang lingkup isu dan pihak yang memiliki wewenang/kepentingan atas solusi di Paragraf 2, sasaran pembaca utamanya adalah: ${inf.audiens}`,
        'Lihat siapa pihak yang paling berkaitan langsung untuk menjalankan saran pada paragraf penutup.'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Inferensi & Sikap Penulis',
        inf.wacana,
        'Inti makna konsep/ungkapan kunci yang ditekankan penulis untuk memperkuat argumen pada wacana di atas adalah...',
        inf.maknaUngkapan,
        [
          'Keuntungan finansial instan dalam waktu satu malam tanpa usaha sama sekali.',
          'Kepatuhan buta terhadap tren populer tanpa perlu memeriksa dampaknya.',
          'Penghapusan seluruh aturan keselamatan demi mempercepat proyek.',
          'Perayaan seremonial tahunan yang menghabiskan anggaran besar.'
        ],
        `Sesuai alur gagasan bacaan, konsep kunci yang ditekankan penulis bermakna: "${inf.maknaUngkapan}"`,
        'Baca kalimat sebelum dan sesudah istilah kunci untuk menangkap makna kontekstual yang dimaksud penulis.'
      )
    );
  });

  // =========================================================================
  // BAB 4: APRESIASI TEKS SASTRA & NILAI KEHIDUPAN (7 KUTIPAN SASTRA UTUH x 5 SOAL = 35 SOAL)
  // =========================================================================
  const sastraPassages = [
    {
      wacana: 'Lampu minyak di sudut bengkel kayu Kakek Damar masih menyala temaram ketika hujan malam mengetuk atap seng tua. Di mejanya tergeletak sebuah biola kayu kenari yang retak lambungnya, titipan seorang pengamen muda yang tak sanggup membayar ongkos perbaikan. Kakek Damar mengampelas sambungan lem kayu itu dengan gerakan sehalus mengelus rambut cucunya.\n\n"Kalau alat ini bisu, dapur anak muda itu ikut dingin besok pagi, Nduk," bisiknya kepadaku sambil menolak uang sewa kios yang kusodorkan untuk menambal modal lemnya. Saat fajar menyingsing dan pemilik biola datang membawa seikat singkong rebus sebagai tanda terima kasih, senyum Kakek Damar merekah lebih hangat daripada matahari pagi.',
      tema: 'Ketulusan menolong sesama melalui keahlian tanpa mengharapkan imbalan materi.',
      watak: 'Penuh empati, telaten, dan tulus menolong orang kecil yang sedang kesulitan.',
      latar: 'Malam hujan hingga fajar menyingsing di bengkel kayu sederhana dengan suasana haru dan hangat.',
      majas: 'Biola yang tidak berbunyi menyebabkan pengamen muda itu kehilangan mata pencaharian untuk makan esok hari.',
      nilai: 'Nilai sosial-kemanusiaan: menggunakan keterampilan diri untuk menjaga martabat dan penghidupan sesama.'
    },
    {
      wacana: 'Sejak dermaga beton dibangun menjorok jauh ke teluk, perahu cadik kayu milik Pak Sani terdesak ke tepian lumpur bakau. Banyak tetangga nelayan telah menjual jaring mereka dan berganti seragam menjadi penjaga parkir kawasan resor. Namun, setiap pukul empat dini hari, Pak Sani tetap menyalakan lentera minyak tanahnya, membaca arah angin timur dari goyang pucuk nipah seperti yang diajarkan ayahnya lima puluh tahun silam.\n\n"Laut tidak pernah mengusir orang yang tahu batas mengambil secukupnya," ujarnya tenang ketika anaknya membujuknya pensiun. Ia selalu melepaskan kembali kepiting bertelur yang tersangkut di bubunya, meski tangkapan hari itu hanya cukup untuk sepanci sayur bening.',
      tema: 'Kesetiaan menjaga kearifan ekologis bahari di tengah arus modernisasi pesisir.',
      watak: 'Teguh pendirian, bijaksana, dan memegang etika kelestarian alam (tidak serakah).',
      latar: 'Dini hari di tepian teluk berhutan bakau dekat kawasan resor baru dengan suasana hening dan reflektif.',
      majas: 'Alam laut senantiasa memberi penghidupan selama manusia tidak mengeksploitasinya secara serakah.',
      nilai: 'Nilai ekologis dan moral: menahan keserakahan demi keberlanjutan sumber kehidupan generasi mendatang.'
    },
    {
      wacana: 'Rani menatap papan pengumuman kelulusan beasiswa dengan telapak tangan dingin. Namanya tidak tercantum di daftar sepuluh besar tahun ini—kegagalan ketiganya setelah berbulan-bulan menyisihkan upah menjaga toko buku demi membeli diktat latihan. Di bangku taman kampus yang lengang, air matanya jatuh membasahi sampul buku catatan yang sudah lusuh dilipat ratusan kali.\n\nLima menit kemudian, Rani menyeka pipinya, membuka halaman belakang buku lusuh itu, lalu menuliskan judul baru dengan huruf tegak: "Evaluasi Kelemahan Bab Kuantitatif — Mulai Malam Ini Pukul Sembilan." Ia menutup bukunya rapat-rapat, melangkah tegap kembali ke toko buku sebelum giliran kerjanya dimulai.',
      tema: 'Ketangguhan bangkit dari kegagalan berulang melalui evaluasi diri dan kerja keras.',
      watak: 'Gigih, pantang menyerah, mandiri, dan mampu mengelola kekecewaan menjadi rencana tindakan.',
      latar: 'Taman kampus yang lengang menjelang jam kerja dengan perubahan suasana dari sedih menjadi tekad bulat.',
      majas: 'Buku catatan yang telah dibaca dan dipelajari berulang-ulang dengan penuh ketekunan.',
      nilai: 'Nilai perjuangan dan pendidikan: kegagalan bukan akhir, melainkan bahan evaluasi untuk bangkit lebih terarah.'
    },
    {
      wacana: 'Di ruang rapat lantai dua puluh yang dingin berpendingin udara, Arga menatap draf laporan uji limbah pabrik yang disodorkan atasannya. Hanya dengan menggeser satu koma desimal pada kolom kadar logam berat, bonus tahunan yang ia tabung untuk melunasi uang muka rumah akan cair pekan depan. Pena hitam di jarinya terasa seberat besi tempa.\n\nBayangan anak-anak kampung hilir yang setiap sore mandi di aliran sungai tempat pipa pabrik bermuara tiba-tiba melintas di pelupuk matanya. Arga meletakkan pena itu, mencetak salinan data laboratorium asli tanpa satu angka pun diubah, lalu menandatanganinya dengan tangan mantap meski ia tahu badai pemanggilan direksi telah menunggunya esok pagi.',
      tema: 'Keberanian mempertahankan integritas dan keselamatan publik di atas keuntungan pribadi.',
      watak: 'Jujur, berintegritas tinggi, dan berani menanggung risiko demi kebenaran.',
      latar: 'Ruang rapat gedung bertingkat ber-AC dengan suasana batin tegang penuh dilema moral.',
      majas: 'Tekanan batin yang sangat berat saat menghadapi godaan memalsukan kebenaran serta konsekuensi tegas dari pimpinan.',
      nilai: 'Nilai moral-kejujuran: menolak manipulasi data yang membahayakan nyawa dan kesehatan orang banyak.'
    },
    {
      wacana: 'Ibu tidak pernah menulis puisi di kertas mana pun, tetapi seluruh halaman belakang rumah kami adalah bait-bait kesabarannya. Setiap kali Bapak murung karena bengkel sepi pelanggan, Ibu mengajakku menanam stek singkong, cabai rawit, dan serai di sela tanah berbatu dekat sumur. Tangan Ibu yang kasar pecah-pecah menepuk tanah gersang itu hingga pelan-pelan berubah hijau menaungi meja makan kami.\n\nBertahun-tahun kemudian, saat aku menerima ijazah sarjana pertanian di kota provinsi, yang pertama kali kuingat bukanlah rumus di buku tebal perpustakaan, melainkan punggung Ibu yang membungkuk menyiram tunas cabai dengan air cucian beras setiap sore.',
      tema: 'Ketabahan dan kerja sunyi seorang ibu menjaga ketahanan keluarga yang menginspirasi masa depan anaknya.',
      watak: 'Sabar, ulet, penuh kasih sayang dalam tindakan nyata, dan berdaya juang di masa sulit.',
      latar: 'Halaman belakang rumah sederhana berbatu yang berlanjut pada kenangan wisuda di kota provinsi, bersuasana hangat dan penuh syukur.',
      majas: 'Kebun belakang yang dirawat dengan ketekunan Ibu menjadi wujud nyata kasih sayang dan kesabarannya tanpa banyak keluh kesah.',
      nilai: 'Nilai kekeluargaan dan keteladanan: ketekunan orang tua menghadapi kesulitan hidup menjadi inspirasi ilmu bagi anak.'
    },
    {
      wacana: 'Ketika listrik desa padam diterjang angin barat, Pak Guru Tandi menyusun tiga pelita kaleng di tengah balai bambu. Tujuh anak pulau tetap duduk bersila mengelilingi peta Indonesia yang ujungnya ditindih batu karang agar tidak terbang ditiup angin laut. Jari telunjuk Pak Tandi bergerak dari titik kecil pulau mereka menuju garis pulau-pulau besar di seberang lautan.\n\n"Kalian boleh lahir di pulau yang bahkan tak tercetak namanya di peta kecil ini," suara seraknya menembus deru ombak malam, "tetapi pikiran kalian tidak boleh berbatas garis pantai." Malam itu, bayangan ketujuh anak di dinding bambu tampak menjulang tinggi melampaui atap balai.',
      tema: 'Dedikasi pendidik di daerah terpencil yang menyalakan cita-cita besar melampaui keterbatasan geografis.',
      watak: 'Inspiratif, berdedikasi tulus, dan optimistis terhadap potensi anak didiknya.',
      latar: 'Malam berangin saat listrik padam di balai bambu desa kepulauan dengan suasana khidmat dan membangkitkan semangat.',
      majas: 'Keterbatasan fasilitas tempat tinggal tidak boleh membatasi keluasan wawasan dan cita-cita masa depan.',
      nilai: 'Nilai pendidikan dan kemanusiaan: pengabdian guru menumbuhkan kepercayaan diri anak-anak di pelosok negeri.'
    },
    {
      wacana: 'Dua puluh tahun merantau membuat langkah Bima terasa asing ketika menapaki kembali pematang sawah kampungnya. Dahulu ia pergi dengan dada penuh amarah karena menganggap tanah warisan kakeknya terlalu sempit untuk menampung mimpinya menjadi insinyur mesin. Kini, di tangannya tergenggam purwarupa pompa irigasi tanpa bahan bakar yang ia rancang sendiri menggunakan hukum tekanan hidram.\n\nSaat bunyi katup pompa itu berdetak teratur mengangkat air sungai ke petak sawah tertinggi yang puluhan tahun hanya mengandalkan tadah hujan, Paman Karta menyentuh bahu Bima dengan mata berkaca-kaca. Bima akhirnya mengerti: merantau jauh bukan berarti memutus akar, melainkan mencari cara baru untuk mengairi tanah kelahiran.',
      tema: 'Kembalinya perantau mengabdikan ilmu pengetahuan demi memajukan tanah kelahirannya.',
      watak: 'Reflektif, mau berdamai dengan masa lalu, dan peduli membalas budi pada kampung halaman.',
      latar: 'Siang hari di pematang sawah berbukit kampung halaman dengan suasana haru dan rekonsiliasi.',
      majas: 'Pergi menuntut ilmu ke luar daerah tidak menghilangkan jati diri asal, justru membawa manfaat kembali ke desa.',
      nilai: 'Nilai pengabdian sosial-budaya: ilmu teknologi tertinggi mencapai makna sejatinya ketika bermanfaat bagi masyarakat akar rumput.'
    }
  ];

  // Bab 4: 7 kutipan cerpen sastra utuh x 5 soal apresiasi mendalam = 35 soal!
  sastraPassages.forEach((sas) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Apresiasi Teks Sastra & Nilai Kehidupan',
        sas.wacana,
        'Tema utama yang menjiwai kutipan cerita pendek di atas adalah...',
        sas.tema,
        [
          'Persaingan kekuasaan politik antarpenguasa kerajaan pada masa silam.',
          'Penyesalan mendalam tokoh utama yang memilih menyerah pada keadaan buruk.',
          'Keinginan tokoh mengumpulkan kekayaan pribadi dengan mengorbankan orang lain.',
          'Kesalahpahaman komunikasi yang berujung pada perpecahan persahabatan.'
        ],
        `Berdasarkan konflik batin dan tindakan puncak tokoh dalam kutipan cerpen, tema sentralnya adalah: "${sas.tema}"`,
        'Tema sastra ditemukan dari bagaimana tokoh utama menyelesaikan konflik utamanya di paragraf penutup.'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Apresiasi Teks Sastra & Nilai Kehidupan',
        sas.wacana,
        'Penggambaran watak tokoh utama yang paling menonjol berdasarkan tindakan dan dialog dalam kutipan tersebut adalah...',
        sas.watak,
        [
          'Tergesa-gesa, mudah putus asa, dan suka menyalahkan lingkungan sekitar.',
          'Pamrih, perhitungan, dan hanya bersedia membantu jika dibayar mahal.',
          'Keras kepala menolak nasihat baik serta meremehkan orang yang lebih lemah.',
          'Peragu dan memilih lari menghindari tanggung jawab ketika diuji.'
        ],
        `Pengarang melukiskan watak tokoh secara dramatik melalui perbuatan, pilihan sikap, dan ucapannya, yakni: ${sas.watak}`,
        'Perhatikan metode dramatik: baca apa yang DILAKUKAN dan DIPILIH tokoh saat menghadapi ujian, bukan sekadar kata sifat.'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Apresiasi Teks Sastra & Nilai Kehidupan',
        sas.wacana,
        'Perpaduan latar waktu, tempat, dan suasana yang terbangun dalam kutipan sastra di atas adalah...',
        sas.latar,
        [
          'Siang terik di pusat perbelanjaan mewah dengan suasana riuh gembira.',
          'Sore hari di stadion olahraga nasional dengan suasana tegang kompetitif.',
          'Pagi cerah di ruang tunggu bandara internasional dengan suasana terburu-buru.',
          'Tengah hari di pasar lelang komoditas dengan suasana tawar-menawar sengit.'
        ],
        `Detail deskriptif pada pembuka dan penutup kutipan secara jelas membangun latar: ${sas.latar}`,
        'Gabungkan bukti fisik tempat + penanda waktu + nuansa perasaan pembaca (suasana) di dalam teks.'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Apresiasi Teks Sastra & Nilai Kehidupan',
        sas.wacana,
        'Makna simbolik / ungkapan kias yang digunakan pengarang untuk memperdalam pesan pada kutipan tersebut adalah...',
        sas.majas,
        [
          'Tokoh benar-benar kehilangan kemampuan berbicara secara medis selamanya.',
          'Cuaca buruk di lokasi cerita berlangsung tanpa henti sepanjang seratus tahun.',
          'Benda-benda mati di dalam cerita berubah wujud secara ajaib menjadi makhluk hidup.',
          'Seluruh percakapan antartokoh hanya terjadi di dalam mimpi tidur siang.'
        ],
        `Bahasa kias/simbolik dalam prosa sastra tidak dimaknai secara harfiah, melainkan merujuk pada makna kehidupan di baliknya: "${sas.majas}"`,
        'Hubungkan ungkapan kiasan/metafora pada kalimat tersebut dengan situasi ekonomi atau batin tokoh.'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Apresiasi Teks Sastra & Nilai Kehidupan',
        sas.wacana,
        'Nilai kehidupan (amanat kontekstual) yang paling relevan diteladani pembaca dari kutipan cerpen di atas adalah...',
        sas.nilai,
        [
          'Kesuksesan materi wajib diraih dengan cara apa pun meskipun merugikan sesama.',
          'Tradisi dan lingkungan alam sebaiknya ditinggalkan sepenuhnya demi keuntungan cepat.',
          'Seseorang sebaiknya berhenti berusaha begitu menemui kegagalan pada percobaan pertama.',
          'Kepentingan diri sendiri harus selalu ditempatkan di atas keselamatan masyarakat luas.'
        ],
        `Amanat dan nilai luhur yang dipancarkan oleh keteladanan tokoh utama pada kutipan tersebut adalah: "${sas.nilai}"`,
        'Nilai kehidupan pada soal sastra SNBT selalu selaras dengan keputusan bermoral yang diambil tokoh utama.'
      )
    );
  });

  global.SNBT_BANKS = global.SNBT_BANKS || {};
  global.SNBT_BANKS.LBI = items;
})(window);
