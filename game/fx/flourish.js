// The win flourish: the rose window blazes, rays wheel out behind it and glass confetti rains on the bench.
export function confettiRain(particles, W, seed = 3) {
  let s = seed;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const colors = ['#d8283f', '#1f63d6', '#f0a210', '#1f9e57', '#ffe08a'];
  for (let k = 0; k < 90; k++) {
    particles.push({ kind: 'shard', x: r() * W, y: -20 - r() * 300, vx: (r() - 0.5) * 60, vy: 40 + r() * 120, rot: r() * 6, vr: (r() - 0.5) * 6, size: 5 + r() * 8, color: colors[k % 5], life: 3 + r() * 2, age: 0 });
  }
}

export function drawRays(ctx, x, y, r, time, color = 'rgba(255,230,150,0.35)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 0.15);
  ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 16; k++) {
    ctx.rotate((Math.PI * 2) / 16);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(r, -r * 0.09);
    ctx.lineTo(r, r * 0.09);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.restore();
}
