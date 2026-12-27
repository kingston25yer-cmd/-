import React, { useMemo, useState } from 'react';
import {
  Feather,
  Pin,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { ReflectionEntry, ReflectionPrompt, ReflectionTheme } from '../../types';
import { DEFAULT_REFLECTION_PROMPTS, reorderArray } from '../../lib/storage';
import { CornerOrnaments, GoldDivider } from '../SanctuaryFrame';
import { ItemManageActions, ManageBar } from '../ManageBar';

interface ReflectionsRoomProps {
  reflections: ReflectionEntry[];
  prompts: ReflectionPrompt[];
  roomTitle: string;
  fontScale: number;
  onUpdate: (next: ReflectionEntry[]) => void;
  onUpdatePrompts: (next: ReflectionPrompt[]) => void;
}

const THEMES: ReflectionTheme[] = ['البصيرة', 'الصبر', 'الإيثار', 'الكرامة', 'الرحمة', 'الدعاء'];

export const ReflectionsRoom: React.FC<ReflectionsRoomProps> = ({
  reflections,
  prompts,
  roomTitle,
  fontScale,
  onUpdate,
  onUpdatePrompts,
}) => {
  const [filterTheme, setFilterTheme] = useState<'الكل' | ReflectionTheme>('الكل');
  const [query, setQuery] = useState('');
  const [manageMode, setManageMode] = useState(false);

  // Entry editor
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [theme, setTheme] = useState<ReflectionTheme>('البصيرة');
  const [content, setContent] = useState('');

  // Prompt manager
  const [promptIdx, setPromptIdx] = useState(0);
  const [showPromptEditor, setShowPromptEditor] = useState(false);
  const [editingPromptId, setEditingPromptId] = useState<string | null>(null);
  const [promptTheme, setPromptTheme] = useState<ReflectionTheme>('البصيرة');
  const [promptQuestion, setPromptQuestion] = useState('');

  const safePromptIdx = prompts.length > 0 ? promptIdx % prompts.length : 0;
  const activePrompt = prompts[safePromptIdx];

  const filtered = useMemo(() => {
    const q = query.trim();
    const list = reflections.filter((r) => {
      if (filterTheme !== 'الكل' && r.theme !== filterTheme) return false;
      if (!q) return true;
      return r.title.includes(q) || r.content.includes(q) || r.theme.includes(q);
    });
    return [...list].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  }, [reflections, filterTheme, query]);

  const startNewFromPrompt = () => {
    if (!activePrompt) return;
    setEditingId(null);
    setTheme(activePrompt.theme);
    setTitle(`تأمل في ${activePrompt.theme}`);
    setContent('');
    setShowEditor(true);
  };

  const startEdit = (entry: ReflectionEntry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setTheme(entry.theme);
    setContent(entry.content);
    setShowEditor(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    if (editingId) {
      onUpdate(
        reflections.map((item) =>
          item.id === editingId
            ? { ...item, title: title.trim(), theme, content: content.trim() }
            : item
        )
      );
    } else {
      const next: ReflectionEntry = {
        id: `ref-${Date.now()}`,
        title: title.trim(),
        theme,
        content: content.trim(),
        createdAt: new Date().toISOString(),
      };
      onUpdate([next, ...reflections]);
    }

    setTitle('');
    setContent('');
    setEditingId(null);
    setShowEditor(false);
  };

  const handleDelete = (id: string) => {
    onUpdate(reflections.filter((r) => r.id !== id));
  };

  const togglePin = (id: string) => {
    onUpdate(reflections.map((r) => (r.id === id ? { ...r, pinned: !r.pinned } : r)));
  };

  const handleMoveEntry = (id: string, delta: -1 | 1) => {
    const idx = reflections.findIndex((r) => r.id === id);
    if (idx < 0) return;
    onUpdate(reorderArray(reflections, idx, idx + delta));
  };

  const openAddPrompt = () => {
    setEditingPromptId(null);
    setPromptTheme('البصيرة');
    setPromptQuestion('');
    setShowPromptEditor(true);
  };

  const openEditPrompt = (p: ReflectionPrompt) => {
    setEditingPromptId(p.id);
    setPromptTheme(p.theme);
    setPromptQuestion(p.question);
    setShowPromptEditor(true);
  };

  const handleSavePrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptQuestion.trim()) return;
    if (editingPromptId) {
      onUpdatePrompts(
        prompts.map((p) =>
          p.id === editingPromptId ? { ...p, theme: promptTheme, question: promptQuestion.trim() } : p
        )
      );
    } else {
      onUpdatePrompts([
        ...prompts,
        { id: `prompt-${Date.now()}`, theme: promptTheme, question: promptQuestion.trim() },
      ]);
    }
    setShowPromptEditor(false);
    setEditingPromptId(null);
  };

  const handleDeletePrompt = (id: string) => {
    onUpdatePrompts(prompts.filter((p) => p.id !== id));
  };

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('ar-IQ', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(new Date(iso));
    } catch {
      return iso.slice(0, 10);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <header className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#124d33]/55 border border-[#C9A34A]/45 text-[#5ac493]">
          <Feather className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#C9A34A] text-gold-glow">
            {roomTitle}
          </h1>
          <p className="text-sm text-[#D5CCB6] mt-1">
            أدر تأملاتك وأسئلة التفكر اليومية مع التثبيت والبحث والترتيب الحر
          </p>
        </div>
        <ManageBar
          manageMode={manageMode}
          onToggleManage={() => setManageMode((m) => !m)}
          addLabel="تأمل جديد"
          onAdd={() => {
            setEditingId(null);
            setTitle('');
            setContent('');
            setShowEditor(true);
          }}
          onRestoreDefaults={() =>
            onUpdatePrompts(DEFAULT_REFLECTION_PROMPTS.map((p) => ({ ...p })))
          }
          restoreLabel="استعادة الأسئلة الافتراضية"
        />
      </header>

      {/* Daily Prompt Card */}
      {activePrompt && (
        <section className="sanctuary-card rounded-3xl p-6 text-center overflow-hidden">
          <CornerOrnaments size="md" />
          <p className="text-xs text-[#C9A34A] mb-2">
            سؤال التأمل اليومي · {activePrompt.theme} ({safePromptIdx + 1} / {prompts.length})
          </p>
          <p
            className="font-arabic-script text-[#F5EFE1] max-w-xl mx-auto leading-[1.95]"
            style={{ fontSize: `${1.25 * Math.min(fontScale, 1.2)}rem` }}
          >
            {activePrompt.question}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={startNewFromPrompt}
              className="min-h-[44px] px-5 rounded-xl bg-[#0F4A31] border border-[#C9A34A]/65 text-[#F5EFE1] text-sm font-medium inline-flex items-center gap-2 hover:bg-[#145d3e] cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#C9A34A]" />
              <span>دوّن تأملاً حوله</span>
            </button>
            {prompts.length > 1 && (
              <button
                type="button"
                onClick={() => setPromptIdx((i) => (i + 1) % prompts.length)}
                className="min-h-[44px] px-4 rounded-xl border border-[#C9A34A]/35 text-[#D5CCB6] text-xs hover:text-[#C9A34A] cursor-pointer"
              >
                سؤال آخر
              </button>
            )}
            {manageMode && (
              <button
                type="button"
                onClick={openAddPrompt}
                className="min-h-[44px] px-4 rounded-xl bg-[#8B1018]/30 border border-[#C9A34A]/45 text-[#F5EFE1] text-xs cursor-pointer"
              >
                إضافة سؤال تأمل
              </button>
            )}
          </div>
        </section>
      )}

      {/* Prompts Management Panel when Manage Mode is ON */}
      {manageMode && (
        <section className="sanctuary-card rounded-3xl p-5 space-y-3 overflow-hidden">
          <CornerOrnaments size="sm" />
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#C9A34A]">إدارة أسئلة التأمل</h2>
            <button
              type="button"
              onClick={openAddPrompt}
              className="min-h-[38px] px-3 rounded-xl bg-[#0F4A31] border border-[#C9A34A]/55 text-xs text-[#F5EFE1] inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة سؤال</span>
            </button>
          </div>

          {showPromptEditor && (
            <form onSubmit={handleSavePrompt} className="rounded-2xl bg-[#071E14]/80 border border-[#C9A34A]/35 p-3.5 space-y-2.5">
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={promptTheme}
                  onChange={(e) => setPromptTheme(e.target.value as ReflectionTheme)}
                  className="sm:w-36 min-h-[42px] px-3 rounded-xl bg-[#0B3020] border border-[#C9A34A]/30 text-xs text-[#F5EFE1]"
                >
                  {THEMES.map((t) => (
                    <option key={t} value={t} className="bg-[#0B3020]">{t}</option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={promptQuestion}
                  onChange={(e) => setPromptQuestion(e.target.value)}
                  placeholder="اكتب سؤال التأمل..."
                  className="flex-1 min-h-[42px] px-3.5 rounded-xl bg-[#0B3020] border border-[#C9A34A]/30 text-xs text-[#F5EFE1]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPromptEditor(false)}
                  className="min-h-[36px] px-3 rounded-lg border border-[#C9A34A]/30 text-xs text-[#D5CCB6] cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="min-h-[36px] px-4 rounded-lg bg-[#0F4A31] border border-[#C9A34A]/65 text-xs text-[#F5EFE1] cursor-pointer"
                >
                  حفظ السؤال
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2">
            {prompts.map((p) => (
              <div
                key={p.id}
                className="rounded-xl bg-[#071E14]/65 border border-[#C9A34A]/20 p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <span className="text-[11px] text-[#C9A34A]">{p.theme}</span>
                  <p className="text-xs text-[#F5EFE1] leading-relaxed">{p.question}</p>
                </div>
                <ItemManageActions
                  compact
                  onEdit={() => openEditPrompt(p)}
                  onDelete={() => handleDeletePrompt(p.id)}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Entry Editor */}
      {showEditor && (
        <form onSubmit={handleSave} className="sanctuary-card rounded-3xl p-6 space-y-4 overflow-hidden">
          <CornerOrnaments size="sm" />
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[#C9A34A]">
              {editingId ? 'تعديل التأمل' : 'تأمل جديد'}
            </h2>
            <button
              type="button"
              onClick={() => setShowEditor(false)}
              className="min-w-[42px] min-h-[42px] rounded-xl border border-[#C9A34A]/30 text-[#D5CCB6] flex items-center justify-center cursor-pointer"
              aria-label="إغلاق"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="عنوان التأمل..."
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
            />

            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as ReflectionTheme)}
              className="w-full min-h-[46px] px-4 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A]"
            >
              {THEMES.map((t) => (
                <option key={t} value={t} className="bg-[#0B3020] text-[#F5EFE1]">
                  {t}
                </option>
              ))}
            </select>
          </div>

          <textarea
            required
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="اكتب خاطرتك الروحانية بهدوء وصدق..."
            className="w-full p-4 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] focus:outline-none focus:border-[#C9A34A] leading-relaxed"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowEditor(false)}
              className="min-h-[44px] px-4 rounded-xl border border-[#C9A34A]/30 text-xs text-[#D5CCB6] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-xl bg-[#0F4A31] border border-[#C9A34A]/70 text-sm font-medium text-[#F5EFE1] cursor-pointer"
            >
              حفظ في الدفتر
            </button>
          </div>
        </form>
      )}

      {/* Search + Filter */}
      <div className="space-y-3">
        <div className="relative max-w-md mx-auto">
          <Search className="w-4 h-4 text-[#C9A34A]/70 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث داخل تأملاتك..."
            className="w-full min-h-[44px] pr-10 pl-4 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1] placeholder:text-[#D5CCB6]/50 focus:outline-none focus:border-[#C9A34A]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(['الكل', ...THEMES] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterTheme(t)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                filterTheme === t
                  ? 'bg-[#0F4A31] border-[#C9A34A]/65 text-[#C9A34A]'
                  : 'bg-[#071E14]/75 border-[#C9A34A]/25 text-[#D5CCB6]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Entries */}
      {filtered.length === 0 ? (
        <div className="sanctuary-card rounded-2xl p-8 text-center">
          <p className="text-sm text-[#D5CCB6]">لا توجد تأملات مطابقة حالياً.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((entry) => {
            const rawIdx = reflections.findIndex((r) => r.id === entry.id);
            return (
              <article key={entry.id} className="sanctuary-card rounded-2xl p-6 overflow-hidden">
                <CornerOrnaments size="sm" />
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <p className="text-xs text-[#D5CCB6]/80 mb-0.5">
                      {entry.pinned ? 'مثبّت · ' : ''}
                      {entry.theme} · {formatDate(entry.createdAt)}
                    </p>
                    <h3 className="font-display text-2xl font-bold text-[#C9A34A]">{entry.title}</h3>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => togglePin(entry.id)}
                      className={`min-w-[38px] min-h-[38px] rounded-xl border flex items-center justify-center cursor-pointer ${
                        entry.pinned
                          ? 'bg-[#C9A34A]/20 border-[#C9A34A] text-[#C9A34A]'
                          : 'border-[#C9A34A]/25 text-[#D5CCB6] hover:text-[#C9A34A]'
                      }`}
                      aria-label={entry.pinned ? 'إلغاء التثبيت' : 'تثبيت التأمل'}
                    >
                      <Pin className="w-3.5 h-3.5" fill={entry.pinned ? 'currentColor' : 'none'} />
                    </button>
                    <ItemManageActions
                      compact
                      onMoveUp={manageMode ? () => handleMoveEntry(entry.id, -1) : undefined}
                      onMoveDown={manageMode ? () => handleMoveEntry(entry.id, 1) : undefined}
                      disableUp={rawIdx <= 0}
                      disableDown={rawIdx >= reflections.length - 1}
                      onEdit={() => startEdit(entry)}
                      onDelete={() => handleDelete(entry.id)}
                    />
                  </div>
                </div>
                <GoldDivider className="my-3" />
                <p
                  className="text-[#F5EFE1] leading-[1.9] whitespace-pre-line"
                  style={{ fontSize: `${0.98 * fontScale}rem` }}
                >
                  {entry.content}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
