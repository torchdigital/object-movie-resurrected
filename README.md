# Object Movie: Resurrected

A Kiroween 2026 entry in the **Resurrection** category.

In March 1996, Animation N.Y.C. shipped a QuickTime VR object movie — the HipHop QTVR piece, published in *InterActivity* magazine's QuickTime VR cover issue. The player is gone and the files no longer run. This piece rebuilds the interaction — pan the street, click a figure, watch him dance — as a modern WebGL page. No emulation; a resurrection.

---

## What it is

A single static web page presenting a seamless 360° cylindrical panorama of a Times Square street corner, 1992. Three clay figures stand in the scene. Click any figure and he dances in a full-screen stage. On stage he is always dancing: each of his 36 positions plays its own short animated loop, and dragging turns him from one position's loop to the next. The numbers are the 1996 original's own — its build dialog, printed in *InterActivity* magazine (March 1996, p.39), reads "# Of Columns 36, Loop Size 15."

Three states:

1. **Pano** — drag to look around the street; click a dancer to open his stage.
2. **Stage** — full-screen dance view; he dances from the moment the stage opens. Drag (or use the Position buttons) to turn him through his 36 positions — each position's loop plays from its start. Press Escape or "Back to the street" to return.
3. **About this piece** — a disclosure panel (bottom of the pano) with the full provenance story.

---

## How to run it

No build step. Any static file server at the repo root works.

**Locally with Python:**

```
python3 -m http.server 8080
```

Then open `http://localhost:8080` in a browser.

**GitHub Pages:**

Set the repository's Pages source to the repo root (branch `master`, folder `/`). The `.nojekyll` file at root tells Pages to serve files as committed, without Jekyll processing.

The site requires no backend, no login, no CDN, and no network access beyond the initial page load.

---

## How it was built

Spec-first in Kiro IDE. The `/.kiro` directory at the repo root is the build record: steering documents, a requirements spec, design decisions, and a task list. All code was written fresh during the contest build window (Nov 30 – Dec 4, 2026).

---

## How it was made — the craft story

The characters were designed from the 1996 originals and ruled by hand: the B-Boy's solid black eye band (verified against the magazine), the MC's cordless mic with its antenna and Navy Pearl jacket, the Third's bandana and half-length mullet — every color drawn from the real Sculpey III palette, the same clay the originals were sculpted in. The panorama's three placements were composed and re-composed until the figures sat balanced and lit by their own corners of the square, and the seamless 360 was built the way the 1996 original was — a single-node cylinder — with the wrap seam parked inside the back scene's own interior and verified by measurement (stroke continuity across the seam: IoU 0.967). The dance loops were directed take by take; rejected takes and the reasons for them are in the log.

The full development story — character development, the take log, placement optimization, seam numbers, and the assembly checklist — is in [DEVLOG.md](DEVLOG.md).

---

## Tech

- Vanilla HTML, CSS, JavaScript (ES modules)
- Raw WebGL for the cylindrical panorama projection — no libraries, no frameworks
- Canvas 2D not used for the pano (WebGL handles it); the turn track is DOM
- No third-party CDN, no remote assets, no backend
- Hosted on GitHub Pages from the repo root

---

## DISCLOSURES

**Artwork produced fresh for this entry:**  
All assets in `assets/` — the panorama (`TORCH_Kiroween_Pano-KeyPositions_20261203_v05_Review.webp`), the three close-view stills, the three dance-loop mp4 files, and the two sound beds (a Times Square street ambience built from the entrant's own location recording, and an original synthesized rhythm loop) — were produced during the contest build window for this entry. They are not historical files and are not derived from the 1996 piece.

**Code written fresh in-window:**  
All code in this repository was written fresh in Kiro during the contest build window. No code was carried over from any prior project.

**The 1996 original — history and reference only:**  
The 1996 HipHop QTVR piece is history and reference. No 1996 files, frames, or magazine scans are included in this repository.

**Honesty statement on the dance stages:**  
Each dancer's stage is performed from a single fixed camera position. Each of his 36 positions plays a short local loop — a 30-frame window of his one 120-frame dance, starting at that position's frame and looping forward (the 1996 original's own Loop Size was 15; the 2026 build doubles it to 30 for smoothness, per the producer's ruling). These are local loops carved from a single dance per character, not 36 separately shot angles or viewpoints. This piece claims no multi-viewpoint ring or object movie in the strict technical sense; "Object Movie: Resurrected" names the interaction pattern being resurrected, not the underlying file format.

**The entrant:**  
Carlo Spicola is a credited creator of the original 1996 Animation N.Y.C. piece.

---

© 2026 Carlo Mark Spicola and Torch Digital


Torch Digital — https://torchdigital.com
