// Dealing: new panes fly from the satchel to the hand one after another, arcing and landing with a bounce.
import { ease } from './tween.js';

export function dealCards(tweens, anim, cards, from, slotsOf, onLand) {
  cards.forEach((c, k) => {
    anim[c.id] = { x: from.x, y: from.y, rot: -0.6, flip: -1, scale: 0.8 };
    tweens.add(420, (e, raw) => {
      const s = slotsOf(c.id);
      if (!s) return;
      const a = anim[c.id];
      a.x = from.x + (s.x - from.x) * e;
      a.y = from.y + (s.y - from.y) * e - Math.sin(raw * Math.PI) * 60;
      a.rot = -0.6 + (s.rot + 0.6) * e;
      a.flip = -1 + 2 * Math.min(1, raw * 1.6);
      a.scale = 0.8 + 0.2 * e;
    }, { delay: k * 90, easing: ease.outBack, done: () => { delete anim[c.id]; if (onLand) onLand(c, k); } });
  });
}
