/* ==========================================================================
   storage.js — SNBT GO 2027 PRO LocalStorage State Manager (100% Client-Side)
   Profile, BYOK AI Config, Chat History, Practice & Study Rollups, JSON Backup
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'snbt_go_2027_pro_state';
  const LEGACY_KEY = 'snbt_hud_v1_state';

  function getLocalDateKey(dateObj) {
    const d = dateObj || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function getCurrentWeekDates() {
    const now = new Date();
    const sunday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    const todayKey = getLocalDateKey(now);
    const dayLabels = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const result = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      const key = getLocalDateKey(d);
      result.push({
        key,
        dayLabel: dayLabels[i],
        isToday: key === todayKey
      });
    }
    return result;
  }

  function timeStrToMins(hhmm) {
    const parts = String(hhmm || '').split(':').map(Number);
    if (parts.length !== 2 || Number.isNaN(parts[0]) || Number.isNaN(parts[1])) return null;
    return parts[0] * 60 + parts[1];
  }

  function minsToTimeStr(totalMins) {
    const norm = ((Math.round(totalMins) % 1440) + 1440) % 1440;
    const h = String(Math.floor(norm / 60)).padStart(2, '0');
    const m = String(norm % 60).padStart(2, '0');
    return `${h}:${m}`;
  }

  function computeBlockMins(startTime, endTime, fallbackMins) {
    const s = timeStrToMins(startTime);
    const e = timeStrToMins(endTime);
    if (s === null || e === null) return Math.max(1, Number(fallbackMins) || 60);
    if (e > s) return e - s;
    if (e < s) return (e + 1440) - s;
    return Math.max(1, Number(fallbackMins) || 60);
  }

  function normalizeStudyPlan(plan) {
    if (!Array.isArray(plan)) return [];
    return plan
      .map((item, idx) => {
        const startTime = item.startTime || item.time || '07:00';
        const fallbackMins = Number(item.mins) || 60;
        const startM = timeStrToMins(startTime);
        const endTime = item.endTime || (startM !== null ? minsToTimeStr(startM + fallbackMins) : '08:00');
        const mins = computeBlockMins(startTime, endTime, fallbackMins);
        const subtes = item.subtes || 'PK';
        const targetQuestions = Math.max(1, Math.min(100, Number(item.targetQuestions) || 10));
        const load = item.load || (['PK', 'PM', 'PU'].includes(subtes) ? 'heavy' : 'light');
        return {
          id: item.id || ('sch_' + idx + '_' + Date.now()),
          startTime,
          endTime,
          time: startTime,
          title: (item.title && String(item.title).trim()) || `${targetQuestions} Soal ${subtes}`,
          subtes,
          targetQuestions,
          mins,
          load,
          doneDate: item.doneDate || ''
        };
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }

  function createDefaultSchedule() {
    return [
      { id: 'sch_1', startTime: '07:00', endTime: '08:00', time: '07:00', title: 'Pemanasan & 10 Soal PK Pagi', subtes: 'PK', targetQuestions: 10, mins: 60, load: 'heavy', doneDate: '' },
      { id: 'sch_2', startTime: '08:00', endTime: '09:00', time: '08:00', title: 'Rotasi Ringan: 10 Soal PPU', subtes: 'PPU', targetQuestions: 10, mins: 60, load: 'light', doneDate: '' },
      { id: 'sch_3', startTime: '09:15', endTime: '10:15', time: '09:15', title: 'Drill Penalaran Matematika', subtes: 'PM', targetQuestions: 10, mins: 60, load: 'heavy', doneDate: '' },
      { id: 'sch_4', startTime: '10:30', endTime: '11:30', time: '10:30', title: 'Rotasi Ringan: Reading LBE', subtes: 'LBE', targetQuestions: 10, mins: 60, load: 'light', doneDate: '' },
      { id: 'sch_5', startTime: '13:30', endTime: '14:30', time: '13:30', title: 'Logika Deduktif Penalaran Umum', subtes: 'PU', targetQuestions: 10, mins: 60, load: 'heavy', doneDate: '' },
      { id: 'sch_6', startTime: '15:30', endTime: '16:30', time: '15:30', title: 'Literasi Bahasa Indonesia', subtes: 'LBI', targetQuestions: 10, mins: 60, load: 'light', doneDate: '' },
      { id: 'sch_7', startTime: '19:30', endTime: '20:30', time: '19:30', title: 'Ejaan & Kalimat Efektif PBM', subtes: 'PBM', targetQuestions: 10, mins: 60, load: 'light', doneDate: '' }
    ];
  }

  function createDefaultState() {
    return {
      profile: {
        completed: false,
        name: '',
        avatar: 'ignis',
        targetCampus: '',
        targetMajor: '',
        statusLabel: 'Pejuang SNBT 2027'
      },
      aiConfig: {
        provider: 'auto_3tier',
        apiKey: '',
        nineRouterUrl: 'http://localhost:20128/v1',
        nineRouterKey: '',
        nineRouterModel: 'auto',
        openrouterKey: '',
        presetModel: 'gemini-3.8-flash',
        openrouterPreset: 'openrouter/free',
        customModel: '',
        mode: 'selaw',
        autoSpeak: true,
        offlineFallback: true,
        elevenLabsKey: '',
        elevenLabsModel: 'eleven_flash_v2_5',
        elevenLabsVoiceId: 'TrU3igk19A4aIUi2GAA2'
      },
      aiChatHistory: [],
      settings: {
        userName: '',
        targetDate: '2027-05-10',
        minHours: 6,
        maxHours: 8,
        focusMinutes: 25,
        breakMinutes: 5,
        targetTotalQuestions: 12000,
        dailyQuestionTarget: 50,
        muted: false,
        speechRate: 1.0,
        scheduleEndAction: 'next'
      },
      pomodoro: {
        subject: 'PK',
        consecutiveType: 'heavy',
        consecutiveCount: 0,
        lastCompletedType: null
      },
      dailyLogs: {},
      practiceLogs: [],
      studyPlan: createDefaultSchedule(),
      pinnedFormulas: [],
      errorLogs: [],
      musicPrefs: {
        activeTab: 'online',
        ambientPreset: 'brown',
        volume: 0.65,
        loopLocal: true,
        lastOnlineQuery: 'Lo-Fi Beats Study',
        savedQueue: []
      },
      arenaRecords: {
        meteorBest: 0,
        meteorMaxCombo: 0,
        meteorPlays: 0,
        sinonimBest: 0,
        sinonimMaxCombo: 0,
        sinonimPlays: 0
      },
      studyProgress: {
        masteredIds: [],
        readChapters: [],
        chapterStats: {}
      },
      flashcard: {
        dailyTarget: 20,
        masteredIds: [],
        reviewIds: [],
        cardStats: {},
        dailyCounts: {},
        lastDeckId: 'PU'
      }
    };
  }

  function mergeWithDefault(parsed) {
    const fallback = createDefaultState();
    if (!parsed || typeof parsed !== 'object') return fallback;

    const mergedProfile = Object.assign({}, fallback.profile, parsed.profile || {});
    const mergedSettings = Object.assign({}, fallback.settings, parsed.settings || {});
    if (mergedProfile.name && !mergedSettings.userName) {
      mergedSettings.userName = mergedProfile.name;
    }

    const mergedAiConfig = Object.assign({}, fallback.aiConfig, parsed.aiConfig || {});
    if (mergedAiConfig.presetModel === 'gemini-2.5-flash') {
      mergedAiConfig.presetModel = 'gemini-3.8-flash';
    } else if (mergedAiConfig.presetModel === 'gemini-2.5-pro') {
      mergedAiConfig.presetModel = 'gemini-3.8-pro';
    }
    if (!mergedAiConfig.elevenLabsVoiceId || mergedAiConfig.elevenLabsVoiceId === '21m00Tcm4TlvDq8ikWAM') {
      mergedAiConfig.elevenLabsVoiceId = 'TrU3igk19A4aIUi2GAA2';
    }

    return {
      profile: mergedProfile,
      aiConfig: mergedAiConfig,
      aiChatHistory: Array.isArray(parsed.aiChatHistory) ? parsed.aiChatHistory.slice(-50) : [],
      settings: mergedSettings,
      pomodoro: Object.assign({}, fallback.pomodoro, parsed.pomodoro || {}),
      dailyLogs: parsed.dailyLogs && typeof parsed.dailyLogs === 'object' ? parsed.dailyLogs : {},
      practiceLogs: Array.isArray(parsed.practiceLogs) ? parsed.practiceLogs : [],
      studyPlan: Array.isArray(parsed.studyPlan) && parsed.studyPlan.length > 0
        ? normalizeStudyPlan(parsed.studyPlan)
        : fallback.studyPlan,
      pinnedFormulas: Array.isArray(parsed.pinnedFormulas) ? parsed.pinnedFormulas : [],
      errorLogs: Array.isArray(parsed.errorLogs) ? parsed.errorLogs : [],
      musicPrefs: Object.assign({}, fallback.musicPrefs, parsed.musicPrefs || {}),
      arenaRecords: Object.assign({}, fallback.arenaRecords, parsed.arenaRecords || {}),
      studyProgress: {
        masteredIds: Array.isArray(parsed.studyProgress && parsed.studyProgress.masteredIds)
          ? Array.from(new Set(parsed.studyProgress.masteredIds))
          : [],
        readChapters: Array.isArray(parsed.studyProgress && parsed.studyProgress.readChapters)
          ? Array.from(new Set(parsed.studyProgress.readChapters))
          : [],
        chapterStats: (parsed.studyProgress && parsed.studyProgress.chapterStats && typeof parsed.studyProgress.chapterStats === 'object')
          ? parsed.studyProgress.chapterStats
          : {}
      },
      flashcard: {
        dailyTarget: Math.max(5, Math.min(200, Number(parsed.flashcard && parsed.flashcard.dailyTarget) || 20)),
        masteredIds: Array.isArray(parsed.flashcard && parsed.flashcard.masteredIds)
          ? Array.from(new Set(parsed.flashcard.masteredIds))
          : [],
        reviewIds: Array.isArray(parsed.flashcard && parsed.flashcard.reviewIds)
          ? Array.from(new Set(parsed.flashcard.reviewIds))
          : [],
        cardStats: (parsed.flashcard && parsed.flashcard.cardStats && typeof parsed.flashcard.cardStats === 'object')
          ? parsed.flashcard.cardStats
          : {},
        dailyCounts: (parsed.flashcard && parsed.flashcard.dailyCounts && typeof parsed.flashcard.dailyCounts === 'object')
          ? parsed.flashcard.dailyCounts
          : {},
        lastDeckId: (parsed.flashcard && parsed.flashcard.lastDeckId) || 'PU'
      }
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return mergeWithDefault(JSON.parse(raw));
      }
      // Migrate study logs from legacy key if present, but keep onboarding active so user sets profile
      const legacyRaw = localStorage.getItem(LEGACY_KEY);
      if (legacyRaw) {
        const legacy = JSON.parse(legacyRaw);
        const migrated = mergeWithDefault(legacy);
        migrated.profile.completed = false;
        return migrated;
      }
      return createDefaultState();
    } catch (e) {
      return createDefaultState();
    }
  }

  let appState = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (e) {
      // Ignore storage quota issues gracefully
    }
  }

  function getState() {
    return appState;
  }

  function getProfile() {
    return appState.profile;
  }

  function saveProfile(partial) {
    appState.profile = Object.assign({}, appState.profile, partial || {});
    if (appState.profile.name) {
      appState.settings.userName = appState.profile.name;
    }
    saveState();
    return appState.profile;
  }

  function getAiConfig() {
    return appState.aiConfig;
  }

  function saveAiConfig(partial) {
    appState.aiConfig = Object.assign({}, appState.aiConfig, partial || {});
    saveState();
    return appState.aiConfig;
  }

  function sanitizeModelId(raw) {
    return String(raw || '').trim().replace(/^models\//i, '');
  }

  function getEffectiveModelId() {
    const cfg = appState.aiConfig || {};
    const provider = cfg.provider || 'auto_3tier';
    if (provider === 'offline') return 'mentor-lokal-offline';
    if (provider === '9router') {
      return String(cfg.nineRouterModel || 'auto').trim() || 'auto';
    }
    if (provider === 'openrouter') {
      const customOr = String(cfg.customModel || '').trim();
      if (customOr) return customOr;
      return String(cfg.openrouterPreset || 'openrouter/free').trim() || 'openrouter/free';
    }
    const custom = sanitizeModelId(cfg.customModel);
    if (custom) return custom;
    return sanitizeModelId(cfg.presetModel) || 'gemini-3.8-flash';
  }

  function getAiHistory() {
    return appState.aiChatHistory || [];
  }

  function appendAiMessage(msg) {
    if (!Array.isArray(appState.aiChatHistory)) appState.aiChatHistory = [];
    appState.aiChatHistory.push(msg);
    if (appState.aiChatHistory.length > 50) {
      appState.aiChatHistory = appState.aiChatHistory.slice(-50);
    }
    saveState();
    return appState.aiChatHistory;
  }

  function clearAiHistory() {
    appState.aiChatHistory = [];
    saveState();
  }

  function getTodayLog() {
    const key = getLocalDateKey();
    if (!appState.dailyLogs[key]) {
      appState.dailyLogs[key] = { heavyMins: 0, lightMins: 0, sessions: 0 };
    }
    return appState.dailyLogs[key];
  }

  function logStudyMinutes(minutes, loadType, isPomodoroSession) {
    const mins = Math.max(1, Math.round(Number(minutes) || 0));
    const log = getTodayLog();
    if (loadType === 'heavy') {
      log.heavyMins += mins;
    } else {
      log.lightMins += mins;
    }
    if (isPomodoroSession) {
      log.sessions += 1;
    }
    saveState();
    return log;
  }

  function logPracticeSession(entry) {
    const total = Math.max(1, Math.round(Number(entry.total) || 0));
    const correct = Math.min(total, Math.max(0, Math.round(Number(entry.correct) || 0)));
    const wrong = entry.wrong !== undefined
      ? Math.min(total - correct, Math.max(0, Math.round(Number(entry.wrong) || 0)))
      : Math.max(0, total - correct);

    const record = {
      id: 'prac_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      date: entry.date || getLocalDateKey(),
      subtes: entry.subtes || 'PK',
      total,
      correct,
      wrong,
      source: (entry.source || 'Latihan Mandiri').trim()
    };
    appState.practiceLogs.unshift(record);
    saveState();
    return record;
  }

  function deletePracticeLog(id) {
    appState.practiceLogs = appState.practiceLogs.filter((p) => p.id !== id);
    saveState();
  }

  function getPracticeSummary(period) {
    const todayKey = getLocalDateKey();
    const weekSet = new Set(getCurrentWeekDates().map((d) => d.key));
    const logs = appState.practiceLogs || [];

    const filtered = logs.filter((item) => {
      if (period === 'daily') return item.date === todayKey;
      if (period === 'weekly') return weekSet.has(item.date);
      return true;
    });

    let total = 0;
    let correct = 0;
    let wrong = 0;
    const bySubtes = {};

    filtered.forEach((item) => {
      total += item.total || 0;
      correct += item.correct || 0;
      wrong += item.wrong || 0;
      if (!bySubtes[item.subtes]) {
        bySubtes[item.subtes] = { total: 0, correct: 0, wrong: 0 };
      }
      bySubtes[item.subtes].total += item.total || 0;
      bySubtes[item.subtes].correct += item.correct || 0;
      bySubtes[item.subtes].wrong += item.wrong || 0;
    });

    return { total, correct, wrong, bySubtes, logs: filtered };
  }

  function getActiveStreakDays() {
    let streak = 0;
    const now = new Date();
    for (let offset = 0; offset < 365; offset++) {
      const d = new Date(now);
      d.setDate(now.getDate() - offset);
      const key = getLocalDateKey(d);
      const entry = appState.dailyLogs[key];
      const hasMinutes = entry && (entry.heavyMins + entry.lightMins) > 0;
      const hasPractice = (appState.practiceLogs || []).some((p) => p.date === key);
      if (hasMinutes || hasPractice) {
        streak += 1;
      } else if (offset === 0) {
        continue;
      } else {
        break;
      }
    }
    return streak;
  }

  function exportBackup() {
    // Strip API keys from exported backup for safety
    const safeClone = JSON.parse(JSON.stringify(appState));
    if (safeClone.aiConfig) {
      safeClone.aiConfig.apiKey = '';
      safeClone.aiConfig.nineRouterKey = '';
      safeClone.aiConfig.openrouterKey = '';
      safeClone.aiConfig.elevenLabsKey = '';
    }
    const payload = {
      app: 'SNBT_GO_2027_PRO',
      exportedAt: new Date().toISOString(),
      data: safeClone
    };
    return JSON.stringify(payload, null, 2);
  }

  function importBackup(jsonText) {
    const parsed = JSON.parse(jsonText);
    const incoming = parsed && parsed.data ? parsed.data : parsed;
    if (!incoming || typeof incoming !== 'object' || (!incoming.settings && !incoming.profile)) {
      throw new Error('Format file backup tidak valid.');
    }
    const currentApiKey = appState.aiConfig ? appState.aiConfig.apiKey : '';
    const current9rKey = appState.aiConfig ? appState.aiConfig.nineRouterKey : '';
    const currentOrKey = appState.aiConfig ? appState.aiConfig.openrouterKey : '';
    const currentElKey = appState.aiConfig ? appState.aiConfig.elevenLabsKey : '';
    appState = mergeWithDefault(incoming);
    if (!appState.aiConfig.apiKey && currentApiKey) {
      appState.aiConfig.apiKey = currentApiKey;
    }
    if (!appState.aiConfig.nineRouterKey && current9rKey) {
      appState.aiConfig.nineRouterKey = current9rKey;
    }
    if (!appState.aiConfig.openrouterKey && currentOrKey) {
      appState.aiConfig.openrouterKey = currentOrKey;
    }
    if (!appState.aiConfig.elevenLabsKey && currentElKey) {
      appState.aiConfig.elevenLabsKey = currentElKey;
    }
    saveState();
    return appState;
  }

  function getMusicPrefs() {
    if (!appState.musicPrefs) {
      appState.musicPrefs = createDefaultState().musicPrefs;
    }
    return appState.musicPrefs;
  }

  function saveMusicPrefs(partial) {
    appState.musicPrefs = Object.assign({}, getMusicPrefs(), partial || {});
    saveState();
    return appState.musicPrefs;
  }

  function getArenaRecords() {
    if (!appState.arenaRecords) {
      appState.arenaRecords = createDefaultState().arenaRecords;
    }
    return appState.arenaRecords;
  }

  function saveArenaRecord(gameKey, score, extra) {
    const rec = getArenaRecords();
    const cleanScore = Math.max(0, Math.round(Number(score) || 0));
    const combo = Math.max(0, Math.round(Number(extra && extra.maxCombo) || 0));
    let isNewBest = false;

    if (gameKey === 'meteor') {
      const prevBest = Number(rec.meteorBest || 0);
      rec.meteorPlays = Number(rec.meteorPlays || 0) + 1;
      if (cleanScore > prevBest && cleanScore > 0) {
        rec.meteorBest = cleanScore;
        isNewBest = true;
      }
      if (combo > Number(rec.meteorMaxCombo || 0)) {
        rec.meteorMaxCombo = combo;
      }
      saveState();
      return { isNewBest, best: rec.meteorBest, prevBest, plays: rec.meteorPlays };
    }

    if (gameKey === 'sinonim') {
      const prevBest = Number(rec.sinonimBest || 0);
      rec.sinonimPlays = Number(rec.sinonimPlays || 0) + 1;
      if (cleanScore > prevBest && cleanScore > 0) {
        rec.sinonimBest = cleanScore;
        isNewBest = true;
      }
      if (combo > Number(rec.sinonimMaxCombo || 0)) {
        rec.sinonimMaxCombo = combo;
      }
      saveState();
      return { isNewBest, best: rec.sinonimBest, prevBest, plays: rec.sinonimPlays };
    }

    return { isNewBest: false, best: 0, prevBest: 0, plays: 0 };
  }

  function ensureStudyProgress() {
    if (!appState.studyProgress || typeof appState.studyProgress !== 'object') {
      appState.studyProgress = { masteredIds: [], readChapters: [], chapterStats: {} };
    }
    if (!Array.isArray(appState.studyProgress.masteredIds)) appState.studyProgress.masteredIds = [];
    if (!Array.isArray(appState.studyProgress.readChapters)) appState.studyProgress.readChapters = [];
    if (!appState.studyProgress.chapterStats || typeof appState.studyProgress.chapterStats !== 'object') {
      appState.studyProgress.chapterStats = {};
    }
    return appState.studyProgress;
  }

  function getStudyProgress() {
    return ensureStudyProgress();
  }

  function getMasteredSet() {
    const sp = ensureStudyProgress();
    return new Set(sp.masteredIds);
  }

  function markChapterRead(chapterId) {
    if (!chapterId) return;
    const sp = ensureStudyProgress();
    if (!sp.readChapters.includes(chapterId)) {
      sp.readChapters.push(chapterId);
      saveState();
    }
  }

  function recordQuestionOutcome(questionId, subtes, bab, isCorrect) {
    const sp = ensureStudyProgress();
    let newlyMastered = false;
    if (questionId && isCorrect && !sp.masteredIds.includes(questionId)) {
      sp.masteredIds.push(questionId);
      newlyMastered = true;
    }
    if (subtes && bab) {
      const key = `${subtes}::${bab}`;
      if (!sp.chapterStats[key]) {
        sp.chapterStats[key] = { attempts: 0, correct: 0 };
      }
      sp.chapterStats[key].attempts += 1;
      if (isCorrect) sp.chapterStats[key].correct += 1;
    }
    saveState();
    return newlyMastered;
  }

  function ensureFlashcardState() {
    if (!appState.flashcard || typeof appState.flashcard !== 'object') {
      appState.flashcard = createDefaultState().flashcard;
    }
    const fc = appState.flashcard;
    if (!Number.isFinite(Number(fc.dailyTarget)) || Number(fc.dailyTarget) < 5) fc.dailyTarget = 20;
    if (!Array.isArray(fc.masteredIds)) fc.masteredIds = [];
    if (!Array.isArray(fc.reviewIds)) fc.reviewIds = [];
    if (!fc.cardStats || typeof fc.cardStats !== 'object') fc.cardStats = {};
    if (!fc.dailyCounts || typeof fc.dailyCounts !== 'object') fc.dailyCounts = {};
    if (!fc.lastDeckId) fc.lastDeckId = 'PU';
    return fc;
  }

  function getFlashcardState() {
    return ensureFlashcardState();
  }

  function saveFlashcardState(partial) {
    const fc = ensureFlashcardState();
    Object.assign(fc, partial || {});
    saveState();
    return fc;
  }

  function resetFlashcardProgress() {
    const prevTarget = ensureFlashcardState().dailyTarget || 20;
    appState.flashcard = {
      dailyTarget: prevTarget,
      masteredIds: [],
      reviewIds: [],
      cardStats: {},
      dailyCounts: {},
      lastDeckId: 'PU'
    };
    saveState();
    return appState.flashcard;
  }

  function getFlashcardStreakDays() {
    const fc = ensureFlashcardState();
    const counts = fc.dailyCounts || {};
    let streak = 0;
    const now = new Date();
    for (let offset = 0; offset < 365; offset++) {
      const d = new Date(now);
      d.setDate(now.getDate() - offset);
      const key = getLocalDateKey(d);
      if (Number(counts[key] || 0) > 0) {
        streak += 1;
      } else if (offset === 0) {
        continue;
      } else {
        break;
      }
    }
    return streak;
  }

  global.HudStorage = {
    getLocalDateKey,
    getCurrentWeekDates,
    timeStrToMins,
    minsToTimeStr,
    computeBlockMins,
    normalizeStudyPlan,
    createDefaultSchedule,
    getState,
    saveState,
    getProfile,
    saveProfile,
    getAiConfig,
    saveAiConfig,
    getEffectiveModelId,
    getAiHistory,
    appendAiMessage,
    clearAiHistory,
    getMusicPrefs,
    saveMusicPrefs,
    getArenaRecords,
    saveArenaRecord,
    getStudyProgress,
    getMasteredSet,
    markChapterRead,
    recordQuestionOutcome,
    getFlashcardState,
    saveFlashcardState,
    resetFlashcardProgress,
    getFlashcardStreakDays,
    getTodayLog,
    logStudyMinutes,
    logPracticeSession,
    deletePracticeLog,
    getPracticeSummary,
    getActiveStreakDays,
    exportBackup,
    importBackup
  };
})(window);
