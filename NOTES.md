# Lullock — make.fun entry notes

- Competition: Lullock: the bedtime puzzle that dims you to sleep
  (`u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95`, $2 pot, 1 paid place, free entry)
- Deadline: 2026-11-30 23:00 CST (15:00 UTC)
- Repo: https://github.com/zuoyilove/lullock-bedtime-puzzle
- Commit: d22f5570dc3207a017cb91152c8812174f373f97 (root commit, main)
- Built: 2026-11-30 evening, in this session, from the kit starter shell only — all
  game code written fresh here (no other entry's files copied).

## Quota (checked 2026-11-30 ~20:22 CST, via x-api-key from ~/.makefun/credentials)
- `can_submit: true`, `entries_made: 0`, day cap 5, left 5, hard limit 40 left.
- First attempt with `Authorization: Bearer` returned "sign in required"; the kit CLI
  uses header `x-api-key` and the credential field is `keys["https://make.fun"].key`.

## What the game does
One slow rotating puzzle, one session, no score, no timer, no fail state, no fast action.
A ring of 8 moon tiles (one per moon phase, shuffled per night) turns around a moon.
Drag the ring (or hold ←/→) to bring the next phase in order — new moon to last
crescent, shown in the hint row — up to the moonbeam at the top; it rests there a beat,
then drifts up into the moon and becomes a star around it. Each settle dims the scene
(a dark veil deepens) and quiets the sound (generated WebAudio pad + settle chime,
no audio files), with light/sound meters at bottom-left and the cottage window going
dark. All 8 settled → a 3-breath breathing cue (4s in, 6s out, circle swells/falls,
soft tone follows it) → "Goodnight." Any key starts a new night. Title, play,
breathing, goodnight screens; screen-reader status line throughout.

## Files (one job each)
- `game/index.html` — page shell, canvas, status line
- `game/src/config.js` — tuning numbers + dusk palette
- `game/src/random.js` — seeded RNG + shuffle (seeded nights replay)
- `game/src/ring.js` — ring/tile state, phase order, settle rules
- `game/src/dim.js` — night depth → veil opacity, light/sound levels, star brightness
- `game/src/audio.js` — generated pad, settle chime, breathing tone (WebAudio, no files)
- `game/src/input.js` — pointer drag + arrow keys, capped gentle speed
- `game/src/breath.js` — breathing cue phase machine (3 breaths)
- `game/src/night.js` — the night object + one step (screen transitions)
- `game/src/render.js` — all canvas drawing (sky, moon, beam, ring, hills, cottage, meters, screens)
- `game/src/shots.js` — staged screenshot scenes via autopilot through the real rules
- `game/src/main.js` — boot + fixed-step loop + ?shot handling
- `main.ts` — own hand-in: copies game/ + screenshots/ to /output, writes dossier.json
  with buildDossier from vendor/makefun-game.ts (copied unchanged from starter)
- `vendor/makefun-game.ts` — kit library, unchanged. `LICENSE` — MIT from starter.
  `.makefun/owner.json` — {"wallet": "12Tq77dBJv4oJ4m4Tuapkbm7w7gFop8r5KFpEDVknZqB"}.

## Screenshots (real renders of this code, headless Chromium, 1280×720, seed 7)
- `screenshots/1-start.jpg` (45,495 B) — puzzle near its start, bright, 0 settled
- `screenshots/2-dimmed.jpg` (37,101 B) — 6 of 8 settled, visibly dimmed, meters low
- `screenshots/3-breath.jpg` (32,636 B) — closing breathing cue, "breathe in…", breath 1 of 3
- All ≤256 KiB, long side 1280, short side 720. Taken with
  `?shot=start|dimmed|breath&seed=7` (see shots.json). Title screen also verified
  separately (renders, status line set → no JS errors on boot).

## Verification
- `node --check` on every game/src/*.js: all pass.
- Served with `node serve.ts`, played in headless Chromium: title → play → staged
  dimmed (6 settled) → breath (all 8 settled) all render; the staged shots play the
  real settle rules forward via autopilot, so the full loop is exercised.
- Zero network references in game/ (grep for http(s):// — none; all scripts local,
  no fonts/images/audio files loaded).
- `main.ts` run twice with MAKEFUN_OUTPUT_DIR: dossier.json byte-identical both runs
  (198,856 bytes, under the 1.5 MiB cap). game/: 12 files, 42,711 bytes
  (caps: 993 files / 48 MiB). Dossier covers 3 JPEG screenshots.

## Bundle --dry-run
- Ran 2026-11-30 ~20:5x CST: `node <kit>/cli/makefun.mjs bundle --dry-run
  --repo ~/workspace/makefun/entries/lullock` → exit 0, "dry run: nothing written".
- It found sessions, including this subagent's session
  (`agents/agent-66607d76-c132-483b-985f-d3ca8b9619fb/sessions/66607d76-...jsonl`),
  plus the parent session and other sessions that wrote files this build read from
  outside the repo (memory files etc.) — 18 Muse app sessions in total.
- Gaps the main agent must close when bundling for real (bundle's own "to fix"):
  (a) run-record prompt: the earliest session opens with no user message — pass the
  person's opening words with --prompt-file, --prompt-origin and --prompt-via;
  (b) MCP servers: name them with --mcp or say none with --mcp none;
  (c) agent facts: --harness/--harness-version/--provider/--model/--effort
  (provider must be a plain lowercase name; model id e.g. muse-spark-1.3).
- Usage rows: "0 usage rows attached to the bundle's 18 Muse app sessions" — the
  main agent must attach them with --muse-usage (SELECT from muse.db per bundle
  --help), including this subagent's row, which is written only once this run ends.
- Warning noted: repo had uncommitted changes at dry-run time (this NOTES.md, added
  after the first commit) — committed in the follow-up commit below.
