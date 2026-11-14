// dual n-back — root. Scene machine: home → session → summary → (again|home).
// Persisted appearance (a setting) writes on toggle; block results write only at summary.
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, SafeAreaView, View, useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { fontFiles, resolve } from './theme/tokens';
import {
  loadState, persistState, recordBlock,
  type AppState, type Appearance, type ModeKey,
} from './state/storage';
import {
  finalize, levelDelta,
  type Finalized, type Mode, type SessionState,
} from './core/protocol';
import { HomeScreen } from './screens/HomeScreen';
import { SessionScreen } from './screens/SessionScreen';
import { SummaryScreen } from './screens/SummaryScreen';

type Scene = 'home' | 'session' | 'summary';

const localDate = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export default function App() {
  const [fontsLoaded] = useFonts(fontFiles);
  const systemAppearance = useColorScheme();
  const [appearance, setAppearance] = useState<Appearance>('light');
  const [appState, setAppState] = useState<AppState | null>(null);
  const [scene, setScene] = useState<Scene>('home');
  const [mode, setMode] = useState<ModeKey>('dual');
  const [summary, setSummary] = useState<{
    result: Finalized;
    levelBefore: number;
    levelAfter: number;
  } | null>(null);

  const tokens = resolve(appearance);

  useEffect(() => {
    let alive = true;
    loadState().then((loaded) => {
      if (!alive) return;
      setAppState(loaded);
      setAppearance(loaded.appearance ?? (systemAppearance === 'dark' ? 'dark' : 'light'));
    });
    return () => { alive = false; };
  }, [systemAppearance]);

  const toggleAppearance = useCallback(() => {
    setAppearance((prev) => {
      const next: Appearance = prev === 'light' ? 'dark' : 'light';
      setAppState((state) => {
        if (state) persistState({ ...state, appearance: next });
        return state ? { ...state, appearance: next } : state;
      });
      return next;
    });
  }, []);

  const startSession = useCallback(() => setScene('session'), []);
  const abortSession = useCallback(() => setScene('home'), []);

  const finishSession = useCallback((session: SessionState) => {
    const result = finalize(session);
    const levelBefore = session.level;
    const levelAfter = levelDelta(result, levelBefore, session.mode as Mode);
    setSummary({ result, levelBefore, levelAfter });
    setAppState((state) => {
      if (!state) return state;
      const next = recordBlock(state, {
        d: localDate(),
        mode: session.mode as ModeKey,
        n: levelBefore,
        level_to: levelAfter,
        acc_visual: result.visual?.accuracy ?? null,
        acc_audio: result.audio?.accuracy ?? null,
      });
      persistState(next);
      return next;
    });
    setScene('summary');
  }, []);

  // keyboard (web): space start/again · esc back · 1/2/3 mode · b appearance
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'b') { toggleAppearance(); return; }
      if (scene === 'home') {
        if (e.key === ' ') { e.preventDefault(); startSession(); }
        else if (k === '1') setMode('dual');
        else if (k === '2') setMode('visual');
        else if (k === '3') setMode('audio');
      } else if (scene === 'session') {
        if (e.key === 'Escape') abortSession();
      } else if (scene === 'summary') {
        if (e.key === ' ') { e.preventDefault(); setScene('session'); }
        else if (e.key === 'Escape') setScene('home');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [scene, toggleAppearance, startSession, abortSession]);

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
      <StatusBar style={appearance === 'dark' ? 'light' : 'dark'} />
      {scene === 'home' && (
        <HomeScreen
          tokens={tokens}
          appearance={appearance}
          onToggleAppearance={toggleAppearance}
          mode={mode}
          onModeChange={setMode}
          {...statFor(mode)}
          blocks={appState.blocks}
          history={appState.history}
          onStart={startSession}
        />
      )}
      {scene === 'session' && (
        <SessionScreen
          key={`s-${Date.now()}`}
          tokens={tokens}
          mode={mode}
          level={appState.level[mode]}
          onAbort={abortSession}
          onDone={finishSession}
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
          onAgain={() => setScene('session')}
          onHome={() => setScene('home')}
        />
      )}
    </SafeAreaView>
  );
}
