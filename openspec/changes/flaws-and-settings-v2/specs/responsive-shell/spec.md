## ADDED Requirements

### Requirement: Responsive 390px layout
All screens SHALL lay out correctly at 390×844 CSS px with no horizontal scrolling, no clipped content, and every interactive target ≥ 44pt.

#### Scenario: Mobile session shell
- **WHEN** the session screen renders at 390×844
- **THEN** the two response cues render as full-width tap rows ≥ 56pt, no keyboard hints (`· space`, `a`, `l`) are visible, `start` on home is full-width, numerals render at 40pt, and section gutters stay on the 4-pt ramp

#### Scenario: Desktop shell unchanged
- **WHEN** any screen renders at desktop width
- **THEN** numeral stays 56pt and the keyboard hints remain visible on non-touch viewports only

### Requirement: Dates and copy on mobile
The history date column SHALL render MM-DD at 390px, and all copy SHALL stay lower-case with no exclamation marks.

#### Scenario: History dates
- **WHEN** the home history renders at 390px
- **THEN** each date renders as MM-DD (e.g. `11-13`) without year or ellipsis

#### Scenario: Targets
- **WHEN** any control is audited at 390px
- **THEN** every tap target is ≥ 44pt in both dimensions
