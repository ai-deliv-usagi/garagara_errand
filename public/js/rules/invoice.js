// 1日の終わり: 請求書、判子、見出し
import { safeOf } from './cart.js';
import { BAN, EARLY, GOAL, N, PARDON, TOP, forgotOf } from './config.js';
import { GOODS } from './goods.js';

// 請求書。同じ名前はまとめ、最後に理不尽な項目を足す
export function invoice(G) {
  const m = new Map();
  for (const { n, yen } of G.bill) {
    const o = m.get(n) || { n, c: 0, yen: 0 };
    o.c++;
    o.yen += yen;
    m.set(n, o);
  }
  const a = [...m.values()].sort((p, q) => q.yen - p.yen),
    x = [];
  // 残業代が連続日数で上がるのは仕様
  if (G.over === 'closed')
    x.push([G.day > 1 ? `残業代(${G.day}日連続)` : '店員さんの残業代', 1500 + (G.day - 1) * 400]);
  const miss = G.over === 'paid' ? G.left.length + G.floor.filter(i => !i.broken && !i.bait).length : 0;
  const nag = miss ? Math.max(miss * 300, Math.round((forgotOf(G.day) * miss * (miss + 1)) / 100) * 10) : 0;
  if (miss) x.push([`買い忘れ${miss}品、家族の小言`, nag]);
  if (G.log.some(e => e.b === 'egg')) x.push(['卵を産んだ鶏への謝罪', 1000]);
  if (Object.keys(G.hit).length >= 3) x.push(['並べ直した人の腰痛', 3800]);
  if (G.dmg >= 4000) x.push(['店長の胃薬', 1280]);
  if (G.dmg >= 9000) x.push(['店長の有給', 12000]);
  const top = a.slice(0, 5),
    rest = a.slice(5);
  if (rest.length)
    top.push({
      n: 'ほか' + rest.reduce((q, o) => q + o.c, 0) + '件',
      c: 1,
      yen: rest.reduce((q, o) => q + o.yen, 0),
    });
  const L = [...top, ...x.map(([n, yen]) => ({ n, c: 1, yen, silly: 1 }))],
    sum = L.reduce((q, o) => q + o.yen, 0),
    ok = G.over === 'paid' ? safeOf(G) : 0;
  // 店長の許しは累計が0になる分まで。家族の小言は店長には許せない(許すと、1〜2品あきらめて早く帰るほうが得になる)。早割は残り秒数×EARLY×(無事な品数÷10)。買い忘れがあっても按分で付き、0より下に貯められる(後の日の貯金になる)
  const cut = Math.min(ok * ok * PARDON, Math.max(0, G.debt + sum - nag)),
    sec = G.t.toFixed(1),
    early = Math.round((sec * EARLY * ok) / N);
  if (cut) L.push({ n: `店長のゆるし(無事${ok}品)`, c: 1, yen: -cut, good: 1 });
  if (early) L.push({ n: `早割(残り${sec}秒)`, c: 1, yen: -early, good: 1 });
  return { L, sum, early, net: sum - cut - early, debt: G.debt + sum - cut - early };
}
export const STAMP = [
  [18000, '店長、放心'],
  [9000, '店長、激怒'],
  [5000, '店長がマーク中'],
  [2500, '要注意人物'],
  [1, 'ややドジ'],
  [0, '神客'],
];
export const stampOf = y => STAMP.find(o => y >= o[0])[1];
export const yen = n => (n < 0 ? '−' : '') + '¥' + Math.abs(Math.round(n)).toLocaleString('ja-JP');
export function headline(G) {
  if (G.day >= GOAL && G.over !== 'banned' && invoice(G).debt < BAN) return `${GOAL}日間、通い切った!`;
  const n = k => GOODS[k][0],
    c = G.log.filter(e => e.e === 'crush'),
    s = G.log.filter(e => e.e === 'splat'),
    ok = safeOf(G);
  if (G.over === 'banned') return `${G.day}日目、つまみ出された`;
  if (G.over === 'closed') {
    const d = Math.max(1, Math.round(Math.hypot(G.x - G.st.E, G.y - TOP - 596) / 40));
    return d <= 4 ? `閉店!レジまであと${d}歩…` : '閉店。何も買えなかった';
  }
  if (ok === N) return G.t < 4 ? '滑り込みで全部無事!' : '全部無事!見事なおつかい';
  if (c.length + s.length >= 4) return 'おつかい大惨事';
  if (c.length) return `${n(c.at(-1).a)}が${n(c.at(-1).b)}をつぶした`;
  if (s.length) return `${n(s.at(-1).b)}、床に散る`;
  return `無事だけど、${N - ok}品足りない`;
}
