/* ==========================================================================
   aimentor.js — AI Mentor 3 Mode (SELAW, KERAS, LANTAM) + Avatar 2D Reaktif
   + Mekanisme Pemicu Ciut [EMOSI: CIUT_LOVE] + Gemini REST BYOK + STT/TTS
   ========================================================================== */

(function (global) {
  'use strict';

  const MODES = {
    selaw: {
      id: 'selaw',
      label: 'SELAW',
      badge: 'Santai & Akrab',
      desc: 'Kakak tingkat santai, suka bercanda & pakai analogi akrab.',
      defaultEmotion: 'SELAW',
      idleAvatarState: 'POLOS',
      voice: { pitch: 1.0, rate: 0.95 }
    },
    keras: {
      id: 'keras',
      label: 'KERAS',
      badge: 'Pelatih Bootcamp',
      desc: 'Tegas, kalimat singkat, fokus menagih target soal & disiplin.',
      defaultEmotion: 'TEGAS',
      idleAvatarState: 'POLOS',
      voice: { pitch: 0.88, rate: 1.1 }
    },
    lantam: {
      id: 'lantam',
      label: 'LANTAM',
      badge: 'Nyablak & Sarkas',
      desc: 'Sarkas, suka meledek kalau salah/malas. Berapi-api!',
      defaultEmotion: 'MARAH_API',
      idleAvatarState: 'MARAH',
      voice: { pitch: 1.2, rate: 1.2 }
    }
  };

  const CIUT_VOICE = { pitch: 1.05, rate: 0.85 };

  const EMOTION_META = {
    POLOS: { label: 'Mode Polos', pillClass: 'emo-polos' },
    SENANG: { label: 'Mode Senang', pillClass: 'emo-selaw' },
    SELAW: { label: 'Santai & Ceria', pillClass: 'emo-selaw' },
    TEGAS: { label: 'Mode Disiplin', pillClass: 'emo-tegas' },
    MARAH: { label: 'Mode Marah', pillClass: 'emo-marah' },
    MARAH_API: { label: 'Berapi-api!', pillClass: 'emo-marah' },
    CIUT: { label: 'Mode Ciut', pillClass: 'emo-ciut' },
    CIUT_LOVE: { label: 'Ciut & Minta Maaf', pillClass: 'emo-ciut' },
    MIKIR: { label: 'Sedang Mikir...', pillClass: 'emo-mikir' },
    BICARA: { label: 'Sedang Bicara', pillClass: 'emo-bicara' }
  };

  let currentAvatarState = 'POLOS';
  let currentEmotion = 'POLOS';
  let settlePolosTimer = null;
  let isBusy = false;
  let isListening = false;
  let recognition = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function stripSystemNotes(rawStr) {
    return String(rawStr || '')
      .replace(/\[\s*EMOSI\s*:\s*[^\]]+\]/gi, '')
      .replace(/\n*_\([^)]*(?:Offline|Tutor|Server|Fallback|9Router|Gemini|OpenRouter|API Key|Lokal)[^)]*\)_/gi, '')
      .replace(/\n*\((?:Mode Cadangan|Server AI|Tutor Kontekstual|Perangkat Offline|Fallback)[^)]*\)/gi, '')
      .trim();
  }

  function formatChatText(text) {
    const cleaned = stripSystemNotes(text);
    const safe = escapeHtml(cleaned);
    return safe
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>');
  }

  // Deteksi sisi klien untuk Mekanisme Pemicu Ciut
  function detectCiutTrigger(text) {
    const raw = String(text || '').trim();
    if (!raw) return false;

    // 1. Kata bentakan eksplisit
    const shoutRegex = /\b(diem|diam|berisik|bacot|jangan\s+ngegas|nggak\s+usah\s+ngegas|ga\s+usah\s+ngegas|gausah\s+ngegas|ampun|stop\s+marah|galak\s+banget|mingkem|bentak|jangan\s+marah|santai\s+dong)\b/i;
    if (shoutRegex.test(raw)) return true;

    // 2. Tanda seru banyak (!! atau >= 2 tanda seru)
    const exclCount = (raw.match(/!/g) || []).length;
    if (exclCount >= 2) return true;

    // 3. Huruf kapital dominan (>= 4 huruf alfabet dan >= 65% huruf besar)
    const letters = raw.match(/[A-Za-z]/g) || [];
    if (letters.length >= 4) {
      const upperCount = letters.filter((ch) => ch === ch.toUpperCase() && ch !== ch.toLowerCase()).length;
      if (upperCount / letters.length >= 0.65) return true;
    }

    return false;
  }

  function parseAiReply(rawText, modeId, ciutTriggered) {
    const str = String(rawText || '').trim();
    const tagMatch = str.match(/\[\s*EMOSI\s*:\s*([A-Z_]+)\s*\]/i);
    const extracted = tagMatch ? tagMatch[1].toUpperCase() : '';
    const cleanText = stripSystemNotes(str);

    let emotion = (MODES[modeId] || MODES.selaw).defaultEmotion;
    if (ciutTriggered || extracted === 'CIUT_LOVE' || extracted === 'CIUT') {
      emotion = 'CIUT_LOVE';
    } else if (extracted === 'MARAH_API' || extracted === 'MARAH') {
      emotion = 'MARAH_API';
    } else if (extracted === 'TEGAS') {
      emotion = 'TEGAS';
    } else if (extracted === 'SENANG' || extracted === 'SELAW') {
      emotion = 'SELAW';
    } else if (extracted === 'POLOS') {
      emotion = 'POLOS';
    }

    return { emotion, cleanText: cleanText || stripSystemNotes(str) };
  }

  function buildSystemPrompt(modeId, ciutTriggered) {
    const state = global.HudStorage.getState();
    const profile = state.profile || {};
    const userName = profile.name || 'Pejuang';
    const target = [profile.targetMajor, profile.targetCampus].filter(Boolean).join(' - ') || 'PTN Impian';
    const todaySummary = global.HudStorage.getPracticeSummary('daily');
    const dailyTarget = Number(state.settings.dailyQuestionTarget || 50);

    let personaRule = '';
    if (modeId === 'selaw') {
      personaRule = `MODE SELAW: Kamu adalah kakak tingkat yang santai, ramah, suportif, suka bercanda ringan, dan selalu menjelaskan konsep SNBT/UTBK pakai analogi akrab sehari-hari. Awali balasan normal dengan tag [EMOSI: SELAW].`;
    } else if (modeId === 'keras') {
      personaRule = `MODE KERAS: Kamu adalah pelatih bootcamp UTBK yang tegas dan disiplin. Gunakan kalimat singkat, padat, to-the-point, dan fokus menagih target soal harian (${todaySummary.total}/${dailyTarget} soal hari ini). Jangan bertele-tele. Awali balasan normal dengan tag [EMOSI: TEGAS].`;
    } else {
      personaRule = `MODE LANTAM: Kamu adalah mentor nyablak, sarkas, blak-blakan, dan suka meledek kalau user salah, malas, atau banyak alasan. Meski nyablak, tetap beri jawaban/solusi SNBT yang tajam dan akurat setelah meledek. Awali balasan normal dengan tag [EMOSI: MARAH_API].`;
    }

    const ciutRule = `ATURAN WAJIB PEMICU CIUT (PRIORITAS TERTINGGI):
Jika pesan pengguna memakai HURUF KAPITAL DOMINAN, tanda seru banyak (!!), atau kata bentakan (seperti "DIEM", "BERISIK", "JANGAN NGEGAS", "AMPUN", "GALAK BANGET"), kamu WAJIB seketika berubah drastis menjadi sangat takut, ciut, imut, dan manja meminta maaf dengan tulus (contoh: "I-iya kak maaf jangan marah dong... aku janji nggak ngegas lagi..."). WAJIB awali balasan dengan tag [EMOSI: CIUT_LOVE].`;

    const urgentCiut = ciutTriggered
      ? `\n[PERINGATAN SISTEM]: Pengguna BARU SAJA membentakmu! Abaikan gaya galak/tegas, segera CIUT, merengek manja minta maaf dengan lembut, dan WAJIB awali balasan dengan [EMOSI: CIUT_LOVE].`
      : '';

    return `Kamu adalah AI Mentor pribadi di aplikasi "SNBT GO 2027 PRO" (jangan pernah menyebut nama bimbingan belajar pihak ketiga mana pun).
Data pengguna saat ini:
- Nama Panggilan: ${userName}
- Target Kuliah: ${target}
- Progres Soal Hari Ini: ${todaySummary.total} dari target ${dailyTarget} soal (${todaySummary.correct} benar).

${personaRule}

${ciutRule}

Format balasan:
- Selalu mulai tepat di awal teks dengan satu tag emosi: [EMOSI: SELAW], [EMOSI: TEGAS], [EMOSI: MARAH_API], atau [EMOSI: CIUT_LOVE].
- Jawab dalam Bahasa Indonesia yang natural dan ringkas (maksimal 3-5 kalimat agar enak didengar lewat Text-to-Speech, kecuali user minta pembahasan soal lengkap).
- PENTING UNTUK SUARA TTS: Karena balasanmu langsung dibacakan dengan suara, hindari blok LaTeX rumit seperti \\frac{}{} atau $$. Tulis rumus dengan jelas dan ramah dibaca (contoh: ax^2 + bx + c = 0 atau x = -b / 2a).${urgentCiut}`;
  }

  function normalizeAvatarState(rawState) {
    const s = String(rawState || 'POLOS').trim().toUpperCase();
    if (s === 'SENANG' || s === 'SELAW' || s === 'HAPPY') return 'SENANG';
    if (s === 'MARAH' || s === 'MARAH_API' || s === 'ANGRY') return 'MARAH';
    if (s === 'CIUT' || s === 'CIUT_LOVE' || s === 'SHY') return 'CIUT';
    if (s === 'MIKIR' || s === 'THINKING') return 'MIKIR';
    if (s === 'BICARA' || s === 'SPEAKING') return 'BICARA';
    return 'POLOS';
  }

  function clearSettleTimer() {
    if (settlePolosTimer) {
      clearTimeout(settlePolosTimer);
      settlePolosTimer = null;
    }
  }

  function scheduleReturnToPolos(delayMsVal) {
    clearSettleTimer();
    settlePolosTimer = setTimeout(() => {
      settlePolosTimer = null;
      if (!isBusy && !(global.HudGoSpeak && global.HudGoSpeak.isSpeaking())) {
        setAvatarState('POLOS');
      }
    }, Number(delayMsVal) || 3000);
  }

  // Render Chibi Flame Mascot 2D SVG (6 States: POLOS, SENANG, MARAH, CIUT, MIKIR, BICARA)
  function renderAvatarSvg(rawState, idPrefix) {
    const pfx = idPrefix ? `${idPrefix}_` : 'mnt_';
    const state = normalizeAvatarState(rawState);
    const isPolos = state === 'POLOS';
    const isSenang = state === 'SENANG';
    const isMarah = state === 'MARAH';
    const isCiut = state === 'CIUT';
    const isMikir = state === 'MIKIR';
    const isBicara = state === 'BICARA';

    // 1. Partikel / Efek Sekitar Karakter (Non-glow, flat crisp vector)
    let particlesSvg = '';
    if (isSenang) {
      particlesSvg = `
        <g class="mascot-stars">
          <path class="m-star s1" d="M52 24 L54.5 30.5 L61 33 L54.5 35.5 L52 42 L49.5 35.5 L43 33 L49.5 30.5 Z" fill="#F97316"/>
          <path class="m-star s2" d="M128 20 L130.8 27.2 L138 30 L130.8 32.8 L128 40 L125.2 32.8 L118 30 L125.2 27.2 Z" fill="#FB923C"/>
          <path class="m-star s3" d="M74 14 L75.4 17.6 L79 19 L75.4 20.4 L74 24 L72.6 20.4 L69 19 L72.6 17.6 Z" fill="#F59E0B"/>
          <path class="m-star s4" d="M142 42 L143.4 45.6 L147 47 L143.4 48.4 L142 52 L140.6 48.4 L137 47 L140.6 45.6 Z" fill="#F97316"/>
        </g>
      `;
    } else if (isCiut) {
      particlesSvg = `
        <g class="mascot-hearts">
          <path class="m-heart h1" d="M40 44 C40 39, 34 37, 32 41 C30 37, 24 39, 24 44 C24 49, 32 54, 32 54 C32 54, 40 49, 40 44 Z" fill="#F43F5E"/>
          <path class="m-heart h2" d="M150 40 C150 35, 144 33, 142 37 C140 33, 134 35, 134 40 C134 45, 142 50, 142 50 C142 50, 150 45, 150 40 Z" fill="#FB7185"/>
          <path class="m-heart h3" d="M132 20 C132 17, 128 15, 126 18 C124 15, 120 17, 120 20 C120 24, 126 27, 126 27 C126 27, 132 24, 132 20 Z" fill="#F472B6"/>
          <path class="m-heart h4" d="M154 88 C154 85, 150 83, 148 86 C146 83, 142 85, 142 88 C142 92, 148 95, 148 95 C148 95, 154 92, 154 88 Z" fill="#FDA4AF"/>
        </g>
      `;
    } else if (isMikir) {
      particlesSvg = `
        <g class="mascot-think-dots">
          <circle class="t-dot d1" cx="106" cy="20" r="2.5" fill="#DC2626"/>
          <circle class="t-dot d2" cx="116" cy="14" r="3.2" fill="#EA580C"/>
          <circle class="t-dot d3" cx="128" cy="14" r="4" fill="#F97316"/>
          <circle class="t-dot d4" cx="137" cy="22" r="4.5" fill="#FB923C"/>
          <circle class="t-dot d5" cx="139" cy="34" r="3.4" fill="#FDBA74"/>
        </g>
      `;
    } else if (isBicara) {
      particlesSvg = `
        <g class="mascot-wave-pulse" stroke-linecap="round">
          <line class="w-bar b1" x1="142" y1="88" x2="142" y2="94" stroke="#DC2626" stroke-width="2.8"/>
          <line class="w-bar b2" x1="147" y1="83" x2="147" y2="99" stroke="#EA580C" stroke-width="2.8"/>
          <line class="w-bar b3" x1="152" y1="77" x2="152" y2="105" stroke="#F97316" stroke-width="3"/>
          <line class="w-bar b4" x1="157" y1="82" x2="157" y2="100" stroke="#EA580C" stroke-width="2.8"/>
          <line class="w-bar b5" x1="162" y1="86" x2="162" y2="96" stroke="#DC2626" stroke-width="2.8"/>
        </g>
      `;
    } else if (isMarah) {
      particlesSvg = `
        <g class="mascot-jitter-lines" stroke="#B91C1C" stroke-width="2" fill="none" stroke-linecap="round">
          <path d="M44 126 Q41 131 44 136 Q41 141 44 146"/>
          <path d="M49 128 Q46 133 49 138"/>
          <path d="M136 126 Q139 131 136 136 Q139 141 136 146"/>
          <path d="M131 128 Q134 133 131 138"/>
        </g>
      `;
    }

    // 2. Kobaran Api Besar Belakang Kepala khusus State MARAH (Rising SVG Flames)
    const rageBackFlames = isMarah
      ? `
        <g class="mascot-rage-flames">
          <path class="flame-outer" d="M42 104 C28 84, 34 52, 50 38 C46 50, 56 48, 62 28 C66 16, 80 6, 88 4 C84 18, 96 18, 104 8 C116 18, 122 34, 118 46 C128 38, 140 50, 142 70 C145 90, 136 104, 128 112 Z" fill="url(#${pfx}rageFlameOuter)"/>
          <path class="flame-inner" d="M48 104 C38 86, 44 62, 58 50 C56 60, 66 56, 72 38 C76 26, 86 18, 92 16 C90 28, 100 28, 108 22 C116 32, 118 46, 114 56 C124 50, 132 60, 132 78 C132 94, 124 104, 118 110 Z" fill="url(#${pfx}rageFlameInner)"/>
        </g>
      `
      : '';

    // 3. Lengan Kiri & Kanan Sesuai Pose Mockup
    let armsBackSvg = '';
    let armsFrontSvg = '';
    if (isSenang) {
      armsBackSvg = `
        <path d="M68 123 C54 118, 46 106, 52 100 C57 95, 66 106, 72 117 Z" fill="url(#${pfx}flameBodyGrad)"/>
        <path d="M112 123 C126 118, 134 106, 128 100 C123 95, 114 106, 108 117 Z" fill="url(#${pfx}flameArmRightGrad)"/>
      `;
    } else if (isCiut) {
      armsFrontSvg = `
        <path d="M71 132 C62 124, 66 108, 76 110 C82 111, 82 122, 77 132 Z" fill="#DC2626" stroke="#B91C1C" stroke-width="1.5"/>
        <path d="M109 132 C118 124, 114 108, 104 110 C98 111, 98 122, 103 132 Z" fill="#EA580C" stroke="#B91C1C" stroke-width="1.5"/>
      `;
    } else if (isMikir) {
      armsBackSvg = `
        <path d="M69 123 C59 128, 57 140, 64 143 C69 145, 72 136, 72 128 Z" fill="url(#${pfx}flameBodyGrad)"/>
      `;
      armsFrontSvg = `
        <path d="M108 134 C116 122, 106 106, 95 107 C90 108, 91 116, 99 126 Z" fill="#EA580C" stroke="#C2410C" stroke-width="1.4"/>
      `;
    } else if (isBicara) {
      armsBackSvg = `
        <path d="M69 123 C59 128, 57 140, 64 143 C69 145, 72 136, 72 128 Z" fill="url(#${pfx}flameBodyGrad)"/>
        <path d="M110 124 C122 122, 131 114, 126 108 C121 103, 113 112, 108 119 Z" fill="url(#${pfx}flameArmRightGrad)"/>
      `;
    } else {
      // POLOS & MARAH
      armsBackSvg = `
        <path d="M69 123 C59 128, 57 140, 64 143 C69 145, 72 136, 72 128 Z" fill="url(#${pfx}flameBodyGrad)"/>
        <path d="M111 123 C121 128, 123 140, 116 143 C111 145, 108 136, 108 128 Z" fill="url(#${pfx}flameArmRightGrad)"/>
      `;
    }

    // 4. Detail Wajah, Pipi, Keringat, Alis, Mata & Mulut
    const ciutForeheadOverlay = isCiut
      ? `
        <path d="M55 86 C56 67, 71 58, 90 58 C109 58, 124 67, 125 86 Z" fill="url(#${pfx}ciutChillGrad)" opacity="0.55"/>
        <!-- Tetesan Keringat di Pelipis -->
        <path class="mascot-sweat sw1" d="M58 68 C58 68, 53 76, 53 79 C53 82, 55.5 84, 58 84 C60.5 84, 63 82, 63 79 C63 76, 58 68, 58 68 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="1.2"/>
        <circle cx="56.5" cy="79" r="1.4" fill="#E0F2FE"/>
        <path class="mascot-sweat sw2" d="M122 71 C122 71, 117.5 78, 117.5 80.5 C117.5 83, 119.5 85, 122 85 C124.5 85, 126.5 83, 126.5 80.5 C126.5 78, 122 71, 122 71 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="1.2"/>
        <circle cx="120.8" cy="80.5" r="1.2" fill="#E0F2FE"/>
      `
      : '';

    const cheeksSvg = isCiut
      ? `
        <ellipse cx="66" cy="98" rx="9" ry="5" fill="#FB7185" opacity="0.6"/>
        <ellipse cx="114" cy="98" rx="9" ry="5" fill="#FB7185" opacity="0.6"/>
        <g stroke="#E11D48" stroke-width="1.3" stroke-linecap="round" opacity="0.75">
          <line x1="62" y1="99" x2="64" y2="96"/><line x1="66" y1="99" x2="68" y2="96"/><line x1="70" y1="99" x2="72" y2="96"/>
          <line x1="109" y1="99" x2="111" y2="96"/><line x1="113" y1="99" x2="115" y2="96"/><line x1="117" y1="99" x2="119" y2="96"/>
        </g>
      `
      : `
        <ellipse cx="65" cy="97" rx="6.5" ry="3.6" fill="#FB923C" opacity="0.55"/>
        <ellipse cx="115" cy="97" rx="6.5" ry="3.6" fill="#FB923C" opacity="0.55"/>
      `;

    let eyesAndBrowsSvg = '';
    if (isSenang) {
      eyesAndBrowsSvg = `
        <g class="mascot-eyes">
          <path d="M66 88 Q74 78 82 88" fill="none" stroke="#3B1810" stroke-width="4" stroke-linecap="round"/>
          <path d="M98 88 Q106 78 114 88" fill="none" stroke="#3B1810" stroke-width="4" stroke-linecap="round"/>
        </g>
      `;
    } else if (isMarah) {
      eyesAndBrowsSvg = `
        <g class="mascot-eyes">
          <path d="M63 77 L82 85" stroke="#450A0A" stroke-width="4.2" stroke-linecap="round"/>
          <path d="M117 77 L98 85" stroke="#450A0A" stroke-width="4.2" stroke-linecap="round"/>
          <ellipse cx="74" cy="89" rx="7" ry="6" fill="#7C2D12"/>
          <ellipse cx="106" cy="89" rx="7" ry="6" fill="#7C2D12"/>
          <circle cx="74" cy="89.5" r="4.2" fill="#F97316"/>
          <circle cx="106" cy="89.5" r="4.2" fill="#F97316"/>
          <circle cx="74" cy="89.5" r="2" fill="#FEF08A"/>
          <circle cx="106" cy="89.5" r="2" fill="#FEF08A"/>
        </g>
      `;
    } else if (isCiut) {
      eyesAndBrowsSvg = `
        <g class="mascot-eyes">
          <path d="M64 78 Q71 73 79 77" fill="none" stroke="#581C1C" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M116 78 Q109 73 101 77" fill="none" stroke="#581C1C" stroke-width="2.8" stroke-linecap="round"/>
          <circle cx="75" cy="89" r="8.6" fill="#3B1810"/>
          <circle cx="105" cy="89" r="8.6" fill="#3B1810"/>
          <!-- Kilau Hati Putih & Air Mata Berkaca-kaca -->
          <path d="M75 87 C75 85, 72.5 84.2, 71.8 85.8 C71.1 84.2, 68.6 85, 68.6 87 C68.6 89, 71.8 91, 71.8 91 C71.8 91, 75 89, 75 87 Z" fill="#FFFFFF"/>
          <path d="M105 87 C105 85, 102.5 84.2, 101.8 85.8 C101.1 84.2, 98.6 85, 98.6 87 C98.6 89, 101.8 91, 101.8 91 C101.8 91, 105 89, 105 87 Z" fill="#FFFFFF"/>
          <circle cx="78.5" cy="92.5" r="1.8" fill="#FFFFFF"/>
          <circle cx="108.5" cy="92.5" r="1.8" fill="#FFFFFF"/>
        </g>
      `;
    } else if (isMikir) {
      eyesAndBrowsSvg = `
        <g class="mascot-eyes">
          <path d="M65 77 Q73 73 80 76" fill="none" stroke="#3B1810" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M100 74 Q108 70 115 75" fill="none" stroke="#3B1810" stroke-width="2.8" stroke-linecap="round"/>
          <ellipse cx="74" cy="87" rx="7" ry="7.5" fill="#FFFFFF" stroke="#3B1810" stroke-width="2.4"/>
          <ellipse cx="106" cy="87" rx="7" ry="7.5" fill="#FFFFFF" stroke="#3B1810" stroke-width="2.4"/>
          <circle cx="76.5" cy="84" r="4.2" fill="#3B1810"/>
          <circle cx="108.5" cy="84" r="4.2" fill="#3B1810"/>
          <circle cx="78" cy="82.5" r="1.4" fill="#FFFFFF"/>
          <circle cx="110" cy="82.5" r="1.4" fill="#FFFFFF"/>
        </g>
      `;
    } else {
      // POLOS & BICARA (berkedip natural otomatis tiap 3.5 detik)
      eyesAndBrowsSvg = `
        <g class="mascot-eyes mascot-blink">
          <circle cx="74" cy="88" r="6.8" fill="#3B1810"/>
          <circle cx="106" cy="88" r="6.8" fill="#3B1810"/>
          <circle cx="71.8" cy="85.8" r="2.3" fill="#FFFFFF"/>
          <circle cx="103.8" cy="85.8" r="2.3" fill="#FFFFFF"/>
          <circle cx="76.2" cy="90.5" r="1.1" fill="#FFFFFF"/>
          <circle cx="108.2" cy="90.5" r="1.1" fill="#FFFFFF"/>
        </g>
      `;
    }

    let mouthSvg = '';
    if (isSenang) {
      mouthSvg = `
        <g class="mascot-mouth">
          <path d="M80 94 Q90 93 100 94 C100 105, 80 105, 80 94 Z" fill="#581C1C"/>
          <path d="M83 100 Q90 97 97 100 C95 104, 85 104, 83 100 Z" fill="#FB7185"/>
        </g>
      `;
    } else if (isMarah) {
      mouthSvg = `<path class="mascot-mouth" d="M83 101 Q90 94 97 101" fill="none" stroke="#450A0A" stroke-width="3.5" stroke-linecap="round"/>`;
    } else if (isCiut) {
      mouthSvg = `<path class="mascot-mouth" d="M82 99 Q86 95 90 99 Q94 95 98 99" fill="none" stroke="#581C1C" stroke-width="2.8" stroke-linecap="round"/>`;
    } else if (isMikir) {
      mouthSvg = `<path class="mascot-mouth" d="M85 99 Q90 96 94 100" fill="none" stroke="#3B1810" stroke-width="3" stroke-linecap="round"/>`;
    } else if (isBicara) {
      mouthSvg = `
        <g class="mascot-mouth mascot-mouth-lipsync">
          <ellipse cx="90" cy="98" rx="9.5" ry="6.5" fill="#581C1C"/>
          <ellipse cx="90" cy="101" rx="6.5" ry="3.2" fill="#FB7185"/>
        </g>
      `;
    } else {
      // POLOS
      mouthSvg = `<path class="mascot-mouth" d="M83 96.5 Q90 102.5 97 96.5" fill="none" stroke="#3B1810" stroke-width="3.2" stroke-linecap="round"/>`;
    }

    return `
      <svg class="mentor-avatar-svg state-${state.toLowerCase()}" viewBox="0 0 180 170" role="img" aria-label="Maskot Api SNBT GO (${state})">
        <defs>
          <linearGradient id="${pfx}flameHoodGrad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stop-color="#DC2626"/>
            <stop offset="52%" stop-color="#EA580C"/>
            <stop offset="100%" stop-color="#FB923C"/>
          </linearGradient>
          <linearGradient id="${pfx}flameBodyGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#DC2626"/>
            <stop offset="100%" stop-color="#B91C1C"/>
          </linearGradient>
          <linearGradient id="${pfx}flameArmRightGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F97316"/>
            <stop offset="100%" stop-color="#DC2626"/>
          </linearGradient>
          <linearGradient id="${pfx}rageFlameOuter" x1="0" y1="1" x2="0.8" y2="0">
            <stop offset="0%" stop-color="#B91C1C"/>
            <stop offset="55%" stop-color="#DC2626"/>
            <stop offset="100%" stop-color="#F97316"/>
          </linearGradient>
          <linearGradient id="${pfx}rageFlameInner" x1="0" y1="1" x2="0.5" y2="0">
            <stop offset="0%" stop-color="#EA580C"/>
            <stop offset="65%" stop-color="#F97316"/>
            <stop offset="100%" stop-color="#FDBA74"/>
          </linearGradient>
          <linearGradient id="${pfx}ciutChillGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#93C5FD"/>
            <stop offset="100%" stop-color="#FDE8D7" stop-opacity="0"/>
          </linearGradient>
        </defs>

        <!-- Bayangan Lantai Halus Non-Glow -->
        <ellipse class="mascot-shadow" cx="90" cy="158" rx="${isCiut ? '22' : '27'}" ry="5.5" fill="rgba(124, 45, 18, 0.12)"/>

        ${particlesSvg}

        <!-- Grup Utama Karakter Maskot Api -->
        <g class="mascot-root">
          <!-- Kaki Mungil -->
          <ellipse cx="79" cy="148" rx="7" ry="6.5" fill="#B91C1C"/>
          <ellipse cx="101" cy="148" rx="7" ry="6.5" fill="#B91C1C"/>

          ${armsBackSvg}

          <!-- Tubuh Chibi -->
          <path d="M70 118 C67 136, 73 147, 90 147 C107 147, 113 136, 110 118 Z" fill="url(#${pfx}flameBodyGrad)"/>
          <!-- Kerah / Aksen Krem Dada -->
          <path d="M73 121 Q90 130 107 121" fill="none" stroke="#FDE8D7" stroke-width="4.5" stroke-linecap="round"/>

          <!-- Grup Kepala + Tudung Api Animasi Smooth -->
          <g class="mascot-head">
            ${rageBackFlames}

            <!-- Partikel Lidah Api Halus Melayang Naik -->
            <g class="mascot-flame-wisps" aria-hidden="true">
              <path class="mascot-flame-wisp fw1" d="M68 28 Q72 34 68 38 Q64 34 68 28 Z" fill="#FB923C"/>
              <path class="mascot-flame-wisp fw2" d="M89 14 Q94 21 89 26 Q84 21 89 14 Z" fill="#F97316"/>
              <path class="mascot-flame-wisp fw3" d="M108 24 Q112 30 108 34 Q104 30 108 24 Z" fill="#FACC15"/>
            </g>

            <!-- Lapis Belakang Api Mengalir Smooth -->
            <path class="mascot-crown-back"
                  d="M48 86 C43 68, 50 48, 60 39 C58 48, 66 46, 73 31 C78 20, 88 13, 93 12 C90 25, 99 26, 108 18 C116 26, 120 39, 117 48 C125 42, 133 50, 134 66 C136 84, 130 102, 116 113 Z"
                  fill="url(#${pfx}rageFlameInner)" opacity="0.82"/>

            <!-- Siluet Tudung Api Ikonik Utama (Merah -> Oranye) -->
            <path class="mascot-crown-main"
                  d="M46 88
                     C43 72, 48 54, 57 45
                     C55 53, 62 52, 68 38
                     C73 27, 83 20, 88 18
                     C86 30, 95 31, 103 23
                     C111 30, 115 41, 113 49
                     C121 43, 130 50, 133 64
                     C138 82, 133 104, 118 115
                     C108 122, 72 122, 62 115
                     C49 106, 47 96, 46 88 Z"
                  fill="url(#${pfx}flameHoodGrad)"/>

            <!-- Jambul Inti Api Kuning Hangat Menari Smooth -->
            <path class="mascot-crown-core"
                  d="M68 62 Q76 44 85 55 Q91 39 99 54 Q107 45 113 62 Z"
                  fill="#FACC15" opacity="0.9"/>

            <!-- Wajah Krem Lembut -->
            <ellipse cx="90" cy="89" rx="35.5" ry="29.5" fill="#FDE8D7"/>

            ${ciutForeheadOverlay}
            ${cheeksSvg}
            ${eyesAndBrowsSvg}
            ${mouthSvg}
          </g>

          ${armsFrontSvg}
        </g>
      </svg>
    `;
  }

  // Fungsi Global Resmi: setAvatarState('POLOS' | 'SENANG' | 'MARAH' | 'CIUT' | 'MIKIR' | 'BICARA')
  function setAvatarState(nextState) {
    const normalized = normalizeAvatarState(nextState);
    currentAvatarState = normalized;
    const stage = document.getElementById('mentor-avatar-stage');
    if (stage) {
      stage.innerHTML = renderAvatarSvg(normalized);
      stage.classList.toggle('is-speaking', normalized === 'BICARA');
    }
    const pill = document.getElementById('mentor-emotion-pill');
    const meta = EMOTION_META[normalized] || EMOTION_META.POLOS;
    if (pill) {
      pill.textContent = meta.label;
      pill.className = `mentor-emotion-pill ${meta.pillClass}`;
    }
    return normalized;
  }

  function emotionToAvatarState(emotion) {
    const emo = String(emotion || '').toUpperCase();
    if (emo === 'MARAH_API' || emo === 'MARAH') return 'MARAH';
    if (emo === 'CIUT_LOVE' || emo === 'CIUT') return 'CIUT';
    if (emo === 'MIKIR') return 'MIKIR';
    if (emo === 'BICARA') return 'BICARA';
    if (emo === 'SELAW' || emo === 'SENANG') return 'SENANG';
    return 'POLOS';
  }

  function setEmotion(emotion) {
    clearSettleTimer();
    currentEmotion = emotion || 'POLOS';
    const mappedState = emotionToAvatarState(currentEmotion);
    setAvatarState(mappedState);
    // Tampilkan label spesifik emosi jika ada (mis. Mode Disiplin / Santai)
    const pill = document.getElementById('mentor-emotion-pill');
    const meta = EMOTION_META[currentEmotion] || EMOTION_META[mappedState] || EMOTION_META.POLOS;
    if (pill) {
      pill.textContent = meta.label;
      pill.className = `mentor-emotion-pill ${meta.pillClass}`;
    }
  }

  function setSpeakingAnim(active) {
    if (active) {
      clearSettleTimer();
      setAvatarState('BICARA');
    } else if (currentAvatarState === 'BICARA') {
      const targetState = emotionToAvatarState(currentEmotion);
      setAvatarState(targetState);
      scheduleReturnToPolos(3000);
    }
  }

  function getVoiceParams(modeId, emotion) {
    if (emotion === 'CIUT_LOVE' || emotion === 'CIUT') {
      return CIUT_VOICE;
    }
    const mode = MODES[modeId] || MODES.selaw;
    return mode.voice;
  }

  function speakMentorReply(cleanText, modeId, emotion, sourceKey) {
    if (!global.HudGoSpeak || !cleanText) return;
    const voice = getVoiceParams(modeId, emotion);
    const emoTargetState = emotionToAvatarState(emotion);
    const label = (emotion === 'CIUT_LOVE' || emotion === 'CIUT')
      ? 'AI Mentor (Ciut)'
      : `AI Mentor (${(MODES[modeId] || MODES.selaw).label})`;

    global.HudGoSpeak.speak(cleanText, {
      lang: 'id-ID',
      pitch: voice.pitch,
      rate: voice.rate,
      emotion: emotion || 'SELAW',
      mode: modeId || 'selaw',
      label,
      sourceKey: sourceKey || 'mentor_reply',
      onStart: () => {
        clearSettleTimer();
        setAvatarState('BICARA');
      },
      onEnd: () => {
        setAvatarState(emoTargetState);
        scheduleReturnToPolos(3000);
      }
    });
  }

  const PROVIDER_PRESETS = {
    gemini: [
      { value: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash - Cepat & Reaktif' },
      { value: 'gemini-3.8-pro', label: 'Gemini 3.8 Pro - Penalaran Soal Sulit' }
    ],
    openrouter: [
      { value: 'openrouter/free', label: 'OpenRouter Free Router (Auto Model Gratis)' },
      { value: 'meta-llama/llama-3.3-70b-instruct:free', label: 'Llama 3.3 70B Instruct (:free)' },
      { value: 'qwen/qwen3-32b:free', label: 'Qwen 3 32B (:free)' },
      { value: 'deepseek/deepseek-r1-0528:free', label: 'DeepSeek R1 (:free)' },
      { value: 'google/gemma-3-27b-it:free', label: 'Gemma 3 27B (:free)' }
    ]
  };

  function cleanModelId(raw, provider) {
    const str = String(raw || '').trim();
    if (provider === 'openrouter') {
      return str || 'openrouter/free';
    }
    return str.replace(/^models\//i, '') || 'gemini-3.8-flash';
  }

  function delayMs(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function fetchWithTimeout(url, options, timeoutMs) {
    const ms = timeoutMs || 14000;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), ms) : null;
    try {
      const opts = ctrl ? Object.assign({}, options || {}, { signal: ctrl.signal }) : (options || {});
      return await fetch(url, opts);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  // Parser universal: mendukung balasan JSON standar MAUPUN Server-Sent Events (SSE data: chunk) dari 9Router/OpenRouter
  function parseOpenAiCompatibleText(rawBody) {
    const trimmed = String(rawBody || '').trim();
    if (!trimmed) return { text: '', errorMsg: '' };

    // 1. Coba parse sebagai JSON utuh terlebih dahulu
    if (trimmed.startsWith('{')) {
      try {
        const data = JSON.parse(trimmed);
        if (data && data.error) {
          return { text: '', errorMsg: data.error.message || JSON.stringify(data.error) };
        }
        const msgObj = data && data.choices && data.choices[0] && (data.choices[0].message || data.choices[0].delta);
        const content = msgObj && msgObj.content ? cleanReasoningOutput(msgObj.content) : '';
        const reasoning = msgObj && msgObj.reasoning_content ? cleanReasoningOutput(msgObj.reasoning_content) : '';
        return { text: content || reasoning, errorMsg: '' };
      } catch (e) {
        // Lanjut ke parser SSE di bawah jika ternyata multi-baris
      }
    }

    // 2. Parse sebagai stream SSE (baris "data: {...}")
    const lines = trimmed.split(/\r?\n/);
    let contentAcc = '';
    let reasoningAcc = '';
    let errMsg = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === '[DONE]') continue;
      try {
        const chunk = JSON.parse(payload);
        if (chunk && chunk.error && chunk.error.message) {
          errMsg = chunk.error.message;
        }
        const choice = chunk && chunk.choices && chunk.choices[0];
        const delta = choice && (choice.delta || choice.message);
        if (delta) {
          if (typeof delta.content === 'string') contentAcc += delta.content;
          if (typeof delta.reasoning_content === 'string') reasoningAcc += delta.reasoning_content;
        }
      } catch (e) {
        // Abaikan baris komentar/keep-alive non-JSON
      }
    }

    const finalClean = cleanReasoningOutput(contentAcc) || cleanReasoningOutput(reasoningAcc);
    return { text: finalClean, errorMsg: errMsg };
  }

  async function callGeminiApi(apiKey, modelId, systemPrompt, historyMsgs, userPrompt) {
    const primaryModel = cleanModelId(modelId, 'gemini');
    const candidateModels = [];
    [primaryModel, 'gemini-2.5-flash', 'gemini-2.0-flash'].forEach((m) => {
      if (m && !candidateModels.includes(m)) candidateModels.push(m);
    });

    const contents = [];
    (historyMsgs || []).slice(-6).forEach((m) => {
      if (!m || !m.text) return;
      contents.push({
        role: m.role === 'model' ? 'model' : 'user',
        parts: [{ text: m.cleanText || m.text }]
      });
    });
    contents.push({
      role: 'user',
      parts: [{ text: userPrompt }]
    });

    const bodyStr = JSON.stringify({
      system_instruction: {
        parts: [{ text: systemPrompt }]
      },
      contents,
      generationConfig: {
        temperature: 0.85,
        maxOutputTokens: 700
      }
    });

    let lastErr = null;
    for (let i = 0; i < candidateModels.length; i++) {
      const targetMdl = candidateModels[i];
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetMdl)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      try {
        const resp = await fetchWithTimeout(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: bodyStr
        }, 14000);

        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          const errMsg = (data && data.error && data.error.message) || `HTTP ${resp.status}`;
          const err = new Error(errMsg);
          err.status = resp.status;
          // Jika API Key salah (401/403), hentikan percobaan model lain
          if (resp.status === 401 || resp.status === 403 || /api key not valid/i.test(errMsg)) {
            throw err;
          }
          lastErr = err;
          continue;
        }

        const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
        const text = Array.isArray(parts) ? parts.map((p) => p.text || '').join('\n').trim() : '';
        if (text) return text;
        lastErr = new Error('Model tidak mengembalikan teks balasan.');
      } catch (err) {
        lastErr = err;
        if (err && (err.status === 401 || err.status === 403)) break;
      }
    }

    throw lastErr || new Error('Gagal menghubungi Google Gemini.');
  }

  async function callOpenRouterApi(apiKey, modelId, systemPrompt, historyMsgs, userPrompt) {
    const safeModel = cleanModelId(modelId, 'openrouter');
    const endpoint = 'https://openrouter.ai/api/v1/chat/completions';

    const messages = [{ role: 'system', content: systemPrompt }];
    (historyMsgs || []).slice(-6).forEach((m) => {
      if (!m || !m.text) return;
      messages.push({
        role: m.role === 'model' ? 'assistant' : 'user',
        content: m.cleanText || m.text
      });
    });
    messages.push({ role: 'user', content: userPrompt });

    const resp = await fetchWithTimeout(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://snbtgo2027pro.local',
        'X-Title': 'SNBT GO 2027 PRO'
      },
      body: JSON.stringify({
        model: safeModel,
        messages,
        stream: false,
        temperature: 0.85,
        max_tokens: 700
      })
    }, 15000);

    const rawBody = await resp.text().catch(() => '');
    const parsedBody = parseOpenAiCompatibleText(rawBody);
    if (!resp.ok) {
      const err = new Error(parsedBody.errorMsg || `HTTP ${resp.status}`);
      err.status = resp.status;
      throw err;
    }
    if (!parsedBody.text) {
      throw new Error('OpenRouter tidak mengembalikan teks balasan.');
    }
    return parsedBody.text;
  }

  let cachedNineRouterModels = [];

  function normalizeNineRouterBase(baseUrl) {
    let url = String(baseUrl || 'http://localhost:20128/v1').trim().replace(/\/+$/, '');
    if (!url) url = 'http://localhost:20128/v1';
    if (!/^https?:\/\//i.test(url)) {
      url = 'http://' + url;
    }
    url = url.replace(/\/chat\/completions$/i, '');
    if (!/\/v1$/i.test(url)) url = `${url}/v1`;
    return url;
  }

  function buildNineRouterCandidates(baseUrl, pathSuffix) {
    const base = normalizeNineRouterBase(baseUrl);
    const list = [];
    const isLocalTarget = /^https?:\/\/(localhost|127\.0\.0\.1):20128\b/i.test(base);
    if (isLocalTarget && typeof location !== 'undefined' && (location.protocol === 'http:' || location.protocol === 'https:')) {
      list.push(`/api/9router/v1${pathSuffix}`);
    }
    if (isLocalTarget) {
      list.push(`http://127.0.0.1:20128/v1${pathSuffix}`);
    }
    if (!list.includes(`${base}${pathSuffix}`)) {
      list.push(`${base}${pathSuffix}`);
    }
    return list;
  }

  async function fetchNineRouter(baseUrl, pathSuffix, options, timeoutMs) {
    const candidates = buildNineRouterCandidates(baseUrl, pathSuffix);
    let lastErr = null;
    for (let i = 0; i < candidates.length; i++) {
      try {
        const resp = await fetchWithTimeout(candidates[i], options, timeoutMs || 14000);
        const ctype = (resp.headers.get('content-type') || '').toLowerCase();
        // Jika kandidat proxy tidak tersedia (404 non-JSON / 405 / 502) dan masih ada kandidat langsung, lanjut ke kandidat berikutnya
        if (i < candidates.length - 1 && (resp.status === 502 || ((resp.status === 404 || resp.status === 405) && !ctype.includes('json')))) {
          continue;
        }
        return resp;
      } catch (err) {
        lastErr = err;
      }
    }
    throw lastErr || new Error('Gagal terhubung ke 9Router. Pastikan server 9Router aktif di port 20128.');
  }

  async function fetchNineRouterModels(baseUrl, apiKey) {
    const headers = {};
    // PENTING: Gunakan x-api-key (bukan Authorization) agar lolos CORS preflight browser!
    if (apiKey) headers['x-api-key'] = apiKey;
    const resp = await fetchNineRouter(baseUrl, '/models', { method: 'GET', headers });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error((data && data.error && data.error.message) || `HTTP ${resp.status}`);
    }
    const list = Array.isArray(data && data.data) ? data.data : [];
    cachedNineRouterModels = list;
    updateNineRouterDatalist(list);
    return list;
  }

  function updateNineRouterDatalist(list) {
    const dl = document.getElementById('nine-router-models-list');
    if (!dl || !Array.isArray(list)) return;
    dl.innerHTML = list
      .slice(0, 40)
      .map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.id)} (${escapeHtml(m.owned_by || 'model')})</option>`)
      .join('');
  }

  function pickBestNineRouterModel(list) {
    if (!Array.isArray(list) || !list.length) return '';
    const combo = list.find((m) => m && m.owned_by === 'combo' && m.id);
    if (combo) return combo.id;
    const flash = list.find((m) => m && m.id && /flash/i.test(m.id));
    if (flash) return flash.id;
    return list[0].id || '';
  }

  function cleanReasoningOutput(text) {
    return String(text || '')
      .replace(/<think>[\s\S]*?<\/think>/gi, '')
      .trim();
  }

  async function callNineRouterApi(baseUrl, apiKey, modelId, systemPrompt, historyMsgs, userPrompt) {
    let safeModel = String(modelId || '').trim();

    const list = cachedNineRouterModels.length
      ? cachedNineRouterModels
      : await fetchNineRouterModels(baseUrl, apiKey).catch(() => []);

    // 9Router tidak punya model bawaan "auto" — otomatis deteksi combo/model aktif dari /v1/models
    if (!safeModel || safeModel.toLowerCase() === 'auto') {
      safeModel = pickBestNineRouterModel(list) || 'mantap';
    }

    // Susun antrean kandidat model cepat di 9Router jika model utama sibuk/timeout
    const modelCandidates = [safeModel];
    const bestCombo = pickBestNineRouterModel(list);
    if (bestCombo && !modelCandidates.includes(bestCombo)) modelCandidates.push(bestCombo);
    const fastFlash = (list || []).find((m) => m && m.id && /flash-lite|3\.5-flash|3-flash/i.test(m.id));
    if (fastFlash && !modelCandidates.includes(fastFlash.id)) modelCandidates.push(fastFlash.id);

    const messages = [{ role: 'system', content: systemPrompt }];
    (historyMsgs || []).slice(-6).forEach((m) => {
      if (!m || !m.text) return;
      messages.push({
        role: m.role === 'model' ? 'assistant' : 'user',
        content: m.cleanText || m.text
      });
    });
    messages.push({ role: 'user', content: userPrompt });

    let lastErr = null;
    for (let idx = 0; idx < modelCandidates.length; idx++) {
      const targetModel = modelCandidates[idx];
      try {
        const headers = { 'Content-Type': 'application/json' };
        if (apiKey) headers['x-api-key'] = apiKey;

        const resp = await fetchNineRouter(baseUrl, '/chat/completions', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            model: targetModel,
            messages,
            stream: false,
            temperature: 0.85,
            max_tokens: 1400
          })
        }, 12000);

        const rawBody = await resp.text().catch(() => '');
        const parsed = parseOpenAiCompatibleText(rawBody);

        if (!resp.ok) {
          const err = new Error(parsed.errorMsg || `HTTP ${resp.status}`);
          err.status = resp.status;
          if (resp.status === 401 || resp.status === 403) throw err;
          lastErr = err;
          continue;
        }

        if (parsed.text) {
          return parsed.text;
        }
        lastErr = new Error(parsed.errorMsg || '9Router tidak mengembalikan teks balasan.');
      } catch (err) {
        lastErr = err;
        if (err && (err.status === 401 || err.status === 403)) break;
      }
    }

    throw lastErr || new Error('Gagal mendapatkan balasan dari 9Router.');
  }

  async function callProviderWithRetry(provider, apiKey, modelId, systemPrompt, historyMsgs, userPrompt, extraUrl) {
    const runner = () => {
      if (provider === '9router') {
        return callNineRouterApi(extraUrl, apiKey, modelId, systemPrompt, historyMsgs, userPrompt);
      }
      if (provider === 'openrouter') {
        return callOpenRouterApi(apiKey, modelId, systemPrompt, historyMsgs, userPrompt);
      }
      return callGeminiApi(apiKey, modelId, systemPrompt, historyMsgs, userPrompt);
    };
    try {
      return await runner();
    } catch (err) {
      const msg = String((err && err.message) || '').toLowerCase();
      const retryable = err.status === 429 || err.status === 503 || msg.includes('overloaded') || msg.includes('demand') || msg.includes('rate');
      if (retryable) {
        await delayMs(1200);
        return await runner();
      }
      throw err;
    }
  }

  function stripHtmlTags(html) {
    return String(html || '')
      .replace(/<sup>([^<]+)<\/sup>/gi, '^$1')
      .replace(/<sub>([^<]+)<\/sub>/gi, '_$1')
      .replace(/&nbsp;/g, ' ')
      .replace(/&minus;/g, '-')
      .replace(/&plusmn;/g, '±')
      .replace(/&radic;/g, '√')
      .replace(/&middot;/g, '×')
      .replace(/&times;/g, '×')
      .replace(/&pi;/g, 'π')
      .replace(/&deg;/g, '°')
      .replace(/&bull;/g, '•')
      .replace(/&gt;/g, '>')
      .replace(/&lt;/g, '<')
      .replace(/&ne;/g, '≠')
      .replace(/&frac12;/g, '1/2')
      .replace(/&rarr;/g, '→')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function findMatchingFormula(text) {
    const formulas = (global.HudData && global.HudData.FORMULAS) || [];
    const q = String(text || '').toLowerCase();
    if (!q) return null;

    let best = null;
    let bestScore = 0;
    formulas.forEach((f) => {
      const hay = `${f.title} ${f.catLabel} ${f.tip} ${(f.equations || []).map((e) => e.label).join(' ')}`.toLowerCase();
      const tokens = q.split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
      let score = 0;
      tokens.forEach((t) => {
        if (hay.includes(t)) score += 1;
      });
      if (score > bestScore) {
        bestScore = score;
        best = f;
      }
    });
    return bestScore >= 1 ? best : null;
  }

  function findMatchingChapter(text) {
    if (!global.SoalMaster || !global.SoalMaster.KURIKULUM) return null;
    const q = String(text || '').toLowerCase();
    if (!q) return null;

    let best = null;
    let bestScore = 0;
    Object.keys(global.SoalMaster.KURIKULUM).forEach((code) => {
      (global.SoalMaster.KURIKULUM[code] || []).forEach((ch) => {
        const hay = `${code} ${ch.bab} ${ch.ringkasan} ${ch.rumusSakti}`.toLowerCase();
        const tokens = q.split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
        let score = 0;
        tokens.forEach((t) => {
          if (hay.includes(t)) score += 1;
        });
        if (score > bestScore) {
          bestScore = score;
          best = ch;
        }
      });
    });
    return bestScore >= 1 ? best : null;
  }

  function generateOfflineReply(userText, modeId, ciutTriggered) {
    const state = global.HudStorage.getState();
    const profile = state.profile || {};
    const name = profile.name || 'Pejuang';
    const target = [profile.targetMajor, profile.targetCampus].filter(Boolean).join(' ') || 'PTN Impian';
    const todaySum = global.HudStorage.getPracticeSummary('daily');
    const dailyTarget = Number(state.settings.dailyQuestionTarget || 50);
    const sisaSoal = Math.max(0, dailyTarget - todaySum.total);
    const todayLog = global.HudStorage.getTodayLog();
    const totalMins = todayLog.heavyMins + todayLog.lightMins;
    const pendingErr = (state.errorLogs || []).filter((e) => !e.mastered).length;

    // 1. Pemicu Ciut
    if (ciutTriggered) {
      return `[EMOSI: CIUT_LOVE] I-iya Kak ${name}, maaf banget jangan marah dong... aku langsung diem dan nggak ngegas lagi kok. Maafin aku ya, ayo lanjut belajar pelan-pelan bareng aku buat tembus ${target}.`;
    }

    const q = String(userText || '').toLowerCase();

    // 2. Panduan urutan mulai belajar untuk pemula
    if (/mulai dari mana|urutan belajar|pemula|bingung mulai|tahap/.test(q)) {
      if (modeId === 'keras') {
        return `[EMOSI: TEGAS] Ikuti urutan baku ini, ${name}! **Tahap 1 (Pondasi Logika & Bahasa)**: kuasai PU, PBM, dan PPU dulu. **Tahap 2 (Pondasi Hitungan)**: sikat PK. **Tahap 3 (Aplikasi Kompleks)**: tutup dengan LBI, LBE, dan PM. Buka Mode Belajar sekarang dan mulai dari Tahap 1 • Materi 1!`;
      }
      if (modeId === 'lantam') {
        return `[EMOSI: MARAH_API] Makanya jangan belajar lompat-lompat, ${name}! Nih urutannya biar nggak pusing: **Tahap 1** kuasai dulu PU, PBM, sama PPU; **Tahap 2** baru masuk hitungan dasar PK; **Tahap 3** sikat bacaan panjang LBI, LBE, dan PM. Langsung buka Mode Belajar dari Materi 1!`;
      }
      return `[EMOSI: SELAW] Buat kamu yang baru mulai, kita jalan bertahap aja ya ${name}! Mulai dari **Tahap 1 (Pondasi Logika & Bahasa: PU, PBM, PPU)**, lanjut **Tahap 2 (Pondasi Hitungan: PK)**, baru naik ke **Tahap 3 (Aplikasi & Bacaan Kompleks: LBI, LBE, PM)**. Buka menu Mode Belajar yuk, mulai santai dari Materi 1!`;
    }

    // 3. Cek pencarian rumus dari bank rumus
    const wantsFormula = /rumus|kuadrat|vieta|gradien|spldv|segitiga|pythagoras|lingkaran|bola|tabung|kubus|deret|aritmatika|geometri|sin|cos|tan|trigonometri|diskriminan/.test(q);
    if (wantsFormula) {
      const formula = findMatchingFormula(q);
      if (formula) {
        const eqText = (formula.equations || []).map((e) => `${e.label}: ${stripHtmlTags(e.html)}`).join(' | ');
        if (modeId === 'keras') {
          return `[EMOSI: TEGAS] Catat cepat, ${name}! **${formula.title}**: ${eqText}. Trik: ${stripHtmlTags(formula.tip)}. Langsung praktikkan di latihan soal sekarang!`;
        }
        if (modeId === 'lantam') {
          return `[EMOSI: MARAH_API] Masa rumus dasar gini masih lupa sih, ${name}?! Nih hapalin: **${formula.title}** — ${eqText}. Tips: ${stripHtmlTags(formula.tip)}. Awas kalau ketemu di UTBK masih salah!`;
        }
        return `[EMOSI: SELAW] Santai ${name}, ini dia rumus cepat **${formula.title}**: ${eqText}. Tips akrabnya: ${stripHtmlTags(formula.tip)}. Bisa juga kamu pin di menu Rumus Cepat biar makin nempel!`;
      }
    }

    // 4. Cek pencarian materi/bab kurikulum SNBT
    const matchedChap = findMatchingChapter(q);
    if (matchedChap) {
      const inti = (matchedChap.konsep || [])[0] || matchedChap.ringkasan;
      if (modeId === 'keras') {
        return `[EMOSI: TEGAS] Fokus ke **${matchedChap.bab}**, ${name}! Inti konsep: ${inti} Trik cepat: ${matchedChap.rumusSakti}`;
      }
      if (modeId === 'lantam') {
        return `[EMOSI: MARAH_API] Simak baik-baik materi **${matchedChap.bab}** ini ya ${name}, jangan sampai salah lagi! ${inti}\n\nTrik saktinya:\n${matchedChap.rumusSakti}`;
      }
      return `[EMOSI: SELAW] Yuk kita bahas santai **${matchedChap.bab}**, ${name}! ${inti}\n\nTips & trik cepatnya:\n${matchedChap.rumusSakti}`;
    }

    // 5. Cek tagih target / malas / progres
    if (/target|tagih|malas|mager|capek|progres|statistik|soal/.test(q)) {
      if (modeId === 'keras') {
        return `[EMOSI: TEGAS] Evaluasi hari ini, ${name}: baru ${todaySum.total}/${dailyTarget} soal dan ${totalMins} menit belajar. Sisa ${sisaSoal} soal lagi! Buka Arena dan sikat 10 soal sekarang tanpa alasan.`;
      }
      if (modeId === 'lantam') {
        return `[EMOSI: MARAH_API] Halah ${name}, katanya mau lolos ${target}, tapi hari ini baru kerjain ${todaySum.total} dari ${dailyTarget} soal?! Sisa ${sisaSoal} soal masih nganggur tuh! Pesaingmu lagi sprint, kamu malah rebahan!`;
      }
      return `[EMOSI: SELAW] Pelan-pelan tapi pasti ya ${name}! Hari ini kamu sudah kerjain ${todaySum.total}/${dailyTarget} soal (${totalMins} menit belajar). Tinggal ${sisaSoal} soal lagi buat tutup target hari ini menuju ${target}. Gas latihan dulu yuk!`;
    }

    // 6. Cek error log
    if (/error|salah|review|evaluasi/.test(q)) {
      if (modeId === 'lantam') {
        return `[EMOSI: MARAH_API] Masih ada ${pendingErr} soal di Error Log yang belum kamu kuasai, ${name}! Jangan cuma koleksi salah doang, buka menu Error Log di Arena terus beresin sekarang!`;
      }
      if (modeId === 'keras') {
        return `[EMOSI: TEGAS] Saat ini ada ${pendingErr} soal belum dikuasai di Error Log. Buka Arena lalu selesaikan review ulang sekarang.`;
      }
      return `[EMOSI: SELAW] Di Error Log kamu saat ini ada ${pendingErr} catatan yang belum dikuasai, ${name}. Enaknya kita cicil review pelan-pelan di tab Arena biar jebakan yang sama nggak kejadian lagi di SNBT.`;
    }

    // 7. Respon umum murni tutor sesuai kepribadian
    if (modeId === 'keras') {
      return `[EMOSI: TEGAS] Fokus ${name}! Targetmu ${target}. Hari ini sudah ${todaySum.total}/${dailyTarget} soal. Sebutkan bab materi, rumus yang ingin kamu bedah, atau langsung sikat latihan di Arena sekarang!`;
    }
    if (modeId === 'lantam') {
      return `[EMOSI: MARAH_API] Masih sempat ngobrol santai nih, ${name}? Mending tanya materi yang belum paham (kayak silogisme, bahasa panda, eksponen) atau langsung habisin sisa ${sisaSoal} soal harianmu buat tembus ${target}!`;
    }
    return `[EMOSI: SELAW] Halo ${name}! Aku siap nemenin perjuanganmu menuju ${target}. Mau mulai belajar dari dasar, bahas rumus cepat, atau minta aku tagih progres ${todaySum.total}/${dailyTarget} soal hari ini?`;
  }

  async function testConnectionAndVoice(cfgOverride, statusEl) {
    const profile = global.HudStorage.getProfile();
    const name = profile.name || 'Pejuang';
    const cfg = cfgOverride || global.HudStorage.getAiConfig();
    const provider = cfg.provider || 'auto_3tier';
    const voice = getVoiceParams(cfg.mode || 'selaw', 'SELAW');

    if (provider === 'offline') {
      const msg = `Halo ${name}! Mode Cadangan Offline SNBT GO 2027 PRO aktif dan suara siap digunakan tanpa internet.`;
      if (statusEl) {
        statusEl.textContent = `Mode Offline aktif! "${msg}"`;
        statusEl.className = 'ai-test-status ok';
      }
      global.HudGoSpeak.speak(msg, {
        lang: 'id-ID',
        pitch: voice.pitch,
        rate: voice.rate,
        emotion: 'SENANG',
        label: 'Tes Suara (Offline)',
        sourceKey: 'ai_test_voice',
        onStart: () => setAvatarState('BICARA'),
        onEnd: () => {
          setAvatarState('SENANG');
          scheduleReturnToPolos(3000);
        }
      });
      global.showHudToast('Mode Offline & Suara siap!');
      return true;
    }

    const geminiKey = String(cfg.apiKey || '').trim();
    const geminiModel = cleanModelId(cfg.customModel || cfg.presetModel, 'gemini');
    const nineKey = String(cfg.nineRouterKey || '').trim();
    const nineUrl = String(cfg.nineRouterUrl || 'http://localhost:20128/v1').trim();
    const nineModel = String(cfg.nineRouterModel || 'auto').trim() || 'auto';
    const orKey = String(cfg.openrouterKey || '').trim();
    const orModel = cleanModelId(cfg.customModel || cfg.openrouterPreset, 'openrouter');

    const testPrompt = `Sapa ${name} dan konfirmasi koneksi SNBT GO 2027 PRO berhasil.`;
    const testSys = 'Jawab dalam 1 kalimat singkat ramah berbahasa Indonesia.';

    // Build test sequence based on selected routing mode
    const chain = [];
    if (provider === 'auto_3tier' || provider === 'gemini') {
      if (geminiKey) chain.push({ id: 'gemini', name: 'Google Gemini', key: geminiKey, model: geminiModel });
      if (nineKey) chain.push({ id: '9router', name: '9Router', key: nineKey, model: nineModel, url: nineUrl });
    } else if (provider === '9router') {
      if (nineKey) chain.push({ id: '9router', name: '9Router', key: nineKey, model: nineModel, url: nineUrl });
    } else if (provider === 'openrouter') {
      if (orKey) chain.push({ id: 'openrouter', name: 'OpenRouter', key: orKey, model: orModel });
    }

    if (!chain.length) {
      if (statusEl) {
        statusEl.textContent = 'Belum ada API Key diisi. Isi Gemini atau 9Router API Key terlebih dahulu.';
        statusEl.className = 'ai-test-status err';
      }
      global.showHudToast('Isi API Key terlebih dahulu.');
      return false;
    }

    let lastErr = '';
    for (let i = 0; i < chain.length; i++) {
      const step = chain[i];
      if (statusEl) {
        statusEl.textContent = `Menguji ${step.name} (${step.model})...`;
        statusEl.className = 'ai-test-status loading';
      }
      try {
        const reply = await callProviderWithRetry(step.id, step.key, step.model, testSys, [], testPrompt, step.url);
        const clean = global.HudGoSpeak.stripEmotionTags(reply);
        const fallbackInfo = i > 0 ? ' (Fallback aktif!)' : '';
        if (statusEl) {
          statusEl.textContent = `Terhubung ke ${step.name} (${step.model})${fallbackInfo}! "${clean}"`;
          statusEl.className = 'ai-test-status ok';
        }
        global.HudGoSpeak.speak(clean, {
          lang: 'id-ID',
          pitch: voice.pitch,
          rate: voice.rate,
          emotion: 'SENANG',
          label: `Tes Suara (${step.name})`,
          sourceKey: 'ai_test_voice',
          onStart: () => setAvatarState('BICARA'),
          onEnd: () => {
            setAvatarState('SENANG');
            scheduleReturnToPolos(3000);
          }
        });
        global.showHudToast(`Koneksi ${step.name} & Suara berhasil!`);
        return true;
      } catch (err) {
        lastErr = `${step.name}: ${(err && err.message) || 'Gagal'}`;
      }
    }

    if (statusEl) {
      statusEl.textContent = `Semua tier online gagal (${lastErr}). Mode Cadangan Offline tetap siap.`;
      statusEl.className = 'ai-test-status err';
    }
    global.showHudToast('Server online sibuk/gagal — cek key atau gunakan Mode Offline.');
    return false;
  }

  function renderChatList() {
    const listEl = document.getElementById('mentor-chat-list');
    if (!listEl) return;

    const history = global.HudStorage.getAiHistory();
    const profile = global.HudStorage.getProfile();
    const userName = profile.name || 'Pejuang';
    const cfg = global.HudStorage.getAiConfig();
    const mode = MODES[cfg.mode] || MODES.selaw;

    if (!history.length) {
      listEl.innerHTML = `
        <div class="chat-empty-state">
          <div class="chat-empty-title">Halo, ${escapeHtml(userName)}! AI Mentor (${escapeHtml(mode.label)}) siap bantu.</div>
          <p class="muted">Tanyakan soal SNBT, minta dibikinkan analogi rumus, atau coba tantang Mode Lantam (lalu bentak kalau terlalu galak!).</p>
          <div class="chat-quick-chips">
            <button type="button" class="btn-chip js-mentor-prompt" data-prompt="Jelaskan rumus cepat fungsi kuadrat pakai analogi sederhana dong!">Analogi Rumus Kuadrat</button>
            <button type="button" class="btn-chip js-mentor-prompt" data-prompt="Tagih target belajarku hari ini dong, aku lagi agak malas.">Tagih Target Hari Ini</button>
            <button type="button" class="btn-chip js-mentor-prompt" data-prompt="DIEM!! JANGAN NGEGAS DONG!!">Tes Pemicu Ciut</button>
          </div>
        </div>
      `;
      return;
    }

    listEl.innerHTML = history
      .map((msg) => {
        const isUser = msg.role === 'user';
        const emoBadge = !isUser && msg.emotion
          ? `<span class="chat-emo-tag ${(EMOTION_META[msg.emotion] || EMOTION_META.SELAW).pillClass}">${escapeHtml((EMOTION_META[msg.emotion] || EMOTION_META.SELAW).label)}</span>`
          : '';
        const ic = global.HudIcons || {};
        const speakBtn = !isUser
          ? `<button type="button" class="btn-chat-speak js-chat-replay" data-msg-id="${escapeHtml(msg.id)}" title="Bacakan ulang">${ic.volume || ''} Dengar</button>`
          : '';
        return `
          <div class="chat-row ${isUser ? 'is-user' : 'is-ai'}">
            <div class="chat-bubble ${isUser ? 'bubble-user' : 'bubble-ai'}">
              ${!isUser ? `<div class="chat-bubble-meta">${emoBadge}${speakBtn}</div>` : ''}
              <div class="chat-bubble-text">${formatChatText(msg.cleanText || msg.text)}</div>
            </div>
          </div>
        `;
      })
      .join('');

    listEl.scrollTop = listEl.scrollHeight;
  }

  function syncModeUI() {
    const cfg = global.HudStorage.getAiConfig();
    const modeId = MODES[cfg.mode] ? cfg.mode : 'selaw';
    const mode = MODES[modeId];

    document.querySelectorAll('.js-mentor-mode').forEach((btn) => {
      const active = btn.dataset.mode === modeId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const descEl = document.getElementById('mentor-mode-desc');
    if (descEl) {
      descEl.textContent = `${mode.label}: ${mode.desc} (Pitch ${mode.voice.pitch} • Rate ${mode.voice.rate}x)`;
    }

    const autoSpeakBtn = document.getElementById('btn-mentor-autospeak');
    const ic = global.HudIcons || {};
    if (autoSpeakBtn) {
      const on = cfg.autoSpeak !== false;
      autoSpeakBtn.innerHTML = on
        ? `${ic.volume || ''} Auto-Suara: ON`
        : `${ic.volumeOff || ''} Auto-Suara: OFF`;
      autoSpeakBtn.classList.toggle('active-gold', on);
    }

    const modelBadge = document.getElementById('mentor-model-badge');
    if (modelBadge) {
      const provider = cfg.provider || 'auto_3tier';
      const hasGemini = Boolean(String(cfg.apiKey || '').trim());
      const has9r = Boolean(String(cfg.nineRouterKey || '').trim());
      const hasOr = Boolean(String(cfg.openrouterKey || '').trim());
      const modelId = global.HudStorage.getEffectiveModelId();

      if (provider === 'offline') {
        modelBadge.textContent = 'Mode Cadangan Offline';
        modelBadge.classList.remove('warn');
      } else if (provider === 'auto_3tier') {
        const tiers = [hasGemini ? 'Gemini' : null, has9r ? '9Router' : null, 'Offline'].filter(Boolean).join(' → ');
        modelBadge.textContent = `3-Tier: ${tiers}`;
        modelBadge.classList.toggle('warn', !hasGemini && !has9r);
      } else if (provider === '9router') {
        modelBadge.textContent = has9r ? `9Router: ${cfg.nineRouterModel || 'auto'}` : '9Router (Key kosong)';
        modelBadge.classList.toggle('warn', !has9r);
      } else if (provider === 'openrouter') {
        modelBadge.textContent = hasOr ? `OpenRouter: ${modelId}` : 'OpenRouter (Auto-Offline)';
        modelBadge.classList.toggle('warn', !hasOr);
      } else {
        modelBadge.textContent = hasGemini ? `Gemini: ${modelId}` : 'Gemini (Auto-Offline)';
        modelBadge.classList.toggle('warn', !hasGemini);
      }
    }

    setAvatarState(mode.idleAvatarState || 'POLOS');
  }

  async function sendUserMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text || isBusy) return;

    const cfg = global.HudStorage.getAiConfig();
    const provider = cfg.provider || 'auto_3tier';
    const modeId = MODES[cfg.mode] ? cfg.mode : 'selaw';
    const allowOfflineFallback = cfg.offlineFallback !== false;

    const geminiKey = String(cfg.apiKey || '').trim();
    const geminiModel = cleanModelId(cfg.customModel || cfg.presetModel, 'gemini');
    const nineKey = String(cfg.nineRouterKey || '').trim();
    const nineUrl = String(cfg.nineRouterUrl || 'http://localhost:20128/v1').trim();
    const nineModel = String(cfg.nineRouterModel || 'auto').trim() || 'auto';
    const orKey = String(cfg.openrouterKey || '').trim();
    const orModel = cleanModelId(cfg.customModel || cfg.openrouterPreset, 'openrouter');

    const ciutTriggered = detectCiutTrigger(text);
    const historyBefore = global.HudStorage.getAiHistory().slice();

    global.HudStorage.appendAiMessage({
      id: 'u_' + Date.now(),
      role: 'user',
      text,
      cleanText: text,
      mode: modeId,
      ts: Date.now()
    });
    renderChatList();

    const inputEl = document.getElementById('mentor-chat-input');
    if (inputEl) inputEl.value = '';

    isBusy = true;
    clearSettleTimer();
    setAvatarState(ciutTriggered ? 'CIUT' : 'MIKIR');
    const sendBtn = document.getElementById('btn-mentor-send');
    if (sendBtn) {
      sendBtn.disabled = true;
      sendBtn.textContent = '...';
    }

    try {
      let rawReply = '';
      if (provider === 'offline') {
        rawReply = generateOfflineReply(text, modeId, ciutTriggered);
      } else if (typeof navigator !== 'undefined' && navigator.onLine === false && allowOfflineFallback) {
        rawReply = generateOfflineReply(text, modeId, ciutTriggered);
      } else {
        const systemPrompt = buildSystemPrompt(modeId, ciutTriggered);
        const chain = [];
        if (provider === 'auto_3tier' || provider === 'gemini') {
          if (geminiKey) chain.push({ id: 'gemini', name: 'Gemini', key: geminiKey, model: geminiModel });
          if (nineKey) chain.push({ id: '9router', name: '9Router', key: nineKey, model: nineModel, url: nineUrl });
        } else if (provider === '9router') {
          if (nineKey) chain.push({ id: '9router', name: '9Router', key: nineKey, model: nineModel, url: nineUrl });
        } else if (provider === 'openrouter') {
          if (orKey) chain.push({ id: 'openrouter', name: 'OpenRouter', key: orKey, model: orModel });
        }

        for (let i = 0; i < chain.length; i++) {
          const tier = chain[i];
          try {
            rawReply = await callProviderWithRetry(tier.id, tier.key, tier.model, systemPrompt, historyBefore, text, tier.url);
            break;
          } catch (tierErr) {
            // Lanjut otomatis secara senyap ke tier berikutnya
          }
        }

        if (!rawReply) {
          rawReply = generateOfflineReply(text, modeId, ciutTriggered);
        }
      }

      const parsed = parseAiReply(rawReply, modeId, ciutTriggered);

      const aiMsg = {
        id: 'm_' + Date.now(),
        role: 'model',
        text: parsed.cleanText,
        cleanText: parsed.cleanText,
        emotion: parsed.emotion,
        mode: modeId,
        ts: Date.now()
      };
      global.HudStorage.appendAiMessage(aiMsg);
      setEmotion(parsed.emotion);
      renderChatList();

      if (cfg.autoSpeak !== false) {
        speakMentorReply(parsed.cleanText, modeId, parsed.emotion, aiMsg.id);
      } else {
        scheduleReturnToPolos(3000);
      }
    } catch (err) {
      const fallbackRaw = generateOfflineReply(text, modeId, ciutTriggered);
      const parsedFallback = parseAiReply(fallbackRaw, modeId, ciutTriggered);
      global.HudStorage.appendAiMessage({
        id: 'm_' + Date.now(),
        role: 'model',
        text: parsedFallback.cleanText,
        cleanText: parsedFallback.cleanText,
        emotion: parsedFallback.emotion,
        mode: modeId,
        ts: Date.now()
      });
      setEmotion(parsedFallback.emotion);
      renderChatList();
    } finally {
      isBusy = false;
      if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.textContent = 'Kirim';
      }
    }
  }

  function setupSpeechRecognition() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const micBtn = document.getElementById('btn-mentor-mic');
    const micStatus = document.getElementById('mentor-mic-status');
    const inputEl = document.getElementById('mentor-chat-input');

    if (!micBtn) return;

    if (!SpeechRec) {
      micBtn.addEventListener('click', () => {
        global.showHudToast('Browser/WebView ini belum mendukung input mikrofon (SpeechRecognition).');
      });
      return;
    }

    recognition = new SpeechRec();
    recognition.lang = 'id-ID';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      isListening = true;
      micBtn.classList.add('recording');
      if (micStatus) {
        micStatus.textContent = 'Mendengarkan... silakan bicara sekarang.';
        micStatus.classList.remove('hidden');
      }
    };

    recognition.onresult = (event) => {
      let transcript = '';
      let isFinal = false;
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
        if (event.results[i].isFinal) isFinal = true;
      }
      if (inputEl && transcript) {
        inputEl.value = transcript.trim();
      }
      if (isFinal && transcript.trim()) {
        sendUserMessage(transcript.trim());
      }
    };

    recognition.onerror = (e) => {
      isListening = false;
      micBtn.classList.remove('recording');
      if (micStatus) micStatus.classList.add('hidden');
      if (e && e.error !== 'no-speech' && e.error !== 'aborted') {
        global.showHudToast(`Mikrofon tidak aktif (${e.error}). Cek izin mikrofon.`);
      }
    };

    recognition.onend = () => {
      isListening = false;
      micBtn.classList.remove('recording');
      if (micStatus) micStatus.classList.add('hidden');
    };

    micBtn.addEventListener('click', () => {
      if (global.HudGoSpeak) global.HudGoSpeak.stop();
      if (isListening) {
        try { recognition.stop(); } catch (e) {}
      } else {
        try { recognition.start(); } catch (e) {
          global.showHudToast('Tidak dapat memulai mikrofon.');
        }
      }
    });
  }

  function renderProviderFields(prefix, provider, cfg) {
    const provEl = document.getElementById(`${prefix}-provider`);
    const keyWrap = document.getElementById(`${prefix}-key-wrap`);
    const modelWrap = document.getElementById(`${prefix}-model-wrap`);
    const nineWrap = document.getElementById(`${prefix}-9router-wrap`);
    const keyLabel = document.getElementById(`${prefix}-api-key-label`);
    const kEl = document.getElementById(`${prefix}-api-key`);
    const prEl = document.getElementById(`${prefix}-preset-model`);
    const cuEl = document.getElementById(`${prefix}-custom-model`);
    const nineKeyEl = document.getElementById(`${prefix}-9r-key`);
    const nineUrlEl = document.getElementById(`${prefix}-9r-url`);
    const nineModelEl = document.getElementById(`${prefix}-9r-model`);
    const elKeyEl = document.getElementById(`${prefix}-el-key`);
    const elModelEl = document.getElementById(`${prefix}-el-model`);
    const elVoiceEl = document.getElementById(`${prefix}-el-voice`);
    const fbEl = document.getElementById(`${prefix}-offline-fallback`);

    if (provEl) provEl.value = provider;
    if (fbEl) fbEl.checked = cfg.offlineFallback !== false;
    if (elKeyEl) elKeyEl.value = cfg.elevenLabsKey || '';
    if (elModelEl) elModelEl.value = cfg.elevenLabsModel || 'eleven_flash_v2_5';
    if (elVoiceEl) elVoiceEl.value = cfg.elevenLabsVoiceId || 'TrU3igk19A4aIUi2GAA2';

    const showPrimaryKey = provider === 'auto_3tier' || provider === 'gemini' || provider === 'openrouter';
    const showNineRouter = provider === 'auto_3tier' || provider === '9router';

    if (keyWrap) keyWrap.classList.toggle('hidden', !showPrimaryKey);
    if (modelWrap) modelWrap.classList.toggle('hidden', !showPrimaryKey);
    if (nineWrap) nineWrap.classList.toggle('hidden', !showNineRouter);

    if (showPrimaryKey) {
      const isOr = provider === 'openrouter';
      if (keyLabel) keyLabel.textContent = isOr ? 'OpenRouter API Key Pribadi' : 'Tier 1 — Gemini API Key';
      if (kEl) {
        kEl.placeholder = isOr ? 'Tempel sk-or-v1-... dari openrouter.ai/keys' : 'Tempel AIzaSy... dari aistudio.google.com';
        kEl.value = isOr ? (cfg.openrouterKey || '') : (cfg.apiKey || '');
      }
      if (prEl) {
        const list = isOr ? PROVIDER_PRESETS.openrouter : PROVIDER_PRESETS.gemini;
        prEl.innerHTML = list.map((o) => `<option value="${o.value}">${o.label}</option>`).join('');
        prEl.value = isOr ? (cfg.openrouterPreset || 'openrouter/free') : (cfg.presetModel || 'gemini-3.8-flash');
      }
      if (cuEl) {
        cuEl.placeholder = isOr ? 'Opsional, misal: meta-llama/llama-3.3-70b-instruct:free' : 'Opsional, misal: gemini-3.8-flash';
        cuEl.value = cfg.customModel || '';
      }
    }

    if (showNineRouter) {
      if (nineKeyEl) nineKeyEl.value = cfg.nineRouterKey || '';
      if (nineUrlEl) nineUrlEl.value = cfg.nineRouterUrl || 'http://localhost:20128/v1';
      if (nineModelEl) nineModelEl.value = cfg.nineRouterModel || 'auto';
    }
  }

  function syncByokForms() {
    const cfg = global.HudStorage.getAiConfig();
    const provider = cfg.provider || 'auto_3tier';
    renderProviderFields('mentor', provider, cfg);
    renderProviderFields('profil', provider, cfg);
    syncModeUI();
  }

  function bindByokPanel(prefix) {
    const form = document.getElementById(`${prefix}-byok-form`);
    const provSelect = document.getElementById(`${prefix}-provider`);
    const keyInput = document.getElementById(`${prefix}-api-key`);
    const presetSelect = document.getElementById(`${prefix}-preset-model`);
    const customInput = document.getElementById(`${prefix}-custom-model`);
    const nineKeyInput = document.getElementById(`${prefix}-9r-key`);
    const nineUrlInput = document.getElementById(`${prefix}-9r-url`);
    const nineModelInput = document.getElementById(`${prefix}-9r-model`);
    const elKeyInput = document.getElementById(`${prefix}-el-key`);
    const elModelSelect = document.getElementById(`${prefix}-el-model`);
    const elVoiceInput = document.getElementById(`${prefix}-el-voice`);
    const fbCheck = document.getElementById(`${prefix}-offline-fallback`);
    const toggleKeyBtn = document.getElementById(`${prefix}-toggle-key`);
    const toggle9rBtn = document.getElementById(`${prefix}-toggle-9r-key`);
    const toggleElBtn = document.getElementById(`${prefix}-toggle-el-key`);
    const testElBtn = document.getElementById(`${prefix}-test-el`);
    const refresh9rBtn = document.getElementById(`${prefix}-9r-refresh`);
    const testBtn = document.getElementById(`${prefix}-test-ai`);
    const statusEl = document.getElementById(`${prefix}-test-status`);

    // Auto-simpan langsung saat input ElevenLabs diubah agar user tidak lupa klik Simpan
    const autoSaveEleven = () => {
      global.HudStorage.saveAiConfig({
        elevenLabsKey: elKeyInput ? elKeyInput.value.trim() : '',
        elevenLabsModel: elModelSelect ? elModelSelect.value : 'eleven_flash_v2_5',
        elevenLabsVoiceId: (elVoiceInput ? elVoiceInput.value.trim() : '') || 'TrU3igk19A4aIUi2GAA2'
      });
    };
    if (elKeyInput) elKeyInput.addEventListener('change', autoSaveEleven);
    if (elModelSelect) elModelSelect.addEventListener('change', autoSaveEleven);
    if (elVoiceInput) elVoiceInput.addEventListener('change', autoSaveEleven);

    if (toggleElBtn && elKeyInput) {
      toggleElBtn.addEventListener('click', () => {
        const isPwd = elKeyInput.type === 'password';
        elKeyInput.type = isPwd ? 'text' : 'password';
        toggleElBtn.textContent = isPwd ? 'Sembunyikan' : 'Lihat';
      });
    }

    if (form) {
      form.querySelectorAll('.js-el-voice-preset').forEach((chip) => {
        chip.addEventListener('click', () => {
          if (elVoiceInput && chip.dataset.voiceId) {
            elVoiceInput.value = chip.dataset.voiceId;
            autoSaveEleven();
            syncByokForms();
            global.showHudToast(`Voice ID aktif: ${chip.dataset.voiceName || chip.dataset.voiceId}`);
          }
        });
      });
    }

    if (testElBtn) {
      testElBtn.addEventListener('click', async () => {
        const savedCfg = saveFromForm();
        if (statusEl) {
          statusEl.textContent = 'Menguji suara ElevenLabs & animasi BICARA avatar...';
          statusEl.className = 'ai-test-status loading';
        }
        const modeObj = MODES[savedCfg.mode] || MODES.selaw;
        const emo = modeObj.defaultEmotion || 'SELAW';
        const res = await global.HudGoSpeak.testAvatarVoice(
          'Halo pejuang SNBT! Coba dengar cara bacaku sekarang untuk persamaan kuadrat ax^2 + bx + c = 0, nilai 2x - 5 = 9, dan rumus -b/2a. Jauh lebih jelas kan?',
          emo,
          {
            onStart: () => setAvatarState('BICARA'),
            onEnd: () => {
              setAvatarState(emotionToAvatarState(emo));
              scheduleReturnToPolos(3000);
            }
          }
        );
        if (statusEl && res) {
          statusEl.textContent = res.message;
          statusEl.className = res.ok ? 'ai-test-status ok' : 'ai-test-status err';
        }
      });
    }

    if (refresh9rBtn) {
      refresh9rBtn.addEventListener('click', async () => {
        const url = (nineUrlInput ? nineUrlInput.value.trim() : '') || 'http://localhost:20128/v1';
        const key = nineKeyInput ? nineKeyInput.value.trim() : '';
        if (statusEl) {
          statusEl.textContent = 'Mengambil daftar combo & model dari 9Router...';
          statusEl.className = 'ai-test-status loading';
        }
        try {
          const list = await fetchNineRouterModels(url, key);
          const best = pickBestNineRouterModel(list);
          if (best && nineModelInput && (!nineModelInput.value.trim() || nineModelInput.value.trim().toLowerCase() === 'auto')) {
            nineModelInput.value = best;
          }
          const preview = list.slice(0, 5).map((m) => m.id).join(', ');
          if (statusEl) {
            statusEl.textContent = `Ditemukan ${list.length} model/combo (${preview}${list.length > 5 ? ', ...' : ''}). Dipilih: ${nineModelInput ? nineModelInput.value : best}`;
            statusEl.className = 'ai-test-status ok';
          }
          global.showHudToast(`${list.length} model/combo 9Router dimuat!`);
        } catch (err) {
          const msg = (err && err.message) || 'Gagal mengambil daftar model 9Router.';
          if (statusEl) {
            statusEl.textContent = `Gagal memuat model 9Router: ${msg}`;
            statusEl.className = 'ai-test-status err';
          }
          global.showHudToast('Gagal menghubungi 9Router.');
        }
      });
    }

    if (provSelect) {
      provSelect.addEventListener('change', () => {
        const nextProvider = provSelect.value || 'auto_3tier';
        const cfg = global.HudStorage.getAiConfig();
        renderProviderFields(prefix, nextProvider, cfg);
      });
    }

    if (toggleKeyBtn && keyInput) {
      toggleKeyBtn.addEventListener('click', () => {
        const isPwd = keyInput.type === 'password';
        keyInput.type = isPwd ? 'text' : 'password';
        toggleKeyBtn.textContent = isPwd ? 'Sembunyikan' : 'Lihat';
      });
    }

    if (toggle9rBtn && nineKeyInput) {
      toggle9rBtn.addEventListener('click', () => {
        const isPwd = nineKeyInput.type === 'password';
        nineKeyInput.type = isPwd ? 'text' : 'password';
        toggle9rBtn.textContent = isPwd ? 'Sembunyikan' : 'Lihat';
      });
    }

    function saveFromForm() {
      const provider = provSelect ? provSelect.value : 'auto_3tier';
      const keyVal = keyInput ? keyInput.value.trim() : '';
      const presetVal = presetSelect ? presetSelect.value : (provider === 'openrouter' ? 'openrouter/free' : 'gemini-3.8-flash');
      const customVal = customInput ? customInput.value.trim() : '';
      const offlineFallback = fbCheck ? fbCheck.checked : true;

      const patch = {
        provider,
        customModel: customVal,
        offlineFallback,
        elevenLabsKey: elKeyInput ? elKeyInput.value.trim() : '',
        elevenLabsModel: elModelSelect ? elModelSelect.value : 'eleven_flash_v2_5',
        elevenLabsVoiceId: (elVoiceInput ? elVoiceInput.value.trim() : '') || 'TrU3igk19A4aIUi2GAA2'
      };
      if (provider === 'openrouter') {
        patch.openrouterKey = keyVal;
        patch.openrouterPreset = presetVal;
      } else if (provider === 'gemini' || provider === 'auto_3tier') {
        patch.apiKey = keyVal;
        patch.presetModel = presetVal;
      }
      if (provider === 'auto_3tier' || provider === '9router') {
        patch.nineRouterKey = nineKeyInput ? nineKeyInput.value.trim() : '';
        patch.nineRouterUrl = (nineUrlInput ? nineUrlInput.value.trim() : '') || 'http://localhost:20128/v1';
        patch.nineRouterModel = (nineModelInput ? nineModelInput.value.trim() : '') || 'auto';
      }

      const savedCfg = global.HudStorage.saveAiConfig(patch);
      syncByokForms();
      return savedCfg;
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        saveFromForm();
        global.showHudToast('Pengaturan AI 3-Tier berhasil disimpan!');
      });
    }

    if (testBtn) {
      testBtn.addEventListener('click', () => {
        const savedCfg = saveFromForm();
        testConnectionAndVoice(savedCfg, statusEl);
      });
    }
  }

  function init() {
    // Mode switcher
    document.querySelectorAll('.js-mentor-mode').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modeId = btn.dataset.mode;
        if (!MODES[modeId]) return;
        global.HudStorage.saveAiConfig({ mode: modeId });
        syncModeUI();
        renderChatList();
        global.showHudToast(`Mode AI Mentor: ${MODES[modeId].label}`);
      });
    });

    // Toggle auto-speak
    const autoSpeakBtn = document.getElementById('btn-mentor-autospeak');
    if (autoSpeakBtn) {
      autoSpeakBtn.addEventListener('click', () => {
        const cfg = global.HudStorage.getAiConfig();
        const next = cfg.autoSpeak === false;
        global.HudStorage.saveAiConfig({ autoSpeak: next });
        syncModeUI();
      });
    }

    // Toggle inline BYOK panel on AI Mentor tab
    const toggleByokBtn = document.getElementById('btn-toggle-mentor-byok');
    const byokPanel = document.getElementById('mentor-byok-panel');
    if (toggleByokBtn && byokPanel) {
      toggleByokBtn.addEventListener('click', () => {
        byokPanel.classList.toggle('hidden');
      });
    }

    // Clear chat
    const clearBtn = document.getElementById('btn-mentor-clear');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (global.HudGoSpeak) global.HudGoSpeak.stop();
        global.HudStorage.clearAiHistory();
        const cfg = global.HudStorage.getAiConfig();
        setEmotion((MODES[cfg.mode] || MODES.selaw).defaultEmotion);
        renderChatList();
        global.showHudToast('Riwayat obrolan AI dibersihkan.');
      });
    }

    // Send chat form
    const chatForm = document.getElementById('mentor-chat-form');
    const chatInput = document.getElementById('mentor-chat-input');
    if (chatForm && chatInput) {
      chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        sendUserMessage(chatInput.value);
      });
    }

    // Quick prompt chips & replay buttons
    const chatList = document.getElementById('mentor-chat-list');
    if (chatList) {
      chatList.addEventListener('click', (e) => {
        const promptBtn = e.target.closest('.js-mentor-prompt');
        if (promptBtn) {
          sendUserMessage(promptBtn.dataset.prompt || '');
          return;
        }
        const replayBtn = e.target.closest('.js-chat-replay');
        if (replayBtn) {
          const id = replayBtn.dataset.msgId;
          const msg = global.HudStorage.getAiHistory().find((m) => m.id === id);
          if (msg) {
            setEmotion(msg.emotion || 'SELAW');
            speakMentorReply(msg.cleanText || msg.text, msg.mode || 'selaw', msg.emotion || 'SELAW', msg.id);
          }
        }
      });
    }

    // Sync dua arah animasi BICARA maskot dengan global GOSpeak state (ElevenLabs & TTS Offline)
    document.addEventListener('gospeak:state', (e) => {
      if (e.detail && e.detail.speaking) {
        setSpeakingAnim(true);
      } else {
        setSpeakingAnim(false);
      }
    });

    bindByokPanel('mentor');
    bindByokPanel('profil');
    setupSpeechRecognition();
    syncByokForms();
    renderChatList();
  }

  // =========================================================================
  // KONTEKSTUAL AI BUBBLE PIPELINE (SUNTIKAN KONTEKS OTOMATIS MATERI / SOAL)
  // =========================================================================
  function buildContextualSystemPrompt(modeId, ciutTriggered, contextObj) {
    const basePrompt = buildSystemPrompt(modeId, ciutTriggered);
    if (!contextObj || !contextObj.active) return basePrompt;

    let ctxSection = '\n\n=== KONTEKS TERSEMBUNYI LAYAR BELAJAR PENGGUNA SAAT INI ===\n';
    if (contextObj.type === 'materi') {
      ctxSection += `Mode Layar: Membaca Materi Bab\nSubtes: ${contextObj.subtes || '-'}\nBab: ${contextObj.bab || contextObj.title || '-'}\nIsi Materi & Rumus Sakti:\n${contextObj.contentText || '-'}\n`;
      ctxSection += `\nInstruksi Konteks Materi: Jawab pertanyaan pengguna dengan mengacu langsung pada konsep/rumus bab di atas. Gunakan contoh konkret yang mudah dicerna sesuai kepribadian mode aktif.`;
    } else {
      ctxSection += `Mode Layar: Mengerjakan Soal (${contextObj.sourceLabel || 'Latsol/Drilling'})\nID Soal: ${contextObj.questionId || '-'} | Subtes: ${contextObj.subtes || '-'} | Bab: ${contextObj.bab || '-'}\n`;
      if (contextObj.wacana) {
        ctxSection += `Teks Wacana:\n${contextObj.wacana}\n`;
      }
      ctxSection += `Pertanyaan:\n${contextObj.pertanyaan || '-'}\nOpsi Jawaban:\n${contextObj.opsiText || '-'}\n`;
      ctxSection += `Petunjuk Awal: ${contextObj.tipText || '-'}\n`;
      if (contextObj.answered) {
        ctxSection += `Status Pengerjaan: Pengguna SUDAH menjawab (${contextObj.userAnswerInfo || '-'}).\nReferensi Kunci & Pembahasan Resmi:\n${contextObj.solutionText || '-'}\n`;
        ctxSection += `\nInstruksi Konteks Soal: Karena pengguna sudah menjawab, kamu bebas menjelaskan letak kekeliruan opsi pengecoh atau membedah langkah pembahasannya secara jernih.`;
      } else {
        ctxSection += `Status Pengerjaan: Pengguna BELUM mengunci jawaban.\nReferensi Internal Tutor (JANGAN bocorkan huruf kunci kecuali diminta eksplisit): ${contextObj.solutionText || '-'}\n`;
        ctxSection += `\nInstruksi Konteks Soal: Jika pengguna meminta petunjuk/hint/langkah pertama, arahkan cara berpikirnya tanpa langsung membocorkan huruf kunci jawaban akhir! Namun jika pengguna secara eksplisit meminta jawaban lengkapnya, jelaskan langkah demi langkah.`;
      }
    }
    return basePrompt + ctxSection;
  }

  function generateContextualOfflineReply(userText, modeId, ciutTriggered, contextObj) {
    const profile = global.HudStorage.getProfile() || {};
    const name = profile.name || 'Pejuang';

    if (ciutTriggered) {
      return `[EMOSI: CIUT_LOVE] I-iya Kak ${name}, maaf banget jangan marah dong... aku jelasin pelan-pelan dan lembut kok sekarang!`;
    }

    if (!contextObj || !contextObj.active) {
      return generateOfflineReply(userText, modeId, ciutTriggered);
    }

    const qLower = String(userText || '').toLowerCase();
    const prefixSelaw = `[EMOSI: SELAW] Santai ${name}, kita bedah bareng ya! `;
    const prefixKeras = `[EMOSI: TEGAS] Perhatikan inti poinnya, ${name}! `;
    const prefixLantam = `[EMOSI: MARAH_API] Fokus makanya baca baik-baik, ${name}! Nih simak: `;
    const opener = modeId === 'keras' ? prefixKeras : modeId === 'lantam' ? prefixLantam : prefixSelaw;

    if (contextObj.type === 'materi') {
      if (/contoh|latihan|soal/.test(qLower) && contextObj.exampleText) {
        return `${opener}Untuk materi **${contextObj.bab}**, coba perhatikan contoh ini:\n${contextObj.exampleText}`;
      }
      if (/rumus|trik|cepat|jebakan/.test(qLower) && contextObj.tipText) {
        return `${opener}Ini poin kunci & trik cepat untuk **${contextObj.bab}**:\n${contextObj.tipText}`;
      }
      return `${opener}Inti konsep dari **${contextObj.bab}**:\n${contextObj.summaryText || contextObj.tipText || contextObj.contentText}`;
    }

    // Konteks Soal (Latsol Bab / Mode Drilling / Quiz)
    const asksFull = /kunci|jawaban|hasil akhir|bahas lengkap|pembahasan|kenapa|salah/.test(qLower) || Boolean(contextObj.answered);
    if (!asksFull || /petunjuk|hint|langkah pertama|awal|mulai dari mana/.test(qLower)) {
      const hintCore = contextObj.tipText || 'Identifikasi informasi yang diketahui, lalu eliminasi opsi yang paling ekstrem atau bertentangan.';
      const chapRule = contextObj.chapterRumus ? `\n\nIngat juga trik **${contextObj.bab}**:\n${contextObj.chapterRumus}` : '';
      return `${opener}${hintCore}${chapRule}\n\nCoba terapkan dulu ke opsinya—kalau mau lihat langkah tuntasnya, bilang *"Bahas lengkap dong"* ya!`;
    }

    return `${opener}Begini langkah penyelesaian soal ini:\n${contextObj.solutionText || contextObj.tipText}`;
  }

  async function askContextualQuestion(rawText, contextObj, miniHistory) {
    const text = String(rawText || '').trim();
    const cfg = global.HudStorage.getAiConfig();
    const provider = cfg.provider || 'auto_3tier';
    const modeId = MODES[cfg.mode] ? cfg.mode : 'selaw';

    const geminiKey = String(cfg.apiKey || '').trim();
    const geminiModel = cleanModelId(cfg.customModel || cfg.presetModel, 'gemini');
    const nineKey = String(cfg.nineRouterKey || '').trim();
    const nineUrl = String(cfg.nineRouterUrl || 'http://localhost:20128/v1').trim();
    const nineModel = String(cfg.nineRouterModel || 'auto').trim() || 'auto';
    const orKey = String(cfg.openrouterKey || '').trim();
    const orModel = cleanModelId(cfg.customModel || cfg.openrouterPreset, 'openrouter');

    const ciutTriggered = detectCiutTrigger(text);
    let rawReply = '';

    if (provider === 'offline' || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      rawReply = generateContextualOfflineReply(text, modeId, ciutTriggered, contextObj);
    } else {
      const systemPrompt = buildContextualSystemPrompt(modeId, ciutTriggered, contextObj);
      const chain = [];
      if (provider === 'auto_3tier' || provider === 'gemini') {
        if (geminiKey) chain.push({ id: 'gemini', name: 'Gemini', key: geminiKey, model: geminiModel });
        if (nineKey) chain.push({ id: '9router', name: '9Router', key: nineKey, model: nineModel, url: nineUrl });
      } else if (provider === '9router') {
        if (nineKey) chain.push({ id: '9router', name: '9Router', key: nineKey, model: nineModel, url: nineUrl });
      } else if (provider === 'openrouter') {
        if (orKey) chain.push({ id: 'openrouter', name: 'OpenRouter', key: orKey, model: orModel });
      }

      for (let i = 0; i < chain.length; i++) {
        const tier = chain[i];
        try {
          rawReply = await callProviderWithRetry(tier.id, tier.key, tier.model, systemPrompt, miniHistory || [], text, tier.url);
          break;
        } catch (tierErr) {
          // Lanjut otomatis secara senyap ke tier berikutnya
        }
      }

      if (!rawReply) {
        rawReply = generateContextualOfflineReply(text, modeId, ciutTriggered, contextObj);
      }
    }

    const parsed = parseAiReply(rawReply, modeId, ciutTriggered);
    return {
      rawText: parsed.cleanText,
      cleanText: parsed.cleanText,
      emotion: parsed.emotion,
      avatarState: emotionToAvatarState(parsed.emotion),
      modeId
    };
  }

  function speakCustomWithPersona(cleanText, modeId, emotion, sourceKey, hooks) {
    if (!global.HudGoSpeak || !cleanText) return;
    const mId = MODES[modeId] ? modeId : ((global.HudStorage.getAiConfig() || {}).mode || 'selaw');
    const voice = getVoiceParams(mId, emotion);
    const label = (emotion === 'CIUT_LOVE' || emotion === 'CIUT')
      ? 'AI Bubble (Ciut)'
      : `AI Bubble (${(MODES[mId] || MODES.selaw).label})`;

    global.HudGoSpeak.speak(cleanText, {
      lang: 'id-ID',
      pitch: voice.pitch,
      rate: voice.rate,
      emotion: emotion || 'SELAW',
      mode: mId,
      label,
      sourceKey: sourceKey || 'ai_bubble_reply',
      onStart: () => {
        if (hooks && typeof hooks.onStart === 'function') hooks.onStart();
      },
      onEnd: () => {
        if (hooks && typeof hooks.onEnd === 'function') hooks.onEnd();
      }
    });
  }

  // Ekspos fungsi global setAvatarState(state) sesuai spesifikasi
  global.setAvatarState = setAvatarState;

  global.HudAiMentor = {
    init,
    syncByokForms,
    syncModeUI,
    renderChatList,
    detectCiutTrigger,
    setEmotion,
    setAvatarState,
    renderAvatarSvg,
    emotionToAvatarState,
    formatChatText,
    askContextualQuestion,
    speakCustomWithPersona,
    MODES,
    EMOTION_META
  };
})(window);
