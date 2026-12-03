# Implementation Plan

- [ ] 1. Scaffold the static app shell
  - Create `index.html` with the three state containers (cold open, viewer, then/now), the canvas, the timecode readout element, and the toggle control
  - Create `css/base.css` and empty `css/skin-1996.css` / `css/skin-2026.css`; create the `js/` module skeletons named in steering/structure.md
  - Write `.gitignore` (OS/editor noise only — it must NOT list `.kiro`) and verify with `git check-ignore .kiro` returning nothing
  - Add `LICENSE` at repo root and `README.md` including the DISCLOSURES section (text from the asset-prep memo, verbatim)
  - _Requirements: 9.2_

- [ ] 2. Implement ring math as a pure module, with tests
  - [ ] 2.1 Write `js/ring.js`: wrapPosition, frameIndex, dragDeltaToPositions, snap
    - _Requirements: 2.1, 2.2_
  - [ ] 2.2 Write `tests/ring.test.js` (node --test): negative positions, boundary wrap at ringSize, fractional positions floor to the exact frame, snap to nearest
    - _Requirements: 2.2_

- [ ] 3. Build the frame manifest, loader, and canvas renderer
  - [ ] 3.1 Define `assets/frames/manifest.json` (ringSize, ordered frame list, hotspot anchors, marker coordinates) and the loader that preloads after first paint in priority order — position 0 first, then outward by ring distance; hotspot sets after the ring's facing half
    - _Requirements: 9.1, 9.3, 9.4_
  - [ ] 3.2 Write `js/renderer.js`: single requestAnimationFrame loop; draws frameIndex(position); nearest-loaded-frame fallback while a frame is missing or failed
    - _Requirements: 2.2, 9.3_
  - [ ] 3.3 Wire the 6-position test ring through manifest → loader → renderer and confirm end-to-end spin in the browser before any full-ring asset work
    - _Requirements: 9.1_

- [ ] 4. Implement drag, touch, and keyboard input
  - Pointer Events on the canvas: pointerdown captures and cancels inertia/turntable; pointermove converts dx to positions (start at 8 px per position); pointerup computes release velocity from the last 100 ms
  - ArrowLeft / ArrowRight step exactly one position when the viewer has focus
  - Every input updates lastInputAt
  - _Requirements: 2.1, 2.3, 2.4_

- [ ] 5. Implement inertia as a pure module and integrate it
  - [ ] 5.1 Write `js/inertia.js`: exponential decay step; settled below 0.05 positions/s, then snap via ring.snap
    - _Requirements: 3.1, 3.2_
  - [ ] 5.2 Write `tests/inertia.test.js`: velocity decays monotonically, position stays in [0, ringSize), settle + snap lands on an exact frame
    - _Requirements: 3.2_
  - [ ] 5.3 Integrate: on drag release with velocity, mode becomes inertia; the render loop advances it until settled
    - _Requirements: 3.1_

- [ ] 6. Implement the idle turntable and the timecode readout
  - After 4 s without input, mode becomes turntable (slow constant advance); any input stops it immediately
  - Render the position readout as a 1996-style timecode (position / 36), updated inside the same render pass as the frame draw
  - _Requirements: 4.1, 4.2, 5.1, 5.2_

- [ ] 7. Implement hotspots
  - [ ] 7.1 Write the pure core of `js/hotspots.js`: isFacing (anchor within the facing quarter either side of current position) and hitTest against marker rects; unit tests for the quarter-boundary cases
    - _Requirements: 6.1_
  - [ ] 7.2 Renderer draws markers for facing hotspots; activating a marker plays that hotspot's interaction frame set, storing returnPosition first
    - _Requirements: 6.2_
  - [ ] 7.3 On interaction end, restore position to returnPosition and resume the viewer
    - _Requirements: 6.3_
  - [ ] 7.4 Marker labels: on hover, focus, or long-press, the renderer displays the facing hotspot's label beside its marker
    - _Requirements: 6.4_
  - [ ] 7.5 Keyboard activation: with the viewer focused and a hotspot facing, Enter activates it through the same path as a pointer hit
    - _Requirements: 10.3_

- [ ] 8. Implement the two skins and the chrome toggle
  - [ ] 8.1 Author `css/skin-1996.css` (period QuickTime chrome: gray bevels, period typography, player-window framing) and `css/skin-2026.css` (modern polished chrome) against the same DOM
    - _Requirements: 7.3_
  - [ ] 8.2 Write `js/skins.js`: toggle sets data-skin on the root element only; add a unit test asserting viewer state is byte-identical across a toggle
    - _Requirements: 7.1, 7.2_

- [ ] 9. Implement the cold open state
  - Period player window on the desktop-gray field: title, the two-line story, RESURRECT IT button; renders from static in-repo assets with no network dependency beyond the page itself
  - The player window shows the ring's position-0 frame as a poster frame, and the line "Rebuilt by one of the people who made the original" under the story
  - RESURRECT IT transitions to the viewer at position 0
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [ ] 10. Implement the Then/Now layer and archive strip
  - Build-sheet tables (1996 vs 2026) side by side, stacking on narrow screens, data rendered by `js/thennow.js`
  - Archive strip: the disclosed stills from `assets/archive/` ONLY (the permitted list in the asset-prep memo), the 1996 credits, and the disclosure text matching the README
  - Then/now pairing: the 1996 figure-detail still beside the ring's position-0 frame, captioned per Requirement 11 (two productions of the same figure — never the same pose, never a restoration), plus the one-line stat band
  - _Requirements: 8.1, 8.2, 8.3, 11.1, 11.2, 11.3_

- [ ] 11. Implement reduced-motion behavior and text alternatives
  - When prefers-reduced-motion is set: no idle turntable, no inertia; drag and keyboard stepping unaffected
  - Alt text / aria labels describing the object and each hotspot interaction
  - _Requirements: 10.1, 10.2_

- [ ] 12. Integrate the full 36-position ring and ship configuration
  - **Asset-QA gate first:** contact sheet of all 36 frames reviewed for identity/scale/backdrop drift; seam pair 35 → 00 spin-checked in the viewer; failed frames regenerated and re-gated before integration (design.md — Frame Pipeline, step 6)
  - Drop the gated ring + hotspot frame sets into `assets/`, finalize manifest anchors and marker coordinates against the finished art, re-run all unit tests
  - Add the GitHub Pages configuration (site root = repo root; `.nojekyll` at root; no build step) and confirm the public URL serves the app
  - Performance pass: total page weight ≤ 8 MB (state the measured total in the run log), first frame ≤ 2 s on broadband; compress frames before considering any quality cut
  - _Requirements: 9.1, 9.2_

- [ ] 13. Create the agent hooks
  - `.kiro/hooks/`: test-on-save (run `node --test` when a `js/` or `tests/` file is saved) and integrity-on-save (manifest files exist on disk; `git check-ignore .kiro` returns nothing)
  - _Requirements: 9.2_ (Technological Implementation evidence — design.md, Hooks)

- [ ] 14. Add invariant (property-style) tests
  - Drive the pure modules with seeded pseudo-random position/velocity sequences in plain `node --test`; assert the design's Correctness Properties across the sequences
  - _Requirements: 2.2, 3.2, 7.2_

- [ ] 15. Ship identity details
  - `favicon.ico` at repo root (fresh, in-window: a tiny clay-figure glyph) and Open Graph / description meta tags in `index.html` pointing at in-repo assets only
  - _Requirements: 9.2_

- [ ] 16. (Stretch — only if the core is locked) Cold-open boot beat
  - On RESURRECT IT, a brief period-authentic status line ("Loading object movie…") before the viewer opens; fully disabled under `prefers-reduced-motion`
  - _Requirements: 1.2, 10.1_

- [ ] 17. (Design-gate option — Carlo's call, Dec 2) Period-presentation treatment
  - If approved at the design gate: 1996 skin renders the stage at reduced internal resolution with pixelated scaling; 2026 skin renders full resolution. The frame drawn for a position never changes — presentation only
  - _Requirements: 7.4_
