import {
  BaseeratiStore,
  DuaItem,
  QiyamStep,
  ReflectionPrompt,
  RoomConfig,
  TasbihPreset,
  WisdomItem,
  WitrCounterItem,
  ZahraPhase,
} from '../types';
import { SURAHS } from '../data/quran';
import { DUAS } from '../data/duas';
import { ZIYARAT } from '../data/ziyarat';
import { DAILY_WISDOM, QIYAM_STEPS, REFLECTION_PROMPTS } from '../data/wisdom';

const STORAGE_KEY = 'baseerati_husseini_store_v2';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function reorderArray<T>(arr: T[], fromIndex: number, toIndex: number): T[] {
  if (toIndex < 0 || toIndex >= arr.length || fromIndex === toIndex) return arr;
  const copy = [...arr];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

export const DEFAULT_ROOM_CONFIGS: RoomConfig[] = [
  {
    id: 'quran',
    title: 'القرآن الكريم',
    subtitle: 'سور مختارة، آية الكرسي وورد التلاوة',
    visible: true,
    iconTone: 'green',
  },
  {
    id: 'duas',
    title: 'الأدعية',
    subtitle: 'دعاء الفرج والعهد وكميل والتوسل',
    visible: true,
    iconTone: 'red',
  },
  {
    id: 'ziyarat',
    title: 'الزيارات',
    subtitle: 'عاشوراء ووارث والأربعين مع العدادات',
    visible: true,
    iconTone: 'red',
  },
  {
    id: 'reflections',
    title: 'التأملات',
    subtitle: 'خواطر روحانية ودفتر البصيرة اليومي',
    visible: true,
    iconTone: 'green',
  },
  {
    id: 'tasbih',
    title: 'التسبيح',
    subtitle: 'تسبيحة الزهراء وسبحة رقمية هادئة',
    visible: true,
    iconTone: 'green',
  },
  {
    id: 'qiyam',
    title: 'قيام الليل',
    subtitle: 'صلاة الليل، الوتر ومنبّهات السحر',
    visible: true,
    iconTone: 'red',
  },
];

export const DEFAULT_ZAHRA_PHASES: ZahraPhase[] = [
  { label: 'اللَّهُ أَكْبَرُ', target: 34 },
  { label: 'الْحَمْدُ لِلَّهِ', target: 33 },
  { label: 'سُبْحَانَ اللَّهِ', target: 33 },
];

export const DEFAULT_TASBIH_PRESETS: TasbihPreset[] = [
  {
    id: 'salawat',
    label: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ',
    subtitle: 'الصلاة على النبي وآله',
    target: 100,
  },
  {
    id: 'ya-hussein',
    label: 'يَا حُسَيْنُ يَا أَبَا عَبْدِ اللهِ',
    subtitle: 'نداء الشوق والولاء',
    target: 100,
  },
  {
    id: 'istighfar',
    label: 'أَسْتَغْفِرُ اللهَ رَبِّي وَأَتُوبُ إِلَيْهِ',
    subtitle: 'الاستغفار اليومي',
    target: 70,
  },
  {
    id: 'hawqala',
    label: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ الْعَلِيِّ الْعَظِيمِ',
    subtitle: 'كنز من كنوز الجنة',
    target: 33,
  },
  {
    id: 'ya-wali',
    label: 'يَا مَوْلَايَ يَا صَاحِبَ الزَّمَانِ أَدْرِكْنِي',
    subtitle: 'توسل بالفرج',
    target: 40,
  },
];

export const DEFAULT_WISDOM_ITEMS: WisdomItem[] = DAILY_WISDOM.map((w, i) => ({
  id: `wisdom-${i + 1}`,
  quote: w.quote,
  theme: w.theme,
}));

export const DEFAULT_REFLECTION_PROMPTS: ReflectionPrompt[] = REFLECTION_PROMPTS.map((p, i) => ({
  id: `prompt-${i + 1}`,
  theme: p.theme,
  question: p.question,
}));

export const DEFAULT_QIYAM_STEPS: QiyamStep[] = QIYAM_STEPS.map((s) => ({ ...s }));

export const DEFAULT_WITR_COUNTERS: WitrCounterItem[] = [
  {
    id: 'believers',
    title: 'الدعاء للمؤمنين',
    subtitle: 'اللَّهُمَّ اغْفِرْ للمؤمنين والمؤمنات',
    target: 40,
    count: 0,
  },
  {
    id: 'istighfar',
    title: 'الاستغفار',
    subtitle: 'أَسْتَغْفِرُ اللهَ رَبِّي وَأَتُوبُ إِلَيْهِ',
    target: 70,
    count: 0,
  },
  {
    id: 'afw',
    title: 'العفو',
    subtitle: 'الْعَفْوَ',
    target: 300,
    count: 0,
  },
];

export const DEFAULT_SURAH_ITEMS = SURAHS.map((s) => ({ ...s, verses: [...s.verses] }));

export const DEFAULT_DUA_ITEMS: DuaItem[] = DUAS.map((d) => ({
  ...d,
  paragraphs: [...d.paragraphs],
}));

export const DEFAULT_ZIYARAT_ITEMS = ZIYARAT.map((z) => ({
  ...z,
  sections: z.sections.map((s) => ({ ...s })),
}));

export function createDefaultStore(): BaseeratiStore {
  const today = getTodayKey();
  return {
    roomConfigs: DEFAULT_ROOM_CONFIGS.map((r) => ({ ...r })),
    wisdom: DEFAULT_WISDOM_ITEMS.map((w) => ({ ...w })),
    reflectionPrompts: DEFAULT_REFLECTION_PROMPTS.map((p) => ({ ...p })),
    quran: {
      items: DEFAULT_SURAH_ITEMS.map((s) => ({ ...s, verses: [...s.verses] })),
      lastSurahId: 'fatiha',
      completedSurahIds: [],
      dailyPagesGoal: 4,
      pagesReadToday: 0,
      lastDate: today,
      bookmarkedSurahIds: ['fatiha', 'ayat-kursi'],
    },
    duas: {
      items: DEFAULT_DUA_ITEMS.map((d) => ({ ...d, paragraphs: [...d.paragraphs] })),
      bookmarkedIds: ['faraj', 'ahd'],
      readCounts: {},
    },
    ziyarat: {
      items: DEFAULT_ZIYARAT_ITEMS.map((z) => ({
        ...z,
        sections: z.sections.map((s) => ({ ...s })),
      })),
      bookmarkedIds: ['ashura', 'warith'],
      ashuraLaanCount: 0,
      ashuraSalamCount: 0,
      ashuraTarget: 100,
      lastReadId: 'ashura',
    },
    reflections: [
      {
        id: 'seed-1',
        title: 'الثبات على البصيرة',
        theme: 'البصيرة',
        content:
          'علّمنا الإمام الحسين عليه السلام أن البصيرة ليست كثرة المعلومات، بل وضوح الحق في القلب والثبات عليه وإن قلّ الناصر.',
        createdAt: new Date().toISOString(),
        pinned: true,
      },
    ],
    tasbih: {
      activePresetId: 'salawat',
      isZahraMode: true,
      zahraPhase: 0,
      zahraPhases: DEFAULT_ZAHRA_PHASES.map((z) => ({ ...z })),
      count: 0,
      totalToday: 0,
      totalLifetime: 0,
      lastDate: today,
      roundsCompleted: 0,
      presets: DEFAULT_TASBIH_PRESETS.map((p) => ({ ...p })),
    },
    qiyam: {
      date: today,
      steps: DEFAULT_QIYAM_STEPS.map((s) => ({ ...s })),
      stepsCompleted: [],
      witrCounters: DEFAULT_WITR_COUNTERS.map((c) => ({ ...c })),
    },
    alarms: [
      {
        id: 'alarm-qiyam',
        label: 'صلاة قيام الليل',
        time: '03:30',
        enabled: false,
        days: [],
        category: 'qiyam',
        note: 'الوقت المبارك للسحر والمناجاة',
      },
      {
        id: 'alarm-fajr',
        label: 'صلاة الفجر ودعاء العهد',
        time: '04:45',
        enabled: false,
        days: [],
        category: 'fajr',
        note: 'تجديد العهد مع إمام الزمان بعد الفجر',
      },
      {
        id: 'alarm-ashura',
        label: 'زيارة عاشوراء اليومية',
        time: '08:00',
        enabled: false,
        days: [],
        category: 'ashura',
        note: 'السلام على الحسين وعلى علي بن الحسين',
      },
    ],
    settings: {
      fontScale: 1.05,
      soundEnabled: true,
      vibrationEnabled: true,
      notificationsEnabled: false,
      readingFocus: false,
    },
  };
}

export function normalizeStore(parsed: Partial<BaseeratiStore>): BaseeratiStore {
  const fallback = createDefaultStore();
  const today = getTodayKey();

  // Migrate old duas.customDuas seamlessly into duas.items
  let duaItems: DuaItem[] =
    Array.isArray(parsed.duas?.items)
      ? parsed.duas!.items
      : [...fallback.duas.items];

  if (!Array.isArray(parsed.duas?.items) && Array.isArray(parsed.duas?.customDuas) && parsed.duas!.customDuas.length > 0) {
    const migrated: DuaItem[] = parsed.duas!.customDuas.map((c) => ({
      id: c.id,
      title: c.title,
      category: c.category || 'أدعيتي',
      source: 'دعاء خاص محفوظ محلياً',
      virtue: 'مناجاة شخصية مضافة في جهازك.',
      paragraphs: c.text.split('\n').filter((line) => line.trim().length > 0),
      isCustom: true,
    }));
    duaItems = [...migrated, ...duaItems];
  }

  // Migrate legacy Qiyam counters seamlessly
  let witrCounters: WitrCounterItem[] =
    Array.isArray(parsed.qiyam?.witrCounters)
      ? parsed.qiyam!.witrCounters
      : fallback.qiyam.witrCounters.map((c) => {
          if (c.id === 'believers') return { ...c, count: parsed.qiyam?.believersCount ?? 0 };
          if (c.id === 'istighfar') return { ...c, count: parsed.qiyam?.istighfarCount ?? 0 };
          if (c.id === 'afw') return { ...c, count: parsed.qiyam?.afwCount ?? 0 };
          return c;
        });

  const merged: BaseeratiStore = {
    roomConfigs:
      Array.isArray(parsed.roomConfigs) && parsed.roomConfigs.length > 0
        ? parsed.roomConfigs
        : fallback.roomConfigs,
    wisdom: Array.isArray(parsed.wisdom) ? parsed.wisdom : fallback.wisdom,
    reflectionPrompts: Array.isArray(parsed.reflectionPrompts)
      ? parsed.reflectionPrompts
      : fallback.reflectionPrompts,
    quran: {
      ...fallback.quran,
      ...(parsed.quran || {}),
      items: Array.isArray(parsed.quran?.items) ? parsed.quran!.items : fallback.quran.items,
    },
    duas: {
      bookmarkedIds: Array.isArray(parsed.duas?.bookmarkedIds)
        ? parsed.duas!.bookmarkedIds
        : fallback.duas.bookmarkedIds,
      readCounts: parsed.duas?.readCounts || {},
      items: duaItems,
    },
    ziyarat: {
      ...fallback.ziyarat,
      ...(parsed.ziyarat || {}),
      items: Array.isArray(parsed.ziyarat?.items) ? parsed.ziyarat!.items : fallback.ziyarat.items,
      ashuraTarget:
        typeof parsed.ziyarat?.ashuraTarget === 'number' && parsed.ziyarat.ashuraTarget > 0
          ? parsed.ziyarat.ashuraTarget
          : 100,
    },
    reflections: Array.isArray(parsed.reflections) ? parsed.reflections : fallback.reflections,
    tasbih: {
      ...fallback.tasbih,
      ...(parsed.tasbih || {}),
      zahraPhases:
        Array.isArray(parsed.tasbih?.zahraPhases) && parsed.tasbih!.zahraPhases.length > 0
          ? parsed.tasbih!.zahraPhases
          : fallback.tasbih.zahraPhases,
      presets:
        Array.isArray(parsed.tasbih?.presets) && parsed.tasbih!.presets.length > 0
          ? parsed.tasbih!.presets
          : fallback.tasbih.presets,
    },
    qiyam: {
      date: parsed.qiyam?.date || today,
      steps: Array.isArray(parsed.qiyam?.steps) ? parsed.qiyam!.steps : fallback.qiyam.steps,
      stepsCompleted: Array.isArray(parsed.qiyam?.stepsCompleted)
        ? parsed.qiyam!.stepsCompleted
        : [],
      witrCounters,
    },
    alarms: Array.isArray(parsed.alarms) ? parsed.alarms : fallback.alarms,
    settings: { ...fallback.settings, ...(parsed.settings || {}) },
  };

  if (merged.tasbih.zahraPhase >= merged.tasbih.zahraPhases.length) {
    merged.tasbih.zahraPhase = 0;
  }

  // Daily resets (while keeping user's custom structure/steps/counters intact!)
  if (merged.tasbih.lastDate !== today) {
    merged.tasbih.totalToday = 0;
    merged.tasbih.lastDate = today;
  }
  if (merged.quran.lastDate !== today) {
    merged.quran.pagesReadToday = 0;
    merged.quran.lastDate = today;
  }
  if (merged.qiyam.date !== today) {
    merged.qiyam = {
      ...merged.qiyam,
      date: today,
      stepsCompleted: [],
      witrCounters: merged.qiyam.witrCounters.map((c) => ({ ...c, count: 0 })),
    };
  }

  return merged;
}

export function loadStore(): BaseeratiStore {
  const fallback = createDefaultStore();
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<BaseeratiStore>;
    return normalizeStore(parsed);
  } catch {
    return fallback;
  }
}

export function saveStore(store: BaseeratiStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function exportStoreJson(store: BaseeratiStore): void {
  const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `baseerati-backup-${getTodayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseImportedStoreJson(raw: string): BaseeratiStore | null {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return normalizeStore(parsed as Partial<BaseeratiStore>);
  } catch {
    return null;
  }
}
