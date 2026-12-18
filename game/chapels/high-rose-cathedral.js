// Chapel V — the High Rose, the cathedral at the end of the pilgrimage. Rival: Archglazier Solenne.
// Chapel rule MIRROR GLASS: her throws beat your most-set suit by +2 more. She reads your window back:
// she counts the suit you set most and carries the suit that beats it.
export const highRoseCathedral = {
  id: 'highrose', order: 5, place: 'High Rose', chapelName: 'The High Rose Cathedral',
  rival: { name: 'Archglazier Solenne', title: 'who reads your window', portrait: 'solenne' },
  rule: { name: 'MIRROR GLASS', text: 'She hunts the suit you set most' },
  mods: { sunStep: 1 },
  style: { aggression: 1.2, greed: 1.15, caution: 1.1, reads: 1.0, mirror: true, minShatterMargin: 0 },
  backdrop: { wall: ['#f7f1e3', '#e6d8b8'], stone: '#cbb88e', floorTint: 'rgba(240,170,30,0.18)', sky: ['#fff0c0', '#fffaf0'], accent: '#c98a00' },
  taunts: ['I have watched every pane you set.', 'Your favourite colour is your weakness.', 'The rose sees all.'],
};
