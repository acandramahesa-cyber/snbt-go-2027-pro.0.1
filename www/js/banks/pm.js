/* ==========================================================================
   js/banks/pm.js — Bank Soal Penalaran Matematika (PM) • Tepat 142 Soal
   Bab:
   1. Aritmetika Sosial & Finansial (29 soal)
   2. Perbandingan, Laju, & Skala (29 soal)
   3. Peluang & Kombinatorika Terapan (28 soal)
   4. Geometri & Pengukuran Kontekstual (28 soal)
   5. Analisis Grafik, Tabel, & Data (28 soal)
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

  function fmtRp(num) {
    return 'Rp' + Math.round(num).toLocaleString('id-ID');
  }

  function makeDistinctOptions(correctVal, candidateDistractors) {
    const corrStr = String(correctVal);
    const out = [corrStr];
    for (let i = 0; i < candidateDistractors.length && out.length < 5; i++) {
      const s = String(candidateDistractors[i]);
      if (s && !out.includes(s)) out.push(s);
    }
    let step = 1;
    while (out.length < 5) {
      const fallback = `${corrStr} (+${step})`;
      if (!out.includes(fallback)) out.push(fallback);
      step += 1;
    }
    return out;
  }

  function packQuestion(num, bab, wacana, pertanyaan, correctVal, distractors, pembahasan, tips) {
    const id = 'PM-' + String(num).padStart(3, '0');
    const rawOpts = makeDistinctOptions(correctVal, distractors);
    const order = seededOrder(num * 47 + 17);
    const opsi = order.map((idx) => rawOpts[idx]);
    const jawaban = order.indexOf(0);
    return {
      id,
      subtes: 'PM',
      bab,
      wacana: wacana || '',
      pertanyaan,
      opsi,
      jawaban,
      pembahasan,
      tips: tips || 'Terjemahkan cerita kontekstual ke dalam model persamaan sederhana sebelum menghitung.'
    };
  }

  const items = [];
  let seq = 0;

  // =========================================================================
  // BAB 1: ARITMETIKA SOSIAL & FINANSIAL (29 SOAL)
  // =========================================================================
  // 1A. Diskon Bertingkat Toko Buku / Elektronik (15 soal)
  for (let i = 1; i <= 15; i++) {
    seq += 1;
    const hargaAwal = (150 + i * 20) * 1000;
    const d1 = 20;
    const d2 = (i % 2 === 0) ? 10 : 15;
    const setelahD1 = hargaAwal * (100 - d1) / 100;
    const bayar = setelahD1 * (100 - d2) / 100;
    const jebakanJumlah = hargaAwal * (100 - (d1 + d2)) / 100;

    items.push(
      packQuestion(
        seq,
        'Aritmetika Sosial & Finansial',
        `Sebuah toko perlengkapan belajar menggelar promo akhir semester dengan skema diskon bertingkat "${d1}% + ${d2}%" untuk sebuah tas ransel berlabel harga awal ${fmtRp(hargaAwal)}.`,
        'Berapakah nominal uang yang harus dibayarkan pembeli di kasir setelah kedua diskon diterapkan?',
        fmtRp(bayar),
        [fmtRp(jebakanJumlah), fmtRp(setelahD1), fmtRp(bayar + 5000), fmtRp(bayar - 4000)],
        `Diskon bertingkat "${d1}% + ${d2}%" TIDAK dijumlahkan langsung menjadi ${d1 + d2}%, melainkan dihitung berurutan:\n1) Harga setelah diskon pertama (${d1}%): ${100 - d1}% × ${fmtRp(hargaAwal)} = ${fmtRp(setelahD1)}.\n2) Harga setelah diskon tambahan (${d2}%): ${100 - d2}% × ${fmtRp(setelahD1)} = ${fmtRp(bayar)}.`,
        'Ingat: Diskon a% + b% artinya bayar = (100% − a%) × (100% − b%) × Harga Awal!'
      )
    );
  }

  // 1B. Tabungan Bunga Tunggal & Target Keuntungan UMKM (14 soal)
  for (let i = 1; i <= 14; i++) {
    seq += 1;
    const modal = (2000 + i * 500) * 1000;
    const ratePa = 6 + (i % 4) * 2; // % per tahun (genap agar habis dibagi)
    const bulan = (i % 2 === 0) ? 9 : 6;
    const bunga = Math.round(modal * (ratePa / 100) * (bulan / 12));
    const saldoAkhir = modal + bunga;

    items.push(
      packQuestion(
        seq,
        'Aritmetika Sosial & Finansial',
        `Koperasi mahasiswa menawarkan simpanan berjangka dengan sistem bunga tunggal sebesar ${ratePa}% per tahun (tanpa potongan administrasi). Dina menyimpan dana pendidikan sebesar ${fmtRp(modal)}.`,
        `Berapakah total tabungan Dina setelah mengendap selama ${bulan} bulan?`,
        fmtRp(saldoAkhir),
        [fmtRp(modal + modal * (ratePa / 100)), fmtRp(bunga), fmtRp(saldoAkhir + 25000), fmtRp(saldoAkhir - 20000)],
        `Rumus bunga tunggal selama n bulan:\nBunga = Modal × (p% / tahun) × (n / 12)\nBunga = ${fmtRp(modal)} × (${ratePa}/100) × (${bulan}/12) = ${fmtRp(bunga)}.\nTotal tabungan akhir = ${fmtRp(modal)} + ${fmtRp(bunga)} = ${fmtRp(saldoAkhir)}.`,
        'Pastikan satuan waktu selaras: jika suku bunga per tahun, kalikan durasi bulan dengan pecahan (bulan / 12).'
      )
    );
  }

  // =========================================================================
  // BAB 2: PERBANDINGAN, LAJU, & SKALA (29 SOAL)
  // =========================================================================
  // 2A. Laju Kerja Bersama (Pompa / Mesin Cetak / Pekerja) (15 soal)
  const lajuPairs = [
    [6, 12], [4, 12], [10, 15], [12, 24], [8, 24],
    [15, 30], [12, 60], [20, 30], [9, 18], [14, 28],
    [16, 48], [18, 36], [20, 60], [24, 48], [30, 60]
  ];
  lajuPairs.forEach(([tA, tB], idx) => {
    seq += 1;
    const tGab = (tA * tB) / (tA + tB);
    items.push(
      packQuestion(
        seq,
        'Perbandingan, Laju, & Skala',
        `Di sebuah pusat percetakan modul ujian, Mesin A sendirian sanggup mencetak seluruh pesanan dalam waktu ${tA} menit, sedangkan Mesin B sendirian sanggup menyelesaikannya dalam waktu ${tB} menit.`,
        'Jika kedua mesin dinyalakan bersama-sama sejak awal dengan laju konstan, berapa waktu yang dibutuhkan untuk menyelesaikan pesanan tersebut?',
        `${tGab} menit`,
        [`${(tA + tB) / 2} menit`, `${tA + tB} menit`, `${Math.max(1, tGab - 2)} menit`, `${tGab + 3} menit`],
        `Gunakan rumus cepat laju kerja gabungan dua alat:\n1/t_gab = 1/${tA} + 1/${tB} → t_gab = (${tA} × ${tB}) / (${tA} + ${tB}) = ${tA * tB} / ${tA + tB} = ${tGab} menit.`,
        'Rumus kilat kerja bersama 2 pihak: t_gabungan = (A × B) / (A + B)!'
      )
    );
  });

  // 2B. Perbandingan Berbalik Nilai Proyek Konstruksi & Pakan (14 soal)
  for (let i = 1; i <= 14; i++) {
    seq += 1;
    const pekerjaAwal = 12 + (i % 4) * 4;
    const hariTarget = 25 + i * 2;
    const hariJalan = 5 + i * 2; // sehingga sisa hari normal = 20 hari!
    const sisaNormal = hariTarget - hariJalan; // tepat 20 hari
    const hariLibur = 4; // sisa hari efektif = 16 hari
    const sisaEfektif = sisaNormal - hariLibur; // 16 hari
    // pekerjaAwal * 20 = pekerjaBaru * 16 -> agar bulat pastikan pekerjaAwal kelipatan 4! (12, 16, 20, 24 -> *20 / 16 = *5/4 -> pasti bulat!!)
    const pekerjaBaru = (pekerjaAwal * sisaNormal) / sisaEfektif;
    const tambahan = pekerjaBaru - pekerjaAwal;

    items.push(
      packQuestion(
        seq,
        'Perbandingan, Laju, & Skala',
        `Renovasi laboratorium sekolah direncanakan selesai dalam ${hariTarget} hari oleh ${pekerjaAwal} pekerja. Setelah dikerjakan selama ${hariJalan} hari, pekerjaan terhenti selama ${hariLibur} hari akibat kendala cuaca.`,
        'Agar renovasi tetap selesai tepat waktu sesuai jadwal semula, berapa banyak pekerja TAMBAHAN yang harus didatangkan?',
        `${tambahan} orang`,
        [`${pekerjaBaru} orang`, `${tambahan + 2} orang`, `${Math.max(1, tambahan - 1)} orang`, `${hariLibur} orang`],
        `Sisa beban kerja setelah berjalan ${hariJalan} hari = ${pekerjaAwal} pekerja × ${sisaNormal} hari = ${pekerjaAwal * sisaNormal} orang-hari.\nSisa waktu efektif setelah terhenti ${hariLibur} hari = ${sisaNormal} − ${hariLibur} = ${sisaEfektif} hari.\nTotal pekerja yang dibutuhkan = ${pekerjaAwal * sisaNormal} / ${sisaEfektif} = ${pekerjaBaru} orang.\nMaka pekerja TAMBAHAN = ${pekerjaBaru} − ${pekerjaAwal} = ${tambahan} orang (atau pakai rumus kilat: P_tambah = (P_awal × libur) / sisa_hari_efektif = (${pekerjaAwal} × ${hariLibur}) / ${sisaEfektif} = ${tambahan}).`,
        'Rumus Sakti Proyek Terhenti: Pekerja Tambahan = (Pekerja Awal × Hari Berhenti) / Sisa Hari Efektif!'
      )
    );
  }

  // =========================================================================
  // BAB 3: PELUANG & KOMBINATORIKA TERAPAN (28 SOAL)
  // =========================================================================
  // 3A. Kaidah Pencacahan Kode / PIN / Kursi (14 soal unik)
  const permConfigs = [
    [5, 2, 'loker perpustakaan'], [6, 2, 'brankas laboratorium'], [7, 2, 'pintu ruang server'], [8, 2, 'panel sensor cuaca'], [9, 2, 'lemari arsip digital'],
    [5, 3, 'terminal tiket mandiri'], [6, 3, 'loker asrama mahasiswa'], [7, 3, 'kotak penyimpanan alat ukur'], [8, 3, 'sistem absensi biometrik'], [9, 3, 'mesin peminjaman buku'],
    [5, 4, 'kunci brankas koperasi'], [6, 4, 'panel kendali pompa'], [7, 4, 'kode verifikasi ujian'], [10, 3, 'gerbang parkir otomatis']
  ];

  permConfigs.forEach(([nPilihan, kDigit, perangkat]) => {
    seq += 1;
    let ans = 1;
    const faktorArr = [];
    for (let d = 0; d < kDigit; d++) {
      ans *= (nPilihan - d);
      faktorArr.push(nPilihan - d);
    }
    let factK = 1;
    for (let d = 1; d <= kDigit; d++) factK *= d;

    items.push(
      packQuestion(
        seq,
        'Peluang & Kombinatorika Terapan',
        `Sistem keamanan ${perangkat} meminta pengguna membuat kode akses terdiri atas ${kDigit} digit angka BERBEDA yang dipilih dari ${nPilihan} tombol angka yang tersedia.`,
        'Berapa banyak susunan kode akses berbeda yang dapat dibuat?',
        `${ans} kode`,
        [
          `${Math.pow(nPilihan, kDigit)} kode`,
          `${Math.max(1, Math.round(ans / factK))} kode`,
          `${ans + nPilihan} kode`,
          `${ans - kDigit} kode`
        ],
        `Karena urutan digit pada kode akses membedakan hasil dan angka TIDAK BOLEH berulang, gunakan aturan pengisian tempat (permutasi ${kDigit} dari ${nPilihan}):\nTotal kode = ${faktorArr.join(' × ')} = ${ans} kode.`,
        'Bedakan Permutasi vs Kombinasi: untuk kode PIN/jabatan/kursi berjajar (urutan penting) pakai perkalian turun; untuk tim/jabat tangan (urutan tidak penting) bagi dengan k!'
      )
    );
  });

  // 3B. Pemilihan Tim Delegasi Bersyarat (Kombinasi) (14 soal unik)
  function comb(n, r) {
    if (r < 0 || r > n) return 0;
    if (r === 0 || r === n) return 1;
    let res = 1;
    for (let k = 1; k <= r; k++) {
      res = (res * (n - k + 1)) / k;
    }
    return Math.round(res);
  }

  const teamConfigs = [
    [4, 4, 2, 2], [5, 4, 2, 2], [6, 4, 2, 2], [7, 4, 2, 2], [8, 4, 2, 2],
    [5, 5, 2, 2], [6, 5, 2, 2], [7, 5, 2, 2], [6, 6, 2, 2], [7, 6, 2, 2],
    [5, 4, 3, 2], [6, 4, 3, 2], [6, 5, 3, 2], [7, 5, 3, 2]
  ];

  teamConfigs.forEach(([nPutra, nPutri, pilihPutra, pilihPutri]) => {
    seq += 1;
    const cPa = comb(nPutra, pilihPutra);
    const cPi = comb(nPutri, pilihPutri);
    const ans = cPa * cPi;
    const totalPilih = pilihPutra + pilihPutri;

    items.push(
      packQuestion(
        seq,
        'Peluang & Kombinatorika Terapan',
        `Dari ${nPutra} kandidat siswa putra dan ${nPutri} kandidat siswa putri terbaik, sekolah akan mengirim tim delegasi olimpiade yang terdiri atas tepat ${pilihPutra} putra dan ${pilihPutri} putri.`,
        'Banyak susunan tim delegasi berbeda yang dapat dibentuk adalah...',
        `${ans} cara`,
        [
          `${cPa + cPi} cara`,
          `${comb(nPutra + nPutri, totalPilih)} cara`,
          `${ans * 2} cara`,
          `${ans + 5} cara`
        ],
        `Pemilihan anggota tim tidak memperhatikan urutan, sehingga menggunakan Kombinasi:\n• Memilih ${pilihPutra} putra dari ${nPutra}: C(${nPutra}, ${pilihPutra}) = ${cPa} cara.\n• Memilih ${pilihPutri} putri dari ${nPutri}: C(${nPutri}, ${pilihPutri}) = ${cPi} cara.\nKarena kedua syarat terjadi bersamaan ("dan"), kalikan: ${cPa} × ${cPi} = ${ans} cara.`,
        'Kata hubung "DAN" pada pemilihan kombinasi selalu berarti KALI (×), sedangkan "ATAU" berarti TAMBAH (+).'
      )
    );
  });

  // =========================================================================
  // BAB 4: GEOMETRI & PENGUKURAN KONTEKSTUAL (28 SOAL)
  // =========================================================================
  // 4A. Jalan Setapak di Sekeliling Taman / Kolam Persegi Panjang (14 soal)
  for (let i = 1; i <= 14; i++) {
    seq += 1;
    const p = 10 + i * 2;
    const l = 6 + i;
    const w = (i % 2 === 0) ? 2 : 1; // lebar jalan di sekeliling luar
    const pLuar = p + 2 * w;
    const lLuar = l + 2 * w;
    const luasJalan = pLuar * lLuar - p * l;

    items.push(
      packQuestion(
        seq,
        'Geometri & Pengukuran Kontekstual',
        `Sebuah kolam ikan berbentuk persegi panjang berukuran panjang ${p} m dan lebar ${l} m. Di sekeliling tepi luar kolam tersebut akan dipasang jalan setapak dari batu alam dengan lebar seragam ${w} m.`,
        'Luas seluruh permukaan jalan setapak yang mengelilingi kolam tersebut adalah...',
        `${luasJalan} m²`,
        [
          `${(p + w) * (l + w) - p * l} m²`,
          `${2 * (p + l) * w} m²`,
          `${pLuar * lLuar} m²`,
          `${luasJalan + 4} m²`
        ],
        `Hati-hati! Lebar jalan ${w} m berada di KEDUA sisi (kiri-kanan serta atas-bawah), sehingga ukuran luar menjadi:\n• Panjang luar = ${p} + 2(${w}) = ${pLuar} m\n• Lebar luar = ${l} + 2(${w}) = ${lLuar} m\nLuas jalan = Luas luar − Luas kolam = (${pLuar} × ${lLuar}) − (${p} × ${l}) = ${pLuar * lLuar} − ${p * l} = ${luasJalan} m².`,
        'Jangan lupa menambah 2 × lebar jalan (kiri + kanan), bukan cuma 1 × lebar jalan!'
      )
    );
  }

  // 4B. Debit Pengisian Tangki / Tandon Air & Trigonometri Sudut Elevasi (14 soal)
  for (let i = 1; i <= 14; i++) {
    seq += 1;
    if (i <= 7) {
      // Tangki balok diisi pompa dalam liter/menit (1 m^3 = 1.000 liter)
      const pM = 2 + (i % 3);
      const lM = 2;
      const tDm = 10 + i * 2; // tinggi dalam desimeter -> volume liter = (pM*10) * (lM*10) * tDm!
      const volLiter = (pM * 10) * (lM * 10) * tDm;
      const debit = 50 * (pM * lM); // liter per menit -> habis membagi volLiter!
      const menit = volLiter / debit;

      items.push(
        packQuestion(
          seq,
          'Geometri & Pengukuran Kontekstual',
          `Sebuah bak penampungan air bersih berbentuk balok memiliki panjang ${pM} m, lebar ${lM} m, dan tinggi ${tDm / 10} m. Bak yang semula kosong tersebut diisi air melalui pipa dengan debit tetap ${debit} liter per menit.`,
          'Waktu yang diperlukan hingga bak penampungan tersebut terisi penuh adalah...',
          `${menit} menit`,
          [`${menit / 2} menit`, `${menit + 10} menit`, `${menit * 2} menit`, `${Math.max(5, menit - 8)} menit`],
          `Ubah volume bak ke dalam satuan liter (1 m³ = 1.000 liter):\nVolume = ${pM} × ${lM} × ${tDm / 10} m³ = ${(pM * lM * tDm) / 10} m³ = ${volLiter.toLocaleString('id-ID')} liter.\nWaktu pengisian = Volume / Debit = ${volLiter} / ${debit} = ${menit} menit.`,
          'Konversi wajib pengukuran cairan: 1 m³ = 1.000 dm³ = 1.000 liter!'
        )
      );
    } else {
      // Sudut elevasi pengamat ke puncak menara (tan 45° = 1 atau tan 30°/60°)
      const jarak = 18 + (i - 7) * 6;
      const tinggiMata = 1.6;
      // Sudut elevasi 45° -> tan 45° = 1 -> selisih tinggi = jarak!
      const tinggiMenara = jarak + tinggiMata;

      items.push(
        packQuestion(
          seq,
          'Geometri & Pengukuran Kontekstual',
          `Seorang teknisi yang memiliki tinggi posisi mata ${tinggiMata.toString().replace('.', ',')} m berdiri pada jarak mendatar ${jarak} m dari kaki sebuah menara pemancar. Ia melihat puncak menara dengan sudut elevasi tepat 45°.`,
          'Tinggi menara pemancar tersebut diukur dari permukaan tanah datar adalah...',
          `${tinggiMenara.toString().replace('.', ',')} m`,
          [
            `${jarak} m`,
            `${(jarak - tinggiMata).toFixed(1).replace('.', ',')} m`,
            `${(jarak * 2).toString()} m`,
            `${(tinggiMenara + 2).toFixed(1).replace('.', ',')} m`
          ],
          `Pada segitiga siku-siku pandangan, tan 45° = (tinggi puncak dari mata) / jarak mendatar.\nKarena tan 45° = 1, maka tinggi puncak dari mata = 1 × ${jarak} m = ${jarak} m.\nTambahkan tinggi mata pengamat dari tanah: Tinggi total menara = ${jarak} + ${tinggiMata} = ${tinggiMenara} m.`,
          'Pada soal sudut elevasi, jangan lupa menambahkan tinggi mata pengamat ke hasil hitung segitiga!'
        )
      );
    }
  }

  // =========================================================================
  // BAB 5: ANALISIS GRAFIK, TABEL, & DATA (28 SOAL)
  // =========================================================================
  for (let g = 1; g <= 7; g++) {
    const baseProd = 120 + g * 20; // kuartal 1 (dalam ton)
    const q1 = baseProd;
    const q2 = baseProd + 30;
    const q3 = q2 - 15;
    const q4 = Math.round(q1 * 1.5); // naik 50% dibanding Q1!
    const totalTahun = q1 + q2 + q3 + q4;
    const rataKuartal = totalTahun / 4;
    const persenQ1KeQ2 = ((q2 - q1) / q1) * 100;
    const targetTahunDepan = Math.round(totalTahun * 1.2); // naik 20%

    const tabelWacana =
      `Data Produksi Beras Organik Koperasi Desa Makmur Kelompok-${g} Tahun Ini:\n` +
      `• Kuartal I   : ${q1} ton\n` +
      `• Kuartal II  : ${q2} ton\n` +
      `• Kuartal III : ${q3} ton\n` +
      `• Kuartal IV  : ${q4} ton`;

    // Soal 1 dari tabel: Total & Rata-rata kuartalan
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Analisis Grafik, Tabel, & Data',
        tabelWacana,
        'Rata-rata produksi beras organik per kuartal sepanjang tahun tersebut adalah...',
        `${String(rataKuartal).replace('.', ',')} ton`,
        [
          `${String(rataKuartal + 5).replace('.', ',')} ton`,
          `${q2} ton`,
          `${totalTahun} ton`,
          `${String(rataKuartal - 4).replace('.', ',')} ton`
        ],
        `Jumlahkan produksi keempat kuartal:\nTotal = ${q1} + ${q2} + ${q3} + ${q4} = ${totalTahun} ton.\nRata-rata per kuartal = ${totalTahun} / 4 = ${String(rataKuartal).replace('.', ',')} ton.`,
        'Pastikan pembagi rata-rata sesuai jumlah periode data pada tabel (4 kuartal).'
      )
    );

    // Soal 2 dari tabel: Persentase kenaikan Kuartal I ke Kuartal IV
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Analisis Grafik, Tabel, & Data',
        tabelWacana,
        'Berapa persenkah kenaikan produksi pada Kuartal IV jika dibandingkan terhadap produksi Kuartal I?',
        '50%',
        ['33,3%', `${Math.round(persenQ1KeQ2)}%`, '45%', '60%'],
        `Rumus persentase kenaikan terhadap Kuartal I:\n% Naik = ((Q4 − Q1) / Q1) × 100% = ((${q4} − ${q1}) / ${q1}) × 100% = (${q4 - q1} / ${q1}) × 100% = 50%.`,
        'Penyebut pada rumus "% kenaikan dari A ke B" SELALU nilai awal A, bukan nilai akhir B!'
      )
    );

    // Soal 3 dari tabel: Proyeksi target +20% tahun depan
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Analisis Grafik, Tabel, & Data',
        tabelWacana,
        'Apabila pengurus koperasi menargetkan total produksi tahun depan meningkat sebesar 20% dibandingkan total produksi tahun ini, maka target total produksi tahun depan adalah...',
        `${targetTahunDepan} ton`,
        [
          `${totalTahun + 20} ton`,
          `${Math.round(totalTahun * 1.1)} ton`,
          `${targetTahunDepan + 24} ton`,
          `${q4 * 4} ton`
        ],
        `Total produksi tahun ini = ${q1} + ${q2} + ${q3} + ${q4} = ${totalTahun} ton.\nTarget tahun depan (+20%) = 120% × ${totalTahun} = 1,2 × ${totalTahun} = ${targetTahunDepan} ton.`,
        'Meningkat 20% berarti langsung kalikan total awal dengan 1,2 (atau tambahkan seperlima bagian).'
      )
    );

    // Soal 4 dari tabel: Nilai pendapatan bersih setelah biaya distribusi per ton
    seq += 1;
    const labaBersihPerTon = 8; // juta rupiah
    const pendapatanSemester2 = (q3 + q4) * labaBersihPerTon;
    items.push(
      packQuestion(
        seq,
        'Analisis Grafik, Tabel, & Data',
        `${tabelWacana}\nDiketahui selisih bersih keuntungan koperasi setelah dikurangi biaya penggilingan dan transportasi adalah Rp${labaBersihPerTon} juta untuk setiap ton beras yang terjual habis.`,
        'Total keuntungan bersih yang diperoleh koperasi khusus pada Semester Kedua (gabungan Kuartal III dan Kuartal IV) adalah...',
        `Rp${pendapatanSemester2.toLocaleString('id-ID')} juta`,
        [
          `Rp${((q1 + q2) * labaBersihPerTon).toLocaleString('id-ID')} juta`,
          `Rp${(q4 * labaBersihPerTon).toLocaleString('id-ID')} juta`,
          `Rp${(totalTahun * labaBersihPerTon).toLocaleString('id-ID')} juta`,
          `Rp${(pendapatanSemester2 + 40).toLocaleString('id-ID')} juta`
        ],
        `Semester Kedua mencakup Kuartal III dan Kuartal IV:\nVolume Semester II = ${q3} + ${q4} = ${q3 + q4} ton.\nTotal keuntungan bersih Semester II = ${q3 + q4} × Rp${labaBersihPerTon} juta = Rp${pendapatanSemester2.toLocaleString('id-ID')} juta.`,
        'Cermati batas periode yang ditanyakan (Semester I = Q1+Q2; Semester II = Q3+Q4; Setahun = Q1..Q4)!'
      )
    );
  }

  global.SNBT_BANKS = global.SNBT_BANKS || {};
  global.SNBT_BANKS.PM = items;
})(window);
