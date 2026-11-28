/* ==========================================================================
   musicplayer.js — Open-Source Multi-Instance Music Player (< 50 KB, Zero Key)
   Architecture:
   1. Multi-Instance Piped API + Invidious API rotation with health-memory
      & dynamic Invidious mirror discovery (search + M4A ~128kbps audioStreams)
   2. Pure HTML5 <audio id="globalAudioPlayer"> playback + Anti-Fail YouTube
      IFrame Embed fallback (with postMessage Play/Pause/Volume/Seek sync)
   3. Android MediaSession API (Lock Screen & Notification Shade controls)
   4. 3 Neo-Bento Tabs: Cari Lagu (+ Queue), MP3 Lokal, & Suara Fokus Offline
   5. Full Floating Mini-Player sync (cover, marquee title, EQ, seek slider, Prev/Play/Next)
   ========================================================================== */

(function (global) {
  'use strict';

  // Daftar server publik Piped & Invidious (termasuk rotasi instance sehat otomatis)
  const PIPED_INSTANCES = [
    'https://api.piped.private.coffee',
    'https://pipedapi.ducks.party',
    'https://pipedapi.kavin.rocks',
    'https://pipedapi.adminforge.de',
    'https://api.piped.yt'
  ];

  const INVIDIOUS_INSTANCES = [
    'https://yt.chocolatemoo53.com',
    'https://invidious.nerdvpn.de',
    'https://iv.datura.network',
    'https://invidious.jing.rocks'
  ];

  const AudioCtxCtor = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)
    ? (window.AudioContext || window.webkitAudioContext)
    : null;

  const AMBIENT_PRESETS = {
    rain: {
      id: 'rain',
      title: 'Hujan Ringan',
      sub: 'Suara Fokus Offline • Rintik Tenang',
      tag: 'FOKUS OFFLINE'
    },
    brown: {
      id: 'brown',
      title: 'Brown Noise',
      sub: 'Suara Fokus Offline • Redam Kebisingan',
      tag: 'FOKUS OFFLINE'
    },
    drone: {
      id: 'drone',
      title: 'Ambient Fokus',
      sub: 'Suara Fokus Offline • Harmonik Lembut',
      tag: 'FOKUS OFFLINE'
    }
  };

  //Urutan indeks instance sehat agar pencarian berikutnya instan (< 350ms)
  let bestPipedIdx = 0;
  let bestInvidiousIdx = 0;
  let dynamicMirrorsFetched = false;

  // Web Audio Offline state
  let audioCtx = null;
  let masterGain = null;
  let activeNodes = [];

  // Elemen <audio id="globalAudioPlayer"> & IFrame Fallback state
  let htmlAudio = null;
  let usingYtIframe = false;
  let ytIframeEl = null;
  let ytCurTime = 0;
  let ytDuration = 0;
  let playReqToken = 0;

  // Online Search & Queue state
  let searchResults = [];   // [{ videoId, title, artist, duration, thumbnail }]
  let onlineQueue = [];     // [{ videoId, title, artist, duration, thumbnail }]
  let queueIdx = 0;
  let onlineSubTab = 'results'; // 'results' | 'queue'
  let initialSearchDone = false;

  // Local MP3 state
  let localTracks = [];     // [{ id, name, url, duration }]
  let localIdx = 0;

  // Playback state
  let activeMode = 'ambient'; // 'online' | 'local' | 'ambient'
  let isPlaying = false;
  let isBuffering = false;
  let isVoiceDucked = false;

  // Sleep Timer state
  let sleepRemainingSec = 0;
  let sleepTickId = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    if (h > 0) {
      return `${h}:${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function normalizeAmbientId(id) {
    if (id === 'lofi') return 'drone';
    return AMBIENT_PRESETS[id] ? id : 'brown';
  }

  function getEffectiveVolume() {
    const prefs = global.HudStorage.getMusicPrefs();
    const base = Math.min(1, Math.max(0, Number(prefs.volume !== undefined ? prefs.volume : 0.65)));
    return isVoiceDucked ? base * 0.25 : base;
  }

  function applyCurrentVolume() {
    const vol = getEffectiveVolume();
    if (masterGain && audioCtx) {
      try {
        masterGain.gain.setTargetAtTime(vol, audioCtx.currentTime, 0.08);
      } catch (e) {
        masterGain.gain.value = vol;
      }
    }
    if (htmlAudio) {
      htmlAudio.volume = vol;
    }
    if (usingYtIframe && ytIframeEl && ytIframeEl.contentWindow) {
      sendYtCommand('setVolume', [Math.round(vol * 100)]);
    }
  }

  function fetchWithTimeout(url, timeoutMs) {
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs || 4200) : null;
    return fetch(url, {
      signal: ctrl ? ctrl.signal : undefined,
      headers: { Accept: 'application/json' }
    }).finally(() => {
      if (timer) clearTimeout(timer);
    });
  }

  function extractVideoId(urlOrId) {
    const raw = String(urlOrId || '').trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;
    const vMatch = raw.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
    if (vMatch) return vMatch[1];
    const shortMatch = raw.match(/(?:youtu\.be\/|\/embed\/|\/shorts\/|\/v\/)([a-zA-Z0-9_-]{11})/);
    return shortMatch ? shortMatch[1] : '';
  }

  function ytThumbFallback(videoId) {
    return `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/mqdefault.jpg`;
  }

  function setStatus(msg) {
    const el = document.getElementById('online-status');
    if (!el) return;
    if (!msg) {
      el.textContent = '';
      el.classList.add('hidden');
    } else {
      el.textContent = msg;
      el.classList.remove('hidden');
    }
  }

  // =========================================================================
  // 1. MULTI-INSTANCE PIPED + INVIDIOUS SEARCH & M4A STREAM ENGINE
  // =========================================================================
  async function discoverExtraInvidiousMirrors() {
    if (dynamicMirrorsFetched) return;
    dynamicMirrorsFetched = true;
    try {
      const resp = await fetchWithTimeout('https://api.invidious.io/instances.json', 3800);
      if (!resp.ok) return;
      const list = await resp.json();
      if (!Array.isArray(list)) return;
      list.slice(0, 12).forEach((entry) => {
        const info = entry && entry[1];
        if (info && info.api && info.type === 'https' && info.uri) {
          const clean = String(info.uri).replace(/\/+$/, '');
          if (!INVIDIOUS_INSTANCES.includes(clean)) {
            INVIDIOUS_INSTANCES.push(clean);
          }
        }
      });
    } catch (e) {}
  }

  function getOrderedIndices(total, startIdx) {
    const out = [];
    for (let i = 0; i < total; i++) {
      out.push((startIdx + i) % total);
    }
    return out;
  }

  async function searchViaPiped(query) {
    const order = getOrderedIndices(PIPED_INSTANCES.length, bestPipedIdx);
    for (let k = 0; k < order.length; k++) {
      const idx = order[k];
      const host = PIPED_INSTANCES[idx];
      try {
        // Coba filter=music_songs sesuai spesifikasi
        const url = `${host}/search?q=${encodeURIComponent(query)}&filter=music_songs`;
        const resp = await fetchWithTimeout(url, 4000);
        if (!resp.ok) continue;
        const data = await resp.json();
        const items = data && Array.isArray(data.items) ? data.items : [];
        const mapped = items
          .map((it) => {
            const vid = extractVideoId(it.url || it.id);
            if (!vid) return null;
            return {
              videoId: vid,
              title: String(it.title || 'Tanpa Judul').trim(),
              artist: String(it.uploaderName || it.author || 'Musik').trim(),
              duration: Math.max(0, Number(it.duration) || 0),
              thumbnail: it.thumbnail || ytThumbFallback(vid)
            };
          })
          .filter(Boolean);

        if (mapped.length > 0) {
          bestPipedIdx = idx;
          return mapped;
        }
      } catch (e) {}
    }
    return null;
  }

  async function searchViaInvidious(query) {
    await discoverExtraInvidiousMirrors();
    const order = getOrderedIndices(INVIDIOUS_INSTANCES.length, bestInvidiousIdx);
    for (let k = 0; k < order.length; k++) {
      const idx = order[k];
      const host = INVIDIOUS_INSTANCES[idx];
      try {
        const url = `${host}/api/v1/search?q=${encodeURIComponent(query)}&type=video`;
        const resp = await fetchWithTimeout(url, 4200);
        if (!resp.ok) continue;
        const items = await resp.json();
        if (!Array.isArray(items)) continue;
        const mapped = items
          .filter((it) => it && it.videoId && (!it.type || it.type === 'video'))
          .map((it) => {
            const thumbs = Array.isArray(it.videoThumbnails) ? it.videoThumbnails : [];
            const med = thumbs.find((t) => t.quality === 'medium') || thumbs[0];
            let thumbUrl = med && med.url ? med.url : ytThumbFallback(it.videoId);
            if (thumbUrl.startsWith('/')) thumbUrl = host + thumbUrl;
            return {
              videoId: String(it.videoId),
              title: String(it.title || 'Tanpa Judul').trim(),
              artist: String(it.author || 'Channel Musik').trim(),
              duration: Math.max(0, Number(it.lengthSeconds) || 0),
              thumbnail: thumbUrl
            };
          });

        if (mapped.length > 0) {
          bestInvidiousIdx = idx;
          return mapped;
        }
      } catch (e) {}
    }
    return null;
  }

  async function searchOnlineSongs(rawQuery) {
    const query = String(rawQuery || '').trim();
    if (!query) {
      global.showHudToast('Masukkan judul lagu atau nama artis terlebih dahulu.');
      return;
    }

    global.HudStorage.saveMusicPrefs({ lastOnlineQuery: query });
    switchOnlineSubTab('results');
    setStatus(`Mencari "${query}"...`);

    let tracks = await searchViaPiped(query);
    if (!tracks || !tracks.length) {
      tracks = await searchViaInvidious(query);
    }

    initialSearchDone = true;
    if (!tracks || !tracks.length) {
      searchResults = [];
      setStatus(`Tidak ditemukan hasil untuk "${query}" atau server publik sedang penuh. Coba kata kunci lain.`);
      renderOnlineResults();
      return;
    }

    searchResults = tracks.slice(0, 30);
    setStatus('');
    renderOnlineResults();
  }

  // Ambil URL direct audio/mp4 (~128kbps M4A) dari Piped /streams/{videoId} atau Invidious /api/v1/videos/{videoId}
  async function resolveDirectAudioStreams(videoId) {
    const candidates = [];

    // Tahap 1: Coba Piped Instances (/streams/{videoId}) -> audioStreams format audio/mp4 ~128kbps
    const pOrder = getOrderedIndices(PIPED_INSTANCES.length, bestPipedIdx);
    for (let k = 0; k < pOrder.length; k++) {
      const idx = pOrder[k];
      const host = PIPED_INSTANCES[idx];
      try {
        const resp = await fetchWithTimeout(`${host}/streams/${encodeURIComponent(videoId)}`, 3600);
        if (!resp.ok) continue;
        const data = await resp.json();
        const streams = data && Array.isArray(data.audioStreams) ? data.audioStreams.filter((s) => s && s.url) : [];
        if (!streams.length) continue;

        // Prioritaskan audio/mp4 (M4A) terdekat ke 128kbps (128000 bps)
        streams.sort((a, b) => {
          const aMp4 = /audio\/mp4|m4a/i.test(a.mimeType || a.format || '') ? 1 : 0;
          const bMp4 = /audio\/mp4|m4a/i.test(b.mimeType || b.format || '') ? 1 : 0;
          if (bMp4 !== aMp4) return bMp4 - aMp4;
          const aDiff = Math.abs((Number(a.bitrate) || 128000) - 128000);
          const bDiff = Math.abs((Number(b.bitrate) || 128000) - 128000);
          return aDiff - bDiff;
        });

        bestPipedIdx = idx;
        streams.slice(0, 2).forEach((s) => candidates.push(s.url));
        break;
      } catch (e) {}
    }

    if (candidates.length > 0) return candidates;

    // Tahap 2: Fallback ke Invidious Instances (/api/v1/videos/{videoId}) -> adaptiveFormats audio/mp4
    await discoverExtraInvidiousMirrors();
    const iOrder = getOrderedIndices(INVIDIOUS_INSTANCES.length, bestInvidiousIdx);
    for (let k = 0; k < iOrder.length; k++) {
      const idx = iOrder[k];
      const host = INVIDIOUS_INSTANCES[idx];
      try {
        const resp = await fetchWithTimeout(`${host}/api/v1/videos/${encodeURIComponent(videoId)}`, 3800);
        if (!resp.ok) continue;
        const data = await resp.json();
        const formats = data && Array.isArray(data.adaptiveFormats)
          ? data.adaptiveFormats.filter((f) => f && String(f.type || '').startsWith('audio/'))
          : [];
        if (!formats.length) continue;

        formats.sort((a, b) => {
          const aMp4 = /audio\/mp4/i.test(a.type || '') ? 1 : 0;
          const bMp4 = /audio\/mp4/i.test(b.type || '') ? 1 : 0;
          if (bMp4 !== aMp4) return bMp4 - aMp4;
          const aDiff = Math.abs((Number(a.bitrate) || 128000) - 128000);
          const bDiff = Math.abs((Number(b.bitrate) || 128000) - 128000);
          return aDiff - bDiff;
        });

        bestInvidiousIdx = idx;
        const bestFmt = formats[0];
        const itag = bestFmt.itag || '140';
        // Proxy stream lokal Invidious menghindari blokir IP googlevideo.com
        candidates.push(`${host}/latest_version?id=${encodeURIComponent(videoId)}&itag=${encodeURIComponent(itag)}&local=true`);
        if (bestFmt.url) {
          candidates.push(bestFmt.url.startsWith('/') ? host + bestFmt.url : bestFmt.url);
        }
        break;
      } catch (e) {}
    }

    return candidates;
  }

  // =========================================================================
  // 2. PEMUTARAN HTML5 <audio id="globalAudioPlayer"> + IFRAME FALLBACK
  // =========================================================================
  function ensureGlobalAudio() {
    if (!htmlAudio) {
      htmlAudio = document.getElementById('globalAudioPlayer') || new Audio();
      htmlAudio.preload = 'none';

      htmlAudio.addEventListener('playing', () => {
        if (usingYtIframe) return;
        isBuffering = false;
        isPlaying = true;
        updateMediaSessionState();
        syncPlayerUI();
      });

      htmlAudio.addEventListener('waiting', () => {
        if (!usingYtIframe && isPlaying) {
          isBuffering = true;
          syncPlayerUI();
        }
      });

      htmlAudio.addEventListener('pause', () => {
        if (!usingYtIframe && !htmlAudio.ended && activeMode !== 'ambient') {
          isBuffering = false;
          updateMediaSessionState();
          syncPlayerUI();
        }
      });

      htmlAudio.addEventListener('timeupdate', () => {
        if (!usingYtIframe) updateSeekAndMiniSlider();
      });

      htmlAudio.addEventListener('loadedmetadata', () => {
        if (!usingYtIframe) {
          updateSeekAndMiniSlider();
          updateMediaSessionPosition();
        }
      });

      htmlAudio.addEventListener('ended', () => {
        if (usingYtIframe) return;
        handleTrackEnded();
      });
    }
    return htmlAudio;
  }

  function stopGlobalAudio() {
    if (!htmlAudio) return;
    try {
      htmlAudio.pause();
      htmlAudio.removeAttribute('src');
      htmlAudio.load();
    } catch (e) {}
  }

  function sendYtCommand(funcName, args) {
    if (!ytIframeEl || !ytIframeEl.contentWindow) return;
    try {
      ytIframeEl.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func: funcName, args: args || [] }),
        '*'
      );
    } catch (e) {}
  }

  function teardownYtFallback() {
    usingYtIframe = false;
    ytCurTime = 0;
    ytDuration = 0;
    const wrap = document.getElementById('yt-fallback-wrap');
    const box = document.getElementById('yt-audio-bridge');
    if (wrap) wrap.classList.add('hidden');
    if (box) box.innerHTML = '';
    ytIframeEl = null;
  }

  // Fallback Anti-Gagal: Hidden/Mini YouTube IFrame Player agar tetap lanjut meski Bottom Sheet ditutup
  function startYtIframeFallback(track, myToken) {
    if (myToken !== playReqToken) return;
    stopGlobalAudio();
    stopAmbientNodes();

    const wrap = document.getElementById('yt-fallback-wrap');
    const box = document.getElementById('yt-audio-bridge');
    if (!box) return;

    usingYtIframe = true;
    ytCurTime = 0;
    ytDuration = track.duration || 0;
    isBuffering = false;
    isPlaying = true;

    if (wrap) wrap.classList.remove('hidden');
    box.innerHTML = '';

    const iframe = document.createElement('iframe');
    const originParam = location.origin && location.origin.startsWith('http')
      ? `&origin=${encodeURIComponent(location.origin)}`
      : '';
    iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(track.videoId)}?autoplay=1&enablejsapi=1&playsinline=1&rel=0${originParam}`;
    iframe.allow = 'autoplay; encrypted-media';
    iframe.title = track.title || 'Pemutar Audio Cadangan';

    iframe.addEventListener('load', () => {
      if (ytIframeEl !== iframe) return;
      try {
        // Berlangganan event durasi & ended dari YouTube IFrame API
        iframe.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1 }), '*');
        sendYtCommand('setVolume', [Math.round(getEffectiveVolume() * 100)]);
      } catch (e) {}
    });

    box.appendChild(iframe);
    ytIframeEl = iframe;

    updateMediaSessionMetadata();
    updateMediaSessionState();
    syncPlayerUI();
  }

  function tryPlayDirectUrl(audio, url, myToken) {
    return new Promise((resolve) => {
      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        audio.removeEventListener('playing', onPlaying);
        audio.removeEventListener('canplay', onPlaying);
        audio.removeEventListener('error', onError);
        clearTimeout(guard);
        resolve(ok);
      };
      const onPlaying = () => done(true);
      const onError = () => done(false);
      const guard = setTimeout(() => done(false), 5000);

      if (myToken !== playReqToken) {
        done(false);
        return;
      }

      audio.addEventListener('playing', onPlaying, { once: true });
      audio.addEventListener('canplay', onPlaying, { once: true });
      audio.addEventListener('error', onError, { once: true });

      audio.src = url;
      audio.volume = getEffectiveVolume();
      audio.play().catch(() => done(false));
    });
  }

  async function playOnlineQueueAt(index) {
    if (!onlineQueue.length) {
      openSheet('online');
      return;
    }

    const myToken = ++playReqToken;
    stopAmbientNodes();
    teardownYtFallback();

    const safeIdx = ((index % onlineQueue.length) + onlineQueue.length) % onlineQueue.length;
    queueIdx = safeIdx;
    const track = onlineQueue[safeIdx];

    activeMode = 'online';
    isBuffering = true;
    isPlaying = true;
    updateMediaSessionMetadata();
    syncPlayerUI();

    const audio = ensureGlobalAudio();
    const streamUrls = await resolveDirectAudioStreams(track.videoId);
    if (myToken !== playReqToken) return;

    for (let i = 0; i < streamUrls.length; i++) {
      const ok = await tryPlayDirectUrl(audio, streamUrls[i], myToken);
      if (myToken !== playReqToken) return;
      if (ok) {
        isBuffering = false;
        isPlaying = true;
        updateMediaSessionMetadata();
        updateMediaSessionState();
        syncPlayerUI();
        return;
      }
    }

    // Semua instance gagal mengambil/memutar direct M4A -> aktifkan Fallback YouTube IFrame anti-gagal!
    startYtIframeFallback(track, myToken);
  }

  function handleSearchCardPlay(resultIdx) {
    const item = searchResults[resultIdx];
    if (!item) return;

    // Jika lagu belum ada di Queue, masukkan seluruh daftar hasil pencarian sebagai Queue aktif atau sisipkan
    const existingIdx = onlineQueue.findIndex((q) => q.videoId === item.videoId);
    if (existingIdx !== -1) {
      playOnlineQueueAt(existingIdx);
      return;
    }

    if (!onlineQueue.length) {
      onlineQueue = searchResults.slice(0, 25);
      persistSavedQueue();
      const pos = onlineQueue.findIndex((q) => q.videoId === item.videoId);
      playOnlineQueueAt(pos >= 0 ? pos : 0);
    } else {
      onlineQueue.splice(queueIdx + 1, 0, item);
      persistSavedQueue();
      playOnlineQueueAt(queueIdx + 1);
    }
  }

  function addTrackToQueue(item) {
    if (!item || !item.videoId) return;
    if (onlineQueue.some((q) => q.videoId === item.videoId)) {
      global.showHudToast('Lagu ini sudah ada di Antrean.');
      return;
    }
    onlineQueue.push(item);
    persistSavedQueue();
    renderOnlineQueue();
    updateQueueCountBadge();
    global.showHudToast(`+ "${item.title}" ditambahkan ke Antrean!`);
  }

  function removeTrackFromQueue(idx) {
    if (idx < 0 || idx >= onlineQueue.length) return;
    const removingCurrent = activeMode === 'online' && idx === queueIdx;
    onlineQueue.splice(idx, 1);
    if (idx < queueIdx) {
      queueIdx = Math.max(0, queueIdx - 1);
    }
    persistSavedQueue();
    renderOnlineQueue();
    updateQueueCountBadge();

    if (removingCurrent) {
      if (onlineQueue.length > 0) {
        playOnlineQueueAt(queueIdx % onlineQueue.length);
      } else {
        pauseAll();
      }
    }
  }

  function persistSavedQueue() {
    global.HudStorage.saveMusicPrefs({ savedQueue: onlineQueue.slice(0, 40) });
  }

  // =========================================================================
  // 3. ANDROID MEDIA SESSION API (LAYAR KUNCI & PANEL NOTIFIKASI)
  // =========================================================================
  function updateMediaSessionMetadata() {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || typeof global.MediaMetadata !== 'function') {
      return;
    }
    try {
      const meta = getNowPlayingMeta();
      const artUrl = meta.artworkUrl || './assets/icon-192.png';
      navigator.mediaSession.metadata = new global.MediaMetadata({
        title: meta.title,
        artist: meta.artistOnly || meta.sub,
        album: 'SNBT GO 2027 PRO',
        artwork: [
          { src: artUrl, sizes: '192x192', type: 'image/png' },
          { src: artUrl, sizes: '512x512', type: 'image/png' }
        ]
      });
    } catch (e) {}
  }

  function updateMediaSessionState() {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    try {
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    } catch (e) {}
  }

  function updateMediaSessionPosition() {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    if (typeof navigator.mediaSession.setPositionState !== 'function') return;
    try {
      const prog = getCurrentProgressInfo();
      if (prog.seekable && prog.duration > 0) {
        navigator.mediaSession.setPositionState({
          duration: prog.duration,
          playbackRate: 1.0,
          position: Math.min(prog.duration, Math.max(0, prog.current))
        });
      }
    } catch (e) {}
  }

  function registerMediaSessionHandlers() {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const actions = [
      ['play', () => { if (!isPlaying) togglePlay(); }],
      ['pause', () => { if (isPlaying) pauseAll(); }],
      ['previoustrack', () => prevSourceOrTrack()],
      ['nexttrack', () => nextSourceOrTrack()],
      ['seekto', (details) => {
        if (details && Number.isFinite(details.seekTime)) {
          seekToSeconds(details.seekTime);
        }
      }]
    ];
    actions.forEach(([act, handler]) => {
      try {
        navigator.mediaSession.setActionHandler(act, handler);
      } catch (e) {}
    });
  }

  // =========================================================================
  // 4. MP3 LOKAL & SUARA FOKUS OFFLINE (WEB AUDIO API)
  // =========================================================================
  function handleLocalFilesSelected(fileList) {
    const files = Array.from(fileList || []).filter(
      (f) => f && (f.type.startsWith('audio/') || /\.(mp3|m4a|wav|ogg|aac|flac|opus)$/i.test(f.name))
    );
    if (!files.length) {
      global.showHudToast('Tidak ada file audio valid yang dipilih.');
      return;
    }
    localTracks.forEach((t) => {
      try { URL.revokeObjectURL(t.url); } catch (e) {}
    });
    localTracks = files.map((file, i) => ({
      id: 'loc_' + Date.now() + '_' + i,
      name: file.name.replace(/\.[^/.]+$/, ''),
      url: URL.createObjectURL(file)
    }));
    localIdx = 0;
    renderLocalTrackList();
    playLocalTrack(0);
    global.showHudToast(`${localTracks.length} lagu lokal siap diputar!`);
  }

  function playLocalTrack(idx) {
    if (!localTracks.length) {
      global.showHudToast('Pilih file MP3/audio dari penyimpanan HP terlebih dahulu.');
      openSheet('local');
      return;
    }
    ++playReqToken;
    stopAmbientNodes();
    teardownYtFallback();

    const safeIdx = ((idx % localTracks.length) + localTracks.length) % localTracks.length;
    localIdx = safeIdx;
    const track = localTracks[safeIdx];
    const audio = ensureGlobalAudio();

    activeMode = 'local';
    isBuffering = false;
    if (audio.src !== track.url) {
      audio.src = track.url;
    }
    audio.volume = getEffectiveVolume();
    audio
      .play()
      .then(() => {
        isPlaying = true;
        updateMediaSessionMetadata();
        updateMediaSessionState();
        syncPlayerUI();
      })
      .catch(() => {
        isPlaying = false;
        syncPlayerUI();
        global.showHudToast('Gagal memutar file audio lokal ini.');
      });
  }

  function ensureCtx() {
    if (!AudioCtxCtor) return null;
    if (!audioCtx) {
      audioCtx = new AudioCtxCtor();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = getEffectiveVolume();
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function stopAmbientNodes() {
    activeNodes.forEach((n) => {
      try { if (typeof n.stop === 'function') n.stop(0); } catch (e) {}
      try { if (typeof n.disconnect === 'function') n.disconnect(); } catch (e) {}
    });
    activeNodes = [];
  }

  function createBrownNoiseBuffer(ctx, durationSec) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * durationSec);
    const buf = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + 0.022 * w) / 1.022;
        d[i] = last * 3.1;
      }
      const fade = Math.min(2000, Math.floor(len / 10));
      for (let i = 0; i < fade; i++) {
        const t = i / fade;
        d[i] = d[i] * t + d[len - fade + i] * (1 - t);
      }
    }
    return buf;
  }

  function createRainBuffer(ctx, durationSec) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * durationSec);
    const buf = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + w * 0.0990460;
        b1 = 0.96300 * b1 + w * 0.2965164;
        b2 = 0.57000 * b2 + w * 1.0526913;
        const pink = (b0 + b1 + b2 + w * 0.1848) * 0.11;
        const drop = Math.random() < 0.0018 ? Math.random() * 0.34 : 0;
        d[i] = pink + drop * w;
      }
      const fade = Math.min(2400, Math.floor(len / 10));
      for (let i = 0; i < fade; i++) {
        const t = i / fade;
        d[i] = d[i] * t + d[len - fade + i] * (1 - t);
      }
    }
    return buf;
  }

  function startAmbientPreset(rawPresetId) {
    const presetId = normalizeAmbientId(rawPresetId);
    const ctx = ensureCtx();
    if (!ctx) {
      global.showHudToast('Perangkat ini tidak mendukung generator Web Audio.');
      return false;
    }

    ++playReqToken;
    stopAmbientNodes();
    stopGlobalAudio();
    teardownYtFallback();
    applyCurrentVolume();

    if (presetId === 'brown') {
      const src = ctx.createBufferSource();
      src.buffer = createBrownNoiseBuffer(ctx, 5);
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      const gain = ctx.createGain();
      gain.gain.value = 0.85;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);
      src.start(0);
      activeNodes.push(src, filter, gain);
    } else if (presetId === 'rain') {
      const src = ctx.createBufferSource();
      src.buffer = createRainBuffer(ctx, 5);
      src.loop = true;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 180;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1450;
      const gain = ctx.createGain();
      gain.gain.value = 0.78;
      src.connect(hp);
      hp.connect(lp);
      lp.connect(gain);
      gain.connect(masterGain);
      src.start(0);
      activeNodes.push(src, hp, lp, gain);
    } else {
      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = 'lowpass';
      droneFilter.frequency.value = 420;
      droneFilter.Q.value = 0.8;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.09;
      lfoGain.gain.value = 160;
      lfo.connect(lfoGain);
      lfoGain.connect(droneFilter.frequency);

      const droneOut = ctx.createGain();
      droneOut.gain.setValueAtTime(0.001, ctx.currentTime);
      droneOut.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 1.4);
      droneFilter.connect(droneOut);
      droneOut.connect(masterGain);

      [
        { f: 130.81, type: 'sine', detune: -3, g: 0.45 },
        { f: 196.00, type: 'triangle', detune: 3, g: 0.28 },
        { f: 293.66, type: 'sine', detune: -4, g: 0.20 },
        { f: 329.63, type: 'sine', detune: 4, g: 0.18 }
      ].forEach((d) => {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = d.type;
        osc.frequency.value = d.f;
        osc.detune.value = d.detune;
        og.gain.value = d.g;
        osc.connect(og);
        og.connect(droneFilter);
        osc.start(0);
        activeNodes.push(osc, og);
      });

      const airSrc = ctx.createBufferSource();
      airSrc.buffer = createBrownNoiseBuffer(ctx, 4);
      airSrc.loop = true;
      const airGain = ctx.createGain();
      airGain.gain.value = 0.14;
      airSrc.connect(airGain);
      airGain.connect(droneFilter);
      airSrc.start(0);

      lfo.start(0);
      activeNodes.push(airSrc, airGain, lfo, lfoGain, droneFilter, droneOut);
    }

    activeMode = 'ambient';
    isBuffering = false;
    isPlaying = true;
    global.HudStorage.saveMusicPrefs({ ambientPreset: presetId });
    updateMediaSessionMetadata();
    updateMediaSessionState();
    syncPlayerUI();
    return true;
  }

  // =========================================================================
  // 5. TRANSPORT GLOBAL & SINKRONISASI UI (MINI-PLAYER + BOTTOM SHEET)
  // =========================================================================
  function handleTrackEnded() {
    if (activeMode === 'online' && onlineQueue.length > 0) {
      playOnlineQueueAt((queueIdx + 1) % onlineQueue.length);
    } else if (activeMode === 'local' && localTracks.length > 0) {
      const prefs = global.HudStorage.getMusicPrefs();
      if (localTracks.length > 1) {
        playLocalTrack((localIdx + 1) % localTracks.length);
      } else if (prefs.loopLocal !== false) {
        if (htmlAudio) {
          htmlAudio.currentTime = 0;
          htmlAudio.play().catch(() => {});
        }
      } else {
        isPlaying = false;
        updateMediaSessionState();
        syncPlayerUI();
      }
    } else {
      isPlaying = false;
      updateMediaSessionState();
      syncPlayerUI();
    }
  }

  function togglePlay() {
    if (isPlaying) {
      pauseAll();
      return;
    }

    if (activeMode === 'online' && onlineQueue.length > 0) {
      if (usingYtIframe && ytIframeEl) {
        sendYtCommand('playVideo');
        isPlaying = true;
        updateMediaSessionState();
        syncPlayerUI();
        return;
      }
      const audio = ensureGlobalAudio();
      if (audio.src) {
        audio.volume = getEffectiveVolume();
        audio.play().then(() => {
          isPlaying = true;
          updateMediaSessionState();
          syncPlayerUI();
        }).catch(() => playOnlineQueueAt(queueIdx));
        return;
      }
      playOnlineQueueAt(queueIdx);
      return;
    }

    if (activeMode === 'local' && localTracks.length > 0) {
      const audio = ensureGlobalAudio();
      if (audio.src) {
        audio.volume = getEffectiveVolume();
        audio.play().then(() => {
          isPlaying = true;
          updateMediaSessionState();
          syncPlayerUI();
        }).catch(() => playLocalTrack(localIdx));
        return;
      }
      playLocalTrack(localIdx);
      return;
    }

    const prefs = global.HudStorage.getMusicPrefs();
    startAmbientPreset(prefs.ambientPreset || 'brown');
  }

  function pauseAll() {
    ++playReqToken;
    stopAmbientNodes();
    if (usingYtIframe && ytIframeEl) {
      sendYtCommand('pauseVideo');
    } else if (htmlAudio && !htmlAudio.paused) {
      htmlAudio.pause();
    }
    isBuffering = false;
    isPlaying = false;
    updateMediaSessionState();
    syncPlayerUI();
  }

  function nextSourceOrTrack() {
    if (activeMode === 'online' && onlineQueue.length > 0) {
      playOnlineQueueAt(queueIdx + 1);
      return;
    }
    if (activeMode === 'local' && localTracks.length > 0) {
      playLocalTrack(localIdx + 1);
      return;
    }
    const order = ['rain', 'brown', 'drone'];
    const prefs = global.HudStorage.getMusicPrefs();
    const cur = order.indexOf(normalizeAmbientId(prefs.ambientPreset));
    const next = order[(cur + 1) % order.length];
    if (isPlaying) startAmbientPreset(next);
    else {
      global.HudStorage.saveMusicPrefs({ ambientPreset: next });
      syncPlayerUI();
    }
  }

  function prevSourceOrTrack() {
    if (activeMode === 'online' && onlineQueue.length > 0) {
      playOnlineQueueAt(queueIdx - 1);
      return;
    }
    if (activeMode === 'local' && localTracks.length > 0) {
      playLocalTrack(localIdx - 1);
      return;
    }
    const order = ['rain', 'brown', 'drone'];
    const prefs = global.HudStorage.getMusicPrefs();
    const cur = order.indexOf(normalizeAmbientId(prefs.ambientPreset));
    const prev = order[(cur - 1 + order.length) % order.length];
    if (isPlaying) startAmbientPreset(prev);
    else {
      global.HudStorage.saveMusicPrefs({ ambientPreset: prev });
      syncPlayerUI();
    }
  }

  function seekToSeconds(targetSec) {
    const sec = Math.max(0, Number(targetSec) || 0);
    if (usingYtIframe && ytIframeEl) {
      ytCurTime = sec;
      sendYtCommand('seekTo', [sec, true]);
      updateSeekAndMiniSlider();
      return;
    }
    if (htmlAudio && Number.isFinite(htmlAudio.duration) && htmlAudio.duration > 0) {
      htmlAudio.currentTime = Math.min(htmlAudio.duration, sec);
      updateSeekAndMiniSlider();
      updateMediaSessionPosition();
    }
  }

  function getCurrentProgressInfo() {
    if (activeMode === 'online' && onlineQueue.length > 0) {
      const trk = onlineQueue[queueIdx];
      if (usingYtIframe) {
        const d = ytDuration > 0 ? ytDuration : (trk ? trk.duration : 0);
        return { seekable: d > 0, current: ytCurTime, duration: d };
      }
      const cur = htmlAudio ? (htmlAudio.currentTime || 0) : 0;
      const dur = htmlAudio && Number.isFinite(htmlAudio.duration) && htmlAudio.duration > 0
        ? htmlAudio.duration
        : (trk ? trk.duration : 0);
      return { seekable: dur > 0, current: cur, duration: dur };
    }
    if (activeMode === 'local' && localTracks.length > 0 && htmlAudio) {
      const cur = htmlAudio.currentTime || 0;
      const dur = Number.isFinite(htmlAudio.duration) && htmlAudio.duration > 0 ? htmlAudio.duration : 0;
      return { seekable: dur > 0, current: cur, duration: dur };
    }
    return { seekable: false, current: 0, duration: 0 };
  }

  function updateSeekAndMiniSlider() {
    const prog = getCurrentProgressInfo();
    const seekWrap = document.getElementById('music-seek-wrap');
    const sheetSlider = document.getElementById('music-seek-slider');
    const miniSlider = document.getElementById('mini-music-slider');
    const curEl = document.getElementById('music-time-cur');
    const durEl = document.getElementById('music-time-dur');

    if (seekWrap) seekWrap.classList.toggle('hidden', !prog.seekable);

    if (prog.seekable) {
      const maxVal = String(Math.max(1, Math.floor(prog.duration)));
      const curVal = String(Math.min(Math.floor(prog.duration), Math.floor(prog.current)));
      if (sheetSlider) {
        sheetSlider.max = maxVal;
        sheetSlider.value = curVal;
      }
      if (miniSlider) {
        miniSlider.disabled = false;
        miniSlider.max = maxVal;
        miniSlider.value = curVal;
      }
      if (curEl) curEl.textContent = formatTime(prog.current);
      if (durEl) durEl.textContent = formatTime(prog.duration);
    } else if (miniSlider) {
      miniSlider.disabled = true;
      miniSlider.max = '100';
      miniSlider.value = isPlaying ? '100' : '0';
    }
  }

  function getNowPlayingMeta() {
    if (activeMode === 'online' && onlineQueue.length > 0) {
      const trk = onlineQueue[queueIdx] || onlineQueue[0];
      return {
        title: trk.title,
        artistOnly: trk.artist,
        sub: `${isBuffering ? 'Menyiapkan audio... • ' : ''}${trk.artist}`,
        tag: usingYtIframe ? 'STREAM CADANGAN' : 'AUDIO M4A STREAM',
        artworkUrl: trk.thumbnail || ytThumbFallback(trk.videoId)
      };
    }
    if (activeMode === 'local' && localTracks.length > 0) {
      const trk = localTracks[localIdx] || localTracks[0];
      return {
        title: trk.name,
        artistOnly: 'MP3 Lokal',
        sub: `MP3 Lokal (${localIdx + 1}/${localTracks.length})`,
        tag: 'MP3 LOKAL',
        artworkUrl: ''
      };
    }
    const prefs = global.HudStorage.getMusicPrefs();
    const preset = AMBIENT_PRESETS[normalizeAmbientId(prefs.ambientPreset)];
    return {
      title: preset.title,
      artistOnly: 'SNBT GO Fokus Offline',
      sub: preset.sub,
      tag: preset.tag,
      artworkUrl: ''
    };
  }

  function syncArtworkVisuals(artworkUrl) {
    const miniArt = document.getElementById('mini-music-art');
    const miniDisc = document.getElementById('mini-music-disc');
    const sheetArt = document.getElementById('sheet-music-art');
    const hasArt = Boolean(artworkUrl && /^https?:\/\//i.test(artworkUrl));

    if (miniArt && miniDisc) {
      if (hasArt) {
        if (miniArt.getAttribute('src') !== artworkUrl) miniArt.src = artworkUrl;
        miniArt.classList.remove('hidden');
        miniDisc.classList.add('hidden');
        miniArt.onerror = () => {
          miniArt.classList.add('hidden');
          miniDisc.classList.remove('hidden');
        };
      } else {
        miniArt.classList.add('hidden');
        miniDisc.classList.remove('hidden');
      }
    }

    if (sheetArt) {
      if (hasArt) {
        if (sheetArt.getAttribute('src') !== artworkUrl) sheetArt.src = artworkUrl;
        sheetArt.classList.remove('hidden');
        sheetArt.onerror = () => sheetArt.classList.add('hidden');
      } else {
        sheetArt.classList.add('hidden');
      }
    }
  }

  function renderOnlineResults() {
    const listEl = document.getElementById('online-results-list');
    if (!listEl) return;
    if (!searchResults.length) {
      listEl.innerHTML = '';
      return;
    }

    const activeVid = activeMode === 'online' && onlineQueue[queueIdx] ? onlineQueue[queueIdx].videoId : '';

    const ic = global.HudIcons || {};
    listEl.innerHTML = searchResults
      .map((trk, idx) => {
        const isCurrent = activeVid && activeVid === trk.videoId;
        const badge = isCurrent
          ? (isBuffering ? 'Memuat...' : isPlaying ? 'Aktif' : 'Jeda')
          : formatTime(trk.duration);
        const fallbackImg = ytThumbFallback(trk.videoId);
        return `
          <div class="stream-card-row">
            <button type="button" class="music-stream-card js-play-search ${isCurrent ? 'active' : ''}" data-idx="${idx}">
              <div class="stream-thumb-box">
                <img src="${escapeHtml(trk.thumbnail)}" class="stream-thumb-img" alt="" loading="lazy"
                     onerror="if(this.src!=='${escapeHtml(fallbackImg)}'){this.src='${escapeHtml(fallbackImg)}';}else{this.style.display='none';}">
              </div>
              <div class="stream-meta">
                <div class="stream-title">${escapeHtml(trk.title)}</div>
                <div class="stream-artist">${escapeHtml(trk.artist)}</div>
              </div>
              <span class="stream-dur-pill font-num">${badge}</span>
            </button>
            <button type="button" class="btn-queue-action js-add-queue" data-idx="${idx}" title="Tambah ke Antrean">+</button>
          </div>`;
      })
      .join('');
  }

  function renderOnlineQueue() {
    const listEl = document.getElementById('online-queue-list');
    const toolbar = document.getElementById('online-queue-toolbar');
    if (!listEl) return;

    if (!onlineQueue.length) {
      if (toolbar) toolbar.classList.add('hidden');
      listEl.innerHTML = '<div class="muted" style="text-align:center;padding:16px;">Antrean masih kosong. Ketuk lagu atau tombol <strong>+</strong> pada Hasil Pencarian.</div>';
      return;
    }
    if (toolbar) toolbar.classList.remove('hidden');

    const ic = global.HudIcons || {};
    listEl.innerHTML = onlineQueue
      .map((trk, idx) => {
        const isCurrent = activeMode === 'online' && idx === queueIdx;
        const badge = isCurrent ? (isBuffering ? 'Memuat...' : isPlaying ? 'Diputar' : 'Jeda') : formatTime(trk.duration);
        const fallbackImg = ytThumbFallback(trk.videoId);
        return `
          <div class="stream-card-row">
            <button type="button" class="music-stream-card js-play-queue ${isCurrent ? 'active' : ''}" data-idx="${idx}">
              <div class="stream-thumb-box">
                <img src="${escapeHtml(trk.thumbnail)}" class="stream-thumb-img" alt="" loading="lazy"
                     onerror="if(this.src!=='${escapeHtml(fallbackImg)}'){this.src='${escapeHtml(fallbackImg)}';}else{this.style.display='none';}">
              </div>
              <div class="stream-meta">
                <div class="stream-title">${escapeHtml(trk.title)}</div>
                <div class="stream-artist">${escapeHtml(trk.artist)}</div>
              </div>
              <span class="stream-dur-pill font-num">${badge}</span>
            </button>
            <button type="button" class="btn-queue-action js-remove-queue" data-idx="${idx}" title="Hapus dari Antrean">${ic.cross || '&times;'}</button>
          </div>`;
      })
      .join('');
  }

  function renderLocalTrackList() {
    const listEl = document.getElementById('music-local-list');
    if (!listEl) return;
    if (!localTracks.length) {
      listEl.innerHTML = '<div class="muted" style="text-align:center;padding:14px;">Belum ada file audio dipilih. Ketuk tombol di atas untuk memilih MP3 dari HP kamu.</div>';
      return;
    }
    listEl.innerHTML = localTracks
      .map(
        (t, idx) => `
        <button type="button" class="music-track-row ${activeMode === 'local' && idx === localIdx ? 'active' : ''}" data-idx="${idx}">
          <span class="music-track-num font-num">${idx + 1}</span>
          <span class="music-track-name">${escapeHtml(t.name)}</span>
          <span class="music-track-state">${activeMode === 'local' && idx === localIdx && isPlaying ? 'Diputar' : 'Putar'}</span>
        </button>`
      )
      .join('');
  }

  function updateQueueCountBadge() {
    const badge = document.getElementById('online-queue-count');
    if (badge) badge.textContent = String(onlineQueue.length);
  }

  function switchOnlineSubTab(sub) {
    onlineSubTab = sub === 'queue' ? 'queue' : 'results';
    const btnRes = document.getElementById('btn-subtab-results');
    const btnQue = document.getElementById('btn-subtab-queue');
    const resList = document.getElementById('online-results-list');
    const queWrap = document.getElementById('online-queue-wrap');

    if (btnRes) btnRes.classList.toggle('active', onlineSubTab === 'results');
    if (btnQue) btnQue.classList.toggle('active', onlineSubTab === 'queue');
    if (resList) resList.classList.toggle('hidden', onlineSubTab !== 'results');
    if (queWrap) queWrap.classList.toggle('hidden', onlineSubTab !== 'queue');
  }

  function setSleepTimer(mins) {
    clearInterval(sleepTickId);
    sleepTickId = null;
    const m = Number(mins) || 0;
    if (m <= 0) {
      sleepRemainingSec = 0;
      syncSleepUI();
      global.showHudToast('Sleep timer musik dimatikan.');
      return;
    }
    sleepRemainingSec = m * 60;
    syncSleepUI();
    sleepTickId = setInterval(() => {
      sleepRemainingSec = Math.max(0, sleepRemainingSec - 1);
      syncSleepUI();
      if (sleepRemainingSec <= 0) {
        clearInterval(sleepTickId);
        sleepTickId = null;
        pauseAll();
        global.showHudToast('Sleep timer selesai — musik dihentikan otomatis.');
      }
    }, 1000);
    global.showHudToast(`Musik akan berhenti otomatis dalam ${m} menit.`);
  }

  function syncSleepUI() {
    const badge = document.getElementById('music-sleep-status');
    if (badge) badge.textContent = sleepRemainingSec > 0 ? formatTime(sleepRemainingSec) : 'Off';
    document.querySelectorAll('.js-music-sleep').forEach((btn) => {
      const m = Number(btn.dataset.mins) || 0;
      const active = (m === 0 && sleepRemainingSec === 0) || (m > 0 && Math.abs(sleepRemainingSec - m * 60) < 60 && sleepRemainingSec > 0);
      btn.classList.toggle('active-gold', active);
    });
  }

  function syncPlayerUI() {
    const meta = getNowPlayingMeta();
    const prefs = global.HudStorage.getMusicPrefs();

    // Floating Mini-Player
    const miniBar = document.getElementById('music-mini-player');
    const miniTitle = document.getElementById('mini-music-title');
    const miniSub = document.getElementById('mini-music-sub');
    const miniPlayBtn = document.getElementById('btn-mini-music-play');
    const miniDisc = document.getElementById('mini-music-disc');
    const miniEq = document.getElementById('mini-music-eq');

    if (miniBar) miniBar.classList.toggle('is-playing', isPlaying);
    if (miniTitle) {
      miniTitle.textContent = meta.title;
      miniTitle.classList.toggle('marquee-active', isPlaying && meta.title.length > 26);
    }
    if (miniSub) {
      miniSub.textContent = isPlaying || activeMode !== 'ambient'
        ? meta.sub
        : 'Ketuk untuk Cari Lagu Online, MP3 Lokal, & Fokus Offline';
    }
    const ic = global.HudIcons || {};
    if (miniPlayBtn) {
      miniPlayBtn.innerHTML = isBuffering
        ? (ic.loader || '...')
        : isPlaying
          ? (ic.pause || 'II')
          : (ic.play || '>');
      miniPlayBtn.setAttribute('aria-label', isPlaying ? 'Jeda Musik' : 'Putar Musik');
    }
    if (miniDisc) miniDisc.classList.toggle('spinning', isPlaying && !isBuffering);
    if (miniEq) miniEq.classList.toggle('active', isPlaying && !isBuffering);

    // Bottom Sheet
    const sheetTitle = document.getElementById('sheet-music-title');
    const sheetSub = document.getElementById('sheet-music-sub');
    const sheetTag = document.getElementById('sheet-music-tag');
    const sheetDisc = document.getElementById('sheet-music-disc');
    const sheetEq = document.getElementById('sheet-music-eq');
    const sheetPlayBtn = document.getElementById('btn-sheet-play');
    const volSlider = document.getElementById('music-vol-slider');
    const volLabel = document.getElementById('music-vol-label');

    if (sheetTitle) sheetTitle.textContent = meta.title;
    if (sheetSub) sheetSub.textContent = meta.sub;
    if (sheetTag) sheetTag.textContent = meta.tag;
    if (sheetDisc) sheetDisc.classList.toggle('spinning', isPlaying && !isBuffering);
    if (sheetEq) sheetEq.classList.toggle('active', isPlaying && !isBuffering);
    if (sheetPlayBtn) {
      sheetPlayBtn.innerHTML = isBuffering
        ? `${ic.loader || ''} Menyiapkan Audio...`
        : isPlaying
          ? `${ic.pause || ''} Jeda`
          : `${ic.play || ''} Putar Sekarang`;
    }

    syncArtworkVisuals(meta.artworkUrl);

    const pct = Math.round((prefs.volume !== undefined ? prefs.volume : 0.65) * 100);
    if (volSlider) volSlider.value = String(pct);
    if (volLabel) volLabel.textContent = `${pct}%`;

    // 3 Source Tabs ('online' | 'local' | 'ambient')
    const validTabs = ['online', 'local', 'ambient'];
    const tab = validTabs.includes(prefs.activeTab) ? prefs.activeTab : 'online';
    document.querySelectorAll('.js-music-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    validTabs.forEach((t) => {
      const pane = document.getElementById(`music-pane-${t}`);
      if (pane) pane.classList.toggle('hidden', t !== tab);
    });

    const activeAmbId = normalizeAmbientId(prefs.ambientPreset);
    document.querySelectorAll('.js-ambient-preset').forEach((card) => {
      card.classList.toggle('active', activeMode === 'ambient' && card.dataset.preset === activeAmbId);
    });

    updateQueueCountBadge();
    renderOnlineResults();
    renderOnlineQueue();
    renderLocalTrackList();
    updateSeekAndMiniSlider();
  }

  function ensureOnlineLoaded() {
    if (initialSearchDone) return;
    const prefs = global.HudStorage.getMusicPrefs();
    const q = prefs.lastOnlineQuery || 'Lo-Fi Beats Study';
    const inp = document.getElementById('online-search-input');
    if (inp && !inp.value) inp.value = q;
    searchOnlineSongs(q);
  }

  function openSheet(forceTab) {
    const validTabs = ['online', 'local', 'ambient'];
    const prefs = global.HudStorage.getMusicPrefs();
    let targetTab = forceTab || prefs.activeTab || 'online';
    if (!validTabs.includes(targetTab)) targetTab = 'online';

    global.HudStorage.saveMusicPrefs({ activeTab: targetTab });
    syncPlayerUI();
    syncSleepUI();
    const modal = document.getElementById('music-sheet-modal');
    if (modal) modal.classList.remove('hidden');
    if (targetTab === 'online') ensureOnlineLoaded();
  }

  function closeSheet() {
    const modal = document.getElementById('music-sheet-modal');
    if (modal) modal.classList.add('hidden');
  }

  function init() {
    const prefs = global.HudStorage.getMusicPrefs();
    if (Array.isArray(prefs.savedQueue) && prefs.savedQueue.length > 0) {
      onlineQueue = prefs.savedQueue;
    }

    const searchInput = document.getElementById('online-search-input');
    if (searchInput) {
      searchInput.value = prefs.lastOnlineQuery || 'Lo-Fi Beats Study';
    }

    ensureGlobalAudio();
    registerMediaSessionHandlers();

    // Dengarkan pesan waktu/ended dari YouTube IFrame Fallback Player
    window.addEventListener('message', (ev) => {
      if (!usingYtIframe || !ytIframeEl || ev.source !== ytIframeEl.contentWindow) return;
      try {
        const msg = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data;
        if (!msg || !msg.info) return;
        if (typeof msg.info.currentTime === 'number') ytCurTime = msg.info.currentTime;
        if (typeof msg.info.duration === 'number' && msg.info.duration > 0) ytDuration = msg.info.duration;
        if (msg.info.playerState === 0) {
          handleTrackEnded();
          return;
        }
        updateSeekAndMiniSlider();
      } catch (e) {}
    });

    // Mini-player tap -> open bottom sheet
    const miniBar = document.getElementById('music-mini-player');
    if (miniBar) {
      miniBar.addEventListener('click', (e) => {
        if (e.target.closest('.js-mini-ctrl')) return;
        openSheet();
      });
    }

    const miniPrev = document.getElementById('btn-mini-music-prev');
    const miniPlay = document.getElementById('btn-mini-music-play');
    const miniNext = document.getElementById('btn-mini-music-next');
    const miniSlider = document.getElementById('mini-music-slider');
    if (miniPrev) miniPrev.addEventListener('click', prevSourceOrTrack);
    if (miniPlay) miniPlay.addEventListener('click', togglePlay);
    if (miniNext) miniNext.addEventListener('click', nextSourceOrTrack);
    if (miniSlider) {
      miniSlider.addEventListener('input', () => seekToSeconds(miniSlider.value));
    }

    const closeBtn = document.getElementById('btn-close-music-sheet');
    const sheetModal = document.getElementById('music-sheet-modal');
    if (closeBtn) closeBtn.addEventListener('click', closeSheet);
    if (sheetModal) {
      sheetModal.addEventListener('click', (e) => {
        if (e.target === sheetModal) closeSheet();
      });
    }

    const btnPlay = document.getElementById('btn-sheet-play');
    const btnPrev = document.getElementById('btn-sheet-prev');
    const btnNext = document.getElementById('btn-sheet-next');
    if (btnPlay) btnPlay.addEventListener('click', togglePlay);
    if (btnPrev) btnPrev.addEventListener('click', prevSourceOrTrack);
    if (btnNext) btnNext.addEventListener('click', nextSourceOrTrack);

    // 3 Tabs
    document.querySelectorAll('.js-music-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.tab;
        global.HudStorage.saveMusicPrefs({ activeTab: chosen });
        syncPlayerUI();
        if (chosen === 'online') ensureOnlineLoaded();
      });
    });

    // Online Search Form & Chips & Subtabs
    const onlineForm = document.getElementById('online-search-form');
    if (onlineForm && searchInput) {
      onlineForm.addEventListener('submit', (e) => {
        e.preventDefault();
        document.querySelectorAll('.js-online-chip').forEach((c) => c.classList.remove('active-gold'));
        searchOnlineSongs(searchInput.value);
      });
    }

    document.querySelectorAll('.js-online-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.js-online-chip').forEach((c) => c.classList.remove('active-gold'));
        chip.classList.add('active-gold');
        const q = chip.dataset.q || 'Lo-Fi Beats Study';
        if (searchInput) searchInput.value = q;
        searchOnlineSongs(q);
      });
    });

    const btnSubRes = document.getElementById('btn-subtab-results');
    const btnSubQue = document.getElementById('btn-subtab-queue');
    if (btnSubRes) btnSubRes.addEventListener('click', () => switchOnlineSubTab('results'));
    if (btnSubQue) btnSubQue.addEventListener('click', () => switchOnlineSubTab('queue'));

    const resListEl = document.getElementById('online-results-list');
    if (resListEl) {
      resListEl.addEventListener('click', (e) => {
        const addBtn = e.target.closest('.js-add-queue');
        if (addBtn) {
          addTrackToQueue(searchResults[Number(addBtn.dataset.idx) || 0]);
          return;
        }
        const playCard = e.target.closest('.js-play-search');
        if (playCard) {
          handleSearchCardPlay(Number(playCard.dataset.idx) || 0);
        }
      });
    }

    const queListEl = document.getElementById('online-queue-list');
    if (queListEl) {
      queListEl.addEventListener('click', (e) => {
        const remBtn = e.target.closest('.js-remove-queue');
        if (remBtn) {
          removeTrackFromQueue(Number(remBtn.dataset.idx) || 0);
          return;
        }
        const playCard = e.target.closest('.js-play-queue');
        if (playCard) {
          playOnlineQueueAt(Number(playCard.dataset.idx) || 0);
        }
      });
    }

    const btnClearQueue = document.getElementById('btn-clear-queue');
    if (btnClearQueue) {
      btnClearQueue.addEventListener('click', () => {
        onlineQueue = [];
        queueIdx = 0;
        persistSavedQueue();
        if (activeMode === 'online') pauseAll();
        else syncPlayerUI();
        global.showHudToast('Antrean playlist dibersihkan.');
      });
    }

    // MP3 Lokal
    const fileInput = document.getElementById('music-file-input');
    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        handleLocalFilesSelected(e.target.files);
        e.target.value = '';
      });
    }

    const localList = document.getElementById('music-local-list');
    if (localList) {
      localList.addEventListener('click', (e) => {
        const row = e.target.closest('.music-track-row');
        if (row) playLocalTrack(Number(row.dataset.idx) || 0);
      });
    }

    // Suara Fokus Offline
    document.querySelectorAll('.js-ambient-preset').forEach((btn) => {
      btn.addEventListener('click', () => startAmbientPreset(btn.dataset.preset));
    });

    // Seek, Volume & Sleep
    const seekSlider = document.getElementById('music-seek-slider');
    if (seekSlider) {
      seekSlider.addEventListener('input', () => seekToSeconds(seekSlider.value));
    }

    const volSlider = document.getElementById('music-vol-slider');
    if (volSlider) {
      volSlider.addEventListener('input', () => {
        const v = Math.min(100, Math.max(0, Number(volSlider.value) || 0)) / 100;
        global.HudStorage.saveMusicPrefs({ volume: v });
        applyCurrentVolume();
        const volLabel = document.getElementById('music-vol-label');
        if (volLabel) volLabel.textContent = `${Math.round(v * 100)}%`;
      });
    }

    document.querySelectorAll('.js-music-sleep').forEach((btn) => {
      btn.addEventListener('click', () => setSleepTimer(Number(btn.dataset.mins) || 0));
    });

    // Auto-duck saat suara GOSpeak AI Mentor berbicara
    document.addEventListener('gospeak:state', (e) => {
      isVoiceDucked = Boolean(e.detail && e.detail.speaking);
      applyCurrentVolume();
    });

    syncPlayerUI();
    syncSleepUI();
  }

  global.HudMusicPlayer = {
    init,
    openSheet,
    closeSheet,
    togglePlay,
    pauseAll,
    syncPlayerUI
  };
})(window);
