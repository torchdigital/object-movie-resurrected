---
inclusion: always
---

# Structure — Object Movie: Resurrected

## Repo layout (repo root = site root)

```
/
├── index.html                  # single page; three state containers
├── LICENSE                     # open-source license (submission requirement)
├── README.md                   # includes the DISCLOSURES section — never remove it
├── .nojekyll                   # Pages serves files exactly as committed
├── favicon.ico                 # fresh in-window glyph (tiny clay-figure mark)
├── .gitignore                  # must NOT contain .kiro — see honesty steering
├── css/
│   ├── base.css                # layout, typography, shared tokens
│   ├── skin-1996.css           # period QuickTime chrome
│   └── skin-2026.css           # modern polished chrome
├── js/
│   ├── main.js                 # boot, state machine wiring
│   ├── state.js                # app state: COLD_OPEN | VIEWER | THEN_NOW
│   ├── ring.js                 # ring math: position <-> frame, wrap, snap (pure)
│   ├── renderer.js             # canvas draw loop, preload, nearest-frame fallback
│   ├── input.js                # pointer drag, keys, inertia feed
│   ├── inertia.js              # velocity decay model (pure)
│   ├── hotspots.js             # hotspot defs, visibility, hit-testing (pure core)
│   ├── skins.js                # 1996/2026 toggle; preserves viewer state
│   └── thennow.js              # Then/Now panel + archive strip rendering
├── assets/
│   ├── frames/
│   │   ├── manifest.json       # frame count, order, hotspot anchors
│   │   └── pos-00.webp … pos-35.webp
│   ├── hotspots/               # hotspot interaction frames/states (fresh, in-window)
│   ├── archive/                # DISCLOSED 1996 stills — documentary use only
│   └── ui/                     # chrome graphics for both skins (fresh, in-window)
├── tests/
│   └── *.test.js               # node --test unit tests for pure modules
└── .kiro/
    ├── steering/               # product.md, tech.md, structure.md, honesty-and-disclosure.md
    ├── hooks/                  # agent hooks (see design.md — Hooks)
    └── specs/object-movie-resurrected/
        ├── requirements.md
        ├── design.md
        └── tasks.md
```

## Conventions

- File names: lowercase kebab-case; frame files are the one exception
  (`pos-NN.webp`, zero-padded, position-major — the 1996 architecture's
  ordering, kept deliberately).
- Pure logic modules (`ring.js`, `inertia.js`, the core of `hotspots.js`)
  never touch the DOM — they take numbers/objects and return numbers/objects,
  so they stay unit-testable with `node --test`.
- One render loop (`renderer.js`) owns the canvas. Other modules mutate
  state; only the renderer draws.
- Skin switching is a `data-skin` attribute on the root element plus the two
  skin stylesheets. The viewer state (position, velocity, hotspot state) is
  skin-independent and must survive a toggle untouched.
- The archive stills in `assets/archive/` are the ONLY historical files in the
  repo, they are individually listed in the README disclosures, and nothing
  else historical is ever added. See `steering/honesty-and-disclosure.md`.
