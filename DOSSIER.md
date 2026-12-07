# Dossier — Mira and the Lantern of Tides

A point-and-click adventure for make.fun's "Make the best point and click
game" bounty. One stormy night, the great lamp is dark and a ship is out on
the water. You are Mira, the lighthouse keeper's granddaughter, and you have
to light the lamp before the ship finds the rocks.

## How to run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Click or press Enter
to begin; press R to play again. The game is plain static files under
`game/` — no build step, no library, no network request while playing. All
art is painted on canvas; all sound is synthesized with WebAudio.

`main.ts` (Node 22+, standard library only) hands the entry in: it copies
`game/` and `screenshots/` into `/output` (or `MAKEFUN_OUTPUT_DIR`) and
writes `/output/dossier.json` with the vendored make.fun library.

## Hotspots and the winning path

Four hotspots, each outlined with a pulsing dashed ring while it can be
used; hovering one names it beside the cursor. Clicking a hotspot makes
Mira walk over and use it.

1. **The old rug** (floor, left) — click once to lift it and reveal the
   brass key; click again to take the key. The key lands in the inventory
   strip.
2. **Sable the cat** (on the windowsill) — talks. The cat remembers: its
   first line warns the lamp drinks oil and its hatch is locked; with the
   key it points at the oil can behind the blue jar; with the oil it urges
   Mira to light the lamp; after the win it calls her a keeper.
3. **The oil can** (shelf, top right) — click to take it. The oil can lands
   in the inventory strip as the second of exactly two objects.
4. **The great lamp** (centre) — click it without the key and Mira finds
   the hatch locked; with the key but no oil she finds it bone dry; with
   both, the lamp lights, the beam sweeps out over the water, and the win
   screen shows the time and the click count. Press R to play again.

The inventory strip (top left) holds exactly two slots: the brass key and
the oil can, in pickup order. The dialogue bar at the bottom shows one
line at a time, spoken by Mira or Sable.

## Files

- `game/index.html` — the page; `game/src/boot.js` boots the loop.
- `game/src/settings.js` — scene size, palette, hotspot layout, tuning.
- `game/src/state.js` — game state, walking, dialogue timing, inventory.
- `game/src/lines.js` — every dialogue line, including the cat's memory.
- `game/src/controls.js` — mouse and keyboard input, hotspot actions.
- `game/src/paint.js` — all canvas painting: room, storm, Mira, Sable.
- `game/src/sfx.js` — WebAudio blips, no audio files.
- `game/src/seed.js` — seeded rain so scenes render the same every run.
- `game/src/scenes.js` — `?shot=` autopilot for the screenshots.
- `main.ts` — hand-in: copies the game and writes `dossier.json`.
- `serve.ts` — tiny static server for local play.
- `screenshots/` — four real renders of the game (see below).
- `vendor/makefun-game.ts` — the kit's vendored library, unmodified.

## Verification

Verified 2026-12-07 ~07:37 WIB by a headless-Chrome play-test
(`shoot.mjs`, real mouse clicks and keyboard presses) and a double run of
`main.ts` after the from-scratch rewrite of the five game modules. All points passed:

1. Remote HEAD matches the local commit after push — see the commit sha in
   the build report (`git ls-remote` vs `git rev-parse HEAD`).
2. `git status --short` is empty after commit (only ignored files remain
   untracked: the kit directory, `requirements.json`, `prompt.txt`,
   `shoot.mjs`, transcripts).
3. `vendor/makefun-game.ts` byte-identical to the kit starter's copy —
   sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`
   on both files.
4. `main.ts` run twice produces byte-identical `dossier.json` —
   sha256 `55646e5de4a68fd97b72f3999d0806930d7a11cf0d9849b2beda876c0828f962`
   both runs (268,819 bytes, schema `makefun/dossier/v1`).
5. Headless-Chrome play-test: Enter begins the game; rug click lifts the
   rug and reveals the key; rug click again takes the key; cat click shows
   Sable remembering the key; oil click takes the oil can; lamp click wins
   the game; R restarts into a fresh play screen. 0 console errors;
   10 requests, all local (`http://localhost:8903` or `data:`), none
   external.
6. Four screenshots, all 1280×720 JPEG: `1-cover.jpg` 38,640 bytes,
   `2-start.jpg` 45,221 bytes, `3-play.jpg` 42,772 bytes,
   `4-win.jpg` 43,014 bytes — each under the 256 KiB cap.
7. Repo holds every required file: `LICENSE` (MIT), `.makefun/owner.json`
   (wallet `6spZEkWXpGAMyVwosCYN5SP7J7bjYeD3SuZ6vEgkcnbz`), `README.md`
   (3 make.fun badges + `?ref=mc0tmh8p`), `main.ts`, `serve.ts`,
   `game/` (index.html + 9 modules), `screenshots/`, this dossier.
