// storage tests — vitest. Port of tests/storage_test.lua (luajit, 7 green).
// The IO wrappers are thin; the tested surface is the pure logic.
import { describe, expect, it } from 'vitest';
import {
  defaults, fromRaw, parseStored, recordBlock, HISTORY_CAP, SCHEMA_V,
} from './storage';

const row = (d: string, level_to = 2, n = 2) => ({
  d, mode: 'dual' as const, n, level_to, acc_visual: 0.7, acc_audio: 0.7,
});

describe('defaults', () => {
  it('are returned when nothing is stored', () => {
    expect(parseStored(null)).toEqual(defaults());
  });
  it('has schema v1, light appearance, level/best 2, empty history, zero blocks', () => {
    const d = defaults();
    expect(d.v).toBe(SCHEMA_V);
    expect(d.appearance).toBe('light');
    expect(d.level).toEqual({ dual: 2, visual: 2, audio: 2 });
    expect(d.best).toEqual({ dual: 2, visual: 2, audio: 2 });
    expect(d.history).toEqual([]);
    expect(d.blocks).toBe(0);
  });
});

describe('corrupt or wrong-version data', () => {
  const cases: unknown[] = [
    'garbage string',
    42,
    { v: 999, appearance: 'dark', level: { dual: 5 } },
    { v: 1 },
    { v: 1, appearance: 'light', level: { dual: 2 }, best: { dual: 2 } },
    '{"v":1,"appearance":"light"', // truncated JSON
  ];
  it.each(cases)('resets to defaults — case %#', (stored) => {
    const s = typeof stored === 'string' && stored.startsWith('{')
      ? parseStored(stored)
      : fromRaw(stored);
    expect(s.v).toBe(SCHEMA_V);
    expect(s.level.dual).toBe(2);
    expect(s.blocks).toBe(0);
    expect(s.history).toEqual([]);
  });
});

describe('recordBlock', () => {
  it('appends history and caps at 12, oldest evicted', () => {
    let s = defaults();
    for (let i = 1; i <= 15; i++) {
      s = recordBlock(s, row(`2026-11-${String(i).padStart(2, '0')}`));
    }
    expect(s.history).toHaveLength(HISTORY_CAP);
    expect(s.history[0].d).toBe('2026-11-04');
    expect(s.history[11].d).toBe('2026-11-15');
  });

  it('updates best only when the level rises', () => {
    let s = defaults();
    s = recordBlock(s, row('2026-11-14', 3, 2));
    expect(s.best.dual).toBe(3);
    s = recordBlock(s, row('2026-11-14', 2, 3));
    expect(s.best.dual).toBe(3);
    expect(s.level.dual).toBe(2);
  });

  it('increments blocks and sets only the played mode level', () => {
    let s = defaults();
    s = recordBlock(s, { ...row('2026-11-14', 4, 2), mode: 'audio' });
    expect(s.blocks).toBe(1);
    expect(s.level.audio).toBe(4);
    expect(s.level.dual).toBe(2);
    expect(s.best.audio).toBe(4);
  });

  it('round-trips through JSON', () => {
    let s = defaults();
    s = recordBlock(s, row('2026-11-14', 3, 2));
    const loaded = parseStored(JSON.stringify(s));
    expect(loaded.blocks).toBe(1);
    expect(loaded.level.dual).toBe(3);
    expect(loaded.best.dual).toBe(3);
    expect(loaded.history).toHaveLength(1);
    expect(loaded.history[0].mode).toBe('dual');
  });
});
