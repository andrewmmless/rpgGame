# Wayfarer: rules for every AI

A browser RPG made of connected kingdoms. Also read `CLAUDE.md`: despite its name, the checks, commands, layout and git
rules in it apply to every AI.

<!-- standard-files:start. Same text in every project. Change it in the brain repo's template/AGENTS.md first. -->
## Project files

| File | What goes in it | When to update it |
|---|---|---|
| `README.md` | For people: what this is and how to run it | When either changes |
| `AGENTS.md` | Rules, commands and layout for every AI | When Andrew sets a lasting rule or a command changes |
| `CLAUDE.md` | Loads `AGENTS.md`, plus Claude-only notes | Rarely |
| `QUEUE.md` | Only what is still open | Before starting a request, and when finishing or stopping |
| `LOG.md` | What was done and by which AI, newest first | With every finished piece of work |
| `DECISIONS.md` | Lasting choices and why, newest first | When Andrew makes a choice that affects later work |
| `docs/` | Long designs and plans | Only when something won't fit above |

Put each fact in one file. Don't create other handoff, roadmap, checkpoint or to-do files.

## Queue and log

1. **Starting:** pull, then read `QUEUE.md` and the newest few entries in `LOG.md`. If they disagree with the code, trust
   the code and fix the note.
2. **When Andrew asks for something:** add it to `QUEUE.md` before starting, in their words, one item per request. Quick
   questions don't need an item.
3. **While working:** move the item to "In progress" with the AI and branch. If a new request arrives, queue it too;
   don't drop the old one.
4. **Finished and checked:** add a `LOG.md` entry and remove the item, in the same commit as the work. If only Andrew
   can check it, move it to "Waiting on Andrew" instead.
5. **Stopping early, or Andrew says "handoff":** write on the item what works, what's left and what already failed. Then
   commit and push.
6. **Never remove an unfinished item** unless Andrew says to drop it. End your reply with what is still open from the
   request.

Never put passwords or keys in these files. If the repo is public, keep personal details out too.
<!-- standard-files:end -->
