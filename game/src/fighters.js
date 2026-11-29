// Ember Duel — fighters.js
// One clear job: the two fighters' bodies, moves and hit rules. A fighter is
// a small state machine: idle, walk, jump, block, attack, hurt, down, ko.
// The fireball is the only move that costs the attacker's own health.

import { ARENA, COMBAT, FIGHTER_DEFS, MOVES } from './config.js';

export function makeFighter(defId, x, facing) {
  const def = FIGHTER_DEFS[defId];
  return {
    defId, def,
    x, y: ARENA.groundY,
    vx: 0, vy: 0,
    facing,
    health: COMBAT.maxHealth,
    meter: 0,
    overburnUntil: 0,
    state: 'idle',
    stateFrame: 0,
    move: null,
    moveFrame: 0,
    moveHasHit: false,
    cooldownFireball: 0,
    blocking: false,
    airborne: false,
    downUntil: 0,
    walkPhase: 0,
    flash: 0,
    roundsWon: 0,
  };
}

export function fighterFeet(f) {
  return { x: f.x, y: f.y, w: f.def.width, h: f.def.height };
}

function startMove(f, moveId, nowFrame) {
  const move = MOVES[moveId];
  f.move = moveId;
  f.moveFrame = 0;
  f.moveHasHit = false;
  f.state = 'attack';
  f.stateFrame = 0;
  if (moveId === 'fireball') {
    // The premise, in one line of code: the bolt burns your own life.
    const cost = f.overburnUntil > nowFrame ? 0 : move.selfBurn;
    f.health = Math.max(1, f.health - cost);
    f.burnedThisShot = cost;
  }
  return move;
}

export function fighterTryAttack(f, moveId, nowFrame) {
  if (f.state === 'hurt' || f.state === 'down' || f.state === 'ko') return false;
  if (f.state === 'attack' || f.airborne) return false;
  if (moveId === 'fireball' && f.cooldownFireball > 0) return false;
  if (moveId === 'fireball' && f.health <= MOVES.fireball.selfBurn && f.overburnUntil <= nowFrame) return false;
  startMove(f, moveId, nowFrame);
  return true;
}

export function fighterUpdate(f, foe, input, controls, nowFrame, spawnProjectile, sfx) {
  if (f.state === 'ko') return;
  if (f.flash > 0) f.flash--;
  if (f.cooldownFireball > 0) f.cooldownFireball--;
  if (f.state === 'down') {
    if (nowFrame >= f.downUntil) { f.state = 'idle'; f.stateFrame = 0; }
    return;
  }
  if (f.state === 'hurt') {
    f.stateFrame++;
    if (f.stateFrame >= 12) { f.state = 'idle'; f.stateFrame = 0; }
    return;
  }

  // Blocking reads the block key and only works standing on the ground.
  f.blocking = !f.airborne && f.state !== 'attack' && input.isHeld(controls.block);

  if (f.state === 'attack') {
    const move = MOVES[f.move];
    f.moveFrame++;
    const total = move.startup + move.active + move.recovery;
    if (f.move === 'fireball' && f.moveFrame === move.startup && !f.moveHasHit) {
      f.moveHasHit = true;
      spawnProjectile(f);
      sfx.fireball();
      f.cooldownFireball = move.cooldownFrames;
    }
    if (f.moveFrame >= total) {
      f.move = null;
      f.state = 'idle';
      f.stateFrame = 0;
    }
    return;
  }

  // Walk toward / away, jump, or start an attack.
  let dir = 0;
  if (input.isHeld(controls.left)) dir -= 1;
  if (input.isHeld(controls.right)) dir += 1;
  if (dir !== 0 && !f.blocking) {
    f.x += dir * f.def.walkSpeed;
    f.state = 'walk';
    f.walkPhase += 0.18;
  } else if (!f.blocking) {
    f.state = 'idle';
  } else {
    f.state = 'block';
  }
  f.stateFrame++;

  if (input.wasPressed(controls.jump) && !f.airborne) {
    f.vy = f.def.jumpVelocity;
    f.airborne = true;
    f.state = 'jump';
    sfx.jump();
  }
  if (input.wasPressed(controls.jab)) { if (fighterTryAttack(f, 'jab', nowFrame)) sfx.whoosh(); }
  else if (input.wasPressed(controls.sweep)) { if (fighterTryAttack(f, 'sweep', nowFrame)) sfx.whoosh(); }
  else if (input.wasPressed(controls.fireball)) { if (fighterTryAttack(f, 'fireball', nowFrame)) sfx.burn(); }

  // Facing always turns toward the foe; you cannot walk through each other.
  f.facing = foe.x >= f.x ? 1 : -1;

  // Gravity and the floor.
  if (f.airborne) {
    f.vy += COMBAT.gravity;
    f.y += f.vy;
    if (f.y >= ARENA.groundY) {
      f.y = ARENA.groundY;
      f.vy = 0;
      f.airborne = false;
      f.state = 'idle';
      f.stateFrame = 0;
    }
  }
  f.x = Math.max(ARENA.leftWall, Math.min(ARENA.rightWall, f.x));

  // Body push: fighters never overlap.
  const gap = (f.def.width + foe.def.width) / 2 + 6;
  const overlap = gap - Math.abs(f.x - foe.x);
  if (overlap > 0 && !f.airborne && !foe.airborne && f.y === foe.y) {
    const push = overlap / 2;
    if (f.x < foe.x) { f.x -= push; foe.x += push; } else { f.x += push; foe.x -= push; }
  }
}

// A melee swing lands when the foe is inside its reach arc and on the ground
// level with the swing. Returns 'hit', 'blocked', or null.
export function fighterMeleeHit(attacker, foe) {
  if (attacker.state !== 'attack' || attacker.moveHasHit) return null;
  const move = MOVES[attacker.move];
  if (attacker.moveFrame < move.startup || attacker.moveFrame >= move.startup + move.active) return null;
  const reach = move.range + foe.def.width / 2;
  const distance = Math.abs(foe.x - attacker.x);
  const facingFoe = Math.sign(foe.x - attacker.x) === attacker.facing || distance < 30;
  if (distance > reach || !facingFoe) return null;
  if (Math.abs(foe.y - attacker.y) > 90) return null;
  attacker.moveHasHit = true;
  return applyHit(attacker, foe, move, false);
}

export function applyHit(attacker, foe, move, isProjectile) {
  const overburn = attacker.overburnUntil > 0;
  const damage = move.damage + (overburn && isProjectile ? COMBAT.overburnBonusDamage : 0);
  if (foe.blocking && !foe.airborne) {
    const chip = isProjectile ? COMBAT.blockChipFireball
      : move.label === 'SWEEP' ? COMBAT.blockChipSweep : COMBAT.blockChipJab;
    foe.health = Math.max(0, foe.health - chip);
    foe.x += attacker.facing * 3;
    return { kind: 'blocked', damage: chip, knockdown: false };
  }
  foe.health = Math.max(0, foe.health - damage);
  foe.flash = 6;
  foe.state = 'hurt';
  foe.stateFrame = 0;
  foe.move = null;
  foe.x += attacker.facing * move.pushback;
  attacker.meter = Math.min(COMBAT.meterFull, attacker.meter + move.meterGain);
  foe.meter = Math.min(COMBAT.meterFull, foe.meter + COMBAT.meterOnHitTaken);
  if (move.knockdown && foe.health > 0) {
    foe.state = 'down';
    foe.downUntil = 0; // set by the caller from the frame clock
  }
  return { kind: 'hit', damage, knockdown: Boolean(move.knockdown && foe.health > 0) };
}

export function fighterKnockOut(f) {
  f.state = 'ko';
  f.stateFrame = 0;
  f.move = null;
  f.health = 0;
}
