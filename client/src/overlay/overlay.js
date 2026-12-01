/**
 * Vexora Stream - OBS Overlay Engine (Modular Suite v1.1.0)
 * - Full Customizer Chat Box + 3 Preset Streamer Besar (Polos Transparan, Polos Putih, Soft Pill)
 * - Pembeda Warna Event (Hijau Zamrud Share, Ungu Elektrik Follow, Biru Langit Join, Emas Megah Gift/Donasi)
 * - Antrean Ketat (alertQueue) untuk Follower + Gift/Donasi + Dukungan Media .gif/.webm/.mp4
 * - Pemisahan Target Audio (100% Hening di OBS saat target = 'streamer_only') + 8 Synth Presets & Custom Sound
 * - Eco GPU Mode (?eco=1 atau config.ecoMode)
 */

(function () {
  'use strict';

  const socket = io({
    reconnection: true,
    transports: ['websocket', 'polling']
  });

  // DOM Elements
  const overlayViewport = document.getElementById('overlayViewport');
  const chatHudStack = document.getElementById('chatHudStack');

  const viewerHudContainer = document.getElementById('viewerHudContainer');
  const viewerSepTk = document.getElementById('viewerSepTk');
  const viewerSegTk = document.getElementById('viewerSegTk');
  const viewerSepVisits = document.getElementById('viewerSepVisits');
  const viewerSegVisits = document.getElementById('viewerSegVisits');
  const viewerSepYt = document.getElementById('viewerSepYt');
  const viewerSegYt = document.getElementById('viewerSegYt');
  const viewerSepTw = document.getElementById('viewerSepTw');
  const viewerSegTw = document.getElementById('viewerSegTw');
  const hudTkViewers = document.getElementById('hudTkViewers');
  const hudTkTotalVisits = document.getElementById('hudTkTotalVisits');
  const hudYtViewers = document.getElementById('hudYtViewers');
  const hudTwViewers = document.getElementById('hudTwViewers');

  const leaderboardOverlayContainer = document.getElementById('leaderboardOverlayContainer');
  const giftLeaderboardCard = document.getElementById('giftLeaderboardCard');
  const giftLbHeaderTitle = document.getElementById('giftLbHeaderTitle');
  const leaderboardHudList = document.getElementById('leaderboardHudList');
  const donationLeaderboardCard = document.getElementById('donationLeaderboardCard');
  const donationLbHeaderTitle = document.getElementById('donationLbHeaderTitle');
  const donationLeaderboardHudList = document.getElementById('donationLeaderboardHudList');
  const likeLeaderboardCard = document.getElementById('likeLeaderboardCard');
  const likeLbHeaderTitle = document.getElementById('likeLbHeaderTitle');
  const likeLeaderboardHudList = document.getElementById('likeLeaderboardHudList');

  const spotlightContainer = document.getElementById('spotlightContainer');
  const spotlightAvatar = document.getElementById('spotlightAvatar');
  const spotlightName = document.getElementById('spotlightName');
  const spotlightText = document.getElementById('spotlightText');
  const spotlightPlatBadge = document.getElementById('spotlightPlatBadge');

  const alertContainer = document.getElementById('alertContainer');
  const alertCard = document.getElementById('alertCard');
  const alertBadgeTop = document.getElementById('alertBadgeTop');
  const alertIcon = document.getElementById('alertIcon');
  const alertTitle = document.getElementById('alertTitle');
  const alertUser = document.getElementById('alertUser');
  const alertAmount = document.getElementById('alertAmount');
  const reactionVideoBox = document.getElementById('reactionVideoBox');
  const reactionImg = document.getElementById('reactionImg');
  const reactionVideo = document.getElementById('reactionVideo');

  const followSubContainer = document.getElementById('followSubContainer');
  const followSubCard = document.getElementById('followSubCard');
  const subMediaBox = document.getElementById('subMediaBox');
  const subMediaImg = document.getElementById('subMediaImg');
  const subMediaVideo = document.getElementById('subMediaVideo');
  const subPlatEmblem = document.getElementById('subPlatEmblem');
  const subAlertTag = document.getElementById('subAlertTag');
  const subAlertUser = document.getElementById('subAlertUser');
  const subAlertMsg = document.getElementById('subAlertMsg');
  const subAlertStamp = document.getElementById('subAlertStamp');

  const likesFloatContainer = document.getElementById('likesFloatContainer');

  const overlayGoalsContainer = document.getElementById('overlayGoalsContainer');
  const giftGoalNumbers = document.getElementById('giftGoalNumbers');
  const giftGoalFill = document.getElementById('giftGoalFill');
  const donationGoalNumbers = document.getElementById('donationGoalNumbers');
  const donationGoalFill = document.getElementById('donationGoalFill');
  const likeGoalNumbers = document.getElementById('likeGoalNumbers');
  const likeGoalFill = document.getElementById('likeGoalFill');

  const commandBanner = document.getElementById('commandBanner');
  const cmdBannerHeader = document.getElementById('cmdBannerHeader');
  const cmdBannerText = document.getElementById('cmdBannerText');
  let cmdBannerTimer = null;

  const urlParams = new URLSearchParams(window.location.search);
  const pathMatch = window.location.pathname.match(/\/overlay\/([a-z0-9-_]+)/i);
  const pathWidget = pathMatch ? pathMatch[1].toLowerCase() : null;
  let activeWidget = (urlParams.get('widget') || pathWidget || 'all').toLowerCase();
  if (activeWidget === 'all-in-one') activeWidget = 'all';

  const urlEco = urlParams.get('eco') === '1' || urlParams.get('eco') === 'true';

  const VALID_THEMES = [
    'popup-card', 'dynamic-island', 'comic-manga', 'cyber-terminal', 'frosted-glass',
    'polos-transparan', 'polos-putih', 'soft-pill', 'clean-stream', 'clean-mono', 'clean-pill', 'custom-chat',
    'clean-text', 'minimal-pill', 'clean-glass', 'custom-alert',
    'sultan-crown', 'mecha-drop', 'hologram-prism', 'arcade-jackpot', 'inferno-dragon',
    'achievement-pill', 'vip-ticket', 'esports-slash', 'sakura-petal', 'cosmic-starlight',
    'heart-fountain', 'neon-sparks', 'gold-coins', 'pixel-emojis',
    'viewer-visits', 'broadcast-pro', 'liquid-aurora', 'prestige-carbon', 'stealth-matte',
    'cyber-purple', 'arcade-8bit', 'royal-gold'
  ];

  const VALID_ANIMS = [
    'popup-bounce', '3d-flip', 'vortex-spin', 'meteor-slam', 'speed-whip', 'hologram-glitch',
    'spring-island', 'elastic-bounce', 'cyber-slide', 'neon-glitch', 'floating-glass'
  ];

  const WIDGET_ID_MAP = {
    chat: 'chat_box',
    pin: 'spotlight_pin',
    gifts: 'gift_alert',
    alerts: 'gift_alert',
    follow: 'follow_alert',
    likes: 'like_float',
    goals: 'goal_bar',
    viewers: 'viewer_hud',
    leaderboard: 'gift_rank',
    'donations-rank': 'donation_rank',
    'likes-rank': 'like_rank'
  };

  const DONATION_PLATFORMS = {
    saweria: 'SAWERIA',
    sociabuzz: 'SOCIABUZZ',
    trakteer: 'TRAKTEER',
    bagibagi: 'BAGIBAGI',
    tako: 'TAKO',
    karyakarsa: 'KARYAKARSA'
  };

  const UNIQUE_NAME_PALETTE = [
    '#38bdf8', '#f472b6', '#4ade80', '#facc15', '#c084fc', '#fb923c', '#2dd4bf', '#fb7185', '#a3e635'
  ];

  let activeTheme = (urlParams.get('theme') || '').toLowerCase();
  let activeAnim = (urlParams.get('anim') || '').toLowerCase();
  let activeScale = Number(urlParams.get('scale')) || 100;
  let ecoModeActive = urlEco;

  let currentSoundAlerts = {
    strictQueue: true,
    followerMediaUrl: '',
    defaultGiftMediaUrl: '',
    events: {
      join:   { enabled: true,  preset: 'soft_pop',      customUrl: '', volume: 60, cooldownSec: 4, target: 'streamer_only' },
      share:  { enabled: true,  preset: 'emerald_bell',  customUrl: '', volume: 75, cooldownSec: 3, target: 'streamer_only' },
      chat:   { enabled: false, preset: 'cyber_blip',    customUrl: '', volume: 50, cooldownSec: 2, target: 'streamer_only' },
      follow: { enabled: true,  preset: 'level_up',      customUrl: '', volume: 85, cooldownSec: 2, target: 'both' },
      gift:   { enabled: true,  preset: 'royal_fanfare', customUrl: '', volume: 90, cooldownSec: 0, target: 'both' }
    }
  };

  let lastWidgetConfigs = null;
  let lastLeaderboardData = { topGifters: [], topDonors: [], topLikers: [] };
  let transientTopLimitOverride = null;

  let serverAlertMedia = {
    follow: {
      enabled: true,
      showMedia: true,
      mediaUrl: '',
      title: '✨ FOLLOWER BARU BERGABUNG!',
      messageTemplate: 'Selamat datang {user}! Terima kasih sudah follow!',
      durationSec: 4.5,
      platforms: { tiktok: true, youtube: true, twitch: true }
    },
    subscribe: {
      enabled: true,
      showMedia: true,
      mediaUrl: '',
      title: '🌟 SUBSCRIBER / MEMBER BARU!',
      messageTemplate: 'Terima kasih {user} telah berlangganan di {platform}!',
      durationSec: 5.5,
      platforms: { tiktok: true, youtube: true, twitch: true }
    },
    defaultGift: {
      enabled: true,
      showMedia: true,
      mediaUrl: '',
      title: '👑 SULTAN GIFT & DONASI!',
      messageTemplate: '{user} memberikan {amount}!',
      durationSec: 5.5,
      platforms: { tiktok: true, youtube: true, twitch: true, donation: true }
    }
  };

  let giftAlertCustomCfg = {
    enabled: false,
    preset: 'sultan-crown',
    layout: 'inline',
    showMedia: true,
    showIcon: true,
    showHeaderTag: false,
    showMessage: true,
    bgEnabled: true,
    bgColor: '#0c101a',
    bgOpacity: 65,
    glassBlur: true,
    borderEnabled: true,
    borderColor: '#fbbf24',
    borderOpacity: 40,
    borderWidth: 1,
    borderRadius: 18,
    glowEnabled: false,
    fontFamily: 'jakarta',
    nameSize: 16,
    detailSize: 13,
    fontWeight: 700,
    textShadow: 'outline',
    nameColor: '#ffffff',
    accentColor: '#fde047',
    textColor: '#f8fafc',
    durationSec: 5
  };

  let followAlertCustomCfg = {
    enabled: false,
    preset: 'achievement-pill',
    layout: 'inline',
    showMedia: true,
    showIcon: true,
    showHeaderTag: false,
    showMessage: true,
    showStamp: false,
    bgEnabled: true,
    bgColor: '#0c101a',
    bgOpacity: 60,
    glassBlur: true,
    borderEnabled: true,
    borderColor: '#38bdf8',
    borderOpacity: 35,
    borderWidth: 1,
    borderRadius: 999,
    glowEnabled: false,
    fontFamily: 'jakarta',
    nameSize: 15,
    detailSize: 12,
    fontWeight: 700,
    textShadow: 'outline',
    nameColor: '#ffffff',
    accentColor: '#38bdf8',
    textColor: '#e2e8f0',
    durationSec: 4.5
  };

  let serverActivePlatforms = { tiktok: true, youtube: true, twitch: true };
  let serverFollowSubSources = {
    tiktokFollow: true,
    tiktokSub: true,
    youtubeMembership: true,
    twitchSub: true
  };
  let serverChatPlatforms = { tiktok: true, youtube: true, twitch: true };

  function normalizePlatKey(rawPlat) {
    const p = String(rawPlat || '').toLowerCase();
    if (!p || p === 'host') return 'host';
    if (['saweria', 'sociabuzz', 'trakteer', 'bagibagi', 'tako', 'karyakarsa', 'donation'].includes(p)) {
      return 'donation';
    }
    return p;
  }

  function getEffectivePlatformsForWidget(widgetId) {
    const wCfgPlats = widgetId && lastWidgetConfigs?.[widgetId]?.platforms ? lastWidgetConfigs[widgetId].platforms : null;
    const chatPlats = widgetId === 'chat_box' ? serverChatPlatforms : null;
    return {
      tiktok:
        serverActivePlatforms?.tiktok !== false &&
        (wCfgPlats ? wCfgPlats.tiktok !== false : true) &&
        (chatPlats ? chatPlats.tiktok !== false : true),
      youtube:
        serverActivePlatforms?.youtube !== false &&
        (wCfgPlats ? wCfgPlats.youtube !== false : true) &&
        (chatPlats ? chatPlats.youtube !== false : true),
      twitch:
        serverActivePlatforms?.twitch !== false &&
        (wCfgPlats ? wCfgPlats.twitch !== false : true) &&
        (chatPlats ? chatPlats.twitch !== false : true),
      donation: wCfgPlats ? wCfgPlats.donation !== false : true
    };
  }

  function isEventAllowedForWidget(event, widgetId, extraPlatformsObj = null) {
    const pKey = normalizePlatKey(event?.platform);
    if (!pKey || pKey === 'host') return true;
    if (['tiktok', 'youtube', 'twitch'].includes(pKey) && serverActivePlatforms?.[pKey] === false) {
      return false;
    }
    if (widgetId) {
      const eff = getEffectivePlatformsForWidget(widgetId);
      if (eff && eff[pKey] === false) return false;
    }
    if (extraPlatformsObj && extraPlatformsObj[pKey] === false) {
      return false;
    }
    return true;
  }

  function isFollowSubEventAllowed(event) {
    if (!event) return true;
    const src =
      event.subSource ||
      (event.type === 'follow'
        ? (event.platform === 'tiktok' ? 'tiktok_follow' : null)
        : event.type === 'subscribe' || event.type === 'membership'
          ? (event.platform === 'youtube' ? 'youtube_membership' : event.platform === 'twitch' ? 'twitch_sub' : 'tiktok_sub')
          : null);
    if (!src) return true;
    if (src === 'tiktok_follow') return serverFollowSubSources?.tiktokFollow !== false;
    if (src === 'tiktok_sub') return serverFollowSubSources?.tiktokSub !== false;
    if (src === 'youtube_membership') return serverFollowSubSources?.youtubeMembership !== false;
    if (src === 'twitch_sub') return serverFollowSubSources?.twitchSub !== false;
    return true;
  }

  function syncViewerHudPlatforms() {
    const eff = getEffectivePlatformsForWidget('viewer_hud');
    const showTk = eff.tiktok !== false;
    const showYt = eff.youtube !== false;
    const showTw = eff.twitch !== false;
    if (viewerSepTk) viewerSepTk.classList.toggle('is-plat-hidden', !showTk);
    if (viewerSegTk) viewerSegTk.classList.toggle('is-plat-hidden', !showTk);
    if (viewerSepVisits) viewerSepVisits.classList.toggle('is-plat-hidden', !showTk);
    if (viewerSegVisits) viewerSegVisits.classList.toggle('is-plat-hidden', !showTk);
    if (viewerSepYt) viewerSepYt.classList.toggle('is-plat-hidden', !showYt);
    if (viewerSegYt) viewerSegYt.classList.toggle('is-plat-hidden', !showYt);
    if (viewerSepTw) viewerSepTw.classList.toggle('is-plat-hidden', !showTw);
    if (viewerSegTw) viewerSegTw.classList.toggle('is-plat-hidden', !showTw);
  }

  let chatCfg = {
    preset: 'default',
    layout: 'stacked',
    align: 'left',
    fitContent: true,
    bgEnabled: true,
    bgColor: '#0e1118',
    bgOpacity: 88,
    borderEnabled: true,
    borderColor: '#ffffff',
    borderOpacity: 16,
    borderWidth: 1,
    borderRadius: 18,
    fontFamily: 'Plus Jakarta Sans',
    fontSize: 13,
    fontWeight: 600,
    textColor: '#ffffff',
    textShadowMode: 'soft',
    nameColorMode: 'unique',
    customNameColor: '#38bdf8',
    showColon: true,
    showAvatar: true,
    showBadges: true,
    plainEvents: false,
    showGiftsInChat: true,
    showFollowShareInChat: true,
    showJoinInChat: false,
    itemGap: 6,
    maxLines: 7,
    autoHideSec: 18
  };

  function applyEcoMode(enabled) {
    ecoModeActive = Boolean(urlEco || enabled);
    document.body.classList.toggle('eco-gpu', ecoModeActive);
  }

  function hexToRgba(hex, alphaPct) {
    const clean = String(hex || '#0e1118').replace('#', '');
    const r = parseInt(clean.slice(0, 2) || '0e', 16) || 14;
    const g = parseInt(clean.slice(2, 4) || '11', 16) || 17;
    const b = parseInt(clean.slice(4, 6) || '18', 16) || 24;
    const a = Math.max(0, Math.min(1, Number(alphaPct) / 100));
    return `rgba(${r}, ${g}, ${b}, ${a})`;
  }

  function applyChatCustomizerVariables(customizer) {
    if (!customizer || !chatHudStack) return;
    chatCfg = { ...chatCfg, ...customizer };

    chatHudStack.classList.remove(
      'preset-polos-transparan',
      'preset-polos-putih',
      'preset-soft-pill',
      'preset-custom',
      'layout-inline',
      'layout-stacked',
      'shadow-none',
      'shadow-soft',
      'shadow-pro-stroke',
      'shadow-neon-glow',
      'hide-avatars',
      'hide-badges',
      'plain-events-mode'
    );

    // Terapkan preset streamer besar jika aktif dari URL theme atau chatCfg.preset
    const effectivePreset =
      ['polos-transparan', 'polos-putih', 'soft-pill', 'custom-chat'].includes(activeTheme)
        ? activeTheme
        : chatCfg.preset;

    if (effectivePreset === 'polos-transparan') {
      chatHudStack.classList.add('preset-polos-transparan', 'layout-inline', 'shadow-pro-stroke');
    } else if (effectivePreset === 'polos-putih') {
      chatHudStack.classList.add('preset-polos-putih', 'layout-inline', 'shadow-pro-stroke');
    } else if (effectivePreset === 'soft-pill') {
      chatHudStack.classList.add('preset-soft-pill', 'layout-inline', 'shadow-soft');
    } else if (effectivePreset === 'custom' || effectivePreset === 'custom-chat') {
      chatHudStack.classList.add('preset-custom');
      chatHudStack.classList.add(chatCfg.layout === 'inline' ? 'layout-inline' : 'layout-stacked');
      chatHudStack.classList.add(`shadow-${chatCfg.textShadowMode || 'soft'}`);

      chatHudStack.style.setProperty('--chat-custom-bg', hexToRgba(chatCfg.bgColor, chatCfg.bgOpacity));
      chatHudStack.style.setProperty('--chat-custom-border', `rgba(255,255,255,${(Number(chatCfg.borderOpacity) || 0) / 100})`);
      chatHudStack.style.setProperty('--chat-custom-radius', `${Number(chatCfg.borderRadius) || 0}px`);
      chatHudStack.style.setProperty('--chat-custom-font', chatCfg.fontFamily || 'Plus Jakarta Sans');
      chatHudStack.style.setProperty('--chat-custom-size', `${Number(chatCfg.fontSize) || 13}px`);
      chatHudStack.style.setProperty('--chat-custom-weight', String(chatCfg.fontWeight || 600));
    }

    if (chatCfg.showAvatar === false) chatHudStack.classList.add('hide-avatars');
    if (chatCfg.showBadges === false) chatHudStack.classList.add('hide-badges');
    if (chatCfg.plainEvents === true) chatHudStack.classList.add('plain-events-mode');
  }

  function resolveCustomFontName(key) {
    if (key === 'inter') return "'Inter', system-ui, sans-serif";
    if (key === 'montserrat') return "'Montserrat', system-ui, sans-serif";
    if (key === 'mono') return "'JetBrains Mono', monospace";
    if (key === 'arcade') return "'Press Start 2P', monospace";
    return "'Plus Jakarta Sans', system-ui, sans-serif";
  }

  function resolveCustomTextShadowCss(mode) {
    if (mode === 'none') return 'none';
    if (mode === 'soft') return '0 2px 5px rgba(0, 0, 0, 0.88)';
    if (mode === 'strong') return '0 2px 8px rgba(0, 0, 0, 0.98), 0 0 14px rgba(0, 0, 0, 0.9)';
    return '-1.5px -1.5px 0 #000, 1.5px -1.5px 0 #000, -1.5px 1.5px 0 #000, 1.5px 1.5px 0 #000, 0 2px 6px rgba(0, 0, 0, 0.95)';
  }

  function applyAlertCardCustomStyle(cardEl, cfg, isFollowCard = false) {
    if (!cardEl || !cfg) return;
    cardEl.classList.remove(
      'vex-custom-alert-active',
      'vex-alert-layout-inline',
      'vex-alert-layout-horizontal',
      'vex-alert-layout-stacked',
      'vex-hide-icon',
      'vex-hide-tag',
      'vex-hide-msg',
      'vex-hide-stamp'
    );

    if (!cfg.enabled) {
      cardEl.style.removeProperty('--alert-custom-bg');
      cardEl.style.removeProperty('--alert-custom-border');
      cardEl.style.removeProperty('--alert-custom-radius');
      cardEl.style.removeProperty('--alert-custom-shadow');
      cardEl.style.removeProperty('--alert-custom-blur');
      cardEl.style.removeProperty('--alert-custom-font');
      cardEl.style.removeProperty('--alert-custom-name-size');
      cardEl.style.removeProperty('--alert-custom-detail-size');
      cardEl.style.removeProperty('--alert-custom-weight');
      cardEl.style.removeProperty('--alert-custom-text-shadow');
      cardEl.style.removeProperty('--alert-custom-name-color');
      cardEl.style.removeProperty('--alert-custom-accent-color');
      cardEl.style.removeProperty('--alert-custom-text-color');
      return;
    }

    cardEl.classList.add('vex-custom-alert-active');
    const layoutMode = cfg.layout || 'inline';
    cardEl.classList.add(`vex-alert-layout-${layoutMode}`);
    if (cfg.showIcon === false) cardEl.classList.add('vex-hide-icon');
    if (cfg.showHeaderTag === false) cardEl.classList.add('vex-hide-tag');
    if (cfg.showMessage === false) cardEl.classList.add('vex-hide-msg');
    if (isFollowCard && cfg.showStamp === false) cardEl.classList.add('vex-hide-stamp');

    const bgCss = cfg.bgEnabled ? hexToRgba(cfg.bgColor || '#0c101a', cfg.bgOpacity ?? 65) : 'transparent';
    const borderCss = cfg.bgEnabled && cfg.borderEnabled
      ? `${Math.max(1, Number(cfg.borderWidth) || 1)}px solid ${hexToRgba(cfg.borderColor || '#ffffff', cfg.borderOpacity ?? 35)}`
      : cfg.borderEnabled
        ? `${Math.max(1, Number(cfg.borderWidth) || 1)}px solid ${hexToRgba(cfg.borderColor || '#ffffff', cfg.borderOpacity ?? 35)}`
        : 'none';
    const boxShadowCss = !cfg.bgEnabled
      ? 'none'
      : cfg.glowEnabled
        ? `0 16px 40px rgba(0,0,0,0.7), 0 0 28px ${hexToRgba(cfg.borderColor || cfg.accentColor || '#fbbf24', 45)}`
        : '0 10px 28px rgba(0,0,0,0.45)';

    cardEl.style.setProperty('--alert-custom-bg', bgCss);
    cardEl.style.setProperty('--alert-custom-border', borderCss);
    cardEl.style.setProperty('--alert-custom-radius', `${Number(cfg.borderRadius) ?? 18}px`);
    cardEl.style.setProperty('--alert-custom-shadow', boxShadowCss);
    cardEl.style.setProperty('--alert-custom-blur', cfg.bgEnabled && cfg.glassBlur && !ecoModeActive ? 'blur(16px)' : 'none');
    cardEl.style.setProperty('--alert-custom-font', resolveCustomFontName(cfg.fontFamily));
    cardEl.style.setProperty('--alert-custom-name-size', `${Number(cfg.nameSize) || 16}px`);
    cardEl.style.setProperty('--alert-custom-detail-size', `${Number(cfg.detailSize) || 13}px`);
    cardEl.style.setProperty('--alert-custom-weight', String(cfg.fontWeight || 700));
    cardEl.style.setProperty('--alert-custom-text-shadow', resolveCustomTextShadowCss(cfg.textShadow || 'outline'));
    cardEl.style.setProperty('--alert-custom-name-color', cfg.nameColor || '#ffffff');
    cardEl.style.setProperty('--alert-custom-accent-color', cfg.accentColor || '#fde047');
    cardEl.style.setProperty('--alert-custom-text-color', cfg.textColor || '#f8fafc');
  }

  function applyVisualCustomization(theme, anim, scale) {
    VALID_THEMES.forEach((t) => document.body.classList.remove(`theme-${t}`));
    VALID_ANIMS.forEach((a) => document.body.classList.remove(`anim-${a}`));

    if (theme && VALID_THEMES.includes(theme)) {
      activeTheme = theme;
      document.body.classList.add(`theme-${theme}`);
    }
    if (anim && VALID_ANIMS.includes(anim)) {
      activeAnim = anim;
      document.body.classList.add(`anim-${anim}`);
    }
    if (overlayViewport && scale && scale !== 100) {
      const ratio = Math.max(0.7, Math.min(1.4, scale / 100));
      overlayViewport.style.zoom = String(ratio);
    } else if (overlayViewport) {
      overlayViewport.style.zoom = '1';
    }
    applyChatCustomizerVariables(chatCfg);
  }

  function applyWidgetVisibility(widgetConfigs) {
    lastWidgetConfigs = widgetConfigs;
    const isEnabled = (id, defaultVal = true) => {
      if (!widgetConfigs || !widgetConfigs[id]) return defaultVal;
      return widgetConfigs[id].status !== false;
    };

    const showChat = activeWidget === 'chat' || (activeWidget === 'all' && isEnabled('chat_box'));
    const showPin = activeWidget === 'pin' || (activeWidget === 'all' && isEnabled('spotlight_pin'));
    const showGiftAlerts = ['gifts', 'alerts'].includes(activeWidget) || (activeWidget === 'all' && isEnabled('gift_alert'));
    const showFollowSub = activeWidget === 'follow' || (activeWidget === 'all' && isEnabled('follow_alert'));
    const showLikes = activeWidget === 'likes' || (activeWidget === 'all' && isEnabled('like_float'));
    const showGoals = activeWidget === 'goals' || (activeWidget === 'all' && isEnabled('goal_bar'));
    const showViewers = activeWidget === 'viewers' || (activeWidget === 'all' && isEnabled('viewer_hud'));
    const showGiftLb = activeWidget === 'leaderboard' || (activeWidget === 'all' && isEnabled('gift_rank', false));
    const showDonationLb = activeWidget === 'donations-rank' || (activeWidget === 'all' && isEnabled('donation_rank', false));
    const showLikeLb = activeWidget === 'likes-rank' || (activeWidget === 'all' && isEnabled('like_rank', false));
    const showAnyLb = showGiftLb || showDonationLb || showLikeLb;
    const showCmd = ['all', 'gifts', 'alerts', 'chat'].includes(activeWidget);

    if (chatHudStack) chatHudStack.style.display = showChat ? 'flex' : 'none';
    if (spotlightContainer) spotlightContainer.style.display = showPin ? '' : 'none';
    if (alertContainer) alertContainer.style.display = showGiftAlerts ? 'flex' : 'none';
    if (followSubContainer) followSubContainer.style.display = showFollowSub ? 'flex' : 'none';
    if (likesFloatContainer) likesFloatContainer.style.display = showLikes ? 'block' : 'none';
    if (overlayGoalsContainer) overlayGoalsContainer.style.display = showGoals ? 'flex' : 'none';
    if (viewerHudContainer) viewerHudContainer.style.display = showViewers ? 'block' : 'none';
    if (leaderboardOverlayContainer) {
      leaderboardOverlayContainer.style.display = showAnyLb ? 'flex' : 'none';
      leaderboardOverlayContainer.classList.toggle(
        'is-standalone-lb',
        ['leaderboard', 'donations-rank', 'likes-rank'].includes(activeWidget)
      );
    }
    if (giftLeaderboardCard) giftLeaderboardCard.style.display = showGiftLb ? 'block' : 'none';
    if (donationLeaderboardCard) donationLeaderboardCard.style.display = showDonationLb ? 'block' : 'none';
    if (likeLeaderboardCard) likeLeaderboardCard.style.display = showLikeLb ? 'block' : 'none';
    if (commandBanner) commandBanner.style.display = showCmd ? '' : 'none';
  }

  applyEcoMode(urlEco);
  applyVisualCustomization(activeTheme, activeAnim, activeScale);
  applyWidgetVisibility(null);

  // =========================================================================
  // 8 SYNTHESIZER PRESETS + CUSTOM SOUND + TARGET AUDIO SEPARATION
  // (100% HENING di OBS jika target === 'streamer_only'!)
  // =========================================================================
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const soundCooldownMap = new Map();

  function playSynthPreset(presetName = 'soft_pop', volumePct = 80) {
    try {
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const vol = Math.max(0.01, Math.min(1, (Number(volumePct) || 80) / 100)) * 0.4;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      switch (presetName) {
        case 'royal_fanfare':
        case 'fanfare':
        case 'siren':
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(523.25, now);
          osc.frequency.setValueAtTime(659.25, now + 0.11);
          osc.frequency.setValueAtTime(783.99, now + 0.22);
          osc.frequency.setValueAtTime(1046.5, now + 0.34);
          gain.gain.setValueAtTime(vol, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
          osc.start(now);
          osc.stop(now + 1.1);
          break;
        case 'level_up':
          osc.type = 'sine';
          osc.frequency.setValueAtTime(440, now);
          osc.frequency.setValueAtTime(554.37, now + 0.09);
          osc.frequency.setValueAtTime(659.25, now + 0.18);
          osc.frequency.setValueAtTime(880, now + 0.27);
          gain.gain.setValueAtTime(vol, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
          osc.start(now);
          osc.stop(now + 0.75);
          break;
        case 'coin_chime':
        case 'gift':
        case 'chime':
          osc.type = 'sine';
          osc.frequency.setValueAtTime(987.77, now);
          osc.frequency.setValueAtTime(1318.51, now + 0.08);
          gain.gain.setValueAtTime(vol, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
          osc.start(now);
          osc.stop(now + 0.55);
          break;
        case 'emerald_bell':
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(783.99, now);
          osc.frequency.setValueAtTime(1174.66, now + 0.12);
          gain.gain.setValueAtTime(vol, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
          osc.start(now);
          osc.stop(now + 0.5);
          break;
        case 'laser_zap':
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(1100, now);
          osc.frequency.exponentialRampToValueAtTime(180, now + 0.25);
          gain.gain.setValueAtTime(vol * 0.7, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
          osc.start(now);
          osc.stop(now + 0.28);
          break;
        case 'sultan_horn':
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(349.23, now);
          osc.frequency.setValueAtTime(440, now + 0.15);
          osc.frequency.setValueAtTime(587.33, now + 0.3);
          gain.gain.setValueAtTime(vol * 0.85, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
          osc.start(now);
          osc.stop(now + 1.0);
          break;
        case 'cyber_blip':
          osc.type = 'square';
          osc.frequency.setValueAtTime(680, now);
          osc.frequency.setValueAtTime(920, now + 0.05);
          gain.gain.setValueAtTime(vol * 0.5, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          osc.start(now);
          osc.stop(now + 0.16);
          break;
        default: // soft_pop
          osc.type = 'sine';
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.exponentialRampToValueAtTime(780, now + 0.07);
          gain.gain.setValueAtTime(vol * 0.65, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
          osc.start(now);
          osc.stop(now + 0.18);
          break;
      }
    } catch (_) {}
  }

  function isCustomSoundUrl(val) {
    if (!val || typeof val !== 'string') return false;
    return val.startsWith('/') || val.startsWith('http://') || val.startsWith('https://') || /\.(mp3|wav|ogg|m4a|webm)$/i.test(val);
  }

  function isWidgetAllowedToPlaySoundCategory(eventCategory) {
    if (activeWidget === 'all') return true;
    if (eventCategory === 'gift') return activeWidget === 'gifts' || activeWidget === 'alerts';
    if (eventCategory === 'follow' || eventCategory === 'subscribe') return activeWidget === 'follow';
    if (eventCategory === 'chat' || eventCategory === 'join' || eventCategory === 'share') return activeWidget === 'chat';
    return false;
  }

  function playResolvedSoundNow(chosenUrlOrPreset, fallbackPreset, vol) {
    if (isCustomSoundUrl(chosenUrlOrPreset)) {
      try {
        const audio = new Audio(chosenUrlOrPreset);
        audio.volume = Math.max(0, Math.min(1, vol / 100));
        audio.play().catch(() => playSynthPreset(fallbackPreset || 'soft_pop', vol));
        return;
      } catch (_) {}
    }
    playSynthPreset(chosenUrlOrPreset || fallbackPreset || 'soft_pop', vol);
  }

  function playObsConfiguredSound(eventCategory, overrideSound, eventPlat = null, eventId = null) {
    if (!isWidgetAllowedToPlaySoundCategory(eventCategory)) return;

    const slot = currentSoundAlerts?.events?.[eventCategory];
    if (!slot || slot.enabled === false) return;

    // 100% HENING di Browser Source OBS jika target adalah 'streamer_only' (Privat Streamer)
    if (slot.target === 'streamer_only') return;

    if (eventPlat) {
      const pKey = normalizePlatKey(eventPlat);
      if (pKey && pKey !== 'host') {
        if (['tiktok', 'youtube', 'twitch'].includes(pKey) && serverActivePlatforms?.[pKey] === false) return;
        if (slot.platforms && slot.platforms[pKey] === false) return;
      }
    }

    const now = Date.now();
    const cdMs = (Number(slot.cooldownSec) || 0) * 1000;
    const lastTs = soundCooldownMap.get(eventCategory) || 0;
    if (cdMs > 0 && now - lastTs < cdMs) return;
    soundCooldownMap.set(eventCategory, now);

    const vol = Number(slot.volume) ?? 80;
    const chosenSound = isCustomSoundUrl(overrideSound)
      ? overrideSound
      : (slot.customUrl || overrideSound || slot.preset);

    // Kunci atomik via server agar jika ada beberapa Browser Source OBS di scene berbeda, suara TIDAK PERNAH dobel!
    if (eventId && socket.connected) {
      socket.emit('claim_event_audio', { key: `obs:${eventCategory}:${eventId}` }, (granted) => {
        if (granted !== false) {
          playResolvedSoundNow(chosenSound, slot.preset, vol);
        }
      });
      return;
    }

    playResolvedSoundNow(chosenSound, slot.preset, vol);
  }

  // Helper Media (.gif / .webm / .mp4)
  function showMediaBox(boxEl, imgEl, vidEl, mediaUrl) {
    if (!boxEl) return;
    if (!mediaUrl) {
      boxEl.classList.remove('active');
      if (imgEl) { imgEl.style.display = 'none'; imgEl.src = ''; }
      if (vidEl) { vidEl.pause(); vidEl.style.display = 'none'; vidEl.src = ''; }
      return;
    }

    const lower = String(mediaUrl).toLowerCase().split('?')[0];
    const isVideo = lower.endsWith('.webm') || lower.endsWith('.mp4');

    boxEl.classList.add('active');
    if (isVideo && vidEl) {
      if (imgEl) imgEl.style.display = 'none';
      vidEl.src = mediaUrl;
      vidEl.style.display = 'block';
      vidEl.currentTime = 0;
      vidEl.play().catch(() => {});
    } else if (imgEl) {
      if (vidEl) { vidEl.pause(); vidEl.style.display = 'none'; }
      imgEl.src = mediaUrl;
      imgEl.style.display = 'block';
    }
  }

  // Socket Events
  socket.on('connect', () => {
    socket.emit('register_client', { role: 'overlay', widget: activeWidget });
  });

  socket.on('stats_update', (stats) => {
    if (!stats) return;
    if (hudTkViewers) hudTkViewers.textContent = (Number(stats.tiktokViewers) || 0).toLocaleString();
    if (hudYtViewers) hudYtViewers.textContent = (Number(stats.youtubeViewers) || 0).toLocaleString();
    if (hudTwViewers) hudTwViewers.textContent = (Number(stats.twitchViewers) || 0).toLocaleString();
    if (hudTkTotalVisits) {
      const nextVisits = Number(stats.tiktokTotalVisits) || 0;
      const prevVisits = Number(hudTkTotalVisits.dataset.val || 0);
      hudTkTotalVisits.textContent = nextVisits.toLocaleString();
      hudTkTotalVisits.dataset.val = String(nextVisits);
      if (nextVisits > prevVisits) {
        hudTkTotalVisits.classList.remove('visit-bump');
        void hudTkTotalVisits.offsetWidth;
        hudTkTotalVisits.classList.add('visit-bump');
      }
    }
  });

  socket.on('config_update', (config) => {
    if (!config) return;

    applyEcoMode(config.ecoMode);

    if (config.activePlatforms) {
      serverActivePlatforms = { ...serverActivePlatforms, ...config.activePlatforms };
    }
    if (config.followSubSources) {
      serverFollowSubSources = { ...serverFollowSubSources, ...config.followSubSources };
    }

    if (config.soundAlerts) {
      currentSoundAlerts = {
        ...currentSoundAlerts,
        ...config.soundAlerts,
        events: { ...currentSoundAlerts.events, ...(config.soundAlerts.events || {}) }
      };
    }

    if (config.alertMedia) {
      serverAlertMedia = {
        follow: { ...serverAlertMedia.follow, ...(config.alertMedia.follow || {}) },
        subscribe: { ...serverAlertMedia.subscribe, ...(config.alertMedia.subscribe || {}) },
        defaultGift: { ...serverAlertMedia.defaultGift, ...(config.alertMedia.defaultGift || {}) }
      };
    }

    if (config.giftAlertCustom) {
      giftAlertCustomCfg = { ...giftAlertCustomCfg, ...config.giftAlertCustom };
      applyAlertCardCustomStyle(alertCard, giftAlertCustomCfg, false);
    }

    if (config.followAlertCustom) {
      followAlertCustomCfg = { ...followAlertCustomCfg, ...config.followAlertCustom };
      applyAlertCardCustomStyle(followSubCard, followAlertCustomCfg, true);
    }

    if (config.chatCustomizer) {
      applyChatCustomizerVariables(config.chatCustomizer);
    }

    if (config.chatOverlayCustom) {
      const c = config.chatOverlayCustom;
      if (c.platforms) {
        serverChatPlatforms = { ...serverChatPlatforms, ...c.platforms };
      }
      if (c.enabled) {
        applyChatCustomizerVariables({
          preset: c.preset === 'clean-stream' ? 'polos-transparan' : c.preset === 'clean-mono' ? 'polos-putih' : c.preset === 'clean-pill' ? 'soft-pill' : 'custom',
          layout: c.layout || 'inline',
          bgColor: c.bgColor || '#0b0e16',
          bgOpacity: c.bgEnabled ? (c.bgOpacity ?? 55) : 0,
          borderOpacity: c.borderEnabled ? (c.borderOpacity ?? 20) : 0,
          borderRadius: c.borderRadius ?? 12,
          fontFamily: c.fontFamily === 'inter' ? 'Inter' : c.fontFamily === 'montserrat' ? 'Montserrat' : c.fontFamily === 'mono' ? 'JetBrains Mono' : 'Plus Jakarta Sans',
          fontSize: c.fontSize || 15,
          fontWeight: c.fontWeight || 700,
          textShadowMode: c.textShadow === 'outline' ? 'pro-stroke' : (c.textShadow || 'pro-stroke'),
          nameColorMode: c.usernameColorMode === 'random' ? 'unique' : (c.usernameColorMode || 'unique'),
          customNameColor: c.usernameColor || '#ffffff',
          showAvatar: Boolean(c.showAvatar),
          showBadges: c.showBadge !== false,
          plainEvents: c.eventStyleMode !== 'colorful',
          showGiftsInChat: c.showGiftsInChat !== false,
          showFollowShareInChat: c.showFollowShareInChat !== false,
          showJoinInChat: Boolean(c.showJoinInChat),
          maxLines: c.maxMessages || 12,
          autoHideSec: c.fadeOutSec ?? 0
        });
      } else {
        applyChatCustomizerVariables({
          preset: 'default',
          plainEvents: false,
          showGiftsInChat: c.showGiftsInChat !== false,
          showFollowShareInChat: c.showFollowShareInChat !== false,
          showJoinInChat: Boolean(c.showJoinInChat)
        });
      }
    }

    if (config.widgetConfigs) {
      applyWidgetVisibility(config.widgetConfigs);
      syncViewerHudPlatforms();
      transientTopLimitOverride = null;
      renderAllLeaderboards(lastLeaderboardData);
      const targetWidgetId = WIDGET_ID_MAP[activeWidget];
      const saved = targetWidgetId ? config.widgetConfigs[targetWidgetId] : config.widgetConfigs.chat_box;
      if (saved) {
        const themeToUse = urlParams.get('theme') ? activeTheme : saved.selectedTheme;
        const animToUse = urlParams.get('anim') ? activeAnim : saved.animation;
        const scaleToUse = urlParams.get('scale') ? activeScale : saved.scale;
        applyVisualCustomization(themeToUse, animToUse, scaleToUse);
      }
    }
  });

  socket.on('stream_event', (event) => {
    if (!event) return;

    const targetWidget = event.custom?.targetWidget;
    const myWidgetId = WIDGET_ID_MAP[activeWidget];
    const allowChatEchoForAlertTest =
      (targetWidget === 'gift_alert' || targetWidget === 'follow_alert') &&
      (myWidgetId === 'chat_box' || activeWidget === 'all');

    if (targetWidget && activeWidget !== 'all' && myWidgetId !== targetWidget && !allowChatEchoForAlertTest) {
      return;
    }

    if (
      event.custom &&
      (event.custom.theme || event.custom.anim || event.custom.scale) &&
      (!targetWidget || myWidgetId === targetWidget)
    ) {
      applyVisualCustomization(
        event.custom.theme || activeTheme,
        event.custom.anim || activeAnim,
        event.custom.scale || activeScale
      );
    }

    if (event.custom?.giftAlertCustom) {
      giftAlertCustomCfg = { ...giftAlertCustomCfg, ...event.custom.giftAlertCustom };
      applyAlertCardCustomStyle(alertCard, giftAlertCustomCfg, false);
    }

    if (event.custom?.followAlertCustom) {
      followAlertCustomCfg = { ...followAlertCustomCfg, ...event.custom.followAlertCustom };
      applyAlertCardCustomStyle(followSubCard, followAlertCustomCfg, true);
    }

    if (event.custom?.topLimit) {
      transientTopLimitOverride = Number(event.custom.topLimit);
      renderAllLeaderboards(lastLeaderboardData);
    }

    if (event.custom?.chatCustomizer) {
      applyChatCustomizerVariables(event.custom.chatCustomizer);
    }

    if (event.custom?.chatCustom) {
      const c = event.custom.chatCustom;
      applyChatCustomizerVariables({
        preset: c.enabled ? 'custom' : 'default',
        layout: c.layout || 'inline',
        bgColor: c.bgColor || '#0b0e16',
        bgOpacity: c.bgEnabled ? (c.bgOpacity ?? 55) : 0,
        borderOpacity: c.borderEnabled ? (c.borderOpacity ?? 20) : 0,
        borderRadius: c.borderRadius ?? 12,
        fontFamily: c.fontFamily === 'inter' ? 'Inter' : c.fontFamily === 'montserrat' ? 'Montserrat' : c.fontFamily === 'mono' ? 'JetBrains Mono' : 'Plus Jakarta Sans',
        fontSize: c.fontSize || 15,
        fontWeight: c.fontWeight || 700,
        textShadowMode: c.textShadow === 'outline' ? 'pro-stroke' : (c.textShadow || 'pro-stroke'),
        nameColorMode: c.usernameColorMode === 'random' ? 'unique' : (c.usernameColorMode || 'unique'),
        customNameColor: c.usernameColor || '#ffffff',
        showAvatar: Boolean(c.showAvatar),
        showBadges: c.showBadge !== false,
        plainEvents: c.eventStyleMode !== 'colorful',
        showGiftsInChat: c.showGiftsInChat !== false,
        showFollowShareInChat: Boolean(c.showFollowShareInChat),
        showJoinInChat: Boolean(c.showJoinInChat),
        maxLines: c.maxMessages || 12,
        autoHideSec: c.fadeOutSec ?? 0
      });
    }

    // Mode Test Widget (Tetap tampilkan juga di Chat Overlay saat Test Gift / Follow Alert!)
    if (targetWidget) {
      if (targetWidget === 'chat_box' || targetWidget === 'dock_chat') {
        enqueueHudChat(event);
        playObsConfiguredSound('chat', null, event.platform, event.id);
      } else if (targetWidget === 'gift_alert') {
        if (myWidgetId === 'chat_box' || activeWidget === 'all') {
          enqueueHudChat(event);
        }
        if (myWidgetId === 'gift_alert' || activeWidget === 'all') {
          enqueueUnifiedAlert({ kind: 'standard_gift', event });
        }
      } else if (targetWidget === 'follow_alert') {
        if (myWidgetId === 'chat_box' || activeWidget === 'all') {
          enqueueHudChat(event);
        }
        if (myWidgetId === 'follow_alert' || activeWidget === 'all') {
          enqueueUnifiedAlert({ kind: 'follow_sub', event });
        }
      } else if (targetWidget === 'like_float') {
        spawnFloatingLikes(event.content?.likeCount || 15);
      }
      return;
    }

    if (event.type === 'chat' || event.type === 'host') {
      if (isEventAllowedForWidget(event, 'chat_box')) {
        enqueueHudChat(event);
      }
      playObsConfiguredSound('chat', null, event.platform, event.id);
    } else if (event.type === 'member') {
      if (isEventAllowedForWidget(event, 'chat_box')) {
        enqueueHudChat(event);
      }
      playObsConfiguredSound('join', null, event.platform, event.id);
    } else if (event.type === 'share') {
      // Bantu Share: Hijau Zamrud di Chatbox (tanpa pop-up tengah layar!)
      if (isEventAllowedForWidget(event, 'chat_box')) {
        enqueueHudChat(event);
      }
      playObsConfiguredSound('share', null, event.platform, event.id);
    } else if (event.type === 'follow' || event.type === 'subscribe' || event.type === 'membership') {
      if (!isFollowSubEventAllowed(event)) return;
      if (isEventAllowedForWidget(event, 'chat_box')) {
        enqueueHudChat(event);
      }
      const isSubEv = event.type === 'subscribe' || event.type === 'membership';
      const mediaSlotPlats = isSubEv ? serverAlertMedia?.subscribe?.platforms : serverAlertMedia?.follow?.platforms;
      if ((activeWidget === 'follow' || activeWidget === 'all') && isEventAllowedForWidget(event, 'follow_alert', mediaSlotPlats)) {
        enqueueUnifiedAlert({ kind: 'follow_sub', event });
      }
    } else if (event.type === 'like') {
      if (isEventAllowedForWidget(event, 'like_float')) {
        spawnFloatingLikes(event.content?.likeCount || 5);
      }
    } else if (event.type === 'gift' || event.type === 'superchat' || event.type === 'donation') {
      if (isEventAllowedForWidget(event, 'chat_box')) {
        enqueueHudChat(event);
      }
      if (
        !event.hasRule &&
        (activeWidget === 'gifts' || activeWidget === 'alerts' || activeWidget === 'all') &&
        isEventAllowedForWidget(event, 'gift_alert', serverAlertMedia?.defaultGift?.platforms)
      ) {
        enqueueUnifiedAlert({ kind: 'standard_gift', event });
      }
    }
  });

  socket.on('rule_triggered', (data) => {
    if (data && data.rule && (activeWidget === 'gifts' || activeWidget === 'alerts' || activeWidget === 'all')) {
      enqueueUnifiedAlert({ kind: 'custom_rule', rule: data.rule, event: data.event });
    }
  });

  function resolveLbLimit(widgetId) {
    if (transientTopLimitOverride && [3, 5, 10].includes(Number(transientTopLimitOverride))) {
      return Number(transientTopLimitOverride);
    }
    const urlLim = Number(urlParams.get('limit'));
    if ([3, 5, 10].includes(urlLim)) return urlLim;
    const savedLim = Number(lastWidgetConfigs?.[widgetId]?.topLimit);
    if ([3, 5, 10].includes(savedLim)) return savedLim;
    return 5;
  }

  function renderLeaderboardSection(listEl, headerEl, headerPrefix, rows, emptyText, formatValFn, limit) {
    if (headerEl) headerEl.textContent = `${headerPrefix} TOP ${limit}`;
    if (!listEl) return;
    const sliced = (rows || []).slice(0, limit);
    if (sliced.length === 0) {
      listEl.innerHTML = `<div class="lb-empty-row">${emptyText}</div>`;
      return;
    }
    listEl.innerHTML = sliced
      .map(
        (item, idx) => `
      <div class="lb-hud-row ${idx === 0 ? 'top-1' : idx === 1 ? 'top-2' : idx === 2 ? 'top-3' : ''}">
        <div class="lb-hud-left">
          <span class="lb-rank-badge">#${idx + 1}</span>
          <span class="lb-user-name">${escapeHtml(item.nickname || item.username || 'Penonton')}</span>
        </div>
        <span class="lb-user-val">${formatValFn(item)}</span>
      </div>
    `
      )
      .join('');
  }

  function renderAllLeaderboards(lb) {
    if (!lb) return;
    lastLeaderboardData = lb;

    renderLeaderboardSection(
      leaderboardHudList,
      giftLbHeaderTitle,
      '👑 SULTAN GIFT •',
      lb.topGifters,
      'Menunggu gift koin pertama...',
      (g) => `${Number(g.diamonds || 0).toLocaleString('id-ID')} 🪙`,
      resolveLbLimit('gift_rank')
    );

    renderLeaderboardSection(
      donationLeaderboardHudList,
      donationLbHeaderTitle,
      '💰 DONATUR SAWERAN •',
      lb.topDonors,
      'Menunggu saweran pertama...',
      (d) => `Rp ${Number(d.amountIdr || 0).toLocaleString('id-ID')}`,
      resolveLbLimit('donation_rank')
    );

    renderLeaderboardSection(
      likeLeaderboardHudList,
      likeLbHeaderTitle,
      '❤️ TAP-TAP LIKES •',
      lb.topLikers,
      'Menunggu tap-tap layar...',
      (l) => `${Number(l.likes || 0).toLocaleString('id-ID')} ❤️`,
      resolveLbLimit('like_rank')
    );
  }

  socket.on('goals_update', (goals) => {
    if (!goals) return;
    if (goals.giftGoal && giftGoalNumbers && giftGoalFill) {
      const cur = goals.giftGoal.current || 0;
      const tgt = Math.max(1, goals.giftGoal.target || 1000);
      const pct = Math.min(100, Math.round((cur / tgt) * 100));
      giftGoalNumbers.textContent = `${cur.toLocaleString('id-ID')} / ${tgt.toLocaleString('id-ID')} 🪙 (${pct}%)`;
      giftGoalFill.style.width = `${pct}%`;
    }
    if (goals.donationGoal && donationGoalNumbers && donationGoalFill) {
      const cur = goals.donationGoal.current || 0;
      const tgt = Math.max(1, goals.donationGoal.target || 500000);
      const pct = Math.min(100, Math.round((cur / tgt) * 100));
      donationGoalNumbers.textContent = `Rp ${cur.toLocaleString('id-ID')} / Rp ${tgt.toLocaleString('id-ID')} (${pct}%)`;
      donationGoalFill.style.width = `${pct}%`;
    }
    if (goals.likeGoal && likeGoalNumbers && likeGoalFill) {
      const cur = goals.likeGoal.current || 0;
      const tgt = Math.max(1, goals.likeGoal.target || 5000);
      const pct = Math.min(100, Math.round((cur / tgt) * 100));
      likeGoalNumbers.textContent = `${cur.toLocaleString('id-ID')} / ${tgt.toLocaleString('id-ID')} ❤️ (${pct}%)`;
      likeGoalFill.style.width = `${pct}%`;
    }
  });

  socket.on('leaderboard_update', (leaderboard) => {
    renderAllLeaderboards(leaderboard);
  });

  socket.on('command_triggered', (data) => {
    if (!commandBanner || !data || !data.command) return;
    if (cmdBannerHeader) cmdBannerHeader.textContent = `⚡ COMMAND: ${data.command.trigger.toUpperCase()}`;
    if (cmdBannerText) cmdBannerText.textContent = data.command.response;
    commandBanner.classList.add('show');
    clearTimeout(cmdBannerTimer);
    cmdBannerTimer = setTimeout(() => commandBanner.classList.remove('show'), 7000);
  });

  socket.on('pin_update', (pinnedData) => {
    renderSpotlightPin(pinnedData);
  });

  function spawnFloatingLikes(count = 5) {
    if (!likesFloatContainer) return;
    let symbols = ['❤️', '💖', '💕', '💗', '💘'];
    if (activeTheme === 'neon-sparks') symbols = ['⚡', '🔥', '✨', '💫', '🚀'];
    else if (activeTheme === 'gold-coins') symbols = ['🪙', '💎', '👑', '✨', '🌟'];
    else if (activeTheme === 'pixel-emojis') symbols = ['👾', '🕹️', '⭐', '🔥', '💎'];

    // Eco GPU membatasi partikel maksimal 4 agar hemat FPS game
    const maxCap = ecoModeActive ? 4 : 14;
    const total = Math.min(maxCap, Math.max(2, Math.round(count / 3)));

    for (let i = 0; i < total; i++) {
      setTimeout(() => {
        const el = document.createElement('span');
        el.className = `like-heart-particle particle-${activeTheme || 'heart-fountain'}`;
        el.textContent = symbols[i % symbols.length];
        el.style.left = `${12 + Math.random() * 76}%`;
        likesFloatContainer.appendChild(el);
        setTimeout(() => {
          if (el.parentNode) el.parentNode.removeChild(el);
        }, 2300);
      }, i * 110);
    }
  }

  function renderSpotlightPin(pinnedData) {
    if (!spotlightContainer) return;
    if (!pinnedData || !pinnedData.event) {
      spotlightContainer.classList.remove('active');
      return;
    }
    const event = pinnedData.event;
    const plat = (event.platform || 'tiktok').toLowerCase();

    if (spotlightAvatar) {
      spotlightAvatar.style.display = event.user?.avatar ? '' : 'none';
      spotlightAvatar.src = event.user?.avatar || '';
    }
    if (spotlightName) spotlightName.textContent = event.user?.nickname || event.user?.username || 'Penonton';
    if (spotlightText) spotlightText.textContent = event.content?.text || '';

    if (spotlightPlatBadge) {
      const label = DONATION_PLATFORMS[plat] || (plat === 'host' ? 'HOST' : plat === 'tiktok' ? 'TikTok' : plat === 'twitch' ? 'Twitch' : 'YouTube');
      spotlightPlatBadge.textContent = label;
      spotlightPlatBadge.style.color = DONATION_PLATFORMS[plat] ? '#fbbf24' : plat === 'tiktok' ? '#00f2fe' : plat === 'twitch' ? '#c084fc' : '#ff4d6d';
    }
    spotlightContainer.classList.add('active');
  }

  function pickUserColor(nickname, platform) {
    if (chatCfg.nameColorMode === 'custom') return chatCfg.customNameColor || '#38bdf8';
    if (chatCfg.nameColorMode === 'platform') {
      if (DONATION_PLATFORMS[platform]) return '#facc15';
      if (platform === 'tiktok') return '#22d3ee';
      if (platform === 'youtube') return '#fb7185';
      if (platform === 'twitch') return '#c084fc';
      return '#818cf8';
    }
    let h = 0;
    const s = String(nickname || 'user');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return UNIQUE_NAME_PALETTE[h % UNIQUE_NAME_PALETTE.length];
  }

  // =========================================================================
  // CHAT HUD QUEUE + WARNA KHUSUS TIPE EVENT & KARTU GIFT MEGAH
  // =========================================================================
  const hudChatQueue = [];
  let isHudChatProcessing = false;

  function enqueueHudChat(event) {
    if (!event.custom?.targetWidget) {
      // Secara default, event 'member' (Joined / Mampir) hanya muncul di Studio & OBS Dock, tidak mengotori layar game OBS kecuali dicentang
      if (event.type === 'member' && chatCfg.showJoinInChat !== true) return;
      if ((event.type === 'follow' || event.type === 'subscribe' || event.type === 'share') && chatCfg.showFollowShareInChat === false) return;
      if ((event.type === 'gift' || event.type === 'superchat' || event.type === 'donation') && chatCfg.showGiftsInChat === false) return;
    }
    if (hudChatQueue.length >= 25) hudChatQueue.shift();
    hudChatQueue.push(event);
    if (!isHudChatProcessing) processHudChatQueue();
  }

  function processHudChatQueue() {
    if (hudChatQueue.length === 0) {
      isHudChatProcessing = false;
      return;
    }
    isHudChatProcessing = true;
    const nextEvent = hudChatQueue.shift();
    const isPopupMode =
      document.body.classList.contains('theme-popup-card') &&
      (!chatCfg.preset || chatCfg.preset === 'default');

    if (isPopupMode) {
      const displayDuration = hudChatQueue.length > 0 ? 2200 : 3800;
      appendHudChat(nextEvent, true, displayDuration, () => processHudChatQueue());
    } else {
      appendHudChat(nextEvent, false);
      const staggerDelay = hudChatQueue.length > 4 ? 140 : 250;
      setTimeout(processHudChatQueue, staggerDelay);
    }
  }

  function appendHudChat(event, isSinglePopup = false, popupDurationMs = 3800, onPopupDone = null) {
    if (!chatHudStack) {
      if (onPopupDone) onPopupDone();
      return;
    }

    if (isSinglePopup) chatHudStack.innerHTML = '';

    const plat = (event.platform || 'tiktok').toLowerCase();
    const isGift = event.type === 'gift';
    const isSC = event.type === 'superchat';
    const isDonation = event.type === 'donation';
    const isRoyalGiftCard = isGift || isSC || isDonation;
    const isMember = event.type === 'member';
    const isShare = event.type === 'share';
    const isFollow = event.type === 'follow' || event.type === 'subscribe' || event.type === 'membership';

    let eventColorCls = '';
    if (!chatCfg.plainEvents) {
      if (isRoyalGiftCard) eventColorCls = 'ev-royal-gold';
      else if (isShare) eventColorCls = 'ev-emerald-share';
      else if (isFollow) eventColorCls = 'ev-electric-purple';
      else if (isMember) eventColorCls = 'ev-sky-join';
    }

    const item = document.createElement('div');
    item.className = `hud-item is-${plat} ${eventColorCls}`;

    const nickname = event.user?.nickname || event.user?.username || 'Penonton';
    const nameColor = pickUserColor(nickname, plat);

    let bodyHtml = '';
    if (isGift) {
      const gift = event.content?.gift || {};
      const qtyBadge = `x${gift.count || 1}`;
      bodyHtml = `
        <span class="hud-royal-qty">${qtyBadge}</span>
        <span class="hud-gift-info">🎁 ${escapeHtml(gift.name || 'Gift')}</span>
        <span class="hud-text">${escapeHtml(event.content?.text || '')}</span>
      `;
    } else if (isDonation || isSC) {
      const sc = event.content?.superchat || {};
      const amtBadge = sc.amount || event.content?.gift?.unitLabel || 'Donasi';
      bodyHtml = `
        <span class="hud-royal-qty">${escapeHtml(amtBadge)}</span>
        <span class="hud-text">${escapeHtml(event.content?.text || '')}</span>
      `;
    } else if (isShare) {
      bodyHtml = `
        <span class="hud-share-pill">🔄 BANTU SHARE</span>
        <span class="hud-text">${escapeHtml(event.content?.text || `${nickname} membagikan live!`)}</span>
      `;
    } else if (isFollow) {
      const isSub = event.type === 'subscribe' || event.type === 'membership';
      bodyHtml = `
        <span class="hud-follow-pill">${isSub ? '⭐ SUBSCRIBER BARU' : '➕ FOLLOWER BARU'}</span>
        <span class="hud-text">${escapeHtml(event.content?.text || '')}</span>
      `;
    } else if (isMember) {
      bodyHtml = `
        <span class="hud-join-pill">👋 MAMPIR</span>
        <span class="hud-text">${escapeHtml(event.content?.text || 'Bergabung ke siaran Live')}</span>
      `;
    } else {
      bodyHtml = `<span class="hud-text">${escapeHtml(event.content?.text || '')}</span>`;
    }

    const platBadgeLabel =
      DONATION_PLATFORMS[plat] ||
      (plat === 'host' ? 'HOST' : plat === 'tiktok' ? 'TK' : plat === 'twitch' ? 'TW' : 'YT');
    const platBadgeClass = DONATION_PLATFORMS[plat]
      ? 'hud-badge-donasi'
      : plat === 'tiktok' || plat === 'host'
        ? 'hud-badge-tk'
        : plat === 'twitch'
          ? 'hud-badge-tw'
          : 'hud-badge-yt';

    item.innerHTML = `
      <img class="hud-avatar" src="${escapeHtml(event.user?.avatar || '')}" alt="" onerror="this.src='https://raw.githubusercontent.com/twitter/twemoji/master/assets/72x72/1f464.png'">
      <div class="hud-content">
        <div class="hud-header">
          <span class="hud-plat-badge ${platBadgeClass}">${platBadgeLabel}</span>
          <span class="hud-name" style="color:${nameColor};">${escapeHtml(nickname)}</span><span class="hud-inline-colon">:</span>
        </div>
        <div class="hud-body-wrap">${bodyHtml}</div>
      </div>
    `;

    chatHudStack.appendChild(item);

    const maxLines = Math.max(3, Math.min(25, Number(chatCfg.maxLines) || 7));
    if (!isSinglePopup) {
      while (chatHudStack.children.length > maxLines) {
        chatHudStack.removeChild(chatHudStack.firstChild);
      }
    }

    const autoHideSec = Number(chatCfg.autoHideSec);
    if (!isSinglePopup && autoHideSec === 0) {
      // Opsi chat permanen (0 detik auto-hide)
      return;
    }

    const fadeDelay = isSinglePopup ? popupDurationMs : Math.max(3, autoHideSec || 18) * 1000;
    setTimeout(() => {
      item.classList.add('hud-item-exiting');
      setTimeout(() => {
        if (item.parentNode) item.parentNode.removeChild(item);
        if (onPopupDone) onPopupDone();
      }, 360);
    }, fadeDelay);
  }

  // =========================================================================
  // ANTREAN KETAT SATU PINTU (alertQueue) UNTUK FOLLOWER + GIFT + DONASI
  // =========================================================================
  function retriggerEntranceAnim(el) {
    if (!el) return;
    el.classList.remove('obs-anim-active');
    void el.offsetWidth;
    el.classList.add('obs-anim-active');
  }

  const alertQueue = [];
  let isAlertPlaying = false;

  function enqueueUnifiedAlert(task) {
    alertQueue.push(task);
    processUnifiedAlertQueue();
  }

  function processUnifiedAlertQueue() {
    if (isAlertPlaying || alertQueue.length === 0) return;
    isAlertPlaying = true;

    const item = alertQueue.shift();

    if (item.kind === 'follow_sub') {
      const { event } = item;
      const plat = (event.platform || 'tiktok').toLowerCase();
      const isSub = event.type === 'subscribe' || event.type === 'membership';

      let emblemTxt = 'TT';
      let emblemCls = 'plat-tt';
      let tagTxt = 'TIKTOK FOLLOWER BARU';
      let stampTxt = '+FOLLOW';

      if (plat === 'youtube') {
        emblemTxt = 'YT';
        emblemCls = 'plat-yt';
        tagTxt = isSub ? 'YOUTUBE SUBSCRIBER BARU' : 'YOUTUBE FOLLOWER';
        stampTxt = '★ SUBSCRIBED';
      } else if (plat === 'twitch') {
        emblemTxt = 'TW';
        emblemCls = 'plat-tw';
        tagTxt = isSub ? 'TWITCH SUBSCRIBER BARU' : 'TWITCH FOLLOWER BARU';
        stampTxt = isSub ? '💜 SUBSCRIBED' : '+FOLLOW';
      }

      const activeSlotCfg = isSub ? (serverAlertMedia?.subscribe || serverAlertMedia?.follow || {}) : (serverAlertMedia?.follow || {});
      if (activeSlotCfg.enabled === false) {
        playObsConfiguredSound(isSub ? 'subscribe' : 'follow', null, event.platform, event.id);
        isAlertPlaying = false;
        processUnifiedAlertQueue();
        return;
      }

      const userName = event.user?.nickname || event.user?.username || 'Penonton Baru';
      const platTitle = plat === 'youtube' ? 'YouTube' : plat === 'twitch' ? 'Twitch' : 'TikTok';
      if (subPlatEmblem) {
        subPlatEmblem.textContent = emblemTxt;
        subPlatEmblem.className = `sub-plat-emblem ${emblemCls}`;
      }
      if (subAlertTag) subAlertTag.textContent = activeSlotCfg.title || tagTxt;
      if (subAlertUser) subAlertUser.textContent = userName;
      if (subAlertMsg) {
        subAlertMsg.textContent = activeSlotCfg.messageTemplate
          ? activeSlotCfg.messageTemplate.replace(/\{user\}/gi, userName).replace(/\{platform\}/gi, platTitle)
          : (event.content?.text || (isSub ? 'Terima kasih sudah Subscribe!' : 'Mulai mengikuti siaran live!'));
      }
      if (subAlertStamp) subAlertStamp.textContent = isSub && plat === 'tiktok' ? '⭐ SUPER FAN' : stampTxt;

      applyAlertCardCustomStyle(followSubCard, followAlertCustomCfg, true);

      const allowFollowMedia =
        activeSlotCfg.showMedia !== false &&
        (!followAlertCustomCfg.enabled || followAlertCustomCfg.showMedia !== false);
      const followMediaToShow = allowFollowMedia
        ? (activeSlotCfg.mediaUrl || currentSoundAlerts.followerMediaUrl)
        : '';
      showMediaBox(subMediaBox, subMediaImg, subMediaVideo, followMediaToShow);
      playObsConfiguredSound(isSub ? 'subscribe' : 'follow', null, event.platform, event.id);

      if (followSubContainer) followSubContainer.classList.add('show');
      retriggerEntranceAnim(followSubCard);

      const durSec = followAlertCustomCfg.enabled && followAlertCustomCfg.durationSec
        ? Number(followAlertCustomCfg.durationSec)
        : (Number(activeSlotCfg.durationSec) || 4.5);
      const durMs = Math.max(1500, durSec * 1000);
      setTimeout(() => {
        if (followSubContainer) followSubContainer.classList.remove('show');
        showMediaBox(subMediaBox, subMediaImg, subMediaVideo, '');
        setTimeout(() => {
          isAlertPlaying = false;
          processUnifiedAlertQueue();
        }, 450);
      }, durMs);
      return;
    }

    if (item.kind === 'custom_rule') {
      const { rule, event } = item;
      const isSC = event?.type === 'superchat' || event?.type === 'donation';

      if (alertCard) alertCard.className = `alert-card gift-showcase-card ${isSC ? 'superchat-alert' : 'gift-alert'}`;
      applyAlertCardCustomStyle(alertCard, giftAlertCustomCfg, false);
      if (alertBadgeTop) alertBadgeTop.textContent = isSC ? '💰 VIP DONATION ALERT' : '👑 SPECIAL GIFT RULE';
      if (alertIcon) alertIcon.textContent = isSC ? '💰' : '🌟';
      if (alertTitle) alertTitle.textContent = (rule.name || 'GIFT RULE').toUpperCase();
      if (alertUser) alertUser.textContent = event?.user?.nickname || 'Supporter';

      let template = rule.alertText || '';
      template = template
        .replace(/\{user\}/gi, event?.user?.nickname || 'Supporter')
        .replace(/\{count\}/gi, event?.content?.gift?.count || 1)
        .replace(/\{gift\}/gi, event?.content?.gift?.name || 'Hadiah')
        .replace(/\{amount\}/gi, event?.content?.superchat?.amount || 'Donasi');

      if (alertAmount) alertAmount.textContent = template;

      const allowRuleMedia =
        rule.showMedia !== false &&
        (!giftAlertCustomCfg.enabled || giftAlertCustomCfg.showMedia !== false);
      const ruleMediaToShow = allowRuleMedia
        ? (rule.mediaUrl || currentSoundAlerts.defaultGiftMediaUrl)
        : '';
      showMediaBox(reactionVideoBox, reactionImg, reactionVideo, ruleMediaToShow);
      playObsConfiguredSound('gift', rule.soundEffect, event?.platform, event?.id);

      if (alertContainer) alertContainer.classList.add('show');
      retriggerEntranceAnim(alertCard);

      const durationMs = Math.max(1500, (rule.duration || 5) * 1000);
      setTimeout(() => {
        if (alertContainer) alertContainer.classList.remove('show');
        showMediaBox(reactionVideoBox, reactionImg, reactionVideo, '');
        setTimeout(() => {
          isAlertPlaying = false;
          processUnifiedAlertQueue();
        }, 500);
      }, durationMs);
      return;
    }

    // Standard Gift / SuperChat / Donasi Indonesia
    const { event } = item;
    const giftCfg = serverAlertMedia?.defaultGift || {};
    if (giftCfg.enabled === false) {
      playObsConfiguredSound('gift', null, event.platform, event.id);
      isAlertPlaying = false;
      processUnifiedAlertQueue();
      return;
    }

    const isGift = event.type === 'gift';
    const isDonation = event.type === 'donation';
    const plat = (event.platform || 'tiktok').toLowerCase();
    const donasiLabel = DONATION_PLATFORMS[plat];

    if (alertCard) alertCard.className = 'alert-card gift-showcase-card';
    applyAlertCardCustomStyle(alertCard, giftAlertCustomCfg, false);
    if (alertBadgeTop) {
      alertBadgeTop.textContent = donasiLabel
        ? `🪙 DONASI ${donasiLabel}`
        : plat === 'twitch'
          ? '💎 TWITCH BITS CHEER'
          : isGift
            ? '🎁 TIKTOK GIFT DROP'
            : '💰 YOUTUBE SUPER CHAT';
    }
    if (alertIcon) alertIcon.textContent = isDonation ? (event.content?.gift?.icon || '🪙') : plat === 'twitch' ? '💎' : isGift ? '🎁' : '💰';
    if (alertTitle) {
      alertTitle.textContent = giftCfg.title || (donasiLabel
        ? `SAWERAN ${donasiLabel} MASUK!`
        : plat === 'twitch'
          ? 'TWITCH CHEER ALERT!'
          : isGift
            ? 'NEW SULTAN GIFT!'
            : 'YOUTUBE SUPER CHAT!');
    }
    if (alertUser) alertUser.textContent = event.user?.nickname || 'Supporter';

    if (alertAmount) {
      if (isGift && !isDonation) {
        const gift = event.content?.gift || {};
        alertAmount.textContent = `${gift.count || 1}x ${gift.name || 'Gift'} (+${gift.diamonds || 1} Coins)`;
      } else {
        const sc = event.content?.superchat || {};
        alertAmount.textContent = `${sc.amount || ''} — "${event.content?.text || ''}"`;
      }
    }

    const allowGiftMedia =
      giftCfg.showMedia !== false &&
      (!giftAlertCustomCfg.enabled || giftAlertCustomCfg.showMedia !== false);
    const giftMediaToShow = allowGiftMedia
      ? (giftCfg.mediaUrl || currentSoundAlerts.defaultGiftMediaUrl)
      : '';
    showMediaBox(reactionVideoBox, reactionImg, reactionVideo, giftMediaToShow);
    playObsConfiguredSound('gift', null, event.platform, event.id);

    if (alertContainer) alertContainer.classList.add('show');
    retriggerEntranceAnim(alertCard);

    const giftDurSec = giftAlertCustomCfg.enabled && giftAlertCustomCfg.durationSec
      ? Number(giftAlertCustomCfg.durationSec)
      : (Number(giftCfg.durationSec) || 5.0);
    const giftDurMs = Math.max(1500, giftDurSec * 1000);
    setTimeout(() => {
      if (alertContainer) alertContainer.classList.remove('show');
      showMediaBox(reactionVideoBox, reactionImg, reactionVideo, '');
      setTimeout(() => {
        isAlertPlaying = false;
        processUnifiedAlertQueue();
      }, 500);
    }, giftDurMs);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
})();
