# Queue

Only what is still open. Finished items go to `LOG.md`. Rules: `AGENTS.md`.

## In progress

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
- See "Later" in `docs/MASTER_PLAN.md`. Check the code before starting one.
