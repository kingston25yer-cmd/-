import React, { useState } from 'react';
import {
  Bell,
  BellOff,
  CheckCircle2,
  Circle,
  Moon,
  Plus,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import {
  AlarmCategory,
  AlarmItem,
  QiyamChecklistState,
  QiyamStep,
  WitrCounterItem,
} from '../../types';
import {
  DEFAULT_QIYAM_STEPS,
  DEFAULT_WITR_COUNTERS,
  reorderArray,
} from '../../lib/storage';
import {
  playAlarmChimeOnce,
  playPhaseCompleteChime,
  playTasbihTap,
  triggerHaptic,
} from '../../lib/sound';
import { CornerOrnaments, GoldDivider } from '../SanctuaryFrame';
import { ItemManageActions, ManageBar } from '../ManageBar';

interface QiyamRoomProps {
  qiyam: QiyamChecklistState;
  alarms: AlarmItem[];
  roomTitle: string;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  onUpdateQiyam: (next: QiyamChecklistState) => void;
  onUpdateAlarms: (next: AlarmItem[]) => void;
}

const DAY_LABELS = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

const CATEGORY_LABELS: Record<AlarmCategory, string> = {
  qiyam: 'قيام الليل',
  fajr: 'الفجر',
  ahd: 'دعاء العهد',
  ashura: 'زيارة عاشوراء',
  quran: 'القرآن الكريم',
  custom: 'مخصّص',
};

export const QiyamRoom: React.FC<QiyamRoomProps> = ({
  qiyam,
  alarms,
  roomTitle,
  soundEnabled,
  vibrationEnabled,
  onUpdateQiyam,
  onUpdateAlarms,
}) => {
  const [manageMode, setManageMode] = useState(false);

  // Alarm editor state
  const [showAlarmEditor, setShowAlarmEditor] = useState(false);
  const [editingAlarmId, setEditingAlarmId] = useState<string | null>(null);
  const [label, setLabel] = useState('صلاة قيام الليل');
  const [time, setTime] = useState('03:30');
  const [category, setCategory] = useState<AlarmCategory>('qiyam');
  const [note, setNote] = useState('');
  const [days, setDays] = useState<number[]>([]);

  // Counter editor state
  const [showCounterEditor, setShowCounterEditor] = useState(false);
  const [editingCounterId, setEditingCounterId] = useState<string | null>(null);
  const [cTitle, setCTitle] = useState('');
  const [cSubtitle, setCSubtitle] = useState('');
  const [cTarget, setCTarget] = useState('40');

  // Step editor state
  const [showStepEditor, setShowStepEditor] = useState(false);
  const [editingStepId, setEditingStepId] = useState<string | null>(null);
  const [sTitle, setSTitle] = useState('');
  const [sRakahs, setSRakahs] = useState('');
  const [sDesc, setSDesc] = useState('');

  const toggleStep = (id: string) => {
    const exists = qiyam.stepsCompleted.includes(id);
    const next = exists
      ? qiyam.stepsCompleted.filter((x) => x !== id)
      : [...qiyam.stepsCompleted, id];
    if (vibrationEnabled) triggerHaptic(12);
    onUpdateQiyam({ ...qiyam, stepsCompleted: next });
  };

  const bumpWitrCounter = (counter: WitrCounterItem) => {
    const nextVal = Math.min(counter.target, counter.count + 1);
    if (vibrationEnabled) triggerHaptic(nextVal === counter.target ? [30, 50, 30] : 12);
    if (soundEnabled) {
      if (nextVal === counter.target) playPhaseCompleteChime();
      else playTasbihTap(false);
    }
    onUpdateQiyam({
      ...qiyam,
      witrCounters: qiyam.witrCounters.map((c) =>
        c.id === counter.id ? { ...c, count: nextVal } : c
      ),
    });
  };

  // Alarms CRUD
  const openAddAlarm = () => {
    setEditingAlarmId(null);
    setLabel('صلاة قيام الليل');
    setTime('03:30');
    setCategory('qiyam');
    setNote('');
    setDays([]);
    setShowAlarmEditor(true);
  };

  const openEditAlarm = (alarm: AlarmItem) => {
    setEditingAlarmId(alarm.id);
    setLabel(alarm.label);
    setTime(alarm.time);
    setCategory(alarm.category);
    setNote(alarm.note || '');
    setDays([...alarm.days]);
    setShowAlarmEditor(true);
  };

  const handleSaveAlarm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !time) return;
    if (editingAlarmId) {
      onUpdateAlarms(
        alarms.map((a) =>
          a.id === editingAlarmId
            ? {
                ...a,
                label: label.trim(),
                time,
                category,
                note: note.trim() || undefined,
                days: [...days].sort((x, y) => x - y),
              }
            : a
        )
      );
    } else {
      onUpdateAlarms([
        ...alarms,
        {
          id: `alarm-${Date.now()}`,
          label: label.trim(),
          time,
          enabled: true,
          days: [...days].sort((x, y) => x - y),
          category,
          note: note.trim() || undefined,
        },
      ]);
    }
    setShowAlarmEditor(false);
    setEditingAlarmId(null);
  };

  const toggleAlarm = (id: string) => {
    onUpdateAlarms(alarms.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)));
  };

  const deleteAlarm = (id: string) => {
    onUpdateAlarms(alarms.filter((a) => a.id !== id));
  };

  // Witr counters CRUD
  const openAddCounter = () => {
    setEditingCounterId(null);
    setCTitle('');
    setCSubtitle('');
    setCTarget('33');
    setShowCounterEditor(true);
  };

  const openEditCounter = (counter: WitrCounterItem) => {
    setEditingCounterId(counter.id);
    setCTitle(counter.title);
    setCSubtitle(counter.subtitle);
    setCTarget(String(counter.target));
    setShowCounterEditor(true);
  };

  const handleSaveCounter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim()) return;
    const target = Math.max(1, parseInt(cTarget, 10) || 40);
    if (editingCounterId) {
      onUpdateQiyam({
        ...qiyam,
        witrCounters: qiyam.witrCounters.map((c) =>
          c.id === editingCounterId
            ? { ...c, title: cTitle.trim(), subtitle: cSubtitle.trim(), target }
            : c
        ),
      });
    } else {
      onUpdateQiyam({
        ...qiyam,
        witrCounters: [
          ...qiyam.witrCounters,
          {
            id: `witr-${Date.now()}`,
            title: cTitle.trim(),
            subtitle: cSubtitle.trim(),
            target,
            count: 0,
          },
        ],
      });
    }
    setShowCounterEditor(false);
    setEditingCounterId(null);
  };

  // Steps CRUD
  const openAddStep = () => {
    setEditingStepId(null);
    setSTitle('');
    setSRakahs('ركعتان');
    setSDesc('');
    setShowStepEditor(true);
  };

  const openEditStep = (step: QiyamStep) => {
    setEditingStepId(step.id);
    setSTitle(step.title);
    setSRakahs(step.rakahs);
    setSDesc(step.description);
    setShowStepEditor(true);
  };

  const handleSaveStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sTitle.trim()) return;
    if (editingStepId) {
      onUpdateQiyam({
        ...qiyam,
        steps: qiyam.steps.map((st) =>
          st.id === editingStepId
            ? {
                ...st,
                title: sTitle.trim(),
                rakahs: sRakahs.trim() || 'ذكر',
                description: sDesc.trim(),
              }
            : st
        ),
      });
    } else {
      onUpdateQiyam({
        ...qiyam,
        steps: [
          ...qiyam.steps,
          {
            id: `step-${Date.now()}`,
            title: sTitle.trim(),
            rakahs: sRakahs.trim() || 'ركعتان',
            description: sDesc.trim(),
          },
        ],
      });
    }
    setShowStepEditor(false);
    setEditingStepId(null);
  };

  const toggleDay = (d: number) => {
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  const completedCount = qiyam.stepsCompleted.filter((id) =>
    qiyam.steps.some((s) => s.id === id)
  ).length;

  return (
    <div className="space-y-7 max-w-4xl mx-auto">
      <header className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#8B1018]/28 border border-[#8B1018]/65 text-[#e15c64]">
          <Moon className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#C9A34A] text-gold-glow">
            {roomTitle}
          </h1>
          <p className="text-sm text-[#D5CCB6] mt-1">
            عدّل خطوات الصلاة، أذكار الوتر، والمنبّهات المحلية بما يناسب برنامجك الليلي
          </p>
        </div>
        <ManageBar
          manageMode={manageMode}
          onToggleManage={() => setManageMode((m) => !m)}
          addLabel="منبّه جديد"
          onAdd={openAddAlarm}
          onRestoreDefaults={() =>
            onUpdateQiyam({
              ...qiyam,
              steps: DEFAULT_QIYAM_STEPS.map((s) => ({ ...s })),
              witrCounters: DEFAULT_WITR_COUNTERS.map((c) => ({ ...c })),
            })
          }
          restoreLabel="استعادة الخطوات والأذكار"
        />
      </header>

      {/* Alarms Section */}
      <section className="sanctuary-card rounded-3xl p-6 overflow-hidden space-y-4">
        <CornerOrnaments size="md" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#C9A34A]">المنبّهات المحلية</h2>
            <p className="text-xs text-[#D5CCB6] mt-0.5">
              يمكنك تعديل الوقت والاسم والأيام لأي منبّه في أي وقت
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => playAlarmChimeOnce()}
              className="min-h-[42px] px-3.5 rounded-xl border border-[#C9A34A]/35 text-xs text-[#D5CCB6] hover:text-[#C9A34A] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-[#C9A34A]" />
              <span>تجربة النغمة</span>
            </button>
            <button
              type="button"
              onClick={openAddAlarm}
              className="min-h-[42px] px-4 rounded-xl bg-[#0F4A31] border border-[#C9A34A]/65 text-xs font-medium text-[#F5EFE1] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#C9A34A]" />
              <span>منبّه جديد</span>
            </button>
          </div>
        </div>

        {showAlarmEditor && (
          <form
            onSubmit={handleSaveAlarm}
            className="rounded-2xl bg-[#071E14]/80 border border-[#C9A34A]/35 p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-[#C9A34A]">
                {editingAlarmId ? 'تعديل المنبّه' : 'إضافة منبّه جديد'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAlarmEditor(false)}
                className="min-w-[34px] min-h-[34px] rounded-lg text-[#D5CCB6] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="اسم المنبّه..."
                className="min-h-[44px] px-3.5 rounded-xl bg-[#0B3020] border border-[#C9A34A]/30 text-sm text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
              />
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="min-h-[44px] px-3.5 rounded-xl bg-[#0B3020] border border-[#C9A34A]/30 text-sm text-[#F5EFE1] tabular-nums focus:outline-none focus:border-[#C9A34A]"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as AlarmCategory)}
                className="min-h-[44px] px-3.5 rounded-xl bg-[#0B3020] border border-[#C9A34A]/30 text-sm text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
              >
                {(Object.keys(CATEGORY_LABELS) as AlarmCategory[]).map((k) => (
                  <option key={k} value={k} className="bg-[#0B3020]">
                    {CATEGORY_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>

            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="ملاحظة لطيفة تظهر عند التنبيه (اختياري)..."
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#0B3020] border border-[#C9A34A]/25 text-xs text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
            />

            <div>
              <p className="text-[11px] text-[#D5CCB6] mb-1.5">
                أيام التكرار (اتركه فارغاً للتكرار يومياً)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DAY_LABELS.map((dLabel, idx) => (
                  <button
                    key={dLabel}
                    type="button"
                    onClick={() => toggleDay(idx)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs border transition-colors cursor-pointer ${
                      days.includes(idx)
                        ? 'bg-[#0F4A31] border-[#C9A34A] text-[#C9A34A]'
                        : 'bg-[#0B3020]/70 border-[#C9A34A]/25 text-[#D5CCB6]'
                    }`}
                  >
                    {dLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAlarmEditor(false)}
                className="min-h-[40px] px-4 rounded-xl border border-[#C9A34A]/30 text-xs text-[#D5CCB6] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-5 rounded-xl bg-[#0F4A31] border border-[#C9A34A]/70 text-xs font-medium text-[#F5EFE1] cursor-pointer"
              >
                حفظ المنبّه
              </button>
            </div>
          </form>
        )}

        <GoldDivider />

        {alarms.length === 0 ? (
          <p className="text-center text-sm text-[#D5CCB6] py-4">لا توجد منبّهات مضافة حالياً.</p>
        ) : (
          <div className="space-y-3">
            {alarms.map((alarm) => (
              <div
                key={alarm.id}
                className={`rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                  alarm.enabled
                    ? 'bg-[#12563A]/45 border-[#C9A34A]/60'
                    : 'bg-[#071E14]/65 border-[#C9A34A]/20'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2.5 flex-wrap">
                    <span className="font-display text-3xl font-bold text-[#C9A34A] tabular-nums">
                      {alarm.time}
                    </span>
                    <span className="text-sm font-medium text-[#F5EFE1] truncate">
                      {alarm.label}
                    </span>
                  </div>
                  <p className="text-xs text-[#D5CCB6]/80 mt-0.5">
                    {CATEGORY_LABELS[alarm.category]} ·{' '}
                    {alarm.days.length === 0
                      ? 'يومياً'
                      : alarm.days.map((d) => DAY_LABELS[d]).join('، ')}
                    {alarm.note ? ` · ${alarm.note}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 justify-end">
                  <button
                    type="button"
                    onClick={() => toggleAlarm(alarm.id)}
                    className={`min-h-[42px] px-3 rounded-xl border text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      alarm.enabled
                        ? 'bg-[#0F4A31] border-[#C9A34A] text-[#C9A34A]'
                        : 'bg-[#071E14] border-[#C9A34A]/30 text-[#D5CCB6]'
                    }`}
                  >
                    {alarm.enabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                    <span>{alarm.enabled ? 'مفعّل' : 'متوقف'}</span>
                  </button>

                  <ItemManageActions
                    compact
                    onEdit={() => openEditAlarm(alarm)}
                    onDelete={() => deleteAlarm(alarm.id)}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Witr Qunut Counters */}
      <section className="sanctuary-card rounded-3xl p-6 overflow-hidden space-y-4">
        <CornerOrnaments size="md" />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-bold text-[#C9A34A]">أذكار قنوت الوتر</h2>
          <div className="flex items-center gap-2">
            {manageMode && (
              <button
                type="button"
                onClick={openAddCounter}
                className="min-h-[38px] px-3 rounded-xl bg-[#0F4A31] border border-[#C9A34A]/55 text-xs text-[#F5EFE1] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة عداد</span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                onUpdateQiyam({
                  ...qiyam,
                  witrCounters: qiyam.witrCounters.map((c) => ({ ...c, count: 0 })),
                })
              }
              className="min-h-[38px] px-3 rounded-xl border border-[#C9A34A]/30 text-xs text-[#D5CCB6] inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>تصفير الكل</span>
            </button>
          </div>
        </div>

        {showCounterEditor && (
          <form onSubmit={handleSaveCounter} className="rounded-2xl bg-[#071E14]/80 border border-[#C9A34A]/35 p-4 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                required
                value={cTitle}
                onChange={(e) => setCTitle(e.target.value)}
                placeholder="عنوان الذكر..."
                className="min-h-[42px] px-3 rounded-xl bg-[#0B3020] border border-[#C9A34A]/30 text-sm text-[#F5EFE1]"
              />
              <input
                type="text"
                value={cSubtitle}
                onChange={(e) => setCSubtitle(e.target.value)}
                placeholder="النص المختصر..."
                className="min-h-[42px] px-3 rounded-xl bg-[#0B3020] border border-[#C9A34A]/30 text-sm text-[#F5EFE1]"
              />
              <input
                type="number"
                min="1"
                max="10000"
                value={cTarget}
                onChange={(e) => setCTarget(e.target.value)}
                className="min-h-[42px] px-3 rounded-xl bg-[#0B3020] border border-[#C9A34A]/30 text-sm text-[#F5EFE1] tabular-nums"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCounterEditor(false)}
                className="min-h-[36px] px-3 rounded-lg border border-[#C9A34A]/30 text-xs text-[#D5CCB6] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="min-h-[36px] px-4 rounded-lg bg-[#0F4A31] border border-[#C9A34A]/65 text-xs text-[#F5EFE1] cursor-pointer"
              >
                حفظ
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {qiyam.witrCounters.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl bg-[#071E14]/80 border border-[#C9A34A]/35 p-4 text-center flex flex-col justify-between gap-2"
            >
              <button
                type="button"
                onClick={() => bumpWitrCounter(c)}
                className="w-full cursor-pointer active:scale-[0.98] transition-transform"
              >
                <p className="font-display text-xl text-[#C9A34A]">{c.title}</p>
                {c.subtitle && (
                  <p className="text-[11px] text-[#D5CCB6]/85 mt-0.5 mb-2">{c.subtitle}</p>
                )}
                <p className="font-display text-4xl font-bold text-[#F5EFE1] tabular-nums">
                  {c.count}
                  <span className="text-sm font-sans text-[#C9A34A]/80"> / {c.target}</span>
                </p>
              </button>
              {manageMode && (
                <div className="pt-2 border-t border-[#C9A34A]/20 flex justify-center">
                  <ItemManageActions
                    compact
                    onEdit={() => openEditCounter(c)}
                    onDelete={() =>
                      onUpdateQiyam({
                        ...qiyam,
                        witrCounters: qiyam.witrCounters.filter((x) => x.id !== c.id),
                      })
                    }
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Checklist */}
      <section className="sanctuary-card rounded-3xl p-6 overflow-hidden space-y-4">
        <CornerOrnaments size="md" />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#C9A34A]">
              خطوات صلاة الليل ({qiyam.steps.length} خطوات)
            </h2>
            <p className="text-xs text-[#D5CCB6] mt-0.5 tabular-nums">
              أنجزت {completedCount} من {qiyam.steps.length} خطوات اليوم
            </p>
          </div>
          <div className="flex items-center gap-2">
            {manageMode && (
              <button
                type="button"
                onClick={openAddStep}
                className="min-h-[38px] px-3 rounded-xl bg-[#0F4A31] border border-[#C9A34A]/55 text-xs text-[#F5EFE1] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة خطوة</span>
              </button>
            )}
            {completedCount > 0 && (
              <button
                type="button"
                onClick={() => onUpdateQiyam({ ...qiyam, stepsCompleted: [] })}
                className="min-h-[38px] px-3 rounded-xl border border-[#C9A34A]/30 text-xs text-[#D5CCB6] cursor-pointer"
              >
                إعادة
              </button>
            )}
          </div>
        </div>

        {showStepEditor && (
          <form onSubmit={handleSaveStep} className="rounded-2xl bg-[#071E14]/80 border border-[#C9A34A]/35 p-4 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                required
                value={sTitle}
                onChange={(e) => setSTitle(e.target.value)}
                placeholder="عنوان الخطوة..."
                className="sm:col-span-2 min-h-[42px] px-3 rounded-xl bg-[#0B3020] border border-[#C9A34A]/30 text-sm text-[#F5EFE1]"
              />
              <input
                type="text"
                value={sRakahs}
                onChange={(e) => setSRakahs(e.target.value)}
                placeholder="عدد الركعات / الوقت"
                className="min-h-[42px] px-3 rounded-xl bg-[#0B3020] border border-[#C9A34A]/30 text-sm text-[#F5EFE1]"
              />
            </div>
            <textarea
              rows={2}
              value={sDesc}
              onChange={(e) => setSDesc(e.target.value)}
              placeholder="شرح أو نية أو ذكر مستحب..."
              className="w-full p-3 rounded-xl bg-[#0B3020] border border-[#C9A34A]/30 text-xs text-[#F5EFE1]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowStepEditor(false)}
                className="min-h-[36px] px-3 rounded-lg border border-[#C9A34A]/30 text-xs text-[#D5CCB6] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="min-h-[36px] px-4 rounded-lg bg-[#0F4A31] border border-[#C9A34A]/65 text-xs text-[#F5EFE1] cursor-pointer"
              >
                حفظ
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2.5">
          {qiyam.steps.map((step, idx) => {
            const done = qiyam.stepsCompleted.includes(step.id);
            return (
              <div
                key={step.id}
                className={`w-full rounded-2xl p-4 border transition-colors ${
                  done
                    ? 'bg-[#12563A]/50 border-[#C9A34A]/60'
                    : 'bg-[#071E14]/70 border-[#C9A34A]/25 hover:border-[#C9A34A]/50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    className="mt-0.5 shrink-0 cursor-pointer"
                    aria-label={done ? 'إلغاء الإنجاز' : 'تحديد كمنجز'}
                  >
                    {done ? (
                      <CheckCircle2 className="w-5 h-5 text-[#C9A34A]" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#D5CCB6]/50" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    className="flex-1 text-right cursor-pointer"
                  >
                    <div className="flex items-baseline justify-between gap-2 flex-wrap">
                      <h3 className={`font-display text-xl font-bold ${done ? 'text-[#C9A34A]' : 'text-[#F5EFE1]'}`}>
                        {step.title}
                      </h3>
                      <span className="text-xs text-[#C9A34A]/85">{step.rakahs}</span>
                    </div>
                    {step.description && (
                      <p className="text-xs text-[#D5CCB6] mt-1 leading-relaxed">
                        {step.description}
                      </p>
                    )}
                  </button>
                </div>

                {manageMode && (
                  <div className="mt-3 pt-2.5 border-t border-[#C9A34A]/20 flex justify-end">
                    <ItemManageActions
                      compact
                      onMoveUp={() =>
                        onUpdateQiyam({ ...qiyam, steps: reorderArray(qiyam.steps, idx, idx - 1) })
                      }
                      onMoveDown={() =>
                        onUpdateQiyam({ ...qiyam, steps: reorderArray(qiyam.steps, idx, idx + 1) })
                      }
                      disableUp={idx <= 0}
                      disableDown={idx >= qiyam.steps.length - 1}
                      onEdit={() => openEditStep(step)}
                      onDelete={() =>
                        onUpdateQiyam({
                          ...qiyam,
                          steps: qiyam.steps.filter((s) => s.id !== step.id),
                          stepsCompleted: qiyam.stepsCompleted.filter((x) => x !== step.id),
                        })
                      }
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
