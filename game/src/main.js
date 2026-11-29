// Ember Duel — main.js
// One clear job: boot the game — canvas, input, sound, the 60fps loop —
// and hand the staged screenshot scenes to the match object.

import { ARENA } from './config.js';
import { SoundBank } from './audio.js';
import { Input } from './input.js';
import { EmberDuel, parseQuery } from './game.js';

const canvas = document.getElementById('game');
canvas.width = ARENA.width;
canvas.height = ARENA.height;

const sfx = new SoundBank();
const input = new Input(canvas);
input.onFirstGesture = () => sfx.unlock();

const duel = new EmberDuel(canvas, input, sfx);
const query = parseQuery();
duel.demo = query.demo;
if (query.shot) duel.applyShot(query.shot);
if (query.demo) duel.startMatch();

let lastTime = 0;
function frame(time) {
  const elapsed = time - lastTime;
  lastTime = time;
  // Fixed 60fps steps keep the fight identical on every machine.
  const steps = Math.min(3, Math.max(1, Math.round(elapsed / 16.667) || 1));
  for (let i = 0; i < steps; i++) duel.update();
  duel.render();
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
