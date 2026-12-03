---
inclusion: always
---

# Product — Object Movie: Resurrected

## What this is

**Object Movie: Resurrected** is a Kiroween 2026 hackathon entry in the
**Resurrection** category ("Bring your favorite dead technology back to life.
Reimagine obsolete tech with today's innovations").

In March 1996, Animation N.Y.C. shipped a QuickTime VR object movie — the
HipHop QTVR piece (real stop-motion clay figures composited onto photographic
NY graffiti-alley backgrounds), published in *InterActivity* magazine's
QuickTime VR cover issue. It was built on a position-major frame architecture:
rotate the subject, one frame per position, 36 columns × 1 row, FOV 180.

QuickTime VR is dead technology. The player is gone; the files do not run; the
work survives only as magazine scans. This project resurrects the *interaction*
— grab the object, spin it through its full ring of positions, click its
hotspots — rebuilt from zero as a modern web experience, spec-first, in Kiro.

The entrant is a credited creator of the original 1996 piece (Carlo Spicola,
animation producer). That is the story no other entrant can tell, and every
product decision protects it.

## Target users

1. **Hackathon judges** — the primary audience. A judge must be able to open
   one public URL and be spinning the object within seconds, with zero install,
   zero login, zero explanation.
2. **Interactive-media preservation and retro-tech audiences** — people who
   understand why a dead format made playable again matters.

## The experience — three states, no more

1. **Cold open — "1996."** A faithful QuickTime-era player window on a
   period desktop-gray field: the title, two lines of story ("In 1996 we
   taught a photograph to turn around. Then the player died."), one button:
   **RESURRECT IT**. The player window shows the ring's position-0 frame as
   a poster frame — the way a paused QTVR movie showed its first frame — so
   the object itself is visible before the click, never hidden behind it.
   Under the story, one smaller line carries the fact no other entrant can
   claim: "Rebuilt by one of the people who made the original."
2. **The Viewer.** The resurrected object movie, full-bleed: drag to spin
   through the complete 36-position ring with inertia and frame-accurate
   scrubbing; auto-rotate turntable when idle; a frame-position readout styled
   as a 1996 timecode; three hotspot markers — three interaction beats of the
   one figure, anchored at three ring positions — that trigger the alley
   interactions; a **1996 / 2026 toggle** that re-skins the identical viewer
   between period QuickTime chrome and a modern polished interface — the
   resurrection made visible in one click.
3. **Then / Now.** Split panel: the 1996 build sheet (Sony DXC537A, Power
   Mac 8100/110, Premiere 4.0, Photoshop 3.0, Director; 36 columns × 1 row;
   FOV 180) beside the 2026 build sheet (Kiro IDE, spec-driven development,
   steering docs, agent hooks) — plus the archive strip: disclosed historical
   stills with the 1996 credits, a then/now pairing of the figure (the 1996
   figure-detail still beside the new ring's position-0 frame, captioned
   exactly as what it is), a one-line stat band contrasting the two builds,
   and one line on why dead formats deserve resurrection.

## Success criteria

- Judge path: public URL → cold open → one click → spinning object, in under
  10 seconds, on desktop and mobile.
- The 1996/2026 toggle reads instantly as "the same machine, resurrected" —
  design contrast is a scored judging criterion, not decoration.
- The Then/Now layer makes the resurrection story legible without the demo
  video.

## Explicitly out of scope

No second object or character. No VR/AR mode. No audio narration track in the
app (the demo video carries the voice). No CMS, admin, analytics, accounts, or
backend of any kind. No mobile app wrapper — responsive web only. No attempt
to restore, convert, or emulate actual 1996 QTVR files: this is a
resurrection, not an emulator.

## Copy voice

Period-evocative but plain. 1996 chrome copy is faithful to QuickTime-era UI
language; 2026 copy is clean and minimal. No hype words. The story carries
itself.
