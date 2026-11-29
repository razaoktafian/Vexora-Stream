/**
 * Vexora Stream - Rules, Goals, Commands & Moderation Manager
 * Mengatur Multi Gift Rules, Custom Chat Commands, Goals Tracker, Leaderboard, dan Moderasi Kata.
 * Dioptimisasi dengan non-blocking debounced disk I/O, persistent leaderboard, & precompiled regex.
 */

const fs = require('fs');
const path = require('path');

const dataDir = process.env.VEXORA_DATA_DIR || path.join(__dirname, '../data');
const CONFIG_PATH = path.join(dataDir, 'streamConfig.json');
const LEADERBOARD_PATH = path.join(dataDir, 'sessionLeaderboard.json');

// Pastikan folder data ada
try {
  if (!dataDir.includes('app.asar') && !fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
} catch (e) {
  // Abaikan
}

function escapeRegex(str) {
  return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

class RulesManager {
  constructor() {
    const defaultPlats = { tiktok: true, youtube: true, twitch: true, donation: true };
    const defaultStreamPlats = { tiktok: true, youtube: true, twitch: true };

    this.config = {
      // 0. Platform Streaming Utama yang Digunakan Streamer (Bisa ON/OFF jika tidak memakai semua platform)
      activePlatforms: { ...defaultStreamPlats },

      // 1. Multi Gift Rules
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
          name: 'YouTube Super Chat',
          giftTrigger: 'superchat',
          minCoins: 1,
          soundEffect: 'siren',
          mediaUrl: 'https://media.giphy.com/media/5GoVLqeAOo6PK/giphy.gif',
          alertText: '💰 SUPER CHAT DITERIMA! {user} mendonasikan {amount}!',
          duration: 6,
          enabled: true,
          platforms: { ...defaultPlats }
        }
      ],

      // 2. Goal & Counter Tracker
      goals: {
        giftGoal: {
          enabled: true,
          title: 'Target Koin Live',
          current: 0,
          target: 1000,
          unit: 'Coins'
        },
        donationGoal: {
          enabled: true,
          title: 'Target Donasi Saweran',
          current: 0,
          target: 500000,
          unit: 'IDR'
        },
        likeGoal: {
          enabled: true,
          title: 'Target Likes',
          current: 0,
          target: 5000,
          unit: 'Likes'
        },
        followerGoal: {
          enabled: false,
          title: 'Target Follower Baru',
          current: 0,
          target: 50,
          unit: 'Followers'
        }
      },

      // 3. Custom Chat Commands (contoh: !discord, !sosmed)
      commands: [
        {
          id: 'cmd_discord',
          trigger: '!discord',
          actionType: 'banner', // 'banner', 'tts', 'sound'
          response: 'Gabung ke Komunitas Discord kita di: discord.gg/vexorastream',
          cooldownSec: 5,
          enabled: true,
          platforms: { ...defaultStreamPlats }
        },
        {
          id: 'cmd_sosmed',
          trigger: '!sosmed',
          actionType: 'banner',
          response: 'Follow TikTok & YouTube kita ya guys! Jangan lupa share siaran ini!',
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

      // 4. Queue, Cooldown & Moderasi
      moderation: {
        bannedWords: ['kasar', 'anjing', 'babi', 'tolol', 'spamlink'],
        cooldownSeconds: 3,
        autoFilterProfanity: true,
        ttsMinCoins: 0 // 0 = semua chat, >0 = hanya gift/donatur
      },

      // 5. Tema & Kustomisasi Overlay
      overlayTheme: {
        stylePreset: 'cyber', // 'cyber', 'neon', 'minimal'
        chatPosition: 'bottom-left', // 'bottom-left', 'bottom-right', 'top-left', 'top-right'
        fontSize: '14px',
        opacity: 0.9,
        showPlatformBadge: true,
        showGoals: true,
        showLeaderboard: true,
        chatFadeDelaySec: 20,
        ecoMode: false
      },

      // 5B. Full Customizer Khusus Chat Box Overlay (Termasuk Mode Polos Stream Besar)
      chatOverlayCustom: {
        enabled: false,
        preset: 'clean-stream',
        layout: 'inline', // 'inline' (Nama: Pesan) | 'stacked' (Nama di atas, Pesan di bawah)
        align: 'left', // 'left' | 'right'
        fitContent: true,
        bgEnabled: false, // false = 100% Polos Transparan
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
        fontFamily: 'jakarta', // 'jakarta' | 'inter' | 'montserrat' | 'mono' | 'arcade'
        fontSize: 15,
        fontWeight: 700,
        textColor: '#ffffff',
        textShadow: 'outline', // 'none' | 'soft' | 'strong' | 'outline'
        usernameColorMode: 'random', // 'random' | 'custom' | 'platform'
        usernameColor: '#ffffff',
        showColon: true,
        showAvatar: false,
        showBadge: true,
        eventStyleMode: 'minimal', // 'minimal' (ikut polos) | 'colorful' (kartu emas/hijau/ungu)
        showGiftsInChat: true,
        showFollowShareInChat: false,
        showJoinInChat: false,
        itemGap: 5,
        maxMessages: 12,
        fadeOutSec: 15, // Default 15 detik hilang otomatis (isi 0 jika ingin permanen sampai terdorong pesan baru)
        platforms: { ...defaultStreamPlats }
      },

      // 6. Status Engine & Konfigurasi Widget Modular
      engineActive: true,
      ttsSettings: {
        enabled: true,
        voice: 'Gadis (Wanita Lembut)',
        platforms: { ...defaultPlats }
      },

      // 6B. Sistem Audio & Notifikasi Manual per Event (Streamer Only vs Live OBS + Filter TT/YT/TW)
      soundNotifications: {
        streamerDeviceId: 'default',
        events: {
          join: {
            enabled: false,
            sound: 'soft-pop',
            volume: 70,
            target: 'streamer', // 'streamer' | 'obs' | 'both'
            cooldownSec: 4,
            queue: false,
            platforms: { ...defaultStreamPlats }
          },
          share: {
            enabled: true,
            sound: 'share-bell',
            volume: 85,
            target: 'streamer',
            cooldownSec: 2,
            queue: false,
            platforms: { ...defaultStreamPlats }
          },
          chat: {
            enabled: false,
            sound: 'ding',
            volume: 55,
            target: 'streamer',
            cooldownSec: 5,
            queue: false,
            platforms: { ...defaultStreamPlats }
          },
          follow: {
            enabled: true,
            sound: 'follow-sparkle',
            volume: 85,
            target: 'obs',
            cooldownSec: 0,
            queue: true,
            platforms: { tiktok: true, youtube: true, twitch: true }
          },
          subscribe: {
            enabled: true,
            sound: 'fanfare',
            volume: 90,
            target: 'obs',
            cooldownSec: 0,
            queue: true,
            platforms: { tiktok: true, youtube: true, twitch: true }
          },
          gift: {
            enabled: true,
            sound: 'fanfare',
            volume: 95,
            target: 'obs',
            cooldownSec: 0,
            queue: true,
            platforms: { ...defaultPlats }
          }
        }
      },

      // 6B-2. Pilih Mandiri Sumber Follower & Subscriber yang Diaktifkan (ON/OFF per Platform)
      followSubSources: {
        tiktokFollow: true,      // 🎵 TikTok Follower Baru (Gratis)
        tiktokSub: true,         // ⭐ TikTok Subscribe / Super Fan (Berbayar)
        youtubeMembership: true, // ▶️ YouTube Membership (Gabung Member Berbayar)
        twitchSub: true          // 💜 Twitch Subscribe / Resub / Gift Sub (Berbayar)
      },

      // 6C. Media GIF / Video (WebM/MP4/GIF) untuk Follower, Subscriber Berbayar, & Gift/Donasi
      alertMedia: {
        follow: {
          enabled: true,
          mediaUrl: 'https://media.giphy.com/media/3o7abKhOpu0NwenH3O/giphy.gif',
          title: '✨ FOLLOWER BARU BERGABUNG!',
          messageTemplate: 'Selamat datang {user}! Terima kasih sudah follow!',
          durationSec: 4.5,
          platforms: { tiktok: true, youtube: true, twitch: true }
        },
        subscribe: {
          enabled: true,
          mediaUrl: 'https://media.giphy.com/media/26tOZ42Mg6pbTUPHW/giphy.gif',
          title: '🌟 SUBSCRIBER / MEMBER BARU!',
          messageTemplate: 'Terima kasih {user} telah berlangganan di {platform}!',
          durationSec: 5.5,
          platforms: { tiktok: true, youtube: true, twitch: true }
        },
        defaultGift: {
          enabled: true,
          mediaUrl: 'https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif',
          title: '👑 SULTAN GIFT & DONASI!',
          messageTemplate: '{user} memberikan {amount}!',
          durationSec: 5.5,
          platforms: { ...defaultPlats }
        }
      },

      // 6D. Pustaka Upload Lokal (MP3/WAV & GIF/WebM/MP4)
      customUploads: {
        sounds: [],
        media: []
      },

      // 6E. Konfigurasi Donasi Lokal Indonesia (Saweria, Sociabuzz, Trakteer, BagiBagi, Tako)
      donationsConfig: {
        saweriaStreamKey: '',
        webhookToken: '',
        coinRateIdr: 250
      },
      widgetConfigs: {
        chat_box: { status: true, selectedTheme: 'dynamic-island', scale: 100, animation: 'spring-island', platforms: { ...defaultStreamPlats } },
        dock_chat: { status: true, selectedTheme: 'cyber-purple', scale: 100, animation: 'cyber-slide', platforms: { ...defaultStreamPlats } },
        spotlight_pin: { status: true, selectedTheme: 'dynamic-island', scale: 105, animation: 'spring-island', platforms: { ...defaultStreamPlats } },
        gift_alert: { status: true, selectedTheme: 'royal-gold', scale: 100, animation: 'elastic-bounce', platforms: { ...defaultPlats } },
        follow_alert: { status: true, selectedTheme: 'cyber-purple', scale: 100, animation: 'cyber-slide', platforms: { ...defaultStreamPlats } },
        like_float: { status: true, selectedTheme: 'frosted-glass', scale: 100, animation: 'floating-glass', platforms: { ...defaultStreamPlats } },
        goal_bar: { status: true, selectedTheme: 'cyber-purple', scale: 100, animation: 'spring-island', platforms: { ...defaultPlats } },
        viewer_hud: { status: true, selectedTheme: 'dynamic-island', scale: 100, animation: 'floating-glass', platforms: { ...defaultStreamPlats } },
        gift_rank: { status: false, selectedTheme: 'royal-gold', scale: 100, animation: 'elastic-bounce', topLimit: 5, platforms: { ...defaultStreamPlats } },
        donation_rank: { status: false, selectedTheme: 'royal-gold', scale: 100, animation: 'elastic-bounce', topLimit: 5, platforms: { ...defaultPlats } },
        like_rank: { status: false, selectedTheme: 'frosted-glass', scale: 100, animation: 'floating-glass', topLimit: 5, platforms: { ...defaultStreamPlats } }
      },

      // 7. API Keys Integrasi (misal EulerStream untuk TikTok Live signing)
      apiKeys: {
        eulerStream: process.env.SIGN_API_KEY || ''
      }
    };

    // 3 Leaderboard Mandiri dengan persistensi disk (Gift Koin, Donasi Rupiah, & Tap-Tap Likes)
    this.leaderboard = {
      topGifters: {}, // username -> { username, nickname, avatar, diamonds, platform }
      topDonors: {},  // username -> { username, nickname, avatar, amountIdr, platform }
      topLikers: {}   // username -> { username, nickname, avatar, likes, platform }
    };

    this.cachedLeaderboardResult = { topGifters: [], topDonors: [], topLikers: [] };
    this.leaderboardCacheDirty = true;

    this.commandCooldowns = new Map(); // trigger -> timestamp
    this.profanityRegex = null;

    this._configSaveTimer = null;
    this._leaderboardSaveTimer = null;
    this._configDirty = false;
    this._leaderboardDirty = false;

    this.loadFromDisk();
    this.rebuildProfanityRegex();
    this.setupExitFlush();
  }

  rebuildProfanityRegex() {
    const words = (this.config.moderation?.bannedWords || [])
      .map((w) => String(w || '').trim())
      .filter(Boolean)
      .map(escapeRegex);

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
          overlayTheme: { ...this.config.overlayTheme, ...(parsed.overlayTheme || {}) },
          chatOverlayCustom: {
            ...this.config.chatOverlayCustom,
            ...(parsed.chatOverlayCustom || {}),
            platforms: {
              ...this.config.chatOverlayCustom.platforms,
              ...(parsed.chatOverlayCustom?.platforms || {})
            }
          },
          ttsSettings: {
            ...this.config.ttsSettings,
            ...(parsed.ttsSettings || {}),
            platforms: {
              ...this.config.ttsSettings.platforms,
              ...(parsed.ttsSettings?.platforms || {})
            }
          },
          goals: { ...this.config.goals, ...(parsed.goals || {}) },
          moderation: { ...this.config.moderation, ...(parsed.moderation || {}) },
          soundNotifications: {
            ...this.config.soundNotifications,
            ...(parsed.soundNotifications || {}),
            events: Object.keys(this.config.soundNotifications.events).reduce((acc, evK) => {
              acc[evK] = {
                ...this.config.soundNotifications.events[evK],
                ...(parsed.soundNotifications?.events?.[evK] || {}),
                platforms: {
                  ...this.config.soundNotifications.events[evK].platforms,
                  ...(parsed.soundNotifications?.events?.[evK]?.platforms || {})
                }
              };
              return acc;
            }, {})
          },
          followSubSources: {
            ...this.config.followSubSources,
            ...(parsed.followSubSources || {})
          },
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
          }, {}),
          customUploads: {
            sounds: Array.isArray(parsed.customUploads?.sounds) ? parsed.customUploads.sounds : [],
            media: Array.isArray(parsed.customUploads?.media) ? parsed.customUploads.media : []
          },
          donationsConfig: {
            ...this.config.donationsConfig,
            ...(parsed.donationsConfig || {})
          }
        };
      }
    } catch (err) {
      console.warn('Gagal memuat config dari disk, memakai default:', err.message);
    }

    try {
      if (fs.existsSync(LEADERBOARD_PATH)) {
        const rawLb = fs.readFileSync(LEADERBOARD_PATH, 'utf8');
        const parsedLb = JSON.parse(rawLb);
        if (parsedLb && typeof parsedLb === 'object') {
          this.leaderboard = {
            topGifters: parsedLb.topGifters || {},
            topDonors: parsedLb.topDonors || {},
            topLikers: parsedLb.topLikers || {}
          };
          this.leaderboardCacheDirty = true;
        }
      }
    } catch (err) {
      console.warn('Gagal memuat leaderboard dari disk:', err.message);
    }
  }

  // Non-blocking debounced write ke disk agar event loop tidak tertahan saat live ramai
  saveToDisk(immediate = false) {
    this._configDirty = true;
    if (immediate) {
      if (this._configSaveTimer) {
        clearTimeout(this._configSaveTimer);
        this._configSaveTimer = null;
      }
      this._writeConfigAsync();
      return;
    }

    if (this._configSaveTimer) return;
    this._configSaveTimer = setTimeout(() => {
      this._configSaveTimer = null;
      this._writeConfigAsync();
    }, 1500);
  }

  async _writeConfigAsync() {
    if (!this._configDirty || dataDir.includes('app.asar')) return;
    this._configDirty = false;
    try {
      await fs.promises.writeFile(CONFIG_PATH, JSON.stringify(this.config, null, 2), 'utf8');
    } catch (err) {
      console.error('Gagal menyimpan config ke disk:', err.message);
    }
  }

  scheduleSaveLeaderboard() {
    this._leaderboardDirty = true;
    if (this._leaderboardSaveTimer) return;
    this._leaderboardSaveTimer = setTimeout(() => {
      this._leaderboardSaveTimer = null;
      this._writeLeaderboardAsync();
    }, 2500);
  }

  async _writeLeaderboardAsync() {
    if (!this._leaderboardDirty || dataDir.includes('app.asar')) return;
    this._leaderboardDirty = false;
    try {
      await fs.promises.writeFile(LEADERBOARD_PATH, JSON.stringify(this.leaderboard), 'utf8');
    } catch (err) {
      console.error('Gagal menyimpan leaderboard ke disk:', err.message);
    }
  }

  flushSyncToDisk() {
    if (dataDir.includes('app.asar')) return;
    try {
      if (this._configDirty) {
        fs.writeFileSync(CONFIG_PATH, JSON.stringify(this.config, null, 2), 'utf8');
        this._configDirty = false;
      }
      if (this._leaderboardDirty) {
        fs.writeFileSync(LEADERBOARD_PATH, JSON.stringify(this.leaderboard), 'utf8');
        this._leaderboardDirty = false;
      }
    } catch (_) {}
  }

  setupExitFlush() {
    const flush = () => this.flushSyncToDisk();
    process.once('exit', flush);
    process.once('SIGINT', () => {
      flush();
      process.exit(0);
    });
    process.once('SIGTERM', () => {
      flush();
      process.exit(0);
    });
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
    if (['tiktok', 'youtube', 'twitch'].includes(p)) return p;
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
    const mergedActivePlatforms = newConfig.activePlatforms
      ? { ...this.config.activePlatforms, ...newConfig.activePlatforms }
      : this.config.activePlatforms;

    const mergedOverlayTheme = newConfig.overlayTheme
      ? { ...this.config.overlayTheme, ...newConfig.overlayTheme }
      : this.config.overlayTheme;

    const mergedChatOverlayCustom = newConfig.chatOverlayCustom
      ? {
          ...this.config.chatOverlayCustom,
          ...newConfig.chatOverlayCustom,
          platforms: {
            ...this.config.chatOverlayCustom?.platforms,
            ...(newConfig.chatOverlayCustom.platforms || {})
          }
        }
      : this.config.chatOverlayCustom;

    const mergedTtsSettings = newConfig.ttsSettings
      ? {
          ...this.config.ttsSettings,
          ...newConfig.ttsSettings,
          platforms: {
            ...this.config.ttsSettings?.platforms,
            ...(newConfig.ttsSettings.platforms || {})
          }
        }
      : this.config.ttsSettings;

    const mergedSoundNotifications = newConfig.soundNotifications
      ? {
          ...this.config.soundNotifications,
          ...newConfig.soundNotifications,
          events: Object.keys(this.config.soundNotifications.events).reduce((acc, evK) => {
            acc[evK] = {
              ...this.config.soundNotifications.events[evK],
              ...(newConfig.soundNotifications.events?.[evK] || {}),
              platforms: {
                ...this.config.soundNotifications.events[evK]?.platforms,
                ...(newConfig.soundNotifications.events?.[evK]?.platforms || {})
              }
            };
            return acc;
          }, {})
        }
      : this.config.soundNotifications;

    const mergedFollowSubSources = newConfig.followSubSources
      ? { ...this.config.followSubSources, ...newConfig.followSubSources }
      : this.config.followSubSources;

    const mergedAlertMedia = newConfig.alertMedia
      ? {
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
        }
      : this.config.alertMedia;

    const mergedWidgetConfigs = newConfig.widgetConfigs
      ? Object.keys({ ...this.config.widgetConfigs, ...newConfig.widgetConfigs }).reduce((acc, wK) => {
          acc[wK] = {
            ...(this.config.widgetConfigs[wK] || {}),
            ...(newConfig.widgetConfigs[wK] || {}),
            platforms: {
              ...(this.config.widgetConfigs[wK]?.platforms || { tiktok: true, youtube: true, twitch: true }),
              ...(newConfig.widgetConfigs[wK]?.platforms || {})
            }
          };
          return acc;
        }, {})
      : this.config.widgetConfigs;

    const mergedDonationsConfig = newConfig.donationsConfig
      ? { ...this.config.donationsConfig, ...newConfig.donationsConfig }
      : this.config.donationsConfig;

    this.config = {
      ...this.config,
      ...newConfig,
      activePlatforms: mergedActivePlatforms,
      overlayTheme: mergedOverlayTheme,
      chatOverlayCustom: mergedChatOverlayCustom,
      ttsSettings: mergedTtsSettings,
      soundNotifications: mergedSoundNotifications,
      followSubSources: mergedFollowSubSources,
      alertMedia: mergedAlertMedia,
      widgetConfigs: mergedWidgetConfigs,
      donationsConfig: mergedDonationsConfig
    };

    if (newConfig.moderation) {
      this.rebuildProfanityRegex();
    }

    this.saveToDisk(true);
    return this.config;
  }

  addCustomUpload(kind, item) {
    const listKey = kind === 'sound' ? 'sounds' : 'media';
    if (!this.config.customUploads) {
      this.config.customUploads = { sounds: [], media: [] };
    }
    this.config.customUploads[listKey].unshift(item);
    this.saveToDisk(true);
    return item;
  }

  removeCustomUpload(kind, id) {
    const listKey = kind === 'sound' ? 'sounds' : 'media';
    if (!this.config.customUploads?.[listKey]) return null;
    const found = this.config.customUploads[listKey].find((x) => x.id === id);
    this.config.customUploads[listKey] = this.config.customUploads[listKey].filter((x) => x.id !== id);
    this.saveToDisk(true);
    return found || null;
  }

  // --- Multi Gift Rules ---
  addRule(rule) {
    rule.id = `rule_${Date.now()}`;
    rule.enabled = rule.enabled !== false;
    rule.platforms = {
      tiktok: true,
      youtube: true,
      twitch: true,
      donation: true,
      ...(rule.platforms || {})
    };
    this.config.giftRules.push(rule);
    this.saveToDisk(true);
    return rule;
  }

  deleteRule(id) {
    this.config.giftRules = this.config.giftRules.filter((r) => r.id !== id);
    this.saveToDisk(true);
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
          ...(updatedRule.platforms || {})
        }
      };
      this.saveToDisk(true);
      return this.config.giftRules[idx];
    }
    return null;
  }

  matchGiftRule(event) {
    if (event.type !== 'gift' && event.type !== 'superchat') return null;

    for (const rule of this.config.giftRules) {
      if (!rule.enabled) continue;
      if (!this.isPlatformEnabledForSetting(event.platform, rule.platforms)) continue;

      if (event.type === 'gift') {
        const giftName = event.content?.gift?.name || '';
        const diamonds = event.content?.gift?.diamonds || 0;

        const matchName = rule.giftTrigger === '*' ||
          giftName.toLowerCase().includes(rule.giftTrigger.toLowerCase()) ||
          rule.giftTrigger.toLowerCase() === 'gift';

        const matchCoins = diamonds >= (rule.minCoins || 0);

        if (matchName && matchCoins) {
          return rule;
        }
      } else if (event.type === 'superchat') {
        const trig = String(rule.giftTrigger || '').toLowerCase();
        const provider = String(event.content?.superchat?.provider || event.platform || '').toLowerCase();
        const coins = Number(event.content?.gift?.diamonds) || 1;
        const matchCoins = coins >= (rule.minCoins || 0);
        const matchProvider =
          trig === 'superchat' ||
          trig === 'donasi' ||
          trig === 'donation' ||
          trig === '*' ||
          (provider && trig.includes(provider));

        if (matchProvider && matchCoins) {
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
    this.saveToDisk(true);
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
          ...(updatedCmd.platforms || {})
        }
      };
      this.saveToDisk(true);
      return this.config.commands[idx];
    }
    return null;
  }

  deleteCommand(id) {
    this.config.commands = this.config.commands.filter((c) => c.id !== id);
    this.saveToDisk(true);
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

  // --- Moderasi Kata Kasar (Menggunakan 1 Precompiled Regex yang Sangat Cepat) ---
  filterProfanity(text) {
    if (!this.config.moderation.autoFilterProfanity || !this.profanityRegex) return text;
    return String(text || '').replace(this.profanityRegex, '***');
  }

  // --- Goals Update (Dipisahkan murni: Gift = Koin, Donasi/SuperChat = Rupiah, Like = Likes) ---
  trackEventForGoals(event) {
    if (event.type === 'gift') {
      const coins = Number(event.content?.gift?.diamonds) || 0;
      if (coins > 0) {
        this.config.goals.giftGoal.current += coins;
        this.saveToDisk(false);
        return true;
      }
    } else if (event.type === 'superchat') {
      const rawIdr =
        Number(event.content?.superchat?.rawAmount) ||
        Number(String(event.content?.superchat?.amount || '').replace(/[^\d]/g, '')) ||
        10000;
      if (!this.config.goals.donationGoal) {
        this.config.goals.donationGoal = {
          enabled: true,
          title: 'Target Donasi Saweran',
          current: 0,
          target: 500000,
          unit: 'IDR'
        };
      }
      this.config.goals.donationGoal.current += rawIdr;
      this.saveToDisk(false);
      return true;
    } else if (event.type === 'like') {
      const likes = Number(event.content?.likeCount) || 1;
      this.config.goals.likeGoal.current += likes;
      this.saveToDisk(false);
      return true;
    } else if (event.type === 'follow') {
      this.config.goals.followerGoal.current += 1;
      this.saveToDisk(false);
      return true;
    }
    return false;
  }

  updateGoal(type, target, current) {
    if (!this.config.goals[type] && type === 'donationGoal') {
      this.config.goals.donationGoal = {
        enabled: true,
        title: 'Target Donasi Saweran',
        current: 0,
        target: 500000,
        unit: 'IDR'
      };
    }
    if (this.config.goals[type]) {
      if (target !== undefined) this.config.goals[type].target = Number(target);
      if (current !== undefined) this.config.goals[type].current = Number(current);
      this.saveToDisk(true);
      return this.config.goals[type];
    }
    return null;
  }

  // --- 3 Leaderboard Mandiri (Top 10 Gift Koin, Top 10 Donatur Saweran Rp, Top 10 Likes) ---
  trackLeaderboard(event) {
    const userId = event.user?.username || event.user?.id || event.user?.nickname;
    if (!userId) return false;

    if (event.type === 'gift') {
      const coins = Math.max(1, Number(event.content?.gift?.diamonds) || 1);
      if (!this.leaderboard.topGifters[userId]) {
        const keys = Object.keys(this.leaderboard.topGifters);
        if (keys.length >= 1000) delete this.leaderboard.topGifters[keys[0]];
        this.leaderboard.topGifters[userId] = {
          username: userId,
          nickname: event.user?.nickname || userId,
          avatar: event.user?.avatar || '',
          platform: event.platform || 'tiktok',
          diamonds: 0
        };
      }
      this.leaderboard.topGifters[userId].diamonds += coins;
      this.leaderboardCacheDirty = true;
      this.scheduleSaveLeaderboard();
      return true;
    }

    if (event.type === 'superchat') {
      const amountIdr =
        Number(event.content?.superchat?.rawAmount) ||
        Number(String(event.content?.superchat?.amount || '').replace(/[^\d]/g, '')) ||
        10000;
      if (!this.leaderboard.topDonors) this.leaderboard.topDonors = {};
      if (!this.leaderboard.topDonors[userId]) {
        const keys = Object.keys(this.leaderboard.topDonors);
        if (keys.length >= 1000) delete this.leaderboard.topDonors[keys[0]];
        this.leaderboard.topDonors[userId] = {
          username: userId,
          nickname: event.user?.nickname || userId,
          avatar: event.user?.avatar || '',
          platform: event.platform || 'saweria',
          amountIdr: 0
        };
      }
      this.leaderboard.topDonors[userId].amountIdr += amountIdr;
      this.leaderboard.topDonors[userId].platform = event.platform || this.leaderboard.topDonors[userId].platform;
      this.leaderboardCacheDirty = true;
      this.scheduleSaveLeaderboard();
      return true;
    }

    if (event.type === 'like') {
      const likes = Number(event.content?.likeCount) || 1;
      if (!this.leaderboard.topLikers[userId]) {
        const keys = Object.keys(this.leaderboard.topLikers);
        if (keys.length >= 1000) delete this.leaderboard.topLikers[keys[0]];
        this.leaderboard.topLikers[userId] = {
          username: userId,
          nickname: event.user?.nickname || userId,
          avatar: event.user?.avatar || '',
          platform: event.platform || 'tiktok',
          likes: 0
        };
      }
      this.leaderboard.topLikers[userId].likes += likes;
      this.leaderboardCacheDirty = true;
      this.scheduleSaveLeaderboard();
      return true;
    }

    return false;
  }

  resetLeaderboard(category = 'all') {
    if (category === 'gifts') {
      this.leaderboard.topGifters = {};
    } else if (category === 'donations') {
      this.leaderboard.topDonors = {};
    } else if (category === 'likes') {
      this.leaderboard.topLikers = {};
    } else {
      this.leaderboard = { topGifters: {}, topDonors: {}, topLikers: {} };
    }
    this.leaderboardCacheDirty = true;
    this._leaderboardDirty = true;
    this._writeLeaderboardAsync();
    return this.getLeaderboard();
  }

  getLeaderboard() {
    if (!this.leaderboardCacheDirty) {
      return this.cachedLeaderboardResult;
    }

    const topGiftersArray = Object.values(this.leaderboard.topGifters || {})
      .sort((a, b) => b.diamonds - a.diamonds)
      .slice(0, 10);

    const topDonorsArray = Object.values(this.leaderboard.topDonors || {})
      .sort((a, b) => b.amountIdr - a.amountIdr)
      .slice(0, 10);

    const topLikersArray = Object.values(this.leaderboard.topLikers || {})
      .sort((a, b) => b.likes - a.likes)
      .slice(0, 10);

    this.cachedLeaderboardResult = {
      topGifters: topGiftersArray,
      topDonors: topDonorsArray,
      topLikers: topLikersArray
    };
    this.leaderboardCacheDirty = false;
    return this.cachedLeaderboardResult;
  }
}

module.exports = new RulesManager();
