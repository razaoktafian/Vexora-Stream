/**
 * Vexora Stream - Indonesian Web Donation Connector (v1.1.0)
 * 1. Saweria Real-Time StreamSocket (wss://events.saweria.co/stream?streamKey=...)
 *    Tanpa Ngrok / Cloudflare Tunnel, dilengkapi auto-reconnect & keepalive ping.
 * 2. Universal & Provider-Specific HTTP Webhook Parser:
 *    Mendukung Sociabuzz, Trakteer, BagiBagi, Tako, KaryaKarsa, dan Saweria Webhook.
 */

const WebSocket = require('ws');
const queueManager = require('../services/queueManager');
const rulesManager = require('../services/rulesManager');
const { generateEventId } = require('../services/eventNormalizer');

const SAWERIA_WS_BASE = 'wss://events.saweria.co/stream';

const PROVIDER_META = {
  saweria: { label: 'Saweria', color: '#f59e0b', badge: 'SAWERIA', icon: '🪙' },
  sociabuzz: { label: 'Sociabuzz', color: '#10b981', badge: 'SOCIABUZZ', icon: '💚' },
  trakteer: { label: 'Trakteer', color: '#ef4444', badge: 'TRAKTEER', icon: '🍧' },
  bagibagi: { label: 'BagiBagi', color: '#3b82f6', badge: 'BAGIBAGI', icon: '🎁' },
  tako: { label: 'Tako', color: '#6366f1', badge: 'TAKO', icon: '🐙' },
  karyakarsa: { label: 'KaryaKarsa', color: '#ec4899', badge: 'KARYAKARSA', icon: '🎨' }
};

function formatRupiah(amount) {
  const num = Math.max(0, Math.round(Number(amount) || 0));
  return `Rp ${num.toLocaleString('id-ID')}`;
}

function parseNumericAmount(raw) {
  if (typeof raw === 'number') return raw;
  if (!raw) return 0;
  const cleaned = String(raw).replace(/[^0-9]/g, '');
  return Number(cleaned) || 0;
}

class DonationConnector {
  constructor() {
    this.ws = null;
    this.streamKey = '';
    this.isConnected = false;
    this.isConnecting = false;
    this.autoReconnect = true;
    this.reconnectTimer = null;
    this.keepaliveTimer = null;
  }

  /**
   * Ekstrak streamKey dari input (bisa berupa streamKey langsung atau URL Overlay Saweria)
   */
  extractSaweriaKey(input) {
    const raw = String(input || '').trim();
    if (!raw) throw new Error('Stream Key / URL Overlay Saweria wajib diisi.');

    const queryMatch = raw.match(/[?&]streamKey=([a-zA-Z0-9_-]+)/i);
    if (queryMatch) return queryMatch[1];

    const pathMatch = raw.match(/saweria\.co\/(?:overlays|widgets)\/[a-zA-Z0-9_-]+\?.*streamKey=([a-zA-Z0-9_-]+)/i);
    if (pathMatch) return pathMatch[1];

    const clean = raw.split(/[/?&\s]/).pop();
    if (!clean || clean.length < 6) {
      throw new Error('Format Stream Key Saweria tidak valid.');
    }
    return clean;
  }

  async connectSaweria(input) {
    const key = this.extractSaweriaKey(input);

    if (this.isConnected && this.streamKey === key) {
      return { status: 'already_connected', provider: 'saweria', streamKey: key };
    }

    await this.disconnectSaweria();

    this.streamKey = key;
    this.isConnecting = true;
    this.autoReconnect = true;

    return new Promise((resolve, reject) => {
      let settled = false;
      const timeout = setTimeout(() => {
        if (!settled) {
          settled = true;
          this.disconnectSaweria();
          reject(new Error('Waktu koneksi ke Saweria StreamSocket habis (Timeout).'));
        }
      }, 10000);

      try {
        const wsUrl = `${SAWERIA_WS_BASE}?streamKey=${encodeURIComponent(key)}`;
        const ws = new WebSocket(wsUrl, {
          headers: {
            Origin: 'https://saweria.co',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/125.0.0.0 Safari/537.36'
          }
        });
        this.ws = ws;

        ws.on('open', () => {
          settled = true;
          clearTimeout(timeout);
          this.isConnected = true;
          this.isConnecting = false;
          queueManager.setDonationStatus(true, 'saweria');
          this.startKeepalive();
          console.log('[Donasi] Terhubung ke Saweria Real-Time StreamSocket.');
          resolve({ status: 'connected', provider: 'saweria' });
        });

        ws.on('message', (rawBuf) => {
          try {
            const text = rawBuf.toString('utf8');
            if (!text || text === 'pong') return;
            const payload = JSON.parse(text);
            this.handleSaweriaSocketPayload(payload);
          } catch (_) {}
        });

        ws.on('error', (err) => {
          console.error('[Donasi] Saweria WebSocket error:', err.message);
          if (!settled) {
            settled = true;
            clearTimeout(timeout);
            this.isConnected = false;
            this.isConnecting = false;
            queueManager.setDonationStatus(false, '');
            reject(new Error(`Gagal terhubung ke Saweria: ${err.message}`));
          }
        });

        ws.on('close', () => {
          const wasConnected = this.isConnected;
          this.isConnected = false;
          this.isConnecting = false;
          this.stopKeepalive();
          queueManager.setDonationStatus(false, '');

          if (!settled) {
            settled = true;
            clearTimeout(timeout);
            reject(new Error('Koneksi Saweria StreamSocket ditutup oleh server (periksa Stream Key Anda).'));
            return;
          }

          if (wasConnected && this.autoReconnect && this.streamKey) {
            console.log('[Donasi] Saweria terputus, reconnect otomatis dalam 5 detik...');
            this.reconnectTimer = setTimeout(() => {
              if (this.autoReconnect && this.streamKey) {
                this.connectSaweria(this.streamKey).catch(() => {});
              }
            }, 5000);
          }
        });
      } catch (err) {
        clearTimeout(timeout);
        this.isConnected = false;
        this.isConnecting = false;
        reject(err);
      }
    });
  }

  startKeepalive() {
    this.stopKeepalive();
    this.keepaliveTimer = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        try {
          this.ws.ping();
        } catch (_) {}
      }
    }, 25000);
  }

  stopKeepalive() {
    if (this.keepaliveTimer) {
      clearInterval(this.keepaliveTimer);
      this.keepaliveTimer = null;
    }
  }

  async disconnectSaweria() {
    this.autoReconnect = false;
    this.stopKeepalive();
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      try {
        this.ws.removeAllListeners();
        this.ws.close();
      } catch (_) {}
      this.ws = null;
    }
    this.isConnected = false;
    this.isConnecting = false;
    queueManager.setDonationStatus(false, '');
    console.log('[Donasi] Koneksi Saweria StreamSocket dihentikan.');
  }

  handleSaweriaSocketPayload(payload) {
    if (!payload) return;
    // Format StreamSocket Saweria: { type: 'donation', data: [ { donator, amount, message, ... } ] } atau object tunggal
    const items = Array.isArray(payload.data)
      ? payload.data
      : payload.data && typeof payload.data === 'object'
        ? [payload.data]
        : payload.amount || payload.amount_raw
          ? [payload]
          : [];

    for (const item of items) {
      const donor = item.donator || item.donator_name || item.supporter || item.name || 'Sultan Saweria';
      const amountIdr = parseNumericAmount(item.amount_raw || item.amount || item.nominal || 10000);
      const message = item.message || item.note || 'Terima kasih atas dukungannya!';
      const mediaUrl = item.media?.src || item.tts || '';
      const ev = this.buildDonationEvent('saweria', {
        donor,
        amountIdr,
        message,
        unitLabel: formatRupiah(amountIdr),
        mediaUrl
      });
      queueManager.addEvent(ev);
    }
  }

  /**
   * Normalisasi Webhook dari berbagai platform Donasi Indonesia:
   * Sociabuzz, Trakteer, BagiBagi, Tako, KaryaKarsa, Saweria
   */
  handleWebhook(providerRaw, body = {}) {
    const providerKey = String(providerRaw || 'saweria').toLowerCase();
    const provider = PROVIDER_META[providerKey] ? providerKey : 'saweria';

    // Ekstraksi fleksibel lintas skema payload masing-masing platform
    const data = body.data && typeof body.data === 'object' && !Array.isArray(body.data) ? body.data : body;

    const donor =
      data.supporter_name ||
      data.donator_name ||
      data.donator ||
      data.supporter ||
      data.supporter_nickname ||
      data.sender_name ||
      data.user_name ||
      data.name ||
      `Supporter ${PROVIDER_META[provider].label}`;

    const amountIdr = parseNumericAmount(
      data.amount_raw ??
      data.amount_settled ??
      data.price ??
      data.nominal ??
      data.total ??
      data.amount ??
      10000
    );

    const message =
      data.supporter_message ||
      data.message ||
      data.support_message ||
      data.note ||
      data.comment ||
      'Semangat terus live streaming-nya!';

    // Trakteer unit support (misal: "5x Cendol")
    let unitLabel = formatRupiah(amountIdr);
    if (provider === 'trakteer' && (data.quantity || data.unit_name || data.unit)) {
      const qty = Number(data.quantity) || 1;
      const unitName = data.unit_name || data.unit || 'Cendol';
      unitLabel = `${qty}x ${unitName} (${formatRupiah(amountIdr)})`;
    }

    const avatar =
      data.supporter_avatar ||
      data.avatar ||
      `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(donor)}&backgroundColor=f59e0b`;

    const ev = this.buildDonationEvent(provider, {
      donor,
      amountIdr,
      message,
      unitLabel,
      avatar
    });

    queueManager.addEvent(ev);
    return ev;
  }

  /**
   * Bangun objek event standar Vexora dengan konversi otomatis Rupiah -> Koin (coinRateIdr)
   */
  buildDonationEvent(providerKey, { donor, amountIdr, message, unitLabel, avatar }) {
    const meta = PROVIDER_META[providerKey] || PROVIDER_META.saweria;
    const cfg = rulesManager.getConfig();
    const coinRateIdr = Math.max(1, Number(cfg?.donations?.coinRateIdr) || 100);
    const convertedCoins = Math.max(1, Math.round((Number(amountIdr) || 0) / coinRateIdr));
    const formattedRp = formatRupiah(amountIdr);

    return {
      id: generateEventId(providerKey, 'donation'),
      platform: providerKey,
      type: 'donation',
      user: {
        id: `${providerKey}_${donor.toLowerCase().replace(/\s+/g, '_')}`,
        username: donor,
        nickname: donor,
        avatar:
          avatar ||
          `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(donor)}&backgroundColor=f59e0b`,
        badges: ['gifter', 'top_1']
      },
      content: {
        text: message,
        donation: {
          provider: providerKey,
          providerLabel: meta.label,
          amount: amountIdr,
          formattedAmount: unitLabel || formattedRp,
          coins: convertedCoins,
          message
        },
        superchat: {
          amount: unitLabel || formattedRp,
          rawIdr: amountIdr,
          currency: 'IDR',
          provider: meta.label,
          providerLabel: meta.label,
          tierColor: meta.color
        },
        gift: {
          name: `${meta.label} (${formattedRp})`,
          count: 1,
          diamonds: convertedCoins,
          unitLabel: unitLabel || formattedRp,
          icon: meta.icon
        }
      },
      timestamp: Date.now()
    };
  }

  /**
   * Simulator Donasi 1-Klik untuk semua provider lokal
   */
  simulateProvider(providerRaw, custom = {}) {
    const providerKey = String(providerRaw || 'saweria').toLowerCase();
    const provider = PROVIDER_META[providerKey] ? providerKey : 'saweria';
    const meta = PROVIDER_META[provider];

    const presets = {
      saweria: { donor: 'Sultan_Budi', amountIdr: 50000, msg: 'Semangat push rank malam ini bang! Gas terus 🔥', unit: 'Rp 50.000' },
      sociabuzz: { donor: 'Clarissa_VIP', amountIdr: 100000, msg: 'Sukses selalu kontennya kak, sehat terus ya! 💚', unit: 'Rp 100.000' },
      trakteer: { donor: 'Dimas_Trakteer', amountIdr: 25000, msg: 'Nih 5x Cendol segar biar makin fokus mainnya! 🍧', unit: '5x Cendol (Rp 25.000)' },
      bagibagi: { donor: 'Rian_Gamer', amountIdr: 30000, msg: 'Bagi rezeki dikit bang, mantap gameplay-nya!', unit: 'Rp 30.000' },
      tako: { donor: 'Nadia_Tako', amountIdr: 75000, msg: 'Tako drop buat streamer favoritku! 🐙✨', unit: 'Rp 75.000' },
      karyakarsa: { donor: 'Reza_Karya', amountIdr: 50000, msg: 'Dukungan kreator bulanan, ditunggu live berikutnya! 🎨', unit: 'Rp 50.000' }
    };

    const sample = presets[provider] || presets.saweria;
    const amountIdr = Number(custom.amountIdr) || sample.amountIdr;
    const ev = this.buildDonationEvent(provider, {
      donor: custom.donor || sample.donor,
      amountIdr,
      message: custom.message || sample.msg,
      unitLabel: custom.unitLabel || (custom.amountIdr ? formatRupiah(amountIdr) : sample.unit)
    });

    queueManager.addEvent(ev);
    return ev;
  }

  getStatus() {
    return {
      saweriaConnected: this.isConnected,
      saweriaConnecting: this.isConnecting,
      providers: Object.keys(PROVIDER_META)
    };
  }
}

module.exports = new DonationConnector();

