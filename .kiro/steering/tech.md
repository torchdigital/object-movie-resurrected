---
inclusion: always
---

# Tech — Object Movie: Resurrected

## Stack

- **One static web app**: HTML, CSS, vanilla JavaScript (ES modules), Canvas
  2D for the frame ring. No frameworks, no build step, no bundler, no backend,
  no database, no accounts.
- **No third-party CDNs or remote assets.** Everything the app needs ships in
  the repo. (A judge's network is not a dependency we control.)
- **Hosting: GitHub Pages**, served from the repo. The repo root is the site
  root. A `.nojekyll` file sits at the root so Pages serves the static files
  exactly as committed, with no Jekyll processing.

## Why this stack

- Zero install friction is a judging asset: one URL, it just runs.
- The 1996 original was a self-contained movie file; a self-contained static
  app is its honest modern counterpart.
- Canvas 2D frame blitting is the direct descendant of the QTVR draw loop and
  is fast enough for a 36-frame ring on any current device.

## Frame assets

- Frame ring: 36 positions, position-major order, files named
  `assets/frames/pos-00.webp` … `pos-35.webp` (PNG fallback only if a target
  browser fails WebP decode; do not ship both by default).
- Frames are produced fresh during the build window (see
  `steering/honesty-and-disclosure.md`). The ring manifest
  (`assets/frames/manifest.json`) is the single source of truth for frame
  count, order, and hotspot anchor positions — code reads the manifest, never
  hard-codes a frame count.
- Frame box: **960 × 720** (4:3, matching the original's stage). The canvas
  backing store is sized to the displayed size × `devicePixelRatio` (capped
  at 2) so the 2026 skin stays crisp on retina displays; frames are drawn
  scaled to the canvas, never upscaled beyond their native box by layout.
- Asset budget: total page weight target ≤ 8 MB; first frame visible ≤ 2 s on
  broadband. Loading is **priority-ordered, not sequential**: position 0
  first, then outward by ring distance (nearest frames first), hotspot sets
  after the ring's facing half, archive stills lazy (Then/Now only). Render
  with the nearest loaded frame until the exact frame arrives. At 960 × 720
  a WebP frame should land at roughly 80–180 KB; if the produced ring pushes
  the total past 8 MB, compress harder before considering any quality cut,
  and re-state the measured total in the run log — never ship past budget
  silently.

## Browser and input support

- Current Chrome, Safari, Firefox — desktop and mobile.
- Mouse drag, touch drag (Pointer Events unify both), and keyboard
  (Left/Right arrows step one position) all drive the same rotation model.
- Respect `prefers-reduced-motion`: no idle auto-rotate, no inertia.

## Performance rules

- One `requestAnimationFrame` loop owns all rendering. No layout thrash: the
  canvas is sized once per resize, frames are drawn with `drawImage` only.
- Position is a float internally; the displayed frame is `floor(position)`
  mapped into `[0, 36)`. Frame-accurate means: the exact frame for the
  position, never a blend or interpolation.

## Testing

- Pure logic (ring math, inertia decay, hotspot hit-testing, state machine
  transitions) lives in modules with no DOM dependencies and gets plain
  unit tests runnable with `node --test` — no test framework dependency.
- UI behavior is verified by a manual judge-path checklist (in the run-sheet),
  not by browser automation.

## Constraints

- All materials in English.
- The `/.kiro` directory is committed at repo root and is **never**
  gitignored — it is a submission requirement and the evidence of the
  spec-driven build.
- An open-source `LICENSE` file sits at repo root (detectable on the repo
  page — also a submission requirement).
