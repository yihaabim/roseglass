// One duel in one chapel: two glaziers, two rose windows, one sun. Pure state and rules, no drawing.
// Round: you play up to 2 panes (at most 1 thrown) -> the rival plays up to 2 -> the beam scores both windows -> the sun steps on.
// First to 75 Light at the end of a round wins (more Light wins a shared finish; after round 14, more Light wins).
import { makeRng } from '../core/seeded-rng.js';
import { buildFortyPanes } from './deck-of-forty-panes.js';
import { emptyWindow, neighbours, PETALS, emptyPetals, filledPetals } from './rose-window.js';
import { applySet, applyThrow, throwOutcome, resetPane } from './set-or-throw.js';
import { combosForSet } from './lead-came-combos.js';
import { litPetals, scoreWindowUnderSun, nextSun, isLit } from './sunbeam-scores-lit-panes.js';
import { chapelById } from '../chapels/all-chapels.js';
import { boonMods } from '../campaign/pilgrim-boons.js';

export const WIN_LIGHT = 75;
export const MAX_ROUNDS = 14;
export const PLAYS_PER_TURN = 2;
export const THROWS_PER_TURN = 1;

function makeGlazier(id, name, deck, mods) {
  return {
    id, name, light: mods.startLight || 0, deck, hand: [], discard: [], window: emptyWindow(),
    playsLeft: PLAYS_PER_TURN, throwsLeft: THROWS_PER_TURN, mods, cathedral: false,
    stats: { sunLight: 0, comboLight: 0, sets: 0, throws: 0, shatters: 0, chips: 0, setSuits: { ruby: 0, cobalt: 0, amber: 0, verdant: 0 },
      lostLit: 0, lostPanes: [], darkLitPetals: 0, wastedThrows: 0 },
  };
}

export function createDuel({ seed = 7, chapelId = 'gullhaven', boons = [], playerName = 'Wren' } = {}) {
  const rng = makeRng(seed);
  const chapel = chapelById(chapelId);
  const youMods = boonMods(boons);
  const rivalMods = { ...chapel.mods };
  const state = {
    seed, rng, chapel, round: 1, sunAt: rng.int(PETALS), sunStep: chapel.mods.sunStep || 1,
    turn: 'you', phase: 'play', winner: null, over: false, log: [], lastScore: null, boons: boons.slice(),
    players: {
      you: makeGlazier('you', playerName, rng.shuffle(buildFortyPanes('you')), youMods),
      rival: makeGlazier('rival', chapel.rival.name, rng.shuffle(buildFortyPanes('rival')), rivalMods),
    },
    intent: null,
    history: [],
  };
  if (chapel.style.mirror) state.players.rival.mods.throwBonus = (card, target) => mirrorBonus(state, card, target);
  drawUp(state, 'you');
  drawUp(state, 'rival');
  return state;
}

function mirrorBonus(state, card, target) {
  const favourite = favouriteSuit(state.players.you);
  return target && favourite && target.suit === favourite ? 2 : 0;
}

export function favouriteSuit(glazier) {
  const s = glazier.stats.setSuits;
  let best = null;
  for (const k of Object.keys(s)) if (s[k] > 0 && (!best || s[k] > s[best])) best = k;
  return best;
}

export function other(who) {
  return who === 'you' ? 'rival' : 'you';
}

export function handSize(glazier) {
  return glazier.mods.handSize || 5;
}

export function drawOne(state, who) {
  const g = state.players[who];
  if (!g.deck.length) {
    if (!g.discard.length) return null;
    g.deck = state.rng.shuffle(g.discard.map(resetPane));
    g.discard = [];
  }
  const card = g.deck.pop();
  g.hand.push(card);
  return card;
}

export function drawUp(state, who) {
  const g = state.players[who];
  const drawn = [];
  while (g.hand.length < handSize(g)) {
    const c = drawOne(state, who);
    if (!c) break;
    drawn.push(c);
  }
  return drawn;
}

/** Every play open to `who` now: each pane in hand, set into each empty petal or thrown at each rival pane. */
export function legalPlays(state, who) {
  const g = state.players[who];
  const foe = state.players[other(who)];
  if (state.over || g.playsLeft <= 0) return [];
  const plays = [];
  // GLARE: no pane can be set into a petal the beam is lighting now; glaze ahead of the sun
  const glare = litPetals(state.sunAt);
  const empties = emptyPetals(g.window).filter((i) => !glare.includes(i));
  const targets = filledPetals(foe.window);
  for (const card of g.hand) {
    for (const petal of empties) plays.push({ cardId: card.id, action: 'set', petal });
    if (g.throwsLeft > 0) for (const petal of targets) plays.push({ cardId: card.id, action: 'throw', petal });
  }
  return plays;
}

export function previewThrow(state, who, card, petal) {
  const foe = state.players[other(who)];
  return throwOutcome(card, foe.window, petal, state.players[who].mods);
}

/** Play one pane. Returns the events it caused, for the table to animate and the log to tell. */
export function playPane(state, who, play) {
  const g = state.players[who];
  const foe = state.players[other(who)];
  const idx = g.hand.findIndex((c) => c.id === play.cardId);
  if (idx < 0 || g.playsLeft <= 0 || state.over) return [];
  const card = g.hand[idx];
  let events = [];
  if (play.action === 'set') {
    if (g.window[play.petal] || isLit(state.sunAt, play.petal)) return [];
    g.hand.splice(idx, 1);
    events = applySet(card, g.window, play.petal);
    g.stats.sets++;
    g.stats.setSuits[card.suit]++;
    events.push(...resolveSetSpecial(state, who, play.petal));
    const combos = combosForSet(g.window, play.petal, { runBonus: g.mods.runBonus || 0 }, g.cathedral);
    for (const c of combos) {
      if (c.key === 'cathedral') g.cathedral = true;
      g.light += c.light;
      g.stats.comboLight += c.light;
      events.push({ type: 'combo', who, ...c, petal: play.petal });
    }
  } else {
    if (!foe.window[play.petal] || g.throwsLeft <= 0) return [];
    g.hand.splice(idx, 1);
    g.throwsLeft--;
    const wasLit = isLit(state.sunAt, play.petal) || isLit(nextSun(state.sunAt, state.sunStep), play.petal);
    const target = foe.window[play.petal];
    events = applyThrow(card, foe.window, play.petal, foe.discard, g.mods);
    g.discard.push(resetPane(card));
    g.stats.throws++;
    for (const e of events) {
      if (e.type === 'shatter') {
        g.stats.shatters++;
        foe.stats.lostPanes.push({ round: state.round, petal: e.petal, value: e.targetValue, suit: e.targetSuit, by: card.name, lit: wasLit });
        if (wasLit) foe.stats.lostLit += e.targetValue;
      } else if (!e.splash) {
        g.stats.chips++;
        g.stats.wastedThrows++;
      }
    }
    events.forEach((e) => { e.who = who; e.targetName = target.name; });
  }
  g.playsLeft--;
  state.history.push({ round: state.round, who, play: { ...play }, card: { suit: card.suit, value: card.value, name: card.name } });
  for (const e of events) state.log.push(describe(state, who, e));
  if (state.log.length > 40) state.log.splice(0, state.log.length - 40);
  return events;
}

function resolveSetSpecial(state, who, petal) {
  const g = state.players[who];
  const pane = g.window[petal];
  const ev = [];
  switch (pane.special) {
    case 'rain-lens': {
      const best = Math.max(pane.value, ...neighbours(petal).map((j) => (g.window[j] ? g.window[j].value : 0)));
      if (best > pane.value) { pane.value = best; ev.push({ type: 'special', who, petal, text: `Rain Lens copies ${best}` }); }
      break;
    }
    case 'tide-mend': {
      let n = 0;
      for (const p of g.window) if (p && p.chipped) { p.value = p.base; p.chipped = 0; n++; }
      ev.push({ type: 'special', who, petal, text: `Tide Mend heals ${n} pane${n === 1 ? '' : 's'}` });
      break;
    }
    case 'dawn-lark':
      state.sunAt = nextSun(state.sunAt, 1);
      ev.push({ type: 'special', who, petal, text: 'Dawn Lark: the sun steps on' });
      break;
    case 'ivy-came':
      for (const j of neighbours(petal)) if (g.window[j]) g.window[j].ivy = true;
      pane.ivy = true;
      ev.push({ type: 'special', who, petal, text: 'Ivy Came leads its neighbours' });
      break;
    case 'moss-hare':
      drawOne(state, who); drawOne(state, who);
      ev.push({ type: 'special', who, petal, text: 'Moss Hare: draw 2' });
      break;
    default:
  }
  return ev;
}

export function describe(state, who, e) {
  const actor = who === 'you' ? 'You' : state.players.rival.name;
  if (e.type === 'set') return `${actor} set ${e.card.name} in ${roman(e.petal)}`;
  if (e.type === 'shatter') return `${actor} shattered ${e.targetName} (${e.power} vs ${e.guard})`;
  if (e.type === 'chip') return e.splash ? `Shards chip ${roman(e.petal)}` : `${actor} chipped ${e.targetName} (${e.power} vs ${e.guard})`;
  if (e.type === 'combo') return `${actor}: ${e.name} +${e.light}`;
  if (e.type === 'special') return e.text;
  if (e.type === 'sun') return `Sun: you +${e.you.total}, ${state.players.rival.name} +${e.rival.total}`;
  return '';
}

function roman(i) {
  return ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][i];
}

/** You end your turn: the rival's turn starts. */
export function endPlayerTurn(state) {
  if (state.over) return;
  state.turn = 'rival';
  state.players.rival.playsLeft = PLAYS_PER_TURN;
  state.players.rival.throwsLeft = THROWS_PER_TURN;
}

/** The beam scores both windows, the sun steps on, both draw up, and the next round begins. */
export function scoreRound(state) {
  const you = state.players.you;
  const rival = state.players.rival;
  const sy = scoreWindowUnderSun(you.window, state.sunAt, you.mods);
  const sr = scoreWindowUnderSun(rival.window, state.sunAt, rival.mods);
  for (const i of litPetals(state.sunAt)) if (!you.window[i]) you.stats.darkLitPetals++;
  you.light += sy.total; you.stats.sunLight += sy.total;
  rival.light += sr.total; rival.stats.sunLight += sr.total;
  const ev = { type: 'sun', sunAt: state.sunAt, you: sy, rival: sr, round: state.round };
  state.lastScore = ev;
  state.log.push(describe(state, 'you', ev));
  checkWinner(state);
  if (!state.over) {
    state.sunAt = nextSun(state.sunAt, state.sunStep);
    state.round++;
    drawUp(state, 'you');
    drawUp(state, 'rival');
    you.playsLeft = PLAYS_PER_TURN;
    rival.playsLeft = PLAYS_PER_TURN;
    you.throwsLeft = THROWS_PER_TURN;
    rival.throwsLeft = THROWS_PER_TURN;
    state.turn = 'you';
  }
  return ev;
}

export function checkWinner(state) {
  const y = state.players.you.light;
  const r = state.players.rival.light;
  if (y >= WIN_LIGHT || r >= WIN_LIGHT || state.round >= MAX_ROUNDS) {
    state.over = true;
    state.winner = y >= r ? 'you' : 'rival';
    state.phase = 'over';
  }
  return state.winner;
}

/** What the beam will light next round, so the table can show it ahead. */
export function nextLitPetals(state) {
  return litPetals(nextSun(state.sunAt, state.sunStep));
}
