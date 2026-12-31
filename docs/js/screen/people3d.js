// カート、押す人、おばちゃん、店長、足元の矢印
import { ARC, SEE } from '../rules/config.js';
import { INK } from './dom.js';
import { BALL, BOX, CYL, P, T, grp, pic, sc } from './scene.js';

export const cart = new T.Group();
export const body = new T.Group();
export const stackG = new T.Group();
export const legs = [];
export const wheels = [];
export const man = new T.Group();
export function buildCart() {
  const net = new T.MeshLambertMaterial({
    map: pic(128, 64, c => {
      c.clearRect(0, 0, 128, 64);
      c.strokeStyle = '#ffd02e';
      c.lineWidth = 9;
      for (let x = 0; x <= 128; x += 21.3) {
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, 64);
        c.stroke();
      }
      c.strokeRect(3, 3, 122, 58);
    }),
    transparent: true,
    alphaTest: 0.4,
    side: T.DoubleSide,
  });
  const w = (x, z, a, ry) => {
    const q = new T.Mesh(new T.PlaneGeometry(a, 15), net);
    q.position.set(x, 17, z);
    q.rotation.y = ry;
    q.castShadow = true;
    return q;
  };
  cart.add(body);
  body.add(
    P(BOX, '#ffd02e', 0, 10, 0, 26, 2, 34),
    w(0, 17, 26, 0),
    w(0, -17, 26, 0),
    w(13, 0, 34, Math.PI / 2),
    w(-13, 0, 34, Math.PI / 2),
    P(BOX, '#e2382b', 0, 27, 20, 28, 3, 3),
    P(BOX, INK, -12, 22, 18, 2, 10, 2, 0.3),
    P(BOX, INK, 12, 22, 18, 2, 10, 2, 0.3),
  );
  for (const x of [-10, 10])
    for (const z of [-13, 13]) {
      const q = P(CYL, INK, x, 4, z, 8, 3, 8, 0, 0, Math.PI / 2);
      wheels.push(q);
      body.add(q);
    }
  // 押している人
  man.add(
    P(CYL, '#e2382b', 0, 24, 0, 17, 20, 13),
    P(BALL, '#ffd9b8', 0, 41, 0, 16),
    P(BALL, '#4a2f22', 0, 43.5, 2, 17, 14, 16),
    P(BOX, '#ffd9b8', -8, 27, -7, 4, 4, 15),
    P(BOX, '#ffd9b8', 8, 27, -7, 4, 4, 15),
  );
  for (const x of [-4.5, 4.5]) {
    const q = grp(P(BOX, '#23407c', 0, -7, 0, 6, 14, 6), P(BOX, '#fff', 0, -13, -2, 6.5, 3.5, 10));
    q.position.set(x, 15, 0);
    legs.push(q);
    man.add(q);
  }
  man.position.z = 30;
  cart.add(man);
  sc.add(cart, stackG);
}

// 足元の矢印(向きと強さ)
const mk = (geo, o) => {
  const m = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({
      color: '#e2382b',
      transparent: true,
      opacity: o,
      depthTest: false,
      side: T.DoubleSide,
    }),
  );
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 3;
  sc.add(m);
  return m;
};
export const arrow = mk(
  new T.ShapeGeometry(
    new T.Shape(
      [
        [-9, 34],
        [0, 52],
        [9, 34],
        [0, 39],
      ].map(p => new T.Vector2(...p)),
    ),
  ),
  0.85,
);
export const auntG = new T.Group();
sc.add(auntG);
export const bossG = new T.Group();
sc.add(bossG);
export const cone = new T.Mesh(
  new T.CircleGeometry(SEE, 26, -ARC, ARC * 2),
  new T.MeshBasicMaterial({
    color: '#ff3b2f',
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    side: T.DoubleSide,
  }),
);
cone.rotation.x = -Math.PI / 2;
cone.position.y = 1.8;
export const bossM = grp(
  P(CYL, '#20304f', 0, 20, 0, 23, 30, 18),
  P(BOX, '#fff', 0, 26, -8.6, 8, 14, 1.5),
  P(BOX, '#e2382b', 0, 24, -9.4, 3, 12, 1),
  P(BALL, '#ffd9b8', 0, 43, 0, 18),
  P(BALL, '#2b2b2b', 0, 49, 3, 17, 8, 15),
  P(BOX, '#2b2b2b', 0, 39.5, -9, 10, 2.6, 2),
  P(BOX, INK, -4, 45, -8.6, 5, 1.8, 1, 0, 0, -0.35),
  P(BOX, INK, 4, 45, -8.6, 5, 1.8, 1, 0, 0, 0.35),
  P(BOX, '#20304f', -13, 26, -5, 6, 6, 16),
  P(BOX, '#20304f', 13, 26, -5, 6, 6, 16),
);
bossG.add(cone, bossM);
export function makeAunt(k) {
  const c = ['#8b5cf6', '#e0559a', '#2f9e8f'][k % 3],
    o = new T.Group();
  o.add(
    P(CYL, c, 0, 17, 0, 24, 24, 20),
    P(CYL, '#fff', 0, 15, -8, 16, 16, 6),
    P(BALL, '#ffd9b8', 0, 36, 0, 17),
    P(BOX, INK, -4, 37, -8.2, 4, 2.4, 1),
    P(BOX, INK, 4, 37, -8.2, 4, 2.4, 1),
    P(BALL, '#e2382b', 0, 31.5, -8, 5, 2.5, 2),
  );
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7;
    o.add(P(BALL, k % 2 ? '#8a5a9c' : '#5a4a44', Math.cos(a) * 7, 43 + (i % 3), Math.sin(a) * 7 + 2, 10));
  }
  o.add(P(BALL, k % 2 ? '#8a5a9c' : '#5a4a44', 0, 46, 2, 14));
  o.add(
    P(BOX, '#2f9e8f', 0, 17, -26, 22, 12, 20),
    P(BOX, INK, 0, 22, -14, 20, 2.5, 2.5),
    P(BALL, '#79c143', -4, 25, -26, 11, 9, 16),
    P(BOX, '#ffe6b3', 6, 25, -24, 7, 12, 7),
  );
  for (const x of [-9, 9]) for (const z of [-19, -33]) o.add(P(CYL, INK, x, 4, z, 2.5, 8, 8, 0, 0, 0));
  return o;
}
