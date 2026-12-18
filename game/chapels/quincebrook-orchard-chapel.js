// Chapel IV — Quincebrook, an orchard chapel with vines through the tracery. Rival: Warden Hollis.
// Chapel rule HARVEST: every Rose Run scores +2 more. He sets long runs and leads his panes.
export const quincebrookOrchardChapel = {
  id: 'quincebrook', order: 4, place: 'Quincebrook', chapelName: 'Quincebrook Orchard Chapel',
  rival: { name: 'Warden Hollis', title: 'the Orchard Warden', portrait: 'hollis' },
  rule: { name: 'HARVEST', text: 'Rose Runs score +2 more' },
  mods: { sunStep: 1, runBonus: 2 },
  style: { aggression: 0.8, greed: 1.3, caution: 1.2, reads: 0.4, minShatterMargin: 0 },
  backdrop: { wall: ['#f1f0d8', '#dcdcb0'], stone: '#bdbd8c', floorTint: 'rgba(60,170,90,0.16)', sky: ['#d8f5c8', '#f4fff0'], accent: '#1f9e57' },
  taunts: ['A run of panes is a run of seasons.', 'Every leaf in its row.', 'The orchard waits for no one.'],
};
