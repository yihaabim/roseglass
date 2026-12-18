// Floating words: the feedback that tells what just happened — "+12 SUNLIT", "SHATTERED!", "ROSE RUN +3" —
// popping in with a bounce, holding, then drifting up and fading.
import { outlinedText, font } from '../ui/text-style.js';
import { roundRect } from '../art/glass-paint.js';

export function popText(list, text, x, y, opts = {}) {
  list.push({ text, sub: opts.sub || '', x, y, color: opts.color || '#fff6d0', stroke: opts.stroke || '#5a2a00', size: opts.size || 34, age: 0, life: opts.life || 1.6, banner: !!opts.banner });
}

export function stepTexts(list, dt) {
  for (const t of list) t.age += dt;
  for (let k = list.length - 1; k >= 0; k--) if (list[k].age > list[k].life) list.splice(k, 1);
}

export function drawTexts(ctx, list) {
  for (const t of list) {
    const pop = Math.min(1, t.age / 0.18);
    const s = 0.6 + 0.4 * (1 - Math.pow(1 - pop, 3)) + (pop < 1 ? 0 : 0.04 * Math.sin(Math.min(1, (t.age - 0.18) / 0.2) * Math.PI));
    const fade = t.age > t.life - 0.4 ? (t.life - t.age) / 0.4 : 1;
    const rise = t.age > t.life - 0.6 ? (t.age - (t.life - 0.6)) * 50 : 0;
    ctx.save();
    ctx.globalAlpha = Math.max(0, fade);
    ctx.translate(t.x, t.y - rise);
    ctx.scale(s, s);
    if (t.banner) {
      ctx.font = font(t.size, 900);
      const w = Math.max(ctx.measureText(t.text).width, t.sub ? ctx.measureText(t.sub).width * 0.5 : 0) + 56;
      const h = t.sub ? t.size * 2.1 : t.size * 1.5;
      roundRect(ctx, -w / 2, -t.size * 0.85, w, h, 18);
      ctx.fillStyle = 'rgba(60,30,8,0.86)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffd45a';
      ctx.stroke();
    }
    outlinedText(ctx, t.text, 0, 0, t.size, t.color, t.stroke);
    if (t.sub) {
      const ss = Math.max(14, t.size * 0.46);
      ctx.font = font(ss, 800);
      const sw = ctx.measureText(t.sub).width + 22;
      roundRect(ctx, -sw / 2, t.size * 0.82 - ss * 0.8, sw, ss * 1.6, ss * 0.8);
      ctx.fillStyle = 'rgba(40,18,6,0.88)';
      ctx.fill();
      outlinedText(ctx, t.sub, 0, t.size * 0.82, ss, '#fff6e0', 'rgba(40,20,5,0.9)', 800);
    }
    ctx.restore();
  }
}
