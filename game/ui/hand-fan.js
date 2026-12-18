// Your hand as a fan on the bench: hovered panes lift, the selected pane rises highest and glows.
// Each card's resting place is computed here; fx/deal.js and fx/snap.js move cards toward it.
import { LAYOUT } from './table-layout.js';
import { drawCardFace } from '../art/card-face.js';

export function handSlots(n) {
  const { cx, y, cardW, cardH, gap } = LAYOUT.hand;
  const slots = [];
  const spread = Math.min(gap, 560 / Math.max(1, n));
  for (let k = 0; k < n; k++) {
    const off = k - (n - 1) / 2;
    slots.push({ x: cx + off * spread - cardW / 2, y: y + Math.abs(off) * 7, w: cardW, h: cardH, rot: off * 0.045 });
  }
  return slots;
}

export function cardAtPoint(hand, px, py, hover = -1, selected = -1) {
  const slots = handSlots(hand.length);
  for (let k = hand.length - 1; k >= 0; k--) {
    const s = slots[k];
    const lift = k === selected ? 34 : k === hover ? 18 : 0;
    if (px >= s.x && px <= s.x + s.w && py >= s.y - lift && py <= s.y - lift + s.h) return k;
  }
  return -1;
}

/** Draw the hand. `anim` maps card id -> {x,y,rot,scale,flip} overrides from the fx layer. */
export function drawHand(ctx, hand, ui = {}, anim = {}) {
  const slots = handSlots(hand.length);
  const order = hand.map((c, k) => k);
  if (ui.selected >= 0) { order.splice(order.indexOf(ui.selected), 1); order.push(ui.selected); }
  for (const k of order) {
    const c = hand[k];
    const s = slots[k];
    const a = anim[c.id] || {};
    const lift = k === ui.selected ? 34 : k === ui.hover ? 18 : 0;
    const x = a.x != null ? a.x : s.x;
    const y = (a.y != null ? a.y : s.y) - lift;
    const rot = a.rot != null ? a.rot : s.rot * (k === ui.selected ? 0.3 : 1);
    ctx.save();
    ctx.translate(x + s.w / 2, y + s.h / 2);
    ctx.rotate(rot);
    const flip = a.flip != null ? a.flip : 1;
    ctx.scale(Math.max(0.02, Math.abs(flip)) * (a.scale || 1), a.scale || 1);
    if (k === ui.selected) {
      ctx.shadowColor = '#ffcf3a';
      ctx.shadowBlur = 28;
    }
    drawCardFace(ctx, c, -s.w / 2, -s.h / 2, s.w, s.h, { selected: k === ui.selected, tag: (ui.tags || {})[c.id], tagColor: (ui.tagColors || {})[c.id], glow: k === ui.selected ? 0.5 : 0.15 });
    ctx.restore();
    if (ui.keys) {
      ctx.save();
      ctx.font = `900 13px Georgia, Caladea, serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,246,226,0.92)';
      ctx.fillText(String(k + 1), x + s.w / 2, s.y + s.h + 6 > 800 ? 796 : s.y + s.h + 6);
      ctx.restore();
    }
  }
}
