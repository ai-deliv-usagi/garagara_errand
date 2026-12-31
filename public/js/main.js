// 起動と毎フレームの処理
import { on } from './flow/events.js';
import { kgOf, rush } from './rules/cart.js';
import { SLOW } from './rules/config.js';
import { step } from './rules/step.js';
import { newGame } from './rules/store.js';
import { $, dev } from './screen/dom.js';
import { hv } from './screen/draw2d.js';
import { ht, sync } from './screen/frame.js';
import { hudDraw } from './screen/hud.js';
import { buildCart } from './screen/people3d.js';
import { reset } from './screen/place3d.js';
import { cam, ren, sc } from './screen/scene.js';
import { build } from './screen/shop3d.js';
import { noise, tone } from './screen/sound.js';
import { say } from './screen/words.js';
import { G, VH, VW, clock, endT, fl, joy, keys, kick, mode, pa, risk, seed, set, shake } from './state.js';
import './input.js';

let rat = 0;
let warn = 0;
function fit() {
  set.VW(innerWidth);
  set.VH(innerHeight);
  const d = Math.min(2, devicePixelRatio || 1);
  ren.setPixelRatio(d);
  ren.setSize(VW, VH, false);
  hv.width = VW * d;
  hv.height = VH * d;
  cam.aspect = VW / VH;
  cam.fov = Math.max(50, Math.min(80, (2 * Math.atan(Math.tan(0.41) / cam.aspect) * 180) / Math.PI));
  cam.updateProjectionMatrix();
}
let last = 0;
let hold = 0; // hold: キーを押し続けている秒数
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  set.clock(clock + dt);
  if (mode === 'play') {
    let x = joy ? joy.dx : (keys.r || 0) - (keys.l || 0),
      y = joy ? joy.dy : (keys.d || 0) - (keys.u || 0);
    if (!joy) {
      const on = x || y;
      hold = on ? hold + dt : 0;
      const q = keys.slow ? SLOW : Math.min(1, SLOW + Math.max(0, hold - 0.22) * 0.75),
        l = Math.hypot(x, y) || 1;
      x *= q / l;
      y *= q / l;
    }
    set.inp([x, y]);
    const d = Math.hypot(x, y);
    if (d > 1) {
      x /= d;
      y /= d;
    }
    for (let n = 0; n < 4 && mode === 'play'; n++) for (const e of step(G, x, y, dt / 4)) on(e);
    const v = Math.hypot(G.vx, G.vy);
    rat -= dt * v;
    if (rat < 0) {
      const f = Math.max(rush(G) * 0.35, risk);
      rat = 20 - 9 * f;
      noise(0.03 + 0.035 * f, 0.06 + 0.42 * f + kgOf(G) * 0.006, 1100 + 2300 * f - kgOf(G) * 40);
      if (f > 0.1) tone(130 + 420 * f * f, 90 + 300 * f * f, 0.05, 0.03 + 0.1 * f, 'square');
    }
    warn -= dt;
    if (Math.hypot(G.sx, G.sz) > 0.26 && warn < 0 && G.stack.length > 2) {
      warn = 0.7;
      say('グラッ', G.x, ht() + 40, G.y, 25, '#c77700', 0.6);
      tone(500, 380, 0.15, 0.12);
    }
  } else if (mode === 'end') {
    set.endT(endT + dt);
    for (const i of G.floor) i.age += dt;
  }
  set.shake(Math.max(0, shake - dt * 45));
  set.kick(Math.max(0, kick - dt * 5));
  if (pa && (pa.l -= dt) <= 0) set.pa(null);
  for (const f of fl) f.l -= dt;
  set.fl(fl.filter(f => f.l > 0));
  sync(dt);
  ren.render(sc, cam);
  hudDraw();
  requestAnimationFrame(loop);
}
dev(
  matchMedia('(pointer:coarse)').matches ||
    (navigator.maxTouchPoints > 0 && !matchMedia('(hover:hover)').matches)
    ? 'touch'
    : 'pc',
);
const boot = () => {
  build();
  buildCart();
  set.G(newGame(seed));
  reset();
  addEventListener('resize', fit);
  fit();
  $('go').disabled = false;
  $('go').textContent = '入店';
  requestAnimationFrame(loop);
};

// 看板の文字に使う書体を待つ。来なくても2秒で始める
Promise.race([
  Promise.all([
    document.fonts.load(`40px "Dela Gothic One"`, 'スーパーガラガラお米牛乳'),
    document.fonts.load(`800 40px "M PLUS Rounded 1c"`, 'レジ'),
  ]).catch(() => {}),
  new Promise(r => setTimeout(r, 2000)),
]).then(boot);
