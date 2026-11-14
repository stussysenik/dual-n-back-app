// storage for dual n-back. Schema v2, strict validation —
// anything unexpected resets to defaults rather than misread.
// v1 saves (appearance light|dark only) migrate transparently on load;
// `auto` only ever originates from the new appearance control, never from a v1 save.
// Pure logic here; the AsyncStorage wrapper at the bottom is the only IO.
// Aborts never reach persist; blocks are written only on session completion.

export const SCHEMA_V = 2;
export const HISTORY_CAP = 12;
export const STORAGE_KEY = 'dual-n-back/save';

export type ModeKey = 'dual' | 'visual' | 'audio';
export type Appearance = 'light' | 'dark'; // resolved palettes
export type AppearanceSetting = Appearance | 'auto'; // stored
export type Voice = 'samantha' | 'daniel' | 'karen';
export const VOICES: readonly Voice[] = ['samantha', 'daniel', 'karen'];

export const ROUNDS = [10, 20, 30] as const;
export type Rounds = (typeof ROUNDS)[number];
export const WARMUP_OPTIONS = [0, 5] as const;
export type Warmup = (typeof WARMUP_OPTIONS)[number];

export interface SoundPrefs {
  on: boolean;
  volume: number; // 0.0–1.0
  rate: number;   // 0.75–1.25
  voice: Voice;
}

export interface HistoryRow {
  d: string;
  mode: ModeKey;
  n: number;
  level_to: number;
  acc_visual: number | null;
  acc_audio: number | null;
}
export interface AppState {
  v: number;
  appearance: AppearanceSetting;
  level: Record<ModeKey, number>;
  best: Record<ModeKey, number>;
  history: HistoryRow[];
  blocks: number;
  rounds: Rounds;
  warmup: Warmup;
  sound: SoundPrefs;
}

export function defaultSound(): SoundPrefs {
  return { on: true, volume: 1, rate: 1, voice: 'samantha' };
}

export function defaults(): AppState {
  return {
    v: SCHEMA_V,
    appearance: 'light',
    level: { dual: 2, visual: 2, audio: 2 },
    best: { dual: 2, visual: 2, audio: 2 },
    history: [],
    blocks: 0,
    rounds: 20,
    warmup: 5,
    sound: defaultSound(),
  };
}

const MODES: ModeKey[] = ['dual', 'visual', 'audio'];
const APPEARANCES: AppearanceSetting[] = ['light', 'dark', 'auto'];

function isPlainObject(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}

function validLevelBest(x: unknown): x is Record<ModeKey, number> {
  if (!isPlainObject(x)) return false;
  for (const m of MODES) {
    const v = x[m];
    if (typeof v !== 'number' || v < 1 || v > 9) return false;
  }
  return true;
}

function validHistory(x: unknown): x is HistoryRow[] {
  if (!Array.isArray(x)) return false;
  return x.every((r) => isPlainObject(r) && typeof r.d === 'string' && MODES.includes(r.mode as ModeKey));
}

function isValidSound(x: unknown): x is SoundPrefs {
  if (!isPlainObject(x)) return false;
  if (typeof x.on !== 'boolean') return false;
  if (typeof x.volume !== 'number' || x.volume < 0 || x.volume > 1) return false;
  if (typeof x.rate !== 'number' || x.rate < 0.75 || x.rate > 1.25) return false;
  if (typeof x.voice !== 'string' || !VOICES.includes(x.voice as Voice)) return false;
  return true;
}

// v1: appearance is light|dark only, and there is no rounds/warmup/sound.
interface V1Save {
  v: 1;
  appearance: Appearance;
  level: Record<ModeKey, number>;
  best: Record<ModeKey, number>;
  history: HistoryRow[];
  blocks: number;
}

function isValidV1(s: unknown): s is V1Save {
  if (!isPlainObject(s)) return false;
  if (s.v !== 1) return false;
  if (s.appearance !== 'light' && s.appearance !== 'dark') return false;
  if (!validLevelBest(s.level) || !validLevelBest(s.best)) return false;
  if (!validHistory(s.history) || typeof s.blocks !== 'number') return false;
  return true;
}

function isValidV2(s: unknown): s is AppState {
  if (!isPlainObject(s)) return false;
  if (s.v !== 2) return false;
  if (typeof s.appearance !== 'string' || !APPEARANCES.includes(s.appearance as AppearanceSetting)) return false;
  if (!validLevelBest(s.level) || !validLevelBest(s.best)) return false;
  if (!validHistory(s.history) || typeof s.blocks !== 'number') return false;
  if (!ROUNDS.includes(s.rounds as Rounds)) return false;
  if (!WARMUP_OPTIONS.includes(s.warmup as Warmup)) return false;
  if (!isValidSound(s.sound)) return false;
  return true;
}

export function isValidState(s: unknown): s is AppState {
  return isValidV2(s) || isValidV1(s);
}

// null/garbage/wrong-version input → defaults; v1 input migrates additively;
// valid v2 input is normalized through a copy
export function fromRaw(raw: unknown): AppState {
  if (isValidV2(raw)) {
    return {
      v: SCHEMA_V,
      appearance: raw.appearance,
      level: { ...raw.level },
      best: { ...raw.best },
      history: [...raw.history],
      blocks: raw.blocks,
      rounds: raw.rounds,
      warmup: raw.warmup,
      sound: { ...raw.sound },
    };
  }
  if (isValidV1(raw)) {
    return {
      ...defaults(), // rounds 20 · warmup 5 · sound on/samantha — the V1 behavior exactly
      appearance: raw.appearance,
      level: { ...raw.level },
      best: { ...raw.best },
      history: [...raw.history],
      blocks: raw.blocks,
    };
  }
  return defaults();
}

export function parseStored(json: string | null): AppState {
  if (json == null) return defaults();
  try {
    return fromRaw(JSON.parse(json));
  } catch {
    return defaults();
  }
}

export function recordBlock(state: AppState, block: HistoryRow): AppState {
  const history = [...state.history, block];
  const trimmed = history.length > HISTORY_CAP ? history.slice(history.length - HISTORY_CAP) : history;
  return {
    ...state,
    level: { ...state.level, [block.mode]: block.level_to },
    best: { ...state.best, [block.mode]: Math.max(state.best[block.mode] ?? 2, block.level_to) },
    history: trimmed,
    blocks: (state.blocks ?? 0) + 1,
  };
}

// reset clears training data only; every setting (appearance/rounds/warmup/sound) is kept
export function resetProgress(state: AppState): AppState {
  const d = defaults();
  return { ...state, level: d.level, best: d.best, history: [], blocks: 0 };
}

// ── IO wrappers (AsyncStorage; on web it falls back to localStorage) ──
import AsyncStorage from '@react-native-async-storage/async-storage';

export async function loadState(): Promise<AppState> {
  try {
    return parseStored(await AsyncStorage.getItem(STORAGE_KEY));
  } catch {
    return defaults();
  }
}

export async function persistState(state: AppState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, v: SCHEMA_V }));
  } catch {
    // a failed write must not crash the session; the block result is ephemeral then
  }
}
