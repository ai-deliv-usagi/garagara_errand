// 画面側で共有する状態

export let G;
export let cardH = 300;
export let shown = 0;
export let kick = 0;
export let pa = null;
export let said = {};
export let day = 1;
export let debt = 0;
export let best = null;
export let next = null;
export let run = null;
export let mode = 'title';
export let joy = null;
export let keys = {};
export let fl = [];
export let bits = [];
export let shake = 0;
export let seed = (Math.random() * 2 ** 31) | 0;
export let clock = 0;
export let VW = 390;
export let VH = 700;
export let yaw = Math.PI;
export let endT = 0;
export let risk = 0;
export let chunks = [];
export let inp = [0, 0];

// 別のファイルから書き換えるときは set.名前(値) を使う(import した変数には直接代入できないため)
export const set = {
  G: v => (G = v),
  VH: v => (VH = v),
  VW: v => (VW = v),
  best: v => (best = v),
  bits: v => (bits = v),
  cardH: v => (cardH = v),
  chunks: v => (chunks = v),
  clock: v => (clock = v),
  day: v => (day = v),
  debt: v => (debt = v),
  endT: v => (endT = v),
  fl: v => (fl = v),
  inp: v => (inp = v),
  joy: v => (joy = v),
  keys: v => (keys = v),
  kick: v => (kick = v),
  mode: v => (mode = v),
  next: v => (next = v),
  pa: v => (pa = v),
  risk: v => (risk = v),
  run: v => (run = v),
  said: v => (said = v),
  seed: v => (seed = v),
  shake: v => (shake = v),
  shown: v => (shown = v),
  yaw: v => (yaw = v),
};
