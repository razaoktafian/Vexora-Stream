/**
 * Vexora Stream - Twitch Live Chat Connector
 * Terhubung ke Twitch IRC WebSocket (wss://irc-ws.chat.twitch.tv:443) secara anonim (tanpa login/OAuth)
 * Mendukung Chat real-time, Bits/Cheer, Sub/Resub, Raid, serta polling jumlah penonton live.
 */

const WebSocket = require('ws');
const { normalizeTwitchEvent } = require('../services/eventNormalizer');
const queueManager = require('../services/queueManager');

const TWITCH_IRC_WSS = 'wss://irc-ws.chat.twitch.tv:443';
const TWITCH_GQL_URL = 'https://gql.twitch.tv/gql';
const TWITCH_PUBLIC_CLIENT_ID = 'kimne78kx3ncx6brgo4mv6wki5h1ko';

function unescapeIrcTag(val = '') {
  return String(val)
    .replace(/\\s/g, ' ')
    .replace(/\\:/g, ';')
    .replace(/\\r/g, '\r')
    .replace(/\\n/g, '\n')
    .replace(/\\\\/g, '\\');
}

function parseIrcTags(rawTags = '') {
  const tags = {};
  if (!rawTags) return tags;
  const parts = rawTags.split(';');
  for (const part of parts) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) {
      tags[part] = true;
    } else {
      const k = part.slice(0, eqIdx);
      const v = part.slice(eqIdx + 1);
      tags[k] = unescapeIrcTag(v);
    }
  }
  return tags;
}

class TwitchConnector {
  constructor() {
    this.ws = null;
    this.currentChannel = '';
    this.isConnected = false;
    this.isConnecting = false;
    this.autoReconnect = true;
    this.reconnectTimer = null;
    this.viewerPollTimer = null;
    this.keepaliveTimer = null;
    this.lastFollowerCount = null;
    this.lineBuffer = '';
  }

  parseChannel(input) {
    let raw = String(input || '').trim();
    if (!raw) throw new Error('Username / URL Channel Twitch tidak boleh kosong.');

    // Ekstrak dari URL twitch.tv/namachannel
    const urlMatch = raw.match(/twitch\.tv\/([a-zA-Z0-9_]{2,25})/i);
    if (urlMatch) {
      return urlMatch[1].toLowerCase();
    }

    raw = raw.replace(/^[@#]+/, '').split(/[/?&\s]/)[0].toLowerCase();
    if (!/^[a-z0-9_]{2,25}$/.test(raw)) {
      throw new Error('Format username Twitch tidak valid (gunakan huruf, angka, atau underscore).');
    }
    return raw;
  }

  async connect(input) {
    const channel = this.parseChannel(input);

    if (this.isConnected && this.currentChannel === channel) {
      return { status: 'already_connected', channel };
    }

    await this.disconnect();

    this.currentChannel = channel;
    this.isConnecting = true;
    this.autoReconnect = true;

    return new Promise((resolve, reject) => {
      let settled = false;
      const timeout = setTimeout(() => {
        if (!settled) {
          settled = true;
          this.disconnect();
          reject(new Error('Waktu koneksi ke Twitch IRC habis (Timeout). Periksa koneksi internet Anda.'));
        }
      }, 10000);

      try {
        const ws = new WebSocket(TWITCH_IRC_WSS);
        this.ws = ws;

        ws.on('open', () => {
          this.lineBuffer = '';
          const anonNick = `justinfan${Math.floor(10000 + Math.random() * 89999)}`;
          ws.send('CAP REQ :twitch.tv/tags twitch.tv/commands twitch.tv/membership');
          ws.send('PASS SCHMOOPIIE');
          ws.send(`NICK ${anonNick}`);
          ws.send(`JOIN #${channel}`);

          if (this.keepaliveTimer) clearInterval(this.keepaliveTimer);
          this.keepaliveTimer = setInterval(() => {
            if (this.ws && this.ws.readyState === WebSocket.OPEN) {
              try {
                this.ws.send('PING :vexora');
              } catch (_) {}
            }
          }, 45000);
        });

        ws.on('message', (data) => {
          const rawChunk = this.lineBuffer + data.toString('utf8');
          const parts = rawChunk.split(/\r?\n/);
          this.lineBuffer = parts.pop() || '';
          const lines = parts.filter(Boolean);

          for (const line of lines) {
            if (line.startsWith('PING') || line.includes(' PING ')) {
              const payload = line.includes(':') ? line.slice(line.indexOf(':')) : ':tmi.twitch.tv';
              ws.send(`PONG ${payload}`);
              continue;
            }

            if (line.includes(' RECONNECT')) {
              console.log(`[Twitch] Server meminta RECONNECT pada #${channel}, menyambung ulang...`);
              try { ws.close(); } catch (_) {}
              return;
            }

            // Konfirmasi berhasil join ke room channel (#channel)
            if (
              !settled &&
              (line.includes(` 366 `) || line.includes(` ROOMSTATE #${channel}`) || line.includes(` JOIN #${channel}`))
            ) {
              settled = true;
              clearTimeout(timeout);
              this.isConnected = true;
              this.isConnecting = false;
              queueManager.setTwitchStatus(true, channel, 0);
              this.startViewerPolling(channel);
              console.log(`[Twitch] Terhubung ke Live Chat #${channel}`);
              resolve({ status: 'connected', channel });
            }

            this.handleIrcLine(line);
          }
        });

        ws.on('error', (err) => {
          console.error(`[Twitch] WebSocket error (#${channel}):`, err.message);
          if (!settled) {
            settled = true;
            clearTimeout(timeout);
            this.isConnected = false;
            this.isConnecting = false;
            queueManager.setTwitchStatus(false, channel, 0);
            reject(new Error(`Gagal terhubung ke Twitch: ${err.message}`));
          }
        });

        ws.on('close', () => {
          const wasConnected = this.isConnected;
          this.isConnected = false;
          this.isConnecting = false;
          this.lineBuffer = '';
          if (this.keepaliveTimer) {
            clearInterval(this.keepaliveTimer);
            this.keepaliveTimer = null;
          }
          this.stopViewerPolling();
          queueManager.setTwitchStatus(false, this.currentChannel, 0);

          if (!settled) {
            settled = true;
            clearTimeout(timeout);
            reject(new Error('Koneksi Twitch ditutup sebelum selesai bergabung.'));
            return;
          }

          if (wasConnected && this.autoReconnect && this.currentChannel) {
            console.log(`[Twitch] Koneksi terputus, mencoba sambung ulang ke #${this.currentChannel} dalam 4 detik...`);
            this.reconnectTimer = setTimeout(() => {
              if (this.autoReconnect && this.currentChannel) {
                this.connect(this.currentChannel).catch(() => {});
              }
            }, 4000);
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

  handleIrcLine(line) {
    if (!line) return;
    let rest = line;
    let tags = {};

    // Pisahkan @tags dengan aman berdasarkan batas prefix IRC ':user!...' atau ':tmi.twitch.tv'
    if (rest.startsWith('@')) {
      const prefixBoundary = rest.search(/\s:(?:[^\s!]+![^\s@]+@[^\s]+|tmi\.twitch\.tv)\s/i);
      const splitIdx = prefixBoundary !== -1 ? prefixBoundary : rest.indexOf(' ');
      if (splitIdx !== -1) {
        tags = parseIrcTags(rest.slice(1, splitIdx));
        rest = rest.slice(splitIdx + 1).trimStart();
      }
    }

    // Prefix (:nick!user@host)
    let prefix = '';
    if (rest.startsWith(':')) {
      const spaceIdx = rest.indexOf(' ');
      if (spaceIdx !== -1) {
        prefix = rest.slice(1, spaceIdx);
        rest = rest.slice(spaceIdx + 1).trimStart();
      }
    }

    // Gunakan flag /s (dotAll) agar pesan dengan karakter invisible 7TV/Chatterino, emoji kompleks, atau baris baru tidak pernah gagal ter-parse
    const privMatch = rest.match(/^PRIVMSG\s+#([^\s]+)\s+:?(.*)$/is);
    if (privMatch) {
      let text = privMatch[2] || '';
      // Bersihkan /me ACTION wrapper jika ada (tetap tampilkan pesannya)
      if (text.startsWith('\u0001ACTION ')) {
        text = text.replace(/^\u0001ACTION\s+/i, '').replace(/\u0001$/, '');
      }
      // Bersihkan karakter bypass duplikat 7TV / Chatterino (U+E0000, U+034F, kontrol ASCII)
      text = text
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .replace(/[\u{E0000}-\u{E007F}]/gu, '')
        .trim();

      const loginName = (prefix.split('!')[0] || tags.login || tags['display-name'] || 'twitch_user').toLowerCase();
      const ev = normalizeTwitchEvent('chat', {
        tags,
        username: loginName,
        text
      });
      if (ev) queueManager.addEvent(ev);
      return;
    }

    const noticeMatch = rest.match(/^USERNOTICE\s+#([^\s]+)(?:\s+:?(.*))?$/is);
    if (noticeMatch) {
      const text = String(noticeMatch[2] || '')
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .replace(/[\u{E0000}-\u{E007F}]/gu, '')
        .trim();
      const ev = normalizeTwitchEvent('usernotice', {
        tags,
        username: (tags.login || prefix.split('!')[0] || tags['display-name'] || 'twitch_user').toLowerCase(),
        text
      });
      if (ev) queueManager.addEvent(ev);
    }
  }

  startViewerPolling(channel) {
    this.stopViewerPolling();

    const poll = async () => {
      if (!this.isConnected || this.currentChannel !== channel) return;
      try {
        const res = await fetch(TWITCH_GQL_URL, {
          method: 'POST',
          headers: {
            'Client-Id': TWITCH_PUBLIC_CLIENT_ID,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            query: `query($login: String!) { user(login: $login) { followers { totalCount } stream { viewersCount } } }`,
            variables: { login: channel }
          })
        });
        if (res.ok) {
          const json = await res.json();
          const userNode = json?.data?.user;
          const viewers = Number(userNode?.stream?.viewersCount) || 0;
          const followersCount = typeof userNode?.followers?.totalCount === 'number' ? userNode.followers.totalCount : null;

          if (this.isConnected && this.currentChannel === channel) {
            queueManager.setTwitchStatus(true, channel, viewers);

            if (followersCount !== null) {
              if (this.lastFollowerCount !== null && followersCount > this.lastFollowerCount) {
                const diff = Math.min(3, followersCount - this.lastFollowerCount);
                for (let i = 0; i < diff; i++) {
                  queueManager.addEvent({
                    id: `tw_follow_${Date.now()}_${i}`,
                    platform: 'twitch',
                    type: 'follow',
                    user: {
                      id: 'tw_new_follower',
                      username: 'twitch_follower',
                      nickname: 'Follower Twitch Baru',
                      avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=TwitchFollow&backgroundColor=9146ff',
                      badges: []
                    },
                    content: {
                      text: `💜 Baru saja Follow channel #${channel} di Twitch!`
                    },
                    timestamp: Date.now()
                  });
                }
              }
              this.lastFollowerCount = followersCount;
            }
          }
        }
      } catch (_) {
        // Abaikan kegagalan polling viewer count
      }
    };

    poll();
    this.viewerPollTimer = setInterval(poll, 20000);
  }

  stopViewerPolling() {
    this.lastFollowerCount = null;
    if (this.viewerPollTimer) {
      clearInterval(this.viewerPollTimer);
      this.viewerPollTimer = null;
    }
  }

  async disconnect() {
    this.autoReconnect = false;
    this.lineBuffer = '';
    if (this.keepaliveTimer) {
      clearInterval(this.keepaliveTimer);
      this.keepaliveTimer = null;
    }
    this.stopViewerPolling();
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
    queueManager.setTwitchStatus(false, '', 0);
    console.log('[Twitch] Koneksi Live Chat dihentikan.');
  }
}

module.exports = new TwitchConnector();

