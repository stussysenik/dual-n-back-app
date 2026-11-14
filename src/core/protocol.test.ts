// protocol core tests — vitest. Port of tests/core_test.lua (luajit, 13 green).
// Run: npx vitest run
import { describe, expect, it } from 'vitest';
import {
  TRIALS, WARMUP, SCORED_START,
  generate, trialAt, newSession, scoreTrial, finalize, adapt, levelDelta,
} from './protocol';

const matchCount = (gen: ReturnType<typeof generate>, modality: 'visual' | 'audio') => {
  let n = 0;
  for (let i = gen.warmup; i < gen.total; i++) {
    const t = trialAt(gen, i);
    if (modality === 'visual' ? t.isMatchVisual : t.isMatchAudio) n++;
  }
  return n;
};

describe('generation', () => {
  it('is reproducible under the same seed', () => {
    const a = generate(1234, 'dual', 2);
    const b = generate(1234, 'dual', 2);
    for (let i = 0; i < TRIALS; i++) {
      const ta = trialAt(a, i);
      const tb = trialAt(b, i);
      expect(ta.visual).toBe(tb.visual);
      expect(ta.audio).toBe(tb.audio);
      expect(ta.isMatchVisual).toBe(tb.isMatchVisual);
      expect(ta.isMatchAudio).toBe(tb.isMatchAudio);
    }
  });

  it('produces different sequences under different seeds', () => {
    const a = generate(1, 'dual', 2);
    const b = generate(2, 'dual', 2);
    let same = 0;
    for (let i = 0; i < TRIALS; i++) {
      const ta = trialAt(a, i);
      const tb = trialAt(b, i);
      if (ta.visual === tb.visual && ta.audio === tb.audio) same++;
    }
    expect(same).toBeLessThan(TRIALS);
  });

  // owner-approved re-derivation (2026-11-14): 25% nominal rate, ±1 tolerance, per length
  it.each([
    { warmup: 5, scored: 10 },
    { warmup: 5, scored: 20 },
    { warmup: 5, scored: 30 },
    { warmup: 0, scored: 10 },
    { warmup: 0, scored: 20 },
    { warmup: 0, scored: 30 },
  ])('hits the re-derived match target for warmup $warmup, scored $scored (200 seeds)', ({ warmup, scored }) => {
    const target = Math.max(2, Math.floor(0.25 * scored + 0.5));
    for (let seed = 1; seed <= 200; seed++) {
      const gen = generate(seed, 'dual', 2, { warmup, scored });
      expect(matchCount(gen, 'visual')).toBeGreaterThanOrEqual(target - 1);
      expect(matchCount(gen, 'visual')).toBeLessThanOrEqual(target + 1);
      expect(matchCount(gen, 'audio')).toBeGreaterThanOrEqual(target - 1);
      expect(matchCount(gen, 'audio')).toBeLessThanOrEqual(target + 1);
    }
  });

  it('every match equals the n-back stimulus in its stream', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const gen = generate(seed, 'dual', 3);
      for (let i = 0; i < TRIALS; i++) {
        const t = trialAt(gen, i);
        if (i >= 3) {
          const prev = trialAt(gen, i - 3);
          if (t.isMatchVisual) expect(t.visual).toBe(prev.visual);
          if (t.isMatchAudio) expect(t.audio).toBe(prev.audio);
        }
      }
    }
  });

  it('flags warmup trials only below the warmup boundary', () => {
    const gen = generate(7, 'dual', 2);
    for (let i = 0; i < WARMUP; i++) expect(trialAt(gen, i).warmup).toBe(true);
    for (let i = WARMUP; i < TRIALS; i++) expect(trialAt(gen, i).warmup).toBe(false);
  });
});

describe('scoring', () => {
  it('ignores warmup responses in accuracy', () => {
    const run = (pressWarmup: boolean) => {
      const s = newSession('dual', 2, 99);
      for (let i = SCORED_START; i < TRIALS; i++) scoreTrial(s, i, { audio: true, visual: true });
      if (pressWarmup) {
        for (let i = 0; i < WARMUP; i++) scoreTrial(s, i, { audio: true, visual: true });
      }
      return finalize(s);
    };
    const a = run(false);
    const b = run(true);
    expect(a.visual!.accuracy).toBe(b.visual!.accuracy);
    expect(a.audio!.accuracy).toBe(b.audio!.accuracy);
  });

  it('scripts an all-wrong block into level down (0% accuracy)', () => {
    const s = newSession('dual', 2, 123);
    for (let i = SCORED_START; i < TRIALS; i++) {
      const t = trialAt(s.gen, i);
      scoreTrial(s, i, { visual: !t.isMatchVisual, audio: !t.isMatchAudio });
    }
    const r = finalize(s);
    expect(r.visual!.accuracy).toBe(0);
    expect(r.audio!.accuracy).toBe(0);
    expect(adapt(r.visual!.accuracy, r.audio!.accuracy, 'dual')).toBe('down');
  });

  it('scripts a press-everything block into level down', () => {
    const s = newSession('dual', 2, 321);
    for (let i = SCORED_START; i < TRIALS; i++) scoreTrial(s, i, { audio: true, visual: true });
    const r = finalize(s);
    expect(adapt(r.visual!.accuracy, r.audio!.accuracy, 'dual')).toBe('down');
  });

  it('flags no warmup trials when warmup is 0', () => {
    const gen = generate(7, 'dual', 2, { warmup: 0 });
    for (let i = 0; i < gen.total; i++) expect(trialAt(gen, i).warmup).toBe(false);
  });

  it('accuracy divides by the configured scored length (10)', () => {
    const s = newSession('visual', 2, 55, { scored: 10 });
    for (let i = s.gen.warmup; i < s.gen.total; i++) {
      scoreTrial(s, i, { visual: false });
    }
    const r = finalize(s);
    expect(r.visual!.hits + r.visual!.misses + r.visual!.fa + r.visual!.cr).toBe(10);
  });

  it('sums hits+misses+fa+cr to 20 per modality', () => {
    const s = newSession('dual', 2, 777);
    for (let i = SCORED_START; i < TRIALS; i++) {
      scoreTrial(s, i, { audio: i % 2 === 0, visual: i % 3 === 0 });
    }
    const r = finalize(s);
    for (const m of ['visual', 'audio'] as const) {
      const x = r[m]!;
      expect(x.hits + x.misses + x.fa + x.cr).toBe(20);
    }
  });

  it('reports the judging modality only in single modes', () => {
    const s = newSession('visual', 2, 55);
    for (let i = SCORED_START; i < TRIALS; i++) scoreTrial(s, i, { visual: true });
    const r = finalize(s);
    expect(r.audio).toBeUndefined();
    expect(typeof r.visual!.accuracy).toBe('number');
  });
});

describe('adaptation', () => {
  it('up needs both modalities >= 0.8', () => {
    expect(adapt(0.8, 0.95, 'dual')).toBe('up');
    expect(adapt(0.8, 0.8, 'dual')).toBe('up');
    expect(adapt(0.9, 0.9, 'visual')).toBe('up');
    expect(adapt(0.9, 0.9, 'audio')).toBe('up');
  });

  it('respects the 0.79 / 0.80 / 0.50 / 0.51 boundaries', () => {
    expect(adapt(0.79, 0.9, 'dual')).toBe('hold');
    expect(adapt(0.8, 0.9, 'dual')).toBe('up');
    expect(adapt(0.5, 0.9, 'dual')).toBe('down');
    expect(adapt(0.51, 0.9, 'dual')).toBe('hold');
    expect(adapt(1.0, 0.45, 'dual')).toBe('down'); // either modality low forces down
  });

  it('judges single modes on their one modality only', () => {
    expect(adapt(0.9, 0.0, 'visual')).toBe('up');
    expect(adapt(0.0, 0.9, 'audio')).toBe('up');
    expect(adapt(0.4, 1.0, 'visual')).toBe('down');
    expect(adapt(1.0, 0.4, 'audio')).toBe('down');
  });

  it('levelDelta clamps to 1..9', () => {
    const near = (acc: number) => ({
      visual: { hits: 0, misses: 0, fa: 0, cr: 0, accuracy: acc },
      audio: { hits: 0, misses: 0, fa: 0, cr: 0, accuracy: acc },
      combined: acc,
    });
    expect(levelDelta(near(0.95), 9, 'dual')).toBe(9);
    expect(levelDelta(near(0.1), 1, 'dual')).toBe(1);
    expect(levelDelta(near(0.95), 2, 'dual')).toBe(3);
    expect(levelDelta(near(0.7), 4, 'dual')).toBe(4);
  });
});
