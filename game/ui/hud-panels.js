// The thin HUD around the windows: chapel + round, the rival's portrait, Light and hand (two panes glimpsed
// face up as her intent), the one rule, the intent arrow, the counter wheel, the combo list and your panel.
import { LAYOUT } from './table-layout.js';
import { font, fitText, outlinedText, panel, chip } from './text-style.js';
import { drawPortrait } from '../art/rival-portraits.js';
import { drawCardBack, drawCardFace } from '../art/card-face.js';
import { drawSuitJewel, drawSuitFlat } from '../art/suit-glyphs.js';
import { SUITS, SUIT_ORDER, BEATS } from '../rules/suits-counter-wheel.js';
import { WIN_LIGHT } from '../rules/duel-state.js';
import { ROMAN } from '../rules/rose-window.js';
import { petalCentre } from '../art/rose-window-painter.js';
import { roundRect } from '../art/glass-paint.js';
import { boonByKey } from '../campaign/pilgrim-boons.js';

export function drawChapelPanel(ctx, state, duelIndex = 1, sunText = '') {
  const p = LAYOUT.chapelPanel;
  panel(ctx, p.x, p.y, p.w, p.h);
  ctx.textBaseline = 'alphabetic';
  fitText(ctx, state.chapel.chapelName.toUpperCase(), p.x + 16, p.y + 29, p.w - 32, 21, 900, '#4a2e10');
  fitText(ctx, `Chapel ${duelIndex} of 5  ·  Round ${state.round}  ·  first to ${WIN_LIGHT} Light wins`, p.x + 16, p.y + 53, p.w - 32, 14.5, 700, '#7a5a30');
  // the sun forecast: what the beam will pay each window at the end of this round, and where it goes next
  const sun = typeof sunText === 'object' && sunText ? sunText : null;
  if (sun) {
    roundRect(ctx, p.x + 12, p.y + 63, p.w - 24, 26, 8);
    ctx.fillStyle = 'rgba(255,207,58,0.28)';
    ctx.fill();
    fitText(ctx, `☀ Sun on ${sun.lit}: you +${sun.you} · ${sun.rival} +${sun.her}   → next ${sun.next}`, p.x + 22, p.y + 82, p.w - 44, 15, 900, '#6a3a00');
  } else {
    fitText(ctx, String(sunText), p.x + 16, p.y + 82, p.w - 32, 14.5, 700, '#7a5a30');
  }
  chip(ctx, `${state.chapel.rule.name}: ${state.chapel.rule.text}`, p.x + 14, p.y + 105, 12, state.chapel.backdrop.accent, '#fff', 'left');
}

export function drawRivalPanel(ctx, state, mood = 'calm') {
  const p = LAYOUT.rivalPanel;
  const rival = state.players.rival;
  panel(ctx, p.x, p.y, p.w, p.h);
  drawPortrait(ctx, state.chapel.rival.portrait, p.x + 56, p.y + 56, 46, mood);
  ctx.textBaseline = 'alphabetic';
  fitText(ctx, state.chapel.rival.name.toUpperCase(), p.x + 108, p.y + 32, 150, 22, 900, '#3a2210');
  fitText(ctx, state.chapel.rival.title, p.x + 108, p.y + 52, 150, 14, 600, '#7a5a30');
  // Light bar
  const bx = p.x + 108, by = p.y + 64, bw = 146, bh = 16;
  roundRect(ctx, bx, by, bw, bh, 9);
  ctx.fillStyle = 'rgba(90,60,30,0.2)';
  ctx.fill();
  roundRect(ctx, bx, by, Math.max(18, bw * Math.min(1, rival.light / WIN_LIGHT)), bh, 9);
  ctx.fillStyle = state.chapel.backdrop.accent;
  ctx.fill();
  ctx.font = font(13, 800);
  ctx.fillStyle = '#3a2210';
  ctx.textAlign = 'left';
  ctx.fillText(`LIGHT ${rival.light} / ${WIN_LIGHT}`, bx, by + 36);
  // her hand: face-down, with the committed panes glimpsed face up
  const intentIds = state.intent ? state.intent.steps.map((s) => s.cardId) : [];
  const cw = 44, ch = 64;
  const hx = p.x + p.w - 12 - (rival.hand.length - 1) * 26 - cw;
  rival.hand.forEach((c, k) => {
    const x = hx + k * 26, y = p.y + 22 + (intentIds.includes(c.id) ? -8 : 0);
    if (intentIds.includes(c.id)) drawCardFace(ctx, c, x, y, cw, ch, {});
    else drawCardBack(ctx, x, y, cw, ch);
  });
  ctx.font = font(11, 800);
  ctx.fillStyle = '#7a5a30';
  ctx.textAlign = 'center';
  ctx.fillText(`HAND ${rival.hand.length} · DECK ${rival.deck.length}`, hx + ((rival.hand.length - 1) * 26 + cw) / 2, p.y + p.h - 10);
}

export function drawRuleBanner(ctx) {
  const { x, y } = LAYOUT.rule;
  ctx.save();
  const w = 392, h = 70;
  roundRect(ctx, x - w / 2, y - h / 2, w, h, 16);
  ctx.fillStyle = 'rgba(60,36,12,0.86)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#ffd45a';
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font(22, 900);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('Set a pane to catch the sun —', x, y - 14, w - 24);
  ctx.fillText('or throw it to shatter theirs.', x, y + 15, w - 24);
  ctx.restore();
}

/** Her committed plan, told in words and drawn as an arrow from her window to the pane she will hit. */
export function drawIntentPanel(ctx, state, time = 0) {
  const it = state.intent;
  if (!it || !it.steps.length) return;
  const p = LAYOUT.intent;
  panel(ctx, p.x, p.y, p.w, p.h, { top: 'rgba(255,240,236,0.97)', bottom: 'rgba(250,222,214,0.97)', edge: '#c0392b' });
  ctx.textBaseline = 'alphabetic';
  fitText(ctx, `${state.chapel.rival.name.split(' ').pop().toUpperCase()} INTENDS`, p.x + 14, p.y + 26, p.w - 28, 18, 900, '#a3242f');
  it.steps.forEach((s, k) => {
    const y = p.y + 54 + k * 27;
    drawSuitFlat(ctx, s.card.suit, p.x + 22, y - 6, 9);
    fitText(ctx, s.text, p.x + 38, y, p.w - 50, 17, 800, '#3a2210');
  });
  // the answer to her plan, straight off the counter wheel: the suit that beats the suit she leans on
  const leans = it.steps[0].card.suit;
  const answer = SUIT_ORDER.find((q) => BEATS[q] === leans);
  if (answer) {
    const yy = p.y + 54 + it.steps.length * 27 + 2;
    roundRect(ctx, p.x + 8, yy - 18, p.w - 16, 26, 7);
    ctx.fillStyle = 'rgba(31,99,214,0.14)';
    ctx.fill();
    fitText(ctx, `COUNTER WITH ${SUITS[answer].name.toUpperCase()} ${SUITS[answer].glyph}  +2`, p.x + 16, yy, p.w - 32, 15, 900, SUITS[answer].deep);
  }
  if (it.read) {
    roundRect(ctx, p.x + 8, p.y + p.h - 50, p.w - 16, 42, 8);
    ctx.fillStyle = '#a3242f';
    ctx.fill();
    fitText(ctx, 'READS YOU', p.x + 16, p.y + p.h - 33, p.w - 32, 12.5, 900, '#ffd6cc');
    fitText(ctx, it.read.text, p.x + 16, p.y + p.h - 15, p.w - 32, 14, 800, '#fff');
  }
  // arrows to targeted panes
  const you = LAYOUT.you;
  const rv = LAYOUT.rival;
  for (const s of it.steps) {
    if (s.action !== 'throw') continue;
    const [tx, ty] = petalCentre(you.cx, you.cy, you.R, s.petal);
    drawIntentArrow(ctx, rv.cx - rv.R * 0.6, rv.cy + rv.R * 0.35, tx, ty, time, s.shatters);
  }
}

export function drawIntentArrow(ctx, x0, y0, x1, y1, time, strong) {
  ctx.save();
  const mx = (x0 + x1) / 2, my = Math.max(y0, y1) + 90;
  ctx.setLineDash([12, 8]);
  ctx.lineDashOffset = -time * 30;
  ctx.lineWidth = 5;
  ctx.strokeStyle = strong ? 'rgba(200,30,40,0.9)' : 'rgba(200,110,30,0.85)';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(mx, my, x1, y1);
  ctx.stroke();
  ctx.setLineDash([]);
  // head
  const t = 0.97;
  const qx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1;
  const qy = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1;
  const a = Math.atan2(y1 - qy, x1 - qx);
  ctx.fillStyle = ctx.strokeStyle;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - Math.cos(a - 0.45) * 22, y1 - Math.sin(a - 0.45) * 22);
  ctx.lineTo(x1 - Math.cos(a + 0.45) * 22, y1 - Math.sin(a + 0.45) * 22);
  ctx.closePath();
  ctx.fill();
  // crosshair on the target
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x1, y1, 26 + Math.sin(time * 4) * 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawCounterWheel(ctx, rect) {
  const { x, y, w, h } = rect;
  panel(ctx, x, y, w, h);
  ctx.textBaseline = 'alphabetic';
  fitText(ctx, 'COUNTER WHEEL', x + 12, y + 22, w - 24, 13, 900, '#4a2e10');
  const cx = x + w / 2, cy = y + 92, r = 46;
  if (h >= 190) {
    ctx.textAlign = 'center';
    fitText(ctx, 'SHATTER: throw ≥ pane +2', cx, y + h - 26, w - 16, 12.5, 900, '#a3242f', 'center');
    fitText(ctx, '+3 more if leaded · else chip −1', cx, y + h - 10, w - 16, 11, 700, '#7a5a30', 'center');
    ctx.textAlign = 'left';
  }
  const pos = { ruby: -Math.PI / 2, verdant: 0, amber: Math.PI / 2, cobalt: Math.PI };
  // arrows: attacker -> the suit it beats
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2.5;
  for (const s of SUIT_ORDER) {
    const a0 = pos[s], a1 = pos[BEATS[s]];
    let d = a1 - a0;
    while (d <= 0) d += Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0 + 0.38, a0 + d - 0.38);
    ctx.stroke();
    const ae = a0 + d - 0.38;
    const hx = cx + Math.cos(ae) * r, hy = cy + Math.sin(ae) * r;
    const ta = ae + Math.PI / 2;
    ctx.fillStyle = '#8a6a3a';
    ctx.beginPath();
    ctx.moveTo(hx + Math.cos(ta) * 9, hy + Math.sin(ta) * 9);
    ctx.lineTo(hx + Math.cos(ta + 2.4) * 7, hy + Math.sin(ta + 2.4) * 7);
    ctx.lineTo(hx + Math.cos(ta - 2.4) * 7, hy + Math.sin(ta - 2.4) * 7);
    ctx.closePath();
    ctx.fill();
  }
  for (const s of SUIT_ORDER) drawSuitJewel(ctx, s, cx + Math.cos(pos[s]) * r, cy + Math.sin(pos[s]) * r, 14, 0.4);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font(12, 900);
  ctx.fillStyle = '#3a2210';
  ctx.fillText('beats', cx, cy - 7);
  ctx.fillText('+2', cx, cy + 9);
}

export function drawComboList(ctx, rect, flash = null) {
  const { x, y, w, h } = rect;
  panel(ctx, x, y, w, h);
  ctx.textBaseline = 'alphabetic';
  fitText(ctx, 'COMBOS', x + 12, y + 24, w - 24, 15, 900, '#4a2e10');
  const rows = [
    ['LEAD CAME', '+1', 'same suit side by side'],
    ['TWIN PANES', '+2', 'same value side by side'],
    ['ROSE RUN', '+3', '3 values in a row'],
    ['GLORY', '+6', '3 lit, one suit'],
    ['CATHEDRAL', '+6', 'all 8 glazed'],
  ];
  rows.forEach(([n, v, d], k) => {
    const yy = y + 48 + k * 40;
    if (flash === n) { roundRect(ctx, x + 6, yy - 17, w - 12, 38, 6); ctx.fillStyle = 'rgba(255,207,58,0.55)'; ctx.fill(); }
    fitText(ctx, n, x + 12, yy, 100, 14, 900, '#3a2210');
    fitText(ctx, v, x + w - 12, yy, 34, 15, 900, '#b8670a', 'right');
    fitText(ctx, d, x + 12, yy + 16, w - 24, 11.5, 700, '#7a5a30');
  });
}

export function drawYouPanel(ctx, state) {
  const p = LAYOUT.you_panel;
  const you = state.players.you;
  panel(ctx, p.x, p.y, p.w, p.h);
  drawPortrait(ctx, 'wren', p.x + 46, p.y + 48, 36, 'glad');
  ctx.textBaseline = 'alphabetic';
  fitText(ctx, 'WREN', p.x + 92, p.y + 34, 140, 22, 900, '#3a2210');
  fitText(ctx, 'Pilgrim Glazier', p.x + 92, p.y + 54, 140, 13, 600, '#7a5a30');
  fitText(ctx, `LIGHT ${you.light} / ${WIN_LIGHT}`, p.x + 92, p.y + 76, 150, 15, 900, '#b8670a');
  // plays left this turn as two little panes
  ctx.font = font(12, 800);
  ctx.fillStyle = '#7a5a30';
  ctx.textAlign = 'left';
  ctx.fillText('PLAYS', p.x + 14, p.y + 108);
  for (let k = 0; k < 2; k++) {
    roundRect(ctx, p.x + 64 + k * 24, p.y + 94, 18, 18, 4);
    ctx.fillStyle = k < you.playsLeft ? '#f0a210' : 'rgba(90,60,30,0.2)';
    ctx.fill();
    ctx.strokeStyle = '#5a4020';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.fillText(`DECK ${you.deck.length} · DISCARD ${you.discard.length}`, p.x + 122, p.y + 108);
  // boons
  let bx = p.x + 12;
  for (const key of state.boons || []) {
    const b = boonByKey(key);
    if (!b) continue;
    bx += chip(ctx, b.name, bx, p.y + 132, 10.5, SUITS[b.icon].deep) + 6;
  }
  if (!(state.boons || []).length) fitText(ctx, 'Boons: win a chapel to earn one', p.x + 14, p.y + 136, p.w - 28, 11.5, 600, '#7a5a30');
}

export function drawButton(ctx, r, label, key, opts = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(60,30,5,0.45)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  const g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
  if (opts.primary) { g.addColorStop(0, '#ffd45a'); g.addColorStop(1, '#e08a10'); }
  else { g.addColorStop(0, '#fff6e2'); g.addColorStop(1, '#ead5a8'); }
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = opts.hover ? 3 : 2;
  ctx.strokeStyle = opts.primary ? '#7a4a00' : '#a07a3a';
  ctx.stroke();
  ctx.restore();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.font = font(opts.primary ? 24 : 16, 900);
  ctx.fillStyle = '#3a2210';
  ctx.fillText(label, r.x + r.w / 2 - (key ? 14 : 0), r.y + r.h / 2 + 1);
  if (key) {
    const kx = r.x + r.w - 30, ky = r.y + r.h / 2;
    roundRect(ctx, kx - 12, ky - 11, 24, 22, 5);
    ctx.fillStyle = 'rgba(58,34,16,0.12)';
    ctx.fill();
    ctx.strokeStyle = '#3a2210';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.font = font(12, 900);
    ctx.fillStyle = '#3a2210';
    ctx.fillText(key, kx, ky + 1);
  }
}

export function romanOf(i) {
  return ROMAN[i];
}
