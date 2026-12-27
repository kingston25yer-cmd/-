export type RoomId =
  | 'home'
  | 'quran'
  | 'duas'
  | 'ziyarat'
  | 'reflections'
  | 'tasbih'
  | 'qiyam';

export type AlarmCategory = 'qiyam' | 'fajr' | 'ahd' | 'ashura' | 'quran' | 'custom';

export interface AlarmItem {
  id: string;
  label: string;
  time: string; // HH:MM (24h)
  enabled: boolean;
  days: number[]; // 0 = Sun ... 6 = Sat (empty = every day)
  category: AlarmCategory;
  note?: string;
}

export interface RoomConfig {
  id: Exclude<RoomId, 'home'>;
  title: string;
  subtitle: string;
  visible: boolean;
  iconTone: 'green' | 'red';
}

export interface WisdomItem {
  id: string;
  quote: string;
  theme: string;
}

export interface ReflectionPrompt {
  id: string;
  theme: ReflectionTheme;
  question: string;
}

export interface ReflectionEntry {
  id: string;
  title: string;
  theme: ReflectionTheme;
  content: string;
  createdAt: string; // ISO date string
  pinned?: boolean;
}

export type ReflectionTheme =
  | 'البصيرة'
  | 'الصبر'
  | 'الإيثار'
  | 'الكرامة'
  | 'الرحمة'
  | 'الدعاء';

export interface CustomDua {
  id: string;
  title: string;
  category: string;
  text: string;
  createdAt: string;
}

export interface TasbihPreset {
  id: string;
  label: string;
  target: number;
  subtitle?: string;
  isCustom?: boolean;
}

export interface ZahraPhase {
  label: string;
  target: number;
}

export interface TasbihState {
  activePresetId: string;
  isZahraMode: boolean;
  zahraPhase: number;
  zahraPhases: ZahraPhase[];
  count: number;
  totalToday: number;
  totalLifetime: number;
  lastDate: string; // YYYY-MM-DD
  roundsCompleted: number;
  presets: TasbihPreset[];
}

export interface SurahData {
  id: string;
  number: number;
  name: string;
  revelationType: 'مكية' | 'مدنية';
  ayahCount: number;
  subtitle: string;
  bismillah: boolean;
  verses: string[];
  excerptNote?: string;
}

export interface QuranProgress {
  items: SurahData[];
  lastSurahId: string;
  completedSurahIds: string[];
  dailyPagesGoal: number;
  pagesReadToday: number;
  lastDate: string;
  bookmarkedSurahIds: string[];
}

export interface DuaItem {
  id: string;
  title: string;
  category: string;
  source: string;
  virtue: string;
  paragraphs: string[];
  isCustom?: boolean;
}

export interface DuasProgress {
  items: DuaItem[];
  bookmarkedIds: string[];
  readCounts: Record<string, number>;
  customDuas?: CustomDua[]; // kept optional for backwards migration
}

export interface ZiyaratSection {
  heading?: string;
  text: string;
}

export interface ZiyaratItem {
  id: string;
  title: string;
  occasion: string;
  source: string;
  virtue: string;
  hasAshuraCounters?: boolean;
  sections: ZiyaratSection[];
}

export interface ZiyaratProgress {
  items: ZiyaratItem[];
  bookmarkedIds: string[];
  ashuraLaanCount: number;
  ashuraSalamCount: number;
  ashuraTarget: number;
  lastReadId: string | null;
}

export interface QiyamStep {
  id: string;
  title: string;
  rakahs: string;
  description: string;
}

export interface WitrCounterItem {
  id: string;
  title: string;
  subtitle: string;
  target: number;
  count: number;
}

export interface QiyamChecklistState {
  date: string;
  steps: QiyamStep[];
  stepsCompleted: string[];
  witrCounters: WitrCounterItem[];
  // Legacy fields retained for smooth migration
  believersCount?: number;
  istighfarCount?: number;
  afwCount?: number;
}

export interface AppSettings {
  fontScale: number; // 0.9 to 1.45
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  notificationsEnabled: boolean;
  readingFocus: boolean;
}

export interface BaseeratiStore {
  roomConfigs: RoomConfig[];
  wisdom: WisdomItem[];
  reflectionPrompts: ReflectionPrompt[];
  quran: QuranProgress;
  duas: DuasProgress;
  ziyarat: ZiyaratProgress;
  reflections: ReflectionEntry[];
  tasbih: TasbihState;
  qiyam: QiyamChecklistState;
  alarms: AlarmItem[];
  settings: AppSettings;
}
