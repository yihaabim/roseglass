// The sunbeam: shafts of warm light from the oculus down to the three lit petals of each window, with dust
// motes drifting in them. Drawn additively so the glass under it blazes.
import { petalCentre } from './rose-window-painter.js';

export function drawSunbeams(ctx, sun, windows, lit, time = 0) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const w of windows) {
    for (const i of lit) {
      const [px, py] = petalCentre(w.cx, w.cy, w.R, i);
      const dx = px - sun.x, dy = py - sun.y;
      const len = Math.hypot(dx, dy);
      const nx = -dy / len, ny = dx / len;
      const spread = w.R * 0.3;
      const g = ctx.createLinearGradient(sun.x, sun.y, px, py);
      g.addColorStop(0, 'rgba(255,246,200,0.32)');
      g.addColorStop(1, 'rgba(255,226,140,0.13)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(sun.x + nx * 10, sun.y + ny * 10);
      ctx.lineTo(px + nx * spread, py + ny * spread);
      ctx.lineTo(px - nx * spread, py - ny * spread);
      ctx.lineTo(sun.x - nx * 10, sun.y - ny * 10);
      ctx.closePath();
      ctx.fill();
      // motes in the shaft
      for (let k = 0; k < 7; k++) {
        const f = ((k * 0.137 + time * 0.05 + i * 0.31) % 1);
        const side = Math.sin(k * 12.9 + i) * spread * f * 0.8;
        const mx = sun.x + dx * f + nx * side, my = sun.y + dy * f + ny * side;
        ctx.fillStyle = `rgba(255,250,220,${0.5 * (1 - Math.abs(f - 0.5) * 2)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // the sun itself in the oculus
  const g = ctx.createRadialGradient(sun.x, sun.y, 0, sun.x, sun.y, 70);
  g.addColorStop(0, 'rgba(255,255,240,0.9)');
  g.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sun.x, sun.y, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
