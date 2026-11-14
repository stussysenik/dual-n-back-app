// Segmented control — mock: bordered container, inverse fill on the selected segment,
// hairlineStrong dividers, 44-pt row height.
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Tokens } from '../theme/tokens';
import { FONTS, TYPE } from '../theme/tokens';

export function Segmented({
  tokens, options, selected, onSelect, segWidth = 96,
}: {
  tokens: Tokens;
  options: string[];
  selected: string;
  onSelect: (option: string) => void;
  segWidth?: number;
}) {
  const total = segWidth * options.length;
  return (
    <View style={[styles.container, { borderColor: tokens.hairlineStrong, width: total }]}>
      {options.map((option, i) => {
        const isSel = option === selected;
        return (
          <React.Fragment key={option}>
            {i > 0 && <View style={[styles.divider, { backgroundColor: tokens.hairlineStrong }]} />}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: isSel }}
              onPress={() => onSelect(option)}
              style={[
                styles.segment,
                { width: segWidth, backgroundColor: isSel ? tokens.inverse : 'transparent' },
              ]}
            >
              <Text
                style={{
                  fontSize: TYPE.label,
                  fontFamily: isSel ? FONTS.medium : FONTS.regular,
                  color: isSel ? tokens.onInverse : tokens.text,
                }}
              >
                {option}
              </Text>
            </Pressable>
          </React.Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 44,
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 2,
    overflow: 'hidden',
  },
  divider: { width: 1 },
  segment: { height: 44, alignItems: 'center', justifyContent: 'center' },
});
