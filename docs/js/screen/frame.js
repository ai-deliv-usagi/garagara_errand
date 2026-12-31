// 毎フレームの3Dの更新とカメラ
import { danger, hOf, high, rush, seen } from '../rules/cart.js';
import { H, W } from '../rules/config.js';
import { $, still } from './dom.js';
import { splat, squash } from './goods3d.js';
import { lamp, wetG } from './hazards3d.js';
import { BN, _c, _m, bi, fly } from './particles.js';
import { arrow, auntG, body, bossM, cart, cone, legs, man, stackG, wheels } from './people3d.js';
import { BASE, obj } from './place3d.js';
import { T, cam, hemi, sun } from './scene.js';
import { floorG, pickG, reg, shelves, sides } from './shop3d.js';
import { G, VH, VW, bits, cardH, clock, endT, inp, mode, risk, set, shake, yaw } from '../state.js';

export const ht = () => high(G);
const v3 = new T.Vector3();
const look = new T.Vector3();
const want = new T.Vector3();
const wl = new T.Vector3();
const ax = new T.Vector3();
let camReady = false;
export function sync(dt) {
  const v = Math.hypot(G.vx, G.vy);
  $('toss').hidden = mode !== 'play';
  $('toss').classList.toggle('off', !G.stack.length);
  if (v > 12) {
    let d = Math.atan2(-G.vx, -G.vy) - yaw;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    set.yaw(yaw + d * Math.min(1, dt * 9));
  }
  const run = mode === 'play' ? Math.min(1, v / 90) : 0,
    ph = clock * 17;
  cart.position.set(G.x, run && !still ? Math.abs(Math.sin(ph * 2)) * 0.7 * run : 0, G.y);
  cart.rotation.y = yaw;
  const hot = mode === 'play' ? rush(G) : 0;
  set.risk(risk + ((mode === 'play' ? danger(G) : 0) - risk) * Math.min(1, dt * 16));
  const sh = still ? 0 : risk;
  body.rotation.z = Math.sin(clock * 64) * 0.05 * sh;
  body.position.y = Math.abs(Math.sin(clock * 57)) * 1.1 * sh;
  arrow.material.color.setHSL(0.6 - 0.6 * Math.min(1, risk * 1.6), 0.85, 0.5);
  const fast = hot > 0.27;
  if (fast && !still && Math.random() < dt * 70 * hot)
    bits.push({
      x: G.x - (G.vx / v) * 20 + (Math.random() - 0.5) * 16,
      y: 3,
      z: G.y - (G.vy / v) * 20 + (Math.random() - 0.5) * 16,
      vx: -G.vx * 0.2,
      vz: -G.vy * 0.2,
      vy: 50 + Math.random() * 50,
      r: 2 + Math.random() * 2.5,
      c: '#ffffff',
      l: 0.35,
    });
  legs.forEach((l, i) => (l.rotation.x = Math.sin(ph + i * Math.PI) * 0.9 * run));
  man.position.y = Math.abs(Math.sin(ph)) * 2.5 * run;
  man.rotation.x = mode === 'play' && G.stun > 0.12 ? -0.75 : -0.18 * run;
  wheels.forEach(w => (w.rotation.x -= (v * dt) / 4));
  // 塔。上ほど大きくしなり、傾いた向きへ倒れる
  const h = ht() || 1,
    s = Math.hypot(G.sx, G.sz);
  let y = 0;
  stackG.position.set(
    G.x + (still ? 0 : Math.sin(clock * 70) * 1.3 * risk),
    cart.position.y + BASE + (still ? 0 : Math.abs(Math.sin(clock * 57)) * 1.2 * risk),
    G.y,
  );
  G.stack.forEach((i, n) => {
    const o = obj(i, stackG);
    if (i.bad) squash(o, i.k);
    const q = y * (0.55 + (0.6 * y) / h) * 1.1;
    i.pop = Math.min(1, (i.pop ?? 0) + dt * 5);
    const b = 1 + Math.sin(i.pop * Math.PI) * 0.25;
    o.position.set(G.sx * q, y * Math.cos(s * 0.6) + (1 - i.pop) * 24, G.sz * q);
    o.rotation.set(0, 0, 0);
    if (s > 1e-4) {
      ax.set(G.sz / s, 0, -G.sx / s);
      o.quaternion.setFromAxisAngle(ax, s * (0.5 + (0.9 * y) / h));
    }
    o.rotateY(yaw + (((n * 2.4) % 1) - 0.5) * 0.5);
    if (!i.bad) o.scale.set(b, 2 - b, b);
    y += hOf(i);
  });
  for (const i of G.floor) {
    const o = obj(i, floorG),
      t = Math.min(1, i.age / 0.5);
    o.position.set(
      i.fx + (i.x - i.fx) * t,
      i.fh * (1 - t * t) + Math.sin(t * Math.PI) * 18,
      i.fy + (i.y - i.fy) * t,
    );
    if (t < 1) {
      o.rotation.set(t * 7, t * 3, t * 5);
    } else {
      o.rotation.set(0, i.x, 0);
      if (i.broken) {
        if (!o.userData.bad && splat[i.k]) squash(o, i.k);
      }
    }
  }
  for (const p of pickG.children) {
    p.position.y = 31 + (still ? 0 : Math.sin(clock * 4 + p.position.x) * 1.5);
    p.userData.o.rotation.y = still ? 0.4 : clock * 1.3 + p.position.x;
  }
  reg.userData.ar.position.y = 38 + Math.sin(clock * 6) * 5;
  reg.userData.ar.visible = reg.userData.s.visible = mode !== 'end';
  bits.forEach(b => {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;
    b.vy -= 420 * dt;
    if (b.y < 1.5) {
      b.y = 1.5;
      b.vx *= 0.8;
      b.vz *= 0.8;
      b.vy = 0;
    }
    b.l -= dt;
  });
  set.bits(bits.filter(b => b.l > 0));
  for (let i = 0; i < BN; i++) {
    const b = bits[i];
    if (b) {
      _m.makeScale(b.r, b.r, b.r).setPosition(b.x, b.y, b.z);
      bi.setColorAt(i, _c.set(b.c));
    } else _m.makeScale(0, 0, 0);
    bi.setMatrixAt(i, _m);
  }
  bi.instanceMatrix.needsUpdate = true;
  bi.instanceColor.needsUpdate = true;
  const pw = mode === 'play' ? Math.hypot(...inp) : 0;
  arrow.visible = pw > 0.05 && !(G.stun > 0);
  if (arrow.visible) {
    arrow.position.set(G.x, 2, G.y);
    arrow.rotation.z = Math.atan2(-inp[0], -inp[1]);
    const q = 0.7 + 0.45 * pw;
    arrow.scale.set(q, q, 1);
  }
  for (const o of auntG.children) {
    const a = o.userData.a,
      w = Math.atan2(-a.vx, -a.vy);
    let d = w - o.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    o.rotation.y += d * Math.min(1, dt * 7);
    const mad = a.bait ? 1 : 0,
      hop =
        mode === 'play' && !still
          ? Math.abs(Math.sin(clock * (mad ? 22 : 11) + a.id)) * (mad ? 2.2 : a.busy > 0 ? 1.6 : 1)
          : 0;
    o.position.set(a.x, hop * 3, a.y);
    o.rotation.z = still ? 0 : Math.sin(clock * 11 + a.id) * 0.07;
    if (a.busy > 0) o.rotation.y += dt * 4;
  }
  for (const o of wetG.children) {
    const { rings, shine, w } = o.userData;
    rings.forEach((q, i) => {
      const t = still ? 0.6 : (clock * 0.55 + i * 0.5) % 1,
        z = w.r * (0.2 + 0.8 * t);
      q.scale.set(z, z, 1);
    });
    shine.forEach((q, i) => (q.visible = still || Math.sin(clock * 3.2 + i * 1.9 + w.x) > -0.35));
  }
  if (mode === 'play' && ((G.inWet && v > 40) || G.slip > 0.25) && Math.random() < dt * 60)
    for (let i = 0; i < 2; i++) {
      const a = Math.random() * 6.3;
      bits.push({
        x: G.x + Math.cos(a) * 14,
        y: 3,
        z: G.y + Math.sin(a) * 14,
        vx: Math.cos(a) * 70 + G.vx * 0.3,
        vz: Math.sin(a) * 70 + G.vy * 0.3,
        vy: 90 + Math.random() * 90,
        r: 1.6 + Math.random() * 2.6,
        c: '#8fd6ff',
        l: 0.5,
      });
    }
  if (G.slip > 0 && mode === 'play' && !still)
    cart.rotation.y = yaw + (1 - Math.pow(1 - (1 - G.slip / 0.8), 2)) * Math.PI * 2;
  if (G.boss) {
    bossM.rotation.y = -G.boss.a - Math.PI / 2;
    cone.rotation.z = -G.boss.a;
    cone.material.opacity = G.stun > 0 ? 0.75 : seen(G) ? 0.55 : 0.28;
  }
  const dk = G.dark && mode === 'play' ? 1 : 0;
  lamp.intensity += ((dk ? 300 : 0) - lamp.intensity) * Math.min(1, dt * 5);
  lamp.position.set(G.x, 90, G.y + 10);
  fly(dt);
  // 明るさ: 閉店が近いと暗くなる
  const dark =
    mode === 'end' && G.over === 'closed'
      ? 0.62
      : G.dark && mode === 'play'
        ? 0.86
        : mode === 'play' && G.t < 10
          ? 0.38 * (1 - G.t / 10)
          : 0;
  hemi.intensity += (1.75 * (1 - dark) - hemi.intensity) * Math.min(1, dt * 4);
  sun.intensity += (1.7 * (1 - dark) - sun.intensity) * Math.min(1, dt * 4);
  sun.target.position.set(W / 2, 0, G.y);
  sun.position.set(W / 2 - 130, 330, G.y + 150);
  // カメラ
  const f = 2 * Math.tan((cam.fov * Math.PI) / 360);
  if (mode === 'end' && endT > 0.5) {
    const back = Math.atan2(Math.sin(yaw), Math.cos(yaw)),
      a =
        (still ? 0.25 : Math.sin(endT * 0.45) * 0.6) +
        (Math.abs(back) < 1.3 ? (back > 0 ? -1 : 1) * 1.05 : 0),
      q = Math.min(0.68, (cardH + 20) / VH),
      D = Math.max(110, (h + 66) / ((1 - q) * 0.86 * f)),
      ly = (h + 50) / 2 - (q / 2) * D * f;
    want.set(G.x + Math.sin(a) * D, h * 0.45 + 48, G.y + Math.cos(a) * D);
    wl.set(G.x, ly, G.y);
    want.y = ly + D * 0.3;
    shelves.forEach(s => (s.o.visible = s.z < G.y + 4));
    sides.visible = false;
  } else if (mode === 'title') {
    want.set(W / 2 + Math.sin(clock * 0.25) * 70, 250, H + 70);
    wl.set(W / 2, 0, 430);
  } else {
    const cx = G.x * 0.62 + (W / 2) * 0.38;
    const z = VW < VH ? 1.18 : 1.2;
    want.set(cx, 285 * z + h * 0.4, G.y + 178 * z + h * 0.2);
    wl.set(cx, 14 + h * 0.2, G.y - (VW < VH ? 34 : 22));
  }
  const e = camReady ? 1 - Math.exp(-dt * (mode === 'end' ? 3.2 : 11)) : 1;
  camReady = true;
  cam.position.lerp(want, e);
  look.lerp(wl, e);
  cam.lookAt(look);
  if (shake > 0 && !still) {
    cam.position.x += (Math.random() - 0.5) * shake * 0.8;
    cam.position.y += (Math.random() - 0.5) * shake * 0.8;
  }
}
export const scr = (x, y, z) => {
  v3.set(x, y, z).project(cam);
  return [((v3.x + 1) / 2) * VW, ((1 - v3.y) / 2) * VH];
};
