// Run in the browser console on a walkable scene. Simulate movement on a
// stand-in hero so a check cannot start combat, travel or change a save.
(() => {
  const scene = window.__wf.scene.getScenes(true).find(s => s.walk);
  if (!scene) throw new Error('Open a town, village, expedition or the kingdom map.');
  const {walk, hero} = scene;
  const issues = [];
  const actors = [hero, ...(scene.folk || []), ...(scene.mobs || []).map(m => m.sp)];
  for (const actor of actors) {
    if (walk.blocked(actor.x, actor.y)) issues.push(['Blocked actor', actor.x, actor.y]);
  }

  const goals = [];
  for (const door of scene.places || []) goals.push([door.id, door.x, door.y + 70, 95]);
  for (const node of scene.wn || []) goals.push([node.id, node.x, node.y + 50, 55]);
  for (const poi of scene.pois || []) goals.push([poi.id, poi.x, poi.y + 30, 70]);
  for (const poi of scene.tpois || []) goals.push([poi.id, poi.x, poi.y, 60]);
  if (scene.xs && !scene.shrine) {
    goals.push(['Encounter', walk.bounds.right, 486, 4], ['Camp', scene.signX, 460, 90]);
  }
  for (const [label, x, y, range] of goals) {
    const actor = {x: hero.x, y: hero.y, setFlipX() {}};
    const trial = {hero: actor, target: {x, y}};
    for (let frame = 0; frame < 2000 && trial.target; frame++) {
      walk.advance(trial, 0, 0, 4.6);
      if (walk.blocked(actor.x, actor.y)) {
        issues.push(['Crossed obstacle', label, actor.x, actor.y]);
        break;
      }
    }
    if (trial.target || Math.hypot(actor.x - x, actor.y - y) >= range) {
      issues.push(['Unreachable', label, x, y]);
    }
  }
  if (issues.length) throw new Error(JSON.stringify(issues));
  return {scene: scene.vid || scene.sys.settings.key, actors: actors.length, destinations: goals.length};
})()
