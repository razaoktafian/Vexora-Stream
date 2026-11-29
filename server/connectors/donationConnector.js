/**
 * Vexora Stream - Indonesian Donation Platforms Connector
 * Mendukung:
 * 1. Saweria Direct Real-Time WebSocket (Tanpa perlu Ngrok / Domain publik!)
 * 2. Webhook Receiver resmi untuk Saweria, Sociabuzz, Trakteer, BagiBagi, Tako, KaryaKarsa, & Custom
 */

const WebSocket = require('ws');
const { normalizeDonationEvent } = require('../services/eventNormalizer');
const queueManager = require('../services/queueManager');
const rulesManager = require('../services/rulesManager');

function extractSaweriaStreamKey(input) {
  const raw = String(input || '').trim();
  if (!raw) return '';
  // Jika user menempel URL lengkap dari Saweria Overlay (misal https://saweria.co/overlays/alert?streamKey=xxxx)
  const match = raw.match(/[?&]streamKey=([a-zA-Z0-9_-]+)/i);
  if (match && match[1]) return match[1];
  // Jika menempel URL stream ws langsung
  const wsMatch = raw.match(/streamKey=([a-zA-Z0-9_-]+)/i);
  if (wsMatch && wsMatch[1]) return wsMatch[1];
  return raw.replace(/[^a-zA-Z0-9_-]/g, '');
}

class DonationConnector {
  constructor() {
    this.saweriaWs = null;
    this.saweriaKey = '';
    this.saweriaConnected = false;
    this.saweriaConnecting = false;
    this.autoReconnect = false;
    this.reconnectTimer = null;
    this.pingTimer = null;
    this.webhookReceivedCount = 0;
  }

  async connectSaweria(rawKeyOrUrl) {
    const streamKey = extractSaweriaStreamKey(rawKeyOrUrl);
    if (!streamKey || streamKey.length < 8) {
      throw new Error('Stream Key atau URL Overlay Saweria tidak valid.');
    }

    if (this.saweriaConnected && this.saweriaKey === streamKey) {
      return { status: 'already_connected', streamKey };
    }

    await this.disconnectSaweria();

    this.saweriaKey = streamKey;
    this.saweriaConnecting = true;
    this.autoReconnect = true;

    return new Promise((resolve, reject) => {
      let settled = false;
      const wsUrl = `wss://events.saweria.co/stream?streamKey=${encodeURIComponent(streamKey)}`;

      try {
        const ws = new WebSocket(wsUrl, {
          headers: {
            Origin: 'https://saweria.co',
            'User-Agent': 'Mozilla/5.0 VexoraStream/1.1'
          }
        });
        this.saweriaWs = ws;

        const connectTimeout = setTimeout(() => {
          if (!settled) {
            settled = true;
            this.saweriaConnecting = false;
            try { ws.terminate(); } catch (_) {}
            reject(new Error('Waktu koneksi ke server Saweria habis (timeout). Periksa koneksi internet / Stream Key.'));
          }
        }, 10000);

        ws.on('open', () => {
          clearTimeout(connectTimeout);
          this.saweriaConnected = true;
          this.saweriaConnecting = false;
          queueManager.setDonationStatus(true, streamKey);
          console.log(`[Saweria] Terhubung real-time ke Saweria StreamSocket!`);

          if (this.pingTimer) clearInterval(this.pingTimer);
          this.pingTimer = setInterval(() => {
            if (this.saweriaWs && this.saweriaWs.readyState === WebSocket.OPEN) {
              try { this.saweriaWs.ping(); } catch (_) {}
            }
          }, 25000);

          if (!settled) {
            settled = true;
            resolve({ status: 'connected', streamKey });
          }
        });

        ws.on('message', (rawBuf) => {
          try {
            const parsed = JSON.parse(String(rawBuf));
            if (!parsed) return;
            const rate = rulesManager.getConfig().donationsConfig?.coinRateIdr || 250;

            // Saweria mengirim { type: 'donation', data: [...] } atau { type: 'donation', data: {...} }
            if (Array.isArray(parsed.data)) {
              parsed.data.forEach((item) => {
                const ev = normalizeDonationEvent('saweria', item, rate);
                if (ev) queueManager.addEvent(ev);
              });
            } else if (parsed.type === 'donation' || parsed.data || parsed.donator_name || parsed.amount_raw) {
              const ev = normalizeDonationEvent('saweria', parsed, rate);
              if (ev) queueManager.addEvent(ev);
            }
          } catch (err) {
            console.warn('[Saweria] Gagal memproses paket pesan:', err.message);
          }
        });

        ws.on('close', () => {
          this.saweriaConnected = false;
          this.saweriaConnecting = false;
          if (this.pingTimer) {
            clearInterval(this.pingTimer);
            this.pingTimer = null;
          }
          queueManager.setDonationStatus(false, this.saweriaKey);
          if (this.autoReconnect) {
            this.scheduleReconnect();
          }
        });

        ws.on('error', (err) => {
          clearTimeout(connectTimeout);
          this.saweriaConnecting = false;
          if (!settled) {
            settled = true;
            reject(new Error(`Gagal terhubung ke Saweria: ${err.message}`));
          }
        });
      } catch (err) {
        this.saweriaConnecting = false;
        reject(err);
      }
    });
  }

  scheduleReconnect() {
    if (this.reconnectTimer || !this.autoReconnect || !this.saweriaKey) return;
    this.reconnectTimer = setTimeout(async () => {
      this.reconnectTimer = null;
      if (this.autoReconnect && this.saweriaKey) {
        try {
          await this.connectSaweria(this.saweriaKey);
        } catch (_) {
          this.scheduleReconnect();
        }
      }
    }, 6000);
  }

  async disconnectSaweria() {
    this.autoReconnect = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    if (this.saweriaWs) {
      try {
        this.saweriaWs.removeAllListeners();
        this.saweriaWs.close();
      } catch (_) {}
      this.saweriaWs = null;
    }
    this.saweriaConnected = false;
    this.saweriaConnecting = false;
    queueManager.setDonationStatus(false, this.saweriaKey);
  }

  /**
   * Memproses payload HTTP Webhook dari Sociabuzz, Saweria, Trakteer, BagiBagi, Tako, KaryaKarsa, dll.
   */
  handleIncomingWebhook(provider, bodyPayload) {
    const rate = rulesManager.getConfig().donationsConfig?.coinRateIdr || 250;

    // Jika payload berisi array donasi
    if (Array.isArray(bodyPayload?.data)) {
      const events = [];
      for (const item of bodyPayload.data) {
        const ev = normalizeDonationEvent(provider, item, rate);
        if (ev) {
          this.webhookReceivedCount += 1;
          queueManager.addEvent(ev);
          events.push(ev);
        }
      }
      return events;
    }

    const ev = normalizeDonationEvent(provider, bodyPayload || {}, rate);
    if (ev) {
      this.webhookReceivedCount += 1;
      queueManager.addEvent(ev);
    }
    return ev;
  }

  getStatus() {
    return {
      saweriaConnected: this.saweriaConnected,
      saweriaConnecting: this.saweriaConnecting,
      saweriaKeyMasked: this.saweriaKey
        ? `${this.saweriaKey.slice(0, 4)}...${this.saweriaKey.slice(-4)}`
        : '',
      webhookReceivedCount: this.webhookReceivedCount
    };
  }
}

module.exports = new DonationConnector();
module.exports.extractSaweriaStreamKey = extractSaweriaStreamKey;
