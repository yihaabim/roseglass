// A pane card in the hand: a big value and suit jewel in the corner (legible at thumbnail size), an arched
// stained-glass picture in the middle, its name on a ribbon, and a special pane's rule beneath.
import { SERIF } from '../ui/text-style.js';
import { SUITS } from '../rules/suits-counter-wheel.js';
import { fillGlass, strokeLead, roundRect } from './glass-paint.js';
import { drawSuitJewel } from './suit-glyphs.js';
import { drawMotif } from './pane-motifs.js';

function lancet(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + w * 0.55);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + w * 0.55);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

export function drawCardFace(ctx, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  const k = w / 120;
  ctx.save();
  // shadow and body
  ctx.shadowColor = 'rgba(40,25,10,0.45)';
  ctx.shadowBlur = 14 * k;
  ctx.shadowOffsetY = 5 * k;
  roundRect(ctx, x, y, w, h, 10 * k);
  const body = ctx.createLinearGradient(x, y, x, y + h);
  body.addColorStop(0, '#fffaf0');
  body.addColorStop(1, '#efe0c0');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3 * k;
  ctx.strokeStyle = opts.selected ? '#ffcf3a' : suit.deep;
  ctx.stroke();
  roundRect(ctx, x + 5 * k, y + 5 * k, w - 10 * k, h - 10 * k, 7 * k);
  ctx.lineWidth = 1.2 * k;
  ctx.strokeStyle = 'rgba(160,120,50,0.7)';
  ctx.stroke();
  // picture window
  const px = x + 16 * k, py = y + 30 * k, pw = w - 32 * k, ph = h - 78 * k;
  lancet(ctx, px, py, pw, ph);
  fillGlass(ctx, suit, { x: px, y: py, w: pw, h: ph }, opts.glow || 0.15);
  ctx.save();
  lancet(ctx, px, py, pw, ph);
  ctx.clip();
  drawMotif(ctx, card.motif, px + pw / 2, py + ph * 0.58, pw * 0.36);
  ctx.restore();
  lancet(ctx, px, py, pw, ph);
  strokeLead(ctx, 3.2 * k);
  // value + suit in the corner, the largest marks on the card
  ctx.fillStyle = suit.deep;
  ctx.font = `900 ${34 * k}px ${SERIF}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.lineWidth = 5 * k;
  ctx.strokeStyle = '#fffaf0';
  ctx.strokeText(String(card.value), x + 9 * k, y + 5 * k);
  ctx.fillText(String(card.value), x + 9 * k, y + 5 * k);
  drawSuitJewel(ctx, card.suit, x + w - 22 * k, y + 21 * k, 14 * k, 0.4);
  // name ribbon
  ctx.fillStyle = suit.deep;
  roundRect(ctx, x + 8 * k, y + h - 44 * k, w - 16 * k, 19 * k, 5 * k);
  ctx.fill();
  ctx.fillStyle = '#fff6e0';
  ctx.font = `700 ${12.5 * k}px ${SERIF}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.name.toUpperCase(), x + w / 2, y + h - 34.5 * k, w - 20 * k);
  ctx.fillStyle = '#4a3418';
  ctx.font = `600 ${10.5 * k}px ${SERIF}`;
  const line = card.text || `${suit.name} ${suit.glyph}  ·  set or throw`;
  ctx.fillText(line, x + w / 2, y + h - 15 * k, w - 14 * k);
  if (opts.tag) {
    ctx.font = `800 ${11 * k}px ${SERIF}`;
    const tw = ctx.measureText(opts.tag).width + 14 * k;
    roundRect(ctx, x + w / 2 - tw / 2, y - 11 * k, tw, 20 * k, 9 * k);
    ctx.fillStyle = opts.tagColor || '#c0392b';
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(opts.tag, x + w / 2, y - 1 * k);
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h) {
  const k = w / 120;
  ctx.save();
  ctx.shadowColor = 'rgba(40,25,10,0.4)';
  ctx.shadowBlur = 10 * k;
  ctx.shadowOffsetY = 4 * k;
  roundRect(ctx, x, y, w, h, 10 * k);
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, '#3d5a8a');
  g.addColorStop(1, '#22365e');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 3 * k;
  ctx.strokeStyle = '#d9b45a';
  ctx.stroke();
  // a small gold rose on the back
  const cx = x + w / 2, cy = y + h / 2, r = w * 0.3;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, r * 0.36, r * 0.2, a, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? '#f0c75a' : '#e2a93a';
    ctx.fill();
    ctx.lineWidth = 1.4 * k;
    ctx.strokeStyle = '#6b4a12';
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = '#fff1b8';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
