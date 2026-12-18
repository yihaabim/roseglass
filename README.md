# Roseglass — a stained-glass card duel

[![best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/OWNER_LOGIN/REPO_NAME/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/OWNER_LOGIN/REPO_NAME/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

**One rule: set a pane to catch the sun, or throw it to shatter theirs.**

You are Wren, a pilgrim glazier crossing the five chapels of Vellmere. In each chapel you duel its
glazier, and each chapel bends one rule. Both of you hold painted glass panes (4 suits, values 1–8,
plus 8 special panes). On your turn you make two plays:

- **SET** a pane into an empty petal of your rose window. A pane of the same suit beside it is joined
  by *lead came*: +1 Light, and the pane is much harder to break.
- **THROW** a pane at a rival pane. Its value plus the counter wheel's edge (±2) must reach the
  target's value +2 (+3 if leaded) to **shatter** it. Short of that, it only chips the pane by 1.
- After both turns the **sun** sweeps three petals of each window. Every lit pane scores its value in
  Light, and combos (Lead Came, Twin Panes, Rose Run, Glory, Cathedral) add more. The first window to
  75 Light wins.

The rival shows its committed plays before you move ("Solenne intends: THROW 7▲ at your IV"), reads
the suit you set most, and answers it. A hint, a one-step undo, a throw preview and a defeat diagnosis
(cause, effect, fix) keep each decision readable. Winning a chapel lets you keep one of three boons for
the rest of the pilgrimage.

## Play

```
node serve.ts        # then open http://localhost:8080
```

Mouse, or keys: 1–6 pick a pane · click a petal (or arrows) · Enter plays · E ends the turn ·
H hint · Z undo · R rules · M sound.

## Layout

- `game/rules/`: the duel's rules, one file per rule (counter wheel, forty panes, set-or-throw, sunbeam scoring, combos, duel state)
- `game/ai/`: the rival brain (a two-ply search), its visible intent, how it reads your window, and the hint
- `game/art/`: everything is painted in code on a canvas (glass, lead, the rose windows, cards, portraits, chapels); there are no image assets
- `game/fx/`, `game/audio/`: deal, flip, snap, shatter, float text, shake, flourishes; WebAudio chimes
- `game/screens/`: title, table, rules, victory, defeat
- `game/shots/shot-scenes.js`: `?shot=table|title|victory|defeat|rules&seed=n` stages each screenshot deterministically through the game's own code (see `shots.json`)

Build the hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

Made for [make.fun](https://make.fun/c/best-card-game-20261218-0000). MIT licensed.
