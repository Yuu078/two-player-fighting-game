// Ember Duel — render.js
// One clear job: everything the eye sees — the forge-island stage, the two
// fighters with distinct silhouettes, the HUD, sparks, and the banners.
// All art is drawn with canvas shapes in this file. Nothing is an image.

import { ARENA, COMBAT, MOVES } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawStage(ctx, frame, shakeX, shakeY) {
  ctx.save();
  ctx.translate(shakeX, shakeY);
  // Dusk sky.
  const sky = ctx.createLinearGradient(0, 0, 0, ARENA.height);
  sky.addColorStop(0, '#1a1033');
  sky.addColorStop(0.45, '#4b2358');
  sky.addColorStop(0.75, '#8a3b2e');
  sky.addColorStop(1, '#2a160f');
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, ARENA.width + 40, ARENA.height + 40);
  // Low sun and far forge chimneys.
  ctx.fillStyle = '#ffb347';
  ctx.beginPath(); ctx.arc(1060, 190, 64, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,179,71,0.18)';
  ctx.beginPath(); ctx.arc(1060, 190, 110, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#241428';
  ctx.fillRect(120, 300, 60, 308);
  ctx.fillRect(210, 340, 44, 268);
  ctx.fillRect(1120, 320, 54, 288);
  ctx.fillStyle = '#ff7a1a';
  ctx.fillRect(138, 292, 24, 10); ctx.fillRect(224, 332, 16, 10); ctx.fillRect(1136, 312, 22, 10);
  // Hanging lanterns.
  for (let i = 0; i < 5; i++) {
    const lx = 300 + i * 170;
    const sway = Math.sin(frame * 0.02 + i * 1.7) * 6;
    ctx.strokeStyle = '#120a1e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx + sway, 96); ctx.stroke();
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.arc(lx + sway, 112, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,210,62,0.22)';
    ctx.beginPath(); ctx.arc(lx + sway, 112, 30, 0, Math.PI * 2); ctx.fill();
  }
  // The floating forge island: stone top, glowing under-crust, chains.
  ctx.fillStyle = '#3a2b3f';
  ctx.beginPath();
  ctx.moveTo(20, ARENA.groundY); ctx.lineTo(1260, ARENA.groundY);
  ctx.lineTo(1180, 690); ctx.lineTo(100, 690); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d4356';
  ctx.fillRect(20, ARENA.groundY, 1240, 12);
  ctx.fillStyle = '#ff7a1a';
  ctx.fillRect(20, ARENA.groundY + 12, 1240, 4);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const cx = 90 + i * 135;
    ctx.beginPath(); ctx.moveTo(cx, ARENA.groundY + 16); ctx.lineTo(cx + 26, 690); ctx.stroke();
  }
  // Anvil at the left edge, quench barrel at the right.
  ctx.fillStyle = '#221a2e';
  ctx.fillRect(88, ARENA.groundY - 46, 74, 46);
  ctx.fillRect(78, ARENA.groundY - 58, 94, 14);
  ctx.fillStyle = '#ff7a1a'; ctx.fillRect(96, ARENA.groundY - 62, 58, 4);
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(1150, ARENA.groundY - 52, 52, 52);
  ctx.fillStyle = '#19c2b8'; ctx.fillRect(1150, ARENA.groundY - 52, 52, 8);
  ctx.restore();
}

export function drawFighter(ctx, f, frame) {
  const def = f.def;
  const flash = f.flash > 0;
  const overburn = f.overburnUntil > 0;
  const x = f.x;
  const ground = f.y;
  const h = def.height;
  const bob = f.state === 'idle' ? Math.sin(frame * 0.08 + (f.defId === 'nara' ? 2 : 0)) * 3 : 0;
  const walkSwing = f.state === 'walk' ? Math.sin(f.walkPhase) * 10 : 0;
  const dir = f.facing;
  ctx.save();
  ctx.translate(x, ground - bob * 0.2);
  if (f.state === 'ko') ctx.rotate(dir * 1.35);
  if (f.state === 'down') ctx.rotate(dir * 1.45);
  if (flash) ctx.filter = 'brightness(2.2)';
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 4, def.width * 0.62, 9, 0, 0, Math.PI * 2); ctx.fill();
  // Overburn aura.
  if (overburn) {
    ctx.fillStyle = 'rgba(255,122,26,0.25)';
    ctx.beginPath(); ctx.arc(0, -h / 2, h * 0.62, 0, Math.PI * 2); ctx.fill();
  }
  const body = flash ? '#ffffff' : def.color;
  const dark = def.dark;
  if (f.defId === 'kala') {
    // Kala: bulky smith, wide shoulders, hammer-fist, ember beard.
    ctx.fillStyle = dark; ctx.fillRect(-26, -h + 26, 52, h - 26); // torso
    ctx.fillStyle = body; ctx.fillRect(-30, -h + 30, 60, 62); // chest plate
    ctx.fillStyle = def.accent; ctx.fillRect(-30, -h + 30, 60, 8);
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(0, -h + 8, 21, 0, Math.PI * 2); ctx.fill(); // head
    ctx.fillStyle = '#2a160f'; ctx.fillRect(-21, -h - 4, 42, 12); // hair
    ctx.fillStyle = '#ffd23e'; ctx.fillRect(dir * 4 - 4, -h + 4, 8, 4); // eye
    ctx.fillStyle = '#ff5a1a'; ctx.fillRect(-12, -h + 18, 24, 10); // beard embers
    // Arms: front arm reaches with the attack.
    const reach = attackReach(f);
    ctx.fillStyle = body;
    ctx.fillRect(dir * 18, -h + 44, dir * (26 + reach), 15);
    ctx.fillStyle = dark;
    ctx.fillRect(dir * -30, -h + 46, 16, 13); // back arm
    // Legs.
    ctx.fillStyle = dark;
    ctx.fillRect(-22, -26, 18, 26 + walkSwing * 0.3);
    ctx.fillRect(6, -26, 18, 26 - walkSwing * 0.3);
  } else {
    // Nara: slender dancer, flowing scarf, tide-blue wrap.
    const sway = Math.sin(frame * 0.06) * 5;
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(-14, -h + 40); ctx.lineTo(14, -h + 40); ctx.lineTo(8, 0); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = def.accent;
    ctx.beginPath(); ctx.moveTo(-14, -h + 40); ctx.lineTo(-30 - sway, -h + 66); ctx.lineTo(-22, -h + 78); ctx.lineTo(-10, -h + 52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = body; ctx.beginPath(); ctx.arc(0, -h + 22, 17, 0, Math.PI * 2); ctx.fill(); // head
    ctx.fillStyle = '#0a2e2b'; ctx.beginPath(); ctx.arc(-dir * 4, -h + 16, 18, Math.PI, Math.PI * 2); ctx.fill(); // hair
    ctx.fillStyle = '#ffffff'; ctx.fillRect(dir * 5 - 3, -h + 18, 7, 3); // eye
    const reach = attackReach(f);
    ctx.strokeStyle = body; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(dir * 10, -h + 48); ctx.lineTo(dir * (34 + reach), -h + 40 - reach * 0.12); ctx.stroke();
    ctx.strokeStyle = def.accent; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(dir * -8, -h + 50); ctx.lineTo(dir * -26, -h + 62); ctx.stroke();
    ctx.strokeStyle = dark; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(-12 + walkSwing, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -6); ctx.lineTo(12 - walkSwing, 0); ctx.stroke();
  }
  // Block shield.
  if (f.state === 'block' || f.blocking) {
    ctx.strokeStyle = 'rgba(190,230,255,0.95)';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(dir * (def.width / 2 + 6), -h / 2, 38, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.fillStyle = 'rgba(160,220,255,0.30)';
    ctx.beginPath(); ctx.arc(dir * (def.width / 2 + 6), -h / 2, 38, -Math.PI / 2, Math.PI / 2); ctx.fill();
  }
  ctx.restore();
  ctx.filter = 'none';
}

function attackReach(f) {
  if (f.state !== 'attack') return 0;
  const move = MOVES[f.move];
  const progress = Math.min(1, f.moveFrame / Math.max(1, move.startup));
  if (f.moveFrame >= move.startup + move.active) return 0;
  return progress * (f.move === 'jab' ? 26 : f.move === 'sweep' ? 46 : 20);
}

export function drawProjectile(ctx, p) {
  const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 22);
  grad.addColorStop(0, '#fff6c9');
  grad.addColorStop(0.4, '#ff7a1a');
  grad.addColorStop(1, 'rgba(255,60,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(p.x, p.y, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,122,26,0.5)';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(p.x - p.vx * 4, p.y); ctx.lineTo(p.x, p.y); ctx.stroke();
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawHud(ctx, game) {
  const { kala, nara } = game;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  // Health bars.
  drawHealthBar(ctx, 60, 26, 460, 26, kala, false);
  drawHealthBar(ctx, 760, 26, 460, 26, nara, true);
  // Names + round pips.
  ctx.font = 'bold 20px Verdana, sans-serif';
  ctx.fillStyle = '#ffd23e';
  ctx.textAlign = 'left';
  ctx.fillText('KALA · the Ember Smith', 60, 72);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9ff5ef';
  ctx.fillText('NARA · the Tide Dancer', 1220, 72);
  drawPips(ctx, 60, 92, kala.roundsWon, '#ffd23e');
  drawPips(ctx, 1220, 92, nara.roundsWon, '#9ff5ef', true);
  // Timer + round label.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px Verdana, sans-serif';
  ctx.fillText(String(Math.max(0, Math.ceil(game.timerSeconds))), 640, 42);
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.fillStyle = '#ffb347';
  ctx.fillText(`ROUND ${game.roundNumber}`, 640, 74);
  // Ember meters with the burn rule written on them.
  drawMeter(ctx, 60, 108, 300, 12, kala, false);
  drawMeter(ctx, 920, 108, 300, 12, nara, true);
  ctx.font = '13px Verdana, sans-serif';
  ctx.fillStyle = '#ffcf99';
  ctx.textAlign = 'left';
  ctx.fillText('EMBER: fireball burns 8 HP · full meter = OVERBURN (free bolts)', 60, 132);
  ctx.restore();
}

function drawHealthBar(ctx, x, y, w, h, f, flip) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, x - 3, y - 3, w + 6, h + 6, 6); ctx.fill();
  const ratio = Math.max(0, f.health / COMBAT.maxHealth);
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, '#ffe259');
  grad.addColorStop(1, f.health > 30 ? '#ff7a1a' : '#e5382e');
  ctx.fillStyle = grad;
  if (flip) {
    ctx.fillRect(x + w * (1 - ratio), y, w * ratio, h);
  } else {
    ctx.fillRect(x, y, w * ratio, h);
  }
  if (f.health <= 30) {
    ctx.fillStyle = ratio > 0 && Math.floor(Date.now() / 300) % 2 === 0 ? '#ffffff' : '#e5382e';
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LOW', x + w / 2, y + h / 2);
  }
}

function drawPips(ctx, x, y, won, color, right = false) {
  for (let i = 0; i < ARENA.roundsToWin; i++) {
    ctx.fillStyle = i < won ? color : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(right ? x - i * 24 : x + i * 24, y, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMeter(ctx, x, y, w, h, f, right) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(ctx, x - 2, y - 2, w + 4, h + 4, 5); ctx.fill();
  const ratio = f.meter / COMBAT.meterFull;
  const overburn = f.overburnUntil > 0;
  ctx.fillStyle = overburn ? '#ff5a1a' : '#ff9d00';
  const fillW = w * ratio;
  if (right) ctx.fillRect(x + w - fillW, y, fillW, h);
  else ctx.fillRect(x, y, fillW, h);
  if (overburn) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OVERBURN — BOLTS ARE FREE', x + w / 2, y + h / 2);
  }
}

export function drawBanner(ctx, lines) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(10,5,20,0.55)';
  ctx.fillRect(0, 250, ARENA.width, 190);
  let y = 296;
  for (const line of lines) {
    ctx.font = line.big ? 'bold 64px Verdana, sans-serif' : 'bold 24px Verdana, sans-serif';
    ctx.fillStyle = line.color || '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 12;
    ctx.fillText(line.text, 640, y);
    y += line.big ? 74 : 36;
  }
  ctx.restore();
}

export function drawTitle(ctx, frame) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10,5,20,0.62)';
  ctx.fillRect(0, 120, ARENA.width, 420);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 84px Verdana, sans-serif';
  ctx.fillText('EMBER DUEL', 640, 210);
  ctx.fillStyle = '#ff7a1a';
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.fillText('Every fireball burns 8 of your own HP.', 640, 268);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px Verdana, sans-serif';
  ctx.fillText('KALA the Ember Smith  vs  NARA the Tide Dancer — best of 3 rounds', 640, 312);
  ctx.font = '17px Verdana, sans-serif';
  ctx.fillStyle = '#cfe8ff';
  ctx.fillText('P1  A D move · W jump · S block · F jab · G sweep · H fireball (burns 8 HP)', 640, 356);
  ctx.fillText('P2  ← → move · ↑ jump · ↓ block · , jab · . sweep · / fireball (burns 8 HP)', 640, 384);
  ctx.fillText('Mouse: on-screen buttons drive Nara · M mute · Enter start', 640, 412);
  const pulse = 0.55 + Math.sin(frame * 0.07) * 0.45;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 26px Verdana, sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO FIGHT', 640, 470);
  ctx.restore();
}

export function drawMouseButtons(ctx, buttons) {
  for (const b of buttons) {
    ctx.fillStyle = 'rgba(10,5,20,0.6)';
    roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.strokeStyle = b.color; ctx.lineWidth = 2;
    roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2);
  }
}
