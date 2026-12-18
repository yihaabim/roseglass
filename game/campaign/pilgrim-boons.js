// Boons a pilgrim earns at each chapel won: one of three is chosen, and it lasts the whole pilgrimage.
export const BOONS = [
  { key: 'sun-psalm', name: 'Sun Psalm', text: 'Lit Amber panes +1', icon: 'amber', mods: { litBonus: (p) => (p.suit === 'amber' ? 1 : 0) } },
  { key: 'steady-hand', name: 'Steady Hand', text: 'Your throws +1', icon: 'ruby', mods: { throwBonus: () => 1 } },
  { key: 'spare-satchel', name: 'Spare Satchel', text: 'Hold 6 panes', icon: 'verdant', mods: { handSize: 6 } },
  { key: 'lantern-oil', name: 'Lantern Oil', text: 'Begin each duel with 4 Light', icon: 'amber', mods: { startLight: 4 } },
  { key: 'orchard-psalm', name: 'Orchard Psalm', text: 'Rose Runs +2', icon: 'verdant', mods: { runBonus: 2 } },
  { key: 'sea-psalm', name: 'Sea Psalm', text: 'Lit Cobalt panes +1', icon: 'cobalt', mods: { litBonus: (p) => (p.suit === 'cobalt' ? 1 : 0) } },
];

export function boonByKey(key) {
  return BOONS.find((b) => b.key === key);
}

/** Fold a list of boon keys into one set of modifiers the duel reads. */
export function boonMods(keys = []) {
  const mods = { litBonus: null, throwBonus: null, runBonus: 0, handSize: 5, startLight: 0 };
  const lit = [];
  const thr = [];
  for (const k of keys) {
    const b = boonByKey(k);
    if (!b) continue;
    if (b.mods.litBonus) lit.push(b.mods.litBonus);
    if (b.mods.throwBonus) thr.push(b.mods.throwBonus);
    if (b.mods.runBonus) mods.runBonus += b.mods.runBonus;
    if (b.mods.handSize) mods.handSize = Math.max(mods.handSize, b.mods.handSize);
    if (b.mods.startLight) mods.startLight += b.mods.startLight;
  }
  if (lit.length) mods.litBonus = (p) => lit.reduce((s, f) => s + f(p), 0);
  if (thr.length) mods.throwBonus = (c) => thr.reduce((s, f) => s + f(c), 0);
  return mods;
}
