/**
 * Vexora Stream - OBS Overlay Engine (Modular Suite v5.5)
 * Fitur Utama:
 * - Antrean Ketat (Strict Queue) untuk Follower Baru & Gift / Donasi Indonesia (Saweria, Sociabuzz, Trakteer, BagiBagi, Tako, SuperChat)
 * - Dukungan GIF & Video (<video> WebM transparan / MP4) untuk Follower Baru & Gift/Donasi
 * - Pemisahan Audio Manual (Hanya berbunyi di OBS jika disetel ke 'obs' atau 'both'; 'streamer' 100% hening di OBS)
 * - Pembeda Warna Chatbox Spesifik (Share = Hijau Zamrud, Follow = Ungu Neon, Join = Biru Langit, Gift/Donasi = Emas Megah + Jumlah Gift)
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

  // Dual Viewer Counter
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

  // Leaderboard HUD (3 Kategori Mandiri: Gift Coins, Donasi Rp, & Tap-Tap Likes)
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

  // Spotlight Pin
  const spotlightContainer = document.getElementById('spotlightContainer');
  const spotlightAvatar = document.getElementById('spotlightAvatar');
  const spotlightName = document.getElementById('spotlightName');
  const spotlightText = document.getElementById('spotlightText');
  const spotlightPlatBadge = document.getElementById('spotlightPlatBadge');

  // Alert & Video/GIF Reaction
  const alertContainer = document.getElementById('alertContainer');
  const alertCard = document.getElementById('alertCard');
  const alertQtyBadge = document.getElementById('alertQtyBadge');
  const alertIcon = document.getElementById('alertIcon');
  const alertTitle = document.getElementById('alertTitle');
  const alertUser = document.getElementById('alertUser');
  const alertAmount = document.getElementById('alertAmount');
  const reactionVideoBox = document.getElementById('reactionVideoBox');
  const reactionImg = document.getElementById('reactionImg');
  const reactionVideo = document.getElementById('reactionVideo');

  // Floating Likes
  const likesFloatContainer = document.getElementById('likesFloatContainer');

  // Goals HUD
  const overlayGoalsContainer = document.getElementById('overlayGoalsContainer');
  const giftGoalNumbers = document.getElementById('giftGoalNumbers');
  const giftGoalFill = document.getElementById('giftGoalFill');
  const donationGoalNumbers = document.getElementById('donationGoalNumbers');
  const donationGoalFill = document.getElementById('donationGoalFill');
  const likeGoalNumbers = document.getElementById('likeGoalNumbers');
  const likeGoalFill = document.getElementById('likeGoalFill');

  // Command Banner
  const commandBanner = document.getElementById('commandBanner');
  const cmdBannerHeader = document.getElementById('cmdBannerHeader');
  const cmdBannerText = document.getElementById('cmdBannerText');
  let cmdBannerTimer = null;

  // Determine active widget from URL path (/overlay/chat) OR query (?widget=chat)
  const urlParams = new URLSearchParams(window.location.search);
  const pathMatch = window.location.pathname.match(/\/overlay\/([a-z0-9-_]+)/i);
  const pathWidget = pathMatch ? pathMatch[1].toLowerCase() : null;
  let activeWidget = (urlParams.get('widget') || pathWidget || 'all').toLowerCase();
  if (activeWidget === 'all-in-one') activeWidget = 'all';

  const VALID_THEMES = [
    'clean-stream',
    'clean-mono',
    'clean-pill',
    'custom-pro',
    'dynamic-island',
    'cyber-purple',
    'frosted-glass',
    'arcade-8bit',
    'royal-gold',
    'popup-card',
    'viewer-visits'
  ];
  const VALID_ANIMS = ['spring-island', 'elastic-bounce', 'cyber-slide', 'neon-glitch', 'floating-glass', 'popup-bounce'];
  const VALID_CHAT_STYLES = ['bubble', 'cyber', 'neon', 'editorial', 'bounce'];
  const VALID_GIFT_STYLES = ['cyber', 'golden', 'aurora', 'arcade', 'glass'];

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

  const PLATFORM_LABELS = {
    tiktok: { label: 'TK', full: 'TikTok', color: '#00f2fe', cls: 'hud-badge-tk' },
    youtube: { label: 'YT', full: 'YouTube', color: '#ff4d6d', cls: 'hud-badge-yt' },
    twitch: { label: 'TW', full: 'Twitch', color: '#c084fc', cls: 'hud-badge-tw' },
    saweria: { label: 'SAWERIA', full: 'Saweria', color: '#fbbf24', cls: 'hud-badge-donasi' },
    sociabuzz: { label: 'SOCIABUZZ', full: 'Sociabuzz', color: '#34d399', cls: 'hud-badge-donasi' },
    trakteer: { label: 'TRAKTEER', full: 'Trakteer', color: '#fb7185', cls: 'hud-badge-donasi' },
    bagibagi: { label: 'BAGIBAGI', full: 'BagiBagi', color: '#38bdf8', cls: 'hud-badge-donasi' },
    tako: { label: 'TAKO', full: 'Tako', color: '#22d3ee', cls: 'hud-badge-donasi' },
    karyakarsa: { label: 'KARYAKARSA', full: 'KaryaKarsa', color: '#f43f5e', cls: 'hud-badge-donasi' },
    donation: { label: 'DONASI', full: 'Donasi', color: '#facc15', cls: 'hud-badge-donasi' },
    host: { label: 'HOST', full: 'HOST', color: '#818cf8', cls: 'hud-badge-tk' }
  };

  let activeTheme = (urlParams.get('theme') || '').toLowerCase();
  let currentAppliedTheme = activeTheme;
  let activeAnim = (urlParams.get('anim') || '').toLowerCase();
  let activeScale = Number(urlParams.get('scale')) || 100;
  let activeGiftAnim = (urlParams.get('giftAnim') || 'cyber').toLowerCase();
  let activeChatAnim = (urlParams.get('chatAnim') || 'bubble').toLowerCase();
  const forceEcoFromUrl = urlParams.get('eco') === '1' || urlParams.get('eco') === 'true';
  let isEcoMode = forceEcoFromUrl;

  const STREAM_USER_COLORS = [
    '#60a5fa', '#f472b6', '#34d399', '#fbbf24', '#a78bfa', '#22d3ee', '#fb7185',
    '#a3e635', '#fb923c', '#38bdf8', '#e879f9', '#2dd4bf', '#facc15', '#818cf8'
  ];

  const CHAT_PRESET_PROFILES = {
    'clean-stream': {
      enabled: true,
      useThemeCard: false,
      layout: 'inline',
      align: 'left',
      fitContent: true,
      bgEnabled: false,
      bgColor: '#0b0e16',
      bgOpacity: 0,
      glassBlur: false,
      borderEnabled: false,
      borderColor: '#ffffff',
      borderOpacity: 20,
      borderWidth: 1,
      borderRadius: 8,
      paddingY: 3,
      paddingX: 6,
      fontFamily: 'inter',
      fontSize: 15,
      fontWeight: 700,
      textColor: '#ffffff',
      textShadow: 'outline',
      usernameColorMode: 'random',
      usernameColor: '#ffffff',
      showColon: true,
      showAvatar: false,
      showBadge: true,
      eventStyleMode: 'minimal',
      showGiftsInChat: true,
      showFollowShareInChat: false,
      showJoinInChat: false,
      itemGap: 5,
      maxMessages: 12,
      fadeOutSec: 15
    },
    'clean-mono': {
      enabled: true,
      useThemeCard: false,
      layout: 'inline',
      align: 'left',
      fitContent: true,
      bgEnabled: false,
      bgColor: '#000000',
      bgOpacity: 0,
      glassBlur: false,
      borderEnabled: false,
      borderColor: '#ffffff',
      borderOpacity: 0,
      borderWidth: 1,
      borderRadius: 6,
      paddingY: 3,
      paddingX: 6,
      fontFamily: 'inter',
      fontSize: 15,
      fontWeight: 700,
      textColor: '#ffffff',
      textShadow: 'outline',
      usernameColorMode: 'custom',
      usernameColor: '#cbd5e1',
      showColon: true,
      showAvatar: false,
      showBadge: false,
      eventStyleMode: 'minimal',
      showGiftsInChat: true,
      showFollowShareInChat: false,
      showJoinInChat: false,
      itemGap: 4,
      maxMessages: 12,
      fadeOutSec: 15
    },
    'clean-pill': {
      enabled: true,
      useThemeCard: false,
      layout: 'inline',
      align: 'left',
      fitContent: true,
      bgEnabled: true,
      bgColor: '#090b10',
      bgOpacity: 52,
      glassBlur: true,
      borderEnabled: false,
      borderColor: '#ffffff',
      borderOpacity: 15,
      borderWidth: 1,
      borderRadius: 999,
      paddingY: 5,
      paddingX: 12,
      fontFamily: 'jakarta',
      fontSize: 14,
      fontWeight: 600,
      textColor: '#ffffff',
      textShadow: 'soft',
      usernameColorMode: 'random',
      usernameColor: '#ffffff',
      showColon: true,
      showAvatar: false,
      showBadge: true,
      eventStyleMode: 'minimal',
      showGiftsInChat: true,
      showFollowShareInChat: true,
      showJoinInChat: false,
      itemGap: 6,
      maxMessages: 10,
      fadeOutSec: 25
    }
  };

  let serverChatCustom = null;
  let transientChatCustomOverride = null;
  let serverActivePlatforms = { tiktok: true, youtube: true, twitch: true };
  let transientPlatformsOverride = null;
  let transientFadeSecOverride = null;

  function normalizePlatKey(rawPlat) {
    const p = String(rawPlat || '').toLowerCase();
    if (!p || p === 'host') return 'host';
    if (['saweria', 'sociabuzz', 'trakteer', 'bagibagi', 'tako', 'karyakarsa', 'donation'].includes(p)) {
      return 'donation';
    }
    return p;
  }

  function parseUrlPlatforms() {
    const raw = urlParams.get('plats');
    if (!raw) return null;
    const parts = raw.toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);
    return {
      tiktok: parts.includes('tiktok') || parts.includes('tt'),
      youtube: parts.includes('youtube') || parts.includes('yt'),
      twitch: parts.includes('twitch') || parts.includes('tw'),
      donation: parts.includes('donation') || parts.includes('id') || !raw.includes('nodonation')
    };
  }
  const urlPlatformsOverride = parseUrlPlatforms();

  function getEffectivePlatformsForWidget(widgetId) {
    if (transientPlatformsOverride) return transientPlatformsOverride;
    if (urlPlatformsOverride) return urlPlatformsOverride;
    const wCfgPlats = widgetId && lastWidgetConfigs?.[widgetId]?.platforms ? lastWidgetConfigs[widgetId].platforms : null;
    const chatPlats = widgetId === 'chat_box' && serverChatCustom?.platforms ? serverChatCustom.platforms : null;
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

  // Server Config State untuk Sound, Sumber Follow/Sub Mandiri, & Media Alert
  let serverFollowSubSources = {
    tiktokFollow: true,
    tiktokSub: true,
    youtubeMembership: true,
    twitchSub: true
  };

  let serverSoundConfig = {
    events: {
      join: { enabled: false, sound: 'soft-pop', volume: 70, target: 'streamer', cooldownSec: 4 },
      share: { enabled: true, sound: 'share-bell', volume: 85, target: 'streamer', cooldownSec: 2 },
      chat: { enabled: false, sound: 'ding', volume: 55, target: 'streamer', cooldownSec: 5 },
      follow: { enabled: true, sound: 'follow-sparkle', volume: 85, target: 'obs', cooldownSec: 0, queue: true },
      subscribe: { enabled: true, sound: 'fanfare', volume: 90, target: 'obs', cooldownSec: 0, queue: true },
      gift: { enabled: true, sound: 'fanfare', volume: 95, target: 'obs', cooldownSec: 0, queue: true }
    }
  };

  let serverAlertMedia = {
    follow: {
      enabled: true,
      mediaUrl: 'https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif',
      title: '✨ FOLLOWER BARU BERGABUNG!',
      messageTemplate: 'Selamat datang {user}! Terima kasih sudah follow!',
      durationSec: 4.5
    },
    subscribe: {
      enabled: true,
      mediaUrl: 'https://media.giphy.com/media/26tOZ42Mg6pbTUPHW/giphy.gif',
      title: '🌟 SUBSCRIBER / MEMBER BARU!',
      messageTemplate: 'Terima kasih {user} telah berlangganan di {platform}!',
      durationSec: 5.5
    },
    defaultGift: {
      enabled: true,
      mediaUrl: 'https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif',
      title: '👑 SULTAN GIFT & DONASI!',
      messageTemplate: '{user} memberikan {amount}!',
      durationSec: 5.5
    }
  };

  function isFollowSubEventAllowed(event) {
    if (!event) return true;
    const src = event.subSource || (
      event.type === 'follow'
        ? 'tiktok_follow'
        : event.type === 'subscribe'
          ? (event.platform === 'youtube' ? 'youtube_membership' : event.platform === 'twitch' ? 'twitch_sub' : 'tiktok_sub')
          : null
    );
    if (!src) return true;
    if (src === 'tiktok_follow') return serverFollowSubSources?.tiktokFollow !== false;
    if (src === 'tiktok_sub') return serverFollowSubSources?.tiktokSub !== false;
    if (src === 'youtube_membership') return serverFollowSubSources?.youtubeMembership !== false;
    if (src === 'twitch_sub') return serverFollowSubSources?.twitchSub !== false;
    return true;
  }

  const soundCooldownMap = {};

  if (!VALID_GIFT_STYLES.includes(activeGiftAnim)) activeGiftAnim = 'cyber';
  if (!VALID_CHAT_STYLES.includes(activeChatAnim)) activeChatAnim = 'bubble';

  function applyEcoMode(enabled) {
    isEcoMode = forceEcoFromUrl || Boolean(enabled);
    document.body.classList.toggle('eco-mode', isEcoMode);
  }
  applyEcoMode(isEcoMode);

  function hexToRgba(hex, opacityPct) {
    const clean = String(hex || '#0b0e16').replace('#', '');
    const full = clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0').slice(0, 6);
    const num = parseInt(full, 16) || 0;
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    const alpha = Math.max(0, Math.min(1, (Number(opacityPct) ?? 55) / 100));
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function getConsistentUserColor(name) {
    const str = String(name || 'User');
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return STREAM_USER_COLORS[Math.abs(hash) % STREAM_USER_COLORS.length];
  }

  function getFontFamilyCss(fontKey) {
    switch (fontKey) {
      case 'inter':
        return "'Inter', system-ui, -apple-system, sans-serif";
      case 'montserrat':
        return "'Montserrat', system-ui, sans-serif";
      case 'mono':
        return "'JetBrains Mono', monospace";
      case 'arcade':
        return "'Press Start 2P', monospace";
      case 'jakarta':
      default:
        return "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
    }
  }

  function getTextShadowCss(shadowMode) {
    switch (shadowMode) {
      case 'none':
        return 'none';
      case 'soft':
        return '0 1px 3px rgba(0, 0, 0, 0.88)';
      case 'strong':
        return '0 2px 6px rgba(0, 0, 0, 0.98), 0 0 12px rgba(0, 0, 0, 0.88)';
      case 'outline':
      default:
        return '-1.4px -1.4px 0 #000, 1.4px -1.4px 0 #000, -1.4px 1.4px 0 #000, 1.4px 1.4px 0 #000, 0 2px 5px rgba(0, 0, 0, 0.95)';
    }
  }

  function getEffectiveChatConfig() {
    if (transientChatCustomOverride) return transientChatCustomOverride;
    const urlForcedTheme = (urlParams.get('theme') || '').toLowerCase();
    if (urlForcedTheme && CHAT_PRESET_PROFILES[urlForcedTheme] && !serverChatCustom?.enabled) {
      return CHAT_PRESET_PROFILES[urlForcedTheme];
    }
    if (serverChatCustom && serverChatCustom.enabled) {
      return serverChatCustom;
    }
    if (currentAppliedTheme && CHAT_PRESET_PROFILES[currentAppliedTheme]) {
      return CHAT_PRESET_PROFILES[currentAppliedTheme];
    }
    return null;
  }

  function syncChatStackCustomStyles() {
    if (!chatHudStack) return;
    const cfg = getEffectiveChatConfig();
    if (!cfg) {
      chatHudStack.classList.remove(
        'is-custom-chat-engine',
        'is-custom-box',
        'is-bg-transparent',
        'is-layout-inline',
        'is-align-right',
        'is-fit-content',
        'is-glass-blur'
      );
      chatHudStack.removeAttribute('style');
      // Kembalikan visibility jika sempat disembunyikan
      applyWidgetVisibility(lastWidgetConfigs);
      return;
    }

    chatHudStack.classList.add('is-custom-chat-engine');
    const useCustomBox = cfg.useThemeCard !== true;
    chatHudStack.classList.toggle('is-custom-box', useCustomBox);
    chatHudStack.classList.toggle('is-bg-transparent', useCustomBox && !cfg.bgEnabled);
    chatHudStack.classList.toggle('is-layout-inline', cfg.layout === 'inline');
    chatHudStack.classList.toggle('is-align-right', cfg.align === 'right');
    chatHudStack.classList.toggle('is-fit-content', Boolean(cfg.fitContent));
    chatHudStack.classList.toggle('is-glass-blur', Boolean(useCustomBox && cfg.bgEnabled && cfg.glassBlur));

    const bgCss = cfg.bgEnabled ? hexToRgba(cfg.bgColor || '#0b0e16', cfg.bgOpacity ?? 55) : 'transparent';
    const borderCss = cfg.borderEnabled
      ? `${Math.max(1, Number(cfg.borderWidth) || 1)}px solid ${hexToRgba(cfg.borderColor || '#ffffff', cfg.borderOpacity ?? 25)}`
      : 'none';

    chatHudStack.style.setProperty('--cc-gap', `${Math.max(1, Number(cfg.itemGap) ?? 5)}px`);
    chatHudStack.style.setProperty('--cc-bg', bgCss);
    chatHudStack.style.setProperty('--cc-border', borderCss);
    chatHudStack.style.setProperty('--cc-radius', `${Math.max(0, Number(cfg.borderRadius) ?? 10)}px`);
    chatHudStack.style.setProperty(
      '--cc-pad',
      cfg.bgEnabled || cfg.borderEnabled
        ? `${Number(cfg.paddingY) ?? 6}px ${Number(cfg.paddingX) ?? 10}px`
        : '2px 4px'
    );
    chatHudStack.style.setProperty('--cc-font-family', getFontFamilyCss(cfg.fontFamily));
    chatHudStack.style.setProperty('--cc-font-size', `${Math.max(11, Number(cfg.fontSize) || 15)}px`);
    chatHudStack.style.setProperty('--cc-font-weight', String(cfg.fontWeight || 700));
    chatHudStack.style.setProperty('--cc-text-color', cfg.textColor || '#ffffff');
    chatHudStack.style.setProperty('--cc-text-shadow', getTextShadowCss(cfg.textShadow));
  }

  let lastWidgetConfigs = null;

  function applyVisualCustomization(theme, anim, scale) {
    VALID_THEMES.forEach((t) => document.body.classList.remove(`theme-${t}`));
    VALID_ANIMS.forEach((a) => document.body.classList.remove(`anim-${a}`));

    if (theme && VALID_THEMES.includes(theme)) {
      currentAppliedTheme = theme;
      document.body.classList.add(`theme-${theme}`);
    }
    if (anim && VALID_ANIMS.includes(anim)) {
      document.body.classList.add(`anim-${anim}`);
    }
    if (overlayViewport && scale && scale !== 100) {
      const ratio = Math.max(0.7, Math.min(1.4, scale / 100));
      overlayViewport.style.zoom = String(ratio);
    } else if (overlayViewport) {
      overlayViewport.style.zoom = '1';
    }
    syncChatStackCustomStyles();
  }

  function applyChatStyleClass(styleName) {
    if (!chatHudStack) return;
    const target = VALID_CHAT_STYLES.includes(styleName) ? styleName : activeChatAnim;
    VALID_CHAT_STYLES.forEach((s) => chatHudStack.classList.remove(`chat-style-${s}`));
    chatHudStack.classList.add(`chat-style-${target}`);
  }

  function applyWidgetVisibility(widgetConfigs) {
    lastWidgetConfigs = widgetConfigs;
    const isEnabled = (id, defaultVal = true) => {
      if (!widgetConfigs || !widgetConfigs[id]) return defaultVal;
      return widgetConfigs[id].status !== false;
    };

    const showChat = activeWidget === 'chat' || (activeWidget === 'all' && isEnabled('chat_box'));
    const showPin = activeWidget === 'pin' || (activeWidget === 'all' && isEnabled('spotlight_pin'));
    const showAlerts = ['gifts', 'alerts', 'follow'].includes(activeWidget) ||
      (activeWidget === 'all' && (isEnabled('gift_alert') || isEnabled('follow_alert')));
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
    if (alertContainer) alertContainer.style.display = showAlerts ? 'flex' : 'none';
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

  applyChatStyleClass(activeChatAnim);
  applyVisualCustomization(activeTheme, activeAnim, activeScale);
  applyWidgetVisibility(null);
  syncViewerHudPlatforms();

  // =========================================================================
  // Audio Engine OBS: Mendukung 8 Preset Bawaan + File Audio Upload Lokal (.mp3/.wav/.ogg)
  // =========================================================================
  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  function playSynthPreset(preset = 'chime', volumeRatio = 0.8) {
    try {
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      const vol = Math.max(0.02, Math.min(1, Number(volumeRatio) || 0.8));

      const playTone = (type, freqs, times, dur, peakGain) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        freqs.forEach((f, idx) => {
          osc.frequency.setValueAtTime(f, now + (times[idx] || 0));
        });
        gain.gain.setValueAtTime(peakGain * vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.start(now);
        osc.stop(now + dur);
      };

      switch (preset) {
        case 'soft-pop':
          playTone('sine', [360, 580], [0, 0.04], 0.14, 0.18);
          break;
        case 'ding':
          playTone('sine', [880, 1318.5], [0, 0.06], 0.35, 0.24);
          break;
        case 'share-bell':
          playTone('triangle', [659.25, 880, 1174.66], [0, 0.09, 0.18], 0.55, 0.3);
          break;
        case 'follow-sparkle':
          playTone('triangle', [523.25, 659.25, 783.99, 1046.5], [0, 0.08, 0.16, 0.24], 0.75, 0.32);
          break;
        case 'coin-drop':
        case 'gift':
          playTone('sine', [987.77, 1318.51], [0, 0.08], 0.55, 0.34);
          break;
        case 'siren':
          playTone('sawtooth', [440, 880, 440, 880], [0, 0.18, 0.36, 0.54], 0.9, 0.26);
          break;
        case 'fanfare':
          playTone('triangle', [523.25, 659.25, 783.99, 1046.5], [0, 0.12, 0.24, 0.36], 1.2, 0.38);
          break;
        case 'chime':
        default:
          playTone('sine', [587.33, 880], [0, 0.09], 0.35, 0.22);
          break;
      }
    } catch (_) { }
  }

  function playSoundSource(soundIdOrUrl, volumePct = 85) {
    if (!soundIdOrUrl || soundIdOrUrl === 'none') return;
    const volRatio = Math.max(0, Math.min(1, (Number(volumePct) || 85) / 100));

    // Jika berupa URL file upload lokal (/uploads/sounds/...) atau http(s)
    if (
      soundIdOrUrl.startsWith('/') ||
      soundIdOrUrl.startsWith('http://') ||
      soundIdOrUrl.startsWith('https://') ||
      /\.(mp3|wav|ogg|m4a|webm)$/i.test(soundIdOrUrl)
    ) {
      try {
        const audio = new Audio(soundIdOrUrl);
        audio.volume = volRatio;
        audio.play().catch(() => { });
      } catch (_) { }
      return;
    }

    playSynthPreset(soundIdOrUrl, volRatio);
  }

  /**
   * Putar suara di OBS HANYA jika event diaktifkan DAN target mengizinkan 'obs' atau 'both'
   */
  function triggerObsEventSound(eventKey, overrideSound = null, bypassCooldown = false, sourcePlatform = null) {
    const cfg = serverSoundConfig?.events?.[eventKey];
    if (!cfg || !cfg.enabled) return;

    // Cek filter platform TT/YT/TW per event suara
    if (sourcePlatform && !isEventAllowedForWidget({ platform: sourcePlatform }, null, cfg.platforms)) {
      return;
    }

    // Jika target 'streamer' (Hanya Streamer), JANGAN bunyikan di OBS Live!
    if (cfg.target === 'streamer') return;

    if (!bypassCooldown && !cfg.queue && Number(cfg.cooldownSec) > 0) {
      const now = Date.now();
      const last = soundCooldownMap[eventKey] || 0;
      if (now - last < Number(cfg.cooldownSec) * 1000) return;
      soundCooldownMap[eventKey] = now;
    }

    playSoundSource(overrideSound || cfg.sound || 'chime', cfg.volume ?? 85);
  }

  // Helper menampilkan GIF atau Video (.webm / .mp4) pada kotak reaksi
  function showReactionMedia(mediaUrl) {
    if (!reactionVideoBox) return;
    const cleanUrl = String(mediaUrl || '').trim();
    if (!cleanUrl) {
      hideReactionMedia();
      return;
    }

    const isVideoFile = /\.(webm|mp4|mov|ogv)(\?.*)?$/i.test(cleanUrl);
    reactionVideoBox.classList.add('active');

    if (isVideoFile && reactionVideo) {
      if (reactionImg) {
        reactionImg.style.display = 'none';
        reactionImg.src = '';
      }
      reactionVideo.style.display = 'block';
      reactionVideo.src = cleanUrl;
      reactionVideo.currentTime = 0;
      reactionVideo.play().catch(() => { });
    } else if (reactionImg) {
      if (reactionVideo) {
        reactionVideo.pause();
        reactionVideo.style.display = 'none';
        reactionVideo.removeAttribute('src');
      }
      reactionImg.style.display = 'block';
      reactionImg.src = cleanUrl;
    }
  }

  function hideReactionMedia() {
    if (!reactionVideoBox) return;
    reactionVideoBox.classList.remove('active');
    if (reactionVideo) {
      try { reactionVideo.pause(); } catch (_) { }
      reactionVideo.style.display = 'none';
    }
    if (reactionImg) {
      reactionImg.style.display = 'none';
    }
  }

  // Socket Events
  socket.on('connect', () => {
    console.log('[OBS Overlay] Terhubung ke Vexora Core Server.');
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

    if (config.activePlatforms) {
      serverActivePlatforms = config.activePlatforms;
    }
    if (config.soundNotifications) {
      serverSoundConfig = config.soundNotifications;
    }
    if (config.followSubSources) {
      serverFollowSubSources = config.followSubSources;
    }
    if (config.alertMedia) {
      serverAlertMedia = config.alertMedia;
    }
    if (config.chatOverlayCustom) {
      serverChatCustom = config.chatOverlayCustom;
      transientChatCustomOverride = null;
      transientFadeSecOverride = null;
      syncChatStackCustomStyles();
    }

    if (config.widgetConfigs) {
      transientPlatformsOverride = null;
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

    if (config.overlayTheme) {
      if (typeof config.overlayTheme.ecoMode === 'boolean') {
        applyEcoMode(config.overlayTheme.ecoMode);
      }
      if (!urlParams.get('giftAnim') && config.overlayTheme.giftAnim) {
        activeGiftAnim = config.overlayTheme.giftAnim.toLowerCase();
      }
      if (!urlParams.get('chatAnim') && config.overlayTheme.chatAnim) {
        activeChatAnim = config.overlayTheme.chatAnim.toLowerCase();
        applyChatStyleClass(activeChatAnim);
      }
    }
  });

  socket.on('stream_event', (event) => {
    if (!event) return;

    const targetWidget = event.custom?.targetWidget;
    const myWidgetId = WIDGET_ID_MAP[activeWidget];

    if (targetWidget && activeWidget !== 'all' && myWidgetId !== targetWidget) {
      return;
    }

    if (event.custom && event.custom.topLimit) {
      transientTopLimitOverride = Number(event.custom.topLimit);
      renderAllLeaderboards(lastLeaderboardData);
    }

    if (event.custom && event.custom.platforms) {
      transientPlatformsOverride = event.custom.platforms;
      syncViewerHudPlatforms();
      renderAllLeaderboards(lastLeaderboardData);
    }

    if (event.custom && event.custom.fadeSec !== undefined) {
      transientFadeSecOverride = Number(event.custom.fadeSec);
    }

    if (event.custom && event.custom.chatCustom) {
      transientChatCustomOverride = event.custom.chatCustom;
      syncChatStackCustomStyles();
    }

    if (event.custom && (event.custom.theme || event.custom.anim || event.custom.scale)) {
      const nextTheme = event.custom.theme || activeTheme;
      const nextAnim = event.custom.anim || activeAnim;
      const nextScale = event.custom.scale || activeScale;
      applyVisualCustomization(nextTheme, nextAnim, nextScale);
    }

    // Test terisolasi dari tombol "Test" di Studio
    if (targetWidget) {
      if (targetWidget === 'chat_box' || targetWidget === 'dock_chat') {
        enqueueHudChat(event);
        triggerObsEventSound('chat', null, false, event.platform);
      } else if (targetWidget === 'gift_alert') {
        enqueueAlertQueue({ type: 'standard', event });
      } else if (targetWidget === 'follow_alert') {
        enqueueAlertQueue({ type: event.type === 'subscribe' ? 'subscribe' : 'follow', event });
      } else if (targetWidget === 'like_float') {
        spawnFloatingLikes(event.content?.likeCount || 15);
      }
      return;
    }

    if (event.type === 'chat' || event.type === 'host') {
      if (isEventAllowedForWidget(event, 'chat_box')) {
        enqueueHudChat(event);
      }
      triggerObsEventSound('chat', null, false, event.platform);
    } else if (event.type === 'member') {
      if (isEventAllowedForWidget(event, 'chat_box')) {
        enqueueHudChat(event);
      }
      triggerObsEventSound('join', null, false, event.platform);
    } else if (event.type === 'share') {
      if (isEventAllowedForWidget(event, 'chat_box')) {
        enqueueHudChat(event);
      }
      triggerObsEventSound('share', null, false, event.platform);
    } else if (event.type === 'follow' || event.type === 'subscribe') {
      // Filter Mandiri per Sumber Platform (TikTok Follow, TikTok Sub, YouTube Member, Twitch Sub)
      if (!isFollowSubEventAllowed(event)) return;

      if (isEventAllowedForWidget(event, 'chat_box')) {
        enqueueHudChat(event);
      }
      const mediaSlot = event.type === 'subscribe' ? serverAlertMedia?.subscribe : serverAlertMedia?.follow;
      if (
        (activeWidget === 'follow' || activeWidget === 'alerts' || activeWidget === 'all') &&
        isEventAllowedForWidget(event, 'follow_alert', mediaSlot?.platforms)
      ) {
        enqueueAlertQueue({ type: event.type === 'subscribe' ? 'subscribe' : 'follow', event });
      }
    } else if (event.type === 'like') {
      if (isEventAllowedForWidget(event, 'like_float')) {
        spawnFloatingLikes(event.content?.likeCount || 5);
      }
    } else if (event.type === 'gift' || event.type === 'superchat') {
      // Gift & Donasi: chatbox megah emas + masuk ke Antrean Alert (jika tidak ditangani rule spesifik)
      if (isEventAllowedForWidget(event, 'chat_box')) {
        enqueueHudChat(event);
      }
      if (
        !event.hasRule &&
        (activeWidget === 'gifts' || activeWidget === 'alerts' || activeWidget === 'all') &&
        isEventAllowedForWidget(event, 'gift_alert', serverAlertMedia?.defaultGift?.platforms)
      ) {
        enqueueAlertQueue({ type: 'standard', event });
      }
    }
  });

  socket.on('rule_triggered', (data) => {
    if (data && data.rule && (activeWidget === 'gifts' || activeWidget === 'alerts' || activeWidget === 'all')) {
      enqueueAlertQueue({ type: 'custom_rule', rule: data.rule, event: data.event });
    }
  });

  let lastLeaderboardData = { topGifters: [], topDonors: [], topLikers: [] };
  let transientTopLimitOverride = null;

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

    const filteredGifters = (lb.topGifters || []).filter((g) => isEventAllowedForWidget({ platform: g.platform }, 'gift_rank'));
    const filteredDonors = (lb.topDonors || []).filter((d) => isEventAllowedForWidget({ platform: d.platform }, 'donation_rank'));
    const filteredLikers = (lb.topLikers || []).filter((l) => isEventAllowedForWidget({ platform: l.platform }, 'like_rank'));

    const giftLim = resolveLbLimit('gift_rank');
    renderLeaderboardSection(
      leaderboardHudList,
      giftLbHeaderTitle,
      '👑 SULTAN GIFT •',
      filteredGifters,
      'Menunggu gift koin pertama...',
      (g) => `${Number(g.diamonds || 0).toLocaleString('id-ID')} 🪙`,
      giftLim
    );

    const donasiLim = resolveLbLimit('donation_rank');
    renderLeaderboardSection(
      donationLeaderboardHudList,
      donationLbHeaderTitle,
      '💰 DONATUR SAWERAN •',
      filteredDonors,
      'Menunggu saweran pertama...',
      (d) => `Rp ${Number(d.amountIdr || 0).toLocaleString('id-ID')}`,
      donasiLim
    );

    const likeLim = resolveLbLimit('like_rank');
    renderLeaderboardSection(
      likeLeaderboardHudList,
      likeLbHeaderTitle,
      '❤️ TAP-TAP LIKES •',
      filteredLikers,
      'Menunggu tap-tap layar...',
      (l) => `${Number(l.likes || 0).toLocaleString('id-ID')} ❤️`,
      likeLim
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

    if (cmdBannerHeader) {
      cmdBannerHeader.textContent = `⚡ COMMAND: ${data.command.trigger.toUpperCase()}`;
    }
    if (cmdBannerText) {
      cmdBannerText.textContent = data.command.response;
    }

    commandBanner.classList.add('show');
    clearTimeout(cmdBannerTimer);
    cmdBannerTimer = setTimeout(() => {
      commandBanner.classList.remove('show');
    }, 7000);
  });

  socket.on('pin_update', (pinnedData) => {
    renderSpotlightPin(pinnedData);
  });

  function spawnFloatingLikes(count = 5) {
    if (!likesFloatContainer) return;
    const maxActiveNodes = isEcoMode ? 5 : 14;
    const currentNodes = likesFloatContainer.childElementCount;
    if (currentNodes >= maxActiveNodes) return;

    const hearts = ['❤️', '💖', '💕', '💗', '🔥'];
    const desired = Math.min(isEcoMode ? 4 : 10, Math.max(2, Math.round(count / 4)));
    const total = Math.min(desired, maxActiveNodes - currentNodes);

    for (let i = 0; i < total; i++) {
      setTimeout(() => {
        if (!likesFloatContainer || likesFloatContainer.childElementCount >= maxActiveNodes) return;
        const el = document.createElement('span');
        el.className = 'like-heart-particle';
        el.textContent = hearts[i % hearts.length];
        el.style.left = `${15 + Math.random() * 70}%`;
        likesFloatContainer.appendChild(el);
        setTimeout(() => {
          if (el.parentNode) el.parentNode.removeChild(el);
        }, 2100);
      }, i * 120);
    }
  }

  function renderSpotlightPin(pinnedData) {
    if (!spotlightContainer) return;

    if (!pinnedData || !pinnedData.event || !isEventAllowedForWidget(pinnedData.event, 'spotlight_pin')) {
      spotlightContainer.classList.remove('active');
      return;
    }

    const event = pinnedData.event;
    const platInfo = PLATFORM_LABELS[event.platform] || PLATFORM_LABELS.tiktok;

    if (spotlightAvatar) {
      spotlightAvatar.style.display = event.user?.avatar ? '' : 'none';
      spotlightAvatar.src = event.user?.avatar || '';
    }
    if (spotlightName) spotlightName.textContent = event.user?.nickname || event.user?.username || 'Penonton';
    if (spotlightText) spotlightText.textContent = event.content?.text || '';

    if (spotlightPlatBadge) {
      spotlightPlatBadge.textContent = platInfo.full;
      spotlightPlatBadge.style.color = platInfo.color;
    }

    spotlightContainer.classList.add('active');
  }

  // =========================================================================
  // Chat HUD Queue + Pembeda Warna Chatbox (Share, Follow, Join, & Grand Gift)
  // =========================================================================
  const hudChatQueue = [];
  let isHudChatProcessing = false;

  function enqueueHudChat(event) {
    const customCfg = getEffectiveChatConfig();
    const filterSource = customCfg || serverChatCustom || { showJoinInChat: false, showFollowShareInChat: true, showGiftsInChat: true };
    if (!event.custom?.targetWidget) {
      // Secara default, event 'member' (someone joined) HANYA muncul di OBS Dock & Studio, TIDAK masuk ke layar OBS Overlay kecuali diaktifkan manual
      if (event.type === 'member' && filterSource.showJoinInChat !== true) return;
      if ((event.type === 'follow' || event.type === 'subscribe' || event.type === 'share') && filterSource.showFollowShareInChat === false) return;
      if ((event.type === 'gift' || event.type === 'superchat') && filterSource.showGiftsInChat === false) return;
    }

    if (hudChatQueue.length >= 25) {
      hudChatQueue.shift();
    }
    hudChatQueue.push(event);
    if (!isHudChatProcessing) {
      processHudChatQueue();
    }
  }

  function processHudChatQueue() {
    if (hudChatQueue.length === 0) {
      isHudChatProcessing = false;
      return;
    }
    isHudChatProcessing = true;
    const nextEvent = hudChatQueue.shift();
    const isPopupMode = document.body.classList.contains('theme-popup-card');

    if (isPopupMode) {
      const displayDuration = hudChatQueue.length > 0 ? 2200 : 3800;
      appendHudChat(nextEvent, true, displayDuration, () => {
        processHudChatQueue();
      });
    } else {
      appendHudChat(nextEvent, false);
      const staggerDelay = hudChatQueue.length > 4 ? 160 : 280;
      setTimeout(processHudChatQueue, staggerDelay);
    }
  }

  function appendHudChat(event, isSinglePopup = false, popupDurationMs = 3800, onPopupDone = null) {
    if (!chatHudStack) {
      if (onPopupDone) onPopupDone();
      return;
    }

    if (event.type === 'chat' && event.custom) {
      const candidateStyle = event.custom.chatAnim || event.custom.style;
      if (candidateStyle && VALID_CHAT_STYLES.includes(candidateStyle)) {
        applyChatStyleClass(candidateStyle);
      }
    }

    if (isSinglePopup) {
      chatHudStack.innerHTML = '';
    }

    const customCfg = getEffectiveChatConfig();
    const isGift = event.type === 'gift';
    const isSC = event.type === 'superchat';
    const isMember = event.type === 'member';
    const isShare = event.type === 'share';
    const isFollow = event.type === 'follow';
    const isSubscribe = event.type === 'subscribe';
    const isGrandDonation = isGift || isSC;
    const useColorfulEvents = !customCfg || customCfg.eventStyleMode === 'colorful';

    const platInfo = PLATFORM_LABELS[event.platform] || PLATFORM_LABELS.tiktok;
    const displayName = event.user?.nickname || event.user?.username || 'Penonton';
    const item = document.createElement('div');
    item.className = [
      'hud-item',
      `is-${event.platform}`,
      useColorfulEvents && isGrandDonation ? 'is-grand-gift' : '',
      useColorfulEvents && isGift ? 'is-gift' : '',
      useColorfulEvents && isSC ? 'is-superchat' : '',
      useColorfulEvents && isMember ? 'is-member' : '',
      useColorfulEvents && isShare ? 'is-share' : '',
      useColorfulEvents && isFollow ? 'is-follow' : '',
      useColorfulEvents && isSubscribe ? 'is-subscribe' : '',
      !useColorfulEvents && (isGrandDonation || isShare || isFollow || isSubscribe || isMember) ? 'is-minimal-event' : ''
    ].filter(Boolean).join(' ');

    // Hitung warna nama penonton jika mode Custom/Polos aktif
    let nameStyleAttr = '';
    if (customCfg) {
      let chosenUserColor = customCfg.usernameColor || '#ffffff';
      if (customCfg.usernameColorMode === 'random') {
        chosenUserColor = getConsistentUserColor(displayName);
      } else if (customCfg.usernameColorMode === 'platform') {
        chosenUserColor = platInfo.color || '#60a5fa';
      }
      nameStyleAttr = ` style="color:${escapeHtml(chosenUserColor)};"`;
    }

    const showAvatar = customCfg ? Boolean(customCfg.showAvatar) : true;
    const showBadge = customCfg ? Boolean(customCfg.showBadge) : true;
    const isInlineLayout = Boolean(customCfg && customCfg.layout === 'inline' && !(useColorfulEvents && isGrandDonation));
    const colonStr = customCfg ? (customCfg.showColon !== false ? ':' : '') : '';

    if (isInlineLayout) {
      let inlineTextHtml = '';
      if (isGift) {
        const gift = event.content?.gift || {};
        const qty = Number(gift.count) || 1;
        const coins = Number(gift.diamonds) || 1;
        inlineTextHtml = `<span class="hud-inline-highlight">🎁 mengirim ${qty}x ${escapeHtml(gift.name || 'Gift')} (${coins.toLocaleString()} Coins)</span>`;
      } else if (isSC) {
        const sc = event.content?.superchat || {};
        const providerLabel = sc.providerLabel || platInfo.full;
        const msgPart = event.content?.text ? ` — "${escapeHtml(event.content.text)}"` : '';
        inlineTextHtml = `<span class="hud-inline-highlight">💰 donasi ${escapeHtml(sc.amount || '')} (${escapeHtml(providerLabel)})${msgPart}</span>`;
      } else if (isShare) {
        inlineTextHtml = `<span class="hud-inline-subtle">🔄 membantu share siaran Live!</span>`;
      } else if (isSubscribe) {
        inlineTextHtml = `<span class="hud-inline-highlight">🌟 ${escapeHtml(event.content?.text || `berlangganan di ${platInfo.full}!`)}</span>`;
      } else if (isFollow) {
        inlineTextHtml = `<span class="hud-inline-subtle">➕ mulai mengikuti!</span>`;
      } else if (isMember) {
        inlineTextHtml = `<span class="hud-inline-subtle">👋 bergabung ke Live</span>`;
      } else {
        inlineTextHtml = escapeHtml(event.content?.text || '');
      }

      item.innerHTML = `
        ${showAvatar ? `<img class="hud-avatar is-inline-avatar" src="${escapeHtml(event.user?.avatar || '')}" alt="" onerror="this.style.display='none'">` : ''}
        <div class="hud-inline-line">
          ${showBadge ? `<span class="hud-plat-badge ${platInfo.cls}">${escapeHtml(platInfo.label)}</span>` : ''}
          <span class="hud-name"${nameStyleAttr}>${escapeHtml(displayName)}${colonStr}</span>
          <span class="hud-text">${inlineTextHtml}</span>
        </div>
      `;
    } else {
      let specialTypeTag = '';
      let bodyHtml = '';

      if (isGift) {
        const gift = event.content?.gift || {};
        const qty = Number(gift.count) || 1;
        const coins = Number(gift.diamonds) || 1;
        if (useColorfulEvents) {
          specialTypeTag = `<span class="hud-event-pill pill-gift">👑 GIFT x${qty}</span>`;
          bodyHtml = `
            <div class="hud-grand-gift-banner">
              <div class="hud-grand-gift-main">
                <span class="hud-grand-qty">x${qty}</span>
                <span class="hud-grand-giftname">🎁 ${escapeHtml(gift.name || 'Gift')}</span>
              </div>
              <span class="hud-grand-coins">🪙 ${coins.toLocaleString()} Coins</span>
            </div>
            ${event.content?.text && !event.content.text.startsWith('Mengirim ') ? `<div class="hud-text" style="margin-top:4px;">"${escapeHtml(event.content.text)}"</div>` : ''}
          `;
        } else {
          bodyHtml = `<span class="hud-text">🎁 mengirim ${qty}x ${escapeHtml(gift.name || 'Gift')} (${coins.toLocaleString()} Coins)</span>`;
        }
      } else if (isSC) {
        const sc = event.content?.superchat || {};
        const providerLabel = sc.providerLabel || platInfo.full;
        const qtyLabel = sc.quantity && sc.quantity > 1 ? ` • ${sc.quantity}x ${escapeHtml(sc.unitName || '')}` : '';
        if (useColorfulEvents) {
          specialTypeTag = `<span class="hud-event-pill pill-gift">💰 ${escapeHtml(providerLabel.toUpperCase())}</span>`;
          bodyHtml = `
            <div class="hud-grand-gift-banner is-idr-donation">
              <div class="hud-grand-gift-main">
                <span class="hud-grand-qty">${escapeHtml(sc.amount || 'Donasi')}</span>
                <span class="hud-grand-giftname">${escapeHtml(providerLabel)}${qtyLabel}</span>
              </div>
            </div>
            ${event.content?.text ? `<div class="hud-text" style="margin-top:4px;">"${escapeHtml(event.content.text)}"</div>` : ''}
          `;
        } else {
          bodyHtml = `<span class="hud-text">💰 ${escapeHtml(sc.amount || 'Donasi')} (${escapeHtml(providerLabel)})${event.content?.text ? `: "${escapeHtml(event.content.text)}"` : ''}</span>`;
        }
      } else if (isShare) {
        specialTypeTag = useColorfulEvents ? `<span class="hud-event-pill pill-share">🔄 BANTU SHARE</span>` : '';
        bodyHtml = `<span class="hud-text ${useColorfulEvents ? 'hud-share-text' : ''}">${escapeHtml(event.content?.text || `${displayName} telah membagikan siaran Live!`)} 🙌</span>`;
      } else if (isSubscribe) {
        const subPillText = event.platform === 'youtube' ? '🌟 YOUTUBE MEMBER' : event.platform === 'twitch' ? '🌟 TWITCH SUB' : '🌟 TIKTOK SUB';
        specialTypeTag = useColorfulEvents ? `<span class="hud-event-pill pill-subscribe">${subPillText}</span>` : '';
        bodyHtml = `<span class="hud-text ${useColorfulEvents ? 'hud-subscribe-text' : ''}">${escapeHtml(event.content?.text || `${displayName} berlangganan di ${platInfo.full}!`)} 🌟</span>`;
      } else if (isFollow) {
        specialTypeTag = useColorfulEvents ? `<span class="hud-event-pill pill-follow">➕ FOLLOWER BARU</span>` : '';
        bodyHtml = `<span class="hud-text ${useColorfulEvents ? 'hud-follow-text' : ''}">${escapeHtml(event.content?.text || `${displayName} mulai mengikuti!`)} ✨</span>`;
      } else if (isMember) {
        specialTypeTag = useColorfulEvents ? `<span class="hud-event-pill pill-join">👋 MAMPIR</span>` : '';
        bodyHtml = `<span class="hud-text ${useColorfulEvents ? 'hud-join-text' : ''}">${escapeHtml(event.content?.text || 'Bergabung ke siaran Live')}</span>`;
      } else {
        bodyHtml = `<span class="hud-text">${escapeHtml(event.content?.text || '')}</span>`;
      }

      item.innerHTML = `
        ${showAvatar ? `<img class="hud-avatar" src="${escapeHtml(event.user?.avatar || '')}" alt="" onerror="this.src='https://raw.githubusercontent.com/twitter/twemoji/master/assets/72x72/1f464.png'">` : ''}
        <div class="hud-content">
          <div class="hud-header">
            ${showBadge ? `<span class="hud-plat-badge ${platInfo.cls}">${escapeHtml(platInfo.label)}</span>` : ''}
            <span class="hud-name"${nameStyleAttr}>${escapeHtml(displayName)}</span>
            ${specialTypeTag}
          </div>
          <div>${bodyHtml}</div>
        </div>
      `;
    }

    chatHudStack.appendChild(item);

    const maxLines = customCfg ? Math.max(3, Math.min(25, Number(customCfg.maxMessages) || 12)) : 6;
    if (!isSinglePopup) {
      while (chatHudStack.children.length > maxLines) {
        chatHudStack.removeChild(chatHudStack.firstChild);
      }
    }

    // Hitung durasi chat menghilang otomatis (berlaku untuk SEMUA tema: Polos maupun Kartu Klasik!)
    let resolvedFadeSec = 15;
    if (transientFadeSecOverride !== null && !Number.isNaN(transientFadeSecOverride)) {
      resolvedFadeSec = Math.max(0, transientFadeSecOverride);
    } else if (urlParams.has('fade')) {
      resolvedFadeSec = Math.max(0, Number(urlParams.get('fade')) || 0);
    } else if (transientChatCustomOverride && transientChatCustomOverride.fadeOutSec !== undefined) {
      resolvedFadeSec = Math.max(0, Number(transientChatCustomOverride.fadeOutSec) || 0);
    } else if (serverChatCustom && serverChatCustom.fadeOutSec !== undefined) {
      resolvedFadeSec = Math.max(0, Number(serverChatCustom.fadeOutSec) || 0);
    } else if (customCfg && customCfg.fadeOutSec !== undefined) {
      resolvedFadeSec = Math.max(0, Number(customCfg.fadeOutSec) || 0);
    }

    if (!isSinglePopup && resolvedFadeSec === 0) {
      // Mode Permanen (0 detik): chat tetap tampil di layar sampai terdorong ke atas oleh chat baru!
      return;
    }

    const fadeDelay = isSinglePopup
      ? popupDurationMs
      : Math.max(1500, resolvedFadeSec * 1000);
    setTimeout(() => {
      item.classList.add('hud-item-exiting');
      setTimeout(() => {
        if (item.parentNode) item.parentNode.removeChild(item);
        if (onPopupDone) onPopupDone();
      }, 420);
    }, fadeDelay);
  }

  // =========================================================================
  // Strict Alert Queue: Follow Baru & Gift/Donasi Tampil 1 per 1 Sesuai Antrian
  // =========================================================================
  const alertQueue = [];
  let isAlertPlaying = false;

  function enqueueAlertQueue(alertItem) {
    alertQueue.push(alertItem);
    processAlertQueue();
  }

  function formatAlertTemplate(tpl, user, count, giftName, amountText, platformName = '') {
    return String(tpl || '')
      .replace(/\{user\}/gi, user)
      .replace(/\{count\}/gi, String(count))
      .replace(/\{gift\}/gi, giftName)
      .replace(/\{amount\}/gi, amountText)
      .replace(/\{platform\}/gi, platformName || 'Live');
  }

  function finishCurrentAlertAndNext(durationMs) {
    setTimeout(() => {
      if (alertContainer) alertContainer.classList.remove('show');
      hideReactionMedia();
      setTimeout(() => {
        isAlertPlaying = false;
        processAlertQueue();
      }, 480);
    }, durationMs);
  }

  function processAlertQueue() {
    if (isAlertPlaying || alertQueue.length === 0) return;
    isAlertPlaying = true;

    const item = alertQueue.shift();

    // 1. CUSTOM MULTI-GIFT RULE
    if (item.type === 'custom_rule') {
      const { rule, event } = item;
      const isSC = event?.type === 'superchat';
      const giftObj = event?.content?.gift || {};
      const scObj = event?.content?.superchat || {};
      const count = Number(giftObj.count || scObj.quantity || 1);
      const userName = event?.user?.nickname || 'Supporter';
      const amountText = isSC
        ? `${scObj.amount || 'Donasi'} (${scObj.providerLabel || 'SuperChat'})`
        : `${count}x ${giftObj.name || 'Gift'} (${(giftObj.diamonds || 1).toLocaleString()} Coins)`;

      if (alertCard) alertCard.className = `alert-card ${isSC ? 'superchat-alert' : 'gift-alert'} gift-${activeGiftAnim} is-megah`;
      if (alertQtyBadge) {
        alertQtyBadge.style.display = 'inline-flex';
        alertQtyBadge.textContent = isSC
          ? `💰 ${scObj.providerLabel?.toUpperCase() || 'DONASI'} • ${scObj.amount || ''}`
          : `👑 x${count} ${(giftObj.name || 'GIFT').toUpperCase()}`;
      }
      if (alertIcon) alertIcon.textContent = isSC ? '💰' : '👑';
      if (alertTitle) alertTitle.textContent = (rule.name || 'SULTAN GIFT ALERT').toUpperCase();
      if (alertUser) alertUser.textContent = userName;
      if (alertAmount) {
        alertAmount.textContent = formatAlertTemplate(
          rule.alertText || '{user} mengirim {amount}!',
          userName,
          count,
          giftObj.name || 'Hadiah',
          amountText
        );
      }

      showReactionMedia(rule.mediaUrl || serverAlertMedia?.defaultGift?.mediaUrl);
      triggerObsEventSound('gift', rule.soundEffect || null, true, event?.platform);

      if (alertContainer) alertContainer.classList.add('show');
      finishCurrentAlertAndNext((Number(rule.duration) || 5.5) * 1000);
      return;
    }

    // 2. FOLLOWER BARU TIKTOK (Sesuai Antrian + GIF / Video Follower)
    if (item.type === 'follow') {
      const { event } = item;
      const followMediaCfg = serverAlertMedia?.follow || {};
      const userName = event.user?.nickname || event.user?.username || 'Penonton Baru';
      const platFull = (PLATFORM_LABELS[event.platform] || PLATFORM_LABELS.tiktok).full;

      if (followMediaCfg.enabled === false) {
        triggerObsEventSound('follow', null, true, event?.platform);
        isAlertPlaying = false;
        processAlertQueue();
        return;
      }

      if (alertCard) alertCard.className = `alert-card follow-special-alert gift-${activeGiftAnim}`;
      if (alertQtyBadge) {
        alertQtyBadge.style.display = 'inline-flex';
        alertQtyBadge.textContent = '➕ NEW FOLLOWER';
      }
      if (alertIcon) alertIcon.textContent = '✨';
      if (alertTitle) alertTitle.textContent = followMediaCfg.title || '✨ FOLLOWER BARU BERGABUNG!';
      if (alertUser) alertUser.textContent = userName;
      if (alertAmount) {
        alertAmount.textContent = formatAlertTemplate(
          followMediaCfg.messageTemplate || 'Selamat datang {user}! Terima kasih sudah follow!',
          userName,
          1,
          'Follow',
          'Follow',
          platFull
        );
      }

      showReactionMedia(followMediaCfg.mediaUrl);
      triggerObsEventSound('follow', null, true, event?.platform);

      if (alertContainer) alertContainer.classList.add('show');
      finishCurrentAlertAndNext((Number(followMediaCfg.durationSec) || 4.5) * 1000);
      return;
    }

    // 2B. SUBSCRIBER / MEMBERSHIP BARU (YT Membership / Twitch Sub / TikTok Sub — Sesuai Antrian + GIF / Video Sendiri)
    if (item.type === 'subscribe') {
      const { event } = item;
      const subMediaCfg = serverAlertMedia?.subscribe || serverAlertMedia?.follow || {};
      const userName = event.user?.nickname || event.user?.username || 'Subscriber Baru';
      const platFull = (PLATFORM_LABELS[event.platform] || PLATFORM_LABELS.tiktok).full;
      const subBadgeLabel = event.platform === 'youtube'
        ? '🌟 YOUTUBE MEMBER'
        : event.platform === 'twitch'
          ? '🌟 TWITCH SUBSCRIBER'
          : '🌟 TIKTOK SUPER FAN / SUB';

      if (subMediaCfg.enabled === false) {
        triggerObsEventSound('subscribe', null, true, event?.platform);
        isAlertPlaying = false;
        processAlertQueue();
        return;
      }

      if (alertCard) alertCard.className = `alert-card subscribe-special-alert gift-${activeGiftAnim} is-megah`;
      if (alertQtyBadge) {
        alertQtyBadge.style.display = 'inline-flex';
        alertQtyBadge.textContent = subBadgeLabel;
      }
      if (alertIcon) alertIcon.textContent = '🌟';
      if (alertTitle) alertTitle.textContent = subMediaCfg.title || '🌟 SUBSCRIBER / MEMBER BARU!';
      if (alertUser) alertUser.textContent = userName;
      if (alertAmount) {
        alertAmount.textContent = formatAlertTemplate(
          subMediaCfg.messageTemplate || 'Terima kasih {user} telah berlangganan di {platform}!',
          userName,
          1,
          'Subscribe',
          event.content?.text || `Subscriber ${platFull}`,
          platFull
        );
      }

      showReactionMedia(subMediaCfg.mediaUrl);
      triggerObsEventSound('subscribe', null, true, event?.platform);

      if (alertContainer) alertContainer.classList.add('show');
      finishCurrentAlertAndNext((Number(subMediaCfg.durationSec) || 5.5) * 1000);
      return;
    }

    // 3. DEFAULT GIFT / DONASI INDONESIA / SUPERCHAT (Megah + Jumlah Gift + GIF / Video + Sesuai Antrian)
    const { event } = item;
    const isGift = event.type === 'gift';
    const giftMediaCfg = serverAlertMedia?.defaultGift || {};
    const giftObj = event.content?.gift || {};
    const scObj = event.content?.superchat || {};
    const count = Number(giftObj.count || scObj.quantity || 1);
    const userName = event.user?.nickname || 'Sultan Dermawan';

    const amountSummary = isGift
      ? `${count}x ${giftObj.name || 'Gift'} (${Number(giftObj.diamonds || 1).toLocaleString()} Coins)`
      : `${scObj.amount || 'Donasi'} via ${scObj.providerLabel || 'SuperChat'}`;

    const testGiftStyle = event.custom?.giftAnim || (isGift ? event.custom?.style : null);
    const chosenGiftAnim = (testGiftStyle && VALID_GIFT_STYLES.includes(testGiftStyle)) ? testGiftStyle : activeGiftAnim;

    if (alertCard) alertCard.className = `alert-card gift-${chosenGiftAnim} is-megah`;
    if (alertQtyBadge) {
      alertQtyBadge.style.display = 'inline-flex';
      alertQtyBadge.textContent = isGift
        ? `🎁 JUMLAH GIFT: x${count} ${(giftObj.name || 'GIFT').toUpperCase()}`
        : `💰 ${(scObj.providerLabel || 'DONASI').toUpperCase()} • ${scObj.amount || ''}`;
    }
    if (alertIcon) alertIcon.textContent = isGift ? '👑' : '💰';
    if (alertTitle) {
      alertTitle.textContent = isGift
        ? (giftMediaCfg.title || '👑 SULTAN GIFT DITERIMA!')
        : `💰 DONASI ${(scObj.providerLabel || 'SUPER CHAT').toUpperCase()}!`;
    }
    if (alertUser) alertUser.textContent = userName;
    if (alertAmount) {
      if (!isGift && event.content?.text) {
        alertAmount.textContent = `${scObj.amount || ''} — "${event.content.text}"`;
      } else {
        alertAmount.textContent = formatAlertTemplate(
          giftMediaCfg.messageTemplate || '{user} mengirim {amount}!',
          userName,
          count,
          giftObj.name || 'Gift',
          amountSummary
        );
      }
    }

    if (giftMediaCfg.enabled !== false) {
      showReactionMedia(giftMediaCfg.mediaUrl || giftObj.icon);
    } else {
      hideReactionMedia();
    }

    triggerObsEventSound('gift', null, true, event?.platform);

    if (alertContainer) alertContainer.classList.add('show');
    finishCurrentAlertAndNext((Number(giftMediaCfg.durationSec) || 5.5) * 1000);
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
