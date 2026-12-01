import React, { useState, useEffect } from 'react';
import {
  Headphones,
  RefreshCw,
  Volume2,
  Music,
  Upload,
  Zap,
  Film,
  Crown,
  Globe,
  ShieldCheck,
  Copy,
  Check,
  Users,
  Share2,
  MessageSquare,
  UserPlus,
  Gift,
  Star
} from 'lucide-react';
import { SYNTH_PRESETS, playStudioSoundDirect, PlatformTogglePills } from './MemoizedUI.jsx';

const SOUND_ACTIVITY_SLOTS = [
  {
    key: 'join',
    title: 'Orang Join / Mampir',
    desc: 'Bunyi pelan khusus di headset streamer saat ada penonton baru masuk room.',
    icon: Users,
    accent: 'text-sky-400 bg-sky-500/15 border-sky-500/30',
    hasQueue: false,
    includeDonation: false,
    simType: 'member'
  },
  {
    key: 'share',
    title: 'Penonton Bantu Share Live',
    desc: 'Beri tahu streamer saat ada yang share live agar bisa langsung disapa & diberi ucapan terima kasih!',
    icon: Share2,
    accent: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
    hasQueue: false,
    includeDonation: false,
    simType: 'share'
  },
  {
    key: 'chat',
    title: 'Komentar Chat Masuk',
    desc: 'Opsional (default MATI). Dilengkapi jeda cooldown agar tidak berisik saat chat ramai.',
    icon: MessageSquare,
    accent: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/30',
    hasQueue: false,
    includeDonation: false,
    simType: 'chat'
  },
  {
    key: 'follow',
    title: 'Follower Baru (Gratis)',
    desc: 'Diputar berurutan sesuai antrean bersama animasi GIF/Video Follower Baru.',
    icon: UserPlus,
    accent: 'text-purple-400 bg-purple-500/15 border-purple-500/30',
    hasQueue: true,
    includeDonation: false,
    simType: 'follow'
  },
  {
    key: 'subscribe',
    title: 'Subscriber / Member Baru (TT Sub, YT Member, Twitch Sub)',
    desc: 'Suara khusus untuk penonton yang Subscribe / bergabung Member di TikTok, YouTube, atau Twitch.',
    icon: Star,
    accent: 'text-pink-400 bg-pink-500/15 border-pink-500/30',
    hasQueue: true,
    includeDonation: false,
    simType: 'subscribe'
  },
  {
    key: 'gift',
    title: 'Gift & Donasi (TikTok / Saweria / Sociabuzz / dll)',
    desc: 'Diputar berurutan sesuai antrean (tidak tumpang tindih) bersama kartu megah & GIF/Video.',
    icon: Gift,
    accent: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
    hasQueue: true,
    includeDonation: true,
    simType: 'gift'
  }
];

const DONATION_WEBHOOK_CARDS = [
  {
    id: 'sociabuzz',
    name: 'Sociabuzz Tribe',
    badge: 'SOCIABUZZ',
    color: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
    guide: 'Menu Sociabuzz: Tribe -> Overlay Live Streaming -> Integrasi / Webhook -> Tempel URL di bawah',
    testAmount: 'Rp 100.000'
  },
  {
    id: 'trakteer',
    name: 'Trakteer ID',
    badge: 'TRAKTEER',
    color: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
    guide: 'Menu Trakteer: Dashboard Creator -> Integrasi -> Webhooks -> Tempel ke Webhook URL -> Simpan',
    testAmount: '5x Cendol (Rp 25.000)'
  },
  {
    id: 'bagibagi',
    name: 'BagiBagi.co',
    badge: 'BAGIBAGI',
    color: 'text-sky-300 bg-sky-500/15 border-sky-500/30',
    guide: 'Menu BagiBagi: Dashboard -> Pengaturan Overlay / Integrasi Webhook -> Tempel URL di bawah',
    testAmount: 'Rp 30.000'
  },
  {
    id: 'tako',
    name: 'Tako.id',
    badge: 'TAKO',
    color: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30',
    guide: 'Menu Tako.id: Creator Dashboard -> Integrations -> Webhook -> Tempel URL di bawah',
    testAmount: 'Rp 75.000'
  },
  {
    id: 'karyakarsa',
    name: 'KaryaKarsa',
    badge: 'KARYAKARSA',
    color: 'text-pink-300 bg-pink-500/15 border-pink-500/30',
    guide: 'Menu KaryaKarsa: Dashboard Kreator -> Stream Overlay / Webhook -> Tempel URL di bawah',
    testAmount: 'Rp 50.000'
  }
];

function resolveMediaPreviewUrl(url, backendUrl) {
  const clean = String(url || '').trim();
  if (!clean) return '';
  if (clean.startsWith('/uploads/')) {
    return `${backendUrl || 'http://localhost:3333'}${clean}`;
  }
  return clean;
}

function isVideoMediaUrl(url) {
  return /\.(webm|mp4|mov|ogv)(\?.*)?$/i.test(String(url || '').trim());
}

function uploadBase64File(backendUrl, kind, file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch(`${backendUrl}/api/upload/${kind}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: file.name, dataBase64: reader.result })
        });
        resolve(await res.json());
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function SoundsAndMediaPanel({
  backendUrl,
  soundAlerts,
  alertMedia,
  followSubSources,
  customUploads,
  onSaveConfig,
  onNotify
}) {
  const [sa, setSa] = useState(soundAlerts);
  const [am, setAm] = useState(alertMedia);
  const [fsSrc, setFsSrc] = useState(
    followSubSources || {
      tiktokFollow: true,
      tiktokSub: true,
      youtubeMembership: true,
      twitchSub: true
    }
  );
  const [devices, setDevices] = useState([]);
  const [uploadingId, setUploadingId] = useState(null);

  useEffect(() => {
    if (soundAlerts) setSa(soundAlerts);
  }, [soundAlerts]);

  useEffect(() => {
    if (alertMedia) setAm(alertMedia);
  }, [alertMedia]);

  useEffect(() => {
    if (followSubSources) setFsSrc(followSubSources);
  }, [followSubSources]);

  const detectAudioOutputs = async (requestPerm = false) => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) return;
    try {
      if (requestPerm && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
      }
      const list = await navigator.mediaDevices.enumerateDevices();
      setDevices(list.filter((d) => d.kind === 'audiooutput'));
    } catch (_) { }
  };

  useEffect(() => {
    detectAudioOutputs(false);
  }, []);

  const persistSoundAlerts = async (nextSa, toastTitle = null, toastSub = null) => {
    setSa(nextSa);
    await onSaveConfig({ soundAlerts: nextSa });
    if (toastTitle) onNotify(toastTitle, toastSub || 'Pengaturan suara berhasil diperbarui.');
  };

  const patchEventSlot = (slotKey, field, val, persistNow = true) => {
    const curSlot = sa?.events?.[slotKey] || {};
    const extraPatch = field === 'preset' ? { customUrl: '' } : {};
    const nextSa = {
      ...sa,
      events: {
        ...(sa?.events || {}),
        [slotKey]: { ...curSlot, ...extraPatch, [field]: val }
      }
    };
    setSa(nextSa);
    if (persistNow) onSaveConfig({ soundAlerts: nextSa });
  };

  const handleUploadSound = async (slotKey, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingId(`sound_${slotKey}`);
    try {
      const data = await uploadBase64File(backendUrl, 'sound', file);
      if (data.ok && data.url) {
        const nextSa = {
          ...sa,
          events: {
            ...(sa?.events || {}),
            [slotKey]: {
              ...(sa?.events?.[slotKey] || {}),
              enabled: true,
              customUrl: data.url
            }
          }
        };
        await persistSoundAlerts(
          nextSa,
          'Sound Custom Diupload!',
          `${file.name} dipasang untuk event ${slotKey.toUpperCase()}.`
        );
        playStudioSoundDirect(data.url, 85, nextSa.audioOutputDeviceId || 'default', backendUrl);
      } else {
        onNotify('Gagal Upload Sound', data.message || 'Format file tidak didukung.');
      }
    } catch (_) {
      onNotify('Error Upload Sound', 'Pastikan ukuran file di bawah 25MB & server berjalan.');
    }
    setUploadingId(null);
  };

  const handleUploadMedia = async (cardKey, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingId(`media_${cardKey}`);
    try {
      const data = await uploadBase64File(backendUrl, 'media', file);
      if (data.ok && data.url) {
        const nextAm = {
          ...am,
          [cardKey]: {
            ...(am?.[cardKey] || {}),
            enabled: true,
            mediaUrl: data.url
          }
        };
        setAm(nextAm);
        await onSaveConfig({ alertMedia: nextAm });
        onNotify(
          'GIF / Video Berhasil Diupload!',
          `${file.name} aktif untuk ${cardKey === 'follow' ? 'Follower Baru' : 'Gift & Donasi'}.`
        );
      } else {
        onNotify('Gagal Upload Media', data.message || 'Gunakan .gif, .webm, atau .mp4.');
      }
    } catch (_) {
      onNotify('Error Upload Media', 'Pastikan ukuran file maksimal 25MB.');
    }
    setUploadingId(null);
  };

  const handleDeleteUpload = async (kind, id) => {
    try {
      await fetch(`${backendUrl}/api/upload/${kind}/${id}`, { method: 'DELETE' });
      onNotify('File Dihapus', 'File upload berhasil dihapus dari pustaka.');
    } catch (_) { }
  };

  const handleSaveAlertMedia = async (cardKey) => {
    await onSaveConfig({ alertMedia: am });
    onNotify(
      'Animasi Alert Disimpan!',
      cardKey === 'follow'
        ? 'GIF/Video & teks Follower Baru siap tampil sesuai antrean di OBS.'
        : 'GIF/Video & teks Default Gift/Donasi siap tampil sesuai antrean di OBS.'
    );
  };

  const handleQuickSim = async (simType) => {
    try {
      await fetch(`${backendUrl}/api/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: 'tiktok',
          type: simType,
          custom: simType === 'gift' ? { giftName: 'Mahkota Sultan', count: 15 } : {}
        })
      });
      onNotify('Simulasi Dikirim!', `Event ${simType.toUpperCase()} dipicu ke antrean Studio & OBS.`);
    } catch (_) { }
  };

  const uploadedSounds = customUploads?.sounds || [];
  const uploadedMedia = customUploads?.media || [];

  return (
    <div className="max-w-6xl mx-auto space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight">
              Kontrol Suara Manual & Animasi Media Alert
            </h2>
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              Privat Streamer + Antrean OBS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Atur notifikasi suara manual ON/OFF untuk setiap aktivitas. Pisahkan suara yang{' '}
            <strong className="text-cyan-300">Hanya Didengar Streamer (Headset)</strong> agar tidak bocor ke live, serta atur GIF/Video untuk Follower Baru & Gift sesuai antrean.
          </p>
        </div>
      </div>

      {/* Output Audio Privat Streamer */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-[#131620] via-[#131A29] to-cyan-950/30 border border-cyan-800/40 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0 mt-0.5">
            <Headphones className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              Output Audio Privat Streamer (Monitor Headset / Earphone)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed max-w-2xl">
              Semua event bertarget <strong className="text-cyan-300">🎧 Hanya Streamer</strong> hanya diputar dari jendela Studio ini ke perangkat pilihan Anda dan{' '}
              <strong className="text-emerald-300">100% hening di Browser Source OBS</strong>.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={sa?.audioOutputDeviceId || 'default'}
            onChange={(e) =>
              persistSoundAlerts(
                { ...sa, audioOutputDeviceId: e.target.value },
                'Perangkat Audio Streamer Diubah',
                'Suara privat akan diarahkan ke perangkat output terpilih.'
              )
            }
            className="bg-[#0B0D14] border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 max-w-xs focus:outline-none focus:border-cyan-500"
          >
            <option value="default">🎧 Default Speaker / Headset Sistem</option>
            {devices
              .filter((d) => d.deviceId && d.deviceId !== 'default')
              .map((d, idx) => (
                <option key={d.deviceId} value={d.deviceId}>
                  🔊 {d.label || `Perangkat Output Audio #${idx + 1}`}
                </option>
              ))}
          </select>
          <button
            type="button"
            onClick={() => detectAudioOutputs(true)}
            title="Deteksi ulang daftar Headset / Speaker yang terpasang"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() =>
              playStudioSoundDirect('emerald_bell', 85, sa?.audioOutputDeviceId || 'default', backendUrl)
            }
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Test Headset</span>
          </button>
        </div>
      </div>

      {/* 4 Sumber Follow & Subscribe Mandiri */}
      <div className="p-4 rounded-2xl bg-[#131620] border border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Sumber Deteksi Follower & Subscriber (ON / OFF Mandiri)
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Pilih sumber notifikasi Follow gratis vs Subscribe/Member berbayar yang ingin dimunculkan di Studio & OBS.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {[
            { key: 'tiktokFollow', label: '🎵 TikTok Follower', sub: 'Follow Gratis', activeCls: 'border-cyan-500/40 bg-cyan-500/10' },
            { key: 'tiktokSub', label: '⭐ TikTok Subscribe', sub: 'Super Fan', activeCls: 'border-pink-500/40 bg-pink-500/10' },
            { key: 'youtubeMembership', label: '▶️ YouTube Subscribe', sub: 'Member / Sub YT', activeCls: 'border-rose-500/40 bg-rose-500/10' },
            { key: 'twitchSub', label: '💜 Twitch Subscribe', sub: 'Sub / Gift Sub', activeCls: 'border-purple-500/40 bg-purple-500/10' }
          ].map((item) => {
            const isOn = fsSrc?.[item.key] !== false;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  const next = { ...fsSrc, [item.key]: !isOn };
                  setFsSrc(next);
                  onSaveConfig({ followSubSources: next });
                }}
                className={`p-3 rounded-xl border text-left flex items-center justify-between transition cursor-pointer ${
                  isOn ? item.activeCls : 'border-slate-800 bg-[#0B0D14] opacity-65'
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-white">{item.label}</div>
                  <div className="text-[10px] text-slate-400">{item.sub}</div>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${isOn ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-500'}`}>
                  {isOn ? 'ON' : 'OFF'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Pengaturan Suara Manual Per Aktivitas */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Music className="w-4 h-4 text-indigo-400" />
            <span>Pengaturan Suara Manual Per Aktivitas (ON/OFF, Pilihan Sound, Upload MP3, & Target)</span>
          </h3>
        </div>

        <div className="space-y-3">
          {SOUND_ACTIVITY_SLOTS.map((slot) => {
            const IconComp = slot.icon;
            const cfg = sa?.events?.[slot.key] || {
              enabled: false,
              preset: 'soft_pop',
              customUrl: '',
              volume: 80,
              target: 'streamer_only',
              cooldownSec: 3
            };
            const selectedSoundVal = cfg.customUrl || cfg.preset || 'soft_pop';

            return (
              <div
                key={slot.key}
                className={`p-4 rounded-2xl border transition ${cfg.enabled
                  ? 'bg-[#131620] border-slate-700/90 shadow-md'
                  : 'bg-[#0E1119]/80 border-slate-800/60 opacity-80'
                  }`}
              >
                <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0 xl:w-80 shrink-0">
                    <button
                      type="button"
                      onClick={() => patchEventSlot(slot.key, 'enabled', !cfg.enabled, true)}
                      title={cfg.enabled ? 'Aktif (Klik untuk Matikan)' : 'Mati (Klik untuk Nyalakan)'}
                      className={`mt-1 w-10 h-5 rounded-full p-0.5 transition shrink-0 cursor-pointer ${cfg.enabled ? 'bg-emerald-500' : 'bg-slate-800 border border-slate-700'
                        }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white transition transform ${cfg.enabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                      />
                    </button>
                    <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${slot.accent}`}>
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-white">{slot.title}</span>
                        <span
                          className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded ${cfg.enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                            }`}
                        >
                          {cfg.enabled ? 'ON' : 'OFF'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{slot.desc}</p>
                      <div className="pt-1.5">
                        <PlatformTogglePills
                          platforms={cfg.platforms}
                          onChange={(nextPlats) => patchEventSlot(slot.key, 'platforms', nextPlats, true)}
                          includeDonation={slot.includeDonation}
                          compact={true}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
                    {/* Pilihan Sound + Preview + Upload */}
                    <div className="sm:col-span-2 flex items-center gap-1.5">
                      <select
                        value={selectedSoundVal}
                        onChange={(e) => {
                          const v = e.target.value;
                          if (v.startsWith('/uploads/')) {
                            patchEventSlot(slot.key, 'customUrl', v, true);
                          } else {
                            patchEventSlot(slot.key, 'preset', v, true);
                          }
                        }}
                        className="flex-1 min-w-0 bg-[#0B0D14] border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
                      >
                        <optgroup label="🎵 Pilihan Sound Bawaan Aplikasi">
                          {SYNTH_PRESETS.map((p) => (
                            <option key={p.id} value={p.id}>{p.label}</option>
                          ))}
                        </optgroup>
                        {uploadedSounds.length > 0 && (
                          <optgroup label="📁 Sound Upload Sendiri">
                            {uploadedSounds.map((s) => (
                              <option key={s.id} value={s.url}>🔊 {s.name}</option>
                            ))}
                          </optgroup>
                        )}
                      </select>

                      <button
                        type="button"
                        onClick={() =>
                          playStudioSoundDirect(
                            selectedSoundVal,
                            cfg.volume ?? 80,
                            sa?.audioOutputDeviceId || 'default',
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
                        <span>{uploadingId === `sound_${slot.key}` ? '...' : 'Upload'}</span>
                        <input
                          type="file"
                          accept=".mp3,.wav,.ogg,.m4a"
                          onChange={(e) => handleUploadSound(slot.key, e)}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* Target Audio */}
                    <div>
                      <select
                        value={cfg.target || 'auto_single'}
                        onChange={(e) => patchEventSlot(slot.key, 'target', e.target.value, true)}
                        className={`w-full rounded-xl px-2.5 py-2 text-xs font-semibold border focus:outline-none ${cfg.target === 'streamer_only'
                          ? 'bg-cyan-950/40 border-cyan-500/40 text-cyan-200'
                          : cfg.target === 'obs_only'
                            ? 'bg-amber-950/35 border-amber-500/40 text-amber-200'
                            : cfg.target === 'auto_single'
                              ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                              : 'bg-purple-950/35 border-purple-500/40 text-purple-200'
                          }`}
                      >
                        <option value="auto_single">✅ Otomatis 1 Suara (Anti-Dobel)</option>
                        <option value="streamer_only">🎧 Hanya Streamer (Privat)</option>
                        <option value="obs_only">📺 Hanya di Browser Source OBS</option>
                        <option value="both">🔊 Keduanya (Studio + OBS)</option>
                      </select>
                    </div>

                    {/* Volume + Antrean/Cooldown + Simulasi */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center justify-between text-[10px] text-slate-400 mb-0.5">
                          <span>Vol</span>
                          <span className="font-mono text-slate-200">{cfg.volume ?? 80}%</span>
                        </div>
                        <input
                          type="range"
                          min="5"
                          max="100"
                          step="5"
                          value={cfg.volume ?? 80}
                          onChange={(e) => patchEventSlot(slot.key, 'volume', Number(e.target.value), false)}
                          onMouseUp={(e) => patchEventSlot(slot.key, 'volume', Number(e.currentTarget.value), true)}
                          onTouchEnd={(e) => patchEventSlot(slot.key, 'volume', Number(e.currentTarget.value), true)}
                          className="w-full accent-indigo-500 cursor-pointer"
                        />
                      </div>

                      {slot.hasQueue ? (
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
                            value={cfg.cooldownSec ?? 3}
                            onChange={(e) =>
                              patchEventSlot(slot.key, 'cooldownSec', Math.max(0, Number(e.target.value) || 0), true)
                            }
                            className="w-full bg-[#0B0D14] border border-slate-800 rounded-lg px-1.5 py-1 text-center text-[11px] font-mono text-white"
                          />
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => handleQuickSim(slot.simType)}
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

        {/* Pustaka Sound Upload */}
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
                    playStudioSoundDirect(s.url, 85, sa?.audioOutputDeviceId || 'default', backendUrl)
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

      {/* Animasi GIF / Video (.webm, .mp4, .gif) */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Film className="w-4 h-4 text-pink-400" />
            <span>Animasi GIF / Video (.webm, .mp4, .gif) — Follower Baru & Gift/Donasi (Sesuai Antrean)</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {[
            {
              key: 'follow',
              badge: '⛓️ ANTREAN FOLLOWER BARU',
              cardBorder: 'border-purple-500/40',
              headerAccent: 'text-purple-300',
              simType: 'follow',
              includeDonation: false,
              placeholders: '{user} nama follower'
            },
            {
              key: 'subscribe',
              badge: '🌟 ANTREAN SUBSCRIBER / MEMBER',
              cardBorder: 'border-pink-500/40',
              headerAccent: 'text-pink-300',
              simType: 'subscribe',
              includeDonation: false,
              placeholders: '{user}, {platform}'
            },
            {
              key: 'defaultGift',
              badge: '👑 ANTREAN GIFT & DONASI',
              cardBorder: 'border-amber-500/40',
              headerAccent: 'text-amber-300',
              simType: 'gift',
              includeDonation: true,
              placeholders: '{user}, {amount}, {count}, {gift}'
            }
          ].map((card) => {
            const itemCfg = am?.[card.key] || {
              enabled: true,
              mediaUrl: '',
              title: '',
              messageTemplate: '',
              durationSec: 5
            };
            const previewUrl = resolveMediaPreviewUrl(itemCfg.mediaUrl, backendUrl);
            const isVid = isVideoMediaUrl(itemCfg.mediaUrl);

            return (
              <div
                key={card.key}
                className={`p-5 rounded-2xl bg-[#131620] border ${card.cardBorder} space-y-4 flex flex-col justify-between`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-extrabold uppercase tracking-wide ${card.headerAccent}`}>
                      {card.badge}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const nextAm = {
                          ...am,
                          [card.key]: { ...itemCfg, enabled: !itemCfg.enabled }
                        };
                        setAm(nextAm);
                        onSaveConfig({ alertMedia: nextAm });
                      }}
                      className={`w-10 h-5 rounded-full p-0.5 transition cursor-pointer ${itemCfg.enabled ? 'bg-emerald-500' : 'bg-slate-800'
                        }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full bg-white transition transform ${itemCfg.enabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                      />
                    </button>
                  </div>

                  <PlatformTogglePills
                    platforms={itemCfg.platforms}
                    onChange={(nextPlats) => {
                      const nextAm = {
                        ...am,
                        [card.key]: { ...itemCfg, platforms: nextPlats }
                      };
                      setAm(nextAm);
                      onSaveConfig({ alertMedia: nextAm });
                    }}
                    includeDonation={card.includeDonation}
                    compact={true}
                    label="Platform:"
                  />

                  {/* Pilihan Tampilkan GIF/Video vs Hanya Teks (Matikan GIF) */}
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#090B10] border border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        const nextAm = {
                          ...am,
                          [card.key]: { ...itemCfg, showMedia: true }
                        };
                        setAm(nextAm);
                        onSaveConfig({ alertMedia: nextAm });
                      }}
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                        itemCfg.showMedia !== false
                          ? 'bg-indigo-600 text-white shadow'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      🎬 Pakai GIF / Video
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const nextAm = {
                          ...am,
                          [card.key]: { ...itemCfg, showMedia: false }
                        };
                        setAm(nextAm);
                        onSaveConfig({ alertMedia: nextAm });
                      }}
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                        itemCfg.showMedia === false
                          ? 'bg-emerald-600 text-white shadow'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      📝 Hanya Teks (Matikan GIF)
                    </button>
                  </div>

                  {/* 16:9 Preview Box */}
                  <div className="aspect-video rounded-xl bg-[#090B10] border border-slate-800 flex items-center justify-center overflow-hidden relative">
                    {itemCfg.showMedia === false ? (
                      <div className="text-center px-4 space-y-1">
                        <div className="text-lg">📝</div>
                        <div className="text-xs font-bold text-emerald-300">Mode Hanya Teks Aktif</div>
                        <div className="text-[10px] text-slate-400 leading-snug">
                          GIF/Video dimatikan. Alert di OBS hanya menampilkan teks & suara notifikasi.
                        </div>
                      </div>
                    ) : previewUrl ? (
                      isVid ? (
                        <video
                          key={previewUrl}
                          src={previewUrl}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <img src={previewUrl} alt={card.key} className="w-full h-full object-contain" />
                      )
                    ) : (
                      <div className="text-xs text-slate-500">Belum ada GIF / Video dipilih</div>
                    )}
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/70 text-[10px] font-mono text-slate-300">
                      {isVid ? 'VIDEO (WebM/MP4)' : 'GIF / IMAGE'}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold text-slate-300">
                      Link URL atau Upload GIF / Video Lokal (.gif, .webm, .mp4)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={itemCfg.mediaUrl || ''}
                        onChange={(e) =>
                          setAm({
                            ...am,
                            [card.key]: { ...itemCfg, mediaUrl: e.target.value }
                          })
                        }
                        placeholder="https://media.giphy.com/... atau upload dari PC"
                        className="flex-1 bg-[#0B0D14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                      />
                      <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition shrink-0 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingId === `media_${card.key}` ? 'Uploading...' : 'Upload File'}</span>
                        <input
                          type="file"
                          accept=".gif,.webm,.mp4,.webp,.png"
                          onChange={(e) => handleUploadMedia(card.key, e)}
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
                              setAm({
                                ...am,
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

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-slate-400 mb-1">Judul Pop-Up Alert</label>
                      <input
                        type="text"
                        value={itemCfg.title || ''}
                        onChange={(e) =>
                          setAm({
                            ...am,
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
                          setAm({
                            ...am,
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
                        setAm({
                          ...am,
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
                    onClick={() => handleSaveAlertMedia(card.key)}
                    className="flex-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    Simpan Pengaturan
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await onSaveConfig({ alertMedia: am });
                      handleQuickSim(card.simType);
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
  const [streamKey, setStreamKey] = useState(donationsConfig?.saweriaStreamKey || '');
  const [coinRate, setCoinRate] = useState(donationsConfig?.coinRateIdr || 250);
  const [token, setToken] = useState(donationsConfig?.webhookToken || '');
  const [tunnelUrl, setTunnelUrl] = useState(
    () => (typeof window !== 'undefined' ? localStorage.getItem('vexora_tunnel_url') || '' : '')
  );
  const [connecting, setConnecting] = useState(false);
  const [testingId, setTestingId] = useState(null);
  const [activeGuideTab, setActiveGuideTab] = useState('saweria');

  useEffect(() => {
    if (donationsConfig?.saweriaStreamKey && !streamKey) setStreamKey(donationsConfig.saweriaStreamKey);
    if (donationsConfig?.coinRateIdr) setCoinRate(donationsConfig.coinRateIdr);
    if (typeof donationsConfig?.webhookToken === 'string') setToken(donationsConfig.webhookToken);
  }, [donationsConfig]);

  const cleanTunnel = (tunnelUrl || '').trim().replace(/\/+$/, '');
  const isTunnelReady = /^https?:\/\/(?!localhost|127\.0\.0\.1)/i.test(cleanTunnel);
  const effectiveBase = cleanTunnel || obsBaseUrl;
  const buildWebhookUrl = (providerId) => {
    const cleanTok = (token || '').trim();
    return `${effectiveBase}/api/webhooks/${providerId}${cleanTok ? `?token=${encodeURIComponent(cleanTok)}` : ''}`;
  };

  const handleSaveDonationSettings = async (customTunnel = tunnelUrl) => {
    const trimmedTunnel = (customTunnel || '').trim().replace(/\/+$/, '');
    if (typeof window !== 'undefined') {
      localStorage.setItem('vexora_tunnel_url', trimmedTunnel);
    }
    await onSaveConfig({
      donations: {
        saweriaStreamKey: streamKey.trim(),
        coinRateIdr: Math.max(1, Number(coinRate) || 250),
        webhookToken: token.trim(),
        ttsEnabled: true
      }
    });
    onNotify(
      'Pengaturan Donasi Disimpan!',
      trimmedTunnel
        ? 'Link publik aktif! Sekarang Anda bisa klik Salin Webhook untuk ditempel ke Sociabuzz/Trakteer.'
        : `Kurs Rp ${Number(coinRate || 250).toLocaleString('id-ID')} = 1 Koin berhasil disimpan.`
    );
  };

  const handleToggleSaweria = async () => {
    if (saweriaConnected) {
      setConnecting(true);
      try {
        await fetch(`${backendUrl}/api/donations/disconnect`, { method: 'POST' });
        onNotify('Saweria Diputuskan', 'Koneksi Real-Time Saweria berhasil dihentikan.');
      } catch (_) { }
      setConnecting(false);
      return;
    }

    const cleanKey = streamKey.trim();
    if (!cleanKey) {
      onNotify('Link / Stream Key Saweria Kosong', 'Salin link Alert dari saweria.co/overlays lalu tempel di kolom Saweria terlebih dahulu.');
      return;
    }

    setConnecting(true);
    try {
      const res = await fetch(`${backendUrl}/api/donations/connect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ streamKey: cleanKey })
      });
      const data = await res.json();
      if (data.ok) {
        onNotify(
          'Saweria Terhubung Real-Time!',
          'Donasi Saweria akan langsung muncul di Alert OBS, Chat, TTS, & Leaderboard tanpa Ngrok/Webhook!'
        );
      } else {
        onNotify('Gagal Konek Saweria', data.message || 'Periksa kembali URL Overlay Alert / Stream Key Saweria Anda.');
      }
    } catch (_) {
      onNotify('Server Tidak Terjangkau', 'Pastikan server lokal port 3333 aktif.');
    }
    setConnecting(false);
  };

  const handleTestDonation = async (providerId) => {
    setTestingId(providerId);
    try {
      await fetch(`${backendUrl}/api/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform: providerId })
      });
      onNotify(
        `Simulasi ${providerId.toUpperCase()} Terkirim!`,
        'Cek tampilan saweran di Alert OBS, Overlay Chat, Chat Melayang 1-Monitor, & Leaderboard!'
      );
    } catch (_) {
      onNotify('Gagal Simulasi Donasi', 'Pastikan server lokal berjalan.');
    }
    setTestingId(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Hero Header + Total Donasi Sesi Ini */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-950/45 via-[#141824] to-emerald-950/35 border border-amber-500/35 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Crown className="w-5 h-5 text-amber-400" />
            <h2 className="text-xl font-bold text-white tracking-tight">Integrasi Web Donasi Indonesia</h2>
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40">
              Lengkap dengan Tutorial
            </span>
          </div>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
            Satukan donasi <strong>Saweria, Sociabuzz, Trakteer, BagiBagi, Tako, & KaryaKarsa</strong> ke dalam 1 overlay OBS Vexora (Pop-Up Alert, Suara TTS otomatis, Chat Box, & Klasemen Top Donatur).
          </p>
        </div>

        <div className="px-4 py-3 rounded-2xl bg-[#0B0D14]/90 border border-amber-500/30 text-right shrink-0">
          <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
            Total Donasi Sesi Ini
          </div>
          <div className="text-lg font-black font-mono text-amber-300">
            Rp {Number(totalDonationsIdr || 0).toLocaleString('id-ID')}
          </div>
        </div>
      </div>

      {/* ================= TUTORIAL INTERAKTIF LANGKAH DEMI LANGKAH ================= */}
      <div className="p-5 rounded-2xl bg-[#131724] border border-indigo-500/40 space-y-4 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <span>📚 Tutorial Cara Pakai (Pilih Platform yang Anda Gunakan)</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Jangan bingung! Klik nama platform saweran Anda di bawah untuk melihat urutan langkah dari awal sampai muncul di OBS:
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'saweria', label: '🪙 Saweria (Termudah)' },
              { id: 'sociabuzz', label: '💚 Sociabuzz' },
              { id: 'trakteer', label: '🍧 Trakteer' },
              { id: 'lainnya', label: '🎁 BagiBagi / Tako / KaryaKarsa' },
              { id: 'obs', label: '🎥 Cara Tampil di OBS' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveGuideTab(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                  activeGuideTab === tab.id
                    ? 'bg-indigo-600 border-indigo-400 text-white shadow'
                    : 'bg-[#0B0D14] border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {activeGuideTab === 'saweria' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-amber-500/30 space-y-1.5">
              <div className="text-[10px] font-black uppercase text-amber-400">Langkah 1 • Buka Saweria</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Login ke <strong>saweria.co</strong> di browser &rarr; klik menu <strong>Overlays</strong> &rarr; klik widget <strong>Alert</strong>.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-amber-500/30 space-y-1.5">
              <div className="text-[10px] font-black uppercase text-amber-400">Langkah 2 • Salin Link Alert</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Gulir ke bawah halaman Saweria lalu klik tombol <strong>Copy</strong> pada URL Overlay (<code className="text-amber-300">https://saweria.co/overlays/alert?streamKey=...</code>).
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-amber-500/30 space-y-1.5">
              <div className="text-[10px] font-black uppercase text-amber-400">Langkah 3 • Tempel di Vexora</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Tempel link tersebut ke <strong>Bagian A (Saweria Direct)</strong> tepat di bawah kotak tutorial ini, lalu klik <strong>Hubungkan Saweria</strong>. <em>(Selesai! Tidak butuh Webhook/Ngrok!)</em>
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-emerald-500/30 space-y-1.5">
              <div className="text-[10px] font-black uppercase text-emerald-400">Langkah 4 • Pasang ke OBS</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Jangan pasang link Saweria ke OBS agar tidak dobel! Cukup pasang link dari menu <strong>Overlay Hub</strong> Vexora ke OBS, lalu klik <strong>Test Saweria Rp 50rb</strong>.
              </p>
            </div>
          </div>
        )}

        {activeGuideTab === 'sociabuzz' && (
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-emerald-950/25 border border-emerald-500/30 text-[11px] text-emerald-200 leading-relaxed">
              💡 <strong>Kenapa Sociabuzz butuh Link Publik (Cloudflare)?</strong> Karena Vexora berjalan lokal di dalam PC Anda (<code className="text-white">localhost:3333</code>), server website Sociabuzz di internet tidak bisa mengirim notifikasi masuk ke PC Anda tanpa alamat jembatan publik. Cukup pakai <strong>Cloudflare Tunnel Gratis (Tanpa Daftar Akun)</strong> di bawah!
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-slate-800 space-y-2">
                <div className="text-[10px] font-black uppercase text-cyan-400">Langkah 1 • Buka Terminal</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Buka <strong>PowerShell / CMD</strong> di Windows. Jika belum punya Cloudflared, instal 1x saja:
                </p>
                <button
                  type="button"
                  onClick={() => onCopy('winget install Cloudflare.cloudflared', 'cmd_install_cf')}
                  className="w-full py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-[10px] font-mono text-cyan-300 flex items-center justify-between cursor-pointer"
                >
                  <span className="truncate">winget install Cloudflare.cloudflared</span>
                  <Copy className="w-3 h-3 shrink-0 ml-1" />
                </button>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-slate-800 space-y-2">
                <div className="text-[10px] font-black uppercase text-cyan-400">Langkah 2 • Nyalakan Jembatan</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Setiap mau live, jalankan perintah ini di CMD/PowerShell lalu salin link <code className="text-emerald-300">https://xxxx.trycloudflare.com</code> yang muncul:
                </p>
                <button
                  type="button"
                  onClick={() => onCopy('cloudflared tunnel --url http://localhost:3333', 'cmd_run_cf')}
                  className="w-full py-1.5 px-2 rounded-lg bg-indigo-950/60 hover:bg-indigo-900/60 border border-indigo-500/40 text-[10px] font-mono text-indigo-200 flex items-center justify-between cursor-pointer"
                >
                  <span className="truncate">cloudflared tunnel --url http://localhost:3333</span>
                  <Copy className="w-3 h-3 shrink-0 ml-1" />
                </button>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-slate-800 space-y-1.5">
                <div className="text-[10px] font-black uppercase text-cyan-400">Langkah 3 • Tempel & Salin Webhook</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Tempel link <code className="text-emerald-300">https://xxxx.trycloudflare.com</code> tadi ke kotak <strong>Bagian B - Langkah 1</strong> di bawah &rarr; lalu klik <strong>Salin Webhook</strong> pada kartu <strong>Sociabuzz Tribe</strong>.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-emerald-500/30 space-y-1.5">
                <div className="text-[10px] font-black uppercase text-emerald-400">Langkah 4 • Tempel di Sociabuzz</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Buka <strong>Sociabuzz Tribe</strong> &rarr; <strong>Overlay Live Streaming</strong> &rarr; menu <strong>Integrasi / Webhook</strong> &rarr; tempel ke <strong>Webhook URL</strong> &rarr; Simpan!
                </p>
              </div>
            </div>
          </div>
        )}

        {activeGuideTab === 'trakteer' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-slate-800 space-y-2">
              <div className="text-[10px] font-black uppercase text-rose-400">Langkah 1 • Aktifkan Link Publik</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Sama seperti Sociabuzz, jalankan jembatan gratis di PowerShell/CMD agar Trakteer bisa menghubungi PC Anda:
              </p>
              <button
                type="button"
                onClick={() => onCopy('cloudflared tunnel --url http://localhost:3333', 'cmd_run_cf_tr')}
                className="w-full py-1.5 px-2 rounded-lg bg-indigo-950/60 border border-indigo-500/40 text-[10px] font-mono text-indigo-200 flex items-center justify-between cursor-pointer"
              >
                <span className="truncate">cloudflared tunnel --url http://localhost:3333</span>
                <Copy className="w-3 h-3 shrink-0 ml-1" />
              </button>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-slate-800 space-y-1.5">
              <div className="text-[10px] font-black uppercase text-rose-400">Langkah 2 • Tempel di Vexora</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Salin link <code className="text-emerald-300">https://xxxx.trycloudflare.com</code> yang muncul di CMD ke kolom <strong>Bagian B - Langkah 1</strong> di bawah, lalu klik <strong>Salin Webhook</strong> pada kartu <strong>Trakteer ID</strong>.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-slate-800 space-y-1.5">
              <div className="text-[10px] font-black uppercase text-rose-400">Langkah 3 • Dashboard Trakteer</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Buka <strong>trakteer.id/manage</strong> &rarr; menu <strong>Integrasi</strong> &rarr; pilih <strong>Webhooks</strong> &rarr; tempel URL ke kolom <strong>Webhook URL</strong> &rarr; klik <strong>Save</strong>.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-emerald-500/30 space-y-1.5">
              <div className="text-[10px] font-black uppercase text-emerald-400">Langkah 4 • Kirim Test Cendol</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Klik <strong>Send Test</strong> di halaman Webhook Trakteer (atau klik <strong>Test</strong> di kartu Trakteer bawah). Jumlah unit seperti <em>"5x Cendol"</em> otomatis tampil!
              </p>
            </div>
          </div>
        )}

        {activeGuideTab === 'lainnya' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-sky-500/30 space-y-1.5">
              <div className="text-[10px] font-black uppercase text-sky-400">🎁 BagiBagi.co</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                1. Isi dulu link publik Cloudflare/Ngrok di <strong>Bagian B - Langkah 1</strong> bawah.<br />
                2. Klik <strong>Salin Webhook</strong> pada kartu <strong>BagiBagi.co</strong>.<br />
                3. Buka Dashboard BagiBagi &rarr; <strong>Pengaturan / Integrasi Webhook</strong> &rarr; tempel URL &rarr; Simpan.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-cyan-500/30 space-y-1.5">
              <div className="text-[10px] font-black uppercase text-cyan-400">🐙 Tako.id</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                1. Isi link publik Cloudflare/Ngrok di <strong>Bagian B - Langkah 1</strong> bawah.<br />
                2. Klik <strong>Salin Webhook</strong> pada kartu <strong>Tako.id</strong>.<br />
                3. Buka <strong>Tako Creator Dashboard</strong> &rarr; <strong>Integrations</strong> &rarr; <strong>Webhook</strong> &rarr; tempel URL &rarr; Simpan.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-pink-500/30 space-y-1.5">
              <div className="text-[10px] font-black uppercase text-pink-400">🎨 KaryaKarsa</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                1. Isi link publik Cloudflare/Ngrok di <strong>Bagian B - Langkah 1</strong> bawah.<br />
                2. Klik <strong>Salin Webhook</strong> pada kartu <strong>KaryaKarsa</strong>.<br />
                3. Buka Dashboard Kreator KaryaKarsa &rarr; <strong>Stream Overlay / Webhook</strong> &rarr; tempel URL &rarr; Simpan.
              </p>
            </div>
          </div>
        )}

        {activeGuideTab === 'obs' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-indigo-500/30 space-y-1.5">
              <div className="text-[10px] font-black uppercase text-indigo-400">1. Jangan Pasang Link Web Asli ke OBS</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Supaya suara & pop-up tidak menumpuk/dobel, <strong>matikan atau hapus</strong> Browser Source lama dari Saweria/Sociabuzz di OBS. Biarkan Vexora yang mengatur semuanya secara rapi!
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-indigo-500/30 space-y-1.5">
              <div className="text-[10px] font-black uppercase text-indigo-400">2. Pasang Browser Source Vexora</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Di OBS Studio, klik <strong>+ Add Source &rarr; Browser</strong> (ukuran <code className="text-cyan-300">1920 x 1080</code>), lalu masukkan link dari menu <strong>Overlay Hub</strong> (misal <em>All-in-One</em> atau per widget terpisah).
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#0B0D14] border border-emerald-500/30 space-y-1.5">
              <div className="text-[10px] font-black uppercase text-emerald-400">3. Kustomisasi Bebas (Bisa Tanpa GIF!)</div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Ingin tampilan saweran simpel & tidak ramai? Buka <strong>Overlay Hub &rarr; Gift Notification Alert &rarr; Atur Tema & Preview</strong>, pilih <strong>Polos Teks Transparan</strong> atau <strong>Matikan GIF</strong>!
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ================= BAGIAN A: SAWERIA DIRECT STREAMSOCKET ================= */}
      <div className="p-5 rounded-2xl bg-[#131620] border border-amber-500/40 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300 font-black text-sm shrink-0">
              A
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-white">
                  Bagian A — Khusus Pengguna Saweria (Langsung Tanpa Ngrok / Tanpa Webhook!)
                </h3>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${saweriaConnected
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                >
                  {saweriaConnected ? '● Terhubung Real-Time' : 'Belum Terhubung'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Cukup tempel URL Overlay Alert dari <strong>saweria.co/overlays</strong> (contoh: <code className="text-amber-300">https://saweria.co/overlays/alert?streamKey=xxxx</code>) lalu klik <strong>Hubungkan Saweria</strong>:
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleTestDonation('saweria')}
            disabled={testingId === 'saweria'}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/40 text-xs font-bold transition shrink-0 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            <span>Test Saweria Rp 50rb</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={streamKey}
            onChange={(e) => setStreamKey(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleToggleSaweria()}
            placeholder="Tempel https://saweria.co/overlays/alert?streamKey=xxxx di sini..."
            className="flex-1 bg-[#0B0D14] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-amber-400"
          />
          <button
            type="button"
            onClick={handleToggleSaweria}
            disabled={connecting}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${saweriaConnected
              ? 'bg-rose-600/90 hover:bg-rose-500 text-white'
              : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
              }`}
          >
            {connecting ? 'Menghubungkan...' : saweriaConnected ? 'Putuskan Saweria' : 'Hubungkan Saweria'}
          </button>
        </div>
      </div>

      {/* ================= BAGIAN B: WEBHOOK SOCIABUZZ, TRAKTEER, BAGIBAGI, TAKO, KARYAKARSA ================= */}
      <div className="p-5 rounded-2xl bg-[#131620] border border-slate-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-center text-emerald-300 font-black text-sm shrink-0">
              B
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                Bagian B — Pengguna Sociabuzz, Trakteer, BagiBagi, Tako, & KaryaKarsa (Via Webhook)
              </h3>
              <p className="text-[11px] text-slate-400">
                Ikuti <strong>Langkah 1</strong> dulu untuk mengisi link publik, baru salin URL Webhook pada <strong>Langkah 2</strong> ke website donasi Anda.
              </p>
            </div>
          </div>
        </div>

        {/* Langkah 1 Webhook: Input Tunnel URL */}
        <div className={`p-4 rounded-2xl border space-y-3 ${isTunnelReady ? 'bg-emerald-950/20 border-emerald-500/40' : 'bg-amber-950/20 border-amber-500/40'}`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-black uppercase">
                Langkah 1
              </span>
              <span className="text-xs font-bold text-white">
                Masukkan Link Jembatan Publik (Cloudflare Tunnel / Ngrok)
              </span>
            </div>
            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
              isTunnelReady
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                : 'bg-amber-500/20 text-amber-200 border-amber-400/40'
            }`}>
              {isTunnelReady ? '✅ Link Publik Aktif — Siap Salin Webhook!' : '⚠️ Masih Localhost (Belum Bisa Dipasang di Web Luar)'}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={tunnelUrl}
              onChange={(e) => setTunnelUrl(e.target.value)}
              placeholder="Contoh: https://stream-kamu.trycloudflare.com (lihat Tutorial Sociabuzz/Trakteer di atas)"
              className="flex-1 bg-[#0B0D14] border border-slate-700 rounded-xl py-2.5 px-3.5 text-xs text-white font-mono focus:outline-none focus:border-emerald-400"
            />
            <button
              type="button"
              onClick={() => handleSaveDonationSettings(tunnelUrl)}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shrink-0 cursor-pointer"
            >
              Terapkan Link Publik
            </button>
          </div>
          {!isTunnelReady && (
            <p className="text-[11px] text-amber-200/90 leading-relaxed">
              ⚠️ Jangan menempel link yang masih bertuliskan <code className="text-white">http://localhost:3333/...</code> ke website Sociabuzz/Trakteer karena pasti ditolak. Jalankan perintah <code className="text-cyan-300">cloudflared tunnel --url http://localhost:3333</code> di CMD/PowerShell lalu tempel link <code className="text-emerald-300">https://...trycloudflare.com</code> ke kotak di atas terlebih dahulu! (Untuk sekadar mencoba tampilan di OBS, langsung saja klik tombol <strong>Test</strong> di kartu bawah).
            </p>
          )}
        </div>

        {/* Langkah 2 Webhook: 5 Provider Cards */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-black uppercase">
              Langkah 2
            </span>
            <span className="text-xs font-bold text-white">
              Salin URL Webhook Sesuai Platform & Tempel ke Pengaturan Website Donasi Anda
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {DONATION_WEBHOOK_CARDS.map((card) => {
              const url = buildWebhookUrl(card.id);
              const copyKey = `wh_${card.id}`;
              return (
                <div
                  key={card.id}
                  className="p-4 rounded-2xl bg-[#0E111A] border border-slate-800 flex flex-col justify-between space-y-3.5 hover:border-slate-700 transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-white">{card.name}</span>
                      <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${card.color}`}>
                        {card.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{card.guide}</p>
                    <div className={`p-2 rounded-xl bg-[#090B10] border font-mono text-[10px] truncate select-all ${
                      isTunnelReady ? 'border-emerald-500/40 text-emerald-300' : 'border-slate-800/90 text-slate-400'
                    }`}>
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
                      onClick={() => handleTestDonation(card.id)}
                      disabled={testingId === card.id}
                      title={`Simulasi donasi ${card.testAmount} ke OBS & Chat`}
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
      </div>

      {/* Pengaturan Lanjutan (Opsional): Kurs Koin Rule & Token */}
      <div className="p-5 rounded-2xl bg-[#131620] border border-slate-800 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-indigo-400" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">
            Pengaturan Lanjutan (Opsional) — Kurs Konversi Koin Rule & Token Keamanan
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] text-slate-300 font-medium mb-1">
              Kurs Konversi Rupiah = 1 Koin (Khusus Pemicu Multi Gift Rule)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2 text-xs text-slate-400 font-mono">Rp</span>
              <input
                type="number"
                min="1"
                value={coinRate}
                onChange={(e) => setCoinRate(Number(e.target.value) || 250)}
                className="w-full bg-[#0B0D14] border border-slate-800 rounded-xl py-2 pl-9 pr-3 text-xs text-white font-mono"
              />
            </div>
            <p className="text-[10px] text-slate-500 mt-1">
              Contoh: Rp 250 = 1 Koin &rarr; Saweran Rp 50.000 dihitung setara 200 Koin untuk memicu aturan spesial di tab Multi Gift & Rules.
            </p>
          </div>

          <div>
            <label className="block text-[11px] text-slate-300 font-medium mb-1">
              Token Keamanan Webhook (Biarkan kosong jika tidak dipakai)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Kosongkan jika tidak perlu"
                className="flex-1 bg-[#0B0D14] border border-slate-800 rounded-xl py-2 px-3 text-xs text-white font-mono"
              />
              <button
                type="button"
                onClick={() => handleSaveDonationSettings(tunnelUrl)}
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

