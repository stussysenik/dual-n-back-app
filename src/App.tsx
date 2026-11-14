// dual n-back — root. Scene machine: home → session → summary → (again|home); settings hangs off
// home and session headers and returns to home (from session the block is abandoned, same as Esc).
// Persisted settings write on change; block results write only at summary; aborts never write.
// `auto` appearance resolves through useColorScheme; `b` persists a concrete light/dark.
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, SafeAreaView, View, useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { fontFiles, resolve } from './theme/tokens';
import {
  loadState, persistState, recordBlock, resetProgress,
  type AppState, type Appearance, type AppearanceSetting, type ModeKey, type Rounds, type SoundPrefs, type Warmup,
} from './state/storage';
import {
  finalize, levelDelta,
  type Finalized, type Mode, type SessionState,
} from './core/protocol';
import { HomeScreen } from './screens/HomeScreen';
import { SessionScreen } from './screens/SessionScreen';
import { SummaryScreen } from './screens/SummaryScreen';
import { SettingsScreen } from './screens/SettingsScreen';

type Scene = 'home' | 'session' | 'summary' | 'settings';

const localDate = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export default function App() {
  const [fontsLoaded] = useFonts(fontFiles);
  const systemAppearance = useColorScheme();
  const [appState, setAppState] = useState<AppState | null>(null);
  const [scene, setScene] = useState<Scene>('home');
  const [mode, setMode] = useState<ModeKey>('dual');
  const [sessionKey, setSessionKey] = useState(0);
  const [summary, setSummary] = useState<{
    result: Finalized;
    levelBefore: number;
    levelAfter: number;
  } | null>(null);

  const appearance: AppearanceSetting = appState?.appearance ?? 'light';
  const resolvedAppearance: Appearance = appearance === 'auto'
    ? (systemAppearance === 'dark' ? 'dark' : 'light')
    : appearance;
  const tokens = resolve(resolvedAppearance);

  useEffect(() => {
    let alive = true;
    loadState().then((loaded) => {
      if (!alive) return;
      setAppState(loaded);
    });
    return () => { alive = false; };
  }, []);

  // every persisted setting flows through here: setState + write
  const update = useCallback((fn: (s: AppState) => AppState) => {
    setAppState((state) => {
      if (!state) return state;
      const next = fn(state);
      persistState(next);
      return next;
    });
  }, []);

  const setAppearanceSetting = useCallback((next: AppearanceSetting) => {
    update((s) => ({ ...s, appearance: next }));
  }, [update]);

  const toggleAppearance = useCallback(() => {
    // `b` always persists a concrete setting — `auto` is only ever chosen in settings
    const next: Appearance = resolvedAppearance === 'light' ? 'dark' : 'light';
    setAppearanceSetting(next);
  }, [resolvedAppearance, setAppearanceSetting]);

  const startSession = useCallback(() => {
    setSessionKey((k) => k + 1);
    setScene('session');
  }, []);
  const abortSession = useCallback(() => setScene('home'), []);
  const openSettings = useCallback(() => setScene('settings'), []);
  const closeSettings = useCallback(() => setScene('home'), []);

  const finishSession = useCallback((session: SessionState) => {
    const result = finalize(session);
    const levelBefore = session.level;
    const levelAfter = levelDelta(result, levelBefore, session.mode as Mode);
    setSummary({ result, levelBefore, levelAfter });
    update((state) => recordBlock(state, {
      d: localDate(),
      mode: session.mode as ModeKey,
      n: levelBefore,
      level_to: levelAfter,
      acc_visual: result.visual?.accuracy ?? null,
      acc_audio: result.audio?.accuracy ?? null,
    }));
    setScene('summary');
  }, [update]);

  // keyboard (web): space start/again · esc back · 1/2/3 mode · b appearance · s settings
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'b') { toggleAppearance(); return; }
      if (k === 's') {
        if (scene === 'settings') closeSettings();
        else if (scene === 'home' || scene === 'session') openSettings();
        return;
      }
      if (scene === 'home') {
        if (e.key === ' ') { e.preventDefault(); startSession(); }
        else if (k === '1') setMode('dual');
        else if (k === '2') setMode('visual');
        else if (k === '3') setMode('audio');
      } else if (scene === 'session') {
        if (e.key === 'Escape') abortSession();
      } else if (scene === 'summary') {
        if (e.key === ' ') { e.preventDefault(); startSession(); }
        else if (e.key === 'Escape') setScene('home');
      } else if (scene === 'settings') {
        if (e.key === 'Escape') closeSettings();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [scene, toggleAppearance, startSession, abortSession, openSettings, closeSettings]);

  if (!fontsLoaded || !appState) {
    return (
      <View style={{ flex: 1, backgroundColor: tokens.canvas, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={tokens.textMuted} />
      </View>
    );
  }

  const statFor = (m: ModeKey) => ({
    level: appState.level[m],
    best: appState.best[m],
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.canvas }}>
      <StatusBar style={resolvedAppearance === 'dark' ? 'light' : 'dark'} />
      {scene === 'home' && (
        <HomeScreen
          tokens={tokens}
          mode={mode}
          onModeChange={setMode}
          {...statFor(mode)}
          blocks={appState.blocks}
          history={appState.history}
          onStart={startSession}
          onOpenSettings={openSettings}
        />
      )}
      {scene === 'session' && (
        <SessionScreen
          key={sessionKey}
          tokens={tokens}
          mode={mode}
          level={appState.level[mode]}
          sound={appState.sound}
          length={{ warmup: appState.warmup, scored: appState.rounds }}
          onAbort={abortSession}
          onDone={finishSession}
          onOpenSettings={openSettings}
        />
      )}
      {scene === 'summary' && summary && (
        <SummaryScreen
          tokens={tokens}
          mode={mode}
          result={summary.result}
          levelBefore={summary.levelBefore}
          levelAfter={summary.levelAfter}
          blocks={appState.blocks}
          onAgain={startSession}
          onHome={() => setScene('home')}
        />
      )}
      {scene === 'settings' && (
        <SettingsScreen
          tokens={tokens}
          onDone={closeSettings}
          appearance={appState.appearance}
          onAppearanceChange={setAppearanceSetting}
          rounds={appState.rounds}
          onRoundsChange={(rounds: Rounds) => update((s) => ({ ...s, rounds }))}
          warmup={appState.warmup}
          onWarmupChange={(warmup: Warmup) => update((s) => ({ ...s, warmup }))}
          sound={appState.sound}
          onSoundChange={(sound: SoundPrefs) => update((s) => ({ ...s, sound }))}
          blocks={appState.blocks}
          onResetProgress={() => update(resetProgress)}
        />
      )}
    </SafeAreaView>
  );
}
