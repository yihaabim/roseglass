// Type on the table: one serif stack for everything, plus helpers for outlined, fitted and chipped labels.
import { roundRect } from '../art/glass-paint.js';

export const SERIF = "Georgia, Caladea, 'Bitstream Charter', 'Liberation Serif', serif";

export function font(size, weight = 700) {
  return `${weight} ${Math.round(size)}px ${SERIF}`;
}

/** Text that shrinks to fit `maxW` instead of being cut. */
export function fitText(ctx, text, x, y, maxW, size, weight = 700, color = '#3a2a12', align = 'left') {
  let s = size;
  ctx.font = font(s, weight);
  while (ctx.measureText(text).width > maxW && s > 8) { s -= 0.5; ctx.font = font(s, weight); }
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.fillText(text, x, y);
  return s;
}

export function outlinedText(ctx, text, x, y, size, fill, stroke, weight = 900, align = 'center', lw) {
  ctx.font = font(size, weight);
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = lw || Math.max(2, size * 0.16);
  ctx.strokeStyle = stroke;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

/** A parchment panel with a gold edge, the frame every HUD block sits in. */
export function panel(ctx, x, y, w, h, opts = {}) {
  ctx.save();
  ctx.shadowColor = 'rgba(60,40,15,0.35)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  roundRect(ctx, x, y, w, h, opts.r || 12);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, opts.top || 'rgba(255,250,238,0.96)');
  g.addColorStop(1, opts.bottom || 'rgba(246,232,204,0.96)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = opts.lw || 2;
  ctx.strokeStyle = opts.edge || '#b8903c';
  ctx.stroke();
  ctx.restore();
}

export function chip(ctx, text, x, y, size, bg, fg = '#fff', align = 'left') {
  ctx.font = font(size, 800);
  const w = ctx.measureText(text).width + size * 1.1;
  const h = size * 1.6;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  roundRect(ctx, left, y - h / 2, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, left + w / 2, y + 1);
  return w;
}
