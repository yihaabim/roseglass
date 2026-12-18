// The one decision of Roseglass, made with every pane in your hand:
//   SET it into an empty petal of your own window, to catch the sun when the beam comes round, or
//   THROW it at a rival pane: thrown value + counter edge (+/-2) + chapel heat must reach the pane's
//   value +2 (+3 more when it is leaded) to SHATTER it; short of that the throw only CHIPS it by 1.
import { counterEdge } from './suits-counter-wheel.js';
import { isLeaded, neighbours } from './rose-window.js';

export const LEAD_GUARD = 3;
export const FRAME_GUARD = 2; // every set pane sits in a stone frame: a throw needs its value +2 to break it

/** What a throw would do, without doing it: used by the table preview, the rival brain and the hint. */
export function throwOutcome(card, targetWindow, petal, mods = {}) {
  const target = targetWindow[petal];
  if (!target) return null;
  const edge = counterEdge(card.suit, target.suit);
  const heat = mods.throwBonus ? mods.throwBonus(card, target) : 0;
  const power = Math.max(0, card.value + edge + heat);
  const leaded = isLeaded(targetWindow, petal) && card.special !== 'ember-fox';
  const guard = target.value + FRAME_GUARD + (leaded ? LEAD_GUARD : 0);
  const shatters = power >= guard;
  return { power, edge, heat, guard, leaded, shatters, targetValue: target.value, targetSuit: target.suit };
}

/** Throw: returns events. Shattered panes go to their owner's discard. */
export function applyThrow(card, targetWindow, petal, ownerDiscard, mods = {}) {
  const res = throwOutcome(card, targetWindow, petal, mods);
  if (!res) return [];
  const events = [];
  const target = targetWindow[petal];
  if (res.shatters) {
    targetWindow[petal] = null;
    ownerDiscard.push(resetPane(target));
    events.push({ type: 'shatter', petal, card, target, ...res });
  } else {
    target.value = Math.max(1, target.value - 1);
    target.chipped = (target.chipped || 0) + 1;
    events.push({ type: 'chip', petal, card, target, ...res });
  }
  if (card.special === 'kiln-shard') {
    for (const j of neighbours(petal)) {
      const p = targetWindow[j];
      if (p) {
        p.value = Math.max(1, p.value - 1);
        p.chipped = (p.chipped || 0) + 1;
        events.push({ type: 'chip', petal: j, card, target: p, splash: true });
      }
    }
  }
  return events;
}

export function resetPane(p) {
  return { ...p, value: p.base, chipped: 0, ivy: false };
}

/** Set: the pane takes the petal. Specials that act on set are resolved by the duel. */
export function applySet(card, window, petal) {
  if (window[petal]) return [];
  window[petal] = { ...card, chipped: 0, ivy: false };
  return [{ type: 'set', petal, card }];
}
