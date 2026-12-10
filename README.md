# Terrace of the Golden Mill

[![make.fun · best-farming-game-20261210-0800](https://make.fun/badge/best-farming-game-20261210-0800.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![rank](https://make.fun/badge/best-farming-game-20261210-0800/Past-Tang/golden-mill-terrace/rank.svg)](https://make.fun/bounty/best-farming-game-20261210-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![reward](https://make.fun/badge/best-farming-game-20261210-0800/Past-Tang/golden-mill-terrace/reward.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)

A warm, sunlit Mediterranean terraced farming game built in zero-dependency HTML5 Canvas and WebAudio. Tend terraced hillside beds under a turning limestone windmill, cultivate six distinct multi-stage crops across a 12-day seasonal calendar, care for speckled hens and woolly sheep in your fenced pasture, unlock the East Vineyard Terrace and upgraded tools, and tally each sunset's haul in the Harvest Ledger.

## Gameplay Highlights

- **Hand-Painted 2.5D Mediterranean Art & 3 Seasons**: Offscreen procedural gouache grass, interlocking mossy flagstones, scalloped Roman terracotta roof tiles, continuous connected dark soil furrows, volumetric sunlit god-rays, and distinct **Spring** (almond blossoms), **Summer** (sunflowers & golden rays), and **Autumn** (crimson maples & swirling leaves) palettes plus dynamic rain streaks and puddle ripples.
- **Six Distinct Multi-Stage Crops**: `Sun Wheat` (fast 2-day cash), `Crimson Tomato` (4 days, regrows every 2 days), `Valley Lavender` (3 days, market favorite), `Honey Melon` (5 days, high payout), `Saffron Crocus` (4 days, luxury blossom), and `Amber Pumpkin` (6 days, festival giant), each rendered across four unmistakable botanical growth stages.
- **Interactive Artisan Crafting & Automation**: Harvest `Golden Honey` from **Cedar Beehives** surrounded by orbiting honeybees, simmer harvested crops into high-value `Artisan Preserves` in the steaming **Stone Preserves Mill** copper cauldron beside the turning waterwheel, and install **Brass Aqueduct Sprinklers** to auto-irrigate 3×3 beds every morning.
- **Tactile Aimed Tools & Living Pasture**: Upgrade to the 3×1 **Copper Watering Can**, 3×3 **Gilded Scythe**, and 2×-yield **East Vineyard Terrace**; pet and tend **Speckled Hens** (`Fresh Egg`) and **Woolly Sheep** (`Golden Fleece`) with heart and feather bursts.
- **12-Day Season Calendar & Twilight Ledger**: Plan plantings around Rain Days (automatic watering), +40% Market Boom Days, and the Day 12 Harvest Festival (2× payout), wrapping up each dusk in a lantern-lit **Twilight Harvest Ledger**.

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
