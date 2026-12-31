// 自動プレイで難しさを確かめる。使い方: node scripts/balance.js [回数]
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const { newGame, step, free, GOODS, W, H, TOP, LIMIT, N, safeOf, invoice, BAN } = new Function(src + ';return{newGame,step,free,GOODS,W,H,TOP,LIMIT,N,safeOf,invoice,BAN}')();
const M = Number(process.argv[2]) || 60, Q = 10, CX = W / Q, CY = H / Q;
const open = [...Array(CX * CY)].map((_, i) => { const x = (i % CX + .5) * Q, y = ((i / CX | 0) + .5) * Q, [a, b] = free(x, y, 12); return Math.hypot(a - x, b - y) < .5; });
function field(tx, ty, r) {
  const d = Array(CX * CY).fill(1e9), q = [];
  open.forEach((o, i) => { if (o && Math.hypot((i % CX + .5) * Q - tx, ((i / CX | 0) + .5) * Q - ty) < r) { d[i] = 0; q.push(i); } });
  for (let h = 0; h < q.length; h++) { const u = q[h], x = u % CX; for (const v of [u - CX, u + CX, x ? u - 1 : -1, x < CX - 1 ? u + 1 : -1]) if (open[v] && d[v] > 1e8) { d[v] = d[u] + 1; q.push(v); } }
  return d;
}
const at = (d, x, y) => { let b = 1e9; for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = d[((y / Q | 0) + j) * CX + (x / Q | 0) + i]; if (v < b) b = v; } return b; };
const rank = { '近い順': () => 0, '重い物から': k => GOODS[k][1] >= 2 ? 0 : 1, '重い物は最後': k => GOODS[k][1] >= 2 ? 1 : 0 };
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
function play(G, f, power) {
  let tgt = null, fd, n = 0, think = 0, jx = 0, jy = 0;
  while (!G.over && n++ < 120 * 60) {
    const pool = [...G.left, ...G.floor.filter(i => !i.broken)];
    if (tgt !== 'reg' && !pool.includes(tgt)) {
      const o = pool.map(i => ({ i, d: field(i.x, i.y, 36.9) })).map(o => ({ ...o, c: f(o.i.k) * 1e6 + at(o.d, G.x, G.y) })).sort((a, b) => a.c - b.c)[0];
      if (o) { fd = o.d; tgt = o.i; } else { fd = field(G.st.E, TOP + 596, 20); tgt = 'reg'; }
    }
    // 残りが少なくなったら切り上げてレジへ
    if (tgt !== 'reg' && G.t < 7 && G.stack.length) { fd = field(G.st.E, TOP + 596, 20); tgt = 'reg'; }
    if (think-- <= 0) { // 人の反応の遅れとして、0.1秒ごとにだけ向きを変える
      think = 12; let b = 1e9, bx = G.x, by = G.y;
      for (let a = 0; a < 16; a++) for (const r of [14, 26]) { const x = G.x + Math.cos(a * .3927) * r, y = G.y + Math.sin(a * .3927) * r, i = (y / Q | 0) * CX + (x / Q | 0), c = open[i] ? fd[i] + (26 - r) * .02 : 1e9; if (c < b) { b = c; bx = x; by = y; } }
      const l = Math.hypot(bx - G.x, by - G.y) || 1; jx = (bx - G.x) / l * power; jy = (by - G.y) / l * power;
    }
    step(G, jx, jy, 1 / 120);
  }
}
for (const [name, f] of Object.entries(rank)) for (const power of [1, .75]) {
  const days = [], perDay = [];
  for (let s = 0; s < M; s++) {
    let debt = 0, d = 1;
    for (; d <= 40; d++) { const G = newGame(s * 7919 + d * 104729, d, debt); play(G, f, power); const v = invoice(G); (perDay[d] ??= []).push(v.debt - debt); debt = v.debt; if (G.over === 'banned' || debt >= BAN) break; }
    days.push(d);
  }
  console.log(`${name}(力${power}): 出禁になる日 中央値${med(days)} (早い1割${days.slice().sort((a, b) => a - b)[M * .1 | 0]} / 遅い1割${days.slice().sort((a, b) => a - b)[M * .9 | 0]}) 1日の増え方 ${[1, 2, 3, 5, 8, 12].filter(d => perDay[d]?.length > 3).map(d => d + '日目' + med(perDay[d])).join(' ')}`);
}
