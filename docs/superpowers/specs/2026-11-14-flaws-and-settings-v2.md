# Spec Delta: flaws & settings — dual n-back V2 change

Status: **proposed — not approved** · Date: 2026-11-14 · Base: `docs/design-spec.md` (dual n-back V1, normative) · Pixel reference: `docs/mocks/2026-11-14-flaws-settings/` (mock v2, owner's yes pending)

This is a delta spec. Everything the V1 spec says still holds except where this document changes it, and except where V1 contradicts itself post-pivot (its `Engine: Defold` line describes attempt #1; attempt #2 is Expo — recorded here, not hand-corrected in V1).

ASSUMPTIONS
1. The live app (`dual-n-back-app`, Expo web + iOS) is the target; the Defold repo is frozen and untouched by this change.
2. The mock v2 at `docs/mocks/2026-11-14-flaws-settings/` is the pixel reference; production does not move until the owner says yes against `shot.png`.
3. No new dependencies. No network. `AsyncStorage` stays the entire data layer.
4. The frozen protocol's normative rules (25 scored trials → now rounds-parameterized **only if** approved; match designation; 80/50 adaptation; clamp 1–9) change only through Open Questions 2–3, never silently.

## Objective

The V1 app tells the truth but shows almost none of it. The owner's review produced four defects and one missing surface: no settings page; progress invisible (a `blocks` count is not a measure); session pressed-state inverted (a press fades the control it pressed); nothing verified at 390px; and per IxDF/HIG/Laws-of-UX fundamentals, the layout lacks objective grid discipline. This change fixes those, adds a settings surface, and renders the trend the protocol already records.

Users: the same single person training daily. Success is them seeing their accuracy trajectory, hitting a real settings screen, and using the app on a phone.

## Capability map

| Module id | Responsibility | Depends on |
|---|---|---|
| `responsive-shell` | 390px layout rules: full-width tap cues, full-width start, no keyboard hints, numeral 40, gutters | all screens |
| `session-feedback` | Pressed cue fills inverse; settings quiet control in session header (abandons block unsaved, opens settings) | session flow |
| `progress-trend` | Last-12-block accuracy bars + dashed 50% baseline on home; plain-language caption; history column headers | storage (history) |
| `settings-screen` | Grouped list: practice / experience / history / about; reset two-step and isolated; appearance moved off home | storage (schema v2), theme |
| `training-config` | `rounds` 10/20/30 and `warmup` off/5 — **protocol-touching, gated on Open Questions 2–3** | protocol |
| `appearance-auto` | `auto` appearance (follows system), additive storage schema v2 | storage |

Build order: `responsive-shell` + `session-feedback` (pure UI) → `progress-trend` → `settings-screen` → `appearance-auto` (schema) → `training-config` (gated).

## Commands

```
Test:     npm test
Typecheck: npm run typecheck
Dev:      npm run web
Build:    npm run build:web
Deploy:   vercel deploy --prod   # git auto-deploy is BLOCKED (see JOURNAL 2026-11-14); CLI path works
```

## Project structure (touched)

```
src/screens/SettingsScreen.tsx   new — grouped list, reuses Segmented + OutlineButton patterns
src/screens/HomeScreen.tsx       trend strip, history column headers, appearance row removed, header gains settings
src/screens/SessionScreen.tsx    pressed cue fill inverse; header gains settings (abandons block)
src/screens/SummaryScreen.tsx    untouched
src/state/storage.ts             schema v2 (appearance 'auto'; blocks/best/level unchanged) + migration from v1
src/core/protocol.ts             rounds/warmup parameters — ONLY if Open Questions 2–3 are approved
src/theme/tokens.ts              numeral stays 56 desktop / 40 mobile via responsive style, not a new token
src/components/                  no new primitives; Segmented gains a small size if needed
docs/mocks/2026-11-14-flaws-settings/   pixel reference (throwaway, never imported)
```

## Code style

Named styles, tokens only, no raw hex outside `tokens.ts`. Snippet of the target idiom (settings row, from the mock):

```tsx
<View style={[s.row, { borderBottomColor: tokens.hairline }]}>
  <View>
    <Text style={[s.k, { color: tokens.text }]}>rounds</Text>
    <Text style={[s.sub, { color: tokens.textMuted }]}>scored trials per block · default 20</Text>
  </View>
  <Segmented tokens={tokens} options={['10', '20', '30']} selected={String(rounds)} onSelect={...} segWidth={56} />
</View>
```

## Testing strategy

- `npm test` (vitest) — the protocol and storage suites stay green; new tests: storage v1→v2 migration (valid v1 loads, garbage resets, `auto` round-trips), trend selector as a pure function over history (12-cap, below-50 flag), reset semantics (level/best/history cleared, appearance kept).
- `training-config` (if approved): generation and designation re-derived for 10/20/30 scored trials; match-rate assertions re-run per length.
- Screens: no component tests (house V1 precedent); verification is `typecheck` + shot-based review against the mock + owner playthrough.
- Pixels gate: production screenshot diffed against the mock by the owner, not by me.

## Boundaries

- **Always:** vitest green before every commit · typecheck clean · both appearances from one token set · lower-case copy, no exclamation marks · controls ≥ 44pt · radius ≤ 4 · hairlines only as separators · aborts never write · journal entry per shipped change.
- **Ask first:** any protocol parameter change · storage schema change · anything that resets user data · adding a dependency · changing Vercel project settings (the git deploy is BLOCKED; do not touch deployment protection).
- **Never:** a second hue · gradients or shadows · keyboard hints on touch viewports · saving on abort · celebrating the user · committing the mock's example numbers as real data logic.

## Success criteria

1. Settings is reachable from home (header quiet control) and from session (abandons the block unsaved, exactly Esc semantics); every control ≥ 44pt; sections labeled `practice` / `experience` / `history` / `about`; `reset progress` is isolated, ink (not red), and requires a second tap.
2. `appearance` supports `light` / `dark` / `auto`; a v1 save migrates and loads with `appearance: 'auto'` meaning follow-system.
3. Home renders the trend strip from `history` when ≥ 1 block exists: one bar per block (oldest→newest, 12 max), dashed 50% baseline, below-line bars in `hairlineStrong`; empty state unchanged (`no blocks yet`).
4. Home history gains micro column headers (`date · mode · level · acc`).
5. At 390px: tap cues full-width ≥ 56pt, no keyboard hints anywhere, `start` full-width, numerals 40pt, column dates MM-DD; ≥ 44pt targets everywhere.
6. Session pressed cue fills inverse (its key glyph flips on-inverse) during the response window.
7. No second hue, no gradient, no shadow appears anywhere; both appearances pass a visual check against the mock.
8. `npm test` and `npm run typecheck` are green; no new warnings.
9. Aborting from the session header's settings control writes nothing.

## Out of scope (deferred)

- Per-modality trend split — home stays one honest strip; revisit after daily use.
- History export / > 12 blocks displayed — storage caps at 12 FIFO; changing the cap is a schema decision, not this change.
- Haptics, icon/splash refresh, iOS-native polish — separate change if wanted.
- Onboarding tutorial — V1 spec: home explains everything that matters.
- The stale `Engine: Defold` line in `docs/design-spec.md` — recorded here; V1 stays intact for the record.
- Vercel git-integration deployment — BLOCKED at the platform side (JOURNAL 2026-11-14); the CLI deploy path remains the working one.

## Open questions (owner's)

1. Mock v2 — yes or no against `shot.png`?
2. `rounds` 10/20/30 — approve? (protocol changes: match designation and the 200-seed match-rate assertions re-derive per length)
3. `warmup` off — approve? (same class of change; default stays 5)
4. `appearance` auto — approve storage schema v2 (additive: absent `appearance: 'auto'` ⇒ treat as auto? no — v1 saves explicitly store `light`/`dark`; `auto` only from the new control. Migration: none needed, additive).
5. `sound` off = skip `playLetter` entirely — confirm that's the whole behavior you want (no OS-level mute).
6. Session-header `settings` (abandon-and-open) — keep, or session stays clean and settings stays home-only?

Nothing in this spec is implemented until the owner approves this document and the mock.
