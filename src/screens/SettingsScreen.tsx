// settings — grouped list per Apple HIG / the approved mock. practice / experience / history / about.
// Rows: label + micro caption left, control right; sections are micro caps; destructive reset is
// isolated, full-width on mobile, two-step, in ink (never red — one accent, monochrome).
// voice/volume/speed are the owner-approved sound prefs (2026-11-14); sliders are universal @expo/ui.
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Host, Slider } from '@expo/ui';
import { FONTS, TYPE, type Tokens } from '../theme/tokens';
import { ROUNDS, WARMUP_OPTIONS, VOICES, type AppearanceSetting, type SoundPrefs, type Warmup, type Rounds } from '../state/storage';
import { Column, Header, Hairline, QuietButton } from '../components/primitives';
import { Segmented } from '../components/Segmented';

export function SettingsScreen({
  tokens, onDone,
  appearance, onAppearanceChange,
  rounds, onRoundsChange,
  warmup, onWarmupChange,
  sound, onSoundChange,
  blocks, onResetProgress,
}: {
  tokens: Tokens;
  onDone: () => void;
  appearance: AppearanceSetting;
  onAppearanceChange: (next: AppearanceSetting) => void;
  rounds: Rounds;
  onRoundsChange: (next: Rounds) => void;
  warmup: Warmup;
  onWarmupChange: (next: Warmup) => void;
  sound: SoundPrefs;
  onSoundChange: (next: SoundPrefs) => void;
  blocks: number;
  onResetProgress: () => void;
}) {
  const { width } = useWindowDimensions();
  const narrow = width <= 480;
  const doneKbd = narrow ? undefined : '· esc';
  const [confirming, setConfirming] = useState(false);

  // disarm the two-step reset if the owner walks away
  useEffect(() => {
    if (!confirming) return;
    const t = setTimeout(() => setConfirming(false), 4000);
    return () => clearTimeout(t);
  }, [confirming]);

  const sliderWidth = narrow ? 140 : 200;

  const row = (
    label: string,
    caption: string,
    ctrl: React.ReactNode,
  ) => (
    <View style={[styles.row, { borderTopColor: tokens.hairline }]}>
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, { color: tokens.text }]}>{label}</Text>
        <Text style={[styles.caption, { color: tokens.textMuted }]}>{caption}</Text>
      </View>
      <View style={styles.rowControl}>{ctrl}</View>
    </View>
  );

  const valueRow = (label: string, value: string) => (
    <View style={[styles.row, { borderTopColor: tokens.hairline }]}>
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, { color: tokens.text }]}>{label}</Text>
      </View>
      <Text style={[styles.rowValue, { color: tokens.text, fontVariant: ['tabular-nums'] }]}>{value}</Text>
    </View>
  );

  const section = (label: string) => (
    <Text style={[styles.section, { color: tokens.textMuted, marginTop: narrow ? 22 : 24 }]}>{label}</Text>
  );

  const resetTap = () => {
    if (confirming) {
      onResetProgress();
      setConfirming(false);
    } else {
      setConfirming(true);
    }
  };

  return (
    <ScrollView style={[styles.root, { backgroundColor: tokens.canvas }]} keyboardShouldPersistTaps="handled">
      <Column>
        <Header
          tokens={tokens}
          left="settings"
          right={<QuietButton tokens={tokens} label="done" kbd={doneKbd} onPress={onDone} />}
        />

        {/* practice */}
        {section('practice')}
        {row(
          'rounds',
          'scored trials · default 20',
          <Segmented
            tokens={tokens}
            options={ROUNDS.map(String)}
            selected={String(rounds)}
            onSelect={(o) => onRoundsChange(Number(o) as Rounds)}
            segWidth={narrow ? 44 : 48}
          />,
        )}
        {row(
          'warmup',
          'unscored first · default 5',
          <Segmented
            tokens={tokens}
            options={WARMUP_OPTIONS.map((w) => (w === 0 ? 'off' : String(w)))}
            selected={warmup === 0 ? 'off' : String(warmup)}
            onSelect={(o) => onWarmupChange((o === 'off' ? 0 : Number(o)) as Warmup)}
            segWidth={56}
          />,
        )}

        {/* experience */}
        {section('experience')}
        {row(
          'appearance',
          'auto follows the system setting',
          <Segmented
            tokens={tokens}
            options={['light', 'dark', 'auto']}
            selected={appearance}
            onSelect={(o) => onAppearanceChange(o as AppearanceSetting)}
            segWidth={narrow ? 56 : 64}
          />,
        )}
        {row(
          'sound',
          'spoken letters each trial',
          <Segmented
            tokens={tokens}
            options={['on', 'off']}
            selected={sound.on ? 'on' : 'off'}
            onSelect={(o) => onSoundChange({ ...sound, on: o === 'on' })}
            segWidth={56}
          />,
        )}
        {row(
          'voice',
          narrow ? 'spoken voice' : 'samantha en-US · daniel en-GB · karen en-AU',
          <Segmented
            tokens={tokens}
            options={[...VOICES]}
            selected={sound.voice}
            onSelect={(o) => onSoundChange({ ...sound, voice: o as SoundPrefs['voice'] })}
            segWidth={narrow ? 84 : 96}
          />,
        )}
        {row(
          'volume',
          'loudness of spoken letters',
          <View style={styles.sliderRow}>
            <Host style={{ width: sliderWidth }} matchContents={false} seedColor={tokens.text} colorScheme={tokens.appearance}>
              <Slider value={sound.volume} onValueChange={(volume: number) => onSoundChange({ ...sound, volume })} min={0} max={1} />
            </Host>
            <Text style={[styles.sliderValue, { color: tokens.textMuted, fontVariant: ['tabular-nums'] }]}>
              {Math.round(sound.volume * 100)}%
            </Text>
          </View>,
        )}
        {row(
          'speed',
          'playback rate · pitch corrected',
          <View style={styles.sliderRow}>
            <Host style={{ width: sliderWidth }} matchContents={false} seedColor={tokens.text} colorScheme={tokens.appearance}>
              <Slider value={sound.rate} onValueChange={(rate: number) => onSoundChange({ ...sound, rate })} min={0.75} max={1.25} />
            </Host>
            <Text style={[styles.sliderValue, { color: tokens.textMuted, fontVariant: ['tabular-nums'] }]}>
              {sound.rate.toFixed(2)}×
            </Text>
          </View>,
        )}

        {/* history */}
        {section('history')}
        {valueRow('blocks recorded', String(blocks))}
        {narrow ? (
          <PressableReset tokens={tokens} confirming={confirming} onPress={resetTap} />
        ) : (
          row(
            'reset progress',
            'clears level, best and history · tap again to confirm',
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={confirming ? 'confirm reset' : 'reset progress'}
              onPress={resetTap}
              style={[
                styles.resetNarrow,
                {
                  borderColor: tokens.hairlineStrong,
                  backgroundColor: confirming ? tokens.inverse : 'transparent',
                },
              ]}
            >
              <Text style={[styles.resetNarrowText, { color: confirming ? tokens.onInverse : tokens.text }]}>
                {confirming ? 'confirm' : 'reset'}
              </Text>
            </Pressable>,
          )
        )}

        {/* about */}
        {section('about')}
        {valueRow('version', '1.0.0')}
        {valueRow('protocol', 'jaeggi et al. · adaptive dual n-back')}
        {valueRow('stored', 'this device only')}

        <Text style={[styles.footnote, { color: tokens.textMuted }]}>
          {narrow ? 'changes save immediately' : 'changes save immediately · esc returns'}
        </Text>
        <View style={{ height: 32 }} />
      </Column>
    </ScrollView>
  );
}

// full-width isolated reset (mobile): label left, micro confirm hint right; inverse when armed
function PressableReset({
  tokens, confirming, onPress,
}: {
  tokens: Tokens;
  confirming: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={confirming ? 'confirm reset' : 'reset progress'}
      onPress={onPress}
      style={[
        styles.resetWide,
        {
          borderColor: tokens.hairlineStrong,
          backgroundColor: confirming ? tokens.inverse : 'transparent',
        },
      ]}
    >
      <Text style={[styles.resetLabel, { color: confirming ? tokens.onInverse : tokens.text }]}>
        {confirming ? 'confirm reset' : 'reset progress'}
      </Text>
      <Text style={[styles.resetHint, { color: confirming ? tokens.onInverse : tokens.textMuted }]}>
        tap again to confirm
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  section: {
    fontSize: TYPE.micro,
    fontFamily: FONTS.medium,
    letterSpacing: 1.1,
    marginBottom: 8,
  },
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingVertical: 10,
    gap: 12,
  },
  rowText: { flex: 1 },
  rowLabel: { fontSize: TYPE.body, fontFamily: FONTS.regular },
  caption: { fontSize: TYPE.micro, fontFamily: FONTS.regular, marginTop: 2 },
  rowControl: { flexShrink: 0 },
  rowValue: { fontSize: TYPE.label, fontFamily: FONTS.regular, textAlign: 'right', flexShrink: 1 },
  sliderRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sliderValue: { width: 44, textAlign: 'right', fontSize: TYPE.label, fontFamily: FONTS.regular },
  footnote: { fontSize: TYPE.micro, fontFamily: FONTS.regular, letterSpacing: 0.4, marginTop: 24 },
  resetWide: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 2,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
    marginTop: 8,
  },
  resetNarrow: {
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 2,
  },
  resetNarrowText: { fontSize: TYPE.label, fontFamily: FONTS.regular },
  resetLabel: { fontSize: TYPE.body, fontFamily: FONTS.regular },
  resetHint: { fontSize: TYPE.micro, fontFamily: FONTS.medium, letterSpacing: 1.1 },
});
