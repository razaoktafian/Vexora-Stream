import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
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
  Eye,
  X,
  Sliders,
  Pin,
  Terminal,
  Monitor,
  Palette,
  RefreshCw,
  Crown,
  CheckCircle2,
  Repeat,
  AudioWaveform,
  Star,
  Cpu,
  Headphones,
  Upload,
  Clock
} from 'lucide-react';
import { TopMetricsTicker, ChatMessageItem, WidgetCard, PlatformTogglePills } from './components/MemoizedUI';
import {
  BUILTIN_SOUND_PRESETS,
  playStudioSoundSource,
  uploadLocalAsset,
  resolveBackendAssetUrl,
  isVideoMediaUrl,
  SoundAndMediaPanel,
  IndonesianDonationsPanel
} from './components/SoundAndDonationsHub';
import {
  DEFAULT_CHAT_CUSTOM,
  CHAT_STYLE_PRESETS,
  ChatCustomizerSidebarControls,
  ChatCustomLiveStage
} from './components/ChatOverlayCustomizer';

// Deteksi URL Backend Server (Otomatis untuk Browser :3333, Vite dev, maupun Tauri Native App)
const BACKEND_URL =
  typeof window !== 'undefined' &&
    (window.location.port === '3333' || window.location.origin.includes(':3333'))
    ? ''
    : 'http://localhost:3333';

const OBS_BASE_URL = 'http://localhost:3333';

// Custom CSS Keyframes untuk Live Preview Animations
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
  @keyframes spinSlow {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  @keyframes pinCountdown {
    0% { width: 100%; }
    100% { width: 0%; }
  }

  @keyframes popUpEntrance {
    0% { transform: scale(0.4) translateY(36px); opacity: 0; }
    60% { transform: scale(1.08) translateY(-4px); opacity: 1; }
    85% { transform: scale(0.97) translateY(1px); }
    100% { transform: scale(1) translateY(0); opacity: 1; }
  }

  .anim-spring-island { animation: islandExpand 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
  .anim-popup-bounce { animation: popUpEntrance 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
  .anim-elastic-bounce { animation: elasticBounce 0.65s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
  .anim-cyber-slide { animation: cyberSlide 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  .anim-neon-glitch { animation: neonGlitch 0.45s steps(2, end) forwards; }
  .anim-floating-glass { animation: floatingGlass 0.55s ease-out forwards; }
  .anim-idle-bob { animation: idleBob 3s ease-in-out infinite; }
  .anim-spin-slow { animation: spinSlow 10s linear infinite; }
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
`;

// Daftar Tema Visual yang tersedia untuk Kustomisasi
const OVERLAY_THEMES = [
  {
    id: 'dynamic-island',
    name: 'Dynamic Island',
    subtitle: 'iOS UI Capsule Spring',
    badge: 'Populer'
  },
  {
    id: 'popup-card',
    name: 'Dynamic Pop-Up',
    subtitle: 'Floating Pop-Up 1 Per 1 (Anti-Timpa)',
    badge: 'Trending'
  },
  {
    id: 'cyber-purple',
    name: 'Gaming Cyber',
    subtitle: 'Neon Purple & Scanline',
    badge: 'Pro'
  },
  {
    id: 'frosted-glass',
    name: 'Minimalist Glass',
    subtitle: 'Apple Frosted Blur UI',
    badge: 'Clean'
  },
  {
    id: 'arcade-8bit',
    name: 'Special Roblox / 8-Bit',
    subtitle: 'Retro Blocky Game Style',
    badge: 'Game'
  },
  {
    id: 'royal-gold',
    name: 'Royal Sultan Gold',
    subtitle: 'Luxury VIP Gold Border',
    badge: 'VIP'
  },
  {
    id: 'viewer-visits',
    name: 'Total View & Mampir',
    subtitle: 'Hitung Total Penonton yang Masuk TikTok',
    badge: 'Analytics'
  }
];

// Preset Animasi Masuk
const ANIMATION_PRESETS = [
  { id: 'spring-island', label: 'Spring Island' },
  { id: 'popup-bounce', label: 'Pop-Up Bounce' },
  { id: 'elastic-bounce', label: 'Elastic Bounce' },
  { id: 'cyber-slide', label: 'Cyber Slide' },
  { id: 'neon-glitch', label: 'Neon Glitch' },
  { id: 'floating-glass', label: 'Floating Glass' }
];

// Pool Simulasi Chat untuk Live Preview
const PREVIEW_CHAT_POOL = [
  { user: 'Budi_Santoso', level: 'Lv.25', platform: 'TT', platKey: 'tiktok', msg: 'Halo bang! Desain Dynamic Island-nya keren banget! 🔥', badgeColor: 'bg-indigo-600' },
  { user: 'Clarissa_22', level: 'Lv.18', platform: 'TT', platKey: 'tiktok', msg: 'Semangat live-nya kak, udah aku tap-tap layar ❤️', badgeColor: 'bg-pink-600' },
  { user: 'Sultan_Reza', level: 'VIP', platform: 'YT', platKey: 'youtube', msg: 'Super Chat Rp 50.000 — Gas terus sampai Mythic!', badgeColor: 'bg-amber-500 text-black', isSuper: true },
  { user: 'KevinTwitchID', level: 'SUB', platform: 'TW', platKey: 'twitch', msg: 'PogChamp! Multi-stream lancar jaya 60 FPS 💜', badgeColor: 'bg-purple-600' },
  { user: 'Rian_Gamer', level: 'Lv.31', platform: 'TT', platKey: 'tiktok', msg: 'Wih chatnya bisa hilang otomatis setelah beberapa detik! 🚀', badgeColor: 'bg-cyan-600' },
  { user: 'NadiaPutri', level: 'Lv.14', platform: 'YT', platKey: 'youtube', msg: 'Salam dari Bandung bang, sehat selalu 🙌', badgeColor: 'bg-rose-600' }
];

// Pool Simulasi Gift / Follow / Like untuk Live Preview
const PREVIEW_ALERT_POOL = [
  { user: 'Sultan_Reza', giftName: '1x Paus Menyelam', coins: 2150, combo: 1, quote: 'Terima kasih hiburannya bang, mantap!' },
  { user: 'Clarissa_22', giftName: '15x Mawar Merah', coins: 15, combo: 15, quote: 'Semangat terus live streaming-nya!' },
  { user: 'DimasPratama', giftName: '1x Mahkota Emas', coins: 500, combo: 3, quote: 'GGWP permainan tadi gokil banget!' }
];

// Default Registry Widget Modular
const DEFAULT_WIDGETS = [
  {
    id: 'chat_box',
    name: 'Chat Box Overlay',
    cat: 'chat',
    status: true,
    baseUrl: `${OBS_BASE_URL}/overlay/chat`,
    selectedTheme: 'dynamic-island',
    scale: 100,
    animation: 'spring-island',
    recommendedRes: '500 x 650 px',
    desc: 'Gelembung obrolan penonton transparan di layar OBS'
  },
  {
    id: 'dock_chat',
    name: 'OBS Dock Chat Interaktif',
    cat: 'chat',
    status: true,
    baseUrl: `${OBS_BASE_URL}/dock`,
    selectedTheme: 'cyber-purple',
    scale: 100,
    animation: 'cyber-slide',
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
    animation: 'spring-island',
    recommendedRes: '800 x 250 px',
    desc: 'Menampilkan 1 komentar pilihan streamer secara menonjol'
  },
  {
    id: 'gift_alert',
    name: 'Gift Notification Alert',
    cat: 'alerts',
    status: true,
    baseUrl: `${OBS_BASE_URL}/overlay/gifts`,
    selectedTheme: 'royal-gold',
    scale: 100,
    animation: 'elastic-bounce',
    recommendedRes: '1920 x 1080 px',
    desc: 'Pop-up animasi spesial & suara saat penonton mengirim koin/saweran'
  },
  {
    id: 'follow_alert',
    name: 'Follow & Subscribe Alert',
    cat: 'alerts',
    status: true,
    baseUrl: `${OBS_BASE_URL}/overlay/follow`,
    selectedTheme: 'cyber-purple',
    scale: 100,
    animation: 'cyber-slide',
    recommendedRes: '1280 x 400 px',
    desc: 'Notifikasi ucapan selamat datang untuk follower baru'
  },
  {
    id: 'like_float',
    name: 'Floating Likes & Tap-Tap',
    cat: 'alerts',
    status: true,
    baseUrl: `${OBS_BASE_URL}/overlay/likes`,
    selectedTheme: 'frosted-glass',
    scale: 100,
    animation: 'floating-glass',
    recommendedRes: '400 x 800 px',
    desc: 'Efek partikel hati melayang saat penonton tap layar TikTok'
  },
  {
    id: 'goal_bar',
    name: 'Target Goals Bar',
    cat: 'counters',
    status: true,
    baseUrl: `${OBS_BASE_URL}/overlay/goals`,
    selectedTheme: 'cyber-purple',
    scale: 100,
    animation: 'spring-island',
    recommendedRes: '700 x 180 px',
    desc: 'Progress bar target koin dan likes realtime di layar siaran'
  },
  {
    id: 'viewer_hud',
    name: 'Dual Viewer Counter',
    cat: 'counters',
    status: true,
    baseUrl: `${OBS_BASE_URL}/overlay/viewers`,
    selectedTheme: 'dynamic-island',
    scale: 100,
    animation: 'floating-glass',
    recommendedRes: '450 x 120 px',
    desc: 'Penghitung jumlah penonton aktif gabungan TikTok & YouTube'
  },
  {
    id: 'gift_rank',
    name: 'Top Sultan Gift (Coins)',
    cat: 'counters',
    status: false,
    baseUrl: `${OBS_BASE_URL}/overlay/leaderboard`,
    selectedTheme: 'royal-gold',
    scale: 100,
    animation: 'elastic-bounce',
    topLimit: 5,
    recommendedRes: '450 x 560 px',
    desc: 'Klasemen khusus penyumbang Gift Koin TikTok (Pilih Top 3 / 5 / 10)'
  },
  {
    id: 'donation_rank',
    name: 'Top Donatur Saweran (Rp)',
    cat: 'counters',
    status: false,
    baseUrl: `${OBS_BASE_URL}/overlay/donations-rank`,
    selectedTheme: 'royal-gold',
    scale: 100,
    animation: 'elastic-bounce',
    topLimit: 5,
    recommendedRes: '450 x 560 px',
    desc: 'Klasemen khusus saweran Rupiah: Saweria, Sociabuzz, Trakteer, dll (Top 3 / 5 / 10)'
  },
  {
    id: 'like_rank',
    name: 'Top Tap-Tap Likes (❤️)',
    cat: 'counters',
    status: false,
    baseUrl: `${OBS_BASE_URL}/overlay/likes-rank`,
    selectedTheme: 'frosted-glass',
    scale: 100,
    animation: 'floating-glass',
    topLimit: 5,
    recommendedRes: '450 x 560 px',
    desc: 'Klasemen khusus penonton paling rajin tap-tap layar (Pilih Top 3 / 5 / 10)'
  }
];

// Karakter Voice Over TTS
const VOICE_PROFILES = {
  'Gadis (Wanita Lembut)': { pitch: 1.15, rate: 1.03, gender: 'female' },
  'Bima (Pria Berwibawa)': { pitch: 0.78, rate: 0.96, gender: 'male' },
  'Robot Cyber AI': { pitch: 0.58, rate: 1.08, gender: 'neutral' },
  'Anime Kawaii Voice': { pitch: 1.55, rate: 1.12, gender: 'female' }
};

function formatTime(ts) {
  const d = ts ? new Date(ts) : new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function normalizeEventToMessage(ev) {
  const isGiftLike = ev.type === 'gift' || ev.type === 'superchat';
  const g = ev.content?.gift || null;
  const sc = ev.content?.superchat || null;
  let text = ev.content?.text || '';
  if (ev.type === 'gift' && g && !text) {
    text = `Mengirim ${g.count || 1}x ${g.name || 'Gift'} (${(g.diamonds || 0).toLocaleString()} Coins)`;
  }

  return {
    id: ev.id || `${Date.now()}_${Math.random()}`,
    platform: ev.platform || 'tiktok',
    type: isGiftLike ? 'gift' : 'chat',
    eventType: ev.type,
    giftCount: Number(g?.count) || 1,
    giftName: g?.name || '',
    diamonds: Number(g?.diamonds) || 0,
    superchatAmount: sc?.amount || '',
    providerLabel: ev.providerLabel || '',
    user: ev.user?.nickname || ev.user?.username || 'Penonton',
    text,
    time: formatTime(ev.timestamp),
    rawEvent: ev
  };
}

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState('widgets');

  // Server & Streaming Engine State
  const [serverOnline, setServerOnline] = useState(false);
  const [pingMs, setPingMs] = useState(0);
  const [engineActive, setEngineActive] = useState(true);
  const [tiktokConnected, setTiktokConnected] = useState(false);
  const [youtubeConnected, setYoutubeConnected] = useState(false);
  const [twitchConnected, setTwitchConnected] = useState(false);
  const [saweriaConnected, setSaweriaConnected] = useState(false);
  const [totalDonationsIdr, setTotalDonationsIdr] = useState(0);
  const [uploadingRuleMedia, setUploadingRuleMedia] = useState(false);
  const [tkConnecting, setTkConnecting] = useState(false);
  const [ytConnecting, setYtConnecting] = useState(false);
  const [twConnecting, setTwConnecting] = useState(false);
  const [tiktokUser, setTiktokUser] = useState('');
  const [ytUrl, setYtUrl] = useState('');
  const [twitchChannel, setTwitchChannel] = useState('');
  const [eulerApiKey, setEulerApiKey] = useState(
    () => (typeof window !== 'undefined' ? localStorage.getItem('vexora_euler_api_key') || '' : '')
  );

  // Live Metrics (Split & Total Viewers)
  const [tiktokViewers, setTiktokViewers] = useState(0);
  const [tiktokTotalVisits, setTiktokTotalVisits] = useState(0);
  const [youtubeViewers, setYoutubeViewers] = useState(0);
  const [twitchViewers, setTwitchViewers] = useState(0);
  const [totalLikes, setTotalLikes] = useState(0);

  // Live Chat Filter & Messages
  const [chatFilter, setChatFilter] = useState('all');
  const [chatPlatFilter, setChatPlatFilter] = useState('all');
  const [chatInput, setChatInput] = useState('');
  const [pinnedMsg, setPinnedMsg] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [activeAlertToast, setActiveAlertToast] = useState(null);

  // Platform Aktif Utama Streamer (Bisa ON/OFF jika tidak memakai semua platform)
  const [activePlatforms, setActivePlatforms] = useState({
    tiktok: true,
    youtube: true,
    twitch: true
  });
  const activePlatformsRef = useRef(activePlatforms);
  activePlatformsRef.current = activePlatforms;

  const followSubSourcesRef = useRef({
    tiktokFollow: true,
    tiktokSub: true,
    youtubeMembership: true,
    twitchSub: true
  });

  // Audio & TTS State (+ Pilihan Platform TT/YT/TW/Saweran ID)
  const [selectedVoice, setSelectedVoice] = useState(
    () => localStorage.getItem('vexora_tts_voice') || 'Gadis (Wanita Lembut)'
  );
  const [isTTSActive, setIsTTSActive] = useState(
    () => localStorage.getItem('vexora_tts_enabled') !== 'false'
  );
  const [ttsPlatforms, setTtsPlatforms] = useState({
    tiktok: true,
    youtube: true,
    twitch: true,
    donation: true
  });
  const ttsPlatformsRef = useRef(ttsPlatforms);
  ttsPlatformsRef.current = ttsPlatforms;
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

  // Goals & Leaderboard State (3 Kategori Mandiri: Gift Coins, Donasi Rp, & Likes)
  const [coinGoal, setCoinGoal] = useState(1000);
  const [coinCurrent, setCoinCurrent] = useState(0);
  const [donationGoal, setDonationGoal] = useState(500000);
  const [donationCurrent, setDonationCurrent] = useState(0);
  const [likeGoal, setLikeGoal] = useState(5000);
  const [likeCurrent, setLikeCurrent] = useState(0);
  const [leaderboard, setLeaderboard] = useState({ topGifters: [], topDonors: [], topLikers: [] });
  const [studioLbLimit, setStudioLbLimit] = useState(10);

  // Live Chat Messages State & Bounded Ring-Buffer Optimization
  const [chatMessages, setChatMessages] = useState([]);
  const [ecoMode, setEcoMode] = useState(false);
  const [isWindowVisible, setIsWindowVisible] = useState(
    () => (typeof document !== 'undefined' ? !document.hidden : true)
  );
  const seenIdsRef = useRef(new Set());
  const pendingChatBatchRef = useRef([]);
  const chatFlushTimerRef = useRef(null);
  const simCounterRef = useRef(0);
  const soundConfigRef = useRef(null);
  const streamerAudioCooldownRef = useRef({});
  const streamerAudioQueueRef = useRef([]);
  const streamerQueuePlayingRef = useRef(false);

  // Bounded FIFO Set (Maksimal 500 ID terakhir agar tidak memory leak saat live berjam-jam)
  const rememberSeenId = useCallback((id) => {
    const set = seenIdsRef.current;
    if (set.has(id)) return false;
    if (set.size >= 500) {
      const oldest = set.values().next().value;
      set.delete(oldest);
    }
    set.add(id);
    return true;
  }, []);

  // Pantau visibilitas jendela agar animasi & ping berhenti otomatis saat di-minimize (0% CPU)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisChange = () => setIsWindowVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisChange);
    return () => document.removeEventListener('visibilitychange', onVisChange);
  }, []);

  // Multi Gift & Video Rules State
  const [giftRules, setGiftRules] = useState([]);
  const [showAddRuleForm, setShowAddRuleForm] = useState(false);
  const [newRule, setNewRule] = useState({
    name: '',
    giftTrigger: 'Rose',
    minCoins: 1,
    soundEffect: 'fanfare',
    mediaUrl: 'https://media.giphy.com/media/26AHONQ79FdWZhAI0/giphy.gif',
    alertText: '{user} mengirim {count}x {gift}!',
    platforms: { tiktok: true, youtube: true, twitch: true, donation: true }
  });

  // Custom Commands & Moderation State
  const [commands, setCommands] = useState([]);
  const [showAddCmdForm, setShowAddCmdForm] = useState(false);
  const [newCmd, setNewCmd] = useState({
    trigger: '',
    cooldownSec: 5,
    response: '',
    platforms: { tiktok: true, youtube: true, twitch: true }
  });
  const [bannedWordsText, setBannedWordsText] = useState('kasar, anjing, babi, tolol, spamlink');
  const [fullConfig, setFullConfig] = useState(null);

  // Widget Registry State (Overlay Hub)
  const [widgets, setWidgets] = useState(() =>
    DEFAULT_WIDGETS.map((w) => ({
      ...w,
      platforms: { tiktok: true, youtube: true, twitch: true, donation: true }
    }))
  );

  // MODAL KUSTOMISASI & LIVE ANIMATION LOOP STATE
  const [customizingWidgetId, setCustomizingWidgetId] = useState(null);
  const [modalTheme, setModalTheme] = useState('dynamic-island');
  const [modalScale, setModalScale] = useState(100);
  const [modalAnimation, setModalAnimation] = useState('spring-island');
  const [modalTopLimit, setModalTopLimit] = useState(5);
  const modalTopLimitRef = useRef(5);
  modalTopLimitRef.current = modalTopLimit;
  const [modalPlatforms, setModalPlatforms] = useState({
    tiktok: true,
    youtube: true,
    twitch: true,
    donation: true
  });
  const modalPlatformsRef = useRef(modalPlatforms);
  modalPlatformsRef.current = modalPlatforms;
  const [previewBg, setPreviewBg] = useState('grid');
  const [previewTriggerKey, setPreviewTriggerKey] = useState(0);
  const [autoLoopPreview, setAutoLoopPreview] = useState(true);
  const [previewStep, setPreviewStep] = useState(0);
  const [modalCopied, setModalCopied] = useState(false);
  const [chatCustomDraft, setChatCustomDraft] = useState(DEFAULT_CHAT_CUSTOM);
  const chatCustomDraftRef = useRef(chatCustomDraft);
  chatCustomDraftRef.current = chatCustomDraft;

  const activeCustomWidget = widgets.find((w) => w.id === customizingWidgetId);

  // Toast Helper
  const toastTimerRef = useRef(null);
  const triggerSimulatedAlert = useCallback((title, subtitle) => {
    setActiveAlertToast({ title, subtitle });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setActiveAlertToast(null), 3200);
  }, []);

  // Web Speech API TTS Synthesizer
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
          chosenVoice =
            idVoices.find((v) => /gadis|female|wanita|siti/i.test(v.name)) || idVoices[0];
        } else if (profile.gender === 'male') {
          chosenVoice =
            idVoices.find((v) => /ardi|male|pria|bima|budi/i.test(v.name)) ||
            idVoices[idVoices.length - 1];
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
    } catch (_) { }
  };

  // Apply Server Config Snapshot
  const applyConfigFromServer = (cfg) => {
    if (!cfg) return;
    setFullConfig(cfg);

    if (typeof cfg.engineActive === 'boolean') {
      setEngineActive(cfg.engineActive);
    }

    if (Array.isArray(cfg.giftRules)) {
      setGiftRules(
        cfg.giftRules.map((r) => ({
          id: r.id,
          name: r.name,
          trigger: `${r.giftTrigger || '*'} (Min. ${r.minCoins || 0})`,
          file: r.mediaUrl ? r.mediaUrl.split('/').pop() || 'reaction.gif' : 'no_media',
          sfx: `${r.soundEffect || 'chime'}.mp3`,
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

    if (cfg.apiKeys?.eulerStream && !eulerApiKey) {
      setEulerApiKey(cfg.apiKeys.eulerStream);
      localStorage.setItem('vexora_euler_api_key', cfg.apiKeys.eulerStream);
    }

    if (cfg.overlayTheme && typeof cfg.overlayTheme.ecoMode === 'boolean') {
      setEcoMode(cfg.overlayTheme.ecoMode);
    }

    if (cfg.activePlatforms) {
      setActivePlatforms((prev) => ({ ...prev, ...cfg.activePlatforms }));
    }

    if (cfg.followSubSources) {
      followSubSourcesRef.current = { ...followSubSourcesRef.current, ...cfg.followSubSources };
    }

    if (cfg.ttsSettings?.platforms) {
      setTtsPlatforms((prev) => ({ ...prev, ...cfg.ttsSettings.platforms }));
    }

    if (cfg.soundNotifications) {
      soundConfigRef.current = cfg.soundNotifications;
    }

    if (cfg.chatOverlayCustom) {
      setChatCustomDraft((prev) => ({
        ...DEFAULT_CHAT_CUSTOM,
        ...prev,
        ...cfg.chatOverlayCustom
      }));
    }

    if (cfg.widgetConfigs) {
      setWidgets((prev) =>
        prev.map((w) => {
          const saved = cfg.widgetConfigs[w.id];
          return saved ? { ...w, ...saved } : w;
        })
      );
    }
  };

  // Apply Stats Snapshot
  const applyStatsFromServer = (stats) => {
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
  };

  // Apply Pin Snapshot
  const applyPinFromServer = (pinnedData) => {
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
  };

  // Hydrate Initial State + Setup Real-Time Socket.IO + Ping Monitor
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

        if (data.stats) applyStatsFromServer(data.stats);
        if (data.pinned) applyPinFromServer(data.pinned);
        if (data.config) applyConfigFromServer(data.config);
        if (data.leaderboard) setLeaderboard(data.leaderboard);
        if (Array.isArray(data.history)) {
          const mapped = data.history
            .filter((ev) => ['chat', 'gift', 'superchat', 'follow', 'subscribe', 'member', 'share', 'host'].includes(ev.type))
            .map((ev) => {
              rememberSeenId(ev.id);
              return normalizeEventToMessage(ev);
            });
          setChatMessages(mapped);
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

    // Ping ringan lewat WebSocket terbuka setiap 10 detik & otomatis jeda saat window di-minimize
    const pingInterval = setInterval(() => {
      if (!mounted || (typeof document !== 'undefined' && document.hidden) || !socket.connected) return;
      const t0 = performance.now();
      socket.volatile.emit('ping_check', () => {
        if (mounted) {
          setServerOnline(true);
          setPingMs(Math.max(1, Math.round(performance.now() - t0)));
        }
      });
    }, 10000);

    const enqueueChatUiMessage = (msgObj) => {
      pendingChatBatchRef.current.push(msgObj);
      if (chatFlushTimerRef.current) return;
      chatFlushTimerRef.current = setTimeout(() => {
        chatFlushTimerRef.current = null;
        if (!mounted || pendingChatBatchRef.current.length === 0) return;
        const incoming = pendingChatBatchRef.current.splice(0, pendingChatBatchRef.current.length);
        setChatMessages((prev) => {
          const combined = prev.concat(incoming);
          return combined.length > 150 ? combined.slice(-150) : combined;
        });
      }, 100);
    };

    socket.on('connect', () => {
      if (mounted) setServerOnline(true);
    });

    socket.on('disconnect', () => {
      if (mounted) setServerOnline(false);
    });

    socket.on('stats_update', (stats) => {
      if (mounted) applyStatsFromServer(stats);
    });

    socket.on('history_batch', (history) => {
      if (!mounted || !Array.isArray(history)) return;
      const mapped = history
        .filter((ev) => ['chat', 'gift', 'superchat', 'follow', 'subscribe', 'member', 'share', 'host'].includes(ev.type))
        .map((ev) => {
          rememberSeenId(ev.id);
          return normalizeEventToMessage(ev);
        });
      setChatMessages(mapped);
    });

    const isEventPlatAllowed = (rawPlat, settingPlats) => {
      const p = String(rawPlat || '').toLowerCase();
      if (!p || p === 'host') return true;
      const pKey = ['saweria', 'sociabuzz', 'trakteer', 'bagibagi', 'tako', 'karyakarsa', 'donation'].includes(p)
        ? 'donation'
        : p;
      if (['tiktok', 'youtube', 'twitch'].includes(pKey) && activePlatformsRef.current?.[pKey] === false) {
        return false;
      }
      if (settingPlats && settingPlats[pKey] === false) return false;
      return true;
    };

    const drainStreamerAudioQueue = async () => {
      if (streamerQueuePlayingRef.current) return;
      streamerQueuePlayingRef.current = true;
      while (mounted && streamerAudioQueueRef.current.length > 0) {
        const nextItem = streamerAudioQueueRef.current.shift();
        await playStudioSoundSource(nextItem.sound, nextItem.volume, nextItem.sinkId, BACKEND_URL);
      }
      streamerQueuePlayingRef.current = false;
    };

    const handleStreamerPrivateAudio = (ev) => {
      const eventKeyMap = {
        member: 'join',
        share: 'share',
        chat: 'chat',
        follow: 'follow',
        subscribe: 'subscribe',
        gift: 'gift',
        superchat: 'gift'
      };
      const key = eventKeyMap[ev.type];
      if (!key) return;

      // Cek sumber mandiri Follow / Subscribe
      if (ev.type === 'follow' || ev.type === 'subscribe') {
        const src =
          ev.subSource ||
          (ev.type === 'follow'
            ? 'tiktok_follow'
            : ev.platform === 'youtube'
              ? 'youtube_membership'
              : ev.platform === 'twitch'
                ? 'twitch_sub'
                : 'tiktok_sub');
        const fsCfg = followSubSourcesRef.current || {};
        if (src === 'tiktok_follow' && fsCfg.tiktokFollow === false) return;
        if (src === 'tiktok_sub' && fsCfg.tiktokSub === false) return;
        if (src === 'youtube_membership' && fsCfg.youtubeMembership === false) return;
        if (src === 'twitch_sub' && fsCfg.twitchSub === false) return;
      }

      if (ev.type === 'share' && isEventPlatAllowed(ev.platform, null)) {
        const sharer = ev.user?.nickname || ev.user?.username || 'Penonton';
        triggerSimulatedAlert(
          '🔄 Penonton Bantu Share!',
          `${sharer} baru saja membagikan Live — yuk sapa & ucapkan terima kasih!`
        );
      }

      const sCfg = soundConfigRef.current;
      const evCfg = sCfg?.events?.[key];
      if (!evCfg || !evCfg.enabled) return;
      if (!isEventPlatAllowed(ev.platform, evCfg.platforms)) return;

      // Hanya putar di Studio jika target adalah 'streamer' (Privat) atau 'both' (Keduanya)
      if (evCfg.target !== 'streamer' && evCfg.target !== 'both') return;

      const sinkId = sCfg?.streamerDeviceId || 'default';
      if (key === 'follow' || key === 'subscribe' || key === 'gift' || evCfg.queue) {
        streamerAudioQueueRef.current.push({
          sound: evCfg.sound || 'chime',
          volume: evCfg.volume ?? 85,
          sinkId
        });
        drainStreamerAudioQueue();
        return;
      }

      const cdMs = Math.max(0, Number(evCfg.cooldownSec) || 0) * 1000;
      if (cdMs > 0) {
        const now = Date.now();
        const last = streamerAudioCooldownRef.current[key] || 0;
        if (now - last < cdMs) return;
        streamerAudioCooldownRef.current[key] = now;
      }
      playStudioSoundSource(evCfg.sound || 'chime', evCfg.volume ?? 80, sinkId, BACKEND_URL);
    };

    socket.on('stream_event', (ev) => {
      if (!mounted || !ev || !ev.id) return;
      if (!rememberSeenId(ev.id)) return;

      if (ev.type === 'like') {
        setTotalLikes((prev) => prev + (Number(ev.content?.likeCount) || 1));
      }

      handleStreamerPrivateAudio(ev);

      if (['chat', 'gift', 'superchat', 'follow', 'subscribe', 'member', 'share', 'host'].includes(ev.type)) {
        const msgObj = normalizeEventToMessage(ev);
        enqueueChatUiMessage(msgObj);

        if (
          ttsActiveRef.current &&
          ['chat', 'gift', 'superchat'].includes(ev.type) &&
          isEventPlatAllowed(ev.platform, ttsPlatformsRef.current)
        ) {
          if (ev.isLocalDonation) {
            const pName = ev.providerLabel || ev.platform;
            speakText(
              `${msgObj.user} sawer ${msgObj.superchatAmount} lewat ${pName}: ${msgObj.text}`
            );
          } else {
            const platLabel =
              ev.platform === 'tiktok'
                ? 'TikTok'
                : ev.platform === 'youtube'
                  ? 'YouTube'
                  : ev.platform === 'twitch'
                    ? 'Twitch'
                    : 'Host';
            speakText(`${msgObj.user} dari ${platLabel}: ${msgObj.text}`);
          }
        }
      }
    });

    socket.on('pin_update', (pinnedData) => {
      if (mounted) applyPinFromServer(pinnedData);
    });

    socket.on('config_update', (cfg) => {
      if (mounted) applyConfigFromServer(cfg);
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

    socket.on('leaderboard_update', (lb) => {
      if (mounted && lb) setLeaderboard(lb);
    });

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
      clearInterval(pingInterval);
      if (chatFlushTimerRef.current) {
        clearTimeout(chatFlushTimerRef.current);
        chatFlushTimerRef.current = null;
      }
      socket.disconnect();
    };
  }, [rememberSeenId]);

  // Auto-Looping Live Demo Effect saat Modal Kustomisasi dibuka (Berhenti otomatis jika window tersembunyi)
  useEffect(() => {
    if (!customizingWidgetId || !autoLoopPreview || !isWindowVisible) return;
    const timer = setInterval(() => {
      setPreviewStep((prev) => prev + 1);
      setPreviewTriggerKey((prev) => prev + 1);
    }, 3000);
    return () => clearInterval(timer);
  }, [customizingWidgetId, autoLoopPreview, isWindowVisible]);

  // Buka Modal Kustomisasi
  const openCustomizeModal = useCallback((widget) => {
    setCustomizingWidgetId(widget.id);
    setModalTheme(widget.selectedTheme || 'dynamic-island');
    setModalScale(widget.scale || 100);
    setModalAnimation(widget.animation || 'spring-island');
    setModalTopLimit([3, 5, 10].includes(Number(widget.topLimit)) ? Number(widget.topLimit) : 5);
    setModalPlatforms({
      tiktok: true,
      youtube: true,
      twitch: true,
      donation: true,
      ...(widget.platforms || {})
    });
    if (widget.id === 'chat_box' && fullConfig?.chatOverlayCustom) {
      setChatCustomDraft({
        ...DEFAULT_CHAT_CUSTOM,
        ...fullConfig.chatOverlayCustom
      });
    }
    setModalCopied(false);
    setAutoLoopPreview(true);
    setPreviewStep(0);
    setPreviewTriggerKey((prev) => prev + 1);
  }, [fullConfig]);

  // Manual Trigger Event di Preview Stage
  const handleManualPreviewTrigger = () => {
    setPreviewStep((prev) => prev + 1);
    setPreviewTriggerKey((prev) => prev + 1);
  };

  // Kirim Test Event Nyata ke OBS untuk Widget & Tema Apapun
  const previewStepRef = useRef(0);
  previewStepRef.current = previewStep;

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
        const customPayload = {
          targetWidget: widget.id,
          theme: themeToUse,
          anim: animToUse,
          scale: scaleToUse,
          nickname: sampleChat.user,
          text: sampleChat.msg
        };

        if (widget.id === 'chat_box') {
          customPayload.fadeSec = chatCustomDraftRef.current?.fadeOutSec ?? 15;
          if (chatCustomDraftRef.current?.enabled) {
            customPayload.chatCustom = chatCustomDraftRef.current;
          }
        }

        const effPlats = modalPlatformsRef.current || widget.platforms || { tiktok: true, youtube: true, twitch: true };
        customPayload.platforms = effPlats;

        let simPlatform = effPlats.tiktok !== false
          ? 'tiktok'
          : effPlats.youtube !== false
            ? 'youtube'
            : 'twitch';
        if (['gift_rank', 'donation_rank', 'like_rank'].includes(widget.id)) {
          customPayload.topLimit = modalTopLimitRef.current || widget.topLimit || 5;
        }

        if (widget.id === 'gift_alert' || widget.id === 'goal_bar' || widget.id === 'gift_rank') {
          type = 'gift';
          customPayload.isBig = widget.id === 'gift_alert';
        } else if (widget.id === 'donation_rank') {
          simPlatform = 'saweria';
          type = 'superchat';
        } else if (widget.id === 'follow_alert') {
          type = 'follow';
        } else if (widget.id === 'like_float' || widget.id === 'like_rank') {
          type = 'like';
        } else if (widget.id === 'viewer_hud') {
          type = 'member';
        }

        await fetch(`${BACKEND_URL}/api/simulate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            platform: simPlatform,
            type,
            custom: customPayload
          })
        });
      }

      triggerSimulatedAlert(
        'Test Dikirim ke OBS!',
        `${widget.name} (${OVERLAY_THEMES.find((t) => t.id === themeToUse)?.name || themeToUse}) tampil di OBS.`
      );
    } catch (_) {
      triggerSimulatedAlert('Gagal Mengirim Test ke OBS', 'Pastikan server lokal port 3333 sedang berjalan.');
    }
  }, [triggerSimulatedAlert]);

  // Helper Copy ke Clipboard
  const handleCopy = useCallback((text, id) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => { });
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  }, []);

  // Toggle Mode Hemat GPU (Eco Gaming Mode) di OBS & Studio
  const handleToggleEcoMode = useCallback(async () => {
    const nextEco = !ecoMode;
    setEcoMode(nextEco);
    try {
      await fetch(`${BACKEND_URL}/api/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          overlayTheme: { ecoMode: nextEco }
        })
      });
      triggerSimulatedAlert(
        nextEco ? 'Eco Gaming Mode: AKTIF' : 'Eco Gaming Mode: MATI',
        nextEco
          ? 'Efek blur berat dimatikan & partikel OBS dibatasi agar FPS game maksimal.'
          : 'Efek visual glassmorphism penuh diaktifkan kembali di OBS.'
      );
    } catch (_) { }
  }, [ecoMode]);

  // Reset Klasemen Leaderboard (Mendukung per kategori: 'all' | 'gifts' | 'donations' | 'likes')
  const handleResetLeaderboard = useCallback(async (category = 'all') => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/leaderboard/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category })
      });
      const data = await res.json();
      if (data.ok) {
        if (data.leaderboard) setLeaderboard(data.leaderboard);
        const catNames = {
          gifts: 'Top Sultan Gift (Coins)',
          donations: 'Top Donatur Saweran (Rp)',
          likes: 'Top Tap-Tap Likes',
          all: 'Semua Leaderboard (Gift, Saweran & Likes)'
        };
        triggerSimulatedAlert('Klasemen Direset', `${catNames[category] || catNames.all} telah dikosongkan.`);
      }
    } catch (_) { }
  }, []);

  // Persist Widget Configs ke Backend
  const syncWidgetsToBackend = useCallback(async (updatedWidgets, extraConfig = {}) => {
    const widgetConfigs = {};
    updatedWidgets.forEach((w) => {
      widgetConfigs[w.id] = {
        status: w.status,
        selectedTheme: w.selectedTheme,
        scale: w.scale,
        animation: w.animation,
        platforms: w.platforms || { tiktok: true, youtube: true, twitch: true, donation: true },
        ...(w.topLimit ? { topLimit: w.topLimit } : {})
      };
    });

    try {
      const res = await fetch(`${BACKEND_URL}/api/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ widgetConfigs, ...extraConfig })
      });
      const data = await res.json();
      if (data.ok && data.config) {
        applyConfigFromServer(data.config);
      }
    } catch (_) { }
  }, []);

  // Terapkan pilihan Top 3 / 5 / 10 sekaligus ke ketiga widget Leaderboard OBS
  const handleApplyLimitToObsWidgets = useCallback((limitVal) => {
    setStudioLbLimit(limitVal);
    setWidgets((prev) => {
      const next = prev.map((w) =>
        ['gift_rank', 'donation_rank', 'like_rank'].includes(w.id)
          ? { ...w, topLimit: limitVal }
          : w
      );
      syncWidgetsToBackend(next);
      return next;
    });
    triggerSimulatedAlert(
      `Mode Top ${limitVal} Diaktifkan`,
      `Studio & ketiga widget Leaderboard OBS kini menampilkan Top ${limitVal}.`
    );
  }, [syncWidgetsToBackend]);

  // Toggle Status Aktif Widget
  const toggleWidget = useCallback((id) => {
    setWidgets((prev) => {
      const next = prev.map((w) => (w.id === id ? { ...w, status: !w.status } : w));
      syncWidgetsToBackend(next);
      return next;
    });
  }, [syncWidgetsToBackend]);

  // Susun URL Dinamis untuk OBS Browser Source
  const getDynamicObsUrl = useCallback(
    (
      widget,
      theme = modalTheme,
      scale = modalScale,
      anim = modalAnimation,
      topLim = modalTopLimit,
      plats = null,
      fadeOverride = null
    ) => {
      if (!widget) return '';
      const isLb = ['gift_rank', 'donation_rank', 'like_rank'].includes(widget.id);
      const limitParam = isLb ? `&limit=${topLim || widget.topLimit || 5}` : '';
      const resolvedPlats = plats || (widget.id === customizingWidgetId ? modalPlatforms : widget.platforms) || {};
      const activeList = ['tiktok', 'youtube', 'twitch'].filter((k) => resolvedPlats[k] !== false);
      const platsParam = activeList.length < 3 ? `&plats=${activeList.join(',') || 'none'}` : '';
      const resolvedFade =
        widget.id === 'chat_box'
          ? fadeOverride !== null
            ? fadeOverride
            : widget.id === customizingWidgetId
              ? chatCustomDraft?.fadeOutSec ?? 15
              : fullConfig?.chatOverlayCustom?.fadeOutSec ?? 15
          : null;
      const fadeParam = widget.id === 'chat_box' ? `&fade=${resolvedFade}` : '';
      return `${widget.baseUrl}?theme=${theme}&scale=${scale}&anim=${anim}${limitParam}${fadeParam}${platsParam}${ecoMode ? '&eco=1' : ''}`;
    },
    [modalTheme, modalScale, modalAnimation, modalTopLimit, modalPlatforms, customizingWidgetId, chatCustomDraft, fullConfig, ecoMode]
  );

  // Simpan & Salin Link dari Modal Kustomisasi
  const handleApplyAndCopyModal = () => {
    if (!activeCustomWidget) return;
    const isLb = ['gift_rank', 'donation_rank', 'like_rank'].includes(activeCustomWidget.id);
    const extraPayload =
      activeCustomWidget.id === 'chat_box'
        ? {
            chatOverlayCustom: {
              ...chatCustomDraft,
              platforms: {
                tiktok: modalPlatforms.tiktok !== false,
                youtube: modalPlatforms.youtube !== false,
                twitch: modalPlatforms.twitch !== false
              }
            }
          }
        : {};

    setWidgets((prev) => {
      const next = prev.map((w) =>
        w.id === activeCustomWidget.id
          ? {
              ...w,
              selectedTheme: modalTheme,
              scale: modalScale,
              animation: modalAnimation,
              platforms: modalPlatforms,
              ...(isLb ? { topLimit: modalTopLimit } : {}),
              status: true
            }
          : w
      );
      syncWidgetsToBackend(next, extraPayload);
      return next;
    });

    const url = getDynamicObsUrl(activeCustomWidget, modalTheme, modalScale, modalAnimation, modalTopLimit, modalPlatforms);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).catch(() => { });
    }
    setModalCopied(true);
    setTimeout(() => setModalCopied(false), 2500);
  };

  // Engine Start / Stop Handler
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

  // TikTok Connect / Disconnect
  const handleTikTokToggle = async () => {
    if (tiktokConnected) {
      setTkConnecting(true);
      try {
        await fetch(`${BACKEND_URL}/api/disconnect/tiktok`, { method: 'POST' });
        setTiktokConnected(false);
        triggerSimulatedAlert('TikTok Diputuskan', 'Koneksi TikTok LIVE berhasil dihentikan.');
      } catch (_) { }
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
    if (cleanKey) {
      localStorage.setItem('vexora_euler_api_key', cleanKey);
    }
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

  // YouTube Connect / Disconnect
  const handleYouTubeToggle = async () => {
    if (youtubeConnected) {
      setYtConnecting(true);
      try {
        await fetch(`${BACKEND_URL}/api/disconnect/youtube`, { method: 'POST' });
        setYoutubeConnected(false);
        triggerSimulatedAlert('YouTube Diputuskan', 'Koneksi YouTube Live berhasil dihentikan.');
      } catch (_) { }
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

  // Twitch Connect / Disconnect
  const handleTwitchToggle = async () => {
    if (twitchConnected) {
      setTwConnecting(true);
      try {
        await fetch(`${BACKEND_URL}/api/disconnect/twitch`, { method: 'POST' });
        setTwitchConnected(false);
        triggerSimulatedAlert('Twitch Diputuskan', 'Koneksi Twitch Live Chat berhasil dihentikan.');
      } catch (_) { }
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

  // Test Event Button (Top Bar -> Broadcast to Real OBS Overlay!)
  const handleGlobalTestEvent = async () => {
    const seq = [
      { platform: 'tiktok', type: 'gift', custom: { giftName: 'Rose', count: 5 } },
      { platform: 'youtube', type: 'superchat', custom: { amount: 'Rp 50.000' } },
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

  // Simulasi Chat Masuk di Tab Live Chat
  const simulateIncomingChat = async () => {
    const sample = PREVIEW_CHAT_POOL[Math.floor(Math.random() * PREVIEW_CHAT_POOL.length)];
    try {
      await fetch(`${BACKEND_URL}/api/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: sample.platform === 'TT' ? 'tiktok' : 'youtube',
          type: sample.isSuper ? 'superchat' : 'chat',
          custom: {
            username: sample.user.toLowerCase(),
            nickname: sample.user,
            text: sample.msg
          }
        })
      });
    } catch (_) {
      triggerSimulatedAlert('Gagal Simulasi', 'Server tidak merespon.');
    }
  };

  // Clear Feed
  const handleClearFeed = async () => {
    setChatMessages([]);
    seenIdsRef.current.clear();
    try {
      await fetch(`${BACKEND_URL}/api/clear`, { method: 'POST' });
    } catch (_) { }
  };

  // Pin & Unpin Komentar ke OBS Spotlight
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
    } catch (_) { }
  }, []);

  const handleUnpin = async () => {
    setPinnedMsg(null);
    try {
      await fetch(`${BACKEND_URL}/api/unpin`, { method: 'POST' });
    } catch (_) { }
  };

  // Kirim Pesan Moderator ke Backend + OBS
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

  // Simpan Partial Config (Sound, Media Alert, Konfigurasi Donasi) ke Backend
  const handleSavePartialConfig = useCallback(async (partialPayload) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(partialPayload)
      });
      const data = await res.json();
      if (data.ok && data.config) {
        applyConfigFromServer(data.config);
      }
    } catch (_) { }
  }, []);

  const handleRuleMediaUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingRuleMedia(true);
    try {
      const data = await uploadLocalAsset(BACKEND_URL, 'media', file);
      if (data.ok && data.item?.url) {
        setNewRule((prev) => ({ ...prev, mediaUrl: data.item.url }));
        triggerSimulatedAlert('Media Diupload!', `${data.item.name} siap dipakai pada aturan gift ini.`);
      } else {
        triggerSimulatedAlert('Gagal Upload', data.message || 'Gunakan .gif, .webm, atau .mp4.');
      }
    } catch (_) {
      triggerSimulatedAlert('Error Upload', 'Pastikan ukuran file di bawah 45MB.');
    }
    setUploadingRuleMedia(false);
  };

  const handleUpdateActivePlatforms = useCallback(async (nextActivePlats) => {
    setActivePlatforms(nextActivePlats);
    try {
      const res = await fetch(`${BACKEND_URL}/api/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activePlatforms: nextActivePlats })
      });
      const data = await res.json();
      if (data.ok && data.config) applyConfigFromServer(data.config);
      triggerSimulatedAlert(
        'Platform Streaming Diperbarui',
        'Hanya platform yang ON yang akan ditampilkan di Viewer Counter & Overlay.'
      );
    } catch (_) {}
  }, [triggerSimulatedAlert]);

  const handleUpdateTtsPlatforms = useCallback(async (nextTtsPlats) => {
    setTtsPlatforms(nextTtsPlats);
    try {
      const res = await fetch(`${BACKEND_URL}/api/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ttsSettings: {
            ...(fullConfig?.ttsSettings || { enabled: isTTSActive, voice: selectedVoice }),
            platforms: nextTtsPlats
          }
        })
      });
      const data = await res.json();
      if (data.ok && data.config) applyConfigFromServer(data.config);
    } catch (_) {}
  }, [fullConfig, isTTSActive, selectedVoice]);

  const handleUpdateRulePlatforms = useCallback(async (ruleId, nextPlats) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/rules/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: ruleId, platforms: nextPlats })
      });
      const data = await res.json();
      if (data.ok) {
        setGiftRules((prev) =>
          prev.map((r) => (r.id === ruleId ? { ...r, raw: { ...r.raw, platforms: nextPlats } } : r))
        );
      }
    } catch (_) {}
  }, []);

  const handleUpdateCommandPlatforms = useCallback(async (cmdId, nextPlats) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/commands/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: cmdId, platforms: nextPlats })
      });
      const data = await res.json();
      if (data.ok) {
        setCommands((prev) =>
          prev.map((c) => (c.id === cmdId ? { ...c, raw: { ...c.raw, platforms: nextPlats } } : c))
        );
      }
    } catch (_) {}
  }, []);

  // CRUD Multi Gift Rules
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
          soundEffect: newRule.soundEffect || 'fanfare',
          mediaUrl: newRule.mediaUrl.trim(),
          alertText: newRule.alertText.trim(),
          duration: 5,
          platforms: newRule.platforms
        })
      });
      const data = await res.json();
      if (data.ok) {
        setShowAddRuleForm(false);
        setNewRule({
          name: '',
          giftTrigger: 'Rose',
          minCoins: 1,
          soundEffect: 'fanfare',
          mediaUrl: 'https://media.giphy.com/media/26AHONQ79FdWZhAI0/giphy.gif',
          alertText: '{user} mengirim {count}x {gift}!',
          platforms: { tiktok: true, youtube: true, twitch: true, donation: true }
        });
        triggerSimulatedAlert('Aturan Disimpan', 'Aturan multi-gift baru aktif di OBS.');
      }
    } catch (_) { }
  };

  const handleTestRule = async (rule) => {
    try {
      await fetch(`${BACKEND_URL}/api/rules/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: rule.id })
      });
      triggerSimulatedAlert(`Simulasi: ${rule.name}`, `Memutar ${rule.file} + SFX ${rule.sfx} di OBS`);
    } catch (_) { }
  };

  const handleDeleteRule = async (id) => {
    try {
      await fetch(`${BACKEND_URL}/api/rules/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      setGiftRules((prev) => prev.filter((r) => r.id !== id));
    } catch (_) { }
  };

  // Update Goals ke Backend & OBS
  const handleUpdateGoal = async (type, targetVal) => {
    try {
      await fetch(`${BACKEND_URL}/api/goals/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, target: Number(targetVal) })
      });
      const labelMap = {
        giftGoal: 'Target Koin Gift Disimpan',
        donationGoal: 'Target Donasi Saweran Disimpan',
        likeGoal: 'Target Likes Disimpan'
      };
      triggerSimulatedAlert(
        labelMap[type] || 'Target Disimpan',
        `Target baru ${type === 'donationGoal' ? 'Rp ' : ''}${Number(targetVal).toLocaleString('id-ID')} telah dikirim ke OBS.`
      );
    } catch (_) { }
  };

  // CRUD Custom Commands & Moderasi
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
          actionType: 'banner',
          platforms: newCmd.platforms
        })
      });
      const data = await res.json();
      if (data.ok) {
        setShowAddCmdForm(false);
        setNewCmd({
          trigger: '',
          cooldownSec: 5,
          response: '',
          platforms: { tiktok: true, youtube: true, twitch: true }
        });
        triggerSimulatedAlert('Command Ditambahkan', 'Perintah chat otomatis siap dipakai.');
      }
    } catch (_) { }
  };

  const handleDeleteCommand = async (id) => {
    try {
      await fetch(`${BACKEND_URL}/api/commands/delete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
      });
      setCommands((prev) => prev.filter((c) => c.id !== id));
    } catch (_) { }
  };

  const handleSaveModeration = async () => {
    const words = bannedWordsText
      .split(',')
      .map((w) => w.trim())
      .filter(Boolean);
    try {
      await fetch(`${BACKEND_URL}/api/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moderation: {
            ...(fullConfig?.moderation || { cooldownSeconds: 3, autoFilterProfanity: true, ttsMinCoins: 0 }),
            bannedWords: words
          }
        })
      });
      triggerSimulatedAlert('Filter Moderasi Diperbarui', `${words.length} kata terlarang akan disensor otomatis.`);
    } catch (_) { }
  };

  // Helper untuk merender Live Preview Widget di dalam Modal dengan Animasi Hidup
  const renderLiveWidgetPreview = () => {
    if (!activeCustomWidget) return null;

    const animClass = `anim-${modalAnimation}`;

    const getThemeClasses = () => {
      switch (modalTheme) {
        case 'dynamic-island':
          return 'bg-black/95 text-white rounded-full border border-white/15 shadow-[0_14px_45px_rgba(0,0,0,0.9)] px-5 py-3';
        case 'popup-card':
          return 'bg-gradient-to-r from-slate-900/95 via-cyan-950/90 to-slate-900/95 text-white rounded-2xl border-2 border-cyan-400 shadow-[0_14px_35px_rgba(6,182,212,0.35)] px-5 py-3.5 backdrop-blur-xl';
        case 'cyber-purple':
          return 'bg-[#120B24]/95 text-white rounded-2xl border-2 border-indigo-500 shadow-[0_0_35px_rgba(99,102,241,0.55)] px-5 py-3.5';
        case 'frosted-glass':
          return 'bg-white/15 backdrop-blur-xl text-white rounded-2xl border border-white/30 shadow-2xl px-5 py-3.5';
        case 'arcade-8bit':
          return 'bg-[#18221D] text-emerald-300 rounded-none border-4 border-emerald-400 shadow-[6px_6px_0px_#10B981] px-5 py-3 font-mono';
        case 'royal-gold':
          return 'bg-gradient-to-r from-[#1E170A] via-[#2F230D] to-[#1E170A] text-amber-100 rounded-2xl border-2 border-amber-400/90 shadow-[0_0_35px_rgba(245,158,11,0.45)] px-5 py-3.5';
        case 'viewer-visits':
          return 'bg-gradient-to-r from-[#09121e]/95 via-[#0f172a]/95 to-[#09121e]/95 text-white rounded-2xl border-2 border-emerald-400/80 shadow-[0_12px_35px_rgba(16,185,129,0.3)] px-5 py-3.5 backdrop-blur-xl';
        default:
          return 'bg-slate-900 text-white rounded-xl border border-slate-700 p-4';
      }
    };

    if (['chat_box', 'dock_chat', 'spotlight_pin'].includes(activeCustomWidget.id)) {
      if (activeCustomWidget.id === 'chat_box' && chatCustomDraft?.enabled) {
        return (
          <ChatCustomLiveStage
            chatCustom={chatCustomDraft}
            scale={modalScale}
            animClass={animClass}
            previewStep={previewStep}
            previewTriggerKey={previewTriggerKey}
            platforms={modalPlatforms}
          />
        );
      }

      const filteredPreviewPool = PREVIEW_CHAT_POOL.filter((item) => modalPlatforms?.[item.platKey] !== false);
      const chatPool = filteredPreviewPool.length > 0 ? filteredPreviewPool : PREVIEW_CHAT_POOL.slice(0, 1);

      if (activeCustomWidget.id === 'spotlight_pin') {
        const spotlightItem = chatPool[previewStep % chatPool.length];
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

      const firstChat = chatPool[previewStep % chatPool.length];
      const secondChat = chatPool[(previewStep + 1) % chatPool.length];

      if (modalTheme === 'popup-card') {
        const activePopChat = chatPool[previewStep % chatPool.length];
        return (
          <div style={{ transform: `scale(${modalScale / 100})` }} className="max-w-md w-full px-4">
            <div
              key={`single-popup-${previewTriggerKey}`}
              className={`${getThemeClasses()} ${animClass} flex items-center gap-3.5 relative overflow-hidden`}
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-400 via-sky-500 to-indigo-500 p-0.5 shrink-0 shadow-[0_0_12px_rgba(56,189,248,0.5)]">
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
              <p className="text-xs text-slate-300 mt-0.5 truncate">{firstChat.msg}</p>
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
                <span className="text-[9px] font-mono px-1.5 rounded bg-white/10 text-cyan-300">{secondChat.platform}</span>
              </div>
              <p className="text-xs text-white mt-0.5 leading-snug">{secondChat.msg}</p>
            </div>
          </div>
        </div>
      );
    }

    if (['gift_alert', 'follow_alert', 'like_float'].includes(activeCustomWidget.id)) {
      const isGift = activeCustomWidget.id === 'gift_alert';
      const isFollow = activeCustomWidget.id === 'follow_alert';
      const alertData = PREVIEW_ALERT_POOL[previewStep % PREVIEW_ALERT_POOL.length];
      const comboCount = ((previewStep % 8) + 1) * 15;

      return (
        <div style={{ transform: `scale(${modalScale / 100})` }} className="max-w-md w-full px-4 relative">
          <div key={`particles-${previewTriggerKey}`} className="pointer-events-none absolute inset-0 flex items-center justify-center">
            {[
              { left: '18%', delay: '0s', color: 'text-pink-400' },
              { left: '35%', delay: '0.15s', color: 'text-amber-400' },
              { left: '65%', delay: '0.08s', color: 'text-cyan-400' },
              { left: '82%', delay: '0.22s', color: 'text-rose-400' }
            ].map((p, idx) => (
              <div
                key={idx}
                className={`absolute bottom-8 ${p.color}`}
                style={{
                  left: p.left,
                  animation: `floatParticleUp 1.6s ease-out ${p.delay} forwards`
                }}
              >
                {isGift ? <Star className="w-5 h-5 fill-current" /> : <Heart className="w-5 h-5 fill-current" />}
              </div>
            ))}
          </div>

          <div key={previewTriggerKey} className={`${getThemeClasses()} ${animClass} text-center space-y-2.5 relative`}>
            <div className="absolute -top-3 -right-2 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 text-white text-[11px] font-black shadow-lg animate-bounce">
              {isGift ? `x${alertData.combo} COMBO` : !isFollow ? `${comboCount}x TAP!` : 'NEW!'}
            </div>

            <div className="anim-idle-bob inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-indigo-500 text-white shadow-xl mx-auto">
              {isGift ? <Gift className="w-7 h-7" /> : isFollow ? <Users className="w-7 h-7" /> : <Heart className="w-7 h-7 fill-white" />}
            </div>

            <div>
              <div className="text-[10px] uppercase tracking-widest font-extrabold opacity-85">
                {isGift ? `🎉 SULTAN GIFT (+${alertData.coins} COINS)` : isFollow ? '✨ FOLLOWER BARU BERGABUNG' : '❤️ LIKE MILESTONE BURST'}
              </div>
              <div className="text-base font-black mt-0.5">
                {isGift
                  ? `${alertData.user} mengirim ${alertData.giftName}!`
                  : isFollow
                    ? `${alertData.user} mulai mengikuti!`
                    : `${alertData.user} mengirim ${comboCount} Likes!`}
              </div>
              <p className="text-xs opacity-90 mt-1 italic">"{alertData.quote}"</p>
            </div>

            {isGift && (
              <div className="pt-1 flex items-center justify-center gap-1">
                <AudioWaveform className="w-3.5 h-3.5 text-cyan-400 mr-1" />
                {[0.1, 0.3, 0.15, 0.4, 0.2, 0.35, 0.12].map((d, i) => (
                  <span
                    key={i}
                    className="w-1 bg-cyan-400 rounded-full"
                    style={{ animation: `eqWave 0.65s ease-in-out ${d}s infinite` }}
                  />
                ))}
                <span className="text-[10px] font-mono text-cyan-300 ml-1.5">TTS Reading...</span>
              </div>
            )}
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
              <div className="flex items-center gap-2">
                {addedCoins > 0 && (
                  <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 animate-pulse">
                    +140 🪙
                  </span>
                )}
                <span className="font-mono">{dynamicCurrent} / {coinGoal} 🪙 ({pct}%)</span>
              </div>
            </div>
            <div className="w-full h-3.5 bg-black/60 rounded-full overflow-hidden p-0.5 border border-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-400 liquid-bar-stripes transition-all duration-700"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>
      );
    }

    if (activeCustomWidget.id === 'viewer_hud') {
      const ttCount = tiktokViewers > 0 ? tiktokViewers : 1180 + (previewStep % 9) * 17;
      const ytCount = youtubeViewers > 0 ? youtubeViewers : 240 + (previewStep % 5) * 6;
      const twCount = twitchViewers > 0 ? twitchViewers : 185 + (previewStep % 7) * 9;
      const ttTotalVisits = tiktokTotalVisits > 0 ? tiktokTotalVisits : 3420 + (previewStep * 13);
      const showTk = modalPlatforms?.tiktok !== false;
      const showYt = modalPlatforms?.youtube !== false;
      const showTw = modalPlatforms?.twitch !== false;

      return (
        <div style={{ transform: `scale(${modalScale / 100})` }}>
          <div key={previewTriggerKey} className={`${getThemeClasses()} ${animClass} flex items-center gap-4`}>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <span className="text-xs font-extrabold tracking-wide uppercase">LIVE</span>
            </div>
            {showTk && (
              <>
                <div className="h-4 w-px bg-white/20" />
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <span className="text-pink-400">TikTok:</span>
                  <span className="font-mono text-white transition-all">{ttCount.toLocaleString()}</span>
                </div>
                {modalTheme === 'viewer-visits' && (
                  <>
                    <div className="h-4 w-px bg-emerald-400/30" />
                    <div className="flex items-center gap-1.5 text-xs font-bold">
                      <span className="text-emerald-300">👁️ Total Mampir:</span>
                      <span className="font-mono text-emerald-400 font-extrabold transition-all">{ttTotalVisits.toLocaleString()}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono animate-pulse">+1</span>
                    </div>
                  </>
                )}
              </>
            )}
            {showYt && (
              <>
                <div className="h-4 w-px bg-white/20" />
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <span className="text-rose-400">YouTube:</span>
                  <span className="font-mono text-white transition-all">{ytCount.toLocaleString()}</span>
                </div>
              </>
            )}
            {showTw && (
              <>
                <div className="h-4 w-px bg-white/20" />
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  <span className="text-purple-400">Twitch:</span>
                  <span className="font-mono text-white transition-all">{twCount.toLocaleString()}</span>
                </div>
              </>
            )}
          </div>
        </div>
      );
    }

    // Leaderboard Preview (Mendukung Gift Coins, Donasi Rp, & Likes + Pilihan Top 3 / 5 / 10)
    const isDonationLb = activeCustomWidget.id === 'donation_rank';
    const isLikeLb = activeCustomWidget.id === 'like_rank';
    const basePoolNames = [
      'Sultan_Reza', 'Clarissa_22', 'Dimas_Stream', 'KevinTwitchID', 'NadiaPutri',
      'Budi_Santoso', 'Rian_Gamer', 'Fajar_Nugraha', 'Rina_Melati', 'Putra_ID'
    ];
    const previewRows = basePoolNames.slice(0, modalTopLimit).map((nm, idx) => {
      const bump = idx === 0 ? (previewStep % 5) * (isDonationLb ? 25000 : 120) : 0;
      const valStr = isDonationLb
        ? `Rp ${(Math.max(10000, (10 - idx) * 50000) + bump).toLocaleString('id-ID')}`
        : isLikeLb
          ? `${(Math.max(150, (10 - idx) * 420) + bump).toLocaleString('id-ID')} ❤️`
          : `${(Math.max(50, (10 - idx) * 250) + bump).toLocaleString('id-ID')} 🪙`;
      return {
        rank: String(idx + 1),
        name: idx === 0 && previewStep % 2 === 1 ? 'Clarissa_22' : idx === 1 && previewStep % 2 === 1 ? 'Sultan_Reza' : nm,
        val: valStr,
        isNewTop: idx === 0
      };
    });

    return (
      <div style={{ transform: `scale(${modalScale / 100})` }} className="max-w-sm w-full px-4 max-h-full overflow-y-auto">
        <div key={previewTriggerKey} className={`${getThemeClasses()} ${animClass} space-y-2`}>
          <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider border-b border-white/15 pb-2">
            <div className="flex items-center gap-2">
              {isLikeLb ? (
                <Heart className="w-4 h-4 text-pink-400 anim-idle-bob" />
              ) : (
                <Crown className={`w-4 h-4 ${isDonationLb ? 'text-emerald-400' : 'text-amber-400'} anim-idle-bob`} />
              )}
              <span>
                {isDonationLb
                  ? `Top ${modalTopLimit} Donatur Saweran`
                  : isLikeLb
                    ? `Top ${modalTopLimit} Tap-Tap Likes`
                    : `Top ${modalTopLimit} Sultan Gift`}
              </span>
            </div>
            <span className="text-[9px] font-mono text-emerald-400 animate-pulse">
              {isDonationLb ? 'IDR' : isLikeLb ? 'LIKES' : 'COINS'}
            </span>
          </div>
          <div className="space-y-1.5 max-h-72 overflow-y-auto pr-0.5">
            {previewRows.map((r) => (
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
                <span
                  className={`font-mono font-bold ${
                    isDonationLb ? 'text-emerald-300' : isLikeLb ? 'text-pink-300' : 'text-amber-300'
                  }`}
                >
                  {r.val}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const totalViewers = tiktokViewers + youtubeViewers + twitchViewers;
  const formattedLikes = totalLikes >= 1000 ? `${(totalLikes / 1000).toFixed(1)}K` : totalLikes.toLocaleString();

  return (
    <div className="flex h-screen w-full bg-[#0B0D14] text-slate-200 font-sans select-none overflow-hidden antialiased">
      {/* Inject Custom Keyframe Styles */}
      <style>{STUDIO_ANIMATION_STYLES}</style>

      {/* ===================== 1. SLIM STUDIO SIDEBAR ===================== */}
      <aside className="w-64 border-r border-slate-800/80 bg-[#0E111A] flex flex-col justify-between z-20 shrink-0">
        <div>
          {/* Logo Brand Header */}
          <div className="h-16 px-5 border-b border-slate-800/70 flex items-center gap-3">
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 shadow-lg shadow-indigo-500/25 text-white font-black text-lg">
              V
              {engineActive && serverOnline && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 border-2 border-[#0E111A]"></span>
                </span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-white text-[15px] tracking-tight">Vexora Stream</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">PRO</span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">Unified Live Suite v5.2</p>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="p-3 space-y-1">
            <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Studio Menu</div>

            <button
              onClick={() => setActiveTab('engine')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${activeTab === 'engine'
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`}
            >
              <div className="flex items-center gap-2.5">
                <Radio className="w-4 h-4" />
                <span>Dual Engine</span>
              </div>
              <span className={`w-2 h-2 rounded-full ${engineActive ? 'bg-emerald-400 ring-2 ring-emerald-400/30' : 'bg-slate-600'}`}></span>
            </button>

            <button
              onClick={() => setActiveTab('widgets')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${activeTab === 'widgets'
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
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${activeTab === 'chat'
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`}
            >
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4" />
                <span>Live Chat & Dock</span>
              </div>
              <span className="flex h-2 w-2 relative">
                <span className={`animate-pulse rounded-full h-2 w-2 ${chatMessages.length > 0 ? 'bg-rose-500' : 'bg-slate-600'}`}></span>
              </span>
            </button>

            <button
              onClick={() => setActiveTab('sounds')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${activeTab === 'sounds'
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`}
            >
              <div className="flex items-center gap-2.5">
                <Headphones className="w-4 h-4" />
                <span>Suara &amp; Media Alert</span>
              </div>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold">
                PRIVAT
              </span>
            </button>

            <button
              onClick={() => setActiveTab('donations')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${activeTab === 'donations'
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`}
            >
              <div className="flex items-center gap-2.5">
                <Crown className="w-4 h-4" />
                <span>Donasi Indonesia</span>
              </div>
              <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold border ${saweriaConnected
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                }`}>
                {saweriaConnected ? 'LIVE' : 'ID'}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('rules')}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${activeTab === 'rules'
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
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${activeTab === 'goals'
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
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${activeTab === 'moderation'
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

        {/* Sidebar Footer Controls */}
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

        {/* TOP STATUS BAR */}
        <header className="h-16 border-b border-slate-800/80 bg-[#0E111A]/90 px-6 flex items-center justify-between gap-4 z-10 shrink-0">

          {/* Platform Status Indicators (Menyesuaikan platform yang di-ON-kan Streamer) */}
          <div className="flex items-center gap-2.5">
            {activePlatforms.tiktok !== false && (
              <button
                onClick={() => setActiveTab('engine')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition cursor-pointer ${tiktokConnected
                  ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
              >
                <span className={`w-2 h-2 rounded-full ${tiktokConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`}></span>
                <span>TikTok: {tiktokConnected ? `@${tiktokUser || 'live'}` : 'Offline'}</span>
              </button>
            )}

            {activePlatforms.youtube !== false && (
              <button
                onClick={() => setActiveTab('engine')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition cursor-pointer ${youtubeConnected
                  ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
                  : 'bg-rose-950/30 border-rose-900/40 text-rose-300'
                  }`}
              >
                <span className={`w-2 h-2 rounded-full ${youtubeConnected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`}></span>
                <span>YouTube: {youtubeConnected ? 'Live' : 'Standby'}</span>
              </button>
            )}

            {activePlatforms.twitch !== false && (
              <button
                onClick={() => setActiveTab('engine')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition cursor-pointer ${twitchConnected
                  ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
                  : 'bg-purple-950/30 border-purple-900/40 text-purple-300'
                  }`}
              >
                <span className={`w-2 h-2 rounded-full ${twitchConnected ? 'bg-emerald-400 animate-pulse' : 'bg-purple-500'}`}></span>
                <span>Twitch: {twitchConnected ? `#${twitchChannel || 'live'}` : 'Standby'}</span>
              </button>
            )}

            <button
              onClick={() => setActiveTab('donations')}
              className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition cursor-pointer ${saweriaConnected
                ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
                : 'bg-amber-950/30 border-amber-900/40 text-amber-300'
                }`}
            >
              <span className={`w-2 h-2 rounded-full ${saweriaConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
              <span>Donasi ID: {saweriaConnected ? 'Saweria Live' : 'Siap'}</span>
            </button>

            <div className="hidden xl:flex items-center gap-2 px-2.5 py-1 text-[11px] text-slate-400 bg-slate-900/60 rounded-lg border border-slate-800">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              <span>Ping: <strong className="text-slate-200 font-mono">{serverOnline ? `${pingMs}ms` : '--'}</strong></span>
            </div>
          </div>

          {/* Quick Metrics Ticker (Memoized agar tidak membebani re-render) */}
          <TopMetricsTicker
            tiktokViewers={tiktokViewers}
            youtubeViewers={youtubeViewers}
            twitchViewers={twitchViewers}
            formattedLikes={formattedLikes}
            coinCurrent={coinCurrent}
            activePlatforms={activePlatforms}
          />

          {/* Action Hub Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleEcoMode}
              title="Matikan efek blur berat & batasi partikel di OBS agar FPS game maksimal"
              className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-xl text-xs font-semibold transition cursor-pointer ${ecoMode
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

          {/* VIEW: 1. OVERLAY HUB */}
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
                    onClick={() => handleCopy(`${OBS_BASE_URL}/overlay/all-in-one`, 'all_pack')}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-[#131620] hover:bg-slate-800 border border-slate-700 rounded-xl text-xs font-semibold text-slate-200 transition cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{copiedId === 'all_pack' ? 'Tersalin!' : 'Salin All-in-One Overlay'}</span>
                  </button>
                </div>
              </div>

              {/* KATEGORI 1: CHAT & DOCKS */}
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
                    const cleanPreset = CHAT_STYLE_PRESETS.find((p) => p.id === item.selectedTheme);
                    const themeObj = OVERLAY_THEMES.find((t) => t.id === item.selectedTheme);
                    const resolvedThemeLabel =
                      item.id === 'chat_box' && fullConfig?.chatOverlayCustom?.enabled
                        ? cleanPreset?.name || 'Polos / Full Custom'
                        : cleanPreset?.name || themeObj?.name;
                    const fullUrl = getDynamicObsUrl(item, item.selectedTheme, item.scale, item.animation);
                    return (
                      <WidgetCard
                        key={item.id}
                        item={item}
                        themeName={resolvedThemeLabel}
                        fullUrl={fullUrl}
                        accentColor="indigo"
                        isCopied={copiedId === item.id}
                        onToggle={toggleWidget}
                        onCustomize={openCustomizeModal}
                        onTest={handleTestOverlayInObs}
                        onCopy={handleCopy}
                      />
                    );
                  })}
                </div>
              </div>

              {/* KATEGORI 2: ALERTS & POPUPS */}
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
                    const themeObj = OVERLAY_THEMES.find((t) => t.id === item.selectedTheme);
                    const fullUrl = getDynamicObsUrl(item, item.selectedTheme, item.scale, item.animation);
                    return (
                      <WidgetCard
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
                      />
                    );
                  })}
                </div>
              </div>

              {/* KATEGORI 3: COUNTERS & GOALS */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
                    <Trophy className="w-4 h-4 text-amber-400" />
                    <span>Counters & Goals</span>
                  </div>
                  <span className="text-[11px] text-slate-400">Target progres & klasemen donatur</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {widgets.filter((w) => w.cat === 'counters').map((item) => {
                    const themeObj = OVERLAY_THEMES.find((t) => t.id === item.selectedTheme);
                    const isLbItem = ['gift_rank', 'donation_rank', 'like_rank'].includes(item.id);
                    const displayThemeLabel = isLbItem
                      ? `${themeObj?.name || 'Default'} • Top ${item.topLimit || 5}`
                      : themeObj?.name;
                    const fullUrl = getDynamicObsUrl(item, item.selectedTheme, item.scale, item.animation, item.topLimit);
                    return (
                      <WidgetCard
                        key={item.id}
                        item={item}
                        themeName={displayThemeLabel}
                        fullUrl={fullUrl}
                        accentColor="amber"
                        isCopied={copiedId === item.id}
                        onToggle={toggleWidget}
                        onCustomize={openCustomizeModal}
                        onTest={handleTestOverlayInObs}
                        onCopy={handleCopy}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* VIEW: 2. MULTI ENGINE & KONEKSI */}
          {activeTab === 'engine' && (
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="p-6 rounded-2xl bg-gradient-to-r from-[#131620] via-[#151A28] to-indigo-950/40 border border-slate-800 shadow-xl space-y-4">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className={`flex h-2.5 w-2.5 rounded-full ${engineActive ? 'bg-emerald-400 ring-4 ring-emerald-400/20' : 'bg-slate-600'}`}></span>
                      <h2 className="text-xl font-bold text-white tracking-tight">Vexora Multi-Live Engine</h2>
                    </div>
                    <p className="text-xs text-slate-400 max-w-xl">
                      Tidak semua streamer menggunakan semua platform — nyalakan <strong className="text-white">ON / OFF</strong> hanya pada platform yang Anda pakai agar tampilan Studio, Viewer Counter, &amp; Overlay OBS bersih tanpa angka 0 yang tidak terpakai.
                    </p>
                  </div>

                  <button
                    onClick={handleToggleEngine}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs transition-all shadow-lg cursor-pointer ${engineActive
                      ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-600/20'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                      }`}
                  >
                    {engineActive ? <Square className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                    <span>{engineActive ? 'Stop Engine' : 'Start Engine'}</span>
                  </button>
                </div>

                <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-bold text-slate-200">
                    🎯 Pilih Platform Streaming yang Anda Gunakan:
                  </span>
                  <PlatformTogglePills
                    platforms={activePlatforms}
                    onChange={handleUpdateActivePlatforms}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {/* TikTok Card */}
                <div className={`p-5 rounded-2xl bg-[#131620] border space-y-4 transition ${activePlatforms.tiktok === false ? 'border-slate-800/50 opacity-50' : 'border-slate-800'}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-pink-500 font-black border border-slate-700">
                        TT
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">TikTok Live</h3>
                        <p className="text-[11px] text-slate-400">
                          Penonton: <strong className="text-pink-400 font-mono">{tiktokViewers.toLocaleString()}</strong> • Tanpa login password
                        </p>
                      </div>
                    </div>
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${tiktokConnected
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}>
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
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${tiktokConnected
                          ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                          }`}
                      >
                        {tkConnecting ? 'Proses...' : tiktokConnected ? 'Putuskan' : 'Hubungkan'}
                      </button>
                    </div>
                  </div>

                  {/* EulerStream API Key (Gratis) */}
                  <div className="pt-2 border-t border-slate-800/80 space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <label className="font-medium text-slate-300 flex items-center gap-1.5">
                        <span className="text-cyan-400 font-bold">🔑 EulerStream Sign API Key</span>
                        <span className="text-[10px] text-slate-500">(Wajib jika IP dibatasi)</span>
                      </label>
                      <a
                        href="https://www.eulerstream.com"
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] text-cyan-400 hover:underline"
                      >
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

                {/* YouTube Card */}
                <div className={`p-5 rounded-2xl bg-[#131620] border space-y-4 transition ${activePlatforms.youtube === false ? 'border-slate-800/50 opacity-50' : 'border-slate-800'}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-rose-500 font-black border border-slate-700">
                        YT
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">YouTube Live</h3>
                        <p className="text-[11px] text-slate-400">
                          Penonton: <strong className="text-rose-400 font-mono">{youtubeViewers.toLocaleString()}</strong> • URL / Handle / ID
                        </p>
                      </div>
                    </div>
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${youtubeConnected
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}>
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
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${youtubeConnected
                          ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          : 'bg-rose-600 hover:bg-rose-500 text-white'
                          }`}
                      >
                        {ytConnecting ? 'Proses...' : youtubeConnected ? 'Putuskan' : 'Hubungkan'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Twitch Card */}
                <div className={`p-5 rounded-2xl bg-[#131620] border space-y-4 transition ${activePlatforms.twitch === false ? 'border-slate-800/50 opacity-50' : 'border-slate-800'}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-purple-400 font-black border border-slate-700">
                        TW
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white">Twitch Live</h3>
                        <p className="text-[11px] text-slate-400">
                          Penonton: <strong className="text-purple-400 font-mono">{twitchViewers.toLocaleString()}</strong> • Tanpa login OAuth
                        </p>
                      </div>
                    </div>
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${twitchConnected
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}>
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
                        className={`px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${twitchConnected
                          ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                          : 'bg-purple-600 hover:bg-purple-500 text-white'
                          }`}
                      >
                        {twConnecting ? 'Proses...' : twitchConnected ? 'Putuskan' : 'Hubungkan'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Shortcut Card ke Integrasi Web Donasi Indonesia */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-950/35 via-[#131620] to-emerald-950/30 border border-amber-500/35 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
                    <Crown className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-white">Saweria, Sociabuzz, Trakteer, BagiBagi, Tako &amp; KaryaKarsa</h3>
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
                  Buka Panel Donasi Indonesia &rarr;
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

          {/* VIEW: 3. LIVE CHAT & DOCK */}
          {activeTab === 'chat' && (
            <div className="h-full max-w-6xl mx-auto flex flex-col lg:flex-row gap-5">
              {/* Left Column: Live Feed */}
              <div className="flex-1 flex flex-col rounded-2xl bg-[#131620] border border-slate-800 overflow-hidden shadow-xl">
                <div className="p-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-[#0E111A]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {['all', 'gift', 'chat'].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setChatFilter(tab)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${chatFilter === tab ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'
                          }`}
                      >
                        {tab === 'all' ? 'Semua Feed' : tab === 'gift' ? 'Gift & Donasi' : 'Chat Saja'}
                      </button>
                    ))}
                    <div className="h-4 w-px bg-slate-800 mx-0.5 hidden sm:block" />
                    {[
                      { id: 'all', label: 'Semua Plat' },
                      { id: 'tiktok', label: 'TT' },
                      { id: 'youtube', label: 'YT' },
                      { id: 'twitch', label: 'TW' },
                      { id: 'donation', label: 'Saweran' }
                    ].map((pf) => (
                      <button
                        key={pf.id}
                        onClick={() => setChatPlatFilter(pf.id)}
                        className={`px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                          chatPlatFilter === pf.id
                            ? 'bg-cyan-600/30 text-cyan-200 border border-cyan-500/40'
                            : 'text-slate-400 hover:text-slate-200 bg-slate-900/60'
                        }`}
                      >
                        {pf.label}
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
                    <button
                      onClick={handleClearFeed}
                      className="p-1.5 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                      title="Bersihkan Chat"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Pinned Spotlight Banner */}
                {pinnedMsg && (
                  <div className="px-4 py-2.5 bg-indigo-950/40 border-b border-indigo-800/40 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <Pin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="text-[11px] font-bold text-amber-300 shrink-0">{pinnedMsg.user}:</span>
                      <span className="text-xs text-slate-200 truncate">{pinnedMsg.text}</span>
                    </div>
                    <button
                      onClick={handleUnpin}
                      className="text-[10px] text-slate-400 hover:text-white shrink-0 cursor-pointer"
                    >
                      Lepas Pin
                    </button>
                  </div>
                )}

                {/* Messages List */}
                <div className="flex-1 p-4 overflow-y-auto space-y-2.5">
                  {chatMessages.filter((m) => {
                    const matchType = chatFilter === 'all' || m.type === chatFilter;
                    const isDon = ['saweria', 'sociabuzz', 'trakteer', 'bagibagi', 'tako', 'karyakarsa', 'donation'].includes(m.platform);
                    const matchPlat =
                      chatPlatFilter === 'all' ||
                      (chatPlatFilter === 'donation' ? isDon : m.platform === chatPlatFilter);
                    return matchType && matchPlat;
                  }).length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-12 text-slate-500 text-xs">
                      <MessageSquare className="w-8 h-8 mb-2 opacity-40" />
                      <p>Belum ada pesan masuk. Hubungkan TikTok/YouTube/Twitch di Dual Engine atau klik "Simulasi Chat Masuk".</p>
                    </div>
                  ) : (
                    chatMessages
                      .filter((m) => {
                        const matchType = chatFilter === 'all' || m.type === chatFilter;
                        const isDon = ['saweria', 'sociabuzz', 'trakteer', 'bagibagi', 'tako', 'karyakarsa', 'donation'].includes(m.platform);
                        const matchPlat =
                          chatPlatFilter === 'all' ||
                          (chatPlatFilter === 'donation' ? isDon : m.platform === chatPlatFilter);
                        return matchType && matchPlat;
                      })
                      .map((msg) => (
                        <ChatMessageItem key={msg.id} msg={msg} onPin={handlePinMessage} />
                      ))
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
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Kirim</span>
                  </button>
                </form>
              </div>

              {/* Right Column: Quick TTS & Dock Copy */}
              <div className="w-full lg:w-80 space-y-4 shrink-0">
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

                  <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
                    <div className="text-[10px] font-semibold text-slate-400">Platform yang Dibacakan TTS:</div>
                    <PlatformTogglePills
                      compact
                      includeDonation
                      platforms={ttsPlatforms}
                      onChange={handleUpdateTtsPlatforms}
                    />
                  </div>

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

                <div className="p-4 rounded-2xl bg-gradient-to-br from-[#131620] to-emerald-950/25 border border-emerald-500/35 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">Chat Overlay OBS (Polos / Custom)</span>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      PRO STREAM
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Ingin tampilan chat polos transparan tanpa kotak seperti stream besar, atau kustomisasi font, ukuran, warna &amp; outline penuh?
                  </p>
                  <button
                    onClick={() => {
                      const chatWidget = widgets.find((w) => w.id === 'chat_box');
                      if (chatWidget) openCustomizeModal(chatWidget);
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

          {/* VIEW: 3B. SUARA MANUAL, AUDIO PRIVAT STREAMER & MEDIA ALERT */}
          {activeTab === 'sounds' && (
            <SoundAndMediaPanel
              backendUrl={BACKEND_URL}
              soundNotifications={fullConfig?.soundNotifications}
              followSubSources={fullConfig?.followSubSources}
              alertMedia={fullConfig?.alertMedia}
              customUploads={fullConfig?.customUploads}
              onSaveConfig={handleSavePartialConfig}
              onNotify={triggerSimulatedAlert}
            />
          )}

          {/* VIEW: 3C. INTEGRASI SEMUA WEB DONASI INDONESIA */}
          {activeTab === 'donations' && (
            <IndonesianDonationsPanel
              backendUrl={BACKEND_URL}
              obsBaseUrl={OBS_BASE_URL}
              saweriaConnected={saweriaConnected}
              totalDonationsIdr={totalDonationsIdr}
              donationsConfig={fullConfig?.donationsConfig}
              copiedId={copiedId}
              onCopy={handleCopy}
              onSaveConfig={handleSavePartialConfig}
              onNotify={triggerSimulatedAlert}
            />
          )}

          {/* VIEW: 4. MULTI GIFT & VIDEO RULES */}
          {activeTab === 'rules' && (
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div>
                  <h2 className="text-lg font-bold text-white">Multi Gift & Video Reaction</h2>
                  <p className="text-xs text-slate-400">Putar video animasi WebM/MP4/GIF &amp; efek suara sesuai antrean saat menerima gift atau donasi tertentu.</p>
                </div>
                <button
                  onClick={() => setShowAddRuleForm(!showAddRuleForm)}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{showAddRuleForm ? 'Tutup Form' : 'Tambah Aturan Baru'}</span>
                </button>
              </div>

              {/* Form Tambah Aturan Baru */}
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
                          {BUILTIN_SOUND_PRESETS.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.label}
                            </option>
                          ))}
                        </optgroup>
                        {(fullConfig?.customUploads?.sounds || []).length > 0 && (
                          <optgroup label="Sound Upload Sendiri">
                            {fullConfig.customUploads.sounds.map((s) => (
                              <option key={s.id} value={s.url}>
                                🔊 {s.name}
                              </option>
                            ))}
                          </optgroup>
                        )}
                      </select>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-[11px] text-slate-400 mb-1">URL Media GIF/WebM/MP4 atau Upload dari PC</label>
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
                          <input
                            type="file"
                            accept=".gif,.webm,.mp4,.webp,.png"
                            onChange={handleRuleMediaUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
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
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <PlatformTogglePills
                      label="Aktifkan Rule untuk Platform:"
                      includeDonation
                      platforms={newRule.platforms}
                      onChange={(nextPlats) => setNewRule({ ...newRule, platforms: nextPlats })}
                    />
                    <div className="flex justify-end gap-2 ml-auto">
                      <button
                        type="button"
                        onClick={() => setShowAddRuleForm(false)}
                        className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300 cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white cursor-pointer"
                      >
                        Simpan Aturan
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {giftRules.map((rule) => {
                  const mediaSrc = resolveBackendAssetUrl(rule.raw?.mediaUrl, BACKEND_URL);
                  const isVid = isVideoMediaUrl(rule.raw?.mediaUrl);
                  return (
                    <div key={rule.id} className="p-5 rounded-2xl bg-[#131620] border border-slate-800 space-y-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-sm font-bold text-white">{rule.name}</h3>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            {rule.trigger}
                          </span>
                        </div>

                        <div className="aspect-video rounded-xl bg-[#0B0D14] border border-slate-800 flex items-center justify-center overflow-hidden">
                          {mediaSrc ? (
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
                        </div>

                        <div className="mt-3 space-y-2">
                          <div className="flex items-center gap-2 text-[11px] text-slate-300">
                            <Music className="w-3.5 h-3.5 text-pink-400" />
                            <span>SFX: <strong className="text-white">{rule.sfx}</strong></span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-[#0B0D14] border border-slate-800 text-[11px] text-slate-400 italic">
                            "{rule.tts}"
                          </div>
                          <div className="pt-1">
                            <PlatformTogglePills
                              compact
                              includeDonation
                              platforms={rule.raw?.platforms}
                              onChange={(nextPlats) => handleUpdateRulePlatforms(rule.id, nextPlats)}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-3 border-t border-slate-800">
                        <button
                          onClick={() => handleTestRule(rule)}
                          className="flex-1 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 rounded-xl text-xs font-semibold transition cursor-pointer"
                        >
                          Test Rule
                        </button>
                        <button
                          onClick={() => handleDeleteRule(rule.id)}
                          className="p-2 rounded-xl bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VIEW: 5. GOALS & LEADERBOARD (3 KATEGORI TERPISAH + PILIHAN TOP 3 / 5 / 10) */}
          {activeTab === 'goals' && (
            <div className="max-w-6xl mx-auto space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-800">
                <div>
                  <h2 className="text-lg font-bold text-white">Target Live Stream &amp; 3 Leaderboard Mandiri</h2>
                  <p className="text-xs text-slate-400">
                    Dipisahkan murni antara <strong>Gift Koin (🪙)</strong>, <strong>Donasi Saweran (Rp)</strong>, dan <strong>Tap-Tap Likes (❤️)</strong> dengan pilihan Top 3, 5, atau 10.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#131620] border border-slate-800">
                    <span className="text-[10px] font-bold text-slate-400 px-2">Tampilkan:</span>
                    {[3, 5, 10].map((num) => (
                      <button
                        key={num}
                        onClick={() => handleApplyLimitToObsWidgets(num)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                          studioLbLimit === num
                            ? 'bg-indigo-600 text-white shadow'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Top {num}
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

              {/* 3 Target Goal Bars */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-[#131620] border border-slate-800 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Gift className="w-4 h-4 text-amber-400" />
                      Target Koin Gift (🪙)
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
                    <button
                      onClick={() => handleUpdateGoal('giftGoal', coinGoal)}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition cursor-pointer"
                    >
                      Simpan
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#131620] border border-slate-800 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Crown className="w-4 h-4 text-emerald-400" />
                      Target Donasi Saweran (Rp)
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
                    <button
                      onClick={() => handleUpdateGoal('donationGoal', donationGoal)}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition cursor-pointer"
                    >
                      Simpan
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#131620] border border-slate-800 space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Heart className="w-4 h-4 text-pink-500 fill-pink-500/30" />
                      Target Likes (❤️)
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
                    <button
                      onClick={() => handleUpdateGoal('likeGoal', likeGoal)}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition cursor-pointer"
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              </div>

              {/* 3 Live Leaderboards Terpisah (Gift Coins, Donasi Rp, & Tap-Tap Likes) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* 1. Top Sultan Gift (Coins) */}
                <div className="p-5 rounded-2xl bg-[#131620] border border-amber-500/30 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <span className="text-xs font-extrabold text-white flex items-center gap-2">
                      <Crown className="w-4 h-4 text-amber-400" />
                      Top {studioLbLimit} Sultan Gift (Coins)
                    </span>
                    <button
                      onClick={() => handleResetLeaderboard('gifts')}
                      title="Reset khusus klasemen Gift Koin"
                      className="text-[10px] text-slate-400 hover:text-rose-400 transition cursor-pointer"
                    >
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

                {/* 2. Top Donatur Saweran (Rp) */}
                <div className="p-5 rounded-2xl bg-[#131620] border border-emerald-500/30 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <span className="text-xs font-extrabold text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-400" />
                      Top {studioLbLimit} Donatur Saweran (Rp)
                    </span>
                    <button
                      onClick={() => handleResetLeaderboard('donations')}
                      title="Reset khusus klasemen Donasi Rupiah"
                      className="text-[10px] text-slate-400 hover:text-rose-400 transition cursor-pointer"
                    >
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

                {/* 3. Top Tap-Tap Likes */}
                <div className="p-5 rounded-2xl bg-[#131620] border border-pink-500/30 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <span className="text-xs font-extrabold text-white flex items-center gap-2">
                      <Heart className="w-4 h-4 text-rose-400" />
                      Top {studioLbLimit} Pengetuk Layar (Likes)
                    </span>
                    <button
                      onClick={() => handleResetLeaderboard('likes')}
                      title="Reset khusus klasemen Tap-Tap Likes"
                      className="text-[10px] text-slate-400 hover:text-rose-400 transition cursor-pointer"
                    >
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

          {/* VIEW: 6. CUSTOM COMMANDS & MODERASI */}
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
                <form onSubmit={handleAddCommand} className="p-4 rounded-2xl bg-[#131620] border border-indigo-500/40 space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Trigger (!perintah)</label>
                      <input
                        type="text"
                        required
                        value={newCmd.trigger}
                        onChange={(e) => setNewCmd({ ...newCmd, trigger: e.target.value })}
                        placeholder="!mabar"
                        className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Cooldown (Detik)</label>
                      <input
                        type="number"
                        min="1"
                        value={newCmd.cooldownSec}
                        onChange={(e) => setNewCmd({ ...newCmd, cooldownSec: Number(e.target.value) || 5 })}
                        className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Pesan Balasan Banner</label>
                      <input
                        type="text"
                        required
                        value={newCmd.response}
                        onChange={(e) => setNewCmd({ ...newCmd, response: e.target.value })}
                        placeholder="ID Mabar MLBB: 1234567"
                        className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <button
                      type="submit"
                      className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition cursor-pointer"
                    >
                      Simpan Command
                    </button>
                  </div>
                  <PlatformTogglePills
                    label="Aktif di Platform:"
                    platforms={newCmd.platforms}
                    onChange={(nextPlats) => setNewCmd({ ...newCmd, platforms: nextPlats })}
                  />
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {commands.map((c) => (
                  <div key={c.id} className="p-4 rounded-2xl bg-[#131620] border border-slate-800 space-y-2.5 flex flex-col justify-between">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-300 font-mono text-xs font-bold">
                          {c.cmd}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-400">Cooldown: {c.cooldown}</span>
                          <button
                            onClick={() => handleDeleteCommand(c.id)}
                            className="p-1 text-slate-500 hover:text-rose-400 transition cursor-pointer"
                            title="Hapus Command"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">"{c.reply}"</p>
                      <PlatformTogglePills
                        compact
                        platforms={c.raw?.platforms}
                        onChange={(nextPlats) => handleUpdateCommandPlatforms(c.id, nextPlats)}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-2xl bg-[#131620] border border-slate-800 space-y-3">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Daftar Kata Diblokir (Auto-Censor ***)</h3>
                <textarea
                  value={bannedWordsText}
                  onChange={(e) => setBannedWordsText(e.target.value)}
                  rows={2}
                  className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                />
                <button
                  onClick={handleSaveModeration}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition cursor-pointer"
                >
                  Simpan Filter Kata
                </button>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* =====================================================================
          4. MODAL KUSTOMISASI TEMA & LIVE PREVIEW INTERAKTIF
         ===================================================================== */}
      {activeCustomWidget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 md:p-6">
          <div className="w-full max-w-5xl h-[86vh] max-h-[720px] rounded-3xl bg-[#0F121B] border border-slate-800 shadow-[0_25px_70px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden">

            {/* Modal Top Header */}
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

            {/* Modal Split Body */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">

              {/* PANEL KIRI: PILIHAN TEMA, PARAMETER & COPY URL */}
              <div className="w-full md:w-88 lg:w-96 border-r border-slate-800/90 bg-[#0E111A] p-5 flex flex-col justify-between overflow-y-auto shrink-0">
                <div className="space-y-5">

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 shrink-0">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-white tracking-tight">Vexora {activeCustomWidget.name.split(' ')[0]} Theme</h3>
                      <p className="text-[11px] text-slate-400">Pilih gaya visual untuk OBS Browser Source</p>
                    </div>
                  </div>

                  {/* Theme Cards Selector OR Full Chat Customizer */}
                  {activeCustomWidget.id === 'chat_box' ? (
                    <ChatCustomizerSidebarControls
                      classicThemes={OVERLAY_THEMES}
                      modalTheme={modalTheme}
                      setModalTheme={setModalTheme}
                      chatCustom={chatCustomDraft}
                      setChatCustom={setChatCustomDraft}
                      onTriggerPreview={() => setPreviewTriggerKey((prev) => prev + 1)}
                    />
                  ) : (
                    <div className="space-y-2">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">1. Pilih Gaya Tema</label>
                      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                        {OVERLAY_THEMES.map((theme) => {
                          const isSelected = modalTheme === theme.id;
                          return (
                            <button
                              key={theme.id}
                              onClick={() => {
                                setModalTheme(theme.id);
                                setPreviewTriggerKey((prev) => prev + 1);
                              }}
                              className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${isSelected
                                ? 'bg-indigo-950/50 border-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.18)]'
                                : 'bg-[#141824] border-slate-800/90 hover:border-slate-700'
                                }`}
                            >
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className={`text-sm font-bold ${isSelected ? 'text-white' : 'text-slate-200'}`}>
                                    {theme.name}
                                  </span>
                                  <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                                    {theme.badge}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-400 mt-0.5">{theme.subtitle}</div>
                              </div>

                              <div className={`w-5 h-5 rounded-full flex items-center justify-center border ${isSelected ? 'border-indigo-400 bg-indigo-500 text-white' : 'border-slate-700'
                                }`}>
                                {isSelected && <Check className="w-3 h-3" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Parameter Tambahan: Pilih Platform ON/OFF (TT/YT/TW), Jumlah Peringkat, Skala & Animasi */}
                  <div className="space-y-3 pt-2 border-t border-slate-800/80">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        🎯 Platform Aktif di Widget Ini (ON / OFF)
                      </label>
                      <PlatformTogglePills
                        includeDonation={['gift_alert', 'goal_bar', 'donation_rank'].includes(activeCustomWidget.id)}
                        platforms={modalPlatforms}
                        onChange={(nextPlats) => {
                          setModalPlatforms(nextPlats);
                          setPreviewTriggerKey((prev) => prev + 1);
                        }}
                      />
                    </div>
                    {['gift_rank', 'donation_rank', 'like_rank'].includes(activeCustomWidget.id) && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Jumlah Peringkat Tampil di OBS
                        </label>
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
                            className={`py-1.5 px-2 rounded-lg text-[10px] font-semibold border transition cursor-pointer ${modalAnimation === anim.id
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

                {/* Bottom Dynamic URL & CTA Apply & Copy */}
                <div className="pt-4 mt-4 border-t border-slate-800 space-y-2.5">
                  <div className="p-2.5 rounded-xl bg-[#090B10] border border-slate-800/90">
                    <div className="text-[10px] text-slate-400 font-semibold mb-0.5">URL Browser Source OBS:</div>
                    <div className="text-[11px] font-mono text-cyan-400 truncate select-all">
                      {getDynamicObsUrl(activeCustomWidget)}
                    </div>
                  </div>

                  <button
                    onClick={handleApplyAndCopyModal}
                    className={`w-full py-3 px-4 rounded-xl font-bold text-xs text-white flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${modalCopied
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

              {/* PANEL KANAN: KANVAS LIVE PREVIEW INTERAKTIF */}
              <div
                className={`flex-1 relative flex flex-col justify-between overflow-hidden transition-colors duration-300 ${previewBg === 'greenscreen'
                  ? 'bg-[#00B140]'
                  : previewBg === 'bright'
                    ? 'bg-gradient-to-br from-sky-200 via-amber-100 to-slate-100'
                    : previewBg === 'game'
                      ? 'bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900'
                      : 'bg-[#090B10]'
                  }`}
                style={
                  previewBg === 'grid'
                    ? {
                      backgroundImage: 'radial-gradient(#262D40 1.2px, transparent 1.2px)',
                      backgroundSize: '22px 22px'
                    }
                    : undefined
                }
              >
                {/* Top Canvas Toolbar */}
                <div className="p-4 flex flex-wrap items-center justify-between gap-2 z-10">
                  <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/60 backdrop-blur-md border border-white/10">
                    <button
                      onClick={() => setPreviewBg('grid')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${previewBg === 'grid' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white'
                        }`}
                    >
                      Dark Grid
                    </button>
                    <button
                      onClick={() => setPreviewBg('game')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${previewBg === 'game' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white'
                        }`}
                    >
                      Game Scene
                    </button>
                    <button
                      onClick={() => setPreviewBg('bright')}
                      title="Tes keterbacaan teks polos di layar game yang terang benderang"
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${previewBg === 'bright' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:text-white'
                        }`}
                    >
                      ☀️ Siang Terang
                    </button>
                    <button
                      onClick={() => setPreviewBg('greenscreen')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${previewBg === 'greenscreen' ? 'bg-emerald-600 text-white' : 'text-slate-300 hover:text-white'
                        }`}
                    >
                      Green Screen
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {activeCustomWidget.id === 'chat_box' && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-black/70 backdrop-blur-md border border-cyan-500/40 text-[11px] font-bold text-cyan-300">
                        <Clock className="w-3.5 h-3.5" />
                        <span>
                          {(chatCustomDraft?.fadeOutSec ?? 15) > 0
                            ? `Hilang Otomatis: ${chatCustomDraft?.fadeOutSec ?? 15} dtk`
                            : 'Mode: Permanen'}
                        </span>
                      </span>
                    )}

                    <button
                      onClick={() => setAutoLoopPreview(!autoLoopPreview)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl backdrop-blur-md border text-xs font-semibold transition cursor-pointer ${autoLoopPreview
                        ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300'
                        : 'bg-black/70 border-white/15 text-slate-300 hover:text-white'
                        }`}
                    >
                      <Repeat
                        className={`w-3.5 h-3.5 ${autoLoopPreview ? 'animate-spin' : ''}`}
                        style={autoLoopPreview ? { animationDuration: '4s' } : undefined}
                      />
                      <span>{autoLoopPreview ? 'Auto-Loop: ON' : 'Auto-Loop: OFF'}</span>
                    </button>

                    <button
                      onClick={handleManualPreviewTrigger}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/90 hover:bg-indigo-500 backdrop-blur-md border border-indigo-400/40 text-xs font-semibold text-white shadow-lg transition cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Trigger Event Sekarang</span>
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

                {/* Center Live Render Stage */}
                <div className="flex-1 flex items-center justify-center p-6 relative">
                  {previewBg === 'game' && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                      <Monitor className="w-64 h-64 text-indigo-300" />
                    </div>
                  )}
                  {renderLiveWidgetPreview()}
                </div>

                {/* Bottom Canvas Info Footer */}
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

      {/* ===================== FLOATING OBS SIMULATION TOAST ===================== */}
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
