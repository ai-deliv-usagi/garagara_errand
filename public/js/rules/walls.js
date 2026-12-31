// 棚と段ボールの壁。ぶつかりと見通しの判定
import { H, TOP, W } from './config.js';

export const BLOCKS = [
  [0, TOP, W, 44],
  ...[74, 237].flatMap(x => [112, 340].map(y => [x, TOP + y, 89, 156])),
  [74, TOP + 566, 252, 54],
];

// 今日の段ボール。free() が壁として扱う
export let CRATES = [];
export const setCrates = c => {
  CRATES = c;
};
export const clear = (x, y, a, b) => {
  const n = Math.ceil(Math.hypot(a - x, b - y) / 12);
  for (let i = 0; i <= n; i++) {
    const u = x + ((a - x) * i) / n,
      v = y + ((b - y) * i) / n,
      [p, q] = free(u, v, 9);
    if (Math.hypot(p - u, q - v) > 1) return false;
  }
  return true;
};
export function free(x, y, r) {
  for (const [bx, by, bw, bh] of CRATES.length ? BLOCKS.concat(CRATES) : BLOCKS) {
    const cx = Math.max(bx, Math.min(bx + bw, x)),
      cy = Math.max(by, Math.min(by + bh, y)),
      dx = x - cx,
      dy = y - cy,
      d = Math.hypot(dx, dy);
    if (d < r) {
      if (d > 1e-3) {
        x = cx + (dx / d) * r;
        y = cy + (dy / d) * r;
      } else y = by + bh / 2 < y ? by + bh + r : by - r;
    }
  }
  return [Math.max(r, Math.min(W - r, x)), Math.max(TOP + r, Math.min(H - r, y))];
}
