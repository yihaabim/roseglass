// Painting glass: every coloured surface in Roseglass is drawn as leaded stained glass — a mottled pane
// with a bright streak where the light catches it, held in a dark lead came with a thin gold edge.
import { SUITS } from '../rules/suits-counter-wheel.js';

let mottle = null;

/** A small tileable texture of seeds and bubbles in the glass, made once. */
function mottlePattern(ctx) {
  if (mottle) return ctx.createPattern(mottle, 'repeat');
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d');
  let s = 9;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 140; i++) {
    const x = r() * 96, y = r() * 96, rad = 1 + r() * 7;
    const grd = g.createRadialGradient(x, y, 0, x, y, rad);
    const a = 0.05 + r() * 0.12;
    grd.addColorStop(0, r() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`);
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd;
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  mottle = c;
  return ctx.createPattern(c, 'repeat');
}

/** Fill the current path as coloured glass. `glow` 0..1 brightens it as if the sun shines through. */
export function fillGlass(ctx, colors, box, glow = 0) {
  const { x, y, w, h } = box;
  const g = ctx.createLinearGradient(x, y, x + w * 0.7, y + h);
  g.addColorStop(0, mix(colors.light, '#ffffff', glow * 0.5));
  g.addColorStop(0.45, mix(colors.glass, colors.light, glow * 0.6));
  g.addColorStop(1, mix(colors.deep, colors.glass, glow * 0.7));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = mottlePattern(ctx);
  ctx.globalAlpha = 0.9;
  ctx.fillRect(x, y, w, h);
  // the bright streak where light catches the pane
  ctx.globalAlpha = 0.18 + glow * 0.25;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.12, y);
  ctx.lineTo(x + w * 0.34, y);
  ctx.lineTo(x + w * 0.06, y + h);
  ctx.lineTo(x - w * 0.16, y + h);
  ctx.closePath();
  ctx.fill();
  if (glow > 0) {
    const rg = ctx.createRadialGradient(x + w * 0.5, y + h * 0.4, 0, x + w * 0.5, y + h * 0.4, Math.max(w, h) * 0.7);
    rg.addColorStop(0, `rgba(255,250,220,${0.55 * glow})`);
    rg.addColorStop(1, 'rgba(255,250,220,0)');
    ctx.globalAlpha = 1;
    ctx.fillStyle = rg;
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
}

/** Stroke the current path as a lead came: dark core, soft shadow, thin gold catch-light. */
export function strokeLead(ctx, width = 4, gold = false) {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(20,16,12,0.35)';
  ctx.lineWidth = width + 3;
  ctx.stroke();
  ctx.strokeStyle = gold ? '#7a5a12' : '#2b2622';
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.strokeStyle = gold ? '#ffd76a' : 'rgba(255,240,210,0.35)';
  ctx.lineWidth = Math.max(1, width * 0.28);
  ctx.stroke();
  ctx.restore();
}

export function suitColors(suit) {
  return SUITS[suit];
}

export const CLEAR_GLASS = { glass: '#d6e2dc', light: '#f7fbf2', deep: '#9fb3ad' };

/** Blend two #rrggbb colours. */
export function mix(a, b, t) {
  const pa = parse(a), pb = parse(b);
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * Math.max(0, Math.min(1, t))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function parse(c) {
  if (c.startsWith('rgb')) return c.match(/\d+/g).slice(0, 3).map(Number);
  const h = c.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
