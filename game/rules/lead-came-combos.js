// Combos a pane makes the moment it is set: panes combine by suit, by value and by place in the ring.
//   LEAD CAME  two neighbours share a suit: both are leaded (a throw needs +3 to shatter them), +1 Light
//   TWIN PANES two neighbours share a value: +2 Light
//   ROSE RUN   three neighbours in a row of values (3-4-5, 7-6-5): +3 Light
//   CATHEDRAL  all eight petals glazed at once, first time in a duel: +6 Light
import { PETALS, neighbours, filledCount } from './rose-window.js';

export const COMBO_RULES = [
  { key: 'lead', name: 'LEAD CAME', light: 1, text: 'same suit side by side: leaded, +1' },
  { key: 'twin', name: 'TWIN PANES', light: 2, text: 'same value side by side: +2' },
  { key: 'run', name: 'ROSE RUN', light: 3, text: '3 in a row of values: +3' },
  { key: 'cathedral', name: 'CATHEDRAL', light: 6, text: 'all 8 petals glazed: +6' },
];

function isRun(a, b, c) {
  if (!a || !b || !c) return false;
  return (b.value - a.value === 1 && c.value - b.value === 1) || (a.value - b.value === 1 && b.value - c.value === 1);
}

/** Combos made by setting the pane now standing at petal i. Pure: reads the window, returns what scored. */
export function combosForSet(window, i, mods = {}, alreadyCathedral = false) {
  const pane = window[i];
  const out = [];
  if (!pane) return out;
  const [l, r] = neighbours(i);
  const lead = [l, r].filter((j) => window[j] && window[j].suit === pane.suit);
  if (lead.length) out.push({ key: 'lead', name: 'LEAD CAME', light: 1 * lead.length, petals: [i, ...lead] });
  const twin = [l, r].filter((j) => window[j] && window[j].value === pane.value);
  if (twin.length) out.push({ key: 'twin', name: 'TWIN PANES', light: 2 * twin.length, petals: [i, ...twin] });
  // the three runs that contain i: (i-2,i-1,i) (i-1,i,i+1) (i,i+1,i+2)
  const at = (k) => window[(k + PETALS * 2) % PETALS];
  const runs = [[i - 2, i - 1, i], [i - 1, i, i + 1], [i, i + 1, i + 2]].filter((t) => isRun(at(t[0]), at(t[1]), at(t[2])));
  if (runs.length) {
    const bonus = 3 + (mods.runBonus || 0);
    out.push({ key: 'run', name: 'ROSE RUN', light: bonus * runs.length, petals: runs[0].map((k) => (k + PETALS * 2) % PETALS) });
  }
  if (!alreadyCathedral && filledCount(window) === PETALS) out.push({ key: 'cathedral', name: 'CATHEDRAL', light: 6, petals: [0, 1, 2, 3, 4, 5, 6, 7] });
  return out;
}
