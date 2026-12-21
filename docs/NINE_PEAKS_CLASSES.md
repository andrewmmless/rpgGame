# Nine Peaks classes (design draft, 2026-12-21)

Decision: each kingdom has its own classes. The Nine Peaks replaces the shared four (Warrior, Mage, Cleric, Rogue) with four of its own: Swordsman, Monk, Taoist and Assassin (plain, realistic names, chosen by the owner). Move, strike, dodge, Flow, techniques and the ultimate stay shared, so co-op and the HUD still work across kingdoms. Each class adds one mechanic of its own that runs during ordinary play: no extra menus, and plain strike-and-dodge still clears everything.

## The four classes

### Swordsman (was Warrior)
- **Feel:** fast, mid-range, flowing combos. The middle ground: the easiest class to start with.
- **Mechanic: Sword Intent.** Every third strike in a row (without being hit) sends a thin sword-qi arc that hits from range. Getting hit resets the count. Plain mashing still lands hits; clean play adds free ranged damage.
- **Techniques:** Rising Crescent (opener, 1 Flow), Flowing River Cut (multi-hit, 2 Flow), Thousand Petal Step (dash through the foe, dodges the next blow), Descending Tiger (finisher, taught today; becomes a class technique).
- **Realm technique (25):** Sword Rain: floating blades fall around the foe.
- **Ultimate (45):** Heaven-Splitting Sword: one huge vertical slash.
- **Natal treasure:** the floating blades orbit the hero and grow in number at each realm (already planned).

### Monk (was Cleric)
- **Feel:** close, heavy, patient. Tanky; wins by counters and keeps himself and his partner standing.
- **Mechanic: Iron Body.** Guarding a blow (instead of dodging) builds Flow, and a perfect dodge turns into an automatic counter-palm that hits twice as hard. Two good options against every blow: block it or slip it.
- **Techniques:** Iron Palm (stun opener, taught today), Mountain-Shaking Stomp (hits all foes, staggers), Lotus Breath (heal, taught today; in co-op it heals the partner too), Diamond Fist (taught today), Collapsing Fist (finisher).
- **Realm technique (25):** Golden Bell: a short shield that reflects part of the next hit.
- **Ultimate (45):** Hundred Fist Storm: a rush of blows, then one launching uppercut.
- **Natal treasure:** gauntlets that glow brighter at each realm.

### Taoist (was Mage)
- **Feel:** ranged and clever: control and big delayed hits.
- **Mechanic: Seals.** Some techniques place a talisman on the ground or on the foe instead of hitting at once. It goes off when the foe next strikes, or after 3 seconds. Up to three at a time; setting them off together (a "chain") deals extra. Firing them early with a plain strike also works, so nothing is lost by playing simply.
- **Techniques:** Thunder Talisman (seal, opener), Frost Heart Strike (taught today), Binding Seal (slows the foe's strikes), Crimson Flame Palm (finisher, taught today).
- **Realm technique (25):** Five Element Array: a ring of five seals that go off one after another.
- **Ultimate (45):** Heavenly Tribulation: a lightning storm that sets off every seal on the field.
- **Natal treasure:** a floating talisman book that opens wider at each realm.

### Assassin (was Rogue)
- **Feel:** quick, sneaky, deadly first hits.
- **Mechanic: Vanish.** A perfect dodge hides you for a moment; your next strike from hiding is a sure critical hit. Poison techniques stack and tick. Plain strikes still work; clean dodges make you much deadlier.
- **Techniques:** Thousand Needles (poison opener, taught today), Shadow Step (dash behind the foe), Severing Cut (bleed), Shadow Step Kill (finisher, taught today).
- **Realm technique (25):** Mist Veil: smoke that hides you and slows the foe.
- **Ultimate (45):** Hundred Shadows: afterimages strike from every side.
- **Natal treasure:** twin daggers that leave a longer shadow trail at each realm.

## What stays shared
Realms and breakthroughs, Insight, the Heart Demon trial, sects and manuals, Flow, the ultimate rule (full Flow, once a fight), gear, co-op, the HUD and touch controls. A sect manual works for any class.

## Existing Nine Peaks heroes
Moved over automatically (owner's choice), one to one: Warrior → Swordsman, Cleric → Monk, Mage → Taoist, Rogue → Assassin. Levels, realm, sect, gear, manuals and taught techniques all carry over (Iron Palm moves to the Monk; a Swordsman who knew it gets its price back).

## Checks before it counts as done
- A sim per class in `docs/design-sims/` (careful play wins, attack-only loses on bosses, the mechanic only shortens fights).
- Bots clear the Nine Peaks regions with all four classes.
- Phone check: seals and sword intent are readable at small size.
- Co-op: a Swordsman and a Cindergard Knight clear a dungeon together.

## Art needed (one ChatGPT pack)
For each of the 4 heroes: idle, walk, attack4, dodge4, hurt-death4, cast4, heavy4, ult6 strips, a portrait, technique icons. Effects: sword-qi arc, falling blades, palm shockwave, golden bell, talisman (placed, glowing, bursting), lightning, vanish smoke, afterimages. House style from `docs/art-packs/STYLE.md`.

## Decided
- Four classes with plain names: Swordsman, Monk, Taoist, Assassin.
- Existing heroes move over automatically.
