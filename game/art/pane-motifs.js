// The pictures leaded into each pane: sixteen motifs (spark, wren, carp, key, bell, moon, crown, rose and the
// eight specials), each drawn as pale glass pieces inside the coloured pane, outlined in lead.
import { strokeLead } from './glass-paint.js';

const P = (ctx, pts, s, x, y) => {
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i ? ctx.lineTo(x + px * s, y + py * s) : ctx.moveTo(x + px * s, y + py * s)));
  ctx.closePath();
};

function piece(ctx, fill, lead) {
  ctx.fillStyle = fill;
  ctx.fill();
  strokeLead(ctx, lead);
}

/** Draw `motif` centred at x,y in a box of half-size s. `pale` is the light glass colour, `dark` an accent. */
export function drawMotif(ctx, motif, x, y, s, pale = '#fff6dc', dark = '#3a2a1a') {
  const lead = Math.max(1.2, s * 0.07);
  ctx.save();
  switch (motif) {
    case 'spark':
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        P(ctx, [[0, 0], [Math.cos(a - 0.28) * 0.35, Math.sin(a - 0.28) * 0.35], [Math.cos(a) * 0.95, Math.sin(a) * 0.95], [Math.cos(a + 0.28) * 0.35, Math.sin(a + 0.28) * 0.35]], s, x, y);
        piece(ctx, k % 2 ? pale : '#fff9b0', lead);
      }
      break;
    case 'wren':
    case 'lark': {
      // body, wing, tail, beak
      ctx.beginPath(); ctx.ellipse(x, y + s * 0.05, s * 0.55, s * 0.4, -0.2, 0, Math.PI * 2); piece(ctx, pale, lead);
      P(ctx, [[-0.1, -0.05], [0.45, -0.35], [0.35, 0.15]], s, x, y); piece(ctx, motif === 'lark' ? '#ffe38a' : '#f2c9a0', lead);
      P(ctx, [[-0.5, -0.05], [-0.95, -0.55], [-0.85, 0.05]], s, x, y); piece(ctx, pale, lead);
      P(ctx, [[0.5, -0.2], [0.85, -0.12], [0.52, 0]], s, x, y); piece(ctx, '#f0a210', lead);
      ctx.beginPath(); ctx.arc(x + s * 0.32, y - s * 0.12, s * 0.06, 0, Math.PI * 2); ctx.fillStyle = dark; ctx.fill();
      break;
    }
    case 'carp':
    case 'wave': {
      if (motif === 'wave') {
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          const yy = y - s * 0.45 + k * s * 0.42;
          ctx.moveTo(x - s * 0.9, yy + s * 0.2);
          ctx.bezierCurveTo(x - s * 0.5, yy - s * 0.25, x - s * 0.1, yy + s * 0.45, x + s * 0.3, yy);
          ctx.bezierCurveTo(x + s * 0.55, yy - s * 0.25, x + s * 0.8, yy, x + s * 0.9, yy + s * 0.2);
          ctx.lineTo(x + s * 0.9, yy + s * 0.38); ctx.lineTo(x - s * 0.9, yy + s * 0.38); ctx.closePath();
          piece(ctx, k === 1 ? '#bfe3ff' : pale, lead);
        }
        break;
      }
      ctx.beginPath(); ctx.ellipse(x - s * 0.08, y, s * 0.62, s * 0.34, 0, 0, Math.PI * 2); piece(ctx, pale, lead);
      P(ctx, [[0.5, 0], [0.95, -0.42], [0.88, 0.42]], s, x, y); piece(ctx, '#ffb08a', lead);
      P(ctx, [[-0.1, -0.3], [0.15, -0.62], [0.28, -0.28]], s, x, y); piece(ctx, '#ffb08a', lead);
      ctx.beginPath(); ctx.arc(x - s * 0.45, y - s * 0.07, s * 0.07, 0, Math.PI * 2); ctx.fillStyle = dark; ctx.fill();
      break;
    }
    case 'key':
      ctx.beginPath(); ctx.arc(x - s * 0.45, y, s * 0.36, 0, Math.PI * 2); piece(ctx, '#ffe38a', lead);
      ctx.beginPath(); ctx.arc(x - s * 0.45, y, s * 0.14, 0, Math.PI * 2); ctx.fillStyle = dark; ctx.fill();
      P(ctx, [[-0.12, -0.1], [0.9, -0.1], [0.9, 0.1], [-0.12, 0.1]], s, x, y); piece(ctx, '#ffe38a', lead);
      P(ctx, [[0.55, 0.1], [0.7, 0.1], [0.7, 0.42], [0.55, 0.42]], s, x, y); piece(ctx, '#ffe38a', lead);
      P(ctx, [[0.78, 0.1], [0.9, 0.1], [0.9, 0.32], [0.78, 0.32]], s, x, y); piece(ctx, '#ffe38a', lead);
      break;
    case 'bell':
      ctx.beginPath();
      ctx.moveTo(x - s * 0.7, y + s * 0.5);
      ctx.bezierCurveTo(x - s * 0.55, y + s * 0.2, x - s * 0.5, y - s * 0.75, x, y - s * 0.75);
      ctx.bezierCurveTo(x + s * 0.5, y - s * 0.75, x + s * 0.55, y + s * 0.2, x + s * 0.7, y + s * 0.5);
      ctx.closePath(); piece(ctx, '#ffe7a0', lead);
      ctx.beginPath(); ctx.arc(x, y + s * 0.62, s * 0.15, 0, Math.PI * 2); piece(ctx, pale, lead);
      break;
    case 'moon':
      ctx.beginPath(); ctx.arc(x, y, s * 0.75, 0, Math.PI * 2); ctx.arc(x + s * 0.35, y - s * 0.2, s * 0.6, 0, Math.PI * 2, true); piece(ctx, '#fff3c4', lead);
      ctx.beginPath(); ctx.arc(x + s * 0.55, y + s * 0.4, s * 0.1, 0, Math.PI * 2); piece(ctx, pale, lead);
      break;
    case 'crown':
      P(ctx, [[-0.8, 0.5], [-0.8, -0.35], [-0.4, 0.05], [0, -0.6], [0.4, 0.05], [0.8, -0.35], [0.8, 0.5]], s, x, y); piece(ctx, '#ffd45a', lead);
      for (const px of [-0.8, 0, 0.8]) { ctx.beginPath(); ctx.arc(x + px * s, y - (px === 0 ? 0.68 : 0.45) * s, s * 0.11, 0, Math.PI * 2); piece(ctx, pale, lead); }
      break;
    case 'rose':
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * s * 0.48, y + Math.sin(a) * s * 0.48, s * 0.3, s * 0.18, a, 0, Math.PI * 2);
        piece(ctx, k % 2 ? pale : '#ffd0d8', lead);
      }
      ctx.beginPath(); ctx.arc(x, y, s * 0.26, 0, Math.PI * 2); piece(ctx, '#ffe38a', lead);
      break;
    case 'shard':
      P(ctx, [[-0.7, 0.7], [-0.2, -0.8], [0.1, -0.1], [0.7, -0.6], [0.4, 0.75]], s, x, y); piece(ctx, pale, lead);
      P(ctx, [[-0.2, -0.8], [0.1, -0.1], [-0.25, 0.3]], s, x, y); piece(ctx, '#ffb0a0', lead);
      break;
    case 'fox':
      P(ctx, [[-0.7, -0.75], [-0.25, -0.3], [0.25, -0.3], [0.7, -0.75], [0.6, 0.05], [0, 0.8], [-0.6, 0.05]], s, x, y); piece(ctx, '#ffb070', lead);
      P(ctx, [[-0.4, 0.15], [0, 0.8], [0.4, 0.15], [0, 0.3]], s, x, y); piece(ctx, pale, lead);
      for (const px of [-0.28, 0.28]) { ctx.beginPath(); ctx.arc(x + px * s, y - s * 0.05, s * 0.07, 0, Math.PI * 2); ctx.fillStyle = dark; ctx.fill(); }
      break;
    case 'lens':
      ctx.beginPath(); ctx.ellipse(x, y, s * 0.85, s * 0.5, 0, 0, Math.PI * 2); piece(ctx, pale, lead);
      ctx.beginPath(); ctx.arc(x, y, s * 0.32, 0, Math.PI * 2); piece(ctx, '#8fc3ff', lead);
      ctx.beginPath(); ctx.arc(x - s * 0.1, y - s * 0.1, s * 0.09, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
      break;
    case 'prism':
      P(ctx, [[0, -0.85], [0.75, 0.6], [-0.75, 0.6]], s, x, y); piece(ctx, pale, lead);
      for (let k = 0; k < 3; k++) { P(ctx, [[0.2, 0.05 + k * 0.15], [0.95, -0.1 + k * 0.28], [0.95, 0.05 + k * 0.28], [0.25, 0.15 + k * 0.15]], s, x, y); piece(ctx, ['#ff8a8f', '#ffe08a', '#8fc3ff'][k], lead * 0.7); }
      break;
    case 'ivy':
      ctx.beginPath(); ctx.moveTo(x - s * 0.8, y + s * 0.7); ctx.bezierCurveTo(x - s * 0.2, y + s * 0.2, x + s * 0.1, y - s * 0.2, x + s * 0.7, y - s * 0.75);
      ctx.strokeStyle = '#2b2622'; ctx.lineWidth = lead * 1.6; ctx.stroke();
      for (const [px, py, a] of [[-0.45, 0.35, -0.6], [0, -0.05, 0.5], [0.4, -0.45, -0.4]]) { ctx.beginPath(); ctx.ellipse(x + px * s, y + py * s, s * 0.3, s * 0.18, a, 0, Math.PI * 2); piece(ctx, '#bff5cc', lead); }
      break;
    case 'hare':
      ctx.beginPath(); ctx.ellipse(x, y + s * 0.3, s * 0.55, s * 0.4, 0, 0, Math.PI * 2); piece(ctx, pale, lead);
      ctx.beginPath(); ctx.ellipse(x + s * 0.35, y - s * 0.05, s * 0.28, s * 0.24, 0, 0, Math.PI * 2); piece(ctx, pale, lead);
      for (const px of [0.25, 0.48]) { ctx.beginPath(); ctx.ellipse(x + px * s, y - s * 0.55, s * 0.09, s * 0.32, 0.15, 0, Math.PI * 2); piece(ctx, '#ffd6dc', lead); }
      break;
    default:
      ctx.beginPath(); ctx.arc(x, y, s * 0.5, 0, Math.PI * 2); piece(ctx, pale, lead);
  }
  ctx.restore();
}
