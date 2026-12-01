/**
 * Vexora Stream - Core Server (v1.1.4)
 * Express + Socket.IO Unified Backend Engine
 * - Integrasi TikTok LIVE, YouTube InnerTube, Twitch IRC, & Donasi Indonesia (Saweria StreamSocket + 6 Webhooks)
 * - Zero-Data-Loss 500ms Event Batching (Likes, Goals, Leaderboard, Stats) + 0ms Instant Chat/Gift/Donation/Follow/Share
 * - Local Sound & Media Uploads (%APPDATA%\VexoraStream\uploads)
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const APP_VERSION = require('../package.json').version || '1.1.4';

// Auto-exit jika aplikasi induk Native Rust ditutup paksa / saat upgrade NSIS
const parentPidIdx = process.argv.indexOf('--parent-pid');
if (parentPidIdx !== -1 && process.argv[parentPidIdx + 1]) {
  const parentPid = Number(process.argv[parentPidIdx + 1]);
  if (parentPid > 0) {
    setInterval(() => {
      try {
        process.kill(parentPid, 0);
      } catch (_) {
        process.exit(0);
      }
    }, 2500).unref();
  }
}

const tiktokConnector = require('./connectors/tiktokConnector');
const youtubeConnector = require('./connectors/youtubeConnector');
const twitchConnector = require('./connectors/twitchConnector');
const donationConnector = require('./connectors/donationConnector');
const queueManager = require('./services/queueManager');
const rulesManager = require('./services/rulesManager');
const { generateEventId } = require('./services/eventNormalizer');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 3333;

// Middleware (35MB limit untuk upload file sound/video/gif lokal via Base64)
app.use(cors());
app.use(express.json({ limit: '35mb' }));
app.use(express.urlencoded({ extended: true, limit: '35mb' }));

// Serve static frontend & user uploads
const clientPath = path.join(__dirname, '../client');
const assetsPath = path.join(__dirname, '../assets');
const uploadsPath = rulesManager.getUploadsDir();

app.use(express.static(clientPath));
app.use('/assets', express.static(assetsPath));
app.use('/uploads', express.static(uploadsPath));

// Clean Route Aliases for OBS Dock, Floating 1-Monitor HUD, & Modular Overlays
app.get('/dock', (req, res) => {
  res.sendFile(path.join(clientPath, 'dock.html'));
});

app.get('/floating', (req, res) => {
  res.sendFile(path.join(clientPath, 'floating.html'));
});

app.get(['/overlay', '/overlay/:widget'], (req, res) => {
  res.sendFile(path.join(clientPath, 'overlay.html'));
});

// State Runtime Jendela Chat Melayang 1-Monitor (Ala TikTok LIVE Studio)
const floatingRuntimeState = {
  open: false,
  locked: false,
  seq: 0,
  lastAction: 'init',
  preset: 'top-right'
};

// Pelacak Browser Source OBS Aktif & Kunci Anti-Dobel Audio Lintas Scene/Tab
const activeOverlaySockets = new Map();
const claimedAudioKeys = new Map();

function canClaimAudioKey(rawKey) {
  const key = String(rawKey || '').trim();
  if (!key) return true;
  const now = Date.now();
  const prev = claimedAudioKeys.get(key);
  if (prev && now - prev < 15000) {
    return false;
  }
  claimedAudioKeys.set(key, now);
  if (claimedAudioKeys.size > 400) {
    for (const [k, ts] of claimedAudioKeys) {
      if (now - ts > 20000 || claimedAudioKeys.size > 300) {
        claimedAudioKeys.delete(k);
      } else {
        break;
      }
    }
  }
  return true;
}

try {
  if (!__dirname.includes('app.asar')) {
    const soundsDir = path.join(assetsPath, 'sounds');
    const mediaDir = path.join(assetsPath, 'media');
    if (!fs.existsSync(soundsDir)) fs.mkdirSync(soundsDir, { recursive: true });
    if (!fs.existsSync(mediaDir)) fs.mkdirSync(mediaDir, { recursive: true });
  }
} catch (_) {}

// =========================================================================
// ZERO-DATA-LOSS 500ms EVENT BATCHER (Max 2x/detik untuk Likes/Goals/Stats)
// =========================================================================
let batchLikesAccum = 0;
let batchLastLikeEvent = null;
let batchDirtyGoals = false;
let batchDirtyLeaderboard = false;
let batchDirtyStats = false;
let latestStatsSnapshot = null;

setInterval(() => {
  if (batchLikesAccum > 0 && batchLastLikeEvent) {
    const aggregatedLikeEvent = {
      ...batchLastLikeEvent,
      id: generateEventId(batchLastLikeEvent.platform || 'tiktok', 'like'),
      content: {
        ...(batchLastLikeEvent.content || {}),
        likeCount: batchLikesAccum,
        text: `Mengirim ${batchLikesAccum}x Tap Like`
      },
      timestamp: Date.now()
    };
    batchLikesAccum = 0;
    batchLastLikeEvent = null;
    io.emit('stream_event', aggregatedLikeEvent);
  }

  if (batchDirtyGoals) {
    batchDirtyGoals = false;
    io.emit('goals_update', rulesManager.getConfig().goals);
  }

  if (batchDirtyLeaderboard) {
    batchDirtyLeaderboard = false;
    io.emit('leaderboard_update', rulesManager.getLeaderboard());
  }

  if (batchDirtyStats && latestStatsSnapshot) {
    batchDirtyStats = false;
    io.emit('stats_update', latestStatsSnapshot);
  }
}, 500);

// Hubungkan QueueManager ke Socket.IO & Rules Engine
queueManager.subscribe((type, data) => {
  if (type === 'event') {
    if (data.content && data.content.text) {
      data.content.text = rulesManager.filterProfanity(data.content.text);
    }

    const goalsChanged = rulesManager.trackEventForGoals(data);
    const lbChanged = rulesManager.trackLeaderboard(data);
    if (goalsChanged) batchDirtyGoals = true;
    if (lbChanged) batchDirtyLeaderboard = true;

    // Tap-Like digabungkan ke batch 500ms tanpa kehilangan 1 pun angka like
    if (data.type === 'like') {
      batchLikesAccum += Number(data.content?.likeCount) || 1;
      batchLastLikeEvent = data;
      latestStatsSnapshot = queueManager.getStats();
      batchDirtyStats = true;
      return;
    }

    // Cek apakah memicu Multi Gift Rule SEBELUM emit stream_event agar data.hasRule terpasang akurat
    let matchedRule = null;
    if (data.type === 'gift' || data.type === 'superchat' || data.type === 'donation') {
      matchedRule = rulesManager.matchGiftRule(data);
      if (matchedRule) {
        data.hasRule = true;
      }
    }

    // Chat, Gift, Donasi, Follow, Subscribe, Share, Member -> 0ms INSTANT!
    io.emit('stream_event', data);

    if (matchedRule) {
      io.emit('rule_triggered', {
        rule: matchedRule,
        event: data
      });
    }

    // Custom Command (misal: !discord)
    if (data.type === 'chat' && data.content?.text) {
      const cmdMatch = rulesManager.matchCommand(data.content.text, data.platform);
      if (cmdMatch && !cmdMatch.onCooldown) {
        io.emit('command_triggered', {
          command: cmdMatch.command,
          user: data.user
        });
      }
    }
  } else if (type === 'stats') {
    latestStatsSnapshot = data;
    batchDirtyStats = true;
  } else if (type === 'pin') {
    io.emit('pin_update', data);
  }
});

// =========================================================================
// REST API ENDPOINTS
// =========================================================================

app.get('/api/ping', (req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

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
  io.emit('stats_update', queueManager.getStats());
  res.json({ ok: true, engineActive: nextActive, config: updated });
});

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
      id: 'streamer_host',
      username: 'Streamer',
      nickname: req.body?.nickname || 'Streamer (Host)',
      avatar: '',
      badges: ['owner', 'moderator']
    },
    content: { text },
    timestamp: Date.now()
  };

  queueManager.addEvent(hostEvent);
  res.json({ ok: true, event: hostEvent });
});

app.post('/api/rules/test', (req, res) => {
  const ruleId = req.body?.ruleId || req.body?.id;
  const rules = rulesManager.getConfig().giftRules || [];
  const target = rules.find((r) => r.id === ruleId) || req.body?.rule;

  if (!target) {
    return res.status(404).json({ ok: false, message: 'Rule tidak ditemukan.' });
  }

  const isSC = String(target.giftTrigger || '').toLowerCase() === 'superchat';
  const mockEvent = {
    id: generateEventId(isSC ? 'youtube' : 'tiktok', isSC ? 'superchat' : 'gift'),
    platform: isSC ? 'youtube' : 'tiktok',
    type: isSC ? 'superchat' : 'gift',
    hasRule: true,
    user: {
      id: 'test_supporter',
      username: 'Sultan_Vexora',
      nickname: 'Sultan Vexora',
      avatar: '',
      badges: ['top_1']
    },
    content: isSC
      ? {
          text: 'Test Super Chat Reaction!',
          superchat: { amount: 'Rp 100.000', currency: 'IDR', tierColor: '#f59e0b' }
        }
      : {
          text: `Mengirim 1x ${target.giftTrigger || 'Gift'}`,
          gift: { name: target.giftTrigger || 'Gift', count: 1, diamonds: target.minCoins || 100 }
        },
    timestamp: Date.now()
  };

  io.emit('stream_event', mockEvent);
  io.emit('rule_triggered', { rule: target, event: mockEvent });
  res.json({ ok: true, rule: target, event: mockEvent });
});

app.get('/api/status', (req, res) => {
  res.json({
    ok: true,
    version: APP_VERSION,
    stats: queueManager.getStats(),
    pinned: queueManager.getPinnedComment(),
    history: queueManager.getHistory(35),
    config: rulesManager.getConfig(),
    leaderboard: rulesManager.getLeaderboard(),
    donationStatus: donationConnector.getStatus(),
    floatingHudRuntime: floatingRuntimeState,
    overlayClientsCount: activeOverlaySockets.size
  });
});

// --- Kontrol Jendela Chat Melayang 1-Monitor (In-Game Floating HUD ala TikTok Studio) ---
app.get('/api/floating-hud/state', (req, res) => {
  res.json({
    ok: true,
    runtime: floatingRuntimeState,
    config: rulesManager.getConfig().floatingHud
  });
});

app.post('/api/floating-hud/action', (req, res) => {
  const { action, locked, preset, configPatch, source } = req.body || {};

  if (configPatch && typeof configPatch === 'object') {
    const updatedCfg = rulesManager.updateConfig({ floatingHud: configPatch });
    io.emit('config_update', updatedCfg);
  }

  let shouldBumpSeq = source !== 'native_sync';

  switch (action) {
    case 'open':
      floatingRuntimeState.open = true;
      floatingRuntimeState.lastAction = 'open';
      if (preset) floatingRuntimeState.preset = preset;
      break;
    case 'close':
      floatingRuntimeState.open = false;
      floatingRuntimeState.locked = false;
      floatingRuntimeState.lastAction = 'close';
      break;
    case 'toggle':
      floatingRuntimeState.open = !floatingRuntimeState.open;
      if (!floatingRuntimeState.open) floatingRuntimeState.locked = false;
      floatingRuntimeState.lastAction = floatingRuntimeState.open ? 'open' : 'close';
      break;
    case 'lock':
      floatingRuntimeState.locked = true;
      floatingRuntimeState.lastAction = 'lock';
      break;
    case 'unlock':
      floatingRuntimeState.locked = false;
      floatingRuntimeState.lastAction = 'unlock';
      break;
    case 'toggle_lock':
      floatingRuntimeState.locked = typeof locked === 'boolean' ? locked : !floatingRuntimeState.locked;
      floatingRuntimeState.lastAction = floatingRuntimeState.locked ? 'lock' : 'unlock';
      break;
    case 'move_preset':
      floatingRuntimeState.open = true;
      floatingRuntimeState.preset = preset || 'top-right';
      floatingRuntimeState.lastAction = 'move_preset';
      rulesManager.updateConfig({ floatingHud: { positionPreset: floatingRuntimeState.preset } });
      break;
    default:
      if (!action) shouldBumpSeq = false;
      break;
  }

  if (shouldBumpSeq) {
    floatingRuntimeState.seq += 1;
  }

  const payload = {
    ok: true,
    runtime: floatingRuntimeState,
    config: rulesManager.getConfig().floatingHud
  };
  io.emit('floating_hud_state', payload);
  res.json(payload);
});

// --- Platform Connections (TikTok, YouTube, Twitch) ---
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
    io.emit('stats_update', queueManager.getStats());
    res.json({ ok: true, result });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message || 'Gagal terhubung ke TikTok LIVE.' });
  }
});

app.post('/api/disconnect/tiktok', async (req, res) => {
  try {
    await tiktokConnector.disconnect();
    io.emit('stats_update', queueManager.getStats());
    res.json({ ok: true, message: 'Koneksi TikTok dihentikan.' });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

app.post('/api/connect/youtube', async (req, res) => {
  const { input } = req.body;
  if (!input) {
    return res.status(400).json({ ok: false, message: 'URL/ID Channel YouTube Live wajib diisi.' });
  }

  try {
    const result = await youtubeConnector.connect(input);
    io.emit('stats_update', queueManager.getStats());
    res.json({ ok: true, result });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message || 'Gagal terhubung ke YouTube Live Chat.' });
  }
});

app.post('/api/disconnect/youtube', async (req, res) => {
  try {
    await youtubeConnector.disconnect();
    io.emit('stats_update', queueManager.getStats());
    res.json({ ok: true, message: 'Koneksi YouTube dihentikan.' });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

app.post('/api/connect/twitch', async (req, res) => {
  const { channel } = req.body;
  if (!channel) {
    return res.status(400).json({ ok: false, message: 'Username / URL Channel Twitch wajib diisi.' });
  }

  try {
    const result = await twitchConnector.connect(channel);
    io.emit('stats_update', queueManager.getStats());
    res.json({ ok: true, result });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message || 'Gagal terhubung ke Twitch Live Chat.' });
  }
});

app.post('/api/disconnect/twitch', async (req, res) => {
  try {
    await twitchConnector.disconnect();
    io.emit('stats_update', queueManager.getStats());
    res.json({ ok: true, message: 'Koneksi Twitch dihentikan.' });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

// --- Integrasi Donasi Indonesia (Saweria StreamSocket + 6 Webhooks + 1-Click Simulator) ---
app.post('/api/donations/connect', async (req, res) => {
  const { streamKey } = req.body;
  if (!streamKey) {
    return res.status(400).json({ ok: false, message: 'Stream Key atau URL Overlay Saweria wajib diisi.' });
  }

  try {
    const result = await donationConnector.connectSaweria(streamKey);
    rulesManager.updateConfig({
      donations: {
        ...(rulesManager.getConfig().donations || {}),
        saweriaStreamKey: String(streamKey).trim()
      }
    });
    io.emit('stats_update', queueManager.getStats());
    res.json({ ok: true, result });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message || 'Gagal terhubung ke Saweria StreamSocket.' });
  }
});

app.post('/api/donations/disconnect', async (req, res) => {
  try {
    await donationConnector.disconnectSaweria();
    io.emit('stats_update', queueManager.getStats());
    res.json({ ok: true, message: 'Koneksi Saweria StreamSocket dihentikan.' });
  } catch (err) {
    res.status(500).json({ ok: false, message: err.message });
  }
});

app.post('/api/donations/simulate', (req, res) => {
  const { provider = 'saweria', custom = {} } = req.body || {};
  const ev = donationConnector.simulateProvider(provider, custom);
  io.emit('goals_update', rulesManager.getConfig().goals);
  io.emit('leaderboard_update', rulesManager.getLeaderboard());
  res.json({ ok: true, event: ev });
});

app.post('/api/webhooks/:provider', (req, res) => {
  const configuredToken = String(rulesManager.getConfig()?.donations?.webhookToken || '').trim();
  if (configuredToken) {
    const incomingToken = String(
      req.headers['x-webhook-token'] ||
      req.headers['x-callback-token'] ||
      req.headers['trakteer-webhook-token'] ||
      req.query?.token ||
      req.body?.webhookToken ||
      ''
    ).trim();

    if (incomingToken !== configuredToken) {
      return res.status(401).json({ ok: false, message: 'Webhook token tidak valid.' });
    }
  }

  const ev = donationConnector.handleWebhook(req.params.provider, req.body || {});
  io.emit('goals_update', rulesManager.getConfig().goals);
  io.emit('leaderboard_update', rulesManager.getLeaderboard());
  res.json({ ok: true, event: ev });
});

// --- Upload Sound Lokal & Media Lokal (.mp3/.wav/.ogg/.m4a & .gif/.webm/.mp4) ---
function handleBase64Upload(req, res, allowedExts, prefix) {
  try {
    const { filename = '', dataBase64 = '' } = req.body || {};
    if (!filename || !dataBase64) {
      return res.status(400).json({ ok: false, message: 'File tidak lengkap.' });
    }

    const ext = path.extname(filename).toLowerCase();
    if (!allowedExts.includes(ext)) {
      return res.status(400).json({
        ok: false,
        message: `Format file tidak didukung (${ext}). Gunakan: ${allowedExts.join(', ')}`
      });
    }

    const base64Clean = String(dataBase64).replace(/^data:[^;]+;base64,/, '');
    const buffer = Buffer.from(base64Clean, 'base64');
    if (buffer.length > 26 * 1024 * 1024) {
      return res.status(413).json({ ok: false, message: 'Ukuran file maksimal 25 MB.' });
    }

    if (!fs.existsSync(uploadsPath)) {
      fs.mkdirSync(uploadsPath, { recursive: true });
    }

    const safeBase = path
      .basename(filename, ext)
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    const savedName = `${prefix}_${Date.now()}_${safeBase}${ext}`;
    const fullDest = path.join(uploadsPath, savedName);

    fs.writeFileSync(fullDest, buffer);
    const publicUrl = `/uploads/${savedName}`;
    const item = {
      id: `${prefix}_${Date.now()}`,
      name: filename,
      filename: savedName,
      url: publicUrl,
      size: buffer.length
    };
    rulesManager.addCustomUpload(prefix === 'sfx' ? 'sound' : 'media', item);
    io.emit('config_update', rulesManager.getConfig());
    return res.json({ ok: true, url: publicUrl, filename: savedName, size: buffer.length, item });
  } catch (err) {
    return res.status(500).json({ ok: false, message: err.message || 'Gagal menyimpan file upload.' });
  }
}

app.post('/api/upload/sound', (req, res) => {
  return handleBase64Upload(req, res, ['.mp3', '.wav', '.ogg', '.m4a'], 'sfx');
});

app.post('/api/upload/media', (req, res) => {
  return handleBase64Upload(req, res, ['.gif', '.webm', '.mp4', '.webp', '.png'], 'media');
});

app.delete('/api/upload/:kind/:id', (req, res) => {
  const { kind, id } = req.params;
  const ok = rulesManager.deleteCustomUpload(kind, id);
  io.emit('config_update', rulesManager.getConfig());
  return res.json({ ok, config: rulesManager.getConfig() });
});

// --- Pin, Clear, Config, Rules, Goals, Commands & Leaderboard ---
app.post('/api/pin', (req, res) => {
  const { event, duration, durationSeconds } = req.body;
  if (!event) {
    return res.status(400).json({ ok: false, message: 'Data event wajib dikirim.' });
  }
  const pinned = queueManager.pinComment(event, durationSeconds || duration || 30);
  res.json({ ok: true, pinned });
});

app.post('/api/unpin', (req, res) => {
  queueManager.unpinComment();
  res.json({ ok: true });
});

app.post('/api/clear', (req, res) => {
  queueManager.clearHistory();
  io.emit('feed_cleared');
  res.json({ ok: true });
});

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
  res.json({ ok: true });
});

app.post('/api/goals/update', (req, res) => {
  const { type, target, current, reset } = req.body;
  const updated = rulesManager.updateGoal(type, target, current, reset);
  io.emit('goals_update', rulesManager.getConfig().goals);
  res.json({ ok: true, goal: updated });
});

app.post('/api/commands/add', (req, res) => {
  const newCmd = rulesManager.addCommand(req.body);
  io.emit('config_update', rulesManager.getConfig());
  res.json({ ok: true, command: newCmd });
});

app.post('/api/commands/update', (req, res) => {
  const { id, command } = req.body;
  const updated = rulesManager.updateCommand(id, command || req.body);
  io.emit('config_update', rulesManager.getConfig());
  res.json({ ok: true, command: updated });
});

app.post('/api/commands/delete', (req, res) => {
  const { id } = req.body;
  rulesManager.deleteCommand(id);
  io.emit('config_update', rulesManager.getConfig());
  res.json({ ok: true });
});

app.get('/api/leaderboard', (req, res) => {
  res.json({
    ok: true,
    leaderboard: rulesManager.getLeaderboard()
  });
});

app.post('/api/leaderboard/reset', (req, res) => {
  const category = req.body?.category || 'all';
  const reset = rulesManager.resetLeaderboard(category);
  io.emit('leaderboard_update', reset);
  res.json({ ok: true, leaderboard: reset });
});

// --- Endpoint Simulasi Event ---
app.post('/api/simulate', (req, res) => {
  const { platform = 'tiktok', type = 'chat', custom = {} } = req.body;
  const idProviders = ['saweria', 'sociabuzz', 'trakteer', 'bagibagi', 'tako', 'karyakarsa'];
  if (idProviders.includes(String(platform).toLowerCase())) {
    const ev = donationConnector.simulateProvider(platform, custom);
    if (custom && Object.keys(custom).length > 0) {
      ev.custom = custom;
    }
    return res.json({ ok: true, event: ev });
  }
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
      const giftName = isBig ? 'Paus Menyelam' : (custom.giftName || 'Rose');
      const count = custom.count || (isBig ? 1 : 15);
      const diamonds = isBig ? 2150 : 15;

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
          text: '👋 Mampir bergabung ke siaran Live!'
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
          text: custom.text || `${user.nickname} membagikan siaran live!`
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
        nickname: custom.nickname || 'Sultan SuperFan',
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
          text: custom.text || `⭐ ${user.nickname} berlangganan Super Fan di TikTok!`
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
          text: custom.text || 'Gokil streaming multi-platform lancar banget bang!'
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
    } else if (type === 'subscribe') {
      simulatedEvent = {
        id: generateEventId('youtube', 'subscribe'),
        platform: 'youtube',
        type: 'subscribe',
        subSource: 'youtube_membership',
        user: {
          id: 'sim_yt_sub',
          username: custom.username || 'Nadia Putri',
          nickname: custom.nickname || 'Nadia Putri YT',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
          badges: ['member']
        },
        content: {
          text: custom.text || '🔔 Baru saja Subscribe / Member Channel YouTube!'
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
          username: custom.username || 'reza_prime',
          nickname: custom.nickname || 'RezaPrimeTV',
          avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=RezaPrimeTV&backgroundColor=9146ff',
          badges: ['subscriber']
        },
        content: {
          text: custom.text || '💜 Baru saja Subscribe Tier 1 di Twitch!'
        },
        timestamp
      };
    } else if (type === 'follow') {
      simulatedEvent = {
        id: generateEventId('twitch', 'follow'),
        platform: 'twitch',
        type: 'follow',
        user: {
          id: 'sim_tw_follow',
          username: custom.username || 'galih_tw',
          nickname: custom.nickname || 'GalihGamerTW',
          avatar: 'https://api.dicebear.com/9.x/initials/svg?seed=GalihGamerTW&backgroundColor=9146ff',
          badges: []
        },
        content: {
          text: custom.text || '💜 Mulai mengikuti channel Twitch!'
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
          text: custom.text || 'PogChamp! Twitch + Saweria di Vexora makin mantap! 💜🔥'
        },
        timestamp
      };
    }
  }

  if (simulatedEvent) {
    if (custom) simulatedEvent.custom = custom;

    if (custom && custom.targetWidget) {
      const tw = custom.targetWidget;
      if (tw === 'goal_bar') {
        rulesManager.trackEventForGoals(simulatedEvent);
        io.emit('goals_update', rulesManager.getConfig().goals);
      } else if (tw === 'gift_rank') {
        rulesManager.trackLeaderboard(simulatedEvent);
        io.emit('leaderboard_update', rulesManager.getLeaderboard());
      } else if (tw === 'viewer_hud') {
        queueManager.stats.tiktokTotalVisits = (queueManager.stats.tiktokTotalVisits || 0) + 1;
        io.emit('stats_update', queueManager.getStats());
      }
      io.emit('stream_event', simulatedEvent);
    } else {
      queueManager.addEvent(simulatedEvent);
    }

    return res.json({ ok: true, event: simulatedEvent });
  }

  res.status(400).json({ ok: false, message: 'Jenis simulasi tidak valid.' });
});

// Socket.IO Connection Handler + Volatile Ping + Anti-Dobel Audio Lock
io.on('connection', (socket) => {
  const referer = String(socket.handshake?.headers?.referer || '');
  if (referer.includes('/overlay')) {
    activeOverlaySockets.set(socket.id, 'all');
    io.emit('overlay_clients_status', { count: activeOverlaySockets.size });
  }

  socket.emit('stats_update', queueManager.getStats());
  socket.emit('history_batch', queueManager.getHistory(50));
  socket.emit('config_update', rulesManager.getConfig());
  socket.emit('goals_update', rulesManager.getConfig().goals);
  socket.emit('leaderboard_update', rulesManager.getLeaderboard());
  socket.emit('overlay_clients_status', { count: activeOverlaySockets.size });

  const currentPin = queueManager.getPinnedComment();
  if (currentPin) {
    socket.emit('pin_update', currentPin);
  }

  socket.on('register_client', (info) => {
    if (info?.role === 'overlay') {
      activeOverlaySockets.set(socket.id, info.widget || 'all');
      io.emit('overlay_clients_status', { count: activeOverlaySockets.size });
    }
  });

  socket.on('claim_event_audio', (payload, ack) => {
    const granted = canClaimAudioKey(payload?.key);
    if (typeof ack === 'function') ack(granted);
  });

  socket.on('disconnect', () => {
    if (activeOverlaySockets.delete(socket.id)) {
      io.emit('overlay_clients_status', { count: activeOverlaySockets.size });
    }
  });

  socket.on('ping_check', (clientTs, ack) => {
    if (typeof ack === 'function') ack(Date.now());
    else socket.volatile.emit('pong_check', clientTs);
  });

  socket.on('pin_request', (data) => {
    if (data && data.event) {
      queueManager.pinComment(data.event, data.duration || 30);
    }
  });

  socket.on('unpin_request', () => {
    queueManager.unpinComment();
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.warn(`[Core] Port ${PORT} sedang dipakai. Server mungkin sudah berjalan.`);
  } else {
    console.error('[Core] Server error:', err);
  }
});

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`  🚀 VEXORA STREAM SERVER v${APP_VERSION} RUNNING ON PORT ${PORT}`);
  console.log(`  👉 Studio Dashboard: http://localhost:${PORT}`);
  console.log(`  👉 OBS Overlay URL:  http://localhost:${PORT}/overlay.html`);
  console.log(`======================================================\n`);
});

module.exports = { app, server, io, PORT };
