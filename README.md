[![make.fun · lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=lullock)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/zuoyilove/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=lullock)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/zuoyilove/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=lullock)

# Lullock — the bedtime puzzle that dims you to sleep

This repository is my entry for the make.fun bounty
[Lullock](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95):
a slow puzzle that dims you to sleep. One session, no score, no timer, no
fail state, no fast action.

## How it plays

A ring of 8 moon tiles — one per moon phase, shuffled each night — turns
around a moon. Drag the ring (or hold ←/→) to bring the next phase in order,
new moon to last crescent, up to the moonbeam at the top. The tile rests a
beat, then drifts up into the moon and becomes a star around it.

Each settle dims the scene a little more: a dark veil deepens, the generated
WebAudio pad quiets, the cottage window goes dark. Light and sound meters sit
at the bottom-left, with a screen-reader status line throughout.

Settle all 8 phases and the game closes with a 3-breath cue (4s in, 6s out,
the circle swells and falls, a soft tone follows it), then "Goodnight." Any
key starts a new night.

## The program

`game/` is plain browser code (canvas + WebAudio, no assets, no network
references). `main.ts` (Node 22) copies `game/` and `screenshots/` into the
output directory and writes `dossier.json` with the build dossier, using the
kit library in `vendor/makefun-game.ts` (unchanged from the starter).

Run it the way the kit describes:

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots in `screenshots/` are real renders of this code (headless
Chromium, 1280×720, seed 7): the start of a night, six phases settled and
dimmed, and the closing breathing cue.

## License

MIT — see [LICENSE](LICENSE).
