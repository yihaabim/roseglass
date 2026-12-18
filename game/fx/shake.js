// Screen shake: a short, decaying jolt when a pane shatters, so the hit has weight.
export function makeShake() {
  return { power: 0, t: 0 };
}

export function kick(shake, power) {
  shake.power = Math.max(shake.power, power);
}

export function applyShake(ctx, shake, dt) {
  if (shake.power <= 0.05) { shake.power = 0; return; }
  shake.t += dt * 60;
  ctx.translate(Math.sin(shake.t * 1.7) * shake.power, Math.cos(shake.t * 2.3) * shake.power);
  shake.power *= Math.pow(0.02, dt);
}
