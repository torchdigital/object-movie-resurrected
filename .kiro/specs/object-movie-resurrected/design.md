# Design Document — Object Movie: Resurrected

## Overview

A single-page static web app with three states (Cold Open, Viewer, Then/Now),
a Canvas 2D frame-ring renderer, and a skin system that re-themes the viewer
between 1996 QuickTime chrome and a 2026 interface without touching viewer
state. All logic that can be pure is pure (ring math, inertia, hotspot
hit-testing) and unit-tested with `node --test`. One render loop owns the
canvas; everything else mutates state.

Design drivers, in order: (1) judge-path speed — first frame ≤ 2 s, spinning
within one click of landing; (2) frame accuracy — the exact frame per
position, never a blend, because that *is* the 1996 architecture; (3) state
preservation across the skin toggle, because the toggle is the resurrection
made visible and it must feel like the same machine re-skinned, not a reload.

## Architecture

```mermaid
stateDiagram-v2
    [*] --> ColdOpen
    ColdOpen --> Viewer: RESURRECT IT
    Viewer --> ThenNow: Then/Now control
    ThenNow --> Viewer: Back to viewer
    Viewer --> Viewer: drag / inertia / turntable / toggle / hotspot
```

```mermaid
flowchart LR
    Input[input.js<br/>pointer + keys] --> State[state.js<br/>position, velocity, mode]
    Inertia[inertia.js<br/>decay - pure] --> State
    State --> Renderer[renderer.js<br/>rAF loop, canvas]
    Manifest[frames/manifest.json] --> Renderer
    Hotspots[hotspots.js<br/>anchors, hit-test] --> Renderer
    Skins[skins.js<br/>data-skin toggle] --> DOM[DOM chrome]
    State --> DOM
    ThenNow[thennow.js] --> DOM
```

Module boundaries follow `steering/structure.md`. Pure modules: `ring.js`,
`inertia.js`, `hotspots.js` (core). DOM/canvas modules: `renderer.js`,
`input.js`, `skins.js`, `thennow.js`, `main.js`, `state.js`.

## Components and Interfaces

### state.js — application state

```js
// AppState
{
  screen: 'cold' | 'viewer' | 'thenNow',
  skin: '1996' | '2026',
  position: number,        // float in [0, ringSize)
  velocity: number,        // positions per second, signed
  mode: 'idle' | 'drag' | 'inertia' | 'turntable' | 'hotspot',
  lastInputAt: number,     // ms timestamp
  activeHotspot: string | null,
  returnPosition: number | null  // position to restore after a hotspot
}
```

### ring.js — ring math (pure)

```js
wrapPosition(p, size)          // -> float in [0, size)
frameIndex(p)                  // -> floor(p), the exact frame to draw
dragDeltaToPositions(dx, pxPerPosition)  // -> signed float positions
snap(p)                        // -> nearest integer position, wrapped
```

### inertia.js — velocity model (pure)

```js
stepInertia(position, velocity, dtSeconds, friction)
// -> { position, velocity, settled: boolean }
// exponential decay; settled when |velocity| < 0.05 positions/s,
// then caller snaps via ring.snap().
```

### renderer.js — the only canvas owner

- Loads `assets/frames/manifest.json`, preloads frames after first paint in
  **priority order** — position 0, then outward by ring distance in both
  directions — so the frames nearest the visitor's position arrive first;
  hotspot sets load after the ring's facing half. Keeps
  `HTMLImageElement[]` by index.
- Canvas sizing: the backing store is set to the stage's displayed size ×
  `devicePixelRatio` (capped at 2), recomputed on resize only; frames are
  drawn scaled to the canvas. The frame box is 960 × 720 (see
  steering/tech.md).
- `draw(state)`: draws `frames[frameIndex(state.position)]`; if that frame
  is not yet loaded, draws the nearest loaded frame (search outward by
  index distance) — Requirement 9.3.
- Draws hotspot markers for hotspots whose anchor is on the facing half:
  a hotspot at anchor `a` is facing when the wrapped angular distance
  between `a` and current position is < size/4 (front quarter each side).
- Runs the single `requestAnimationFrame` loop: advances inertia/turntable
  via the pure modules, then draws, then syncs the timecode readout text
  (Requirement 5.2 — same frame).

### input.js — pointer and keyboard

- Pointer Events on the canvas: pointerdown begins drag (mode `drag`,
  cancels turntable/inertia); pointermove converts dx to positions via
  `ring.dragDeltaToPositions` (default 8 px per position, tuned on the
  6-position test ring); pointerup computes release velocity from the last
  100 ms of movement and hands off to inertia.
- ArrowLeft/ArrowRight on the viewer container: ±1 position, mode `idle`.
- Every input updates `lastInputAt` (turntable timer, Requirement 4).

### hotspots.js — definitions and hit-testing (pure core)

```js
// HotspotDef
{ id, anchorPosition, label, altText, marker: { x, y }, frames: [paths], durationMs }
isFacing(hotspot, position, ringSize)   // -> boolean
hitTest(hotspot, x, y, markerRects)     // -> hotspot id | null
```

`marker` is the marker's position as fractions of the frame box — data in
the manifest, tuned against the finished art. The renderer draws the marker
and, on hover/focus/long-press, its `label` (Requirement 6.4). Keyboard
activation (Requirement 10.3): when the viewer has focus and a hotspot is
facing, Enter activates it — the same `activateHotspot` path as a pointer
hit, so the return invariant holds for every input kind.

Three hotspots: three interaction beats of the one figure, carrying the
1996 piece's click-to-interact *behaviors* (interaction states rebuilt
fresh — see frame pipeline). Each interaction is a frame set of at least 8
frames over ≈2 s (Requirement 6.5) — a performed beat, not a blink.

### skins.js — chrome toggle

- Sets `data-skin` on `<html>`; CSS does the rest (`skin-1996.css`,
  `skin-2026.css`). Touches no viewer state — Requirement 7.2 is satisfied
  by construction, and a unit test asserts state identity across a toggle.

### thennow.js — Then/Now layer

- Renders two build-sheet tables from in-repo data (1996: Sony DXC537A,
  Power Mac 8100/110, Premiere 4.0, Photoshop 3.0, Director, 36 × 1, FOV
  180; 2026: Kiro IDE, spec-driven development, steering docs, agent hooks,
  Canvas 2D, GitHub Pages) and the archive strip: the disclosed stills from
  `assets/archive/`, the 1996 credits (Carlo Spicola, animation producer;
  Nick Breeden, animation director; Martin Hernandez, character design +
  animation; Jason Rutherford, animation; Ron Olsen and David Kell Fox,
  computer programming; Animation N.Y.C.), and the disclosure text identical
  to the README's.
- Renders the **then/now pairing** (Requirement 11): the disclosed 1996
  figure-detail still beside the ring's position-0 frame, each captioned
  with year and identity — two productions of the same figure, never
  presented as the same pose or a restoration — and the one-line stat band
  contrasting the builds, drawn from the build-sheet facts only.

## Data Models

### frames/manifest.json

```json
{
  "ringSize": 36,
  "frames": ["pos-00.webp", "pos-01.webp", "..."],
  "hotspots": [
    { "id": "figure-left",  "anchorPosition": 4,  "label": "..." },
    { "id": "figure-center","anchorPosition": 18, "label": "..." },
    { "id": "figure-right", "anchorPosition": 30, "label": "..." }
  ]
}
```

Anchor positions are placeholders until the fresh ring is art-directed;
they are data, not code, so tuning them costs no code change.

## Frame Pipeline (assets, built in-window)

Consistency is the pipeline's whole problem: 36 frames must read as one
figure on one turntable, and position 35 must join position 00 without a
visible seam. The method mirrors the 1996 production — a fixed environment,
a turning subject:

1. **One backdrop plate.** The alley environment is produced once, as a
   single plate. It does not change between positions; only the figure
   turns. (The 1996 piece composited figures onto photographic alley
   backgrounds — same discipline.)
2. **Turntable set.** Generate/composite the clay-style figure at 36
   positions (10° steps, position-major) against the plate, fresh,
   in-window, art-directed from the 1996 reference stills (reference =
   looked at, never traced — see honesty steering). Figure scale, ground
   contact, and light direction are locked across the set; any frame that
   breaks them is regenerated, not shipped.
3. Align/crop to the fixed 960 × 720 frame box; export `pos-NN.webp`.
4. Hotspot interaction states: frame sets (≥ 8 frames each) per hotspot,
   same pipeline, same plate.
5. A 6-position test ring runs this pipeline first (build Day 1) to prove
   naming, manifest, loader, and renderer before the full 36 are produced.
6. **Asset-QA gate (before the ring is integrated):** a contact sheet of
   all 36 frames at thumbnail size is reviewed for identity drift,
   scale/ground drift, and backdrop shift; the seam pair (35 → 00) is
   checked explicitly by spinning through it repeatedly in the viewer.
   The gate is Carlo's design gate on Dec 2 — the ring does not integrate
   on a failed gate; failed frames are regenerated and re-gated.

## Error Handling

- Manifest fetch fails → Cold Open still renders; RESURRECT IT shows a
  plain retry message. No blank page, ever.
- A frame fails to decode → nearest-loaded-frame fallback (Req 9.3); the
  ring keeps spinning.
- WebP unsupported → the loader swaps the manifest extension to `.png`
  fallbacks if present; if absent, nearest-frame fallback still applies.
- All errors are silent to the visitor except the manifest case; this is a
  gallery piece, not a tool — no toast spam.

## Hooks (`.kiro/hooks/`)

Two agent hooks, created in-window, both cheap and both named in the
Kiro-usage write-up:

1. **Test-on-save:** when a file under `js/` or `tests/` is saved, run
   `node --test` and report failures in the IDE.
2. **Integrity-on-save:** when `assets/frames/manifest.json` is saved,
   verify every manifest frame file exists on disk and `.kiro` is not
   gitignored (`git check-ignore .kiro` returns nothing).

## Testing Strategy

- **Unit tests (`node --test`, tests/):** ring wrap/snap/frameIndex edge
  cases (negative positions, boundary wrap, fractional positions); inertia
  decay monotonicity and settle; hotspot facing math at quarter boundaries;
  skin toggle state preservation.
- **Invariant tests:** the Correctness Properties below are also exercised
  as property-style tests — the pure modules are driven with generated
  position/velocity sequences (seeded pseudo-random inputs, plain
  `node --test`, no dependency) and the invariants are asserted across the
  whole sequence, not only at hand-picked examples.
- **Manual judge-path checklist** (run-sheet, Dec 3): fresh browser,
  desktop + phone, cold load timing, every state, every hotspot, toggle at
  mid-spin, reduced-motion on, keyboard-only pass (stepping + hotspot
  activation).

## Correctness Properties

1. **Frame accuracy invariant:** for any state, the drawn frame index equals
   `floor(wrapPosition(position, ringSize))` — no other frame is ever drawn
   except the documented nearest-loaded fallback while loading.
2. **Toggle invariance:** skin toggling changes no field of viewer state
   (position, velocity, mode, active hotspot).
3. **Hotspot return invariant:** after any hotspot interaction completes,
   `position === returnPosition`.
4. **Boundedness:** position is always in `[0, ringSize)` after every
   update step, including inertia and turntable advance.
