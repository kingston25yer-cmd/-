import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  ChevronRight,
  Pencil,
  Plus,
  RotateCcw,
  ScrollText,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ZiyaratItem, ZiyaratProgress, ZiyaratSection } from '../../types';
import { DEFAULT_ZIYARAT_ITEMS, reorderArray } from '../../lib/storage';
import { playPhaseCompleteChime, playTasbihTap, triggerHaptic } from '../../lib/sound';
import { CornerOrnaments, GoldDivider } from '../SanctuaryFrame';
import { ItemManageActions, ManageBar } from '../ManageBar';

interface ZiyaratRoomProps {
  ziyarat: ZiyaratProgress;
  roomTitle: string;
  fontScale: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  onUpdate: (next: ZiyaratProgress) => void;
}

export const ZiyaratRoom: React.FC<ZiyaratRoomProps> = ({
  ziyarat,
  roomTitle,
  fontScale,
  soundEnabled,
  vibrationEnabled,
  onUpdate,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [manageMode, setManageMode] = useState(false);
  const [query, setQuery] = useState('');

  // Editor state
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formOccasion, setFormOccasion] = useState('');
  const [formSource, setFormSource] = useState('');
  const [formVirtue, setFormVirtue] = useState('');
  const [formHasCounters, setFormHasCounters] = useState(false);
  const [formSections, setFormSections] = useState<ZiyaratSection[]>([{ heading: '', text: '' }]);

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return ziyarat.items;
    return ziyarat.items.filter(
      (z) =>
        z.title.includes(q) ||
        z.occasion.includes(q) ||
        z.virtue.includes(q) ||
        z.sections.some((s) => s.text.includes(q))
    );
  }, [ziyarat.items, query]);

  const selected = ziyarat.items.find((z) => z.id === selectedId);
  const counterTarget = Math.max(1, ziyarat.ashuraTarget || 100);

  const toggleBookmark = (id: string) => {
    const exists = ziyarat.bookmarkedIds.includes(id);
    const nextIds = exists
      ? ziyarat.bookmarkedIds.filter((x) => x !== id)
      : [...ziyarat.bookmarkedIds, id];
    onUpdate({ ...ziyarat, bookmarkedIds: nextIds });
  };

  const handleAshuraCount = (kind: 'laan' | 'salam') => {
    const current = kind === 'laan' ? ziyarat.ashuraLaanCount : ziyarat.ashuraSalamCount;
    const next = Math.min(counterTarget, current + 1);
    if (vibrationEnabled) triggerHaptic(next === counterTarget ? [40, 60, 40] : 14);
    if (soundEnabled) {
      if (next === counterTarget) playPhaseCompleteChime();
      else playTasbihTap(false);
    }
    onUpdate({
      ...ziyarat,
      ashuraLaanCount: kind === 'laan' ? next : ziyarat.ashuraLaanCount,
      ashuraSalamCount: kind === 'salam' ? next : ziyarat.ashuraSalamCount,
    });
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormTitle('');
    setFormOccasion('كل الأوقات');
    setFormSource('مفاتيح الجنان');
    setFormVirtue('');
    setFormHasCounters(false);
    setFormSections([{ heading: 'مقطع الزيارة', text: '' }]);
    setShowEditor(true);
  };

  const openEditForm = (item: ZiyaratItem) => {
    setEditingId(item.id);
    setFormTitle(item.title);
    setFormOccasion(item.occasion);
    setFormSource(item.source);
    setFormVirtue(item.virtue);
    setFormHasCounters(!!item.hasAshuraCounters);
    setFormSections(item.sections.length > 0 ? item.sections.map((s) => ({ ...s })) : [{ heading: '', text: '' }]);
    setShowEditor(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = formSections
      .map((s) => ({ heading: s.heading?.trim() || undefined, text: s.text.trim() }))
      .filter((s) => s.text.length > 0);
    if (!formTitle.trim() || cleaned.length === 0) return;

    const payload: ZiyaratItem = {
      id: editingId || `ziyarat-${Date.now()}`,
      title: formTitle.trim(),
      occasion: formOccasion.trim() || 'كل الأوقات',
      source: formSource.trim() || 'محفوظ محلياً',
      virtue: formVirtue.trim() || 'زيارة مباركة.',
      hasAshuraCounters: formHasCounters,
      sections: cleaned,
    };

    if (editingId) {
      onUpdate({
        ...ziyarat,
        items: ziyarat.items.map((z) => (z.id === editingId ? payload : z)),
      });
    } else {
      onUpdate({
        ...ziyarat,
        items: [payload, ...ziyarat.items],
      });
    }
    setShowEditor(false);
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    onUpdate({
      ...ziyarat,
      items: ziyarat.items.filter((z) => z.id !== id),
      bookmarkedIds: ziyarat.bookmarkedIds.filter((b) => b !== id),
    });
    if (selectedId === id) setSelectedId(null);
  };

  const handleMove = (id: string, delta: -1 | 1) => {
    const idx = ziyarat.items.findIndex((z) => z.id === id);
    if (idx < 0) return;
    onUpdate({ ...ziyarat, items: reorderArray(ziyarat.items, idx, idx + delta) });
  };

  const editorModal = showEditor && (
    <form
      onSubmit={handleSave}
      className="sanctuary-card rounded-3xl p-5 sm:p-6 max-w-2xl mx-auto space-y-3.5 overflow-hidden"
    >
      <CornerOrnaments size="sm" />
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl font-bold text-[#C9A34A]">
          {editingId ? 'تعديل الزيارة' : 'إضافة زيارة جديدة'}
        </h3>
        <button
          type="button"
          onClick={() => setShowEditor(false)}
          className="min-w-[40px] min-h-[40px] rounded-xl border border-[#C9A34A]/30 text-[#D5CCB6] flex items-center justify-center cursor-pointer"
          aria-label="إغلاق"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <input
        type="text"
        required
        value={formTitle}
        onChange={(e) => setFormTitle(e.target.value)}
        placeholder="عنوان الزيارة..."
        className="w-full min-h-[46px] px-4 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          value={formOccasion}
          onChange={(e) => setFormOccasion(e.target.value)}
          placeholder="المناسبة أو الوقت..."
          className="min-h-[44px] px-3.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
        />
        <input
          type="text"
          value={formSource}
          onChange={(e) => setFormSource(e.target.value)}
          placeholder="المصدر..."
          className="min-h-[44px] px-3.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
        />
      </div>

      <input
        type="text"
        value={formVirtue}
        onChange={(e) => setFormVirtue(e.target.value)}
        placeholder="وصف أو فضل الزيارة..."
        className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/25 text-xs text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
      />

      <button
        type="button"
        onClick={() => setFormHasCounters((v) => !v)}
        className={`min-h-[42px] px-3.5 rounded-xl border text-xs cursor-pointer ${
          formHasCounters
            ? 'bg-[#0F4A31] border-[#C9A34A]/65 text-[#C9A34A]'
            : 'bg-[#071E14]/75 border-[#C9A34A]/25 text-[#D5CCB6]'
        }`}
      >
        {formHasCounters ? 'مفعّل: عدادات اللعن والسلام أسفل الزيارة' : 'إظهار عدادات اللعن والسلام أسفل الزيارة'}
      </button>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#C9A34A]">مقاطع الزيارة</span>
          <button
            type="button"
            onClick={() => setFormSections((prev) => [...prev, { heading: '', text: '' }])}
            className="min-h-[36px] px-3 rounded-lg bg-[#0F4A31] border border-[#C9A34A]/50 text-xs text-[#F5EFE1] inline-flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>مقطع إضافي</span>
          </button>
        </div>

        {formSections.map((sec, idx) => (
          <div key={idx} className="rounded-2xl bg-[#071E14]/70 border border-[#C9A34A]/25 p-3 space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={sec.heading || ''}
                onChange={(e) =>
                  setFormSections((prev) =>
                    prev.map((s, i) => (i === idx ? { ...s, heading: e.target.value } : s))
                  )
                }
                placeholder={`عنوان المقطع ${idx + 1} (اختياري)...`}
                className="flex-1 min-h-[40px] px-3 rounded-lg bg-[#0B3020] border border-[#C9A34A]/25 text-xs text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
              />
              {formSections.length > 1 && (
                <button
                  type="button"
                  onClick={() => setFormSections((prev) => prev.filter((_, i) => i !== idx))}
                  className="min-w-[38px] min-h-[38px] rounded-lg border border-[#8B1018]/50 text-[#e15c64] flex items-center justify-center cursor-pointer"
                  aria-label="حذف المقطع"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <textarea
              required
              rows={4}
              value={sec.text}
              onChange={(e) =>
                setFormSections((prev) =>
                  prev.map((s, i) => (i === idx ? { ...s, text: e.target.value } : s))
                )
              }
              placeholder="نص المقطع..."
              className="w-full p-3 rounded-lg bg-[#0B3020] border border-[#C9A34A]/25 text-sm text-[#F5EFE1] font-arabic-script leading-[1.9] focus:outline-none focus:border-[#C9A34A]"
            />
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setShowEditor(false)}
          className="min-h-[42px] px-4 rounded-xl border border-[#C9A34A]/30 text-xs text-[#D5CCB6] cursor-pointer"
        >
          إلغاء
        </button>
        <button
          type="submit"
          className="min-h-[42px] px-6 rounded-xl bg-[#0F4A31] border border-[#C9A34A]/70 text-sm font-medium text-[#F5EFE1] cursor-pointer"
        >
          حفظ الزيارة
        </button>
      </div>
    </form>
  );

  if (selected) {
    const isBookmarked = ziyarat.bookmarkedIds.includes(selected.id);

    return (
      <div className="space-y-5 max-w-3xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              setShowEditor(false);
            }}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#0B3020]/85 border border-[#C9A34A]/35 text-[#F5EFE1] text-sm flex items-center gap-1.5 hover:border-[#C9A34A] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 text-[#C9A34A]" />
            <span>الزيارات</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openEditForm(selected)}
              className="min-h-[44px] px-3.5 rounded-xl border border-[#C9A34A]/40 bg-[#0B3020]/80 text-[#C9A34A] text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">تعديل</span>
            </button>

            <button
              type="button"
              onClick={() => toggleBookmark(selected.id)}
              className={`min-h-[44px] px-3.5 rounded-xl border text-xs flex items-center gap-1.5 cursor-pointer ${
                isBookmarked
                  ? 'bg-[#8B1018]/35 border-[#8B1018]/80 text-[#F5EFE1]'
                  : 'bg-[#0B3020]/80 border-[#C9A34A]/35 text-[#D5CCB6]'
              }`}
            >
              <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
              <span>{isBookmarked ? 'محفوظة' : 'حفظ'}</span>
            </button>
          </div>
        </div>

        {editorModal}

        <article className="sanctuary-card rounded-3xl px-6 py-8 sm:px-10 sm:py-10 overflow-hidden">
          <CornerOrnaments size="md" />
          <header className="text-center mb-6">
            <p className="text-xs text-[#D5CCB6] mb-1">
              {selected.occasion} · {selected.source}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#C9A34A] text-gold-glow">
              {selected.title}
            </h2>
            <p className="text-xs text-[#D5CCB6]/85 mt-2">{selected.virtue}</p>
            <GoldDivider className="mt-5" />
          </header>

          <div className="space-y-7 max-w-2xl mx-auto">
            {selected.sections.map((sec, idx) => (
              <section key={idx} className="space-y-2">
                {sec.heading && (
                  <h3 className="font-display text-xl font-bold text-[#C9A34A] text-center">
                    {sec.heading}
                  </h3>
                )}
                <p
                  className="font-arabic-script text-[#F5EFE1] leading-[2.25] text-justify sm:text-right"
                  style={{ fontSize: `${1.3 * fontScale}rem` }}
                >
                  {sec.text}
                </p>
              </section>
            ))}
          </div>

          {selected.hasAshuraCounters && (
            <div className="mt-9 pt-7 border-t border-[#C9A34A]/25 space-y-4">
              <div className="flex flex-wrap items-center justify-center gap-3">
                <h3 className="font-display text-2xl font-bold text-[#C9A34A] text-center">
                  عدادات زيارة عاشوراء ({counterTarget} مرة)
                </h3>
                <select
                  value={counterTarget}
                  onChange={(e) =>
                    onUpdate({ ...ziyarat, ashuraTarget: Number(e.target.value) })
                  }
                  className="min-h-[36px] px-2.5 rounded-lg bg-[#071E14] border border-[#C9A34A]/40 text-xs text-[#C9A34A] tabular-nums"
                  aria-label="العدد المستهدف للعداد"
                >
                  <option value={100}>١٠٠ مرة</option>
                  <option value={40}>٤٠ مرة</option>
                  <option value={33}>٣٣ مرة</option>
                  <option value={10}>١٠ مرات</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#071E14]/75 border border-[#8B1018]/55 p-4 text-center space-y-3">
                  <p className="text-xs text-[#D5CCB6] leading-relaxed">
                    اللَّهُمَّ الْعَنْ أَوَّلَ ظَالِمٍ ظَلَمَ حَقَّ مُحَمَّدٍ وَآلِ مُحَمَّدٍ...
                  </p>
                  <button
                    type="button"
                    onClick={() => handleAshuraCount('laan')}
                    className="w-full min-h-[60px] rounded-xl bg-[#8B1018]/35 border border-[#8B1018]/80 text-[#F5EFE1] hover:bg-[#8B1018]/55 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-3"
                  >
                    <span className="font-display text-3xl text-[#C9A34A] tabular-nums">
                      {ziyarat.ashuraLaanCount}
                    </span>
                    <span className="text-xs text-[#D5CCB6]">/ {counterTarget}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdate({ ...ziyarat, ashuraLaanCount: 0 })}
                    className="text-xs text-[#D5CCB6]/75 hover:text-[#C9A34A] inline-flex items-center gap-1 cursor-pointer min-h-[36px]"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>تصفير</span>
                  </button>
                </div>

                <div className="rounded-2xl bg-[#071E14]/75 border border-[#C9A34A]/40 p-4 text-center space-y-3">
                  <p className="text-xs text-[#D5CCB6] leading-relaxed">
                    السَّلَامُ عَلَى الْحُسَيْنِ وَعَلَىٰ عَلِيِّ بْنِ الْحُسَيْنِ وَعَلَىٰ أَوْلَادِ الْحُسَيْنِ...
                  </p>
                  <button
                    type="button"
                    onClick={() => handleAshuraCount('salam')}
                    className="w-full min-h-[60px] rounded-xl bg-[#12563A]/75 border border-[#C9A34A]/65 text-[#F5EFE1] hover:bg-[#176b48] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-3"
                  >
                    <span className="font-display text-3xl text-[#C9A34A] tabular-nums">
                      {ziyarat.ashuraSalamCount}
                    </span>
                    <span className="text-xs text-[#D5CCB6]">/ {counterTarget}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdate({ ...ziyarat, ashuraSalamCount: 0 })}
                    className="text-xs text-[#D5CCB6]/75 hover:text-[#C9A34A] inline-flex items-center gap-1 cursor-pointer min-h-[36px]"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>تصفير</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#8B1018]/28 border border-[#8B1018]/65 text-[#e15c64]">
          <ScrollText className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#C9A34A] text-gold-glow">
            {roomTitle}
          </h1>
          <p className="text-sm text-[#D5CCB6] mt-1">
            أضف زياراتك ومقاطعها وعدّل النصوص والعدادات ورتّب القائمة بحرية
          </p>
        </div>
        <ManageBar
          manageMode={manageMode}
          onToggleManage={() => setManageMode((m) => !m)}
          addLabel="إضافة زيارة"
          onAdd={openAddForm}
          onRestoreDefaults={() =>
            onUpdate({
              ...ziyarat,
              items: DEFAULT_ZIYARAT_ITEMS.map((z) => ({
                ...z,
                sections: z.sections.map((s) => ({ ...s })),
              })),
            })
          }
        />
      </header>

      {editorModal}

      <div className="relative max-w-md mx-auto">
        <Search className="w-4 h-4 text-[#C9A34A]/70 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث داخل الزيارات..."
          className="w-full min-h-[44px] pr-10 pl-4 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] placeholder:text-[#D5CCB6]/50 focus:outline-none focus:border-[#C9A34A]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((item) => {
          const fullIdx = ziyarat.items.findIndex((z) => z.id === item.id);
          const isBookmarked = ziyarat.bookmarkedIds.includes(item.id);
          return (
            <div
              key={item.id}
              onClick={() => {
                if (manageMode) return;
                onUpdate({ ...ziyarat, lastReadId: item.id });
                setSelectedId(item.id);
              }}
              className={`sanctuary-card-interactive rounded-2xl p-6 text-right flex flex-col justify-between min-h-[144px] overflow-hidden ${
                manageMode ? 'cursor-default' : 'cursor-pointer'
              }`}
            >
              <CornerOrnaments size="sm" />
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="text-xs text-[#D5CCB6]/80">{item.occasion}</span>
                {isBookmarked && <Bookmark className="w-3.5 h-3.5 text-[#c93840]" fill="currentColor" />}
              </div>
              <div>
                <h3 className="font-display text-2xl font-bold text-[#C9A34A]">{item.title}</h3>
                <p className="text-xs text-[#D5CCB6] mt-1 leading-relaxed">{item.virtue}</p>
              </div>

              {manageMode && (
                <div className="mt-3 pt-3 border-t border-[#C9A34A]/20 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className="text-xs text-[#C9A34A] underline underline-offset-4 cursor-pointer"
                  >
                    قراءة
                  </button>
                  <ItemManageActions
                    compact
                    onMoveUp={() => handleMove(item.id, -1)}
                    onMoveDown={() => handleMove(item.id, 1)}
                    disableUp={fullIdx <= 0}
                    disableDown={fullIdx >= ziyarat.items.length - 1}
                    onEdit={() => openEditForm(item)}
                    onDelete={() => handleDelete(item.id)}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
