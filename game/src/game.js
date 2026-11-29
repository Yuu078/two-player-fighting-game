// Ember Duel — game.js
// One clear job: the match itself — rounds, timer, projectiles, particles,
// the demo AI that plays both fighters, and the staged scenes screenshots use.

import { ARENA, COMBAT, FIGHTER_DEFS, MOVES } from './config.js';
import {
  applyHit, fighterKnockOut, fighterMeleeHit, fighterUpdate, makeFighter,
} from './fighters.js';
import { drawBanner, drawFighter, drawHud, drawMouseButtons, drawParticles, drawProjectile, drawStage, drawTitle } from './render.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class EmberDuel {
  constructor(canvas, input, sfx) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = input;
    this.sfx = sfx;
    this.frame = 0;
    this.state = 'title';
    this.stateFrame = 0;
    this.roundNumber = 1;
    this.timerSeconds = ARENA.roundTimeSeconds;
    this.timerFrame = 0;
    this.kala = makeFighter('kala', 420, 1);
    this.nara = makeFighter('nara', 860, -1);
    this.projectiles = [];
    this.particles = [];
    this.floaters = [];
    this.hitstop = 0;
    this.shake = 0;
    this.banner = null;
    this.matchWinner = null;
    this.demo = false;
    this.rng = mulberry32(20261129);
    this.seed = 1;
    this.mouseButtons = [
      { label: 'JAB (,)', code: 'Comma', x: 1000, y: 660, w: 84, h: 44, color: '#19c2b8' },
      { label: 'SWEEP (.)', code: 'Period', x: 1092, y: 660, w: 84, h: 44, color: '#19c2b8' },
      { label: 'BOLT (/)', code: 'Slash', x: 1184, y: 660, w: 84, h: 44, color: '#ff7a1a' },
    ];
    for (const b of this.mouseButtons) input.registerMouseButton(b);
    window.__emberDuel = this;
  }

  resetRound() {
    this.kala = makeFighter('kala', 420, 1);
    this.nara = makeFighter('nara', 860, -1);
    this.kala.roundsWon = this.savedWins.kala;
    this.nara.roundsWon = this.savedWins.nara;
    this.projectiles = [];
    this.floaters = [];
    this.timerSeconds = ARENA.roundTimeSeconds;
    this.timerFrame = 0;
    this.hitstop = 0;
    this.shake = 0;
  }

  startMatch() {
    this.savedWins = { kala: 0, nara: 0 };
    this.roundNumber = 1;
    this.matchWinner = null;
    this.resetRound();
    this.state = 'intro';
    this.stateFrame = 0;
    this.banner = [{ text: `ROUND ${this.roundNumber}`, big: true, color: '#ffd23e' }];
    this.sfx.bell();
  }

  endRound(winner, reason) {
    this.savedWins = { kala: this.kala.roundsWon, nara: this.nara.roundsWon };
    if (winner === 'kala') this.kala.roundsWon++;
    else this.nara.roundsWon++;
    this.savedWins = { kala: this.kala.roundsWon, nara: this.nara.roundsWon };
    const loser = winner === 'kala' ? this.nara : this.kala;
    fighterKnockOut(loser);
    this.sfx.ko();
    this.shake = 14;
    this.state = 'roundEnd';
    this.stateFrame = 0;
    const name = winner === 'kala' ? 'KALA' : 'NARA';
    if (this.kala.roundsWon >= ARENA.roundsToWin || this.nara.roundsWon >= ARENA.roundsToWin) {
      this.matchWinner = winner;
      this.banner = [
        { text: 'K.O.!', big: true, color: '#ff5a1a' },
        { text: `${name} WINS THE MATCH`, big: false, color: '#ffffff' },
        { text: reason, big: false, color: '#ffb347' },
      ];
    } else {
      this.banner = [
        { text: 'K.O.!', big: true, color: '#ff5a1a' },
        { text: `${name} TAKES ROUND ${this.roundNumber}`, big: false, color: '#ffffff' },
        { text: reason, big: false, color: '#ffb347' },
      ];
    }
  }

  nextRoundOrEnd() {
    if (this.matchWinner) {
      this.state = 'matchEnd';
      this.stateFrame = 0;
      return;
    }
    this.roundNumber++;
    this.resetRound();
    this.state = 'intro';
    this.stateFrame = 0;
    this.banner = [{ text: `ROUND ${this.roundNumber}`, big: true, color: '#ffd23e' }];
    this.sfx.bell();
  }

  spawnProjectile(f) {
    const dir = f.facing;
    this.projectiles.push({
      x: f.x + dir * (f.def.width / 2 + 18),
      y: f.y - f.def.height * 0.62,
      vx: dir * MOVES.fireball.projectileSpeed,
      owner: f.defId,
      damage: MOVES.fireball.damage,
    });
    this.addFloater(f.x, f.y - f.def.height - 26, `BURN -${f.burnedThisShot || 0} HP`, '#ff9d00');
  }

  addFloater(x, y, text, color) {
    this.floaters.push({ x, y, text, color, life: 70, maxLife: 70 });
  }

  burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      const angle = this.rng() * Math.PI * 2;
      const v = speed * (0.4 + this.rng() * 0.8);
      this.particles.push({
        x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v - 1,
        size: 2 + this.rng() * 3, color, life: 18 + this.rng() * 14, maxLife: 32,
      });
    }
  }

  ambientEmbers() {
    if (this.frame % 6 === 0) {
      this.particles.push({
        x: 60 + this.rng() * 1160, y: ARENA.groundY + 4,
        vx: (this.rng() - 0.5) * 0.4, vy: -0.6 - this.rng() * 0.9,
        size: 1.5 + this.rng() * 2, color: this.rng() > 0.5 ? '#ff7a1a' : '#ffd23e',
        life: 90, maxLife: 90,
      });
    }
  }

  // Demo AI: reads the same moves a human has. Aggressive enough that a
  // hands-off demo round always ends with a winner.
  aiInput(f, foe) {
    const input = { held: new Set(), pressed: new Set() };
    const distance = Math.abs(foe.x - f.x);
    const toward = foe.x > f.x ? 'right' : 'left';
    const away = foe.x > f.x ? 'left' : 'right';
    const r = this.rng();
    if (foe.state === 'attack' && distance < 200 && r < 0.35) {
      input.held.add(this.controlsFor(f).block);
      return input;
    }
    if (distance > 150) {
      input.held.add(this.controlsFor(f)[toward === 'right' ? 'right' : 'left']);
      if (r < 0.06 && f.health > 45 && f.cooldownFireball <= 0) input.pressed.add(this.controlsFor(f).fireball);
    } else if (distance > 95) {
      input.held.add(this.controlsFor(f)[toward === 'right' ? 'right' : 'left']);
      if (r < 0.12) input.pressed.add(this.controlsFor(f).sweep);
    } else {
      if (r < 0.45) input.pressed.add(this.controlsFor(f).jab);
      else if (r < 0.6) input.pressed.add(this.controlsFor(f).sweep);
      else if (r < 0.68 && f.health > 30) input.pressed.add(this.controlsFor(f).fireball);
      if (r < 0.08) input.held.add(this.controlsFor(f)[away === 'right' ? 'right' : 'left']);
    }
    if (r < 0.03 && !f.airborne) input.pressed.add(this.controlsFor(f).jump);
    return input;
  }

  controlsFor(f) {
    return f.defId === 'kala'
      ? { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', jab: 'KeyF', sweep: 'KeyG', fireball: 'KeyH' }
      : { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', jab: 'Comma', sweep: 'Period', fireball: 'Slash' };
  }

  // A tiny adapter so the AI's sets look like the real Input class.
  aiAdapter(ai) {
    return {
      isHeld: (code) => ai.held.has(code),
      wasPressed: (code) => ai.pressed.has(code),
    };
  }

  update() {
    this.frame++;
    this.stateFrame++;
    this.ambientEmbers();
    this.updateParticles();
    for (const fl of this.floaters) { fl.y -= 0.7; fl.life--; }
    this.floaters = this.floaters.filter((fl) => fl.life > 0);

    if (this.state === 'title') {
      if (this.input.wasPressed('Enter') || this.input.wasPressed('Space')) this.startMatch();
      this.idlePose();
      return;
    }
    if (this.state === 'intro') {
      this.idlePose();
      if (this.stateFrame >= 95) { this.state = 'fight'; this.stateFrame = 0; this.banner = null; this.sfx.bell(); }
      return;
    }
    if (this.state === 'roundEnd') {
      if (this.stateFrame >= 170) this.nextRoundOrEnd();
      return;
    }
    if (this.state === 'matchEnd') {
      if (this.input.wasPressed('Enter') || this.input.wasPressed('KeyR')) this.startMatch();
      return;
    }
    if (this.state !== 'fight') return;

    // Timer.
    this.timerFrame++;
    if (this.timerFrame >= 60) {
      this.timerFrame = 0;
      this.timerSeconds--;
      if (this.timerSeconds <= 0) {
        const winner = this.kala.health === this.nara.health
          ? (this.rng() > 0.5 ? 'kala' : 'nara')
          : (this.kala.health > this.nara.health ? 'kala' : 'nara');
        this.endRound(winner, 'TIME — higher health takes it');
        return;
      }
    }

    if (this.hitstop > 0) { this.hitstop--; return; }

    // Overburn expiry.
    for (const f of [this.kala, this.nara]) {
      if (f.overburnUntil > 0 && this.frame > f.overburnUntil) f.overburnUntil = 0;
      if (f.meter >= COMBAT.meterFull && f.overburnUntil <= 0) {
        f.meter = 0;
        f.overburnUntil = this.frame + COMBAT.overburnSeconds * 60;
        this.sfx.overburn();
        this.addFloater(f.x, f.y - f.def.height - 30, 'OVERBURN!', '#ff5a1a');
      }
    }

    const kalaInput = this.demo ? this.aiAdapter(this.aiInput(this.kala, this.nara)) : this.input;
    const naraInput = this.demo ? this.aiAdapter(this.aiInput(this.nara, this.kala)) : this.input;
    const kalaControls = this.controlsFor(this.kala);
    const naraControls = this.controlsFor(this.nara);
    fighterUpdate(this.kala, this.nara, kalaInput, kalaControls, this.frame, (f) => this.spawnProjectile(f), this.sfx);
    fighterUpdate(this.nara, this.kala, naraInput, naraControls, this.frame, (f) => this.spawnProjectile(f), this.sfx);

    // Melee hits.
    for (const [attacker, foe] of [[this.kala, this.nara], [this.nara, this.kala]]) {
      const result = fighterMeleeHit(attacker, foe);
      if (result) this.resolveHit(attacker, foe, result, false);
    }

    // Projectiles: fly, clash with each other, hit the foe.
    for (const p of this.projectiles) {
      p.x += p.vx;
      if (this.frame % 2 === 0) {
        this.particles.push({ x: p.x, y: p.y, vx: -p.vx * 0.15, vy: (this.rng() - 0.5), size: 2, color: '#ff7a1a', life: 12, maxLife: 12 });
      }
    }
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      const foe = p.owner === 'kala' ? this.nara : this.kala;
      const attacker = p.owner === 'kala' ? this.kala : this.nara;
      if (p.x < 20 || p.x > 1260) { this.projectiles.splice(i, 1); continue; }
      const hitY = Math.abs(p.y - (foe.y - foe.def.height * 0.55)) < foe.def.height * 0.6;
      const hitX = Math.abs(p.x - foe.x) < foe.def.width / 2 + 12;
      if (hitY && hitX && foe.state !== 'ko') {
        const result = applyHit(attacker, foe, MOVES.fireball, true);
        this.resolveHit(attacker, foe, result, true);
        this.projectiles.splice(i, 1);
      }
    }
    // Fireballs cancel each other out.
    for (let i = 0; i < this.projectiles.length; i++) {
      for (let j = i + 1; j < this.projectiles.length; j++) {
        if (Math.abs(this.projectiles[i].x - this.projectiles[j].x) < 24) {
          this.burst(this.projectiles[i].x, this.projectiles[i].y, '#ffd23e', 14, 3);
          this.projectiles.splice(j, 1);
          this.projectiles.splice(i, 1);
          i = -1;
          break;
        }
      }
      if (i === -1) break;
    }

    if (this.input.wasPressed('KeyM')) this.sfx.toggleMute();

    // KO check.
    if (this.kala.health <= 0) this.endRound('nara', 'K.O. — Nara takes it');
    else if (this.nara.health <= 0) this.endRound('kala', 'K.O. — Kala takes it');
  }

  resolveHit(attacker, foe, result, isProjectile) {
    const hx = foe.x + attacker.facing * (foe.def.width / 2);
    const hy = foe.y - foe.def.height * 0.55;
    if (result.kind === 'blocked') {
      this.sfx.block();
      this.burst(hx, hy, '#a0dcff', 8, 2.5);
      this.addFloater(hx, hy - 30, `BLOCKED -${result.damage}`, '#a0dcff');
    } else {
      if (result.damage >= 9 || isProjectile) this.sfx.heavyHit(); else this.sfx.punch();
      this.hitstop = isProjectile ? MOVES.fireball.hitstop : (attacker.move === 'sweep' ? MOVES.sweep.hitstop : MOVES.jab.hitstop);
      this.shake = result.damage >= 9 ? 8 : 4;
      this.burst(hx, hy, '#ffd23e', result.damage >= 9 ? 20 : 12, 4);
      this.addFloater(hx, hy - 34, `-${result.damage}`, '#ffffff');
      if (result.knockdown) foe.downUntil = this.frame + 48;
    }
  }

  updateParticles() {
    for (const p of this.particles) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.life--;
    }
    this.particles = this.particles.filter((p) => p.life > 0 && p.y < ARENA.height + 20);
  }

  idlePose() {
    this.kala.state = 'idle';
    this.nara.state = 'idle';
  }

  render() {
    const ctx = this.ctx;
    const shakeX = this.shake > 0 ? (this.rng() - 0.5) * this.shake : 0;
    const shakeY = this.shake > 0 ? (this.rng() - 0.5) * this.shake : 0;
    if (this.shake > 0) this.shake *= 0.85;
    ctx.clearRect(0, 0, ARENA.width, ARENA.height);
    drawStage(ctx, this.frame, shakeX, shakeY);
    drawParticles(ctx, this.particles);
    drawFighter(ctx, this.kala, this.frame);
    drawFighter(ctx, this.nara, this.frame);
    for (const p of this.projectiles) drawProjectile(ctx, p);
    if (this.state !== 'title') drawHud(ctx, this);
    for (const fl of this.floaters) {
      ctx.globalAlpha = Math.max(0, fl.life / fl.maxLife);
      ctx.fillStyle = fl.color;
      ctx.font = 'bold 20px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(fl.text, fl.x, fl.y);
      ctx.globalAlpha = 1;
    }
    if (this.state === 'title') drawTitle(ctx, this.frame);
    if (this.banner) drawBanner(ctx, this.banner);
    if (this.state === 'matchEnd' && this.matchWinner) {
      drawBanner(ctx, [
        { text: `${this.matchWinner === 'kala' ? 'KALA' : 'NARA'} WINS THE MATCH`, big: true, color: '#ffd23e' },
        { text: `Rounds ${this.kala.roundsWon} – ${this.nara.roundsWon} · press R for a rematch`, big: false, color: '#ffffff' },
      ]);
    }
    if (this.state === 'fight' || this.state === 'intro') drawMouseButtons(ctx, this.mouseButtons);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.font = '12px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('EMBER DUEL · an original game · M mute', 12, 712);
  }

  // Staged scenes for screenshots: real renders of the live game, posed by
  // setting the same state the fight itself produces. Never edited images.
  applyShot(name) {
    this.savedWins = { kala: 0, nara: 0 };
    if (name === 'title') {
      this.state = 'title';
      return;
    }
    this.state = 'fight';
    this.banner = null;
    if (name === 'fight') {
      this.kala = makeFighter('kala', 560, 1);
      this.nara = makeFighter('nara', 700, -1);
      this.kala.health = 78; this.nara.health = 64;
      this.kala.meter = 82; this.nara.meter = 45;
      this.kala.roundsWon = 1;
      this.nara.state = 'hurt'; this.nara.flash = 4;
      this.projectiles = [{ x: 780, y: 480, vx: 7.5, owner: 'kala', damage: 12 }];
      this.burst(690, 500, '#ffd23e', 16, 4);
      this.addFloater(700, 440, '-9', '#ffffff');
    } else if (name === 'fireball') {
      this.kala = makeFighter('kala', 420, 1);
      this.nara = makeFighter('nara', 900, -1);
      this.kala.health = 71; this.nara.health = 92;
      this.nara.meter = 100;
      this.nara.overburnUntil = this.frame + 360;
      this.nara.state = 'attack'; this.nara.move = 'fireball'; this.nara.moveFrame = 17;
      this.projectiles = [{ x: 640, y: 470, vx: 7.5, owner: 'nara', damage: 12 }];
      this.kala.state = 'block'; this.kala.blocking = true;
      this.addFloater(900, 400, 'BURN -8 HP', '#ff9d00');
      this.addFloater(640, 430, 'OVERBURN — FREE', '#ff5a1a');
    } else if (name === 'ko') {
      this.kala = makeFighter('kala', 640, 1);
      this.nara = makeFighter('nara', 780, -1);
      this.kala.health = 34; this.nara.health = 0;
      this.kala.roundsWon = 2; this.nara.roundsWon = 0;
      this.nara.state = 'ko';
      this.state = 'matchEnd';
      this.matchWinner = 'kala';
      this.roundNumber = 2;
      this.timerSeconds = 41;
      this.burst(780, 520, '#ffd23e', 24, 5);
    }
  }
}

export function parseQuery() {
  const params = new URLSearchParams(window.location.search);
  return {
    shot: params.get('shot'),
    demo: params.get('demo') === '1',
    seed: Number(params.get('seed') || '1'),
  };
}
