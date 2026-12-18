// Shattering: a pane breaks into spinning shards of its own colour that fall and fade.
export function shatterBurst(particles, x, y, color, n = 26, seed = 1) {
  let s = seed * 9301 + 49297;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let k = 0; k < n; k++) {
    const a = r() * Math.PI * 2, v = 120 + r() * 260;
    particles.push({ kind: 'shard', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, rot: r() * 6, vr: (r() - 0.5) * 14, size: 6 + r() * 12, color, life: 1.1 + r() * 0.5, age: 0 });
  }
}

export function stepParticles(particles, dt) {
  for (const p of particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 520 * dt;
    p.rot += p.vr * dt;
  }
  for (let k = particles.length - 1; k >= 0; k--) if (particles[k].age > particles[k].life) particles.splice(k, 1);
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    const a = Math.max(0, 1 - p.age / p.life);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    if (p.kind === 'shard') {
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.lineTo(p.size * 0.6, p.size * 0.4);
      ctx.lineTo(-p.size * 0.5, p.size * 0.7);
      ctx.closePath();
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(40,30,20,0.8)';
      ctx.stroke();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(0, 0, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
