// Mouse: hover lifts panes and outlines petals, click selects a pane and plays it on a petal or a button.
export function bindMouse(stage, app) {
  const at = (e) => stage.toTable(e.clientX, e.clientY);
  stage.canvas.addEventListener('mousemove', (e) => { const p = at(e); app.pointerMove(p.x, p.y); });
  stage.canvas.addEventListener('mousedown', (e) => { const p = at(e); app.click(p.x, p.y); });
  stage.canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); app.key('Escape'); });
}
