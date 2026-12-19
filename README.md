# SKYPOST · 夜航邮差

[![make.fun flight game](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/1906582963-ops/skypost/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/1906582963-ops/skypost/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

Trade height for speed. Fly a folded mail glider across five routes, collect 15 stamps and bring the last letter home before time runs out.

![Chasing a stamp over the harbor](screenshots/01-cover-mist-harbor.jpg)

## Take off

Use Node.js 22.18 or newer. Run `node serve.ts` and open http://localhost:8080/ in a desktop browser. The game needs no build, package install, remote assets or external services. All terrain, instruments, weather and aircraft are drawn on Canvas. The engine hum and postal chimes use Web Audio.

- Press **Enter** or tap to launch, advance and open the final logbook.
- Use **WASD** or the **arrow keys** to climb, descend and bank. With a mouse or touch, drag from where you pressed. Let go to level out.
- Hold **Space** or press and hold still to dive for speed. Release for a short pull-up. Start a turn early when ice builds up.
- **P** or **Esc** pauses. Touch the top instrument strip to pause on mobile. **R** restarts the current route. **M** toggles sound.

Follow the dotted approach through three stamp rings in order, then fly through the mailbox hoop over the runway. The progress rail shows each gate and the distance to the next one. Miss a hoop and you circle back while the clock keeps running. Terrain, rock spires and lightning each cost one hull point. After losing all three, retry that route.

## Five deliveries

| Route | Flight plan | Par |
| --- | --- | --- |
| I · Mist Harbor 晨雾港湾 | Learn to steer between the harbor lights. Save altitude for the third stamp. | 34 s |
| II · Thermal Canyon 热气流峡谷 | Ride gold updrafts through high gates and turn between paired mesas. | 33 s |
| III · Storm Front 雷暴云层 | Watch the moving rain. Yellow boundaries flash before a bolt hits. Rain slows the glider and pulls it down. | 33 s |
| IV · Frost Steppe 逆风雪原 | Headwinds cut airspeed. Frost dulls steering until amber currents thaw the wings. | 38 s |
| V · Starlight Mail 星夜邮路 | Clear the storm, then choose lift on the left or a low approach through the headwind on the right. Reach the mailbox within 36 seconds. | 32 s |

Each signed delivery earns **S** for a clean run at or below par, **A** for finishing with at least two hull points less than nine seconds over par, or **B** otherwise. The best letter for each route stays in local storage when available. In the logbook S, A and B earn 2, 1 and 0 points. Ten points earns S overall, five to nine A, and fewer than five B.

## Reproduce a flight

Append `?seed=42` to vary obstacle and ring placement. The default seed is 1. The five deterministic photo URLs `?shot=1&seed=1` through `?shot=5&seed=1` freeze the normal renderer after a control-only pilot flies to the capture point. Reload without the shot parameter to play. The four submitted views are listed in shots.json.

Chrome and Playwright Core are only needed for browser verification. From the repository root run

```sh
npm install --no-save --ignore-scripts playwright-core@1.66.0
node verify.mjs
```

The verifier serves the game on loopback, rejects unexpected requests, checks controls and flies all five routes twice. Use `node verify.mjs --capture` to refresh the four JPEGs and write a fifth snow preview beside the repository.

For the competition output, set `MAKEFUN_OUTPUT_DIR` to a fresh directory and run `node main.ts`. On PowerShell use

```powershell
$env:MAKEFUN_OUTPUT_DIR = 'out'
node main.ts
```

This copies game/ and screenshots/ into out/ and writes dossier.json using the unmodified make.fun vendor library. License MIT.
