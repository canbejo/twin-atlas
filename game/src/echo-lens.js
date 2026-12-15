// Echo Lens visual & vector-icon module:
// - Draws all 5 difference-type vector icons (zero emoji)
// - Renders expanding teal Echo Rings on the most recently found marker
// - Draws the dotted Echo Arc linking the found marker to the HUD Clue Sigil
// - Renders the HUD Clue Sigil (type icon + quadrant compass arc at combo x3)
// - Renders the 1 -> 2 -> 3 causal chain banner

import { DIFF_TYPE_META } from './room-catalog.js';
import { QUADRANT_COMBO_THRESHOLD } from './difference-engine.js';

export function drawDiffTypeIcon(ctx, type, cx, cy, r, color = '#faf3e0') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1.5, r * 0.16);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (type === 'vanished') {
    // Dashed ghost circle with diagonal slash
    ctx.setLineDash([r * 0.35, r * 0.25]);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, -r * 0.55);
    ctx.lineTo(r * 0.55, r * 0.55);
    ctx.stroke();
  } else if (type === 'recolored') {
    // Split duotone droplet / swatch circle
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, -Math.PI / 2, Math.PI / 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
    ctx.stroke();
  } else if (type === 'moved') {
    // Dotted origin circle + solid arrow to shifted point
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.arc(-r * 0.45, 0, r * 0.3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(-r * 0.05, 0);
    ctx.lineTo(r * 0.65, 0);
    ctx.moveTo(r * 0.35, -r * 0.35);
    ctx.lineTo(r * 0.68, 0);
    ctx.lineTo(r * 0.35, r * 0.35);
    ctx.stroke();
  } else if (type === 'resized_rotated') {
    // Nested rotated diamond + curved rotation arrow
    ctx.strokeRect(-r * 0.32, -r * 0.32, r * 0.64, r * 0.64);
    ctx.save();
    ctx.rotate(Math.PI / 4);
    ctx.strokeRect(-r * 0.52, -r * 0.52, r * 1.04, r * 1.04);
    ctx.restore();
  } else if (type === 'count_changed') {
    // Three dots where one is hollow
    const pts = [[-r * 0.52, r * 0.3], [0, -r * 0.42], [r * 0.52, r * 0.3]];
    pts.forEach(([px, py], idx) => {
      ctx.beginPath();
      ctx.arc(px, py, r * 0.24, 0, Math.PI * 2);
      if (idx < 2) ctx.fill();
      else ctx.stroke();
    });
  }
  ctx.restore();
}

export function drawQuadrantCompass(ctx, cx, cy, r, quadrant, unlocked) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = unlocked ? 'rgba(92, 225, 210, 0.55)' : 'rgba(244, 234, 210, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.moveTo(-r, 0); ctx.lineTo(r, 0);
  ctx.moveTo(0, -r); ctx.lineTo(0, r);
  ctx.stroke();

  if (unlocked && quadrant) {
    const angles = {
      NW: [Math.PI, Math.PI * 1.5],
      NE: [Math.PI * 1.5, Math.PI * 2],
      SE: [0, Math.PI * 0.5],
      SW: [Math.PI * 0.5, Math.PI],
    };
    const [a0, a1] = angles[quadrant] ?? [0, Math.PI * 0.5];
    ctx.fillStyle = 'rgba(46, 196, 182, 0.48)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r - 1, a0, a1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5ce1d2';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, r, a0, a1);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draw the active Echo Lens ripple around the latest found marker AND a dotted teal
 * telemetry arc curving from that marker up to the HUD Clue Sigil.
 */
export function drawEchoWaveAndArc(ctx, session, panelRects, sigilAnchor) {
  const echo = session.echo;
  if (!echo || !echo.lastFoundId) return;
  const diff = session.room.differences.find((d) => d.id === echo.lastFoundId);
  if (!diff) return;

  const p = Math.max(0.08, Math.min(1, echo.ringProgress || 0.45));
  const leftRect = panelRects.left;
  const rightRect = panelRects.right;

  // Expanding concentric mint/teal echo rings on BOTH panels
  for (const rect of [leftRect, rightRect]) {
    const sx = rect.x + (diff.x / 600) * rect.w;
    const sy = rect.y + (diff.y / 550) * rect.h;
    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();

    for (let k = 0; k < 2; k++) {
      const rp = (p + k * 0.24) % 1;
      const rad = 24 + rp * 54;
      const alpha = Math.max(0.18, (1 - rp) * 0.85);
      ctx.strokeStyle = `rgba(92, 225, 210, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 2.8 - k * 0.8;
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Subtle Echo Telemetry Conduit routed strictly in the top margin corridor
  // (above the plate headers at y=80 and below the HUD bar at y=72) so it never
  // scratches across room art or crosses ORIGINAL / SHIFTED COPY plate labels.
  if (echo.active && sigilAnchor) {
    const srcRect = echo.lastFoundPanel === 'right' ? rightRect : leftRect;
    const x0 = srcRect.x + (diff.x / 600) * srcRect.w;
    const x1 = sigilAnchor.x;
    const y1 = sigilAnchor.y;
    const laneY = 76; // clean dark corridor between HUD (y=72) and plate header (y=80)
    const dir = x1 >= x0 ? 1 : -1;
    const cornerR = Math.min(12, Math.abs(x1 - x0) * 0.25);

    ctx.save();
    // Low-opacity dotted conduit along top margin from marker column to Echo Clue Sigil
    ctx.strokeStyle = 'rgba(92, 225, 210, 0.56)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(x0, laneY + 3);
    ctx.lineTo(x0, laneY);
    ctx.lineTo(x1 - dir * cornerR, laneY);
    ctx.quadraticCurveTo(x1, laneY, x1, y1 + 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small marker-column origin pip on top margin rail
    ctx.fillStyle = 'rgba(92, 225, 210, 0.72)';
    ctx.beginPath();
    ctx.arc(x0, laneY + 2, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Subtle arrival node at Echo Clue Sigil bottom edge
    ctx.fillStyle = 'rgba(92, 225, 210, 0.85)';
    ctx.beginPath();
    ctx.arc(x1, y1 + 1, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Draw the HUD Echo Clue Sigil widget inside top bar.
 */
export function drawHudClueSigil(ctx, x, y, w, h, echo) {
  ctx.save();
  // Container pill
  ctx.fillStyle = echo.active ? '#152c44' : '#141d38';
  ctx.strokeStyle = echo.quadrantUnlocked ? '#5ce1d2' : echo.active ? '#d9a441' : 'rgba(217,164,65,0.45)';
  ctx.lineWidth = echo.quadrantUnlocked ? 2.2 : 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 9);
  ctx.fill();
  ctx.stroke();

  // Left: Difference Type Icon circle
  const meta = echo.targetType ? DIFF_TYPE_META[echo.targetType] : null;
  ctx.fillStyle = meta ? 'rgba(92, 225, 210, 0.14)' : 'rgba(255,255,255,0.06)';
  ctx.beginPath();
  ctx.arc(x + 24, y + h / 2, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = meta ? meta.color : 'rgba(244,234,210,0.35)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  if (meta) {
    drawDiffTypeIcon(ctx, meta.id, x + 24, y + h / 2, 10, meta.color);
  } else {
    ctx.fillStyle = 'rgba(244,234,210,0.5)';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', x + 24, y + h / 2 + 1);
  }

  // Center text: ECHO CLUE + type label + 3 charge pips
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#5ce1d2';
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.fillText('ECHO CLUE SIGIL', x + 48, y + 16);

  ctx.fillStyle = '#faf3e0';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText(meta ? meta.short : 'MARK A SHIFT', x + 48, y + 32);

  // Charge bar pips (0..3)
  const charge = echo.charge || 0;
  for (let i = 0; i < QUADRANT_COMBO_THRESHOLD; i++) {
    ctx.fillStyle = i < charge ? '#5ce1d2' : 'rgba(244, 234, 210, 0.2)';
    ctx.fillRect(x + 48 + i * 24, y + 38, 19, 4);
  }

  // Right: Quadrant Compass mini-widget
  const qx = x + w - 26;
  const qy = y + h / 2;
  drawQuadrantCompass(ctx, qx, qy, 15, echo.targetQuadrant, echo.quadrantUnlocked);
  if (echo.quadrantUnlocked && echo.targetQuadrant) {
    ctx.fillStyle = '#5ce1d2';
    ctx.font = 'bold 10px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(echo.targetQuadrant, qx - 30, qy + 1);
  }
  ctx.restore();
}

/**
 * Draw the 1 -> 2 -> 3 Echo Lens Causal Chain strip (used on cover HUD bottom bar and Start screen).
 */
export function drawCausalChainStrip(ctx, x, y, w, h, echoCharge = 3, compact = false) {
  ctx.save();
  ctx.fillStyle = 'rgba(17, 25, 49, 0.94)';
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 9);
  ctx.fill();
  ctx.stroke();

  const steps = [
    { num: '1', title: 'MARK A SHIFT', sub: 'Rings lock both plates', col: '#e85d4a' },
    { num: '2', title: 'ECHO LENS RINGS', sub: 'Charges streak meter', col: '#5ce1d2' },
    { num: '3', title: 'CLUE SIGIL +5s', sub: 'Type + x3 Quadrant', col: '#f0c869' },
  ];

  const stepW = (w - 36) / 3;
  steps.forEach((st, idx) => {
    const sx = x + 12 + idx * (stepW + 6);
    const cy = y + h / 2;

    // Number badge
    ctx.fillStyle = st.col;
    ctx.beginPath();
    ctx.arc(sx + 16, cy, compact ? 12 : 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#12182e';
    ctx.font = compact ? 'bold 12px Georgia, serif' : 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(st.num, sx + 16, cy + 1);

    // Titles
    ctx.textAlign = 'left';
    ctx.fillStyle = '#faf3e0';
    ctx.font = compact ? 'bold 11px "Trebuchet MS", sans-serif' : 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(st.title, sx + 36, cy - 6);
    ctx.fillStyle = '#b9c6df';
    ctx.font = compact ? '10px "Trebuchet MS", sans-serif' : '11px "Trebuchet MS", sans-serif';
    ctx.fillText(st.sub, sx + 36, cy + 9);

    // Arrow to next step
    if (idx < 2) {
      const ax = sx + stepW - 10;
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ax - 8, cy);
      ctx.lineTo(ax + 4, cy);
      ctx.moveTo(ax - 1, cy - 5);
      ctx.lineTo(ax + 5, cy);
      ctx.lineTo(ax - 1, cy + 5);
      ctx.stroke();
    }
  });
  ctx.restore();
}
