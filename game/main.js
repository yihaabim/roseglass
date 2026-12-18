// Roseglass boot: the stage, the input, the pilgrimage run and the screen in front (title, table, victory,
// defeat, rules). `?shot=<name>&seed=<n>` stages a screenshot scene through the same code, deterministically.
import { makeStage } from './core/canvas-stage.js';
import { bindMouse } from './input/mouse.js';
import { bindKeyboard } from './input/keyboard.js';
import { createDuel } from './rules/duel-state.js';
import { CHAPELS } from './chapels/all-chapels.js';
import { TableScreen } from './screens/table-screen.js';
import { TitleScreen } from './screens/title-screen.js';
import { VictoryScreen } from './screens/victory-screen.js';
import { DefeatScreen } from './screens/defeat-screen.js';
import { RulesScreen } from './screens/rules-screen.js';
import { newPilgrimage, loadPilgrimage, savePilgrimage } from './campaign/pilgrimage-run.js';
import { toggleMute } from './audio/glass-chimes.js';
import { stageShot } from './shots/shot-scenes.js';

class App {
  constructor(canvas) {
    this.stage = makeStage(canvas);
    this.run = loadPilgrimage() || newPilgrimage(Date.now() % 100000);
    this.screen = null;
    this.status = document.getElementById('status');
    this.chapels = { CHAPELS };
  }

  show(screen) {
    this.screen = screen;
  }

  goTitle() { this.show(new TitleScreen(this)); }
  goRules() { this.show(new RulesScreen(this, this.screen)); }

  startDuel() {
    const chapel = CHAPELS[this.run.chapelIndex];
    const state = createDuel({ seed: this.run.seed * 7 + this.run.chapelIndex * 101 + this.run.attempt, chapelId: chapel.id, boons: this.run.boons });
    this.show(new TableScreen(this, state, { duelIndex: this.run.chapelIndex + 1 }));
    this.say(`Duel ${this.run.chapelIndex + 1} of 5 against ${chapel.rival.name}`);
  }

  newRun() {
    this.run = newPilgrimage(Date.now() % 100000);
    savePilgrimage(this.run);
    this.startDuel();
  }

  finishDuel(state) {
    if (state.winner === 'you') {
      this.run.won.push({ chapel: state.chapel.id, light: state.players.you.light, rival: state.players.rival.light, rounds: state.round });
      this.show(new VictoryScreen(this, state, this.run));
    } else {
      this.run.attempt++;
      this.show(new DefeatScreen(this, state, this.run));
    }
    savePilgrimage(this.run);
  }

  chooseBoon(key) {
    if (key) this.run.boons.push(key);
    this.run.chapelIndex = Math.min(CHAPELS.length - 1, this.run.chapelIndex + 1);
    savePilgrimage(this.run);
    this.startDuel();
  }

  say(text) {
    if (this.status) this.status.textContent = text;
  }

  pointerMove(x, y) { if (this.screen && this.screen.pointerMove) this.screen.pointerMove(x, y); }
  click(x, y) { if (this.screen && this.screen.click) this.screen.click(x, y); }
  key(k) {
    if (k === 'm' || k === 'M') { toggleMute(); return; }
    if (this.screen && this.screen.key) this.screen.key(k);
  }

  frame(dt) {
    if (!this.screen) return;
    this.screen.update(dt);
    this.stage.begin();
    this.screen.draw(this.stage.ctx);
  }
}

const app = new App(document.getElementById('table'));
globalThis.roseglass = app;
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  stageShot(app, shot);
} else {
  bindMouse(app.stage, app);
  bindKeyboard(app);
  app.goTitle();
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    app.frame(dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
