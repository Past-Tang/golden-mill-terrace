# Terrace of the Golden Mill — 3D Sunlit Valley

[![make.fun · best-farming-game-20261210-0800](https://make.fun/badge/best-farming-game-20261210-0800.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![rank](https://make.fun/badge/best-farming-game-20261210-0800/Past-Tang/golden-mill-terrace/rank.svg)](https://make.fun/bounty/best-farming-game-20261210-0800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)
[![reward](https://make.fun/badge/best-farming-game-20261210-0800/Past-Tang/golden-mill-terrace/reward.svg)](https://make.fun/bounty/best-farming-game-20261210-0800?utm_source=github&utm_medium=readme&utm_campaign=best-farming-game-20261210-0800)

An offline-first **3D Three.js sunlit Mediterranean terraced farming game** with procedural hand-painted canvas textures, soft directional shadows, dynamic weather & twilight lighting, four working artisan craft stations, autonomous pasture livestock, village patron orders, and a 14-day seasonal harvest calendar.

## Features

- **3-Tier 3D Sunlit Terraced Valley**: 36 independent raised soil plots across three limestone-walled elevation tiers (`Lower Meadow`, `Middle Sunlit`, and unlockable `Upper Mill Terrace`), paired with a turning stone windmill, flowing turquoise mountain creek with turning waterwheel & cedar aqueduct, terracotta-roofed farmhouse with glowing windows, glass greenhouse, and market shipping wharf.
- **8 Original Multi-Stage 3D Crops**: `Golden Sunwheat`, `Crimson Heirloom Tomato`, `Royal Lavender`, `Amber Honey-Squash`, `Frost Berry`, `Saffron Crocus`, `Moon-Turnip`, and `Terraced Olive` — each sculpted across four unmistakable 3D stages (`Seeded` → `Sprout` → `Flowering` → `Gleaming Ripe`) with wind sway and harvest sparkles.
- **4 Working Artisan Workshops**: Mill `Artisan Flour` at the **Stone Windmill**, simmer `Spiced Preserves` in the steaming **Copper Preserves Kettle**, collect `Golden Honey` from the bee-orbited **Cedar Apiary**, and weave `Valley Cloth` at the **Timber Loom**.
- **Autonomous 3D Pasture Livestock**: Tend and collect produce from grazing **Merino Sheep** (`Merino Wool`), **Speckled Hens** (`Farm Egg`), and **Alpine Dairy Cows** (`Alpine Milk`) inside the split-rail meadow pasture.
- **14-Day Seasonal Calendar, Upgrades & Harvest Festival**: Plan plantings around Spring, Summer, and Autumn rain days, market booms, **Village Patron Orders**, 7 homestead upgrades, and the lantern-lit **Day 14 Harvest Festival Ledger**.

## Controls

- `WASD` / `Arrow Keys`: Move the 3D farmer across terraces and stairs
- `Left Click` / `Space`: Aim & swing tool (Raycaster targets exact plot, workshop, animal, or shipping wharf)
- `Right Drag` / `Mouse Wheel`: Gentle diorama orbit & zoom
- `1`–`6`: Select Hoe, Copper Watering Can, Gilded Scythe, Seed Satchel (`Q` cycles seeds), Farm Hand, or Dusk Bell
- `E`: Context interact with nearby workshop, livestock, or wharf
- `Tab`: Open **Valley Almanac & Upgrades** (14-Day Calendar, Seed Exchange, Upgrades)
- `O`: Toggle **Village Patron Orders** board
- `R`: Ring Dusk Bell to tally the Day-End Harvest Ledger
- `M`: Toggle Web Audio procedural pastoral sound

## Running Locally

Requires Node.js 22+ (zero build step, zero network requests at runtime; Three.js r170 is vendored offline under `game/vendor/three.module.min.js`):

```bash
node serve.ts
```

Then open `http://localhost:8080`.

To package the entry and build `dossier.json`:

```bash
MAKEFUN_OUTPUT_DIR=./out node main.ts
```
