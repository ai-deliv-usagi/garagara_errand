// 自動プレイで難しさを確かめる。使い方: node scripts/balance.js [回数]
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const { newGame, step, free, GOODS, W, H, TOP, LIMIT, N, safeOf, invoice } = new Function(src + ';return{newGame,step,free,GOODS,W,H,TOP,LIMIT,N,safeOf,invoice}')();
const M = Number(process.argv[2]) || 200, Q = 10, CX = W / Q, CY = H / Q;
const open = [...Array(CX * CY)].map((_, i) => { const x = (i % CX + .5) * Q, y = ((i / CX | 0) + .5) * Q, [a, b] = free(x, y, 12); return Math.hypot(a - x, b - y) < .5; });
function field(tx, ty, r) {
  const d = Array(CX * CY).fill(1e9), q = [];
  open.forEach((o, i) => { if (o && Math.hypot((i % CX + .5) * Q - tx, ((i / CX | 0) + .5) * Q - ty) < r) { d[i] = 0; q.push(i); } });
  for (let h = 0; h < q.length; h++) { const u = q[h], x = u % CX; for (const v of [u - CX, u + CX, x ? u - 1 : -1, x < CX - 1 ? u + 1 : -1]) if (open[v] && d[v] > 1e8) { d[v] = d[u] + 1; q.push(v); } }
  return d;
}
const at = (d, x, y) => { let b = 1e9; for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = d[((y / Q | 0) + j) * CX + (x / Q | 0) + i]; if (v < b) b = v; } return b; };
const rank = { '近い順': () => 0, '重い物から': k => GOODS[k][1] >= 2 ? 0 : 1, '重い物は最後': k => GOODS[k][1] >= 2 ? 1 : 0, '割れ物だけ最後': k => GOODS[k][3] ? 1 : 0 };
const med = a => a.sort((x, y) => x - y)[a.length >> 1];
for (const [name, f] of Object.entries(rank)) for (const power of [1, .75]) {
  const safe = [], rest = [], crush = [], falls = [], yen = []; let closed = 0;
  for (let s = 0; s < M; s++) {
    const G = newGame(s * 7919); let tgt = null, fd, n = 0, dr = 0, think = 0, jx = 0, jy = 0;
    while (!G.over) {
      const pool = [...G.left, ...G.floor.filter(i => !i.broken)];
      if (!tgt || !pool.includes(tgt)) {
        if (tgt !== 'reg') { tgt = pool.map(i => ({ i, d: field(i.x, i.y, 36.9) })).map(o => ({ ...o, c: f(o.i.k) * 1e6 + at(o.d, G.x, G.y) })).sort((a, b) => a.c - b.c)[0]; if (tgt) { fd = tgt.d; tgt = tgt.i; } else { fd = field(G.st.E, TOP + 596, 20); tgt = 'reg'; } }
      }
      if (think-- <= 0) { // 人の反応の遅れとして、0.1秒ごとにだけ向きを変える
        think = 12; let b = 1e9, bx = G.x, by = G.y;
        for (let a = 0; a < 16; a++) for (const r of [14, 26]) { const x = G.x + Math.cos(a * .3927) * r, y = G.y + Math.sin(a * .3927) * r, c = open[(y / Q | 0) * CX + (x / Q | 0)] ? fd[(y / Q | 0) * CX + (x / Q | 0)] + (26 - r) * .02 : 1e9; if (c < b) { b = c; bx = x; by = y; } }
        const l = Math.hypot(bx - G.x, by - G.y) || 1; jx = (bx - G.x) / l * power; jy = (by - G.y) / l * power;
      }
      for (const e of step(G, jx, jy, 1 / 120)) if (e.e === 'drop') dr++;
      if (++n > 120 * 90) break;
    }
    if (G.over === 'closed') closed++; safe.push(G.over === 'paid' ? safeOf(G) : 0); rest.push(G.t); crush.push(G.log.filter(e => e.e === 'crush').length); falls.push(dr); yen.push(invoice(G).sum);
  }
  console.log(`${name}(力${power}): 無事 中央値${med(safe)}/${N} 全部無事${Math.round(safe.filter(x => x === N).length / M * 100)}% 残り${med(rest).toFixed(0)}秒 つぶれ${med(crush)} 落下${med(falls)} 被害¥${med(yen)}(最大${Math.max(...yen)}) 閉店${Math.round(closed / M * 100)}%`);
}
