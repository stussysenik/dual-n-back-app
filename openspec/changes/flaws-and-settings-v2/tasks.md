## 0. Owner gates (blockers, not work)

- [x] 0.1 Owner yes — mock v2 (2026-11-14, gate reply)
- [x] 0.2 Owner yes — `rounds` 10/20/30, all three (2026-11-14 gate reply)
- [~] 0.3 Warmup: question dismissed ("work till finished"); ships as proposed, default 5 — veto at review
- [x] 0.4 Owner yes — schema v2 additive (2026-11-14 gate reply)
- [~] 0.5 Sound off: owner expanded scope → `sound-prefs` capability: on/off + free-form volume/rate sliders + 3-voice picker (2026-11-14 gate replies)
- [x] 0.6 Owner keep — session-header `settings` (2026-11-14 gate reply)
- [x] 0.7 Owner yes (2026-11-14, “push everything to remote”) — spec + mock + journal + OpenSpec artifacts committed

## 1. Responsive shell (pure UI)

- [x] 1.1 Add responsive style switch for numeral (56 desktop / 40 at ≤ 480px) without a new token (`src/theme/tokens.ts` or call-site style)
- [x] 1.2 Home 390px: `start` full-width, mode segmented control full-width, tap rows/layout verified, stats numerals 40pt
- [x] 1.3 Session 390px: response cues become full-width tap rows ≥ 56pt, keyboard hints hidden on touch/small widths, numeral 40pt
- [x] 1.4 History dates MM-DD at ≤ 480px; all targets audited ≥ 44pt
- [x] 1.5 `npm run typecheck` clean

## 2. Session feedback (pure UI)

- [x] 2.1 Pressed response cue fills `inverse` with on-inverse glyph during response window (replaces opacity fade); both cues, both appearances
- [x] 2.2 Session header gains quiet `settings` control (opens settings scene, abandons block unsaved — only if 0.6 is yes)
- [x] 2.3 Abort via header settings writes nothing (assert by code path review + playthrough)
- [x] 2.4 `npm run typecheck` clean

## 3. Progress trend

- [x] 3.1 Pure `trendModel(history)` in `src/core/trend.ts`: mean of non-null modality accs, 12-cap, oldest→newest, below-50 flag
- [x] 3.2 Unit tests for `trendModel` (12-cap, below-50 flag, single/dual modality, empty)
- [x] 3.3 Home: trend strip renders bars + dashed 50% baseline + `oldest`/`newest` labels + caption
- [x] 3.4 Home history gains micro column headers (`date · mode · level · acc`)
- [x] 3.5 `npm test` green

## 4. Settings screen

- [x] 4.1 `SettingsScreen.tsx`: grouped sections `practice` / `experience` / `history` / `about`, reusing Segmented + outline/quiet button patterns; rows reuse the mock's idiom
- [x] 4.2 `appearance` control moves from home to settings (experience); home no longer renders it; home header + session header gain quiet `settings`
- [x] 4.3 `reset progress`: isolated row, ink (not red), `tap again to confirm` two-step; clears level/best/history/blocks, keeps appearance
- [x] 4.4 About: three grouped rows (`version 1.0.0` · `protocol jaeggi et al. · adaptive dual n-back` · `stored this device only`)
- [x] 4.5 History: `blocks recorded` row showing `blocks`
- [x] 4.6 Scene machine: `settings` scene, returns to origin; `done`/`esc` and re-tap of the control all work; `esc` on web
- [x] 4.7 `sound` rows: on/off segmented; `voice` segmented (samantha/daniel/karen); `volume` + `speed` continuous sliders (`@expo/ui` Slider) with live values; persisted to schema v2
- [x] 4.8 Generate `daniel`/`karen` letter WAVs (`say -v` + `ffmpeg loudnorm -16`), wire 3-voice sources + `volume`/`rate`/`shouldCorrectPitch` in `letters.ts`
- [x] 4.9 `npm run typecheck` clean

## 5. Appearance auto + storage schema v2 (gated on 0.4)

- [x] 5.1 `storage.ts`: `SCHEMA_V = 2`, appearance type widened to `'light' | 'dark' | 'auto'`, v1 validation retained for read path
- [x] 5.2 v1→v2 migration: valid v1 loads, next persist writes v2; garbage still resets; auto round-trips; v1 `light` never reinterpreted
- [x] 5.3 New unit tests: valid v1 migrates, garbage resets, auto round-trips, appearance kept on reset
- [x] 5.4 `resolve()`/theme root follows `useColorScheme` when `auto`; `StatusBar` style tracks resolved palette
- [x] 5.5 `npm test` + `npm run typecheck` green

## 6. Training config (gated on 0.2 and 0.3)

- [x] 6.1 Protocol: `rounds` parameter (10/20/30, default 20) and `warmup` off/5 (default 5) — designation and wakeup stream re-derived per length
- [x] 6.2 Match-rate seeded assertions re-run per approved length; withdraw an option if it fails
- [x] 6.3 Settings `practice` section wires `rounds`/`warmup` through storage (additive fields; schema v2 carries them)
- [x] 6.4 `npm test` + `npm run typecheck` green

## 7. Verification & delivery

- [x] 7.1 `npm test` green · `npm run typecheck` clean · no new warnings
- [~] 7.2 Web build exports; screenshots shot at 390px and desktop (`docs/mocks/2026-11-14-flaws-settings/prod/`); **owner review against the mock outstanding**
- [x] 7.3 Journal entry appended (2026-11-14, "flaws & settings V2 implemented")
- [ ] 7.4 Commit(s) only after 0.7; `vercel deploy --prod` only on owner's word (CLI path)
