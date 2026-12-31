// 画面に重ねる表示: 時間、メモ、被害、案内の矢印、小さな地図
import { BAN, GOAL, H, TOP, W } from '../rules/config.js';
import { GOODS } from '../rules/goods.js';
import { yen } from '../rules/invoice.js';
import { BLOCKS } from '../rules/walls.js';
import { BIG, FONT, INK, still } from './dom.js';
import { el, g, hv, ln, poly, rr, tx } from './draw2d.js';
import { scr } from './frame.js';
import { art } from './icons.js';
import { G, VH, VW, clock, fl, joy, kick, mode, pa, set, shown } from '../state.js';

// 画面の外にある物を、端の矢印で示す。レジは常に、商品は一番近い1つだけ
function edge(wx, wz, f, big) {
  const [px, py] = scr(wx, 18, wz),
    dx = wx - G.x,
    dz = wz - G.y,
    L = 44,
    R2 = VW - 44,
    T2 = VW > 900 ? 84 : 176,
    B2 = VH - (VW < 700 ? 158 : 70);
  if (dz < 150 && px > L - 14 && px < R2 + 14 && py > T2 - 26 && py < B2 + 40) return false;
  const [cx, cy] = scr(G.x, 18, G.y),
    l = Math.hypot(dx, dz) || 1,
    u = dx / l,
    v = dz / l,
    t = Math.min(
      u > 0 ? (R2 - cx) / u : u < 0 ? (L - cx) / u : 1e9,
      v > 0 ? (B2 - cy) / v : v < 0 ? (T2 - cy) / v : 1e9,
    ),
    x = Math.max(L, Math.min(R2, cx + u * t)),
    y = Math.max(T2, Math.min(B2, cy + v * t)),
    q = big ? 1 + (still ? 0 : Math.sin(clock * 9) * 0.12) + 0.18 : 1;
  g.save();
  g.translate(x, y);
  g.scale(q, q);
  g.save();
  g.rotate(Math.atan2(v, u));
  poly(
    g,
    [
      [38, 0],
      [22, -13],
      [22, 13],
    ],
    f.c,
  );
  g.restore();
  el(g, 0, 0, 26, 26, INK);
  el(g, 0, 0, 23, 23, f.c);
  f.d();
  g.restore();
  return true;
}
function guide() {
  const near = G.left
    .slice()
    .sort((a, b) => Math.hypot(a.x - G.x, a.y - G.y) - Math.hypot(b.x - G.x, b.y - G.y));
  if (near[0] && G.t > 8) {
    const i = near[0];
    edge(
      i.x,
      i.y,
      {
        c: '#fff',
        d: () => {
          g.scale(0.95, 0.95);
          art[i.k](g);
        },
      },
      false,
    );
  }
  edge(
    G.st.E,
    TOP + 593,
    { c: '#ffd02e', d: () => tx(g, 'レジ', 0, 0, 16, INK) },
    G.t <= 10 || !G.left.length,
  );
}
export function hudDraw() {
  const d = hv.width / VW;
  g.setTransform(d, 0, 0, d, 0, 0);
  g.clearRect(0, 0, VW, VH);
  if (mode === 'play') {
    const lo = G.t <= 10,
      wide = VW > 900,
      w = Math.min(VW - 16, wide ? 380 : 480),
      x0 = wide ? 12 : (VW - w) / 2;
    rr(g, x0, 8, w, 118, 16, '#0b2358');
    tx(g, G.day + '/' + GOAL + '日目 閉店', x0 + 12, 22, 13, '#fff', 'left');
    g.font = `${lo ? 46 : 40}px ${BIG}`;
    g.textAlign = 'left';
    g.fillStyle = lo ? '#ffd02e' : '#fff';
    g.fillText(Math.ceil(G.t), x0 + 12, 58);
    // 買い物メモ: 白い札=まだ 黄色=積んだ 暗い札に×=だめにした
    const cw = (w - 108) / 5;
    G.st.items.forEach((i, n) => {
      const x = x0 + 104 + cw * (n % 5) + cw / 2 - 2,
        y = 30 + ((n / 5) | 0) * 38,
        q = G.stack.find(o => o.k === i.k),
        bad = q?.bad || (!q && G.lost.includes(i.k));
      rr(g, x - cw / 2 + 2, y - 17, cw - 4, 34, 8, bad ? '#3a4566' : q ? '#ffd02e' : '#fff');
      g.globalAlpha = bad ? 0.45 : 1;
      g.save();
      g.translate(x - (q && !bad ? 7 : 0), y);
      g.scale(0.92, 0.92);
      art[i.k](g);
      g.restore();
      g.globalAlpha = 1;
      if (bad) {
        ln(
          g,
          [
            [x - 11, y - 11],
            [x + 11, y + 11],
          ],
          '#ff6b5e',
          4,
        );
        ln(
          g,
          [
            [x + 11, y - 11],
            [x - 11, y + 11],
          ],
          '#ff6b5e',
          4,
        );
      } else if (q)
        ln(
          g,
          [
            [x + 7, y + 1],
            [x + 11, y + 6],
            [x + 18, y - 6],
          ],
          INK,
          4,
        );
    });
    {
      const all = G.debt + G.dmg,
        gw = w - 24,
        q = Math.min(1, shown / BAN),
        z = 20 * (1 + kick * 0.45);
      set.shown(shown + (all - shown) * 0.2);
      if (Math.abs(all - shown) < 1) set.shown(all);
      rr(g, x0 + 12, 98, gw, 20, 10, '#3a5596');
      if (q > 0.01)
        rr(
          g,
          x0 + 12,
          98,
          Math.max(20, gw * q),
          20,
          10,
          q > 0.7 && !still && Math.sin(clock * 14) > 0 ? '#ff8a7e' : '#e2382b',
        );
      g.font = `${z}px ${BIG}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineWidth = 6;
      g.lineJoin = 'round';
      g.strokeStyle = '#0b2358';
      const t = '被害 ' + yen(shown);
      g.strokeText(t, x0 + w / 2, 109);
      g.fillStyle = '#fff';
      g.fillText(t, x0 + w / 2, 109);
      g.textAlign = 'right';
      g.font = `800 13px ${FONT}`;
      g.lineWidth = 4;
      g.strokeText('出禁', x0 + w - 20, 109);
      g.fillText('出禁', x0 + w - 20, 109);
    }
    guide();
    if (pa) {
      const w = Math.min(VW - 16, 440),
        x = (VW - w) / 2;
      const y = VW > 900 ? 12 : 132;
      rr(g, x, y, w, 34, 10, '#ffd02e');
      g.font = `800 13px ${FONT}`;
      let z = 17;
      do {
        g.font = `800 ${z}px ${FONT}`;
      } while (g.measureText('店内放送  ' + pa.s).width > w - 24 && --z > 11);
      g.textAlign = 'center';
      g.fillStyle = INK;
      g.fillText('店内放送  ' + pa.s, VW / 2, y + 18);
    }
    // 小さな地図
    const q = 0.19,
      mw = W * q,
      mh = (H - TOP) * q,
      mx = 12,
      my = VH - mh - 14;
    g.save();
    g.translate(mx, my);
    rr(g, -5, -5, mw + 10, mh + 10, 8, '#0b2358c0');
    for (const [x, y, a, b] of BLOCKS) rr(g, x * q, (y - TOP) * q, a * q, b * q, 2, '#7f97c4');
    rr(g, (G.st.E - 34) * q, 566 * q, 68 * q, 54 * q, 2, '#ffd02e');
    for (const [x, y, a, b] of G.crates) rr(g, x * q, (y - TOP) * q, a * q, b * q + 1, 1, '#e0a860');
    if (G.boss) el(g, G.boss.x * q, (G.boss.y - TOP) * q, 5, 5, '#ff3b2f');
    for (const o of G.wet) el(g, o.x * q, (o.y - TOP) * q, 5, 5, '#5bb8ff');
    for (const o of G.aunts) el(g, o.x * q, (o.y - TOP) * q, 4.5, 4.5, '#c46bff');
    for (const i of G.left) el(g, i.x * q, (i.y - TOP) * q, 4, 4, GOODS[i.k][1] >= 2 ? '#ff5a4a' : '#fff');
    for (const i of G.floor) if (!i.broken) el(g, i.x * q, (i.y - TOP) * q, 3, 3, '#8fe08a');
    el(g, G.x * q, (G.y - TOP) * q, 5.5, 5.5, INK);
    el(g, G.x * q, (G.y - TOP) * q, 4, 4, '#ffd02e');
    g.restore();
    if (joy) {
      g.globalAlpha = 0.3;
      el(g, joy.x, joy.y, 42, 42, '#fff');
      g.globalAlpha = 0.8;
      el(g, joy.x + joy.dx * 38, joy.y + joy.dy * 38, 19, 19, INK);
      g.globalAlpha = 1;
    }
  }
  for (const f of fl) {
    const [a, b] = f.ui ? [VW / 2, VH * 0.45] : scr(f.x, f.y, f.z),
      t = Math.max(0, 0.12 - (f.l0 - f.l)) / 0.12;
    g.globalAlpha = Math.min(1, f.l * 2.5);
    g.font = `${f.s2 * (1 + t * 0.6)}px ${BIG}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 8;
    g.lineJoin = 'round';
    g.strokeStyle = '#fff';
    const w = g.measureText(f.s).width / 2 + 8,
      x = Math.max(w, Math.min(VW - w, a)),
      y = Math.max(pa ? 190 : 152, b - (f.l0 - f.l) * 40);
    g.strokeText(f.s, x, y);
    g.fillStyle = f.c;
    g.fillText(f.s, x, y);
    g.globalAlpha = 1;
  }
}
