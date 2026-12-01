/**
 * Vexora Stream - Rules, Goals, Commands, Audio/Customizer & Persistent Leaderboard Manager (v1.1.0)
 * Dilengkapi Non-Blocking Debounced Async Disk I/O + Sync Exit Flush & Precompiled Profanity RegExp.
 */

const fs = require('fs');
const path = require('path');

const dataDir = process.env.VEXORA_DATA_DIR || path.join(__dirname, '../data');
const CONFIG_PATH = path.join(dataDir, 'streamConfig.json');
const LEADERBOARD_PATH = path.join(dataDir, 'sessionLeaderboard.json');
const UPLOADS_DIR = path.join(dataDir, 'uploads');

try {
  if (!dataDir.includes('app.asar')) {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
} catch (_) {}

function escapeRegExp(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

class RulesManager {
  constructor() {
    const defaultPlats = { tiktok: true, youtube: true, twitch: true, donation: true };
    const defaultStreamPlats = { tiktok: true, youtube: true, twitch: true };

    this.config = {
      activePlatforms: { ...defaultStreamPlats },

      followSubSources: {
        tiktokFollow: true,      // 🎵 TikTok Follower Baru (Gratis)
        tiktokSub: true,         // ⭐ TikTok Subscribe / Super Fan
        youtubeMembership: true, // ▶️ YouTube Subscribe / Membership
        twitchSub: true          // 💜 Twitch Subscribe / Resub / Gift Sub
      },

      giftRules: [
        {
          id: 'rule_rose',
          name: 'Rose Reaction',
          giftTrigger: 'Rose',
          minCoins: 1,
          soundEffect: 'chime',
          mediaUrl: 'https://media.giphy.com/media/26AHONQ79FdWZhAI0/giphy.gif',
          alertText: '{user} mengirim {count}x Rose! Mawar cantik untuk live stream!',
          duration: 4,
          enabled: true,
          platforms: { ...defaultPlats }
        },
        {
          id: 'rule_paus',
          name: 'Paus Menyelam / Big Gift',
          giftTrigger: 'Paus',
          minCoins: 500,
          soundEffect: 'fanfare',
          mediaUrl: 'https://media.giphy.com/media/FaKV1cVKlVRxC/giphy.gif',
          alertText: '🚨 SULTAN ALERT! {user} mengirim {gift}! Terima kasih banyak!',
          duration: 7,
          enabled: true,
          platforms: { ...defaultPlats }
        },
        {
          id: 'rule_superchat',
          name: 'YouTube Super Chat & Donasi',
          giftTrigger: 'superchat',
          minCoins: 1,
          soundEffect: 'siren',
          mediaUrl: 'https://media.giphy.com/media/5GoVLqeAOo6PK/giphy.gif',
          alertText: '💰 DONASI DITERIMA! {user} mengirim {amount}!',
          duration: 6,
          enabled: true,
          platforms: { ...defaultPlats }
        }
      ],

      goals: {
        giftGoal: { enabled: true, title: 'Target Koin Live', current: 0, target: 1000, unit: 'Coins' },
        donationGoal: { enabled: true, title: 'Target Donasi Saweran', current: 0, target: 500000, unit: 'IDR' },
        likeGoal: { enabled: true, title: 'Target Likes', current: 0, target: 5000, unit: 'Likes' },
        followerGoal: { enabled: false, title: 'Target Follower Baru', current: 0, target: 50, unit: 'Followers' }
      },

      commands: [
        {
          id: 'cmd_discord',
          trigger: '!discord',
          actionType: 'banner',
          response: 'Gabung ke Komunitas Discord kita di: discord.gg/vexorastream',
          cooldownSec: 5,
          enabled: true,
          platforms: { ...defaultStreamPlats }
        },
        {
          id: 'cmd_sosmed',
          trigger: '!sosmed',
          actionType: 'banner',
          response: 'Follow TikTok, YouTube & Twitch kita ya guys! Jangan lupa bantu share!',
          cooldownSec: 5,
          enabled: true,
          platforms: { ...defaultStreamPlats }
        },
        {
          id: 'cmd_rules',
          trigger: '!rules',
          actionType: 'banner',
          response: 'Aturan Live: Saling menghormati, no SARA, no spam, santai dan nikmati!',
          cooldownSec: 5,
          enabled: true,
          platforms: { ...defaultStreamPlats }
        }
      ],

      moderation: {
        bannedWords: ['kasar', 'anjing', 'babi', 'tolol', 'spamlink'],
        cooldownSeconds: 3,
        autoFilterProfanity: true,
        ttsMinCoins: 0
      },

      overlayTheme: {
        stylePreset: 'cyber',
        chatPosition: 'bottom-left',
        fontSize: '14px',
        opacity: 0.9,
        showPlatformBadge: true,
        showGoals: true,
        showLeaderboard: true,
        chatFadeDelaySec: 20
      },

      // Integrasi Donasi Indonesia
      donations: {
        saweriaStreamKey: '',
        webhookToken: '',
        coinRateIdr: 100, // Rp 100 = 1 Koin
        ttsEnabled: true
      },

      // Kontrol Suara Manual, Audio Privat Streamer & Media Alert (.gif/.webm/.mp4)
      soundAlerts: {
        audioOutputDeviceId: 'default',
        strictQueue: true,
        audioDedupV2: true,
        followerMediaUrl: '',
        defaultGiftMediaUrl: '',
        events: {
          join:      { enabled: true,  preset: 'soft_pop',      customUrl: '', volume: 60, cooldownSec: 4, target: 'streamer_only', platforms: { tiktok: true, youtube: true, twitch: true } },
          share:     { enabled: true,  preset: 'emerald_bell',  customUrl: '', volume: 75, cooldownSec: 3, target: 'streamer_only', platforms: { tiktok: true, youtube: true, twitch: true } },
          chat:      { enabled: false, preset: 'cyber_blip',    customUrl: '', volume: 50, cooldownSec: 2, target: 'streamer_only', platforms: { tiktok: true, youtube: true, twitch: true } },
          follow:    { enabled: true,  preset: 'level_up',      customUrl: '', volume: 85, cooldownSec: 2, target: 'auto_single',   platforms: { tiktok: true, youtube: true, twitch: true } },
          subscribe: { enabled: true,  preset: 'royal_fanfare', customUrl: '', volume: 90, cooldownSec: 0, target: 'auto_single',   platforms: { tiktok: true, youtube: true, twitch: true } },
          gift:      { enabled: true,  preset: 'royal_fanfare', customUrl: '', volume: 90, cooldownSec: 0, target: 'auto_single',   platforms: { tiktok: true, youtube: true, twitch: true, donation: true } }
        }
      },

      // Full Customizer Chat Box Overlay & Preset Streamer Besar
      chatCustomizer: {
        preset: 'default', // 'default' | 'polos-transparan' | 'polos-putih' | 'soft-pill' | 'custom'
        layout: 'stacked', // 'inline' | 'stacked'
        bgColor: '#0e1118',
        bgOpacity: 88,
        borderOpacity: 16,
        borderRadius: 18,
        fontFamily: 'Plus Jakarta Sans',
        fontSize: 13,
        fontWeight: 600,
        textShadowMode: 'soft', // 'none' | 'soft' | 'pro-stroke' | 'neon-glow'
        nameColorMode: 'unique', // 'unique' | 'platform' | 'custom'
        customNameColor: '#38bdf8',
        showAvatar: true,
        showBadges: true,
        plainEvents: false,
        maxLines: 7,
        autoHideSec: 18
      },

      alertMedia: {
        follow: {
          enabled: true,
          showMedia: true,
          mediaUrl: 'https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif',
          title: '✨ FOLLOWER BARU BERGABUNG!',
          messageTemplate: 'Selamat datang {user}! Terima kasih sudah follow!',
          durationSec: 4.5,
          platforms: { tiktok: true, youtube: true, twitch: true }
        },
        subscribe: {
          enabled: true,
          showMedia: true,
          mediaUrl: 'https://media.giphy.com/media/26tOZ42Mg6pbTUPHW/giphy.gif',
          title: '🌟 SUBSCRIBER / MEMBER BARU!',
          messageTemplate: 'Terima kasih {user} telah berlangganan di {platform}!',
          durationSec: 5.5,
          platforms: { tiktok: true, youtube: true, twitch: true }
        },
        defaultGift: {
          enabled: true,
          showMedia: true,
          mediaUrl: 'https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif',
          title: '👑 SULTAN GIFT & DONASI!',
          messageTemplate: '{user} memberikan {amount}!',
          durationSec: 5.5,
          platforms: { tiktok: true, youtube: true, twitch: true, donation: true }
        }
      },

      // Full Customizer untuk Gift Alert & Follow/Subscribe Alert (Bisa Polos Transparan / Tanpa GIF / Hanya Teks!)
      giftAlertCustom: {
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
      },

      followAlertCustom: {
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
      },

      customUploads: {
        sounds: [],
        media: []
      },

      chatOverlayCustom: {
        enabled: false,
        useThemeCard: true,
        preset: 'popup-card',
        layout: 'inline',
        align: 'left',
        fitContent: true,
        bgEnabled: false,
        bgColor: '#0b0e16',
        bgOpacity: 55,
        glassBlur: false,
        borderEnabled: false,
        borderColor: '#ffffff',
        borderOpacity: 20,
        borderWidth: 1,
        borderRadius: 12,
        paddingY: 4,
        paddingX: 8,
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
        showFollowShareInChat: true,
        showJoinInChat: false,
        followChatDefaultV2: true,
        itemGap: 5,
        maxMessages: 12,
        fadeOutSec: 0,
        platforms: { tiktok: true, youtube: true, twitch: true }
      },

      ecoMode: false,
      engineActive: true,
      ttsSettings: {
        enabled: true,
        voice: 'Gadis (Wanita Lembut)',
        platforms: { tiktok: true, youtube: true, twitch: true, donation: true }
      },

      // Jendela Chat Melayang 1-Monitor (Ala TikTok LIVE Studio In-Game Overlay)
      floatingHud: {
        bgOpacity: 55,           // 0..95% (0% = Polos Transparan Murni, 55% = TikTok Studio Gelap)
        fontSize: 13,            // 11..18px
        showStats: true,         // Tampilkan baris Live Viewers, Likes, & Coins di atas
        showGiftStrip: true,     // Tampilkan strip highlight Gift & Saweran terbaru
        showJoin: false,         // Sembunyikan "joined/mampir" secara default agar chat tetap fokus
        autoFadeSec: 0,          // 0 = tetap di daftar, >0 = pudar setelah X detik
        positionPreset: 'top-right', // 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
        width: 350,
        height: 460,
        platforms: { tiktok: true, youtube: true, twitch: true, donation: true }
      },

      widgetConfigs: {
        chat_box:      { status: true,  selectedTheme: 'popup-card',       scale: 100, animation: 'popup-bounce',    platforms: { tiktok: true, youtube: true, twitch: true } },
        dock_chat:     { status: true,  selectedTheme: 'cyber-terminal',   scale: 100, animation: 'speed-whip',      platforms: { tiktok: true, youtube: true, twitch: true } },
        spotlight_pin: { status: true,  selectedTheme: 'dynamic-island',   scale: 105, animation: '3d-flip',         platforms: { tiktok: true, youtube: true, twitch: true } },
        gift_alert:    { status: true,  selectedTheme: 'sultan-crown',     scale: 100, animation: 'meteor-slam',     platforms: { tiktok: true, youtube: true, twitch: true, donation: true } },
        follow_alert:  { status: true,  selectedTheme: 'achievement-pill', scale: 100, animation: 'speed-whip',      platforms: { tiktok: true, youtube: true, twitch: true } },
        like_float:    { status: true,  selectedTheme: 'heart-fountain',   scale: 100, animation: 'popup-bounce',    platforms: { tiktok: true, youtube: true, twitch: true } },
        goal_bar:      { status: true,  selectedTheme: 'liquid-aurora',    scale: 100, animation: 'hologram-glitch', platforms: { tiktok: true, youtube: true, twitch: true, donation: true } },
        viewer_hud:    { status: true,  selectedTheme: 'viewer-visits',    scale: 100, animation: '3d-flip',         platforms: { tiktok: true, youtube: true, twitch: true } },
        gift_rank:     { status: false, selectedTheme: 'prestige-carbon',  scale: 100, animation: 'vortex-spin',     topLimit: 5, platforms: { tiktok: true, youtube: true, twitch: true } },
        donation_rank: { status: false, selectedTheme: 'liquid-aurora',    scale: 100, animation: 'popup-bounce',    topLimit: 5, platforms: { tiktok: true, youtube: true, twitch: true, donation: true } },
        like_rank:     { status: false, selectedTheme: 'broadcast-pro',    scale: 100, animation: 'speed-whip',      topLimit: 5, platforms: { tiktok: true, youtube: true, twitch: true } }
      },

      apiKeys: {
        eulerStream: process.env.SIGN_API_KEY || ''
      }
    };

    this.leaderboard = {
      topGifters: {},
      topDonors: {},
      topLikers: {}
    };

    this.commandCooldowns = new Map();
    this.profanityRegex = null;
    this.configDirty = false;
    this.leaderboardDirty = false;
    this.configWriteTimer = null;
    this.lbWriteTimer = null;

    this.loadFromDisk();
    this.compileProfanityRegex();

    // Sync flush saat proses keluar agar tidak ada data hilang
    process.on('exit', () => {
      this.flushSync();
    });
  }

  getDataDir() {
    return dataDir;
  }

  getUploadsDir() {
    return UPLOADS_DIR;
  }

  compileProfanityRegex() {
    const words = (this.config?.moderation?.bannedWords || [])
      .map((w) => String(w || '').trim())
      .filter(Boolean)
      .map(escapeRegExp);

    if (words.length === 0) {
      this.profanityRegex = null;
      return;
    }
    try {
      this.profanityRegex = new RegExp(`(${words.join('|')})`, 'gi');
    } catch (_) {
      this.profanityRegex = null;
    }
  }

  loadFromDisk() {
    try {
      if (fs.existsSync(CONFIG_PATH)) {
        const raw = fs.readFileSync(CONFIG_PATH, 'utf8');
        const parsed = JSON.parse(raw);
          this.config = {
            ...this.config,
            ...parsed,
            activePlatforms: { ...this.config.activePlatforms, ...(parsed.activePlatforms || {}) },
            followSubSources: { ...this.config.followSubSources, ...(parsed.followSubSources || {}) },
            goals: {
              ...this.config.goals,
              ...(parsed.goals || {})
            },
            donations: { ...this.config.donations, ...(parsed.donations || {}) },
            alertMedia: {
              follow: {
                ...this.config.alertMedia.follow,
                ...(parsed.alertMedia?.follow || {}),
                platforms: { ...this.config.alertMedia.follow.platforms, ...(parsed.alertMedia?.follow?.platforms || {}) }
              },
              subscribe: {
                ...this.config.alertMedia.subscribe,
                ...(parsed.alertMedia?.subscribe || {}),
                platforms: { ...this.config.alertMedia.subscribe.platforms, ...(parsed.alertMedia?.subscribe?.platforms || {}) }
              },
              defaultGift: {
                ...this.config.alertMedia.defaultGift,
                ...(parsed.alertMedia?.defaultGift || {}),
                platforms: { ...this.config.alertMedia.defaultGift.platforms, ...(parsed.alertMedia?.defaultGift?.platforms || {}) }
              }
            },
            customUploads: {
              sounds: Array.isArray(parsed.customUploads?.sounds) ? parsed.customUploads.sounds : [],
              media: Array.isArray(parsed.customUploads?.media) ? parsed.customUploads.media : []
            },
            soundAlerts: {
              ...this.config.soundAlerts,
              ...(parsed.soundAlerts || {}),
              audioDedupV2: true,
              events: Object.keys(this.config.soundAlerts.events).reduce((acc, evK) => {
                const loadedSlot = parsed.soundAlerts?.events?.[evK] || {};
                const shouldMigrateBoth =
                  !parsed.soundAlerts?.audioDedupV2 &&
                  ['follow', 'subscribe', 'gift'].includes(evK) &&
                  loadedSlot.target === 'both';
                acc[evK] = {
                  ...this.config.soundAlerts.events[evK],
                  ...loadedSlot,
                  ...(shouldMigrateBoth ? { target: 'auto_single' } : {}),
                  platforms: {
                    ...this.config.soundAlerts.events[evK].platforms,
                    ...(loadedSlot.platforms || {})
                  }
                };
                return acc;
              }, {})
            },
            ttsSettings: {
              ...this.config.ttsSettings,
              ...(parsed.ttsSettings || {}),
              platforms: { ...this.config.ttsSettings.platforms, ...(parsed.ttsSettings?.platforms || {}) }
            },
            floatingHud: {
              ...this.config.floatingHud,
              ...(parsed.floatingHud || {}),
              platforms: { ...this.config.floatingHud.platforms, ...(parsed.floatingHud?.platforms || {}) }
            },
            giftAlertCustom: { ...this.config.giftAlertCustom, ...(parsed.giftAlertCustom || {}) },
            followAlertCustom: { ...this.config.followAlertCustom, ...(parsed.followAlertCustom || {}) },
            chatCustomizer: { ...this.config.chatCustomizer, ...(parsed.chatCustomizer || {}) },
            chatOverlayCustom: {
              ...this.config.chatOverlayCustom,
              ...(parsed.chatOverlayCustom || {}),
              ...(parsed.chatOverlayCustom && !parsed.chatOverlayCustom.followChatDefaultV2 && !parsed.chatOverlayCustom.enabled
                ? { showFollowShareInChat: true, followChatDefaultV2: true }
                : { followChatDefaultV2: true }),
              platforms: { ...this.config.chatOverlayCustom.platforms, ...(parsed.chatOverlayCustom?.platforms || {}) }
            },
            widgetConfigs: Object.keys(this.config.widgetConfigs).reduce((acc, wK) => {
              acc[wK] = {
                ...this.config.widgetConfigs[wK],
                ...(parsed.widgetConfigs?.[wK] || {}),
                platforms: {
                  ...this.config.widgetConfigs[wK].platforms,
                  ...(parsed.widgetConfigs?.[wK]?.platforms || {})
                }
              };
              return acc;
            }, {})
          };
      }
    } catch (err) {
      console.warn('Gagal memuat config dari disk, memakai default:', err.message);
    }

    try {
      if (fs.existsSync(LEADERBOARD_PATH)) {
        const lbRaw = fs.readFileSync(LEADERBOARD_PATH, 'utf8');
        const lbParsed = JSON.parse(lbRaw);
        if (lbParsed && typeof lbParsed === 'object') {
          this.leaderboard = {
            topGifters: lbParsed.topGifters || {},
            topDonors: lbParsed.topDonors || {},
            topLikers: lbParsed.topLikers || {}
          };
        }
      }
    } catch (err) {
      console.warn('Gagal memuat sessionLeaderboard dari disk:', err.message);
    }
  }

  saveToDisk() {
    if (CONFIG_PATH.includes('app.asar')) return;
    this.configDirty = true;
    if (this.configWriteTimer) clearTimeout(this.configWriteTimer);
    this.configWriteTimer = setTimeout(async () => {
      this.configWriteTimer = null;
      if (!this.configDirty) return;
      this.configDirty = false;
      try {
        await fs.promises.writeFile(CONFIG_PATH, JSON.stringify(this.config, null, 2), 'utf8');
      } catch (err) {
        console.error('Gagal menyimpan config ke disk:', err.message);
      }
    }, 350);
  }

  saveLeaderboardToDisk() {
    if (LEADERBOARD_PATH.includes('app.asar')) return;
    this.leaderboardDirty = true;
    if (this.lbWriteTimer) clearTimeout(this.lbWriteTimer);
    this.lbWriteTimer = setTimeout(async () => {
      this.lbWriteTimer = null;
      if (!this.leaderboardDirty) return;
      this.leaderboardDirty = false;
      try {
        await fs.promises.writeFile(LEADERBOARD_PATH, JSON.stringify(this.leaderboard, null, 2), 'utf8');
      } catch (err) {
        console.error('Gagal menyimpan sessionLeaderboard ke disk:', err.message);
      }
    }, 600);
  }

  flushSync() {
    try {
      if (this.configDirty && !CONFIG_PATH.includes('app.asar')) {
        fs.writeFileSync(CONFIG_PATH, JSON.stringify(this.config, null, 2), 'utf8');
        this.configDirty = false;
      }
      if (this.leaderboardDirty && !LEADERBOARD_PATH.includes('app.asar')) {
        fs.writeFileSync(LEADERBOARD_PATH, JSON.stringify(this.leaderboard, null, 2), 'utf8');
        this.leaderboardDirty = false;
      }
    } catch (_) {}
  }

  getConfig() {
    return this.config;
  }

  normalizePlatformKey(rawPlat) {
    const p = String(rawPlat || '').toLowerCase();
    if (!p || p === 'host') return 'host';
    if (['saweria', 'sociabuzz', 'trakteer', 'bagibagi', 'tako', 'karyakarsa', 'donation'].includes(p)) {
      return 'donation';
    }
    return p;
  }

  isPlatformEnabledForSetting(rawPlat, settingPlatforms) {
    const key = this.normalizePlatformKey(rawPlat);
    if (key === 'host') return true;
    if (['tiktok', 'youtube', 'twitch'].includes(key) && this.config.activePlatforms?.[key] === false) {
      return false;
    }
    if (settingPlatforms && settingPlatforms[key] === false) {
      return false;
    }
    return true;
  }

  updateConfig(newConfig) {
    const merged = { ...this.config, ...newConfig };
    if (newConfig.activePlatforms) {
      merged.activePlatforms = { ...this.config.activePlatforms, ...newConfig.activePlatforms };
    }
    if (newConfig.followSubSources) {
      merged.followSubSources = { ...this.config.followSubSources, ...newConfig.followSubSources };
    }
    if (newConfig.donations) merged.donations = { ...this.config.donations, ...newConfig.donations };
    if (newConfig.ttsSettings) {
      merged.ttsSettings = {
        ...this.config.ttsSettings,
        ...newConfig.ttsSettings,
        platforms: { ...this.config.ttsSettings?.platforms, ...(newConfig.ttsSettings.platforms || {}) }
      };
    }
    if (newConfig.floatingHud) {
      merged.floatingHud = {
        ...this.config.floatingHud,
        ...newConfig.floatingHud,
        platforms: { ...this.config.floatingHud?.platforms, ...(newConfig.floatingHud.platforms || {}) }
      };
    }
    if (newConfig.alertMedia) {
      merged.alertMedia = {
        follow: {
          ...this.config.alertMedia.follow,
          ...(newConfig.alertMedia.follow || {}),
          platforms: { ...this.config.alertMedia.follow.platforms, ...(newConfig.alertMedia.follow?.platforms || {}) }
        },
        subscribe: {
          ...this.config.alertMedia.subscribe,
          ...(newConfig.alertMedia.subscribe || {}),
          platforms: { ...this.config.alertMedia.subscribe.platforms, ...(newConfig.alertMedia.subscribe?.platforms || {}) }
        },
        defaultGift: {
          ...this.config.alertMedia.defaultGift,
          ...(newConfig.alertMedia.defaultGift || {}),
          platforms: { ...this.config.alertMedia.defaultGift.platforms, ...(newConfig.alertMedia.defaultGift?.platforms || {}) }
        }
      };
    }
    if (newConfig.soundAlerts) {
      merged.soundAlerts = {
        ...this.config.soundAlerts,
        ...newConfig.soundAlerts,
        events: Object.keys({ ...this.config.soundAlerts.events, ...(newConfig.soundAlerts.events || {}) }).reduce((acc, evK) => {
          acc[evK] = {
            ...(this.config.soundAlerts.events[evK] || {}),
            ...(newConfig.soundAlerts.events?.[evK] || {}),
            platforms: {
              ...(this.config.soundAlerts.events[evK]?.platforms || { tiktok: true, youtube: true, twitch: true }),
              ...(newConfig.soundAlerts.events?.[evK]?.platforms || {})
            }
          };
          return acc;
        }, {})
      };
    }
    if (newConfig.chatCustomizer) {
      merged.chatCustomizer = { ...this.config.chatCustomizer, ...newConfig.chatCustomizer };
    }
    if (newConfig.giftAlertCustom) {
      merged.giftAlertCustom = { ...this.config.giftAlertCustom, ...newConfig.giftAlertCustom };
    }
    if (newConfig.followAlertCustom) {
      merged.followAlertCustom = { ...this.config.followAlertCustom, ...newConfig.followAlertCustom };
    }
    if (newConfig.chatOverlayCustom) {
      merged.chatOverlayCustom = {
        ...this.config.chatOverlayCustom,
        ...newConfig.chatOverlayCustom,
        platforms: {
          ...this.config.chatOverlayCustom?.platforms,
          ...(newConfig.chatOverlayCustom.platforms || {})
        }
      };
    }
    if (newConfig.widgetConfigs) {
      merged.widgetConfigs = Object.keys({ ...this.config.widgetConfigs, ...newConfig.widgetConfigs }).reduce((acc, wK) => {
        acc[wK] = {
          ...(this.config.widgetConfigs[wK] || {}),
          ...(newConfig.widgetConfigs[wK] || {}),
          platforms: {
            ...(this.config.widgetConfigs[wK]?.platforms || { tiktok: true, youtube: true, twitch: true }),
            ...(newConfig.widgetConfigs[wK]?.platforms || {})
          }
        };
        return acc;
      }, {});
    }
    this.config = merged;
    if (newConfig.moderation) {
      this.compileProfanityRegex();
    }
    this.saveToDisk();
    return this.config;
  }

  // --- Multi Gift Rules ---
  addRule(rule) {
    rule.id = `rule_${Date.now()}`;
    rule.enabled = rule.enabled !== false;
    rule.showMedia = rule.showMedia !== false;
    rule.platforms = {
      tiktok: true,
      youtube: true,
      twitch: true,
      donation: true,
      ...(rule.platforms || {})
    };
    this.config.giftRules.push(rule);
    this.saveToDisk();
    return rule;
  }

  deleteRule(id) {
    this.config.giftRules = this.config.giftRules.filter((r) => r.id !== id);
    this.saveToDisk();
    return true;
  }

  updateRule(id, updatedRule) {
    const idx = this.config.giftRules.findIndex((r) => r.id === id);
    if (idx !== -1) {
      this.config.giftRules[idx] = {
        ...this.config.giftRules[idx],
        ...updatedRule,
        platforms: {
          tiktok: true,
          youtube: true,
          twitch: true,
          donation: true,
          ...(this.config.giftRules[idx].platforms || {}),
          ...(updatedRule?.platforms || {})
        }
      };
      this.saveToDisk();
      return this.config.giftRules[idx];
    }
    return null;
  }

  matchGiftRule(event) {
    if (event.type !== 'gift' && event.type !== 'superchat' && event.type !== 'donation') return null;

    for (const rule of this.config.giftRules) {
      if (!rule.enabled) continue;
      if (!this.isPlatformEnabledForSetting(event.platform, rule.platforms)) continue;
      const trig = String(rule.giftTrigger || '').toLowerCase();

      if (event.type === 'gift') {
        const giftName = event.content?.gift?.name || '';
        const diamonds = event.content?.gift?.diamonds || 0;
        const matchName =
          trig === '*' || giftName.toLowerCase().includes(trig) || trig === 'gift';
        const matchCoins = diamonds >= (rule.minCoins || 0);
        if (matchName && matchCoins) return rule;
      } else if (event.type === 'superchat' || event.type === 'donation') {
        const coins = event.content?.gift?.diamonds || 100;
        if (
          (trig === 'superchat' || trig === 'donation' || trig === 'donasi' || trig === '*' || trig === event.platform) &&
          coins >= (rule.minCoins || 0)
        ) {
          return rule;
        }
      }
    }
    return null;
  }

  // --- Commands ---
  addCommand(cmd) {
    cmd.id = `cmd_${Date.now()}`;
    cmd.trigger = cmd.trigger.startsWith('!') ? cmd.trigger : `!${cmd.trigger}`;
    cmd.enabled = cmd.enabled !== false;
    cmd.cooldownSec = Number(cmd.cooldownSec) || 5;
    cmd.platforms = {
      tiktok: true,
      youtube: true,
      twitch: true,
      ...(cmd.platforms || {})
    };
    this.config.commands.push(cmd);
    this.saveToDisk();
    return cmd;
  }

  updateCommand(id, updatedCmd) {
    const idx = this.config.commands.findIndex((c) => c.id === id);
    if (idx !== -1) {
      this.config.commands[idx] = {
        ...this.config.commands[idx],
        ...updatedCmd,
        platforms: {
          tiktok: true,
          youtube: true,
          twitch: true,
          ...(this.config.commands[idx].platforms || {}),
          ...(updatedCmd?.platforms || {})
        }
      };
      this.saveToDisk();
      return this.config.commands[idx];
    }
    return null;
  }

  deleteCommand(id) {
    this.config.commands = this.config.commands.filter((c) => c.id !== id);
    this.saveToDisk();
    return true;
  }

  matchCommand(text, platform = 'host') {
    const cleanText = String(text || '').trim().toLowerCase();
    if (!cleanText.startsWith('!')) return null;
    const now = Date.now();

    for (const cmd of this.config.commands) {
      if (!cmd.enabled) continue;
      if (!this.isPlatformEnabledForSetting(platform, cmd.platforms)) continue;
      const trig = cmd.trigger.toLowerCase();

      if (cleanText === trig || cleanText.startsWith(`${trig} `)) {
        const lastTriggered = this.commandCooldowns.get(trig) || 0;
        const cooldownMs = (cmd.cooldownSec || 5) * 1000;

        if (now - lastTriggered < cooldownMs) {
          return { command: cmd, onCooldown: true };
        }

        this.commandCooldowns.set(trig, now);
        return { command: cmd, onCooldown: false };
      }
    }
    return null;
  }

  // --- Precompiled Profanity Filter ---
  filterProfanity(text) {
    if (!this.config.moderation.autoFilterProfanity || !this.profanityRegex) return text;
    return String(text || '').replace(this.profanityRegex, '***');
  }

  // --- Custom Uploads Library (Sounds & Media) ---
  addCustomUpload(kind, item) {
    const bucket = kind === 'sound' ? 'sounds' : 'media';
    if (!this.config.customUploads) this.config.customUploads = { sounds: [], media: [] };
    if (!Array.isArray(this.config.customUploads[bucket])) this.config.customUploads[bucket] = [];
    this.config.customUploads[bucket].push(item);
    this.saveToDisk();
    return item;
  }

  deleteCustomUpload(kind, id) {
    const bucket = kind === 'sound' ? 'sounds' : 'media';
    const list = this.config.customUploads?.[bucket] || [];
    const found = list.find((x) => x.id === id);
    if (found) {
      this.config.customUploads[bucket] = list.filter((x) => x.id !== id);
      if (found.filename) {
        const fileOnDisk = path.join(UPLOADS_DIR, found.filename);
        try {
          if (fs.existsSync(fileOnDisk)) fs.unlinkSync(fileOnDisk);
        } catch (_) {}
      }
      this.saveToDisk();
      return true;
    }
    return false;
  }

  // --- Goals Update (Dipisahkan murni: Gift Koin, Donasi Saweran Rp, & Tap-Tap Likes) ---
  trackEventForGoals(event) {
    let changed = false;
    if (event.type === 'gift') {
      const g = event.content?.gift || {};
      const coins = Math.max(1, (Number(g.diamonds) || 1) * (Number(g.count) || 1));
      this.config.goals.giftGoal.current += coins;
      changed = true;
    } else if (event.type === 'donation' || event.type === 'superchat') {
      const rawIdr =
        Number(event.content?.superchat?.rawIdr) ||
        Number(event.content?.donation?.amount) ||
        Number(String(event.content?.superchat?.amount || '').replace(/[^0-9]/g, '')) ||
        50000;
      if (!this.config.goals.donationGoal) {
        this.config.goals.donationGoal = { enabled: true, title: 'Target Donasi Saweran', current: 0, target: 500000, unit: 'IDR' };
      }
      this.config.goals.donationGoal.current += rawIdr;
      changed = true;
    } else if (event.type === 'like') {
      const likes = event.content?.likeCount || 1;
      this.config.goals.likeGoal.current += likes;
      changed = true;
    } else if (event.type === 'follow' || event.type === 'subscribe' || event.type === 'membership') {
      this.config.goals.followerGoal.current += 1;
      changed = true;
    }
    if (changed) this.saveToDisk();
    return changed;
  }

  updateGoal(type, target, current, reset) {
    if (!this.config.goals[type] && type === 'donationGoal') {
      this.config.goals.donationGoal = { enabled: true, title: 'Target Donasi Saweran', current: 0, target: 500000, unit: 'IDR' };
    }
    if (this.config.goals[type]) {
      if (target !== undefined) this.config.goals[type].target = Number(target);
      if (reset === true) this.config.goals[type].current = 0;
      else if (current !== undefined) this.config.goals[type].current = Number(current);
      this.saveToDisk();
      return this.config.goals[type];
    }
    return null;
  }

  // --- Persistent 3-Leaderboard Tracking (Gift Coins, Donasi Rp, & Tap-Tap Likes) ---
  trackLeaderboard(event) {
    const userId = event.user?.username || event.user?.id;
    if (!userId) return false;

    if (event.type === 'gift') {
      const g = event.content?.gift || {};
      const coins = Math.max(1, (Number(g.diamonds) || 1) * (Number(g.count) || 1));
      if (!this.leaderboard.topGifters[userId]) {
        this.leaderboard.topGifters[userId] = {
          username: userId,
          nickname: event.user?.nickname || userId,
          avatar: event.user?.avatar || '',
          platform: event.platform,
          diamonds: 0
        };
      }
      this.leaderboard.topGifters[userId].diamonds += coins;
      this.saveLeaderboardToDisk();
      return true;
    }

    if (event.type === 'donation' || event.type === 'superchat') {
      const rawIdr =
        Number(event.content?.superchat?.rawIdr) ||
        Number(event.content?.donation?.amount) ||
        Number(String(event.content?.superchat?.amount || '').replace(/[^0-9]/g, '')) ||
        50000;
      if (!this.leaderboard.topDonors) this.leaderboard.topDonors = {};
      if (!this.leaderboard.topDonors[userId]) {
        this.leaderboard.topDonors[userId] = {
          username: userId,
          nickname: event.user?.nickname || userId,
          avatar: event.user?.avatar || '',
          platform: event.platform,
          amountIdr: 0
        };
      }
      this.leaderboard.topDonors[userId].amountIdr += rawIdr;
      this.saveLeaderboardToDisk();
      return true;
    }

    if (event.type === 'like') {
      const likes = event.content?.likeCount || 1;
      if (!this.leaderboard.topLikers[userId]) {
        this.leaderboard.topLikers[userId] = {
          username: userId,
          nickname: event.user?.nickname || userId,
          avatar: event.user?.avatar || '',
          platform: event.platform,
          likes: 0
        };
      }
      this.leaderboard.topLikers[userId].likes += likes;
      this.saveLeaderboardToDisk();
      return true;
    }

    return false;
  }

  resetLeaderboard(category = 'all') {
    if (!this.leaderboard.topDonors) this.leaderboard.topDonors = {};
    if (category === 'gifts') {
      this.leaderboard.topGifters = {};
    } else if (category === 'donations') {
      this.leaderboard.topDonors = {};
    } else if (category === 'likes') {
      this.leaderboard.topLikers = {};
    } else {
      this.leaderboard = {
        topGifters: {},
        topDonors: {},
        topLikers: {}
      };
    }
    this.saveLeaderboardToDisk();
    return this.getLeaderboard();
  }

  getLeaderboard() {
    const topGiftersArray = Object.values(this.leaderboard.topGifters || {})
      .sort((a, b) => b.diamonds - a.diamonds)
      .slice(0, 10);

    const topDonorsArray = Object.values(this.leaderboard.topDonors || {})
      .sort((a, b) => b.amountIdr - a.amountIdr)
      .slice(0, 10);

    const topLikersArray = Object.values(this.leaderboard.topLikers || {})
      .sort((a, b) => b.likes - a.likes)
      .slice(0, 10);

    return {
      topGifters: topGiftersArray,
      topDonors: topDonorsArray,
      topLikers: topLikersArray
    };
  }
}

module.exports = new RulesManager();
