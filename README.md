# dual n-back

What: a dual n-back trainer — 3×3 grid position (visual) + spoken letter (audio),
n trials back. Ink-on-paper monochrome design.

## the two repos

- **dual-n-back-app** (this repo) — attempt #2, the live app: Expo (web + iOS),
  deployed to Vercel at <https://dual-n-back-app.vercel.app>.
- **dual-n-back** — attempt #1 (Defold, desktop), **frozen 2026-11-14**. The
  record, not the product: the approved screens mock, the normative design
  spec, and the luajit tests this suite ports.

If you came here looking for the design rationale or the approved mock, they
live in the frozen repo; everything that ships to users ships from here.

## run

```
npm install
npm start
```

then: `npm run web` (browser) or `npm run ios` / `npm start` + Expo Go (phone).

## verify

```
npm test          # vitest — protocol + storage ports of the luajit suite
npm run typecheck
```

## deploy

Web: `npx expo export --platform web` → `dist/` static export, then deploy `dist/` to Vercel.

## the protocol (normative)

See `docs/design-spec.md`. In short: 9-cell grid, letters C H K L Q R S T;
5 warmup + 20 scored; 3 s per trial (fixation 500 → stimulus 500 → response 2000, +450 feedback);
~25% matches per stream; both modalities ≥ 80% → level up, either ≤ 50% → level down,
clamp 1–9, start at 2. Single modes judge one modality.

## layout

`src/core` — protocol (pure, tested) · `src/state` — storage schema v1 · `src/theme` — tokens ·
`src/screens` — home/session/summary · `src/components` — primitives

## history

Attempt #1 (Defold, desktop) frozen 2026-11-14 — see `JOURNAL.md` and
`docs/defold-attempt-journal.md`. Attempt #2 (this repo) is the web + iOS build.
