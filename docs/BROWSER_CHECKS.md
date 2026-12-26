# Browser checks

How to test the game with Playwright. Saved from a set of throwaway scripts on 2026-12-23. Keep new scripts in a temporary
folder, not in the repo.

## Start
Build and start the server with the commands in `AGENTS.md`, then save this as `lib.js`:

```js
const { chromium } = require('playwright');
// cls: WARRIOR, MAGE, CLERIC, ROGUE. home: cindergard, ninepeaks.
exports.start = async (name, cls = 'WARRIOR', home = 'cindergard', context = {}) => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 }, ...context })).newPage();
  const errs = [];
  p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  p.on('pageerror', e => errs.push(String(e)));
  await p.goto('http://localhost:18080/play/index.html');
  // Let the page's own first requests finish, or two sessions race and sign-up is refused with 401.
  await p.waitForFunction(() => window.__wf && typeof me !== 'undefined' && me, null, { timeout: 60000 });
  await p.evaluate(async ([name, cls, home]) => {
    const post = async (url, body, type = 'application/json') => {
      const c = await (await fetch('/api/csrf')).json();
      return fetch(url, { method: 'POST', headers: { 'Content-Type': type, [c.headerName]: c.token }, body });
    };
    const password = 'local-test-only-123';
    await post('/api/register', JSON.stringify({ username: name, password }));
    await post('/api/login', new URLSearchParams({ username: name, password }).toString(), 'application/x-www-form-urlencoded');
    await post('/api/character', JSON.stringify({ name: 'Tester', playerClass: cls, homeland: home }));
  }, [name, cls, home]);
  await p.reload();
  await p.waitForFunction(() => window.__wf && typeof game !== 'undefined' && game && game.player, null, { timeout: 60000 });
  // Send a game command, such as cmd('cook', 'CALM').
  const cmd = (action, value = '') => p.evaluate(async ([action, value]) => {
    const c = await (await fetch('/api/csrf')).json(), g = await (await fetch('/api/game')).json();
    const r = await fetch('/api/command', { method: 'POST',
      headers: { 'Content-Type': 'application/json', [c.headerName]: c.token },
      body: JSON.stringify({ version: g.version, generation: g.generation, action, value }) });
    return r.json();
  }, [action, value]);
  return { b, p, errs, cmd };
};
// Jump to the world map and look at a town: 'capital', or a village id from the map's list.
exports.town = async (p, id = 'capital', zoom = 0) => {
  await p.evaluate(() => {
    const m = window.__wf.scene;
    m.getScenes(true).filter(s => s.sys.settings.key !== 'ui').forEach(s => s.scene.stop());
    m.start('map');
  });
  await p.waitForFunction(() => { const s = window.__wf.scene.getScene('map'); return s && s.wn && s.hero; }, null, { timeout: 60000 });
  return p.evaluate(([id, zoom]) => {
    const s = window.__wf.scene.getScene('map');
    const v = s.wn.find(n => id === 'capital' ? n.kind === 'capital' : n.vid === id);
    if (!v) return s.wn.filter(n => n.vid).map(n => n.vid);
    s.hero.x = v.x; s.hero.y = v.y + 120;
    s.cameras.main.stopFollow();
    if (zoom) s.cameras.main.setZoom(zoom);
    s.cameras.main.centerOn(v.x, v.y - 400);
    return [v.x, v.y];
  }, [id, zoom]);
};
```

## Useful to know
- **First sign-in after a server start can fail (401):** the script signs in while the page is still starting. Wait 3 seconds after `goto`.
- **Maven download blocked in a cloud session:** `export MVNW_REPOURL=https://repo1.maven.org/maven2`.
- `window.__wf` is the Phaser game. `game` is the last view from the server, and `party` is the co-op state.
- **Real data check:** `game.player` holds a placeholder before sign-in finishes, so a failed sign-in looks like a level 1 Warrior
  with no `game.origin`. Too many sign-ins cause this; restarting the local server clears the limit.
- **High-level heroes:** start the server with its own throwaway database, `DATABASE_URL="jdbc:h2:file:<temp folder>/rpg;AUTO_SERVER=TRUE"`,
  and edit `payload` in `hearthglen.rpg_saves` while it runs (`player.level`, `claimed` flags such as `faith:60` or `asc:insight:200`).
  Then `vigil` (Cindergard, level 40) and `breakthrough` (Nine Peaks, at a wall) start boss fights directly.
- **Effects:** in a fight, replace `live.send` with an empty function so nothing hits you, set `time.timeScale` and `tweens.timeScale`
  on the `route` scene to 0.08, call `moveFx(scene, hero, foe, kind, role, name)` and take the screenshot.
- **Town check:** after moving anything in a town, walk to every entry in the map scene's `doors` list with `walk.advance` and a
  stand-in hero (`{x, y, setPosition, setFlipX}`), starting outside the south gate. It should end within 50 px of `y + 30`.
- Use a new account name each run. Sign-in is limited to 30 tries per 10 minutes.
- A new hero sees a welcome panel; press 4 to close it.
- After jumping to a town, wait about 15 seconds before a screenshot: art keeps loading after the scene shows.
- **Phone:** pass `devices['iPhone 13 landscape']` as `context`.
- **Slow browser:** the cloud browser draws in software. Don't judge smoothness or timing feel there. If the map won't
  draw, launch with `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`.
- **Fight bot:** strike when ready, and dodge 60-160 ms before a dangerous blow lands. In co-op, run the bot inside each page
  on a 25 ms timer, because calls from outside are too slow to dodge.
- **Co-op:** open two accounts. Post `{dungeon:'ROOTBOUND'}` to `/api/coop/create`, `{code}` to `/api/coop/join`, then
  `{id, round:0, action:'start', value:''}` to `/api/coop/move`. Send `generation` from `/api/game` with each. Use action
  `leave` to test a partner leaving.
- **Common commands:** `rest`, `town`, `continue`, `recover`, `tutorial`, `meditate`, `breakthrough`, `cook` (CALM or HEARTY),
  `cast` and `reel` (FORAGING:0), `gift` (FRIEND:CALM), `adventure` (`CLOUDFOOT_VALLEY:12`, meaning area and route), and
  `combat` (ATTACK, DEFEND, POTION or FLEE).
- **Missing icons:** list `game.abilities` for each class and homeland, and check `iconFor(name)`.

## What to cover
Both homelands, all four classes, desktop and phone. Look for console errors, missing art, clipped text and overlapping panels.
