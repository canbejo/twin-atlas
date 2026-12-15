// Main application controller for The Twin Atlas.
// Wires offscreen twin-plate canvas buffers, animation loop, audio synth,
// input controller, localStorage campaign persistence, and ?shot= presets.

import { ROOMS, PANEL_W, PANEL_H } from './room-catalog.js';
import {
  loadCampaign,
  createRoomSession,
  markAt,
  useHint,
  stepSession,
} from './difference-engine.js';
import {
  STAGE_W,
  STAGE_H,
  renderPlayScreen,
  renderAtlasScreen,
  renderStartScreen,
} from './hud.js';
import { AudioSynth } from './audio-synth.js';
import { attachInputControls } from './input-controls.js';
import { parseShotQuery, buildPresetState } from './shot-presets.js';
import { paintRoomPlate } from './scene-painter.js';

const canvas = document.getElementById('atlas-canvas');
const ctx = canvas.getContext('2d');

// Offscreen buffers for the twin 600x550 room plates (re-rendered only on room change)
function makePlateCanvas() {
  const c = document.createElement('canvas');
  c.width = PANEL_W;
  c.height = PANEL_H;
  return c;
}

const plateCanvases = {
  left: makePlateCanvas(),
  right: makePlateCanvas(),
  renderedKey: '',
};

const roomThumbs = new Map();
function ensureRoomThumbs(seed) {
  if (roomThumbs.size === ROOMS.length) return roomThumbs;
  for (const r of ROOMS) {
    const c = makePlateCanvas();
    paintRoomPlate(c.getContext('2d'), r.id, false, seed);
    roomThumbs.set(r.id, c);
  }
  return roomThumbs;
}

function ensurePlatesPainted(roomId, seed) {
  const key = `${roomId}:${seed}`;
  if (plateCanvases.renderedKey === key) return;
  paintRoomPlate(plateCanvases.left.getContext('2d'), roomId, false, seed);
  paintRoomPlate(plateCanvases.right.getContext('2d'), roomId, true, seed);
  plateCanvases.renderedKey = key;
}

const audio = new AudioSynth();
const shotInfo = parseShotQuery(window.location.search);
const isShotMode = shotInfo.shot !== null;

const state = isShotMode
  ? {
      ...buildPresetState(shotInfo.shot, shotInfo.seed),
      cursor: { visible: false, panel: 'left', x: 300, y: 275 },
      muted: false,
      toggledMagnifier: false,
    }
  : {
      screen: 'start',
      campaign: loadCampaign(window.localStorage),
      session: createRoomSession('observatory', shotInfo.seed),
      magnifier: { enabled: false, activePanel: 'left', x: 300, y: 275 },
      cursor: { visible: false, panel: 'left', x: 300, y: 275 },
      showHowTo: false,
      muted: false,
      toggledMagnifier: false,
      seed: shotInfo.seed,
    };

function launchRoom(roomId) {
  state.session = createRoomSession(roomId, state.seed);
  state.screen = 'play';
  state.magnifier.enabled = false;
  state.toggledMagnifier = false;
  state.cursor = { visible: false, panel: 'left', x: 300, y: 275 };
  ensurePlatesPainted(roomId, state.seed);
}

const controls = attachInputControls(canvas, {
  getScreen: () => state.screen,
  isPlaying: () => state.screen === 'play' && state.session.status === 'playing',
  getSessionStatus: () => state.session.status,
  isHowToOpen: () => state.showHowTo,
  hasNextRoom: () => state.session.room.index + 1 < ROOMS.length,

  startPlay: () => {
    const idx = Math.min(state.campaign.unlockedIndex, ROOMS.length - 1);
    launchRoom(ROOMS[idx].id);
  },
  openAtlas: () => {
    state.screen = 'atlas';
  },
  openStart: () => {
    state.screen = 'start';
    ensurePlatesPainted('observatory', state.seed);
  },
  toggleHowTo: (val) => {
    state.showHowTo = val;
  },
  selectRoom: (roomId, idx) => {
    if (idx <= state.campaign.unlockedIndex) {
      launchRoom(roomId);
    }
  },
  togglePause: () => {
    if (state.screen !== 'play') return;
    if (state.session.status === 'playing') state.session.status = 'paused';
    else if (state.session.status === 'paused') state.session.status = 'playing';
  },
  toggleMute: () => {
    state.muted = audio.toggleMute();
  },
  toggleMagnifier: () => {
    state.toggledMagnifier = !state.toggledMagnifier;
    state.magnifier.enabled = state.toggledMagnifier;
    if (state.magnifier.enabled) {
      state.magnifier.activePanel = state.cursor.panel;
      state.magnifier.x = state.cursor.x;
      state.magnifier.y = state.cursor.y;
    }
  },
  setHoldMagnifier: (active, panel, x, y) => {
    if (active) {
      state.magnifier.enabled = true;
      state.magnifier.activePanel = panel;
      state.magnifier.x = x;
      state.magnifier.y = y;
    } else {
      state.magnifier.enabled = state.toggledMagnifier;
    }
  },
  onPointerMovePanel: (panel, x, y) => {
    state.cursor.panel = panel;
    state.cursor.x = x;
    state.cursor.y = y;
    if (state.magnifier.enabled) {
      state.magnifier.activePanel = panel;
      state.magnifier.x = x;
      state.magnifier.y = y;
    }
  },
  switchActivePanel: () => {
    state.cursor.visible = true;
    state.cursor.panel = state.cursor.panel === 'left' ? 'right' : 'left';
    if (state.magnifier.enabled) state.magnifier.activePanel = state.cursor.panel;
  },
  moveCrosshair: (dx, dy) => {
    state.cursor.visible = true;
    state.cursor.x = Math.max(12, Math.min(PANEL_W - 12, state.cursor.x + dx));
    state.cursor.y = Math.max(12, Math.min(PANEL_H - 12, state.cursor.y + dy));
    if (state.magnifier.enabled) {
      state.magnifier.activePanel = state.cursor.panel;
      state.magnifier.x = state.cursor.x;
      state.magnifier.y = state.cursor.y;
    }
  },
  markAtCrosshair: () => {
    state.cursor.visible = true;
    handleMark(state.cursor.panel, state.cursor.x, state.cursor.y);
  },
  markPoint: (panel, x, y) => {
    state.cursor.visible = false;
    handleMark(panel, x, y);
  },
  triggerHint: () => {
    const res = useHint(state.session);
    if (res.ok) audio.playHint();
  },
  onModalAction: (action) => {
    if (action === 'resume') state.session.status = 'playing';
    else if (action === 'restart') launchRoom(state.session.roomId);
    else if (action === 'atlas') state.screen = 'atlas';
    else if (action === 'next') {
      const next = ROOMS[state.session.room.index + 1];
      if (next) launchRoom(next.id);
    }
  },
});

function handleMark(panel, x, y) {
  const res = markAt(
    state.session,
    x,
    y,
    panel,
    isShotMode ? null : state.campaign,
    isShotMode ? null : window.localStorage
  );
  if (res.outcome === 'found') audio.playFind(res.combo);
  else if (res.outcome === 'complete') audio.playComplete();
  else if (res.outcome === 'wrong' || res.outcome === 'timeout') audio.playWrong();
}

function configureCanvasDpr() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== STAGE_W * dpr || canvas.height !== STAGE_H * dpr) {
    canvas.width = STAGE_W * dpr;
    canvas.height = STAGE_H * dpr;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function renderFrame() {
  configureCanvasDpr();
  if (state.screen === 'start') {
    ensurePlatesPainted('observatory', state.seed);
    renderStartScreen(ctx, state, plateCanvases);
  } else if (state.screen === 'atlas') {
    renderAtlasScreen(ctx, state, ensureRoomThumbs(state.seed));
  } else {
    ensurePlatesPainted(state.session.roomId, state.seed);
    renderPlayScreen(ctx, state, plateCanvases);
  }
}

// Render immediately on boot (crucial for deterministic ?shot= capture!)
renderFrame();
window.__TWIN_ATLAS_READY__ = true;

let lastTs = performance.now();
function loop(ts) {
  const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
  lastTs = ts;
  if (!isShotMode) {
    controls.stepKeyboard(dt);
    if (state.screen === 'play' && state.session.status === 'playing') {
      const tick = stepSession(state.session, dt);
      if (tick.tickedLow) audio.playTick();
      if (tick.timedOut) audio.playWrong();
    }
  }
  renderFrame();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
