// The four glass suits of Roseglass and the counter wheel that sets them against each other.
// Each suit is told apart by colour AND by shape, so a pane reads at thumbnail size without its text.
// Wheel: Cobalt drowns Ruby, Ruby burns Verdant, Verdant shades Amber, Amber dries Cobalt.

export const SUITS = {
  ruby: {
    id: 'ruby', name: 'Ruby', shape: 'triangle', glyph: '▲',
    glass: '#d8283f', light: '#ff8a8f', deep: '#7a0f22', tint: 'rgba(232,40,63,0.35)',
    element: 'Kiln fire',
  },
  cobalt: {
    id: 'cobalt', name: 'Cobalt', shape: 'circle', glyph: '●',
    glass: '#1f63d6', light: '#8fc3ff', deep: '#0b2a6e', tint: 'rgba(31,99,214,0.33)',
    element: 'Sea rain',
  },
  amber: {
    id: 'amber', name: 'Amber', shape: 'hexagon', glyph: '⬢',
    glass: '#f0a210', light: '#ffe08a', deep: '#8a5300', tint: 'rgba(240,162,16,0.33)',
    element: 'Noon sun',
  },
  verdant: {
    id: 'verdant', name: 'Verdant', shape: 'diamond', glyph: '◆',
    glass: '#1f9e57', light: '#9ff0b8', deep: '#0b5a2c', tint: 'rgba(31,158,87,0.33)',
    element: 'Orchard leaf',
  },
};

export const SUIT_ORDER = ['ruby', 'cobalt', 'amber', 'verdant'];

// attacker suit -> the suit it beats
export const BEATS = { cobalt: 'ruby', ruby: 'verdant', verdant: 'amber', amber: 'cobalt' };

export const COUNTER_BONUS = 2;

/** +2 when the thrown pane's suit beats the target's, -2 when the target's suit beats it, else 0. */
export function counterEdge(attackSuit, targetSuit) {
  if (BEATS[attackSuit] === targetSuit) return COUNTER_BONUS;
  if (BEATS[targetSuit] === attackSuit) return -COUNTER_BONUS;
  return 0;
}

export function suitThatBeats(suit) {
  return SUIT_ORDER.find((s) => BEATS[s] === suit);
}

export const WHEEL_LINES = [
  'Cobalt ● drowns Ruby ▲',
  'Ruby ▲ burns Verdant ◆',
  'Verdant ◆ shades Amber ⬢',
  'Amber ⬢ dries Cobalt ●',
];
