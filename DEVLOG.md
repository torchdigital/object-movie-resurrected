# Development Story — Object Movie: Resurrected

How this piece was actually made: the character development, the clay work, the
panorama placement and optimization, and the construction of the seamless 360.
Every measurement below comes out of the project's own build records — take
logs, seam measurements, and test reports kept as the work went.

---

## (a) The 1996 original, and what we set out to resurrect

In March 1996, *InterActivity* magazine's QuickTime VR cover issue published the
HipHop QTVR piece, created by "Beaver" with Animation N.Y.C. Three hand-sculpted
clay figures were placed inside a navigable street scene, and each figure
performed: the piece was ordered as POSITION 1, FRAMES 1–12; POSITION 2, FRAMES
1–12; and so on — at each position, the movie cycled through that position's
animation loop. The three figures each needed slightly different settings to
move the way the animators wanted (the build dialogs show 36 columns, a 180°
field of view, Start HPan 0 / End HPan 360, and different loop sizes and tick
counts per figure).

The 1996 credits: Carlo Spicola, animation producer; Nick Breeden directed the
animation; Martin Hernandez handled character design and animated along with
Jason Rutherford; Ron Olsen and David Kell Fox tackled the computer
programming. The figures were captured with a Sony DXC537A video camera into a
stop-motion workflow, composited against bluescreen, and the panorama was
retouched by hand. The player technology is gone and the original files no
longer run.

The resurrection keeps the architecture and rebuilds everything else: three
clay figures tucked into a 360° street panorama, quiet until you find them;
click a figure and the view glides to him and hands off to his dance. The remake
was built under three checkpoint gates — key positions first, animation second,
assembly last — with each stage reviewed before the next began.

## (b) Character development

Character designs for the remake were drawn by **Martina "Tina" Acosta,
Animation Supervisor** — two options per character, all carrying the 1996 DNA:
the red top, the dark eye treatment, hand-worked clay. Carlo's design rulings
locked the cast:

**The B-Boy** (design locked as drawn). Red cap, black hoodie, white
drawstrings, Poppy-orange hair — and a **solid black band across the eyes**,
not glasses. That band is verified against the original: the one 1996 figure
shown clearly in the magazine wears exactly that band. The other two figures'
faces aren't documented clearly enough to copy, and the original cast was three
*different* figures — so the remake differentiates rather than cloning the band
onto everyone. His boombox sits at his feet.

**The MC** (design revised by ruling). His microphone is **cordless, with a
small antenna out the bottom** — no cord, because a cord is one more thing to
wrangle in stop motion and it has to stay true in every frame. His jacket is
**Navy Pearl** — a midnight navy, because black gets lost against the night.
Wrap-around sunglasses (the eyewear split: band / wrap-around / rectangular, one
per man), lighter distressed **Stonewash** jeans, a gold rope chain, flat cap.

**The Third** (Design A placed). '90s hat with a **bandana tucked underneath**,
rectangular shades, baggy turquoise tee, black jeans — and straight hair out
the back of the hat in a **mullet at half length** (Carlo's ruling: full length
was too much).

**The clay standard.** The originals were sculpted in Sculpey, so every color
in the remake is drawn from the actual Sculpey III palette and its documented
mixing chart — Poppy is the chart mix (16 parts Just Orange + 1 part Red),
Stonewash is a chart mix (10 French Blue + 6 Purple + 4 Elephant Gray + 3
White), and Navy Pearl is a real Sculpey III color. Period-true materials, new
tools. The look standard, set by Carlo: real hand-worked clay — "not
ridiculously perfect, not stupid mushy" — stepped, imperfect, with the
fingerprints and wobble of a hand on the puppet. The motion reference for how
real claymation moves was *Robot Chicken*. Registration of the animation
follows the stop-motion method developed in Carlo's studio: Premiere-style
onion skinning, the previous frame held semi-transparent over the next so each
pose is registered against the last.

**Lighting is part of the design.** Each figure is lit by his own corner of the
panorama — the poster's lighting sets the tone the loop frames are matched
against, and the figures had to live *in* the square: grounded, shadowed, no
cut-out look.

## (c) The dance loops

The rule for the poster state: **quiet**. In the panorama the three men stand
at rest — heads down, hands in, the MC's mic down. The dance only starts when
you click through to a man's stage. Each character has his own dance: the
B-Boy's is grounded breaking, the MC works a mic-swagger bounce, the Third
glides in place with arm work.

Every loop is 120 frames finished with a 12 fps frame-hold — a stepped finish,
so the motion reads as clay on twos rather than smooth interpolation. Frame 1 of
each loop is the quiet poster stance, which is also the loop seam: the join
lands on the still pose, where an imperfection is least visible.

Takes were audited frame by frame before banking, and rejected takes were
quarantined, not quietly dropped:

- **B-Boy, take 1 — BANKED.** Standing → one-hand floor freeze, legs kicked →
  low floor work → back to the exact start pose. The boombox never moves; it
  stays on his right with its pavement gap.
- **MC, take 1 — REJECTED.** The generator invented a microphone *cable* (the
  design ruling is cordless, antenna only) and the face morphed mid-take.
  Quarantined. **Take 2 — BANKED**, re-directed from scratch: small upright
  bounce, mic never above the waist, cordless, face held rigid, and the
  tightest loop seam of the set.
- **The Third, take 1 — not generated** (the tool declined the request; it was
  not retried as-is). **Take 2 — REJECTED:** the dance was right, but the
  generator replaced his corner with a different street entirely inside the
  first half-second — the background no longer matched his key frame and the
  seam broke. **Take 3 — BANKED** with the background locked down as the first
  and hardest direction: background held for the whole take, glide-in-place and
  arm raises on his curb spot, closing on a small nod-settle into the quiet
  stance.

**The shadow spec** was a hard requirement, checked on every banked loop with
four tests: (1) the shadow's direction matches his spot's fixed light source —
marquee, streetlamp, or corner lamp — never the camera; (2) contact shadow
pooled under the feet in every pose, including floor work and crouches; (3) no
second shadow; (4) shadow length consistent with the source (the MC's is short
under the overhead marquee; the B-Boy's throws long behind him under the
streetlamp; the Third's is long and soft from his single corner lamp). All
three banked loops pass.

An honest note on the stages: each dance was animated from **one** approved
close view — one true camera position per character. The stage's drag control
steps through 23 detents across the loop (detent *k* = frame ⌊*k* × 120/23⌋).
Those detents are **phases of the dance, not viewpoints**, and nothing in the
piece claims otherwise.

## (d) The panorama — placement and optimization

The placement doctrine came straight from the 1996 demo: the figures are
**tucked away** in the scene, separated, so you pan to *find* them — in '96
there were three placements, and three balance a 360 where two would weight it
weirdly. The remake's triangle: the MC at the **Paramount frontage**, the
B-Boy **past the streetlight pole** by the NYPD substation, the Third on his
**street corner**. The corner is dressed period-true to the early '90s:
Paramount + awning, no Hard Rock (there wasn't one there then).

Placement went through five panorama versions. The decisive iteration was the
**swap**: the MC moved to the Paramount frontage, and the B-Boy moved past the
streetlight pole with his boombox on his **right, with a gap of pavement**
between box and shoe. (An earlier framing crowded the boombox against his shoe
in the wide shot; two attempts to nudge it in the flat art left visible seams
and were quarantined — the corrected placement exists natively in his close
view, and the final zoom framing shows the gap.) After the swap, a functional
pan/zoom test spread the three men evenly across the scene — MC at 18.6%,
B-Boy at 53.6%, Third at 89.1% of the frame width — each in his own light zone
(warm marquee → cool streetlamp → dim corner lamp), each zoom landing with the
figure in frame and his close view matching his panorama zone.

The first panorama (v04) was a wide scene, not a wrap: its left and right edges
did not continue into each other, and the functional test honestly said so —
the proposed compromise was end-stop panning, no wrap. Carlo overruled it: the
piece had to be a true seamless 360, the way the 1996 original was built. That
ruling produced v05.

## (e) Building the seamless 360

The construction mirrors the 1996 original's structure — a single-node
cylinder, Start HPan 0 / End HPan 360:

**[ back-half | HERO | back-half ]**

- The **hero stretch is the approved v04 panorama, pixel-faithful** — scaled
  once to 3072×1280 and placed at yaw 90°–270°. Measured against v04, the
  shipped hero differs by a mean absolute difference of **1.45/255** — WebP
  compression noise only. No character, sign, or placement was re-rendered.
- The **back stretch is one new ambient scene** in the same clay style —
  Albany Theatre ("Patriot Games" on the marquee, period-true), a
  laundry/newsstand, a hotel service entrance, Cola Sundries, a burlesque
  marquee, Checker-era cabs, a phone booth, a water tower. No featured
  characters back there; the back stays quiet.
- The back image was rolled by **s = 2992 px** and shifted **+20 px**
  vertically, with a global luma gain of **1.080**, chosen by search to park
  the wrap seam in the back scene's calmest stretch and match the hero's edge
  brightness. The two hero joins are feathered over **128 px** (a 224 px
  feather was tested and rejected — wider ghosting, higher visibility).
- Because the strip is [left half | hero | right half] of *one* back image,
  the wrap seam falls inside that image's own continuous interior — the seam
  is two consecutive columns of a single picture.

**Seam verification, measured on the shipped 6144×1280 file:**

- Ink extent: artwork spans column **0 → 6143** — full-bleed, trims **0 / 0**,
  nothing cut.
- True period: **L\* = 6144** (the full width). A duplicated-content scan found
  no sub-period (peak correlation 0.277, noise level).
- Vertical alignment at the seam: best **dy = 0** — no tilt, no correction
  needed.
- Stroke continuity across the seam: ink-profile IoU **0.967** (single-column)
  / **0.959** (5-column) — the two independent measures converge; strokes
  continue across the join.
- The strip's vertical extent is 75°, and the viewer clamps pitch to the
  artwork — no black above or below at any yaw.

**Re-verification:** because the panorama changed, the whole pan/zoom test was
re-run on the shipped v05 from scratch — nothing inherited from the v04 pass.
Character positions were re-derived independently by template-matching the
figures across the strip (correlation 0.999–1.000, confirming the hero is the
approved art, unmoved): **MC at yaw 123.5°, B-Boy at 186.4°, the Third at
250.4°** — spacing 62.9° and 64.0°. A seam sweep in motion showed uniform
frame-to-frame differences with the seam-crossing step mid-range: no hitch.
Fresh zooms confirmed the shadows still obey each spot's own light.

## (f) Assembly in Kiro

The piece was assembled in Kiro as a single static page — vanilla JavaScript
and raw WebGL, no framework, no CDN, no build step. Four Kiro sessions: one
build and three fix passes, every fix driven by a defect the verification
checklist actually caught. The build was verified against a 9-point interaction
checklist in a headless browser, on desktop and emulated phone viewports —
**all 9 points pass**, plus 29/29 unit tests:

1. Cold open is the quiet poster state — two captures 1.6 s apart byte-identical.
2. Full 360° pan crossing the seam both directions — continuous, and after a
   full round trip the frame is byte-identical to the cold open.
3. Pitch clamp — 0.0% pure-black pixels in the edge rows at every extreme,
   seam included.
4. MC: glide lands at 123.5°, pitch ≈ −12°, shoes in frame; loop plays.
5. B-Boy: 186.4°; boombox on his right with the pavement gap, in dance frame
   and poster pose alike.
6. The Third: 250.4°, landscape stage, honestly letterboxed, figure unstretched.
7. Drag-scrub lands exactly on the detent frames on all three stages (measured
   distance 0.0); loop wrap verified live three times.
8. Exit from every stage returns to the pano at his yaw, quiet.
9. Phone pass: the exit frame is byte-identical to the phone cold open.

**The three defects the checklist caught and Kiro fixed:**

1. **The panorama rendered black.** The 6144×1280 texture is non-power-of-two,
   and in WebGL1 an NPOT texture with REPEAT wrapping is incomplete — it
   samples black. Fixed to CLAMP_TO_EDGE; the shader wraps the horizontal
   coordinate itself, so the seam is unaffected.
2. **A drag that ended over a figure launched his stage** — a browser click
   fires after a drag ends. Fixed with 6 px click-vs-drag discrimination.
3. **The scrub detents were wrong and unwired** — the first pass used the
   wrong formula and imported the snapping without using it. Corrected to the
   specified detent *k* = frame ⌊*k* × 120/23⌋ and wired into the scrub; the
   checklist then measured landings exactly on detent frames.

One false alarm is worth recording: early scrub tests appeared to stick at
frame 0 — traced to the local preview server, which doesn't support HTTP Range
requests and so can't serve video seeks. Not an app defect; the production host
supports Range, and the checklist was re-run against a Range-capable server.

---

## Addendum — Dec 3, evening: the stage model, corrected to the original

Carlo reviewed the assembled piece and caught the stage interaction feeling
wrong — and he was right, because he built the original. What shipped at
assembly played one 10-second dance per character and let the drag scrub a
single timeline across 23 phase detents: a slider wearing an object movie's
clothes. In the 1996 piece, every one of the 23 positions had an animated
loop playing — the dancer was always dancing, and turning switched which
position's loop you were watching.

The stage was rebuilt to that model the same evening:

- Each detent *k* now owns a **local loop**: a 12-frame window (≈1 s at
  12 fps) of the dancer's one banked dance, starting at detent *k*'s frame
  (⌊*k* × 120/23⌋) and looping forward — never reversed, never frozen.
  Windows at the sequence tail wrap to frame 0 and jump home.
- Entering a stage plays the current detent's loop immediately. Dragging or
  the Position buttons switch detents; the new detent's loop plays from its
  start. Playback never pauses while turning.
- The loops are the reworked v02 dances (deterministic re-timing of the
  banked frames so adjacent positions progress gradually — no level skips),
  and the sound beds were wired in: a Times Square ambience built from
  Carlo's own location recording under the pano, the shared rhythm loop on
  stage, behind a Sound toggle (browsers require a gesture).

The honesty line does not move: these local loops are carved from the one
banked dance per character. They are not 23 separately shot angles, and the
piece still claims no multi-viewpoint ring.

Verification after the change: 36/36 unit tests (7 new tests pin the
detent-window math; no existing test changed — the earlier tests cover the
geometry primitives, whose semantics did not change), and a 23-check
headless-browser smoke pass against a Range-capable server — every stage
serves its v02 loop, every sampled detent window holds its playhead,
including detent 22's wrap.

---

## Addendum 2 — Dec 3, later: the original's own numbers

Hours after the addendum above, Carlo pulled the original *InterActivity*
page (March 1996, p.39, "QTVR Claymation HipHop") and its build dialog is
legible in the restored scan: **"# Of Columns 36, Loop Size 15."** The
original ran 36 positions — one every 10° — with a 15-frame loop at each.
The 23-detent grid and the 12-frame window in the addendum above were our
reconstruction, and the primary source supersedes them.

The stage was rebuilt to the original's numbers the same night: 36 detents
(detent *k* = frame round(*k* × 120/36)), each playing a 15-frame
forward-only local loop, wrapping around the dance's own 120-frame cycle
where a window runs past the end. Unit tests were updated from 23 to 36
detents (39/39) and the smoke pass re-run clean (23/23, including detent
35's wrapping window). The honesty line still does not move: the 36 local
loops are carved from the one banked dance per character — they are the
original's *interaction* spec, not 36 filmed viewpoints.

---

## Addendum 3 — Dec 3, evening: Carlo's smoothness ruling

Carlo's call on the numbers above: 1996's Loop Size 15 is the floor, not
the target — "it is fucking 2026 after all." The build now runs a
**30-frame loop** at each of the 36 positions (2.5 s per position at
12 fps, double the original), exactly the doubling he predicted would be
needed for smoothness. The 36-position grid is unchanged from the
original's own spec; only the loop length moved. Unit tests updated to
the 30-frame windows and re-run clean; the detent-35 wrap window now ends
at frame 147 and is verified as before.

---

## Addendum 4 — Dec 3, night: the stage rebuilt the 1996 way (Carlo's order)

Carlo's hands-on pass on the video stage found the defect the stills never
showed: the stage played full-frame footage, so the whole street moved
with the dancer — pedestrians reversed, cars backed up, lights blinked as
positions changed. His order, from the March 1996 page itself (p.23:
"Premiere 4.2's bluescreen capability was used to composite this
figure"): the background is a still plate; only the figure is the movie,
keyed and laid over it, matched exactly; the figure layer never touches
the background. Same method, two sanctioned differences — higher
resolution, higher frame rate (30-frame loops now play at 15 fps,
2.0 s per position).

The B-Boy's stage is rebuilt to that spec:
- **Plate.** A locked still of his corner, built as a masked median —
  every pixel is the median of only the frames where he is absent at that
  pixel, so the plate is real scene throughout (6,394 never-absent pixels
  at his shoe line inpainted).
- **Figure.** All 120 frames keyed individually (semantic matting — the
  modern bluescreen pass). Frame-difference keying was tried first and
  killed on sight: against a dancer-contaminated median it kept the
  boombox and lost the dancer. Ten weak frames (fast floor work) were
  re-keyed with a guided alpha: model core union plate-difference, now
  that a true plate exists to diff against. Every frame was walked in
  order and checked against both neighbours before it shipped; the
  boombox rides in the plate, as it never moves.
- **Player.** The stage renders on a canvas: plate first, then the
  current keyed frame from sprite sheets (8 sheets of 15). A tick clock
  at 15 fps advances each detent's 30-frame window via the new pure
  `windowFrame()` (44/44 unit tests). Detents, scrub, glide, sound and
  the pano are unchanged. The MC and The Third still play their video
  stages until their keying passes the same walk.

---

**Credits.** Resurrected and rebuilt by Torch Digital. 1996 original: Carlo
Spicola (animation producer), Nick Breeden (animation direction), Martin
Hernandez (character design), Jason Rutherford, Ron Olsen, David Kell Fox.
Remake character designs: Martina "Tina" Acosta, Animation Supervisor.

© 2026 Carlo Mark Spicola and Torch Digital

## Addendum 5 — All three stages keyed (Dec 3, 2026, evening)

The MC and The Third now run on the same 1996 method as the B-Boy.

**The MC** — 120 frames matted (u2net), walked in order against both
neighbors: no weak frames (soft-share scan empty), no limb loss, no prop
claims. Plate: masked median over his Paramount corner (1501 Broadway).
His standing silhouette is never absent from the corner, so 81,698 plate
pixels have no real source; measured exposure of that zone across all 120
composites is 0 px (his body covers it in every frame), and the zone was
Telea-inpainted regardless. Keyed at 15 fps like the B-Boy.

**The Third** — landscape 1152x768. Walked in order: one true ghost frame
(f018: solid alpha 1,544 px vs ~17k typical) rebuilt with guided alpha
(isnet core union plate-difference) to 21,738 solid px. All 120 frames
received the gentle haze-floor lift — his small, dark figure carries soft
edges throughout (soft share 0.3-0.5 at healthy solid counts), which is
the footage's grain, not ghosting; the lift firms the edges without
touching solid areas. Plate: masked median over his Broadway side-street
corner (4,817 never-absent px, Telea-inpainted).

**Carlo's catches (B-Boy)**, fixed before this addendum: frames 21-23 far
leg restored (guided rebuild); boombox and lamppost made plate-only
(component + plate-difference gates; boombox-core alpha in the dancer
layer cut from 9-15k px to under 300, the residue being his own hand over
the box); f048-50 interiors solidified; and the start-of-stage jump
removed by opening the keyed stage on the plate itself instead of a
differently-framed still.

**Scrub track**: grab height raised from 6px to 20px (visible bar
unchanged) so the position track is a practical finger target.

## Addendum 6 — Dec 3 (night): the B-Boy TURNS — a true object movie

Carlo tested the windowed build and ruled: sliding changed the dance but
the figure never turned — "It's not an object movie." He restated the 1996
method: the figure stood on a lazy Susan, performed at every position
around the circle, camera fixed. So we built it that way.

- **Performance capture, 2026 style**: the B-Boy's dance was generated at
  eight compass angles (0/45/90/135/180/225/270/315), each from a
  design-locked still of the frozen character spec (red cap, black hoodie
  with white drawstrings, black eye band, orange spiky hair, baggy jeans,
  black-and-white sneakers), animated image-to-video, then trimmed to the
  window where the performed angle holds true. Back three-quarter angles
  drift sooner than front ones; their loops are honestly shorter
  (135° and 225° run 15 frames; the rest 30) — never padded, never
  reversed.
- **Keying**: every angle frame matted with the same u2net pipeline as the
  windowed stages; the weak-frame scan found zero suspect frames in 180.
- **Scale match**: the generated figure stood ~1.37× taller in frame than
  the banked front dance. Each angle was normalized by one constant factor
  (0.72–0.75×) anchored to the front figure's feet line and center, so the
  dancer's size never pulses as he turns; his own bounce and crouch
  survive untouched.
- **Engine**: a ring stage type beside the windowed one. The detent picks
  the nearest performed angle (`ringAngleIndex`); that angle's dance loops
  in place (`angleFrame`); sliding within an angle's span keeps the dance
  running, crossing to a new angle restarts its loop. Ring size is
  manifest data — densifying toward the full 36 positions of the 1996
  build, and ringing the other dancers, needs no new code. 48 unit tests.
- The windowed build stays in git history and in a full snapshot
  (LIVE-FALLBACK) — if the ring ever has to come down, the entry stands.

## Addendum 7 — Dec 3 (late): every stop dances; the ring grows to 36

Carlo's verdict on the first turning sample: some stops barely moved, and
eight stops is not the piece. Both true. Each take had been cut from its
opening seconds, where the figure is still settling; measured frame-motion
showed the strongest dancing sits later in every take (1.7–3.3× the
motion). All eight stops were re-cut at their strongest windows — the
front stop now opens on his floor work — and re-deployed the same night.

Production then turned to the full 1996 grid: performed dances at every
10° position. Method notes from the densification: scale is anchored to
each take's standing pose (the height of frame one, before the dance
bends it), never to a statistic over the dance itself; the weak-frame
scan plus a human walk of every batch gates what ships. At the night
checkpoint, 16 of 36 positions are generated, keyed, and audited; the
live 8-position ring stands as the entry while the grid completes.

## Addendum 8 — The full 36-stop grid (Dec 4, 2026)
The B-Boy ring now performs at all 36 positions of the 1996 grid — a separately performed, keyed dance every 10 degrees, built exactly the way the original was: performance per position, composited over the locked plate. Each stop is a 30-frame loop at 15 fps (150 and 160 run 22 frames — the honest length of their angle-true material). Every take was cut at its strongest angle-true window by motion scan, matted with u2net, and normalized to a single standing height so the figure never grows or shrinks as he turns. Two stops that initially drifted off-angle (230, 300) were re-performed and re-cut. The 8-compass folders remain in the repo, unreferenced; the manifest's bboy angles[] now lists the 36 grid entries (bboy-g000 … bboy-g350).

## Addendum 9 — Grab him himself: direct drag on the stage (Dec 4, 2026)

Carlo's gate ruling: the stage interaction must be direct — the viewer grabs the character himself and spins him; the bottom slider is a backup control only. His complaint behind it: the slider "didn't seem to really spin some of them."

What was actually wrong, found on inspection: stage drags already existed, but they were scaled to the slider track's width (≤320 px — far narrower than the stage figure), and the stage media carried no `touch-action: none`, so on touch devices the browser took the gesture over as a scroll and the drag never arrived. Both fixed:

- **Drag the figure himself.** Pointer down on the stage canvas/video/poster and drag horizontally drives the same detent model as everything else: on the B-Boy he turns through his 36 detents; on the MC and the Third the drag scrubs the stance/dance detents. The drag is now scaled to the element actually grabbed — one full figure-width drag turns through all 36 positions; one full track-width drag on the backup slider does the same.
- **Mouse and touch.** `cursor: grab` on the stage media, `grabbing` while a drag is live, and `touch-action: none` so touch drags reach the pointer handlers. Pointer capture is best-effort (a failed capture no longer breaks the drag).
- **One shared model, always in sync.** Figure drags move the slider thumb and its aria value; slider drags and the keyboard Position buttons move the same detent the figure shows. The slider's aria value now also resets correctly when a stage opens.
- **Stage only.** Stage drags are accepted only in stage mode and the stage overlays the panorama, so a figure drag can never fight the pano drag.

Verified: 48/48 unit tests, plus a headless Chromium smoke check (real CDP mouse drags) — a drag on the B-Boy figure changed his detent and his drawn frame with the slider thumb synced; a drag on the MC figure changed his detent and his stance frame; the backup slider drag still turned the B-Boy; a Position button stepped exactly one detent.
