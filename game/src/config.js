// Ember Duel — config.js
// One clear job: every number that tunes the fight lives here, so the
// match-up can be read and balanced without touching the engine.
// Premise: a fireball burns 8 of your own HP. Zoning can kill you.

export const ARENA = {
  width: 1280,
  height: 720,
  groundY: 608,
  leftWall: 70,
  rightWall: 1210,
  roundTimeSeconds: 60,
  roundsToWin: 2,
};

export const FIGHTER_DEFS = {
  kala: {
    id: 'kala',
    name: 'KALA',
    title: 'the Ember Smith',
    color: '#ff7a1a',
    dark: '#a34d00',
    accent: '#ffd23e',
    height: 168,
    width: 64,
    walkSpeed: 3.4,
    jumpVelocity: -13.5,
    weight: 1.0,
  },
  nara: {
    id: 'nara',
    name: 'NARA',
    title: 'the Tide Dancer',
    color: '#19c2b8',
    dark: '#0a6e68',
    accent: '#9ff5ef',
    height: 152,
    width: 56,
    walkSpeed: 3.9,
    jumpVelocity: -14.5,
    weight: 0.9,
  },
};

// Every move: its reach in pixels, its damage, and its frame timings.
// Frames run at 60 per second. Distinct reach + recovery is the whole game.
export const MOVES = {
  jab: {
    label: 'JAB',
    range: 82,
    damage: 5,
    startup: 6,
    active: 4,
    recovery: 10,
    pushback: 4,
    hitstop: 5,
    meterGain: 7,
  },
  sweep: {
    label: 'SWEEP',
    range: 122,
    damage: 9,
    startup: 13,
    active: 5,
    recovery: 19,
    pushback: 9,
    hitstop: 8,
    knockdown: true,
    meterGain: 11,
  },
  fireball: {
    label: 'EMBERBOLT',
    range: 9999,
    damage: 12,
    selfBurn: 8,
    startup: 16,
    active: 2,
    recovery: 24,
    pushback: 7,
    hitstop: 7,
    cooldownFrames: 95,
    projectileSpeed: 7.5,
    meterGain: 4,
  },
};

export const COMBAT = {
  gravity: 0.72,
  blockChipJab: 1,
  blockChipSweep: 2,
  blockChipFireball: 3,
  meterOnHitTaken: 10,
  meterFull: 100,
  overburnSeconds: 6,
  overburnBonusDamage: 4,
  maxHealth: 100,
};

export const CONTROLS = {
  kala: {
    left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
    jab: 'KeyF', sweep: 'KeyG', fireball: 'KeyH',
    hint: 'A D gerak · W lompat · S blok · F jab · G sweep · H fireball',
  },
  nara: {
    left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
    jab: 'Comma', sweep: 'Period', fireball: 'Slash',
    hint: '← → gerak · ↑ lompat · ↓ blok · , jab · . sweep · / fireball',
  },
};
