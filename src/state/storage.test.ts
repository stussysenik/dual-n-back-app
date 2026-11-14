// storage tests — vitest. Port of tests/storage_test.lua (luajit, 7 green).
// The IO wrappers are thin; the tested surface is the pure logic.
import { describe, expect, it } from 'vitest';
import {
  defaults, fromRaw, parseStored, recordBlock, resetProgress, HISTORY_CAP, SCHEMA_V,
} from './storage';

const row = (d: string, level_to = 2, n = 2) => ({
  d, mode: 'dual' as const, n, level_to, acc_visual: 0.7, acc_audio: 0.7,
});

describe('defaults', () => {
  it('are returned when nothing is stored', () => {
    expect(parseStored(null)).toEqual(defaults());
  });
  it('has schema v2, light appearance, level/best 2, empty history, zero blocks, default rounds/warmup/sound', () => {
    const d = defaults();
    expect(d.v).toBe(SCHEMA_V);
    expect(d.appearance).toBe('light');
    expect(d.level).toEqual({ dual: 2, visual: 2, audio: 2 });
    expect(d.best).toEqual({ dual: 2, visual: 2, audio: 2 });
    expect(d.history).toEqual([]);
    expect(d.blocks).toBe(0);
    expect(d.rounds).toBe(20);
    expect(d.warmup).toBe(5);
    expect(d.sound).toEqual({ on: true, volume: 1, rate: 1, voice: 'samantha' });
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

describe('v1 → v2 migration', () => {
  const v1Save = () => ({
    v: 1,
    appearance: 'dark',
    level: { dual: 4, visual: 3, audio: 2 },
    best: { dual: 5, visual: 3, audio: 2 },
    history: [row('2026-11-10', 4, 3)],
    blocks: 12,
  });

  it('loads a valid v1 save and upgrades it (level/best/history/blocks kept, settings defaulted)', () => {
    const s = fromRaw(v1Save());
    expect(s.v).toBe(SCHEMA_V);
    expect(s.appearance).toBe('dark'); // v1 light/dark never reinterpreted
    expect(s.level).toEqual({ dual: 4, visual: 3, audio: 2 });
    expect(s.best).toEqual({ dual: 5, visual: 3, audio: 2 });
    expect(s.history).toHaveLength(1);
    expect(s.blocks).toBe(12);
    expect(s.rounds).toBe(20);
    expect(s.warmup).toBe(5);
    expect(s.sound).toEqual({ on: true, volume: 1, rate: 1, voice: 'samantha' });
  });

  it('next persist writes v: 2', () => {
    const s = fromRaw(v1Save());
    expect(JSON.parse(JSON.stringify(s)).v).toBe(SCHEMA_V);
  });

  it('an incomplete v1 save still resets (no partial migration)', () => {
    expect(fromRaw({ v: 1, appearance: 'light' }).rounds).toBe(20);
    expect(fromRaw({ v: 1, appearance: 'light' }).blocks).toBe(0);
  });
});

describe('schema v2 fields', () => {
  it('auto appearance round-trips through JSON', () => {
    const s = { ...defaults(), appearance: 'auto' as const };
    const loaded = parseStored(JSON.stringify(s));
    expect(loaded.appearance).toBe('auto');
  });

  it('garbage in v2 fields resets to defaults', () => {
    const bad = { ...defaults(), rounds: 42 };
    expect(fromRaw(bad).rounds).toBe(20);
    const badSound = { ...defaults(), sound: { ...defaults().sound, voice: 'zara' } };
    expect(fromRaw(badSound).sound.voice).toBe('samantha');
    const badRate = { ...defaults(), sound: { ...defaults().sound, rate: 3 } };
    expect(fromRaw(badRate).sound.rate).toBe(1);
  });
});

describe('resetProgress', () => {
  it('clears training data and keeps every setting', () => {
    let s = defaults();
    s = { ...s, appearance: 'auto' as const, rounds: 30 as const, warmup: 0 as const,
      sound: { on: false, volume: 0.4, rate: 1.25, voice: 'karen' as const } };
    s = recordBlock(s, row('2026-11-14', 3, 2));
    const r = resetProgress(s);
    expect(r.blocks).toBe(0);
    expect(r.history).toEqual([]);
    expect(r.level).toEqual({ dual: 2, visual: 2, audio: 2 });
    expect(r.best).toEqual({ dual: 2, visual: 2, audio: 2 });
    expect(r.appearance).toBe('auto');
    expect(r.rounds).toBe(30);
    expect(r.warmup).toBe(0);
    expect(r.sound).toEqual({ on: false, volume: 0.4, rate: 1.25, voice: 'karen' });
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
