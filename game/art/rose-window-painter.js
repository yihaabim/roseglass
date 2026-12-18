// The hero of the table: a stone rose window of eight glass petals around a medallion that holds the
// glazier's Light. Lit petals blaze where the beam falls; the petals it reaches next wear a dashed gold ring;
// leaded panes wear gold came; chipped panes show their cracks; empty petals are clear quarry glass.
import { SERIF } from '../ui/text-style.js';
import { SUITS } from '../rules/suits-counter-wheel.js';
import { ROMAN, isLeaded } from '../rules/rose-window.js';
import { fillGlass, strokeLead, CLEAR_GLASS, mix } from './glass-paint.js';

const BACK_GLASS = { glass: '#23408a', light: '#5f86d8', deep: '#0e1d4a' };
import { drawMotif } from './pane-motifs.js';
import { suitPath } from './suit-glyphs.js';

const TAU = Math.PI * 2;

export function petalAngle(i) {
  return -Math.PI / 2 + (i * TAU) / 8;
}

function polar(cx, cy, a, r) {
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
}

export function petalPath(ctx, cx, cy, R, i, inset = 0) {
  const a = petalAngle(i);
  const r0 = R * 0.4 + inset, r1 = R * 0.97 - inset;
  const spread = 0.36 - inset / R;
  const p0 = polar(cx, cy, a, r0);
  const l1 = polar(cx, cy, a - spread, R * 0.72);
  const c1 = polar(cx, cy, a - spread * 1.15, R * 0.5);
  const tipCl = polar(cx, cy, a - spread * 0.85, r1 * 1.02);
  const tip = polar(cx, cy, a, r1);
  const tipCr = polar(cx, cy, a + spread * 0.85, r1 * 1.02);
  const r1p = polar(cx, cy, a + spread, R * 0.72);
  const c2 = polar(cx, cy, a + spread * 1.15, R * 0.5);
  ctx.beginPath();
  ctx.moveTo(...p0);
  ctx.quadraticCurveTo(...c1, ...l1);
  ctx.quadraticCurveTo(...tipCl, ...tip);
  ctx.quadraticCurveTo(...tipCr, ...r1p);
  ctx.quadraticCurveTo(...c2, ...p0);
  ctx.closePath();
}

export function petalCentre(cx, cy, R, i) {
  return polar(cx, cy, petalAngle(i), R * 0.69);
}

/** Which petal (or -1) lies under a point. */
export function petalAt(cx, cy, R, x, y) {
  const dx = x - cx, dy = y - cy;
  const d = Math.hypot(dx, dy);
  if (d < R * 0.38 || d > R * 1.0) return -1;
  let a = Math.atan2(dy, dx) + Math.PI / 2;
  a = ((a % TAU) + TAU) % TAU;
  return Math.round(a / (TAU / 8)) % 8;
}

export function drawRoseWindow(ctx, cx, cy, R, win, opts = {}) {
  const lit = opts.lit || [];
  const next = opts.next || [];
  const t = opts.time || 0;
  ctx.save();
  // stone surround
  ctx.shadowColor = 'rgba(60,40,15,0.45)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, R * 1.13, 0, TAU);
  const stone = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.2, cx, cy, R * 1.2);
  stone.addColorStop(0, '#f3e3c0');
  stone.addColorStop(1, '#b89b6a');
  ctx.fillStyle = stone;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  // carved beads in the stone ring
  for (let k = 0; k < 32; k++) {
    const [bx, by] = polar(cx, cy, (k * TAU) / 32, R * 1.065);
    ctx.beginPath();
    ctx.arc(bx, by, R * 0.026, 0, TAU);
    ctx.fillStyle = '#e9d5ac';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(110,80,40,0.55)';
    ctx.stroke();
  }
  // deep cobalt background glass between the petals, as in a real rose window
  ctx.beginPath();
  ctx.arc(cx, cy, R * 1.0, 0, TAU);
  fillGlass(ctx, BACK_GLASS, { x: cx - R, y: cy - R, w: R * 2, h: R * 2 }, lit.length ? 0.15 : 0);
  ctx.beginPath();
  ctx.arc(cx, cy, R * 1.0, 0, TAU);
  strokeLead(ctx, R * 0.03);
  // small coloured oculi between the petal tips, each its own piece of glass
  const OCULI = ['ruby', 'amber', 'verdant', 'amber', 'ruby', 'amber', 'verdant', 'amber'];
  for (let k = 0; k < 8; k++) {
    const a = petalAngle(k) + TAU / 16;
    const [ox, oy] = polar(cx, cy, a, R * 0.86);
    ctx.beginPath();
    ctx.arc(ox, oy, R * 0.085, 0, TAU);
    fillGlass(ctx, SUITS[OCULI[k]], { x: ox - R * 0.09, y: oy - R * 0.09, w: R * 0.18, h: R * 0.18 }, 0.35);
    ctx.beginPath();
    ctx.arc(ox, oy, R * 0.085, 0, TAU);
    strokeLead(ctx, R * 0.022);
    // a tiny quatrefoil of lead inside
    ctx.beginPath();
    ctx.moveTo(ox - R * 0.085, oy); ctx.lineTo(ox + R * 0.085, oy);
    ctx.moveTo(ox, oy - R * 0.085); ctx.lineTo(ox, oy + R * 0.085);
    ctx.lineWidth = R * 0.012; ctx.strokeStyle = '#2b2622'; ctx.stroke();
    const [ix, iy] = polar(cx, cy, a, R * 0.52);
    ctx.beginPath();
    ctx.arc(ix, iy, R * 0.05, 0, TAU);
    fillGlass(ctx, SUITS.cobalt, { x: ix - R * 0.05, y: iy - R * 0.05, w: R * 0.1, h: R * 0.1 }, 0.5);
    ctx.beginPath();
    ctx.arc(ix, iy, R * 0.05, 0, TAU);
    strokeLead(ctx, R * 0.016);
  }
  // petals
  for (let i = 0; i < 8; i++) {
    const pane = win[i];
    const isLitNow = lit.includes(i);
    const glow = isLitNow ? 1 : 0.05;
    petalPath(ctx, cx, cy, R, i);
    const box = { x: cx - R, y: cy - R, w: R * 2, h: R * 2 };
    if (pane) {
      const sc = SUITS[pane.suit];
      fillGlass(ctx, { glass: sc.deep, light: sc.glass, deep: '#1a1010' }, box, glow * 0.7);
      petalPath(ctx, cx, cy, R, i, R * 0.045);
      fillGlass(ctx, sc, box, glow);
      petalPath(ctx, cx, cy, R, i, R * 0.045);
      strokeLead(ctx, R * 0.016);
    } else {
      fillGlass(ctx, CLEAR_GLASS, box, glow * 0.8);
      // quarry lattice in clear glass
      ctx.save();
      petalPath(ctx, cx, cy, R, i);
      ctx.clip();
      ctx.strokeStyle = 'rgba(70,60,50,0.45)';
      ctx.lineWidth = 1.3;
      for (let d = -R * 2; d < R * 2; d += R * 0.16) {
        ctx.beginPath(); ctx.moveTo(cx + d, cy - R); ctx.lineTo(cx + d + R * 2, cy + R); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + d, cy + R); ctx.lineTo(cx + d + R * 2, cy - R); ctx.stroke();
      }
      ctx.restore();
    }
    if (pane) {
      const [mx, my] = petalCentre(cx, cy, R, i);
      ctx.save();
      petalPath(ctx, cx, cy, R, i);
      ctx.clip();
      drawMotif(ctx, pane.motif, mx, my + R * 0.07, R * 0.13, mix(SUITS[pane.suit].light, '#ffffff', 0.55));
      if (pane.chipped) drawCracks(ctx, mx, my, R * 0.25, pane.chipped);
      ctx.restore();
    }
    petalPath(ctx, cx, cy, R, i);
    const leaded = pane && isLeaded(win, i);
    strokeLead(ctx, leaded ? R * 0.045 : R * 0.03, leaded);
    if (pane) drawPaneMark(ctx, cx, cy, R, i, pane, leaded);
    if (isLitNow) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      petalPath(ctx, cx, cy, R, i);
      ctx.fillStyle = `rgba(255,236,170,${0.16 + 0.05 * Math.sin(t * 2 + i)})`;
      ctx.fill();
      ctx.restore();
    }
    if (next.includes(i) && !isLitNow) {
      ctx.save();
      petalPath(ctx, cx, cy, R, i, -R * 0.01);
      ctx.setLineDash([R * 0.05, R * 0.04]);
      ctx.lineDashOffset = -t * 20;
      ctx.lineWidth = R * 0.022;
      ctx.strokeStyle = '#ffcf3a';
      ctx.stroke();
      ctx.restore();
    }
    if (opts.target === i) {
      ctx.save();
      petalPath(ctx, cx, cy, R, i, -R * 0.015);
      ctx.lineWidth = R * 0.04;
      ctx.strokeStyle = opts.targetColor || '#ff3b3b';
      ctx.shadowColor = opts.targetColor || '#ff3b3b';
      ctx.shadowBlur = 18;
      ctx.stroke();
      ctx.restore();
    }
  }
  // roman numerals on the stone, one per petal
  ctx.font = `700 ${Math.round(R * 0.075)}px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < 8; i++) {
    const [nx, ny] = polar(cx, cy, petalAngle(i), R * 1.065);
    ctx.fillStyle = lit.includes(i) ? '#7a4a00' : '#6b5232';
    ctx.beginPath();
    ctx.arc(nx, ny, R * 0.058, 0, TAU);
    ctx.fillStyle = lit.includes(i) ? '#ffd45a' : '#efe0bd';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#7a5a30';
    ctx.stroke();
    ctx.fillStyle = '#4a3418';
    ctx.fillText(ROMAN[i], nx, ny + 1);
  }
  drawMedallion(ctx, cx, cy, R, opts);
  ctx.restore();
}

function drawPaneMark(ctx, cx, cy, R, i, pane, leaded) {
  const [mx, my] = polar(cx, cy, petalAngle(i), R * 0.69);
  const s = R * 0.16;
  // value numeral, big and outlined, readable at 40%
  ctx.save();
  ctx.font = `900 ${Math.round(s * 1.25)}px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = s * 0.28;
  ctx.strokeStyle = SUITS[pane.suit].deep;
  const vy = my - R * 0.1;
  ctx.strokeText(String(pane.value), mx, vy);
  ctx.fillStyle = '#fffaf0';
  ctx.fillText(String(pane.value), mx, vy);
  // suit shape at the inner end
  const [sx, sy] = polar(cx, cy, petalAngle(i), R * 0.49);
  suitPath(ctx, pane.suit, sx, sy, s * 0.38);
  ctx.fillStyle = '#fffaf0';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = SUITS[pane.suit].deep;
  ctx.stroke();
  if (leaded) {
    const [lx, ly] = polar(cx, cy, petalAngle(i), R * 0.93);
    ctx.beginPath();
    ctx.arc(lx, ly, s * 0.24, 0, TAU);
    ctx.fillStyle = '#ffd45a';
    ctx.fill();
    ctx.strokeStyle = '#6b4a12';
    ctx.stroke();
  }
  ctx.restore();
}

function drawCracks(ctx, x, y, r, n) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.6;
  for (let k = 0; k < 2 + n * 2; k++) {
    const a = k * 2.399;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5);
    ctx.lineTo(x + Math.cos(a + 0.3) * r, y + Math.sin(a + 0.3) * r);
    ctx.stroke();
  }
  ctx.restore();
}

/** The centre medallion: the glazier's Light, with a ring that fills toward 40. */
function drawMedallion(ctx, cx, cy, R, opts) {
  const r = R * 0.34;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
  g.addColorStop(0, '#fff8dc');
  g.addColorStop(1, opts.medallion || '#e8c77a');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = R * 0.03;
  ctx.strokeStyle = '#5a4020';
  ctx.stroke();
  const frac = Math.max(0, Math.min(1, (opts.light || 0) / (opts.goal || 40)));
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.86, -Math.PI / 2, -Math.PI / 2 + frac * TAU);
  ctx.lineWidth = r * 0.14;
  ctx.lineCap = 'round';
  ctx.strokeStyle = opts.ringColor || '#e09a10';
  ctx.stroke();
  ctx.fillStyle = '#3a2a12';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${Math.round(r * 0.78)}px ${SERIF}`;
  ctx.fillText(String(opts.light || 0), cx, cy - r * 0.08);
  ctx.font = `700 ${Math.round(r * 0.22)}px ${SERIF}`;
  ctx.fillText(`LIGHT / ${opts.goal || 40}`, cx, cy + r * 0.45);
  ctx.restore();
}
