import React, { memo } from 'react';
import {
  Eye,
  Heart,
  Gift,
  Palette,
  Sliders,
  Zap,
  Copy,
  Check,
  Pin,
  Crown,
  Share2,
  UserPlus,
  Users,
  Star
} from 'lucide-react';

const PLATFORM_PILL_ITEMS = [
  {
    key: 'tiktok',
    shortLabel: 'TT',
    label: 'TikTok',
    icon: '🎵',
    activeCls: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/60 shadow-[0_0_10px_rgba(34,211,238,0.15)]',
    dotCls: 'bg-cyan-400'
  },
  {
    key: 'youtube',
    shortLabel: 'YT',
    label: 'YouTube',
    icon: '▶️',
    activeCls: 'bg-rose-500/20 text-rose-200 border-rose-400/60 shadow-[0_0_10px_rgba(244,63,94,0.15)]',
    dotCls: 'bg-rose-400'
  },
  {
    key: 'twitch',
    shortLabel: 'TW',
    label: 'Twitch',
    icon: '💜',
    activeCls: 'bg-purple-500/20 text-purple-200 border-purple-400/60 shadow-[0_0_10px_rgba(168,85,247,0.15)]',
    dotCls: 'bg-purple-400'
  },
  {
    key: 'donation',
    shortLabel: 'ID',
    label: 'Saweran ID',
    icon: '💰',
    activeCls: 'bg-amber-500/20 text-amber-200 border-amber-400/60 shadow-[0_0_10px_rgba(245,158,11,0.15)]',
    dotCls: 'bg-amber-400'
  }
];

/**
 * Tombol Pill Toggle ON/OFF Mandiri untuk TikTok, YouTube, Twitch (+ opsional Saweran ID)
 */
export const PlatformTogglePills = memo(function PlatformTogglePills({
  platforms,
  onChange,
  includeDonation = false,
  compact = false,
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

  const handleToggle = (key) => {
    if (!onChange) return;
    onChange({
      ...current,
      [key]: current[key] === false
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {label && <span className="text-[10px] font-semibold text-slate-400 mr-0.5">{label}</span>}
      {items.map((item) => {
        const isOn = current[item.key] !== false;
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => handleToggle(item.key)}
            title={`${item.label}: ${isOn ? 'AKTIF (Klik untuk Matikan)' : 'NONAKTIF (Klik untuk Nyalakan)'}`}
            className={`inline-flex items-center gap-1.5 rounded-lg border font-bold transition cursor-pointer select-none ${
              compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
            } ${
              isOn
                ? item.activeCls
                : 'bg-[#090B10] text-slate-500 border-slate-800 hover:border-slate-700 opacity-75'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isOn ? item.dotCls : 'bg-slate-600'}`} />
            <span>{compact ? item.shortLabel : item.label}</span>
            <span className={`text-[9px] font-mono ${isOn ? 'opacity-95' : 'text-slate-600'}`}>
              {isOn ? 'ON' : 'OFF'}
            </span>
          </button>
        );
      })}
    </div>
  );
});

const PLATFORM_BADGE_MAP = {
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

/**
 * Komponen Ticker Metrik Atas (Terisolasi dengan React.memo)
 * Hanya re-render saat angka penonton, likes, atau koin berubah.
 */
export const TopMetricsTicker = memo(function TopMetricsTicker({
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
  const totalViewers =
    (showTk ? tiktokViewers : 0) +
    (showYt ? youtubeViewers : 0) +
    (showTw ? twitchViewers : 0);

  return (
    <div className="hidden lg:flex items-center gap-3.5 bg-[#131620] border border-slate-800 px-4 py-1.5 rounded-xl">
      <div
        className="flex items-center gap-1.5 text-xs"
        title={`TikTok: ${tiktokViewers} | YouTube: ${youtubeViewers} | Twitch: ${twitchViewers}`}
      >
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
        <span className="text-[10px] text-slate-400 font-mono">({totalViewers.toLocaleString()})</span>
      </div>
      <div className="w-px h-3 bg-slate-700"></div>
      <div className="flex items-center gap-1.5 text-xs">
        <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500/30" />
        <span className="text-slate-400">Likes:</span>
        <span className="font-bold text-white font-mono">{formattedLikes}</span>
      </div>
      <div className="w-px h-3 bg-slate-700"></div>
      <div className="flex items-center gap-1.5 text-xs">
        <Gift className="w-3.5 h-3.5 text-amber-400" />
        <span className="text-slate-400">Coins:</span>
        <span className="font-bold text-amber-300 font-mono">{coinCurrent.toLocaleString()}</span>
      </div>
    </div>
  );
});

/**
 * Baris Pesan Live Chat (React.memo)
 * Mencegah 150 pesan chat di-render ulang saat mengetik pesan atau saat counter likes bertambah.
 */
export const ChatMessageItem = memo(function ChatMessageItem({ msg, onPin }) {
  const platInfo = PLATFORM_BADGE_MAP[msg.platform] || PLATFORM_BADGE_MAP.host;
  const evType = msg.eventType || msg.type || 'chat';
  const isGiftOrDonation = evType === 'gift' || evType === 'superchat';
  const isShare = evType === 'share';
  const isFollow = evType === 'follow';
  const isSubscribe = evType === 'subscribe';
  const isMember = evType === 'member';

  let cardStyle = 'bg-[#0B0D14] border-slate-800/80 text-slate-200';
  if (isGiftOrDonation) {
    cardStyle =
      'bg-gradient-to-r from-amber-950/60 via-yellow-950/35 to-rose-950/45 border-amber-400/75 text-amber-100 shadow-lg shadow-amber-500/10 ring-1 ring-amber-400/25';
  } else if (isSubscribe) {
    cardStyle =
      'bg-gradient-to-r from-cyan-950/60 to-indigo-950/45 border-cyan-400/70 text-cyan-100 shadow-md shadow-cyan-900/25';
  } else if (isShare) {
    cardStyle =
      'bg-gradient-to-r from-emerald-950/55 to-teal-950/35 border-emerald-500/60 text-emerald-100 shadow-sm shadow-emerald-900/20';
  } else if (isFollow) {
    cardStyle =
      'bg-gradient-to-r from-purple-950/55 to-indigo-950/35 border-purple-500/60 text-purple-100 shadow-sm shadow-purple-900/20';
  } else if (isMember) {
    cardStyle = 'bg-sky-950/25 border-sky-500/35 text-sky-100';
  }

  const giftQtyLabel =
    evType === 'gift'
      ? `x${msg.giftCount || 1}`
      : msg.superchatAmount
        ? msg.superchatAmount
        : msg.giftCount > 1
          ? `x${msg.giftCount}`
          : '';

  return (
    <div className={`p-3 rounded-xl border flex items-start justify-between gap-3 transition group ${cardStyle}`}>
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase mt-0.5 shrink-0 ${platInfo.cls}`}>
          {platInfo.label}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-extrabold text-white">{msg.user}</span>

            {isShare && (
              <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/25 text-emerald-300 border border-emerald-400/40">
                <Share2 className="w-2.5 h-2.5" />
                Bantu Share!
              </span>
            )}

            {isFollow && (
              <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-purple-500/25 text-purple-200 border border-purple-400/40">
                <UserPlus className="w-2.5 h-2.5" />
                Follower Baru
              </span>
            )}

            {isSubscribe && (
              <span className="inline-flex items-center gap-1 text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-cyan-500/25 text-cyan-200 border border-cyan-400/50">
                <Star className="w-2.5 h-2.5 fill-cyan-300 text-cyan-300" />
                Subscriber / Member
              </span>
            )}

            {isMember && (
              <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-400/30">
                <Users className="w-2.5 h-2.5" />
                Mampir
              </span>
            )}

            {isGiftOrDonation && (
              <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/50">
                <Crown className="w-2.5 h-2.5 text-amber-300" />
                {evType === 'superchat' ? 'Sultan Donasi' : 'Sultan Gift'}
              </span>
            )}

            <span className="text-[10px] text-slate-400 font-mono">{msg.time}</span>
          </div>

          {isGiftOrDonation ? (
            <div className="mt-1.5 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                {giftQtyLabel && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 text-[11px] font-black shadow-sm">
                    {giftQtyLabel}
                  </span>
                )}
                {msg.giftName && (
                  <span className="text-xs font-extrabold text-amber-200">
                    🎁 {msg.giftCount > 1 && evType === 'superchat' ? `${msg.giftCount}x ` : ''}
                    {msg.giftName}
                  </span>
                )}
                {msg.diamonds > 0 && (
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-black/40 text-amber-300 border border-amber-400/30">
                    +{Number(msg.diamonds).toLocaleString()} 🪙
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

      <button
        onClick={() => onPin(msg)}
        title="Sematkan ke Spotlight OBS"
        className="opacity-0 group-hover:opacity-100 px-2 py-1 rounded-lg bg-slate-800 hover:bg-indigo-600 text-[10px] text-slate-200 hover:text-white flex items-center gap-1 transition shrink-0 cursor-pointer"
      >
        <Pin className="w-3 h-3" />
        <span>Pin</span>
      </button>
    </div>
  );
});

/**
 * Kartu Widget di Overlay Hub (React.memo)
 * Mencegah ke-9 kartu widget di-render ulang setiap kali ada event masuk dari socket.
 */
export const WidgetCard = memo(function WidgetCard({
  item,
  themeName,
  fullUrl,
  accentColor,
  isCopied,
  onToggle,
  onCustomize,
  onTest,
  onCopy
}) {
  const colorStyles =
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
    <div
      className={`p-4 rounded-2xl bg-[#131620] border border-slate-800/90 ${colorStyles.hoverBorder} transition-all flex flex-col justify-between group shadow-lg`}
    >
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className={`text-sm font-bold text-white ${colorStyles.hoverTitle} transition`}>{item.name}</h4>
            <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">{item.desc}</p>
          </div>
          <button
            onClick={() => onToggle(item.id)}
            title={item.status ? 'Widget Aktif' : 'Widget Nonaktif'}
            className={`w-9 h-5 rounded-full p-0.5 transition duration-200 shrink-0 cursor-pointer ${
              item.status ? colorStyles.toggleActive : 'bg-slate-800'
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition transform ${
                item.status ? 'translate-x-4' : 'translate-x-0'
              }`}
            ></div>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md border ${colorStyles.pill}`}>
            <Palette className="w-3 h-3" />
            Tema: {themeName || 'Default'}
          </span>
          <span className="text-[10px] text-slate-400 font-mono">Skala {item.scale}%</span>
          <div className="ml-auto inline-flex items-center gap-1">
            {[
              { k: 'tiktok', l: 'TT', cls: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30' },
              { k: 'youtube', l: 'YT', cls: 'text-rose-300 bg-rose-500/15 border-rose-500/30' },
              { k: 'twitch', l: 'TW', cls: 'text-purple-300 bg-purple-500/15 border-purple-500/30' }
            ].map((p) => {
              const on = item.platforms?.[p.k] !== false;
              return (
                <span
                  key={p.k}
                  title={`${p.l}: ${on ? 'ON' : 'OFF'}`}
                  className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${
                    on ? p.cls : 'text-slate-600 bg-slate-900 border-slate-800 line-through'
                  }`}
                >
                  {p.l}
                </span>
              );
            })}
          </div>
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
