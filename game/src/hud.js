// HUD, Atlas Map, Start Title Screen, Overlays, and Vector UI Chrome for The Twin Atlas.
// Logical coordinate space: 1280 x 800. Zero emoji; all icons drawn with Canvas 2D vectors.

import { ROOMS, DIFF_TYPES, DIFF_TYPE_META, PANEL_W, PANEL_H } from './room-catalog.js';
import {
  drawDiffTypeIcon,
  drawHudClueSigil,
  drawCausalChainStrip,
  drawEchoWaveAndArc,
} from './echo-lens.js';
import { drawMagnifierLoupe } from './magnifier.js';

export const STAGE_W = 1280;
export const STAGE_H = 800;

export const LAYOUT = Object.freeze({
  leftPanel: Object.freeze({ x: 22, y: 108, w: 606, h: 556 }),
  rightPanel: Object.freeze({ x: 652, y: 108, w: 606, h: 556 }),
  sigilBox: Object.freeze({ x: 532, y: 12, w: 228, h: 48 }),
  sigilAnchor: Object.freeze({ x: 646, y: 60 }),
  buttons: Object.freeze({
    atlas: { x: 18, y: 14, w: 86, h: 44 },
    hint: { x: 1042, y: 14, w: 50, h: 44 },
    magnifier: { x: 1098, y: 14, w: 50, h: 44 },
    pause: { x: 1154, y: 14, w: 50, h: 44 },
    mute: { x: 1210, y: 14, w: 50, h: 44 },
  }),
  startButtons: Object.freeze({
    play: { x: 306, y: 694, w: 268, h: 58 },
    atlas: { x: 594, y: 694, w: 190, h: 58 },
    howTo: { x: 804, y: 694, w: 170, h: 58 },
  }),
});

export function formatTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function drawStarIcon(ctx, cx, cy, r, filled, stroke = '#d9a441') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.44;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = '#f0c869';
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(244, 234, 210, 0.12)';
    ctx.fill();
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
}

function drawLockIcon(ctx, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, -r * 0.25, r * 0.48, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#2b3252';
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-r * 0.72, -r * 0.2, r * 1.44, r * 1.05, 3);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f0c869';
  ctx.beginPath();
  ctx.arc(0, r * 0.28, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMagnifierIcon(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(-r * 0.22, -r * 0.22, r * 0.56, 0, Math.PI * 2);
  ctx.moveTo(r * 0.2, r * 0.2);
  ctx.lineTo(r * 0.78, r * 0.78);
  ctx.stroke();
  ctx.restore();
}

function drawCompassHintIcon(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.62);
  ctx.lineTo(r * 0.26, 0);
  ctx.lineTo(0, r * 0.62);
  ctx.lineTo(-r * 0.26, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPauseIcon(ctx, cx, cy, r, color, isPaused) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  if (isPaused) {
    ctx.beginPath();
    ctx.moveTo(-r * 0.4, -r * 0.58);
    ctx.lineTo(r * 0.62, 0);
    ctx.lineTo(-r * 0.4, r * 0.58);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillRect(-r * 0.46, -r * 0.55, r * 0.3, r * 1.1);
    ctx.fillRect(r * 0.16, -r * 0.55, r * 0.3, r * 1.1);
  }
  ctx.restore();
}

function drawSoundIcon(ctx, cx, cy, r, color, muted) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-r * 0.65, -r * 0.28);
  ctx.lineTo(-r * 0.22, -r * 0.28);
  ctx.lineTo(r * 0.2, -r * 0.65);
  ctx.lineTo(r * 0.2, r * 0.65);
  ctx.lineTo(-r * 0.22, r * 0.28);
  ctx.lineTo(-r * 0.65, r * 0.28);
  ctx.closePath();
  ctx.fill();
  if (muted) {
    ctx.strokeStyle = '#e85d4a';
    ctx.beginPath();
    ctx.moveTo(r * 0.38, -r * 0.36);
    ctx.lineTo(r * 0.85, r * 0.36);
    ctx.moveTo(r * 0.85, -r * 0.36);
    ctx.lineTo(r * 0.38, r * 0.36);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(r * 0.22, 0, r * 0.42, -0.7, 0.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(r * 0.22, 0, r * 0.68, -0.75, 0.75);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  g.addColorStop(0, '#0d1428');
  g.addColorStop(0.5, '#131d3a');
  g.addColorStop(1, '#0b1124');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  // Subtle cartographic latitude/longitude background mesh
  ctx.save();
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 64; x < STAGE_W; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, STAGE_H); ctx.stroke();
  }
  for (let y = 64; y < STAGE_H; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(STAGE_W, y); ctx.stroke();
  }
  ctx.restore();
}

function drawButton(ctx, rect, label, opts = {}) {
  ctx.save();
  const fill = opts.active ? '#204556' : opts.primary ? '#d9a441' : '#182447';
  const stroke = opts.active ? '#5ce1d2' : opts.primary ? '#faf3e0' : '#d9a441';
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = opts.primary ? 2.2 : 1.5;
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, opts.radius ?? 8);
  ctx.fill();
  ctx.stroke();
  if (label) {
    ctx.fillStyle = opts.primary ? '#12182e' : '#faf3e0';
    ctx.font = opts.font ?? 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  }
  ctx.restore();
}

// ============================================================================
// PLAY SCREEN RENDERER
// ============================================================================
export function renderPlayScreen(ctx, state, plateCanvases) {
  const { session, magnifier, cursor, muted } = state;
  const room = session.room;
  const foundCount = session.foundIds.length;
  const totalCount = room.differences.length;
  const remainCount = totalCount - foundCount;

  drawBackdrop(ctx);

  // ---- TOP HUD BAR (y = 0..72) ----
  ctx.fillStyle = 'rgba(12, 18, 38, 0.94)';
  ctx.fillRect(0, 0, STAGE_W, 72);
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 72); ctx.lineTo(STAGE_W, 72);
  ctx.stroke();

  // Atlas Back button
  drawButton(ctx, LAYOUT.buttons.atlas, 'ATLAS', { font: 'bold 13px Georgia, serif' });

  // Room Title & 7 progress dots
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f0c869';
  ctx.font = 'bold 11px "Courier New", monospace';
  ctx.fillText(`PLATE ${room.numeral} OF VIII`, 116, 23);
  ctx.fillStyle = '#faf3e0';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(room.name.toUpperCase(), 116, 44);
  for (let i = 0; i < totalCount; i++) {
    const dx = 122 + i * 18;
    const isFound = i < foundCount;
    ctx.fillStyle = isFound ? '#e85d4a' : 'rgba(244, 234, 210, 0.18)';
    ctx.strokeStyle = isFound ? '#faf3e0' : '#d9a441';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(dx, 58, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // BIG READABLE COUNTER: "4 REMAIN"
  ctx.save();
  const cBox = { x: 356, y: 12, w: 164, h: 48 };
  ctx.fillStyle = '#221b38';
  ctx.strokeStyle = '#e85d4a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(cBox.x, cBox.y, cBox.w, cBox.h, 9);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ff8b78';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(String(remainCount), cBox.x + 30, cBox.y + 25);
  ctx.fillStyle = '#faf3e0';
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('REMAIN', cBox.x + 50, cBox.y + 25);
  ctx.restore();

  // ECHO CLUE SIGIL widget
  drawHudClueSigil(
    ctx,
    LAYOUT.sigilBox.x,
    LAYOUT.sigilBox.y,
    LAYOUT.sigilBox.w,
    LAYOUT.sigilBox.h,
    session.echo
  );

  // TIMER / SCORE / COMBO block
  ctx.save();
  const tBox = { x: 772, y: 12, w: 258, h: 48 };
  ctx.fillStyle = '#141e3c';
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(tBox.x, tBox.y, tBox.w, tBox.h, 9);
  ctx.fill();
  ctx.stroke();

  const lowTime = session.timeLeft <= 15;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#b9c6df';
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.fillText('CLOCK', tBox.x + 12, tBox.y + 15);
  ctx.fillStyle = lowTime ? '#ff6b5a' : '#faf3e0';
  ctx.font = 'bold 20px "Courier New", monospace';
  ctx.fillText(formatTime(session.timeLeft), tBox.x + 12, tBox.y + 38);

  ctx.fillStyle = '#b9c6df';
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.fillText('SCORE', tBox.x + 92, tBox.y + 15);
  ctx.fillStyle = '#f0c869';
  ctx.font = 'bold 20px "Courier New", monospace';
  ctx.fillText(session.score.toLocaleString('en-US'), tBox.x + 92, tBox.y + 38);

  // Combo Pill
  const comboCol = session.combo >= 3 ? '#5ce1d2' : session.combo > 0 ? '#f0c869' : '#6e7c9e';
  ctx.fillStyle = session.combo >= 3 ? 'rgba(46, 196, 182, 0.22)' : 'rgba(255,255,255,0.06)';
  ctx.strokeStyle = comboCol;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(tBox.x + 176, tBox.y + 9, 72, 30, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = comboCol;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`x${session.combo} ECHO`, tBox.x + 212, tBox.y + 25);
  ctx.restore();

  // Top-right Utility Icon Buttons (Hint, Magnifier, Pause, Mute)
  // Hint
  drawButton(ctx, LAYOUT.buttons.hint, '', { active: session.hintPulse.active });
  drawCompassHintIcon(ctx, LAYOUT.buttons.hint.x + 18, LAYOUT.buttons.hint.y + 22, 11, session.hintsLeft > 0 ? '#5ce1d2' : '#5e6b85');
  ctx.fillStyle = '#faf3e0';
  ctx.font = 'bold 13px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(session.hintsLeft), LAYOUT.buttons.hint.x + 37, LAYOUT.buttons.hint.y + 23);

  // Magnifier
  drawButton(ctx, LAYOUT.buttons.magnifier, '', { active: magnifier.enabled });
  drawMagnifierIcon(ctx, LAYOUT.buttons.magnifier.x + 25, LAYOUT.buttons.magnifier.y + 21, 11, magnifier.enabled ? '#5ce1d2' : '#f0c869');

  // Pause
  drawButton(ctx, LAYOUT.buttons.pause, '', { active: session.status === 'paused' });
  drawPauseIcon(ctx, LAYOUT.buttons.pause.x + 25, LAYOUT.buttons.pause.y + 22, 11, '#faf3e0', session.status === 'paused');

  // Mute
  drawButton(ctx, LAYOUT.buttons.mute, '', { active: muted });
  drawSoundIcon(ctx, LAYOUT.buttons.mute.x + 25, LAYOUT.buttons.mute.y + 22, 11, '#faf3e0', muted);

  // ---- TWIN SURVEY PLATES (y = 78..668) ----
  const panels = [
    { key: 'left', rect: LAYOUT.leftPanel, canvas: plateCanvases.left, title: 'ORIGINAL', sub: 'PLATE A · TRUE SURVEY' },
    { key: 'right', rect: LAYOUT.rightPanel, canvas: plateCanvases.right, title: 'SHIFTED COPY', sub: 'PLATE B · ANOMALY DRAFT' },
  ];

  for (const p of panels) {
    const r = p.rect;
    // Parchment header strip above each plate
    ctx.save();
    ctx.fillStyle = '#f4ead2';
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y - 28, r.w, 28, [8, 8, 0, 0]);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1b1830';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.title, r.x + 14, r.y - 13);

    ctx.fillStyle = '#5c4e38';
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(p.sub, r.x + r.w - 14, r.y - 13);

    // Draw rendered plate canvas
    ctx.drawImage(p.canvas, r.x, r.y, r.w, r.h);

    // Hint Quadrant Pulse Overlay (pulses quadrant only, never exact spot)
    if (session.hintPulse.active && session.hintPulse.quadrant) {
      const q = session.hintPulse.quadrant;
      const qx = q.includes('E') ? r.x + r.w / 2 : r.x;
      const qy = q.includes('S') ? r.y + r.h / 2 : r.y;
      const pulse = 0.2 + 0.14 * Math.sin(session.hintPulse.timer * 7);
      ctx.fillStyle = `rgba(46, 196, 182, ${pulse.toFixed(3)})`;
      ctx.fillRect(qx, qy, r.w / 2, r.h / 2);
      ctx.strokeStyle = '#5ce1d2';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(qx + 3, qy + 3, r.w / 2 - 6, r.h / 2 - 6);
      ctx.setLineDash([]);
    }

    // Found difference coral double-ring markers on BOTH panels
    for (const entry of session.foundOrder) {
      const diff = room.differences.find((d) => d.id === entry.id);
      if (!diff) continue;
      const points =
        diff.type === 'moved' && p.key === 'right' && typeof diff.x2 === 'number'
          ? [{ x: diff.x2, y: diff.y2 }]
          : [{ x: diff.x, y: diff.y }];
      for (const pt of points) {
        const mx = r.x + (pt.x / PANEL_W) * r.w;
        const my = r.y + (pt.y / PANEL_H) * r.h;
        const mr = (diff.radius / PANEL_W) * r.w;

        // Soft outer glow
        ctx.strokeStyle = 'rgba(232, 93, 74, 0.35)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(mx, my, mr + 2, 0, Math.PI * 2);
        ctx.stroke();

        // Crisp coral marker ring + inner gold accent
        ctx.strokeStyle = '#e85d4a';
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#faf3e0';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(mx, my, mr - 4, 0, Math.PI * 2);
        ctx.stroke();

        // Small numbered coral badge on rim
        ctx.fillStyle = '#e85d4a';
        ctx.beginPath();
        ctx.arc(mx + mr * 0.72, my - mr * 0.72, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#faf3e0';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = '#faf3e0';
        ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(entry.index), mx + mr * 0.72, my - mr * 0.72 + 0.5);
      }
    }

    // Active keyboard crosshair if using keyboard navigation
    if (cursor && cursor.visible && cursor.panel === p.key && !magnifier.enabled) {
      const cx = r.x + (cursor.x / PANEL_W) * r.w;
      const cy = r.y + (cursor.y / PANEL_H) * r.h;
      ctx.strokeStyle = '#5ce1d2';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.moveTo(cx - 22, cy); ctx.lineTo(cx - 8, cy);
      ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + 22, cy);
      ctx.moveTo(cx, cy - 22); ctx.lineTo(cx, cy - 8);
      ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy + 22);
      ctx.stroke();
    }

    // Brass plate outer frame
    ctx.strokeStyle = cursor?.panel === p.key ? '#f0c869' : '#b88a36';
    ctx.lineWidth = 2.6;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    ctx.restore();
  }

  // Center atlas spine ornament
  ctx.save();
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(640, 86); ctx.lineTo(640, 662);
  ctx.stroke();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(640, 366); ctx.lineTo(648, 380); ctx.lineTo(640, 394); ctx.lineTo(632, 380);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Echo Lens expanding ring + dotted telemetry arc to top Clue Sigil
  drawEchoWaveAndArc(
    ctx,
    session,
    { left: LAYOUT.leftPanel, right: LAYOUT.rightPanel },
    LAYOUT.sigilAnchor
  );

  // Floating feedback messages (wrong clicks & score/time popups)
  for (const fb of session.feedbacks) {
    const r = fb.panel === 'right' ? LAYOUT.rightPanel : LAYOUT.leftPanel;
    const fx = r.x + (fb.x / PANEL_W) * r.w;
    const fy = r.y + (fb.y / PANEL_H) * r.h;
    const alpha = Math.max(0, Math.min(1, fb.timer / fb.maxTimer));
    const lift = (1 - alpha) * 24;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (fb.kind === 'wrong') {
      ctx.strokeStyle = '#ff5a4f';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(fx - 10, fy - 10); ctx.lineTo(fx + 10, fy + 10);
      ctx.moveTo(fx + 10, fy - 10); ctx.lineTo(fx - 10, fy + 10);
      ctx.stroke();
    }
    ctx.fillStyle = fb.kind === 'wrong' ? '#ff7a6e' : '#5ce1d2';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(fb.text, fx, fy - 18 - lift);
    ctx.restore();
  }

  // 2x Optical Magnifier Loupe over active plate
  if (magnifier.enabled) {
    const isRight = magnifier.activePanel === 'right';
    drawMagnifierLoupe(
      ctx,
      isRight ? plateCanvases.right : plateCanvases.left,
      isRight ? LAYOUT.rightPanel : LAYOUT.leftPanel,
      magnifier.x,
      magnifier.y
    );
  }

  // ---- BOTTOM STRIP (y = 674..790): CAUSAL CHAIN + DIFFERENCE LEGEND + CONTROLS ----
  drawCausalChainStrip(ctx, 22, 676, 816, 52, session.echo.charge, true);

  // Difference-Type Legend Bar (y = 734..786)
  ctx.save();
  ctx.fillStyle = 'rgba(17, 25, 49, 0.94)';
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(22, 734, 816, 52, 9);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#d9a441';
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SHIFT TYPES:', 34, 764);

  const chipW = 136;
  DIFF_TYPES.forEach((type, idx) => {
    const meta = DIFF_TYPE_META[type];
    const isTarget = session.echo.active && session.echo.targetType === type;
    const cx = 114 + idx * (chipW + 6);
    ctx.fillStyle = isTarget ? 'rgba(46, 196, 182, 0.22)' : 'rgba(255, 255, 255, 0.04)';
    ctx.strokeStyle = isTarget ? '#5ce1d2' : 'rgba(244, 234, 210, 0.22)';
    ctx.lineWidth = isTarget ? 2 : 1;
    ctx.beginPath();
    ctx.roundRect(cx, 743, chipW, 34, 7);
    ctx.fill();
    ctx.stroke();

    drawDiffTypeIcon(ctx, type, cx + 18, 760, 9.5, meta.color);
    ctx.fillStyle = isTarget ? '#ffffff' : '#dfd5bf';
    ctx.font = isTarget ? 'bold 11px "Trebuchet MS", sans-serif' : '11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(meta.short, cx + 34, 761);
  });
  ctx.restore();

  // Controls Legend Box (right bottom: x = 852..1258, y = 676..786)
  ctx.save();
  ctx.fillStyle = 'rgba(17, 25, 49, 0.94)';
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(852, 676, 406, 110, 9);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f0c869';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('FIELD INSTRUMENTS & CONTROLS', 868, 696);

  const rows = [
    ['Click / Enter', 'Mark Shift', 'Arrows / WASD', 'Aim Crosshair'],
    ['Hold / G', '2x Optical Lens', 'Tab', 'Switch Plate'],
    ['H', 'Quadrant Hint', 'P / R / M', 'Pause · Retry · Mute'],
  ];
  rows.forEach((row, ri) => {
    const ry = 720 + ri * 24;
    ctx.fillStyle = '#5ce1d2';
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.fillText(row[0], 868, ry);
    ctx.fillStyle = '#dfd5bf';
    ctx.font = '11px "Trebuchet MS", sans-serif';
    ctx.fillText(row[1], 962, ry);

    ctx.fillStyle = '#5ce1d2';
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.fillText(row[2], 1062, ry);
    ctx.fillStyle = '#dfd5bf';
    ctx.font = '11px "Trebuchet MS", sans-serif';
    ctx.fillText(row[3], 1152, ry);
  });
  ctx.restore();

  // Overlays for Pause, Room Complete, Time Up
  if (session.status === 'paused') {
    drawModalOverlay(ctx, 'EXPEDITION PAUSED', [
      'Take a breath — the atlas clock is frozen.',
      `Found ${foundCount} of ${totalCount} shifts · Score ${session.score.toLocaleString('en-US')}`,
    ], [
      { id: 'resume', label: 'RESUME [P]', primary: true },
      { id: 'restart', label: 'RESTART [R]' },
      { id: 'atlas', label: 'ATLAS MAP' },
    ]);
  } else if (session.status === 'complete') {
    const nextExists = room.index + 1 < ROOMS.length;
    drawModalOverlay(ctx, `${room.name.toUpperCase()} SURVEYED`, [
      `All ${totalCount} anomalies catalogued! Time left: ${formatTime(session.timeLeft)}`,
      `Score: ${session.score.toLocaleString('en-US')} · Max Combo: x${session.maxCombo} · Mistakes: ${session.mistakes}`,
    ], [
      ...(nextExists ? [{ id: 'next', label: 'NEXT PLATE', primary: true }] : []),
      { id: 'restart', label: 'REPLAY PLATE', primary: !nextExists },
      { id: 'atlas', label: 'ATLAS MAP' },
    ], session.starsEarned);
  } else if (session.status === 'timeout') {
    drawModalOverlay(ctx, 'EXPEDITION CLOCK EXPIRED', [
      `You catalogued ${foundCount} of ${totalCount} anomalies in ${room.name}.`,
      `Score: ${session.score.toLocaleString('en-US')} · Try using Echo Clues (+5s) and Quadrant Hints.`,
    ], [
      { id: 'restart', label: 'TRY AGAIN [R]', primary: true },
      { id: 'atlas', label: 'ATLAS MAP' },
    ]);
  }
}

export function getModalButtonRects(count) {
  const w = 176;
  const h = 44;
  const gap = 16;
  const totalW = count * w + (count - 1) * gap;
  const startX = (STAGE_W - totalW) / 2;
  const y = 444;
  return Array.from({ length: count }, (_, i) => ({
    x: startX + i * (w + gap),
    y,
    w,
    h,
  }));
}

function drawModalOverlay(ctx, title, lines, buttons, stars = null) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 12, 26, 0.78)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  const mw = 640;
  const mh = 290;
  const mx = (STAGE_W - mw) / 2;
  const my = (STAGE_H - mh) / 2 - 14;

  ctx.fillStyle = '#15203d';
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(mx, my, mw, mh, 14);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f0c869';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(title, STAGE_W / 2, my + 56);

  if (stars !== null) {
    for (let i = 0; i < 3; i++) {
      drawStarIcon(ctx, STAGE_W / 2 - 44 + i * 44, my + 102, 17, i < stars);
    }
  }

  ctx.fillStyle = '#f4ead2';
  ctx.font = '15px "Trebuchet MS", sans-serif';
  const baseLineY = stars !== null ? my + 148 : my + 114;
  lines.forEach((line, idx) => {
    ctx.fillText(line, STAGE_W / 2, baseLineY + idx * 28);
  });

  const rects = getModalButtonRects(buttons.length);
  buttons.forEach((b, idx) => {
    drawButton(ctx, rects[idx], b.label, { primary: b.primary, font: 'bold 13px Georgia, serif' });
  });
  ctx.restore();
}

// ============================================================================
// ATLAS MAP SCREEN (8 ROOMS SELECTOR)
// ============================================================================
export function getAtlasCardRects() {
  const rects = [];
  const cardW = 286;
  const cardH = 296;
  const gapX = 20;
  const gapY = 22;
  const startX = (STAGE_W - (cardW * 4 + gapX * 3)) / 2;
  const startY = 128;
  for (let i = 0; i < ROOMS.length; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    rects.push({
      room: ROOMS[i],
      x: startX + col * (cardW + gapX),
      y: startY + row * (cardH + gapY),
      w: cardW,
      h: cardH,
    });
  }
  return rects;
}

export function renderAtlasScreen(ctx, state, roomThumbs = null) {
  const { campaign } = state;
  drawBackdrop(ctx);

  // Header
  ctx.save();
  ctx.fillStyle = 'rgba(13, 20, 42, 0.94)';
  ctx.fillRect(0, 0, STAGE_W, 104);
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, 104); ctx.lineTo(STAGE_W, 104);
  ctx.stroke();

  drawButton(ctx, { x: 26, y: 28, w: 112, h: 46 }, 'TITLE', { font: 'bold 14px Georgia, serif' });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#f0c869';
  ctx.font = 'bold 33px Georgia, serif';
  ctx.fillText('THE TWIN ATLAS — SURVEY FOLIO', STAGE_W / 2, 46);
  ctx.fillStyle = '#b9c6df';
  ctx.font = '14px "Trebuchet MS", sans-serif';
  ctx.fillText('8 Illustrated Rooms · 56 Authored Differences · Complete a Plate to Unlock the Next', STAGE_W / 2, 76);

  // Campaign totals pill top-right
  let totalStars = 0;
  let totalFound = 0;
  for (const r of ROOMS) {
    const rec = campaign.rooms[r.id];
    if (rec) {
      totalStars += rec.stars;
      totalFound += rec.bestFound;
    }
  }
  ctx.fillStyle = '#182447';
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(STAGE_W - 244, 20, 218, 64, 10);
  ctx.fill();
  ctx.stroke();
  drawStarIcon(ctx, STAGE_W - 216, 42, 10, true);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#faf3e0';
  ctx.font = 'bold 15px "Courier New", monospace';
  ctx.fillText(`${totalStars} / 24 STARS`, STAGE_W - 196, 47);
  ctx.fillStyle = '#5ce1d2';
  ctx.font = 'bold 13px "Courier New", monospace';
  ctx.fillText(`${totalFound} / 56 SHIFTS LOGGED`, STAGE_W - 224, 71);
  ctx.restore();

  // Dotted cartographer expedition trail connecting the 8 room cards
  const cards = getAtlasCardRects();
  ctx.save();
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.45)';
  ctx.lineWidth = 2.6;
  ctx.setLineDash([8, 7]);
  ctx.beginPath();
  cards.forEach((c, idx) => {
    const cx = c.x + c.w / 2;
    const cy = c.y + c.h / 2;
    if (idx === 0) ctx.moveTo(cx, cy);
    else ctx.lineTo(cx, cy);
  });
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Render each of the 8 Room Folio Cards
  cards.forEach((card, idx) => {
    const r = card.room;
    const rec = campaign.rooms[r.id] ?? { stars: 0, bestScore: 0, bestFound: 0, completed: false };
    const unlocked = idx <= campaign.unlockedIndex;
    const isNext = idx === campaign.unlockedIndex && !rec.completed;

    ctx.save();
    // Card parchment/indigo surface
    ctx.fillStyle = unlocked ? '#192548' : '#111830';
    ctx.strokeStyle = isNext ? '#5ce1d2' : unlocked ? '#d9a441' : 'rgba(217,164,65,0.28)';
    ctx.lineWidth = isNext ? 3 : 1.8;
    ctx.beginPath();
    ctx.roundRect(card.x, card.y, card.w, card.h, 12);
    ctx.fill();
    ctx.stroke();

    // Full-scene aspect-fit miniature room thumbnail (entire 600x550 plate, letterboxed, zero crop)
    const thumbX = card.x + 10;
    const thumbY = card.y + 10;
    const thumbW = card.w - 20;
    const thumbH = 178;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(thumbX, thumbY, thumbW, thumbH, 8);
    ctx.clip();
    // Dark indigo letterbox matte behind full miniature survey plate
    ctx.fillStyle = '#0c1328';
    ctx.fillRect(thumbX, thumbY, thumbW, thumbH);
    const thumb = roomThumbs ? roomThumbs.get(r.id) : null;
    if (thumb) {
      const scale = Math.min((thumbW - 8) / PANEL_W, (thumbH - 6) / PANEL_H);
      const drawW = PANEL_W * scale;
      const drawH = PANEL_H * scale;
      const dx = thumbX + (thumbW - drawW) / 2;
      const dy = thumbY + (thumbH - drawH) / 2;
      ctx.drawImage(thumb, 0, 0, PANEL_W, PANEL_H, dx, dy, drawW, drawH);
      ctx.strokeStyle = 'rgba(217, 164, 65, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(dx, dy, drawW, drawH);
      if (!unlocked) {
        ctx.fillStyle = 'rgba(11, 16, 34, 0.44)';
        ctx.fillRect(thumbX, thumbY, thumbW, thumbH);
      }
    } else {
      ctx.fillStyle = unlocked ? r.wallTone : '#161c33';
      ctx.fillRect(thumbX, thumbY, thumbW, thumbH);
    }
    ctx.restore();
    ctx.strokeStyle = unlocked ? r.accent : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(thumbX, thumbY, thumbW, thumbH, 8);
    ctx.stroke();

    // Roman numeral brass medallion top-left inside letterbox margin
    ctx.save();
    ctx.fillStyle = 'rgba(14, 21, 44, 0.92)';
    ctx.strokeStyle = unlocked ? '#f0c869' : '#7b859e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(thumbX + 19, thumbY + 20, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = unlocked ? '#faf3e0' : '#a5b0c8';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.numeral, thumbX + 19, thumbY + 21);
    ctx.restore();

    // Status pill top-right of thumbnail
    const statusText = rec.completed ? 'SURVEYED' : isNext ? 'NEXT EXPEDITION' : unlocked ? 'OPEN' : 'LOCKED';
    const statusCol = rec.completed ? '#2ec4b6' : isNext ? '#f0c869' : unlocked ? '#9bb0d4' : '#96a0b8';
    ctx.fillStyle = 'rgba(11, 17, 36, 0.92)';
    ctx.strokeStyle = statusCol;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(thumbX + thumbW - 98, thumbY + 8, 92, 20, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = statusCol;
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(statusText, thumbX + thumbW - 52, thumbY + 18);

    if (!unlocked) {
      // Compact brass lock badge centered in thumbnail
      ctx.save();
      ctx.fillStyle = 'rgba(11, 17, 36, 0.78)';
      ctx.beginPath();
      ctx.arc(thumbX + thumbW / 2, thumbY + thumbH / 2, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawLockIcon(ctx, thumbX + thumbW / 2, thumbY + thumbH / 2, 14);
    }

    // Room name & subtitle (cleanly below thumbnail, zero overlap)
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = unlocked ? '#faf3e0' : '#94a0bc';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(r.name, card.x + 14, card.y + 212);

    ctx.fillStyle = '#a5b3cf';
    ctx.font = '12px "Trebuchet MS", sans-serif';
    ctx.fillText(r.subtitle, card.x + 14, card.y + 230);

    // Difference count & best score row
    ctx.fillStyle = unlocked ? '#f4ead2' : '#7f8aa6';
    ctx.font = 'bold 12.5px "Courier New", monospace';
    ctx.fillText(`SHIFTS: ${rec.bestFound}/${r.differences.length}`, card.x + 14, card.y + 253);
    if (rec.bestScore > 0) {
      ctx.fillStyle = '#f0c869';
      ctx.textAlign = 'right';
      ctx.fillText(`BEST ${rec.bestScore.toLocaleString('en-US')}`, card.x + card.w - 14, card.y + 253);
    }

    // Stars row & action bar
    for (let s = 0; s < 3; s++) {
      drawStarIcon(ctx, card.x + 25 + s * 26, card.y + 276, 10, s < rec.stars);
    }
    ctx.textAlign = 'right';
    ctx.fillStyle = unlocked ? (isNext ? '#5ce1d2' : '#f0c869') : '#6e7a96';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(unlocked ? (rec.completed ? 'REPLAY PLATE ->' : 'ENTER ROOM ->') : 'COMPLETE PRIOR', card.x + card.w - 14, card.y + 280);
    ctx.restore();
  });

  // Footer tip
  ctx.fillStyle = '#9fb0cf';
  ctx.font = '13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click any unlocked survey room to launch its twin-plate inspection. Progress & stars save automatically.', STAGE_W / 2, 774);
}

// ============================================================================
// START / TITLE SCREEN
// ============================================================================
export function renderStartScreen(ctx, state, plateCanvases) {
  drawBackdrop(ctx);

  // Ornamental gold cartography outer border
  ctx.save();
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, STAGE_W - 40, STAGE_H - 40);
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(28, 28, STAGE_W - 56, STAGE_H - 56);

  // Title header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5ce1d2';
  ctx.font = 'bold 13px "Courier New", monospace';
  ctx.fillText('AN ILLUSTRATED CARTOGRAPHIC SPOT-THE-DIFFERENCE EXPEDITION', STAGE_W / 2, 66);

  ctx.fillStyle = '#f4ead2';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('THE TWIN ATLAS', STAGE_W / 2, 122);

  ctx.fillStyle = '#f0c869';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('Mark a Shift, Wake the Echo, Read the Next Clue  ·  8 Rooms · 56 Differences', STAGE_W / 2, 154);

  // Twin-panel showcase art in center (y = 180..542)
  const previewW = 414;
  const previewH = 352;
  const leftX = STAGE_W / 2 - previewW - 22;
  const rightX = STAGE_W / 2 + 22;
  const topY = 198;

  const previews = [
    { x: leftX, label: 'ORIGINAL PLATE', canvas: plateCanvases.left },
    { x: rightX, label: 'SHIFTED COPY', canvas: plateCanvases.right },
  ];
  for (const pv of previews) {
    ctx.fillStyle = '#f4ead2';
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pv.x, topY - 24, previewW, 24, [7, 7, 0, 0]);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1d1832';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(pv.label, pv.x + previewW / 2, topY - 8);

    ctx.drawImage(pv.canvas, pv.x, topY, previewW, previewH);
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2.6;
    ctx.strokeRect(pv.x, topY, previewW, previewH);

    // Sample highlight rings demonstrating twin-plate lock
    const sample = [
      { x: 112, y: 206, col: '#e85d4a' },
      { x: 492, y: 220, col: '#5ce1d2' },
    ];
    for (const s of sample) {
      const sx = pv.x + (s.x / PANEL_W) * previewW;
      const sy = topY + (s.y / PANEL_H) * previewH;
      ctx.strokeStyle = s.col;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sx, sy, 22, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Center VS brass medallion between twin preview plates
  ctx.fillStyle = '#15203d';
  ctx.strokeStyle = '#f0c869';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(STAGE_W / 2, topY + previewH / 2, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f0c869';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VS', STAGE_W / 2, topY + previewH / 2 + 1);
  ctx.textBaseline = 'alphabetic';

  // Echo Lens 1 -> 2 -> 3 Causal Chain Diagram
  drawCausalChainStrip(ctx, 180, 578, 920, 86, 3, false);

  // Action Buttons: START EXPEDITION / ATLAS MAP / HOW TO PLAY
  drawButton(ctx, LAYOUT.startButtons.play, 'START EXPEDITION', { primary: true, font: 'bold 18px Georgia, serif', radius: 10 });
  drawButton(ctx, LAYOUT.startButtons.atlas, 'ATLAS MAP (8)', { font: 'bold 15px Georgia, serif', radius: 10 });
  drawButton(ctx, LAYOUT.startButtons.howTo, 'HOW TO PLAY', { font: 'bold 15px Georgia, serif', radius: 10 });

  // Optional How To Play modal
  if (state.showHowTo) {
    drawModalOverlay(ctx, 'HOW TO SURVEY THE TWIN ATLAS', [
      '1. Compare ORIGINAL and SHIFTED COPY plates — click any shift on either plate.',
      '2. Every find triggers the Echo Lens: +5s time, combo score, and lights the next Clue Type.',
      '3. Reach Combo x3 to unlock the Quadrant Arc (NW/NE/SW/SE). Wrong clicks cost -3s.',
      '4. Hold mouse or press G for 2x Lens · Press H for a Quadrant Hint (3 per room).',
    ], [{ id: 'closeHowTo', label: 'GOT IT', primary: true }]);
  }
  ctx.restore();
}
