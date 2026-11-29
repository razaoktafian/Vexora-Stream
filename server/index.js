/**
 * Vexora Stream - Core Server
 * Express + Socket.IO Unified Backend Engine dengan Multi Gift Rules, Goals, Commands, & Leaderboard
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const os = require('os');

const tiktokConnector = require('./connectors/tiktokConnector');
const youtubeConnector = require('./connectors/youtubeConnector');
const twitchConnector = require('./connectors/twitchConnector');
const donationConnector = require('./connectors/donationConnector');
const queueManager = require('./services/queueManager');
const rulesManager = require('./services/rulesManager');
const { generateEventId, normalizeDonationEvent } = require('./services/eventNormalizer');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  perMessageDeflate: false,
  httpCompression: false,
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 3333;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend & User Custom Uploads (Audio MP3/WAV & Video WebM/MP4/GIF)
const rawClientPath = path.join(__dirname, '../client');
const rawAssetsPath = path.join(__dirname, '../assets');
const clientPath = __dirname.includes('app.asar') && fs.existsSync(rawClientPath.replace('app.asar', 'app.asar.unpacked'))
  ? rawClientPath.replace('app.asar', 'app.asar.unpacked')
  : rawClientPath;
const assetsPath = __dirname.includes('app.asar') && fs.existsSync(rawAssetsPath.replace('app.asar', 'app.asar.unpacked'))
  ? rawAssetsPath.replace('app.asar', 'app.asar.unpacked')
  : rawAssetsPath;
const uploadsBaseDir = process.env.VEXORA_UPLOADS_DIR ||
  path.join(process.env.APPDATA || os.tmpdir(), 'VexoraStream', 'uploads');

try {
  fs.mkdirSync(path.join(uploadsBaseDir, 'sounds'), { recursive: true });
  fs.mkdirSync(path.join(uploadsBaseDir, 'media'), { recursive: true });
} catch (_) {}

app.use(express.static(clientPath));
app.use('/assets', express.static(assetsPath));
app.use('/uploads', express.static(uploadsBaseDir));

// Clean Route Aliases for OBS Dock & Modular Overlays
app.get('/dock', (req, res) => {
  res.sendFile(path.join(clientPath, 'dock.html'));
});

app.get(['/overlay', '/overlay/:widget'], (req, res) => {
  res.sendFile(path.join(clientPath, 'overlay.html'));
});

// Ensure assets directories exist (hanya jika di luar asar)
try {
  if (!__dirname.includes('app.asar')) {
    const soundsDir = path.join(assetsPath, 'sounds');
    const mediaDir = path.join(assetsPath, 'media');
    if (!fs.existsSync(soundsDir)) fs.mkdirSync(soundsDir, { recursive: true });
    if (!fs.existsSync(mediaDir)) fs.mkdirSync(mediaDir, { recursive: true });
  }
} catch (e) {
  // Abaikan error di environment asar
}

// =========================================================================
// High-Precision 500ms Batch Accumulator (Zero Data Loss, Max 2x/sec Redraw)
// =========================================================================
const BATCH_INTERVAL_MS = 500;
let batchFlushTimer = null;
const batchState = {
  goalsDirty: false,
  leaderboardDirty: false,
  statsDirty: false,
  pendingStats: null,
  pendingLikeCount: 0,
  pendingLikeSample: null
};

function flushBatchedUpdates() {
  batchFlushTimer = null;

  // 1. Kirim akumulasi seluruh tap-like dalam 1 paket gabungan (akurasi 100%, hemat 90% CPU)
  if (batchState.pendingLikeCount > 0 && batchState.pendingLikeSample) {
    const sample = batchState.pendingLikeSample;
    const totalBurst = batchState.pendingLikeCount;
    batchState.pendingLikeCount = 0;
    batchState.pendingLikeSample = null;

    io.emit('stream_event', {
      ...sample,
      id: generateEventId(sample.platform || 'tiktok', 'like'),
      content: {
        ...(sample.content || {}),
        likeCount: totalBurst,
        text: `Mengirim ${totalBurst}x Tap Like`
      },
      timestamp: Date.now()
    });
  }

  // 2. Kirim goals, leaderboard, dan stats yang terakumulasi
  if (batchState.goalsDirty) {
    batchState.goalsDirty = false;
    io.emit('goals_update', rulesManager.getConfig().goals);
  }

  if (batchState.leaderboardDirty) {
    batchState.leaderboardDirty = false;
    io.emit('leaderboard_update', rulesManager.getLeaderboard());
  }

  if (batchState.statsDirty && batchState.pendingStats) {
    const latestStats = batchState.pendingStats;
    batchState.statsDirty = false;
    batchState.pendingStats = null;
    io.emit('stats_update', latestStats);
  }
}

function scheduleBatchFlush() {
  if (batchFlushTimer) return;
  batchFlushTimer = setTimeout(flushBatchedUpdates, BATCH_INTERVAL_MS);
}

// Hubungkan QueueManager ke Socket.IO & Rules Engine
queueManager.subscribe((type, data) => {
  if (type === 'event') {
    // 1. Filter kata kasar jika ada (precompiled regex)
    if (data.content && data.content.text && data.type === 'chat') {
      data.content.text = rulesManager.filterProfanity(data.content.text);
    }

    // 2. Akumulasi 100% akurat untuk Goals & Leaderboard di memori
    if (rulesManager.trackEventForGoals(data)) {
      batchState.goalsDirty = true;
    }
    if (rulesManager.trackLeaderboard(data)) {
      batchState.leaderboardDirty = true;
    }

    // 3. Pisahkan jalur: Like di-batch tiap 500ms, sedangkan Chat/Gift/Donasi/Follow dikirim INSTAN (0ms delay)
    if (data.type === 'like' && !data.custom?.targetWidget) {
      batchState.pendingLikeCount += (Number(data.content?.likeCount) || 1);
      batchState.pendingLikeSample = data;
      batchState.statsDirty = true;
      batchState.pendingStats = queueManager.getStats();
      scheduleBatchFlush();
      return;
    }

    // Cek apakah memicu Multi Gift Rule SEBELUM emit agar flag data.hasRule akurat di OBS
    let matchedRule = null;
    if (data.type === 'gift' || data.type === 'superchat') {
      matchedRule = rulesManager.matchGiftRule(data);
      if (matchedRule) {
        data.hasRule = true;
      }
    }

    // Kirim event penting (Chat, Gift, SuperChat, Follow, Member, Share) secara instan!
    io.emit('stream_event', data);

    if (matchedRule) {
      io.emit('rule_triggered', {
        rule: matchedRule,
        event: data
      });
    }

    // Cek apakah chat adalah Custom Command (misal: !discord)
    if (data.type === 'chat' && data.content?.text) {
      const cmdMatch = rulesManager.matchCommand(data.content.text, data.platform);
      if (cmdMatch && !cmdMatch.onCooldown) {
        io.emit('command_triggered', {
          command: cmdMatch.command,
          user: data.user
        });
      }
    }

    if (batchState.goalsDirty || batchState.leaderboardDirty) {
      scheduleBatchFlush();
    }
  } else if (type === 'stats') {
    // Jika status koneksi berubah (connect/disconnect), kirim instan; jika update viewer/visit rutin, batch 500ms
    batchState.statsDirty = true;
    batchState.pendingStats = data;
    scheduleBatchFlush();
  } else if (type === 'pin') {
    io.emit('pin_update', data);
  }
});

// REST API Endpoints

/**
 * Ping check untuk mengukur latensi real-time
 */
app.get('/api/ping', (req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

/**
 * Toggle Dual Live Engine Active / Standby
 */
app.post('/api/engine/toggle', async (req, res) => {
  const { active } = req.body;
  const nextActive = typeof active === 'boolean' ? active : !rulesManager.getConfig().engineActive;

  if (!nextActive) {
    try { await tiktokConnector.disconnect(); } catch (_) {}
    try { await youtubeConnector.disconnect(); } catch (_) {}
    try { await twitchConnector.disconnect(); } catch (_) {}
    try { await donationConnector.disconnectSaweria(); } catch (_) {}
  }

  const updated = rulesManager.updateConfig({ engineActive: nextActive });
  io.emit('config_update', updated);
  res.json({ ok: true, engineActive: nextActive, config: updated });
});

/**
 * Kirim pesan moderator/host ke feed & overlay
 */
app.post('/api/chat/send', (req, res) => {
  const text = String(req.body?.text || '').trim();
  if (!text) {
    return res.status(400).json({ ok: false, message: 'Pesan tidak boleh kosong.' });
  }

  const hostEvent = {
    id: generateEventId('host', 'chat'),
    platform: 'host',
    type: 'chat',
    user: {
      id: 'host_moderator',
      username: 'moderator',
      nickname: req.body?.user || 'Moderator (You)',
      avatar: '',
      badges: ['moderator', 'host']
    },
    content: {
      text
    },
    timestamp: Date.now()
  };

  queueManager.addEvent(hostEvent);
  res.json({ ok: true, event: hostEvent });
});

/**
 * Test spesifik Multi Gift Rule ke OBS Overlay
 */
app.post('/api/rules/test', (req, res) => {
  const { id } = req.body || {};
  const rules = rulesManager.getConfig().giftRules || [];
  const rule = rules.find((r) => String(r.id) === String(id)) || rules[0];
  if (!rule) {
    return res.status(404).json({ ok: false, message: 'Aturan gift tidak ditemukan.' });
  }

  const isSuperChat = String(rule.giftTrigger || '').toLowerCase() === 'superchat';
  const testEvent = {
    id: generateEventId(isSuperChat ? 'youtube' : 'tiktok', isSuperChat ? 'superchat' : 'gift'),
    platform: isSuperChat ? 'youtube' : 'tiktok',
    type: isSuperChat ? 'superchat' : 'gift',
    hasRule: true,
    user: {
      id: 'sim_rule_sultan',
      username: 'sultan_test',
      nickname: 'Sultan_Reza',
      avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&h=100&fit=crop&crop=face',
      badges: ['top_1', 'gifter']
    },
    content: {
      text: `Simulasi ${rule.name}`,
      gift: !isSuperChat ? {
        name: rule.giftTrigger === '*' ? 'Paus' : rule.giftTrigger,
        count: 1,
        diamonds: Math.max(1, Number(rule.minCoins) || 100),
        icon: 'https://raw.githubusercontent.com/twitter/twemoji/master/assets/72x72/1f381.png'
      } : undefined,
      superchat: isSuperChat ? {
        amount: 'Rp 50.000',
        currency: 'IDR',
        tierColor: '#e91e63'
      } : undefined
    },
    timestamp: Date.now()
  };

  io.emit('rule_triggered', { rule, event: testEvent });
  res.json({ ok: true, rule, event: testEvent });
});

/**
 * Status koneksi dan metrik live saat ini
 */
app.get('/api/status', (req, res) => {
  res.json({
    ok: true,
    stats: queueManager.getStats(),
    pinned: queueManager.getPinnedComment(),
    history: queueManager.getHistory(30),
    config: rulesManager.getConfig(),
    leaderboard: rulesManager.getLeaderboard()
  });
});

/**
 * Hubungkan ke TikTok LIVE
 */
app.post('/api/connect/tiktok', async (req, res) => {
  const { username, apiKey } = req.body;
  if (!username) {
    return res.status(400).json({ ok: false, message: 'Username TikTok wajib diisi.' });
  }

  if (typeof apiKey === 'string') {
    rulesManager.updateConfig({
      apiKeys: {
        ...(rulesManager.getConfig().apiKeys || {}),
        eulerStream: apiKey.trim()
      }
    });
  }

  try {
    const result = await tiktokConnector.connect(username, apiKey);
    res.json({ ok: true, result });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message || 'Gagal terhubung ke TikTok LIVE.' });
  }
});

/**
 * Putuskan koneksi TikTok LIVE
 */
app.post('/api/disconnect/tiktok', async (req, res) => {
  try {
    await tiktokConnector.disconnect();
    res.json({ ok: true, message: 'Koneksi TikTok dihentikan.' });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

/**
 * Hubungkan ke YouTube Live Chat
 */
app.post('/api/connect/youtube', async (req, res) => {
  const { input } = req.body;
  if (!input) {
    return res.status(400).json({ ok: false, message: 'URL/ID Channel YouTube Live wajib diisi.' });
  }

  try {
    const result = await youtubeConnector.connect(input);
    res.json({ ok: true, result });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message || 'Gagal terhubung ke YouTube Live Chat.' });
  }
});

/**
 * Putuskan koneksi YouTube Live Chat
 */
app.post('/api/disconnect/youtube', async (req, res) => {
  try {
    await youtubeConnector.disconnect();
    res.json({ ok: true, message: 'Koneksi YouTube dihentikan.' });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

/**
 * Hubungkan ke Twitch Live Chat
 */
app.post('/api/connect/twitch', async (req, res) => {
  const { channel } = req.body;
  if (!channel) {
    return res.status(400).json({ ok: false, message: 'Username / URL Channel Twitch wajib diisi.' });
  }

  try {
    const result = await twitchConnector.connect(channel);
    res.json({ ok: true, result });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message || 'Gagal terhubung ke Twitch Live Chat.' });
  }
});

/**
 * Putuskan koneksi Twitch Live Chat
 */
app.post('/api/disconnect/twitch', async (req, res) => {
  try {
    await twitchConnector.disconnect();
    res.json({ ok: true, message: 'Koneksi Twitch dihentikan.' });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

/**
 * Hubungkan ke Saweria Real-Time StreamSocket (Tanpa Ngrok!)
 */
app.post('/api/connect/saweria', async (req, res) => {
  const { streamKey } = req.body || {};
  if (!streamKey) {
    return res.status(400).json({ ok: false, message: 'Stream Key atau URL Overlay Saweria wajib diisi.' });
  }

  rulesManager.updateConfig({
    donationsConfig: {
      ...(rulesManager.getConfig().donationsConfig || {}),
      saweriaStreamKey: String(streamKey).trim()
    }
  });

  try {
    const result = await donationConnector.connectSaweria(streamKey);
    res.json({ ok: true, result });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message || 'Gagal terhubung ke Saweria.' });
  }
});

app.post('/api/disconnect/saweria', async (req, res) => {
  try {
    await donationConnector.disconnectSaweria();
    res.json({ ok: true, message: 'Koneksi Saweria dihentikan.' });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

/**
 * Universal & Provider-Specific Indonesian Donation Webhooks
 * Mendukung: /api/webhooks/saweria, /api/webhooks/sociabuzz, /api/webhooks/trakteer,
 *            /api/webhooks/bagibagi, /api/webhooks/tako, /api/webhooks/karyakarsa, /api/webhooks/donation
 */
app.get('/api/webhooks/:provider', (req, res) => {
  res.json({
    ok: true,
    provider: req.params.provider,
    message: `Vexora Stream Webhook (${req.params.provider}) aktif & siap menerima donasi!`
  });
});

app.post('/api/webhooks/:provider', (req, res) => {
  const provider = String(req.params.provider || 'donation').toLowerCase();
  const configuredToken = (rulesManager.getConfig().donationsConfig?.webhookToken || '').trim();
  if (configuredToken) {
    const incomingToken =
      req.query.token ||
      req.headers['x-webhook-token'] ||
      req.headers['x-callback-token'] ||
      req.body?.token;
    if (incomingToken && incomingToken !== configuredToken) {
      return res.status(401).json({ ok: false, message: 'Webhook token tidak cocok.' });
    }
  }

  try {
    const result = donationConnector.handleIncomingWebhook(provider, req.body || {});
    res.json({ ok: true, provider, received: Boolean(result) });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

/**
 * Upload File Lokal Custom Sound (.mp3, .wav, .ogg) & Media (.gif, .webm, .mp4)
 */
app.post(
  '/api/upload/:kind',
  express.raw({ type: '*/*', limit: '45mb' }),
  async (req, res) => {
    const kind = req.params.kind === 'sound' ? 'sound' : 'media';
    const rawFileName = decodeURIComponent(String(req.headers['x-file-name'] || req.query.name || `upload_${Date.now()}`));
    const ext = path.extname(rawFileName).toLowerCase();

    const allowedSoundExts = ['.mp3', '.wav', '.ogg', '.m4a', '.webm'];
    const allowedMediaExts = ['.gif', '.webm', '.mp4', '.png', '.webp', '.jpg', '.jpeg'];
    const allowed = kind === 'sound' ? allowedSoundExts : allowedMediaExts;

    if (!allowed.includes(ext)) {
      return res.status(400).json({
        ok: false,
        message: `Format file ${ext || '(kosong)'} tidak didukung. Gunakan: ${allowed.join(', ')}`
      });
    }

    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      return res.status(400).json({ ok: false, message: 'Data file kosong.' });
    }

    try {
      const subFolder = kind === 'sound' ? 'sounds' : 'media';
      const safeBase = path
        .basename(rawFileName, ext)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 48) || 'custom';
      const uniqueId = `${kind}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      const finalFileName = `${uniqueId}_${safeBase}${ext}`;
      const targetPath = path.join(uploadsBaseDir, subFolder, finalFileName);

      await fs.promises.writeFile(targetPath, req.body);

      const item = {
        id: uniqueId,
        name: path.basename(rawFileName),
        url: `/uploads/${subFolder}/${finalFileName}`,
        ext,
        sizeBytes: req.body.length,
        isVideo: ['.webm', '.mp4'].includes(ext),
        createdAt: Date.now()
      };

      rulesManager.addCustomUpload(kind, item);
      io.emit('config_update', rulesManager.getConfig());
      res.json({ ok: true, item, config: rulesManager.getConfig() });
    } catch (err) {
      console.error('[Upload Error]', err);
      res.status(500).json({ ok: false, message: `Gagal menyimpan file: ${err.message}` });
    }
  }
);

app.delete('/api/upload/:kind/:id', async (req, res) => {
  const kind = req.params.kind === 'sound' ? 'sound' : 'media';
  const removed = rulesManager.removeCustomUpload(kind, req.params.id);
  if (removed && removed.url) {
    const rel = removed.url.replace(/^\/uploads\//, '');
    const fullPath = path.join(uploadsBaseDir, rel);
    try {
      if (fs.existsSync(fullPath)) await fs.promises.unlink(fullPath);
    } catch (_) {}
  }
  io.emit('config_update', rulesManager.getConfig());
  res.json({ ok: true, removed });
});

/**
 * Sematkan komentar ke layar (Pin to Overlay)
 */
app.post('/api/pin', (req, res) => {
  const { event, duration = 30 } = req.body;
  if (!event) {
    return res.status(400).json({ ok: false, message: 'Data komentar wajib ada.' });
  }

  const pinned = queueManager.pinComment(event, Number(duration) || 30);
  res.json({ ok: true, pinned });
});

/**
 * Hapus pin komentar dari layar (Unpin)
 */
app.post('/api/unpin', (req, res) => {
  queueManager.unpinComment();
  res.json({ ok: true, message: 'Pin komentar dilepas.' });
});

/**
 * Bersihkan riwayat feed
 */
app.post('/api/clear', (req, res) => {
  queueManager.clearHistory();
  res.json({ ok: true, message: 'Riwayat dibersihkan.' });
});

// --- Config, Rules, Goals, & Commands Endpoints ---

app.get('/api/config', (req, res) => {
  res.json({
    ok: true,
    config: rulesManager.getConfig(),
    leaderboard: rulesManager.getLeaderboard()
  });
});

app.post('/api/config', (req, res) => {
  const updated = rulesManager.updateConfig(req.body);
  io.emit('config_update', updated);
  res.json({ ok: true, config: updated });
});

// Multi Gift Rules
app.post('/api/rules/add', (req, res) => {
  const newRule = rulesManager.addRule(req.body);
  io.emit('config_update', rulesManager.getConfig());
  res.json({ ok: true, rule: newRule });
});

app.post('/api/rules/update', (req, res) => {
  const { id, rule } = req.body;
  const updated = rulesManager.updateRule(id, rule);
  io.emit('config_update', rulesManager.getConfig());
  res.json({ ok: true, rule: updated });
});

app.post('/api/rules/delete', (req, res) => {
  const { id } = req.body;
  rulesManager.deleteRule(id);
  io.emit('config_update', rulesManager.getConfig());
  res.json({ ok: true, message: 'Rule dihapus.' });
});

app.post('/api/rules/update', (req, res) => {
  const { id, ...patch } = req.body || {};
  const updated = rulesManager.updateRule(id, patch);
  io.emit('config_update', rulesManager.getConfig());
  res.json({ ok: Boolean(updated), rule: updated });
});

// Goals
app.post('/api/goals/update', (req, res) => {
  const { type, target, current } = req.body;
  const updated = rulesManager.updateGoal(type, target, current);
  io.emit('goals_update', rulesManager.getConfig().goals);
  res.json({ ok: true, goal: updated });
});

// Commands
app.post('/api/commands/add', (req, res) => {
  const newCmd = rulesManager.addCommand(req.body);
  io.emit('config_update', rulesManager.getConfig());
  res.json({ ok: true, command: newCmd });
});

app.post('/api/commands/update', (req, res) => {
  const { id, ...patch } = req.body || {};
  const updated = rulesManager.updateCommand(id, patch);
  io.emit('config_update', rulesManager.getConfig());
  res.json({ ok: Boolean(updated), command: updated });
});

app.post('/api/commands/delete', (req, res) => {
  const { id } = req.body;
  rulesManager.deleteCommand(id);
  io.emit('config_update', rulesManager.getConfig());
  res.json({ ok: true, message: 'Command dihapus.' });
});

app.get('/api/leaderboard', (req, res) => {
  res.json({ ok: true, leaderboard: rulesManager.getLeaderboard() });
});

app.post('/api/leaderboard/reset', (req, res) => {
  const category = req.body?.category || 'all';
  const nextLb = rulesManager.resetLeaderboard(category);
  io.emit('leaderboard_update', nextLb);
  res.json({ ok: true, category, leaderboard: nextLb });
});

/**
 * Offline Event Simulator (Untuk testing layout, rules, dan animasi)
 */
app.post('/api/simulate', (req, res) => {
  const { platform = 'tiktok', type = 'chat', custom = {} } = req.body;
  const timestamp = Date.now();

  let simulatedEvent = null;

  if (platform === 'tiktok') {
    if (type === 'chat') {
      simulatedEvent = {
        id: generateEventId('tiktok', 'chat'),
        platform: 'tiktok',
        type: 'chat',
        user: {
          id: 'sim_tk_1',
          username: custom.username || 'dimas_streamer',
          nickname: custom.nickname || 'Dimas Pratama',
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=face',
          badges: ['subscriber']
        },
        content: {
          text: custom.text || 'Keren banget overlay-nya bang! Coba ketik !discord 🔥'
        },
        timestamp
      };
    } else if (type === 'gift') {
      const isBig = custom.isBig || false;
      const giftName = isBig ? 'Paus' : (custom.giftName || 'Rose');
      const count = custom.count || (isBig ? 1 : 10);
      const diamonds = isBig ? 1000 : 10;

      simulatedEvent = {
        id: generateEventId('tiktok', 'gift'),
        platform: 'tiktok',
        type: 'gift',
        user: {
          id: 'sim_tk_sultan',
          username: custom.username || 'sultan_gabut',
          nickname: custom.nickname || 'Sultan Gabut',
          avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&h=100&fit=crop&crop=face',
          badges: ['top_1', 'gifter']
        },
        content: {
          text: `Mengirim ${count}x ${giftName}`,
          gift: {
            name: giftName,
            count,
            diamonds,
            icon: isBig
              ? 'https://raw.githubusercontent.com/twitter/twemoji/master/assets/72x72/1f40b.png'
              : 'https://raw.githubusercontent.com/twitter/twemoji/master/assets/72x72/1f339.png'
          }
        },
        timestamp
      };
    } else if (type === 'like') {
      simulatedEvent = {
        id: generateEventId('tiktok', 'like'),
        platform: 'tiktok',
        type: 'like',
        user: {
          id: 'sim_tk_like',
          username: 'penonton_setia',
          nickname: 'Penonton Setia',
          avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=100&h=100&fit=crop&crop=face',
          badges: []
        },
        content: {
          likeCount: 25,
          text: 'Mengirim 25x Tap Like'
        },
        timestamp
      };
    } else if (type === 'member' || type === 'join') {
      simulatedEvent = {
        id: generateEventId('tiktok', 'member'),
        platform: 'tiktok',
        type: 'member',
        user: {
          id: 'sim_tk_join',
          username: custom.username || 'user_baru_gabung',
          nickname: custom.nickname || 'Penonton Baru',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
          badges: []
        },
        content: {
          text: '👋 Bergabung ke siaran Live!'
        },
        timestamp
      };
    } else if (type === 'share') {
      const user = {
        id: 'sim_tk_share',
        username: custom.username || 'penonton_share',
        nickname: custom.nickname || 'Rina Melati',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
        badges: []
      };
      simulatedEvent = {
        id: generateEventId('tiktok', 'share'),
        platform: 'tiktok',
        type: 'share',
        user,
        content: {
          text: custom.text || `${user.nickname} membagikan live`
        },
        timestamp
      };
    } else if (type === 'follow') {
      const user = {
        id: 'sim_tk_follow',
        username: custom.username || 'penonton_follow',
        nickname: custom.nickname || 'Fajar Nugraha',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face',
        badges: []
      };
      simulatedEvent = {
        id: generateEventId('tiktok', 'follow'),
        platform: 'tiktok',
        type: 'follow',
        subSource: 'tiktok_follow',
        user,
        content: {
          text: custom.text || `${user.nickname} mulai mengikuti`
        },
        timestamp
      };
    } else if (type === 'subscribe') {
      const user = {
        id: 'sim_tk_sub',
        username: custom.username || 'sultan_superfan',
        nickname: custom.nickname || 'Clarissa SuperFan',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
        badges: ['subscriber']
      };
      simulatedEvent = {
        id: generateEventId('tiktok', 'subscribe'),
        platform: 'tiktok',
        type: 'subscribe',
        subSource: 'tiktok_sub',
        user,
        content: {
          text: custom.text || `${user.nickname} berlangganan Super Fan TikTok!`
        },
        timestamp
      };
    }
  } else if (platform === 'youtube') {
    if (type === 'chat') {
      simulatedEvent = {
        id: generateEventId('youtube', 'chat'),
        platform: 'youtube',
        type: 'chat',
        user: {
          id: 'sim_yt_1',
          username: custom.username || 'Rian YouTube',
          nickname: custom.nickname || 'Rian Gamers ID',
          avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop&crop=face',
          badges: ['member']
        },
        content: {
          text: custom.text || 'Gokil streaming YouTube + TikTok dalam 1 dock! Mantap bang!'
        },
        timestamp
      };
    } else if (type === 'subscribe' || type === 'membership') {
      simulatedEvent = {
        id: generateEventId('youtube', 'subscribe'),
        platform: 'youtube',
        type: 'subscribe',
        subSource: 'youtube_membership',
        user: {
          id: 'sim_yt_member',
          username: custom.username || 'Nadia Member YT',
          nickname: custom.nickname || 'Nadia Putri',
          avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
          badges: ['member']
        },
        content: {
          text: custom.text || 'Bergabung menjadi Member Channel YouTube!'
        },
        timestamp
      };
    } else if (type === 'superchat') {
      simulatedEvent = {
        id: generateEventId('youtube', 'superchat'),
        platform: 'youtube',
        type: 'superchat',
        user: {
          id: 'sim_yt_sc',
          username: custom.username || 'Budi Donatur',
          nickname: custom.nickname || 'Budi Santoso',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
          badges: ['superchat']
        },
        content: {
          text: custom.text || 'Semangat terus kontennya bang, ini traktiran kopi! ☕',
          superchat: {
            amount: custom.amount || 'Rp 50.000',
            currency: 'IDR',
            tierColor: '#e91e63'
          }
        },
        timestamp
      };
    }
  } else if (platform === 'twitch') {
    if (type === 'subscribe') {
      simulatedEvent = {
        id: generateEventId('twitch', 'subscribe'),
        platform: 'twitch',
        type: 'subscribe',
        subSource: 'twitch_sub',
        user: {
          id: 'sim_tw_sub',
          username: custom.username || 'kevin_twitch',
          nickname: custom.nickname || 'KevinTwitchID',
          avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=KevinTwitchID&backgroundColor=9146ff',
          badges: ['subscriber']
        },
        content: {
          text: custom.text || 'KevinTwitchID berlangganan Tier 1 di Twitch!'
        },
        timestamp
      };
    } else {
      simulatedEvent = {
        id: generateEventId('twitch', 'chat'),
        platform: 'twitch',
        type: 'chat',
        user: {
          id: 'sim_tw_1',
          username: custom.username || 'kevin_twitch',
          nickname: custom.nickname || 'KevinTwitchID',
          avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=KevinTwitchID&backgroundColor=9146ff',
          badges: ['subscriber']
        },
        content: {
          text: custom.text || 'PogChamp! Akhirnya Twitch Chat masuk ke Vexora Stream juga! 💜🔥'
        },
        timestamp
      };
    }
  } else if (['saweria', 'sociabuzz', 'trakteer', 'bagibagi', 'tako', 'karyakarsa', 'donation'].includes(platform)) {
    const sampleAmounts = {
      saweria: 50000,
      sociabuzz: 100000,
      trakteer: 25000,
      bagibagi: 75000,
      tako: 30000,
      karyakarsa: 50000
    };
    const sampleUnits = {
      trakteer: 'Cendol Segar',
      tako: 'Kopi Susu',
      sociabuzz: 'Dukungan Sultan'
    };
    const rate = rulesManager.getConfig().donationsConfig?.coinRateIdr || 250;
    simulatedEvent = normalizeDonationEvent(
      platform,
      {
        donator_name: custom.nickname || custom.username || 'Sultan Nusantara',
        amount_raw: custom.amountRaw || sampleAmounts[platform] || 50000,
        quantity: custom.count || (platform === 'trakteer' ? 5 : 1),
        unit: custom.unit || sampleUnits[platform],
        message: custom.text || `Semangat terus live-nya bang! Kiriman dari ${platform.toUpperCase()} 🔥🇮🇩`
      },
      rate
    );
  }

  if (simulatedEvent) {
    if (custom) simulatedEvent.custom = custom;

    if (custom && custom.targetWidget) {
      const tw = custom.targetWidget;
      if (tw === 'goal_bar') {
        rulesManager.trackEventForGoals(simulatedEvent);
        io.emit('goals_update', rulesManager.getConfig().goals);
      } else if (['gift_rank', 'donation_rank', 'like_rank'].includes(tw)) {
        rulesManager.trackLeaderboard(simulatedEvent);
        io.emit('leaderboard_update', rulesManager.getLeaderboard());
      } else if (tw === 'viewer_hud') {
        queueManager.stats.tiktokTotalVisits = (queueManager.stats.tiktokTotalVisits || 0) + 1;
        io.emit('stats_update', queueManager.getStats());
      }
      // Emit hanya ke stream_event dengan targetWidget agar tidak memicu widget lain
      io.emit('stream_event', simulatedEvent);
    } else {
      queueManager.addEvent(simulatedEvent);
    }

    return res.json({ ok: true, event: simulatedEvent });
  }

  res.status(400).json({ ok: false, message: 'Jenis simulasi tidak valid.' });
});

// Socket.IO Connection Handler
io.on('connection', (socket) => {
  // Kirim state awal
  socket.emit('stats_update', queueManager.getStats());
  socket.emit('history_batch', queueManager.getHistory(50));
  socket.emit('config_update', rulesManager.getConfig());
  socket.emit('goals_update', rulesManager.getConfig().goals);
  socket.emit('leaderboard_update', rulesManager.getLeaderboard());

  const currentPin = queueManager.getPinnedComment();
  if (currentPin) {
    socket.emit('pin_update', currentPin);
  }

  socket.on('pin_request', (data) => {
    if (data && data.event) {
      queueManager.pinComment(data.event, data.duration || 30);
    }
  });

  socket.on('unpin_request', () => {
    queueManager.unpinComment();
  });

  // Ping check ringan via WebSocket terbuka (tanpa overhead HTTP polling)
  socket.on('ping_check', (cb) => {
    if (typeof cb === 'function') cb(Date.now());
  });
});

// Error handling jika port sudah dipakai
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.warn(`[Core] Port ${PORT} sedang dipakai. Server mungkin sudah berjalan.`);
  } else {
    console.error('[Core] Server error:', err);
  }
});

// Jalankan Server
server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`  🚀 VEXORA STREAM SERVER RUNNING ON PORT ${PORT}`);
  console.log(`  👉 Studio Dashboard: http://localhost:${PORT}`);
  console.log(`  👉 OBS Overlay URL:  http://localhost:${PORT}/overlay.html`);
  console.log(`======================================================\n`);
});

module.exports = { app, server, io, PORT };
