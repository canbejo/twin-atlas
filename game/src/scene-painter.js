// Procedural Canvas 2D painter for all 8 Twin Atlas rooms (600 x 550 plate coordinates).
// Each room renders 45+ distinct illustrated objects with cartographic ink linework,
// warm lighting, shadows, seeded ambient textures, and exact original vs shifted differences.

import { PANEL_W, PANEL_H } from './room-catalog.js';
import { createRng, hashSeed, range } from './rng.js';

const INK = '#211c33';

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function fillStrokeRect(ctx, x, y, w, h, fill, stroke = INK, lw = 1.6, r = 0) {
  if (r > 0) roundRectPath(ctx, x, y, w, h, r);
  else {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
  }
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && lw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

function gradV(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [t, c] of stops) g.addColorStop(t, c);
  return g;
}

function drawShadow(ctx, x, y, rx, ry, alpha = 0.28) {
  ctx.save();
  ctx.fillStyle = `rgba(12, 14, 28, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawParchmentBorderDetails(ctx, rng) {
  // Subtle cartographic plate tick marks around inner edges and fine linen speckling
  ctx.save();
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(8, 8, PANEL_W - 16, PANEL_H - 16);
  for (let x = 50; x < PANEL_W; x += 50) {
    ctx.beginPath();
    ctx.moveTo(x, 8);
    ctx.lineTo(x, 14);
    ctx.moveTo(x, PANEL_H - 8);
    ctx.lineTo(x, PANEL_H - 14);
    ctx.stroke();
  }
  for (let y = 50; y < PANEL_H; y += 50) {
    ctx.beginPath();
    ctx.moveTo(8, y);
    ctx.lineTo(14, y);
    ctx.moveTo(PANEL_W - 8, y);
    ctx.lineTo(PANEL_W - 14, y);
    ctx.stroke();
  }
  // Fine deterministic grain specks
  for (let i = 0; i < 42; i++) {
    const px = range(rng, 16, PANEL_W - 16);
    const py = range(rng, 16, PANEL_H - 16);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,244,214,0.06)' : 'rgba(18,22,44,0.06)';
    ctx.fillRect(px, py, 2, 2);
  }
  ctx.restore();
}

function drawBookRow(ctx, x, y, widths, heights, colors) {
  let cx = x;
  for (let i = 0; i < widths.length; i++) {
    const w = widths[i];
    const h = heights[i];
    fillStrokeRect(ctx, cx, y - h, w, h, colors[i % colors.length], INK, 1.3, 2);
    ctx.strokeStyle = 'rgba(240, 200, 105, 0.7)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(cx + 2, y - h + 6);
    ctx.lineTo(cx + w - 2, y - h + 6);
    ctx.moveTo(cx + 2, y - 7);
    ctx.lineTo(cx + w - 2, y - 7);
    ctx.stroke();
    cx += w + 1;
  }
}

function drawBrassCompassStar(ctx, x, y, r, rot = 0, primary = '#d9a441', secondary = '#2ec4b6') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
  ctx.strokeStyle = primary;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const len = i % 2 === 0 ? r : r * 0.62;
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, -len);
    ctx.lineTo(r * 0.16, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? primary : secondary;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -len);
    ctx.lineTo(-r * 0.16, 0);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = '#f5ecd7';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
  ctx.fillStyle = '#e85d4a';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.restore();
}

function drawStarField(ctx, rng, x, y, w, h, count) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const sx = x + rng() * w;
    const sy = y + rng() * h;
    const sr = 0.8 + rng() * 1.8;
    ctx.fillStyle = i % 5 === 0 ? '#f0c869' : i % 7 === 0 ? '#7de3d8' : '#f8f2e2';
    ctx.globalAlpha = 0.45 + rng() * 0.55;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
    if (sr > 2.1) {
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(sx - 4, sy);
      ctx.lineTo(sx + 4, sy);
      ctx.moveTo(sx, sy - 4);
      ctx.lineTo(sx, sy + 4);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPottedPlant(ctx, x, y, potColor, leafColor, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Leaves
  for (let i = -3; i <= 3; i++) {
    ctx.save();
    ctx.rotate(i * 0.28);
    ctx.beginPath();
    ctx.ellipse(0, -24 - Math.abs(i) * 1.5, 6, 17, 0, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? leafColor : '#2c7a62';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }
  // Pot body
  ctx.beginPath();
  ctx.moveTo(-14, -8);
  ctx.lineTo(14, -8);
  ctx.lineTo(10, 14);
  ctx.lineTo(-10, 14);
  ctx.closePath();
  ctx.fillStyle = potColor;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  fillStrokeRect(ctx, -16, -12, 32, 6, potColor, INK, 1.3, 2);
  ctx.restore();
}

// ============================================================================
// ROOM 1: OBSERVATORY DOME
// ============================================================================
function paintObservatory(ctx, shifted, rng) {
  // Deep indigo interior stone wall
  ctx.fillStyle = gradV(ctx, 0, PANEL_H, [
    [0, '#0f1833'],
    [0.52, '#1b2852'],
    [0.68, '#283259'],
    [1, '#1d1c34'],
  ]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Grand arched observatory dome window
  ctx.save();
  ctx.beginPath();
  ctx.arc(300, 268, 224, Math.PI, 0);
  ctx.lineTo(524, 340);
  ctx.lineTo(76, 340);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = gradV(ctx, 44, 340, [
    [0, '#081026'],
    [0.55, '#132652'],
    [1, '#1f3e6b'],
  ]);
  ctx.fillRect(76, 44, 448, 300);
  // Subtle nebula band
  ctx.save();
  ctx.translate(290, 160);
  ctx.rotate(-0.35);
  const neb = ctx.createRadialGradient(0, 0, 12, 0, 0, 190);
  neb.addColorStop(0, 'rgba(92, 225, 210, 0.24)');
  neb.addColorStop(0.5, 'rgba(130, 118, 232, 0.14)');
  neb.addColorStop(1, 'rgba(15, 24, 51, 0)');
  ctx.fillStyle = neb;
  ctx.fillRect(-200, -90, 400, 180);
  ctx.restore();
  drawStarField(ctx, rng, 84, 54, 432, 270, 72);
  // Constellation lines
  ctx.strokeStyle = 'rgba(240, 200, 105, 0.38)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(136, 134); ctx.lineTo(176, 104); ctx.lineTo(222, 128); ctx.lineTo(204, 168);
  ctx.moveTo(392, 112); ctx.lineTo(436, 98); ctx.lineTo(464, 138); ctx.lineTo(426, 154);
  ctx.stroke();
  // Distant mountain horizon inside dome opening
  ctx.fillStyle = '#101d3b';
  ctx.beginPath();
  ctx.moveTo(76, 340);
  ctx.lineTo(140, 294); ctx.lineTo(212, 316); ctx.lineTo(310, 278);
  ctx.lineTo(405, 312); ctx.lineTo(478, 286); ctx.lineTo(524, 340);
  ctx.closePath();
  ctx.fill();
  // Curved brass dome ribs
  ctx.strokeStyle = '#9e7834';
  ctx.lineWidth = 4;
  for (const offset of [-110, 0, 110]) {
    ctx.beginPath();
    ctx.moveTo(300 + offset * 0.28, 44);
    ctx.quadraticCurveTo(300 + offset * 1.1, 180, 300 + offset * 1.45, 340);
    ctx.stroke();
  }
  // Horizontal brass azimuth ring
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(76, 268);
  ctx.lineTo(524, 268);
  ctx.stroke();
  ctx.restore();

  // Outer brass dome arch frame
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(300, 268, 224, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(300, 268, 228, Math.PI, 0);
  ctx.arc(300, 268, 220, Math.PI, 0);
  ctx.stroke();

  // Stone pilasters left & right
  fillStrokeRect(ctx, 18, 52, 58, 316, '#262f52', INK, 1.8);
  fillStrokeRect(ctx, 524, 52, 58, 316, '#262f52', INK, 1.8);
  // Decorative wall niches / brass rivets
  for (let y = 78; y <= 332; y += 36) {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(34, y, 3, 0, Math.PI * 2);
    ctx.arc(566, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // DIFF obs-6 (318, 108): VANISHED — Lunar Phase Brass Plaque under dome apex
  if (!shifted) {
    ctx.save();
    ctx.translate(318, 108);
    fillStrokeRect(ctx, -38, -16, 76, 32, '#24294a', '#d9a441', 2.2, 6);
    // Three lunar phases engraved on plaque
    const phases = [-22, 0, 22];
    phases.forEach((px, idx) => {
      ctx.beginPath();
      ctx.arc(px, 0, 8, 0, Math.PI * 2);
      ctx.fillStyle = idx === 1 ? '#f5d47a' : '#141a35';
      ctx.fill();
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      if (idx === 0) {
        ctx.beginPath();
        ctx.arc(px + 3, 0, 7, -Math.PI / 2, Math.PI / 2, true);
        ctx.fillStyle = '#f5d47a';
        ctx.fill();
      } else if (idx === 2) {
        ctx.beginPath();
        ctx.arc(px - 3, 0, 7, -Math.PI / 2, Math.PI / 2, false);
        ctx.fillStyle = '#f5d47a';
        ctx.fill();
      }
    });
    ctx.restore();
  }

  // Left observation shelf + star chart corkboard
  fillStrokeRect(ctx, 42, 86, 114, 78, '#efe0be', '#9c6f22', 2.4, 4);
  // Star chart drawing inside board
  ctx.strokeStyle = '#5a4e73';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(98, 125, 24, 0, Math.PI * 2);
  ctx.moveTo(64, 125); ctx.lineTo(134, 125);
  ctx.moveTo(98, 96); ctx.lineTo(98, 154);
  ctx.stroke();
  for (const [px, py] of [[50, 94], [148, 94], [50, 156], [148, 156]]) {
    ctx.fillStyle = '#e85d4a';
    ctx.beginPath();
    ctx.arc(px, py, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Left wooden shelf at y = 232
  fillStrokeRect(ctx, 34, 230, 140, 12, '#6e472d', INK, 1.6, 2);
  drawBookRow(ctx, 42, 230, [11, 13, 10], [32, 38, 28], ['#7b2d3b', '#2b5b6c', '#b38333']);

  // DIFF obs-1 (112, 206): VANISHED — Brass Sextant on left shelf
  if (!shifted) {
    ctx.save();
    ctx.translate(112, 206);
    ctx.strokeStyle = '#f0c869';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, -8, 26, Math.PI * 0.22, Math.PI * 0.78);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(-18, 14);
    ctx.moveTo(0, -14); ctx.lineTo(18, 14);
    ctx.moveTo(0, -14); ctx.lineTo(6, 18);
    ctx.stroke();
    ctx.fillStyle = '#2ec4b6';
    ctx.beginPath();
    ctx.arc(0, -14, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // Brass base stand
    fillStrokeRect(ctx, -12, 16, 24, 6, '#d9a441', INK, 1.3, 2);
    ctx.restore();
  }

  // Right specimen shelving unit
  fillStrokeRect(ctx, 434, 170, 134, 12, '#6e472d', INK, 1.6, 2);
  fillStrokeRect(ctx, 434, 256, 134, 12, '#6e472d', INK, 1.6, 2);
  drawBookRow(ctx, 444, 170, [12, 14, 11, 13, 12], [36, 42, 30, 38, 34], ['#2b5b6c', '#a8483e', '#3b4a7a', '#c99438', '#446e5c']);
  // Small hourglass on upper right shelf
  fillStrokeRect(ctx, 524, 134, 22, 4, '#d9a441', INK, 1.2);
  fillStrokeRect(ctx, 524, 166, 22, 4, '#d9a441', INK, 1.2);
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath();
  ctx.moveTo(527, 138); ctx.lineTo(543, 138); ctx.lineTo(535, 152); ctx.lineTo(543, 166); ctx.lineTo(527, 166); ctx.lineTo(535, 152);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // DIFF obs-2 (492, 220): RECOLORED — Celestial Constellation Globe on right shelf
  ctx.save();
  ctx.translate(492, 220);
  // Brass pedestal
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(-14, 34); ctx.lineTo(14, 34); ctx.lineTo(5, 22); ctx.lineTo(-5, 22); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // Meridian ring
  ctx.strokeStyle = '#f0c869';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 26, -Math.PI * 0.65, Math.PI * 0.65);
  ctx.stroke();
  // Globe sphere (teal-indigo original vs vivid coral-crimson shifted)
  const gGrad = ctx.createRadialGradient(-7, -7, 3, 0, 0, 22);
  if (!shifted) {
    gGrad.addColorStop(0, '#5ce1d2');
    gGrad.addColorStop(0.6, '#1f7a8c');
    gGrad.addColorStop(1, '#123a52');
  } else {
    gGrad.addColorStop(0, '#ff9c85');
    gGrad.addColorStop(0.6, '#d9483b');
    gGrad.addColorStop(1, '#7a1f24');
  }
  ctx.fillStyle = gGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Gold meridian arcs & stars on globe
  ctx.strokeStyle = 'rgba(248, 224, 152, 0.75)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 22, 0.25, 0, Math.PI * 2);
  ctx.moveTo(-21, 0); ctx.lineTo(21, 0);
  ctx.stroke();
  ctx.restore();

  // Giant Brass Refractor Telescope (center-left to upper-right)
  ctx.save();
  // Heavy tripod legs
  ctx.strokeStyle = '#4a3122';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(222, 294); ctx.lineTo(176, 392);
  ctx.moveTo(222, 294); ctx.lineTo(258, 392);
  ctx.moveTo(222, 294); ctx.lineTo(214, 392);
  ctx.stroke();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(194, 344); ctx.lineTo(240, 344);
  ctx.stroke();
  // Telescope barrel rotated upward
  ctx.translate(226, 276);
  ctx.rotate(-0.56);
  const tubeGrad = ctx.createLinearGradient(0, -16, 0, 16);
  tubeGrad.addColorStop(0, '#f5d98a');
  tubeGrad.addColorStop(0.45, '#c99334');
  tubeGrad.addColorStop(1, '#6e4c14');
  fillStrokeRect(ctx, -68, -11, 168, 22, tubeGrad, INK, 1.8, 4);
  // Dew shield & lens glow
  fillStrokeRect(ctx, 88, -15, 28, 30, '#d9a441', INK, 1.8, 3);
  fillStrokeRect(ctx, 114, -13, 6, 26, '#7de3d8', INK, 1.2, 2);
  // Brass reinforcing bands & finder scope
  fillStrokeRect(ctx, -20, -13, 12, 26, '#f0c869', INK, 1.4, 2);
  fillStrokeRect(ctx, 36, -13, 12, 26, '#f0c869', INK, 1.4, 2);
  fillStrokeRect(ctx, -10, -23, 52, 8, '#c99334', INK, 1.2, 2);
  // Eyepiece
  fillStrokeRect(ctx, -84, -6, 18, 12, '#3a344c', INK, 1.4, 2);
  ctx.restore();

  // Central Brass Orrery on raised pedestal (x ~ 310, y ~ 274)
  ctx.save();
  fillStrokeRect(ctx, 292, 318, 56, 18, '#543526', INK, 1.6, 3);
  fillStrokeRect(ctx, 304, 302, 32, 18, '#c99334', INK, 1.5, 2);
  // Sun sphere
  const sunG = ctx.createRadialGradient(316, 274, 2, 320, 278, 16);
  sunG.addColorStop(0, '#fff4bf');
  sunG.addColorStop(0.55, '#f0b942');
  sunG.addColorStop(1, '#b86b1c');
  ctx.fillStyle = sunG;
  ctx.beginPath();
  ctx.arc(320, 278, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // Brass orrery arms
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(320, 293); ctx.lineTo(320, 302);
  ctx.moveTo(320, 298); ctx.lineTo(268, 298); ctx.lineTo(268, 258);
  ctx.moveTo(320, 298); ctx.lineTo(372, 298); ctx.lineTo(372, 266);
  ctx.stroke();
  // Small outer planet (indigo)
  ctx.fillStyle = '#5478c9';
  ctx.beginPath();
  ctx.arc(372, 266, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // DIFF obs-7 (268, 258): RECOLORED — Saturn Orrery Planet & Ring
  ctx.save();
  ctx.translate(268, 258);
  const satMain = !shifted ? '#e8a838' : '#2ec4b6';
  const satRing = !shifted ? '#f7dc88' : '#8ef7eb';
  // Back ring half
  ctx.strokeStyle = satRing;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 23, 7, -0.28, Math.PI, Math.PI * 2);
  ctx.stroke();
  // Planet body
  ctx.fillStyle = satMain;
  ctx.beginPath();
  ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // Front ring half
  ctx.strokeStyle = satRing;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 23, 7, -0.28, 0, Math.PI);
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  // Floor & Grand Mahogany Astronomer's Desk (y = 356..550)
  fillStrokeRect(ctx, 0, 356, PANEL_W, 194, '#241c33', null, 0);
  // Desk top surface
  ctx.fillStyle = gradV(ctx, 368, 520, [
    [0, '#855336'],
    [0.55, '#683f28'],
    [1, '#4a2b1b'],
  ]);
  ctx.beginPath();
  ctx.moveTo(22, 376);
  ctx.lineTo(578, 376);
  ctx.lineTo(594, 526);
  ctx.lineTo(6, 526);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Desk front apron with brass drawer pulls
  fillStrokeRect(ctx, 18, 524, 564, 24, '#3d2417', INK, 1.8);
  for (const dx of [120, 300, 480]) {
    fillStrokeRect(ctx, dx - 22, 531, 44, 8, '#d9a441', INK, 1.2, 3);
  }

  // Articulated brass banker desk lamp (left rear desk, NOT a lantern)
  ctx.save();
  fillStrokeRect(ctx, 48, 384, 34, 10, '#d9a441', INK, 1.4, 3);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(65, 384); ctx.lineTo(56, 336); ctx.lineTo(86, 316);
  ctx.stroke();
  ctx.fillStyle = '#257a67';
  ctx.beginPath();
  ctx.moveTo(70, 326); ctx.lineTo(106, 326); ctx.lineTo(98, 308); ctx.lineTo(78, 308);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Open parchment star ledger on desk center-left
  ctx.save();
  drawShadow(ctx, 294, 428, 86, 30, 0.25);
  fillStrokeRect(ctx, 214, 386, 152, 92, '#4f2a22', INK, 1.8, 4);
  fillStrokeRect(ctx, 220, 390, 68, 84, '#f5ead0', INK, 1.2, 2);
  fillStrokeRect(ctx, 292, 390, 68, 84, '#efe0be', INK, 1.2, 2);
  // Diagrams on open pages
  ctx.strokeStyle = '#574c70';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(254, 420, 16, 0, Math.PI * 2);
  ctx.moveTo(234, 448); ctx.lineTo(276, 448);
  ctx.moveTo(234, 456); ctx.lineTo(272, 456);
  ctx.moveTo(304, 408); ctx.lineTo(348, 408);
  ctx.moveTo(304, 418); ctx.lineTo(344, 418);
  ctx.moveTo(304, 428); ctx.lineTo(348, 428);
  ctx.stroke();
  ctx.restore();

  // Rolled scrolls bottom-left & quill inkwell
  fillStrokeRect(ctx, 42, 454, 62, 16, '#efe0be', INK, 1.5, 6);
  fillStrokeRect(ctx, 50, 468, 56, 15, '#e5d0a3', INK, 1.5, 6);
  // Brass ribbon around top scroll & small wooden compass box
  fillStrokeRect(ctx, 68, 453, 8, 18, '#e85d4a', INK, 1, 1);
  fillStrokeRect(ctx, 46, 492, 48, 20, '#5c3724', '#d9a441', 1.3, 3);
  // Small constellation cue cards & brass weights on front desk
  fillStrokeRect(ctx, 214, 490, 38, 22, '#f4ead2', INK, 1.2, 2);
  fillStrokeRect(ctx, 222, 494, 38, 22, '#efe0be', INK, 1.2, 2);
  ctx.fillStyle = '#d9a441';
  for (const [wx, wr] of [[420, 6], [438, 8], [456, 5]]) {
    ctx.beginPath();
    ctx.arc(wx, 496, wr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  // Hanging brass plumb-bob on left arch column & small framed eclipse card right
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(64, 242); ctx.lineTo(64, 294);
  ctx.stroke();
  ctx.fillStyle = '#f0c869';
  ctx.beginPath();
  ctx.moveTo(58, 294); ctx.lineTo(70, 294); ctx.lineTo(64, 308); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.stroke();
  fillStrokeRect(ctx, 534, 294, 38, 48, '#f4ead2', '#9c6f22', 1.5, 2);
  ctx.fillStyle = '#1b2852';
  ctx.beginPath();
  ctx.arc(553, 318, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0c869';
  ctx.beginPath();
  ctx.arc(557, 318, 8, 0, Math.PI * 2);
  ctx.fill();
  // Inkwell & feather quill
  fillStrokeRect(ctx, 392, 392, 18, 22, '#242b47', INK, 1.4, 4);
  ctx.strokeStyle = '#f5ecd7';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(401, 394); ctx.quadraticCurveTo(416, 366, 428, 348);
  ctx.stroke();

  // DIFF obs-3 (162, 434): RESIZED / ROTATED — Golden Astrolabe Dial on lower-left desk
  ctx.save();
  ctx.translate(162, 434);
  const astroR = !shifted ? 23 : 33;
  const astroRot = !shifted ? 0 : 0.78;
  drawShadow(ctx, 2, 4, astroR, astroR * 0.85, 0.28);
  ctx.rotate(astroRot);
  // Outer brass ring
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(0, 0, astroR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.stroke();
  // Inner parchment/indigo sky plate
  ctx.fillStyle = '#1b2852';
  ctx.beginPath();
  ctx.arc(0, 0, astroR * 0.76, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f0c869';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // Rete spider arcs
  ctx.beginPath();
  ctx.arc(0, -astroR * 0.18, astroR * 0.45, 0, Math.PI * 2);
  ctx.moveTo(-astroR * 0.72, 0); ctx.lineTo(astroR * 0.72, 0);
  ctx.moveTo(0, -astroR * 0.72); ctx.lineTo(0, astroR * 0.72);
  ctx.stroke();
  // Alidade pointer bar
  ctx.strokeStyle = '#e85d4a';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-astroR * 0.82, -astroR * 0.15);
  ctx.lineTo(astroR * 0.82, astroR * 0.15);
  ctx.stroke();
  // Hanging crown ring at top
  ctx.strokeStyle = '#f0c869';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, -astroR - 5, 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // DIFF obs-5 (292, 448) -> (356, 448): MOVED — Brass Calipers on desk
  const calX = !shifted ? 292 : 356;
  const calY = 448;
  ctx.save();
  ctx.translate(calX, calY);
  drawShadow(ctx, 2, 5, 18, 8, 0.25);
  ctx.strokeStyle = '#f0c869';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -18); ctx.quadraticCurveTo(-20, -2, -12, 18);
  ctx.moveTo(0, -18); ctx.quadraticCurveTo(20, -2, 12, 18);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, -18, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#e85d4a';
  ctx.fill();
  ctx.stroke();
  // Brass crossbar
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-13, 2); ctx.lineTo(13, 2);
  ctx.stroke();
  ctx.restore();

  // DIFF obs-4 (474, 424): COUNT CHANGED — Cobalt Lens Flasks on lower-right rack (4 vs 2)
  ctx.save();
  // Wooden rack frame
  fillStrokeRect(ctx, 418, 438, 114, 18, '#543526', INK, 1.6, 3);
  fillStrokeRect(ctx, 424, 404, 102, 7, '#754b34', INK, 1.3, 2);
  const flaskXs = !shifted ? [438, 462, 486, 510] : [450, 498];
  for (const fx of flaskXs) {
    // Glass neck
    fillStrokeRect(ctx, fx - 4, 386, 8, 18, '#b9eef2', INK, 1.2, 2);
    // Stopper
    fillStrokeRect(ctx, fx - 5, 381, 10, 6, '#d9a441', INK, 1.1, 2);
    // Round cobalt liquid bulb
    const fg = ctx.createRadialGradient(fx - 3, 418, 2, fx, 422, 13);
    fg.addColorStop(0, '#85e8ff');
    fg.addColorStop(0.55, '#2b88d8');
    fg.addColorStop(1, '#143c7a');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(fx, 422, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // Glass highlight
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(fx - 4, 418, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ============================================================================
// ROOM 2: GREENHOUSE VAULT
// ============================================================================
function paintGreenhouse(ctx, shifted, rng) {
  // Luminous glasshouse conservatory sky & mist backdrop
  ctx.fillStyle = gradV(ctx, 0, 340, [
    [0, '#bfe3df'],
    [0.5, '#d9efe7'],
    [1, '#f0f5e1'],
  ]);
  ctx.fillRect(0, 0, PANEL_W, 340);

  // Soft sunlit garden silhouettes outside glass
  ctx.fillStyle = 'rgba(65, 132, 108, 0.25)';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath();
    ctx.arc(40 + i * 82, 260 + (i % 2) * 18, 56, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sunbeams slanting diagonally through glass roof
  ctx.save();
  ctx.fillStyle = 'rgba(255, 248, 210, 0.22)';
  for (const bx of [90, 250, 410]) {
    ctx.beginPath();
    ctx.moveTo(bx, 0); ctx.lineTo(bx + 68, 0);
    ctx.lineTo(bx - 40, 350); ctx.lineTo(bx - 108, 350);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Iron conservatory arches & mullions
  ctx.strokeStyle = '#264f4c';
  ctx.lineWidth = 4.5;
  for (const ax of [120, 300, 480]) {
    ctx.beginPath();
    ctx.arc(ax, 175, 92, Math.PI, 0);
    ctx.stroke();
  }
  ctx.lineWidth = 2.4;
  for (let x = 30; x <= PANEL_W; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x, 340);
    ctx.stroke();
  }
  for (let y = 78; y <= 318; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y);
    ctx.stroke();
  }

  // Central wrought-iron greenhouse column
  fillStrokeRect(ctx, 290, 44, 24, 300, '#2e5c57', INK, 1.6);

  // Stone checkerboard conservatory floor (y = 338..550)
  fillStrokeRect(ctx, 0, 338, PANEL_W, 212, '#d5cfb8', INK, 1.6);
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 10; c++) {
      if ((r + c) % 2 === 0) {
        ctx.fillStyle = 'rgba(46, 92, 87, 0.14)';
        ctx.fillRect(c * 62, 342 + r * 42, 62, 42);
      }
    }
  }

  // Climbing ivy vines along top arch
  for (let i = 0; i < 24; i++) {
    const vx = 20 + i * 24 + range(rng, -4, 4);
    const vy = 22 + Math.sin(i * 0.7) * 14;
    ctx.fillStyle = i % 2 === 0 ? '#2f8a64' : '#4db37f';
    ctx.beginPath();
    ctx.ellipse(vx, vy, 9, 5, (i % 3) * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.9;
    ctx.stroke();
  }

  // DIFF grn-7 (114, 128): VANISHED — Brass Barometer Dial upper-left arch
  if (!shifted) {
    ctx.save();
    ctx.translate(114, 128);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#faf3e0';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Scale ticks & coral hand
    ctx.strokeStyle = '#232036';
    ctx.lineWidth = 1.2;
    for (let a = -2.2; a <= 2.2; a += 0.55) {
      ctx.beginPath();
      ctx.moveTo(Math.sin(a) * 11, -Math.cos(a) * 11);
      ctx.lineTo(Math.sin(a) * 15, -Math.cos(a) * 15);
      ctx.stroke();
    }
    ctx.strokeStyle = '#e85d4a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(8, -10);
    ctx.stroke();
    ctx.restore();
  }

  // DIFF grn-2 (478, 136): VANISHED — Hanging Terracotta Fern Basket upper-right
  if (!shifted) {
    ctx.save();
    ctx.translate(478, 136);
    ctx.strokeStyle = '#4a3d33';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -70); ctx.lineTo(-18, -4);
    ctx.moveTo(0, -70); ctx.lineTo(18, -4);
    ctx.stroke();
    // Hanging frond arcs
    for (let i = -4; i <= 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#2b8a5c' : '#45b87a';
      ctx.beginPath();
      ctx.ellipse(i * 7, -8 + Math.abs(i) * 3, 6, 16, i * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    // Basket bowl
    ctx.fillStyle = '#c96f44';
    ctx.beginPath();
    ctx.arc(0, -4, 22, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  // DIFF grn-5 (314, 178): RESIZED / ROTATED — Pinned Butterfly Taxonomy Frame
  ctx.save();
  ctx.translate(314, 178);
  const fw = !shifted ? 38 : 54;
  const fh = !shifted ? 30 : 42;
  const frot = !shifted ? 0 : 0.26;
  ctx.rotate(frot);
  fillStrokeRect(ctx, -fw / 2, -fh / 2, fw, fh, '#6e472d', INK, 1.8, 3);
  fillStrokeRect(ctx, -fw / 2 + 4, -fh / 2 + 4, fw - 8, fh - 8, '#faf3e0', INK, 1.1, 2);
  // Butterfly silhouette inside frame
  const sc = !shifted ? 1 : 1.4;
  ctx.scale(sc, sc);
  ctx.fillStyle = '#2ec4b6';
  ctx.beginPath();
  ctx.ellipse(-6, -2, 6, 5, -0.4, 0, Math.PI * 2);
  ctx.ellipse(6, -2, 6, 5, 0.4, 0, Math.PI * 2);
  ctx.ellipse(-5, 5, 4.5, 4, 0.4, 0, Math.PI * 2);
  ctx.ellipse(5, 5, 4.5, 4, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // Left botanical seed packet wooden rack
  fillStrokeRect(ctx, 64, 212, 168, 86, '#7a5236', INK, 1.8, 4);
  fillStrokeRect(ctx, 72, 220, 152, 70, '#593924', INK, 1.2, 2);

  // DIFF grn-3 (148, 252): COUNT CHANGED — Seed Packet Rack (5 vs 3 packets)
  const packetData = !shifted
    ? [
        [82, '#e85d4a'],
        [110, '#f0c869'],
        [138, '#5ce1d2'],
        [166, '#b48eff'],
        [194, '#64c27b'],
      ]
    : [
        [94, '#e85d4a'],
        [138, '#5ce1d2'],
        [182, '#64c27b'],
      ];
  for (const [px, col] of packetData) {
    fillStrokeRect(ctx, px, 232, 22, 46, '#f6ebd4', INK, 1.3, 2);
    fillStrokeRect(ctx, px + 3, 236, 16, 18, col, INK, 1, 2);
    ctx.fillStyle = '#232036';
    ctx.fillRect(px + 4, 260, 14, 3);
    ctx.fillRect(px + 4, 266, 10, 2);
  }

  // Right potted botanical shelf
  fillStrokeRect(ctx, 390, 272, 174, 12, '#6e472d', INK, 1.6, 2);
  drawPottedPlant(ctx, 422, 258, '#c96f44', '#399e6e', 0.9);
  drawPottedPlant(ctx, 478, 258, '#d48755', '#2a7a5c', 1.05);
  drawPottedPlant(ctx, 534, 258, '#b85c39', '#4db37f', 0.85);

  // Wooden potting bench lower-left
  fillStrokeRect(ctx, 32, 456, 206, 16, '#875736', INK, 1.8, 3);
  fillStrokeRect(ctx, 46, 472, 14, 68, '#5c3922', INK, 1.6);
  fillStrokeRect(ctx, 206, 472, 14, 68, '#5c3922', INK, 1.6);
  fillStrokeRect(ctx, 58, 506, 150, 10, '#6e472d', INK, 1.4);
  // Under-bench stacked terracotta pots, soil bag & brass misting bottle
  drawPottedPlant(ctx, 88, 494, '#c96f44', '#399e6e', 0.68);
  fillStrokeRect(ctx, 118, 482, 44, 24, '#bfa47a', INK, 1.3, 4);
  fillStrokeRect(ctx, 174, 484, 16, 22, '#5ce1d2', INK, 1.2, 3);
  fillStrokeRect(ctx, 178, 476, 8, 8, '#d9a441', INK, 1.1, 2);
  // Botanical specimen sketchbook & hanging glass vials on far-left column
  fillStrokeRect(ctx, 18, 174, 34, 46, '#faf3e0', '#5c3922', 1.4, 2);
  ctx.fillStyle = '#399e6e';
  ctx.beginPath();
  ctx.ellipse(35, 197, 7, 13, 0.25, 0, Math.PI * 2);
  ctx.fill();
  // Small stacked terracotta pots & pruning shears on bench
  drawPottedPlant(ctx, 204, 442, '#c96f44', '#43a870', 0.85);
  // Pruning shears
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(54, 450); ctx.lineTo(84, 440);
  ctx.moveTo(54, 442); ctx.lineTo(84, 452);
  ctx.stroke();
  // Tall palm fern fronds behind stone bench & brass misting pipe right
  drawPottedPlant(ctx, 38, 346, '#b85c39', '#2b8a5c', 0.95);
  drawPottedPlant(ctx, 562, 348, '#c96f44', '#399e6e', 0.9);
  fillStrokeRect(ctx, 434, 486, 56, 24, '#faf3e0', '#6e472d', 1.3, 3);
  ctx.fillStyle = '#383254';
  ctx.fillRect(442, 494, 40, 3);
  ctx.fillRect(446, 501, 32, 2);

  // DIFF grn-1 (124, 428): RECOLORED — Watering Can on potting bench (copper vs cobalt blue)
  ctx.save();
  ctx.translate(124, 428);
  const canFill = !shifted ? '#d97236' : '#2c68b8';
  const canHi = !shifted ? '#f2a463' : '#69a7f5';
  drawShadow(ctx, 0, 26, 26, 6, 0.25);
  // Handle arc
  ctx.strokeStyle = canFill;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-16, 4, 15, Math.PI * 0.5, Math.PI * 1.65);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // Spout
  ctx.fillStyle = canFill;
  ctx.beginPath();
  ctx.moveTo(14, 14); ctx.lineTo(34, -8); ctx.lineTo(38, -3); ctx.lineTo(16, 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Rose sprinkler head
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(38, -8, 5, 9, -0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Main can cylinder
  fillStrokeRect(ctx, -18, -10, 34, 36, canFill, INK, 1.7, 5);
  fillStrokeRect(ctx, -12, -4, 8, 24, canHi, null, 0, 3);
  ctx.restore();

  // Center stone specimen table
  fillStrokeRect(ctx, 232, 396, 174, 18, '#b8b39e', INK, 1.8, 3);
  fillStrokeRect(ctx, 254, 414, 24, 96, '#9c9681', INK, 1.6);
  fillStrokeRect(ctx, 360, 414, 24, 96, '#9c9681', INK, 1.6);
  // Specimen glass jar on floor below table
  fillStrokeRect(ctx, 304, 456, 28, 46, 'rgba(130, 224, 214, 0.45)', INK, 1.5, 6);
  drawPottedPlant(ctx, 318, 488, '#c96f44', '#399e6e', 0.55);

  // DIFF grn-4 (284, 366) -> (354, 366): MOVED — Glass Specimen Cloche on center stone table
  const clocheX = !shifted ? 284 : 354;
  ctx.save();
  ctx.translate(clocheX, 366);
  // Wood base
  fillStrokeRect(ctx, -24, 22, 48, 8, '#5c3922', INK, 1.5, 3);
  // Glowing golden botanical specimen inside
  ctx.fillStyle = '#f0c869';
  ctx.beginPath();
  ctx.arc(0, 2, 12, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.stroke();
  fillStrokeRect(ctx, -4, 2, 8, 19, '#efe0be', INK, 1.2, 2);
  // Glass dome
  ctx.fillStyle = 'rgba(182, 242, 236, 0.36)';
  ctx.beginPath();
  ctx.arc(0, 4, 21, Math.PI, 0);
  ctx.lineTo(21, 22);
  ctx.lineTo(-21, 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2b5954';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  // Glass knob & sheen
  ctx.beginPath();
  ctx.arc(0, -19, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#d9a441';
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Raised botanical planter bed lower-right
  fillStrokeRect(ctx, 424, 444, 146, 84, '#9e6b47', INK, 1.8, 4);
  fillStrokeRect(ctx, 432, 434, 130, 16, '#4d3524', INK, 1.4, 3);
  // Lush green fronds in planter bed
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2b8059' : '#40a875';
    ctx.beginPath();
    ctx.ellipse(442 + i * 14, 424 - (i % 3) * 8, 8, 20, (i - 4) * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }

  // DIFF grn-6 (494, 424): RECOLORED — Giant Rare Orchid Bloom (coral-magenta vs golden-amber)
  ctx.save();
  ctx.translate(494, 412);
  const petalCol = !shifted ? '#e84a76' : '#f2c138';
  const centerCol = !shifted ? '#ffd166' : '#e85d4a';
  // Stem
  ctx.strokeStyle = '#256b49';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, 26); ctx.quadraticCurveTo(-4, 12, 0, 0);
  ctx.stroke();
  // 5 large petals
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = petalCol;
    ctx.beginPath();
    ctx.ellipse(0, -14, 9, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = centerCol;
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// ROOM 3: CLOCKMAKER'S BENCH
// ============================================================================
function paintClockmaker(ctx, shifted, rng) {
  // Warm walnut timber workshop wall
  ctx.fillStyle = gradV(ctx, 0, 360, [
    [0, '#362620'],
    [0.6, '#4f382d'],
    [1, '#3b2820'],
  ]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Subtle vertical wood paneling lines
  ctx.strokeStyle = 'rgba(20, 12, 8, 0.35)';
  ctx.lineWidth = 1.4;
  for (let x = 24; x < PANEL_W; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x, 370);
    ctx.stroke();
  }

  // Tall antique pendulum clock housing far left (background prop)
  fillStrokeRect(ctx, 26, 66, 66, 290, '#69432c', INK, 1.8, 4);
  fillStrokeRect(ctx, 36, 174, 46, 144, '#241812', '#d9a441', 1.6, 3);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(59, 178); ctx.lineTo(59, 286);
  ctx.stroke();
  ctx.fillStyle = '#f0c869';
  ctx.beginPath();
  ctx.arc(59, 288, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.stroke();

  // DIFF clk-1 (144, 146): RESIZED / ROTATED — Sunburst Wall Clock
  ctx.save();
  ctx.translate(144, 146);
  const clkR = !shifted ? 21 : 30;
  const clkRot = !shifted ? 0 : 0.42;
  ctx.rotate(clkRot);
  // Brass rays
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.strokeStyle = i % 2 === 0 ? '#f0c869' : '#c98e32';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * clkR, Math.sin(a) * clkR);
    ctx.lineTo(Math.cos(a) * (clkR + 14), Math.sin(a) * (clkR + 14));
    ctx.stroke();
  }
  ctx.fillStyle = '#faf3e0';
  ctx.beginPath();
  ctx.arc(0, 0, clkR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Clock hands (10:10 original vs 4:25 shifted)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(-clkR * 0.45, -clkR * 0.35);
  ctx.moveTo(0, 0); ctx.lineTo(clkR * 0.55, -clkR * 0.4);
  ctx.stroke();
  ctx.restore();

  // DIFF clk-7 (296, 134): COUNT CHANGED — Wall Escapement Cogs cluster (4 vs 2)
  const drawGear = (gx, gy, r, col) => {
    ctx.save();
    ctx.translate(gx, gy);
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      const rad = i % 2 === 0 ? r : r * 0.78;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.fillStyle = '#362620';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };
  const cogs = !shifted
    ? [
        [272, 120, 22, '#d9a441'],
        [314, 118, 18, '#f0c869'],
        [296, 152, 20, '#c48135'],
        [334, 150, 14, '#e6b85c'],
      ]
    : [
        [274, 128, 22, '#d9a441'],
        [318, 138, 20, '#c48135'],
      ];
  for (const [gx, gy, gr, gc] of cogs) drawGear(gx, gy, gr, gc);

  // Right Cuckoo / Chime Clock House + Hanging Weights
  fillStrokeRect(ctx, 424, 72, 86, 72, '#7d4d30', INK, 1.8, 4);
  ctx.fillStyle = '#52301d';
  ctx.beginPath();
  ctx.moveTo(414, 74); ctx.lineTo(467, 42); ctx.lineTo(520, 74); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = '#faf3e0';
  ctx.beginPath();
  ctx.arc(467, 108, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // DIFF clk-4 (466, 174): COUNT CHANGED — Hanging Brass Weights under chime clock (3 vs 1)
  const weightXs = !shifted ? [444, 467, 490] : [467];
  for (const wx of weightXs) {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(wx, 144); ctx.lineTo(wx, 174);
    ctx.stroke();
    ctx.fillStyle = '#e6b54c';
    ctx.beginPath();
    ctx.ellipse(wx, 186, 8, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Center workshop shelf (y = 278)
  fillStrokeRect(ctx, 118, 276, 370, 14, '#7a4d30', INK, 1.7, 3);
  // Oil dropper vials & tool rack left of shelf
  for (let i = 0; i < 4; i++) {
    fillStrokeRect(ctx, 140 + i * 24, 242, 14, 34, i % 2 === 0 ? '#74c6c4' : '#e0a96d', INK, 1.2, 3);
    fillStrokeRect(ctx, 143 + i * 24, 234, 8, 8, '#2b2438', INK, 1, 2);
  }
  // Brass chime bell
  ctx.fillStyle = '#f0c869';
  ctx.beginPath();
  ctx.arc(252, 260, 16, Math.PI, 0);
  ctx.lineTo(270, 276); ctx.lineTo(234, 276); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // DIFF clk-6 (324, 246): RECOLORED — Sand Hourglass on shelf (gold sand vs cyan-teal sand)
  ctx.save();
  ctx.translate(324, 246);
  fillStrokeRect(ctx, -18, -30, 36, 6, '#d9a441', INK, 1.4, 2);
  fillStrokeRect(ctx, -18, 24, 36, 6, '#d9a441', INK, 1.4, 2);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -24); ctx.lineTo(-14, 24);
  ctx.moveTo(14, -24); ctx.lineTo(14, 24);
  ctx.stroke();
  // Glass & sand
  const sandCol = !shifted ? '#f2b844' : '#2ec4b6';
  ctx.fillStyle = 'rgba(245, 238, 220, 0.45)';
  ctx.beginPath();
  ctx.moveTo(-12, -24); ctx.lineTo(12, -24); ctx.lineTo(2, 0); ctx.lineTo(12, 24); ctx.lineTo(-12, 24); ctx.lineTo(-2, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.fillStyle = sandCol;
  ctx.beginPath();
  ctx.moveTo(-8, -12); ctx.lineTo(8, -12); ctx.lineTo(0, -1); ctx.closePath();
  ctx.moveTo(-11, 23); ctx.lineTo(11, 23); ctx.lineTo(0, 9); ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Blueprint pinned on right wall
  fillStrokeRect(ctx, 372, 214, 72, 54, '#1d3e6e', '#f5ecd7', 1.5, 2);
  ctx.strokeStyle = 'rgba(240, 244, 255, 0.75)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(408, 241, 16, 0, Math.PI * 2);
  ctx.moveTo(384, 241); ctx.lineTo(432, 241);
  ctx.stroke();

  // Workbench surface (y = 368..550)
  ctx.fillStyle = gradV(ctx, 368, 550, [
    [0, '#966542'],
    [0.65, '#734a2e'],
    [1, '#4a2e1c'],
  ]);
  ctx.fillRect(0, 368, PANEL_W, 182);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 368); ctx.lineTo(PANEL_W, 368);
  ctx.stroke();

  // DIFF clk-2 (488, 342): VANISHED — Brass Metronome on right workbench rear
  if (!shifted) {
    ctx.save();
    ctx.translate(488, 342);
    ctx.fillStyle = '#733b24';
    ctx.beginPath();
    ctx.moveTo(-20, 28); ctx.lineTo(20, 28); ctx.lineTo(10, -28); ctx.lineTo(-10, -28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    fillStrokeRect(ctx, -8, -18, 16, 40, '#f0c869', INK, 1.2, 2);
    ctx.strokeStyle = '#232036';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 18); ctx.lineTo(12, -22);
    ctx.stroke();
    fillStrokeRect(ctx, 6, -16, 8, 6, '#e85d4a', INK, 1, 1);
    ctx.restore();
  }

  // DIFF clk-3 (298, 434): RECOLORED — Jeweler Cutting Mat (emerald green vs royal burgundy)
  const matCol = !shifted ? '#24705c' : '#8c2d42';
  fillStrokeRect(ctx, 224, 392, 152, 90, matCol, '#faf3e0', 2, 4);
  ctx.strokeStyle = 'rgba(250, 243, 224, 0.35)';
  ctx.lineWidth = 1;
  for (let gx = 244; gx < 376; gx += 20) {
    ctx.beginPath(); ctx.moveTo(gx, 394); ctx.lineTo(gx, 480); ctx.stroke();
  }
  for (let gy = 412; gy < 482; gy += 20) {
    ctx.beginPath(); ctx.moveTo(226, gy); ctx.lineTo(374, gy); ctx.stroke();
  }
  // Open pocket watch & gears resting on cutting mat
  ctx.fillStyle = '#f0c869';
  ctx.beginPath();
  ctx.arc(296, 436, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#faf3e0';
  ctx.beginPath();
  ctx.arc(296, 436, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawGear(338, 446, 11, '#d9a441');
  drawGear(256, 424, 9, '#f0c869');

  // Precision screwdriver rack on right bench
  for (let i = 0; i < 5; i++) {
    fillStrokeRect(ctx, 412 + i * 24, 418, 10, 32, i % 2 === 0 ? '#d9483b' : '#2e5d8c', INK, 1.2, 3);
    fillStrokeRect(ctx, 415 + i * 24, 450, 4, 28, '#cfd8e3', INK, 1);
  }

  // DIFF clk-5 (132, 432) -> (200, 432): MOVED — Pocket Watch Loupe Eyepiece
  const loupeX = !shifted ? 132 : 200;
  ctx.save();
  ctx.translate(loupeX, 432);
  drawShadow(ctx, 2, 16, 20, 7, 0.3);
  ctx.fillStyle = '#242236';
  ctx.beginPath();
  ctx.moveTo(-18, 16); ctx.lineTo(18, 16); ctx.lineTo(12, -16); ctx.lineTo(-12, -16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // Brass lens ring & cyan glass
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(0, -16, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#85e8ff';
  ctx.beginPath();
  ctx.ellipse(0, -16, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Random brass shavings on bench
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = '#f0c869';
    ctx.fillRect(range(rng, 40, 560), range(rng, 496, 534), 4, 2);
  }
}

// ============================================================================
// ROOM 4: CARTOGRAPHER'S STUDIO
// ============================================================================
function paintCartographer(ctx, shifted, rng) {
  // Deep slate-indigo study wall
  ctx.fillStyle = gradV(ctx, 0, 320, [
    [0, '#161f38'],
    [0.65, '#243154'],
    [1, '#1d2744'],
  ]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Framed Grand World Wall Chart (upper center)
  fillStrokeRect(ctx, 198, 66, 242, 152, '#694329', INK, 2, 4);
  fillStrokeRect(ctx, 208, 76, 222, 132, '#f0e2c0', INK, 1.4, 2);
  // Subtle latitude/longitude grid
  ctx.strokeStyle = 'rgba(72, 62, 94, 0.25)';
  ctx.lineWidth = 1;
  for (let x = 236; x < 430; x += 28) {
    ctx.beginPath(); ctx.moveTo(x, 76); ctx.lineTo(x, 208); ctx.stroke();
  }
  for (let y = 104; y < 208; y += 26) {
    ctx.beginPath(); ctx.moveTo(208, y); ctx.lineTo(430, y); ctx.stroke();
  }
  // Stylised landmasses
  ctx.fillStyle = '#c9b487';
  ctx.strokeStyle = '#6b573b';
  ctx.beginPath();
  ctx.moveTo(228, 128); ctx.lineTo(262, 106); ctx.lineTo(298, 126); ctx.lineTo(286, 174); ctx.lineTo(244, 168);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(334, 108); ctx.lineTo(396, 98); ctx.lineTo(412, 148); ctx.lineTo(376, 184); ctx.lineTo(342, 156);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Dotted expedition sea route
  ctx.strokeStyle = '#383254';
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(272, 144); ctx.quadraticCurveTo(318, 122, 366, 148);
  ctx.stroke();
  ctx.setLineDash([]);

  // DIFF crt-6 (324, 152): RECOLORED — Surveyor Route Flags pinned on wall map (coral-red vs bright mint-gold)
  const flagCol = !shifted ? '#e85d4a' : '#2ec4b6';
  for (const [fx, fy] of [[292, 146], [324, 136], [358, 152]]) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(fx, fy + 16); ctx.lineTo(fx, fy - 10);
    ctx.stroke();
    ctx.fillStyle = flagCol;
    ctx.beginPath();
    ctx.moveTo(fx, fy - 10); ctx.lineTo(fx + 18, fy - 4); ctx.lineTo(fx, fy + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Left mahogany map-tube cubby cabinet
  fillStrokeRect(ctx, 42, 92, 132, 164, '#6e452b', INK, 1.8, 4);
  fillStrokeRect(ctx, 52, 102, 112, 144, '#362116', INK, 1.4, 2);
  // Cubby shelf divider
  fillStrokeRect(ctx, 52, 198, 112, 8, '#6e452b', INK, 1.2);
  drawBookRow(ctx, 58, 244, [16, 14, 18, 14, 16], [36, 40, 32, 38, 34], ['#7d3238', '#2a5a6e', '#b58735', '#426b58', '#56437a']);

  // DIFF crt-2 (108, 174): COUNT CHANGED — Rolled Map Tubes in cubby (6 vs 3)
  const tubes = !shifted
    ? [[74, 134], [108, 134], [142, 134], [74, 174], [108, 174], [142, 174]]
    : [[74, 174], [108, 174], [142, 174]];
  for (const [tx, ty] of tubes) {
    ctx.fillStyle = '#efe0be';
    ctx.beginPath();
    ctx.arc(tx, ty, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.strokeStyle = '#9c7848';
    ctx.beginPath();
    ctx.arc(tx, ty, 8, 0, Math.PI * 1.6);
    ctx.arc(tx, ty, 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Right wooden pedestal plinth
  fillStrokeRect(ctx, 456, 256, 76, 44, '#593724', INK, 1.8, 3);
  fillStrokeRect(ctx, 450, 248, 88, 10, '#784c31', INK, 1.6, 2);

  // DIFF crt-4 (494, 214): VANISHED — Brass Armillary Sphere on right plinth
  if (!shifted) {
    ctx.save();
    ctx.translate(494, 214);
    fillStrokeRect(ctx, -16, 26, 32, 8, '#d9a441', INK, 1.4, 2);
    ctx.strokeStyle = '#f0c869';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -2, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -2, 26, 9, 0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -2, 10, 26, -0.25, 0, Math.PI * 2);
    ctx.stroke();
    // Diagonal arrow axis
    ctx.strokeStyle = '#e85d4a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-26, 20); ctx.lineTo(26, -24);
    ctx.stroke();
    ctx.fillStyle = '#2ec4b6';
    ctx.beginPath();
    ctx.arc(0, -2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  // Grand Angled Cartographer Drafting Table (y = 288..550)
  fillStrokeRect(ctx, 18, 294, 564, 244, '#6e452b', INK, 2, 6);
  // Large parchment archipelago chart spread across table
  fillStrokeRect(ctx, 56, 310, 488, 206, '#f4ead2', '#9c7848', 2, 3);
  // Decorative double map border
  ctx.strokeStyle = '#564c73';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(66, 320, 468, 186);
  // Illustrated archipelago coastlines
  ctx.fillStyle = '#d4e6df';
  ctx.fillRect(67, 321, 466, 184);
  ctx.fillStyle = '#e8d4a2';
  ctx.strokeStyle = '#6e5232';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(86, 376); ctx.quadraticCurveTo(136, 328, 198, 356); ctx.quadraticCurveTo(222, 412, 166, 444); ctx.lineTo(94, 434);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(392, 344); ctx.quadraticCurveTo(466, 326, 514, 378); ctx.quadraticCurveTo(498, 434, 424, 418);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Rhumb lines radiating from compass center
  ctx.strokeStyle = 'rgba(56, 50, 84, 0.22)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(318, 368);
    ctx.lineTo(318 + Math.cos(a) * 190, 368 + Math.sin(a) * 130);
    ctx.stroke();
  }

  // Brass parallel ruler top-center of map
  fillStrokeRect(ctx, 212, 314, 128, 10, '#d9a441', INK, 1.3, 2);

  // DIFF crt-3 (318, 368): RESIZED / ROTATED — Compass Rose Medallion on chart
  const roseR = !shifted ? 24 : 36;
  const roseRot = !shifted ? 0 : 0.48;
  drawBrassCompassStar(ctx, 318, 368, roseR, roseRot, '#d9a441', '#2ec4b6');

  // DIFF crt-7 (112, 356): VANISHED — Emerald Ink Bottle on left drafting ledge
  if (!shifted) {
    ctx.save();
    ctx.translate(112, 356);
    drawShadow(ctx, 0, 16, 16, 5, 0.25);
    fillStrokeRect(ctx, -14, -6, 28, 24, '#248f74', INK, 1.6, 5);
    fillStrokeRect(ctx, -7, -16, 14, 10, '#44b898', INK, 1.4, 2);
    fillStrokeRect(ctx, -9, -22, 18, 6, '#232036', INK, 1.2, 2);
    // Quill feather resting inside bottle
    ctx.strokeStyle = '#faf3e0';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(2, -16); ctx.quadraticCurveTo(16, -34, 28, -42);
    ctx.stroke();
    ctx.restore();
  }

  // DIFF crt-1 (184, 436): RECOLORED — Wax Seal & Ribbon on lower-left charter (crimson vs emerald-teal)
  ctx.save();
  ctx.translate(184, 436);
  const sealCol = !shifted ? '#d6403a' : '#24a68e';
  const ribCol = !shifted ? '#f07160' : '#6ae0c9';
  // Ribbons
  ctx.fillStyle = ribCol;
  ctx.beginPath();
  ctx.moveTo(-10, 6); ctx.lineTo(-22, 30); ctx.lineTo(-10, 24); ctx.lineTo(-4, 32); ctx.lineTo(2, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(10, 6); ctx.lineTo(22, 30); ctx.lineTo(10, 24); ctx.lineTo(4, 32); ctx.lineTo(-2, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Wax circle
  ctx.fillStyle = sealCol;
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#f5ecd7';
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // DIFF crt-5 (388, 444) -> (462, 444): MOVED — Brass Drafting Protractor
  const protX = !shifted ? 388 : 462;
  ctx.save();
  ctx.translate(protX, 444);
  drawShadow(ctx, 2, 10, 28, 6, 0.25);
  ctx.fillStyle = 'rgba(240, 200, 105, 0.85)';
  ctx.beginPath();
  ctx.arc(0, 8, 28, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#d4e6df';
  ctx.beginPath();
  ctx.arc(0, 6, 15, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Degree notches
  for (let i = 1; i < 6; i++) {
    const a = Math.PI + (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 20, 8 + Math.sin(a) * 20);
    ctx.lineTo(Math.cos(a) * 27, 8 + Math.sin(a) * 27);
    ctx.stroke();
  }
  ctx.restore();

  // Deterministic ink flecks & map dots
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = 'rgba(70, 56, 90, 0.28)';
    ctx.beginPath();
    ctx.arc(range(rng, 80, 520), range(rng, 330, 495), 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ============================================================================
// ROOM 5: TRAIN CONDUCTOR'S CABIN
// ============================================================================
function paintCabin(ctx, shifted, rng) {
  // Rich mahogany vintage railcar walls
  ctx.fillStyle = gradV(ctx, 0, PANEL_H, [
    [0, '#4a2623'],
    [0.5, '#66342c'],
    [1, '#361b1c'],
  ]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Brass wall trim strips
  fillStrokeRect(ctx, 0, 54, PANEL_W, 8, '#d9a441', INK, 1.3);
  fillStrokeRect(ctx, 0, 326, PANEL_W, 8, '#d9a441', INK, 1.3);

  // Panoramic arched alpine window (center)
  ctx.save();
  roundRectPath(ctx, 182, 82, 236, 212, 22);
  ctx.clip();
  ctx.fillStyle = gradV(ctx, 82, 294, [
    [0, '#5a8ec9'],
    [0.55, '#a8d1e8'],
    [1, '#e8e2ce'],
  ]);
  ctx.fillRect(182, 82, 236, 212);
  // Clouds
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (const [cx, cy, cr] of [[224, 126, 22], [248, 122, 18], [358, 118, 24], [382, 124, 16]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();
  }
  // Snow-capped alpine peaks
  ctx.fillStyle = '#4f6d8a';
  ctx.beginPath();
  ctx.moveTo(176, 294); ctx.lineTo(234, 178); ctx.lineTo(302, 244); ctx.lineTo(368, 166); ctx.lineTo(426, 294);
  ctx.closePath();
  ctx.fill();
  // Central peak foreground
  ctx.fillStyle = '#38526e';
  ctx.beginPath();
  ctx.moveTo(220, 294); ctx.lineTo(302, 206); ctx.lineTo(384, 294);
  ctx.closePath();
  ctx.fill();
  // Snow caps
  ctx.fillStyle = '#f5f8fc';
  ctx.beginPath();
  ctx.moveTo(234, 178); ctx.lineTo(250, 204); ctx.lineTo(234, 198); ctx.lineTo(218, 206); ctx.closePath();
  ctx.moveTo(368, 166); ctx.lineTo(386, 196); ctx.lineTo(368, 188); ctx.lineTo(350, 198); ctx.closePath();
  ctx.moveTo(302, 206); ctx.lineTo(318, 226); ctx.lineTo(302, 220); ctx.lineTo(286, 226); ctx.closePath();
  ctx.fill();
  // Pine tree ridge at window bottom
  ctx.fillStyle = '#1f4d43';
  for (let tx = 186; tx <= 416; tx += 18) {
    const th = 20 + Math.floor(rng() * 14);
    ctx.beginPath();
    ctx.moveTo(tx, 294); ctx.lineTo(tx + 9, 294 - th); ctx.lineTo(tx + 18, 294);
    ctx.closePath();
    ctx.fill();
  }
  // DIFF cab-7 (302, 232): VANISHED — Alpine Peak Cairn & Red Flag on central mountain
  if (!shifted) {
    ctx.save();
    ctx.translate(302, 232);
    ctx.fillStyle = '#efe0be';
    ctx.beginPath();
    ctx.moveTo(-12, 14); ctx.lineTo(12, 14); ctx.lineTo(6, -6); ctx.lineTo(-6, -6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.strokeStyle = '#f5ecd7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -6); ctx.lineTo(0, -24);
    ctx.stroke();
    ctx.fillStyle = '#e85d4a';
    ctx.beginPath();
    ctx.moveTo(0, -24); ctx.lineTo(18, -18); ctx.lineTo(0, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Arched brass window frame + curtains
  roundRectPath(ctx, 182, 82, 236, 212, 22);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Overhead brass luggage racks (left & right)
  fillStrokeRect(ctx, 42, 182, 126, 10, '#d9a441', INK, 1.5, 3);
  fillStrokeRect(ctx, 426, 182, 134, 10, '#d9a441', INK, 1.5, 3);
  // Leather satchel on far left rack
  fillStrokeRect(ctx, 48, 144, 44, 38, '#8a4c2a', INK, 1.5, 5);
  fillStrokeRect(ctx, 62, 144, 16, 16, '#d9a441', INK, 1.2, 2);

  // DIFF cab-1 (124, 156): VANISHED — Conductor Cap on upper-left rack
  if (!shifted) {
    ctx.save();
    ctx.translate(124, 156);
    // Crown
    ctx.fillStyle = '#1b2848';
    ctx.beginPath();
    ctx.ellipse(0, -4, 24, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    // Band & gold braid
    fillStrokeRect(ctx, -18, 4, 36, 10, '#131b33', INK, 1.4, 2);
    fillStrokeRect(ctx, -18, 6, 36, 4, '#f0c869', null, 0);
    // Visor
    ctx.fillStyle = '#111420';
    ctx.beginPath();
    ctx.ellipse(0, 14, 20, 6, 0, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
    // Gold emblem star
    ctx.fillStyle = '#f0c869';
    ctx.beginPath();
    ctx.arc(0, -4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // DIFF cab-2 (474, 148): RECOLORED — Leather Valise on upper-right luggage rack (saddle tan vs deep teal-jade)
  ctx.save();
  ctx.translate(474, 148);
  const valCol = !shifted ? '#b86832' : '#1f7a73';
  const strapCol = !shifted ? '#663419' : '#f0c869';
  fillStrokeRect(ctx, -38, -22, 76, 54, valCol, INK, 1.8, 7);
  fillStrokeRect(ctx, -24, -22, 10, 54, strapCol, INK, 1.3);
  fillStrokeRect(ctx, 14, -22, 10, 54, strapCol, INK, 1.3);
  // Handle & brass corners
  ctx.strokeStyle = strapCol;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -22, 12, Math.PI, 0);
  ctx.stroke();
  fillStrokeRect(ctx, -8, -4, 16, 12, '#faf3e0', INK, 1.1, 2);
  ctx.restore();

  // Left wall timetable & brass gauge panel
  fillStrokeRect(ctx, 44, 224, 48, 86, '#efe0be', '#5c3922', 1.8, 3);
  ctx.fillStyle = '#383254';
  for (let ly = 236; ly <= 296; ly += 12) ctx.fillRect(52, ly, 32, 3);

  // DIFF cab-3 (118, 286): RESIZED / ROTATED — Steam Pressure Gauge on left wall
  ctx.save();
  ctx.translate(118, 286);
  const gR = !shifted ? 19 : 28;
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(0, 0, gR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#faf3e0';
  ctx.beginPath();
  ctx.arc(0, 0, gR * 0.78, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Needle angle changes noticeably
  const ang = !shifted ? -2.2 : 0.65;
  ctx.strokeStyle = '#e85d4a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * gR * 0.65, Math.sin(ang) * gR * 0.65);
  ctx.stroke();
  ctx.restore();

  // DIFF cab-6 (488, 288): RECOLORED — Signal Flag Pair racked on right wall (coral/gold vs indigo/mint)
  ctx.save();
  ctx.translate(488, 288);
  const f1 = !shifted ? '#e85d4a' : '#2f52a8';
  const f2 = !shifted ? '#f0c869' : '#2ec4b6';
  // Left crossed flag
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-24, 26); ctx.lineTo(16, -24);
  ctx.moveTo(24, 26); ctx.lineTo(-16, -24);
  ctx.stroke();
  ctx.fillStyle = f1;
  ctx.beginPath();
  ctx.moveTo(-16, -24); ctx.lineTo(-34, -10); ctx.lineTo(-18, 6); ctx.lineTo(-4, -10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = f2;
  ctx.beginPath();
  ctx.moveTo(16, -24); ctx.lineTo(34, -10); ctx.lineTo(18, 6); ctx.lineTo(4, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Tufted velvet cabin benches (left & right lower)
  fillStrokeRect(ctx, 20, 354, 138, 178, '#7a2335', INK, 2, 10);
  fillStrokeRect(ctx, 442, 354, 138, 178, '#7a2335', INK, 2, 10);
  // Gold cushion buttons
  for (const bx of [54, 96, 134, 466, 504, 546]) {
    ctx.fillStyle = '#f0c869';
    ctx.beginPath();
    ctx.arc(bx, 410, 4, 0, Math.PI * 2);
    ctx.arc(bx, 466, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Central mahogany fold-down cabin table
  fillStrokeRect(ctx, 136, 384, 396, 128, '#7d4b30', INK, 2, 8);
  // Cream lace runner on table
  fillStrokeRect(ctx, 180, 392, 312, 112, '#efe0be', '#c9b385', 1.5, 4);
  // Silver teapot & brass ticket puncher on left side of table
  ctx.fillStyle = '#d4dce6';
  ctx.beginPath();
  ctx.arc(224, 434, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  fillStrokeRect(ctx, 214, 408, 20, 7, '#f0c869', INK, 1.2, 2);
  // Ticket puncher
  fillStrokeRect(ctx, 212, 474, 46, 12, '#d9a441', INK, 1.4, 3);

  // DIFF cab-4 (324, 424): COUNT CHANGED — Fanned Punched Rail Tickets on table (5 vs 2)
  const ticketCount = !shifted ? 5 : 2;
  ctx.save();
  ctx.translate(324, 424);
  for (let i = 0; i < ticketCount; i++) {
    ctx.save();
    ctx.rotate((i - (ticketCount - 1) / 2) * 0.24);
    fillStrokeRect(ctx, -12, -26, 24, 42, i % 2 === 0 ? '#f7d88b' : '#f29e74', INK, 1.3, 2);
    ctx.fillStyle = '#232036';
    ctx.fillRect(-8, -16, 16, 3);
    ctx.fillRect(-8, -8, 12, 2);
    // Punched notch
    ctx.fillStyle = '#efe0be';
    ctx.beginPath();
    ctx.arc(12, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // DIFF cab-5 (432, 412) -> (504, 412): MOVED — Porcelain Teacup & Saucer
  const cupX = !shifted ? 432 : 504;
  ctx.save();
  ctx.translate(cupX, 412);
  drawShadow(ctx, 0, 20, 22, 7, 0.22);
  ctx.fillStyle = '#f8f5eb';
  ctx.beginPath();
  ctx.ellipse(0, 16, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // Cup handle
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(14, 2, 7, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  // Cup body with teal stripe
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI);
  ctx.lineTo(-15, -6); ctx.lineTo(15, -6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  fillStrokeRect(ctx, -14, -4, 28, 5, '#2ec4b6', null, 0);
  ctx.restore();
}

// ============================================================================
// ROOM 6: BAKER'S DAWN COUNTER
// ============================================================================
function paintBakery(ctx, shifted, rng) {
  // Warm cream & dawn-rose tiled bakery wall
  ctx.fillStyle = gradV(ctx, 0, 350, [
    [0, '#f7dfc0'],
    [0.55, '#f2cfa9'],
    [1, '#e6b892'],
  ]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Subway wall tiles
  ctx.strokeStyle = 'rgba(130, 82, 58, 0.22)';
  ctx.lineWidth = 1;
  for (let y = 76; y < 350; y += 26) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke();
    const off = (Math.floor(y / 26) % 2) * 24;
    for (let x = off; x < PANEL_W; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 26); ctx.stroke();
    }
  }

  // Striped linen bakery awning valance across top
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#c94c4c' : '#faf3e0';
    ctx.beginPath();
    ctx.rect(i * 50, 0, 50, 46);
    ctx.arc(i * 50 + 25, 46, 25, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }

  // Central slate chalkboard menu
  fillStrokeRect(ctx, 214, 86, 186, 118, '#6e452b', INK, 2, 5);
  fillStrokeRect(ctx, 224, 96, 166, 98, '#232938', INK, 1.4, 3);
  ctx.strokeStyle = 'rgba(250, 243, 224, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(240, 174); ctx.lineTo(374, 174);
  ctx.moveTo(256, 184); ctx.lineTo(358, 184);
  ctx.stroke();

  // DIFF bak-5 (308, 142): RESIZED / ROTATED — Golden Wheat Crest on chalkboard
  ctx.save();
  ctx.translate(308, 142);
  const sc = !shifted ? 1 : 1.45;
  const rot = !shifted ? 0 : 0.44;
  ctx.rotate(rot);
  ctx.scale(sc, sc);
  ctx.strokeStyle = '#f0c869';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 22); ctx.lineTo(0, -22);
  ctx.stroke();
  for (let i = -2; i <= 2; i++) {
    ctx.fillStyle = '#f0c869';
    ctx.beginPath();
    ctx.ellipse(-7, i * 8 - 4, 4, 7, -0.5, 0, Math.PI * 2);
    ctx.ellipse(7, i * 8 - 4, 4, 7, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Left wooden bakery shelves (jam jars + crusty bread boules)
  fillStrokeRect(ctx, 36, 242, 162, 12, '#7a4d30', INK, 1.6, 2);
  fillStrokeRect(ctx, 36, 326, 162, 12, '#7a4d30', INK, 1.6, 2);
  // Sourdough boules on lower left shelf
  for (const bx of [72, 122, 168]) {
    ctx.fillStyle = '#c97e3c';
    ctx.beginPath();
    ctx.arc(bx, 324, 21, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.strokeStyle = '#f5d9a4';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bx - 8, 310); ctx.lineTo(bx + 4, 316);
    ctx.moveTo(bx - 2, 307); ctx.lineTo(bx + 10, 313);
    ctx.stroke();
  }

  // DIFF bak-2 (124, 212): RECOLORED — Ceramic Jam Jars on upper-left shelf (ruby-coral vs teal-mint)
  const jamCol = !shifted ? '#d94848' : '#2ec4b6';
  const lidCol = !shifted ? '#f5ecd7' : '#f0c869';
  for (const jx of [76, 124, 172]) {
    fillStrokeRect(ctx, jx - 15, 200, 30, 42, jamCol, INK, 1.5, 6);
    fillStrokeRect(ctx, jx - 17, 192, 34, 10, lidCol, INK, 1.3, 3);
    fillStrokeRect(ctx, jx - 11, 212, 22, 14, '#faf3e0', INK, 1, 2);
  }

  // Right utensil brass rail + copper pots
  fillStrokeRect(ctx, 418, 122, 144, 7, '#d9a441', INK, 1.3, 2);
  // Copper skillet hanging left on rail
  ctx.fillStyle = '#c96f3b';
  ctx.beginPath();
  ctx.arc(440, 178, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  fillStrokeRect(ctx, 437, 129, 6, 34, '#6e452b', INK, 1.2);
  // Copper ladle right on rail
  fillStrokeRect(ctx, 524, 129, 6, 46, '#d97b42', INK, 1.2);
  ctx.fillStyle = '#d97b42';
  ctx.beginPath();
  ctx.arc(527, 182, 12, 0, Math.PI);
  ctx.fill();
  ctx.stroke();

  // DIFF bak-3 (478, 168): VANISHED — Hanging Brass Whisk on utensil rail
  if (!shifted) {
    ctx.save();
    ctx.translate(478, 168);
    fillStrokeRect(ctx, -4, -39, 8, 28, '#5c3922', INK, 1.3, 2);
    ctx.strokeStyle = '#f0c869';
    ctx.lineWidth = 2.2;
    for (const rx of [6, 12, 18]) {
      ctx.beginPath();
      ctx.ellipse(0, 12, rx * 0.72, 22, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Right Pretzel Wall Rack
  fillStrokeRect(ctx, 424, 244, 134, 72, '#8a5938', INK, 1.6, 4);
  // DIFF bak-7 (476, 282): COUNT CHANGED — Pretzel Rack Pegs (4 vs 2 pretzels)
  const pretzelCoords = !shifted
    ? [[450, 266], [492, 266], [534, 266], [492, 298]]
    : [[458, 280], [524, 280]];
  for (const [px, py] of pretzelCoords) {
    ctx.strokeStyle = '#b86828';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.arc(px - 6, py, 8, 0, Math.PI * 2);
    ctx.arc(px + 6, py, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#f5ecd7';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(px, py - 2, 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Marble Pastry Counter (y = 358..550)
  fillStrokeRect(ctx, 0, 358, PANEL_W, 192, '#ede9e0', INK, 2);
  // Subtle marble veining
  ctx.strokeStyle = 'rgba(130, 136, 152, 0.25)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 7; i++) {
    const my = 382 + i * 24;
    ctx.beginPath();
    ctx.moveTo(20, my);
    ctx.bezierCurveTo(180, my - 12, 360, my + 18, 580, my - 6);
    ctx.stroke();
  }

  // Tiered brass pastry stand center
  fillStrokeRect(ctx, 296, 304, 12, 92, '#d9a441', INK, 1.5);
  fillStrokeRect(ctx, 268, 392, 68, 12, '#d9a441', INK, 1.5, 3);
  fillStrokeRect(ctx, 228, 366, 148, 10, '#faf3e0', INK, 1.5, 4);
  fillStrokeRect(ctx, 248, 326, 108, 10, '#faf3e0', INK, 1.5, 4);

  // DIFF bak-1 (302, 354): COUNT CHANGED — Glazed Berry Tarts on tiered stand (5 vs 2)
  const tarts = !shifted
    ? [[274, 318], [302, 318], [330, 318], [262, 358], [342, 358]]
    : [[274, 318], [342, 358]];
  for (const [tx, ty] of tarts) {
    ctx.fillStyle = '#d99848';
    ctx.beginPath();
    ctx.moveTo(tx - 15, ty + 8); ctx.lineTo(tx + 15, ty + 8); ctx.lineTo(tx + 12, ty - 2); ctx.lineTo(tx - 12, ty - 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#c93852';
    ctx.beginPath();
    ctx.ellipse(tx, ty - 3, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Flour bowl & dusted dough mound
  ctx.fillStyle = '#c97642';
  ctx.beginPath();
  ctx.arc(82, 404, 24, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.stroke();

  // DIFF bak-4 (142, 444) -> (224, 444): MOVED — Wooden Rolling Pin on marble slab
  const pinX = !shifted ? 142 : 224;
  ctx.save();
  ctx.translate(pinX, 444);
  drawShadow(ctx, 0, 12, 38, 6, 0.22);
  fillStrokeRect(ctx, -44, -6, 16, 12, '#c94c4c', INK, 1.4, 4);
  fillStrokeRect(ctx, 28, -6, 16, 12, '#c94c4c', INK, 1.4, 4);
  fillStrokeRect(ctx, -28, -12, 56, 24, '#d9a463', INK, 1.6, 5);
  ctx.restore();

  // DIFF bak-6 (484, 426): RECOLORED — Tied Pastry Box lower-right (blush-coral vs royal indigo)
  ctx.save();
  ctx.translate(484, 426);
  const boxCol = !shifted ? '#e8766a' : '#2f4582';
  const twineCol = !shifted ? '#f0c869' : '#5ce1d2';
  drawShadow(ctx, 0, 32, 40, 8, 0.25);
  fillStrokeRect(ctx, -36, -24, 72, 52, boxCol, INK, 1.8, 4);
  fillStrokeRect(ctx, -40, -28, 80, 14, boxCol, INK, 1.8, 3);
  fillStrokeRect(ctx, -6, -28, 12, 56, twineCol, INK, 1.3);
  // Bow loop
  ctx.strokeStyle = twineCol;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(-10, -33, 9, 5, -0.3, 0, Math.PI * 2);
  ctx.ellipse(10, -33, 9, 5, 0.3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Flour speckles
  for (let i = 0; i < 20; i++) {
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(range(rng, 40, 360), range(rng, 450, 530), 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ============================================================================
// ROOM 7: AQUARIUM GALLERY
// ============================================================================
function paintAquarium(ctx, shifted, rng) {
  // Deep ocean-slate exhibition hall wall
  ctx.fillStyle = gradV(ctx, 0, 410, [
    [0, '#0a1628'],
    [0.7, '#132642'],
    [1, '#1a2f4d'],
  ]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  // Terrazzo gallery floor (y = 408..550)
  fillStrokeRect(ctx, 0, 408, PANEL_W, 142, '#22354f', INK, 1.8);
  // Inlaid brass floor compass ring
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(300, 504, 160, 28, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Three grand arched viewing tanks (left, center, right)
  const tankRects = [
    { x: 34, w: 164 },
    { x: 218, w: 164 },
    { x: 402, w: 164 },
  ];

  tankRects.forEach((t, idx) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(t.x + t.w / 2, 138, t.w / 2, Math.PI, 0);
    ctx.lineTo(t.x + t.w, 378);
    ctx.lineTo(t.x, 378);
    ctx.closePath();
    ctx.clip();

    // Glowing reef water gradient
    ctx.fillStyle = gradV(ctx, 56, 378, [
      [0, idx === 1 ? '#1e88a8' : '#187599'],
      [0.65, '#124e78'],
      [1, '#0b2f52'],
    ]);
    ctx.fillRect(t.x, 56, t.w, 326);

    // Caustic light shafts
    ctx.fillStyle = 'rgba(130, 236, 245, 0.16)';
    ctx.beginPath();
    ctx.moveTo(t.x + 24, 56); ctx.lineTo(t.x + 76, 56);
    ctx.lineTo(t.x + 42, 360); ctx.lineTo(t.x + 4, 360);
    ctx.closePath();
    ctx.fill();

    // Sandy reef floor
    ctx.fillStyle = '#d6c194';
    ctx.beginPath();
    ctx.moveTo(t.x, 378);
    ctx.quadraticCurveTo(t.x + t.w / 2, 344, t.x + t.w, 378);
    ctx.closePath();
    ctx.fill();

    // Swaying kelp fronds
    for (let k = 0; k < 4; k++) {
      const kx = t.x + 22 + k * 40;
      ctx.strokeStyle = k % 2 === 0 ? '#2b9c74' : '#3fc291';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(kx, 376);
      ctx.quadraticCurveTo(kx - 10, 328, kx + 6, 286 + (k % 2) * 20);
      ctx.stroke();
    }

    // Bubble streams
    for (let b = 0; b < 10; b++) {
      ctx.strokeStyle = 'rgba(210, 248, 255, 0.55)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(t.x + range(rng, 16, t.w - 16), range(rng, 90, 340), range(rng, 2, 5), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Brass arch surround & plaque beneath each tank
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(t.x + t.w / 2, 138, t.w / 2, Math.PI, 0);
    ctx.lineTo(t.x + t.w, 378);
    ctx.lineTo(t.x, 378);
    ctx.closePath();
    ctx.stroke();
    fillStrokeRect(ctx, t.x + 46, 386, 72, 16, '#c9973b', INK, 1.2, 3);
  });

  // TANK 1 (Left):
  // DIFF aqr-1 (132, 224): RECOLORED — Striped Angelfish (golden-yellow vs coral-red)
  ctx.save();
  ctx.translate(132, 224);
  const fishBody = !shifted ? '#f2c144' : '#e8504a';
  const fishStripe = !shifted ? '#1b2848' : '#faf3e0';
  ctx.fillStyle = fishBody;
  ctx.beginPath();
  ctx.moveTo(26, 0); ctx.lineTo(-4, -26); ctx.lineTo(-14, 0); ctx.lineTo(-4, 26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Tail fin
  ctx.beginPath();
  ctx.moveTo(-14, 0); ctx.lineTo(-28, -12); ctx.lineTo(-28, 12); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Vertical stripes
  ctx.fillStyle = fishStripe;
  ctx.fillRect(-4, -18, 5, 36);
  ctx.fillRect(7, -12, 4, 24);
  ctx.fillStyle = '#0e1320';
  ctx.beginPath();
  ctx.arc(15, -3, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // DIFF aqr-2 (136, 352): VANISHED — Sunken Clay Amphora in left tank
  if (!shifted) {
    ctx.save();
    ctx.translate(136, 352);
    ctx.rotate(-0.32);
    ctx.fillStyle = '#c97448';
    ctx.beginPath();
    ctx.ellipse(0, 4, 14, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    fillStrokeRect(ctx, -6, -22, 12, 10, '#c97448', INK, 1.3, 2);
    ctx.strokeStyle = '#c97448';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-11, -10, 6, Math.PI * 0.5, Math.PI * 1.5);
    ctx.arc(11, -10, 6, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    ctx.restore();
  }

  // TANK 2 (Center):
  // DIFF aqr-3 (306, 198): COUNT CHANGED — Glowing Jellyfish (4 vs 2)
  const jellies = !shifted
    ? [[256, 174], [304, 162], [344, 192], [284, 228]]
    : [[274, 176], [332, 214]];
  for (const [jx, jy] of jellies) {
    ctx.fillStyle = 'rgba(240, 152, 214, 0.85)';
    ctx.beginPath();
    ctx.arc(jx, jy, 14, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#faf3e0';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(248, 186, 232, 0.8)';
    for (const tx of [-8, -3, 3, 8]) {
      ctx.beginPath();
      ctx.moveTo(jx + tx, jy);
      ctx.quadraticCurveTo(jx + tx + 4, jy + 12, jx + tx - 2, jy + 22);
      ctx.stroke();
    }
  }

  // TANK 3 (Right):
  // DIFF aqr-4 (474, 218): RESIZED / ROTATED — Sea Turtle
  ctx.save();
  ctx.translate(474, 218);
  const tScale = !shifted ? 0.92 : 1.32;
  const tRot = !shifted ? -0.1 : -0.68;
  ctx.rotate(tRot);
  ctx.scale(tScale, tScale);
  // Flippers & head
  ctx.fillStyle = '#48b88a';
  ctx.beginPath();
  ctx.ellipse(22, 0, 9, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(4, -18, 6, 14, 0.4, 0, Math.PI * 2);
  ctx.ellipse(4, 18, 6, 14, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.stroke();
  // Shell
  ctx.fillStyle = '#2d7a5e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#f0c869';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // DIFF aqr-7 (478, 348): VANISHED — Golden Seahorse in right tank
  if (!shifted) {
    ctx.save();
    ctx.translate(478, 348);
    ctx.fillStyle = '#f0c869';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -14, 7, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Snout
    fillStrokeRect(ctx, 5, -16, 10, 4, '#f0c869', INK, 1.2, 2);
    // Curved body & curled tail
    ctx.strokeStyle = '#f0c869';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -8); ctx.bezierCurveTo(-12, 0, 10, 14, -2, 22);
    ctx.stroke();
    ctx.restore();
  }

  // Gallery floor stanchion posts & velvet rope (left side)
  for (const sx of [72, 240, 456, 548]) {
    fillStrokeRect(ctx, sx - 10, 492, 20, 8, '#d9a441', INK, 1.3, 3);
    fillStrokeRect(ctx, sx - 3, 440, 6, 54, '#d9a441', INK, 1.2);
    ctx.fillStyle = '#f0c869';
    ctx.beginPath();
    ctx.arc(sx, 438, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.stroke();
  }
  // Right rope (constant)
  ctx.strokeStyle = '#c9384a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(456, 448); ctx.quadraticCurveTo(502, 474, 548, 448);
  ctx.stroke();

  // DIFF aqr-6 (158, 464): RECOLORED — Left Stanchion Velvet Rope (crimson-coral vs emerald-mint)
  ctx.strokeStyle = !shifted ? '#e84855' : '#2ec4b6';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(72, 448); ctx.quadraticCurveTo(156, 482, 240, 448);
  ctx.stroke();

  // Center floor pedestal for Nautilus Shell
  fillStrokeRect(ctx, 266, 488, 142, 34, '#364d6e', '#d9a441', 1.8, 4);

  // DIFF aqr-5 (298, 466) -> (374, 466): MOVED — Nautilus Display Shell on pedestal
  const shellX = !shifted ? 298 : 374;
  ctx.save();
  ctx.translate(shellX, 466);
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath();
  ctx.arc(0, 0, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.strokeStyle = '#c97448';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(2, 0, 12, 0, Math.PI * 1.5);
  ctx.arc(2, 2, 6, 0, Math.PI * 1.6);
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// ROOM 8: ROOFTOP GARDEN
// ============================================================================
function paintRooftop(ctx, shifted, rng) {
  // Twilight indigo sky gradient
  ctx.fillStyle = gradV(ctx, 0, 310, [
    [0, '#121836'],
    [0.55, '#252d5c'],
    [1, '#5c4b75'],
  ]);
  ctx.fillRect(0, 0, PANEL_W, 310);
  drawStarField(ctx, rng, 18, 18, 564, 156, 50);

  // Distant city skyline silhouettes with illuminated windows
  const buildings = [
    [16, 174, 58, 136], [76, 144, 52, 166], [134, 186, 64, 124],
    [206, 152, 54, 158], [268, 192, 72, 118], [348, 148, 56, 162],
    [412, 178, 66, 132], [484, 156, 54, 154], [542, 184, 48, 126],
  ];
  buildings.forEach(([bx, by, bw, bh], bi) => {
    ctx.fillStyle = bi % 2 === 0 ? '#1b2042' : '#232852';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#f0c869';
    for (let wy = by + 12; wy < 280; wy += 18) {
      for (let wx = bx + 8; wx < bx + bw - 10; wx += 14) {
        if ((wx + wy + bi) % 3 !== 0) ctx.fillRect(wx, wy, 5, 7);
      }
    }
  });

  // Terracotta parapet wall & rooftop flagstones
  fillStrokeRect(ctx, 0, 294, PANEL_W, 52, '#8c4b3a', INK, 1.8);
  fillStrokeRect(ctx, 0, 286, PANEL_W, 12, '#c98863', INK, 1.5);
  fillStrokeRect(ctx, 0, 346, PANEL_W, 204, '#3a3952', INK, 1.8);
  // Flagstone grid lines
  ctx.strokeStyle = 'rgba(20, 22, 38, 0.45)';
  ctx.lineWidth = 1.4;
  for (let y = 384; y < PANEL_H; y += 38) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL_W, y); ctx.stroke();
  }
  for (let x = 64; x < PANEL_W; x += 78) {
    ctx.beginPath(); ctx.moveTo(x, 346); ctx.lineTo(x, PANEL_H); ctx.stroke();
  }

  // Cedar timber pergola beams overhead
  fillStrokeRect(ctx, 56, 74, 16, 272, '#5c3926', INK, 1.7);
  fillStrokeRect(ctx, 528, 74, 16, 272, '#5c3926', INK, 1.7);
  fillStrokeRect(ctx, 32, 68, 536, 18, '#6e452b', INK, 1.8, 3);
  // Small round Edison string bulbs (NOT lanterns)
  ctx.strokeStyle = '#241e33';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(72, 86); ctx.quadraticCurveTo(300, 128, 528, 86);
  ctx.stroke();
  for (let i = 1; i <= 7; i++) {
    const t = i / 8;
    const bx = 72 + t * 456;
    const by = 86 + 4 * t * (1 - t) * 42;
    ctx.fillStyle = '#fff0b3';
    ctx.beginPath();
    ctx.arc(bx, by + 4, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // DIFF rof-6 (308, 128): RECOLORED — Wisteria Blossoms hanging from pergola (lavender-violet vs coral-peach)
  const wistMain = !shifted ? '#a78bfa' : '#f28466';
  const wistLight = !shifted ? '#d8c4ff' : '#ffc2a8';
  for (const [wx, wy, len] of [[254, 92, 42], [282, 92, 56], [308, 92, 62], [336, 92, 54], [362, 92, 40]]) {
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = k % 2 === 0 ? wistMain : wistLight;
      ctx.beginPath();
      ctx.arc(wx + (k % 2 === 0 ? -4 : 4), wy + k * (len / 5), 8 - k * 0.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // DIFF rof-1 (124, 146): RESIZED / ROTATED — Brass Weathervane atop left post
  ctx.save();
  ctx.translate(124, 146);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 32); ctx.lineTo(0, -24);
  ctx.stroke();
  const wScale = !shifted ? 0.95 : 1.4;
  const wRot = !shifted ? 0 : Math.PI + 0.25;
  ctx.rotate(wRot);
  ctx.scale(wScale, wScale);
  ctx.strokeStyle = '#f0c869';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-24, 0); ctx.lineTo(24, 0);
  ctx.stroke();
  // Arrowhead & tail vane
  ctx.fillStyle = '#e85d4a';
  ctx.beginPath();
  ctx.moveTo(28, 0); ctx.lineTo(14, -8); ctx.lineTo(14, 8); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f0c869';
  ctx.beginPath();
  ctx.moveTo(-24, 0); ctx.lineTo(-14, -10); ctx.lineTo(-8, -10); ctx.lineTo(-14, 0); ctx.lineTo(-8, 10); ctx.lineTo(-14, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // DIFF rof-2 (478, 178): VANISHED — Cedar Birdhouse on right pergola post
  if (!shifted) {
    ctx.save();
    ctx.translate(478, 178);
    fillStrokeRect(ctx, -18, -8, 36, 34, '#a66941', INK, 1.6, 2);
    ctx.fillStyle = '#2ec4b6';
    ctx.beginPath();
    ctx.moveTo(-24, -8); ctx.lineTo(0, -28); ctx.lineTo(24, -8); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#1b1829';
    ctx.beginPath();
    ctx.arc(0, 8, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Left raised cedar planter box
  fillStrokeRect(ctx, 52, 356, 166, 54, '#7d4c2d', INK, 1.8, 4);
  fillStrokeRect(ctx, 56, 348, 158, 12, '#9e6540', INK, 1.4, 2);

  // DIFF rof-3 (134, 336): COUNT CHANGED — Blooming Sunflowers in cedar planter (5 vs 2)
  const flowerXs = !shifted ? [76, 104, 134, 164, 192] : [96, 170];
  for (const fx of flowerXs) {
    const fy = 316 + (fx % 3) * 4;
    ctx.strokeStyle = '#388e5c';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(fx, 352); ctx.lineTo(fx, fy);
    ctx.stroke();
    for (let p = 0; p < 8; p++) {
      const a = (p * Math.PI) / 4;
      ctx.fillStyle = '#f5c742';
      ctx.beginPath();
      ctx.ellipse(fx + Math.cos(a) * 10, fy + Math.sin(a) * 10, 4.5, 7, a + Math.PI / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#4f2c1b';
    ctx.beginPath();
    ctx.arc(fx, fy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Right terrace wooden garden bench
  fillStrokeRect(ctx, 398, 336, 148, 22, '#6e452b', INK, 1.6, 3);
  fillStrokeRect(ctx, 392, 372, 160, 14, '#7d4f32', INK, 1.6, 3);
  fillStrokeRect(ctx, 404, 386, 10, 30, '#4f2e1d', INK, 1.4);
  fillStrokeRect(ctx, 530, 386, 10, 30, '#4f2e1d', INK, 1.4);

  // DIFF rof-4 (472, 358): RECOLORED — Bistro Bench Cushions (coral-terracotta vs bright teal-mint)
  const cushCol = !shifted ? '#e05a4f' : '#2ec4b6';
  fillStrokeRect(ctx, 406, 352, 62, 22, cushCol, INK, 1.5, 6);
  fillStrokeRect(ctx, 476, 352, 62, 22, cushCol, INK, 1.5, 6);

  // Wrought-iron bistro table center-front with open atlas & cups
  ctx.strokeStyle = '#1e2030';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(300, 412); ctx.lineTo(300, 476);
  ctx.moveTo(276, 480); ctx.lineTo(324, 480);
  ctx.stroke();
  ctx.fillStyle = '#efe0be';
  ctx.beginPath();
  ctx.ellipse(300, 404, 48, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  // Small potted olive tree far left front
  drawPottedPlant(ctx, 84, 478, '#c96f44', '#4e8a6b', 1.25);

  // DIFF rof-5 (248, 456) -> (326, 456): MOVED — Terracotta Pot Stack on flagstones
  const potX = !shifted ? 248 : 326;
  ctx.save();
  ctx.translate(potX, 456);
  drawShadow(ctx, 0, 26, 22, 6, 0.3);
  for (const [py, w] of [[10, 18], [-6, 15], [-20, 12]]) {
    ctx.fillStyle = '#c96b42';
    ctx.beginPath();
    ctx.moveTo(-w, py - 8); ctx.lineTo(w, py - 8); ctx.lineTo(w - 4, py + 12); ctx.lineTo(-w + 4, py + 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    fillStrokeRect(ctx, -w - 2, py - 12, (w + 2) * 2, 5, '#d97b52', INK, 1.2, 2);
  }
  ctx.restore();

  // DIFF rof-7 (488, 462): VANISHED — Stone Garden Sundial lower-right
  if (!shifted) {
    ctx.save();
    ctx.translate(488, 462);
    drawShadow(ctx, 0, 34, 24, 7, 0.3);
    fillStrokeRect(ctx, -18, 22, 36, 12, '#a8a296', INK, 1.5, 2);
    fillStrokeRect(ctx, -10, -8, 20, 32, '#bfb8aa', INK, 1.5, 2);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.ellipse(0, -10, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Brass gnomon fin
    ctx.fillStyle = '#f0c869';
    ctx.beginPath();
    ctx.moveTo(0, -10); ctx.lineTo(14, -26); ctx.lineTo(14, -10); ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

const ROOM_PAINTERS = {
  observatory: paintObservatory,
  greenhouse: paintGreenhouse,
  clockmaker: paintClockmaker,
  cartographer: paintCartographer,
  cabin: paintCabin,
  bakery: paintBakery,
  aquarium: paintAquarium,
  rooftop: paintRooftop,
};

/**
 * Paint a full 600x550 room plate onto ctx.
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} roomId
 * @param {boolean} shifted - false for ORIGINAL plate, true for SHIFTED COPY
 * @param {number} seed - deterministic seed for ambient stars/grain/foliage
 */
export function paintRoomPlate(ctx, roomId, shifted, seed = 7) {
  ctx.save();
  ctx.clearRect(0, 0, PANEL_W, PANEL_H);
  const rng = createRng(hashSeed(seed, roomId));
  const painter = ROOM_PAINTERS[roomId] ?? paintObservatory;
  painter(ctx, Boolean(shifted), rng);
  drawParchmentBorderDetails(ctx, createRng(hashSeed(seed, `${roomId}-grain`)));
  ctx.restore();
}
