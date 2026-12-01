import React from 'react';
import {
  Gift,
  Heart,
  Share2,
  UserPlus,
  Users,
  Pin,
  Eye,
  Palette,
  Sliders,
  Zap,
  Copy,
  Check,
  Crown
} from 'lucide-react';

export class BoundedIdSet {
  constructor(maxSize = 500) {
    this.maxSize = maxSize;
    this.set = new Set();
  }
  has(id) {
    return this.set.has(id);
  }
  add(id) {
    if (this.set.has(id)) return false;
    if (this.set.size >= this.maxSize) {
      const oldest = this.set.values().next().value;
      this.set.delete(oldest);
    }
    this.set.add(id);
    return true;
  }
  clear() {
    this.set.clear();
  }
}

export const SYNTH_PRESETS = [
  { id: 'soft_pop', label: '🫧 Soft Pop (Halus - Cocok untuk Join)' },
  { id: 'emerald_bell', label: '🔔 Share Bell (Lonceng Ceria - Bantu Share)' },
  { id: 'cyber_blip', label: '✨ Crystal Ding (Notif Chat Ringan)' },
  { id: 'level_up', label: '🌟 Follow Sparkle (Follower Baru)' },
  { id: 'coin_chime', label: '🪙 Coin Drop (Suara Koin Masuk)' },
  { id: 'laser_zap', label: '🎵 Sweet Chime (Notif Standar)' },
  { id: 'royal_fanfare', label: '🎺 Sultan Fanfare (Megah - Gift & Donasi)' },
  { id: 'sultan_horn', label: '🚨 Hype Siren (Donasi Besar / SuperChat)' }
];

let studioAudioCtx = null;
let currentSinkId = 'default';
const streamerAudioQueue = [];
let isPlayingQueue = false;
const lastPlayedBySlot = {};

async function ensureStudioAudioCtx(sinkId = 'default') {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!studioAudioCtx) {
    studioAudioCtx = new AudioContextClass();
  }
  if (studioAudioCtx.state === 'suspended') {
    try { await studioAudioCtx.resume(); } catch (_) {}
  }
  const normalized = sinkId && sinkId !== 'default' ? sinkId : '';
  if (typeof studioAudioCtx.setSinkId === 'function' && currentSinkId !== (sinkId || 'default')) {
    try {
      await studioAudioCtx.setSinkId(normalized);
      currentSinkId = sinkId || 'default';
    } catch (_) {}
  }
  return studioAudioCtx;
}

export async function playStudioSoundDirect(soundIdOrUrl = 'soft_pop', volumePct = 80, sinkId = 'default', backendUrl = '') {
  if (!soundIdOrUrl || soundIdOrUrl === 'none' || typeof window === 'undefined') return;
  const volRatio = Math.max(0.02, Math.min(1, (Number(volumePct) || 80) / 100));

  if (
    soundIdOrUrl.startsWith('/') ||
    soundIdOrUrl.startsWith('http://') ||
    soundIdOrUrl.startsWith('https://') ||
    /\.(mp3|wav|ogg|m4a|webm)$/i.test(soundIdOrUrl)
  ) {
    const fullUrl = soundIdOrUrl.startsWith('/uploads/') && backendUrl
      ? `${backendUrl}${soundIdOrUrl}`
      : soundIdOrUrl.startsWith('/')
        ? `http://localhost:3333${soundIdOrUrl}`
        : soundIdOrUrl;

    return new Promise((resolve) => {
      try {
        const audio = new Audio(fullUrl);
        audio.volume = volRatio;
        let done = false;
        const finish = () => { if (!done) { done = true; resolve(); } };
        const timer = setTimeout(finish, 8000);
        audio.onended = () => { clearTimeout(timer); finish(); };
        audio.onerror = () => { clearTimeout(timer); finish(); };
        (async () => {
          if (sinkId && sinkId !== 'default' && typeof audio.setSinkId === 'function') {
            try { await audio.setSinkId(sinkId); } catch (_) {}
          }
          audio.play().catch(() => { clearTimeout(timer); finish(); });
        })();
      } catch (_) {
        resolve();
      }
    });
  }

  try {
    const ctx = await ensureStudioAudioCtx(sinkId);
    if (!ctx) return;
    const now = ctx.currentTime;
    let totalDur = 0.38;
    const playSeq = (type, freqs, offsets, dur, peak) => {
      totalDur = dur;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.connect(g);
      g.connect(ctx.destination);
      freqs.forEach((f, idx) => osc.frequency.setValueAtTime(f, now + (offsets[idx] || 0)));
      g.gain.setValueAtTime(peak * volRatio, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.start(now);
      osc.stop(now + dur);
    };

    switch (soundIdOrUrl) {
      case 'soft_pop':
      case 'soft-pop':
        playSeq('sine', [360, 580], [0, 0.04], 0.16, 0.22);
        break;
      case 'cyber_blip':
      case 'ding':
        playSeq('sine', [880, 1318.5], [0, 0.06], 0.36, 0.25);
        break;
      case 'emerald_bell':
      case 'share-bell':
        playSeq('triangle', [659.25, 880, 1174.66], [0, 0.09, 0.18], 0.56, 0.32);
        break;
      case 'level_up':
      case 'follow-sparkle':
        playSeq('triangle', [523.25, 659.25, 783.99, 1046.5], [0, 0.08, 0.16, 0.24], 0.78, 0.34);
        break;
      case 'coin_chime':
      case 'coin-drop':
      case 'gift':
        playSeq('sine', [987.77, 1318.51], [0, 0.08], 0.56, 0.35);
        break;
      case 'sultan_horn':
      case 'siren':
        playSeq('sawtooth', [440, 880, 440, 880], [0, 0.18, 0.36, 0.54], 0.92, 0.28);
        break;
      case 'royal_fanfare':
      case 'fanfare':
        playSeq('triangle', [523.25, 659.25, 783.99, 1046.5], [0, 0.12, 0.24, 0.36], 1.15, 0.38);
        break;
      default:
        playSeq('sine', [587.33, 880], [0, 0.09], 0.36, 0.24);
    }
    await new Promise((r) => setTimeout(r, Math.round(totalDur * 1000) + 110));
  } catch (_) {}
}

async function drainAudioQueue(backendUrl) {
  if (isPlayingQueue) return;
  isPlayingQueue = true;
  while (streamerAudioQueue.length > 0) {
    const job = streamerAudioQueue.shift();
    await playStudioSoundDirect(job.sound, job.volume, job.sinkId, backendUrl);
  }
  isPlayingQueue = false;
}

export function playStudioSoundQueued({
  slotKey,
  slotConfig,
  sinkId = 'default',
  strictQueue = true,
  forceTest = false,
  backendUrl = '',
  obsOverlayActive = false
}) {
  if (!slotConfig) return;
  const chosenSound = slotConfig.customUrl || slotConfig.sound || slotConfig.preset || 'soft_pop';

  if (!forceTest) {
    if (!slotConfig.enabled) return;
    if (slotConfig.target === 'obs_only' || slotConfig.target === 'obs') return;
    // Mode Anti-Dobel Otomatis: Jika Browser Source OBS sedang terbuka & tersambung, cukup OBS saja yang memutar suara alert agar tidak bergema/dobel!
    if ((slotConfig.target === 'auto_single' || !slotConfig.target) && obsOverlayActive) {
      return;
    }
    const isQueuedSlot = slotKey === 'follow' || slotKey === 'subscribe' || slotKey === 'gift' || strictQueue;
    if (!isQueuedSlot) {
      const cdMs = Math.max(0, Number(slotConfig.cooldownSec || 0)) * 1000;
      if (cdMs > 0) {
        const now = Date.now();
        if (now - (lastPlayedBySlot[slotKey] || 0) < cdMs) return;
        lastPlayedBySlot[slotKey] = now;
      }
    }
  }

  if (!forceTest && (slotKey === 'follow' || slotKey === 'subscribe' || slotKey === 'gift' || strictQueue)) {
    if (streamerAudioQueue.length < 25) {
      streamerAudioQueue.push({
        sound: chosenSound,
        volume: slotConfig.volume ?? 80,
        sinkId: sinkId || 'default'
      });
      drainAudioQueue(backendUrl);
    }
  } else {
    playStudioSoundDirect(chosenSound, slotConfig.volume ?? 80, sinkId || 'default', backendUrl);
  }
}

const PLATFORM_BADGES = {
  tiktok: { label: 'TT', cls: 'bg-pink-600/30 text-pink-300 border border-pink-500/40' },
  youtube: { label: 'YT', cls: 'bg-rose-600/30 text-rose-300 border border-rose-500/40' },
  twitch: { label: 'TW', cls: 'bg-purple-600/30 text-purple-300 border border-purple-500/40' },
  saweria: { label: 'SAWERIA', cls: 'bg-amber-500/25 text-amber-300 border border-amber-400/50' },
  sociabuzz: { label: 'SOCIABUZZ', cls: 'bg-emerald-500/25 text-emerald-300 border border-emerald-400/50' },
  trakteer: { label: 'TRAKTEER', cls: 'bg-rose-500/25 text-rose-200 border border-rose-400/50' },
  bagibagi: { label: 'BAGIBAGI', cls: 'bg-sky-500/25 text-sky-300 border border-sky-400/50' },
  tako: { label: 'TAKO', cls: 'bg-cyan-500/25 text-cyan-300 border border-cyan-400/50' },
  karyakarsa: { label: 'KARYAKARSA', cls: 'bg-pink-500/25 text-pink-200 border border-pink-400/50' },
  donation: { label: 'DONASI', cls: 'bg-yellow-500/25 text-yellow-200 border border-yellow-400/50' },
  host: { label: 'HOST', cls: 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40' }
};

const PLATFORM_PILL_ITEMS = [
  {
    key: 'tiktok',
    shortLabel: 'TT',
    label: 'TikTok',
    activeCls: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50',
    dotCls: 'bg-cyan-400'
  },
  {
    key: 'youtube',
    shortLabel: 'YT',
    label: 'YouTube',
    activeCls: 'bg-rose-500/20 text-rose-200 border-rose-400/50',
    dotCls: 'bg-rose-400'
  },
  {
    key: 'twitch',
    shortLabel: 'TW',
    label: 'Twitch',
    activeCls: 'bg-purple-500/20 text-purple-200 border-purple-400/50',
    dotCls: 'bg-purple-400'
  },
  {
    key: 'donation',
    shortLabel: 'ID',
    label: 'Donasi ID',
    activeCls: 'bg-amber-500/20 text-amber-200 border-amber-400/50',
    dotCls: 'bg-amber-400'
  }
];

export const PlatformTogglePills = React.memo(function PlatformTogglePills({
  platforms,
  onChange,
  includeDonation = false,
  compact = true,
  label = null
}) {
  const items = includeDonation ? PLATFORM_PILL_ITEMS : PLATFORM_PILL_ITEMS.slice(0, 3);
  const current = {
    tiktok: true,
    youtube: true,
    twitch: true,
    donation: true,
    ...(platforms || {})
  };

  return (
    <div className="flex flex-wrap items-center gap-1">
      {label && <span className="text-[10px] font-semibold text-slate-400 mr-0.5">{label}</span>}
      {items.map((item) => {
        const isOn = current[item.key] !== false;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() =>
              onChange &&
              onChange({
                ...current,
                [item.key]: current[item.key] === false
              })
            }
            title={`${item.label}: ${isOn ? 'AKTIF (Klik untuk Matikan)' : 'NONAKTIF (Klik untuk Nyalakan)'}`}
            className={`inline-flex items-center gap-1 rounded-md border font-bold transition cursor-pointer select-none ${
              compact ? 'px-1.5 py-0.5 text-[9px]' : 'px-2.5 py-1 text-[11px]'
            } ${
              isOn
                ? item.activeCls
                : 'bg-[#090B10] text-slate-500 border-slate-800 hover:border-slate-700 opacity-75'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isOn ? item.dotCls : 'bg-slate-600'}`} />
            <span>{compact ? item.shortLabel : item.label}</span>
          </button>
        );
      })}
    </div>
  );
});

export const MemoizedMetricsTicker = React.memo(function MemoizedMetricsTicker({
  tiktokViewers,
  youtubeViewers,
  twitchViewers,
  formattedLikes,
  coinCurrent,
  activePlatforms
}) {
  const showTk = activePlatforms?.tiktok !== false;
  const showYt = activePlatforms?.youtube !== false;
  const showTw = activePlatforms?.twitch !== false;
  const total =
    (showTk ? tiktokViewers : 0) +
    (showYt ? youtubeViewers : 0) +
    (showTw ? twitchViewers : 0);
  return (
    <div className="hidden lg:flex items-center gap-3.5 bg-[#131620] border border-slate-800 px-4 py-1.5 rounded-xl">
      <div className="flex items-center gap-1.5 text-xs" title={`TikTok: ${tiktokViewers} | YouTube: ${youtubeViewers} | Twitch: ${twitchViewers}`}>
        <Eye className="w-3.5 h-3.5 text-indigo-400" />
        {showTk && (
          <>
            <span className="text-slate-400">TT:</span>
            <span className="font-bold text-pink-400 font-mono">{tiktokViewers.toLocaleString()}</span>
          </>
        )}
        {showTk && (showYt || showTw) && <span className="text-slate-600">|</span>}
        {showYt && (
          <>
            <span className="text-slate-400">YT:</span>
            <span className="font-bold text-rose-400 font-mono">{youtubeViewers.toLocaleString()}</span>
          </>
        )}
        {showYt && showTw && <span className="text-slate-600">|</span>}
        {showTw && (
          <>
            <span className="text-slate-400">TW:</span>
            <span className="font-bold text-purple-400 font-mono">{twitchViewers.toLocaleString()}</span>
          </>
        )}
        <span className="text-[10px] text-slate-400 font-mono">({total.toLocaleString()})</span>
      </div>
      <div className="w-px h-3 bg-slate-700" />
      <div className="flex items-center gap-1.5 text-xs">
        <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500/30" />
        <span className="text-slate-400">Likes:</span>
        <span className="font-bold text-white font-mono">{formattedLikes}</span>
      </div>
      <div className="w-px h-3 bg-slate-700" />
      <div className="flex items-center gap-1.5 text-xs">
        <Gift className="w-3.5 h-3.5 text-amber-400" />
        <span className="text-slate-400">Coins:</span>
        <span className="font-bold text-amber-300 font-mono">{coinCurrent.toLocaleString()}</span>
      </div>
    </div>
  );
});

export const MemoizedWidgetCard = React.memo(function MemoizedWidgetCard({
  item,
  themeName,
  fullUrl,
  accentColor,
  isCopied,
  onToggle,
  onCustomize,
  onTest,
  onCopy,
  onPlatformChange
}) {
  const styles =
    accentColor === 'pink'
      ? {
          hoverBorder: 'hover:border-pink-500/40',
          hoverTitle: 'group-hover:text-pink-300',
          toggleActive: 'bg-pink-600',
          pill: 'bg-pink-500/15 text-pink-300 border-pink-500/25'
        }
      : accentColor === 'amber'
        ? {
            hoverBorder: 'hover:border-amber-500/40',
            hoverTitle: 'group-hover:text-amber-300',
            toggleActive: 'bg-amber-600',
            pill: 'bg-amber-500/15 text-amber-300 border-amber-500/25'
          }
        : {
            hoverBorder: 'hover:border-indigo-500/40',
            hoverTitle: 'group-hover:text-indigo-300',
            toggleActive: 'bg-indigo-600',
            pill: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/25'
          };

  return (
    <div className={`p-4 rounded-2xl bg-[#131620] border border-slate-800/90 ${styles.hoverBorder} transition-all flex flex-col justify-between group shadow-lg`}>
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className={`text-sm font-bold text-white ${styles.hoverTitle} transition`}>{item.name}</h4>
            <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{item.desc}</p>
          </div>
          <button
            onClick={() => onToggle(item.id)}
            title={item.status ? 'Widget Aktif' : 'Widget Nonaktif'}
            className={`w-9 h-5 rounded-full p-0.5 transition duration-200 shrink-0 cursor-pointer ${item.status ? styles.toggleActive : 'bg-slate-800'}`}
          >
            <div className={`w-4 h-4 rounded-full bg-white transition transform ${item.status ? 'translate-x-4' : 'translate-x-0'}`} />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md border ${styles.pill}`}>
              <Palette className="w-3 h-3" />
              Tema: {themeName || 'Default'}
            </span>
            <span className="text-[10px] text-slate-400 font-mono">Skala {item.scale}%</span>
          </div>
          {onPlatformChange && item.id !== 'dock_chat' && (
            <PlatformTogglePills
              platforms={item.platforms}
              onChange={(nextPlats) => onPlatformChange(item.id, nextPlats)}
              includeDonation={['gift_alert', 'goal_bar', 'donation_rank'].includes(item.id)}
              compact={true}
            />
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-800/80">
        <button
          onClick={() => onCustomize(item)}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-sm shadow-indigo-600/20 transition cursor-pointer"
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Atur Tema & Preview</span>
        </button>

        <button
          onClick={() => onTest(item)}
          title="Kirim Test Event ke Layar OBS"
          className="flex items-center gap-1 py-2 px-2.5 bg-emerald-600/90 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold border border-emerald-400/30 transition cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Test</span>
        </button>

        <button
          onClick={() => onCopy(fullUrl, item.id)}
          title="Salin URL OBS Cepat"
          className="p-2 bg-slate-800/90 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700/70 transition cursor-pointer"
        >
          {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
});

export const MemoizedChatRow = React.memo(function MemoizedChatRow({ msg, onPin }) {
  const provKey = String(msg.provider || msg.platform || 'host').toLowerCase();
  const badge = PLATFORM_BADGES[provKey] || PLATFORM_BADGES.host;
  const evType = msg.eventType || msg.type || 'chat';

  const isGiftOrDonation = evType === 'gift' || evType === 'superchat' || evType === 'donation';
  const isShare = evType === 'share';
  const isFollow = evType === 'follow' || evType === 'subscribe' || evType === 'membership';
  const isJoin = evType === 'member';

  let cardCls = 'bg-[#0B0D14] border-slate-800/80 text-slate-200';
  if (isGiftOrDonation) {
    cardCls = 'bg-gradient-to-r from-amber-950/60 via-yellow-950/35 to-rose-950/45 border-amber-400/75 text-amber-100 shadow-lg shadow-amber-500/10 ring-1 ring-amber-400/25';
  } else if (isShare) {
    cardCls = 'bg-gradient-to-r from-emerald-950/55 to-teal-950/35 border-emerald-500/60 text-emerald-100 shadow-sm shadow-emerald-900/20';
  } else if (isFollow) {
    cardCls = 'bg-gradient-to-r from-purple-950/55 to-indigo-950/35 border-purple-500/60 text-purple-100 shadow-sm shadow-purple-900/20';
  } else if (isJoin) {
    cardCls = 'bg-sky-950/25 border-sky-500/35 text-sky-100';
  }

  const qtyBadge =
    evType === 'gift'
      ? `x${msg.repeatCount || 1}`
      : msg.formattedAmount
        ? msg.formattedAmount
        : msg.repeatCount > 1
          ? `x${msg.repeatCount}`
          : '';

  return (
    <div className={`p-3 rounded-xl border flex items-start justify-between gap-3 transition group ${cardCls}`}>
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase mt-0.5 shrink-0 ${badge.cls}`}>
          {badge.label}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-extrabold text-white">{msg.user || msg.nickname || 'Penonton'}</span>

            {isShare && (
              <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/25 text-emerald-300 border border-emerald-400/40">
                <Share2 className="w-2.5 h-2.5" /> Bantu Share!
              </span>
            )}

            {isFollow && (
              <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-purple-500/25 text-purple-200 border border-purple-400/40">
                <UserPlus className="w-2.5 h-2.5" /> {evType === 'subscribe' ? 'Subscriber Baru' : 'Follower Baru'}
              </span>
            )}

            {isJoin && (
              <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30">
                <Users className="w-2.5 h-2.5" /> Mampir
              </span>
            )}

            {isGiftOrDonation && (
              <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/50">
                <Crown className="w-2.5 h-2.5 text-amber-300" />
                {evType === 'gift' ? 'Sultan Gift' : 'Sultan Donasi'}
              </span>
            )}

            <span className="text-[10px] text-slate-400 font-mono">{msg.time}</span>
          </div>

          {isGiftOrDonation ? (
            <div className="mt-1.5 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                {qtyBadge && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 text-[11px] font-black shadow-sm">
                    {qtyBadge}
                  </span>
                )}
                {msg.giftName && (
                  <span className="text-xs font-extrabold text-amber-200">
                    🎁 {msg.giftName}
                  </span>
                )}
                {evType === 'gift' && msg.coins > 0 && (
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-black/40 text-amber-300 border border-amber-400/30">
                    +{Number(msg.coins).toLocaleString('id-ID')} 🪙
                  </span>
                )}
              </div>
              {msg.text && <p className="text-xs text-amber-50/95 break-words font-medium">{msg.text}</p>}
            </div>
          ) : (
            <p className="text-xs mt-0.5 break-words">{msg.text}</p>
          )}
        </div>
      </div>

      {onPin && (
        <button
          onClick={() => onPin(msg)}
          title="Sematkan ke Spotlight OBS"
          className="opacity-0 group-hover:opacity-100 px-2 py-1 rounded-lg bg-slate-800 hover:bg-indigo-600 text-[10px] text-slate-200 hover:text-white flex items-center gap-1 transition shrink-0 cursor-pointer"
        >
          <Pin className="w-3 h-3" />
          <span>Pin</span>
        </button>
      )}
    </div>
  );
});
