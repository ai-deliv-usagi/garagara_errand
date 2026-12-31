// 1日の終わりのレシート
import { rankOf } from './result.js';
import { BAN, GOAL } from '../rules/config.js';
import { rumorOf } from '../rules/days.js';
import { invoice, stampOf, yen } from '../rules/invoice.js';
import { $, buzz, still } from '../screen/dom.js';
import { ht } from '../screen/frame.js';
import { burst } from '../screen/particles.js';
import { noise, tone } from '../screen/sound.js';
import { G, day, mode, run, set } from '../state.js';

// レシートを1行ずつ打ち、合計を数え上げて、判子を押す
export async function receipt(me) {
  const { L, sum, net, debt: total } = invoice(me),
    out = me.over === 'banned' || total >= BAN,
    ul = $('rl'),
    ok = () => mode === 'end' && G === me,
    wait = t => (still ? 0 : new Promise(r => setTimeout(r, t)));
  ul.textContent = '';
  $('yen').textContent = '¥0';
  $('yen').style.color = '';
  $('st').hidden = true;
  $('st').className = '';
  const cum = v => {
    $('ct').textContent = `累計 ${yen(v)} / 出禁 ${yen(BAN)}`;
    $('cb').style.width = Math.max(0, Math.min(100, (v / BAN) * 100)) + '%';
  };
  cum(me.debt);
  $('rumor').hidden = false;
  $('rumor').textContent =
    !out && day >= GOAL
      ? total > 0
        ? `店長が根負けした。残った被害は${yen(total)}`
        : '店長が根負けした。残った被害はなし'
      : out
        ? '店長「二度と来ないでください」'
        : 'うわさ: ' + rumorOf(day + 1);
  $('rumor').style.visibility = 'hidden';
  const li = L.length
    ? L.map(o => {
        const e = document.createElement('li'),
          a = document.createElement('span'),
          b = document.createElement('b');
        a.textContent = o.n + (o.c > 1 ? ' ×' + o.c : '');
        b.textContent = yen(o.yen);
        if (o.silly) e.className = 'silly';
        if (o.good) e.className = 'good';
        e.append(a, b);
        e.style.visibility = 'hidden';
        ul.append(e);
        return e;
      })
    : [Object.assign(document.createElement('li'), { textContent: '被害なし。店員さんが感動しています' })];
  if (!L.length) ul.append(li[0]);
  set.cardH($('res').offsetHeight);
  let n = 0;
  for (let i = 0; i < L.length; i++) {
    await wait(L[i].silly ? 420 : 170);
    if (!ok()) return;
    li[i].style.visibility = '';
    n += L[i].yen;
    if (L[i].good) {
      $('yen').textContent = yen(n);
      tone(660, 990, 0.2, 0.15, 'triangle');
      continue;
    }
    $('yen').textContent = yen(n);
    tone(L[i].silly ? 700 : 1500, L[i].silly ? 500 : 1500, 0.07, 0.14, 'square');
  }
  await wait(450);
  if (!ok()) return;
  $('yen').textContent = yen(net);
  $('yen').style.color = net < 0 ? '#1a7f45' : '';
  cum(total);
  $('rumor').style.visibility = '';
  const win = !out && day >= GOAL;
  $('st').textContent = win ? rankOf(run.end) : out ? day + '日目で出禁' : stampOf(sum);
  if (win) {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.35, 0.16, 'triangle', i * 0.11));
    for (let i = 0; i < 6; i++)
      setTimeout(() => {
        if (ok())
          burst(
            G.x + (Math.random() - 0.5) * 60,
            ht() + 20,
            G.y + (Math.random() - 0.5) * 60,
            ['#ffd02e', '#ff8d7d', '#7cc0ff', '#8fd183'][i % 4],
            15,
          );
      }, i * 260);
  }
  $('st').hidden = false;
  $('st').className = 'on';
  noise(0.2, 1, 180);
  tone(110, 45, 0.3, 0.7);
  set.shake(12);
  buzz(60);
}
