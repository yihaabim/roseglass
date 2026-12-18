// HINT (H): the same search the rival uses, run for you, and told in one line: which pane, set or thrown,
// where, and why (what it scores under the beam, which combo it makes, what it shatters).
import { choosePlays, cloneForSearch } from './rival-brain.js';
import { playPane } from '../rules/duel-state.js';
import { ROMAN } from '../rules/rose-window.js';
import { glyph } from './rival-intent.js';

export function hintFor(state) {
  const best = choosePlays(state, 'you', { aggression: 1, greed: 1, caution: 1, reads: 0 });
  if (!best.plays.length) return { plays: [], text: 'No play helps: end your turn.' };
  const you = state.players.you;
  const parts = [];
  const sim = cloneForSearch(state);
  for (const p of best.plays) {
    const card = sim.players.you.hand.find((c) => c.id === p.cardId) || you.hand.find((c) => c.id === p.cardId);
    const ev = playPane(sim, 'you', p);
    const combo = ev.filter((e) => e.type === 'combo').map((e) => `${e.name} +${e.light}`);
    const sh = ev.find((e) => e.type === 'shatter');
    const tag = `${card.value}${glyph(card.suit)}`;
    if (p.action === 'set') parts.push(`set ${tag} in ${ROMAN[p.petal]}${combo.length ? ' (' + combo.join(', ') + ')' : ''}`);
    else parts.push(`throw ${tag} at ${ROMAN[p.petal]}${sh ? ' — shatters' : ' — chips'}`);
  }
  return { plays: best.plays, text: 'Hint: ' + parts.join(', then ') };
}
