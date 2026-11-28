/* ==========================================================================
   js/belajar_drill.js — Mode Belajar Terstruktur (Materi -> Latsol Bab)
   & Mode Drilling 10 Soal Tanpa Timer + Kartu Rapor Drilling
   ========================================================================== */

(function (global) {
  'use strict';

  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  let onDashboardSync = null;
  let switchViewFn = null;

  // Konteks global untuk disuntikkan otomatis ke Floating AI Bubble
  global.HudStudyContext = {
    active: false,
    type: '',
    sourceLabel: '',
    badgeLabel: '',
    subtes: '',
    bab: '',
    chapterId: '',
    questionId: '',
    wacana: '',
    pertanyaan: '',
    opsiText: '',
    tipText: '',
    summaryText: '',
    exampleText: '',
    chapterRumus: '',
    contentText: '',
    solutionText: '',
    answered: false,
    userAnswerInfo: ''
  };

  function setStudyContext(patch) {
    global.HudStudyContext = Object.assign({
      active: false,
      type: '',
      sourceLabel: '',
      badgeLabel: '',
      subtes: '',
      bab: '',
      chapterId: '',
      questionId: '',
      wacana: '',
      pertanyaan: '',
      opsiText: '',
      tipText: '',
      summaryText: '',
      exampleText: '',
      chapterRumus: '',
      contentText: '',
      solutionText: '',
      answered: false,
      userAnswerInfo: ''
    }, patch || {});

    if (global.HudAiBubble && typeof global.HudAiBubble.notifyContextUpdated === 'function') {
      global.HudAiBubble.notifyContextUpdated();
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatParagraphsHtml(text) {
    if (!text) return '';
    return String(text)
      .split(/\n{2,}/)
      .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`)
      .join('');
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

  // Ambil n soal dengan memprioritaskan soal yang BELUM pernah dijawab benar (unmastered)
  function pickPrioritizedQuestions(pool, count) {
    if (!Array.isArray(pool) || pool.length === 0) return [];
    const masteredSet = global.HudStorage.getMasteredSet();
    const unmastered = shuffle(pool.filter((q) => !masteredSet.has(q.id)));
    const mastered = shuffle(pool.filter((q) => masteredSet.has(q.id)));
    return unmastered.concat(mastered).slice(0, Math.min(count, pool.length));
  }

  function findChapterMeta(subtes, babName) {
    if (!global.SoalMaster) return null;
    const chapters = global.SoalMaster.getChapters(subtes);
    return chapters.find((c) => c.bab === babName) || null;
  }

  // =========================================================================
  // 1. MODE BELAJAR TERSTRUKTUR (STEP 1: PILIH BAB -> STEP 2: MATERI -> STEP 3: LATSOL)
  // =========================================================================
  let belajarSubFilter = 'ALL';
  let activeSubtes = 'PU';
  let activeChapter = null;
  let latsolQuestions = [];
  let latsolIdx = 0;
  let latsolAnswered = false;
  let latsolResults = [];
  let latsolStartTs = 0;
  let latsolLogged = false;

  function getBeginnerOrder() {
    return (global.SoalMaster && Array.isArray(global.SoalMaster.LEARNING_ORDER))
      ? global.SoalMaster.LEARNING_ORDER
      : ['PU', 'PBM', 'PPU', 'PK', 'LBI', 'LBE', 'PM'];
  }

  function showBelajarStep(stepId) {
    ['belajar-step-list', 'belajar-step-materi', 'belajar-step-latsol', 'belajar-step-done'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', id !== stepId);
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderBelajarSummaryAndPills() {
    const masteredSet = global.HudStorage.getMasteredSet();
    const sp = global.HudStorage.getStudyProgress();
    const totalAll = global.SoalMaster ? global.SoalMaster.ALL.length : 1000;

    let totalChapters = 0;
    const order = getBeginnerOrder();
    order.forEach((c) => {
      totalChapters += global.SoalMaster ? global.SoalMaster.getChapters(c).length : 0;
    });

    const readCount = (sp.readChapters || []).length;
    const sumEl = document.getElementById('belajar-global-summary');
    if (sumEl) {
      sumEl.textContent = `Urutan Pemula Tahap 1–3 • ${readCount}/${totalChapters} Materi Dipelajari • ${masteredSet.size}/${totalAll} Soal Dikuasai`;
    }

    // Update Home / Arena badges too
    const arenaBelajarBadge = document.getElementById('arena-belajar-badge');
    if (arenaBelajarBadge) {
      arenaBelajarBadge.textContent = `${masteredSet.size} / ${totalAll} Dikuasai`;
    }
    const homeMasteryBadge = document.getElementById('home-bank-mastery-badge');
    if (homeMasteryBadge) {
      homeMasteryBadge.textContent = `${masteredSet.size} / ${totalAll} Soal`;
    }

    const pillsWrap = document.getElementById('belajar-subtes-pills');
    if (!pillsWrap) return;

    const pillItems = [{ code: 'ALL', label: 'Urutan Pemula (Tahap 1–3)' }].concat(
      order.map((code) => ({ code, label: code }))
    );

    pillsWrap.innerHTML = pillItems
      .map((item) => `
        <button type="button" class="pill ${belajarSubFilter === item.code ? 'active' : ''}" data-sub="${item.code}">
          ${escapeHtml(item.label)}
        </button>
      `)
      .join('');
  }

  function renderBelajarChapterList() {
    renderBelajarSummaryAndPills();
    const listWrap = document.getElementById('belajar-chapters-grid');
    if (!listWrap || !global.SoalMaster) return;

    const SUBTESTS = (global.HudData && global.HudData.SUBTESTS) || {};
    const order = getBeginnerOrder();
    const targetCodes = belajarSubFilter === 'ALL' ? order : [belajarSubFilter];
    const masteredSet = global.HudStorage.getMasteredSet();
    const readSet = new Set((global.HudStorage.getStudyProgress().readChapters) || []);

    const cardsHtml = [];
    targetCodes.forEach((code) => {
      const subMeta = SUBTESTS[code] || { code, name: code, color: '#DC2626', bg: '#FEE2E2' };
      const chapters = global.SoalMaster.getChapters(code);
      chapters.forEach((ch, idx) => {
        const qs = global.SoalMaster.getByBab(code, ch.bab);
        const totalQ = qs.length;
        const masteredQ = qs.filter((q) => masteredSet.has(q.id)).length;
        const pct = totalQ > 0 ? Math.round((masteredQ / totalQ) * 100) : 0;
        const isRead = readSet.has(ch.id);

        let statusText = 'Belum Mulai';
        let statusClass = 'st-idle';
        if (masteredQ >= totalQ && totalQ > 0) {
          statusText = 'Tuntas';
          statusClass = 'st-done';
        } else if (masteredQ > 0) {
          statusText = `${masteredQ}/${totalQ} Dikuasai`;
          statusClass = 'st-prog';
        } else if (isRead) {
          statusText = 'Materi Dibaca';
          statusClass = 'st-read';
        }

        const tahapBadge = ch.tahap
          ? `<span class="chapter-count-pill font-num" style="background:#FFF7ED;color:#C2410C;border:1px solid #FED7AA;">${escapeHtml(ch.tahap)}</span>`
          : '';
        const stageHint = ch.tahapDesc ? `[${ch.tahapDesc}] ` : '';
        const ic = global.HudIcons || {};
        const subEmblem = subMeta.iconSvg
          ? `<span class="subtest-emblem ${subMeta.crimson ? 'crimson-tint' : ''}" style="width:36px;height:36px;border-radius:12px;">${subMeta.iconSvg}</span>`
          : '';

        cardsHtml.push(`
          <div class="bento-card chapter-bento-card">
            <div class="chapter-card-top">
              <div class="tag-row" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                ${subEmblem}
                ${tahapBadge}
                <span class="subtes-icon-box chapter-sub-pill" style="background:${subMeta.bg};color:${subMeta.color};">${escapeHtml(code)}</span>
                <span class="chapter-count-pill font-num">${totalQ} Soal</span>
              </div>
              <span class="chapter-status-pill ${statusClass} font-num">${escapeHtml(statusText)}</span>
            </div>
            <h3 class="chapter-card-title">${escapeHtml(ch.bab)}</h3>
            <p class="chapter-card-desc">${escapeHtml(stageHint + ch.ringkasan)}</p>
            <div class="progress-track" style="height:7px;margin:10px 0 12px;">
              <div class="progress-fill-grad" style="width:${pct}%"></div>
            </div>
            <div class="chapter-card-actions">
              <button type="button" class="btn-primary-grad btn-sm js-open-materi" data-sub="${escapeHtml(code)}" data-chid="${escapeHtml(ch.id)}">${ic.book || ''} Pelajari Materi &rarr;</button>
              <button type="button" class="btn-secondary btn-sm js-direct-latsol" data-sub="${escapeHtml(code)}" data-chid="${escapeHtml(ch.id)}">${ic.edit || ''} Latsol (${Math.min(10, totalQ)})</button>
            </div>
          </div>
        `);
      });
    });

    listWrap.innerHTML = cardsHtml.join('');
    setStudyContext({
      active: true,
      type: 'materi',
      subtes: belajarSubFilter === 'ALL' ? 'SNBT' : belajarSubFilter,
      bab: 'Kurikulum Belajar Terstruktur Pemula',
      badgeLabel: `Kurikulum (${belajarSubFilter === 'ALL' ? 'Tahap 1–3 • 30 Materi' : belajarSubFilter})`,
      summaryText: 'Urutan belajar pemula dimulai dari Tahap 1 (Pondasi Logika & Bahasa: PU, PBM, PPU), lanjut Tahap 2 (Pondasi Hitungan: PK), lalu Tahap 3 (Aplikasi & Bacaan Kompleks: LBI, LBE, PM).',
      contentText: 'Pengguna sedang memilih materi di Mode Belajar Terstruktur SNBT GO 2027 PRO.'
    });
  }

  function openMateriChapter(subCode, chapterId) {
    if (!global.SoalMaster) return;
    const chapters = global.SoalMaster.getChapters(subCode);
    const ch = chapters.find((c) => c.id === chapterId);
    if (!ch) return;

    activeSubtes = subCode;
    activeChapter = ch;
    global.HudStorage.markChapterRead(ch.id);

    const SUBTESTS = (global.HudData && global.HudData.SUBTESTS) || {};
    const subMeta = SUBTESTS[subCode] || { code: subCode, name: subCode };
    const babQuestions = global.SoalMaster.getByBab(subCode, ch.bab);
    const masteredSet = global.HudStorage.getMasteredSet();
    const masteredInBab = babQuestions.filter((q) => masteredSet.has(q.id)).length;

    const badgePrefix = ch.tahap ? `${ch.tahap} • ` : '';
    document.getElementById('materi-subtes-badge').textContent = `${badgePrefix}${subMeta.code} — ${subMeta.name}`;
    document.getElementById('materi-progress-badge').textContent = `${masteredInBab}/${babQuestions.length} Soal Dikuasai`;
    document.getElementById('materi-bab-title').textContent = ch.bab;
    document.getElementById('materi-bab-ringkasan').textContent = ch.tahapDesc
      ? `${ch.tahapDesc} — ${ch.ringkasan}`
      : ch.ringkasan;

    const konsepEl = document.getElementById('materi-konsep-list');
    konsepEl.innerHTML = (ch.konsep || [])
      .map((pt, i) => `
        <li class="konsep-item">
          <span class="konsep-num font-num">${i + 1}</span>
          <span>${escapeHtml(pt)}</span>
        </li>
      `)
      .join('');

    document.getElementById('materi-rumus-sakti').innerHTML = escapeHtml(ch.rumusSakti || '').replace(/\n/g, '<br>');
    document.getElementById('materi-contoh-soal').innerHTML = escapeHtml((ch.contoh && ch.contoh.soal) || '').replace(/\n/g, '<br>');
    document.getElementById('materi-contoh-langkah').innerHTML = escapeHtml((ch.contoh && ch.contoh.langkah) || '').replace(/\n/g, '<br>');

    const btnStart10 = document.getElementById('btn-materi-start-latsol');
    if (btnStart10) {
      btnStart10.textContent = `Mulai Latsol Bab Ini (10 Soal) →`;
    }
    const btnStartAll = document.getElementById('btn-materi-start-all');
    if (btnStartAll) {
      btnStartAll.textContent = `Latih Semua (${babQuestions.length} Soal)`;
    }

    setStudyContext({
      active: true,
      type: 'materi',
      sourceLabel: 'Mode Belajar Materi',
      badgeLabel: `${subCode} • ${ch.bab}`,
      subtes: subCode,
      bab: ch.bab,
      chapterId: ch.id,
      summaryText: (ch.konsep || []).join(' '),
      tipText: ch.rumusSakti || '',
      exampleText: ch.contoh ? `Soal: ${ch.contoh.soal}\nLangkah: ${ch.contoh.langkah}` : '',
      contentText: `Ringkasan: ${ch.ringkasan}\nKonsep Inti:\n- ${(ch.konsep || []).join('\n- ')}\n\nRumus Sakti & Trik Cepat:\n${ch.rumusSakti}\n\nContoh Soal:\n${ch.contoh ? ch.contoh.soal : ''}\nPembahasan Contoh:\n${ch.contoh ? ch.contoh.langkah : ''}`
    });

    showBelajarStep('belajar-step-materi');
  }

  function startChapterLatsol(subCode, chapterId, requestedCount) {
    if (!global.SoalMaster) return;
    const chapters = global.SoalMaster.getChapters(subCode);
    const ch = chapters.find((c) => c.id === chapterId) || activeChapter;
    if (!ch) return;

    activeSubtes = subCode;
    activeChapter = ch;

    const pool = global.SoalMaster.getByBab(subCode, ch.bab);
    const count = requestedCount || 10;
    latsolQuestions = pickPrioritizedQuestions(pool, count);
    latsolIdx = 0;
    latsolResults = [];
    latsolLogged = false;
    latsolStartTs = Date.now();

    showBelajarStep('belajar-step-latsol');
    renderLatsolQuestion();
  }

  function updateQuestionStudyContext(q, sourceLabel, answered, chosenIdx) {
    const chMeta = findChapterMeta(q.subtes, q.bab);
    const opsiLines = (q.opsi || []).map((o, idx) => `${LETTERS[idx]}. ${o}`).join('\n');
    const userInfo = answered && chosenIdx !== null && chosenIdx !== undefined
      ? `Memilih ${LETTERS[chosenIdx]} (${chosenIdx === q.jawaban ? 'BENAR' : 'SALAH, Kunci: ' + LETTERS[q.jawaban]})`
      : '';

    setStudyContext({
      active: true,
      type: 'soal',
      sourceLabel,
      badgeLabel: `${q.id} • ${q.bab}`,
      subtes: q.subtes,
      bab: q.bab,
      questionId: q.id,
      wacana: q.wacana || '',
      pertanyaan: q.pertanyaan,
      opsiText: opsiLines,
      tipText: q.tips || q.firstStepTip || '',
      chapterRumus: chMeta ? chMeta.rumusSakti : '',
      solutionText: `Kunci Jawaban: ${LETTERS[q.jawaban]} (${q.opsi[q.jawaban]}).\n${q.pembahasan}`,
      answered: Boolean(answered),
      userAnswerInfo: userInfo
    });
  }

  function renderLatsolQuestion() {
    const q = latsolQuestions[latsolIdx];
    if (!q) {
      finishChapterLatsol();
      return;
    }

    if (global.HudGoSpeak) global.HudGoSpeak.stop();
    latsolAnswered = false;

    document.getElementById('latsol-progress-tag').textContent = `SOAL ${latsolIdx + 1} / ${latsolQuestions.length}`;
    document.getElementById('latsol-bab-tag').textContent = `${q.subtes} • ${q.bab} (${q.id})`;

    const pct = ((latsolIdx) / Math.max(1, latsolQuestions.length)) * 100;
    document.getElementById('latsol-progress-bar').style.width = `${pct.toFixed(1)}%`;

    const wacanaBox = document.getElementById('latsol-wacana-box');
    const ic = global.HudIcons || {};
    if (q.wacana) {
      wacanaBox.innerHTML = `<div class="wacana-kicker">${ic.fileText || ''} TEKS BACAAN / WACANA</div>${formatParagraphsHtml(q.wacana)}`;
      wacanaBox.classList.remove('hidden');
    } else {
      wacanaBox.innerHTML = '';
      wacanaBox.classList.add('hidden');
    }

    document.getElementById('latsol-question-text').textContent = q.pertanyaan;

    const optWrap = document.getElementById('latsol-options');
    optWrap.innerHTML = '';
    q.opsi.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt-btn';
      btn.innerHTML = `<span class="opt-letter">${LETTERS[idx]}</span><span class="opt-text-body">${escapeHtml(optText)}</span>`;
      btn.addEventListener('click', () => handleLatsolInstantAnswer(idx));
      optWrap.appendChild(btn);
    });

    document.getElementById('latsol-instant-exp').classList.add('hidden');
    const nextBtn = document.getElementById('btn-latsol-next');
    nextBtn.disabled = true;
    nextBtn.textContent = latsolIdx === latsolQuestions.length - 1 ? 'Lihat Hasil Bab Ini →' : 'Soal Berikutnya →';

    updateQuestionStudyContext(q, 'Latsol Bab Terfokus', false, null);
  }

  function handleLatsolInstantAnswer(chosenIdx) {
    if (latsolAnswered) return;
    latsolAnswered = true;

    const q = latsolQuestions[latsolIdx];
    const isCorrect = chosenIdx === q.jawaban;
    const ic = global.HudIcons || {};

    const buttons = document.querySelectorAll('#latsol-options .quiz-opt-btn');
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      const med = btn.querySelector ? btn.querySelector('.opt-letter') : null;
      if (idx === q.jawaban) {
        btn.classList.add('opt-correct');
        if (med && ic.check) med.innerHTML = ic.check;
      } else if (idx === chosenIdx && !isCorrect) {
        btn.classList.add('opt-wrong');
        if (med && ic.cross) med.innerHTML = ic.cross;
      }
    });

    global.HudStorage.recordQuestionOutcome(q.id, q.subtes, q.bab, isCorrect);
    latsolResults.push({ question: q, chosen: chosenIdx, isCorrect });

    const expBox = document.getElementById('latsol-instant-exp');
    const verdictEl = document.getElementById('latsol-exp-verdict');
    verdictEl.className = `instant-verdict ${isCorrect ? 'is-correct' : 'is-wrong'}`;
    verdictEl.innerHTML = isCorrect
      ? `${ic.check || ''} Jawaban Tepat! (${LETTERS[q.jawaban]}. ${escapeHtml(q.opsi[q.jawaban])})`
      : `${ic.cross || ''} Kurang Tepat — Jawabanmu ${LETTERS[chosenIdx]}, Kunci: <strong>${LETTERS[q.jawaban]}. ${escapeHtml(q.opsi[q.jawaban])}</strong>`;

    document.getElementById('latsol-exp-body').innerHTML = escapeHtml(q.pembahasan).replace(/\n/g, '<br>');
    const errBtn = document.getElementById('btn-latsol-save-err');
    if (errBtn) {
      errBtn.disabled = false;
      errBtn.textContent = '+ Catat ke Error Log';
    }

    expBox.classList.remove('hidden');
    document.getElementById('btn-latsol-next').disabled = false;

    updateQuestionStudyContext(q, 'Latsol Bab Terfokus', true, chosenIdx);
  }

  function finishChapterLatsol() {
    if (global.HudGoSpeak) global.HudGoSpeak.stop();
    if (!latsolLogged && latsolResults.length > 0) {
      latsolLogged = true;
      const correctCount = latsolResults.filter((r) => r.isCorrect).length;
      const wrongCount = latsolResults.length - correctCount;
      const elapsedMins = Math.max(1, Math.round((Date.now() - latsolStartTs) / 60000));
      const SUBTESTS = (global.HudData && global.HudData.SUBTESTS) || {};
      const load = (SUBTESTS[activeSubtes] && SUBTESTS[activeSubtes].load) || 'heavy';

      global.HudStorage.logStudyMinutes(elapsedMins, load, false);
      global.HudStorage.logPracticeSession({
        subtes: activeSubtes,
        total: latsolResults.length,
        correct: correctCount,
        wrong: wrongCount,
        source: `Latsol Bab: ${activeChapter ? activeChapter.bab : activeSubtes}`
      });
      if (typeof onDashboardSync === 'function') onDashboardSync();
    }

    const total = latsolResults.length;
    const correct = latsolResults.filter((r) => r.isCorrect).length;
    const acc = total > 0 ? Math.round((correct / total) * 100) : 0;

    document.getElementById('latsol-done-score').textContent = `${correct} / ${total} (${acc}%)`;
    document.getElementById('latsol-done-sub').textContent = activeChapter
      ? `Bab: ${activeChapter.bab} (${activeSubtes}) telah tercatat ke progres harianmu.`
      : 'Sesi Latsol Bab selesai.';

    showBelajarStep('belajar-step-done');
  }

  // =========================================================================
  // 2. MODE DRILLING (10 SOAL SANTAI TANPA TIMER + KARTU RAPOR DRILLING)
  // =========================================================================
  let drillSubFilter = 'ALL';
  let drillQuestions = [];
  let drillIdx = 0;
  let drillSelected = null;
  let drillResults = [];
  let drillStartTs = 0;
  let drillLogged = false;
  let drillActiveReviewIdx = 0;
  let drillReportSpeech = '';
  let drillReportAvatar = 'SENANG';

  function showDrillingStep(stepId) {
    ['drilling-setup', 'drilling-active', 'drilling-report'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', id !== stepId);
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderDrillingSetup() {
    const grid = document.getElementById('drilling-subtes-grid');
    if (!grid || !global.SoalMaster) return;

    const SUBTESTS = (global.HudData && global.HudData.SUBTESTS) || {};
    const order = (global.HudData && global.HudData.SUBTEST_ORDER) || ['PU', 'PPU', 'PBM', 'PK', 'LBI', 'LBE', 'PM'];
    const masteredSet = global.HudStorage.getMasteredSet();

    const totalAll = global.SoalMaster.ALL.length;
    const unmasteredAll = totalAll - masteredSet.size;
    const mixMeta = document.getElementById('drilling-mix-meta');
    if (mixMeta) {
      mixMeta.textContent = `${unmasteredAll} dari ${totalAll} soal belum dikuasai • Prioritas otomatis`;
    }

    grid.innerHTML = order
      .map((code) => {
        const sub = SUBTESTS[code] || { code, name: code, color: '#DC2626', bg: '#FEE2E2', crimson: false, iconSvg: '' };
        const qs = global.SoalMaster.getBySubtes(code);
        const mCount = qs.filter((q) => masteredSet.has(q.id)).length;
        return `
          <button type="button" class="drilling-sub-card js-start-drilling" data-sub="${escapeHtml(code)}">
            <div class="drilling-sub-top">
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="subtest-emblem ${sub.crimson ? 'crimson-tint' : ''}" style="width:40px;height:40px;border-radius:14px;">${sub.iconSvg || escapeHtml(sub.code)}</span>
                <span class="subtes-icon-box" style="background:${sub.bg};color:${sub.color};">${escapeHtml(sub.code)}</span>
              </div>
              <span class="chapter-count-pill font-num">${mCount}/${qs.length} Dikuasai</span>
            </div>
            <div class="drilling-sub-name">${escapeHtml(sub.name)}</div>
            <div class="muted" style="font-size:0.78rem;">Drilling 10 Soal • Tanpa Timer</div>
          </button>
        `;
      })
      .join('');

    setStudyContext({
      active: true,
      type: 'materi',
      subtes: 'SNBT',
      bab: 'Mode Drilling 10 Soal Tanpa Timer',
      badgeLabel: 'Mode Drilling Santai',
      summaryText: 'Mode Drilling mengambil tepat 10 soal tanpa countdown agar fokus melatih akurasi dan pemahaman konsep.',
      contentText: 'Pengguna berada di halaman pemilihan subtes Mode Drilling 10 Soal Tanpa Waktu.'
    });
  }

  function startDrillingSession(subCode) {
    if (!global.SoalMaster) return;
    drillSubFilter = subCode || 'ALL';
    const pool = drillSubFilter === 'ALL'
      ? global.SoalMaster.ALL
      : global.SoalMaster.getBySubtes(drillSubFilter);

    drillQuestions = pickPrioritizedQuestions(pool, 10);
    drillIdx = 0;
    drillSelected = null;
    drillResults = [];
    drillLogged = false;
    drillStartTs = Date.now();

    showDrillingStep('drilling-active');
    renderDrillingQuestion();
  }

  function renderDrillingQuestion() {
    const q = drillQuestions[drillIdx];
    if (!q) {
      finishDrillingSession();
      return;
    }

    if (global.HudGoSpeak) global.HudGoSpeak.stop();
    drillSelected = null;

    document.getElementById('drilling-q-progress').textContent = `SOAL ${drillIdx + 1} / ${drillQuestions.length}`;
    document.getElementById('drilling-q-subtes').textContent = `${q.subtes} • ${q.bab} (${q.id})`;

    const pct = ((drillIdx + 1) / Math.max(1, drillQuestions.length)) * 100;
    document.getElementById('drilling-progress-bar').style.width = `${pct.toFixed(1)}%`;

    const wacanaBox = document.getElementById('drilling-wacana-box');
    const ic = global.HudIcons || {};
    if (q.wacana) {
      wacanaBox.innerHTML = `<div class="wacana-kicker">${ic.fileText || ''} TEKS BACAAN / WACANA</div>${formatParagraphsHtml(q.wacana)}`;
      wacanaBox.classList.remove('hidden');
    } else {
      wacanaBox.innerHTML = '';
      wacanaBox.classList.add('hidden');
    }

    document.getElementById('drilling-question-text').textContent = q.pertanyaan;
    document.getElementById('drilling-tip-text').textContent = q.tips || q.firstStepTip || 'Baca cermat informasi kunci pada soal.';
    document.getElementById('drilling-tip-box').classList.add('hidden');

    const optWrap = document.getElementById('drilling-options');
    optWrap.innerHTML = '';
    q.opsi.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt-btn';
      btn.innerHTML = `<span class="opt-letter">${LETTERS[idx]}</span><span class="opt-text-body">${escapeHtml(optText)}</span>`;
      btn.addEventListener('click', () => {
        drillSelected = idx;
        optWrap.querySelectorAll('.quiz-opt-btn').forEach((b) => b.classList.remove('selected'));
        btn.classList.add('selected');
        document.getElementById('btn-drilling-next').disabled = false;
      });
      optWrap.appendChild(btn);
    });

    const nextBtn = document.getElementById('btn-drilling-next');
    nextBtn.disabled = true;
    nextBtn.textContent = drillIdx === drillQuestions.length - 1
      ? 'Selesai & Buka Rapor Drilling →'
      : 'Simpan & Soal Berikutnya →';

    updateQuestionStudyContext(q, 'Mode Drilling 10 Soal Tanpa Timer', false, null);
  }

  function commitDrillingAnswer() {
    if (drillSelected === null) return;
    const q = drillQuestions[drillIdx];
    const isCorrect = drillSelected === q.jawaban;
    const newlyMastered = global.HudStorage.recordQuestionOutcome(q.id, q.subtes, q.bab, isCorrect);

    drillResults.push({
      index: drillIdx,
      question: q,
      chosen: drillSelected,
      isCorrect,
      newlyMastered
    });

    drillIdx += 1;
    if (drillIdx >= drillQuestions.length) {
      finishDrillingSession();
    } else {
      renderDrillingQuestion();
    }
  }

  function buildDrillingMascotReaction(correct, total) {
    const acc = total > 0 ? Math.round((correct / total) * 100) : 0;
    const cfg = global.HudStorage.getAiConfig() || {};
    const mode = cfg.mode || 'selaw';
    const name = (global.HudStorage.getProfile() || {}).name || 'Pejuang';

    if (acc >= 80) {
      if (mode === 'lantam') {
        return { state: 'SENANG', emo: 'SELAW', text: `Nah gitu dong ${name}! Skor ${correct}/${total} (${acc}%), baru kelihatan serius ngejar kursi PTN. Pertahankan akurasi segini!` };
      }
      if (mode === 'keras') {
        return { state: 'SENANG', emo: 'TEGAS', text: `Kerja bagus, ${name}! Akurasi ${correct}/${total} (${acc}%). Evaluasi sisa soal yang meleset lalu lanjut paket berikutnya!` };
      }
      return { state: 'SENANG', emo: 'SELAW', text: `Mantap banget ${name}! Kamu sikat ${correct}/${total} soal (${acc}%) dengan tenang dan teliti. Yuk cek pembahasan yang salah biar makin sempurna!` };
    }
    if (acc >= 50) {
      if (mode === 'lantam') {
        return { state: 'MARAH', emo: 'MARAH_API', text: `Baru dapat ${correct}/${total} (${acc}%), ${name}! Jangan asal tebak dong—klik nomor soal merah di bawah, pelajari letak jebakannya sekarang!` };
      }
      if (mode === 'keras') {
        return { state: 'POLOS', emo: 'TEGAS', text: `Skor ${correct}/${total} (${acc}%). Fondasi mulai terbentuk, ${name}, tapi wajib bedah setiap nomor merah di bawah sebelum lanjut!` };
      }
      return { state: 'POLOS', emo: 'SELAW', text: `Lumayan banget ${name}, dapat ${correct}/${total} (${acc}%)! Nggak usah buru-buru, klik nomor yang salah di bawah buat kita pelajari bareng ya.` };
    }
    if (mode === 'lantam') {
      return { state: 'MARAH', emo: 'MARAH_API', text: `Aduh ${name}, masa ${correct}/${total} (${acc}%)?! Untung ini latihan tanpa timer, bukan hari-H UTBK! Wajib klik semua nomor merah di bawah sampai paham!` };
    }
    if (mode === 'keras') {
      return { state: 'MARAH', emo: 'TEGAS', text: `Akurasi ${correct}/${total} (${acc}%). Jangan patah semangat, ${name}—buka satu per satu pembahasan nomor salah di bawah atau pelajari ulang materinya!` };
    }
    return { state: 'CIUT', emo: 'CIUT_LOVE', text: `Gapapa banget ${name} baru dapat ${correct}/${total} (${acc}%), namanya juga lagi latihan konsep tanpa beban waktu! Yuk klik nomor merah di bawah, aku temenin bahas pelan-pelan.` };
  }

  function renderDrillingReviewDetail(targetIdx) {
    const r = drillResults[targetIdx];
    const detailWrap = document.getElementById('drilling-review-detail');
    if (!r || !detailWrap) return;

    drillActiveReviewIdx = targetIdx;
    document.querySelectorAll('.js-drill-num-pill').forEach((btn) => {
      btn.classList.toggle('active-focus', Number(btn.dataset.idx) === targetIdx);
    });

    const q = r.question;
    const ic = global.HudIcons || {};
    const wacanaHtml = q.wacana
      ? `<div class="wacana-passage-box" style="margin-bottom:10px;"><div class="wacana-kicker">${ic.fileText || ''} WACANA SOAL</div>${formatParagraphsHtml(q.wacana)}</div>`
      : '';

    const optsHtml = q.opsi
      .map((opt, oIdx) => {
        let cls = 'drill-rev-opt';
        let tag = '';
        if (oIdx === q.jawaban) {
          cls += ' is-key';
          tag = '<span class="rev-opt-tag ok">Kunci Benar</span>';
        } else if (oIdx === r.chosen && !r.isCorrect) {
          cls += ' is-user-wrong';
          tag = '<span class="rev-opt-tag bad">Pilihanmu</span>';
        }
        return `<div class="${cls}"><span><strong>${LETTERS[oIdx]}.</strong> ${escapeHtml(opt)}</span>${tag}</div>`;
      })
      .join('');

    detailWrap.innerHTML = `
      <div class="drill-detail-head">
        <div class="tag-row">
          <span class="tag-pill subtes">Soal #${targetIdx + 1} • ${escapeHtml(q.id)}</span>
          <span class="tag-pill">${escapeHtml(q.bab)}</span>
          <span class="tag-pill ${r.isCorrect ? '' : 'reason'}">${r.isCorrect ? 'BENAR' : 'SALAH'}</span>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="btn-chip" id="btn-drill-rev-speak">${ic.volume || ''} Dengarkan Pembahasan</button>
          <button type="button" class="btn-chip" id="btn-drill-rev-ask">${ic.chat || ''} Tanya AI Soal Ini</button>
          <button type="button" class="btn-chip" id="btn-drill-rev-err">+ Error Log</button>
        </div>
      </div>
      ${wacanaHtml}
      <div class="quiz-question" style="margin-bottom:10px;">${escapeHtml(q.pertanyaan)}</div>
      <div class="drill-rev-opts-wrap">${optsHtml}</div>
      <div class="error-sol-box" style="margin-top:12px;">
        <div class="sol-box-head"><strong>${ic.bulb || ''} Langkah Penyelesaian &amp; Trik Cepat:</strong></div>
        <div class="sol-box-text">${escapeHtml(q.pembahasan).replace(/\n/g, '<br>')}</div>
      </div>
    `;

    updateQuestionStudyContext(q, 'Review Rapor Drilling', true, r.chosen);

    const spkBtn = document.getElementById('btn-drill-rev-speak');
    if (spkBtn) {
      spkBtn.addEventListener('click', () => {
        if (global.HudGoSpeak) {
          global.HudGoSpeak.speak(q.pembahasan, {
            subtes: q.subtes,
            label: `Pembahasan Drilling #${targetIdx + 1} (${q.id})`,
            sourceKey: `drill_exp_${targetIdx}`
          });
        }
      });
    }

    const askBtn = document.getElementById('btn-drill-rev-ask');
    if (askBtn) {
      askBtn.addEventListener('click', () => {
        if (global.HudAiBubble) {
          global.HudAiBubble.openDrawer('Kenapa pilihanku salah dan gimana cara cepat menjawab soal ini?');
        }
      });
    }

    const errBtn = document.getElementById('btn-drill-rev-err');
    if (errBtn) {
      errBtn.addEventListener('click', () => {
        global.HudErrorLog.addEntry({
          subtes: q.subtes,
          reason: 'Salah Konsep',
          source: 'Mode Drilling 10 Soal',
          topic: `${q.bab} (${q.id})`,
          question: q.pertanyaan,
          solution: `Kunci ${LETTERS[q.jawaban]} (${q.opsi[q.jawaban]}). ${q.pembahasan}`
        });
        errBtn.textContent = 'Tercatat';
        errBtn.disabled = true;
        if (typeof global.showHudToast === 'function') global.showHudToast('Soal disimpan ke Error Log!');
      });
    }
  }

  function finishDrillingSession() {
    if (global.HudGoSpeak) global.HudGoSpeak.stop();
    if (drillResults.length === 0) {
      renderDrillingSetup();
      showDrillingStep('drilling-setup');
      return;
    }

    if (!drillLogged) {
      drillLogged = true;
      const elapsedMins = Math.max(1, Math.round((Date.now() - drillStartTs) / 60000));
      const SUBTESTS = (global.HudData && global.HudData.SUBTESTS) || {};
      const bySub = {};
      let heavyCount = 0;
      let lightCount = 0;

      drillResults.forEach((r) => {
        const c = r.question.subtes;
        if (!bySub[c]) bySub[c] = { total: 0, correct: 0, wrong: 0 };
        bySub[c].total += 1;
        if (r.isCorrect) bySub[c].correct += 1;
        else bySub[c].wrong += 1;

        if ((SUBTESTS[c] && SUBTESTS[c].load) === 'heavy') heavyCount += 1;
        else lightCount += 1;
      });

      global.HudStorage.logStudyMinutes(elapsedMins, heavyCount >= lightCount ? 'heavy' : 'light', false);
      Object.keys(bySub).forEach((c) => {
        global.HudStorage.logPracticeSession({
          subtes: c,
          total: bySub[c].total,
          correct: bySub[c].correct,
          wrong: bySub[c].wrong,
          source: 'Mode Drilling 10 Soal'
        });
      });

      if (typeof onDashboardSync === 'function') onDashboardSync();
    }

    const total = drillResults.length;
    const correct = drillResults.filter((r) => r.isCorrect).length;
    const newMastered = drillResults.filter((r) => r.newlyMastered).length;
    const acc = Math.round((correct / total) * 100);

    document.getElementById('drilling-rapor-score').textContent = `${correct}/${total} — ${acc}%`;
    document.getElementById('drilling-rapor-sub').textContent = `Subtes: ${drillSubFilter === 'ALL' ? 'Campuran 7 Subtes' : drillSubFilter} • +${newMastered} Soal Baru Dikuasai`;

    const reaction = buildDrillingMascotReaction(correct, total);
    drillReportSpeech = reaction.text;
    drillReportAvatar = reaction.state;

    const avatarEl = document.getElementById('drilling-rapor-avatar');
    if (avatarEl && global.HudAiMentor && global.HudAiMentor.renderAvatarSvg) {
      avatarEl.innerHTML = global.HudAiMentor.renderAvatarSvg(reaction.state, 'drl');
    }
    document.getElementById('drilling-rapor-reaction').textContent = reaction.text;

    const wrongIndices = drillResults.filter((r) => !r.isCorrect).map((r) => r.index);
    const wrongStrip = document.getElementById('drilling-wrong-numbers');
    const allStrip = document.getElementById('drilling-all-numbers');

    if (wrongIndices.length === 0) {
      wrongStrip.innerHTML = `<span class="perfect-drill-badge">Sempurna! Tidak ada soal yang salah pada sesi ini.</span>`;
    } else {
      wrongStrip.innerHTML = wrongIndices
        .map((idx) => `<button type="button" class="drill-num-pill is-wrong font-num js-drill-num-pill" data-idx="${idx}">Nomor #${idx + 1}</button>`)
        .join('');
    }

    allStrip.innerHTML = drillResults
      .map((r, idx) => `<button type="button" class="drill-num-pill ${r.isCorrect ? 'is-correct' : 'is-wrong'} font-num js-drill-num-pill" data-idx="${idx}">#${idx + 1}</button>`)
      .join('');

    showDrillingStep('drilling-report');
    const initialIdx = wrongIndices.length > 0 ? wrongIndices[0] : 0;
    renderDrillingReviewDetail(initialIdx);
    renderBelajarSummaryAndPills();
  }

  function init(refreshDashboardCb, switchViewCb) {
    onDashboardSync = refreshDashboardCb;
    switchViewFn = switchViewCb;

    // --- Event Listeners Mode Belajar ---
    const pillsWrap = document.getElementById('belajar-subtes-pills');
    if (pillsWrap) {
      pillsWrap.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-sub]');
        if (!btn) return;
        belajarSubFilter = btn.dataset.sub || 'ALL';
        renderBelajarChapterList();
      });
    }

    const chapGrid = document.getElementById('belajar-chapters-grid');
    if (chapGrid) {
      chapGrid.addEventListener('click', (e) => {
        const matBtn = e.target.closest('.js-open-materi');
        if (matBtn) {
          openMateriChapter(matBtn.dataset.sub, matBtn.dataset.chid);
          return;
        }
        const latBtn = e.target.closest('.js-direct-latsol');
        if (latBtn) {
          startChapterLatsol(latBtn.dataset.sub, latBtn.dataset.chid, 10);
        }
      });
    }

    const backToListBtns = ['btn-materi-back-list', 'btn-latsol-done-list'];
    backToListBtns.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('click', () => {
          if (global.HudGoSpeak) global.HudGoSpeak.stop();
          renderBelajarChapterList();
          showBelajarStep('belajar-step-list');
        });
      }
    });

    const speakMateriBtn = document.getElementById('btn-materi-speak');
    if (speakMateriBtn) {
      speakMateriBtn.addEventListener('click', () => {
        if (!activeChapter || !global.HudGoSpeak) return;
        const readStr = `${activeChapter.bab}. Konsep inti: ${(activeChapter.konsep || []).join(' ')} Rumus Sakti: ${activeChapter.rumusSakti}`;
        global.HudGoSpeak.speak(readStr, {
          subtes: activeSubtes,
          label: `Materi ${activeSubtes}: ${activeChapter.bab}`,
          sourceKey: 'materi_read'
        });
      });
    }

    const askMateriBtn = document.getElementById('btn-materi-ask-ai');
    if (askMateriBtn) {
      askMateriBtn.addEventListener('click', () => {
        if (global.HudAiBubble) {
          global.HudAiBubble.openDrawer('Jelasin rumus sakti bab ini pakai analogi sederhana dong!');
        }
      });
    }

    const btnStartLatsol10 = document.getElementById('btn-materi-start-latsol');
    if (btnStartLatsol10) {
      btnStartLatsol10.addEventListener('click', () => {
        if (activeChapter) startChapterLatsol(activeSubtes, activeChapter.id, 10);
      });
    }

    const btnStartLatsolAll = document.getElementById('btn-materi-start-all');
    if (btnStartLatsolAll) {
      btnStartLatsolAll.addEventListener('click', () => {
        if (activeChapter) startChapterLatsol(activeSubtes, activeChapter.id, 150);
      });
    }

    const backToMateriBtns = ['btn-latsol-back-materi', 'btn-latsol-done-materi'];
    backToMateriBtns.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('click', () => {
          if (activeChapter) openMateriChapter(activeSubtes, activeChapter.id);
          else {
            renderBelajarChapterList();
            showBelajarStep('belajar-step-list');
          }
        });
      }
    });

    const latsolSpeakQ = document.getElementById('btn-latsol-speak-q');
    if (latsolSpeakQ) {
      latsolSpeakQ.addEventListener('click', () => {
        const q = latsolQuestions[latsolIdx];
        if (!q || !global.HudGoSpeak) return;
        global.HudGoSpeak.speak(q.pertanyaan, {
          subtes: q.subtes,
          label: `Soal ${q.id}`,
          sourceKey: 'latsol_q'
        });
      });
    }

    const latsolSpeakExp = document.getElementById('btn-latsol-speak-exp');
    if (latsolSpeakExp) {
      latsolSpeakExp.addEventListener('click', () => {
        const q = latsolQuestions[latsolIdx];
        if (!q || !global.HudGoSpeak) return;
        global.HudGoSpeak.speak(q.pembahasan, {
          subtes: q.subtes,
          label: `Pembahasan ${q.id}`,
          sourceKey: 'latsol_exp'
        });
      });
    }

    const latsolAskAi = document.getElementById('btn-latsol-ask-ai');
    if (latsolAskAi) {
      latsolAskAi.addEventListener('click', () => {
        if (global.HudAiBubble) {
          global.HudAiBubble.openDrawer('Tolong jelasin lebih pelan bagian pembahasan soal ini dong!');
        }
      });
    }

    const latsolSaveErr = document.getElementById('btn-latsol-save-err');
    if (latsolSaveErr) {
      latsolSaveErr.addEventListener('click', () => {
        const q = latsolQuestions[latsolIdx];
        if (!q || !global.HudErrorLog) return;
        global.HudErrorLog.addEntry({
          subtes: q.subtes,
          reason: 'Salah Konsep',
          source: `Mode Belajar (${q.bab})`,
          topic: `${q.bab} (${q.id})`,
          question: q.pertanyaan,
          solution: `Kunci ${LETTERS[q.jawaban]} (${q.opsi[q.jawaban]}). ${q.pembahasan}`
        });
        latsolSaveErr.textContent = 'Tercatat';
        latsolSaveErr.disabled = true;
        if (typeof global.showHudToast === 'function') global.showHudToast('Soal ditambahkan ke Error Log!');
      });
    }

    const latsolNext = document.getElementById('btn-latsol-next');
    if (latsolNext) {
      latsolNext.addEventListener('click', () => {
        latsolIdx += 1;
        if (latsolIdx >= latsolQuestions.length) finishChapterLatsol();
        else renderLatsolQuestion();
      });
    }

    const latsolMoreBtn = document.getElementById('btn-latsol-done-more');
    if (latsolMoreBtn) {
      latsolMoreBtn.addEventListener('click', () => {
        if (activeChapter) startChapterLatsol(activeSubtes, activeChapter.id, 10);
      });
    }

    // --- Event Listeners Mode Drilling ---
    const startMixBtn = document.getElementById('btn-start-drilling-mix');
    if (startMixBtn) {
      startMixBtn.addEventListener('click', () => startDrillingSession('ALL'));
    }

    const drillSubGrid = document.getElementById('drilling-subtes-grid');
    if (drillSubGrid) {
      drillSubGrid.addEventListener('click', (e) => {
        const card = e.target.closest('.js-start-drilling');
        if (!card) return;
        startDrillingSession(card.dataset.sub || 'ALL');
      });
    }

    const drillToggleTip = document.getElementById('btn-drilling-toggle-tip');
    if (drillToggleTip) {
      drillToggleTip.addEventListener('click', () => {
        const box = document.getElementById('drilling-tip-box');
        if (box) box.classList.toggle('hidden');
      });
    }

    const drillSpeakQ = document.getElementById('btn-drilling-speak-q');
    if (drillSpeakQ) {
      drillSpeakQ.addEventListener('click', () => {
        const q = drillQuestions[drillIdx];
        if (!q || !global.HudGoSpeak) return;
        global.HudGoSpeak.speak(q.pertanyaan, {
          subtes: q.subtes,
          label: `Drilling ${q.id}`,
          sourceKey: 'drilling_q'
        });
      });
    }

    const drillNextBtn = document.getElementById('btn-drilling-next');
    if (drillNextBtn) {
      drillNextBtn.addEventListener('click', commitDrillingAnswer);
    }

    const drillQuitBtn = document.getElementById('btn-drilling-quit');
    if (drillQuitBtn) {
      drillQuitBtn.addEventListener('click', finishDrillingSession);
    }

    const raporView = document.getElementById('drilling-report');
    if (raporView) {
      raporView.addEventListener('click', (e) => {
        const pill = e.target.closest('.js-drill-num-pill');
        if (!pill) return;
        renderDrillingReviewDetail(Number(pill.dataset.idx) || 0);
      });
    }

    const raporSpeakBtn = document.getElementById('btn-drilling-rapor-speak');
    if (raporSpeakBtn) {
      raporSpeakBtn.addEventListener('click', () => {
        if (!drillReportSpeech || !global.HudAiMentor) return;
        const avatarEl = document.getElementById('drilling-rapor-avatar');
        const cfg = global.HudStorage.getAiConfig() || {};
        global.HudAiMentor.speakCustomWithPersona(drillReportSpeech, cfg.mode || 'selaw', 'SELAW', 'drill_rapor_eval', {
          onStart: () => {
            if (avatarEl) avatarEl.innerHTML = global.HudAiMentor.renderAvatarSvg('BICARA', 'drl');
          },
          onEnd: () => {
            if (avatarEl) avatarEl.innerHTML = global.HudAiMentor.renderAvatarSvg(drillReportAvatar, 'drl');
          }
        });
      });
    }

    const drillAgainBtn = document.getElementById('btn-drilling-again');
    if (drillAgainBtn) {
      drillAgainBtn.addEventListener('click', () => startDrillingSession(drillSubFilter));
    }

    const drillChangeSubBtn = document.getElementById('btn-drilling-change-sub');
    if (drillChangeSubBtn) {
      drillChangeSubBtn.addEventListener('click', () => {
        renderDrillingSetup();
        showDrillingStep('drilling-setup');
      });
    }

    renderBelajarChapterList();
    renderDrillingSetup();
  }

  function onEnterBelajar(subCode) {
    if (subCode) belajarSubFilter = subCode;
    renderBelajarChapterList();
  }

  function onEnterDrilling() {
    if (document.getElementById('drilling-active').classList.contains('hidden') &&
        document.getElementById('drilling-report').classList.contains('hidden')) {
      renderDrillingSetup();
    }
  }

  global.HudBelajarDrill = {
    init,
    onEnterBelajar,
    onEnterDrilling,
    setStudyContext,
    updateQuestionStudyContext,
    renderBelajarSummaryAndPills
  };
})(window);
