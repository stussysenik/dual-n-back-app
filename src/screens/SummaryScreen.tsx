// summary — block result. Hero numerals (oversized = the reward is information),
// level line (up/held/down), per-modality rows, again/home. Saves happen here and nowhere else.
import React from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { FONTS, TYPE, type Tokens } from '../theme/tokens';
import { Column, Header, Hairline, OutlineButton, GUTTER } from '../components/primitives';
import type { Finalized, Mode } from '../core/protocol';

export function SummaryScreen({
  tokens, mode, result, levelBefore, levelAfter, blocks, onAgain, onHome,
}: {
  tokens: Tokens;
  mode: Mode;
  result: Finalized;
  levelBefore: number;
  levelAfter: number;
  blocks: number;
  onAgain: () => void;
  onHome: () => void;
}) {
  const { width } = useWindowDimensions();
  const narrow = width <= 480;
  const numeral = narrow ? 40 : TYPE.numeral;

  const pct = (x: number) => `${Math.round(x * 100)}%`;
  const v = result.visual?.accuracy;
  const a = result.audio?.accuracy;
  const heroUnits = mode === 'dual' ? ['visual', 'audio'] : [mode];
  const levelLine = levelAfter > levelBefore
    ? `level ${levelBefore} → ${levelAfter}`
    : levelAfter < levelBefore
      ? `level ${levelBefore} → ${levelAfter}`
      : `level held at ${levelBefore}`;

  const rows: Array<[string, string]> = [];
  if (mode !== 'visual' && a != null) rows.push(['audio', pct(a)]);
  if (mode !== 'audio' && v != null) rows.push(['visual', pct(v)]);
  if (mode === 'dual') rows.push(['combined', pct(result.combined)]);
  rows.push(['blocks', String(blocks)]);

  return (
    <View style={[styles.root, { backgroundColor: tokens.canvas }]}>
      <Column>
        <Header tokens={tokens} left="block done" />
        {/* hero numerals */}
        <View style={styles.hero}>
          {heroUnits.map((unit) => {
            const acc = unit === 'visual' ? v : a;
            return (
              <View key={unit}>
                <Text style={[styles.numeral, { color: tokens.text, fontVariant: ['tabular-nums'] }, { fontSize: numeral, lineHeight: numeral }]}>
                  {acc != null ? Math.round(acc * 100) : '–'}
                  <Text style={styles.pct}>%</Text>
                </Text>
                <Text style={[styles.micro, { color: tokens.textMuted }]}>{unit}</Text>
              </View>
            );
          })}
        </View>
        {/* level line */}
        <Text style={[styles.levelLine, { color: tokens.text }]}>{levelLine}</Text>
        {/* rows */}
        <View style={{ marginTop: 18 }}>
          {rows.map(([k, vtext]) => (
            <View key={k} style={[styles.row, { borderTopColor: tokens.hairline }]}>
              <Text style={[styles.rowK, { color: tokens.textMuted }]}>{k}</Text>
              <Text style={[styles.rowV, { color: tokens.text, fontVariant: ['tabular-nums'] }]}>{vtext}</Text>
            </View>
          ))}
        </View>
        {/* actions */}
        <View style={styles.btnRow}>
          <OutlineButton tokens={tokens} title="again" kbd="· space" onPress={onAgain} width={148} />
          <OutlineButton tokens={tokens} title="home" onPress={onHome} width={104} />
        </View>
        <View style={{ height: GUTTER }} />
      </Column>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, height: '100%' },
  hero: { flexDirection: 'row', gap: 88, paddingTop: 34 },
  numeral: {
    fontSize: TYPE.numeral,
    lineHeight: TYPE.numeral,
    letterSpacing: -2.8,
    fontFamily: FONTS.semiBold,
  },
  pct: { fontSize: 26, fontFamily: FONTS.semiBold },
  micro: { fontSize: TYPE.micro, fontFamily: FONTS.medium, letterSpacing: 1.1, marginTop: 10 },
  levelLine: { fontSize: TYPE.heading, fontFamily: FONTS.semiBold, letterSpacing: -0.2, marginTop: 30 },
  row: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
  },
  rowK: { width: 96, fontSize: TYPE.label, fontFamily: FONTS.regular },
  rowV: { fontSize: TYPE.label, fontFamily: FONTS.regular },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingTop: 26 },
});
