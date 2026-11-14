// home — mock v2: wordmark header + quiet settings, 3-stat hero row (numerals 40pt on mobile),
// mode segmented (full-width on mobile), outline start (full-width on mobile), trend strip,
// history with micro column headers. Appearance moved to settings.
import React from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { FONTS, TYPE, type Tokens } from '../theme/tokens';
import type { HistoryRow, ModeKey } from '../state/storage';
import { trendModel } from '../core/trend';
import { Column, Header, Hairline, OutlineButton, QuietButton, GUTTER } from '../components/primitives';
import { Segmented } from '../components/Segmented';

const isNarrow = (w: number) => w <= 480;

function Stat({ tokens, value, label, numeral }: { tokens: Tokens; value: string; label: string; numeral: number }) {
  return (
    <View style={styles.stat}>
      <Text
        style={[styles.numeral, { color: tokens.text, fontFamily: FONTS.semiBold, fontVariant: ['tabular-nums'] },
          { fontSize: numeral, lineHeight: numeral }]}
      >
        {value}
      </Text>
      <Text style={[styles.micro, { color: tokens.textMuted }]}>{label}</Text>
    </View>
  );
}

export function HomeScreen({
  tokens, mode, onModeChange,
  level, best, blocks, history,
  onStart, onOpenSettings,
}: {
  tokens: Tokens;
  mode: ModeKey;
  onModeChange: (mode: ModeKey) => void;
  level: number;
  best: number;
  blocks: number;
  history: HistoryRow[];
  onStart: () => void;
  onOpenSettings: () => void;
}) {
  const { width } = useWindowDimensions();
  const narrow = isNarrow(width);
  const numeral = narrow ? 40 : TYPE.numeral;
  const inner = Math.min(width, 560) - (width > 560 ? 0 : GUTTER * 2);
  const segWidth = Math.floor(inner / 3);
  const recent = [...history].slice(-3).reverse();
  const points = trendModel(history);
  const last = points.length > 0 ? points[points.length - 1].acc : null;
  const first = points.length > 1 ? points[0].acc : null;
  const trendDelta = last != null && first != null
    ? { now: Math.round(last * 100), then: Math.round(first * 100), up: last >= first }
    : null;
  const dateOf = (d: string) => (narrow ? d.slice(5) : d); // MM-DD on phones

  return (
    <ScrollView style={[styles.root, { backgroundColor: tokens.canvas }]} keyboardShouldPersistTaps="handled">
      <View style={{ backgroundColor: tokens.canvas, minHeight: '100%' }}>
        <Column>
          <Header
            tokens={tokens}
            left="dual n-back"
            right={<QuietButton tokens={tokens} label="settings" kbd={width > 480 ? '· s' : undefined} onPress={onOpenSettings} />}
          />
          {/* stat pair */}
          <View style={styles.stats}>
            <Stat tokens={tokens} value={String(level)} label="level" numeral={numeral} />
            <Stat tokens={tokens} value={String(best)} label="best" numeral={numeral} />
            <Stat tokens={tokens} value={String(blocks)} label="blocks" numeral={numeral} />
          </View>
          <View style={{ height: narrow ? 24 : 36 }} />
          <Hairline tokens={tokens} />
          {/* controls */}
          <View style={styles.controlGroup}>
            <Text style={[styles.controlLabel, { color: tokens.textMuted }]}>mode</Text>
            <Segmented
              tokens={tokens}
              options={['dual', 'visual', 'audio']}
              selected={mode}
              onSelect={(o) => onModeChange(o as ModeKey)}
              segWidth={narrow ? Math.floor((inner - 88) / 3) : 96}
            />
          </View>
          {/* start */}
          <View style={{ height: narrow ? 20 : 22 }} />
          <OutlineButton tokens={tokens} title="start" kbd={width > 480 ? '· space' : undefined} onPress={onStart} width={narrow ? '100%' : 148} />
          <View style={{ height: narrow ? 20 : 22 }} />
          <Hairline tokens={tokens} />
          {/* trend */}
          {points.length > 0 && (
            <>
              <View style={styles.trendHead}>
                <Text style={[styles.micro, { color: tokens.textMuted, marginTop: 0 }]}>last 12 blocks · accuracy</Text>
                {trendDelta && (
                  <Text style={[styles.trendDelta, { color: tokens.textMuted, fontVariant: ['tabular-nums'] }]}>
                    {trendDelta.now} {trendDelta.up ? '↑' : '↓'} from {trendDelta.then}
                  </Text>
                )}
              </View>
              <View style={styles.trendStripWrap}>
                <Text style={[styles.endLabel, { color: tokens.textMuted }]}>oldest</Text>
                <View style={styles.trendStrip}>
                  {/* dashed 50% baseline */}
                  <View style={[styles.baseline, { borderBottomColor: tokens.hairlineStrong }]} />
                  {points.map((p, i) => (
                    <View key={i} style={styles.barSlot}>
                      <View
                        style={[
                          styles.bar,
                          { height: Math.max(2, Math.round(p.acc * 56)), backgroundColor: p.below50 ? tokens.hairlineStrong : tokens.text },
                        ]}
                      />
                    </View>
                  ))}
                </View>
                <Text style={[styles.endLabel, { color: tokens.textMuted }]}>newest</Text>
              </View>
              <Text style={[styles.caption, { color: tokens.textMuted }]}>
                one bar per block · dashed line 50% — below it, level may drop
              </Text>
            </>
          )}
          {/* history */}
          <Text style={[styles.micro, { color: tokens.textMuted, marginTop: narrow ? 18 : 20 }]}>last blocks</Text>
          {recent.length === 0 ? (
            <Text style={[styles.body, { color: tokens.textMuted, marginTop: 14 }]}>no blocks yet</Text>
          ) : (
            <View style={{ marginTop: 10 }}>
              <View style={styles.columnHead}>
                <Text style={[styles.colHeadCell, styles.date, { color: tokens.textMuted }]}>date</Text>
                <Text style={[styles.colHeadCell, styles.modeCol, { color: tokens.textMuted }]}>mode</Text>
                <Text style={[styles.colHeadCell, { flex: 1, color: tokens.textMuted }]}>level</Text>
                <Text style={[styles.colHeadCell, styles.acc, { color: tokens.textMuted }]}>acc</Text>
              </View>
              {recent.map((row, i) => {
                const acc = row.acc_visual != null && row.acc_audio != null
                  ? `${Math.round(((row.acc_visual + row.acc_audio) / 2) * 100)}%`
                  : row.acc_visual != null ? `${Math.round(row.acc_visual * 100)}%`
                  : row.acc_audio != null ? `${Math.round(row.acc_audio * 100)}%` : '';
                const transition = row.level_to === row.n ? `${row.level_to}` : `${row.n} → ${row.level_to}`;
                return (
                  <View key={`${row.d}-${i}`} style={[styles.histRow, { borderTopColor: tokens.hairline }]}>
                    <Text style={[styles.histCell, styles.date, { color: tokens.text, fontVariant: ['tabular-nums'] }]}>{dateOf(row.d)}</Text>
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
  trendHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20 },
  trendDelta: { fontSize: TYPE.micro, fontFamily: FONTS.regular, letterSpacing: 0.4 },
  trendStripWrap: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 12, gap: 8 },
  trendStrip: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 56 },
  baseline: { position: 'absolute', left: 0, right: 0, bottom: 28, borderBottomWidth: 1, borderStyle: 'dashed' },
  barSlot: { flex: 1, height: 56, justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 1 },
  endLabel: { fontSize: TYPE.micro, fontFamily: FONTS.regular, paddingBottom: 2 },
  caption: { fontSize: TYPE.micro, fontFamily: FONTS.regular, letterSpacing: 0.4, marginTop: 8 },
  columnHead: { flexDirection: 'row', alignItems: 'center', height: 22 },
  colHeadCell: { fontSize: TYPE.micro, fontFamily: FONTS.medium, letterSpacing: 1.1 },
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
