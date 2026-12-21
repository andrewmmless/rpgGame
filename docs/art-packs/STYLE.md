# Wayfarer house style: beautiful but cozy

This is the art direction for every pack from Part 11 on. Paste the **ChatGPT block** at the top of every art chat, before the file list. Older packs (Parts 1 to 10) predate it; `PART-11.md` lists which of their files get remade.

## What we want, in one line
It should look amazing: rich, polished, painterly pixel art with beautiful light and real craft, the kind of screen you stop to look at. But it's beautiful the way a cozy illustrated storybook is, through taste and restraint, not noise. The opposite of a badly designed gacha game that buries everything in gold, glow and clutter.

**Do not overcorrect into dull.** Muted does not mean grey or flat. Keep depth, atmosphere, lovely colour harmony, glowing windows at dusk, light through mist, detailed hand-made textures. Spend the detail where the eye should go and let the rest breathe.

## What made some art feel cheap (avoid all of this)
- Thick shiny gold frames, bevels, gems and glossy highlights on icons and HUD pieces.
- Radial god-ray bursts, lens flares, four-point starbursts and sparkle confetti behind everything.
- Neon magenta, electric purple and pure saturated red/gold as main colours.
- Small art (icons, frames, effects) crammed with lanterns, flags, blossoms and gold trim all at once.
- Characters screaming, leering or posing; pin-up outfits; chibi caricatures; glowing eyes on people.
- Effects bigger and brighter than the fighters, so the screen turns to white glare.
- Too much detail everywhere, with no calm space for the eye to rest.

## ChatGPT block (copy this exactly)

> **STYLE for every image in this chat: "beautiful but cozy" pixel art. Aim for stunning, polished, premium-looking art, beautiful through taste and harmony, never through clutter or glare.**
> - Crisp pixel art with clean square pixels and a thin dark outline (warm dark brown, not black). Light from the top-left. No blur, no anti-aliased gradients, no lens flares.
> - Mood: a gorgeous illustrated storybook. Rich atmosphere and depth, golden-hour or misty light, lived-in and hand-made. Inviting and wondrous, never loud or cheap.
> - Colour: harmonious, warm and natural, with rich but not oversaturated tones and soft value contrast between near and far. Ink, slate, moss, jade, rice-paper cream, warm wood, soft brick. At most ONE accent colour per image, used sparingly. No neon, no magenta, no electric purple, no pure saturated red or gold.
> - Shapes: readable shapes with a strong silhouette that still reads at small size. Leave some calm space. Big backdrops keep the rich, detailed painted look of the existing Wayfarer backdrops (those are the reference for quality); small art (icons, frames, effects) stays simple.
> - Glow: only where there is a real light source (a lamp, a flame, a spell's core), small and soft. No radial burst backgrounds, no sparkle confetti, no starbursts.
> - People: natural proportions, practical clothes, calm or gently expressive faces. No screaming, no pin-up outfits, no chibi.
> - Frames and UI: thin, quiet borders of dark lacquered wood, carved stone, ink line or folded paper. No thick gold, no gems, no bevels, no skulls or dragons on frames.
> - Effects: brush strokes, ink, mist, embers, petals, paper talismans and soft light, mostly translucent, never larger than needed. Power reads through shape and motion, not brightness.
> - No text, letters, numbers, signatures or watermarks. Transparent background (or plain flat magenta #FF00FF if transparency fails), one subject, centred, fully visible.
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
