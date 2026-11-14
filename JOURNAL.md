# JOURNAL.md — dual-n-back-app (attempt #2)

Append-only. A changed mind is a new entry marking the old one superseded.
Attempt #1 (Defold desktop) lives in `../dual-n-back/JOURNAL.md`, frozen 2026-11-14.

## 2026-11-14 — Attempt #2 begins: Expo (web + iOS), web-first

- Owner decision (2026-11-14, verbal): deliverable is **web + iOS**, desktop third. Attempt #1 (Defold) cannot verify either target on this machine (no bob.jar, no Java, HTML5 export path unusable) and Vercel was ruled in "today", so attempt #2 is Expo (React Native + RN Web, one codebase). Attempt #1 is frozen, not deleted.
- Sibling repo `dual-n-back-app` created via `npx @expo/agent-cli new --template blank-typescript` — SDK v58.0.25, RN 0.88.1, React 19.3.0, zero errors from the scaffold itself.
- **Protocol ported 1:1, not re-derived.** `src/core/protocol.ts` reproduces `modules/core.lua`: same 3×3 visual domain + C,H,K,L,Q,R,S,T audio domain; 5 warmup + 20 scored; 3 s/trial budget; ~25% match rate (4..6 matches per 20 scored trials, asserted over 200 seeds); 5 warmup un-scored; designation stream drawn with a **separate** rng from the two stimulus streams (seed + 0x5bd1e995) so generation stays reproducible; adaptation both-modalities ≥ 0.8 → up, either ≤ 0.5 → down, clamp 1–9, start 2; single modes judge one modality. LCG step is exact under doubles (1664525·state + 1013904223 < 2^53).
- **Storage ported 1:1** as `src/state/storage.ts`: schema v1 identical to the Lua port — strict validation, garbage/wrong-version/truncated JSON all reset to defaults, history 12-cap FIFO, `best` only rises, `blocks` increments. The only write paths are the summary screen (`finishSession` → `recordBlock`) and the appearance toggle (a settings write, not a block result). Aborts never persist.
- **UI pixels gate held.** Screens are a port of the approved mock (`../dual-n-back/docs/mocks/2026-11-14-screens/`), not a redesign: ink-on-paper monochrome, one accent, hairline separators, radius ≤ 4, ≥ 44 pt controls, Inter bundled, tabular numerals, lower-case copy, no celebratory language. Light + dark from one semantic token set; appearance follows system until toggled.
- **Tests:** 26/26 vitest green (14 protocol + 12 storage). Commit `3e022e8` message says "24 vitest green" — miscount in the message; the actual and current number is 26 (see `npx vitest run` output). Correcting the record here rather than amending history.
- Commit `358f142` — screens + theme, typecheck clean (`npx @expo/agent-cli typecheck` → "no type errors").
- Not yet verified at this entry: the web bundle build (`expo export --platform web`), the Vercel deploy, and iOS/Expo Go runtime behavior. A clean typecheck is not a running app. These get their own entries.
- Carry-forward FYIs from the port: session header right shows `warmup — not scored` as raw copy (mock shows it as a status too); summary `acc` math combines modalities as a plain mean (matches mock's single "acc" text); `SessionScreen` remounts per block via `key={Date.now()}` (cheap, avoids stale session state); Expo scaffold icons/splash are the Expo defaults — owner has not asked to replace them.
- Assets carried over from the frozen attempt: the 8 letter WAVs and the three Inter TTFs (both already in `assets/`), `docs/design-spec.md` (the normative spec), `docs/defold-attempt-journal.md` (the attempt #1 record, cited by name from this file).
