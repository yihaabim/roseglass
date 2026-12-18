// Chapel I — Gullhaven, a sea chapel on the cliffs. Rival: Mother Brine, the Tide Glazier.
// Chapel rule SALT WIND: lit Cobalt panes score +1. She builds patiently and throws only at a sure shatter.
export const gullhavenTideChapel = {
  id: 'gullhaven', order: 1, place: 'Gullhaven', chapelName: 'Gullhaven Sea Chapel',
  rival: { name: 'Mother Brine', title: 'the Tide Glazier', portrait: 'brine' },
  rule: { name: 'SALT WIND', text: 'Lit Cobalt panes score +1' },
  mods: { sunStep: 1, litBonus: (p) => (p.suit === 'cobalt' ? 1 : 0) },
  style: { aggression: 0.6, greed: 1.1, caution: 1.0, reads: 0.2, minShatterMargin: 0 },
  backdrop: { wall: ['#f4ead6', '#e3d2b0'], stone: '#cdb991', floorTint: 'rgba(80,150,230,0.18)', sky: ['#bfe3ff', '#eaf6ff'], accent: '#1f63d6' },
  taunts: ['The tide keeps its own time.', 'Salt finds every crack.', 'Patience glazes the deepest blue.'],
};
