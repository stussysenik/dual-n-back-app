## ADDED Requirements

### Requirement: Grouped settings screen
A settings screen SHALL exist with four labeled sections in order: `practice`, `experience`, `history`, `about`. Every control SHALL be ≥ 44pt and sections SHALL stay ≤ 2-3 options each.

#### Scenario: Sections render
- **WHEN** the settings screen opens
- **THEN** the four sections render in order with uppercase-micro labels, ink-on-paper, in both appearances

#### Scenario: Reachable from home
- **WHEN** the user activates the quiet `settings` control in the home header
- **THEN** the settings screen opens; activating it from settings by the same control or `done` / `esc` returns to the origin screen

### Requirement: Appearance relocated to settings
The `appearance` control (`light` / `dark` / `auto`) SHALL live in settings under `experience` and SHALL be removed from the home screen. The sound rows (`sound`, `voice`, `volume`, `speed`) SHALL render there too (see the `sound-prefs` capability).

#### Scenario: Home has no appearance row
- **WHEN** home renders
- **THEN** no appearance control appears anywhere on it

### Requirement: Reset progress — isolated, two-step, ink
`reset progress` SHALL clear `level`, `best`, `history`, and `blocks` while keeping `appearance` and all other settings (sound, rounds, warmup); it SHALL require a second tap to confirm and SHALL render in ink, never red.

#### Scenario: Two-step confirm
- **WHEN** the user taps `reset`
- **THEN** the control enters a confirm state (`tap again to confirm`); a second tap clears level/best/history/blocks and keeps appearance; any other navigation or timeout cancels the confirm state

#### Scenario: Reset keeps appearance
- **WHEN** reset completes with appearance set to `dark` or `auto`
- **THEN** the appearance value after reset equals the value before reset

### Requirement: About section — three grouped rows
`about` SHALL render as three rows in the same grouped-list component as the rest of the screen: `version 1.0.0`, `protocol jaeggi et al. · adaptive dual n-back`, `stored this device only`. No marketing prose and no new typefaces.

#### Scenario: About renders as rows
- **WHEN** the settings screen opens
- **THEN** the about section renders exactly those three rows in the shared row component

### Requirement: History section — blocks recorded
`history` SHALL render a row naming the number of recorded blocks (`blocks recorded · <n>`).

#### Scenario: Count matches storage
- **WHEN** `blocks` in storage is 41
- **THEN** the row shows `41`
