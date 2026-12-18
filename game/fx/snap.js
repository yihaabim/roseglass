// Snapping: a set pane flies from the hand into its petal, overshoots a touch and clicks into the lead.
import { ease } from './tween.js';

export function snapIntoPetal(tweens, flying, card, from, to, done) {
  const f = { card, x: from.x, y: from.y, scale: 1, rot: from.rot || 0, alpha: 1 };
  flying.push(f);
  tweens.add(380, (e) => {
    f.x = from.x + (to.x - from.x) * e;
    f.y = from.y + (to.y - from.y) * e - Math.sin(e * Math.PI) * 40;
    f.scale = 1 - 0.55 * e;
    f.rot = (from.rot || 0) * (1 - e);
  }, { easing: ease.outBack, done: () => { flying.splice(flying.indexOf(f), 1); if (done) done(); } });
  return f;
}
