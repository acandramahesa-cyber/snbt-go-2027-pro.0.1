/* ==========================================================================
   js/aibubble.js — Floating AI Bubble Kontekstual (Mini Chat Drawer + TTS)
   - Muncul melayang di pojok kanan bawah saat user membuka Materi, Latsol Bab,
     Mode Drilling, atau Latihan Soal Subtes (Quiz).
   - Otomatis menyuntikkan konteks tersembunyi (teks materi bab / soal + opsi)
     ke API Gemini (BYOK) / 3-Tier AI Mentor tanpa meninggalkan layar belajar!
   - Mendukung Avatar Maskot Api 6-State + Suara TTS (Selaw / Keras / Lantam / Ciut).
   ========================================================================== */

(function (global) {
  'use strict';

  // Tampilkan Floating AI Bubble di seluruh halaman belajar & dashboard (kecuali halaman penuh AI Mentor & game canvas aktif)
  const HIDDEN_VIEWS = new Set(['mentor', 'meteor', 'sinonim']);

  let currentView = 'home';
  let drawerOpen = false;
  let bubbleBusy = false;
  let bubbleAvatarState = 'POLOS';
  let lastContextKey = '';
  let miniMessages = [];
  let settleTimer = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getActiveContext() {
    return global.HudStudyContext || { active: false };
  }

  function setBubbleAvatar(state) {
    bubbleAvatarState = state || 'POLOS';
    if (!global.HudAiMentor || typeof global.HudAiMentor.renderAvatarSvg !== 'function') return;

    const fabIcon = document.getElementById('ai-fab-mascot');
    if (fabIcon) {
      fabIcon.innerHTML = global.HudAiMentor.renderAvatarSvg(bubbleAvatarState, 'fab');
    }

    const drawerStage = document.getElementById('ab-avatar-stage');
    if (drawerStage) {
      drawerStage.innerHTML = global.HudAiMentor.renderAvatarSvg(bubbleAvatarState, 'abd');
      drawerStage.classList.toggle('is-speaking', bubbleAvatarState === 'BICARA');
    }

    const emoPill = document.getElementById('ab-emotion-pill');
    if (emoPill && global.HudAiMentor.EMOTION_META) {
      const meta = global.HudAiMentor.EMOTION_META[bubbleAvatarState] || global.HudAiMentor.EMOTION_META.POLOS;
      emoPill.textContent = meta.label;
      emoPill.className = `mentor-emotion-pill ${meta.pillClass}`;
    }
  }

  function scheduleBubblePolos(ms) {
    if (settleTimer) clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      settleTimer = null;
      if (!bubbleBusy && !(global.HudGoSpeak && global.HudGoSpeak.isSpeaking())) {
        const cfg = global.HudStorage.getAiConfig() || {};
        const idle = cfg.mode === 'lantam' ? 'MARAH' : 'POLOS';
        setBubbleAvatar(idle);
      }
    }, ms || 2800);
  }

  function syncBubbleHeaderUI() {
    const cfg = global.HudStorage.getAiConfig() || {};
    const modeId = cfg.mode || 'selaw';

    document.querySelectorAll('.js-ab-mode').forEach((btn) => {
      const active = btn.dataset.mode === modeId;
      btn.classList.toggle('active', active);
    });

    const speakBtn = document.getElementById('btn-ab-autospeak');
    const ic = global.HudIcons || {};
    if (speakBtn) {
      const on = cfg.autoSpeak !== false;
      speakBtn.innerHTML = on
        ? `${ic.volume || ''} Suara: ON`
        : `${ic.volumeOff || ''} Suara: OFF`;
      speakBtn.classList.toggle('active-gold', on);
    }

    const ctx = getActiveContext();
    const ctxBadge = document.getElementById('ab-context-badge');
    if (ctxBadge) {
      if (ctx && ctx.active) {
        const icon = ctx.type === 'materi' ? `${ic.book || ''} Materi Aktif:` : `${ic.fileText || ''} Soal Aktif:`;
        ctxBadge.innerHTML = `<strong>${icon}</strong> ${escapeHtml(ctx.badgeLabel || ctx.title || ctx.bab || ctx.subtes || 'Belajar SNBT')}`;
      } else {
        ctxBadge.innerHTML = `<strong>${ic.bulb || ''} Konteks Belajar:</strong> Pilih bab atau buka soal untuk diskusi spesifik`;
      }
    }

    renderQuickChips(ctx);
  }

  function renderQuickChips(ctx) {
    const wrap = document.getElementById('ab-quick-chips');
    if (!wrap) return;

    let chips = [];
    if (ctx && ctx.active && ctx.type === 'materi') {
      chips = [
        { label: 'Analogi Gampang', prompt: 'Jelasin inti konsep & rumus bab ini pakai analogi sehari-hari yang gampang diingat dong!' },
        { label: 'Trik Cepat & Jebakan', prompt: 'Apa trik tercepat dan jebakan paling sering keluar di SNBT untuk bab ini?' },
        { label: 'Contoh Soal Kilat', prompt: 'Buatkan 1 latihan kilat singkat dari materi bab ini beserta cara cepat menjawabnya!' }
      ];
    } else if (ctx && ctx.active && ctx.type === 'soal') {
      if (ctx.answered) {
        chips = [
          { label: 'Bedah Langkah Cepat', prompt: 'Jelasin langkah paling cepat menyelesaikan soal ini biar hemat waktu di UTBK!' },
          { label: 'Kenapa Opsi Lain Salah?', prompt: 'Kenapa opsi pengecoh lainnya salah? Jelasin letak jebakannya dong.' },
          { label: 'Rumus Inti Soal Ini', prompt: 'Apa konsep atau rumus inti yang wajib aku hafal dari soal ini?' }
        ];
      } else {
        chips = [
          { label: 'Petunjuk Langkah Pertama', prompt: 'Kasih petunjuk langkah pertamanya aja dong tanpa bocorin kunci jawaban!' },
          { label: 'Jelasin Rumus/Konsepnya', prompt: 'Konsep atau rumus bagian mana yang dipakai buat ngerjain soal ini?' },
          { label: 'Cara Eliminasi Opsi', prompt: 'Gimana cara mengeliminasi opsi pengecoh di soal ini dengan cepat?' }
        ];
      }
    } else {
      chips = [
        { label: 'Urutan Belajar Efektif', prompt: 'Subtes dan bab apa yang paling strategis dipelajari duluan hari ini?' },
        { label: 'Tips Anti Panik Soal Panjang', prompt: 'Kasih trik membaca cepat wacana panjang LBI & LBE biar nggak kehabisan waktu!' }
      ];
    }

    wrap.innerHTML = chips
      .map((c) => `<button type="button" class="ab-chip js-ab-chip" data-prompt="${escapeHtml(c.prompt)}">${escapeHtml(c.label)}</button>`)
      .join('');
  }

  function renderMessages() {
    const listEl = document.getElementById('ab-chat-list');
    if (!listEl) return;

    const ctx = getActiveContext();
    const ic = global.HudIcons || {};
    if (miniMessages.length === 0) {
      const ctxHint = ctx && ctx.active
        ? (ctx.type === 'materi'
            ? `Aku sudah membaca materi **${ctx.bab}** (${ctx.subtes}) yang sedang kamu buka. Bingung di rumus atau contohnya? Langsung tanya aja!`
            : `Aku sedang melihat **Soal ${ctx.questionId || ctx.subtes}** (${ctx.bab}) di layarmu. Mau minta *petunjuk langkah pertama* atau penjelasan rumus?`)
        : 'Pilih bab materi atau mulai soal latihan—aku otomatis membaca konteks layarmu agar kamu bisa tanya bagian mana pun secara instan!';

      const formattedHint = global.HudAiMentor && global.HudAiMentor.formatChatText
        ? global.HudAiMentor.formatChatText(ctxHint)
        : escapeHtml(ctxHint);

      listEl.innerHTML = `
        <div class="ab-welcome-box">
          <div class="ab-welcome-title">${ic.zap || ''} Asisten Kontekstual Siap Bantu</div>
          <div class="ab-welcome-sub">${formattedHint}</div>
        </div>
      `;
      return;
    }

    listEl.innerHTML = miniMessages
      .map((m) => {
        const isUser = m.role === 'user';
        const formatted = global.HudAiMentor && global.HudAiMentor.formatChatText
          ? global.HudAiMentor.formatChatText(m.cleanText || m.text)
          : escapeHtml(m.cleanText || m.text);
        const speakBtn = !isUser
          ? `<button type="button" class="btn-chat-speak js-ab-replay" data-id="${escapeHtml(m.id)}">${ic.volume || ''} Dengar</button>`
          : '';
        return `
          <div class="chat-row ${isUser ? 'is-user' : 'is-ai'}">
            <div class="chat-bubble ${isUser ? 'bubble-user' : 'bubble-ai'} ab-bubble">
              ${!isUser ? `<div class="chat-bubble-meta"><span class="ab-role-tag">AI Tutor (${escapeHtml((m.mode || 'selaw').toUpperCase())})</span>${speakBtn}</div>` : ''}
              <div class="chat-bubble-text">${formatted}</div>
            </div>
          </div>
        `;
      })
      .join('');

    listEl.scrollTop = listEl.scrollHeight;
  }

  function syncVisibility() {
    const fab = document.getElementById('contextual-ai-fab');
    if (!fab) return;

    const shouldShow = !HIDDEN_VIEWS.has(currentView);
    fab.classList.toggle('hidden', !shouldShow);

    const ctx = getActiveContext();
    const fabLabel = document.getElementById('ai-fab-label');
    if (fabLabel && ctx && ctx.active) {
      fabLabel.textContent = ctx.type === 'materi' ? 'Tanya Materi' : 'Tanya Soal';
    } else if (fabLabel) {
      fabLabel.textContent = 'Tanya AI';
    }

    const nextKey = ctx && ctx.active ? `${ctx.type}:${ctx.questionId || ctx.chapterId || ctx.bab}` : 'idle';
    if (nextKey !== lastContextKey) {
      lastContextKey = nextKey;
      syncBubbleHeaderUI();
      if (miniMessages.length === 0) renderMessages();
    }

    if (!shouldShow && drawerOpen) {
      closeDrawer();
    }
  }

  function onViewChanged(viewName) {
    currentView = viewName || 'home';
    syncVisibility();
  }

  function notifyContextUpdated() {
    syncBubbleHeaderUI();
    syncVisibility();
    if (drawerOpen && miniMessages.length === 0) {
      renderMessages();
    }
  }

  function openDrawer(prefillPrompt) {
    const backdrop = document.getElementById('ai-bubble-drawer');
    if (!backdrop) return;
    drawerOpen = true;
    backdrop.classList.remove('hidden');

    const cfg = global.HudStorage.getAiConfig() || {};
    setBubbleAvatar(cfg.mode === 'lantam' ? 'MARAH' : 'POLOS');
    syncBubbleHeaderUI();
    renderMessages();

    const input = document.getElementById('ab-chat-input');
    if (input) {
      if (prefillPrompt) {
        input.value = prefillPrompt;
      }
      setTimeout(() => input.focus(), 60);
    }
  }

  function closeDrawer() {
    const backdrop = document.getElementById('ai-bubble-drawer');
    if (!backdrop) return;
    drawerOpen = false;
    backdrop.classList.add('hidden');
  }

  async function sendBubblePrompt(rawPrompt) {
    const text = String(rawPrompt || '').trim();
    if (!text || bubbleBusy || !global.HudAiMentor) return;

    const ctx = getActiveContext();
    const cfg = global.HudStorage.getAiConfig() || {};
    const historySnapshot = miniMessages.slice(-6);

    miniMessages.push({
      id: 'abu_' + Date.now(),
      role: 'user',
      text,
      cleanText: text
    });
    renderMessages();

    const input = document.getElementById('ab-chat-input');
    if (input) input.value = '';

    const sendBtn = document.getElementById('btn-ab-send');
    if (sendBtn) {
      sendBtn.disabled = true;
      sendBtn.textContent = '...';
    }

    bubbleBusy = true;
    const isCiut = global.HudAiMentor.detectCiutTrigger(text);
    setBubbleAvatar(isCiut ? 'CIUT' : 'MIKIR');

    try {
      const res = await global.HudAiMentor.askContextualQuestion(text, ctx, historySnapshot);
      const msgObj = {
        id: 'abm_' + Date.now(),
        role: 'model',
        text: res.rawText,
        cleanText: res.cleanText,
        emotion: res.emotion,
        avatarState: res.avatarState,
        mode: res.modeId
      };
      miniMessages.push(msgObj);
      if (miniMessages.length > 24) miniMessages = miniMessages.slice(-24);

      setBubbleAvatar(res.avatarState);
      renderMessages();

      if (cfg.autoSpeak !== false) {
        global.HudAiMentor.speakCustomWithPersona(res.cleanText, res.modeId, res.emotion, msgObj.id, {
          onStart: () => setBubbleAvatar('BICARA'),
          onEnd: () => {
            setBubbleAvatar(res.avatarState);
            scheduleBubblePolos(2800);
          }
        });
      } else {
        scheduleBubblePolos(3000);
      }
    } catch (err) {
      const fallbackText = (ctx && ctx.active && ctx.tipText)
        ? `Coba perhatikan petunjuk utama ini dulu ya:\n${ctx.tipText}`
        : 'Yuk sebutkan bagian materi atau langkah soal yang ingin kamu tanyakan, kita bahas pelan-pelan!';
      miniMessages.push({
        id: 'abe_' + Date.now(),
        role: 'model',
        text: fallbackText,
        cleanText: fallbackText,
        emotion: 'POLOS',
        avatarState: 'POLOS',
        mode: cfg.mode || 'selaw'
      });
      setBubbleAvatar('POLOS');
      renderMessages();
    } finally {
      bubbleBusy = false;
      if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.textContent = 'Tanya';
      }
    }
  }

  function init() {
    const fab = document.getElementById('contextual-ai-fab');
    const closeBtn = document.getElementById('btn-ab-close');
    const clearBtn = document.getElementById('btn-ab-clear');
    const backdrop = document.getElementById('ai-bubble-drawer');
    const form = document.getElementById('ab-chat-form');
    const input = document.getElementById('ab-chat-input');
    const chipsWrap = document.getElementById('ab-quick-chips');
    const chatList = document.getElementById('ab-chat-list');
    const speakToggle = document.getElementById('btn-ab-autospeak');

    const cfg = global.HudStorage.getAiConfig() || {};
    setBubbleAvatar(cfg.mode === 'lantam' ? 'MARAH' : 'POLOS');

    if (fab) {
      fab.addEventListener('click', () => {
        if (drawerOpen) closeDrawer();
        else openDrawer();
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', closeDrawer);
    }

    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeDrawer();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (global.HudGoSpeak) global.HudGoSpeak.stop();
        miniMessages = [];
        renderMessages();
      });
    }

    document.querySelectorAll('.js-ab-mode').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = btn.dataset.mode;
        if (!m) return;
        global.HudStorage.saveAiConfig({ mode: m });
        if (global.HudAiMentor && typeof global.HudAiMentor.syncModeUI === 'function') {
          global.HudAiMentor.syncModeUI();
        }
        setBubbleAvatar(m === 'lantam' ? 'MARAH' : 'POLOS');
        syncBubbleHeaderUI();
      });
    });

    if (speakToggle) {
      speakToggle.addEventListener('click', () => {
        const cur = global.HudStorage.getAiConfig() || {};
        global.HudStorage.saveAiConfig({ autoSpeak: cur.autoSpeak === false });
        if (global.HudAiMentor && typeof global.HudAiMentor.syncModeUI === 'function') {
          global.HudAiMentor.syncModeUI();
        }
        syncBubbleHeaderUI();
      });
    }

    if (form && input) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        sendBubblePrompt(input.value);
      });
    }

    if (chipsWrap) {
      chipsWrap.addEventListener('click', (e) => {
        const chip = e.target.closest('.js-ab-chip');
        if (!chip) return;
        sendBubblePrompt(chip.dataset.prompt || '');
      });
    }

    if (chatList) {
      chatList.addEventListener('click', (e) => {
        const replay = e.target.closest('.js-ab-replay');
        if (!replay) return;
        const found = miniMessages.find((m) => m.id === replay.dataset.id);
        if (found && global.HudAiMentor) {
          global.HudAiMentor.speakCustomWithPersona(found.cleanText || found.text, found.mode || 'selaw', found.emotion || 'SELAW', found.id, {
            onStart: () => setBubbleAvatar('BICARA'),
            onEnd: () => {
              setBubbleAvatar(found.avatarState || 'POLOS');
              scheduleBubblePolos(2800);
            }
          });
        }
      });
    }

    syncVisibility();
  }

  global.HudAiBubble = {
    init,
    openDrawer,
    closeDrawer,
    onViewChanged,
    syncVisibility,
    notifyContextUpdated
  };
})(window);
