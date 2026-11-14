## Why

The V1 app tells the truth but shows almost none of it: no settings page, progress invisible (a `blocks` count is not a measure), session pressed-state inverted (a press fades the control it pressed), and no layout verified at 390px. The owner's review produced these defects plus a missing surface. This change fixes them, adds a settings screen, and renders the trend the protocol already records.

## What Changes

- New settings screen: grouped list (`practice` / `experience` / `history` / `about`), reachable from home and from session (abandon-and-open, Esc semantics), `reset progress` two-step isolated and in ink (not red). Appearance moves off home into settings.
- Home gains a trend strip: last 12 block accuracies as bars, dashed 50% baseline, bars below the line muted (`hairlineStrong`), plain-language caption; history gains micro column headers (`date · mode · level · acc`).
- Session pressed cue fills inverse (its key glyph flips on-inverse) during the response window.
- 390px shell: full-width tap cues ≥ 56pt, no keyboard hints, full-width `start`, numerals 40pt, MM-DD dates.
- Storage schema v2 (additive): `appearance: 'light' | 'dark' | 'auto'`, `auto` follows system; v1 saves migrate transparently.
- `rounds` 10/20/30 and `warmup` off (default 5) — **protocol-touching, gated on owner's Open Questions 2–3**; not shipped without that yes.
- `sound` on/off — new setting; skipping `playLetter` when off. **Scope expanded by owner 2026-11-14 (during gate review): sound becomes `sound-prefs` — on/off plus free-form volume and speed sliders and a three-voice picker (Samantha · Daniel · Karen), all persisted.**

## Capabilities

### New Capabilities
- `responsive-shell`: 390px layout rules applied to all screens (full-width tap cues, no keyboard hints, numeral 40pt, gutters, MM-DD dates)
- `session-feedback`: pressed cue fills inverse; session-header `settings` quiet control (abandons block unsaved, opens settings)
- `progress-trend`: last-12-block accuracy bars + dashed 50% baseline on home, plain-language caption, history column headers
- `settings-screen`: grouped-list settings screen with two-step isolated ink reset; appearance relocated from home
- `sound-prefs`: persisted sound preferences — on/off (skip `playLetter`), free-form volume slider (0–100%), rate slider (0.75–1.25), three-voice picker (Samantha/Daniel/Karen); stored in schema v2
- `training-config`: `rounds` 10/20/30 and `warmup` off/5 (protocol-touching; **approved by owner 2026-11-14: rounds yes all three; warmup question dismissed with "work till finished" — shipped as proposed (default 5), flagged in journal**)
- `appearance-auto`: `auto` appearance following the system setting; additive storage schema v2

### Modified Capabilities
- none (no existing OpenSpec specs; `docs/design-spec.md` V1 stays normative and intact)

## Impact

- Code: `src/screens/SettingsScreen.tsx` (new), `HomeScreen.tsx`, `SessionScreen.tsx`, `src/state/storage.ts` (schema v2 + migration), `src/core/protocol.ts` (rounds/warmup — only if Open Questions 2–3 approved), `src/theme/tokens.ts` (numeral 40 mobile via responsive style), `src/components/Segmented.tsx` (small size if needed).
- Data: AsyncStorage schema v2, additive; v1 → v2 migration; no new dependencies; no network.
- Tests: vitest — new storage migration suite, trend selector as pure function, reset semantics; protocol match-rate assertions re-derived per rounds length (10/20/30, warmup 0/5).
- New dependency: `@expo/ui` (universal Slider) — approved by owner 2026-11-14 ("keep it simple").
- Docs: mock at `docs/mocks/2026-11-14-flaws-settings/` is the pixel reference (throwaway); spec delta `docs/superpowers/specs/2026-11-14-flaws-and-settings-v2.md` governs scope; journal entries per shipped change.
- Deploy: Vercel prod via CLI only (git-integrated deploy BLOCKED, JOURNAL 2026-11-14); deployment protection untouched.
