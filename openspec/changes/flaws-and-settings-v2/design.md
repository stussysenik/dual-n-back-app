## Context

V1 ships as a static Expo web build deployed to Vercel (CLI path only; git-integrated deploy BLOCKED — JOURNAL 2026-11-14) with Expo Go as the dev target (SDK 58, `package.json`). Data layer is AsyncStorage only; protocol is frozen normative (`src/core/protocol.ts`, port of the archived `modules/core.lua`); tokens (`src/theme/tokens.ts`) are a single ink-on-paper set for both appearances. The delta spec (`docs/superpowers/specs/2026-11-14-flaws-and-settings-v2.md`) is approved-scope once the owner signs the mock; this design follows it.

## Goals / Non-Goals

**Goals:**
- Settings screen as a grouped list reusing existing primitives (`Segmented`, outline/quiet buttons) — no new design language.
- Trend strip as a pure render of `history` (12-cap FIFO) — no schema change for trend.
- Storage schema v2, additive; v1→v2 migration writes `v: 2` on next persist.
- Responsive 390px rules without unmounting desktop behavior.

**Non-Goals:**
- Per-modality trend split; > 12 blocks displayed; export — out of scope (spec).
- Any second hue, gradients, shadows — never.
- Protocol changes without owner's explicit Open Questions 2–3.
- Haptics, icon/splash refresh — separate change.

## Decisions

1. **Runtime appearance resolution** — `useColorScheme()` (react-native) read at the theme root; `auto` maps to it, `light`/`dark` override it. Alternatives: Appearance API subscription in storage (rejected — splits source of truth), CSS media query on web only (rejected — must work on iOS). `resolve(scheme)` in `tokens.ts` takes a `ColorScheme | Appearance-like` input; existing call sites keep one token set.
2. **Schema v2 with explicit migration** — `SCHEMA_V = 2`; `isValidStateV1` kept for read-path validation of v1 payloads; v2 is a superset (appearance enum widened). On load: valid v1 → normalize → return (first persist writes v: 2). Garbage → defaults. `auto` is never inferred from a v1 payload. Alternatives: in-place string coercion (rejected — silent reinterpretation), force-reset v1 saves (rejected — loses user data without need).
3. **Trend accuracy = mean of non-null modality accuracies** — one honest strip, no schema additions. Alternatives: dual-only or modality-specific strips (rejected — clutter, out of scope).
4. **Below-baseline bars in `hairlineStrong`** — same hue family, encodes the 50% adaptation boundary without a second hue. Derivation lives in a pure `trendModel(history)` in `src/core/trend.ts` (unit-testable; screen stays a dumb render).
5. **Session-header `settings` abandons the block** — same as Esc: unwind without persist. Reset-via-header is unreachable (block unsaved), so no extra unsaved-work confirmation is required; the control is quiet and adjacent to `trial`, never over the abort row.
6. **Reset two-step in ink** — first tap flips the row into `tap again to confirm`; blur, navigation, or second tap outside resolves it. Red would violate the one-accent rule. Alternatives: destructive-confirm dialog (rejected — heavier than the action deserves; the data loss is only training history).
7. **Responsive without new tokens** — numeral `56` desktop / `40` mobile via a `useBreakpoint`-style style switch or a width prop at the call sites; tap cues ≥ 56pt (ramp), rows ≥ 52→56pt; gutters on the 4-pt ramp; MM-DD dates under 480px.
8. **Settings is a scene, not a route** — the repo has no `src/app/` router; V1 switches scenes via local state in `src/App.tsx`. Settings becomes a fourth scene (`home | session | summary | settings`) with the settings control in the home header and the session header. Expo Router migration is its own change.
9. **Sound prefs are one object in schema v2** — `sound: { on, volume, rate, voice }` (defaults: on, 1.0, 1.0, samantha). Volume/rate are free-form continuous controls (owner: "customizable gosh … slider or whatever"), rendered with the universal `@expo/ui` Slider (owner approved that dep 2026-11-14; native SwiftUI/Compose/web, Expo Go-compatible). Voice adds two pre-generated WAVs sets (`say -v Daniel`, `say -v Karen`, `loudnorm -16`) — no runtime TTS; `playbackRate` carries `rate` with pitch correction; `off` skips `playLetter` and nothing else owns mute.
10. **Protocol parameterization** — `generate(seed, mode, level, { warmup = 5, scored = 20 })`; match target per stream becomes `round(0.25 × scored)` with the 4-forced floor dropped to 2 (10 trials: 3; 20: 5 — identical to V1 behavior; 30: 8). `warmup: 0` runs zero unscored trials. Attributes live on `Generated`/`SessionState`; `TRIALS`/`WARMUP` exports remain as V1 defaults for compat. Match designation and 80/50 adaptation unchanged.

## Risks / Trade-offs

- [Protocol param changes (rounds/warmup) re-derive designation logic and match-rate tests] → hard gate: `training-config` tasks execute only after owner's written yes to Open Questions 2–3; tests re-run per length before merge.
- [Mobile tap rows crowd 640pt height] → known trade recorded in design.md (mock revision 2); verified at 390×844 in review shots; if the real app cannot afford it, owner calls it at the pixel gate.
- [`auto` + web on Vercel] — `useColorScheme` on web reflects `prefers-color-scheme`; SSR/static can flash the wrong set → acceptable: web is a build preview, iOS is the target; no inline script in the static build.
- [AsyncStorage unchanged on web (localStorage shim)] → schema v2 migration path is identical on both platforms; no platform branching needed.
- [Uncommitted spec/mock/journal at time of scaffold] → commit only after owner's yes (previous turn's gate stands); OpenSpec artifacts stay in working tree as part of the same change.
- [`openspec` CLI v1.2.0 < docs latest] — instructions templates fetched from CLI itself govern; schema verification via `openspec validate` at archive time (if supported by v1.2.0; otherwise manual check against tasks.md).

## Migration Plan

1. Land behind the owner's yes: tokens/responsive primitives → session-feedback → progress-trend → settings-screen (with appearance-auto schema v2) → training-config (gated).
2. `npm test` + `npm run typecheck` green before every commit.
3. Deploy: `npm run build:web` → `vercel deploy --prod` (CLI only; never touch deployment protection).
4. Rollback: git revert; schema v2 is additive and backward-readable (v1 loader retained), so a revert needs no data action.

## Open Questions

Owner's, carried from the spec — nothing ships without these:
1. Mock v2 yes/no against `shot.png`.
2. `rounds` 10/20/30 — approve?
3. `warmup` off — approve? (default stays 5)
4. `appearance` auto — schema v2 approval.
5. `sound` off = skip `playLetter` entirely — confirm.
6. Session-header `settings` — keep, or home-only?
