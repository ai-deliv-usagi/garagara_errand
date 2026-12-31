// 店内に飛び出す文字
import { fl } from '../state.js';

export const say = (s, x, y, z, s2, c, l = 1) => fl.push({ s, x, y, z, s2, c, l, l0: l });
export const shout = (s, s2, c, l) => fl.push({ s, ui: 1, s2, c, l, l0: l });
