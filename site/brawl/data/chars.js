/* BRAWL: SMALL WORLD — キャラクターの数値
   hp:体力 sp:移動速度(px/秒) am:弾の最大数 rl:1発の回復秒 rg:射程(px) bs:弾速 dm:1発ダメージ
   burst:1回で出る弾数 gap:連射の間隔 spread:ばらつき pellets:同時に出る弾数（扇形）
   lob:投げる（壁をこえる・着地で爆発 aoe） bounce:壁で跳ねる回数 slow:当たると遅くなる割合 hitR:当たり判定の太さ
   superNeed:必殺に必要なダメージ量 unlock:解放に必要なトロフィー ready:本番の絵がある */
(function(){
const C={
  piko:{n:'ピコ',a:'ハムスター',role:'バランス',col:'#ff9a3c',d:'パチンコでドングリを3連射。あつかいやすい',
    hp:3200,sp:120,am:3,rl:1.35,rg:300,bs:560,dm:300,burst:3,gap:.09,spread:.05,superNeed:2600,unlock:0,
    su:{n:'ドングリの嵐',d:'12発のドングリを扇形にばらまく',kind:'fan',count:12,arc:.9,dm:240,rg:320,bs:600},ready:true},
  gabu:{n:'ガブ',a:'カブトムシ',role:'タンク',col:'#3d6bd6',d:'近距離で種をばらまく。体力がとても多い',
    hp:5600,sp:108,am:3,rl:1.6,rg:175,bs:520,dm:330,pellets:5,spread:.5,superNeed:2400,unlock:4,
    su:{n:'ツノ突進',d:'前に突進して、ぶつかった相手に大ダメージ',kind:'dash',dm:1100,rg:230}},
  kero:{n:'ケロ',a:'アマガエル',role:'遠距離',col:'#4cc76a',d:'水鉄砲ライフルで遠くから狙う。近づかれると弱い',
    hp:2400,sp:115,am:3,rl:1.9,rg:470,bs:900,dm:1050,hitR:13,superNeed:3000,unlock:10,
    su:{n:'大ジャンプ',d:'ぴょんと大きく跳んで逃げる（跳んでいる間は無敵）',kind:'jump',rg:230}},
  pon:{n:'ポン',a:'タヌキ',role:'投げる',col:'#b07a4a',d:'壁をこえて花火玉を投げる。着地で爆発',
    hp:2800,sp:115,am:3,rl:1.7,rg:270,bs:0,dm:900,lob:true,aoe:44,superNeed:2600,unlock:18,
    su:{n:'特大花火',d:'大きな花火で広い範囲を爆破',kind:'bigLob',dm:1700,aoe:90,rg:300}},
  haya:{n:'ハヤ',a:'バッタ',role:'速い',col:'#8fd14a',d:'細剣で素早く突く。近づけばとても強い',
    hp:3400,sp:135,am:3,rl:.95,rg:105,bs:620,dm:720,hitR:22,superNeed:2200,unlock:28,
    su:{n:'スーパージャンプ',d:'遠くへ跳びこみ、着地で周りにダメージ',kind:'leap',dm:1100,aoe:64,rg:260}},
  mofu:{n:'モフ',a:'ヒツジ',role:'回復',col:'#e8e2d0',d:'ふわふわの雲で攻撃。必殺で仲間ごと回復',
    hp:3000,sp:115,am:3,rl:1.5,rg:260,bs:420,dm:600,hitR:18,superNeed:2200,unlock:40,
    su:{n:'ふわふわ雲',d:'自分とまわりの仲間の体力を大きく回復',kind:'heal',heal:.45,aoe:140}},
  pika:{n:'ピカ',a:'ホタル',role:'跳ねる弾',col:'#d8f04a',d:'壁で2回跳ね返る光の玉',
    hp:2700,sp:120,am:3,rl:1.4,rg:360,bs:520,dm:620,bounce:2,superNeed:2600,unlock:55,
    su:{n:'光の嵐',d:'まわり全部に跳ねる光の玉を放つ',kind:'ring',count:14,dm:420,rg:300,bs:480}},
  kage:{n:'カゲ',a:'ガ',role:'隠れる',col:'#8a6e52',d:'トゲの手裏剣を2連射。必殺で姿を消す',
    hp:3000,sp:127,am:3,rl:1.25,rg:240,bs:640,dm:440,burst:2,gap:.12,spread:.08,superNeed:2400,unlock:70,
    su:{n:'りんぷん隠れ',d:'4秒間、姿が見えなくなり速くなる',kind:'stealth',time:4}},
  neji:{n:'ネジ',a:'野ネズミ',role:'設置',col:'#9aa3ad',d:'ボルトを撃つ。必殺で自動で撃つドローンを置く',
    hp:2900,sp:115,am:3,rl:1.4,rg:300,bs:560,dm:520,superNeed:2600,unlock:90,
    su:{n:'プロペラドローン',d:'8秒間、近くの相手を自動で撃つドローンを置く',kind:'turret',time:8,dm:260,rg:270}},
  yuki:{n:'ユキ',a:'シロクマの子',role:'足止め',col:'#cfe8ff',d:'当たると遅くなる雪玉',
    hp:3300,sp:115,am:3,rl:1.5,rg:280,bs:500,dm:560,slow:.4,superNeed:2600,unlock:110,
    su:{n:'ふぶき',d:'4秒間、狙った場所に吹雪。中の相手は遅くなりダメージ',kind:'blizzard',time:4,dm:160,aoe:100,rg:200}}
};
// ボスとザコ（ボスバトル用）
const BOSS={
  ant:{n:'ギガアリ',d:'突進と、小さなアリの呼び出し',hp:26000,sp:68,rad:34,col:'#7a2e1e'},
  crow:{n:'メカガラス',d:'空から羽をばらまき、急降下してくる',hp:23000,sp:82,rad:32,col:'#3a4252',fly:true}
};
const MINION={n:'アリ',hp:700,sp:92,rad:12,dm:180};
window.BRAWL_CHARS=C;window.BRAWL_BOSS=BOSS;window.BRAWL_MINION=MINION;
window.BRAWL_ORDER=['piko','gabu','kero','pon','haya','mofu','pika','kage','neji','yuki'];
})();
