/**
 * pano-math.js — pure geometry utilities for the panorama viewer.
 * No DOM, no side effects. All inputs and outputs are numbers or plain objects.
 */

/**
 * Wrap a yaw value into [0, 360).
 * @param {number} yaw
 * @returns {number}
 */
export function wrapYaw(yaw) {
  return ((yaw % 360) + 360) % 360;
}

/**
 * Clamp pitch so the cylindrical texture always fills the viewport.
 * The texture spans ±37.5°; the view must keep the entire vfov inside that range.
 * When vfov >= 75° the only valid pitch is 0°.
 * @param {number} pitch  degrees, positive = up
 * @param {number} vfovDeg  vertical field of view in degrees
 * @returns {number}
 */
export function clampPitch(pitch, vfovDeg) {
  const halfVfov = vfovDeg / 2;
  const limit = Math.max(0, 37.5 - halfVfov) || 0; // coerce −0 → 0
  return Math.max(-limit, Math.min(limit, pitch)) || 0; // coerce −0 → 0
}

/**
 * Return the shortest signed angular delta from `from` to `to` (degrees),
 * wrapping across the 0°/360° seam when needed.
 * Result is in the range (−180, +180].
 * @param {number} from
 * @param {number} to
 * @returns {number}
 */
export function shortestYawDelta(from, to) {
  let delta = wrapYaw(to) - wrapYaw(from);
  if (delta > 180) delta -= 360;
  if (delta <= -180) delta += 360;
  return delta;
}

/**
 * The position count comes from the 1996 original's own build dialog
 * (InterActivity magazine, March 1996, p.39, "QTVR Claymation HipHop"):
 * "# Of Columns 36, Loop Size 15" — 36 positions around the circle, each
 * playing a 15-frame animated loop. The 2026 build keeps the 36 positions
 * and doubles the loop to 30 frames for smoothness (Carlo's ruling,
 * Dec 3, 2026: the 1996 loop size is the floor, not the target).
 */
export const DETENT_COUNT = 36;
export const LOOP_SIZE = 30;

/**
 * Map detent index k (0–35) to a frame number (0-indexed, 0–119).
 * Formula: Math.round(k * 120 / 36). Detent 0 → 0, detent 35 → 117.
 * @param {number} k  integer 0–35
 * @returns {number}  frame index 0–119
 */
export function detentFrame(k) {
  return Math.round(k * 120 / DETENT_COUNT);
}

/**
 * Map a frame number to the nearest detent index.
 * Returns the detent k whose frame is closest to `frame`.
 * @param {number} frame  integer 0–119
 * @returns {number}  detent index 0–35
 */
export function frameToDetent(frame) {
  let best = 0;
  let bestDist = Infinity;
  for (let k = 0; k < DETENT_COUNT; k++) {
    const dist = Math.abs(detentFrame(k) - frame);
    if (dist < bestDist) {
      bestDist = dist;
      best = k;
    }
  }
  return best;
}

/**
 * Convert a frame index to a video currentTime in seconds.
 * @param {number} frame  0-indexed frame number
 * @param {number} fps    frames per second
 * @returns {number}  seconds
 */
export function frameToTime(frame, fps) {
  return frame / fps;
}

/**
 * The local loop window for detent k: a forward-only slice of the dance
 * that starts at the detent's frame and plays for `windowFrames` frames
 * (the original's Loop Size: 15) before looping back to its own start.
 * Windows near the end of the sequence wrap around frame 0 — the dance
 * itself loops, so the wrap is legal (endFrame exceeds frameCount - 1 and
 * `wraps` is true); the caller maps times modulo the sequence length.
 * Playback inside a window is always forward — never reversed.
 * @param {number} k             detent index 0–35
 * @param {number} frameCount    total frames in the dance (default 120)
 * @param {number} windowFrames  window length in frames (default 15 = the 1996 Loop Size)
 * @returns {{startFrame: number, endFrame: number, wraps: boolean}}
 *   endFrame is exclusive and may exceed frameCount - 1 when wraps is true.
 */
export function detentWindow(k, frameCount = 120, windowFrames = LOOP_SIZE) {
  const startFrame = Math.round(k * frameCount / DETENT_COUNT);
  const endFrame = startFrame + windowFrames;
  return { startFrame, endFrame, wraps: endFrame > frameCount };
}

/**
 * The frame showing at tick `tick` inside detent k's local loop.
 * The keyed stage (plate + keyed frames, the 1996 bluescreen composite)
 * has no video playhead to seek — a tick clock at the character's fps
 * advances through the window: tick 0 is the window's first frame, and
 * after `windowFrames` ticks the loop returns to its own start. Forward
 * only, wrapping around the sequence end exactly as detentWindow does.
 * @param {number} k             detent index 0–35
 * @param {number} tick          ticks since the detent's loop started (>= 0)
 * @param {number} frameCount    total frames in the dance (default 120)
 * @param {number} windowFrames  window length in frames (default LOOP_SIZE)
 * @returns {number} frame index in [0, frameCount)
 */
export function windowFrame(k, tick, frameCount = 120, windowFrames = LOOP_SIZE) {
  const w = detentWindow(k, frameCount, windowFrames);
  const offset = ((tick % windowFrames) + windowFrames) % windowFrames;
  return (w.startFrame + offset) % frameCount;
}

/**
 * Ring stages (the true 1996 construction): the figure was performed at
 * discrete angles around the circle. Map a detent to the nearest performed
 * angle slot. With angleCount == DETENT_COUNT this is the identity; with
 * fewer performed angles, each angle serves the detents nearest to it.
 * @param {number} k           detent index 0–35
 * @param {number} angleCount  number of performed angles in the ring
 * @returns {number} angle index in [0, angleCount)
 */
export function ringAngleIndex(k, angleCount) {
  const slot = DETENT_COUNT / angleCount;
  const detent = ((k % DETENT_COUNT) + DETENT_COUNT) % DETENT_COUNT;
  const idx = Math.floor((detent + slot / 2) / slot);
  return ((idx % angleCount) + angleCount) % angleCount;
}

/**
 * Frame within one performed angle's own loop: the angle's dance loops in
 * place at that position. Forward only.
 * @param {number} tick        ticks since the angle's loop started (>= 0)
 * @param {number} frameCount  frames in this angle's loop
 * @returns {number} frame index in [0, frameCount)
 */
export function angleFrame(tick, frameCount) {
  const t = Math.floor(tick);
  return ((t % frameCount) + frameCount) % frameCount;
}
