// Defeat: your window gone dark and cracked beside hers ablaze, the score, and the diagnosis of the loss in
// numbers — CAUSE -> EFFECT -> FIX — with retry (Enter) or the title (Esc).
import { chapelBackdrop } from '../art/chapel-backdrop-painter.js';
import { drawRoseWindow } from '../art/rose-window-painter.js';
import { drawPortrait } from '../art/rival-portraits.js';
import { drawRays } from '../fx/flourish.js';
import { WIN_LIGHT } from '../rules/duel-state.js';
import { diagnoseDefeat } from '../campaign/duel-diagnosis.js';
import { font, fitText, outlinedText, panel } from '../ui/text-style.js';
import { drawButton } from '../ui/hud-panels.js';
import { roundRect } from '../art/glass-paint.js';
import { tollLoss } from '../audio/glass-chimes.js';

const RETRY = { x: 700, y: 706, w: 300, h: 64 };
const TITLE = { x: 1016, y: 712, w: 230, h: 52 };

export class DefeatScreen {
  constructor(app, state, run) {
    this.app = app;
    this.state = state;
    this.run = run;
    this.time = 0;
    this.diag = diagnoseDefeat(state);
    this.hover = null;
    tollLoss();
  }

  update(dt) { this.time += dt; }

  draw(ctx) {
    const s = this.state;
    const you = s.players.you, rival = s.players.rival;
    ctx.drawImage(chapelBackdrop(s.chapel), 0, 0);
    // dusk falls over your side of the chapel
    const g = ctx.createLinearGradient(0, 0, 640, 0);
    g.addColorStop(0, 'rgba(40,30,60,0.45)');
    g.addColorStop(1, 'rgba(40,30,60,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 800);
    drawRoseWindow(ctx, 232, 330, 150, you.window, { lit: [], time: this.time, light: you.light, goal: WIN_LIGHT });
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(232, 330, 170, 0, Math.PI * 2);
    ctx.fillStyle = '#1a1430';
    ctx.fill();
    ctx.restore();
    drawRays(ctx, 1062, 330, 260, this.time, 'rgba(255,200,120,0.25)');
    drawRoseWindow(ctx, 1062, 330, 150, rival.window, { lit: [0, 1, 2, 3, 4, 5, 6, 7], time: this.time, light: rival.light, goal: WIN_LIGHT, medallion: '#e8b0a0', ringColor: s.chapel.backdrop.accent });
    // banner
    roundRect(ctx, 400, 18, 480, 104, 20);
    ctx.fillStyle = 'rgba(40,24,40,0.92)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#c0392b';
    ctx.stroke();
    outlinedText(ctx, 'DEFEAT', 640, 56, 46, '#ff9a8a', '#2a0a10');
    ctx.textBaseline = 'middle';
    fitText(ctx, `Your window went dark in ${s.chapel.place}`, 640, 98, 440, 18, 700, '#ffe0d8', 'center');
    // score + rival
    panel(ctx, 420, 140, 440, 120);
    drawPortrait(ctx, s.chapel.rival.portrait, 480, 200, 44, 'smug');
    outlinedText(ctx, `${you.light}`, 620, 190, 50, '#f0a210', '#3a2410');
    outlinedText(ctx, '—', 672, 190, 32, '#7a5a30', '#fff');
    outlinedText(ctx, `${rival.light}`, 728, 190, 50, '#a3242f', '#fff');
    ctx.textBaseline = 'alphabetic';
    fitText(ctx, `YOU · ${s.chapel.rival.name.toUpperCase()} · ${s.round} rounds`, 672, 236, 330, 13, 800, '#7a5a30', 'center');
    outlinedText(ctx, `“${s.chapel.taunts[1]}”`, 640, 290, 16, '#fff6e0', '#3a2410', 700);
    this.drawDiagnosis(ctx);
    outlinedText(ctx, 'YOUR WINDOW', 232, 528, 16, '#fff', '#2a1a0a');
    outlinedText(ctx, `${s.chapel.rival.name.toUpperCase()}'S WINDOW`, 1062, 528, 16, '#fff', '#2a1a0a');
    drawButton(ctx, RETRY, 'RETRY CHAPEL', '↵', { primary: true, hover: this.hover === 'retry' });
    drawButton(ctx, TITLE, 'TITLE', 'Esc', { hover: this.hover === 'title' });
    ctx.textBaseline = 'alphabetic';
    fitText(ctx, `Pilgrimage: chapel ${this.run.chapelIndex + 1} of 5 · boons kept: ${this.run.boons.length}`, 40, 750, 600, 15, 800, '#fff6e0');
  }

  drawDiagnosis(ctx) {
    const d = this.diag;
    const x = 40, y = 552, w = 640, h = 140;
    panel(ctx, 400, 312, 480, 380, { edge: '#c0392b' });
    ctx.textBaseline = 'alphabetic';
    fitText(ctx, 'WHY THE LIGHT WAS LOST', 420, 342, 440, 17, 900, '#7a1420');
    const block = (label, text, yy, color) => {
      roundRect(ctx, 420, yy - 18, 86, 26, 8);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.textBaseline = 'middle';
      fitText(ctx, label, 463, yy - 4, 80, 13, 900, '#fff', 'center');
      ctx.textBaseline = 'alphabetic';
      this.wrap(ctx, text, 516, yy, 348, 15, 700, '#3a2210');
    };
    block('CAUSE', d.main.cause, 378, '#a3242f');
    block('EFFECT', d.main.effect, 434, '#b8670a');
    block('FIX ->', d.main.fix, 490, '#2f7d47');
    ctx.strokeStyle = 'rgba(160,120,60,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(420, 572); ctx.lineTo(860, 572); ctx.stroke();
    d.lines.forEach((l, k) => fitText(ctx, l, 420, 598 + k * 22, 440, 14.5, 700, '#5a3a14'));
    fitText(ctx, `${d.gap} Light short of ${this.state.chapel.rival.name}`, 860, 664, 220, 13, 900, '#a3242f', 'right');
  }

  wrap(ctx, text, x, y, maxW, size, weight, color) {
    ctx.font = font(size, weight);
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    const words = text.split(' ');
    let line = '';
    let yy = y;
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, yy); line = w; yy += size + 4; }
      else line = t;
    }
    if (line) ctx.fillText(line, x, yy);
  }

  pointerMove(x, y) {
    const inR = (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    this.hover = inR(RETRY) ? 'retry' : inR(TITLE) ? 'title' : null;
  }

  click(x, y) {
    this.pointerMove(x, y);
    if (this.hover === 'retry') this.app.startDuel();
    if (this.hover === 'title') this.app.goTitle();
  }

  key(k) {
    if (k === 'Enter' || k === ' ') this.app.startDuel();
    if (k === 'Escape') this.app.goTitle();
  }
}
