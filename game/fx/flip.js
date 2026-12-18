// Flipping: a rival pane turns face up as she reveals it — squeezed to an edge, then opened on the other face.
export function flipCard(tweens, state, key, done) {
  state[key] = 1;
  tweens.add(360, (e) => { state[key] = Math.cos(e * Math.PI); }, { done: () => { state[key] = 1; if (done) done(); } });
}
