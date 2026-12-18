// What the rival has learned about you, said out loud on the table: the suit you set most, whether you
// throw or build, and which of your panes the beam reaches next. Archglazier Solenne acts on it.
import { favouriteSuit } from '../rules/duel-state.js';
import { suitThatBeats, SUITS } from '../rules/suits-counter-wheel.js';

export function readsYourWindow(state) {
  const you = state.players.you;
  const fav = favouriteSuit(you);
  const style = state.chapel.style;
  const lines = [];
  if (fav && you.stats.setSuits[fav] >= 2) {
    const counter = suitThatBeats(fav);
    lines.push({ text: `You set ${SUITS[fav].name} ${you.stats.setSuits[fav]}× — she carries ${SUITS[counter].name}`, suit: counter });
  }
  if (you.stats.throws > you.stats.sets + 1) lines.push({ text: 'You throw more than you build — she leads her panes', suit: null });
  else if (you.stats.sets >= 4 && you.stats.throws === 0) lines.push({ text: 'You never throw — she glazes greedily', suit: null });
  if (!lines.length) lines.push({ text: style.targetsNextLit ? 'She aims where the beam goes next' : 'She is watching your window', suit: null });
  return lines[0];
}
