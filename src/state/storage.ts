// storage for dual n-back. Schema v1, strict validation —
// anything unexpected resets to defaults rather than misread.
// Pure logic here; the AsyncStorage wrapper at the bottom is the only IO.
// Aborts never reach persist; blocks are written only on session completion.

export const SCHEMA_V = 1;
export const HISTORY_CAP = 12;
export const STORAGE_KEY = 'dual-n-back/save';

export type ModeKey = 'dual' | 'visual' | 'audio';
export type Appearance = 'light' | 'dark';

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
  appearance: Appearance;
  level: Record<ModeKey, number>;
  best: Record<ModeKey, number>;
  history: HistoryRow[];
  blocks: number;
}

export function defaults(): AppState {
  return {
    v: SCHEMA_V,
    appearance: 'light',
    level: { dual: 2, visual: 2, audio: 2 },
    best: { dual: 2, visual: 2, audio: 2 },
    history: [],
    blocks: 0,
  };
}

const MODES: ModeKey[] = ['dual', 'visual', 'audio'];

function isPlainObject(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}

export function isValidState(s: unknown): s is AppState {
  if (!isPlainObject(s)) return false;
  if (s.v !== SCHEMA_V) return false;
  if (s.appearance !== 'light' && s.appearance !== 'dark') return false;
  const level = s.level;
  const best = s.best;
  if (!isPlainObject(level) || !isPlainObject(best)) return false;
  for (const m of MODES) {
    const lv = level[m];
    const bt = best[m];
    if (typeof lv !== 'number' || typeof bt !== 'number') return false;
    if (lv < 1 || lv > 9 || bt < 1 || bt > 9) return false;
  }
  if (!Array.isArray(s.history) || typeof s.blocks !== 'number') return false;
  return true;
}

// null/garbage/wrong-version input → defaults; valid input is normalized through a copy
export function fromRaw(raw: unknown): AppState {
  if (!isValidState(raw)) return defaults();
  const d = defaults();
  return {
    v: SCHEMA_V,
    appearance: (raw as AppState).appearance,
    level: { ...(raw as AppState).level },
    best: { ...(raw as AppState).best },
    history: [...(raw as AppState).history],
    blocks: (raw as AppState).blocks ?? d.blocks,
  };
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
