/* ==========================================================================
   gospeak.js — AI Voice Tutor "GOSpeak" (ElevenLabs BYOK + Hybrid Native/Web TTS)
   - Uses unlocked Web Audio API (AudioContext) so ElevenLabs MP3 NEVER gets
     blocked by browser autoplay policy after async AI responses
   - Default Avatar Voice ID: TrU3igk19A4aIUi2GAA2
   - Real-time gospeak:state events guarantee 2D Avatar BICARA lip-sync
   - Automatic silent fallback to @capacitor-community/text-to-speech / Web Speech
   ========================================================================== */

(function (global) {
  'use strict';

  const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
  const UtteranceCtor = typeof window !== 'undefined' && typeof window.SpeechSynthesisUtterance === 'function'
    ? window.SpeechSynthesisUtterance
    : null;
  const AudioCtxCtor = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)
    ? (window.AudioContext || window.webkitAudioContext)
    : null;

  const DEFAULT_ELEVEN_VOICE = 'TrU3igk19A4aIUi2GAA2';
  const FALLBACK_PREMADE_VOICE = 'EXAVITQu4vr4xnSDxMaL';
  const DEFAULT_ELEVEN_MODEL = 'eleven_flash_v2_5';

  let sharedAudioCtx = null;
  let activeSourceNode = null;
  let activeHtmlAudio = null;
  let activeAudioUrl = '';
  let activeAbortCtrl = null;

  let isSpeaking = false;
  let isPaused = false;
  let currentEngine = 'web'; // 'elevenlabs' | 'native' | 'web'
  let currentLang = 'id-ID';
  let currentLabel = '';
  let currentText = '';
  let currentSubtes = 'PK';
  let currentSourceKey = '';
  let currentRate = 1.0;
  let currentPitch = 1.0;
  let currentEmotion = '';
  let currentCallbacks = null;
  let cachedVoices = [];
  let watchdogTimer = null;
  let pendingSpeakTimer = null;
  let speakSessionId = 0;

  // Unlock Web Audio API synchronously on user gesture so async TTS never hits NotAllowedError
  function ensureAudioContextUnlocked() {
    if (!AudioCtxCtor) return null;
    try {
      if (!sharedAudioCtx) {
        sharedAudioCtx = new AudioCtxCtor();
      }
      if (sharedAudioCtx.state === 'suspended') {
        sharedAudioCtx.resume().catch(() => {});
      }
    } catch (e) {}
    return sharedAudioCtx;
  }

  function getNativeTTS() {
    if (
      typeof window !== 'undefined' &&
      window.Capacitor &&
      window.Capacitor.Plugins &&
      window.Capacitor.Plugins.TextToSpeech
    ) {
      return window.Capacitor.Plugins.TextToSpeech;
    }
    return null;
  }

  function getElevenConfig() {
    // Cek juga input DOM aktif jika user baru mengetik dan belum sempat klik Simpan
    const domKeyEl = typeof document !== 'undefined'
      ? (document.getElementById('mentor-el-key') || document.getElementById('profil-el-key'))
      : null;
    const domVoiceEl = typeof document !== 'undefined'
      ? (document.getElementById('mentor-el-voice') || document.getElementById('profil-el-voice'))
      : null;
    const domModelEl = typeof document !== 'undefined'
      ? (document.getElementById('mentor-el-model') || document.getElementById('profil-el-model'))
      : null;

    const cfg = global.HudStorage && typeof global.HudStorage.getAiConfig === 'function'
      ? global.HudStorage.getAiConfig()
      : {};

    const apiKey = String((cfg && cfg.elevenLabsKey) || (domKeyEl && domKeyEl.value) || '').trim();
    const modelId = String((cfg && cfg.elevenLabsModel) || (domModelEl && domModelEl.value) || DEFAULT_ELEVEN_MODEL).trim() || DEFAULT_ELEVEN_MODEL;
    const voiceId = String((cfg && cfg.elevenLabsVoiceId) || (domVoiceEl && domVoiceEl.value) || DEFAULT_ELEVEN_VOICE).trim() || DEFAULT_ELEVEN_VOICE;

    return { apiKey, modelId, voiceId };
  }

  function getElevenVoiceSettings(emotion) {
    const emo = String(emotion || '').toUpperCase();
    if (emo === 'MARAH_API' || emo === 'MARAH') {
      return {
        stability: 0.35,
        similarity_boost: 0.80,
        style: 0.65,
        use_speaker_boost: true
      };
    }
    if (emo === 'CIUT_LOVE' || emo === 'CIUT') {
      return {
        stability: 0.75,
        similarity_boost: 0.85,
        style: 0.20,
        use_speaker_boost: true
      };
    }
    return {
      stability: 0.55,
      similarity_boost: 0.78,
      style: 0.35,
      use_speaker_boost: true
    };
  }

  function isSupported() {
    const elCfg = getElevenConfig();
    return Boolean(elCfg.apiKey || getNativeTTS() || (synth && UtteranceCtor));
  }

  function getRate() {
    const state = global.HudStorage ? global.HudStorage.getState() : null;
    const raw = state && state.settings ? Number(state.settings.speechRate) : 1.0;
    return raw === 1.25 ? 1.25 : 1.0;
  }

  function loadVoices() {
    if (!synth || typeof synth.getVoices !== 'function') return [];
    try {
      cachedVoices = synth.getVoices() || [];
    } catch (e) {
      cachedVoices = [];
    }
    return cachedVoices;
  }

  if (synth) {
    loadVoices();
    if ('onvoiceschanged' in synth) {
      synth.onvoiceschanged = loadVoices;
    }
  }

  function pickVoice(targetLang) {
    const voices = cachedVoices.length ? cachedVoices : loadVoices();
    if (!voices.length) return null;
    const lower = targetLang.toLowerCase();
    const prefix = lower.split('-')[0];
    const matching = voices.filter((v) => v.lang && (v.lang.toLowerCase() === lower || v.lang.toLowerCase().startsWith(prefix)));
    if (!matching.length) return null;
    // Prioritaskan suara Google / Natural / Online jika tersedia di browser
    return (
      matching.find((v) => /google|natural|online|gadis/i.test(v.name || '')) ||
      matching[0]
    );
  }

  function stripEmotionTags(rawText) {
    return String(rawText || '')
      .replace(/\[\s*EMOSI\s*:\s*[^\]]+\]/gi, '')
      .trim();
  }

  function prepareSpeechText(rawText, lang) {
    let txt = stripEmotionTags(rawText);
    if (!txt) return '';

    const isEn = lang === 'en-US';

    // 1. Bersihkan catatan sistem internal di akhir gelembung agar tidak pernah ikut dibaca oleh TTS
    txt = txt
      .replace(/_\([^)]*(?:Offline|Tutor|Server|Fallback|9Router|Gemini|OpenRouter|API Key|Lokal|sibuk|penuh)[^)]*\)_/gi, ' ')
      .replace(/\((?:Mode Cadangan|Server AI|Tutor Kontekstual|Perangkat Offline|Fallback)[^)]*\)/gi, ' ');

    // 2. Bersihkan blok kode, markdown tebal/miring (tanpa menghapus tanda kali 2 * 3!), dan delimiter LaTeX
    txt = txt
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/`([^`]+)`/g, ' $1 ')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/(^|[\s(])\*([^\s*][^*]*?[^\s*]|\S)\*(?=[\s).,!?:;]|$)/g, '$1$2')
      .replace(/_{1,2}([^\s_][^_]*?[^\s_])_{1,2}/g, '$1')
      .replace(/^#+\s*/gm, '')
      .replace(/\$\$([^$]+)\$\$/g, ' $1 ')
      .replace(/\$([^$]+)\$/g, ' $1 ')
      .replace(/\$/g, ' ');

    // 3. Konversi notasi LaTeX umum (jika model AI mengeluarkan LaTeX)
    txt = txt
      .replace(/\\frac\s*\{([^}]+)\}\s*\{([^}]+)\}/g, isEn ? ' $1 over $2 ' : ' $1 per $2 ')
      .replace(/\\sqrt\s*\[(\d+)\]\s*\{([^}]+)\}/g, isEn ? ' $1th root of $2 ' : ' akar pangkat $1 dari $2 ')
      .replace(/\\sqrt\s*\{([^}]+)\}/g, isEn ? ' square root of $1 ' : ' akar dari $1 ')
      .replace(/\\pm\b/g, ' plus minus ')
      .replace(/\\(?:times|cdot)\b/g, isEn ? ' times ' : ' dikali ')
      .replace(/\\div\b/g, isEn ? ' divided by ' : ' dibagi ')
      .replace(/\\(?:leq|le)\b/g, isEn ? ' less than or equal to ' : ' kurang dari atau sama dengan ')
      .replace(/\\(?:geq|ge)\b/g, isEn ? ' greater than or equal to ' : ' lebih dari atau sama dengan ')
      .replace(/\\(?:neq|ne)\b/g, isEn ? ' not equal to ' : ' tidak sama dengan ')
      .replace(/\\approx\b/g, isEn ? ' approximately ' : ' kira-kira sama dengan ')
      .replace(/\\pi\b/g, ' pi ')
      .replace(/\\alpha\b/g, ' alfa ')
      .replace(/\\beta\b/g, ' beta ')
      .replace(/\\theta\b/g, ' teta ')
      .replace(/\\Delta\b/g, ' delta ');

    if (!isEn) {
      // 4. Tangani istilah khusus Bahasa Indonesia & singkatan sebelum parsing matematika
      txt = txt
        .replace(/\bsumbu-[xX]\b/g, 'sumbu eks')
        .replace(/\bsumbu-[yY]\b/g, 'sumbu ye')
        .replace(/\bsumbu-[zZ]\b/g, 'sumbu zet')
        .replace(/\bke-(\d+)\b/gi, 'ke $1')
        .replace(/\bke-([nNkK])\b/g, 'ke $1')
        .replace(/\bH-(\d+)\b/g, 'H minus $1')
        .replace(/\bs\.d\./gi, 'sampai dengan')
        .replace(/\bmis\./gi, 'misalnya')
        .replace(/\bdtk\/soal\b/gi, 'detik per soal')
        .replace(/\bsoal\/hari\b/gi, 'soal per hari')
        .replace(/\bjam\/hari\b/gi, 'jam per hari')
        .replace(/\bkm\/jam\b/gi, 'kilometer per jam')
        .replace(/\bm\/s\b/g, 'meter per detik')
        .replace(/\b(\d+)\s*dtk\b/gi, '$1 detik')
        .replace(/\b(\d+)\s*mnt\b/gi, '$1 menit')
        .replace(/\b(\d+)j\s*(\d+)m\b/g, '$1 jam $2 menit')
        .replace(/\bSPLDV\b/g, 'S P L D V')
        .replace(/\bSPLTV\b/g, 'S P L T V')
        .replace(/\bFPB\b/g, 'F P B')
        .replace(/\bKPK\b/g, 'K P K');

      // Lindungi kata ulang Bahasa Indonesia (misal: pelan-pelan, soal-soal, rata-rata) agar tanda '-' tidak dibaca "dikurangi"
      txt = txt.replace(/\b([a-zA-Z]{2,})-([a-zA-Z]{2,})\b/g, '$1\uE000$2');

      // Garis miring pada kata biasa (misal: salah/malas, benar/salah) -> "atau"
      txt = txt.replace(/\b([a-zA-Z]{3,})\s*\/\s*([a-zA-Z]{3,})\b/g, '$1 atau $2');

      // Rentang angka dengan satuan (misal: 6-8 jam, 45–90 detik) -> "sampai"
      txt = txt.replace(/(\d+)\s*[–—-]\s*(\d+)\s*(jam|menit|detik|soal|hari|minggu|bulan|tahun|persen|%)/gi, '$1 sampai $2 $3');
    }

    // 5. Perkalian angka yang ditulis dengan huruf 'x' berjarak (misal: "3 x 4" -> "3 dikali 4")
    txt = txt.replace(/(\d+)\s+[xX]\s+(\d+)/g, isEn ? '$1 times $2' : '$1 dikali $2');

    // 6. Notasi fungsi matematika: f^-1(x), f(x), g(x), f(2)
    txt = txt
      .replace(/\b([fghFGH])\s*(?:\^\s*-1|⁻¹)\s*\(\s*([^)]+)\s*\)/g, isEn ? '$1 inverse of $2' : '$1 invers $2')
      .replace(/\b([fghFGH])\s*\(\s*([a-zA-Z0-9]+)\s*\)/g, '$1 $2')
      .replace(/\b([fghFGH])\s*\(\s*([^)]+)\s*\)/g, isEn ? '$1 of $2' : '$1 dari $2');

    // 7. Subskrip (x_1, x₁, x1, U_n, S_n, x_{1,2})
    txt = txt
      .replace(/([xXyYaAbBuUsS])_\{?1\s*,\s*2\}?/g, isEn ? '$1 one two' : '$1 satu dua')
      .replace(/x₁,₂|x_1,2/g, isEn ? 'x one two' : 'x satu dua')
      .replace(/([a-zA-Z])_\{([^}]+)\}/g, '$1 $2')
      .replace(/([xXyYaAbBuUsSmM])_([0-9nNiIjJkK]+)/g, '$1 $2')
      .replace(/([a-zA-Z0-9])₀/g, '$1 0')
      .replace(/([a-zA-Z0-9])₁/g, '$1 1')
      .replace(/([a-zA-Z0-9])₂/g, '$1 2')
      .replace(/([a-zA-Z0-9])₃/g, '$1 3')
      .replace(/([a-zA-Z0-9])ₙ/g, '$1 n')
      .replace(/\b([xXyYmM])([123])\b/g, '$1 $2');

    // 8. Pisahkan suku aljabar gandeng SEBELUM pangkat & operator (agar "ax^2" tidak pernah dibaca "akss kuadrat"!)
    if (!isEn) {
      // Satuan panjang/berat umum tetap utuh sebelum pemisahan angka+huruf
      txt = txt
        .replace(/\b(\d+(?:[.,]\d+)?)\s*cm\b/g, '$1 sentimeter')
        .replace(/\b(\d+(?:[.,]\d+)?)\s*mm\b/g, '$1 milimeter')
        .replace(/\b(\d+(?:[.,]\d+)?)\s*km\b/g, '$1 kilometer')
        .replace(/\b(\d+(?:[.,]\d+)?)\s*kg\b/g, '$1 kilogram');

      // Suku aljabar sebelum pangkat: ax^2, bx², 4ac^2, 2x^3
      txt = txt
        .replace(/\b(\d+)([abcdfghklmnpqrstuvwxyz])([abcdfghklmnpqrstuvwxyz])(?=(?:\^|[²³⁴⁵]))/g, '$1 $2 $3')
        .replace(/\b(\d+)([abcdfghijklmnpqrstuvwxyz])(?=(?:\^|[²³⁴⁵]))/g, '$1 $2')
        .replace(/\b([abcdfghjklmnpqrstuvwxyz])([xyz])(?=(?:\^|[²³⁴⁵]))/g, '$1 $2');

      // Angka diikuti 2 huruf variabel aljabar (misal: 4ac, 2ab, 3xy, 2pr)
      txt = txt.replace(/\b(\d+)([abcdfghklmnpqrstuvwxyz])([abcdfghklmnpqrstuvwxyz])\b/g, '$1 $2 $3');

      // Angka diikuti 1 huruf variabel aljabar (misal: 2x, 3y, 2a, 5b, 10n)
      txt = txt.replace(/\b(\d+)([abcdfghijklmnpqrtuvwxyz])\b/g, '$1 $2');

      // Pasangan huruf variabel dengan x/y/z (ax, bx, cx, dx, px, qx, kx, mx, nx, by, cy, xy, xz, yz)
      txt = txt.replace(/\b([abcdfghjklmnpqrstuvwxyz])([xyz])\b/g, '$1 $2');
    }

    // 9. Pangkat (^2, ², ^3, ³, ^n) & Akar (√, sqrt)
    txt = txt
      .replace(/\^\s*\(([^)]+)\)/g, isEn ? ' to the power of $1 ' : ' pangkat $1 ')
      .replace(/\^\s*\{([^}]+)\}/g, isEn ? ' to the power of $1 ' : ' pangkat $1 ')
      .replace(/\^\s*2\b|²/g, isEn ? ' squared ' : ' kuadrat ')
      .replace(/\^\s*3\b|³/g, isEn ? ' cubed ' : ' pangkat tiga ')
      .replace(/\^\s*4\b|⁴/g, isEn ? ' to the fourth ' : ' pangkat empat ')
      .replace(/\^\s*5\b|⁵/g, isEn ? ' to the fifth ' : ' pangkat lima ')
      .replace(/\^\s*(-?\d+|[a-zA-Z])\b/g, isEn ? ' to the power of $1 ' : ' pangkat $1 ')
      .replace(/\bsqrt\s*\(([^)]+)\)/gi, isEn ? ' square root of $1 ' : ' akar dari $1 ')
      .replace(/√\s*\(([^)]+)\)/g, isEn ? ' square root of $1 ' : ' akar dari $1 ')
      .replace(/√\s*([a-zA-Z0-9]+)/g, isEn ? ' square root of $1 ' : ' akar $1 ')
      .replace(/√/g, isEn ? ' square root of ' : ' akar ');

    // 10. Pecahan & Angka Desimal
    if (!isEn) {
      // Desimal titik (misal 0.95, 7.5) -> "koma", tapi JANGAN ubah ribuan seperti 12.000!
      txt = txt.replace(/\b(\d+)\.(\d{1,2})\b/g, '$1 koma $2');
      txt = txt.replace(/\b(\d+),(\d+)\b/g, '$1 koma $2');

      // Pecahan populer & pecahan aljabar (1/2, a/b, -b/2a)
      txt = txt
        .replace(/(?<![0-9/])\b1\/2\b(?![/0-9])/g, ' setengah ')
        .replace(/(?<![0-9/])\b1\/4\b(?![/0-9])/g, ' seperempat ')
        .replace(/(?<![0-9/])\b3\/4\b(?![/0-9])/g, ' tiga perempat ')
        .replace(/([0-9a-zA-Z)\]])\s*\/\s*([0-9a-zA-Z(\[]+)/g, '$1 per $2');
    }

    // 11. Operator Aritmatika & Perbandingan (+, -, *, ÷, =, ±, ≤, ≥, ≠, <, >)
    txt = txt
      .replace(/±|\+-|-\+/g, ' plus minus ')
      .replace(/<->|\u2194/g, isEn ? ' is equivalent to ' : ' setara dengan ')
      .replace(/->|→/g, isEn ? ' leads to ' : ' menghasilkan ')
      .replace(/<=|≤/g, isEn ? ' less than or equal to ' : ' kurang dari atau sama dengan ')
      .replace(/>=|≥/g, isEn ? ' greater than or equal to ' : ' lebih dari atau sama dengan ')
      .replace(/!=|≠/g, isEn ? ' not equal to ' : ' tidak sama dengan ')
      .replace(/=+>/g, isEn ? ' leads to ' : ' menghasilkan ')
      .replace(/=/g, isEn ? ' equals ' : ' sama dengan ')
      .replace(/([0-9a-zA-Z)\]])\s*<\s*([0-9a-zA-Z(\[])/g, isEn ? '$1 is less than $2' : '$1 kurang dari $2')
      .replace(/([0-9a-zA-Z)\]])\s*>\s*([0-9a-zA-Z(\[])/g, isEn ? '$1 is greater than $2' : '$1 lebih dari $2')
      .replace(/\+/g, isEn ? ' plus ' : ' ditambah ')
      .replace(/\*|×|·/g, isEn ? ' times ' : ' dikali ')
      .replace(/÷/g, isEn ? ' divided by ' : ' dibagi ')
      .replace(/(\d+(?:\s*koma\s*\d+)?)\s*%/g, isEn ? '$1 percent' : '$1 persen')
      .replace(/π/g, ' pi ')
      .replace(/°C\b/g, isEn ? ' degrees Celsius' : ' derajat Celcius')
      .replace(/°/g, isEn ? ' degrees' : ' derajat')
      .replace(/Ω/g, isEn ? ' ohms' : ' ohm');

    if (!isEn) {
      // Tanda negatif unary (di awal kalimat atau setelah 'sama dengan', 'ditambah', 'dikali', 'dibagi', 'per', '(')
      txt = txt.replace(
        /(^|(?:sama dengan|ditambah|dikurangi|dikali|dibagi|per|dari|kurang dari|lebih dari)\s*|[(\[,:])\s*[−–-]\s*([0-9a-zA-Z(])/gi,
        '$1 negatif $2'
      );
      // Pengurangan biner di antara angka/variabel/tanda kurung
      txt = txt.replace(/([0-9a-zA-Z)\]])\s*[−–-]\s*([0-9a-zA-Z(\[])/g, '$1 dikurangi $2');

      // Nilai mutlak |x| -> mutlak x
      txt = txt.replace(/\|([^|]{1,20})\|/g, ' mutlak $1 ');

      // Ubah kurung aljabar menjadi jeda halus agar TTS tidak mengeja "kurung buka / kurung tutup"
      txt = txt.replace(/[()[\]]/g, ', ');

      // Lafalkan variabel tunggal x, y, z, angka 0 tunggal ("nol"), dan huruf aljabar tunggal secara fonetik Bahasa Indonesia
      // sehingga "a x" tidak pernah digabung jadi "akss", "0" tidak dibaca "zero/oh", dan "y" tidak pernah dibaca "why"!
      txt = txt
        .replace(/\b0\b(?!\s*koma)/g, 'nol')
        .replace(/\b[xX]\b/g, 'eks')
        .replace(/\b[yY]\b/g, 'ye')
        .replace(/\b[zZ]\b/g, 'zet')
        .replace(/\b([bBcCdDgGkKpPqQtTvVwW])\b(?=\s+(?:eks|ye|zet|kuadrat|pangkat|plus|ditambah|dikurangi|dikali|dibagi|per|sama dengan|\d|[.,!?]|$))/g, (_, ch) => ch.toUpperCase())
        .replace(/(?<=(?:sama dengan|negatif|ditambah|dikurangi|dikali|dibagi|per|\b\d+\s+[aA]|\b\d+)\s+)([bBcCdDgGkKpPqQtTvVwW])\b/g, (_, ch) => ch.toUpperCase());

      // Kembalikan kata ulang Bahasa Indonesia yang tadi dilindungi
      txt = txt.replace(/\uE000/g, '-');

      txt = txt.replace(/\bLangkah (\d+):/gi, 'Langkah ke $1.');
    } else {
      txt = txt.replace(/\bStep (\d+):/gi, 'Step $1.');
    }

    // Rapikan spasi dan tanda koma beruntun
    txt = txt
      .replace(/\n+/g, '. ')
      .replace(/,\s*,+/g, ', ')
      .replace(/\.\s*,/g, '. ')
      .replace(/\s+([.,!?])/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();

    return txt;
  }

  function clearWatchdog() {
    clearInterval(watchdogTimer);
    watchdogTimer = null;
  }

  function cleanupElevenPlayback() {
    if (activeAbortCtrl) {
      try { activeAbortCtrl.abort(); } catch (e) {}
      activeAbortCtrl = null;
    }
    if (activeSourceNode) {
      try {
        activeSourceNode.onended = null;
        activeSourceNode.stop(0);
        activeSourceNode.disconnect();
      } catch (e) {}
      activeSourceNode = null;
    }
    if (activeHtmlAudio) {
      try {
        activeHtmlAudio.onplay = null;
        activeHtmlAudio.onpause = null;
        activeHtmlAudio.onended = null;
        activeHtmlAudio.onerror = null;
        activeHtmlAudio.pause();
        activeHtmlAudio.removeAttribute('src');
      } catch (e) {}
      activeHtmlAudio = null;
    }
    if (activeAudioUrl) {
      try { URL.revokeObjectURL(activeAudioUrl); } catch (e) {}
      activeAudioUrl = '';
    }
  }

  function notifySpeakingChange(active) {
    try {
      document.dispatchEvent(
        new CustomEvent('gospeak:state', {
          detail: { speaking: active, paused: isPaused, engine: currentEngine, emotion: currentEmotion }
        })
      );
    } catch (e) {}
  }

  function syncUI() {
    const rate = getRate();

    document.querySelectorAll('.js-gospeak-rate').forEach((btn) => {
      const btnRate = Number(btn.dataset.rate);
      const isMatch = Math.abs(btnRate - rate) < 0.01;
      btn.classList.toggle('active-gold', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    document.querySelectorAll('[data-gospeak-key]').forEach((btn) => {
      const activeThis = isSpeaking && btn.dataset.gospeakKey === currentSourceKey;
      btn.classList.toggle('speaking', activeThis);
      const textSpan = btn.querySelector('.js-gospeak-btn-label');
      if (textSpan) {
        textSpan.textContent = activeThis
          ? (isPaused ? 'Dijeda (GOSpeak)' : 'Sedang Bicara...')
          : (btn.dataset.defaultLabel || 'Dengarkan GOSpeak');
      }
    });

    const bar = document.getElementById('gospeak-live-bar');
    if (!bar) return;

    bar.classList.toggle('hidden', !isSpeaking);
    if (!isSpeaking) return;

    const waveEl = document.getElementById('gospeak-wave');
    const titleEl = document.getElementById('gospeak-bar-status');
    const badgeEl = document.getElementById('gospeak-bar-lang');
    const pauseBtn = document.getElementById('btn-gospeak-pause');

    if (waveEl) {
      waveEl.classList.toggle('active', isSpeaking && !isPaused);
      waveEl.classList.toggle('paused', isPaused);
    }
    if (badgeEl) {
      const engineTag = currentEngine === 'elevenlabs' ? 'ElevenLabs HD' : currentLang;
      badgeEl.textContent = `${engineTag} • ${currentRate.toFixed(2)}x`;
    }
    if (titleEl) {
      titleEl.textContent = isPaused
        ? `Dijeda: ${currentLabel || 'GOSpeak'}`
        : `GOSpeak: ${currentLabel || 'Membacakan...'}`;
    }
    if (pauseBtn) {
      const ic = global.HudIcons || {};
      pauseBtn.innerHTML = isPaused
        ? `${ic.play || ''} Lanjut`
        : `${ic.pause || ''} Jeda`;
    }
  }

  function resetState() {
    const cb = currentCallbacks;
    clearWatchdog();
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
    cleanupElevenPlayback();
    isSpeaking = false;
    isPaused = false;
    currentSourceKey = '';
    currentCallbacks = null;
    syncUI();
    notifySpeakingChange(false);
    if (cb && typeof cb.onEnd === 'function') {
      try { cb.onEnd(); } catch (e) {}
    }
  }

  function stop() {
    speakSessionId += 1;
    const cb = currentCallbacks;
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
    clearWatchdog();
    cleanupElevenPlayback();

    const nativeTTS = getNativeTTS();
    if (nativeTTS) {
      try { nativeTTS.stop().catch(() => {}); } catch (e) {}
    }

    if (synth) {
      try { synth.cancel(); } catch (e) {}
    }

    isSpeaking = false;
    isPaused = false;
    currentSourceKey = '';
    currentCallbacks = null;
    syncUI();
    notifySpeakingChange(false);
    if (cb && typeof cb.onEnd === 'function') {
      try { cb.onEnd(); } catch (e) {}
    }
  }

  function clampNumber(val, min, max, fallback) {
    const num = Number(val);
    if (Number.isNaN(num)) return fallback;
    return Math.min(max, Math.max(min, num));
  }

  // Fallback Offline TTS (Capacitor Native Android atau Web Speech API)
  function speakFallbackTTS(mySession, spoken, clean, opts, callbacks) {
    if (mySession !== speakSessionId) return false;

    const nativeTTS = getNativeTTS();
    if (!nativeTTS && !(synth && UtteranceCtor)) {
      resetState();
      return false;
    }

    const subtes = opts.subtes || 'PK';
    const lang = opts.lang || (subtes === 'LBE' ? 'en-US' : 'id-ID');
    const rate = opts.rate !== undefined ? clampNumber(opts.rate, 0.5, 2.0, 1.0) : getRate();
    const pitch = opts.pitch !== undefined ? clampNumber(opts.pitch, 0.5, 2.0, 1.0) : 1.0;
    const label = opts.label || (lang === 'en-US' ? 'English Tutor (en-US)' : 'GOSpeak Tutor (id-ID)');

    currentText = clean;
    currentSubtes = subtes;
    currentLang = lang;
    currentLabel = label;
    currentSourceKey = opts.sourceKey || '';
    currentRate = rate;
    currentPitch = pitch;
    currentEmotion = opts.emotion || '';
    currentCallbacks = callbacks;

    let startedFired = false;
    const fireStartedOnce = () => {
      if (startedFired || mySession !== speakSessionId) return;
      startedFired = true;
      isSpeaking = true;
      isPaused = false;
      syncUI();
      notifySpeakingChange(true);
      if (callbacks.onStart) {
        try { callbacks.onStart(); } catch (e) {}
      }
    };

    // Jalur A: Android APK Native (@capacitor-community/text-to-speech)
    if (nativeTTS) {
      currentEngine = 'native';
      clearWatchdog();
      clearTimeout(pendingSpeakTimer);

      try { nativeTTS.stop().catch(() => {}); } catch (e) {}
      fireStartedOnce();

      nativeTTS
        .speak({
          text: spoken,
          lang: lang,
          rate: rate,
          pitch: pitch,
          volume: 1.0,
          category: 'ambient'
        })
        .then(() => {
          if (mySession === speakSessionId) resetState();
        })
        .catch(() => {
          if (mySession === speakSessionId) resetState();
        });

      return true;
    }

    // Jalur B: Web Speech API (Browser Desktop/Mobile)
    currentEngine = 'web';
    const wasActive = Boolean(synth.speaking || synth.pending);
    if (wasActive) {
      try { synth.cancel(); } catch (e) {}
    }

    clearTimeout(pendingSpeakTimer);
    const launch = () => {
      if (mySession !== speakSessionId) return;
      try {
        const utter = new UtteranceCtor(spoken);
        utter.lang = lang;
        utter.rate = rate;
        utter.pitch = pitch;

        const chosenVoice = pickVoice(lang);
        if (chosenVoice) {
          utter.voice = chosenVoice;
        }

        utter.onstart = () => {
          fireStartedOnce();
        };
        utter.onpause = () => {
          isPaused = true;
          syncUI();
          notifySpeakingChange(false);
        };
        utter.onresume = () => {
          isPaused = false;
          syncUI();
          notifySpeakingChange(true);
        };
        utter.onend = () => {
          if (mySession === speakSessionId) resetState();
        };
        utter.onerror = () => {
          if (mySession === speakSessionId) resetState();
        };

        // Paksa trigger animasi BICARA langsung saat synth.speak dipanggil
        // (mengatasi bug Windows Chrome SAPI yang kadang tidak memicu utter.onstart)
        synth.speak(utter);
        fireStartedOnce();

        clearWatchdog();
        watchdogTimer = setInterval(() => {
          if (!isSpeaking || mySession !== speakSessionId) {
            clearWatchdog();
            return;
          }
          if (synth && !synth.speaking && !synth.pending && !isPaused) {
            resetState();
          }
        }, 450);
      } catch (err) {
        if (mySession === speakSessionId) resetState();
      }
    };

    if (wasActive) {
      pendingSpeakTimer = setTimeout(launch, 60);
    } else {
      launch();
    }
    return true;
  }

  async function requestElevenLabsAudio(apiKey, voiceId, modelId, spoken, emotion, signal, lang) {
    const voiceSettings = getElevenVoiceSettings(emotion);
    const endpoint = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`;
    const langCode = lang === 'en-US' ? 'en' : 'id';

    const sendReq = (includeLangCode) => {
      const payload = {
        text: spoken,
        model_id: modelId,
        voice_settings: voiceSettings
      };
      if (includeLangCode) {
        payload.language_code = langCode;
      }
      return fetch(endpoint, {
        method: 'POST',
        headers: {
          'xi-api-key': apiKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg'
        },
        body: JSON.stringify(payload),
        signal
      });
    };

    let resp = await sendReq(true);
    // Jika user memilih model kustom lawas yang belum mendukung language_code (400/422), ulangi tanpa language_code
    if (!resp.ok && (resp.status === 400 || resp.status === 422)) {
      const cloneErr = await resp.clone().text().catch(() => '');
      if (/language_code/i.test(cloneErr)) {
        resp = await sendReq(false);
      }
    }
    return resp;
  }

  async function playMp3ArrayBuffer(mySession, arrayBuf, clean, opts, callbacks) {
    const userSpeedPref = getRate();
    const playbackRate = userSpeedPref === 1.25 ? 1.25 : 1.0;

    currentEngine = 'elevenlabs';
    currentText = clean;
    currentSubtes = opts.subtes || 'PK';
    currentLang = opts.lang || 'id-ID';
    currentLabel = opts.label || 'AI Mentor (ElevenLabs)';
    currentSourceKey = opts.sourceKey || '';
    currentRate = playbackRate;
    currentPitch = 1.0;
    currentEmotion = opts.emotion || '';
    currentCallbacks = callbacks;

    // Utamakan Web Audio API (AudioContext) karena tidak terblokir Autoplay Policy setelah await fetch!
    const ctx = ensureAudioContextUnlocked();
    if (ctx) {
      try {
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        const bufferCopy = arrayBuf.slice(0);
        const decoded = await ctx.decodeAudioData(bufferCopy);
        if (mySession !== speakSessionId) return true;

        const source = ctx.createBufferSource();
        source.buffer = decoded;
        source.playbackRate.value = playbackRate;
        source.connect(ctx.destination);
        activeSourceNode = source;

        source.onended = () => {
          if (mySession === speakSessionId) {
            resetState();
          }
        };

        isSpeaking = true;
        isPaused = false;
        syncUI();
        notifySpeakingChange(true);
        if (callbacks.onStart) {
          try { callbacks.onStart(); } catch (e) {}
        }

        source.start(0);
        return true;
      } catch (webAudioErr) {
        // Jika decodeAudioData gagal, lanjut coba HTMLAudioElement di bawah
      }
    }

    // Cadangan HTML5 Audio Blob
    const blob = new Blob([arrayBuf], { type: 'audio/mpeg' });
    const audioUrl = URL.createObjectURL(blob);
    const audio = new Audio(audioUrl);
    activeAudioUrl = audioUrl;
    activeHtmlAudio = audio;
    audio.playbackRate = playbackRate;

    audio.onplay = () => {
      if (mySession !== speakSessionId) return;
      isSpeaking = true;
      isPaused = false;
      syncUI();
      notifySpeakingChange(true);
      if (callbacks.onStart) {
        try { callbacks.onStart(); } catch (e) {}
      }
    };
    audio.onpause = () => {
      if (mySession !== speakSessionId || audio.ended) return;
      isPaused = true;
      syncUI();
      notifySpeakingChange(false);
    };
    audio.onended = () => {
      if (mySession === speakSessionId) resetState();
    };
    audio.onerror = () => {
      if (mySession === speakSessionId) resetState();
    };

    await audio.play();
    return true;
  }

  async function speakElevenLabsOrFallback(mySession, spoken, clean, opts, callbacks, elCfg) {
    try {
      const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      activeAbortCtrl = ctrl;
      const sig = ctrl ? ctrl.signal : undefined;

      const targetLang = opts.lang || 'id-ID';
      let resp = await requestElevenLabsAudio(elCfg.apiKey, elCfg.voiceId, elCfg.modelId, spoken, opts.emotion, sig, targetLang);
      if (mySession !== speakSessionId) return;

      // Jika Voice ID custom/library ditolak akun gratis (400/402/404), otomatis coba premade voice ElevenLabs
      if (!resp.ok && (resp.status === 400 || resp.status === 402 || resp.status === 404) && elCfg.voiceId !== FALLBACK_PREMADE_VOICE) {
        resp = await requestElevenLabsAudio(elCfg.apiKey, FALLBACK_PREMADE_VOICE, elCfg.modelId, spoken, opts.emotion, sig, targetLang);
        if (mySession !== speakSessionId) return;
      }

      if (!resp.ok) {
        speakFallbackTTS(mySession, spoken, clean, opts, callbacks);
        return;
      }

      const arrayBuf = await resp.arrayBuffer();
      if (mySession !== speakSessionId) return;
      if (!arrayBuf || !arrayBuf.byteLength) {
        speakFallbackTTS(mySession, spoken, clean, opts, callbacks);
        return;
      }

      await playMp3ArrayBuffer(mySession, arrayBuf, clean, opts, callbacks);
    } catch (err) {
      if (mySession !== speakSessionId) return;
      if (err && err.name === 'AbortError') return;
      cleanupElevenPlayback();
      speakFallbackTTS(mySession, spoken, clean, opts, callbacks);
    }
  }

  // Fungsi diagnostik khusus tombol "Tes Suara Avatar" di panel Pengaturan
  async function testAvatarVoice(customText, emotion, callbacks) {
    ensureAudioContextUnlocked();
    const cb = callbacks || {};
    const text = stripEmotionTags(customText || 'Halo pejuang SNBT! Ini tes suara avatar maskot api kamu, semangat belajar ya!');
    const spoken = prepareSpeechText(text, 'id-ID');
    const elCfg = getElevenConfig();

    speakSessionId += 1;
    const mySession = speakSessionId;
    clearTimeout(pendingSpeakTimer);
    clearWatchdog();
    cleanupElevenPlayback();
    if (synth) {
      try { synth.cancel(); } catch (e) {}
    }

    if (!elCfg.apiKey) {
      speakFallbackTTS(mySession, spoken, text, { lang: 'id-ID', emotion: emotion || 'SENANG', pitch: 1.05, rate: 0.98, label: 'Tes Suara (TTS Bawaan)' }, cb);
      return {
        ok: true,
        engine: 'offline',
        message: 'ElevenLabs API Key belum diisi — menggunakan suara TTS bawaan perangkat (+ animasi avatar aktif!). Isi ElevenLabs API Key untuk suara natural Voice ID TrU3igk19A4aIUi2GAA2.'
      };
    }

    try {
      let usedVoice = elCfg.voiceId;
      let note = '';
      let resp = await requestElevenLabsAudio(elCfg.apiKey, usedVoice, elCfg.modelId, spoken, emotion || 'SENANG', undefined, 'id-ID');

      if (!resp.ok) {
        const errJson = await resp.json().catch(() => ({}));
        const detailMsg = (errJson && errJson.detail && (errJson.detail.message || errJson.detail.status)) || `HTTP ${resp.status}`;

        // Jika Voice ID TrU3igk19A4aIUi2GAA2 terkena batasan Library Voice di paket Free ElevenLabs, coba premade voice otomatis
        if ((resp.status === 400 || resp.status === 402 || resp.status === 404) && usedVoice !== FALLBACK_PREMADE_VOICE) {
          const retryResp = await requestElevenLabsAudio(elCfg.apiKey, FALLBACK_PREMADE_VOICE, elCfg.modelId, spoken, emotion || 'SENANG', undefined, 'id-ID');
          if (retryResp.ok) {
            resp = retryResp;
            note = ` (Catatan: Voice ID ${usedVoice} butuh paket berbayar/add-to-voice-lab di ElevenLabs: "${detailMsg}", otomatis dialihkan ke suara ElevenLabs Premade!)`;
            usedVoice = FALLBACK_PREMADE_VOICE;
          } else {
            speakFallbackTTS(mySession, spoken, text, { lang: 'id-ID', emotion: emotion || 'SENANG', label: 'Tes Suara (Fallback)' }, cb);
            return { ok: false, engine: 'fallback', message: `ElevenLabs menolak request (${detailMsg}) — dialihkan ke TTS bawaan.` };
          }
        } else {
          speakFallbackTTS(mySession, spoken, text, { lang: 'id-ID', emotion: emotion || 'SENANG', label: 'Tes Suara (Fallback)' }, cb);
          return { ok: false, engine: 'fallback', message: `ElevenLabs gagal (${detailMsg}) — dialihkan ke TTS bawaan.` };
        }
      }

      const arrayBuf = await resp.arrayBuffer();
      await playMp3ArrayBuffer(mySession, arrayBuf, text, { lang: 'id-ID', emotion: emotion || 'SENANG', label: `ElevenLabs (${usedVoice.slice(0, 8)}...)` }, cb);
      return {
        ok: true,
        engine: 'elevenlabs',
        message: `Berhasil! Suara ElevenLabs HD (${elCfg.modelId} • Voice: ${usedVoice}) aktif & tersambung ke animasi avatar!${note}`
      };
    } catch (err) {
      speakFallbackTTS(mySession, spoken, text, { lang: 'id-ID', emotion: emotion || 'SENANG', label: 'Tes Suara (Fallback)' }, cb);
      return {
        ok: false,
        engine: 'fallback',
        message: `Gagal menghubungi ElevenLabs (${(err && err.message) || 'Network error'}) — dialihkan ke TTS bawaan.`
      };
    }
  }

  function speakInternal(text, options) {
    ensureAudioContextUnlocked();
    const opts = options || {};
    const clean = stripEmotionTags(text);
    if (!clean) return false;

    const subtes = opts.subtes || 'PK';
    const lang = opts.lang || (subtes === 'LBE' ? 'en-US' : 'id-ID');
    const spoken = prepareSpeechText(clean, lang);
    if (!spoken) return false;

    const callbacks = {
      onStart: typeof opts.onStart === 'function' ? opts.onStart : null,
      onEnd: typeof opts.onEnd === 'function' ? opts.onEnd : null
    };

    speakSessionId += 1;
    const mySession = speakSessionId;
    clearTimeout(pendingSpeakTimer);
    pendingSpeakTimer = null;
    clearWatchdog();
    cleanupElevenPlayback();
    if (synth) {
      try { synth.cancel(); } catch (e) {}
    }
    const nativeTTS = getNativeTTS();
    if (nativeTTS) {
      try { nativeTTS.stop().catch(() => {}); } catch (e) {}
    }

    const elCfg = getElevenConfig();
    const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;
    const useElevenLabs = Boolean(elCfg.apiKey && isOnline && opts.forceOfflineTTS !== true);

    if (useElevenLabs) {
      speakElevenLabsOrFallback(mySession, spoken, clean, opts, callbacks, elCfg);
      return true;
    }

    if (!nativeTTS && !(synth && UtteranceCtor)) {
      if (typeof global.showHudToast === 'function') {
        global.showHudToast('Perangkat/browser ini tidak mendukung fitur suara (GOSpeak).');
      }
      return false;
    }

    return speakFallbackTTS(mySession, spoken, clean, opts, callbacks);
  }

  function speak(text, opts) {
    const options = opts || {};
    const key = options.sourceKey || '';
    if (isSpeaking && key && key === currentSourceKey) {
      stop();
      return false;
    }
    return speakInternal(text, options);
  }

  function togglePause() {
    if (!isSpeaking) return;

    if (currentEngine === 'elevenlabs') {
      if (activeSourceNode && sharedAudioCtx) {
        if (isPaused || sharedAudioCtx.state === 'suspended') {
          sharedAudioCtx.resume().catch(() => stop());
          isPaused = false;
        } else {
          sharedAudioCtx.suspend().catch(() => stop());
          isPaused = true;
        }
        syncUI();
        notifySpeakingChange(!isPaused);
        return;
      }
      if (activeHtmlAudio) {
        try {
          if (isPaused || activeHtmlAudio.paused) {
            activeHtmlAudio.play().catch(() => stop());
            isPaused = false;
          } else {
            activeHtmlAudio.pause();
            isPaused = true;
          }
          syncUI();
          notifySpeakingChange(!isPaused);
        } catch (e) {
          stop();
        }
        return;
      }
    }

    if (getNativeTTS()) {
      stop();
      return;
    }

    if (!synth) return;
    try {
      if (isPaused || synth.paused) {
        synth.resume();
        isPaused = false;
      } else {
        synth.pause();
        isPaused = true;
      }
      syncUI();
      notifySpeakingChange(!isPaused);
    } catch (e) {
      stop();
    }
  }

  function setRate(newRate) {
    const normalized = Number(newRate) === 1.25 ? 1.25 : 1.0;
    if (global.HudStorage) {
      const s = global.HudStorage.getState().settings;
      s.speechRate = normalized;
      global.HudStorage.saveState();
    }

    if (currentEngine === 'elevenlabs' && activeSourceNode) {
      try { activeSourceNode.playbackRate.value = normalized; } catch (e) {}
      currentRate = normalized;
      syncUI();
    } else if (currentEngine === 'elevenlabs' && activeHtmlAudio) {
      activeHtmlAudio.playbackRate = normalized;
      currentRate = normalized;
      syncUI();
    } else if (isSpeaking && currentText) {
      speakInternal(currentText, {
        subtes: currentSubtes,
        lang: currentLang,
        label: currentLabel,
        sourceKey: currentSourceKey,
        rate: normalized,
        pitch: currentPitch,
        emotion: currentEmotion,
        onStart: currentCallbacks ? currentCallbacks.onStart : null,
        onEnd: currentCallbacks ? currentCallbacks.onEnd : null
      });
    } else {
      syncUI();
    }

    if (typeof global.showHudToast === 'function') {
      global.showHudToast(`Kecepatan GOSpeak diatur ke ${normalized === 1.25 ? '1.25x Cepat' : '1.0x Normal'}.`);
    }
  }

  function init() {
    // Unlock AudioContext pada interaksi pertama apa pun di halaman
    ['pointerdown', 'keydown', 'touchstart', 'click'].forEach((evtName) => {
      document.addEventListener(evtName, ensureAudioContextUnlocked, { passive: true });
    });

    document.addEventListener('click', (e) => {
      const rateBtn = e.target.closest('.js-gospeak-rate');
      if (rateBtn) {
        setRate(rateBtn.dataset.rate);
        return;
      }
      if (e.target.closest('#btn-gospeak-stop')) {
        stop();
        return;
      }
      if (e.target.closest('#btn-gospeak-pause')) {
        togglePause();
      }
    });

    global.addEventListener('beforeunload', stop);
    syncUI();
  }

  global.HudGoSpeak = {
    init,
    speak,
    stop,
    togglePause,
    setRate,
    getRate,
    syncUI,
    stripEmotionTags,
    prepareSpeechText,
    getElevenVoiceSettings,
    testAvatarVoice,
    ensureAudioContextUnlocked,
    isSupported,
    isSpeaking: () => isSpeaking
  };
})(window);
