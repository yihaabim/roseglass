// Title: ROSEGLASS in gold over a great rose window the sun wheels across, the one rule, the menu, four panes
// (one per suit) and the pilgrimage of five chapels with their five rivals along the bottom.
import { chapelBackdrop } from '../art/chapel-backdrop-painter.js';
import { drawRoseWindow } from '../art/rose-window-painter.js';
import { drawSunbeams } from '../art/sunbeam-light.js';
import { drawCardFace } from '../art/card-face.js';
import { drawPortrait } from '../art/rival-portraits.js';
import { drawRays } from '../fx/flourish.js';
import { CHAPELS } from '../chapels/all-chapels.js';
import { buildFortyPanes } from '../rules/deck-of-forty-panes.js';
import { litPetals } from '../rules/sunbeam-scores-lit-panes.js';
import { font, fitText, outlinedText, panel } from '../ui/text-style.js';
import { drawButton } from '../ui/hud-panels.js';
import { roundRect } from '../art/glass-paint.js';

const PANES = buildFortyPanes('title');
const pane = (suit, value) => ({ ...PANES.find((p) => p.suit === suit && p.value === value && !p.special), chipped: 0 });
const DEMO = [pane('amber', 8), pane('ruby', 7), pane('verdant', 5), pane('cobalt', 6), pane('amber', 4), pane('ruby', 3), pane('cobalt', 8), pane('verdant', 7)];
const FAN = [pane('ruby', 7), pane('cobalt', 5), pane('amber', 8), pane('verdant', 6)];

const BTN = {
  begin: { x: 900, y: 236, w: 330, h: 64 },
  rules: { x: 900, y: 312, w: 330, h: 48 },
  codex: { x: 900, y: 372, w: 330, h: 48 },
};

export class TitleScreen {
  constructor(app, opts = {}) {
    this.app = app;
    this.time = 0;
    this.hover = null;
  }

  update(dt) { this.time += dt; }

  draw(ctx) {
    const highRose = CHAPELS[4];
    ctx.drawImage(chapelBackdrop(highRose), 0, 0);
    const cx = 640, cy = 338, R = 196;
    const sunAt = Math.floor(this.time / 1.2) % 8;
    drawRays(ctx, cx, cy, 520, this.time, 'rgba(255,226,140,0.22)');
    drawRoseWindow(ctx, cx, cy, R, DEMO, { lit: litPetals(sunAt), next: litPetals((sunAt + 1) % 8), time: this.time, light: 75, goal: 75 });
    drawSunbeams(ctx, { x: 640, y: 34 }, [{ cx, cy, R }], litPetals(sunAt), this.time);
    // the name, in gold glass letters
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = font(96, 900);
    ctx.lineJoin = 'round';
    ctx.lineWidth = 16;
    ctx.strokeStyle = '#3a2410';
    ctx.strokeText('ROSEGLASS', 640, 86);
    const g = ctx.createLinearGradient(0, 40, 0, 130);
    g.addColorStop(0, '#fff4b0');
    g.addColorStop(0.5, '#f0b020');
    g.addColorStop(1, '#b86e00');
    ctx.fillStyle = g;
    ctx.fillText('ROSEGLASS', 640, 86);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.strokeText('ROSEGLASS', 640, 84);
    ctx.restore();
    panel(ctx, 470, 128, 340, 34, { r: 17, top: 'rgba(60,36,12,0.88)', bottom: 'rgba(60,36,12,0.88)', edge: '#ffd45a' });
    ctx.textBaseline = 'middle';
    fitText(ctx, 'A STAINED-GLASS CARD DUEL', 640, 146, 320, 18, 800, '#ffe9a8', 'center');
    // the one rule
    panel(ctx, 380, 562, 520, 48, { r: 24, top: 'rgba(255,250,238,0.97)', bottom: 'rgba(246,232,204,0.97)' });
    fitText(ctx, 'Set a pane to catch the sun — or throw it to shatter theirs.', 640, 587, 490, 19, 800, '#4a2e10', 'center');
    // four panes, one per suit, fanned on the left
    FAN.forEach((c, k) => {
      ctx.save();
      ctx.translate(150 + k * 62, 360 + Math.abs(k - 1.5) * 12);
      ctx.rotate((k - 1.5) * 0.12);
      drawCardFace(ctx, c, -62, -88, 124, 176, { glow: 0.3 });
      ctx.restore();
    });
    fitText(ctx, '4 suits · 40 painted panes', 236, 492, 260, 16, 800, '#5a3a14', 'center');
    // menu
    const run = this.app.run;
    drawButton(ctx, BTN.begin, run && run.chapelIndex > 0 ? `CONTINUE · CHAPEL ${run.chapelIndex + 1}` : 'BEGIN PILGRIMAGE', '↵', { primary: true, hover: this.hover === 'begin' });
    drawButton(ctx, BTN.rules, 'HOW TO PLAY', 'R', { hover: this.hover === 'rules' });
    drawButton(ctx, BTN.codex, 'NEW PILGRIMAGE', 'N', { hover: this.hover === 'codex' });
    fitText(ctx, 'Mouse or keys · 1–6 pick · Enter play · E end turn', 1065, 446, 330, 13, 700, '#6b4a20', 'center');
    fitText(ctx, 'H hint · Z undo · M sound', 1065, 466, 330, 13, 700, '#6b4a20', 'center');
    this.drawPilgrimage(ctx);
  }

  drawPilgrimage(ctx) {
    const y = 700;
    panel(ctx, 30, 622, 1220, 166, { r: 16 });
    ctx.textBaseline = 'alphabetic';
    fitText(ctx, 'THE PILGRIMAGE OF VELLMERE — 5 CHAPELS, 5 RIVALS, ONE RULE EACH', 640, 646, 1100, 15, 900, '#4a2e10', 'center');
    const xs = CHAPELS.map((c, k) => 140 + k * 250);
    ctx.save();
    ctx.setLineDash([10, 8]);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#c9a050';
    ctx.beginPath();
    ctx.moveTo(xs[0], y);
    for (const x of xs) ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();
    CHAPELS.forEach((c, k) => {
      const x = xs[k];
      drawPortrait(ctx, c.rival.portrait, x - 62, y + 10, 40, k === 4 ? 'smug' : 'calm');
      ctx.textAlign = 'left';
      fitText(ctx, c.rival.name, x - 14, y - 10, 150, 16, 900, '#3a2210');
      fitText(ctx, c.place, x - 14, y + 10, 150, 13, 700, '#7a5a30');
      roundRect(ctx, x - 14, y + 22, 150, 22, 11);
      ctx.fillStyle = c.backdrop.accent;
      ctx.fill();
      ctx.textBaseline = 'middle';
      fitText(ctx, `${c.rule.name}`, x - 6, y + 34, 134, 11.5, 800, '#fff');
      ctx.textBaseline = 'alphabetic';
      ctx.font = font(13, 900);
      ctx.fillStyle = '#b8903c';
      ctx.textAlign = 'center';
      ctx.fillText(['I', 'II', 'III', 'IV', 'V'][k], x - 62, y - 38);
    });
  }

  pointerMove(x, y) {
    this.hover = null;
    for (const [k, r] of Object.entries(BTN)) if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) this.hover = k;
  }

  click(x, y) {
    this.pointerMove(x, y);
    if (this.hover === 'begin') this.app.startDuel();
    if (this.hover === 'rules') this.app.goRules();
    if (this.hover === 'codex') this.app.newRun();
  }

  key(k) {
    if (k === 'Enter' || k === ' ') this.app.startDuel();
    if (k === 'r' || k === 'R') this.app.goRules();
    if (k === 'n' || k === 'N') this.app.newRun();
  }
}
