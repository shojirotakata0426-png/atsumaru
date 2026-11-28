/* BRAWL: SMALL WORLD — モードと日替わりルール */
(function(){
const MODES={
  duel:{n:'ライバルバトル',icon:'⚔️',d:'1対1の3本勝負。2本先取で勝ち',team:[1,1],rounds:true,time:90,respawn:0,online:true},
  boss:{n:'ボスバトル',icon:'👑',d:'2人でボスに挑む。1人ならCPUの仲間がつく',team:[2,0],boss:true,time:180,respawn:5,online:true},
  team:{n:'チームバトル',icon:'🛡️',d:'3対3。先に7回たおしたチームの勝ち。足りない人数はCPU',team:[3,3],kos:7,time:120,respawn:3,online:true},
  challenge:{n:'チャレンジ',icon:'🔥',d:'日替わりルールでCPUの波に挑む。スコアを全国のみんなと競う',team:[1,0],waves:true,time:0,respawn:0,online:false},
  train:{n:'練習場',icon:'🎯',d:'動かない的と歩く的で、キャラの技をためせる。ごほうびなし',team:[1,3],train:true,time:0,respawn:2,online:false},
  cpu:{n:'CPU対戦',icon:'🤖',d:'1人でCPUと1対1。CPUは強さと性格がいろいろ',team:[1,1],rounds:true,time:90,respawn:0,online:false}
};
const RULES=[
  {k:'ammo',n:'弾むげん',d:'弾がすぐたまる'},
  {k:'hp2',n:'体力2倍',d:'みんなの体力が2倍'},
  {k:'speed',n:'スピード祭り',d:'みんなの足が1.4倍'},
  {k:'fever',n:'必殺フィーバー',d:'必殺が3倍たまりやすい'},
  {k:'glass',n:'ガラスの大砲',d:'ダメージ2倍、体力は0.6倍'},
  {k:'noheal',n:'回復なし',d:'体力が自然に回復しない'},
  {k:'big',n:'ボス級CPU',d:'CPUの体力が1.5倍、そのぶんスコアも多め'}
];
// 日本時間の日付から、その日のルールとマップを決める
function dayKey(){const d=new Date(Date.now()+9*36e5);return d.toISOString().slice(0,10)}
function dayNum(){return Math.floor((Date.now()+9*36e5)/864e5)}
function today(){const n=dayNum();return {day:dayKey(),rule:RULES[n%RULES.length],map:window.BRAWL_MAP_ORDER[n%3],boss:n%2?'crow':'ant'}}
// ルールをキャラの数値にかける
function apply(st,rule,isCpu){const s=Object.assign({},st);if(!rule)return s;
  if(rule.k==='ammo')s.rl=.25;if(rule.k==='hp2')s.hp*=2;if(rule.k==='speed')s.sp*=1.4;if(rule.k==='fever')s.superNeed=Math.round(s.superNeed/3);
  if(rule.k==='glass'){s.hp=Math.round(s.hp*.6);s.dmMul=2}if(rule.k==='noheal')s.noheal=true;if(rule.k==='big'&&isCpu)s.hp=Math.round(s.hp*1.5);return s}
window.BRAWL_RULES={MODES,RULES,today,dayKey,apply};
})();
