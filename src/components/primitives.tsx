// Shared primitives — hairlines, the column shell, outline buttons.
// Measurements: header 52, content column maxWidth 560, gutter 24, radius ≤ 4, controls ≥ 44.
import React from 'react';
import {
  Pressable, StyleSheet, Text, View, useWindowDimensions, type GestureResponderEvent,
} from 'react-native';
import type { Tokens } from '../theme/tokens';
import { FONTS, TYPE } from '../theme/tokens';

export const COLUMN = 560;
export const GUTTER = 24;

// centered 560 column; real-world phones just get the gutter
export function Column({ children }: { children: React.ReactNode }) {
  const { width } = useWindowDimensions();
  const inner = Math.min(width, COLUMN);
  return (
    <View style={{ width: inner, paddingHorizontal: width > COLUMN ? 0 : GUTTER, alignSelf: 'center', flex: 1 }}>
      {children}
    </View>
  );
}

export function Header({ tokens, left, right }: { tokens: Tokens; left?: string; right?: string }) {
  return (
    <>
      <View style={styles.header}>
        <Text style={[styles.micro, { color: tokens.textMuted, letterSpacing: 1.3 }]}>{left ?? ''}</Text>
        {right != null && <Text style={[styles.label, { color: tokens.textMuted }]}>{right}</Text>}
      </View>
      <Hairline tokens={tokens} />
    </>
  );
}

export function Hairline({ tokens, strong = false }: { tokens: Tokens; strong?: boolean }) {
  return <View style={{ height: 1, backgroundColor: strong ? tokens.hairlineStrong : tokens.hairline }} />;
}

// outline control used by start/again — transparent body, strong hairline border
export function OutlineButton({
  tokens, title, kbd, onPress, width = 164,
}: {
  tokens: Tokens;
  title: string;
  kbd?: string;
  onPress: () => void;
  width?: number;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={(_: GestureResponderEvent) => onPress()}
      style={({ pressed }) => [
        styles.outline,
        { width, borderColor: tokens.hairlineStrong, opacity: pressed ? 0.6 : 1 },
      ]}
    >
      <Text style={[styles.body, { color: tokens.text, fontFamily: FONTS.regular }]}>{title}</Text>
      {kbd ? <Text style={[styles.body, { color: tokens.textMuted, fontFamily: FONTS.regular }]}>{` ${kbd}`}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  micro: { fontSize: TYPE.micro, fontFamily: FONTS.medium },
  label: { fontSize: TYPE.label, fontFamily: FONTS.regular },
  body: { fontSize: TYPE.body, fontFamily: FONTS.regular },
  outline: {
    height: 44,
    borderWidth: 1,
    borderRadius: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
});
