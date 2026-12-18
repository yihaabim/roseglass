// Screenshot scenes, staged by the game's own code: a seeded pilgrimage is played forward by the same rules
// and brains (your side by the hint search), then one real play is made and the clock stepped a fixed number
// of frames, so the same URL always renders the same picture. Used for the 4 judged screenshots.
import { createDuel, playPane, endPlayerTurn, scoreRound, legalPlays, previewThrow } from '../rules/duel-state.js';
import { planIntent, playCommitted } from '../ai/rival-intent.js';
import { hintFor } from '../ai/hint-search.js';
import { TableScreen } from '../screens/table-screen.js';
import { TitleScreen } from '../screens/title-screen.js';
import { VictoryScreen } from '../screens/victory-screen.js';
import { DefeatScreen } from '../screens/defeat-screen.js';
import { newPilgrimage } from '../campaign/pilgrimage-run.js';

function q(name, fallback) {
  const v = new URLSearchParams(location.search).get(name);
  return v == null ? fallback : v;
}

/** Play whole rounds: your side by the hint search, hers by her committed intent. */
export function playRounds(state, rounds, yourPolicy = 'hint') {
  for (let r = 0; r < rounds && !state.over; r++) {
    planIntent(state);
    if (yourPolicy === 'hint') for (const p of hintFor(state).plays) playPane(state, 'you', p);
    else if (yourPolicy === 'set-only') {
      for (let k = 0; k < 2; k++) {
        const L = legalPlays(state, 'you').filter((p) => p.action === 'set');
        if (L.length) playPane(state, 'you', L[(state.round * 3 + k) % L.length]);
      }
    }
    endPlayerTurn(state);
    for (const p of playCommitted(state)) playPane(state, 'rival', p);
    scoreRound(state);
  }
  return state;
}

function step(app, frames) {
  for (let k = 0; k < frames; k++) app.frame(1 / 60);
}

function done(app) {
  globalThis.__shotReady = true;
}

export function stageShot(app, name) {
  const seed = parseInt(q('seed', '11'), 10);
  if (name === 'table') return stageTable(app, seed);
  if (name === 'title') { app.show(new TitleScreen(app, { seed })); step(app, 90); return done(app); }
  if (name === 'rules') { app.goRules(); step(app, 60); return done(app); }
  if (name === 'victory') return stageEnd(app, seed, 'you');
  if (name === 'defeat') return stageEnd(app, seed, 'rival');
  return stageTable(app, seed);
}

function stageTable(app, seed) {
  const chapelId = q('chapel', 'highrose');
  const boons = q('boons', 'sun-psalm,steady-hand,orchard-psalm,spare-satchel').split(',').filter(Boolean);
  const state = createDuel({ seed, chapelId, boons });
  playRounds(state, parseInt(q('rounds', '3'), 10));
  const screen = new TableScreen(app, state, { duelIndex: 5, frozen: true });
  planIntent(state);
  app.show(screen);
  step(app, 2);
  // one real play: the best shattering throw in hand, else the hint's first play
  const you = state.players.you;
  let best = null;
  for (const c of you.hand) {
    state.players.rival.window.forEach((p, i) => {
      if (!p) return;
      const o = previewThrow(state, 'you', c, i);
      if (o && o.shatters && (!best || p.value > best.v)) best = { play: { cardId: c.id, action: 'throw', petal: i }, v: p.value };
    });
  }
  const first = best ? best.play : hintFor(state).plays[0];
  if (first) screen.play(first);
  step(app, parseInt(q('frames', '34'), 10));
  // then pick up another pane and hover a petal, so the table shows its preview
  const sel = parseInt(q('select', '1'), 10);
  if (you.hand.length > sel) {
    screen.ui.selected = sel;
    const hover = q('hover', '');
    if (hover) { const [who, i] = hover.split(':'); screen.ui.petal = { who, i: +i }; }
    else {
      const h = hintFor(state);
      const p = h.plays.find((pp) => pp.cardId === you.hand[sel].id) || h.plays[0];
      if (p) { screen.ui.selected = you.hand.findIndex((c) => c.id === p.cardId); screen.ui.petal = { who: p.action === 'set' ? 'you' : 'rival', i: p.petal }; }
    }
  }
  step(app, 1);
  done(app);
}

function stageEnd(app, seed, want) {
  const run = newPilgrimage(seed);
  const chapelIndex = parseInt(q('chapelIndex', want === 'you' ? '2' : '3'), 10);
  run.chapelIndex = chapelIndex;
  run.boons = q('boons', 'sun-psalm,steady-hand').split(',').filter(Boolean).slice(0, chapelIndex);
  const { CHAPELS } = app.chapels;
  let state = null;
  for (let s = seed; s < seed + 400; s++) {
    const st = createDuel({ seed: s, chapelId: CHAPELS[chapelIndex].id, boons: run.boons });
    playRounds(st, 20, want === 'you' ? 'hint' : 'set-only');
    if (st.winner === want) { state = st; break; }
  }
  if (want === 'you') {
    run.won = CHAPELS.slice(0, chapelIndex + 1).map((c, k) => ({ chapel: c.id, light: 40 + k, rival: 20 + k * 3, rounds: 6 + k }));
    run.won[chapelIndex] = { chapel: state.chapel.id, light: state.players.you.light, rival: state.players.rival.light, rounds: state.round };
    app.show(new VictoryScreen(app, state, run));
  } else {
    app.show(new DefeatScreen(app, state, run));
  }
  step(app, parseInt(q('frames', '120'), 10));
  done(app);
}
