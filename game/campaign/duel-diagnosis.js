// Why a duel was lost, in numbers: the biggest single cause found in the duel's own record, what it cost,
// and the fix to try next time. Shown on the defeat screen as CAUSE -> EFFECT -> FIX.
import { ROMAN } from '../rules/rose-window.js';

export function diagnoseDefeat(state) {
  const you = state.players.you;
  const rival = state.players.rival;
  const gap = rival.light - you.light;
  const causes = [];
  const lost = you.stats.lostPanes;
  if (lost.length) {
    const litLost = lost.filter((p) => p.lit);
    const value = lost.reduce((s, p) => s + p.value, 0);
    causes.push({
      weight: value + litLost.length * 6,
      cause: `${rival.name} shattered ${lost.length} of your panes (${litLost.length} in the beam's path), worth ${value} glass`,
      effect: `about ${Math.round(value * 1.5)} Light you never scored`,
      fix: 'Lead the panes the beam reaches next: same suit side by side needs +3 more to break',
    });
  }
  if (you.stats.darkLitPetals > 0) {
    causes.push({
      weight: you.stats.darkLitPetals * 5,
      cause: `The sun crossed ${you.stats.darkLitPetals} empty petal${you.stats.darkLitPetals === 1 ? '' : 's'} of your window`,
      effect: `${you.stats.darkLitPetals} lit petals scored 0`,
      fix: 'Glaze the NEXT petals (the dashed gold ring) before the beam arrives',
    });
  }
  if (you.stats.wastedThrows > 0) {
    causes.push({
      weight: you.stats.wastedThrows * 4,
      cause: `${you.stats.wastedThrows} of your throws only chipped`,
      effect: `${you.stats.wastedThrows} panes spent for −1 each`,
      fix: 'Throw with the counter wheel: the suit that beats the pane adds +2',
    });
  }
  if (rival.stats.comboLight > you.stats.comboLight + 4) {
    causes.push({
      weight: rival.stats.comboLight - you.stats.comboLight,
      cause: `Her combos made ${rival.stats.comboLight} Light to your ${you.stats.comboLight}`,
      effect: `${rival.stats.comboLight - you.stats.comboLight} Light behind on combos alone`,
      fix: 'Shatter the middle pane of her runs before she closes them',
    });
  }
  causes.sort((a, b) => b.weight - a.weight);
  const main = causes[0] || { cause: 'She reached 75 Light first', effect: `${gap} Light short`, fix: 'Set two panes a turn ahead of the beam' };
  return {
    main,
    others: causes.slice(1, 3),
    gap,
    lines: [
      `Sun Light ${you.stats.sunLight} vs ${rival.stats.sunLight}`,
      `Combo Light ${you.stats.comboLight} vs ${rival.stats.comboLight}`,
      `Panes shattered ${you.stats.shatters} vs ${rival.stats.shatters}`,
    ],
    worstPetal: lost.length ? ROMAN[lost[lost.length - 1].petal] : null,
  };
}
