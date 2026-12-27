import React, { useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  Eye,
  EyeOff,
  Feather,
  HeartHandshake,
  Moon,
  Plus,
  RefreshCw,
  ScrollText,
  Sparkles,
  X,
} from 'lucide-react';
import { BaseeratiStore, RoomConfig, RoomId, WisdomItem } from '../../types';
import { DEFAULT_ROOM_CONFIGS, DEFAULT_WISDOM_ITEMS, reorderArray } from '../../lib/storage';
import { CornerOrnaments, GoldDivider, GreenTurbanEmblem } from '../SanctuaryFrame';
import { ItemManageActions, ManageBar } from '../ManageBar';

interface HomeRoomProps {
  store: BaseeratiStore;
  onNavigate: (room: RoomId) => void;
  onUpdateRoomConfigs: (next: RoomConfig[]) => void;
  onUpdateWisdom: (next: WisdomItem[]) => void;
}

const ROOM_ICONS: Record<Exclude<RoomId, 'home'>, React.FC<{ className?: string }>> = {
  quran: BookOpen,
  duas: HeartHandshake,
  ziyarat: ScrollText,
  reflections: Feather,
  tasbih: Sparkles,
  qiyam: Moon,
};

export const HomeRoom: React.FC<HomeRoomProps> = ({
  store,
  onNavigate,
  onUpdateRoomConfigs,
  onUpdateWisdom,
}) => {
  const [wisdomIdx, setWisdomIdx] = useState(() =>
    store.wisdom.length > 0 ? new Date().getDate() % store.wisdom.length : 0
  );
  const [manageRooms, setManageRooms] = useState(false);

  // Room config editor
  const [editingRoomId, setEditingRoomId] = useState<Exclude<RoomId, 'home'> | null>(null);
  const [roomTitleDraft, setRoomTitleDraft] = useState('');
  const [roomSubtitleDraft, setRoomSubtitleDraft] = useState('');
  const [roomToneDraft, setRoomToneDraft] = useState<'green' | 'red'>('green');

  // Wisdom editor
  const [showWisdomManager, setShowWisdomManager] = useState(false);
  const [editingWisdomId, setEditingWisdomId] = useState<string | null>(null);
  const [wQuote, setWQuote] = useState('');
  const [wTheme, setWTheme] = useState('');

  const nextAlarm = useMemo(() => {
    const enabled = store.alarms.filter((a) => a.enabled);
    if (enabled.length === 0) return null;
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const sorted = [...enabled].sort((a, b) => {
      const [ah, am] = a.time.split(':').map(Number);
      const [bh, bm] = b.time.split(':').map(Number);
      const aDiff = (ah * 60 + am - nowMins + 1440) % 1440;
      const bDiff = (bh * 60 + bm - nowMins + 1440) % 1440;
      return aDiff - bDiff;
    });
    return sorted[0];
  }, [store.alarms]);

  const safeWisdomIdx = store.wisdom.length > 0 ? wisdomIdx % store.wisdom.length : 0;
  const currentWisdom = store.wisdom[safeWisdomIdx];

  const displayedRooms = manageRooms
    ? store.roomConfigs
    : store.roomConfigs.filter((r) => r.visible);

  const openRoomEdit = (room: RoomConfig) => {
    setEditingRoomId(room.id);
    setRoomTitleDraft(room.title);
    setRoomSubtitleDraft(room.subtitle);
    setRoomToneDraft(room.iconTone);
  };

  const saveRoomEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoomId || !roomTitleDraft.trim()) return;
    onUpdateRoomConfigs(
      store.roomConfigs.map((r) =>
        r.id === editingRoomId
          ? {
              ...r,
              title: roomTitleDraft.trim(),
              subtitle: roomSubtitleDraft.trim(),
              iconTone: roomToneDraft,
            }
          : r
      )
    );
    setEditingRoomId(null);
  };

  const toggleRoomVisible = (id: Exclude<RoomId, 'home'>) => {
    const visibleCount = store.roomConfigs.filter((r) => r.visible).length;
    const target = store.roomConfigs.find((r) => r.id === id);
    if (target?.visible && visibleCount <= 1) return; // keep at least one visible room
    onUpdateRoomConfigs(
      store.roomConfigs.map((r) => (r.id === id ? { ...r, visible: !r.visible } : r))
    );
  };

  const handleSaveWisdom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wQuote.trim()) return;
    if (editingWisdomId) {
      onUpdateWisdom(
        store.wisdom.map((w) =>
          w.id === editingWisdomId
            ? { ...w, quote: wQuote.trim(), theme: wTheme.trim() || 'البصيرة' }
            : w
        )
      );
    } else {
      onUpdateWisdom([
        ...store.wisdom,
        { id: `wisdom-${Date.now()}`, quote: wQuote.trim(), theme: wTheme.trim() || 'البصيرة' },
      ]);
    }
    setEditingWisdomId(null);
    setWQuote('');
    setWTheme('');
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Main Hero Brand Emblem */}
      <section className="relative text-center pt-2 pb-4 sm:pt-4 sm:pb-6">
        <div className="flex flex-col items-center justify-center">
          <GreenTurbanEmblem size="xl" showHalo className="mb-3" />

          <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold text-[#C9A34A] text-gold-glow tracking-normal leading-tight">
            بصيرتي
          </h1>

          <p className="font-display text-xl sm:text-2xl text-[#F5EFE1] mt-1 tracking-normal">
            الإمام الحسين عليه السلام
          </p>

          <GoldDivider className="w-full max-w-xs mt-5" />
        </div>
      </section>

      {/* Quiet Daily Overview Strip */}
      <section aria-label="ملخص اليوم" className="grid grid-cols-3 gap-2.5 sm:gap-4 max-w-3xl mx-auto">
        <button
          type="button"
          onClick={() => onNavigate('tasbih')}
          className="sanctuary-card-interactive rounded-2xl py-3.5 px-2.5 sm:px-4 text-center cursor-pointer min-h-[76px]"
        >
          <p className="text-[11px] sm:text-xs text-[#D5CCB6]">تسبيح اليوم</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#C9A34A] tabular-nums mt-0.5">
            {store.tasbih.totalToday}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('quran')}
          className="sanctuary-card-interactive rounded-2xl py-3.5 px-2.5 sm:px-4 text-center cursor-pointer min-h-[76px]"
        >
          <p className="text-[11px] sm:text-xs text-[#D5CCB6]">ورد القرآن</p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#C9A34A] tabular-nums mt-0.5">
            {store.quran.pagesReadToday}
            <span className="text-sm font-sans text-[#D5CCB6]/70"> / {store.quran.dailyPagesGoal}</span>
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('qiyam')}
          className="sanctuary-card-interactive rounded-2xl py-3.5 px-2.5 sm:px-4 text-center cursor-pointer min-h-[76px]"
        >
          <p className="text-[11px] sm:text-xs text-[#D5CCB6] flex items-center justify-center gap-1">
            <Bell className="w-3 h-3 text-[#c93840]" />
            <span>المنبّه القادم</span>
          </p>
          <p className="font-display text-xl sm:text-2xl font-bold text-[#C9A34A] tabular-nums mt-1 truncate">
            {nextAlarm ? nextAlarm.time : 'غير مفعّل'}
          </p>
        </button>
      </section>

      {/* Dynamic Spiritual Rooms Grid */}
      <section aria-label="غرف التطبيق" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#C9A34A]">
            غرف البصيرة
          </h2>
          <ManageBar
            manageMode={manageRooms}
            onToggleManage={() => {
              setManageRooms((m) => !m);
              setEditingRoomId(null);
            }}
            onRestoreDefaults={() =>
              onUpdateRoomConfigs(DEFAULT_ROOM_CONFIGS.map((r) => ({ ...r })))
            }
            restoreLabel="استعادة ترتيب الغرف"
          />
        </div>

        {editingRoomId && (
          <form onSubmit={saveRoomEdit} className="sanctuary-card rounded-2xl p-5 max-w-2xl mx-auto space-y-3 overflow-hidden">
            <CornerOrnaments size="sm" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#C9A34A]">تعديل بيانات الغرفة</h3>
              <button
                type="button"
                onClick={() => setEditingRoomId(null)}
                className="min-w-[38px] min-h-[38px] rounded-xl border border-[#C9A34A]/30 text-[#D5CCB6] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={roomTitleDraft}
                onChange={(e) => setRoomTitleDraft(e.target.value)}
                placeholder="اسم الغرفة..."
                className="min-h-[44px] px-3.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1]"
              />
              <select
                value={roomToneDraft}
                onChange={(e) => setRoomToneDraft(e.target.value as 'green' | 'red')}
                className="min-h-[44px] px-3.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1]"
              >
                <option value="green" className="bg-[#0B3020]">أيقونة خضراء ملكية</option>
                <option value="red" className="bg-[#0B3020]">أيقونة حمراء حسينية</option>
              </select>
            </div>
            <input
              type="text"
              value={roomSubtitleDraft}
              onChange={(e) => setRoomSubtitleDraft(e.target.value)}
              placeholder="وصف الغرفة..."
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/25 text-xs text-[#F5EFE1]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingRoomId(null)}
                className="min-h-[40px] px-4 rounded-xl border border-[#C9A34A]/30 text-xs text-[#D5CCB6] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-5 rounded-xl bg-[#0F4A31] border border-[#C9A34A]/70 text-xs font-medium text-[#F5EFE1] cursor-pointer"
              >
                حفظ التعديل
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {displayedRooms.map((room) => {
            const Icon = ROOM_ICONS[room.id];
            const isRed = room.iconTone === 'red';
            const fullIdx = store.roomConfigs.findIndex((r) => r.id === room.id);

            return (
              <div
                key={room.id}
                onClick={() => !manageRooms && onNavigate(room.id)}
                className={`group sanctuary-card-interactive rounded-2xl p-6 text-right flex flex-col justify-between min-h-[150px] overflow-hidden ${
                  manageRooms ? 'cursor-default' : 'cursor-pointer'
                } ${!room.visible ? 'opacity-55' : ''}`}
              >
                <CornerOrnaments size="sm" />

                <div className="flex items-start justify-between gap-3 mb-3">
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center border shrink-0 transition-colors ${
                      isRed
                        ? 'bg-[#8B1018]/28 border-[#8B1018]/65 text-[#e15c64] group-hover:bg-[#8B1018]/40'
                        : 'bg-[#124d33]/55 border-[#C9A34A]/40 text-[#5ac493] group-hover:border-[#C9A34A]/70'
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  {manageRooms ? (
                    <button
                      type="button"
                      onClick={() => toggleRoomVisible(room.id)}
                      className="min-w-[36px] min-h-[36px] rounded-xl border border-[#C9A34A]/30 text-[#D5CCB6] hover:text-[#C9A34A] flex items-center justify-center cursor-pointer"
                      aria-label={room.visible ? 'إخفاء الغرفة' : 'إظهار الغرفة'}
                    >
                      {room.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                  ) : (
                    <span className="text-xs text-[#C9A34A]/70 mt-1 group-hover:text-[#C9A34A] transition-colors">
                      دخول
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-display text-2xl font-bold text-[#C9A34A] mb-1">
                    {room.title}
                  </h3>
                  <p className="text-sm text-[#D5CCB6] leading-relaxed">{room.subtitle}</p>
                </div>

                {manageRooms && (
                  <div className="mt-3 pt-3 border-t border-[#C9A34A]/20 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate(room.id)}
                      className="text-xs text-[#C9A34A] underline underline-offset-4 cursor-pointer"
                    >
                      فتح
                    </button>
                    <ItemManageActions
                      compact
                      onMoveUp={() =>
                        onUpdateRoomConfigs(reorderArray(store.roomConfigs, fullIdx, fullIdx - 1))
                      }
                      onMoveDown={() =>
                        onUpdateRoomConfigs(reorderArray(store.roomConfigs, fullIdx, fullIdx + 1))
                      }
                      disableUp={fullIdx <= 0}
                      disableDown={fullIdx >= store.roomConfigs.length - 1}
                      onEdit={() => openRoomEdit(room)}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Daily Husseini Wisdom (Editable & Dynamic) */}
      <section aria-label="حكمة اليوم" className="max-w-3xl mx-auto space-y-4">
        <div className="sanctuary-card rounded-3xl px-6 py-7 sm:px-10 sm:py-8 text-center overflow-hidden">
          <CornerOrnaments size="md" />

          {currentWisdom ? (
            <>
              <p className="text-xs text-[#C9A34A] mb-3">
                من نور الإمام الحسين عليه السلام · {currentWisdom.theme}
              </p>

              <blockquote className="font-arabic-script text-xl sm:text-2xl text-[#F5EFE1] leading-[2.1] max-w-2xl mx-auto">
                «{currentWisdom.quote}»
              </blockquote>
            </>
          ) : (
            <p className="text-sm text-[#D5CCB6]">لا توجد حكم مضافة حالياً.</p>
          )}

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {store.wisdom.length > 1 && (
              <button
                type="button"
                onClick={() => setWisdomIdx((i) => (i + 1) % store.wisdom.length)}
                className="min-h-[42px] px-4 rounded-xl border border-[#C9A34A]/35 text-xs text-[#D5CCB6] hover:text-[#C9A34A] hover:border-[#C9A34A]/70 inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>حكمة أخرى</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowWisdomManager((s) => !s)}
              className="min-h-[42px] px-4 rounded-xl border border-[#C9A34A]/30 text-xs text-[#C9A34A] hover:border-[#C9A34A] transition-colors cursor-pointer"
            >
              {showWisdomManager ? 'إخفاء إدارة الحكم' : 'إدارة الحكم'}
            </button>
          </div>
        </div>

        {showWisdomManager && (
          <div className="sanctuary-card rounded-3xl p-5 space-y-3 overflow-hidden">
            <CornerOrnaments size="sm" />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-xl font-bold text-[#C9A34A]">إدارة الحكم اليومية</h3>
              <button
                type="button"
                onClick={() =>
                  onUpdateWisdom(DEFAULT_WISDOM_ITEMS.map((w) => ({ ...w })))
                }
                className="min-h-[36px] px-3 rounded-lg border border-[#C9A34A]/30 text-xs text-[#D5CCB6] cursor-pointer"
              >
                استعادة الافتراضي
              </button>
            </div>

            <form onSubmit={handleSaveWisdom} className="space-y-2.5">
              <input
                type="text"
                value={wTheme}
                onChange={(e) => setWTheme(e.target.value)}
                placeholder="المحور (مثل: البصيرة، الرحمة، الصبر)..."
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-xs text-[#F5EFE1]"
              />
              <textarea
                required
                rows={2}
                value={wQuote}
                onChange={(e) => setWQuote(e.target.value)}
                placeholder="اكتب حكمة أو قولاً مأثوراً..."
                className="w-full p-3.5 rounded-xl bg-[#071E14]/85 border border-[#C9A34A]/30 text-sm text-[#F5EFE1]"
              />
              <div className="flex justify-end gap-2">
                {editingWisdomId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingWisdomId(null);
                      setWQuote('');
                      setWTheme('');
                    }}
                    className="min-h-[38px] px-3 rounded-lg border border-[#C9A34A]/30 text-xs text-[#D5CCB6] cursor-pointer"
                  >
                    إلغاء التعديل
                  </button>
                )}
                <button
                  type="submit"
                  className="min-h-[38px] px-4 rounded-lg bg-[#0F4A31] border border-[#C9A34A]/65 text-xs text-[#F5EFE1] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{editingWisdomId ? 'حفظ التعديل' : 'إضافة حكمة'}</span>
                </button>
              </div>
            </form>

            <div className="space-y-2 pt-2">
              {store.wisdom.map((w) => (
                <div
                  key={w.id}
                  className="rounded-xl bg-[#071E14]/65 border border-[#C9A34A]/20 p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] text-[#C9A34A]">{w.theme}</p>
                    <p className="text-xs text-[#F5EFE1] line-clamp-2 leading-relaxed">{w.quote}</p>
                  </div>
                  <ItemManageActions
                    compact
                    onEdit={() => {
                      setEditingWisdomId(w.id);
                      setWQuote(w.quote);
                      setWTheme(w.theme);
                    }}
                    onDelete={() =>
                      onUpdateWisdom(store.wisdom.filter((item) => item.id !== w.id))
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
