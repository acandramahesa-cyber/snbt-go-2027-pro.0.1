/* ==========================================================================
   app.js — SNBT GO 2027 PRO Coordinator, Onboarding, Profil, SVG Chart & Modals
   ========================================================================== */

(function (global) {
  'use strict';

  const { SUBTESTS, SUBTEST_ORDER, AVATARS_8, resolveAvatar } = global.HudData;
  const AVATARS = AVATARS_8 || [];

  let subtesExpanded = false;
  let currentSubtesFilter = 'daily';
  let selectedOnbAvatar = 'ignis';
  let selectedProfAvatar = 'ignis';

  let toastTimer = null;
  global.showHudToast = function (msg) {
    const el = document.getElementById('hud-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2800);
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getAvatarObject(avatarId) {
    if (typeof resolveAvatar === 'function') return resolveAvatar(avatarId);
    return AVATARS[0] || { id: 'ignis', name: 'Ignis Cloak', shortLabel: 'Ignis', svg: '' };
  }

  function formatHoursMins(totalMins) {
    const h = Math.floor(totalMins / 60);
    const m = totalMins % 60;
    return `${h}j ${String(m).padStart(2, '0')}m`;
  }

  function formatIndonesianDate(isoDate) {
    const parts = (isoDate || '2027-05-10').split('-').map(Number);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    if (parts.length !== 3) return isoDate;
    return `${parts[2]} ${months[(parts[1] - 1 + 12) % 12]} ${parts[0]}`;
  }

  function switchView(viewName, skipHistoryPush) {
    if (global.HudGoSpeak && typeof global.HudGoSpeak.stop === 'function') {
      global.HudGoSpeak.stop();
    }
    if (global.HudArenaGames && typeof global.HudArenaGames.stopAllGames === 'function') {
      global.HudArenaGames.stopAllGames();
    }

    const targetId = `view-${viewName}`;
    if (!document.getElementById(targetId)) {
      viewName = 'home';
    }

    document.querySelectorAll('.app-view').forEach((v) => {
      v.classList.toggle('active', v.id === `view-${viewName}`);
    });

    const navGroup = ['belajar', 'drilling', 'flashcard', 'quiz', 'errorlog', 'speeddrill', 'pomodoro', 'formulas', 'schedule', 'meteor', 'sinonim'].includes(viewName)
      ? 'arena'
      : viewName;

    document.querySelectorAll('.bnav-btn[data-nav]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === navGroup);
    });

    const centerOrb = document.getElementById('nav-center-orb');
    if (centerOrb) {
      centerOrb.classList.toggle('active', ['belajar', 'drilling', 'flashcard', 'quiz'].includes(viewName));
    }

    if (viewName === 'profil') {
      populateProfilForm();
    } else if (viewName === 'mentor' && global.HudAiMentor) {
      global.HudAiMentor.syncByokForms();
    } else if (viewName === 'belajar' && global.HudBelajarDrill) {
      global.HudBelajarDrill.onEnterBelajar();
    } else if (viewName === 'drilling' && global.HudBelajarDrill) {
      global.HudBelajarDrill.onEnterDrilling();
    } else if (viewName === 'flashcard' && global.HudFlashcard) {
      global.HudFlashcard.onEnter();
    }

    if (global.HudAiBubble && typeof global.HudAiBubble.onViewChanged === 'function') {
      global.HudAiBubble.onViewChanged(viewName);
    }

    if (!skipHistoryPush && window.history && window.history.pushState) {
      if (viewName !== 'home') {
        window.history.pushState({ view: viewName }, '', `#${viewName}`);
      }
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function renderAvatarPicker(containerId, currentAvatarId, onSelect) {
    const el = document.getElementById(containerId);
    if (!el) return;
    const activeAv = getAvatarObject(currentAvatarId);
    el.innerHTML = AVATARS.map(
      (av) => `
      <button type="button" class="avatar-option ${av.id === activeAv.id ? 'selected' : ''}" data-avatar="${av.id}" title="${escapeHtml(av.name)}">
        <span class="av-svg-wrap">${av.svg}</span>
        <span class="av-name">${escapeHtml(av.shortLabel || av.name)}</span>
      </button>`
    ).join('');

    el.onclick = (e) => {
      const btn = e.target.closest('.avatar-option');
      if (!btn) return;
      const chosen = btn.dataset.avatar;
      onSelect(chosen);
      const chosenObj = getAvatarObject(chosen);
      const badgeEl = document.getElementById('profil-avatar-title');
      const stageEl = document.getElementById('profil-avatar-display');
      if (containerId === 'profil-avatar-picker') {
        if (badgeEl) badgeEl.textContent = chosenObj.name.toUpperCase();
        if (stageEl) stageEl.innerHTML = chosenObj.svg;
      }
      el.querySelectorAll('.avatar-option').forEach((item) => {
        item.classList.toggle('selected', item.dataset.avatar === chosen);
      });
    };
  }

  function updateHeaderAndCountdown() {
    const state = global.HudStorage.getState();
    const s = state.settings;
    const p = state.profile || {};

    const displayName = (p.name || s.userName || 'Pejuang').trim();
    const avatarObj = getAvatarObject(p.avatar);
    const targetParts = [p.targetMajor, p.targetCampus].filter((v) => v && String(v).trim());
    const targetDisplay = targetParts.length ? targetParts.join(' • ') : 'Atur Kampus & Jurusan Impian';

    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const parts = (s.targetDate || '2027-05-10').split('-').map(Number);
    const targetMidnight = new Date(parts[0], (parts[1] || 5) - 1, parts[2] || 10);
    const diffDays = Math.max(0, Math.ceil((targetMidnight - todayMidnight) / 86400000));
    const diffWeeks = (diffDays / 7).toFixed(1);

    const heroGreeting = document.getElementById('hero-greeting');
    const heroAvatar = document.getElementById('hero-avatar-display');
    const heroTarget = document.getElementById('hero-target-text');
    const heroCountdownPill = document.getElementById('hero-countdown-pill');
    const heroCountdownSub = document.getElementById('hero-countdown-sub');
    const heroStreak = document.getElementById('hero-streak-pill');

    if (heroGreeting) heroGreeting.textContent = `Halo, ${displayName}!`;
    if (heroAvatar) heroAvatar.innerHTML = avatarObj.svg;
    if (heroTarget) heroTarget.textContent = targetDisplay;
    if (heroCountdownPill) heroCountdownPill.textContent = `H-${diffDays} UTBK`;
    if (heroCountdownSub) heroCountdownSub.textContent = `${diffWeeks} minggu lagi • ${formatIndonesianDate(s.targetDate)}`;

    const streak = global.HudStorage.getActiveStreakDays();
    if (heroStreak) heroStreak.textContent = `${streak} Hari Streak`;

    // Profil Card Header Sync
    const profAvatar = document.getElementById('profil-avatar-display');
    const profAvatarTitle = document.getElementById('profil-avatar-title');
    const profName = document.getElementById('profil-name-display');
    const profTarget = document.getElementById('profil-target-display');
    const profDate = document.getElementById('profil-date-display');
    if (profAvatar) profAvatar.innerHTML = avatarObj.svg;
    if (profAvatarTitle) profAvatarTitle.textContent = avatarObj.name.toUpperCase();
    if (profName) profName.textContent = displayName;
    if (profTarget) profTarget.textContent = targetDisplay;
    if (profDate) profDate.textContent = `Target UTBK: ${formatIndonesianDate(s.targetDate)} (H-${diffDays})`;

    // Daily Study Target
    const today = global.HudStorage.getTodayLog();
    const totalMins = today.heavyMins + today.lightMins;
    const minHours = Number(s.minHours || 6);
    const maxHours = Math.max(minHours, Number(s.maxHours || 8));
    const maxMins = maxHours * 60;
    const minPctMarker = Math.min(100, (minHours / maxHours) * 100);
    const fillPct = Math.min(100, (totalMins / maxMins) * 100);
    const pctOfMin = Math.round((totalMins / (minHours * 60)) * 100);

    const hoursBig = document.getElementById('daily-hours-big');
    const dailyPct = document.getElementById('daily-percent');
    const minMarker = document.getElementById('daily-min-marker');
    const barFill = document.getElementById('daily-progress-fill');
    const splitMeta = document.getElementById('daily-split-meta');

    if (hoursBig) hoursBig.textContent = `${formatHoursMins(totalMins)} / ${minHours}–${maxHours} Jam`;
    if (dailyPct) dailyPct.textContent = `${pctOfMin}%`;
    if (minMarker) minMarker.style.left = `${minPctMarker}%`;
    if (barFill) {
      barFill.style.width = `${fillPct.toFixed(1)}%`;
      barFill.classList.toggle('goal-met', totalMins >= minHours * 60);
    }
    if (splitMeta) {
      splitMeta.textContent = `Berat ${today.heavyMins}m • Ringan ${today.lightMins}m • ${today.sessions} sesi Pomodoro`;
    }

    renderStudyHoursChart(maxMins);
  }

  function renderScoreAndAccuracy() {
    const s = global.HudStorage.getState().settings;
    const summary = global.HudStorage.getPracticeSummary('all');
    const targetTotal = Math.max(100, Number(s.targetTotalQuestions || 12000));

    const totalPct = Math.min(100, (summary.total / targetTotal) * 100);
    const totalFormatted = summary.total.toLocaleString('id-ID');
    const targetFormatted = targetTotal.toLocaleString('id-ID');

    const scoreText = document.getElementById('score-total-text');
    const scorePct = document.getElementById('score-total-pct');
    const scoreBar = document.getElementById('score-total-bar');
    if (scoreText) scoreText.textContent = `${totalFormatted} / ${targetFormatted} Soal`;
    if (scorePct) scorePct.textContent = `${totalPct.toFixed(1)}%`;
    if (scoreBar) scoreBar.style.width = `${totalPct.toFixed(1)}%`;

    const judged = summary.correct + summary.wrong;
    const correctPct = judged > 0 ? Math.round((summary.correct / judged) * 100) : 0;
    const wrongPct = judged > 0 ? 100 - correctPct : 0;

    const accCorrect = document.getElementById('acc-correct-text');
    const accWrong = document.getElementById('acc-wrong-text');
    const barCorrect = document.getElementById('acc-bar-correct');
    const barWrong = document.getElementById('acc-bar-wrong');
    const emptyNote = document.getElementById('acc-empty-note');

    if (accCorrect) accCorrect.textContent = `Benar: ${summary.correct.toLocaleString('id-ID')} (${correctPct}%)`;
    if (accWrong) accWrong.textContent = `Salah: ${summary.wrong.toLocaleString('id-ID')} (${wrongPct}%)`;
    if (barCorrect) barCorrect.style.width = judged > 0 ? `${correctPct}%` : '50%';
    if (barWrong) barWrong.style.width = judged > 0 ? `${wrongPct}%` : '50%';
    if (emptyNote) emptyNote.classList.toggle('hidden', judged > 0);

    const stTotal = document.getElementById('stats-total-questions');
    const stAcc = document.getElementById('stats-accuracy-overall');
    if (stTotal) stTotal.textContent = `${totalFormatted} soal`;
    if (stAcc) stAcc.textContent = `${correctPct}%`;

    renderPracticeHistoryList();
  }

  function renderSubtesList() {
    const summary = global.HudStorage.getPracticeSummary(currentSubtesFilter);
    const listEl = document.getElementById('subtes-list');
    const toggleBtn = document.getElementById('btn-subtes-expand');
    if (!listEl) return;

    const visibleCodes = subtesExpanded ? SUBTEST_ORDER : SUBTEST_ORDER.slice(0, 4);

    const chevSvg = (global.HudIcons && global.HudIcons.chevronRight) || '&rsaquo;';
    listEl.innerHTML = visibleCodes
      .map((code) => {
        const sub = SUBTESTS[code];
        const stat = summary.bySubtes[code] || { total: 0, correct: 0 };
        const bankTotal = (global.SoalMaster && typeof global.SoalMaster.getBySubtes === 'function')
          ? global.SoalMaster.getBySubtes(code).length
          : 143;
        return `
        <button type="button" class="subtes-row" data-sub="${code}">
          <div class="subtes-left">
            <span class="subtest-emblem ${sub.crimson ? 'crimson-tint' : ''}">
              ${sub.iconSvg || escapeHtml(sub.code)}
            </span>
            <div class="subtes-info">
              <div class="subtes-code-kicker">${sub.code} • ${bankTotal} SOAL</div>
              <div class="subtes-name">${sub.name}</div>
              <div class="subtes-meta">${sub.load === 'heavy' ? 'Materi Berat' : 'Materi Ringan'} • Pace ${sub.paceSec}s/soal</div>
            </div>
          </div>
          <div class="subtes-right">
            <span class="subtes-count">${stat.total} dikerjakan</span>
            <span class="subtest-action-pill">${chevSvg}</span>
          </div>
        </button>`;
      })
      .join('');

    if (toggleBtn) {
      toggleBtn.textContent = subtesExpanded ? 'Tampilkan Ringkas' : `Lihat Semua (${SUBTEST_ORDER.length})`;
    }
  }

  function buildSmoothSvgPath(points, yTop, yBottom) {
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
    let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const midX = (p0.x + p1.x) / 2;
      const cy0 = Math.min(yBottom, Math.max(yTop, p0.y));
      const cy1 = Math.min(yBottom, Math.max(yTop, p1.y));
      d += ` C ${midX.toFixed(1)} ${cy0.toFixed(1)}, ${midX.toFixed(1)} ${cy1.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }
    return d;
  }

  function renderWeeklyCurveChart(targetSvgId) {
    const svg = document.getElementById(targetSvgId || 'weekly-curve-svg');
    if (!svg) return;

    const state = global.HudStorage.getState();
    const dailyTarget = Math.max(10, Number(state.settings.dailyQuestionTarget || 50));
    const weekDates = global.HudStorage.getCurrentWeekDates();
    const logs = state.practiceLogs || [];

    const dayTotals = weekDates.map((d) => {
      let total = 0;
      let correct = 0;
      logs.forEach((p) => {
        if (p.date === d.key) {
          total += p.total || 0;
          correct += p.correct || 0;
        }
      });
      return { ...d, total, correct };
    });

    const W = 420;
    const H = 190;
    const padL = 34;
    const padR = 14;
    const padT = 18;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const yBottom = padT + plotH;

    const maxVal = Math.max(dailyTarget * 1.2, ...dayTotals.map((d) => d.total), 20);
    const niceMax = Math.ceil(maxVal / 10) * 10;

    function yOf(val) {
      return yBottom - (val / niceMax) * plotH;
    }

    const totalPts = dayTotals.map((d, i) => ({
      x: padL + (i / 6) * plotW,
      y: yOf(d.total),
      val: d.total,
      label: d.dayLabel,
      isToday: d.isToday
    }));

    const correctPts = dayTotals.map((d, i) => ({
      x: padL + (i / 6) * plotW,
      y: yOf(d.correct),
      val: d.correct
    }));

    const targetY = yOf(dailyTarget);
    const totalPath = buildSmoothSvgPath(totalPts, padT, yBottom);
    const correctPath = buildSmoothSvgPath(correctPts, padT, yBottom);
    const totalArea = `${totalPath} L ${totalPts[6].x.toFixed(1)} ${yBottom} L ${totalPts[0].x.toFixed(1)} ${yBottom} Z`;
    const correctArea = `${correctPath} L ${correctPts[6].x.toFixed(1)} ${yBottom} L ${correctPts[0].x.toFixed(1)} ${yBottom} Z`;

    const gridHtml = [0, 0.5, 1]
      .map((ratio) => {
        const val = Math.round(niceMax * ratio);
        const gy = yOf(val).toFixed(1);
        return `
          <line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="#E5E7EB" stroke-width="1"/>
          <text x="${padL - 6}" y="${Number(gy) + 3}" text-anchor="end" font-size="10" fill="#8E8E93" font-family="Space Grotesk, sans-serif">${val}</text>
        `;
      })
      .join('');

    const xLabelsHtml = totalPts
      .map(
        (pt) => `
        <text x="${pt.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="11" font-weight="${pt.isToday ? '800' : '600'}" fill="${pt.isToday ? '#DC2626' : '#6B7280'}">${pt.label}</text>
      `
      )
      .join('');

    const dotsHtml = totalPts
      .map(
        (pt, idx) => `
        <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="3.5" fill="#DC2626" stroke="#FFFFFF" stroke-width="1.5">
          <title>${pt.label}: ${pt.val} soal dikerjakan</title>
        </circle>
        <circle cx="${correctPts[idx].x.toFixed(1)}" cy="${correctPts[idx].y.toFixed(1)}" r="3.5" fill="#22C55E" stroke="#FFFFFF" stroke-width="1.5">
          <title>${pt.label}: ${correctPts[idx].val} benar</title>
        </circle>
      `
      )
      .join('');

    const gradSuffix = targetSvgId || 'main';
    svg.innerHTML = `
      <defs>
        <linearGradient id="areaRed_${gradSuffix}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#DC2626" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#DC2626" stop-opacity="0.01"/>
        </linearGradient>
        <linearGradient id="areaGreen_${gradSuffix}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#22C55E" stop-opacity="0.20"/>
          <stop offset="100%" stop-color="#22C55E" stop-opacity="0.01"/>
        </linearGradient>
      </defs>
      ${gridHtml}
      <line x1="${padL}" y1="${targetY.toFixed(1)}" x2="${W - padR}" y2="${targetY.toFixed(1)}" stroke="#F59E0B" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="${W - padR}" y="${(targetY - 5).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="700" fill="#B45309">Target ${dailyTarget}</text>
      <path d="${totalArea}" fill="url(#areaRed_${gradSuffix})"/>
      <path d="${correctArea}" fill="url(#areaGreen_${gradSuffix})"/>
      <path d="${totalPath}" fill="none" stroke="#DC2626" stroke-width="2.6" stroke-linecap="round"/>
      <path d="${correctPath}" fill="none" stroke="#22C55E" stroke-width="2.6" stroke-linecap="round"/>
      ${dotsHtml}
      ${xLabelsHtml}
    `;

    const targetLabelEl = document.getElementById('legend-target-val');
    if (targetLabelEl) targetLabelEl.textContent = `Target Harian (${dailyTarget} soal)`;
  }

  function renderStudyHoursChart(maxMins) {
    const wrap = document.getElementById('stats-hours-chart');
    if (!wrap) return;
    const state = global.HudStorage.getState();
    const week = global.HudStorage.getCurrentWeekDates();
    wrap.innerHTML = '';

    week.forEach((d) => {
      const entry = state.dailyLogs[d.key];
      const mins = entry ? entry.heavyMins + entry.lightMins : 0;
      const pct = Math.min(100, Math.round((mins / maxMins) * 100));
      const col = document.createElement('div');
      col.className = 'wbar-col';
      col.title = `${d.key}: ${formatHoursMins(mins)}`;
      col.innerHTML = `
        <div class="wbar-track">
          <div class="wbar-fill ${d.isToday ? 'today' : ''}" style="height: ${pct}%"></div>
        </div>
        <span class="wbar-day">${d.dayLabel}</span>
      `;
      wrap.appendChild(col);
    });
  }

  function renderPracticeHistoryList() {
    const wrap = document.getElementById('stats-practice-history');
    if (!wrap) return;
    const logs = (global.HudStorage.getState().practiceLogs || []).slice(0, 15);
    if (logs.length === 0) {
      wrap.innerHTML = '<div class="muted">Belum ada riwayat pengerjaan soal. Mulai latihan di Arena atau klik "+ Catat Soal".</div>';
      return;
    }

    wrap.innerHTML = logs
      .map((item) => {
        const sub = SUBTESTS[item.subtes] || SUBTESTS.PK;
        return `
        <div class="history-row" data-id="${escapeHtml(item.id)}">
          <div>
            <span class="tag-pill">${escapeHtml(sub.code)}</span>
            <strong>${escapeHtml(item.source)}</strong>
            <div class="muted">${escapeHtml(item.date)} &bull; ${item.total} soal (<span class="txt-green">${item.correct} benar</span>, <span class="txt-red">${item.wrong} salah</span>)</div>
          </div>
          <button type="button" class="btn-chip btn-danger-soft js-del-prac" title="Hapus catatan">&times;</button>
        </div>`;
      })
      .join('');
  }

  function populateProfilForm() {
    const state = global.HudStorage.getState();
    const p = state.profile || {};
    const s = state.settings || {};

    selectedProfAvatar = getAvatarObject(p.avatar).id;
    renderAvatarPicker('profil-avatar-picker', selectedProfAvatar, (av) => {
      selectedProfAvatar = av;
    });

    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    };
    setVal('prof-name', p.name || s.userName || '');
    setVal('prof-campus', p.targetCampus || '');
    setVal('prof-major', p.targetMajor || '');
    setVal('set-target-date', s.targetDate || '2027-05-10');
    setVal('set-min-hours', s.minHours || 6);
    setVal('set-max-hours', s.maxHours || 8);
    setVal('set-focus-mins', s.focusMinutes || 25);
    setVal('set-break-mins', s.breakMinutes || 5);
    setVal('set-total-questions', s.targetTotalQuestions || 12000);
    setVal('set-daily-questions', s.dailyQuestionTarget || 50);
  }

  function refreshAllDashboard() {
    updateHeaderAndCountdown();
    renderScoreAndAccuracy();
    renderSubtesList();
    renderWeeklyCurveChart('weekly-curve-svg');
    if (global.HudBelajarDrill && typeof global.HudBelajarDrill.renderBelajarSummaryAndPills === 'function') {
      global.HudBelajarDrill.renderBelajarSummaryAndPills();
    }
  }

  function initOnboarding() {
    const modal = document.getElementById('onboarding-modal');
    const form = document.getElementById('form-onboarding');
    if (!modal || !form) return;

    const p = global.HudStorage.getProfile();
    selectedOnbAvatar = getAvatarObject(p.avatar).id;
    renderAvatarPicker('onb-avatar-picker', selectedOnbAvatar, (av) => {
      selectedOnbAvatar = av;
    });

    if (!p.completed || !String(p.name || '').trim()) {
      modal.classList.remove('hidden');
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('onb-name').value.trim();
      const campus = document.getElementById('onb-campus').value.trim();
      const major = document.getElementById('onb-major').value.trim();
      if (!name) return;

      global.HudStorage.saveProfile({
        completed: true,
        name,
        avatar: selectedOnbAvatar,
        targetCampus: campus,
        targetMajor: major
      });

      modal.classList.add('hidden');
      refreshAllDashboard();
      populateProfilForm();
      if (global.HudAiMentor) global.HudAiMentor.renderChatList();
      global.showHudToast(`Selamat datang, ${name}! Target ${major} ${campus} siap dikejar.`);
    });
  }

  function initProfilAndBackup() {
    const form = document.getElementById('form-profil-edit');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('prof-name').value.trim() || 'Pejuang';
        const campus = document.getElementById('prof-campus').value.trim();
        const major = document.getElementById('prof-major').value.trim();

        global.HudStorage.saveProfile({
          completed: true,
          name,
          avatar: selectedProfAvatar,
          targetCampus: campus,
          targetMajor: major
        });

        const s = global.HudStorage.getState().settings;
        s.userName = name;
        s.targetDate = document.getElementById('set-target-date').value || '2027-05-10';
        s.minHours = Number(document.getElementById('set-min-hours').value) || 6;
        s.maxHours = Math.max(s.minHours, Number(document.getElementById('set-max-hours').value) || 8);
        s.focusMinutes = Number(document.getElementById('set-focus-mins').value) || 25;
        s.breakMinutes = Number(document.getElementById('set-break-mins').value) || 5;
        s.targetTotalQuestions = Number(document.getElementById('set-total-questions').value) || 12000;
        s.dailyQuestionTarget = Number(document.getElementById('set-daily-questions').value) || 50;
        global.HudStorage.saveState();

        global.HudPomodoro.syncSettings();
        refreshAllDashboard();
        if (global.HudAiMentor) global.HudAiMentor.renderChatList();
        global.showHudToast('Profil & target belajar berhasil disimpan!');
      });
    }

    // Export & Import JSON Backup
    const backupTextarea = document.getElementById('backup-json-text');
    function applyImportedJson(rawText) {
      global.HudStorage.importBackup(rawText);
      global.HudPomodoro.syncSettings();
      global.HudFormulas.render();
      global.HudErrorLog.render();
      global.HudSchedule.render();
      if (global.HudAiMentor) {
        global.HudAiMentor.syncByokForms();
        global.HudAiMentor.renderChatList();
      }
      populateProfilForm();
      refreshAllDashboard();
      global.showHudToast('Data backup berhasil dipulihkan!');
    }

    const exportBtn = document.getElementById('btn-export-data');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const content = global.HudStorage.exportBackup();
        if (backupTextarea) backupTextarea.value = content;
        try {
          const blob = new Blob([content], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `snbt-go-pro-backup-${global.HudStorage.getLocalDateKey()}.json`;
          a.click();
          URL.revokeObjectURL(url);
        } catch (e) {}
        global.showHudToast('Backup JSON siap (unduhan / kotak teks).');
      });
    }

    const copyBtn = document.getElementById('btn-copy-backup');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const content = global.HudStorage.exportBackup();
        if (backupTextarea) {
          backupTextarea.value = content;
          backupTextarea.select();
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(content).then(
            () => global.showHudToast('Teks backup disalin ke clipboard!'),
            () => global.showHudToast('Backup tampil di kotak teks — salin manual.')
          );
        } else {
          try {
            document.execCommand('copy');
            global.showHudToast('Teks backup disalin!');
          } catch (e) {
            global.showHudToast('Silakan salin teks dari kotak di bawah.');
          }
        }
      });
    }

    const restoreBtn = document.getElementById('btn-restore-text-backup');
    if (restoreBtn) {
      restoreBtn.addEventListener('click', () => {
        const raw = backupTextarea ? backupTextarea.value.trim() : '';
        if (!raw) {
          global.showHudToast('Tempel dulu teks JSON backup.');
          return;
        }
        try {
          applyImportedJson(raw);
        } catch (err) {
          global.showHudToast('Format teks JSON tidak valid.');
        }
      });
    }

    const importInput = document.getElementById('input-import-data');
    if (importInput) {
      importInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            applyImportedJson(reader.result);
          } catch (err) {
            global.showHudToast('Gagal membaca file backup JSON.');
          }
        };
        reader.readAsText(file);
        e.target.value = '';
      });
    }
  }

  function initModals() {
    // 1. + Catat Latihan Soal Modal
    const pracModal = document.getElementById('practice-log-modal');
    const pracTotal = document.getElementById('prac-total');
    const pracCorrect = document.getElementById('prac-correct');
    const pracWrong = document.getElementById('prac-wrong');

    function openPracticeModal(defaultSubtes) {
      if (defaultSubtes) document.getElementById('prac-subtes').value = defaultSubtes;
      document.getElementById('prac-date').value = global.HudStorage.getLocalDateKey();
      pracModal.classList.remove('hidden');
    }

    ['btn-open-practice-modal', 'btn-latihan-log-manual'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', () => openPracticeModal());
    });
    const closePrac = document.getElementById('btn-close-practice');
    if (closePrac) {
      closePrac.addEventListener('click', () => pracModal.classList.add('hidden'));
    }

    function autoSyncWrong() {
      const t = Math.max(0, Number(pracTotal.value) || 0);
      const c = Math.min(t, Math.max(0, Number(pracCorrect.value) || 0));
      pracWrong.value = String(Math.max(0, t - c));
    }
    if (pracTotal) pracTotal.addEventListener('input', autoSyncWrong);
    if (pracCorrect) pracCorrect.addEventListener('input', autoSyncWrong);

    const pracForm = document.getElementById('form-practice-log');
    if (pracForm) {
      pracForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const total = Number(pracTotal.value) || 0;
        const correct = Number(pracCorrect.value) || 0;
        const wrong = Number(pracWrong.value) || 0;
        const subtes = document.getElementById('prac-subtes').value;
        const source = document.getElementById('prac-source').value;
        const date = document.getElementById('prac-date').value || global.HudStorage.getLocalDateKey();

        global.HudStorage.logPracticeSession({ subtes, total, correct, wrong, source, date });
        pracModal.classList.add('hidden');
        pracForm.reset();
        pracTotal.value = '20';
        pracCorrect.value = '15';
        pracWrong.value = '5';
        refreshAllDashboard();
        global.showHudToast(`+${total} soal ${subtes} (${correct} benar) tercatat!`);
      });
    }

    // 2. Manual Study Hours Modal
    const manualModal = document.getElementById('manual-log-modal');
    const manualInput = document.getElementById('manual-minutes');
    const manualBtn = document.getElementById('btn-manual-log');
    if (manualBtn) {
      manualBtn.addEventListener('click', () => manualModal.classList.remove('hidden'));
    }
    const closeManual = document.getElementById('btn-close-manual');
    if (closeManual) {
      closeManual.addEventListener('click', () => manualModal.classList.add('hidden'));
    }
    document.querySelectorAll('.manual-preset').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (manualInput) manualInput.value = btn.dataset.mins;
      });
    });
    const manualForm = document.getElementById('form-manual-log');
    if (manualForm) {
      manualForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const subCode = document.getElementById('manual-subtes').value;
        const mins = Number(manualInput.value) || 25;
        const load = (SUBTESTS[subCode] || SUBTESTS.PK).load;
        global.HudStorage.logStudyMinutes(mins, load, false);
        manualModal.classList.add('hidden');
        refreshAllDashboard();
        global.showHudToast(`+${mins} menit (${subCode}) ditambahkan ke target harian.`);
      });
    }
  }

  function registerServiceWorker() {
    const isNativeCap = Boolean(
      window.Capacitor &&
      typeof window.Capacitor.isNativePlatform === 'function' &&
      window.Capacitor.isNativePlatform()
    );
    if (isNativeCap) return;

    if (
      'serviceWorker' in navigator &&
      (location.protocol === 'http:' || location.protocol === 'https:')
    ) {
      // Pada localhost development, bersihkan cache lama agar kode terbaru langsung aktif
      if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
        if (window.caches && typeof window.caches.keys === 'function') {
          window.caches.keys().then((keys) => {
            keys.filter((k) => k !== 'snbt-go-pro-v22').forEach((k) => window.caches.delete(k));
          }).catch(() => {});
        }
      }
      navigator.serviceWorker
        .register('./sw.js', { updateViaCache: 'none' })
        .then((reg) => {
          reg.update().catch(() => {});
        })
        .catch(() => {});
    }
  }

  window.addEventListener('popstate', () => {
    const openModal = document.querySelector('.modal-backdrop:not(.hidden)');
    if (openModal && openModal.id !== 'onboarding-modal') {
      openModal.classList.add('hidden');
      return;
    }
    const hashView = (location.hash || '').replace('#', '');
    if (hashView && document.getElementById(`view-${hashView}`)) {
      switchView(hashView, true);
    } else {
      switchView('home', true);
    }
  });

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    const subtesFilterEl = document.getElementById('subtes-period-filter');
    if (subtesFilterEl) {
      subtesFilterEl.addEventListener('change', () => {
        currentSubtesFilter = subtesFilterEl.value;
        renderSubtesList();
      });
    }
    const subtesExpandBtn = document.getElementById('btn-subtes-expand');
    if (subtesExpandBtn) {
      subtesExpandBtn.addEventListener('click', () => {
        subtesExpanded = !subtesExpanded;
        renderSubtesList();
      });
    }

    const subtesListEl = document.getElementById('subtes-list');
    if (subtesListEl) {
      subtesListEl.addEventListener('click', (e) => {
        const row = e.target.closest('.subtes-row');
        if (!row) return;
        const code = row.dataset.sub;
        global.HudQuiz.selectSubtes(code);
        switchView('quiz');
      });
    }

    const histEl = document.getElementById('stats-practice-history');
    if (histEl) {
      histEl.addEventListener('click', (e) => {
        const delBtn = e.target.closest('.js-del-prac');
        if (!delBtn) return;
        const row = delBtn.closest('.history-row');
        if (!row) return;
        global.HudStorage.deletePracticeLog(row.dataset.id);
        refreshAllDashboard();
        global.showHudToast('Catatan latihan dihapus.');
      });
    }

    global.HudPomodoro.init(refreshAllDashboard);
    global.HudFormulas.init();
    global.HudErrorLog.init();
    if (global.HudGoSpeak && typeof global.HudGoSpeak.init === 'function') {
      global.HudGoSpeak.init();
    }
    global.HudQuiz.init(refreshAllDashboard);
    global.HudSpeedDrill.init(refreshAllDashboard);
    global.HudSchedule.init(() => switchView('pomodoro'), refreshAllDashboard, switchView);
    if (global.HudAiMentor && typeof global.HudAiMentor.init === 'function') {
      global.HudAiMentor.init();
    }
    if (global.HudMusicPlayer && typeof global.HudMusicPlayer.init === 'function') {
      global.HudMusicPlayer.init();
    }
    if (global.HudArenaGames && typeof global.HudArenaGames.init === 'function') {
      global.HudArenaGames.init(switchView);
    }
    if (global.HudBelajarDrill && typeof global.HudBelajarDrill.init === 'function') {
      global.HudBelajarDrill.init(refreshAllDashboard, switchView);
    }
    if (global.HudFlashcard && typeof global.HudFlashcard.init === 'function') {
      global.HudFlashcard.init(refreshAllDashboard, switchView);
    }
    if (global.HudAiBubble && typeof global.HudAiBubble.init === 'function') {
      global.HudAiBubble.init();
    }

    initOnboarding();
    initProfilAndBackup();
    initModals();
    populateProfilForm();
    refreshAllDashboard();

    // Pulihkan halaman aktif dari URL hash (mis. #belajar / #drilling / #arena) saat reload & tampilkan AI Bubble
    const initialHash = (location.hash || '').replace('#', '');
    if (initialHash && document.getElementById(`view-${initialHash}`)) {
      switchView(initialHash, true);
    } else if (global.HudAiBubble && typeof global.HudAiBubble.onViewChanged === 'function') {
      global.HudAiBubble.onViewChanged('home');
    }

    registerServiceWorker();
  });
})(window);
