## ADDED Requirements

### Requirement: Trend strip on home
Home SHALL render a trend strip of per-block accuracy bars from `history` when at least one block exists: one bar per block, oldest→newest, maximum 12; a dashed 50% baseline; bars below the line rendered in `hairlineStrong`; other bars in ink.

#### Scenario: Strip renders from history
- **WHEN** `history` contains ≥ 1 block and home mounts
- **THEN** one bar renders per history row (oldest→newest, at most 12) over a dashed 50% baseline

#### Scenario: Below-baseline emphasis
- **WHEN** a block's accuracy is below 50%
- **THEN** its bar renders in `hairlineStrong` (muted, same hue family — never a second hue)

#### Scenario: Empty history
- **WHEN** `history` is empty
- **THEN** the empty state stays `no blocks yet` and no strip renders

### Requirement: Plain-language caption and end labels
The strip SHALL carry `oldest` / `newest` end labels and a caption stating the rule in plain language (`80% levels up · 50% levels down`).

#### Scenario: Caption present
- **WHEN** the trend strip renders
- **THEN** the caption and both end labels are visible and legible at 390px

### Requirement: History column headers
Home history SHALL gain micro column headers `date · mode · level · acc` so the rows read as level and accuracy at a glance.

#### Scenario: Headers render
- **WHEN** the history list renders
- **THEN** the four micro headers render above the rows, aligned to their columns, in both appearances

### Requirement: Accuracy derivation
A block's trend accuracy SHALL be the mean of its non-null `acc_visual` / `acc_audio` fields.

#### Scenario: Dual block
- **WHEN** a block row carries both `acc_visual` and `acc_audio`
- **THEN** its bar height uses `(acc_visual + acc_audio) / 2`

#### Scenario: Single-modality block
- **WHEN** a block row carries only one `acc_*` field
- **THEN** its bar height uses that value
