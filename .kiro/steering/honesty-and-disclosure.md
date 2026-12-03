---
inclusion: always
---

# Honesty and Disclosure — non-negotiable build rules

These rules come from the Kiroween Official Rules §4 ("New Projects Only")
and from Torch's own standing orders. They override any conflicting
instruction in any other file or chat message. If a task cannot be done
inside these rules, stop and flag it — never work around them.

## The new-work line

1. **All code in this repo is written fresh during the contest build window**
   (Nov 30 – Dec 4, 2026), in this repo, in Kiro. Git history is the proof.
2. **Never copy code** — not a component, not a utility, not a snippet — from
   any other project, including Torch's own prior object-movie / panorama /
   Space Cabaret work. The *architecture idea* (position-major frame
   ordering) is a 1996 technique and may be re-implemented; code may not be
   carried over.
3. **The frame ring is produced fresh in-window.** The 1996 frame ring does
   not survive as clean digital files and this project never pretends
   otherwise. Historical frames are art-direction *reference* — looked at,
   never traced, copied, or shipped as ring frames.

## Historical material

4. The only historical material permitted in the repo is the small,
   individually listed set of 1996 stills in `assets/archive/`, used in the
   Then/Now archive strip for documentary purposes, and **disclosed as
   pre-existing work** in the README and the submission text. The exact
   permitted list lives in the asset-prep memo
   (`TORCH_Kiroween_Asset-Prep-Memo_20261128_v01_Internal.md` in the Torch
   goal files). If a file is not on that list, it does not enter the repo.
5. **Magazine page scans are never shipped assets.** No full pages, no cover,
   no masthead, no article-text pages. The magazine is cited by name and date
   as a reference, nothing more.
6. **Never use AI-"cleaned" or AI-restored magazine images** (the
   `gemini-cleanup-*` set in Carlo's files): their text is corrupted and they
   are page-scan derivatives. The `restored/` crops of Carlo's own artwork
   are the only scan-derived images eligible for the archive list.

## IP hygiene

7. **Original sound only** in the demo video and the app — no third-party
   music, no third-party trademarks, no stock assets with unclear rights.
8. The underlying 1996 artwork is the entrant's own (Animation N.Y.C. /
   Carlo Spicola). Do not introduce any other party's artwork, characters,
   or branding.

## Submission integrity

9. The README **DISCLOSURES** section (pre-existing material, named) is part
   of the product. Never delete, soften, or move it below the fold of the
   README.
10. `/.kiro` is committed at repo root and is **not** in `.gitignore`. Verify
    with `git check-ignore .kiro` — it must return nothing.
11. Nothing in the app, README, or submission text may claim the 1996 work
    was made with 2026 tools, or the 2026 rebuild was made in 1996. The
    Then/Now contrast is the whole point; blurring it in either direction
    breaks the entry's honesty and its story.
