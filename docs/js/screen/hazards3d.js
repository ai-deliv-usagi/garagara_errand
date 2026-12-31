// 水たまり、段ボールの山、停電のときの明かり
import { BOX, P, T, sc } from './scene.js';

export const wetG = new T.Group();
sc.add(wetG);
const water = new T.MeshPhongMaterial({
  color: '#2fa8ff',
  transparent: true,
  opacity: 0.72,
  shininess: 200,
  specular: '#ffffff',
});
const glint = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 });
const foam = new T.MeshBasicMaterial({
  color: '#d8f1ff',
  transparent: true,
  opacity: 0.8,
  side: T.DoubleSide,
});
export function makeWet(w) {
  const o = new T.Group(),
    disc = (R0, x, z, m, y) => {
      const q = new T.Mesh(new T.CircleGeometry(R0, 30), m);
      q.rotation.x = -Math.PI / 2;
      q.position.set(x, y, z);
      o.add(q);
      return q;
    };
  disc(w.r, 0, 0, water, 1);
  disc(w.r * 0.55, w.r * 0.72, w.r * 0.4, water, 0.9);
  disc(w.r * 0.42, -w.r * 0.78, -w.r * 0.3, water, 0.8);
  const rings = [0, 1].map(i => {
      const q = new T.Mesh(new T.RingGeometry(0.9, 1, 34), foam);
      q.rotation.x = -Math.PI / 2;
      q.position.y = 1.4;
      o.add(q);
      return q;
    }),
    shine = [
      [-12, -10, 9, 3],
      [9, 6, 13, 3.4],
      [-4, 15, 7, 2.4],
      [24, 12, 6, 2.2],
    ].map(([x, z, a, b]) => {
      const q = new T.Mesh(new T.CircleGeometry(1, 14), glint);
      q.rotation.set(-Math.PI / 2, 0, 0.5);
      q.scale.set(a, b, 1);
      q.position.set(x, 1.6, z);
      o.add(q);
      return q;
    });
  o.userData = { w, rings, shine };
  o.position.set(w.x, 0, w.y);
  return o;
}

// 段ボールの山、店長、特売の札
export const crateG = new T.Group();
sc.add(crateG);
export function makeCrate(c) {
  const o = new T.Group();
  for (const [x, y, z, a, b, d, t] of [
    [-24, 11, 0, 25, 22, 24, 0.05],
    [1, 11, 1, 24, 22, 25, -0.06],
    [25, 11, 0, 24, 22, 24, 0.03],
    [-12, 32, 0, 25, 20, 22, -0.1],
    [14, 31, 1, 23, 18, 22, 0.12],
    [0, 49, 0, 22, 17, 20, 0.2],
  ]) {
    const q = P(BOX, '#c9924f', x, y, z, a, b, d, 0, t);
    o.add(q, P(BOX, '#f0d9ae', x, y + b / 2 - 0.5, z, a * 0.24, 1.4, d + 0.4, 0, t));
  }
  o.position.set(c[0] + 37, 0, c[1] + 13);
  o.userData.c = c;
  return o;
}
export const lamp = new T.PointLight('#ffe9b0', 0, 330, 1.1);
sc.add(lamp);
