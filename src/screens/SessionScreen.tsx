// session — fixation(500ms) → stimulus(500ms: grid cell + spoken letter) → response(2000ms).
// Warmup/scored counts come from settings (default 5 + 20); presses count only inside the window.
// Desktop: a = audio match, l = visual match; Esc or the quiet abort button abandons the block (no save).
// Mobile (≤ 480): the two cues are full-width tap rows; no keyboard hints.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform, Pressable, StyleSheet, Text, View, useWindowDimensions,
} from 'react-native';
import { FONTS, TYPE, type Tokens } from '../theme/tokens';
import { Column, Header, Hairline, QuietButton, GUTTER } from '../components/primitives';
import {
  newSession, scoreTrial, trialAt,
  type Mode, type SessionState,
} from '../core/protocol';
import { playLetter } from '../audio/letters';
import type { SoundPrefs } from '../state/storage';

type Phase = 'fixation' | 'stimulus' | 'response' | 'feedback';
const FIXATION_MS = 500;
const STIMULUS_MS = 500;
const RESPONSE_MS = 2000;
const FEEDBACK_MS = 450;

interface PerTrial { audio: boolean; visual: boolean }

export function SessionScreen({
  tokens, mode, level, sound, length, onAbort, onDone, onOpenSettings,
}: {
  tokens: Tokens;
  mode: Mode;
  level: number;
  sound: SoundPrefs;
  length: { warmup: number; scored: number };
  onAbort: () => void;
  onDone: (session: SessionState) => void;
  onOpenSettings: () => void;
}) {
  const { width } = useWindowDimensions();
  const narrow = width <= 480;
  const sessionRef = useRef<SessionState | null>(null);
  if (sessionRef.current === null) {
    sessionRef.current = newSession(mode, level, undefined, { warmup: length.warmup, scored: length.scored });
  }
  const session = sessionRef.current;
  const { total, warmup, scored } = session.gen;

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('fixation');
  const [pressed, setPressed] = useState<PerTrial>({ audio: false, visual: false });
  const [feedback, setFeedback] = useState<{ audio: boolean | null; visual: boolean | null } | null>(null);

  const pressRef = useRef(pressed);
  pressRef.current = pressed;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const recordPress = useCallback((which: 'audio' | 'visual') => {
    if (phaseRef.current !== 'response') return;
    setPressed((prev) => ({ ...prev, [which]: true }));
  }, []);

  // keyboard: a/l only (App handles space/esc/b/1/2/3/s)
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'a' || e.key === 'A') recordPress('audio');
      if (e.key === 'l' || e.key === 'L') recordPress('visual');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [recordPress]);

  // phase engine
  useEffect(() => {
    if (index >= total) {
      onDone(session);
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    if (phase === 'fixation') {
      timer = setTimeout(() => setPhase('stimulus'), FIXATION_MS);
    } else if (phase === 'stimulus') {
      const t = trialAt(session.gen, index);
      if (mode !== 'visual') playLetter(t.audio, sound);
      timer = setTimeout(() => setPhase('response'), STIMULUS_MS);
    } else if (phase === 'response') {
      timer = setTimeout(() => {
        scoreTrial(session, index, pressRef.current);
        setFeedback({ audio: pressRef.current.audio, visual: pressRef.current.visual });
        setPhase('feedback');
      }, RESPONSE_MS);
    } else if (phase === 'feedback') {
      timer = setTimeout(() => {
        setPressed({ audio: false, visual: false });
        setFeedback(null);
        setIndex((i) => i + 1);
        setPhase('fixation');
      }, FEEDBACK_MS);
    }
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, index]);

  const trial = trialAt(session.gen, Math.min(index, total - 1));
  const activeCell = phase === 'stimulus' && mode !== 'audio' ? trial.visual : null;
  const cell = Math.min(96, (Math.min(width, 560) - GUTTER * 2 - 16) / 3);
  const scoreCount = index >= warmup ? index - warmup + 1 : 0;
  const headerRight = index < warmup ? 'warmup — not scored' : `trial ${Math.min(scoreCount, scored)}/${scored}`;

  const grid = useMemo(() => {
    const cells = [];
    for (let i = 1; i <= 9; i++) {
      const active = activeCell === i;
      cells.push(
        <View
          key={i}
          style={[
            styles.cellBox,
            {
              width: cell,
              height: cell,
              borderColor: tokens.hairlineStrong,
              backgroundColor: active ? tokens.text : 'transparent',
            },
          ]}
        />,
      );
    }
    return cells;
  }, [cell, tokens, activeCell]);

  const cueRow = (which: 'audio' | 'visual') => {
    if (which === 'visual' && mode === 'audio') return null;
    if (which === 'audio' && mode === 'visual') return null;
    const keyLabel = which === 'audio' ? 'a' : 'l';
    const isPressed = pressed[which];
    if (narrow) {
      // full-width tap row per mock mobile frames: label left, `tap`/`tapped` right; pressed fills inverse
      return (
        <Pressable
          key={which}
          accessibilityRole="button"
          accessibilityLabel={`${which} match`}
          accessibilityState={{ selected: isPressed }}
          onPress={() => recordPress(which)}
          style={[
            styles.tapRow,
            { borderColor: tokens.hairlineStrong, backgroundColor: isPressed ? tokens.inverse : 'transparent' },
          ]}
        >
          <Text style={[styles.tapRowText, { color: isPressed ? tokens.onInverse : tokens.text }]}>
            {`${which} match`}
          </Text>
          <Text style={[styles.tapRowState, { color: isPressed ? tokens.onInverse : tokens.textMuted }]}>
            {isPressed ? 'tapped' : 'tap'}
          </Text>
        </Pressable>
      );
    }
    return (
      <Pressable
        key={which}
        accessibilityRole="button"
        accessibilityLabel={`${which} match`}
        accessibilityState={{ selected: isPressed }}
        onPress={() => recordPress(which)}
        style={[
          styles.cue,
          isPressed && { backgroundColor: tokens.inverse, borderColor: tokens.inverse, borderRadius: 2 },
        ]}
      >
        <View style={[styles.keyBox, { borderColor: isPressed ? tokens.onInverse : tokens.hairlineStrong }]}>
          <Text style={[styles.key, { color: isPressed ? tokens.onInverse : tokens.text }]}>{keyLabel}</Text>
        </View>
        <Text style={[styles.cueWhat, { color: isPressed ? tokens.onInverse : tokens.text }]}>{which}</Text>
      </Pressable>
    );
  };

  const mark = (which: 'audio' | 'visual') => {
    if (feedback === null) return null;
    if (which === 'visual' && mode === 'audio') return null;
    if (which === 'audio' && mode === 'visual') return null;
    const t = trialAt(session.gen, index);
    const match = which === 'audio' ? t.isMatchAudio : t.isMatchVisual;
    const got = feedback[which];
    const good = match === got;
    return (
      <Text style={[styles.feedbackMark, { color: good ? tokens.text : tokens.textMuted }]}>
        {which} {good ? '✓' : '×'}
      </Text>
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: tokens.canvas }]}>
      <Column>
        <Header
          tokens={tokens}
          left={`n-back · level ${level}`}
          right={
            <View style={styles.headerRight}>
              <Text style={[styles.headerRightText, { color: tokens.textMuted, fontVariant: ['tabular-nums'] }]}>
                {headerRight}
              </Text>
              <QuietButton tokens={tokens} label="settings" onPress={onOpenSettings} />
            </View>
          }
        />
        {/* fixation + grid */}
        <View style={styles.gridWrap}>
          <View style={{ height: 56, justifyContent: 'center' }}>
            <Text style={[styles.fixation, { color: tokens.textMuted }]}>
              {phase === 'fixation' || phase === 'feedback' ? '·' : ''}
            </Text>
          </View>
          <View style={styles.grid}>{grid}</View>
        </View>
        {/* cues */}
        <View style={narrow ? styles.cuesColumn : styles.cues}>
          {cueRow('audio')}
          {cueRow('visual')}
        </View>
        <View style={{ height: 14 }} />
        <Hairline tokens={tokens} />
        {/* feedback + abort */}
        <View style={styles.feedbackRow}>
          <View style={{ flexDirection: 'row', gap: 48 }}>
            {mark('audio')}
            {mark('visual')}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="abort block"
            onPress={onAbort}
            hitSlop={8}
            style={styles.abort}
          >
            <Text style={[styles.feedbackMark, { color: tokens.textMuted }]}>abort</Text>
          </Pressable>
        </View>
      </Column>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  gridWrap: { alignItems: 'center', paddingTop: 18 },
  fixation: { fontSize: TYPE.heading, fontFamily: FONTS.regular, textAlign: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', maxWidth: 320 },
  cellBox: { borderWidth: 1, borderRadius: 2 },
  cues: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 72,
    paddingTop: 26,
  },
  cuesColumn: {
    flexDirection: 'column',
    gap: 12,
    paddingTop: 24,
  },
  cue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 60,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  keyBox: {
    width: 28,
    height: 28,
    borderWidth: 1,
    borderRadius: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  key: { fontSize: TYPE.label, fontFamily: FONTS.semiBold },
  cueWhat: { fontSize: TYPE.body, fontFamily: FONTS.regular },
  tapRow: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 2,
  },
  tapRowText: { fontSize: TYPE.body, fontFamily: FONTS.regular },
  tapRowState: { fontSize: TYPE.micro, fontFamily: FONTS.medium, letterSpacing: 1.1 },
  feedbackRow: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  feedbackMark: { fontSize: TYPE.label, fontFamily: FONTS.regular, fontVariant: ['tabular-nums'] },
  abort: { height: 44, justifyContent: 'center', paddingHorizontal: 4 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  headerRightText: { fontSize: TYPE.label, fontFamily: FONTS.regular },
});
