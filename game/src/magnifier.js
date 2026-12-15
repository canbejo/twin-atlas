// 2x Optical Brass Magnifier Loupe for inspecting fine details on either survey plate.

import { PANEL_W, PANEL_H } from './room-catalog.js';

export function drawMagnifierLoupe(ctx, sourceCanvas, panelRect, plateX, plateY, opts = {}) {
  const radius = opts.radius ?? 48;
  const zoom = opts.zoom ?? 2.0;

  // Compute screen center inside panelRect
  const targetScreenX = panelRect.x + (plateX / PANEL_W) * panelRect.w;
  const targetScreenY = panelRect.y + (plateY / PANEL_H) * panelRect.h;

  // Place compact loupe toward bottom-right of target so upper markers and central props stay unobstructed
  const pad = radius + 12;
  const bottomPad = radius + 18;
  let cx = targetScreenX + 52;
  let cy = targetScreenY + 76;
  if (cx > panelRect.x + panelRect.w - pad) cx = panelRect.x + panelRect.w - pad;
  if (cx < panelRect.x + pad) cx = panelRect.x + pad;
  if (cy > panelRect.y + panelRect.h - bottomPad) cy = panelRect.y + panelRect.h - bottomPad;
  if (cy < panelRect.y + pad) cy = panelRect.y + pad;

  // If clamping caused the loupe to overlap the exact target point, shift horizontally away from target
  if (Math.hypot(cx - targetScreenX, cy - targetScreenY) < radius + 14) {
    const leftAlt = targetScreenX - radius - 26;
    const upAlt = targetScreenY - radius - 26;
    if (leftAlt >= panelRect.x + pad) cx = leftAlt;
    else if (upAlt >= panelRect.y + pad) cy = upAlt;
  }

  ctx.save();

  // Sighting leader line from target spot to loupe rim
  ctx.strokeStyle = 'rgba(240, 200, 105, 0.9)';
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(targetScreenX, targetScreenY);
  ctx.lineTo(cx, cy);
  ctx.stroke();
  ctx.setLineDash([]);

  // Target pinpoint crosshair ring on plate
  ctx.strokeStyle = '#5ce1d2';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(targetScreenX, targetScreenY, 10, 0, Math.PI * 2);
  ctx.stroke();

  // Drop shadow under brass loupe
  ctx.fillStyle = 'rgba(8, 12, 26, 0.5)';
  ctx.beginPath();
  ctx.arc(cx + 4, cy + 7, radius + 6, 0, Math.PI * 2);
  ctx.fill();

  // Clipped 2x zoomed view from offscreen plate buffer
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = '#141c34';
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  const srcHalf = radius / zoom;
  const sx = plateX - srcHalf;
  const sy = plateY - srcHalf;
  ctx.drawImage(
    sourceCanvas,
    sx,
    sy,
    srcHalf * 2,
    srcHalf * 2,
    cx - radius,
    cy - radius,
    radius * 2,
    radius * 2
  );

  // Optical glass vignette & subtle reticle
  const vig = ctx.createRadialGradient(cx, cy, radius * 0.55, cx, cy, radius);
  vig.addColorStop(0, 'rgba(255,255,255,0)');
  vig.addColorStop(1, 'rgba(12, 22, 42, 0.35)');
  ctx.fillStyle = vig;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

  // Precision crosshair inside lens
  ctx.strokeStyle = 'rgba(92, 225, 210, 0.65)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(cx - 16, cy); ctx.lineTo(cx - 5, cy);
  ctx.moveTo(cx + 5, cy); ctx.lineTo(cx + 16, cy);
  ctx.moveTo(cx, cy - 16); ctx.lineTo(cx, cy - 5);
  ctx.moveTo(cx, cy + 5); ctx.lineTo(cx, cy + 16);
  ctx.stroke();

  // Glass specular crescent
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.beginPath();
  ctx.ellipse(cx - radius * 0.28, cy - radius * 0.36, radius * 0.48, radius * 0.2, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Double brass bezel ring
  ctx.strokeStyle = '#9c6f22';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 1.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#f0c869';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 1.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#1c182c';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 4.5, 0, Math.PI * 2);
  ctx.stroke();

  // Compact brass label tag "2x LENS"
  ctx.fillStyle = '#15203d';
  ctx.strokeStyle = '#f0c869';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(cx - 28, cy + radius - 8, 56, 17, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f0c869';
  ctx.font = 'bold 10px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('2x LENS', cx, cy + radius + 1);

  ctx.restore();
}
