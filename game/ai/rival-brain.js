// The rival glazier's brain: it tries every pair of plays open to it (set or throw, each pane, each petal),
// weighs the window it would leave against the sun's path, and keeps the best. Its chapel style tilts the
// weights: Father Kell prizes shattering, Warden Hollis prizes runs, Sister Vesper aims where the beam goes next.
import { legalPlays, playPane, other } from '../rules/duel-state.js';
import { scoreWindowUnderSun, nextSun } from '../rules/sunbeam-scores-lit-panes.js';
import { isLeaded, PETALS } from '../rules/rose-window.js';
import { makeRng } from '../core/seeded-rng.js';

export function cloneForSearch(state) {
  const cp = (g) => ({
    ...g,
    deck: g.deck.slice(), hand: g.hand.slice(), discard: g.discard.slice(),
    window: g.window.map((p) => (p ? { ...p } : null)),
    stats: { ...g.stats, setSuits: { ...g.stats.setSuits }, lostPanes: [] },
  });
  return {
    ...state, rng: makeRng(state.round * 31 + 5), log: [], history: [],
    players: { you: cp(state.players.you), rival: cp(state.players.rival) },
  };
}

const NEUTRAL = { aggression: 1, greed: 1, caution: 1, reads: 0 };

/** How good the table looks for `who`. Light already won counts in full; the beam's next stops count less. */
export function judgeTable(state, who, style = NEUTRAL) {
  const me = state.players[who];
  const foe = state.players[other(who)];
  const step = state.sunStep;
  const s0 = state.sunAt;
  const s1 = nextSun(s0, step);
  const s2 = nextSun(s1, step);
  // the rival moves last before the beam scores, so this round's lit panes are nearly banked
  const nowWeight = who === 'rival' ? 1.0 : 0.75;
  const mine = (s, w) => w * scoreWindowUnderSun(me.window, s, me.mods).total;
  const theirs = (s, w) => w * scoreWindowUnderSun(foe.window, s, foe.mods).total;
  let v = (me.light - foe.light) * 1.0;
  v += style.greed * (mine(s0, nowWeight) + mine(s1, 0.55) + mine(s2, 0.3));
  v -= style.aggression * (theirs(s0, nowWeight) + theirs(s1, 0.55) + theirs(s2, 0.3));
  // sturdier glass: leaded panes and filled petals keep paying later
  for (let i = 0; i < PETALS; i++) {
    if (me.window[i]) v += 0.25 * style.caution + (isLeaded(me.window, i) ? 0.5 * style.caution : 0);
    if (foe.window[i]) v -= 0.2;
  }
  v += 0.15 * me.hand.length;
  return v;
}

/** Best sequence of up to two plays for `who`. `must` restricts the first play to listed card ids (committed intent). */
export function choosePlays(state, who, style = NEUTRAL, opts = {}) {
  const plays1 = legalPlays(state, who);
  let best = { score: judgeTable(state, who, style), plays: [] };
  const consider = (score, plays) => { if (score > best.score + 1e-9) best = { score, plays }; };
  for (const p1 of plays1) {
    if (opts.mustCards && opts.mustCards.length && !opts.mustCards.includes(p1.cardId)) continue;
    if (opts.mustActions && opts.mustActions[p1.cardId] && opts.mustActions[p1.cardId] !== p1.action) continue;
    const s1 = cloneForSearch(state);
    const ev1 = playPane(s1, who, p1);
    if (!ev1.length) continue;
    const bias1 = playBias(state, who, p1, ev1, style);
    consider(judgeTable(s1, who, style) + bias1, [p1]);
    for (const p2 of legalPlays(s1, who)) {
      if (opts.mustCards && opts.mustCards.length > 1 && !opts.mustCards.includes(p2.cardId)) continue;
      if (opts.mustActions && opts.mustActions[p2.cardId] && opts.mustActions[p2.cardId] !== p2.action) continue;
      const s2 = cloneForSearch(s1);
      const ev2 = playPane(s2, who, p2);
      if (!ev2.length) continue;
      consider(judgeTable(s2, who, style) + bias1 + playBias(s1, who, p2, ev2, style), [p1, p2]);
    }
  }
  return best;
}

/** Style quirks that a plain table score misses: Vesper aims at the next lit petals, Solenne hunts your favourite suit. */
function playBias(state, who, play, events, style) {
  let b = 0;
  if (play.action === 'throw') {
    const hit = events.find((e) => e.type === 'shatter' || e.type === 'chip');
    if (style.targetsNextLit) {
      const s1 = nextSun(state.sunAt, state.sunStep);
      const lit = [s1, (s1 + 1) % PETALS, (s1 + 2) % PETALS];
      if (lit.includes(play.petal)) b += 1.2;
    }
    if (hit && hit.type === 'chip') b -= 0.8; // a chip rarely pays for the pane thrown
  }
  return b;
}
