// A pilgrimage: five chapels in order, a boon after each win, retries on a loss. Saved in localStorage.
const KEY = 'roseglass.pilgrimage.v1';

export function newPilgrimage(seed = 1) {
  return { seed, chapelIndex: 0, boons: [], won: [], attempt: 0 };
}

export function loadPilgrimage() {
  try {
    const raw = globalThis.localStorage && localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function savePilgrimage(run) {
  try {
    if (globalThis.localStorage) localStorage.setItem(KEY, JSON.stringify(run));
  } catch (e) {
    /* private mode: the run lives only in memory */
  }
}

/** Three boons offered after a win, drawn from those not yet held, in a fixed order per run. */
export function boonOffer(run, all) {
  const free = all.filter((b) => !run.boons.includes(b.key));
  const start = (run.seed + run.chapelIndex * 2) % Math.max(1, free.length);
  const out = [];
  for (let k = 0; k < Math.min(3, free.length); k++) out.push(free[(start + k) % free.length]);
  return out;
}
