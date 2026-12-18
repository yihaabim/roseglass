// Chapel II — Cinderwell, a kiln chapel among the glassworks. Rival: Father Kell, the Kiln Abbot.
// Chapel rule KILN HEAT: thrown Ruby panes hit +1. He throws early and often at your brightest pane.
export const cinderwellKilnChapel = {
  id: 'cinderwell', order: 2, place: 'Cinderwell', chapelName: 'Cinderwell Kiln Chapel',
  rival: { name: 'Father Kell', title: 'the Kiln Abbot', portrait: 'kell' },
  rule: { name: 'KILN HEAT', text: 'Thrown Ruby panes hit +1' },
  mods: { sunStep: 1, throwBonus: (c) => (c.suit === 'ruby' ? 1 : 0) },
  style: { aggression: 1.5, greed: 0.8, caution: 0.7, reads: 0.3, minShatterMargin: 0 },
  backdrop: { wall: ['#f6e6cf', '#e8c9a2'], stone: '#d2a97c', floorTint: 'rgba(232,80,40,0.16)', sky: ['#ffd9b0', '#fff1de'], accent: '#d8283f' },
  taunts: ['Glass is only sand that met a fire.', 'Your brightest pane cracks first.', 'The kiln is never cold.'],
};
