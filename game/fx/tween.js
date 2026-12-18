// Tweens: every slide, flip, snap and pop on the table runs through here, on the table's own clock.
export const ease = {
  linear: (t) => t,
  outCubic: (t) => 1 - Math.pow(1 - t, 3),
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  outElastic: (t) => (t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1),
};

export class Tweens {
  constructor() { this.list = []; this.now = 0; }
  add(dur, fn, opts = {}) {
    const tw = { start: this.now + (opts.delay || 0), dur, fn, easing: opts.easing || ease.outCubic, done: opts.done, finished: false };
    this.list.push(tw);
    return tw;
  }
  update(now) {
    this.now = now;
    for (const tw of this.list) {
      if (now < tw.start) continue;
      const t = Math.min(1, (now - tw.start) / tw.dur);
      tw.fn(tw.easing(t), t);
      if (t >= 1 && !tw.finished) { tw.finished = true; if (tw.done) tw.done(); }
    }
    this.list = this.list.filter((tw) => !tw.finished);
  }
  get busy() { return this.list.length > 0; }
}
