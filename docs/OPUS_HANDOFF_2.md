# Handoff for the next Opus pass: open problems, in priority order

Read `CLAUDE.md`, `docs/MASTER_PLAN.md`, the last sections of `docs/HANDOFF.md` and `docs/OPUS_TIDY_PROMPT.md` first (its hard rules still apply: simple is never worse, full suite green before every push, run Maven alone, no push to `main` or `rework` without asking the user, no PR unless asked). Dev branch: `claude/keen-edison-zck6zy`. Everything below was found by the previous (Sonnet) session; none of it is fixed unless it says so.

## A. Must check first: possible real bugs
1. **Blob images vs the CSP.** `WebSecurity` sends `img-src 'self' data:` (no `blob:`). In headless Chromium here, Phaser's XHR-loaded images (made into `blob:` URLs) are blocked on the map and in town scenes ("Loading the image 'blob:...' violates the following Content Security Policy directive"), so those scenes show green placeholder boxes. It is NOT caused by the new cache filter (reproduced with it removed, and on the old client). Real browsers appear fine (the user sees art), but nobody has confirmed why. Find out: either add `blob:` to `img-src` (safe, same origin) or set `loader: {imageLoadType: 'HTMLImageElement'}` in the Phaser config in `boot.js`. Then re-run the browser checks WITHOUT `bypassCSP`. All Playwright checks of map and town in the last session used `bypassCSP: true`.
2. **Fallback textures that never load.** `kload()` in `core.js` queues the Kenney sheets `kd` and `kt`, but `textures.exists('kd')` is false in every scene tested. Every `'kd'` fallback (townsfolk in `town.js`, enemy and hero fallbacks in `core.js`, gear icons in `gear.js`, arenas in `combat.js`, `dungeon.js`) therefore draws a missing-texture box whenever painted art is not ready. Either fix the load or replace the fallbacks (`town.js` now uses a painted villager as its fallback; the rest are untouched).
3. **Art cache and updates.** `WebSecurity.CachePolicy` caches `/play/art/**` and `phaser.min.js` for 24 hours, scripts revalidate (`no-cache`), `/api` is `no-store`. Replaced art keeps its filename, so returning players can see old art for up to a day after a deploy. Decide: shorter max-age, or a version query string written by `scripts/optimize_art.py` into `art-manifest.js`.

## B. Art that is wired but unverified or imperfect
4. **Ground sheets (`ground-v2-*`, `terrain.js`).** Each sheet is one 512 px picture with one motif per 128 px cell, so lavender, blossoms and ferns show as a visible lattice over large areas (worst: heath, cloudfoot, jade-gorge). Tried and rejected: turning cells (tips plants and waves sideways), a third overlay layer (washed out). Ideas: sample two cells per block at different scales, use the decals more, or ask ChatGPT for ground with irregular motifs (add to a new `docs/art-packs/PART-11.md`).
5. **Biome borders.** Where two biomes meet, `terrain.js` mixes the neighbour's ground in as hard 32 px rectangles (`mix`), visible as dark green squares on brown ground near the capital. Needs soft transitions: ask for border or transition tiles per biome pair (Part 11), or feather the mix with a decal-sized mask.
6. **Unwired Part 10 art:** `ground-v2-shore-edges` (needs shore autotile logic: 4 fills, 4 edges, 4 outer and 4 inner corners), `bridge-wood-plank-v2` and `bridge-stone-long-v2` (3 cells wide, laid across rivers), `ui-flow-pips` (the Flow pips are still text diamonds under the hero, on the hotbar and in the co-op panel), and the three older spare bridge pieces.
7. **Effects checked only once.** Browser-verified: a mage's Fireball (painted burst plus cast pose). NOT verified: heavy slash, bash, ice, sky, pillar, blades, heal, guard, focus, stealth, poison, all four ultimates (`fx-ult-*` sized to 300 px tall, check they fit and read on phone), each hero's `heavy4` and `ult6` strip (`HERO_PLAY` timings in `art.js`; the strips use a different `cx` than `attack4`, so check foot alignment), `fx-hit-crit` on counters, `fx-shield-break`, `fx-charge-ring`, and the natal companion above stage 0. Write a Playwright script that fires every kind for every class and screenshots frames.
8. **Optimizer cut.** `scripts/optimize_art.py` cuts strips with `cut_strip` (shared crop box). Check that no effect cell lost glow at its edges. Its originals for Part 10 A to E are in git commit `f20b733`.

## C. Features waiting on a real GPU and a layout plan
9. **Tighter towns (Cindergard capital and Cloud Gate first).** Not started. `towns.js` has many hard-coded coordinates (wall towers at x = 12, 26, 40 ..., the `reserve(87,17,20,6)` lot, the Cloud Gate pavilion at (60,14), `base<34`, `y>70`), so scaling the plan numbers will break things. The headless browser here cannot render town textures (see A1), so a layout pass was not attempted. Needs: a written layout plan, then a session where the town can be seen. Aim: tighter streets, walls and gates, townsfolk at work, themed nooks, still a huge map overall.

## D. Gaps in what was built last session (client side was only partly browser-tested)
10. **Browser-test, desktop and phone, with both kingdoms:** the 3-step character creation (`menus.js`), the Build screen Teacher and Loadout sections (taught techniques, evolutions, 4-slot loadout, "Use the default loadout"), the Path screen rites row (Mending, Blessing, Valour, Vigil button) and Order and Origin choosers, the charged strike (C and the touch CHARGE button), the boss spirit shield text, the Vigil fight, and the co-op panel Flow pips and disabled buttons. Server rules are unit-tested; the client for these was only `node --check`ed.
11. **Two-browser co-op run.** Never done: a partner leaving mid-fight, reconnect, Flow in the live co-op path (`CoopDungeon.java`, `coop-live.js`). A closed tab leaves the fight running for the other player.
12. **Balance not simulated:** Rites of Blessing and Valour (+attack and +armour for 3 or 5 victories), evolved techniques (about 10 to 15 percent stronger than their parents), taught techniques (two per class per homeland, 2.6x to 2.8x finishers), and the Spirit Shield on late bosses. Add sims in `docs/design-sims/` and check the default loadout still clears every area (the "simple is never worse" rule).
13. **Taught technique pages** drop from about one boss in four at level 12 or higher. Check that this does not make the teacher pointless, and that the Build screen text explains where to find them.

## E. Loading and performance
14. Measured: first load went from 68 requests and 2.6 MB to 53 requests and 1.6 MB (gzip, caching); a reload fetches about 0.5 MB; first playable scene still takes about 2.6 to 3 s in headless software rendering. Not done: lazy-load art not needed by the first scene, compress or resize the heaviest art (`phaser.min.js` is 1.2 MB before gzip; ground sheets are 400 to 500 KB each), preconnect and priorities. The user has had slow loads on Render before and that was never reproduced; the cause may be the free host waking up, not the files.
15. Walking on the map in headless Chromium still averages about 230 ms per frame (software rendering). Judge on a real machine. Re-profile with the new painted ground (each chunk now draws 16 x 16 tiles plus decals; chunks are built 2 per frame).

## F. Roadmap items not started (from `docs/MASTER_PLAN.md`)
16. Play-test the new regions end to end (routes 15 to 23, side stories, caves and the ladder), both kingdoms, phone included.
17. Nine Peaks endgame: the conclave ladder and Heaven's Ladder; region-specific pills and manuals.
18. Trading between players (needs server rules and anti-abuse first).
19. One physique and a few elements (origins are done).
20. Open questions for the user, not for you to decide: keep the name "The Nine Peaks"? Which kingdoms are 3 and 4 (Gate Lands, Wilds, Academy)? Push to `rework` for Render?


## Status after the Opus pass (2026-12-21)
- [x] 1 CSP: `img-src` now allows `blob:` (722a86c).
- [x] 2 `kd`/`kt` load again (same fix), checked in Playwright without bypassCSP.
- [x] 3 Art versioned (`?v=` hash per file, `scripts/version_art.py`), versioned art cached for a year, unversioned for an hour (`CachePolicyTest`).
- [x] 4 Ground lattice: blocks staggered, calm cells favoured (d5738ea). The Part 11 calm ground sheets will finish it.
- [x] 5 Borders: soft two-tile mix (d5738ea).
- [~] 6 Flow pips painted in solo fights (588b4ee). NOT done: shore-edge autotile, the two v2 bridges and three spare bridges, pips in the hotbar and co-op panel.
- [x] 7 Every move kind and all four ultimates fired and screenshotted per class: all draw correctly (script: scratchpad `fxsweep.js`, copy it into `web-tests/` if wanted).
- [x] 8 Optimizer: `fx-realm-auras` was cut as 4 half-rings; re-cut as 6 rings (bc923e0). Other edge contacts are by design (pillars and the falling sword start above the frame).
- [ ] 9 Tighter towns: not started.
- [x] 10 Browser check, both kingdoms, desktop and phone (`d10.js`): all draw, no console errors. Also fixed: the origin chooser never showed (the homeland id overwrote `origin` in the view; now `heroOrigin`), the Nine Peaks Warrior showed as the Cindergard knight on the creation screen, and phone hint text is at least 13 px on the Path screen. Earlier note, Cindergard desktop: creation (3 steps), Build and Path all draw, no console errors. Bugs found and fixed: "Origin: undefined" on the Path screen (the view's `origin` key reached the client as the homeland id, cause on the server still unknown: client now ignores anything but hardy/keen/swift); the Teacher line overflowed the Build panel. NOT done: Nine Peaks and phone runs (script: scratchpad `d10.js <home> <desk|phone>`).
- [~] 11 Two-browser co-op (scratchpad `coop3.js`, bots run inside each page): a reload mid-fight rejoins the dungeon with the live state; no console errors. Fixed on the way: the 2 s poll replaced `party` mid-fight so the fight's own answers were thrown away and the strike clock went stale (poll now stands down during a live fight); co-op heroes and enemies fell back to tiny placeholder sprites after a page load (art now preloads whenever there is a party); the dungeon had no painted backdrop (the co-op view now sends `area`, the region painting replaces the old tile cave, torches and grass); the room track sat under the hero frame (moved right). NOT verified: a partner leaving mid-fight (the bots lose room 1 here because each request takes about 0.7 s on this headless box, too slow to dodge; judge on a real machine).
- [x] 12 Rites sim (`docs/design-sims/RitesSim.java`): plain careful 100%, attack-only 0%, rites shorten wins by 0 to 25% and never flip a result. Techniques and shield sim (`docs/design-sims/TechniquesSim.java`): default, evolved, taught and both kits all win 100% careful and 0% attack-only, shield on or off, at levels 20/40/55; techniques shorten wins by 0 to 2 turns (at most 10 to 5 for a level 20 Cleric); the 20% shield adds 0 to 2 turns.
- [x] 13 Pages now drop only on a boss's first defeat, so rematches can't replace the teacher (test added).
- [~] 14 The server jar no longer packs the 286 MB of source PNGs (383 MB to 86 MB). Gzip was already on (phaser 1.2 MB to 317 KB on the wire). Lazy-loading art not done.
- [ ] 15 Re-profile: not done.
- [ ] 16-19 Roadmap: not started.
- 20 Still the user's call.
- New: house style "beautiful but cozy" (`docs/art-packs/STYLE.md`), Part 11 brief with the rework list, softer effects in code, slim foe bar.

## How to report
List only what you fixed, what you could not fix, and decisions the user must make. Update `docs/HANDOFF.md`, tick items off this file, and send a push notification when done.
