// HTMLの要素、書体と色、端末の判別

export const $ = i => document.getElementById(i);
export const INK = '#14213d';
export const FONT = '"M PLUS Rounded 1c",sans-serif';
export const BIG = '"Dela Gothic One",sans-serif';
export const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const buzz = n => {
  try {
    navigator.vibrate?.(n);
  } catch {}
};

// PCかスマホか。最初は端末の種類で決め、実際に触った・キーを押したらそちらに合わせる
export const dev = d => {
  if (document.body.dataset.dev === d) return;
  document.body.dataset.dev = d;
  $('toss').textContent = d === 'pc' ? '投げる Space' : '投げる';
};
