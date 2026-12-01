/**
 * Vexora Stream - TikTok Connector
 * Penghubung real-time ke TikTok LIVE tanpa memerlukan kata sandi.
 * Menggunakan TikTokLiveConnection modern dari tiktok-live-connector v2.
 */

const { TikTokLiveConnection, SignConfig } = require('tiktok-live-connector');
const { normalizeTikTokEvent } = require('../services/eventNormalizer');
const queueManager = require('../services/queueManager');
const rulesManager = require('../services/rulesManager');

class TikTokConnector {
  constructor() {
    this.connection = null;
    this.currentUsername = '';
    this.isConnected = false;
    this.isConnecting = false;
    this.reconnectTimer = null;
    this.autoReconnect = true;
    this.recentSocialDedup = new Map();
  }

  isDuplicateSocial(event) {
    if (!event) return false;
    const key = `${event.user?.id || event.user?.username || 'anon'}:${event.type}`;
    const now = Date.now();
    const prev = this.recentSocialDedup.get(key) || 0;
    if (now - prev < 3500) return true;
    this.recentSocialDedup.set(key, now);
    if (this.recentSocialDedup.size > 300) {
      const oldest = this.recentSocialDedup.keys().next().value;
      this.recentSocialDedup.delete(oldest);
    }
    return false;
  }

  async connect(username, apiKey) {
    const cleanUser = String(username || '').trim().replace(/^@/, '');
    if (!cleanUser) {
      throw new Error('Username TikTok tidak boleh kosong.');
    }

    if (this.isConnected && this.currentUsername.toLowerCase() === cleanUser.toLowerCase()) {
      return { status: 'already_connected', username: this.currentUsername };
    }

    // Putuskan koneksi sebelumnya jika ada
    await this.disconnect();

    this.currentUsername = cleanUser;
    this.isConnecting = true;
    this.autoReconnect = true;

    try {
      // Ambil API Key EulerStream jika disediakan (dari parameter, config, atau env)
      const signKey = (apiKey || rulesManager.getConfig().apiKeys?.eulerStream || process.env.SIGN_API_KEY || '').trim();
      if (signKey) {
        SignConfig.apiKey = signKey;
        SignConfig.cachedInstance = undefined;
      }

      this.connection = new TikTokLiveConnection(cleanUser, {
        processInitialData: false,
        enableExtendedGiftInfo: false,
        signApiKey: signKey || undefined
      });

      this.setupListeners();

      const state = await this.connection.connect();
      this.isConnected = true;
      this.isConnecting = false;

      const viewers = Number(state.roomInfo?.data?.user_count || state.roomInfo?.user_count || 0);
      queueManager.setTikTokStatus(true, cleanUser, viewers);

      console.log(`[TikTok] Terhubung ke live stream: @${cleanUser} (Room ID: ${state.roomId})`);
      return { status: 'connected', username: cleanUser, roomId: state.roomId, viewers };
    } catch (err) {
      this.isConnected = false;
      this.isConnecting = false;
      queueManager.setTikTokStatus(false, cleanUser, 0);

      let msg = err.message || 'Gagal terhubung ke TikTok LIVE.';
      if (msg.includes('401') || msg.includes('Anonymous access') || msg.includes('fetchSignedWebSocketFromEulerRoute') || msg.includes('eulerstream')) {
        msg = `IP jaringan Anda dibatasi oleh sign server. Dapatkan API Key gratis di https://www.eulerstream.com lalu masukkan di kolom EulerStream API Key (Pengaturan).`;
      } else if (msg.includes('Failed to retrieve Room ID') || msg.includes("isn't online") || msg.includes('UserOfflineError')) {
        msg = `Streamer @${cleanUser} sedang offline atau belum memulai siaran live.`;
      }
      console.error(`[TikTok] Gagal terhubung ke @${cleanUser}:`, msg);
      throw new Error(msg);
    }
  }

  async disconnect() {
    this.autoReconnect = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.connection) {
      try {
        this.connection.removeAllListeners();
        await this.connection.disconnect();
      } catch (e) {
        // Abaikan error saat disconnect
      }
      this.connection = null;
    }

    this.isConnected = false;
    this.isConnecting = false;
    queueManager.setTikTokStatus(false, this.currentUsername, 0);
    console.log(`[TikTok] Koneksi ke @${this.currentUsername} dihentikan.`);
  }

  setupListeners() {
    if (!this.connection) return;

    this.connection.on('chat', (data) => {
      const event = normalizeTikTokEvent('chat', data);
      if (event) queueManager.addEvent(event);
    });

    this.connection.on('member', (data) => {
      const event = normalizeTikTokEvent('member', data);
      if (event) queueManager.addEvent(event);
      if (data && data.memberCount) {
        queueManager.setTikTokStatus(true, this.currentUsername, Number(data.memberCount));
      }
    });

    this.connection.on('gift', (data) => {
      // Untuk gift kombo beruntun (giftType === 1), tunggu hingga repeatEnd === true agar tidak memicu alert & suara 2x!
      if (data && data.giftType === 1 && !data.repeatEnd) {
        return;
      }
      const event = normalizeTikTokEvent('gift', data);
      if (event) queueManager.addEvent(event);
    });

    this.connection.on('like', (data) => {
      const event = normalizeTikTokEvent('like', data);
      if (event) {
        queueManager.addEvent(event);
        const totalLikes = Number(data.total || data.totalLikeCount || 0);
        if (totalLikes > 0) {
          queueManager.updateLikes(totalLikes);
        }
      }
    });

    this.connection.on('social', (data) => {
      const event = normalizeTikTokEvent('social', data);
      if (event && !this.isDuplicateSocial(event)) queueManager.addEvent(event);
    });

    this.connection.on('follow', (data) => {
      const event = normalizeTikTokEvent('follow', { ...data, displayType: 'follow' });
      if (event && !this.isDuplicateSocial(event)) queueManager.addEvent(event);
    });

    this.connection.on('subscribe', (data) => {
      const event = normalizeTikTokEvent('subscribe', data);
      if (event && !this.isDuplicateSocial(event)) queueManager.addEvent(event);
    });

    this.connection.on('share', (data) => {
      const event = normalizeTikTokEvent('share', { ...data, displayType: 'share' });
      if (event && !this.isDuplicateSocial(event)) queueManager.addEvent(event);
    });

    this.connection.on('roomUser', (data) => {
      const count = Number(data.total || data.viewerCount || data.totalUser || 0);
      if (count > 0) {
        queueManager.setTikTokStatus(true, this.currentUsername, count);
      }
    });

    this.connection.on('streamEnd', () => {
      console.log(`[TikTok] Live stream @${this.currentUsername} telah berakhir.`);
      this.disconnect();
    });

    this.connection.on('disconnected', () => {
      console.log(`[TikTok] Terputus dari live stream @${this.currentUsername}`);
      this.isConnected = false;
      queueManager.setTikTokStatus(false, this.currentUsername, 0);

      if (this.autoReconnect) {
        this.scheduleReconnect();
      }
    });

    this.connection.on('error', (err) => {
      console.error(`[TikTok] Event error:`, err?.info || err?.message || err);
    });
  }

  scheduleReconnect() {
    if (this.reconnectTimer) return;
    console.log(`[TikTok] Mencoba reconnect otomatis dalam 5 detik...`);
    this.reconnectTimer = setTimeout(async () => {
      this.reconnectTimer = null;
      if (this.autoReconnect && this.currentUsername) {
        try {
          await this.connect(this.currentUsername);
        } catch (e) {
          // Jadwalkan ulang jika gagal
          this.scheduleReconnect();
        }
      }
    }, 5000);
  }

  getStatus() {
    return {
      connected: this.isConnected,
      connecting: this.isConnecting,
      username: this.currentUsername
    };
  }
}

module.exports = new TikTokConnector();
