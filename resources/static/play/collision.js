// Coordinates are sprite centres. Only the 20 x 12 footprint at the feet collides.
class WalkSpace {
  constructor(left, top, right, bottom) {
    this.bounds = {left, top, right, bottom};
    this.solids = [];
    this.columns = Math.ceil(right / 192) + 2;
    this.cells = new Map();
  }

  add(x, y, w, h) {
    const rect = {x, y, w, h};
    this.solids.push(rect);
    // Index the expanded footprint once, including the offset to the feet.
    for (let row = Math.floor((y - 30) / 192); row <= (y + h - 18) / 192; row++) {
      for (let col = Math.floor((x - 10) / 192); col <= (x + w + 10) / 192; col++) {
        const index = row * this.columns + col;
        if (!this.cells.has(index)) this.cells.set(index, []);
        this.cells.get(index).push(rect);
      }
    }
  }

  house(x, y) {
    this.add(x, y + 56, 192, 122);
  }

  tile(x, y, frame, sheet) {
    if (sheet === 'kd') {
      if (frame === 64 || frame === 65 || frame === 76) this.add(x + 4, y + 8, 40, 38);
    } else if (frame === 15 || frame === 16) {
      this.add(x + 10, y + 4, 28, 30);
    } else if (frame === 43) {
      this.add(x + 6, y + 10, 36, 30);
    }
  }

  blocked(x, y) {
    const {left, top, right, bottom} = this.bounds;
    if (x < left || x > right || y < top || y > bottom) return true;
    const feet = y + 24;
    const cell = this.cells.get(Math.floor(y / 192) * this.columns + Math.floor(x / 192));
    if (!cell) return false;
    return cell.some(r => x > r.x - 10 && x < r.x + r.w + 10 &&
      feet > r.y - 6 && feet < r.y + r.h + 6);
  }

  // Resolve saved positions and travel destinations that overlap new scenery.
  place(sprite, x = sprite.x, y = sprite.y) {
    const {left, top, right, bottom} = this.bounds;
    x = Phaser.Math.Clamp(x, left, right);
    y = Phaser.Math.Clamp(y, top, bottom);
    if (!this.blocked(x, y)) return sprite.setPosition(x, y);
    for (let radius = 4; radius <= Math.max(right - left, bottom - top) + 4; radius += 4) {
      for (let offset = 0; offset <= radius; offset += 4) {
        for (const a of [offset, -offset]) {
          for (const b of [radius, -radius]) {
            if (!this.blocked(x + a, y + b)) return sprite.setPosition(x + a, y + b);
            if (!this.blocked(x + b, y + a)) return sprite.setPosition(x + b, y + a);
          }
        }
      }
    }
  }

  move(sprite, dx, dy) {
    const {left, top, right, bottom} = this.bounds;
    // Subdivide long frames so a hitch cannot jump a trunk or thin wall.
    const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 5);
    for (let i = 0; i < steps; i++) {
      const x = Phaser.Math.Clamp(sprite.x + dx / steps, left, right);
      const y = Phaser.Math.Clamp(sprite.y + dy / steps, top, bottom);
      if (!this.blocked(x, sprite.y)) sprite.x = x;
      if (!this.blocked(sprite.x, y)) sprite.y = y;
    }
  }

  clear(from, to) {
    const dx = to.x - from.x, dy = to.y - from.y;
    const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 4));
    for (let i = 1; i <= steps; i++) {
      if (this.blocked(from.x + dx * i / steps, from.y + dy * i / steps)) return false;
    }
    return true;
  }

  // Search on demand, anchored at the hero so even narrow exits are usable.
  path(from, goal) {
    if (this.clear(from, goal)) return [{x: goal.x, y: goal.y}];
    const step = this.bounds.right > 4000 ? 24 : 12;
    const distance = p => Math.hypot(goal.x - p.x, goal.y - p.y);
    const start = {x: from.x, y: from.y, cost: 0, score: 0};
    const queue = [start], costs = new Map([[0, 0]]);
    const width = Math.ceil((this.bounds.right - this.bounds.left) / step) + 1;
    const directions = [[step,0],[-step,0],[0,step],[0,-step]];
    let best = start;
    // A* keeps long trips across the capital local to the chosen streets.
    while (queue.length) {
      const p = queue.pop();
      if (distance(p) < distance(best)) best = p;
      if (distance(p) <= step * 1.5 && this.clear(p, goal)) {
        best = {...goal, parent: p};
        break;
      }
      for (const [dx, dy] of directions) {
        const x = p.x + dx, y = p.y + dy;
        const key = Math.round((y-start.y)/step) * width + Math.round((x-start.x)/step);
        const cost = p.cost + step;
        if (cost >= (costs.get(key) ?? Infinity) || this.blocked(x, y)) continue;
        costs.set(key, cost);
        const score = cost + Math.abs(goal.x-x) + Math.abs(goal.y-y);
        let low = 0, high = queue.length;
        while (low < high) {
          const mid = (low + high) >> 1;
          if (queue[mid].score >= score) low = mid + 1;
          else high = mid;
        }
        queue.splice(low, 0, {x, y, cost, score, parent: p});
      }
    }
    const points = [];
    for (let p = best; p.parent; p = p.parent) points.push(p);
    const path = [];
    let current = start;
    while (points.length) {
      const next = points.pop();
      if (!points.length || !this.clear(current, points[points.length - 1])) {
        path.push({x: next.x, y: next.y});
        current = next;
      }
    }
    return path;
  }

  /** Keep walking and the hero breaks into a jog: no button to hold, so it works the same on keys, touch and tap-to-walk.
   *  Returns the speed multiple, 1 to JOG, ramping up after JOG_AFTER ms of unbroken movement. */
  jog(now) {
    const JOG = 1.4, JOG_AFTER = 800, RAMP = 500;
    if (!(now - this.movedAt < 120)) this.startedAt = now; // stopped (or first step): walk again
    this.movedAt = now;
    return 1 + (JOG - 1) * Math.max(0, Math.min(1, (now - this.startedAt - JOG_AFTER) / RAMP));
  }

  advance(scene, dx, dy, speed, jog) {
    const hero = scene.hero;
    if (dx || dy) {
      scene.target = null;
    } else if (scene.target) {
      const path = scene.target.path ??= this.path(hero, scene.target);
      if (!path.length) {
        scene.target = null;
        return;
      }
      dx = path[0].x - hero.x;
      dy = path[0].y - hero.y;
      const distance = Math.hypot(dx, dy);
      if (distance <= speed * (jog ? 1.4 : 1)) {
        speed = distance;
        path.shift();
        if (!path.length) scene.target = null;
      }
    }
    const length = Math.hypot(dx, dy);
    if (!length || !speed) return;
    if (jog) speed *= this.jog(performance.now());
    const {x, y} = hero;
    this.move(hero, dx / length * speed, dy / length * speed);
    if (dx) hero.setFlipX(dx < 0);
    if (x === hero.x && y === hero.y) scene.target = null;
  }
}
