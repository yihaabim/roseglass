// Victory: your window blazes in every petal, rays wheel and glass confetti falls; the score and the duel's
// numbers; the pilgrimage map with this chapel won and the next one lit; and three boons to choose from.
import { chapelBackdrop } from '../art/chapel-backdrop-painter.js';
import { drawRoseWindow } from '../art/rose-window-painter.js';
import { drawPortrait } from '../art/rival-portraits.js';
import { drawSuitJewel } from '../art/suit-glyphs.js';
import { drawRays, confettiRain } from '../fx/flourish.js';
import { stepParticles, drawParticles } from '../fx/shatter.js';
import { CHAPELS } from '../chapels/all-chapels.js';
import { BOONS, boonByKey } from '../campaign/pilgrim-boons.js';
import { boonOffer } from '../campaign/pilgrimage-run.js';
import { WIN_LIGHT } from '../rules/duel-state.js';
import { font, fitText, outlinedText, panel } from '../ui/text-style.js';
import { roundRect } from '../art/glass-paint.js';
import { pealWin } from '../audio/glass-chimes.js';

export class VictoryScreen {
  constructor(app, state, run) {
    this.app = app;
    this.state = state;
    this.run = run;
    this.time = 0;
    this.particles = [];
    confettiRain(this.particles, 1280, state.seed % 97 + 3);
    this.offer = boonOffer(run, BOONS);
    this.hover = -1;
    this.last = run.chapelIndex >= CHAPELS.length - 1;
    pealWin();
  }

  update(dt) {
    this.time += dt;
    stepParticles(this.particles, dt);
    if (this.particles.length < 40) confettiRain(this.particles, 1280, Math.floor(this.time * 10));
  }

  boonRect(k) {
    return { x: 520 + k * 246, y: 582, w: 232, h: 132 };
  }

  draw(ctx) {
    const s = this.state;
    const you = s.players.you, rival = s.players.rival;
    ctx.drawImage(chapelBackdrop(s.chapel), 0, 0);
    const cx = 270, cy = 372, R = 172;
    drawRays(ctx, cx, cy, 460, this.time, 'rgba(255,224,130,0.3)');
    drawRoseWindow(ctx, cx, cy, R, you.window, { lit: [0, 1, 2, 3, 4, 5, 6, 7], time: this.time, light: you.light, goal: WIN_LIGHT });
    // banner
    ctx.save();
    roundRect(ctx, 470, 18, 780, 104, 20);
    ctx.fillStyle = 'rgba(60,36,12,0.9)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffd45a';
    ctx.stroke();
    ctx.restore();
    outlinedText(ctx, 'VICTORY — YOUR WINDOW BLAZES', 860, 56, 40, '#ffe27a', '#3a2410');
    ctx.textBaseline = 'middle';
    fitText(ctx, `You out-glazed ${s.chapel.rival.name} at ${s.chapel.chapelName}`, 860, 98, 740, 18, 700, '#fff2cc', 'center');
    // score
    panel(ctx, 470, 138, 400, 150);
    drawPortrait(ctx, 'wren', 530, 200, 44, 'glad');
    drawPortrait(ctx, s.chapel.rival.portrait, 810, 200, 44, 'stunned');
    outlinedText(ctx, `${you.light}`, 620, 196, 52, '#f0a210', '#3a2410');
    outlinedText(ctx, '—', 670, 196, 34, '#7a5a30', '#fff');
    outlinedText(ctx, `${rival.light}`, 720, 196, 52, '#a3242f', '#fff');
    ctx.textBaseline = 'alphabetic';
    fitText(ctx, `LIGHT after ${s.round} rounds · first to ${WIN_LIGHT}`, 670, 250, 220, 13, 800, '#7a5a30', 'center');
    fitText(ctx, `“${s.chapel.taunts[2]} …and yet your glass outshone mine.”`, 670, 276, 380, 12.5, 600, '#5a3a14', 'center');
    // the duel's numbers
    panel(ctx, 884, 138, 366, 150);
    fitText(ctx, 'THE DUEL IN NUMBERS', 900, 164, 330, 15, 900, '#4a2e10');
    const rows = [
      ['Sun Light', you.stats.sunLight, rival.stats.sunLight],
      ['Combo Light', you.stats.comboLight, rival.stats.comboLight],
      ['Panes shattered', you.stats.shatters, rival.stats.shatters],
      ['Panes set', you.stats.sets, rival.stats.sets],
    ];
    rows.forEach(([n, a, b], k) => {
      const y = 192 + k * 24;
      fitText(ctx, n, 900, y, 170, 14, 700, '#3a2210');
      fitText(ctx, String(a), 1150, y, 60, 15, 900, '#b8670a', 'right');
      fitText(ctx, String(b), 1230, y, 60, 15, 900, '#a3242f', 'right');
    });
    fitText(ctx, 'YOU', 1150, 284, 60, 10.5, 900, '#b8670a', 'right');
    fitText(ctx, 'HER', 1230, 284, 60, 10.5, 900, '#a3242f', 'right');
    this.drawMap(ctx);
    this.drawBoons(ctx);
    drawParticles(ctx, this.particles);
  }

  drawMap(ctx) {
    panel(ctx, 470, 300, 780, 266);
    ctx.textBaseline = 'alphabetic';
    fitText(ctx, 'THE PILGRIMAGE OF VELLMERE', 490, 328, 400, 16, 900, '#4a2e10');
    const won = this.run.won.length;
    fitText(ctx, `${won} of 5 chapels alight`, 1230, 328, 300, 14, 800, '#b8670a', 'right');
    const pts = CHAPELS.map((c, k) => [540 + k * 162, 430 + (k % 2 ? -40 : 30)]);
    ctx.save();
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (let k = 0; k < pts.length - 1; k++) {
      ctx.setLineDash(k < won - 1 ? [] : [10, 9]);
      ctx.strokeStyle = k < won - 1 ? '#e0a020' : '#c9b080';
      ctx.beginPath();
      ctx.moveTo(...pts[k]);
      ctx.quadraticCurveTo((pts[k][0] + pts[k + 1][0]) / 2, pts[k][1] + 60, ...pts[k + 1]);
      ctx.stroke();
    }
    ctx.restore();
    CHAPELS.forEach((c, k) => {
      const [x, y] = pts[k];
      const done = k < won;
      const next = k === won;
      if (next) {
        ctx.beginPath();
        ctx.arc(x, y, 50 + Math.sin(this.time * 3) * 3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,207,58,0.35)';
        ctx.fill();
      }
      drawPortrait(ctx, c.rival.portrait, x, y, 38, done ? 'stunned' : 'calm');
      if (done) {
        ctx.beginPath();
        ctx.arc(x + 28, y - 28, 13, 0, Math.PI * 2);
        ctx.fillStyle = '#2f9e44';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + 21, y - 28); ctx.lineTo(x + 26, y - 22); ctx.lineTo(x + 35, y - 34);
        ctx.stroke();
      }
      ctx.textBaseline = 'alphabetic';
      fitText(ctx, c.place.toUpperCase(), x, y + 58, 150, 13.5, 900, done ? '#7a4a00' : '#5a4a3a', 'center');
      fitText(ctx, done ? 'ALIGHT' : next ? `NEXT · ${c.rule.name}` : c.rule.name, x, y + 76, 150, 11.5, 800, next ? '#c0392b' : '#7a5a30', 'center');
    });
  }

  drawBoons(ctx) {
    ctx.textBaseline = 'alphabetic';
    if (this.last) {
      panel(ctx, 520, 582, 730, 132);
      outlinedText(ctx, 'THE HIGH ROSE IS ALIGHT', 885, 630, 34, '#ffe27a', '#3a2410');
      fitText(ctx, 'Your pilgrimage is complete. Press Enter to begin again.', 885, 676, 600, 17, 700, '#4a2e10', 'center');
      return;
    }
    fitText(ctx, 'CHOOSE A BOON FOR THE ROAD', 470, 600, 50, 0.1, 900, 'rgba(0,0,0,0)');
    this.offer.forEach((b, k) => {
      const r = this.boonRect(k);
      panel(ctx, r.x, r.y, r.w, r.h, { edge: this.hover === k ? '#e08a10' : '#b8903c', lw: this.hover === k ? 4 : 2 });
      drawSuitJewel(ctx, b.icon, r.x + 32, r.y + 38, 20, 0.6);
      fitText(ctx, b.name.toUpperCase(), r.x + 62, r.y + 40, r.w - 72, 18, 900, '#3a2210');
      fitText(ctx, b.text, r.x + 16, r.y + 80, r.w - 32, 15, 700, '#5a3a14');
      ctx.font = font(13, 900);
      ctx.fillStyle = '#b8670a';
      ctx.textAlign = 'left';
      ctx.fillText(`PRESS ${k + 1}`, r.x + 16, r.y + 112);
    });
    ctx.save();
    ctx.translate(494, 648);
    ctx.rotate(-Math.PI / 2);
    fitText(ctx, 'CHOOSE A BOON', 0, 0, 140, 14, 900, '#4a2e10', 'center');
    ctx.restore();
    const held = this.run.boons.map((k) => boonByKey(k)?.name || k);
    ctx.textBaseline = 'middle';
    outlinedText(ctx, `Boons held: ${held.length ? held.join(' · ') : 'none yet'}`, 520, 746, 15, '#fff6e0', '#2a1a0a', 800, 'left');
    ctx.textBaseline = 'alphabetic';
  }

  pointerMove(x, y) {
    this.hover = -1;
    this.offer.forEach((b, k) => { const r = this.boonRect(k); if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) this.hover = k; });
  }

  click(x, y) {
    this.pointerMove(x, y);
    if (this.last) { this.app.newRun(); return; }
    if (this.hover >= 0) this.app.chooseBoon(this.offer[this.hover].key);
  }

  key(k) {
    if (this.last && (k === 'Enter' || k === ' ')) { this.app.newRun(); return; }
    if (/^[1-3]$/.test(k) && this.offer[+k - 1]) this.app.chooseBoon(this.offer[+k - 1].key);
    if (k === 'Escape') this.app.goTitle();
  }
}
