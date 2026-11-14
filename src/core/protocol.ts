// dual n-back protocol core. Pure TypeScript, no platform APIs —
// seeded LCG stream generation, scoring, adaptation.
// Port of the frozen Defold attempt's modules/core.lua (same LCG constants and
// the same generation order, so seeded blocks are reproducible identically).

export const WARMUP = 5;
export const SCORED_COUNT = 20;
export const SCORED_START = WARMUP;
export const TRIALS = WARMUP + SCORED_COUNT;
// Protocol-touching, owner-approved 2026-11-14: rounds 10/20/30, warmup 0/5.
// Default config (warmup 5, scored 20) reproduces V1 exactly.
export interface SessionLength { warmup: number; scored: number }
export const DEFAULT_LENGTH: SessionLength = { warmup: WARMUP, scored: SCORED_COUNT };
export const LETTERS = ['C', 'H', 'K', 'L', 'Q', 'R', 'S', 'T'] as const;
export type Mode = 'dual' | 'visual' | 'audio';
export type Letter = (typeof LETTERS)[number];

const MOD = 4294967296; // 2^32
const offset = (n: number) => ((n % MOD) + MOD) % MOD;

export interface Rng { state: number }
// doubles are exact here: 1664525*state + 1013904223 < 2^53
const lcgStepExact = (s: number) => (1664525 * s + 1013904223) % MOD;
const rngNext = (r: Rng) => { r.state = lcgStepExact(r.state); return r.state / MOD; };
const rngInt = (r: Rng, upper: number) => Math.floor(rngNext(r) * upper) + 1;

export interface Stream { symbols: number[]; domain: number; forced: number }
export interface Generated {
  mode: Mode;
  level: number;
  seed: number;
  warmup: number;
  scored: number;
  total: number;
  visual: Stream;
  audio: Stream;
}

// K match positions chosen from the scored region (index >= max(warmup, level)),
// drawn with a dedicated rng so the two streams stay reproducible.
function pickMatches(dRng: Rng, fromIndex: number, targetCount: number, total: number): Set<number> {
  const candidates: number[] = [];
  for (let i = fromIndex; i < total; i++) candidates.push(i);
  const kMax = Math.min(targetCount, candidates.length);
  for (let k = 0; k < kMax; k++) {
    const j = k + rngInt(dRng, candidates.length - k) - 1;
    [candidates[k], candidates[j]] = [candidates[j], candidates[k]];
  }
  return new Set(candidates.slice(0, kMax));
}

const MAX_REDRAWS = 8;

function buildStream(
  kind: 'visual' | 'audio', seed: number, level: number, dRng: Rng, length: SessionLength,
): Stream {
  const total = length.warmup + length.scored;
  const domain = kind === 'visual' ? 9 : LETTERS.length;
  // 25% nominal match rate, re-derived per scored length; identical to V1 at 20 (5 matches)
  const target = Math.max(2, Math.floor(0.25 * length.scored + 0.5));
  const chosen = pickMatches(dRng, Math.max(length.warmup, level), target, total);
  const rng: Rng = { state: offset(seed) };
  const symbols: number[] = [];
  let forced = 0;
  for (let i = 0; i < total; i++) {
    let sym: number | undefined;
    if (chosen.has(i) && i - level >= 0) {
      sym = symbols[i - level]; // designation overrides the draw
    } else {
      for (let attempt = 1; attempt <= MAX_REDRAWS + 1; attempt++) {
        sym = rngInt(rng, domain);
        if (!(i - level >= 0 && sym === symbols[i - level])) break;
        if (attempt > MAX_REDRAWS) forced += 1; // eight redraws lost: the match stands, counted
      }
    }
    symbols[i] = sym!;
  }
  return { symbols, domain, forced };
}

export function generate(
  seed: number, mode: Mode, level = 2, length: Partial<SessionLength> = {},
): Generated {
  const warmup = length.warmup ?? DEFAULT_LENGTH.warmup;
  const scored = length.scored ?? DEFAULT_LENGTH.scored;
  const cfg: SessionLength = { warmup, scored };
  const dRng: Rng = { state: offset(seed + 0x5bd1e995) };
  const visual = buildStream('visual', seed, level, dRng, cfg);
  const audio = buildStream('audio', offset(seed + 0x9e3779b9), level, dRng, cfg);
  return { mode, level, seed, warmup, scored, total: warmup + scored, visual, audio };
}

export interface Trial {
  index: number;
  visual: number;
  audio: Letter;
  isMatchVisual: boolean;
  isMatchAudio: boolean;
  warmup: boolean;
}

export function trialAt(gen: Generated, index: number): Trial {
  const level = gen.level;
  const isV = index - level >= 0 && gen.visual.symbols[index] === gen.visual.symbols[index - level];
  const isA = index - level >= 0 && gen.audio.symbols[index] === gen.audio.symbols[index - level];
  return {
    index,
    visual: gen.visual.symbols[index],
    audio: LETTERS[gen.audio.symbols[index] - 1],
    isMatchVisual: isV,
    isMatchAudio: isA,
    warmup: index < gen.warmup,
  };
}

export interface Press { audio: boolean; visual: boolean }
export interface SessionState {
  mode: Mode;
  level: number;
  seed: number;
  gen: Generated;
  pressed: Map<number, Press>;
  aborted: boolean;
}

export function newSession(
  mode: Mode, level: number, seed?: number, length: Partial<SessionLength> = {},
): SessionState {
  const s = seed ?? Math.floor(Date.now() / 1000 + Math.random() * 1000);
  return { mode, level, seed: s, gen: generate(s, mode, level, length), pressed: new Map(), aborted: false };
}

export function scoreTrial(state: SessionState, index: number, pressed: Partial<Press>): void {
  state.pressed.set(index, { audio: !!pressed?.audio, visual: !!pressed?.visual });
}

export interface ModalityStats { hits: number; misses: number; fa: number; cr: number; accuracy: number }
export interface Finalized {
  visual?: ModalityStats;
  audio?: ModalityStats;
  combined: number;
}

const MODALITIES = ['visual', 'audio'] as const;

function isMatch(gen: Generated, m: 'visual' | 'audio', index: number): boolean {
  const s = gen[m].symbols;
  return index - gen.level >= 0 && s[index] === s[index - gen.level];
}

export function finalize(state: SessionState): Finalized {
  const result: Finalized = { combined: 0 };
  let combinedSum = 0;
  let combinedCount = 0;
  for (const m of MODALITIES) {
    const judged = state.mode === 'dual' || state.mode === m;
    if (!judged) continue;
    let hits = 0, misses = 0, fa = 0, cr = 0;
    for (let i = state.gen.warmup; i < state.gen.total; i++) {
      const match = isMatch(state.gen, m, i);
      const p = state.pressed.get(i)?.[m] ?? false;
      if (match && p) hits += 1;
      else if (match) misses += 1;
      else if (p) fa += 1;
      else cr += 1;
    }
    result[m] = { hits, misses, fa, cr, accuracy: (hits + cr) / state.gen.scored };
    combinedSum += result[m]!.accuracy;
    combinedCount += 1;
  }
  result.combined = combinedCount > 0 ? combinedSum / combinedCount : 0;
  return result;
}

export type AdaptDecision = 'up' | 'down' | 'hold';

// both modalities >= 0.8 → up; either <= 0.5 → down; else hold (dual).
// single modes judge on their one modality.
export function adapt(accVisual: number, accAudio: number, mode: Mode): AdaptDecision {
  if (mode === 'visual') return accVisual >= 0.8 ? 'up' : accVisual <= 0.5 ? 'down' : 'hold';
  if (mode === 'audio') return accAudio >= 0.8 ? 'up' : accAudio <= 0.5 ? 'down' : 'hold';
  if (accVisual <= 0.5 || accAudio <= 0.5) return 'down';
  if (accVisual >= 0.8 && accAudio >= 0.8) return 'up';
  return 'hold';
}

export function levelDelta(result: Finalized, current: number, mode: Mode): number {
  const accV = result.visual?.accuracy ?? 0;
  const accA = result.audio?.accuracy ?? 0;
  const decision = adapt(accV, accA, mode);
  const delta = decision === 'up' ? 1 : decision === 'down' ? -1 : 0;
  return Math.min(9, Math.max(1, current + delta));
}
