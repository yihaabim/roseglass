// The chapel around the duel: a bright limestone wall of ashlar blocks, pointed arches that hold the two
// rose windows, an oculus high in the middle where the sun comes in, and the glazier's oak bench below.
// Each chapel tints the stone and the light with its own palette. Painted once per chapel and cached.
import { makeRng } from '../core/seeded-rng.js';

const cache = new Map();

export function chapelBackdrop(chapel, W = 1280, H = 800) {
  const key = chapel.id + W + 'x' + H;
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  paint(ctx, chapel, W, H);
  cache.set(key, c);
  return c;
}

function paint(ctx, chapel, W, H) {
  const pal = chapel.backdrop;
  const rng = makeRng(chapel.order * 977);
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, pal.wall[0]);
  wall.addColorStop(1, pal.wall[1]);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, H);
  // ashlar blocks
  const bh = 38;
  for (let row = 0; row * bh < H; row++) {
    const off = row % 2 ? 0 : 46;
    for (let x = -off; x < W; x += 92) {
      const tint = rng() * 0.08;
      ctx.fillStyle = `rgba(120,90,50,${tint})`;
      ctx.fillRect(x + 1, row * bh + 1, 90, bh - 2);
      ctx.strokeStyle = 'rgba(140,110,70,0.28)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 0.5, row * bh + 0.5, 92, bh);
    }
  }
  // soft light falling from the oculus
  const sun = ctx.createRadialGradient(W / 2, -60, 20, W / 2, 120, 620);
  sun.addColorStop(0, 'rgba(255,248,215,0.95)');
  sun.addColorStop(0.5, 'rgba(255,240,200,0.35)');
  sun.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, W, H);
  // coloured pools of light on the stone, thrown by the windows
  for (let k = 0; k < 7; k++) {
    const x = rng() * W, y = 120 + rng() * (H - 300), r = 60 + rng() * 110;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, pal.floorTint);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // colonnettes at the edges
  for (const x of [8, W - 30]) {
    const g = ctx.createLinearGradient(x, 0, x + 22, 0);
    g.addColorStop(0, pal.stone);
    g.addColorStop(0.5, '#fbf3e0');
    g.addColorStop(1, pal.stone);
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 22, H);
  }
  // the oculus the sun shines through
  const ox = W / 2, oy = 34;
  ctx.beginPath();
  ctx.arc(ox, oy, 58, 0, Math.PI * 2);
  ctx.fillStyle = pal.stone;
  ctx.fill();
  const sky = ctx.createRadialGradient(ox, oy, 4, ox, oy, 48);
  sky.addColorStop(0, '#ffffff');
  sky.addColorStop(0.35, '#fff6c8');
  sky.addColorStop(1, pal.sky[0]);
  ctx.beginPath();
  ctx.arc(ox, oy, 46, 0, Math.PI * 2);
  ctx.fillStyle = sky;
  ctx.fill();
  // the oak bench the glazier works at
  const benchY = H - 150;
  const wood = ctx.createLinearGradient(0, benchY, 0, H);
  wood.addColorStop(0, '#b67a3c');
  wood.addColorStop(0.08, '#9a6230');
  wood.addColorStop(1, '#6e4220');
  ctx.fillStyle = wood;
  ctx.fillRect(0, benchY, W, H - benchY);
  for (let k = 0; k < 22; k++) {
    const y = benchY + 12 + rng() * (H - benchY - 14);
    ctx.strokeStyle = `rgba(60,30,10,${0.12 + rng() * 0.12})`;
    ctx.lineWidth = 1 + rng() * 1.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= W; x += 80) ctx.lineTo(x, y + Math.sin(x * 0.01 + k) * 3);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,230,180,0.35)';
  ctx.fillRect(0, benchY, W, 4);
  ctx.fillStyle = 'rgba(40,20,5,0.35)';
  ctx.fillRect(0, benchY + 4, W, 3);
}

/** A pointed stone arch that frames a rose window. */
export function drawArchFrame(ctx, cx, cy, R, stone = '#cdb991') {
  const w = R * 1.36, top = cy - R * 1.55, base = cy + R * 1.2;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - w, base);
  ctx.lineTo(cx - w, cy - R * 0.2);
  ctx.quadraticCurveTo(cx - w, top + R * 0.25, cx, top);
  ctx.quadraticCurveTo(cx + w, top + R * 0.25, cx + w, cy - R * 0.2);
  ctx.lineTo(cx + w, base);
  ctx.closePath();
  const g = ctx.createLinearGradient(cx - w, 0, cx + w, 0);
  g.addColorStop(0, 'rgba(150,120,80,0.35)');
  g.addColorStop(0.5, 'rgba(255,250,235,0.2)');
  g.addColorStop(1, 'rgba(150,120,80,0.35)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = stone;
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(90,60,30,0.45)';
  ctx.stroke();
  ctx.restore();
}
