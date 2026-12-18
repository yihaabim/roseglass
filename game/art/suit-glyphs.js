// Suit marks: Ruby triangle, Cobalt circle, Amber hexagon, Verdant diamond — each in its own colour,
// so a suit reads by shape alone in grey and by colour alone at a glance.
import { SUITS } from '../rules/suits-counter-wheel.js';
import { fillGlass, strokeLead } from './glass-paint.js';

export function suitPath(ctx, suit, x, y, r) {
  ctx.beginPath();
  const shape = SUITS[suit].shape;
  if (shape === 'triangle') {
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.95, y + r * 0.72);
    ctx.lineTo(x - r * 0.95, y + r * 0.72);
  } else if (shape === 'circle') {
    ctx.arc(x, y, r * 0.86, 0, Math.PI * 2);
  } else if (shape === 'hexagon') {
    for (let k = 0; k < 6; k++) {
      const a = Math.PI / 6 + (k * Math.PI) / 3;
      const px = x + Math.cos(a) * r * 0.92, py = y + Math.sin(a) * r * 0.92;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
  } else {
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.78, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r * 0.78, y);
  }
  ctx.closePath();
}

/** A suit mark as a small jewel of glass with a lead edge. */
export function drawSuitJewel(ctx, suit, x, y, r, glow = 0.3) {
  suitPath(ctx, suit, x, y, r);
  fillGlass(ctx, SUITS[suit], { x: x - r, y: y - r, w: r * 2, h: r * 2 }, glow);
  suitPath(ctx, suit, x, y, r);
  strokeLead(ctx, Math.max(1.5, r * 0.16));
}

/** A flat suit mark, for small text-sized use. */
export function drawSuitFlat(ctx, suit, x, y, r, color) {
  suitPath(ctx, suit, x, y, r);
  ctx.fillStyle = color || SUITS[suit].glass;
  ctx.fill();
  ctx.lineWidth = Math.max(1, r * 0.18);
  ctx.strokeStyle = 'rgba(30,20,10,0.75)';
  ctx.stroke();
}
