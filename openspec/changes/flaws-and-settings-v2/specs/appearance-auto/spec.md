## ADDED Requirements

### Requirement: Auto appearance follows system
`appearance` SHALL support `light` | `dark` | `auto`. When `auto`, the resolved palette SHALL follow the OS color scheme and SHALL update live on system changes.

#### Scenario: Auto resolves by system
- **WHEN** appearance is `auto` and the system scheme is dark
- **THEN** all screens render the dark token set

#### Scenario: Auto tracks system live
- **WHEN** the system scheme flips while the app is foregrounded and appearance is `auto`
- **THEN** the rendered palette switches without app restart

### Requirement: Additive storage schema v2
Storage SHALL advance to schema v2: `appearance: 'light' | 'dark' | 'auto'`, all other fields unchanged. The v1→v2 migration SHALL be additive and SHALL NOT reset data.

#### Scenario: Valid v1 save migrates
- **WHEN** a valid schema-v1 save is loaded (`v: 1`, appearance `light` or `dark`)
- **THEN** it loads successfully and the next persist writes `v: 2`; `level`, `best`, `history`, `blocks` are unchanged

#### Scenario: Garbage still resets
- **WHEN** the stored payload fails validation for both v1 and v2
- **THEN** state resets to defaults (v2) rather than misreading

#### Scenario: Auto round-trips
- **WHEN** the user selects `auto` in settings and the app is closed and reopened
- **THEN** the loaded state stores `appearance: 'auto'` and the palette follows the system

#### Scenario: v1 appearance not reinterpreted
- **WHEN** a v1 save carries `appearance: 'light'`
- **THEN** it resolves to light — `auto` only ever originates from the new control, never from migrating a v1 save
