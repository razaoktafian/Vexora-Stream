/**
 * Vexora Stream - Direct YouTube InnerTube Live Chat Connector
 * Terhubung langsung ke YouTube Live Chat (youtubei/v1/live_chat/get_live_chat)
 * dengan header browser modern tanpa API key berbayar & tanpa library pihak ketiga yang usang.
 */

const { generateEventId } = require('../services/eventNormalizer');
const queueManager = require('../services/queueManager');

const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9,id;q=0.8',
  Cookie: 'CONSENT=YES+cb'
};

function runsToText(runs) {
  if (!Array.isArray(runs)) return '';
  return runs
    .map((r) => {
      if (typeof r.text === 'string') return r.text;
      if (r.emoji) {
        const label =
          r.emoji.shortcuts?.[0] ||
          r.emoji.searchTerms?.[0] ||
          r.emoji.image?.accessibility?.accessibilityData?.label ||
          '';
        if (r.emoji.isCustomEmoji) {
          return label || '✨';
        }
        return r.emoji.emojiId || label || '✨';
      }
      return '';
    })
    .join('');
}

function colorIntToHex(colorNum) {
  if (!colorNum) return '#e91e63';
  const hex = (Number(colorNum) >>> 0).toString(16).padStart(8, '0');
  return `#${hex.slice(2)}`;
}

class YouTubeConnector {
  constructor() {
    this.currentTarget = '';
    this.displayTarget = '';
    this.liveId = '';
    this.apiKey = '';
    this.clientVersion = '2.20261125.00.00';
    this.continuation = '';
    this.isConnected = false;
    this.isConnecting = false;
    this.autoReconnect = true;
    this.chatPollTimer = null;
    this.viewerPollTimer = null;
    this.reconnectTimer = null;
    this.lastSubCount = null;
    this.seenMessageIds = new Set();
    this.connectedAtMs = 0;
  }

  /**
   * Parse input dari streamer (URL watch, youtu.be, /live/, studio.youtube.com, Video ID, Channel ID, atau @handle)
   */
  parseInput(input) {
    const raw = String(input || '').trim();
    if (!raw) throw new Error('Target YouTube Live tidak boleh kosong.');

    // 1. Format URL Video / Live / Studio
    const urlVideoMatch = raw.match(
      /(?:watch\?v=|youtu\.be\/|\/live\/|\/video\/|live_chat\?v=)([a-zA-Z0-9_-]{11})/
    );
    if (urlVideoMatch) {
      return { liveId: urlVideoMatch[1] };
    }

    // 2. Video ID 11 karakter murni
    if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) {
      return { liveId: raw };
    }

    // 3. URL Channel Handle (youtube.com/@nama)
    const handleUrlMatch = raw.match(/youtube\.com\/(@[a-zA-Z0-9_.-]+)/i);
    if (handleUrlMatch) {
      return { handle: handleUrlMatch[1] };
    }

    // 4. URL Channel ID (youtube.com/channel/UC...)
    const chanUrlMatch = raw.match(/youtube\.com\/channel\/(UC[a-zA-Z0-9_-]{20,})/i);
    if (chanUrlMatch) {
      return { channelId: chanUrlMatch[1] };
    }

    // 5. Handle langsung (@nama)
    if (raw.startsWith('@')) {
      return { handle: raw.split(/[/?&\s]/)[0] };
    }

    // 6. Channel ID langsung (UC...)
    if (raw.startsWith('UC') && raw.length >= 22) {
      return { channelId: raw.split(/[/?&\s]/)[0] };
    }

    return { handle: `@${raw.replace(/^@/, '').split(/[/?&\s]/)[0]}` };
  }

  /**
   * Resolusi @handle atau Channel ID menjadi Video ID (liveId) aktif
   */
  async resolveLiveVideoId(parsed) {
    if (parsed.liveId) return parsed.liveId;

    const pageUrl = parsed.channelId
      ? `https://www.youtube.com/channel/${encodeURIComponent(parsed.channelId)}/live`
      : `https://www.youtube.com/${parsed.handle}/live`;

    const res = await fetch(pageUrl, { headers: BROWSER_HEADERS, redirect: 'follow' });
    if (!res.ok) {
      throw new Error(`Gagal membuka halaman channel YouTube (HTTP ${res.status}).`);
    }
    const html = await res.text();

    const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="https:\/\/www\.youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})"/i);
    if (canonicalMatch) {
      return canonicalMatch[1];
    }

    const videoIdMatch = html.match(/"videoDetails"\s*:\s*\{\s*"videoId"\s*:\s*"([a-zA-Z0-9_-]{11})"/);
    if (videoIdMatch && html.includes('"isLive":true')) {
      return videoIdMatch[1];
    }

    throw new Error('Channel YouTube tersebut sedang tidak LIVE saat ini.');
  }

  /**
   * Ambil kredensial sesi InnerTube & token continuation dari halaman /live_chat?v=VIDEO_ID
   */
  async fetchLiveChatSession(liveId) {
    const chatUrl = `https://www.youtube.com/live_chat?v=${encodeURIComponent(liveId)}`;
    const res = await fetch(chatUrl, { headers: BROWSER_HEADERS });
    if (!res.ok) {
      throw new Error(`Gagal memuat halaman YouTube Live Chat (HTTP ${res.status}).`);
    }
    const html = await res.text();

    if (/Live chat is disabled|Chat dinonaktifkan/i.test(html)) {
      throw new Error('Fitur Live Chat dinonaktifkan pada siaran YouTube ini.');
    }

    const apiKeyMatch = html.match(/"INNERTUBE_API_KEY"\s*:\s*"([^"]+)"/);
    const clientVerMatch = html.match(/"INNERTUBE_CLIENT_VERSION"\s*:\s*"([^"]+)"/);
    const contMatches = [...html.matchAll(/"continuation"\s*:\s*"([^"]+)"/g)].map((m) => m[1]);

    if (!apiKeyMatch || contMatches.length === 0) {
      // Cek halaman watch untuk memastikan apakah video memang live atau sudah berakhir
      const watchRes = await fetch(`https://www.youtube.com/watch?v=${encodeURIComponent(liveId)}`, {
        headers: BROWSER_HEADERS
      });
      const watchHtml = await watchRes.text();
      if (/"isReplay"\s*:\s*true/.test(watchHtml) || (!watchHtml.includes('"isLive":true') && !watchHtml.includes('"isLiveNow":true'))) {
        throw new Error('Video YouTube ini bukan siaran LIVE aktif atau sudah selesai.');
      }
      throw new Error('Token sesi YouTube Live Chat tidak ditemukan (pastikan Live Chat aktif dan publik/tidak terbatas usia).');
    }

    // Pilih continuation "Live chat (Semua pesan)" (selected:false pada subMenuItems) agar YouTube Top Chat tidak menyembunyikan pesan penonton tertentu!
    const allChatMenuMatch = html.match(
      /"subMenuItems"\s*:\s*\[[\s\S]*?\{\s*[^}]*"selected"\s*:\s*false[\s\S]*?"continuation"\s*:\s*"([^"]+)"/
    );
    const continuation =
      (allChatMenuMatch && allChatMenuMatch[1]) ||
      contMatches[2] ||
      contMatches[contMatches.length - 1] ||
      contMatches[0];

    return {
      apiKey: apiKeyMatch[1],
      clientVersion: clientVerMatch ? clientVerMatch[1] : '2.20261125.00.00',
      continuation
    };
  }

  async connect(input) {
    const parsed = this.parseInput(input);
    const targetKey = JSON.stringify(parsed);

    if (this.isConnected && this.currentTarget === targetKey) {
      return { status: 'already_connected', target: this.displayTarget, liveId: this.liveId };
    }

    await this.disconnect();

    this.currentTarget = targetKey;
    this.isConnecting = true;
    this.autoReconnect = true;

    try {
      const liveId = await this.resolveLiveVideoId(parsed);
      const session = await this.fetchLiveChatSession(liveId);

      this.liveId = liveId;
      this.apiKey = session.apiKey;
      this.clientVersion = session.clientVersion;
      this.continuation = session.continuation;
      this.connectedAtMs = Date.now();
      this.seenMessageIds.clear();

      this.isConnected = true;
      this.isConnecting = false;
      this.displayTarget = parsed.handle || parsed.liveId || liveId;

      queueManager.setYouTubeStatus(true, this.displayTarget);
      this.startChatPolling(true);
      this.startViewerPolling(liveId, this.displayTarget);

      console.log(`[YouTube] Berhasil terhubung ke Live Chat: ${this.displayTarget} (Video ID: ${liveId})`);
      return { status: 'connected', target: this.displayTarget, liveId };
    } catch (err) {
      this.isConnected = false;
      this.isConnecting = false;
      this.stopViewerPolling();
      queueManager.setYouTubeStatus(false, '', 0);
      console.error(`[YouTube] Gagal terhubung ke ${input}:`, err.message);
      throw err;
    }
  }

  startChatPolling(isInitialFetch = false) {
    if (this.chatPollTimer) {
      clearTimeout(this.chatPollTimer);
      this.chatPollTimer = null;
    }
    if (!this.isConnected || !this.continuation || !this.apiKey) return;

    const pollOnce = async (initial) => {
      if (!this.isConnected) return;
      let nextDelayMs = 1500;

      try {
        const url = `https://www.youtube.com/youtubei/v1/live_chat/get_live_chat?key=${encodeURIComponent(this.apiKey)}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            ...BROWSER_HEADERS,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            context: {
              client: {
                clientName: 'WEB',
                clientVersion: this.clientVersion
              }
            },
            continuation: this.continuation
          })
        });

        if (!res.ok) {
          throw new Error(`InnerTube HTTP ${res.status}`);
        }

        const json = await res.json();
        const liveChatCont = json?.continuationContents?.liveChatContinuation;

        if (!liveChatCont) {
          // Stream mungkin baru saja selesai
          console.warn('[YouTube] liveChatContinuation kosong — mencoba refresh sesi...');
          if (this.autoReconnect) this.scheduleReconnect();
          return;
        }

        const actions = liveChatCont.actions || [];
        for (const action of actions) {
          const ev = this.parseLiveChatAction(action, initial);
          if (ev) {
            queueManager.addEvent(ev);
          }
        }

        const contObj = liveChatCont.continuations?.[0];
        const nextCont =
          contObj?.invalidationContinuationData?.continuation ||
          contObj?.timedContinuationData?.continuation ||
          contObj?.reloadContinuationData?.continuation;

        const timeoutMs =
          contObj?.timedContinuationData?.timeoutMs ||
          contObj?.invalidationContinuationData?.timeoutMs;

        if (nextCont) {
          this.continuation = nextCont;
        }
        if (timeoutMs) {
          nextDelayMs = Math.max(1000, Math.min(4000, Number(timeoutMs)));
        }
      } catch (err) {
        console.warn('[YouTube] Polling chat sementara tertunda:', err.message);
        nextDelayMs = 3500;
      }

      if (this.isConnected) {
        this.chatPollTimer = setTimeout(() => pollOnce(false), nextDelayMs);
      }
    };

    pollOnce(isInitialFetch);
  }

  parseLiveChatAction(action, isInitialFetch = false) {
    const item =
      action?.addChatItemAction?.item ||
      action?.addLiveChatTickerItemAction?.item;
    if (!item) return null;

    const renderer =
      item.liveChatTextMessageRenderer ||
      item.liveChatPaidMessageRenderer ||
      item.liveChatPaidStickerRenderer ||
      item.liveChatMembershipItemRenderer ||
      item.sponsorshipsLiveChatGiftPurchaseAnnouncementRenderer;

    if (!renderer) return null;

    const msgId = renderer.id;
    if (msgId) {
      if (this.seenMessageIds.has(msgId)) return null;
      this.seenMessageIds.add(msgId);
      if (this.seenMessageIds.size > 1000) {
        const oldest = this.seenMessageIds.values().next().value;
        this.seenMessageIds.delete(oldest);
      }
    }

    const tsMs = renderer.timestampUsec
      ? Math.floor(Number(renderer.timestampUsec) / 1000)
      : Date.now();

    // Saat pertama kali klik Hubungkan, catat ID chat lama agar tidak membanjiri overlay/TTS,
    // tetapi tetap tampilkan chat terbaru dalam 20 detik terakhir
    if (isInitialFetch && tsMs < this.connectedAtMs - 20000) {
      return null;
    }

    // Gift Memberships Announcement
    if (item.sponsorshipsLiveChatGiftPurchaseAnnouncementRenderer) {
      const header = renderer.header?.sponsorshipsLiveChatGiftPurchaseHeaderRenderer;
      const authorName = header?.authorName?.simpleText || 'Sultan YouTube';
      const thumbs = header?.authorPhoto?.thumbnails || [];
      const avatar = thumbs.length > 0 ? thumbs[thumbs.length - 1].url : 'https://www.gstatic.com/youtube/img/branding/favicon/favicon_144x144.png';
      const primaryText = runsToText(header?.primaryText?.runs) || 'Membagikan Gift Membership YouTube!';

      return {
        id: msgId || generateEventId('youtube', 'subscribe'),
        platform: 'youtube',
        type: 'subscribe',
        user: {
          id: renderer.authorExternalChannelId || authorName,
          username: authorName,
          nickname: authorName,
          avatar,
          badges: ['member', 'gifter']
        },
        content: {
          text: `🎁 ${primaryText}`
        },
        timestamp: tsMs
      };
    }

    const authorName = renderer.authorName?.simpleText || 'YouTube Viewer';
    const thumbs = renderer.authorPhoto?.thumbnails || [];
    const avatar =
      thumbs.length > 0
        ? thumbs[thumbs.length - 1].url
        : 'https://www.gstatic.com/youtube/img/branding/favicon/favicon_144x144.png';

    const badges = [];
    if (Array.isArray(renderer.authorBadges)) {
      for (const b of renderer.authorBadges) {
        const iconType = b?.liveChatAuthorBadgeRenderer?.icon?.iconType;
        if (iconType === 'OWNER') badges.push('owner');
        else if (iconType === 'MODERATOR') badges.push('moderator');
        else if (iconType === 'VERIFIED') badges.push('verified');
        else if (b?.liveChatAuthorBadgeRenderer?.customThumbnail) badges.push('member');
      }
    }

    // Member / Milestone Baru (liveChatMembershipItemRenderer)
    if (item.liveChatMembershipItemRenderer) {
      const subText =
        runsToText(renderer.headerSubtext?.runs) ||
        runsToText(renderer.headerPrimaryText?.runs) ||
        'Bergabung menjadi Member YouTube!';
      const userNote = runsToText(renderer.message?.runs);

      return {
        id: msgId || generateEventId('youtube', 'subscribe'),
        platform: 'youtube',
        type: 'subscribe',
        user: {
          id: renderer.authorExternalChannelId || authorName,
          username: authorName,
          nickname: authorName,
          avatar,
          badges: [...badges, 'member']
        },
        content: {
          text: userNote ? `⭐ ${subText} — "${userNote}"` : `⭐ ${subText}`
        },
        timestamp: tsMs
      };
    }

    // Super Chat / Super Sticker
    const isSuperChat = Boolean(item.liveChatPaidMessageRenderer || item.liveChatPaidStickerRenderer);
    if (isSuperChat) {
      const amount = renderer.purchaseAmountText?.simpleText || 'Super Chat';
      const color = colorIntToHex(renderer.bodyBackgroundColor || renderer.backgroundColor);
      const scText =
        runsToText(renderer.message?.runs) ||
        renderer.sticker?.accessibility?.accessibilityData?.label ||
        'Mengirim Super Chat!';

      return {
        id: msgId || generateEventId('youtube', 'superchat'),
        platform: 'youtube',
        type: 'superchat',
        user: {
          id: renderer.authorExternalChannelId || authorName,
          username: authorName,
          nickname: authorName,
          avatar,
          badges: [...badges, 'superchat']
        },
        content: {
          text: scText,
          superchat: {
            amount,
            currency: 'IDR',
            tierColor: color
          }
        },
        timestamp: tsMs
      };
    }

    // Chat Teks Reguler
    const messageText = runsToText(renderer.message?.runs);
    if (!messageText) return null;

    return {
      id: msgId || generateEventId('youtube', 'chat'),
      platform: 'youtube',
      type: 'chat',
      user: {
        id: renderer.authorExternalChannelId || authorName,
        username: authorName,
        nickname: authorName,
        avatar,
        badges
      },
      content: {
        text: messageText
      },
      timestamp: tsMs
    };
  }

  startViewerPolling(liveId, displayTarget) {
    this.stopViewerPolling();
    if (!liveId) return;

    const poll = async () => {
      if (!this.isConnected) return;
      try {
        const res = await fetch(`https://www.youtube.com/watch?v=${encodeURIComponent(liveId)}`, {
          headers: BROWSER_HEADERS
        });
        if (!res.ok) return;
        const html = await res.text();

        let viewers = 0;
        const concurrentMatch = html.match(/"concurrentViewers"\s*:\s*"(\d+)"/);
        const origViewMatch = html.match(
          /"videoViewCountRenderer"\s*:\s*\{[^}]*"isLive"\s*:\s*true[^}]*"originalViewCount"\s*:\s*"(\d+)"/
        );
        const runsMatch = html.match(
          /"videoViewCountRenderer"\s*:\s*\{\s*"viewCount"\s*:\s*\{\s*"runs"\s*:\s*\[\s*\{\s*"text"\s*:\s*"([0-9.,]+)"/
        );

        if (concurrentMatch) {
          viewers = parseInt(concurrentMatch[1], 10);
        } else if (origViewMatch) {
          viewers = parseInt(origViewMatch[1], 10);
        } else if (runsMatch) {
          viewers = parseInt(runsMatch[1].replace(/[.,]/g, ''), 10);
        }

        if (!Number.isNaN(viewers) && this.isConnected) {
          queueManager.setYouTubeStatus(true, displayTarget, viewers);
        }

        // Deteksi kenaikan jumlah Subscriber YouTube jika angka eksak tersedia
        const exactSubMatch = html.match(
          /"subscriberCountText"\s*:\s*\{[^}]*"simpleText"\s*:\s*"([0-9.,]+)\s+subscriber/i
        );
        if (exactSubMatch) {
          const parsedSubs = parseInt(exactSubMatch[1].replace(/[.,]/g, ''), 10);
          if (!Number.isNaN(parsedSubs)) {
            if (this.lastSubCount !== null && parsedSubs > this.lastSubCount) {
              const diff = Math.min(3, parsedSubs - this.lastSubCount);
              for (let i = 0; i < diff; i++) {
                queueManager.addEvent({
                  id: `yt_sub_${Date.now()}_${i}`,
                  platform: 'youtube',
                  type: 'subscribe',
                  user: {
                    id: 'yt_new_sub',
                    username: 'Subscriber Baru',
                    nickname: 'Subscriber YouTube Baru',
                    avatar: 'https://www.gstatic.com/youtube/img/branding/favicon/favicon_144x144.png',
                    badges: ['verified']
                  },
                  content: {
                    text: '🔔 Baru saja Subscribe ke Channel YouTube!'
                  },
                  timestamp: Date.now()
                });
              }
            }
            this.lastSubCount = parsedSubs;
          }
        }
      } catch (_) {}
    };

    poll();
    this.viewerPollTimer = setInterval(poll, 15000);
  }

  stopViewerPolling() {
    this.lastSubCount = null;
    if (this.viewerPollTimer) {
      clearInterval(this.viewerPollTimer);
      this.viewerPollTimer = null;
    }
  }

  scheduleReconnect() {
    if (this.reconnectTimer || !this.autoReconnect) return;
    console.log('[YouTube] Mencoba sambung ulang otomatis dalam 6 detik...');
    this.reconnectTimer = setTimeout(async () => {
      this.reconnectTimer = null;
      if (this.autoReconnect && this.currentTarget) {
        try {
          const parsed = JSON.parse(this.currentTarget);
          const rawTarget = parsed.liveId || parsed.handle || parsed.channelId;
          this.isConnected = false;
          await this.connect(rawTarget);
        } catch (_) {
          this.scheduleReconnect();
        }
      }
    }, 6000);
  }

  async disconnect() {
    this.autoReconnect = false;
    this.stopViewerPolling();
    if (this.chatPollTimer) {
      clearTimeout(this.chatPollTimer);
      this.chatPollTimer = null;
    }
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.isConnected = false;
    this.isConnecting = false;
    this.continuation = '';
    this.seenMessageIds.clear();
    queueManager.setYouTubeStatus(false, '', 0);
    console.log('[YouTube] Koneksi Live Chat dihentikan.');
  }

  getStatus() {
    return {
      connected: this.isConnected,
      connecting: this.isConnecting,
      target: this.displayTarget,
      liveId: this.liveId
    };
  }
}

module.exports = new YouTubeConnector();
