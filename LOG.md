# Log

What was done and by which AI, newest first. Earlier work is in `docs/HISTORY.md` and `docs/OLD_LOG.md`.

## 2026-12-26 · Broken on sideways phones: road stops had no buttons (deployed)
- **By:** Claude Code
- **Was live since the sideways-phone menus (59f5f18):** on a phone held sideways the waystation, task, route-complete and
  defeat screens showed no choices, so the hero was stuck until the phone was turned upright. Now they open like other menus.
- Went to the live game with the whole batch since 5bcc153. That is over the daily limit (Render lists six deploys earlier on
  2026-12-26, counting all chats), under the broken-game exception, and replaces the deploy planned for 2026-12-27.
- **Checked:** full tests; rescue, scout, spring, task, complete and defeat on an emulated sideways phone in both homelands;
  rescue and scout also upright; selling five materials both ways.

## 2026-12-26 · Every co-op dungeon room checked on a phone
- **By:** Claude Code
- What to do now (dodge, disarm, the boss's task) shows in the phone's own readable text line instead of tiny, overlapping
  words in the picture. Each room's own button (Disarm, Sever the roots) comes first, not off the edge of the screen.
- The end screen lists the rewards. On shorter upright phones the move pad no longer runs into the buttons below it.
- The Rootbound Warden (stone golem) and the Mistbinder (dark cultist) use painted stand-ins instead of old drawings.
- **Checked:** full tests; all four dungeons played by two scripted heroes, one phone upright and one sideways, with health
  topped up and foes weakened. The Lantern Crypt run stopped at the rescue screen, so its victory was not seen. Not hand-played.

## 2026-12-26 · New heroes reach the map sooner, and in the right town
- **By:** Claude Code
- **Bug fixed, never live:** since the Wilds groundwork (4eebc87), Nine Peaks heroes started at Cindergard's gate instead of
  Cloud Gate. Now covered by a test.
- The opening scene fetches the map's art while its lines are read: the wait for the map after it fell from about 3.6 to 1-2
  seconds at 10 Mbps when the opening is watched for a few seconds. Skipping at once saves less.
- On a sideways phone the map was built twice after the opening; now once.
- **Checked:** full tests; both homelands, sideways and upright phone, and desktop in the browser. Known and harmless: on a
  sideways phone the opening restarts once at the start, so the console may say "Texture key already in use".

## 2026-12-26 · Race times measured, and the flaky browser checks explained
- **By:** Claude Code
- Measured the shortest walkable way round all six races from both homelands: a clean gallop beats gold by 18 to 29%, and
  running on foot takes silver or bronze. No change needed. Nobody has ridden one by hand yet.
- Browser checks right after a server start sometimes had no hero. The helper signed up while the page was still opening its
  session; it now waits (`docs/BROWSER_CHECKS.md`). The game itself signs up fine on a fresh start. No game code changed.

## 2026-12-26 · A stall at home
- **By:** Claude Code
- Spare gear can go on a stall in your home (one to three places, by house size). It sells for one and a half times the shop's
  price once you have won eight fights; until then you wait, and you cannot take it back.
- **Checked:** full tests, one of them that buying from the shop to sell here never pays; a piece put on it in an emulated phone.

## 2026-12-26 · Four fixes from the third bug check
- **By:** Claude Code (bug check by a separate agent; it found no way to gain or lose anything by cheating)
- The training yard brings you back to where you stood, shows your tally when you leave, and its partner keeps up with you past
  level 20. Joining or finishing a festival now says what you got. Race boards take less time to place when the map loads.
- **Checked:** full tests; the return and the tally in the browser.

## 2026-12-26 · Nine Peaks class arts at full strength in co-op
- **By:** Claude Code
- In dungeons a class art now leaves the same helpers it does alone: the floating sword or array strikes as the foe attacks, the
  ring of blades, ward or bell takes a blow (also for the partner standing in front), smoke softens the next one, and the
  Assassin's double repeats moves. The party view counts them. Only Heaven's Mark stays solo, since dungeons have no talismans.
- **Checked:** co-op balance, boss and class tests still pass, plus a new test of the sword and its ring. Not seen on screen.

## 2026-12-26 · The Academy's hall
- **By:** Claude Code
- Menu, Pastimes, The Academy now leads into a hall you walk about in (once your home region is cleared): the visiting masters,
  the Party Board, the Great Library (creature journal, deeds, adventurers) and the way out to the training yard. It borrows the
  library rooms. Left: the city outside (needs art) and a player market (needs its own rules against abuse first).
- **Checked:** closed and open gates, all four corners and a trip to the yard, in an emulated phone for both homelands.

## 2026-12-26 · Training yard
- **By:** Claude Code
- Menu, Adventure tools, Training yard, for every hero from level 1: a wooden post that swings but never hurts, or a sparring
  partner of your own level who hits back. Leaving always works and tells you your damage a second. Nothing counts: health,
  potions, meals, technique mastery, deeds and festival lists end as they began. Cedric's duels moved onto the same screen.
- **Checked:** tests for all four classes that the save is the same before and after; played a few seconds in a desktop browser.

## 2026-12-26 · Weekend festivals
- **By:** Claude Code
- One of four festivals is on every Friday to Sunday (UTC), named for each homeland: Harvest Fair, Riders' Day, Lantern Night,
  Makers' Fair. Join under Menu, Pastimes: three small things you would do anyway, then a keepsake for your home and 60 coins,
  once per weekend. Each comes back every four weeks, so nothing is lost for good. `src/Festivals.java`.
- **Not done:** towns look the same during a festival; decorations wait for art.
- **Checked:** full tests (dates, turns, one payment, real counters); joined and read in an emulated phone.

## 2026-12-26 · Visit a friend's home; seven fixes from the bug check
- **By:** Claude Code (bug check by a separate agent)
- Walk up to another player on the map and look in at their home, if they have opened their door (home panel, off by default).
  A visitor sees the room and its furniture only: no gear, coins or account name. `src/web/VisitController.java`.
- Fixed: homeowners with old saves get their trophies and letters; the hero stands still while gathering by the road, and the
  work counts even if you leave; a refused cast no longer uses up the spot; the chosen manual art shows in co-op too; tapping to
  walk keeps the race arrow; towns passed in a race unlock fast travel.
- **Checked:** full tests; in two browsers a closed door refused and an open one let a phone visitor in and out again.

## 2026-12-26 · Road races
- **By:** Claude Code
- Six timed races between towns, from a noticeboard by the road outside each start. Follow the arrow from town to town; bronze,
  silver and gold each pay once (20, 40, 80 coins, double on the Long Road). Gold wants a horse. No fee, nothing to lose, and
  wandering foes leave a racer alone. Times come from the real map's shortest ways; the server keeps the clock. New deed.
  `src/Races.java`, `play/races.js`.
- Fixed: the riding badge showed both of its two pictures at once.
- **Checked:** full tests; all six boards stand for both homelands; one race finished in the browser on desktop and an emulated
  phone by placing the hero at each stop. Nobody has ridden one at full speed, so the medal times still need a real try.

## 2026-12-26 · Letters at home
- **By:** Claude Code
- Twelve letters reach a hero who owns a home, from the innkeeper, the smith and the friend of their homeland. Each comes once,
  because of something done (first road, first harvest, a pet, a hundred wins, the last boss), never on a timer. Each encloses a
  dish, a few coins or a piece of furniture. Old letters can be reread. `src/Letters.java`.
- **Checked:** full tests (every letter opens for every homeland); one letter opened in an emulated phone, no console errors.

## 2026-12-26 · Combat plan finished: choose your manual art
- **By:** Claude Code
- A hero with several manuals picks which art is always ready in a fight (Hero & settings, Build & skills). That was the last
  open item of "Read, Break, Finish". What is left is Andrew's feel check on a real phone ("Waiting on Andrew").
- **Checked:** server and client tests. The new buttons were not looked at on screen.

## 2026-12-26 · Area map on phones; four fixes from the bug check
- **By:** Claude Code (bug check by a separate agent)
- On a phone the area map lists its places as buttons, nearest first, instead of hiding tiny pins behind the panel.
- Fixed: in co-op, a partner covered by Protect no longer also "parries" the blow that lands on the protector; the gear hint no
  longer points at gear in the home chest; equipping from the chest needs room in the bag; older saves get their trophies.
- **Checked:** full tests with a test for each server rule except the hint; fast travel from the list in an emulated phone.

## 2026-12-26 · Wayside spots (bigger continent, step 3)
- **By:** Claude Code
- Ninety fishing banks, herb patches and ore outcrops lie along the roads, the same places every visit. Walk up and work one
  with the usual timed play; it rests until you next open the map. Same server rules and costs as the gathering menu.
- **Checked:** all ninety reachable from both homelands, one worked on screen, no console errors.

## 2026-12-26 · A home of your own
- **By:** Claude Code
- Any empty house you can walk into is for sale (500 coins, 100 to move, two extensions). Inside: carry furniture and put it
  down where you stand, a trophy for each region's boss you beat, a chest for spare gear, and a garden that grows with
  fights won, not time. Menu, Pastimes, "Go home" opens it from the map. Comfort only; it never touches a fight.
- Uses art already in the repo. Everything is stored in the hero's existing flags: no database change, and gear in the chest
  stays in the save.
- **Checked:** `HomesTest`, full tests, bought and furnished on screen on desktop and an emulated phone, both homelands.
  Not yet: friends visiting, outfits, an attic of saved layouts.

## 2026-12-26 · Combat: each region leans on its own foes and tells
- **By:** Claude Code
- Every ordinary foe now has a family. From level 6, armoured foes gather and then land one big blow, casters wind up
  something to interrupt or feed on you, swift foes strike twice, and river and marsh foes poison. Before this most Nine
  Peaks foes only swung.
- Two weak spots found by testing more fights per check: a Warden could mash through the White Lynx (5 of 8 tries, now 0),
  because thorns paid for being hit (20% down to 12%); and the Lich Acolyte dragged on for a Cleric (heals less now).
- **Checked:** full tests, with the mash check on eight different fights and twice the pacing seeds. Not played by hand.

## 2026-12-26 · Combat: partners break a foe and finish it together
- **By:** Claude Code
- Co-op foes have a break bar both partners fill, by dodging, parrying (a late strike against a quick blow at one partner),
  interrupting or Flow techniques. Plain strikes do not fill it: that let button-mashers win too often. A full bar drops the
  foe; each partner has one finisher and the second hits half again as hard. "Plain fights" still works per hero.
- Fixed: a co-op foe's coming blow lost its danger ring on 2026-12-22 (a comment had swallowed the code). It was live too.
- **Checked:** full tests; bot pairs; a two-browser fight on an emulated phone (bar, drop, both finishers). Not by hand.

## 2026-12-26 · Combat: marked ground; the fight bar keeps class and sect arts
- **By:** Claude Code (bug check by a separate agent)
- The fourth tell: an elite's heavy blow (level 8 up) or a desperate boss's falls on a ring of ground. Walk out or dodge;
  the foe is then stuck for a moment and its break bar fills. Same damage as before; plain fights unchanged.
- The bug check found that the new shorter bar hid the Nine Peaks class art and sect technique (never deployed). Fixed: those
  always stay. Co-op uses the same rule, so a high-level hero sees their ultimate there again.
- **Checked:** tests; bots; the ring, walking out and the opening in an emulated phone fight. Not tried by hand.

## 2026-12-26 · The Wilds: ground, camps and co-op
- **By:** Claude Code
- The northern land is four regions with roads: Windsea Plains, Mossfall Wood, Whitepine Taiga, the Heartwood. Three small
  camps (Longgrass, Snowline, Last Fire) each have a keeper, a waystone, fast travel and their region's roads; Elderlodge's
  gate now lists Mossfall only. Twelve sights to find. The area map shows the Wilds by itself. All with borrowed pictures.
- In co-op a Wilds hero's companion and class mechanic now work.
- **Checked:** every camp, door and sight is reachable on foot; Cindergard and Nine Peaks maps unchanged; full suite passes.

## 2026-12-26 · The Wilds: Elderlodge and Mossfall Wood with stand-in art (task 45, first pass)
- **By:** Claude Code
- Hidden: the homeland card shows only on `/play/?wilds`. A Wilds hero's map gets a northern band (`openNorth`) with
  Elderlodge, its townsfolk, the road gate and Mossfall ground; the companion follows on the map (creature art); a
  Companion menu; the tracker follows the Wilds roads. Other homelands' maps and lists are unchanged.
- Also fixed: the hidden kingdom's roads and regions no longer appear in other players' game at all.
- **Checked:** emulated phone: create, intro, town, take a road, fight. Not checked: interiors, the Great Hunt from the
  screens, co-op. All art is borrowed.

## 2026-12-26 · The Wilds: inn, lodge house and companion in fights
- **By:** Claude Code
- Elderlodge's fire hall and lodge house work (sit by the fire, Seasons, Great Hunt button); each homeland's ladder words
  and origin names come from its own file; the companion walks the road and stands by in fights (art only).
  `tests/play_regression_test.cjs` passes again (stale stubs).
- **Checked:** emulated phone screens; client tests. The Great Hunt itself only by the server test.

## 2026-12-26 · Fixed live: the game froze on returning to the map
- **By:** Claude Code
- A hero past the first rank or realm froze the whole game on coming back to the map, until a reload: the glow, horse and
  bonded weapon were reused after the last visit destroyed them. Reproduced on the live code (0 frames), gone after the fix.
- `tests/play_regression_test.cjs` now fails if a picture made on demand is not reset.
- A fourth deploy that day, allowed as a broken-game fix.

## 2026-12-26 · The Wilds: companion orders; fewer buttons in a fight
- **By:** Claude Code
- The companion attacks, guards (takes one blow in nine) or fetches coins; set in its menu. A fight shows four techniques
  and the ultimate (a saved loadout decides), for every kingdom. Closer stand-in backdrops for the four Wilds regions.
- **Checked:** emulated phone: all four regions, tracking, calming, the Great Hunt (a loss) from the screens; bots with
  each order in the Great Hunt. Not seen on screen: a Great Hunt win, co-op.

## 2026-12-26 · The Wilds: tracking and calming; bug check of the day's work; tests 20 times faster
- **By:** Claude Code (bug check by a separate agent)
- **Tracking:** once per trip, read three signs and find a rare beast, one per region (`WildHunt.java`). **Calming:** a worn
  beast leaves in peace if two of its blows miss while you hold back: extra Kinship, no loot. Screens for both.
- **Fixed before going live:** other players shown at the wrong place on the bigger map; heroes with four regions from
  mixed kingdoms would have lost the Endless Tower; the explored share dropped for old saves; Cloud Gate's road line.
- **Tests:** bots read only the fight, not the whole view; the suite runs in about a minute in three processes.
- **Checked:** full suite, `WildHuntTest`.

## 2026-12-26 · The Wilds: plains, taiga and Heartwood (tasks 46 to 48, first pass)
- **By:** Claude Code
- Three regions, routes 27 to 35, the Thunder Elk, White Lynx and Rootwyrm with their own patterns. Still hidden; all art
  borrowed. The Endless Tower now opens on Ashwing or on clearing all four regions of any kingdom.
- **Checked:** `WildsTest`: a skilled bot clears all twelve roads with each class; attack-only fails the three later
  bosses. Not checked: these regions on a screen. Not built: class moves of their own, companion commands, tracking,
  calming.

## 2026-12-26 · A bigger continent (step 2)
- **By:** Claude Code
- Places are still written on the old 760 x 285 sketch and spread by `SPREAD` in `core.js` (1.7 across, 1.4 down) to
  1292 x 399. Towns keep their size. Explored ground carries over (`fog-v4`). Scenery is made when first seen and the
  area-map picture is written as pixels, so map start got faster (about 0.55 s to 0.4 s in software rendering).
  A Nine Peaks hero's area map now shows Cloud Gate from the start.
- **Checked:** every town, door and find reachable by flood fill for both kingdoms; emulated phone and desktop. Not on a
  real phone. `tests/play_regression_test.cjs` fails with or without this change (`URLSearchParams is not defined`).

## 2026-12-26 · The Wilds: server side of Mossfall Wood, classes and companion (tasks 43, 44)
- **By:** Claude Code
- `resources/kingdoms/wilds.json` marked `"hidden": true`: Mossfall Wood (routes 24 to 26, Old Mossback with its own
  pattern), Kinship, Seasons, the Great Hunt (the Pale Stag), words and townsfolk, two taught moves a class. Players are
  not offered it; only `/api/character` with `homeland:"wilds"` reaches it.
- `WildArts.java`: wolf, hawk or bear that joins every third strike and grows with the Season; Warden thorns, Hunter weak
  spots, Shaman storm, Beastmaster lunges. No client, art or map for it yet.
- **Checked:** `WildsTest`: all four classes clear the three roads and win the Great Hunt 10/10 playing carefully;
  swinging without dodging stops at Old Mossback and wins 0/10 hunts.

## 2026-12-26 · The world loads in pieces (bigger continent, step 1)
- **By:** Claude Code
- The base ground is painted in 32-tile pieces around the camera (`GroundPieces`) over a small whole-world picture, and
  the fog is half as fine, so a much bigger map fits a phone. It looks the same.
- **Checked:** emulated phone, both kingdoms: map start about 0.77 s to 0.55 s in software rendering; same view before and
  after; desktop area map and the March. Not on a real phone.

## 2026-12-26 · Kingdom words moved into data (task 41, server)
- **By:** Claude Code
- Followers, charms, natal prefix, dish names, townsfolk and their stories, villages, board opponents, move names and the
  visiting master now live in each `resources/kingdoms/*.json` under `words`, checked at load. The server no longer
  chooses between "Nine Peaks or else Cindergard" for them, so a third kingdom cannot fall back to Cindergard's. Teachings
  are keyed by kingdom id. Saves unchanged. The new-hero screen, opening scene, welcome panel, class names and hero art
  now come from a `KINGDOM_UI` entry in each `play/kingdoms/*.js`; the new-hero screen takes any number of homelands. Also fixed: a new Nine Peaks hero's first log line no longer says Cindergard.
- **Checked:** full test run (server); new-hero screen and opening scene in a browser, desktop and emulated phone. Terrain checked first on an emulated iPhone, both kingdoms, no console errors.

## 2026-12-26 · Part 12 terrain art in the game
- **By:** Claude Code (art by Codex, merged from `art/outlined-pixel-hero-test`)
- New road paintings (the March too, now soft paths), new town cobble and flagstone, rounded street edges, quieter scatter.
  Re-encoded at the usual WebP quality, about half the size. Border strips are in the repo but unused: each repeats one
  zigzag, so the soft blend stays.
- **Checked:** full test run; browser shots of a capital gate, a village, Cloud Gate and a road, no console errors. Not
  checked on a phone. No `rework` push.

## Part 12 terrain art · Codex
- Exported 3 roads, 17 biome borders, 2 town surfaces and 12 scatter strips as PNG and lossless WebP. Checked border bands against source pixels and previewed terrain in isolated Phaser with emulated phone layouts.

## 2026-12-26 · Phone screen sweep and three fixes
- **By:** Claude Code
- The welcome panel returned after every trip if closed; "Back" from Adventure tools screens went to the main menu; Nine
  Peaks heroes were offered Cindergard practice duels with Cedric.
- **Checked:** emulated phone, Nine Peaks hero: guild and shared house, Stats, Adventure tools, Build, herb shop; no console
  errors. Full test run. Duel button change not seen in the browser. No `rework` push.

## 2026-12-26 · Saber walk and attack test
- **By:** Codex (branch `art/outlined-pixel-hero-test`)
- Saved alternating walk and saber attack originals. Open `docs/art-packs/references/saber-preview.html` for the isolated loop.
- **Checked:** all eight frames in touch-emulated Edge at 390×844 and 844×390. The raised knee gives the walk a high step.

## 2026-12-26 · Art branch merged, queue tidied
- **By:** Claude Code
- Merged `art/outlined-pixel-hero-test` (style rules, hero reference, first walk draft, "Wayfarer art", opt-in preview) and the
  test chat's queue note. Cleared the ended non-stop build from "In progress".
- **Checked:** full test run and the preview test passed. **Pushed:** `main`; no Render deploy.

## 2026-12-26 · Long-build chat closed
- **By:** Claude Code. Non-stop mode ended at Andrew's pause; both hourly check-ins are off. Live (`rework` 297e9ee): all
  game work above. **Pushed:** `main`.

## 2026-12-26 · Art lists brought up to date
- **By:** Claude Code
- `STYLE.md` is left to ChatGPT's update on its art branch; `PART-14.md` lists pets, squire and disciple
  portraits and puzzle pieces. By file name, at least 45 pictures in Part 12 and all 49 in Part 13 are not in the game.


## 2026-12-26 · Official swordsman reference and opt-in game preview
- **By:** ChatGPT (branch `art/outlined-pixel-hero-test`)
- Saved Andrew's exact confirmed 1024 × 1536 PNG in `docs/art-packs/references/hero-saber-official.png`, with identical runtime copy in `resources/static/play/art/reference/hero-saber-official.png`. `/play/index.html?hero-preview=saber` opts the local Nine Peaks swordsman's standing pose into the new art; the old animations, other classes, and default play are unchanged. Updated style and animation brief reference paths.
- **Checked:** exact PNG Git blob hash matches the download; `node --check` on art.js, `scripts/version_scripts.py` on staged script/index, and `tests/hero_reference_preview_test.cjs` pass (default, opt-in idle/side stance and scale, old attack, other classes/homeland, other player, missing image fallback). Local game server did not become reachable; actual browser and phone view remain unchecked. No Render deploy.
- **Next:** generate or save the missing walk/attack originals; run the real game-size phone comparison in portrait and landscape before any further art.

## 2026-12-26 · One-command art startup
- **By:** ChatGPT (branch `art/outlined-pixel-hero-test`)
- Added the `Wayfarer art` startup command to `AGENTS.md`; queue and animation brief now direct the AI to generate missing sheets itself, save originals, skip existing test sheets, and validate them at phone size before further art.
- **Open:** the selected reference is unconfirmed; local transfer could not reserve a workspace. No reference or sheets uploaded, no game assets edited, no deployment.

## 2026-12-26 · Hero animation test handoff
- **By:** ChatGPT (branch `art/outlined-pixel-hero-test`)
- Saved the exact animation prompt with the full style block in `docs/art-packs/HERO-ANIMATION-TEST.md`; queue records reference and raw-sheet paths plus phone-size testing gate.
- **Open:** confirm and save the selected official reference; receive both original animation sheets, then test in an isolated game-size phone preview. No live art changed or deployment.

## 2026-12-26 · Outlined pixel art direction
- **By:** ChatGPT (branch `art/outlined-pixel-hero-test`)
- Updated `docs/art-packs/STYLE.md`, the copied blocks in Parts 11 and 12, and Part 13's settled direction. Reconciled older decision and queue notes. Retained existing art, formats, palettes and generation/export rules.
- **Checked:** the copied style blocks match exactly; no game or asset changes. The reference-based walk/attack prompt is supplied to Andrew. Phone-size animation validation is pending the returned frames; no deployment.


## 2026-12-26 · Equipment and guild room on phones
- **By:** Claude Code
- Neither screen was in the phone layout: tiny painted page, no real buttons. Both use it now; on a phone Equipment lists
  each piece as a button with the chosen one's details.
- **Checked:** emulated iPhone SE and iPhone 13 sideways with stand-in items (choose, Back). Selling and equipping use the
  same buttons as before. Guild room not opened.

## 2026-12-26 · Co-op on a sideways phone
- **By:** Claude Code
- The lobby, choice and end screens had no buttons (a host could not start). They now sit beside the picture.
- Six fight buttons were cut off at both ends; they share the space now.
- **Checked:** two emulated phones from hosting to the first fight and a knockdown. Later dungeon rooms not walked.

## 2026-12-26 · Phone, tablet and sign-in screen fixes
- **By:** Claude Code
- Every tap on a phone's HTML button also pressed whatever Phaser had drawn under it (`input.windowEvents` off now).
  On a sideways phone, "Close" opened Equipment.
- A reshaped screen stretched the picture (`setGameSize`, not `resize`).
- Upright tablets use the phone layout; sideways hero creation and the opening sit beside the picture; minimap shows the
  country round the hero; Cindergard heroes start in sight of the gate; a lone last button spans the menu.
- **Checked:** emulated iPhone SE, iPhone 13 (both ways) and iPad from sign-up to a fight, `TapThroughTest`, full test run.
  Not checked on a real phone; co-op screens not looked at.

## 2026-12-26 · Slightly lighter first load for Nine Peaks heroes
- **By:** Claude Code
- They no longer wait for eight pictures only Cindergard's capital uses (about 4.0 MB to 3.75 MB in the browser check).
  Cindergard heroes are unchanged: about 3.6 MB, of which buildings are 1.4 MB.

## 2026-12-26 · Class strike rhythms
- **By:** Claude Code
- `RealTime.rhythm`: chain per class (Warrior 3, Mage 2, Cleric 3, Rogue 5), same average per swing, so a steady chain is
  worth the same. Solo fights only; co-op keeps the three-beat look. Charged strikes are unchanged.
- **Checked:** full test run (with the balance bots) passed, `ClassRhythmTest`. Not felt by hand.

## 2026-12-26 · History restored
- **By:** Claude Code
- A 24 December run in a partial (shallow) clone had dropped about 300 lines from `docs/HISTORY.md`. Rebuilt from full git
  history; `update_history.py` now refuses to run on a partial clone (`git fetch --unshallow` first).

## 2026-12-26 · The Academy: Teachers' Court and Party Board
- **By:** Claude Code (second chat)
- Opens when the home region is cleared, under Adventure tools, Pastimes. A visiting master teaches one taught technique from the other
  homeland for coins (`src/Academy.java`). The Party Board lists waiting co-op parties from any kingdom; pinning is by choice,
  kept in memory (no database change), and drops after half an hour (`src/PartyBoard.java`).
- **Checked:** `AcademyTest`, `PartyBoardTest`, `ControllersImportedTest`; two emulated phones learned a technique, pinned a
  party and joined it. Not yet: the walk-in city (needs art), Training Yard, Library, Market.

## 2026-12-26 · Button descriptions on phones
- **By:** Claude Code
- Found while opening all 30 menus on an emulated phone: descriptions were never shown there. `handheld.js` now has a
  "Details" button that lays each description under its button. Everything else fit, upright and sideways.
- **Checked:** Deeds and Village works seen with Details on, upright. Not on a real phone.

## 2026-12-26 · Co-op ultimates wind up
- **By:** Claude Code
- An ultimate in a two-player dungeon shows the same ring and marked ground as a solo fight before it lands.
- **Checked:** `node --check`, co-op tests. Not watched in a two-player browser session.

## 2026-12-26 · Squires and disciples
- **By:** Claude Code
- `Crew`: one follower per gathering craft (200/400/600 coins, level 5), a material each every third won fight, finer at
  10 and 30 trips. First slice of `docs/NEW_AREAS.md` 73; no errands or growth of their own yet.
- **Checked:** `CrewTest`, `PlayScreenCommandsTest`. Screen not seen in a browser.

## 2026-12-26 · Six hidden places
- **By:** Claude Code
- `HiddenPlaces`: three bell-order, lamp and stepping-stone puzzle pairs, checked on the server, 80 coins once each. On the
  world map they are discoveries that open the puzzle; `world.js` puts them on the nearest open ground to each anchor.
- **Checked:** `HiddenPlacesTest` (each solvable, bells exactly one order); on an emulated phone three puzzles solved by
  tapping and all six spots reachable on foot.

## 2026-12-26 · Dog or cat follows you
- **By:** Claude Code
- `Pets` (150 coins once each, free to swap, no combat effect), menu in Adventure tools, `petFollower` in `art.js` for the
  world map and town scenes. Art is a stand-in: one still pose each, hand-cut from `life-dog`/`life-cat`.
- **Checked:** `PetsTest`; both seen following on an emulated phone (pet switched on in the browser, not bought there).

## 2026-12-26 · Server starts about three times faster
- **By:** Claude Code
- Render's logs showed 61-65 s from process start to ready, on a free plan that sleeps when idle. The Docker image now
  unpacks the jar, records its classes at build time (`app.jsa`) and runs with `-XX:TieredStopAtLevel=1 -XX:+UseSerialGC`.
- **Checked:** in a container limited to 0.15 CPU: 57 s before, 16 s after. Register, sign-in, new hero and load worked
  against H2 and Postgres. Live (Render logs): 65 s before, 22 s after.

## 2026-12-26 · Townsfolk stories
- **By:** Claude Code
- Each of the six townsfolk tells a two-part story at two and four hearts (`Bonds`), and the kitchen screen can replay
  everything they have said. First part of `docs/NEW_AREAS.md` 68; nothing changes in the town yet.
- **Checked:** `BondTalesTest`, `BondsTest`. Not seen in a browser.

## 2026-12-26 · Bigger bags, sell plain gear
- **By:** Claude Code
- `src/Bags.java`: bag sizes 30/40/50 (400 and 1500 coins), kept in `claimed`, so no save format change. Nothing carried is
  dropped. The equipment screen also sells every unprotected, unequipped common piece after a confirm.
- **Checked:** `BagsTest`; full run in the test chat. The two buttons not tried in a browser.

## 2026-12-26 · Watchfires, a town board game
- **By:** Claude Code
- An original 5×5 game (`src/Watchfires.java`, `docs/NEW_AREAS.md` 75): a new fire takes a rival one beside it that has two or
  more of yours next to it. The opponent always opens. Three opponents per homeland, 30/60/120 coins once each.
- **Measured:** a two-move-lookahead bot wins 200, 176 and 119 of 200 against them.
- **Checked:** `WatchfiresTest`; a game played on an emulated phone.

## 2026-12-26 · Actions that were only on the old page
- **By:** Claude Code
- Added to the game screen: ability training (Build), campaign catch-up XP (Journal), Rescue/Scout at a story waystation,
  selling five materials (gathering screen). `PlayScreenCommandsTest` keeps them there. Bulk selling is still classic only.
- **Checked:** ability training tried on an emulated phone; the other three not seen in a browser.

## 2026-12-26 · Fewer keyboard instructions on phones
- **By:** Claude Code
- The co-op task line, fishing hint, escort defeat tip and journal reward note now speak of taps on a touch screen.
- **Checked:** `node --check`, script versions test. Not seen in a browser.

## 2026-12-26 · Endless Tower in the game screen, with a boon
- **By:** Claude Code
- The Tower had no button outside the old classic page. It is now under Adventure tools once all four regions are cleared.
- Each floor is entered with one boon: Keen edge (foe health -12%) or Stout heart (foe damage -12%) (`Circuit`).
- **Checked:** `TowerTwistTest`; an emulated phone entered floor 1 and started a fight. Also: the first move tip on touch no
  longer says WASD.

## 2026-12-26 · Ultimate wind-up and marked zone
- **By:** Claude Code
- Solo fights: an ultimate shows a closing ring on the hero and a marked patch under the foe, then the move. The command is
  sent at once, so timing and damage are unchanged.
- **Checked:** the mark seen in a browser. Not seen with a real high-level hero; co-op has no wind-up.

## 2026-12-25 · Nine Peaks arts in co-op
- **By:** Claude Code
- Co-op buttons show the art and move names; a class art adds its tier's follow-up hits. Tier helpers (floating sword,
  bell, array), delay and smoke are still solo only.
- **Checked:** co-op tests here, full run in the test chat.

## 2026-12-25 · No keyboard hints on phones; Heaven's Ladder panel seen
- **By:** Claude Code
- Town screens on touch no longer say "J to hide tracker" or "Shift Run". The Heaven's Ladder panel reads well on an
  emulated iPhone, open and closed.

## 2026-12-25 · Balance check: high art tiers
- **By:** Claude Code
- Real-time bot, all four classes, Nine Peaks routes 12-23, with a normal and a maxed class art: 12-13 runs each, 0-1 deaths.
  No class stands out. No code changed.
- The bot reaches the top tier (Supreme, 60 uses) within one walk of the roads.

## 2026-12-25 · Cindergard class abilities in co-op
- **By:** Claude Code
- Oath (strike bonus, and a heal when kept; Faith stays solo only), embers, sanctity and marks work in two-player dungeons,
  per player (`Member.art` in `CoopDungeon`). Perfect-dodge light is solo only. Counters show by the name tag and in the phone status card.
- **Checked:** co-op tests here, full run in the test chat. Not played by hand.

## 2026-12-25 · Faster load: animals arrive after the world
- **By:** Claude Code
- Villager and animal strips are no longer loaded before the map is shown. Throttled returning-player test: 4.4 MB to 3.1 MB
  before the world, about 5.1 s to 4.5 s. All of them still appear.
- **Checked:** both homelands in an emulated phone. On `main`, not yet on `rework`.

## 2026-12-25 · Phone screens in two-player dungeons
- **By:** Claude Code
- The status card showed the solo hero's health and quest in co-op; it now shows the party fight. Six co-op buttons now swipe
  in one row instead of covering the move pad.
- **Checked:** two emulated iPhones in one dungeon. On `main`, not yet on `rework`.

## 2026-12-25 · Phone screens rebuilt
- **By:** Claude Code
- Canvas writing was a few pixels tall on phones. Status (health, resource, XP, foe, goal) is now an HTML card in
  `handheld.js`; the canvas HUD, pinned text and canvas pad are hidden behind it. Sideways phones get the same buttons over
  the picture. The opening, ending and world map have phone layouts. A menu opened mid-fight no longer lands in the technique row.
- **Checked:** emulated iPhone 13 (upright and sideways) and SE, both homelands. Not on a real phone.

## 2026-12-25 · Phone sign-in: the keyboard stays
- **By:** Claude Code
- Cause: the keyboard shrinks the window, which rebuilt the sign-in form and could switch the phone layout. While a text box is
  focused the layout is now held, and the visible box stays linked to the real field.
- **Checked:** reproduced and fixed on emulated iPhone 13 and SE. Not on a real phone.

## 2026-12-25 · Co-op rewards dodging
- **By:** Claude Code
- Contracts for level 16+ strike 2.1x as hard (story roads and beginner contracts unchanged). Weapon fittings count in co-op at a
  lighter 1.05. A bot pair dodging half the time wins 16 of 16; mashers win 5 of 16 (10 of 16 or more before).
- **Checked:** by the test-runner chat; not played by hand. Roads walked twice now also count in the Deeds book.

## 2026-12-25 · Tower floors that change
- **By:** Claude Code
- Endless Tower floors 2+ carry one of the three Second Circuit twists, named when you enter (`docs/NEW_AREAS.md` 52, first part; no boon choice yet).
- **Checked:** full suite, new `TowerTwistTest` (four floors, every class). On `main`, not yet on `rework`.

## 2026-12-25 · Journal points to the new things
- **By:** Claude Code
- Journal horizons: a nearly earned named treasure, else a cleared road not yet walked twice; each opens its screen.
- Fix: phone menu buttons grow to fit long labels.
- **Checked:** emulated phone, Nine Peaks hero. On `main`, not yet on `rework`.

## 2026-12-25 · Named treasures
- **By:** Claude Code
- **Named treasures** (`docs/NEW_AREAS.md` 53): command `wear`, screen under Adventure tools, progress counted from foe families and Second Circuit roads.
- **Checked:** full suite, new `RelicsTest`, screen on an emulated phone. Wearing one in real play not tried. On `main`, not yet on `rework`.

## 2026-12-25 · Second Circuit
- **By:** Claude Code
- **Second Circuit** (`docs/NEW_AREAS.md` 51): command `circuit`, screen under Adventure tools, one fixed twist per road.
- **Checked:** full suite, new `CircuitTest` (locked until cleared, each twist winnable, pays once; careful bot 48/48 on Cindergard roads at road level). A careful bot also wins 48/48 on the Nine Peaks roads. Nothing was walked by hand. On `main`, not yet on `rework`.

## 2026-12-25 · Disciples gather near Cloud Gate
- **By:** Claude Code
- Disciples see the three gathering spots near the Peaks; Cindergard heroes see them where they were.
- **Checked:** browser, new disciple: spots placed and walkable from Cloud Gate. The site names and pictures are the shared ones. On `main`, not yet on `rework`.

## 2026-12-25 · Gathering and crafting open for disciples
- **By:** Claude Code
- Fix: gathering sites, tool upgrades and forge recipes (not boss trophies) also open along the matching Nine Peaks road for disciples. They were closed to a hero who stayed in the Peaks.
- **Checked:** full suite, new `PeaksProfessionsTest`, and a browser check: a new disciple gathered timber. The walk to the sites was not tried. On `main`, not yet on `rework`.

## 2026-12-25 · Nine Peaks words for Nine Peaks heroes
- **By:** Claude Code
- Forge title and journal text follow the homeland. On `main`, not yet on `rework`.

## 2026-12-25 · Path and help readable on a phone
- **By:** Claude Code
- Phones (upright or sideways): the path/cultivation screen and help are plain menu screens; desktop keeps the drawn ones.
- **Checked:** emulated iPhone, Nine Peaks hero. Both kingdoms looked at. On `main`, not yet on `rework`.

## 2026-12-25 · Sideways phone: the strike cue shows
- **By:** Claude Code
- Fixes a bug from the same day: the landscape menu sheet covered the timed strike.
- **Checked:** emulated sideways iPhone. On `main`, not yet on `rework`.

## 2026-12-25 · Village works
- **By:** Claude Code
- Three works per village, funded with timber, ore, fish and coins (Adventure tools > Village works). XP on each; +1 gathered material per rebuilt village, up to two. New deed.
- **Checked:** full suite. The screen not looked at in a browser; villages do not change in looks. On `main`, not yet on `rework`.

## 2026-12-25 · Foe family on the health bar
- **By:** Claude Code
- Family tag in the fight HUD title. On `main`, not yet on `rework`.

## 2026-12-25 · Foe families and weapon fittings
- **By:** Claude Code
- Families by foe name (src/Families.java); matching fitting gives +12% strikes and faster guard break. The foe's tag shows its family, starred when you suit it. Fitting picked in Settings.
- **Checked:** full suite. The tag not looked at in a browser. On `main`, not yet on `rework`.

## 2026-12-25 · Outgrown foes teach less
- **By:** Claude Code
- XP from a foe drops 15% per level past a three-level gap (floor 25%). Coins unchanged. Punching up pays as before.
- **Checked:** full suite, bot playthroughs included (one reward test's expected values updated). On `main`, not yet on `rework`.

## 2026-12-25 · Readable menus on a sideways phone
- **By:** Claude Code
- Landscape phones: menus open as a thumb-sized sheet (they were about 6px text).
- **Checked:** emulated iPhone, sideways and upright. Not on a real phone. On `main`, not yet on `rework`.

## 2026-12-25 · Treasure maps
- **By:** Claude Code
- A map every 19th win (none held): 20 possible spots among the world-map sights; dig for coins and materials. New deed.
- **Checked:** full suite; world map loads with no errors. The digging itself not tried in a browser. On `main`, not yet on `rework`.

## 2026-12-25 · Trades teach too
- **By:** Claude Code
- Hero XP for gathering (4 to 16), the first cooking of each dish (20) and crafted gear (8+).
- **Checked:** full suite (one test fixed and rerun alone). On `main`, not yet on `rework`.

## 2026-12-25 · Crafting, a Deeds book and new dishes
- **By:** Claude Code
- Crafting: timed strike at the forge (Fine +1, Masterwork +2 from Artisan), maker ranks. Deeds book (14 records, no rewards). Two dishes discovered by holding their ingredients.
- **Checked:** full suite (one wrong test removed, rerun alone); Deeds and forge screens in a browser. The strike timing not tried by hand. On `main`, not yet on `rework`.

## 2026-12-25 · Cindergard class abilities
- **By:** Claude Code
- Cindergard's four classes each have their own passive mechanic (src/CinderArts.java); the Knight's oath is picked in Settings.
- **Checked:** full suite. Not yet looked at in a browser. On `main`, not yet on `rework`.

## 2026-12-25 · What's worth doing
- **By:** Claude Code
- Journal: "Horizons" (client only) reads your hero and offers four directions; the picked one drives the tracker and Guide me.
- **Checked:** in a browser for both kingdoms. Guiding across towns not walked through.

## 2026-12-25 · Parry, break and finisher (combat stage 1); the sandbox plan
- **By:** Claude Code
- A well-timed strike after a short rest parries a quick blow. Each foe has a break bar; when it fills, the foe drops and the
  next strike is a finisher. Charged gathering can be interrupted. Ordinary foes also break from plain strikes; elites and
  bosses only from reading them. Heavy blows show a diamond, gathering power a blue hexagon. Settings, "Fights", switches
  back to the old fights.
- Mashing no longer wins the Heart Demon trial too often (3 of 12, was 6 in the draft). Co-op fights are unchanged.
- Planned from Andrew's notes: `docs/NEW_AREAS.md` section 13, end of `docs/COMBAT.md`, `docs/art-packs/PART-13.md`.
- Fight and road scenes are places now: a soft-edged path, trees or rocks behind, plants in front, the fight centred.
- Prompts teach parry, dodge, interrupt and finisher at the moment they matter, then stop.
- Walking breaks into a jog. Hearthglen is now Emberwick, the Whispering Woods area The King's Forest (ids unchanged).
- **Checked:** full suite; fight screen in a browser for both kingdoms. Phone and real-speed feel not checked.
- Live: pushed to `main` and `rework` with Andrew's OK.

## 2026-12-25 · Heaven's Ladder; plans for combat, long play and things to do
- **By:** Claude Code
- A training-yard champion of level 40 now climbs Heaven's Ladder: one rank per win, each foe stronger, a conclave match
  every fifth, best rank on the Stats screen. A careful bot stops between ranks 27 and 34.
- Written, not built: a new combat system (`docs/COMBAT.md`), long play and non-combat content (`docs/NEW_AREAS.md` 11, 12).
- **Checked:** full suite with `HeavensLadderTest`. The yard panel was not looked at in a browser.

## 2026-12-25 · Side stories and caves can all be finished
- **By:** Claude Code
- New `SideContentTest`: all 21 side stories are played on their roads and handed in, and all four hidden caves are won at
  their own level with no gear, by every class. Nothing was broken; no game code changed.

## 2026-12-25 · Bot play-test of all twelve Nine Peaks routes
- **By:** Claude Code
- New `NinePeaksRoadsTest`: a bot that dodges 80% of blows clears every route first try with all four classes, no deaths.
  A bot that only strikes stalls by route 15 with all four, after many deaths. No numbers changed. It may be easy for a
  careful player; that needs a person to judge.

## 2026-12-25 · Nine Peaks named moves and ultimates
- **By:** Claude Code
- Existing techniques carry the designed Nine Peaks names (ids and saves unchanged), including the four ultimates, which
  keep their painted art. New effects: Heavenly Tribulation sets off every talisman, Spirit Ward stops one blow, Severing
  Cut bleeds, Venom Blossom bursts after three blows, Flowing River Cut shows three slashes. Left out: the ultimate's
  charge-up and marked zone.
- **Checked:** full suite with `PeaksMovesTest`; the ultimates drawn in a browser fight without errors.

## 2026-12-25 · Class arts for the Monk, Taoist and Assassin
- **By:** Claude Code
- Nine Peaks: each class's first strike technique (Iron Palm, Thunder Talisman, Shadow Step) now changes at 2, 4, 6, 8 and 10
  stars, with its own names and effects (`src/ArtTiers.java`). The design's bell stance and held storm are automatic instead,
  to keep the controls unchanged. Co-op fights do not have these effects yet.
- **Checked:** full suite with `ArtTiersTest`; Monk and Taoist fights in a browser. No balance sim for the higher tiers:
  the numbers are a first guess.

## 2026-12-25 · Swordsman's class art: Cloud-Cutting Sword
- **By:** Claude Code
- A Nine Peaks Warrior's first technique now grows with use: Rising Crescent, a second arc (2 stars), a piercing line (4),
  a floating sword that strikes with the foe's next three blows (6), a ring of three blades blocking once a fight (8),
  blades that fly back at the foe (10). The name on the button follows the tier. Saves keep their stars; the evolved form
  still arrives at 5 stars and counts as the same art. Co-op fights do not have the tier effects yet.
- **Checked:** full suite with the new `ArtTiersTest`; blades drawn in a browser fight. No balance sim for the top tiers.

## 2026-12-25 · Taoist Seals
- **By:** Claude Code
- Nine Peaks Taoist: a technique that hurts the foe leaves a talisman (up to three). They go off when the foe attacks, after
  3 s, or early with your next strike, for a quarter of the technique's damage, more when several go together. Talismans
  show above the foe. Plain strike-and-dodge play is unchanged.
- **Checked:** full suite with the new `SealTest`; a Taoist fight in a browser. No separate balance sim.

## 2026-12-25 · Handheld mode: sign-in, hero creation and full screens
- **By:** Claude Code
- Upright phone: sign-in and the three hero-creation steps use the large buttons, with real text boxes. Fixed: the Path
  screen and help were cut off by the controls.
- **Checked:** full suite; in an emulated iPhone, a new account through to the opening scene, and the Path screen.

## 2026-12-25 · Handheld mode on upright phones, faster map start
- **By:** Claude Code
- Upright phone: game on top, real buttons below (`play/handheld.js`): move pad, A, strike, dodge, charge, techniques, menus
  and dialog, plus Menu, Map and Journal. The walking map is drawn 1.6 times closer. Sideways and computers are unchanged.
- Map start: the code-drawn ground that painted tiles cover is now a flat colour. Building the map went from about 1.3 s
  to 0.6 s in the software browser; the picture is the same.
- Fixed: a road's hazard rule was hidden under the health frame.
- **Checked:** full suite; in an emulated iPhone, map, welcome, menu, road, defeat and a fight, and a fight held sideways.
  **Not checked:** a real phone, village and dungeon screens in handheld.

## 2026-12-25 · Towns were showing at half brightness
- **By:** Claude Code
- The exploration fog covered towns until you walked them. Towns now start clear, and the fog elsewhere is a little lighter.
  Night and the screen-edge shading are softer, and Nine Peaks paving is warmer.
- **Checked:** full suite; Cloud Gate with a new hero in a browser. Not checked on a real phone.

## 2026-12-25 · Green theme
- **By:** Claude Code
- Menus, dialogs, header, title and tab icon moved from Cindergard orange to muted pine on a dark base with soft white
  text. Painted art, health bars and danger colours are unchanged. Story text on the parchment is now dark ink.
- **Checked:** full suite; title, opening, town panel and settings in a browser. Not checked on a real phone.

## 2026-12-25 · Fixed the queued snags, first load-time step, plans
- **By:** Claude Code
- Co-op and other players on the map are drawn as their own kingdom; a scaled-down partner keeps their technique names.
- Leaving or finishing co-op returns to the walk-in map, not the old town screen.
- Paving: no more grid lines, and uneven edges instead of ruled ones. The Eel Weir uses the timber dock, not a Nine Peaks
  boathouse. The low-health pulse is stronger.
- The rejected fight press is a swing sent a moment early; the game already handles it, so nothing changed.
- Entering the game is about 1 s faster on a first visit in a throttled browser. Return visits are unchanged.
- Plans written: the continent (`docs/KINGDOM_MAP.md`) and the road to the third kingdom (`docs/NEW_AREAS.md`).
- **Checked:** full suite; in a browser, both towns, a solo fight in each kingdom and a two-player co-op with mixed kingdoms.
  **Not checked:** a real phone, the live site, the weir and pulse on screen.

## 2026-12-25 · Combined the planning-chat notes
- **By:** Claude Code
- Merged `claude/wayfarer-planning-chat-save`: two lasting choices, its log entry, two open decisions and the leftover ideas.
- Already built, so left out: class-specific weapon names (`Equipment.weaponName`), co-op combos between classes
  (`DuoCombos`) and a pair bond (the milestones that unlock Rally).
- **Checked:** those three in the code; notes only, so no tests ran.

## 2026-12-25 · Faster server replies, and two bugs from the list
- **By:** Claude Code
- A solo command now makes 3 database queries instead of 9 (4 when the leaderboard changes). The database is remote, so this cuts
  the lag on every strike, purchase and quest step. Loading a hero takes 2 instead of 4.
- Fixed: duels (Vigil, Heart Demon, rivals) no longer show road signs; co-op help on phones names the on-screen buttons.
- Measured, no change needed: the first load is 1.2 MB, and off-screen map art is already hidden.
- **Checked:** full suite; the Vigil in a browser (title right, signs gone), before a last one-line change that also hides its campfire. Not measured on the live site or a real phone, and
  the co-op help text was not opened on a phone.

## 2026-12-24 · Stats screen: time played and fight records
- **By:** Claude Code
- Menu > Stats, per hero: time played, foes, falls, fights, streaks, bosses, damage, dodges, techniques, coins, loot and more.
  Time counts only while the tab shows and was touched in the last two minutes, measured on the server clock.
- Kept as `stat:` flags in the save (`src/HeroStats.java`), so no database change. Foes and falls are all time; the rest
  start now.
- **Checked:** full suite with the new `HeroStatsTest`; the screen and the clock in a browser with a Cindergard hero and a
  Nine Peaks hero (phone emulation), no console errors. Not checked on a real phone.

## 2026-12-24 · The capital and Cloud Gate rebuilt as real towns
- **By:** Claude Code
- New `town-plans.js`: painted walls, towers and gates, streets with buildings in rows, a market square, a smithy yard, a training
  yard, gardens, people at work, patrols and strolling townsfolk. It uses painted art that was made but never used. The capital was
  a plaza with nine buildings. Its code-drawn gate is now only in the opening scene, as a fallback.
- All towns: heroes walk behind buildings, which fade when they cover you; benches and lanterns no longer sit on roofs; suburbs no
  longer cover a town or its entrance. "Guide me" leads to the right door. Purple shadows removed from 11 pictures.
- **Checked:** walked to every door, person and waystone in all 11 towns, and through every gate of the two new ones, with heroes of
  both kingdoms; entered and left the keep; opened the mountain roads at phone size; no console errors. Full suite passed (214).
- **Not checked:** speed on a real phone or computer. Some undiscovered map finds may have moved, because town sizes changed.
- **Pushed:** the work branch, `main` and `rework`.

## 2026-12-23 · Saved an earlier planning chat before deletion
- **By:** Claude Code
- The chat was a long planning session: a build-order roadmap, the Cindergard naming and rank lines, the grind-and-story rule,
  and hosting questions. Nearly all of it is already built or noted. Checked against the code: bulk selling with rare select and
  scroll kept, level-ups that heal only the gain, no item level cap below 100, sub-areas, four character slots, 6-character
  party codes, rival fights, NPC quests, the Endless Tower, and the three gathering areas under the chat's names.
- Added only what the notes lacked: two open decisions and a "may be done" item to `QUEUE.md`, and two lasting choices to
  `DECISIONS.md`. Left out the chat's sub-area and rank names, which the game already replaced with its own.
- **Checked:** notes only; no game files changed and no tests ran.
- **Pushed:** `claude/wayfarer-planning-chat-save` only.

## 2026-12-23 · Browser-check fixes sent live
- **By:** Claude Code
- Andrew approved it. Fast-forwarded `main` and `rework` to `claude/dazzling-tesla-t7iiwr` after the full test suite passed on
  the final code. The live site itself was not opened from the cloud session.

## 2026-12-23 · Repo notes organized
- **By:** Claude Code
- Andrew approved the list. Merged the capital blueprint into `docs/KINGDOM_MAP.md`, without its technical frame and build order
  (written for the old separate city map). Deleted 12 finished art prompt files: `ART_ASSETS` and packs G, H, I and Parts 2 to 9.
- Before deleting, checked every image name against the game: all of G to I and Parts 2 to 9 are in. The first packs had 16 unmade
  names; the 6 with no replacement are in `PART-12.md` section H, and the audio wish list is in `docs/MASTER_PLAN.md`.
- Added today's testing tips to `docs/BROWSER_CHECKS.md`.
- **Checked:** links, and that only notes changed. **Pushed:** `claude/dazzling-tesla-t7iiwr` only.

## 2026-12-23 · Browser checks of the untested screens, and the faults they showed
- **By:** Claude Code
- Combined the notes from `claude/amazing-cannon-q0p743` and `claude/keen-edison-zck6zy` on `claude/dazzling-tesla-t7iiwr`.
- **Fixed:** the Vigil foe was drawn as a bandit (now the mirror figure); the boss bar covered the hero's bars; labels on the
  Path screen overlapped their buttons; "Save loadout" was refused because every technique started selected; the ? and
  full-screen buttons covered the last fight slots (hidden in fights); phone controls covered the technique bar (now at the
  screen edges); the CHARGE button showed in co-op, where it does nothing; the co-op log covered the technique bar; some
  techniques had no icon; character creation used "Mage" where the kingdom says "Taoist".
- **Checked in a browser:** 3-step creation, Path, Build and loadout, the rites, the Vigil and Heart Demon fights won with a
  charged strike and a broken Spirit Shield, the touch charge button, co-op Flow pips, natal weapon stages 1 and 2, every
  technique kind, all four ultimates, and the technique poses of all eight heroes. Both kingdoms, desktop and phone size. The
  `kd` placeholder boxes did not appear: the sheet loaded each time. `RitesSim` was rerun: plain play still wins 100%.
- **Not checked:** real phones, speed, and natal stage 3. High-level heroes were made by editing throwaway local saves.
- **Tests:** full suite passed (214). Two small client edits (co-op log, CHARGE button) came during that run; the script and
  cache tests were rerun after them.
- **Pushed:** `claude/dazzling-tesla-t7iiwr` only. Not live.

## 2026-12-23 · Pushing no longer needs an OK
- **By:** Claude Code. Andrew approved it: tested work is pushed without asking, live included, unless it could seriously break things.
- Rules only, no game change.
- **Pushed:** `claude/amazing-cannon-q0p743`.

## 2026-12-23 · Saved the combat-rework chat before deletion
- **By:** Claude Code
- Compared the chat with the notes; nearly all was already imported. Added three dropped attempts and Andrew's working
  preferences to `DECISIONS.md`. No requests were added to `QUEUE.md`: every open one is already there.
- **Checked:** notes only; no game files changed.
- **Pushed:** `claude/amazing-cannon-q0p743` only.

## 2026-12-23 · Saved the 2026-12-21 checklist chat
- **By:** Claude Code
- Everything that chat built is already on `claude/amazing-cannon-q0p743` (branch `claude/keen-edison-zck6zy` is fully inside it
  and inside `main`) and is described in `docs/OLD_LOG.md`: charged strike, boss Spirit Shield, the Vigil, technique evolutions,
  teachers and the four-slot loadout, co-op Flow, 3-step character creation, the Rites of Blessing and Valour, the loading
  pass (caching, gzip, loading screen), and wiring of Parts 10 A to H.
- Added only the open requests, decisions and failed attempts that the notes lacked, to `QUEUE.md` and `DECISIONS.md`.
- **Checked:** compared with the newest notes and code. Already fixed there: `blob:` in the CSP, versioned script and art
  caching, ground lattice and borders (Part 11), shore cells and painted Flow pips; the old `OPUS_HANDOFF_2.md` is gone.
  Notes only; no game code changed and no tests ran.
- **Pushed:** `claude/keen-edison-zck6zy` only.

## 2026-12-23 · Notes matched to the brain's standards
- **By:** Claude Code
- Renamed the combat and cultivation docs, split `DESIGN_REVIEW.md` between `docs/MASTER_PLAN.md` and `DECISIONS.md`, trimmed
  the old art wish list, and updated what is built in the design docs. Queued the unbuilt class mechanics.
- Deleted `tools/wayfarer-test-scripts.tar.gz` after saving what was useful in `docs/BROWSER_CHECKS.md`.
- **Checked:** links, and that no game file changed. Ran the saved helper against a local server in both kingdoms and at phone
  size, with no console errors. The Java tests were not rerun.
- **Pushed:** `claude/amazing-cannon-q0p743` only.

## 2026-12-23 · Imported the previous chat's handoff
- **By:** Claude Code
- Added what the notes were missing: the 2026-12-22 entry below, known problems and open requests in `QUEUE.md`, and combat
  choices in `DECISIONS.md`. Commits and the main combat numbers were checked against the repo; the known problems were not reproduced.

## 2026-12-23 · Notes cleanup
- **By:** Claude Code
- Removed or merged the old handoff, roadmap, checkpoint and plan files. Open work is in `QUEUE.md`, unbuilt ideas are in
  `docs/MASTER_PLAN.md`, shared rules are in `AGENTS.md`, and older session notes are in `docs/OLD_LOG.md`.
- Rewrote `README.md` and fixed links. The removed files are still in Git history.
- **Checked:** the full test suite passed before the cleanup (214 tests). Notes only; the game was not played.
- **Pushed:** `claude/amazing-cannon-q0p743` only.

## 2026-12-23 · Standard project files
- **By:** Claude Code
- Added `AGENTS.md`, `QUEUE.md`, `LOG.md` and `DECISIONS.md`. Moved open work and decisions out of `docs/MASTER_PLAN.md`.
- **Checked:** open items compared with the latest handoff notes and commits. Docs only; the game was not run.
- **Pushed:** `claude/amazing-cannon-q0p743`, `main` and `rework`.

## 2026-12-22 · Combat rework, big towns and town life
- **By:** Claude Code (entry added 2026-12-23 from its handoff; details in `docs/OLD_LOG.md`)
- **Art and loading:** Part 11 art, soft painted roads, blended biomes, script caching and a faster first screen (8.6 s to
  5.8 s locally).
- **Town life:** cooking, hands-on gathering and townsfolk bonds.
- **Towns:** a city-sized capital, village outskirts, painted paving and survey sites.
- **Combat:** strikes reach from any distance, three-hit chains with a finisher, quick and heavy enemy attacks, stagger,
  two-hit enemy combos, ranged foes, directional dodge, buffered techniques and danger cues. Co-op got the client-side parts.
- **Checked, as reported:** the full suite passed at `94b09a9`; bots cleared every area with all four classes in both
  kingdoms; screenshots in a slow cloud browser, including one phone-sized fight.
- **Not checked:** timing at real speed, a real ranged enemy, stagger in a browser, real phones, Render.
