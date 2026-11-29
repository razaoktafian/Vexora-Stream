import React, { useState, useEffect } from 'react';
import {
  Volume2,
  Headphones,
  Monitor,
  Upload,
  Play,
  Square,
  Trash2,
  Check,
  Copy,
  Zap,
  Sparkles,
  Gift,
  Users,
  UserPlus,
  Share2,
  MessageSquare,
  RefreshCw,
  Film,
  Music,
  ShieldCheck,
  Crown,
  Globe,
  Star
} from 'lucide-react';
import { PlatformTogglePills } from './MemoizedUI';

export const BUILTIN_SOUND_PRESETS = [
  { id: 'soft-pop', label: '🫧 Soft Pop (Halus - Cocok untuk Join)' },
  { id: 'share-bell', label: '🔔 Share Bell (Lonceng Ceria - Bantu Share)' },
  { id: 'ding', label: '✨ Crystal Ding (Notif Chat Ringan)' },
  { id: 'follow-sparkle', label: '🌟 Follow Sparkle (Follower Baru)' },
  { id: 'coin-drop', label: '🪙 Coin Drop (Suara Koin Masuk)' },
  { id: 'chime', label: '🎵 Sweet Chime (Notif Standar)' },
  { id: 'fanfare', label: '🎺 Sultan Fanfare (Megah - Gift & Donasi)' },
  { id: 'siren', label: '🚨 Hype Siren (Donasi Besar / SuperChat)' }
];

const EVENT_ROWS = [
  {
    key: 'join',
    title: 'Orang Join / Mampir',
    desc: 'Bunyi pelan khusus di headset streamer saat ada penonton baru masuk room.',
    icon: Users,
    accent: 'text-sky-400 bg-sky-500/15 border-sky-500/30',
    hasQueue: false,
    simType: 'member'
  },
  {
    key: 'share',
    title: 'Penonton Bantu Share Live',
    desc: 'Beri tahu streamer saat ada yang share live agar bisa langsung disapa & diberi ucapan terima kasih!',
    icon: Share2,
    accent: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
    hasQueue: false,
    simType: 'share'
  },
  {
    key: 'chat',
    title: 'Komentar Chat Masuk',
    desc: 'Opsional (default MATI). Dilengkapi jeda cooldown agar tidak berisik saat chat ramai.',
    icon: MessageSquare,
    accent: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/30',
    hasQueue: false,
    simType: 'chat'
  },
  {
    key: 'follow',
    title: 'Follower Baru (TikTok Gratis)',
    desc: 'Diputar sesuai antrean saat ada penonton baru follow gratis di TikTok LIVE.',
    icon: UserPlus,
    accent: 'text-purple-400 bg-purple-500/15 border-purple-500/30',
    hasQueue: true,
    simType: 'follow',
    simPlatform: 'tiktok',
    tiktokOnly: true
  },
  {
    key: 'subscribe',
    title: 'Subscriber / Membership Berbayar (YT / Twitch / TT Sub)',
    desc: 'Diputar sesuai antrean khusus untuk YouTube Member baru, Twitch Sub, & TikTok Super Fan.',
    icon: Star,
    accent: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30',
    hasQueue: true,
    simType: 'subscribe',
    simPlatform: 'youtube'
  },
  {
    key: 'gift',
    title: 'Gift, Bits & Donasi (TikTok / YT / Twitch / Saweria / dll)',
    desc: 'Diputar berurutan sesuai antrean (tidak tumpang tindih) bersama kartu megah & GIF/Video.',
    icon: Gift,
    accent: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
    hasQueue: true,
    simType: 'gift',
    simPlatform: 'tiktok',
    includeDonation: true
  }
];

const DONATION_PLATFORMS = [
  {
    id: 'sociabuzz',
    name: 'Sociabuzz',
    badge: 'SOCIABUZZ',
    color: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
    guide: 'Buka Sociabuzz Tribe -> Edit Overlay / Integrasi -> Webhook URL -> Tempel URL di bawah',
    testAmount: 'Rp 100.000'
  },
  {
    id: 'trakteer',
    name: 'Trakteer ID',
    badge: 'TRAKTEER',
    color: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
    guide: 'Buka Trakteer -> Integrasi -> Custom Webhook -> Tempel URL di bawah',
    testAmount: '5x Cendol (Rp 25.000)'
  },
  {
    id: 'bagibagi',
    name: 'BagiBagi.co',
    badge: 'BAGIBAGI',
    color: 'text-sky-300 bg-sky-500/15 border-sky-500/30',
    guide: 'Buka BagiBagi -> Pengaturan Integrasi Webhook -> Tempel URL di bawah',
    testAmount: 'Rp 75.000'
  },
  {
    id: 'tako',
    name: 'Tako.id',
    badge: 'TAKO',
    color: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30',
    guide: 'Buka Tako.id -> Creator Dashboard -> Integrations / Webhook -> Tempel URL di bawah',
    testAmount: 'Rp 30.000'
  },
  {
    id: 'karyakarsa',
    name: 'KaryaKarsa',
    badge: 'KARYAKARSA',
    color: 'text-pink-300 bg-pink-500/15 border-pink-500/30',
    guide: 'Buka KaryaKarsa -> Stream Overlay / Webhook -> Tempel URL di bawah',
    testAmount: 'Rp 50.000'
  },
  {
    id: 'saweria',
    name: 'Saweria (Webhook HTTP Alternatif)',
    badge: 'SAWERIA HTTP',
    color: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
    guide: 'Opsional jika tidak memakai Stream Key langsung di atas (Saweria -> Integration -> Webhook)',
    testAmount: 'Rp 50.000'
  }
];

export function resolveBackendAssetUrl(url, backendUrl) {
  const clean = String(url || '').trim();
  if (!clean) return '';
  if (clean.startsWith('/uploads/') && backendUrl) {
    return `${backendUrl}${clean}`;
  }
  return clean;
}

export function isVideoMediaUrl(url) {
  return /\.(webm|mp4|mov|ogv)(\?.*)?$/i.test(String(url || '').trim());
}

// Shared AudioContext khusus Monitor Streamer di Studio
let studioAudioCtx = null;
let currentCtxSinkId = 'default';

async function getStudioAudioContext(sinkDeviceId = 'default') {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!studioAudioCtx) {
    studioAudioCtx = new Ctx();
  }
  if (studioAudioCtx.state === 'suspended') {
    try {
      await studioAudioCtx.resume();
    } catch (_) {}
  }
  const targetSink = sinkDeviceId && sinkDeviceId !== 'default' ? sinkDeviceId : '';
  if (typeof studioAudioCtx.setSinkId === 'function' && currentCtxSinkId !== (sinkDeviceId || 'default')) {
    try {
      await studioAudioCtx.setSinkId(targetSink);
      currentCtxSinkId = sinkDeviceId || 'default';
    } catch (_) {}
  }
  return studioAudioCtx;
}

/**
 * Memutar sound preset atau file upload di Studio (Headset/Monitor Streamer)
 * Mengembalikan Promise yang selesai saat durasi audio beres (mendukung antrean Follow & Gift).
 */
export async function playStudioSoundSource(soundIdOrUrl, volumePct = 80, sinkDeviceId = 'default', backendUrl = '') {
  if (!soundIdOrUrl || soundIdOrUrl === 'none' || typeof window === 'undefined') return;
  const volRatio = Math.max(0.02, Math.min(1, (Number(volumePct) || 80) / 100));

  const isCustomUrl =
    soundIdOrUrl.startsWith('/') ||
    soundIdOrUrl.startsWith('http://') ||
    soundIdOrUrl.startsWith('https://') ||
    /\.(mp3|wav|ogg|m4a|webm)$/i.test(soundIdOrUrl);

  if (isCustomUrl) {
    const resolvedUrl = resolveBackendAssetUrl(soundIdOrUrl, backendUrl);
    return new Promise((resolve) => {
      try {
        const audio = new Audio(resolvedUrl);
        audio.volume = volRatio;
        let settled = false;
        const done = () => {
          if (!settled) {
            settled = true;
            resolve();
          }
        };
        const safetyTimer = setTimeout(done, 8000);
        audio.onended = () => {
          clearTimeout(safetyTimer);
          done();
        };
        audio.onerror = () => {
          clearTimeout(safetyTimer);
          done();
        };

        const startPlay = async () => {
          if (sinkDeviceId && sinkDeviceId !== 'default' && typeof audio.setSinkId === 'function') {
            try {
              await audio.setSinkId(sinkDeviceId);
            } catch (_) {}
          }
          audio.play().catch(() => {
            clearTimeout(safetyTimer);
            done();
          });
        };
        startPlay();
      } catch (_) {
        resolve();
      }
    });
  }

  // Synth Preset via Web Audio API
  try {
    const ctx = await getStudioAudioContext(sinkDeviceId);
    if (!ctx) return;
    const now = ctx.currentTime;

    let dur = 0.38;
    const playTone = (type, freqs, times, durationSec, peakGain) => {
      dur = durationSec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.connect(gain);
      gain.connect(ctx.destination);
      freqs.forEach((f, idx) => {
        osc.frequency.setValueAtTime(f, now + (times[idx] || 0));
      });
      gain.gain.setValueAtTime(peakGain * volRatio, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
      osc.start(now);
      osc.stop(now + durationSec);
    };

    switch (soundIdOrUrl) {
      case 'soft-pop':
        playTone('sine', [360, 580], [0, 0.04], 0.16, 0.2);
        break;
      case 'ding':
        playTone('sine', [880, 1318.5], [0, 0.06], 0.36, 0.25);
        break;
      case 'share-bell':
        playTone('triangle', [659.25, 880, 1174.66], [0, 0.09, 0.18], 0.56, 0.32);
        break;
      case 'follow-sparkle':
        playTone('triangle', [523.25, 659.25, 783.99, 1046.5], [0, 0.08, 0.16, 0.24], 0.78, 0.34);
        break;
      case 'coin-drop':
      case 'gift':
        playTone('sine', [987.77, 1318.51], [0, 0.08], 0.56, 0.35);
        break;
      case 'siren':
        playTone('sawtooth', [440, 880, 440, 880], [0, 0.18, 0.36, 0.54], 0.92, 0.28);
        break;
      case 'fanfare':
        playTone('triangle', [523.25, 659.25, 783.99, 1046.5], [0, 0.12, 0.24, 0.36], 1.2, 0.38);
        break;
      case 'chime':
      default:
        playTone('sine', [587.33, 880], [0, 0.09], 0.36, 0.24);
        break;
    }

    await new Promise((r) => setTimeout(r, Math.round(dur * 1000) + 120));
  } catch (_) {}
}

/**
 * Helper Upload File Raw Binary ke Backend (/api/upload/sound atau /api/upload/media)
 */
export async function uploadLocalAsset(backendUrl, kind, file) {
  const res = await fetch(`${backendUrl}/api/upload/${kind}`, {
    method: 'POST',
    headers: {
      'Content-Type': file.type || 'application/octet-stream',
      'x-file-name': encodeURIComponent(file.name)
    },
    body: file
  });
  return res.json();
}

/**
 * ============================================================================
 * PANEL 1: NOTIFIKASI MANUAL, AUDIO PRIVAT STREAMER, & MEDIA GIF/VIDEO ALERT
 * ============================================================================
 */
const FOLLOW_SUB_SOURCE_CARDS = [
  {
    key: 'tiktokFollow',
    badge: 'TIKTOK GRATIS',
    title: '🎵 TikTok Follower Baru',
    desc: 'Saat penonton klik tombol Follow gratis di TikTok LIVE.',
    accent: 'border-purple-500/40 bg-purple-950/20',
    simPlatform: 'tiktok',
    simType: 'follow'
  },
  {
    key: 'tiktokSub',
    badge: 'BERBAYAR',
    title: '⭐ TikTok Subscribe / Super Fan',
    desc: 'Saat penonton berlangganan bulanan (Super Fan) di TikTok.',
    accent: 'border-cyan-500/40 bg-cyan-950/20',
    simPlatform: 'tiktok',
    simType: 'subscribe'
  },
  {
    key: 'youtubeMembership',
    badge: 'BERBAYAR',
    title: '▶️ YouTube Membership Baru',
    desc: 'Saat penonton klik Gabung (Join Member) berbayar di YouTube.',
    accent: 'border-rose-500/40 bg-rose-950/20',
    simPlatform: 'youtube',
    simType: 'subscribe'
  },
  {
    key: 'twitchSub',
    badge: 'BERBAYAR',
    title: '💜 Twitch Subscribe / Gift Sub',
    desc: 'Saat penonton Subscribe, Resub, atau bagi-bagi Gift Sub di Twitch.',
    accent: 'border-indigo-500/40 bg-indigo-950/20',
    simPlatform: 'twitch',
    simType: 'subscribe'
  }
];

export function SoundAndMediaPanel({
  backendUrl,
  soundNotifications,
  followSubSources,
  alertMedia,
  customUploads,
  onSaveConfig,
  onNotify
}) {
  const [localSoundCfg, setLocalSoundCfg] = useState(soundNotifications);
  const [localFollowSubSources, setLocalFollowSubSources] = useState(
    followSubSources || { tiktokFollow: true, tiktokSub: true, youtubeMembership: true, twitchSub: true }
  );
  const [localMediaCfg, setLocalMediaCfg] = useState(alertMedia);
  const [audioDevices, setAudioDevices] = useState([]);
  const [uploadingKey, setUploadingKey] = useState(null);

  useEffect(() => {
    if (soundNotifications) setLocalSoundCfg(soundNotifications);
  }, [soundNotifications]);

  useEffect(() => {
    if (followSubSources) setLocalFollowSubSources(followSubSources);
  }, [followSubSources]);

  useEffect(() => {
    if (alertMedia) setLocalMediaCfg(alertMedia);
  }, [alertMedia]);

  const refreshAudioDevices = async (askPermission = false) => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) return;
    try {
      if (askPermission && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
      }
      const list = await navigator.mediaDevices.enumerateDevices();
      const outputs = list.filter((d) => d.kind === 'audiooutput');
      setAudioDevices(outputs);
    } catch (_) {}
  };

  useEffect(() => {
    refreshAudioDevices(false);
  }, []);

  const persistSoundCfg = async (nextSoundCfg, toastTitle = null, toastSub = null) => {
    setLocalSoundCfg(nextSoundCfg);
    await onSaveConfig({ soundNotifications: nextSoundCfg });
    if (toastTitle) onNotify(toastTitle, toastSub || 'Pengaturan suara berhasil diperbarui.');
  };

  const updateEventField = (evKey, field, value, immediateSave = true) => {
    const prevEv = localSoundCfg?.events?.[evKey] || {};
    const nextCfg = {
      ...localSoundCfg,
      events: {
        ...(localSoundCfg?.events || {}),
        [evKey]: {
          ...prevEv,
          [field]: value
        }
      }
    };
    setLocalSoundCfg(nextCfg);
    if (immediateSave) {
      onSaveConfig({ soundNotifications: nextCfg });
    }
  };

  const handleSoundFileUpload = async (evKey, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingKey(`sound_${evKey}`);
    try {
      const data = await uploadLocalAsset(backendUrl, 'sound', file);
      if (data.ok && data.item?.url) {
        const nextCfg = {
          ...localSoundCfg,
          events: {
            ...(localSoundCfg?.events || {}),
            [evKey]: {
              ...(localSoundCfg?.events?.[evKey] || {}),
              enabled: true,
              sound: data.item.url
            }
          }
        };
        await persistSoundCfg(
          nextCfg,
          'Sound Custom Diupload!',
          `${data.item.name} dipasang untuk event ${evKey.toUpperCase()}.`
        );
        playStudioSoundSource(data.item.url, 85, nextCfg.streamerDeviceId, backendUrl);
      } else {
        onNotify('Gagal Upload Sound', data.message || 'Format file tidak didukung.');
      }
    } catch (_) {
      onNotify('Error Upload Sound', 'Pastikan ukuran file di bawah 45MB & server berjalan.');
    }
    setUploadingKey(null);
  };

  const handleMediaFileUpload = async (targetKey, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingKey(`media_${targetKey}`);
    try {
      const data = await uploadLocalAsset(backendUrl, 'media', file);
      if (data.ok && data.item?.url) {
        const nextMedia = {
          ...localMediaCfg,
          [targetKey]: {
            ...(localMediaCfg?.[targetKey] || {}),
            enabled: true,
            mediaUrl: data.item.url
          }
        };
        setLocalMediaCfg(nextMedia);
        await onSaveConfig({ alertMedia: nextMedia });
        onNotify(
          'GIF / Video Berhasil Diupload!',
          `${data.item.name} aktif untuk ${targetKey === 'follow' ? 'Follower Baru' : 'Gift & Donasi'}.`
        );
      } else {
        onNotify('Gagal Upload Media', data.message || 'Gunakan .gif, .webm, atau .mp4.');
      }
    } catch (_) {
      onNotify('Error Upload Media', 'Pastikan ukuran file maksimal 45MB.');
    }
    setUploadingKey(null);
  };

  const handleDeleteUpload = async (kind, id) => {
    try {
      await fetch(`${backendUrl}/api/upload/${kind}/${id}`, { method: 'DELETE' });
      onNotify('File Dihapus', 'File upload berhasil dihapus dari pustaka.');
    } catch (_) {}
  };

  const handleSaveAlertMediaCard = async (targetKey) => {
    await onSaveConfig({ alertMedia: localMediaCfg });
    const labelMap = {
      follow: 'GIF/Video & teks Follower Baru (TikTok) siap tampil sesuai antrean di OBS.',
      subscribe: 'GIF/Video & teks Subscriber / Membership siap tampil sesuai antrean di OBS.',
      defaultGift: 'GIF/Video & teks Default Gift/Donasi siap tampil sesuai antrean di OBS.'
    };
    onNotify('Animasi Alert Disimpan!', labelMap[targetKey] || labelMap.defaultGift);
  };

  const handleToggleFollowSubSource = async (sourceKey) => {
    const next = {
      ...localFollowSubSources,
      [sourceKey]: localFollowSubSources?.[sourceKey] === false
    };
    setLocalFollowSubSources(next);
    await onSaveConfig({ followSubSources: next });
    const card = FOLLOW_SUB_SOURCE_CARDS.find((c) => c.key === sourceKey);
    onNotify(
      `${card?.title || sourceKey}: ${next[sourceKey] ? 'AKTIF' : 'DIMATIKAN'}`,
      next[sourceKey]
        ? 'Sumber notifikasi ini akan tampil di Studio & OBS.'
        : 'Sumber notifikasi ini disembunyikan dari OBS & audio.'
    );
  };

  const handleSimulateEvent = async (simType, simPlatform = 'tiktok') => {
    try {
      await fetch(`${backendUrl}/api/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: simPlatform,
          type: simType,
          custom: simType === 'gift' ? { giftName: 'Mahkota Sultan', count: 15 } : {}
        })
      });
      onNotify(
        'Simulasi Dikirim!',
        `Event ${simPlatform.toUpperCase()} (${simType.toUpperCase()}) dipicu ke antrean Studio & OBS.`
      );
    } catch (_) {}
  };

  const uploadedSounds = customUploads?.sounds || [];
  const uploadedMedia = customUploads?.media || [];

  return (
    <div className="max-w-6xl mx-auto space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">Kontrol Suara Manual & Animasi Media Alert</h2>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              Privat Streamer + Antrean OBS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Atur notifikasi suara manual ON/OFF untuk setiap aktivitas. Pisahkan suara yang <strong className="text-cyan-300">Hanya Didengar Streamer (Headset)</strong> agar tidak bocor ke live, serta atur GIF/Video untuk Follower Baru &amp; Gift sesuai antrean.
          </p>
        </div>
      </div>

      {/* SECTION 1: AUDIO OUTPUT KHUSUS STREAMER (MONITOR HEADSET) */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-[#131620] via-[#131A29] to-cyan-950/30 border border-cyan-800/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 mt-0.5">
            <Headphones className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Output Audio Privat Streamer (Monitor Headset / Earphone)</h3>
            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed max-w-2xl">
              Semua event bertarget <strong className="text-cyan-300">🎧 Hanya Streamer</strong> hanya diputar dari jendela Studio ini ke perangkat pilihan Anda (misal Earphone/Headset terpisah dari Desktop Audio OBS) dan <strong className="text-emerald-300">100% hening di Browser Source OBS</strong>.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={localSoundCfg?.streamerDeviceId || 'default'}
            onChange={(e) =>
              persistSoundCfg(
                { ...localSoundCfg, streamerDeviceId: e.target.value },
                'Perangkat Audio Streamer Diubah',
                'Suara privat akan diarahkan ke perangkat output terpilih.'
              )
            }
            className="bg-[#0B0D14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 max-w-xs focus:outline-none focus:border-cyan-500"
          >
            <option value="default">🎧 Default Speaker / Headset Sistem</option>
            {audioDevices
              .filter((d) => d.deviceId && d.deviceId !== 'default')
              .map((d, idx) => (
                <option key={d.deviceId} value={d.deviceId}>
                  🔊 {d.label || `Perangkat Output Audio #${idx + 1}`}
                </option>
              ))}
          </select>

          <button
            type="button"
            onClick={() => refreshAudioDevices(true)}
            title="Deteksi ulang daftar Headset / Speaker yang terpasang"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() =>
              playStudioSoundSource(
                'share-bell',
                85,
                localSoundCfg?.streamerDeviceId || 'default',
                backendUrl
              )
            }
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Test Headset</span>
          </button>
        </div>
      </div>

      {/* SECTION 1B: PILIH MANDIRI SUMBER FOLLOWER & SUBSCRIBER PER PLATFORM (ON / OFF) */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-purple-400" />
            <span>Pilih Mandiri Sumber Follower &amp; Subscriber yang Mau Diaktifkan (ON / OFF)</span>
          </h3>
          <span className="text-[11px] text-slate-400">
            Pisahkan antara Follower Gratis TikTok vs Subscriber/Member Berbayar per platform
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {FOLLOW_SUB_SOURCE_CARDS.map((src) => {
            const isOn = localFollowSubSources?.[src.key] !== false;
            return (
              <div
                key={src.key}
                className={`p-3.5 rounded-2xl border transition flex flex-col justify-between gap-3 ${
                  isOn ? src.accent : 'bg-[#0E1119]/80 border-slate-800/70 opacity-70'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-black/40 text-slate-300 border border-white/10">
                      {src.badge}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleFollowSubSource(src.key)}
                      className={`w-10 h-5 rounded-full p-0.5 transition shrink-0 cursor-pointer ${
                        isOn ? 'bg-emerald-500' : 'bg-slate-800 border border-slate-700'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white transition transform ${
                          isOn ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                  <div className="text-xs font-extrabold text-white">{src.title}</div>
                  <p className="text-[11px] text-slate-400 leading-snug">{src.desc}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <span
                    className={`text-[10px] font-bold ${
                      isOn ? 'text-emerald-300' : 'text-slate-500'
                    }`}
                  >
                    {isOn ? '● Aktif' : '○ Nonaktif'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSimulateEvent(src.simType, src.simPlatform)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold text-white transition cursor-pointer"
                  >
                    <Zap className="w-3 h-3 text-amber-300" />
                    <span>Test</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: MATRIKS NOTIFIKASI MANUAL 6 EVENT + PILIHAN ON/OFF TT / YT / TW */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Music className="w-4 h-4 text-indigo-400" />
            <span>Pengaturan Suara Manual Per Aktivitas (ON/OFF, Pilihan Sound, Upload MP3, & Target)</span>
          </h3>
        </div>

        <div className="space-y-3">
          {EVENT_ROWS.map((row) => {
            const Icon = row.icon;
            const evCfg = localSoundCfg?.events?.[row.key] || {
              enabled: false,
              sound: 'chime',
              volume: 80,
              target: 'streamer',
              cooldownSec: 3
            };

            return (
              <div
                key={row.key}
                className={`p-4 rounded-2xl border transition ${
                  evCfg.enabled
                    ? 'bg-[#131620] border-slate-700/90 shadow-md'
                    : 'bg-[#0E1119]/80 border-slate-800/60 opacity-80'
                }`}
              >
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                  {/* Info Kiri + Toggle ON/OFF */}
                  <div className="flex items-start gap-3.5 min-w-0 xl:w-80 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateEventField(row.key, 'enabled', !evCfg.enabled, true)}
                      title={evCfg.enabled ? 'Aktif (Klik untuk Matikan)' : 'Mati (Klik untuk Nyalakan)'}
                      className={`mt-1 w-10 h-5 rounded-full p-0.5 transition shrink-0 cursor-pointer ${
                        evCfg.enabled ? 'bg-emerald-500' : 'bg-slate-800 border border-slate-700'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white transition transform ${
                          evCfg.enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>

                    <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${row.accent}`}>
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-white">{row.title}</span>
                        <span
                          className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded ${
                            evCfg.enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {evCfg.enabled ? 'ON' : 'OFF'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{row.desc}</p>
                      <div className="mt-2">
                        {row.tiktokOnly ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-cyan-500/15 border border-cyan-500/35 text-[10px] font-bold text-cyan-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                            Khusus TikTok LIVE
                          </span>
                        ) : (
                          <PlatformTogglePills
                            compact
                            includeDonation={Boolean(row.includeDonation)}
                            platforms={evCfg.platforms}
                            onChange={(nextPlats) => updateEventField(row.key, 'platforms', nextPlats, true)}
                          />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Kontrol Sound, Upload, Target, Volume, Cooldown/Antrean */}
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
                    {/* 1. Pilih Sound + Test + Upload */}
                    <div className="sm:col-span-2 flex items-center gap-1.5">
                      <select
                        value={evCfg.sound || 'chime'}
                        onChange={(e) => updateEventField(row.key, 'sound', e.target.value, true)}
                        className="flex-1 min-w-0 bg-[#0B0D14] border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                      >
                        <optgroup label="🎵 Pilihan Sound Bawaan Aplikasi">
                          {BUILTIN_SOUND_PRESETS.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.label}
                            </option>
                          ))}
                        </optgroup>
                        {uploadedSounds.length > 0 && (
                          <optgroup label="📁 Sound Upload Sendiri">
                            {uploadedSounds.map((u) => (
                              <option key={u.id} value={u.url}>
                                🔊 {u.name}
                              </option>
                            ))}
                          </optgroup>
                        )}
                      </select>

                      <button
                        type="button"
                        onClick={() =>
                          playStudioSoundSource(
                            evCfg.sound,
                            evCfg.volume ?? 80,
                            localSoundCfg?.streamerDeviceId || 'default',
                            backendUrl
                          )
                        }
                        title="Dengarkan Preview Sound"
                        className="p-2 rounded-xl bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white transition shrink-0 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>

                      <label
                        title="Upload Sound Sendiri (.mp3, .wav, .ogg, .m4a)"
                        className="flex items-center gap-1 px-2.5 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/35 text-indigo-300 border border-indigo-500/30 text-[11px] font-semibold transition shrink-0 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingKey === `sound_${row.key}` ? '...' : 'Upload'}</span>
                        <input
                          type="file"
                          accept=".mp3,.wav,.ogg,.m4a"
                          onChange={(e) => handleSoundFileUpload(row.key, e)}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* 2. Target Keluaran Audio (Streamer Privat vs Live OBS) */}
                    <div>
                      <select
                        value={evCfg.target || 'streamer'}
                        onChange={(e) => updateEventField(row.key, 'target', e.target.value, true)}
                        className={`w-full rounded-xl px-2.5 py-2 text-xs font-semibold border focus:outline-none ${
                          evCfg.target === 'streamer'
                            ? 'bg-cyan-950/40 border-cyan-500/40 text-cyan-200'
                            : evCfg.target === 'obs'
                              ? 'bg-amber-950/35 border-amber-500/40 text-amber-200'
                              : 'bg-purple-950/35 border-purple-500/40 text-purple-200'
                        }`}
                      >
                        <option value="streamer">🎧 Hanya Streamer (Privat)</option>
                        <option value="obs">📺 Masuk ke Live OBS</option>
                        <option value="both">🔊 Keduanya (Streamer + OBS)</option>
                      </select>
                    </div>

                    {/* 3. Volume + Cooldown / Antrean Badge */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center justify-between text-[10px] text-slate-400 mb-0.5">
                          <span>Vol</span>
                          <span className="font-mono text-slate-200">{evCfg.volume ?? 80}%</span>
                        </div>
                        <input
                          type="range"
                          min="5"
                          max="100"
                          step="5"
                          value={evCfg.volume ?? 80}
                          onChange={(e) => updateEventField(row.key, 'volume', Number(e.target.value), false)}
                          onMouseUp={(e) => updateEventField(row.key, 'volume', Number(e.currentTarget.value), true)}
                          onTouchEnd={(e) => updateEventField(row.key, 'volume', Number(e.currentTarget.value), true)}
                          className="w-full accent-indigo-500 cursor-pointer"
                        />
                      </div>

                      {row.hasQueue ? (
                        <span
                          title="Dieksekusi satu per satu sesuai urutan antrean tanpa saling menimpa"
                          className="px-2 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-[10px] font-bold text-amber-300 shrink-0"
                        >
                          ⛓️ Antrean
                        </span>
                      ) : (
                        <div className="w-16 shrink-0" title="Jeda minimal antar bunyi agar tidak spam">
                          <div className="text-[9px] text-slate-400 text-center">Jeda (dtk)</div>
                          <input
                            type="number"
                            min="0"
                            max="60"
                            value={evCfg.cooldownSec ?? 3}
                            onChange={(e) =>
                              updateEventField(row.key, 'cooldownSec', Math.max(0, Number(e.target.value) || 0), true)
                            }
                            className="w-full bg-[#0B0D14] border border-slate-800 rounded-lg px-1.5 py-1 text-center text-[11px] font-mono text-white"
                          />
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => handleSimulateEvent(row.simType, row.simPlatform || 'tiktok')}
                        title="Simulasikan Event Ini Sekarang"
                        className="p-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-300 border border-emerald-500/30 transition shrink-0 cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pustaka Sound Upload Sendiri */}
        {uploadedSounds.length > 0 && (
          <div className="p-3.5 rounded-xl bg-[#131620] border border-slate-800 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-400 mr-1">Sound Upload Anda:</span>
            {uploadedSounds.map((s) => (
              <span
                key={s.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B0D14] border border-slate-700 text-[11px] text-slate-200"
              >
                <button
                  type="button"
                  onClick={() =>
                    playStudioSoundSource(s.url, 85, localSoundCfg?.streamerDeviceId || 'default', backendUrl)
                  }
                  className="text-indigo-400 hover:text-indigo-300 cursor-pointer"
                >
                  🔊
                </button>
                <span className="max-w-[160px] truncate">{s.name}</span>
                <button
                  type="button"
                  onClick={() => handleDeleteUpload('sound', s.id)}
                  className="text-slate-500 hover:text-rose-400 ml-0.5 cursor-pointer"
                  title="Hapus file sound"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 3: KUSTOMISASI GIF / VIDEO UNTUK FOLLOWER, SUBSCRIBER BERBAYAR, & GIFT/DONASI */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Film className="w-4 h-4 text-pink-400" />
            <span>Animasi GIF / Video (.webm, .mp4, .gif) — Follower Gratis, Subscriber/Member, &amp; Gift (Sesuai Antrean)</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {[
            {
              key: 'follow',
              badge: '➕ FOLLOWER BARU (TIKTOK)',
              cardBorder: 'border-purple-500/40',
              headerAccent: 'text-purple-300',
              simType: 'follow',
              simPlatform: 'tiktok',
              tiktokOnly: true,
              placeholders: '{user}'
            },
            {
              key: 'subscribe',
              badge: '🌟 SUBSCRIBER / MEMBER BARU',
              cardBorder: 'border-cyan-500/40',
              headerAccent: 'text-cyan-300',
              simType: 'subscribe',
              simPlatform: 'youtube',
              placeholders: '{user}, {platform}'
            },
            {
              key: 'defaultGift',
              badge: '👑 GIFT & DONASI DEFAULT',
              cardBorder: 'border-amber-500/40',
              headerAccent: 'text-amber-300',
              simType: 'gift',
              simPlatform: 'tiktok',
              includeDonation: true,
              placeholders: '{user}, {amount}, {count}, {gift}'
            }
          ].map((card) => {
            const itemCfg = localMediaCfg?.[card.key] || {
              enabled: true,
              mediaUrl: '',
              title: '',
              messageTemplate: '',
              durationSec: 5,
              platforms: { tiktok: true, youtube: true, twitch: true, donation: true }
            };
            const previewSrc = resolveBackendAssetUrl(itemCfg.mediaUrl, backendUrl);
            const isVideo = isVideoMediaUrl(itemCfg.mediaUrl);

            return (
              <div
                key={card.key}
                className={`p-5 rounded-2xl bg-[#131620] border ${card.cardBorder} space-y-4 flex flex-col justify-between`}
              >
                <div className="space-y-3.5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-extrabold uppercase tracking-wide ${card.headerAccent}`}>
                        {card.badge}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const next = {
                            ...localMediaCfg,
                            [card.key]: { ...itemCfg, enabled: !itemCfg.enabled }
                          };
                          setLocalMediaCfg(next);
                          onSaveConfig({ alertMedia: next });
                        }}
                        className={`w-10 h-5 rounded-full p-0.5 transition cursor-pointer ${
                          itemCfg.enabled ? 'bg-emerald-500' : 'bg-slate-800'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-full bg-white transition transform ${
                            itemCfg.enabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    {!card.tiktokOnly && (
                      <PlatformTogglePills
                        compact
                        includeDonation={Boolean(card.includeDonation)}
                        platforms={itemCfg.platforms}
                        onChange={(nextPlats) => {
                          const next = {
                            ...localMediaCfg,
                            [card.key]: { ...itemCfg, platforms: nextPlats }
                          };
                          setLocalMediaCfg(next);
                          onSaveConfig({ alertMedia: next });
                        }}
                      />
                    )}
                  </div>

                  {/* Preview Kotak 16:9 */}
                  <div className="aspect-video rounded-xl bg-[#090B10] border border-slate-800 flex items-center justify-center overflow-hidden relative">
                    {previewSrc ? (
                      isVideo ? (
                        <video
                          key={previewSrc}
                          src={previewSrc}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <img src={previewSrc} alt={card.key} className="w-full h-full object-contain" />
                      )
                    ) : (
                      <div className="text-xs text-slate-500">Belum ada GIF / Video dipilih</div>
                    )}
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/70 text-[10px] font-mono text-slate-300">
                      {isVideo ? 'VIDEO (WebM/MP4)' : 'GIF / IMAGE'}
                    </span>
                  </div>

                  {/* Input URL + Upload File Lokal */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold text-slate-300">
                      Link URL atau Upload GIF / Video Lokal (.gif, .webm, .mp4)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={itemCfg.mediaUrl || ''}
                        onChange={(e) =>
                          setLocalMediaCfg({
                            ...localMediaCfg,
                            [card.key]: { ...itemCfg, mediaUrl: e.target.value }
                          })
                        }
                        placeholder="https://media.giphy.com/... atau upload dari PC"
                        className="flex-1 bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                      <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition shrink-0 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingKey === `media_${card.key}` ? 'Uploading...' : 'Upload File'}</span>
                        <input
                          type="file"
                          accept=".gif,.webm,.mp4,.webp,.png"
                          onChange={(e) => handleMediaFileUpload(card.key, e)}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {uploadedMedia.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[10px] text-slate-400">Pilih Cepat:</span>
                        {uploadedMedia.slice(-4).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() =>
                              setLocalMediaCfg({
                                ...localMediaCfg,
                                [card.key]: { ...itemCfg, mediaUrl: m.url }
                              })
                            }
                            className="text-[10px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 truncate max-w-[130px] cursor-pointer"
                          >
                            {m.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Judul, Template Teks, & Durasi */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-slate-400 mb-1">Judul Pop-Up Alert</label>
                      <input
                        type="text"
                        value={itemCfg.title || ''}
                        onChange={(e) =>
                          setLocalMediaCfg({
                            ...localMediaCfg,
                            [card.key]: { ...itemCfg, title: e.target.value }
                          })
                        }
                        className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Durasi (Detik)</label>
                      <input
                        type="number"
                        step="0.5"
                        min="2"
                        max="20"
                        value={itemCfg.durationSec ?? 5}
                        onChange={(e) =>
                          setLocalMediaCfg({
                            ...localMediaCfg,
                            [card.key]: { ...itemCfg, durationSec: Number(e.target.value) || 5 }
                          })
                        }
                        className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">
                      Template Pesan ({card.placeholders})
                    </label>
                    <input
                      type="text"
                      value={itemCfg.messageTemplate || ''}
                      onChange={(e) =>
                        setLocalMediaCfg({
                          ...localMediaCfg,
                          [card.key]: { ...itemCfg, messageTemplate: e.target.value }
                        })
                      }
                      className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => handleSaveAlertMediaCard(card.key)}
                    className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    Simpan Pengaturan
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onSaveConfig({ alertMedia: localMediaCfg });
                      handleSimulateEvent(card.simType, card.simPlatform || 'tiktok');
                    }}
                    className="flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-emerald-600/25 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/40 text-xs font-semibold transition cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Test di OBS</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * ============================================================================
 * PANEL 2: INTEGRASI PENUH SEMUA WEB DONASI INDONESIA
 * (Saweria Real-Time Socket Tanpa Ngrok + Sociabuzz, Trakteer, BagiBagi, Tako, KaryaKarsa)
 * ============================================================================
 */
export function IndonesianDonationsPanel({
  backendUrl,
  obsBaseUrl,
  saweriaConnected,
  totalDonationsIdr,
  donationsConfig,
  copiedId,
  onCopy,
  onSaveConfig,
  onNotify
}) {
  const [streamKeyInput, setStreamKeyInput] = useState(donationsConfig?.saweriaStreamKey || '');
  const [coinRateIdr, setCoinRateIdr] = useState(donationsConfig?.coinRateIdr || 250);
  const [webhookToken, setWebhookToken] = useState(donationsConfig?.webhookToken || '');
  const [publicTunnelUrl, setPublicTunnelUrl] = useState(
    () => (typeof window !== 'undefined' ? localStorage.getItem('vexora_tunnel_url') || '' : '')
  );
  const [connectingSaweria, setConnectingSaweria] = useState(false);
  const [testingPlatform, setTestingPlatform] = useState(null);

  useEffect(() => {
    if (donationsConfig?.saweriaStreamKey && !streamKeyInput) {
      setStreamKeyInput(donationsConfig.saweriaStreamKey);
    }
    if (donationsConfig?.coinRateIdr) {
      setCoinRateIdr(donationsConfig.coinRateIdr);
    }
    if (typeof donationsConfig?.webhookToken === 'string') {
      setWebhookToken(donationsConfig.webhookToken);
    }
  }, [donationsConfig]);

  const baseForWebhook = (publicTunnelUrl || '').trim().replace(/\/+$/, '') || obsBaseUrl;

  const buildWebhookUrl = (provider) => {
    const cleanToken = (webhookToken || '').trim();
    return `${baseForWebhook}/api/webhooks/${provider}${cleanToken ? `?token=${encodeURIComponent(cleanToken)}` : ''}`;
  };

  const handleToggleSaweria = async () => {
    if (saweriaConnected) {
      setConnectingSaweria(true);
      try {
        await fetch(`${backendUrl}/api/disconnect/saweria`, { method: 'POST' });
        onNotify('Saweria Diputuskan', 'Koneksi Real-Time Saweria berhasil dihentikan.');
      } catch (_) {}
      setConnectingSaweria(false);
      return;
    }

    const clean = streamKeyInput.trim();
    if (!clean) {
      onNotify('Stream Key Saweria Kosong', 'Tempel URL Overlay Alert Saweria atau Stream Key Anda terlebih dahulu.');
      return;
    }

    setConnectingSaweria(true);
    try {
      const res = await fetch(`${backendUrl}/api/connect/saweria`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ streamKey: clean })
      });
      const data = await res.json();
      if (data.ok) {
        onNotify('Saweria Terhubung Real-Time!', 'Donasi Saweria akan langsung masuk ke antrean OBS & Studio tanpa Ngrok.');
      } else {
        onNotify('Gagal Konek Saweria', data.message || 'Periksa kembali Stream Key / URL Overlay Saweria Anda.');
      }
    } catch (_) {
      onNotify('Server Tidak Terjangkau', 'Pastikan server lokal port 3333 aktif.');
    }
    setConnectingSaweria(false);
  };

  const handleTestDonation = async (provider) => {
    setTestingPlatform(provider);
    try {
      await fetch(`${backendUrl}/api/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform: provider })
      });
      onNotify(
        `Simulasi ${provider.toUpperCase()} Terkirim!`,
        'Donasi masuk ke Chatbox Emas Megah, Antrean Alert GIF/Video, Target Koin, & Leaderboard!'
      );
    } catch (_) {
      onNotify('Gagal Simulasi Donasi', 'Pastikan server lokal berjalan.');
    }
    setTestingPlatform(null);
  };

  const handleSaveDonationSettings = async () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('vexora_tunnel_url', publicTunnelUrl.trim());
    }
    await onSaveConfig({
      donationsConfig: {
        saweriaStreamKey: streamKeyInput.trim(),
        coinRateIdr: Math.max(1, Number(coinRateIdr) || 250),
        webhookToken: webhookToken.trim()
      }
    });
    onNotify(
      'Konfigurasi Donasi Disimpan',
      `Kurs Rp ${Number(coinRateIdr || 250).toLocaleString('id-ID')} = 1 Koin diterapkan ke Goal Bar & Leaderboard.`
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-950/45 via-[#141824] to-emerald-950/35 border border-amber-500/35 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Crown className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-bold text-white tracking-tight">Integrasi Web Donasi Indonesia</h2>
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40">
              All-in-One Nusantara
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Gabungkan donasi <strong>Saweria, Sociabuzz, Trakteer, BagiBagi, Tako, &amp; KaryaKarsa</strong> ke dalam antrean alert OBS, suara TTS otomatis, kartu chatbox emas megah, serta klasemen Top Sultan bersama gift TikTok &amp; YouTube!
          </p>
        </div>

        <div className="px-4 py-3 rounded-2xl bg-[#0B0D14]/90 border border-amber-500/30 text-right shrink-0">
          <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Total Donasi Sesi Ini</div>
          <div className="text-lg font-black font-mono text-amber-300">
            Rp {Number(totalDonationsIdr || 0).toLocaleString('id-ID')}
          </div>
        </div>
      </div>

      {/* CARD UTAMA: SAWERIA REAL-TIME STREAMSOCKET (TANPA NGROK!) */}
      <div className="p-5 rounded-2xl bg-[#131620] border border-amber-500/40 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300 font-black text-sm">
              SW
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white">Saweria Direct StreamSocket (Tanpa Ngrok / Tanpa Tunnel!)</h3>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    saweriaConnected
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {saweriaConnected ? '● Connected Real-Time' : 'Standby'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Buka <strong>saweria.co/overlays</strong> &rarr; klik <strong>Alert</strong> &rarr; salin URL Overlay-nya (atau ambil <code className="text-amber-300">streamKey</code>) lalu tempel di bawah:
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleTestDonation('saweria')}
            disabled={testingPlatform === 'saweria'}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/40 text-xs font-bold transition shrink-0 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            <span>Test Saweria Rp 50rb</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={streamKeyInput}
            onChange={(e) => setStreamKeyInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleToggleSaweria()}
            placeholder="Tempel https://saweria.co/overlays/alert?streamKey=xxxx atau streamKey langsung..."
            className="flex-1 bg-[#0B0D14] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-amber-400"
          />
          <button
            type="button"
            onClick={handleToggleSaweria}
            disabled={connectingSaweria}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
              saweriaConnected
                ? 'bg-rose-600/90 hover:bg-rose-500 text-white'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
            }`}
          >
            {connectingSaweria ? 'Menghubungkan...' : saweriaConnected ? 'Putuskan Saweria' : 'Hubungkan Saweria'}
          </button>
        </div>
      </div>

      {/* GRID WEBHOOK SEMUA PLATFORM DONASI INDONESIA */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Globe className="w-4 h-4 text-emerald-400" />
            <span>Endpoint Webhook Sociabuzz, Trakteer, BagiBagi, Tako, &amp; KaryaKarsa</span>
          </h3>
          <span className="text-[11px] text-slate-400">
            Klik <strong>Test</strong> di kartu mana saja untuk mencoba tampilan donasi di OBS &amp; Studio!
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {DONATION_PLATFORMS.map((plat) => {
            const url = buildWebhookUrl(plat.id);
            const copyKey = `wh_${plat.id}`;
            return (
              <div
                key={plat.id}
                className="p-4 rounded-2xl bg-[#131620] border border-slate-800 flex flex-col justify-between space-y-3.5 hover:border-slate-700 transition"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white">{plat.name}</span>
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${plat.color}`}>
                      {plat.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{plat.guide}</p>
                  <div className="p-2 rounded-xl bg-[#090B10] border border-slate-800/90 font-mono text-[10px] text-cyan-300 truncate select-all">
                    {url}
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => onCopy(url, copyKey)}
                    className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    {copiedId === copyKey ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === copyKey ? 'URL Tersalin!' : 'Salin Webhook'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleTestDonation(plat.id)}
                    disabled={testingPlatform === plat.id}
                    title={`Simulasi donasi ${plat.testAmount}`}
                    className="py-2 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-300 border border-emerald-500/35 text-xs font-semibold flex items-center gap-1 transition cursor-pointer shrink-0"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Test</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* KONVERSI RUPIAH KE KOIN & TUNNEL OPSIONAL */}
      <div className="p-5 rounded-2xl bg-[#131620] border border-slate-800 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-indigo-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Konversi Koin Leaderboard &amp; Domain Tunnel Webhook (Opsional)
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-[11px] text-slate-300 font-medium mb-1">
              Kurs Konversi Rupiah = 1 Koin (Untuk Goal &amp; Top Sultan)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-xs text-slate-400 font-mono">Rp</span>
              <input
                type="number"
                min="1"
                value={coinRateIdr}
                onChange={(e) => setCoinRateIdr(Number(e.target.value) || 250)}
                className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl py-2 pl-9 pr-3 text-xs text-white font-mono"
              />
            </div>
            <p className="text-[10px] text-slate-500 mt-1">
              Contoh: Rp 250 = 1 Koin &rarr; Donasi Rp 50.000 otomatis terhitung +200 Koin.
            </p>
          </div>

          <div>
            <label className="block text-[11px] text-slate-300 font-medium mb-1">
              URL Publik Cloudflare Tunnel / Ngrok (Khusus Webhook)
            </label>
            <input
              type="text"
              value={publicTunnelUrl}
              onChange={(e) => setPublicTunnelUrl(e.target.value)}
              placeholder="https://stream-kamu.trycloudflare.com"
              className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl py-2 px-3 text-xs text-white font-mono"
            />
            <p className="text-[10px] text-slate-500 mt-1">
              Saweria StreamSocket di atas <strong>tidak butuh ini</strong>. Isi hanya jika memakai webhook Sociabuzz/Trakteer/Tako dari publik.
            </p>
          </div>

          <div>
            <label className="block text-[11px] text-slate-300 font-medium mb-1">
              Token Keamanan Webhook (Opsional)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={webhookToken}
                onChange={(e) => setWebhookToken(e.target.value)}
                placeholder="Kosongkan jika tidak perlu"
                className="flex-1 bg-[#0B0D14] border border-slate-800 rounded-xl py-2 px-3 text-xs text-white font-mono"
              />
              <button
                type="button"
                onClick={handleSaveDonationSettings}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition shrink-0 cursor-pointer"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
