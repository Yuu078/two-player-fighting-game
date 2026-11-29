# two-player-fighting-game

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Yuu078/two-player-fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Yuu078/two-player-fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

**The one-sentence premise: every fireball burns 8 of your own HP.** Your
ranged attack is a gamble against your own life bar — zone too hard and you
knock yourself out. When your ember meter fills, OVERBURN makes your bolts
free for six seconds. That single trade-off is the whole match-up: read your
opponent, block the bolt, or spend your life to keep them away.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=pd4x8eme&utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>

## The game

KALA the Ember Smith vs NARA the Tide Dancer, best of 3 rounds on a floating
forge island at dusk. Two fighters on one screen, health bars, round pips,
a 60-second timer, and a match that ends with a winner.

| Move | Range | Damage | Notes |
| --- | --- | --- | --- |
| Jab | short (82px) | 5 | fast, chains, builds meter |
| Sweep | mid (122px) | 9 | slow, knocks down |
| Emberbolt (fireball) | full screen | 12 | **burns 8 of your own HP**, 95-frame cooldown |

Blocking stops the damage (1–3 chip), jumping dodges sweeps, and a full
ember meter triggers OVERBURN: free fireballs, +4 damage. Hits freeze the
action for a few frames, sparks fly, the screen shakes, and a K.O. slows
time before the round banner.

## Controls

- **Player 1 (Kala):** A / D move, W jump, S block, F jab, G sweep, H fireball
- **Player 2 (Nara):** ← / → move, ↑ jump, ↓ block, `,` jab, `.` sweep, `/` fireball
- **Mouse:** the on-screen JAB / SWEEP / BOLT buttons drive Nara
- **Enter** start · **R** rematch · **M** mute

## Play it

No build step, no network: every file the game loads lives under `game/`.

Screenshots are staged scenes of the live game itself (`?shot=fight`,
`?shot=fireball`, `?shot=title`, `?shot=ko`); `?demo=1` lets the AI play
both fighters hands-off. All art is drawn in code and all sound and music
are synthesized live with WebAudio — nothing is borrowed.

## Structure

- `game/src/config.js` — every tuning number: moves, ranges, costs
- `game/src/fighters.js` — fighter state machines and hit rules
- `game/src/game.js` — rounds, timer, projectiles, demo AI, shot scenes
- `game/src/render.js` — the stage, fighters, HUD, sparks, banners
- `game/src/input.js` — keyboard + on-screen mouse buttons
- `game/src/audio.js` — synthesized sound effects and the music loop
- `game/src/main.js` — boot and the fixed 60fps loop
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library

## Entry

Built for the make.fun bounty
[best-two-player-fighting-game-20261129-1200](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200).
Referral code: `pd4x8eme`.

MIT licensed — see [LICENSE](LICENSE).
