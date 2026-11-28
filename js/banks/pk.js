/* ==========================================================================
   js/banks/pk.js — Bank Soal Pengetahuan Kuantitatif (PK) • 143 Soal
   Bab:
   1. Aljabar & Persamaan Kuadrat (29 soal)
   2. Fungsi & Komposisi (29 soal)
   3. Geometri & Sudut (29 soal)
   4. Statistika & Peluang (28 soal)
   5. Kecukupan Data & Kuantitas P vs Q (28 soal)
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

  function makeDistinctOptions(correctVal, candidateDistractors) {
    const corrStr = String(correctVal);
    const out = [corrStr];
    for (let i = 0; i < candidateDistractors.length && out.length < 5; i++) {
      const s = String(candidateDistractors[i]);
      if (s && !out.includes(s)) out.push(s);
    }
    let step = 1;
    while (out.length < 5) {
      const num = Number(correctVal);
      const fallback = Number.isFinite(num) ? String(num + step * 3 + 1) : `${corrStr} (${step})`;
      if (!out.includes(fallback)) out.push(fallback);
      step += 1;
    }
    return out;
  }

  function packQuestion(num, bab, wacana, pertanyaan, correctVal, distractors, pembahasan, tips) {
    const id = 'PK-' + String(num).padStart(3, '0');
    const rawOpts = makeDistinctOptions(correctVal, distractors);
    const order = seededOrder(num * 43 + 29);
    const opsi = order.map((idx) => rawOpts[idx]);
    const jawaban = order.indexOf(0);
    return {
      id,
      subtes: 'PK',
      bab,
      wacana: wacana || '',
      pertanyaan,
      opsi,
      jawaban,
      pembahasan,
      tips: tips || 'Gunakan sifat aljabar simetris atau sketsa cepat agar tidak terjebak hitung panjang.'
    };
  }

  const items = [];
  let seq = 0;

  // =========================================================================
  // BAB 1: ALJABAR & PERSAMAAN KUADRAT (29 SOAL)
  // =========================================================================
  // 1A. Teorema Vieta x1^2 + x2^2 (10 soal)
  for (let i = 1; i <= 10; i++) {
    seq += 1;
    const sum = i + 3; // x1 + x2 = -b/a = sum => b = -sum
    const prod = (i % 5) - 2 + i; // x1 * x2 = c
    const ans = sum * sum - 2 * prod;
    const bSign = `- ${sum}x`;
    const cSign = prod >= 0 ? `+ ${prod}` : `− ${Math.abs(prod)}`;

    items.push(
      packQuestion(
        seq,
        'Aljabar & Persamaan Kuadrat',
        '',
        `Jika x₁ dan x₂ merupakan akar-akar persamaan kuadrat x² ${bSign} ${cSign} = 0, maka nilai dari x₁² + x₂² adalah...`,
        ans,
        [sum * sum + 2 * prod, sum * sum - prod, ans + 4, ans - 3],
        `Gunakan Teorema Vieta pada x² − ${sum}x ${cSign} = 0:\n• x₁ + x₂ = −b/a = ${sum}\n• x₁ · x₂ = c/a = ${prod}\nMaka identitas jumlah kuadrat akar:\nx₁² + x₂² = (x₁ + x₂)² − 2(x₁ · x₂) = (${sum})² − 2(${prod}) = ${sum * sum} − (${2 * prod}) = ${ans}.`,
        'Jangan memfaktorkan akar satu per satu! Langsung pakai x₁² + x₂² = (x₁ + x₂)² − 2x₁x₂.'
      )
    );
  }

  // 1B. SPLDV Nilai Kombinasi Linear (10 soal)
  for (let i = 1; i <= 10; i++) {
    seq += 1;
    const x = i + 2;
    const y = (i % 4) + 2;
    const a1 = 2 + (i % 3);
    const b1 = 3 + (i % 2);
    const c1 = a1 * x + b1 * y;
    const a2 = 1 + ((i + 1) % 2);
    const b2 = -2;
    const c2 = a2 * x + b2 * y;
    const k1 = 3;
    const k2 = 2;
    const ans = k1 * x + k2 * y;

    items.push(
      packQuestion(
        seq,
        'Aljabar & Persamaan Kuadrat',
        '',
        `Diketahui sistem persamaan linear:\n${a1}x + ${b1}y = ${c1}\n${a2}x − 2y = ${c2}\nNilai dari ${k1}x + ${k2}y adalah...`,
        ans,
        [ans + 3, ans - 2, x + y, k1 * y + k2 * x + 1],
        `Eliminasi y dengan menyamakan koefisien y:\n• Persamaan (1) × 2: ${2 * a1}x + ${2 * b1}y = ${2 * c1}\n• Persamaan (2) × ${b1}: ${b1 * a2}x − ${2 * b1}y = ${b1 * c2}\nJumlahkan keduanya: (${2 * a1 + b1 * a2})x = ${2 * c1 + b1 * c2} → x = ${x}.\nSubstitusi x = ${x} ke persamaan (2): ${a2}(${x}) − 2y = ${c2} → 2y = ${a2 * x - c2} → y = ${y}.\nMaka ${k1}x + ${k2}y = ${k1}(${x}) + ${k2}(${y}) = ${ans}.`,
        'Eliminasi variabel yang tandanya sudah berlawanan (+ dan −) agar cukup menjumlahkan kedua persamaan.'
      )
    );
  }

  // 1C. Identitas Selisih Kuadrat & Eksponen Aljabar (9 soal)
  for (let i = 1; i <= 9; i++) {
    seq += 1;
    const p = 50 + i * 5;
    const q = 46 + i * 5; // p - q = 4
    const diff = p - q;
    const sumPQ = p + q;
    const ans = sumPQ; // (p^2 - q^2) / 4 = p + q

    items.push(
      packQuestion(
        seq,
        'Aljabar & Persamaan Kuadrat',
        '',
        `Nilai eksak dari bentuk aljabar (${p}² − ${q}²) / ${diff} adalah...`,
        ans,
        [ans + diff, ans - diff, ans * 2, p * 2],
        `Gunakan identitas selisih dua kuadrat a² − b² = (a + b)(a − b):\n(${p}² − ${q}²) / ${diff} = (${p} + ${q})(${p} − ${q}) / ${diff} = (${sumPQ} × ${diff}) / ${diff} = ${ans}.`,
        'Pantang mengkuadratkan angka puluhan besar secara manual! Faktorkan a² − b² = (a + b)(a − b).'
      )
    );
  }

  // =========================================================================
  // BAB 2: FUNGSI & KOMPOSISI (29 SOAL)
  // =========================================================================
  // 2A. Fungsi Komposisi (f o g)(k) (10 soal)
  for (let i = 1; i <= 10; i++) {
    seq += 1;
    const m = 2 + (i % 4);
    const c = i - 3;
    const k = (i % 5) + 1;
    const gk = k * k + 1;
    const ans = m * gk + c;
    const cStr = c >= 0 ? `+ ${c}` : `− ${Math.abs(c)}`;

    items.push(
      packQuestion(
        seq,
        'Fungsi & Komposisi',
        '',
        `Diketahui fungsi f(x) = ${m}x ${cStr} dan g(x) = x² + 1. Nilai dari komposisi (f ∘ g)(${k}) adalah...`,
        ans,
        [ans + m, ans - 2, Math.pow(m * k + c, 2) + 1, ans + 5],
        `Hitung dari fungsi paling dalam terlebih dahulu, yaitu g(${k}):\n1) g(${k}) = (${k})² + 1 = ${gk}\n2) Substitusikan hasilnya ke fungsi f: (f ∘ g)(${k}) = f(${gk}) = ${m}(${gk}) ${cStr} = ${ans}.`,
        'Untuk (f ∘ g)(k) angka spesifik, jangan cari rumus umum (f ∘ g)(x)! Hitung g(k) dulu lalu masukkan angkanya ke f.'
      )
    );
  }

  // 2B. Invers Fungsi Pecahan Linear f^-1(k) (10 soal)
  for (let i = 1; i <= 10; i++) {
    seq += 1;
    // Pilih x_ans bulat dulu lalu hitung y = f(x_ans) agar f^-1(y) dijamin bilangan bulat!
    const xAns = i + 2;
    const a = 2 + (i % 3);
    const b = i + 1;
    const d = xAns - 1; // sehingga x - d = 1 => penyebut = 1!
    const yInput = a * xAns + b; // karena (a*xAns + b) / (xAns - d) = (a*xAns + b) / 1!

    items.push(
      packQuestion(
        seq,
        'Fungsi & Komposisi',
        '',
        `Diketahui fungsi f(x) = (${a}x + ${b}) / (x − ${d}) untuk x ≠ ${d}. Nilai dari fungsi invers f⁻¹(${yInput}) adalah...`,
        xAns,
        [xAns + 1, xAns - 1, xAns + 3, d],
        `Berdasarkan definisi invers fungsi, f⁻¹(${yInput}) = x ekuivalen dengan f(x) = ${yInput}:\n(${a}x + ${b}) / (x − ${d}) = ${yInput}\n${a}x + ${b} = ${yInput}(x − ${d})\n${a}x + ${b} = ${yInput}x − ${yInput * d}\n${b + yInput * d} = (${yInput - a})x → x = ${b + yInput * d} / ${yInput - a} = ${xAns}.`,
        'Trik cepat f⁻¹(k): langsung samakan rumus f(x) = k lalu cari nilai x tanpa perlu membalik rumus umum!'
      )
    );
  }

  // 2C. Pergeseran Argumen Fungsi f(x + p) (9 soal)
  for (let i = 1; i <= 9; i++) {
    seq += 1;
    const p = (i % 3) + 1;
    const m = 3 + (i % 4);
    const b = 2 * i;
    const targetInput = 5 + i;
    // Diketahui f(x - p) = m*x + b. Ditanya f(targetInput). Cari x sehingga x - p = targetInput => x = targetInput + p!
    const xSub = targetInput + p;
    const ans = m * xSub + b;

    items.push(
      packQuestion(
        seq,
        'Fungsi & Komposisi',
        '',
        `Jika diketahui hubungan fungsi f(x − ${p}) = ${m}x + ${b} untuk setiap bilangan real x, maka nilai dari f(${targetInput}) adalah...`,
        ans,
        [m * (targetInput - p) + b, m * targetInput + b, ans + m, ans - p],
        `Agar isi di dalam kurung f(x − ${p}) bernilai sama dengan f(${targetInput}), samakan:\nx − ${p} = ${targetInput} → x = ${targetInput} + ${p} = ${xSub}.\nSubstitusikan x = ${xSub} ke ruas kanan:\nf(${targetInput}) = ${m}(${xSub}) + ${b} = ${m * xSub} + ${b} = ${ans}.`,
        'Samakan isi dalam kurung: jika diketahui f(x − p) dan ditanya f(k), cari x dari persamaan x − p = k!'
      )
    );
  }

  // =========================================================================
  // BAB 3: GEOMETRI & SUDUT (29 SOAL)
  // =========================================================================
  // 3A. Sudut Pusat & Sudut Keliling Lingkaran (10 soal)
  for (let i = 1; i <= 10; i++) {
    seq += 1;
    const keliling = 24 + i * 4; // derajat
    const pusat = keliling * 2;
    const jumlah = pusat + keliling;

    items.push(
      packQuestion(
        seq,
        'Geometri & Sudut',
        '',
        `Pada sebuah lingkaran berpusat di O, titik A, B, dan C terletak pada keliling lingkaran sehingga sudut pusat ∠AOB dan sudut keliling ∠ACB menghadap busur kecil AB yang sama. Jika jumlah ∠AOB + ∠ACB = ${jumlah}°, maka besar sudut pusat ∠AOB adalah...`,
        `${pusat}°`,
        [`${keliling}°`, `${jumlah - 20}°`, `${Math.round(jumlah / 2)}°`, `${pusat + 12}°`],
        `Sifat sudut lingkaran yang menghadap busur sama: Sudut Pusat = 2 × Sudut Keliling (∠AOB = 2 · ∠ACB).\nDiketahui ∠AOB + ∠ACB = ${jumlah}° → 2 · ∠ACB + ∠ACB = ${jumlah}° → 3 · ∠ACB = ${jumlah}° → ∠ACB = ${keliling}°.\nMaka besar sudut pusat ∠AOB = 2 × ${keliling}° = ${pusat}°.`,
        'Ingat perbandingan tetap busur sama: Sudut Pusat : Sudut Keliling = 2 : 1 (jumlahnya = 3 bagian).'
      )
    );
  }

  // 3B. Segitiga Siku-Siku & Luas Bangun Datar Pythagoras (10 soal)
  const pythTriples = [
    [3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10],
    [9, 12, 15], [10, 24, 26], [12, 16, 20], [15, 20, 25], [16, 30, 34]
  ];
  pythTriples.forEach(([alas, tinggi, miring]) => {
    seq += 1;
    const luas = (alas * tinggi) / 2;
    const kel = alas + tinggi + miring;
    items.push(
      packQuestion(
        seq,
        'Geometri & Sudut',
        '',
        `Sebuah segitiga siku-siku memiliki panjang sisi miring (hipotenusa) ${miring} cm dan salah satu sisi siku-sikunya ${alas} cm. Luas segitiga siku-siku tersebut adalah...`,
        `${luas} cm²`,
        [`${alas * tinggi} cm²`, `${(alas * miring) / 2} cm²`, `${kel} cm²`, `${luas + alas} cm²`],
        `Gunakan Teorema Pythagoras untuk mencari sisi siku-siku kedua (tinggi t):\nt = √(${miring}² − ${alas}²) = √(${miring * miring} − ${alas * alas}) = √${tinggi * tinggi} = ${tinggi} cm.\nMaka Luas segitiga = ½ × alas × tinggi = ½ × ${alas} × ${tinggi} = ${luas} cm².`,
        'Hafalkan Triple Pythagoras dasar (3-4-5, 5-12-13, 8-15-17, 7-24-25) beserta kelipatannya agar hemat 40 detik!'
      )
    );
  });

  // 3C. Geometri Ruang: Kubus, Balok, & Perubahan Skala (9 soal)
  for (let i = 1; i <= 9; i++) {
    seq += 1;
    const rusuk = i + 3;
    const luasPermukaan = 6 * rusuk * rusuk;
    const volume = rusuk * rusuk * rusuk;

    items.push(
      packQuestion(
        seq,
        'Geometri & Sudut',
        '',
        `Sebuah kubus memiliki panjang diagonal ruang ${rusuk}√3 cm. Luas seluruh permukaan kubus tersebut adalah...`,
        `${luasPermukaan} cm²`,
        [`${4 * rusuk * rusuk} cm²`, `${volume} cm²`, `${rusuk * rusuk} cm²`, `${luasPermukaan + 12} cm²`],
        `Pada kubus dengan panjang rusuk s, rumus panjang diagonal ruang adalah d_ruang = s√3.\nKarena d_ruang = ${rusuk}√3 cm, diperoleh panjang rusuk s = ${rusuk} cm.\nLuas permukaan kubus = 6 × s² = 6 × (${rusuk})² = 6 × ${rusuk * rusuk} = ${luasPermukaan} cm².`,
        'Rumus kilat kubus rusuk s: Diagonal bidang = s√2, Diagonal ruang = s√3, Luas permukaan = 6s².'
      )
    );
  }

  // =========================================================================
  // BAB 4: STATISTIKA & PELUANG (28 SOAL)
  // =========================================================================
  // 4A. Rata-rata Gabungan (14 soal)
  for (let i = 1; i <= 14; i++) {
    seq += 1;
    const n1 = 15 + (i % 4) * 5;
    const n2 = 10 + ((i + 1) % 3) * 5;
    const x1 = 72 + (i % 7) * 2;
    // Pilih x2 sehingga (n1*x1 + n2*x2)/(n1+n2) bulat! Agar pasti bulat, set x2 = x1 + k*((n1+n2)/5) jika perlu, atau hitung total!
    const stepDiff = ((n1 + n2) / 5) * (i % 2 === 0 ? 1 : 2);
    const x2 = x1 + stepDiff;
    const xGab = (n1 * x1 + n2 * x2) / (n1 + n2);

    items.push(
      packQuestion(
        seq,
        'Statistika & Peluang',
        '',
        `Rata-rata nilai ujian matematika dari ${n1} siswa kelas A adalah ${x1}. Jika nilai ${n2} siswa kelas B digabungkan, rata-rata seluruh siswa menjadi ${xGab}. Rata-rata nilai ujian siswa kelas B adalah...`,
        x2,
        [x2 - 2, x2 + 3, Math.round((x1 + xGab) / 2), xGab + 2],
        `Gunakan rumus rata-rata gabungan:\n(n_A · x̄_A + n_B · x̄_B) / (n_A + n_B) = x̄_gab\n(${n1} × ${x1} + ${n2} · x̄_B) / ${n1 + n2} = ${xGab}\n${n1 * x1} + ${n2} · x̄_B = ${(n1 + n2) * xGab}\n${n2} · x̄_B = ${(n1 + n2) * xGab - n1 * x1} → x̄_B = ${x2}.`,
        'Trik timbangan rata-rata: selisih dari rata-rata gabungan berbanding terbalik dengan jumlah siswanya!'
      )
    );
  }

  // 4B. Peluang Klasik & Kombinasi Tanpa Pengembalian (14 soal unik)
  function gcd(a, b) {
    return b === 0 ? a : gcd(b, a % b);
  }

  const ballPairs = [
    [3, 2], [4, 2], [5, 2], [6, 2], [7, 2],
    [3, 3], [4, 3], [5, 3], [6, 3], [7, 3],
    [4, 4], [5, 4], [6, 4], [7, 5]
  ];

  ballPairs.forEach(([merah, biru]) => {
    seq += 1;
    const total = merah + biru;
    // Ambil 2 bola sekaligus: peluang keduanya merah = C(merah,2) / C(total,2)
    const numRaw = (merah * (merah - 1)) / 2;
    const denRaw = (total * (total - 1)) / 2;
    const g = gcd(numRaw, denRaw);
    const num = numRaw / g;
    const den = denRaw / g;
    const ansStr = `${num}/${den}`;

    const dCandidates = [
      `${merah}/${total}`,
      `${num + 1}/${den + 1}`,
      `${num}/${den + 2}`,
      `${merah * merah}/${total * total}`,
      `${Math.max(1, numRaw)}/${denRaw + 1}`,
      `${biru}/${total + 1}`
    ];
    const uniqueD = [];
    const seenOpt = new Set([ansStr]);
    dCandidates.forEach((cand) => {
      if (!seenOpt.has(cand) && uniqueD.length < 4) {
        seenOpt.add(cand);
        uniqueD.push(cand);
      }
    });

    items.push(
      packQuestion(
        seq,
        'Statistika & Peluang',
        '',
        `Di dalam sebuah kotak terdapat ${merah} bola merah dan ${biru} bola biru yang identik ukurannya. Jika diambil 2 bola sekaligus secara acak, peluang terambilnya KEDUA bola berwarna merah adalah...`,
        ansStr,
        uniqueD,
        `Jumlah seluruh bola = ${merah} + ${biru} = ${total} bola.\n• Banyak cara memilih 2 bola dari ${total} bola: C(${total}, 2) = (${total} × ${total - 1}) / 2 = ${denRaw}.\n• Banyak cara memilih 2 bola merah dari ${merah} bola merah: C(${merah}, 2) = (${merah} × ${merah - 1}) / 2 = ${numRaw}.\nMaka peluangnya P = ${numRaw}/${denRaw} = ${ansStr}.`,
        'Pengambilan "sekaligus" sama dengan tanpa pengembalian: gunakan kombinasi C(n, 2) = n(n − 1)/2.'
      )
    );
  });

  // =========================================================================
  // BAB 5: KECUKUPAN DATA & KUANTITAS P VS Q (28 SOAL)
  // =========================================================================
  const opsiPQ = [
    'P > Q',
    'Q > P',
    'P = Q',
    'Informasi yang diberikan tidak cukup untuk memutuskan salah satu dari tiga pilihan di atas',
    'P + Q = 0'
  ];

  // 5A. Perbandingan Kuantitas P vs Q Khas SNBT (14 soal)
  for (let i = 1; i <= 14; i++) {
    seq += 1;
    const id = 'PK-' + String(seq).padStart(3, '0');
    let wacana = '';
    let pertanyaan = '';
    let ansIdx = 0;
    let pembahasan = '';

    if (i % 4 === 1) {
      // Kasus P > Q pasti
      const k = i + 4;
      const pVal = (k + 2) * (k + 2) - k * k; // 4k + 4
      const qVal = 4 * k;
      wacana = `Diketahui k = ${k}.\nKuantitas P = (${k + 2})² − ${k}²\nKuantitas Q = 4 × ${k}`;
      pertanyaan = 'Manakah hubungan yang benar antara kuantitas P dan Q berikut berdasarkan informasi yang diberikan?';
      ansIdx = 0; // P > Q
      pembahasan = `Sederhanakan P dengan selisih kuadrat: P = (${k + 2} − ${k})(${k + 2} + ${k}) = 2(${2 * k + 2}) = ${pVal}. Sedangkan Q = 4 × ${k} = ${qVal}. Karena ${pVal} > ${qVal}, maka P > Q.`;
    } else if (i % 4 === 2) {
      // Kasus Q > P pasti (perkalian dekat tengah vs jauh tengah: (n-1)(n+1) = n^2 - 1 < n^2)
      const n = 20 + i;
      wacana = `Perhatikan dua kuantitas berikut tanpa perlu mengalikan bersusun:\nKuantitas P = ${n - 2} × ${n + 2}\nKuantitas Q = ${n}² − 2`;
      pertanyaan = 'Manakah hubungan yang benar antara kuantitas P dan Q?';
      ansIdx = 1; // Q > P
      pembahasan = `Gunakan identitas (n − 2)(n + 2) = n² − 4. Maka P = ${n}² − 4, sedangkan Q = ${n}² − 2. Karena n² − 2 lebih besar 2 satuan daripada n² − 4, maka pasti Q > P.`;
    } else if (i % 4 === 3) {
      // Kasus P = Q pasti (persentase komutatif a% dari b === b% dari a!)
      const a = 18 + i;
      const b = 75;
      wacana = `Diketahui:\nKuantitas P = ${a}% dari ${b}\nKuantitas Q = ${b}% dari ${a}`;
      pertanyaan = 'Hubungan yang tepat antara kuantitas P dan Q adalah...';
      ansIdx = 2; // P = Q
      pembahasan = `Sifat komutatif persentase: a% dari b = (a/100) × b = (b/100) × a = b% dari a. Maka P = (${a} × ${b})/100 dan Q = (${b} × ${a})/100, sehingga tepat P = Q!`;
    } else {
      // Kasus Tidak Cukup Informasi (x^2 = k^2 -> x bisa positif atau negatif!)
      const r = i + 2;
      wacana = `Diketahui x adalah bilangan real yang memenuhi persamaan x² = ${r * r}.\nKuantitas P = x\nKuantitas Q = ${r - 1}`;
      pertanyaan = 'Manakah hubungan yang benar antara kuantitas P dan Q berdasarkan informasi tersebut?';
      ansIdx = 3; // Tidak cukup informasi
      pembahasan = `Dari x² = ${r * r}, terdapat DUA kemungkinan nilai x, yakni x = ${r} atau x = −${r}.\n• Jika x = ${r}, maka P (${r}) > Q (${r - 1}).\n• Jika x = −${r}, maka P (−${r}) < Q (${r - 1}).\nKarena hubungan berubah tergantung tanda x, informasi yang diberikan TIDAK CUKUP.`;
    }

    items.push({
      id,
      subtes: 'PK',
      bab: 'Kecukupan Data & Kuantitas P vs Q',
      wacana,
      pertanyaan,
      opsi: opsiPQ.slice(),
      jawaban: ansIdx,
      pembahasan,
      tips: 'Pada soal P vs Q, selalu uji kemungkinan bilangan negatif, nol, atau pecahan sebelum menyimpulkan!'
    });
  }

  // 5B. Kecukupan Data Pernyataan (1) dan (2) Standar UTBK-SNBT (14 soal)
  const opsiDS = [
    'Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.',
    'Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.',
    'DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.',
    'Pernyataan (1) SAJA cukup untuk menjawab pertanyaan dan pernyataan (2) SAJA cukup.',
    'Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan.'
  ];

  const dsTemplates = [
    {
      q: 'Berapakah nilai dari 2x + 2y?\n(1) x + y = 14\n(2) x − y = 4',
      ans: 0,
      exp: 'Uji (1) saja: x + y = 14 → kalikan 2 kedua ruas langsung diperoleh 2x + 2y = 28 (CUKUP).\nUji (2) saja: x − y = 4 tidak dapat menentukan nilai x + y (TIDAK CUKUP). Jadi (1) SAJA cukup.'
    },
    {
      q: 'Berapakah luas persegi panjang ABCD?\n(1) Keliling persegi panjang ABCD adalah 36 cm.\n(2) Panjang diagonal AC = 10 cm dan kelilingnya 28 cm.',
      ans: 1,
      exp: 'Uji (1) saja: p + l = 18 belum menentukan p × l secara tunggal (TIDAK CUKUP).\nUji (2) saja: p + l = 14 dan p² + l² = 100. Karena (p + l)² = p² + l² + 2pl → 196 = 100 + 2pl → pl = 48 cm² tunggal (CUKUP). Jadi (2) SAJA cukup.'
    },
    {
      q: 'Berapakah usia Andi tahun ini?\n(1) Jumlah usia Andi dan Budi tahun ini adalah 34 tahun.\n(2) Selisih usia Andi dan Budi adalah 4 tahun, dengan Andi lebih tua daripada Budi.',
      ans: 2,
      exp: 'Uji (1) saja: A + B = 34 (2 variabel, TIDAK CUKUP).\nUji (2) saja: A − B = 4 (TIDAK CUKUP).\nGabungkan (1) dan (2): A + B = 34 dan A − B = 4 → 2A = 38 → A = 19 tahun tunggal (BERSAMA-SAMA CUKUP).'
    },
    {
      q: 'Apakah bilangan bulat n merupakan bilangan ganjil?\n(1) 3n adalah bilangan ganjil.\n(2) n + 4 adalah bilangan ganjil.',
      ans: 3,
      exp: 'Uji (1) saja: hasil kali bilangan ganjil (3) dengan n bernilai ganjil hanya jika n ganjil (CUKUP).\nUji (2) saja: n ditambah genap (4) menghasilkan ganjil hanya jika n ganjil (CUKUP). Maka (1) SAJA cukup dan (2) SAJA cukup.'
    },
    {
      q: 'Berapakah nilai x secara tunggal?\n(1) x² − 5x + 6 = 0\n(2) x > 1',
      ans: 4,
      exp: 'Uji (1): (x − 2)(x − 3) = 0 menghasilkan x = 2 atau x = 3 (belum tunggal).\nUji (2): x > 1 (tak hingga kemungkinan).\nDigabung pun: baik x = 2 maupun x = 3 sama-sama memenuhi x > 1, sehingga nilai x tetap belum tunggal! Maka (1) dan (2) TIDAK CUKUP.'
    },
    {
      q: 'Berapakah gradien garis lurus g?\n(1) Garis g sejajar dengan garis 6x − 2y + 5 = 0.\n(2) Garis g memotong sumbu-y di titik (0, 4).',
      ans: 0,
      exp: 'Uji (1) saja: gradien garis 6x − 2y + 5 = 0 adalah m = −6/(−2) = 3. Karena sejajar, gradien g pasti m = 3 (CUKUP).\nUji (2) saja: hanya 1 titik (0, 4) belum cukup menentukan kemiringan garis (TIDAK CUKUP).'
    },
    {
      q: 'Berapakah rata-rata dari tiga bilangan p, q, dan r?\n(1) p + q = 22\n(2) 2p + 2q + 2r = 72',
      ans: 1,
      exp: 'Ditanya (p + q + r)/3.\nUji (1) saja: nilai r tidak diketahui (TIDAK CUKUP).\nUji (2) saja: bagi kedua ruas dengan 2 diperoleh p + q + r = 36, sehingga rata-ratanya pasti 36/3 = 12 (CUKUP). Jadi (2) SAJA cukup.'
    }
  ];

  for (let i = 0; i < 14; i++) {
    seq += 1;
    const id = 'PK-' + String(seq).padStart(3, '0');
    const tpl = dsTemplates[i % dsTemplates.length];
    const mult = Math.floor(i / dsTemplates.length) + 1;
    // Variasikan angka pada putaran kedua agar setiap ID soal unik namun struktur logikanya teruji
    let qText = tpl.q;
    let expText = tpl.exp;
    if (mult === 2) {
      if (i % dsTemplates.length === 0) {
        qText = 'Berapakah nilai dari 3a + 3b?\n(1) a + b = 11\n(2) a − b = 5';
        expText = 'Uji (1) saja: a + b = 11 → kalikan 3 langsung diperoleh 3a + 3b = 33 (CUKUP). Uji (2) saja tidak dapat menentukan a + b (TIDAK CUKUP).';
      } else if (i % dsTemplates.length === 1) {
        qText = 'Berapakah nilai a · b?\n(1) a + b = 12\n(2) a + b = 10 dan a² + b² = 58';
        expText = 'Uji (1) saja: belum tunggal (TIDAK CUKUP). Uji (2) saja: (a + b)² = a² + b² + 2ab → 100 = 58 + 2ab → ab = 21 tunggal (CUKUP).';
      } else if (i % dsTemplates.length === 2) {
        qText = 'Berapakah harga 1 buku tulis?\n(1) Harga 2 buku tulis dan 1 pensil adalah Rp14.000.\n(2) Harga 1 buku tulis dan 1 pensil adalah Rp9.000.';
        expText = 'Masing-masing persamaan memiliki 2 variabel sehingga sendiri-sendiri tidak cukup. Jika digabungkan: kurangkan (1) dengan (2) langsung diperoleh 1 buku = Rp5.000 (BERSAMA-SAMA CUKUP).';
      } else if (i % dsTemplates.length === 3) {
        qText = 'Berapakah besar sudut lancip x pada segitiga siku-siku ABC (siku-siku di B)?\n(1) Besar sudut C adalah 35°.\n(2) Sudut A lebih besar 20° daripada sudut C, di mana x adalah sudut A.';
        expText = 'Karena ∠B = 90°, maka ∠A + ∠C = 90°. Uji (1) saja: ∠A = 90° − 35° = 55° (CUKUP). Uji (2) saja: ∠A + (∠A − 20°) = 90° → 2∠A = 110° → ∠A = 55° (CUKUP). Keduanya masing-masing cukup!';
      } else if (i % dsTemplates.length === 4) {
        qText = 'Berapakah nilai bilangan real y secara tunggal?\n(1) y² − 9y + 20 = 0\n(2) y > 3';
        expText = 'Dari (1): (y − 4)(y − 5) = 0 → y = 4 atau y = 5. Digabung dengan (2) y > 3 tetap menyisakan dua nilai (4 dan 5), sehingga belum tunggal (TIDAK CUKUP).';
      } else if (i % dsTemplates.length === 5) {
        qText = 'Berapakah jari-jari lingkaran L?\n(1) Keliling lingkaran L adalah 24π cm.\n(2) Titik pusat lingkaran L berada di (2, −3).';
        expText = 'Uji (1) saja: 2πr = 24π → r = 12 cm tunggal (CUKUP). Uji (2) saja: koordinat pusat tidak memberi ukuran jari-jari (TIDAK CUKUP).';
      } else {
        qText = 'Berapakah nilai dari x + y + z?\n(1) x + y = 19\n(2) 3x + 3y + 3z = 90';
        expText = 'Uji (1) saja: z belum diketahui (TIDAK CUKUP). Uji (2) saja: bagi 3 kedua ruas diperoleh x + y + z = 30 tunggal (CUKUP).';
      }
    }

    items.push({
      id,
      subtes: 'PK',
      bab: 'Kecukupan Data & Kuantitas P vs Q',
      wacana: qText,
      pertanyaan: 'Putuskan apakah pernyataan (1) dan (2) di atas cukup untuk menjawab pertanyaan yang diberikan!',
      opsi: opsiDS.slice(),
      jawaban: tpl.ans,
      pembahasan: expText,
      tips: 'Uji Pernyataan (1) sendirian dulu sambil melupakan (2), lalu uji (2) sendirian sambil melupakan (1)!'
    });
  }

  global.SNBT_BANKS = global.SNBT_BANKS || {};
  global.SNBT_BANKS.PK = items;
})(window);
