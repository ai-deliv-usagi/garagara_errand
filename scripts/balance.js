// 最短ルート計算の検証と、重さバランスの確認。使い方: node scripts/balance.js [売り場の数]
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8');
// ゲーム本体の1つ目の script(画面に触らない計算部分)をそのまま使う
const src = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const { makeStore, best, costOf, walk, blame, N } = new Function(src + ';return{makeStore,best,costOf,walk,blame,N}')();
const M = Number(process.argv[2]) || 300;
const score = { '重さを無視して距離だけ最短': [], '近い順に取るだけ': [], '適当': [] };
let detour = 0, slowest = 0;
const check = (ok, msg) => { if (!ok) throw new Error(msg); };

for (let s = 0; s < M; s++) {
  const st = makeStore(s * 7919), t0 = performance.now(), opt = best(st);
  slowest = Math.max(slowest, performance.now() - t0);
  const b = costOf(st, opt), pct = o => 100 * b.t / costOf(st, o).t;
  check(new Set(opt).size === N, '全品を1回ずつ取っていない');
  for (let i = 0; i < N + 2; i++) for (let j = 0; j < N + 2; j++) {
    const p = walk(st.D[j], st.pts[i]);
    check(p.length - 1 === st.dist[i][j] && p.every(u => st.open[u]), '通れない道を歩いている');
  }
  // 1品の順番を動かして速くなるなら、最短ではない
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const o = opt.slice(); o.splice(j, 0, o.splice(i, 1)[0]);
    check(costOf(st, o).t >= b.t - 1e-6, '最短ではないルートを返した');
  }
  check(blame(st, opt) === null, '最短なのに講評で順番の損を指摘した');
  const byDist = best({ ...st, items: st.items.map(i => ({ ...i, w: 0 })) });
  if (b.steps > costOf(st, byDist).steps) detour++;
  const near = []; let u = N;
  while (near.length < N) {
    const v = [...Array(N).keys()].filter(i => !near.includes(i)).sort((x, y) => st.dist[u][x] - st.dist[u][y])[0];
    near.push(v); u = v;
  }
  const rand = [...Array(N).keys()];
  for (let i = N - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [rand[i], rand[j]] = [rand[j], rand[i]]; }
  // 講評の「○番目なら△秒速い」どおりに動かすと、本当にその分だけ縮むか
  const m = blame(st, rand);
  if (m) {
    const o = rand.slice(); o.splice(m.from - 1, 1); o.splice(m.to - 1, 0, m.n);
    check(Math.abs(costOf(st, rand).t - costOf(st, o).t - m.gain) < 1e-6, '講評の秒数が合わない');
  }
  [byDist, near, rand].forEach((o, i) => Object.values(score)[i].push(pct(o)));
}
console.log(`検証OK: 売り場${M}通り / 計算は最長${slowest.toFixed(0)}ms`);
console.log(`遠回りして重い物を後回しにするのが正解: ${detour}/${M}`);
for (const [k, a] of Object.entries(score)) { a.sort((x, y) => x - y); console.log(`${k}: 中央値${a[a.length >> 1].toFixed(0)}%(下位10% ${a[a.length * .1 | 0].toFixed(0)} / 上位10% ${a[a.length * .9 | 0].toFixed(0)})`); }
