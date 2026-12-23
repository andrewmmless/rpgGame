# Wayfarer

A browser RPG made of connected kingdoms. Start in Cindergard, a holy kingdom, or the Nine Peaks, a martial cultivation
kingdom, then explore one shared continent with real-time fights and walk-in towns.

## What is in it
- **Two homelands**, each with its own class names, techniques and way of growing stronger.
- **Real-time fights:** strike, dodge, build Flow and spend it on techniques. Works with keyboard or touch.
- **One walkable continent** with towns, enterable buildings, story routes, side stories, hidden caves and bosses.
- **Two-player co-op** dungeons and story missions, plus guilds with a shared house.
- **Town life:** gathering, cooking, crafting and bonds with townsfolk.
- **Accounts** with four character slots and automatic saves.

## Run it
Needs Java 17 or newer.

```bash
./mvnw package -DskipTests
java -jar target/rpg-game-4.1.0.jar --server.port=18080
```

Open http://localhost:18080 and create an account. On a Mac, `start-web.command` does the same. Local saves are in `data/`.

Run the tests with `./mvnw test` (about 5 minutes).

## Where things are

| Place | What it holds |
|---|---|
| `src/`, `src/web/` | Game rules and the web server (Java, Spring Boot) |
| `resources/kingdoms/` | Kingdom data |
| `resources/static/play/` | The game in the browser (Phaser 3) and its art |
| `web-tests/`, `tests/` | The main test suite, and older smoke tests |
| `scripts/`, `tools/` | Art, versioning and history scripts, and archived browser checks |
| `docs/` | Designs and plans; `docs/MASTER_PLAN.md` lists them |
| `QUEUE.md`, `LOG.md`, `DECISIONS.md` | Open work, finished work, and lasting choices |
| `AGENTS.md`, `CLAUDE.md` | Rules for AI helpers |

Hosting: `docs/DEPLOYMENT.md`.
