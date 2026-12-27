import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Feather,
  HeartHandshake,
  Home,
  Moon,
  ScrollText,
  SlidersHorizontal,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { AlarmItem, AppSettings, BaseeratiStore, RoomId } from './types';
import { BG_DESKTOP_IMG, BG_MOBILE_IMG } from './lib/assets';
import {
  createDefaultStore,
  exportStoreJson,
  loadStore,
  parseImportedStoreJson,
  saveStore,
} from './lib/storage';
import { playAlarmChimeOnce } from './lib/sound';
import { GreenTurbanEmblem, RoomWatermark } from './components/SanctuaryFrame';
import { SettingsDrawer } from './components/SettingsDrawer';
import { AlarmRingingModal } from './components/AlarmRingingModal';
import { HomeRoom } from './components/rooms/HomeRoom';
import { QuranRoom } from './components/rooms/QuranRoom';
import { DuasRoom } from './components/rooms/DuasRoom';
import { ZiyaratRoom } from './components/rooms/ZiyaratRoom';
import { ReflectionsRoom } from './components/rooms/ReflectionsRoom';
import { TasbihRoom } from './components/rooms/TasbihRoom';
import { QiyamRoom } from './components/rooms/QiyamRoom';

const ROOM_ICONS: Record<Exclude<RoomId, 'home'>, React.FC<{ className?: string }>> = {
  quran: BookOpen,
  duas: HeartHandshake,
  ziyarat: ScrollText,
  reflections: Feather,
  tasbih: Sparkles,
  qiyam: Moon,
};

const SHORT_LABELS: Record<Exclude<RoomId, 'home'>, string> = {
  quran: 'القرآن',
  duas: 'الأدعية',
  ziyarat: 'الزيارات',
  reflections: 'التأملات',
  tasbih: 'التسبيح',
  qiyam: 'القيام',
};

export default function App() {
  const [store, setStore] = useState<BaseeratiStore>(() => loadStore());
  const [activeRoom, setActiveRoom] = useState<RoomId>(() => {
    if (typeof window === 'undefined') return 'home';
    const param = new URLSearchParams(window.location.search).get('room') as RoomId | null;
    const valid: RoomId[] = ['home', 'quran', 'duas', 'ziyarat', 'reflections', 'tasbih', 'qiyam'];
    return param && valid.includes(param) ? param : 'home';
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [ringingAlarm, setRingingAlarm] = useState<AlarmItem | null>(null);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [bgFailed, setBgFailed] = useState(false);

  const lastFiredRef = useRef<string | null>(null);
  const snoozeTimeoutRef = useRef<number | null>(null);

  // Persist every change to localStorage immediately
  useEffect(() => {
    saveStore(store);
  }, [store]);

  // Track online/offline state for Android PWA resilience
  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const roomTitleMap = useMemo(() => {
    const map: Record<Exclude<RoomId, 'home'>, string> = {
      quran: 'القرآن الكريم',
      duas: 'الأدعية',
      ziyarat: 'الزيارات',
      reflections: 'التأملات',
      tasbih: 'التسبيح',
      qiyam: 'قيام الليل',
    };
    store.roomConfigs.forEach((rc) => {
      map[rc.id] = rc.title;
    });
    return map;
  }, [store.roomConfigs]);

  const visibleRooms = useMemo(
    () => store.roomConfigs.filter((r) => r.visible),
    [store.roomConfigs]
  );

  // Dynamic mobile bottom navigation (Home + first 5 visible rooms to fit thumb bar neatly)
  const mobileTabs = useMemo(() => {
    const tabs: { id: RoomId; label: string; icon: React.FC<{ className?: string }> }[] = [
      { id: 'home', label: 'الرئيسية', icon: Home },
    ];
    visibleRooms.slice(0, 5).forEach((rc) => {
      const compactTitle =
        rc.title.split(' ')[0]?.length <= 8 ? rc.title.split(' ')[0] : SHORT_LABELS[rc.id];
      tabs.push({
        id: rc.id,
        label: compactTitle || SHORT_LABELS[rc.id],
        icon: ROOM_ICONS[rc.id],
      });
    });
    return tabs;
  }, [visibleRooms]);

  const navigate = (room: RoomId) => {
    setActiveRoom(room);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Trigger alarm chime repeat while ringing
  useEffect(() => {
    if (!ringingAlarm) return;
    if (store.settings.soundEnabled) {
      playAlarmChimeOnce();
    }
    const id = window.setInterval(() => {
      if (store.settings.soundEnabled) {
        playAlarmChimeOnce();
      }
    }, 4500);
    return () => window.clearInterval(id);
  }, [ringingAlarm, store.settings.soundEnabled]);

  // Live local alarm clock watcher
  useEffect(() => {
    const checkAlarms = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const dayOfWeek = now.getDay();
      const minuteStamp = `${now.toDateString()}-${currentHHMM}`;

      if (lastFiredRef.current === minuteStamp) return;

      const match = store.alarms.find((a) => {
        if (!a.enabled) return false;
        if (a.time !== currentHHMM) return false;
        if (a.days.length > 0 && !a.days.includes(dayOfWeek)) return false;
        return true;
      });

      if (match) {
        lastFiredRef.current = minuteStamp;
        setRingingAlarm(match);

        if (
          store.settings.notificationsEnabled &&
          typeof Notification !== 'undefined' &&
          Notification.permission === 'granted'
        ) {
          try {
            new Notification('بصيرتي | الإمام الحسين عليه السلام', {
              body: `${match.label} (${match.time})`,
              icon: '/pwa-192x192.png',
            });
          } catch {
            // ignore notification errors
          }
        }
      }
    };

    checkAlarms();
    const timer = window.setInterval(checkAlarms, 15000);
    return () => window.clearInterval(timer);
  }, [store.alarms, store.settings.notificationsEnabled]);

  const handleDismissAlarm = () => {
    setRingingAlarm(null);
  };

  const handleSnoozeAlarm = () => {
    if (!ringingAlarm) return;
    const snoozed = ringingAlarm;
    setRingingAlarm(null);
    if (snoozeTimeoutRef.current) window.clearTimeout(snoozeTimeoutRef.current);
    snoozeTimeoutRef.current = window.setTimeout(() => {
      setRingingAlarm(snoozed);
    }, 5 * 60 * 1000);
  };

  const updateSettings = (patch: Partial<AppSettings>) => {
    setStore((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleImportBackup = (rawJson: string): boolean => {
    const parsed = parseImportedStoreJson(rawJson);
    if (!parsed) return false;
    setStore(parsed);
    saveStore(parsed);
    return true;
  };

  const handleResetAll = () => {
    const fresh = createDefaultStore();
    setStore(fresh);
    saveStore(fresh);
  };

  const activeAlarmCount = store.alarms.filter((a) => a.enabled).length;

  return (
    <div dir="rtl" className="relative min-h-[100dvh] bg-[#071E14] text-[#F5EFE1] flex flex-col">
      {/* Global Spiritual Husseini Background */}
      <div className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
        {!bgFailed && (
          <>
            <img
              src={BG_MOBILE_IMG}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setBgFailed(true)}
              className="md:hidden w-full h-full object-cover opacity-90"
            />
            <img
              src={BG_DESKTOP_IMG}
              alt=""
              referrerPolicy="no-referrer"
              onError={() => setBgFailed(true)}
              className="hidden md:block w-full h-full object-cover opacity-90"
            />
          </>
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 35%, rgba(11,48,32,0.22) 0%, rgba(7,30,20,0.58) 65%, rgba(21,21,21,0.78) 100%)',
          }}
        />
      </div>

      {/* Low-opacity centered green turban & phrase watermark inside ALL rooms */}
      {activeRoom !== 'home' && <RoomWatermark />}

      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-30 h-[52px] md:h-16 bg-[#071E14]/88 backdrop-blur-md border-b border-[#C9A34A]/28 pt-safe">
        <div className="max-w-6xl mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-4 md:gap-8">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <GreenTurbanEmblem size="xs" showHalo={false} />
            <span className="font-display text-xl md:text-2xl font-bold text-[#C9A34A] leading-none">
              بصيرتي
            </span>
          </button>

          {/* Desktop Single-Line Navigation synced with roomConfigs */}
          <nav className="hidden md:flex items-center gap-5 lg:gap-7" aria-label="التنقل الرئيسي">
            <button
              type="button"
              onClick={() => navigate('home')}
              className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeRoom === 'home' ? 'text-[#C9A34A]' : 'text-[#D5CCB6] hover:text-[#F5EFE1]'
              }`}
            >
              الرئيسية
              {activeRoom === 'home' && (
                <span className="absolute -bottom-[19px] right-0 left-0 h-[2px] bg-[#C9A34A] rounded-full" />
              )}
            </button>
            {visibleRooms.map((rc) => {
              const active = activeRoom === rc.id;
              return (
                <button
                  key={rc.id}
                  type="button"
                  onClick={() => navigate(rc.id)}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? 'text-[#C9A34A]' : 'text-[#D5CCB6] hover:text-[#F5EFE1]'
                  }`}
                >
                  {rc.title}
                  {active && (
                    <span className="absolute -bottom-[19px] right-0 left-0 h-[2px] bg-[#C9A34A] rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('reflections')}
              className="md:hidden min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#D5CCB6] hover:text-[#C9A34A] cursor-pointer"
              aria-label="التأملات"
            >
              <Feather className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="min-h-[40px] px-3 rounded-xl bg-[#0B3020]/90 border border-[#C9A34A]/40 text-[#F5EFE1] text-xs font-medium inline-flex items-center gap-1.5 hover:border-[#C9A34A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="الإعدادات والتثبيت"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#C9A34A]" />
              <span className="hidden sm:inline">الإعدادات</span>
              {activeAlarmCount > 0 && (
                <span className="hidden sm:inline text-[#C9A34A] tabular-nums">
                  ({activeAlarmCount})
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-24 md:pb-12">
        {activeRoom === 'home' && (
          <HomeRoom
            store={store}
            onNavigate={navigate}
            onUpdateRoomConfigs={(roomConfigs) => setStore((prev) => ({ ...prev, roomConfigs }))}
            onUpdateWisdom={(wisdom) => setStore((prev) => ({ ...prev, wisdom }))}
          />
        )}
        {activeRoom === 'quran' && (
          <QuranRoom
            quran={store.quran}
            roomTitle={roomTitleMap.quran}
            fontScale={store.settings.fontScale}
            onUpdate={(quran) => setStore((prev) => ({ ...prev, quran }))}
          />
        )}
        {activeRoom === 'duas' && (
          <DuasRoom
            duas={store.duas}
            roomTitle={roomTitleMap.duas}
            fontScale={store.settings.fontScale}
            onUpdate={(duas) => setStore((prev) => ({ ...prev, duas }))}
          />
        )}
        {activeRoom === 'ziyarat' && (
          <ZiyaratRoom
            ziyarat={store.ziyarat}
            roomTitle={roomTitleMap.ziyarat}
            fontScale={store.settings.fontScale}
            soundEnabled={store.settings.soundEnabled}
            vibrationEnabled={store.settings.vibrationEnabled}
            onUpdate={(ziyarat) => setStore((prev) => ({ ...prev, ziyarat }))}
          />
        )}
        {activeRoom === 'reflections' && (
          <ReflectionsRoom
            reflections={store.reflections}
            prompts={store.reflectionPrompts}
            roomTitle={roomTitleMap.reflections}
            fontScale={store.settings.fontScale}
            onUpdate={(reflections) => setStore((prev) => ({ ...prev, reflections }))}
            onUpdatePrompts={(reflectionPrompts) =>
              setStore((prev) => ({ ...prev, reflectionPrompts }))
            }
          />
        )}
        {activeRoom === 'tasbih' && (
          <TasbihRoom
            tasbih={store.tasbih}
            roomTitle={roomTitleMap.tasbih}
            soundEnabled={store.settings.soundEnabled}
            vibrationEnabled={store.settings.vibrationEnabled}
            onUpdate={(tasbih) => setStore((prev) => ({ ...prev, tasbih }))}
          />
        )}
        {activeRoom === 'qiyam' && (
          <QiyamRoom
            qiyam={store.qiyam}
            alarms={store.alarms}
            roomTitle={roomTitleMap.qiyam}
            soundEnabled={store.settings.soundEnabled}
            vibrationEnabled={store.settings.vibrationEnabled}
            onUpdateQiyam={(qiyam) => setStore((prev) => ({ ...prev, qiyam }))}
            onUpdateAlarms={(alarms) => setStore((prev) => ({ ...prev, alarms }))}
          />
        )}
      </main>

      <footer className="hidden md:block relative z-10 border-t border-[#C9A34A]/18 bg-[#071E14]/60 py-4 text-center">
        <p className="font-display text-sm text-[#C9A34A]/85">
          بصيرتي | الإمام الحسين عليه السلام · جميع الغرف والمحتويات محفوظة وقابلة للتعديل محلياً
        </p>
      </footer>

      {/* Mobile Fixed Thumb-Zone Bottom Tab Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#071E14]/94 backdrop-blur-md border-t border-[#C9A34A]/30 pb-safe"
        aria-label="التنقل السفلي"
      >
        <div
          className="grid h-[60px] items-center"
          style={{ gridTemplateColumns: `repeat(${mobileTabs.length}, minmax(0, 1fr))` }}
        >
          {mobileTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeRoom === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigate(tab.id)}
                className={`flex flex-col items-center justify-center min-h-[48px] gap-0.5 transition-colors cursor-pointer ${
                  active ? 'text-[#C9A34A]' : 'text-[#D5CCB6]/70'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium leading-none whitespace-nowrap truncate max-w-full px-1">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {!isOnline && (
        <div className="fixed bottom-20 md:bottom-5 left-4 z-40 flex items-center gap-2 rounded-xl bg-[#0B3020] border border-[#C9A34A]/50 px-3.5 py-2 text-xs text-[#F5EFE1] shadow-lg">
          <WifiOff className="w-3.5 h-3.5 text-[#C9A34A]" />
          <span>وضع عدم الاتصال · جميع بياناتك محفوظة محلياً</span>
        </div>
      )}

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={store.settings}
        onUpdateSettings={updateSettings}
        onExportBackup={() => exportStoreJson(store)}
        onImportBackup={handleImportBackup}
        onResetAll={handleResetAll}
      />

      {ringingAlarm && (
        <AlarmRingingModal
          alarm={ringingAlarm}
          onDismiss={handleDismissAlarm}
          onSnooze={handleSnoozeAlarm}
        />
      )}
    </div>
  );
}
