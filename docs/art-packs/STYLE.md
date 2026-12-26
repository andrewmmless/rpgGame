# Wayfarer house style: beautiful but cozy

This is the art direction for every pack from Part 11 on. Andrew settled the style on 2026-12-26: outlined pixel art wins over the hand-painted world-sprite test. Keep all existing assets; introduce the refined style gradually. Paste the **ChatGPT block** at the top of every art chat, before the file list. Older packs (Parts 1 to 10) predate it; `PART-11.md` lists which of their files get remade.

## What we want, in one line
It should look amazing: rich, polished, painterly pixel art with beautiful light and real craft, the kind of screen you stop to look at. But it's beautiful the way a cozy illustrated storybook is, through taste and restraint, not noise. The opposite of a badly designed gacha game that buries everything in gold, glow and clutter.

**Do not overcorrect into dull.** Muted does not mean grey or flat. Keep depth, atmosphere, lovely colour harmony, glowing windows at dusk, light through mist, detailed hand-made textures. Spend the detail where the eye should go and let the rest breathe.

## Hero animation gate (2026-12-26)
Before generating any more art, make only the chosen Nine Peaks swordsman's four-frame walk and four-frame attack from Andrew's selected outlined pixel hero reference. Keep the existing art untouched. Preview both strips against real game backgrounds at the actual in-game sprite size in phone portrait and landscape layouts; check identity, silhouette, clear poses, foot alignment, animation timing and clipping. Use an isolated/local preview, not a Render deploy. Record the result and wait for Andrew if a real-device check is needed. Only move on to later art after this test passes.

## What made some art feel cheap (avoid all of this)
- Thick shiny gold frames, bevels, gems and glossy highlights on icons and HUD pieces.
- Radial god-ray bursts, lens flares, four-point starbursts and sparkle confetti behind everything.
- Neon magenta, electric purple and pure saturated red/gold as main colours.
- Small art (icons, frames, effects) crammed with lanterns, flags, blossoms and gold trim all at once.
- Characters screaming, leering or posing; pin-up outfits; chibi caricatures; glowing eyes on people.
- Effects bigger and brighter than the fighters, so the screen turns to white glare.
- Too much detail everywhere, with no calm space for the eye to rest.

## ChatGPT block (copy this exactly)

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

## What already hits the mark
The big painted backdrops (bamboo sea, cloud gate, misty stair, harbours, Cindergard cathedral and woods) are the quality bar. The towns and buildings are good; new buildings should be one step simpler and smaller (less trim, fewer flags) so towns feel lived-in, not grand.

## Per kingdom
- **Cindergard (holy kingdom):** cream limestone, slate-blue roofs, warm candlelight, oak and brass, autumn leaves. The sun sigil appears only on official buildings and banners, not on every barrel and crate.
- **The Nine Peaks (martial kingdom):** ink-wash mountains, mist, pale jade, grey slate, weathered wood, rice paper. Red is an accent for one gate or one lantern per scene, not the base colour. Plum blossom sparingly. Sect power is shown through calm discipline (a straight back, a still blade), not glowing auras.
- **The Academy (shared city):** warm sandstone, green copper roofs, ivy, dark oak, brass lamps; calm and scholarly, owned by no kingdom.
- **The Wilds:** moss green, bark brown, river blue, fur cream, birch white, golden grass, one campfire-orange accent; log lodges and carved totems. The Rot is a sickly grey-violet, used sparingly.
- **Monsters and bosses** may be stranger and darker, but use the same muted palette: menace comes from shape and size, not neon.

## Effects in code
Code follows the same rule: additive effect art plays at 78% opacity (`FX_SOFT` in `art.js`), ultimates are drawn smaller, and the white screen flash and heavy screen shake are toned down (`moves.js`).

# Making and checking art

## Choose visual references

Paths below are relative to [the art directory](../../resources/static/play/art/). Open the actual images. Use one reference for shape and lighting and another for the local culture or character if needed.

| Asset | Reference | What to match |
| --- | --- | --- |
| Nine Peaks street | ninepeaks/bldg-herb-shop.png | Visible roof plane and right wall, dark eaves, separate slate highlights, stepped stone base |
| Nine Peaks room | ninepeaks/int-peaks-herbshop.png | Hanging stock, lateral sunlight, quiet floor around the entrance |
| Cindergard | ninepeaks/bldg-cind-lodge.png and ninepeaks/int-cind-lodge.png | Pale masonry, strong blue cloth, warm firelight, carved oak |
| New swordsman identity | `docs/art-packs/references/hero-saber-official.png` (repository path, not art-directory relative) | Andrew's exact approved outlined-pixel reference: match costume, face, hair, one red accent and saber in every new frame |
| Existing hero identity (before animation test) | ninepeaks/hero-saber.png | Hair knot, red ties, robe layers and weapon silhouette |
| Mounted motion | anim/hero-priest-ride-gallop4.png | Four equal cells, rightward travel, horse and rider moving together |
| Map symbols | ui/ui-town-icons-peaks.png | Shape, spacing and contrast at small size |

## Crispness and colour

Think in large connected shapes first. At town scale the roof, entrance and one identifying prop should survive. At full size the player can discover the ceramic jars or the knots in a fishing net.

- Use light from the upper left. Separate the sunlit roof, shaded wall and deepest doorway with distinct values. Place a narrow highlight on exposed ridges and a dark contact shadow under each overhang.
- Build edges with deliberate pixel steps and a thin dark contour. Keep highlights in clusters. Avoid airbrushed gradients, bloom across silhouettes, noisy grain and blurry outlines. Regenerate a soft source before trying to sharpen it.
- Give Nine Peaks slate, jade, cream, ink, lacquer red and restrained gold. Use bamboo, latticework, upturned eaves, mist and river craft where they serve the location.
- Give Cindergard ivory stone, oak, royal blue, gold, autumn leaves and ember light. In the March use weathered wood, rope, wheat, sage and muted stone. Keep local symbols consistent inside and out.
- Use original designs. Leave lettering, labels, watermarks and UI text out of painted scenes. Use pictorial signs.

## Compose for play

**Exteriors.** Use an elevated three-quarter view. Show the roof and a side wall. Keep the threshold near bottom centre, accessible from the street. Leave clear space around the entire silhouette including flags, stairs and tree tips. A general store can show bolts of cloth and pottery. A barracks needs a different outline, such as a watchtower and spear rack. Check for accidental copies of the reference building.

**Interiors.** Frame a 16∶9 stage with back and side walls and a bottom-centre exit. Keep the arrival area readable under the player. Place stock and furniture around the edges, with one strong focal point beyond the threshold. Keep separately rendered people out of the background. Match the outside location through a window or a repeated material.

**Characters and animation.** Lock costume, weapon, proportions, palette and camera across frames. Keep slightly chunkier adult silhouettes readable on phones, with one consistent class accent and a confident outline. Use purposeful anticipation, impact and recovery in combat rather than glow. Draw the action poses individually. Anchor feet to a common ground line and allow room for trailing cloth. In a gallop show gathering, extension, suspension and landing. Let the rider follow the saddle. For idle motion keep planted hooves steady while the horse breathes, lifts its head or swishes its tail. Preview the last-to-first transition.

**Terrain and maps.** Follow the specified tile order. For Part 8 use four fills, four straight edges, four outer corners and four inner corners. Test repeated fills and connected turns side by side. Match coastlines, roads and region order to the map plan. Keep navigational labels separate.

**Icons and effects.** Check silhouettes on light and dark surfaces. Align variants to the same centre and preserve the empty state. Keep combat effects clear of the actor's face and readable against bright terrain.

## Generation and export

1. Check for existing filenames across all art folders. Preserve approved files. Pick a strong visual anchor from the table and include it with the brief.
2. Spend individual renders on hero designs and major scenes. Batch related buildings in small groups with generous gutters. Split crowded sheets if tiny features merge.
3. Inspect each crop at native size and at its intended display size beside an existing asset. Compare roof edges, contrast, apparent scale and door position. Check all four borders for neighbouring pixels. Examine transparent edges against white, charcoal and grass.
4. Preserve native detail. Use nearest-neighbour for integer pixel scaling. Remove any temporary key colour and edge fringe. Keep sprites transparent and full-room backgrounds opaque. Preserve uniform frame cells when trimming strips.
5. Export the exact lowercase PNG stem and matching WebP where the neighbouring assets use both. Decode both, compare dimensions and alpha, then preview the exported files. Check the manifest and renderer separately. Record any pending integration and browser checks in `QUEUE.md`.

## Reusable building brief

> Draw an original Wayfarer [region] [building] using the attached [reference] for camera, pixel scale, material shading and edge definition. Show the roof and right wall from an elevated three-quarter angle. Use [local materials], a clearly visible lower-centre entrance and [signature prop]. Give the upper-left edges crisp highlights and the eaves deep stepped shadows. Keep the full silhouette inside a generous transparent margin. No text, people, soft focus or scenery beyond the base.

## Sheet sizes already in use
| Folder | Layout |
|---|---|
| `tiles` | 128x128 cells in a 4x4 sheet: fills, straight edges, outer corners, inner corners. Corner order: TL, TR, BL, BR |
| `world` | Scenery strips: six 64x72 cells, bottom-aligned |
| `combat` | Techniques and hits: 192x192 cells. Ultimates: ten 384x192 cells. Natal weapons: four 96x96 stages |
| `anim` | Hero cast4, heavy4 and ult6: 204x184 cells. Riding strips: four 226x186 cells. Align by the feet |
| `ninepeaks` | Rooms: opaque 672x378, exit at bottom centre |
