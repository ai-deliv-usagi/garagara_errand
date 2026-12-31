// 調整する数字はここに集める。変えたら node scripts/balance.js で難しさを確認する

// --- 店の大きさ(遊びの計算の座標。y は画面の奥から手前)
export const W = 400;
export const TOP = 88; // 店の奥の壁の y
export const H = TOP + 620;
export const AX = [37, 200, 363]; // 縦の通路の中心
export const AY = [TOP + 78, TOP + 304, TOP + 531]; // 横の通路の中心

// --- 1回の買い物
export const N = 10; // 買う品の数
export const GOAL = 10; // 通い切る日数
export const BAN = 30000; // 累計の被害がこの額で出禁

// --- 被害額を減らすもの、増やすもの
export const PARDON = 30; // 店長のゆるし = PARDON × 無事な品数の2乗
export const EARLY = 50; // 早割: 残り1秒あたりの額(無事な品数で按分)
export const forgotOf = day => 300 + day * 100; // 買い忘れの単価。日ごとに上がる
export const SCOLD = 1000; // 店長の前で走ったときの注意料
export const SWIFT = 5000; // 完走時、累計の早割がこれ以上で最上位の称号

// --- カートの動きと棚
export const R = 15; // カートの半径
export const SLOW = 0.6; // Shift で歩く速さ(全速を1として)
export const CALM = 145; // これより速いと、棚が崩れる・水で滑る・店長に止められる(全速は225)
export const SOFT = 162; // 取る商品がある棚だけの、少し甘い境目
export const PICK = 42; // 商品を取れる距離
export const ASSIST = 34; // 棚の角を自動でよける幅
export const GAIN = 0.015; // 荷物の揺れやすさ
export const LANE = 17; // おばちゃんが通路の中心から寄る幅

// --- 店長の視界(扇形)
export const SEE = 150; // 届く距離
export const ARC = 0.6; // 片側の広がり(ラジアン)

// --- 操作とシェア
export const STICK = 30; // 指を何px動かすと全力になるか。小さいほど敏感
export const PLAY = 'https://ai-deliv-usagi.github.io/garagara_errand/'; // シェアに付ける遊べるURL。公開先を変えたら差し替える
