# Art pack Part 11: the new house style, a rework of the art that felt cheap, and natural ground

**How to use this:** start a fresh ChatGPT chat. Paste the **Style** block first, then one section at a time (the order below is the priority). Ask for the images one by one and say "next" after each. Name files exactly as listed. Drop them in the folder named in each section and tell Claude "Part 11 section X is in"; `scripts/optimize_art.py` cuts and sizes them and the game picks them up under the same names, so nothing else changes.

The full direction and the reasons are in `docs/art-packs/STYLE.md`.

## Style (paste this first, every chat)

> **STYLE for every image in this chat: "beautiful but cozy" outlined pixel art. Aim for stunning, polished, premium-looking art, beautiful through taste and harmony, never through clutter or glare.**
> - Crisp pixel art with clean square pixels and a thin, confident dark outline (warm dark brown, not black) that survives at phone size. Use deliberate square-pixel steps, never soft painted edges on world sprites. Light from the top-left. No blur, no anti-aliased gradients, no lens flares.
> - Mood: a gorgeous illustrated storybook. Rich atmosphere and depth, golden-hour or misty light, lived-in and hand-made. Inviting and wondrous, never loud or cheap.
> - Colour: harmonious, warm and natural, with rich but not oversaturated tones and soft value contrast between near and far. Ink, slate, moss, jade, rice-paper cream, warm wood, soft brick. At most ONE accent colour per image, used sparingly; each hero class has one recognizable accent, consistent across its animations and outfits. No neon, no magenta, no electric purple, no pure saturated red or gold.
> - Shapes: readable shapes with a strong silhouette that still reads at actual gameplay size on a phone. Leave some calm space. Environments and big backdrops use rich painterly-pixel rendering with the detailed atmosphere of the existing Wayfarer backdrops (those are the reference for quality); small art (icons, frames, effects) stays simple.
> - Glow: only where there is a real light source (a lamp, a flame, a spell's core), small and soft. No radial burst backgrounds, no sparkle confetti, no starbursts.
> - People: slightly chunkier natural adult proportions, practical clothes, calm or gently expressive faces. Keep limbs, hands and weapons distinct at phone size. Portraits are the exception to the sprite rendering: more detailed hand-painted head-and-shoulders portraits, faithful to the pixel character identity, palette and storybook mood. No screaming, no pin-up outfits, no chibi.
> - Frames and UI: thin, quiet borders of dark lacquered wood, carved stone, ink line or folded paper. No thick gold, no gems, no bevels, no skulls or dragons on frames.
> - Effects: brush strokes, ink, mist, embers, petals, paper talismans and soft light, mostly translucent, never larger than needed. Combat is expressive through readable poses, anticipation, impact and recovery; power reads through shape and motion, not brightness. No heavy glow or visual clutter.
> - No text, letters, numbers, signatures or watermarks. Transparent background (or plain flat magenta #FF00FF if transparency fails), one subject, centred, fully visible (unless the brief specifies a scene or a sheet; obey its layout and background format).
> - Original designs only: do not copy any existing game, comic, film, character or real religious figure.

**Per kingdom:**
- **Cindergard (holy kingdom):** cream limestone, slate-blue roofs, warm candlelight, oak and brass, autumn leaves. The sun sigil appears only on official buildings and banners, not on every barrel and crate.
- **The Nine Peaks (martial kingdom):** ink-wash mountains, mist, pale jade, grey slate, weathered wood, rice paper. Red is an accent for one gate or one lantern per scene, not the base colour. Plum blossom sparingly. Sect power is shown through calm discipline (a straight back, a still blade), not glowing auras.
- **Monsters and bosses** may be stranger and darker, but use the same muted palette: menace comes from shape and size, not neon.

## How much is being redone
About 140 of the game's roughly 900 images, all small pieces the player sees constantly: about 85 icons, about 15 HUD frames, about 20 effects, 4 map icons and about 12 character files. **Nothing else changes:** all backdrops, towns, buildings, props, maps, ground and nearly all characters and portraits stay.

## Why a rework
A review of all 900-odd images (Dec 2026): the big painted backdrops, the towns, buildings, props, NPCs and most portraits and enemies already look good. The cheap, gacha-game feel comes from a few groups that the player sees all the time: the skill and item icons, the HUD frames, the hit and ultimate effects, a few framed map icons and a few over-designed characters. Remaking these few groups changes how the whole game feels.

## A. Skill, item and status icons (`resources/static/play/art/ui/`), most important
Today every icon is a glossy picture inside a thick gold frame with a radial burst behind it. New icons: **128 x 128 px, transparent, NO frame, NO background burst**. One clear object or gesture, drawn like a small painted woodcut or ink seal: a few confident shapes, two or three tones of light, one accent colour. The game's slot art supplies the frame. All icons must look like one family.
- **Warrior:** icon-warrior-cleave (a broad blade mid-arc), icon-warrior-execute (a sword driven down into earth), icon-warrior-guard (a shield braced low), icon-warrior-last-stand (a cracked shield still standing), icon-warrior-shield-bash (a shield edge striking), icon-warrior-war-cry (a battle horn, not a screaming face), icon-warrior-whirlwind (a blade circling, wind lines), icon-warrior-charge (a boot and dust trail).
- **Mage:** icon-mage-arcane-missile, icon-mage-blink (a fading footprint and a folded paper talisman), icon-mage-chain-lightning (a forked branch of light between two points), icon-mage-fireball (a single cupped flame), icon-mage-focus (a still candle flame), icon-mage-frostbolt (one clean icicle), icon-mage-mana-shield (a thin ward circle), icon-mage-meteor (a stone falling with a short ember tail).
- **Cleric:** icon-cleric-focus, icon-cleric-holy-light (a lantern's beam), icon-cleric-judgement (a balance scale, simple), icon-cleric-prayer (folded hands with a small light), icon-cleric-purify (water poured from a bowl), icon-cleric-renew (a sprouting leaf), icon-cleric-sanctuary (a small chapel arch), icon-cleric-smite (a sun sigil on a hammer head).
- **Rogue:** icon-rogue-backstab, icon-rogue-deathmark (an ink brush mark, not a red target), icon-rogue-evade (a cloak swirling), icon-rogue-focus (a narrowed eye in shadow), icon-rogue-poison-blade (a dagger with one green drop), icon-rogue-shadow-step (footprints fading), icon-rogue-smoke-bomb (a clay pot with smoke), icon-rogue-twin-strike (two short blades crossed).
- **Nine Peaks:** icon-cultivation-azure-wave-palm, -breakthrough-crack (a crack in jade with light inside), -crane-descends (one crane, wings folded in a dive), -drifting-cloud-steps, -falling-leaf-blade, -flowing-water-palm, -golden-bell-breath (a small bronze bell, not a glowing man), -heart-demon-mask (a cracked mirror, not a red demon face), -heaven-splitting-fist, -heavens-pillar-sword, -inner-breath, -iron-bell-body, -iron-root-stance, -meditation-lotus (a single lotus on still water), -merit (a jade token), -sect-seal (a stone seal stamp), -spirit-pill, and the pill families -foundation-pill, -foundation-pill-2, -3, -4 and -qi-pill, -qi-pill-2, -3, -4 (small pills in a paper packet or a ceramic dish, growing richer by tier through material and colour, not size or glow; no dragons).
- **Items:** icon-items-amulet, -axe, -blue-potion, -daggers, -gem, -herb, -leather-coat, -mace, -ore, -plate-armour, -red-potion, -ring, -robe, -scroll, -staff, -sword.
- **Status:** icon-status-bleed, -burn, -closed-eye, -guard, -poison (a green drop, no skull), -stun (a small spiral, no cartoon stars), -ward, -weaken.
- **Rarity frames:** icon-rarity-common, -rare, -epic, -legendary: 128 x 128 thin frames of dark wood with a single coloured inlay line (grey, river blue, plum, warm amber). No thick gold.
- **status-icons.png** (folder `combat/`): one strip of 8 cells of 128 x 128 with the same 8 status icons, in the order bleed, burn, closed-eye, guard, poison, stun, ward, weaken.

## B. HUD and menu frames (`ui/`)
Same sizes as today (roughly as given), same layout so the game lines up: dark lacquered wood, thin brass or ink edging, a little carved detail in the corners at most. No dragons, no skulls, no red-and-gold, no glossy bars.
- **ui-hud-player-frame.png** (1000 x 235): portrait circle on the left with a slim plaque to its right for two bars.
- **ui-bar-enemy.png** (970 x 285): a slim plaque for the enemy's name and health; menace through a dark iron tone, not a skull.
- **ui-bar-health.png**, **ui-bar-resource.png** (916 x 114): two cells stacked (full above, empty below); fill is a soft painted colour (deep rose for health, river blue for resource) with a faint wash, no candy shine.
- **ui-stamina-bar.png** (1150 x 126), **ui-technique-slot.png** (433 x 165), **ui-hotbar-slot.png** (418 x 213), **ui-potion-slot.png** (434 x 160): thin wooden slot frames; empty inside.
- **ui-minimap-frame.png** (260 x 250), **ui-dialog-box.png** (630 x 230), **ui-hazard-panel.png** (260 x 260): folded paper or dark wood panels with calm edges.
- **ui-flow-pips.png**: 2 cells of 134 x 152 (empty, full): a small carved jade bead, plain then softly lit.
- **ui-quest-marker.png** (288 x 129, 2 cells): a small paper lantern tag, not a gold diamond.
- **ui-mount-badge.png**, **ui-town-icons-cind.png**, **ui-town-icons-peaks.png**: same cell counts as today, in the new icon style, no thick round gold rims.

## C. Combat effects (`combat/`)
The slim health bar and name over the enemy are now drawn quietly in code (Dec 2026), so no art is needed for them.
Same strip sizes and cell counts as Part 10 (cells 192 x 192, ultimates 384 x 192), drawn facing right. The new rule: **an effect never hides the fighters**. Most of each frame stays transparent; the brightest part is small; colours are the kingdom palette with one accent.
- **fx-hit-sparks.png** (6), **fx-hit-crit.png** (6): a short ink-brush flick with a few embers; the crit adds a second crossing stroke. No four-point stars.
- **fx-move-bash.png** (6): a dust ring and a thump of air lines, no star.
- **fx-counter.png** (6): two blades meeting with a short arc of sparks, no explosion.
- **fx-shield-break.png** (8): a translucent ward of paper talismans tearing and drifting apart, no blue clip-art shield.
- **fx-enemy-windup.png** (6): dark smoke gathering inward with a faint ember core, no magenta vortex.
- **fx-charge-ring.png** (6): dust and wind circling the hero's feet, no gold halo.
- **fx-move-focus.png** (6): breath-like mist drawn in toward the hero, no purple sparkle rings.
- **fx-perfect-dodge.png** (6): a clean afterimage silhouette fading in pale ink.
- **fx-realm-auras.png** (same cells as today): calm heat-haze or mist around the body, one hue per realm, no red dragon.
- **enemy-elite-glow.png**: a faint dark smoky outline, not a bright orange glow.
- Ultimates: **fx-ult-mountain-falls.png**, **fx-ult-heavens-ruin.png**, **fx-ult-dawn-verdict.png**, **fx-ult-unseen-hundred.png** (10 to 12 cells of 384 x 192). Grand and beautiful through scale and motion: a mountain-shaped ink stroke falling; snow and starlight drifting down then collapsing; dawn light breaking through cloud in long soft rays (no giant gold wings); a hundred pale ink cuts appearing at once. Under 60% of each frame lit.

## D. Framed map and town icons (`world/`)
Make these match the frameless ones (town-icon-bellrest, -gull-harbour, -reedwater, -skyrest): **town-icon-capital.png**, **town-icon-cloudgate.png**, **town-icon-harbour.png**, **town-icon-village.png**: the place as a small diorama on transparent ground, no gold frame. Also **ui-landmark-icons.png** if it has frames.

- **ui-ledge-stone.png** (folder `ui/`): one 144 x 40 px stone shelf seen from the side, weathered grey-brown stone with a little moss on top, transparent background. Co-op heroes jump onto it; today it's a plain drawn shelf over the painted backdrop.

## E. Backdrops and buildings: keep
The big painted backdrops are the game's best art and stay as they are. The houses and town buildings also stay. For **new** buildings only, go one step simpler and smaller: fewer ornaments, less gold trim and fewer flags, so a town reads as lived-in rather than grand.

## F. Characters to restyle (same names and sizes as today; same pose families)
- **boss-ashen-moon-envoy.png**, **boss-ashen-moon-sovereign.png**, **portrait-ashen-moon-envoy*.png** and **portrait-ashen-moon-sovereign*.png**: elegant and cold, dark grey and silver, less lavish purple and frills.
- **npc-matriarch-crimson-lotus.png**, **portrait-matriarch-crimson-lotus*.png** (both portrait files: the second is the alternate expression): a dignified sect leader in layered robes, not a pin-up.
- **enemy-demon-tiger.png**: a heavy tiger with ink-stripe markings, no neon purple.
- **sect-emblems.png**: flat carved seals on paper, not glossy medallions.
- **portrait-merchant-dal*.png**, **portrait-merchant-bertram*.png**, **portrait-abbot-iron-bell*.png**: warm and characterful, less caricature.

## G. Calm ground fills
For each ground: **ONE 512x512 seamless texture** (wraps left to right and top to bottom), mostly low-contrast ground (grass, soil, gravel, stone) with **small, irregular, unevenly spaced** detail: no object bigger than about 24 px, no object in the centre of a 128 px square, nothing repeated on a regular spacing. It should look the same at a glance everywhere, like real ground seen from above.
- **ground-v3-woods.png**, **ground-v3-crown-grass.png**, **ground-v3-highland-rock.png**, **ground-v3-heath.png**, **ground-v3-barrens.png**, **ground-v3-coast.png**, **ground-v3-fens.png**, **ground-v3-march.png**, **ground-v3-cloudfoot.png**, **ground-v3-jade-gorge.png**, **ground-v3-sect-stone.png**, **ground-v3-ridge.png**.

The big motifs (heather bushes, boulders, ferns, blossoms) should come as **separate scatter objects** instead: one strip per ground, 8 cells of 64x64, transparent background, each object standing on its cell's bottom edge: **ground-v3-objects-<same name>.png**. Code sprinkles them at random, so they never line up.

## H. Soft borders between regions
For each pair of neighbouring grounds: **ONE 512x128 strip** that blends ground A (top) into ground B (bottom) over the full height with a ragged, natural edge (tufts and stones crossing over), seamless left to right:
- **ground-v3-border-woods-highland-rock.png**, **...-highland-rock-heath**, **...-heath-march**, **...-march-cloudfoot**, **...-cloudfoot-jade-gorge**, **...-jade-gorge-sect-stone**, **...-sect-stone-ridge**, **...-crown-grass-highland-rock**, **...-woods-crown-grass**, **...-heath-barrens**, **...-barrens-march**, **...-coast-woods**, **...-crown-grass-fens**, **...-fens-barrens**, **...-coast-crown-grass**, **...-fens-march**, **...-coast-fens**.

## I. Shore edges (redo)
The current `ground-v2-shore-edges.png` can't be used: its shoreline runs across cell borders, so the cut tiles don't meet. Please redo it as **ground-v3-shore.png**, 512 x 512, a 4 x 4 grid of 128 px cells where **every cell stands alone**: wherever a cell's border is water it is water all along that border, and wherever it is sand it is sand all along it.
- Row 1: four plain wet-sand fills.
- Row 2: straight edges, water on the top, right, bottom and left in turn (sand fills the rest).
- Row 3: outer corners, water filling the top-left, top-right, bottom-right and bottom-left in turn: a curved bank, sand meeting the cell edges only on the two sides away from the corner.
- Row 4: inner corners, a small bite of water in the top-left, top-right, bottom-right and bottom-left corner only.
Soft wet sand with a thin foam line, the same water colour as `ground-v2-water.png`. No shells larger than a fingertip.
