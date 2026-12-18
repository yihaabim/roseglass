// Chapel III — Mothwick, a night chapel where moths circle the lamps. Rival: Sister Vesper, the Moth Nun.
// Chapel rule MOONBEAM: the sun steps two petals a round. She throws at the panes the beam reaches next.
export const mothwickMoonChapel = {
  id: 'mothwick', order: 3, place: 'Mothwick', chapelName: 'Mothwick Moon Chapel',
  rival: { name: 'Sister Vesper', title: 'the Moth Nun', portrait: 'vesper' },
  rule: { name: 'MOONBEAM', text: 'The sun steps 2 petals each round' },
  mods: { sunStep: 2 },
  style: { aggression: 1.1, greed: 1.0, caution: 0.9, reads: 0.6, targetsNextLit: true, minShatterMargin: 0 },
  backdrop: { wall: ['#eee6f4', '#d9cbe6'], stone: '#b9a8cc', floorTint: 'rgba(150,110,220,0.16)', sky: ['#d9d2ff', '#f3f0ff'], accent: '#7a4fd0' },
  taunts: ['The light moves faster here.', 'I see where the beam will land.', 'Moths always find the lamp.'],
};
