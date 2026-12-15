[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/canbejo/twin-atlas/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/canbejo/twin-atlas/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Built for [make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

# THE TWIN ATLAS

**Mark a Shift, Wake the Echo, Read the Next Clue.**

*The Twin Atlas* is an offline, procedural HTML5 Canvas spot-the-difference game styled after an antique cartographer's folio. Inspect side-by-side survey plates (**ORIGINAL** vs **SHIFTED COPY**) across 8 richly illustrated rooms to locate 56 authored anomalies before the expedition clock runs down.

## Core Mechanic: The Echo Lens

1. **MARK A SHIFT** — Click or mark any discrepancy on either survey plate; coral survey rings lock onto both panels.
2. **THE ECHO LENS RINGS AND CHARGES** — An expanding teal echo wave radiates from the found marker and sends a dotted sighting arc to the HUD, building your combo charge.
3. **THE NEXT CLUE SIGIL LIGHTS (+5s)** — You earn `+5s` on the clock and the Clue Sigil illuminates the **difference type** of your next target. Reaching **Combo x3** also reveals its **quadrant arc** (NW, NE, SW, SE).

## Rules & Scoring

- **8 Rooms × 7 Authored Differences = 56 Differences** across 5 fair, clearly readable types:
  - **Vanished** — an object present on the Original plate is missing on the Shifted Copy.
  - **Recolored** — a distinct prop changes hue/material between plates.
  - **Moved** — an object shifts position (marking either its original or shifted location counts).
  - **Resized / Rotated** — an object noticeably changes scale or orientation.
  - **Count Changed** — grouped items gain or lose members.
- **Timer & Penalties**: Each expedition starts at `150s`. Every find grants `+5s` and scales your score with combo streaks (`200 + combo × 75 + time bonus`). Wrong clicks cost `-3s` and reset your combo streak.
- **Hint Tokens**: 3 compass tokens per room pulse the target's quadrant without spoiling the exact spot.
- **2× Magnifier**: Hold the mouse button or toggle `G` to inspect fine cartographic details through a brass optical loupe.
- **Stars & Campaign**: Earn 1–3 stars per room based on remaining time and accuracy. Campaign unlocks, star ratings, and best scores persist in `localStorage`.

## Rooms (8 Plates, 56 Differences)

1. **Observatory Dome** — 7 differences
2. **Greenhouse Vault** — 7 differences
3. **Clockmaker's Bench** — 7 differences
4. **Cartographer's Studio** — 7 differences
5. **Train Conductor's Cabin** — 7 differences
6. **Baker's Dawn Counter** — 7 differences
7. **Aquarium Gallery** — 7 differences
8. **Rooftop Garden** — 7 differences

## Controls

| Action | Mouse | Keyboard |
| --- | --- | --- |
| Move Crosshair | Move pointer | `Arrow Keys` / `WASD` |
| Mark Difference | Left Click | `Enter` / `Space` |
| Switch Active Panel | Hover panel | `Tab` |
| 2× Optical Magnifier | Hold Left / Right Button | `G` (toggle) |
| Quadrant Hint Token | Click Hint button | `H` |
| Pause / Resume | Click Pause button | `P` / `Esc` |
| Restart Room | Click Restart (in modal) | `R` |
| Mute WebAudio | Click Sound button | `M` |

## Running Locally

```bash
node serve.ts
# Open http://localhost:8080
```

Build the submission dossier locally:

```bash
MAKEFUN_OUTPUT_DIR=/tmp/out-spot node main.ts
```

Deterministic screenshot presets:
- `?shot=play&seed=7` — Observatory Dome mid-action (cover)
- `?shot=atlas&seed=7` — 8-room Atlas Map selector
- `?shot=greenhouse&seed=7` — Greenhouse Vault mid-action
- `?shot=start&seed=7` — Title screen & causal diagram
