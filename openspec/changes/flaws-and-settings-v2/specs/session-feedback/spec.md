## ADDED Requirements

### Requirement: Pressed cue fills inverse
During the response window, a press on a response cue SHALL fill it with `tokens.inverse` and render its key glyph on-inverse — never fade the control to communicate the press.

#### Scenario: Audio cue pressed
- **WHEN** the user presses the audio cue during the response window
- **THEN** the cue fills inverse with its glyph on `tokens.onInverse`, matching the selected-segment language

#### Scenario: Visual cue pressed
- **WHEN** the user presses the visual cue during the response window
- **THEN** the visual cue (not the audio cue) fills inverse and remains filled until release

### Requirement: Session-header settings control
The session header SHALL expose a quiet `settings` control. Activating it SHALL abandon the block without saving and open the settings screen — identical semantics to Esc.

#### Scenario: Abandon via header
- **WHEN** the user activates `settings` in the session header mid-block
- **THEN** the block is abandoned, no aborts or partial results are written to storage, and the settings screen opens

#### Scenario: Abort integrity
- **WHEN** the user abandons via the header settings control
- **THEN** `blocks`, `level`, `best`, and `history` are byte-identical to before the block started
