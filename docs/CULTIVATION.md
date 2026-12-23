# Cultivation: the rules, adapted from the ChatGPT spec

The spec (Magic Emperor style, ManhuaPlus realm terms) is the vocabulary and the feel. The rules below say what we keep, change and defer, because the game already has 100 levels, fixed enemies per route, Insight, Heart Demon trials, sects and manuals.

## Realms (Nine Peaks only)
Cindergard keeps its holy ranks (Squire to Saint). Realm names below are for Nine Peaks heroes. They share the same engine (`Ascension.java`), so a kingdom is data.

| Realm | Levels | Status |
|---|---|---|
| Foundation Establishment | 1-9 | built (renamed) |
| Qi Condensation | 10-19 | built |
| Bone Tempering | 20-29 | built |
| Profound Heaven | 30-39 | built |
| Radiant | 40-49 | built |
| Ethereal | 50-99 | built, open-ended for now |
| Soul Harmony and up (Mortal Domain, Sacred Domain) | later | planned expansion: new regions and levels |

Layers 1-9 are shown as "Radiant — Layer 7". The tenth level of each realm is the **Peak**: experience stops, you collect Insight and press the Break Through trial at the Sect Hall (Heart Demon).

## What we keep from the spec
- Realm names, nine layers, simple breakthrough (reach the Peak, fill the bar, press the button).
- Combat Power number with K/M formatting (health + 10 x attack + 5 x defence, shown on the Path screen).
- One universal resource (every class already has one; normal swings are free).
- No random failure. A lost Heart Demon trial costs 30% Insight only.
- Sects separate from cultivation (you can stay independent below level 5).
- Techniques and equipment grades, physiques, spirit stones, auras: all as later phases.

## What we change
- **No 2^n power curve.** The game's enemies are fixed per route and tuned in sims, so doubling per realm would trivialise everything. Power comes from level, +4% per realm, gear and manuals. Raise the realm bonus (try 10-15%) only after `HeartDemonSim` is rerun.
- **No enemy cultivation field yet.** Enemies already have levels; a level is their layer. "One realm higher is hard" already holds through the stat gap.
- **XP uses the existing formula** (`Balance.xpNeeded`), not a new one, so every route and test stays valid.
- **Spirit Stones = coins for now.** Splitting currencies adds menus the spec itself wants to avoid.

## Status (2026-12-23)
- **Built:** realm names, layers, Combat Power, the Path screen with meditation and Break Through, realm techniques at levels 25 and 45, and the power aura with its off switch.
- **Not built:** a new ability at every realm, technique grades (Mortal to Divine), one physique choice, and Sacred Domain realms with new regions and levels.
