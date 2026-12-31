// ゲームを dt 秒進める。起きたことを配列で返し、画面や音には触らない
import { drag, drop, hOf, high, hurt, kgOf, push, seen } from './cart.js';
import { ASSIST, AX, AY, BAN, CALM, GAIN, LANE, PICK, R, SCOLD, SOFT, TOP } from './config.js';
import { GOODS } from './goods.js';
import { BLOCKS, clear, free, setCrates } from './walls.js';

export function step(G, jx, jy, dt) {
  const ev = [];
  if (G.over) return ev;
  setCrates(G.crates);
  G.stun -= dt;
  G.calm -= dt;
  if (G.stun > 0) jx = jy = 0;
  G.crashCd -= dt;
  if (G.soft) G.soft.t -= dt;
  const kg = kgOf(G),
    vm = 225 / drag(G),
    wet = G.wet.some(w => Math.hypot(w.x - G.x, w.y - G.y) < w.r),
    a = (G.slip > 0 ? 0.5 : 15) / (1 + kg * 0.07),
    ox = G.vx,
    oy = G.vy;
  G.slip -= dt;
  if (wet && !G.inWet && G.slip <= 0 && Math.hypot(ox, oy) * drag(G) > CALM) {
    G.slip = 0.8;
    const l = Math.hypot(ox, oy);
    G.vx = (ox / l) * vm * 1.12;
    G.vy = (oy / l) * vm * 1.12;
    ev.push({ e: 'slip' });
    G.vsx += (Math.random() - 0.5) * 2;
    G.vsz += (Math.random() - 0.5) * 2;
  }
  G.inWet = wet;
  G.vx += (jx * vm - G.vx) * Math.min(1, a * dt);
  G.vy += (jy * vm - G.vy) * Math.min(1, a * dt);
  if (Math.hypot(G.vx, G.vy) * drag(G) > CALM)
    for (let n = G.crates.length; n--;) {
      const [bx, by, bw, bh] = G.crates[n],
        cx = Math.max(bx, Math.min(bx + bw, G.x)),
        cy = Math.max(by, Math.min(by + bh, G.y));
      if (Math.hypot(G.x - cx, G.y - cy) < R + 3 && (cx - G.x) * G.vx + (cy - G.y) * G.vy > 0) {
        const c = G.crates.splice(n, 1)[0];
        ev.push({ e: 'smash', c, vx: G.vx, vy: G.vy });
        hurt(G, '段ボールの山', 900, ev);
        G.vx *= 0.7;
        G.vy *= 0.7;
      }
    }
  const wx = G.x + G.vx * dt,
    wy = G.y + G.vy * dt;
  [G.x, G.y] = free(wx, wy, R);
  let nx = G.x - wx,
    ny = G.y - wy,
    d = Math.hypot(nx, ny);
  if (d > 1e-6) {
    nx /= d;
    ny /= d;
    const v = -(G.vx * nx + G.vy * ny);
    // 棚の角の近くで正面から押し続けたら、角の外へ滑らせる
    if (-(jx * nx + jy * ny) > 0.5)
      for (const [bx, by, bw, bh] of BLOCKS.slice(1)) {
        const side = Math.abs(nx) > 0.9,
          at = side ? G.y : G.x,
          lo = (side ? by : bx) - R - 1,
          hi = (side ? by + bh : bx + bw) + R + 1;
        if (
          Math.hypot(G.x - Math.max(bx, Math.min(bx + bw, G.x)), G.y - Math.max(by, Math.min(by + bh, G.y))) >
          R + 1
        )
          continue;
        const e = at - lo < hi - at ? lo : hi;
        if (Math.abs(e - at) < ASSIST && (side || Math.abs(ny) > 0.9)) {
          const u = Math.sign(e - at) * vm * 0.55;
          if (side) {
            if (Math.abs(jy) < 0.45) G.vy += (u - G.vy) * Math.min(1, 12 * dt);
          } else if (Math.abs(jx) < 0.45) G.vx += (u - G.vx) * Math.min(1, 12 * dt);
        }
      }
    if (v > 0) {
      G.vx += nx * v;
      G.vy += ny * v;
      if (v > 55) ev.push({ e: 'bump', v });
      // 棚: 境目より速いときだけ、超えた分だけ商品が飛び散る。取った直後の棚は境目が甘い。続けて当たっても1.2秒は数えない
      const lim =
          (G.soft && G.soft.t > 0 && Math.hypot(G.soft.x - G.x, G.soft.y - G.y) < 62) ||
          G.left.some(i => Math.hypot(i.x - G.x, i.y - G.y) < 62)
            ? SOFT
            : CALM,
        v0 = v * drag(G);
      if (v0 > lim && G.crashCd <= 0) {
        const b = BLOCKS.slice(0, 5).findIndex(
            ([bx, by, bw, bh]) =>
              Math.hypot(
                G.x - Math.max(bx, Math.min(bx + bw, G.x)),
                G.y - Math.max(by, Math.min(by + bh, G.y)),
              ) <
              R + 1.5,
          ),
          key = b + '/' + Math.round(G.x / 44) + '/' + Math.round(G.y / 44);
        if (b >= 0 && !G.hit[key]) {
          G.hit[key] = 1;
          G.crashCd = 1.2;
          const ex = Math.min(1, (v0 - lim) / (225 - lim)),
            n = 2 + Math.round(ex * 9),
            each = Math.round(150 + ex * 230);
          ev.push({ e: 'crash', b, n, v, nx, ny });
          for (let q = 0; q < n; q++) hurt(G, '棚の商品', each, ev);
        }
      }
    }
  }
  // 塔の揺れ。高いほどゆっくり大きく、上が重いほど強く揺れる
  const ht = high(G);
  let m = 0,
    mh = 0,
    y = 0;
  for (const i of G.stack) {
    const w = GOODS[i.k][1] + 0.4;
    mh += w * (y + hOf(i) / 2);
    m += w;
    y += hOf(i);
  }
  if (ht) {
    const top = mh / m / (ht / 2),
      k = 190 / (1 + ht / 38),
      ax = (G.vx - ox) / dt,
      ay = (G.vy - oy) / dt,
      cap = ax => Math.max(-2600, Math.min(2600, ax));
    const f = GAIN * Math.max(0.55, top);
    G.vsx += (-k * G.sx - 2.6 * G.vsx - cap(ax) * f) * dt;
    G.sx += G.vsx * dt;
    G.vsz += (-k * G.sz - 2.6 * G.vsz - cap(ay) * f) * dt;
    G.sz += G.vsz * dt;
  } else G.sx = G.sz = G.vsx = G.vsz = 0;
  let l = Math.hypot(G.sx, G.sz);
  G.cool -= dt;
  if (l > 0.4 && G.stack.length && G.cool <= 0) {
    drop(G, ev);
    G.cool = 0.28;
    G.sx *= 0.75;
    G.sz *= 0.75;
    G.vsx *= 0.4;
    G.vsz *= 0.4;
  }
  l = Math.hypot(G.sx, G.sz);
  if (l > 0.6) {
    G.sx *= 0.6 / l;
    G.sz *= 0.6 / l;
  }
  for (let n = G.left.length; n--;) {
    const i = G.left[n];
    if (Math.hypot(i.x - G.x, i.y - G.y) < PICK) {
      G.soft = { x: i.x, y: i.y, t: 0.7 };
      G.left.splice(n, 1);
      push(G, { k: i.k }, ev);
    }
  }
  for (let n = G.floor.length; n--;) {
    const i = G.floor[n];
    i.age += dt;
    if (!i.broken && !i.bait && i.age > 0.9 && Math.hypot(i.x - G.x, i.y - G.y) < 28) {
      G.floor.splice(n, 1);
      push(G, { k: i.k }, ev);
    }
  }
  if (G.boss) {
    const b = G.boss;
    if (G.stun > 0) b.a = Math.atan2(G.y - b.y, G.x - b.x);
    else b.a += dt * 0.75;
    if (G.calm <= 0 && Math.hypot(G.vx, G.vy) * drag(G) > CALM && seen(G)) {
      G.stun = 1.1;
      G.calm = 3;
      G.slip = 0;
      hurt(G, '店長の注意料', SCOLD, ev);
      ev.push({ e: 'scold' });
    }
    const dx = G.x - b.x,
      dy = G.y - b.y,
      l = Math.hypot(dx, dy);
    if (l < 29 && l > 0.1) [G.x, G.y] = free(b.x + (dx / l) * 29, b.y + (dy / l) * 29, R);
  }
  // おばちゃん: 通路の片側を歩く。反対側を通ればすれ違える。ぶつかった直後と、おとりに夢中の間は無害
  if (jx || jy) {
    const l = Math.hypot(jx, jy);
    G.fx = jx / l;
    G.fy = jy / l;
  }
  for (const o of G.aunts) {
    o.cd -= dt;
    if (o.busy > 0) {
      o.busy -= dt;
      o.vx = o.vy = 0;
      if (o.busy <= 0) {
        const n = AX.flatMap((x, i) => AY.map((y, j) => ({ x, y, i, j, d: Math.hypot(x - o.x, y - o.y) })))
          .filter(n => clear(o.x, o.y, n.x, n.y))
          .sort((p, q) => p.d - q.d)[0];
        o.px = o.x;
        o.py = o.y;
        if (n) {
          o.i = n.i;
          o.j = n.j;
          o.tx = n.x;
          o.ty = n.y;
        }
        o.pi = -1;
      }
      continue;
    }
    if (o.bait) {
      const dx = o.bait.x - o.x,
        dy = o.bait.y - o.y,
        l = Math.hypot(dx, dy);
      if (l < 9) {
        o.busy = 3.2;
        const n = G.floor.indexOf(o.bait);
        if (n >= 0) G.floor.splice(n, 1);
        ev.push({ e: 'grab', o, i: o.bait });
        for (const q of G.aunts)
          if (q !== o && q.bait === o.bait) {
            q.bait = null;
            q.busy = 0.01;
          }
        o.bait = null;
      } else {
        o.vx = (dx / l) * 170;
        o.vy = (dy / l) * 170;
        o.x += o.vx * dt;
        o.y += o.vy * dt;
      }
      continue;
    }
    const dx = o.tx - o.px,
      dy = o.ty - o.py,
      l = Math.hypot(dx, dy),
      sp = 58 + G.day * 4;
    if (l < 3) {
      const n = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]
          .map(([p, q]) => [o.i + p, o.j + q])
          .filter(
            ([p, q]) =>
              p >= 0 &&
              p < 3 &&
              q >= 0 &&
              q < 3 &&
              !(p === o.pi && q === o.pj) &&
              clear(AX[o.i], AY[o.j], AX[p], AY[q]),
          ),
        [p, q] = n.length ? n[(Math.random() * n.length) | 0] : [o.pi ?? o.i, o.pj ?? o.j];
      o.pi = o.i;
      o.pj = o.j;
      o.i = p;
      o.j = q;
      o.tx = AX[p];
      o.ty = AY[q];
    } else {
      o.vx = (dx / l) * sp;
      o.vy = (dy / l) * sp;
      o.px += o.vx * dt;
      o.py += o.vy * dt;
      const k = Math.min(1, dt * 5);
      o.x += (o.px - (dy / l) * LANE - o.x) * k;
      o.y += (o.py + (dx / l) * LANE - o.y) * k;
    }
    if (o.cd > 0) continue;
    const ex = G.x - o.x,
      ey = G.y - o.y,
      e = Math.hypot(ex, ey) || 1;
    if (e < 28) {
      [G.x, G.y] = free(o.x + (ex / e) * 28, o.y + (ey / e) * 28, R);
      const v = Math.max(0, -(G.vx * ex + G.vy * ey) / e) + sp;
      o.cd = 1.6;
      G.vx = (ex / e) * 170;
      G.vy = (ey / e) * 170;
      ev.push({ e: 'aunt', o, v });
      if (v > 150) hurt(G, 'おばちゃんの荷物', 680, ev);
    }
  }
  if (G.debt + G.dmg >= BAN) {
    G.over = 'banned';
    ev.push({ e: 'end' });
    return ev;
  }
  const b = Math.ceil(G.t);
  G.t -= dt;
  if (Math.ceil(G.t) < b) ev.push({ e: 'sec', n: b - 1 });
  if (G.t <= 0) {
    G.t = 0;
    G.over = 'closed';
    ev.push({ e: 'end' });
  } else if (G.stack.length && Math.abs(G.x - G.st.E) < 30 && G.y > TOP + 572) {
    G.over = 'paid';
    ev.push({ e: 'end' });
  }
  return ev;
}
