import React, { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import {
  Radio,
  Layers,
  Sparkles,
  Trophy,
  Volume2,
  Copy,
  Play,
  Square,
  Check,
  Heart,
  Gift,
  MessageSquare,
  Users,
  Activity,
  Trash2,
  Send,
  Zap,
  Bell,
  Coffee,
  Globe,
  Plus,
  ShieldCheck,
  Film,
  Music,
  X,
  Sliders,
  Pin,
  Terminal,
  Monitor,
  RefreshCw,
  Crown,
  CheckCircle2,
  Repeat,
  AudioWaveform,
  Headphones,
  Upload,
  Cpu,
  Lock,
  Unlock
} from 'lucide-react';
import {
  BoundedIdSet,
  SYNTH_PRESETS,
  playStudioSoundQueued,
  PlatformTogglePills,
  MemoizedMetricsTicker,
  MemoizedWidgetCard,
  MemoizedChatRow
} from './MemoizedUI.jsx';
import {
  DEFAULT_CHAT_CUSTOM,
  CLEAN_CHAT_PRESETS,
  ChatCustomLeftPanel,
  ChatCustomLiveStage
} from './ChatOverlayCustomizer.jsx';
import {
  DEFAULT_GIFT_ALERT_CUSTOM,
  DEFAULT_FOLLOW_ALERT_CUSTOM,
  CLEAN_GIFT_ALERT_PRESETS,
  CLEAN_FOLLOW_ALERT_PRESETS,
  AlertCustomLeftPanel,
  AlertCustomLiveStage
} from './AlertOverlayCustomizer.jsx';
import { SoundsAndMediaPanel, IndonesianDonationsPanel } from './StudioPanels.jsx';

const BACKEND_URL =
  typeof window !== 'undefined' &&
  (window.location.port === '3333' || window.location.origin.includes(':3333'))
    ? ''
    : 'http://localhost:3333';

const OBS_BASE_URL = 'http://localhost:3333';

const STUDIO_ANIMATION_STYLES = `
  @keyframes islandExpand {
    0% { transform: scaleX(0.32) scaleY(0.75); opacity: 0.2; filter: blur(4px); }
    65% { transform: scaleX(1.03) scaleY(1.02); opacity: 1; filter: blur(0px); }
    100% { transform: scaleX(1) scaleY(1); opacity: 1; }
  }
  @keyframes elasticBounce {
    0% { transform: scale(0.4) translateY(24px); opacity: 0; }
    55% { transform: scale(1.07) translateY(-4px); opacity: 1; }
    78% { transform: scale(0.97) translateY(2px); }
    100% { transform: scale(1) translateY(0); opacity: 1; }
  }
  @keyframes cyberSlide {
    0% { transform: translateX(-48px) skewX(-6deg); opacity: 0; }
    70% { transform: translateX(6px) skewX(2deg); opacity: 1; }
    100% { transform: translateX(0) skewX(0deg); opacity: 1; }
  }
  @keyframes neonGlitch {
    0% { transform: translate(0); opacity: 0; filter: hue-rotate(90deg); }
    20% { transform: translate(-6px, 3px); opacity: 1; }
    40% { transform: translate(6px, -3px); filter: hue-rotate(-90deg); }
    60% { transform: translate(-3px, -2px); }
    80% { transform: translate(3px, 2px); }
    100% { transform: translate(0); opacity: 1; filter: hue-rotate(0deg); }
  }
  @keyframes floatingGlass {
    0% { transform: translateY(18px) scale(0.94); opacity: 0; }
    100% { transform: translateY(0px) scale(1); opacity: 1; }
  }
  @keyframes idleBob {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-5px); }
  }
  @keyframes liquidStripe {
    0% { background-position: 0 0; }
    100% { background-position: 36px 0; }
  }
  @keyframes floatParticleUp {
    0% { transform: translateY(16px) scale(0.5) rotate(0deg); opacity: 0; }
    25% { opacity: 1; }
    100% { transform: translateY(-85px) scale(1.25) rotate(22deg); opacity: 0; }
  }
  @keyframes eqWave {
    0%, 100% { height: 4px; }
    50% { height: 16px; }
  }
  @keyframes pinCountdown {
    0% { width: 100%; }
    100% { width: 0%; }
  }
  @keyframes popUpEntrance {
    0% { transform: scale(0.15) translateY(45px); opacity: 0; }
    58% { transform: scale(1.12) translateY(-8px); opacity: 1; }
    80% { transform: scale(0.95) translateY(3px); }
    100% { transform: scale(1) translateY(0); opacity: 1; }
  }
  @keyframes flip3dIn {
    0% { opacity: 0; transform: perspective(750px) rotateX(-110deg) scale(0.8); }
    65% { opacity: 1; transform: perspective(750px) rotateX(16deg) scale(1.03); }
    100% { opacity: 1; transform: perspective(750px) rotateX(0deg) scale(1); }
  }
  @keyframes vortexSpinIn {
    0% { opacity: 0; transform: scale(0.08) rotate(-200deg); filter: blur(4px); }
    70% { opacity: 1; transform: scale(1.07) rotate(8deg); filter: blur(0); }
    100% { opacity: 1; transform: scale(1) rotate(0deg); }
  }
  @keyframes meteorSlamIn {
    0% { opacity: 0; transform: translateY(-160px) scaleY(1.35) scaleX(0.75); }
    60% { opacity: 1; transform: translateY(10px) scaleY(0.72) scaleX(1.24); }
    82% { transform: translateY(-4px) scaleY(1.06) scaleX(0.96); }
    100% { opacity: 1; transform: translateY(0) scaleY(1) scaleX(1); }
  }
  @keyframes speedWhipIn {
    0% { opacity: 0; transform: translateX(-130%) skewX(-28deg); }
    68% { opacity: 1; transform: translateX(14px) skewX(12deg); }
    86% { transform: translateX(-4px) skewX(-4deg); }
    100% { opacity: 1; transform: translateX(0) skewX(0deg); }
  }
  @keyframes hologramGlitchIn {
    0% { opacity: 0; clip-path: inset(48% 50% 48% 50%); filter: hue-rotate(120deg) brightness(2); }
    35% { opacity: 1; clip-path: inset(44% 0% 44% 0%); transform: translateX(-8px); }
    65% { clip-path: inset(0% 0% 0% 0%); transform: translateX(6px) skewX(-6deg); filter: hue-rotate(-90deg); }
    85% { transform: translateX(-3px) skewX(3deg); }
    100% { opacity: 1; clip-path: inset(0% 0% 0% 0%); transform: translateX(0) skewX(0); filter: hue-rotate(0deg) brightness(1); }
  }

  .anim-popup-bounce { animation: popUpEntrance 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
  .anim-3d-flip { animation: flip3dIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
  .anim-vortex-spin { animation: vortexSpinIn 0.72s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
  .anim-meteor-slam { animation: meteorSlamIn 0.68s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
  .anim-speed-whip { animation: speedWhipIn 0.58s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  .anim-hologram-glitch { animation: hologramGlitchIn 0.62s ease-out forwards; }
  .anim-spring-island { animation: islandExpand 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
  .anim-elastic-bounce { animation: elasticBounce 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
  .anim-cyber-slide { animation: cyberSlide 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  .anim-neon-glitch { animation: neonGlitch 0.45s steps(2, end) forwards; }
  .anim-floating-glass { animation: floatingGlass 0.55s ease-out forwards; }
  .anim-idle-bob { animation: idleBob 3s ease-in-out infinite; }
  .liquid-bar-stripes {
    background-image: linear-gradient(
      45deg,
      rgba(255, 255, 255, 0.22) 25%,
      transparent 25%,
      transparent 50%,
      rgba(255, 255, 255, 0.22) 50%,
      rgba(255, 255, 255, 0.22) 75%,
      transparent 75%,
      transparent
    );
    background-size: 36px 36px;
    animation: liquidStripe 1.1s linear infinite;
  }
  .app-hibernating *, .app-hibernating *::before, .app-hibernating *::after {
    animation-play-state: paused !important;
    transition: none !important;
  }
  .eco-gpu-studio * {
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }
`;

const CHAT_EXCLUSIVE_THEMES = [
  { id: 'popup-card', name: 'Dynamic Pop-Up', subtitle: 'Floating Pop-Up 1 Per 1 (Anti-Timpa)', badge: 'Trending' },
  { id: 'dynamic-island', name: 'Dynamic Island', subtitle: 'iOS Black Capsule Pill Modern', badge: 'Populer' },
  { id: 'comic-manga', name: 'Manga Speech Pop', subtitle: 'Balon Komik Kontras Putih-Hitam', badge: 'Anime' },
  { id: 'cyber-terminal', name: 'Cyber Terminal', subtitle: 'HUD Sci-Fi Sudut Tajam Emerald', badge: 'Gaming' },
  { id: 'frosted-glass', name: 'Minimalist Frosted', subtitle: 'Apple Frosted Blur Transparan', badge: 'Glass' }
];

const GIFT_EXCLUSIVE_THEMES = [
  { id: 'sultan-crown', name: 'Sultan Luxury Crown', subtitle: 'Trofi Mahkota Emas & Kilau Donatur', badge: 'VIP' },
  { id: 'mecha-drop', name: 'Mecha Supply Drop', subtitle: 'Armor Hexagonal Sci-Fi Plasma Cyan', badge: 'Mecha' },
  { id: 'hologram-prism', name: 'Hologram Prism', subtitle: 'Kristal Pelangi Iridescent Mewah', badge: 'Prism' },
  { id: 'arcade-jackpot', name: '8-Bit Casino Jackpot', subtitle: 'Mesin Slot Pixel Retro Klasik', badge: 'Arcade' },
  { id: 'inferno-dragon', name: 'Inferno Blaze', subtitle: 'Aura Api Membara Khusus Big Gift', badge: 'Epic' }
];

const FOLLOW_SUB_EXCLUSIVE_THEMES = [
  { id: 'achievement-pill', name: 'Achievement Unlocked', subtitle: 'Banner Trofi Kapsul ala Konsol', badge: 'Console' },
  { id: 'vip-ticket', name: 'VIP Boarding Ticket', subtitle: 'Tiket Konser Neon Garis Sobekan', badge: 'Ticket' },
  { id: 'esports-slash', name: 'Esports Pro Slash', subtitle: 'Lower-Third Miring Turnamen Pro', badge: 'Esports' },
  { id: 'sakura-petal', name: 'Sakura Spirit', subtitle: 'Gradasi Bunga Sakura Lembut', badge: 'Soft' },
  { id: 'cosmic-starlight', name: 'Cosmic Starlight', subtitle: 'Galaksi Ungu & Bintang Berkilau', badge: 'Space' }
];

const LIKE_EXCLUSIVE_THEMES = [
  { id: 'heart-fountain', name: 'Romantic Hearts', subtitle: 'Air Mancur Hati Merah & Pink', badge: 'Love' },
  { id: 'neon-sparks', name: 'Cyber Neon Sparks', subtitle: 'Semburan Petir, Api & Roket', badge: 'Hype' },
  { id: 'gold-coins', name: 'Golden Coin Shower', subtitle: 'Hujan Koin Emas & Berlian Sultan', badge: 'Luxury' },
  { id: 'pixel-emojis', name: '8-Bit Arcade Pop', subtitle: 'Partikel Ikon Pixel Retro', badge: 'Retro' }
];

const HUD_COUNTER_EXCLUSIVE_THEMES = [
  { id: 'viewer-visits', name: 'Total View & Mampir', subtitle: 'Data Live + Total Pengunjung TikTok', badge: 'Analytics' },
  { id: 'broadcast-pro', name: 'Broadcast Scoreboard', subtitle: 'Papan Skor Turnamen Profesional', badge: 'Pro' },
  { id: 'liquid-aurora', name: 'Liquid Aurora', subtitle: 'Gelombang Cahaya Gradasi Mengalir', badge: 'Fluid' },
  { id: 'prestige-carbon', name: 'Carbon Gold Prestige', subtitle: 'Serat Karbon Gelap & Emas Juara', badge: 'Prestige' },
  { id: 'stealth-matte', name: 'Stealth Minimal', subtitle: 'Hitam Doff Tipis Hemat Ruang', badge: 'Stealth' }
];

function getThemesForWidget(widgetId) {
  if (widgetId === 'gift_alert') return GIFT_EXCLUSIVE_THEMES;
  if (widgetId === 'follow_alert') return FOLLOW_SUB_EXCLUSIVE_THEMES;
  if (widgetId === 'like_float') return LIKE_EXCLUSIVE_THEMES;
  if (['viewer_hud', 'goal_bar', 'gift_rank', 'donation_rank', 'like_rank'].includes(widgetId)) {
    return HUD_COUNTER_EXCLUSIVE_THEMES;
  }
  return CHAT_EXCLUSIVE_THEMES;
}

const ALL_THEMES_FLAT = [
  ...CLEAN_CHAT_PRESETS,
  ...CLEAN_GIFT_ALERT_PRESETS,
  ...CLEAN_FOLLOW_ALERT_PRESETS,
  { id: 'custom-alert', name: 'Full Customizer Alert', subtitle: 'Gaya Kustomisasi Penuh', badge: 'Custom' },
  ...CHAT_EXCLUSIVE_THEMES,
  ...GIFT_EXCLUSIVE_THEMES,
  ...FOLLOW_SUB_EXCLUSIVE_THEMES,
  ...LIKE_EXCLUSIVE_THEMES,
  ...HUD_COUNTER_EXCLUSIVE_THEMES
];

function findThemeObj(widgetId, themeId) {
  const list = getThemesForWidget(widgetId);
  return list.find((t) => t.id === themeId) || ALL_THEMES_FLAT.find((t) => t.id === themeId) || list[0];
}

const ANIMATION_PRESETS = [
  { id: 'popup-bounce', label: 'Pop-Up Spring' },
  { id: '3d-flip', label: '3D Card Flip' },
  { id: 'vortex-spin', label: 'Vortex Spin' },
  { id: 'meteor-slam', label: 'Meteor Drop' },
  { id: 'speed-whip', label: 'Speed Whip' },
  { id: 'hologram-glitch', label: 'Hologram Glitch' }
];

const PREVIEW_CHAT_POOL = [
  { user: 'Budi_Santoso', level: 'Lv.25', platform: 'TT', msg: 'Halo bang! Desain Dynamic Island-nya keren banget! 🔥', badgeColor: 'bg-indigo-600' },
  { user: 'Clarissa_22', level: 'Lv.18', platform: 'TT', msg: 'Semangat live-nya kak, udah aku tap-tap layar ❤️', badgeColor: 'bg-pink-600' },
  { user: 'Sultan_Reza', level: 'VIP', platform: 'YT', msg: 'Super Chat Rp 50.000 — Gas terus sampai Mythic!', badgeColor: 'bg-amber-500 text-black', isSuper: true },
  { user: 'Rian_Gamer', level: 'Lv.31', platform: 'TT', msg: 'Wih animasinya mulus banget 60 FPS! 🚀', badgeColor: 'bg-cyan-600' },
  { user: 'NadiaPutri', level: 'Lv.14', platform: 'YT', msg: 'Salam dari Bandung bang, sehat selalu 🙌', badgeColor: 'bg-rose-600' }
];

const PREVIEW_ALERT_POOL = [
  { user: 'Sultan_Reza', giftName: '1x Paus Menyelam', coins: 2150, combo: 1, quote: 'Terima kasih hiburannya bang, mantap!' },
  { user: 'Clarissa_22', giftName: '15x Mawar Merah', coins: 15, combo: 15, quote: 'Semangat terus live streaming-nya!' },
  { user: 'DimasPratama', giftName: '1x Mahkota Emas', coins: 500, combo: 3, quote: 'GGWP permainan tadi gokil banget!' }
];

// 11 Widget Modular (Termasuk 3 Leaderboard Mandiri: Gift Coins, Donasi Rp, & Tap-Tap Likes)
const DEFAULT_WIDGETS = [
  {
    id: 'chat_box',
    name: 'Chat Box Overlay',
    cat: 'chat',
    status: true,
    baseUrl: `${OBS_BASE_URL}/overlay/chat`,
    selectedTheme: 'popup-card',
    scale: 100,
    animation: 'popup-bounce',
    recommendedRes: '500 x 650 px',
    desc: 'Gelembung obrolan penonton transparan atau gaya polos stream besar'
  },
  {
    id: 'dock_chat',
    name: 'OBS Dock Chat Interaktif',
    cat: 'chat',
    status: true,
    baseUrl: `${OBS_BASE_URL}/dock`,
    selectedTheme: 'cyber-terminal',
    scale: 100,
    animation: 'speed-whip',
    recommendedRes: '380 x 800 px (Custom Dock)',
    desc: 'Panel kontrol chat & moderasi untuk dipasang di jendela OBS'
  },
  {
    id: 'spotlight_pin',
    name: 'Spotlight Pin Komentar',
    cat: 'chat',
    status: true,
    baseUrl: `${OBS_BASE_URL}/overlay/pin`,
    selectedTheme: 'dynamic-island',
    scale: 105,
    animation: '3d-flip',
    recommendedRes: '800 x 250 px',
    desc: 'Menampilkan 1 komentar pilihan streamer secara menonjol'
  },
  {
    id: 'gift_alert',
    name: 'Gift Notification Alert',
    cat: 'alerts',
    status: true,
    baseUrl: `${OBS_BASE_URL}/overlay/gifts`,
    selectedTheme: 'sultan-crown',
    scale: 100,
    animation: 'meteor-slam',
    recommendedRes: '1920 x 1080 px',
    desc: 'Trofi showcase spesial & suara berurutan saat menerima gift/saweran'
  },
  {
    id: 'follow_alert',
    name: 'Follow & Subscribe Alert',
    cat: 'alerts',
    status: true,
    baseUrl: `${OBS_BASE_URL}/overlay/follow`,
    selectedTheme: 'achievement-pill',
    scale: 100,
    animation: 'speed-whip',
    recommendedRes: '1280 x 400 px',
    desc: 'Banner khusus Follower TikTok/Twitch & Subscriber YouTube/Twitch'
  },
  {
    id: 'like_float',
    name: 'Floating Likes & Tap-Tap',
    cat: 'alerts',
    status: true,
    baseUrl: `${OBS_BASE_URL}/overlay/likes`,
    selectedTheme: 'heart-fountain',
    scale: 100,
    animation: 'popup-bounce',
    recommendedRes: '400 x 800 px',
    desc: 'Air mancur partikel melayang saat penonton tap-tap layar'
  },
  {
    id: 'goal_bar',
    name: 'Target Goals Bar',
    cat: 'counters',
    status: true,
    baseUrl: `${OBS_BASE_URL}/overlay/goals`,
    selectedTheme: 'liquid-aurora',
    scale: 100,
    animation: 'hologram-glitch',
    recommendedRes: '700 x 220 px',
    desc: 'Progress bar target Koin Gift, Donasi Saweran (Rp), & Likes realtime'
  },
  {
    id: 'viewer_hud',
    name: 'Multi Viewer Counter',
    cat: 'counters',
    status: true,
    baseUrl: `${OBS_BASE_URL}/overlay/viewers`,
    selectedTheme: 'viewer-visits',
    scale: 100,
    animation: '3d-flip',
    recommendedRes: '520 x 120 px',
    desc: 'Penghitung penonton aktif TikTok, YouTube, Twitch & Total Mampir'
  },
  {
    id: 'gift_rank',
    name: 'Top Sultan Gift (Coins)',
    cat: 'counters',
    status: false,
    baseUrl: `${OBS_BASE_URL}/overlay/leaderboard`,
    selectedTheme: 'prestige-carbon',
    scale: 100,
    animation: 'vortex-spin',
    topLimit: 5,
    recommendedRes: '420 x 520 px',
    desc: 'Klasemen khusus penyumbang Gift Koin terbanyak (Top 3 / 5 / 10)'
  },
  {
    id: 'donation_rank',
    name: 'Top Donatur Saweran (Rp)',
    cat: 'counters',
    status: false,
    baseUrl: `${OBS_BASE_URL}/overlay/donations-rank`,
    selectedTheme: 'liquid-aurora',
    scale: 100,
    animation: 'popup-bounce',
    topLimit: 5,
    recommendedRes: '420 x 520 px',
    desc: 'Klasemen khusus Saweria, Sociabuzz, Trakteer, dll dalam Rupiah (Top 3 / 5 / 10)'
  },
  {
    id: 'like_rank',
    name: 'Top Tap-Tap Likes',
    cat: 'counters',
    status: false,
    baseUrl: `${OBS_BASE_URL}/overlay/likes-rank`,
    selectedTheme: 'broadcast-pro',
    scale: 100,
    animation: 'speed-whip',
    topLimit: 5,
    recommendedRes: '420 x 520 px',
    desc: 'Klasemen khusus penonton paling rajin tap-tap layar (Top 3 / 5 / 10)'
  }
];

const VOICE_PROFILES = {
  'Gadis (Wanita Lembut)': { pitch: 1.15, rate: 1.03, gender: 'female' },
  'Bima (Pria Berwibawa)': { pitch: 0.78, rate: 0.96, gender: 'male' },
  'Robot Cyber AI': { pitch: 0.58, rate: 1.08, gender: 'neutral' },
  'Anime Kawaii Voice': { pitch: 1.55, rate: 1.12, gender: 'female' }
};

const DEFAULT_SOUND_ALERTS = {
  audioOutputDeviceId: 'default',
  strictQueue: true,
  events: {
    join: { enabled: true, preset: 'soft_pop', customUrl: '', volume: 60, cooldownSec: 4, target: 'streamer_only' },
    share: { enabled: true, preset: 'emerald_bell', customUrl: '', volume: 75, cooldownSec: 3, target: 'streamer_only' },
    chat: { enabled: false, preset: 'cyber_blip', customUrl: '', volume: 50, cooldownSec: 2, target: 'streamer_only' },
    follow: { enabled: true, preset: 'level_up', customUrl: '', volume: 85, cooldownSec: 2, target: 'both' },
    gift: { enabled: true, preset: 'royal_fanfare', customUrl: '', volume: 90, cooldownSec: 0, target: 'both' }
  }
};

function formatTime(ts) {
  const d = ts ? new Date(ts) : new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function normalizeEventToMessage(ev) {
  const rawType = ev.type || 'chat';
  const isGiftLike = rawType === 'gift' || rawType === 'superchat' || rawType === 'donation';
  let text = ev.content?.text || '';
  let giftName = '';
  let repeatCount = 1;
  let coins = 0;
  let formattedAmount = '';
  let provider = ev.provider || ev.platform || 'tiktok';

  if (rawType === 'gift' && ev.content?.gift) {
    const g = ev.content.gift;
    giftName = g.name || 'Gift';
    repeatCount = g.count || 1;
    coins = (g.diamonds || 0) * repeatCount;
    if (!text) text = `Mengirim ${repeatCount}x ${giftName} (${coins.toLocaleString('id-ID')} Coins)`;
  } else if (rawType === 'donation' || rawType === 'superchat') {
    const d = ev.content?.donation || {};
    const sc = ev.content?.superchat || {};
    provider = d.provider || provider;
    giftName = d.providerLabel || sc.providerLabel || sc.provider || '';
    formattedAmount = d.formattedAmount || sc.amount || '';
    coins = d.coins || 0;
  }

  const user = ev.user?.nickname || ev.user?.username || 'Penonton';

  return {
    id: ev.id || `${Date.now()}_${Math.random()}`,
    platform: ev.platform || 'tiktok',
    provider,
    type: isGiftLike ? 'gift' : 'chat',
    eventType: rawType,
    user,
    nickname: user,
    text,
    giftName,
    repeatCount,
    coins,
    formattedAmount,
    time: formatTime(ev.timestamp),
    rawEvent: ev
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState('widgets');
  const [appVersion, setAppVersion] = useState('1.1.4');
  const [serverOnline, setServerOnline] = useState(false);
  const [pingMs, setPingMs] = useState(0);
  const [engineActive, setEngineActive] = useState(true);

  const [tiktokConnected, setTiktokConnected] = useState(false);
  const [youtubeConnected, setYoutubeConnected] = useState(false);
  const [twitchConnected, setTwitchConnected] = useState(false);
  const [saweriaConnected, setSaweriaConnected] = useState(false);
  const [totalDonationsIdr, setTotalDonationsIdr] = useState(0);

  const [tkConnecting, setTkConnecting] = useState(false);
  const [ytConnecting, setYtConnecting] = useState(false);
  const [twConnecting, setTwConnecting] = useState(false);
  const [uploadingRuleMedia, setUploadingRuleMedia] = useState(false);

  const [tiktokUser, setTiktokUser] = useState('');
  const [ytUrl, setYtUrl] = useState('');
  const [twitchChannel, setTwitchChannel] = useState('');
  const [eulerApiKey, setEulerApiKey] = useState(
    () => (typeof window !== 'undefined' ? localStorage.getItem('vexora_euler_api_key') || '' : '')
  );

  const [tiktokViewers, setTiktokViewers] = useState(0);
  const [tiktokTotalVisits, setTiktokTotalVisits] = useState(0);
  const [youtubeViewers, setYoutubeViewers] = useState(0);
  const [twitchViewers, setTwitchViewers] = useState(0);
  const [totalLikes, setTotalLikes] = useState(0);

  const [chatFilter, setChatFilter] = useState('all');
  const [chatInput, setChatInput] = useState('');
  const [pinnedMsg, setPinnedMsg] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [activeAlertToast, setActiveAlertToast] = useState(null);

  const [selectedVoice, setSelectedVoice] = useState(
    () => localStorage.getItem('vexora_tts_voice') || 'Gadis (Wanita Lembut)'
  );
  const [isTTSActive, setIsTTSActive] = useState(
    () => localStorage.getItem('vexora_tts_enabled') !== 'false'
  );
  const ttsActiveRef = useRef(isTTSActive);
  const ttsVoiceRef = useRef(selectedVoice);
  useEffect(() => {
    ttsActiveRef.current = isTTSActive;
    localStorage.setItem('vexora_tts_enabled', String(isTTSActive));
  }, [isTTSActive]);
  useEffect(() => {
    ttsVoiceRef.current = selectedVoice;
    localStorage.setItem('vexora_tts_voice', selectedVoice);
  }, [selectedVoice]);

  // 3 Independent Goals + 3 Independent Leaderboards + Top Limit (3 / 5 / 10)
  const [coinGoal, setCoinGoal] = useState(1000);
  const [coinCurrent, setCoinCurrent] = useState(0);
  const [donationGoal, setDonationGoal] = useState(500000);
  const [donationCurrent, setDonationCurrent] = useState(0);
  const [likeGoal, setLikeGoal] = useState(5000);
  const [likeCurrent, setLikeCurrent] = useState(0);
  const [leaderboard, setLeaderboard] = useState({ topGifters: [], topDonors: [], topLikers: [] });
  const [studioLbLimit, setStudioLbLimit] = useState(5);

  const [chatMessages, setChatMessages] = useState([]);
  const seenIdsRef = useRef(new BoundedIdSet(500));
  const pendingChatBatchRef = useRef([]);
  const simCounterRef = useRef(0);

  const [ecoMode, setEcoMode] = useState(false);
  const [floatingRuntime, setFloatingRuntime] = useState({
    open: false,
    locked: false,
    preset: 'top-right'
  });
  const [isWindowHidden, setIsWindowHidden] = useState(false);

  const soundAlertsRef = useRef(DEFAULT_SOUND_ALERTS);
  const obsOverlayCountRef = useRef(0);
  const [giftRules, setGiftRules] = useState([]);
  const [showAddRuleForm, setShowAddRuleForm] = useState(false);
  const [newRule, setNewRule] = useState({
    name: '',
    giftTrigger: 'Rose',
    minCoins: 1,
    soundEffect: 'royal_fanfare',
    showMedia: true,
    mediaUrl: 'https://media.giphy.com/media/26AHONQ79FdWZhAI0/giphy.gif',
    alertText: '{user} mengirim {count}x {gift}!'
  });

  const [commands, setCommands] = useState([]);
  const [showAddCmdForm, setShowAddCmdForm] = useState(false);
  const [newCmd, setNewCmd] = useState({ trigger: '', cooldownSec: 5, response: '' });
  const [bannedWordsText, setBannedWordsText] = useState('kasar, anjing, babi, tolol, spamlink');
  const [fullConfig, setFullConfig] = useState(null);
  const fullConfigRef = useRef(null);
  fullConfigRef.current = fullConfig;
  const [widgets, setWidgets] = useState(DEFAULT_WIDGETS);

  // Split-View Modal State
  const [customizingWidgetId, setCustomizingWidgetId] = useState(null);
  const [modalTheme, setModalTheme] = useState('dynamic-island');
  const [modalScale, setModalScale] = useState(100);
  const [modalAnimation, setModalAnimation] = useState('popup-bounce');
  const [modalTopLimit, setModalTopLimit] = useState(5);
  const modalTopLimitRef = useRef(5);
  modalTopLimitRef.current = modalTopLimit;

  const [previewBg, setPreviewBg] = useState('grid');
  const [previewTriggerKey, setPreviewTriggerKey] = useState(0);
  const [autoLoopPreview, setAutoLoopPreview] = useState(true);
  const [previewStep, setPreviewStep] = useState(0);
  const previewStepRef = useRef(0);
  previewStepRef.current = previewStep;
  const [modalCopied, setModalCopied] = useState(false);

  const [chatCustom, setChatCustom] = useState(() => ({ ...DEFAULT_CHAT_CUSTOM, enabled: false }));
  const chatCustomRef = useRef(chatCustom);
  chatCustomRef.current = chatCustom;

  const [giftAlertCustom, setGiftAlertCustom] = useState(() => ({ ...DEFAULT_GIFT_ALERT_CUSTOM, enabled: false }));
  const giftAlertCustomRef = useRef(giftAlertCustom);
  giftAlertCustomRef.current = giftAlertCustom;

  const [followAlertCustom, setFollowAlertCustom] = useState(() => ({ ...DEFAULT_FOLLOW_ALERT_CUSTOM, enabled: false }));
  const followAlertCustomRef = useRef(followAlertCustom);
  followAlertCustomRef.current = followAlertCustom;

  const activeCustomWidget = widgets.find((w) => w.id === customizingWidgetId);

  const toastTimerRef = useRef(null);
  const triggerSimulatedAlert = useCallback((title, subtitle) => {
    setActiveAlertToast({ title, subtitle });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setActiveAlertToast(null), 3200);
  }, []);

  const speakText = (textToSpeak, force = false) => {
    if ((!force && !ttsActiveRef.current) || typeof window === 'undefined' || !window.speechSynthesis) return;
    if (!textToSpeak) return;
    try {
      const voices = window.speechSynthesis.getVoices() || [];
      const profile = VOICE_PROFILES[ttsVoiceRef.current] || VOICE_PROFILES['Gadis (Wanita Lembut)'];
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.pitch = profile.pitch;
      utterance.rate = profile.rate;

      const idVoices = voices.filter((v) => v.lang.startsWith('id') || v.lang.includes('ID'));
      let chosenVoice = null;
      if (idVoices.length > 0) {
        if (profile.gender === 'female') {
          chosenVoice = idVoices.find((v) => /gadis|female|wanita|siti/i.test(v.name)) || idVoices[0];
        } else if (profile.gender === 'male') {
          chosenVoice = idVoices.find((v) => /ardi|male|pria|bima|budi/i.test(v.name)) || idVoices[idVoices.length - 1];
        } else {
          chosenVoice = idVoices[0];
        }
      } else if (voices.length > 0) {
        chosenVoice = voices.find((v) => v.lang.startsWith('en')) || voices[0];
      }
      if (chosenVoice) {
        utterance.voice = chosenVoice;
        utterance.lang = chosenVoice.lang;
      } else {
        utterance.lang = 'id-ID';
      }
      if (force) window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch (_) {}
  };

  const applyConfigFromServer = useCallback((cfg) => {
    if (!cfg) return;
    setFullConfig(cfg);
    if (typeof cfg.engineActive === 'boolean') setEngineActive(cfg.engineActive);
    if (typeof cfg.ecoMode === 'boolean') setEcoMode(cfg.ecoMode);

    if (cfg.soundAlerts) {
      soundAlertsRef.current = cfg.soundAlerts;
    }

    if (cfg.chatOverlayCustom) {
      setChatCustom((prev) => ({ ...DEFAULT_CHAT_CUSTOM, ...prev, ...cfg.chatOverlayCustom }));
    }

    if (cfg.giftAlertCustom) {
      setGiftAlertCustom((prev) => ({ ...DEFAULT_GIFT_ALERT_CUSTOM, ...prev, ...cfg.giftAlertCustom }));
    }

    if (cfg.followAlertCustom) {
      setFollowAlertCustom((prev) => ({ ...DEFAULT_FOLLOW_ALERT_CUSTOM, ...prev, ...cfg.followAlertCustom }));
    }

    if (Array.isArray(cfg.giftRules)) {
      setGiftRules(
        cfg.giftRules.map((r) => ({
          id: r.id,
          name: r.name,
          trigger: `${r.giftTrigger || '*'} (Min. ${r.minCoins || 0})`,
          file: r.showMedia === false ? 'Hanya Teks (Tanpa GIF)' : (r.mediaUrl ? r.mediaUrl.split('/').pop() || 'reaction.gif' : 'no_media'),
          showMedia: r.showMedia !== false,
          sfx: r.soundEffect || 'chime',
          tts: r.alertText || '',
          raw: r
        }))
      );
    }

    if (Array.isArray(cfg.commands)) {
      setCommands(
        cfg.commands.map((c) => ({
          id: c.id,
          cmd: c.trigger,
          cooldown: `${c.cooldownSec || 5}s`,
          reply: c.response,
          raw: c
        }))
      );
    }

    if (cfg.moderation && Array.isArray(cfg.moderation.bannedWords)) {
      setBannedWordsText(cfg.moderation.bannedWords.join(', '));
    }

    if (cfg.goals) {
      if (cfg.goals.giftGoal) {
        setCoinGoal(Number(cfg.goals.giftGoal.target) || 1000);
        setCoinCurrent(Number(cfg.goals.giftGoal.current) || 0);
      }
      if (cfg.goals.donationGoal) {
        setDonationGoal(Number(cfg.goals.donationGoal.target) || 500000);
        setDonationCurrent(Number(cfg.goals.donationGoal.current) || 0);
      }
      if (cfg.goals.likeGoal) {
        setLikeGoal(Number(cfg.goals.likeGoal.target) || 5000);
        setLikeCurrent(Number(cfg.goals.likeGoal.current) || 0);
      }
    }

    if (cfg.apiKeys?.eulerStream) {
      setEulerApiKey((prev) => {
        if (!prev) localStorage.setItem('vexora_euler_api_key', cfg.apiKeys.eulerStream);
        return prev || cfg.apiKeys.eulerStream;
      });
    }

    if (cfg.widgetConfigs) {
      setWidgets((prev) =>
        prev.map((w) => {
          const saved = cfg.widgetConfigs[w.id];
          return saved ? { ...w, ...saved } : w;
        })
      );
    }
  }, []);

  const applyStatsFromServer = useCallback((stats) => {
    if (!stats) return;
    setTiktokConnected(Boolean(stats.tiktokConnected));
    setYoutubeConnected(Boolean(stats.youtubeConnected));
    setTwitchConnected(Boolean(stats.twitchConnected));
    setSaweriaConnected(Boolean(stats.saweriaConnected));
    setTotalDonationsIdr(Number(stats.totalDonationsIdr) || 0);
    if (stats.tiktokUsername) setTiktokUser((prev) => prev || stats.tiktokUsername);
    if (stats.youtubeTarget) setYtUrl((prev) => prev || stats.youtubeTarget);
    if (stats.twitchChannel) setTwitchChannel((prev) => prev || stats.twitchChannel);
    setTiktokViewers(Number(stats.tiktokViewers) || 0);
    setTiktokTotalVisits(Number(stats.tiktokTotalVisits) || 0);
    setYoutubeViewers(Number(stats.youtubeViewers) || 0);
    setTwitchViewers(Number(stats.twitchViewers) || 0);
    setTotalLikes(Number(stats.totalLikes) || 0);
  }, []);

  const applyPinFromServer = useCallback((pinnedData) => {
    if (!pinnedData || !pinnedData.event) {
      setPinnedMsg(null);
      return;
    }
    const ev = pinnedData.event;
    setPinnedMsg({
      user: ev.user?.nickname || ev.user?.username || 'Penonton',
      text: ev.content?.text || '',
      platform: ev.platform || 'tiktok',
      rawEvent: ev
    });
  }, []);

  useEffect(() => {
    const onVis = () => setIsWindowHidden(Boolean(document.hidden));
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  useEffect(() => {
    let mounted = true;

    const hydrateStatus = async () => {
      try {
        const t0 = performance.now();
        const res = await fetch(`${BACKEND_URL}/api/status`);
        const data = await res.json();
        const latency = Math.max(1, Math.round(performance.now() - t0));
        if (!mounted) return;
        setServerOnline(true);
        setPingMs(latency);
        if (data.version) {
          setAppVersion(data.version);
          document.title = `Vexora Stream v${data.version} — Unified Live & Donation Suite`;
        }
        if (data.stats) applyStatsFromServer(data.stats);
        if (data.pinned) applyPinFromServer(data.pinned);
        if (data.config) applyConfigFromServer(data.config);
        if (data.floatingHudRuntime) {
          setFloatingRuntime((prev) => ({ ...prev, ...data.floatingHudRuntime }));
        }
        if (typeof data.overlayClientsCount === 'number') {
          obsOverlayCountRef.current = data.overlayClientsCount;
        }
        if (data.leaderboard) setLeaderboard(data.leaderboard);
        if (Array.isArray(data.history)) {
          const mapped = data.history
            .filter((ev) => ['chat', 'gift', 'superchat', 'donation', 'follow', 'subscribe', 'membership', 'member', 'share', 'host'].includes(ev.type))
            .map((ev) => {
              seenIdsRef.current.add(ev.id);
              return normalizeEventToMessage(ev);
            });
          setChatMessages(mapped.slice(-150));
        }
      } catch (_) {
        if (mounted) setServerOnline(false);
      }
    };

    hydrateStatus();

    const socket = io(BACKEND_URL || window.location.origin, {
      reconnection: true,
      transports: ['websocket', 'polling']
    });

    const chatFlushTimer = setInterval(() => {
      if (!mounted || pendingChatBatchRef.current.length === 0) return;
      const batch = pendingChatBatchRef.current.splice(0, pendingChatBatchRef.current.length);
      setChatMessages((prev) => [...prev, ...batch].slice(-150));
    }, 100);

    const pingInterval = setInterval(() => {
      if (!mounted || (typeof document !== 'undefined' && document.hidden)) return;
      if (socket.connected) {
        const t0 = performance.now();
        socket.volatile.emit('ping_check', Date.now(), () => {
          if (mounted) {
            setServerOnline(true);
            setPingMs(Math.max(1, Math.round(performance.now() - t0)));
          }
        });
      }
    }, 8000);

    socket.on('connect', () => { if (mounted) setServerOnline(true); });
    socket.on('disconnect', () => { if (mounted) setServerOnline(false); });
    socket.on('stats_update', (s) => { if (mounted) applyStatsFromServer(s); });

    socket.on('history_batch', (history) => {
      if (!mounted || !Array.isArray(history)) return;
      const mapped = history
        .filter((ev) => ['chat', 'gift', 'superchat', 'donation', 'follow', 'subscribe', 'membership', 'member', 'share', 'host'].includes(ev.type))
        .map((ev) => {
          seenIdsRef.current.add(ev.id);
          return normalizeEventToMessage(ev);
        });
      setChatMessages(mapped.slice(-150));
    });

    socket.on('stream_event', (ev) => {
      if (!mounted || !ev || !ev.id) return;
      if (!seenIdsRef.current.add(ev.id)) return;

      if (ev.type === 'like') {
        setTotalLikes((prev) => prev + (Number(ev.content?.likeCount) || 1));
        return;
      }

      const sa = soundAlertsRef.current || DEFAULT_SOUND_ALERTS;
      const cfgNow = fullConfigRef.current;
      const rawPlat = String(ev.platform || '').toLowerCase();
      const normPlat = ['saweria', 'sociabuzz', 'trakteer', 'bagibagi', 'tako', 'karyakarsa', 'donation'].includes(rawPlat)
        ? 'donation'
        : rawPlat;

      if (['tiktok', 'youtube', 'twitch'].includes(normPlat) && cfgNow?.activePlatforms?.[normPlat] === false) {
        return;
      }

      if (ev.type === 'follow' || ev.type === 'subscribe' || ev.type === 'membership') {
        const fs = cfgNow?.followSubSources;
        const src =
          ev.subSource ||
          (ev.type === 'follow'
            ? (normPlat === 'tiktok' ? 'tiktok_follow' : null)
            : normPlat === 'youtube'
              ? 'youtube_membership'
              : normPlat === 'twitch'
                ? 'twitch_sub'
                : 'tiktok_sub');
        if (src === 'tiktok_follow' && fs?.tiktokFollow === false) return;
        if (src === 'tiktok_sub' && fs?.tiktokSub === false) return;
        if (src === 'youtube_membership' && fs?.youtubeMembership === false) return;
        if (src === 'twitch_sub' && fs?.twitchSub === false) return;
      }

      const slotMap = {
        member: 'join',
        share: 'share',
        chat: 'chat',
        follow: 'follow',
        subscribe: 'subscribe',
        membership: 'subscribe',
        gift: 'gift',
        superchat: 'gift',
        donation: 'gift'
      };
      const slotKey = slotMap[ev.type];
      const slotCfg = slotKey ? (sa.events?.[slotKey] || sa.events?.follow) : null;
      if (slotKey && slotCfg && (!normPlat || normPlat === 'host' || slotCfg.platforms?.[normPlat] !== false)) {
        playStudioSoundQueued({
          slotKey,
          slotConfig: slotCfg,
          sinkId: sa.audioOutputDeviceId || 'default',
          strictQueue: sa.strictQueue !== false,
          backendUrl: BACKEND_URL,
          obsOverlayActive: obsOverlayCountRef.current > 0
        });
      }

      if (ev.type === 'share') {
        const who = ev.user?.nickname || ev.user?.username || 'Penonton';
        triggerSimulatedAlert(
          '🔄 Penonton Bantu Share!',
          `${who} baru saja membagikan Live — yuk sapa & ucapkan terima kasih!`
        );
      }

      if (['chat', 'gift', 'superchat', 'donation', 'follow', 'subscribe', 'membership', 'member', 'share', 'host'].includes(ev.type)) {
        const msgObj = normalizeEventToMessage(ev);
        pendingChatBatchRef.current.push(msgObj);

        const ttsPlatAllowed = !normPlat || normPlat === 'host' || cfgNow?.ttsSettings?.platforms?.[normPlat] !== false;
        if (ttsActiveRef.current && ttsPlatAllowed && ['chat', 'gift', 'superchat', 'donation'].includes(ev.type)) {
          if (ev.type === 'donation') {
            const d = ev.content?.donation || {};
            speakText(`${msgObj.user} sawer ${d.formattedAmount || msgObj.formattedAmount} lewat ${d.providerLabel || msgObj.provider}: ${msgObj.text}`);
          } else {
            const platLabel = ev.platform === 'tiktok' ? 'TikTok' : ev.platform === 'youtube' ? 'YouTube' : ev.platform === 'twitch' ? 'Twitch' : 'Live';
            speakText(`${msgObj.user} dari ${platLabel}: ${msgObj.text}`);
          }
        }
      }
    });

    socket.on('pin_update', (p) => { if (mounted) applyPinFromServer(p); });
    socket.on('config_update', (c) => { if (mounted) applyConfigFromServer(c); });
    socket.on('overlay_clients_status', (info) => {
      if (info && typeof info.count === 'number') {
        obsOverlayCountRef.current = info.count;
      }
    });
    socket.on('floating_hud_state', (payload) => {
      if (!mounted || !payload) return;
      if (payload.runtime) {
        setFloatingRuntime((prev) => ({ ...prev, ...payload.runtime }));
      }
    });
    socket.on('goals_update', (goals) => {
      if (!mounted || !goals) return;
      if (goals.giftGoal) {
        setCoinGoal(Number(goals.giftGoal.target) || 1000);
        setCoinCurrent(Number(goals.giftGoal.current) || 0);
      }
      if (goals.donationGoal) {
        setDonationGoal(Number(goals.donationGoal.target) || 500000);
        setDonationCurrent(Number(goals.donationGoal.current) || 0);
      }
      if (goals.likeGoal) {
        setLikeGoal(Number(goals.likeGoal.target) || 5000);
        setLikeCurrent(Number(goals.likeGoal.current) || 0);
      }
    });
    socket.on('leaderboard_update', (lb) => { if (mounted && lb) setLeaderboard(lb); });
    socket.on('rule_triggered', (data) => {
      if (mounted && data?.rule) {
        triggerSimulatedAlert(
          `Rule Terpicu: ${data.rule.name}`,
          `${data.event?.user?.nickname || 'Supporter'} memicu reaksi OBS!`
        );
      }
    });

    return () => {
      mounted = false;
      clearInterval(chatFlushTimer);
      clearInterval(pingInterval);
      socket.disconnect();
    };
  }, [applyConfigFromServer, applyPinFromServer, applyStatsFromServer, triggerSimulatedAlert]);

  useEffect(() => {
    if (!customizingWidgetId || !autoLoopPreview || isWindowHidden) return;
    const timer = setInterval(() => {
      setPreviewStep((prev) => prev + 1);
      setPreviewTriggerKey((prev) => prev + 1);
    }, 3000);
    return () => clearInterval(timer);
  }, [customizingWidgetId, autoLoopPreview, isWindowHidden]);

  const handleSavePartialConfig = useCallback(async (patch) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch)
      });
      const data = await res.json();
      if (data.ok && data.config) applyConfigFromServer(data.config);
    } catch (_) {}
  }, [applyConfigFromServer]);

  const handleFloatingHudAction = useCallback(async (action, extra = {}) => {
    const hasTauri =
      typeof window !== 'undefined' &&
      window.__TAURI_INTERNALS__ &&
      typeof window.__TAURI_INTERNALS__.invoke === 'function';

    if (hasTauri && action) {
      try {
        await window.__TAURI_INTERNALS__.invoke('floating_hud_control', {
          action,
          preset: extra.preset || null,
          locked: typeof extra.locked === 'boolean' ? extra.locked : null
        });
      } catch (_) {}
    }

    try {
      const res = await fetch(`${BACKEND_URL}/api/floating-hud/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          ...extra,
          source: hasTauri ? 'native_sync' : 'studio_ui'
        })
      });
      const data = await res.json();
      if (data.ok && data.runtime) {
        setFloatingRuntime((prev) => ({ ...prev, ...data.runtime }));
      }
      if (action === 'open' || (action === 'toggle' && data.runtime?.open)) {
        triggerSimulatedAlert(
          '💬 Chat Melayang 1-Monitor Aktif!',
          'Geser ke sudut game Anda lalu klik 🔒 Kunci agar tembus klik mouse saat bermain.'
        );
      } else if (action === 'lock' || (action === 'toggle_lock' && data.runtime?.locked)) {
        triggerSimulatedAlert(
          '🔒 Mode Main Game (Tembus Klik: ON)',
          'Klik mouse kini tembus ke game! Arahkan kursor ke gembok kanan atas kotak chat untuk membuka kunci.'
        );
      }
    } catch (_) {
      triggerSimulatedAlert('Gagal Kontrol Chat Melayang', 'Pastikan server lokal port 3333 berjalan.');
    }
  }, [triggerSimulatedAlert]);

  const syncWidgetsToBackend = useCallback(async (updatedWidgets, extraPatch = {}) => {
    const widgetConfigs = {};
    updatedWidgets.forEach((w) => {
      widgetConfigs[w.id] = {
        status: w.status,
        selectedTheme: w.selectedTheme,
        scale: w.scale,
        animation: w.animation,
        ...(w.topLimit ? { topLimit: w.topLimit } : {}),
        ...(w.platforms ? { platforms: w.platforms } : {})
      };
    });
    await handleSavePartialConfig({ widgetConfigs, ...extraPatch });
  }, [handleSavePartialConfig]);

  const handleWidgetPlatformChange = useCallback((id, nextPlats) => {
    setWidgets((prev) => {
      const next = prev.map((w) => (w.id === id ? { ...w, platforms: nextPlats } : w));
      syncWidgetsToBackend(next);
      return next;
    });
  }, [syncWidgetsToBackend]);

  const openCustomizeModal = useCallback((widget) => {
    setCustomizingWidgetId(widget.id);
    setModalTheme(widget.selectedTheme || 'dynamic-island');
    setModalScale(widget.scale || 100);
    setModalAnimation(widget.animation || 'popup-bounce');
    setModalTopLimit([3, 5, 10].includes(Number(widget.topLimit)) ? Number(widget.topLimit) : 5);
    if (widget.id === 'chat_box' && fullConfig?.chatOverlayCustom) {
      setChatCustom({ ...DEFAULT_CHAT_CUSTOM, ...fullConfig.chatOverlayCustom });
    }
    if (widget.id === 'gift_alert' && fullConfig?.giftAlertCustom) {
      setGiftAlertCustom({ ...DEFAULT_GIFT_ALERT_CUSTOM, ...fullConfig.giftAlertCustom });
    }
    if (widget.id === 'follow_alert' && fullConfig?.followAlertCustom) {
      setFollowAlertCustom({ ...DEFAULT_FOLLOW_ALERT_CUSTOM, ...fullConfig.followAlertCustom });
    }
    setModalCopied(false);
    setAutoLoopPreview(true);
    setPreviewStep(0);
    setPreviewTriggerKey((prev) => prev + 1);
  }, [fullConfig]);

  const handleManualPreviewTrigger = () => {
    setPreviewStep((prev) => prev + 1);
    setPreviewTriggerKey((prev) => prev + 1);
  };

  const handleTestOverlayInObs = useCallback(async (widget, customTheme, customAnim, customScale) => {
    if (!widget) return;
    const themeToUse = customTheme || widget.selectedTheme;
    const animToUse = customAnim || widget.animation;
    const scaleToUse = customScale || widget.scale;
    const sampleChat = PREVIEW_CHAT_POOL[(previewStepRef.current + 1) % PREVIEW_CHAT_POOL.length];

    try {
      if (widget.id === 'spotlight_pin') {
        await fetch(`${BACKEND_URL}/api/pin`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event: {
              id: `test_pin_${Date.now()}`,
              platform: sampleChat.platform === 'YT' ? 'youtube' : 'tiktok',
              type: 'chat',
              user: { nickname: sampleChat.user, username: sampleChat.user },
              content: { text: sampleChat.msg }
            },
            durationSeconds: 15
          })
        });
      } else {
        let type = 'chat';
        let simPlatform = 'tiktok';
        const customPayload = {
          targetWidget: widget.id,
          theme: themeToUse,
          anim: animToUse,
          scale: scaleToUse,
          nickname: sampleChat.user,
          text: sampleChat.msg
        };

        if (widget.id === 'chat_box' && chatCustomRef.current?.enabled) {
          customPayload.chatCustom = chatCustomRef.current;
        }
        if (widget.id === 'gift_alert' && giftAlertCustomRef.current) {
          customPayload.giftAlertCustom = giftAlertCustomRef.current;
        }
        if (widget.id === 'follow_alert' && followAlertCustomRef.current) {
          customPayload.followAlertCustom = followAlertCustomRef.current;
        }
        if (['gift_rank', 'donation_rank', 'like_rank'].includes(widget.id)) {
          customPayload.topLimit = modalTopLimitRef.current || widget.topLimit || 5;
        }

        if (widget.id === 'gift_alert' || widget.id === 'goal_bar' || widget.id === 'gift_rank') {
          type = 'gift';
          customPayload.isBig = widget.id === 'gift_alert';
        } else if (widget.id === 'donation_rank') {
          simPlatform = 'saweria';
          type = 'donation';
        } else if (widget.id === 'follow_alert') {
          const subCycle = simCounterRef.current % 3;
          simCounterRef.current += 1;
          if (subCycle === 1) { simPlatform = 'youtube'; type = 'subscribe'; }
          else if (subCycle === 2) { simPlatform = 'twitch'; type = 'subscribe'; }
          else { simPlatform = 'tiktok'; type = 'follow'; }
        } else if (widget.id === 'like_float' || widget.id === 'like_rank') {
          type = 'like';
        } else if (widget.id === 'viewer_hud') {
          type = 'member';
        }

        await fetch(`${BACKEND_URL}/api/simulate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ platform: simPlatform, type, custom: customPayload })
        });
      }

      triggerSimulatedAlert(
        'Test Dikirim ke OBS!',
        `${widget.name} (${findThemeObj(widget.id, themeToUse)?.name || themeToUse}) tampil di OBS.`
      );
    } catch (_) {
      triggerSimulatedAlert('Gagal Mengirim Test ke OBS', 'Pastikan server lokal port 3333 sedang berjalan.');
    }
  }, [triggerSimulatedAlert]);

  const handleCopy = useCallback((text, id) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }, []);

  const toggleWidget = useCallback((id) => {
    setWidgets((prev) => {
      const next = prev.map((w) => (w.id === id ? { ...w, status: !w.status } : w));
      syncWidgetsToBackend(next);
      return next;
    });
  }, [syncWidgetsToBackend]);

  const handleChangeStudioLbLimit = useCallback((limitVal) => {
    setStudioLbLimit(limitVal);
    setWidgets((prev) => {
      const next = prev.map((w) =>
        ['gift_rank', 'donation_rank', 'like_rank'].includes(w.id) ? { ...w, topLimit: limitVal } : w
      );
      syncWidgetsToBackend(next);
      return next;
    });
    triggerSimulatedAlert(
      `Mode Top ${limitVal} Diaktifkan`,
      `Studio & ketiga widget Leaderboard OBS kini menampilkan Top ${limitVal}.`
    );
  }, [syncWidgetsToBackend, triggerSimulatedAlert]);

  const getDynamicObsUrl = useCallback((widget, theme = modalTheme, scale = modalScale, anim = modalAnimation, limit = modalTopLimit) => {
    if (!widget) return '';
    const limitParam = ['gift_rank', 'donation_rank', 'like_rank'].includes(widget.id)
      ? `&limit=${limit || widget.topLimit || 5}`
      : '';
    return `${widget.baseUrl}?theme=${theme}&scale=${scale}&anim=${anim}${limitParam}${ecoMode ? '&eco=1' : ''}`;
  }, [modalTheme, modalScale, modalAnimation, modalTopLimit, ecoMode]);

  const handleApplyAndCopyModal = () => {
    if (!activeCustomWidget) return;
    const isLb = ['gift_rank', 'donation_rank', 'like_rank'].includes(activeCustomWidget.id);
    const extraPatch =
      activeCustomWidget.id === 'chat_box'
        ? { chatOverlayCustom: chatCustom }
        : activeCustomWidget.id === 'gift_alert'
          ? { giftAlertCustom }
          : activeCustomWidget.id === 'follow_alert'
            ? { followAlertCustom }
            : {};

    setWidgets((prev) => {
      const next = prev.map((w) =>
        w.id === activeCustomWidget.id
          ? {
              ...w,
              selectedTheme: modalTheme,
              scale: modalScale,
              animation: modalAnimation,
              ...(isLb ? { topLimit: modalTopLimit } : {}),
              status: true
            }
          : w
      );
      syncWidgetsToBackend(next, extraPatch);
      return next;
    });

    const url = getDynamicObsUrl(activeCustomWidget, modalTheme, modalScale, modalAnimation, modalTopLimit);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setModalCopied(true);
    setTimeout(() => setModalCopied(false), 2500);
  };

  const handleToggleEcoMode = async () => {
    const next = !ecoMode;
    setEcoMode(next);
    await handleSavePartialConfig({ ecoMode: next });
    triggerSimulatedAlert(
      next ? 'Eco Gaming Mode: AKTIF' : 'Eco Gaming Mode: MATI',
      next
        ? 'Efek blur berat dimatikan & partikel OBS dibatasi agar FPS game maksimal.'
        : 'Efek visual glassmorphism penuh diaktifkan kembali di OBS.'
    );
  };

  const handleResetLeaderboard = async (category = 'all') => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/leaderboard/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category })
      });
      const data = await res.json();
      if (data.ok) {
        if (data.leaderboard) setLeaderboard(data.leaderboard);
        const labels = {
          gifts: 'Top Sultan Gift (Coins)',
          donations: 'Top Donatur Saweran (Rp)',
          likes: 'Top Tap-Tap Likes',
          all: 'Semua Leaderboard (Gift, Saweran & Likes)'
        };
        triggerSimulatedAlert('Klasemen Direset', `${labels[category] || labels.all} telah dikosongkan.`);
      }
    } catch (_) {}
  };

  const handleToggleEngine = async () => {
    const nextActive = !engineActive;
    try {
      const res = await fetch(`${BACKEND_URL}/api/engine/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: nextActive })
      });
      const data = await res.json();
      if (data.ok) {
        setEngineActive(nextActive);
        triggerSimulatedAlert(
          nextActive ? 'Engine Diaktifkan' : 'Engine Dihentikan',
          nextActive ? 'Dual Live Engine siap menerima koneksi TikTok & YouTube.' : 'Semua koneksi live diputuskan sementara.'
        );
      }
    } catch (_) {
      triggerSimulatedAlert('Server Tidak Terjangkau', 'Pastikan server lokal port 3333 sedang berjalan.');
    }
  };

  const handleTikTokToggle = async () => {
    if (tiktokConnected) {
      setTkConnecting(true);
      try {
        await fetch(`${BACKEND_URL}/api/disconnect/tiktok`, { method: 'POST' });
        setTiktokConnected(false);
        triggerSimulatedAlert('TikTok Diputuskan', 'Koneksi TikTok LIVE berhasil dihentikan.');
      } catch (_) {}
      setTkConnecting(false);
      return;
    }
    const cleanUser = tiktokUser.replace(/^@/, '').trim();
    if (!cleanUser) {
      triggerSimulatedAlert('Username Kosong', 'Masukkan username TikTok LIVE terlebih dahulu.');
      return;
    }
    setTkConnecting(true);
    const cleanKey = (eulerApiKey || '').trim();
    if (cleanKey) localStorage.setItem('vexora_euler_api_key', cleanKey);
    try {
      const res = await fetch(`${BACKEND_URL}/api/connect/tiktok`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUser, apiKey: cleanKey || undefined })
      });
      const data = await res.json();
      if (data.ok) {
        setTiktokConnected(true);
        triggerSimulatedAlert('TikTok Terhubung', `Berhasil terhubung ke @${cleanUser}`);
      } else {
        triggerSimulatedAlert('Gagal Terhubung ke TikTok', data.message || 'Pastikan akun sedang LIVE.');
      }
    } catch (_) {
      triggerSimulatedAlert('Error Koneksi TikTok', 'Tidak dapat menghubungi backend server.');
    }
    setTkConnecting(false);
  };

  const handleYouTubeToggle = async () => {
    if (youtubeConnected) {
      setYtConnecting(true);
      try {
        await fetch(`${BACKEND_URL}/api/disconnect/youtube`, { method: 'POST' });
        setYoutubeConnected(false);
        triggerSimulatedAlert('YouTube Diputuskan', 'Koneksi YouTube Live berhasil dihentikan.');
      } catch (_) {}
      setYtConnecting(false);
      return;
    }
    const cleanInput = ytUrl.trim();
    if (!cleanInput) {
      triggerSimulatedAlert('Input YouTube Kosong', 'Masukkan URL Live / Video ID / @handle channel.');
      return;
    }
    setYtConnecting(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/connect/youtube`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: cleanInput })
      });
      const data = await res.json();
      if (data.ok) {
        setYoutubeConnected(true);
        triggerSimulatedAlert('YouTube Terhubung', 'Berhasil terhubung ke YouTube Live Chat.');
      } else {
        triggerSimulatedAlert('Gagal Terhubung ke YouTube', data.message || 'Pastikan siaran sedang LIVE.');
      }
    } catch (_) {
      triggerSimulatedAlert('Error Koneksi YouTube', 'Tidak dapat menghubungi backend server.');
    }
    setYtConnecting(false);
  };

  const handleTwitchToggle = async () => {
    if (twitchConnected) {
      setTwConnecting(true);
      try {
        await fetch(`${BACKEND_URL}/api/disconnect/twitch`, { method: 'POST' });
        setTwitchConnected(false);
        triggerSimulatedAlert('Twitch Diputuskan', 'Koneksi Twitch Live Chat berhasil dihentikan.');
      } catch (_) {}
      setTwConnecting(false);
      return;
    }
    const cleanChannel = twitchChannel.trim();
    if (!cleanChannel) {
      triggerSimulatedAlert('Channel Twitch Kosong', 'Masukkan username atau URL channel Twitch terlebih dahulu.');
      return;
    }
    setTwConnecting(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/connect/twitch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel: cleanChannel })
      });
      const data = await res.json();
      if (data.ok) {
        setTwitchConnected(true);
        if (data.result?.channel) setTwitchChannel(data.result.channel);
        triggerSimulatedAlert('Twitch Terhubung', `Berhasil terhubung ke Twitch #${data.result?.channel || cleanChannel}`);
      } else {
        triggerSimulatedAlert('Gagal Terhubung ke Twitch', data.message || 'Periksa kembali nama channel Twitch.');
      }
    } catch (_) {
      triggerSimulatedAlert('Error Koneksi Twitch', 'Tidak dapat menghubungi backend server.');
    }
    setTwConnecting(false);
  };

  const handleGlobalTestEvent = async () => {
    const seq = [
      { platform: 'tiktok', type: 'gift', custom: { giftName: 'Rose', count: 5 } },
      { platform: 'saweria', type: 'donation' },
      { platform: 'twitch', type: 'chat' },
      { platform: 'tiktok', type: 'follow' },
      { platform: 'tiktok', type: 'like' }
    ];
    const picked = seq[simCounterRef.current % seq.length];
    simCounterRef.current += 1;
    try {
      await fetch(`${BACKEND_URL}/api/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(picked)
      });
      triggerSimulatedAlert('Simulasi Event OBS', `Sinyal ${picked.platform.toUpperCase()} (${picked.type}) dikirim ke semua Browser Source.`);
    } catch (_) {
      triggerSimulatedAlert('Gagal Kirim Event', 'Backend server offline.');
    }
  };

  const simulateIncomingChat = async () => {
    const sample = PREVIEW_CHAT_POOL[Math.floor(Math.random() * PREVIEW_CHAT_POOL.length)];
    try {
      await fetch(`${BACKEND_URL}/api/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: sample.platform === 'TT' ? 'tiktok' : 'youtube',
          type: sample.isSuper ? 'superchat' : 'chat',
          custom: { username: sample.user.toLowerCase(), nickname: sample.user, text: sample.msg }
        })
      });
    } catch (_) {
      triggerSimulatedAlert('Gagal Simulasi', 'Server tidak merespon.');
    }
  };

  const handleClearFeed = async () => {
    setChatMessages([]);
    seenIdsRef.current.clear();
    try { await fetch(`${BACKEND_URL}/api/clear`, { method: 'POST' }); } catch (_) {}
  };

  const handlePinMessage = useCallback(async (msg) => {
    const eventPayload = msg.rawEvent || {
      id: `pin_${msg.id}`,
      platform: msg.platform,
      type: msg.type,
      user: { nickname: msg.user, username: msg.user, avatar: '' },
      content: { text: msg.text }
    };
    setPinnedMsg({ user: msg.user, text: msg.text, platform: msg.platform, rawEvent: eventPayload });
    try {
      await fetch(`${BACKEND_URL}/api/pin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: eventPayload, duration: 45 })
      });
    } catch (_) {}
  }, []);

  const handleUnpin = async () => {
    setPinnedMsg(null);
    try { await fetch(`${BACKEND_URL}/api/unpin`, { method: 'POST' }); } catch (_) {}
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    setChatInput('');
    try {
      await fetch(`${BACKEND_URL}/api/chat/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmed, user: 'Moderator (You)' })
      });
    } catch (_) {
      triggerSimulatedAlert('Gagal Kirim Pesan', 'Backend server offline.');
    }
  };

  const handleUploadRuleMediaFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingRuleMedia(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/upload/media`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: file.name, dataBase64: reader.result })
        });
        const data = await res.json();
        if (data.ok && data.url) {
          setNewRule((prev) => ({ ...prev, mediaUrl: data.url }));
          triggerSimulatedAlert('Media Diupload!', `${file.name} siap dipakai pada aturan gift ini.`);
        } else {
          triggerSimulatedAlert('Gagal Upload', data.message || 'Gunakan .gif, .webm, atau .mp4.');
        }
      } catch (_) {
        triggerSimulatedAlert('Error Upload', 'Pastikan ukuran file di bawah 25MB.');
      }
      setUploadingRuleMedia(false);
    };
    reader.readAsDataURL(file);
  };

  const handleAddRule = async (e) => {
    e.preventDefault();
    if (!newRule.name.trim() || !newRule.giftTrigger.trim()) {
      triggerSimulatedAlert('Form Belum Lengkap', 'Nama aturan dan pemicu gift wajib diisi.');
      return;
    }
    try {
      const res = await fetch(`${BACKEND_URL}/api/rules/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newRule.name.trim(),
          giftTrigger: newRule.giftTrigger.trim(),
          minCoins: Number(newRule.minCoins) || 1,
          soundEffect: newRule.soundEffect || 'royal_fanfare',
          showMedia: newRule.showMedia !== false,
          mediaUrl: newRule.showMedia === false ? '' : newRule.mediaUrl.trim(),
          alertText: newRule.alertText.trim(),
          duration: 5
        })
      });
      const data = await res.json();
      if (data.ok) {
        setShowAddRuleForm(false);
        setNewRule({
          name: '',
          giftTrigger: 'Rose',
          minCoins: 1,
          soundEffect: 'royal_fanfare',
          showMedia: true,
          mediaUrl: 'https://media.giphy.com/media/26AHONQ79FdWZhAI0/giphy.gif',
          alertText: '{user} mengirim {count}x {gift}!'
        });
        triggerSimulatedAlert('Aturan Disimpan', 'Aturan multi-gift baru aktif di OBS.');
      }
    } catch (_) {}
  };

  const handleTestRule = async (rule) => {
    try {
      await fetch(`${BACKEND_URL}/api/rules/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: rule.id })
      });
      triggerSimulatedAlert(`Simulasi: ${rule.name}`, `Memutar ${rule.file} + SFX ${rule.sfx} di OBS`);
    } catch (_) {}
  };

  const handleDeleteRule = async (id) => {
    try {
      await fetch(`${BACKEND_URL}/api/rules/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      setGiftRules((prev) => prev.filter((r) => r.id !== id));
    } catch (_) {}
  };

  const handleUpdateGoal = async (type, targetVal) => {
    try {
      await fetch(`${BACKEND_URL}/api/goals/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, target: Number(targetVal) })
      });
      const titles = {
        giftGoal: 'Target Koin Gift Disimpan',
        donationGoal: 'Target Donasi Saweran Disimpan',
        likeGoal: 'Target Likes Disimpan'
      };
      triggerSimulatedAlert(
        titles[type] || 'Target Disimpan',
        `Target baru ${type === 'donationGoal' ? 'Rp ' : ''}${Number(targetVal).toLocaleString('id-ID')} telah dikirim ke OBS.`
      );
    } catch (_) {}
  };

  const handleAddCommand = async (e) => {
    e.preventDefault();
    if (!newCmd.trigger.trim() || !newCmd.response.trim()) return;
    try {
      const res = await fetch(`${BACKEND_URL}/api/commands/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trigger: newCmd.trigger.trim(),
          response: newCmd.response.trim(),
          cooldownSec: Number(newCmd.cooldownSec) || 5,
          actionType: 'banner'
        })
      });
      const data = await res.json();
      if (data.ok) {
        setShowAddCmdForm(false);
        setNewCmd({ trigger: '', cooldownSec: 5, response: '' });
        triggerSimulatedAlert('Command Ditambahkan', 'Perintah chat otomatis siap dipakai.');
      }
    } catch (_) {}
  };

  const handleDeleteCommand = async (id) => {
    try {
      await fetch(`${BACKEND_URL}/api/commands/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      setCommands((prev) => prev.filter((c) => c.id !== id));
    } catch (_) {}
  };

  const handleSaveModeration = async () => {
    const words = bannedWordsText.split(',').map((w) => w.trim()).filter(Boolean);
    await handleSavePartialConfig({
      moderation: {
        ...(fullConfig?.moderation || { cooldownSeconds: 3, autoFilterProfanity: true, ttsMinCoins: 0 }),
        bannedWords: words
      }
    });
    triggerSimulatedAlert('Filter Moderasi Diperbarui', `${words.length} kata terlarang akan disensor otomatis.`);
  };

  const renderLiveWidgetPreview = () => {
    if (!activeCustomWidget) return null;
    const animClass = `anim-${modalAnimation}`;

    const getThemeClasses = () => {
      switch (modalTheme) {
        case 'dynamic-island': return 'bg-black/95 text-white rounded-full border border-white/15 shadow-[0_14px_45px_rgba(0,0,0,0.9)] px-5 py-3';
        case 'popup-card': return 'bg-gradient-to-r from-slate-900/95 via-cyan-950/90 to-slate-900/95 text-white rounded-2xl border-2 border-cyan-400 shadow-[0_14px_35px_rgba(6,182,212,0.35)] px-5 py-3.5 backdrop-blur-xl';
        case 'comic-manga': return 'bg-white text-slate-950 rounded-2xl rounded-bl-sm border-[3px] border-slate-950 shadow-[6px_6px_0px_#f43f5e] px-5 py-3.5 font-extrabold';
        case 'cyber-terminal': return 'bg-[#04120e]/95 text-emerald-200 rounded-sm border border-emerald-400 border-l-4 shadow-[0_0_25px_rgba(16,185,129,0.35)] px-5 py-3.5 font-mono';
        case 'frosted-glass': return 'bg-white/15 backdrop-blur-xl text-white rounded-2xl border border-white/30 shadow-2xl px-5 py-3.5';
        case 'sultan-crown': return 'bg-gradient-to-b from-[#3b2708]/95 to-[#120c03]/98 text-amber-100 rounded-3xl border-2 border-yellow-400 shadow-[0_20px_55px_rgba(250,204,21,0.45)] px-7 py-6';
        case 'mecha-drop': return 'bg-gradient-to-br from-[#080f20]/95 to-[#1c0c2e]/95 text-cyan-100 rounded-md border-2 border-cyan-400 shadow-[0_0_45px_rgba(34,211,238,0.5)] px-7 py-6';
        case 'hologram-prism': return 'bg-gradient-to-br from-white/20 via-purple-500/25 to-cyan-400/25 backdrop-blur-2xl text-white rounded-3xl border-2 border-white/70 shadow-[0_20px_55px_rgba(168,85,247,0.45)] px-7 py-6';
        case 'arcade-jackpot': return 'bg-[#1a0933] text-yellow-200 rounded-none border-4 border-rose-500 shadow-[8px_8px_0px_#facc15] px-7 py-6 font-mono';
        case 'inferno-dragon': return 'bg-gradient-to-b from-[#3a0808]/95 to-[#140505]/98 text-rose-100 rounded-3xl border-2 border-rose-400 shadow-[0_0_55px_rgba(244,63,94,0.6)] px-7 py-6';
        case 'achievement-pill': return 'bg-gradient-to-r from-[#101c16]/95 to-[#0c1420]/95 text-white rounded-full border-2 border-emerald-400 shadow-[0_14px_40px_rgba(74,222,128,0.35)] px-5 py-3';
        case 'vip-ticket': return 'bg-gradient-to-r from-[#1e0f32]/95 to-[#120c22]/95 text-white rounded-xl border-2 border-dashed border-pink-400 shadow-[0_14px_40px_rgba(236,72,153,0.35)] px-5 py-3.5';
        case 'esports-slash': return 'bg-gradient-to-r from-slate-900/98 to-indigo-950/95 text-white rounded-sm border-l-[6px] border-l-sky-400 border-r-[6px] border-r-rose-500 border-y border-white/20 -skew-x-6 px-6 py-3.5';
        case 'sakura-petal': return 'bg-gradient-to-br from-[#4c1130]/92 to-[#280c20]/95 text-pink-50 rounded-3xl border-2 border-pink-300 shadow-[0_14px_40px_rgba(244,114,182,0.45)] px-5 py-3.5';
        case 'cosmic-starlight': return 'bg-gradient-to-r from-indigo-950/95 to-[#090b18]/98 text-violet-100 rounded-2xl border-2 border-violet-400 shadow-[0_0_40px_rgba(139,92,246,0.5)] px-5 py-3.5';
        case 'viewer-visits': return 'bg-gradient-to-r from-[#09121e]/95 via-[#0f172a]/95 to-[#09121e]/95 text-white rounded-2xl border-2 border-emerald-400/80 shadow-[0_12px_35px_rgba(16,185,129,0.3)] px-5 py-3.5 backdrop-blur-xl';
        case 'broadcast-pro': return 'bg-gradient-to-r from-[#0a0e1a]/96 to-slate-800/95 text-white rounded-md border-t-[3px] border-t-sky-400 border-b border-sky-400/30 shadow-2xl px-5 py-3.5';
        case 'liquid-aurora': return 'bg-gradient-to-r from-indigo-950/90 via-purple-900/85 to-teal-900/85 text-white rounded-2xl border border-emerald-200/50 shadow-[0_0_35px_rgba(139,92,246,0.45)] px-5 py-3.5';
        case 'prestige-carbon': return 'bg-[#12151c] text-amber-100 rounded-xl border-2 border-yellow-500 shadow-[0_14px_35px_rgba(234,179,8,0.3)] px-5 py-3.5';
        case 'stealth-matte': return 'bg-[#090a0e]/95 text-slate-200 rounded-xl border border-white/10 shadow-xl px-5 py-3';
        default: return 'bg-slate-900 text-white rounded-xl border border-slate-700 p-4';
      }
    };

    if (['chat_box', 'dock_chat', 'spotlight_pin'].includes(activeCustomWidget.id)) {
      if (activeCustomWidget.id === 'chat_box' && chatCustom?.enabled) {
        return (
          <ChatCustomLiveStage
            chatCustom={chatCustom}
            scale={modalScale}
            animClass={animClass}
            previewStep={previewStep}
            previewTriggerKey={previewTriggerKey}
          />
        );
      }

      if (activeCustomWidget.id === 'spotlight_pin') {
        const spotlightItem = PREVIEW_CHAT_POOL[previewStep % PREVIEW_CHAT_POOL.length];
        return (
          <div style={{ transform: `scale(${modalScale / 100})` }} className="max-w-md w-full px-4">
            <div key={previewTriggerKey} className={`${animClass} space-y-2`}>
              <div className="flex items-center justify-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-amber-400">
                <Pin className="w-3.5 h-3.5 animate-bounce" />
                <span>Pinned Comment Spotlight</span>
              </div>
              <div className={`${getThemeClasses()} relative overflow-hidden`}>
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-indigo-500 p-0.5 shrink-0">
                    <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-xs font-black text-white">
                      {spotlightItem.user.charAt(0)}
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full text-white ${spotlightItem.badgeColor}`}>
                        {spotlightItem.level}
                      </span>
                      <span className="text-xs font-bold truncate">{spotlightItem.user}</span>
                      <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-white/10 text-slate-300">{spotlightItem.platform}</span>
                    </div>
                    <p className="text-xs text-slate-100 mt-0.5 leading-snug">{spotlightItem.msg}</p>
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
                  <div
                    key={`bar-${previewTriggerKey}`}
                    className="h-full bg-gradient-to-r from-amber-400 to-pink-500"
                    style={{ animation: 'pinCountdown 3s linear forwards' }}
                  />
                </div>
              </div>
            </div>
          </div>
        );
      }

      if (modalTheme === 'popup-card') {
        const activePopChat = PREVIEW_CHAT_POOL[previewStep % PREVIEW_CHAT_POOL.length];
        return (
          <div style={{ transform: `scale(${modalScale / 100})` }} className="max-w-md w-full px-4">
            <div
              key={`single-popup-${previewTriggerKey}`}
              className={`${getThemeClasses()} ${animClass} flex items-center gap-3.5 relative overflow-hidden`}
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-400 via-sky-500 to-indigo-500 p-0.5 shrink-0">
                <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-xs font-black text-white">
                  {activePopChat.user.charAt(0)}
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full text-white ${activePopChat.badgeColor}`}>
                    {activePopChat.level}
                  </span>
                  <span className="text-xs font-bold truncate text-white">{activePopChat.user}</span>
                  <span className="text-[9px] font-mono px-1.5 rounded bg-cyan-500/20 text-cyan-300">{activePopChat.platform}</span>
                  <span className="text-[8px] font-semibold uppercase px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300">1-per-1 Pop-Up</span>
                </div>
                <p className="text-xs text-white font-medium mt-0.5 leading-snug">{activePopChat.msg}</p>
              </div>
            </div>
          </div>
        );
      }

      const firstChat = PREVIEW_CHAT_POOL[previewStep % PREVIEW_CHAT_POOL.length];
      const secondChat = PREVIEW_CHAT_POOL[(previewStep + 1) % PREVIEW_CHAT_POOL.length];
      return (
        <div style={{ transform: `scale(${modalScale / 100})` }} className="space-y-3 max-w-md w-full px-4">
          <div className={`${getThemeClasses()} opacity-75 scale-[0.97] transition-all duration-500 flex items-center gap-3.5`}>
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
              {firstChat.user.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full text-white ${firstChat.badgeColor}`}>
                  {firstChat.level}
                </span>
                <span className="text-xs font-bold truncate">{firstChat.user}</span>
              </div>
              <p className="text-xs opacity-85 mt-0.5 truncate">{firstChat.msg}</p>
            </div>
          </div>
          <div key={previewTriggerKey} className={`${getThemeClasses()} ${animClass} flex items-center gap-3.5`}>
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-0.5 shrink-0">
              <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-xs font-black text-white">
                {secondChat.user.charAt(0)}
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full text-white ${secondChat.badgeColor}`}>
                  {secondChat.level}
                </span>
                <span className="text-xs font-bold truncate">{secondChat.user}</span>
                <span className="text-[9px] font-mono px-1.5 rounded bg-black/20 text-cyan-300">{secondChat.platform}</span>
              </div>
              <p className="text-xs mt-0.5 leading-snug">{secondChat.msg}</p>
            </div>
          </div>
        </div>
      );
    }

    if (activeCustomWidget.id === 'gift_alert') {
      if (giftAlertCustom?.enabled) {
        return (
          <AlertCustomLiveStage
            widgetId="gift_alert"
            alertCustom={giftAlertCustom}
            scale={modalScale}
            animClass={animClass}
            previewStep={previewStep}
            previewTriggerKey={previewTriggerKey}
          />
        );
      }
      const alertData = PREVIEW_ALERT_POOL[previewStep % PREVIEW_ALERT_POOL.length];
      return (
        <div style={{ transform: `scale(${modalScale / 100})` }} className="max-w-sm w-full px-4 relative">
          <div key={previewTriggerKey} className={`${getThemeClasses()} ${animClass} text-center space-y-3 relative`}>
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-pink-500 text-white text-[10px] font-black tracking-widest uppercase shadow-lg whitespace-nowrap">
              👑 SULTAN GIFT DROP • x{alertData.combo}
            </div>
            <div className="anim-idle-bob inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-400/20 border border-amber-300/40 text-3xl shadow-xl mx-auto mt-1">
              🎁
            </div>
            <div>
              <div className="text-[11px] uppercase tracking-widest font-extrabold text-amber-300">
                NEW GIFT (+{alertData.coins} COINS)
              </div>
              <div className="text-lg font-black text-white mt-0.5">{alertData.user}</div>
              <div className="inline-block mt-2 px-4 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-mono font-bold text-amber-200">
                {alertData.giftName}
              </div>
            </div>
            <div className="pt-1 flex items-center justify-center gap-1">
              <AudioWaveform className="w-3.5 h-3.5 text-cyan-400 mr-1" />
              {[0.1, 0.3, 0.15, 0.4, 0.2, 0.35, 0.12].map((d, i) => (
                <span key={i} className="w-1 bg-cyan-400 rounded-full" style={{ animation: `eqWave 0.65s ease-in-out ${d}s infinite` }} />
              ))}
              <span className="text-[10px] font-mono text-cyan-300 ml-1.5">TTS Reading...</span>
            </div>
          </div>
        </div>
      );
    }

    if (activeCustomWidget.id === 'follow_alert') {
      if (followAlertCustom?.enabled) {
        return (
          <AlertCustomLiveStage
            widgetId="follow_alert"
            alertCustom={followAlertCustom}
            scale={modalScale}
            animClass={animClass}
            previewStep={previewStep}
            previewTriggerKey={previewTriggerKey}
          />
        );
      }
      const subEvents = [
        { plat: 'TT', tag: 'TIKTOK FOLLOWER BARU', user: 'Clarissa_22', msg: 'Mulai mengikuti siaran TikTok LIVE!', stamp: '+FOLLOW', emblemBg: 'from-cyan-400 to-rose-500' },
        { plat: 'YT', tag: 'YOUTUBE SUBSCRIBER BARU', user: 'Nadia Putri YT', msg: '🔔 Baru saja Subscribe ke Channel YouTube!', stamp: '★ SUBSCRIBED', emblemBg: 'from-red-600 to-orange-500' },
        { plat: 'TW', tag: 'TWITCH SUBSCRIBER BARU', user: 'RezaPrimeTV', msg: '💜 Baru saja Subscribe Tier 1 di Twitch!', stamp: '💜 SUBSCRIBED', emblemBg: 'from-purple-600 to-pink-500' }
      ];
      const curSub = subEvents[previewStep % subEvents.length];
      return (
        <div style={{ transform: `scale(${modalScale / 100})` }} className="max-w-lg w-full px-4">
          <div key={previewTriggerKey} className={`${getThemeClasses()} ${animClass} flex items-center gap-3.5`}>
            <div className={`w-11 h-11 rounded-full bg-gradient-to-br ${curSub.emblemBg} flex items-center justify-center text-xs font-black text-white shadow-lg shrink-0`}>
              {curSub.plat}
            </div>
            <div className="flex-1 min-w-0 text-left">
              <div className="text-[9px] font-black tracking-widest uppercase text-cyan-300">{curSub.tag}</div>
              <div className="text-sm font-extrabold text-white truncate">{curSub.user}</div>
              <div className="text-[11px] text-slate-300 truncate">{curSub.msg}</div>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-[10px] font-black text-emerald-300 shrink-0">
              {curSub.stamp}
            </span>
          </div>
        </div>
      );
    }

    if (activeCustomWidget.id === 'like_float') {
      const particleSets = {
        'heart-fountain': ['❤️', '💖', '💕', '💗', '💘', '❤️'],
        'neon-sparks': ['⚡', '🔥', '✨', '💫', '🚀', '⚡'],
        'gold-coins': ['🪙', '💎', '👑', '✨', '🌟', '🪙'],
        'pixel-emojis': ['👾', '🕹️', '⭐', '🔥', '💎', '👾']
      };
      const icons = particleSets[modalTheme] || particleSets['heart-fountain'];
      return (
        <div style={{ transform: `scale(${modalScale / 100})` }} className="w-64 h-56 relative flex items-end justify-center">
          <div key={previewTriggerKey} className="absolute inset-0 pointer-events-none">
            {icons.map((ic, idx) => (
              <span
                key={idx}
                className="absolute bottom-6 text-3xl select-none"
                style={{ left: `${14 + idx * 13}%`, animation: `floatParticleUp 1.8s ease-out ${idx * 0.14}s infinite` }}
              >
                {ic}
              </span>
            ))}
          </div>
          <div className="px-3.5 py-1.5 rounded-full bg-black/60 border border-white/15 text-[11px] font-semibold text-slate-300">
            Particle Stream Aktif ({icons[0]} {icons[1]})
          </div>
        </div>
      );
    }

    if (activeCustomWidget.id === 'goal_bar') {
      const addedCoins = (previewStep % 6) * 140;
      const dynamicCurrent = Math.min(coinGoal, coinCurrent + addedCoins);
      const pct = Math.min(100, Math.round((dynamicCurrent / Math.max(1, coinGoal)) * 100));
      return (
        <div style={{ transform: `scale(${modalScale / 100})` }} className="max-w-md w-full px-4">
          <div key={previewTriggerKey} className={`${getThemeClasses()} ${animClass} space-y-2.5`}>
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-amber-400 animate-bounce" />
                <span>Target Koin Live Stream</span>
              </span>
              <span className="font-mono">{dynamicCurrent.toLocaleString('id-ID')} / {coinGoal.toLocaleString('id-ID')} 🪙 ({pct}%)</span>
            </div>
            <div className="w-full h-3.5 bg-black/60 rounded-full overflow-hidden p-0.5 border border-white/15">
              <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-400 liquid-bar-stripes transition-all duration-700" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      );
    }

    if (activeCustomWidget.id === 'viewer_hud') {
      const ttCount = tiktokViewers > 0 ? tiktokViewers : 1180 + (previewStep % 9) * 17;
      const ytCount = youtubeViewers > 0 ? youtubeViewers : 240 + (previewStep % 5) * 6;
      const twCount = twitchViewers > 0 ? twitchViewers : 185 + (previewStep % 7) * 9;
      const ttTotalVisits = tiktokTotalVisits > 0 ? tiktokTotalVisits : 3420 + previewStep * 13;
      return (
        <div style={{ transform: `scale(${modalScale / 100})` }}>
          <div key={previewTriggerKey} className={`${getThemeClasses()} ${animClass} flex items-center gap-4`}>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <span className="text-xs font-extrabold tracking-wide uppercase">LIVE</span>
            </div>
            <div className="h-4 w-px bg-white/20" />
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <span className="text-pink-400">TikTok:</span>
              <span className="font-mono text-white">{ttCount.toLocaleString()}</span>
            </div>
            {modalTheme === 'viewer-visits' && (
              <>
                <div className="h-4 w-px bg-emerald-400/30" />
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <span className="text-emerald-300">👁️ Total Mampir:</span>
                  <span className="font-mono text-emerald-400 font-extrabold">{ttTotalVisits.toLocaleString()}</span>
                </div>
              </>
            )}
            <div className="h-4 w-px bg-white/20" />
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <span className="text-rose-400">YouTube:</span>
              <span className="font-mono text-white">{ytCount.toLocaleString()}</span>
            </div>
            <div className="h-4 w-px bg-white/20" />
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <span className="text-purple-400">Twitch:</span>
              <span className="font-mono text-white">{twCount.toLocaleString()}</span>
            </div>
          </div>
        </div>
      );
    }

    // 3 Independent Leaderboards Preview (Gift Coins, Donasi Rp, & Tap-Tap Likes)
    const isDonasi = activeCustomWidget.id === 'donation_rank';
    const isLikes = activeCustomWidget.id === 'like_rank';
    const sampleNames = [
      'Sultan_Reza', 'Clarissa_22', 'Dimas_Stream', 'KevinTwitchID', 'NadiaPutri',
      'Budi_Santoso', 'Rian_Gamer', 'Fajar_Nugraha', 'Rina_Melati', 'Putra_ID'
    ];
    const rows = sampleNames.slice(0, modalTopLimit).map((nm, idx) => {
      const bump = idx === 0 ? (previewStep % 5) * (isDonasi ? 25000 : 120) : 0;
      const val = isDonasi
        ? `Rp ${(Math.max(10000, (10 - idx) * 50000) + bump).toLocaleString('id-ID')}`
        : isLikes
          ? `${(Math.max(150, (10 - idx) * 420) + bump).toLocaleString('id-ID')} ❤️`
          : `${(Math.max(50, (10 - idx) * 250) + bump).toLocaleString('id-ID')} 🪙`;
      return {
        rank: String(idx + 1),
        name: idx === 0 && previewStep % 2 === 1 ? 'Clarissa_22' : idx === 1 && previewStep % 2 === 1 ? 'Sultan_Reza' : nm,
        val,
        isNewTop: idx === 0
      };
    });

    return (
      <div style={{ transform: `scale(${modalScale / 100})` }} className="max-w-sm w-full px-4 max-h-full overflow-y-auto">
        <div key={previewTriggerKey} className={`${getThemeClasses()} ${animClass} space-y-2`}>
          <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider border-b border-white/15 pb-2">
            <div className="flex items-center gap-2">
              {isLikes ? (
                <Heart className="w-4 h-4 text-pink-400 anim-idle-bob" />
              ) : (
                <Crown className={`w-4 h-4 ${isDonasi ? 'text-emerald-400' : 'text-amber-400'} anim-idle-bob`} />
              )}
              <span>
                {isDonasi ? `Top ${modalTopLimit} Donatur Saweran` : isLikes ? `Top ${modalTopLimit} Tap-Tap Likes` : `Top ${modalTopLimit} Sultan Gift`}
              </span>
            </div>
            <span className="text-[9px] font-mono text-emerald-400 animate-pulse">
              {isDonasi ? 'IDR' : isLikes ? 'LIKES' : 'COINS'}
            </span>
          </div>
          <div className="space-y-1.5 max-h-72 overflow-y-auto pr-0.5">
            {rows.map((r) => (
              <div
                key={`${r.rank}-${r.name}`}
                className={`flex items-center justify-between text-xs px-2 py-1 rounded-lg transition-all duration-500 ${
                  r.isNewTop ? 'bg-amber-400/15 border border-amber-400/30' : ''
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`w-5 h-5 rounded-full font-bold flex items-center justify-center text-[10px] ${
                      r.rank === '1'
                        ? 'bg-amber-400 text-black'
                        : r.rank === '2'
                          ? 'bg-slate-300 text-slate-900'
                          : r.rank === '3'
                            ? 'bg-amber-600 text-white'
                            : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    #{r.rank}
                  </span>
                  <span className="font-semibold">{r.name}</span>
                </div>
                <span className={`font-mono font-bold ${isDonasi ? 'text-emerald-300' : isLikes ? 'text-pink-300' : 'text-amber-300'}`}>
                  {r.val}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const formattedLikes = totalLikes >= 1000 ? `${(totalLikes / 1000).toFixed(1)}K` : totalLikes.toLocaleString();

  return (
    <div
      className={`flex h-screen w-full bg-[#0B0D14] text-slate-200 font-sans select-none overflow-hidden antialiased ${
        isWindowHidden ? 'app-hibernating' : ''
      } ${ecoMode ? 'eco-gpu-studio' : ''}`}
    >
      <style>{STUDIO_ANIMATION_STYLES}</style>

      {/* ===================== 1. SLIM STUDIO SIDEBAR (RAPI & SERAGAM) ===================== */}
      <aside className="w-64 border-r border-slate-800/80 bg-[#0E111A] flex flex-col justify-between z-20 shrink-0">
        <div>
          <div className="h-16 px-5 border-b border-slate-800/70 flex items-center gap-3">
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 shadow-lg shadow-indigo-500/25 text-white font-black text-lg">
              V
              {engineActive && serverOnline && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-[#0E111A]" />
                </span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-white text-[15px] tracking-tight">Vexora Stream</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                  PRO
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">Unified Live Suite v{appVersion}</p>
            </div>
          </div>

          <nav className="p-3 space-y-1">
            <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Studio Menu</div>

            <button
              onClick={() => setActiveTab('engine')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === 'engine'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Radio className="w-4 h-4" />
                <span>Dual Engine</span>
              </div>
              <span className={`w-2 h-2 rounded-full ${engineActive ? 'bg-emerald-400 ring-2 ring-emerald-400/30' : 'bg-slate-600'}`} />
            </button>

            <button
              onClick={() => setActiveTab('widgets')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === 'widgets'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4" />
                <span>Overlay Hub</span>
              </div>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-bold">
                {widgets.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('chat')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === 'chat'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4" />
                <span>Live Chat & Dock</span>
              </div>
              <span className="flex h-2 w-2 relative">
                <span className={`animate-pulse rounded-full h-2 w-2 ${chatMessages.length > 0 ? 'bg-rose-500' : 'bg-slate-600'}`} />
              </span>
            </button>

            <button
              onClick={() => setActiveTab('sounds')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === 'sounds'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Headphones className="w-4 h-4" />
                <span>Suara & Media Alert</span>
              </div>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold">
                PRIVAT
              </span>
            </button>

            <button
              onClick={() => setActiveTab('donations')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === 'donations'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Crown className="w-4 h-4" />
                <span>Donasi Indonesia</span>
              </div>
              <span
                className={`text-[9px] px-1.5 py-0.5 rounded font-bold border ${
                  saweriaConnected
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                }`}
              >
                {saweriaConnected ? 'LIVE' : 'ID'}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('rules')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === 'rules'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4" />
                <span>Multi Gift & Rules</span>
              </div>
              <span className="text-[10px] text-amber-400 font-mono">{giftRules.length}</span>
            </button>

            <button
              onClick={() => setActiveTab('goals')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === 'goals'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Trophy className="w-4 h-4" />
                <span>Goals & Leaderboard</span>
              </div>
            </button>

            <button
              onClick={() => setActiveTab('moderation')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                activeTab === 'moderation'
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Terminal className="w-4 h-4" />
                <span>Commands & Moderasi</span>
              </div>
            </button>
          </nav>
        </div>

        <div className="p-3 border-t border-slate-800/70 space-y-2 bg-[#0B0D14]">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => triggerSimulatedAlert('Bahasa Aktif', 'Antarmuka menggunakan Bahasa Indonesia (ID).')}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[11px] text-slate-300 bg-slate-800/60 hover:bg-slate-700/60 border border-slate-700/60 transition cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-400" />
              <span>Bahasa: ID</span>
            </button>
            <button
              onClick={() => handleCopy('discord.gg/vexorastream', 'discord_footer')}
              className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-[11px] text-slate-300 bg-slate-800/60 hover:bg-slate-700/60 border border-slate-700/60 transition cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-purple-400" />
              <span>{copiedId === 'discord_footer' ? 'Disalin!' : 'Discord'}</span>
            </button>
          </div>

          <button
            onClick={() => triggerSimulatedAlert('Support Creator', 'Terima kasih telah mendukung pengembangan Vexora Suite!')}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 shadow-lg shadow-purple-600/20 transition-all cursor-pointer"
          >
            <Coffee className="w-3.5 h-3.5" />
            <span>Support Developer</span>
          </button>

          <div className="text-[10px] text-center text-slate-400 pt-1">
            Local Server:{' '}
            <span className={`font-mono ${serverOnline ? 'text-emerald-400' : 'text-rose-400'}`}>
              {serverOnline ? 'localhost:3333' : 'offline'}
            </span>
          </div>
        </div>
      </aside>

      {/* ===================== 2. MAIN WORKSPACE CONTAINER ===================== */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#0B0D14]">
        <header className="h-16 border-b border-slate-800/80 bg-[#0E111A]/90 px-6 flex items-center justify-between gap-4 z-10 shrink-0">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setActiveTab('engine')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition cursor-pointer ${
                tiktokConnected ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${tiktokConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} />
              <span>TikTok: {tiktokConnected ? `@${tiktokUser || 'live'}` : 'Offline'}</span>
            </button>

            <button
              onClick={() => setActiveTab('engine')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition cursor-pointer ${
                youtubeConnected ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300' : 'bg-rose-950/30 border-rose-900/40 text-rose-300'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${youtubeConnected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
              <span>YouTube: {youtubeConnected ? 'Live' : 'Standby'}</span>
            </button>

            <button
              onClick={() => setActiveTab('engine')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition cursor-pointer ${
                twitchConnected ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300' : 'bg-purple-950/30 border-purple-900/40 text-purple-300'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${twitchConnected ? 'bg-emerald-400 animate-pulse' : 'bg-purple-500'}`} />
              <span>Twitch: {twitchConnected ? `#${twitchChannel || 'live'}` : 'Standby'}</span>
            </button>

            <button
              onClick={() => setActiveTab('donations')}
              className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition cursor-pointer ${
                saweriaConnected ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300' : 'bg-amber-950/30 border-amber-900/40 text-amber-300'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${saweriaConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span>Donasi ID: {saweriaConnected ? 'Saweria Live' : 'Siap'}</span>
            </button>

            <div className="hidden xl:flex items-center gap-2 px-2.5 py-1 text-[11px] text-slate-400 bg-slate-900/60 rounded-lg border border-slate-800">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              <span>Ping: <strong className="text-slate-200 font-mono">{serverOnline ? `${pingMs}ms` : '--'}</strong></span>
            </div>
          </div>

          <MemoizedMetricsTicker
            tiktokViewers={tiktokViewers}
            youtubeViewers={youtubeViewers}
            twitchViewers={twitchViewers}
            formattedLikes={formattedLikes}
            coinCurrent={coinCurrent}
            activePlatforms={fullConfig?.activePlatforms}
          />

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleFloatingHudAction('toggle')}
              title="Buka Jendela Chat Melayang di Atas Game (Khusus Streamer 1 Monitor ala TikTok Studio)"
              className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-xl text-xs font-semibold transition cursor-pointer ${
                floatingRuntime.open
                  ? 'bg-cyan-950/70 border-cyan-400/70 text-cyan-200 shadow-sm shadow-cyan-500/20'
                  : 'bg-[#131620] hover:bg-slate-800 border-slate-700/80 text-slate-200'
              }`}
            >
              <Monitor className={`w-3.5 h-3.5 ${floatingRuntime.open ? 'text-cyan-300' : 'text-indigo-400'}`} />
              <span>{floatingRuntime.open ? 'Chat 1-Monitor: ON' : 'Chat 1-Monitor'}</span>
            </button>

            {floatingRuntime.open && (
              <button
                onClick={() => handleFloatingHudAction('toggle_lock', { locked: !floatingRuntime.locked })}
                title={
                  floatingRuntime.locked
                    ? 'Sedang Terkunci (Tembus Klik Mouse). Klik untuk Buka Kunci & Geser Posisi'
                    : 'Klik untuk Mengunci Posisi & Mengaktifkan Tembus Klik Mouse saat Main Game'
                }
                className={`flex items-center gap-1 px-2.5 py-1.5 border rounded-xl text-xs font-bold transition cursor-pointer ${
                  floatingRuntime.locked
                    ? 'bg-amber-950/60 border-amber-400/70 text-amber-200'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-300'
                }`}
              >
                {floatingRuntime.locked ? <Lock className="w-3.5 h-3.5 text-amber-300" /> : <Unlock className="w-3.5 h-3.5 text-cyan-300" />}
                <span>{floatingRuntime.locked ? 'Terkunci' : 'Bisa Geser'}</span>
              </button>
            )}

            <button
              onClick={handleToggleEcoMode}
              title="Matikan efek blur berat & batasi partikel di OBS agar FPS game maksimal"
              className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-xl text-xs font-semibold transition cursor-pointer ${
                ecoMode
                  ? 'bg-emerald-950/60 border-emerald-500/60 text-emerald-300 shadow-sm shadow-emerald-500/20'
                  : 'bg-[#131620] hover:bg-slate-800 border-slate-700/80 text-slate-300'
              }`}
            >
              <Cpu className={`w-3.5 h-3.5 ${ecoMode ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span>{ecoMode ? 'Eco GPU: ON' : 'Eco GPU'}</span>
            </button>

            <button
              onClick={handleGlobalTestEvent}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#131620] hover:bg-slate-800 border border-slate-700/80 rounded-xl text-xs font-semibold text-slate-200 transition cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>Test Event</span>
            </button>

            <button
              onClick={() => handleCopy(`${OBS_BASE_URL}/overlay/all${ecoMode ? '?eco=1' : ''}`, 'top_obs')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-semibold rounded-xl shadow-md shadow-indigo-600/20 transition cursor-pointer"
            >
              {copiedId === 'top_obs' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === 'top_obs' ? 'Tersalin!' : 'Salin Semua Link OBS'}</span>
            </button>
          </div>
        </header>

        {/* ===================== 3. VIEWPORT CONTENT ===================== */}
        <main className="flex-1 overflow-y-auto p-6">
          {/* 1. OVERLAY HUB */}
          {activeTab === 'widgets' && (
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-white tracking-tight">Widget & Overlay Hub</h2>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                      Real-time Theme Customizer
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Klik <strong className="text-slate-200">Atur Tema & Preview</strong> pada widget pilihan Anda, pilih gaya visual yang cocok, lalu salin URL otomatis untuk dipasang di OBS Studio.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopy(`${OBS_BASE_URL}/overlay/all-in-one${ecoMode ? '?eco=1' : ''}`, 'all_pack')}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-[#131620] hover:bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-slate-200 transition cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{copiedId === 'all_pack' ? 'Tersalin!' : 'Salin All-in-One Overlay'}</span>
                  </button>
                </div>
              </div>

              {/* Banner Khusus Streamer 1 Monitor (Ala TikTok LIVE Studio) */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-950/40 via-[#131620] to-indigo-950/40 border border-cyan-500/35 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shrink-0 mt-0.5">
                    <Monitor className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-white">Chat Box Melayang 1-Monitor (Ala TikTok Studio)</h3>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                        Tembus Klik Game
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed max-w-2xl">
                      Hanya pakai 1 monitor? Munculkan kotak chat transparan selalu di atas game (TikTok + YouTube + Twitch + Saweran) yang <strong className="text-cyan-200">100% tembus klik mouse</strong> saat dikunci.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleFloatingHudAction('toggle')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      floatingRuntime.open
                        ? 'bg-rose-600/90 hover:bg-rose-500 text-white'
                        : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                    }`}
                  >
                    {floatingRuntime.open ? 'Sembunyikan Chat Melayang' : '🚀 Tampilkan Chat Melayang'}
                  </button>
                  <button
                    onClick={() => setActiveTab('chat')}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition cursor-pointer"
                  >
                    Atur Posisi &amp; Opasitas
                  </button>
                </div>
              </div>

              {/* Chat & Docks */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
                    <MessageSquare className="w-4 h-4 text-indigo-400" />
                    <span>Chat & Docks</span>
                  </div>
                  <span className="text-[11px] text-slate-400">Tampilan komentar & kontrol OBS</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {widgets.filter((w) => w.cat === 'chat').map((item) => {
                    const cleanObj = CLEAN_CHAT_PRESETS.find((p) => p.id === item.selectedTheme);
                    const themeObj = findThemeObj(item.id, item.selectedTheme);
                    const label =
                      item.id === 'chat_box' && fullConfig?.chatOverlayCustom?.enabled
                        ? cleanObj?.name || 'Polos / Full Custom'
                        : cleanObj?.name || themeObj?.name;
                    const fullUrl = getDynamicObsUrl(item, item.selectedTheme, item.scale, item.animation);
                    return (
                      <MemoizedWidgetCard
                        key={item.id}
                        item={item}
                        themeName={label}
                        fullUrl={fullUrl}
                        accentColor="indigo"
                        isCopied={copiedId === item.id}
                        onToggle={toggleWidget}
                        onCustomize={openCustomizeModal}
                        onTest={handleTestOverlayInObs}
                        onCopy={handleCopy}
                        onPlatformChange={handleWidgetPlatformChange}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Alerts & Popups */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
                    <Sparkles className="w-4 h-4 text-pink-400" />
                    <span>Alerts & Popups</span>
                  </div>
                  <span className="text-[11px] text-slate-400">Notifikasi saweran gift, follower & like</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {widgets.filter((w) => w.cat === 'alerts').map((item) => {
                    const themeObj = findThemeObj(item.id, item.selectedTheme);
                    const fullUrl = getDynamicObsUrl(item, item.selectedTheme, item.scale, item.animation);
                    return (
                      <MemoizedWidgetCard
                        key={item.id}
                        item={item}
                        themeName={themeObj?.name}
                        fullUrl={fullUrl}
                        accentColor="pink"
                        isCopied={copiedId === item.id}
                        onToggle={toggleWidget}
                        onCustomize={openCustomizeModal}
                        onTest={handleTestOverlayInObs}
                        onCopy={handleCopy}
                        onPlatformChange={handleWidgetPlatformChange}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Counters & Goals (Termasuk 3 Leaderboard Mandiri) */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
                    <Trophy className="w-4 h-4 text-amber-400" />
                    <span>Counters & Goals</span>
                  </div>
                  <span className="text-[11px] text-slate-400">Target progres & 3 klasemen mandiri</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {widgets.filter((w) => w.cat === 'counters').map((item) => {
                    const themeObj = findThemeObj(item.id, item.selectedTheme);
                    const isLb = ['gift_rank', 'donation_rank', 'like_rank'].includes(item.id);
                    const label = isLb ? `${themeObj?.name || 'Default'} • Top ${item.topLimit || 5}` : themeObj?.name;
                    const fullUrl = getDynamicObsUrl(item, item.selectedTheme, item.scale, item.animation, item.topLimit);
                    return (
                      <MemoizedWidgetCard
                        key={item.id}
                        item={item}
                        themeName={label}
                        fullUrl={fullUrl}
                        accentColor="amber"
                        isCopied={copiedId === item.id}
                        onToggle={toggleWidget}
                        onCustomize={openCustomizeModal}
                        onTest={handleTestOverlayInObs}
                        onCopy={handleCopy}
                        onPlatformChange={handleWidgetPlatformChange}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 2. MULTI ENGINE */}
          {activeTab === 'engine' && (
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="p-6 rounded-2xl bg-gradient-to-r from-[#131620] via-[#151A28] to-indigo-950/40 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={`flex h-2.5 w-2.5 rounded-full ${engineActive ? 'bg-emerald-400 ring-4 ring-emerald-400/20' : 'bg-slate-600'}`} />
                    <h2 className="text-xl font-bold text-white tracking-tight">Vexora Multi-Live Engine</h2>
                  </div>
                  <p className="text-xs text-slate-400 max-w-xl">
                    Hubungkan akun TikTok Live, YouTube Live, dan Twitch Live secara bersamaan untuk menyatukan chat, alert saweran/bits, dan pembaca suara TTS dalam satu layar OBS.
                  </p>
                  <div className="pt-2.5">
                    <PlatformTogglePills
                      platforms={fullConfig?.activePlatforms}
                      onChange={(nextPlats) => handleSavePartialConfig({ activePlatforms: nextPlats })}
                      includeDonation={false}
                      compact={false}
                      label="Platform Aktif:"
                    />
                  </div>
                </div>
                <button
                  onClick={handleToggleEngine}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs transition-all shadow-lg cursor-pointer ${
                    engineActive
                      ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/20'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                  }`}
                >
                  {engineActive ? <Square className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                  <span>{engineActive ? 'Stop Engine' : 'Start Engine'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {/* TikTok */}
                <div className="p-5 rounded-2xl bg-[#131620] border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-pink-500 font-black border border-slate-700">TT</div>
                      <div>
                        <h3 className="text-sm font-bold text-white">TikTok Live</h3>
                        <p className="text-[11px] text-slate-400">
                          Penonton: <strong className="text-pink-400 font-mono">{tiktokViewers.toLocaleString()}</strong> • Tanpa login password
                        </p>
                      </div>
                    </div>
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${tiktokConnected ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                      {tiktokConnected ? 'Connected' : 'Disconnected'}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-medium text-slate-300">Username TikTok</label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <span className="absolute left-3.5 top-2.5 text-xs text-slate-400">@</span>
                        <input
                          type="text"
                          value={tiktokUser}
                          onChange={(e) => setTiktokUser(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleTikTokToggle()}
                          placeholder="username_tiktok"
                          className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl py-2 pl-8 pr-3 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <button
                        onClick={handleTikTokToggle}
                        disabled={tkConnecting}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${
                          tiktokConnected ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                        }`}
                      >
                        {tkConnecting ? 'Proses...' : tiktokConnected ? 'Putuskan' : 'Hubungkan'}
                      </button>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-800/80 space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <label className="font-medium text-slate-300 flex items-center gap-1.5">
                        <span className="text-cyan-400 font-bold">🔑 EulerStream Sign API Key</span>
                        <span className="text-[10px] text-slate-500">(Wajib jika IP dibatasi)</span>
                      </label>
                      <a href="https://www.eulerstream.com" target="_blank" rel="noreferrer" className="text-[10px] text-cyan-400 hover:underline">
                        Daftar Gratis ↗
                      </a>
                    </div>
                    <input
                      type="text"
                      value={eulerApiKey}
                      onChange={(e) => {
                        setEulerApiKey(e.target.value);
                        localStorage.setItem('vexora_euler_api_key', e.target.value.trim());
                      }}
                      placeholder="Tempel API Key dari eulerstream.com..."
                      className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                {/* YouTube */}
                <div className="p-5 rounded-2xl bg-[#131620] border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-rose-500 font-black border border-slate-700">YT</div>
                      <div>
                        <h3 className="text-sm font-bold text-white">YouTube Live</h3>
                        <p className="text-[11px] text-slate-400">
                          Penonton: <strong className="text-rose-400 font-mono">{youtubeViewers.toLocaleString()}</strong> • URL / Handle / ID
                        </p>
                      </div>
                    </div>
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${youtubeConnected ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                      {youtubeConnected ? 'Connected' : 'Standby'}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-medium text-slate-300">YouTube Live URL</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={ytUrl}
                        onChange={(e) => setYtUrl(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleYouTubeToggle()}
                        placeholder="https://youtube.com/live/... atau @handle"
                        className="flex-1 bg-[#0B0D14] border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                      />
                      <button
                        onClick={handleYouTubeToggle}
                        disabled={ytConnecting}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${
                          youtubeConnected ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-rose-600 hover:bg-rose-500 text-white'
                        }`}
                      >
                        {ytConnecting ? 'Proses...' : youtubeConnected ? 'Putuskan' : 'Hubungkan'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Twitch */}
                <div className="p-5 rounded-2xl bg-[#131620] border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-purple-400 font-black border border-slate-700">TW</div>
                      <div>
                        <h3 className="text-sm font-bold text-white">Twitch Live</h3>
                        <p className="text-[11px] text-slate-400">
                          Penonton: <strong className="text-purple-400 font-mono">{twitchViewers.toLocaleString()}</strong> • Tanpa login OAuth
                        </p>
                      </div>
                    </div>
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${twitchConnected ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                      {twitchConnected ? 'Connected' : 'Standby'}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-medium text-slate-300">Channel Twitch</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={twitchChannel}
                        onChange={(e) => setTwitchChannel(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleTwitchToggle()}
                        placeholder="nama_channel atau twitch.tv/..."
                        className="flex-1 bg-[#0B0D14] border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-100 focus:outline-none focus:border-purple-500"
                      />
                      <button
                        onClick={handleTwitchToggle}
                        disabled={twConnecting}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${
                          twitchConnected ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-purple-600 hover:bg-purple-500 text-white'
                        }`}
                      >
                        {twConnecting ? 'Proses...' : twitchConnected ? 'Putuskan' : 'Hubungkan'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Shortcut Banner ke Donasi Indonesia */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-950/35 via-[#131620] to-emerald-950/30 border border-amber-500/35 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
                    <Crown className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-white">Saweria, Sociabuzz, Trakteer, BagiBagi, Tako & KaryaKarsa</h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {saweriaConnected ? 'Saweria Terhubung' : 'Siap Integrasi'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Hubungkan Saweria langsung via Stream Key tanpa Ngrok, atau salin Webhook untuk semua web donasi lokal Indonesia.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('donations')}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition shrink-0 cursor-pointer"
                >
                  Buka Panel Donasi Indonesia →
                </button>
              </div>

              <div className="p-4 rounded-xl bg-indigo-950/25 border border-indigo-900/40 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
                <div className="text-xs space-y-1">
                  <div className="font-semibold text-indigo-200">
                    {serverOnline ? 'Status WebSocket Lokal Siap (Port 3333)' : 'Menunggu Koneksi Backend Server...'}
                  </div>
                  <p className="text-slate-400 leading-relaxed">
                    Semua overlay yang Anda salin dari tab <strong>Overlay Hub</strong> terhubung otomatis ke server lokal ini tanpa memerlukan internet tambahan untuk rendering OBS.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 3. LIVE CHAT & DOCK */}
          {activeTab === 'chat' && (
            <div className="h-full max-w-6xl mx-auto flex flex-col lg:flex-row gap-5">
              <div className="flex-1 flex flex-col rounded-2xl bg-[#131620] border border-slate-800 overflow-hidden shadow-xl">
                <div className="p-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-[#0E111A]">
                  <div className="flex items-center gap-1.5">
                    {['all', 'gift', 'chat'].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setChatFilter(tab)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                          chatFilter === tab ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'
                        }`}
                      >
                        {tab === 'all' ? 'Semua Feed' : tab === 'gift' ? 'Gift & Donasi' : 'Chat Saja'}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={simulateIncomingChat}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-semibold hover:bg-emerald-600/30 transition cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Simulasi Chat Masuk</span>
                    </button>
                    <button onClick={handleClearFeed} className="p-1.5 text-slate-400 hover:text-rose-400 transition cursor-pointer" title="Bersihkan Chat">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {pinnedMsg && (
                  <div className="px-4 py-2.5 bg-indigo-950/40 border-b border-indigo-800/40 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <Pin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="text-[11px] font-bold text-amber-300 shrink-0">{pinnedMsg.user}:</span>
                      <span className="text-xs text-slate-200 truncate">{pinnedMsg.text}</span>
                    </div>
                    <button onClick={handleUnpin} className="text-[10px] text-slate-400 hover:text-white shrink-0 cursor-pointer">
                      Lepas Pin
                    </button>
                  </div>
                )}

                <div className="flex-1 p-4 overflow-y-auto space-y-2.5">
                  {chatMessages.filter((m) => chatFilter === 'all' || m.type === chatFilter).length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-12 text-slate-500 text-xs">
                      <MessageSquare className="w-8 h-8 mb-2 opacity-40" />
                      <p>Belum ada pesan masuk. Hubungkan TikTok/YouTube di Dual Engine atau klik "Simulasi Chat Masuk".</p>
                    </div>
                  ) : (
                    chatMessages
                      .filter((m) => chatFilter === 'all' || m.type === chatFilter)
                      .map((msg) => <MemoizedChatRow key={msg.id} msg={msg} onPin={handlePinMessage} />)
                  )}
                </div>

                <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800 bg-[#0E111A] flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Kirim pesan moderator..."
                    className="flex-1 bg-[#0B0D14] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                  <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer">
                    <Send className="w-3.5 h-3.5" />
                    <span>Kirim</span>
                  </button>
                </form>
              </div>

              <div className="w-full lg:w-80 space-y-4 shrink-0 overflow-y-auto pr-0.5">
                {/* PANEL KHUSUS STREAMER 1 MONITOR: JENDELA CHAT MELAYANG ALA TIKTOK STUDIO */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-[#131826] via-[#131620] to-cyan-950/35 border border-cyan-500/40 space-y-3 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-cyan-400" />
                      <span className="text-xs font-extrabold text-white">Chat Melayang (1-Monitor)</span>
                    </div>
                    <span
                      className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                        floatingRuntime.open
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {floatingRuntime.open ? 'AKTIF' : 'OFF'}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 leading-snug">
                    Baca chat &amp; saweran langsung di atas layar game seperti <strong>TikTok LIVE Studio</strong> tanpa perlu monitor kedua.
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleFloatingHudAction('toggle')}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 ${
                        floatingRuntime.open
                          ? 'bg-rose-600 hover:bg-rose-500 text-white'
                          : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20'
                      }`}
                    >
                      <span>{floatingRuntime.open ? '✕ Tutup Kotak' : '🚀 Buka Kotak'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (!floatingRuntime.open) {
                          handleFloatingHudAction('open');
                          setTimeout(() => handleFloatingHudAction('lock'), 180);
                        } else {
                          handleFloatingHudAction('toggle_lock', { locked: !floatingRuntime.locked });
                        }
                      }}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                        floatingRuntime.locked
                          ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                          : 'bg-[#0B0D14] hover:bg-slate-800 border-slate-700 text-slate-200'
                      }`}
                    >
                      {floatingRuntime.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                      <span>{floatingRuntime.locked ? 'Tembus Klik: ON' : 'Kunci Klik'}</span>
                    </button>
                  </div>

                  {/* Posisi Cepat Sudut Layar */}
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold text-slate-400">Pindahkan Cepat ke Sudut Layar:</div>
                    <div className="grid grid-cols-4 gap-1">
                      {[
                        { id: 'top-left', label: '↖ Kiri Atas' },
                        { id: 'top-right', label: '↗ Kanan Atas' },
                        { id: 'bottom-left', label: '↙ Kiri Bwh' },
                        { id: 'bottom-right', label: '↘ Kanan Bwh' }
                      ].map((pos) => {
                        const isSel = (fullConfig?.floatingHud?.positionPreset || floatingRuntime.preset) === pos.id;
                        return (
                          <button
                            key={pos.id}
                            type="button"
                            onClick={() => handleFloatingHudAction('move_preset', { preset: pos.id })}
                            className={`py-1 px-1 rounded-lg text-[10px] font-bold border transition cursor-pointer ${
                              isSel
                                ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                                : 'bg-[#0B0D14] border-slate-800 text-slate-400 hover:text-white'
                            }`}
                          >
                            {pos.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Slider Transparansi & Ukuran Teks */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1 border-t border-slate-800/80">
                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                        <span>Gelap Latar</span>
                        <span className="font-mono text-cyan-300">{fullConfig?.floatingHud?.bgOpacity ?? 55}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="92"
                        step="2"
                        value={fullConfig?.floatingHud?.bgOpacity ?? 55}
                        onChange={(e) =>
                          handleFloatingHudAction(null, {
                            configPatch: { bgOpacity: Number(e.target.value) }
                          })
                        }
                        className="w-full accent-cyan-400 cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                        <span>Ukuran Teks</span>
                        <span className="font-mono text-cyan-300">{fullConfig?.floatingHud?.fontSize ?? 13}px</span>
                      </div>
                      <input
                        type="range"
                        min="11"
                        max="18"
                        step="1"
                        value={fullConfig?.floatingHud?.fontSize ?? 13}
                        onChange={(e) =>
                          handleFloatingHudAction(null, {
                            configPatch: { fontSize: Number(e.target.value) }
                          })
                        }
                        className="w-full accent-cyan-400 cursor-pointer"
                      />
                    </div>
                  </div>

                  <PlatformTogglePills
                    platforms={fullConfig?.floatingHud?.platforms}
                    onChange={(nextPlats) =>
                      handleFloatingHudAction(null, {
                        configPatch: { platforms: nextPlats }
                      })
                    }
                    includeDonation={true}
                    compact={true}
                    label="Tampil:"
                  />

                  <p className="text-[10px] text-slate-400 bg-black/30 rounded-lg p-2 border border-white/5 leading-relaxed">
                    💡 <strong>Tips Main Game:</strong> Gunakan mode layar game <strong>Borderless Windowed</strong>. Saat terkunci, arahkan mouse ke gembok pojok kanan atas kotak chat untuk membuka kunci tanpa <em>Alt+Tab</em>!
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#131620] border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Volume2 className="w-4 h-4 text-cyan-400" />
                      <span className="text-xs font-bold text-white">Voice Over TTS</span>
                    </div>
                    <button
                      onClick={() => setIsTTSActive(!isTTSActive)}
                      className={`w-9 h-5 rounded-full p-0.5 transition cursor-pointer ${isTTSActive ? 'bg-cyan-500' : 'bg-slate-800'}`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-white transition transform ${isTTSActive ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                  <select
                    value={selectedVoice}
                    onChange={(e) => setSelectedVoice(e.target.value)}
                    className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                  >
                    <option>Gadis (Wanita Lembut)</option>
                    <option>Bima (Pria Berwibawa)</option>
                    <option>Robot Cyber AI</option>
                    <option>Anime Kawaii Voice</option>
                  </select>
                  <PlatformTogglePills
                    platforms={fullConfig?.ttsSettings?.platforms}
                    onChange={(nextPlats) =>
                      handleSavePartialConfig({
                        ttsSettings: {
                          ...(fullConfig?.ttsSettings || {}),
                          enabled: isTTSActive,
                          voice: selectedVoice,
                          platforms: nextPlats
                        }
                      })
                    }
                    includeDonation={true}
                    compact={true}
                    label="Baca:"
                  />
                  <button
                    onClick={() => {
                      speakText('Halo streamer! Ini adalah contoh suara Text To Speech dari Vexora Stream.', true);
                      triggerSimulatedAlert('Uji Suara TTS', `Suara ${selectedVoice} aktif membacakan komentar penonton.`);
                    }}
                    className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-semibold transition cursor-pointer"
                  >
                    Test Suara TTS
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-[#131620] border border-slate-800 space-y-2.5">
                  <div className="text-xs font-bold text-white">OBS Custom Browser Dock</div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Pasang feed chat gabungan ini langsung ke dalam panel samping OBS Studio Anda:
                  </p>
                  <button
                    onClick={() => handleCopy(`${OBS_BASE_URL}/dock`, 'dock_copy')}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedId === 'dock_copy' ? 'Link Dock Tersalin!' : 'Salin URL Dock OBS'}</span>
                  </button>
                </div>

                {/* Shortcut Card ke Full Customizer Chat */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-[#131620] to-emerald-950/25 border border-emerald-500/35 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">Chat Overlay OBS (Polos / Custom)</span>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      PRO STREAM
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Ingin tampilan chat polos transparan tanpa kotak seperti stream besar, atau kustomisasi font, ukuran, warna & outline penuh?
                  </p>
                  <button
                    onClick={() => {
                      const w = widgets.find((x) => x.id === 'chat_box');
                      if (w) openCustomizeModal(w);
                    }}
                    className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Buka Full Customizer Chat</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 4. SUARA & MEDIA ALERT */}
          {activeTab === 'sounds' && (
            <SoundsAndMediaPanel
              backendUrl={BACKEND_URL}
              soundAlerts={fullConfig?.soundAlerts || DEFAULT_SOUND_ALERTS}
              alertMedia={fullConfig?.alertMedia}
              followSubSources={fullConfig?.followSubSources}
              customUploads={fullConfig?.customUploads}
              onSaveConfig={handleSavePartialConfig}
              onNotify={triggerSimulatedAlert}
            />
          )}

          {/* 5. DONASI INDONESIA */}
          {activeTab === 'donations' && (
            <IndonesianDonationsPanel
              backendUrl={BACKEND_URL}
              obsBaseUrl={OBS_BASE_URL}
              saweriaConnected={saweriaConnected}
              totalDonationsIdr={totalDonationsIdr}
              donationsConfig={fullConfig?.donations}
              copiedId={copiedId}
              onCopy={handleCopy}
              onSaveConfig={handleSavePartialConfig}
              onNotify={triggerSimulatedAlert}
            />
          )}

          {/* 6. MULTI GIFT & RULES */}
          {activeTab === 'rules' && (
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <h2 className="text-lg font-bold text-white">Multi Gift & Video Reaction</h2>
                  <p className="text-xs text-slate-400">Putar video animasi WebM/MP4/GIF & efek suara sesuai antrean saat menerima gift atau donasi tertentu.</p>
                </div>
                <button
                  onClick={() => setShowAddRuleForm(!showAddRuleForm)}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{showAddRuleForm ? 'Tutup Form' : 'Tambah Aturan Baru'}</span>
                </button>
              </div>

              {showAddRuleForm && (
                <form onSubmit={handleAddRule} className="p-5 rounded-2xl bg-[#131620] border border-indigo-500/40 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Nama Aturan</label>
                      <input
                        type="text"
                        required
                        value={newRule.name}
                        onChange={(e) => setNewRule({ ...newRule, name: e.target.value })}
                        placeholder="Contoh: Galaxy Whale / Saweria Sultan"
                        className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Pemicu Gift / Donasi (*, superchat, saweria, trakteer, dll)</label>
                      <input
                        type="text"
                        required
                        value={newRule.giftTrigger}
                        onChange={(e) => setNewRule({ ...newRule, giftTrigger: e.target.value })}
                        placeholder="Rose / Paus / saweria / sociabuzz / *"
                        className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Minimal Koin</label>
                      <input
                        type="number"
                        min="1"
                        value={newRule.minCoins}
                        onChange={(e) => setNewRule({ ...newRule, minCoins: Number(e.target.value) || 1 })}
                        className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Efek Suara</label>
                      <select
                        value={newRule.soundEffect}
                        onChange={(e) => setNewRule({ ...newRule, soundEffect: e.target.value })}
                        className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        <optgroup label="Preset Bawaan">
                          {SYNTH_PRESETS.map((p) => (
                            <option key={p.id} value={p.id}>{p.label}</option>
                          ))}
                        </optgroup>
                        {(fullConfig?.customUploads?.sounds || []).length > 0 && (
                          <optgroup label="Sound Upload Sendiri">
                            {fullConfig.customUploads.sounds.map((s) => (
                              <option key={s.id} value={s.url}>🔊 {s.name}</option>
                            ))}
                          </optgroup>
                        )}
                      </select>
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="block text-[11px] text-slate-400">Mode Tampilan Visual Rule</label>
                        <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#090B10] border border-slate-800">
                          <button
                            type="button"
                            onClick={() => setNewRule({ ...newRule, showMedia: true })}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold transition cursor-pointer ${
                              newRule.showMedia !== false ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            🎬 Pakai GIF/Video
                          </button>
                          <button
                            type="button"
                            onClick={() => setNewRule({ ...newRule, showMedia: false })}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold transition cursor-pointer ${
                              newRule.showMedia === false ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                            }`}
                          >
                            📝 Hanya Teks (Matikan GIF)
                          </button>
                        </div>
                      </div>
                      {newRule.showMedia !== false ? (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newRule.mediaUrl}
                            onChange={(e) => setNewRule({ ...newRule, mediaUrl: e.target.value })}
                            placeholder="https://media.giphy.com/... atau upload dari PC"
                            className="flex-1 bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                          />
                          <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600/25 hover:bg-indigo-600/40 text-indigo-200 border border-indigo-500/40 text-xs font-semibold transition shrink-0 cursor-pointer">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{uploadingRuleMedia ? 'Uploading...' : 'Upload GIF/Video'}</span>
                            <input type="file" accept=".gif,.webm,.mp4,.webp,.png" onChange={handleUploadRuleMediaFile} className="hidden" />
                          </label>
                        </div>
                      ) : (
                        <div className="p-2 rounded-xl bg-emerald-950/25 border border-emerald-500/30 text-[11px] text-emerald-300">
                          ✅ GIF/Video dimatikan untuk rule ini — hanya menampilkan <strong>Teks Alert + Suara</strong> di OBS.
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Teks Alert / TTS ({'{user}'}, {'{count}'}, {'{gift}'}, {'{amount}'})</label>
                    <input
                      type="text"
                      value={newRule.alertText}
                      onChange={(e) => setNewRule({ ...newRule, alertText: e.target.value })}
                      className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button type="button" onClick={() => setShowAddRuleForm(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300 cursor-pointer">Batal</button>
                    <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white cursor-pointer">Simpan Aturan</button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {giftRules.map((rule) => {
                  const mediaSrc = rule.raw?.mediaUrl?.startsWith('/uploads/')
                    ? `${BACKEND_URL || OBS_BASE_URL}${rule.raw.mediaUrl}`
                    : rule.raw?.mediaUrl;
                  const isVid = /\.(webm|mp4|mov)(\?.*)?$/i.test(mediaSrc || '');
                  return (
                    <div key={rule.id} className="p-5 rounded-2xl bg-[#131620] border border-slate-800 space-y-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-sm font-bold text-white">{rule.name}</h3>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            {rule.trigger}
                          </span>
                        </div>
                        <div className="aspect-video rounded-xl bg-[#0B0D14] border border-slate-800 flex items-center justify-center overflow-hidden relative">
                          {rule.showMedia === false ? (
                            <div className="text-center p-3 space-y-1">
                              <span className="text-xl">📝</span>
                              <div className="text-[11px] font-bold text-emerald-300">Mode Hanya Teks (GIF Mati)</div>
                              <div className="text-[10px] text-slate-500">Hanya teks & suara tanpa animasi GIF</div>
                            </div>
                          ) : mediaSrc ? (
                            isVid ? (
                              <video src={mediaSrc} autoPlay loop muted playsInline className="w-full h-full object-contain" />
                            ) : (
                              <img src={mediaSrc} alt={rule.name} className="w-full h-full object-contain" />
                            )
                          ) : (
                            <div className="text-center p-3 space-y-1">
                              <Film className="w-6 h-6 text-indigo-400 mx-auto" />
                              <div className="text-[11px] font-medium text-slate-300">{rule.file}</div>
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await fetch(`${BACKEND_URL}/api/rules/update`, {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ id: rule.id, rule: { showMedia: rule.showMedia === false } })
                                });
                              } catch (_) {}
                            }}
                            title="Klik untuk menyalakan / mematikan GIF pada aturan ini"
                            className={`absolute bottom-2 right-2 px-2 py-1 rounded-lg text-[10px] font-bold border transition cursor-pointer ${
                              rule.showMedia === false
                                ? 'bg-emerald-600/90 border-emerald-400 text-white'
                                : 'bg-black/75 hover:bg-slate-800 border-slate-700 text-slate-200'
                            }`}
                          >
                            {rule.showMedia === false ? '📝 Hanya Teks' : '🎬 GIF: ON'}
                          </button>
                        </div>
                        <div className="mt-3 space-y-2">
                          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300">
                            <span className="flex items-center gap-1.5">
                              <Music className="w-3.5 h-3.5 text-pink-400" />
                              <span>SFX: <strong className="text-white">{rule.sfx}</strong></span>
                            </span>
                            <PlatformTogglePills
                              platforms={rule.raw?.platforms}
                              onChange={async (nextPlats) => {
                                try {
                                  await fetch(`${BACKEND_URL}/api/rules/update`, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ id: rule.id, rule: { platforms: nextPlats } })
                                  });
                                } catch (_) {}
                              }}
                              includeDonation={true}
                              compact={true}
                            />
                          </div>
                          <div className="p-2.5 rounded-xl bg-[#0B0D14] border border-slate-800 text-[11px] text-slate-400 italic">"{rule.tts}"</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-3 border-t border-slate-800">
                        <button onClick={() => handleTestRule(rule)} className="flex-1 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 rounded-xl text-xs font-semibold transition cursor-pointer">
                          Test Rule
                        </button>
                        <button onClick={() => handleDeleteRule(rule.id)} className="p-2 rounded-xl bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 transition cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 7. GOALS & 3 LEADERBOARDS MANDIRI */}
          {activeTab === 'goals' && (
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-800">
                <div>
                  <h2 className="text-lg font-bold text-white">Target Live Stream & 3 Leaderboard Mandiri</h2>
                  <p className="text-xs text-slate-400">
                    Dipisahkan murni antara <strong>Gift Koin (🪙)</strong>, <strong>Donasi Saweran (Rp)</strong>, dan <strong>Tap-Tap Likes (❤️)</strong> dengan pilihan Top 3, 5, atau 10.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#131620] border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400 px-2">Tampilkan:</span>
                    {[3, 5, 10].map((lim) => (
                      <button
                        key={lim}
                        onClick={() => handleChangeStudioLbLimit(lim)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                          studioLbLimit === lim ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Top {lim}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => handleResetLeaderboard('all')}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/50 border border-rose-800/50 text-rose-300 text-xs font-semibold transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Reset Semua</span>
                  </button>
                </div>
              </div>

              {/* 3 Goal Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Gift Coins */}
                <div className="p-4 rounded-2xl bg-[#131620] border border-slate-800 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Gift className="w-4 h-4 text-amber-400" /> Target Koin Gift (🪙)
                    </span>
                    <span className="text-[11px] font-mono font-bold text-amber-400">
                      {coinCurrent.toLocaleString('id-ID')} / {coinGoal.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="w-full bg-[#0B0D14] h-2.5 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="bg-gradient-to-r from-amber-500 to-yellow-400 h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (coinCurrent / Math.max(1, coinGoal)) * 100)}%` }}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={coinGoal}
                      onChange={(e) => setCoinGoal(Number(e.target.value) || 100)}
                      className="flex-1 bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-mono"
                    />
                    <button onClick={() => handleUpdateGoal('giftGoal', coinGoal)} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition cursor-pointer">
                      Simpan
                    </button>
                  </div>
                </div>

                {/* Donasi Saweran Rp */}
                <div className="p-4 rounded-2xl bg-[#131620] border border-slate-800 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Crown className="w-4 h-4 text-emerald-400" /> Target Donasi Saweran (Rp)
                    </span>
                    <span className="text-[11px] font-mono font-bold text-emerald-400">
                      Rp {donationCurrent.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="w-full bg-[#0B0D14] h-2.5 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (donationCurrent / Math.max(1, donationGoal)) * 100)}%` }}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="10000"
                      value={donationGoal}
                      onChange={(e) => setDonationGoal(Number(e.target.value) || 50000)}
                      className="flex-1 bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-mono"
                    />
                    <button onClick={() => handleUpdateGoal('donationGoal', donationGoal)} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition cursor-pointer">
                      Simpan
                    </button>
                  </div>
                </div>

                {/* Likes */}
                <div className="p-4 rounded-2xl bg-[#131620] border border-slate-800 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Heart className="w-4 h-4 text-pink-500 fill-pink-500/30" /> Target Likes (❤️)
                    </span>
                    <span className="text-[11px] font-mono font-bold text-pink-400">
                      {likeCurrent.toLocaleString('id-ID')} / {likeGoal.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="w-full bg-[#0B0D14] h-2.5 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="bg-gradient-to-r from-pink-600 to-rose-400 h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (likeCurrent / Math.max(1, likeGoal)) * 100)}%` }}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={likeGoal}
                      onChange={(e) => setLikeGoal(Number(e.target.value) || 1000)}
                      className="flex-1 bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-mono"
                    />
                    <button onClick={() => handleUpdateGoal('likeGoal', likeGoal)} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition cursor-pointer">
                      Simpan
                    </button>
                  </div>
                </div>
              </div>

              {/* 3 Independent Leaderboards */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* 1. Top Sultan Gift */}
                <div className="p-5 rounded-2xl bg-[#131620] border border-amber-500/30 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <span className="text-xs font-extrabold text-white flex items-center gap-2">
                      <Crown className="w-4 h-4 text-amber-400" />
                      Top {studioLbLimit} Sultan Gift (Coins)
                    </span>
                    <button onClick={() => handleResetLeaderboard('gifts')} className="text-[10px] text-slate-400 hover:text-rose-400 transition cursor-pointer">
                      Reset
                    </button>
                  </div>
                  {(leaderboard.topGifters || []).slice(0, studioLbLimit).length === 0 ? (
                    <p className="text-xs text-slate-500 py-6 text-center">Belum ada penyumbang Gift Koin di sesi ini.</p>
                  ) : (
                    (leaderboard.topGifters || []).slice(0, studioLbLimit).map((g, idx) => (
                      <div key={g.username || idx} className="flex items-center justify-between p-2.5 rounded-xl bg-[#0B0D14] border border-slate-800/80 text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0 ${idx === 0 ? 'bg-amber-400 text-black' : idx === 1 ? 'bg-slate-300 text-slate-900' : idx === 2 ? 'bg-amber-700 text-white' : 'bg-slate-800 text-slate-300'}`}>
                            #{idx + 1}
                          </span>
                          <span className="font-semibold text-white truncate">{g.nickname || g.username}</span>
                        </div>
                        <span className="font-mono font-bold text-amber-300 shrink-0">{Number(g.diamonds || 0).toLocaleString('id-ID')} 🪙</span>
                      </div>
                    ))
                  )}
                </div>

                {/* 2. Top Donatur Saweran Rp */}
                <div className="p-5 rounded-2xl bg-[#131620] border border-emerald-500/30 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <span className="text-xs font-extrabold text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-400" />
                      Top {studioLbLimit} Donatur Saweran (Rp)
                    </span>
                    <button onClick={() => handleResetLeaderboard('donations')} className="text-[10px] text-slate-400 hover:text-rose-400 transition cursor-pointer">
                      Reset
                    </button>
                  </div>
                  {(leaderboard.topDonors || []).slice(0, studioLbLimit).length === 0 ? (
                    <p className="text-xs text-slate-500 py-6 text-center">Belum ada saweran Saweria/Sociabuzz/dll di sesi ini.</p>
                  ) : (
                    (leaderboard.topDonors || []).slice(0, studioLbLimit).map((d, idx) => (
                      <div key={d.username || idx} className="flex items-center justify-between p-2.5 rounded-xl bg-[#0B0D14] border border-slate-800/80 text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0 ${idx === 0 ? 'bg-emerald-400 text-slate-950' : idx === 1 ? 'bg-slate-300 text-slate-900' : idx === 2 ? 'bg-amber-700 text-white' : 'bg-slate-800 text-slate-300'}`}>
                            #{idx + 1}
                          </span>
                          <span className="font-semibold text-white truncate">{d.nickname || d.username}</span>
                        </div>
                        <span className="font-mono font-bold text-emerald-300 shrink-0">Rp {Number(d.amountIdr || 0).toLocaleString('id-ID')}</span>
                      </div>
                    ))
                  )}
                </div>

                {/* 3. Top Pengetuk Layar Likes */}
                <div className="p-5 rounded-2xl bg-[#131620] border border-pink-500/30 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <span className="text-xs font-extrabold text-white flex items-center gap-2">
                      <Heart className="w-4 h-4 text-rose-400" />
                      Top {studioLbLimit} Pengetuk Layar (Likes)
                    </span>
                    <button onClick={() => handleResetLeaderboard('likes')} className="text-[10px] text-slate-400 hover:text-rose-400 transition cursor-pointer">
                      Reset
                    </button>
                  </div>
                  {(leaderboard.topLikers || []).slice(0, studioLbLimit).length === 0 ? (
                    <p className="text-xs text-slate-500 py-6 text-center">Belum ada statistik tap-tap like di sesi ini.</p>
                  ) : (
                    (leaderboard.topLikers || []).slice(0, studioLbLimit).map((l, idx) => (
                      <div key={l.username || idx} className="flex items-center justify-between p-2.5 rounded-xl bg-[#0B0D14] border border-slate-800/80 text-xs">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] shrink-0 ${idx === 0 ? 'bg-pink-500 text-white' : idx === 1 ? 'bg-slate-300 text-slate-900' : idx === 2 ? 'bg-amber-700 text-white' : 'bg-slate-800 text-slate-300'}`}>
                            #{idx + 1}
                          </span>
                          <span className="font-semibold text-white truncate">{l.nickname || l.username}</span>
                        </div>
                        <span className="font-mono font-bold text-pink-300 shrink-0">{Number(l.likes || 0).toLocaleString('id-ID')} ❤️</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 8. COMMANDS & MODERASI */}
          {activeTab === 'moderation' && (
            <div className="max-w-5xl mx-auto space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <h2 className="text-lg font-bold text-white">Custom Commands & Moderasi</h2>
                  <p className="text-xs text-slate-400">Atur respon bot otomatis dan filter kata kasar sebelum tampil di OBS.</p>
                </div>
                <button
                  onClick={() => setShowAddCmdForm(!showAddCmdForm)}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{showAddCmdForm ? 'Tutup Form' : 'Tambah Command'}</span>
                </button>
              </div>

              {showAddCmdForm && (
                <form onSubmit={handleAddCommand} className="p-4 rounded-2xl bg-[#131620] border border-indigo-500/40 grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Trigger (!perintah)</label>
                    <input type="text" required value={newCmd.trigger} onChange={(e) => setNewCmd({ ...newCmd, trigger: e.target.value })} placeholder="!mabar" className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Cooldown (Detik)</label>
                    <input type="number" min="1" value={newCmd.cooldownSec} onChange={(e) => setNewCmd({ ...newCmd, cooldownSec: Number(e.target.value) || 5 })} className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Pesan Balasan Banner</label>
                    <input type="text" required value={newCmd.response} onChange={(e) => setNewCmd({ ...newCmd, response: e.target.value })} placeholder="ID Mabar MLBB: 1234567" className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white" />
                  </div>
                  <button type="submit" className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition cursor-pointer">
                    Simpan Command
                  </button>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {commands.map((c) => (
                  <div key={c.id} className="p-4 rounded-2xl bg-[#131620] border border-slate-800 space-y-2.5 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-300 font-mono text-xs font-bold">{c.cmd}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-400">Cooldown: {c.cooldown}</span>
                          <button onClick={() => handleDeleteCommand(c.id)} className="p-1 text-slate-500 hover:text-rose-400 transition cursor-pointer" title="Hapus Command">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">"{c.reply}"</p>
                      <div className="pt-1">
                        <PlatformTogglePills
                          platforms={c.raw?.platforms}
                          onChange={async (nextPlats) => {
                            try {
                              await fetch(`${BACKEND_URL}/api/commands/update`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ id: c.id, command: { platforms: nextPlats } })
                              });
                            } catch (_) {}
                          }}
                          includeDonation={false}
                          compact={true}
                          label="Aktif di:"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-2xl bg-[#131620] border border-slate-800 space-y-3">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Daftar Kata Diblokir (Auto-Censor ***)</h3>
                <textarea value={bannedWordsText} onChange={(e) => setBannedWordsText(e.target.value)} rows={2} className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono" />
                <button onClick={handleSaveModeration} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition cursor-pointer">
                  Simpan Filter Kata
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ===================== 4. MODAL KUSTOMISASI SPLIT-VIEW (2 KOLOM RAPI) ===================== */}
      {activeCustomWidget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 md:p-6">
          <div className="w-full max-w-5xl h-[86vh] max-h-[720px] rounded-3xl bg-[#0F121B] border border-slate-800 shadow-[0_25px_70px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="h-14 px-6 border-b border-slate-800/90 bg-[#131622] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <Sliders className="w-4 h-4 text-indigo-400" />
                <span className="text-sm font-bold text-white">Kustomisasi Tema Overlay</span>
                <span className="text-xs text-slate-500">•</span>
                <span className="text-xs font-semibold text-indigo-400">{activeCustomWidget.name}</span>
              </div>
              <button
                onClick={() => setCustomizingWidgetId(null)}
                className="w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal 2-Column Split Body */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              {/* PANEL KIRI */}
              <div className="w-full md:w-88 lg:w-96 border-r border-slate-800/90 bg-[#0E111A] p-5 flex flex-col justify-between overflow-y-auto shrink-0">
                <div className="space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 shrink-0">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-white tracking-tight">
                        Vexora {activeCustomWidget.name.split(' ')[0]} Theme
                      </h3>
                      <p className="text-[11px] text-slate-400">Pilih gaya visual untuk OBS Browser Source</p>
                    </div>
                  </div>

                  {activeCustomWidget.id === 'chat_box' ? (
                    <ChatCustomLeftPanel
                      classicThemes={CHAT_EXCLUSIVE_THEMES}
                      modalTheme={modalTheme}
                      setModalTheme={setModalTheme}
                      chatCustom={chatCustom}
                      setChatCustom={setChatCustom}
                      onTriggerPreview={() => setPreviewTriggerKey((prev) => prev + 1)}
                    />
                  ) : activeCustomWidget.id === 'gift_alert' || activeCustomWidget.id === 'follow_alert' ? (
                    <AlertCustomLeftPanel
                      widgetId={activeCustomWidget.id}
                      classicThemes={getThemesForWidget(activeCustomWidget.id)}
                      modalTheme={modalTheme}
                      setModalTheme={setModalTheme}
                      alertCustom={activeCustomWidget.id === 'follow_alert' ? followAlertCustom : giftAlertCustom}
                      setAlertCustom={activeCustomWidget.id === 'follow_alert' ? setFollowAlertCustom : setGiftAlertCustom}
                      onTriggerPreview={() => setPreviewTriggerKey((prev) => prev + 1)}
                    />
                  ) : (
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">1. Pilih Gaya Tema</label>
                      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                        {getThemesForWidget(activeCustomWidget.id).map((theme) => {
                          const isSelected = modalTheme === theme.id;
                          return (
                            <button
                              key={theme.id}
                              onClick={() => {
                                setModalTheme(theme.id);
                                setPreviewTriggerKey((prev) => prev + 1);
                              }}
                              className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                                isSelected
                                  ? 'bg-indigo-950/50 border-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.18)]'
                                  : 'bg-[#141824] border-slate-800/90 hover:border-slate-700'
                              }`}
                            >
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className={`text-sm font-bold ${isSelected ? 'text-white' : 'text-slate-200'}`}>{theme.name}</span>
                                  <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">{theme.badge}</span>
                                </div>
                                <div className="text-[11px] text-slate-400 mt-0.5">{theme.subtitle}</div>
                              </div>
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center border ${isSelected ? 'border-indigo-400 bg-indigo-500 text-white' : 'border-slate-700'}`}>
                                {isSelected && <Check className="w-3 h-3" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Parameter Tambahan: Top 3/5/10, Skala & Animasi */}
                  <div className="space-y-3 pt-2 border-t border-slate-800/80">
                    {['gift_rank', 'donation_rank', 'like_rank'].includes(activeCustomWidget.id) && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">Jumlah Peringkat Tampil di OBS</label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[3, 5, 10].map((lim) => (
                            <button
                              key={lim}
                              type="button"
                              onClick={() => {
                                setModalTopLimit(lim);
                                setPreviewTriggerKey((prev) => prev + 1);
                              }}
                              className={`py-2 px-2 rounded-lg text-xs font-bold border transition cursor-pointer ${
                                modalTopLimit === lim
                                  ? 'bg-amber-500/25 border-amber-400 text-amber-200 shadow'
                                  : 'bg-[#141824] border-slate-800 text-slate-400 hover:text-slate-200'
                              }`}
                            >
                              Top {lim}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-slate-300">Ukuran Skala Overlay</span>
                        <span className="font-mono font-bold text-indigo-400">{modalScale}%</span>
                      </div>
                      <input
                        type="range"
                        min="70"
                        max="140"
                        step="5"
                        value={modalScale}
                        onChange={(e) => setModalScale(Number(e.target.value))}
                        className="w-full accent-indigo-500 cursor-pointer"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">Animasi Masuk</label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {ANIMATION_PRESETS.map((anim) => (
                          <button
                            key={anim.id}
                            onClick={() => {
                              setModalAnimation(anim.id);
                              setPreviewTriggerKey((prev) => prev + 1);
                            }}
                            className={`py-1.5 px-2 rounded-lg text-[10px] font-semibold border transition cursor-pointer ${
                              modalAnimation === anim.id
                                ? 'bg-indigo-600/25 border-indigo-500 text-indigo-200'
                                : 'bg-[#141824] border-slate-800 text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            {anim.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-800 space-y-2.5">
                  <div className="p-2.5 rounded-xl bg-[#090B10] border border-slate-800/90">
                    <div className="text-[10px] text-slate-400 font-semibold mb-0.5">URL Browser Source OBS:</div>
                    <div className="text-[11px] font-mono text-cyan-400 truncate select-all">
                      {getDynamicObsUrl(activeCustomWidget)}
                    </div>
                  </div>

                  <button
                    onClick={handleApplyAndCopyModal}
                    className={`w-full py-3 px-4 rounded-xl font-bold text-xs text-white flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${
                      modalCopied
                        ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/25'
                        : 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 shadow-indigo-600/30'
                    }`}
                  >
                    {modalCopied ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Tersalin! Siap Paste di OBS</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Apply & Copy Link OBS</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* PANEL KANAN: KANVAS LIVE PREVIEW INTERAKTIF (TERMASUK ☀️ SIANG TERANG) */}
              <div
                className={`flex-1 relative flex flex-col justify-between overflow-hidden transition-colors duration-300 ${
                  previewBg === 'greenscreen'
                    ? 'bg-[#00B140]'
                    : previewBg === 'daylight'
                      ? 'bg-gradient-to-br from-sky-200 via-amber-100 to-white'
                      : previewBg === 'game'
                        ? 'bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900'
                        : 'bg-[#090B10]'
                }`}
                style={
                  previewBg === 'grid'
                    ? { backgroundImage: 'radial-gradient(#262D40 1.2px, transparent 1.2px)', backgroundSize: '22px 22px' }
                    : undefined
                }
              >
                <div className="p-4 flex flex-wrap items-center justify-between gap-2 z-10">
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/60 backdrop-blur-md border border-white/10">
                    <button
                      onClick={() => setPreviewBg('grid')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                        previewBg === 'grid' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Dark Grid
                    </button>
                    <button
                      onClick={() => setPreviewBg('daylight')}
                      title="Uji keterbacaan outline teks pada background game siang terang"
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                        previewBg === 'daylight' ? 'bg-amber-400 text-slate-950 shadow' : 'text-amber-300 hover:text-white'
                      }`}
                    >
                      ☀️ Siang Terang
                    </button>
                    <button
                      onClick={() => setPreviewBg('game')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                        previewBg === 'game' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Game Scene
                    </button>
                    <button
                      onClick={() => setPreviewBg('greenscreen')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                        previewBg === 'greenscreen' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Green Screen
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setAutoLoopPreview(!autoLoopPreview)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl backdrop-blur-md border text-xs font-semibold transition cursor-pointer ${
                        autoLoopPreview
                          ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
                          : 'bg-black/70 border-white/15 text-slate-300 hover:text-white'
                      }`}
                    >
                      <Repeat className={`w-3.5 h-3.5 ${autoLoopPreview ? 'animate-spin' : ''}`} style={autoLoopPreview ? { animationDuration: '4s' } : undefined} />
                      <span>{autoLoopPreview ? 'Auto-Loop: ON' : 'Auto-Loop: OFF'}</span>
                    </button>

                    <button
                      onClick={handleManualPreviewTrigger}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/90 hover:bg-indigo-500 backdrop-blur-md border border-indigo-400/40 text-xs font-semibold text-white shadow-lg transition cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Trigger Event</span>
                    </button>

                    <button
                      onClick={() => {
                        handleManualPreviewTrigger();
                        handleTestOverlayInObs(activeCustomWidget, modalTheme, modalAnimation, modalScale);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/95 hover:bg-emerald-500 backdrop-blur-md border border-emerald-400/40 text-xs font-bold text-white shadow-lg transition cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Test di OBS</span>
                    </button>
                  </div>
                </div>

                <div className="flex-1 flex items-center justify-center p-6 relative overflow-hidden">
                  {previewBg === 'game' && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                      <Monitor className="w-64 h-64 text-indigo-300" />
                    </div>
                  )}
                  {renderLiveWidgetPreview()}
                </div>

                <div className="px-5 py-3 bg-black/50 backdrop-blur-md border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Live Preview Rendering Engine • 60 FPS</span>
                  </div>
                  <div>
                    Recommended OBS Size: <strong className="text-slate-200 font-mono">{activeCustomWidget.recommendedRes}</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== FLOATING TOAST ===================== */}
      {activeAlertToast && (
        <div className="fixed bottom-6 right-6 z-50 transition-all duration-300">
          <div className="p-4 rounded-2xl bg-[#131622] border border-indigo-500/50 shadow-2xl shadow-indigo-500/20 flex items-center gap-3 max-w-sm">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">{activeAlertToast.title}</div>
              <div className="text-[11px] text-indigo-200 mt-0.5">{activeAlertToast.subtitle}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
