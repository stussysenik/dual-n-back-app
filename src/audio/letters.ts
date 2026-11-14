// Letter audio — three voice sets, each eight letters.
// All three generated with macOS `say` (Samantha/Daniel/Karen), pass-1 loudnorm −16 LUFS;
// Samantha = the V1 asset voice, regenerated-equivalent (assets untouched).
// Players are module-scope and fire-and-forget; letters are sub-second.
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import type { SoundPrefs, Voice } from '../state/storage';

const sources: Record<Voice, Record<string, number>> = {
  samantha: {
    C: require('../../assets/c.wav'), H: require('../../assets/h.wav'),
    K: require('../../assets/k.wav'), L: require('../../assets/l.wav'),
    Q: require('../../assets/q.wav'), R: require('../../assets/r.wav'),
    S: require('../../assets/s.wav'), T: require('../../assets/t.wav'),
  },
  daniel: {
    C: require('../../assets/daniel/c.wav'), H: require('../../assets/daniel/h.wav'),
    K: require('../../assets/daniel/k.wav'), L: require('../../assets/daniel/l.wav'),
    Q: require('../../assets/daniel/q.wav'), R: require('../../assets/daniel/r.wav'),
    S: require('../../assets/daniel/s.wav'), T: require('../../assets/daniel/t.wav'),
  },
  karen: {
    C: require('../../assets/karen/c.wav'), H: require('../../assets/karen/h.wav'),
    K: require('../../assets/karen/k.wav'), L: require('../../assets/karen/l.wav'),
    Q: require('../../assets/karen/q.wav'), R: require('../../assets/karen/r.wav'),
    S: require('../../assets/karen/s.wav'), T: require('../../assets/karen/t.wav'),
  },
};

const players: Record<string, AudioPlayer> = {};

export function playLetter(letter: string, prefs: SoundPrefs): void {
  if (!prefs.on) return; // off = no playback call at all; nothing else owns mute
  const voice = sources[prefs.voice];
  const source = voice?.[letter];
  if (!source) return;
  const key = `${prefs.voice}:${letter}`;
  const player = players[key] ?? createAudioPlayer(source);
  players[key] = player;
  player.volume = prefs.volume;
  player.playbackRate = prefs.rate;
  player.shouldCorrectPitch = true;
  // fire-and-forget: seek and replay — letters are sub-second
  player.seekTo(0);
  player.play();
}
