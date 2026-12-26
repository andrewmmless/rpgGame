# Outlined-pixel hero animation test

**Reference:** `references/hero-saber-official.png` (Andrew's confirmed original PNG, 1024 × 1536; SHA-256 `abdfa8ded7f221d94784164e251a7e7c6c866b4c39c1a7144f706a2ad120f669`). The identical runtime copy is at `resources/static/play/art/reference/hero-saber-official.png`. Use `/play/index.html?hero-preview=saber` on the art-test branch to preview the local Nine Peaks swordsman's standing pose at actual game size. Normal gameplay is unchanged; existing animation strips still play during movement or attacks. Keep the current in-game assets unchanged. Save the returned original sheets as `references/hero-saber-walk4-test.png` and `references/hero-saber-attack4-test.png`. These are test sources, not live asset replacements.

Use the following prompt directly in the image-generation tool with the official reference attached when Andrew says "Wayfarer art" (see `AGENTS.md`). No separate art chat or manual prompt copy is required. Generate one missing sheet at a time, save each original immediately, and resume on "next". If Andrew supplies a sheet instead, save it and skip generation.

---

I'm developing Wayfarer, an original 2D RPG. Use my attached hero as the exact character reference for both animation sheets.

**STYLE for every image in this chat: "beautiful but cozy" outlined pixel art. Aim for stunning, polished, premium-looking art, beautiful through taste and harmony, never through clutter or glare.**
- Crisp pixel art with clean square pixels and a thin, confident dark outline (warm dark brown, not black) that survives at phone size. Use deliberate square-pixel steps, never soft painted edges on world sprites. Light from the top-left. No blur, no anti-aliased gradients, no lens flares.
- Mood: a gorgeous illustrated storybook. Rich atmosphere and depth, golden-hour or misty light, lived-in and hand-made. Inviting and wondrous, never loud or cheap.
- Colour: harmonious, warm and natural, with rich but not oversaturated tones and soft value contrast between near and far. Ink, slate, moss, jade, rice-paper cream, warm wood, soft brick. At most ONE accent colour per image, used sparingly; each hero class has one recognizable accent, consistent across its animations and outfits. No neon, no magenta, no electric purple, no pure saturated red or gold.
- Shapes: readable shapes with a strong silhouette that still reads at actual gameplay size on a phone. Leave some calm space. Environments and big backdrops use rich painterly-pixel rendering with the detailed atmosphere of the existing Wayfarer backdrops (those are the reference for quality); small art (icons, frames, effects) stays simple.
- Glow: only where there is a real light source (a lamp, a flame, a spell's core), small and soft. No radial burst backgrounds, no sparkle confetti, no starbursts.
- People: slightly chunkier natural adult proportions, practical clothes, calm or gently expressive faces. Keep limbs, hands and weapons distinct at phone size. Portraits are the exception to the sprite rendering: more detailed hand-painted head-and-shoulders portraits, faithful to the pixel character identity, palette and storybook mood. No screaming, no pin-up outfits, no chibi.
- Frames and UI: thin, quiet borders of dark lacquered wood, carved stone, ink line or folded paper. No thick gold, no gems, no bevels, no skulls or dragons on frames.
- Effects: brush strokes, ink, mist, embers, petals, paper talismans and soft light, mostly translucent, never larger than needed. Combat is expressive through readable poses, anticipation, impact and recovery; power reads through shape and motion, not brightness. No heavy glow or visual clutter.
- No text, letters, numbers, signatures or watermarks. Transparent background (or plain flat magenta #FF00FF if transparency fails), one subject, centred, fully visible (unless the brief specifies a scene or a sheet; obey its layout and background format).
- Original designs only: do not copy any existing game, comic, film, character or real religious figure.

## Character consistency

Preserve the attached swordsman's face, hair, topknot, red ties, slate and cream robes, saber, colour palette and proportions. Do not redesign him.

Both sheets must have:
- Exactly four equally sized cells in one horizontal row.
- Full-body characters facing right.
- Consistent character scale, pixel density and foot baseline.
- Transparent backgrounds.
- Sufficient space for the entire weapon and trailing clothing.
- No grid lines, labels or overlapping frames.
- Target cell proportions of 204 × 184 pixels. These images will be resized for the game.

## Image 1 — Four-frame walk

1. Right foot forward.
2. Passing position.
3. Left foot forward.
4. Opposite passing position.

Natural walking motion, subtle robe and hair movement, stable character identity and a seamless repeating cycle.

## Image 2 — Four-frame saber attack

1. Ready stance.
2. Wind-up with visible anticipation.
3. Powerful forward saber slash with clear body rotation and weight transfer.
4. Recovery toward the ready stance.

Make the attack feel decisive and satisfying through movement rather than flashy effects. No large glowing aura.

Generate only Image 1 first. Wait for me to say "next" before generating Image 2.

---

When both generated or supplied sheets are saved, save the originals beside the reference and test the animations in an isolated preview at real in-game hero size, against game backgrounds, on phone portrait and landscape layouts. Check identity, silhouette, foot alignment, timing and clipping. No additional art or Render deployment before the test passes. Preserve the existing game's art.
