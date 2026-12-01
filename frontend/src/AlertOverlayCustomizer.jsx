import React, { useState } from 'react';
import {
  Sparkles,
  Sliders,
  Check,
  RotateCcw,
  Palette,
  Eye,
  LayoutTemplate,
  Type,
  Film
} from 'lucide-react';

export const DEFAULT_GIFT_ALERT_CUSTOM = {
  enabled: false,
  preset: 'clean-text',
  layout: 'inline',
  showMedia: false,
  showIcon: true,
  showHeaderTag: false,
  showMessage: true,
  bgEnabled: false,
  bgColor: '#0c101a',
  bgOpacity: 65,
  glassBlur: true,
  borderEnabled: false,
  borderColor: '#fbbf24',
  borderOpacity: 40,
  borderWidth: 1,
  borderRadius: 18,
  glowEnabled: false,
  fontFamily: 'inter',
  nameSize: 17,
  detailSize: 14,
  fontWeight: 800,
  textShadow: 'outline',
  nameColor: '#fde047',
  accentColor: '#fbbf24',
  textColor: '#ffffff',
  durationSec: 5
};

export const DEFAULT_FOLLOW_ALERT_CUSTOM = {
  enabled: false,
  preset: 'clean-text',
  layout: 'inline',
  showMedia: false,
  showIcon: true,
  showHeaderTag: false,
  showMessage: true,
  showStamp: false,
  bgEnabled: false,
  bgColor: '#0c101a',
  bgOpacity: 60,
  glassBlur: true,
  borderEnabled: false,
  borderColor: '#38bdf8',
  borderOpacity: 35,
  borderWidth: 1,
  borderRadius: 999,
  glowEnabled: false,
  fontFamily: 'inter',
  nameSize: 16,
  detailSize: 13,
  fontWeight: 800,
  textShadow: 'outline',
  nameColor: '#38bdf8',
  accentColor: '#38bdf8',
  textColor: '#ffffff',
  durationSec: 4.5
};

export const CLEAN_GIFT_ALERT_PRESETS = [
  {
    id: 'clean-text',
    name: 'Polos Teks Transparan (Tanpa GIF)',
    badge: 'MINIMALIS',
    subtitle: '0% kotak latar & tanpa GIF — teks bersih + Outline Hitam tajam anti-silau',
    config: {
      ...DEFAULT_GIFT_ALERT_CUSTOM,
      enabled: true,
      preset: 'clean-text',
      layout: 'inline',
      showMedia: false,
      showIcon: true,
      showHeaderTag: false,
      showMessage: true,
      bgEnabled: false,
      borderEnabled: false,
      glowEnabled: false,
      fontFamily: 'inter',
      nameSize: 18,
      detailSize: 15,
      fontWeight: 800,
      textShadow: 'outline',
      nameColor: '#fde047',
      accentColor: '#fbbf24',
      textColor: '#ffffff'
    }
  },
  {
    id: 'minimal-pill',
    name: 'Soft Pill Ringkas (1 Baris)',
    badge: 'CLEAN',
    subtitle: 'Kapsul tipis transparan 1 baris tanpa pita ramai, hemat ruang game',
    config: {
      ...DEFAULT_GIFT_ALERT_CUSTOM,
      enabled: true,
      preset: 'minimal-pill',
      layout: 'inline',
      showMedia: false,
      showIcon: true,
      showHeaderTag: false,
      showMessage: true,
      bgEnabled: true,
      bgColor: '#090b12',
      bgOpacity: 58,
      glassBlur: true,
      borderEnabled: true,
      borderColor: '#fbbf24',
      borderOpacity: 35,
      borderWidth: 1,
      borderRadius: 999,
      glowEnabled: false,
      fontFamily: 'jakarta',
      nameSize: 15,
      detailSize: 13,
      fontWeight: 700,
      textShadow: 'soft',
      nameColor: '#fde047',
      accentColor: '#fbbf24',
      textColor: '#f8fafc'
    }
  },
  {
    id: 'clean-glass',
    name: 'Glass Card Elegan',
    badge: 'SOFT GLASS',
    subtitle: 'Kartu kaca tipis rapi 2 baris tanpa efek neon berlebihan (GIF opsional)',
    config: {
      ...DEFAULT_GIFT_ALERT_CUSTOM,
      enabled: true,
      preset: 'clean-glass',
      layout: 'horizontal',
      showMedia: true,
      showIcon: true,
      showHeaderTag: true,
      showMessage: true,
      bgEnabled: true,
      bgColor: '#0e1320',
      bgOpacity: 72,
      glassBlur: true,
      borderEnabled: true,
      borderColor: '#ffffff',
      borderOpacity: 20,
      borderWidth: 1,
      borderRadius: 18,
      glowEnabled: false,
      fontFamily: 'jakarta',
      nameSize: 16,
      detailSize: 13,
      fontWeight: 700,
      textShadow: 'soft',
      nameColor: '#ffffff',
      accentColor: '#fcd34d',
      textColor: '#e2e8f0'
    }
  }
];

export const CLEAN_FOLLOW_ALERT_PRESETS = [
  {
    id: 'clean-text',
    name: 'Polos Teks Transparan (Tanpa GIF)',
    badge: 'MINIMALIS',
    subtitle: '0% kotak latar & tanpa GIF — hanya teks nama follower + Outline Hitam',
    config: {
      ...DEFAULT_FOLLOW_ALERT_CUSTOM,
      enabled: true,
      preset: 'clean-text',
      layout: 'inline',
      showMedia: false,
      showIcon: false,
      showHeaderTag: false,
      showMessage: true,
      showStamp: false,
      bgEnabled: false,
      borderEnabled: false,
      glowEnabled: false,
      fontFamily: 'inter',
      nameSize: 17,
      detailSize: 14,
      fontWeight: 800,
      textShadow: 'outline',
      nameColor: '#38bdf8',
      accentColor: '#38bdf8',
      textColor: '#ffffff'
    }
  },
  {
    id: 'minimal-pill',
    name: 'Soft Pill Minimalis',
    badge: 'CLEAN',
    subtitle: 'Kapsul gelap tipis mengikuti panjang nama tanpa stempel ramai',
    config: {
      ...DEFAULT_FOLLOW_ALERT_CUSTOM,
      enabled: true,
      preset: 'minimal-pill',
      layout: 'inline',
      showMedia: false,
      showIcon: true,
      showHeaderTag: false,
      showMessage: true,
      showStamp: false,
      bgEnabled: true,
      bgColor: '#090b12',
      bgOpacity: 55,
      glassBlur: true,
      borderEnabled: true,
      borderColor: '#38bdf8',
      borderOpacity: 30,
      borderWidth: 1,
      borderRadius: 999,
      glowEnabled: false,
      fontFamily: 'jakarta',
      nameSize: 14,
      detailSize: 12,
      fontWeight: 700,
      textShadow: 'soft',
      nameColor: '#7dd3fc',
      accentColor: '#38bdf8',
      textColor: '#f1f5f9'
    }
  },
  {
    id: 'clean-glass',
    name: 'Glass Banner Bersih',
    badge: 'SOFT GLASS',
    subtitle: 'Banner kaca modern lembut tanpa garis miring/neon mencolok',
    config: {
      ...DEFAULT_FOLLOW_ALERT_CUSTOM,
      enabled: true,
      preset: 'clean-glass',
      layout: 'horizontal',
      showMedia: true,
      showIcon: true,
      showHeaderTag: true,
      showMessage: true,
      showStamp: false,
      bgEnabled: true,
      bgColor: '#0e1320',
      bgOpacity: 70,
      glassBlur: true,
      borderEnabled: true,
      borderColor: '#ffffff',
      borderOpacity: 20,
      borderWidth: 1,
      borderRadius: 16,
      glowEnabled: false,
      fontFamily: 'jakarta',
      nameSize: 15,
      detailSize: 12,
      fontWeight: 700,
      textShadow: 'soft',
      nameColor: '#ffffff',
      accentColor: '#38bdf8',
      textColor: '#cbd5e1'
    }
  }
];

function hexToRgba(hex, opacityPct) {
  const clean = String(hex || '#0c101a').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16) || 0;
  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${Math.max(0, Math.min(1, (Number(opacityPct) ?? 60) / 100))})`;
}

function resolveFontFamily(key) {
  switch (key) {
    case 'inter': return "'Inter', system-ui, -apple-system, sans-serif";
    case 'montserrat': return "'Montserrat', system-ui, sans-serif";
    case 'mono': return "'JetBrains Mono', monospace";
    case 'arcade': return "'Press Start 2P', monospace";
    default: return "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
  }
}

function resolveTextShadow(mode) {
  switch (mode) {
    case 'none': return 'none';
    case 'soft': return '0 1px 4px rgba(0, 0, 0, 0.88)';
    case 'strong': return '0 2px 8px rgba(0, 0, 0, 0.98), 0 0 14px rgba(0, 0, 0, 0.9)';
    default: return '-1.5px -1.5px 0 #000, 1.5px -1.5px 0 #000, -1.5px 1.5px 0 #000, 1.5px 1.5px 0 #000, 0 2px 6px rgba(0, 0, 0, 0.95)';
  }
}

/**
 * Panel Kiri Split-Modal untuk Gift Alert & Follow/Subscribe Alert
 * Mendukung Preset Bersih Minimalis + Full Customizer + Matikan GIF (Hanya Teks)
 */
export function AlertCustomLeftPanel({
  widgetId,
  classicThemes,
  modalTheme,
  setModalTheme,
  alertCustom,
  setAlertCustom,
  onTriggerPreview
}) {
  const isFollow = widgetId === 'follow_alert';
  const defaultObj = isFollow ? DEFAULT_FOLLOW_ALERT_CUSTOM : DEFAULT_GIFT_ALERT_CUSTOM;
  const cleanPresets = isFollow ? CLEAN_FOLLOW_ALERT_PRESETS : CLEAN_GIFT_ALERT_PRESETS;
  const [subMode, setSubMode] = useState('presets');

  const cfg = { ...defaultObj, ...(alertCustom || {}) };

  const patchCustom = (patch) => {
    setAlertCustom((prev) => ({
      ...defaultObj,
      ...(prev || {}),
      enabled: true,
      preset: 'custom-alert',
      ...patch
    }));
    setModalTheme('custom-alert');
  };

  const selectCleanPreset = (presetItem) => {
    setModalTheme(presetItem.id);
    setAlertCustom({ ...presetItem.config, enabled: true });
    if (onTriggerPreview) onTriggerPreview();
  };

  const selectClassicTheme = (themeId) => {
    setModalTheme(themeId);
    setAlertCustom((prev) => ({
      ...defaultObj,
      ...(prev || {}),
      enabled: false,
      preset: themeId
    }));
    if (onTriggerPreview) onTriggerPreview();
  };

  const toggleMediaOnly = (wantMedia) => {
    setAlertCustom((prev) => ({
      ...defaultObj,
      ...(prev || {}),
      enabled: wantMedia ? Boolean(prev?.enabled) : true,
      showMedia: wantMedia
    }));
    if (onTriggerPreview) onTriggerPreview();
  };

  return (
    <div className="space-y-3.5">
      {/* Quick Toggle: Matikan GIF / Hanya Teks */}
      <div className="p-2.5 rounded-xl bg-[#131826] border border-cyan-500/35 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
            <Film className="w-3.5 h-3.5" />
            Mode Media GIF / Video
          </span>
          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${cfg.showMedia !== false ? 'bg-indigo-500/20 text-indigo-200' : 'bg-emerald-500/20 text-emerald-300'}`}>
            {cfg.showMedia !== false ? 'GIF Aktif' : 'Hanya Teks'}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => toggleMediaOnly(true)}
            className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition cursor-pointer ${
              cfg.showMedia !== false
                ? 'bg-indigo-600 text-white border-indigo-400 shadow'
                : 'bg-[#0B0D14] text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            🎬 Pakai GIF/Video
          </button>
          <button
            type="button"
            onClick={() => toggleMediaOnly(false)}
            className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border transition cursor-pointer ${
              cfg.showMedia === false
                ? 'bg-emerald-600 text-white border-emerald-400 shadow'
                : 'bg-[#0B0D14] text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            📝 Hanya Teks (Matikan GIF)
          </button>
        </div>
      </div>

      {/* Segmented Switcher */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#090B10] border border-slate-800">
        <button
          type="button"
          onClick={() => setSubMode('presets')}
          className={`py-2 px-2.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
            subMode === 'presets' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Preset Gaya</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setSubMode('custom');
            if (!cfg.enabled) {
              setAlertCustom((prev) => ({ ...defaultObj, ...(prev || {}), enabled: true, preset: 'custom-alert' }));
              setModalTheme('custom-alert');
            }
          }}
          className={`py-2 px-2.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
            subMode === 'custom' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Full Customizer</span>
        </button>
      </div>

      {subMode === 'presets' ? (
        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
          {/* 1. Gaya Bersih & Minimalis (Tidak Ramai) */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 flex items-center justify-between">
              <span>⭐ Gaya Bersih (Tidak Ramai)</span>
              <span className="text-[9px] text-slate-400 font-normal">Bisa diedit di Full Custom</span>
            </div>
            {cleanPresets.map((p) => {
              const selected = cfg.enabled && (modalTheme === p.id || cfg.preset === p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectCleanPreset(p)}
                  className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                    selected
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
                      selected ? 'border-emerald-400 bg-emerald-500 text-white' : 'border-slate-700'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 2. Gaya Showcase Klasik */}
          <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              🎨 Gaya Efek Showcase Klasik
            </div>
            {classicThemes.map((t) => {
              const selected = !cfg.enabled && modalTheme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectClassicTheme(t.id)}
                  className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                    selected
                      ? 'bg-indigo-950/50 border-indigo-500 shadow-[0_0_18px_rgba(99,102,241,0.18)]'
                      : 'bg-[#141824] border-slate-800/90 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{t.name}</span>
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                        {t.badge}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{t.subtitle}</div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 ${
                      selected ? 'border-indigo-400 bg-indigo-500 text-white' : 'border-slate-700'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3.5 max-h-72 overflow-y-auto pr-1.5 text-xs">
          {/* Card 1: Tata Letak & Durasi */}
          <div className="p-3 rounded-xl bg-[#131724] border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                <LayoutTemplate className="w-3.5 h-3.5" />
                1. Tata Letak & Durasi
              </span>
              <button
                type="button"
                onClick={() => selectCleanPreset(cleanPresets[0])}
                className="text-[10px] text-slate-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset Polos
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'inline', label: '1 Baris Ringkas' },
                { id: 'horizontal', label: 'Kiri - Kanan' },
                { id: 'stacked', label: 'Tengah Tumpuk' }
              ].map((lt) => (
                <button
                  key={lt.id}
                  type="button"
                  onClick={() => patchCustom({ layout: lt.id })}
                  className={`py-1.5 px-1.5 rounded-lg text-[10px] font-semibold border cursor-pointer ${
                    cfg.layout === lt.id
                      ? 'bg-indigo-600/30 border-indigo-400 text-white'
                      : 'bg-[#0B0D14] border-slate-800 text-slate-400'
                  }`}
                >
                  {lt.label}
                </button>
              ))}
            </div>
            <div>
              <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                <span>Durasi Tampil di Layar</span>
                <span className="font-mono font-bold text-indigo-300">{cfg.durationSec ?? 5} detik</span>
              </div>
              <input
                type="range"
                min="2"
                max="15"
                step="0.5"
                value={cfg.durationSec ?? 5}
                onChange={(e) => patchCustom({ durationSec: Number(e.target.value) })}
                className="w-full accent-indigo-500"
              />
            </div>
          </div>

          {/* Card 2: Kotak Latar & Border */}
          <div className="p-3 rounded-xl bg-[#131724] border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5" />
                2. Kotak Latar & Border
              </span>
              <button
                type="button"
                onClick={() => patchCustom({ bgEnabled: !cfg.bgEnabled })}
                className={`px-2 py-0.5 rounded-md text-[10px] font-bold border cursor-pointer ${
                  cfg.bgEnabled
                    ? 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200'
                    : 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                }`}
              >
                {cfg.bgEnabled ? 'Kotak: ON' : 'Polos Transparan (0%)'}
              </button>
            </div>

            {cfg.bgEnabled && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={cfg.bgColor || '#0c101a'}
                    onChange={(e) => patchCustom({ bgColor: e.target.value })}
                    className="w-8 h-7 rounded bg-transparent border border-slate-700 cursor-pointer"
                  />
                  <div className="flex-1">
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>Opasitas Latar</span>
                      <span className="font-mono text-white">{cfg.bgOpacity ?? 60}%</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="100"
                      step="5"
                      value={cfg.bgOpacity ?? 60}
                      onChange={(e) => patchCustom({ bgOpacity: Number(e.target.value) })}
                      className="w-full accent-indigo-500"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>Sudut Bulat</span>
                      <span className="font-mono text-white">{Math.min(40, cfg.borderRadius ?? 18)}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="40"
                      value={Math.min(40, cfg.borderRadius ?? 18)}
                      onChange={(e) => patchCustom({ borderRadius: Number(e.target.value) })}
                      className="w-full accent-indigo-500"
                    />
                  </div>
                  <div className="flex flex-col justify-center gap-1 pt-1">
                    <label className="flex items-center gap-1.5 text-[10px] text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!cfg.glassBlur}
                        onChange={(e) => patchCustom({ glassBlur: e.target.checked })}
                        className="accent-indigo-500"
                      />
                      <span>Glass Blur</span>
                    </label>
                    <label className="flex items-center gap-1.5 text-[10px] text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!cfg.glowEnabled}
                        onChange={(e) => patchCustom({ glowEnabled: e.target.checked })}
                        className="accent-indigo-500"
                      />
                      <span>Cahaya Glow</span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            <div className="pt-1 border-t border-slate-800/80 flex items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-[11px] text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!cfg.borderEnabled}
                  onChange={(e) => patchCustom({ borderEnabled: e.target.checked })}
                  className="accent-indigo-500"
                />
                <span>Garis Tepi (Border)</span>
              </label>
              {cfg.borderEnabled && (
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={cfg.borderColor || '#fbbf24'}
                    onChange={(e) => patchCustom({ borderColor: e.target.value })}
                    className="w-6 h-6 rounded bg-transparent border border-slate-700 cursor-pointer"
                  />
                  <input
                    type="number"
                    min="1"
                    max="4"
                    value={cfg.borderWidth || 1}
                    onChange={(e) => patchCustom({ borderWidth: Number(e.target.value) || 1 })}
                    className="w-11 bg-[#0B0D14] border border-slate-800 rounded px-1.5 py-0.5 text-[11px] text-white font-mono"
                  />
                  <span className="text-[10px] text-slate-400">px</span>
                </div>
              )}
            </div>
          </div>

          {/* Card 3: Font, Warna & Outline Teks */}
          <div className="p-3 rounded-xl bg-[#131724] border border-slate-800 space-y-2.5">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5" />
              3. Font, Ukuran & Warna Teks
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Jenis Font</label>
                <select
                  value={cfg.fontFamily || 'inter'}
                  onChange={(e) => patchCustom({ fontFamily: e.target.value })}
                  className="w-full bg-[#0B0D14] border border-slate-800 rounded-lg px-2 py-1.5 text-[11px] text-white"
                >
                  <option value="inter">Inter (Bersih)</option>
                  <option value="jakarta">Plus Jakarta Sans</option>
                  <option value="montserrat">Montserrat Bold</option>
                  <option value="mono">JetBrains Mono</option>
                  <option value="arcade">Retro Pixel 8-Bit</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Outline Anti-Silau</label>
                <select
                  value={cfg.textShadow || 'outline'}
                  onChange={(e) => patchCustom({ textShadow: e.target.value })}
                  className="w-full bg-[#0B0D14] border border-slate-800 rounded-lg px-2 py-1.5 text-[11px] text-white"
                >
                  <option value="outline">⭐ Outline Hitam Tegas</option>
                  <option value="strong">Bayangan Tebal</option>
                  <option value="soft">Drop Shadow Halus</option>
                  <option value="none">Tanpa Bayangan</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Ukuran Nama</span>
                  <span className="font-mono text-cyan-300">{cfg.nameSize || 16}px</span>
                </div>
                <input
                  type="range"
                  min="12"
                  max="28"
                  value={cfg.nameSize || 16}
                  onChange={(e) => patchCustom({ nameSize: Number(e.target.value) })}
                  className="w-full accent-cyan-500"
                />
              </div>
              <div>
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Ukuran Pesan</span>
                  <span className="font-mono text-cyan-300">{cfg.detailSize || 13}px</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="22"
                  value={cfg.detailSize || 13}
                  onChange={(e) => patchCustom({ detailSize: Number(e.target.value) })}
                  className="w-full accent-cyan-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <div>
                <label className="block text-[9px] text-slate-400 mb-1">Warna Nama</label>
                <input
                  type="color"
                  value={cfg.nameColor || '#ffffff'}
                  onChange={(e) => patchCustom({ nameColor: e.target.value })}
                  className="w-full h-7 rounded bg-transparent border border-slate-700 cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-[9px] text-slate-400 mb-1">Warna Pesan</label>
                <input
                  type="color"
                  value={cfg.textColor || '#ffffff'}
                  onChange={(e) => patchCustom({ textColor: e.target.value })}
                  className="w-full h-7 rounded bg-transparent border border-slate-700 cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-[9px] text-slate-400 mb-1">Warna Label</label>
                <input
                  type="color"
                  value={cfg.accentColor || '#fbbf24'}
                  onChange={(e) => patchCustom({ accentColor: e.target.value })}
                  className="w-full h-7 rounded bg-transparent border border-slate-700 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Card 4: Sembunyikan Elemen Ramai */}
          <div className="p-3 rounded-xl bg-[#131724] border border-slate-800 space-y-2">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              4. Pilih Elemen yang Ditampilkan
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-300">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.showMedia !== false}
                  onChange={(e) => patchCustom({ showMedia: e.target.checked })}
                  className="accent-indigo-500"
                />
                <span>Animasi GIF/Video</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.showIcon !== false}
                  onChange={(e) => patchCustom({ showIcon: e.target.checked })}
                  className="accent-indigo-500"
                />
                <span>Ikon / Emblem</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!cfg.showHeaderTag}
                  onChange={(e) => patchCustom({ showHeaderTag: e.target.checked })}
                  className="accent-indigo-500"
                />
                <span>Judul / Pita Atas</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.showMessage !== false}
                  onChange={(e) => patchCustom({ showMessage: e.target.checked })}
                  className="accent-indigo-500"
                />
                <span>Detail / Pesan</span>
              </label>
              {isFollow && (
                <label className="flex items-center gap-1.5 col-span-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!cfg.showStamp}
                    onChange={(e) => patchCustom({ showStamp: e.target.checked })}
                    className="accent-indigo-500"
                  />
                  <span>Stempel Kanan (+FOLLOW / ★ SUBSCRIBED)</span>
                </label>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Kanvas Pratinjau Kanan Split-Modal untuk Gift Alert & Follow Alert Customizer
 */
export function AlertCustomLiveStage({
  widgetId,
  alertCustom,
  scale,
  animClass,
  previewStep,
  previewTriggerKey
}) {
  const isFollow = widgetId === 'follow_alert';
  const defaultObj = isFollow ? DEFAULT_FOLLOW_ALERT_CUSTOM : DEFAULT_GIFT_ALERT_CUSTOM;
  const cfg = { ...defaultObj, ...(alertCustom || {}) };

  const fontCss = resolveFontFamily(cfg.fontFamily);
  const shadowCss = resolveTextShadow(cfg.textShadow);
  const bgCss = cfg.bgEnabled ? hexToRgba(cfg.bgColor || '#0c101a', cfg.bgOpacity ?? 60) : 'transparent';
  const borderCss = cfg.borderEnabled
    ? `${Math.max(1, Number(cfg.borderWidth) || 1)}px solid ${hexToRgba(cfg.borderColor || '#ffffff', cfg.borderOpacity ?? 35)}`
    : 'none';
  const boxShadowCss = !cfg.bgEnabled
    ? 'none'
    : cfg.glowEnabled
      ? `0 16px 40px rgba(0,0,0,0.65), 0 0 26px ${hexToRgba(cfg.borderColor || cfg.accentColor || '#fbbf24', 45)}`
      : '0 8px 24px rgba(0,0,0,0.4)';

  const giftSamples = [
    { user: 'Sultan_Reza', detail: 'mengirim 1x Paus Menyelam (+2.150 Coins)', tag: '👑 SULTAN GIFT', icon: '🎁' },
    { user: 'Clarissa_VIP', detail: 'Donasi Saweria Rp 100.000 — "Semangat terus bang!"', tag: '🪙 DONASI SAWERIA', icon: '🪙' },
    { user: 'Dimas_Trakteer', detail: '5x Cendol (Rp 25.000) — "Nih biar makin fokus!"', tag: '🍧 TRAKTEER', icon: '🍧' }
  ];

  const followSamples = [
    { plat: 'TT', user: 'Clarissa_22', detail: 'mulai mengikuti siaran Live!', tag: 'FOLLOWER BARU', stamp: '+FOLLOW', grad: 'from-cyan-400 to-rose-500' },
    { plat: 'YT', user: 'Nadia Putri YT', detail: 'baru saja Subscribe ke Channel!', tag: 'YOUTUBE SUBSCRIBER', stamp: '★ SUB', grad: 'from-red-600 to-orange-500' },
    { plat: 'TW', user: 'RezaPrimeTV', detail: 'baru saja Subscribe Tier 1 di Twitch!', tag: 'TWITCH SUBSCRIBER', stamp: '💜 SUB', grad: 'from-purple-600 to-pink-500' }
  ];

  const sample = isFollow
    ? followSamples[previewStep % followSamples.length]
    : giftSamples[previewStep % giftSamples.length];

  const isInline = cfg.layout === 'inline';
  const isStacked = cfg.layout === 'stacked';

  return (
    <div
      style={{ transform: `scale(${scale / 100})`, fontFamily: fontCss }}
      className="flex flex-col items-center gap-2.5 max-w-xl px-4"
    >
      {/* Indikator Media GIF bila diaktifkan */}
      {cfg.showMedia !== false && (
        <div
          key={`media-${previewTriggerKey}`}
          className="w-36 h-24 rounded-xl bg-black/55 border border-white/15 flex flex-col items-center justify-center text-center p-2 shadow-lg"
        >
          <span className="text-2xl">{isFollow ? '🎉' : '🎊'}</span>
          <span className="text-[9px] font-mono text-slate-300 mt-1">GIF / Video Aktif</span>
        </div>
      )}

      <div
        key={previewTriggerKey}
        className={animClass}
        style={{
          background: bgCss,
          border: borderCss,
          borderRadius: `${cfg.borderRadius ?? 18}px`,
          boxShadow: boxShadowCss,
          backdropFilter: cfg.bgEnabled && cfg.glassBlur ? 'blur(16px)' : 'none',
          padding: !cfg.bgEnabled && !cfg.borderEnabled
            ? '4px 8px'
            : isInline
              ? '8px 16px'
              : isStacked
                ? '16px 24px'
                : '12px 20px',
          display: 'flex',
          flexDirection: isStacked ? 'column' : 'row',
          alignItems: 'center',
          gap: isInline ? '10px' : '12px',
          textAlign: isStacked ? 'center' : 'left'
        }}
      >
        {cfg.showIcon !== false && (
          isFollow ? (
            <div className={`${isInline ? 'w-7 h-7 text-[10px]' : 'w-10 h-10 text-xs'} rounded-full bg-gradient-to-br ${sample.grad} flex items-center justify-center font-black text-white shrink-0 shadow`}>
              {sample.plat}
            </div>
          ) : (
            <div className={`${isInline ? 'text-lg' : 'w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-xl'} shrink-0`}>
              {sample.icon}
            </div>
          )
        )}

        <div
          style={{
            display: isInline ? 'flex' : 'block',
            flexWrap: 'wrap',
            alignItems: 'baseline',
            gap: isInline ? '6px' : undefined
          }}
        >
          {cfg.showHeaderTag && (
            <div
              style={{
                color: cfg.accentColor || '#fbbf24',
                textShadow: shadowCss,
                fontSize: '10px',
                fontWeight: 900,
                letterSpacing: '0.08em',
                textTransform: 'uppercase'
              }}
            >
              {sample.tag}
            </div>
          )}

          <span
            style={{
              fontSize: `${cfg.nameSize || 16}px`,
              fontWeight: cfg.fontWeight || 800,
              color: cfg.nameColor || '#ffffff',
              textShadow: shadowCss
            }}
          >
            {sample.user}
          </span>

          {cfg.showMessage !== false && (
            <span
              style={{
                display: isInline ? 'inline' : 'block',
                fontSize: `${cfg.detailSize || 13}px`,
                fontWeight: Math.max(500, (cfg.fontWeight || 700) - 100),
                color: cfg.textColor || '#ffffff',
                textShadow: shadowCss
              }}
            >
              {sample.detail}
            </span>
          )}
        </div>

        {isFollow && cfg.showStamp && (
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-[10px] font-black text-emerald-300 shrink-0">
            {sample.stamp}
          </span>
        )}
      </div>
    </div>
  );
}
