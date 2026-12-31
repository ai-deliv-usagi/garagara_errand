// 2Dの描画の部品
import { $, FONT } from './dom.js';

export const hv = $('hud');
export const g = hv.getContext('2d');
export const rr = (c, x, y, w, h, r, f) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = f;
  c.fill();
};
export const el = (c, x, y, a, b, f, r = 0) => {
  c.beginPath();
  c.ellipse(x, y, a, b, r, 0, 7);
  c.fillStyle = f;
  c.fill();
};
export const ln = (c, p, f, w) => {
  c.beginPath();
  p.forEach(q => c.lineTo(...q));
  c.strokeStyle = f;
  c.lineWidth = w;
  c.lineCap = c.lineJoin = 'round';
  c.stroke();
};
export const poly = (c, p, f) => {
  c.beginPath();
  p.forEach(q => c.lineTo(...q));
  c.closePath();
  c.fillStyle = f;
  c.fill();
};
export const tx = (c, s, x, y, z, f, a = 'center') => {
  c.font = `800 ${z}px ${FONT}`;
  c.textAlign = a;
  c.textBaseline = 'middle';
  c.fillStyle = f;
  c.fillText(s, x, y + 1);
};
