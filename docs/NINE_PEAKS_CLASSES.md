# Nine Peaks classes (design draft, 2026-12-21)

Decision: each kingdom has its own classes. The Nine Peaks replaces the shared four (Warrior, Mage, Cleric, Rogue) with three of its own. Move, strike, dodge, Flow, techniques and the ultimate stay shared, so co-op and the HUD still work across kingdoms. Each class adds one mechanic of its own that runs during ordinary play: no extra menus, and plain strike-and-dodge still clears everything.

## The three classes

### Sword Cultivator — "the blade that reaches"
- **Feel:** fast, mid-range, flowing combos. The middle ground: the easiest class to start with.
- **Mechanic: Sword Intent.** Every third strike in a row (without being hit) sends a thin sword-qi arc that hits from range. Getting hit resets the count. Plain mashing still lands hits; clean play adds free ranged damage.
- **Techniques:** Rising Crescent (opener, 1 Flow), Flowing River Cut (multi-hit, 2 Flow), Thousand Petal Step (dash through the foe, dodges the next blow), Descending Tiger (finisher, taught today; becomes a class technique).
- **Realm technique (25):** Sword Rain: floating blades fall around the foe.
- **Ultimate (45):** Heaven-Splitting Sword: one huge vertical slash.
- **Natal treasure:** the floating blades orbit the hero and grow in number at each realm (already planned).

### Fist Master — "the body is the weapon"
- **Feel:** close, heavy, patient. Tanky; wins by counters.
- **Mechanic: Iron Body.** Guarding a blow (instead of dodging) builds Flow, and a perfect dodge turns into an automatic counter-palm that hits twice as hard. Two good options against every blow: block it or slip it.
- **Techniques:** Iron Palm (stun opener, taught today), Mountain-Shaking Stomp (hits all foes, staggers), Turtle Breath (guard + heal over time), Collapsing Fist (finisher).
- **Realm technique (25):** Golden Bell: a short shield that reflects part of the next hit.
- **Ultimate (45):** Hundred Fist Storm: a rush of blows, then one launching uppercut.
- **Natal treasure:** gauntlets that glow brighter at each realm.

### Talisman Sage — "patience, then thunder"
- **Feel:** ranged, clever, supportive. Covers what Mage and Cleric did.
- **Mechanic: Seals.** Some techniques place a talisman on the ground or on the foe instead of hitting at once. It goes off when the foe next strikes, or after 3 seconds. Up to three at a time; setting them off together (a "chain") deals extra. Firing them early with a plain strike also works, so nothing is lost by playing simply.
- **Techniques:** Thunder Talisman (seal, opener), Lotus Breath (heal, taught today; in co-op it heals the partner too), Binding Seal (slows the foe's strikes), Crimson Flame Palm (finisher, taught today).
- **Realm technique (25):** Five Element Array: a ring of five seals that go off one after another.
- **Ultimate (45):** Heavenly Tribulation: a lightning storm that sets off every seal on the field.
- **Natal treasure:** a floating talisman book that opens wider at each realm.

## What stays shared
Realms and breakthroughs, Insight, the Heart Demon trial, sects and manuals, Flow, the ultimate rule (full Flow, once a fight), gear, co-op, the HUD and touch controls. A sect manual works for any class.

## Existing Nine Peaks heroes
A one-time free choice the next time they log in. Suggested default if they skip it: Warrior → Fist Master, Rogue → Sword Cultivator, Mage and Cleric → Talisman Sage. Levels, realm, sect, gear and manuals all carry over. Their old taught techniques are refunded or kept if the new class has them.

## Checks before it counts as done
- A sim per class in `docs/design-sims/` (careful play wins, attack-only loses on bosses, the mechanic only shortens fights).
- Bots clear the Nine Peaks regions with all three classes.
- Phone check: seals and sword intent are readable at small size.
- Co-op: a Sword Cultivator and a Cindergard Knight clear a dungeon together.

## Art needed (one ChatGPT pack)
For each of the 3 heroes: idle, walk, attack4, dodge4, hurt-death4, cast4, heavy4, ult6 strips, a portrait, technique icons. Effects: sword-qi arc, falling blades, palm shockwave, golden bell, talisman (placed, glowing, bursting), lightning. House style from `docs/art-packs/STYLE.md`.

## Open questions for the owner
1. Three classes, or add a fourth (a Shadow assassin: poison and stealth) so former Rogues have a direct home?
2. The class names: keep "Sword Cultivator", "Fist Master" and "Talisman Sage", or something else?
3. Migration: a free choice for existing heroes, or move them automatically?
