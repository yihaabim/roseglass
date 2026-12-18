// Keyboard: 1-6 pick a pane, arrows walk its targets, Enter plays, E ends the turn, H hint, Z undo,
// M sound, R rules, Esc back. Every action the mouse has, the keys have too.
export function bindKeyboard(app) {
  addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
    app.key(e.key);
  });
}
