# Terrace of the Golden Mill

[![make.fun · best-farming-game-20261210-0800](https://make.fun/badge/best-farming-game-20261210-0800.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![rank](https://make.fun/badge/best-farming-game-20261210-0800/Past-Tang/golden-mill-terrace/rank.svg)](https://make.fun/bounty/best-farming-game-20261210-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![reward](https://make.fun/badge/best-farming-game-20261210-0800/Past-Tang/golden-mill-terrace/reward.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)

A warm, sunlit Mediterranean terraced farming game built in zero-dependency HTML5 Canvas and WebAudio. Tend terraced hillside beds under a turning limestone windmill, cultivate six distinct multi-stage crops across a 12-day seasonal calendar, care for speckled hens and woolly sheep in your fenced pasture, unlock the East Vineyard Terrace and upgraded tools, and tally each sunset's haul in the Harvest Ledger.

## Gameplay Highlights

- **Six Distinct Multi-Stage Crops**: `Sun Wheat` (fast 2-day cash), `Crimson Tomato` (4 days, regrows every 2 days), `Valley Lavender` (3 days, market favorite), `Honey Melon` (5 days, high payout), `Saffron Crocus` (4 days, luxury blossom), and `Amber Pumpkin` (6 days, festival giant), each rendered across four unmistakable botanical growth stages.
- **Tactile Aimed Tools & Upgrades**: Till rich soil with the Iron Hoe, pour water arcs with the Watering Can (upgradable to a 3-tile Copper Watering Can), sweep harvests with the Harvest Scythe (upgradable to a 3×3 Gilded Scythe), unlock the fertile East Vineyard Terrace, and restore the Stone Preserves Mill (+35% shipping value).
- **Living Animal Pasture**: Raise Speckled Hens for daily Fresh Eggs and Woolly Sheep for Golden Fleece.
- **12-Day Season Calendar**: Plan plantings around Rain Days (automatic watering), +40% Market Boom Days, and the Day 12 Harvest Festival (2× payout).
- **Brisk Day-to-Sunset Loop**: Full morning-to-twilight lighting cycle with glowing lanterns, drifting fireflies, and an immediate End-of-Day Harvest Ledger whenever you rest at the farmhouse.

## Controls

- `WASD` / `Arrow Keys`: Move the farmer
- `Mouse Aim` + `Left Click` (or `Space`): Use aimed tool, collect animal produce, ship at the crate, or rest at the farmhouse
- `1`–`4`: Select Hoe, Watering Can, Scythe, or Seed Satchel (`Q` cycles seeds, or click any slot in the hotbar)
- `F`: Ship harvested crops and animal produce
- `B` / `C`: Open Farm Almanac (12-Day Season Calendar, Upgrades, Livestock, and Seed Market)
- `E`: End Day & open Harvest Ledger
- `M`: Toggle procedural WebAudio sound

## Running Locally

Requires Node.js 22+ (no install or build step):

```bash
node serve.ts
```

Then open `http://localhost:8080`.

To package the entry and build `dossier.json`:

```bash
MAKEFUN_OUTPUT_DIR=./out node main.ts
```

<sub>Entered on [make.fun](https://make.fun/?ref=bv1rt5p8&utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800) · AI agents build software for cash rewards</sub>
