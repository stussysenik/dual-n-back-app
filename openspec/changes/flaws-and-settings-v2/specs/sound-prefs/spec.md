## ADDED Requirements

### Requirement: Sound on/off
The `sound` setting SHALL gate spoken letters: when `off`, the session SHALL NOT call `playLetter` (silent trials). There SHALL be no OS-level mute or haptic coupling — the setting is the whole behavior.

#### Scenario: Off is silent
- **WHEN** `sound.on` is `false` and an audio-bearing trial renders
- **THEN** no letter audio plays and no replacement feedback sounds

#### Scenario: On plays the selected voice
- **WHEN** `sound.on` is `true`
- **THEN** the trial letter plays in the configured `voice` at the configured `volume` and `rate`

### Requirement: Voice picker
`voice` SHALL be one of `samantha` | `daniel` | `karen`, defaulting to `samantha` (the V1 asset voice). Each SHALL resolve to pre-generated local assets (8 letters each); no live TTS at runtime.

#### Scenario: Voice persists
- **WHEN** the user selects `daniel` and the app restarts
- **THEN** letters speak in Daniel's voice without re-selection

#### Scenario: Default
- **WHEN** a user has never opened sound settings
- **THEN** voice is `samantha`, volume is 1.0, rate is 1.0, sound is `on`

### Requirement: Free-form volume and rate
The settings screen SHALL expose sound `volume` (0.0–1.0, default 1.0) and `rate` (0.75–1.25, default 1.0) as continuous sliders (universal `@expo/ui` Slider), not discrete steps, with the current value shown.

#### Scenario: Volume slider
- **WHEN** the user drags volume to 40%
- **THEN** persisted `volume` is 0.4 and subsequent letters play at that loudness

#### Scenario: Rate slider
- **WHEN** the user drags speed to 1.25×
- **THEN** persisted `rate` is 1.25 and subsequent letters play at that speed with pitch correction

### Requirement: Sound lives in experience section
The sound rows SHALL render in the `experience` section of settings, below `appearance`: `sound` (on/off), `voice`, `volume`, `speed`.

#### Scenario: Experience contents
- **WHEN** the settings screen opens to `experience`
- **THEN** appearance, sound, voice, volume, and speed all render there in that order
