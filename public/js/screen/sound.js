// 効果音と閉店の曲
import { $ } from './dom.js';

let ac = null;
export let mute = false;
let mel = [];
export const wake = () => {
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)();
    ac.resume();
  } catch {}
};
export function tone(f, f2, d, v, type = 'sine', at = 0) {
  if (!ac || mute) return;
  const o = ac.createOscillator(),
    a = ac.createGain(),
    t = ac.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f2, t + d);
  a.gain.setValueAtTime(v, t);
  a.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(a).connect(ac.destination);
  o.start(t);
  o.stop(t + d);
  return o;
}
export function noise(d, v, f) {
  if (!ac || mute) return;
  const n = (ac.sampleRate * d) | 0,
    b = ac.createBuffer(1, n, ac.sampleRate),
    a = b.getChannelData(0);
  for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ac.createBufferSource(),
    q = ac.createBiquadFilter(),
    h = ac.createGain();
  s.buffer = b;
  q.type = 'bandpass';
  q.frequency.value = f;
  h.gain.value = v;
  s.connect(q).connect(h).connect(ac.destination);
  s.start();
}

// 閉店の曲(スコットランド民謡)。残り15秒で流れる
export function closing() {
  let t = 0;
  for (const [n, l] of [
    [-5, 1],
    [0, 1.5],
    [0, 0.5],
    [0, 1],
    [4, 1],
    [2, 1.5],
    [0, 0.5],
    [2, 1],
    [4, 1],
    [0, 1.5],
    [0, 0.5],
    [4, 1],
    [7, 1],
    [9, 3],
  ]) {
    const f = 392 * 2 ** (n / 12);
    const o = tone(f, f, l * 0.62, 0.13, 'triangle', t);
    if (o) mel.push(o);
    t += l * 0.6;
  }
}
export const hush = () => {
  for (const o of mel)
    try {
      o.stop();
    } catch {}
  mel = [];
};
$('snd').onclick = () => {
  mute = !mute;
  if (mute) {
    hush();
    try {
      speechSynthesis.cancel();
    } catch {}
  }
  $('snd').textContent = mute ? '音OFF' : '音ON';
};
