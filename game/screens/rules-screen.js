// How to play, on one illuminated page: the three verbs of a turn (SET, THROW, the SUN) each drawn with
// the game's own painters, then the counter wheel, the combos, and the eight special panes that bend a rule.
// Any key or click returns to the screen you came from.
import { chapelBackdrop } from '../art/chapel-backdrop-painter.js';
import { drawRoseWindow } from '../art/rose-window-painter.js';
import { drawCardFace } from '../art/card-face.js';
import { drawSuitJewel } from '../art/suit-glyphs.js';
import { CHAPELS } from '../chapels/all-chapels.js';
import { SPECIALS } from '../rules/deck-of-forty-panes.js';
import { WIN_LIGHT, MAX_ROUNDS, PLAYS_PER_TURN } from '../rules/duel-state.js';
import { emptyWindow } from '../rules/rose-window.js';
import { font, fitText, outlinedText, panel } from '../ui/text-style.js';
import { drawCounterWheel, drawComboList, drawButton } from '../ui/hud-panels.js';

const BACK = { x: 1030, y: 722, w: 220, h: 56 };

function pane(suit, value, motif, name) {
  return { id: `rule-${suit}-${value}`, suit, value, base: value, motif, name, special: null, chipped: 0 };
}

function demoWindow(entries) {
  const w = emptyWindow();
  for (const [i, p] of entries) w[i] = p;
  return w;
}

export class RulesScreen {
  constructor(app, back) {
    this.app = app;
    this.back = back;
    this.time = 0;
    this.hover = false;
    this.chapel = CHAPELS[0];
    this.win = demoWindow([
      [0, pane('amber', 6, 'moon', 'Noon Moon')],
      [1, pane('amber', 4, 'key', 'Noon Key')],
      [2, pane('cobalt', 7, 'crown', 'Tide Crown')],
      [6, pane('verdant', 3, 'carp', 'Moss Carp')],
      [7, pane('amber', 5, 'bell', 'Noon Bell')],
    ]);
  }

  update(dt) { this.time += dt; }

  step(ctx, x, n, title, lines) {
    panel(ctx, x, 128, 392, 300);
    ctx.beginPath();
    ctx.arc(x + 34, 160, 20, 0, Math.PI * 2);
    ctx.fillStyle = '#7a4a12';
    ctx.fill();
    outlinedText(ctx, String(n), x + 34, 161, 22, '#ffd36a', '#3a2410');
    ctx.textBaseline = 'middle';
    fitText(ctx, title, x + 66, 161, 310, 22, 900, '#3a2210');
    ctx.textBaseline = 'alphabetic';
    lines.forEach((l, k) => fitText(ctx, l, x + 20, 352 + k * 22, 356, 15, 700, '#4a2e10'));
  }

  draw(ctx) {
    ctx.drawImage(chapelBackdrop(this.chapel), 0, 0);
    ctx.fillStyle = 'rgba(250,240,215,0.35)';
    ctx.fillRect(0, 0, 1280, 800);
    outlinedText(ctx, 'HOW TO PLAY ROSEGLASS', 640, 44, 40, '#ffd36a', '#3a2410');
    ctx.textBaseline = 'middle';
    outlinedText(ctx, `Each turn: ${PLAYS_PER_TURN} plays (one may be a throw). First window to ${WIN_LIGHT} Light wins; most Light after ${MAX_ROUNDS} rounds if not.`, 640, 92, 17, '#fff6e0', '#3a2410', 800);

    // 1 SET
    this.step(ctx, 26, 1, 'SET a pane', [
      'Place a pane in an empty petal of your',
      'window. Same suit beside it = LEAD CAME:',
      '+1 Light each, and +3 guard against throws.',
    ]);
    drawCardFace(ctx, pane('amber', 7, 'crown', 'Noon Crown'), 64, 188, 104, 146);
    ctx.font = font(40, 900);
    ctx.fillStyle = '#b8670a';
    ctx.textAlign = 'center';
    ctx.fillText('→', 198, 272);
    drawRoseWindow(ctx, 316, 262, 74, this.win, { lit: [], next: [3], time: this.time, light: 0, goal: WIN_LIGHT, small: true });

    // 2 THROW
    this.step(ctx, 444, 2, 'or THROW it', [
      'Value + counter edge (±2) must reach the',
      'target’s value +2 (+3 if leaded) to SHATTER',
      'it. Short of that it only CHIPS it by 1.',
    ]);
    drawCardFace(ctx, pane('cobalt', 8, 'rose', 'Tide Rose'), 476, 188, 104, 146, { tag: 'THROW' });
    ctx.font = font(14, 900);
    ctx.fillStyle = '#7a1420';
    ctx.textAlign = 'center';
    ctx.fillText('8 + 2 = 10', 628, 236);
    ctx.fillText('beats 3 + 2', 628, 256);
    ctx.font = font(30, 900);
    ctx.fillText('→', 628, 292);
    drawCardFace(ctx, pane('ruby', 3, 'carp', 'Ember Carp'), 676, 196, 96, 134);
    ctx.strokeStyle = 'rgba(40,20,10,0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (const [a, b] of [[[724, 262], [690, 214]], [[724, 262], [760, 222]], [[724, 262], [700, 318]], [[724, 262], [766, 300]], [[724, 262], [680, 270]]]) {
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo((a[0] + b[0]) / 2 + 6, (a[1] + b[1]) / 2 - 4);
      ctx.lineTo(b[0], b[1]);
    }
    ctx.stroke();
    outlinedText(ctx, 'SHATTERS!', 724, 268, 22 + Math.sin(this.time * 4) * 1.5, '#ffd36a', '#7a1420');

    // 3 SUN
    this.step(ctx, 862, 3, 'the SUN scores', [
      'After both turns the beam lights 3 petals of',
      'each window: each lit pane scores its value.',
      'Glaze the dashed NEXT petals before it comes.',
    ]);
    drawRoseWindow(ctx, 1058, 262, 74, this.win, { lit: [7, 0, 1], next: [2, 3, 4], time: this.time, light: 15, goal: WIN_LIGHT, small: true });

    // wheel, combos, specials
    drawCounterWheel(ctx, { x: 26, y: 444, w: 230, h: 258 });
    drawComboList(ctx, { x: 268, y: 444, w: 260, h: 258 });
    panel(ctx, 540, 444, 714, 258);
    ctx.textBaseline = 'alphabetic';
    fitText(ctx, 'EIGHT SPECIAL PANES — EACH BENDS ONE RULE', 560, 474, 670, 16, 900, '#3a2210');
    SPECIALS.forEach((sp, k) => {
      const col = k % 2, row = Math.floor(k / 2);
      const x = 562 + col * 346, y = 506 + row * 48;
      drawSuitJewel(ctx, sp.suit, x + 14, y + 4, 12, 0.4);
      ctx.textBaseline = 'alphabetic';
      fitText(ctx, `${sp.name} ${sp.value}`, x + 34, y, 290, 15, 900, '#3a2210');
      fitText(ctx, sp.text, x + 34, y + 20, 296, 13.5, 700, '#5a3a14');
    });

    ctx.textBaseline = 'middle';
    outlinedText(ctx, 'Keys: 1–6 pick a pane · click a petal · Enter play · E end turn · H hint · Z undo · M sound', 500, 750, 15, '#fff6e0', '#3a2410', 800);
    drawButton(ctx, BACK, 'BACK', 'Esc', { primary: true, hover: this.hover });
  }

  pointerMove(x, y) {
    this.hover = x >= BACK.x && x <= BACK.x + BACK.w && y >= BACK.y && y <= BACK.y + BACK.h;
  }

  leave() {
    if (this.back) this.app.show(this.back);
    else this.app.goTitle();
  }

  click(x, y) {
    this.pointerMove(x, y);
    this.leave();
  }

  key() { this.leave(); }
}
