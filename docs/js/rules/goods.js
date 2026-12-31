// 商品: 重さ、高さ、値段、棚の定位置

//        名前, kg, 積んだ高さ, つぶれるか
export const GOODS = {
  rice: ['お米', 5, 24],
  water: ['水', 4, 26],
  mikan: ['みかん箱', 3, 24],
  soap: ['洗剤', 2, 24],
  hakusai: ['白菜', 2, 22],
  egg: ['卵', 0.2, 15, 1],
  bread: ['食パン', 0.2, 20, 1],
  tomato: ['トマト', 0.2, 17, 1],
  ice: ['アイス', 0.2, 20, 1],
  chips: ['ポテチ', 0.2, 21, 1],
  banana: ['バナナ', 0.2, 18, 1],
  milk: ['牛乳', 0.5, 23],
  fish: ['魚', 0.2, 13],
  cheese: ['チーズ', 0.2, 15],
  paper: ['トイレ紙', 0.2, 21],
  carrot: ['にんじん', 0.2, 14],
};
export const YEN = {
  rice: 3480,
  water: 980,
  mikan: 2980,
  soap: 598,
  hakusai: 398,
  egg: 298,
  bread: 258,
  tomato: 398,
  ice: 320,
  chips: 178,
  banana: 258,
  milk: 268,
  fish: 880,
  cheese: 548,
  paper: 698,
  carrot: 198,
};
export const K = Object.keys(GOODS);
export const HEAVY = K.slice(0, 5);
export const FRAG = K.slice(5, 11);
export const SOLID = K.slice(11);

// 品物の定位置。毎日、毎回同じなので覚えられる。奥の壁=冷蔵、左奥=野菜と果物、右奥=パンと日用品、手前=重い物
export const HOME = {
  fish: [60, 32],
  milk: [130, 32],
  egg: [200, 32],
  ice: [270, 32],
  cheese: [340, 32],
  carrot: [88, 140],
  hakusai: [88, 240],
  tomato: [149, 140],
  banana: [149, 240],
  bread: [251, 140],
  chips: [251, 240],
  paper: [312, 140],
  soap: [312, 240],
  mikan: [88, 418],
  rice: [149, 468],
  water: [312, 418],
};
export const SPARE = [
  [88, 368],
  [149, 368],
  [251, 368],
  [251, 468],
  [312, 468],
  [88, 468],
  [312, 368],
]; // 特売コーナーになる場所
