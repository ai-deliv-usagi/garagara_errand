// 3Dの土台: カメラ、光、形と材質の部品
import { $, BIG, FONT } from './dom.js';
import { rr } from './draw2d.js';

export const T = THREE;
const makeRenderer = () => {
  try {
    return new T.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    // 3D(WebGL)が使えない端末。「準備中…」のまま待たせない
    $('go').textContent = 'この端末では3Dを表示できません';
    throw e;
  }
};
export const ren = makeRenderer();
ren.shadowMap.enabled = true;
ren.shadowMap.type = T.PCFSoftShadowMap;
export const sc = new T.Scene();
export const cam = new T.PerspectiveCamera(60, 1, 5, 2200);
sc.background = new T.Color('#1d55c4');
sc.fog = new T.Fog('#1d55c4', 700, 1500);
export const hemi = new T.HemisphereLight('#ffffff', '#b9c8ea', 1.75);
export const sun = new T.DirectionalLight('#fff4dc', 1.7);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.bias = -0.0012;
sun.shadow.normalBias = 1.2;
Object.assign(sun.shadow.camera, { left: -260, right: 260, top: 300, bottom: -300, near: 10, far: 900 });
sc.add(hemi, sun, sun.target);
const mats = {};
export const M = (c, o) =>
  (mats[c + (o || '')] ??= new T.MeshLambertMaterial({
    color: c,
    ...(o ? { transparent: true, opacity: o } : {}),
  }));
export const BOX = new T.BoxGeometry(1, 1, 1);
export const BALL = new T.SphereGeometry(0.5, 18, 12);
export const CYL = new T.CylinderGeometry(0.5, 0.5, 1, 18);
export const CONE = new T.ConeGeometry(0.5, 1, 16);
export const PRISM = new T.CylinderGeometry(0.5, 0.5, 1, 3);
export const WEDGE = new T.CylinderGeometry(1, 1, 1, 10, 1, false, -0.42, 0.84);
export const BEND = new T.TorusGeometry(11, 3.4, 8, 12, 1.9);
export const P = (geo, c, x, y, z, sx, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => {
  const m = new T.Mesh(geo, typeof c === 'string' ? M(c) : c);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
};
export const grp = (...a) => {
  const o = new T.Group();
  o.add(...a);
  return o;
};
export const pic = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
export const label = (s, bg, fg, w = 256, h = 128, z = 84) =>
  new T.MeshBasicMaterial({
    map: pic(w, h, c => {
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
      c.font = `${z}px ${BIG}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = fg;
      c.fillText(s, w / 2, h / 2 + 4);
    }),
  });
export const plane = (m, x, y, z, w, h, ry = 0) => {
  const p = new T.Mesh(new T.PlaneGeometry(w, h), m);
  p.position.set(x, y, z);
  p.rotation.y = ry;
  return p;
};
export const spr = (s, bg, fg) => {
  const o = new T.Sprite(
    new T.SpriteMaterial({
      map: pic(192, 96, c => {
        rr(c, 4, 4, 184, 88, 40, bg);
        c.font = `800 60px ${FONT}`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = fg;
        c.fillText(s, 96, 52);
      }),
      depthTest: false,
    }),
  );
  o.renderOrder = 5;
  return o;
};
