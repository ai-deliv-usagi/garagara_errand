// 商品の3Dの形と、つぶれた姿
import { INK } from './dom.js';
import { BALL, BEND, BOX, CONE, CYL, P, PRISM, WEDGE, grp, label, plane } from './scene.js';

let RICE;
let MILK;

// 書体が届いてから文字を描く
export function loadLabels() {
  RICE = label('お米', '#e2382b', '#fff');
  MILK = label('牛乳', '#2f6fd0', '#fff');
}

// 商品。床が y=0、高さは GOODS の3番目にそろえる
export const make = {
  rice: () =>
    grp(
      P(BOX, '#f7f0e0', 0, 12, 0, 30, 20, 22),
      P(BOX, '#e9dfc8', 0, 12, 0, 33, 3, 19),
      P(BOX, '#e2382b', 0, 12, 0, 31, 9, 23),
      plane(RICE, 0, 12, 12.7, 16, 9),
      plane(RICE, 0, 12, -12.7, 16, 9, Math.PI),
    ),
  water: () =>
    grp(
      ...[-8, 8].flatMap(x => [
        P(CYL, '#7cc8ff', x, 10, 0, 14, 20, 14),
        P(CYL, '#fff', x, 10, 0, 14.6, 7, 14.6),
        P(CONE, '#7cc8ff', x, 21, 0, 13, 5, 13),
        P(CYL, '#2f7de3', x, 24, 0, 6, 4, 6),
      ]),
    ),
  mikan: () =>
    grp(
      P(BOX, '#c98b4a', 0, 8, 0, 34, 16, 26),
      P(BOX, '#a86c30', 0, 15, 0, 35, 3, 27),
      ...[
        [-10, -6],
        [0, -7],
        [10, -6],
        [-10, 6],
        [0, 6],
        [10, 6],
      ].map(([x, z]) => P(BALL, '#ff9a1f', x, 18, z, 11)),
    ),
  soap: () =>
    grp(
      P(BOX, '#19a8a0', 0, 8.5, 0, 22, 17, 14),
      P(CYL, '#19a8a0', 0, 18, 0, 12, 4, 12),
      P(CYL, '#fff', 0, 21, 0, 9, 6, 9),
      P(BALL, '#fff', 0, 9, 7, 13, 10, 2),
    ),
  hakusai: () =>
    grp(
      P(BALL, '#79c143', 0, 11, 0, 25, 22, 36),
      P(BALL, '#f2f8dd', 0, 11, 8, 20, 18, 26),
      P(BALL, '#a9d873', 0, 14, -6, 20, 17, 24),
    ),
  egg: () =>
    grp(
      P(BOX, '#98a4b8', 0, 3.5, 0, 34, 7, 24),
      ...[-11, 0, 11].flatMap(x => [-6, 6].map(z => P(BALL, '#ffe1bf', x, 9, z, 10, 12, 10))),
    ),
  bread: () =>
    grp(
      P(BOX, '#b8702a', 0, 8, 0, 22, 16, 30),
      P(CYL, '#b8702a', 0, 14, 0, 22, 30, 12, Math.PI / 2),
      P(BOX, '#ffe6b3', 0, 8, 15.2, 18, 13, 0.6),
      P(BOX, '#ffe6b3', 0, 8, -15.2, 18, 13, 0.6),
    ),
  tomato: () => grp(P(BALL, '#e8402f', 0, 8, 0, 21, 16, 21), P(CONE, '#3f9b3a', 0, 16, 0, 10, 3, 10)),
  ice: () =>
    grp(
      P(CONE, '#d99a4e', 0, 6.5, 0, 13, 13, 13, Math.PI),
      P(BALL, '#ff9fc0', 0, 14, 0, 17, 14, 17),
      P(BALL, '#e2382b', 0, 20.5, 0, 5),
    ),
  chips: () =>
    grp(
      P(BALL, '#f2a300', 0, 10.5, 0, 26, 21, 14),
      P(BOX, '#f2a300', 0, 19, 0, 24, 3, 2),
      P(BOX, '#f2a300', 0, 2, 0, 24, 3, 2),
      P(BALL, '#ffe08a', 0, 10.5, 5, 14, 11, 6),
    ),
  banana: () =>
    grp(
      ...[-5, 0, 5].map(z => P(BEND, z ? '#ffd02e' : '#f2b705', 0, 17, z, 1, 1, 1, 0, 0, Math.PI + 0.62)),
      P(BOX, '#7a5a1e', -10, 13, 0, 5, 4, 13),
    ),
  milk: () =>
    grp(
      P(BOX, '#fff', 0, 8.5, 0, 16, 17, 16),
      P(BOX, '#2f6fd0', 0, 8, 0, 16.4, 7, 16.4),
      P(PRISM, '#dbe6f3', 0, 18, 0, 11, 16, 18, Math.PI / 2, 0, 0),
      P(BOX, '#2f6fd0', 0, 22, 0, 3, 3, 16),
      plane(MILK, 0, 8, 8.4, 14, 7),
      plane(MILK, 0, 8, -8.4, 14, 7, Math.PI),
    ),
  fish: () =>
    grp(
      P(BALL, '#5b9bd8', -3, 6.5, 0, 28, 13, 12),
      P(BALL, '#d8ebff', -3, 4.5, 0, 24, 9, 11),
      P(CONE, '#3f78b8', 14, 6.5, 0, 14, 11, 4, 0, 0, Math.PI / 2),
      P(BALL, INK, -12, 8, 5, 2.6),
      P(BALL, INK, -12, 8, -5, 2.6),
    ),
  cheese: () =>
    grp(
      P(WEDGE, '#ffc21f', 0, 7.5, -15, 31, 15, 31),
      P(BALL, '#e09a00', -3, 14, 4, 6, 3, 6),
      P(BALL, '#e09a00', 5, 14, 10, 5, 3, 5),
    ),
  paper: () =>
    grp(
      ...[
        [-7, 0],
        [7, 0],
      ].flatMap(([x]) => [P(CYL, '#fff', x, 10, 0, 14, 20, 14), P(CYL, '#c9a77a', x, 20.1, 0, 5, 0.6, 5)]),
    ),
  carrot: () =>
    grp(
      P(CONE, '#ff7f1f', 0, 8, 2, 12, 30, 12, Math.PI / 2),
      P(CONE, '#3f9b3a', 0, 9, -17, 9, 12, 9, -Math.PI / 2),
      P(CYL, '#d95f08', 0, 8, -3, 11.4, 1, 11.4, Math.PI / 2),
    ),
};
export const splat = {
  egg: '#ffb400',
  bread: '#e0b070',
  tomato: '#e8402f',
  ice: '#ff9fc0',
  chips: '#ffcf4a',
  banana: '#ffe27a',
};
export const squash = (o, k) => {
  if (o.userData.bad) return;
  o.userData.bad = 1;
  o.scale.set(1.35, 0.28, 1.35);
  o.add(P(BALL, splat[k], 0, 9, 0, 25, 18, 25));
};
