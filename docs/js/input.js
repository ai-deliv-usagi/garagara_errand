// 指とキーボードの操作
import { on } from './flow/events.js';
import { fresh, go } from './flow/game.js';
import { toss } from './rules/cart.js';
import { STICK } from './rules/config.js';
import { $, dev } from './screen/dom.js';
import { G, joy, keys, mode, set } from './state.js';

const throwIt = () => {
  if (mode === 'play') for (const e of toss(G)) on(e);
};
$('toss').addEventListener('pointerdown', e => {
  e.preventDefault();
  e.stopPropagation();
  throwIt();
});

// 指: 触った所を中心にしたスティック。引いた向きへ進む
addEventListener('pointerdown', e => {
  if (mode !== 'play' || e.target.closest('button')) return;
  set.joy({ id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, t: performance.now() });
});
addEventListener('pointermove', e => {
  if (!joy || e.pointerId !== joy.id) return;
  let x = e.clientX - joy.x,
    y = e.clientY - joy.y;
  const d = Math.hypot(x, y),
    m = STICK;
  if (d > m) {
    joy.x += x * (1 - m / d);
    joy.y += y * (1 - m / d);
    x *= m / d;
    y *= m / d;
  }
  // 小さな震えは無視し、まっすぐに近い向きは上下左右へそろえる
  let l = Math.hypot(x, y) / m,
    q = Math.atan2(y, x);
  const n = (Math.round(q / (Math.PI / 2)) * Math.PI) / 2;
  if (Math.abs(q - n) < 0.24) q = n;
  l = l < 0.14 ? 0 : Math.min(1, (l - 0.14) / 0.8);
  joy.dx = Math.cos(q) * l;
  joy.dy = Math.sin(q) * l;
});
for (const v of ['pointerup', 'pointercancel'])
  addEventListener(v, e => {
    if (joy?.id !== e.pointerId) return;
    const j = joy;
    if (e.pointerType === 'mouse' && v === 'pointerup' && performance.now() - j.t < 220 && (j.dx || j.dy)) {
      j.id = -1;
      setTimeout(() => {
        if (joy === j) set.joy(null);
      }, 420);
    } else set.joy(null);
  });

// キーは位置(e.code)で見る。日本語入力がオンでも動く
const MAP = {
  ArrowLeft: 'l',
  KeyA: 'l',
  ArrowRight: 'r',
  KeyD: 'r',
  ArrowUp: 'u',
  KeyW: 'u',
  ArrowDown: 'd',
  KeyS: 'd',
  ShiftLeft: 'slow',
  ShiftRight: 'slow',
};
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const m = MAP[e.code];
  if (m) {
    keys[m] = 1;
    e.preventDefault();
  }
  if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat && !e.target.closest?.('#other')) {
    e.preventDefault();
    if (mode === 'play') {
      if (e.code === 'Space') throwIt();
    } else if (mode === 'title' && !$('go').disabled) fresh();
    else if (mode === 'end' && (!$('res').hidden || !$('fin').hidden) && !e.target.closest?.('a,#ft')) go();
  }
});
addEventListener('keyup', e => {
  const m = MAP[e.code];
  if (m) keys[m] = 0;
});
addEventListener('blur', () => set.keys({}));
document.addEventListener(
  'touchmove',
  e => {
    if (!e.target.closest?.('#fin')) e.preventDefault();
  },
  { passive: false },
);
addEventListener(
  'pointerdown',
  e => {
    if (e.pointerType === 'touch') dev('touch');
  },
  true,
);
addEventListener(
  'keydown',
  e => {
    if (MAP[e.code]) dev('pc');
  },
  true,
);
