# Queue

Only what is still open. Finished items go to `LOG.md`. Rules: `AGENTS.md`.

## In progress
- **Check the screens and effects that were never tested in a browser** (Claude Code, `claude/dazzling-tesla-t7iiwr`): the
  "2026-12-21 checklist chat" section below, desktop and phone, both kingdoms, before the towns work.

## Next (in this order)
1. **Towns that feel real:** walls and gates, animals, townsfolk at work, themed nooks. Cindergard capital and Cloud Gate
   first. Bigger towns and painted paving are in (`e979f1e`, 2026-12-22). Still looks open: tighter streets, townsfolk at
   work, themed nooks. Check in the running game first. `towns.js` has many hard-coded coordinates, so write a short
   layout plan before moving anything. Not started; the capital was only opened once on 2026-12-23 (no console errors, the
   gate is still code-drawn). Town ideas: `docs/KINGDOM_MAP.md` and `docs/CAPITAL_CINDERGARD.md`.
2. **Play-test the new regions end to end:** routes 15-23, side stories, caves and the ladder. Both kingdoms, phone included.
3. **Nine Peaks endgame:** the conclave ladder and Heaven's Ladder; region-specific pills and manuals.
4. **Cindergard Faith path, second half:** more rites. Mending, Blessing and Valour are built.
5. **Trading between players:** server rules and abuse protection first.
6. **Choices:** one physique and a few elements.
7. **Combat:** a cleaner technique set. Waiting on the hotbar answer below.
8. **Town life:** gathering sites for the Nine Peaks, more dishes from mining finds, bond scenes in the walk-in towns,
   and the active meal shown in the fight HUD.
9. **Bring over what fits from `claude/project-thread-mwprz5`** (commit `1726997`, 2026-12-20, never merged): feats with
   titles, mood music and weather. That branch is far behind, so port by hand and don't merge it. Leave out Fury (overlaps
   Flow) and daily bounties (breaks "no daily timers"), plus the feats that depend on them. Keep the branch until this is done.
10. **Make the world look good everywhere,** towns a little nicer. A full map redo is allowed.
11. **Keep reducing loading times.**
12. **Class mechanics:** the Taoist's Seals (`docs/NINE_PEAKS_CLASSES.md`), then the four Cindergard ones. After that, the
    Academy and the Wilds (`docs/NEW_AREAS.md`).

## From the 2026-12-21 checklist chat (saved 2026-12-23; may be done, check first)
- **Browser-check the new screens** on desktop and phone, both kingdoms: 3-step character creation, Build screen (Teacher and
  Loadout), Path rites row (Mending, Blessing, Valour, Vigil), charged strike (C and the touch button), boss spirit shield text,
  the Vigil fight, and the co-op Flow pips. In that chat they were only syntax-checked, and the server rules were unit-tested.
- **Look at every painted effect:** each technique kind, all four ultimates (`fx-ult-*`, drawn about 300 px tall: do they fit
  and read on a phone?), each hero's heavy and ultimate strip (feet alignment: `cx` differs from `attack4`), the crit flash,
  shield-break, charge ring and natal companion above stage 0. Only a mage's Fireball was seen.
- **Placeholder boxes:** `kload()` queues the Kenney sheets `kd` and `kt`, but in headless runs `textures.exists('kd')` was
  false, so every `'kd'` fallback (townsfolk, enemies, gear icons, arenas, dungeon) drew a green placeholder box whenever
  painted art wasn't ready. `town.js` townsfolk now use a painted fallback; the rest were not touched.
- **Sim for the Rites of Blessing and Valour** (+attack and +armour for 3 or 5 victories). `docs/design-sims/TechniquesSim.java`
  covers techniques and the Spirit Shield but not the rites. Check the default loadout still clears every area.
- **Unwired art:** `bridge-wood-plank-v2` and `bridge-stone-long-v2` (3 cells wide, to lay across rivers).

## Known problems (reported 2026-12-22, not yet rechecked)
- Cloud Gate paving shows tile seams, and town paving has hard edges.
- The weir in Cindergard uses Nine Peaks-style boathouse art.
- The low-health pulse looked faint in screenshots. Check it at real speed.
- One browser fight logged a single 400 (a press rejected as too early). It didn't happen again, and the client handles it.

## Waiting on art (`docs/art-packs/PART-12.md`)
- Section F redesigns first: roads, borders, town ground, wide backdrops, lighter HUD, map markers, quieter scatter.
- The capital's inner walls and royal gate, which are still code-drawn.
- Wide fight backdrops; today they repeat as mirrored copies.
- A home to furnish (section G).

## Waiting on Andrew
- **Hotbar:** show only the 4 chosen techniques in each fight? (Asked 2026-12-22. Claude recommends yes: it fits "few controls",
  and the four-slot loadout already exists.)
- **Combat feel at real speed,** both kingdoms and a phone: stagger, the two-hit dodge, ranged foes, the low-health pulse.
- **Speed check** on a real phone and computer. The cloud browser can't measure it.
- **Co-op check** on real devices: one player leaves mid-fight.
- **Decide:** keep the name "The Nine Peaks"? Should the Gate Lands be the shared endgame?
- **Names to approve** (`docs/NAMES_REWORK.md`): Hearthglen to Emberwick, Ashen Moon to Withered Moon, and enemy renames.
- **Update the live branches?** `main` and `rework` are behind this work branch by notes only, no game changes.
- **Delete leftovers?** `out/` (a compiled file) and `.idea/` (editor settings) are in the repo but look unneeded. The branch
  `claude/keen-edison-zck6zy` is fully in `main`.

## Ideas, not started
- **Desktop program with no online server** (Andrew asked 2026-12-21; only an answer, nothing built). Bundle the Java server
  with a runtime (`jpackage`) and show the game in an app window (Electron, Tauri or an embedded browser). Swap the hosted
  database for a local file database. Co-op would need a relay or peer-to-peer. Phones are harder.
- See "Later" in `docs/MASTER_PLAN.md`. Check the code before starting one.
