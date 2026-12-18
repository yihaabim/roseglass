// The sun crosses the chapel: each round its beam lights three neighbouring petals in BOTH windows,
// and only lit panes score Light. Then the beam steps clockwise, so the next lit petals are always known.
import { PETALS } from './rose-window.js';

export const BEAM_WIDTH = 3;
export const GLORY_BONUS = 6;

export function litPetals(sunAt) {
  const out = [];
  for (let k = 0; k < BEAM_WIDTH; k++) out.push((sunAt + k) % PETALS);
  return out;
}

export function isLit(sunAt, petal) {
  return litPetals(sunAt).includes(petal);
}

/** Light one window earns from the beam: lit pane values, doubled by Sun Prism, GLORY +6 when all three share a suit. */
export function scoreWindowUnderSun(window, sunAt, mods = {}) {
  const lit = litPetals(sunAt);
  const parts = [];
  let total = 0;
  for (const i of lit) {
    const pane = window[i];
    if (!pane) continue;
    let v = pane.value;
    if (pane.special === 'sun-prism') v *= 2;
    if (mods.litBonus) v += mods.litBonus(pane);
    parts.push({ petal: i, value: v });
    total += v;
  }
  const suits = lit.map((i) => window[i] && window[i].suit);
  const glory = suits[0] && suits.every((s) => s === suits[0]);
  if (glory) total += GLORY_BONUS;
  return { total, parts, glory };
}

export function nextSun(sunAt, step = 1) {
  return (sunAt + step) % PETALS;
}
