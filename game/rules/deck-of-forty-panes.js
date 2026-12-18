// The forty painted panes every glazier carries: 4 suits x values 1-8, plus 8 named special panes.
// A pane is a card: it is SET into your own rose window to catch the sun, or THROWN to shatter a rival pane.
import { SUIT_ORDER } from './suits-counter-wheel.js';

export const MOTIF_BY_VALUE = ['', 'spark', 'wren', 'carp', 'key', 'bell', 'moon', 'crown', 'rose'];
const MOTIF_NAME = { spark: 'Spark', wren: 'Wren', carp: 'Carp', key: 'Key', bell: 'Bell', moon: 'Moon', crown: 'Crown', rose: 'Rose' };
const SUIT_WORD = { ruby: 'Ember', cobalt: 'Tide', amber: 'Noon', verdant: 'Moss' };

// Special panes: each bends one rule. `on` says when its text applies.
export const SPECIALS = [
  { key: 'kiln-shard', suit: 'ruby', value: 4, name: 'Kiln Shard', motif: 'shard', on: 'throw', text: 'Throw: also chips both neighbours' },
  { key: 'ember-fox', suit: 'ruby', value: 5, name: 'Ember Fox', motif: 'fox', on: 'throw', text: 'Throw: ignores lead came' },
  { key: 'rain-lens', suit: 'cobalt', value: 2, name: 'Rain Lens', motif: 'lens', on: 'set', text: 'Set: copies the best neighbour' },
  { key: 'tide-mend', suit: 'cobalt', value: 3, name: 'Tide Mend', motif: 'wave', on: 'set', text: 'Set: mends your chipped panes' },
  { key: 'sun-prism', suit: 'amber', value: 3, name: 'Sun Prism', motif: 'prism', on: 'lit', text: 'Lit: scores double' },
  { key: 'dawn-lark', suit: 'amber', value: 2, name: 'Dawn Lark', motif: 'lark', on: 'set', text: 'Set: the sun steps on at once' },
  { key: 'ivy-came', suit: 'verdant', value: 2, name: 'Ivy Came', motif: 'ivy', on: 'set', text: 'Set: leads both neighbours' },
  { key: 'moss-hare', suit: 'verdant', value: 1, name: 'Moss Hare', motif: 'hare', on: 'set', text: 'Set: draw 2 panes' },
];

/** Every pane in a glazier's satchel, in a fixed order (ids are stable, shuffles are seeded elsewhere). */
export function buildFortyPanes(owner) {
  const panes = [];
  let n = 0;
  for (const suit of SUIT_ORDER) {
    for (let value = 1; value <= 8; value++) {
      const motif = MOTIF_BY_VALUE[value];
      panes.push({ id: `${owner}-${n++}`, suit, value, base: value, motif, name: `${SUIT_WORD[suit]} ${MOTIF_NAME[motif]}`, special: null });
    }
  }
  for (const sp of SPECIALS) {
    panes.push({ id: `${owner}-${n++}`, suit: sp.suit, value: sp.value, base: sp.value, motif: sp.motif, name: sp.name, special: sp.key, text: sp.text });
  }
  return panes;
}

export function specialOf(pane) {
  return pane && pane.special ? SPECIALS.find((s) => s.key === pane.special) : null;
}

export const DECK_SIZE = 40;
