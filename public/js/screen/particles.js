// 飛び散る粒と、棚から飛ぶ箱
import { TOP, W } from '../rules/config.js';
import { BOX, T, sc } from './scene.js';
import { stock } from './shop3d.js';
import { G, bits, chunks, set } from '../state.js';

export const BN = 90;
export const bi = new T.InstancedMesh(new T.SphereGeometry(1, 6, 5), new T.MeshLambertMaterial(), BN);
bi.frustumCulled = false;
export const _m = new T.Matrix4();
export const _c = new T.Color();
for (let i = 0; i < BN; i++) bi.setColorAt(i, _c.set('#fff'));
sc.add(bi);
export function burst(x, y, z, c, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.3,
      v = 30 + Math.random() * 130;
    bits.push({
      x,
      y,
      z,
      vx: Math.cos(a) * v,
      vz: Math.sin(a) * v,
      vy: 60 + Math.random() * 150,
      r: 1.5 + Math.random() * 3.5,
      c,
      l: 0.7 + Math.random() * 0.6,
    });
  }
  set.bits(bits.slice(-BN));
}

// 棚から飛んだ箱。床に残る
export const CN = 110;
const ci = new T.InstancedMesh(BOX, new T.MeshLambertMaterial(), CN);
ci.frustumCulled = false;
ci.castShadow = true;
for (let i = 0; i < CN; i++) ci.setColorAt(i, _c.set('#fff'));
sc.add(ci);
const _q = new T.Quaternion();
const _e = new T.Euler();
const _p = new T.Vector3();
const _s = new T.Vector3();
export const put = (k, on) => {
  k.on = on;
  _m.makeScale(...(on ? k.s : [0, 0, 0])).setPosition(...k.l);
  k.I.setMatrixAt(k.i, _m);
  k.I.instanceMatrix.needsUpdate = true;
};
export function crash(e) {
  const near = stock
    .filter(k => k.on && k.b === e.b)
    .map(k => ({ k, d: Math.hypot(k.x - G.x, k.z - G.y) + k.y * 0.2 }))
    .sort((a, b) => a.d - b.d)
    .slice(0, e.n * 2);
  for (const { k } of near) {
    put(k, 0);
    const a = Math.atan2(e.ny, e.nx) + (Math.random() - 0.5) * 2.2,
      v = 50 + Math.random() * 150;
    chunks.push({
      x: k.x,
      y: k.y,
      z: k.z,
      vx: Math.cos(a) * v,
      vz: Math.sin(a) * v,
      vy: 110 + Math.random() * 190,
      s: k.s,
      c: k.c,
      r: Math.random() * 6,
      w: (Math.random() - 0.5) * 18,
    });
  }
  set.chunks(chunks.slice(-CN));
}
export function fly(dt) {
  for (const b of chunks) {
    if (b.rest) continue;
    b.vy -= 520 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;
    b.r += b.w * dt;
    const f = b.s[1] / 2;
    if (b.y < f) {
      b.y = f;
      if (b.vy < -70) {
        b.vy *= -0.35;
        b.vx *= 0.6;
        b.vz *= 0.6;
        b.w *= 0.5;
      } else {
        b.rest = 1;
        b.r = Math.round(b.r / 1.5708) * 1.5708;
      }
    }
    b.x = Math.max(5, Math.min(W - 5, b.x));
    b.z = Math.max(TOP + 5, b.z);
  }
  for (let i = 0; i < CN; i++) {
    const b = chunks[i];
    if (b) {
      _q.setFromEuler(_e.set(b.rest ? 0 : b.r, b.r * 0.7, 0));
      _m.compose(_p.set(b.x, b.y, b.z), _q, _s.set(...b.s));
      ci.setColorAt(i, _c.set(b.c));
    } else _m.makeScale(0, 0, 0);
    ci.setMatrixAt(i, _m);
  }
  ci.instanceMatrix.needsUpdate = true;
  ci.instanceColor.needsUpdate = true;
}
