# dual n-back — flaws & settings mock · design decisions

2026-11-14 · mock for the owner's yes · throwaway · production code only after the yes

Numbers everywhere (level 2, 12, 41, accuracies, dates) are illustrative.

## flaws this mock addresses

1. **no settings page** — new screen, entered from the home header (`settings · s` on desktop, `settings` on mobile). Grouped list per Apple HIG / Checklist Design: `practice`, `experience`, `history`, `about`. Sections ≤ 2 options each (Hick's law). Destructive action isolated, full-width, two-step (`reset progress` → tap again to confirm), in ink — not red; the design has one accent and stays monochrome.
2. **progress invisible** — `blocks` on home is a count, not a measure. Added a trend strip: accuracy per block over the last 12, hairline 50-mark baseline, bars ink, bars below the line in `hairlineStrong` (muted, same hue family — the adaptation boundary encoded without a second hue). Caption states the rule: `80% levels up · 50% levels down`.
3. **pressed cue de-emphasised** — session pressed state rendered as opacity 0.55. Inverted feedback violates the feedback fundamentals (visibility of system status); pressed key box now fills inverse with on-inverse glyph — same language as the selected segment.
4. **not verified mobile** — three mobile frames at 390×844: stats numerals drop to 40pt, keyboard hints (`· space`, `a`/`l`) are desktop-only and disappear, the two response cues become full-width tap rows ≥ 52pt (Fitts), `start` is full-width, date column shortens to MM-DD.
5. **appearance in two places** — the home row duplicated what a settings page is for; removed from home, lives in settings (jakob's law: settings live in settings). The `b` keyboard shortcut stays.

## decisions the spec left open (mine to propose, owner's to confirm)

- **`auto` appearance** (follow system) — the mock's default. Storage schema v1 only holds `light | dark`; shipping `auto` needs a schema v2 (additive: store `appearance: 'light' | 'dark' | 'auto'`, absent field ⇒ system). Owner sign-off required.
- **`rounds` (10 / 20 / 30)** — changes the protocol's scored-trial count. The protocol is normative (`src/core/protocol.ts`, port of `modules/core.lua`); the match designation and tests assume 20 scored trials. Owner sign-off + journal entry; tests re-derive or the option is dropped.
- **`warmup` off** — same class of change. Default stays 5. Owner sign-off required to ship.
- **`sound` on/off** — new setting; trivially shippable (skip `playLetter`), but it is still a behavior change and belongs with the rest of the yes.
- **settings entry point** — header quiet control rather than a gear icon: keeps the header free of icon-only controls and works on touch.
- **trend strip data source** — `history` already stores per-block accuracies (12-cap FIFO); the strip is a pure render of it. No schema change.

## not addressed here (named, stopped)

- iOS-native shell, haptics, splash/icon refresh — out of this mock.
- progress beyond 12 blocks / export — not in history schema.
- the normative protocol itself stays untouched unless the owner signs off on rounds/warmup.
- per-modality trend split — one strip only; two would crowd home.
- onboarding tutorial — spec says home explains everything; unchanged.

## verification

`shot.png` rendered via system Chrome (`playwright screenshot --channel chrome`, full-page, 2100px viewport). Frames: home ×2, session ×2, settings ×2 (light/dark, 960×640) + mobile ×3 (390×844, light). Overlap bug in settings fixed before this shot (footnote no longer prints over `about`).

Undo for this whole task: delete `docs/mocks/2026-11-14-flaws-settings/`.

## revision 2 — owner feedback (2026-11-14)

Owner annotated the v1 shot. Changes, per annotation:

- **mobile session "too close"** → grid→tap-cue gap now 24 (ramp), tap rows 56pt. Every off-ramp value pulled onto the ramp: 4 / 8 / 12 / 16 / 24 / 32 / 40 / 48 / 64 (4-pt base, Fluent 2 t-shirt scale; the app's TYPE scale stays micro 11 / label 13 / body 15 / title 17 / statement 26 / heading 22 / numeral 56 — already a ramp, kept).
- **settings "anti-slop" / "choose font"** → the free-floating `about` marketing lines are gone. About is now three rows in the same grouped-list component as everything else on the screen: `version 1.0.0` · `protocol jaeggi et al. · adaptive dual n-back` · `stored this device only`. One component language, no new typefaces (adding a display font would be a second voice in a one-voice design — rejected).
- **session "no settings page"** → settings is now reachable from the session header (`settings` quiet control, right side, next to `trial 4/20`). It abandons the block without saving and opens settings — same semantics as Esc, no new irreversibility. My call; reject at review if you want session clean.
- **home "clarity" ×4** → trend strip gains `oldest`/`newest` end labels and a plain-language caption (`one bar per block · dashed line 50% — below it, level may drop`); history gains a micro column header (`date · mode · level · acc`) so `3 → 4` and the right-aligned percent read as level and accuracy; the trend delta copy stays tabular with the direction muted.
- Fluent 2 used for the *method* (tokened ramp, 4px base, consistent control heights), not the look — this design stays ink-on-paper monochrome.

Known layout trade: desktop home lost the second caption line to fit three history rows in 640pt (bars 72→56, baseline 36→28, stats 32→24). If anything feels tighter than the real app can afford, say so at review.
