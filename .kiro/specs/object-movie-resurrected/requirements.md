# Requirements Document

## Introduction

Object Movie: Resurrected rebuilds the interaction of a 1996 QuickTime VR
object movie — grab the object, spin it through its full ring of positions,
click its hotspots — as a modern, static web application. The app has three
states: a 1996-styled cold open, the viewer (with a 1996/2026 chrome toggle),
and a Then/Now layer that contrasts the 1996 and 2026 build sheets and shows
the disclosed historical stills. It is built spec-first in Kiro for the
Kiroween 2026 Resurrection category. All code and all frame assets are
created fresh during the contest build window; the only pre-existing material
is the disclosed archive stills (see steering/honesty-and-disclosure.md).

## Glossary

- **Ring**: the ordered set of 36 frames, one per position, position-major.
- **Position**: a float in `[0, 36)`; the displayed frame is its floor.
- **Hotspot**: one of three interactive points anchored to ring positions,
  carried over as a *behavior* from the 1996 piece and rebuilt fresh.
- **Skin**: the viewer's chrome theme — `1996` (period QuickTime) or `2026`
  (modern polished).
- **Cold Open**: the initial state styled as a 1996 QuickTime player window.

## Requirements

### Requirement 1: Cold open

**User Story:** As a judge opening the app URL, I want the 1996 framing and
one obvious way in, so that the resurrection premise lands before I touch
anything.

#### Acceptance Criteria

1. WHEN a visitor loads the app URL, THE SYSTEM SHALL display the Cold Open
   state — a period QuickTime-style player window on a desktop-gray field,
   the title, the two-line story, and a single RESURRECT IT button.
2. WHEN a visitor activates RESURRECT IT, THE SYSTEM SHALL transition to the
   Viewer state with the ring at position 0.
3. THE SYSTEM SHALL render the Cold Open from static in-repo assets only,
   with no backend call of any kind.
4. WHILE the Cold Open is displayed, THE SYSTEM SHALL show the ring's
   position-0 frame inside the player window as a poster frame, so the
   object itself is visible before any interaction — the way a paused
   QuickTime movie showed its first frame.
5. WHILE the Cold Open is displayed, THE SYSTEM SHALL show the line
   "Rebuilt by one of the people who made the original" beneath the story.

### Requirement 2: Ring spinning

**User Story:** As a visitor, I want to grab the object and spin it through
its full ring, so that the object-movie interaction feels exactly like the
1996 original — one true frame per position.

#### Acceptance Criteria

1. WHEN a visitor drags horizontally across the object, THE SYSTEM SHALL
   rotate the ring in the drag direction at a rate of one position per
   defined drag distance, wrapping at the ring boundary.
2. WHEN the position crosses a frame boundary, THE SYSTEM SHALL display the
   exact frame for the current position — frame-accurate, with no blending,
   crossfade, or interpolation between frames.
3. WHEN a visitor uses touch input, THE SYSTEM SHALL provide rotation
   behavior identical to mouse input.
4. WHEN the viewer has keyboard focus and the visitor presses the Left or
   Right arrow key, THE SYSTEM SHALL step the ring exactly one position per
   keypress.
5. THE SYSTEM SHALL tune the drag distance per position by pointer type
   (a shorter distance for touch than for mouse), so a flick travels as
   far on a phone as it feels it should; both values are constants tuned
   at the design gate, not hard-coded per device.

### Requirement 3: Inertia

**User Story:** As a visitor, I want a flicked object to keep spinning and
settle naturally, so that the object feels physical, like the original's
turntable momentum.

#### Acceptance Criteria

1. WHEN a visitor releases a drag with non-zero velocity, THE SYSTEM SHALL
   continue rotating with decaying velocity.
2. WHEN the decaying velocity falls below the stop threshold, THE SYSTEM
   SHALL snap the position to the nearest exact frame and stop.

### Requirement 4: Idle turntable

**User Story:** As a visitor who stops touching the object, I want it to
resume a slow turntable rotation, so that the piece stays alive on screen
the way the 1996 demo did.

#### Acceptance Criteria

1. WHEN the viewer has received no input for 4 seconds, THE SYSTEM SHALL
   begin slow auto-rotation.
2. WHEN a visitor provides any input during auto-rotation, THE SYSTEM SHALL
   stop auto-rotation immediately and give control to the visitor.

### Requirement 5: Position readout

**User Story:** As a visitor, I want to see where I am in the ring, styled
as a period timecode, so that the 1996 machine feel is present in the
details.

#### Acceptance Criteria

1. WHILE the Viewer state is active, THE SYSTEM SHALL display the current
   position as a 1996-style timecode readout (current position / 36).
2. WHEN the position changes, THE SYSTEM SHALL update the readout in the
   same rendered frame as the image change.

### Requirement 6: Hotspots

**User Story:** As a visitor, I want the figure's hotspots to react when I
click them, so that the 1996 piece's click-to-interact behavior is
resurrected, not just its rotation.

#### Acceptance Criteria

1. WHILE the Viewer state is active, THE SYSTEM SHALL show a marker for each
   hotspot whose anchor position is on the viewer-facing half of the ring.
2. WHEN a visitor activates a visible hotspot marker, THE SYSTEM SHALL play
   that hotspot's interaction state.
3. WHEN a hotspot interaction finishes, THE SYSTEM SHALL return the viewer
   to the ring at the position where the interaction began.
4. WHEN a visitor hovers, focuses, or long-presses a hotspot marker, THE
   SYSTEM SHALL display that hotspot's label, so the marker explains itself
   before it is activated.
5. THE SYSTEM SHALL play each hotspot interaction as a frame set of at
   least 8 frames over approximately 2 seconds (frame count and duration
   are manifest data), so the interaction reads as a performed beat, not a
   blink.
6. The three hotspots are three interaction beats of the one figure,
   anchored at three ring positions; hotspot ids, labels, and anchor
   positions are manifest data set at art-direction time.

### Requirement 7: Chrome toggle (1996 / 2026)

**User Story:** As a visitor, I want to flip the same viewer between its
1996 QuickTime chrome and a polished 2026 interface, so that the
resurrection is visible in a single click.

#### Acceptance Criteria

1. WHEN a visitor activates the 1996/2026 toggle, THE SYSTEM SHALL re-skin
   the viewer chrome without reloading the page.
2. WHEN the skin toggles, THE SYSTEM SHALL preserve the current ring
   position, velocity, and hotspot state exactly.
3. WHILE the skin is 1996, THE SYSTEM SHALL present period QuickTime-style
   chrome; WHILE the skin is 2026, THE SYSTEM SHALL present the modern
   polished chrome.
4. WHERE the Dec 2 design gate approves the period-presentation treatment,
   WHILE the skin is 1996 THE SYSTEM SHALL present the stage at a reduced
   internal render resolution with pixelated scaling (a period display
   treatment of the same exact frames — the frame drawn for a position
   never changes, only its presentation), and WHILE the skin is 2026 THE
   SYSTEM SHALL present the stage at full resolution. This criterion is an
   option gated on Carlo's design decision, not a default behavior.

### Requirement 8: Then / Now layer

**User Story:** As a judge, I want the 1996 and 2026 build sheets side by
side, with the original credits and stills, so that I can verify the
resurrection story — and its honesty — without leaving the app.

#### Acceptance Criteria

1. WHEN a visitor opens Then/Now, THE SYSTEM SHALL display the 1996 build
   sheet and the 2026 build sheet side by side (stacked on narrow screens).
2. WHEN a visitor opens Then/Now, THE SYSTEM SHALL display the archive strip
   with the disclosed 1996 stills and the original 1996 credits.
3. THE SYSTEM SHALL include the pre-existing-material disclosure text in the
   Then/Now archive area, matching the README disclosures.

### Requirement 9: Platform and performance

**User Story:** As a judge on any current device, I want the app to just
run, so that nothing about delivery gets between me and the piece.

#### Acceptance Criteria

1. WHEN the app loads on a current desktop or mobile browser, THE SYSTEM
   SHALL display the first frame within 2 seconds on a broadband connection.
2. THE SYSTEM SHALL run entirely as static files — no backend, no account,
   no login.
3. IF a frame image fails to load, THEN THE SYSTEM SHALL display the nearest
   loaded frame and continue operating without an error state.
4. THE SYSTEM SHALL load frames in priority order — position 0 first, then
   outward by ring distance — so the frames nearest the visitor's current
   position are available first; hotspot frame sets load after the ring's
   facing half, and archive stills load only when Then/Now is opened.
5. THE SYSTEM SHALL size the canvas backing store to the displayed size
   multiplied by the device pixel ratio (capped at 2), so the stage stays
   sharp on high-density displays.

### Requirement 10: Reduced motion and text alternatives

**User Story:** As a visitor who prefers reduced motion or uses assistive
tech, I want the piece to respect that, so that the resurrection is for
everyone.

#### Acceptance Criteria

1. IF the visitor's system requests reduced motion, THEN THE SYSTEM SHALL
   disable idle auto-rotation and inertia by default (direct drag and
   keyboard stepping still work).
2. THE SYSTEM SHALL provide text alternatives describing the object and each
   hotspot interaction.
3. WHEN the viewer has keyboard focus and a hotspot is facing, THE SYSTEM
   SHALL provide a keyboard route to activate that hotspot (Enter activates
   the facing hotspot), so hotspot interactions are not pointer-only.

### Requirement 11: Then / Now pairing

**User Story:** As a judge, I want to see the figure itself — then and now —
side by side, so that the thirty-year contrast lands as an image, not only
as two spec tables.

#### Acceptance Criteria

1. WHEN a visitor opens Then/Now, THE SYSTEM SHALL display a pairing of the
   disclosed 1996 figure-detail still beside the new ring's position-0
   frame, each captioned with its year and what it is.
2. THE SYSTEM SHALL caption the pairing as two productions of the same
   figure thirty years apart; it SHALL NOT present the pairing as the same
   pose, the same frame, or a restoration of the still.
3. WHEN a visitor opens Then/Now, THE SYSTEM SHALL display a one-line stat
   band contrasting the two builds (crew and machine then; creator and
   tools now), drawn from the build sheets' facts only.
