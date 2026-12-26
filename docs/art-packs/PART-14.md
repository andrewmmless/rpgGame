# Part 14: the chosen style, and what was built after Part 13

Paste the ChatGPT block from `STYLE.md` first, and attach the outlined pixel hero you picked as the reference for every
character. Same hero, same palette, same outline in every frame.

## A. Test before anything else (`art/anim/`)
The Nine Peaks saber hero, facing right, see-through background, four equal cells in one row, feet on the same line.
1. `hero-saber-walk4`: a 4-frame walk.
2. `hero-saber-attack4`: a 4-frame cut: ready, wind-up, strike, recover.

Do not make B to D until these look right in the game at phone size.

## B. Dog and cat (`art/ninepeaks/`)
Stand-ins are in the game now. `pet-dog-walk4`, `pet-cat-walk4`: four walking frames. `pet-dog-sit`, `pet-cat-sit`: one still.

## C. Squires and disciples (`art/portraits/`, hand-painted, 256 x 256)
They gather for you; none has a face yet. Cindergard squires: `portrait-wil` (woodcutting), `portrait-odo` (mining),
`portrait-tamsin` (fishing). Nine Peaks disciples: `portrait-han` (woodcutting), `portrait-mei` (mining), `portrait-bo`
(fishing, the youngest).

## D. Hidden places (`art/ui/`, 128 x 128)
The puzzles are plain buttons now. `puzzle-bell`, `puzzle-bell-ringing`, `puzzle-lamp-lit`, `puzzle-lamp-dark`,
`puzzle-stone`, `puzzle-stone-sunk`.
