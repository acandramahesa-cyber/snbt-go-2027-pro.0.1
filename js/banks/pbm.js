/* ==========================================================================
   js/banks/pbm.js — Bank Soal Pemahaman Bacaan & Menulis (PBM) • 143 Soal
   Bab:
   1. Ejaan EYD V & Huruf Kapital (36 soal)
   2. Tanda Baca (36 soal)
   3. Kata Baku & Diksi (36 soal)
   4. Konjungsi & Kepaduan Paragraf (35 soal)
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
    const id = 'PBM-' + String(num).padStart(3, '0');
    const rawOpts = [String(correctStr)].concat(distractors.slice(0, 4).map(String));
    const order = seededOrder(num * 31 + 11);
    const opsi = order.map((idx) => rawOpts[idx]);
    const jawaban = order.indexOf(0);
    return {
      id,
      subtes: 'PBM',
      bab,
      wacana: wacana || '',
      pertanyaan,
      opsi,
      jawaban,
      pembahasan,
      tips: tips || 'Rujuk kaidah resmi EYD Edisi V dan KBBI terbaru.'
    };
  }

  const items = [];
  let seq = 0;

  // =========================================================================
  // BAB 1: EJAAN EYD V & HURUF KAPITAL (36 SOAL)
  // =========================================================================
  const eydCases = [
    {
      benar: 'Tim ekspedisi menyusuri Sungai Mahakam sebelum meneliti pesisir Selat Makassar.',
      salah1: 'Tim ekspedisi menyusuri sungai Mahakam sebelum meneliti pesisir selat Makassar.',
      salah2: 'Tim Ekspedisi menyusuri Sungai Mahakam sebelum meneliti Pesisir Selat Makassar.',
      salah3: 'Tim ekspedisi menyusuri Sungai mahakam sebelum meneliti pesisir Selat makassar.',
      salah4: 'Tim ekspedisi menyusuri sungai mahakam sebelum meneliti Pesisir selat Makassar.',
      rule: 'Nama geografi yang diikuti nama diri ditulis dengan huruf awal kapital (Sungai Mahakam, Selat Makassar), sedangkan kata umum seperti "pesisir" tanpa nama diri tetap huruf kecil.'
    },
    {
      benar: 'Petani lokal membudidayakan jeruk bali dan gula jawa untuk pasar ekspor.',
      salah1: 'Petani lokal membudidayakan Jeruk Bali dan Gula Jawa untuk pasar ekspor.',
      salah2: 'Petani lokal membudidayakan jeruk Bali dan gula Jawa untuk pasar ekspor.',
      salah3: 'Petani Lokal membudidayakan jeruk bali dan Gula Jawa untuk pasar ekspor.',
      salah4: 'Petani lokal membudidayakan Jeruk bali dan Gula jawa untuk Pasar Ekspor.',
      rule: 'Berdasarkan EYD V, nama jenis tumbuhan/kuliner yang mengandung nama tempat (jeruk bali, gula jawa, kacang bogor, petai cina) ditulis dengan huruf kecil semua karena merujuk pada jenis komoditas, bukan asal geografis.'
    },
    {
      benar: 'Wisatawan membeli batik Pekalongan dan ukiran Jepara sebagai cendera mata.',
      salah1: 'Wisatawan membeli batik pekalongan dan ukiran jepara sebagai cendera mata.',
      salah2: 'Wisatawan membeli Batik Pekalongan dan Ukiran Jepara sebagai cendera mata.',
      salah3: 'Wisatawan membeli Batik pekalongan dan ukiran Jepara sebagai Cendera Mata.',
      salah4: 'Wisatawan membeli batik Pekalongan dan Ukiran jepara sebagai cendera-mata.',
      rule: 'Nama produk kekhasan budaya/kerajinan daerah tetap menggunakan huruf kapital pada nama daerahnya saja (batik Pekalongan, ukiran Jepara, sarung Makassar).'
    },
    {
      benar: 'Tahun ini beliau dilantik menjadi Gubernur Jawa Tengah oleh Presiden di Istana Negara.',
      salah1: 'Tahun ini beliau dilantik menjadi gubernur Jawa Tengah oleh presiden di istana negara.',
      salah2: 'Tahun ini Beliau dilantik menjadi Gubernur Jawa Tengah oleh Presiden di istana Negara.',
      salah3: 'Tahun ini beliau dilantik menjadi Gubernur jawa tengah oleh Presiden di Istana Negara.',
      salah4: 'Tahun ini beliau dilantik menjadi gubernur Jawa tengah oleh Presiden di Istana negara.',
      rule: 'Huruf kapital dipakai pada huruf pertama gelar/jabatan yang diikuti nama daerah/instansi (Gubernur Jawa Tengah) atau merujuk pejabat spesifik setingkat kepala negara (Presiden), serta nama gedung resmi (Istana Negara).'
    },
    {
      benar: 'Seorang gubernur wajib menyampaikan laporan anggaran kepada menteri terkait setiap tahun.',
      salah1: 'Seorang Gubernur wajib menyampaikan laporan anggaran kepada Menteri terkait setiap tahun.',
      salah2: 'Seorang gubernur wajib menyampaikan Laporan Anggaran kepada Menteri terkait setiap tahun.',
      salah3: 'Seorang Gubernur wajib menyampaikan laporan anggaran kepada menteri terkait setiap Tahun.',
      salah4: 'Seorang gubernur wajib menyampaikan laporan anggaran kepada Menteri Terkait setiap tahun.',
      rule: 'Nama jabatan yang tidak diikuti nama orang, nama instansi, atau nama wilayah spesifik ditulis dengan huruf kecil ("seorang gubernur", "menteri terkait").'
    },
    {
      benar: 'Pertandingan persahabatan antarkampus itu disiarkan secara nonformal melalui kanal daring.',
      salah1: 'Pertandingan persahabatan antar kampus itu disiarkan secara non formal melalui kanal daring.',
      salah2: 'Pertandingan persahabatan antar-kampus itu disiarkan secara non-formal melalui kanal daring.',
      salah3: 'Pertandingan persahabatan Antarkampus itu disiarkan secara Nonformal melalui kanal daring.',
      salah4: 'Pertandingan persahabatan antar kampus itu disiarkan secara non-formal melalui Kanal Daring.',
      rule: 'Bentuk terikat seperti antar-, non-, pasca-, sub-, multi-, dan mancanegara wajib ditulis SERANGKAI dengan kata dasar huruf kecil yang mengikutinya (antarkampus, nonformal, pascapanen).'
    },
    {
      benar: 'Kerja sama multilateral pascakonferensi tersebut menghasilkan kesepakatan bebas emisi.',
      salah1: 'Kerjasama multi lateral pasca konferensi tersebut menghasilkan kesepakatan bebas emisi.',
      salah2: 'Kerjasama multilateral pasca-konferensi tersebut menghasilkan kesepakatan bebas emisi.',
      salah3: 'Kerja sama multi-lateral pasca konferensi tersebut menghasilkan kesepakatan bebas emisi.',
      salah4: 'Kerja-sama multilateral pascakonferensi tersebut menghasilkan Kesepakatan Bebas Emisi.',
      rule: 'Gabungan kata "kerja sama" ditulis terpisah karena belum mendapat awalan dan akhiran sekaligus (bandingkan: "bekerja sama", "mempertanggungjawabkan"), sedangkan bentuk terikat multi- dan pasca- ditulis serangkai (multilateral, pascakonferensi).'
    },
    {
      benar: 'Panitia wajib mempertanggungjawabkan penggunaan dana kepada pemangku kepentingan.',
      salah1: 'Panitia wajib mempertanggung jawabkan penggunaan dana kepada pemangku kepentingan.',
      salah2: 'Panitia wajib mempertanggung-jawabkan penggunaan dana kepada pemangku-kepentingan.',
      salah3: 'Panitia wajib menanggungjawabkan penggunaan dana kepada Pemangku Kepentingan.',
      salah4: 'Panitia wajib mempertanggung jawabkan penggunaan dana kepada Pemangku kepentingan.',
      rule: 'Gabungan kata ("tanggung jawab") yang mendapat awalan DAN akhiran sekaligus (memper-...-kan) wajib ditulis SERANGKAI: "mempertanggungjawabkan".'
    },
    {
      benar: ' Masyarakat merayakan Hari Pendidikan Nasional setiap bulan Mei dengan diskusi literasi.',
      salah1: 'Masyarakat merayakan hari pendidikan nasional setiap bulan mei dengan diskusi literasi.',
      salah2: 'Masyarakat merayakan Hari Pendidikan Nasional setiap Bulan Mei dengan Diskusi Literasi.',
      salah3: 'Masyarakat merayakan hari Pendidikan Nasional setiap bulan Mei dengan diskusi literasi.',
      salah4: 'Masyarakat merayakan Hari pendidikan nasional setiap Bulan mei dengan diskusi literasi.',
      rule: 'Nama hari besar nasional ("Hari Pendidikan Nasional") dan nama bulan ("Mei") ditulis dengan huruf awal kapital, sedangkan kata umum "bulan" tetap huruf kecil.'
    },
    {
      benar: 'Di dalam buku Pengantar Ekonomi Makro dibahas dampak suku bunga terhadap inflasi.',
      salah1: 'Di dalam buku pengantar ekonomi makro dibahas dampak suku bunga terhadap inflasi.',
      salah2: 'Didalam buku Pengantar Ekonomi Makro di bahas dampak suku bunga terhadap inflasi.',
      salah3: 'Di dalam Buku Pengantar Ekonomi Makro dibahas Dampak Suku Bunga terhadap Inflasi.',
      salah4: 'Didalam buku Pengantar ekonomi makro dibahas dampak suku bunga terhadap inflasi.',
      rule: 'Preposisi lokasi "di dalam" ditulis terpisah, verba pasif "dibahas" ditulis serangkai, dan huruf awal setiap kata utama pada judul buku ditulis kapital ("Pengantar Ekonomi Makro").'
    },
    {
      benar: 'Para peneliti se-Indonesia berkumpul membahas pemanfaatan kecerdasan buatan pro-lingkungan.',
      salah1: 'Para peneliti se Indonesia berkumpul membahas pemanfaatan kecerdasan buatan pro lingkungan.',
      salah2: 'Para peneliti Se-Indonesia berkumpul membahas pemanfaatan kecerdasan buatan Pro-Lingkungan.',
      salah3: 'Para peneliti seindonesia berkumpul membahas pemanfaatan kecerdasan buatan prolingkungan.',
      salah4: 'Para Peneliti se-Indonesia berkumpul membahas Pemanfaatan Kecerdasan Buatan pro lingkungan.',
      rule: 'Tanda hubung (-) wajib dipakai untuk merangkaikan unsur se- dengan kata berikutnya yang dimulai dengan huruf kapital ("se-Indonesia").'
    },
    {
      benar: 'Bangsa Indonesia menjunjung tinggi penggunaan bahasa Indonesia yang baik dan benar.',
      salah1: 'Bangsa Indonesia menjunjung tinggi penggunaan Bahasa Indonesia yang baik dan benar.',
      salah2: 'bangsa Indonesia menjunjung tinggi penggunaan bahasa indonesia yang baik dan benar.',
      salah3: 'Bangsa indonesia menjunjung tinggi penggunaan Bahasa indonesia yang baik dan benar.',
      salah4: 'Bangsa Indonesia menjunjung tinggi Penggunaan Bahasa Indonesia yang Baik dan Benar.',
      rule: 'Dalam EYD V, kata "bangsa", "suku", dan "bahasa" di tengah kalimat ditulis dengan huruf kecil, sedangkan nama dirinya kapital ("bahasa Indonesia", kecuali awal kalimat "Bangsa Indonesia").'
    }
  ];

  // 12 kaidah x 3 sudut soal (Pilih kalimat baku EYD V, Identifikasi alasan kesalahan ejaan, Perbaikan frasa ejaan) = 36 soal!
  eydCases.forEach((ec) => {
    const cleanBenar = ec.benar.trim();
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Ejaan EYD V & Huruf Kapital',
        '',
        'Manakah kalimat berikut yang penulisan ejaan dan huruf kapitalnya PALING TEPAT menurut EYD Edisi V?',
        cleanBenar,
        [ec.salah1, ec.salah2, ec.salah3, ec.salah4],
        `${ec.rule} Oleh sebab itu, penulisan yang tepat adalah: "${cleanBenar}"`,
        'Periksa empat jebakan EYD V: (1) geografi vs nama jenis, (2) jabatan dengan/tanpa nama, (3) bentuk terikat serangkai (antar-/non-/pasca-), (4) di- pasif vs di preposisi.'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Ejaan EYD V & Huruf Kapital',
        `Perhatikan penulisan kalimat yang belum tepat berikut!\n"${ec.salah1}"`,
        'Alasan ketidaksesuaian kalimat tersebut terhadap kaidah EYD Edisi V adalah...',
        ec.rule,
        [
          'Seluruh kata benda konkret di tengah kalimat wajib diawali dengan huruf kapital.',
          'Kata depan di, ke, dan dari wajib ditulis serangkai dengan kata benda tempat.',
          'Awalan pasif di- wajib dipisahkan menggunakan spasi dari kata kerja dasarnya.',
          'Setiap kata setelah konjungsi "dan" harus selalu diawali huruf kapital.'
        ],
        `Kesalahan pada kalimat "${ec.salah1}" terletak pada pelanggaran kaidah resmi EYD V: ${ec.rule}`,
        'Bedakan nama diri geografis (kapital) dengan nama jenis kuliner/flora (kecil, seperti jeruk bali & gula jawa).'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Ejaan EYD V & Huruf Kapital',
        `Cermati draf kalimat berikut!\n"${ec.salah2}"`,
        'Suntingan ejaan yang paling tepat untuk memperbaiki draf kalimat di atas adalah...',
        cleanBenar,
        [ec.salah1, ec.salah2, ec.salah3, ec.salah4],
        `Setelah disunting mengikuti kaidah EYD V (${ec.rule}), bentuk bakunya menjadi: "${cleanBenar}"`,
        'Jangan memberi huruf kapital pada kata umum di tengah kalimat yang bukan nama diri.'
      )
    );
  });

  // =========================================================================
  // BAB 2: TANDA BACA (36 SOAL)
  // =========================================================================
  const tandaBacaCases = [
    {
      benar: 'Meskipun anggaran riset terbatas, tim mahasiswa itu berhasil merakit prototipe satelit nano.',
      s1: 'Meskipun anggaran riset terbatas tim mahasiswa itu berhasil merakit prototipe satelit nano.',
      s2: 'Meskipun, anggaran riset terbatas, tim mahasiswa itu berhasil merakit prototipe satelit nano.',
      s3: 'Meskipun anggaran riset terbatas; tim mahasiswa itu berhasil merakit prototipe satelit nano.',
      s4: 'Meskipun anggaran riset terbatas: tim mahasiswa itu berhasil merakit prototipe satelit nano.',
      rule: 'Tanda koma WAJIB dipakai untuk memisahkan anak kalimat yang mendahului induk kalimat ("Meskipun ..., induk kalimat").'
    },
    {
      benar: 'Tim mahasiswa itu tetap merakit prototipe satelit nano meskipun anggaran riset terbatas.',
      s1: 'Tim mahasiswa itu tetap merakit prototipe satelit nano, meskipun anggaran riset terbatas.',
      s2: 'Tim mahasiswa itu, tetap merakit prototipe satelit nano meskipun anggaran riset terbatas.',
      s3: 'Tim mahasiswa itu tetap merakit prototipe satelit nano; meskipun anggaran riset terbatas.',
      s4: 'Tim mahasiswa itu tetap merakit, prototipe satelit nano meskipun anggaran riset terbatas.',
      rule: 'Tanda koma TIDAK dipakai jika induk kalimat mendahului anak kalimat yang diawali konjungsi subordinatif (karena, meskipun, jika, sehingga, agar).'
    },
    {
      benar: 'Laboratorium membutuhkan tiga reagen utama: asam sulfat, natrium hidroksida, dan indikator fenolftalein.',
      s1: 'Laboratorium membutuhkan: asam sulfat, natrium hidroksida, dan indikator fenolftalein.',
      s2: 'Laboratorium membutuhkan tiga reagen utama; asam sulfat, natrium hidroksida dan indikator fenolftalein.',
      s3: 'Laboratorium membutuhkan tiga reagen utama, asam sulfat, natrium hidroksida dan indikator fenolftalein.',
      s4: 'Laboratorium membutuhkan: tiga reagen utama, asam sulfat, natrium hidroksida, dan indikator fenolftalein.',
      rule: 'Tanda titik dua (:) dipakai pada akhir pernyataan LENGKAP yang diikuti pemerincian, serta koma seri wajib hadir sebelum kata "dan" pada rincian tiga unsur atau lebih (a, b, dan c).'
    },
    {
      benar: 'Laboratorium membutuhkan asam sulfat, natrium hidroksida, dan indikator fenolftalein.',
      s1: 'Laboratorium membutuhkan: asam sulfat, natrium hidroksida, dan indikator fenolftalein.',
      s2: 'Laboratorium membutuhkan asam sulfat, natrium hidroksida dan indikator fenolftalein.',
      s3: 'Laboratorium, membutuhkan asam sulfat, natrium hidroksida, dan indikator fenolftalein.',
      s4: 'Laboratorium membutuhkan; asam sulfat, natrium hidroksida, dan indikator fenolftalein.',
      rule: 'Tanda titik dua (:) TIDAK dipakai jika perincian tersebut langsung menjadi pelengkap/objek yang mengakhiri verba "membutuhkan" (pernyataan belum lengkap).'
    },
    {
      benar: 'Produksi gabah kering meningkat 12%; oleh karena itu, cadangan beras daerah sangat aman.',
      s1: 'Produksi gabah kering meningkat 12% oleh karena itu cadangan beras daerah sangat aman.',
      s2: 'Produksi gabah kering meningkat 12%, oleh karena itu cadangan beras daerah sangat aman.',
      s3: 'Produksi gabah kering meningkat 12%. Oleh karena itu cadangan beras daerah sangat aman.',
      s4: 'Produksi gabah kering meningkat 12%: oleh karena itu, cadangan beras daerah sangat aman.',
      rule: 'Konjungsi antarkalimat (oleh karena itu, dengan demikian, akan tetapi, namun) wajib diikuti tanda koma, dan jika digabung dalam satu kalimat dengan klausa sebelumnya harus dipisahkan titik koma (;), bukan koma biasa.'
    },
    {
      benar: 'Prof. Dr. Ratna Sari, M.Sc. menjadi pembicara kunci dalam simposium energi bersih.',
      s1: 'Prof Dr Ratna Sari M.Sc menjadi pembicara kunci dalam simposium energi bersih.',
      s2: 'Prof. Dr. Ratna Sari M.Sc. menjadi pembicara kunci dalam simposium energi bersih.',
      s3: 'Prof., Dr., Ratna Sari, M.Sc., menjadi pembicara kunci dalam simposium energi bersih.',
      s4: 'Prof. Dr. Ratna Sari, M.Sc, menjadi pembicara kunci dalam simposium energi bersih.',
      rule: 'Tanda koma memisahkan nama orang dan gelar akademik di belakangnya ("Ratna Sari, M.Sc."), sedangkan singkatan gelar diakhiri tanda titik tanpa koma pemisah sebelum Predikat.'
    },
    {
      benar: 'Jumlah pengunjung pameran buku tahun ini mencapai 1.250.400 orang dalam sepuluh hari.',
      s1: 'Jumlah pengunjung pameran buku tahun ini mencapai 1,250,400 orang dalam sepuluh hari.',
      s2: 'Jumlah pengunjung pameran buku tahun ini mencapai 1 250 400 orang dalam sepuluh hari.',
      s3: 'Jumlah pengunjung pameran buku tahun ini mencapai 1.250.400,00 orang dalam sepuluh hari.',
      s4: 'Jumlah pengunjung pameran buku tahun ini, mencapai 1.250.400 orang dalam sepuluh hari.',
      rule: 'Dalam EYD V bahasa Indonesia, tanda titik (.) digunakan untuk memisahkan bilangan ribuan atau kelipatannya yang menunjukkan jumlah ("1.250.400"), sedangkan koma dipakai untuk desimal.'
    },
    {
      benar: 'Pada tahun 2027 mendatang, sebanyak 45,8 persen lulusan ditargetkan menguasai literasi data.',
      s1: 'Pada tahun 2.027 mendatang, sebanyak 45.8 persen lulusan ditargetkan menguasai literasi data.',
      s2: 'Pada tahun 2027 mendatang sebanyak 45,8 persen lulusan ditargetkan menguasai literasi data.',
      s3: 'Pada tahun 2.027 mendatang sebanyak 45,8 persen lulusan, ditargetkan menguasai literasi data.',
      s4: 'Pada tahun 2027 mendatang; sebanyak 45.8 persen lulusan ditargetkan menguasai literasi data.',
      rule: 'Tanda titik TIDAK dipakai pada angka tahun ("tahun 2027"), tanda koma memisahkan keterangan waktu di awal kalimat, dan pecahan desimal ditulis memakai tanda koma ("45,8").'
    },
    {
      benar: 'Ki Hajar Dewantara, pelopor pendidikan nasional, mendirikan Perguruan Taman Siswa di Yogyakarta.',
      s1: 'Ki Hajar Dewantara pelopor pendidikan nasional, mendirikan Perguruan Taman Siswa di Yogyakarta.',
      s2: 'Ki Hajar Dewantara, pelopor pendidikan nasional mendirikan Perguruan Taman Siswa di Yogyakarta.',
      s3: 'Ki Hajar Dewantara; pelopor pendidikan nasional; mendirikan Perguruan Taman Siswa di Yogyakarta.',
      s4: 'Ki Hajar Dewantara (pelopor pendidikan nasional, mendirikan Perguruan Taman Siswa di Yogyakarta.',
      rule: 'Keterangan aposisi (penjelas tambahan yang setara dengan Subjek, yakni "pelopor pendidikan nasional") wajib diapit oleh SEPASANG tanda koma di kiri dan kanannya.'
    },
    {
      benar: '"Kita harus menguji ulang sampel air ini sebelum pukul 16.00," ujar Ketua Tim Riset.',
      s1: '"Kita harus menguji ulang sampel air ini sebelum pukul 16:00." ujar Ketua Tim Riset.',
      s2: '"Kita harus menguji ulang sampel air ini sebelum pukul 16.00", ujar Ketua Tim Riset.',
      s3: '"Kita harus menguji ulang sampel air ini sebelum pukul 16:00", ujar Ketua Tim Riset.',
      s4: '"Kita harus menguji ulang sampel air ini sebelum pukul 16.00" ujar Ketua Tim Riset.',
      rule: 'Pada petikan langsung berita yang diikuti pengiring, tanda koma diletakkan DI DALAM tanda petik penutup (," ujar ...), dan penulisan waktu dalam EYD V menggunakan tanda titik ("pukul 16.00").'
    },
    {
      benar: 'Istilah swasembada berasal dari bentuk terikat swa- dan kata dasar sembada.',
      s1: 'Istilah swasembada berasal dari bentuk terikat swa dan kata dasar sembada.',
      s2: 'Istilah swasembada, berasal dari bentuk terikat swa- dan kata dasar sembada.',
      s3: 'Istilah swasembada berasal dari bentuk terikat -swa dan kata dasar sembada.',
      s4: 'Istilah swasembada berasal dari: bentuk terikat swa-, dan kata dasar sembada.',
      rule: 'Tanda hubung di belakang unsur terikat ("swa-") dipakai untuk menandai bahwa unsur tersebut melekat di awal kata berikutnya, dan tidak boleh ada koma di antara Subjek dan Predikat.'
    },
    {
      benar: 'Wah, jernih sekali air danau kawah di puncak gunung berapi itu!',
      s1: 'Wah! Jernih sekali air danau kawah di puncak gunung berapi itu.',
      s2: 'Wah jernih sekali air danau kawah di puncak gunung berapi itu!',
      s3: 'Wah; jernih sekali air danau kawah di puncak gunung berapi itu!',
      s4: 'Wah, jernih sekali air danau kawah di puncak gunung berapi itu?',
      rule: 'Kata seru (wah, aduh, oh, kasihan) di awal kalimat dipisahkan menggunakan tanda koma (,), lalu kalimat serunya diakhiri tanda seru (!).'
    }
  ];

  // 12 kasus x 3 sudut soal tanda baca = 36 soal!
  tandaBacaCases.forEach((tb) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Tanda Baca',
        '',
        'Kalimat manakah yang menggunakan tanda baca SECARA TEPAT sesuai kaidah EYD Edisi V?',
        tb.benar,
        [tb.s1, tb.s2, tb.s3, tb.s4],
        `${tb.rule} Maka kalimat yang benar adalah: "${tb.benar}"`,
        'Ingat 3 aturan emas tanda baca: (1) Anak kalimat di depan wajib koma; di belakang tanpa koma, (2) Rincian 3 item wajib "a, b, dan c", (3) Antara S dan P dilarang ada koma tunggal!'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Tanda Baca',
        `Cermati kesalahan tanda baca pada kalimat berikut!\n"${tb.s1}"`,
        'Kaidah EYD V yang dilanggar pada penulisan kalimat di atas adalah...',
        tb.rule,
        [
          'Setiap kata kerja aktif wajib didahului oleh tanda koma.',
          'Kalimat berita wajib diakhiri oleh tanda tanya rangkap.',
          'Tanda titik koma wajib diletakkan tepat sesudah kata depan.',
          'Angka tahun selalu dipisahkan titik setiap tiga digit dari belakang.'
        ],
        `Kalimat "${tb.s1}" melanggar kaidah resmi tanda baca EYD V: ${tb.rule}`,
        'Periksa batas klausa, aposisi, gelar, atau rincian untuk menemukan tanda baca yang hilang atau salah tempat.'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Tanda Baca',
        `Perhatikan kalimat draf laporan berikut!\n"${tb.s2}"`,
        'Perbaikan tanda baca yang tepat atas kalimat draf di atas adalah...',
        tb.benar,
        [tb.s1, tb.s2, tb.s3, tb.s4],
        `Sesuai aturan bahwa ${tb.rule.toLowerCase()}, hasil suntingan yang benar adalah: "${tb.benar}"`,
        'Pastikan aposisi diapit 2 koma, bukan 1 koma saja (karena 1 koma justru memisahkan Subjek dari Predikat).'
      )
    );
  });

  // =========================================================================
  // BAB 3: KATA BAKU & DIKSI (36 SOAL)
  // =========================================================================
  const kataBakuPairs = [
    ['analisis', 'analisa'], ['hipotesis', 'hipotesa'], ['sistem', 'sistim'], ['risiko', 'resiko'],
    ['praktik', 'praktek'], ['apotek', 'apotik'], ['atlet', 'atlit'], ['kualitas', 'kwalitas'],
    ['jadwal', 'jadual'], ['aktivitas', 'aktifitas'], ['efektivitas', 'efektifitas'], ['produktivitas', 'produktifitas'],
    ['kreativitas', 'kreatifitas'], ['hierarki', 'hirarki'], ['karier', 'karir'], ['hakikat', 'hakekat'],
    ['nasihat', 'nasehat'], ['ijazah', 'ijasah'], ['izin', 'ijin'], ['zaman', 'jaman'],
    ['standar', 'standard'], ['objek', 'obyek'], ['subjek', 'subyek'], ['provinsi', 'propinsi'],
    ['canggih', 'cangih'], ['diagnosis', 'diagnosa'], ['sintesis', 'sintesa'], ['metode', 'metoda'],
    ['teknologi', 'tehnologi'], ['bus', 'bis'], ['ambulans', 'ambulan'], ['respons', 'respon'],
    ['frekuensi', 'frekwensi'], ['konkret', 'kongkrit'], ['kuitansi', 'kwitansi'], ['persentase', 'prosentase']
  ];

  // 36 soal kata baku kontekstual (menguji pasangan kata baku vs tidak baku dalam kalimat ilmiah)
  for (let i = 0; i < 36; i++) {
    seq += 1;
    const [baku1, non1] = kataBakuPairs[i];
    const [baku2, non2] = kataBakuPairs[(i + 7) % kataBakuPairs.length];
    const [baku3, non3] = kataBakuPairs[(i + 15) % kataBakuPairs.length];

    items.push(
      packQuestion(
        seq,
        'Kata Baku & Diksi',
        `Dalam penyusunan karya tulis ilmiah untuk seleksi akademik, penulis diwajibkan menggunakan kosakata baku sesuai Kamus Besar Bahasa Indonesia (KBBI).`,
        `Pasangan deret kata di bawah ini yang SELURUHNYA merupakan bentuk KATA BAKU menurut KBBI adalah...`,
        `${baku1}, ${baku2}, ${baku3}`,
        [
          `${non1}, ${baku2}, ${baku3}`,
          `${baku1}, ${non2}, ${baku3}`,
          `${baku1}, ${baku2}, ${non3}`,
          `${non1}, ${non2}, ${non3}`
        ],
        `Berdasarkan KBBI edisi mutakhir:\n• Baku: "${baku1}" (tidak baku: "${non1}")\n• Baku: "${baku2}" (tidak baku: "${non2}")\n• Baku: "${baku3}" (tidak baku: "${non3}")\nIngat pola serapan Inggris -sis tetap diserap "-sis" (analisis, hipotesis, diagnosis, sintesis) dan kata sifat "-if" berubah menjadi "-ivitas" saat menjadi nomina (aktivitas, efektivitas, produktivitas).`,
        'Hafalkan rumus serapan KBBI: aktif → aktivitas (pakai v), -lysis/-thesis → -lisis/-tesis (bukan -sa), dan pakai "risiko, praktik, apotek, atlet, jadwal".'
      )
    );
  }

  // =========================================================================
  // BAB 4: KONJUNGSI & KEPADUAN PARAGRAF (35 SOAL)
  // =========================================================================
  const konjungsiCases = [
    {
      wacana: '(1) Ekosistem padang lamun di perairan dangkal Nusantara mampu menyerap karbon biru hingga dua kali lebih cepat per hektare dibandingkan hutan daratan. (2) [...], keberadaan padang lamun juga menjadi daerah asuhan penting bagi benih ikan ekonomis dan penyu hijau. (3) Sayangnya, sekitar 30 persen luasan padang lamun mengalami degradasi akibat sedimentasi pesisir.',
      rumpang: 'Konjungsi antarkalimat yang PALING TEPAT untuk mengisi bagian rumpang pada awal kalimat (2) adalah...',
      benar: 'Selain itu',
      salah: ['Sebaliknya', 'Akibatnya', 'Meskipun demikian', 'Oleh sebab itu'],
      bahas: 'Kalimat (1) menyebutkan fungsi penyerapan karbon padang lamun, sedangkan kalimat (2) menambahkan fungsi positif kedua ("juga menjadi daerah asuhan"). Hubungan penambahan sejajar antarkalimat ditandai oleh "Selain itu,".'
    },
    {
      wacana: '(1) Pemerintah telah menyalurkan subsidi benih padi tahan salinitas kepada petani di pesisir utara Jawa. (2) [...], sebagian lahan sawah masih gagal panen karena tanggul penahan rob belum selesai diperbaiki. (3) Perbaikan infrastruktur pesisir kini menjadi prioritas mendesak.',
      rumpang: 'Konjungsi antarkalimat yang tepat untuk melengkapi awal kalimat (2) adalah...',
      benar: 'Namun',
      salah: ['Dengan demikian', 'Oleh karena itu', 'Selanjutnya', 'Bahkan'],
      bahas: 'Kalimat (1) memaparkan upaya positif (subsidi benih), sedangkan kalimat (2) menunjukkan kenyataan yang berlawanan dengan harapan ("masih gagal panen"). Hubungan pertentangan antarkalimat yang baku adalah "Namun," atau "Akan tetapi,".'
    },
    {
      wacana: '(1) Konsumsi air tanah dalam secara berlebihan di kawasan metropolitan mengosongkan rongga pori lapisan lempung bawah permukaan. (2) [...], permukaan tanah di wilayah pesisir tersebut mengalami penurunan rata-rata 5 hingga 10 sentimeter per tahun.',
      rumpang: 'Kata penghubung antarkalimat yang tepat untuk mengisi rumpang pada kalimat (2) adalah...',
      benar: 'Akibatnya',
      salah: ['Sebaliknya', 'Padahal', 'Sementara itu', 'Contohnya'],
      bahas: 'Kalimat (1) menguraikan sebab fisik (pengosongan pori lapisan tanah), dan kalimat (2) memaparkan dampak/konsekuensi langsungnya (penurunan muka tanah). Maka konjungsi kausal antarkalimat yang tepat adalah "Akibatnya,".'
    },
    {
      wacana: '(1) Literasi finansial mengajarkan remaja membedakan kebutuhan pokok dan keinginan impulsif sejak bangku sekolah. (2) Remaja yang terbiasa menyusun anggaran bulanan cenderung terhindar dari jerat pinjaman konsumtif. (3) [...], pengintegrasian edukasi finansial ke dalam kegiatan ekstrakurikuler sangat relevan diterapkan.',
      rumpang: 'Penanda transisi simpulan yang paling tepat untuk mengawali kalimat (3) adalah...',
      benar: 'Oleh karena itu',
      salah: ['Akan tetapi', 'Sebaliknya', 'Misalnya', 'Meskipun begitu'],
      bahas: 'Kalimat (1) dan (2) merupakan alasan/premis manfaat literasi finansial, sedangkan kalimat (3) menarik rekomendasi simpulan logis. Konjungsi penyimpulan antarkalimat yang tepat adalah "Oleh karena itu," atau "Dengan demikian,".'
    },
    {
      wacana: '(1) Panel surya terapung yang dipasang di permukaan waduk menghasilkan efisiensi listrik 10% lebih tinggi karena suhu panel didinginkan oleh uap air di bawahnya. (2) [...], tudung panel tersebut ikut mengurangi laju penguapan air waduk saat puncak musim kemarau.',
      rumpang: 'Konjungsi penguat/penambah yang paling tepat melengkapi awal kalimat (2) adalah...',
      benar: 'Tidak hanya itu',
      salah: ['Namun demikian', 'Sebaliknya', 'Akibatnya', 'Padahal'],
      bahas: 'Kalimat (2) menambahkan keuntungan ekstra dari pemasangan panel surya terapung di samping keuntungan efisiensi pada kalimat (1). Ungkapan transisi "Tidak hanya itu," menyambungkan kedua manfaat secara padu.'
    },
    {
      wacana: '(1) Bakteri pengurai plastik jenis Ideonella sakaiensis menghasilkan enzim khusus yang memecah rantai polimer PET menjadi monomer sederhana. (2) Laju penguraian alami enzim tersebut di suhu ruang masih relatif lambat untuk skala industri. (3) Bioteknolog kini merekayasa struktur protein enzim itu [...] mampu bekerja lima kali lebih cepat.',
      rumpang: 'Konjungsi intrakalimat (di tengah kalimat) yang tepat untuk mengisi rumpang pada kalimat (3) adalah...',
      benar: 'agar',
      salah: ['sedangkan', 'melainkan', 'padahal', 'tetapi'],
      bahas: 'Rumpang pada kalimat (3) menghubungkan tindakan ("merekayasa struktur protein") dengan tujuan yang ingin dicapai ("mampu bekerja lima kali lebih cepat"). Konjungsi tujuan intrakalimat yang tepat adalah "agar" atau "supaya".'
    },
    {
      wacana: '(1) Pengelolaan sampah organik berbasis kompos komunal terbukti memangkas berat sampah rumah tangga hingga separuhnya. (2) Kompos matang yang dihasilkan warga dimanfaatkan kembali untuk menyuburkan kebun sayur lingkungan. (3) Sejarah penemuan plastik sintetis pertama kali dipatenkan pada awal abad ke-20 di Belgia. (4) Kemandirian pangan skala rukun warga pun tumbuh seiring suburnya kebun komunal tersebut.',
      rumpang: 'Kalimat yang TIDAK PADU (sumbang) dan merusak koherensi paragraf di atas adalah...',
      benar: 'Kalimat (3)',
      salah: ['Kalimat (1)', 'Kalimat (2)', 'Kalimat (4)', 'Tidak ada kalimat sumbang'],
      bahas: 'Gagasan utama paragraf tersebut membahas pengelolaan sampah organik menjadi kompos untuk kebun warga (kalimat 1, 2, dan 4 saling bertaut). Kalimat (3) tiba-tiba membahas sejarah plastik sintetis di Belgia sehingga sumbang dan wajib dieliminasi.'
    }
  ];

  // Bangun tepat 35 soal UNIK (5 set x 7 soal = 35 soal) untuk Bab 4 (Konjungsi & Kepaduan Paragraf)
  // Set 1 (7 soal): Konjungsi Antarkalimat & Koherensi Wacana Dasar
  konjungsiCases.forEach((kc) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Konjungsi & Kepaduan Paragraf',
        kc.wacana,
        kc.rumpang,
        kc.benar,
        kc.salah,
        kc.bahas,
        'Cek arah hubungan kalimat sebelum dan sesudah titik-titik: setara (+), berlawanan (≠), atau sebab-akibat (→).'
      )
    );
  });

  // Set 2 (7 soal): Konjungsi Korelatif Berpasangan Baku
  const korPairs = [
    { kal: 'Transformasi hijau tidak hanya menuntut peralihan energi, [...] perubahan perilaku konsumsi.', benar: 'tetapi juga', s: ['melainkan juga', 'namun juga', 'sedangkan juga', 'atau pun'], rule: 'Pasangan korelatif baku: "tidak hanya ..., tetapi juga ..." (sedangkan "bukan hanya ..., melainkan juga ...").' },
    { kal: 'Masalah banjir perkotaan bukan disebabkan oleh curah hujan semata, [...] oleh menyempitnya daerah resapan air.', benar: 'melainkan', s: ['tetapi', 'namun', 'sedangkan', 'ataupun'], rule: 'Kata ingkar "bukan" (diikuti nomina/frasa preposisional) wajib berpasangan dengan "melainkan", bukan "tetapi".' },
    { kal: 'Baik perguruan tinggi negeri [...] perguruan tinggi swasta wajib menjaga mutu riset akademik.', benar: 'maupun', s: ['ataupun', 'dan juga', 'serta', 'melainkan'], rule: 'Pasangan konjungsi korelatif baku adalah "baik ... maupun ...".' },
    { kal: 'Entah disetujui hari ini [...] pekan depan, proposal ekspedisi laut tersebut tetap harus disiapkan matang.', benar: 'entah', s: ['maupun', 'tetapi', 'melainkan', 'namun'], rule: 'Pasangan korelatif baku untuk menyatakan dua kemungkinan setara adalah "entah ... entah ...".' },
    { kal: 'Sedemikian rapatnya kanopi hutan hujan itu [...] cahaya matahari nyaris tidak menyentuh lantai hutan.', benar: 'sehingga', s: ['tetapi', 'padahal', 'melainkan', 'sedangkan'], rule: 'Pasangan konjungsi korelatif penyebaban tingkat adalah "sedemikian ... sehingga ...".' },
    { kal: 'Jangankan membeli mikroskop elektron baru, [...] merawat lensa optik lama pun anggaran laboratorium itu masih terbatas.', benar: 'untuk', s: ['tetapi', 'melainkan', 'sedangkan', 'namun'], rule: 'Konstruksi korelatif pertentangan ekstrem "jangankan ..., ... pun ..." tidak boleh dipasangkan dengan kata "tetapi/melainkan".' },
    { kal: 'Komite etik menimbang apakah uji klinis tahap ketiga dilanjutkan bulan ini [...] ditunda hingga audit sampel selesai.', benar: 'ataukah', s: ['maupun', 'melainkan', 'tetapi', 'namun'], rule: 'Pasangan konjungsi korelatif pilihan taklangsung yang baku adalah "apakah ... ataukah ...".' }
  ];
  korPairs.forEach((kp) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Konjungsi & Kepaduan Paragraf',
        `Lengkapi kalimat berikut agar memenuhi kaidah konjungsi korelatif baku!\n"${kp.kal}"`,
        'Kata penghubung yang PALING TEPAT untuk mengisi bagian rumpang adalah...',
        kp.benar,
        kp.s,
        kp.rule,
        'Hafalkan pasangan jodoh konjungsi korelatif: tidak...tetapi, bukan...melainkan, baik...maupun, tidak hanya...tetapi juga.'
      )
    );
  });

  // Set 3 (7 soal): Deteksi Kalimat Sumbang / Tidak Padu dalam Paragraf
  const sumbangSets = [
    { p: '(1) Terumbu karang melindungi garis pantai dari energi gelombang besar. (2) Ribuan spesies ikan karang menggantungkan siklus hidupnya pada celah kalsium karbonat karang. (3) Harga tiket pesawat domestik mengalami penyesuaian menjelang musim liburan sekolah. (4) Oleh sebab itu, pemutihan karang akibat kenaikan suhu laut mengancam ketahanan pangan nelayan.', ans: 'Kalimat (3)', exp: 'Paragraf membahas fungsi ekologis terumbu karang (1, 2, 4), sedangkan kalimat (3) membahas harga tiket pesawat sehingga tidak padu.' },
    { p: '(1) Membaca nyaring selama lima belas menit setiap malam memperkaya kosakata anak usia dini. (2) Interaksi tanya jawab seputar gambar buku turut melatih daya imajinasi dan empati anak. (3) Pabrik kertas nasional meningkatkan impor bubur kayu dari Eropa Utara. (4) Kebiasaan literasi keluarga ini menjadi fondasi kesiapan belajar anak saat memasuki sekolah dasar.', ans: 'Kalimat (3)', exp: 'Paragraf fokus pada manfaat membaca nyaring bagi perkembangan anak (1, 2, 4). Kalimat (3) tentang impor bubur kayu pabrik kertas menyimpang dari fokus paragraf.' },
    { p: '(1) Kereta rel listrik menjadi tulang punggung mobilitas jutaan pekerja komuter Jabodetabek setiap hari. (2) Ketepatan jadwal keberangkatan dan integrasi halte bus pengumpan terus ditingkatkan. (3) Lokomotif uap pertama di Inggris dirancang oleh George Stephenson pada abad ke-19. (4) Integrasi antarmoda tersebut menekan waktu tempuh rata-rata komuter hingga dua puluh menit.', ans: 'Kalimat (3)', exp: 'Topik paragraf adalah layanan komuter modern dan integrasi antarmoda (1, 2, 4), bukan sejarah lokomotif uap abad ke-19 di Inggris (3).' },
    { p: '(1) Fermentasi tempe oleh kapang Rhizopus oligosporus memecah protein kompleks kedelai menjadi asam amino yang lebih mudah diserap tubuh. (2) Proses fermentasi ini juga meningkatkan ketersediaan vitamin B12 nabati secara alami. (3) Kedelai hitam sering dijadikan bahan baku pembuatan kecap manis di berbagai daerah. (4) Kandungan gizi tinggi dengan harga terjangkau menjadikan tempe sumber protein unggulan.', ans: 'Kalimat (3)', exp: 'Kalimat (1), (2), dan (4) secara padu mengulas gizi fermentasi tempe, sedangkan kalimat (3) melompat ke topik pembuatan kecap manis dari kedelai hitam.' },
    { p: '(1) Taman nasional di Kalimantan Tengah mengoperasikan kamera jebak inframerah untuk memantau populasi orang utan liar. (2) Kamera otomatis tersebut merekam pergerakan satwa siang dan malam tanpa mengganggu perilaku alaminya. (3) Fotografi pernikahan luar ruang kian diminati pasangan muda di kota besar. (4) Data rekaman kamera jebak membantu polisi hutan memetakan koridor jelajah satwa yang harus dilindungi.', ans: 'Kalimat (3)', exp: 'Kalimat (3) tentang fotografi pernikahan sama sekali tidak berkaitan dengan pemantauan konservasi orang utan menggunakan kamera jebak.' },
    { p: '(1) Pemanfaatan abu terbang sisa pembakaran batu bara sebagai campuran beton ramah lingkungan terus dikembangkan peneliti teknik sipil. (2) Substitusi sebagian semen portland dengan abu terbang terbukti meningkatkan kuat tekan beton jangka panjang. (3) Cat dinding berwarna cerah memberi kesan luas pada ruang tamu berukuran sempit. (4) Inovasi material konstruksi ini sekaligus mengurangi tumpukan limbah industri pembangkit.', ans: 'Kalimat (3)', exp: 'Kalimat (1), (2), dan (4) membahas beton ramah lingkungan berbahan abu terbang, sedangkan kalimat (3) membahas estetika cat ruang tamu.' },
    { p: '(1) Irigasi tetes menyalurkan air langsung ke zona perakaran tanaman hortikultura melalui pipa berpori mikro. (2) Metode ini mampu menghemat pemakaian air hingga 50 persen dibandingkan penggenangan terbuka. (3) Olahraga renang gaya bebas sangat efektif melatih kapasitas paru-paru atlet muda. (4) Efisiensi air tersebut sangat membantu petani lahan kering tetap berproduksi saat kemarau.', ans: 'Kalimat (3)', exp: 'Kalimat (1), (2), dan (4) membahas efisiensi irigasi tetes pada pertanian lahan kering, sementara kalimat (3) membahas olahraga renang sehingga sumbang.' }
  ];
  sumbangSets.forEach((ss) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Konjungsi & Kepaduan Paragraf',
        ss.p,
        'Manakah kalimat yang TIDAK PADU (sumbang) sehingga harus dihilangkan agar paragraf tersebut koheren?',
        ss.ans,
        ['Kalimat (1)', 'Kalimat (2)', 'Kalimat (4)', 'Seluruh kalimat sudah padu'],
        ss.exp,
        'Cari 1 kalimat yang subjek/pembahasannya "keluar jalur" sementara 3 kalimat lainnya saling menyambung.'
      )
    );
  });

  // Set 4 (7 soal): Konjungsi Intrakalimat & Preposisi Idiomatis Baku
  const intraVsAntar = [
    { kal: 'Petani tetap menanam varietas padi lokal [...] kemarau diperkirakan berlangsung lebih panjang.', benar: 'meskipun', s: ['Akan tetapi,', 'Oleh karena itu,', 'Namun,', 'Dengan demikian,'], exp: 'Karena berada di TENGAH kalimat (intrakalimat) tanpa titik sebelumnya, wajib memakai konjungsi subordinatif intrakalimat "meskipun", bukan konjungsi antarkalimat seperti "Namun" atau "Akan tetapi".' },
    { kal: 'Debit sungai menyusut tajam [...] turbin pembangkit mikrohidro hanya beroperasi separuh kapasitas.', benar: 'sehingga', s: ['Oleh sebab itu,', 'Namun,', 'Sebaliknya,', 'Padahal'], exp: 'Hubungan klausa pertama dan kedua adalah sebab-akibat di dalam satu kalimat (intrakalimat), sehingga kata hubung yang tepat adalah "sehingga".' },
    { kal: 'Data survei menunjukkan minat baca digital meningkat, [...] ketersediaan buku elektronik bermutu di daerah terpencil masih minim.', benar: 'tetapi', s: ['Namun', 'Akan tetapi', 'Oleh karena itu', 'Sehingga'], exp: 'Di tengah kalimat majemuk setara setelah tanda koma, konjungsi pertentangan intrakalimat yang baku adalah "tetapi" atau "sedangkan" ("Namun" hanya boleh di awal kalimat baru!).' },
    { kal: 'Laboratorium tetap membuka layanan uji sampel air [...] hari Sabtu apabila terjadi kasus pencemaran mendadak.', benar: 'pada', s: ['di', 'dalam', 'oleh', 'daripada'], exp: 'Keterangan waktu (hari, tanggal, bulan, tahun) dalam bahasa baku didahului kata depan "pada" ("pada hari Sabtu"), bukan "di" (yang khusus untuk tempat fisik).' },
    { kal: 'Keberhasilan restorasi hutan bakau bergantung [...] keterlibatan aktif masyarakat pesisir setempat.', benar: 'pada', s: ['dari', 'terhadap', 'dengan', 'oleh'], exp: 'Pasangan preposisi idiomatis yang baku dalam bahasa Indonesia adalah "bergantung pada" (bukan "tergantung dari").' },
    { kal: 'Peraturan baru itu sesuai [...] standar keselamatan penerbangan sipil internasional.', benar: 'dengan', s: ['pada', 'oleh', 'bagi', 'daripada'], exp: 'Pasangan ungkapan idiomatis baku adalah "sesuai dengan", "sejalan dengan", dan "berkaitan dengan".' },
    { kal: 'Para peneliti berdiskusi [...] metode kalibrasi sensor kualitas udara berbiaya rendah.', benar: 'tentang', s: ['daripada', 'kepada', 'bagi', 'oleh'], exp: 'Verba intransitif "berdiskusi" diikuti preposisi "tentang" atau "mengenai" untuk memperkenalkan pokok bahasan (bukan objek langsung maupun "daripada").' }
  ];
  intraVsAntar.forEach((iva) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Konjungsi & Kepaduan Paragraf',
        `Cermati kalimat rumpang berikut!\n"${iva.kal}"`,
        'Kata penghubung atau preposisi baku yang paling tepat untuk mengisi bagian rumpang tersebut adalah...',
        iva.benar,
        iva.s,
        iva.exp,
        'Ingat perbedaan emas PBM: "tetapi" dipakai di TENGAH kalimat setelah koma, sedangkan "Namun," wajib di AWAL kalimat!'
      )
    );
  });

  // Set 5 (7 soal): Transisi Kontras, Ilustrasi, & Penegasan Antarkalimat
  const transisiLanjut = [
    { w: '(1) Negara-negara di belahan bumi utara memasuki puncak musim dingin pada bulan Januari. (2) [...], wilayah Indonesia yang dilintasi garis khatulistiwa justru sedang mengalami puncak musim hujan monsun barat.', b: 'Sebaliknya', s: ['Oleh sebab itu', 'Dengan demikian', 'Sebagai contoh', 'Selanjutnya'], e: 'Kalimat (1) dan kalimat (2) mempertentangkan dua kondisi geografis yang berkebalikan pada waktu bersamaan, sehingga transisi yang tepat adalah "Sebaliknya,".' },
    { w: '(1) Sejumlah mineral kritis sangat dibutuhkan dalam manufaktur baterai kendaraan listrik modern. (2) [...], nikel dan kobalt berperan menstabilkan kepadatan energi katode agar jarak tempuh baterai makin jauh.', b: 'Sebagai contoh', s: ['Akan tetapi', 'Sebaliknya', 'Akibatnya', 'Padahal'], e: 'Kalimat (2) memberikan rincian contoh spesifik ("nikel dan kobalt") dari istilah umum "mineral kritis" pada kalimat (1). Maka konjungsi ilustrasi "Sebagai contoh," paling tepat.' },
    { w: '(1) Uji laboratorium membuktikan ekstrak daun kelor mengandung antioksidan flavonoid yang tinggi. (2) Kandungan zat besi dan proteinnya pun melampaui rata-rata sayuran hijau daun lainnya. (3) [...], pemanfaatan tepung daun kelor sebagai fortifikasi pangan pendamping balita sangat beralasan secara ilmiah.', b: 'Dengan demikian', s: ['Sebaliknya', 'Meskipun begitu', 'Akan tetapi', 'Padahal'], e: 'Kalimat (3) merangkum simpulan akhir dari dua bukti nutrisi pada kalimat (1) dan (2), sehingga penanda simpulan "Dengan demikian," adalah pilihan paling tepat.' },
    { w: '(1) Peringatan dini gelombang tinggi telah disiarkan oleh stasiun meteorologi maritim sejak kemarin sore. (2) [...], beberapa kapal wisata berukuran kecil masih nekat berlayar melintasi perairan terbuka tanpa jaket pelampung memadai.', b: 'Meskipun demikian', s: ['Oleh karena itu', 'Dengan demikian', 'Sebagai contoh', 'Selanjutnya'], e: 'Kalimat (2) memaparkan tindakan yang tetap dilakukan walau sudah ada peringatan pada kalimat (1). Hubungan konsesif antarkalimat ditandai oleh "Meskipun demikian,".' },
    { w: '(1) Perpustakaan daerah kini menyediakan akses jurnal ilmiah digital gratis bagi seluruh pelajar dan mahasiswa. (2) [...], ruang diskusi kedap suara dan fasilitas internet cepat juga dibuka hingga pukul delapan malam.', b: 'Di samping itu', s: ['Sebaliknya', 'Akibatnya', 'Namun demikian', 'Padahal'], e: 'Kalimat (2) menambahkan fasilitas pendukung lain yang sejajar dengan layanan pada kalimat (1), sehingga ungkapan penambah "Di samping itu," paling padu.' },
    { w: '(1) Banyak pengguna menganggap penyetelan suhu pendingin ruangan pada angka 16 derajat Celsius akan mendinginkan kamar lebih cepat. (2) [...], kompresor mesin bekerja dengan kecepatan konstan dan hanya memboroskan tagihan listrik ketika dipaksa mencapai suhu ekstrem tersebut.', b: 'Padahal', s: ['Oleh sebab itu', 'Selanjutnya', 'Dengan demikian', 'Misalnya'], e: 'Kalimat (2) mengungkap fakta sebenarnya yang bertolak belakang dengan anggapan keliru pada kalimat (1). Penanda kontras faktual yang paling tepat adalah "Padahal,".' },
    { w: '(1) Tim restorasi arsip berhasil menyelamatkan ratusan naskah lontar kuno dari kerusakan jamur lembap. (2) [...], seluruh naskah tersebut kini telah didigitalisasi dalam resolusi tinggi agar dapat diakses peneliti lintas generasi.', b: 'Bahkan', s: ['Sebaliknya', 'Akan tetapi', 'Padahal', 'Meskipun demikian'], e: 'Kalimat (2) memberikan penguatan capaian yang lebih tinggi daripada sekadar penyelamatan fisik pada kalimat (1), sehingga konjungsi penguat "Bahkan," paling tepat.' }
  ];
  transisiLanjut.forEach((tl) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Konjungsi & Kepaduan Paragraf',
        tl.w,
        'Ungkapan penghubung antarkalimat yang PALING TEPAT untuk mengisi bagian rumpang adalah...',
        tl.b,
        tl.s,
        tl.e,
        'Bedakan fungsi transisi: Sebaliknya (kontras), Sebagai contoh (ilustrasi), Padahal (fakta penyanggah), Dengan demikian (simpulan).'
      )
    );
  });

  global.SNBT_BANKS = global.SNBT_BANKS || {};
  global.SNBT_BANKS.PBM = items;
})(window);
