// trend model tests — vitest. Pure function over storage history.
import { describe, expect, it } from 'vitest';
import { trendModel } from './trend';
import { HISTORY_CAP, type HistoryRow } from '../state/storage';

const row = (d: string, v: number | null, a: number | null): HistoryRow => ({
  d, mode: 'dual', n: 2, level_to: 2, acc_visual: v, acc_audio: a,
});

describe('trendModel', () => {
  it('returns empty for empty history', () => {
    expect(trendModel([])).toEqual([]);
  });

  it('caps at 12, keeping the newest', () => {
    const rows = Array.from({ length: 15 }, (_, i) => row(`2026-10-${String(i + 1).padStart(2, '0')}`, 0.9, 0.9));
    const points = trendModel(rows);
    expect(points).toHaveLength(HISTORY_CAP);
  });

  it('keeps oldest→newest order', () => {
    const points = trendModel([row('2026-11-01', 0.4, 0.4), row('2026-11-02', 0.8, 0.8)]);
    expect(points[0].acc).toBeCloseTo(0.4);
    expect(points[1].acc).toBeCloseTo(0.8);
  });

  it('averages the non-null modality accuracies (dual)', () => {
    const [p] = trendModel([row('2026-11-01', 0.8, 0.4)]);
    expect(p.acc).toBeCloseTo(0.6);
    expect(p.below50).toBe(false);
  });

  it('uses the single modality available (single-mode blocks)', () => {
    const [p] = trendModel([row('2026-11-01', null, 0.3)]);
    expect(p.acc).toBeCloseTo(0.3);
    expect(p.below50).toBe(true);
  });

  it('flags exactly-at-the-boundary as not below', () => {
    const [p] = trendModel([row('2026-11-01', 0.5, 0.5)]);
    expect(p.below50).toBe(false);
  });

  it('renders a no-accuracy block as 0 and flags it below', () => {
    const [p] = trendModel([row('2026-11-01', null, null)]);
    expect(p.acc).toBe(0);
    expect(p.below50).toBe(true);
  });
});
