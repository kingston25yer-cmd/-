import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Minus,
  Pencil,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { QuranProgress, SurahData } from '../../types';
import { DEFAULT_SURAH_ITEMS, reorderArray } from '../../lib/storage';
import { CornerOrnaments, GoldDivider } from '../SanctuaryFrame';
import { ItemManageActions, ManageBar } from '../ManageBar';

interface QuranRoomProps {
  quran: QuranProgress;
  roomTitle: string;
  fontScale: number;
  onUpdate: (next: QuranProgress) => void;
}

type FilterMode = 'all' | 'bookmarked' | 'completed';

export const QuranRoom: React.FC<QuranRoomProps> = ({ quran, roomTitle, fontScale, onUpdate }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [manageMode, setManageMode] = useState(false);

  // Editor state for adding/editing Surahs or Quran excerpts
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formNumber, setFormNumber] = useState('1');
  const [formType, setFormType] = useState<'مكية' | 'مدنية'>('مكية');
  const [formSubtitle, setFormSubtitle] = useState('');
  const [formBismillah, setFormBismillah] = useState(true);
  const [formNote, setFormNote] = useState('');
  const [formVerses, setFormVerses] = useState('');

  // Editable goal
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(quran.dailyPagesGoal));

  const selectedSurah: SurahData | undefined = quran.items.find((s) => s.id === selectedId);

  const filteredSurahs = useMemo(() => {
    const q = query.trim();
    return quran.items.filter((s) => {
      if (filter === 'bookmarked' && !quran.bookmarkedSurahIds.includes(s.id)) return false;
      if (filter === 'completed' && !quran.completedSurahIds.includes(s.id)) return false;
      if (!q) return true;
      return s.name.includes(q) || s.subtitle.includes(q) || s.verses.some((v) => v.includes(q));
    });
  }, [quran.items, query, filter, quran.bookmarkedSurahIds, quran.completedSurahIds]);

  const toggleBookmark = (id: string) => {
    const exists = quran.bookmarkedSurahIds.includes(id);
    const nextIds = exists
      ? quran.bookmarkedSurahIds.filter((x) => x !== id)
      : [...quran.bookmarkedSurahIds, id];
    onUpdate({ ...quran, bookmarkedSurahIds: nextIds });
  };

  const toggleCompleted = (id: string) => {
    const exists = quran.completedSurahIds.includes(id);
    const nextIds = exists
      ? quran.completedSurahIds.filter((x) => x !== id)
      : [...quran.completedSurahIds, id];
    onUpdate({ ...quran, completedSurahIds: nextIds });
  };

  const openSurah = (id: string) => {
    setSelectedId(id);
    onUpdate({ ...quran, lastSurahId: id });
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormName('');
    setFormNumber(String(quran.items.length + 1));
    setFormType('مكية');
    setFormSubtitle('');
    setFormBismillah(true);
    setFormNote('');
    setFormVerses('');
    setShowEditor(true);
  };

  const openEditForm = (s: SurahData) => {
    setEditingId(s.id);
    setFormName(s.name);
    setFormNumber(String(s.number));
    setFormType(s.revelationType);
    setFormSubtitle(s.subtitle);
    setFormBismillah(s.bismillah);
    setFormNote(s.excerptNote || '');
    setFormVerses(s.verses.join('\n'));
    setShowEditor(true);
  };

  const handleSaveSurah = (e: React.FormEvent) => {
    e.preventDefault();
    const verses = formVerses
      .split('\n')
      .map((v) => v.trim())
      .filter(Boolean);
    if (!formName.trim() || verses.length === 0) return;

    const payload: SurahData = {
      id: editingId || `surah-${Date.now()}`,
      number: Math.max(1, parseInt(formNumber, 10) || 1),
      name: formName.trim(),
      revelationType: formType,
      ayahCount: verses.length,
      subtitle: formSubtitle.trim() || 'مقطع قرآني مبارك',
      bismillah: formBismillah,
      excerptNote: formNote.trim() || undefined,
      verses,
    };

    if (editingId) {
      onUpdate({
        ...quran,
        items: quran.items.map((item) => (item.id === editingId ? payload : item)),
      });
    } else {
      onUpdate({
        ...quran,
        items: [payload, ...quran.items],
      });
    }
    setShowEditor(false);
    setEditingId(null);
  };

  const handleDeleteSurah = (id: string) => {
    onUpdate({
      ...quran,
      items: quran.items.filter((item) => item.id !== id),
      bookmarkedSurahIds: quran.bookmarkedSurahIds.filter((x) => x !== id),
      completedSurahIds: quran.completedSurahIds.filter((x) => x !== id),
      lastSurahId: quran.lastSurahId === id ? '' : quran.lastSurahId,
    });
    if (selectedId === id) setSelectedId(null);
  };

  const handleMove = (id: string, delta: -1 | 1) => {
    const idx = quran.items.findIndex((i) => i.id === id);
    if (idx < 0) return;
    onUpdate({ ...quran, items: reorderArray(quran.items, idx, idx + delta) });
  };

  const handleSaveGoal = () => {
    const val = Math.max(1, Math.min(604, parseInt(goalDraft, 10) || 4));
    onUpdate({ ...quran, dailyPagesGoal: val });
    setEditingGoal(false);
  };

  const editorModal = showEditor && (
    <form
      onSubmit={handleSaveSurah}
      className="sanctuary-card rounded-3xl p-5 sm:p-6 max-w-2xl mx-auto space-y-3.5 overflow-hidden"
    >
      <CornerOrnaments size="sm" />
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl font-bold text-[#C9A34A]">
          {editingId ? 'تعديل السورة أو المقطع' : 'إضافة سورة أو مقطع قرآني'}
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          type="text"
          required
          value={formName}
          onChange={(e) => setFormName(e.target.value)}
          placeholder="اسم السورة أو المقطع..."
          className="sm:col-span-2 min-h-[44px] px-3.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
        />
        <input
          type="number"
          min="1"
          max="114"
          value={formNumber}
          onChange={(e) => setFormNumber(e.target.value)}
          placeholder="الرقم"
          className="min-h-[44px] px-3.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] tabular-nums focus:outline-none focus:border-[#C9A34A]"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          value={formSubtitle}
          onChange={(e) => setFormSubtitle(e.target.value)}
          placeholder="وصف مختصر..."
          className="min-h-[44px] px-3.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
        />
        <div className="flex items-center gap-2">
          <select
            value={formType}
            onChange={(e) => setFormType(e.target.value as 'مكية' | 'مدنية')}
            className="flex-1 min-h-[44px] px-3 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
          >
            <option value="مكية" className="bg-[#0B3020]">مكية</option>
            <option value="مدنية" className="bg-[#0B3020]">مدنية</option>
          </select>
          <button
            type="button"
            onClick={() => setFormBismillah((b) => !b)}
            className={`min-h-[44px] px-3 rounded-xl border text-xs whitespace-nowrap cursor-pointer ${
              formBismillah
                ? 'bg-[#0F4A31] border-[#C9A34A]/65 text-[#C9A34A]'
                : 'bg-[#071E14]/75 border-[#C9A34A]/25 text-[#D5CCB6]'
            }`}
          >
            {formBismillah ? 'مع البسملة' : 'بلا بسملة'}
          </button>
        </div>
      </div>

      <input
        type="text"
        value={formNote}
        onChange={(e) => setFormNote(e.target.value)}
        placeholder="ملاحظة أو فضل التلاوة (اختياري)..."
        className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/25 text-xs text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
      />

      <div>
        <label className="block text-xs text-[#D5CCB6] mb-1">
          الآيات الكريمة (آية في كل سطر)
        </label>
        <textarea
          required
          rows={6}
          value={formVerses}
          onChange={(e) => setFormVerses(e.target.value)}
          placeholder="اكتب أو الصق كل آية في سطر مستقل..."
          className="w-full p-4 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] font-arabic-script leading-[2] focus:outline-none focus:border-[#C9A34A]"
        />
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
          حفظ التغييرات
        </button>
      </div>
    </form>
  );

  if (selectedSurah) {
    const isBookmarked = quran.bookmarkedSurahIds.includes(selectedSurah.id);
    const isCompleted = quran.completedSurahIds.includes(selectedSurah.id);

    return (
      <div className="space-y-5 max-w-3xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              setShowEditor(false);
            }}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#0B3020]/85 border border-[#C9A34A]/35 text-[#F5EFE1] text-sm flex items-center gap-1.5 hover:border-[#C9A34A] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 text-[#C9A34A]" />
            <span>السور</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openEditForm(selectedSurah)}
              className="min-h-[44px] px-3 rounded-xl border border-[#C9A34A]/40 bg-[#0B3020]/80 text-[#C9A34A] text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">تعديل</span>
            </button>

            <button
              type="button"
              onClick={() => toggleBookmark(selectedSurah.id)}
              className={`min-h-[44px] min-w-[44px] px-3 rounded-xl border text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
                isBookmarked
                  ? 'bg-[#8B1018]/35 border-[#8B1018]/80 text-[#F5EFE1]'
                  : 'bg-[#0B3020]/80 border-[#C9A34A]/35 text-[#D5CCB6] hover:border-[#C9A34A]'
              }`}
              aria-label="حفظ في المفضلة"
            >
              <Bookmark className="w-4 h-4" fill={isBookmarked ? 'currentColor' : 'none'} />
              <span className="hidden sm:inline">{isBookmarked ? 'محفوظة' : 'حفظ'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleCompleted(selectedSurah.id)}
              className={`min-h-[44px] px-3 rounded-xl border text-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
                isCompleted
                  ? 'bg-[#12563A]/85 border-[#C9A34A] text-[#F5EFE1]'
                  : 'bg-[#0B3020]/80 border-[#C9A34A]/35 text-[#D5CCB6] hover:border-[#C9A34A]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-[#C9A34A]" />
              <span>{isCompleted ? 'مكتملة' : 'تمت القراءة'}</span>
            </button>
          </div>
        </div>

        {editorModal}

        <article className="sanctuary-card rounded-3xl px-6 py-8 sm:px-10 sm:py-10 overflow-hidden">
          <CornerOrnaments size="md" />

          <header className="text-center mb-6">
            <p className="text-xs text-[#D5CCB6] mb-1">
              {selectedSurah.revelationType} · {selectedSurah.ayahCount} آيات
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#C9A34A] text-gold-glow">
              {selectedSurah.name}
            </h2>
            {selectedSurah.excerptNote && (
              <p className="text-xs text-[#D5CCB6]/85 mt-2">{selectedSurah.excerptNote}</p>
            )}
            <GoldDivider className="mt-5" />
          </header>

          {selectedSurah.bismillah && (
            <p
              className="font-arabic-script text-center text-[#DFC278] mb-6"
              style={{ fontSize: `${1.35 * fontScale}rem` }}
            >
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
          )}

          <div
            className="font-arabic-script text-center text-[#F5EFE1] space-y-5 leading-[2.35]"
            style={{ fontSize: `${1.4 * fontScale}rem` }}
          >
            {selectedSurah.verses.map((verse, idx) => (
              <p key={idx} className="max-w-2xl mx-auto">
                {verse}{' '}
                <span className="inline-flex items-center justify-center w-7 h-7 mx-1 text-xs font-sans tabular-nums text-[#C9A34A] border border-[#C9A34A]/50 rounded-full align-middle">
                  {idx + 1}
                </span>
              </p>
            ))}
          </div>

          <GoldDivider className="mt-8 mb-4" />
          <p className="font-display text-center text-[#C9A34A]/90 text-lg">
            صَدَقَ اللَّهُ الْعَلِيُّ الْعَظِيمُ
          </p>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#124d33]/55 border border-[#C9A34A]/45 text-[#5ac493]">
          <BookOpen className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#C9A34A] text-gold-glow">
            {roomTitle}
          </h1>
          <p className="text-sm text-[#D5CCB6] mt-1">
            أضف السور والمقاطع التي تقرأها وعدّلها ورتّبها مع متابعة وردك اليومي
          </p>
        </div>
        <ManageBar
          manageMode={manageMode}
          onToggleManage={() => setManageMode((m) => !m)}
          addLabel="إضافة سورة / مقطع"
          onAdd={openAddForm}
          onRestoreDefaults={() =>
            onUpdate({
              ...quran,
              items: DEFAULT_SURAH_ITEMS.map((s) => ({ ...s, verses: [...s.verses] })),
            })
          }
        />
      </header>

      {editorModal}

      {/* Daily Reading Goal Tracker */}
      <section className="sanctuary-card rounded-2xl p-5 max-w-3xl mx-auto overflow-hidden">
        <CornerOrnaments size="sm" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl font-bold text-[#C9A34A]">الورد اليومي</h2>
              <button
                type="button"
                onClick={() => {
                  setGoalDraft(String(quran.dailyPagesGoal));
                  setEditingGoal((v) => !v);
                }}
                className="text-xs text-[#D5CCB6]/80 hover:text-[#C9A34A] inline-flex items-center gap-1 cursor-pointer min-h-[32px]"
              >
                <Pencil className="w-3 h-3" />
                <span>تعديل الهدف</span>
              </button>
            </div>
            {editingGoal ? (
              <div className="flex items-center gap-2 mt-1.5">
                <input
                  type="number"
                  min="1"
                  max="604"
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  className="w-20 min-h-[38px] px-2.5 rounded-lg bg-[#071E14] border border-[#C9A34A]/50 text-sm text-[#F5EFE1] tabular-nums"
                />
                <button
                  type="button"
                  onClick={handleSaveGoal}
                  className="min-h-[38px] px-3 rounded-lg bg-[#0F4A31] border border-[#C9A34A]/65 text-xs text-[#F5EFE1] cursor-pointer"
                >
                  حفظ
                </button>
              </div>
            ) : (
              <p className="text-xs text-[#D5CCB6] mt-0.5">
                صفحات مقروءة اليوم: {quran.pagesReadToday} من أصل {quran.dailyPagesGoal} صفحات
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdate({ ...quran, pagesReadToday: Math.max(0, quran.pagesReadToday - 1) })
              }
              className="min-w-[44px] min-h-[44px] rounded-xl border border-[#C9A34A]/35 bg-[#071E14]/70 text-[#F5EFE1] flex items-center justify-center hover:border-[#C9A34A] cursor-pointer"
              aria-label="إنقاص صفحة"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-display text-2xl text-[#C9A34A] tabular-nums min-w-[3.2rem] text-center">
              {quran.pagesReadToday}
            </span>
            <button
              type="button"
              onClick={() => onUpdate({ ...quran, pagesReadToday: quran.pagesReadToday + 1 })}
              className="min-w-[44px] min-h-[44px] rounded-xl border border-[#C9A34A]/55 bg-[#12563A]/80 text-[#F5EFE1] flex items-center justify-center hover:bg-[#176b48] cursor-pointer"
              aria-label="إضافة صفحة"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="mt-3.5 h-1.5 w-full rounded-full bg-[#071E14] overflow-hidden">
          <div
            className="h-full bg-gradient-to-l from-[#C9A34A] to-[#2e8b61] transition-all duration-300"
            style={{
              width: `${Math.min(100, (quran.pagesReadToday / Math.max(1, quran.dailyPagesGoal)) * 100)}%`,
            }}
          />
        </div>
      </section>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3 max-w-3xl mx-auto">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#C9A34A]/70 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن سورة أو آية..."
            className="w-full min-h-[46px] pr-10 pl-4 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] placeholder:text-[#D5CCB6]/50 focus:outline-none focus:border-[#C9A34A]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/25 shrink-0">
          {([
            { id: 'all', label: 'الكل' },
            { id: 'bookmarked', label: 'المحفوظة' },
            { id: 'completed', label: 'المكتملة' },
          ] as { id: FilterMode; label: string }[]).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                filter === t.id
                  ? 'bg-[#0F4A31] text-[#C9A34A] border border-[#C9A34A]/45'
                  : 'text-[#D5CCB6] hover:text-[#F5EFE1]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Surahs Grid */}
      {filteredSurahs.length === 0 ? (
        <div className="sanctuary-card rounded-2xl p-8 text-center max-w-md mx-auto">
          <p className="text-sm text-[#D5CCB6]">لا توجد سور مطابقة حالياً.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSurahs.map((surah) => {
            const fullIdx = quran.items.findIndex((i) => i.id === surah.id);
            const isBookmarked = quran.bookmarkedSurahIds.includes(surah.id);
            const isCompleted = quran.completedSurahIds.includes(surah.id);
            const isLast = quran.lastSurahId === surah.id;

            return (
              <div
                key={surah.id}
                onClick={() => !manageMode && openSurah(surah.id)}
                className={`sanctuary-card-interactive rounded-2xl p-5 text-right flex flex-col justify-between min-h-[132px] overflow-hidden ${
                  manageMode ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                <CornerOrnaments size="sm" />
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-xs text-[#D5CCB6]/80 tabular-nums">
                    {surah.number} · {surah.revelationType} · {surah.ayahCount} آيات
                  </span>
                  <div className="flex items-center gap-1.5">
                    {isBookmarked && <Bookmark className="w-3.5 h-3.5 text-[#c93840]" fill="currentColor" />}
                    {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 text-[#5ac493]" />}
                  </div>
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#C9A34A]">{surah.name}</h3>
                  <p className="text-xs text-[#D5CCB6] mt-0.5 leading-relaxed">
                    {surah.subtitle}
                    {isLast ? ' · آخر قراءة' : ''}
                  </p>
                </div>

                {manageMode && (
                  <div className="mt-3 pt-3 border-t border-[#C9A34A]/20 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openSurah(surah.id)}
                      className="text-xs text-[#C9A34A] underline underline-offset-4 cursor-pointer"
                    >
                      قراءة
                    </button>
                    <ItemManageActions
                      compact
                      onMoveUp={() => handleMove(surah.id, -1)}
                      onMoveDown={() => handleMove(surah.id, 1)}
                      disableUp={fullIdx <= 0}
                      disableDown={fullIdx >= quran.items.length - 1}
                      onEdit={() => openEditForm(surah)}
                      onDelete={() => handleDeleteSurah(surah.id)}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
