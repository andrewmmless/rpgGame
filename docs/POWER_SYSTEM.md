# Power system: one skeleton, a different Path per kingdom

Goal: levelling should feel like becoming something, not like a number going up. Each kingdom gets its own genre of power, but they all share the same skeleton so the UI, server code and tests are written once.

## The skeleton (shared by every kingdom)

| Layer | Question it answers | Nine Peaks (built) |
|---|---|---|
| **Level** | How far along am I? | Levels 1-60, a stage (1-10) inside a tier |
| **Tier** | What kind of being am I now? | Realm: Third-rate to Mystic, a wall every 10 levels |
| **Gather** | What do I do to earn the right to climb? | Insight: win fights, beat bosses, meditate |
| **Trial** | What proves it? | Heart Demon duel, one per wall |
| **Build** | Who am I, specifically? | Sect (one, for life) |
| **Mastery** | What do I get better at by using it? | Manuals: a star every 4 uses, 10 stars |
| **Signature** | What can only this path do in a fight? | Qi techniques, guard and drain, true damage at the top |
| **Reward** | What do I feel at each step? | +4% health and attack per realm, a new technique, a new look |

A kingdom is a data block (`ascension` in `resources/kingdoms/<id>.json`) plus a few flags. If a kingdom has no block, it has no walls (Cindergard today). Adding a kingdom means filling the table above, not writing new systems.

## Rules for a good power system

1. **Three clocks, never one.** Level (passive, time), Insight-like resource (active, skill), mastery (use). Players who grind, players who fight well and players who experiment all move.
2. **Walls must be earned by play, not by waiting.** XP stops at the wall; the resource and the trial open it. That is already true in the Nine Peaks.
3. **Every tier changes how a fight looks, not just the numbers.** New tier = a new verb (a guard, a dash, a summon, a stance), a new effect and a new portrait frame.
4. **A choice at every second tier.** Sect at tier 1, a school inside it at tier 3, a path of ascension at tier 5. Choices are for life but cheap to roleplay and never strictly better.
5. **Failure is a setback, never a wipe.** Losing a trial costs 30% Insight and nothing else. Keep it that way.
6. **One screen shows it all.** The Path screen (menu, then Cultivation, or P) draws tier ladder, stage, Insight, bonus, sect and manual stars.

## Kingdom genres (existing and future)

| Kingdom | Genre | Tiers | Gather | Trial | Build | Mastery | Signature |
|---|---|---|---|---|---|---|---|
| **Cindergard** (to build) | Holy order | Squire, Knight, Paladin, Saint | **Faith**: oaths kept, healing given, undead slain | Vigil: survive a night wave | Order (Dawn, Ember, Vow) | Rites: use to deepen | Blessings, smite, party auras |
| **Nine Peaks** (built) | Martial cultivation | Third-rate to Mystic | **Insight** | Heart Demon | Sect | Manuals, stars | Qi techniques, drain, guard |
| **Gate Lands** (idea) | Runes and gates | Initiate to Gatewright | **Attunement**: open gates, solve rune locks | Gate Trial: a timed puzzle fight | Rune school | Rune slots, combine two for a third | Place runes in a fight, they trigger later |
| **The Wilds** (idea) | Bond and beast | Tracker to Packlord | **Bond**: tame, feed, ride | Hunt: a boss with your companion | Totem | Companion levels with you | Companion acts alongside you |
| **The Academy** (idea) | Spell research | Student to Archmage | **Research**: scrolls, experiments | Thesis defence: a spell-combo fight | Faculty | Formula crafting | Build your own spell by mixing parts |

The Cindergard Faith path is the next one to build. It uses the same server class as `Ascension.java` with a different flag prefix, so the walls, trial, view and Path screen come for free.

## Build order

1. **Done:** Nine Peaks realms, walls, Heart Demon, sects, manuals, caves, side stories.
2. **Done:** Path screen (`play/path.js`): realm ladder, stage bar, Insight bar, bonus, sect and manual stars. Server `Ascension.view` now sends tiers, cap and bonus.
3. **Next:** make tier-ups visible. A breakthrough effect, a new aura colour on the hero per realm, and a tier badge in the HUD frame.
4. **Next:** a second build choice at realm 3 (a school inside the sect) and a third at realm 5.
5. **Then:** generalise `Ascension` to read its flags from the kingdom data, then add Cindergard's Faith path.
6. **Later:** a new kingdom is: data block, trial enemy, six tier names, one signature mechanic, art pack.

## Balance notes

- Keep the bonus per tier small (+4%) and put the real power in techniques and mastery, so a stage-1 hero of a high realm never trivialises content.
- Insight need grows 25, 35, 45, 55, 65. Check it against fights per trip in `docs/design-sims/`.
- Any new trial must be run through a sim like `HeartDemonSim.java` for all four classes before shipping.

## Co-op loot: rolled for your path, tradeable across paths

- **Today:** weapons already follow your class (`Equipment.drop` picks the weapon name by class); armour and co-op rewards are generic, and nothing follows your homeland.
- **Decision:** every co-op reward is rolled per player from *that player's* homeland and class. A holy knight gets Faith-linked gear and rites; a Nine Peaks disciple gets manuals, pills and qi gear. Two heroes in one dungeon see different drops.
- **Shared drops:** a small share of each clear is "neutral" (materials, potions, coins, cosmetics) so partners still have something in common.
- **Trading:** a bound-or-tradeable flag on every item. Neutral items trade freely. Path items trade only for the same path's items or for coins, so manuals never leak into the wrong kingdom and an economy exists later. Build trading after path-aware drops, not before.

## Every area plays differently

Each region gets one **signature rule** that changes how you fight, on top of its art and enemies. Examples to build, one per region:

| Region | Rule |
|---|---|
| Cloudfoot Valley | Open road fights, dodge timing is the whole lesson |
| Jade River Gorges | Water: currents push you; fight on rafts and ledges |
| Sect Peaks | Duels: one strong rival at a time, stances and counters |
| Heaven's Ridge | Altitude: wind and thin air drain resource; fights climb upward |
| Cindergard roads | Party and holy aura: stand in light to heal |

The route hazards system (`RouteHazard`) is the hook: a region picks its hazard and rule in its kingdom data, so a new area is data first.

## Design north star: it has to be fun

Borrow mechanics and feelings from many games, never names, characters, maps or whole systems (no recreations). Each borrowed idea gets reworked into Wayfarer's own lore and kingdoms, with a one-line "what's ours" note.

| Good part | Fits here | What's ours |
|---|---|---|
| Gathering, crafting and fighting all level and matter | Gathering and crafting ranks tied to each kingdom's path | Ranks use each kingdom's own words and tools |
| Readable real-time combat: telegraphs, dodge windows, counters | Built. Add a stance or weapon-art layer | Qi and Faith techniques, not generic skills |
| Realms, walls and trials | Nine Peaks, shown on the Path screen | Heart Demon, sects and manuals |
| Class identity with a signature mechanic | One verb per kingdom path | Faith auras, qi techniques, runes, bonds, formulas |
| Companions and bonds | The Wilds | Our own creatures and totems |
| Regions with their own rules | One signature rule per region | Water, duels, altitude, holy light |
| Loot that fits your build, plus trading | Path-aware co-op drops, then trading | Path items trade only within their path |
| Hidden caves, shrines, secrets | Caves built; add themed town nooks | Guardian fights and new manuals |

Fun checks for every feature: is it clear in five seconds, does it give a reward within a minute, does it change how I play (not only my numbers), and can I fail without losing hours.

## Heart Demon tuning (from `docs/design-sims/HeartDemonSim.java`)
100 duels per class at levels 10 to 50, without potions, comparing careful play with attack-only play.
- **First wall:** 1.8x your health and 1.1x your attack. At 1.2x attack, an ungeared Cleric lost even with careful play.
- **Later walls:** 2x health and 1.2x attack.
- **Result:** careful play wins for every class with or without gear, and attack-only always loses. At 2.5-3x health and 1.3-1.6x attack, many careful runs lost too.
- **Lesson:** a trial tests reading the pattern, not luck, so failing must stay cheap.

## Mixing powers (idea, not built)
Your homeland sets your power system and your class sets how you fight. Around level 60, a hero could study a second kingdom's system.
