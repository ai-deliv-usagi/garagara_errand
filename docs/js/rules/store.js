// その日の店を作る: 買い物リスト、水たまり、おばちゃん、段ボール、店長
import { AX, AY, TOP } from './config.js';
import { DAYS } from './days.js';
import { FRAG, HEAVY, HOME, SOLID, SPARE } from './goods.js';
import { rng, shuf } from './random.js';
import { setCrates } from './walls.js';

export function makeStore(seed, day = 1) {
  const r = rng(seed),
    D = DAYS[day],
    kinds = [
      ...shuf(HEAVY, r).slice(0, D.h),
      ...shuf(FRAG, r).slice(0, D.f),
      ...shuf(SOLID, r).slice(0, D.s),
    ];
  const sale = shuf(kinds, r).slice(0, D.sale || 0),
    sp = shuf(SPARE, r);
  return {
    seed,
    items: shuf(kinds, r).map(k => {
      const q = sale.indexOf(k),
        [x, y] = q < 0 ? HOME[k] : sp[q];
      return { k, x, y: TOP + y, sale: q >= 0 };
    }),
    S: 37,
    E: 363,
  };
}
export function hazards(seed, d, st) {
  const D = DAYS[d],
    r = rng(seed ^ 0x5bd1e995),
    S = st.S,
    far = ([x, y]) => Math.hypot(x - S, y - TOP - 596) > 110 && Math.hypot(x - st.E, y - TOP - 596) > 60;
  // 段ボール: 通路の途中を丸ごとふさぐ。同じ列は2つまでなので、必ずどこかは通れる
  const crates = [],
    row = [0, 0];
  for (const [a, b] of shuf(
    [0, 1, 2].flatMap(a => [
      [a, 0],
      [a, 1],
    ]),
    r,
  )) {
    if (crates.length >= (D.box || 0)) break;
    const x = [0, 163, 326][a],
      y = TOP + [177, 405][b];
    if (row[b] > 1 || st.items.some(i => Math.abs(i.y - y - 13) < 42 && i.x > x - 20 && i.x < x + 94))
      continue;
    row[b]++;
    crates.push([x, y, 74, 26]);
  }
  const spots = shuf(
    AX.flatMap(x => [...AY.map(y => [x, y]), [x, TOP + 190], [x, TOP + 418]]).concat(
      AY.map(y => [118, y]),
      AY.map(y => [282, y]),
    ),
    r,
  ).filter(
    p => far(p) && crates.every(c => Math.abs(p[0] - c[0] - 37) > 40 || Math.abs(p[1] - c[1] - 13) > 50),
  );
  const aunts = [];
  for (let i = 0; i < (D.aunt || 0); i++) {
    const a = i % 3,
      b = i % 2;
    aunts.push({
      x: AX[a],
      y: AY[b],
      px: AX[a],
      py: AY[b],
      tx: AX[a],
      ty: AY[b],
      i: a,
      j: b,
      busy: 0,
      bait: null,
      vx: 0,
      vy: 0,
      cd: 0,
      id: i,
    });
  }
  return {
    crates,
    wet: spots.slice(0, D.wet || 0).map(([x, y]) => ({ x, y, r: 35 })),
    aunts,
    boss: D.boss ? { x: 200, y: AY[1], a: -Math.PI / 2 } : null,
    dark: !!D.dark,
  };
}
export function newGame(seed, day = 1, debt = 0) {
  const st = makeStore(seed, day),
    hz = hazards(seed, day, st);
  setCrates(hz.crates);
  return {
    st,
    day,
    debt,
    ...hz,
    left: st.items.map(i => ({ ...i })),
    floor: [],
    stack: [],
    x: st.S,
    y: TOP + 596,
    vx: 0,
    vy: 0,
    sx: 0,
    sz: 0,
    vsx: 0,
    vsz: 0,
    t: DAYS[day].t,
    slip: 0,
    inWet: false,
    stun: 0,
    calm: 0,
    soft: null,
    crashCd: 0,
    fx: 0,
    fy: -1,
    cool: 0,
    over: null,
    log: [],
    lost: [],
    bill: [],
    hit: {},
    dmg: 0,
  };
}
