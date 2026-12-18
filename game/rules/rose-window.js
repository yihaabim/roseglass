// A rose window: eight petals in a ring, numbered I-VIII clockwise from the top.
// Each petal holds one pane or stands empty. Neighbours wrap around the ring.
export const PETALS = 8;
export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

export function emptyWindow() {
  return new Array(PETALS).fill(null);
}

export function neighbours(i) {
  return [(i + PETALS - 1) % PETALS, (i + 1) % PETALS];
}

export function isLeaded(window, i) {
  const pane = window[i];
  if (!pane) return false;
  if (pane.ivy) return true;
  return neighbours(i).some((j) => window[j] && window[j].suit === pane.suit);
}

export function filledCount(window) {
  return window.reduce((n, p) => n + (p ? 1 : 0), 0);
}

export function emptyPetals(window) {
  const out = [];
  for (let i = 0; i < PETALS; i++) if (!window[i]) out.push(i);
  return out;
}

export function filledPetals(window) {
  const out = [];
  for (let i = 0; i < PETALS; i++) if (window[i]) out.push(i);
  return out;
}
