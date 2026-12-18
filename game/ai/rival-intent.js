// The rival shows its hand before it plays: at the start of your turn it commits two panes and what it
// means to do with them (THROW at which of your panes, or SET where), face up, so you can read it and
// counter it: lead the target, glaze it out of reach, or shatter the pane it is building toward.
// On its turn it plays exactly the committed panes, retargeting only if you moved the glass it aimed at.
import { choosePlays } from './rival-brain.js';
import { readsYourWindow } from './reads-your-window.js';
import { previewThrow } from '../rules/duel-state.js';
import { ROMAN } from '../rules/rose-window.js';

export function planIntent(state) {
  const style = state.chapel.style;
  const best = choosePlays(state, 'rival', style);
  const rival = state.players.rival;
  const known = best.plays.filter((p) => rival.hand.some((c) => c.id === p.cardId));
  const steps = known.map((p) => {
    const card = rival.hand.find((c) => c.id === p.cardId);
    const step = { cardId: p.cardId, action: p.action, petal: p.petal, card };
    if (p.action === 'throw') {
      const target = state.players.you.window[p.petal];
      const out = previewThrow(state, 'rival', card, p.petal);
      step.targetName = target ? target.name : '';
      step.shatters = out ? out.shatters : false;
      step.text = `THROW ${card.value}${glyph(card.suit)} at your ${ROMAN[p.petal]}${out ? (out.shatters ? ' — shatters' : ' — chips') : ''}`;
    } else {
      step.text = `SET ${card.value}${glyph(card.suit)} in her ${ROMAN[p.petal]}`;
    }
    return step;
  });
  const read = readsYourWindow(state);
  state.intent = { steps, read, round: state.round };
  return state.intent;
}

/** The rival's actual turn: the committed panes, same action, best target now. */
export function playCommitted(state) {
  const intent = state.intent;
  const style = state.chapel.style;
  if (!intent || !intent.steps.length) return choosePlays(state, 'rival', style).plays;
  const mustCards = intent.steps.map((s) => s.cardId).filter((id) => state.players.rival.hand.some((c) => c.id === id));
  const mustActions = {};
  for (const s of intent.steps) mustActions[s.cardId] = s.action;
  const plan = choosePlays(state, 'rival', style, { mustCards, mustActions });
  return plan.plays;
}

export function glyph(suit) {
  return { ruby: '▲', cobalt: '●', amber: '⬢', verdant: '◆' }[suit] || '';
}
