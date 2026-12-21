# Art pack Part 11: natural ground (no visible grid)

Match the existing pixel-art style (Parts 1 to 10). No text. Name files exactly as listed.

## Why
The Part 10 `ground-v2-*` sheets put one big motif (a boulder, a heather bush, an acorn cluster) in the middle of each 128 px cell. On the map, cells sit side by side, so the motifs line up in rows and columns and the ground reads as a grid. Code now staggers the blocks and favours the calmest cells, which helps on rock but not enough on heath, Cloudfoot, Jade Gorge and the woods.

## A. Calm ground fills (most important)
For each ground: **ONE 512x512 seamless texture** (wraps left to right and top to bottom), mostly low-contrast ground (grass, soil, gravel, stone) with **small, irregular, unevenly spaced** detail: no object bigger than about 24 px, no object in the centre of a 128 px square, nothing repeated on a regular spacing. It should look the same at a glance everywhere, like real ground seen from above.
- **ground-v3-woods.png**, **ground-v3-crown-grass.png**, **ground-v3-highland-rock.png**, **ground-v3-heath.png**, **ground-v3-barrens.png**, **ground-v3-coast.png**, **ground-v3-fens.png**, **ground-v3-march.png**, **ground-v3-cloudfoot.png**, **ground-v3-jade-gorge.png**, **ground-v3-sect-stone.png**, **ground-v3-ridge.png**.

The big motifs (heather bushes, boulders, ferns, blossoms) should come as **separate scatter objects** instead: one strip per ground, 8 cells of 64x64, transparent background, each object standing on its cell's bottom edge: **ground-v3-objects-<same name>.png**. Code sprinkles them at random, so they never line up.

## B. Soft borders between regions
For each pair of neighbouring grounds: **ONE 512x128 strip** that blends ground A (top) into ground B (bottom) over the full height with a ragged, natural edge (tufts and stones crossing over), seamless left to right:
- **ground-v3-border-woods-highland-rock.png**, **...-highland-rock-heath**, **...-heath-march**, **...-march-cloudfoot**, **...-cloudfoot-jade-gorge**, **...-jade-gorge-sect-stone**, **...-sect-stone-ridge**, **...-crown-grass-highland-rock**, **...-woods-crown-grass**, **...-heath-barrens**, **...-barrens-march**, **...-coast-woods**, **...-crown-grass-fens**, **...-fens-barrens**, **...-coast-crown-grass**, **...-fens-march**, **...-coast-fens**.
