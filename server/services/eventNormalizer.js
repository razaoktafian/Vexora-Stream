/**
 * Vexora Stream - Event Normalizer
 * Menstandarisasi event dari TikTok LIVE dan YouTube Live ke dalam Unified Schema.
 */

let eventCounter = 0;

function generateEventId(platform, type) {
  eventCounter = (eventCounter + 1) % 1000000;
  return `vex_${platform}_${type}_${Date.now()}_${eventCounter}`;
}

/**
 * Ekstraksi info user TikTok dari raw payload (kompatibel legacy & modern protobuf v3)
 */
function parseTikTokUser(rawData) {
  const u = rawData.user || {};
  const id = u.id || u.idStr || rawData.userId || rawData.uniqueId || 'anon_tt';
  const username = u.displayId || rawData.uniqueId || u.nickname || 'anonim';
  const nickname = u.nickname || rawData.nickname || u.displayId || rawData.uniqueId || 'Penonton TikTok';

  let avatar = rawData.profilePictureUrl || '';
  if (!avatar && u.avatarThumb?.urlList?.length) {
    avatar = u.avatarThumb.urlList[0];
  } else if (!avatar && u.avatarLarge?.urlList?.length) {
    avatar = u.avatarLarge.urlList[0];
  }
  if (!avatar) {
    avatar = 'https://p16-sign-va.tiktokcdn.com/tos-maliva-avt-0068/default.jpeg';
  }

  const badges = parseTikTokBadges(rawData, u);
  return { id, username, nickname, avatar, badges };
}

/**
 * Parse Badges pengguna TikTok
 */
function parseTikTokBadges(rawData, userObj = {}) {
  const u = rawData.user || userObj || {};
  const badges = [];

  const isMod = rawData.isModerator || u.userAttr?.isAdmin || u.userAttr?.isSuperAdmin;
  if (isMod) badges.push('moderator');

  const isSub = rawData.isSubscriber || u.isSubscribe;
  if (isSub) badges.push('subscriber');

  if (rawData.topGifterRank) badges.push(`top_${rawData.topGifterRank}`);

  if (Array.isArray(rawData.userBadges)) {
    rawData.userBadges.forEach((b) => {
      if (b.type && !badges.includes(b.type)) badges.push(b.type);
    });
  }

  if (Array.isArray(u.badgeList)) {
    u.badgeList.forEach((b) => {
      if (b.sceneType === 8 && !badges.includes('gifter')) badges.push('gifter');
      if (b.sceneType === 10 && !badges.includes('fan')) badges.push('fan');
    });
  }

  return badges;
}

/**
 * Normalisasi event dari TikTok Live Connector
 */
function normalizeTikTokEvent(type, rawData) {
  if (!rawData) return null;
  const timestamp = Date.now();

  switch (type) {
    case 'chat': {
      const user = parseTikTokUser(rawData);
      const text = rawData.content || rawData.comment || '';
      return {
        id: generateEventId('tiktok', 'chat'),
        platform: 'tiktok',
        type: 'chat',
        user,
        content: {
          text,
          emotes: rawData.emotes || []
        },
        timestamp
      };
    }

    case 'member': {
      const user = parseTikTokUser(rawData);
      return {
        id: generateEventId('tiktok', 'member'),
        platform: 'tiktok',
        type: 'member',
        user,
        content: {
          text: '👋 Bergabung ke siaran Live!'
        },
        timestamp
      };
    }

    case 'gift': {
      const user = parseTikTokUser(rawData);
      if (!user.badges.includes('gifter')) {
        user.badges.unshift('gifter');
      }

      const giftInfo = rawData.gift || rawData.giftDetails || {};
      const giftName = giftInfo.name || rawData.giftName || rawData.describe || 'Gift';
      const repeatCount = Number(rawData.repeatCount || giftInfo.repeat_count || 1);
      const diamondCount = Number(giftInfo.diamondCount || rawData.diamondCount || 1);
      const totalDiamonds = diamondCount * repeatCount;
      const giftId = rawData.giftId || giftInfo.id || giftInfo.gift_id;

      let giftPictureUrl = rawData.giftPictureUrl || '';
      if (!giftPictureUrl && giftInfo.image?.urlList?.length) {
        giftPictureUrl = giftInfo.image.urlList[0];
      } else if (!giftPictureUrl && giftInfo.giftImage?.urlList?.length) {
        giftPictureUrl = giftInfo.giftImage.urlList[0];
      }

      return {
        id: generateEventId('tiktok', 'gift'),
        platform: 'tiktok',
        type: 'gift',
        user,
        content: {
          text: `Mengirim ${repeatCount}x ${giftName}`,
          gift: {
            name: giftName,
            id: giftId,
            count: repeatCount,
            diamonds: totalDiamonds,
            icon: giftPictureUrl,
            repeatEnd: Boolean(rawData.repeatEnd)
          }
        },
        timestamp
      };
    }

    case 'like': {
      const user = parseTikTokUser(rawData);
      const likeCount = Number(rawData.count || rawData.likeCount || 1);
      const totalLikes = Number(rawData.total || rawData.totalLikeCount || 0);

      return {
        id: generateEventId('tiktok', 'like'),
        platform: 'tiktok',
        type: 'like',
        user,
        content: {
          likeCount,
          totalLikes,
          text: `Memberikan ${likeCount} Like`
        },
        timestamp
      };
    }

/**
 * Deteksi apakah event TikTok merupakan aksi Share (membagikan live)
 */
function isTikTokShareEvent(type, rawData) {
  if (type === 'share') return true;
  if (type === 'follow') return false;
  if (!rawData) return false;

  // 1. Cek displayType secara eksplisit
  const displayType = String(rawData.displayType || '').toLowerCase();
  if (displayType === 'share' || displayType.includes('share') || displayType.includes('membagikan')) {
    return true;
  }
  if (displayType === 'follow' || displayType.includes('follow') || displayType.includes('mengikuti')) {
    return false;
  }

  // 2. Cek action numeric/string TikTok Protobuf (action 3 = share, action 1 = follow)
  const actionNum = Number(rawData.action);
  if (actionNum === 3) return true;
  if (actionNum === 1) return false;

  // 3. Cek properti share spesifik TikTok WebcastSocialMessage
  if (rawData.shareType !== undefined && rawData.shareType !== null && rawData.shareType !== '' && rawData.shareType !== 0) {
    return true;
  }
  if (rawData.shareTarget !== undefined && rawData.shareTarget !== null && rawData.shareTarget !== '') {
    return true;
  }
  if (Number(rawData.shareCount) > 0) {
    return true;
  }
  if (rawData.shareDisplayStyle) {
    return true;
  }

  // 4. Cek displayText key & defaultPattern
  const displayText = rawData.common?.displayText || rawData.displayText || {};
  const displayKey = String(displayText.key || '').toLowerCase();
  if (displayKey.includes('share') || displayKey.includes('membagikan')) {
    return true;
  }
  if (displayKey.includes('follow') || displayKey.includes('mengikuti')) {
    return false;
  }

  const defaultPattern = String(displayText.defaultPattern || '').toLowerCase();
  if (defaultPattern.includes('share') || defaultPattern.includes('membagikan')) {
    return true;
  }
  if (defaultPattern.includes('follow') || defaultPattern.includes('mengikuti')) {
    return false;
  }

  // 5. Cek label fallback
  const label = String(rawData.label || '').toLowerCase();
  if (label.includes('share') || label.includes('membagikan')) {
    return true;
  }
  if (label.includes('follow') || label.includes('mengikuti')) {
    return false;
  }

  return false;
}

    case 'subscribe': {
      const user = parseTikTokUser(rawData);
      if (!user.badges.includes('subscriber')) user.badges.unshift('subscriber');
      const userDisplayName = user.nickname || user.username || 'Penonton';
      return {
        id: generateEventId('tiktok', 'subscribe'),
        platform: 'tiktok',
        type: 'subscribe',
        subSource: 'tiktok_sub',
        user,
        content: {
          text: `${userDisplayName} berlangganan Super Fan / Subscribe di TikTok!`
        },
        timestamp
      };
    }

    case 'share':
    case 'follow':
    case 'social': {
      const user = parseTikTokUser(rawData);
      const isShare = isTikTokShareEvent(type, rawData);
      const eventType = isShare ? 'share' : 'follow';
      const userDisplayName = user.nickname || user.username || 'Penonton';

      return {
        id: generateEventId('tiktok', eventType),
        platform: 'tiktok',
        type: eventType,
        ...(eventType === 'follow' ? { subSource: 'tiktok_follow' } : {}),
        user,
        content: {
          text: isShare ? `${userDisplayName} membagikan live` : `${userDisplayName} mulai mengikuti`
        },
        timestamp
      };
    }

    default:
      return null;
  }
}

/**
 * Normalisasi event dari YouTube Live Chat
 */
function normalizeYouTubeEvent(type, rawData) {
  if (!rawData) return null;
  const timestamp = Date.now();

  switch (type) {
    case 'chat': {
      // Cek apakah chat merupakan Super Chat atau Super Sticker
      const isSuperChat = Boolean(rawData.superchat);
      const isMembership = Boolean(rawData.isMembership || rawData.membership);
      const eventType = isSuperChat ? 'superchat' : isMembership ? 'subscribe' : 'chat';

      // Ekstraksi pesan teks
      let messageText = '';
      if (Array.isArray(rawData.message)) {
        messageText = rawData.message.map((part) => (typeof part === 'string' ? part : part.text || part.altText || '')).join('');
      } else if (typeof rawData.message === 'string') {
        messageText = rawData.message;
      }

      // Ambil avatar terbaik
      let avatarUrl = '';
      if (Array.isArray(rawData.author?.thumbnail?.thumbnails) && rawData.author.thumbnail.thumbnails.length > 0) {
        avatarUrl = rawData.author.thumbnail.thumbnails[rawData.author.thumbnail.thumbnails.length - 1].url;
      } else if (rawData.author?.thumbnailUrl) {
        avatarUrl = rawData.author.thumbnailUrl;
      }

      // Badge YouTube
      const badges = [];
      if (rawData.author?.isOwner) badges.push('owner');
      if (rawData.author?.isModerator) badges.push('moderator');
      if (rawData.author?.isVerified) badges.push('verified');
      if (isMembership || rawData.author?.isMembership) badges.push('member');
      if (isSuperChat) badges.push('superchat');

      const normalized = {
        id: generateEventId('youtube', eventType),
        platform: 'youtube',
        type: eventType,
        ...(isMembership ? { subSource: 'youtube_membership' } : {}),
        user: {
          id: rawData.author?.channelId || rawData.id || 'anon_yt',
          username: rawData.author?.name || 'YouTube User',
          nickname: rawData.author?.name || 'YouTube User',
          avatar: avatarUrl || 'https://www.gstatic.com/youtube/img/branding/favicon/favicon_144x144.png',
          badges
        },
        content: {
          text: messageText || (isSuperChat ? 'Mengirim Super Chat!' : isMembership ? 'Bergabung menjadi Member Channel YouTube!' : '')
        },
        timestamp
      };

      if (isSuperChat && rawData.superchat) {
        normalized.content.superchat = {
          amount: rawData.superchat.amount || '$0',
          currency: rawData.superchat.currency || 'USD',
          tierColor: rawData.superchat.color || '#1e88e5'
        };
      }

      return normalized;
    }

    default:
      return null;
  }
}

/**
 * Normalisasi event dari Twitch IRC WebSocket (Chat, Bits/Cheer, Sub, Raid)
 */
function normalizeTwitchEvent(type, rawData) {
  if (!rawData) return null;
  const timestamp = Date.now();
  const tags = rawData.tags || {};
  const username = rawData.username || tags.login || 'twitch_viewer';
  const nickname = tags['display-name'] || username;
  const twitchAvatar = `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(nickname)}&backgroundColor=9146ff`;

  const badges = [];
  const badgeStr = String(tags.badges || '');
  if (badgeStr.includes('broadcaster')) badges.push('owner');
  if (badgeStr.includes('moderator') || tags.mod === '1') badges.push('moderator');
  if (badgeStr.includes('vip')) badges.push('verified');
  if (badgeStr.includes('subscriber') || tags.subscriber === '1') badges.push('subscriber');

  if (type === 'chat') {
    const bits = Number(tags.bits) || 0;
    if (bits > 0) {
      return {
        id: tags.id || generateEventId('twitch', 'gift'),
        platform: 'twitch',
        type: 'gift',
        user: {
          id: tags['user-id'] || username,
          username,
          nickname,
          avatar: twitchAvatar,
          badges: [...badges, 'gifter']
        },
        content: {
          text: rawData.text || `Cheer ${bits} Bits!`,
          gift: {
            name: 'Twitch Bits',
            count: bits,
            diamonds: Math.max(1, Math.round(bits / 10)),
            icon: 'https://raw.githubusercontent.com/twitter/twemoji/master/assets/72x72/1f48e.png'
          }
        },
        timestamp
      };
    }

    return {
      id: tags.id || generateEventId('twitch', 'chat'),
      platform: 'twitch',
      type: 'chat',
      user: {
        id: tags['user-id'] || username,
        username,
        nickname,
        avatar: twitchAvatar,
        badges
      },
      content: {
        text: rawData.text || ''
      },
      timestamp
    };
  }

  if (type === 'usernotice') {
    const msgId = String(tags['msg-id'] || '');
    const sysMsg = tags['system-msg'] || '';

    if (msgId === 'raid') {
      const raidCount = Number(tags['msg-param-viewerCount']) || 1;
      return {
        id: tags.id || generateEventId('twitch', 'share'),
        platform: 'twitch',
        type: 'share',
        user: {
          id: tags['user-id'] || username,
          username,
          nickname,
          avatar: twitchAvatar,
          badges
        },
        content: {
          text: sysMsg || `🚀 Raid dari ${nickname} membawa ${raidCount} penonton!`
        },
        timestamp
      };
    }

    if (['sub', 'resub', 'subgift', 'anonsubgift', 'submysterygift'].includes(msgId)) {
      return {
        id: tags.id || generateEventId('twitch', 'subscribe'),
        platform: 'twitch',
        type: 'subscribe',
        subSource: 'twitch_sub',
        user: {
          id: tags['user-id'] || username,
          username,
          nickname,
          avatar: twitchAvatar,
          badges: [...badges, 'subscriber']
        },
        content: {
          text: rawData.text ? `${sysMsg} — "${rawData.text}"` : (sysMsg || `${nickname} berlangganan (Subscribe) di Twitch!`)
        },
        timestamp
      };
    }
  }

  return null;
}

module.exports = {
  normalizeTikTokEvent,
  normalizeYouTubeEvent,
  normalizeTwitchEvent,
  generateEventId,
  parseTikTokUser,
  parseTikTokBadges
};


/**
 * Normalisasi event Donasi Platform Lokal Indonesia
 * Mendukung: Saweria, Sociabuzz, Trakteer, BagiBagi, Tako, Karyakarsa, & Custom Webhook
 */
const DONATION_PROVIDERS = {
  saweria: { label: 'Saweria', color: '#f59e0b', unitDefault: 'Donasi Saweria' },
  sociabuzz: { label: 'Sociabuzz', color: '#10b981', unitDefault: 'Dukungan Tribe' },
  trakteer: { label: 'Trakteer', color: '#e11d48', unitDefault: 'Cendol' },
  bagibagi: { label: 'BagiBagi', color: '#0ea5e9', unitDefault: 'BagiBagi' },
  tako: { label: 'Tako', color: '#06b6d4', unitDefault: 'Tako Gift' },
  karyakarsa: { label: 'KaryaKarsa', color: '#f43f5e', unitDefault: 'Apresiasi' },
  donation: { label: 'Donasi', color: '#eab308', unitDefault: 'Donasi' }
};

function formatRupiah(num) {
  const n = Math.max(0, Math.round(Number(num) || 0));
  return `Rp ${n.toLocaleString('id-ID')}`;
}

function parseNumericAmount(val) {
  if (typeof val === 'number' && !Number.isNaN(val)) return val;
  if (!val) return 0;
  const cleaned = String(val).replace(/[^\d]/g, '');
  return Number(cleaned) || 0;
}

function normalizeDonationEvent(providerKey = 'saweria', rawData = {}, coinRateIdr = 250) {
  if (!rawData || typeof rawData !== 'object') return null;

  const key = String(providerKey || 'donation').toLowerCase();
  const meta = DONATION_PROVIDERS[key] || DONATION_PROVIDERS.donation;

  // Unwrap nested data jika dibungkus { data: {...} } (seperti Saweria WS / BagiBagi)
  const payload = rawData.data && typeof rawData.data === 'object' && !Array.isArray(rawData.data)
    ? rawData.data
    : rawData;

  const donorName =
    payload.donator_name ||
    payload.supporter_name ||
    payload.supporter ||
    payload.giver_name ||
    payload.sender_name ||
    payload.donatur ||
    payload.name ||
    payload.username ||
    'Sultan Dermawan';

  const numericAmount =
    parseNumericAmount(payload.amount_raw) ||
    parseNumericAmount(payload.price) ||
    parseNumericAmount(payload.amount_settled) ||
    parseNumericAmount(payload.net_amount) ||
    parseNumericAmount(payload.amount) ||
    parseNumericAmount(payload.nominal) ||
    parseNumericAmount(payload.total) ||
    10000;

  const formattedAmount =
    typeof payload.amount_formatted === 'string'
      ? payload.amount_formatted
      : formatRupiah(numericAmount);

  const quantity = Math.max(1, Number(payload.quantity || payload.count || 1));
  const unitName = payload.unit || payload.gift_name || meta.unitDefault;
  const message =
    payload.message ||
    payload.supporter_message ||
    payload.comment ||
    payload.note ||
    payload.text ||
    `Terima kasih dukungannya melalui ${meta.label}!`;

  const avatar =
    payload.supporter_avatar ||
    payload.donator_avatar ||
    payload.avatar ||
    `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(donorName)}&backgroundColor=${meta.color.replace('#', '')}`;

  const safeRate = Math.max(1, Number(coinRateIdr) || 250);
  const coinEquivalent = Math.max(1, Math.round(numericAmount / safeRate));

  return {
    id: payload.id || payload.transaction_id || generateEventId(key, 'superchat'),
    platform: key,
    type: 'superchat',
    isLocalDonation: true,
    user: {
      id: `donor_${String(donorName).toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
      username: donorName,
      nickname: donorName,
      avatar,
      badges: ['donatur', key]
    },
    content: {
      text: message,
      superchat: {
        amount: formattedAmount,
        rawAmount: numericAmount,
        currency: payload.currency || 'IDR',
        tierColor: meta.color,
        provider: key,
        providerLabel: meta.label,
        unitName,
        quantity
      },
      gift: {
        name: quantity > 1 ? `${unitName} (${meta.label})` : meta.label,
        count: quantity,
        diamonds: coinEquivalent,
        icon: payload.unit_icon || 'https://raw.githubusercontent.com/twitter/twemoji/master/assets/72x72/1f4b0.png'
      }
    },
    timestamp: Date.now()
  };
}

module.exports.normalizeDonationEvent = normalizeDonationEvent;
module.exports.DONATION_PROVIDERS = DONATION_PROVIDERS;
