// home — mock-faithful: wordmark header, 3-stat hero row (level/best/blocks),
// hairline, mode + appearance segmented rows, outline start control, hairline, history.
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { FONTS, TYPE, type Tokens, type Appearance } from '../theme/tokens';
import type { HistoryRow, ModeKey } from '../state/storage';
import { Column, Header, Hairline, OutlineButton, GUTTER } from '../components/primitives';
import { Segmented } from '../components/Segmented';

function Stat({ tokens, value, label }: { tokens: Tokens; value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.numeral, { color: tokens.text, fontFamily: FONTS.semiBold, fontVariant: ['tabular-nums'] }]}>
        {value}
      </Text>
      <Text style={[styles.micro, { color: tokens.textMuted }]}>{label}</Text>
    </View>
  );
}

export function HomeScreen({
  tokens, appearance, onToggleAppearance,
  mode, onModeChange,
  level, best, blocks, history,
  onStart,
}: {
  tokens: Tokens;
  appearance: Appearance;
  onToggleAppearance: () => void;
  mode: ModeKey;
  onModeChange: (mode: ModeKey) => void;
  level: number;
  best: number;
  blocks: number;
  history: HistoryRow[];
  onStart: () => void;
}) {
  const recent = [...history].slice(-3).reverse();
  return (
    <ScrollView style={[styles.root, { backgroundColor: tokens.canvas }]} keyboardShouldPersistTaps="handled">
      <View style={{ backgroundColor: tokens.canvas, minHeight: '100%' }}>
        <Column>
          <Header tokens={tokens} left="dual n-back" />
          {/* stat pair */}
          <View style={styles.stats}>
            <Stat tokens={tokens} value={String(level)} label="level" />
            <Stat tokens={tokens} value={String(best)} label="best" />
            <Stat tokens={tokens} value={String(blocks)} label="blocks" />
          </View>
          <View style={{ height: 36 }} />
          <Hairline tokens={tokens} />
          {/* controls */}
          <View style={styles.controlGroup}>
            <Text style={[styles.controlLabel, { color: tokens.textMuted }]}>mode</Text>
            <Segmented
              tokens={tokens}
              options={['dual', 'visual', 'audio']}
              selected={mode}
              onSelect={(o) => onModeChange(o as ModeKey)}
              segWidth={96}
            />
          </View>
          <View style={[styles.controlGroup, { marginTop: 12 }]}>
            <Text style={[styles.controlLabel, { color: tokens.textMuted }]}>appearance</Text>
            <Segmented
              tokens={tokens}
              options={['light', 'dark']}
              selected={appearance}
              onSelect={onToggleAppearance}
              segWidth={72}
            />
          </View>
          {/* start */}
          <View style={{ height: 22 }} />
          <OutlineButton tokens={tokens} title="start" kbd="· space" onPress={onStart} width={148} />
          <View style={{ height: 22 }} />
          <Hairline tokens={tokens} />
          {/* history */}
          <Text style={[styles.micro, { color: tokens.textMuted, marginTop: 20 }]}>last blocks</Text>
          {recent.length === 0 ? (
            <Text style={[styles.body, { color: tokens.textMuted, marginTop: 14 }]}>no blocks yet</Text>
          ) : (
            <View style={{ marginTop: 10 }}>
              {recent.map((row, i) => {
                const acc = row.acc_visual != null && row.acc_audio != null
                  ? `${Math.round(((row.acc_visual + row.acc_audio) / 2) * 100)}%`
                  : row.acc_visual != null ? `${Math.round(row.acc_visual * 100)}%`
                  : row.acc_audio != null ? `${Math.round(row.acc_audio * 100)}%` : '';
                const transition = row.level_to === row.n ? `${row.level_to}` : `${row.n} → ${row.level_to}`;
                return (
                  <View key={`${row.d}-${i}`} style={[styles.histRow, { borderTopColor: tokens.hairline }]}>
                    <Text style={[styles.histCell, styles.date, { color: tokens.text, fontVariant: ['tabular-nums'] }]}>{row.d}</Text>
                    <Text style={[styles.histCell, styles.modeCol, { color: tokens.text }]}>{row.mode}</Text>
                    <Text style={[styles.histCell, { flex: 1, color: tokens.text, fontVariant: ['tabular-nums'] }]}>{transition}</Text>
                    <Text style={[styles.histCell, styles.acc, { color: tokens.text, fontVariant: ['tabular-nums'] }]}>{acc}</Text>
                  </View>
                );
              })}
            </View>
          )}
          <View style={{ height: GUTTER }} />
        </Column>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  stats: { flexDirection: 'row', paddingTop: 40 },
  stat: { flex: 1 },
  numeral: { fontSize: TYPE.numeral, lineHeight: TYPE.numeral, letterSpacing: -2.8 },
  micro: { fontSize: TYPE.micro, fontFamily: FONTS.medium, letterSpacing: 1.1, marginTop: 10 },
  controlLabel: { fontSize: TYPE.label, fontFamily: FONTS.regular, width: 88 },
  controlGroup: { flexDirection: 'row', alignItems: 'center', marginTop: 16 },
  body: { fontSize: TYPE.body, fontFamily: FONTS.regular },
  histRow: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
  },
  histCell: { fontSize: TYPE.label, fontFamily: FONTS.regular },
  date: { width: 104 },
  modeCol: { width: 48 },
  acc: { width: 72, textAlign: 'right' },
});
