'use strict';
const standardCount=levels.length;
levels.push(...challenges);
const chapterOf=i=>Math.floor(i%standardCount/6);
const trickInfo={
 key:['鍵と錠','金の鍵を取ると錠が開く。'],
 wind:['追い風','出るときは矢印の方向へ。'],
 portal:['双子の渦','もう一方の渦へ飛ぶ。指を離し、出口の隣をタップして続けよう。'],
 turn:['曲がり角','必ず左か右へ曲がる。'],
 ice:['氷の道','曲がらずまっすぐ進む。']
};
const trickTitle='鍵の花 開くつぼみ 一陣の風 風の花道 春のかんぬき 花の迷路 双子の渦 水の鏡 渡り舟 風の渡し 海ほたる 潮の扉 曲がり角 紅の道 逆巻く川 風見の森 二つの岸 夕映えの鍵 初氷 氷の橋 凍る水路 吹雪の門 月の結界 四季の極み'.split(' ');
const byDay=[
 '一輪の桜が、扉を開く。','つぼみの中の、小さな鍵。','花びらを追い、東へ西へ。','風が残した、桃色の道。','閉じた門にも、春は来る。','花の向こうに、もう一つの春。',
 '二つの渦を、つばめが結ぶ。','青空に、舟が浮かぶ。','波のすき間に、対岸が見える。','風の行方を、雲に聞く。','水の底にも、夏の光。','潮が引けば、道がひらく。',
 '曲がるたび、秋が深まる。','赤い葉を、一枚ずつたどる。','流れをさかのぼる、もみじ舟。','風が止まると、葉が歌う。','両岸の木々が、色を映す。','暮れゆく空に、金の鍵。',
 '薄い氷が、空を閉じこめる。','白い橋を、まっすぐに。','水の記憶を、氷がなぞる。','風の向こうに、晴れた峰。','雪どけの音が、湖に響く。','ひと筆の旅は、また桜へ。'
];
const byNight=[
 '月の光で、春をひらく。','つぼみに宿る、ひとつの星。','灯りを運ぶ、夜の風。','夜桜を抜け、風が舞う。','鍵の音に、花が目を覚ます。','迷いながらも、月の下へ。',
 '遠い灯りが、隣で揺れる。','映る月へと、舟を出す。','水の道は、星に続く。','夜風に乗って、岸を渡る。','指でなぞれば、海が光る。','扉の先に、静かな夏。',
 '秋の夜道に、星の曲がり角。','赤い灯りが、水面を染める。','渦がほどいた、月の影。','夜の木立に、風の足あと。','離れた岸を、光がつなぐ。','最後の一葉に、星が宿る。',
 '氷の下に、一番星。','月へまっすぐ、銀の橋。','時が止まった、冬の水路。','風の門から、星がこぼれる。','湖の封を、月が解く。','春夏秋冬、ひとつの糸に。'
];
function trickAt(l,id){
 if(l.key?.[0]===id)return 'key';
 if(l.key?.[1]===id)return 'lock';
 if(l.wind?.some(pair=>pair[0]===id))return 'wind';
 for(const type of ['portal','ice','turn'])if(l[type]?.includes(id))return type;
 return '';
}
// A warp consumes both ends in one move. Undo and save restore use the same unit.
function isJump(l,a,b){return a!==b&&l.portal?.includes(a)&&l.portal.includes(b)}
function action(l,route,j){
 const from=route.at(-1),prior=route.at(-2),w=l.w;
 const error=reason=>({reason});
 if(!l.path.includes(j)||Math.abs(from%w-j%w)+Math.abs(Math.floor(from/w)-Math.floor(j/w))!==1)return error('光の道でつながった先へ進もう');
 if(route.includes(j))return error('通った灯りは一度だけ。線を戻そう');
 if(l.key?.[1]===j&&!route.includes(l.key[0]))return error('金の鍵を取ってから錠へ');
 const wind=l.wind?.find(pair=>pair[0]===from);
 if(wind&&wind[1]!==j)return error('追い風の矢印に沿って進もう');
 if(l.turn?.includes(from)&&from-prior===j-from)return error('ここは曲がり角。左右どちらかへ');
 if(l.ice?.includes(from)&&from-prior!==j-from)return error('氷の上はまっすぐ進もう');
 const mark=l.marks.indexOf(j);
 if(mark>=0){
  const next=l.marks.findIndex(x=>!route.includes(x));
  if(mark!==next)return error('先に'+['桜','若葉','紅葉','雪'][next]+'を通ろう');
  if(mark===3&&route.length+1!==l.path.length)return error('雪は最後。ほかの灯りを先に通ろう');
 }
 if(l.portal?.includes(j)){
  const dest=l.portal.find(x=>x!==j);
  if(route.includes(dest))return error('この渦はもう通ったよ');
  return {add:[j,dest]};
 }
 return {add:[j]};
}
function recover(l,stored){
 const route=[l.marks[0]];
 if(stored[0]!==route[0]||stored.length>=l.path.length)return route;
 while(route.length<stored.length){
  const {add}=action(l,route,stored[route.length]);
  if(!add||add.some((n,i)=>stored[route.length+i]!==n))break;
  route.push(...add);
 }
 return route;
}
function charm(kind,angle=0){
 const art={
  key:'<g stroke="#ffce63" stroke-width="5"><circle cx="30" cy="17" r="10"/><path d="M23 24 6 41m6-6 5 5m-1-10 5 5"/></g><path stroke="#fff4ba" d="M6 40 23 23m1-10q3-5 9-3"/>',
  lock:'<path stroke="#ffba68" stroke-width="4" d="M14 22V14a10 10 0 0 1 20 0v8"/><rect x="7" y="18" width="34" height="25" rx="6" fill="#b35a35" stroke="#ffcf81" stroke-width="3"/><path d="M24 28v6" stroke="#ffebaf" stroke-width="5"/>',
  open:'<path stroke="#8ce4bc" stroke-width="4" d="M14 22V14a10 10 0 0 1 20 0"/><rect x="7" y="20" width="34" height="23" rx="6" fill="#135454" stroke="#9fffd1" stroke-width="3"/><path d="m16 31 6 5 11-10" stroke="#a5ffdb" stroke-width="3"/>',
  wind:'<g transform="rotate('+angle+' 24 24)" stroke="#a3ffe7" stroke-width="3"><path fill="#119683" d="M5 7 44 24 5 41 16 24Z"/><path d="M4 24H27"/></g>',
  portal:'<g stroke-width="4"><path stroke="#bd91ff" d="M43 21C37-4 3 4 6 26c3 20 32 21 34 1 2-15-20-18-23-6-2 9 10 12 11 4"/><path stroke="#f7deff" d="M7 29c4 14 22 17 30 6M14 10c8-7 22-4 27 6"/></g>',
  turn:'<path d="M24 42V30Q24 16 11 16H5m9-9-9 9 9 9M24 30Q24 16 37 16H43m-9-9 9 9-9 9" stroke="#ff977e" stroke-width="6"/><path d="M24 40V29Q24 16 11 16H6M24 29Q24 16 37 16H42" stroke="#fff4b8"/>',
  ice:'<path fill="#1a76ba" stroke="#b3efff" stroke-width="3" d="M24 3 43 24 24 45 5 24Z"/><path d="M9 24h30M24 5 17 24 24 43 31 24Z" stroke="#dbfcff" stroke-width="2.5"/>'
 };
 return '<svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke-linecap="round" stroke-linejoin="round">'+art[kind]+'</svg>';
}
