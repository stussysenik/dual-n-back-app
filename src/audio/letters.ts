// Letter audio — the eight spoken letters as module-scope players.
// Same WAVs the frozen Defold attempt generated (macOS say → ffmpeg, −16 LUFS-ish
// by loudnorm; the short-letter LUFS reading is unverifiable under ebur128 gating).
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

const sources: Record<string, number> = {
  C: require('../../assets/c.wav'),
  H: require('../../assets/h.wav'),
  K: require('../../assets/k.wav'),
  L: require('../../assets/l.wav'),
  Q: require('../../assets/q.wav'),
  R: require('../../assets/r.wav'),
  S: require('../../assets/s.wav'),
  T: require('../../assets/t.wav'),
};

const players: Record<string, AudioPlayer> = {};

export function playLetter(letter: string): void {
  const source = sources[letter];
  if (!source) return;
  const player = players[letter] ?? createAudioPlayer(source);
  players[letter] = player;
  // fire-and-forget: seek and replay — letters are sub-second
  player.seekTo(0);
  player.play();
}
