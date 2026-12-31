// 店内放送(帯の表示と読み上げ)
import { mute, tone } from './sound.js';
import { mode, said, set } from '../state.js';

export function announce(id, s) {
  if (said[id] || mode !== 'play') return;
  said[id] = 1;
  set.pa({ s, l: 2.1 });
  [659, 523, 587, 392].forEach((f, i) => tone(f, f, 0.3, 0.1, 'sine', i * 0.13));
  if (!mute)
    try {
      const u = new SpeechSynthesisUtterance(s);
      u.lang = 'ja-JP';
      u.rate = 1.25;
      u.pitch = 1.1;
      speechSynthesis.cancel();
      setTimeout(() => {
        if (!mute && mode === 'play') speechSynthesis.speak(u);
      }, 480);
    } catch {}
}
