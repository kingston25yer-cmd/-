import React, { useState } from 'react';
import { Plus, RotateCcw, Sparkles, X } from 'lucide-react';
import { TasbihPreset, TasbihState, ZahraPhase } from '../../types';
import {
  DEFAULT_TASBIH_PRESETS,
  DEFAULT_ZAHRA_PHASES,
  reorderArray,
} from '../../lib/storage';
import { playPhaseCompleteChime, playTasbihTap, triggerHaptic } from '../../lib/sound';
import { CornerOrnaments } from '../SanctuaryFrame';
import { ItemManageActions, ManageBar } from '../ManageBar';

interface TasbihRoomProps {
  tasbih: TasbihState;
  roomTitle: string;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  onUpdate: (next: TasbihState) => void;
}

export const TasbihRoom: React.FC<TasbihRoomProps> = ({
  tasbih,
  roomTitle,
  soundEnabled,
  vibrationEnabled,
  onUpdate,
}) => {
  const [manageMode, setManageMode] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formLabel, setFormLabel] = useState('');
  const [formSubtitle, setFormSubtitle] = useState('');
  const [formTarget, setFormTarget] = useState('33');
  const [pulse, setPulse] = useState(false);

  const phases = tasbih.zahraPhases?.length ? tasbih.zahraPhases : DEFAULT_ZAHRA_PHASES;
  const safePhaseIdx = Math.min(tasbih.zahraPhase, phases.length - 1);
  const activePreset =
    tasbih.presets.find((p) => p.id === tasbih.activePresetId) || tasbih.presets[0];

  const currentLabel = tasbih.isZahraMode
    ? phases[safePhaseIdx].label
    : activePreset?.label || 'سُبْحَانَ اللَّهِ';
  const currentTarget = tasbih.isZahraMode
    ? phases[safePhaseIdx].target
    : activePreset?.target || 33;

  const progress = Math.min(1, tasbih.count / Math.max(1, currentTarget));
  const radius = 112;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const handleTap = () => {
    setPulse(true);
    setTimeout(() => setPulse(false), 140);

    const nextCount = tasbih.count + 1;
    const totalToday = tasbih.totalToday + 1;
    const totalLifetime = tasbih.totalLifetime + 1;

    if (tasbih.isZahraMode) {
      if (nextCount >= currentTarget) {
        if (vibrationEnabled) triggerHaptic([35, 50, 35]);
        if (soundEnabled) playPhaseCompleteChime();

        if (safePhaseIdx < phases.length - 1) {
          onUpdate({
            ...tasbih,
            zahraPhase: safePhaseIdx + 1,
            count: 0,
            totalToday,
            totalLifetime,
          });
        } else {
          onUpdate({
            ...tasbih,
            zahraPhase: 0,
            count: 0,
            roundsCompleted: tasbih.roundsCompleted + 1,
            totalToday,
            totalLifetime,
          });
        }
        return;
      }
    } else if (nextCount >= currentTarget) {
      if (vibrationEnabled) triggerHaptic([35, 50, 35]);
      if (soundEnabled) playPhaseCompleteChime();
      onUpdate({
        ...tasbih,
        count: 0,
        roundsCompleted: tasbih.roundsCompleted + 1,
        totalToday,
        totalLifetime,
      });
      return;
    }

    if (vibrationEnabled) triggerHaptic(14);
    if (soundEnabled) playTasbihTap(false);

    onUpdate({
      ...tasbih,
      count: nextCount,
      totalToday,
      totalLifetime,
    });
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormLabel('');
    setFormSubtitle('');
    setFormTarget('33');
    setShowEditor(true);
  };

  const openEditForm = (preset: TasbihPreset) => {
    setEditingId(preset.id);
    setFormLabel(preset.label);
    setFormSubtitle(preset.subtitle || '');
    setFormTarget(String(preset.target));
    setShowEditor(true);
  };

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formLabel.trim()) return;
    const parsedTarget = Math.max(1, Math.min(100000, parseInt(formTarget, 10) || 33));
    if (editingId) {
      onUpdate({
        ...tasbih,
        presets: tasbih.presets.map((p) =>
          p.id === editingId
            ? {
                ...p,
                label: formLabel.trim(),
                subtitle: formSubtitle.trim() || undefined,
                target: parsedTarget,
              }
            : p
        ),
      });
    } else {
      const item: TasbihPreset = {
        id: `dhikr-${Date.now()}`,
        label: formLabel.trim(),
        subtitle: formSubtitle.trim() || 'ذكر مخصّص',
        target: parsedTarget,
        isCustom: true,
      };
      onUpdate({
        ...tasbih,
        isZahraMode: false,
        activePresetId: item.id,
        count: 0,
        presets: [...tasbih.presets, item],
      });
    }
    setShowEditor(false);
    setEditingId(null);
  };

  const handleDeletePreset = (id: string) => {
    const remaining = tasbih.presets.filter((p) => p.id !== id);
    if (remaining.length === 0) return;
    onUpdate({
      ...tasbih,
      presets: remaining,
      activePresetId: tasbih.activePresetId === id ? remaining[0].id : tasbih.activePresetId,
      count: tasbih.activePresetId === id ? 0 : tasbih.count,
    });
  };

  const handleMovePreset = (id: string, delta: -1 | 1) => {
    const idx = tasbih.presets.findIndex((p) => p.id === id);
    if (idx < 0) return;
    onUpdate({ ...tasbih, presets: reorderArray(tasbih.presets, idx, idx + delta) });
  };

  const updateZahraPhase = (idx: number, patch: Partial<ZahraPhase>) => {
    const next = phases.map((ph, i) => (i === idx ? { ...ph, ...patch } : ph));
    onUpdate({ ...tasbih, zahraPhases: next });
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <header className="text-center space-y-3">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#124d33]/55 border border-[#C9A34A]/45 text-[#5ac493]">
          <Sparkles className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#C9A34A] text-gold-glow">
            {roomTitle}
          </h1>
          <p className="text-sm text-[#D5CCB6] mt-1">
            المس الدائرة للتسبيح، ويمكنك تعديل جميع الأذكار وأعدادها ومراحل التسبيح بحرية
          </p>
        </div>
        <ManageBar
          manageMode={manageMode}
          onToggleManage={() => setManageMode((m) => !m)}
          addLabel="إضافة ذكر"
          onAdd={openAddForm}
          onRestoreDefaults={() =>
            onUpdate({
              ...tasbih,
              zahraPhases: DEFAULT_ZAHRA_PHASES.map((z) => ({ ...z })),
              presets: DEFAULT_TASBIH_PRESETS.map((p) => ({ ...p })),
              zahraPhase: 0,
              count: 0,
            })
          }
        />
      </header>

      {/* Mode Switch */}
      <div className="flex items-center justify-center">
        <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#071E14]/90 border border-[#C9A34A]/30">
          <button
            type="button"
            onClick={() => onUpdate({ ...tasbih, isZahraMode: true, zahraPhase: 0, count: 0 })}
            className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
              tasbih.isZahraMode
                ? 'bg-[#0F4A31] text-[#C9A34A] border border-[#C9A34A]/50'
                : 'text-[#D5CCB6]'
            }`}
          >
            تسبيحة الزهراء ({phases.map((p) => p.target).join(' · ')})
          </button>
          <button
            type="button"
            onClick={() => onUpdate({ ...tasbih, isZahraMode: false, count: 0 })}
            className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
              !tasbih.isZahraMode
                ? 'bg-[#0F4A31] text-[#C9A34A] border border-[#C9A34A]/50'
                : 'text-[#D5CCB6]'
            }`}
          >
            الأذكار المختارة
          </button>
        </div>
      </div>

      {/* Zahra Phases Editor in Manage Mode */}
      {manageMode && (
        <section className="sanctuary-card rounded-3xl p-5 space-y-3 overflow-hidden">
          <CornerOrnaments size="sm" />
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-[#C9A34A]">
              تعديل مراحل التسبيح المتتابع
            </h3>
            <button
              type="button"
              onClick={() =>
                onUpdate({
                  ...tasbih,
                  zahraPhases: [...phases, { label: 'لَا إِلَٰهَ إِلَّا اللَّهُ', target: 33 }],
                })
              }
              className="min-h-[36px] px-3 rounded-lg bg-[#0F4A31] border border-[#C9A34A]/55 text-xs text-[#F5EFE1] inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>مرحلة</span>
            </button>
          </div>
          <div className="space-y-2">
            {phases.map((ph, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={ph.label}
                  onChange={(e) => updateZahraPhase(idx, { label: e.target.value })}
                  className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1]"
                />
                <input
                  type="number"
                  min="1"
                  max="10000"
                  value={ph.target}
                  onChange={(e) =>
                    updateZahraPhase(idx, {
                      target: Math.max(1, parseInt(e.target.value, 10) || 1),
                    })
                  }
                  className="w-20 min-h-[40px] px-2.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] tabular-nums"
                />
                {phases.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate({
                        ...tasbih,
                        zahraPhases: phases.filter((_, i) => i !== idx),
                        zahraPhase: 0,
                      })
                    }
                    className="min-w-[38px] min-h-[38px] rounded-xl border border-[#8B1018]/50 text-[#e15c64] flex items-center justify-center cursor-pointer"
                    aria-label="حذف المرحلة"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Main Circular Sebha */}
      <section className="sanctuary-card rounded-3xl p-6 sm:p-8 text-center overflow-hidden">
        <CornerOrnaments size="md" />

        {tasbih.isZahraMode && (
          <div className="flex items-center justify-center gap-3 mb-4 text-xs">
            {phases.map((phase, idx) => (
              <span
                key={`${phase.label}-${idx}`}
                className={`transition-colors ${
                  idx === safePhaseIdx
                    ? 'text-[#C9A34A] font-bold'
                    : idx < safePhaseIdx
                    ? 'text-[#5ac493]'
                    : 'text-[#D5CCB6]/45'
                }`}
              >
                {phase.target}
                {idx < phases.length - 1 ? ' · ' : ''}
              </span>
            ))}
          </div>
        )}

        <h2 className="font-arabic-script text-2xl sm:text-3xl font-bold text-[#F5EFE1] min-h-[2.6rem] flex items-center justify-center mb-5 px-2">
          {currentLabel}
        </h2>

        {/* Interactive Counter Ring */}
        <div className="flex justify-center my-3">
          <button
            type="button"
            onClick={handleTap}
            className={`relative w-[256px] h-[256px] sm:w-[276px] sm:h-[276px] rounded-full flex items-center justify-center cursor-pointer select-none transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-[#C9A34A] ${
              pulse ? 'scale-[0.96]' : 'scale-100'
            }`}
            aria-label="اضغط للتسبيح"
          >
            <svg viewBox="0 0 260 260" className="w-full h-full -rotate-90" aria-hidden="true">
              <circle
                cx="130"
                cy="130"
                r={radius}
                fill="rgba(7, 30, 20, 0.85)"
                stroke="rgba(201, 163, 74, 0.18)"
                strokeWidth="8"
              />
              <circle
                cx="130"
                cy="130"
                r={radius}
                fill="none"
                stroke="#C9A34A"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-200 ease-out"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-6xl sm:text-7xl font-bold text-[#C9A34A] tabular-nums text-gold-glow">
                {tasbih.count}
              </span>
              <span className="text-xs text-[#D5CCB6] mt-1 tabular-nums">
                من {currentTarget}
              </span>
              <span className="text-[11px] text-[#C9A34A]/70 mt-3">اضغط للتسبيح</span>
            </div>
          </button>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mt-5">
          <button
            type="button"
            onClick={() => onUpdate({ ...tasbih, count: 0, zahraPhase: 0 })}
            className="min-h-[44px] px-4 rounded-xl border border-[#8B1018]/65 bg-[#8B1018]/22 text-[#F5EFE1] text-xs font-medium inline-flex items-center gap-1.5 hover:bg-[#8B1018]/40 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#e15c64]" />
            <span>تصفير العداد الحالي</span>
          </button>
          {manageMode && (
            <button
              type="button"
              onClick={() =>
                onUpdate({ ...tasbih, totalToday: 0, roundsCompleted: 0, totalLifetime: 0, count: 0 })
              }
              className="min-h-[44px] px-4 rounded-xl border border-[#C9A34A]/35 text-[#D5CCB6] text-xs cursor-pointer"
            >
              تصفير الإحصائيات
            </button>
          )}
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-3 gap-3 mt-7 pt-6 border-t border-[#C9A34A]/20">
          <div>
            <p className="text-[11px] text-[#D5CCB6]">تسبيح اليوم</p>
            <p className="font-display text-2xl font-bold text-[#C9A34A] tabular-nums">
              {tasbih.totalToday}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#D5CCB6]">الدورات المكتملة</p>
            <p className="font-display text-2xl font-bold text-[#C9A34A] tabular-nums">
              {tasbih.roundsCompleted}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-[#D5CCB6]">الإجمالي</p>
            <p className="font-display text-2xl font-bold text-[#C9A34A] tabular-nums">
              {tasbih.totalLifetime}
            </p>
          </div>
        </div>
      </section>

      {/* Preset Editor */}
      {showEditor && (
        <form onSubmit={handleSavePreset} className="sanctuary-card rounded-2xl p-5 space-y-3 overflow-hidden">
          <CornerOrnaments size="sm" />
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-[#C9A34A]">
              {editingId ? 'تعديل الذكر' : 'إضافة ذكر جديد'}
            </h3>
            <button
              type="button"
              onClick={() => setShowEditor(false)}
              className="min-w-[38px] min-h-[38px] rounded-xl border border-[#C9A34A]/30 text-[#D5CCB6] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <input
            type="text"
            required
            value={formLabel}
            onChange={(e) => setFormLabel(e.target.value)}
            placeholder="نص الذكر..."
            className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={formSubtitle}
              onChange={(e) => setFormSubtitle(e.target.value)}
              placeholder="وصف قصير (اختياري)..."
              className="sm:col-span-2 min-h-[44px] px-3.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1]"
            />
            <input
              type="number"
              min="1"
              max="100000"
              value={formTarget}
              onChange={(e) => setFormTarget(e.target.value)}
              className="min-h-[44px] px-3 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] tabular-nums"
              aria-label="العدد المستهدف"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowEditor(false)}
              className="min-h-[40px] px-4 rounded-xl border border-[#C9A34A]/30 text-xs text-[#D5CCB6] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="min-h-[40px] px-5 rounded-xl bg-[#0F4A31] border border-[#C9A34A]/70 text-xs font-medium text-[#F5EFE1] cursor-pointer"
            >
              حفظ الذكر
            </button>
          </div>
        </form>
      )}

      {/* Preset Selector */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-[#C9A34A]">الأذكار المحفوظة</h3>
          <button
            type="button"
            onClick={openAddForm}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#0F4A31] border border-[#C9A34A]/45 text-xs text-[#F5EFE1] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#C9A34A]" />
            <span>ذكر جديد</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {tasbih.presets.map((preset, idx) => {
            const isSelected = !tasbih.isZahraMode && tasbih.activePresetId === preset.id;
            return (
              <div
                key={preset.id}
                className={`rounded-2xl p-4 border transition-colors ${
                  isSelected
                    ? 'bg-[#12563A]/65 border-[#C9A34A]/75'
                    : 'bg-[#0B3020]/75 border-[#C9A34A]/25 hover:border-[#C9A34A]/50'
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    onUpdate({
                      ...tasbih,
                      isZahraMode: false,
                      activePresetId: preset.id,
                      count: 0,
                    })
                  }
                  className="text-right w-full min-h-[44px] cursor-pointer"
                >
                  <p className="font-display text-lg text-[#F5EFE1] leading-snug">{preset.label}</p>
                  <p className="text-xs text-[#D5CCB6]/80 mt-0.5 tabular-nums">
                    {preset.subtitle || 'ذكر'} · {preset.target} مرة
                  </p>
                </button>

                {manageMode && (
                  <div className="mt-2.5 pt-2.5 border-t border-[#C9A34A]/20 flex justify-end">
                    <ItemManageActions
                      compact
                      onMoveUp={() => handleMovePreset(preset.id, -1)}
                      onMoveDown={() => handleMovePreset(preset.id, 1)}
                      disableUp={idx <= 0}
                      disableDown={idx >= tasbih.presets.length - 1}
                      onEdit={() => openEditForm(preset)}
                      onDelete={tasbih.presets.length > 1 ? () => handleDeletePreset(preset.id) : undefined}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
