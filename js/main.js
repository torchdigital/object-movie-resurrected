/**
 * main.js — Object Movie: Resurrected
 * WebGL panorama viewer, hotspots, stage, scrub.
 * ES module; no frameworks, no CDN, no build step.
 */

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
} from './pano-math.js';

// ── Stage model ────────────────────────────────────────────────────────────
// The 1996 original's own spec (InterActivity, March 1996, p.39 build
// dialog): 36 positions around the circle, each playing a 15-frame loop.
// The 2026 build doubles the loop to 30 frames for smoothness (Carlo's
// ruling, Dec 3, 2026). Each detent here owns a local loop of exactly that
// size — a forward-only window of the dancer's one banked dance, starting
// at the detent's frame.
// Turning switches which detent's loop is playing — it never scrubs a
// single timeline and never plays backward.
const WINDOW_FRAMES = LOOP_SIZE; // 30 frames per position loop (2.0 s at the keyed stage's 15 fps; 2.5 s on a 12 fps video stage)

// ── Reduced-motion query ───────────────────────────────────────────────────
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// ── Global app state ───────────────────────────────────────────────────────
const state = {
  // 'PANO' or 'STAGE'
  mode: 'PANO',

  // panorama view
  yaw: 186.4,
  pitch: 0,
  hfov: 70,        // horizontal FOV degrees; derives vfov from viewport aspect
  vfov: 70,        // updated each frame from hfov + aspect

  // drag
  dragging: false,
  lastPointerX: 0,
  lastPointerY: 0,
  velocityX: 0,    // deg/ms
  lastPointerTime: 0,

  // inertia
  inertiaActive: false,

  // glide animation
  gliding: false,
  glideStartYaw: 0,
  glideStartPitch: 0,
  glideStartHfov: 70,
  glideTargetYaw: 0,
  glideTargetPitch: 0,
  glideTargetHfov: 38 * (16 / 9), // recalculated on use
  glideStartTime: 0,
  glideDuration: 1200,
  glideCharId: null,

  // active stage character
  activeChar: null,

  // stage detent (which position's local loop is showing)
  currentDetent: 0,
  scrubDetentFloat: 0,

  // turning (drag on the stage / scrub track)
  scrubbing: false,
  scrubStartX: 0,

  // keyed stage playback (plate + keyed frames; no video playhead)
  stagePlaying: false,
  tickFloat: 0,       // fractional ticks elapsed in the current detent's loop
  lastDrawnFrame: -1, // frame index currently on the keyed canvas
  lastDrawnKey: '',   // draw identity (path + frame) currently on the canvas

  // sound (off until the visitor turns it on — browsers require a gesture)
  soundOn: false,
};

// ── Manifest & characters ──────────────────────────────────────────────────
let manifest = null;
let characters = [];

// ── WebGL context & resources ──────────────────────────────────────────────
let gl = null;
let program = null;
let panoTexture = null;
let quadBuffer = null;
let uYaw, uPitch, uVfov, uAspect, uTexture;

// ── Canvas element ─────────────────────────────────────────────────────────
let canvas = null;

// ── Video elements, keyed by character id ─────────────────────────────────
// (removed — stage video is the single video element; we warm it via stageVideo.preload)

// ── DOM references ─────────────────────────────────────────────────────────
let hotspotLayer = null;
let stageEl = null;
let stagePoster = null;
let stageVideo = null;
let stageCanvas = null;
let stageCtx = null;
let stageBack = null;
let stageCharName = null;
let stageScrubTrack = null;
let stageScrubThumb = null;
let stageFrameControls = null;
let stagePlayBtn = null;
let ariaLive = null;
let loadingEl = null;
let loadingBar = null;
let errorMsg = null;
let soundBtn = null;

// ── Audio elements (created from the manifest; null until loaded) ─────────
let ambientAudio = null;
let rhythmAudio = null;

// ── Hotspot button elements, keyed by id ──────────────────────────────────
const hotspotBtns = {};

// ── RAF handle ─────────────────────────────────────────────────────────────
let rafHandle = null;

// ── Entry point ───────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  cacheDOM();
  try {
    manifest = await loadJSON('assets/manifest.json');
    characters = manifest.characters;
    state.yaw = manifest.panorama.initialYaw;
    state.pitch = manifest.panorama.initialPitch;
  } catch (e) {
    showError('Could not load manifest.json: ' + e.message);
    return;
  }

  // Audio beds (declared in the manifest; started only on the Sound toggle)
  if (manifest.audio) {
    ambientAudio = new Audio(manifest.audio.ambient);
    ambientAudio.loop = true;
    ambientAudio.preload = 'auto';
    rhythmAudio = new Audio(manifest.audio.rhythm);
    rhythmAudio.loop = true;
    rhythmAudio.preload = 'auto';
  }

  // Build hotspot buttons
  buildHotspots();

  // Init WebGL
  if (!initWebGL()) return;

  // Load pano texture
  setLoading(true, 0);
  try {
    await loadPanoTexture(manifest.panorama.path);
  } catch (e) {
    showError('Could not load panorama: ' + e.message);
    return;
  }
  setLoading(false);

  // Input bindings
  bindInput();

  // Start render loop
  rafHandle = requestAnimationFrame(renderLoop);
});

// ── DOM cache ─────────────────────────────────────────────────────────────
function cacheDOM() {
  canvas = document.getElementById('pano-canvas');
  hotspotLayer = document.getElementById('hotspot-layer');
  stageEl = document.getElementById('stage');
  stagePoster = document.getElementById('stage-poster');
  stageVideo = document.getElementById('stage-video');
  stageCanvas = document.getElementById('stage-canvas');
  if (stageCanvas) stageCtx = stageCanvas.getContext('2d');
  stageBack = document.getElementById('stage-back-btn');
  stageCharName = document.getElementById('stage-character-name');
  stageScrubTrack = document.getElementById('stage-scrub-track');
  stageScrubThumb = document.getElementById('stage-scrub-thumb');
  stageFrameControls = document.getElementById('stage-frame-controls');
  stagePlayBtn = document.getElementById('stage-play-btn');
  ariaLive = document.getElementById('aria-live');
  loadingEl = document.getElementById('loading');
  loadingBar = document.getElementById('loading-bar');
  errorMsg = document.getElementById('error-msg');
  soundBtn = document.getElementById('sound-btn');
}

// ── JSON loader ───────────────────────────────────────────────────────────
async function loadJSON(path) {
  const r = await fetch(path);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

// ── Loading UI ────────────────────────────────────────────────────────────
function setLoading(visible, pct) {
  if (!loadingEl) return;
  if (visible) {
    loadingEl.classList.remove('hidden');
    if (loadingBar && pct !== undefined) {
      loadingBar.style.width = pct + '%';
    }
  } else {
    loadingEl.classList.add('hidden');
  }
}

function showError(msg) {
  if (!errorMsg) return;
  errorMsg.textContent = msg;
  errorMsg.classList.add('visible');
  if (loadingEl) loadingEl.classList.add('hidden');
}

// ── WebGL init ────────────────────────────────────────────────────────────
function initWebGL() {
  gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: false,
    preserveDrawingBuffer: false,
  });
  if (!gl) {
    showError('WebGL is not available in this browser.');
    return false;
  }

  const vert = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  // Cylindrical projection fragment shader.
  // u_yaw, u_pitch: view center in degrees.
  // u_vfov: vertical field of view in degrees.
  // u_aspect: viewport width / height.
  const frag = `
    precision mediump float;
    varying vec2 v_uv;
    uniform sampler2D u_texture;
    uniform float u_yaw;
    uniform float u_pitch;
    uniform float u_vfov;
    uniform float u_aspect;

    const float PI = 3.14159265358979;
    const float DEG2RAD = PI / 180.0;

    void main() {
      // NDC v_uv in [-1, 1]. Convert to view angles.
      float hfov_rad = 2.0 * atan(tan(u_vfov * DEG2RAD * 0.5) * u_aspect);
      float ray_yaw   = u_yaw * DEG2RAD + v_uv.x * (hfov_rad * 0.5);
      float ray_pitch = u_pitch * DEG2RAD + v_uv.y * (u_vfov * DEG2RAD * 0.5);

      // Cylindrical: map yaw to x, pitch to y
      float tex_x = mod(ray_yaw / (2.0 * PI), 1.0);
      // Texture spans ±37.5°; map pitch accordingly
      float tex_y = 0.5 - ray_pitch / (75.0 * DEG2RAD);
      tex_y = clamp(tex_y, 0.0, 1.0);

      gl_FragColor = texture2D(u_texture, vec2(tex_x, tex_y));
    }
  `;

  const vs = compileShader(gl.VERTEX_SHADER, vert);
  const fs = compileShader(gl.FRAGMENT_SHADER, frag);
  if (!vs || !fs) return false;

  program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    showError('WebGL program link error: ' + gl.getProgramInfoLog(program));
    return false;
  }

  // Full-screen quad: two triangles covering NDC [-1,1]²
  const verts = new Float32Array([
    -1, -1,
     1, -1,
    -1,  1,
    -1,  1,
     1, -1,
     1,  1,
  ]);
  quadBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

  uYaw     = gl.getUniformLocation(program, 'u_yaw');
  uPitch   = gl.getUniformLocation(program, 'u_pitch');
  uVfov    = gl.getUniformLocation(program, 'u_vfov');
  uAspect  = gl.getUniformLocation(program, 'u_aspect');
  uTexture = gl.getUniformLocation(program, 'u_texture');

  return true;
}

function compileShader(type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    showError('Shader compile error: ' + gl.getShaderInfoLog(s));
    return null;
  }
  return s;
}

// ── Pano texture loading ──────────────────────────────────────────────────
function loadPanoTexture(path) {
  return new Promise((resolve, reject) => {
    setLoading(true, 10);
    const img = new Image();
    img.onload = () => {
      setLoading(true, 60);
      const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
      let source = img;
      if (img.naturalWidth > maxTex || img.naturalHeight > maxTex) {
        // Downscale through offscreen canvas
        const scale = Math.min(maxTex / img.naturalWidth, maxTex / img.naturalHeight);
        const oc = document.createElement('canvas');
        oc.width = Math.floor(img.naturalWidth * scale);
        oc.height = Math.floor(img.naturalHeight * scale);
        const ctx = oc.getContext('2d');
        ctx.drawImage(img, 0, 0, oc.width, oc.height);
        source = oc;
      }
      panoTexture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, panoTexture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
      // The pano texture is NPOT (6144×1280). WebGL1 requires CLAMP_TO_EDGE for
      // NPOT textures — REPEAT makes the texture incomplete and it renders black.
      // The fragment shader already wraps the horizontal coordinate with mod(),
      // so clamping here is correct and the 360° seam is unaffected.
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      setLoading(true, 100);
      resolve();
    };
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = path;
  });
}

// ── Hotspot construction ──────────────────────────────────────────────────
function buildHotspots() {
  for (const ch of characters) {
    const btn = document.createElement('button');
    btn.className = 'hotspot-btn';
    btn.id = 'hotspot-' + ch.id;
    btn.setAttribute('aria-label', `Activate ${ch.name}`);
    btn.dataset.charId = ch.id;

    const dot = document.createElement('span');
    dot.className = 'hotspot-dot';
    dot.setAttribute('aria-hidden', 'true');

    const label = document.createElement('span');
    label.className = 'hotspot-label';
    label.textContent = ch.name;

    btn.appendChild(dot);
    btn.appendChild(label);
    hotspotLayer.appendChild(btn);
    hotspotBtns[ch.id] = btn;

    btn.addEventListener('click', () => activateCharacter(ch.id));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateCharacter(ch.id);
      }
    });
    // Warm up the stage media on hover/focus so it starts loading early
    const warmUp = () => {
      if (isKeyed(ch)) loadKeyedAssets(ch);
      else stageVideo.preload = 'auto';
    };
    btn.addEventListener('pointerenter', warmUp);
    btn.addEventListener('focus', warmUp);
  }
}

// ── Render loop ───────────────────────────────────────────────────────────
let lastFrameTime = 0;

function renderLoop(now) {
  rafHandle = requestAnimationFrame(renderLoop);

  const dt = lastFrameTime ? now - lastFrameTime : 16;
  lastFrameTime = now;

  if (state.mode === 'STAGE') {
    const ch = characters.find(c => c.id === state.activeChar);
    if (isKeyed(ch)) {
      // Tick clock at the character's fps advances the detent's local loop;
      // the canvas redraws only when the showing frame changes.
      if (state.stagePlaying) state.tickFloat += (dt / 1000) * ch.fps;
      drawKeyedFrame(ch);
    } else {
      // Keep the playing video inside the current detent's local loop window.
      enforceDetentWindow();
    }
    return;
  }

  if (state.mode !== 'PANO') return;

  // Advance glide
  if (state.gliding) {
    advanceGlide(now);
  }

  // Advance inertia
  if (state.inertiaActive && !state.dragging && !state.gliding) {
    if (!reducedMotion.matches) {
      const decay = 0.92;
      state.velocityX *= Math.pow(decay, dt / 16);
      state.yaw = wrapYaw(state.yaw + state.velocityX * dt);
      if (Math.abs(state.velocityX) < 0.0005) {
        state.velocityX = 0;
        state.inertiaActive = false;
      }
    } else {
      state.velocityX = 0;
      state.inertiaActive = false;
    }
  }

  // Clamp pitch to current vfov
  state.pitch = clampPitch(state.pitch, state.vfov);

  resizeCanvas();
  drawPano();
  updateHotspots();
}

// ── Canvas resize ─────────────────────────────────────────────────────────
let lastW = 0, lastH = 0;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.floor(canvas.clientWidth * dpr);
  const h = Math.floor(canvas.clientHeight * dpr);
  if (w !== lastW || h !== lastH) {
    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);
    lastW = w;
    lastH = h;
  }
  // Update vfov from hfov and aspect
  const aspect = canvas.clientWidth / canvas.clientHeight;
  const hfovRad = state.hfov * Math.PI / 180;
  const vfovRad = 2 * Math.atan(Math.tan(hfovRad / 2) / aspect);
  state.vfov = Math.min(75, vfovRad * 180 / Math.PI);
}

// ── Draw pano ─────────────────────────────────────────────────────────────
function drawPano() {
  if (!panoTexture || !program) return;
  const aspect = canvas.clientWidth / canvas.clientHeight;

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);

  const aPos = gl.getAttribLocation(program, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, panoTexture);
  gl.uniform1i(uTexture, 0);
  gl.uniform1f(uYaw, state.yaw);
  gl.uniform1f(uPitch, state.pitch);
  gl.uniform1f(uVfov, state.vfov);
  gl.uniform1f(uAspect, aspect);

  gl.drawArrays(gl.TRIANGLES, 0, 6);
}

// ── Hotspot projection ────────────────────────────────────────────────────
// Hotspot pitch: −4° as specified
const HOTSPOT_PITCH_DEG = -4;

function updateHotspots() {
  if (state.mode !== 'PANO') return;

  const aspect = canvas.clientWidth / canvas.clientHeight;
  const hfovRad = state.hfov * Math.PI / 180;
  const vfovRad = 2 * Math.atan(Math.tan(hfovRad / 2) / aspect);
  const hfovDeg = hfovRad * 180 / Math.PI;
  const vfovDeg = Math.min(75, vfovRad * 180 / Math.PI);

  const W = canvas.clientWidth;
  const H = canvas.clientHeight;

  for (const ch of characters) {
    const btn = hotspotBtns[ch.id];
    const delta = shortestYawDelta(state.yaw, ch.yaw);
    // Visible when character's yaw is within hfov/2 of centre
    const halfH = hfovDeg / 2;
    if (Math.abs(delta) > halfH * 0.9) {
      btn.style.display = 'none';
      continue;
    }
    btn.style.display = '';

    // Project to screen x
    const xFrac = (delta / hfovDeg) + 0.5;
    // Project hotspot pitch to screen y
    const pitchDelta = HOTSPOT_PITCH_DEG - state.pitch;
    const yFrac = 0.5 - pitchDelta / vfovDeg;

    btn.style.left = (xFrac * W) + 'px';
    btn.style.top  = (yFrac * H) + 'px';
  }
}

// ── Input binding ─────────────────────────────────────────────────────────
function bindInput() {
  // Pano canvas pointer events
  canvas.addEventListener('pointerdown', onPanoPointerDown);
  canvas.addEventListener('pointermove', onPanoPointerMove);
  canvas.addEventListener('pointerup', onPanoPointerUp);
  canvas.addEventListener('pointercancel', onPanoPointerUp);
  canvas.setAttribute('tabindex', '0');
  canvas.addEventListener('keydown', onPanoKey);

  // Click on canvas for angular hit testing
  canvas.addEventListener('click', onPanoClick);

  // Stage back button
  stageBack.addEventListener('click', closeStage);

  // Escape key (global)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.mode === 'STAGE') closeStage();
  });

  // Stage turning — the PRIMARY control is the figure himself (Carlo's
  // ruling, Dec 4, 2026): grab the dancer on the stage and drag him.
  // The scrub track (slider) stays wired to the same handlers as the
  // backup control; the scale differs by source (see onScrubPointerDown).
  stageScrubTrack.addEventListener('pointerdown', onScrubPointerDown);
  stageScrubTrack.addEventListener('pointermove', onScrubPointerMove);
  stageScrubTrack.addEventListener('pointerup', onScrubPointerUp);
  stageScrubTrack.addEventListener('pointercancel', onScrubPointerUp);

  // Drag the figure himself: the video…
  stageVideo.addEventListener('pointerdown', onScrubPointerDown);
  stageVideo.addEventListener('pointermove', onScrubPointerMove);
  stageVideo.addEventListener('pointerup', onScrubPointerUp);
  stageVideo.addEventListener('pointercancel', onScrubPointerUp);

  // …the keyed canvas…
  stageCanvas.addEventListener('pointerdown', onScrubPointerDown);
  stageCanvas.addEventListener('pointermove', onScrubPointerMove);
  stageCanvas.addEventListener('pointerup', onScrubPointerUp);
  stageCanvas.addEventListener('pointercancel', onScrubPointerUp);

  // …or the poster/plate shown while his frames load
  stagePoster.addEventListener('pointerdown', onScrubPointerDown);
  stagePoster.addEventListener('pointermove', onScrubPointerMove);
  stagePoster.addEventListener('pointerup', onScrubPointerUp);
  stagePoster.addEventListener('pointercancel', onScrubPointerUp);

  // Position step controls — move one detent; the new detent's loop plays
  document.getElementById('stage-prev-frame').addEventListener('click', () => {
    stepDetent(-1);
  });
  document.getElementById('stage-next-frame').addEventListener('click', () => {
    stepDetent(1);
  });

  // Play/pause for the current detent's local loop
  stagePlayBtn.addEventListener('click', () => {
    const ch = characters.find(c => c.id === state.activeChar);
    if (isKeyed(ch)) {
      state.stagePlaying = !state.stagePlaying;
      stagePlayBtn.textContent = state.stagePlaying ? 'Pause' : 'Play';
      return;
    }
    const v = getActiveVideo();
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      stagePlayBtn.textContent = 'Pause';
    } else {
      v.pause();
      stagePlayBtn.textContent = 'Play';
    }
  });

  // Sound toggle — the click is the user gesture browsers require for audio
  if (soundBtn) {
    soundBtn.addEventListener('click', toggleSound);
  }
}

// ── Pano pointer handling ─────────────────────────────────────────────────
function onPanoPointerDown(e) {
  if (state.mode !== 'PANO' || state.gliding) return;
  canvas.setPointerCapture(e.pointerId);
  state.dragging = true;
  state.lastPointerX = e.clientX;
  state.lastPointerY = e.clientY;
  state.downX = e.clientX;
  state.downY = e.clientY;
  state.lastPointerTime = performance.now();
  state.velocityX = 0;
  state.inertiaActive = false;
  e.preventDefault();
}

function onPanoPointerMove(e) {
  if (!state.dragging) return;
  const now = performance.now();
  const dt = now - state.lastPointerTime;
  const dx = e.clientX - state.lastPointerX;
  const dy = e.clientY - state.lastPointerY;

  // degrees per pixel: hfov / clientWidth
  const degPerPx = state.hfov / canvas.clientWidth;
  const aspect = canvas.clientWidth / canvas.clientHeight;
  const hfovRad = state.hfov * Math.PI / 180;
  const vfovRad = 2 * Math.atan(Math.tan(hfovRad / 2) / aspect);
  const vfovDeg = Math.min(75, vfovRad * 180 / Math.PI);
  const vDegPerPx = vfovDeg / canvas.clientHeight;

  state.yaw = wrapYaw(state.yaw - dx * degPerPx);
  state.pitch = clampPitch(state.pitch + dy * vDegPerPx, state.vfov);

  if (dt > 0) {
    state.velocityX = -(dx * degPerPx) / dt; // deg/ms
  }
  state.lastPointerX = e.clientX;
  state.lastPointerY = e.clientY;
  state.lastPointerTime = now;
  e.preventDefault();
}

function onPanoPointerUp(e) {
  if (!state.dragging) return;
  state.dragging = false;
  if (!reducedMotion.matches && Math.abs(state.velocityX) > 0.002) {
    state.inertiaActive = true;
  }
}

function onPanoKey(e) {
  if (state.mode !== 'PANO') return;
  const step = 2;
  if (e.key === 'ArrowLeft')  { state.yaw = wrapYaw(state.yaw - step); e.preventDefault(); }
  if (e.key === 'ArrowRight') { state.yaw = wrapYaw(state.yaw + step); e.preventDefault(); }
  if (e.key === 'ArrowUp')    { state.pitch = clampPitch(state.pitch + step, state.vfov); e.preventDefault(); }
  if (e.key === 'ArrowDown')  { state.pitch = clampPitch(state.pitch - step, state.vfov); e.preventDefault(); }
}

// Angular hit-test on canvas click
function onPanoClick(e) {
  if (state.mode !== 'PANO' || state.gliding || state.dragging) return;
  // Reject if the pointer travelled more than 6 px — it was a drag, not a click.
  const dx = e.clientX - (state.downX ?? e.clientX);
  const dy = e.clientY - (state.downY ?? e.clientY);
  if (Math.sqrt(dx * dx + dy * dy) > 6) return;
  const rect = canvas.getBoundingClientRect();
  const nx = (e.clientX - rect.left) / rect.width;   // 0–1
  const ny = (e.clientY - rect.top) / rect.height;    // 0–1

  const aspect = canvas.clientWidth / canvas.clientHeight;
  const hfovRad = state.hfov * Math.PI / 180;
  const vfovRad = 2 * Math.atan(Math.tan(hfovRad / 2) / aspect);
  const hfovDeg = hfovRad * 180 / Math.PI;
  const vfovDeg = Math.min(75, vfovRad * 180 / Math.PI);

  // Click yaw/pitch
  const clickYaw = wrapYaw(state.yaw + (nx - 0.5) * hfovDeg);
  const clickPitch = state.pitch - (ny - 0.5) * vfovDeg;

  for (const ch of characters) {
    const delta = Math.abs(shortestYawDelta(clickYaw, ch.yaw));
    // Hit test: within ~6° of his yaw, pitch between −25° and +10°
    if (delta < 6 && clickPitch >= -25 && clickPitch <= 10) {
      activateCharacter(ch.id);
      return;
    }
  }
}

// ── Glide animation ───────────────────────────────────────────────────────
function activateCharacter(id) {
  if (state.gliding) return;
  const ch = characters.find(c => c.id === id);
  if (!ch) return;

  if (reducedMotion.matches) {
    // Instant cut
    state.yaw = ch.yaw;
    state.pitch = ch.pitch;
    openStage(id);
    return;
  }

  // Compute glide target hfov to yield ~38° vfov
  const aspect = canvas.clientWidth / canvas.clientHeight;
  const targetVfovRad = 38 * Math.PI / 180;
  const targetHfovRad = 2 * Math.atan(Math.tan(targetVfovRad / 2) * aspect);
  const targetHfov = targetHfovRad * 180 / Math.PI;

  state.gliding = true;
  state.glideCharId = id;
  state.glideStartYaw = state.yaw;
  state.glideStartPitch = state.pitch;
  state.glideStartHfov = state.hfov;
  state.glideTargetYaw = ch.yaw;
  state.glideTargetPitch = ch.pitch !== undefined ? ch.pitch : 0;
  state.glideTargetHfov = targetHfov;
  state.glideStartTime = performance.now();
  state.glideDuration = 1200;
  state.inertiaActive = false;
  state.velocityX = 0;
}

function advanceGlide(now) {
  const elapsed = now - state.glideStartTime;
  const t = Math.min(1, elapsed / state.glideDuration);
  const e = easeInOut(t);

  const deltaYaw = shortestYawDelta(state.glideStartYaw, state.glideTargetYaw);
  state.yaw = wrapYaw(state.glideStartYaw + deltaYaw * e);
  state.pitch = state.glideStartPitch + (state.glideTargetPitch - state.glideStartPitch) * e;
  state.hfov = state.glideStartHfov + (state.glideTargetHfov - state.glideStartHfov) * e;

  if (t >= 1) {
    state.gliding = false;
    openStage(state.glideCharId);
  }
}

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}

// ── Stage open/close ──────────────────────────────────────────────────────
function openStage(id) {
  const ch = characters.find(c => c.id === id);
  if (!ch) return;

  state.mode = 'STAGE';
  state.activeChar = id;
  state.inertiaActive = false;

  // Hide hotspots
  for (const btn of Object.values(hotspotBtns)) btn.style.display = 'none';

  // Matte
  stageEl.className = 'open matte-' + id;

  // Character name
  stageCharName.textContent = ch.name;

  // Poster
  stagePoster.src = ch.closeView;
  stagePoster.alt = ch.name + ' — close view, single camera position';
  stagePoster.style.display = 'block';

  // Enter at detent 0 — his first position's local loop plays immediately
  state.currentDetent = 0;
  state.scrubDetentFloat = 0;

  if (isKeyed(ch)) {
    // Keyed stage: the video stays empty and hidden; the canvas takes over
    // once the plate and frame sheets are in. While they load, the poster
    // shows the plate itself — the canvas opens on this exact image, so
    // nothing in the scene can jump when the dancer appears.
    stagePoster.src = ch.plate;
    stagePoster.alt = ch.name + ' — his corner, still plate';
    stageVideo.oncanplay = null;
    stageVideo.style.display = 'none';
    stageCanvas.style.display = 'block';
    state.tickFloat = 0;
    state.lastDrawnFrame = -1;
    state.lastDrawnKey = '';
    state.stagePlaying = !reducedMotion.matches;
    stagePlayBtn.textContent = state.stagePlaying ? 'Pause' : 'Play';
    const entry = loadKeyedAssets(ch);
    if (entry.ready) startKeyedStage(ch);
  } else {
    // Video
    stageVideo.src = ch.loop;
    stageVideo.style.display = 'block';
    stageVideo.style.opacity = '0'; // hidden until loaded

    // On first load, show poster; then when video is ready, show video
    stageVideo.oncanplay = () => {
      stagePoster.style.display = 'none';
      stageVideo.style.opacity = '1';
    };

    stageVideo.currentTime = frameToTime(detentFrame(0), ch.fps);

    if (reducedMotion.matches) {
      // No autoplay; show controls
      stagePlayBtn.textContent = 'Play';
      stageVideo.pause();
    } else {
      stagePlayBtn.textContent = 'Pause';
      stageVideo.play().catch(() => {});
    }
  }

  updateScrubThumb();

  // Sound: the rhythm bed takes over from the street ambience
  if (state.soundOn) {
    if (rhythmAudio) {
      rhythmAudio.currentTime = 0;
      rhythmAudio.play().catch(() => {});
    }
    fadeAudio(ambientAudio, 0.25, 400);
  }

  // Announce
  announce(`${ch.name} stage opened. Grab him and drag to turn him through his positions — each one dances. The slider below is a backup control.`);

  stageEl.style.display = 'flex';
  stageEl.setAttribute('aria-hidden', 'false');
  stageBack.focus();
}

function closeStage() {
  if (state.mode !== 'STAGE') return;

  const v = stageVideo;
  v.pause();
  v.src = '';

  // Keyed stage teardown
  state.stagePlaying = false;
  if (stageCanvas) stageCanvas.style.display = 'none';

  // Sound: rhythm stops; the street ambience comes back up
  if (rhythmAudio) {
    rhythmAudio.pause();
    rhythmAudio.currentTime = 0;
  }
  if (state.soundOn) fadeAudio(ambientAudio, 1, 400);

  stageEl.classList.remove('open');
  stageEl.style.display = 'none';
  stageEl.setAttribute('aria-hidden', 'true');

  // Restore FOV
  state.hfov = 70;
  state.mode = 'PANO';

  announce('Returned to the street view.');
  canvas.focus();
}

// ── Turning: switch which detent's local loop is playing ──────────────────
// Dragging never pauses the dance and never scrubs a timeline. Crossing
// into a new detent starts that detent's local loop from its first frame.
let scrubPointerCaptured = false;
// Width of the element the current drag started on. Direct manipulation
// (Carlo's ruling): a drag is scaled to the thing actually being grabbed —
// one full FIGURE-width drag on the stage turns through all 36 positions,
// and one full TRACK-width drag on the backup slider does the same. The
// old code scaled stage drags to the slider track's width (≤320 px, far
// narrower than the stage), so grabbing the figure felt wrong and touch
// drags (no touch-action guard) were stolen by the browser entirely —
// the "slider didn't seem to really spin some of them" complaint.
let scrubSourceWidth = 300;

function onScrubPointerDown(e) {
  if (state.mode !== 'STAGE') return;
  state.scrubbing = true;
  state.scrubStartX = e.clientX;
  state.scrubDetentFloat = state.currentDetent;
  scrubSourceWidth = e.currentTarget.clientWidth || stageScrubTrack.clientWidth || 300;
  try {
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubPointerCaptured = true;
  } catch {
    // Capture can throw for a pointer that is no longer active (e.g. a
    // synthetic event); the drag still works without it.
    scrubPointerCaptured = false;
  }
  stageEl.classList.add('stage-dragging'); // grabbing cursor (css/base.css)
  e.preventDefault();
}

function onScrubPointerMove(e) {
  if (!state.scrubbing) return;
  const ch = characters.find(c => c.id === state.activeChar);
  if (!ch) return;

  const dx = e.clientX - state.scrubStartX;
  state.scrubStartX = e.clientX;

  // A full source-width drag turns through all 36 positions
  state.scrubDetentFloat += (dx / scrubSourceWidth) * DETENT_COUNT;
  let detent = Math.round(state.scrubDetentFloat) % DETENT_COUNT;
  if (detent < 0) detent += DETENT_COUNT;

  // setDetent also moves the backup slider's thumb + aria value, so the
  // slider stays in sync with figure drags (and figure drags start from
  // wherever the slider left the detent — one shared model).
  if (detent !== state.currentDetent) setDetent(detent);
  e.preventDefault();
}

function onScrubPointerUp(e) {
  if (!state.scrubbing) return;
  state.scrubbing = false;
  stageEl.classList.remove('stage-dragging');
  // Nothing to resume — the current detent's loop never stopped playing.
}

function stepDetent(dir) {
  let detent = (state.currentDetent + dir) % DETENT_COUNT;
  if (detent < 0) detent += DETENT_COUNT;
  setDetent(detent);
}

// Switch to detent k: the new detent's local loop starts from its first frame.
// On a ring stage, detents that share the nearest performed angle keep that
// angle's dance running; the tick restarts only when the angle itself changes.
function setDetent(k) {
  const ch = characters.find(c => c.id === state.activeChar);
  if (!ch) return;
  const prevDetent = state.currentDetent;
  state.currentDetent = k;
  state.scrubDetentFloat = k;
  if (isRing(ch)) {
    const angleChanged = ringAngleIndex(prevDetent, ch.angles.length) !== ringAngleIndex(k, ch.angles.length);
    if (angleChanged) {
      state.tickFloat = 0;
      state.lastDrawnFrame = -1;
      state.lastDrawnKey = '';
    }
    state.stagePlaying = !reducedMotion.matches;
    stagePlayBtn.textContent = state.stagePlaying ? 'Pause' : 'Play';
  } else if (isKeyed(ch)) {
    state.tickFloat = 0;
    state.lastDrawnFrame = -1;
    state.lastDrawnKey = '';
    state.stagePlaying = !reducedMotion.matches;
    stagePlayBtn.textContent = state.stagePlaying ? 'Pause' : 'Play';
  } else {
    stageVideo.currentTime = frameToTime(detentFrame(k), ch.fps);
    if (!reducedMotion.matches) {
      stageVideo.play().catch(() => {});
      stagePlayBtn.textContent = 'Pause';
    }
  }
  updateScrubThumb();
  stageScrubTrack.setAttribute('aria-valuenow', k);
}

// Keep playback inside the current detent's window. Forward only: when the
// playhead passes the window's end it returns to the window's start frame.
// Windows that wrap past the sequence end ride the video's native loop
// back to frame 0 and jump home once the overflow has played.
function enforceDetentWindow() {
  if (!stageVideo || stageVideo.paused || stageVideo.readyState < 1) return;
  const ch = characters.find(c => c.id === state.activeChar);
  if (!ch) return;

  const w = detentWindow(state.currentDetent, ch.frameCount, WINDOW_FRAMES);
  const startTime = frameToTime(w.startFrame, ch.fps);
  const t = stageVideo.currentTime;

  if (!w.wraps) {
    const endTime = frameToTime(w.endFrame, ch.fps);
    if (t >= endTime || t < startTime - 0.05) {
      stageVideo.currentTime = startTime;
    }
  } else {
    const overflowTime = frameToTime(w.endFrame - ch.frameCount, ch.fps);
    if (t >= overflowTime && t < startTime) {
      stageVideo.currentTime = startTime;
    }
  }
}

function updateScrubThumb() {
  const pct = (state.currentDetent / (DETENT_COUNT - 1)) * 100;
  stageScrubThumb.style.left = pct + '%';
  // Keep the backup slider's aria value on the same detent too — openStage
  // resets the detent through here, so this keeps all three (figure,
  // thumb, aria) in sync at every entry, not only after a drag.
  stageScrubTrack.setAttribute('aria-valuenow', state.currentDetent);
}

function getActiveVideo() {
  return stageVideo;
}

// ── Keyed stage: plate + keyed frames (the 1996 composite) ───────────────
// The figure was keyed off his footage frame by frame and is drawn over a
// locked still plate of his corner — the background never moves, exactly
// the way the 1996 original composited its bluescreen figures over the
// stage. Frames ship as sprite sheets of 15 (3 cols × 5 rows) to keep the
// request count low; the tick clock in renderLoop picks each frame.
const keyedCache = new Map();

function isKeyed(ch) {
  return !!ch && (ch.stageType === 'keyed' || ch.stageType === 'ring');
}

function isRing(ch) {
  return !!ch && ch.stageType === 'ring';
}

// Load one angle's (or one keyed sequence's) sprite sheets from a directory.
function loadSheetSet(dir, sheetCount, onAllLoaded) {
  const sheets = [];
  let loaded = 0;
  for (let s = 0; s < sheetCount; s++) {
    const img = new Image();
    img.onload = () => { loaded++; if (loaded >= sheetCount) onAllLoaded(); };
    img.onerror = () => { loaded++; if (loaded >= sheetCount) onAllLoaded(); };
    img.src = `${dir}/sheet${s}.webp`;
    sheets.push(img);
  }
  return sheets;
}

function loadKeyedAssets(ch) {
  if (keyedCache.has(ch.id)) return keyedCache.get(ch.id);
  const perSheet = ch.sheetCols * ch.sheetRows;
  const entry = { plate: null, sheets: [], ring: null, ready: false };
  keyedCache.set(ch.id, entry);
  let plateLoaded = false;
  let framesLoaded = false;
  const maybeReady = () => {
    if (plateLoaded && framesLoaded && !entry.ready) {
      entry.ready = true;
      if (state.mode === 'STAGE' && state.activeChar === ch.id) startKeyedStage(ch);
    }
  };
  const plateImg = new Image();
  plateImg.onload = () => { entry.plate = plateImg; plateLoaded = true; maybeReady(); };
  plateImg.src = ch.plate;
  if (isRing(ch)) {
    // Ring stage: one performed dance per angle around the circle.
    entry.ring = ch.angles.map(a => ({
      deg: a.deg,
      frameCount: a.frameCount,
      sheets: [],
    }));
    let anglesLoaded = 0;
    ch.angles.forEach((a, i) => {
      const sheetCount = Math.ceil(a.frameCount / perSheet);
      entry.ring[i].sheets = loadSheetSet(a.dir, sheetCount, () => {
        anglesLoaded++;
        if (anglesLoaded >= ch.angles.length) { framesLoaded = true; maybeReady(); }
      });
    });
  } else {
    entry.sheets = loadSheetSet(ch.framesDir, ch.sheetCount, () => {
      framesLoaded = true;
      maybeReady();
    });
  }
  return entry;
}

function startKeyedStage(ch) {
  const entry = keyedCache.get(ch.id);
  if (!entry || !entry.plate) return;
  stageCanvas.width = entry.plate.naturalWidth;
  stageCanvas.height = entry.plate.naturalHeight;
  stagePoster.style.display = 'none';
  stageCanvas.style.display = 'block';
  state.lastDrawnFrame = -1;
  state.lastDrawnKey = '';
  drawKeyedFrame(ch);
}

function drawKeyedFrame(ch) {
  if (!stageCtx) return;
  const entry = keyedCache.get(ch.id);
  if (!entry || !entry.ready || !entry.plate) return;
  const tick = Math.floor(state.tickFloat);
  const perSheet = ch.sheetCols * ch.sheetRows;
  let sheets;
  let idx;
  let drawKey;
  if (isRing(ch)) {
    // The detent picks the nearest performed angle; that angle's own dance
    // loops in place. Turning the slider turns the figure — the 1996 piece.
    const angleIdx = ringAngleIndex(state.currentDetent, ch.angles.length);
    const angle = entry.ring[angleIdx];
    if (!angle) return;
    idx = angleFrame(tick, angle.frameCount);
    sheets = angle.sheets;
    drawKey = `ring${angleIdx}:${idx}`;
  } else {
    idx = windowFrame(state.currentDetent, tick, ch.frameCount, WINDOW_FRAMES);
    sheets = entry.sheets;
    drawKey = `win:${idx}`;
  }
  if (drawKey === state.lastDrawnKey) return;
  const sheet = sheets[Math.floor(idx / perSheet)];
  if (!sheet || !sheet.complete || !sheet.naturalWidth) return;
  const within = idx % perSheet;
  const sx = (within % ch.sheetCols) * ch.frameWidth;
  const sy = Math.floor(within / ch.sheetCols) * ch.frameHeight;
  stageCtx.clearRect(0, 0, stageCanvas.width, stageCanvas.height);
  stageCtx.drawImage(entry.plate, 0, 0);
  stageCtx.drawImage(sheet, sx, sy, ch.frameWidth, ch.frameHeight, 0, 0, ch.frameWidth, ch.frameHeight);
  state.lastDrawnKey = drawKey;
  state.lastDrawnFrame = idx;
}

// ── Sound ──────────────────────────────────────────────────────────────────
function toggleSound() {
  state.soundOn = !state.soundOn;
  if (soundBtn) {
    soundBtn.textContent = state.soundOn ? 'Sound: On' : 'Sound: Off';
    soundBtn.setAttribute('aria-pressed', String(state.soundOn));
  }
  if (state.soundOn) {
    if (ambientAudio) ambientAudio.play().catch(() => {});
    if (state.mode === 'STAGE' && rhythmAudio) {
      rhythmAudio.play().catch(() => {});
      fadeAudio(ambientAudio, 0.25, 400);
    }
    announce('Sound on. The street, and the dancers’ rhythm on stage.');
  } else {
    if (ambientAudio) ambientAudio.pause();
    if (rhythmAudio) rhythmAudio.pause();
    announce('Sound off.');
  }
}

// Small linear fade for an HTMLAudioElement's volume.
const fadeTimers = new WeakMap();
function fadeAudio(el, to, ms) {
  if (!el) return;
  const prev = fadeTimers.get(el);
  if (prev) clearInterval(prev);
  const from = el.volume;
  const steps = Math.max(1, Math.round(ms / 40));
  let i = 0;
  const timer = setInterval(() => {
    i++;
    el.volume = Math.min(1, Math.max(0, from + (to - from) * (i / steps)));
    if (i >= steps) {
      clearInterval(timer);
      fadeTimers.delete(el);
    }
  }, 40);
  fadeTimers.set(el, timer);
}

// ── ARIA live announcements ───────────────────────────────────────────────
function announce(msg) {
  if (!ariaLive) return;
  ariaLive.textContent = '';
  setTimeout(() => { ariaLive.textContent = msg; }, 50);
}
