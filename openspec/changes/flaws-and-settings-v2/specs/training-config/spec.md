## ADDED Requirements

**GATE: this capability changes the frozen protocol. Owner approved rounds (10/20/30, all three) 2026-11-14. `warmup` question was dismissed with "work till finished"; it ships as proposed (off/5, default 5) and is flagged in the journal for veto at review.**

### Requirement: Rounds parameter
`rounds` SHALL be selectable as `10` | `20` | `30` scored trials per block, defaulting to `20`. Match designation, match-rate assertions, and the adaptation ladder SHALL be re-derived for each length; the 80/50 adaptation rule and the 1–9 level clamp remain unchanged.

#### Scenario: Rounds selection persists
- **WHEN** the user selects `10` in settings
- **THEN** subsequent blocks run 10 scored trials per mode and the choice survives app restart

#### Scenario: Designation re-derived
- **WHEN** a block of 10 scored trials completes
- **THEN** match designation is computed against the n-back lag within that block's stimulus stream, and level adaptation applies the same 80/50 thresholds as the 20-trial protocol

#### Scenario: Match-rate assertions per length
- **WHEN** the protocol test suite runs for each approved rounds value
- **THEN** the seeded match-rate assertions pass for that length (or the option is withdrawn)

### Requirement: Warmup off
`warmup` SHALL be selectable as `off` | `5` unscored warmup trials, defaulting to `5`. Choosing `off` SHALL run zero unscored trials before the scored stream.

#### Scenario: Warmup off
- **WHEN** the user selects `off`
- **THEN** a block starts directly with scored trials; no warmup trials are generated, shown, or counted

#### Scenario: Warmup default unchanged
- **WHEN** the user has never opened settings
- **THEN** warmup defaults to 5 unscored trials
