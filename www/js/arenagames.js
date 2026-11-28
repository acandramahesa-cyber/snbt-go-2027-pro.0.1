/* ==========================================================================
   arenagames.js — Math Meteor v3.0 HD + Duel Sinonim KBBI + AI Mentor Reaction
   1. High-DPI (Retina) Canvas Rendering (devicePixelRatio + ResizeObserver)
   2. 5 Real-Time Mascot Expressions (IDLE, SERIOUS, SCARED, ANGRY, TRIUMPH)
   3. Cratered Rocky Meteor + 3-Layer Dynamic Flames + Embers + Auto-Fit Math Text
   4. Illustrated Multi-Layer Trees, Swaying Grass, Wildflowers & Ground Shadow
   5. Volumetric Smoke Rocket, Comic "BOOM!" Blast, Rock Shards, 150ms Shake & Vibrate
   6. Integrated 100% Offline Web Audio Synthesizer (window.GameSFX)
   ========================================================================== */

(function (global) {
  'use strict';

  // Bank 40 Soal Sinonim KBBI & Analogi Verbal Khas SNBT (PPU / PBM / PU)
  const VERBAL_BANK = [
    { type: 'SINONIM KBBI', q: 'EKLEKTIK', ans: 'Memilih yang terbaik dari berbagai sumber', opts: ['Memilih yang terbaik dari berbagai sumber', 'Bersifat kuno dan kaku', 'Menyimpang dari aturan umum', 'Berlebihan dalam berkata-kata'] },
    { type: 'SINONIM KBBI', q: 'ANOMALI', ans: 'Penyimpangan dari keadaan normal', opts: ['Penyimpangan dari keadaan normal', 'Kesepakatan bersama yang bulat', 'Perulangan bunyi yang teratur', 'Kepatuhan terhadap prosedur'] },
    { type: 'SINONIM KBBI', q: 'MITIGASI', ans: 'Upaya mengurangi risiko bencana/dampak', opts: ['Upaya mengurangi risiko bencana/dampak', 'Perpindahan penduduk antarwilayah', 'Penilaian ulang secara sepihak', 'Perluasan wilayah kekuasaan'] },
    { type: 'SINONIM KBBI', q: 'PARADOKS', ans: 'Pernyataan tampak bertentangan namun mengandung kebenaran', opts: ['Pernyataan tampak bertentangan namun mengandung kebenaran', 'Perbandingan dua hal yang identik', 'Kesimpulan yang ditarik tergesa-gesa', 'Urutan peristiwa berdasarkan waktu'] },
    { type: 'SINONIM KBBI', q: 'HEGEMONI', ans: 'Pengaruh kepemimpinan/dominasi suatu kelompok', opts: ['Pengaruh kepemimpinan/dominasi suatu kelompok', 'Kerja sama setara antarnegara', 'Kemunduran nilai budaya lokal', 'Pemisahan kekuasaan secara tegas'] },
    { type: 'SINONIM KBBI', q: 'AFIRMASI', ans: 'Penegasan atau penguatan yang bersifat positif', opts: ['Penegasan atau penguatan yang bersifat positif', 'Penolakan secara halus', 'Penundaan keputusan akhir', 'Keraguan terhadap bukti ilmiah'] },
    { type: 'SINONIM KBBI', q: 'REDUNDAN', ans: 'Berlebihan atau mubazir pemakaiannya', opts: ['Berlebihan atau mubazir pemakaiannya', 'Ringkas dan tepat sasaran', 'Sulit dipahami orang awam', 'Saling melengkapi satu sama lain'] },
    { type: 'SINONIM KBBI', q: 'PROLIFERASI', ans: 'Pertumbuhan atau perbanyakan yang sangat cepat', opts: ['Pertumbuhan atau perbanyakan yang sangat cepat', 'Penyusutan jumlah secara drastis', 'Pembagian tugas secara merata', 'Penghentian sementara aktivitas'] },
    { type: 'SINONIM KBBI', q: 'PRAGMATIS', ans: 'Mengutamakan segi kepraktisan dan kegunaan nyata', opts: ['Mengutamakan segi kepraktisan dan kegunaan nyata', 'Berpegang teguh pada khayalan', 'Cenderung meragukan segala hal', 'Bersifat puitis dan kiasan'] },
    { type: 'SINONIM KBBI', q: 'SPORADIS', ans: 'Kadang-kadang dan tidak merata kemunculannya', opts: ['Kadang-kadang dan tidak merata kemunculannya', 'Terus-menerus tanpa henti', 'Terjadwal secara presisi', 'Menyeluruh di semua titik'] },
    { type: 'SINONIM KBBI', q: 'KREDIBEL', ans: 'Dapat dipercaya dan dipertanggungjawabkan', opts: ['Dapat dipercaya dan dipertanggungjawabkan', 'Mudah berubah pendirian', 'Menarik perhatian khalayak', 'Penuh teka-teki tersembunyi'] },
    { type: 'SINONIM KBBI', q: 'DIKOTOMI', ans: 'Pembagian atas dua kelompok yang saling bertentangan', opts: ['Pembagian atas dua kelompok yang saling bertentangan', 'Penyatuan beragam pendapat', 'Urutan tingkatan dari rendah ke tinggi', 'Hubungan timbal balik yang menguntungkan'] },
    { type: 'SINONIM KBBI', q: 'KONSENSUS', ans: 'Kesepakatan kata atau permufakatan bersama', opts: ['Kesepakatan kata atau permufakatan bersama', 'Perdebatan sengit tanpa ujung', 'Perhitungan jumlah penduduk', 'Pemungutan pajak tahunan'] },
    { type: 'SINONIM KBBI', q: 'ELUSIF', ans: 'Sulit dipahami, ditangkap, atau didefinisikan', opts: ['Sulit dipahami, ditangkap, atau didefinisikan', 'Sangat jelas dan gamblang', 'Bersifat mewah dan eksklusif', 'Mudah ditemukan di mana saja'] },
    { type: 'SINONIM KBBI', q: 'ESOTERIS', ans: 'Bersifat khusus dan hanya dipahami kelompok terbatas', opts: ['Bersifat khusus dan hanya dipahami kelompok terbatas', 'Terbuka untuk seluruh masyarakat umum', 'Berasal dari luar angkasa', 'Berkaitan dengan keindahan alam'] },
    { type: 'SINONIM KBBI', q: 'KONTEMPLASI', ans: 'Perenungan mendalam dengan pemusatan pikiran', opts: ['Perenungan mendalam dengan pemusatan pikiran', 'Tindakan spontan tanpa rencana', 'Perayaan kemenangan besar', 'Pengamatan sekilas dari jauh'] },
    { type: 'SINONIM KBBI', q: 'EUFEMISME', ans: 'Ungkapan penghalus pengganti kata yang dirasa kasar', opts: ['Ungkapan penghalus pengganti kata yang dirasa kasar', 'Gaya bahasa melebih-lebihkan kenyataan', 'Sindiran tajam secara langsung', 'Pengulangan kata di awal kalimat'] },
    { type: 'SINONIM KBBI', q: 'EPIFANI', ans: 'Pencerahan atau kesadaran mendadak atas suatu makna', opts: ['Pencerahan atau kesadaran mendadak atas suatu makna', 'Kesedihan yang berlarut-larut', 'Kebingungan akibat kurang tidur', 'Catatan tambahan di akhir buku'] },
    { type: 'SINONIM KBBI', q: 'DESTRUKTIF', ans: 'Bersifat merusak atau menghancurkan', opts: ['Bersifat merusak atau menghancurkan', 'Bersifat membangun dan memperbaiki', 'Mampu bertahan dari tekanan', 'Menghasilkan karya inovatif'] },
    { type: 'SINONIM KBBI', q: 'VERIFIKASI', ans: 'Pemeriksaan tentang kebenaran laporan atau data', opts: ['Pemeriksaan tentang kebenaran laporan atau data', 'Penyebaran berita secara luas', 'Pemalsuan dokumen resmi', 'Penyederhanaan rumus rumit'] },
    { type: 'SINONIM KBBI', q: 'KONKUREN', ans: 'Terjadi atau berjalan pada waktu yang bersamaan', opts: ['Terjadi atau berjalan pada waktu yang bersamaan', 'Berurutan satu demi satu', 'Saling bertolak belakang arah', 'Berhenti secara tiba-tiba'] },
    { type: 'SINONIM KBBI', q: 'INISIATIF', ans: 'Prakarsa atau langkah awal yang dimulai sendiri', opts: ['Prakarsa atau langkah awal yang dimulai sendiri', 'Kepatuhan menunggu perintah', 'Tanggapan akhir atas kritik', 'Kebiasaan menunda pekerjaan'] },
    { type: 'SINONIM KBBI', q: 'IMPLISIT', ans: 'Tersirat di dalamnya meski tidak dinyatakan terang-terangan', opts: ['Tersirat di dalamnya meski tidak dinyatakan terang-terangan', 'Tertulis jelas secara harfiah', 'Tidak memiliki hubungan makna', 'Dibatalkan oleh aturan baru'] },
    { type: 'SINONIM KBBI', q: 'EMPIRIS', ans: 'Berdasarkan pengalaman dan pengamatan nyata', opts: ['Berdasarkan pengalaman dan pengamatan nyata', 'Berdasarkan dugaan semata', 'Bersifat turun-temurun dari kerajaan', 'Hanya berlaku dalam teori abstrak'] },

    // ANALOGI VERBAL UTBK
    { type: 'ANALOGI UTBK', q: 'INSANG : IKAN = PARU-PARU : ...', ans: 'Paus', opts: ['Paus', 'Hiu', 'Cacing', 'Belalang'] },
    { type: 'ANALOGI UTBK', q: 'STETOSKOP : DOKTER = KOMPAS : ...', ans: 'Nakhoda', opts: ['Nakhoda', 'Arsitek', 'Hakim', 'Apoteker'] },
    { type: 'ANALOGI UTBK', q: 'BAIT : PUISI = ADEGAN : ...', ans: 'Drama', opts: ['Drama', 'Kamus', 'Lukisan', 'Patung'] },
    { type: 'ANALOGI UTBK', q: 'HAUS : MINUM = MENGANTUK : ...', ans: 'Tidur', opts: ['Tidur', 'Lari', 'Makan', 'Membaca'] },
    { type: 'ANALOGI UTBK', q: 'BENIH : POHON = IDE : ...', ans: 'Inovasi', opts: ['Inovasi', 'Masalah', 'Kertas', 'Sejarah'] },
    { type: 'ANALOGI UTBK', q: 'TELESKOP : BINTANG = MIKROSKOP : ...', ans: 'Bakteri', opts: ['Bakteri', 'Planet', 'Gunung', 'Awan'] },
    { type: 'ANALOGI UTBK', q: 'KERING : TANDUS = BASAH : ...', ans: 'Lembap / Kuyup', opts: ['Lembap / Kuyup', 'Hangat', 'Cerah', 'Gersang'] },
    { type: 'ANALOGI UTBK', q: 'KUAS : PELUKIS = PAHAT : ...', ans: 'Pematung', opts: ['Pematung', 'Penyair', 'Pilot', 'Masinis'] },
    { type: 'ANALOGI UTBK', q: 'MATAHARI : SIANG = BULAN : ...', ans: 'Malam', opts: ['Malam', 'Senja', 'Hujan', 'Pelangi'] },
    { type: 'ANALOGI UTBK', q: 'GURU : SEKOLAH = DOSEN : ...', ans: 'Universitas', opts: ['Universitas', 'Rumah Sakit', 'Pengadilan', 'Stasiun'] },
    { type: 'ANALOGI UTBK', q: 'API : PANAS = ES : ...', ans: 'Dingin', opts: ['Dingin', 'Cair', 'Putih', 'Keras'] },
    { type: 'ANALOGI UTBK', q: 'BAB : NOVEL = PASAL : ...', ans: 'Undang-Undang', opts: ['Undang-Undang', 'Lagu', 'Pidato', 'Koran'] },
    { type: 'ANALOGI UTBK', q: 'ULAT : KUPU-KUPU = BERUDU : ...', ans: 'Katak', opts: ['Katak', 'Nyamuk', 'Ikan', 'Capung'] },
    { type: 'ANALOGI UTBK', q: 'REM : MOBIL = KEKANG : ...', ans: 'Kuda', opts: ['Kuda', 'Sepeda', 'Perahu', 'Pesawat'] },
    { type: 'ANALOGI UTBK', q: 'LAPAR : NASI = SAKIT : ...', ans: 'Obat', opts: ['Obat', 'Selimut', 'Termometer', 'Resep'] },
    { type: 'ANALOGI UTBK', q: 'AKTOR : SKENARIO = MUSISI : ...', ans: 'Partitur', opts: ['Partitur', 'Panggung', 'Gitar', 'Konser'] }
  ];

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function formatScoreId(num) {
    return Math.max(0, Math.round(Number(num) || 0)).toLocaleString('id-ID');
  }

  function triggerHaptic(ms) {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(ms || 35);
      }
    } catch (e) {}
  }

  function sfxShoot() {
    if (global.GameSFX) global.GameSFX.playRocketShoot();
  }
  function sfxBoom() {
    if (global.GameSFX) global.GameSFX.playMeteorBoom();
  }
  function sfxCombo(lvl) {
    if (global.GameSFX) global.GameSFX.playComboDing(lvl);
  }
  function sfxCrash() {
    if (global.GameSFX) global.GameSFX.playMeteorCrash();
  }
  function sfxGroundDuar() {
    if (global.GameSFX && typeof global.GameSFX.playMeteorGroundExplosion === 'function') {
      global.GameSFX.playMeteorGroundExplosion();
    } else {
      sfxCrash();
    }
  }
  function sfxProximity(closeness) {
    if (global.GameSFX && typeof global.GameSFX.updateMeteorProximitySound === 'function') {
      global.GameSFX.updateMeteorProximitySound(closeness);
    }
  }
  function sfxMeteorFall() {
    if (global.GameSFX) global.GameSFX.playMeteorFall();
  }
  function sfxMascotVoice(kind) {
    if (global.GameSFX) global.GameSFX.playMascotVoice(kind);
  }
  function sfxRecord() {
    if (global.GameSFX) global.GameSFX.playRecordFanfare();
  }

  function renderArenaRecordBadges() {
    const rec = global.HudStorage.getArenaRecords();
    const mBest = document.getElementById('arena-meteor-best');
    const sBest = document.getElementById('arena-sinonim-best');
    const mSetupBest = document.getElementById('meteor-best-badge');
    const sSetupBest = document.getElementById('sinonim-best-badge');

    if (mBest) mBest.textContent = `Rekor: ${formatScoreId(rec.meteorBest)} pts`;
    if (sBest) sBest.textContent = `Rekor: ${formatScoreId(rec.sinonimBest)} pts`;
    if (mSetupBest) mSetupBest.textContent = formatScoreId(rec.meteorBest);
    if (sSetupBest) sSetupBest.textContent = formatScoreId(rec.sinonimBest);
  }

  // =========================================================================
  // REAKSI AI MENTOR SETELAH GAME SELESAI
  // =========================================================================
  let lastPopupReaction = null;

  function buildMentorGameReaction(gameKey, score, maxCombo, recordInfo) {
    const profile = global.HudStorage.getProfile();
    const name = (profile && profile.name) ? profile.name : 'Pejuang';
    const campus = [profile.targetMajor, profile.targetCampus].filter(Boolean).join(' ') || 'PTN Impian';
    const cfg = global.HudStorage.getAiConfig();
    const mode = cfg.mode || 'selaw';
    const gameName = gameKey === 'meteor' ? 'Math Meteor' : 'Duel Sinonim & Analogi KBBI';
    const lowThreshold = gameKey === 'meteor' ? 300 : 50;
    const isNewBest = Boolean(recordInfo && recordInfo.isNewBest);
    const isLow = score <= lowThreshold;
    const fmtScore = formatScoreId(score);
    const fmtBest = formatScoreId(recordInfo.best || score);

    if (isNewBest) {
      if (mode === 'lantam') {
        return {
          title: 'REKOR BARU PECAH!',
          emotion: 'SENANG',
          avatarState: 'SENANG',
          text: `Hah?! Tumben banget bidikan roket dan otakmu sinkron hari ini, ${name}! Pecah rekor ${fmtScore} poin di ${gameName} (Combo x${maxCombo}). Tapi awas ya kalau cuma jago main game doang tapi latihan subtes aslinya masih bolong!`
        };
      }
      if (mode === 'keras') {
        return {
          title: 'REKOR PRIBADI BARU!',
          emotion: 'TEGAS',
          avatarState: 'SENANG',
          text: `Kerja bagus, ${name}! Rekor baru ${fmtScore} poin dengan Combo x${maxCombo} di ${gameName}. Refleksmu tajam. Sekarang bawa fokus ini kembali ke blok soal SNBT menuju ${campus}!`
        };
      }
      return {
        title: 'PECAH REKOR BARU!',
        emotion: 'SELAW',
        avatarState: 'SENANG',
        text: `Gokil keren banget, ${name}! Kamu barusan pecahin rekor pribadi jadi ${fmtScore} poin (Combo x${maxCombo}) di ${gameName}! Pemanasan otak yang mantap banget sebelum lanjut ngejar ${campus}!`
      };
    }

    if (isLow) {
      if (mode === 'lantam') {
        const roast = gameKey === 'meteor'
          ? `Astaga ${name}, skor cuma ${fmtScore} poin?! Itu meteor jatuh berapi-api bukannya ditembak roket malah kamu tontonin! Katanya mau masuk ${campus}, buruan sikat ulang!`
          : `Ya ampun ${name}, skor ${gameName} cuma ${fmtScore} poin?! Perbendaharaan kata KBBI-mu tipis banget kayak tisu dibagi empat! Kalau ketemu teks PPU asli bisa bengong kamu nanti, buruan tanding ulang!`;
        return {
          title: 'DILEDEK MENTOR LANTAM!',
          emotion: 'MARAH_API',
          avatarState: 'MARAH',
          text: roast
        };
      }
      if (mode === 'keras') {
        return {
          title: 'EVALUASI PELATIH BOOTCAMP',
          emotion: 'TEGAS',
          avatarState: 'POLOS',
          text: `Skor ${fmtScore} poin masih di bawah standar, ${name}! Kecepatan hitung dan ketelitianmu belum panas. Tarik napas 5 detik, fokus penuh, lalu ulangi 1 ronde lagi sampai tembus rekor ${fmtBest} poin!`
        };
      }
      return {
        title: 'TETAP SEMANGAT, KAWAN!',
        emotion: 'SELAW',
        avatarState: 'POLOS',
        text: `Santai aja ${name}, namanya juga jeda istirahat Pomodoro! Skor ${fmtScore} poin tadi cuma pemanasan jari. Yuk coba sekali lagi pelan-pelan tapi pasti, rekor ${fmtBest} poinmu pasti kesusul!`
      };
    }

    const diff = formatScoreId(Math.max(1, (recordInfo.best || score) - score));
    if (mode === 'lantam') {
      return {
        title: 'HAMPIR PECAH REKOR!',
        emotion: 'MARAH_API',
        avatarState: 'MARAH',
        text: `Lumayan lah ${fmtScore} poin, ${name}, tapi masih kurang ${diff} poin lagi buat ngalahin rekormu sendiri (${fmtBest} poin). Nanggung banget berhenti di sini, sikat sekali lagi biar tuntas!`
      };
    }
    if (mode === 'keras') {
      return {
        title: 'PERFORMA STABIL',
        emotion: 'TEGAS',
        avatarState: 'POLOS',
        text: `Skor ${fmtScore} poin (Combo x${maxCombo}). Selisih ${diff} poin dari rekor terbaikmu (${fmtBest} poin). Jaga konsistensi ini dan lanjutkan ke latihan subtes utama!`
      };
    }
    return {
      title: 'PEMANASAN MANTAP!',
      emotion: 'SELAW',
      avatarState: 'SENANG',
      text: `Mantap ${name}! Dapat ${fmtScore} poin dengan Combo x${maxCombo}, tinggal kurang ${diff} poin dikit lagi dari rekor terbaikmu (${fmtBest} poin). Otak udah segar lagi nih!`
    };
  }

  function showGameMentorPopup(gameKey, score, maxCombo, recordInfo) {
    const modal = document.getElementById('game-mentor-modal');
    if (!modal) return;

    const reaction = buildMentorGameReaction(gameKey, score, maxCombo, recordInfo);
    lastPopupReaction = { ...reaction, gameKey };

    const titleEl = document.getElementById('gm-popup-title');
    const scoreEl = document.getElementById('gm-popup-score');
    const bestEl = document.getElementById('gm-popup-best');
    const textEl = document.getElementById('gm-popup-text');
    const avatarBox = document.getElementById('gm-popup-avatar');

    if (titleEl) titleEl.textContent = reaction.title;
    if (scoreEl) scoreEl.textContent = `${formatScoreId(score)} pts (Combo x${maxCombo})`;
    if (bestEl) bestEl.textContent = `Rekor Terbaik: ${formatScoreId(recordInfo.best)} pts`;
    if (textEl) textEl.textContent = reaction.text;

    const renderPopupAvatar = (st) => {
      if (avatarBox && typeof global.setAvatarState === 'function') {
        global.setAvatarState(st);
        const mainStage = document.getElementById('mentor-avatar-stage');
        if (mainStage) {
          avatarBox.innerHTML = mainStage.innerHTML
            .replace(/id="([a-zA-Z0-9_]+)"/g, 'id="gm_$1"')
            .replace(/url\(#([a-zA-Z0-9_]+)\)/g, 'url(#gm_$1)');
        }
      }
    };

    renderPopupAvatar(reaction.avatarState);
    modal.classList.remove('hidden');

    if (recordInfo.isNewBest) {
      sfxRecord();
    }

    const cfg = global.HudStorage.getAiConfig();
    if (cfg.autoSpeak !== false && global.HudGoSpeak) {
      speakPopupReaction(renderPopupAvatar);
    }
  }

  function speakPopupReaction(renderPopupAvatarFn) {
    if (!lastPopupReaction || !global.HudGoSpeak) return;
    const cfg = global.HudStorage.getAiConfig();
    const mode = cfg.mode || 'selaw';
    const pitch = lastPopupReaction.emotion === 'MARAH_API' ? 1.2 : mode === 'keras' ? 0.88 : 1.0;
    const rate = lastPopupReaction.emotion === 'MARAH_API' ? 1.18 : mode === 'keras' ? 1.08 : 0.96;

    global.HudGoSpeak.speak(lastPopupReaction.text, {
      lang: 'id-ID',
      pitch,
      rate,
      emotion: lastPopupReaction.emotion,
      mode,
      label: 'Reaksi AI Mentor',
      sourceKey: 'game_mentor_reaction',
      onStart: () => {
        if (renderPopupAvatarFn) renderPopupAvatarFn('BICARA');
      },
      onEnd: () => {
        if (renderPopupAvatarFn) renderPopupAvatarFn(lastPopupReaction.avatarState);
      }
    });
  }

  // =========================================================================
  // MINI-GAME 1: MATH METEOR v3.0 HD (RETINA CANVAS + 5 EXPRESSIONS + ORGANIC NATURE)
  // =========================================================================
  let meteorCanvas = null;
  let meteorCtx = null;
  let stageResizeObs = null;
  let canvasW = 400;
  let canvasH = 540;

  let meteorRunning = false;
  let meteorRafId = null;
  let meteorLastTs = 0;
  let meteorSpawnAcc = 0;
  let meteorTimeLeft = 60.0;
  let meteorScore = 0;
  let meteorCombo = 1;
  let meteorMaxCombo = 1;
  let meteorLives = 3;
  let meteorWrongCount = 0;

  let meteors = [];
  let embers = [];
  let rockets = [];
  let smokePuffs = [];
  let explosions = [];
  let rockShards = [];
  let floatingTexts = [];
  let clouds = [];
  let grassTufts = [];
  let wildflowers = [];
  let meteorIdSeq = 0;

  let mascotAimAngle = -1.75;
  let bazookaRecoil = 0;
  let waveIdleTimer = 0;
  let rageTimer = 0;
  let triumphTimer = 0;
  let screenShakeTimer = 0;
  let screenShakeMag = 6;

  function initSceneryProps(W, H) {
    clouds = [
      { x: W * 0.14, y: 105, scale: 0.88, speed: 9.5 },
      { x: W * 0.58, y: 138, scale: 1.08, speed: 7.2 },
      { x: W * 0.86, y: 92, scale: 0.76, speed: 11.5 },
      { x: W * 0.34, y: 184, scale: 0.68, speed: 5.8 }
    ];

    const horizonY = H * 0.62;
    grassTufts = [
      { rx: 0.08, ry: horizonY + 52, phase: 0.2, scale: 1.0 },
      { rx: 0.17, ry: horizonY + 76, phase: 1.1, scale: 0.9 },
      { rx: 0.25, ry: horizonY + 46, phase: 2.3, scale: 0.85 },
      { rx: 0.33, ry: horizonY + 92, phase: 0.7, scale: 1.05 },
      { rx: 0.44, ry: horizonY + 62, phase: 1.9, scale: 0.9 },
      { rx: 0.56, ry: horizonY + 86, phase: 2.8, scale: 0.95 },
      { rx: 0.65, ry: horizonY + 48, phase: 0.5, scale: 0.85 },
      { rx: 0.74, ry: horizonY + 96, phase: 1.6, scale: 1.05 },
      { rx: 0.84, ry: horizonY + 66, phase: 2.5, scale: 0.92 },
      { rx: 0.92, ry: horizonY + 84, phase: 0.9, scale: 1.0 }
    ];

    // Bunga liar kecil (merah koral, kuning cerah, oranye hangat, putih — TANPA warna ungu)
    wildflowers = [
      { rx: 0.11, ry: horizonY + 82, petal: '#F87171', core: '#FACC15', r: 3.4 },
      { rx: 0.20, ry: horizonY + 96, petal: '#FFFFFF', core: '#F97316', r: 3.0 },
      { rx: 0.28, ry: horizonY + 68, petal: '#FACC15', core: '#EA580C', r: 2.9 },
      { rx: 0.38, ry: horizonY + 104, petal: '#FB923C', core: '#FEF08A', r: 3.2 },
      { rx: 0.52, ry: horizonY + 98, petal: '#FFFFFF', core: '#FACC15', r: 2.8 },
      { rx: 0.68, ry: horizonY + 78, petal: '#F87171', core: '#FEF08A', r: 3.3 },
      { rx: 0.88, ry: horizonY + 92, petal: '#FACC15', core: '#DC2626', r: 3.1 },
      { rx: 0.94, ry: horizonY + 70, petal: '#FFFFFF', core: '#F97316', r: 2.9 }
    ];
  }

  // 1. RENDERING HD (RETINA / HIGH-DPI CANVAS)
  function resizeMeteorCanvas() {
    if (!meteorCanvas) return;
    const stage = document.getElementById('meteor-stage-box');
    if (!stage) return;

    const rect = stage.getBoundingClientRect();
    const w = rect.width >= 100 ? rect.width : 380;
    const h = rect.height >= 200 ? rect.height : 540;
    const dpr = Math.max(1, global.devicePixelRatio || 1);

    canvasW = w;
    canvasH = h;

    const targetPxW = Math.round(w * dpr);
    const targetPxH = Math.round(h * dpr);
    if (meteorCanvas.width !== targetPxW || meteorCanvas.height !== targetPxH) {
      meteorCanvas.width = targetPxW;
      meteorCanvas.height = targetPxH;
    }
    meteorCanvas.style.width = `${w}px`;
    meteorCanvas.style.height = `${h}px`;

    meteorCtx = meteorCanvas.getContext('2d');
    if (meteorCtx) {
      meteorCtx.setTransform(1, 0, 0, 1, 0, 0);
      meteorCtx.scale(dpr, dpr);
      meteorCtx.imageSmoothingEnabled = true;
      if ('imageSmoothingQuality' in meteorCtx) {
        meteorCtx.imageSmoothingQuality = 'high';
      }
    }

    initSceneryProps(w, h);
  }

  // Menghasilkan soal hitung cepat kuantitatif (perkalian, akar, pecahan, aljabar, kuadrat)
  function generateMeteorProblem(currentScore) {
    const roll = Math.random();
    let lines = [''];
    let ans = 0;

    if (roll < 0.30) {
      // Perkalian cepat (misal: 15 × 4, 14 × 5, 16 × 4)
      const a = 7 + Math.floor(Math.random() * 12);
      const b = 3 + Math.floor(Math.random() * 7);
      lines = [`${a} × ${b}`];
      ans = a * b;
    } else if (roll < 0.52) {
      // Akar kuadrat + operasi (misal: √144 + 8)
      const roots = [36, 49, 64, 81, 100, 121, 144, 169, 196];
      const r = roots[Math.floor(Math.random() * roots.length)];
      const base = Math.round(Math.sqrt(r));
      const add = 4 + Math.floor(Math.random() * 15);
      lines = [`√${r}`, `+ ${add}`];
      ans = base + add;
    } else if (roll < 0.72) {
      // Pecahan kuantitatif (misal: 3/4 × 24, 2/5 × 35)
      const fracs = [
        [1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5]
      ];
      const [num, den] = fracs[Math.floor(Math.random() * fracs.length)];
      const mult = 2 + Math.floor(Math.random() * 9);
      const n = den * mult;
      lines = [`${num}/${den} × ${n}`];
      ans = num * mult;
    } else if (roll < 0.88 || currentScore >= 400) {
      // Aljabar 2 baris presisi (misal: 5x + 10 = 65 / x = ?)
      const a = 2 + Math.floor(Math.random() * 5);
      ans = 3 + Math.floor(Math.random() * 12);
      const b = 4 + Math.floor(Math.random() * 12);
      lines = [`${a}x + ${b} = ${a * ans + b}`, 'x = ?'];
    } else {
      // Kuadrat 2 baris seperti mockup (10² / - 9)
      const n = 6 + Math.floor(Math.random() * 8);
      const sub = 5 + Math.floor(Math.random() * 14);
      lines = [`${n}²`, `− ${sub}`];
      ans = n * n - sub;
    }

    return { lines, ans };
  }

  function buildChoicesForAnswer(ans) {
    const set = new Set([ans]);
    const offsets = [-8, -6, -4, -3, -2, 2, 3, 4, 6, 8, 12];
    let guard = 0;
    while (set.size < 4 && guard < 40) {
      guard += 1;
      const off = offsets[Math.floor(Math.random() * offsets.length)];
      const cand = Math.max(1, ans + off);
      if (cand !== ans) set.add(cand);
    }
    while (set.size < 4) {
      set.add(ans + set.size * 2);
    }
    return shuffleArray(Array.from(set));
  }

  function getActiveTargetMeteor() {
    const alive = meteors.filter((m) => !m.lockedForDestroy);
    if (!alive.length) return null;
    return alive.reduce((best, m) => (!best || m.y > best.y ? m : best), null);
  }

  function formatClockSec(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function syncMeteorOverlayHUD() {
    const timerEl = document.getElementById('meteor-clock');
    const comboPill = document.getElementById('meteor-combo-pill');
    const comboText = document.getElementById('meteor-combo');
    const scoreEl = document.getElementById('meteor-score');
    const livesEl = document.getElementById('meteor-lives');

    if (timerEl) timerEl.textContent = formatClockSec(meteorTimeLeft);
    if (comboText) comboText.textContent = `COMBO x${meteorCombo}`;
    if (comboPill) comboPill.classList.toggle('combo-fire', meteorCombo >= 2);
    if (scoreEl) scoreEl.textContent = formatScoreId(meteorScore);
    if (livesEl) {
      const ic = global.HudIcons || {};
      const fullH = ic.heartFull || 'HP';
      const emptyH = ic.heartEmpty || '-';
      livesEl.innerHTML = fullH.repeat(Math.max(0, meteorLives)) + emptyH.repeat(Math.max(0, 3 - meteorLives));
    }
  }

  function renderMeteorDockChoices(highlightCorrectVal) {
    const wrap = document.getElementById('meteor-choices');
    if (!wrap) return;
    const target = getActiveTargetMeteor();

    if (!target) {
      wrap.innerHTML = [1, 2, 3, 4]
        .map(() => `<button type="button" class="meteor-ans-btn font-num" disabled>--</button>`)
        .join('');
      return;
    }

    if (!target.choices) {
      target.choices = buildChoicesForAnswer(target.ans);
    }

    wrap.innerHTML = target.choices
      .map((val) => {
        const isHit = highlightCorrectVal !== undefined && Number(val) === Number(highlightCorrectVal);
        return `<button type="button" class="meteor-ans-btn font-num ${isHit ? 'active-hit' : ''}" data-ans="${val}">${val}</button>`;
      })
      .join('');
  }

  function getMascotAnchor() {
    // Avatar berdiri menapak di atas lapangan rumput kanan-tengah seperti Mockup v3.0
    const dockReserve = 96;
    return {
      x: canvasW * 0.68,
      y: canvasH - dockReserve - 26
    };
  }

  function createMeteorRockProfile(coreR) {
    const rockVerts = [];
    const vertCount = 16;
    const baseOuterR = coreR + 10.5;
    for (let i = 0; i < vertCount; i++) {
      const a = (Math.PI * 2 * i) / vertCount;
      const bump = (i % 2 === 0 ? 2.2 : -1.6) + (Math.random() - 0.5) * 2.2;
      rockVerts.push({ a, r: baseOuterR + bump });
    }

    const craters = [];
    const craterCount = 6;
    for (let i = 0; i < craterCount; i++) {
      const ca = (Math.PI * 2 * i) / craterCount + (Math.random() - 0.5) * 0.35;
      craters.push({
        a: ca,
        dist: coreR + 5.3,
        rx: 3.4 + Math.random() * 1.8,
        ry: 2.2 + Math.random() * 1.1
      });
    }
    return { rockVerts, craters };
  }

  function spawnMeteor() {
    const prob = generateMeteorProblem(meteorScore);
    const id = ++meteorIdSeq;
    const anchor = getMascotAnchor();
    const alive = meteors.filter((m) => !m.lockedForDestroy);

    let startX;
    if (alive.length === 1) {
      if (alive[0].x < canvasW * 0.5) {
        startX = canvasW * 0.56 + Math.random() * Math.max(36, canvasW * 0.44 - 66);
      } else {
        startX = 66 + Math.random() * Math.max(36, canvasW * 0.44 - 66);
      }
    } else {
      startX = 66 + Math.random() * Math.max(100, canvasW - 132);
    }

    const startY = 58;
    const targetX = canvasW * 0.34 + Math.random() * (canvasW * 0.36);
    const targetY = anchor.y - 8;

    const dx = targetX - startX;
    const dy = targetY - startY;
    const dist = Math.hypot(dx, dy) || 1;
    const baseSpeed = Math.min(92, 42 + meteorScore * 0.013 + Math.random() * 10);
    const coreR = 35;
    const rockProfile = createMeteorRockProfile(coreR);

    meteors.push({
      id,
      lines: prob.lines,
      ans: prob.ans,
      x: startX,
      y: startY,
      vx: (dx / dist) * baseSpeed,
      vy: (dy / dist) * baseSpeed,
      coreR,
      rockVerts: rockProfile.rockVerts,
      craters: rockProfile.craters,
      emberAcc: 0,
      choices: null,
      lockedForDestroy: false,
      seed: Math.random() * 10
    });

    sfxMeteorFall();
    renderMeteorDockChoices();
  }

  function spawnMeteorExplosion(x, y, isGround) {
    // 1. Serpihan batu meteor kecokelatan beterbangan
    const shardCount = isGround ? 14 : 11;
    const rockPalette = ['#78350F', '#92400E', '#57534E', '#44403C', '#B45309'];
    for (let i = 0; i < shardCount; i++) {
      const ang = (Math.PI * 2 * i) / shardCount + (Math.random() - 0.5) * 0.38;
      const spd = 75 + Math.random() * 145;
      rockShards.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (isGround ? 75 : 30),
        size: 4.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        rotSpd: (Math.random() - 0.5) * 11,
        color: rockPalette[i % rockPalette.length],
        age: 0,
        duration: 0.62 + Math.random() * 0.18
      });
    }

    // 2. Ledakan bintang komik + kepulan asap + tulisan "BOOM!"
    const sparks = [];
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.25;
      const spd = 90 + Math.random() * 140;
      sparks.push({
        x: 0,
        y: 0,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 3 + Math.random() * 3.5,
        color: i % 2 === 0 ? '#FACC15' : '#F97316'
      });
    }

    const puffs = [];
    for (let i = 0; i < 7; i++) {
      const ang = (Math.PI * 2 * i) / 7 + 0.25;
      puffs.push({
        ox: Math.cos(ang) * (22 + Math.random() * 14),
        oy: Math.sin(ang) * (18 + Math.random() * 12),
        r: 15 + Math.random() * 10
      });
    }

    explosions.push({
      x,
      y,
      age: 0,
      duration: isGround ? 0.60 : 0.54,
      isGround,
      showBoomLabel: !isGround,
      sparks,
      puffs
    });
  }

  function addFloatingText(x, y, text, isPenalty) {
    const safeX = Math.max(46, Math.min(canvasW - 46, x));
    const safeY = Math.max(96, Math.min(canvasH - 120, y));
    floatingTexts.push({
      x: safeX,
      y: safeY,
      text,
      isPenalty: Boolean(isPenalty),
      age: 0,
      duration: 0.92
    });
  }

  function triggerScreenShake(durationSec, magnitudePx) {
    screenShakeTimer = Math.max(screenShakeTimer, durationSec || 0.15);
    screenShakeMag = magnitudePx || 6.5;
  }

  function fireMeteorAnswer(val, clickedBtnEl) {
    if (!meteorRunning) return;
    const num = Number(val);
    if (Number.isNaN(num)) return;

    const target = getActiveTargetMeteor();
    if (!target) return;

    let hitMeteor = null;
    if (target.ans === num) {
      hitMeteor = target;
    } else {
      hitMeteor = meteors.find((m) => !m.lockedForDestroy && m.ans === num) || null;
    }

    if (hitMeteor) {
      hitMeteor.lockedForDestroy = true;
      if (clickedBtnEl) clickedBtnEl.classList.add('active-hit');

      const anchor = getMascotAnchor();
      const shoulderX = anchor.x - 6;
      const shoulderY = anchor.y - 22;
      const ang = Math.atan2(hitMeteor.y - shoulderY, hitMeteor.x - shoulderX);
      mascotAimAngle = ang;
      bazookaRecoil = 9;

      const muzzleX = shoulderX + Math.cos(ang) * 44;
      const muzzleY = shoulderY + Math.sin(ang) * 44;

      const gained = 100 + (meteorCombo - 1) * 25;
      meteorScore += gained;
      meteorCombo += 1;
      if (meteorCombo > meteorMaxCombo) meteorMaxCombo = meteorCombo;

      // Kepulan asap awal di moncong bazooka
      for (let k = 0; k < 4; k++) {
        smokePuffs.push({
          x: muzzleX + (Math.random() - 0.5) * 10,
          y: muzzleY + (Math.random() - 0.5) * 10,
          vx: (Math.random() - 0.5) * 18,
          vy: 10 + Math.random() * 14,
          r: 9 + Math.random() * 5,
          age: 0,
          duration: 0.58
        });
      }

      rockets.push({
        x: muzzleX,
        y: muzzleY,
        startX: muzzleX,
        startY: muzzleY,
        targetMeteor: hitMeteor,
        progress: 0,
        duration: 0.22,
        smokeAcc: 0,
        gainedScore: gained,
        comboAtShot: meteorCombo,
        curveSign: muzzleX > hitMeteor.x ? -1 : 1
      });

      sfxMascotVoice('shoot');
      sfxShoot();
      syncMeteorOverlayHUD();

      const nextTarget = getActiveTargetMeteor();
      if (!nextTarget) {
        setTimeout(() => {
          if (meteorRunning && !getActiveTargetMeteor()) {
            waveIdleTimer = 0.85;
            spawnMeteor();
          }
        }, 150);
      }
      setTimeout(() => {
        if (meteorRunning) renderMeteorDockChoices();
      }, 110);
    } else {
      // Jawaban SALAH -> reset combo, percepat meteor, dan salah 2x kurangi 1 nyawa!
      meteorCombo = 1;
      meteorWrongCount += 1;

      meteors.forEach((m) => {
        if (!m.lockedForDestroy) {
          m.vx *= 1.20;
          m.vy *= 1.20;
        }
      });
      if (clickedBtnEl) {
        clickedBtnEl.classList.add('wrong-shake');
        setTimeout(() => clickedBtnEl.classList.remove('wrong-shake'), 320);
      }

      const anchor = getMascotAnchor();
      if (meteorWrongCount >= 2) {
        meteorWrongCount = 0;
        meteorLives -= 1;
        rageTimer = 1.9;
        triggerScreenShake(0.20, 8.5);
        triggerHaptic(70);
        sfxBoom();
        sfxMascotVoice('hit');
        addFloatingText(anchor.x - 14, anchor.y - 76, '-1 NYAWA (Salah 2x!)', true);
        syncMeteorOverlayHUD();

        if (meteorLives <= 0) {
          endMeteorGame();
          return;
        }
      } else {
        rageTimer = 1.15;
        triggerScreenShake(0.10, 4.0);
        triggerHaptic(45);
        sfxCrash();
        addFloatingText(anchor.x - 14, anchor.y - 72, 'Salah 1/2!', true);
        syncMeteorOverlayHUD();
      }
    }
  }

  // =========================================================================
  // HELPER VEKTOR CANVAS HD (KOMPATIBEL SEMUA WEBVIEW ANDROID)
  // =========================================================================
  function addRoundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, rad);
      return;
    }
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawFivePointStar(ctx, cx, cy, outerR, innerR) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  // =========================================================================
  // 4. UPGRADE DETAIL ALAM (POHON RIMBUN BERTEKSTUR, RUMPUT GOYANG, BUNGA LIAR)
  // =========================================================================
  function drawCloud(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-28, 6, 16, 0, Math.PI * 2);
    ctx.arc(-7, -5, 23, 0, Math.PI * 2);
    ctx.arc(19, 1, 19, 0, Math.PI * 2);
    ctx.arc(36, 8, 13, 0, Math.PI * 2);
    addRoundRectPath(ctx, -42, 6, 90, 16, 8);
    ctx.fill();

    ctx.fillStyle = '#DBEAFE';
    ctx.beginPath();
    addRoundRectPath(ctx, -39, 15, 84, 6, 3);
    ctx.fill();

    ctx.restore();
  }

  function drawScallopedCanopyLayer(ctx, puffs, fillStyle, strokeStyle, lineWidth) {
    // Isi gabungan bulatan daun terlebih dahulu agar menyatu organik
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    puffs.forEach((p) => {
      ctx.moveTo(p.x + p.r, p.y);
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    });
    ctx.fill();

    // Gambar lengkungan tepi luar daun bergaya ilustrasi kartun
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth || 2;
      puffs.forEach((p) => {
        if (p.arcStart !== undefined && p.arcEnd !== undefined) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, p.arcStart, p.arcEnd);
          ctx.stroke();
        }
      });
    }
  }

  function drawLushTree(ctx, tx, ty, scale, flip, nowSec) {
    const sway = Math.sin(nowSec * 1.6 + (flip ? 1.4 : 0)) * 1.4;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(flip ? -scale : scale, scale);

    // A. Semak belakang pangkal pohon (bayangan dalam)
    drawScallopedCanopyLayer(
      ctx,
      [
        { x: -24, y: -6, r: 13, arcStart: Math.PI, arcEnd: Math.PI * 1.9 },
        { x: 24, y: -5, r: 14, arcStart: Math.PI * 1.1, arcEnd: Math.PI * 2.0 }
      ],
      '#14532D',
      '#052E16',
      1.8
    );

    // B. Batang cokelat bertekstur + akar melebar + 3 cabang dahan terlihat
    const trunkGrad = ctx.createLinearGradient(-16, -60, 16, 0);
    trunkGrad.addColorStop(0, '#92400E');
    trunkGrad.addColorStop(0.55, '#78350F');
    trunkGrad.addColorStop(1, '#5C2808');
    ctx.fillStyle = trunkGrad;
    ctx.strokeStyle = '#3B1806';
    ctx.lineWidth = 2.2;

    ctx.beginPath();
    // Akar kiri bawah -> batang naik -> cabang kiri -> sela dahan -> cabang tengah -> cabang kanan -> akar kanan
    ctx.moveTo(-20, 4);
    ctx.quadraticCurveTo(-11, -6, -10, -34);
    ctx.quadraticCurveTo(-16, -48, -29 + sway * 0.4, -60);
    ctx.lineTo(-22 + sway * 0.4, -64);
    ctx.quadraticCurveTo(-10, -52, -5, -44);
    ctx.quadraticCurveTo(-4, -58, -6 + sway * 0.5, -72);
    ctx.lineTo(5 + sway * 0.5, -72);
    ctx.quadraticCurveTo(4, -57, 6, -43);
    ctx.quadraticCurveTo(14, -52, 26 + sway * 0.4, -62);
    ctx.lineTo(31 + sway * 0.4, -57);
    ctx.quadraticCurveTo(16, -45, 11, -32);
    ctx.quadraticCurveTo(12, -6, 22, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Guratan tekstur serat kulit kayu
    ctx.strokeStyle = 'rgba(59, 24, 6, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.quadraticCurveTo(-3, -22, -6, -40);
    ctx.moveTo(3, 1);
    ctx.quadraticCurveTo(4, -18, 2, -36);
    ctx.moveTo(7, -6);
    ctx.quadraticCurveTo(7, -20, 11, -34);
    ctx.stroke();

    // C. Tajuk Daun Berlapis 3 Tingkat (Bayangan Bawah -> Hijau Tengah -> Puncak Cerah)
    ctx.save();
    ctx.translate(sway, 0);

    // Lapis 1: Hijau tua di bagian bawah tajuk (bayangan volume)
    drawScallopedCanopyLayer(
      ctx,
      [
        { x: -36, y: -64, r: 20, arcStart: Math.PI * 0.45, arcEnd: Math.PI * 1.25 },
        { x: -16, y: -58, r: 21, arcStart: Math.PI * 0.3, arcEnd: Math.PI * 0.8 },
        { x: 14, y: -58, r: 21, arcStart: Math.PI * 0.2, arcEnd: Math.PI * 0.7 },
        { x: 36, y: -64, r: 20, arcStart: -Math.PI * 0.25, arcEnd: Math.PI * 0.55 }
      ],
      '#166534',
      '#052E16',
      2.0
    );

    // Lapis 2: Hijau segar rimbun di bagian tengah
    drawScallopedCanopyLayer(
      ctx,
      [
        { x: -32, y: -77, r: 22, arcStart: Math.PI * 0.65, arcEnd: Math.PI * 1.45 },
        { x: -10, y: -76, r: 25 },
        { x: 14, y: -76, r: 24 },
        { x: 33, y: -76, r: 21, arcStart: -Math.PI * 0.45, arcEnd: Math.PI * 0.35 },
        { x: 0, y: -92, r: 26, arcStart: Math.PI * 1.05, arcEnd: Math.PI * 1.95 }
      ],
      '#16A34A',
      '#14532D',
      2.0
    );

    // Lapis 3: Hijau cerah terkena sinar matahari di puncak tajuk
    drawScallopedCanopyLayer(
      ctx,
      [
        { x: -20, y: -88, r: 16, arcStart: Math.PI * 1.05, arcEnd: Math.PI * 1.75 },
        { x: 0, y: -97, r: 19, arcStart: Math.PI * 1.1, arcEnd: Math.PI * 1.9 },
        { x: 20, y: -87, r: 15, arcStart: Math.PI * 1.25, arcEnd: Math.PI * 1.95 }
      ],
      '#4ADE80',
      null,
      0
    );

    // Highlight pucuk daun paling atas
    ctx.fillStyle = '#86EFAC';
    ctx.beginPath();
    ctx.ellipse(-6, -103, 9, 5, -0.2, 0, Math.PI * 2);
    ctx.ellipse(9, -98, 7, 4, 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // D. Semak-semak rimbun + rumput di pangkal depan akar pohon
    drawScallopedCanopyLayer(
      ctx,
      [
        { x: -18, y: 2, r: 12, arcStart: Math.PI * 1.05, arcEnd: Math.PI * 1.95 },
        { x: -3, y: 0, r: 14, arcStart: Math.PI * 1.1, arcEnd: Math.PI * 1.9 },
        { x: 14, y: 2, r: 12, arcStart: Math.PI * 1.1, arcEnd: Math.PI * 1.98 }
      ],
      '#22C55E',
      '#14532D',
      1.8
    );

    ctx.fillStyle = '#4ADE80';
    ctx.beginPath();
    ctx.arc(-4, -3, 7, Math.PI, 0);
    ctx.arc(10, -1, 6, Math.PI, 0);
    ctx.fill();

    ctx.restore();
  }

  function drawSmallRock(ctx, rx, ry, scale) {
    ctx.save();
    ctx.translate(rx, ry);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#78716C';
    ctx.strokeStyle = '#44403C';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-12, 4);
    ctx.quadraticCurveTo(-11, -7, -2, -8);
    ctx.quadraticCurveTo(9, -8, 12, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#A8A29E';
    ctx.beginPath();
    ctx.ellipse(-2, -3, 6, 3, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSwayingGrassTuft(ctx, gx, gy, scale, phase, nowSec) {
    const bend = Math.sin(nowSec * 2.5 + phase) * 2.8;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#15803D';
    ctx.lineWidth = 2.0;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(-3, 0);
    ctx.quadraticCurveTo(-5 + bend * 0.4, -5, -7 + bend, -10);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(bend * 0.5, -6, bend * 1.1, -12);
    ctx.moveTo(3, 0);
    ctx.quadraticCurveTo(5 + bend * 0.4, -5, 7 + bend, -9);
    ctx.stroke();
    ctx.restore();
  }

  function drawWildflower(ctx, fx, fy, petalColor, coreColor, r) {
    ctx.save();
    ctx.translate(fx, fy);

    // Tangkai daun kecil
    ctx.strokeStyle = '#15803D';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 6);
    ctx.stroke();

    // 5 kelopak bunga kecil
    ctx.fillStyle = petalColor;
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }

    // Inti bunga
    ctx.fillStyle = coreColor;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDaytimeField(ctx, W, H, nowSec) {
    const horizonY = H * 0.62;

    // 1. Gradasi langit siang cerah HD
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 30);
    skyGrad.addColorStop(0, '#60A5FA');
    skyGrad.addColorStop(0.45, '#93C5FD');
    skyGrad.addColorStop(1, '#E0F2FE');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Awan putih berarak lembut
    clouds.forEach((c) => drawCloud(ctx, c.x, c.y, c.scale));

    // 3. Bukit Berlapis 1 (Jauh — Hijau Muda Sejuk)
    const farHillGrad = ctx.createLinearGradient(0, horizonY - 40, 0, horizonY + 40);
    farHillGrad.addColorStop(0, '#86EFAC');
    farHillGrad.addColorStop(1, '#4ADE80');
    ctx.fillStyle = farHillGrad;
    ctx.strokeStyle = '#16A34A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 14);
    ctx.quadraticCurveTo(W * 0.28, horizonY - 42, W * 0.58, horizonY + 4);
    ctx.quadraticCurveTo(W * 0.82, horizonY - 28, W, horizonY + 8);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Bukit Berlapis 2 (Tengah)
    const midHillGrad = ctx.createLinearGradient(0, horizonY - 18, 0, horizonY + 60);
    midHillGrad.addColorStop(0, '#4ADE80');
    midHillGrad.addColorStop(1, '#22C55E');
    ctx.fillStyle = midHillGrad;
    ctx.strokeStyle = '#15803D';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 6);
    ctx.quadraticCurveTo(W * 0.22, horizonY - 20, W * 0.48, horizonY + 18);
    ctx.quadraticCurveTo(W * 0.78, horizonY - 16, W, horizonY + 14);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 5. Lapangan Rumput Utama di Depan
    const lawnGrad = ctx.createLinearGradient(0, horizonY + 16, 0, H);
    lawnGrad.addColorStop(0, '#4ADE80');
    lawnGrad.addColorStop(0.38, '#22C55E');
    lawnGrad.addColorStop(1, '#15803D');
    ctx.fillStyle = lawnGrad;
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 26);
    ctx.quadraticCurveTo(W * 0.5, horizonY + 10, W, horizonY + 28);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#166534';
    ctx.stroke();

    // Sorot rumput terang organik di tengah lapangan
    const anchor = getMascotAnchor();
    ctx.fillStyle = 'rgba(187, 247, 208, 0.32)';
    ctx.beginPath();
    ctx.ellipse(W * 0.50, anchor.y + 4, W * 0.39, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // 6. Pohon Kartun Rimbun & Bertekstur di Kiri & Kanan + Batu Kecil
    drawLushTree(ctx, 28, horizonY + 34, 1.08, false, nowSec);
    drawLushTree(ctx, W - 26, horizonY + 36, 1.12, true, nowSec);
    drawSmallRock(ctx, 74, horizonY + 42, 0.9);
    drawSmallRock(ctx, W - 78, horizonY + 44, 0.82);

    // 7. Helai Rumput Bergoyang Lembut & Bunga Liar Kecil
    grassTufts.forEach((gt) => {
      drawSwayingGrassTuft(ctx, gt.rx * W, gt.ry, gt.scale, gt.phase, nowSec);
    });
    wildflowers.forEach((wf) => {
      drawWildflower(ctx, wf.rx * W, wf.ry, wf.petal, wf.core, wf.r);
    });
  }

  // =========================================================================
  // 2. EKSPRESI AVATAR DINAMIS (5 STATE DARI CHART EKSPRESI)
  //    IDLE | SERIOUS | SCARED | ANGRY | TRIUMPH
  // =========================================================================
  function resolveMascotExpression(dangerPanic, lowestRatio) {
    const aiCfg = global.HudStorage ? global.HudStorage.getAiConfig() : { mode: 'selaw' };
    const mode = aiCfg.mode || 'selaw';

    if (rageTimer > 0) return 'ANGRY';
    if (triumphTimer > 0 && lowestRatio < 0.72) return 'TRIUMPH';
    if (dangerPanic) return 'SCARED';
    if (mode === 'lantam') return 'ANGRY';
    if (waveIdleTimer > 0 || lowestRatio < 0.22) return 'IDLE';
    return 'SERIOUS';
  }

  function drawMascotWithBazooka(ctx, nowSec, exprState) {
    const anchor = getMascotAnchor();
    let mx = anchor.x;
    let my = anchor.y;
    let jumpOffset = 0;

    if (exprState === 'SCARED') {
      mx += Math.sin(nowSec * 52) * 2.2;
      my += Math.cos(nowSec * 46) * 1.1;
    } else if (exprState === 'ANGRY') {
      mx += Math.sin(nowSec * 40) * 1.3;
      my += Math.sin(nowSec * 6) * 1.2;
    } else if (exprState === 'TRIUMPH') {
      jumpOffset = -Math.abs(Math.sin(nowSec * 12)) * 6.5;
      my += jumpOffset;
    } else {
      my += Math.sin(nowSec * 3.4) * 1.6;
    }

    ctx.save();
    ctx.translate(mx, anchor.y);

    // Bayangan oval gelap organik tepat di bawah kaki avatar (menapak di tanah!)
    const shadowScale = Math.max(0.75, 1 + jumpOffset * 0.025);
    ctx.fillStyle = 'rgba(20, 83, 45, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 29 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(10, 46, 22, 0.48)';
    ctx.beginPath();
    ctx.ellipse(0, 13.5, 20 * shadowScale, 5.2 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Gambar tubuh & ekspresi avatar
    ctx.save();
    ctx.translate(mx, my);

    // Kaki mungil
    ctx.fillStyle = '#B91C1C';
    ctx.strokeStyle = '#450A0A';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(-9, 9, 6.2, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(9, 9, 6.2, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tubuh chibi merah-oranye
    const bodyGrad = ctx.createLinearGradient(0, -18, 0, 10);
    bodyGrad.addColorStop(0, '#EA580C');
    bodyGrad.addColorStop(1, '#DC2626');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    addRoundRectPath(ctx, -17, -18, 34, 26, 12);
    ctx.fill();
    ctx.stroke();

    // =======================================================================
    // ANIMASI API KEPALA AVATAR SUPER SMOOTH (MULTI-LAYER GELOMBANG SINUS 60FPS)
    // =======================================================================
    const isAngry = exprState === 'ANGRY';
    const spd = isAngry ? 7.8 : 4.2;
    const sway1 = Math.sin(nowSec * spd) * (isAngry ? 5.8 : 3.6);
    const sway2 = Math.cos(nowSec * spd * 1.22 + 1.1) * (isAngry ? 4.8 : 2.9);
    const sway3 = Math.sin(nowSec * spd * 1.48 + 2.3) * (isAngry ? 4.2 : 2.5);

    const liftCenter = (isAngry ? 13 : 2) + Math.sin(nowSec * spd * 1.35) * (isAngry ? 4.6 : 2.8);
    const liftLeft = (isAngry ? 9 : 1) + Math.cos(nowSec * spd * 1.28 + 0.9) * (isAngry ? 3.8 : 2.4);
    const liftRight = (isAngry ? 9.5 : 1) + Math.sin(nowSec * spd * 1.32 + 2.1) * (isAngry ? 3.8 : 2.4);

    // 1. Partikel lidah api kecil (flame wisps) melayang naik mulus secara kontinyu
    const wispSlots = [
      { baseX: -16, maxRise: isAngry ? 32 : 22, speedMul: 0.78, offset: 0.0, size: 4.8, col: '#F97316' },
      { baseX: 2, maxRise: isAngry ? 38 : 26, speedMul: 0.92, offset: 0.33, size: 5.6, col: '#DC2626' },
      { baseX: 17, maxRise: isAngry ? 30 : 21, speedMul: 0.84, offset: 0.67, size: 4.5, col: '#FB923C' },
      { baseX: -4, maxRise: isAngry ? 34 : 24, speedMul: 1.05, offset: 0.50, size: 3.8, col: '#FACC15' }
    ];
    wispSlots.forEach((ws, idx) => {
      const cycle = (nowSec * (isAngry ? 1.35 : 0.82) * ws.speedMul + ws.offset) % 1;
      const wispAlpha = cycle < 0.2 ? cycle / 0.2 : Math.max(0, 1 - (cycle - 0.2) / 0.8);
      const wispScale = (cycle < 0.25 ? 0.5 + (cycle / 0.25) * 0.5 : 1 - (cycle - 0.25) * 0.85) * (isAngry ? 1.2 : 1.0);
      const wx = ws.baseX + Math.sin(cycle * Math.PI * 2 + idx * 1.6 + nowSec * 2.5) * 4.2;
      const wy = -78 - cycle * ws.maxRise;
      const wr = Math.max(0.8, ws.size * wispScale);

      ctx.save();
      ctx.globalAlpha = wispAlpha * 0.9;
      ctx.fillStyle = ws.col;
      ctx.beginPath();
      ctx.moveTo(wx + sway1 * 0.25, wy - wr * 1.6);
      ctx.quadraticCurveTo(wx + wr, wy, wx, wy + wr * 0.9);
      ctx.quadraticCurveTo(wx - wr, wy, wx + sway1 * 0.25, wy - wr * 1.6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });

    // 2. Aura kobaran api belakang ekstra saat state ANGRY / RAGE
    if (isAngry) {
      const rageAuraGrad = ctx.createLinearGradient(0, -16, 0, -112);
      rageAuraGrad.addColorStop(0, '#DC2626');
      rageAuraGrad.addColorStop(0.55, '#F97316');
      rageAuraGrad.addColorStop(1, '#FACC15');
      ctx.fillStyle = rageAuraGrad;
      ctx.strokeStyle = '#7F1D1D';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-34, -36);
      ctx.bezierCurveTo(-42, -58, -36 + sway2, -76, -24 + sway2, -88 - liftLeft * 0.5);
      ctx.quadraticCurveTo(-13, -76, -3 + sway1, -106 - liftCenter * 0.45);
      ctx.quadraticCurveTo(8, -80, 21 - sway2, -94 - liftRight * 0.5);
      ctx.bezierCurveTo(36 - sway3, -76, 40, -56, 35, -36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // 3. Lapis Luar Tudung Api Utama (#DC2626 -> #EA580C -> #F97316) Mengalir Mulus
    const headGrad = ctx.createLinearGradient(-24, -14, 18, -96);
    headGrad.addColorStop(0, '#DC2626');
    headGrad.addColorStop(0.52, '#EA580C');
    headGrad.addColorStop(1, isAngry ? '#FACC15' : '#FB923C');

    ctx.fillStyle = headGrad;
    ctx.strokeStyle = '#7C2D12';
    ctx.lineWidth = 2.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-31, -36);
    // Lidah api samping kiri
    ctx.bezierCurveTo(-36, -50, -32 + sway2 * 0.6, -64, -22 + sway2 * 0.85, -72 - liftLeft * 0.55);
    // Lembah kiri -> lidah api kiri-atas
    ctx.bezierCurveTo(-19 + sway2 * 0.4, -63, -14 + sway1 * 0.5, -67, -8 + sway1 * 0.85, -81 - liftLeft * 0.75);
    // Puncak mahkota api tengah (meliuk S-curve halus)
    ctx.bezierCurveTo(-3 + sway1 * 0.6, -89 - liftCenter * 0.5, 4 + sway1, -93 - liftCenter * 0.8, 8 + sway1 * 1.15, -95 - liftCenter);
    // Lembah tengah-kanan -> lidah api kanan-atas
    ctx.bezierCurveTo(8 + sway1 * 0.5, -82 - liftCenter * 0.3, 15 + sway3 * 0.6, -80, 22 + sway3 * 0.9, -87 - liftRight * 0.75);
    // Sisi kanan turun mulus memeluk pipi
    ctx.bezierCurveTo(30 + sway3 * 0.5, -79, 34, -65, 33, -51);
    ctx.bezierCurveTo(36, -34, 29, -17, 16, -13);
    ctx.bezierCurveTo(5, -10, -5, -10, -16, -13);
    ctx.bezierCurveTo(-28, -17, -30, -28, -31, -36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Lapis Tengah Lidah Api Oranye Hangat (#F97316 -> #FDBA74) Bergerak Kontras Fase
    const midFlameGrad = ctx.createLinearGradient(0, -36, 0, -88);
    midFlameGrad.addColorStop(0, '#F97316');
    midFlameGrad.addColorStop(1, '#FDBA74');
    ctx.fillStyle = midFlameGrad;
    ctx.beginPath();
    ctx.moveTo(-25, -42);
    ctx.quadraticCurveTo(-26 - sway3 * 0.5, -58, -16 - sway2 * 0.7, -68 - liftLeft * 0.45);
    ctx.quadraticCurveTo(-10, -60, -2 - sway1 * 0.7, -82 - liftCenter * 0.65);
    ctx.quadraticCurveTo(5, -68, 15 + sway2 * 0.7, -76 - liftRight * 0.5);
    ctx.quadraticCurveTo(26 + sway3 * 0.4, -62, 25, -42);
    ctx.closePath();
    ctx.fill();

    // 5. Jambul Inti Api Kuning Cerah (#FACC15 -> #FEF08A) Menari Lembut di Atas Dahi
    const coreFlameGrad = ctx.createLinearGradient(0, -56, 0, -78);
    coreFlameGrad.addColorStop(0, '#FACC15');
    coreFlameGrad.addColorStop(1, '#FEF08A');
    ctx.fillStyle = coreFlameGrad;
    ctx.beginPath();
    ctx.moveTo(-15, -58);
    ctx.quadraticCurveTo(-11 + sway2 * 0.5, -70 - liftLeft * 0.25, -3 + sway1 * 0.4, -63);
    ctx.quadraticCurveTo(2 + sway1 * 0.7, -77 - liftCenter * 0.35, 7, -64);
    ctx.quadraticCurveTo(12 - sway3 * 0.5, -72 - liftRight * 0.25, 16, -58);
    ctx.closePath();
    ctx.fill();

    // Wajah krem hangat
    ctx.fillStyle = '#FDE8D7';
    ctx.strokeStyle = '#9A3412';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, -37, 25.5, 21.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rona pipi halus
    ctx.fillStyle = 'rgba(251, 113, 133, 0.28)';
    ctx.beginPath();
    ctx.ellipse(-15, -32, 4.5, 2.6, 0, 0, Math.PI * 2);
    ctx.ellipse(15, -32, 4.5, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();

    // === GAMBAR WAJAH SESUAI 5 STATE CHART EKSPRESI ===
    if (exprState === 'IDLE') {
      // 1. IDLE / POLOS: Mata bulat ramah berkilau + alis lembut + senyum santai
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-14, -49);
      ctx.quadraticCurveTo(-9, -52, -4, -49);
      ctx.moveTo(4, -49);
      ctx.quadraticCurveTo(9, -52, 14, -49);
      ctx.stroke();

      [-9, 9].forEach((ex) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#3B1810';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(ex, -39, 5.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#3B1810';
        ctx.beginPath();
        ctx.arc(ex, -39, 3.6, 0, Math.PI * 2);
        ctx.fill();

        // Kilau cahaya mata
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex - 1.4, -40.8, 1.5, 0, Math.PI * 2);
        ctx.arc(ex + 1.5, -37.6, 0.8, 0, Math.PI * 2);
        ctx.fill();
      });

      // Senyum santai ramah
      ctx.strokeStyle = '#3B1810';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, -30, 5.5, 0.2, Math.PI - 0.2);
      ctx.stroke();
    } else if (exprState === 'SERIOUS') {
      // 2. SERIOUS (KERAS): Kelopak mata setengah turun fokus + mulut datar serius
      [-9, 9].forEach((ex) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#3B1810';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(ex, -39, 5.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#3B1810';
        ctx.beginPath();
        ctx.arc(ex - 0.5, -38.2, 2.7, 0, Math.PI * 2);
        ctx.fill();

        // Kelopak mata setengah turun tajam
        ctx.fillStyle = '#FDBA8C';
        ctx.beginPath();
        ctx.arc(ex, -39, 6.0, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#3B1810';
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        ctx.moveTo(ex - 6.3, -39);
        ctx.lineTo(ex + 6.3, -39);
        ctx.stroke();
      });

      // Alis mendatar fokus
      ctx.strokeStyle = '#3B1810';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-15, -46.5);
      ctx.lineTo(-3, -45.5);
      ctx.moveTo(3, -45.5);
      ctx.lineTo(15, -46.5);
      ctx.stroke();

      // Mulut datar serius
      ctx.beginPath();
      ctx.moveTo(-5.5, -27);
      ctx.lineTo(5.5, -27);
      ctx.stroke();
    } else if (exprState === 'SCARED') {
      // 3. SCARED / PANIC (CIUT / TAKUT): Bayangan dahi dingin + mata bergetar + keringat dingin + mulut panik
      const chillGrad = ctx.createLinearGradient(0, -58, 0, -40);
      chillGrad.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
      chillGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = chillGrad;
      ctx.beginPath();
      ctx.ellipse(0, -45, 22, 12, 0, Math.PI, 0);
      ctx.fill();

      // Alis melengkung cemas
      ctx.strokeStyle = '#3B1810';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-16, -47);
      ctx.quadraticCurveTo(-10, -53, -3, -50);
      ctx.moveTo(16, -47);
      ctx.quadraticCurveTo(10, -53, 3, -50);
      ctx.stroke();

      // Mata membesar bergetar
      const eyeJitX = Math.sin(nowSec * 65) * 0.7;
      [-9, 9].forEach((ex) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#3B1810';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.arc(ex, -39, 6.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#3B1810';
        ctx.beginPath();
        ctx.arc(ex + eyeJitX, -39.5, 2.0, 0, Math.PI * 2);
        ctx.fill();
      });

      // Mulut terbuka panik
      ctx.fillStyle = '#63171B';
      ctx.strokeStyle = '#3B1810';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, -26, 7.2, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.ellipse(0, -23.8, 4.8, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tetesan keringat dingin di pelipis
      [
        { x: -21, y: -45 },
        { x: 21, y: -47 },
        { x: -18, y: -33 }
      ].forEach((sw, idx) => {
        const wy = sw.y + ((nowSec * 15 + idx * 2.5) % 5);
        ctx.fillStyle = '#38BDF8';
        ctx.strokeStyle = '#0369A1';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(sw.x, wy - 5);
        ctx.quadraticCurveTo(sw.x - 4, wy + 2, sw.x, wy + 4.2);
        ctx.quadraticCurveTo(sw.x + 4, wy + 2, sw.x, wy - 5);
        ctx.fill();
        ctx.stroke();
      });
    } else if (exprState === 'ANGRY') {
      // 4. ANGRY / RAGE (LANTAM / MARAH): Alis menukik tajam + mata menyala berapi + mulut geram
      [-9, 9].forEach((ex) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#450A0A';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.arc(ex, -38.5, 5.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Iris merah menyala + inti kuning api
        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.arc(ex, -38.5, 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(ex, -38.5, 1.6, 0, Math.PI * 2);
        ctx.fill();
      });

      // Alis menukik tajam V
      ctx.strokeStyle = '#450A0A';
      ctx.lineWidth = 3.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-16, -49);
      ctx.lineTo(-3, -43);
      ctx.moveTo(16, -49);
      ctx.lineTo(3, -43);
      ctx.stroke();

      // Mulut terbuka marah lantam
      ctx.fillStyle = '#63171B';
      ctx.strokeStyle = '#450A0A';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-7.5, -24);
      ctx.quadraticCurveTo(0, -33, 7.5, -24);
      ctx.quadraticCurveTo(0, -21, -7.5, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Gigi atas putih
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(0, -28.5, 4.5, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (exprState === 'TRIUMPH') {
      // 5. TRIUMPH / EXCITED (MENANG / SENANG): Mata bintang emas + tawa lebar ceria!
      ctx.strokeStyle = '#451A03';
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(-15, -50);
      ctx.quadraticCurveTo(-9, -54, -3, -50);
      ctx.moveTo(3, -50);
      ctx.quadraticCurveTo(9, -54, 15, -50);
      ctx.stroke();

      // Mata berbinar bintang emas
      [-9, 9].forEach((ex) => {
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 1.8;
        drawFivePointStar(ctx, ex, -39, 6.8, 3.0);
        ctx.fill();
        ctx.stroke();
      });

      // Mulut tertawa lebar bahagia
      ctx.fillStyle = '#7F1D1D';
      ctx.strokeStyle = '#3B1810';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(0, -29, 7.5, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.arc(0, -25.2, 4.6, Math.PI, 0);
      ctx.fill();
    }

    // =======================================================================
    // PELUNCUR ROKET (BAZOOKA MERAH-ORANYE HD)
    // =======================================================================
    ctx.save();
    ctx.translate(-4, -18);
    ctx.rotate(mascotAimAngle);
    ctx.translate(-bazookaRecoil, 0);

    // Gagang bawah bazooka
    ctx.fillStyle = '#7C2D12';
    ctx.strokeStyle = '#450A0A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    addRoundRectPath(ctx, 4, 5, 7, 13, 3);
    ctx.fill();
    ctx.stroke();

    // Tabung utama bazooka gradasi merah-oranye
    const bazGrad = ctx.createLinearGradient(-26, -7, 36, 7);
    bazGrad.addColorStop(0, '#DC2626');
    bazGrad.addColorStop(1, '#F97316');
    ctx.fillStyle = bazGrad;
    ctx.beginPath();
    addRoundRectPath(ctx, -26, -7, 58, 14, 4);
    ctx.fill();
    ctx.stroke();

    // Cincin sabuk metalik kuning-oranye
    ctx.fillStyle = '#FDBA74';
    ctx.fillRect(-5, -7, 5, 14);
    ctx.strokeRect(-5, -7, 5, 14);

    // Ujung belakang bazooka
    ctx.fillStyle = '#991B1B';
    ctx.beginPath();
    addRoundRectPath(ctx, -31, -9, 6, 18, 3);
    ctx.fill();
    ctx.stroke();

    // Corong laras depan
    ctx.fillStyle = '#EA580C';
    ctx.beginPath();
    ctx.moveTo(30, -7);
    ctx.lineTo(42, -11);
    ctx.lineTo(42, 11);
    ctx.lineTo(30, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lubang moncong gelap
    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.ellipse(42, 0, 2.8, 8.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tangan mungil memegang bazooka
    ctx.fillStyle = '#EA580C';
    ctx.strokeStyle = '#450A0A';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(-3, 6, 5.2, 0, Math.PI * 2);
    ctx.arc(11, 7, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }

  // =========================================================================
  // 3. METEOR HD BERKERAK KAWAH + 3 LAPIS LIDAH API + AUTO-FIT ANGKA SOAL
  // =========================================================================
  function fitMeteorFontSize(ctx, text, startPx, minPx, maxWidth) {
    let size = startPx;
    while (size > minPx) {
      ctx.font = `700 ${size}px "Fredoka", "Plus Jakarta Sans", sans-serif`;
      if (ctx.measureText(text).width <= maxWidth) {
        return size;
      }
      size -= 0.5;
    }
    ctx.font = `700 ${minPx}px "Fredoka", "Plus Jakarta Sans", sans-serif`;
    return minPx;
  }

  function drawEmberParticles(ctx) {
    embers.forEach((em) => {
      const t = Math.min(1, em.age / em.duration);
      const alpha = Math.max(0, 1 - t);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = em.color;
      ctx.beginPath();
      ctx.arc(em.x, em.y, em.r * (1 - t * 0.45), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawMeteorObject(ctx, m, isTarget, nowSec) {
    const coreR = m.coreR;
    const rockOuter = coreR + 10.5;

    ctx.save();
    ctx.translate(m.x, m.y);

    // A. LIDAH API BERLAPIS 3 WARNA (#DC2626, #F97316, #FACC15) BERGELOMBANG DINAMIS
    const tailAngle = Math.atan2(-m.vy, -m.vx);
    ctx.save();
    ctx.rotate(tailAngle);

    const w1 = Math.sin(nowSec * 16 + m.seed) * 6.5;
    const w2 = Math.cos(nowSec * 21 + m.seed * 1.4) * 5.5;
    const w3 = Math.sin(nowSec * 25 + m.seed * 2.1) * 4.5;

    // Lapis 1 (Luar): Merah membara (#DC2626)
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = '#7F1D1D';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, rockOuter + 3, Math.PI * 0.46, Math.PI * 1.54);
    ctx.quadraticCurveTo(rockOuter * 0.95, -rockOuter * 1.15 + w1, rockOuter * 2.25, -22 + w2);
    ctx.quadraticCurveTo(rockOuter * 1.55, -8, rockOuter * 2.85, -2 + w3);
    ctx.quadraticCurveTo(rockOuter * 1.70, 9, rockOuter * 2.35, 22 - w1);
    ctx.quadraticCurveTo(rockOuter * 0.95, rockOuter * 1.15 + w2, 0, rockOuter + 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lapis 2 (Tengah): Oranye terang (#F97316)
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.arc(0, 0, rockOuter - 1, Math.PI * 0.50, Math.PI * 1.50);
    ctx.quadraticCurveTo(rockOuter * 0.85, -rockOuter * 0.88 - w2, rockOuter * 1.85, -13 + w1);
    ctx.quadraticCurveTo(rockOuter * 1.30, 0, rockOuter * 2.25, 1 + w2 * 0.6);
    ctx.quadraticCurveTo(rockOuter * 1.30, 8, rockOuter * 1.80, 14 - w3);
    ctx.quadraticCurveTo(rockOuter * 0.85, rockOuter * 0.88 + w1, 0, rockOuter - 1);
    ctx.closePath();
    ctx.fill();

    // Lapis 3 (Dalam): Kuning emas panas (#FACC15)
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, 0, rockOuter - 4, Math.PI * 0.56, Math.PI * 1.44);
    ctx.quadraticCurveTo(rockOuter * 0.72, -rockOuter * 0.56 + w3, rockOuter * 1.48, w1 * 0.45);
    ctx.quadraticCurveTo(rockOuter * 0.72, rockOuter * 0.56 - w2, 0, rockOuter - 4);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // B. TEKSTUR KERAK BATU METEOR KECOKELATAN + KAWAH-KAWAH KECIL
    const rockGrad = ctx.createRadialGradient(-10, -12, coreR * 0.5, 4, 6, rockOuter + 4);
    rockGrad.addColorStop(0, '#A16207');
    rockGrad.addColorStop(0.55, '#78350F');
    rockGrad.addColorStop(1, '#44403C');

    ctx.fillStyle = rockGrad;
    ctx.strokeStyle = isTarget ? '#DC2626' : '#292524';
    ctx.lineWidth = isTarget ? 2.8 : 2.2;
    ctx.beginPath();
    m.rockVerts.forEach((v, idx) => {
      const px = Math.cos(v.a) * v.r;
      const py = Math.sin(v.a) * v.r;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Kawah-kawah kecil di sekeliling kerak batu meteor
    m.craters.forEach((cr) => {
      const cx = Math.cos(cr.a) * cr.dist;
      const cy = Math.sin(cr.a) * cr.dist;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(cr.a + Math.PI / 2);
      ctx.fillStyle = '#3B1806';
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, 0, cr.rx, cr.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // C. INTI LINGKARAN PUTIH BERSIH DENGAN PADDING AMAN
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = isTarget ? '#EA580C' : '#1E293B';
    ctx.lineWidth = isTarget ? 2.8 : 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, coreR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cincin halus bagian dalam
    ctx.strokeStyle = isTarget ? '#FED7AA' : '#E2E8F0';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, coreR - 3.2, 0, Math.PI * 2);
    ctx.stroke();

    // D. PRESISI ANGKA SOAL (AUTO-FIT ctx.measureText() — TIDAK PERNAH MENABRAK LINGKARAN!)
    ctx.fillStyle = '#1E293B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const safeRadius = coreR - 6.5; // Padding aman 6.5px dari tepi dalam lingkaran putih
    if (m.lines.length === 1) {
      const line = m.lines[0];
      const maxSingleW = safeRadius * 2;
      fitMeteorFontSize(ctx, line, 18, 10.5, maxSingleW);
      ctx.fillText(line, 0, 0.5);
    } else {
      // Pada 2 baris (y = -8 dan y = +9.5), hitung lebar tali busur (chord) lingkaran pada y=9.5
      const lineOffsetY = 9.5;
      const maxChordW = 2 * Math.sqrt(Math.max(100, safeRadius * safeRadius - lineOffsetY * lineOffsetY));

      const line1 = m.lines[0];
      const f1 = fitMeteorFontSize(ctx, line1, 15.5, 9.5, maxChordW);
      ctx.fillText(line1, 0, -7.8);

      if (line1.startsWith('√')) {
        const measuredW = ctx.measureText(line1).width;
        const barY = -7.8 - f1 * 0.52;
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-measuredW / 2 + f1 * 0.58, barY);
        ctx.lineTo(measuredW / 2 + 1, barY);
        ctx.stroke();
      }

      const line2 = m.lines[1];
      fitMeteorFontSize(ctx, line2, 14.5, 9.5, maxChordW);
      ctx.fillText(line2, 0, 9.2);
    }

    ctx.restore();
  }

  // =========================================================================
  // 5. ROKET ASLI + KEPULAN ASAP VOLUMETRIK + LEDAKAN "BOOM!" + SERPIHAN BATU
  // =========================================================================
  function drawVolumetricSmokeAndRockets(ctx) {
    // A. Kepulan asap putih tebal berlapis (volumetric smoke circles)
    smokePuffs.forEach((p) => {
      const t = Math.min(1, p.age / p.duration);
      const alpha = Math.max(0, (1 - t) * 0.92);
      const rad = p.r * (0.72 + t * 0.95);

      ctx.save();
      ctx.globalAlpha = alpha;

      // Bayangan bawah abu lembut agar bervolume 3D
      ctx.fillStyle = '#CBD5E1';
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(p.x, p.y + 1.8, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Puncak asap putih bersih terang
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(p.x - 1, p.y - 1.2, rad * 0.88, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });

    // B. Roket merah-oranye melesat menuju meteor target
    rockets.forEach((rk) => {
      ctx.save();
      ctx.translate(rk.x, rk.y);
      ctx.rotate(rk.angle || -Math.PI / 2);

      // Semburan api pendorong belakang roket
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.moveTo(-14, -5.5);
      ctx.lineTo(-28 - Math.random() * 6, 0);
      ctx.lineTo(-14, 5.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.moveTo(-14, -3.2);
      ctx.lineTo(-22 - Math.random() * 4, 0);
      ctx.lineTo(-14, 3.2);
      ctx.closePath();
      ctx.fill();

      // Sirip ekor merah tua
      ctx.fillStyle = '#991B1B';
      ctx.strokeStyle = '#450A0A';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-12, -5);
      ctx.lineTo(-19, -13);
      ctx.lineTo(-5, -6);
      ctx.moveTo(-12, 5);
      ctx.lineTo(-19, 13);
      ctx.lineTo(-5, 6);
      ctx.fill();
      ctx.stroke();

      // Badan roket HD
      const rkGrad = ctx.createLinearGradient(-15, -6, 18, 6);
      rkGrad.addColorStop(0, '#F97316');
      rkGrad.addColorStop(1, '#DC2626');
      ctx.fillStyle = rkGrad;
      ctx.beginPath();
      ctx.moveTo(19, 0);
      ctx.quadraticCurveTo(9, -8.5, -14, -6.2);
      ctx.lineTo(-14, 6.2);
      ctx.quadraticCurveTo(9, 8.5, 19, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Jendela bulat biru muda
      ctx.fillStyle = '#BAE6FD';
      ctx.beginPath();
      ctx.arc(3, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    });
  }

  function drawExplosionsShardsAndPopups(ctx) {
    // A. Serpihan batu meteor kecokelatan beterbangan
    rockShards.forEach((sh) => {
      const t = Math.min(1, sh.age / sh.duration);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.rot);
      ctx.fillStyle = sh.color;
      ctx.strokeStyle = '#292524';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-sh.size, -sh.size * 0.5);
      ctx.lineTo(sh.size * 0.4, -sh.size);
      ctx.lineTo(sh.size, sh.size * 0.3);
      ctx.lineTo(-sh.size * 0.3, sh.size * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // B. Ledakan Kartun Bintang + Tulisan "BOOM!"
    explosions.forEach((ex) => {
      const t = Math.min(1, ex.age / ex.duration);
      const alpha = t < 0.72 ? 1 : Math.max(0, (1 - t) / 0.28);

      ctx.save();
      ctx.translate(ex.x, ex.y);
      ctx.globalAlpha = alpha;

      // Kepulan awan krem komik di belakang bintang ledakan
      ex.puffs.forEach((pf) => {
        ctx.fillStyle = '#FEF3C7';
        ctx.strokeStyle = '#92400E';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(pf.ox * (0.65 + t * 0.85), pf.oy * (0.65 + t * 0.85), pf.r * (0.8 + t * 0.35), 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Bintang tajam luar (#DC2626)
      const spikes = 14;
      const outerR = (ex.isGround ? 58 : 54) * (0.68 + t * 0.48);
      const innerR = outerR * 0.52;
      ctx.fillStyle = '#DC2626';
      ctx.strokeStyle = '#450A0A';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const rad = i % 2 === 0 ? outerR : innerR;
        const a = (Math.PI * i) / spikes;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Bintang tengah oranye-kuning (#F97316 -> #FACC15)
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const rad = (i % 2 === 0 ? outerR : innerR) * 0.66;
        const a = (Math.PI * i) / spikes + 0.12;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      // Percikan partikel api
      ex.sparks.forEach((sp) => {
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * (1 - t * 0.5), 0, Math.PI * 2);
        ctx.fill();
      });

      // Teks Komik "BOOM!" di tengah ledakan
      if (ex.showBoomLabel) {
        const popScale = t < 0.2 ? 0.72 + (t / 0.2) * 0.42 : 1.08;
        ctx.save();
        ctx.rotate(-0.12);
        ctx.scale(popScale, popScale);
        ctx.font = '700 24px "Fredoka", "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 5.5;
        ctx.strokeStyle = '#450A0A';
        ctx.strokeText('BOOM!', 0, -4);

        const boomGrad = ctx.createLinearGradient(0, -16, 0, 8);
        boomGrad.addColorStop(0, '#FEF08A');
        boomGrad.addColorStop(0.5, '#FACC15');
        boomGrad.addColorStop(1, '#F97316');
        ctx.fillStyle = boomGrad;
        ctx.fillText('BOOM!', 0, -4);
        ctx.restore();
      }

      ctx.restore();
    });

    // C. Pop-up Skor "+150"
    floatingTexts.forEach((ft) => {
      const t = Math.min(1, ft.age / ft.duration);
      const alpha = t < 0.7 ? 1 : Math.max(0, (1 - t) / 0.3);
      const scale = t < 0.18 ? 0.72 + (t / 0.18) * 0.4 : 1.06;

      ctx.save();
      ctx.translate(ft.x, ft.y - t * 32);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha;
      ctx.font = '700 23px "Fredoka", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';

      ctx.lineWidth = 4.8;
      ctx.strokeStyle = ft.isPenalty ? '#450A0A' : '#7C2D12';
      ctx.strokeText(ft.text, 0, 0);

      ctx.fillStyle = ft.isPenalty ? '#FCA5A5' : '#FACC15';
      ctx.fillText(ft.text, 0, 0);
      ctx.restore();
    });
  }

  function meteorFrameLoop(ts) {
    if (!meteorRunning) return;
    if (!meteorLastTs) meteorLastTs = ts;
    const dt = Math.min(0.08, (ts - meteorLastTs) / 1000);
    meteorLastTs = ts;
    const nowSec = ts / 1000;

    // Update timer utama
    meteorTimeLeft = Math.max(0, meteorTimeLeft - dt);
    syncMeteorOverlayHUD();
    if (meteorTimeLeft <= 0) {
      endMeteorGame();
      return;
    }

    // Update state timers
    if (bazookaRecoil > 0) bazookaRecoil = Math.max(0, bazookaRecoil - dt * 38);
    if (waveIdleTimer > 0) waveIdleTimer = Math.max(0, waveIdleTimer - dt);
    if (rageTimer > 0) rageTimer = Math.max(0, rageTimer - dt);
    if (triumphTimer > 0) triumphTimer = Math.max(0, triumphTimer - dt);
    if (screenShakeTimer > 0) screenShakeTimer = Math.max(0, screenShakeTimer - dt);

    // Gerakkan awan perlahan
    clouds.forEach((c) => {
      c.x += c.speed * dt;
      if (c.x > canvasW + 70) c.x = -70;
    });

    // Spawn gelombang meteor
    meteorSpawnAcc += dt;
    const activeAliveCount = meteors.filter((m) => !m.lockedForDestroy).length;
    const spawnInterval = Math.max(1.55, 2.75 - meteorScore * 0.00045);
    if ((activeAliveCount === 0 && rockets.length === 0) || (meteorSpawnAcc >= spawnInterval && activeAliveCount < 2)) {
      meteorSpawnAcc = 0;
      spawnMeteor();
    }

    const anchor = getMascotAnchor();
    const groundHitY = anchor.y - 10;
    // Batas bahaya 55% tinggi layar untuk pemicu SCARED / PANIC
    const panicLineY = Math.min(canvasH * 0.55, groundHitY * 0.64);

    // Arahkan laras bazooka secara mulus ke meteor target aktif
    const currentTarget = getActiveTargetMeteor();
    if (currentTarget) {
      const shoulderX = anchor.x - 6;
      const shoulderY = anchor.y - 22;
      const desiredAngle = Math.atan2(currentTarget.y - shoulderY, currentTarget.x - shoulderX);
      mascotAimAngle += (desiredAngle - mascotAimAngle) * Math.min(1, dt * 10);
    }

    let dangerPanic = false;
    let lowestRatio = 0;
    let needRefreshDock = false;
    const emberColors = ['#FACC15', '#F97316', '#DC2626'];

    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];

      // Partikel bara api kecil beterbangan ke atas dari tiap meteor
      m.emberAcc += dt;
      if (m.emberAcc >= 0.055) {
        m.emberAcc = 0;
        embers.push({
          x: m.x + (Math.random() - 0.5) * (m.coreR * 1.4),
          y: m.y - m.coreR * 0.5 + (Math.random() - 0.5) * 10,
          vx: -m.vx * 0.18 + (Math.random() - 0.5) * 26,
          vy: -38 - Math.random() * 42,
          r: 2.2 + Math.random() * 2.6,
          color: emberColors[Math.floor(Math.random() * emberColors.length)],
          age: 0,
          duration: 0.52 + Math.random() * 0.25
        });
      }

      if (!m.lockedForDestroy) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;

        const progRatio = Math.max(0, m.y / groundHitY);
        if (progRatio > lowestRatio) lowestRatio = progRatio;
        if (m.y >= panicLineY) {
          dangerPanic = true;
        }

        // Meteor menghantam lapangan tanah ("DUAAARRR!!")
        if (m.y >= groundHitY) {
          spawnMeteorExplosion(m.x, groundHitY, true);
          triggerScreenShake(0.28, 11);
          triggerHaptic(85);
          rageTimer = 1.9; // Memicu ekspresi ANGRY / RAGE karena kehilangan nyawa!
          meteorLives -= 1;
          meteorCombo = 1;
          meteorTimeLeft = Math.max(0, meteorTimeLeft - 5);
          addFloatingText(m.x, groundHitY - 40, '-1 NYAWA', true);
          sfxProximity(0);
          sfxGroundDuar();
          sfxMascotVoice('hit');
          meteors.splice(i, 1);
          needRefreshDock = true;

          if (meteorLives <= 0 || meteorTimeLeft <= 0) {
            syncMeteorOverlayHUD();
            endMeteorGame();
            return;
          }
        }
      } else {
        m.x += m.vx * dt * 0.22;
        m.y += m.vy * dt * 0.22;
      }
    }

    // Update suara gemuruh meteor yang makin dekat ke tanah (mulai terasa dari 42% -> 100% tinggi jatuh)
    const approachCloseness = lowestRatio > 0.42 ? Math.min(1, (lowestRatio - 0.42) / 0.58) : 0;
    sfxProximity(approachCloseness);

    if (needRefreshDock) {
      if (!getActiveTargetMeteor()) spawnMeteor();
      renderMeteorDockChoices();
    }

    // Update roket + kepulan asap volumetrik
    for (let i = rockets.length - 1; i >= 0; i--) {
      const rk = rockets[i];
      rk.progress += dt / rk.duration;
      const t = Math.min(1, rk.progress);
      const tm = rk.targetMeteor;

      const midX = (rk.startX + tm.x) * 0.5 + rk.curveSign * 28;
      const midY = (rk.startY + tm.y) * 0.5 + 16;
      const inv = 1 - t;
      const nextX = inv * inv * rk.startX + 2 * inv * t * midX + t * t * tm.x;
      const nextY = inv * inv * rk.startY + 2 * inv * t * midY + t * t * tm.y;

      rk.angle = Math.atan2(nextY - rk.y, nextX - rk.x);
      rk.x = nextX;
      rk.y = nextY;

      rk.smokeAcc += dt;
      if (rk.smokeAcc >= 0.018) {
        rk.smokeAcc = 0;
        smokePuffs.push({
          x: rk.x - Math.cos(rk.angle) * 14 + (Math.random() - 0.5) * 5,
          y: rk.y - Math.sin(rk.angle) * 14 + (Math.random() - 0.5) * 5,
          vx: (Math.random() - 0.5) * 12,
          vy: -6 - Math.random() * 10,
          r: 8 + Math.random() * 5,
          age: 0,
          duration: 0.55
        });
      }

      if (t >= 1) {
        // Roket menghantam meteor -> Ledakan "BOOM!" + serpihan batu + "+150" + 150ms shake + vibrate(35)!
        spawnMeteorExplosion(tm.x, tm.y, false);
        const offsetSide = tm.x > canvasW * 0.68 ? -54 : 54;
        addFloatingText(tm.x + offsetSide, tm.y - 12, `+${rk.gainedScore}`, false);
        triggerScreenShake(0.15, 6.5);
        triggerHaptic(35);
        triumphTimer = 0.95; // Ekspresi TRIUMPH / EXCITED!

        sfxBoom();
        sfxCombo(rk.comboAtShot || meteorCombo);

        const mIdx = meteors.indexOf(tm);
        if (mIdx !== -1) meteors.splice(mIdx, 1);
        rockets.splice(i, 1);
      }
    }

    // Update partikel bara api, asap, serpihan batu, ledakan, dan skor pop-up
    for (let i = embers.length - 1; i >= 0; i--) {
      const em = embers[i];
      em.age += dt;
      em.x += em.vx * dt;
      em.y += em.vy * dt;
      if (em.age >= em.duration) embers.splice(i, 1);
    }

    for (let i = smokePuffs.length - 1; i >= 0; i--) {
      const sp = smokePuffs[i];
      sp.age += dt;
      sp.x += (sp.vx || 0) * dt;
      sp.y += (sp.vy || -8) * dt;
      if (sp.age >= sp.duration) smokePuffs.splice(i, 1);
    }

    for (let i = rockShards.length - 1; i >= 0; i--) {
      const sh = rockShards[i];
      sh.age += dt;
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.vy += 280 * dt;
      sh.rot += sh.rotSpd * dt;
      if (sh.age >= sh.duration) rockShards.splice(i, 1);
    }

    for (let i = explosions.length - 1; i >= 0; i--) {
      const ex = explosions[i];
      ex.age += dt;
      ex.sparks.forEach((sp) => {
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
      });
      if (ex.age >= ex.duration) explosions.splice(i, 1);
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      floatingTexts[i].age += dt;
      if (floatingTexts[i].age >= floatingTexts[i].duration) floatingTexts.splice(i, 1);
    }

    // Render seluruh scene HD ke Canvas
    if (meteorCtx) {
      meteorCtx.save();
      if (screenShakeTimer > 0) {
        const damp = Math.min(1, screenShakeTimer / 0.15);
        const sx = (Math.random() - 0.5) * 2 * screenShakeMag * damp;
        const sy = (Math.random() - 0.5) * 2 * screenShakeMag * damp;
        meteorCtx.translate(sx, sy);
      }

      const exprState = resolveMascotExpression(dangerPanic, lowestRatio);

      drawDaytimeField(meteorCtx, canvasW, canvasH, nowSec);
      drawMascotWithBazooka(meteorCtx, nowSec, exprState);
      drawEmberParticles(meteorCtx);

      meteors.forEach((m) => {
        const isTgt = Boolean(currentTarget && m.id === currentTarget.id);
        drawMeteorObject(meteorCtx, m, isTgt, nowSec);
      });

      drawVolumetricSmokeAndRockets(meteorCtx);
      drawExplosionsShardsAndPopups(meteorCtx);

      meteorCtx.restore();
    }

    meteorRafId = requestAnimationFrame(meteorFrameLoop);
  }

  function startMeteorGame() {
    stopMeteorLoopOnly();

    document.getElementById('meteor-setup').classList.add('hidden');
    document.getElementById('meteor-active').classList.remove('hidden');

    meteorCanvas = document.getElementById('meteor-canvas');
    resizeMeteorCanvas();

    // Pastikan font Google (Fredoka) tajam setelah termuat
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (meteorRunning) resizeMeteorCanvas();
      }).catch(() => {});
    }

    meteorScore = 0;
    meteorCombo = 1;
    meteorMaxCombo = 1;
    meteorLives = 3;
    meteorWrongCount = 0;
    meteorTimeLeft = 60.0;
    meteors = [];
    embers = [];
    rockets = [];
    smokePuffs = [];
    explosions = [];
    rockShards = [];
    floatingTexts = [];
    meteorLastTs = 0;
    meteorSpawnAcc = 0;
    waveIdleTimer = 1.4; // Mulai dengan ekspresi IDLE / POLOS ceria!
    rageTimer = 0;
    triumphTimer = 0;
    screenShakeTimer = 0;
    bazookaRecoil = 0;
    mascotAimAngle = -1.95;
    meteorRunning = true;

    if (global.GameSFX) {
      global.GameSFX.syncButtons();
      global.GameSFX.startFieldAmbient();
    }
    syncMeteorOverlayHUD();
    spawnMeteor();
    meteorRafId = requestAnimationFrame(meteorFrameLoop);
  }

  function stopMeteorLoopOnly() {
    meteorRunning = false;
    if (global.GameSFX) {
      global.GameSFX.stopFieldAmbient();
    }
    if (meteorRafId) {
      cancelAnimationFrame(meteorRafId);
      meteorRafId = null;
    }
    meteors = [];
    embers = [];
    rockets = [];
    smokePuffs = [];
    explosions = [];
    rockShards = [];
    floatingTexts = [];
  }

  function endMeteorGame() {
    const finalScore = meteorScore;
    const finalCombo = meteorMaxCombo;
    stopMeteorLoopOnly();

    document.getElementById('meteor-active').classList.add('hidden');
    document.getElementById('meteor-setup').classList.remove('hidden');

    const recordInfo = global.HudStorage.saveArenaRecord('meteor', finalScore, { maxCombo: finalCombo });
    renderArenaRecordBadges();
    showGameMentorPopup('meteor', finalScore, finalCombo, recordInfo);
  }

  // =========================================================================
  // MINI-GAME 2: DUEL SINONIM & ANALOGI KBBI (30 DETIK)
  // =========================================================================
  let sinonimRunning = false;
  let sinonimDeck = [];
  let sinonimIdx = 0;
  let sinonimScore = 0;
  let sinonimCombo = 1;
  let sinonimMaxCombo = 1;
  let sinonimTimeLeft = 30.0;
  let sinonimTimerId = null;
  let sinonimLocked = false;

  function renderSinonimCard() {
    if (!sinonimRunning) return;
    if (sinonimIdx >= sinonimDeck.length) {
      sinonimDeck = shuffleArray(VERBAL_BANK);
      sinonimIdx = 0;
    }
    const item = sinonimDeck[sinonimIdx];
    const typeEl = document.getElementById('sinonim-type-pill');
    const qEl = document.getElementById('sinonim-prompt');
    const optsEl = document.getElementById('sinonim-options');

    if (typeEl) typeEl.textContent = item.type;
    if (qEl) qEl.textContent = item.q;

    const shuffledOpts = shuffleArray(item.opts);
    if (optsEl) {
      optsEl.innerHTML = shuffledOpts
        .map(
          (opt) => `
          <button type="button" class="sinonim-opt-btn" data-opt="${escapeHtml(opt)}">${escapeHtml(opt)}</button>`
        )
        .join('');
    }
    sinonimLocked = false;
  }

  function renderSinonimHUD() {
    const timerEl = document.getElementById('sinonim-timer');
    const barEl = document.getElementById('sinonim-time-bar');
    const scoreEl = document.getElementById('sinonim-score');
    const comboEl = document.getElementById('sinonim-combo');

    if (timerEl) timerEl.textContent = `${sinonimTimeLeft.toFixed(1)}s`;
    if (barEl) barEl.style.width = `${Math.max(0, (sinonimTimeLeft / 30) * 100).toFixed(1)}%`;
    if (scoreEl) scoreEl.textContent = formatScoreId(sinonimScore);
    if (comboEl) {
      comboEl.textContent = `x${sinonimCombo}`;
      comboEl.classList.toggle('hot', sinonimCombo >= 3);
    }
  }

  function handleSinonimPick(btnEl) {
    if (!sinonimRunning || sinonimLocked || !btnEl) return;
    sinonimLocked = true;

    const item = sinonimDeck[sinonimIdx];
    const picked = btnEl.dataset.opt;
    const isCorrect = picked === item.ans;

    if (isCorrect) {
      btnEl.classList.add('correct');
      const bonus = 15 + Math.min(4, sinonimCombo - 1) * 5;
      sinonimScore += bonus;
      sinonimCombo += 1;
      if (sinonimCombo > sinonimMaxCombo) sinonimMaxCombo = sinonimCombo;
      sfxCombo(sinonimCombo);
      renderSinonimHUD();
      setTimeout(() => {
        sinonimIdx += 1;
        renderSinonimCard();
      }, 190);
    } else {
      btnEl.classList.add('wrong');
      document.querySelectorAll('#sinonim-options .sinonim-opt-btn').forEach((b) => {
        if (b.dataset.opt === item.ans) b.classList.add('correct');
      });
      sinonimCombo = 1;
      sfxCrash();
      triggerHaptic(40);
      renderSinonimHUD();
      setTimeout(() => {
        sinonimIdx += 1;
        renderSinonimCard();
      }, 520);
    }
  }

  function startSinonimGame() {
    stopSinonimTimerOnly();
    sinonimDeck = shuffleArray(VERBAL_BANK);
    sinonimIdx = 0;
    sinonimScore = 0;
    sinonimCombo = 1;
    sinonimMaxCombo = 1;
    sinonimTimeLeft = 30.0;
    sinonimRunning = true;

    document.getElementById('sinonim-setup').classList.add('hidden');
    document.getElementById('sinonim-active').classList.remove('hidden');

    if (global.GameSFX) global.GameSFX.syncButtons();
    renderSinonimHUD();
    renderSinonimCard();

    const startedAt = performance.now();
    sinonimTimerId = setInterval(() => {
      const elapsed = (performance.now() - startedAt) / 1000;
      sinonimTimeLeft = Math.max(0, 30.0 - elapsed);
      renderSinonimHUD();
      if (sinonimTimeLeft <= 0) {
        endSinonimGame();
      }
    }, 100);
  }

  function stopSinonimTimerOnly() {
    sinonimRunning = false;
    if (sinonimTimerId) {
      clearInterval(sinonimTimerId);
      sinonimTimerId = null;
    }
  }

  function endSinonimGame() {
    const finalScore = sinonimScore;
    const finalCombo = sinonimMaxCombo;
    stopSinonimTimerOnly();

    document.getElementById('sinonim-active').classList.add('hidden');
    document.getElementById('sinonim-setup').classList.remove('hidden');

    const recordInfo = global.HudStorage.saveArenaRecord('sinonim', finalScore, { maxCombo: finalCombo });
    renderArenaRecordBadges();
    showGameMentorPopup('sinonim', finalScore, finalCombo, recordInfo);
  }

  function stopAllGames() {
    if (meteorRunning) {
      stopMeteorLoopOnly();
      const mAct = document.getElementById('meteor-active');
      const mSet = document.getElementById('meteor-setup');
      if (mAct) mAct.classList.add('hidden');
      if (mSet) mSet.classList.remove('hidden');
    }
    if (sinonimRunning) {
      stopSinonimTimerOnly();
      const sAct = document.getElementById('sinonim-active');
      const sSet = document.getElementById('sinonim-setup');
      if (sAct) sAct.classList.add('hidden');
      if (sSet) sSet.classList.remove('hidden');
    }
  }

  function init(switchViewFn) {
    renderArenaRecordBadges();
    if (global.GameSFX) global.GameSFX.syncButtons();

    window.addEventListener('resize', () => {
      if (meteorRunning) resizeMeteorCanvas();
    });

    const stageBox = document.getElementById('meteor-stage-box');
    if (stageBox && typeof global.ResizeObserver === 'function') {
      stageResizeObs = new global.ResizeObserver(() => {
        if (meteorRunning) resizeMeteorCanvas();
      });
      stageResizeObs.observe(stageBox);
    }

    // Math Meteor bindings
    const btnStartMeteor = document.getElementById('btn-start-meteor');
    const btnStopMeteor = document.getElementById('btn-stop-meteor');
    const meteorChoices = document.getElementById('meteor-choices');

    if (btnStartMeteor) btnStartMeteor.addEventListener('click', startMeteorGame);
    if (btnStopMeteor) btnStopMeteor.addEventListener('click', endMeteorGame);
    if (meteorChoices) {
      meteorChoices.addEventListener('click', (e) => {
        const btn = e.target.closest('.meteor-ans-btn');
        if (!btn || btn.disabled) return;
        fireMeteorAnswer(btn.dataset.ans, btn);
      });
    }

    // Pintasan keyboard 1-4 saat bermain Math Meteor di Laptop
    document.addEventListener('keydown', (e) => {
      if (!meteorRunning) return;
      if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const btns = document.querySelectorAll('#meteor-choices .meteor-ans-btn');
        if (btns[idx] && !btns[idx].disabled) {
          fireMeteorAnswer(btns[idx].dataset.ans, btns[idx]);
        }
      }
    });

    // Duel Sinonim bindings
    const btnStartSinonim = document.getElementById('btn-start-sinonim');
    const btnStopSinonim = document.getElementById('btn-stop-sinonim');
    const sinonimOpts = document.getElementById('sinonim-options');

    if (btnStartSinonim) btnStartSinonim.addEventListener('click', startSinonimGame);
    if (btnStopSinonim) btnStopSinonim.addEventListener('click', endSinonimGame);
    if (sinonimOpts) {
      sinonimOpts.addEventListener('click', (e) => {
        const btn = e.target.closest('.sinonim-opt-btn');
        if (btn) handleSinonimPick(btn);
      });
    }

    // Tombol Pill SFX: ON / OFF terhubung langsung ke modul GameSFX
    document.querySelectorAll('.js-game-sfx-toggle').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (global.GameSFX) {
          global.GameSFX.toggle();
        }
      });
    });

    // AI Mentor Reaction Popup controls
    const popupModal = document.getElementById('game-mentor-modal');
    const btnClosePopup = document.getElementById('btn-gm-close');
    const btnReplayGame = document.getElementById('btn-gm-replay');
    const btnBackArena = document.getElementById('btn-gm-arena');
    const btnSpeakPopup = document.getElementById('btn-gm-speak');

    const closePopup = () => {
      if (global.HudGoSpeak) global.HudGoSpeak.stop();
      if (popupModal) popupModal.classList.add('hidden');
    };

    if (btnClosePopup) btnClosePopup.addEventListener('click', closePopup);
    if (btnReplayGame) {
      btnReplayGame.addEventListener('click', () => {
        const g = lastPopupReaction ? lastPopupReaction.gameKey : '';
        closePopup();
        if (g === 'meteor') startMeteorGame();
        else if (g === 'sinonim') startSinonimGame();
      });
    }
    if (btnBackArena) {
      btnBackArena.addEventListener('click', () => {
        closePopup();
        if (typeof switchViewFn === 'function') switchViewFn('arena');
      });
    }
    if (btnSpeakPopup) {
      btnSpeakPopup.addEventListener('click', () => {
        const avatarBox = document.getElementById('gm-popup-avatar');
        speakPopupReaction((st) => {
          if (avatarBox && global.setAvatarState) {
            global.setAvatarState(st);
            const mainStage = document.getElementById('mentor-avatar-stage');
            if (mainStage) {
              avatarBox.innerHTML = mainStage.innerHTML
                .replace(/id="([a-zA-Z0-9_]+)"/g, 'id="gm_$1"')
                .replace(/url\(#([a-zA-Z0-9_]+)\)/g, 'url(#gm_$1)');
            }
          }
        });
      });
    }
  }

  global.HudArenaGames = {
    init,
    stopAllGames,
    renderArenaRecordBadges
  };
})(window);
