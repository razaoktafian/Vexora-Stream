import React, { useState } from 'react';
import {
  Check,
  Sparkles,
  Sliders,
  Type,
  Palette,
  Eye,
  LayoutTemplate,
  RotateCcw,
  Clock
} from 'lucide-react';

export const STREAM_USER_COLORS = [
  '#60a5fa', '#f472b6', '#34d399', '#fbbf24', '#a78bfa', '#22d3ee', '#fb7185',
  '#a3e635', '#fb923c', '#38bdf8', '#e879f9', '#2dd4bf', '#facc15', '#818cf8'
];

export const DEFAULT_CHAT_CUSTOM = {
  enabled: true,
  useThemeCard: false,
  preset: 'clean-stream',
  layout: 'inline',
  align: 'left',
  fitContent: true,
  bgEnabled: false,
  bgColor: '#0b0e16',
  bgOpacity: 55,
  glassBlur: false,
  borderEnabled: false,
  borderColor: '#ffffff',
  borderOpacity: 20,
  borderWidth: 1,
  borderRadius: 12,
  paddingY: 4,
  paddingX: 8,
  fontFamily: 'inter',
  fontSize: 15,
  fontWeight: 700,
  textColor: '#ffffff',
  textShadow: 'outline',
  usernameColorMode: 'random',
  usernameColor: '#ffffff',
  showColon: true,
  showAvatar: false,
  showBadge: true,
  eventStyleMode: 'minimal',
  showGiftsInChat: true,
  showFollowShareInChat: false,
  showJoinInChat: false,
  itemGap: 5,
  maxMessages: 12,
  fadeOutSec: 15,
  platforms: { tiktok: true, youtube: true, twitch: true }
};

export const CHAT_STYLE_PRESETS = [
  {
    id: 'clean-stream',
    name: 'Polos Transparan (Stream Besar)',
    badge: 'PRO STREAM',
    subtitle: 'Tanpa kotak 0%, Nama: Pesan sejajar + Outline Hitam tajam',
    config: {
      ...DEFAULT_CHAT_CUSTOM,
      preset: 'clean-stream',
      useThemeCard: false,
      layout: 'inline',
      bgEnabled: false,
      borderEnabled: false,
      fontFamily: 'inter',
      fontSize: 15,
      fontWeight: 700,
      textColor: '#ffffff',
      textShadow: 'outline',
      usernameColorMode: 'random',
      showAvatar: false,
      showBadge: true,
      eventStyleMode: 'minimal',
      showFollowShareInChat: false,
      showJoinInChat: false,
      itemGap: 5,
      maxMessages: 12,
      fadeOutSec: 15
    }
  },
  {
    id: 'clean-mono',
    name: 'Polos Putih Monokrom',
    badge: 'MINIMALIS',
    subtitle: '100% polos putih bersih tanpa warna-warni & tanpa badge',
    config: {
      ...DEFAULT_CHAT_CUSTOM,
      preset: 'clean-mono',
      useThemeCard: false,
      layout: 'inline',
      bgEnabled: false,
      borderEnabled: false,
      fontFamily: 'inter',
      fontSize: 15,
      fontWeight: 700,
      textColor: '#ffffff',
      textShadow: 'outline',
      usernameColorMode: 'custom',
      usernameColor: '#cbd5e1',
      showAvatar: false,
      showBadge: false,
      eventStyleMode: 'minimal',
      showFollowShareInChat: false,
      showJoinInChat: false,
      itemGap: 4,
      maxMessages: 12,
      fadeOutSec: 15
    }
  },
  {
    id: 'clean-pill',
    name: 'Soft Pill Minimalis',
    badge: 'CLEAN',
    subtitle: 'Kapsul gelap tipis transparan mengikuti panjang teks',
    config: {
      ...DEFAULT_CHAT_CUSTOM,
      preset: 'clean-pill',
      useThemeCard: false,
      layout: 'inline',
      fitContent: true,
      bgEnabled: true,
      bgColor: '#090b10',
      bgOpacity: 52,
      glassBlur: true,
      borderEnabled: false,
      borderRadius: 24,
      paddingY: 5,
      paddingX: 12,
      fontFamily: 'jakarta',
      fontSize: 14,
      fontWeight: 600,
      textColor: '#ffffff',
      textShadow: 'soft',
      usernameColorMode: 'random',
      showAvatar: false,
      showBadge: true,
      eventStyleMode: 'minimal',
      showFollowShareInChat: true,
      showJoinInChat: false,
      itemGap: 6,
      maxMessages: 10,
      fadeOutSec: 25
    }
  }
];

function hexToRgba(hex, opacityPct) {
  const clean = String(hex || '#0b0e16').replace('#', '');
  const full =
    clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16) || 0;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const alpha = Math.max(0, Math.min(1, (Number(opacityPct) ?? 55) / 100));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getConsistentUserColor(name) {
  const str = String(name || 'User');
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return STREAM_USER_COLORS[Math.abs(hash) % STREAM_USER_COLORS.length];
}

export function getFontFamilyCss(fontKey) {
  switch (fontKey) {
    case 'inter':
      return "'Inter', system-ui, -apple-system, sans-serif";
    case 'montserrat':
      return "'Montserrat', system-ui, sans-serif";
    case 'mono':
      return "'JetBrains Mono', monospace";
    case 'arcade':
      return "'Press Start 2P', monospace";
    case 'jakarta':
    default:
      return "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
  }
}

export function getTextShadowCss(shadowMode) {
  switch (shadowMode) {
    case 'none':
      return 'none';
    case 'soft':
      return '0 1px 3px rgba(0, 0, 0, 0.88)';
    case 'strong':
      return '0 2px 6px rgba(0, 0, 0, 0.98), 0 0 12px rgba(0, 0, 0, 0.88)';
    case 'outline':
    default:
      return '-1.4px -1.4px 0 #000, 1.4px -1.4px 0 #000, -1.4px 1.4px 0 #000, 1.4px 1.4px 0 #000, 0 2px 5px rgba(0, 0, 0, 0.95)';
  }
}

const PREVIEW_STREAM_MESSAGES = [
  { user: 'Budi_Santoso', plat: 'TK', platColor: '#00f2fe', text: 'Wih akhirnya chat overlay polos ala stream besar! Bersih banget 🔥', type: 'chat' },
  { user: 'Clarissa_22', plat: 'YT', platColor: '#ff4d6d', text: 'Tulisannya tetap kebaca jelas walaupun background game terang benderang!', type: 'chat' },
  { user: 'KevinTwitchID', plat: 'TW', platColor: '#c084fc', text: 'GGWP bang clutch tadi ngeri banget aim-nya 🎯', type: 'chat' },
  { user: 'Sultan_Nusantara', plat: 'SAWERIA', platColor: '#fbbf24', text: 'Donasi Rp 50.000 — Semangat terus live sampai pagi!', type: 'gift', amount: 'Rp 50.000' },
  { user: 'Rian_Gamer', plat: 'TK', platColor: '#00f2fe', text: 'Gas mabar lagi habis match ini bang!', type: 'chat' },
  { user: 'NadiaPutri', plat: 'YT', platColor: '#ff4d6d', text: 'Salam dari Bandung, lancar terus streamingnya 🙌', type: 'chat' }
];

/**
 * Panel Kiri: Tab Preset Cepat (Polos + Berwarna) & Tab Full Customizer Detail
 */
export function ChatCustomizerSidebarControls({
  classicThemes,
  modalTheme,
  setModalTheme,
  chatCustom,
  setChatCustom,
  onTriggerPreview
}) {
  const [subTab, setSubTab] = useState('presets');

  const updateField = (patch) => {
    setChatCustom((prev) => ({
      ...DEFAULT_CHAT_CUSTOM,
      ...prev,
      enabled: true,
      ...patch
    }));
  };

  const handleSelectCleanPreset = (presetItem) => {
    setModalTheme(presetItem.id);
    setChatCustom((prev) => ({
      ...presetItem.config,
      fadeOutSec: prev?.fadeOutSec !== undefined ? prev.fadeOutSec : presetItem.config.fadeOutSec,
      platforms: prev?.platforms || presetItem.config.platforms,
      enabled: true
    }));
    onTriggerPreview();
  };

  const handleSelectClassicTheme = (themeId) => {
    setModalTheme(themeId);
    setChatCustom((prev) => ({
      ...DEFAULT_CHAT_CUSTOM,
      ...prev,
      enabled: false,
      preset: themeId,
      useThemeCard: true,
      layout: 'stacked',
      bgEnabled: true,
      showAvatar: true,
      showBadge: true,
      eventStyleMode: 'colorful',
      textShadow: 'none'
    }));
    onTriggerPreview();
  };

  const currentFadeSec = chatCustom?.fadeOutSec !== undefined ? Number(chatCustom.fadeOutSec) : 15;
  const isAutoFadeOn = currentFadeSec > 0;

  const updateFadeSec = (secVal) => {
    const cleanSec = Math.max(0, Math.min(180, Number(secVal) || 0));
    setChatCustom((prev) => ({
      ...DEFAULT_CHAT_CUSTOM,
      ...prev,
      // Pertahankan mode enabled saat ini agar Tema Kartu Klasik tetap pakai kartu klasik sembari menghilang otomatis!
      enabled: Boolean(prev?.enabled),
      fadeOutSec: cleanSec
    }));
    onTriggerPreview();
  };

  return (
    <div className="space-y-3.5">
      {/* KONTROL UTAMA: CHAT MENGHILANG OTOMATIS SETELAH BEBERAPA DETIK (Selalu Tampil di Preset maupun Full Custom!) */}
      <div className="p-3 rounded-2xl bg-gradient-to-br from-[#131826] to-cyan-950/25 border border-cyan-500/35 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-cyan-300">
            <Clock className="w-3.5 h-3.5" />
            <span>Chat Menghilang Otomatis</span>
          </div>
          <button
            type="button"
            onClick={() => updateFadeSec(isAutoFadeOn ? 0 : 15)}
            className={`px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold border transition cursor-pointer ${
              isAutoFadeOn
                ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            {isAutoFadeOn ? `ON • ${currentFadeSec} Detik` : '♾️ Permanen (Tetap)'}
          </button>
        </div>

        <div className="grid grid-cols-6 gap-1">
          {[5, 10, 15, 20, 30, 0].map((sec) => {
            const active = currentFadeSec === sec;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => updateFadeSec(sec)}
                className={`py-1 rounded-lg text-[10px] font-bold border transition cursor-pointer ${
                  active
                    ? 'bg-cyan-500/25 border-cyan-400 text-white shadow'
                    : 'bg-[#0B0D14] border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {sec === 0 ? 'Tetap' : `${sec}s`}
              </button>
            );
          })}
        </div>

        {isAutoFadeOn && (
          <div className="flex items-center gap-2 pt-0.5">
            <input
              type="range"
              min="3"
              max="90"
              step="1"
              value={Math.min(90, Math.max(3, currentFadeSec))}
              onChange={(e) => updateFadeSec(Number(e.target.value))}
              className="flex-1 accent-cyan-400 cursor-pointer"
            />
            <div className="flex items-center gap-1 shrink-0">
              <input
                type="number"
                min="2"
                max="180"
                value={currentFadeSec}
                onChange={(e) => updateFadeSec(Math.max(2, Number(e.target.value) || 10))}
                className="w-12 bg-[#0B0D14] border border-slate-700 rounded-lg px-1.5 py-0.5 text-center text-[11px] font-mono text-white"
              />
              <span className="text-[10px] text-slate-400">dtk</span>
            </div>
          </div>
        )}
      </div>

      {/* Sub-Tab Switcher */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#090B10] border border-slate-800">
        <button
          type="button"
          onClick={() => setSubTab('presets')}
          className={`py-2 px-2.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
            subTab === 'presets'
              ? 'bg-indigo-600 text-white shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Preset Gaya</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setSubTab('custom');
            if (!chatCustom?.enabled) {
              setChatCustom((prev) => ({
                ...DEFAULT_CHAT_CUSTOM,
                ...prev,
                enabled: true
              }));
            }
          }}
          className={`py-2 px-2.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
            subTab === 'custom'
              ? 'bg-emerald-600 text-white shadow'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Full Customizer</span>
        </button>
      </div>

      {subTab === 'presets' ? (
        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {/* Kategori 1: Polos / Clean Stream Besar */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 flex items-center justify-between">
              <span>⭐ Gaya Polos (Ala Stream Besar)</span>
              <span className="text-[9px] text-slate-400 font-normal">Bisa diedit di Full Custom</span>
            </div>
            {CHAT_STYLE_PRESETS.map((p) => {
              const isSelected = modalTheme === p.id && chatCustom?.enabled;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectCleanPreset(p)}
                  className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-950/45 border-emerald-500 shadow-[0_0_18px_rgba(16,185,129,0.2)]'
                      : 'bg-[#141824] border-slate-800/90 hover:border-slate-700'
                  }`}
                >
                  <div className="pr-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-white">{p.name}</span>
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {p.badge}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">{p.subtitle}</div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                      isSelected ? 'border-emerald-400 bg-emerald-500 text-white' : 'border-slate-700'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Kategori 2: Tema Kartu Berwarna */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              🎨 Gaya Kartu &amp; Efek Berwarna
            </div>
            {classicThemes.map((theme) => {
              const isSelected = modalTheme === theme.id && !chatCustom?.enabled;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => handleSelectClassicTheme(theme.id)}
                  className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-950/50 border-indigo-500 shadow-[0_0_18px_rgba(99,102,241,0.18)]'
                      : 'bg-[#141824] border-slate-800/90 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{theme.name}</span>
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                        {theme.badge}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{theme.subtitle}</div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                      isSelected ? 'border-indigo-400 bg-indigo-500 text-white' : 'border-slate-700'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Filter Cepat Event di Layar OBS (Di OBS Dock & Studio Tetap Muncul!) */}
          <div className="p-3 rounded-xl bg-[#131724] border border-slate-800 space-y-1.5">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">
              Filter Layar Live OBS (Di Dock Tetap Muncul)
            </div>
            <label className="flex items-center justify-between text-[11px] text-slate-300 cursor-pointer">
              <span>Tampilkan &quot;Joined / Mampir&quot; di Layar OBS</span>
              <input
                type="checkbox"
                checked={Boolean(chatCustom?.showJoinInChat)}
                onChange={(e) =>
                  setChatCustom((prev) => ({
                    ...DEFAULT_CHAT_CUSTOM,
                    ...prev,
                    showJoinInChat: e.target.checked
                  }))
                }
                className="accent-emerald-500"
              />
            </label>
            <p className="text-[10px] text-slate-500 leading-snug">
              Saat <strong>tidak dicentang (default)</strong>, notif orang masuk (<em>joined</em>) hanya muncul di <strong>OBS Dock &amp; Studio</strong> tanpa mengotori layar game penonton.
            </p>
          </div>
        </div>
      ) : (
        /* TAB 2: FULL GRANULAR CHAT CUSTOMIZER */
        <div className="space-y-4 max-h-80 overflow-y-auto pr-1.5 text-xs">
          {/* 1. Layout & Perataan */}
          <div className="p-3 rounded-xl bg-[#131724] border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                <LayoutTemplate className="w-3.5 h-3.5" />
                1. Tata Letak Baris
              </span>
              <button
                type="button"
                onClick={() => handleSelectCleanPreset(CHAT_STYLE_PRESETS[0])}
                title="Reset ke Polos Stream Besar"
                className="text-[10px] text-slate-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset Polos
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => updateField({ layout: 'inline', useThemeCard: false })}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                  chatCustom.layout === 'inline'
                    ? 'bg-indigo-600/30 border-indigo-400 text-white'
                    : 'bg-[#0B0D14] border-slate-800 text-slate-400'
                }`}
              >
                Sejajar (Nama: Pesan)
              </button>
              <button
                type="button"
                onClick={() => updateField({ layout: 'stacked' })}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                  chatCustom.layout === 'stacked'
                    ? 'bg-indigo-600/30 border-indigo-400 text-white'
                    : 'bg-[#0B0D14] border-slate-800 text-slate-400'
                }`}
              >
                Bertumpuk (2 Baris)
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Perataan</label>
                <select
                  value={chatCustom.align || 'left'}
                  onChange={(e) => updateField({ align: e.target.value })}
                  className="w-full bg-[#0B0D14] border border-slate-800 rounded-lg px-2 py-1.5 text-[11px] text-white"
                >
                  <option value="left">Rata Kiri</option>
                  <option value="right">Rata Kanan</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Lebar Baris</label>
                <select
                  value={chatCustom.fitContent ? 'fit' : 'full'}
                  onChange={(e) => updateField({ fitContent: e.target.value === 'fit' })}
                  className="w-full bg-[#0B0D14] border border-slate-800 rounded-lg px-2 py-1.5 text-[11px] text-white"
                >
                  <option value="fit">Pas Teks (Fit)</option>
                  <option value="full">Lebar Penuh</option>
                </select>
              </div>
            </div>
          </div>

          {/* 2. Kotak Latar (Background) & Border */}
          <div className="p-3 rounded-xl bg-[#131724] border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5" />
                2. Kotak Latar &amp; Border
              </span>
              <button
                type="button"
                onClick={() => updateField({ bgEnabled: !chatCustom.bgEnabled, useThemeCard: false })}
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold border cursor-pointer ${
                  chatCustom.bgEnabled
                    ? 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200'
                    : 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                }`}
              >
                {chatCustom.bgEnabled ? 'Kotak: ON' : 'Polos Transparan (0%)'}
              </button>
            </div>

            {chatCustom.bgEnabled && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={chatCustom.bgColor || '#0b0e16'}
                    onChange={(e) => updateField({ bgColor: e.target.value, useThemeCard: false })}
                    className="w-8 h-7 rounded bg-transparent border border-slate-700 cursor-pointer"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>Opasitas Kotak</span>
                      <span className="font-mono text-white">{chatCustom.bgOpacity ?? 55}%</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="100"
                      step="5"
                      value={chatCustom.bgOpacity ?? 55}
                      onChange={(e) => updateField({ bgOpacity: Number(e.target.value), useThemeCard: false })}
                      className="w-full accent-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>Sudut Bulat</span>
                      <span className="font-mono text-white">{chatCustom.borderRadius ?? 12}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="30"
                      value={chatCustom.borderRadius ?? 12}
                      onChange={(e) => updateField({ borderRadius: Number(e.target.value), useThemeCard: false })}
                      className="w-full accent-indigo-500"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-[11px] text-slate-300 pt-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(chatCustom.glassBlur)}
                      onChange={(e) => updateField({ glassBlur: e.target.checked, useThemeCard: false })}
                      className="accent-indigo-500"
                    />
                    <span>Glass Blur</span>
                  </label>
                </div>
              </div>
            )}

            <div className="pt-1 border-t border-slate-800/80 flex items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(chatCustom.borderEnabled)}
                  onChange={(e) => updateField({ borderEnabled: e.target.checked, useThemeCard: false })}
                  className="accent-indigo-500"
                />
                <span>Garis Tepi (Border)</span>
              </label>
              {chatCustom.borderEnabled && (
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={chatCustom.borderColor || '#ffffff'}
                    onChange={(e) => updateField({ borderColor: e.target.value, useThemeCard: false })}
                    className="w-6 h-6 rounded bg-transparent border border-slate-700 cursor-pointer"
                  />
                  <input
                    type="number"
                    min="1"
                    max="4"
                    value={chatCustom.borderWidth || 1}
                    onChange={(e) => updateField({ borderWidth: Number(e.target.value) || 1, useThemeCard: false })}
                    className="w-11 bg-[#0B0D14] border border-slate-800 rounded px-1.5 py-0.5 text-[11px] text-white font-mono"
                  />
                  <span className="text-[10px] text-slate-400">px</span>
                </div>
              )}
            </div>
          </div>

          {/* 3. Tipografi, Warna & Garis Tepi Huruf Anti-Silau */}
          <div className="p-3 rounded-xl bg-[#131724] border border-slate-800 space-y-2.5">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5" />
              3. Font, Warna &amp; Outline Anti-Silau
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Jenis Font</label>
                <select
                  value={chatCustom.fontFamily || 'inter'}
                  onChange={(e) => updateField({ fontFamily: e.target.value })}
                  className="w-full bg-[#0B0D14] border border-slate-800 rounded-lg px-2 py-1.5 text-[11px] text-white"
                >
                  <option value="inter">Inter (Stream Besar)</option>
                  <option value="jakarta">Plus Jakarta Sans</option>
                  <option value="montserrat">Montserrat Bold</option>
                  <option value="mono">JetBrains Mono</option>
                  <option value="arcade">Retro Pixel 8-Bit</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Ketebalan</label>
                <select
                  value={chatCustom.fontWeight || 700}
                  onChange={(e) => updateField({ fontWeight: Number(e.target.value) })}
                  className="w-full bg-[#0B0D14] border border-slate-800 rounded-lg px-2 py-1.5 text-[11px] text-white"
                >
                  <option value={500}>Medium (500)</option>
                  <option value={600}>Semi-Bold (600)</option>
                  <option value={700}>Bold (700)</option>
                  <option value={800}>Extra-Bold (800)</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                <span>Ukuran Huruf Chat</span>
                <span className="font-mono font-bold text-cyan-300">{chatCustom.fontSize || 15}px</span>
              </div>
              <input
                type="range"
                min="12"
                max="26"
                value={chatCustom.fontSize || 15}
                onChange={(e) => updateField({ fontSize: Number(e.target.value) })}
                className="w-full accent-cyan-500"
              />
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 mb-1">
                Outline / Bayangan Teks (Agar Terbaca di Game Terang)
              </label>
              <select
                value={chatCustom.textShadow || 'outline'}
                onChange={(e) => updateField({ textShadow: e.target.value })}
                className="w-full bg-[#0B0D14] border border-slate-800 rounded-lg px-2 py-1.5 text-[11px] text-white"
              >
                <option value="outline">⭐ Garis Tepi Hitam Tegas (Pro Streamer)</option>
                <option value="strong">Bayangan Gelap Tebal</option>
                <option value="soft">Drop Shadow Halus</option>
                <option value="none">Tanpa Bayangan (Polos Murni)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Warna Nama User</label>
                <select
                  value={chatCustom.usernameColorMode || 'random'}
                  onChange={(e) => updateField({ usernameColorMode: e.target.value })}
                  className="w-full bg-[#0B0D14] border border-slate-800 rounded-lg px-2 py-1.5 text-[11px] text-white"
                >
                  <option value="random">Unik per User (Twitch)</option>
                  <option value="custom">1 Warna Polos</option>
                  <option value="platform">Warna Platform</option>
                </select>
              </div>
              <div className="flex items-end gap-2">
                {chatCustom.usernameColorMode === 'custom' && (
                  <div className="flex-1">
                    <label className="block text-[10px] text-slate-400 mb-1">Pilih Warna Nama</label>
                    <input
                      type="color"
                      value={chatCustom.usernameColor || '#ffffff'}
                      onChange={(e) => updateField({ usernameColor: e.target.value })}
                      className="w-full h-7 rounded bg-transparent border border-slate-700 cursor-pointer"
                    />
                  </div>
                )}
                <div className="flex-1">
                  <label className="block text-[10px] text-slate-400 mb-1">Warna Pesan</label>
                  <input
                    type="color"
                    value={chatCustom.textColor || '#ffffff'}
                    onChange={(e) => updateField({ textColor: e.target.value })}
                    className="w-full h-7 rounded bg-transparent border border-slate-700 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4. Elemen, Gaya Event & Filter Chat */}
          <div className="p-3 rounded-xl bg-[#131724] border border-slate-800 space-y-2">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              4. Elemen, Warna Event &amp; Filter
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 mb-1">Tampilan Gift / Share / Follow di Chat</label>
              <select
                value={chatCustom.eventStyleMode || 'minimal'}
                onChange={(e) => updateField({ eventStyleMode: e.target.value })}
                className="w-full bg-[#0B0D14] border border-slate-800 rounded-lg px-2 py-1.5 text-[11px] text-white"
              >
                <option value="minimal">Ikut Polos / Teks Saja (Tanpa Kotak Warna)</option>
                <option value="colorful">Kartu Spesial Berwarna (Emas / Hijau / Ungu)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px] text-slate-300">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(chatCustom.showAvatar)}
                  onChange={(e) => updateField({ showAvatar: e.target.checked })}
                  className="accent-indigo-500"
                />
                <span>Foto Avatar</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(chatCustom.showBadge)}
                  onChange={(e) => updateField({ showBadge: e.target.checked })}
                  className="accent-indigo-500"
                />
                <span>Badge TT/YT/TW</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={chatCustom.showGiftsInChat !== false}
                  onChange={(e) => updateField({ showGiftsInChat: e.target.checked })}
                  className="accent-indigo-500"
                />
                <span>Info Gift/Donasi</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(chatCustom.showFollowShareInChat)}
                  onChange={(e) => updateField({ showFollowShareInChat: e.target.checked })}
                  className="accent-indigo-500"
                />
                <span>Follow &amp; Share</span>
              </label>
              <label className="flex items-center gap-1.5 col-span-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(chatCustom.showJoinInChat)}
                  onChange={(e) => updateField({ showJoinInChat: e.target.checked })}
                  className="accent-indigo-500"
                />
                <span>Tampilkan Orang Join/Mampir di Chat</span>
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80">
              <div>
                <label className="block text-[9px] text-slate-400">Jarak (px)</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={chatCustom.itemGap ?? 5}
                  onChange={(e) => updateField({ itemGap: Number(e.target.value) || 4 })}
                  className="w-full bg-[#0B0D14] border border-slate-800 rounded px-2 py-1 text-[11px] font-mono text-white"
                />
              </div>
              <div>
                <label className="block text-[9px] text-slate-400">Maks Baris</label>
                <input
                  type="number"
                  min="3"
                  max="25"
                  value={chatCustom.maxMessages ?? 12}
                  onChange={(e) => updateField({ maxMessages: Number(e.target.value) || 10 })}
                  className="w-full bg-[#0B0D14] border border-slate-800 rounded px-2 py-1 text-[11px] font-mono text-white"
                />
              </div>
              <div title="Isi 0 agar chat tidak hilang otomatis sampai terdorong pesan baru">
                <label className="block text-[9px] text-slate-400">Hilang (0=Tetap)</label>
                <input
                  type="number"
                  min="0"
                  max="120"
                  value={chatCustom.fadeOutSec ?? 0}
                  onChange={(e) => updateField({ fadeOutSec: Math.max(0, Number(e.target.value) || 0) })}
                  className="w-full bg-[#0B0D14] border border-slate-800 rounded px-2 py-1 text-[11px] font-mono text-white"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Panel Kanan: Live Preview Real-Time untuk Mode Polos / Custom Chat
 */
export function ChatCustomLiveStage({ chatCustom, scale, animClass, previewStep, previewTriggerKey, platforms }) {
  const cfg = { ...DEFAULT_CHAT_CUSTOM, ...(chatCustom || {}) };
  const fontCss = getFontFamilyCss(cfg.fontFamily);
  const shadowCss = getTextShadowCss(cfg.textShadow);
  const bgCss = cfg.bgEnabled ? hexToRgba(cfg.bgColor || '#0b0e16', cfg.bgOpacity ?? 55) : 'transparent';
  const borderCss = cfg.borderEnabled
    ? `${Math.max(1, Number(cfg.borderWidth) || 1)}px solid ${hexToRgba(cfg.borderColor || '#ffffff', cfg.borderOpacity ?? 25)}`
    : 'none';

  const platAllowed = (platBadge) => {
    if (!platforms) return true;
    if (platBadge === 'TK') return platforms.tiktok !== false;
    if (platBadge === 'YT') return platforms.youtube !== false;
    if (platBadge === 'TW') return platforms.twitch !== false;
    return true;
  };

  const poolFiltered = PREVIEW_STREAM_MESSAGES.filter((m) => platAllowed(m.plat));
  const activePool = poolFiltered.length > 0 ? poolFiltered : PREVIEW_STREAM_MESSAGES.slice(0, 1);

  // Ambil 4 baris berputar dari pool supaya terlihat hidup seperti stream sungguhan
  const visibleRows = [];
  for (let i = 0; i < Math.min(4, activePool.length); i++) {
    const item = activePool[(previewStep + i) % activePool.length];
    if (item.type === 'gift' && cfg.showGiftsInChat === false) continue;
    visibleRows.push(item);
  }

  return (
    <div
      style={{
        transform: `scale(${scale / 100})`,
        fontFamily: fontCss,
        gap: `${cfg.itemGap ?? 5}px`,
        alignItems: cfg.align === 'right' ? 'flex-end' : 'flex-start',
        textAlign: cfg.align === 'right' ? 'right' : 'left'
      }}
      className="max-w-md w-full px-4 flex flex-col"
    >
      {visibleRows.map((row, idx) => {
        const isNewest = idx === visibleRows.length - 1;
        const isGiftRow = row.type === 'gift';
        const isColorfulGift = isGiftRow && cfg.eventStyleMode === 'colorful';

        let nameColor = cfg.usernameColor || '#ffffff';
        if (cfg.usernameColorMode === 'random') {
          nameColor = getConsistentUserColor(row.user);
        } else if (cfg.usernameColorMode === 'platform') {
          nameColor = row.platColor;
        }

        const itemBoxStyle = isColorfulGift
          ? {
              background: 'linear-gradient(135deg, rgba(58,36,6,0.96), rgba(28,16,6,0.97))',
              border: '2px solid #fbbf24',
              borderRadius: '14px',
              padding: '10px 14px',
              width: cfg.fitContent ? 'fit-content' : '100%'
            }
          : {
              background: bgCss,
              border: borderCss,
              borderRadius: `${cfg.borderRadius ?? 10}px`,
              padding:
                cfg.bgEnabled || cfg.borderEnabled
                  ? `${cfg.paddingY ?? 5}px ${cfg.paddingX ?? 10}px`
                  : '1px 2px',
              backdropFilter: cfg.bgEnabled && cfg.glassBlur ? 'blur(14px)' : 'none',
              width: cfg.fitContent ? 'fit-content' : '100%',
              maxWidth: '100%'
            };

        return (
          <div
            key={isNewest ? `newest-${previewTriggerKey}` : `row-${idx}-${row.user}`}
            style={itemBoxStyle}
            className={`${isNewest ? animClass : ''} transition-all`}
          >
            {cfg.layout === 'inline' && !isColorfulGift ? (
              <div className="flex items-center gap-1.5" style={{ lineHeight: 1.4 }}>
                {cfg.showAvatar && (
                  <span className="w-5 h-5 rounded-full bg-slate-800 text-[10px] font-bold text-white inline-flex items-center justify-center shrink-0 border border-white/25">
                    {row.user.charAt(0)}
                  </span>
                )}
                <div className="inline break-words">
                  {cfg.showBadge && (
                    <span
                      style={{ color: row.platColor }}
                      className="inline-block align-middle mr-1.5 px-1.5 py-0.2 rounded bg-black/55 text-[9px] font-extrabold uppercase border border-white/15"
                    >
                      {row.plat}
                    </span>
                  )}
                  <span
                    style={{
                      color: nameColor,
                      fontSize: `${cfg.fontSize || 15}px`,
                      textShadow: shadowCss
                    }}
                    className="font-extrabold mr-1.5"
                  >
                    {row.user}
                    {cfg.showColon !== false ? ':' : ''}
                  </span>
                  <span
                    style={{
                      color: isGiftRow ? '#fde047' : cfg.textColor || '#ffffff',
                      fontSize: `${cfg.fontSize || 15}px`,
                      fontWeight: cfg.fontWeight || 700,
                      textShadow: shadowCss
                    }}
                  >
                    {isGiftRow ? `💰 ${row.text}` : row.text}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2.5">
                {cfg.showAvatar && (
                  <span className="w-7 h-7 rounded-full bg-slate-800 text-xs font-bold text-white inline-flex items-center justify-center shrink-0 border border-white/25 mt-0.5">
                    {row.user.charAt(0)}
                  </span>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    {cfg.showBadge && (
                      <span
                        style={{ color: row.platColor }}
                        className="px-1.5 py-0.2 rounded bg-black/50 text-[9px] font-extrabold uppercase"
                      >
                        {row.plat}
                      </span>
                    )}
                    <span
                      style={{
                        color: nameColor,
                        fontSize: `${Math.max(11, (cfg.fontSize || 15) - 1)}px`,
                        textShadow: shadowCss
                      }}
                      className="font-extrabold"
                    >
                      {row.user}
                    </span>
                    {isColorfulGift && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-400 text-black text-[9px] font-black">
                        {row.amount}
                      </span>
                    )}
                  </div>
                  <div
                    style={{
                      color: cfg.textColor || '#ffffff',
                      fontSize: `${cfg.fontSize || 15}px`,
                      fontWeight: cfg.fontWeight || 700,
                      textShadow: shadowCss
                    }}
                    className="mt-0.5 break-words leading-snug"
                  >
                    {row.text}
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
