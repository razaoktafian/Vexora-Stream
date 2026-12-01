/**
 * Vexora Stream — Controller Jendela Chat Melayang 1-Monitor (Ala TikTok LIVE Studio)
 * - Mendukung Mode Terkunci (Tembus Klik / Click-Through saat bermain game)
 * - Smart Unlock Zone di pojok kanan atas + kontrol real-time dari Studio & System Tray
 * - Menggabungkan TikTok + YouTube + Twitch + Saweria/Sociabuzz/Trakteer/BagiBagi/Tako
 */

(function () {
  'use strict';

  const BACKEND_URL =
    window.location.port === '3333' || window.location.origin.includes(':3333')
      ? ''
      : 'http://localhost:3333';

  const USER_COLORS = [
    '#60a5fa', '#f472b6', '#34d399', '#fbbf24', '#a78bfa',
    '#22d3ee', '#fb7185', '#a3e635', '#fb923c', '#38bdf8'
  ];

  const PLAT_BADGES = {
    tiktok: { label: 'TT', cls: 'plat-tiktok' },
    youtube: { label: 'YT', cls: 'plat-youtube' },
    twitch: { label: 'TW', cls: 'plat-twitch' },
    saweria: { label: 'SAWERIA', cls: 'plat-donation' },
    sociabuzz: { label: 'SOCIABUZZ', cls: 'plat-donation' },
    trakteer: { label: 'TRAKTEER', cls: 'plat-donation' },
    bagibagi: { label: 'BAGIBAGI', cls: 'plat-donation' },
    tako: { label: 'TAKO', cls: 'plat-donation' },
    karyakarsa: { label: 'KARYAKARSA', cls: 'plat-donation' },
    donation: { label: 'DONASI', cls: 'plat-donation' },
    host: { label: 'HOST', cls: 'plat-host' }
  };

  const state = {
    locked: false,
    activeFilter: 'all',
    events: [],
    stats: {
      tiktokConnected: false,
      youtubeConnected: false,
      twitchConnected: false,
      tiktokViewers: 0,
      youtubeViewers: 0,
      twitchViewers: 0,
      totalLikes: 0
    },
    coinCurrent: 0,
    activePlatforms: { tiktok: true, youtube: true, twitch: true },
    hudCfg: {
      bgOpacity: 55,
      fontSize: 13,
      showStats: true,
      showGiftStrip: true,
      showJoin: false,
      autoFadeSec: 0,
      platforms: { tiktok: true, youtube: true, twitch: true, donation: true }
    }
  };

  // DOM Elements
  const floatDragBar = document.getElementById('floatDragBar');
  const floatLivePill = document.getElementById('floatLivePill');
  const floatLiveLabel = document.getElementById('floatLiveLabel');
  const floatViewerWrap = document.getElementById('floatViewerWrap');
  const floatViewers = document.getElementById('floatViewers');
  const floatLikes = document.getElementById('floatLikes');
  const floatCoins = document.getElementById('floatCoins');

  const btnFloatSettings = document.getElementById('btnFloatSettings');
  const btnCloseFloating = document.getElementById('btnCloseFloating');
  const btnLockToggle = document.getElementById('btnLockToggle');
  const lockIcon = document.getElementById('lockIcon');
  const lockText = document.getElementById('lockText');

  const floatSettingsDrawer = document.getElementById('floatSettingsDrawer');
  const rngBgOpacity = document.getElementById('rngBgOpacity');
  const lblBgOpacity = document.getElementById('lblBgOpacity');
  const rngFontSize = document.getElementById('rngFontSize');
  const lblFontSize = document.getElementById('lblFontSize');
  const selAutoFade = document.getElementById('selAutoFade');
  const chkShowStats = document.getElementById('chkShowStats');
  const chkShowJoin = document.getElementById('chkShowJoin');
  const platPills = Array.from(document.querySelectorAll('.fs-plat-pill'));

  const tabButtons = Array.from(document.querySelectorAll('.float-tab'));
  const btnFloatClear = document.getElementById('btnFloatClear');
  const floatGiftStrip = document.getElementById('floatGiftStrip');
  const floatChatList = document.getElementById('floatChatList');
  const floatEmptyState = document.getElementById('floatEmptyState');
  const floatReplyForm = document.getElementById('floatReplyForm');
  const floatReplyInput = document.getElementById('floatReplyInput');

  let giftStripTimer = null;
  let saveConfigTimer = null;

  // Dipanggil dari Native Rust / Electron saat kursor masuk ke zona pojok kanan atas pada mode terkunci
  window.__setUnlockHover = function (hovering) {
    document.body.classList.toggle('is-unlock-hover', Boolean(hovering));
    if (state.locked && lockText && lockIcon) {
      lockIcon.textContent = hovering ? '🔓' : '🔒';
      lockText.textContent = hovering ? 'Buka' : 'Terkunci';
    }
  };

  function invokeTauriIfAvailable(cmd, args = {}) {
    try {
      if (window.__TAURI_INTERNALS__ && typeof window.__TAURI_INTERNALS__.invoke === 'function') {
        return window.__TAURI_INTERNALS__.invoke(cmd, args);
      }
    } catch (_) {}
    return null;
  }

  // Drag jendela mulus di Tauri Native Rust
  if (floatDragBar) {
    floatDragBar.addEventListener('mousedown', (e) => {
      if (state.locked) return;
      if (e.button !== 0) return;
      if (e.target.closest('button, input, select, .float-actions')) return;
      invokeTauriIfAvailable('floating_hud_start_drag');
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getUserColor(name) {
    const s = String(name || 'User');
    let h = 0;
    for (let i = 0; i < s.length; i++) {
      h = ((h << 5) - h) + s.charCodeAt(i);
      h |= 0;
    }
    return USER_COLORS[Math.abs(h) % USER_COLORS.length];
  }

  function normalizePlatKey(rawPlat) {
    const p = String(rawPlat || '').toLowerCase();
    if (!p || p === 'host') return 'host';
    if (['saweria', 'sociabuzz', 'trakteer', 'bagibagi', 'tako', 'karyakarsa', 'donation'].includes(p)) {
      return 'donation';
    }
    return p;
  }

  function formatCompact(n) {
    const num = Number(n) || 0;
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toLocaleString('id-ID');
  }

  function applyVisualSettings() {
    const alpha = Math.max(0, Math.min(0.95, (Number(state.hudCfg.bgOpacity) ?? 55) / 100));
    const fSize = Math.max(11, Math.min(18, Number(state.hudCfg.fontSize) || 13));
    document.documentElement.style.setProperty('--float-bg-alpha', String(alpha));
    document.documentElement.style.setProperty('--float-font-size', `${fSize}px`);

    document.body.classList.toggle('is-locked', Boolean(state.locked));
    document.body.classList.toggle('hide-stats', state.hudCfg.showStats === false);

    if (lockIcon && lockText) {
      lockIcon.textContent = state.locked ? '🔒' : '🔓';
      lockText.textContent = state.locked ? 'Terkunci' : 'Kunci';
    }

    if (rngBgOpacity) rngBgOpacity.value = String(state.hudCfg.bgOpacity ?? 55);
    if (lblBgOpacity) lblBgOpacity.textContent = `${state.hudCfg.bgOpacity ?? 55}%`;
    if (rngFontSize) rngFontSize.value = String(fSize);
    if (lblFontSize) lblFontSize.textContent = `${fSize}px`;
    if (selAutoFade) selAutoFade.value = String(state.hudCfg.autoFadeSec ?? 0);
    if (chkShowStats) chkShowStats.checked = state.hudCfg.showStats !== false;
    if (chkShowJoin) chkShowJoin.checked = Boolean(state.hudCfg.showJoin);

    platPills.forEach((btn) => {
      const k = btn.dataset.plat;
      const on = state.hudCfg.platforms?.[k] !== false;
      btn.classList.toggle('is-on', on);
    });
  }

  function renderMetrics() {
    const isLive = Boolean(
      state.stats.tiktokConnected || state.stats.youtubeConnected || state.stats.twitchConnected
    );
    if (floatLivePill) floatLivePill.classList.toggle('is-live', isLive);
    if (floatLiveLabel) floatLiveLabel.textContent = isLive ? 'LIVE' : 'STANDBY';

    const showTk = state.activePlatforms?.tiktok !== false && state.hudCfg.platforms?.tiktok !== false;
    const showYt = state.activePlatforms?.youtube !== false && state.hudCfg.platforms?.youtube !== false;
    const showTw = state.activePlatforms?.twitch !== false && state.hudCfg.platforms?.twitch !== false;

    const tkV = showTk ? Number(state.stats.tiktokViewers || 0) : 0;
    const ytV = showYt ? Number(state.stats.youtubeViewers || 0) : 0;
    const twV = showTw ? Number(state.stats.twitchViewers || 0) : 0;
    const totalV = tkV + ytV + twV;

    if (floatViewers) floatViewers.textContent = formatCompact(totalV);
    if (floatViewerWrap) {
      floatViewerWrap.title = `TikTok: ${tkV} | YouTube: ${ytV} | Twitch: ${twV}`;
    }
    if (floatLikes) floatLikes.textContent = formatCompact(state.stats.totalLikes || 0);
    if (floatCoins) floatCoins.textContent = formatCompact(state.coinCurrent || 0);
  }

  function shouldShowEvent(ev) {
    if (!ev || ev.type === 'like') return false;
    if (ev.type === 'member' && !state.hudCfg.showJoin) return false;

    const pKey = normalizePlatKey(ev.platform);
    if (pKey !== 'host') {
      if (['tiktok', 'youtube', 'twitch'].includes(pKey) && state.activePlatforms?.[pKey] === false) {
        return false;
      }
      if (state.hudCfg.platforms?.[pKey] === false) {
        return false;
      }
    }

    if (state.activeFilter === 'chat') return ev.type === 'chat' || ev.type === 'host';
    if (state.activeFilter === 'gift') return ev.type === 'gift' || ev.type === 'superchat' || ev.type === 'donation';
    if (state.activeFilter === 'follow') return ev.type === 'follow' || ev.type === 'subscribe' || ev.type === 'share';
    return true;
  }

  function showStickyGiftHighlight(ev) {
    if (!floatGiftStrip || state.hudCfg.showGiftStrip === false) return;
    const name = ev.user?.nickname || ev.user?.username || 'Sultan';
    let summary = '';
    if (ev.type === 'gift') {
      const g = ev.content?.gift || {};
      summary = `👑 ${name} mengirim ${g.count || 1}x ${g.name || 'Gift'} (${Number(g.diamonds || 1).toLocaleString('id-ID')} 🪙)`;
    } else {
      const sc = ev.content?.superchat || {};
      const prov = sc.providerLabel || ev.providerLabel || ev.platform || 'Donasi';
      summary = `💰 ${name} sawer ${sc.amount || 'Donasi'} (${prov.toUpperCase()})`;
    }
    floatGiftStrip.textContent = summary;
    floatGiftStrip.style.display = 'block';
    clearTimeout(giftStripTimer);
    giftStripTimer = setTimeout(() => {
      if (floatGiftStrip) floatGiftStrip.style.display = 'none';
    }, 9000);
  }

  function createMessageElement(ev) {
    const row = document.createElement('div');
    const isGift = ev.type === 'gift' || ev.type === 'superchat' || ev.type === 'donation';
    const isSub = ev.type === 'subscribe';
    const isFollow = ev.type === 'follow';
    const isShare = ev.type === 'share';

    row.className = [
      'fc-item',
      isGift ? 'is-gift' : '',
      isSub ? 'is-subscribe' : '',
      isFollow ? 'is-follow' : '',
      isShare ? 'is-share' : ''
    ].filter(Boolean).join(' ');

    const badgeInfo = PLAT_BADGES[String(ev.platform || '').toLowerCase()] || PLAT_BADGES.tiktok;
    const displayName = ev.user?.nickname || ev.user?.username || 'Penonton';
    const nameColor = getUserColor(displayName);

    let msgHtml = '';
    if (ev.type === 'gift') {
      const g = ev.content?.gift || {};
      msgHtml = `🎁 mengirim ${g.count || 1}x ${escapeHtml(g.name || 'Gift')} (${Number(g.diamonds || 1).toLocaleString('id-ID')} 🪙)`;
    } else if (ev.type === 'superchat' || ev.type === 'donation') {
      const sc = ev.content?.superchat || {};
      const note = ev.content?.text ? ` — "${escapeHtml(ev.content.text)}"` : '';
      msgHtml = `💰 ${escapeHtml(sc.amount || 'Donasi')}${note}`;
    } else if (isSub) {
      msgHtml = `🌟 SUBSCRIBER / MEMBER BARU! ${escapeHtml(ev.content?.text || '')}`;
    } else if (isFollow) {
      msgHtml = `➕ mulai mengikuti Live! ✨`;
    } else if (isShare) {
      msgHtml = `🔄 membantu share siaran Live! 🙌`;
    } else if (ev.type === 'member') {
      msgHtml = `<span style="opacity:0.82;">👋 bergabung ke Live</span>`;
    } else {
      msgHtml = escapeHtml(ev.content?.text || '');
    }

    row.innerHTML = `
      <span class="fc-badge ${badgeInfo.cls}">${escapeHtml(badgeInfo.label)}</span>
      <span class="fc-user" style="color:${nameColor};">${escapeHtml(displayName)}:</span>
      <span class="fc-msg">${msgHtml}</span>
    `;

    const fadeSec = Number(state.hudCfg.autoFadeSec) || 0;
    if (fadeSec > 0) {
      setTimeout(() => {
        row.classList.add('is-fading-out');
        setTimeout(() => {
          if (row.parentNode) row.parentNode.removeChild(row);
        }, 420);
      }, fadeSec * 1000);
    }

    return row;
  }

  function renderFullList() {
    if (!floatChatList) return;
    floatChatList.innerHTML = '';
    const visible = state.events.filter(shouldShowEvent);
    if (visible.length === 0) {
      if (floatEmptyState) floatChatList.appendChild(floatEmptyState);
      return;
    }
    visible.slice(-70).forEach((ev) => {
      floatChatList.appendChild(createMessageElement(ev));
    });
    floatChatList.scrollTop = floatChatList.scrollHeight;
  }

  function appendSingleEvent(ev) {
    if (!floatChatList || !shouldShowEvent(ev)) return;
    if (floatEmptyState && floatEmptyState.parentNode === floatChatList) {
      floatChatList.removeChild(floatEmptyState);
    }
    const el = createMessageElement(ev);
    floatChatList.appendChild(el);
    while (floatChatList.children.length > 75) {
      floatChatList.removeChild(floatChatList.firstElementChild);
    }
    floatChatList.scrollTop = floatChatList.scrollHeight;
  }

  async function sendHudAction(payload) {
    try {
      const res = await fetch(`${BACKEND_URL}/api/floating-hud/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.ok && data.runtime) {
        state.locked = Boolean(data.runtime.locked);
        if (data.config) state.hudCfg = { ...state.hudCfg, ...data.config };
        applyVisualSettings();
      }
    } catch (_) {}
  }

  function scheduleSaveHudConfig(patch) {
    state.hudCfg = {
      ...state.hudCfg,
      ...patch,
      platforms: {
        ...state.hudCfg.platforms,
        ...(patch.platforms || {})
      }
    };
    applyVisualSettings();
    renderMetrics();
    renderFullList();

    clearTimeout(saveConfigTimer);
    saveConfigTimer = setTimeout(() => {
      sendHudAction({ configPatch: state.hudCfg, source: 'native_sync' });
    }, 220);
  }

  // UI Event Listeners
  if (btnLockToggle) {
    btnLockToggle.addEventListener('click', () => {
      const nextLocked = !state.locked;
      state.locked = nextLocked;
      if (nextLocked && floatSettingsDrawer) {
        floatSettingsDrawer.style.display = 'none';
      }
      applyVisualSettings();
      invokeTauriIfAvailable('floating_hud_set_locked', { locked: nextLocked });
      sendHudAction({ action: nextLocked ? 'lock' : 'unlock' });
    });
  }

  if (btnCloseFloating) {
    btnCloseFloating.addEventListener('click', () => {
      invokeTauriIfAvailable('floating_hud_close');
      sendHudAction({ action: 'close' });
    });
  }

  if (btnFloatSettings) {
    btnFloatSettings.addEventListener('click', () => {
      if (!floatSettingsDrawer) return;
      const isHidden = floatSettingsDrawer.style.display === 'none';
      floatSettingsDrawer.style.display = isHidden ? 'flex' : 'none';
    });
  }

  if (rngBgOpacity) {
    rngBgOpacity.addEventListener('input', (e) => {
      scheduleSaveHudConfig({ bgOpacity: Number(e.target.value) });
    });
  }

  if (rngFontSize) {
    rngFontSize.addEventListener('input', (e) => {
      scheduleSaveHudConfig({ fontSize: Number(e.target.value) });
    });
  }

  if (selAutoFade) {
    selAutoFade.addEventListener('change', (e) => {
      scheduleSaveHudConfig({ autoFadeSec: Number(e.target.value) || 0 });
    });
  }

  if (chkShowStats) {
    chkShowStats.addEventListener('change', (e) => {
      scheduleSaveHudConfig({ showStats: e.target.checked });
    });
  }

  if (chkShowJoin) {
    chkShowJoin.addEventListener('change', (e) => {
      scheduleSaveHudConfig({ showJoin: e.target.checked });
    });
  }

  platPills.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.plat;
      const nextOn = state.hudCfg.platforms?.[key] === false;
      scheduleSaveHudConfig({
        platforms: {
          ...state.hudCfg.platforms,
          [key]: nextOn
        }
      });
    });
  });

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeFilter = btn.dataset.filter || 'all';
      tabButtons.forEach((b) => b.classList.toggle('active', b === btn));
      renderFullList();
    });
  });

  if (btnFloatClear) {
    btnFloatClear.addEventListener('click', () => {
      state.events = [];
      renderFullList();
    });
  }

  if (floatReplyForm) {
    floatReplyForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = (floatReplyInput?.value || '').trim();
      if (!text) return;
      floatReplyInput.value = '';
      try {
        await fetch(`${BACKEND_URL}/api/chat/send`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, nickname: 'Streamer (Host)' })
        });
      } catch (_) {}
    });
  }

  // Hydrate Initial Data & Connect Socket.IO
  async function hydrateInitial() {
    try {
      const res = await fetch(`${BACKEND_URL}/api/status`);
      const data = await res.json();
      if (!data.ok) return;
      if (data.stats) state.stats = { ...state.stats, ...data.stats };
      if (data.config?.activePlatforms) state.activePlatforms = data.config.activePlatforms;
      if (data.config?.goals?.giftGoal) state.coinCurrent = Number(data.config.goals.giftGoal.current) || 0;
      if (data.config?.floatingHud) state.hudCfg = { ...state.hudCfg, ...data.config.floatingHud };
      if (data.floatingHudRuntime) state.locked = Boolean(data.floatingHudRuntime.locked);
      if (Array.isArray(data.history)) state.events = data.history.filter((ev) => ev.type !== 'like');
      applyVisualSettings();
      renderMetrics();
      renderFullList();
    } catch (_) {}
  }

  const socket = typeof io !== 'undefined'
    ? io(BACKEND_URL || undefined, { reconnection: true, transports: ['websocket', 'polling'] })
    : { on: () => {} };

  socket.on('connect', hydrateInitial);

  socket.on('stats_update', (newStats) => {
    if (!newStats) return;
    state.stats = { ...state.stats, ...newStats };
    renderMetrics();
  });

  socket.on('goals_update', (goals) => {
    if (goals?.giftGoal) {
      state.coinCurrent = Number(goals.giftGoal.current) || 0;
      renderMetrics();
    }
  });

  socket.on('config_update', (cfg) => {
    if (!cfg) return;
    if (cfg.activePlatforms) state.activePlatforms = cfg.activePlatforms;
    if (cfg.floatingHud) state.hudCfg = { ...state.hudCfg, ...cfg.floatingHud };
    applyVisualSettings();
    renderMetrics();
    renderFullList();
  });

  socket.on('floating_hud_state', (payload) => {
    if (!payload) return;
    if (payload.runtime) state.locked = Boolean(payload.runtime.locked);
    if (payload.config) state.hudCfg = { ...state.hudCfg, ...payload.config };
    applyVisualSettings();
    renderMetrics();
    renderFullList();
  });

  socket.on('history_batch', (history) => {
    if (Array.isArray(history)) {
      state.events = history.filter((ev) => ev.type !== 'like');
      renderFullList();
    }
  });

  socket.on('stream_event', (ev) => {
    if (!ev || ev.type === 'like') return;
    state.events.push(ev);
    if (state.events.length > 100) state.events.shift();

    if (ev.type === 'gift' || ev.type === 'superchat' || ev.type === 'donation') {
      showStickyGiftHighlight(ev);
    }
    appendSingleEvent(ev);
  });

  applyVisualSettings();
  hydrateInitial();
})();
