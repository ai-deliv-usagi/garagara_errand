// 商品を棚、カート、床に置き直す。1日の始めの並べ直し
import { TOP } from '../rules/config.js';
import { GOODS } from '../rules/goods.js';
import { make } from './goods3d.js';
import { crateG, makeCrate, makeWet, wetG } from './hazards3d.js';
import { put } from './particles.js';
import { auntG, bossG, makeAunt, stackG } from './people3d.js';
import { CYL, P, T, spr } from './scene.js';
import { floorG, pickG, reg, shelves, sides, stock } from './shop3d.js';
import { G, set } from '../state.js';

export const BASE = 11;
export const objs = new Map();
export const obj = (i, parent) => {
  let o = objs.get(i);
  if (!o) {
    o = make[i.k]();
    objs.set(i, o);
  }
  if (o.parent !== parent) parent.add(o);
  return o;
};
export function gone(i) {
  const o = objs.get(i);
  o?.removeFromParent();
  objs.delete(i);
}
export function reset() {
  for (const o of objs.values()) o.removeFromParent();
  objs.clear();
  pickG.clear();
  floorG.clear();
  stackG.clear();
  for (const i of G.left) {
    const p = new T.Group(),
      h = GOODS[i.k][1] >= 2,
      o = make[i.k]();
    o.scale.setScalar(1.12);
    const d = P(CYL, i.sale ? '#ffd02e' : h ? '#e2382b' : '#ffffff', 0, 1, 0, 40, 2, 40);
    p.add(d, o);
    if (i.sale) {
      const q = spr('特売', '#ffd02e', '#e2382b');
      q.scale.set(36, 18, 1);
      q.position.set(0, h ? 58 : 44, 0);
      p.add(q);
    }
    if (h) {
      const t = spr(GOODS[i.k][1] + 'kg', '#e2382b', '#fff');
      t.scale.set(30, 15, 1);
      t.position.set(0, 41, 0);
      p.add(t);
    }
    p.position.set(i.x, 31, i.y);
    p.userData = { o };
    i.g = p;
    pickG.add(p);
  }
  wetG.clear();
  auntG.clear();
  crateG.clear();
  set.risk(0);
  G.crates.forEach(c => crateG.add(makeCrate(c)));
  bossG.visible = !!G.boss;
  if (G.boss) bossG.position.set(G.boss.x, 0, G.boss.y);
  G.wet.forEach(w => wetG.add(makeWet(w)));
  G.aunts.forEach(a => {
    const o = makeAunt(a.id);
    o.userData.a = a;
    auntG.add(o);
  });
  reg.position.set(G.st.E, 0, TOP + 593);
  set.yaw(0);
  shelves.forEach(s => (s.o.visible = true));
  sides.visible = true;
  set.chunks([]);
  stock.forEach(k => k.on || put(k, 1));
}
