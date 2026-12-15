// Unified Mouse, Pointer Hold-to-Magnify, and Keyboard Controls for The Twin Atlas.

import { PANEL_W, PANEL_H } from './room-catalog.js';
import { STAGE_W, STAGE_H, LAYOUT, getAtlasCardRects, getModalButtonRects } from './hud.js';

function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function canvasToStage(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * STAGE_W,
    y: ((clientY - rect.top) / rect.height) * STAGE_H,
  };
}

export function stageToPanel(sx, sy) {
  for (const [panel, rect] of [
    ['left', LAYOUT.leftPanel],
    ['right', LAYOUT.rightPanel],
  ]) {
    if (pointInRect(sx, sy, rect)) {
      return {
        panel,
        x: ((sx - rect.x) / rect.w) * PANEL_W,
        y: ((sy - rect.y) / rect.h) * PANEL_H,
      };
    }
  }
  return null;
}

export function attachInputControls(canvas, handlers) {
  let holdTimer = null;
  let holdMagnifying = false;
  let downPos = null;
  const heldKeys = new Set();

  const clearHold = () => {
    if (holdTimer !== null) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
    if (holdMagnifying) {
      holdMagnifying = false;
      handlers.setHoldMagnifier(false);
    }
  };

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  canvas.addEventListener('pointerdown', (e) => {
    const pt = canvasToStage(canvas, e.clientX, e.clientY);
    downPos = pt;
    const hitPanel = stageToPanel(pt.x, pt.y);

    // Right click or holding primary mouse button activates 2x magnifier
    if (hitPanel && handlers.isPlaying()) {
      if (e.button === 2) {
        holdMagnifying = true;
        handlers.setHoldMagnifier(true, hitPanel.panel, hitPanel.x, hitPanel.y);
        return;
      }
      holdTimer = setTimeout(() => {
        holdMagnifying = true;
        handlers.setHoldMagnifier(true, hitPanel.panel, hitPanel.x, hitPanel.y);
      }, 220);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    const pt = canvasToStage(canvas, e.clientX, e.clientY);
    const hitPanel = stageToPanel(pt.x, pt.y);
    if (hitPanel) {
      handlers.onPointerMovePanel(hitPanel.panel, hitPanel.x, hitPanel.y);
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    const wasHolding = holdMagnifying;
    clearHold();
    if (wasHolding || e.button === 2) return;

    const pt = canvasToStage(canvas, e.clientX, e.clientY);
    if (downPos) {
      const moved = Math.hypot(pt.x - downPos.x, pt.y - downPos.y);
      downPos = null;
      if (moved > 26) return;
    }

    const screen = handlers.getScreen();
    if (screen === 'start') {
      if (handlers.isHowToOpen()) {
        const rects = getModalButtonRects(1);
        if (pointInRect(pt.x, pt.y, rects[0])) handlers.toggleHowTo(false);
        return;
      }
      if (pointInRect(pt.x, pt.y, LAYOUT.startButtons.play)) handlers.startPlay();
      else if (pointInRect(pt.x, pt.y, LAYOUT.startButtons.atlas)) handlers.openAtlas();
      else if (pointInRect(pt.x, pt.y, LAYOUT.startButtons.howTo)) handlers.toggleHowTo(true);
      return;
    }

    if (screen === 'atlas') {
      if (pointInRect(pt.x, pt.y, { x: 26, y: 28, w: 112, h: 46 })) {
        handlers.openStart();
        return;
      }
      for (const card of getAtlasCardRects()) {
        if (pointInRect(pt.x, pt.y, card)) {
          handlers.selectRoom(card.room.id, card.room.index);
          return;
        }
      }
      return;
    }

    // Play screen
    const status = handlers.getSessionStatus();
    if (status !== 'playing') {
      const btnIds =
        status === 'paused'
          ? ['resume', 'restart', 'atlas']
          : status === 'complete'
          ? handlers.hasNextRoom()
            ? ['next', 'restart', 'atlas']
            : ['restart', 'atlas']
          : ['restart', 'atlas'];
      const rects = getModalButtonRects(btnIds.length);
      rects.forEach((r, idx) => {
        if (pointInRect(pt.x, pt.y, r)) handlers.onModalAction(btnIds[idx]);
      });
      return;
    }

    // Top HUD buttons
    if (pointInRect(pt.x, pt.y, LAYOUT.buttons.atlas)) return handlers.openAtlas();
    if (pointInRect(pt.x, pt.y, LAYOUT.buttons.hint)) return handlers.triggerHint();
    if (pointInRect(pt.x, pt.y, LAYOUT.buttons.magnifier)) return handlers.toggleMagnifier();
    if (pointInRect(pt.x, pt.y, LAYOUT.buttons.pause)) return handlers.togglePause();
    if (pointInRect(pt.x, pt.y, LAYOUT.buttons.mute)) return handlers.toggleMute();

    // Panel mark click
    const hitPanel = stageToPanel(pt.x, pt.y);
    if (hitPanel) {
      handlers.markPoint(hitPanel.panel, hitPanel.x, hitPanel.y);
    }
  });

  canvas.addEventListener('pointerleave', clearHold);

  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(key)) {
      e.preventDefault();
    }
    heldKeys.add(key);

    if (key === 'm') {
      handlers.toggleMute();
      return;
    }

    const screen = handlers.getScreen();
    if (screen === 'start') {
      if (key === 'enter' || key === ' ') {
        if (handlers.isHowToOpen()) handlers.toggleHowTo(false);
        else handlers.startPlay();
      } else if (key === 'escape' && handlers.isHowToOpen()) {
        handlers.toggleHowTo(false);
      }
      return;
    }

    if (screen === 'atlas') {
      if (key === 'escape') handlers.openStart();
      return;
    }

    // Play screen keyboard controls
    if (key === 'p' || key === 'escape') {
      handlers.togglePause();
    } else if (key === 'r') {
      handlers.onModalAction('restart');
    } else if (key === 'h') {
      handlers.triggerHint();
    } else if (key === 'g') {
      handlers.toggleMagnifier();
    } else if (key === 'tab') {
      handlers.switchActivePanel();
    } else if (key === 'enter' || key === ' ') {
      if (handlers.isPlaying()) handlers.markAtCrosshair();
    }
  });

  window.addEventListener('keyup', (e) => {
    heldKeys.delete(e.key.toLowerCase());
  });

  return {
    stepKeyboard(dt) {
      if (!handlers.isPlaying()) return;
      let dx = 0;
      let dy = 0;
      if (heldKeys.has('arrowleft') || heldKeys.has('a')) dx -= 1;
      if (heldKeys.has('arrowright') || heldKeys.has('d')) dx += 1;
      if (heldKeys.has('arrowup') || heldKeys.has('w')) dy -= 1;
      if (heldKeys.has('arrowdown') || heldKeys.has('s')) dy += 1;
      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy);
        handlers.moveCrosshair((dx / len) * 290 * dt, (dy / len) * 290 * dt);
      }
    },
  };
}
