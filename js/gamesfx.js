/* ==========================================================================
   gamesfx.js — Hybrid Web Audio API Game SFX + ElevenLabs Mascot Voice Cache
   - Mascot Voice uses the EXACT ElevenLabs Avatar Voice (TrU3igk19A4aIUi2GAA2)
     with in-memory AudioBuffer caching (0ms replay latency, minimal API calls,
     100% natural Indonesian phonetics — never spells "a-w-w") + offline fallback.
   - Thunderous multi-layer "DUAAARRR!" ground impact explosion with saturation.
   - Continuous real-time approaching meteor roar & whistle near the ground.
   - Daytime meadow ambient breeze + cheerful bird chirps.
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'snbt_pro_game_sfx_v1';
  const DEFAULT_ELEVEN_VOICE = 'TrU3igk19A4aIUi2GAA2';
  const FALLBACK_PREMADE_VOICE = 'EXAVITQu4vr4xnSDxMaL';
  const DEFAULT_ELEVEN_MODEL = 'eleven_flash_v2_5';

  const AudioCtx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)
    ? (window.AudioContext || window.webkitAudioContext)
    : null;

  let ctx = null;
  let masterOut = null;
  let noiseBuffer = null;
  let distCurveCache = null;
  let enabled = loadSavedState();

  // Ambient Lapangan Siang Hari
  let ambientWanted = false;
  let ambientNodes = null;
  let ambientChirpTimer = null;

  // Suara Meteor Mendekati Tanah (Real-time Proximity Audio)
  let proxNodes = null;

  // Cache Suara Natural ElevenLabs di RAM (key: voiceId|text -> AudioBuffer)
  const elevenBufferCache = new Map();
  const elevenInFlight = new Set();
  let activeVoiceSource = null;
  let lastShootVoiceAt = 0;
  let hitsSinceRareLine = 1;
  let cachedIdVoice = null;

  // Kalimat fonetik Bahasa Indonesia alami (TANPA "aww" / huruf ganda asing agar tidak dieja per huruf!)
  const SHORT_HIT_LINES = [
    'Aduh!',
    'Aduuh, panas!',
    'Aduh, sakit!',
    'Aduh, kena!',
    'Ya ampun, panas!'
  ];

  const RARE_HIT_LINES = [
    'Aduh! Yang bener dong!',
    'Aduh, bidik yang bener dong!',
    'Ya ampun, fokus dong!'
  ];

  const SHOOT_PREP_LINES = [
    'Sikat!',
    'Tembak!',
    'Hiyaa!',
    'Makan nih!',
    'Rasain nih!'
  ];

  function loadSavedState() {
    try {
      const raw = global.localStorage ? global.localStorage.getItem(STORAGE_KEY) : null;
      if (raw === '0' || raw === 'false') return false;
      return true;
    } catch (e) {
      return true;
    }
  }

  function saveState(val) {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, val ? '1' : '0');
      }
    } catch (e) {}
  }

  function ensureContext() {
    if (!enabled || !AudioCtx) return null;
    try {
      if (!ctx) {
        ctx = new AudioCtx();
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.setValueAtTime(-8, ctx.currentTime);
        comp.knee.setValueAtTime(10, ctx.currentTime);
        comp.ratio.setValueAtTime(5, ctx.currentTime);
        comp.attack.setValueAtTime(0.002, ctx.currentTime);
        comp.release.setValueAtTime(0.16, ctx.currentTime);
        comp.connect(ctx.destination);
        masterOut = comp;
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    } catch (e) {
      return null;
    }
  }

  function getWhiteNoiseBuffer(audioCtx) {
    if (noiseBuffer && noiseBuffer.sampleRate === audioCtx.sampleRate) {
      return noiseBuffer;
    }
    const length = Math.floor(audioCtx.sampleRate * 2.0);
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return buffer;
  }

  function getDistortionCurve(amount) {
    if (distCurveCache) return distCurveCache;
    const k = amount || 36;
    const samples = 1024;
    const curve = new Float32Array(samples);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }
    distCurveCache = curve;
    return curve;
  }

  function getElevenConfig() {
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

  // =========================================================================
  // 1. DESINGAN ROKET MELUNCUR KE ATAS
  // =========================================================================
  function playRocketShoot() {
    const audioCtx = ensureContext();
    if (!audioCtx || !masterOut) return;
    try {
      const now = audioCtx.currentTime;

      const nSrc = audioCtx.createBufferSource();
      nSrc.buffer = getWhiteNoiseBuffer(audioCtx);

      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(360, now);
      bp.frequency.exponentialRampToValueAtTime(2100, now + 0.20);
      bp.Q.setValueAtTime(1.8, now);

      const nGain = audioCtx.createGain();
      nGain.gain.setValueAtTime(0.01, now);
      nGain.gain.linearRampToValueAtTime(0.28, now + 0.03);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      nSrc.connect(bp);
      bp.connect(nGain);
      nGain.connect(masterOut);
      nSrc.start(now);
      nSrc.stop(now + 0.23);

      const osc = audioCtx.createOscillator();
      const oGain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(920, now + 0.18);

      oGain.gain.setValueAtTime(0.14, now);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

      osc.connect(oGain);
      oGain.connect(masterOut);
      osc.start(now);
      osc.stop(now + 0.20);
    } catch (e) {}
  }

  // =========================================================================
  // 2. LEDAKAN METEOR DI UDARA (SAAT DITEMBAK ROKET)
  // =========================================================================
  function playMeteorBoom() {
    const audioCtx = ensureContext();
    if (!audioCtx || !masterOut) return;
    try {
      const now = audioCtx.currentTime;

      const subOsc = audioCtx.createOscillator();
      const subGain = audioCtx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(185, now);
      subOsc.frequency.exponentialRampToValueAtTime(34, now + 0.38);

      subGain.gain.setValueAtTime(0.48, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.40);

      subOsc.connect(subGain);
      subGain.connect(masterOut);
      subOsc.start(now);
      subOsc.stop(now + 0.41);

      const crunchOsc = audioCtx.createOscillator();
      const crunchGain = audioCtx.createGain();
      crunchOsc.type = 'triangle';
      crunchOsc.frequency.setValueAtTime(280, now);
      crunchOsc.frequency.exponentialRampToValueAtTime(48, now + 0.26);

      crunchGain.gain.setValueAtTime(0.26, now);
      crunchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);

      crunchOsc.connect(crunchGain);
      crunchGain.connect(masterOut);
      crunchOsc.start(now);
      crunchOsc.stop(now + 0.28);

      const nSrc = audioCtx.createBufferSource();
      nSrc.buffer = getWhiteNoiseBuffer(audioCtx);

      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1850, now);
      lp.frequency.exponentialRampToValueAtTime(140, now + 0.36);

      const nGain = audioCtx.createGain();
      nGain.gain.setValueAtTime(0.40, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

      nSrc.connect(lp);
      lp.connect(nGain);
      nGain.connect(masterOut);
      nSrc.start(now);
      nSrc.stop(now + 0.39);
    } catch (e) {}
  }

  // =========================================================================
  // 3. LEDAKAN METEOR HANTAM TANAH SUPER MENGGELEGAR ("DUAAARRR!!")
  // =========================================================================
  function playMeteorGroundExplosion() {
    const audioCtx = ensureContext();
    if (!audioCtx || !masterOut) return;
    try {
      const now = audioCtx.currentTime;

      // A. Saturator (WaveShaper) agar dentuman "DUAARR!" nendang tebal di speaker HP & Laptop
      const shaper = audioCtx.createWaveShaper();
      shaper.curve = getDistortionCurve(42);
      shaper.oversample = '2x';

      const busGain = audioCtx.createGain();
      busGain.gain.setValueAtTime(0.85, now);
      busGain.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
      shaper.connect(busGain);
      busGain.connect(masterOut);

      // B. Hentakan Sub-Bass Shockwave ("DUUU-...")
      const subOsc = audioCtx.createOscillator();
      const subGain = audioCtx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(165, now);
      subOsc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
      subOsc.frequency.exponentialRampToValueAtTime(24, now + 0.78);

      subGain.gain.setValueAtTime(0.75, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.80);
      subOsc.connect(subGain);
      subGain.connect(shaper);
      subOsc.start(now);
      subOsc.stop(now + 0.82);

      // C. Mid-Bass Body Punch
      const punchOsc = audioCtx.createOscillator();
      const punchGain = audioCtx.createGain();
      punchOsc.type = 'sawtooth';
      punchOsc.frequency.setValueAtTime(220, now);
      punchOsc.frequency.exponentialRampToValueAtTime(32, now + 0.42);

      const punchLp = audioCtx.createBiquadFilter();
      punchLp.type = 'lowpass';
      punchLp.frequency.setValueAtTime(520, now);
      punchLp.frequency.exponentialRampToValueAtTime(90, now + 0.42);

      punchGain.gain.setValueAtTime(0.46, now);
      punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      punchOsc.connect(punchLp);
      punchLp.connect(punchGain);
      punchGain.connect(shaper);
      punchOsc.start(now);
      punchOsc.stop(now + 0.45);

      // D. Crack Awal + Gemuruh Panjang Ledakan Tanah ("...-AAARRR!!")
      const roarSrc = audioCtx.createBufferSource();
      roarSrc.buffer = getWhiteNoiseBuffer(audioCtx);

      const roarLp = audioCtx.createBiquadFilter();
      roarLp.type = 'lowpass';
      roarLp.frequency.setValueAtTime(3200, now);
      roarLp.frequency.exponentialRampToValueAtTime(480, now + 0.18);
      roarLp.frequency.exponentialRampToValueAtTime(85, now + 0.88);
      roarLp.Q.setValueAtTime(2.4, now);

      const roarGain = audioCtx.createGain();
      roarGain.gain.setValueAtTime(0.01, now);
      roarGain.gain.linearRampToValueAtTime(0.72, now + 0.012);
      roarGain.gain.exponentialRampToValueAtTime(0.28, now + 0.22);
      roarGain.gain.exponentialRampToValueAtTime(0.001, now + 0.90);

      roarSrc.connect(roarLp);
      roarLp.connect(roarGain);
      roarGain.connect(shaper);
      roarSrc.start(now);
      roarSrc.stop(now + 0.91);

      // E. Pantulan Debum Reruntuhan Batu (Aftershock Rumble)
      [0.085, 0.18].forEach((delay, idx) => {
        const aftSrc = audioCtx.createBufferSource();
        aftSrc.buffer = getWhiteNoiseBuffer(audioCtx);
        const aftBp = audioCtx.createBiquadFilter();
        aftBp.type = 'bandpass';
        aftBp.frequency.setValueAtTime(idx === 0 ? 340 : 210, now + delay);
        aftBp.Q.setValueAtTime(1.4, now + delay);

        const aftGain = audioCtx.createGain();
        aftGain.gain.setValueAtTime(idx === 0 ? 0.34 : 0.24, now + delay);
        aftGain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.36);

        aftSrc.connect(aftBp);
        aftBp.connect(aftGain);
        aftGain.connect(masterOut);
        aftSrc.start(now + delay);
        aftSrc.stop(now + delay + 0.38);
      });
    } catch (e) {}
  }

  // =========================================================================
  // 4. SUARA PERINGATAN SALAH JAWAB
  // =========================================================================
  function playMeteorCrash() {
    const audioCtx = ensureContext();
    if (!audioCtx || !masterOut) return;
    try {
      const now = audioCtx.currentTime;

      const osc = audioCtx.createOscillator();
      const oGain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.26);

      const oscLp = audioCtx.createBiquadFilter();
      oscLp.type = 'lowpass';
      oscLp.frequency.setValueAtTime(420, now);

      oGain.gain.setValueAtTime(0.30, now);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      osc.connect(oscLp);
      oscLp.connect(oGain);
      oGain.connect(masterOut);
      osc.start(now);
      osc.stop(now + 0.29);
    } catch (e) {}
  }

  // =========================================================================
  // 5. SUARA COMBO DING NAIK TANGGA NADA
  // =========================================================================
  function playComboDing(comboLevel) {
    const audioCtx = ensureContext();
    if (!audioCtx || !masterOut) return;
    try {
      const now = audioCtx.currentTime;
      const lvl = Math.max(1, Math.min(16, Number(comboLevel) || 1));
      const rootFreq = 587.33 * Math.pow(1.059463, lvl - 1);
      const fifthFreq = rootFreq * 1.4983;

      [
        { freq: rootFreq, delay: 0, dur: 0.20, peak: 0.18 },
        { freq: fifthFreq, delay: 0.055, dur: 0.26, peak: 0.22 }
      ].forEach((tone) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(tone.freq, now + tone.delay);

        gain.gain.setValueAtTime(0.001, now + tone.delay);
        gain.gain.linearRampToValueAtTime(tone.peak, now + tone.delay + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, now + tone.delay + tone.dur);

        osc.connect(gain);
        gain.connect(masterOut);
        osc.start(now + tone.delay);
        osc.stop(now + tone.delay + tone.dur + 0.01);
      });
    } catch (e) {}
  }

  // =========================================================================
  // 6. SUARA METEOR MULAI JATUH & DERU METEOR MAKIN DEKAT KE TANAH
  // =========================================================================
  function playMeteorFall() {
    const audioCtx = ensureContext();
    if (!audioCtx || !masterOut) return;
    try {
      const now = audioCtx.currentTime;

      const osc = audioCtx.createOscillator();
      const oGain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(760 + Math.random() * 120, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.55);

      oGain.gain.setValueAtTime(0.001, now);
      oGain.gain.linearRampToValueAtTime(0.048, now + 0.07);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

      osc.connect(oGain);
      oGain.connect(masterOut);
      osc.start(now);
      osc.stop(now + 0.59);

      const nSrc = audioCtx.createBufferSource();
      nSrc.buffer = getWhiteNoiseBuffer(audioCtx);

      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1400, now);
      bp.frequency.exponentialRampToValueAtTime(380, now + 0.54);
      bp.Q.setValueAtTime(2.2, now);

      const nGain = audioCtx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(0.075, now + 0.08);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);

      nSrc.connect(bp);
      bp.connect(nGain);
      nGain.connect(masterOut);
      nSrc.start(now);
      nSrc.stop(now + 0.57);
    } catch (e) {}
  }

  function ensureProximityNodes() {
    if (proxNodes) return proxNodes;
    const audioCtx = ensureContext();
    if (!audioCtx || !masterOut) return null;

    try {
      const now = audioCtx.currentTime;

      // 1. Deru kobaran api meteor makin dekat ke tanah (Looping Filtered Noise + Flutter)
      const roarSrc = audioCtx.createBufferSource();
      roarSrc.buffer = getWhiteNoiseBuffer(audioCtx);
      roarSrc.loop = true;

      const roarFilter = audioCtx.createBiquadFilter();
      roarFilter.type = 'bandpass';
      roarFilter.frequency.setValueAtTime(220, now);
      roarFilter.Q.setValueAtTime(1.6, now);

      // LFO getaran udara panas 16 Hz
      const flutterOsc = audioCtx.createOscillator();
      const flutterGain = audioCtx.createGain();
      flutterOsc.type = 'sine';
      flutterOsc.frequency.setValueAtTime(16, now);
      flutterGain.gain.setValueAtTime(55, now);
      flutterOsc.connect(flutterGain);
      flutterGain.connect(roarFilter.frequency);

      const roarGain = audioCtx.createGain();
      roarGain.gain.setValueAtTime(0.0001, now);

      roarSrc.connect(roarFilter);
      roarFilter.connect(roarGain);
      roarGain.connect(masterOut);

      // 2. Desing tekanan udara meteor mau menghantam tanah
      const whistleOsc = audioCtx.createOscillator();
      whistleOsc.type = 'triangle';
      whistleOsc.frequency.setValueAtTime(200, now);

      const whistleLp = audioCtx.createBiquadFilter();
      whistleLp.type = 'lowpass';
      whistleLp.frequency.setValueAtTime(750, now);

      const whistleGain = audioCtx.createGain();
      whistleGain.gain.setValueAtTime(0.0001, now);

      whistleOsc.connect(whistleLp);
      whistleLp.connect(whistleGain);
      whistleGain.connect(masterOut);

      roarSrc.start(now);
      flutterOsc.start(now);
      whistleOsc.start(now);

      proxNodes = {
        roarSrc,
        roarFilter,
        roarGain,
        flutterOsc,
        whistleOsc,
        whistleGain
      };
      return proxNodes;
    } catch (e) {
      return null;
    }
  }

  // closeness: 0.0 (aman di atas) -> 1.0 (hampir menyentuh tanah!)
  function updateMeteorProximitySound(closeness) {
    if (!enabled || !ambientWanted) {
      stopProximityNodes();
      return;
    }
    const c = Math.max(0, Math.min(1, Number(closeness) || 0));
    if (c <= 0.01) {
      if (proxNodes && ctx) {
        const now = ctx.currentTime;
        proxNodes.roarGain.gain.setTargetAtTime(0.0001, now, 0.06);
        proxNodes.whistleGain.gain.setTargetAtTime(0.0001, now, 0.06);
      }
      return;
    }

    const nodes = ensureProximityNodes();
    if (!nodes || !ctx) return;

    const now = ctx.currentTime;
    // Kurva kuadratik agar makin dekat tanah suaranya makin intens & mendebarkan!
    const intensity = c * c;
    nodes.roarFilter.frequency.setTargetAtTime(220 + intensity * 780, now, 0.05);
    nodes.roarGain.gain.setTargetAtTime(0.02 + intensity * 0.24, now, 0.05);

    // Siulan menukik makin tegang mendekati benturan
    nodes.whistleOsc.frequency.setTargetAtTime(480 - c * 290, now, 0.05);
    nodes.whistleGain.gain.setTargetAtTime(0.008 + intensity * 0.095, now, 0.05);
  }

  function stopProximityNodes() {
    if (!proxNodes) return;
    try {
      proxNodes.roarSrc.stop();
      proxNodes.flutterOsc.stop();
      proxNodes.whistleOsc.stop();
      proxNodes.roarGain.disconnect();
      proxNodes.whistleGain.disconnect();
    } catch (e) {}
    proxNodes = null;
  }

  // =========================================================================
  // 7. AMBIENT SOUND LAPANGAN SIANG HARI (ANGIN SEPOI + KICAU BURUNG)
  // =========================================================================
  function playBirdChirp() {
    if (!enabled || !ambientWanted) return;
    const audioCtx = ensureContext();
    if (!audioCtx || !masterOut) return;
    try {
      const now = audioCtx.currentTime;
      const baseF = 2350 + Math.random() * 850;
      const notes = Math.random() < 0.55 ? 2 : 3;

      for (let i = 0; i < notes; i++) {
        const start = now + i * 0.11;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseF * (i % 2 === 0 ? 1 : 1.18), start);
        osc.frequency.exponentialRampToValueAtTime(baseF * (i % 2 === 0 ? 1.28 : 0.96), start + 0.075);

        gain.gain.setValueAtTime(0.0005, start);
        gain.gain.linearRampToValueAtTime(0.028, start + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.0005, start + 0.085);

        osc.connect(gain);
        gain.connect(masterOut);
        osc.start(start);
        osc.stop(start + 0.09);
      }
    } catch (e) {}
  }

  function scheduleNextBirdChirp() {
    if (ambientChirpTimer) {
      clearTimeout(ambientChirpTimer);
      ambientChirpTimer = null;
    }
    if (!ambientWanted || !enabled) return;
    const delayMs = 2400 + Math.floor(Math.random() * 3200);
    ambientChirpTimer = setTimeout(() => {
      playBirdChirp();
      scheduleNextBirdChirp();
    }, delayMs);
  }

  function startFieldAmbientInternal() {
    stopFieldAmbientInternal();
    const audioCtx = ensureContext();
    if (!audioCtx || !masterOut) return;

    try {
      const now = audioCtx.currentTime;

      const breezeSrc = audioCtx.createBufferSource();
      breezeSrc.buffer = getWhiteNoiseBuffer(audioCtx);
      breezeSrc.loop = true;

      const breezeFilter = audioCtx.createBiquadFilter();
      breezeFilter.type = 'bandpass';
      breezeFilter.frequency.setValueAtTime(390, now);
      breezeFilter.Q.setValueAtTime(1.1, now);

      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.22, now);
      lfoGain.gain.setValueAtTime(140, now);
      lfo.connect(lfoGain);
      lfoGain.connect(breezeFilter.frequency);

      const breezeGain = audioCtx.createGain();
      breezeGain.gain.setValueAtTime(0.001, now);
      breezeGain.gain.linearRampToValueAtTime(0.042, now + 0.7);

      breezeSrc.connect(breezeFilter);
      breezeFilter.connect(breezeGain);
      breezeGain.connect(masterOut);

      const padGain = audioCtx.createGain();
      padGain.gain.setValueAtTime(0.001, now);
      padGain.gain.linearRampToValueAtTime(0.015, now + 0.9);
      padGain.connect(masterOut);

      const padOsc1 = audioCtx.createOscillator();
      padOsc1.type = 'sine';
      padOsc1.frequency.setValueAtTime(261.63, now);
      padOsc1.connect(padGain);

      const padOsc2 = audioCtx.createOscillator();
      padOsc2.type = 'triangle';
      padOsc2.frequency.setValueAtTime(392.0, now);
      const padLp = audioCtx.createBiquadFilter();
      padLp.type = 'lowpass';
      padLp.frequency.setValueAtTime(600, now);
      padOsc2.connect(padLp);
      padLp.connect(padGain);

      breezeSrc.start(now);
      lfo.start(now);
      padOsc1.start(now);
      padOsc2.start(now);

      ambientNodes = { breezeSrc, lfo, padOsc1, padOsc2, breezeGain, padGain };

      ambientChirpTimer = setTimeout(() => {
        playBirdChirp();
        scheduleNextBirdChirp();
      }, 1100);
    } catch (e) {}
  }

  function stopFieldAmbientInternal() {
    if (ambientChirpTimer) {
      clearTimeout(ambientChirpTimer);
      ambientChirpTimer = null;
    }
    if (ambientNodes) {
      try {
        ambientNodes.breezeSrc.stop();
        ambientNodes.lfo.stop();
        ambientNodes.padOsc1.stop();
        ambientNodes.padOsc2.stop();
        ambientNodes.breezeGain.disconnect();
        ambientNodes.padGain.disconnect();
      } catch (e) {}
      ambientNodes = null;
    }
    stopProximityNodes();
  }

  function startFieldAmbient() {
    ambientWanted = true;
    if (enabled) {
      startFieldAmbientInternal();
      prewarmElevenMascotClips();
    }
  }

  function stopFieldAmbient() {
    ambientWanted = false;
    stopFieldAmbientInternal();
    stopActiveMascotVoice();
  }

  // =========================================================================
  // 8. SUARA AVATAR SAMA PERSIS DENGAN ELEVENLABS (DENGAN RAM CACHE INSTAN)
  // =========================================================================
  function stopActiveMascotVoice() {
    if (activeVoiceSource) {
      try {
        activeVoiceSource.stop();
        activeVoiceSource.disconnect();
      } catch (e) {}
      activeVoiceSource = null;
    }
    try {
      if (typeof global.speechSynthesis !== 'undefined') {
        global.speechSynthesis.cancel();
      }
    } catch (e) {}
  }

  async function fetchAndCacheElevenClip(text, styleIntensity) {
    const elCfg = getElevenConfig();
    if (!elCfg.apiKey) return null;

    const cacheKey = `${elCfg.voiceId}|${text}`;
    if (elevenBufferCache.has(cacheKey)) {
      return elevenBufferCache.get(cacheKey);
    }
    if (elevenInFlight.has(cacheKey)) {
      return null;
    }

    const audioCtx = ensureContext();
    if (!audioCtx) return null;

    elevenInFlight.add(cacheKey);
    try {
      const requestVoice = async (vId, includeLang) => {
        const bodyObj = {
          text,
          model_id: 'eleven_flash_v2_5',
          voice_settings: {
            stability: 0.30,
            similarity_boost: 0.82,
            style: styleIntensity || 0.72,
            use_speaker_boost: true
          }
        };
        if (includeLang) bodyObj.language_code = 'id';

        return fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(vId)}`, {
          method: 'POST',
          headers: {
            Accept: 'audio/mpeg',
            'Content-Type': 'application/json',
            'xi-api-key': elCfg.apiKey
          },
          body: JSON.stringify(bodyObj)
        });
      };

      let resp = await requestVoice(elCfg.voiceId, true);
      if (!resp.ok && (resp.status === 400 || resp.status === 402 || resp.status === 404) && elCfg.voiceId !== FALLBACK_PREMADE_VOICE) {
        resp = await requestVoice(FALLBACK_PREMADE_VOICE, true);
      }
      if (!resp.ok) return null;

      const arrBuf = await resp.arrayBuffer();
      if (!arrBuf || !arrBuf.byteLength) return null;

      const decoded = await audioCtx.decodeAudioData(arrBuf.slice(0));
      elevenBufferCache.set(cacheKey, decoded);
      return decoded;
    } catch (e) {
      return null;
    } finally {
      elevenInFlight.delete(cacheKey);
    }
  }

  // Siapkan klip inti di RAM saat game mulai agar tembakan & kena meteor langsung 0ms pakai suara ElevenLabs!
  function prewarmElevenMascotClips() {
    const elCfg = getElevenConfig();
    if (!elCfg.apiKey) return;
    const starterSet = ['Sikat!', 'Tembak!', 'Aduh!', 'Aduuh, panas!', 'Aduh! Yang bener dong!'];
    starterSet.forEach((phrase, idx) => {
      setTimeout(() => {
        if (ambientWanted && enabled) {
          fetchAndCacheElevenClip(phrase, 0.75);
        }
      }, idx * 260);
    });
  }

  function playDecodedVoiceBuffer(audioBuffer) {
    if (!enabled || !audioBuffer) return false;
    const audioCtx = ensureContext();
    if (!audioCtx || !masterOut) return false;
    try {
      stopActiveMascotVoice();
      const src = audioCtx.createBufferSource();
      const vGain = audioCtx.createGain();
      src.buffer = audioBuffer;
      vGain.gain.setValueAtTime(1.05, audioCtx.currentTime);
      src.connect(vGain);
      vGain.connect(masterOut);
      activeVoiceSource = src;
      src.onended = () => {
        if (activeVoiceSource === src) activeVoiceSource = null;
      };
      src.start(0);
      return true;
    } catch (e) {
      return false;
    }
  }

  function pickIndonesianFallbackVoice() {
    if (cachedIdVoice) return cachedIdVoice;
    try {
      if (!global.speechSynthesis || typeof global.speechSynthesis.getVoices !== 'function') return null;
      const voices = global.speechSynthesis.getVoices() || [];
      cachedIdVoice =
        voices.find((v) => /id[-_]?ID/i.test(v.lang) && /google|natural|online|gadis/i.test(v.name || '')) ||
        voices.find((v) => /id[-_]?ID/i.test(v.lang)) ||
        null;
      return cachedIdVoice;
    } catch (e) {
      return null;
    }
  }

  function speakFallbackIndonesian(text, rate) {
    if (!enabled) return;
    try {
      const nativeTTS = global.Capacitor && global.Capacitor.Plugins && global.Capacitor.Plugins.TextToSpeech;
      if (nativeTTS && typeof nativeTTS.speak === 'function') {
        nativeTTS.speak({
          text,
          lang: 'id-ID',
          rate: rate || 1.12,
          pitch: 1.1,
          volume: 1.0,
          category: 'ambient'
        }).catch(() => {});
        return;
      }

      if (typeof global.speechSynthesis === 'undefined' || typeof global.SpeechSynthesisUtterance === 'undefined') {
        return;
      }
      const synth = global.speechSynthesis;
      if (synth.speaking || synth.pending) {
        synth.cancel();
      }
      const u = new global.SpeechSynthesisUtterance(text);
      u.lang = 'id-ID';
      u.pitch = 1.14;
      u.rate = rate || 1.14;
      u.volume = 0.95;
      const v = pickIndonesianFallbackVoice();
      if (v) u.voice = v;
      synth.speak(u);
    } catch (e) {}
  }

  function speakMascotNatural(candidates, styleIntensity, fallbackRate) {
    if (!enabled || !candidates || !candidates.length) return;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    const elCfg = getElevenConfig();

    // 1. Jika ElevenLabs API Key aktif: utamakan suara Avatar ElevenLabs (TrU3igk19A4aIUi2GAA2)
    if (elCfg.apiKey) {
      const exactKey = `${elCfg.voiceId}|${chosen}`;
      if (elevenBufferCache.has(exactKey)) {
        playDecodedVoiceBuffer(elevenBufferCache.get(exactKey));
        return;
      }

      // Cari apakah ada kalimat sejenis di grup ini yang sudah ter-cache agar bunyi tetap instan 0ms
      const readyAlt = candidates.find((line) => elevenBufferCache.has(`${elCfg.voiceId}|${line}`));
      if (readyAlt) {
        playDecodedVoiceBuffer(elevenBufferCache.get(`${elCfg.voiceId}|${readyAlt}`));
        // Sambil siapkan variasi baru di latar belakang untuk giliran berikutnya!
        fetchAndCacheElevenClip(chosen, styleIntensity);
        return;
      }

      // Jika belum ada di cache sama sekali, ambil langsung dari ElevenLabs & putar begitu tiba
      fetchAndCacheElevenClip(chosen, styleIntensity).then((buf) => {
        if (buf && enabled && ambientWanted) {
          playDecodedVoiceBuffer(buf);
        } else if (!buf && enabled && ambientWanted) {
          speakFallbackIndonesian(chosen, fallbackRate);
        }
      });
      return;
    }

    // 2. Fallback Offline TTS Bahasa Indonesia Natural
    speakFallbackIndonesian(chosen, fallbackRate);
  }

  function playMascotVoice(kind) {
    if (!enabled) return;
    const nowMs = Date.now();

    if (kind === 'shoot') {
      if (nowMs - lastShootVoiceAt >= 1150) {
        lastShootVoiceAt = nowMs;
        speakMascotNatural(SHOOT_PREP_LINES, 0.70, 1.18);
      }
      return;
    }

    if (kind === 'hit') {
      const allowRare = hitsSinceRareLine >= 2;
      const useRare = allowRare && Math.random() < 0.28;
      if (useRare) {
        hitsSinceRareLine = 0;
        speakMascotNatural(RARE_HIT_LINES, 0.82, 1.10);
      } else {
        hitsSinceRareLine += 1;
        speakMascotNatural(SHORT_HIT_LINES, 0.78, 1.14);
      }
    }
  }

  // =========================================================================
  // 9. FANFARE REKOR PRIBADI BARU
  // =========================================================================
  function playRecordFanfare() {
    const audioCtx = ensureContext();
    if (!audioCtx || !masterOut) return;
    try {
      const now = audioCtx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.075);
        gain.gain.setValueAtTime(0.20, now + idx * 0.075);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.075 + 0.25);
        osc.connect(gain);
        gain.connect(masterOut);
        osc.start(now + idx * 0.075);
        osc.stop(now + idx * 0.075 + 0.26);
      });
    } catch (e) {}
  }

  function isEnabled() {
    return enabled;
  }

  function setEnabled(val) {
    enabled = Boolean(val);
    saveState(enabled);
    if (!enabled) {
      stopFieldAmbientInternal();
      stopActiveMascotVoice();
    } else if (ambientWanted) {
      startFieldAmbientInternal();
      prewarmElevenMascotClips();
    }
    syncButtons();
    return enabled;
  }

  function toggle() {
    const next = setEnabled(!enabled);
    if (next) {
      playComboDing(2);
    }
    return next;
  }

  function syncButtons() {
    if (typeof document === 'undefined') return;
    const ic = (typeof window !== 'undefined' && window.HudIcons) || {};
    document.querySelectorAll('.js-game-sfx-toggle').forEach((btn) => {
      btn.innerHTML = enabled
        ? `${ic.volume || ''} SFX: ON`
        : `${ic.volumeOff || ''} SFX: OFF`;
      btn.classList.toggle('sfx-muted', !enabled);
      btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    });
  }

  const api = {
    playRocketShoot,
    playMeteorBoom,
    playMeteorGroundExplosion,
    playComboDing,
    playMeteorCrash,
    playMeteorFall,
    updateMeteorProximitySound,
    startFieldAmbient,
    stopFieldAmbient,
    playMascotVoice,
    playRecordFanfare,
    isEnabled,
    setEnabled,
    toggle,
    syncButtons
  };

  global.GameSFX = api;
  global.HudGameSfx = api;
})(window);
