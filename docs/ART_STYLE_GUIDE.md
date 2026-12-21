# Wayfarer art guide

Use this before generating, cutting or accepting game art. Start with the relevant brief in [art-packs](art-packs/) for the subject, filename, frame count and destination. Compare against shipped artwork before choosing a camera angle or level of detail.

## Choose visual references

Paths below are relative to [the art directory](../resources/static/play/art/). Open the actual images. Use one reference for shape and lighting and another for the local culture or character if needed.

| Asset | Reference | What to match |
| --- | --- | --- |
| Nine Peaks street | ninepeaks/bldg-herb-shop.png | Visible roof plane and right wall, dark eaves, separate slate highlights, stepped stone base |
| Nine Peaks room | ninepeaks/int-peaks-herbshop.png | Hanging stock, lateral sunlight, quiet floor around the entrance |
| Cindergard | ninepeaks/bldg-cind-lodge.png and ninepeaks/int-cind-lodge.png | Pale masonry, strong blue cloth, warm firelight, carved oak |
| Hero identity | ninepeaks/hero-saber.png | Hair knot, red ties, robe layers and weapon silhouette |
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

**Characters and animation.** Lock costume, weapon, proportions, palette and camera across frames. Draw the action poses individually. Anchor feet to a common ground line and allow room for trailing cloth. In a gallop show gathering, extension, suspension and landing. Let the rider follow the saddle. For idle motion keep planted hooves steady while the horse breathes, lifts its head or swishes its tail. Preview the last-to-first transition.

**Terrain and maps.** Follow the specified tile order. For Part 8 use four fills, four straight edges, four outer corners and four inner corners. Test repeated fills and connected turns side by side. Match coastlines, roads and region order to the map plan. Keep navigational labels separate.

**Icons and effects.** Check silhouettes on light and dark surfaces. Align variants to the same centre and preserve the empty state. Keep combat effects clear of the actor's face and readable against bright terrain.

## Generation and export

1. Check for existing filenames across all art folders. Preserve approved files. Pick a strong visual anchor from the table and include it with the brief.
2. Spend individual renders on hero designs and major scenes. Batch related buildings in small groups with generous gutters. Split crowded sheets if tiny features merge.
3. Inspect each crop at native size and at its intended display size beside an existing asset. Compare roof edges, contrast, apparent scale and door position. Check all four borders for neighbouring pixels. Examine transparent edges against white, charcoal and grass.
4. Preserve native detail. Use nearest-neighbour for integer pixel scaling. Remove any temporary key colour and edge fringe. Keep sprites transparent and full-room backgrounds opaque. Preserve uniform frame cells when trimming strips.
5. Export the exact lowercase PNG stem and matching WebP where the neighbouring assets use both. Decode both, compare dimensions and alpha, then preview the exported files. Check the manifest and renderer separately. Record any pending integration and browser checks in [Claude's handoff](CLAUDE_ART_HANDOFF.md).

## Reusable building brief

> Draw an original Wayfarer [region] [building] using the attached [reference] for camera, pixel scale, material shading and edge definition. Show the roof and right wall from an elevated three-quarter angle. Use [local materials], a clearly visible lower-centre entrance and [signature prop]. Give the upper-left edges crisp highlights and the eaves deep stepped shadows. Keep the full silhouette inside a generous transparent margin. No text, people, soft focus or scenery beyond the base.
