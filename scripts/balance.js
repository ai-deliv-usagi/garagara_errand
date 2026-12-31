// 自動プレイで難しさを確かめる。使い方: node scripts/balance.js [回数]
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const { newGame, step, free, GOODS, W, H, TOP, LIMIT, N, safeOf, invoice, BAN, GOAL, SLOW } = new Function(src + ';return{newGame,step,free,GOODS,W,H,TOP,LIMIT,N,safeOf,invoice,BAN,GOAL,SLOW}')();
const M = Number(process.argv[2]) || 60, Q = 10, CX = W / Q, CY = H / Q;
let open = [];
const scan = () => { open = [...Array(CX * CY)].map((_, i) => { const x = (i % CX + .5) * Q, y = ((i / CX | 0) + .5) * Q, [a, b] = free(x, y, 12); return Math.hypot(a - x, b - y) < .5; }); }; // 段ボールで通れない所は日ごとに変わる
function field(tx, ty, r) {
  const d = Array(CX * CY).fill(1e9), q = [];
  open.forEach((o, i) => { if (o && Math.hypot((i % CX + .5) * Q - tx, ((i / CX | 0) + .5) * Q - ty) < r) { d[i] = 0; q.push(i); } });
  for (let h = 0; h < q.length; h++) { const u = q[h], x = u % CX; for (const v of [u - CX, u + CX, x ? u - 1 : -1, x < CX - 1 ? u + 1 : -1]) if (open[v] && d[v] > 1e8) { d[v] = d[u] + 1; q.push(v); } }
  return d;
}
const at = (d, x, y) => { let b = 1e9; for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = d[((y / Q | 0) + j) * CX + (x / Q | 0) + i]; if (v < b) b = v; } return b; };
const rank = { '近い順': () => 0, '重い物から': k => GOODS[k][1] >= 2 ? 0 : 1, '重い物は最後': k => GOODS[k][1] >= 2 ? 1 : 0 };
const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
function play(G, f, power, cap = 99, near = power) {
  scan(); let boxes = G.crates.length;
  let tgt = null, fd, n = 0, think = 0, jx = 0, jy = 0;
  while (!G.over && n++ < 120 * 60) {
    if (G.crates.length !== boxes) { boxes = G.crates.length; scan(); }
    const pool = [...G.left, ...G.floor.filter(i => !i.broken)];
    if (tgt !== 'reg' && !pool.includes(tgt)) {
      const o = pool.map(i => ({ i, d: field(i.x, i.y, 36.9) })).map(o => ({ ...o, c: f(o.i.k) * 1e6 + at(o.d, G.x, G.y) })).sort((a, b) => a.c - b.c)[0];
      if (o) { fd = o.d; tgt = o.i; } else { fd = field(G.st.E, TOP + 596, 20); tgt = 'reg'; }
    }
    // 残りが少なくなったら切り上げてレジへ
    if (tgt !== 'reg' && (G.t < 7 || G.stack.length >= cap) && G.stack.length) { fd = field(G.st.E, TOP + 596, 20); tgt = 'reg'; }
    if (think-- <= 0) { // 人の反応の遅れとして、0.1秒ごとにだけ向きを変える
      think = 12; let b = 1e9, bx = G.x, by = G.y;
      for (let a = 0; a < 16; a++) for (const r of [14, 26]) { const x = G.x + Math.cos(a * .3927) * r, y = G.y + Math.sin(a * .3927) * r, i = (y / Q | 0) * CX + (x / Q | 0), c = open[i] ? fd[i] + (26 - r) * .02 : 1e9; if (c < b) { b = c; bx = x; by = y; } }
      const l = Math.hypot(bx - G.x, by - G.y) || 1; jx = (bx - G.x) / l * power; jy = (by - G.y) / l * power;
    }
    let sx = jx, sy = jy;
    if (tgt && tgt !== 'reg') { const dx = tgt.x - G.x, dy = tgt.y - G.y, l = Math.hypot(dx, dy); if (l < 95) { const k = near / (Math.hypot(sx, sy) || 1); sx *= k; sy *= k; if (l < 62) { sx = dx / l * near; sy = dy / l * near; } } }
    // 丁寧な人は、店長の近くでは歩く
    if (G.boss && near < 1 && Math.hypot(G.x - G.boss.x, G.y - G.boss.y) < 170) { const l = Math.hypot(sx, sy) || 1; if (l > near) { sx *= near / l; sy *= near / l; } }
    step(G, sx, sy, 1 / 120);
  }
}
const F = rank['近い順'], HV = rank['重い物から'];
const cases = [['ずっとゆっくり・重い物から', HV, SLOW, 99, SLOW], ['棚の近くだけゆっくり・重い物から', HV, 1, 99, SLOW], ['棚の近くだけゆっくり・近い順', F, 1, 99, SLOW], ['ずっと全速・重い物から', HV, 1, 99, 1], ['ずっと全速・近い順', F, 1, 99, 1], ['1品だけで帰る', F, 1, 1, SLOW], ['5品だけで帰る', F, 1, 5, SLOW]];
for (const [name, f, power, cap, near] of cases) {
  const days = [], debts = [], perDay = []; let clearN = 0;
  for (let s = 0; s < M; s++) {
    let debt = 0, d = 1, out = false;
    for (; d <= GOAL; d++) { const G = newGame(s * 7919 + d * 104729, d, debt); play(G, f, power, cap, near); const v = invoice(G); (perDay[d] ??= []).push(v.debt - debt); debt = v.debt; if (G.over === 'banned' || debt >= BAN) { out = true; break; } }
    if (!out) { clearN++; debts.push(debt); } else days.push(d);
  }
  console.log(`${name}: クリア${Math.round(clearN / M * 100)}% 出禁の日 中央値${days.length ? med(days) : '-'} 日ごとの増減 ${perDay.map((a, d) => a.length > 3 ? d + '日' + med(a) : '').filter(Boolean).join(' ')}`);
}
