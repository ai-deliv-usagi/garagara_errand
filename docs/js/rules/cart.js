// カートと荷物: 重さ、積む、落とす、投げる、危なさ、店長の視界
import { ARC, CALM, R, SEE, SOFT } from './config.js';
import { GOODS, YEN } from './goods.js';
import { BLOCKS, clear, free } from './walls.js';


// 一番上の荷物を前へ投げる。見えている所にいるおばちゃんは飛びつく
export function toss(G) {
  const ev = [];
  if (G.over || !G.stack.length) return ev;
  const ht = high(G),
    i = G.stack.pop();
  let x = G.x,
    y = G.y;
  for (let d = 20; d <= 110; d += 10) {
    const u = G.x + G.fx * d,
      v = G.y + G.fy * d;
    if (!clear(G.x, G.y, u, v)) break;
    x = u;
    y = v;
  }
  const f = {
    ...i,
    src: i,
    x,
    y,
    fx: G.x,
    fy: G.y,
    fh: ht,
    age: 0,
    broken: GOODS[i.k][3] || i.bad ? 1 : 0,
    bait: 1,
  };
  G.floor.push(f);
  G.lost.push(i.k);
  G.log.push({ e: 'toss', b: i.k });
  if (!i.bad) hurt(G, GOODS[i.k][0] + '(おとり)', Math.round(YEN[i.k] / 2), ev);
  ev.push({ e: 'toss', i: f });
  for (const o of G.aunts)
    if (o.busy <= 0 && !o.bait && Math.hypot(o.x - x, o.y - y) < 230 && clear(o.x, o.y, x, y)) o.bait = f;
  return ev;
}

// 店長の視界(扇形)。この中で走ると止められて注意料。歩いていれば前を通っても平気
export const seen = G => {
  const b = G.boss;
  if (!b) return false;
  const dx = G.x - b.x,
    dy = G.y - b.y,
    l = Math.hypot(dx, dy);
  let d = Math.atan2(dy, dx) - b.a;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  return l < SEE && (l < 30 || Math.abs(d) < ARC) && clear(b.x, b.y, G.x, G.y);
};

// 荷物が重いと最高速は落ちるが、そのぶん勢いがつく。境目も同じ割合で下げるので、全速はいつも危なく、ゆっくりはいつも安全
export const drag = G => 1 + kgOf(G) * 0.055;
export const rush = G =>
  Math.max(0, Math.min(1, (Math.hypot(G.vx, G.vy) * drag(G) - CALM * 0.8) / (225 - CALM * 0.8))); // 0=安全 1=全速。境目(CALM)で約0.27
export const kgOf = G => G.stack.reduce((a, i) => a + GOODS[i.k][1], 0);
export const hOf = i => (i.bad ? 6 : GOODS[i.k][2]);
export const high = G => G.stack.reduce((a, i) => a + hOf(i), 0);
export function hurt(G, n, yen, ev) {
  G.bill.push({ n, yen });
  G.dmg += yen;
  ev.push({ e: 'yen', yen });
}
export function push(G, i, ev) {
  G.stack.push(i);
  ev.push({ e: 'pick', i });
  G.vsx += (Math.random() - 0.5) * 0.5;
  G.vsz += (Math.random() - 0.5) * 0.5;
  if (GOODS[i.k][1] >= 2)
    for (const o of G.stack)
      if (o !== i && !o.bad && GOODS[o.k][3]) {
        o.bad = 1;
        G.log.push({ e: 'crush', a: i.k, b: o.k });
        ev.push({ e: 'crush', a: i.k, b: o.k });
        hurt(G, GOODS[o.k][0] + '(圧死)', YEN[o.k], ev);
      }
}
export function drop(G, ev) {
  const l = Math.hypot(G.sx, G.sz) || 1,
    ht = high(G),
    i = G.stack.pop(),
    [x, y] = free(G.x + (G.sx / l) * 44, G.y + (G.sz / l) * 44, 14),
    brk = GOODS[i.k][3] || i.bad;
  const f = {
    ...i,
    x,
    y,
    src: i,
    fx: G.x + G.sx * ht,
    fy: G.y + G.sz * ht,
    fh: ht,
    age: 0,
    broken: brk ? 1 : 0,
  };
  G.floor.push(f);
  if (brk) {
    G.lost.push(i.k);
    G.log.push({ e: 'splat', b: i.k });
    if (!i.bad) hurt(G, GOODS[i.k][0] + '(床に散る)', YEN[i.k], ev);
    hurt(G, '床そうじ代', 500, ev);
  } else hurt(G, GOODS[i.k][0] + '(へこみ)', Math.round(YEN[i.k] / 2), ev);
  ev.push({ e: 'drop', i: f });
}

// jx,jy: 操作の向きと強さ(長さ0〜1)
// このまま進むと棚を崩すか。0=大丈夫 1=大惨事。0.4秒先までの進路で見る
export function danger(G) {
  const k = drag(G),
    l = Math.hypot(G.vx, G.vy);
  if (l * k <= CALM) return 0;
  for (let t = 0.04; t <= 0.4; t += 0.04) {
    const x = G.x + G.vx * t,
      y = G.y + G.vy * t;
    for (const [bx, by, bw, bh] of BLOCKS.slice(0, 5)) {
      const dx = x - Math.max(bx, Math.min(bx + bw, x)),
        dy = y - Math.max(by, Math.min(by + bh, y));
      if (Math.hypot(dx, dy) < R + 1) {
        const v = (Math.abs(dx) > Math.abs(dy) ? Math.abs(G.vx) : Math.abs(G.vy)) * k,
          lim = G.left.some(i => Math.hypot(i.x - x, i.y - y) < 62) ? SOFT : CALM;
        return v > lim ? 0.35 + 0.65 * Math.min(1, (v - lim) / (225 - lim)) : 0;
      }
    }
  }
  return 0;
}
export const safeOf = G => G.stack.filter(i => !i.bad).length;
