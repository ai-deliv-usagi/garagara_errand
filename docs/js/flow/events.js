// step が返した出来事に、音、文字、揺れをつける。閉店やレジ到着なら1日を終える
import { finish } from './game.js';
import { BAN } from '../rules/config.js';
import { GOODS } from '../rules/goods.js';
import { announce } from '../screen/announce.js';
import { INK, buzz } from '../screen/dom.js';
import { ht } from '../screen/frame.js';
import { splat } from '../screen/goods3d.js';
import { crateG } from '../screen/hazards3d.js';
import { CN, burst, crash } from '../screen/particles.js';
import { gone, objs } from '../screen/place3d.js';
import { floorG, pickG } from '../screen/shop3d.js';
import { closing, noise, tone } from '../screen/sound.js';
import { say, shout } from '../screen/words.js';
import { G, chunks, run, set, shake } from '../state.js';

export function on(e) {
  if (e.e in run) run[e.e]++;
  const ty = ht() + 40;
  if (e.e === 'pick') {
    const w = GOODS[e.i.k][1];
    if (w >= 2) {
      noise(0.16, 0.9, 200);
      tone(130, 42, 0.28, 0.6);
      set.shake(Math.max(shake, 8));
      say('ズシッ', G.x, ty, G.y, 28, '#e2382b');
      buzz(35);
    } else {
      const f = 420 + G.stack.length * 55;
      tone(f, f * 1.5, 0.09, 0.18, 'triangle');
      say(GOODS[e.i.k][0], G.x, ty, G.y, 19, INK, 0.7);
      buzz(10);
    }
    pickG.children.filter(p => !G.left.some(i => i.g === p)).forEach(p => p.removeFromParent());
    for (const i of objs.keys()) if (!G.floor.includes(i) && !G.stack.includes(i)) gone(i);
  }
  if (e.e === 'crush') {
    noise(0.3, 1, 900);
    tone(300, 60, 0.3, 0.35, 'sawtooth');
    set.shake(16);
    say('グシャッ', G.x, ty + 18, G.y, 46, '#e2382b', 1.3);
    burst(G.x, ty * 0.6, G.y, splat[e.b], 20);
    buzz([40, 30, 80]);
  }
  if (e.e === 'drop') {
    const b = e.i.broken,
      o = objs.get(e.i.src);
    if (o) {
      objs.delete(e.i.src);
      objs.set(e.i, o);
      floorG.add(o);
    }
    tone(700, 160, 0.45, 0.2);
    setTimeout(() => {
      noise(0.18, 0.8, b ? 1400 : 400);
      set.shake(Math.max(shake, b ? 11 : 6));
      say(b ? 'ベチャッ' : 'ゴトッ', e.i.x, 20, e.i.y, b ? 34 : 25, b ? '#e2382b' : INK);
      if (b) burst(e.i.x, 4, e.i.y, splat[e.i.k] || '#fff', 16);
      buzz(b ? 60 : 25);
    }, 480);
  }
  if (e.e === 'yen') {
    set.kick(1);
    tone(1900, 2500, 0.05, 0.05, 'square');
  }
  if (e.e === 'crash') {
    crash(e);
    noise(0.45, 1, 700);
    noise(0.25, 0.9, 2600);
    tone(180, 50, 0.35, 0.5, 'sawtooth');
    set.shake(18);
    say('ドンガラガッシャーン', G.x, ty + 10, G.y, 34, '#e2382b', 1.2);
    buzz([60, 30, 60]);
    announce('crash', 'お客様、棚に突っ込まないでください');
  }
  if (e.e === 'toss') {
    const o = objs.get(e.i.src);
    if (o) {
      objs.delete(e.i.src);
      objs.set(e.i, o);
      floorG.add(o);
    }
    tone(500, 1300, 0.22, 0.2);
    say('ポーイ', G.x, ty, G.y, 26, INK, 0.6);
    buzz(15);
    const me = G,
      hit = G.aunts.filter(a => a.bait === e.i);
    if (hit.length) {
      say('特売っ!?', hit[0].x, 72, hit[0].y, 34, '#8b2fd0', 1);
      tone(900, 1500, 0.12, 0.2, 'square', 0.1);
    }
    if (e.i.broken)
      setTimeout(() => {
        if (G === me) burst(e.i.x, 4, e.i.y, splat[e.i.k] || '#fff', 14);
      }, 450);
  }
  if (e.e === 'grab') {
    gone(e.i);
    tone(700, 1100, 0.2, 0.2, 'triangle');
    say('いただき!', e.o.x, 72, e.o.y, 30, '#8b2fd0', 1.2);
    burst(e.o.x, 40, e.o.y, '#ffd02e', 10);
  }
  if (e.e === 'smash') {
    const [x, y] = e.c;
    for (const o of crateG.children.slice()) if (o.userData.c === e.c) crateG.remove(o);
    for (let i = 0; i < 12; i++) {
      const a = Math.atan2(e.vy, e.vx) + (Math.random() - 0.5) * 2.4,
        q = 60 + Math.random() * 170;
      chunks.push({
        x: x + Math.random() * 74,
        y: 10 + Math.random() * 40,
        z: y + 13,
        vx: Math.cos(a) * q,
        vz: Math.sin(a) * q,
        vy: 120 + Math.random() * 200,
        s: [16, 13, 15],
        c: '#c9924f',
        r: Math.random() * 6,
        w: (Math.random() - 0.5) * 16,
      });
    }
    set.chunks(chunks.slice(-CN));
    noise(0.4, 1, 420);
    tone(150, 45, 0.35, 0.5);
    set.shake(15);
    say('バリバリッ', G.x, ty + 10, G.y, 38, '#9a5b1c', 1.1);
    buzz([50, 20, 70]);
  }
  if (e.e === 'scold') {
    [0, 0.13, 0.26].forEach(t => tone(2350, 2550, 0.11, 0.22, 'square', t));
    tone(2450, 2300, 0.4, 0.2, 'square', 0.4);
    set.shake(6);
    say('走らない!', G.boss.x, 84, G.boss.y, 44, '#e2382b', 1.3);
    buzz([80, 40, 160]);
  }
  if (e.e === 'slip') {
    noise(0.35, 0.7, 3200);
    burst(G.x, 4, G.y, '#8fd6ff', 22);
    set.shake(Math.max(shake, 5));
    tone(1100, 250, 0.35, 0.2);
    say('ツルーーッ', G.x, ty, G.y, 40, '#1d6fd0', 1);
    buzz(30);
  }
  if (e.e === 'aunt') {
    noise(0.2, 0.9, 500);
    tone(260, 520, 0.16, 0.25, 'sawtooth');
    set.shake(12);
    say(
      ['ちょっと!', 'あらやだ!', 'どきな!', '特売よ!'][(Math.random() * 4) | 0],
      e.o.x,
      70,
      e.o.y,
      32,
      '#8b2fd0',
      1.1,
    );
    if (e.v > 150) burst(e.o.x, 26, e.o.y, '#79c143', 12);
    buzz(50);
    announce('aunt', 'おばちゃんには、逆らわないでください');
  }
  if (e.e === 'crush') announce('crush', GOODS[e.b][0] + 'の上に' + GOODS[e.a][0] + 'を載せないでください');
  if (e.e === 'drop') announce('drop', '商品を投げないでください');
  if (G.debt + G.dmg >= BAN * 0.8) announce('d3', '警備員、準備してください');
  if (G.dmg >= 4000) announce('d1', '店長が泣いています');
  if (G.dmg >= 9000) announce('d2', '誰か、あのカートを止めてください');
  if (e.e === 'bump') {
    noise(0.12, Math.min(0.9, e.v / 170), 350);
    set.shake(Math.max(shake, e.v / 20));
    if (e.v > 120) say('ガシャン', G.x, ty, G.y, 26, INK, 0.6);
  }
  if (e.e === 'sec') {
    if (e.n === 10 && G.stack.length) shout('レジへ急げ!', 44, '#e2382b', 1.2);
    if (e.n === 15) {
      closing();
      shout('まもなく閉店です', 32, '#123a8c', 1.6);
    }
    if (e.n <= 5 && e.n > 0) {
      tone(1000, 1000, 0.08, 0.2, 'square');
      shout(e.n, 100, '#e2382b', 0.8);
    }
  }
  if (e.e === 'end') finish();
}
