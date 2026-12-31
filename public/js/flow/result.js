// 最後の結果、称号、Xのシェア文。ボタンの並びはズゴゴ掃除機とそろえる
import { GOAL, PLAY, SWIFT } from '../rules/config.js';
import { yen } from '../rules/invoice.js';
import { $ } from '../screen/dom.js';
import { noise, tone } from '../screen/sound.js';
import { best, run, set } from '../state.js';

export const rankOf = e =>
  !e.out
    ? e.debt <= 0
      ? e.early >= SWIFT
        ? '神速の優良客'
        : '伝説の優良客'
      : e.debt < 12000
        ? '名誉店長'
        : 'すべり込み名誉店長'
    : [
        ,
        '初日で伝説',
        '破壊の新人',
        '三日で有名人',
        '町内の要注意人物',
        '折り返しの問題児',
        '店長の悩みの種',
        '顔なじみの危険人物',
        '惜しい常連',
        'あと一歩の客',
        '最終日に散った客',
      ][e.day];
const secret = r => {
  const t = r.sum.reduce((a, b) => a + b, 0),
    c = [
      [r.aunt / 8, 'おばちゃんの宿敵'],
      [r.crash / 12, '棚クラッシャー'],
      [r.crush / 16, '卵の天敵'],
      [r.toss / 8, '特売の配達人'],
      [r.slip / 10, '氷上のおつかい'],
      [t / 90000, '歩く災害'],
      [r.safe / 85, '買い物上手'],
    ].sort((a, b) => b[0] - a[0])[0];
  return c[0] >= 1 ? c[1] : '';
};
const better = (a, b) =>
  !b || (!a.out && b.out) || (a.out === b.out && (a.out ? a.day > b.day : a.debt < b.debt));
export const bestText = b =>
  b ? '今回のベスト ' + (b.out ? b.day + '日目で出禁' : `完走(累計${yen(b.debt)})`) : '';
export function final() {
  const e = run.end,
    total = run.sum.reduce((a, b) => a + b, 0),
    rk = rankOf(e),
    sc = secret(run),
    nw = better(e, best),
    had = !!best;
  if (nw) set.best(e);
  $('fin').className = e.out ? '' : 'win';
  $('fk').textContent = e.out ? 'おつかい終了' : 'おつかい達成';
  $('fh').textContent = e.out ? `${e.day}日目で出禁` : '10日間、\u200b完走!';
  $('fr').textContent = `称号「${rk}」`;
  $('fs').textContent = sc ? `+ 裏称号「${sc}」` : '';
  $('fy').lastElementChild.textContent = yen(total);
  const mx = Math.max(3000, ...run.sum);
  $('fb').innerHTML = Array.from({ length: GOAL }, (_, i) => {
    const v = run.sum[i];
    return `<div class="${v === undefined ? 'no' : e.out && i === e.day - 1 ? 'x' : ''}"><i style="height:${v === undefined ? 0 : Math.max(3, (v / mx) * 100) * 0.72}%"></i>${i + 1}日</div>`;
  }).join('');
  $('fl').innerHTML = [
    ['無事に買えた', run.safe + '品'],
    ['つぶした', run.crush + '個'],
    ['棚に激突', run.crash + '回'],
    ['おばちゃんに衝突', run.aunt + '回'],
    ['投げた', run.toss + '個'],
  ]
    .map(([a, b]) => `<li>${a} ${b}</li>`)
    .join('');
  $('bestR').textContent = nw && had ? '今回のベスト更新!' : bestText(best);
  const txt =
    (e.out
      ? `スーパーに${e.day}日通って出禁になりました。`
      : `スーパーに10日間、出禁にならず通い切りました!`) +
    `被害総額${yen(total)}、称号「${rk}」${sc ? `+裏称号「${sc}」` : ''} #ガラガラおつかい`;
  $('share').href =
    'https://x.com/intent/post?text=' + encodeURIComponent(txt) + '&url=' + encodeURIComponent(PLAY);
  $('res').hidden = true;
  $('fin').hidden = false;
  $('fin').scrollTop = 0;
  if (e.out) {
    noise(0.2, 1, 180);
    tone(110, 45, 0.35, 0.7);
  } else [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.3, 0.16, 'triangle', i * 0.12));
}
