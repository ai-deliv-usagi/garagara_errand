// 進行: 始める、1日を終える、翌日へ、タイトルへ
import { receipt } from './receipt.js';
import { bestText, final } from './result.js';
import { safeOf } from '../rules/cart.js';
import { BAN, GOAL, N } from '../rules/config.js';
import { NOTICE } from '../rules/days.js';
import { headline, invoice } from '../rules/invoice.js';
import { newGame } from '../rules/store.js';
import { announce } from '../screen/announce.js';
import { $, INK } from '../screen/dom.js';
import { reset } from '../screen/place3d.js';
import { hush, noise, tone, wake } from '../screen/sound.js';
import { shout } from '../screen/words.js';
import { G, best, day, debt, mode, next, run, set } from '../state.js';

export function finish() {
  set.mode('end');
  set.endT(0);
  set.joy(null);
  hush();
  set.pa(null);
  try {
    speechSynthesis.cancel();
  } catch {}
  if (!run) set.run(newRun());
  const paid = G.over === 'paid',
    me = G,
    ban = G.over === 'banned';
  const inv = invoice(G),
    out = ban || inv.debt >= BAN;
  run.sum.push(inv.sum);
  if (paid) run.safe += safeOf(G);
  run.early += inv.early;
  run.end = { day, out, debt: inv.debt, early: run.early };
  set.next(out || day >= GOAL ? null : { day: day + 1, debt: inv.debt });
  if (paid) {
    [0, 0.1, 0.2].forEach(t => tone(1500, 1500, 0.06, 0.2, 'square', t));
    if (safeOf(G) === N)
      [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.3, 0.18, 'triangle', 0.4 + i * 0.12));
  } else {
    noise(0.5, 1, 160);
    tone(200, 50, 0.7, 0.5);
    set.shake(18);
    shout(ban ? 'つまみ出された!' : 'ガラガラ…ピシャッ', ban ? 44 : 34, ban ? '#e2382b' : INK, 1.4);
  }
  setTimeout(
    () => {
      if (mode !== 'end' || G !== me) return;
      $('hl').textContent = headline(G).replace(/[がを、。]/g, '$&\u200b');
      $('sum').textContent = paid
        ? `無事 ${safeOf(G)}/${N}品　残り${G.t.toFixed(1)}秒`
        : ban
          ? '警備員に両脇を抱えられて退店'
          : G.stack.length
            ? `レジに間に合わず、${G.stack.length}品とも没収`
            : 'レジに間に合わず閉店';
      $('again').textContent = next ? '翌日も行く' : '結果を見る';
      $('other').hidden = !next;
      $('res').hidden = false;
      receipt(me);
    },
    paid ? 700 : 1300,
  );
}
function toTitle() {
  set.mode('title');
  set.next(null);
  set.run(newRun());
  set.day(1);
  set.debt(0);
  set.G(newGame((Math.random() * 2 ** 31) | 0));
  reset();
  set.fl([]);
  set.bits([]);
  set.pa(null);
  hush();
  $('fin').hidden = $('res').hidden = true;
  $('title').hidden = false;
  $('bestT').hidden = !best;
  $('bestT').textContent = bestText(best);
}
function start(s) {
  wake();
  hush();
  set.seed(s);
  set.G(newGame(s, day, debt));
  reset();
  set.fl([]);
  set.bits([]);
  set.shake(0);
  set.joy(null);
  const me = G;
  set.shown(debt);
  set.kick(0);
  set.pa(null);
  set.said({});
  set.mode('play');
  $('title').hidden = $('res').hidden = true;
  shout(day === GOAL ? '最終日' : day + '日目', 64, '#e2382b', 1.1);
  const nt = NOTICE[day];
  if (nt)
    setTimeout(() => {
      if (G === me) announce('day', nt);
    }, 700);
  tone(880, 880, 0.2, 0.2, 'square');
}
const newRun = () => ({ sum: [], safe: 0, early: 0, crush: 0, aunt: 0, toss: 0, crash: 0, slip: 0 });
export const fresh = () => {
  $('fin').hidden = true;
  set.run(newRun());
  set.day(1);
  set.debt(0);
  start((Math.random() * 2 ** 31) | 0);
};

// 翌日へ、出禁のあとは1日目から
export const go = () => {
  if (next) {
    set.day(next.day);
    set.debt(next.debt);
    set.next(null);
    start((Math.random() * 2 ** 31) | 0);
  } else if (mode === 'end' && $('fin').hidden) final();
  else fresh();
};
$('go').onclick = $('other').onclick = () => {
  set.next(null);
  fresh();
};
$('again').onclick = go;
$('fa').onclick = fresh;
$('ft').onclick = toTitle;
