/**
 * Unit tests for js/pano-math.js using node --test.
 * Run: node --test tests/pano-math.test.js
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  wrapYaw,
  clampPitch,
  shortestYawDelta,
  detentFrame,
  frameToDetent,
  frameToTime,
  detentWindow,
  windowFrame,
  ringAngleIndex,
  angleFrame,
  DETENT_COUNT,
  LOOP_SIZE,
} from '../js/pano-math.js';

// ── wrapYaw ──────────────────────────────────────────────────────────────────

describe('wrapYaw', () => {
  it('leaves values already in [0, 360) unchanged', () => {
    assert.equal(wrapYaw(0), 0);
    assert.equal(wrapYaw(180), 180);
    assert.equal(wrapYaw(359.9), 359.9);
  });

  it('wraps negative values into [0, 360)', () => {
    assert.equal(wrapYaw(-90), 270);
    assert.equal(wrapYaw(-1), 359);
    assert.equal(wrapYaw(-360), 0);
    assert.equal(wrapYaw(-361), 359);
  });

  it('wraps values >= 360', () => {
    assert.equal(wrapYaw(360), 0);
    assert.equal(wrapYaw(361), 1);
    assert.equal(wrapYaw(720), 0);
    assert.equal(wrapYaw(540), 180);
  });

  it('handles zero', () => {
    assert.equal(wrapYaw(0), 0);
  });
});

// ── clampPitch ───────────────────────────────────────────────────────────────

describe('clampPitch', () => {
  it('allows full pitch range when vfov is small', () => {
    // vfov = 30°, limit = 37.5 - 15 = 22.5
    assert.equal(clampPitch(0, 30), 0);
    assert.equal(clampPitch(22.5, 30), 22.5);
    assert.equal(clampPitch(-22.5, 30), -22.5);
    assert.equal(clampPitch(30, 30), 22.5);
    assert.equal(clampPitch(-30, 30), -22.5);
  });

  it('clamps to 0 when vfov equals 75° (fills texture exactly)', () => {
    assert.equal(clampPitch(0, 75), 0);
    assert.equal(clampPitch(10, 75), 0);
    assert.equal(clampPitch(-10, 75), 0);
  });

  it('clamps to 0 when vfov exceeds 75°', () => {
    assert.equal(clampPitch(5, 80), 0);
    assert.equal(clampPitch(-5, 80), 0);
  });

  it('handles vfov = 60° (limit = 7.5)', () => {
    assert.equal(clampPitch(7.5, 60), 7.5);
    assert.equal(clampPitch(-7.5, 60), -7.5);
    assert.equal(clampPitch(20, 60), 7.5);
    assert.equal(clampPitch(-20, 60), -7.5);
  });

  it('handles vfov = 70° (limit = 2.5)', () => {
    assert.equal(clampPitch(2.5, 70), 2.5);
    assert.equal(clampPitch(10, 70), 2.5);
    assert.equal(clampPitch(-10, 70), -2.5);
  });
});

// ── shortestYawDelta ─────────────────────────────────────────────────────────

describe('shortestYawDelta', () => {
  it('gives positive delta for forward rotation', () => {
    assert.equal(shortestYawDelta(0, 90), 90);
    assert.equal(shortestYawDelta(10, 50), 40);
  });

  it('gives negative delta for backward rotation', () => {
    assert.equal(shortestYawDelta(90, 0), -90);
    assert.equal(shortestYawDelta(50, 10), -40);
  });

  it('takes the short path across the 0/360 seam (forward)', () => {
    // 350 → 10 is +20, not -340
    assert.equal(shortestYawDelta(350, 10), 20);
  });

  it('takes the short path across the 0/360 seam (backward)', () => {
    // 10 → 350 is -20, not +340
    assert.equal(shortestYawDelta(10, 350), -20);
  });

  it('handles 180° ambiguous case — returns +180 (convention)', () => {
    // 0 → 180: delta = 180, should not go to -180
    assert.equal(shortestYawDelta(0, 180), 180);
  });

  it('wraps inputs outside [0,360) before computing', () => {
    assert.equal(shortestYawDelta(-10, 10), 20);
    assert.equal(shortestYawDelta(370, 10), 0);
    assert.equal(shortestYawDelta(0, 360), 0);
  });

  it('returns 0 for identical yaws', () => {
    assert.equal(shortestYawDelta(45, 45), 0);
    assert.equal(shortestYawDelta(0, 0), 0);
    assert.equal(shortestYawDelta(360, 0), 0);
  });
});

// ── detentFrame ──────────────────────────────────────────────────────────────
// 36 positions — the 1996 original's own column count (InterActivity,
// March 1996, p.39 build dialog: "# Of Columns 36, Loop Size 15").
// Supersedes the 23-detent grid the stage first shipped with.

describe('detentFrame', () => {
  it('there are 36 detents', () => {
    assert.equal(DETENT_COUNT, 36);
  });

  it('detent 0 maps to frame 0', () => {
    // round(0 * 120 / 36) = 0
    assert.equal(detentFrame(0), 0);
  });

  it('detent 35 maps to frame 117', () => {
    // round(35 * 120 / 36) = round(116.67) = 117
    assert.equal(detentFrame(35), 117);
  });

  it('detent 18 maps to frame 60 (halfway around)', () => {
    // round(18 * 120 / 36) = 60
    assert.equal(detentFrame(18), 60);
  });

  it('produces strictly increasing frames', () => {
    let prev = -1;
    for (let k = 0; k < DETENT_COUNT; k++) {
      const f = detentFrame(k);
      assert.ok(f > prev, `detent ${k}: frame ${f} not strictly > prev ${prev}`);
      prev = f;
    }
  });

  it('all frames are in range [0, 119]', () => {
    for (let k = 0; k < DETENT_COUNT; k++) {
      const f = detentFrame(k);
      assert.ok(f >= 0 && f <= 119, `detent ${k}: frame ${f} out of range`);
    }
  });
});

// ── frameToDetent ────────────────────────────────────────────────────────────

describe('frameToDetent', () => {
  it('frame 0 maps to detent 0', () => {
    assert.equal(frameToDetent(0), 0);
  });

  it('frame 117 maps to detent 35', () => {
    // detentFrame(35) = round(35 * 120/36) = 117
    assert.equal(frameToDetent(117), 35);
  });

  it('frame 60 maps to detent 18 exactly', () => {
    // detentFrame(18) = 60
    assert.equal(frameToDetent(60), 18);
  });

  it('round-trips with detentFrame for all detent frames', () => {
    for (let k = 0; k < DETENT_COUNT; k++) {
      const f = detentFrame(k);
      const roundTrip = frameToDetent(f);
      // A detent frame must map back to the same or an adjacent detent
      // (ties resolve to the lower index; we just check proximity)
      assert.ok(Math.abs(roundTrip - k) <= 1,
        `detent ${k} → frame ${f} → detent ${roundTrip} differs by more than 1`);
    }
  });
});

// ── frameToTime ──────────────────────────────────────────────────────────────

describe('frameToTime', () => {
  it('frame 0 → 0 s', () => {
    assert.equal(frameToTime(0, 12), 0);
  });

  it('frame 12 → 1 s at 12 fps', () => {
    assert.equal(frameToTime(12, 12), 1);
  });

  it('frame 119 → 119/12 s at 12 fps', () => {
    assert.ok(Math.abs(frameToTime(119, 12) - 119 / 12) < 1e-10);
  });

  it('frame 60 → 5 s at 12 fps', () => {
    assert.equal(frameToTime(60, 12), 5);
  });

  it('works with non-12 fps', () => {
    assert.equal(frameToTime(24, 24), 1);
    assert.equal(frameToTime(30, 30), 1);
  });
});

// ── detentWindow ─────────────────────────────────────────────────────────────
// The stage interaction model: each of the 36 detents owns a local
// loop — a forward-only window of the dance starting at the detent's frame.
// Turning switches which detent's loop is playing; it never scrubs a single
// timeline and never plays backward.

describe('detentWindow', () => {
  it('the loop size is 30 — double the 1996 original’s Loop Size 15 (Carlo’s smoothness ruling)', () => {
    assert.equal(LOOP_SIZE, 30);
  });

  it('detent 0 starts at frame 0 with a 30-frame window', () => {
    const w = detentWindow(0);
    assert.equal(w.startFrame, 0);
    assert.equal(w.endFrame, 30);
    assert.equal(w.wraps, false);
  });

  it('every window starts exactly at its detent frame', () => {
    for (let k = 0; k < DETENT_COUNT; k++) {
      assert.equal(detentWindow(k).startFrame, detentFrame(k),
        `detent ${k} window start should equal detentFrame(${k})`);
    }
  });

  it('every window is 30 frames long (2.5 s at 12 fps)', () => {
    for (let k = 0; k < DETENT_COUNT; k++) {
      const w = detentWindow(k);
      assert.equal(w.endFrame - w.startFrame, 30);
    }
  });

  it('windows are forward-only: endFrame always after startFrame', () => {
    for (let k = 0; k < DETENT_COUNT; k++) {
      const w = detentWindow(k);
      assert.ok(w.endFrame > w.startFrame);
    }
  });

  it('the last detent wraps past the end of the sequence', () => {
    // detentFrame(35) = 117; 117 + 30 = 147 > 120 — legal: the dance loops
    const w = detentWindow(35);
    assert.equal(w.startFrame, 117);
    assert.equal(w.endFrame, 147);
    assert.equal(w.wraps, true);
  });

  it('only detents whose window crosses frame 120 report wraps', () => {
    for (let k = 0; k < DETENT_COUNT; k++) {
      const w = detentWindow(k);
      assert.equal(w.wraps, w.endFrame > 120, `detent ${k}`);
    }
  });

  it('honours custom frameCount and windowFrames', () => {
    const w = detentWindow(11, 240, 24);
    assert.equal(w.startFrame, Math.round(11 * 240 / 36));
    assert.equal(w.endFrame - w.startFrame, 24);
  });
});

// ── windowFrame ─────────────────────────────────────────────────────────────
// The keyed stage's tick clock: tick t inside detent k's loop shows
// windowFrame(k, t). Forward only; the loop returns to its own start
// after LOOP_SIZE ticks; windows near the end wrap around frame 0.

describe('windowFrame', () => {
  it('tick 0 is the detent’s own frame', () => {
    for (let k = 0; k < DETENT_COUNT; k++) {
      assert.equal(windowFrame(k, 0), detentFrame(k), `detent ${k}`);
    }
  });

  it('advances one frame per tick inside the window', () => {
    assert.equal(windowFrame(0, 1), 1);
    assert.equal(windowFrame(0, 29), 29);
    assert.equal(windowFrame(18, 5), 65);
  });

  it('loops back to the window start after LOOP_SIZE ticks', () => {
    assert.equal(windowFrame(0, 30), 0);
    assert.equal(windowFrame(0, 31), 1);
    assert.equal(windowFrame(18, 30), 60);
  });

  it('wraps around the sequence end for the last detents', () => {
    // detent 35 starts at 117; ticks 0..2 → 117, 118, 119; tick 3 → 0
    assert.equal(windowFrame(35, 0), 117);
    assert.equal(windowFrame(35, 2), 119);
    assert.equal(windowFrame(35, 3), 0);
    assert.equal(windowFrame(35, 29), 26);
    assert.equal(windowFrame(35, 30), 117);
  });

  it('always lands in [0, frameCount)', () => {
    for (let k = 0; k < DETENT_COUNT; k++) {
      for (let t = 0; t < 90; t++) {
        const f = windowFrame(k, t);
        assert.ok(f >= 0 && f < 120, `detent ${k} tick ${t}: ${f}`);
      }
    }
  });
});

// ── ringAngleIndex / angleFrame ─────────────────────────────────────────────
// Ring stages: the figure was performed at discrete angles. A detent shows
// the nearest performed angle; that angle's own dance loops in place.

describe('ringAngleIndex', () => {
  it('is the identity when every detent has its own angle', () => {
    for (let k = 0; k < DETENT_COUNT; k++) {
      assert.equal(ringAngleIndex(k, 36), k, `detent ${k}`);
    }
  });

  it('maps 36 detents onto 8 compass angles by nearest slot', () => {
    assert.equal(ringAngleIndex(0, 8), 0);
    assert.equal(ringAngleIndex(2, 8), 0);
    assert.equal(ringAngleIndex(3, 8), 1);
    assert.equal(ringAngleIndex(6, 8), 1);
    assert.equal(ringAngleIndex(7, 8), 2);
    assert.equal(ringAngleIndex(11, 8), 2);
    assert.equal(ringAngleIndex(12, 8), 3);
    assert.equal(ringAngleIndex(16, 8), 4);
    assert.equal(ringAngleIndex(20, 8), 4);
    assert.equal(ringAngleIndex(21, 8), 5);
    assert.equal(ringAngleIndex(25, 8), 6);
    assert.equal(ringAngleIndex(30, 8), 7);
    assert.equal(ringAngleIndex(33, 8), 7);
    assert.equal(ringAngleIndex(34, 8), 0); // 340° is nearer the front than 315°
    assert.equal(ringAngleIndex(35, 8), 0); // wraps to front
  });

  it('always lands in [0, angleCount)', () => {
    for (const n of [4, 8, 12, 36]) {
      for (let k = 0; k < DETENT_COUNT; k++) {
        const a = ringAngleIndex(k, n);
        assert.ok(a >= 0 && a < n, `detent ${k} of ${n}: ${a}`);
      }
    }
  });
});

describe('angleFrame', () => {
  it('advances one frame per tick and loops at the angle’s own length', () => {
    assert.equal(angleFrame(0, 30), 0);
    assert.equal(angleFrame(29, 30), 29);
    assert.equal(angleFrame(30, 30), 0);
    assert.equal(angleFrame(14, 15), 14);
    assert.equal(angleFrame(15, 15), 0);
    assert.equal(angleFrame(47, 15), 2);
  });
});
