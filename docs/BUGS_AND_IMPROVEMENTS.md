# Bugs and improvements (scan of 2026-12-16)

Method: static checks (`node --check`, no TODO/FIXME markers), 102 JUnit tests (all pass), browser load of every scene (title to village) with the console watched (no errors), and a solo balance harness. The test pane runs about 1 fps software rendering, so frame rates below are only relative.

## Known bugs and risks
1. **Safari full screen and lag unverified.** Fixes shipped (page-level fullscreen, cached gradients) but not confirmed on a real display. Check for black bars, stretched canvas, choppy movement.
2. **"Request failed" on Hunt** never reproduced. The client now retries once and gives clear messages; confirm on Render.
3. Map prompts now keep their target inside a wider leave distance even when nothing else is near (verified by moving the hero across a node edge: no flicker). Town prompts use the same idea but are still untested against live wandering villagers.
4. **Villages**: untested with other players; no presence there, no building collision, the five layouts are identical (only palette, text and shops differ).
5. ~~Overlong dock text~~ fixed: font is 18px, shrinking to 17 or 16 for long lines (still check the longest story lines).
6. ~~Retry on POST double-submit~~ fixed: only GET requests are retried now.
7. **Co-op boss jump-dodge** reads the enemy intent from the server; if intent text changes the dodge cue silently stops working (see `DungeonScene`, search `Heavy|sweep`).
8. **Rogue/Mage early game** still the shakiest in `SoloBalanceTest` (careful-play win rate can dip on routes 1 and 2 with unlucky seeds).
9. **Careful-play win rate is 94 to 100%**: arguably too easy for skilled players; mash play loses (about 15%). Consider tougher guardians or resource pressure.
10. The `trail` scene and old classic UI (`app.js`, `/`) are still shipped but unused; dead code to remove or port (character slots, promotions, guild leadership transfer).

## Performance
- Town (about 515 objects), village (about 430) and overworld (about 1,700 objects) draw every ground tile as its own image. **Bake static tiles into a RenderTexture or Tilemap**; expect the largest fps gain on weak GPUs.
- Pack (inventory) scene rebuilds all icons on every selection; cache icon textures and update in place.
- `map.js` is about 180 KB in one file; split into modules (ui, scenes, screens, net, presence) and minify for production.
- Presence polling is 1 s and paused when hidden; consider server-sent events.
- `phaser.min.js` (1.2 MB) could be cached with a long max-age and a hashed filename.

## Gameplay and feel
- Add an **ability hotbar** and group fights with target choice (biggest depth gap).
- Telegraphs were removed on purpose; give enemies recognisable tells in animation and combat log text instead (wind-up poses, sounds).
- Per-village quests, rebuildable Hearthglen, and ranks that grant real powers (see HANDOFF.md open question).
- More road-event and enemy families; weapon stances.
- Audio: per-area ambient loops and footsteps; art is Kenney CC0 placeholders.
- Accessibility: rebindable keys, text size setting, colour-blind cues for Weak/Resist.

## Operations
- Render keep-alive ping and deploy checks; set `REMEMBER_ME_KEY` and required env vars.
- Browser smoke test (Playwright) before each push; use `window.__wf` to switch scenes.
- Save safety: versioned snapshots per character with a restore tool.
- CI: run Java tests plus the balance harness on every push.
