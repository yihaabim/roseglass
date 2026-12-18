// The duel table: draws the chapel, both rose windows, the sunbeam, the HUD and your hand, and runs a round:
// your plays (mouse or keys) -> her committed plays, animated -> the sun scores both windows -> next round.
import { LAYOUT, W, H } from '../ui/table-layout.js';
import { chapelBackdrop, drawArchFrame } from '../art/chapel-backdrop-painter.js';
import { drawRoseWindow, petalAt, petalCentre } from '../art/rose-window-painter.js';
import { drawSunbeams } from '../art/sunbeam-light.js';
import { drawCardFace } from '../art/card-face.js';
import { drawHand, handSlots, cardAtPoint } from '../ui/hand-fan.js';
import { drawChapelPanel, drawRivalPanel, drawRuleBanner, drawIntentPanel, drawCounterWheel, drawComboList, drawYouPanel, drawButton } from '../ui/hud-panels.js';
import { font, fitText, panel } from '../ui/text-style.js';
import { roundRect } from '../art/glass-paint.js';
import { SUITS, BEATS } from '../rules/suits-counter-wheel.js';
import { litPetals, scoreWindowUnderSun } from '../rules/sunbeam-scores-lit-panes.js';
import { playPane, endPlayerTurn, scoreRound, previewThrow, nextLitPetals, WIN_LIGHT } from '../rules/duel-state.js';
import { combosForSet } from '../rules/lead-came-combos.js';
import { planIntent, playCommitted, glyph } from '../ai/rival-intent.js';
import { hintFor } from '../ai/hint-search.js';
import { cloneForSearch } from '../ai/rival-brain.js';
import { ROMAN } from '../rules/rose-window.js';
import { Tweens, ease } from '../fx/tween.js';
import { dealCards } from '../fx/deal.js';
import { snapIntoPetal } from '../fx/snap.js';
import { shatterBurst, stepParticles, drawParticles } from '../fx/shatter.js';
import { popText, stepTexts, drawTexts } from '../fx/float-text.js';
import { makeShake, kick, applyShake } from '../fx/shake.js';
import { chimeSet, crashShatter, bellSun, tickDeal } from '../audio/glass-chimes.js';

const WHEEL = { x: 1112, y: 136, w: 156, h: 200 };
const COMBOS = { x: 1112, y: 344, w: 156, h: 238 };

export class TableScreen {
  constructor(app, state, opts = {}) {
    this.app = app;
    this.state = state;
    this.duelIndex = opts.duelIndex || state.chapel.order;
    this.ui = { hover: -1, selected: -1, petal: null, cursor: 0, hint: null, flashCombo: null };
    this.tweens = new Tweens();
    this.anim = {};
    this.flying = [];
    this.particles = [];
    this.texts = [];
    this.shake = makeShake();
    this.mood = 'calm';
    this.bubble = { text: state.chapel.taunts[0], age: 0 };
    this.busy = false;
    this.undo = [];
    this.time = 0;
    this.beamPulse = 0;
    if (!opts.frozen) this.startRound(true);
  }

  // ---- round flow ----
  startRound(first) {
    planIntent(this.state);
    this.undo = [];
    this.ui.hint = null;
    if (first) {
      this.busy = true;
      const cards = this.state.players.you.hand.slice();
      dealCards(this.tweens, this.anim, cards, { x: LAYOUT.deck.x, y: LAYOUT.deck.y }, (id) => this.slotOf(id), () => tickDeal());
      this.tweens.add(cards.length * 90 + 450, () => {}, { done: () => { this.busy = false; } });
    }
  }

  slotOf(id) {
    const hand = this.state.players.you.hand;
    const k = hand.findIndex((c) => c.id === id);
    return k < 0 ? null : handSlots(hand.length)[k];
  }

  snapshot() {
    const s = this.state;
    const c = cloneForSearch(s);
    return { players: c.players, sunAt: s.sunAt, log: s.log.length, history: s.history.length };
  }

  restore(snap) {
    const s = this.state;
    s.players = snap.players;
    s.sunAt = snap.sunAt;
    s.log.length = snap.log;
    s.history.length = snap.history;
  }

  play(play) {
    if (this.busy || this.state.over) return;
    const you = this.state.players.you;
    const k = you.hand.findIndex((c) => c.id === play.cardId);
    if (k < 0) return;
    const card = you.hand[k];
    const slot = handSlots(you.hand.length)[k];
    const snap = this.snapshot();
    const events = playPane(this.state, 'you', play);
    if (!events.length) return;
    this.undo.push(snap);
    this.ui.selected = -1;
    this.ui.hint = null;
    const target = play.action === 'set' ? LAYOUT.you : LAYOUT.rival;
    const [tx, ty] = petalCentre(target.cx, target.cy, target.R, play.petal);
    this.busy = true;
    snapIntoPetal(this.tweens, this.flying, card, { x: slot.x, y: slot.y, rot: slot.rot }, { x: tx - slot.w / 2, y: ty - slot.h / 2 }, () => {
      this.busy = false;
      this.showEvents(events, 'you');
    });
  }

  showEvents(events, who) {
    for (const e of events) {
      const side = (e.type === 'shatter' || e.type === 'chip') ? (who === 'you' ? LAYOUT.rival : LAYOUT.you) : (who === 'you' ? LAYOUT.you : LAYOUT.rival);
      const [x, y] = petalCentre(side.cx, side.cy, side.R, e.petal || 0);
      if (e.type === 'set') chimeSet(e.card.suit);
      if (e.type === 'shatter') {
        shatterBurst(this.particles, x, y, SUITS[e.targetSuit].glass, 28, e.petal + 3);
        crashShatter();
        kick(this.shake, 9);
        popText(this.texts, 'SHATTERED!', x, y - 30, { size: 34, color: '#ffffff', stroke: '#a3242f', sub: `throw ${e.power} vs guard ${e.guard}${e.edge > 0 ? ' · counter +2' : e.edge < 0 ? ' · countered −2' : ''}` });
        this.mood = who === 'you' ? 'cross' : 'smug';
        this.bubble = { text: who === 'you' ? 'My glass! You will pay for that pane.' : this.state.chapel.taunts[1], age: 0 };
      }
      if (e.type === 'chip' && !e.splash) popText(this.texts, 'CHIPPED −1', x, y - 20, { size: 24, color: '#fff3d0', stroke: '#7a4a00', sub: `throw ${e.power} vs guard ${e.guard}` });
      if (e.type === 'combo') {
        popText(this.texts, `${e.name} +${e.light}`, x, y - 50, { size: 28, color: '#fff1a8', stroke: '#7a4a00' });
        this.ui.flashCombo = e.name;
        if (e.key === 'cathedral') this.mood = who === 'you' ? 'stunned' : 'glad';
      }
      if (e.type === 'special') popText(this.texts, e.text, x, y + 30, { size: 18, color: '#e8f6ff', stroke: '#0b2a6e' });
    }
  }

  undoLast() {
    if (this.busy || !this.undo.length) return;
    this.restore(this.undo.pop());
    this.ui.selected = -1;
  }

  showHint() {
    if (this.busy) return;
    this.ui.hint = hintFor(this.state);
  }

  endTurn() {
    if (this.busy || this.state.over) return;
    this.busy = true;
    this.ui.selected = -1;
    endPlayerTurn(this.state);
    const plays = playCommitted(this.state);
    let delay = 200;
    for (const p of plays) {
      const rival = this.state.players.rival;
      const card = rival.hand.find((c) => c.id === p.cardId);
      if (!card) continue;
      this.tweens.add(1, () => {}, {
        delay,
        done: () => {
          const target = p.action === 'set' ? LAYOUT.rival : LAYOUT.you;
          const [tx, ty] = petalCentre(target.cx, target.cy, target.R, p.petal);
          const from = { x: LAYOUT.rivalPanel.x + 300, y: LAYOUT.rivalPanel.y + 20, rot: 0 };
          snapIntoPetal(this.tweens, this.flying, card, from, { x: tx - 59, y: ty - 84 }, () => {
            const ev = playPane(this.state, 'rival', p);
            this.showEvents(ev, 'rival');
          });
        },
      });
      delay += 900;
    }
    this.tweens.add(1, () => {}, { delay: delay + 300, done: () => this.scoreSun() });
  }

  scoreSun() {
    const ev = scoreRound(this.state);
    bellSun();
    this.beamPulse = 1;
    this.tweens.add(900, (e) => { this.beamPulse = 1 - e; });
    const you = LAYOUT.you, rv = LAYOUT.rival;
    popText(this.texts, `+${ev.you.total} SUNLIT${ev.you.glory ? ' · GLORY' : ''}`, you.cx, you.cy - you.R - 20, { size: 30, color: '#fff6c0', stroke: '#8a5300', life: 1.8 });
    popText(this.texts, `+${ev.rival.total}${ev.rival.glory ? ' · GLORY' : ''}`, rv.cx, rv.cy - rv.R - 20, { size: 26, color: '#fff6c0', stroke: '#5a2a00', life: 1.8 });
    this.tweens.add(1, () => {}, {
      delay: 1500,
      done: () => {
        if (this.state.over) {
          this.app.finishDuel(this.state);
        } else {
          this.busy = false;
          this.mood = 'calm';
          this.bubble = { text: this.state.chapel.taunts[this.state.round % this.state.chapel.taunts.length], age: 0 };
          this.startRound(false);
        }
      },
    });
  }

  // ---- input ----
  targetsFor(cardIdx) {
    const s = this.state;
    const you = s.players.you;
    const card = you.hand[cardIdx];
    if (!card) return [];
    const glare = litPetals(s.sunAt);
    const out = [];
    you.window.forEach((p, i) => { if (!p && !glare.includes(i)) out.push({ who: 'you', i, action: 'set' }); });
    s.players.rival.window.forEach((p, i) => { if (p) out.push({ who: 'rival', i, action: 'throw' }); });
    return out;
  }

  pointerMove(x, y) {
    const hand = this.state.players.you.hand;
    this.ui.hover = cardAtPoint(hand, x, y, this.ui.hover, this.ui.selected);
    this.ui.petal = this.petalUnder(x, y);
    this.ui.mouse = { x, y };
  }

  petalUnder(x, y) {
    const y0 = LAYOUT.you, r0 = LAYOUT.rival;
    const a = petalAt(y0.cx, y0.cy, y0.R, x, y);
    if (a >= 0) return { who: 'you', i: a };
    const b = petalAt(r0.cx, r0.cy, r0.R, x, y);
    if (b >= 0) return { who: 'rival', i: b };
    return null;
  }

  click(x, y) {
    const inRect = (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    if (inRect(LAYOUT.endTurn)) return this.endTurn();
    if (inRect(LAYOUT.hintBtn)) return this.showHint();
    if (inRect(LAYOUT.undoBtn)) return this.undoLast();
    const hand = this.state.players.you.hand;
    const k = cardAtPoint(hand, x, y, this.ui.hover, this.ui.selected);
    if (k >= 0) { this.ui.selected = this.ui.selected === k ? -1 : k; return; }
    const pt = this.petalUnder(x, y);
    if (pt && this.ui.selected >= 0) this.tryPlayAt(pt);
  }

  tryPlayAt(pt) {
    const card = this.state.players.you.hand[this.ui.selected];
    if (!card) return;
    const ok = this.targetsFor(this.ui.selected).find((t) => t.who === pt.who && t.i === pt.i);
    if (!ok) { popText(this.texts, pt.who === 'you' ? 'In the glare: set ahead of the sun' : 'Throw at a pane, not empty glass', 640, 560, { size: 18, color: '#fff', stroke: '#5a2a00' }); return; }
    this.play({ cardId: card.id, action: ok.action, petal: pt.i });
  }

  key(k) {
    const hand = this.state.players.you.hand;
    if (/^[1-6]$/.test(k)) { const i = +k - 1; if (i < hand.length) { this.ui.selected = i; this.ui.cursor = 0; } return; }
    if (k === 'e' || k === 'E') return this.endTurn();
    if (k === 'h' || k === 'H') return this.showHint();
    if (k === 'z' || k === 'Z') return this.undoLast();
    if ((k === 'r' || k === 'R') && !this.busy) return this.app.goRules();
    if (k === 'Escape') { this.ui.selected = -1; return; }
    if (this.ui.selected >= 0) {
      const targets = this.targetsFor(this.ui.selected);
      if (!targets.length) return;
      if (k === 'ArrowRight' || k === 'ArrowDown') this.ui.cursor = (this.ui.cursor + 1) % targets.length;
      if (k === 'ArrowLeft' || k === 'ArrowUp') this.ui.cursor = (this.ui.cursor + targets.length - 1) % targets.length;
      this.ui.petal = targets[this.ui.cursor % targets.length];
      if (k === 'Enter' || k === ' ') this.tryPlayAt(this.ui.petal);
    }
  }

  // ---- drawing ----
  update(dt) {
    this.time += dt;
    this.tweens.update(this.time * 1000);
    stepParticles(this.particles, dt);
    stepTexts(this.texts, dt);
    this.bubble.age += dt;
  }

  draw(ctx) {
    const s = this.state;
    const you = s.players.you, rival = s.players.rival;
    const lit = litPetals(s.sunAt);
    const next = nextLitPetals(s);
    ctx.save();
    applyShake(ctx, this.shake, 1 / 60);
    ctx.drawImage(chapelBackdrop(s.chapel), 0, 0);
    drawArchFrame(ctx, LAYOUT.you.cx, LAYOUT.you.cy, LAYOUT.you.R, s.chapel.backdrop.stone);
    drawArchFrame(ctx, LAYOUT.rival.cx, LAYOUT.rival.cy, LAYOUT.rival.R, s.chapel.backdrop.stone);
    const sel = this.ui.selected;
    const pt = this.ui.petal;
    const targetYou = pt && pt.who === 'you' && sel >= 0 ? pt.i : -1;
    const targetRival = pt && pt.who === 'rival' && sel >= 0 ? pt.i : -1;
    drawRoseWindow(ctx, LAYOUT.you.cx, LAYOUT.you.cy, LAYOUT.you.R, you.window, { lit, next, time: this.time, light: you.light, goal: WIN_LIGHT, target: targetYou, targetColor: '#ffcf3a', ringColor: '#e09a10' });
    drawRoseWindow(ctx, LAYOUT.rival.cx, LAYOUT.rival.cy, LAYOUT.rival.R, rival.window, { lit, next, time: this.time, light: rival.light, goal: WIN_LIGHT, target: targetRival, medallion: '#e8b0a0', ringColor: s.chapel.backdrop.accent });
    drawSunbeams(ctx, LAYOUT.sun, [LAYOUT.you, LAYOUT.rival], lit, this.time + this.beamPulse * 3);
    this.drawWindowLabels(ctx);
    drawRuleBanner(ctx);
    drawChapelPanel(ctx, s, this.duelIndex, {
      lit: litPetals(s.sunAt).map((i) => ROMAN[i]).join('·'),
      next: nextLitPetals(s).map((i) => ROMAN[i]).join('·'),
      you: scoreWindowUnderSun(you.window, s.sunAt, you.mods).total,
      her: scoreWindowUnderSun(rival.window, s.sunAt, rival.mods).total,
      rival: s.chapel.rival.name.split(' ').pop(),
    });
    drawRivalPanel(ctx, s, this.mood);
    this.drawBubble(ctx);
    drawIntentPanel(ctx, s, this.time);
    drawCounterWheel(ctx, WHEEL);
    drawComboList(ctx, COMBOS, this.ui.flashCombo);
    drawYouPanel(ctx, s);
    this.drawPreview(ctx);
    drawHand(ctx, you.hand, { hover: this.ui.hover, selected: sel, keys: true, tags: this.handTags() }, this.anim);
    for (const f of this.flying) {
      ctx.save();
      ctx.translate(f.x + 59, f.y + 84);
      ctx.rotate(f.rot);
      ctx.scale(f.scale, f.scale);
      drawCardFace(ctx, f.card, -59, -84, 118, 168, { glow: 0.6 });
      ctx.restore();
    }
    drawButton(ctx, LAYOUT.hintBtn, 'HINT', 'H', { hover: false });
    drawButton(ctx, LAYOUT.undoBtn, 'UNDO', 'Z', { hover: false });
    drawButton(ctx, LAYOUT.endTurn, 'END TURN', 'E', { primary: true });
    this.drawHintLine(ctx);
    drawParticles(ctx, this.particles);
    drawTexts(ctx, this.texts);
    ctx.restore();
  }

  handTags() {
    const tags = {};
    const it = this.state.intent;
    const hand = this.state.players.you.hand;
    if (this.ui.hint && this.ui.hint.plays.length) {
      const p = this.ui.hint.plays[0];
      tags[p.cardId] = `HINT ${p.action === 'set' ? 'SET' : 'THROW'} ${ROMAN[p.petal]}`;
    }
    // a pane that would shatter her intended thrower's target? mark panes that beat what she aims at
    if (it && it.steps.length) {
      const leans = it.steps[0].card.suit;
      for (const c of hand) if (!tags[c.id] && BEATS[c.suit] === leans) tags[c.id] = `COUNTERS ${SUITS[leans].glyph}`;
      for (const c of hand) if (!tags[c.id] && c.special) tags[c.id] = 'SPECIAL';
    }
    return tags;
  }

  drawWindowLabels(ctx) {
    const s = this.state;
    const y = LAYOUT.you, r = LAYOUT.rival;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tag = (x, yy, text, bg) => {
      ctx.font = font(16, 900);
      const w = ctx.measureText(text).width + 28;
      roundRect(ctx, x - w / 2, yy - 15, w, 30, 15);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText(text, x, yy + 1);
    };
    tag(y.cx, y.cy + y.R * 1.18 + 4, 'YOUR WINDOW', 'rgba(122,74,0,0.9)');
    tag(r.cx, r.cy + r.R * 1.2 + 4, `${s.chapel.rival.name.toUpperCase()}'S WINDOW`, 'rgba(120,30,40,0.9)');
    ctx.restore();
  }

  drawSunDial(ctx) {
    const s = this.state;
    const x = 640, y = 46;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = font(12, 900);
    ctx.fillStyle = '#7a4a00';
    const lit = litPetals(s.sunAt).map((i) => ROMAN[i]).join('·');
    const nxt = nextLitPetals(s).map((i) => ROMAN[i]).join('·');
    ctx.fillText(`SUN ON ${lit}`, x, y + 36);
    ctx.fillStyle = '#a06a10';
    ctx.fillText(`NEXT ${nxt}`, x, y + 52);
    ctx.restore();
  }

  drawBubble(ctx) {
    const b = this.bubble;
    if (!b || !b.text || b.age > 5) return;
    const p = LAYOUT.rivalPanel;
    const x = p.x + 6, y = p.y + p.h + 10, w = 262, h = 30;
    ctx.save();
    ctx.globalAlpha = b.age > 4.5 ? (5 - b.age) / 0.5 : 1;
    roundRect(ctx, x, y, w, h, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fill();
    ctx.strokeStyle = '#a07a3a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 40, y); ctx.lineTo(x + 52, y - 10); ctx.lineTo(x + 60, y); ctx.closePath();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.fill();
    ctx.textBaseline = 'middle';
    fitText(ctx, `“${b.text}”`, x + 12, y + h / 2 + 1, w - 24, 13.5, 600, '#3a2210');
    ctx.restore();
  }

  /** While a pane is selected and a petal hovered: what the play would do, in numbers. */
  drawPreview(ctx) {
    const sel = this.ui.selected;
    const pt = this.ui.petal;
    if (sel < 0 || !pt) return;
    const s = this.state;
    const card = s.players.you.hand[sel];
    if (!card) return;
    let text = '';
    let good = true;
    if (pt.who === 'rival') {
      const out = previewThrow(s, 'you', card, pt.i);
      if (!out) { text = 'Empty glass: nothing to throw at'; good = false; }
      else {
        const edge = out.edge > 0 ? ' +2 counter' : out.edge < 0 ? ' −2 countered' : '';
        text = `THROW ${card.value}${glyph(card.suit)}${edge} = ${out.power} vs ${out.guard}${out.leaded ? ' (leaded)' : ''} → ${out.shatters ? 'SHATTERS' : 'chips −1'}`;
        good = out.shatters;
      }
    } else {
      const lit = litPetals(s.sunAt);
      if (s.players.you.window[pt.i]) { text = 'That petal is glazed'; good = false; }
      else if (lit.includes(pt.i)) { text = 'In the glare: set ahead of the sun'; good = false; }
      else {
        const trial = s.players.you.window.slice();
        trial[pt.i] = { ...card };
        const combos = combosForSet(trial, pt.i, { runBonus: s.players.you.mods.runBonus || 0 }, s.players.you.cathedral);
        text = `SET ${card.value}${glyph(card.suit)} in ${ROMAN[pt.i]}${combos.length ? ' → ' + combos.map((c) => `${c.name} +${c.light}`).join(', ') : ''}${nextLitPetals(s).includes(pt.i) ? ' · lit next round' : ''}`;
      }
    }
    const x = 640, y = 558;
    ctx.save();
    ctx.font = font(18, 900);
    const w = Math.min(660, ctx.measureText(text).width + 32);
    roundRect(ctx, x - w / 2, y - 17, w, 34, 17);
    ctx.fillStyle = good ? 'rgba(40,90,30,0.92)' : 'rgba(110,40,20,0.92)';
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 1, w - 20);
    ctx.restore();
  }

  drawHintLine(ctx) {
    if (!this.ui.hint || this.ui.selected >= 0) return;
    const text = this.ui.hint.text;
    const x = 640, y = 560;
    ctx.save();
    ctx.font = font(15, 800);
    const w = Math.min(640, ctx.measureText(text).width + 34);
    roundRect(ctx, x - w / 2, y - 16, w, 32, 16);
    ctx.fillStyle = 'rgba(20,70,140,0.92)';
    ctx.fill();
    ctx.strokeStyle = '#bfe3ff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 1, w - 20);
    ctx.restore();
  }
}
