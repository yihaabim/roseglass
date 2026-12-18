// The stage: one canvas drawn at 1280 x 800 table units, scaled to fit the window (sharp on any pixel ratio),
// with pointer positions mapped back into table units.
import { W, H } from '../ui/table-layout.js';

export function makeStage(canvas) {
  const ctx = canvas.getContext('2d');
  const stage = { canvas, ctx, scale: 1, ox: 0, oy: 0, dpr: 1 };
  const fit = () => {
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    const vw = innerWidth, vh = innerHeight;
    const scale = Math.min(vw / W, vh / H);
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    canvas.style.width = vw + 'px';
    canvas.style.height = vh + 'px';
    stage.dpr = dpr;
    stage.scale = scale;
    stage.ox = (vw - W * scale) / 2;
    stage.oy = (vh - H * scale) / 2;
  };
  fit();
  addEventListener('resize', fit);
  stage.begin = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#2a2018';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(stage.dpr * stage.scale, 0, 0, stage.dpr * stage.scale, stage.dpr * stage.ox, stage.dpr * stage.oy);
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();
  };
  stage.toTable = (cx, cy) => ({ x: (cx - stage.ox) / stage.scale, y: (cy - stage.oy) / stage.scale });
  return stage;
}
