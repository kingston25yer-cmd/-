import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  ChevronRight,
  HeartHandshake,
  Pencil,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { DuaItem, DuasProgress } from '../../types';
import { DEFAULT_DUA_ITEMS, reorderArray } from '../../lib/storage';
import { CornerOrnaments, GoldDivider } from '../SanctuaryFrame';
import { ItemManageActions, ManageBar } from '../ManageBar';

interface DuasRoomProps {
  duas: DuasProgress;
  roomTitle: string;
  fontScale: number;
  onUpdate: (next: DuasProgress) => void;
}

const BASE_CATEGORIES = ['صباحية', 'مسائية', 'أيام الأسبوع', 'توسل', 'مناجاة', 'أدعيتي'];

export const DuasRoom: React.FC<DuasRoomProps> = ({ duas, roomTitle, fontScale, onUpdate }) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [category, setCategory] = useState<string>('الكل');
  const [query, setQuery] = useState('');
  const [manageMode, setManageMode] = useState(false);

  // Editor state
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('أدعيتي');
  const [formSource, setFormSource] = useState('');
  const [formVirtue, setFormVirtue] = useState('');
  const [formText, setFormText] = useState('');

  const availableCategories = useMemo(() => {
    const customCats = Array.from(new Set(duas.items.map((d) => d.category)));
    const merged = Array.from(new Set([...BASE_CATEGORIES, ...customCats]));
    return ['الكل', 'المفضلة', ...merged];
  }, [duas.items]);

  const filtered = useMemo(() => {
    const q = query.trim();
    return duas.items.filter((item) => {
      if (category === 'المفضلة' && !duas.bookmarkedIds.includes(item.id)) return false;
      if (category !== 'الكل' && category !== 'المفضلة' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.includes(q) ||
        item.virtue.includes(q) ||
        item.source.includes(q) ||
        item.paragraphs.some((p) => p.includes(q))
      );
    });
  }, [duas.items, category, query, duas.bookmarkedIds]);

  const selected = duas.items.find((item) => item.id === selectedId);

  const toggleBookmark = (id: string) => {
    const exists = duas.bookmarkedIds.includes(id);
    const nextIds = exists
      ? duas.bookmarkedIds.filter((x) => x !== id)
      : [...duas.bookmarkedIds, id];
    onUpdate({ ...duas, bookmarkedIds: nextIds });
  };

  const incrementRead = (id: string) => {
    const count = (duas.readCounts[id] || 0) + 1;
    onUpdate({ ...duas, readCounts: { ...duas.readCounts, [id]: count } });
  };

  const resetRead = (id: string) => {
    onUpdate({ ...duas, readCounts: { ...duas.readCounts, [id]: 0 } });
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormTitle('');
    setFormCategory('أدعيتي');
    setFormSource('دعاء محفوظ محلياً');
    setFormVirtue('');
    setFormText('');
    setShowEditor(true);
  };

  const openEditForm = (item: DuaItem) => {
    setEditingId(item.id);
    setFormTitle(item.title);
    setFormCategory(item.category);
    setFormSource(item.source);
    setFormVirtue(item.virtue);
    setFormText(item.paragraphs.join('\n\n'));
    setShowEditor(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const paragraphs = formText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    if (!formTitle.trim() || paragraphs.length === 0) return;

    const payload: DuaItem = {
      id: editingId || `dua-${Date.now()}`,
      title: formTitle.trim(),
      category: formCategory.trim() || 'أدعيتي',
      source: formSource.trim() || 'دعاء محفوظ محلياً',
      virtue: formVirtue.trim() || 'مناجاة ودعاء.',
      paragraphs,
      isCustom: editingId ? duas.items.find((d) => d.id === editingId)?.isCustom : true,
    };

    if (editingId) {
      onUpdate({
        ...duas,
        items: duas.items.map((item) => (item.id === editingId ? payload : item)),
      });
    } else {
      onUpdate({
        ...duas,
        items: [payload, ...duas.items],
      });
    }

    setShowEditor(false);
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    onUpdate({
      ...duas,
      items: duas.items.filter((d) => d.id !== id),
      bookmarkedIds: duas.bookmarkedIds.filter((b) => b !== id),
    });
    if (selectedId === id) setSelectedId(null);
  };

  const handleMove = (id: string, delta: -1 | 1) => {
    const idx = duas.items.findIndex((d) => d.id === id);
    if (idx < 0) return;
    onUpdate({ ...duas, items: reorderArray(duas.items, idx, idx + delta) });
  };

  const editorModal = showEditor && (
    <form
      onSubmit={handleSave}
      className="sanctuary-card rounded-3xl p-5 sm:p-6 max-w-2xl mx-auto space-y-3.5 overflow-hidden"
    >
      <CornerOrnaments size="sm" />
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl font-bold text-[#C9A34A]">
          {editingId ? 'تعديل الدعاء' : 'إضافة دعاء أو مناجاة جديدة'}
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
        placeholder="عنوان الدعاء..."
        className="w-full min-h-[46px] px-4 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          value={formCategory}
          onChange={(e) => setFormCategory(e.target.value)}
          list="dua-categories-list"
          placeholder="التصنيف (صباحية، توسل، أدعيتي...)"
          className="min-h-[44px] px-3.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
        />
        <datalist id="dua-categories-list">
          {BASE_CATEGORIES.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>

        <input
          type="text"
          value={formSource}
          onChange={(e) => setFormSource(e.target.value)}
          placeholder="المصدر (اختياري)..."
          className="min-h-[44px] px-3.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
        />
      </div>

      <input
        type="text"
        value={formVirtue}
        onChange={(e) => setFormVirtue(e.target.value)}
        placeholder="فضل الدعاء أو وقته (اختياري)..."
        className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/25 text-xs text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
      />

      <div>
        <label className="block text-xs text-[#D5CCB6] mb-1">نص الدعاء (فقرة في كل سطر)</label>
        <textarea
          required
          rows={6}
          value={formText}
          onChange={(e) => setFormText(e.target.value)}
          placeholder="اكتب نص الدعاء هنا..."
          className="w-full p-4 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] font-arabic-script leading-[1.95] focus:outline-none focus:border-[#C9A34A]"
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
          حفظ الدعاء
        </button>
      </div>
    </form>
  );

  if (selected) {
    const isBookmarked = duas.bookmarkedIds.includes(selected.id);
    const readCount = duas.readCounts[selected.id] || 0;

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
            <span>الأدعية</span>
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
              <span>{isBookmarked ? 'مفضّل' : 'حفظ'}</span>
            </button>
          </div>
        </div>

        {editorModal}

        <article className="sanctuary-card rounded-3xl px-6 py-8 sm:px-10 sm:py-10 overflow-hidden">
          <CornerOrnaments size="md" />
          <header className="text-center mb-6">
            <p className="text-xs text-[#D5CCB6] mb-1">
              {selected.category} · {selected.source}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#C9A34A] text-gold-glow">
              {selected.title}
            </h2>
            <p className="text-xs text-[#D5CCB6]/85 mt-2 max-w-xl mx-auto">{selected.virtue}</p>
            <GoldDivider className="mt-5" />
          </header>

          <div
            className="font-arabic-script text-[#F5EFE1] space-y-6 leading-[2.25] text-justify sm:text-right max-w-2xl mx-auto"
            style={{ fontSize: `${1.32 * fontScale}rem` }}
          >
            {selected.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          <GoldDivider className="mt-8 mb-5" />

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => incrementRead(selected.id)}
              className="min-h-[46px] px-6 rounded-xl bg-[#0F4A31] border border-[#C9A34A]/65 text-[#F5EFE1] text-sm font-medium hover:bg-[#145d3e] transition-colors cursor-pointer"
            >
              سجّل إتمام القراءة ({readCount})
            </button>
            {readCount > 0 && (
              <button
                type="button"
                onClick={() => resetRead(selected.id)}
                className="min-h-[46px] px-4 rounded-xl border border-[#C9A34A]/30 text-xs text-[#D5CCB6] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>تصفير العد</span>
              </button>
            )}
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#8B1018]/28 border border-[#8B1018]/65 text-[#e15c64]">
          <HeartHandshake className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#C9A34A] text-gold-glow">
            {roomTitle}
          </h1>
          <p className="text-sm text-[#D5CCB6] mt-1">
            تحكّم كامل بجميع الأدعية: أضف، عدّل، صنّف، رتّب أو احذف بحرية
          </p>
        </div>
        <ManageBar
          manageMode={manageMode}
          onToggleManage={() => setManageMode((m) => !m)}
          addLabel="إضافة دعاء"
          onAdd={openAddForm}
          onRestoreDefaults={() =>
            onUpdate({
              ...duas,
              items: DEFAULT_DUA_ITEMS.map((d) => ({ ...d, paragraphs: [...d.paragraphs] })),
            })
          }
        />
      </header>

      {editorModal}

      {/* Search + Category Filter */}
      <div className="space-y-3">
        <div className="relative max-w-md mx-auto">
          <Search className="w-4 h-4 text-[#C9A34A]/70 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث داخل الأدعية..."
            className="w-full min-h-[44px] pr-10 pl-4 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] placeholder:text-[#D5CCB6]/50 focus:outline-none focus:border-[#C9A34A]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {availableCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#0F4A31] border-[#C9A34A]/65 text-[#C9A34A]'
                  : 'bg-[#071E14]/75 border-[#C9A34A]/25 text-[#D5CCB6] hover:text-[#F5EFE1]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="sanctuary-card rounded-2xl p-8 text-center max-w-md mx-auto">
          <p className="text-sm text-[#D5CCB6]">لا توجد أدعية في هذا التصنيف حالياً.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const fullIdx = duas.items.findIndex((d) => d.id === item.id);
            const isBookmarked = duas.bookmarkedIds.includes(item.id);
            const count = duas.readCounts[item.id] || 0;
            return (
              <div
                key={item.id}
                onClick={() => !manageMode && setSelectedId(item.id)}
                className={`sanctuary-card-interactive rounded-2xl p-5 text-right flex flex-col justify-between min-h-[144px] overflow-hidden ${
                  manageMode ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                <CornerOrnaments size="sm" />
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-xs text-[#D5CCB6]/80">
                    {item.category} · {item.source}
                  </span>
                  {isBookmarked && <Bookmark className="w-3.5 h-3.5 text-[#c93840]" fill="currentColor" />}
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#C9A34A] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#D5CCB6] mt-1 line-clamp-2 leading-relaxed">
                    {item.virtue}
                    {count > 0 ? ` · قُرئ ${count} مرة` : ''}
                  </p>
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
                      disableDown={fullIdx >= duas.items.length - 1}
                      onEdit={() => openEditForm(item)}
                      onDelete={() => handleDelete(item.id)}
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
