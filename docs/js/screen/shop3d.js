// 店の建物、棚、レジ、駐車場
import { H, TOP, W } from '../rules/config.js';
import { BLOCKS } from '../rules/walls.js';
import { INK } from './dom.js';
import { loadLabels } from './goods3d.js';
import { BOX, CONE, CYL, M, P, T, label, pic, plane, sc, spr } from './scene.js';

const PC = ['#ff8d7d', '#ffd35c', '#7cc0ff', '#8fd183', '#ee9fcb', '#ffb56b', '#ffffff'];
const world = new T.Group();
sc.add(world);
export const shelves = [];
export const pickG = new T.Group();
export const floorG = new T.Group();
export const reg = new T.Group();
export const sides = new T.Group();
export const stock = []; // sides: 左右の壁。結果画面では塔が隠れないよう消す
export function build() {
  loadLabels();
  const ft = pic(256, 256, c => {
    c.fillStyle = '#eef2fa';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#ccd8ee';
    c.fillRect(0, 0, 128, 128);
    c.fillRect(128, 128, 128, 128);
  });
  ft.wrapS = ft.wrapT = T.RepeatWrapping;
  ft.repeat.set(5, 7.75);
  const fm = new T.Mesh(new T.PlaneGeometry(W, H - TOP), new T.MeshLambertMaterial({ map: ft }));
  fm.rotation.x = -Math.PI / 2;
  fm.position.set(W / 2, 0, (TOP + H) / 2);
  fm.receiveShadow = true;
  const wall = P(BOX, '#ffe9a8', W / 2, 60, TOP - 6, W + 24, 120, 12),
    sign = plane(
      label('スーパー ガラガラ', '#e2382b', '#fff', 1024, 160, 112),
      W / 2,
      86,
      TOP + 0.6,
      300,
      47,
    );
  sides.add(
    ...[-6, W + 6].flatMap(x => [
      P(BOX, '#ffe9a8', x, 17, (TOP + H) / 2, 12, 34, H - TOP),
      P(BOX, '#e2382b', x, 35, (TOP + H) / 2, 13, 4, H - TOP),
    ]),
  );
  world.add(fm, wall, sign, sides);
  const lot = new T.Mesh(new T.PlaneGeometry(3200, 3200), M('#56627c'));
  lot.rotation.x = -Math.PI / 2;
  lot.position.set(W / 2, -2, 500);
  lot.receiveShadow = true;
  world.add(lot);
  const LINE = '#c9d2e4',
    flat = (x, z, w, h, c) => {
      const q = new T.Mesh(new T.PlaneGeometry(w, h), M(c));
      q.rotation.x = -Math.PI / 2;
      q.position.set(x, -1.2, z);
      world.add(q);
    };
  flat(W / 2, H + 26, W + 24, 40, '#aab4c8');
  for (const side of [-1, 1])
    for (let c = 0; c < 3; c++)
      for (let i = 0; i < 9; i++) {
        const x = W / 2 + side * (330 + c * 215),
          z = TOP + i * 88 - 20;
        flat(x, z, 120, 4, LINE);
        if ((i * 7 + c * 5 + (side > 0 ? 3 : 0)) % 4 < 2 && i < 8) {
          const k = ['#e8edf6', '#d9534a', '#4f86d9', '#f0c04a', '#7d8799'][
            (i + c * 2 + (side > 0 ? 1 : 0)) % 5
          ];
          world.add(
            P(BOX, k, x, 15, z + 44, 96, 18, 44),
            P(BOX, k, x - side * 4, 29, z + 44, 52, 14, 38),
            P(BOX, '#1d2740', x - side * 4, 30, z + 44, 54, 9, 34),
          );
          for (const q of [-30, 30]) world.add(P(CYL, INK, x + q, 7, z + 44, 16, 46, 16, Math.PI / 2));
        }
      }
  const m = new T.Matrix4(),
    col = new T.Color();
  BLOCKS.forEach(([x, y, w, h], b) => {
    const o = new T.Group(),
      low = b === 5,
      sh = low ? 20 : 30;
    o.position.set(x + w / 2, 0, y + h / 2);
    if (low) {
      o.add(P(BOX, '#123a8c', 0, sh / 2, 0, w, sh, h), P(BOX, '#ffffff', 0, sh + 1, 0, w + 4, 3, h + 2));
    } else {
      o.add(
        P(BOX, '#8fa6d3', 0, sh / 2, 0, w - 14, sh, h - 14),
        P(BOX, '#e8eefb', 0, 1.5, 0, w, 3, h),
        P(BOX, '#e8eefb', 0, 15, 0, w, 1.6, h),
        P(BOX, '#2f6ce0', 0, sh - 0.6, 0, w, 2.6, h),
        P(BOX, '#d3def4', 0, sh + 0.4, 0, w - 5, 2.6, h - 5),
      );
      const L = [];
      const add = (px, py, pz, a, c, d) => L.push([px, py, pz, a, c, d]);
      for (const ty of [3, 15.8]) {
        for (let z = -h / 2 + 8; z < h / 2 - 4; z += 11.5)
          for (const s of [-1, 1]) if (b) add(s * (w / 2 - 4), ty, z, 7, 8 + ((z * 7) & 3), 9);
        for (let q = -w / 2 + 12; q < w / 2 - 8; q += 11.5)
          for (const s of b ? [-1, 1] : [1]) add(q, ty, s * (h / 2 - 4), 9, 8 + ((q * 5) & 3), 7);
      }
      if (b)
        for (let z = -h / 2 + 14; z < h / 2 - 8; z += 13)
          for (const q of [-6, 6]) add(q, sh + 1.5, z, 10, 6 + ((z * 3) & 3), 10);
      const I = new T.InstancedMesh(BOX, new T.MeshLambertMaterial(), L.length);
      L.forEach(([a, c, d, e, f, h2], i) => {
        m.makeScale(e, f, h2).setPosition(a, c + f / 2, d);
        I.setMatrixAt(i, m);
        I.setColorAt(i, col.set(PC[(i * 5 + b * 3 + ((i / 7) | 0)) % 7]));
      });
      I.castShadow = I.receiveShadow = true;
      o.add(I);
      stock.push(
        ...L.map(([a, c, d, e, f, h2], i) => ({
          I,
          i,
          b,
          x: x + w / 2 + a,
          y: c + f / 2,
          z: y + h / 2 + d,
          s: [e, f, h2],
          l: [a, c + f / 2, d],
          c: PC[(i * 5 + b * 3 + ((i / 7) | 0)) % 7],
          on: 1,
        })),
      );
    }
    world.add(o);
    shelves.push({ o, z: y + h });
  });
  const mat = P(BOX, '#ffd02e', 0, 0.6, 0, 70, 1.2, 54);
  mat.castShadow = false;
  const s = spr('レジ', '#ffd02e', INK);
  s.scale.set(64, 32, 1);
  s.position.y = 62;
  const ar = P(CONE, '#ffd02e', 0, 38, 0, 18, 20, 18, Math.PI);
  reg.add(mat, s, ar);
  reg.userData = { ar, s };
  sc.add(pickG, floorG, reg);
}
