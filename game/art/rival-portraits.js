// Rival portraits, leaded like the windows: a bust in glass pieces with a face that reacts (calm, smug,
// cross, stunned) and the emblem of the glazier's chapel — gull, kiln flame, moth, quince, crown.
import { fillGlass, strokeLead, mix } from './glass-paint.js';

const LOOKS = {
  brine: { robe: '#2a6fb0', robeLight: '#9fd0ff', hood: '#1d4f86', skin: '#f1cfae', hair: '#e8eef2', bg: ['#bfe3ff', '#7fb6e8'], emblem: 'gull', hat: 'hood' },
  kell: { robe: '#a3242f', robeLight: '#ff8a7a', hood: '#6e1420', skin: '#e2b08a', hair: '#3a2a20', bg: ['#ffcf9a', '#f08a4a'], emblem: 'flame', hat: 'tonsure' },
  vesper: { robe: '#5a3d8f', robeLight: '#c7a8ff', hood: '#3b2766', skin: '#f3dcc8', hair: '#2a2040', bg: ['#d9d2ff', '#9c8ad8'], emblem: 'moth', hat: 'veil' },
  hollis: { robe: '#2f7d47', robeLight: '#a8eab8', hood: '#1f5a32', skin: '#d9a77c', hair: '#8a5a2a', bg: ['#d8f5c8', '#9fd08a'], emblem: 'quince', hat: 'cap' },
  solenne: { robe: '#c98a00', robeLight: '#ffe08a', hood: '#8a5d00', skin: '#f6d9bf', hair: '#f6f0e0', bg: ['#fff0c0', '#f0b84a'], emblem: 'crown', hat: 'crown' },
  wren: { robe: '#7a5230', robeLight: '#e6b88a', hood: '#5a3a20', skin: '#f0c9a2', hair: '#c0642a', bg: ['#fff3d0', '#f3c46a'], emblem: 'star', hat: 'hair' },
};

export function drawPortrait(ctx, key, cx, cy, r, mood = 'calm') {
  const L = LOOKS[key] || LOOKS.wren;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  // background glass in wedges
  for (let k = 0; k < 10; k++) {
    const a0 = (k * Math.PI * 2) / 10, a1 = ((k + 1) * Math.PI * 2) / 10;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r * 1.1, a0, a1);
    ctx.closePath();
    fillGlass(ctx, { glass: L.bg[k % 2], light: '#ffffff', deep: L.bg[1] }, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r }, 0.3);
    strokeLead(ctx, r * 0.03);
  }
  // shoulders and robe
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.95, cy + r);
  ctx.quadraticCurveTo(cx - r * 0.85, cy + r * 0.28, cx, cy + r * 0.22);
  ctx.quadraticCurveTo(cx + r * 0.85, cy + r * 0.28, cx + r * 0.95, cy + r);
  ctx.closePath();
  fillGlass(ctx, { glass: L.robe, light: L.robeLight, deep: L.hood }, { x: cx - r, y: cy, w: 2 * r, h: r }, 0.2);
  strokeLead(ctx, r * 0.045);
  ctx.beginPath();
  ctx.moveTo(cx, cy + r * 0.25); ctx.lineTo(cx, cy + r); ctx.lineWidth = r * 0.04; ctx.strokeStyle = '#2b2622'; ctx.stroke();
  // hood or hair behind the head
  if (L.hat === 'hood' || L.hat === 'veil') {
    ctx.beginPath();
    ctx.ellipse(cx, cy - r * 0.18, r * 0.5, r * 0.6, 0, 0, Math.PI * 2);
    fillGlass(ctx, { glass: L.hood, light: L.robeLight, deep: '#101020' }, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r }, 0.15);
    strokeLead(ctx, r * 0.045);
  } else if (L.hat === 'hair' || L.hat === 'crown') {
    ctx.beginPath();
    ctx.ellipse(cx, cy - r * 0.26, r * 0.44, r * 0.48, 0, 0, Math.PI * 2);
    ctx.fillStyle = L.hair;
    ctx.fill();
    strokeLead(ctx, r * 0.04);
  }
  // face
  ctx.beginPath();
  ctx.ellipse(cx, cy - r * 0.15, r * 0.32, r * 0.4, 0, 0, Math.PI * 2);
  fillGlass(ctx, { glass: L.skin, light: '#fff4ea', deep: mix(L.skin, '#7a4a2a', 0.4) }, { x: cx - r * 0.4, y: cy - r * 0.6, w: r * 0.8, h: r * 0.9 }, 0.2);
  strokeLead(ctx, r * 0.045);
  drawFeatures(ctx, cx, cy - r * 0.15, r, mood, L);
  drawHeadwear(ctx, cx, cy, r, L);
  drawEmblem(ctx, L.emblem, cx + r * 0.52, cy + r * 0.55, r * 0.26);
  ctx.restore();
  // rim
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.lineWidth = r * 0.09;
  ctx.strokeStyle = '#d9b45a';
  ctx.stroke();
  ctx.lineWidth = r * 0.03;
  ctx.strokeStyle = '#5a4020';
  ctx.stroke();
  ctx.restore();
}

function drawFeatures(ctx, x, y, r, mood, L) {
  ctx.save();
  ctx.strokeStyle = '#2b1d12';
  ctx.fillStyle = '#2b1d12';
  ctx.lineCap = 'round';
  ctx.lineWidth = r * 0.035;
  const ex = r * 0.13, ey = -r * 0.04;
  // brows say the mood
  const tilt = { calm: 0, smug: -0.1, cross: 0.28, stunned: -0.22, glad: -0.15 }[mood] || 0;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + s * ex - s * r * 0.08, y + ey - r * 0.1 - tilt * r * 0.15 * -1);
    ctx.lineTo(x + s * ex + s * r * 0.08, y + ey - r * 0.1 + tilt * r * 0.15 * -1 * -1);
    ctx.stroke();
    ctx.beginPath();
    if (mood === 'smug') { ctx.moveTo(x + s * ex - r * 0.05, y + ey); ctx.lineTo(x + s * ex + r * 0.05, y + ey); ctx.stroke(); }
    else { ctx.arc(x + s * ex, y + ey, r * (mood === 'stunned' ? 0.045 : 0.032), 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.beginPath();
  if (mood === 'cross') { ctx.moveTo(x - r * 0.09, y + r * 0.2); ctx.quadraticCurveTo(x, y + r * 0.15, x + r * 0.09, y + r * 0.2); }
  else if (mood === 'stunned') { ctx.ellipse(x, y + r * 0.19, r * 0.05, r * 0.07, 0, 0, Math.PI * 2); }
  else { ctx.moveTo(x - r * 0.1, y + r * 0.16); ctx.quadraticCurveTo(x, y + r * (mood === 'smug' || mood === 'glad' ? 0.25 : 0.2), x + r * 0.1, y + r * 0.16); }
  ctx.stroke();
  // cheeks
  ctx.fillStyle = 'rgba(230,110,110,0.25)';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * r * 0.17, y + r * 0.09, r * 0.05, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

function drawHeadwear(ctx, cx, cy, r, L) {
  if (L.hat === 'crown') {
    ctx.beginPath();
    const y = cy - r * 0.55;
    ctx.moveTo(cx - r * 0.3, y + r * 0.1);
    ctx.lineTo(cx - r * 0.3, y - r * 0.12); ctx.lineTo(cx - r * 0.15, y); ctx.lineTo(cx, y - r * 0.18);
    ctx.lineTo(cx + r * 0.15, y); ctx.lineTo(cx + r * 0.3, y - r * 0.12); ctx.lineTo(cx + r * 0.3, y + r * 0.1);
    ctx.closePath();
    fillGlass(ctx, { glass: '#f0b020', light: '#fff1a0', deep: '#8a5d00' }, { x: cx - r * 0.3, y: y - r * 0.2, w: r * 0.6, h: r * 0.3 }, 0.5);
    strokeLead(ctx, r * 0.035);
  } else if (L.hat === 'cap') {
    ctx.beginPath();
    ctx.ellipse(cx, cy - r * 0.47, r * 0.36, r * 0.16, 0, Math.PI, 0);
    ctx.closePath();
    fillGlass(ctx, { glass: L.hood, light: L.robeLight, deep: '#102010' }, { x: cx - r * 0.4, y: cy - r * 0.65, w: r * 0.8, h: r * 0.2 }, 0.2);
    strokeLead(ctx, r * 0.035);
    ctx.beginPath(); ctx.ellipse(cx + r * 0.2, cy - r * 0.62, r * 0.1, r * 0.05, -0.5, 0, Math.PI * 2); ctx.fillStyle = '#7ac943'; ctx.fill(); strokeLead(ctx, r * 0.02);
  } else if (L.hat === 'tonsure') {
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.47, r * 0.3, r * 0.1, 0, 0, Math.PI * 2); ctx.fillStyle = L.hair; ctx.fill(); strokeLead(ctx, r * 0.03);
  } else if (L.hat === 'veil') {
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.48, r * 0.34, r * 0.1, 0, Math.PI, 0); ctx.fillStyle = '#f4f0ff'; ctx.fill(); strokeLead(ctx, r * 0.03);
  }
}

function drawEmblem(ctx, emblem, x, y, s) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, s, 0, Math.PI * 2);
  ctx.fillStyle = '#fff6dc';
  ctx.fill();
  strokeLead(ctx, s * 0.12, true);
  ctx.fillStyle = { gull: '#4a7fc0', flame: '#e8402a', moth: '#7a4fd0', quince: '#e8c020', crown: '#c98a00', star: '#e09a10' }[emblem];
  ctx.beginPath();
  if (emblem === 'gull') { ctx.moveTo(x - s * 0.7, y); ctx.quadraticCurveTo(x - s * 0.35, y - s * 0.5, x, y); ctx.quadraticCurveTo(x + s * 0.35, y - s * 0.5, x + s * 0.7, y); ctx.lineWidth = s * 0.18; ctx.strokeStyle = ctx.fillStyle; ctx.stroke(); }
  else if (emblem === 'flame') { ctx.moveTo(x, y - s * 0.7); ctx.quadraticCurveTo(x + s * 0.6, y, x, y + s * 0.6); ctx.quadraticCurveTo(x - s * 0.6, y, x, y - s * 0.7); ctx.fill(); }
  else if (emblem === 'moth') { for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sx * s * 0.32, y, s * 0.34, s * 0.5, sx * 0.4, 0, Math.PI * 2); ctx.fill(); } }
  else if (emblem === 'quince') { ctx.arc(x, y + s * 0.08, s * 0.5, 0, Math.PI * 2); ctx.fill(); }
  else if (emblem === 'crown') { ctx.moveTo(x - s * 0.55, y + s * 0.35); ctx.lineTo(x - s * 0.55, y - s * 0.3); ctx.lineTo(x - s * 0.2, y); ctx.lineTo(x, y - s * 0.45); ctx.lineTo(x + s * 0.2, y); ctx.lineTo(x + s * 0.55, y - s * 0.3); ctx.lineTo(x + s * 0.55, y + s * 0.35); ctx.closePath(); ctx.fill(); }
  else { for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k * 4 * Math.PI) / 5; const px = x + Math.cos(a) * s * 0.6, py = y + Math.sin(a) * s * 0.6; if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
