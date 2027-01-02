/* =====================================================================
   アツマル・アース v2：実在の世界地図で建国・開拓・施設・生産・外交・戦争
   - 州は Natural Earth の行政区分（約2760州）。人口・GDPは実際の値に近づけてあります
   - CPU は「東京国」のような都市国家（陸地の約半分）。残りはまだ誰も治めていない土地
   - 部隊は施設（陸軍訓練所・兵器工場…）で人的資源を使って作ります
   ===================================================================== */
(function(){
const IC={back:'<path d="M15 5l-7 7 7 7"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',news:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 9h8M8 13h8M8 16h5"/>',rank:'<path d="M7 20V12M12 20V6M17 20v-5"/>',shop:'<path d="M4 9h16l-1 11H5zM8 9V6a4 4 0 018 0v3"/>',
  dip:'<path d="M3 12l4-4 4 3 3-3 7 6-4 4-6-4-4 3z"/>',sword:'<path d="M14 4h6v6L9 21l-6-6zM5 13l6 6"/>',tech:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3M7.5 15h9"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',
  coin:'<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9 9.5c0-1 1.3-1.8 3-1.8s3 .8 3 1.8-1.3 1.7-3 1.9-3 .9-3 1.9 1.3 1.9 3 1.9 3-.8 3-1.9"/>',plus:'<path d="M12 5v14M5 12h14"/>',layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  gov:'<path d="M4 20h16M6 20v-7h12v7M9 20v-4h6v4M5 13h14M8 13V10a4 4 0 018 0v3M12 4v2"/>',camp:'<path d="M3 20l9-15 9 15zM9 20l3-5 3 5"/>',arms:'<circle cx="7" cy="17" r="3"/><path d="M9.3 15.2L21 8.5M6 14.2L9.5 7M15 19h6"/>',
  tank:'<rect x="3" y="13" width="18" height="5" rx="2.5"/><path d="M7 13v-3h8v3M15 11.5h6"/><circle cx="7.5" cy="15.5" r=".8"/><circle cx="12" cy="15.5" r=".8"/><circle cx="16.5" cy="15.5" r=".8"/>',
  airb:'<path d="M12 2l1.6 7 7.4 4v2l-7.4-2-.8 5 2.4 2v1.5L12 20.5l-3.2 1V20l2.4-2-.8-5L3 15v-2l7.4-4z"/>',yard:'<path d="M3 15h18l-3 5H6zM6 15V9h8l3 6M10 9V5h3"/>',lab:'<path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3M7.5 15h9"/>',
  power:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',mine:'<path d="M4 20l9-9M13.5 4C17 4 20 7 20 10.5M13.5 4c-2 0-4 1-5.2 2.2l9.5 9.5C19 14.5 20 12.5 20 10.5"/>',
  farm:'<path d="M12 21V8M12 8c-3 0-4.2-3-4.2-5C10 3 12 4 12 8zM12 8c3 0 4.2-3 4.2-5C14 3 12 4 12 8zM12 13.5c-3 0-4.2-3-4.2-5 2.2 0 4.2 1 4.2 5zM12 13.5c3 0 4.2-3 4.2-5-2.2 0-4.2 1-4.2 5z"/>',
  ind:'<path d="M3 21V10l5-3v4l5-3v4l5-3v12zM7 17h2M12 17h2M16.5 17h1.5"/>',fort:'<path d="M4 21V9h3V6h2v3h2V6h2v3h2V6h2v3h3v12zM10 21v-5h4v5"/>',
  inf:'<circle cx="12" cy="6.5" r="3"/><path d="M6 21v-4.5a6 6 0 0112 0V21M8.5 5.5h7"/>',mil:'<path d="M12 3a7 7 0 00-7 7c0 2.5 1.3 4.2 3 5.2V19h8v-3.8c1.7-1 3-2.7 3-5.2a7 7 0 00-7-7z"/><circle cx="9.4" cy="10.5" r="1.4"/><circle cx="14.6" cy="10.5" r="1.4"/><path d="M10.5 19v2M13.5 19v2"/>',
  chat:'<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 10h8M8 13h5"/>',bell:'<path d="M6 16V11a6 6 0 0112 0v5l2 2H4zM10 20a2 2 0 004 0"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',medal:'<circle cx="12" cy="15" r="5"/><path d="M8.5 3h7l-2 7.6M10.5 10.6L8.5 3"/>',
  ticket:'<path d="M3 8a2 2 0 002-2h14a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 00-2 2H5a2 2 0 00-2-2v-2a2 2 0 000-4z"/><path d="M14 6v12"/>',people:'<circle cx="9" cy="8" r="3"/><path d="M3.5 20a5.5 5.5 0 0111 0M16 6a3 3 0 010 6M17.5 20a5.5 5.5 0 00-3-4.9"/>',
  food:'<path d="M12 21V8M12 8c-3 0-4.2-3-4.2-5C10 3 12 4 12 8zM12 8c3 0 4.2-3 4.2-5C14 3 12 4 12 8zM12 13.5c-3 0-4.2-3-4.2-5 2.2 0 4.2 1 4.2 5zM12 13.5c3 0 4.2-3 4.2-5-2.2 0-4.2 1-4.2 5z"/>',
  energy:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',iron:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12L4 7.5M12 12v9"/>',metal:'<path d="M7 4h10l5 8-5 8H7l-5-8z"/>',rare:'<path d="M6 3h12l3 6-9 12L3 9zM3 9h18M9 3l3 18M15 3l-3 18"/>',
  cmd:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5l2 1.5-2 1.5M12 13h4"/>',home:'<path d="M12 3l2.6 5.6 6.1.6-4.6 4.1 1.3 6L12 16.4 6.6 19.3l1.3-6L3.3 9.2l6.1-.6z"/>',gift:'<path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7c-2-3-6-3-6-1s4 1 6 1zM12 7c2-3 6-3 6-1s-4 1-6 1z"/>',
  chart:'<path d="M4 20V4M4 20h16M8 16l4-5 3 3 5-7"/>',book:'<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19V5M8 7h7"/>',check:'<path d="M5 12l5 5 9-10"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  crown:'<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',star:'<path d="M12 3l2.6 5.6 6.1.6-4.6 4.1 1.3 6L12 16.4 6.6 19.3l1.3-6L3.3 9.2l6.1-.6z"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  hand:'<path d="M7 11V5.5a1.5 1.5 0 013 0V10M10 9.5V4a1.5 1.5 0 013 0v6M13 9.5V5a1.5 1.5 0 013 0v6M16 10.5V8a1.5 1.5 0 013 0v6c0 4-3 7-7 7-3 0-5-2-6.5-4L3 13.5a1.5 1.5 0 012.3-2L7 13"/>',
  send:'<path d="M3 11l18-8-8 18-2-8z"/>',up:'<path d="M12 19V5M5 12l7-7 7 7"/>',spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  biz:'<path d="M4 8h16v12H4zM9 8V5h6v3M4 13h16"/>',pin:'<path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'};
IC.art=IC.arms;IC.arm=IC.tank;IC.air=IC.airb;IC.nav=IC.yard;
const ico=(k,s,sw)=>'<svg class="ea-i" viewBox="0 0 24 24" width="'+(s||18)+'" height="'+(s||18)+'" fill="none" stroke="currentColor" stroke-width="'+(sw||1.8)+'" stroke-linecap="round" stroke-linejoin="round">'+(IC[k]||IC.info)+'</svg>';

const S=4096;const D2R=Math.PI/180;
const TER=['plain','grass','forest','jungle','wet','high','mount','desert','tundra','ice'];
const TERN={plain:'平野',grass:'草原',forest:'森林',jungle:'熱帯雨林',wet:'湿地',high:'高原',mount:'山岳',desert:'砂漠',tundra:'ツンドラ',ice:'氷床'};
const TERC={plain:'#7c9870',grass:'#a7ac78',forest:'#416d59',jungle:'#295e51',wet:'#548581',high:'#968974',mount:'#796f67',desert:'#d7bb84',tundra:'#849a8b',ice:'#dcebf1'};
const RES=['food','energy','iron','metal','rare'];const RESN={food:'食料',energy:'エネルギー',iron:'鉄鉱石',metal:'非鉄金属',rare:'レアメタル'};
const RESC={food:'#8fe07a',energy:'#ffc35a',iron:'#a9c1d6',metal:'#f09a66',rare:'#cfa8ff'};
const GOV={dem:['民主制','GDP+10%・戦争中は安定度が下がりやすい'],mon:['立憲君主制','安定度+10・GDP+5%'],rep:['共和制','バランス型・部隊が5%安い'],soc:['社会主義','部隊が15%安い・食料+20%・GDP−10%'],mil:['軍事政権','攻撃力+15%・部隊10%安い・GDP−15%・安定度−10'],fed:['連邦制','建設が15%安い・10州以上でGDP+5%']};
const LAW={vol:['志願制','兵士になれる人：人口の2%・安定度+5'],sel:['選抜徴兵制','兵士になれる人：人口の4%'],tot:['総動員','兵士になれる人：人口の8%・安定度−12']};
const TITLES=['大統領','首相','国王','女王','皇帝','議長','総裁','元首'];
const SUFFIX=['共和国','王国','連邦','帝国','合衆国','公国','民主共和国','人民共和国','首長国','連合','国'];
const FAC=['gov','camp','arms','tank','airb','yard','lab','power','mine','farm','ind','fort'];
const FACN={gov:'政府庁舎',camp:'陸軍訓練所',arms:'兵器工場',tank:'戦車工場',airb:'空軍基地',yard:'造船所',lab:'研究所',power:'発電所',mine:'鉱山',farm:'農場',ind:'商業地区',fort:'要塞'};
const FACE={gov:'国の中心。ほかの施設のレベル上限になり、税収も増える（首都だけ）',camp:'歩兵師団をつくる。レベルで1回の数と速さが上がる',arms:'砲兵旅団をつくる',tank:'機甲師団（戦車）をつくる',airb:'航空団をつくる',yard:'艦隊をつくる。海の向こうの開拓もできる（海ぞいのみ）',
  lab:'研究ができる。レベルで研究が速くなる',power:'エネルギー +6／日（レベルごと）',mine:'地下資源の産出 +50%（レベルごと）',farm:'食料 +40%（レベルごと）',ind:'この州のGDP +10%（レベルごと）',fort:'この州の守り +40%（レベルごと）'};
const UNIT={inf:'歩兵',art:'砲兵',arm:'機甲',air:'航空',nav:'艦隊'};const UNITF={inf:'歩兵師団',art:'砲兵旅団',arm:'機甲師団',air:'航空団',nav:'艦隊'};
const UFAC={inf:'camp',art:'arms',arm:'tank',air:'airb',nav:'yard'};
const TECH={econ:['経済学','GDP +5%／Lv'],army:['陸軍戦術','歩兵・砲兵・機甲の攻撃と防御 +6%／Lv'],navy:['海空軍','航空団・艦隊の攻撃と防御 +6%／Lv'],infra:['インフラ','建設の費用と時間・移動 −5%／Lv'],logi:['兵站','人的資源の上限 +10%／Lv'],admin:['行政','Lv3：工事枠+1　Lv5：開拓団+1　Lv7：工事枠+1']};
const RARC={UR:'#ff7ad9',SSR:'#ffcf4a',SR:'#c39bff',R:'#7fc8ff',N:'#b8c4d6'};const RARO={UR:0,SSR:1,SR:2,R:3,N:4};
const CPUPAL=['#9e8a72','#778e84','#8b839c','#a48379','#788e9c','#978b68','#64958e','#9b7e89','#809196','#ae9378','#6e898a','#828598','#ab897c','#828d74','#93847b','#728d99'];
const NATPAL=['#ff5a4e','#ff9f1c','#ffd23f','#3ddc97','#2ec4ff','#4361ee','#9b5de5','#f15bb5','#00bbf9','#e63946','#06d6a0','#ffffff'];
const XCOL='#d4c7a8';
const EA=window.EA={on:false,mode:'globe',pol:true,sel:null,army:null,moveMode:false,plan:null,world:null,me:null,found:null,loaded:false,fx:[],wv:-1,cpu:{},cpuCap:new Map(),mil:new Map(),claims:new Map(),ownMap:new Map()};
const $=id=>document.getElementById(id);const _dis=(id,v)=>{const e=document.getElementById(id);if(e)e.disabled=v};const esc2=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fm=m=>{m=+m||0;const a=Math.abs(m);return (m<0?'−':'')+(a>=1e6?(a/1e6).toFixed(2)+'兆ドル':a>=100?(a>=1e4?Math.round(a/100).toLocaleString():(a/100).toFixed(a>=1000?0:1))+'億ドル':Math.round(a)+'百万ドル')};
const fms=m=>{m=+m||0;const a=Math.abs(m);return (m<0?'−':'')+(a>=1e6?(a/1e6).toFixed(1)+'兆':a>=100?Math.round(a/100).toLocaleString()+'億':Math.round(a)+'百万')};
const fy=y=>{y=+y||0;return y>=1e8?(y/1e8).toLocaleString(undefined,{maximumFractionDigits:1})+'億円':Math.round(y/1e4).toLocaleString()+'万円'};
const fp=p=>p>=1e8?(p/1e8).toFixed(2)+'億人':p>=1e4?Math.round(p/1e4).toLocaleString()+'万人':Math.round(p)+'人';
const tz=t=>{const d=new Date(t);return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0')};
const ftime=s=>{s=Math.max(0,Math.ceil(s));if(s<60)return s+'秒';if(s<3600)return Math.floor(s/60)+'分'+(s%60?String(s%60).padStart(2,'0')+'秒':'');return Math.floor(s/3600)+'時間'+String(Math.floor(s%3600/60)).padStart(2,'0')+'分'};
const secLeft=t=>(new Date(t).getTime()-srvNow())/1000;
let srvOff=0;const srvNow=()=>Date.now()+srvOff;
const H=(fn)=>{try{hap&&hap(fn||6)}catch(e){}};const SFX=k=>{try{sfx&&sfx[k]&&sfx[k]()}catch(e){}};const BL=(f,d,v,t)=>{try{blip&&blip(f,d,v,t)}catch(e){}};

/* ---------- 画像（届いたら geo/img/manifest.json に登録。なければ線のアイコン） ---------- */
let IMG={};fetch('geo/img/manifest.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(j=>{IMG=j||{};EA.dirty=true}).catch(()=>{});
const imgOr=(k,fb,cls)=>IMG[k]?'<img class="'+(cls||'ea-im')+'" src="'+IMG[k]+'" alt="" draggable="false" loading="lazy">':fb;
const facIcon=(k,s)=>imgOr('f_'+k,'<span class="ea-fi f-'+k+'">'+ico(k,s||22,1.7)+'</span>','ea-fim');
const unitIcon=(k,s)=>imgOr('u_'+k,'<span class="ea-ui">'+ico(k,s||18,1.8)+'</span>','ea-uim');
const cmdrImg=(k,cls)=>{const d=((EA.me&&EA.me.cdefs)||[])[k]||{};const ch=['','将','戦','軍','提','空','特','砲','情'][k]||(d.n||'？').replace(/^.*の/,'').slice(0,1);return imgOr('c'+k,'<span class="ea-cf c'+k+' r-'+(d.r||'R')+'">'+ch+'</span>',cls||'ea-cim')};
const advImg=()=>imgOr('advisor','<span class="ea-adv-fb"><svg viewBox="0 0 64 64" width="100%" height="100%"><defs><linearGradient id="advg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2b3a66"/><stop offset="1" stop-color="#121a33"/></linearGradient></defs><circle cx="32" cy="32" r="32" fill="url(#advg)"/><path d="M14 64c2-12 9-17 18-17s16 5 18 17z" fill="#1d2b52"/><path d="M27 47l5 7 5-7" fill="#ff8a3d"/><circle cx="32" cy="29" r="11" fill="#f3d2bb"/><path d="M20 29c0-9 5-14 12-14s12 5 12 14c-2-4-5-6-8-7-3 3-9 4-16 7z" fill="#1c2340"/><circle cx="28" cy="30" r="1.3" fill="#2a2a3a"/><circle cx="36" cy="30" r="1.3" fill="#2a2a3a"/><path d="M29.5 35c1.5 1.2 3.5 1.2 5 0" stroke="#c76a5a" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg></span>','ea-advim');

/* ---------- 地図データ ---------- */
const P=[];let C=[],CITIES=[],CAP={},DECO={d:[],r:[],l:[]},CTRY={};
const merc=(lon,lat)=>{lat=Math.max(-84,Math.min(84,lat));return [(lon+180)/360*S,(1-Math.log(Math.tan(Math.PI/4+lat*D2R/2))/Math.PI)/2*S]};
const unmerc=(x,y)=>[x/S*360-180,(2*Math.atan(Math.exp((1-2*y/S)*Math.PI))-Math.PI/2)/D2R];
function decodeTopo(t){const T=t.transform;return t.arcs.map(a=>{let x=0,y=0;return a.map(p=>{x+=p[0];y+=p[1];return [x*T.scale[0]+T.translate[0],y*T.scale[1]+T.translate[1]]})})}
function ringOf(arcs,ids){const out=[];ids.forEach(i=>{const a=i<0?arcs[~i].slice().reverse():arcs[i];a.forEach((p,k)=>{if(k||!out.length)out.push(p)})});return out}
function geomRings(arcs,g){if(!g||!g.arcs)return[];if(g.type==='Polygon')return g.arcs.map(r=>ringOf(arcs,r));if(g.type==='MultiPolygon')return [].concat(...g.arcs.map(poly=>poly.map(r=>ringOf(arcs,r))));if(g.type==='LineString')return [ringOf(arcs,g.arcs)];if(g.type==='MultiLineString')return g.arcs.map(r=>ringOf(arcs,r));return[]}
async function loadWorld(){if(EA.loaded)return;const W=await readWithin(fetch('geo/world.json?v=143').then(r=>r.json()),20000);
  if(EA.loaded)return;
  if(!W?.topo?.objects?.p?.geometries?.length||W.P?.length!==W.topo.objects.p.geometries.length)throw Error('map');
  P.length=0;DECO={d:[],r:[],l:[]};CTRY={};C=W.C;CITIES=W.cities;CAP=W.cap||{};
  const arcs=decodeTopo(W.topo);const gs=W.topo.objects.p.geometries;
  gs.forEach((g,i)=>{const r=W.P[i];const rings=geomRings(arcs,g);const path=new Path2D();let bb=[1e9,1e9,-1e9,-1e9];const ll=[];
    rings.forEach(rg=>{const f=new Float32Array(rg.length*2);rg.forEach((p,k)=>{const m=merc(p[0],p[1]);f[k*2]=p[0];f[k*2+1]=p[1];k?path.lineTo(m[0],m[1]):path.moveTo(m[0],m[1]);if(m[0]<bb[0])bb[0]=m[0];if(m[1]<bb[1])bb[1]=m[1];if(m[0]>bb[2])bb[2]=m[0];if(m[1]>bb[3])bb[3]=m[1]});path.closePath();ll.push(f)});
    const lm=merc(r[2],r[3]);
    P.push({id:i,name:r[0],cc:C[r[1]][0],cn:C[r[1]][1],lon:r[2],lat:r[3],area:r[4],pop:r[5],gdp:r[6],terr:TER[r[7]],res:r[8],coast:!!r[9],nb:r[10]||[],sea:r[11]||[],path,bb,ll,lx:lm[0],ly:lm[1]})});
  const byC={};P.forEach(p=>(byC[p.cc]=byC[p.cc]||[]).push(p));
  C.forEach(([cc,name,mc,ct],i)=>{const L=byC[cc]||[];if(!L.length)return;let bb=[1e9,1e9,-1e9,-1e9],ax=0,ay=0,aw=0;
    L.forEach(p=>{bb=[Math.min(bb[0],p.bb[0]),Math.min(bb[1],p.bb[1]),Math.max(bb[2],p.bb[2]),Math.max(bb[3],p.bb[3])];const w=Math.sqrt(p.area);ax+=p.lx*w;ay+=p.ly*w;aw+=w});
    CTRY[cc]={cc,name,bb,lx:ax/aw,ly:ay/aw,ids:L.map(p=>p.id)}});
  const own=new Map();gs.forEach((g,i)=>{const walk=a=>{if(typeof a==='number'){const k=a<0?~a:a;(own.get(k)||own.set(k,[]).get(k)).push(i)}else a.forEach(walk)};walk(g.arcs||[])});
  // 境界線を州単位に保持し、拡大時は画面内の分だけ結合する。
  atlasBorders.length=0;atlasCache.clear();
  own.forEach((o,k)=>{const a=arcs[k];const key=o.length<2?'coast':(P[o[0]].cc!==P[o[1]].cc?'borderC':'borderP');
    const group=atlasBorders[o[0]]||(atlasBorders[o[0]]={});const tgt=group[key]||(group[key]=new Path2D());a.forEach((p,j)=>{const m=merc(p[0],p[1]);j?tgt.lineTo(m[0],m[1]):tgt.moveTo(m[0],m[1])})});
  const da=decodeTopo(W.deco);['d','r','l'].forEach(k=>{(W.deco.objects[k].geometries||[]).forEach(g=>{const rings=geomRings(da,g);if(!rings.length)return;
    const path=new Path2D(),bb=[Infinity,Infinity,-Infinity,-Infinity];
    rings.forEach(rg=>{
      rg.forEach((p,j)=>{
        const [x,y]=merc(p[0],p[1]);
        j?path.lineTo(x,y):path.moveTo(x,y);
        bb[0]=Math.min(bb[0],x);bb[1]=Math.min(bb[1],y);bb[2]=Math.max(bb[2],x);bb[3]=Math.max(bb[3],y);
      });
      if(k!=='r')path.closePath()
    });
    DECO[k].push({path,bb,k:(g.properties||{}).k})})});
  CITIES.forEach(c=>{const m=merc(c[1],c[2]);c.x=m[0];c.y=m[1]});
  EA.loaded=true}

/* ---------- サーバー ---------- */
const RO=new Set(['geo_world','geo_me','geo_pinfo','geo_rank','geo_cpuinfo','geo_poke','geo_seed_status']);
/* v228：サーバー（ワールド）。サーバー2以降は geoN_xxx を呼ぶ */
const WNOMAP=new Set(['geo_myworld','geo_worlds_info','geo_world_pick','geo_skin_list','geo_skin_buy','geo_skin_set']);
function wfn(fn){return (EA.wid||1)>1&&fn.startsWith('geo_')&&!WNOMAP.has(fn)?'geo'+EA.wid+'_'+fn.slice(4):fn}
const isPlayerWorld=(w=EA.wid)=>w>=1000000;
const wName=(w=EA.wid||1)=>EA.worlds?.worlds?.find(x=>x.wid===w)?.name||('サーバー'+w);
let generation=0,frontier=null,extraAttempt=0,changing=false,visit=0,worldRead=0,nationRead=0;
let waitingWorld=0,waitingNation=0;
let worldOK=true,nationOK=true,ready=false,resyncing=false;
async function readWithin(job,ms=12000){
  let timer;
  try{return await Promise.race([job,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),ms)})])}
  finally{clearTimeout(timer)}
}
function syncState(){
  const b=$('eaReconnect');if(!b)return;
  b.hidden=!ready||(worldOK&&nationOK);
  b.disabled=resyncing;
  b.textContent=resyncing?'更新中…':'更新が止まっています　再接続';
}
async function recoverWorld(){
  if(!EA.on||!ready||changing||resyncing||document.hidden||$('eaUI').inert)return;
  const v=visit;resyncing=true;lastPoll=lastMe=Date.now();syncState();
  try{await refreshAll()}finally{if(v===visit){resyncing=false;syncState()}}
}

const lastServerKey=()=>'ea_server_'+me.id;
function clearWorld(w){
  endNukeAim();nukePolicy=null;nukePending=null;nukeBusy=false;clearTimeout(nukeClock);
  EA.isAdmin=undefined;EA.adminQ=0;
  ARMS=[];BOSSES=[];armyCache=null;countryPins.clear();labelBand=-1;EA.mapFinish=0;EA.viewAt=null;atlasTravel=atlasWide=null;stopMapMotion();stopGlobeMotion();
  generation++;worldOK=nationOK=true;syncState();document.querySelectorAll('.ea-emg').forEach(e=>e.remove());
  frontier?.reset(); clearInterval(EA.chatT);clearTimeout(EA.bpT);clearTimeout(EA.autoT);
  cancelAnimationFrame(moneyAnim);shownMoney=null;prevMe=null;if($('eaTim'))delete $('eaTim').dataset.expanded;
  for(const k in PI)delete PI[k];
  Object.assign(EA,{wid:w,wv:-1,world:null,me:null,meAt:0,baseKey:'',baseDirty:true,dirty:true,wpicked:false,
    cpu:{},cpuCap:new Map(),mil:new Map(),claims:new Map(),ownMap:new Map(),nat:{},rel:{},bat:new Set(),rad:new Set(),front:new Set(),
    sel:null,found:null,home:false,multiPick:null,pickPre:null,org:null,hlFac:null,resHL:null,nukeAim:null,lands:null,
    fx:[],alHide:new Set(),alSeen:new Set(),alInit:false,bossSeen:null,alli:null,alliAt:0,cmdLog:[],repList:null,
    landTab:'home',armyTab:'list',worldTab:'news',timers:[],bpLast:0,autoN:0,aiState:null,
    chat:null});
  ovDirty=true;cancelMove();closeModal();closePanel();
  $('eaRes').scrollLeft=0;$('eaHome').classList.remove('on');$('eaUI').classList.remove('alarm');
  $('eaCM')?.classList.remove('on'); $('eaAlert')?.remove();$('eaAdv')?.remove();
  for(const id of ['eaTim','eaMis','eaCMLog','eaFx'])if($(id))$(id).replaceChildren();
  const tick=$('eaTicker').firstChild;tick.textContent='';tick.dataset.h='';
  hud();chatBadge();
}
async function loadWid(v){
  let prior=0;try{prior=Number(localStorage.getItem(lastServerKey()))}catch(e){}
  const r=await readWithin(sb.rpc('geo_worlds_info'));if(v!==visit)return;
  if(r.error||!r.data)throw Error('worlds');
  const d=r.data;
  if(isPlayerWorld(prior)){
    const x=await readWithin(sb.rpc('ax_worlds'));if(v!==visit)return;
    if(x.error||!x.data?.ok)throw Error('worlds');
    d.worlds=d.worlds.concat(x.data.worlds);
  }
  const nw=d.worlds.find(x=>x.wid===prior&&x.joined)?.wid||d.me||1;
  if(EA.wid!==nw||EA.account!==me.id)clearWorld(nw);
  EA.worlds=d;EA.account=me.id;
}
async function switchWorld(w){
  if(changing||!EA.worlds||!EA.worlds.worlds.some(x=>x.wid===w))return false;
  if(EA.wid===w&&EA.me&&EA.world)return true;
  changing=true;const v=visit;
  try{
    if(isPlayerWorld(w)){
      const j=await sb.rpc('ax_join',{p_w:w});if(v!==visit)return false;
      if(j.error||!j.data?.ok){toast(j.data?.msg||'参加できませんでした');return false}
    }else if(w!==EA.worlds.me){
      const pick=await sb.rpc('geo_world_pick',{p_w:w});if(v!==visit)return false;
      if(pick.error||!pick.data?.ok){toast(pick.data?.msg||'選択できませんでした');return false}
      EA.worlds.me=w;
    }
    try{if(isPlayerWorld(w))localStorage.setItem(lastServerKey(),String(w));else localStorage.removeItem(lastServerKey())}catch(e){}
    clearWorld(w);loadUI('世界を切り替えています…',.5);
    await refreshAll();if(v!==visit)return false;EA.wpicked=true;
    if(!EA.me||!EA.world){toast('読み込みに失敗しました。もう一度選んでね');return false}
    if(alive()){
      const c=P[EA.me.n.capital];if(c){GL.tlon=c.lon;GL.tlat=c.lat;flyTo(c.lon,c.lat,2.6)}
    }
    frontier?.badge();return true;
  }catch(e){toast('通信できませんでした。もう一度試してね');return false}
  finally{if(v===visit){loadUI(null);changing=false}}
}
function worldPicker(next){
 if(frontier)return frontier.servers(next);
 legacyPicker(next)
}
function legacyPicker(next){skinCss();const W=(EA.worlds&&EA.worlds.worlds)||[];const cur=EA.wid||1;const newest=W.length?W[W.length-1].wid:1;
  panel('wpick','<div class="ea-ph"><h3>サーバーをえらぶ<small>建国するサーバー。国をつくると、そのサーバーで遊びつづけます</small></h3><button class="ea-x" data-x>×</button></div><div class="ea-wl">'+W.map((w,i)=>'<button class="ea-wc'+(w.wid===cur?' on':'')+'" data-w="'+w.wid+'" style="--mi:'+i+'"><b>'+esc2(w.name)+(w.wid===newest&&W.length>1?' <em>新しい</em>':'')+'</b><small>プレイヤーの国 '+w.nations+' ・ '+new Date(w.opened).toLocaleDateString('ja-JP',{month:'numeric',day:'numeric'})+'にひらいた</small><i>'+(w.wid===newest&&W.length>1?'みんな同じスタートライン。はじめての人におすすめ':'先に始めた人たちの国がある、にぎやかな地球')+'</i></button>').join('')+'</div><div class="ea-row" style="margin-top:12px"><button class="ea-b pri big shine" id="eaWGo">'+esc2(wName(cur))+'で建国する</button></div>',true);
  document.querySelectorAll('#eaPanel [data-w]').forEach(b=>b.onclick=async()=>{const w=+b.dataset.w;if(w===(EA.wid||1))return;b.classList.add('ea-busy');const ok=await switchWorld(w);if(ok){toast(wName(w)+'にしました');worldPicker(next)}});
  const go=$('eaWGo');if(go)go.onclick=()=>{EA.wpicked=true;closePanel();next()}}
async function rpc(fn,args,quiet){const scope=generation,w=EA.wid;const ae=document.activeElement;const btn=!quiet&&ae&&ae.closest?ae.closest('#eaUI button'):null;if(btn)btn.classList.add('ea-busy');
  try{for(let i=0;i<2;i++){if(scope!==generation)return null;
    let res;try{const fw=wfn(fn);
      const read=job=>RO.has(fn)?readWithin(job):job;
      if(isPlayerWorld(w)&&fn.startsWith('geo_')){
        if(WNOMAP.has(fn)||['geo_convert','geo_pay','geo_colink','geo_coorder'].includes(fn)){
          if(!quiet)toast('この操作は公式サーバー専用です');return null
        }
        res=await read(sb.rpc('ax_rpc',{p_w:w,p_fn:fn,p_args:args||{}}));
      }else res=await read(fn!=='geo_world'&&window.edgeRpc?window.edgeRpc(fw,args||{}):sb.rpc(fw,args||{}));
      if(scope!==generation)return null
    }catch(e){res={error:{message:'network '+(e&&e.message||'')}}}const{data,error}=res;
    if(!error){if(data&&data.ok===false&&!quiet)advSay(data.msg||'できませんでした','warn');return data}
    const m=(error.message||'')+' '+(error.code||'')+' '+(error.status||'');const tmo=/57014|timeout|503|upstream/i.test(m),net=/network|fetch|Failed|connection/i.test(m);
    if(i===0&&RO.has(fn)&&(tmo||net)){await new Promise(r=>setTimeout(r,RO.has(fn)?700:1200));continue}
    if(!quiet)toast(tmo||net?'サーバーが混んでいます。少し待ってから、もう一度おしてね':'通信エラー：'+(error.message||'').slice(0,40));return null}
  }finally{if(btn)btn.classList.remove('ea-busy')}}
async function seedIfNeeded(){const st=await rpc('geo_seed_status',{},true);if(!st?.done||st.ok===false)return false;const done=st.done;const v=visit;const parts=['c','s0','s1','s2','s3','s4','s5','s6'].filter(k=>!done[k]);if(!parts.length)return true;
  loadUI('世界をつくっています…',0);let i=0;for(const k of parts){const txt=await readWithin(fetch('geo/seed/'+k+'.json').then(r=>{if(!r.ok)throw Error('seed');return r.text()}));
    if(v!==visit)return false;const r=await rpc('geo_seed',{p_part:k,p_data:txt},true);if(v!==visit||!r?.ok)return false;i++;loadUI('世界をつくっています… '+i+'/'+parts.length,i/parts.length)}
  loadUI(null);return true}
let prevMe=null;
async function refreshWorld(){
  const id=++worldRead,scope=generation;
  waitingWorld=id;
  const w=await rpc('geo_world',{p_v:EA.wv},true).finally(()=>{if(waitingWorld===id)waitingWorld=0});
  if(scope!==generation||id!==worldRead||!EA.on)return;
  worldOK=!!w&&w.ok!==false&&(w.own?Array.isArray(w.own)&&Array.isArray(w.nations)&&Array.isArray(w.armies)&&Array.isArray(w.battles):!!EA.world&&w.v===EA.wv);
  syncState();
  if(!worldOK)return;
  if(nukeOk()&&(w.own||EA.rad?.size&&Date.now()-radChecked>30000))refreshRad();
  if(!w.own)return;
  if(w.now)srvOff=new Date(w.now).getTime()+(w._age||0)-Date.now();
  if(w.cpu){EA.cpu={};EA.cpuCap=new Map();w.cpu.forEach(c=>{EA.cpu[c[0]]={name:c[1],cap:c[2],alive:c[3]};if(c[3])EA.cpuCap.set(c[2],c[0])});ovDirty=true}
  if(w.mil){EA.mil=new Map(w.mil.map(x=>[x[0],x[1]]))}
  EA.wv=w.v;
  const old=EA.ownMap;EA.ownMap=new Map(w.own.map(x=>[x[0],x[1]]));
  if(EA.world&&old){const mk=myKey();EA.ownMap.forEach((k,id)=>{if(k===mk&&old.get(id)!==mk)fxClaim(id)})}
  EA.claims=new Map((w.claims||[]).map(c=>[c[0],c]));
  const sight=new Set(w.sight||[]),prior=EA.world;
  for(const id in PI)if(PI[id].observed!==sight.has(+id))delete PI[id];
  const oldB=new Set((EA.world&&EA.world.battles||[]).map(b=>b.prov));
  let warPrev=null;try{if(EA.world&&old&&EA.rel){const mk0=myKey();warPrev=[];Object.values(EA.rel).forEach(r=>{if(r.war&&(r.a===mk0||r.b===mk0)){const e=r.a===mk0?r.b:r.a;let n=0;old.forEach(k=>{if(k===e)n++});if(n>0)warPrev.push([e,n,keyName(e)])}})}}catch(e){warPrev=null}
  EA.world=w;EA.nat={};w.nations.forEach(n=>EA.nat[n.k]=n);EA.rel={};(w.rel||[]).forEach(r=>{EA.rel[r.a+'|'+r.b]=r});try{calcFront()}catch(e){}EA.bat=new Set(w.battles.map(b=>b.prov));
  syncArmySight(prior,w);
  oldB.forEach(p=>{if(sight.has(p)&&!EA.bat.has(p))fxEnd(p)});
  if(EA.panelKey?.startsWith('ar:')&&!w.armies.some(a=>a.id===EA.army))closePanel();
  if(EA.panelKey?.startsWith('prov:')&&prior){
    const id=EA.sel,rows=v=>JSON.stringify(v.armies.filter(a=>a.prov===id));
    if(sight.has(id)!==prior.sight?.includes(id)||rows(w)!==rows(prior)){
      selectProv(id,EA.provTab,true);if(!PI[id])fetchPI(id)
    }
  }
  try{if(warPrev&&warPrev.length)warWinCheck(warPrev,old)}catch(e){}
  EA.dirty=true;ovDirty=true;hud();try{alertCheck()}catch(e){}try{bossWatch()}catch(e){}}
async function refreshMe(){if(!EA.alli||Date.now()-(EA.alliAt||0)>60000)try{alliLoad()}catch(e){}if(!me){EA.me=null;if(EA.panelKey==='forge')closePanel();return}const id=++nationRead,scope=generation;
  waitingNation=id;
  const m=await rpc('geo_me',{},true).finally(()=>{if(waitingNation===id)waitingNation=0});
  if(scope!==generation||id!==nationRead||!EA.on)return;
  nationOK=!!m&&m.ok!==false&&!!(m.n||m.none);
  syncState();
  if(!nationOK)return;
  const before=EA.me;
  if(before?.n?.uid&&before.n.uid===m.n?.uid&&before.n.founded===m.n.founded&&(before.n.tech?._forge?.rev||0)>(m.n.tech?._forge?.rev||0))return;
  EA.me=m;
  if(EA.panelKey==='forge'){
    if(!alive()||before?.n?.uid!==m.n.uid||before?.n?.founded!==m.n.founded)closePanel();
    else $('fgRoot')?.onNationUpdate?.();
  }
  if(EA.on&&(!before||!!before.n?.alive!==alive()||$('axBadge').hidden))frontier?.badge();diffMe(before,m);try{bplanTimer(m)}catch(e){}try{repWatch(before,m);const nb=document.querySelector('#eaNav [data-nv="army"]');if(nb)nb.classList.toggle('ea-has-report',(m.rep_n|0)>0)}catch(e){}hud();missionCard();timersDock();if(EA.panelKey)rerenderPanel()}
async function refreshAll(){await Promise.all([refreshWorld(),refreshMe()])}
const myKey=()=>me?'u:'+me.id:'';
const alive=()=>!!(EA.me&&EA.me.n&&EA.me.n.alive);
const ownerOf=id=>{const k=EA.ownMap.get(id);if(k)return k;const c=EA.cpuCap.get(id);return c?'c:'+c:'x'};
const cpuName=code=>(EA.cpu[code]||{}).name||'CPUの国';
const keyName=k=>k==='x'?'未統治地':k.startsWith('u:')?((EA.nat&&EA.nat[k])||{}).full||'国':cpuName(k.slice(2));
const hashc=s=>{let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;return h};
const keyColor=k=>k==='x'?XCOL:k.startsWith('u:')?((EA.nat&&EA.nat[k])||{}).color||'#fff':CPUPAL[hashc(k)%CPUPAL.length];
/* v227：領土スキン（🪙で買う模様。国の色の上に重ねて描く）
   模様は土地に貼りつける（拡大率を2倍きざみに丸めて、拡大・移動しても模様が土地の上をすべらないように） */
const SKINS={stripe:'斜めストライプ',dot:'水玉',check:'市松',wave:'青海波',hex:'亀甲',star:'星くず',gold:'金の国境',sakura:'さくら',ice:'氷河',lava:'マグマ',neon:'ネオン',aurora:'オーロラ',galaxy:'銀河',rainbow:'にじ',goldfill:'黄金'};
const SKFULL={sakura:1,ice:1,lava:1,neon:1,aurora:1,galaxy:1,rainbow:1,goldfill:1};
const skinOf=k=>k&&k.startsWith('u:')?((((EA.nat||{})[k])||{}).skin||''):'';
// 地図、地球儀、試着見本で同じ高解像度のタイルを共有する。
const skinTiles=new Map();
function skinTile(sk){
  if(skinTiles.has(sk))return skinTiles.get(sk);
  const n=96,c=document.createElement('canvas');c.width=c.height=288;
  const g=c.getContext('2d');g.scale(3,3);g.lineJoin='round';g.lineCap='round';
  const light='#ffffff59',dark='#071d3d33',gold='#ffde92',tau=Math.PI*2;
  const paint=(col)=>{g.fillStyle=col;g.fillRect(0,0,n,n)};
  const dot=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,tau);g.fill()};
  const line=(d,col,w=1)=>{g.strokeStyle=col;g.lineWidth=w;g.stroke(new Path2D(d))};
  const fill=(d,col)=>{g.fillStyle=col;g.fill(new Path2D(d))};
  const spark=(x,y,r,col)=>{g.save();g.translate(x,y);g.scale(r,r);fill('M0 -1 Q.1 -.1 .8 0 Q.1 .1 0 1 Q-.1 .1 -.8 0 Q-.1 -.1 0 -1',col);g.restore()};
  const repeat=(step,draw)=>{
    for(let j=-1;j<=n/step;j++)for(let i=-1;i<=n/step;i++){
      g.save();g.translate((i+.5)*step,(j+.5)*step);draw((i+j)&1);g.restore()
    }
  };
  const diagonal=colors=>{
    // 周期を二回繰り返し、四辺の色を揃える。
    const ramp=g.createLinearGradient(0,0,n,n);
    colors.concat(colors.slice(1)).forEach((col,i)=>ramp.addColorStop(i/(2*colors.length-2),col));
    paint(ramp)
  };
  if(sk==='stripe'||sk==='gold'){
    for(let i=0;i<=192;i+=24){
      line('M'+i+' 0l-96 96',sk==='gold'?'#ffeaab50':light,sk==='gold'?1:3);
      line('M'+(i+4)+' 0l-96 96',sk==='gold'?'#75461045':dark,.85)
    }
    if(sk==='gold')repeat(48,()=>spark(0,0,5,gold))
  }else if(sk==='dot'){
    repeat(16,b=>{dot(0,0,b?1.35:3,b?dark:light);if(!b)dot(-.6,-.7,1,'#ffffff88')})
  }else if(sk==='check'){
    repeat(16,b=>{g.fillStyle=b?'#ffffff30':'#061e3921';g.fillRect(-8,-8,16,16);if(b)line('M-6 3V-6H3',light,.8)})
  }else if(sk==='wave'){
    for(let y=0;y<=108;y+=12)for(let x=(y%24?0:-16);x<=112;x+=32){
      for(const r of [8,12,16]){
        g.beginPath();g.arc(x,y,r,Math.PI*1.16,Math.PI*1.84);
        g.strokeStyle=r===12?dark:light;g.lineWidth=1.15;g.stroke()
      }
    }
  }else if(sk==='hex'){
    repeat(32,()=>{
      for(const a of [0,16]){g.save();g.translate(a,a);
        line('M0 -10.67L8 -5.33V5.33L0 10.67L-8 5.33V-5.33Z',light,1);
        line('M-5 2V-3L0 -6L5 -3',dark);g.restore()}
    })
  }else if(sk==='star'||sk==='galaxy'){
    if(sk==='galaxy'){
      diagonal(['#111b42','#353166','#684c89','#233865','#111b42']);
      line('M10 23L26 35L47 28L58 46L78 51','#b9d4ff55',.75);
      for(const [x,y] of [[10,23],[26,35],[47,28],[58,46],[78,51]])dot(x,y,1.3,'#ffdfaa')
    }
    let seed=757;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<34;i++)dot(2+92*rand(),2+92*rand(),.35+rand()*.65,'#fffdea90');
    for(const [x,y,r] of [[10,23,5],[45,75,6],[85,13,3],[21,62,3],[78,51,5],[55,9,3],[84,85,4]])spark(x,y,r,'#fffae1df')
  }else if(sk==='sakura'){
    paint('#efb3c1');
    repeat(48,b=>{
      g.rotate(b?.54:-.28);if(b)g.scale(.75,.75);
      for(let i=0;i<5;i++){g.rotate(tau/5);
        fill('M0 0 C-7 -5 -6 -12 -2 -14 L0 -12 L2 -14 C6 -12 7 -5 0 0','#fff2e9');
        line('M0 -1V-6','#d9577d',.8)}
      dot(0,0,2.3,'#bb486b');fill('M14 13Q12 5 22 6Q21 13 14 13','#d57a94')
    })
  }else if(sk==='ice'){
    diagonal(['#71b1ce','#bde8ed','#8cc9dd','#71b1ce']);
    repeat(48,b=>{g.rotate(b?Math.PI:0);
      fill('M-24 -24L10 -12L-7 13Z','#ffffff4d');fill('M-7 13L24 -24V24Z','#28769a30');
      line('M-24 -24L-7 13L24 -24M-7 13L-24 24','#edffff99',1.1);spark(10,-12,4,'#fff')})
  }else if(sk==='lava'){
    paint('#522834');
    const fault='M0 22L13 17L23 29L44 25L58 44L80 30L96 22M44 25L52 13L47 0M47 96L38 80L46 61L58 44M46 61L29 58L16 69L0 72M96 72L77 65L72 50';
    line(fault,'#a33e31',7);line(fault,'#f06c37',3);line(fault,'#ffd78a',1);
    fill('M1 36L16 30L27 47L12 60Z M60 77L74 70L90 80Z','#341e2e')
  }else if(sk==='neon'){
    paint('#152745');repeat(48,b=>{
      if(b)g.rotate(Math.PI);
      line('M-24 0H-14L-3 -11H11M24 0H14L3 11H-11','#63e4db',1.45);
      dot(11,-11,2.4,'#a8f7ff');dot(-11,11,2.4,'#f5acff');
      line('M0 -24V-19L-19 0V12M0 24V19L19 0V-12','#a780ea',1)
    })
  }else if(sk==='aurora'){
    paint('#143651');
    for(let i=-48;i<=144;i+=48){
      g.save();g.translate(0,i);
      for(let j=0;j<19;j++){
        g.globalAlpha=.8*(1-j/19);g.translate(0,1);line('M0 0C32 -43 64 43 96 0',j<9?'#5fddbc':'#8297ef',1.6);
      }g.restore()
    }
  }else if(sk==='rainbow'){
    diagonal(['#e78183','#f2b578','#efd789','#73c6a4','#69afda','#938dd6','#cc88c4','#e78183'])
  }else if(sk==='goldfill'){
    diagonal(['#a77832','#d5a64d','#f7d986','#ffe8a7','#dfb65b','#a77832']);
    repeat(48,()=>{line('M-24 0L0 -24L24 0L0 24Z','#7242183b',.75);spark(0,0,6,'#fff6cf')})
  }
  skinTiles.set(sk,c);return c
}
function skinFill(g,k,path,sc,sk=skinOf(k)){
  if(!Object.hasOwn(SKINS,sk))return;
  const tile=skinTile(sk),pt=g.createPattern(tile,'repeat');if(!pt)return;
  const q=2**Math.round(Math.log2(sc||1));
  pt.setTransform(new DOMMatrix().scale(96/(tile.width*q)));
  g.save();g.fillStyle=pt;
  if(!SKFULL[sk])g.globalAlpha*=.88;
  path?g.fill(path):g.fill();
  if(sk==='neon'||sk==='gold'){
    g.strokeStyle=sk==='gold'?'#78512d':'#122436';g.lineWidth=3.6/sc;path?g.stroke(path):g.stroke();
    g.strokeStyle=sk==='gold'?'#ffe394':'#60f5ec';g.lineWidth=2/sc;path?g.stroke(path):g.stroke()
  }
  g.restore()
}
function skinPreview(cv,col){
  const g=cv.getContext('2d'),sk=cv.dataset.skp;
  g.setTransform(3,0,0,3,0,0);
  g.fillStyle='#112b3c';g.fillRect(0,0,120,76);
  const coast=new Path2D('M-2 17L17 21L34 4L47 9L59 -2H94L90 12L106 23L122 19V55L103 49L88 61L80 57L62 78H27L30 67L10 59L-2 65Z');
  g.fillStyle=col;g.fill(coast);skinFill(g,null,coast,1,sk);
  g.strokeStyle=sk==='gold'?'#ffdf95':sk==='neon'?'#69fff3':'#ffffffbe';
  g.lineWidth=1.2;g.stroke(coast)
}
const relOf=(a,b)=>{if(!EA.rel)return{};const k=a<b?a+'|'+b:b+'|'+a;return EA.rel[k]||{}};
const isWar=(a,b)=>!!relOf(a,b).war;const alliMate=(a,b)=>{const A=EA.alli;if(!A||A.none||!A.members)return false;let x=0;for(const m of A.members){if(m.k===a||m.k===b)x++}return x>=2||(a===b)};const isAlly=(a,b)=>a===b||!!relOf(a,b).ally||alliMate(a,b);
const myLands=()=>(EA.me&&EA.me.lands)||[];const landOf=id=>myLands().find(l=>l.id===id);
const facLv=(id,k)=>((landOf(id)||{}).b||{})[k]|0;const govLv=()=>alive()?facLv(EA.me.n.capital,'gov'):0;
const maxFac=k=>Math.max(0,...myLands().map(l=>(l.b||{})[k]|0));
const adjMine=id=>{const p=P[id];const mk=myKey();if(p.nb.some(x=>ownerOf(x)===mk))return true;return p.sea.some(x=>ownerOf(x)===mk&&facLv(x,'yard')>0)};
/* ---------- 見た目（CSS） ---------- */
function css(){if($('eaCss'))return;const s=document.createElement('style');s.id='eaCss';s.textContent=`
#eaUI{position:fixed;inset:0;z-index:7;display:none;color:#eef3ff;font-family:inherit;-webkit-user-select:none;user-select:none;--nav:calc(62px + var(--safe-b,0px));--acc:#ff7a3d;--blue:#3d8bff}
#eaUI.on{display:block}#eaMap{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:none;background:#0b1e3a}#eaUI.map #eaMap{display:block}
#eaGlobeHit{position:absolute;inset:0;touch-action:none}#eaUI.map #eaGlobeHit{display:none}
.ea-i{display:block;flex:none}
#eaTop{position:absolute;left:0;right:0;top:0;padding:calc(8px + var(--safe-t,0px)) 10px 6px;display:flex;align-items:center;gap:7px;background:linear-gradient(180deg,rgba(5,9,22,.95),rgba(5,9,22,.7) 70%,rgba(5,9,22,0));z-index:3}
.ea-b{border:1px solid rgba(255,255,255,.14);background:rgba(16,22,44,.82);color:#eef3ff;border-radius:12px;height:38px;min-width:38px;padding:0 11px;display:inline-flex;align-items:center;justify-content:center;gap:6px;font-weight:800;font-size:13px;flex:none;position:relative;transition:transform .12s,filter .2s;-webkit-tap-highlight-color:transparent;font-family:inherit}
.ea-b:active{transform:scale(.94)}.ea-b.pri{background:linear-gradient(135deg,#3d8bff,#7b4dff);border-color:transparent;box-shadow:0 6px 18px rgba(80,110,255,.35)}.ea-b.warn{background:linear-gradient(135deg,#ff5a4e,#c81d4e);border-color:transparent}.ea-b.ok{background:linear-gradient(135deg,#1fc27e,#108a6a);border-color:transparent;box-shadow:0 6px 18px rgba(30,190,120,.3)}.ea-b.gold{background:linear-gradient(135deg,#ffcf4a,#ff8a2a);color:#2a1600;border-color:transparent;box-shadow:0 6px 18px rgba(255,160,40,.35)}.ea-b:disabled{opacity:.42;filter:grayscale(.4)}
.ea-b.big{height:50px;font-size:15px;border-radius:14px;flex:1}
.ea-b.shine{overflow:hidden}.ea-b.shine::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%);transform:translateX(-100%);animation:eaShine 2.4s infinite}
@keyframes eaShine{60%,100%{transform:translateX(100%)}}
.ea-nat{flex:1;min-width:0;display:flex;align-items:center;gap:8px;padding:4px 10px 4px 6px;border-radius:13px;background:rgba(16,22,44,.7);border:1px solid rgba(255,255,255,.1);height:40px}
.ea-nat b{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}.ea-nat small{display:block;font-size:10.5px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ea-pw{display:flex;flex-direction:column;align-items:flex-end;justify-content:center;height:40px;padding:0 10px;border-radius:13px;background:linear-gradient(135deg,rgba(255,122,61,.22),rgba(255,207,74,.12));border:1px solid rgba(255,170,90,.35);flex:none}
.ea-pw small{font-size:9.5px;opacity:.8;letter-spacing:.08em}.ea-pw b{font-size:15px;font-weight:900;color:#ffd38a;font-variant-numeric:tabular-nums}
.ea-flag{border-radius:3px;box-shadow:0 0 0 1px rgba(255,255,255,.25);flex:none;display:block}
#eaRes{position:absolute;left:0;right:0;top:calc(56px + var(--safe-t,0px));display:flex;gap:5px;padding:0 10px;overflow-x:auto;scrollbar-width:none;z-index:3}#eaRes::-webkit-scrollbar{display:none}
.ea-rc{flex:none;display:flex;align-items:center;gap:4px;height:26px;padding:0 9px 0 6px;border-radius:999px;background:rgba(10,15,32,.78);border:1px solid rgba(255,255,255,.1);font-size:12px;font-weight:800;font-variant-numeric:tabular-nums;font-family:inherit;color:inherit}
.ea-rc .ea-i{opacity:.95}.ea-rc.low{border-color:rgba(255,90,78,.7);color:#ffb3ab}.ea-rc em{font-style:normal;font-size:10px;opacity:.65;font-weight:700}
#eaTicker{position:absolute;left:10px;right:58px;top:calc(88px + var(--safe-t,0px));height:22px;overflow:hidden;z-index:2;font-size:11.5px;opacity:.9;mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
#eaTicker div{position:absolute;white-space:nowrap;top:3px;left:0;animation:eaTick 40s linear infinite;color:#cfe0ff}#eaTicker b{color:#ffcf7a;margin-right:4px}#eaTicker i{font-style:normal;margin:0 16px;opacity:.4}
@keyframes eaTick{from{transform:translateX(2em)}to{transform:translateX(-100%)}}
#eaSide{position:absolute;right:10px;top:calc(92px + var(--safe-t,0px));display:flex;flex-direction:column;gap:7px;z-index:3}
.ea-badge{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;border-radius:9px;background:#ff4a3d;color:#fff;font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;padding:0 4px;box-shadow:0 0 0 2px #0a1020;animation:eaPop .4s}
.ea-b.ring::before{content:'';position:absolute;inset:-4px;border-radius:15px;border:2px solid #ffcf4a;animation:eaRing 1.4s infinite}
@keyframes eaRing{0%{opacity:1;transform:scale(.92)}100%{opacity:0;transform:scale(1.25)}}
#eaMis{position:absolute;left:10px;bottom:calc(var(--nav) + 10px);width:min(260px,calc(100% - 132px));z-index:3;display:none;animation:eaUp .4s cubic-bezier(.2,.9,.25,1)}#eaMis.on{display:block}
.ea-mis{display:flex;gap:8px;align-items:center;padding:8px 9px 8px 8px;border-radius:15px;background:linear-gradient(135deg,rgba(18,26,56,.94),rgba(30,22,60,.94));border:1px solid rgba(140,160,255,.25);box-shadow:0 8px 24px rgba(0,0,0,.35);text-align:left;width:100%;color:inherit;font-family:inherit}
.ea-mis .ea-advim,.ea-mis .ea-adv-fb{width:42px;height:42px;border-radius:12px;flex:none;object-fit:cover;object-position:50% 12%;display:block;background:#1a2346;overflow:hidden}
.ea-mis .t{flex:1;min-width:0}.ea-mis .t small{display:block;font-size:10px;letter-spacing:.06em;color:#9fb6ff;font-weight:800}.ea-mis .t b{display:block;font-size:12.5px;line-height:1.3;margin:1px 0 4px}
.ea-mis.done{border-color:rgba(255,207,74,.75);box-shadow:0 0 0 1px rgba(255,207,74,.35),0 8px 24px rgba(255,160,40,.25)}.ea-mis.done .t small{color:#ffcf4a}
.ea-bar{height:6px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden}.ea-bar u{display:block;height:100%;background:linear-gradient(90deg,#3ddc97,#2ec4ff);transition:width .5s}
.ea-bar.gold u{background:linear-gradient(90deg,#ffcf4a,#ff8a2a)}.ea-bar.red u{background:linear-gradient(90deg,#ff7a6a,#ff3d5a)}
#eaTim{position:absolute;right:10px;bottom:calc(var(--nav) + 10px);width:118px;z-index:3;display:flex;flex-direction:column;gap:5px}
.ea-tm{position:relative;display:flex;align-items:center;gap:6px;padding:6px 8px 8px;border-radius:12px;background:rgba(10,15,34,.9);border:1px solid rgba(255,255,255,.12);font-size:11px;overflow:hidden;color:inherit;font-family:inherit;text-align:left;animation:eaUp .3s}
.ea-tm .ea-i{flex:none;color:#9fd0ff}.ea-tm b{display:block;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:74px}.ea-tm small{font-size:11px;font-variant-numeric:tabular-nums;color:#cfe0ff}
.ea-tm i.pg{position:absolute;left:0;bottom:0;height:3px;background:linear-gradient(90deg,#3d8bff,#3ddc97)}.ea-tm.free{border-color:#ffcf4a;background:rgba(60,44,10,.92)}.ea-tm.free small{color:#ffcf4a;font-weight:900}.ea-tm.idle{border:1px dashed rgba(159,208,255,.55);background:rgba(10,15,34,.7);animation:none}.ea-tm.idle small{color:#9fd0ff}
#eaNav{position:absolute;left:0;right:0;bottom:0;height:var(--nav);padding:0 6px var(--safe-b,0px);display:flex;align-items:stretch;background:linear-gradient(180deg,rgba(8,12,28,.9),rgba(6,9,22,.98));border-top:1px solid rgba(255,255,255,.08);z-index:5}
#eaNav button{flex:1;border:0;background:none;color:#aab8dc;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:10.5px;font-weight:800;position:relative;font-family:inherit;-webkit-tap-highlight-color:transparent}#eaNav button:not(.cmd){justify-content:flex-start;padding-top:10px;overflow:visible}#eaNav button:not(.cmd)>svg{flex:none;display:block;width:21px;height:21px}
#eaNav button.on{color:#fff}#eaNav button.on::before{content:'';position:absolute;top:0;left:28%;right:28%;height:3px;border-radius:0 0 3px 3px;background:var(--acc)}
#eaNav button.cmd{flex:none;width:68px}#eaNav button.cmd span{width:50px;height:50px;margin-top:-18px;border-radius:17px;background:linear-gradient(135deg,#ff8a3d,#ff4a6e);display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 8px 22px rgba(255,90,90,.45),0 0 0 3px #0a1020}
#eaHint{position:absolute;left:50%;top:calc(116px + var(--safe-t,0px));transform:translateX(-50%);background:rgba(12,18,40,.92);border:1px solid rgba(255,207,74,.45);padding:9px 14px;border-radius:999px;font-size:12.5px;font-weight:800;display:none;z-index:4;white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis;animation:eaUp .3s}
#eaPanel{position:absolute;left:0;right:0;bottom:var(--nav);max-height:min(66vh,calc(100% - 140px));overflow:auto;background:linear-gradient(180deg,rgba(14,19,42,.98),rgba(9,13,30,.99));border-top:1px solid rgba(255,255,255,.14);border-radius:20px 20px 0 0;padding:6px 14px 16px;transform:translateY(110%);transition:transform .32s cubic-bezier(.2,.9,.25,1);z-index:4;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;box-shadow:0 -12px 40px rgba(0,0,0,.4)}
#eaPanel::before{content:'';display:block;width:38px;height:4px;border-radius:2px;background:rgba(255,255,255,.22);margin:2px auto 8px}
#eaPanel.on{transform:none}#eaPanel.tall{max-height:calc(100% - 96px - var(--safe-t,0px))}
.ea-ph{display:flex;align-items:center;gap:10px;margin-bottom:10px}.ea-ph h3{margin:0;font-size:17px;flex:1;min-width:0;line-height:1.25}.ea-ph h3 small{display:block;font-size:11.5px;opacity:.72;font-weight:600;margin-top:2px}
.ea-dot{width:14px;height:14px;border-radius:4px;flex:none;box-shadow:0 0 0 1px rgba(255,255,255,.3)}
.ea-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}.ea-grid>div{background:rgba(255,255,255,.05);border-radius:11px;padding:7px 9px}.ea-grid small{display:block;font-size:10.5px;opacity:.65}.ea-grid b{font-size:14px}
.ea-grid.g3{grid-template-columns:1fr 1fr 1fr}
.ea-chips{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}.ea-chip{font-size:11.5px;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);display:inline-flex;align-items:center;gap:5px;color:inherit;font-family:inherit;font-weight:700}
.ea-chip i{width:8px;height:8px;border-radius:50%;display:inline-block}.ea-chip.on{background:#3d8bff;border-color:#3d8bff}.ea-chip.good{color:#9ff0c0;border-color:rgba(60,220,150,.4)}.ea-chip.bad{color:#ffb0a8;border-color:rgba(255,90,78,.45)}.ea-chip.gold{color:#ffd88a;border-color:rgba(255,200,90,.45)}
.ea-row{display:flex;gap:7px;flex-wrap:wrap;margin:8px 0}.ea-row .ea-b{flex:1 1 auto}
.ea-sec{font-size:12px;font-weight:900;opacity:.8;margin:14px 0 7px;letter-spacing:.05em;display:flex;align-items:center;gap:6px}.ea-sec small{font-weight:700;opacity:.7;letter-spacing:0}
.mk-row{display:grid!important;grid-template-columns:34px minmax(0,1fr) 56px 132px;align-items:center}.mk-sp{width:56px;height:22px;display:block}.mk-bt{display:grid;grid-template-columns:1fr 1fr;gap:4px;width:132px}.mk-bt .ea-b{height:30px;padding:0 4px;font-size:11.5px;white-space:nowrap;justify-content:center}
.cv{display:grid;grid-template-columns:1fr 1fr;gap:8px}.cv-c{padding:12px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);display:flex;flex-direction:column;gap:4px}.cv-c>b{font-size:14px}.cv-c>small{font-size:11px;opacity:.72;line-height:1.5}.cv-i{width:48px;height:32px;color:#8fc7ff}.cv-i svg{width:48px;height:32px}.cv-n{font-size:12px;margin:4px 0}.cv-n b{font-size:20px;color:#ffd38a}.cv-n em{font-style:normal;margin-left:6px;font-size:11px;color:#9ff0c0}.cv-c .ea-row{gap:6px}.cv-c .ea-b{flex:1;padding:7px 4px;font-size:12px}.cv-cost{font-size:10.5px!important;opacity:.6!important}.cv-back{font-size:11.5px;opacity:.8;margin:6px 2px 0}.tp-est{margin-top:10px;padding:10px 12px;border-radius:12px;background:rgba(143,199,255,.1);font-size:12.5px;line-height:1.7}.tp-est b{color:#ffd38a}
.hq{position:relative;margin:2px 0 6px;padding:14px;border-radius:16px;background:linear-gradient(135deg,rgba(255,176,46,.1),rgba(61,139,255,.08));border:1px solid rgba(255,255,255,.1);overflow:hidden}.hq.on{border-color:rgba(255,176,46,.55)}
.hq-h{display:flex;align-items:center;justify-content:space-between;gap:10px}.hq-h small{display:block;font-size:10.5px;letter-spacing:.2em;opacity:.7}.hq-h b{font-size:16px}
.hq-sw{position:relative;width:52px;height:30px;border-radius:15px;border:0;background:rgba(255,255,255,.18);cursor:pointer;transition:background .25s;flex:0 0 auto}.hq-sw i{position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .25s cubic-bezier(.2,.8,.2,1)}.hq-sw.on{background:#46c88c}.hq-sw.on i{transform:translateX(22px)}
.hq-st{display:flex;justify-content:space-between;margin-top:10px;font-size:12px;opacity:.9}.hq-st b{font-size:17px;color:#ffd38a}.hq-msg{font-size:11.5px;color:#9ff0c0;margin-top:4px}.hq-d{font-size:12px;opacity:.78;line-height:1.65;margin:8px 0 0}
.hq-mix{display:flex;flex-direction:column;gap:6px;margin-top:12px}.hq-r{display:grid;grid-template-columns:38px 1fr 40px 54px;align-items:center;gap:8px;font-size:12.5px}.hq-r input{accent-color:#ffb02e;width:100%}.hq-r b{text-align:right}.hq-r small{font-size:10.5px;opacity:.6;text-align:right}
.hq-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.hq-grid label{display:flex;flex-direction:column;gap:4px;font-size:11.5px;font-weight:800;opacity:.92}.hq-grid .au-in{padding:8px 10px;font-size:13px}
.au-more{margin-top:12px;font-size:12.5px}.au-more summary{cursor:pointer;opacity:.75;padding:6px 2px}
.au-card{margin-bottom:6px;align-items:flex-start;animation:auIn .35s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0)*45ms)}.au-card.off{opacity:.55}
@keyframes auIn{from{opacity:0;transform:translateY(6px)}}
.au-mode{display:inline-block;font-size:10.5px;font-weight:800;padding:1px 7px;border-radius:9px;margin-left:4px;vertical-align:1px;background:rgba(255,255,255,.1)}.au-mode.m-attack{background:rgba(255,107,90,.22);color:#ffb3a8}.au-mode.m-defend{background:rgba(70,200,140,.2);color:#9ff0c0}.au-mode.m-conquer,.au-mode.m-conquerp,.au-mode.m-scatter,.au-mode.m-scatterc,.au-mode.m-raid,.au-mode.m-raids{background:rgba(255,80,60,.3);color:#ffc2b8}.au-mode.m-reclaim,.au-mode.m-scatterr{background:rgba(255,190,70,.22);color:#ffe0a0}.au-mode.m-hold{background:rgba(120,160,255,.2);color:#b9cbff}
.au-msg{color:#ffd38a!important;opacity:.95}
.au-btns{display:flex;flex-direction:column;gap:5px;flex:0 0 auto}.au-btns .ea-b{padding:6px 10px;font-size:12px}
.au-mc .ea-ev-b{max-height:82vh;overflow:auto;text-align:left}
.au-l{display:block;font-size:12px;font-weight:800;margin:12px 2px 6px;opacity:.9}.au-l small{font-weight:600;opacity:.7}
#eaUI .au-in{display:block;margin-top:0;width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.25);color:#fff;font:inherit;font-size:14px}
.au-arms{display:flex;flex-direction:column;gap:5px;max-height:34vh;overflow:auto}
.au-ck,.au-md{display:flex;gap:9px;align-items:flex-start;padding:9px 10px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);cursor:pointer}
.au-ck input,.au-md input{margin-top:3px;flex:0 0 auto;accent-color:#ffb02e}.au-ck b,.au-md b{display:block;font-size:13px}.au-ck small,.au-md small{display:block;font-size:11px;opacity:.7;line-height:1.5}
.au-modes{display:flex;flex-direction:column;gap:5px}.au-md:has(input:checked),.au-ck:has(input:checked){border-color:rgba(255,176,46,.6);background:rgba(255,176,46,.1)}
.au-err{min-height:16px;margin-top:8px;font-size:12px;color:#ff9b8a}
@media (prefers-reduced-motion:reduce){.au-card{animation:none}}
.ea-list{display:flex;flex-direction:column;gap:6px}.ea-li{display:flex;align-items:center;gap:9px;padding:9px 10px;border-radius:13px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.07);color:inherit;font-family:inherit;text-align:left;width:100%}
.ea-li .t{flex:1;min-width:0}.ea-li .t b{display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ea-li .t small{font-size:11px;opacity:.72;display:block}
.ea-tabs{display:flex;gap:5px;overflow-x:auto;margin:-2px -2px 10px;padding:2px;scrollbar-width:none}.ea-tabs::-webkit-scrollbar{display:none}.ea-tabs button{flex:1 0 auto;min-width:54px;border:0;border-radius:11px;padding:6px 8px;background:rgba(255,255,255,.07);color:#eef3ff;font-weight:800;font-size:11.5px;display:flex;flex-direction:column;gap:2px;align-items:center;justify-content:center;font-family:inherit;white-space:nowrap;line-height:1.15}.ea-tabs button.on{background:linear-gradient(135deg,#3d8bff,#6a5dff)}
.ea-in{width:100%;box-sizing:border-box;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);border-radius:11px;color:#fff;padding:10px 12px;font-size:16px;font-family:inherit}
.ea-sel{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}.ea-sel button{border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#eef3ff;border-radius:12px;padding:9px;text-align:left;font-size:12.5px;font-family:inherit}.ea-sel button b{display:block;font-size:13.5px}.ea-sel button small{opacity:.7;font-size:10.5px}.ea-sel button.on{border-color:#3d8bff;background:rgba(61,139,255,.2)}
.ea-sw{display:flex;flex-wrap:wrap;gap:7px}.ea-sw button{width:30px;height:30px;border-radius:50%;border:2px solid rgba(255,255,255,.25)}.ea-sw button.on{border-color:#fff;box-shadow:0 0 0 2px #3d8bff}
#eaLoad{position:absolute;inset:0;display:none;align-items:center;justify-content:center;flex-direction:column;gap:12px;background:rgba(4,8,20,.72);z-index:9;font-weight:800}#eaLoad.on{display:flex}#eaLoad .ea-bar{width:220px}
#eaFx{position:absolute;inset:0;pointer-events:none;z-index:8;display:flex;align-items:center;justify-content:center}
.ea-found{text-align:center;animation:eaFound 2.8s ease forwards}.ea-found b{display:block;font-size:30px;font-weight:900;letter-spacing:.1em;text-shadow:0 0 24px rgba(120,180,255,.8)}.ea-found small{font-size:13px;opacity:.85;letter-spacing:.3em}
@keyframes eaFound{0%{opacity:0;transform:scale(.7)}15%{opacity:1;transform:scale(1.05)}25%{transform:scale(1)}80%{opacity:1}100%{opacity:0}}
@keyframes eaUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes eaPop{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.12);opacity:1}100%{transform:scale(1)}}
@keyframes eaFloat{0%{opacity:0;transform:translate(-50%,6px) scale(.8)}15%{opacity:1;transform:translate(-50%,0) scale(1.05)}100%{opacity:0;transform:translate(-50%,-46px) scale(1)}}
.ea-news{font-size:12.5px;line-height:1.5;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.07);display:flex;gap:8px;align-items:flex-start}.ea-news time{font-size:10.5px;opacity:.6;flex:none;width:34px;padding-top:1px}.ea-news .k{flex:none;width:22px;height:22px;border-radius:7px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.07)}
.ea-stepper{display:flex;align-items:center;gap:6px}.ea-stepper button{width:36px;height:36px;border-radius:11px;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.06);color:#fff;font-size:18px;font-family:inherit}.ea-stepper b{min-width:34px;text-align:center;font-size:16px}
.ea-legend{position:absolute;left:10px;top:calc(116px + var(--safe-t,0px));z-index:3;display:none;flex-direction:column;gap:4px;padding:8px 10px;border-radius:12px;background:rgba(8,12,28,.85);border:1px solid rgba(255,255,255,.1);font-size:11px}#eaUI.map .ea-legend.on{display:flex}
.ea-legend span{display:flex;align-items:center;gap:6px}.ea-legend i{width:12px;height:12px;border-radius:3px;display:inline-block}
/* 施設 */
.ea-fgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
.ea-fc{position:relative;border:1px solid rgba(255,255,255,.1);background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.03));border-radius:14px;padding:8px 6px 8px;color:inherit;font-family:inherit;display:flex;flex-direction:column;align-items:center;gap:3px;min-height:104px;text-align:center;overflow:hidden}
.ea-adv{position:absolute;left:0;right:0;bottom:var(--advb,calc(var(--nav) + 6px));z-index:11;display:flex;align-items:flex-end;justify-content:flex-end;pointer-events:none;padding-right:2px}.ea-adv .ea-bub{pointer-events:auto;position:relative;text-align:left;max-width:min(270px,calc(100% - 140px));margin:0 -4px 64px 12px;background:rgba(250,252,255,.97);color:#16203f;border-radius:18px 18px 6px 18px;padding:10px 13px 11px;font-size:13.5px;line-height:1.6;font-weight:600;box-shadow:0 12px 30px rgba(0,0,0,.45);animation:eaBub .4s cubic-bezier(.2,1.3,.4,1) .12s both;transform-origin:100% 85%}.ea-adv .ea-bub::after{content:'';position:absolute;right:-11px;bottom:16px;border-style:solid;border-width:8px 0 8px 13px;border-color:transparent transparent transparent rgba(250,252,255,.97)}.ea-adv .ea-bub small{display:block;font-size:10px;font-weight:900;letter-spacing:.12em;color:#4a62c8;margin-bottom:2px}.ea-adv .ea-bub b{color:#c2410c}.ea-adv.warn .ea-bub{background:#fff4ea}.ea-adv.warn .ea-bub::after{border-left-color:#fff4ea}.ea-adv.warn .ea-bub small{color:#d4651a}.ea-adv .ea-who{position:relative;width:128px;height:150px;flex:none;overflow:hidden;-webkit-mask-image:linear-gradient(180deg,#000 78%,transparent);mask-image:linear-gradient(180deg,#000 78%,transparent);animation:eaAdvUp .45s cubic-bezier(.2,.9,.3,1) both}.ea-adv .ea-who img{position:absolute;left:0;bottom:-36px;width:128px;height:auto;filter:drop-shadow(0 6px 14px rgba(0,0,0,.5))}.ea-adv.talk .ea-who img{animation:eaTalk .32s ease-in-out infinite alternate}.ea-adv .ea-who .ea-adv-fb{position:absolute;right:12px;bottom:12px;width:76px;height:76px;border-radius:20px;overflow:hidden;display:block}.ea-adv.out{transition:opacity .35s,transform .35s;opacity:0;transform:translateY(24px)}.ea-adv.adm{top:calc(112px + var(--safe-t,0px));bottom:auto;align-items:flex-start;padding-right:10px}.ea-adv.adm .ea-bub{margin:6px 6px 0 12px;max-width:calc(100% - 96px)}.ea-adv.adm .ea-bub::after{bottom:auto;top:16px}.ea-adv.adm .ea-who{width:60px;height:60px;border-radius:16px;-webkit-mask-image:none;mask-image:none;background:linear-gradient(160deg,#2a3a70,#141c3c);box-shadow:0 6px 16px rgba(0,0,0,.45)}.ea-adv.adm .ea-who img{width:120px;left:-30px;bottom:auto;top:-6px}.ea-adv.adm .ea-who .ea-adv-fb{inset:0;width:100%;height:100%;border-radius:0}.ea-och{display:flex;gap:6px;overflow-x:auto;padding:2px 0 6px;scrollbar-width:none}.ea-och::-webkit-scrollbar{display:none}.ea-och button{flex:none;min-width:104px;max-width:150px;text-align:left;padding:8px 10px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:inherit;font:inherit}.ea-och button.on{border-color:#ffd23f;background:rgba(255,210,63,.14);box-shadow:0 0 0 1px #ffd23f inset}.ea-och b{display:block;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ea-och small{display:block;font-size:10.5px;opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ea-qn{min-width:38px!important;font-weight:900;color:#ffd23f}.ea-org .ea-stp{display:flex;gap:4px;flex:none}.ea-org .ea-stp .ea-b{min-width:0;padding:6px 8px;font-size:12px;height:auto}.ea-to{flex-wrap:wrap}
.ea-opb{display:flex;align-items:center;gap:12px;margin:2px 0 6px}.ea-opv b{font-size:26px;font-weight:900}.ea-opv small{display:block;font-size:10px;opacity:.7}.ea-opbar{position:relative;flex:1;height:10px;border-radius:6px;background:rgba(255,255,255,.12);margin:14px 0 4px}.ea-opbar u{position:absolute;left:0;top:0;bottom:0;border-radius:6px;background:linear-gradient(90deg,#4f9cff,#8fe07a)}.ea-opbar i{position:absolute;top:-4px;bottom:-4px;width:2px;background:rgba(255,255,255,.55)}.ea-opbar i em{position:absolute;bottom:14px;left:50%;transform:translateX(-50%);font-style:normal;font-size:9.5px;white-space:nowrap;opacity:.75}.ea-trd .ea-b{padding:6px 9px;font-size:12px;height:auto;flex:none}
.ea-busy{position:relative;opacity:.72;pointer-events:none}.ea-busy::after{content:'';position:absolute;right:9px;top:50%;width:12px;height:12px;margin-top:-6px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:eaSpin .7s linear infinite}@keyframes eaSpin{to{transform:rotate(360deg)}}
.ea-help{font-size:19px;font-weight:900;color:#ffd23f!important}.ea-adv.wide .ea-who{width:136px;height:182px}.ea-adv.wide .ea-who img{width:136px;bottom:-20px}.ea-adv.wide .ea-bub{max-width:none;flex:1;min-width:0;margin-right:-46px;margin-bottom:118px;z-index:2}.ea-xts{display:flex;gap:7px;margin:2px 0 10px}.ea-xt{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:4px}.ea-xt span{width:100%;height:58px;border-radius:14px;display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(160deg,var(--c),rgba(10,16,40,.55));box-shadow:inset 0 1px 0 rgba(255,255,255,.25)}.ea-xt span svg{width:26px;height:26px}.ea-xt img{max-width:88%;max-height:52px;object-fit:contain;filter:drop-shadow(0 3px 4px rgba(0,0,0,.35))}.ea-xt small{font-size:10.5px;font-weight:900;color:#33406a;text-align:center;line-height:1.2;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ea-adv.big .ea-row{display:flex;gap:8px;align-items:stretch;margin:0}.ea-adv.big .ea-row .ea-b{margin:0}.ea-adv.big .ea-bub p{color:#2a3557;opacity:1}.ea-adv.big .ea-row .ea-b:not(.pri){flex:none;color:#33406a;background:#eef1fb;border-color:#d8deef}.ea-adv.big .ea-row .pri{flex:1}.ea-adv.big{position:relative;left:auto;right:auto;bottom:auto;width:100%;padding:0 0 calc(var(--safe-b,0px) + 6px)}.ea-adv.big .ea-who{width:168px;height:214px}.ea-adv.big .ea-who img{width:168px;bottom:-24px}.ea-adv.big .ea-bub{max-width:calc(100% - 172px);min-width:190px;margin-bottom:96px;padding:12px 14px 13px;font-size:13.5px;font-weight:500}.ea-adv.big .ea-bub h4{margin:0 0 6px;font-size:16px;color:#0f1838}.ea-adv.big .ea-bub p{margin:0 0 10px;line-height:1.75}.ea-adv.big .ea-bub .ea-chip{color:#16203f;background:#e9eeff}.ea-adv.big .ea-dots{display:flex;gap:5px;margin:0 0 10px}.ea-adv.big .ea-dots i{width:7px;height:7px;border-radius:50%;background:#cfd6ea}.ea-adv.big .ea-dots i.on{background:#ffb833}#eaModal.adv-scene{align-items:flex-end;justify-content:flex-end;padding:0;background:linear-gradient(180deg,rgba(3,6,16,.35),rgba(3,6,16,.8))}@keyframes eaAdvUp{from{transform:translateY(70px);opacity:0}to{transform:none;opacity:1}}@keyframes eaBub{from{transform:scale(.55);opacity:0}to{transform:none;opacity:1}}@keyframes eaTalk{from{transform:translateY(0)}to{transform:translateY(-2.5px)}}
.ea-fc .ea-fim{width:54px;height:54px;object-fit:contain;filter:drop-shadow(0 4px 6px rgba(0,0,0,.4))}
.ea-ph .ea-fim{width:88px;height:74px;object-fit:contain;flex:none;margin:-8px -2px -8px -6px;filter:drop-shadow(0 8px 12px rgba(0,0,0,.5))}.ea-fim{max-width:100%}
.ea-in-hd{position:relative;height:156px;background:radial-gradient(110% 95% at 88% 100%,rgba(80,125,255,.5),transparent 62%),radial-gradient(60% 60% at 10% 0%,rgba(255,190,90,.16),transparent 70%),linear-gradient(160deg,#1c2856,#0d1430);overflow:hidden;border-bottom:1px solid rgba(255,255,255,.08)}.ea-in-hd::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,transparent 1px 4px);pointer-events:none}.ea-in-adv{position:absolute;right:-4px;bottom:-46px;height:212px;width:auto;filter:drop-shadow(0 10px 18px rgba(0,0,0,.55));animation:eaAdvIn .6s cubic-bezier(.2,.9,.3,1)}.ea-in-fb{position:absolute;right:16px;bottom:16px;width:96px;height:96px;border-radius:22px;overflow:hidden}.ea-in-tx{position:absolute;left:18px;bottom:16px;right:150px}.ea-in-tx small{display:block;font-size:10.5px;color:#9fb6ff;font-weight:900;letter-spacing:.14em}.ea-in-tx h4{margin:5px 0 0;font-size:19px;line-height:1.35;text-shadow:0 2px 10px rgba(0,0,0,.5)}@keyframes eaAdvIn{from{transform:translateX(26px);opacity:0}to{transform:none;opacity:1}}
.ea-fi{width:46px;height:46px;border-radius:13px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,rgba(61,139,255,.35),rgba(123,77,255,.25));color:#dfe8ff;margin:4px 0}
.ea-fi.f-gov{background:linear-gradient(135deg,#ffcf4a,#ff8a2a);color:#2a1600}.ea-fi.f-camp,.ea-fi.f-arms,.ea-fi.f-tank,.ea-fi.f-airb,.ea-fi.f-yard{background:linear-gradient(135deg,rgba(255,106,90,.45),rgba(200,40,80,.35))}.ea-fi.f-farm,.ea-fi.f-power,.ea-fi.f-mine,.ea-fi.f-ind{background:linear-gradient(135deg,rgba(60,220,150,.4),rgba(20,140,120,.35))}.ea-fi.f-lab{background:linear-gradient(135deg,rgba(120,200,255,.45),rgba(80,90,255,.35))}.ea-fi.f-fort{background:linear-gradient(135deg,rgba(200,200,210,.4),rgba(110,120,140,.35))}
.ea-fc b{font-size:11.5px;line-height:1.2}.ea-fc small{font-size:10px;opacity:.75}.ea-fc .lv{position:absolute;top:5px;left:6px;font-size:10px;font-weight:900;padding:1px 6px;border-radius:7px;background:rgba(0,0,0,.45)}
.ea-fc.lock{opacity:.5}.ea-fc.busy{border-color:rgba(255,207,74,.6)}.ea-fc.hl{border-color:#ffcf4a;box-shadow:0 0 0 2px rgba(255,207,74,.4);animation:eaGlow 1.2s infinite alternate}
@keyframes eaGlow{from{box-shadow:0 0 0 2px rgba(255,207,74,.25)}to{box-shadow:0 0 0 4px rgba(255,207,74,.6),0 0 22px rgba(255,190,60,.45)}}
.ea-ui{width:30px;height:30px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;background:rgba(255,255,255,.08);flex:none}.ea-uim{width:38px;height:38px;object-fit:contain;flex:none}
.ea-cf{width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:900;color:#fff;background:linear-gradient(135deg,#3a4a8a,#1a2246)}.ea-cf.c1{background:linear-gradient(135deg,#d9a520,#7a4a10)}
.ea-cim{width:100%;height:100%;object-fit:cover;object-position:50% 18%;display:block}
.ea-cc{position:relative;border-radius:14px;overflow:hidden;border:2px solid rgba(255,255,255,.12);background:#141b38;aspect-ratio:3/4;color:inherit;font-family:inherit;padding:0}
.ea-cc .nm{position:absolute;left:0;right:0;bottom:0;padding:16px 6px 5px;background:linear-gradient(transparent,rgba(0,0,0,.85));font-size:11px;font-weight:800;text-align:center}.ea-cc .rr{position:absolute;top:5px;left:5px;font-size:10px;font-weight:900;padding:1px 6px;border-radius:6px;background:rgba(0,0,0,.6)}
.ea-cc .st{position:absolute;top:5px;right:5px;font-size:10px;color:#ffcf4a}.ea-cc.none{opacity:.35;filter:grayscale(1)}
/* 出来事・モーダル */
#eaModal{position:absolute;inset:0;z-index:10;display:none;align-items:center;justify-content:center;background:rgba(3,6,16,.72);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);padding:16px}#eaModal.on{display:flex}
.ea-mc{width:min(420px,100%);max-height:calc(100% - 20px);overflow:auto;border-radius:22px;background:linear-gradient(180deg,#151d40,#0c1128);border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 80px rgba(0,0,0,.6);animation:eaPop .45s cubic-bezier(.2,.9,.25,1)}
.ea-ev-img{position:relative;height:170px;background:#223;overflow:hidden}.ea-ev-img img{width:100%;height:100%;object-fit:cover;display:block;animation:eaKen 9s ease-out forwards}
@keyframes eaKen{from{transform:scale(1.12)}to{transform:scale(1)}}
.ea-ev-img .fb{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}.ea-ev-img .tag{position:absolute;left:12px;top:12px;font-size:10.5px;font-weight:900;letter-spacing:.12em;padding:3px 9px;border-radius:999px;background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.2)}
.ea-ev-b{padding:14px 16px 16px}.ea-ev-b h4{margin:0 0 6px;font-size:18px}.ea-ev-b p{margin:0 0 12px;font-size:13.5px;line-height:1.7;opacity:.92;min-height:3em}
.ea-ch{display:block;width:100%;text-align:left;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:inherit;border-radius:14px;padding:10px 12px;margin-top:7px;font-family:inherit;animation:eaUp .35s both}
.ea-ch b{display:block;font-size:14px;margin-bottom:4px}.ea-ch:active{background:rgba(61,139,255,.25)}




.ea-flt{position:absolute;transform:translateX(-50%);font-weight:900;font-size:15px;color:#ffe08a;text-shadow:0 2px 8px rgba(0,0,0,.7);animation:eaFloat 1.6s ease-out forwards;pointer-events:none;white-space:nowrap;z-index:8}
.ea-atag.mini{font-size:9px;padding:0 4px}.ea-alv{display:flex;gap:10px;align-items:center;background:linear-gradient(135deg,rgba(80,160,255,.18),rgba(160,90,255,.12));border:1px solid rgba(140,180,255,.3);border-radius:14px;padding:10px 12px;margin:8px 0}.ea-alv-l{text-align:center;flex:none}.ea-alv-l b{display:block;font-size:24px;font-weight:900;color:#bfe0ff;line-height:1}.ea-alv-l small{font-size:9.5px;opacity:.7}.ea-alv-r{flex:1;min-width:0}.ea-alv-bar{height:9px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden;margin-bottom:4px}.ea-alv-bar u{display:block;height:100%;background:linear-gradient(90deg,#5ab0ff,#b07cff);border-radius:9px;transition:width .6s}.ea-alv-r small{font-size:11px;opacity:.85}.ea-alv-r small b{color:#9fffb0}.ea-abuffs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px}.ea-abuff{border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);border-radius:12px;padding:8px 4px;color:inherit;font:inherit;display:flex;flex-direction:column;align-items:center;gap:1px;text-align:center}.ea-abuff>span{font-size:20px}.ea-abuff b{font-size:12px}.ea-abuff small{font-size:9.5px;opacity:.75;line-height:1.3}.ea-abuff em{font-style:normal;font-size:10px;color:#ffd36a;margin-top:2px}.ea-abuff:disabled{opacity:.55}.ea-abuff.on{opacity:1;border-color:#ffd23f;background:rgba(255,210,63,.14);box-shadow:0 0 14px rgba(255,210,63,.25)}.ea-alog{display:flex;flex-direction:column;gap:4px;max-height:220px;overflow:auto}.ea-alog div{display:flex;gap:7px;align-items:flex-start;font-size:12px;background:rgba(255,255,255,.04);border-radius:9px;padding:5px 8px}.ea-alog p{margin:0;flex:1;line-height:1.45}.ea-alog time{font-size:10px;opacity:.55;flex:none}#eaCM{position:absolute;right:6px;bottom:calc(var(--nav) + 8px);width:min(62vw,270px);z-index:3;display:none;flex-direction:column;gap:3px;pointer-events:none}#eaCM.on{display:flex}#eaUI.pan #eaCM{display:none}.ea-resc{cursor:pointer}.ea-resdot{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px;vertical-align:-1px}.ea-resl{margin:0 0 6px;padding-left:18px;font-size:12.5px;line-height:1.7}.ea-resp{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:9px 11px;margin:8px 0}.ea-resp>b{display:block;font-size:13.5px}.ea-resp>small{display:block;font-size:11px;opacity:.75;margin:2px 0 6px}.ea-resp-n{display:grid;grid-template-columns:1fr 1fr;gap:6px}.ea-resp-n div{background:rgba(0,0,0,.2);border-radius:9px;padding:6px 8px}.ea-resp-n small{display:block;font-size:10.5px;opacity:.7}.ea-resp-n b{font-size:15px;color:#9fffb0}#eaResHL{position:absolute;left:50%;transform:translateX(-50%);top:calc(150px + var(--safe-t,0px));z-index:5;display:flex;gap:2px;background:rgba(8,12,28,.9);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:3px;box-shadow:0 6px 18px rgba(0,0,0,.4)}#eaResHL button{border:0;background:none;color:#fff;font:inherit;font-size:12px;font-weight:800;padding:5px 10px;display:flex;align-items:center;gap:6px}#eaResHL i{width:10px;height:10px;border-radius:50%;display:inline-block}#eaUI.pan #eaResHL,#eaUI.pan #eaAlert{display:none}#eaUI.alarm::after{content:'';position:absolute;inset:0;pointer-events:none;z-index:6;box-shadow:inset 0 0 60px 18px rgba(255,30,30,.55);animation:eaAlarm 1.1s ease-in-out infinite}@keyframes eaAlarm{50%{box-shadow:inset 0 0 30px 6px rgba(255,30,30,.15)}}#eaAlert{position:absolute;left:50%;transform:translateX(-50%);top:calc(150px + var(--safe-t,0px));z-index:7;display:flex;align-items:center;gap:8px;background:linear-gradient(90deg,#b0101a,#ff2d2d,#b0101a);background-size:200% 100%;animation:eaAlBg 1.4s linear infinite;color:#fff;border:0;border-radius:999px;padding:7px 14px;font:inherit;font-size:12.5px;font-weight:900;box-shadow:0 0 0 2px rgba(255,255,255,.25),0 8px 24px rgba(255,0,0,.45);white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis}@keyframes eaAlBg{to{background-position:-200% 0}}#eaAlert b{animation:eaBlink .7s steps(2) infinite}#eaAlert{padding:0!important;gap:0!important}#eaAlert button{border:0;background:none;color:#fff;font:inherit;font-weight:900;padding:7px 12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#eaAlert .al-go{max-width:78vw;font-size:12.5px}#eaAlert .al-x{border-left:1px solid rgba(255,255,255,.35);font-size:13px;padding:7px 12px}.ea-emg .emg-x{position:absolute;top:calc(56px + var(--safe-t,0px));right:14px;width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:18px;z-index:2}@keyframes eaBlink{50%{opacity:.25}}.ea-emg{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;flex-direction:column;background:radial-gradient(circle,rgba(90,0,0,.82),rgba(25,0,0,.95));animation:eaEmgIn .25s ease-out}@keyframes eaEmgIn{from{opacity:0}}.ea-emg::before,.ea-emg::after{content:'';position:absolute;left:0;right:0;height:34px;background:repeating-linear-gradient(-45deg,#ffd000 0 22px,#111 22px 44px);animation:eaStripe 1s linear infinite;opacity:.9}.ea-emg::before{top:calc(10px + var(--safe-t,0px))}.ea-emg::after{bottom:24px}@keyframes eaStripe{to{background-position:62px 0}}.ea-emg .ic{font-size:72px;animation:eaSiren .5s ease-in-out infinite alternate;filter:drop-shadow(0 0 24px #ff2020)}@keyframes eaSiren{to{transform:scale(1.15) rotate(-6deg)}}.ea-emg h2{margin:6px 0 0;font-size:40px;font-weight:900;letter-spacing:.12em;color:#fff;text-shadow:0 0 18px #ff2020,0 4px 0 #600;animation:eaBlink .6s steps(2) 4}.ea-emg p{margin:8px 20px 18px;font-size:15px;font-weight:800;text-align:center;line-height:1.6;color:#ffe0e0}.ea-emg p b{color:#ffd000}.ea-emg .row{display:flex;gap:8px}.ea-emg button{border:0;border-radius:14px;padding:12px 18px;font:inherit;font-weight:900;font-size:15px}.ea-emg .go{background:#ffd000;color:#3a0000;box-shadow:0 0 20px rgba(255,208,0,.6)}.ea-emg .no{background:rgba(255,255,255,.15);color:#fff}.ea-boss{display:flex;gap:12px;align-items:center;background:radial-gradient(circle at 20% 50%,rgba(255,80,60,.25),rgba(0,0,0,.2));border:1px solid rgba(255,120,90,.35);border-radius:14px;padding:10px 12px}.ea-boss-ic{font-size:44px;width:64px;height:64px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(0,0,0,.4);box-shadow:0 0 0 3px #ffd23f,0 0 24px var(--bc);animation:eaSiren 1.4s ease-in-out infinite alternate}.ea-boss-hp{flex:1}.ea-boss-hp div{height:12px;border-radius:12px;background:rgba(0,0,0,.5);overflow:hidden;margin-bottom:4px}.ea-boss-hp u{display:block;height:100%;background:linear-gradient(90deg,#ff3b3b,#ff9a3c)}.ea-boss-hp b{font-size:12.5px}.ea-li.me{border-color:#ffd23f}.ea-boss-ic{overflow:hidden}.ea-boss-ic img{width:120%;height:120%;object-fit:cover}.ea-bossin{background:radial-gradient(circle,rgba(70,20,0,.85),rgba(15,5,0,.95))}.ea-bossin::before,.ea-bossin::after{background:repeating-linear-gradient(-45deg,#ff7a00 0 22px,#1a0800 22px 44px)}.ea-bossin .emb{width:96px;height:96px;object-fit:contain;animation:eaSiren .6s ease-in-out infinite alternate;filter:drop-shadow(0 0 20px #ff5a00)}.ea-bossin .bim{width:min(62vw,240px);aspect-ratio:1;object-fit:contain;margin-top:4px;animation:eaUp .5s .2s both;filter:drop-shadow(0 0 26px rgba(255,120,0,.7))}.ea-bossin h2{color:#ffe0a0;text-shadow:0 0 18px #ff6a00,0 4px 0 #602000}.ea-loot{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.ea-loot span{font-size:10.5px;padding:2px 7px;border-radius:999px;background:rgba(255,207,74,.12);border:1px solid rgba(255,207,74,.3);color:#ffe3a0;white-space:nowrap}.ea-loot.big span{font-size:12px;padding:4px 9px}.ea-lootsum{background:linear-gradient(135deg,rgba(255,190,60,.16),rgba(255,120,60,.08));border:1px solid rgba(255,207,74,.35);border-radius:14px;padding:10px 12px;margin-bottom:10px}.ea-lootsum b{font-size:13.5px}.ea-lootsum small{margin-left:8px;opacity:.75;font-size:11px}.rp-loot{margin-top:10px;padding-top:8px;border-top:1px dashed rgba(255,255,255,.2);animation:eaUp .5s .3s both}.rp-loot b{display:block;font-size:13px;color:#ffd36a;margin-bottom:2px}.win .rp-loot b{color:#5a2600}.win .rp-loot .ea-loot span{background:rgba(60,20,0,.55);border-color:rgba(60,20,0,.3);color:#fff}.win .rp-loot{border-top-color:rgba(60,20,0,.25)}.ea-cmdlog{max-height:34vh;overflow:auto;display:flex;flex-direction:column;gap:6px;margin-bottom:8px}.ea-cmdlog .q{align-self:flex-end;background:linear-gradient(135deg,#3d8bff,#6a5dff);padding:7px 11px;border-radius:14px 14px 4px 14px;font-size:13px;max-width:85%}
.ea-cmdlog .a{display:flex;gap:7px;align-items:flex-start;max-width:92%}.ea-cmdlog .a>div:last-child{white-space:pre-line}.ea-cmdlog .a.think>div:last-child{animation:eaThink 1s ease-in-out infinite;letter-spacing:.2em}@keyframes eaThink{50%{opacity:.35}}.ea-cmdlog .a .ea-advim,.ea-cmdlog .a .ea-adv-fb{width:30px;height:30px;border-radius:9px;flex:none;overflow:hidden;object-fit:cover}.ea-cmdlog .a div{background:rgba(255,255,255,.07);padding:7px 11px;border-radius:4px 14px 14px 14px;font-size:13px;line-height:1.55}
.ea-sugg{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}.ea-sugg::-webkit-scrollbar{display:none}.ea-sugg button{flex:none}
.ea-guide{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ea-gc{border-radius:15px;padding:11px;background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.1);text-align:left;color:inherit;font-family:inherit}
.ea-gc .ea-i{color:#ffcf7a;margin-bottom:6px}.ea-gc b{display:block;font-size:13px;margin-bottom:3px}.ea-gc small{font-size:11px;opacity:.78;line-height:1.5;display:block}
.ea-big{font-size:26px;font-weight:900;letter-spacing:.02em}
.ea-lvc{display:grid;grid-template-columns:repeat(10,1fr);gap:4px}.ea-lvc button{height:32px;border-radius:9px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;font-weight:900;font-family:inherit}.ea-lvc button.on{background:linear-gradient(135deg,#ffcf4a,#ff8a2a);color:#2a1300;border-color:transparent}
#eaPickHint{position:absolute;left:12px;right:12px;top:calc(var(--safe-t,0px) + 112px);z-index:24;display:none;align-items:center;gap:8px;padding:10px 12px;border-radius:14px;background:rgba(14,20,44,.95);border:1px solid rgba(255,210,63,.6);box-shadow:0 8px 24px rgba(0,0,0,.45);animation:popIn .4s cubic-bezier(.2,1.5,.4,1)}
#eaPickHint.on{display:flex}.ea-drop{font-size:11.5px;margin:0 0 6px;padding:6px 9px;border-radius:9px;background:rgba(255,210,63,.12);color:#ffe7a0;line-height:1.6}#eaBoxL{position:fixed;inset:0;z-index:23;touch-action:none;cursor:crosshair;background:rgba(10,16,40,.14)}#eaBoxL .bx{position:fixed;display:none;border:1.5px dashed rgba(255,210,63,.95);background:rgba(255,210,63,.1);border-radius:6px;pointer-events:none}#eaBoxL.drag .bx{display:block}#eaBoxL .bn{position:fixed;transform:translate(10px,-28px);font:700 12px/1 sans-serif;color:#2a1300;background:#ffd23f;padding:4px 7px;border-radius:8px;pointer-events:none}#eaBoxL .bn:empty{display:none}#eaPickHint b{font-size:13.5px;display:block}#eaPickHint small{font-size:11px;opacity:.8;display:block;flex:1}#eaPickHint>b{flex:none}
.ea-sendbar{position:sticky;bottom:-16px;margin:10px -14px -16px;padding:10px 14px calc(12px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(9,13,30,.6),rgba(9,13,30,.98) 30%);display:flex;flex-direction:column;gap:6px}
.ea-sendbar p{margin:0;font-size:12px;opacity:.9}.ea-fc.none{opacity:.75;border-style:dashed}
.ea-cele{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;pointer-events:auto;background:radial-gradient(circle at 50% 46%,color-mix(in srgb,var(--c1) 30%,transparent),rgba(3,6,16,.72) 62%);animation:celeIn .25s ease-out both}
.ea-cele.out{animation:celeOut .38s ease-in both}@keyframes celeIn{from{opacity:0}}@keyframes celeOut{to{opacity:0;transform:scale(1.04)}}
.ea-cele .cr{position:absolute;left:50%;top:46%;width:180vmax;height:180vmax;margin:-90vmax 0 0 -90vmax;background:repeating-conic-gradient(from 0deg,color-mix(in srgb,var(--c1) 38%,transparent) 0 7deg,transparent 7deg 20deg);animation:celeSpin 9s linear infinite;mask:radial-gradient(circle,#000 8%,transparent 46%);-webkit-mask:radial-gradient(circle,#000 8%,transparent 46%)}
@keyframes celeSpin{to{transform:rotate(1turn)}}
.ea-cele .cg{position:absolute;left:50%;top:46%;width:260px;height:260px;margin:-130px 0 0 -130px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--c1) 85%,#fff),transparent 66%);animation:celeFlash .7s ease-out both;opacity:.0}
@keyframes celeFlash{0%{transform:scale(.2);opacity:1}100%{transform:scale(1.6);opacity:0}}
.ea-cele .cp{position:absolute;left:50%;top:46%}.ea-cele .cp i{position:absolute;width:var(--s);height:var(--s);border-radius:50%;background:var(--h);box-shadow:0 0 8px var(--h);animation:celeP 1.3s cubic-bezier(.15,.8,.3,1) var(--t) both}
@keyframes celeP{0%{transform:rotate(var(--a)) translate(0) scale(.4);opacity:1}100%{transform:rotate(var(--a)) translate(var(--d)) scale(1);opacity:0}}
.ea-cele .cn{margin-top:8px;font-weight:900;font-size:13px;color:rgba(255,255,255,.75);letter-spacing:.06em}.ea-cele .cn span{display:inline-block;font-size:34px;color:#fff;font-variant-numeric:tabular-nums;min-width:1.6em;transition:transform .3s cubic-bezier(.3,1.6,.5,1)}.ea-cele .cn i{font-style:normal;margin-left:3px}.ea-cele .cn em{font-style:normal;margin-right:8px}.ea-cele .cn.done span{transform:scale(1.12)}
.ea-mpop{animation:eaMpop .45s cubic-bezier(.3,1.5,.5,1)}@keyframes eaMpop{0%{transform:scale(.96);opacity:.4}100%{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.ea-mpop{animation:none}.ea-cele .cn span{transition:none}}
.ea-cele .cb{position:relative;text-align:center;padding:18px 26px;animation:celeSlam .55s cubic-bezier(.2,1.6,.4,1) .08s both}
@keyframes celeSlam{0%{transform:scale(2.6);opacity:0;filter:blur(6px)}100%{transform:none;opacity:1;filter:none}}
.ea-cele .ci{font-size:54px;line-height:1;filter:drop-shadow(0 4px 14px var(--c2));animation:celeBob 1.6s ease-in-out .6s infinite}
@keyframes celeBob{50%{transform:translateY(-6px) scale(1.06)}}
.ea-cele b{display:block;font-size:30px;font-weight:900;letter-spacing:.04em;margin-top:6px;background:linear-gradient(180deg,#fff,var(--c1) 55%,var(--c2));-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 rgba(0,0,0,.55)) drop-shadow(0 0 18px color-mix(in srgb,var(--c1) 60%,transparent))}
.ea-cele small{display:block;font-size:13px;opacity:.9;margin-top:6px;text-shadow:0 2px 6px #000}
.ea-cele.k-win .cb::before{content:'勝利のしらせ';display:block;font-size:11px;font-weight:800;letter-spacing:.42em;color:#ffd76a;opacity:0;transform:translateY(6px);animation:mileK .5s cubic-bezier(.2,.8,.3,1) .32s forwards}.ea-cele.k-win .cb::after{content:'';display:block;height:2px;margin:10px auto 0;width:170px;background:linear-gradient(90deg,transparent,#ffd76a,#d8432e,#ffd76a,transparent);transform:scaleX(0);animation:mileL .7s cubic-bezier(.2,.8,.3,1) .5s forwards}.ea-cele.k-mile .cb::before{content:'領土の節目';display:block;font-size:11px;font-weight:800;letter-spacing:.42em;color:#ffe7a3;opacity:0;transform:translateY(6px);animation:mileK .5s cubic-bezier(.2,.8,.3,1) .32s forwards}.ea-cele.k-mile .cb::after{content:'';display:block;height:1px;margin:10px auto 0;width:150px;background:linear-gradient(90deg,transparent,#ffe7a3,transparent);transform:scaleX(0);animation:mileL .7s cubic-bezier(.2,.8,.3,1) .5s forwards}@keyframes mileK{to{opacity:1;transform:none}}@keyframes mileL{to{transform:scaleX(1)}}@media (prefers-reduced-motion:reduce){.ea-cele.k-mile .cb::before,.ea-cele.k-mile .cb::after{animation:none;opacity:1;transform:none}.ea-cele.k-win .cb::before,.ea-cele.k-win .cb::after{animation:none;opacity:1;transform:none}}.ea-cele.k-war{background:radial-gradient(circle at 50% 46%,rgba(255,40,40,.35),rgba(20,0,0,.8) 62%)}.ea-cele.k-war b{font-size:34px}
#eaUI.ea-shake{animation:eaShake .55s}@keyframes eaShake{0%,100%{transform:none}15%{transform:translate(-8px,3px)}30%{transform:translate(7px,-3px)}45%{transform:translate(-5px,2px)}60%{transform:translate(4px,-1px)}80%{transform:translate(-2px,0)}}
#eaPops{position:absolute;left:10px;right:10px;top:calc(var(--safe-t,0px) + 118px);z-index:25;display:flex;flex-direction:column;align-items:center;gap:6px;pointer-events:none}
.ea-new{display:inline-block;margin-left:4px;padding:1px 6px;border-radius:5px;background:#ffcf4a;color:#2a1a00;font-size:9.5px;font-weight:900;letter-spacing:.06em;vertical-align:1px}
.ea-mines{position:absolute;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(4,8,20,0);transition:background .3s}
.ea-mines.on{background:rgba(4,8,20,.55)}
.ea-mines .mn-c{width:100%;max-width:360px;padding:20px 18px 14px;border-radius:18px;background:#0f1a33;border:1px solid rgba(160,190,255,.22);box-shadow:0 20px 40px -20px #000;color:#eaf1ff;opacity:0;transform:translateY(16px) scale(.97);transition:opacity .32s,transform .42s cubic-bezier(.2,.8,.2,1)}
.ea-mines.on .mn-c{opacity:1;transform:none}
.ea-mines.out .mn-c{opacity:0;transform:translateY(8px);transition-duration:.22s}
.ea-mines small{font-size:10px;letter-spacing:.22em;opacity:.6}
.ea-mines .mn-c>b{display:block;margin:4px 0 6px;font-size:18px}
.ea-mines p{margin:0 0 12px;font-size:12.5px;line-height:1.65;opacity:.85}
.ea-mines .mn-n{display:grid;gap:8px}
.ea-mines .mn-n button{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:13.5px;text-align:left;opacity:0;transform:translateX(12px);transition:transform .15s}
.ea-mines.on .mn-n button{animation:mnIn .4s cubic-bezier(.2,.8,.2,1) var(--d) both}
.ea-mines .mn-n button:active{transform:scale(.97)}
.ea-mines .mn-n i{width:10px;height:10px;border-radius:3px}
.ea-mines .mn-n span{flex:1}
.ea-mines .mn-n b{font-size:15px;color:#ffd36a}
.ea-mines .mn-x{display:block;margin:10px auto 0;padding:6px 14px;border:0;background:none;color:inherit;opacity:.6;font:inherit;font-size:12px}
@keyframes mnIn{from{opacity:0;transform:translateX(12px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.ea-mines .mn-c,.ea-mines .mn-n button{transition:none;animation:none;opacity:1;transform:none}}
.ea-pop{--pc:#ffd36a;position:relative;overflow:hidden;display:flex;align-items:center;gap:9px;max-width:92%;padding:8px 14px 8px 10px;border-radius:14px;background:linear-gradient(120deg,rgba(14,20,44,.95),rgba(30,26,60,.95));border:1px solid color-mix(in srgb,var(--pc) 70%,transparent);box-shadow:0 8px 24px rgba(0,0,0,.45),0 0 18px color-mix(in srgb,var(--pc) 35%,transparent);animation:popIn .45s cubic-bezier(.2,1.5,.4,1) both}
.ea-pop::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%);transform:translateX(-120%);animation:popShine 1s .3s ease-out both}
.ea-pop.out{animation:popOut .4s ease-in both}@keyframes popIn{from{transform:translateY(-24px) scale(.8);opacity:0}}@keyframes popOut{to{transform:translateY(-14px);opacity:0}}@keyframes popShine{to{transform:translateX(120%)}}
.ea-pop .pi{font-size:24px;filter:drop-shadow(0 0 8px var(--pc))}.ea-pop b{font-size:13.5px;display:block;color:#fff}.ea-pop small{font-size:11px;opacity:.8;display:block}
#eaPanel{transition:transform .42s cubic-bezier(.2,1.25,.3,1)}
#eaPanel.fresh .ea-list>*,#eaPanel.fresh .ea-fgrid>*,#eaPanel.fresh .ea-capgrid>*,#eaPanel.fresh .ea-grid>*{animation:liIn .4s cubic-bezier(.2,1.2,.4,1) both}
#eaPanel.fresh .ea-list>*:nth-child(2),#eaPanel.fresh .ea-fgrid>*:nth-child(2),#eaPanel.fresh .ea-capgrid>*:nth-child(2),#eaPanel.fresh .ea-grid>*:nth-child(2){animation-delay:.04s}
#eaPanel.fresh .ea-list>*:nth-child(3),#eaPanel.fresh .ea-fgrid>*:nth-child(3),#eaPanel.fresh .ea-capgrid>*:nth-child(3),#eaPanel.fresh .ea-grid>*:nth-child(3){animation-delay:.08s}
#eaPanel.fresh .ea-list>*:nth-child(4),#eaPanel.fresh .ea-fgrid>*:nth-child(4),#eaPanel.fresh .ea-capgrid>*:nth-child(4),#eaPanel.fresh .ea-grid>*:nth-child(4){animation-delay:.12s}
#eaPanel.fresh .ea-list>*:nth-child(5),#eaPanel.fresh .ea-fgrid>*:nth-child(5),#eaPanel.fresh .ea-capgrid>*:nth-child(5){animation-delay:.16s}
#eaPanel.fresh .ea-list>*:nth-child(6),#eaPanel.fresh .ea-fgrid>*:nth-child(6),#eaPanel.fresh .ea-capgrid>*:nth-child(6){animation-delay:.2s}
#eaPanel.fresh .ea-list>*:nth-child(n+7),#eaPanel.fresh .ea-fgrid>*:nth-child(n+7),#eaPanel.fresh .ea-capgrid>*:nth-child(n+7){animation-delay:.24s}
@keyframes liIn{from{opacity:0;transform:translateY(14px) scale(.97)}}
.ea-b:active{transform:scale(.94)}.ea-li:active,.ea-capc:active,.ea-cc:active{transform:scale(.97);transition:transform .08s}
.ea-beams{position:absolute;left:50%;top:44%;width:0;height:0;pointer-events:none;z-index:0}.ea-beams i{position:absolute;left:-14px;bottom:0;width:28px;height:70vh;transform-origin:50% 100%;transform:rotate(calc(var(--i) * 51deg)) scaleY(0);background:linear-gradient(0deg,var(--bc),transparent);opacity:.75;filter:blur(2px);animation:beam 1.1s cubic-bezier(.2,.9,.3,1) calc(var(--i) * .05s) forwards}
.ea-beams.r-UR i{--bc:hsl(calc(var(--i)*50),100%,70%)}.ea-beams.r-SSR i{--bc:#ffd36a}.ea-beams.r-SR i{--bc:#c39bff}.ea-beams.r-R i,.ea-beams.r-N i{--bc:#7fc8ff}
@keyframes beam{0%{transform:rotate(calc(var(--i) * 51deg)) scaleY(0)}60%{transform:rotate(calc(var(--i) * 51deg + 20deg)) scaleY(1)}100%{transform:rotate(calc(var(--i) * 51deg + 40deg)) scaleY(.85);opacity:.45}}
.ea-gacha .ea-beams{top:50%}.ea-gacha{isolation:isolate}.ea-gacha>*:not(.ea-beams):not(.ea-gacha-l){position:relative;z-index:1}
.rp-clash{position:relative;height:84px;margin-top:6px;pointer-events:none}.rp-clash .u{position:absolute;top:6px;width:76px;height:76px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.6))}.rp-clash .u img{width:100%;height:100%;object-fit:contain}.rp-clash .u.a{left:4%}.rp-clash .u.d{right:4%;transform:scaleX(-1)}
.rp-clash.go .u.a{animation:chargeA .9s cubic-bezier(.5,0,.3,1)}.rp-clash.go .u.d{animation:chargeD .9s cubic-bezier(.5,0,.3,1)}
@keyframes chargeA{0%{left:4%}45%{left:calc(50% - 70px)}55%{left:calc(50% - 82px)}100%{left:4%}}@keyframes chargeD{0%{right:4%}45%{right:calc(50% - 70px)}55%{right:calc(50% - 82px)}100%{right:4%}}
.rp-clash .bang{position:absolute;left:50%;top:44px;width:10px;height:10px;margin:-5px;border-radius:50%;opacity:0}.rp-clash.go .bang{animation:bang .9s ease-out}
@keyframes bang{0%,40%{opacity:0;transform:scale(.2);box-shadow:0 0 0 0 #fff}48%{opacity:1;transform:scale(1);box-shadow:0 0 40px 30px rgba(255,220,140,.9),0 0 90px 60px rgba(255,120,40,.6)}100%{opacity:0;transform:scale(2.4);box-shadow:0 0 60px 40px rgba(255,120,40,0)}}
.ea-rp.bgimg{background-size:cover;background-position:center}.ea-rp.bgimg::before{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,8,18,.55),rgba(5,8,18,.85));pointer-events:none}.ea-rp>*{position:relative}
.ea-rally{background:linear-gradient(120deg,rgba(255,140,60,.14),rgba(255,255,255,.03));border:1px solid rgba(255,160,90,.35);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:7px}
.ea-rally-h b{font-size:14px;display:block}.ea-rally-h small{font-size:11px;opacity:.8}.ea-rally-a{display:flex;flex-wrap:wrap;gap:4px}
.ea-atag{--ac:#4fa3ff;display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:22px;padding:0 6px;border-radius:7px;font-size:11px;font-weight:900;letter-spacing:.04em;color:#fff;background:var(--ac);box-shadow:0 0 0 1px rgba(255,255,255,.25) inset,0 2px 8px color-mix(in srgb,var(--ac) 50%,transparent);flex:none}
.ea-alli{display:flex;align-items:center;gap:10px;width:100%;padding:11px 12px;margin:0 0 10px;border-radius:15px;border:1px dashed rgba(255,255,255,.25);background:rgba(255,255,255,.04);color:inherit;font-family:inherit;text-align:left}
.ea-alli.on{--ac:#4fa3ff;border:1px solid color-mix(in srgb,var(--ac) 60%,transparent);background:linear-gradient(120deg,color-mix(in srgb,var(--ac) 22%,transparent),rgba(255,255,255,.03))}
.ea-alli .t{flex:1;min-width:0}.ea-alli b{font-size:14px;display:block}.ea-alli small{font-size:11px;opacity:.75;line-height:1.45;display:block}.ea-alli-i{font-size:24px;flex:none}
.ea-alli-h{--ac:#4fa3ff;display:flex;align-items:center;gap:10px;padding:12px;border-radius:15px;background:linear-gradient(120deg,color-mix(in srgb,var(--ac) 28%,transparent),rgba(255,255,255,.03));border:1px solid color-mix(in srgb,var(--ac) 55%,transparent);margin-bottom:8px}
.ea-alli-h>div{flex:1;min-width:0}.ea-alli-h b{font-size:16px;display:block}.ea-alli-h small{font-size:11.5px;opacity:.8}
.ea-colb{width:30px;height:30px;border-radius:50%;border:2px solid rgba(255,255,255,.25);flex:none}.ea-colb.on{border-color:#fff;box-shadow:0 0 0 2px rgba(255,255,255,.4)}
.ea-cc.r-UR{border:2px solid transparent!important;background:linear-gradient(#141b38,#141b38) padding-box,conic-gradient(from var(--ga,0deg),#ff6ad5,#ffd36a,#6affc8,#6ab4ff,#c46aff,#ff6ad5) border-box;animation:urspin 3s linear infinite;box-shadow:0 0 16px rgba(255,120,220,.45)}
@property --ga{syntax:'<angle>';inherits:false;initial-value:0deg}@keyframes urspin{to{--ga:360deg}}
.ea-cc.r-UR .rr{background:linear-gradient(90deg,#ff6ad5,#ffd36a,#6ab4ff);color:#1a0820!important}.ea-cc.r-SSR{box-shadow:0 0 12px rgba(255,207,74,.45)}.ea-cc.r-SSR::after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 40%,rgba(255,240,180,.35) 50%,transparent 60%);background-size:250% 100%;animation:ssrsh 2.8s ease-in-out infinite;pointer-events:none}@keyframes ssrsh{0%{background-position:120% 0}100%{background-position:-120% 0}}
.ea-cc.r-N{border-color:rgba(184,196,214,.5)!important}
.ea-cf.r-UR{background:linear-gradient(135deg,#ff6ad5,#6ab4ff)!important}.ea-cf.r-SSR{background:linear-gradient(135deg,#ffcf4a,#ff8a2a)!important}.ea-cf.r-N{background:linear-gradient(135deg,#7c8798,#4a5262)!important}
.ea-cap{--rc:#9ab;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;width:42px;height:50px;border-radius:10px;flex:none;position:relative;background:radial-gradient(circle at 50% 30%,color-mix(in srgb,var(--rc) 45%,#0b1430),#0b1430 75%);border:1.5px solid var(--rc);box-shadow:0 0 10px color-mix(in srgb,var(--rc) 40%,transparent);overflow:hidden}
.ea-cap i{font-style:normal;font-size:17px;line-height:1}.ea-cap b{font-size:8.5px;line-height:1.1;margin-top:2px;white-space:nowrap;max-width:40px;overflow:hidden}.ea-cap em{position:absolute;top:1px;right:3px;font-style:normal;font-size:7.5px;font-weight:900;color:var(--rc)}
.ea-cap.big{width:96px;height:116px;border-radius:18px}.ea-cap.im img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 20%}.ea-cap.im s{position:absolute;left:2px;bottom:1px;text-decoration:none;font-size:11px;filter:drop-shadow(0 1px 1px #000)}.ea-cap.im em{z-index:1;background:rgba(0,0,0,.55);border-radius:4px;padding:0 3px}.ea-cap.big.im s{font-size:20px;left:5px;bottom:3px}.ea-cap.big i{font-size:42px}.ea-cap.big b{font-size:14px;max-width:90px}.ea-cap.big em{font-size:12px;top:4px;right:7px}
.ea-capg{background:linear-gradient(150deg,rgba(255,207,74,.14),rgba(123,77,255,.12));border:1px solid rgba(255,207,74,.25);border-radius:16px;padding:12px;margin-bottom:6px}.ea-capg-h b{font-size:15px;display:block}.ea-capg-h small{font-size:11px;opacity:.75}.ea-capg p{font-size:11px;opacity:.78;margin:6px 0 0;line-height:1.6}
.ea-capof{font-style:normal;font-size:10.5px;font-weight:600;opacity:.55}.ea-capbar{height:4px;margin:8px 0 2px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden}.ea-capbar u{display:block;height:100%;width:var(--w);background:#7fc4ff;border-radius:3px;transform-origin:left;animation:capBar .7s cubic-bezier(.2,.8,.2,1) both}.ea-capbar.near u{background:#ffcf4a}.ea-capbar.full u{background:#ff9b6b}@keyframes capBar{from{transform:scaleX(0)}to{transform:scaleX(1)}}.ea-wh{margin:10px 0 2px;padding:10px 12px;border-radius:12px;background:rgba(127,196,255,.07);border:1px solid rgba(127,196,255,.18)}.ea-wh-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap}.ea-wh-h b{font-size:13px;display:inline-flex;align-items:center;gap:5px}.ea-wh-h small{font-size:11.5px;opacity:.8}.ea-wh-cap{font-style:normal;font-weight:800;color:#bfe2ff;display:inline-block}.ea-wh-pips{display:flex;gap:4px;margin:8px 0 6px}.ea-wh-pips u{flex:1;height:5px;border-radius:3px;background:rgba(255,255,255,.1)}.ea-wh-pips u.on{background:#7fc4ff}.ea-wh-c{display:block;font-size:11px;opacity:.7;margin-top:4px}.ea-wh.up .ea-wh-pips u.new{transform-origin:left;animation:whPip .55s cubic-bezier(.2,.8,.2,1) both}.ea-wh.up .ea-wh-cap{animation:whCap .5s .25s cubic-bezier(.2,.8,.2,1.2) both}@keyframes whPip{from{transform:scaleX(0);opacity:.3}to{transform:scaleX(1);opacity:1}}@keyframes whCap{from{transform:translateY(6px);opacity:0}to{transform:none;opacity:1}}
.ea-capmax{display:inline-block;margin-left:5px;padding:1px 6px;border-radius:8px;font-style:normal;font-size:10px;font-weight:800;color:#2a1d00;background:#ffcf4a;vertical-align:2px;animation:capIn .4s cubic-bezier(.2,1.2,.4,1) both}
.ea-capnote{display:flex;gap:6px;align-items:flex-start;margin:8px 0 0;padding:8px 10px;border-radius:12px;font-size:12px;line-height:1.6;background:rgba(255,207,74,.1);border:1px solid rgba(255,207,74,.3);color:#ffe7a6}
@keyframes capIn{from{opacity:0;transform:scale(.7)}}
@media (prefers-reduced-motion:reduce){.ea-capmax,.ea-capbar u,.ea-wh-pips u,.ea-wh-cap{animation:none!important}}
.ea-capgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
.ea-capc{--rc:#9ab;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 4px;border-radius:13px;background:rgba(255,255,255,.05);border:1px solid color-mix(in srgb,var(--rc) 55%,transparent);color:inherit;font-family:inherit}.ea-capc.none{opacity:.38;filter:grayscale(.8)}.ea-capc .nm{font-size:10.5px;font-weight:800;text-align:center;line-height:1.25}.ea-capc .sub{font-size:9.5px;color:#ffcf4a;min-height:12px}
.ea-gacha{position:relative;width:min(92vw,420px);padding:18px 14px 14px;border-radius:22px;background:radial-gradient(circle at 50% 0,#2a2f6a,#0b1028 70%);border:1px solid rgba(255,255,255,.14);text-align:center;overflow:hidden}
.ea-gacha.r3{background:radial-gradient(circle at 50% 0,#6a4a10,#140d02 72%);border-color:#ffcf4a}.ea-gacha.r2{background:radial-gradient(circle at 50% 0,#43287a,#0f0824 72%);border-color:#c39bff}
.ea-gacha-l{position:absolute;inset:-40%;background:conic-gradient(from 0deg,transparent,rgba(255,255,255,.12),transparent 30%,rgba(255,255,255,.1),transparent 60%);animation:gspin 6s linear infinite;pointer-events:none}@keyframes gspin{to{transform:rotate(1turn)}}
.ea-gacha h4{position:relative;margin:0 0 12px;font-size:20px;letter-spacing:.04em}.ea-gacha.r3 h4{color:#ffe08a;text-shadow:0 0 18px #ffb300}
.ea-gacha-g{position:relative;display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:12px}.ea-gacha-g.ten{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
.ea-gcard{--rc:#9ab;perspective:600px;opacity:0;animation:gin .55s cubic-bezier(.2,1.4,.4,1) var(--d) forwards}.ea-gcard .in{display:flex;flex-direction:column;align-items:center;gap:3px}.ea-gcard b{font-size:10px;line-height:1.2}.ea-gcard small{font-size:9.5px;color:#ffcf4a;font-weight:800}
@keyframes gin{0%{opacity:0;transform:translateY(16px) rotateY(90deg) scale(.7)}100%{opacity:1;transform:none}}
.ea-li.unread{border-color:rgba(255,207,74,.5);background:rgba(255,207,74,.08)}
#eaNav button.ea-has-report{position:relative}#eaNav button.ea-has-report::after{content:'';position:absolute;top:6px;right:22%;width:9px;height:9px;border-radius:50%;background:#ff4d4d;box-shadow:0 0 0 2px #0b1430}
#eaModal.rp-on{align-items:stretch;justify-content:stretch;padding:0}
.ea-rp{position:relative;width:100%;height:100%;display:flex;flex-direction:column;background:radial-gradient(ellipse at 50% 30%,#2b1b2e,#070a16 70%);padding:calc(env(safe-area-inset-top) + 10px) 12px calc(env(safe-area-inset-bottom) + 12px);overflow:hidden}
.rp-top{display:flex;align-items:center;gap:8px}.rp-top h4{flex:1;margin:0;font-size:18px}.rp-top small{position:absolute;top:calc(env(safe-area-inset-top) + 2px);left:14px;font-size:10.5px;opacity:.65}
.rp-field{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.rp-field.hit{animation:rphit .45s}@keyframes rphit{0%,100%{transform:none}20%{transform:translate(-6px,2px)}40%{transform:translate(6px,-2px)}60%{transform:translate(-3px,1px)}80%{transform:translate(3px,0)}}
.rp-field.hit::after{content:'';position:absolute;inset:-20px;background:radial-gradient(circle,rgba(255,220,140,.55),transparent 60%);animation:rpfl .45s forwards;pointer-events:none}@keyframes rpfl{from{opacity:1}to{opacity:0}}
.rp-vs{position:absolute;left:50%;top:6px;transform:translateX(-50%);z-index:2;font-weight:900;font-size:20px;color:#ffdd57;text-shadow:0 0 14px #ff6a00,0 2px 0 #000}
.rp-side{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:9px;min-width:0;max-height:38vh;overflow:auto}.rp-side.att{border-color:rgba(120,180,255,.45)}.rp-side.def{border-color:rgba(255,120,110,.45)}
.rp-nm{display:flex;align-items:center;gap:6px;margin-bottom:6px}.rp-nm b{font-size:13px;line-height:1.2;overflow:hidden;text-overflow:ellipsis}
.rp-bar{position:relative;height:16px;border-radius:8px;background:rgba(0,0,0,.45);overflow:hidden;margin-bottom:8px}.rp-bar u{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#4fd1ff,#4f7bff);transition:width .7s cubic-bezier(.3,1.2,.4,1)}.rp-side.def .rp-bar u{background:linear-gradient(90deg,#ff8a5a,#ff4d6a)}.rp-bar.low u{background:linear-gradient(90deg,#ff5a5a,#a01a1a)}
.rp-bar span{position:absolute;right:6px;top:0;font-size:11px;font-weight:900;line-height:16px;text-shadow:0 1px 2px #000}
.rp-ar{background:rgba(0,0,0,.25);border-radius:10px;padding:6px 7px;margin-bottom:5px}.rp-ar b{font-size:11.5px;display:block}.rp-ar small{font-size:10px;opacity:.7}.rp-u{display:flex;flex-wrap:wrap;gap:3px;margin-top:3px}.ru{font-size:9.5px;background:rgba(255,255,255,.08);border-radius:6px;padding:1px 5px}.ru b{display:inline;margin-left:2px;font-size:10px}
.rp-caps{display:flex;gap:4px;margin-top:5px}.rp-caps .ea-cap{width:34px;height:40px;border-radius:8px}.rp-caps .ea-cap i{font-size:13px}.rp-caps .ea-cap b{font-size:7px}
.rp-turn{height:46px;display:flex;align-items:center;justify-content:center;gap:6px;margin-top:8px}.rp-turn b{font-size:28px;font-weight:900;letter-spacing:.06em;color:#ffdd57;text-shadow:0 0 18px #ff8a00}.rp-turn small{font-size:13px;opacity:.7}.rp-turn.go{animation:rpturn .7s}@keyframes rpturn{0%{transform:scale(2.2);opacity:0}60%{transform:scale(.95);opacity:1}100%{transform:none}}
.rp-log{flex:1;overflow:hidden;display:flex;flex-direction:column;gap:5px;margin-top:4px}
.rp-ev{font-size:12px;padding:6px 9px;border-radius:10px;animation:rpev .35s;line-height:1.4}.rp-ev b{margin-right:6px}.rp-ev.att{background:rgba(79,123,255,.2);border-left:3px solid #4f9bff}.rp-ev.def{background:rgba(255,77,106,.18);border-left:3px solid #ff5a6a;text-align:right}.rp-ev.def b{float:right;margin:0 0 0 6px}.rp-ev.sum{background:rgba(255,255,255,.06);font-size:11px;opacity:.85}
@keyframes rpev{from{opacity:0;transform:translateY(-8px) scale(.96)}to{opacity:1;transform:none}}
.rp-res{position:absolute;left:12px;right:12px;top:40%;display:none;justify-content:center;z-index:3}.rp-res.on{display:flex}.rp-res>div{text-align:center;padding:16px 22px;border-radius:18px;animation:rpres .6s cubic-bezier(.2,1.5,.4,1);box-shadow:0 10px 40px rgba(0,0,0,.6)}
.rp-res .win{background:linear-gradient(135deg,#ffcf4a,#ff8a2a);color:#2a1300}.rp-res .lose{background:linear-gradient(135deg,#4a5068,#22263a);color:#e8ecff}.rp-res b{display:block;font-size:30px;font-weight:900}.rp-res small{font-size:12px;opacity:.85;line-height:1.6}
@keyframes rpres{from{transform:scale(.4);opacity:0}to{transform:none;opacity:1}}
.rp-btns{justify-content:center}
.ea-li.bk{cursor:pointer}.ea-li.bk input[type=checkbox]{width:20px;height:20px;flex:none;accent-color:#5a8bff}.ea-li.bk.off{opacity:.5}.bk-n{width:58px;height:32px;flex:none;text-align:center;padding:0 4px}
.ea-li.mine{border-color:rgba(255,120,100,.5)}
#eaHome.on{background:linear-gradient(135deg,#ffb347,#ff7a45);border-color:transparent;box-shadow:0 0 0 2px rgba(255,200,120,.35),0 6px 16px rgba(255,140,60,.35)}
.ea-bpwhy{margin-top:6px;display:flex;flex-direction:column;gap:4px}.ea-bpwhy>div{background:rgba(255,190,80,.08);border:1px solid rgba(255,190,80,.22);border-radius:9px;padding:5px 8px}.ea-bpwhy b{display:block;font-size:12px;color:#ffd38a}.ea-bpwhy small{font-size:11px;opacity:.75}.ea-bpnote{display:block;font-size:10.5px;opacity:.6;margin-top:2px}.ea-hm-top{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:0 0 10px}.ea-hm-top>div{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:7px 9px}.ea-hm-top small{display:block;font-size:10.5px;opacity:.7}.ea-hm-top b{font-size:16px}
.ea-hm-top .ea-b{grid-column:1/-1;width:100%}
.ea-fgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ea-fc{background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:9px;display:flex;flex-direction:column;gap:8px}
.ea-fch{display:flex;align-items:center;gap:8px;min-width:0}.ea-fch .ea-fim{width:38px;height:38px;border-radius:10px;object-fit:cover;flex:none}.ea-fch b{font-size:13px;display:block}.ea-fch small{font-size:10.5px;opacity:.75;display:block;line-height:1.35}
.ea-fcb{display:flex;flex-direction:column;gap:5px}.ea-fcb .ea-b{width:100%;height:32px;font-size:11.5px;padding:0 6px}
.ea-li.sm{padding:7px 9px}.ea-qe{font-size:20px;width:30px;text-align:center;flex:none}
.ea-b.sm{height:32px;font-size:12px;padding:0 9px}
`;document.head.appendChild(s)}

/* ---------- 画面の骨組み ---------- */
function build(){if($('eaUI'))return;css();
 for(const file of ['earth-atlas','earth-frontier','earth-summit','earth-comms','earth-polish','earth-orbit','earth-siege','earth-branches','earth-forge']){
    const link=document.createElement('link');link.rel='stylesheet';link.href=file+'.css?v='+(file==='earth-polish'?'9':file==='earth-atlas'?'8':file==='earth-orbit'?'8':file==='earth-forge'?'8':'7');document.head.appendChild(link)
 }
 // 地図の取得中に拡張画面も先読みする。
 const preload=document.createElement('link');preload.rel='modulepreload';preload.href='earth-frontier.js?v=12';document.head.appendChild(preload);
 const u=document.createElement('div');u.id='eaUI';u.innerHTML=
 '<canvas id="eaMap"></canvas><div id="eaGlobeHit"></div>'+
 '<div id="eaTop"><button class="ea-b" id="eaBack" aria-label="もどる">'+ico('back')+'</button><button class="ea-nat" id="eaNat" style="color:inherit;font-family:inherit;text-align:left"></button><button class="ea-pw" id="eaPw" type="button"><small>総合戦力</small><b>0</b></button></div>'+
 '<div id="eaRes"></div><div id="eaTicker"><div></div></div><button id="axBadge" hidden></button><button id="axBody" aria-label="地図の切り替え" hidden></button>'+
 '<div id="eaSide"><button type="button" class="ea-b" id="eaMore" aria-expanded="false" aria-label="地図の操作メニュー"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="4" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="20" cy="12" r="2"/></svg></button><button class="ea-b" id="eaView" aria-label="地球/地図">'+ico('map')+'</button><button class="ea-b" id="eaArmLayer" aria-label="軍のマークを表示" aria-pressed="true">'+ico('sword')+'</button><button class="ea-b" id="eaLayer" aria-label="地図の種類">'+ico('layers')+'</button><button class="ea-b" id="eaHome" aria-label="自国モード">'+ico('home')+'</button><button class="ea-b" id="eaMkt" aria-label="市場">'+ico('shop')+'</button><button class="ea-b" id="eaBell" aria-label="決断">'+ico('bell')+'</button><button class="ea-b" id="eaChat" aria-label="チャット">'+ico('chat')+'</button><button class="ea-b ea-help" id="eaHelp" aria-label="このゲームの説明">？</button></div>'+'<div id="eaCM">'+ico('chat',17)+'<button id="eaCMLog" type="button">全体チャットを開く</button><button id="eaCMClose" type="button" aria-label="地図のチャットを隠す">'+ico('x',16)+'</button></div>'+
 '<div class="ea-legend" id="eaLegend"><span><i style="background:'+XCOL+'"></i>まだ誰も治めていない土地</span><span><i style="background:#c9a58e"></i>CPUの都市国家</span><span><i style="background:#ff5a4e"></i>武装勢力</span></div>'+
 '<div id="eaMis"></div><div id="eaTim"></div>'+
 '<nav id="eaNav"><button data-nv="land">'+ico('flag',21)+'国家</button><button data-nv="army">'+ico('sword',21)+'軍事</button><button data-nv="cmd" class="cmd" aria-label="命令"><span>'+ico('cmd',24,2)+'</span></button><button data-nv="dip">'+ico('dip',21)+'外交</button><button data-nv="world">'+ico('globe',21)+'世界</button></nav>'+
 '<div id="eaHint"></div><div id="eaPanel"></div><div id="eaModal"></div><div id="eaLoad"><div id="eaLoadT" role="status"></div><div class="ea-bar"><u id="eaLoadB" style="width:0"></u></div><div id="eaRecover" hidden><button class="ea-b pri" id="eaRetry">再接続</button><button class="ea-b" id="eaOfficial" hidden>公式に戻る</button></div><button class="ea-b" id="eaLeave">星の一覧に戻る</button></div><button type="button" id="eaReconnect" hidden></button><div id="eaFx"></div>';
 document.body.appendChild(u);
 $('eaRetry').onclick=()=>window.earthEnter();
 $('eaOfficial').onclick=()=>{try{localStorage.removeItem(lastServerKey())}catch(e){}window.earthEnter()};
 $('eaLeave').onclick=()=>warpTo('galaxy');
 $('eaReconnect').onclick=recoverWorld;
 window.addEventListener('online',recoverWorld);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-Math.min(lastPoll,lastMe)>10000)recoverWorld()});
 $('eaBack').onclick=()=>{H(8);if($('eaModal').classList.contains('on')){closeModal();return}if(EA.moveMode){cancelMove();return}if($('eaPanel').classList.contains('on')){closePanel();return}warpTo('galaxy')};
 $('eaView').onclick=()=>{H(6);setMode(EA.mode==='map'?'globe':'map')};
 $('eaMore').onclick=()=>{const btn=$('eaMore');H(5);btn.setAttribute('aria-expanded',btn.getAttribute('aria-expanded')!=='true'?'true':'false')};
 u.addEventListener('pointerdown',ev=>{if(!ev.target.closest('#eaSide')&&$('eaMore').getAttribute('aria-expanded')==='true')$('eaMore').setAttribute('aria-expanded','false')},{passive:true});
 const layer=$('eaArmLayer');
 try{EA.hideArmies=localStorage.getItem('ea_hide_armies')==='1'}catch(_){}
 layer.setAttribute('aria-pressed',String(!EA.hideArmies));
 layer.onclick=()=>{
   H(6);EA.hideArmies=!EA.hideArmies;layer.setAttribute('aria-pressed',String(!EA.hideArmies));
   try{localStorage.setItem('ea_hide_armies',EA.hideArmies?'1':'0')}catch(_){}
   ARMS=[];EA.dirty=true;
   toast(EA.hideArmies?'軍のマークを隠しました。選択中の軍は残ります。':'軍のマークを表示します');
 };
 if(window.ResizeObserver){
   const safe=new ResizeObserver(reserveMapUI);
   for(const id of ['eaSide','eaNav','eaRes','axBadge','axBody','eaTim','eaMis','eaCM'])safe.observe($(id));
   window.addEventListener('resize',reserveMapUI);
 }
 $('eaLayer').onclick=()=>{H(6);EA.pol=!EA.pol;legend();advSay(EA.pol?'政治の地図：国ごとの色で表示します':'地形の地図：山・森・砂漠など、戦いやすさが分かります');EA.dirty=true};
 $('eaHome').onclick=()=>{H(6);toggleHome()};
 $('eaMkt').onclick=()=>{H(6);openLand('mkt')};
 $('eaBell').onclick=()=>{H(6);openEvents()};$('eaChat').onclick=()=>{H(6);openChat()};$('eaHelp').onclick=()=>{H(6);closePanel();explain()};
 try{if(!localStorage.getItem('ea_mkt_hint')){localStorage.setItem('ea_mkt_hint','1');setTimeout(()=>{if(alive())advSay('資源の売り買いは、「その他」の市場からできます')},4000)}}catch(e){}
 $('eaPw').onclick=()=>{H(5);if(alive())nationReport();else if(EA.found?.step===1)provinceSearch();else startFound()};
 $('eaNat').onclick=()=>{H(6);alive()?openLand('home'):startFound()};
 $('eaRes').onclick=e=>{const b=e.target.closest('[data-rk]');if(!b)return;H(5);resInfo(b.dataset.rk)};
 $('eaNav').querySelectorAll('[data-nv]').forEach(b=>b.onclick=()=>{H(7);SFX('tap');const v=b.dataset.nv;if(v==='cmd')return openCmd();if(!alive()&&v!=='world')return startFound();if(v==='land')openLand();else if(v==='army')openArmy();else if(v==='dip')openDip();else openWorld()});
 mapInput();globeInput()}
function loadUI(t,p){const l=$('eaLoad');if(!l)return;if(t==null){l.classList.remove('on');return}
  l.classList.add('on');$('eaRecover').hidden=p!==-1;
  $('eaLoadB').parentElement.hidden=p===-1;
  let saved=0;try{saved=me&&+localStorage.getItem(lastServerKey())}catch(e){}
  $('eaOfficial').hidden=!isPlayerWorld(saved||0);$('eaLoadT').textContent=t;$('eaLoadB').style.width=Math.max(0,p||0)*100+'%'}
function hint(t){const h=$('eaHint');if(!h)return;h.style.display=t?'block':'none';h.textContent=t||''}
let advTy=0,advT=0;function advWho(){return '<div class="ea-who">'+(IMG.advisor?'<img src="'+IMG.advisor+'" alt="" draggable="false">':advImg())+'</div>'}
function advPos(a){const nv=$('eaNav'),pn=$('eaPanel');let b=nv?nv.getBoundingClientRect().height+6:70;if(pn&&pn.classList.contains('on')){const r=pn.getBoundingClientRect();if(r.height>10)b=Math.max(b,innerHeight-r.top-4)}a.classList.toggle('adm',innerHeight-b<340);a.style.setProperty('--advb',Math.max(0,b)+'px')}
function advSay(t,kind,ms){const u=$('eaUI');if(!u)return;let a=$('eaAdv');if(a)a.remove();clearInterval(advTy);a=document.createElement('div');a.id='eaAdv';a.className='ea-adv talk'+(kind==='warn'?' warn':'');a.innerHTML='<div class="ea-bub"><small>参謀 ミナト</small><span></span></div>'+advWho();advPos(a);u.appendChild(a);const pi=setInterval(()=>{if(!a.isConnected){clearInterval(pi);return}advPos(a)},300);const sp=a.querySelector('span'),full=String(t);let n=0;const done=()=>{clearInterval(advTy);sp.textContent=full;a.classList.remove('talk')};advTy=setInterval(()=>{n+=2;sp.textContent=full.slice(0,n);if(n>=full.length)done()},30);const hide=()=>{done();a.classList.add('out');setTimeout(()=>a.remove(),380)};a.querySelector('.ea-bub').onclick=()=>{if(a.classList.contains('talk'))done();else{clearTimeout(advT);hide()}};clearTimeout(advT);advT=setTimeout(hide,ms||Math.max(kind==='warn'?3800:3400,1400+full.length*70));if(kind==='warn')BL(330,.12,.04,'triangle')}
function floatAt(x,y,t,col){const u=$('eaUI');const d=document.createElement('div');d.className='ea-flt';d.style.left=x+'px';d.style.top=y+'px';if(col)d.style.color=col;d.textContent=t;u.appendChild(d);setTimeout(()=>d.remove(),1700)}
function floatProv(id,t,col){const p=P[id];if(EA.mode!=='map'){floatAt(innerWidth/2,innerHeight*.42,t,col);return}const x=wrapX(p.lx),y=(p.ly-V.cy)*V.s+V.h/2;floatAt(x,y-20,t,col)}

/* ---------- 上の表示 ---------- */
let shownMoney=null,moneyAnim=0;
function hud(){const n=$('eaNat');if(!n)return;const m=EA.me;
  // 同じ国情報の再受信で上部の国旗を作り直さない。
  const showNation=html=>{if(n._eaTitle!==html){n.innerHTML=html;n._eaTitle=html}};
  if(alive()){const N=m.n,st=m.st||{};showNation(flagImg(N.flag,30,20)+'<div style="min-width:0"><b>'+esc2(N.full_name)+'</b><small>'+'安定度 '+Math.round(N.stab)+' ・ '+(st.prov||0)+'州<span class="ea-leader"> ・ '+esc2(N.title)+' '+esc2(me&&me.name||'')+'</span></small></div>');
    $('eaPw').querySelector('b').textContent=(st.pw||0).toLocaleString();
    const tgt=+N.money;if(shownMoney==null)shownMoney=tgt;const from=shownMoney;const t0=performance.now();cancelAnimationFrame(moneyAnim);
    // 全資源を毎フレーム作り直さず、変化のある金額だけを更新する。
    const animate=tgt!==from&&!atlasMotion.matches&&!document.hidden&&fms(tgt)!==fms(from);
    if(!animate)shownMoney=tgt;
    resBar();
    if(animate){
      const label=$('eaMoney');
      const step=now=>{
        if(!label?.isConnected||!EA.on)return;
        const k=Math.max(0,Math.min(1,(now-t0)/460));
        shownMoney=k===1?tgt:from+(tgt-from)*(1-(1-k)**3);
        const value=String(fms(shownMoney));
        if(label.textContent!==value)label.textContent=value;
        if(k<1)moneyAnim=requestAnimationFrame(step);
      };
      moneyAnim=requestAnimationFrame(step)
    }
    if(tgt-from>=50&&from>0)floatAt(70,(88+(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-t'))||0)),'+'+fm(tgt-from),'#9ff0c0');
    const ev=(m.events||[]).length;const bl=$('eaBell');bl.innerHTML=ico('bell')+(ev?'<span class="ea-badge">'+ev+'</span>':'');bl.classList.toggle('ring',ev>0);chatBadge()}
  else{showNation('<div><b>まだ国がありません</b><small>ベージュの州に建国しよう</small></div>');$('eaPw').querySelector('b').textContent='—';$('eaRes').innerHTML='';$('eaBell').innerHTML=ico('bell')}
  const pw=$('eaPw');
  pw.firstElementChild.textContent=alive()?'総合戦力':EA.found?.step===1?'建国候補':'新しい国';
  pw.disabled=!me;
  pw.setAttribute('aria-label',alive()?'国の状況と資源の見込み　総合戦力 '+pw.lastElementChild.textContent:EA.found?.step===1?'建国できる州を探す':'建国を始める');
  if(!alive())pw.lastElementChild.textContent=EA.found?.step===1?'州を探す':'建国する';
  $('eaView').setAttribute('aria-label',EA.mode==='map'?'地球儀を開く':'地図を開く');
  $('eaView').innerHTML=ico(EA.mode==='map'?'globe':'map')}
let legT=0;function legend(){const l=$('eaLegend');if(!l)return;l.classList.toggle('on',EA.pol);clearTimeout(legT);legT=setTimeout(()=>l.classList.remove('on'),3200)}
function resBar(){if(!alive())return;const N=EA.me.n,st=EA.me.st||{};const pr=st.prod||{},nd=st.need||{};
  const chip=(k,icon,val,sub,low,col)=>'<button class="ea-rc'+(low?' low':'')+'" data-rk="'+k+'" aria-label="'+esc2((RESN[k]||{money:'国庫',mp:'人的資源',items:'勲章'}[k])+' '+String(val).replace(/<[^>]+>/g,'')+' '+sub)+'"><span style="color:'+(col||'#fff')+'">'+ico(icon,14,2)+'</span>'+val+(sub?'<em>'+sub+'</em>':'')+'</button>';
  const netH=(st.inc_h||0)-(st.up_h||0);let h=chip('money','coin','<span id="eaMoney">'+fms(shownMoney)+'</span>',(netH>=0?'+':'−')+fms(Math.abs(netH))+'/時',N.money<0||(netH<0&&N.money<-netH*6),'#ffd36a')+chip('mp','people',Math.floor(N.mp),'/'+Math.round(st.mpmax||0)+'千人',N.mp<10,'#9fd0ff');
  RES.forEach(k=>{const v=+(N.res||{})[k]||0;const net=(pr[k]||0)-(nd[k]||0);h+=chip(k,k,Math.floor(v),(net>=0?'+':'')+net.toFixed(net%1&&Math.abs(net)<10?1:0)+'/日',net<0&&(v<3||v/(-net)<1),RESC[k])});
  h+=chip('items','ticket',(N.medals|0),'勲章',false,'#ffcf4a');
  const bar=$('eaRes');if(bar.dataset.content===h&&bar.firstChild&&$('eaMoney')?.textContent===String(fms(shownMoney)))return;bar.dataset.content=h;const x=bar.scrollLeft;
  bar.innerHTML=h;if(x)bar.scrollLeft=x}
function resInfo(k){if(!alive())return;const N=EA.me.n,st=EA.me.st||{};
  if(k==='money'){const net=(st.inc_h||0)-(st.up_h||0);return advSay('国庫 '+fm(N.money)+'。税収は1時間に約'+fm(st.inc_h||0)+'、軍の維持費は'+fm(st.up_h||0)+'、差し引き '+(net>=0?'+':'−')+fm(Math.abs(net))+'/時。'+(net<0?(N.money>0?'このままだと約'+Math.max(1,Math.floor(N.money/-net))+'時間で国庫が0になります。':'国庫がマイナスです。')+'部隊を減らすか、税収を増やそう。':'')+'商業地区や領土を増やすとGDPが上がります')}
  if(k==='mp')return advSay('人的資源（兵士になれる人）は '+Math.floor(N.mp)+'千人／上限'+Math.round(st.mpmax)+'千人。1時間に上限の12%回復します。「国」の概要から、お金で補充することもできます（1日300千人まで）。州を増やすか、法律を変えると上限が上がります');
  if(k==='items'){const it=N.items||{};return advSay('勲章 '+(N.medals|0)+'個（10個で指揮官スカウト）。短縮5分×'+(it.sp5|0)+'・30分×'+(it.sp30|0)+'・1時間×'+(it.sp60|0)+'・スカウト券×'+(it.scout|0))}
  if(RESN[k])return resDetail(k);const pr=(st.prod||{})[k]||0,nd=(st.need||{})[k]||0;advSay(RESN[k]+'：1日に +'+pr.toFixed(1)+' つくって −'+nd.toFixed(1)+' 使います。'+(k==='food'?'農場で増やせます':k==='energy'?'発電所や鉱山で増やせます':'資源のある州に鉱山を建てるか、市場で買えます'))}
const ADVN='参謀 ミナト';
/* ---------- ミッション（参謀からの次の一手） ---------- */
function missionCard(){const box=$('eaMis');if(!box)return;const m=EA.me&&EA.me.mission;if(!alive()||!m||EA.found){box.classList.remove('on');return}
  const done=m.prog>=m.n;const pct=Math.min(100,m.prog/m.n*100);
  box.innerHTML='<button class="ea-mis'+(done?' done':'')+'" id="eaMisB">'+advImg()+'<div class="t"><small>'+(done?'達成！ タップで報酬':'次の一手 '+(m.i+1)+'/'+EA.me.mtotal)+'</small><b>'+esc2(m.t)+'</b><div class="ea-bar'+(done?' gold':'')+'"><u style="width:'+pct+'%"></u></div></div></button>';
  box.classList.add('on');$('eaMisB').onclick=()=>{H(8);done?claimMission():missionDetail()}}
const rwText=rw=>{const a=[];if(!rw)return'';if(rw.m)a.push(fm(rw.m));if(rw.medal)a.push('勲章'+rw.medal);const it=rw.item||{};if(it.sp5)a.push('5分短縮×'+it.sp5);if(it.sp30)a.push('30分短縮×'+it.sp30);if(it.sp60)a.push('1時間短縮×'+it.sp60);if(it.scout)a.push('スカウト券×'+it.scout);return a.join('・')};
function missionDetail(){const m=EA.me.mission;
  panel('mis','<div class="ea-ph"><span style="width:52px;height:52px;border-radius:14px;overflow:hidden;flex:none;display:block">'+advImg()+'</span><h3>'+esc2(m.t)+'<small>'+ADVN+'より ・ 報酬：'+esc2(rwText(m.rw))+'</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>'+
    '<p style="font-size:13.5px;line-height:1.75;margin:4px 0 10px">'+esc2(m.d)+'</p><div class="ea-bar"><u style="width:'+Math.min(100,m.prog/m.n*100)+'%"></u></div><div style="font-size:11.5px;opacity:.75;margin-top:4px">'+Math.min(m.prog,m.n).toLocaleString()+' ／ '+(+m.n).toLocaleString()+'</div>'+
    '<div class="ea-row"><button class="ea-b pri big shine" id="eaGuide">'+ico('hand')+'やり方を教えて</button></div><div class="ea-row"><button class="ea-b" id="eaCan">'+ico('book')+'できることを全部見る</button></div>');
  $('eaGuide').onclick=()=>{closePanel();guide(m.g)};$('eaCan').onclick=()=>openWorld('guide')}
let claimBusy=null;
async function claimMission(){
  const scope=generation;
  if(claimBusy===scope)return;
  claimBusy=scope;
  try{const r=await rpc('geo_mission_claim');if(r&&r.ok){SFX('win');confettiS(70);advSay('お見事です！ 報酬：'+rwText(r.rw)+(r.next?' ／ 次は「'+r.next.t+'」です':''));await refreshMe()}}finally{if(claimBusy===scope)claimBusy=null}}
const confettiS=n=>{if(atlasMotion.matches)return;try{confetti&&confetti(n)}catch(e){}};

/* ---------- タイマー（工事・生産・研究・開拓） ---------- */
function timerList(){const m=EA.me;if(!m||!alive())return[];const out=[];
  (m.bq||[]).forEach(q=>out.push({kind:'bq',id:q.id,ic:q.k,t:FACN[q.k]+' Lv'+q.lvl,s:q.started,d:q.done,prov:q.prov}));
  (m.tq||[]).forEach(q=>out.push({kind:'tq',id:q.id,ic:q.unit,t:UNIT[q.unit]+'×'+q.n,s:q.started,d:q.done,prov:q.prov}));
  if(m.n.research)out.push({kind:'rs',id:0,ic:'tech',t:TECH[m.n.research.k][0]+' Lv'+m.n.research.lv,s:m.n.research.started,d:m.n.research.done});
  (m.claims||[]).forEach(c=>out.push({kind:'cl',id:c.prov,ic:'flag',t:(c.arr&&srvNow()<new Date(c.arr).getTime()?'開拓団 移動中 ':'開拓 ')+P[c.prov].name,s:c.at,d:c.done,prov:c.prov}));
  return out.sort((a,b)=>new Date(a.d)-new Date(b.d))}
function timersDock(){const box=$('eaTim');if(!box)return;const L=timerList();if(EA.found){box.innerHTML='';return}
  const expanded=box.dataset.expanded==='true'&&L.length>1,limit=expanded?4:1;
  box.innerHTML=L.slice(0,limit).map((t,i)=>'<button class="ea-tm" data-ti="'+i+'">'+ico(t.ic,15)+'<div><b>'+esc2(t.t)+'</b><small data-tl="'+i+'"></small></div><i class="pg" data-tp="'+i+'"></i></button>').join('')+(L.length>1?'<button class="ea-tm" data-fold aria-expanded="'+expanded+'">'+ico('clock',15)+(expanded?'閉じる':'ほか '+(L.length-1)+'件')+'</button>':'')+(expanded&&L.length>4?'<button class="ea-tm" data-more>工事一覧</button>':'');
  const fold=box.querySelector('[data-fold]');
  if(fold)fold.onclick=()=>{box.dataset.expanded=String(!expanded);timersDock()};
  box.querySelectorAll('[data-ti]').forEach(b=>b.onclick=()=>{H(6);timerAct(L[+b.dataset.ti])});const mo=box.querySelector('[data-more]');if(mo)mo.onclick=()=>openLand('build');

  EA.timers=L;tickUI()}
// 空いている工事枠・研究をお知らせ（放置で時間をむだにしないように）
function idleH(){try{const m=EA.me;if(!m||!m.n||!alive())return'';let h='';
  const free=bslots()-(m.bq||[]).length;if(free>0&&!(m.bplan&&m.bplan.length))h+='<button class="ea-tm idle" data-idle="build">'+ico('gov',15)+'<div><b>工事枠 あき'+free+'</b><small>タップで建てる</small></div></button>';
  if(!m.n.research&&maxFac('lab')>0)h+='<button class="ea-tm idle" data-idle="tech">'+ico('tech',15)+'<div><b>研究 お休み中</b><small>タップで研究</small></div></button>';
  return h}catch(e){return''}}
let pokeAt=0;
function tickUI(){if(!ready)return;frontier?.tick();const L=EA.timers||[];let due=false;
  L.forEach((t,i)=>{const left=secLeft(t.d),tot=Math.max(1,(new Date(t.d)-new Date(t.s))/1000);const el=document.querySelector('[data-tl="'+i+'"]'),pg=document.querySelector('[data-tp="'+i+'"]');
    const text=left<=0?'完了！':left<=60?'無料で完了':ftime(left);if(el&&el.textContent!==text)el.textContent=text;if(pg){const width=Math.max(0,Math.min(100,Math.round((1-left/tot)*100)))+'%';if(pg.style.width!==width)pg.style.width=width}const b=el&&el.closest('.ea-tm');if(b)b.classList.toggle('free',left<=60);if(left<=0)due=true});
  $('eaUI').querySelectorAll('[data-cd]').forEach(el=>{const left=secLeft(el.dataset.cd),txt=left<=0?'まもなく':ftime(left);if(el.textContent!==txt)el.textContent=txt;if(left<=0)due=true});
  if(due&&!waitingWorld&&!waitingNation&&Date.now()-pokeAt>3500){
    const scope=generation;pokeAt=Date.now();
    rpc('geo_poke',{},true).then(()=>{if(scope===generation&&EA.on&&!waitingWorld&&!waitingNation)refreshAll()})
  }}
const spendingTimers=new Set();
async function spendTimer(t,item){
  const k=generation+'-'+t.kind+'-'+t.id;
  if(spendingTimers.has(k)||!EA.timers.some(x=>x.kind===t.kind&&x.id===t.id&&x.d===t.d))return;
  spendingTimers.add(k);
  try{
    const r=await rpc('geo_speed',{p_kind:t.kind,p_id:t.id,p_item:item});
    if(r&&r.ok){
      if(EA.panelKey==='tm'&&$('eaPanel').dataset.timer===k)closePanel();
      SFX(item&&!r.done?'open':'win');H(10);await refreshAll()
    }
  }finally{spendingTimers.delete(k)}
}
async function timerAct(t){const left=secLeft(t.d);
  if(left<=60)return spendTimer(t,null);
  const it=EA.me.n.items||{};const opts=[['sp5','5分短縮',300],['sp30','30分短縮',1800],['sp60','1時間短縮',3600]].filter(o=>it[o[0]]>0);
  panel('tm','<div class="ea-ph"><span class="ea-ui">'+ico(t.ic)+'</span><h3>'+esc2(t.t)+'<small>のこり <span data-cd="'+t.d+'">'+ftime(left)+'</span>'+(t.prov!=null?' ・ '+esc2(P[t.prov].name):'')+'</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>'+
    '<p style="font-size:12.5px;opacity:.85;margin:4px 0 8px">残り1分を切ると無料で完了できます。短縮アイテムはミッションやデイリーでもらえます。</p>'+
    (opts.length?'<div class="ea-list">'+opts.map(o=>'<button class="ea-li" data-sp="'+o[0]+'"><span class="ea-ui" style="color:#ffcf4a">'+ico('bolt')+'</span><div class="t"><b>'+o[1]+'</b><small>のこり '+(it[o[0]])+'個</small></div>'+ico('up',16)+'</button>').join('')+'</div>':'<div class="ea-chip">短縮アイテムがありません</div>')+
    (t.prov!=null?'<div class="ea-row"><button class="ea-b" id="eaGoP">'+ico('pin')+'場所を見る</button></div>':''));
  $('eaPanel').dataset.timer=generation+'-'+t.kind+'-'+t.id;
  document.querySelectorAll('#eaPanel [data-sp]').forEach(b=>b.onclick=async()=>{
    const remaining=secLeft(t.d),choice=opts.find(o=>o[0]===b.dataset.sp);
    if(remaining>60&&choice[2]>remaining&&!await confirmEa('短縮時間が余ります',t.t+'の残りは'+ftime(remaining)+'です。余った時間は戻りません。',choice[1]+'を使う',true))return;
    if(b.isConnected&&EA.panelKey==='tm')await spendTimer(t,secLeft(t.d)<=60?null:choice[0])
  });
  const g=$('eaGoP');if(g)g.onclick=()=>{const p=P[t.prov];setMode('map');flyTo(p.lon,p.lat,3);selectProv(t.prov)}}
// 完了などの変化を見つけて演出する
function q0(a){return a[0]}
function diffMe(a,b){if(!a||!b||!a.n||!b.n||!b.n.alive)return;
  const done=(a.bq||[]).filter(q=>!(b.bq||[]).some(x=>x.id===q.id));if(done.length){SFX('win');const t0=performance.now();done.forEach((q,i)=>{floatProv(q.prov,FACN[q.k]+' Lv'+q.lvl+'！','#ffe08a');try{EA.fx.push({k:'cap',id:q.prov,t0:t0+i*160,dur:900})}catch(e){}});
    try{if(done.length===1){const q=done[0];advSay(FACN[q.k]+'がLv'+q.lvl+'になりました！');if(q.lvl>1&&q.lvl%5===0)celebrate('build',FACN[q.k]+' 完成！',((P[q.prov]||{}).name||'')+' ・ 大きな節目',FACEMO[q.k]||'🏗',[q.lvl-1,q.lvl,'','Lv']);else popNote(FACEMO[q.k]||'🏗',FACN[q.k]+' Lv'+q.lvl+' 完成！',(P[q.prov]||{}).name||'','#ffd36a')}
      else{advSay('工事が'+done.length+'件完成しました！（'+done.slice(0,3).map(q=>FACN[q.k]+' Lv'+q.lvl).join('・')+(done.length>3?' ほか':'')+'）');popNote('🏗','工事が '+done.length+'件 完成！',done.slice(0,2).map(q=>FACN[q.k]+' Lv'+q.lvl).join('・')+(done.length>2?' ほか':''),'#ffd36a')}}catch(e){}}
  const td=(a.tq||[]).filter(q=>!(b.tq||[]).some(x=>x.id===q.id));if(td.length){BL(880,.1,.04);td.forEach(q=>floatProv(q.prov,UNIT[q.unit]+'×'+q.n+' 完成！','#9fd0ff'));try{if(td.length===1)popNote('⚔',UNITF[q0(td).unit]+'×'+q0(td).n+' 完成！',(P[q0(td).prov]||{}).name||'','#9fd0ff');else popNote('⚔','部隊が '+td.length+'件 完成！',td.slice(0,2).map(q=>UNITF[q.unit]+'×'+q.n).join('・')+(td.length>2?' ほか':''),'#9fd0ff')}catch(e){}}
  try{const nl=(b.lands||[]).filter(l=>!(a.lands||[]).some(x=>x.id===l.id));if(nl.length){const t0=performance.now();nl.slice(0,12).forEach((l,i)=>{if(P[l.id])EA.fx.push({k:'claim',id:l.id,t0:t0+i*140,dur:1400})});EA.dirty=true;celebrate(nl.length>1?'capture':'claim',nl.length>1?nl.length+'州を手に入れた！':((P[nl[0].id]||{}).name||'')+' を手に入れた！','領土が広がりました','🚩',[(a.lands||[]).length,(b.lands||[]).length,'州','領土']);landMile((a.lands||[]).length,(b.lands||[]).length)}}catch(e){}
  if(a.n.research&&!b.n.research){SFX('win');advSay(TECH[a.n.research.k][0]+'の研究が完了しました（Lv'+a.n.research.lv+'）');try{celebrate('research','研究完了！',TECH[a.n.research.k][0]+' Lv'+a.n.research.lv,'🔬')}catch(e){}}
  const ne=(b.events||[]).filter(e=>!(a.events||[]).some(x=>x.id===e.id));if(ne.length){BL(660,.12,.05);setTimeout(()=>BL(990,.14,.05),120);advSay('閣下、新しい出来事です：「'+ne[0].data.t+'」 右上のベルから決断を',null,4200)}
  if(b.mission&&a.mission&&b.mission.i===a.mission.i&&b.mission.prog>=b.mission.n&&a.mission.prog<a.mission.n){BL(784,.12,.05);setTimeout(()=>BL(1046,.16,.05),110);advSay('ミッション達成！ 左下のカードをタップして報酬を受け取りましょう')}}
/* ---------- 旗 ---------- */
const FLAGC={};
function flagDraw(g,f,w,h){f=f||{};const c=f.c||['#e63946','#ffffff','#1d3557'];const p=f.p||'h3';g.save();g.fillStyle=c[0];g.fillRect(0,0,w,h);
  if(p==='h3'){g.fillStyle=c[1];g.fillRect(0,h/3,w,h/3);g.fillStyle=c[2];g.fillRect(0,h*2/3,w,h/3)}
  else if(p==='v3'){g.fillStyle=c[1];g.fillRect(w/3,0,w/3,h);g.fillStyle=c[2];g.fillRect(w*2/3,0,w/3,h)}
  else if(p==='h2'){g.fillStyle=c[1];g.fillRect(0,h/2,w,h/2)}
  else if(p==='cross'){g.fillStyle=c[1];g.fillRect(w*.28,0,w*.16,h);g.fillRect(0,h*.42,w,h*.16)}
  else if(p==='diag'){g.fillStyle=c[1];g.beginPath();g.moveTo(w,0);g.lineTo(w,h);g.lineTo(0,h);g.fill();g.strokeStyle=c[2];g.lineWidth=h*.14;g.beginPath();g.moveTo(0,h);g.lineTo(w,0);g.stroke()}
  else if(p==='tri'){g.fillStyle=c[1];g.fillRect(0,h/2,w,h/2);g.fillStyle=c[2];g.beginPath();g.moveTo(0,0);g.lineTo(w*.42,h/2);g.lineTo(0,h);g.fill()}
  else if(p==='border'){g.fillStyle=c[1];g.fillRect(w*.1,h*.14,w*.8,h*.72)}
  const e=f.e||'none',ex=p==='tri'?w*.16:p==='cross'?w*.36:w/2,ey=h/2,er=h*.22;
  if(e!=='none'){g.fillStyle=f.ec||'#ffd23f';if(e==='circle'){g.beginPath();g.arc(ex,ey,er,0,7);g.fill()}
    else if(e==='star'){g.beginPath();for(let i=0;i<10;i++){const r=i%2?er*.45:er,a=-Math.PI/2+i*Math.PI/5;g.lineTo(ex+Math.cos(a)*r,ey+Math.sin(a)*r)}g.fill()}
    else if(e==='moon'){g.beginPath();g.arc(ex,ey,er,0,7);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.arc(ex+er*.45,ey-er*.1,er*.85,0,7);g.fill();g.globalCompositeOperation='source-over'}
    else if(e==='sun'){g.beginPath();g.arc(ex,ey,er*.6,0,7);g.fill();g.strokeStyle=f.ec||'#ffd23f';g.lineWidth=Math.max(1,h*.04);for(let i=0;i<12;i++){const a=i*Math.PI/6;g.beginPath();g.moveTo(ex+Math.cos(a)*er*.8,ey+Math.sin(a)*er*.8);g.lineTo(ex+Math.cos(a)*er*1.25,ey+Math.sin(a)*er*1.25);g.stroke()}}
    else if(e==='dia'){g.beginPath();g.moveTo(ex,ey-er);g.lineTo(ex+er*.8,ey);g.lineTo(ex,ey+er);g.lineTo(ex-er*.8,ey);g.fill()}}
  g.restore()}
function flagURL(f,w,h){const k=JSON.stringify(f||{})+w+'x'+h;if(FLAGC[k])return FLAGC[k];const cv=document.createElement('canvas');cv.width=w*2;cv.height=h*2;const g=cv.getContext('2d');g.scale(2,2);flagDraw(g,f,w,h);return FLAGC[k]=cv.toDataURL()}
const flagImg=(f,w,h)=>'<img class="ea-flag" src="'+flagURL(f,w,h)+'" width="'+w+'" height="'+h+'" alt="">';
const FLAGIMG={};function flagBitmap(f){const k=JSON.stringify(f||{});if(FLAGIMG[k])return FLAGIMG[k];const im=new Image();im.onload=()=>{EA.dirty=true};im.src=flagURL(f,30,20);FLAGIMG[k]=im;return im}
const keyBadge=(k,w,h)=>{w=w||22;h=h||15;if(k.startsWith('u:')){const n=(EA.nat||{})[k];return n?flagImg(n.flag,w,h):''}return '<span class="ea-dot" style="background:'+keyColor(k)+';width:'+(h)+'px;height:'+(h)+'px"></span>'};

/* ---------- 2D 地図 ---------- */
const V={cx:S*0.82,cy:S*0.4,s:0.6,w:0,h:0,dpr:1};EA.P=P;EA.V=V;let mctx=null,hit=null,ovDirty=true;
// ボタンの下に国名や部隊を置かない。DOMの位置はサイズ変更時のみ測る。
let mapObstacles=[];
function reserveMapUI(){
 const side=$('eaSide');if(!side||!EA.on)return;
 const blocks=[];
 for(const id of ['eaNav','eaRes','eaSide','axBadge','axBody','eaTim','eaMis','eaCM']){
   const r=$(id)?.getBoundingClientRect();
   if(!r?.width||!r.height)continue;
   blocks.push([r.left-3,id==='eaRes'?0:r.top-3,r.right+3,r.bottom+3])
 }
 if(mapObstacles.length===blocks.length&&blocks.every((b,i)=>b.every((v,j)=>mapObstacles[i][j]===v)))return;
 mapObstacles=blocks;EA.dirty=true;
}
function mapResize(){
  const c=$('eaMap');if(!c)return;
  V.w=innerWidth;V.h=innerHeight;clampV();
  // スマホの実画素を活かし、大画面・低メモリ端末では総画素数で制限する。
  const pixels=navigator.deviceMemory&&navigator.deviceMemory<=4?1850000:2800000;
  V.dpr=Math.min(3.5,Math.max(2,window.devicePixelRatio||1),Math.max(1,Math.sqrt(pixels/Math.max(1,V.w*V.h))));
  const w=Math.round(V.w*V.dpr),h=Math.round(V.h*V.dpr);
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}
  mctx=c.getContext('2d',{alpha:false});mctx.imageSmoothingQuality='high';ARMS=[];BOSSES=[];EA.dirty=true
}
function s2w(x,y){return [(x-V.w/2)/V.s+V.cx,(y-V.h/2)/V.s+V.cy]}
const mapEdge=merc(0,84)[1];
function clampV(){
  // 緯度の上限まで画面を地図で覆い、経度は一周分まで表示する。
  const minS=Math.max(V.w/S,V.h/(S-2*mapEdge));
  V.s=Math.max(minS,Math.min(60,V.s));
  const edge=mapEdge+V.h/(2*V.s);
  V.cy=Math.max(edge,Math.min(S-edge,V.cy));
  if(V.cx<0||V.cx>=S)V.cx=(V.cx%S+S)%S
}
function mapDx(dx){return dx-S*Math.round(dx/S)}
function wrapX(x){return V.w/2+mapDx(x-V.cx)*V.s}
const sy=y=>(y-V.cy)*V.s+V.h/2;
let viewBB=[0,0,0,0];
// 地球儀と地図で共通の「動きを減らす」設定。地形・緯経線は既存の地図キャッシュに焼く。
const systemMotion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
const atlasMotion={get matches(){return systemMotion.matches||document.body.classList.contains('no-motion')}};
const atlasBorders=[],atlasCache=new Map();
function atlasPaths(){
  // ページの粗い区画ごとに最大3件。日付変更線をまたぐ場合でも左右の描画を再利用できる。
  const cell=V.s>=1?64:192;
  const [x0,y0,x1,y1]=viewBB.map((v,i)=>(i<2?Math.floor((v-4/V.s)/cell):Math.ceil((v+4/V.s)/cell))*cell);
  const key=[x0,y0,x1,y1,EA.pol].join(',');
  if(atlasCache.has(key))return atlasCache.get(key);
  // 大きすぎる複合パスの塗りつぶしを避け、州ごとに分ける。
  const a={coast:new Path2D(),borderC:new Path2D(),borderP:new Path2D(),land:[],terr:{}};
  if(!EA.pol)for(const t of TER)a.terr[t]=new Path2D();
  for(const p of P){
    const b=p.bb;if(b[2]<x0||b[0]>x1||b[3]<y0||b[1]>y1)continue;
    a.land.push(p);
    if(!EA.pol)a.terr[p.terr].addPath(p.path);
    const e=atlasBorders[p.id];if(e)for(const k in e)a[k].addPath(e[k])
  }
  if(atlasCache.size>=3)atlasCache.delete(atlasCache.keys().next().value);
  atlasCache.set(key,a);return a
}
function atlasSea(g,pad){
  const sea=g.createRadialGradient(V.w*.37,V.h*.44,0,V.w*.4,V.h*.46,Math.hypot(V.w,V.h)*.69);
  sea.addColorStop(0,'#154359');sea.addColorStop(.54,'#0b2b42');sea.addColorStop(1,'#071727');
  g.fillStyle=sea;g.fillRect(-pad,-pad,V.w+2*pad,V.h+2*pad);
}
// 5度ごとの同じ緯線・経線を全倍率で使う。日付変更線は西側の一回だけ。
const atlasMeridians=Array.from({length:72},(_,i)=>i*S/72);
const atlasParallels=Array.from({length:33},(_,i)=>merc(0,80-i*5)[1]);
function atlasGrid(g,s,paths){
  const [left,top,right,bottom]=viewBB;
  const xs=atlasMeridians.filter(x=>x>=left-1/s&&x<=right+1/s);
  const ys=atlasParallels.filter(y=>y>=top-1/s&&y<=bottom+1/s);
  g.beginPath();
  for(const x of xs){g.moveTo(x,top);g.lineTo(x,bottom)}
  for(const y of ys){g.moveTo(0,y);g.lineTo(S,y)}
  g.lineWidth=.8/s;g.strokeStyle='rgba(162,211,224,.092)';g.stroke();
  if(paths)atlasCoast(g,s,paths);
}
function atlasCoast(g,s,paths){
  // 大陸棚と海岸を二段の線で描き、海と州の境をはっきりさせる。
  g.lineJoin='round';
  if(s>=1){g.lineWidth=12/s;g.strokeStyle='rgba(61,162,181,.12)';g.stroke(paths.coast)}
  g.lineWidth=5/s;g.strokeStyle='rgba(92,189,193,.27)';g.stroke(paths.coast);
}
// 地球儀の昼画像を縮小せず、緯度補正を一度だけ行う。陸地の塗りとして再利用する。
let reliefPattern=null;
function atlasRelief(g,paths){
  if(!reliefPattern){
    const img=GL.mat?.uniforms.uDay.value.image;
    if(!img?.complete||!img.naturalWidth||!window.CanvasPattern?.prototype.setTransform||!window.DOMMatrix)return;
    const cv=document.createElement('canvas'),n=Math.min(2048,img.naturalWidth);
    cv.width=cv.height=n;
    const t=cv.getContext('2d'),row=y=>(90-unmerc(0,S*y/n)[1])*img.naturalHeight/180;
    let prev=row(0);
    for(let y=0;y<n;y+=8){
      const end=Math.min(n,y+8),next=row(end);
      t.drawImage(img,0,prev,img.naturalWidth,next-prev,0,y,n,end-y);
      prev=next;
    }
    const pattern=g.createPattern(cv,'no-repeat');
    if(!pattern?.setTransform)return;
    pattern.setTransform(new DOMMatrix().scale(S/n));reliefPattern=pattern;
  }
  g.fillStyle=reliefPattern;g.globalAlpha=.42*Math.max(.57,Math.min(1,8/V.s));
  if(paths.overview){
    g.globalCompositeOperation='source-atop';g.fillRect(0,0,S,S);g.globalCompositeOperation='source-over';
  }else for(const p of paths.land)g.fill(p.path);
  g.globalAlpha=1;
}
function atlasResources(g,s,vis){
  const k=EA.resHL,ri=RES.indexOf(k),col=RESC[k];if(ri<0)return;
  g.fillStyle='rgba(4,18,28,.32)';g.fillRect(0,0,S,S);
  for(const p of P){
    if(!p.res||!vis(p))continue;const v=+p.res[ri]||0;if(v<=.05||(k==='food'&&v<1))continue;
    g.globalAlpha=Math.min(.76,.23+v*.18);g.fillStyle=col;g.fill(p.path);g.globalAlpha=1;
    g.strokeStyle='rgba(7,21,36,.65)';g.lineWidth=3.4/s;g.stroke(p.path);
    g.strokeStyle=col;g.lineWidth=1.7/s;g.stroke(p.path)
  }
}
// 地形は静止時に高精細で保持。連続移動で画面がはみ出す時だけ、
// 余白の広い作業用の地図に切り替える。指の移動に追従する座標は常に実寸。
let atlasTravel=null,atlasWide=null;
function atlasPlacement(c,view,w,h){
  const s=V.s*V.dpr,scale=s/view.pixelScale;
  let delta=view.cx-V.cx;
  if(Math.abs(delta)>S/2)delta-=Math.sign(delta)*S;
  const dx=w/2+delta*s-c.width*scale/2;
  const dy=h/2+(view.cy-V.cy)*s-c.height*scale/2;
  if(scale>view.maxScale||dx>.001||dy>.001||dx+c.width*scale<w-.001||dy+c.height*scale<h-.001)return null;
  return {c,dx,dy,scale};
}
function atlasBackdrop(g,mk){
  const stamp=performance.now(),w=mctx.canvas.width,h=mctx.canvas.height;
  if(!w||!h)return;
  const padPx=Math.round(54*V.dpr),key=[V.w,V.h,V.dpr,EA.pol,EA.resHL,mk,EA.home,EA.wid].join('|');
  if(EA.baseDirty){
    EA.baseDirty=false;EA.baseView=null;
    if(atlasTravel)atlasTravel.key=null;
  }
  const b=EA.baseView,prev=EA.viewAt;
  // 軍の移動だけで地形を作り直さない。塗り分けが変わった場合だけキャッシュを更新。
  if(b&&b.key===key&&EA.baseW!==EA.world&&b.land===atlasStamp()){
    EA.baseW=EA.world;
    if(atlasTravel?.land===b.land)atlasTravel.world=EA.world;
  }
  const moved=prev&&(prev.cx!==V.cx||prev.cy!==V.cy||prev.s!==V.s);
  if(moved)EA.mapFinish=stamp+72;
  EA.viewAt={cx:V.cx,cy:V.cy,s:V.s};
  const busy=b&&b.key===key&&stamp<EA.mapFinish;
  let place;
  if(b&&b.key===key&&EA.baseW===EA.world){
    if(b.cx===V.cx&&b.cy===V.cy&&b.s===V.s){
      place={c:EA.baseC,dx:-padPx,dy:-padPx,scale:1};
    }else if(busy||b.s===V.s)place=atlasPlacement(EA.baseC,b,w,h);
  }
  if(!place&&busy){
    if(atlasTravel?.key===key&&atlasTravel.world===EA.world){
      place=atlasPlacement(atlasTravel.c,atlasTravel,w,h);
    }
    if(!place){
      const margin=Math.min(184,Math.max(102,Math.round(Math.max(V.w,V.h)*.17)));
      const ratio=Math.min(V.dpr,1.7,Math.sqrt(1720000/((V.w+margin*2)*(V.h+margin*2))));
      const pad=Math.ceil(margin*ratio),c=atlasTravel?.c||document.createElement('canvas');
      const tw=Math.ceil(V.w*ratio)+pad*2,th=Math.ceil(V.h*ratio)+pad*2;
      if(c.width!==tw||c.height!==th){c.width=tw;c.height=th}
      atlasTravel={c,...EA.viewAt,pixelScale:V.s*ratio,maxScale:1.32*V.dpr/ratio,land:EA.baseW===EA.world?b.land:atlasStamp(),key,world:EA.world};
      paintAtlas(c,ratio,pad,mk,true);
      place=atlasPlacement(c,atlasTravel,w,h);
    }
  }
  if(!place){
    if(!EA.baseC)EA.baseC=document.createElement('canvas');
    const c=EA.baseC;
    if(c.width!==w+2*padPx||c.height!==h+2*padPx){c.width=w+2*padPx;c.height=h+2*padPx}
    EA.baseView={...EA.viewAt,pixelScale:V.s*V.dpr,maxScale:Math.min(1.55,Math.max(1.28,V.dpr/1.7)),land:atlasStamp(),key};
    EA.baseW=EA.world;
    paintAtlas(c,V.dpr,padPx,mk);
    place={c,dx:-padPx,dy:-padPx,scale:1};
  }
  if(!busy)EA.mapFinish=0;
  const {c,dx,dy,scale}=place;
  // 同じ背景キャッシュを長押し時にも参照する。描画を止めた時は必ず実画素の地図に戻す。
  EA.viewAt.backdrop={c,dx,dy,scale};
  g.imageSmoothingQuality=busy?'low':'high';
  g.setTransform(1,0,0,1,0,0);
  if(c.width&&c.height)g.drawImage(c,scale===1?Math.round(dx):dx,scale===1?Math.round(dy):dy,c.width*scale,c.height*scale);
}
function atlasStamp(){
  return JSON.stringify([EA.wid,myKey(),[...(EA.cpuCap||[])],[...(EA.mil||[])],[...(EA.ownMap||[])],
    Object.keys(EA.nat||{}).map(k=>[k,keyColor(k),skinOf(k),EA.nat[k].capital])]);
}
// 広域を動かす間は全周の描画を再利用する。止まったら画面の解像度で地形を描く。
function atlasOverview(mk){
  const style=[EA.pol,EA.resHL,EA.wid,mk,!!GL.mat?.uniforms.uDay.value.image?.complete].join('|');
  if(atlasWide?.style===style&&atlasWide.world===EA.world)return atlasWide.c;
  const stamp=atlasStamp();
  if(atlasWide?.style===style&&atlasWide.stamp===stamp){
    atlasWide.world=EA.world;return atlasWide.c
  }
  const size=navigator.deviceMemory<=4?2048:2560,ratio=size/S;
  const c=atlasWide?.c||document.createElement('canvas');
  if(c.width!==size)c.width=c.height=size;
  const g=c.getContext('2d');
  g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,S,S);
  viewBB=[0,0,S,S];
  const paths={...atlasPaths(),overview:true};
  atlasCoast(g,.53,paths);
  atlasLand(g,.53,paths,()=>true,mk);
  atlasWide={style,world:EA.world,stamp,c};
  return c
}
function paintAtlas(canvas,ratio,padPx,mk,moving=false){
  const g=canvas.getContext('2d',{alpha:false}),s=V.s,pad=padPx/ratio;
  g.setTransform(ratio,0,0,ratio,padPx,padPx);
  atlasSea(g,pad);
  // 大きく引くまでは表示範囲だけを描き、操作の途中で全世界を生成する負担を抑える。
  const wide=s<.82&&(s*ratio<=.5||moving&&(s<.38||atlasWide))?atlasOverview(mk):null;
  for(const sh of [0,-S,S]){const x0=(sh-V.cx)*s+V.w/2,x1=(sh+S-V.cx)*s+V.w/2;if(x1<-pad||x0>V.w+pad)continue;
    g.setTransform(ratio*s,0,0,ratio*s,ratio*x0+padPx,ratio*(-V.cy*s+V.h/2)+padPx);
    const a=s2w(-pad,-pad),b=s2w(V.w+pad,V.h+pad);viewBB=[a[0]-sh,a[1],b[0]-sh,b[1]];
    const vis=p=>!(p.bb[2]<viewBB[0]||p.bb[0]>viewBB[2]||p.bb[3]<viewBB[1]||p.bb[1]>viewBB[3]);
    if(wide){atlasGrid(g,s,null);g.drawImage(wide,0,0,S,S);continue}
    const paths=atlasPaths();
    atlasGrid(g,s,paths);
    atlasLand(g,s,paths,vis,mk);
  }
}
function atlasLand(g,s,paths,vis,mk){
    if(EA.pol){
      g.fillStyle=XCOL;for(const p of paths.land)g.fill(p.path);
      EA.cpuCap.forEach((code,id)=>{const p=P[id];if(!vis(p)||EA.ownMap.has(id))return;g.fillStyle=keyColor('c:'+code);g.fill(p.path)});
      EA.mil.forEach((lv,id)=>{const p=P[id];if(!vis(p)||EA.ownMap.has(id))return;g.fillStyle='rgba(225,80,64,'+(0.18+lv*0.05)+')';g.fill(p.path)});
      EA.ownMap.forEach((k,id)=>{const p=P[id];if(!vis(p))return;g.fillStyle=keyColor(k);g.globalAlpha=k.startsWith('u:')?.92:1;g.fill(p.path);g.globalAlpha=1;if(k.startsWith('u:'))skinFill(g,k,p.path,s)})}
    else{TER.forEach(t=>{g.fillStyle=TERC[t];g.fill(paths.terr[t])});
      DECO.d.forEach(d=>{if(!vis(d))return;g.fillStyle=d.k==='m'?'rgba(80,66,52,.45)':d.k==='d'?'rgba(230,200,140,.4)':'rgba(150,140,110,.3)';g.fill(d.path)});
      EA.ownMap.forEach((k,id)=>{if(k.startsWith('u:')&&vis(P[id])){g.fillStyle=keyColor(k)+'77';g.fill(P[id].path);g.globalAlpha=.6;skinFill(g,k,P[id].path,s);g.globalAlpha=1}})}
    if(!EA.pol)atlasRelief(g,paths);
    g.fillStyle='#17536a';DECO.l.forEach(d=>{if(vis(d))g.fill(d.path)});
    if(!EA.pol&&s>.9){g.strokeStyle='rgba(24,95,119,.76)';g.lineWidth=.95/s;DECO.r.forEach(d=>{if(vis(d))g.stroke(d.path)})}
    g.lineJoin='round';
    g.strokeStyle='rgba(28,44,48,'+Math.min(.68,.29+s*.072)+')';g.lineWidth=1/s;g.stroke(paths.borderP);
    g.strokeStyle='rgba(9,28,40,.84)';g.lineWidth=1.42/s;g.stroke(paths.borderC);
    g.strokeStyle='rgba(209,245,234,.86)';g.lineWidth=1.02/s;g.stroke(paths.coast);
    EA.ownMap.forEach((k,id)=>{
      if(!k.startsWith('u:'))return;const p=P[id];if(!vis(p))return;
      const mine=k===mk,sk=skinOf(k);g.strokeStyle=sk==='gold'?'#ffd078':sk==='neon'?'#50fff8':mine?'#f4fff4':'rgba(242,245,237,.79)';
      g.lineWidth=(mine?1.9:1.25)/s;g.stroke(p.path)
    });
    if(EA.resHL)atlasResources(g,s,vis);
}
function drawMap(){
  if(!mctx||EA.mode!=='map'||!EA.loaded)return;
  const g=mctx,s=V.s,now=atlasMotion.matches?0:performance.now()/1000,mk=myKey();
  atlasBackdrop(g,mk);
  if(EA.home)homeDim(g,s,mk);
  for(const sh of [0,-S,S]){const x0=(sh-V.cx)*s+V.w/2,x1=(sh+S-V.cx)*s+V.w/2;if(x1<0||x0>V.w)continue;
    g.setTransform(V.dpr*s,0,0,V.dpr*s,V.dpr*x0,V.dpr*(-V.cy*s+V.h/2));
    const a=s2w(0,0),b=s2w(V.w,V.h);viewBB=[a[0]-sh,a[1],b[0]-sh,b[1]];
    const vis=p=>!(p.bb[2]<viewBB[0]||p.bb[0]>viewBB[2]||p.bb[3]<viewBB[1]||p.bb[1]>viewBB[3]);
    drawRad(g,s,vis);
    // 開拓中（色が点滅しながら満ちていく）
    EA.claims.forEach((c,id)=>{const p=P[id];const fr=c[4]!=null?P[c[4]]:null;if(!vis(p)&&!(fr&&vis(fr)))return;const t0=new Date(c[2]).getTime(),t1=new Date(c[3]).getTime(),ta=c[5]?Math.min(t1,new Date(c[5]).getTime()):t0,tn=srvNow();if(fr&&tn<ta){const q=Math.max(0,Math.min(1,(tn-t0)/Math.max(1,ta-t0))),dx=mapDx(p.lx-fr.lx),fromX=vis(p)?p.lx-dx:fr.lx,x=fromX+dx*q,y=fr.ly+(p.ly-fr.ly)*q,col=keyColor(c[1]);g.setLineDash([4/s,4/s]);g.lineDashOffset=-now*10/s;g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.6/s;g.beginPath();g.moveTo(x,y);g.lineTo(fromX+dx,p.ly);g.stroke();g.lineDashOffset=-now*14/s;g.lineWidth=1.8/s;g.stroke(p.path);g.setLineDash([]);g.strokeStyle=col;g.lineWidth=2.6/s;g.beginPath();g.moveTo(fromX,fr.ly);g.lineTo(x,y);g.stroke();const R=7/s;g.fillStyle='#fff';g.beginPath();g.arc(x,y,R+1.8/s,0,7);g.fill();g.fillStyle=col;g.beginPath();g.arc(x,y,R,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=1.3/s;g.beginPath();g.moveTo(x-2/s,y+4/s);g.lineTo(x-2/s,y-5/s);g.stroke();g.fillStyle='#fff';g.beginPath();g.moveTo(x-2/s,y-5/s);g.lineTo(x+4.5/s,y-3/s);g.lineTo(x-2/s,y-1/s);g.closePath();g.fill();return}if(!vis(p))return;const k=Math.max(0,Math.min(1,(tn-ta)/Math.max(1,t1-ta)));
      g.save();g.clip(p.path);g.fillStyle=keyColor(c[1]);g.globalAlpha=.35+.25*Math.sin(now*4);const r=Math.max(p.bb[2]-p.bb[0],p.bb[3]-p.bb[1])*k*0.75+2/s;g.beginPath();g.arc(p.lx,p.ly,r,0,7);g.fill();g.restore();
      g.setLineDash([5/s,4/s]);g.lineDashOffset=-now*14/s;g.strokeStyle='#fff';g.lineWidth=1.8/s;g.stroke(p.path);g.setLineDash([])});
    // 戦闘中の州は赤く脈うつ
    (EA.world&&EA.world.battles||[]).forEach(bt=>{const p=P[bt.prov];if(!p||!vis(p))return;g.fillStyle='rgba(255,60,40,'+(.18+.14*Math.sin(now*6))+')';g.fill(p.path)});
    if(EA.sel!=null){
      const p=P[EA.sel];g.fillStyle='rgba(255,247,206,.22)';g.fill(p.path);
      g.lineJoin='round';g.strokeStyle='rgba(44,27,10,.72)';g.lineWidth=4.4/s;g.stroke(p.path);
      g.strokeStyle='#ffd074';g.lineWidth=2.5/s;g.stroke(p.path)}
    if(EA.target!=null){const p=P[EA.target];g.strokeStyle='rgba(255,90,70,'+(.6+.4*Math.sin(now*6))+')';g.lineWidth=3/s;g.stroke(p.path)}
    if(EA.plan&&EA.plan.path){g.strokeStyle='#ffd17d';g.lineWidth=3/s;g.setLineDash([7/s,6/s]);g.lineDashOffset=-now*20/s;g.beginPath();const a0=P[EA.plan.from];g.moveTo(a0.lx,a0.ly);{let px=a0.lx;EA.plan.path.forEach(id=>{const q=P[id];let dx=q.lx-px;if(Math.abs(dx)>S/2)dx-=Math.sign(dx)*S;px+=dx;g.lineTo(px,q.ly)})}g.save();g.setLineDash([]);g.strokeStyle='rgba(24,29,32,.68)';g.lineWidth=4.7/s;g.stroke();g.restore();g.stroke();g.setLineDash([])}
    drawFront(g,s,now);fxDraw(g,s,now);
  }
  // 地形用の余白や縮尺を引き継がず、名前は現在の画面座標で重ねる。
  g.setTransform(V.dpr,0,0,V.dpr,0,0);drawLabels(g);drawBosses(g,now);drawArmies(g,now);drawPickRing(g,now);if(EA.home)homeBadges(g)}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function skull(g,x,y,r,lv){g.save();g.translate(x,y);g.fillStyle='rgba(20,6,6,.85)';g.beginPath();g.arc(0,0,r+3,0,7);g.fill();g.strokeStyle='#ff6a5a';g.lineWidth=1.6;g.stroke();
  g.fillStyle='#ffe0d8';g.beginPath();g.arc(0,-r*.15,r*.62,0,7);g.fill();g.fillRect(-r*.36,r*.2,r*.72,r*.42);g.fillStyle='#2a0808';g.beginPath();g.arc(-r*.24,-r*.18,r*.17,0,7);g.arc(r*.24,-r*.18,r*.17,0,7);g.fill();
  for(let i=0;i<lv;i++){g.fillStyle='#ff6a5a';g.beginPath();g.arc((i-(lv-1)/2)*5,r+7,1.9,0,7);g.fill()}g.restore()}
// 優先度は戦場・部隊 > プレイヤー > 資源 > CPU > 州名 > 都市。縮小時は文字の重なりを抑える。
let countryPins=new Map(),labelBand=-1,atlasTags=[],atlasTagView=null;
function atlasCanInspect(){
  return EA.on&&EA.mode==='map'&&!EA.moveMode&&!EA.multiPick&&!EA.nukeAim&&EA.found?.step!==1;
}
function drawLabels(g){
  g.save();
  const s=V.s,boxes=mapObstacles.slice(),NL=natLabels(g,s),world=EA.world||{};
  const visible=(x,y,r=60)=>x>-r&&x<V.w+r&&y>-r&&y<V.h+r;
  const free=(x,y,w,h)=>!boxes.some(b=>x+w/2>b[0]&&x-w/2<b[2]&&y+h/2>b[1]&&y-h/2<b[3]);
  const keep=(x,y,w,h)=>boxes.push([x-w/2,y-h/2,x+w/2,y+h/2]);
  const reserve=(id,dy,w,h)=>{const p=P[id];if(!p)return;const x=wrapX(p.lx),y=sy(p.ly)+dy;if(visible(x,y))keep(x,y,w,h)};
  const label=(text,x,y,ink,halo)=>{g.strokeStyle=halo||'rgba(8,26,37,.7)';g.lineWidth=3;g.strokeText(text,x,y);g.fillStyle=ink;g.fillText(text,x,y)};
  const box=(x,y,w,h,c,edge,r=5)=>{rr(g,x-w/2,y-h/2,w,h,r);g.fillStyle=c;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=1;g.stroke()}};
  g.lineJoin='round';g.textAlign='center';g.textBaseline='middle';
  atlasTags=[];atlasTagView=EA.viewAt;
  const layout=armyView();
  for(const m of layout.marks)keep(m.x,m.y,m.small?47:54,m.small?24:58);
  for(const b of world.boss||[])reserve(b.prov,-8,82,100);
  for(const b of layout.wars)keep(b.x,b.y,60,58);
  let nameCount=0;
  const now=performance.now(),animate=!atlasMotion.matches;
  const pins=new Map(),offsets=[[0,0],[0,-21],[0,30],[.55,-8],[-.55,-8],[0,64],[.6,46],[-.6,46],[0,-48],[0,86]];
  // ピンチ中に倍率が境目で小さく揺れても、表示枠を増減しない。
  const steps=[.8,1.45,3.4];
  if(labelBand<0)labelBand=steps.filter(t=>s>=t).length;
  while(labelBand<steps.length&&s>=steps[labelBand]*1.035)labelBand++;
  while(labelBand>0&&s<steps[labelBand-1]*.965)labelBand--;
  const nameLimit=[3,5,8,18][labelBand];
  // データの取得順に左右されず、自国、選択した国、表示中の国を優先する。
  NL.sort((a,b)=>b.me-a.me||b.focus-a.focus||Number(!!b.prev)-Number(!!a.prev)||b.main-a.main||b.area-a.area||a.id-b.id).forEach(l=>{
    if(nameCount>=nameLimit||pins.has(l.key))return;
    const N=l.N,tag=l.main&&N.al&&N.al.tag?.trim()!==N.name.trim()&&N.al.tag,fw=l.main?21:15,fh=l.main?14:10,w=l.tw+fw+18,h=l.main?25:20;
    const ax=l.x,ay=l.y+(l.main?40:14),extra=tag?15:0;
    let x,y;
    const slots=l.me||l.focus?[...offsets,[0,-78],[0,113],[.78,80],[-.78,80]]:offsets;
    // 小さな接触では配置を変えず、移動が必要なときは近い候補から選ぶ。
    const prev=l.prev;
    const distance=([dx,dy])=>Math.hypot(dx*w-prev.dx,dy-prev.dy);
    const choices=prev?[prev.offset,...[...slots,[0,-82],[.8,-48],[-.8,-48]].sort((a,b)=>distance(a)-distance(b))]:slots;
    for(const offset of choices){
      const [dx,dy]=offset,nx=Math.max(w/2+5,Math.min(V.w-w/2-5,ax+dx*w)),ny=l.y+dy;
      const pad=offset===prev?.offset?0:8;
      if(Math.abs(nx-ax)>w*.82||ny<h/2+extra+3||ny>V.h-h/2-3||!free(nx,ny-extra/2,w+pad,h+extra+pad))continue;
      x=nx;y=ny;
      // 画面座標を補間すると地図に遅れるので、州からのずれだけをなめらかにする。
      if(prev&&animate){
        const sx=ax+prev.dx,sy=l.y+prev.dy;
        const d=Math.hypot(nx-sx,ny-sy);
        if(d>.35){
          const dt=Math.min(24,Math.max(1,now-prev.time));
          const t=Math.min(1-Math.exp(-dt/52),dt*.55/d);
          x=Math.max(w/2+5,Math.min(V.w-w/2-5,sx+(nx-sx)*t));
          y=sy+(ny-sy)*t;
          EA.dirty=true
        }
      }
      pins.set(l.key,{id:l.id,offset,dx:x-ax,dy:y-l.y,time:now,center:!!l.center});
      if(x!==nx||y!==ny)keep(nx,ny-extra/2,w+6,h+extra+6);
      break
    }
    if(x==null)return;
    nameCount++;keep(x,y-extra/2,w+6,h+extra+6);
    const edge=l.me?'#81e6cf':'rgba(239,245,236,.5)';
    if(Math.abs(y-ay)>19||Math.abs(x-ax)>w/2){
      g.beginPath();g.moveTo(ax,ay);g.lineTo(x,y);g.lineWidth=2.4;g.strokeStyle='rgba(10,34,43,.54)';g.stroke();
      g.strokeStyle=edge;g.lineWidth=1;g.stroke();g.fillStyle=edge;g.beginPath();g.arc(ax,ay,2.1,0,7);g.fill()
    }
    atlasTags.push({x,y:y-extra/2,w,h:h+extra,id:l.id,k:l.key});
    box(x,y,w,h,l.me?'#0a3238':'rgba(7,24,36,.94)',edge,6);
    const im=flagBitmap(N.flag);if(im.complete&&im.naturalWidth)g.drawImage(im,x-w/2+6,y-fh/2,fw,fh);
    g.font=l.main?'700 14px sans-serif':'700 12px sans-serif';g.fillStyle='#fffbed';g.fillText(N.name,x+fw/2+2,y+.5);
    if(tag){g.font='800 10px sans-serif';const wt=g.measureText(tag).width+14;
      box(x,y-20,wt,14,'#142535',N.al.color||edge,4);g.fillStyle='#f6f3e9';g.fillText(tag,x,y-19.5)}
  });
  countryPins=pins;
  let militia=0;
  if(!EA.hideArmies&&s>=1.5)EA.mil.forEach((lv,id)=>{
    if(EA.ownMap.has(id))return;const p=P[id];const x=wrapX(p.lx),y=sy(p.ly)-(s>=2.8?6:0);
    if(!visible(x,y,20)||militia>=(s<2.5?10:30)||!free(x,y,26,32))return;militia++;skull(g,x,y,Math.min(9,5+s*.8),lv);keep(x,y+2,23,29)
  });
  if(EA.resHL&&s>=1.35){
    const k=EA.resHL,ri=RES.indexOf(k),col=RESC[k];g.font='800 11px sans-serif';
    for(const p of P){
      const v=+(p.res||[])[ri]||0;if(v<=.05||(k==='food'&&v<1))continue;
      const x=wrapX(p.lx),y=sy(p.ly);if(!visible(x,y,25))continue;
      const t=k==='food'?v.toFixed(1):'★'.repeat(Math.max(1,Math.min(3,Math.round(v))));
      const w=g.measureText(t).width+10;if(!free(x,y,w+5,21))continue;keep(x,y,w+5,21);
      box(x,y,w,17,'#0d212f',col);g.fillStyle=col;g.fillText(t,x,y+.5)
    }
  }
  // 同じ縮尺ではGDPの高い都市国家のラベルを先に置く。
  const cand=[];const big=s<1.6;
  EA.cpuCap.forEach((code,id)=>{
    if(EA.ownMap.has(id))return;const p=P[id],w=(p.bb[2]-p.bb[0])*s;
    if(p.gdp<350000&&(big||w<34))return;
    const x=wrapX(p.lx),y=sy(p.ly);if(visible(x,y))cand.push([p.gdp,code,x,y,id])
  });
  cand.sort((a,b)=>b[0]-a[0]||a[4]-b[4]);cand.forEach(([gd,code,x,y,id])=>{
    if(nameCount>=nameLimit)return;
    const nm=cpuName(code);g.font='700 '+(s>=3?12:11)+'px sans-serif';
    const w=g.measureText(nm).width+36;if(x<w/2||x>V.w-w/2||!free(x,y,w+6,24))return;nameCount++;keep(x,y,w+6,24);
    atlasTags.push({x,y,w,h:19,id,k:'c:'+code});
    box(x,y,w,19,'rgba(10,28,38,.86)','rgba(244,233,210,.22)',4);g.fillStyle='#f4f0e6';g.fillText(nm,x+12,y+.6);
    g.font='800 9px sans-serif';g.fillStyle='#b4cdd3';g.fillText('CPU',x-w/2+14,y+.4)
  });
  if(s<1.25){
    g.font='700 12px sans-serif';for(const cc in CTRY){const c=CTRY[cc],w=(c.bb[2]-c.bb[0])*s;
      if(w<80)continue;const x=wrapX(c.lx),y=sy(c.ly);if(!visible(x,y))continue;
      const tw=g.measureText(c.name).width+12;if(!free(x,y,tw,20))continue;keep(x,y,tw,20);
      label(c.name,x,y,'#f3eedd','rgba(18,34,45,.58)')}
  }
  if(s>=2.8){
    g.font='700 '+Math.round(Math.min(13,9+s*.65))+'px sans-serif';
    for(const p of P){
      if(EA.cpuCap.has(p.id)&&!EA.ownMap.has(p.id))continue;
      const w=(p.bb[2]-p.bb[0])*s;if(w<50)continue;
      const x=wrapX(p.lx),y=sy(p.ly)+15;if(!visible(x,y))continue;
      const tw=g.measureText(p.name).width+10;
      if(x<tw/2||x>V.w-tw/2||y<9||y>V.h-9||!free(x,y,tw,18))continue;
      keep(x,y,tw,18);label(p.name,x,y,'#fffdf1')
    }
  }
  const lim=s<1.6?0:s<3.2?30:s<5?400:1800;g.font='600 10.5px sans-serif';
  for(let i=0;i<lim&&i<CITIES.length;i++){
    const c=CITIES[i],x=wrapX(c.x),y=sy(c.y),cap=c[5]===1;if(!visible(x,y,30)||!free(x,y,7,7))continue;
    g.fillStyle=cap?'#ffd17d':'#f7f2dc';g.beginPath();g.arc(x,y,cap?2.9:2,0,7);g.fill();g.strokeStyle='#16323c';g.lineWidth=1;g.stroke();
    keep(x,y,8,8);if(s<=3.2)continue;
    const w=g.measureText(c[0]).width+7;if(x<w/2||x>V.w-w/2||y<20||y>V.h+4||!free(x,y-12,w,15))continue;
    keep(x,y-12,w,15);label(c[0],x,y-12,'#f6f4ea','rgba(10,34,46,.68)')
  }
  g.restore()
}
function natClusters(){if(EA._nlW===EA.world&&EA._nl)return EA._nl;const out={},seen=new Set();
  EA.ownMap.forEach((k,id)=>{if(!k.startsWith('u:')||seen.has(id))return;const st=[id],cl=[];seen.add(id);while(st.length){const c=st.pop();cl.push(c);for(const nb of P[c].nb){if(!seen.has(nb)&&EA.ownMap.get(nb)===k){seen.add(nb);st.push(nb)}}}
    // 日付変更線をまたぐ領土でも経度の平均を反対側へ飛ばさない。
    const ref=P[Math.min(...cl)].lx;
    let x=0,y=0,w=0;cl.forEach(i=>{const p=P[i],a=Math.max(1,p.area);x+=mapDx(p.lx-ref)*a;y+=p.ly*a;w+=a});x=ref+x/w;y/=w;let best=cl[0],bd=1e18;cl.forEach(i=>{const p=P[i],d=mapDx(p.lx-x)**2+(p.ly-y)**2;if(d<bd||d===bd&&i<best){bd=d;best=i}});
    const N=EA.nat[k];(out[k]||(out[k]=[])).push({ids:cl,area:w,at:best,cap:!!(N&&cl.includes(N.capital))})});
  for(const k in out)out[k].sort((a,b)=>(b.cap-a.cap)||(b.area-a.area)||a.at-b.at);EA._nl=out;EA._nlW=EA.world;return out}
function natLabels(g,s){
  const L=[];if(!EA.nat||!EA.world)return L;
  const mk=myKey(),clusters=natClusters(),sel=EA.sel,focus=sel==null?null:EA.ownMap.get(sel);
  const visible=(id,margin=0)=>{
    const p=P[id],x=wrapX(p.lx),y=sy(p.ly);
    return x>=-margin&&x<=V.w+margin&&y>=-margin&&y<=V.h+margin&&!mapObstacles.some(b=>x>b[0]+margin&&x<b[2]-margin&&y>b[1]+margin&&y<b[3]-margin)
  };
  for(const key in clusters){
    const N=EA.nat[key];if(!N)continue;
    const prev=countryPins.get(key);
    // 広い領土では中心が外に出ても、画面内の同じ国の州に国旗を残す。
    let id,group;
    for(const c of clusters[key]){
      if(key===focus&&c.ids.includes(sel)&&visible(sel)){id=sel;group=c;break}
      if(prev&&!prev.center&&c.ids.includes(prev.id)&&visible(prev.id,12)){id=prev.id;group=c;if(key!==focus)break}
      if(id!=null)continue;
      let candidate=c.at;
      if(!visible(candidate)){
        let best=Infinity;
        for(const i of c.ids){
          if(!visible(i))continue;
          const p=P[i],d=mapDx(p.lx-V.cx)**2+(p.ly-V.cy)**2;
          if(d<best||d===best&&i<candidate){best=d;candidate=i}
        }
        if(best===Infinity)continue
      }
      id=candidate;group=c;
      if(!prev&&key!==focus)break
    }
    if(id==null)continue;
    const p=P[id],main=group===clusters[key][0]||key===mk||key===focus;
    g.font=main?'700 14px sans-serif':'700 12px sans-serif';
    L.push({N,key,id,x:wrapX(p.lx),y:sy(p.ly)-(main?40:14),main,area:group.area,
      tw:g.measureText(N.name).width,me:key===mk,focus:key===focus,prev:prev?.id===id&&!prev.center?prev:null})
  }
  // 拡大して州の中心が画面外でも、実際に中央を覆う領土を表示。
  if(s>=2.8&&EA.ownMap.size){
    const id=provAtW(V.cx,V.cy),key=id==null?null:EA.ownMap.get(id),N=EA.nat[key];
    if(N&&!L.some(l=>l.key===key)){
      g.font='700 14px sans-serif';
      L.push({N,key,id,x:V.w/2,y:V.h/2-40,main:true,area:P[id].area,tw:g.measureText(N.name).width,
        me:key===mk,focus:true,center:true,prev:countryPins.get(key)?.center?countryPins.get(key):null})
    }
  }
  return L
}
// 部隊：州ごと・持ち主ごとに1つにまとめる（移動中はなめらかに動く）
let ARMS=[];
const UL={inf:'歩',art:'砲',arm:'戦',air:'空',nav:'艦'};
// サーバーから新しい状態が届いた時だけ、同じ州・移動区間の部隊を集計する。
// 地図用の表示数は制限するが、軍事一覧・州ごとの軍・サーバーのデータは一切間引かない。
let armyCache=null;
function armyIndex(){
  const w=EA.world,mk=myKey(),army=w.armies||[],battles=w.battles||[];
  if(armyCache&&armyCache.world===w&&armyCache.mk===mk&&armyCache.list===army&&armyCache.count===army.length&&armyCache.battles===battles)return armyCache;
  const groups=new Map(),byId=new Map(),atWar=new Set(battles.map(b=>b.prov));
  let moving=false;
  for(const a of army){
    const p=P[a.prov];if(!p)continue;
    const dest=a.status==='move'&&a.path&&P[a.path[a.step-1]],end=dest?+new Date(a.leg_at):0;
    const key=a.k+'|'+a.prov+(dest?'|'+dest.id+'|'+Math.round(end/8000):'');
    let gr=groups.get(key);
    if(!gr){
      const begin=dest?+new Date(a.leg_from):0,mv=!!dest&&end>begin;
      const mine=a.k===mk,cpu=a.k.startsWith('c:'),war=!mv&&atWar.has(a.prov);
      let dx=mv?dest.lx-p.lx:0;if(Math.abs(dx)>S/2)dx-=Math.sign(dx)*S;
      gr={a,p,k:a.k,mine,cpu,war,mv,ids:[],units:{},n:0,hp:0,train:true,ck:false,
        begin,span:end-begin,dx,dy:mv?dest.ly-p.ly:0,
        rank:(mine?32:0)+(war?16:0)+(mv?4:0)+(cpu?0:8)};
      groups.set(key,gr);if(mv)moving=true
    }
    byId.set(a.id,gr);gr.ids.push(a.id);gr.hp+=a.hp??1;gr.train=gr.train&&a.status==='train';if(a.ck)gr.ck=true;
    for(const k in a.units){const n=+a.units[k]||0;gr.units[k]=(gr.units[k]||0)+n;gr.n+=n}
  }
  const order=Array.from(groups.values());
  for(const gr of order){
    let biggest=-1;gr.main='inf';gr.hp/=gr.ids.length;
    for(const k in gr.units)if(gr.units[k]>biggest){biggest=gr.units[k];gr.main=k}
  }
  order.sort((a,b)=>b.rank-a.rank||b.n-a.n||a.a.prov-b.a.prov);
  const ours=[],others=[];for(const b of battles)(b.att===mk||b.def===mk?ours:others).push(b);
  return armyCache={world:w,mk,list:army,count:army.length,battles,order,byId,moving,wars:ours.concat(others)}
}
function armyView(){
  if(!EA.world)return {marks:[],wars:[]};
  const index=armyIndex(),s=V.s,far=s<.8,compact=s<1.9,t=srvNow();
  const tick=index.moving?Math.floor(t/(compact?220:70)):0;
  const old=index.view;
  if(old&&old.cx===V.cx&&old.cy===V.cy&&old.s===s&&old.w===V.w&&old.h===V.h&&old.tick===tick&&
    old.obstacles===mapObstacles&&old.hidden===EA.hideArmies&&old.army===EA.army&&old.pick===EA.pickPre&&old.sel===EA.sel&&old.home===EA.home)return old;
  const marks=[],wars=[],taken=[],selected=index.byId.get(EA.army),chosen=new Set();
  // 縮小時は大きい画面でも6個まで。近づくと州別の駒と兵数を段階的に戻す。
  const cap=far?6:s<1.3?9:compact?13:s<3.5?22:40;
  const gapX=far?97:compact?76:60,gapY=far?105:compact?75:62;
  const limit=Math.min(cap,Math.max(3,Math.floor(V.w*V.h/(gapX*gapY*(far?5:compact?4:2.6)))));
  const open=(x,y,w,h)=>!taken.some(p=>Math.abs(p.x-x)<p.w+w&&Math.abs(p.y-y)<p.h+h);
  for(const b of EA.world.boss||[]){const p=P[b.prov];if(p)taken.push({x:wrapX(p.lx),y:sy(p.ly)-6,w:45,h:48})}
  for(const [x0,y0,x1,y1] of mapObstacles)taken.push({x:(x0+x1)/2,y:(y0+y1)/2,w:(x1-x0)/2,h:(y1-y0)/2});
  const place=(gr,priority)=>{
    if(!gr||chosen.has(gr)||marks.length>=limit)return;
    if(!priority&&((EA.home&&!gr.mine)||(far&&!gr.mine&&!gr.war)||(compact&&gr.cpu&&!gr.war)))return;
    const f=gr.mv?Math.max(0,Math.min(1,(t-gr.begin)/gr.span)):0;
    const wx=gr.p.lx+gr.dx*f,wy=gr.p.ly+gr.dy*f,px=wrapX(wx),py=sy(wy);
    if(px<0||px>V.w||py<0||py>V.h)return;
    const small=compact&&gr!==selected,aw=small?23:27,ah=small?16:30;
    const x=Math.max(aw,Math.min(V.w-aw,px)),y=Math.max(ah,Math.min(V.h-ah,py-(gr.mv?0:small?10:gr.war?61:20)));
    const w=gapX/2,h=gapY/2;
    let mx=x,my=y;
    if(!open(x,y,w,h)){
      if(!priority&&(compact||gr.cpu||!marks.some(m=>m.gr.a.prov===gr.a.prov)))return;
      // 同じ州で複数の軍が出会った時だけ近くにずらし、どの州かを細い線で示す。
      let ok=false;
      const ox=Math.max(gapX,80),oy=Math.max(gapY,84);
      for(const [dx,dy] of [[ox,0],[-ox,0],[0,-oy],[0,oy]]){
        mx=x+dx;my=y+dy;
        if(mx<aw||mx>V.w-aw||my<ah||my>V.h-ah||!open(mx,my,w,h))continue;
        ok=true;break
      }
      if(!ok)return
    }
    taken.push({x:mx,y:my,w,h});chosen.add(gr);marks.push({gr,x:mx,y:my,wx,wy,px,py,offset:mx!==x||my!==y,small})
  };
  place(selected,true);
  if(EA.pickPre)for(const id of EA.pickPre)place(index.byId.get(id),true);
  if(!EA.hideArmies&&EA.sel!=null)for(const gr of index.order)if(gr.a.prov===EA.sel){place(gr,true);break}
  if(!EA.hideArmies)for(const gr of index.order){if(marks.length>=limit)break;place(gr,false)}
  for(const b of index.wars){
    if(wars.length>=(far?3:compact?5:12))break;
    const p=P[b.prov];if(!p)continue;const x=wrapX(p.lx),y=sy(p.ly);
    if(x<0||y<0||x>V.w||y>V.h||!open(x,y,28,30))continue;
    wars.push({b,x,y});taken.push({x,y,w:28,h:30})
  }
  return index.view={obstacles:mapObstacles,hidden:EA.hideArmies,cx:V.cx,cy:V.cy,w:V.w,h:V.h,s,tick,army:EA.army,pick:EA.pickPre,sel:EA.sel,home:EA.home,marks,wars,selected}
}
function armyRoute(g,mark,now){
  const {gr,wx,wy}=mark,a0=gr.a,mine=gr.mine;
  let sx=wrapX(wx),px=wx;const pts=[[sx,sy(wy)]];
  for(let i=a0.step-1;i<a0.path.length;i++){const r=P[a0.path[i]];if(!r)break;let dx=r.lx-px;if(Math.abs(dx)>S/2)dx-=Math.sign(dx)*S;px+=dx;sx+=dx*V.s;pts.push([sx,sy(r.ly)])}
    g.save();g.lineJoin='round';g.lineCap='round';
    g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));
    g.strokeStyle='rgba(8,23,34,.64)';g.lineWidth=3.4;g.stroke();
    g.strokeStyle=mine?'#ffda8c':'rgba(250,249,240,.8)';g.setLineDash([4,5]);g.lineDashOffset=-now*15;g.lineWidth=1.75;g.stroke();g.setLineDash([]);
    const end=pts[pts.length-1],prev=pts[pts.length-2];
    if(prev&&Math.hypot(end[1]-prev[1],end[0]-prev[0])>7){
      g.translate(end[0],end[1]);g.rotate(Math.atan2(end[1]-prev[1],end[0]-prev[0]));
      g.fillStyle=g.strokeStyle;g.strokeStyle='rgba(7,28,35,.75)';g.lineWidth=1.5;
      g.beginPath();g.moveTo(0,0);g.lineTo(-9,-4.5);g.lineTo(-7,0);g.lineTo(-9,4.5);g.closePath();g.stroke();g.fill()}
    g.restore()
}
function drawArmies(g,now){
  ARMS=[];if(!EA.world)return;
  const {marks,wars,selected}=armyView(),s=V.s;
  let routes=0;
  for(const mark of marks){
    const {gr,offset,x,y,px,py}=mark;
    // 進路は自軍だけ。視界に入った他国の駒から先々の目的地を読み取れないようにする。
    if(gr.mine&&gr.mv&&(gr===selected||(s>=1.3&&routes<(s>=2.5?8:5)))){armyRoute(g,mark,now);routes++}
    if(offset){g.strokeStyle='rgba(7,28,35,.78)';g.lineWidth=1.5;g.beginPath();g.moveTo(px,py);g.lineTo(x,y);g.stroke()}
  }
  // 選択中は駒が画面を出ても進路を残す。
  if(selected?.mine&&selected.mv&&!marks.some(m=>m.gr===selected)){
    const f=Math.max(0,Math.min(1,(srvNow()-selected.begin)/selected.span));
    armyRoute(g,{gr:selected,wx:selected.p.lx+selected.dx*f,wy:selected.p.ly+selected.dy*f},now)
  }
  for(const {b:bt,x,y} of wars){
    const p=P[bt.prov];
    if(s<1.9){g.fillStyle='#e0614c';g.strokeStyle='#ffe2ae';g.lineWidth=1.4;g.beginPath();g.arc(x,y,6,0,7);g.fill();g.stroke();continue}
    const r=12+Math.sin(now*7)*2.5;g.strokeStyle='rgba(255,80,60,.95)';g.lineWidth=2.4;g.beginPath();g.arc(x,y,r+7,0,7);g.stroke();g.strokeStyle='rgba(255,180,60,.5)';g.beginPath();g.arc(x,y,r+13+Math.sin(now*3)*3,0,7);g.stroke();
    g.strokeStyle='#ffdd57';g.lineWidth=3;g.beginPath();g.moveTo(x-7,y-7);g.lineTo(x+7,y+7);g.moveTo(x+7,y-7);g.lineTo(x-7,y+7);g.stroke();
    if(!atlasMotion.matches&&EA.fx.length<15&&Math.random()<.12){const ang=Math.random()*6.28,d=Math.random()*20;EA.fx.push({k:'spark',x:p.lx+Math.cos(ang)*d/s,y:p.ly+Math.sin(ang)*d/s,t0:performance.now(),dur:500})}if(!atlasMotion.matches&&EA.fx.length<15){if(Math.random()<.035)EA.fx.push({k:'ring',x:p.lx,y:p.ly,t0:performance.now(),dur:900});}
    const L=bt.last;if(L&&L.a!=null){const tot=L.a+L.d||1,w=46;g.fillStyle='rgba(0,0,0,.6)';rr(g,x-w/2-2,y+20,w+4,8,4);g.fill();g.fillStyle=keyColor(bt.att);g.fillRect(x-w/2,y+22,w*L.a/tot,4);g.fillStyle=bt.def==='x'?'#ff5a4e':keyColor(bt.def);g.fillRect(x-w/2+w*L.a/tot,y+22,w*L.d/tot,4)}
  }
  for(const {gr,x,y,small} of marks){
    const col=keyColor(gr.k),sel=gr===selected;
    if(small){
      const t=(gr.cpu?'CPU ':'')+(UL[gr.main]||'軍')+gr.n;
      g.save();g.font='800 10.5px sans-serif';g.textAlign='center';g.textBaseline='middle';
      const w=Math.min(43,Math.max(24,g.measureText(t).width+9));
      g.fillStyle=gr.mine?'#0a3036':'#0b2030';rr(g,x-w/2,y-9,w,18,5);g.fill();
      g.strokeStyle=gr.war?'#ff8764':gr.mine?'#a7edde':col;g.lineWidth=1.25;g.stroke();
      g.fillStyle=gr.train?'#b5c3cf':'#fff9e9';g.fillText(t,x,y+.5,w-4);g.restore()
    }else drawArmyToken(g,{x,y,main:gr.main,n:gr.n,col,mine:gr.mine,sel,train:gr.train,inB:gr.war,hp:gr.hp,cpu:gr.cpu,ck:gr.ck,na:gr.ids.length});
    ARMS.push({ids:gr.ids,x,y,w:small?22:26,h:small?16:26,prov:gr.a.prov,k:gr.k})
  }
}
// 演出（開拓・占領・戦闘の火花）
function fxClaim(id){EA.fx.push({k:'claim',id,t0:performance.now(),dur:1400});EA.dirty=true;BL(660,.1,.04);setTimeout(()=>BL(990,.16,.05),120);floatProv(id,'+1州 '+P[id].name,'#9ff0c0')}
function fxEnd(id){EA.fx.push({k:'cap',id,t0:performance.now(),dur:1200});EA.dirty=true}
function fxDraw(g,s,now){if(atlasMotion.matches){EA.fx=[];return}const t=performance.now();EA.fx=EA.fx.filter(f=>t-f.t0<f.dur);
  EA.fx.forEach(f=>{const k=(t-f.t0)/f.dur;if(k<0)return;
    if(f.k==='claim'){const p=P[f.id];g.save();g.clip(p.path);g.fillStyle='rgba(255,255,255,'+(.55*(1-k))+')';const r=Math.max(p.bb[2]-p.bb[0],p.bb[3]-p.bb[1])*k;g.beginPath();g.arc(p.lx,p.ly,r,0,7);g.fill();g.restore();g.strokeStyle='rgba(255,236,150,'+(1-k)+')';g.lineWidth=3/s;g.stroke(p.path)}
    else if(f.k==='cap'){const p=P[f.id];g.strokeStyle='rgba(255,220,120,'+(1-k)+')';g.lineWidth=(2+6*(1-k))/s;g.beginPath();g.arc(p.lx,p.ly,(10+60*k)/s,0,7);g.stroke()}
    else if(f.k==='ring'){g.strokeStyle='rgba(255,200,120,'+(.8*(1-k))+')';g.lineWidth=(3*(1-k)+.6)/s;g.beginPath();g.arc(f.x,f.y,(8+38*k)/s,0,7);g.stroke()}
    else if(f.k==='smoke'){g.fillStyle='rgba(70,64,60,'+(.45*(1-k))+')';g.beginPath();g.arc(f.x,f.y-(8*k)/s,(3+9*k)/s,0,7);g.fill()}
    else if(f.k==='dust'){g.fillStyle='rgba(220,200,160,'+(.5*(1-k))+')';g.beginPath();g.arc(f.x,f.y,(1.5+4*k)/s,0,7);g.fill()}
    else if(f.k==='spark'){g.fillStyle='rgba(255,'+(150+Math.round(100*(1-k)))+',60,'+(1-k)+')';g.beginPath();g.arc(f.x,f.y,(2+6*k)/s,0,7);g.fill()}});
}
// 拡大時の中心判定と長押し中の照準に共用。州の並び・境界上の優先順位は元と同じ。
let provinceCells=null;
function provAtW(wx,wy){
  if(!EA.loaded||!Number.isFinite(wx)||!Number.isFinite(wy)||wy<0||wy>S)return null;
  const cellSize=S/64,cell=v=>Math.max(0,Math.min(63,Math.floor(v/cellSize)));
  if(!provinceCells){
    const c=document.createElement('canvas');c.width=c.height=1;hit=c.getContext('2d');
    provinceCells=new Array(4096);
    for(const p of P){
      const [x0,y0,x1,y1]=p.bb.map(cell);
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)(provinceCells[y*64+x]??=[]).push(p)
    }
  }
  wx=((wx%S)+S)%S;
  const bucket=provinceCells[cell(wy)*64+cell(wx)];
  if(bucket)for(const p of bucket){
    const b=p.bb;if(wx<b[0]||wx>b[2]||wy<b[1]||wy>b[3])continue;
    if(hit.isPointInPath(p.path,wx,wy))return p.id
  }
  return null
}
function provAt(sx,sy_){const [wx,wy]=s2w(sx,sy_);return provAtW(wx,wy)}
// 地図のタップは pointerup で処理する。直後に開いたパネルのボタンへの合成クリックを防ぐ。
function atlasTouchEnd(e){if(e.cancelable)e.preventDefault()}
// 手を離した後の移動は速度に応じて短く減衰。次に画面に触れた時点で止める。
let mapFly=0,mapGlide=null;
function stopMapMotion(keepPointers=false){
  mapFly++;mapGlide=null;
  if(!keepPointers)resetMapInput?.();
}
function stepMapMotion(dt){
  if(!mapGlide)return;
  const m=mapGlide;
  if(atlasMotion.matches||EA.world!==m.world||EA.panelKey!==m.panel||V.s!==m.s||V.cx!==m.cx||V.cy!==m.cy){
    mapGlide=null;return
  }
  const fade=Math.exp(-16*Math.min(.055,dt)),t=(1-fade)/16;
  V.cx-=m.x*t/V.s;V.cy-=m.y*t/V.s;clampV();
  m.cx=V.cx;m.cy=V.cy;m.x*=fade;m.y*=fade;
  EA.dirty=true;
  if(m.x*m.x+m.y*m.y<100)mapGlide=null;
}
// 州の境目を指でたどれる拡大鏡。地形だけを取り出し、国名や軍の駒の下も確認できる。
function atlasLens(){
  const el=document.createElement('div'),cv=document.createElement('canvas');
  const title=document.createElement('strong'),sub=document.createElement('span');
  el.id='eaInspect';el.style.cssText='position:absolute;top:0;left:0;z-index:12;pointer-events:none;display:grid;justify-items:center;width:176px;color:#f6f7ec;text-align:center;line-height:1.35;filter:drop-shadow(0 4px 9px #01121e77)';
  const size=110,center=size/2,scale=Math.min(V.dpr,3);
  cv.width=cv.height=Math.round(size*scale);
  cv.style.cssText='box-sizing:content-box;width:110px;height:110px;border-radius:50%;border:2px solid #e6f6ec;background:#0e3347';
  const card=document.createElement('div');
  card.style.cssText='max-width:100%;box-sizing:border-box;border:1px solid #779a9e;border-radius:9px;background:#081f2d;padding:4px 11px;margin-top:-7px;position:relative';
  title.style.cssText='display:block;font-size:13px;white-space:nowrap;max-width:151px;overflow:hidden;text-overflow:ellipsis';
  sub.style.cssText='display:block;font-size:11px;color:#c0d6dd';
  card.append(title,sub);el.append(cv,card);$('eaUI').appendChild(el);
  const g=cv.getContext('2d'),mag=2.5;
  function draw(x,y){
    const id=provAt(x,y),p=P[id];
    const top=y>200?y-195:y+44;
    el.style.transform='translate('+Math.round(Math.max(2,Math.min(V.w-178,x-88)))+'px,'+Math.round(Math.max(2,Math.min(V.h-156,top)))+'px)';
    const z=scale*mag,base=EA.viewAt;
    g.setTransform(scale,0,0,scale,0,0);g.fillStyle='#0e3347';g.fillRect(0,0,size,size);
    const b=base?.backdrop&&base.s===V.s&&base.cx===V.cx&&base.cy===V.cy?base.backdrop:null;
    const factor=b?.scale||1,r=center*V.dpr/(mag*factor);
    g.drawImage(b?.c||mctx.canvas,(x*V.dpr-(b?.dx||0))/factor-r,(y*V.dpr-(b?.dy||0))/factor-r,2*r,2*r,0,0,size,size);
    if(p){
      const [wx,wy]=s2w(x,y),s=z*V.s;
      g.save();g.setTransform(s,0,0,s,center*scale-((wx%S+S)%S)*s,center*scale-wy*s);
      g.fillStyle='rgba(255,220,121,.36)';g.fill(p.path);g.lineWidth=2.7/(mag*V.s);g.strokeStyle='#182631';g.stroke(p.path);
      g.lineWidth=1.6/(mag*V.s);g.strokeStyle='#ffdb84';g.stroke(p.path);g.restore();
    }
    g.beginPath();g.arc(center,center,4,0,7);g.lineWidth=3.7;g.strokeStyle='#082033';g.stroke();g.lineWidth=1.9;g.strokeStyle='#fff';g.stroke();
    title.textContent=p?p.name:'海上';
    const seen=EA.world?.sight;
    sub.textContent=p?TERN[p.terr]+(alive()&&Array.isArray(seen)?(seen.includes(id)?' ・ 視界内':' ・ 視界外'):''):'州の上で指を離す';
  }
  return {draw,remove:()=>el.remove()}
}
let resetMapInput=null;
function mapInput(){
  const c=$('eaMap'),pts=new Map();
  let st,moved=0,t0=0,pinch,vx=0,vy=0,last=0,lens=null,hold=0,lensFrame=0;
  const clearLens=()=>{
    clearTimeout(hold);cancelAnimationFrame(lensFrame);lensFrame=0;lens?.remove();lens=null
  };
  resetMapInput=()=>{clearLens();pts.clear()};
  addEventListener('blur',resetMapInput);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)resetMapInput()});
  c.addEventListener('contextmenu',e=>e.preventDefault());
  const anchor=()=>{
    const [a,b]=pts.values();
    vx=vy=0;last=performance.now();
    if(b){
      pinch={d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),s:V.s,w:s2w((a.x+b.x)/2,(a.y+b.y)/2)};
      moved=99;
    }else if(a){
      st={x:a.x,y:a.y,cx:V.cx,cy:V.cy};pinch=null;
    }
  };
  c.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    clearLens();stopMapMotion(true);c.setPointerCapture(e.pointerId);
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===1){
      moved=0;t0=Date.now();
      if(atlasCanInspect()&&EA.loaded&&!EA.panelKey)hold=setTimeout(()=>{
        const p=pts.get(e.pointerId);
        if(!p||moved>=8||pts.size!==1||!atlasCanInspect()||EA.panelKey||$('eaModal').classList.contains('on'))return;
        lens=atlasLens();lens.draw(p.x,p.y);H(6)
      },375);
    }
    anchor();
  });
  c.addEventListener('pointermove',e=>{
    const point=pts.get(e.pointerId);if(!point)return;
    const x=e.clientX,y=e.clientY,stamp=performance.now();
    const dx=x-point.x,dy=y-point.y;
    point.x=x;point.y=y;
    if(lens){
      if(!lensFrame)lensFrame=requestAnimationFrame(()=>{
        lensFrame=0;if(lens)lens.draw(point.x,point.y)
      });
      return
    }
    if(pts.size===2&&pinch){
      const [a,b]=pts.values(),d=Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
      V.s=pinch.s*d/pinch.d;clampV();
      V.cx=pinch.w[0]-((a.x+b.x)/2-V.w/2)/V.s;V.cy=pinch.w[1]-((a.y+b.y)/2-V.h/2)/V.s;
    }else if(pts.size===1){
      moved=Math.max(moved,Math.abs(x-st.x)+Math.abs(y-st.y));
      if(moved<3)return;
      V.cx=st.cx-(x-st.x)/V.s;V.cy=st.cy-(y-st.y)/V.s;
      const dt=Math.max(6,stamp-last);
      vx=.62*vx+.38*dx*1000/dt;vy=.62*vy+.38*dy*1000/dt;
      last=stamp;
    }else return;
    clampV();EA.dirty=true;
  });
  const up=e=>{
    if(!pts.delete(e.pointerId))return;
    if(pts.size){anchor();return}
    const inspecting=!!lens;clearLens();
    if(e.type!=='pointerup')return;
    if(inspecting){
      if(atlasCanInspect()&&!EA.panelKey&&!$('eaModal').classList.contains('on')&&e.clientX>=0&&e.clientX<V.w&&e.clientY>=0&&e.clientY<V.h){
        const id=provAt(e.clientX,e.clientY);
        if(id!=null)selectProv(id);
      }
      return
    }
    if(moved<8&&Date.now()-t0<500){
      mapTap(e.clientX,e.clientY);
    }else if(moved>17&&!atlasMotion.matches&&performance.now()-last<55&&
        !EA.moveMode&&!EA.multiPick&&!EA.nukeAim&&!EA.found&&!EA.panelKey){
      const speed=Math.hypot(vx,vy),q=Math.min(1,1000/speed);
      if(speed>165)mapGlide={x:vx*q,y:vy*q,s:V.s,cx:V.cx,cy:V.cy,world:EA.world,panel:EA.panelKey};
    }
  };
  for(const type of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(type,up);
  c.addEventListener('touchend',atlasTouchEnd,{passive:false});
  c.addEventListener('wheel',e=>{
    e.preventDefault();stopMapMotion();
    const w=s2w(e.clientX,e.clientY);
    V.s*=Math.exp(-Math.max(-500,Math.min(500,e.deltaY))*0.0015);clampV();
    V.cx=w[0]-(e.clientX-V.w/2)/V.s;V.cy=w[1]-(e.clientY-V.h/2)/V.s;clampV();EA.dirty=true
  },{passive:false});
  addEventListener('resize',()=>{resetMapInput();if(EA.on)mapResize()});
}
/* 核兵器（v249）：作る・狙って落とす・管理者の解放。サーバー2では使えない */
function jstDay(){return new Date(Date.now()+9*36e5).toISOString().slice(0,10)}
function mpCss(){if(document.getElementById('mpbCss'))return;const s=document.createElement('style');s.id='mpbCss';s.textContent='.mpb-row{display:flex;gap:6px;margin:8px 0 2px}.mpb-row .ea-b{flex:1;flex-direction:column;gap:1px;padding:7px 4px;line-height:1.15;font-size:12.5px}.mpb-row .ea-b small{font-size:10.5px;opacity:.75;font-weight:600}.mpb-note{font-size:11px;opacity:.65;margin:4px 0 0;line-height:1.5}#eaMpN{display:inline-block;transition:color .3s}#eaMpN.mpb-up{color:#9fd0ff;animation:mpbUp .55s cubic-bezier(.2,.9,.3,1.2)}#eaMpB.mpb-anim{transition:width .65s cubic-bezier(.2,.8,.2,1)}@keyframes mpbUp{0%{transform:translateY(0)}35%{transform:translateY(-3px) scale(1.06)}100%{transform:none}}@media (prefers-reduced-motion:reduce){#eaMpN.mpb-up{animation:none}#eaMpB.mpb-anim{transition:none}}';document.head.appendChild(s)}
function mpBuyH(N,st){mpCss();const mb=(N.items||{}).mpb||{};const used=mb.d===jstDay()?(mb.n|0):0,left=Math.max(0,300-used),room=Math.max(0,Math.floor((st.mpmax||0)-N.mp));
  return '<div class="mpb-row">'+[50,100,300].map(k=>{const q=Math.min(k,left,room);return '<button class="ea-b'+(q>0&&N.money>=q*30?' ok':'')+'" data-mpb="'+k+'"'+(q>0?'':' disabled')+'>+'+k+'千人<small>'+fm(k*30)+'</small></button>'}).join('')+'</div><p class="mpb-note">お金で人的資源を補充できます（1千人あたり'+fm(30)+'・上限まで・きょうはあと'+left+'千人）</p>'}
function bindMpBuy(){document.querySelectorAll('#eaPanel [data-mpb]').forEach(b=>b.onclick=async()=>{if(b.disabled)return;b.disabled=true;H(6);const N0=EA.me.n,st0=EA.me.st||{},from=Math.floor(N0.mp),fp=Math.min(100,N0.mp/Math.max(1,st0.mpmax||1)*100);
  const r=await rpc('geo_mp_buy',{p_k:+b.dataset.mpb});if(r&&r.ok){SFX('open');toast('人的資源を'+r.k+'千人補充しました（'+fm(r.cost)+'）');await refreshMe();openLand('home',true);mpCount(from,fp)}else b.disabled=false})}
function mpCount(from,fp){const el=$('eaMpN'),bar=$('eaMpB');if(!el||!EA.me)return;const to=Math.floor(EA.me.n.mp);const rm=matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('lowfx');
  if(bar&&!rm){const w=bar.style.width;bar.style.width=fp+'%';void bar.offsetWidth;bar.classList.add('mpb-anim');bar.style.width=w;setTimeout(()=>bar.classList.remove('mpb-anim'),700)}
  if(rm||to<=from){el.textContent=to;return}const t0=performance.now(),D=620;el.classList.add('mpb-up');const step=t=>{const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);el.textContent=Math.round(from+(to-from)*e);if(k<1)requestAnimationFrame(step);else setTimeout(()=>el.classList.remove('mpb-up'),200)};requestAnimationFrame(step)}
function nukeOk(){return EA.wid===1}
let nukePolicy=null,nukePending=null,nukeBusy=false,nukeClock=0;
function nukeCss(){
  if($('eaArsenalStyle'))return;
  const s=document.createElement('style');s.id='eaArsenalStyle';
  s.textContent=
    '#eaUI #eaArsenal{margin:18px 0 14px;scroll-margin-top:12px;padding:13px;background:#0b1a26;border:1px solid #83b8bf44;border-radius:14px;font-size:13px;line-height:1.6;color:#c1d5d9}'+
    '#eaArsenal .nk-head{display:flex;align-items:center;gap:7px;font-size:15px;color:#f4f1e6}#eaArsenal .nk-head b{margin-right:auto}#eaArsenal .nk-head strong{font-variant-numeric:tabular-nums;color:#f4c476}'+
    '#eaUI #eaArsenal p{font:inherit;margin:7px 0;color:inherit}#eaArsenal .nk-line{border-top:1px solid #8cb7c239;padding-top:11px;margin-top:13px}'+
    '#eaUI #eaArsenal .ea-row{display:flex;gap:7px;margin:8px 0 0}#eaUI #eaArsenal .ea-b{flex:1;min-width:0;min-height:44px;font-size:13px;padding:8px 4px}'+
    '#eaArsenal .nk-cost{display:flex;flex-wrap:wrap;gap:2px 11px;color:#f4f1e6;font-weight:700;margin:6px 0}#eaArsenal .nk-cost span{display:inline-flex;gap:4px;align-items:center}'+
    '#eaArsenal .nk-note{color:#f4c476}#eaArsenal .nk-detail{color:#93c8c8;font-size:12.5px}#eaArsenal .nk-ex{color:#74dfc7}'+
    '#eaUI #eaNukeHint{position:absolute;z-index:29;left:var(--ea-start,12px);top:var(--ea-top,116px);max-width:min(385px,calc(100% - var(--ea-start,12px) - var(--ea-end,12px)));display:flex;align-items:center;gap:8px;background:#0b1a26f5;border:1px solid #f4c47688;border-radius:12px;padding:6px 7px 6px 12px;color:#f4f1e6;font-size:13px;line-height:1.5;pointer-events:auto}'+
    '#eaUI #eaNukeHint .ea-b{flex:none;min-height:44px;padding:6px 11px}#eaUI:has(#eaNukeHint) :is(#eaTim,#eaMis,#eaLegend,#eaHint){visibility:hidden}'+
    '#eaModal #eaNukeCheck{display:flex;align-items:center;line-height:1.6;gap:10px;min-height:50px;margin:8px 0 14px;font-size:14px;color:#ffcf9a}#eaNukeCheck input{width:22px;height:22px;flex:none}';
  document.head.appendChild(s)
}
// 新しい読み取り関数がない世界だけ従来の条件を使う。回線障害で旧価格を表示しない。
async function readNukePolicy(force=false){
  if(!nukeOk())return null;
  if(nukePending)return nukePending;
  if(!force&&nukePolicy&&Date.now()-nukePolicy.at<12000)return nukePolicy;
  const scope=generation;
  const job=(async()=>{
    const {data,error}=await sb.rpc('ax_arsenal',{});
    if(scope!==generation||!nukeOk())return null;
    const unavailable=error&&['PGRST202','42883'].includes(error.code);
    if(error&&!unavailable)return null;
    const old=unavailable||data?.ok&&data.enabled===false;
    if(!old&&(!data?.ok||data.enabled!==true||!['money','metal','rare','limit'].every(k=>Number.isInteger(data[k])&&data[k]>0)))return null;
    const p=old?{enabled:false,money:3000,metal:10,rare:2}:data;
    const at=Date.now(),server=Date.parse(p.now);
    const next=t=>t?Date.parse(t)-server+at:0;
    if(![next(p.craftAt),next(p.launchAt)].every(Number.isFinite))return null;
    return nukePolicy={...p,at,craft:next(p.craftAt),launch:next(p.launchAt)}
  })().catch(()=>null);
  nukePending=job;
  try{
    const result=await job;
    if(!result&&nukePending===job)nukePolicy=null;
    return result
  }finally{if(nukePending===job)nukePending=null}
}
function nukeSec(){
  if(!nukeOk())return '';nukeCss();
  const height=$('eaArsenal')?.offsetHeight;
  return '<section id="eaArsenal" aria-label="核兵器と迎撃ミサイル"'+(height?' style="min-height:'+height+'px"':'')+'>核兵器の条件を確認中…</section>'
}
const nukeHeld=k=>Math.max(0,EA.me?.n?.items?.[k]|0);
const nukeWait=(p,k)=>Math.max(0,Math.ceil(((p[k]||0)-Date.now())/1000));
const nukeTime=(p,k)=>p.demo?ftime(p[k+'Seconds']):({craft:'24時間',launch:'12時間',rad:'3日間'})[k];
function nukeCost(p){
  const n=EA.me.n;
  return [['coin','資金',p.money,n.money],['metal','金属',p.metal,n.res?.metal],['rare','レアメタル',p.rare,n.res?.rare]]
    .filter(x=>x[2]).map(([icon,label,cost,have])=>({icon,label,cost,short:(+have||0)<cost}))
}
function nukeCostText(p){return nukeCost(p).map(r=>r.label+(r.icon==='coin'?fm(r.cost):r.cost)).join('・')}
function nukeReady(p,k){
  if(nukeBusy||nukeWait(p,k))return false;
  if(k==='launch')return nukeHeld('nuke')>0;
  if(k==='craft')return (!p.enabled||nukeHeld('nuke')<p.limit)&&!nukeCost(p).some(x=>x.short);
  return nukeHeld('abm')<3&&!nukeCost({money:1500,metal:5}).some(x=>x.short)
}
function renderNuke(root,p){
  if(!root||root!==$('eaArsenal')||EA.panelKey!=='land:set'||!alive()||!nukeOk())return;
  root.style.minHeight='';
  clearTimeout(nukeClock);
  if(!p){
    root.innerHTML='<div class="nk-head"><b>核兵器</b></div><p>条件を確認できませんでした。</p><div class="ea-row"><button class="ea-b" id="eaNukeRetry">再読み込み</button></div>';
    $('eaNukeRetry').onclick=()=>bindNuke(true);return
  }
  const held=nukeHeld('nuke'),abm=nukeHeld('abm'),price=nukeCost(p),short=price.filter(x=>x.short).map(x=>x.label);
  const button=(id,label,ok,k='')=>'<button class="ea-b '+k+'" id="'+id+'"'+(ok?'':' disabled')+'>'+label+'</button>';
  const ready=nukeReady(p,'launch'),limit=p.enabled&&held>=p.limit;
  const cases=p.demo?p.cases.filter(c=>Number.isInteger(c.prov)&&P[c.prov]):[];
  const cooldown=['craft','launch'].filter(k=>nukeWait(p,k));
  root.innerHTML='<div class="nk-head">'+ico('flag',16)+'<b>核兵器</b><strong>'+held+(p.enabled?' / '+p.limit:'')+' 発</strong></div>'+
    (p.demo?'<p><b class="nk-ex">CPU演習</b>　ほかの世界には影響しません。</p>':'')+
    '<div class="nk-cost">'+price.map(x=>'<span'+(x.short?' class="nk-note"':'')+'>'+ico(x.icon,14)+x.label+(x.icon==='coin'?fm(x.cost):x.cost)+'</span>').join('')+'</div>'+
    (p.enabled?'<div class="nk-detail">製作は'+nukeTime(p,'craft')+'に1発、使用は'+nukeTime(p,'launch')+'に1発まで。</div>':'')+
    '<p>指定した州と陸続きの隣接州は、領有権・軍・施設を失い、'+nukeTime(p,'rad')+'使えません。</p>'+
    '<p>'+(p.enabled?'自国・同盟国・同じ連合の国・不可侵や停戦中の国・保護期間中の国の領土、開拓地、軍は巻き込めません。':'保護期間中の他国の州は対象外です。自国や同盟国の州も被害を受けます。')+'</p>'+
    (limit?'<div class="nk-note">'+(held>p.limit?'既存の在庫はそのままです。':'')+'保有数が'+p.limit+'発未満になると製作できます。</div>':short.length?'<div class="nk-note">'+short.join('・')+'が不足しています。</div>':'')+
    (cooldown.length?'<div class="nk-note" id="eaNukeTime"></div>':'')+
    '<div class="ea-row">'+button('eaNukeCraft','1発製作',nukeReady(p,'craft'))+button('eaNukeAim','地図で選択',ready,'ok')+'</div>'+
    (cases.length?'<div class="ea-row">'+cases.map(c=>button('eaNukeEx'+c.prov,esc2(c.label),ready)).join('')+'</div>':'')+
    '<div class="nk-head nk-line">'+ico('fort',16)+'<b>迎撃ミサイル</b><strong>'+abm+' / 3 発</strong></div>'+
    '<p>自国の州が範囲に入ると、1発を使って自動で迎撃します。</p>'+
    '<div class="ea-row">'+button('eaAbmCraft',abm>=3?'迎撃ミサイルは満杯です':'迎撃弾を製作　'+fm(1500)+'・金属5',nukeReady(p,'abm'))+'</div>'+
    (EA.isAdmin?'<div class="ea-row">'+button('eaNukeRel','各国に1発配布（管理者）',!nukeBusy)+'</div>':'');
  $('eaNukeCraft').onclick=()=>nukeMake(p,'craft');
  $('eaAbmCraft').onclick=()=>nukeMake(p,'abm');
  $('eaNukeAim').onclick=()=>startNukeAim(p);
  for(const c of cases)$('eaNukeEx'+c.prov).onclick=()=>startNukeAim(p,c.prov);
  if($('eaNukeRel'))$('eaNukeRel').onclick=()=>nukeMake(p,'release');
  if(cooldown.length){
    const clock=$('eaNukeTime');
    const update=()=>{
      if(clock!==$('eaNukeTime')||!EA.on||EA.panelKey!=='land:set')return;
      if(cooldown.some(k=>!nukeWait(p,k)))return renderNuke(root,p);
      const text=cooldown.map(k=>(k==='craft'?'製作':'使用')+'まで '+ftime(nukeWait(p,k))).join('　');
      if(clock.textContent!==text)clock.textContent=text;
      const next=Math.min(...cooldown.map(k=>{const n=nukeWait(p,k);return n>3600?n%60+1:1}));
      nukeClock=setTimeout(update,next*1000)
    };
    update()
  }
}
async function bindNuke(force=false){
  const root=$('eaArsenal'),scope=generation;
  if(!root||!nukeOk()||EA.panelKey!=='land:set')return;
  if($('eaNukeRetry'))$('eaNukeRetry').disabled=true;
  if(EA.isAdmin===undefined&&!EA.adminQ){
    EA.adminQ=1;
    rpc('am_is_admin',{},true).then(v=>{
      if(scope!==generation)return;
      EA.adminQ=0;if(v==null)return;
      EA.isAdmin=v===true;if(EA.isAdmin&&nukePolicy)renderNuke($('eaArsenal'),nukePolicy)
    })
  }
  const p=await readNukePolicy(force);
  if(scope===generation)renderNuke(root,p)
}
function nukeContext(scope){
  return scope===generation&&nukeOk()&&EA.on&&alive()&&!$('eaUI').inert
}
async function nukeMake(p,k){
  const scope=generation,release=k==='release',craft=k==='craft';
  if(!nukeContext(scope)||nukeBusy||$('eaModal').classList.contains('on')||
    (release?!EA.isAdmin:!nukeReady(p,k)))return;
  const name=craft?'核兵器':'迎撃ミサイル';
  const msg=release?'存続中の全ての国に核兵器を1発ずつ配布します。':
    nukeCostText(craft?p:{money:1500,metal:5})+'を消費します。'+(craft&&p.enabled?'次の製作は'+nukeTime(p,'craft')+'後です。':'');
  if(!await confirmEa(release?'管理者による一斉配布':name+'を1発製作',msg,release?'全ての国に配布':'製作する',release))return;
  if(nukeContext(scope)&&EA.panelKey==='land:set')await nukeSubmit(p,k)
}
async function nukeSubmit(p,k,id){
  const scope=generation;
  if(nukeBusy||!nukeContext(scope))return;
  const fn={release:'geo_nuke_release',launch:'geo_nuke_launch',craft:'geo_nuke_craft',abm:'geo_abm_craft'}[k];
  nukeBusy=true;renderNuke($('eaArsenal'),p);
  try{
    if(k==='launch'||k==='craft'){
      const live=await readNukePolicy(true);
      if(!nukeContext(scope))return;
      if(!live||['enabled','demo','money','metal','rare','limit'].some(key=>p[key]!==live[key])||nukeWait(live,k)){
        toast(live?'条件が変わりました。政策で再確認してください。':'条件を確認できないため中止しました。');return
      }
      if(k==='launch'&&nukeArea(p,id).blocked){toast('範囲に保護対象があるため中止しました。');return}
    }
    if(!nukeContext(scope))return;
    const r=await rpc(fn,k==='launch'?{p_prov:id}:{},true);
    if(!nukeContext(scope))return;
    if(r?.intercepted)abmFx();
    else if(!r?.ok)toast(r?.msg||'結果を確認できません。保有数を確認してください。');
    else if(k==='launch')nukeFx(r);
    else toast(k==='release'?'各国に1発配布しました。':k==='abm'?'迎撃ミサイルを製作しました。':'核兵器を1発製作しました。',2000);
    if(k==='launch'&&r?.ok)EA.wv=-1;
    nukePolicy=null;
    await refreshAll()
  }finally{
    if(scope===generation){nukeBusy=false;if(EA.panelKey==='land:set')bindNuke()}
  }
}
function endNukeAim(){
  const a=EA.nukeAim;if(!a)return;
  a.watch.disconnect();document.removeEventListener('keydown',a.escape);
  a.el.remove();EA.nukeAim=null;EA.sel=null;EA.dirty=true
}
function startNukeAim(p,sample){
  if(!nukeContext(generation)||!nukeReady(p,'launch'))return;
  endNukeAim();cancelMove();multiPickEnd();if(EA.home)toggleHome(false);closePanel();
  if(EA.mode!=='map')setMode('map');
  const ui=$('eaUI'),el=document.createElement('div'),ex=p.demo&&P[sample];
  el.id='eaNukeHint';
  el.innerHTML='<b>'+(ex?'演習の州を確認':'州をタップして影響を確認')+'</b>'+
    '<button class="ea-b" id="eaNukeCancel">取消</button>'+(ex?'<button class="ea-b ok" id="eaNukeNext">確認へ</button>':'');
  ui.appendChild(el);
  const escape=e=>{if(e.key==='Escape')endNukeAim()};
  const watch=new MutationObserver(()=>{
    if(!EA.on||ui.inert||EA.mode!=='map'||EA.panelKey||EA.moveMode||EA.multiPick)endNukeAim()
  });
  watch.observe(ui,{attributes:true,attributeFilter:['class','inert']});
  document.addEventListener('keydown',escape);
  EA.nukeAim={el,escape,watch,p,scope:generation};
  $('eaNukeCancel').onclick=endNukeAim;
  EA.sel=ex?sample:null;EA.dirty=true;
  if(ex){
    flyTo(ex.lon,ex.lat,9);
    $('eaNukeNext').onclick=()=>nukeFire(sample)
  }
}
function nukeArea(p,id){
  const ids=new Set([id,...(P[id].nb||[])]),mk=myKey();
  const owners=[...ids].map(ownerOf).filter(k=>k&&k!=='x');
  const keys=new Set(owners);
  if(p.enabled){
    for(const x of ids){const claim=EA.claims?.get(x);if(claim?.[1])keys.add(claim[1])}
    for(const t of EA.world?.armies||[])if(ids.has(t.prov)&&t.k)keys.add(t.k)
  }
  const blocked=[...keys].find(k=>{
    if(k===mk)return p.enabled;
    if(EA.nat[k]?.prot)return true;
    if(!p.enabled)return false;
    const rel=relOf(mk,k),alliance=EA.nat[mk]?.al?.id;
    return isAlly(mk,k)||rel.nap||Date.parse(rel.truce_until)>srvNow()||alliance&&alliance===EA.nat[k]?.al?.id
  });
  return {ids:[...ids],blocked,mine:owners.filter(k=>k===mk).length,others:new Set(owners.filter(k=>k!==mk)).size}
}
function nukeFire(id){
  const aim=EA.nukeAim;
  endNukeAim();
  if(!aim||!nukeContext(aim.scope)||!P[id]||!nukeReady(aim.p,'launch'))return;
  const p=aim.p,{ids,blocked,mine,others}=nukeArea(p,id);
  if(blocked){
    toast((blocked===myKey()?'自国':'保護対象の国')+'の領土・開拓地・軍を巻き込むため使用できません。');
    return
  }
  const m=$('eaModal'),title=(p.demo?'演習　':'')+P[id].name+'を含む'+ids.length+'州';
  const names=ids.map(x=>P[x]?.name).filter(Boolean).join('、');
  const impact=[mine?'自国の'+mine+'州':'',others?'他の'+others+'か国の領土':''].filter(Boolean).join('と');
  m.innerHTML='<div class="ea-mc" role="alertdialog" aria-modal="true" aria-labelledby="eaNukeTitle"><div class="ea-ev-b">'+
    '<h4 id="eaNukeTitle">'+esc2(title)+'</h4><p>'+esc2(names)+'</p>'+
    '<p>'+(impact?impact+'が含まれます。':'')+'対象の州は領有権・軍・施設を失い、'+nukeTime(p,'rad')+'利用できません。</p>'+
    '<p>迎撃されても1発消費します。'+(p.enabled?'次の使用は'+nukeTime(p,'launch')+'後です。':'')+'</p>'+
    '<label id="eaNukeCheck"><input type="checkbox" id="eaNukeAgree">失った領土・軍・施設は元に戻せないことを確認しました</label>'+
    '<div class="ea-row"><button class="ea-b big" id="eaNo">やめる</button><button class="ea-b big warn" id="eaOk" disabled>核を1発使う</button></div></div></div>';
  m.classList.add('on');
  const ok=$('eaOk'),no=$('eaNo'),agree=$('eaNukeAgree');
  agree.onchange=()=>{ok.disabled=!agree.checked};
  no.onclick=closeModal;
  no.closest('.ea-mc').onkeydown=e=>{if(e.key==='Escape')closeModal()};
  no.focus({preventScroll:true});
  ok.onclick=()=>{
    if(!agree.checked||ok.disabled||ok!==$('eaOk')||!nukeContext(aim.scope)||!nukeReady(p,'launch'))return;
    ok.disabled=true;closeModal();return nukeSubmit(p,'launch',id)
  }
}
function nukeFx(r){toast((r.lost>0?(r.lost|0)+'州':'対象の州')+'が利用停止になりました。',2000)}
function abmFx(){toast('迎撃されました。保有数 −1発',2000)}
function mapTap(x,y){const normal=!EA.moveMode&&!EA.multiPick&&!EA.nukeAim&&EA.found?.step!==1;if(normal)for(const bb of BOSSES){if(Math.hypot(bb.x-x,bb.y-y)<30){bossPanel(bb.b);return}}if(normal&&armyCache?.world===EA.world)for(const a of ARMS){if(Math.abs(a.x-x)<(a.w||26)&&Math.abs(a.y-y)<(a.h||14)){if(a.ids.length===1)selectArmy(a.ids[0]);else selectProv(a.prov,'armies');return}}
  // ラベルの下にある別の州を誤選択しない。目標指定では必ず地形を使う。
  if(normal&&atlasTagView?.cx===V.cx&&atlasTagView.cy===V.cy&&atlasTagView.s===V.s)for(const tag of atlasTags){
    if(Math.abs(tag.x-x)<=tag.w/2&&Math.abs(tag.y-y)<=tag.h/2+3&&ownerOf(tag.id)===tag.k){
      selectProv(tag.id);return
    }
  }
  const id=provAt(x,y);
  if(EA.nukeAim){if(id!=null)nukeFire(id);else endNukeAim();return}
  if(id==null){if(!EA.moveMode){EA.sel=null;closePanel()}return}
  if(EA.multiPick){const pre=EA.pickPre;multiPickEnd();H(8);sendArmyList(id,pre&&pre.length?pre:undefined);return}
  if(EA.moveMode){planMove(id);return}
  if(EA.found&&alive())EA.found=null;if(EA.found&&EA.found.step===1){foundPick(id);return}
  selectProv(id)}
function flyTo(lon,lat,s){
  stopMapMotion();
  const request=mapFly,m=merc(lon,lat),scale=s||Math.max(V.s,3);
  const from={cx:V.cx,cy:V.cy,s:V.s},to={cx:m[0],cy:m[1]+V.h*.12/scale,s:scale};
  if(Math.abs(to.cx-from.cx)>S/2)from.cx+=to.cx>from.cx?S:-S;
  const t0=performance.now(),reach=Math.hypot(to.cx-from.cx,to.cy-from.cy)*Math.min(scale,from.s);
  const duration=Math.min(620,225+reach*.4+100*Math.abs(Math.log(scale/from.s)));
  (function step(){
    if(request!==mapFly||!EA.on)return;
    const t=atlasMotion.matches?1:Math.min(1,(performance.now()-t0)/duration);
    const e=t*t*(3-2*t);
    V.cx=from.cx+(to.cx-from.cx)*e;V.cy=from.cy+(to.cy-from.cy)*e;
    V.s=from.s*Math.pow(to.s/from.s,e);clampV();EA.dirty=true;
    if(t<1)requestAnimationFrame(step)
  })();
}
/* ---------- 3D 地球（昼と夜は本当の太陽の位置） ---------- */
const GL={};let ovCv=null;
function sunDir(){const d=new Date();const doy=(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5;const dec=23.44*Math.sin(2*Math.PI*(doy-81)/365);const h=d.getUTCHours()+d.getUTCMinutes()/60;const lon=(12-h)*15;return ll2v(lon,dec)}
function ll2v(lon,lat){const phi=(lon+180)/360*Math.PI*2,th=(90-lat)/180*Math.PI;return new THREE.Vector3(-Math.cos(phi)*Math.sin(th),Math.cos(th),Math.sin(phi)*Math.sin(th))}
// 雲は気象データではなく、初回に一度だけ作る薄い模様。経度の端を繰り返す。
function atlasClouds(){
  const w=512,h=256,raw=new Uint8Array(w*h*4),v=new Float32Array(128*128);
  let seed=8693;
  for(let i=0;i<v.length;i++){seed=(1664525*seed+1013904223)>>>0;v[i]=seed/4294967296}
  const at=(x,y)=>v[(x&127)+((y&127)<<7)];
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;
    a*=a*(3-2*a);b*=b*(3-2*b);
    return (at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const u=x/w,t=y/h,p=u*128+noise(u*8,t*6)*11,q=t*64+noise(u*8,t*8)*7;
    const n=noise(p*.125,q*.24)*.49+noise(p*.5,q*.62)*.27+noise(p,q*1.6)*.16+noise(p*2,q*3)*.08;
    const a=Math.min(1,Math.max(0,(n-.475)*3.8));
    const i=(y*w+x)*4;raw[i]=raw[i+1]=raw[i+2]=a*a*255;raw[i+3]=255
  }
  const tex=new THREE.DataTexture(raw,w,h,THREE.RGBAFormat);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;return tex
}
function atlasSky(){
  const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');
  g.fillStyle='#040d1a';g.fillRect(0,0,256,512);
  for(const [x,y,r,color] of [[-30,232,295,'rgba(22,93,115,.41)'],[260,312,270,'rgba(35,52,92,.42)']]){
    const h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,color);h.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=h;g.fillRect(0,0,256,512)
  }
  return new THREE.CanvasTexture(c)
}
function glInit(){if(GL.scene)return;GL.scene=new THREE.Scene();GL.scene.background=atlasSky();GL.cam=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,0.05,200);
  const L=new THREE.TextureLoader();const an=(renderer.capabilities&&renderer.capabilities.getMaxAnisotropy)?Math.min(4,renderer.capabilities.getMaxAnisotropy()):1;
  const day=L.load('geo/earth_day.webp',()=>{EA.baseDirty=true;EA.dirty=true;GL.repaint=true}),night=L.load('geo/earth_night.webp?v=141',()=>{GL.repaint=true});day.anisotropy=an;night.anisotropy=an;
  ovCv=document.createElement('canvas');ovCv.width=2048;ovCv.height=1024;GL.ov=new THREE.CanvasTexture(ovCv);GL.ov.anisotropy=an;
  GL.mat=new THREE.ShaderMaterial({uniforms:{uDay:{value:day},uNight:{value:night},uOv:{value:GL.ov},uCloud:{value:atlasClouds()},uSun:{value:sunDir()},uFast:{value:false}},
    vertexShader:'varying vec2 vU;varying vec3 vN;varying vec3 vW;void main(){vU=uv;vN=normalize(normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`
      uniform sampler2D uDay, uNight, uOv, uCloud;
      uniform vec3 uSun;
      uniform bool uFast;
      varying vec2 vU;
      varying vec3 vN,vW;
      void main(){
        vec3 N=normalize(vN), V=normalize(cameraPosition-vW), L=normalize(uSun);
        float l=dot(N,L), facing=clamp(dot(N,V),0.,1.);
        float day=smoothstep(-.17,.20,l), light=max(0.,l);
        float dusk=exp(-l*l*62.);
        vec3 d=texture2D(uDay,vU).rgb, n=texture2D(uNight,vU).rgb;
        vec4 o=texture2D(uOv,vU);
        float ocean=smoothstep(.04,.22,d.b-.6*d.r-.4*d.g);
        float ripples=uFast ? .45 : texture2D(uCloud,vU*vec2(8.,56.)).r;
        float glint=pow(max(0.,dot(reflect(-L,N),V)),36.)*ocean*light*(.17+.83*ripples);
        vec3 sunlit=d*(.55+.60*sqrt(light))*vec3(.98,1.02,1.04)+vec3(.004,.026,.037);
        sunlit+=vec3(.005,.065,.054)*ocean+vec3(.15,.17,.17)*glint;
        vec3 night=d*vec3(.13,.21,.29)+vec3(.004,.019,.045);
        vec3 cities=n*vec3(1.10,.96,.81);
        vec3 c=mix(night,sunlit,day)+cities*(1.-day);
        float cloud=texture2D(uCloud,vU).r*(uFast ? .79 : .67+.47*texture2D(uCloud,vU*vec2(4.,1.)).r);
        cloud*=smoothstep(.02,.16,min(vU.y,1.-vU.y));
        c=mix(c,vec3(.88,.95,.99),cloud*(.043+.39*day));
        c+=vec3(.19,.081,.023)*dusk;
        // 夜も領土・前線が読めるよう、夜景の上に国の色を残す。
        c=mix(c,o.rgb*(.66+.30*day)+cities*(1.-day)*.36,o.a*(.58+.15*day));
        float f=1.-facing;
        c=mix(c,o.rgb,smoothstep(.955,.998,o.a)*.7);
        c+=vec3(.08,.31,.53)*f*f*f*(.38+day);
        c+=vec3(.53,.72,.84)*pow(f,10.)*(.31+.62*day);
        c+=vec3(.32,.17,.031)*dusk*f*f;
        gl_FragColor=vec4(c,1.);
      }`});
  GL.earth=new THREE.Mesh(new THREE.SphereGeometry(1,128,96),GL.mat);GL.scene.add(GL.earth);
  const atm=new THREE.Mesh(new THREE.SphereGeometry(1.07,64,48),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader:`
      varying vec3 vN,vV;
      void main(){
        float f=clamp(-dot(normalize(vN),normalize(vV))/.356,0.,1.);
        float q=f*f;
        vec3 c=vec3(.063,.26,.44)*q*q+vec3(.27,.52,.68)*pow(q,10.);
        gl_FragColor=vec4(c,1.);
      }`}));GL.scene.add(atm);
  const n=3400,pos=new Float32Array(n*3),rgb=new Float32Array(n*3);
  let starSeed=1591;const rand=()=>{starSeed=(1664525*starSeed+1013904223)>>>0;return starSeed/4294967296};
  for(let i=0;i<n;i++){
    const a=rand()*Math.PI*2,b=rand()*2-1,r=Math.sqrt(1-b*b),d=58+rand()*40;
    pos.set([r*Math.cos(a)*d,b*d,r*Math.sin(a)*d],i*3);
    const v=.35+rand()*.58;rgb.set(i%9===0?[v,v*.87,v*.72]:[v*.77,v*.9,v],i*3)
  }
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(pos,3));sg.setAttribute('color',new THREE.BufferAttribute(rgb,3));
  GL.scene.add(new THREE.Points(sg,new THREE.PointsMaterial({vertexColors:true,size:.20,sizeAttenuation:true})));
  GL.lon=135;GL.lat=30;GL.dist=3.4;GL.tlon=135;GL.tlat=30;GL.tdist=3.4}
function drawOverlay(){
  if(!ovCv||!ovDirty||!EA.loaded)return;
  ovDirty=false;
  // 戦闘時間や資金だけが更新されたときは、領土の全画像を GPU に転送しない。
  const stamp=atlasStamp()+JSON.stringify((EA.world?.battles||[]).map(b=>b.prov));
  if(GL.overlayStamp===stamp)return;
  GL.overlayStamp=stamp;
  const g=ovCv.getContext('2d');g.clearRect(0,0,2048,1024);if(!EA.ownMap)return;
  const X=lon=>(lon+180)/360*2048,Y=lat=>(90-lat)/180*1024;const poly=p=>{
    if(p.globePath)return p.globePath;
    const path=new Path2D();p.ll.forEach(f=>{
      for(let i=0;i<f.length;i+=2){const x=X(f[i]),y=Y(f[i+1]);i?path.lineTo(x,y):path.moveTo(x,y)}
      path.closePath()
    });return p.globePath=path
  };
  g.globalAlpha=.21;EA.cpuCap.forEach((code,id)=>{if(EA.ownMap.has(id))return;g.fillStyle=keyColor('c:'+code);g.fill(poly(P[id]))});
  g.globalAlpha=.64;EA.mil.forEach((lv,id)=>{if(EA.ownMap.has(id))return;const p=P[id];g.fillStyle='#ff5a4e';g.beginPath();g.arc(X(p.lon),Y(p.lat),1.6+lv*.4,0,7);g.fill()});
  g.globalAlpha=1;EA.ownMap.forEach((k,id)=>{const p=P[id];g.fillStyle=keyColor(k);const polygon=poly(p);g.globalAlpha=k.startsWith('u:')?.9:.32;g.fill(polygon);g.globalAlpha=1;if(k.startsWith('u:')){skinFill(g,k,polygon,2);g.strokeStyle=skinOf(k)==='gold'?'rgba(240,200,110,.95)':'rgba(255,255,255,.95)';g.lineWidth=.86;g.stroke(polygon)}});
  (EA.world&&EA.world.battles||[]).forEach(b=>{const p=P[b.prov];g.fillStyle='rgba(255,70,50,.95)';g.beginPath();g.arc(X(p.lon),Y(p.lat),5,0,7);g.fill()});
  const self=(EA.nat||{})[myKey()],capital=self&&P[self.capital];
  if(capital){
    const x=X(capital.lon),y=Y(capital.lat);
    g.beginPath();g.arc(x,y,8,0,Math.PI*2);
    g.lineWidth=3.6;g.strokeStyle='#072b35';g.stroke();g.lineWidth=2;g.strokeStyle='#74dfc7';g.stroke();
    g.fillStyle='#ffdc8a';g.beginPath();g.arc(x,y,3,0,Math.PI*2);g.fill()
  }
  GL.ov.needsUpdate=true}
function stopGlobeMotion(){
  GL.pressed=false;GL.vlon=GL.vlat=0;
}
let resetGlobeInput=null;
function globeInput(){
  const el=$('eaGlobeHit'),pts=new Map();
  resetGlobeInput=()=>{pts.clear();stopGlobeMotion()};
  addEventListener('blur',resetGlobeInput);
  let st,moved=0,t0=0,pin=null,last=0;
  const anchor=()=>{
    const [a,b]=pts.values();
    GL.vlon=GL.vlat=0;last=performance.now();
    if(b){
      pin={d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),dist:GL.tdist};
      moved=99;
    }else if(a){
      st={x:a.x,y:a.y,lon:GL.tlon,lat:GL.tlat};pin=null;
    }
  };
  el.addEventListener('pointerdown',e=>{
    el.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    GL.pressed=true;
    if(pts.size===1){
      moved=0;t0=Date.now();
      // 補間先ではなく、実際に画面に見えている経緯度から直接動かす。
      GL.tlon=GL.lon;GL.tlat=GL.lat;GL.tdist=GL.dist;
    }
    anchor();
  });
  el.addEventListener('pointermove',e=>{
    const point=pts.get(e.pointerId);if(!point)return;
    const stamp=performance.now(),dt=Math.max(6,stamp-last);
    const x=e.clientX,y=e.clientY,dx=x-point.x,dy=y-point.y;
    point.x=x;point.y=y;
    if(pts.size===2&&pin){
      const [a,b]=pts.values(),d=Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
      GL.tdist=Math.max(1.3,Math.min(6,pin.dist*pin.d/d));
    }else if(pts.size===1){
      moved=Math.max(moved,Math.abs(x-st.x)+Math.abs(y-st.y));
      if(moved<3)return;
      const k=(GL.tdist-1)*.12;
      GL.handled=true;GL.tlon=st.lon-(x-st.x)*k;
      GL.tlat=Math.max(-70,Math.min(80,st.lat+(y-st.y)*k));
      GL.vlon=Math.max(-175,Math.min(175,GL.vlon*.56-dx*k*440/dt));
      GL.vlat=Math.max(-90,Math.min(90,GL.vlat*.56+dy*k*440/dt));
    }else return;
    last=stamp;GL.repaint=true;GL.movingTo=stamp+130;
  });
  const up=e=>{
    if(!pts.delete(e.pointerId))return;
    if(pts.size){anchor();return}
    const stamp=performance.now();
    GL.pressed=false;GL.holdTo=stamp+1600;
    if(e.type!=='pointerup'||atlasMotion.matches||moved<10||stamp-last>64)stopGlobeMotion();
    if(e.type==='pointerup'&&moved<8&&Date.now()-t0<450)globeTap(e.clientX,e.clientY);
  };
  for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,up);
  el.addEventListener('touchend',atlasTouchEnd,{passive:false});
  el.addEventListener('wheel',e=>{
    e.preventDefault();GL.vlon=GL.vlat=0;
    GL.tdist=Math.max(1.3,Math.min(6,GL.tdist*Math.exp(e.deltaY*.0012)));
    GL.movingTo=performance.now()+145;GL.holdTo=GL.movingTo+1600;GL.repaint=true;
  },{passive:false});
}
function globeTap(x,y){const rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,-(y/innerHeight)*2+1),GL.cam);const h=rc.intersectObject(GL.earth)[0];if(!h||!h.uv)return;
  const lon=h.uv.x*360-180,lat=(h.uv.y-0.5)*180;const m=merc(lon,lat);const id=provAtW(m[0],m[1]);
  setMode('map');V.cx=m[0];V.cy=m[1];V.s=Math.max(2.2,V.s);clampV();if(id!=null){if(EA.found&&alive())EA.found=null;if(EA.found&&EA.found.step===1)foundPick(id);else selectProv(id)}}
function setMode(m){
  stopMapMotion();stopGlobeMotion();resetGlobeInput?.();GL.repaint=true;
  const was=EA.mode;EA.mode=m;$('eaUI').classList.toggle('map',m==='map');
  if(m==='map'){
    // 自転だけなら前回の平面位置を保ち、自分で回した時だけ地球儀の中心を引き継ぐ。
    if(was==='globe'&&GL.handled){
      const [x,y]=merc(GL.lon,GL.lat);V.cx=x;V.cy=y;
    }
    mapResize();EA.dirty=true;
    if(was!=='map')$('eaLegend').classList.remove('on')
  }else{
    const [lon,lat]=unmerc(V.cx,V.cy);
    GL.tlon=lon+360*Math.round((GL.lon-lon)/360);
    GL.tlat=Math.max(-70,Math.min(80,lat));GL.tdist=Math.max(1.6,Math.min(4,3.6/Math.sqrt(V.s)))
  }
  GL.handled=false;atlasTags=[];hud()
}
/* ---------- パネル（同じパネルを描き直すときはスクロール位置をそのまま） ---------- */
let panelVersion=0;
function panel(key,html,tall){panelVersion++;const p=$('eaPanel');p.dataset.screen=key;$('eaMore')?.setAttribute('aria-expanded','false');{const u=$('eaUI');if(u)u.classList.add('pan')}const same=EA.panelKey===key&&p.classList.contains('on');const y=same?p.scrollTop:0;p.innerHTML=html;p.classList.add('on');p.classList.toggle('tall',!!tall);if(!same){p.classList.add('fresh');clearTimeout(EA.freshT);EA.freshT=setTimeout(()=>p.classList.remove('fresh'),800)}p.scrollTop=y;EA.panelKey=key;bindX();
  if(!same){
    if($('eaAdv')&&!$('eaAdv').classList.contains('warn')){$('eaAdv').remove();clearInterval(advTy);clearTimeout(advT)}
    if(key!=='plan'&&EA.plan)cancelMove();
    if(key!=='land:auto')clearTimeout(EA.autoT);
  }
  if(!same&&key!=='found'&&EA.found?.step===2){
    EA.found=EA.found.edit?null:{step:1};
    if(EA.found)hint('ベージュの州をタップ ・ 右上から検索');
    hud();missionCard();timersDock()
  }
  for(const tab of p.querySelectorAll('.ea-tabs button.on')){
    const bar=tab.parentElement;
    if(bar.scrollWidth>bar.clientWidth)bar.scrollLeft=Math.max(0,tab.getBoundingClientRect().left-bar.getBoundingClientRect().left+bar.scrollLeft+(tab.offsetWidth-bar.clientWidth)/2);
    tab.setAttribute('aria-current','page')
  }}
function closePanel(){
  if(EA.panelKey==='plan')cancelMove();
  if(EA.panelKey==='land:auto'){clearTimeout(EA.autoT);$('eaAuto')?.remove()}
  if(EA.panelKey==='found'&&EA.found?.step===2){
    EA.found=EA.found.edit?null:{step:1};
    if(EA.found)hint('ベージュの州をタップ ・ 右上から検索');hud();
    missionCard();timersDock()
  }
  $('eaNav').querySelectorAll('.on').forEach(el=>el.classList.remove('on'));
  panelVersion++;$('eaPanel').classList.remove('on');{const u=$('eaUI');if(u)u.classList.remove('pan')}EA.panelKey=null;EA.army=null;EA.target=null;EA.dirty=true}
function bindX(){$('eaPanel').querySelectorAll('[data-x]').forEach(x=>{if(!x.getAttribute('aria-label')&&(!x.textContent.trim()||x.textContent.trim()==='×'))x.setAttribute('aria-label','閉じる');x.onclick=()=>{H(6);EA.sel=null;closePanel()}})}
let lastTouch=0;document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#eaPanel'))lastTouch=Date.now()},true);
function rerenderPanel(){const k=EA.panelKey;if(!k||!$('eaPanel').classList.contains('on')||Date.now()-lastTouch<2500)return;if(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#eaPanel :is(input,textarea,select,[contenteditable])'))return;
  if(k==='brief'&&alive())nationReport(+document.querySelector('#eaPanel [data-term][aria-pressed=true]')?.dataset.term||24);else if(k.startsWith('prov:'))selectProv(+k.slice(5),EA.provTab,true);else if(k.startsWith('land:'))openLand(k.slice(5),true);else if(k.startsWith('army:')&&k!=='army:branches')openArmy(k.slice(5),true);else if(k==='dip')openDip(true);else if(k.startsWith('ar:'))selectArmy(+k.slice(3),true)}
let pendingDecision=null;
function confirmEa(t,b,okLabel,warn){return new Promise(res=>{
  closeModal();const m=$('eaModal');pendingDecision=res;m.innerHTML='<div class="ea-mc"><div class="ea-ev-b"><h4>'+esc2(t)+'</h4><p>'+esc2(b)+'</p><div class="ea-row"><button class="ea-b '+(warn?'warn':'pri')+' big" id="eaOk">'+esc2(okLabel||'OK')+'</button><button class="ea-b big" id="eaNo">やめる</button></div></div></div>';m.classList.add('on');
  const ok=$('eaOk'),no=$('eaNo');
  m.firstElementChild.setAttribute('role','alertdialog');m.firstElementChild.setAttribute('aria-label',t);
  const ob=new MutationObserver(()=>{if(!ok.isConnected){ob.disconnect();if(pendingDecision===res){pendingDecision=null;res(false)}}});ob.observe(m,{childList:true});
  ok.onclick=()=>{if(pendingDecision!==res)return;H(8);pendingDecision=null;closeModal();res(true)};
  no.onclick=()=>closeModal();
})}
function closeModal(){if(pendingDecision){pendingDecision(false);pendingDecision=null}const m=$('eaModal');m.classList.remove('on','adv-scene','rp-on');m.innerHTML=''}
const resChips=(r,prov)=>'<div class="ea-chips">'+RES.map(k=>{const v=Array.isArray(r)?r[RES.indexOf(k)]:(r||{})[k];if(!v)return '';return '<button class="ea-chip ea-resc" data-resi="'+k+'|'+(prov??'')+'"><i style="background:'+RESC[k]+'"></i>'+RESN[k]+' '+(k==='food'?(+v).toFixed(1):'★'.repeat(Math.max(1,Math.min(3,Math.round(v)))))+' <span style="opacity:.6">ⓘ</span></button>'}).join('')+'</div>';
const unitStr=u=>Object.keys(UNIT).filter(k=>u&&u[k]).map(k=>UNIT[k]+u[k]).join(' ')||'—';
const stLabel=a=>a.status==='move'&&!a.leg_at?'移動中':a.status==='rally'?(a.leg_at?'同時攻撃の出発待ち（あと <span data-cd="'+a.leg_at+'">…</span>）':'招集に参加中（出発待ち）'):a.status==='train'?'訓練中':a.status==='move'?'移動中（次の州まで <span data-cd="'+a.leg_at+'">…</span>）':a.status==='battle'?'戦闘中':'待機中';

/* ---------- 強さの目安 ---------- */
const UST={inf:[2,3,4],art:[4,1.5,3.5],arm:[6,4,6],air:[7,2,15],nav:[5,6,7]};
/* 兵器工房。現在の国に配備した兵器だけを、軍の表示と行軍予想に反映。 */
const fittedWeapon=k=>{
  const st=EA.me?.n?.tech?._forge,id=st?.active?.[k];
  return id?st.designs.find(x=>x.id===id&&x.k===k):null;
};
function weaponFactor(k,i,terr,coast){
  const d=fittedWeapon(k);if(!d)return 1;
  const hit=d.c===0?['plain','desert','grass'].includes(terr):d.c===1?['mount','high','tundra','ice'].includes(terr):d.c===2?['forest','jungle','wet'].includes(terr):coast;
  return 1+(d.stats[i]+(hit?d.boost[i]:0))/100;
}
function weaponPaint(d){
  if(!d.paint)return 'none';
  if(d.paint===5)return 'grayscale(1) contrast(1.08)';
  const src=[24,210,170][d.h],target=[0,352,211,156,276][d.paint];
  return 'hue-rotate('+(target-src)+'deg) saturate(1.6)';
}
const weaponSrc=d=>'geo/forge/'+d.k+d.h+'.webp';
const weaponImg=(d,cls)=>'<img class="'+cls+'" src="'+weaponSrc(d)+'" alt="" style="filter:'+weaponPaint(d)+'">';
function weaponValue(k,i){return +((UST[k][i]*weaponFactor(k,i)).toFixed(2))}
function weaponRow(k,mine){
  const d=mine&&fittedWeapon(k);
  return (d?weaponImg(d,'ea-uim'):unitIcon(k))+'<div class="t"><b>'+UNITF[k]+(d?' ・ '+esc2(d.name):'')+'</b><small>攻'+(d?weaponValue(k,0):UST[k][0])+'・守'+(d?weaponValue(k,1):UST[k][1])+(d?'・速'+weaponValue(k,2):'')+'</small></div>';
}
const weaponSprites=new Map();
function weaponSprite(k){
  const d=fittedWeapon(k);if(!d)return null;
  const key=k+d.h+':'+d.paint;
  if(weaponSprites.has(key))return weaponSprites.get(key);
  weaponSprites.set(key,null);
  const im=new Image();
  im.onload=()=>{
    const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
    canvas.width=96;canvas.height=Math.max(1,Math.round(96*im.naturalHeight/im.naturalWidth));
    g.filter=weaponPaint(d);g.drawImage(im,0,0,canvas.width,canvas.height);
    weaponSprites.set(key,canvas);EA.dirty=true;
  };
  im.onerror=()=>weaponSprites.delete(key);im.src=weaponSrc(d);return null;
}
function forgeEntry(){
  const d=fittedWeapon('arm')||fittedWeapon('art')||fittedWeapon('air')||fittedWeapon('nav');
  return '<button id="fgEntry" type="button"><span><b>兵器工房</b><small>'+(d?'配備中　'+esc2(d.name):'パーツを組んで専用機を作る')+'</small></span>'+weaponImg(d||{k:'arm',h:0},'')+ico('back',18)+'</button>';
}
async function visitForge(tab){
  const s=generation,was=EA.panelKey;
  try{
    const {openForge}=await import('./earth-forge.js?v=3');
    if(s!==generation||was!==EA.panelKey||!EA.on||!alive())return;
    openForge({EA,$,esc:esc2,panel,back:()=>openArmy(tab),refreshMe,hud,sb,H,SFX,paint:weaponPaint});
  }catch(e){console.warn('兵器工房',e);toast('工房を開けませんでした。通信を確認してね')}
}
function weaponForecast(a,p){
  if(!EA.me?.n?.tech?._forge||a.k!==myKey())return '';
  const bonuses=[];
  for(const k of ['arm','art','air','nav']){
    if(!a.units[k]||k==='nav'&&!p.coast)continue;
    const d=fittedWeapon(k);
    if(d&&d.boost[0]&&weaponFactor(k,0,p.terr,p.coast)>weaponFactor(k,0))
      bonuses.push('<span class="ea-chip good">'+esc2(d.name)+' 発動 ・ 火力 +'+d.boost[0]+'%</span>');
  }
  return bonuses.join('');
}
function armyAtk(a,terr,coast){const t=a.k===myKey()?EA.me?.n?.tech||{}:{};let s=0;for(const k in a.units){let m=1;if(k==='arm')m={mount:.5,jungle:.55,forest:.7,wet:.6,desert:1.1}[terr]||1;if(k==='art'&&terr==='mount')m=.8;if(k==='air'&&terr==='jungle')m=.8;if(k==='nav'&&coast===false)m=0;if(a.k===myKey())m*=weaponFactor(k,0,terr,coast);s+=a.units[k]*UST[k][0]*m*(1+.06*((k==='air'||k==='nav'?t.navy:t.army)|0))}return s*(a.hp??1)}
const TM={mount:1.6,jungle:1.4,wet:1.3,high:1.25,forest:1.25,tundra:1.15,ice:1.3};
function defEst(id,pi){const p=P[id];if(!pi)return null;if(pi.mil>0)return pi.mil_hp*2*(TM[p.terr]||1);if(pi.gar==null)return null;return pi.gar*2*(1+.4*((pi.b||{}).fort|0))*(TM[p.terr]||1)*(p.pop>5e6?1.2:1)}
function oddsChip(att,def){if(def==null)return '';const r=att/Math.max(.1,def);return oddsChip0(r,att,def)+'<small class="ea-odn" style="display:inline-block;font-size:10px;opacity:.6;margin-left:4px" title="体力・守りの施設・地形・援軍で結果は変わります">攻撃力だけの目安</small>'}
function oddsChip0(r,att,def){return r>=1.6?'<span class="ea-chip good">'+ico('check',12)+'優勢</span>':r>=1?'<span class="ea-chip gold">互角</span>':'<span class="ea-chip bad">劣勢（あと'+Math.ceil(def-att)+'の攻撃力）</span>'}

/* ---------- 州 ---------- */
const PI={},provinceRequest=new Map();
function syncArmySight(prior,w){
  if(!prior)return;
  const key=EA.panelKey||'';
  const id=key.startsWith('send:')?+key.slice(5):key==='plan'?EA.plan?.dest:null;
  if(id==null||!!prior.sight?.includes(id)===!!w.sight?.includes(id))return;
  if(key==='plan'){
    cancelMove();closePanel();advSay('視界が変わりました。もう一度行き先を確認してください');return
  }
  const panel=$('eaPanel');
  if(panel.querySelector('[data-sa]:disabled')){closePanel();return}
  sendArmyList(id,[...panel.querySelectorAll('[data-sa]:checked')].map(x=>+x.dataset.sa))
}
async function fetchPI(id){
  const token=Symbol(),scope=generation,owner=ownerOf(id);
  provinceRequest.set(id,token);
  const r=await rpc('geo_pinfo',{p_id:id},true);
  if(r&&r.ok!==false&&String(owner).startsWith('u:')&&owner!==myKey()&&!isPlayerWorld()){try{r.cg=await rpc('geo_cap_guard',{p_id:id},true)}catch(e){}}
  if(provinceRequest.get(id)!==token)return;
  provinceRequest.delete(id);
  if(!r||r.ok===false||scope!==generation||owner!==ownerOf(id))return;
  if(r.observed===true&&!EA.world?.sight?.includes(id))return;
  {PI[id]={...r,at:Date.now()};if(EA.panelKey==='prov:'+id)selectProv(id,EA.provTab,true);else if(EA.panelKey==='send:'+id&&$('eaPanel').classList.contains('on')&&!$('eaPanel').querySelector('[data-sa]:disabled')){const ck=[...$('eaPanel').querySelectorAll('[data-sa]')].filter(x=>x.checked).map(x=>+x.dataset.sa);sendArmyList(id,ck)}}}
function selectProv(id,tab,quiet){EA.sel=id;EA.army=null;EA.target=null;EA.dirty=true;if(!quiet){H(5);if(!PI[id]||Date.now()-PI[id].at>4000)fetchPI(id)}
  if(tab)EA.provTab=tab;else if(!quiet)EA.provTab=null;
  const p=P[id];const k=ownerOf(id);const mk=myKey();const mine=k===mk;const pi=PI[id];const ml=EA.mil.get(id)||0;const cl=EA.claims.get(id);
  const head='<div class="ea-ph">'+(k==='x'?'<span class="ea-dot" style="background:'+(ml?'#e1503f':XCOL)+'"></span>':keyBadge(k,28,19))+'<h3>'+esc2(p.name)+'<small>'+esc2(p.cn)+' ・ '+esc2(k==='x'?(ml?'武装勢力の拠点':'まだ誰も治めていない土地'):keyName(k)+(k.startsWith('c:')?'（CPU）':''))+' ・ '+TERN[p.terr]+(p.coast?' ・ 海ぞい':'')+'</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>';
  let h=head+'<div class="ea-grid g3"><div><small>人口</small><b>'+fp(p.pop)+'</b></div><div><small>GDP（年）</small><b id="sgGDP">'+fm(p.gdp)+'</b></div><div><small>'+(ml?'武装勢力':'守備力')+'</small><b>'+(ml?'Lv'+ml+(pi?'・'+pi.mil_hp:''):pi?pi.gar==null?'未確認':Math.round(defEst(id,pi)):'…')+'</b></div></div>'+resChips(p.res,id);
  if(EA.rad?.has(id)){
    if(!quiet&&Date.now()-radChecked>5000)refreshRad();
    h+='<div class="ea-sec">'+ico('clock',15)+'汚染のため利用停止中</div><p style="font-size:13px;line-height:1.65;margin:0 0 8px">汚染が解けるまで建国・開拓・建設・訓練はできません。地図では、黄土色の斜線と点線のふちで表しています。</p>';
    panel('prov:'+id,h);return
  }
  if(alive()&&k!=='x'&&EA.siege)h+='<button type="button" id="sgBadge" hidden></button>';
  if(!alive()&&k==='x'&&!ml&&!cl){h+='<div class="ea-row"><button class="ea-b pri big shine" id="eaFoundHere">'+ico('flag')+'ここで建国する</button></div>';panel('prov:'+id,h);$('eaFoundHere').onclick=()=>foundPick(id);return}
  if(mine){const tb=EA.provTab||'fac';
    h+='<div class="ea-tabs">'+[['fac','施設','gov'],['make','生産','camp'],['army','部隊','sword']].map(t=>'<button data-pt="'+t[0]+'" class="'+(tb===t[0]?'on':'')+'">'+ico(t[2],15)+t[1]+'</button>').join('')+(((EA.me||{}).n||{}).capital===id?'<span class="ea-chip gold" style="margin-left:auto">'+ico('home',12)+'首都</span>':'')+'</div>';
    if(tb==='fac')h+=facGrid(id);else if(tb==='make')h+=makeList(id);else h+=armiesHere(id,pi);
    if(((EA.me||{}).n||{}).capital!==id&&tb==='fac')h+='<div class="ea-row"><button class="ea-b" id="eaCap">'+ico('home')+'ここを首都にする</button></div>';
    panel('prov:'+id,h,true);bindProv(id);return}
  if(k==='x'){
    if(cl){const by=cl[1];h+='<div class="ea-sec">'+ico('flag',14)+(by===mk?'開拓中':'ほかの国が開拓中')+'</div><div class="ea-li"><span class="ea-ui">'+ico('clock')+'</span><div class="t"><b>'+esc2(keyName(by))+'</b><small>のこり <span data-cd="'+cl[3]+'">…</span></small></div></div>'+(by===mk?'<div class="ea-row"><button class="ea-b" id="eaClSp">'+ico('bolt')+'短縮する</button></div>':'')}
    else if(ml){const de=pi?defEst(id,pi):null;h+='<div class="ea-sec" style="color:#ffb3a8">'+ico('mil',15)+'武装勢力 Lv'+ml+'</div><p style="font-size:12.5px;line-height:1.65;opacity:.9;margin:0 0 6px">この土地は武装勢力がおさえています。軍を送って勝てば、この土地と戦利品（お金・勲章・資源）が手に入ります。'+(de?'<br>守りの強さ：<b>'+de.toFixed(1)+'</b>（地形'+TERN[p.terr]+'）':'')+'</p>'+
      (alive()?'<div class="ea-row"><button class="ea-b warn big shine" id="eaSend">'+ico('sword')+'軍を送って討伐する</button></div>':'')}
    else if(alive()){const adj=adjMine(id);const cost=pi&&pi.claim_cost!=null?pi.claim_cost:Math.min(4000,Math.round(80+p.gdp*.003+Math.sqrt(Math.max(1,p.area))*2));const ce=claimEst(id),secs=ce.secs;
      h+=adj?'<div class="ea-row"><button class="ea-b ok big shine" id="eaClaim">'+ico('flag')+'開拓団を送る（'+fm(cost)+'・約'+ftime(secs)+'）</button></div><p style="font-size:11.5px;opacity:.75;margin:0">'+(ce.src!=null?'いちばん近い<b>'+esc2(P[ce.src].name)+'</b>から出発（'+Math.round(ce.km)+'km・移動 約'+ftime(Math.round(ce.tr))+'）。':'')+'着いたら土地をととのえて、人口とGDPがそのまま国のものになります。</p>':'<p style="font-size:12.5px;opacity:.8">開拓できるのは自分の土地のとなりだけです（海の向こうは造船所のある州から）。</p>'}}
  else if(k.startsWith('c:')){const code=k.slice(2);const war=isWar(mk,k),r=relOf(mk,k);const op=pi&&pi.op!=null?pi.op:50;h+=cpuWarH(k);
    h+='<div class="ea-sec">'+ico('dip',14)+'関係 '+Math.round(op)+' / 100 '+[war?'<span class="ea-chip bad">戦争中</span>':'',r.ally?'<span class="ea-chip good">同盟</span>':'',r.nap?'<span class="ea-chip">不可侵</span>':'',r.trade?'<span class="ea-chip">貿易</span>':''].join('')+'</div><div class="ea-bar"><u style="width:'+op+'%"></u></div>';
    if(alive()){if(war)h+='<div class="ea-row"><button class="ea-b warn big shine" id="eaSend">'+ico('sword')+'軍を送って攻める</button></div><div class="ea-row"><button class="ea-b" data-d="peace">講和する</button></div>';
      else h+='<div class="ea-row"><button class="ea-b ok big" id="eaCdip">'+ico('dip',15)+'外交・貿易（関係を上げる・資源の売り買い）</button></div><div class="ea-row"><button class="ea-b warn" data-d="war">'+ico('sword',15)+'宣戦布告</button><button class="ea-b" data-d="aid">'+ico('coin',15)+'援助</button></div><div class="ea-row">'+(r.trade?'':'<button class="ea-b" data-d="trade">貿易協定（35）</button>')+(r.nap?'':'<button class="ea-b" data-d="nap">不可侵（40）</button>')+(r.ally?'':'<button class="ea-b" data-d="ally">同盟（75）</button>')+'</div>'+((r.ally||r.nap||r.trade)?'<div class="ea-row">'+(r.ally?'<button class="ea-b warn" data-d="cancel_ally">同盟を解消</button>':'')+(r.nap?'<button class="ea-b warn" data-d="cancel_nap">不可侵を破棄</button>':'')+(r.trade?'<button class="ea-b" data-d="cancel_trade">貿易協定をやめる</button>':'')+'</div>':'')+(pi&&pi.buy?'<div class="ea-row"><button class="ea-b" data-d="buy">この州を買う（'+fm(pi.buy)+'）</button></div>':'')+'<p style="font-size:11.5px;opacity:.7;margin:0">（ ）は必要な関係の値。「外交・貿易」で関係を上げられます。</p>'}}
  else{const N=(EA.nat||{})[k]||{};const war=isWar(mk,k),r=relOf(mk,k);const myAllyBq=((EA.me&&EA.me.allies)||[]).find(a=>a.k===k);
    h+='<div class="ea-sec">'+ico('crown',14)+esc2(N.title||'元首')+' '+esc2(N.leader||'')+(N.prot?' <span class="ea-chip">保護期間</span>':'')+'</div>'+(N.motto?'<p style="font-size:12px;opacity:.8;margin:0 0 6px">「'+esc2(N.motto)+'」</p>':'');if(alive()&&k.startsWith('u:'))h+='<div class="ea-row"><button class="ea-b" data-chat="'+k+'">'+ico('chat',15)+'メッセージを送る</button></div>';
    if(alive()){if(war)h+='<div class="ea-row"><button class="ea-b warn big" id="eaSend">'+ico('sword')+'軍を送って攻める</button><button class="ea-b" data-d="peace">講和を提案</button></div>';
      else h+='<div class="ea-row">'+(r.ally?'':'<button class="ea-b" data-d="ally">同盟を提案</button>')+(r.trade?'':'<button class="ea-b" data-d="trade">貿易を提案</button>')+(r.nap?'':'<button class="ea-b" data-d="nap">不可侵を提案</button>')+'</div>'+((r.ally||r.nap||r.trade)?'<div class="ea-row">'+(r.ally?'<button class="ea-b warn" data-d="cancel_ally">同盟を解消</button>':'')+(r.nap?'<button class="ea-b warn" data-d="cancel_nap">不可侵を破棄</button>':'')+(r.trade?'<button class="ea-b" data-d="cancel_trade">貿易協定をやめる</button>':'')+'</div>':'')+'<div class="ea-row"><button class="ea-b" data-d="aid">'+ico('coin',15)+'援助</button><button class="ea-b warn" data-d="war">宣戦布告</button></div><div class="ea-row"><button class="ea-b" data-rg="gift">'+ico('gift',15)+'資源を贈る</button><button class="ea-b ok" data-rg="resoffer">'+ico('coin',15)+'資源を売る（貿易）</button></div>'+(myAllyBq&&myAllyBq.bq?'<div class="ea-row"><button class="ea-b ok" id="eaAllyHelp">'+ico('hand')+'工事を手伝う（'+myAllyBq.bq+'件）</button></div>':'')}}
  if(k.startsWith('u:')&&pi&&pi.cg&&pi.cg.cap)h+=capGuardH(pi.cg);
  h+=armiesHere(id,pi,true);
  panel('prov:'+id,h);bindProv(id)}
/* v309：首都の不在保護を見えるように */
function capGuardH(g){const hr=g.hours|0,mn=g.mins|0,left=hr>48?'あと約'+Math.round(hr/24)+'日':(mn>0&&mn<60)?'あと約'+mn+'分':'あと約'+Math.max(1,hr)+'時間';
  const [cls,t,s]=g.online?['open','この国の首都（持ち主が遊んでいます）','いまは攻めて占領できます。ただ、軍が着いて勝つ前に持ち主がやめると、不在保護にもどることがあります。']:g.open?['open','首都を占領できます','7日間地球戦争を遊んでいない国です。攻めて首都を占領できます。']:['wait','首都は不在保護中（'+left+'）','持ち主が7日間地球戦争を遊ばないと、首都も占領できるようになります。持ち主がもどってくると、時間はまたのびます。'];
  return '<div class="ea-capg '+cls+'"><span class="ea-ui">'+ico(cls==='open'?'sword':'clock',15)+'</span><div><b>'+t+'</b><small>'+s+'</small></div></div>'}
function armiesHere(id,pi,mini){const L=(EA.world&&EA.world.armies||[]).filter(a=>a.prov===id);if(!L.length&&!EA.world?.sight?.includes(id))return '<p class="ea-note">視界外で他国の軍は未確認です。通常は隣の州まで、航空団を含む偵察部隊は2州先まで見えます。</p>';
  if(!L.length)return mini?'':'<p style="font-size:12.5px;opacity:.7">この州に軍はいません。「生産」で作りましょう。</p>';
  const mk0=myKey();L.sort((x,y)=>(y.k===mk0)-(x.k===mk0));
  return '<div class="ea-sec">'+ico('sword',14)+'この州の軍</div><div class="ea-list">'+L.map(a=>{const mine=a.k===mk0;const hp=typeof a.hp==='number'?a.hp:1;const own=mine?'':esc2(keyName(a.k))+(String(a.k).startsWith('c:')?'（CPU）':'')+' ・ ';return '<button class="ea-li" '+(mine?'data-ar="'+a.id+'"':'')+'>'+keyBadge(a.k)+'<div class="t"><b>'+esc2(a.name||'軍')+(a.ck?' <span style="color:#ffcf4a">★</span>':'')+'</b><small>'+own+unitStr(a.units)+' ・ '+stLabel(a)+(hp<.995?' ・ <span style="color:'+(hp<.4?'#ff7a6b':'inherit')+'">体力'+Math.round(hp*100)+'%</span>':'')+'</small></div>'+(mine?ico('up',16):'')+'</button>'}).join('')+'</div>'}
function bindProv(id){const pn=$('eaPanel');EA.siege?.bind(id);
  pn.querySelectorAll('[data-pt]').forEach(b=>b.onclick=()=>{H(5);selectProv(id,b.dataset.pt,true)});
  pn.querySelectorAll('[data-fk]').forEach(b=>b.onclick=()=>{H(6);facDetail(id,b.dataset.fk)});pn.querySelectorAll('[data-pplan]').forEach(b=>b.onclick=()=>{H(6);provPlanSheet(id)});
  pn.querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>{H(6);trainDlg(id,b.dataset.mk)});
  pn.querySelectorAll('[data-ar]').forEach(b=>b.onclick=()=>selectArmy(+b.dataset.ar));
  pn.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>dipAct(ownerOf(id),b.dataset.d,id));pn.querySelectorAll('[data-wa]').forEach(b=>b.onclick=()=>{const [x,y]=b.dataset.wa.split('|');warGo(x,y)});
  const cd=$('eaCdip');if(cd)cd.onclick=()=>{H(6);cpuDip(ownerOf(id).slice(2),id)};
  pn.querySelectorAll('[data-rg]').forEach(b=>b.onclick=()=>{H(6);resPick(ownerOf(id),b.dataset.rg,id)});
  const c=$('eaCap');if(c)c.onclick=async()=>{if(!await confirmEa('首都を移す','政府庁舎は新しい首都へ引っ越します（レベルが1つ下がり、安定度も少し下がります）','移す'))return;const r=await rpc('geo_set',{p:{capital:id}});if(r&&r.ok){advSay(P[id].name+'を新しい首都にしました');await refreshAll()}};
  const cl=$('eaClaim');if(cl)cl.onclick=async()=>{cl.disabled=true;const r=await rpc('geo_claim',{p_prov:id});if(r&&r.ok){SFX('open');H([8,30,8]);advSay('開拓団が'+(r.from!=null&&P[r.from]?P[r.from].name+'を':'')+'出発しました（'+(r.km||0)+'km）。'+ftime(r.secs)+'ほどで'+P[id].name+'はあなたの土地です');await refreshAll()}else cl.disabled=false};
  const cs=$('eaClSp');if(cs)cs.onclick=()=>{const t=timerList().find(x=>x.kind==='cl'&&x.id===id);if(t)timerAct(t)};
  const sd=$('eaSend');if(sd){sd.onclick=()=>sendArmyList(id);if(EA.alli&&!EA.alli.none){const rw=document.createElement('div');rw.className='ea-row';rw.innerHTML='<button class="ea-b gold" id="eaRally">📣 連合軍で招集（仲間と同時に攻める）</button>';sd.parentNode.after(rw);$('eaRally').onclick=()=>{H(6);rallyStart(id)}}else if(!EA.alli)alliLoad()}
  const hp=$('eaAllyHelp');if(hp)hp.onclick=async()=>{const r=await rpc('geo_help',{p_target:ownerOf(id)});if(r&&r.ok){SFX('win');advSay('同盟国の工事を'+r.n+'件手伝いました（勲章+1）');await refreshAll()}};
  const f=$('eaFoundHere');if(f)f.onclick=()=>foundPick(id)}

/* ---------- 施設 ---------- */
function facState(id,k){const p=P[id];const lv=facLv(id,k);const gl=govLv();const fd=(EA.me.fdef||{})[k]||{};const busy=(EA.me.bq||[]).find(q=>q.prov===id);
  let lock='';if(k==='gov'&&((EA.me||{}).n||{}).capital!==id)lock='首都だけ';else if(k!=='gov'&&gl<(fd.g|0))lock='政府庁舎Lv'+fd.g;else if(k!=='gov'&&lv+1>Math.max(1,gl)&&lv<10)lock='政府庁舎Lv'+(lv+1);else if(k==='yard'&&!p.coast)lock='海ぞいだけ';else if(k==='mine'&&!(p.res||[]).slice(1).some(v=>v>0)&&lv===0)lock='資源なし';
  return {lv,lock,busy:busy&&busy.k===k?busy:null,other:busy&&busy.k!==k?busy:null,fd}}
function facCost(id,k,lv){const fd=(EA.me.fdef||{})[k]||{};const N=EA.me.n;const inf=((N.tech||{}).infra)|0;const gm=N.gov==='fed'?.85:1;return {m:Math.round(((fd.c||0)+(k==='ind'?P[id].gdp*.002:0))*Math.pow(lv,1.7)*gm*(1-.05*inf)),s:Math.round((fd.t||30)*Math.pow(1.6,lv-1)*gm*(1-.05*inf)),r:fd.r||null}}
function facGrid(id){const hl=EA.hlFac;let h='<div class="ea-fgrid">';
  FAC.forEach(k=>{if(k==='gov'&&((EA.me||{}).n||{}).capital!==id&&!facLv(id,'gov'))return;const st=facState(id,k);
    h+='<button class="ea-fc'+(st.lock&&!st.lv?' lock':'')+(st.busy?' busy':'')+(hl===k?' hl':'')+'" data-fk="'+k+'">'+(st.lv?'<span class="lv">Lv'+st.lv+'</span>':'')+facIcon(k)+'<b>'+FACN[k]+'</b><small>'+(st.busy?'<span data-cd="'+st.busy.done+'">…</span>':st.lv>=10?'最大':st.lock?ico('lock',10)+' '+esc2(st.lock):st.other?'ほかの工事中':st.lv?'強化できる':'未建設')+'</small></button>'});
  return h+'</div><div class="ea-row" style="margin-top:8px"><button class="ea-b gold" data-pplan="1">🏗 この州の施設をまとめて整備（建てる・上げる）</button></div><p style="font-size:11px;opacity:.65;margin:8px 0 0">工事は国全体で同時に'+(2+(((EA.me.n.tech||{}).admin|0)>=3?1:0)+(((EA.me.n.tech||{}).admin|0)>=7?1:0))+'つまで。施設のレベルは政府庁舎のレベルまで上げられます。</p>'}
function resourceGaps(stock,needs,count){
  return Object.keys(needs||{}).map(k=>{
    const short=Math.ceil((needs[k]*count-(stock?.[k]||0))*10-1e-7)/10;
    return short>0?RESN[k]+' '+short:''
  }).filter(Boolean)
}
function facDetail(id,k){const st=facState(id,k);const nx=st.lv+1;const c=facCost(id,k,nx);const N=EA.me.n;const res=c.r?Object.keys(c.r).map(x=>RESN[x]+' '+(c.r[x]*nx)).join('・'):'';
  const uk=Object.keys(UFAC).find(u=>UFAC[u]===k);
  const missing=resourceGaps(N.res,c.r,nx);if(N.money<c.m)missing.unshift(fm(c.m-N.money));
  let h='<div class="ea-ph">'+facIcon(k,26)+'<h3>'+FACN[k]+(st.lv?' Lv'+st.lv:'')+'<small>'+esc2(P[id].name)+'</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div><p style="font-size:13px;line-height:1.7;opacity:.9;margin:2px 0 10px">'+FACE[k]+'</p>';
  if(st.busy)h+='<div class="ea-li"><span class="ea-ui">'+ico('clock')+'</span><div class="t"><b>Lv'+st.busy.lvl+'へ工事中</b><small>のこり <span data-cd="'+st.busy.done+'">…</span></small></div></div><div class="ea-row"><button class="ea-b" id="eaSp">'+ico('bolt')+'短縮する</button></div>';
  else if(st.lv>=10)h+='<div class="ea-chip gold">最大レベルです</div>';
  else if(st.lock)h+='<div class="ea-li"><span class="ea-ui">'+ico('lock')+'</span><div class="t"><b>'+esc2(st.lock)+'が必要</b><small>'+(st.lock.startsWith('政府')?'首都の政府庁舎を強化しよう':'この州ではつくれません')+'</small></div>'+(st.lock.startsWith('政府')?'<button class="ea-b" id="eaGoGov">首都へ</button>':'')+'</div>';
  else h+='<div class="ea-grid g3"><div><small>費用</small><b>'+fm(c.m)+'</b></div><div><small>時間</small><b>'+ftime(c.s)+'</b></div><div><small>資源</small><b style="font-size:12px">'+(res||'なし')+'</b></div></div>'+(st.other?'<p style="font-size:12px;color:#ffcf7a">この州ではいま「'+FACN[st.other.k]+'」の工事中です。</p>':'')+
    (missing.length?'<p class="ea-note" style="color:#ffcf7a">あと '+missing.join('・')+' 必要です</p>':'')+
    '<div class="ea-row"><button class="ea-b '+(!missing.length&&!st.other?'pri shine':'')+' big" id="eaDoB"'+(st.other?' disabled':'')+'>'+ico('up')+(st.lv?'Lv'+nx+'に強化する':'建てる')+'</button></div>';
  if(uk&&st.lv)h+='<div class="ea-row"><button class="ea-b ok" id="eaMk">'+unitIcon(uk,16)+UNITF[uk]+'をつくる</button></div>';
  panel('fac:'+id+':'+k,h);
  const b=$('eaDoB');if(b)b.onclick=async()=>{b.disabled=true;const r=await rpc('geo_build',{p_prov:id,p_kind:k});if(r&&r.ok){SFX('open');H([8,30,8]);floatProv(id,FACN[k]+' 工事開始','#ffe08a');advSay(FACN[k]+'の工事を始めました。'+ftime(r.secs)+'で完成します'+(r.secs<=60?'（1分以内なのですぐ無料で完成できます）':''));EA.hlFac=null;await refreshMe();if(EA.panelKey==='fac:'+id+':'+k)selectProv(id,'fac',true)}else{b.disabled=false;if(r&&r.need==='gov')setTimeout(()=>{if(EA.panelKey!=='fac:'+id+':'+k||!alive())return;const c=P[EA.me.n.capital];EA.hlFac='gov';selectProv(c.id,'fac')},900)}};
  const sp=$('eaSp');if(sp)sp.onclick=()=>{const t=timerList().find(x=>x.kind==='bq'&&x.prov===id);if(t)timerAct(t)};
  const gg=$('eaGoGov');if(gg)gg.onclick=()=>{EA.hlFac='gov';const c=P[EA.me.n.capital];setMode('map');flyTo(c.lon,c.lat,3);selectProv(c.id,'fac')};
  const mk=$('eaMk');if(mk)mk.onclick=()=>trainDlg(id,uk)}

/* ---------- 生産 ---------- */
function makeList(id){const L=Object.keys(UFAC).filter(u=>facLv(id,UFAC[u])>0);const tq=(EA.me.tq||[]).filter(q=>q.prov===id);
  let h='';if(tq.length)h+='<div class="ea-sec">'+ico('clock',14)+'生産中</div><div class="ea-list">'+tq.map(q=>'<div class="ea-li">'+unitIcon(q.unit)+'<div class="t"><b>'+UNITF[q.unit]+' ×'+q.n+'</b><small>のこり <span data-cd="'+q.done+'">…</span></small></div></div>').join('')+'</div>';
  if(!L.length)return h+'<p style="font-size:12.5px;line-height:1.7;opacity:.85">この州には部隊をつくる施設がありません。「施設」から<b>陸軍訓練所</b>（歩兵）や<b>兵器工場</b>（砲兵）を建てましょう。</p>';
  return h+'<div class="ea-sec">'+ico('camp',14)+'つくれる部隊</div><div class="ea-list">'+L.map(u=>{const U=(EA.me.units||[]).find(x=>x.k===u)||{};const busy=tq.some(q=>q.unit===u);return '<button class="ea-li" data-mk="'+u+'">'+unitIcon(u)+'<div class="t"><b>'+UNITF[u]+'</b><small>攻'+U.atk+'・守'+U.def+' ・ '+fm(U.cost)+'・人的資源'+U.mp+'千人'+(busy?' ・ 生産中':'')+'</small></div>'+ico('plus',16)+'</button>'}).join('')+'</div>'}
function trainDlg(id,u){const U=(EA.me.units||[]).find(x=>x.k===u);if(!U)return;const flv=facLv(id,UFAC[u]);const N=EA.me.n;const vmax=5+5*flv;const gm={soc:.85,mil:.9,rep:.95}[N.gov]||1;
  const capM=Math.floor(N.money/(U.cost*gm)),capP=U.mp?Math.floor(N.mp/U.mp):vmax;let capR=99;for(const r in U.res)if(U.res[r]>0)capR=Math.min(capR,Math.floor(((N.res||{})[r]||0)/U.res[r]));
  let n=Math.max(1,Math.min(vmax,capM,capP,capR,5));
  const draw=()=>{const secs=Math.max(5,Math.round(U.train*n*(1-.07*(flv-1))));const res=Object.keys(U.res||{}).map(r=>RESN[r]+' '+(U.res[r]*n)).join('・');const capA=Math.max(0,Math.min(vmax,capM,capP,capR)),lack=resourceGaps(N.res,U.res,n);if(capM<n)lack.push(fm(Math.ceil(U.cost*n*gm-N.money)));if(capP<n)lack.push('人的資源 '+Math.ceil(U.mp*n-N.mp)+'千人');
    panel('mk:'+id+':'+u,'<div class="ea-ph">'+(fittedWeapon(u)?weaponImg(fittedWeapon(u),'ea-uim'):unitIcon(u,22))+'<h3>'+UNITF[u]+'をつくる<small>'+(fittedWeapon(u)?esc2(fittedWeapon(u).name)+' 配備中 ・ ':'')+esc2(P[id].name)+' の'+FACN[UFAC[u]]+' Lv'+flv+'（1回に'+vmax+'まで）</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>'+
      '<div class="ea-grid g3"><div><small>攻撃</small><b>'+(fittedWeapon(u)?weaponValue(u,0):U.atk)+'</b></div><div><small>防御</small><b>'+(fittedWeapon(u)?weaponValue(u,1):U.def)+'</b></div><div><small>速さ</small><b>'+(fittedWeapon(u)?weaponValue(u,2):U.spd)+'</b></div></div>'+
      '<div style="display:flex;align-items:center;justify-content:space-between;margin:10px 0"><div class="ea-stepper"><button id="eaM">−</button><b id="eaN">'+n+'</b><button id="eaP">＋</button></div><button class="ea-b" id="eaMax">最大</button></div>'+
      '<div class="ea-grid"><div><small>費用</small><b>'+fm(U.cost*n*gm)+'</b></div><div><small>時間</small><b>'+ftime(secs)+'</b></div><div><small>人的資源</small><b>'+U.mp*n+'千人 <span style="opacity:.6;font-size:11px">（いま'+Math.floor(N.mp)+'）</span></b></div><div><small>資源</small><b style="font-size:12px">'+(res||'なし')+'</b></div></div>'+
      (lack.length?'<p style="font-size:12px;color:#ffb3a8;margin:4px 0 0;line-height:1.6">'+ico('lock',13)+' '+lack.join('・')+'が足りません'+(capA>0?'（いまは最大'+capA+'まで）':'（いまはつくれません）')+'</p>':'')+'<div class="ea-row"><button class="ea-b '+(lack.length?'':'pri shine ')+'big" id="eaGo"'+(lack.length?' disabled':'')+'>'+ico('camp')+n+'つくる</button></div><p style="font-size:11px;opacity:.65;margin:0">できた部隊はこの州の軍に加わります。人的資源は時間で回復します。</p>');
    _dis('eaM',n<=1);_dis('eaP',n>=vmax);_dis('eaMax',!capA||capA===n);
    $('eaM').onclick=()=>{n=Math.max(1,n-1);draw()};$('eaP').onclick=()=>{n=Math.min(vmax,n+1);draw()};$('eaMax').onclick=()=>{n=Math.max(1,Math.min(vmax,capM,capP,capR));draw()};
    const gb=$('eaGo');gb.onclick=async()=>{if(gb.disabled)return;gb.disabled=true;
      const controls=['eaP','eaM','eaMax'].map($);controls.forEach(x=>x.disabled=true);
      const r=await rpc('geo_train',{p_prov:id,p_unit:u,p_n:n});if(r&&r.ok){SFX('open');H([8,30,8]);floatProv(id,UNIT[u]+'×'+n+' 生産開始','#9fd0ff');advSay(UNITF[u]+'×'+n+'の生産を始めました。'+ftime(r.secs)+'で完成します');await refreshMe();if(EA.panelKey==='mk:'+id+':'+u)selectProv(id,'make',true)}else if(gb.isConnected)draw()}};draw()}

/* ---------- 軍 ---------- */
function armyEtaH(a){try{if(!a.path||!a.path.length||!a.leg_at)return '';const st=Math.max(1,a.step|0);let r=Math.max(0,(new Date(a.leg_at).getTime()-srvNow())/1000);for(let i=st-1;i<a.path.length-1;i++){if(!P[a.path[i]]||!P[a.path[i+1]])return '';r+=legSec(a.units,a.path[i],a.path[i+1])*(a.ck===3?.75:1)}const d=P[a.path[a.path.length-1]];if(!d)return '';const ok=ownerOf(d.id!=null?d.id:a.path[a.path.length-1]);return '<div class="ea-note" style="font-size:12px;margin:6px 2px 0">🏁 行き先 <b>'+esc2(d.name)+'</b>（あと'+Math.max(0,a.path.length-st+1)+'州）・ 到着まで約'+ftime(r)+etaClock(r)+(ok&&ok!=='x'&&ok!==myKey()&&isWar(myKey(),ok)?' ・ 着いたら戦闘':'')+'</div>'}catch(e){return ''}}
function armyRemSec(a){try{if(!a.path||!a.path.length||!a.leg_at)return null;const st=Math.max(1,a.step|0);let r=Math.max(0,(new Date(a.leg_at).getTime()-srvNow())/1000);for(let i=st-1;i<a.path.length-1;i++){if(!P[a.path[i]]||!P[a.path[i+1]])return null;r+=legSec(a.units,a.path[i],a.path[i+1])*(a.ck===3?.75:1)}return r}catch(e){return null}}
function healEtaH(a){try{const ok=ownerOf(a.prov),mk=myKey();if(!(ok===mk||(ok&&ok.startsWith('u:')&&isAlly(mk,ok))))return '🩹 ここは自分の土地ではないので回復しません。自分か同盟国の土地に移ると回復します';const f=facLv(a.prov,'camp')>0||facLv(a.prov,'fort')>0;const m=Math.ceil((1-a.hp)/(f?.04:.02));return '🩹 待機中は毎分'+(f?4:2)+'%回復'+(f?'（訓練所・要塞あり）':'（訓練所・要塞がある土地なら4%）')+' ・ 全回復まで約'+ftime(m*60)+etaClock(m*60)}catch(e){return '🩹 自分の土地で待機中は毎分2%回復（訓練所・要塞がある土地なら4%）'}}
/* v261：通信の返事が来たときに、もう別の軍や別の画面を開いていたら、古い軍の画面で上書きしない */
function arStill(id){const p=$('eaPanel');return !!(p&&p.classList.contains('on')&&EA.panelKey==='ar:'+id)}
function selectArmy(id,quiet){const a=(EA.world.armies||[]).find(x=>x.id===id);if(!a)return;EA.army=id;EA.sel=a.prov;EA.dirty=true;if(!quiet)H(6);const mine=a.k===myKey();
  const others=(EA.world.armies||[]).filter(x=>x.k===a.k&&x.prov===a.prov&&x.id!==a.id&&x.status==='idle');const cm=mine?((EA.me.cmdrs||[]).find(c=>c.army===a.id)):null;const cd=cm&&EA.me.cdefs?EA.me.cdefs[cm.k]:null;
  let h='<div class="ea-ph">'+keyBadge(a.k,28,19)+'<h3>'+esc2(a.name||'軍')+'<small>'+esc2(keyName(a.k))+' ・ '+esc2(P[a.prov].name)+'</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>'+
    '<div class="ea-list">'+Object.keys(UNIT).filter(k=>a.units[k]).map(k=>'<div class="ea-li">'+weaponRow(k,mine)+'<b style="font-size:18px">'+a.units[k]+'</b></div>').join('')+'</div>'+
    '<div class="ea-grid"><div><small>状態</small><b style="font-size:12.5px">'+stLabel(a)+'</b></div><div><small>体力</small><b>'+Math.round(a.hp*100)+'%</b><div class="ea-bar'+(a.hp<.4?' red':'')+'" style="margin-top:4px"><u style="width:'+a.hp*100+'%"></u></div></div></div>'+(mine&&a.status==='move'?armyEtaH(a):'')+(mine&&a.hp<.995?'<div class="ea-note" style="font-size:11.5px;opacity:.8;margin:6px 2px 0">'+(a.status==='idle'?healEtaH(a):'🩹 自分か同盟国の土地で待機すると回復します')+'</div>'+(a.status==='idle'?'<button class="ea-b" id="eaHeal" style="width:100%;margin-top:8px">🩹 すぐ全回復する（'+fm(healCost(a))+'）</button>':''):'');
  if(mine){h+='<p class="ea-note">'+(a.status==='train'?'訓練完了後に周囲を確認できます':a.units.air>0?'航空偵察中 ・ 2州先まで確認できます':'周辺警戒中 ・ 隣の州まで確認できます。航空団を加えると2州先まで偵察できます。')+'</p><div class="ea-sec">'+ico('star',14)+'指揮官</div>'+(cm?'<button class="ea-li" id="eaCm"><span style="width:40px;height:52px;border-radius:9px;overflow:hidden;flex:none;display:block">'+cmdrImg(cm.k)+'</span><div class="t"><b>'+esc2(cd.n)+' Lv'+cm.lv+'</b><small>'+esc2(cd.s)+'</small></div>'+ico('up',16)+'</button>':'<button class="ea-li" id="eaCm"><span class="ea-ui">'+ico('plus')+'</span><div class="t"><b>指揮官を任命する</b><small>軍が特別につよくなります</small></div></button>');h+=captSlotsH(a);
    if(a.status==='idle'||a.status==='move')h+='<div class="ea-row"><button class="ea-b pri big shine" id="eaMv">'+ico('send')+'行き先をえらぶ</button></div>';
    h+='<div class="ea-row"><button class="ea-b" id="eaAuto1" style="flex:1">'+ico('bolt',15)+'自動で動かす</button>'+(a.status==='idle'?'<button class="ea-b gold" id="eaTp" style="flex:1">'+ico('send',15)+'母艦で送る</button>':'')+'</div>';
    h+='<div class="ea-row">'+(others.length&&a.status==='idle'?'<button class="ea-b" id="eaMg">合流（'+others.length+'）</button>':'')+(a.status==='idle'?'<button class="ea-b ok" id="eaOrg">'+ico('people',15)+'編成</button>':'')+'<button class="ea-b" id="eaRn">名前</button>'+(a.status==='move'?'<button class="ea-b" id="eaStop">止まる</button>':'')+'<button class="ea-b warn" id="eaDis">解散</button></div>'}
  panel('ar:'+id,h);{const tp=$('eaTp');if(tp)tp.onclick=()=>{H(6);transportForm(a)}}{const ab=$('eaAuto1');if(ab)ab.onclick=()=>{H(6);const near=(EA.world.armies||[]).filter(x=>x.k===myKey()&&x.prov===a.prov).map(x=>x.id);autoGroupForm(null,near)}}
  if(!mine)return;
  $('eaCm').onclick=()=>cmdrPick(a.id);
  $('eaPanel').querySelectorAll('[data-cslot]').forEach(b=>b.onclick=()=>{H(6);captPick(a,+b.dataset.cslot)});
  const hl=$('eaHeal');if(hl)hl.onclick=async()=>{const c=healCost(a);if(!await confirmEa('すぐ全回復','お金 '+fm(c)+' を使って、'+(a.name||'この軍')+' の体力を100%にします','回復する'))return;hl.disabled=true;const r=await rpc('geo_army_heal',{p_a:a.id});
    if(r&&r.ok){a.hp=1;armyCache=null;EA.dirty=true;SFX('open');floatProv(a.prov,'🩹 全回復','#9fffb0');advSay((a.name||'軍')+'の治療が終わりました。体力100%です（'+fm(r.cost)+'）');await refreshAll();arStill(id)&&selectArmy(id,true)}else hl.disabled=false};
  const mv=$('eaMv');if(mv)mv.onclick=()=>{EA.moveMode=true;EA.plan=null;closePanel();EA.army=id;setMode('map');hint('行き先の州をタップ（武装勢力や戦争中の国なら攻撃）');advSay('地図で行き先をタップしてください。道のりと到着時間を計算します')};
  const mg=$('eaMg');if(mg)mg.onclick=async()=>{
    if(mg.disabled)return;mg.disabled=true;
    if(await runArmyEdits(others.map(o=>({p_act:'merge',p_a:id,p_b:o.id})),'合流'))SFX('open');
    await refreshWorld();arStill(id)&&selectArmy(id);mg.disabled=false
  };
  const og=$('eaOrg');if(og)og.onclick=()=>orgArmy(id);const rn=$('eaRn');if(rn)rn.onclick=async()=>{const v=prompt('軍の名前（12文字まで）',a.name||'');if(!v)return;const r=await rpc('geo_army_edit',{p_act:'rename',p_a:id,p_units:{name:v}});if(r&&r.ok){await refreshWorld();arStill(id)&&selectArmy(id,true)}};
  const sp=$('eaSp2');if(sp)sp.onclick=async()=>{const half={};for(const k in a.units){const q=Math.floor(a.units[k]/2);if(q)half[k]=q}if(!Object.keys(half).length){toast('分けられないよ');return}await rpc('geo_army_edit',{p_act:'split',p_a:id,p_units:half});await refreshWorld();arStill(id)&&selectArmy(id)};
  const stp=$('eaStop');if(stp)stp.onclick=async()=>{await rpc('geo_army_edit',{p_act:'stop',p_a:id});await refreshWorld();arStill(id)&&selectArmy(id)};
  $('eaDis').onclick=async()=>{if(!await confirmEa('解散する','この軍を解散します（人的資源はもどりません）','解散',true))return;await rpc('geo_army_edit',{p_act:'disband',p_a:id});closePanel();await refreshAll()}}
const FACU={camp:'inf',arms:'art',tank:'arm',airb:'air',yard:'nav'};
const FACEMO={gov:'🏛',camp:'⛺',arms:'🏭',tank:'🛡',airb:'✈',yard:'⚓',lab:'🔬',power:'⚡',mine:'⛏',farm:'🌾',ind:'🏬',fort:'🏰'};
function bslots(){const t=((EA.me&&EA.me.n&&EA.me.n.tech)||{}).admin|0;return 2+(t>=3?1:0)+(t>=7?1:0)}
function homeBuildH(){const m=EA.me,N=m.n,L=myLands();const bq=m.bq||[],tq=m.tq||[],bp=m.bplan||[];
  let h='<div class="ea-hm-top"><div><small>工事枠</small><b>'+bq.length+' / '+bslots()+'</b></div><div><small>強化の予約</small><b>'+bp.length+'</b></div><div><small>生産中</small><b>'+tq.length+'</b></div><button class="ea-b'+(EA.home?'':' pri')+'" id="eaHomeMap">'+(EA.home?ico('globe')+'世界の地図にもどる':ico('home')+'自国モードで地図を見る')+'</button></div>';
  if(bq.length||bp.length||tq.length){const bpc={};bp.forEach(x=>bpc[x.k]=(bpc[x.k]||0)+1);const bpt=bp.filter(x=>x.tgt).length;
    h+='<div class="ea-sec">'+ico('clock',14)+'進行中</div><div class="ea-list">'+
    bq.map(q=>'<div class="ea-li sm"><span class="ea-qe">'+(FACEMO[q.k]||'🔨')+'</span><div class="t"><b>'+esc2(P[q.prov].name)+'・'+FACN[q.k]+' Lv'+q.lvl+'</b><small>工事中 ・ あと <span data-cd="'+q.done+'">…</span></small></div></div>').join('')+
    tq.map(q=>'<div class="ea-li sm"><span class="ea-qe">'+(FACEMO[q.fac]||'⏳')+'</span><div class="t"><b>'+esc2(P[q.prov].name)+'・'+UNITF[q.unit]+'×'+q.n+'</b><small>生産中 ・ あと <span data-cd="'+q.done+'">…</span></small></div></div>').join('')+
    (bp.length?'<div class="ea-li sm"><span class="ea-qe">📋</span><div class="t"><b>強化の予約 '+bp.length+'件</b><small>'+Object.keys(bpc).map(k=>FACN[k]+'×'+bpc[k]).join('・')+(bpt?' ・ うち'+bpt+'件はレベル目標つき':'')+' ・ 工事枠があくと自動で始まります</small>'+bpWhyH(bp)+'</div><button class="ea-b sm" id="eaBpClr">やめる</button></div>':'')+'</div>'}
  const cnt={};L.forEach(l=>{const b=l.b||{};FAC.forEach(k=>{if(b[k]){const c=cnt[k]||(cnt[k]={n:0,lo:99,hi:0});c.n++;c.lo=Math.min(c.lo,b[k]);c.hi=Math.max(c.hi,b[k])}})});
  const ks=FAC.filter(k=>cnt[k]).concat(FAC.filter(k=>!cnt[k]&&k!=='gov'));
  h+='<div class="ea-sec">'+ico('gov',14)+'施設をまとめて操作</div>';
  h+=ks.length?'<div class="ea-fgrid">'+ks.map(k=>{const c=cnt[k],u=FACU[k];const bz=u&&c?tq.filter(q=>q.fac===k).length:0;
    if(!c)return '<div class="ea-fc none"><div class="ea-fch">'+facIcon(k,20)+'<div style="min-width:0"><b>'+FACN[k]+'</b><small>まだ建てていない</small></div></div><div class="ea-fcb"><button class="ea-b ok" data-bn="'+k+'">＋ まとめて建てる</button></div></div>';const miss=L.length-c.n;return '<div class="ea-fc"><div class="ea-fch">'+facIcon(k,20)+'<div style="min-width:0"><b>'+FACN[k]+'</b><small>'+c.n+'州 ・ Lv'+(c.lo===c.hi?c.lo:c.lo+'〜'+c.hi)+(bz?' ・ '+bz+'か所生産中':'')+'</small></div></div><div class="ea-fcb">'+(u?'<button class="ea-b pri" data-bt="'+u+'">▶ '+UNIT[u]+'をまとめて生産</button>':'')+'<button class="ea-b" data-bu="'+k+'">⬆ まとめて強化</button>'+(miss>0&&k!=='gov'?'<button class="ea-b ok" data-bn="'+k+'">＋ まとめて建てる</button>':'')+'</div></div>'}).join('')+'</div>'
    :'<p style="font-size:12px;opacity:.8;margin:0 0 8px">まだ施設がありません。下の州をタップして建てよう</p>';
  const LS=L.slice().sort((a,b)=>(b.id===N.capital)-(a.id===N.capital)||P[b.id].gdp-P[a.id].gdp);
  h+='<div class="ea-sec">'+ico('pin',14)+'州ごと（タップで施設を建てる）</div><div class="ea-list">'+LS.map(l=>{const b=l.b||{};const fk=FAC.filter(k=>b[k]);const q=bq.find(x=>x.prov===l.id);
      return '<button class="ea-li" data-gp="'+l.id+'"><span class="ea-ui">'+ico(l.id===N.capital?'home':'pin')+'</span><div class="t"><b>'+esc2(P[l.id].name)+'</b><small>'+(q?'🔨 '+FACN[q.k]+' Lv'+q.lvl+'（<span data-cd="'+q.done+'">…</span>）':fk.length?fk.map(k=>(FACEMO[k]||'')+FACN[k]+b[k]).join('・'):'施設なし')+'</small></div>'+ico('up',16)+'</button>'}).join('')+'</div>';
  return h}
async function bulkBuild(k){H(6);const d=await rpc('geo_bulk_build',{p_kind:k,p_dry:true},true);if(!d||!d.ok)return;
  if(!d.n){advSay(d.skipped?FACN[k]+'は政府庁舎のレベルが上限です。先に首都の政府庁舎を強化しましょう':'いま強化できる'+FACN[k]+'がありません（工事中か、最大レベルです）');return}
  const free=Math.max(0,d.slots-d.busy),now=Math.min(free,d.n);
  const body=FACN[k]+' '+d.n+'州をレベルアップします（合計 約'+fm(d.est)+'）。'+(d.n>now?'いま工事枠が'+free+'つ空いているので、'+now+'州はすぐ始めて、残り'+(d.n-now)+'州は予約します。予約分は工事が終わるたびに自動で始まります（お金はそのとき払います）':'すぐ全部始めます')+(d.skipped?'　※'+d.skipped+'州は政府庁舎のレベル上限のため対象外です':'');
  if(!await confirmEa('まとめて強化',body,'強化する'))return;
  const r=await rpc('geo_bulk_build',{p_kind:k},true);
  if(r&&(r.started||r.reserved)){SFX('open');H([8,30,8]);advSay(FACN[k]+'：'+(r.started?r.started+'州で工事を始めました':'')+(r.reserved?(r.started?'・':'')+r.reserved+'州を予約しました':'')+(r.msg&&!r.started?'（'+r.msg+'）':''));await refreshMe();openLand('build',true)}
  else advSay((r&&r.msg)||'強化できませんでした')}
async function bulkTrain(u){H(6);const d=await rpc('geo_bulk_train',{p_unit:u,p_dry:true},true);if(!d||!d.ok)return;
  if(!d.n){advSay(d.fac?'いま全部の施設が生産中です。終わるまで待ちましょう':UNITF[u]+'を作れる施設がありません');return}
  const body=UNITF[u]+'を '+d.n+'か所の施設で、合計 '+d.units+'部隊 生産します（約'+fm(d.est)+'）。'+(d.busy?d.busy+'か所は生産中なので対象外です。':'')+'お金・人的資源・資源がたりない分は、少なめに作ります';
  if(!await confirmEa('まとめて生産',body,'生産する'))return;
  const r=await rpc('geo_bulk_train',{p_unit:u},true);
  if(r&&r.started){SFX('open');H([8,30,8]);advSay(UNITF[u]+'：'+r.started+'か所で合計'+r.units+'部隊の生産を始めました（'+fm(r.cost)+'）'+(r.msg?'。'+r.msg:''));await refreshMe();openLand('build',true)}
  else advSay((r&&r.msg)||'生産できませんでした')}
function fitMine(){const L=myLands();if(!L.length)return;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;L.forEach(l=>{const b=P[l.id].bb;x0=Math.min(x0,b[0]);y0=Math.min(y0,b[1]);x1=Math.max(x1,b[2]);y1=Math.max(y1,b[3])});
  let ccx=(x0+x1)/2,ccy=(y0+y1)/2,ts;
  if(x1-x0>S/2||Math.max(x1-x0,y1-y0)>S/6){const c=P[EA.me.n.capital];ccx=c.lx;ccy=c.ly;ts=Math.max(V.s,4)}
  else{const w=Math.max(x1-x0,1e-4),hh=Math.max(y1-y0,1e-4);ts=Math.max(1.2,Math.min(40,Math.min(V.w/(w*1.4),(V.h*0.36)/(hh*1.4))))}
  const from={cx:V.cx,cy:V.cy,s:V.s},to={cx:ccx,cy:ccy+(V.h*0.27)/ts,s:ts};if(Math.abs(to.cx-from.cx)>S/2)from.cx+=to.cx>from.cx?S:-S;const t0=performance.now();
  (function step(){const k=Math.min(1,(performance.now()-t0)/800),e=1-Math.pow(1-k,3);V.cx=from.cx+(to.cx-from.cx)*e;V.cy=from.cy+(to.cy-from.cy)*e;V.s=from.s*Math.pow(to.s/from.s,e);clampV();EA.dirty=true;if(k<1)requestAnimationFrame(step)})()}
function toggleHome(on){if(!alive())return startFound();EA.home=on==null?!EA.home:!!on;const b=$('eaHome');if(b)b.classList.toggle('on',EA.home);EA.dirty=true;EA.baseDirty=true;
  if(EA.home){setMode('map');fitMine();openLand('build');advSay('自国モード　あなたの州と施設だけを表示しています。施設はまとめて強化・生産できます。もう一度「自国」を押すと世界の地図にもどります',null,6000)}
  else if(EA.panelKey==='land:build')openLand('build',true)}
function homeDim(g,s,mk){g.setTransform(V.dpr,0,0,V.dpr,0,0);g.fillStyle='rgba(3,8,20,.66)';g.fillRect(0,0,V.w,V.h);const col=keyColor(mk);
  for(const sh of [0,-S,S]){const x0=(sh-V.cx)*s+V.w/2,x1=(sh+S-V.cx)*s+V.w/2;if(x1<0||x0>V.w)continue;g.setTransform(V.dpr*s,0,0,V.dpr*s,V.dpr*x0,V.dpr*(-V.cy*s+V.h/2));
    myLands().forEach(l=>{const p=P[l.id];g.fillStyle=col;g.globalAlpha=.92;g.fill(p.path);g.globalAlpha=1;g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=1.3/s;g.stroke(p.path)})}
  g.setTransform(V.dpr,0,0,V.dpr,0,0)}
function homeBadges(g){
  const m=EA.me;if(!m)return;
  const bq=new Set((m.bq||[]).map(q=>q.prov)),tq=new Set((m.tq||[]).map(q=>q.prov));
  const abbr={gov:'庁舎',camp:'陸訓',arms:'兵器',tank:'戦車',airb:'空軍',yard:'造船',lab:'研究',power:'発電',mine:'鉱山',farm:'農場',ind:'商業',fort:'要塞'};
  const placed=ARMS.map(a=>[a.x-19,a.y-20,a.x+19,a.y+28]);
  g.save();g.font='700 11px sans-serif';g.textAlign='center';g.textBaseline='middle';
  myLands().slice().sort((a,b)=>P[b.id].gdp-P[a.id].gdp).forEach(l=>{
    const p=P[l.id],b=l.b||{},x=wrapX(p.lx),y=sy(p.ly);if(x<-30||x>V.w+30||y<-25||y>V.h+25)return;
    const ks=FAC.filter(k=>b[k]).sort((a,c)=>b[c]-b[a]).slice(0,V.s>10?4:V.s>4?3:2);
    const busy=[bq.has(l.id)?'工事':'',tq.has(l.id)?'訓練':''].filter(Boolean).join('・');
    let t=ks.map(k=>abbr[k]+b[k]).join('  ')||(busy?'':'施設なし');if(busy)t=(t?t+'  ':'')+busy;
    const w=g.measureText(t).width+13,bx=x-w/2;
    for(const offset of [18,-17,40,-39]){
      const by=y+offset-9.5;
      if(placed.some(r=>bx<r[2]+2&&bx+w>r[0]-2&&by<r[3]+2&&by+19>r[1]-2))continue;
      placed.push([bx,by,bx+w,by+19]);
      g.beginPath();g.moveTo(x,y);g.lineTo(x,by+10);g.strokeStyle='rgba(9,32,42,.72)';g.lineWidth=1.8;g.stroke();
      rr(g,bx,by,w,19,5);g.fillStyle='rgba(7,29,40,.96)';g.fill();g.strokeStyle=busy?'#ffcf79':'rgba(167,232,210,.78)';g.lineWidth=1;g.stroke();
      g.fillStyle=busy?'#ffda8b':'#fff9ed';g.fillText(t,x,by+9.5);break
    }
  });
  g.restore()
}
/* ===== 第2弾：隊長・戦闘レポート・戦争の表示・まとめて操作（えらんで） ===== */
const SKI={atk:'⚔',def:'🛡',double:'⚡',pierce:'🎯',siege:'🏰',heal:'💚',rally:'🔥',stun:'🌀'};
const capDef=k=>((EA.me&&EA.me.capdefs)||[])[k]||{};
function capFace(k,big){const d=capDef(k);const c=RARC[d.r]||'#9ab';if(IMG['cap'+k])return '<span class="ea-cap im'+(big?' big':'')+'" style="--rc:'+c+'"><img src="'+IMG['cap'+k]+'" alt="" loading="lazy" draggable="false"><s>'+(SKI[d.sk]||'')+'</s><em>'+(d.r||'')+'</em></span>';return '<span class="ea-cap'+(big?' big':'')+'" style="--rc:'+c+'"><i>'+(SKI[d.sk]||'★')+'</i><b>'+esc2((d.n||'？').replace(/^.*の/,'').slice(0,4))+'</b><em>'+(d.r||'')+'</em></span>'}
function capLine(c,a){const d=capDef(c.k);const main=a?mainUnit(a.units):null;const fit=!d.sp?'':d.sp===main?'<span class="ea-chip good">特化一致 ×1.3</span>':'<span class="ea-chip bad">'+(UNIT[d.sp]||'')+'特化（いまは×0.6）</span>';
  return '<div class="t"><b>'+esc2(d.n||'')+' <span style="color:'+RARC[d.r]+'">'+d.r+'</span>'+(c.stars?' <span style="color:#ffcf4a">'+'★'.repeat(c.stars)+'</span>':'')+'</b><small>'+(d.sp?UNIT[d.sp]+'特化 ・ ':'')+esc2(d.d||'')+'</small>'+(fit?'<div style="margin-top:3px">'+fit+'</div>':'')+'</div>'}
function mainUnit(u){let b=null,bv=-1;const AT={inf:2,art:4,arm:6,air:7,nav:5};for(const k in (u||{})){const v=(u[k]|0)*(AT[k]||1);if(v>bv){bv=v;b=k}}return b}
function captSlotsH(a){const C=(EA.me&&EA.me.capts)||[];let h='<div class="ea-sec">'+ico('people',14)+'隊長 <small>（2人まで・毎ターン能力を発揮）</small></div><div class="ea-list">';
  for(const sl of [1,2]){const c=C.find(x=>x.army===a.id&&x.slot===sl);
    h+='<button class="ea-li" data-cslot="'+sl+'">'+(c?capFace(c.k)+capLine(c,a):'<span class="ea-ui">'+ico('plus')+'</span><div class="t"><b>隊長'+sl+'をつける</b><small>'+(C.length?'持っている隊長からえらぶ':'「軍事 → 隊長」でスカウトしよう')+'</small></div>')+'</button>'}
  return h+'</div>'}
function captPick(a,slot){const C=(EA.me&&EA.me.capts)||[];const ARM=EA.world.armies||[];
  if(!C.length){closeModal();openArmy('capt');advSay('まだ隊長がいません。隊長スカウト券でスカウトしましょう');return}
  const cur=C.find(x=>x.army===a.id&&x.slot===slot);
  const list=C.slice().sort((x,y)=>{const o={SSR:0,SR:1,R:2,N:3};return (o[capDef(x.k).r]-o[capDef(y.k).r])||(y.stars-x.stars)});
  const m=$('eaModal');m.innerHTML='<div class="ea-mc"><div class="ea-ev-b"><h4>隊長'+slot+'をえらぶ（'+esc2(a.name)+'）</h4><div class="ea-list" style="max-height:52vh;overflow:auto">'+
    (cur?'<button class="ea-li" data-cpk="0"><span class="ea-ui">'+ico('x')+'</span><div class="t"><b>外す</b><small>'+esc2(capDef(cur.k).n||'')+'を外します</small></div></button>':'')+
    list.map(c=>{const where=c.army&&c.army!==a.id?(ARM.find(x=>x.id===c.army)||{}).name:null;return '<button class="ea-li" data-cpk="'+c.id+'">'+capFace(c.k)+capLine(c,a)+(c.army===a.id?'<span class="ea-chip good">この軍</span>':where?'<span class="ea-chip">'+esc2(where)+'</span>':'')+'</button>'}).join('')+
    '</div><p style="font-size:11px;opacity:.7;margin:6px 0">ほかの軍にいる隊長をえらぶと、この軍に移ります。特化している兵種が軍の主力と同じだと効果が1.3倍になります。</p><div class="ea-row"><button class="ea-b big" id="eaNo">とじる</button></div></div></div>';m.classList.add('on');
  $('eaNo').onclick=closeModal;
  m.querySelectorAll('[data-cpk]').forEach(b=>b.onclick=async()=>{const id=+b.dataset.cpk;b.disabled=true;const r=await rpc('geo_capt_set',{p_army:a.id,p_slot:slot,p_capt:id||null});closeModal();if(r&&r.ok){SFX('open');await refreshMe();selectArmy(a.id,true);advSay(id?capDef((C.find(x=>x.id===id)||{}).k).n+'を'+a.name+'の隊長にしました':'隊長を外しました')}})}
function captTabH(){const m=EA.me,it=m.n.items||{},C=m.capts||[],D=m.capdefs||[];const t=it.capt|0;
  let h='<div class="ea-capg"><div class="ea-capg-h"><b>隊長スカウト</b><small>隊長は1つの軍に2人まで。ターンごとに特別な能力を発揮します</small></div><div class="ea-row"><button class="ea-b gold big shine" data-cpull="1" '+(t<1?'disabled':'')+'>'+ico('ticket')+'1回（券1枚）</button><button class="ea-b pri big" data-cpull="10" '+(t<10?'disabled':'')+'>'+ico('ticket')+'10回（券10枚）</button></div><div class="ea-row" style="margin-top:6px"><button class="ea-b big" data-cpull="100" '+(t<100?'disabled':'')+' style="width:100%">'+ico('ticket')+'100回（券100枚）</button></div><p>持っている券 <b>'+t+'枚</b> ・ SSR 4%・SR 18%・R 38%・N 40% ・ 10回はSR以上1人確定・100回はSSR1人確定<br>同じ隊長が出ると★が増えて能力アップ（最大★5）。券は占領に成功するともらえます</p></div>';
  const own=C.length;h+='<div class="ea-sec">'+ico('people',14)+'隊長図鑑 '+own+' / '+D.filter(Boolean).length+'</div><div class="ea-capgrid">';
  for(let k=1;k<D.length;k++){const d=D[k]||{};const c=C.find(x=>x.k===k);h+='<button class="ea-capc'+(c?'':' none')+'" data-capk="'+k+'" style="--rc:'+(RARC[d.r]||'#9ab')+'">'+capFace(k)+'<span class="nm">'+(c?esc2(d.n):'？？？')+'</span><span class="sub">'+(c?(c.stars?'★'.repeat(c.stars):'')+(c.army?' 配置中':''):d.r)+'</span></button>'}
  return h+'</div>'}
function capDetail(k){const d=capDef(k);const c=((EA.me&&EA.me.capts)||[]).find(x=>x.k===k);const ar=c&&c.army?(EA.world.armies||[]).find(x=>x.id===c.army):null;
  const m=$('eaModal');m.innerHTML='<div class="ea-mc"><div class="ea-ev-b" style="text-align:center">'+capFace(k,true)+'<h4 style="margin-top:10px">'+esc2(c?d.n:'？？？')+' <span style="color:'+RARC[d.r]+'">'+d.r+'</span></h4><p>'+(c?(d.sp?UNIT[d.sp]+'特化 ・ ':'特化なし ・ ')+esc2(d.d)+(c.stars?'<br>★'+c.stars+'（能力 +'+c.stars*10+'%）':''):'まだスカウトしていません')+(ar?'<br>いま：'+esc2(ar.name)+'の隊長':'')+'</p><div class="ea-row"><button class="ea-b big" id="eaNo">とじる</button></div></div></div>';m.classList.add('on');$('eaNo').onclick=closeModal}
let scouting=false;
async function scoutSpend(use,n){
  if(scouting||!alive()||![1,10,100].includes(n))return;
  const scope=generation,view=EA.panelKey,items=EA.me.n.items||{},capt=use==='capt',medals=use==='medal';
  const have=+(capt?items.capt:medals?EA.me.n.medals:items.scout)||0;
  const amount=n*(medals?10:1),label=capt?'隊長券':medals?'勲章':'スカウト券',unit=medals?'個':'枚';
  if(have<amount){advSay(label+'があと'+(amount-have)+unit+'必要です','warn');return}
  if(!await confirmEa((capt?'隊長':'指揮官')+'を'+n+'回スカウト',label+amount+unit+'を使います。残りは'+(have-amount)+unit+'です。','スカウトする'))return;
  if(scouting||scope!==generation||view!==EA.panelKey||!alive())return;
  scouting=true;H(8);
  const controls=$('eaPanel').querySelectorAll('[data-cpull]:enabled,[data-scn]:enabled');controls.forEach(b=>b.disabled=true);
  try{
    const r=await rpc(capt?'geo_capt_pull':'geo_scout',capt?{p_n:n}:{p_use:use,p_n:n});
    if(!r?.ok||scope!==generation)return;
    await refreshMe();
    if(scope!==generation||!alive()||$('eaModal').classList.contains('on')||view!==EA.panelKey)return;
    return r
  }finally{scouting=false;controls.forEach(b=>b.disabled=false)}
}
async function captPull(n){const r=await scoutSpend('capt',n);if(r)gachaShow(r.got||[])}
function gachaShow(got){const m=$('eaModal');const best=got.reduce((b,g)=>Math.max(b,{SSR:3,SR:2,R:1,N:0}[g.r]||0),0);
  m.innerHTML='<div class="ea-gacha r'+best+'"'+(IMG.gacha_bg?' style="background:linear-gradient(rgba(6,8,20,.35),rgba(6,8,20,.75)),url('+IMG.gacha_bg+') center/cover"':'')+'>'+beamsH(['N','R','SR','SSR'][best])+'<div class="ea-gacha-l"></div><h4>'+(best>=3?'✨ SSR 登場！':best>=2?'SR 登場！':'スカウト結果')+'</h4><div class="ea-gacha-g'+(got.length>1?' ten':'')+'"'+(got.length>12?' style="max-height:58vh;overflow:auto;padding:2px"':'')+'>'+got.map((g,i)=>'<div class="ea-gcard" style="--d:'+(Math.min(i*0.12,3)+0.8)+'s;--rc:'+(RARC[g.r]||'#9ab')+'"><div class="in">'+capFace(g.k,got.length===1)+'<b>'+esc2(capDef(g.k).n||'')+'</b><small>'+(g.dup?'★'+g.stars+' にアップ':'NEW!')+'</small></div></div>').join('')+'</div><div class="ea-row"><button class="ea-b pri big" id="eaNo">OK</button></div></div>';
  m.classList.add('on');SFX(best>=2?'win':'open');if(best>=3){H([20,40,20,40,60]);confettiS(60)}
  $('eaNo').onclick=()=>{closeModal();openArmy('capt',true)}}
/* ---------- 戦闘レポート ---------- */
function lootH(L,big){if(!L)return '';const c=[];if(L.land)c.push('🏳 '+esc2(L.land));if(L.money)c.push('💰 +'+fm(L.money));for(const k in (L.res||{}))c.push((RESE[k]||'📦')+' '+(RESN[k]||k)+' +'+L.res[k]);if(L.capt)c.push('🎫 隊長チケット ×'+L.capt);if(L.medal)c.push('🎖 勲章 ×'+L.medal);return '<div class="ea-loot'+(big?' big':'')+'">'+c.map(x=>'<span>'+x+'</span>').join('')+'</div>'}
const RESE={food:'🌾',energy:'⚡',iron:'⛓',metal:'🔩',rare:'💎'};
async function repTabH(){const L=await rpc('geo_reports',{p_limit:40},true);
  if(!Array.isArray(L))return '<p class="ea-note">レポートを読み込めませんでした。</p><button class="ea-b" id="eaRepRetry">もう一度読み込む</button>';
  EA.repList=L;const LT=L.filter(r=>r.loot&&Date.now()-new Date(r.at).getTime()<7*864e5);const tot={money:0,res:{},capt:0,medal:0,n:LT.length};LT.forEach(r=>{const x=r.loot;tot.money+=+x.money||0;tot.capt+=x.capt|0;tot.medal+=x.medal|0;for(const k in (x.res||{}))tot.res[k]=Math.round(((tot.res[k]||0)+ +x.res[k])*10)/10});
  const sumH=LT.length?'<div class="ea-lootsum"><b>直近7日間の戦利品</b><small>取得 '+LT.length+'件'+(L.length>=40?'（最新40件から集計）':'')+'</small>'+lootH(tot,true)+'</div>':'';
  if(!L.length)return '<p style="font-size:12.5px;opacity:.85;line-height:1.7">まだ戦闘レポートはありません。戦闘が終わるとここに届き、3ターンの戦いを見られます。</p>';
  return sumH+'<div class="ea-list">'+L.map(r=>'<button class="ea-li'+(r.read?'':' unread')+'" data-rep="'+r.id+'"><span class="ea-ui" style="color:'+(r.win?'#7dffb0':'#ff8a7a')+'">'+(r.win?'🏆':'💥')+'</span><div class="t"><b>'+esc2(r.title)+(r.read?'':' <span class="ea-chip gold">NEW</span>')+'</b><small>'+tz(r.at)+' ・ '+(r.side==='att'?'攻撃':'防衛')+' ・ '+(r.win?'勝利':'敗北')+'</small>'+(r.loot?lootH(r.loot):'')+'</div>'+ico('up',16)+'</button>').join('')+'</div>'}
let reportRequest=0;
async function repOpen(id){
  const token=++reportRequest,scope=generation,view=EA.panelKey;
  if($('eaModal').classList.contains('on'))return;
  const r=await rpc('geo_report_get',{p_id:id},true);
  if(scope!==generation||token!==reportRequest||view!==EA.panelKey)return;
  if(!r?.ok){advSay(r?.msg||'戦闘レポートを開けませんでした','warn');return}
  if(!$('eaModal').classList.contains('on')){repPlay(r);refreshMe()}
}
const unitIcons=u=>Object.keys(u||{}).filter(k=>u[k]>0).map(k=>'<span class="ru">'+UNIT[k]+'<b>'+u[k]+'</b></span>').join('');
function repSideH(S,side,isGar){const arm=S.armies||[];
  return '<div class="rp-side '+side+'"><div class="rp-nm">'+keyBadge(S.k)+'<b>'+esc2(S.nm||'')+'</b></div><div class="rp-bar"><u style="width:100%"></u><span>100%</span></div>'+
    (isGar?'<div class="rp-ar gar"><b>'+(S.k==='x'?'武装勢力':'守備隊')+'</b><small>強さ '+(S.gp0||0)+'</small>'+((S.gc||[]).length?'<div class="rp-caps">'+S.gc.map(c=>capFace(c.k)).join('')+'</div>':'')+'</div>':'')+
    arm.map(a=>'<div class="rp-ar"><b>'+esc2(a.nm||'軍')+(a.ck?' <span style="color:#ffcf4a">★</span>':'')+'</b><div class="rp-u">'+unitIcons(a.u)+'</div>'+((a.cp||[]).length?'<div class="rp-caps">'+a.cp.map(c=>capFace(c.k)).join('')+'</div>':'')+'</div>').join('')+'</div>'}
function repPlay(R){const D=R.data||{};const A=D.a||{},Df=D.d||{};const T=D.turns||[];const mineAtt=R.side==='att';const won=!!R.win;
  const m=$('eaModal');m.innerHTML='<div class="ea-rp" style="overflow-y:auto"><div class="rp-top"><small>'+(D.kind==='mil'?'武装勢力との戦い':'戦争')+' ・ '+tz(R.at)+'</small><h4>'+esc2(D.pn||'')+' の戦い</h4><button class="ea-b" id="eaRpX">'+ico('x')+'</button></div>'+
    '<div class="rp-field"><div class="rp-vs">VS</div>'+repSideH(A,'att',false)+repSideH(Df,'def',D.kind==='mil'||!!Df.gp0)+'</div>'+
    (()=>{const am=mainUnit(((A.armies||[])[0]||{}).u)||'inf';const dm=D.kind==='mil'?'mil':(mainUnit(((Df.armies||[])[0]||{}).u)||'inf');const ui=k=>IMG['u_'+k]?'<img src="'+IMG['u_'+k]+'" alt="">':'<span style="font-size:46px">'+({inf:'🪖',art:'💥',arm:'🛡',air:'✈',nav:'⚓',mil:'🏴'}[k]||'⚔')+'</span>';return '<div class="rp-clash" id="rpClash"><span class="u a">'+ui(am)+'</span><span class="bang"></span><span class="u d">'+ui(dm)+'</span></div>'})()+'<div class="rp-turn" id="rpTurn"></div><div class="rp-log" style="min-height:92px" id="rpLog"></div><div class="rp-res" style="position:static;flex-shrink:0;margin:8px 0" id="rpRes" role="status"></div>'+
    '<div class="ea-row rp-btns"><button class="ea-b" id="rpSkip">結果まで飛ばす</button><button class="ea-b pri" id="rpAgain" style="display:none">もう一度見る</button></div></div>';
  m.classList.add('on','rp-on');{const rp=m.querySelector('.ea-rp');if(rp&&IMG.rp_bg){rp.classList.add('bgimg');rp.style.backgroundImage='url('+IMG.rp_bg+')'}}let stop=atlasMotion.matches,wake=null;
  const sleep=ms=>stop?Promise.resolve():new Promise(r=>{
    const timer=setTimeout(r,ms);wake=()=>{clearTimeout(timer);r()}
  });
  const bar=(side,f)=>{const b=m.querySelector('.rp-side.'+side+' .rp-bar');if(!b)return;b.querySelector('u').style.width=Math.max(0,f*100)+'%';b.querySelector('span').textContent=Math.round(f*100)+'%';b.classList.toggle('low',f<.35)};
  const log=$('rpLog');
  const skip=()=>{stop=true;wake?.()};
  $('eaRpX').onclick=()=>{skip();closeModal()};$('rpSkip').onclick=skip;
  $('rpAgain').onclick=()=>repPlay(R);
  (async()=>{await sleep(500);
    for(const t of T){if(!log.isConnected)return;const tb=$('rpTurn');if(!tb)return;tb.innerHTML='<b>TURN '+t.t+'</b><small>/ '+T.length+'</small>';if(!stop){tb.classList.remove('go');void tb.offsetWidth;tb.classList.add('go');SFX('tap');await sleep(700)}
      for(const e of (t.ev||[])){if(!log.isConnected)return;const d=document.createElement('div');d.className='rp-ev '+(e.s==='a'?'att':'def');d.innerHTML='<b>'+esc2(e.n)+'</b>'+esc2(e.x);log.prepend(d);await sleep(380)}
      if(!log.isConnected)return;if(!stop){const cl=$('rpClash');if(cl){cl.classList.remove('go');void cl.offsetWidth;cl.classList.add('go')}}await sleep(420);
      if(!log.isConnected)return;const f=m.querySelector('.rp-field');if(!f)return;if(!stop){f.classList.remove('hit');void f.offsetWidth;f.classList.add('hit');H(12);BL&&BL(120,.18,.05,'square');
      await sleep(250)}if(!log.isConnected)return;bar('att',t.af);bar('def',t.df);
      const d=document.createElement('div');d.className='rp-ev sum';d.textContent='第'+t.t+'ターン　'+(mineAtt?'味方':'敵')+'の攻撃 '+t.as+' → '+(mineAtt?'敵':'味方')+'に '+Math.round(t.dl*100)+'% の損害 ／ '+(mineAtt?'敵':'味方')+'の反撃 '+t.cs+' → '+Math.round(t.al*100)+'% の損害';log.prepend(d);
      await sleep(900)}
    if(!log.isConnected)return;const rs=$('rpRes');if(!rs)return;const good=won;
    rs.innerHTML='<div class="'+(good?'win':'lose')+'"><b>'+(D.guard?(mineAtt?'首都は守られている':'首都を守った'):good?(mineAtt?(D.kind==='mil'?'制圧成功！':'占領成功！'):'防衛成功！'):(mineAtt?'攻撃失敗…':'奪われた…'))+'</b><small>'+(D.guard?String(D.guard).replace(/[&<>"']/g,'')+'<br>':'')+'攻撃側 のこり '+Math.round((A.p1||0)/Math.max(.01,A.p0||1)*100)+'% ・ 守備側 のこり '+Math.round((Df.p1||0)/Math.max(.01,Df.p0||1)*100)+'%'+(mineAtt&&!good&&!D.guard?'<br>軍は近くの味方の州に下がりました':'')+'</small>'+(D.loot?'<div class="rp-loot"><b>🎁 戦利品</b>'+lootH(D.loot,true)+'</div>':'')+'</div>';rs.classList.add('on');
    $('rpClash').hidden=true;$('rpClash').style.display='none';
    $('rpTurn').style.display='none';
    log.scrollTop=0;
    if(!stop){SFX(good?'win':'lose');if(good)H([10,30,10,30,50])}$('rpSkip').style.display='none';$('rpAgain').style.display=''})()}
function repWatch(before,m){if(!m||m.rep_last==null)return;let seen=+(localStorage.getItem('ea_rep_'+(EA.wid||1)+'_'+myKey())||0);
  if(!before||!seen){localStorage.setItem('ea_rep_'+(EA.wid||1)+'_'+myKey(),m.rep_last);return}
  if(m.rep_last>seen){localStorage.setItem('ea_rep_'+(EA.wid||1)+'_'+myKey(),m.rep_last);if($('eaModal').classList.contains('on'))return;const scope=generation;setTimeout(()=>{if(scope===generation&&EA.on&&!$('eaModal').classList.contains('on'))repOpen(m.rep_last)},400)}}
/* ---------- 戦争の表示（CPUどうしもふくむ） ---------- */
function calcFront(){const F=new Set();const wars=Object.values(EA.rel||{}).filter(r=>r.war);if(!wars.length){EA.front=F;return}const ws=new Set();wars.forEach(r=>{ws.add(r.a);ws.add(r.b)});
  for(const id in P){const p=P[id];const k=ownerOf(+id);if(!ws.has(k))continue;if((p.nb||[]).some(x=>{const k2=ownerOf(x);return k2!==k&&isWar(k,k2)}))F.add(+id)}EA.front=F}
function drawFront(g,s,now){if(!EA.front||!EA.front.size)return;const a=.45+.35*Math.sin(now*3);g.strokeStyle='rgba(255,70,50,'+a+')';g.lineWidth=2.2/s;g.setLineDash([5/s,4/s]);g.lineDashOffset=-now*8/s;
  EA.front.forEach(id=>{const p=P[id];if(!p)return;if(p.bb[2]<viewBB[0]||p.bb[0]>viewBB[2]||p.bb[3]<viewBB[1]||p.bb[1]>viewBB[3])return;g.stroke(p.path)});g.setLineDash([])}
function warsTabH(){const W=Object.values(EA.rel||{}).filter(r=>r.war);if(!W.length)return '<p style="font-size:12.5px;opacity:.85">いま世界で起きている戦争はありません。</p>';const mk=myKey();const B=EA.world.battles||[];
  return '<p style="font-size:11.5px;opacity:.75;margin:0 0 8px">地図では、戦争している国どうしの境目が赤い点線で光ります。タップするとその戦場へ。</p><div class="ea-list">'+W.map(r=>{const nb=B.filter(b=>(b.att===r.a&&b.def===r.b)||(b.att===r.b&&b.def===r.a));const mine=r.a===mk||r.b===mk;
    return '<button class="ea-li'+(mine?' mine':'')+'" data-wa="'+r.a+'|'+r.b+'">'+keyBadge(r.a)+'<div class="t"><b>'+esc2(keyName(r.a))+' <span style="color:#ff7a6a">⚔</span> '+esc2(keyName(r.b))+'</b><small>'+(mine?'あなたの戦争 ・ ':'')+(r.a.startsWith('c:')&&r.b.startsWith('c:')?'CPUどうし ・ ':'')+(nb.length?'戦闘中 '+nb.length+'か所':'にらみ合い')+'</small></div>'+keyBadge(r.b)+'</button>'}).join('')+'</div>'}
function warGo(a,b){const B=(EA.world.battles||[]).find(x=>(x.att===a&&x.def===b)||(x.att===b&&x.def===a));let id=B&&B.prov;if(id==null&&EA.front){for(const f of EA.front){const k=ownerOf(f);if(k===a||k===b){id=f;break}}}if(id==null)return;const p=P[id];setMode('map');flyTo(p.lon,p.lat,Math.max(V.s,3));selectProv(id)}
function cpuWarH(k){const W=Object.values(EA.rel||{}).filter(r=>r.war&&(r.a===k||r.b===k)).map(r=>r.a===k?r.b:r.a);if(!W.length)return '';
  return '<div class="ea-sec" style="color:#ff9a8a">'+ico('sword',14)+'戦争中</div><div class="ea-list">'+W.map(o=>'<button class="ea-li" data-wa="'+k+'|'+o+'">'+keyBadge(o)+'<div class="t"><b>'+esc2(keyName(o))+' と戦争中</b><small>タップで戦場へ</small></div></button>').join('')+'</div>'}
/* ---------- まとめて操作（場所と数をえらぶ） ---------- */
function bulkSheet(kind,key){const m=EA.me,N=m.n,bq=new Set((m.bq||[]).map(q=>q.prov)),bat=new Set((EA.world.battles||[]).map(b=>b.prov));const gl=govLv();let rows=[];
  if(kind==='n'){const fd=(EA.me.fdef||{})[key]||{};myLands().forEach(l=>{const lv=(l.b||{})[key]|0;if(lv>0)return;const p=P[l.id]||{};let why='';if(bq.has(l.id))why='工事中';else if(bat.has(l.id))why='戦闘中';else if(key==='yard'&&p.coast===false)why='海ぞいだけ';else if(key==='mine'&&!(p.res||[]).slice(1).some(v=>v>0))why='資源なし';else if(gl<(fd.g|0))why='政府庁舎Lv'+(fd.g|0)+'が必要';rows.push({id:l.id,lv:0,ok:!why||why==='工事中',why})})}
  else if(kind==='b'){myLands().forEach(l=>{const lv=(l.b||{})[key]|0;if(lv<1||lv>=10)return;const ok=!bq.has(l.id)&&!bat.has(l.id)&&(key==='gov'||lv+1<=Math.max(1,gl));rows.push({id:l.id,lv,ok,why:bq.has(l.id)?'工事中':bat.has(l.id)?'戦闘中':!ok?'政府庁舎Lv'+(lv+1)+'が必要':''})})}
  else{const fac=UFAC[key];const tq=new Set((m.tq||[]).filter(q=>q.fac===fac).map(q=>q.prov));myLands().forEach(l=>{const lv=(l.b||{})[fac]|0;if(lv<1)return;const ok=!tq.has(l.id)&&!bat.has(l.id);rows.push({id:l.id,lv,ok,max:5+5*lv,why:tq.has(l.id)?'生産中':bat.has(l.id)?'戦闘中':''})})}
  rows.sort((a,b)=>(b.ok-a.ok)||(kind==='b'?a.lv-b.lv:b.lv-a.lv)||P[b.id].gdp-P[a.id].gdp);
  const title=kind==='n'?FACN[key]+'をまとめて建てる':kind==='b'?FACN[key]+'をまとめて強化':UNITF[key]+'をまとめて生産';
  const pm=$('eaModal');pm.innerHTML='<div class="ea-mc"><div class="ea-ev-b"><h4>'+title+'</h4>'+
    (kind==='t'?'<div class="ea-row" style="align-items:center;gap:6px;flex-wrap:nowrap"><small style="white-space:nowrap">1か所あたり</small><input class="ea-in" id="bkN" type="number" min="1" inputmode="numeric" placeholder="最大" style="flex:1;min-width:0"><button class="ea-b sm" id="bkMax">最大</button></div>':'')+
    '<div class="ea-row" style="gap:6px"><button class="ea-b sm" id="bkAll">全部えらぶ</button><button class="ea-b sm" id="bkNone">全部はずす</button></div>'+
    '<div class="ea-list bk-list" style="max-height:46vh;overflow:auto">'+rows.map(r=>'<label class="ea-li bk'+(r.ok?'':' off')+'"><input type="checkbox" data-bk="'+r.id+'" '+(r.ok?'checked':'disabled')+'><div class="t"><b>'+esc2(P[r.id].name)+(r.id===N.capital?' <span class="ea-chip">首都</span>':'')+'</b><small>'+(kind==='n'?'未建設 → Lv1':kind==='b'?'Lv'+r.lv+' → '+(r.lv+1):'施設Lv'+r.lv+' ・ 1回 最大'+r.max)+(r.why?' ・ '+r.why:'')+'</small></div>'+(kind==='t'&&r.ok?'<input class="ea-in bk-n" type="number" min="1" max="'+r.max+'" data-bn="'+r.id+'" placeholder="'+r.max+'" inputmode="numeric">':'')+'</label>').join('')+'</div>'+
    '<p id="bkSum" style="font-size:12px;opacity:.85;margin:8px 0"></p><div class="ea-row"><button class="ea-b pri big" id="bkGo">'+(kind==='n'?'建てる':kind==='b'?'強化する':'生産する')+'</button><button class="ea-b big" id="eaNo">やめる</button></div></div></div>';
  pm.classList.add('on');$('eaNo').onclick=closeModal;
  const boxes=()=>[...pm.querySelectorAll('[data-bk]')].filter(b=>!b.disabled);
  const byProv=new Map(rows.map(x=>[x.id,x]));
  const own=new Map([...pm.querySelectorAll('[data-bn]')].map(i=>[+i.dataset.bn,i]));
  const go=$('bkGo');$('bkSum').setAttribute('aria-live','polite');
  const valid=i=>i&&!i.validity.badInput&&(i.value===''||(Number.isSafeInteger(+i.value)&&+i.value>=1));
  const planFor=sel=>{
    const all=$('bkN'),plan={};if(!valid(all))return null;
    for(const id of sel){
      const input=own.get(id),max=byProv.get(id).max;
      if(!valid(input))return null;
      plan[id]=Math.min(max,Number(input.value||all.value||max))
    }
    return plan
  };
  const sum=()=>{
    const sel=boxes().filter(b=>b.checked).map(b=>+b.dataset.bk);
    go.disabled=!sel.length;let txt=sel.length+'か所をえらんでいます';
    if(!sel.length)txt=boxes().length?'場所をえらんでください':'いま選べる施設はありません';
    else if(kind==='t'){
      const plan=planFor(sel);
      if(!plan){go.disabled=true;txt='1以上の整数で入力してください。空欄は最大数です'}
      else{
        const u=Object.values(plan).reduce((s,v)=>s+v,0),U=(EA.me.units||[]).find(x=>x.k===key)||{};
        const gm={soc:.85,mil:.9,rep:.95}[N.gov]||1,cost=(U.cost||0)*u*gm;
        const lack=resourceGaps(N.res,U.res,u);if(N.money<cost)lack.push(fm(cost-N.money));
        if(N.mp<U.mp*u)lack.push('人的資源 '+Math.ceil(U.mp*u-N.mp)+'千人');
        txt+=' ・ 合計 '+u+'部隊（約'+fm(cost)+'）'+(lack.length?'／不足の目安 '+lack.join('・'):'')
      }
    }else{
      const free=Math.max(0,bslots()-(EA.me.bq||[]).length);
      const cost=sel.reduce((s,id)=>s+facCost(id,key,byProv.get(id).lv+1).m,0);
      txt+=' ・ 合計 約'+fm(cost)+(sel.length>free?' ・ 工事枠は残り'+free+'つ。残りは順次予約':'')
    }
    $('bkSum').textContent=txt
  };
  pm.querySelectorAll('input').forEach(i=>i.oninput=i.onchange=sum);$('bkAll').onclick=()=>{boxes().forEach(b=>b.checked=true);sum()};$('bkNone').onclick=()=>{boxes().forEach(b=>b.checked=false);sum()};
  const mx=$('bkMax');if(mx)mx.onclick=()=>{$('bkN').value='';pm.querySelectorAll('[data-bn]').forEach(i=>i.value='');sum()};sum();
  $('bkGo').onclick=async()=>{const sel=boxes().filter(b=>b.checked).map(b=>+b.dataset.bk);if(!sel.length||go.disabled)return;
    const plan=kind==='t'?planFor(sel):null;if(kind==='t'&&!plan){sum();return}
    go.disabled=true;pm.querySelectorAll('input,button').forEach(el=>el.disabled=true);let r;
    if(kind==='n'){r=await rpc('geo_bulk_build3',{p_kind:key,p_provs:sel},true);if(go.isConnected)closeModal();
      if(r&&r.ok){SFX('open');H([8,30,8]);popNote(FACEMO[key]||'🏗',FACN[key]+'を'+r.n+'か所に建設','工事枠があくと順番に始まります','#9fffb0');advSay(FACN[key]+'：'+r.n+'か所の建設を予約しました'+(r.skipped?'（'+r.skipped+'か所は条件が合わず対象外）':'')+'。工事枠があくたびに自動で始まります')}else advSay((r&&r.msg)||'建てられませんでした')}
    else if(kind==='b'){r=await rpc('geo_bulk_build2',{p_kind:key,p_provs:sel},true);if(go.isConnected)closeModal();
      if(r&&(r.started||r.reserved)){SFX('open');H([8,30,8]);advSay(FACN[key]+'：'+(r.started?r.started+'か所で工事を始めました':'')+(r.reserved?(r.started?'・':'')+r.reserved+'か所を予約しました':'')+(r.msg&&!r.started?'（'+r.msg+'）':''))}else advSay((r&&r.msg)||'強化できませんでした')}
    else{
      r=await rpc('geo_bulk_train2',{p_unit:key,p_plan:plan},true);if(go.isConnected)closeModal();
      if(r&&r.started){SFX('open');H([8,30,8]);advSay(UNITF[key]+'：'+r.started+'か所で合計'+r.units+'部隊の生産を始めました（'+fm(r.cost)+'）'+(r.msg?'。'+r.msg:''))}else advSay((r&&r.msg)||'生産できませんでした')}
    await refreshMe();if(EA.panelKey==='land:build')openLand('build',true)}}

/* ===== 連合軍（同盟グループ） ===== */
const ALC=['#4fa3ff','#ff5a6a','#3fd18a','#ffb347','#b07cff','#ff7ad9','#2fd3e0','#e0e0e0'];
async function alliLoad(force){if(!force&&EA.alli&&Date.now()-EA.alliAt<20000)return EA.alli;const r=await rpc('geo_alli_info',{},true);if(r&&r.ok){EA.alli=r;EA.alliAt=Date.now()}return EA.alli}
function alliTag(a){return '<span class="ea-atag" style="--ac:'+(a.color||'#4fa3ff')+'">'+esc2(a.tag||'')+'</span>'}
function alliCardH(){const A=EA.alli;if(!A)return '<button class="ea-alli" id="eaAlli"><span class="ea-alli-i">🏳️</span><div class="t"><b>連合軍</b><small>読みこみ中…</small></div></button>';
  if(A.none)return '<button class="ea-alli" id="eaAlli"><span class="ea-alli-i">🏳️</span><div class="t"><b>連合軍に入ろう</b><small>最大10か国のチーム。仲間どうしは味方になり、一緒に戦える。チャットや号令も</small></div>'+ico('up',16)+'</button>';
  return '<button class="ea-alli on" id="eaAlli" style="--ac:'+A.color+'"><span class="ea-alli-i">'+alliTag(A)+'</span><div class="t"><b>'+esc2(A.name)+'</b><small>'+'Lv'+(A.lv||1)+' ・ '+(A.members||[]).length+' / 10か国 ・ '+({leader:'リーダー',officer:'幹部',member:'メンバー'}[A.role]||'')+((A.reqs||[]).length?' ・ 申請 '+A.reqs.length+'件':'')+'</small></div>'+ico('up',16)+'</button>'}
let allianceView=0;
async function openAlli(tab){
  if(!alive())return startFound();
  navOn('dip');
  const scope=generation,view=EA.panelKey,token=++allianceView;
  const current=()=>scope===generation&&view===EA.panelKey&&token===allianceView;
  const A=await alliLoad(true)||{none:true},lead=A.role==='leader',off=lead||A.role==='officer';
  if(!current())return;
  if(!(A.none?['list','make']:['home','members','list']).includes(tab))tab=A.none?'list':'home';
  const reqs=off&&(A.reqs||[]).length,memberCount=(A.members||[]).length;
  const badge=A.none?ico('flag',21):esc2(A.tag||'');
  const accent=/^#[a-fA-F0-9]{6}$/.test(A.color)?A.color:ALC[0];
  let h='<div class="ea-ph"><span class="ea-union-crest" aria-hidden="true" style="--ac:'+accent+'">'+badge+'</span>'+
    '<h3>'+(A.none?'連合軍':esc2(A.name))+'<small>'+(A.none?'最大10か国で共闘。加盟国どうしの宣戦は不可':'連合軍 ・ '+memberCount+' / 10か国 ・ '+(A.open?'自由加盟':'申請制'))+'</small></h3>'+
    '<button class="ea-b" data-x aria-label="閉じる">'+ico('x')+'</button></div>'+
    tabsH(tab,A.none?[['list','さがす','globe'],['make','結成する','flag']]:[['home','本部','home'],['members','加盟国'+(reqs?' <b>'+reqs+'</b>':''),'people'],['list','ランキング','rank']]);
  if(tab==='home'){
    h+=alliPowerH(A)+rallyH(A)+alliLogH(A);
  }else if(tab==='members'){
    if(A.motto)h+='<p class="ea-union-motto">'+esc2(A.motto)+'</p>';
    if(off&&(A.reqs||[]).length)h+='<div class="ea-sec">'+ico('bell',14)+'加盟申請</div><div class="ea-list">'+A.reqs.map(r=>'<div class="ea-li">'+flagImg(r.flag,26,17)+'<div class="t"><b>'+esc2(r.full)+'</b><small>'+tz(r.at)+'</small></div><button class="ea-b ok sm" data-arq="'+r.uid+'|1">OK</button><button class="ea-b sm" data-arq="'+r.uid+'|0">ことわる</button></div>').join('')+'</div>';
    h+='<div class="ea-sec">'+ico('people',14)+'メンバー '+(A.members||[]).length+' / 10</div><div class="ea-list">'+(A.members||[]).map(x=>'<button class="ea-li" data-am="'+x.uid+'">'+flagImg(x.flag,28,19)+'<div class="t"><b>'+esc2(x.full)+(x.k===myKey()?' <span class="ea-chip">あなた</span>':'')+'</b><small>'+({leader:'リーダー',officer:'幹部',member:'メンバー'}[x.role])+' ・ '+esc2(x.leader||'')+' ・ '+x.prov+'州</small></div>'+ico('up',16)+'</button>').join('')+'</div>';
    if(lead)h+='<div class="ea-sec">'+ico('gov',14)+'リーダーの設定</div><div class="ea-row"><button class="ea-b" id="eaAOpen">'+(A.open?'申請制にする':'だれでも加盟OKにする')+'</button><button class="ea-b" id="eaAMotto">ひとことを変える</button></div><div class="ea-row" style="gap:6px">'+ALC.map(c=>'<button class="ea-colb'+(c===A.color?' on':'')+'" data-acol="'+c+'" style="background:'+c+'"></button>').join('')+'</div>';
    h+='<p class="ea-union-note">加盟国の領土は自由に通行できます。仲間が戦う州に軍を送ると共闘でき、仲間には宣戦できません。</p>';
    if(!A.demo)h+='<button class="ea-union-action" id="eaALeave">連合軍を抜ける</button>'}
  else if(tab==='list'){const L=await rpc('geo_alli_list',{},true)||[];if(!current())return;
    h+=L.length?'<div class="ea-list">'+L.map(a=>{const mine=!A.none&&A.id===a.id;return '<div class="ea-li" data-alv="'+a.id+'" style="cursor:pointer">'+alliTag(a)+'<div class="t"><b>'+esc2(a.name)+' <span class="ea-chip">Lv'+(a.lv||1)+'</span></b><small>'+a.n+' / 10か国 ・ '+(a.prov||0)+'州 ・ リーダー '+esc2(a.leader||'')+(a.motto?' ・ 「'+esc2(a.motto)+'」':'')+'</small></div>'+(mine?'<span class="ea-chip good">加盟中</span>':!A.none?'':a.applied?'<span class="ea-chip">申請中</span>':a.n>=10?'<span class="ea-chip">満員</span>':'<button class="ea-b pri sm" data-aj="'+a.id+'">'+(a.open?'加盟する':'申請する')+'</button>')+'</div>'}).join('')+'</div>':'<p style="font-size:12.5px;opacity:.85">まだ連合軍がありません。最初の連合軍を結成しよう！</p>';
    if(A.none)h+='<div class="ea-row" style="margin-top:10px"><button class="ea-b ok big" data-tb2="make">'+ico('flag',15)+'自分で結成する</button></div>'}
  else if(tab==='make'){h+='<p style="font-size:12px;opacity:.85;line-height:1.6;margin:0 0 8px">結成すると、あなたがリーダーになります。費用 '+fm(500)+'。</p>'+
      '<div class="ea-sec">名前（2〜16文字）</div><input class="ea-in" id="eaANm" maxlength="16" placeholder="例：アジア連合" style="width:100%">'+
      '<div class="ea-sec">略称（2〜4文字・地図に出ます）</div><input class="ea-in" id="eaATg" maxlength="4" placeholder="例：ASIA" style="width:100%">'+
      '<div class="ea-sec">色</div><div class="ea-row" style="gap:6px">'+ALC.map((c,i)=>'<button class="ea-colb'+(i===0?' on':'')+'" data-mcol="'+c+'" style="background:'+c+'"></button>').join('')+'</div>'+
      '<div class="ea-row" style="margin-top:12px"><button class="ea-b pri big" id="eaAMake">'+ico('flag',15)+'結成する</button></div>'}
  panel('alli:'+tab,h,true);bindTabs(t=>openAlli(t));const pn=$('eaPanel');
  pn.querySelectorAll('[data-tb2]').forEach(b=>b.onclick=()=>openAlli(b.dataset.tb2));if(!A.none){rallyBind(A,pn);alliPowerBind(A,pn)}
  pn.querySelectorAll('[data-aj]').forEach(b=>b.onclick=async()=>{b.disabled=true;const r=await rpc('geo_alli_join',{p_aid:+b.dataset.aj});if(r&&r.ok){SFX('open');if(!r.applied)celebrate('alli','連合軍に加盟！','仲間と一緒に戦おう','🤝');advSay(r.applied?'加盟を申請しました。リーダーの返事を待ちましょう':'連合軍に加盟しました！');EA.alli=null;await refreshWorld();openAlli()}else b.disabled=false});
  pn.querySelectorAll('[data-arq]').forEach(b=>b.onclick=async()=>{const [u,ok]=b.dataset.arq.split('|');const r=await rpc('geo_alli_answer',{p_uid:u,p_ok:ok==='1'});if(r&&r.ok){SFX('open');openAlli('members')}});
  pn.querySelectorAll('[data-am]').forEach(b=>b.onclick=()=>alliMember(A,b.dataset.am));
  let mc=ALC[0];pn.querySelectorAll('[data-mcol]').forEach(b=>b.onclick=()=>{mc=b.dataset.mcol;pn.querySelectorAll('[data-mcol]').forEach(x=>x.classList.toggle('on',x===b))});
  const mk=$('eaAMake');if(mk)mk.onclick=async()=>{const nm=$('eaANm').value.trim(),tg=$('eaATg').value.trim();if(nm.length<2||tg.length<2){advSay('名前と略称を2文字以上で入れてください');return}mk.disabled=true;const r=await rpc('geo_alli_create',{p_name:nm,p_tag:tg,p_color:mc});if(r&&r.ok){celebrate('alli','連合軍結成！','「'+nm+'」','🏳️');advSay('連合軍「'+nm+'」を結成しました！仲間をさそいましょう');EA.alli=null;await refreshAll();openAlli('home')}else mk.disabled=false};
  pn.querySelectorAll('[data-acol]').forEach(b=>b.onclick=async()=>{await rpc('geo_alli_admin',{p_act:'set',p_data:{color:b.dataset.acol}});openAlli('members')});
  const op=$('eaAOpen');if(op)op.onclick=async()=>{await rpc('geo_alli_admin',{p_act:'set',p_data:{open:!A.open}});openAlli('members')};
  const mo=$('eaAMotto');if(mo)mo.onclick=async()=>{const v=prompt('ひとこと（60文字まで）',A.motto||'');if(v==null)return;await rpc('geo_alli_admin',{p_act:'set',p_data:{motto:v}});openAlli('members')};
  const lv=$('eaALeave');if(lv)lv.onclick=async()=>{if(!await confirmEa('連合軍を抜ける','「'+A.name+'」を抜けます。'+(A.role==='leader'?'リーダーは次の人に交代します（ひとりなら解散）。':'')+'仲間との味方関係もなくなります','抜ける',true))return;const r=await rpc('geo_alli_leave',{});if(r&&r.ok){EA.alli=null;await refreshAll();openAlli('list')}}}
function alliMember(A,uid){const x=(A.members||[]).find(m=>m.uid===uid);if(!x)return;const lead=A.role==='leader'&&x.k!==myKey();
  const m=$('eaModal');m.innerHTML='<div class="ea-mc"><div class="ea-ev-b"><h4>'+esc2(x.full)+'</h4><p>'+({leader:'リーダー',officer:'幹部',member:'メンバー'}[x.role])+' ・ '+x.prov+'州</p><div class="ea-list">'+
    '<button class="ea-li" data-mact="go"><span class="ea-ui">'+ico('pin')+'</span><div class="t"><b>首都を見る</b></div></button>'+
    (lead?'<button class="ea-li" data-mact="officer"><span class="ea-ui">⭐</span><div class="t"><b>'+(x.role==='officer'?'幹部から外す':'幹部にする')+'</b><small>幹部は加盟申請に返事できます</small></div></button><button class="ea-li" data-mact="leader"><span class="ea-ui">👑</span><div class="t"><b>リーダーを譲る</b></div></button><button class="ea-li" data-mact="kick"><span class="ea-ui" style="color:#ff8a7a">'+ico('x')+'</span><div class="t"><b>追放する</b></div></button>':'')+
    '</div><div class="ea-row"><button class="ea-b big" id="eaNo">とじる</button></div></div></div>';m.classList.add('on');$('eaNo').onclick=closeModal;
  m.querySelectorAll('[data-mact]').forEach(b=>b.onclick=async()=>{const a=b.dataset.mact;if(a==='go'){closeModal();const p=P[x.cap];if(p){setMode('map');flyTo(p.lon,p.lat,3);selectProv(p.id)}return}
    if((a==='kick'||a==='leader')&&!await confirmEa(a==='kick'?'追放する':'リーダーを譲る',x.full+(a==='kick'?' を連合軍から外します':' を新しいリーダーにします'),a==='kick'?'追放する':'譲る',true))return;
    const r=await rpc('geo_alli_admin',{p_act:a,p_uid:uid});closeModal();if(r&&r.ok){SFX('open');openAlli('members')}})}

/* ===== 招集（連合軍） ===== */
let FP_FORCE=null;
function rallyH(A){const R=A.rallies||[];const mk=myKey();
  let h='<div class="ea-sec">'+ico('sword',14)+'招集（連合軍） <small>仲間の軍を集めて、同時に攻めこむ</small></div>';
  if(!R.length)return h+'<p style="font-size:11.5px;opacity:.75;line-height:1.6;margin:0 0 8px">いま招集はありません。戦争中の相手の州か武装勢力の州をタップして「📣 連合軍で招集」を押すと、仲間に呼びかけられます。</p>';
  return h+'<div class="ea-list">'+R.map(ry=>{const mine=(ry.armies||[]).filter(x=>x.k===mk);const p=P[ry.prov]||{};
    return '<div class="ea-rally"><div class="ea-rally-h"><b>📣 '+esc2(p.name||'')+'</b><small>'+esc2(ry.lname||'')+' の招集 ・ '+(ry.status==='gather'?'出発まで <span data-cd="'+ry.start_at+'">…</span>':'進軍中（到着 <span data-cd="'+ry.arrive_at+'">…</span>）')+'</small></div>'+
      '<div class="ea-rally-a">'+((ry.armies||[]).length?ry.armies.map(x=>'<span class="ea-chip'+(x.k===mk?' good':'')+'">'+esc2(x.full||'')+'：'+esc2(x.name)+'</span>').join(''):'<small style="opacity:.7">まだ参加した軍はありません</small>')+'</div>'+
      '<div class="ea-row" style="gap:6px">'+(ry.status==='gather'?'<button class="ea-b pri sm" data-rj="'+ry.id+'">軍を送って参加</button>':'')+mine.filter(x=>x.status==='rally'&&ry.status==='gather').map(x=>'<button class="ea-b sm" data-rl="'+x.id+'">'+esc2(x.name)+'をやめる</button>').join('')+'<button class="ea-b sm" data-rg="'+ry.prov+'">地図</button>'+((ry.leader===(me&&me.id)||A.role==='leader')&&ry.status==='gather'?'<button class="ea-b warn sm" data-rc="'+ry.id+'">取り消す</button>':'')+'</div></div>'}).join('')+'</div>'}
function rallyBind(A,pn){
  pn.querySelectorAll('[data-rj]').forEach(b=>b.onclick=()=>rallyPick(A,+b.dataset.rj));
  pn.querySelectorAll('[data-rl]').forEach(b=>b.onclick=async()=>{await rpc('geo_rally_leave',{p_army:+b.dataset.rl});await refreshAll();openAlli('home')});
  pn.querySelectorAll('[data-rc]').forEach(b=>b.onclick=async()=>{if(!await confirmEa('招集を取り消す','集まった軍はその場で待機にもどります','取り消す',true))return;const r=await rpc('geo_rally_cancel',{p_rally:+b.dataset.rc});if(r&&r.ok){await refreshAll();openAlli('home')}});
  pn.querySelectorAll('[data-rg]').forEach(b=>b.onclick=()=>{const p=P[+b.dataset.rg];if(!p)return;setMode('map');flyTo(p.lon,p.lat,Math.max(V.s,3));selectProv(p.id)})}
function rallyPick(A,rid){const ry=(A.rallies||[]).find(x=>x.id===rid);if(!ry)return;const mk=myKey();
  const L=(EA.world.armies||[]).filter(a=>a.k===mk&&a.status==='idle').map(a=>{FP_FORCE=ry.prov;let r=null;try{r=findPath(a,ry.prov)}catch(e){}FP_FORCE=null;return {a,r}}).filter(x=>x.r);
  const m=$('eaModal');m.innerHTML='<div class="ea-mc"><div class="ea-ev-b"><h4>参加する軍をえらぶ</h4><p style="font-size:12px">目標：'+esc2((P[ry.prov]||{}).name||'')+'。出発の時間になると、全員が同時に着くように自動で出発します。</p><div class="ea-list" style="max-height:48vh;overflow:auto">'+
    (L.length?L.map(({a,r})=>'<button class="ea-li" data-rpa="'+a.id+'">'+keyBadge(a.k)+'<div class="t"><b>'+esc2(a.name)+'</b><small>'+unitStr(a.units)+' ・ 攻撃力'+armyAtk(a,P[ry.prov]?.terr,P[ry.prov]?.coast).toFixed(1)+' ・ 約'+ftime(r.sec)+'</small></div></button>').join(''):'<p style="font-size:12.5px;opacity:.85">送れる軍がありません（とまっている軍で、道がつながっている必要があります）</p>')+
    '</div><div class="ea-row"><button class="ea-b big" id="eaNo">とじる</button></div></div></div>';m.classList.add('on');$('eaNo').onclick=closeModal;
  m.querySelectorAll('[data-rpa]').forEach(b=>b.onclick=async()=>{const x=L.find(z=>z.a.id===+b.dataset.rpa);b.disabled=true;m.querySelectorAll('[data-rpa]').forEach(x=>x.disabled=true);const r=await rpc('geo_rally_join',{p_rally:rid,p_army:x.a.id,p_path:x.r.path,p_secs:Math.round(x.r.sec)});if(!b.isConnected)return;closeModal();if(r&&r.ok){SFX('open');advSay(x.a.name+'が招集に参加しました。出発の時間まで待機します');await refreshAll();openAlli('home')}})}
async function rallyStart(prov){
  const scope=generation,view=EA.panelKey,A=await alliLoad();
  if(scope!==generation||EA.panelKey!==view||$('eaModal').classList.contains('on'))return;
  if(!A||A.none){advSay('連合軍に入ると招集できます');return}
  const m=$('eaModal');m.innerHTML='<div class="ea-mc"><div class="ea-ev-b"><h4>📣 '+esc2(P[prov].name)+' へ招集</h4><p>連合軍の仲間に呼びかけて、軍を集めます。出発の時間になると、集まった軍が同時に着くように出発します。</p><div class="ea-row">'+[3,5,10].map(n=>'<button class="ea-b pri big" data-rm="'+n+'">'+n+'分後に出発</button>').join('')+'</div><div class="ea-row"><button class="ea-b big" id="eaNo">やめる</button></div></div></div>';m.classList.add('on');$('eaNo').onclick=closeModal;
  m.querySelectorAll('[data-rm]').forEach(b=>b.onclick=async()=>{m.querySelectorAll('button').forEach(el=>el.disabled=true);
    const r=await rpc('geo_rally_start',{p_prov:prov,p_mins:+b.dataset.rm});
    if(scope!==generation||!b.isConnected)return;closeModal();if(r&&r.ok){celebrate('alli','招集をかけた！','仲間の軍が集まるのを待とう','📣');advSay('招集をかけました！自分の軍も参加させましょう');EA.alli=null;openAlli('home')}})}

/* ===== 演出（お祝い・通知・ガチャの光・戦闘の衝突） ===== */
const CELEC={build:['#ffd36a','#ff9a3d'],capture:['#ffcf4a','#ff5a3d'],war:['#ff4d4d','#8a0f0f'],alli:['#6ab4ff','#b07cff'],research:['#6affe0','#3d8bff'],mile:['#ffe7a3','#c9a14a'],win:['#ffd76a','#d8432e'],unit:['#9fd0ff','#3d6bff'],claim:['#9fffb0','#3dbb6a']};
let celeQ=[],celeOn=false;
/* 戦争に勝ったとき（戦っていた国の最後の州を自分がとったとき。相手ごとに1回） */
function warWinCheck(prev,old){const mk=myKey();let mine=0,mineOld=0;EA.ownMap.forEach(k=>{if(k===mk)mine++});old.forEach(k=>{if(k===mk)mineOld++});if(!mine)return;
  prev.forEach(([e,n,nm])=>{let left=0;EA.ownMap.forEach(k=>{if(k===e)left++});if(left)return;let took=0;old.forEach((k,id)=>{if(k===e&&EA.ownMap.get(id)===mk)took++});if(!took)return;
    const nk='ea_win_'+(EA.wid||1)+'_'+mk+'_'+e;try{if(localStorage.getItem(nk))return;localStorage.setItem(nk,'1')}catch(e){}
    celebrate('win','戦争に勝利！',(nm||'敵国')+' の最後の州を手に入れました','🏆',[mineOld,mine,'州','領土']);try{advSay((nm||'敵国')+'との戦争に勝ちました！')}catch(x){}})}
/* 領土の節目（はじめてその州数に届いたときだけ。国ごとに1回） */
const LMILE=[[5,'町から国へ','5つの州をおさめる国になりました'],[10,'小さな国','10州。地図の上で名前が目立ちはじめます'],[20,'地方の強国','20州。まわりの国が一目おく広さです'],[30,'大国','30州。軍の動かし方が勝負を決めます'],[50,'大陸の大国','50州。大陸に名がとどろく国になりました'],[75,'列強','75州。世界の流れを動かす国です'],[100,'世界の大国','100州。この地球で指折りの国になりました'],[150,'覇権国','150州。歴史に残る広さです'],[200,'地球の主','200州。ここまで来た国はほとんどありません']];
function landMile(f,t){try{if(!(t>f))return;const m=LMILE.filter(x=>f<x[0]&&t>=x[0]).pop();if(!m)return;const nk='ea_mile_'+(EA.wid||1)+'_'+myKey()+'_'+((EA.me&&EA.me.n&&EA.me.n.name)||'');let got=0;try{got=+localStorage.getItem(nk)||0}catch(e){}if(got>=m[0])return;try{localStorage.setItem(nk,String(m[0]))}catch(e){}
  celebrate('mile',m[1],m[2],'🏛',[f,t,'州','領土の節目'])}catch(e){}}
function celebrate(kind,title,sub,icon,cnt){celeQ.push([kind,title,sub,icon,cnt]);if(!celeOn)celeNext()}
function celeNext(){const it=celeQ.shift();if(!it){celeOn=false;return}celeOn=true;const [kind,title,sub,icon,cnt]=it;const c=CELEC[kind]||CELEC.build;
  const d=document.createElement('div');d.className='ea-cele k-'+kind;d.style.setProperty('--c1',c[0]);d.style.setProperty('--c2',c[1]);
  let parts='';for(let i=0;i<26;i++){const a=Math.random()*360,dist=120+Math.random()*180,sz=4+Math.random()*7;parts+='<i style="--a:'+a+'deg;--d:'+dist+'px;--s:'+sz+'px;--t:'+(0.15+Math.random()*0.35)+'s;--h:'+(Math.random()<.5?c[0]:c[1])+'"></i>'}
  d.innerHTML='<div class="cr"></div><div class="cg"></div><div class="cp">'+parts+'</div><div class="cb"><div class="ci">'+(function(){const im=kind==='mile'?'flag':kind==='build'?'castle':kind==='research'?'flask':(kind==='war'||kind==='win')?'sword':(kind==='alli'&&(icon==='🤝'||icon==='🏳️'))?'flag':'';return im?'<img class="ci-im" src="img/ic/'+im+'.webp" alt="" width="84" height="84">':(icon||'✨')})()+'</div><b>'+esc2(title)+'</b>'+(sub?'<small>'+esc2(sub)+'</small>':'')+(cnt?'<div class="cn">'+(cnt[3]?'<em>'+esc2(cnt[3])+'</em>':'')+'<span>'+cnt[0]+'</span><i>'+esc2(cnt[2]||'')+'</i></div>':'')+'</div>';
  ($('eaUI')||document.body).appendChild(d);if(cnt){const sp=d.querySelector('.cn span');const f=+cnt[0]||0,t=+cnt[1]||0;const rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;if(rm||f===t)sp.textContent=t;else setTimeout(()=>{const t0=performance.now(),du=Math.min(900,300+Math.abs(t-f)*90);const st=now=>{const k=Math.min(1,(now-t0)/du),e=1-Math.pow(1-k,3);sp.textContent=Math.round(f+(t-f)*e);if(k<1)requestAnimationFrame(st);else{sp.parentNode.classList.add('done')}};requestAnimationFrame(st)},420)}if(kind==='war'){const u=$('eaUI');u&&u.classList.add('ea-shake');setTimeout(()=>u&&u.classList.remove('ea-shake'),600);BL&&BL(120,.35,.08,'sawtooth')}else{SFX('win')}H(kind==='war'?[40,30,60]:[10,30,10,30,40]);
  let gone=false;const end=()=>{if(gone)return;gone=true;d.classList.add('out');setTimeout(()=>{d.remove();celeNext()},380)};d.onclick=end;setTimeout(end,kind==='war'?2200:(kind==='mile'||kind==='win')?3400:2600)}
function popNote(icon,title,sub,col){const box=$('eaPops')||(()=>{const b=document.createElement('div');b.id='eaPops';($('eaUI')||document.body).appendChild(b);return b})();
  const d=document.createElement('div');d.className='ea-pop';d.style.setProperty('--pc',col||'#ffd36a');d.innerHTML='<span class="pi">'+icon+'</span><div><b>'+esc2(title)+'</b>'+(sub?'<small>'+esc2(sub)+'</small>':'')+'</div>';box.appendChild(d);
  while(box.children.length>3)box.firstChild.remove();setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),400)},2600)}
function beamsH(r){return '<div class="ea-beams r-'+(r||'R')+'">'+[0,1,2,3,4,5,6].map(i=>'<i style="--i:'+i+'"></i>').join('')+'</div>'}

/* ===== 部隊の見た目（兵士が歩く・戦車が走る・飛行機が飛ぶ・船がゆれる） ===== */
const UIM={};function uImg(k){const src=IMG['u_'+k];if(!src)return null;let im=UIM[k];if(!im){im=new Image();im.onload=()=>EA.dirty=true;im.src=src;UIM[k]=im}return im.complete&&im.naturalWidth?im:null}
function drawUnitImg(g,k,x,y,w,flip,alpha,rot){const im=uImg(k);if(!im)return false;const h=w*im.naturalHeight/im.naturalWidth;g.save();g.globalAlpha=alpha;g.translate(x,y);if(rot)g.rotate(rot);if(flip)g.scale(-1,1);g.shadowColor='rgba(0,0,0,.75)';g.shadowBlur=5;g.shadowOffsetY=2;g.drawImage(im,-w/2,-h/2,w,h);g.restore();return true}
function drawArmySprite(g,o){const {x,y,t,main,tot,n,col,mine,sel,train,mv,inB,hp,ck,dir,seaLeg,cmdr}=o;
  const Z=Math.max(46,Math.min(62,40+V.s*1.6));const flip=dir>0;const al=train?0.55:1;
  let uk=seaLeg&&main!=='air'?'nav':main;
  const order=Object.keys(tot).filter(k=>tot[k]>0).sort((a,b)=>tot[b]-tot[a]);
  const second=order.find(k=>k!==main&&k!=='air'&&k!=='nav'&&uk!=='nav');
  const hasAir=(tot.air|0)>0&&uk!=='air';
  // 地面の影と持ち主の色の輪
  const gy=y+Z*0.26,R0=Z*0.5;g.save();
  g.fillStyle='rgba(0,0,0,.45)';g.beginPath();g.ellipse(x,y+R0*0.9,R0*0.95,R0*0.28,0,0,7);g.fill();
  const grd=g.createRadialGradient(x,y-R0*0.3,R0*0.1,x,y,R0);grd.addColorStop(0,'rgba(40,52,90,.96)');grd.addColorStop(1,'rgba(8,12,28,.96)');g.fillStyle=grd;g.beginPath();g.arc(x,y,R0,0,7);g.fill();
  g.lineWidth=3.2;g.strokeStyle=col;g.beginPath();g.arc(x,y,R0,0,7);g.stroke();
  g.lineWidth=1.2;g.strokeStyle=mine?'rgba(255,255,255,.95)':'rgba(255,255,255,.4)';g.beginPath();g.arc(x,y,R0+2.4,0,7);g.stroke();
  if(sel){g.strokeStyle='#ffd23f';g.lineWidth=3;g.globalAlpha=.55+.45*Math.sin(t*6);g.beginPath();g.arc(x,y,R0+6+Math.sin(t*6)*2,0,7);g.stroke()}
  if(inB){g.strokeStyle='rgba(255,80,60,'+(.5+.5*Math.sin(t*10))+')';g.lineWidth=2.5;g.beginPath();g.arc(x,y,R0+4,0,7);g.stroke()}
  g.restore();
  // 2番目の兵種（うしろに小さく）
  if(second)drawUnitImg(g,second,x-dir*Z*0.34,y+Z*0.04+(mv?-Math.abs(Math.sin(t*9+1))*1.5:0),Z*0.5,flip,al*0.95,0);
  // 主力
  let ox=0,oy=0,rot=0,w=Z;
  if(uk==='inf'){oy=mv?-Math.abs(Math.sin(t*9))*3:Math.sin(t*2)*0.7}
  else if(uk==='arm'||uk==='art'){if(mv){ox=Math.sin(t*41)*0.6;oy=Math.sin(t*23)*0.7;rot=Math.sin(t*7)*0.015}}
  else if(uk==='air'){oy=-Z*0.42+Math.sin(t*2.2)*3.5;rot=mv?-dir*0.1:Math.sin(t*1.3)*0.05;w=Z*0.95;
    g.fillStyle='rgba(0,0,0,.22)';g.beginPath();g.ellipse(x,gy,Z*0.3,Z*0.08,0,0,7);g.fill()}
  else if(uk==='nav'){oy=Math.sin(t*1.7)*1.6;rot=Math.sin(t*1.2)*0.045;w=Z*1.08;
    g.save();g.strokeStyle='rgba(200,235,255,.75)';g.lineWidth=1.6;for(let i=0;i<3;i++){const ph=(t*1.8+i/3)%1;g.globalAlpha=(1-ph)*(mv?0.9:0.45);g.beginPath();g.ellipse(x-dir*(Z*0.35+ph*Z*0.5),gy+1,Z*(0.12+ph*0.3),Z*(0.05+ph*0.06),0,0,7);g.stroke()}g.restore()}
  if(inB){ox+=Math.sin(t*53)*1.4;oy+=Math.cos(t*47)*0.8;if(Math.random()<.35){g.save();g.fillStyle='rgba(255,'+(180+Math.random()*60|0)+',80,.95)';g.shadowColor='#ffb347';g.shadowBlur=10;g.beginPath();g.arc(x-dir*-Z*0.5+(Math.random()-.5)*6,y-4+(Math.random()-.5)*8,2+Math.random()*3,0,7);g.fill();g.restore()}}
  drawUnitImg(g,uk,x+ox,y-Z*0.08+oy,w*0.92,flip,al,rot);
  // 航空の護衛（まわりを飛ぶ）
  if(hasAir){const ang=t*1.6;const ex=x+Math.cos(ang)*Z*0.48,ey=y-Z*0.62+Math.sin(ang*2)*3;drawUnitImg(g,'air',ex,ey,Z*0.5,Math.sin(ang)>0?!flip:flip,al,Math.sin(ang)*0.12)}
  // 数のプレート
  const py=y+Z*0.56;g.font='900 11px sans-serif';const txt=String(n);const pw=Math.max(28,g.measureText(txt).width+20);
  g.fillStyle='rgba(8,12,28,.92)';rr(g,x-pw/2,py-7.5,pw,15,7);g.fill();g.fillStyle=col;rr(g,x-pw/2,py-7.5,7,15,4);g.fill();
  g.strokeStyle=sel?'#ffd23f':mine?'rgba(255,255,255,.9)':'rgba(255,255,255,.35)';g.lineWidth=sel?2:1;rr(g,x-pw/2,py-7.5,pw,15,7);g.stroke();
  g.fillStyle=train?'#9fb4c8':'#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,x+3,py+.5);
  if(ck){g.fillStyle='#ffcf4a';g.beginPath();g.arc(x+pw/2-1,py-7,5,0,7);g.fill();g.fillStyle='#2a1600';g.font='900 7px sans-serif';g.fillText('★',x+pw/2-1,py-6.5)}
  if(hp<0.99){g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x-pw/2,py+9,pw,3);g.fillStyle=hp>.5?'#3ddc97':hp>.25?'#ffd23f':'#ff5a4e';g.fillRect(x-pw/2,py+9,pw*hp,3)}
  if(train){g.font='800 9px sans-serif';g.fillStyle='#cfe0ff';g.fillText('訓練中',x,y-Z*0.62)}
  return Z}

/* ===== 州をまとめて整備・まとめて建てる・軍をまとめて送る ===== */
function provPlanSheet(id){const kinds=FAC.filter(k=>k!=='gov'||id===EA.me.n.capital);let lvl=2;const sel=new Set(kinds);
  const m=$('eaModal');
  let request=0;
  m.innerHTML='<div class="ea-mc"><div class="ea-ev-b"><p>工事の見積もりを計算中…</p><button class="ea-b" id="eaNo">やめる</button></div></div>';
  m.classList.add('on');$('eaNo').onclick=closeModal;
  const render=async()=>{
    clearTimeout(EA.ppT);
    const token=++request,root=m.firstElementChild,scroll=m.querySelector('.ea-list')?.scrollTop||0;
    _dis('ppGo',true);
    const d=await rpc('geo_prov_plan',{p_prov:id,p_level:lvl,p_kinds:[...sel],p_dry:true},true);
    if(token!==request||!root?.isConnected)return;
    if(!d||!d.ok){advSay((d&&d.msg)||'読みこめませんでした');if(!$('ppGo'))closeModal();return}
    const L=d.list||[];const row=k=>{const it=L.find(x=>x.k===k);const on=sel.has(k);return '<label class="ea-li bk'+(it&&it.why&&on?' off':'')+'"><input type="checkbox" data-pk="'+k+'" '+(on?'checked':'')+'><span class="ea-qe">'+(FACEMO[k]||'🏗')+'</span><div class="t"><b>'+FACN[k]+'</b><small>'+(it?(it.tg?'Lv'+it.lv+' → <b style="color:#ffd36a">Lv'+it.tg+'</b>'+(it.lv===0?'（新しく建てる）':''):'Lv'+it.lv+' ・ '+esc2(it.why||'')):'えらんでいない')+'</small></div></label>'};
    m.innerHTML='<div class="ea-mc"><div class="ea-ev-b"><h4>🏗 '+esc2(P[id].name)+'をまとめて整備</h4><p style="font-size:12px;margin:0 0 6px">えらんだ施設を、目標のレベルまで順番に建てたり上げたりします。工事枠があくたびに自動で次へ進みます（お金はそのとき払います）。</p>'+
      '<div class="ea-sec">目標のレベル</div><div class="ea-lvc">'+[1,2,3,4,5,6,7,8,9,10].map(n=>'<button class="'+(n===lvl?'on':'')+'" data-pl="'+n+'">'+n+'</button>').join('')+'</div>'+
      '<div class="ea-row" style="gap:6px;margin-top:6px"><button class="ea-b sm" id="ppAll">全部えらぶ</button><button class="ea-b sm" id="ppNone">全部はずす</button></div>'+
      '<div class="ea-list" style="max-height:40vh;overflow:auto">'+kinds.map(row).join('')+'</div>'+
      '<p style="font-size:12px;margin:8px 0">工事 <b>'+d.ups+'回</b> ・ 合計 約<b>'+fm(d.est)+'</b>'+(d.govl<lvl&&id!==EA.me.n.capital?'<br><small style="opacity:.75">※ほかの施設は政府庁舎のレベル（いま'+d.govl+'）までしか上がりません</small>':'')+'</p>'+
      '<div class="ea-row"><button class="ea-b pri big" id="ppGo" '+(d.ups?'':'disabled')+'>整備をはじめる</button><button class="ea-b big" id="eaNo">やめる</button></div></div></div>';
    m.querySelector('.ea-list').scrollTop=scroll;$('eaNo').onclick=closeModal;
    m.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{lvl=+b.dataset.pl;render()});
    m.querySelectorAll('[data-pk]').forEach(b=>b.onchange=()=>{b.checked?sel.add(b.dataset.pk):sel.delete(b.dataset.pk);request++;_dis('ppGo',true);clearTimeout(EA.ppT);EA.ppT=setTimeout(()=>{if(b.isConnected)render()},180)});
    $('ppAll').onclick=()=>{kinds.forEach(k=>sel.add(k));render()};$('ppNone').onclick=()=>{sel.clear();render()};
    $('ppGo').onclick=async()=>{const go=$('ppGo');if(go.disabled)return;
      clearTimeout(EA.ppT);request++;
      m.querySelectorAll('input,button').forEach(el=>el.disabled=true);
      const r=await rpc('geo_prov_plan',{p_prov:id,p_level:lvl,p_kinds:[...sel]},true);if(go.isConnected)closeModal();
      if(r&&r.ok){SFX('open');H([8,30,8]);popNote('🏗',P[id].name+'の整備を予約','工事'+r.ups+'回・約'+fm(r.est),'#ffd36a');advSay(P[id].name+'の整備を始めました。工事枠があくたびに自動で進みます');await refreshMe();if(EA.panelKey==='prov:'+id)selectProv(id,'fac',true)}else advSay((r&&r.msg)||'できませんでした')}};
  render()}
function multiPickStart(){closePanel();if(EA.mode!=='map')setMode('map');EA.multiPick=true;let c=$('eaPickHint');if(!c){c=document.createElement('div');c.id='eaPickHint';($('eaUI')||document.body).appendChild(c)}
  c.innerHTML='<b>行き先の州をタップ</b><small>集合場所か、攻める州をえらんでください</small><button class="ea-b sm" id="eaPickX">やめる</button>';c.classList.add('on');$('eaPickX').onclick=multiPickEnd;advSay('軍を集めたい州か、攻めたい州をタップしてください')}
function multiPickEnd(){EA.multiPick=false;EA.pickPre=null;EA.dirty=true;const c=$('eaPickHint');if(c)c.classList.remove('on');boxSelEnd()}
/* 範囲をなぞって軍をまとめてえらぶ（要望箱から） */
function boxSelEnd(){const o=$('eaBoxL');if(o)o.remove()}
// 縮小時に省略された部隊も、州の中心が選択範囲内なら対象にする。
function idleInBox(x0,y0,x1,y1){
  if(!EA.world)return [];
  const l=Math.min(x0,x1),r=Math.max(x0,x1),t=Math.min(y0,y1),b=Math.max(y0,y1);
  const index=armyIndex(),marks=new Map(armyView().marks.map(m=>[m.gr,m])),ids=[];
  const mk=myKey();
  for(const a of EA.world.armies||[]){
    if(a.k!==mk||a.status!=='idle')continue;
    const gr=index.byId.get(a.id);if(!gr)continue;
    const mark=marks.get(gr),x=mark?.x??wrapX(gr.p.lx),y=mark?.y??sy(gr.p.ly);
    if(x>=l&&x<=r&&y>=t&&y<=b)ids.push(a.id)
  }
  return ids
}
function boxSelStart(){closePanel();multiPickEnd();if(EA.mode!=='map')setMode('map');let c=$('eaPickHint');if(!c){c=document.createElement('div');c.id='eaPickHint';($('eaUI')||document.body).appendChild(c)}
  c.innerHTML='<b>指でなぞって範囲をえらぶ</b><small>範囲内の待機中の自軍を選択します。省略中の軍も含みます</small><button class="ea-b sm" id="eaPickX">やめる</button>';c.classList.add('on');$('eaPickX').onclick=multiPickEnd;
  const o=document.createElement('div');o.id='eaBoxL';o.innerHTML='<div class="bx"></div><span class="bn"></span>';($('eaUI')||document.body).appendChild(o);const bx=o.firstChild,bn=o.lastChild;let st=null;
  const pick=idleInBox;
  o.onpointerdown=e=>{e.preventDefault();try{o.setPointerCapture(e.pointerId)}catch(_){}st={x:e.clientX,y:e.clientY};bx.style.cssText='left:'+st.x+'px;top:'+st.y+'px;width:0;height:0';o.classList.add('drag');bn.textContent=''};
  o.onpointermove=e=>{if(!st)return;const x=e.clientX,y=e.clientY;bx.style.cssText='left:'+Math.min(st.x,x)+'px;top:'+Math.min(st.y,y)+'px;width:'+Math.abs(x-st.x)+'px;height:'+Math.abs(y-st.y)+'px';const n=pick(st.x,st.y,x,y).length;bn.textContent=n?n+'軍':'';bn.style.cssText='left:'+x+'px;top:'+y+'px'};
  o.onpointercancel=()=>{if(!st)return;st=null;o.classList.remove('drag');bx.style.cssText='width:0;height:0';bn.textContent=''};
  o.onpointerup=e=>{if(!st)return;const ids=pick(st.x,st.y,e.clientX,e.clientY);st=null;o.classList.remove('drag');
    if(Math.abs(e.clientX-(parseFloat(bx.style.left)||0))<4&&!ids.length){return}
    if(!ids.length){H(6);advSay('範囲の中に、待機中の自分の軍がありませんでした。もう一度なぞってみてください');return}
    H([8,24,8]);boxSelEnd();EA.multiPick=true;EA.pickPre=ids;EA.dirty=true;c.innerHTML='<b>'+ids.length+'軍をえらびました</b><small>集合する州か、攻める州をタップしてください</small><button class="ea-b sm" id="eaPickX">やめる</button>';c.classList.remove('on');void c.offsetWidth;c.classList.add('on');$('eaPickX').onclick=multiPickEnd;advSay(ids.length+'軍をえらびました。行き先の州をタップしてください')};
  advSay('先に地図を動かして、軍が見える場所にしてから、指で四角になぞってください')}
function drawPickRing(g,now){if(!EA.pickPre||!EA.pickPre.length)return;const set=new Set(EA.pickPre),rm=atlasMotion.matches;ARMS.forEach(a=>{if(!a.ids.some(id=>set.has(id)))return;const k=rm?0:(Math.sin(now*4)+1)/2;g.strokeStyle='rgba(255,210,63,'+(0.55+0.35*k)+')';g.lineWidth=2;g.beginPath();g.arc(a.x,a.y,18+k*3,0,7);g.stroke()})}
async function sendMany(dest,list,rows){const scope=generation,view=panelVersion;let ok=0,ng=0;const atk=EA.mil.get(dest)||isWar(myKey(),ownerOf(dest));
  let grp=false;if(atk&&list.length>1){const mv=list.map(id=>rows.find(z=>z.a.id===id)).filter(Boolean).map(x=>({a:x.a.id,path:x.r.path}));const r=await rpc('geo_move_group',{p_dest:dest,p_moves:mv},true);if(r&&r.ok){ok=r.n|0;ng=(r.ng|0)+(list.length-mv.length);grp=ok>1}else ng=list.length}else for(const id of list){if(scope!==generation)return;const x=rows.find(z=>z.a.id===id);if(!x){ng++;continue}const r=await rpc('geo_move',{p_army:id,p_path:x.r.path},true);if(r&&r.ok)ok++;else ng++}
  if(scope!==generation)return;
  if(panelVersion===view&&EA.panelKey==='send:'+dest){closePanel();EA.target=null}
  if(ok){SFX('open');H([10,40,10]);if(atk)BL(180,.25,.05,'sawtooth');const mx=Math.max(...list.map(id=>(rows.find(z=>z.a.id===id)||{r:{sec:0}}).r.sec));
    popNote(atk?'⚔':'🚩',(grp?'同時攻撃！ ':atk?'進撃開始！ ':'集合！ ')+ok+'軍が '+P[dest].name+' へ',grp?'約'+ftime(mx)+'後に全軍そろって攻撃':'いちばん遠い軍は約'+ftime(mx)+'で到着',atk?'#ff8a6a':'#9fd0ff');advSay(ok+'軍が'+P[dest].name+'へ向かいました'+(ng?'（'+ng+'軍は動かせませんでした）':'')+(grp?'。近い軍は出発を遅らせて、全軍が同時に着いてから一緒に戦います':''))}
  else advSay('軍を動かせませんでした');await refreshWorld()}

function bpWhyH(bp){const g={};bp.forEach(x=>{if(!x.why)return;const w=String(x.why).replace(/。市場で買えるよ$/,'（市場で買えます）');(g[w]=g[w]||[]).push(P[x.prov]?P[x.prov].name+'・'+FACN[x.k]:FACN[x.k])});const ks=Object.keys(g);if(!ks.length)return '';return '<div class="ea-bpwhy">'+ks.slice(0,4).map(w=>'<div>⏳ <b>'+esc2(w)+'</b><small>'+esc2(g[w].slice(0,4).join('、')+(g[w].length>4?' ほか'+(g[w].length-4)+'件':''))+'</small></div>').join('')+(ks.some(w=>w.includes('この州で工事中'))?'<small class="ea-bpnote">※ 同じ州では1つずつしか工事できません。ほかの州の予約は並行して進みます</small>':'')+'</div>'}
function bplanTimer(m){clearTimeout(EA.bpT);if(!m||!(m.bplan||[]).length)return;const now=Date.now()+srvOff;const ds=(m.bq||[]).map(q=>new Date(q.done).getTime());const free=(m.bq||[]).length<bslots();
  if(free&&Date.now()-(EA.bpLast||0)<45000)return;const wait=free?1500:ds.length?Math.max(800,Math.min(...ds)-now+900):0;if(!wait)return;EA.bpT=setTimeout(async()=>{EA.bpLast=Date.now();const r=await rpc('geo_bplan_kick',{},true);if(r&&r.ok)refreshMe()},Math.min(wait,10*60e3))}
function drawArmyToken(g,o){
  const {x,y,main,n,col,mine,sel,train,inB,hp,ck,na,more,cpu}=o;
  const im=V.s>=2.5?((mine&&weaponSprite(main))||uImg(main)):null;
  g.save();g.translate(Math.round(x*V.dpr)/V.dpr,Math.round(y*V.dpr)/V.dpr);g.lineJoin='round';g.textAlign='center';g.textBaseline='middle';
  // 所属色は縁、数字は濃紺の地。白や黄色の国でも兵数が読める。
  const plate=(x0,y0,w,h,r,c,edge,lw=1)=>{
    rr(g,x0-w/2,y0-h/2,w,h,r);g.fillStyle=c;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=lw;g.stroke()}};
  plate(0,1,33,32,9,'rgba(3,14,21,.75)');
  plate(0,-1,30,28,7,mine?'#143841':'#122332',col,2.3);
  if(mine)plate(0,-1,34,32,9,'transparent','#defaf0',1);
  if(sel||inB){g.strokeStyle=sel?'#ffcf72':'#ff786c';g.lineWidth=2.4;
    for(const a of [-1,1])for(const b of [-1,1]){
      g.beginPath();g.moveTo(a*12,b*19-1);g.lineTo(a*20,b*19-1);g.lineTo(a*20,b*11-1);g.stroke()}}
  if(im){
    const aspect=(im.naturalWidth||im.width)/(im.naturalHeight||im.height),w=Math.min(31,22*aspect),h=w/aspect;
    g.globalAlpha=train?.51:1;g.drawImage(im,-w/2,-h/2-2,w,h);g.globalAlpha=1
  }else{
    g.font='900 14px sans-serif';g.fillStyle=train?'#9eb7c3':'#fbe4b8';g.fillText(UL[main]||'軍',0,-1.5)
  }
  const txt=(im?(UL[main]||'軍')+' ':'')+String(n);
  g.font='700 12px sans-serif';const pw=Math.min(52,Math.max(28,g.measureText(txt).width+10));
  plate(0,16,pw,17,5,'#091d2a',sel?'#ffd07b':col);
  g.fillStyle=train?'#b9d3d6':'#fffbed';g.fillText(txt,0,16,pw-4);
  if(ck){plate(13,-13,12,12,6,'#ffd077','#302519');g.fillStyle='#302519';g.font='900 9px sans-serif';g.fillText('★',13,-12.4)}
  const badge=(tx,x0,y0,c,ink)=>{g.font='800 9px sans-serif';const w=Math.max(14,g.measureText(tx).width+6);
    plate(x0,y0,w,12,4,c,'#102a34');g.fillStyle=ink;g.fillText(tx,x0,y0+.5)};
  if(more>0)badge('+'+more,15,4,'#f2ead6','#142a38');
  if(na>1)badge('×'+na,-12,-13,'#edf9f2','#142a38');
  if(cpu)badge('CPU',0,na>1||ck?-23:-14,'#132b38','#bdd7db');
  if(hp<.99){plate(0,26,pw+2,4,2,'#0a1824');g.fillStyle=hp>.5?'#74dfc7':hp>.25?'#ffd17d':'#ff7869';g.fillRect(-pw/2,25,pw*Math.max(0,hp),2)}
  g.restore();return 30
}
function healCost(a){let v=0;for(const k in (a.units||{})){const U=((EA.me&&EA.me.units)||[]).find(x=>x.k===k);v+=(+a.units[k]||0)*(U?+U.cost:0)}return Math.ceil(v*Math.max(0,1-(+a.hp||0))*0.4)}
function cancelMove(){EA.moveMode=false;EA.plan=null;hint(null);EA.dirty=true}
function legKm(a,b){const A=P[a],B=P[b];const x=Math.sin((B.lat-A.lat)*D2R/2)**2+Math.cos(A.lat*D2R)*Math.cos(B.lat*D2R)*Math.sin((B.lon-A.lon)*D2R/2)**2;return 12742*Math.asin(Math.sqrt(x))}
const TF={mount:1.6,jungle:1.5,wet:1.4,tundra:1.3,ice:2,forest:1.2,desert:1.2,high:1.2};
function legSec(units,a,b){const sea=!P[a].nb.includes(b);let spd=99,land=0;for(const k in units){if(!units[k])continue;if(k!=='air')land++;spd=Math.min(spd,UST[k][2]*weaponFactor(k,2,P[b].terr,P[b].coast))}if(spd===99)spd=4;if(sea&&land)spd=units.nav?7*weaponFactor('nav',2,P[b].terr,P[b].coast):5;let f=1;if(!sea&&land){f=P[b].terr==='mount'&&units.arm?2.2:(TF[P[b].terr]||1)}f*=1-.05*(((EA.me&&EA.me.n&&EA.me.n.tech)||{}).infra|0);const kb=ownerOf(b);if(land&&kb.startsWith('c:')&&!isWar(myKey(),kb))f*=1.3;return Math.max(8,(10+legKm(a,b)/spd*2.2)*f)}
function claimEst(id){const mk=myKey();let src=null,km=1e9;EA.ownMap.forEach((k,pid)=>{if(k!==mk)return;const d=legKm(pid,id);if(d<km||(d===km&&pid<src)){km=d;src=pid}});if(src==null)return{src:null,km:0,tr:0,secs:0};const p=P[id];const f=(TF[p.terr]||1)*(1-.05*(((EA.me&&EA.me.n&&EA.me.n.tech)||{}).infra|0));const tr=Math.min(540,(6+km/6*2.2)*f);return{src,km,tr,secs:Math.round(tr+6+Math.min(30,p.pop/1e6*1.5))}}
/* 部隊の編成：その州にいる自分の軍を全部ならべて、自由に分ける・移す・まとめる・集める */
function orgArmy(id){const a=(EA.world.armies||[]).find(x=>x.id===id);if(!a)return;EA.org={prov:a.prov,src:id,sel:{},to:'new'};drawOrg()}
function orgList(){const mk=myKey();return (EA.world.armies||[]).filter(x=>x.k===mk&&x.prov===EA.org.prov&&x.status==='idle')}
function uTot(u){let t=0;for(const k in u)t+=u[k]|0;return t}
function splitParts(units,kinds,count){
  const parts=Array.from({length:count},()=>({}));let cursor=0;
  for(const k of kinds){
    const n=units[k]|0,base=Math.floor(n/count);
    if(base)for(const p of parts)p[k]=base;
    for(let i=0;i<n%count;i++){
      const p=parts[cursor];p[k]=(p[k]||0)+1;cursor=(cursor+1)%count
    }
  }
  return parts;
}
async function runArmyEdits(edits,verb){
  const scope=generation;let done=0;
  for(const args of edits){
    const result=await rpc('geo_army_edit',args,true);
    if(scope!==generation)return false;
    if(!result?.ok){advSay(verb+'は'+done+' / '+edits.length+'件完了。'+(result?.msg||'通信が途切れました。軍を確認してください'),'warn');return false}
    done++
  }
  return true;
}
function drawOrg(){const O=EA.org;if(!O)return;const L=orgList();if(!L.length){closePanel();return}
  if(!L.find(x=>x.id===O.src)){O.src=L[0].id;O.sel={}}const a=L.find(x=>x.id===O.src);
  if(O.to!=='new'&&!L.find(x=>String(x.id)===O.to&&x.id!==a.id))O.to='new';
  const ks=Object.keys(UNIT).filter(k=>a.units[k]);
  for(const k of Object.keys(O.sel))O.sel[k]=Math.min(O.sel[k],a.units[k]||0);
  const tot=ks.reduce((x,k)=>x+(O.sel[k]|0),0);const mk=myKey();
  const far=(EA.world.armies||[]).filter(x=>x.k===mk&&x.prov!==O.prov&&x.status==='idle');
  let h='<div class="ea-ph"><span class="ea-ui" style="color:#8fe07a">'+ico('people')+'</span><h3>編成<small>'+esc2(P[O.prov].name)+' ・ ここにいる軍 '+L.length+'</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>'+
    '<div class="ea-sec">'+ico('flag',14)+'動かす元の軍</div><div class="ea-och">'+L.map(x=>'<button data-os="'+x.id+'" class="'+(x.id===a.id?'on':'')+'"><b>'+esc2(x.name||'軍')+'</b><small>'+unitStr(x.units)+'</small></button>').join('')+'</div>'+
    '<div class="ea-list">'+ks.map(k=>{const n=a.units[k],q=O.sel[k]|0;return '<div class="ea-li ea-org">'+unitIcon(k)+'<div class="t"><b>'+UNITF[k]+'</b><small>のこる '+(n-q)+' / '+n+'</small></div><div class="ea-stp"><button class="ea-b" data-q="'+k+'|-1">－</button><button class="ea-b ea-qn" data-q="'+k+'|n">'+q+'</button><button class="ea-b" data-q="'+k+'|1">＋</button><button class="ea-b" data-q="'+k+'|a">全部</button></div></div>'}).join('')+'</div>'+
    '<div class="ea-row" style="gap:6px;flex-wrap:wrap"><button class="ea-b" data-qa="h">全種類を半分</button><button class="ea-b" data-qa="a">全部えらぶ</button><button class="ea-b" data-qa="0">えらび直す</button></div>'+
    '<div class="ea-sec">'+ico('send',14)+'行き先</div><div class="ea-och">'+[['new','＋ 新しい軍','つくる']].concat(L.filter(x=>x.id!==a.id).map(x=>[String(x.id),esc2(x.name||'軍'),unitStr(x.units)])).map(t=>'<button data-to="'+t[0]+'" class="'+(O.to===t[0]?'on':'')+'"><b>'+t[1]+'</b><small>'+t[2]+'</small></button>').join('')+'</div>'+
    '<div class="ea-row"><button class="ea-b pri big" id="eaOrgGo"'+(tot?'':' disabled')+'>'+(O.to==='new'?'新しい軍に分ける':'移す')+'（'+tot+'）</button></div>'+
    '<div class="ea-sec">'+ico('bolt',14)+'まとめて編成</div><div class="ea-row" style="gap:6px;flex-wrap:wrap">'+
      (L.length>1?'<button class="ea-b ok" data-oa="merge">ここの軍を全部まとめる</button>':'')+
      (ks.length>1?'<button class="ea-b" data-oa="type">兵の種類ごとに分ける</button>':'')+
      (uTot(a.units)>1?'<button class="ea-b" data-oa="even2">2つに分ける</button>':'')+(uTot(a.units)>2?'<button class="ea-b" data-oa="even3">3つに分ける</button>':'')+
      '<button class="ea-b" data-oa="name">名前を変える</button><button class="ea-b warn" data-oa="dis">解散</button></div>'+
    (far.length?'<div class="ea-sec">'+ico('pin',14)+'集める</div><div class="ea-row"><button class="ea-b" data-oa="rally">ほかの州にいる軍をここに集める（'+far.length+'）</button></div>':'')+
    '<p style="font-size:11px;opacity:.7;margin:6px 0 0">編成できるのは、止まっている軍だけです。移動中の軍は「止まる」を押してから。</p>';
  panel('org:'+O.prov,h,true);const pn=$('eaPanel');
  pn.querySelectorAll('[data-os]').forEach(b=>b.onclick=()=>{H(4);O.src=+b.dataset.os;O.sel={};drawOrg()});
  pn.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{H(4);O.to=b.dataset.to;drawOrg()});
  pn.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{H(4);const [k,v]=b.dataset.q.split('|');const n=a.units[k];let q=O.sel[k]|0;
    if(v==='n'){const t=prompt(UNITF[k]+'をいくつ動かす？（0〜'+n+'）',String(q));if(t==null)return;q=Math.max(0,Math.min(n,Math.floor(+t)||0))}else q=v==='a'?n:Math.max(0,Math.min(n,q+(+v)));O.sel[k]=q;drawOrg()});
  pn.querySelectorAll('[data-qa]').forEach(b=>b.onclick=()=>{H(4);const v=b.dataset.qa;O.sel={};if(v!=='0')ks.forEach(k=>O.sel[k]=v==='a'?a.units[k]:Math.floor(a.units[k]/2));drawOrg()});
  $('eaOrgGo').onclick=async()=>{const u={};for(const k in O.sel)if(O.sel[k])u[k]=O.sel[k];
    if(O.to==='new'&&uTot(u)>=uTot(a.units)){toast('全部は分けられないよ。少なくとも1つ残してね（全部移すなら行き先に別の軍をえらぶ）');return}
    pn.querySelectorAll('[data-os],[data-to],[data-q],[data-qa],[data-oa],#eaOrgGo').forEach(b=>b.disabled=true);
    const r=await rpc('geo_army_edit',O.to==='new'?{p_act:'split',p_a:a.id,p_units:u}:{p_act:'xfer',p_a:a.id,p_b:+O.to,p_units:u});
    if(r&&r.ok){SFX('open');H([8,30,8]);O.sel={};if(r.gone)O.src=r.id;advSay(O.to==='new'?'新しい軍をつくりました':'部隊を移しました');await refreshWorld()}if(EA.org===O&&EA.panelKey==='org:'+O.prov)drawOrg()};
  pn.querySelectorAll('[data-oa]').forEach(b=>b.onclick=async()=>{H(6);const v=b.dataset.oa;
    if(v==='rally'){sendArmyList(O.prov,far.map(x=>x.id));return}
    const scope=generation;let edits=[],msg='';
    if(v==='merge'){edits=L.filter(x=>x.id!==a.id).map(x=>({p_act:'merge',p_a:a.id,p_b:x.id}));msg='ここの軍を「'+(a.name||'軍')+'」にまとめました'}
    else if(v==='type'){edits=ks.slice(1).map(k=>({p_act:'split',p_a:a.id,p_units:{[k]:a.units[k],name:(a.name||'軍').slice(0,7)+'・'+UNITF[k].slice(0,2)}}));msg='兵の種類ごとに分けました'}
    else if(v==='even2'||v==='even3'){
      const count=v==='even2'?2:3;
      if(uTot(a.units)<count)return;
      edits=splitParts(a.units,ks,count).slice(1).map(u=>({p_act:'split',p_a:a.id,p_units:u}));msg=count+'つに分けました'
    }
    else if(v==='name'){const t=prompt('軍の名前（12文字まで）',a.name||'');if(!t)return;edits=[{p_act:'rename',p_a:a.id,p_units:{name:t}}]}
    else if(v==='dis'){if(!await confirmEa('解散する',(a.name||'軍')+'を解散します。兵はいなくなります','解散',true))return;edits=[{p_act:'disband',p_a:a.id}]}
    if(!b.isConnected||!edits.length||scope!==generation)return;
    pn.querySelectorAll('[data-os],[data-to],[data-q],[data-qa],[data-oa],#eaOrgGo').forEach(el=>el.disabled=true);
    if(await runArmyEdits(edits,'編成')){SFX('open');if(msg)advSay(msg)}
    if(scope!==generation)return;
    O.sel={};await refreshWorld();if(EA.org===O&&EA.panelKey==='org:'+O.prov)drawOrg()})}
function allyFight(p,me_){return (EA.world&&EA.world.battles||[]).some(b=>b.prov===p&&b.kind==='war'&&b.att!==me_&&isAlly(me_,b.att))}
function passable(k,me_){return k===me_||k==='x'||isAlly(me_,k)||(k.startsWith('c:')&&!isWar(me_,k))}
// 所要時間が同じときは元の探索順を保つ。毎回の全件ソートを避ける。
function routeQueue(){
  const heap=[];let seq=0;
  const earlier=(a,b)=>a[0]<b[0]||(a[0]===b[0]&&a[2]<b[2]);
  return {
    get length(){return heap.length},
    push(node){
      node.push(seq++);let i=heap.length;
      while(i){const parent=(i-1)>>1;if(!earlier(node,heap[parent]))break;heap[i]=heap[parent];i=parent}
      heap[i]=node
    },
    take(){
      const first=heap[0],last=heap.pop();if(!heap.length)return first;
      let i=0;
      for(;;){let next=2*i+1;if(next>=heap.length)break;
        if(next+1<heap.length&&earlier(heap[next+1],heap[next]))next++;
        if(!earlier(heap[next],last))break;
        heap[i]=heap[next];i=next
      }
      heap[i]=last;return first
    }
  }
}
function findPath(a,dest){const me_=a.k;const land=(a.units.inf|0)+(a.units.art|0)+(a.units.arm|0),nav=a.units.nav|0;if(!P[a.prov]||!P[dest])return null;dest=+dest;
  const nx0=a.status==='move'&&a.path&&a.path[a.step-1]!=null&&P[a.path[a.step-1]]?a.path[a.step-1]:null;const st=+(nx0??a.prov);const rem0=nx0!=null&&a.leg_at?Math.max(0,(new Date(a.leg_at).getTime()-srvNow())/1000):0;
  const dist=new Float64Array(P.length).fill(Infinity),prev=new Int32Array(P.length),Q=routeQueue();dist[st]=rem0;Q.push([rem0,st]);const sp=a.ck===3?.75:1;
  while(Q.length){const [d,u]=Q.take();if(u===dest)break;if(d>dist[u])continue;
    if(u!==st){const k=ownerOf(u);const ml=k==='x'&&EA.mil.get(u);if(ml||!passable(k,me_))continue}
    const {nb,sea}=P[u];
    for(let i=0;i<nb.length+sea.length;i++){
      const isSea=i>=nb.length,v=isSea?sea[i-nb.length]:nb[i];
      if(dist[v]<=d||nav&&!land&&!isSea&&!P[v].coast)continue;
      const k=ownerOf(v);const ml=k==='x'&&EA.mil.get(v);const ok=(passable(k,me_)&&!ml&&!(v===dest&&k.startsWith('c:')&&!isWar(me_,k)))||v===dest&&(ml||isWar(me_,k)||allyFight(v,me_)||FP_FORCE===v);if(!ok)continue;
      const nd=d+legSec(a.units,u,v)*sp;if(nd<dist[v]){dist[v]=nd;prev[v]=u;Q.push([nd,v])}}}
  if(!Number.isFinite(dist[dest]))return null;const path=[];let c=dest;
  while(c!==st){if(path.length>=P.length)return null;path.push(c);c=prev[c]}if(nx0!=null)path.push(nx0);return {path:path.reverse(),sec:dist[dest]}}
async function planMove(dest){const a=(EA.world.armies||[]).find(x=>x.id===EA.army);if(!a){cancelMove();return}
  const k=ownerOf(dest);const mk=myKey();
  if(k!=='x'&&k!==mk&&!isAlly(mk,k)&&!isWar(mk,k)&&!allyFight(dest,mk)){EA.target=dest;EA.dirty=true;if(await confirmEa(keyName(k)+'に宣戦布告','そこは'+keyName(k)+'の土地です。攻めるには宣戦布告が必要です。宣戦しますか？','宣戦布告',true)){const r=await rpc('geo_dip',{p_target:k,p_act:'war'});if(r&&r.ok){BL(220,.3,.06,'sawtooth');advSay(keyName(k)+'に宣戦布告しました！');await refreshWorld()}else return}else return}
  const r=findPath(a,dest);if(!r){advSay('そこへの道が見つかりません。通れる州と海路を確認してください','warn');return}
  if(!r.path.length){advSay('この軍はすでにこの州にいます');return}
  const plan=EA.plan={from:a.prov,path:r.path,sec:r.sec,dest};EA.target=dest;EA.dirty=true;const ml=EA.mil.get(dest);const atk=ml||isWar(mk,k);
  if(!PI[dest]||Date.now()-PI[dest].at>8000)await fetchPI(dest);if(EA.plan!==plan||EA.army!==a.id)return;const de=atk?defEst(dest,PI[dest]):null;
  panel('plan','<div class="ea-ph"><span class="ea-ui" style="color:#ffd23f">'+ico('send')+'</span><h3>'+esc2(a.name)+' → '+esc2(P[dest].name)+'<small>'+r.path.length+'州 ・ 到着まで約'+ftime(r.sec)+etaClock(r.sec)+(atk?' ・ 到着したら戦闘':'')+'</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>'+
    (atk?'<div class="ea-grid"><div><small>こちらの攻撃力</small><b>'+armyAtk(a,P[dest].terr,P[dest].coast).toFixed(1)+'</b></div><div><small>相手の守り</small><b>'+(de!=null?de.toFixed(1):'？')+'</b></div></div><div class="ea-chips">'+oddsChip(armyAtk(a,P[dest].terr,P[dest].coast),de)+'<span class="ea-chip">地形：'+TERN[P[dest].terr]+'</span>'+weaponForecast(a,P[dest])+'</div>':'')+
    '<div class="ea-row"><button class="ea-b '+(atk?'warn':'pri')+' big shine" id="eaGoMv">'+ico(atk?'sword':'send')+(atk?'攻撃開始！':'ここへ進む')+'</button><button class="ea-b big" id="eaReMv">えらび直す</button></div>');
  $('eaGoMv').onclick=function(){if(this.disabled)return;this.disabled=true;const bt=this;doMove(a.id,r.path,atk).finally(()=>{try{bt.disabled=false}catch(e){}})};$('eaReMv').onclick=()=>{EA.plan=null;EA.target=null;closePanel();EA.moveMode=true;EA.army=a.id;hint('行き先の州をタップ')}}
function etaClock(sec){try{const d=new Date(Date.now()+sec*1000),n=new Date(),hm=d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');const dd=Math.round((new Date(d.getFullYear(),d.getMonth(),d.getDate())-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5);return '（'+(dd===0?'':dd===1?'明日 ':dd===2?'あさって ':(d.getMonth()+1)+'/'+d.getDate()+' ')+hm+'ごろ）'}catch(e){return ''}}
async function doMove(aid,path,atk){const active=EA.plan;const r=await rpc('geo_move',{p_army:aid,p_path:path});if(r&&r.ok){if(active===EA.plan&&EA.panelKey==='plan'){cancelMove();closePanel();EA.target=null}SFX('open');H([10,40,10]);if(atk)BL(180,.25,.05,'sawtooth');advSay((atk?'進撃開始！':'出発しました。')+'最初の州まで約'+ftime(r.first_sec));await refreshWorld()}}
// その州に軍を送る（近い順に一覧）
function sendArmyList(dest,pre){const mk=myKey();const L=(EA.world.armies||[]).filter(a=>a.k===mk&&a.status==='idle');
  if(!PI[dest]||(!pre&&Date.now()-PI[dest].at>8000))fetchPI(dest);const de=PI[dest]?defEst(dest,PI[dest]):null;const atk=EA.mil.get(dest)||isWar(mk,ownerOf(dest))||!!bossAt(dest);
  const routes=new Map();
  const rows=L.filter(a=>a.prov!==dest).map(a=>{
    const key=a.prov+':'+(a.ck===3)+':'+Object.keys(UNIT).filter(k=>a.units[k]).join(',');
    if(!routes.has(key))routes.set(key,findPath(a,dest));
    return {a,r:routes.get(key)}
  }).filter(x=>x.r?.path.length).sort((x,y)=>x.r.sec-y.r.sec);
  const byId=new Map(rows.map(r=>[r.a.id,r]));
  const sel=new Set((pre||[]).filter(id=>byId.has(id)));if(!pre&&rows.length===1)sel.add(rows[0].a.id);
  panel('send:'+dest,'<div class="ea-ph"><span class="ea-ui" style="color:#ff7a6a">'+ico('target')+'</span><h3>'+esc2(P[dest].name)+'へ軍を送る<small>'+(atk?'相手の守り '+(de!=null?de.toFixed(1):'未確認')+' ・ ':'集合場所 ・ ')+'地形 '+TERN[P[dest].terr]+'</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>'+
    (rows.length?(pre&&pre.length>sel.size?'<p class="ea-drop">えらんだ'+pre.length+'軍のうち、'+(pre.length-sel.size)+'軍は外しました（動きはじめた・この州へ行けない など）</p>':'')+'<p class="ea-note">早く着く順です。送る軍をえらんでください。</p><div class="ea-list">'+rows.map(({a,r})=>{const at=armyAtk(a,P[dest].terr,P[dest].coast);return '<label class="ea-li bk"><input type="checkbox" data-sa="'+a.id+'" '+(sel.has(a.id)?'checked':'')+'>'+keyBadge(a.k)+'<div class="t"><b>'+esc2(a.name)+(a.ck?' ★':'')+'</b><small>'+esc2(P[a.prov].name)+' ・ '+unitStr(a.units)+' ・ 攻撃力'+at.toFixed(1)+' ・ 約'+ftime(r.sec)+'</small></div>'+(atk?oddsChip(at,de):'')+'</label>'}).join('')+'</div>'+
      '<div class="ea-sendbar"><p id="eaSendSum"></p><div class="ea-row"><button class="ea-b pri big" id="eaSendSel">えらんだ軍を送る</button><button class="ea-b big" id="eaSendAll">全部えらぶ</button></div></div>'
      :'<p style="font-size:12.5px;opacity:.85;line-height:1.7">送れる軍がありません。'+(L.length?L.every(a=>a.prov===dest)?'待機中の軍はすべてこの州にいます。':'通れる州と海路を確認してください。':'まず施設で部隊をつくりましょう。')+'</p>')+
    '<p style="font-size:11px;opacity:.65;margin:8px 0 0">攻撃力が相手の守りより高いほど、早く勝てて被害も少なくなります。2軍以上で攻めるときは、近い軍が出発を待って全軍が同時に到着し、まとめて一緒に戦います。</p>');
  const pn=$('eaPanel');const sum=()=>{const ids=[...pn.querySelectorAll('[data-sa]')].filter(b=>b.checked).map(b=>+b.dataset.sa);let at=0,mx=0;ids.forEach(id=>{const x=byId.get(id);at+=armyAtk(x.a,P[dest].terr,P[dest].coast);mx=Math.max(mx,x.r.sec)});const s=$('eaSendSum');if(s)s.innerHTML=ids.length?ids.length+'軍 ・ 合計の攻撃力 <b>'+at.toFixed(1)+'</b>'+(atk&&de!=null?'（相手の守り '+de.toFixed(1)+'） '+oddsChip(at,de):'')+((EA.mil.get(dest)||isWar(mk,ownerOf(dest)))&&ids.length>1?' ・ 全軍そろって約'+ftime(mx)+'後に攻撃':' ・ 最後の軍は約'+ftime(mx)):'軍をえらんでください';const all=$('eaSendAll');if(all)all.textContent=ids.length===rows.length?'全部はずす':'全部えらぶ';
    const b=$('eaSendSel');if(b){b.disabled=!ids.length;b.textContent=ids.length?ids.length+'軍を送る':'えらんだ軍を送る'}return ids};
  pn.querySelectorAll('[data-sa]').forEach(b=>b.onchange=sum);sum();
  const s1=$('eaSendSel');if(s1)s1.onclick=()=>{
    if(s1.disabled)return;
    const ids=sum();if(ids.length){
      const now=new Map(myArm().map(a=>[a.id,a]));
      if(ids.some(id=>{const a=now.get(id),prev=byId.get(id)?.a;return !a||a.status!=='idle'||a.prov!==prev?.prov||unitStr(a.units)!==unitStr(prev.units)})||!!atk!==!!(EA.mil.get(dest)||isWar(mk,ownerOf(dest))||bossAt(dest))){
        sendArmyList(dest,ids);advSay('軍や行き先の状況が変わりました。確認してもう一度送ってください');return
      }
      pn.querySelectorAll('[data-sa],#eaSendSel,#eaSendAll').forEach(b=>b.disabled=true);sendMany(dest,ids,rows)}};
  const s2=$('eaSendAll');if(s2)s2.onclick=()=>{const all=!!pn.querySelector('[data-sa]:not(:checked)');pn.querySelectorAll('[data-sa]').forEach(b=>b.checked=all);sum()}}
async function dipAct(k,act,prov){const mk=myKey(),scope=generation;let data={};
  if(act==='war'&&!await confirmEa(keyName(k)+'に宣戦布告','戦争中は安定度が下がります。相手の州に軍を送ると戦闘になります。','宣戦布告',true))return;
  if(act.startsWith('cancel_')){const nm={cancel_ally:['同盟を解消','同盟',''],cancel_nap:['不可侵条約を破棄','不可侵条約','。破棄すると安定度が10下がります'],cancel_trade:['貿易協定をやめる','貿易協定','。貿易での関係アップも止まります']}[act];if(!nm||!await confirmEa(nm[0],keyName(k)+'との'+nm[1]+'をやめます'+nm[2]+'。相手にも通知されます','解消する',true))return}
  if(act==='aid'){
    const entered=prompt('援助する金額（百万ドル。100で1億ドル）','500');
    if(entered==null)return;
    const raw=entered.normalize('NFKC').trim(),money=Number(raw.replace(/,/g,''));
    if(!/^(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)$/.test(raw)||!Number.isSafeInteger(money)||money<=0){advSay('1以上の整数で入力してください','warn');return}
    if(money>EA.me.n.money){advSay('国庫が足りません。いま '+fm(EA.me.n.money)+' です','warn');return}
    if(!await confirmEa(keyName(k)+'に援助',money.toLocaleString()+'百万ドルを送ります。送金後の国庫は約'+fm(EA.me.n.money-money)+'です。','送る'))return;
    data={money}
  }
  if(act==='buy'&&!await confirmEa('州を買う',P[prov].name+'を'+fm((PI[prov]||{}).buy)+'で買います','買う'))return;
  if(act==='buy')data={prov};
  if(act==='peace'&&k.startsWith('c:')){const r0=await rpc('geo_dip',{p_target:k,p_act:'peace',p_data:{}},true);if(r0&&r0.ok){advSay('講和しました');await refreshAll();return}if(r0&&r0.price){if(!await confirmEa('講和','賠償金 '+fm(r0.price)+' を払って講和しますか？','払って講和'))return;data={pay:r0.price}}}
  if(scope!==generation)return;
  const r=await rpc('geo_dip',{p_target:k,p_act:act,p_data:data});if(r&&r.ok){SFX('open');advSay(r.offer?'提案を送りました。相手の返事を待ちましょう':act.startsWith('cancel_')?keyName(k)+'との条約をやめました':act==='war'?keyName(k)+'に宣戦布告しました！':act==='aid'?'援助しました'+(r.op!=null?'（関係 '+r.op+'）':''):'成立しました！');if(act==='war'){try{celebrate('war',keyName(k)+' に宣戦布告！','軍を送って攻めこもう','⚔️')}catch(e){}}PI[prov]&&(PI[prov].at=0);await refreshAll();if(prov!=null)fetchPI(prov)}}
/* ---------- 国家 ---------- */
function navOn(v){$('eaNav').querySelectorAll('[data-nv]').forEach(b=>b.classList.toggle('on',b.dataset.nv===v))}
const tabsH=(cur,list)=>'<div class="ea-tabs">'+list.map(t=>'<button data-tb="'+t[0]+'" class="'+(cur===t[0]?'on':'')+'">'+ico(t[2],15)+t[1]+'</button>').join('')+'</div>';
function bindTabs(fn){$('eaPanel').querySelectorAll('[data-tb]').forEach(b=>b.onclick=()=>{H(5);fn(b.dataset.tb)})}
/* ===== 自動：軍団（まとめて自動で動く）と自動生産 ===== */
const AMODE={conquerp:['攻める（旧）','攻めると同じです'],defend:['守る','本拠地のまわり（4つ先まで）に敵が来たら迎えうち、いなければ本拠地にもどります'],attack:['攻める','すぐ近く（となりの州から約1500km以内）の勝てそうな国に自動で宣戦し、州を取ったら次の州へ。プレイヤーの国もねらいます（同盟・条約中・保護期間中の国はねらいません）'],conquer:['攻める（CPUだけ）','上と同じで、CPUの国だけをねらいます'],scatter:['バラバラに攻める','軍団の軍が1つずつ別々に、近くの勝てそうな州をねらいます。同じ州に重ならないように分かれて、取ったらそれぞれ次へ。プレイヤーの国もねらいます'],scatterc:['バラバラに攻める（CPUだけ）','上と同じで、CPUの国だけをねらいます'],raid:['武装勢力を潰す','近くの武装勢力（中立の荒くれ者）を次々に潰しに行きます。宣戦布告はいりません'],raids:['バラバラに武装勢力を潰す','軍団の軍が1つずつ別々に、近くの武装勢力を潰しに行きます。同じ相手に重ならないように分かれます'],reclaim:['取り返す・討伐','自分の州に入った敵 → うばわれた州（30日以内）→ 近くのボス、の順に向かいます'],scatterr:['バラバラに取り返す','軍団の軍が1つずつ別々に、自分の州に入った敵 → うばわれた州（30日以内）→ 近くのボス、の順に向かいます。同じ州に重ならないように分かれます'],hold:['集まって待機','本拠地に集まって待ちます']};
const armTot=a=>Object.values(a.units||{}).reduce((s,v)=>s+(v|0),0);
const pName=id=>id!=null&&P[id]?P[id].name:'—';
let autoRequest=0;
async function autoLoad(){
  const box=$('eaAuto');if(!box)return;
  const token=++autoRequest;
  const [d,hq,cv]=await Promise.all([rpc('geo_auto_list',{},true),rpc('geo_hq_get',{},true),rpc('geo_carrier_info',{},true)]);
  if(!box.isConnected||token!==autoRequest)return;
  const editing=box.querySelector('.hq[data-editing]');
  if(!d||d.ok===false){if(editing)return;box.innerHTML='<div class="ea-li"><div class="t"><b>読みこめませんでした</b><small>通信を確認してください。</small></div><button class="ea-b" id="autoRetry">再読込</button></div>';$('autoRetry').onclick=autoLoad;return}
  const G=d.groups||[],R=d.prods||[];let h=(hq&&hq.ok!==false?hqH(hq,G):'<p class="ea-note">総司令部を読み込めませんでした。<button class="ea-b" id="hqRetry">再読込</button></p>')+cvH(cv)+'<div class="ea-sec" style="margin-top:14px">'+ico('mil',14)+'軍団 <small>（軍をまとめて、自動で動かします）</small></div>';
  h+=G.length?G.map((g,i)=>'<div class="ea-li au-card" style="--i:'+i+'"><span class="ea-ui">'+ico(/attack|conquer|scatter|raid/.test(g.mode)?'sword':g.mode==='hold'?'pin':'home')+'</span><div class="t"><b>'+esc2(g.name)+' <span class="au-mode m-'+g.mode+'">'+(AMODE[g.mode]||['自動'])[0]+'</span></b><small>'+g.armies.length+'軍・'+g.armies.reduce((s,a)=>s+armTot(a),0)+'部隊 ・ 本拠地 '+esc2(g.home_name||'—')+'</small><small class="au-msg">'+esc2(g.msg||'')+'</small></div><div class="au-btns"><button class="ea-b" data-ge="'+g.id+'">編集</button><button class="ea-b" data-gd="'+g.id+'">解散</button></div></div>').join(''):'<div class="ea-li"><div class="t"><small>まだ軍団はありません。何個かの軍をまとめて「守る」「攻める」を決めると、15秒ごとに自動で動きます。</small></div></div>';
  h+='<button class="ea-b pri big" id="auGNew" style="width:100%;margin:8px 0 4px">'+ico('plus',15)+'軍団をつくる</button>';
  h+='<details class="au-more"'+(R.length?' open':'')+'><summary>州ごとの細かい生産ルール（上級者向け）</summary>';
  h+=R.length?R.map((r,i)=>'<div class="ea-li au-card'+(r.active?'':' off')+'" style="--i:'+(i+G.length)+'">'+unitIcon(r.unit)+'<div class="t"><b>'+esc2(r.unit_name)+' ×'+r.n+' <small style="display:inline;opacity:.75">@ '+esc2(r.prov_name)+'</small></b><small>'+(r.dest?'できたら → '+esc2(r.dest_name)+(r.merge?'（着いたら合流）':''):'その州に置いておく')+(r.reserve?' ・ '+fm(r.reserve)+'は残す':'')+' ・ これまで'+r.made+'</small><small class="au-msg">'+esc2(r.msg||'')+'</small></div><div class="au-btns"><button class="ea-b'+(r.active?'':' pri')+'" data-pt="'+r.id+'">'+(r.active?'止める':'再開')+'</button><button class="ea-b" data-pe="'+r.id+'">編集</button></div></div>').join(''):'<div class="ea-li"><div class="t"><small>まだありません。施設のある州と部隊を決めると、生産が終わるたびに自動でまた作ります。</small></div></div>';
  h+='<button class="ea-b big" id="auPNew" style="width:100%;margin:8px 0 4px">'+ico('plus',15)+'州ごとのルールを追加</button></details><p style="font-size:11px;opacity:.65;margin:6px 2px 0;line-height:1.6">自動の動きは15秒ごとにサーバーで進みます。アプリを閉じていても続きます。お金・人的資源・資源が足りないときは、たまるまで待ちます。</p>';
  const expanded=box.querySelector('details.au-more')?.open;
  box.innerHTML=h;
  if(expanded!=null)box.querySelector('details.au-more').open=expanded;
  if(editing)box.firstElementChild.replaceWith(editing);
  else if($('hqRetry'))$('hqRetry').onclick=autoLoad;
  else bindHq(hq,G);
  bindCv();$('auGNew').onclick=()=>{H(6);autoGroupForm(null)};$('auPNew').onclick=()=>{H(6);autoProdForm(null)};
  box.querySelectorAll('[data-ge]').forEach(b=>b.onclick=()=>autoGroupForm(G.find(g=>g.id===+b.dataset.ge)));
  box.querySelectorAll('[data-gd]').forEach(b=>b.onclick=async()=>{if(!await confirmEa('軍団を解散','軍はそのまま残り、自動で動かなくなります','解散する'))return;await rpc('geo_auto_set',{p_id:+b.dataset.gd,p_armies:[],p_mode:'off',p_name:'',p_home:null,p_hp:.4});autoLoad()});
  box.querySelectorAll('[data-pt]').forEach(b=>b.onclick=async()=>{const r=R.find(x=>x.id===+b.dataset.pt);b.disabled=true;await rpc('geo_aprod_set',{p_id:r.id,p_prov:r.prov,p_unit:r.unit,p_n:r.n,p_dest:r.dest,p_merge:r.merge,p_reserve:r.reserve,p_active:!r.active});autoLoad()});
  box.querySelectorAll('[data-pe]').forEach(b=>b.onclick=()=>autoProdForm(R.find(x=>x.id===+b.dataset.pe)));
  clearTimeout(EA.autoT);EA.autoT=setTimeout(()=>{if($('eaAuto'))autoLoad()},30000)}
const HQU=[['inf','歩兵'],['art','砲兵'],['arm','機甲'],['air','航空'],['nav','艦隊']];
function hqH(r,G){const q=(r&&r.hq)||null,on=!!(q&&q.active),mix=(q&&q.mix)||{inf:60,art:25,arm:15},hv=(r&&r.have)||{};const tot=Object.values(hv).reduce((s,v)=>s+(v|0),0)||1;
  return '<div class="hq'+(on?' on':'')+'"><div class="hq-h"><div><small>総司令部</small><b>自動で軍をつくる</b></div><button class="hq-sw'+(on?' on':'')+'" id="hqSw" role="switch" aria-checked="'+on+'" aria-label="総司令部の自動生産" ><i></i></button></div>'+
   (on?'<div class="hq-st"><span><b>'+(r.busy|0)+'</b>/'+(r.facs|0)+' 施設が生産中</span><span>完成した軍 <b>'+(q.armies_made|0)+'</b></span></div><div class="hq-msg">'+esc2(q.msg||'')+'</div>':'<p class="hq-d">オンにすると、国じゅうのあいている施設で、決めた割合どおりに部隊を作り続けます。できた部隊は集結地に集まって、決めた大きさの軍になったら軍団に入ります。</p>')+
   '<div class="hq-mix">'+HQU.map(([k,n])=>{const v=mix[k]|0,cur=Math.round((hv[k]|0)/tot*100);return '<label class="hq-r"><span>'+n+'</span><input type="range" min="0" max="100" step="5" value="'+v+'" data-hm="'+k+'"><b data-hv="'+k+'">'+v+'%</b><small>いま'+cur+'%</small></label>'}).join('')+'</div>'+
   '<div id="hqRatios" class="ea-note" role="status"></div><div class="hq-grid"><label>集結地<select class="au-in" id="hqRally">'+landOpts(q?q.rally:EA.me.n.capital,'集めない（作った州に置く）')+'</select></label>'+
   '<label>1つの軍の大きさ<select class="au-in" id="hqSize">'+[20,40,60,100,150].map(v=>'<option value="'+v+'"'+((q?q.size:40)===v?' selected':'')+'>'+v+'部隊</option>').join('')+'</select></label>'+
   '<label>完成した軍を入れる軍団<select class="au-in" id="hqGrp"><option value="">入れない（集結地で待機）</option>'+G.map(g=>'<option value="'+g.id+'"'+(q&&q.grp===g.id?' selected':'')+'>'+esc2(g.name)+'（'+(AMODE[g.mode]||['自動'])[0]+'）</option>').join('')+'</select></label>'+
   '<label>お金を残す<select class="au-in" id="hqRes">'+[0,1000,5000,20000,50000].map(v=>'<option value="'+v+'"'+((q?q.reserve:0)===v?' selected':'')+'>'+(v?fm(v)+'は使わない':'気にしない')+'</option>').join('')+'</select></label></div>'+
   '<button class="ea-b pri big" id="hqSave" style="width:100%;margin-top:10px">'+(on?'設定を保存':'この設定ではじめる')+'</button></div>'}
function bindHq(r,G){const q=(r&&r.hq)||null;const box=$('eaAuto');if(!box)return;
  const card=box.querySelector('.hq'),hs=$('hqSave'),hw=$('hqSw');
  const sliders=[...card.querySelectorAll('[data-hm]')];
  const ratios=()=>{
    const sum=sliders.reduce((s,i)=>s+(+i.value),0);
    for(const i of sliders)card.querySelector('[data-hv="'+i.dataset.hm+'"]').textContent=(sum?Math.round(+i.value*100/sum):0)+'%';
    $('hqRatios').textContent=sum?'全体を100%とした生産の目安です。':'作りたい兵種のバーを動かしてください';
    hs.disabled=!sum;
    if(!q?.active)hw.disabled=!sum
  };
  const edit=()=>{card.dataset.editing='1';ratios()};
  sliders.forEach(i=>i.oninput=edit);card.querySelectorAll('select').forEach(i=>i.onchange=edit);ratios();
  const save=async active=>{
    const mix={};for(const i of sliders)if(+i.value>0)mix[i.dataset.hm]=+i.value;
    const rl=$('hqRally').value,gp=$('hqGrp').value;
    const payload=active?{p_active:true,p_mix:mix,p_size:+$('hqSize').value,p_rally:rl?+rl:null,p_grp:gp?+gp:null,p_reserve:+$('hqRes').value}
      :{p_active:false,p_mix:q.mix,p_size:q.size,p_rally:q.rally,p_grp:q.grp,p_reserve:q.reserve};
    const controls=card.querySelectorAll('input,select,button');
    card.dataset.editing='1';controls.forEach(i=>i.disabled=true);
    const x=await rpc('geo_hq_set',payload);
    if(!card.isConnected)return;
    controls.forEach(i=>i.disabled=false);ratios();
    if(x?.ok){
      delete card.dataset.editing;H(10);SFX('open');
      advSay(active?q?.active?'総司令部の設定を保存しました':'総司令部が動きはじめます（1分以内）':'総司令部を止めました');
      autoLoad()
    }
  };
  hs.onclick=()=>save(true);hw.onclick=()=>save(!q?.active)
}
function cvH(c){if(!c)return '';const bl=(c.building||[]);const bs=bl.filter(x=>x.kind==='sea').length,ba=bl.filter(x=>x.kind==='air').length;
  return '<div class="ea-sec" style="margin-top:14px">'+ico('send',14)+'母艦 <small>（軍をまとめて、海や空から一気に運ぶ）</small></div><div class="cv">'+
   '<div class="cv-c"><div class="cv-i"><svg viewBox="0 0 48 32"><path d="M4 20h40l-5 8H10z" fill="currentColor" opacity=".9"/><path d="M14 20v-6h14v6M30 20v-9h6v9" fill="none" stroke="currentColor" stroke-width="2.2"/></svg></div><b>海上母艦</b><small>1隻で60部隊・海ぞいの州から出発。行き先が内陸なら近くの海岸で上陸して歩く</small><div class="cv-n"><b>'+(c.sea_free|0)+'</b>/'+(c.sea|0)+' 隻 待機'+(bs?'<em>建造中 '+bs+'</em>':'')+'</div><div class="ea-row"><button class="ea-b ok" data-cvb="sea|1"'+(c.yard?'':' disabled')+'>建造 1隻</button><button class="ea-b" data-cvb="sea|5"'+(c.yard?'':' disabled')+'>5隻</button></div><small class="cv-cost">3,000百万ドル・鉄20・エネルギー10／隻'+(c.yard?'':'（造船所が必要）')+'</small></div>'+
   '<div class="cv-c"><div class="cv-i"><svg viewBox="0 0 48 32"><path d="M6 17l16-3 4-9h4l-2 9 14 2v3l-14 1 2 9h-4l-4-8-16-2z" fill="currentColor" opacity=".9"/></svg></div><b>輸送航空団</b><small>1機で30部隊・空軍基地から空軍基地へ・いちばん速い</small><div class="cv-n"><b>'+(c.air_free|0)+'</b>/'+(c.air|0)+' 機 待機'+(ba?'<em>製造中 '+ba+'</em>':'')+'</div><div class="ea-row"><button class="ea-b ok" data-cvb="air|1"'+(c.airb?'':' disabled')+'>製造 1機</button><button class="ea-b" data-cvb="air|5"'+(c.airb?'':' disabled')+'>5機</button></div><small class="cv-cost">5,000百万ドル・レアメタル5・非鉄金属10・エネルギー15／機'+(c.airb?'':'（空軍基地が必要）')+'</small></div></div>'+
   (c.back?'<p class="cv-back">運び終えた母艦がもどるまで：<span data-cd="'+c.back+'">…</span></p>':'')+'<p style="font-size:11px;opacity:.65;margin:4px 2px 0;line-height:1.6">使い方：地図で軍をタップ →「母艦で送る」。同じ州でとまっている軍をまとめて、まっすぐ運びます。運んだ母艦は、行きと同じ時間をかけて帰ってきます。</p>'}
function bindCv(){const box=$('eaAuto');if(!box)return;box.querySelectorAll('[data-cvb]').forEach(b=>b.onclick=async()=>{const [k,n]=b.dataset.cvb.split('|');b.disabled=true;const r=await rpc('geo_carrier_build',{p_kind:k,p_n:+n});if(r&&r.ok){H(10);SFX('open');advSay((k==='sea'?'海上母艦':'輸送航空団')+'の'+(k==='sea'?'建造':'製造')+'を始めました');await refreshMe();autoLoad()}else b.disabled=false})}
const kmBetween=(a,b)=>{const p1=P[a],p2=P[b],R=Math.PI/180;const h=Math.sin((p2.lat-p1.lat)*R/2)**2+Math.cos(p1.lat*R)*Math.cos(p2.lat*R)*Math.sin((p2.lon-p1.lon)*R/2)**2;return 6371*2*Math.asin(Math.sqrt(h))};
async function transportForm(a){const c=await rpc('geo_carrier_info',{},true);if(!c)return;const here=myArm().filter(x=>x.prov===a.prov&&x.status==='idle');
  const coast=!!P[a.prov].coast,ab=facLv(a.prov,'airb')>0;const kind0=ab&&(c.air_free||!coast)?'air':'sea';
  auModal('<h4>母艦で送る</h4><p style="font-size:12px;opacity:.8;margin:0 0 4px">'+esc2(P[a.prov].name)+'でとまっている軍をまとめて、一気に運びます。</p>'+
   '<label class="au-l">運び方</label><div class="au-modes"><label class="au-md"><input type="radio" name="tpK" value="sea"'+(kind0==='sea'?' checked':'')+(coast?'':' disabled')+'><span><b>海上母艦（待機 '+(c.sea_free|0)+'隻）</b><small>'+(coast?'1隻で60部隊。海ぞいの州へ':'この州は海に面していません')+'</small></span></label><label class="au-md"><input type="radio" name="tpK" value="air"'+(kind0==='air'?' checked':'')+(ab?'':' disabled')+'><span><b>輸送航空団（待機 '+(c.air_free|0)+'機）</b><small>'+(ab?'1機で30部隊。空軍基地のある州へ':'この州に空軍基地がありません')+'</small></span></label></div>'+
   '<label class="au-l">運ぶ軍</label><div class="au-arms">'+here.map(x=>'<label class="au-ck"><input type="checkbox" value="'+x.id+'" checked><span><b>'+esc2(x.name||'軍')+'</b><small>'+armTot(x)+'部隊</small></span></label>').join('')+'</div>'+
   '<label class="au-l">行き先</label><select class="au-in" id="tpD"></select><div class="tp-est" id="tpE"></div>',
   async()=>{const ids=[...$('eaModal').querySelectorAll('.au-arms input:checked')].map(x=>+x.value);if(!ids.length)return '軍をえらんでね';const d=+$('tpD').value;if(!$('tpD').value)return '行き先をえらんでね';
     const k=$('eaModal').querySelector('[name=tpK]:checked');if(!k||k.disabled)return '利用できる運び方をえらんでね';const r=await rpc('geo_transport',{p_armies:ids,p_dest:d,p_kind:k.value},true);if(!r)return '通信できませんでした';if(!r.ok)return r.msg||'輸送できませんでした';
     SFX('open');advSay((r.land_name?'【'+r.land_name+'で上陸→歩いて'+r.walk+'州】':'')+r.units+'部隊を'+(k.value==='sea'?'海上母艦':'輸送航空団')+r.carriers+(k.value==='sea'?'隻':'機')+'で'+esc2(P[d].name)+'へ（'+r.km.toLocaleString()+'km・'+ftime(r.secs)+'）');try{await refreshAll()}catch(e){}return null});
  $('auOk').textContent='輸送を開始';
  const fill=()=>{const k=($('eaModal').querySelector('[name=tpK]:checked')||{}).value||'sea';const L=myLands().filter(l=>l.id!==a.prov&&(k==='sea'?true:((l.b||{}).airb|0)>0)).sort((x,y)=>kmBetween(a.prov,y.id)-kmBetween(a.prov,x.id));
    $('tpD').innerHTML='<option value="">えらんでね（遠い順）</option>'+L.map(l=>'<option value="'+l.id+'">'+esc2(P[l.id].name)+'（'+Math.round(kmBetween(a.prov,l.id)).toLocaleString()+'km'+(k==='sea'&&!P[l.id].coast?'・上陸して歩き':'')+'）</option>').join('');est()};
  const est=()=>{const k=($('eaModal').querySelector('[name=tpK]:checked')||{}).value||'sea';const d=+$('tpD').value;const ids=[...$('eaModal').querySelectorAll('.au-arms input:checked')].map(x=>+x.value);
    const tot=here.filter(x=>ids.includes(x.id)).reduce((s,x)=>s+(x.units.inf|0)+(x.units.art|0)+(x.units.arm|0)+(x.units.air|0),0);const cap=k==='sea'?60:30,need=Math.ceil(tot/cap),free=k==='sea'?c.sea_free|0:c.air_free|0;
    $('tpE').innerHTML=tot+'部隊 → '+(k==='sea'?'海上母艦':'輸送航空団')+' <b>'+need+'</b>'+(k==='sea'?'隻':'機')+'必要（待機 '+free+'）'+($('tpD').value?'<br>着くまで 約<b>'+ftime(Math.max(30,kmBetween(a.prov,d)/(k==='sea'?18:45)))+'</b>'+(k==='sea'&&!P[d].coast?'（いちばん近い海岸で上陸して、そこから歩きます）':''):'')+(need>free?'<br><span style="color:#ff9b8a">足りません。「国」→「自動」で作れます</span>':'')};
  $('eaModal').querySelectorAll('[name=tpK]').forEach(r=>r.onchange=fill);$('eaModal').querySelectorAll('.au-arms input').forEach(r=>r.onchange=est);$('tpD').onchange=est;fill()}
function auModal(html,onOk){const m=$('eaModal');m.innerHTML='<div class="ea-mc au-mc"><div class="ea-ev-b">'+html+'<div class="au-err" id="auErr"></div><div class="ea-row"><button class="ea-b pri big" id="auOk">保存する</button><button class="ea-b big" id="auNo">やめる</button></div></div></div>';m.classList.add('on');
  $('auNo').onclick=closeModal;$('auOk').onclick=async()=>{const b=$('auOk');b.disabled=true;const e=await onOk();if(!b.isConnected)return;if(e){const er=$('auErr');if(er)er.textContent=e;b.disabled=false;return}H(8);closeModal();autoLoad()}}
function landOpts(sel,blank){const L=myLands().slice().sort((a,b)=>(a.id===EA.me.n.capital?-1:0)-(b.id===EA.me.n.capital?-1:0)||pName(a.id).localeCompare(pName(b.id),'ja'));return (blank?'<option value="">'+blank+'</option>':'')+L.map(l=>'<option value="'+l.id+'"'+(l.id===sel?' selected':'')+'>'+esc2(pName(l.id))+(l.id===EA.me.n.capital?'（首都）':'')+'</option>').join('')}
function autoGroupForm(g,pre){const A=myArm().slice().sort((a,b)=>a.id-b.id);if(!A.length){advSay('まず軍をつくろう','warn');return}const sel=new Set(g?g.armies.map(a=>a.id):(pre||[]));const mode=g?g.mode:'defend';
  auModal('<h4>'+(g?'軍団を編集':'軍団をつくる')+'</h4><label class="au-l">名前</label><input class="au-in" id="auNm" maxlength="12" value="'+esc2(g?g.name:'第'+(1+((EA.autoN=(EA.autoN||0)+1)))+'軍団')+'">'+
    '<label class="au-l">まとめる軍</label><div class="au-arms">'+A.map(a=>'<label class="au-ck"><input type="checkbox" value="'+a.id+'"'+(sel.has(a.id)?' checked':'')+'><span><b>'+esc2(a.name||'軍')+'</b><small>'+esc2(pName(a.prov))+' ・ '+armTot(a)+'部隊 ・ 体力'+Math.round((a.hp||0)*100)+'%</small></span></label>').join('')+'</div>'+
    '<label class="au-l">動き方</label><div class="au-modes">'+Object.keys(AMODE).filter(k=>k!=='conquerp'||k===mode).map(k=>'<label class="au-md"><input type="radio" name="auMd" value="'+k+'"'+(k===mode?' checked':'')+'><span><b>'+AMODE[k][0]+'</b><small>'+AMODE[k][1]+'</small></span></label>').join('')+'</div>'+
    '<label class="au-l">本拠地 <small>（守る場所・休みに帰る場所）</small></label><select class="au-in" id="auHome">'+landOpts(g?g.home:(pre&&pre.length&&landOf((A.find(x=>x.id===pre[0])||{}).prov)?A.find(x=>x.id===pre[0]).prov:EA.me.n.capital))+'</select>'+
    '<label class="au-l">体力がこれより下がったら、本拠地で休む</label><select class="au-in" id="auHp">'+[.3,.4,.5,.6,.7].map(v=>'<option value="'+v+'"'+(Math.abs((g?g.hp_min:.4)-v)<.01?' selected':'')+'>'+Math.round(v*100)+'%</option>').join('')+'</select>',
    async()=>{const ids=[...$('eaModal').querySelectorAll('.au-arms input:checked')].map(x=>+x.value);if(!ids.length)return '軍をえらんでね';
      const r=await rpc('geo_auto_set',{p_id:g?g.id:null,p_armies:ids,p_mode:$('eaModal').querySelector('[name=auMd]:checked').value,p_name:$('auNm').value,p_home:+$('auHome').value,p_hp:+$('auHp').value},true);if(!r)return '通信できませんでした';if(!r.ok)return r.msg||'保存できませんでした';advSay('軍団を保存しました。1分以内に動きはじめます');return null})}
function autoProdForm(r){const L=myLands().filter(l=>Object.keys(UFAC).some(k=>((l.b||{})[UFAC[k]]|0)>0));if(!L.length){advSay('まず兵営などの施設を建てよう','warn');return}
  const p0=r?r.prov:L[0].id;
  auModal('<h4>'+(r?'自動生産を編集':'自動生産を追加')+'</h4><label class="au-l">作る州</label><select class="au-in" id="auPv">'+L.map(l=>'<option value="'+l.id+'"'+(l.id===p0?' selected':'')+'>'+esc2(pName(l.id))+'</option>').join('')+'</select>'+
    '<label class="au-l">部隊</label><select class="au-in" id="auUn"></select><label class="au-l">1回に作る数</label><input class="au-in" id="auN" type="number" min="1" max="50" value="'+(r?r.n:5)+'">'+
    '<label class="au-l">できた部隊を送る州</label><select class="au-in" id="auDs">'+landOpts(r?r.dest:null,'送らない（作った州に置く）')+'</select><label class="au-ck" style="margin-top:8px"><input type="checkbox" id="auMg"'+(!r||r.merge?' checked':'')+'><span><b>着いたら、その州の軍と合流する</b><small>軍団に入っている軍とは合流しません</small></span></label>'+
    '<label class="au-l">お金がこれより少ないときは作らない</label><select class="au-in" id="auRs">'+[0,1000,5000,20000,50000].map(v=>'<option value="'+v+'"'+((r?r.reserve:0)===v?' selected':'')+'>'+(v?fm(v)+'を残す':'気にしない')+'</option>').join('')+'</select>'+
    (r?'<button class="ea-b warn" id="auDel" style="width:100%;margin-top:12px">この自動生産を消す</button>':'')+'<p style="font-size:11px;opacity:.65;margin:8px 0 0;line-height:1.6">送り先を決めると、作った州でとまっている軍（軍団に入っていない軍）が送られます。</p>',
    async()=>{const n=+$('auN').value;
      if(!Number.isInteger(n)||n<1||n>+$('auN').max)return '1〜'+$('auN').max+'の整数で入力してください';const ds=$('auDs').value;
      const x=await rpc('geo_aprod_set',{p_id:r?r.id:null,p_prov:+$('auPv').value,p_unit:$('auUn').value,p_n:n,p_dest:ds?+ds:null,p_merge:$('auMg').checked,p_reserve:+$('auRs').value,p_active:r?r.active:true},true);if(!x)return '通信できませんでした';if(!x.ok)return x.msg||'保存できませんでした';advSay('自動生産を保存しました');return null});
  const fillU=()=>{const l=landOf(+$('auPv').value)||{};const ks=Object.keys(UFAC).filter(k=>((l.b||{})[UFAC[k]]|0)>0);$('auUn').innerHTML=ks.map(k=>'<option value="'+k+'"'+(r&&r.unit===k?' selected':'')+'>'+UNITF[k]+'（最大'+Math.min(50,5+5*((l.b||{})[UFAC[k]]|0))+'）</option>').join('');syncLimit()};
  const syncLimit=()=>{const lim=Math.min(50,5+5*facLv(+$('auPv').value,UFAC[$('auUn').value]));$('auN').max=lim;$('auN').setAttribute('aria-label','1回に作る数（最大'+lim+'）')};
  fillU();$('auPv').onchange=fillU;$('auUn').onchange=syncLimit;
  if(r&&!r.active)$('auOk').textContent='停止したまま保存';
  const del=$('auDel');if(del)del.onclick=async()=>{await rpc('geo_aprod_set',{p_id:r.id,p_prov:r.prov,p_unit:r.unit,p_n:r.n,p_dest:null,p_merge:true,p_reserve:0,p_active:null});closeModal();autoLoad()}}
let trading=false,bizPending=false;
async function businessAction(fn,args,onSuccess){
  if(bizPending||EA.panelKey!=='land:biz')return;
  const enabled=$('eaPanel').querySelectorAll('#eaPay:enabled,#eaOrder:enabled,[data-co]:enabled,#eaConv:enabled,#eaYen:enabled');
  bizPending=true;enabled.forEach(el=>el.disabled=true);
  try{
    const r=await rpc(fn,args||{});if(!r?.ok)return;
    SFX('win');onSuccess(r);await refreshMe()
  }finally{bizPending=false;enabled.forEach(el=>el.disabled=false)}
  if(EA.panelKey==='land:biz')openLand('biz',true)
}
async function openLand(tab,quiet){if(!alive())return startFound();tab=tab||EA.landTab||'home';
  if(quiet&&EA.panelKey==='land:'+tab){
    if(tab==='mkt'&&trading||tab==='biz'&&bizPending)return;
    if(tab==='auto'&&$('eaAuto'))return;
    if(tab==='set'&&$('eaTax')?.dataset.editing||tab==='biz'&&$('eaYen')?.value)return
  }
  if(isPlayerWorld()&&tab==='biz'){toast('ビジネスの星との連携は公式サーバー専用です');tab='home'}EA.landTab=tab;navOn('land');if(!quiet&&(!EA.me||Date.now()-(EA.meAt||0)>5000)){EA.meAt=Date.now();refreshMe()}
  const m=EA.me,N=m.n,st=m.st||{};let h='<div class="ea-ph">'+flagImg(N.flag,40,27)+'<h3>'+esc2(N.full_name)+'<small>'+esc2(N.title)+' '+esc2(me&&me.name||'')+' ・ '+GOV[N.gov][0]+' ・ 建国 '+new Date(N.founded).toLocaleDateString('ja-JP')+'</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>'+
    tabsH(tab,[['home','概要','chart'],['build','施設','gov'],['tech','研究','tech'],['auto','自動','bolt'],['mkt','市場','shop'],['biz','ビジネスの星','biz'],['set','政策','flag']].filter(x=>!isPlayerWorld()||x[0]!=='biz'));
  if(tab==='home'){
    const net=(+st.inc_h||0)-(+st.up_h||0);
    h+='<div class="ea-idles">'+idleH()+'</div><div class="ea-li"><span class="ea-ui">'+ico('chart')+'</span><div class="t"><b>税収 − 軍の維持費</b><small>1時間あたりの見込み</small></div><b style="color:'+(net<0?'#ffafa3':'#9ff0c0')+'">'+(net>0?'+':'')+fm(net)+'</b></div>';h+=(N.motto?'<p style="font-size:12.5px;opacity:.8;margin:0 0 6px">「'+esc2(N.motto)+'」</p>':'')+
      '<div class="ea-grid"><div><small>GDP（年）</small><b>'+fm(st.gdp)+'</b></div><div><small>総合戦力</small><b style="color:#ffd38a">'+(st.pw||0).toLocaleString()+'</b></div><div><small>税収／時</small><b style="color:#9ff0c0">+'+fm(st.inc_h)+'</b></div><div><small>軍の維持費／時</small><b style="color:#ffb3a8">−'+fm(st.up_h)+'</b></div><div><small>人口</small><b>'+fp(st.pop)+'</b></div><div><small>領土</small><b>'+(st.prov||0)+'州・'+Math.round(st.area||0).toLocaleString()+'km²</b></div></div>'+
      '<div class="ea-sec">'+ico('people',14)+'安定度 '+Math.round(N.stab)+' <small>（低いと税収が減ります）</small></div><div class="ea-bar'+(N.stab<40?' red':'')+'"><u style="width:'+N.stab+'%"></u></div>'+
      '<div class="ea-sec">'+ico('people',14)+'人的資源 <b id="eaMpN">'+Math.floor(N.mp)+'</b> / '+Math.round(st.mpmax||0)+'千人 <small>（'+LAW[N.law][0]+'）</small></div><div class="ea-bar"><u id="eaMpB" style="width:'+Math.min(100,N.mp/Math.max(1,st.mpmax)*100)+'%"></u></div>'+mpBuyH(N,st)+
      (N.boost&&N.boost.u&&new Date(N.boost.u)>new Date()?'<div class="ea-chips"><span class="ea-chip '+(N.boost.g>=0?'good':'bad')+'">GDP '+(N.boost.g>0?'+':'')+N.boost.g+'%（あと<span data-cd="'+N.boost.u+'">…</span>）</span></div>':'')+
      dailyH()+itemsH();}
  else if(tab==='build'){h+=homeBuildH()}
  else if(tab==='auto'){h+='<div id="eaAuto"><div class="ea-li"><div class="t"><b>読みこみ中…</b></div></div></div>'}
  else if(tab==='tech'){const lab=maxFac('lab');const rs=N.research;
    h+=(lab?'':'<div class="ea-li"><span class="ea-ui">'+ico('lock')+'</span><div class="t"><b>研究所が必要です</b><small>どこかの州に研究所を建てよう（Lvごとに2段階まで研究できる）</small></div></div>')+(rs?'<div class="ea-li" style="border-color:rgba(61,139,255,.5)"><span class="ea-ui">'+ico('tech')+'</span><div class="t"><b>'+TECH[rs.k][0]+' Lv'+rs.lv+' を研究中</b><small>のこり <span data-cd="'+rs.done+'">…</span></small></div><button class="ea-b" id="eaRsSp">'+ico('bolt',15)+'</button></div>':'')+
      '<div class="ea-list" style="margin-top:8px">'+Object.keys(TECH).map(k=>{const lv=((N.tech||{})[k])|0;const cost=Math.round(2000*Math.pow(1.6,lv));const secs=Math.round(60*Math.pow(1.7,lv)/(1+.15*Math.max(0,lab-1)));const can=lab&&!rs&&lv<10&&lv+1<=lab*2;
        return '<div class="ea-li"><span class="ea-ui">'+ico('tech')+'</span><div class="t"><b>'+TECH[k][0]+' <span style="opacity:.7">Lv'+lv+'</span></b><small>'+TECH[k][1]+(lv<10?' ・ 次は'+fm(cost)+'・'+ftime(secs)+(lv+1>lab*2?' ・ 研究所Lv'+Math.ceil((lv+1)/2)+'が必要':rs?' ・ 研究枠を使用中':''):'')+'</small></div>'+(lv<10?'<button class="ea-b '+(can?'pri':'')+'" data-rs="'+k+'" '+(can?'':'disabled')+'>研究</button>':'<span class="ea-chip gold">最大</span>')+'</div>'}).join('')+'</div>'}
  else if(tab==='mkt'){h+='<p style="font-size:12px;opacity:.8;margin:0 0 8px">資源は売り買いできます。買う人が多いと値段が上がります。</p><div class="ea-list">'+(m.mkt||[]).map(x=>{const have=+(N.res||{})[x.res]||0;const hist=(x.hist||[]).slice(-24);const mx=Math.max(...hist,x.price),mn=Math.min(...hist,x.price);
      const spark=hist.length>1?'<svg width="56" height="22" viewBox="0 0 56 22"><polyline fill="none" stroke="'+RESC[x.res]+'" stroke-width="1.6" points="'+hist.map((v,i)=>(i/(hist.length-1)*56).toFixed(1)+','+(20-(v-mn)/Math.max(1,mx-mn)*18).toFixed(1)).join(' ')+'"/></svg>':'';
      return '<div class="ea-li mk-row"><span class="ea-ui" style="color:'+RESC[x.res]+'">'+ico(x.res)+'</span><div class="t"><b>'+esc2(x.name)+' <span style="opacity:.75;font-size:12px">'+fm(x.price)+'</span></b><small>もっている：'+have.toFixed(1)+'</small></div>'+'<span class="mk-sp">'+spark+'</span><div class="mk-bt"><button class="ea-b ok" data-tr="'+x.res+'|10">買う10</button><button class="ea-b ok" data-tr="'+x.res+'|100">買う100</button><button class="ea-b" data-tr="'+x.res+'|-10" '+(have<10?'disabled':'')+'>売る10</button><button class="ea-b" data-tr="'+x.res+'|-100" '+(have<100?'disabled':'')+'>売る100</button></div></div>'}).join('')+'</div>'}
  else if(tab==='biz'){const yen=m.yen;const cos=m.cos||[];const today=m.today;
    h+='<div class="ea-li" style="border-color:rgba(255,207,74,.4)"><span class="ea-ui" style="color:#ffcf4a">'+ico('crown')+'</span><div class="t"><b>元首報酬（1日1回）</b><small>1日2億〜20億円。国庫100万ドルにつき1億円をビジネスの星で受け取れます。金額はGDPではなく、その日の税収で決まります。</small></div><button class="ea-b gold" id="eaPay" '+(N.pay_day===today?'disabled':'')+'>'+(N.pay_day===today?'受取済':'受け取る')+'</button></div>'+
      '<div class="ea-sec">'+ico('biz',14)+'国営企業 <small>自分の会社と連携</small></div>'+(m.co?'<div class="ea-li"><span class="ea-ui">'+ico('biz')+'</span><div class="t"><b>'+esc2(m.co.name)+'（Lv'+m.co.level+'）</b><small>国のGDP +'+m.co.bonus+'% ・ 1日1回「政府調達」で会社に仕事を発注できる</small></div></div><div class="ea-row"><button class="ea-b ok" id="eaOrder" '+(N.order_day===today?'disabled':'')+'>'+ico('send')+(N.order_day===today?'きょうは発注済み':'政府調達を発注（'+fy(Math.min(1e9,(st.prov||1)*1e8))+'）')+'</button></div>':'')+
      (cos.length?'<div class="ea-list">'+cos.map(c=>'<button class="ea-li" data-co="'+c.id+'"><span class="ea-ui">'+ico('biz')+'</span><div class="t"><b>'+esc2(c.name)+'</b><small>Lv'+c.level+' ・ 国営企業にするとGDP +'+(5+Math.min(15,c.level*1.5))+'%</small></div>'+(m.co&&m.co.id===c.id?'<span class="ea-chip good">連携中</span>':ico('plus',16))+'</button>').join('')+'</div>':'<p style="font-size:12px;opacity:.8">ビジネスの星で会社をつくると、国営企業にできます。</p>')+
      '<div class="ea-sec">'+ico('coin',14)+'両替（ビジネスの星の円 → 国庫のドル）</div><p style="font-size:12px;opacity:.8;margin:0 0 6px">1億5000万円 ＝ 100万ドル（1日50億ドルまで）。手もち '+(yen!=null?fy(yen):'—')+'</p><div class="ea-row"><input class="ea-in" id="eaYen" inputmode="numeric" placeholder="円（例：1500000000）" style="flex:1"><button class="ea-b pri" id="eaConv">両替</button></div>'}
  else if(tab==='set'){h+='<div class="ea-sec">'+ico('coin',14)+'税率 <b id="eaTaxV" style="margin-left:4px">'+N.tax+'%</b> <small>高いと税収↑・安定度↓（20%をこえると下がりはじめる）</small></div><input type="range" id="eaTax" min="0" max="60" value="'+N.tax+'" style="width:100%"><div class="ea-row"><button class="ea-b pri" id="eaTaxB">税率を決める</button></div>'+
      '<div class="ea-sec">'+ico('people',14)+'兵役の法律</div><div class="ea-sel">'+Object.keys(LAW).map(k=>'<button data-law="'+k+'" class="'+(N.law===k?'on':'')+'"><b>'+LAW[k][0]+'</b><small>'+LAW[k][1]+'</small></button>').join('')+'</div>'+
      '<div class="ea-sec">'+ico('crown',14)+'政治体制 <small>変えると安定度−15</small></div><div class="ea-sel">'+Object.keys(GOV).map(g=>'<button data-gv="'+g+'" class="'+(N.gov===g?'on':'')+'"><b>'+GOV[g][0]+'</b><small>'+GOV[g][1]+'</small></button>').join('')+'</div>'+
      ''+((EA.worlds&&(EA.worlds.worlds||[]).length>1)?'<div class="ea-sec">'+ico('globe',14)+'サーバー <small>'+esc2(wName())+'で遊んでいます</small></div>':'')+'<div class="ea-row" style="margin-top:12px"><button class="ea-b" id="eaEdit">'+ico('flag')+'国名・国旗・色を変える</button><button class="ea-b" id="eaSkin">'+ico('crown')+'領土スキン</button></div>'+
      nukeSec()+'<div class="ea-sec" style="margin-top:18px;color:#ff9a8a">'+ico('flag',14)+'最初からやり直す</div><p style="font-size:12px;opacity:.8;margin:0 0 8px">今の国をたたんで、好きな場所で建国からやり直せます。土地・軍・施設・研究・お金・同盟や条約はすべてなくなり、土地は空き地にもどります（指揮官は残ります）。やり直しは1日1回まで。</p><div class="ea-row"><button class="ea-b warn" id="eaRestart">最初からやり直す</button></div>'}
  panel('land:'+tab,h,!(EA.home&&tab==='build'));bindTabs(t=>openLand(t));$('eaPanel').querySelectorAll('[data-idle]').forEach(b=>b.onclick=()=>{H(6);openLand(b.dataset.idle)});bindDaily();bindMpBuy();if(tab==='auto')autoLoad();
  bindNuke();const rst=$('eaRestart');if(rst)rst.onclick=async()=>{H(8);const N=EA.me.n;if(!await confirmEa('最初からやり直す','「'+N.full_name+'」をたたみます。'+EA.me.lands.length+'州の土地・軍・施設・研究・お金・同盟・移住先の港はすべてなくなり、元にはもどせません。本当にやり直しますか？','やり直す',true))return;if(!await confirmEa('もう一度確認','本当にいいですか？ やり直しは1日1回までです','はい、やり直す',true))return;const r=await rpc('geo_restart',{});if(r&&r.ok){SFX('open');closePanel();EA.wpicked=false;await loadWid();await refreshAll();advSay('国をたたみました。サーバーをえらんで、もう一度建国しましょう',null,6000);setTimeout(()=>startFound(),900)}};
  const pn=$('eaPanel');pn.querySelectorAll('[data-gp]').forEach(b=>b.onclick=()=>{const p=P[+b.dataset.gp];setMode('map');flyTo(p.lon,p.lat,EA.home?Math.max(V.s,3):3);selectProv(p.id,'fac')});
  pn.querySelectorAll('[data-bu]').forEach(b=>b.onclick=()=>{H(6);bulkSheet('b',b.dataset.bu)});pn.querySelectorAll('[data-bn]').forEach(b=>b.onclick=()=>{H(6);bulkSheet('n',b.dataset.bn)});pn.querySelectorAll('[data-bt]').forEach(b=>b.onclick=()=>{H(6);bulkSheet('t',b.dataset.bt)});
  {const bc=$('eaBpClr');if(bc)bc.onclick=async()=>{if(!await confirmEa('予約をやめる','まだ始まっていない強化の予約をすべて取り消します（お金はまだ払っていません）','取り消す'))return;await rpc('geo_bplan_clear',{});await refreshMe();openLand('build',true)};
   const hm=$('eaHomeMap');if(hm)hm.onclick=()=>toggleHome()}
  pn.querySelectorAll('[data-rs]').forEach(b=>b.onclick=async()=>{b.disabled=true;const r=await rpc('geo_research',{p_k:b.dataset.rs});if(r&&r.ok){SFX('open');advSay(TECH[b.dataset.rs][0]+'の研究を始めました（'+ftime(r.secs)+'）');await refreshMe();if(EA.panelKey==='land:tech')openLand('tech',true)}else b.disabled=false});
  const rsp=$('eaRsSp');if(rsp)rsp.onclick=()=>{const t=timerList().find(x=>x.kind==='rs');if(t)timerAct(t)};
  pn.querySelectorAll('[data-tr]').forEach(b=>b.onclick=async()=>{
    if(b.disabled||trading)return;
    const scope=generation,[k,val]=b.dataset.tr.split('|'),qty=+val;
    const price=(EA.me.mkt||[]).find(x=>x.res===k)?.price;
    if(![10,100].includes(Math.abs(qty))||!price)return;
    const label=qty>0?'買う':'売る';
    if(!await confirmEa(RESN[k]+'を'+Math.abs(qty)+label,'表示価格での合計は約'+fm(price*Math.abs(qty))+'です。実際の金額は取引時の相場で決まります。',label))return;
    if(scope!==generation||EA.panelKey!=='land:mkt'||trading)return;
    trading=true;const available=pn.querySelectorAll('[data-tr]:enabled');available.forEach(el=>el.disabled=true);
    try{
      const r=await rpc('geo_trade',{p_res:k,p_qty:qty});
      if(!r?.ok)return;
      BL(qty>0?520:780,.08,.04);toast((qty>0?'買った：':'売った：')+RESN[k]+Math.abs(qty)+'（'+fm(r.amount)+'）');
      await refreshMe()
    }finally{trading=false;available.forEach(el=>el.disabled=false)}
    if(scope===generation&&EA.panelKey==='land:mkt')openLand('mkt',true)
  });
  const py=$('eaPay');if(py)py.onclick=async()=>{
    const scope=generation;
    const cost=2*Math.min(10,Math.max(1,Math.round((+st.inc_d||0)*.002)));
    if(!await confirmEa('元首報酬を受け取る','国庫から約'+(cost*100).toLocaleString()+'万ドルを使い、ビジネスの星で約'+fy(cost*1e8)+'を受け取ります。金額は受取時の税収で決まります。','受け取る')||scope!==generation)return;
    await businessAction('geo_pay',{},r=>{confettiS(50);advSay('元首報酬 '+fy(r.yen)+' をビジネスの星の財布に送りました')})
  };
  const od=$('eaOrder');if(od)od.onclick=async()=>{
    const scope=generation;
    if(!await confirmEa('政府調達を発注',m.co.name+'に発注します。発注できるのは1日1回です。','発注する')||scope!==generation)return;
    await businessAction('geo_coorder',{},r=>advSay(r.name+'に政府調達を発注しました（会社の金庫に入れました）'))
  };
  pn.querySelectorAll('[data-co]').forEach(b=>b.onclick=async()=>{
    const co=m.cos?.find(x=>x.id===+b.dataset.co),scope=generation;
    if(!co||co.id===m.co?.id||!await confirmEa('国営企業を選ぶ',co.name+'を国営企業にします。','決定する')||scope!==generation)return;
    await businessAction('geo_colink',{p_co:co.id},r=>advSay(r.name+'を国営企業にしました。GDP +'+r.bonus+'%'))
  });
  const cv=$('eaConv');if(cv)cv.onclick=async()=>{const input=$('eaYen'),raw=input.value.normalize('NFKC').trim(),y=Number(raw.replace(/,/g,''));
    if(!/^(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)$/.test(raw)||!Number.isSafeInteger(y)||y<1){toast('円の金額を正しい整数で入力してください');return}
    if(!await confirmEa('国庫へ両替',y.toLocaleString()+'円をビジネスの星の財布から使います。','両替する')||!cv.isConnected)return;
    await businessAction('geo_convert',{p_yen:y},r=>{input.value='';advSay(fm(r.usd)+'を国庫に入れました')})
  };
  const tx=$('eaTax');if(tx){
    tx.setAttribute('aria-label','税率');
    tx.oninput=()=>{tx.dataset.editing='1';$('eaTaxV').textContent=tx.value+'%'};
    const save=$('eaTaxB');save.onclick=async()=>{
      const tax=+tx.value;save.disabled=tx.disabled=true;tx.dataset.editing='1';
      const r=await rpc('geo_set',{p:{tax}});
      if(r?.ok){delete tx.dataset.editing;advSay('税率を'+tax+'%にしました');await refreshMe()}
      save.disabled=tx.disabled=false
    }
  }
  pn.querySelectorAll('[data-law]').forEach(b=>b.onclick=async()=>{if(b.dataset.law===N.law)return;if(!await confirmEa(LAW[b.dataset.law][0]+'にする',LAW[b.dataset.law][1]+'（変えると安定度−5）','変える'))return;const r=await rpc('geo_set',{p:{law:b.dataset.law}});if(r&&r.ok){await refreshMe();if(EA.panelKey==='land:set')openLand('set',true)}});
  pn.querySelectorAll('[data-gv]').forEach(b=>b.onclick=async()=>{if(b.dataset.gv===N.gov)return;if(!await confirmEa(GOV[b.dataset.gv][0]+'にする',GOV[b.dataset.gv][1]+'（変えると安定度−15）','変える'))return;const r=await rpc('geo_set',{p:{gov:b.dataset.gv}});if(r&&r.ok){await refreshMe();if(EA.panelKey==='land:set')openLand('set',true)}});
  const ed=$('eaEdit');if(ed)ed.onclick=()=>{EA.found={step:2,edit:true};foundForm()};const skb=$('eaSkin');if(skb){if(isPlayerWorld())skb.remove();else skb.onclick=()=>skinShop()}}
function skinCss(){if(document.getElementById('eaSkinCss'))return;const st=document.createElement('style');st.id='eaSkinCss';st.textContent=`
.ea-skn{font-size:12.5px;line-height:1.7;opacity:.85;margin:2px 0 8px}
.ea-skw{font-size:12.5px;opacity:.9;margin-bottom:10px}.ea-skw b{font-size:17px;margin-left:6px;font-variant-numeric:tabular-nums}
.ea-skg{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:10px}
.ea-skc{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 6px 10px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:inherit;font:inherit;transition:transform .16s cubic-bezier(.3,.7,.4,1),border-color .2s;animation:eaSkIn .38s cubic-bezier(.2,.85,.3,1) both;animation-delay:calc(var(--mi,0)*40ms)}
.ea-skc:active{transform:scale(.97)}.ea-skc.on{border-color:#ffcf5a;background:rgba(255,207,90,.08)}
.ea-skc canvas{width:100%;max-width:120px;height:auto;border-radius:10px}
.ea-skc b{font-size:13px}.ea-skc small{font-size:11.5px;opacity:.8}.ea-skc.on small{color:#ffcf5a;opacity:1}
.ea-skl{display:grid;gap:10px}.ea-skl i{display:block;height:64px;border-radius:14px;background:rgba(255,255,255,.06)}
@keyframes eaSkIn{from{opacity:0;transform:translate3d(0,10px,0)}}
.ea-wl{display:grid;gap:10px}.ea-wc{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;padding:12px 14px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:inherit;font:inherit;animation:eaSkIn .38s cubic-bezier(.2,.85,.3,1) both;animation-delay:calc(var(--mi,0)*60ms);transition:transform .16s,border-color .2s}.ea-wc:active{transform:scale(.98)}.ea-wc.on{border-color:#ffcf5a;background:rgba(255,207,90,.08)}.ea-wc b{font-size:15px}.ea-wc b em{font-style:normal;font-size:11px;padding:2px 7px;border-radius:99px;background:#ff7a3d;color:#fff;margin-left:6px;vertical-align:2px}.ea-wc small{font-size:12px;opacity:.75}.ea-wc i{font-style:normal;font-size:12.5px;opacity:.9}
body.lowfx .ea-skc{animation-duration:.2s;animation-delay:0s}
@media (prefers-reduced-motion:reduce){.ea-skc{animation:none}}`;document.head.appendChild(st)}
async function skinShop(){skinCss();panel('skin','<div class="ea-ph"><h3>領土スキン<small>自分の土地の見た目を変える</small></h3><button class="ea-x" data-x>×</button></div><div class="ea-skl"><i></i><i></i><i></i></div>',true);
  const d=await rpc('geo_skin_list',{},true);if(EA.panelKey!=='skin')return;if(!d||!d.ok){panel('skin','<div class="ea-ph"><h3>領土スキン</h3><button class="ea-x" data-x>×</button></div><p style="opacity:.8">読みこめませんでした。時間をおいてもう一度ためしてね</p>',true);return}
  const col=(EA.me&&EA.me.n&&EA.me.n.color)||'#4fa3ff',own=new Set(d.owned||[]),cur=d.cur||'';const fmt=n=>(+n||0).toLocaleString()+' G';
  const card=(id,nm,pr)=>{const on=cur===id,has=id===''||own.has(id);return '<button class="ea-skc'+(on?' on':'')+'" data-sk="'+id+'" style="--mi:'+(card.i=(card.i||0)+1)+'"><canvas width="360" height="228" data-skp="'+id+'"></canvas><b>'+nm+'</b><small>'+(on?'使用中':has?'持っている':fmt(pr))+'</small></button>'};card.i=0;
  panel('skin','<div class="ea-ph"><h3>領土スキン<small>自分の土地の見た目を変える</small></h3><button class="ea-x" data-x>×</button></div><p class="ea-skn">G（ゴールド）で買えます。強さは変わらず、地図と地球儀での見た目だけが変わります。一度買えば、いつでも付けかえられます。</p><div class="ea-skw">持っているG <b>'+fmt(d.cash)+'</b></div><div class="ea-sec">色ごと変わるスキン</div><div class="ea-skg">'+(d.items||[]).filter(it=>it.t==='c').map(it=>card(it.id,it.name,it.price)).join('')+'</div><div class="ea-sec">国の色に模様を重ねるスキン</div><div class="ea-skg">'+card('','無地（標準）',0)+(d.items||[]).filter(it=>it.t!=='c').map(it=>card(it.id,it.name,it.price)).join('')+'</div>',true);
  document.querySelectorAll('#eaPanel [data-skp]').forEach(cv=>skinPreview(cv,col));
  document.querySelectorAll('#eaPanel [data-sk]').forEach(b=>b.onclick=async()=>{const id=b.dataset.sk;if(id===cur)return;
    const lockSkin=flag=>$('eaPanel').querySelectorAll('[data-sk]').forEach(x=>x.disabled=flag);
    if(id===''||own.has(id)){lockSkin(true);const r=await rpc('geo_skin_set',{p_skin:id});if(!b.isConnected)return;lockSkin(false);if(r&&r.ok){toast(id?'「'+SKINS[id]+'」に付けかえました':'無地にもどしました');await refreshWorld();EA.baseDirty=true;ovDirty=true;if(EA.panelKey==='skin')skinShop()}return}
    const it=(d.items||[]).find(x=>x.id===id);if(!it)return;if((+d.cash||0)<it.price){toast('Gが足りないよ（あと '+fmt(it.price-(+d.cash||0))+'）');return}
    if(!await confirmEa('「'+it.name+'」を買う',fmt(it.price)+' を使います。強さは変わらず、見た目だけが変わります。','買う'))return;
    if(!b.isConnected)return;lockSkin(true);const r=await rpc('geo_skin_buy',{p_skin:id});if(!b.isConnected)return;lockSkin(false);if(r&&r.ok){toast('「'+it.name+'」を手に入れました');await refreshWorld();EA.baseDirty=true;ovDirty=true;if(EA.panelKey==='skin')skinShop()}})}
function dailyH(){const D=(EA.me&&EA.me.daily)||[];if(!D.length)return '';return '<div class="ea-sec">'+ico('gift',14)+'きょうのデイリー <small>毎日0時に新しくなる</small></div><div class="ea-list">'+D.map(d=>{const ok=d.v>=d.n;return '<div class="ea-li"><span class="ea-ui" style="color:'+(d.got?'#3ddc97':ok?'#ffcf4a':'#9fb4c8')+'">'+ico(d.got?'check':d.k==='all'?'crown':'target')+'</span><div class="t"><b>'+esc2(d.t)+'</b><small>'+Math.min(d.v,d.n)+'/'+d.n+' ・ '+esc2(rwText(d.rw))+'</small></div>'+(d.got?'<span class="ea-chip good">済</span>':ok?'<button class="ea-b gold" data-dl="'+d.k+'">受け取る</button>':'')+'</div>'}).join('')+'</div>'}
function bindDaily(){$('eaPanel').querySelectorAll('[data-dl]').forEach(b=>b.onclick=async()=>{b.disabled=true;const r=await rpc('geo_daily_claim',{p_k:b.dataset.dl});if(r&&r.ok){SFX('win');confettiS(40);advSay('デイリー報酬：'+rwText(r.rw));await refreshMe();rerenderNow()}else b.disabled=false})}
function rerenderNow(){const t=lastTouch;lastTouch=0;rerenderPanel();lastTouch=t}
function itemsH(){const it=(EA.me.n.items)||{};return '<div class="ea-sec">'+ico('ticket',14)+'もちもの</div><div class="ea-chips"><span class="ea-chip gold">'+ico('medal',12)+'勲章 '+(EA.me.n.medals|0)+'</span><span class="ea-chip">'+ico('bolt',12)+'5分短縮 '+(it.sp5|0)+'</span><span class="ea-chip">'+ico('bolt',12)+'30分短縮 '+(it.sp30|0)+'</span><span class="ea-chip">'+ico('bolt',12)+'1時間短縮 '+(it.sp60|0)+'</span><span class="ea-chip">'+ico('ticket',12)+'スカウト券 '+(it.scout|0)+'</span></div>'}

/* ---------- 軍事 ---------- */
function armyFilterH(tab){
  const options=tab==='list'?[['idle','待機中'],['battle','戦闘中'],['train','訓練中'],['hurt','体力50%未満']]:tab==='mv'?[['move','移動中'],['rally','出発待ち']]:Object.entries(UNITF);
  return '<div class="ea-row" style="flex-wrap:nowrap;align-items:center"><input id="eaArmySearch" type="search" maxlength="30" aria-label="軍や州を検索" class="ea-in" style="flex:1;min-width:0" placeholder="'+(tab==='make'?'州・施設名':'軍・州・兵種')+'で検索"><select id="eaArmyFilter" class="ea-in" style="width:42%;padding-inline:6px" aria-label="絞り込み"><option value="">すべて</option>'+options.map(([k,label])=>'<option value="'+k+'">'+esc2(label)+'</option>').join('')+'</select></div><p class="ea-note" id="eaArmyCount" role="status"></p>'
}
function bindArmyFilter(tab,previous){
  const field=$('eaArmySearch'),filter=$('eaArmyFilter');if(!field||!filter)return;
  field.value=previous[0];filter.value=previous[1];
  const index=new Map(myArm().map(a=>[a.id,a]));
  const fold=s=>s.normalize('NFKC').toLowerCase().trim();
  const rows=[...$('eaPanel').querySelectorAll('[data-ar],[data-mku]')].map(el=>{
    const a=index.get(+el.dataset.ar),u=el.dataset.mku?.split('|')[1];
    const units=Object.keys(a?.units||{}).filter(k=>a.units[k]).map(k=>UNITF[k]).join(' ');
    return {el,a,u,text:fold(el.textContent+' '+units)}
  });
  const apply=()=>{
    const q=fold(field.value),k=filter.value;let n=0;
    for(const row of rows){
      const show=(!q||row.text.includes(q))&&(!k||(k==='hurt'?row.a?.hp<.5:(row.u||row.a?.status)===k));
      row.el.style.display=show?'':'none';if(show)n++
    }
    $('eaArmyCount').textContent=n?n+' / '+rows.length+(tab==='make'?'施設':'軍'):'条件に合う'+(tab==='make'?'施設':'軍')+'はありません'
  };
  field.oninput=filter.onchange=apply;apply()
}
async function openArmy(tab,quiet){if(!alive())return startFound();if(!EA.world||!EA.me)return;tab=tab||EA.armyTab||'list';EA.armyTab=tab;navOn('army');const m=EA.me;const mk=myKey();
  let h='<div class="ea-ph"><span class="ea-ui" style="color:#ff8a6a">'+ico('sword')+'</span><h3>軍事<small>攻撃力の合計 '+((EA.world.armies||[]).filter(a=>a.k===mk).reduce((s,a)=>s+armyAtk(a,''),0)).toFixed(1)+' ・ 人的資源 '+Math.floor(m.n.mp)+'千人</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>'+tabsH(tab,[['list','軍','sword'],['mv','行軍中'+((EA.world.armies||[]).some(a=>a.k===mk&&(a.status==='move'||a.status==='rally'))?' '+(EA.world.armies||[]).filter(a=>a.k===mk&&(a.status==='move'||a.status==='rally')).length:''),'send'],['make','生産','camp'],['cmdr','指揮官','star'],['capt','隊長','people'],['rep','レポート','book']]);
  const previous=quiet&&EA.panelKey==='army:'+tab?[$('eaArmySearch')?.value||'',$('eaArmyFilter')?.value||'']:['',''];
  if(tab==='list'||tab==='make')h+=forgeEntry()+(EA.branches?.entry(tab)||'');
  if(tab==='list'||tab==='mv'){const MV=a=>a.status==='move'||a.status==='rally';const L=(EA.world.armies||[]).filter(a=>a.k===mk&&(tab==='mv'?MV(a):!MV(a)));if(tab==='mv')h+='<p style="font-size:11.5px;opacity:.75;margin:0 0 8px">いま行軍中の軍です。ほかの州へ出撃させる候補には出てきません。タップすると行き先を変えられます（今の移動はそのまま続きます）。</p>';if(tab==='list'&&L.some(a=>a.status==='idle'&&(typeof a.hp==='number'?a.hp:1)<.5))h+='<p style="font-size:11.5px;color:#ffb3a8;margin:0 0 8px">🩹 体力が50%未満の軍があります。自分の土地で待機させると回復します（訓練所・要塞がある土地なら速く回復）。</p>';if(tab==='list'&&L.filter(a=>a.status==='idle').length>1)h+='<div class="ea-row" style="margin-bottom:8px"><button class="ea-b pri" id="eaMulti">軍をまとめて動かす</button><button class="ea-b" id="eaBoxSel">範囲をなぞってえらぶ</button></div>';if(L.length>3||previous.some(Boolean))h+=armyFilterH(tab);h+=L.length?'<div class="ea-list">'+L.map(a=>'<button class="ea-li" data-ar="'+a.id+'"><span class="ea-ui" style="color:'+(a.status==='battle'?'#ff7a6a':a.status==='move'?'#ffd23f':'#9fd0ff')+'">'+ico(a.status==='battle'?'sword':a.status==='move'?'send':'pin')+'</span><div class="t"><b>'+esc2(a.name)+(a.ck?' <span style="color:#ffcf4a">★</span>':'')+'</b><small>'+esc2(P[a.prov].name)+' ・ '+unitStr(a.units)+' ・ '+stLabel(a)+(tab==='mv'&&a.path&&a.path.length&&P[a.path[a.path.length-1]]?' ・ 行き先 '+esc2(P[a.path[a.path.length-1]].name)+((r=>r!=null?' ・ 到着まで約'+ftime(r):'')(armyRemSec(a))):'')+'<br>攻撃力 '+armyAtk(a,'').toFixed(1)+' ・ <span style="color:'+((typeof a.hp==='number'?a.hp:1)<.5?'#ff7a6a':(typeof a.hp==='number'?a.hp:1)<.9?'#ffd23f':'#7ee0a0')+'">体力 '+Math.round((typeof a.hp==='number'?a.hp:1)*100)+'%</span></small></div>'+ico('up',16)+'</button>').join('')+'</div>':'<p style="font-size:12.5px;opacity:.85">'+(tab==='mv'?'行軍中の軍はありません。':'待機中の軍がありません。行軍中の軍は「行軍中」タブにあります。「生産」から部隊もつくれます。')+'</p>'}
  else if(tab==='make'){const L=[];myLands().forEach(l=>Object.keys(UFAC).forEach(u=>{if(((l.b||{})[UFAC[u]]|0)>0)L.push([l.id,u])}));const tq=m.tq||[];
    h+=(tq.length?'<div class="ea-sec">'+ico('clock',14)+'生産中</div><div class="ea-list">'+tq.map(q=>'<div class="ea-li">'+unitIcon(q.unit)+'<div class="t"><b>'+UNITF[q.unit]+' ×'+q.n+'</b><small>'+esc2(P[q.prov].name)+' ・ のこり <span data-cd="'+q.done+'">…</span></small></div></div>').join('')+'</div>':'')+
      '<div class="ea-sec">'+ico('camp',14)+'生産できる施設</div>'+(L.length>3||previous.some(Boolean)?armyFilterH(tab):'')+(L.length?'<div class="ea-list">'+L.map(([id,u])=>'<button class="ea-li" data-mku="'+id+'|'+u+'">'+unitIcon(u)+'<div class="t"><b>'+UNITF[u]+'</b><small>'+esc2(P[id].name)+'の'+FACN[UFAC[u]]+' Lv'+facLv(id,UFAC[u])+(tq.some(q=>q.prov===id&&q.unit===u)?' ・ 生産中':'')+'</small></div>'+ico('plus',16)+'</button>').join('')+'</div>':'<p style="font-size:12.5px;opacity:.85;line-height:1.7">部隊をつくる施設がありません。首都をタップして「施設」から陸軍訓練所を建てよう。</p><div class="ea-row"><button class="ea-b pri" id="eaGoCamp">陸軍訓練所を建てに行く</button></div>')}
  else if(tab==='capt')h+=captTabH();
  else if(tab==='rep'){
    const view=panelVersion,scope=generation;
    if(quiet&&EA.panelKey==='army:rep'&&$('eaModal').classList.contains('on'))return;
    h+=await repTabH();
    if(view!==panelVersion||scope!==generation||EA.armyTab!==tab)return
  }
  else{const C=m.cmdrs||[];const D=m.cdefs||[];const it=m.n.items||{};
    h+='<div class="ea-row"><button class="ea-b gold shine" data-scn="ticket|1" '+((it.scout|0)<1?'disabled':'')+'>'+ico('ticket')+'券1回</button><button class="ea-b gold shine" data-scn="ticket|10" '+((it.scout|0)<10?'disabled':'')+'>'+ico('ticket')+'券10回</button><button class="ea-b gold shine" data-scn="ticket|100" '+((it.scout|0)<100?'disabled':'')+'>'+ico('ticket')+'券100回</button></div>'+
      '<div class="ea-row" style="margin-top:6px"><button class="ea-b pri" data-scn="medal|1" '+((m.n.medals|0)<10?'disabled':'')+'>'+ico('medal')+'勲章10</button><button class="ea-b pri" data-scn="medal|10" '+((m.n.medals|0)<100?'disabled':'')+'>'+ico('medal')+'勲章100</button><button class="ea-b pri" data-scn="medal|100" '+((m.n.medals|0)<1000?'disabled':'')+'>'+ico('medal')+'勲章1000</button></div>'+
      '<p style="font-size:10.5px;opacity:.6;margin:4px 2px 0">スカウト券 '+(it.scout|0)+'枚 ・ 勲章 '+(m.n.medals|0)+'個 ・ 10回はSR以上1人・100回はSSR以上1人かならず出ます</p>'+
      '<p style="font-size:11px;opacity:.7;margin:0 0 8px">出る確率：<b style="color:'+RARC.UR+'">UR 1.5%</b>・SSR 6%・SR 25%・R 37.5%・N 30%。同じ指揮官が出ると★が増えて強くなります。勲章はミッション・デイリー・戦いでもらえます。</p><div class="ea-sec">'+ico('star',14)+'指揮官図鑑 '+C.length+' / '+(D.length-1)+'</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px">'+
      D.map((x,k)=>k).filter(k=>k>0&&D[k]).sort((a,b)=>(RARO[D[a].r]-RARO[D[b].r])||a-b).map(k=>{const c=C.find(x=>x.k===k);const d=D[k]||{};return '<button class="ea-cc r-'+d.r+(c?'':' none')+'" '+(c?'data-cm="'+c.id+'"':'')+' style="border-color:'+(c?RARC[d.r]:'rgba(255,255,255,.1)')+'">'+cmdrImg(k)+'<span class="rr" style="color:'+RARC[d.r]+'">'+d.r+'</span>'+(c?'<span class="st">'+'★'.repeat(c.stars||0)+'</span>':'')+'<span class="nm">'+(c?esc2(d.n)+'<br>Lv'+c.lv:'？？？')+'</span></button>'}).join('')+'</div>'}
  panel('army:'+tab,h,true);bindArmyFilter(tab,previous);const entry=$('fgEntry');if(entry)entry.onclick=()=>visitForge(tab);EA.branches?.bind();bindTabs(t=>openArmy(t));const pn=$('eaPanel');{const mb=$('eaMulti');if(mb)mb.onclick=()=>{H(6);multiPickStart()}}{const bs=$('eaBoxSel');if(bs)bs.onclick=()=>{H(6);boxSelStart()}}
  if($('eaRepRetry'))$('eaRepRetry').onclick=()=>openArmy('rep');
  pn.querySelectorAll('[data-cpull]').forEach(b=>b.onclick=()=>captPull(+b.dataset.cpull));pn.querySelectorAll('[data-capk]').forEach(b=>b.onclick=()=>capDetail(+b.dataset.capk));pn.querySelectorAll('[data-rep]').forEach(b=>b.onclick=()=>repOpen(+b.dataset.rep));
  pn.querySelectorAll('[data-ar]').forEach(b=>b.onclick=()=>{const a=(EA.world.armies||[]).find(x=>x.id===+b.dataset.ar);if(!a){advSay('軍の状態が変わりました');openArmy(tab,true);return}const p=P[a.prov];setMode('map');flyTo(p.lon,p.lat,Math.max(V.s,2.6));selectArmy(a.id)});
  pn.querySelectorAll('[data-mku]').forEach(b=>b.onclick=()=>{const [id,u]=b.dataset.mku.split('|');trainDlg(+id,u)});
  const gc=$('eaGoCamp');if(gc)gc.onclick=()=>{EA.hlFac='camp';const c=P[m.n.capital];setMode('map');flyTo(c.lon,c.lat,3);selectProv(c.id,'fac')};
  pn.querySelectorAll('[data-scn]').forEach(b=>{b.onclick=()=>{const p=b.dataset.scn.split('|');scout(p[0],+p[1])}});
  pn.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>cmdrInfo(+b.dataset.cm))}
async function scout(use,n){n=n||1;const r=await scoutSpend(use,n);if(!r)return;if(n>1){scoutMulti(r.got||[]);return}const d=EA.me.cdefs[r.k];
  const m=$('eaModal');m.innerHTML='<div class="ea-mc" style="text-align:center;background:'+(IMG.gacha_bg?'radial-gradient(circle at 50% 30%,'+RARC[d.r]+'44,rgba(6,8,20,.75) 70%),url('+IMG.gacha_bg+') center/cover':'radial-gradient(circle at 50% 30%,'+RARC[d.r]+'55,#0c1128 70%)')+'"><div class="ea-ev-b" style="position:relative;isolation:isolate">'+beamsH(d.r)+'<div style="font-size:12px;letter-spacing:.3em;opacity:.8;margin-bottom:8px;position:relative">SCOUT</div><div id="eaScCard" style="width:170px;height:226px;margin:0 auto;border-radius:16px;overflow:hidden;border:3px solid '+RARC[d.r]+';box-shadow:0 0 40px '+RARC[d.r]+';transform:rotateY(90deg);transition:transform .6s cubic-bezier(.2,.9,.25,1.2);background:#141b38">'+cmdrImg(r.k)+'</div><div style="margin-top:12px"><span class="ea-chip" style="color:'+RARC[d.r]+';border-color:'+RARC[d.r]+'">'+d.r+'</span></div><h4 style="margin:8px 0 4px;font-size:20px">'+esc2(d.n)+(r.dup?' ★'+r.stars:'')+'</h4><p style="margin:0 0 12px">'+esc2(d.s)+(r.dup?'<br><b style="color:#ffcf4a">かぶったので★が増えて強くなった！</b>':'')+'</p><button class="ea-b pri big" id="eaScOk">'+(r.dup?'OK':'仲間にした！')+'</button></div></div>';
  m.classList.add('on');BL(440,.15,.05);setTimeout(()=>{const c=$('eaScCard');if(!c)return;c.style.transform='rotateY(0)';d.r==='UR'?(SFX('win'),confettiS(220),H([30,50,30,50,90])):d.r==='SSR'?(SFX('win'),confettiS(140)):d.r==='SR'?(SFX('win'),confettiS(60)):BL(880,.15,.05)},500);
  $('eaScOk').onclick=async()=>{closeModal();openArmy('cmdr',true)}}
function scoutMulti(got){const ord={UR:4,SSR:3,SR:2,R:1,N:0};const best=got.reduce((b,g)=>Math.max(b,ord[g.r]||0),0);const m=$('eaModal');
  m.innerHTML='<div class="ea-gacha r'+Math.min(best,3)+'">'+beamsH(['N','R','SR','SSR','SSR'][best])+'<div class="ea-gacha-l"></div><h4>'+(best>=4?'🌟 UR 登場！':best>=3?'✨ SSR 登場！':best>=2?'SR 登場！':'スカウト結果')+'</h4><div class="ea-gacha-g ten"'+(got.length>12?' style="max-height:58vh;overflow:auto;padding:2px"':'')+'>'+got.map((g,i)=>{const d=EA.me.cdefs[g.k]||{};return '<div class="ea-gcard" style="--d:'+(Math.min(i*0.12,3)+0.8)+'s;--rc:'+(RARC[g.r]||'#9ab')+'"><div class="in">'+cmdrImg(g.k)+'<b>'+esc2(d.n||'')+'</b><small>'+(g.dup?'★'+g.stars+' にアップ':'NEW!')+'</small></div></div>'}).join('')+'</div><div class="ea-row"><button class="ea-b pri big" id="eaScOk">OK</button></div></div>';
  m.classList.add('on');SFX(best>=2?'win':'open');if(best>=3){H([20,40,20,40,60]);try{confettiS&&confettiS(140)}catch(e){}}
  $('eaScOk').onclick=async()=>{closeModal();openArmy('cmdr',true)}}
function cmdrInfo(cid){const c=(EA.me.cmdrs||[]).find(x=>x.id===cid);if(!c)return;const d=EA.me.cdefs[c.k];const a=(EA.world.armies||[]).find(x=>x.id===c.army);const mk=myKey();const L=(EA.world.armies||[]).filter(x=>x.k===mk);
  panel('cm:'+cid,'<div style="display:flex;gap:12px;align-items:flex-start"><div style="width:96px;height:128px;border-radius:12px;overflow:hidden;flex:none;border:2px solid '+RARC[d.r]+'">'+cmdrImg(c.k)+'</div><div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:6px"><span class="ea-chip" style="color:'+RARC[d.r]+'">'+d.r+'</span><span style="color:#ffcf4a">'+'★'.repeat(c.stars||0)+'</span><button class="ea-b" data-x style="margin-left:auto">'+ico('x')+'</button></div><h3 style="margin:6px 0 4px">'+esc2(d.n)+' <small style="opacity:.7">Lv'+c.lv+'</small></h3><p style="font-size:12.5px;margin:0 0 6px">'+esc2(d.s)+'（Lvと★で強くなる）</p><div class="ea-bar gold"><u style="width:'+Math.min(100,c.xp/(c.lv*100)*100)+'%"></u></div><small style="font-size:10.5px;opacity:.7">経験値 '+c.xp+'/'+(c.lv*100)+'（戦うとたまる）</small></div></div>'+
    '<div class="ea-sec">'+ico('sword',14)+'任命する軍 <small>いま：'+(a?esc2(a.name):'なし')+'</small></div><div class="ea-list">'+L.map(x=>'<button class="ea-li" data-asg="'+x.id+'">'+keyBadge(x.k)+'<div class="t"><b>'+esc2(x.name)+'</b><small>'+esc2(P[x.prov].name)+' ・ '+unitStr(x.units)+'</small></div>'+(x.id===c.army?'<span class="ea-chip good">任命中</span>':'')+'</button>').join('')+'</div>'+(a?'<div class="ea-row"><button class="ea-b" id="eaUnas">任命をやめる</button></div>':''));
  $('eaPanel').querySelectorAll('[data-asg]').forEach(b=>b.onclick=async()=>{const r=await rpc('geo_assign',{p_cmdr:cid,p_army:+b.dataset.asg});if(r&&r.ok){SFX('open');advSay(d.n+'を任命しました');await refreshAll();cmdrInfo(cid)}});
  const un=$('eaUnas');if(un)un.onclick=async()=>{await rpc('geo_assign',{p_cmdr:cid,p_army:null});await refreshAll();cmdrInfo(cid)}}
function cmdrPick(aid){const C=EA.me.cmdrs||[];if(!C.length){advSay('まだ指揮官がいません。軍事の「指揮官」からスカウトしましょう');openArmy('cmdr');return}
  panel('cp:'+aid,'<div class="ea-ph"><span class="ea-ui" style="color:#ffcf4a">'+ico('star')+'</span><h3>指揮官をえらぶ</h3><button class="ea-b" data-x>'+ico('x')+'</button></div><div class="ea-list">'+C.map(c=>{const d=EA.me.cdefs[c.k];return '<button class="ea-li" data-pk="'+c.id+'"><span style="width:38px;height:50px;border-radius:8px;overflow:hidden;flex:none;display:block;border:1.5px solid '+RARC[d.r]+'">'+cmdrImg(c.k)+'</span><div class="t"><b>'+esc2(d.n)+' Lv'+c.lv+' '+'★'.repeat(c.stars||0)+'</b><small>'+esc2(d.s)+(c.army?' ・ ほかの軍に任命中':'')+'</small></div></button>'}).join('')+'</div>');
  $('eaPanel').querySelectorAll('[data-pk]').forEach(b=>b.onclick=async()=>{const r=await rpc('geo_assign',{p_cmdr:+b.dataset.pk,p_army:aid});if(r&&r.ok){SFX('open');await refreshAll();selectArmy(aid)}})}

/* CPUの都市国家との外交・貿易 */
const matchText=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96)).trim();
function listFindH(hint){
  return '<input class="ea-in" type="search" autocomplete="off" id="eaListFind" enterkeyhint="search" aria-label="'+hint+'" placeholder="'+hint+'" style="height:44px;margin:6px 0 10px"><p id="eaListNone" class="ea-note" role="status" hidden>一致する項目がありません。</p>'
}
function bindListFind(selector,prior=''){
  const input=$('eaListFind'),empty=$('eaListNone');if(!input)return;
  const items=[...$('eaPanel').querySelectorAll(selector)].map(el=>[el,matchText(el.textContent)]);
  input.value=prior;
  input.oninput=()=>{
    const q=matchText(input.value).split(/\s+/);let n=0;
    for(const [el,txt] of items){
      const yes=q.every(w=>txt.includes(w));if(yes)n++;
      el.style.display=yes?'':'none';
    }
    empty.hidden=n>0
  };
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229)input.blur()};
  if(prior)input.oninput()
}
// 返事を待つ間に別の国・画面へ移ったら、前の情報を表示しない。
function panelGuard(){
  const scope=generation,version=panelVersion;
  return ()=>EA.on&&scope===generation&&version===panelVersion
}

async function cpuDip(cc,prov){const active=panelGuard(),k='c:'+cc;const I=await rpc('geo_cpuinfo',{p_cc:cc},true);if(!active())return;if(!I?.spec||(!I?.px&&I.trade_ok)){toast('読みこめませんでした');return}const r=relOf(myKey(),k);const res=(EA.me&&EA.me.n&&EA.me.n.res)||{};
  const mark=(v,t)=>'<i style="left:'+v+'%"><em>'+t+'</em></i>';
  let h='<div class="ea-ph">'+keyBadge(k,22,22)+'<h3>'+esc2(I.name)+'<small>CPUの都市国家 ・ 特産 '+I.spec.map(x=>RESN[x]).join('・')+'</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>'+
    '<div class="ea-opb"><div class="ea-opv"><b>'+I.op+'</b><small>/100 関係</small></div><div class="ea-opbar"><u style="width:'+I.op+'%"></u>'+mark(35,'貿易協定')+mark(50,'貿易')+mark(75,'同盟')+'</div></div>'+
    '<div class="ea-sec">'+ico('up',14)+'関係を上げる</div><div class="ea-list">'+
    '<div class="ea-li"><span class="ea-ui" style="color:#8fe07a">'+ico('people')+'</span><div class="t"><b>親善訪問</b><small>1日1回・無料・関係 +5</small></div><button class="ea-b ok" data-cx="visit"'+(I.visit?' disabled':'')+'>'+(I.visit?'訪問ずみ':'訪問する')+'</button></div>'+
    '<div class="ea-li"><span class="ea-ui" style="color:#ffc35a">'+ico('gift')+'</span><div class="t"><b>資源を贈る</b><small>持っている資源をプレゼント（1回で最大 +15）</small></div><button class="ea-b" data-cx="gift">えらぶ</button></div>'+
    '<div class="ea-li"><span class="ea-ui" style="color:#ffd23f">'+ico('coin')+'</span><div class="t"><b>援助（お金）</b><small>お金を送る</small></div><button class="ea-b" data-cx="aid">送る</button></div>'+
    '<div class="ea-li"><span class="ea-ui" style="color:#7fd4ff">'+ico('home')+'</span><div class="t"><b>大使館を置く</b><small>'+(I.emb?'設置ずみ：10分ごとに関係 +1（85まで）':fm(I.emb_cost)+' ・ 置くと10分ごとに関係 +1（85まで）')+'</small></div><button class="ea-b" data-cx="emb"'+(I.emb?' disabled':'')+'>'+(I.emb?'設置ずみ':'置く')+'</button></div></div>'+
    '<p style="font-size:11.5px;opacity:.75;margin:4px 0 0">ほかにも：貿易するたびに +1（1日 +6まで）・貿易協定を結ぶと少しずつ上がる（70まで）・「国の決断」の答え方でも変わります。</p>'+
    '<div class="ea-sec">'+ico('coin',14)+'貿易（資源の売り買い）<small style="margin-left:auto;opacity:.75">きょうあと '+I.tr_left+'</small></div>';
  if(!I.near&&!I.trade_pact)h+='<p style="font-size:12.5px;opacity:.85">となりの国か、貿易協定を結んだ国とだけ貿易できます。</p>';
  else if(!I.trade_ok)h+='<p style="font-size:12.5px;opacity:.85">関係を <b>50</b> 以上にするか、<b>貿易協定</b>（関係35で結べる）を結ぶと貿易できます。</p>';
  else h+='<div class="ea-list">'+RES.map(x=>{const px=I.px[x];const sp=I.spec.includes(x);return '<div class="ea-li ea-trd"><span class="ea-ui" style="color:'+RESC[x]+'">'+ico('pin',15)+'</span><div class="t"><b>'+RESN[x]+(sp?' <span class="ea-chip gold">特産</span>':'')+'</b><small>持っている '+Math.floor(res[x]||0)+' ・ 買う '+fm(px.buy)+' ／ 売る '+fm(px.sell)+'</small></div><button class="ea-b ok" data-tr="'+x+'|10">買う10</button><button class="ea-b" data-tr="'+x+'|-10">売る10</button></div>'}).join('')+'</div><p style="font-size:11px;opacity:.7;margin:4px 0 0">特産の資源は安く買えて、ほかの資源は高く売れます。市場とちがって値段が動きません。</p>';
  h+='<div class="ea-sec">'+ico('dip',14)+'条約</div><div class="ea-row">'+(r.trade?'<button class="ea-b" data-d2="cancel_trade">貿易協定をやめる</button>':'<button class="ea-b" data-d2="trade">貿易協定（35）</button>')+(r.nap?'<button class="ea-b warn" data-d2="cancel_nap">不可侵を破棄</button>':'<button class="ea-b" data-d2="nap">不可侵（40）</button>')+(r.ally?'<button class="ea-b warn" data-d2="cancel_ally">同盟を解消</button>':'<button class="ea-b" data-d2="ally">同盟（75）</button>')+'</div>'+((r.ally||r.nap||r.trade)?'<p style="font-size:11px;opacity:.7;margin:4px 0 0">いま結んでいる条約：'+[r.ally?'同盟':'',r.nap?'不可侵':'',r.trade?'貿易協定':''].filter(Boolean).join('・')+'</p>':'');
  panel('cdip:'+cc,h,true);const pn=$('eaPanel'),here=panelGuard();
  const after=async(m)=>{if(m)advSay(m);SFX('open');await refreshMe();if(here())await cpuDip(cc,prov)};
  pn.querySelectorAll('[data-cx]').forEach(b=>b.onclick=async()=>{H(6);const a=b.dataset.cx;
    if(a==='gift')return resPick(k,'gift',prov,()=>cpuDip(cc,prov));
    if(a==='aid'){await dipAct(k,'aid',prov);if(here())await cpuDip(cc,prov);return}
    if(a==='emb'&&!await confirmEa('大使館を置く',I.name+'に大使館を置きます（'+fm(I.emb_cost)+'）。これから10分ごとに関係が少しずつ上がります','置く'))return;
    if(!here()||b.disabled)return;b.disabled=true;try{const x=await rpc('geo_dipx',{p_target:k,p_act:a,p_data:{}});if(x&&x.ok)await after(a==='visit'?I.name+'を訪問しました（関係 '+x.op+'）':I.name+'に大使館を開きました（関係 '+x.op+'）')}finally{b.disabled=false}});
  pn.querySelectorAll('[data-tr]').forEach(b=>b.onclick=async()=>{H(5);const [x,q]=b.dataset.tr.split('|');if(b.disabled)return;const buttons=pn.querySelectorAll('[data-tr]');buttons.forEach(el=>el.disabled=true);try{const y=await rpc('geo_dipx',{p_target:k,p_act:'trade',p_data:{res:x,qty:+q}});if(y&&y.ok)await after((+q>0?RESN[x]+'を10買いました（'+fm(y.amount)+'）':RESN[x]+'を10売りました（+'+fm(y.amount)+'）')+(y.gain?'。関係 +1':''))}finally{buttons.forEach(el=>el.disabled=false)}});
  pn.querySelectorAll('[data-d2]').forEach(b=>b.onclick=async()=>{await dipAct(k,b.dataset.d2,prov);if(here())cpuDip(cc,prov)})}
/* 資源をえらぶ（贈る／プレイヤーに売る） */
function resPick(k,act,prov,back){const res=(EA.me&&EA.me.n&&EA.me.n.res)||{};const mk=(EA.me.mkt||[]).reduce((o,m)=>(o[m.res]=m.price,o),{});
  let h='<div class="ea-ph">'+keyBadge(k,22,22)+'<h3>'+(act==='gift'?'資源を贈る':'資源を売る（貿易の提案）')+'<small>'+esc2(keyName(k))+'</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div><div class="ea-list">'+
    RES.map(x=>{const n=Math.floor(res[x]||0);return '<div class="ea-li ea-trd"><span class="ea-ui" style="color:'+RESC[x]+'">'+ico('pin',15)+'</span><div class="t"><b>'+RESN[x]+'</b><small>持っている '+n+' ・ 市場 '+(mk[x]!=null?fm(mk[x]):'未取得')+'</small></div>'+[1,5,10].map(q=>'<button class="ea-b'+(q===10?' ok':'')+'" data-rp="'+x+'|'+q+'"'+(n<q?' disabled':'')+'>×'+q+'</button>').join('')+'</div>'}).join('')+'</div>'+
    (act==='resoffer'?'<p style="font-size:11.5px;opacity:.75">値段を決めて提案します。相手がOKすると、資源とお金が交換されます。</p>':'')+(back?'<div class="ea-row"><button class="ea-b" id="eaRpBk">もどる</button></div>':'');
  panel('rp:'+k,h,true);const pn=$('eaPanel'),here=panelGuard();const bk=$('eaRpBk');if(bk)bk.onclick=back;
  const buttons=pn.querySelectorAll('[data-rp]');
  buttons.forEach(b=>b.onclick=()=>{
    if(b.disabled||!here())return;
    const [x,q]=b.dataset.rp.split('|'),sell=act==='resoffer',data={res:x,qty:+q};
    const target=keyName(k),stock=Math.floor(res[x]||0),market=Math.round((mk[x]||0)*q);
    const modal=$('eaModal');
    modal.innerHTML='<div class="ea-mc"><div class="ea-ev-b"><h4>'+esc2(target)+'に'+RESN[x]+' ×'+q+(sell?' を売る':' を贈る')+'</h4>'+
      (sell?'<label>合計金額（百万ドル）<input class="ea-in" id="eaOfferPrice" inputmode="numeric" autocomplete="off" maxlength="16" value="'+(market||'')+'"></label><p id="eaOfferTotal" role="status"></p>':
        '<p>贈ったあとの在庫　'+(stock-q)+'<br>贈った資源は取り消せません。</p>')+
      '<div class="ea-row"><button class="ea-b pri big" id="eaOfferSend">'+(sell?'提案する':'贈る')+'</button><button class="ea-b big" id="eaOfferNo">やめる</button></div></div></div>';
    modal.classList.add('on');$('eaOfferNo').onclick=closeModal;
    const price=$('eaOfferPrice'),send=$('eaOfferSend');
    if(price){
      price.oninput=()=>{
        const val=price.value.normalize('NFKC').trim(),v=Number(val);
        send.disabled=!/^\d+$/.test(val)||!Number.isSafeInteger(v)||v<1;
        $('eaOfferTotal').textContent=send.disabled?'1以上の整数を入力してください。':alliMoney(v)+'で提案します。相手が承認すると取引が成立します。';
        data.price=v
      };price.oninput()
    }
    send.onclick=async()=>{
      if(!send.isConnected)return;if(price)price.oninput();
      if(!here()){closeModal();return}
      if(send.disabled||b.disabled)return;
      closeModal();const before=Array.from(buttons,x=>x.disabled);buttons.forEach(x=>x.disabled=true);
      try{
        const r=await rpc('geo_dipx',{p_target:k,p_act:act,p_data:data});if(!r?.ok)return;
        SFX('open');advSay(sell?'貿易を提案しました。相手の返事を待ちましょう':RESN[x]+'を贈りました'+(r.op!=null?'（関係 +'+r.gain+' → '+r.op+'）':''));
        await refreshMe();if(here()){if(back)back();else resPick(k,act,prov)}
      }finally{buttons.forEach((x,i)=>x.disabled=before[i])}
    }
  })}
/* ---------- 外交 ---------- */
function openDip(quiet){if(!alive())return startFound();navOn('dip');const m=EA.me;const mk=myKey();const ops=m.ops||{};
  const nb=new Map();myLands().forEach(l=>P[l.id].nb.concat(P[l.id].sea).forEach(x=>{const k=ownerOf(x);if(k!=='x'&&k!==mk&&!nb.has(k))nb.set(k,x)}));
  const wars=Object.values(EA.rel||{}).filter(r=>r.war&&(r.a===mk||r.b===mk)).map(r=>r.a===mk?r.b:r.a);
  const lcN=new Map();for(const v of (EA.ownMap?EA.ownMap.values():[]))lcN.set(v,(lcN.get(v)||0)+1);const landN=k=>lcN.get(k)||0;wars.sort((x,y)=>(landN(y)>0)-(landN(x)>0));
  let h='<div class="ea-ph"><span class="ea-ui" style="color:#7fd4ff">'+ico('dip')+'</span><h3>外交<small>となりの国 '+nb.size+' ・ 戦争中 '+wars.length+'</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>'+alliCardH();if(!EA.alli||Date.now()-(EA.alliAt||0)>20000)alliLoad().then(()=>{if(EA.panelKey==='dip'){const c=$('eaAlli');if(c){c.outerHTML=alliCardH();const c2=$('eaAlli');if(c2)c2.onclick=()=>{H(6);openAlli()}}}});
  if((m.offers||[]).length)h+='<div class="ea-sec">'+ico('bell',14)+'とどいた提案</div><div class="ea-list">'+m.offers.map(o=>{const data=o.data||{};return '<div class="ea-li">'+keyBadge(o.frm)+'<div class="t"><b>'+esc2(o.name)+'</b><small>'+({ally:'同盟',nap:'不可侵条約',trade:'貿易協定',peace:'講和'+(data.pay?'（賠償金'+alliMoney(+data.pay)+'）':''),sell:'領土売却：'+esc2(P[data.prov]?.name||'対象の州')+' を'+alliMoney(+data.price||0),res:'貿易：'+esc2(RESN[data.res]||data.res)+' ×'+(+data.qty||0)+' を '+alliMoney(+data.price||0)+' で買う'})[o.kind]+'</small></div><button class="ea-b ok" data-ans="'+Number(o.id)+'|1">OK</button><button class="ea-b" data-ans="'+Number(o.id)+'|0">ことわる</button></div>'}).join('')+'</div>';
  const al=(m.allies||[]).filter(a=>a.bq>0);if(al.length)h+='<div class="ea-sec">'+ico('hand',14)+'同盟国の工事を手伝う <small>勲章+1</small></div><div class="ea-list">'+al.map(a=>'<div class="ea-li">'+keyBadge(a.k)+'<div class="t"><b>'+esc2(a.name)+'</b><small>工事 '+a.bq+'件</small></div><button class="ea-b ok" data-help="'+a.k+'">手伝う</button></div>').join('')+'</div>';
  if(wars.length)h+='<div class="ea-sec" style="color:#ffb3a8">'+ico('sword',14)+'戦争中</div><div class="ea-list">'+wars.map(k=>'<button class="ea-li'+(landN(k)?'':' ea-nolnd')+'" data-dk="'+k+'">'+keyBadge(k)+'<div class="t"><b>'+esc2(keyName(k))+'</b><small>'+(landN(k)?'州 '+landN(k)+' ・ タップで場所へ':'国土なし（攻められる州がありません）')+'</small></div></button>').join('')+'</div>';
  h+='<div class="ea-sec">'+ico('pin',14)+'となりの国</div>'+(nb.size?'<div class="ea-list">'+[...nb].map(([k,pid])=>{const r=relOf(mk,k);const op=k.startsWith('c:')?(ops[k.slice(2)]??50):null;return '<button class="ea-li" data-dk="'+k+'" data-dp="'+pid+'">'+keyBadge(k)+'<div class="t"><b>'+esc2(keyName(k))+(k.startsWith('c:')?' <span style="opacity:.6;font-size:11px">CPU</span>':'')+'</b><small>'+[r.war?'戦争中':'',r.ally?'同盟':'',r.nap?'不可侵':'',r.trade?'貿易':''].filter(Boolean).join('・')+(op!=null?' 関係'+Math.round(op):'')+'</small></div>'+ico('up',16)+'</button>'}).join('')+'</div>':'<p style="font-size:12.5px;opacity:.8">となりに国はありません。</p>');
  const prior=EA.panelKey==='dip'?$('eaListFind')?.value:'',others=(EA.world.nations||[]).filter(n=>n.k!==mk).sort((x,y)=>(landN(y.k)>0)-(landN(x.k)>0));h+='<div class="ea-sec">'+ico('crown',14)+'プレイヤーの国</div>'+(others.length>4?listFindH('国名・プレイヤー名で検索'):'')+(others.length?'<div class="ea-list">'+others.map(n=>'<button class="ea-li'+(landN(n.k)?'':' ea-nolnd')+'" data-player data-dk="'+esc2(n.k)+'" data-dp="'+n.capital+'">'+flagImg(n.flag,24,16)+'<div class="t"><b>'+esc2(n.full)+'</b><small>'+esc2(n.title)+' '+esc2(n.leader||'')+(landN(n.k)?'':' ・ 国土なし')+'</small></div>'+ico('up',16)+'</button>').join('')+'</div>':'<p style="font-size:12.5px;opacity:.8">ほかのプレイヤーの国はまだありません。友だちをさそって同盟を組もう。</p>');
  panel('dip',h,true);bindListFind('[data-player]',prior);const pn=$('eaPanel'),scope=generation;{const ac=$('eaAlli');if(ac)ac.onclick=()=>{H(6);openAlli()}}
  pn.querySelectorAll('[data-ans]').forEach(b=>b.onclick=async()=>{const [id,a]=b.dataset.ans.split('|');if(b.disabled)return;
    const row=b.closest('.ea-li'),offer=m.offers.find(x=>+x.id===+id);
    if(!offer)return;
    if(a==='1'&&(offer.kind==='sell'||offer.kind==='res'||offer.data?.pay)&&
      !await confirmEa('提案を受ける',offer.name+'からの提案です。'+row.querySelector('small').textContent,'受ける'))return;
    if(scope!==generation||EA.panelKey!=='dip')return;
    row.querySelectorAll('button').forEach(x=>x.disabled=true);try{const r=await rpc('geo_answer',{p_id:+id,p_accept:a==='1'});if(r&&r.ok){SFX('open');await refreshAll();if(scope===generation&&EA.panelKey==='dip')openDip(true)}}finally{row.querySelectorAll('button').forEach(x=>x.disabled=false)}});
  pn.querySelectorAll('[data-help]').forEach(b=>b.onclick=async()=>{const r=await rpc('geo_help',{p_target:b.dataset.help});if(r&&r.ok){SFX('win');advSay('工事を'+r.n+'件手伝いました');await refreshAll();if(scope===generation&&EA.panelKey==='dip')openDip(true)}});
  pn.querySelectorAll('[data-dk]').forEach(b=>b.onclick=()=>{const k=b.dataset.dk;let pid=b.dataset.dp!=null?+b.dataset.dp:null;if(pid==null){EA.ownMap.forEach((kk,id)=>{if(kk===k&&pid==null)pid=id});if(pid==null&&k.startsWith('c:'))pid=(EA.cpu[k.slice(2)]||{}).cap}if(pid==null||!P[pid])return advSay('この国の場所が見つかりませんでした');const p=P[pid];setMode('map');flyTo(p.lon,p.lat,Math.max(V.s,2.8));selectProv(pid)})}

/* ---------- 世界 ---------- */
const NEWSI={found:'flag',claim:'flag',mil:'mil',capture:'sword',fall:'crown',war:'sword',peace:'dip',ally:'dip',nap:'dip',trade:'dip',annex:'pin',hold:'fort',world:'globe',co:'biz',buy:'coin',sell:'coin',aid:'coin',gov:'crown',cancel:'x'};
async function openWorld(tab,quiet){tab=tab||EA.worldTab||'news';EA.worldTab=tab;navOn('world');const W=EA.world||{news:[]};
  let h='<div class="ea-ph"><span class="ea-ui" style="color:#9fe0ff">'+ico('globe')+'</span><h3>世界<small>CPUの都市国家 '+[...EA.cpuCap.keys()].length+' ・ プレイヤーの国 '+(W.nations||[]).length+' ・ 武装勢力 '+EA.mil.size+'</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>'+tabsH(tab,[['news','ニュース','news'],['war','戦争','sword'],['rank','ランキング','rank'],['ev','決断','bell'],['guide','できること','book']]);
  if(frontier)h+=frontier.links();
  const feedback='<button class="ea-b" id="eaFeedback" style="width:100%;min-height:44px;margin:8px 0 12px;background:#142d49;color:#bce8ff;border-color:#356183">'+ico('chat',17)+' 地球戦争の意見箱</button>';
  if(tab==='news'){
    const news=W.news||[];
    if(news.length>5)h+=listFindH('ニュースを検索');
    h+=news.map(n=>{
      const location=n.prov!=null&&P[n.prov];
      return (location?'<button class="ea-news" data-np="'+Number(n.prov)+'" style="width:100%;background:none;border:0;color:inherit;text-align:left;font-family:inherit">':'<div class="ea-news">')+
        '<time>'+tz(n.at)+'</time><span class="k">'+ico(NEWSI[n.kind]||'news',13)+'</span><span style="flex:1;overflow-wrap:anywhere">'+esc2(n.txt)+'</span>'+(location?ico('pin',15)+'</button>':'</div>')
    }).join('')||'<p>まだニュースはありません</p>'
  }
  else if(tab==='rank'){
    const myGeneration=generation;
    panel('world:rank',h+'<p role="status">順位を確認しています…</p>',true);
    frontier?.bindLinks();bindTabs(t=>openWorld(t));
    const version=panelVersion;
    const RM=EA.rankMode||'pw';
    h+='<div class="ea-rkm" role="group" aria-label="ランキングの種類">'+[['pw','このサーバー'],['area','全サーバー 面積'],['gdp','全サーバー GDP'],['mil','全サーバー 軍事力']].map(([k,t])=>'<button class="ea-b'+(RM===k?' on':'')+'" data-rkm="'+k+'" aria-pressed="'+(RM===k)+'">'+t+'</button>').join('')+'</div>';
    if(RM!=='pw'){
      let A=null;try{const r=await readWithin(sb.rpc('geo_rank_all'));if(!r.error&&r.data&&r.data.ok)A=r.data}catch(e){}
      if(!EA.on||myGeneration!==generation||panelVersion!==version||EA.worldTab!==tab)return;
      if(!A||!Array.isArray(A.list))h+='<p role="status">順位を取得できませんでした。</p><button class="ea-b" id="eaRankRetry">もう一度試す</button>';
      else{
        const L=A.list.slice().sort((a,b)=>(+b[RM]||0)-(+a[RM]||0));const mk=myKey();
        const mine=L.findIndex(r=>r.k===mk&&r.w===(EA.wid||1));
        const sv=w=>{const n=wName(w);return n.replace(/^サーバー/,'S')};
        const val=r=>RM==='area'?(+r.area||0).toLocaleString()+'<small>km²</small>':RM==='mil'?(+r.mil||0).toLocaleString():fm(r.gdp);
        h+='<p class="ea-note" style="margin:4px 0 6px">サーバー1〜'+Math.max(...L.map(r=>r.w),1)+'のプレイヤーの国 '+L.length+'か国を、'+(RM==='area'?'面積':RM==='mil'?'軍事力（軍の強さの合計）':'GDP')+'でならべています（CPUの都市国家はふくみません）。'+tz(A.at)+' 時点・3分ごとに更新</p>';
        if(mine>=0)h+='<button class="ea-b" style="width:100%;min-height:44px;margin:6px 0" id="eaRankMine">自国 全サーバーで '+(mine+1)+'位　'+ico('pin',15)+'</button>';
        if(L.length>4)h+=listFindH('国名・プレイヤー名で検索');
        const top=Math.max(1,+(L[0]||{})[RM]||0);h+='<div class="ea-list ea-rka">'+L.map((r,i)=>{const here=r.w===(EA.wid||1);const me2=r.k===mk&&here;const bw=Math.max(.01,Math.min(1,(+r[RM]||0)/top)).toFixed(3);
          return '<button class="ea-li" style="--i:'+Math.min(i,14)+'" '+(here?'data-rkk':'data-rko')+'="'+esc2(r.k)+'"'+(me2?' aria-current="true"':'')+'><b class="ea-rkn'+(i<3?' t'+i:'')+'">'+(i+1)+'</b>'+flagImg(r.flag,26,17)+'<div class="t"><b>'+esc2(r.name)+'</b><small><span class="ea-rsv">'+esc2(sv(r.w))+'</span>'+esc2(r.leader||'')+' ・ '+(+r.prov||0).toLocaleString()+'州</small></div><b class="ea-rkv">'+val(r)+'</b><i class="ea-rkbar" style="--w:'+bw+'" aria-hidden="true"></i></button>'}).join('')+'</div><p class="ea-note">ほかのサーバーの国は、見るだけです（地図は今のサーバーの国だけ移動します）。</p>'
      }
      panel('world:'+tab,h+feedback,true);
      bindRankMode();
      if($('eaRankRetry'))$('eaRankRetry').onclick=()=>openWorld('rank');
      if($('eaRankMine'))$('eaRankMine').onclick=()=>{const input=$('eaListFind');if(input){input.value='';input.oninput()}const m=$('eaPanel').querySelector('[aria-current]');m?.focus({preventScroll:true});m?.scrollIntoView({block:'center'})};
      bindListFind('[data-rkk],[data-rko]');
      $('eaPanel').querySelectorAll('[data-rko]').forEach(b=>b.onclick=()=>{H(4);advSay('この国は '+b.querySelector('.ea-rsv').textContent.replace(/^S/,'サーバー')+' の国です。いまのサーバーからは見るだけです')});
      frontier?.bindLinks();$('eaFeedback').onclick=()=>openFeedback('earth');bindTabs(t=>openWorld(t));
      return
    }
    const R=await rpc('geo_rank',{},true);
    if(!EA.on||myGeneration!==generation||panelVersion!==version||EA.worldTab!==tab)return;
    if(!Array.isArray(R))h+='<p role="status">順位を取得できませんでした。</p><button class="ea-b" id="eaRankRetry">もう一度試す</button>';
    else if(!R.length)h+='<p>まだ国がありません</p>';
    else{
      const meIndex=R.findIndex(r=>r.k===myKey());
      if(meIndex>=0){
        const diff=meIndex?(+R[meIndex-1].pw||0)-(+R[meIndex].pw||0):0;
        h+='<button class="ea-b" style="width:100%;min-height:44px;margin:6px 0" id="eaRankMine">自国 '+(meIndex+1)+'位'+(diff>0?'　次の順位との差 '+diff.toLocaleString():'')+'　'+ico('pin',15)+'</button>'
      }
      if(R.length>4)h+=listFindH('国名・プレイヤー名で検索');
      h+='<div class="ea-list">'+R.map((r,i)=>'<button class="ea-li" data-rkk="'+esc2(r.k)+'"'+(i===meIndex?' style="border-color:#71d5fc;background:#143958" aria-current="true"':'')+'><b style="min-width:24px;text-align:center;color:'+(i<3?['#ffcf4a','#d8e0f0','#e0a070'][i]:'#9fb4c8')+'">'+(i+1)+'</b>'+flagImg(r.flag,26,17)+'<div class="t"><b>'+esc2(r.name)+'</b><small>'+esc2(r.leader||'')+' ・ '+r.prov+'州 ・ GDP '+fm(r.gdp)+'</small></div><b style="color:#ffd38a">'+(+r.pw||0).toLocaleString()+'</b></button>').join('')+'</div><p class="ea-note">総合戦力＝軍の強さ×10＋GDP÷2000。国を選ぶと地図に移動します。</p>'
    }
  }
  else if(tab==='ev'){const E=(EA.me&&EA.me.events)||[];const L=(EA.me&&EA.me.evlog)||[];h+=(E.length?'<div class="ea-sec">'+ico('bell',14)+'あなたの決断を待っています</div><div class="ea-list">'+E.map((e,i)=>'<button class="ea-li" data-ev="'+i+'"><span class="ea-ui" style="color:#ffcf4a">'+ico('bell')+'</span><div class="t"><b>'+esc2(e.data.t)+'</b><small>期限 '+tz(e.exp)+'</small></div>'+ico('up',16)+'</button>').join('')+'</div>':'<p style="font-size:12.5px;opacity:.8">いま決断を待っている出来事はありません。出来事は20〜40分ごとに起きます。</p>')+
    (L.length?'<div class="ea-sec">'+ico('book',14)+'これまでの決断</div><div class="ea-list">'+L.map(x=>'<div class="ea-li"><div class="t"><b>'+esc2(x.t)+'</b><small>→ '+esc2(x.c||'')+(x.res?' ・ '+esc2(x.res):'')+'</small></div></div>').join('')+'</div>':'')}
  else if(tab==='war')h+=warsTabH();
  else h+=guideH();
  panel('world:'+tab,h+feedback,true);
  if(tab==='rank')bindRankMode();
  if($('eaRankRetry'))$('eaRankRetry').onclick=()=>openWorld('rank');
  if($('eaRankMine'))$('eaRankMine').onclick=()=>{
    const input=$('eaListFind');if(input){input.value='';input.oninput()}
    const mine=$('eaPanel').querySelector('[data-rkk][aria-current]');mine?.focus({preventScroll:true});mine?.scrollIntoView({block:'center'})
  };
  bindListFind(tab==='news'?'.ea-news':tab==='rank'?'[data-rkk]':'[data-gd]');
  frontier?.bindLinks();$('eaFeedback').onclick=()=>openFeedback('earth');$('eaPanel').querySelectorAll('[data-wa]').forEach(b=>b.onclick=()=>{const [x,y]=b.dataset.wa.split('|');warGo(x,y)});bindTabs(t=>openWorld(t));const pn=$('eaPanel');
  pn.querySelectorAll('[data-np]').forEach(b=>b.onclick=()=>{const p=P[+b.dataset.np];if(!p)return;setMode('map');flyTo(p.lon,p.lat,Math.max(V.s,2.6));selectProv(p.id)});
  pn.querySelectorAll('[data-ev]').forEach(b=>b.onclick=()=>showEvent(EA.me.events[+b.dataset.ev]));
  pn.querySelectorAll('[data-gd]').forEach(b=>b.onclick=()=>{H(6);const g=b.dataset.gd;closePanel();if(g==='map'){setMode('map');advSay('地図を長押ししたまま指を動かしてみよう。離すとその州を開きます')}
    else if(g==='chat')openChat();else if(g==='alli')openAlli();else if(g==='cmd')openCmd();else if(g==='ev')openEvents();else if(g==='cmdr')openArmy('cmdr');else if(g==='dip')openDip();else if(g==='tech')openLand('tech');else if(g==='biz')openLand('biz');else if(g==='army')openArmy('list');else guide(g)})}
function bindRankMode(){$('eaPanel').querySelectorAll('[data-rkm]').forEach(b=>b.onclick=()=>{if(EA.rankMode===b.dataset.rkm)return;H(5);EA.rankMode=b.dataset.rkm;openWorld('rank')})}
function guideH(){const G=[
  ['map','地図を拡大して見る','長押ししたまま指を動かすと、州名と視界を拡大して確認できます。指を離すとその州を開きます。','map'],
  ['flag','領土を広げる','ベージュの土地はとなりから「開拓」。赤いドクロは武装勢力：軍で倒すと土地と戦利品。CPUの都市国家は宣戦して占領。','s:claim'],
  ['gov','施設で国を育てる','州をタップ→施設。政府庁舎のレベルが全施設の上限。いまの工事枠は'+bslots()+'つ。残り1分で無料完成。','b:gov'],
  ['camp','部隊をつくる','陸軍訓練所→歩兵、兵器工場→砲兵、戦車工場→機甲…。お金・資源・人的資源（国民）を使う。','s:train'],
  ['sword','戦う','軍を選んで進軍。山や森は守備側が有利です。防衛HPのある州は戦闘に勝ち、HPを0にすると占領できます。','army'],
  ['star','指揮官','勲章やスカウト券でスカウト。軍に任命すると特別な力。戦うと育つ。','cmdr'],
  ['bell','国家の決断','世界では出来事が起きる。どう答えるかで国の運命が変わる（ベルのマーク）。','ev'],
  ['dip','外交と貿易','援助で関係を上げて、貿易協定・同盟。市場で資源を売り買い。','dip'],
  ['tech','研究','研究所を建てて、経済・軍事・行政を強化。','tech'],
  ['people','連合軍','仲間の工事を手伝い、号令で攻撃や守りを強化。連合軍のチャットから作戦を共有できます。','alli'],
  ['chat','チャット','全体・連合軍・個人から相手を選びます。個人チャットでは国名でもプレイヤー名でも検索できます。','chat'],
  ['pin','敵軍の視界','視界の外にいる敵軍は見えません。通常は隣の州まで、航空団を含む偵察部隊は2州先まで確認できます。','map'],
  ['biz','ビジネスの星と連携','元首報酬で円を受け取る。自分の会社を国営企業にするとGDPアップ。円→ドルの両替も。','biz'],
  ['cmd','命令する','「できること」で例を表示。「鉄鉱石を探して」「状況を教えて」など、文章で命令できます。','cmd']];
  return '<p style="font-size:12.5px;opacity:.85;margin:0 0 10px;line-height:1.7">カードをタップすると、その操作へ移動します。</p>'+listFindH('やりたいことを検索')+'<div class="ea-guide">'+G.filter(g=>g[3]!=='biz'||!isPlayerWorld()).map(g=>'<button class="ea-gc" data-gd="'+g[3]+'">'+ico(g[0],22)+'<b>'+g[1]+'</b><small>'+g[2]+'</small></button>').join('')+'</div><button type="button" onclick="window.amBug&&amBug(\'地球戦争\')" style="display:block;width:100%;margin-top:12px;padding:12px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:inherit;font:inherit;font-size:13px;font-weight:800;text-align:left">バグ・こまったことを相談する ›<small style="display:block;font-weight:500;opacity:.75;margin-top:3px">「勝ったのに占領できない」など。運営が読んで直します</small></button>'}
/* ---------- 国家の決断（世界の出来事） ---------- */
const EVBG=['linear-gradient(135deg,#5a2a1a,#1a0a08)','linear-gradient(135deg,#1a4a6a,#0a1a3a)','linear-gradient(135deg,#5a3a1a,#2a1a0a)','linear-gradient(135deg,#2a3a5a,#0a1428)','linear-gradient(135deg,#4a3a10,#141008)','linear-gradient(135deg,#4a1a1a,#140808)','linear-gradient(135deg,#1a3a5a,#081428)','linear-gradient(135deg,#1a4a3a,#08140f)','linear-gradient(135deg,#4a1a4a,#140814)'];
const EVI=['spark','chart','people','dip','mine','sword','tech','plus','star'];
function fxChips(fx){if(!fx)return '';const c=[];const ch=(t,g)=>c.push('<span class="ea-chip '+(g==null?'':g?'good':'bad')+'">'+t+'</span>');
  if(fx.m)ch((fx.m>0?'+':'')+fm(fx.m),fx.m>0);if(fx.stab)ch('安定度'+(fx.stab>0?'+':'')+fx.stab,fx.stab>0);if(fx.tax)ch('税率'+(fx.tax>0?'+':'')+fx.tax+'%',null);if(fx.mp)ch('人的資源'+(fx.mp>0?'+':'')+Math.round(fx.mp)+'千人',fx.mp>0);
  if(fx.res)for(const k in fx.res)ch(RESN[k]+(fx.res[k]>0?'+':'')+fx.res[k],fx.res[k]>0);if(fx.item){const it=fx.item;if(it.sp30)ch('30分短縮×'+it.sp30,true);if(it.sp60)ch('1時間短縮×'+it.sp60,true);if(it.sp5)ch('5分短縮×'+it.sp5,true)}
  if(fx.medal)ch('勲章+'+fx.medal,true);if(fx.op)ch('関係'+(fx.op>0?'+':'')+fx.op,fx.op>0);if(fx.gar)ch('守り+'+fx.gar,true);if(fx.unrest)ch('不満+'+fx.unrest,false);
  if(fx.gdpb)ch('GDP'+(fx.gdpb[0]>0?'+':'')+fx.gdpb[0]+'%（'+fx.gdpb[1]+'時間）',fx.gdpb[0]>0);if(fx.rebel)ch('武装勢力が育つかも',false);if(fx.ally)ch('同盟のチャンス',true);
  if(fx.chance)c.push('<span class="ea-chip gold">成功率'+Math.round(fx.chance.p*100)+'%</span>');
  return c.length?'<div class="ea-chips" style="margin:0">'+c.join('')+'</div>':'<div style="font-size:11px;opacity:.6">とくに変化なし</div>'}
function openEvents(){const E=(EA.me&&EA.me.events)||[];if(E.length)showEvent(E[0]);else openWorld('ev')}
function typewrite(el,txt){if(!el)return;if(atlasMotion.matches){el.textContent=txt;return}let i=0;el.textContent='';const t=setInterval(()=>{i+=2;el.textContent=txt.slice(0,i);if(i>=txt.length)clearInterval(t)},22);el.onclick=()=>{clearInterval(t);el.textContent=txt}}
function evImg(n){return IMG['ev'+n]?'<img src="'+IMG['ev'+n]+'" alt="">':'<div class="fb" style="background:'+EVBG[n]+'"><span style="opacity:.55;color:#fff">'+ico(EVI[n],72,1.2)+'</span></div>'}
function showEvent(ev){if(!ev)return;const scope=generation;const d=ev.data;const m=$('eaModal');SFX('open');
  m.innerHTML='<div class="ea-mc"><div class="ea-ev-img">'+evImg(d.img||0)+'<span class="tag">国家の決断</span></div><div class="ea-ev-b"><h4>'+esc2(d.t)+'</h4><p id="eaEvT"></p>'+
    d.ch.map((c,i)=>'<button class="ea-ch" data-ch="'+i+'" style="animation-delay:'+(.35+i*.12)+'s"><b>'+esc2(c.t)+'</b>'+fxChips(c.fx)+(c.fx&&c.fx.chance?'<div style="font-size:11px;opacity:.75;margin-top:4px">成功：'+esc2(c.fx.chance.ok.txt||'')+' ／ 失敗：'+esc2(c.fx.chance.ng.txt||'')+'</div>':'')+'</button>').join('')+
    '<div class="ea-row"><button class="ea-b" id="eaEvL">あとで決める</button>'+(d.p!=null?'<button class="ea-b" id="eaEvP">'+ico('pin',15)+'場所を見る</button>':'')+'</div></div></div>';
  m.classList.add('on');typewrite($('eaEvT'),d.d);
  $('eaEvL').onclick=closeModal;const pp=$('eaEvP');if(pp)pp.onclick=()=>{closeModal();const p=P[d.p];setMode('map');flyTo(p.lon,p.lat,3);selectProv(d.p)};
  m.querySelectorAll('[data-ch]').forEach(b=>b.onclick=async()=>{m.querySelectorAll('[data-ch]').forEach(x=>x.disabled=true);H([10,30,10]);const r=await rpc('geo_decide',{p_id:ev.id,p_ch:+b.dataset.ch});if(!b.isConnected||scope!==generation)return;if(!r||!r.ok){closeModal();return}
    const good=(r.fx&&((r.fx.m||0)>0||(r.fx.stab||0)>0||(r.fx.op||0)>0||r.fx.gdpb&&r.fx.gdpb[0]>0));good?SFX('win'):BL(300,.15,.04);
    m.innerHTML='<div class="ea-mc"><div class="ea-ev-b" style="text-align:center"><div style="font-size:11px;letter-spacing:.25em;opacity:.7">決断の結果</div><h4 style="margin:8px 0">'+esc2(d.ch[+b.dataset.ch].t)+'</h4>'+(r.res?'<p style="font-size:14.5px">'+esc2(r.res)+'</p>':'<p style="opacity:.8">国民はあなたの決断を見守っています。</p>')+'<div style="display:flex;justify-content:center">'+fxChips(r.fx)+'</div><div class="ea-row" style="margin-top:14px"><button class="ea-b pri big" id="eaEvOk">OK</button></div></div></div>';
    $('eaEvOk').onclick=async()=>{closeModal();await refreshAll();const E=(EA.me&&EA.me.events)||[];if(E.length&&scope===generation){const here=panelGuard();setTimeout(()=>{if(here()&&!m.classList.contains('on'))showEvent(E[0])},300)}}})}

/* ---------- 参謀の案内 ---------- */
function claimTarget(){const mk=myKey();let best=null,bs=-1;myLands().forEach(l=>P[l.id].nb.forEach(x=>{if(ownerOf(x)==='x'&&!EA.mil.get(x)&&!EA.claims.has(x)){const s=P[x].gdp/(1+Math.sqrt(P[x].area)/20);if(s>bs){bs=s;best=x}}}));return best}
function milTarget(){let best=null,bl=9;myLands().forEach(l=>P[l.id].nb.forEach(x=>{const lv=EA.mil.get(x);if(lv&&ownerOf(x)==='x'&&lv<bl){bl=lv;best=x}}));return best}
function cpuTarget(){let best=null,bg=1e18;myLands().forEach(l=>P[l.id].nb.forEach(x=>{const k=ownerOf(x);if(k.startsWith('c:')&&P[x].gdp<bg){bg=P[x].gdp;best=x}}));return best}
function guide(g){if(!alive())return startFound();if($('eaModal').classList.contains('on')&&g!=='s:decide'&&g!=='ev')closeModal();const N=EA.me.n;const cap=N.capital;
  const go=(id,tab,fac)=>{const p=P[id];setMode('map');flyTo(p.lon,p.lat,3.2);EA.hlFac=fac||null;EA.sel=id;EA.dirty=true;const here=panelGuard();setTimeout(()=>{if(here()&&EA.sel===id)selectProv(id,tab)},500)};
  if(g.startsWith('b:')){const k=g.slice(2);let id=cap;if(k==='mine'){const l=myLands().find(l=>(P[l.id].res||[]).slice(1).some(v=>v>0));if(l)id=l.id}if(k==='yard'){const l=myLands().find(l=>P[l.id].coast);if(l)id=l.id}
    if(k!=='gov'&&govLv()<(((EA.me.fdef||{})[k]||{}).g|0)){advSay(FACN[k]+'には政府庁舎Lv'+EA.me.fdef[k].g+'が必要です。まず首都の政府庁舎を強化しましょう');return go(cap,'fac','gov')}
    advSay(P[id].name+'の「施設」から'+FACN[k]+'を建てられます。光っているカードをタップ！');return go(id,'fac',k)}
  if(g==='s:train'||g.startsWith('u:')){const u=g.startsWith('u:')?g.slice(2):'inf';const l=myLands().find(l=>((l.b||{})[UFAC[u]]|0)>0);if(l){advSay(P[l.id].name+'の「生産」から'+UNITF[u]+'をつくりましょう');return go(l.id,'make')}advSay('まず'+FACN[UFAC[u]]+'を建てましょう');return go(cap,'fac',UFAC[u])}
  if(g==='s:claim'||g==='p'){const c=claimTarget();if(c!=null){advSay('ベージュの「'+P[c].name+'」はまだ誰の土地でもありません。「開拓する」をタップ！');return go(c)}const m=milTarget();if(m!=null){advSay('となりの空いた土地がありません。武装勢力を倒して広げましょう');return go(m)}return advSay('となりに空いた土地がありません。CPUの国を攻めるか、造船所をつくって海の向こうへ','warn')}
  if(g==='s:mil'){const m=milTarget();if(m!=null){advSay('赤いドクロの「'+P[m].name+'」に武装勢力がいます（Lv'+EA.mil.get(m)+'）。「軍を送って討伐する」で攻めこみましょう');return go(m)}return advSay('となりに武装勢力はいません。開拓で領土を広げると見つかるかもしれません')}
  if(g==='s:capture'){const t=cpuTarget();if(t!=null){advSay('となりの「'+keyName(ownerOf(t))+'」がいちばん小さい国です。守りより強い軍をつくって、宣戦→攻撃！');return go(t)}return advSay('となりにCPUの国がありません。領土を広げましょう')}
  if(g==='c'){openArmy('cmdr');return advSay('スカウト券か勲章10個で指揮官をスカウトできます')}
  if(g==='s:assign'||g==='cmdr'){openArmy('cmdr');return advSay('指揮官をタップして、任命する軍をえらびましょう')}
  if(g==='s:decide'||g==='ev')return openEvents();
  if(g.startsWith('t:')){openLand('tech');return advSay('研究所があれば、ここから研究できます')}
  if(g==='s:trade'){openLand('mkt');return advSay('「買う10」か「売る10」をタップしてみましょう')}
  if(g==='r'||g==='dip'){openDip();return advSay('となりの国をタップ→援助で関係を上げて、貿易協定を結びましょう')}
  if(g==='co'||g==='biz'){openLand('biz');return advSay('自分の会社をタップすると国営企業になります')}
  if(g==='army'){openArmy('list');return advSay('軍をタップ→「行き先をえらぶ」→地図で州をタップ。それだけで進軍します')}
  openLand('home')}
function xTile(img,ic,label,col){return '<div class="ea-xt"><span style="--c:'+col+'">'+(img&&IMG[img]?'<img src="'+IMG[img]+'" alt="">':ico(ic,26))+'</span><small>'+label+'</small></div>'}
/* このゲームってなに？（参謀が右下でしゃべる・いつでも「？」で見られる） */
function explain(){const nat=alive();
  const S=[['地球戦争ってなに？','<b>本物の地球</b>の上で、<b>自分だけの国</b>をつくって育てるゲームです。アツマルのみんなも<b>同じ地球</b>にいて、時間はリアルタイムで進みます。',[[null,'globe','本物の地図','#3f9bff'],[null,'people','みんな一緒','#21b07a'],[null,'flag','自分の国','#ffb833']]],
    ['目標は「世界一の国」','土地を広げて、お金をかせいで、軍を強くすると<b>総合戦力</b>（右上の数字）が上がります。総合戦力で<b>世界ランキング1位</b>をめざしましょう。',[[null,'up','広げる','#21b07a'],[null,'coin','かせぐ','#e0a020'],[null,'crown','1位へ','#ff6a5a']]],
    ['やることは、この3つだけ','<b>①広げる</b>　となりの空き地を「開拓」。ドクロ（武装勢力）は軍で倒すと土地になる<br><b>②育てる</b>　施設を建てて、そこで部隊をつくる<br><b>③たたかう・なかよく</b>　CPUの国を占領したり、ほかの人と同盟したり',[['u_mil','flag','①広げる','#21b07a'],['f_camp','camp','②育てる','#3f9bff'],['u_inf','sword','③たたかう','#ff6a5a']]],
    ['小さな州は長押しで','地図を<b>長押し</b>しながら指を動かすと、州名と視界を拡大できます。指を離すと、その州の情報を開きます。',[[null,'map','長押し','#3f9bff'],[null,'pin','指を離す','#21b07a']]],
    ['ビジネスの星ともつながる','国の元首は毎日<b>報酬（円）</b>を受け取って、ビジネスの星で使えます。自分の会社を<b>国営企業</b>にすると、国も会社も得をします。',[[null,'biz','ビジネスの星','#e0a020'],[null,'gift','毎日の報酬','#21b07a']]],
    nat?['迷ったら左下を見て','左下の<b>「次の一手」</b>が、いまやることです。タップすると、わたしが右下でやり方を案内します。この説明は「その他」の<b>？</b>ボタンでいつでも見られます。',[]]
       :['まずは建国しましょう','地図の<b>ベージュの土地</b>（まだ誰も治めていない土地）をえらぶと、そこがあなたの国の首都になります。あとは左下の<b>「次の一手」</b>どおりに進めればOK！',[]]];
  if(isPlayerWorld())S.splice(4,1);
  let i=0;const m=$('eaModal');const fin=()=>{try{localStorage.setItem('ea_explain','1');localStorage.setItem('ea_v2_intro','1')}catch(e){}closeModal();if(!alive())startFound();else{missionCard();const mm=EA.me&&EA.me.mission;if(mm)setTimeout(()=>advSay('いまやることは「'+mm.t+'」。左下のカードをタップしてください'),400)}};
  const draw=()=>{const s=S[i];m.classList.add('adv-scene');
    m.innerHTML='<div class="ea-adv big wide talk"><div class="ea-bub"><small>参謀 ミナト　'+(i+1)+'／'+S.length+'</small><h4>'+s[0]+'</h4>'+(s[2].length?'<div class="ea-xts">'+s[2].map(t=>xTile(t[0],t[1],t[2],t[3])).join('')+'</div>':'')+'<p>'+s[1]+'</p><div class="ea-dots">'+S.map((_,k)=>'<i class="'+(k===i?'on':'')+'"></i>').join('')+'</div><div class="ea-row">'+(i>0?'<button class="ea-b" id="eaXb">もどる</button>':'<button class="ea-b" id="eaXs">とばす</button>')+'<button class="ea-b pri big" id="eaIn">'+(i<S.length-1?'つぎへ':(nat?'わかった！':'建国する場所をえらぶ'))+'</button></div></div>'+advWho()+'</div>';m.classList.add('on');
    setTimeout(()=>{const x=m.querySelector('.ea-adv');if(x)x.classList.remove('talk')},1300);
    $('eaIn').onclick=()=>{H(6);BL(660+i*80,.08,.04);i++;if(i<S.length)draw();else fin()};const bk=$('eaXb');if(bk)bk.onclick=()=>{H(5);i--;draw()};const sk=$('eaXs');if(sk)sk.onclick=()=>{H(5);fin()}};draw()}
function intro(){let seen=false;try{seen=!!localStorage.getItem('ea_explain')}catch(e){}
  if(!seen)return explain();try{localStorage.setItem('ea_v2_intro','1')}catch(e){}const mm=EA.me&&EA.me.mission;advSay('建国おめでとうございます、閣下！'+(mm?'まずは「'+mm.t+'」から。左下のカードをタップしてください':''),null,6000)}

/* ---------- 命令（文章で国を動かす） ---------- */
EA.cmdLog=[];
const strip=s=>s.replace(/(特別自治道|特別自治市|特別市|広域市|直轄市|自治区|自治州|特別区|首都地区|連邦直轄領|行政区|地方|地域|地区|管区|準州|都|道|府|県|州|省|市|郡|国)$/,'');
function findNamed(t){let best=null,bl=0;const capP=alive()?P[EA.me.n.capital]:null;const near=id=>capP?legKm(capP.id,id):0;
  const tryName=(nm,res)=>{if(!nm||nm==='首都'||nm.length<2)return;if(t.includes(nm)&&(nm.length>bl||(nm.length===bl&&best&&near(res.prov)<near(best.prov)))){bl=nm.length;best=res}};
  P.forEach(p=>{tryName(p.name,{prov:p.id});tryName(strip(p.name),{prov:p.id})});
  Object.keys(EA.cpu).forEach(c=>{const x=EA.cpu[c];if(!x.alive)return;tryName(x.name,{prov:x.cap,key:'c:'+c});tryName(x.name.replace(/国$/,''),{prov:x.cap,key:'c:'+c})});
  (EA.world&&EA.world.nations||[]).forEach(n=>{tryName(n.full,{prov:n.capital,key:n.k});tryName(n.name,{prov:n.capital,key:n.k})});
  if(!best&&capP&&/首都(?:に|で|へ|の|$)/.test(t))return {prov:capP.id};
  return best}
const UNITW=[['歩兵','inf'],['砲兵','art'],['戦車','arm'],['機甲','arm'],['航空','air'],['戦闘機','air'],['艦隊','nav'],['軍艦','nav'],['船','nav']];
const FACW=[['政府庁舎','gov'],['庁舎','gov'],['訓練所','camp'],['兵器工場','arms'],['戦車工場','tank'],['空軍基地','airb'],['造船所','yard'],['研究所','lab'],['発電所','power'],['鉱山','mine'],['農場','farm'],['商業地区','ind'],['要塞','fort']];
const RESW=[['食料','food'],['エネルギー','energy'],['石油','energy'],['非鉄','metal'],['金属','metal'],['鉄','iron'],['レア','rare']];
const TECHW=[['経済','econ'],['陸軍','army'],['海空','navy'],['インフラ','infra'],['兵站','logi'],['行政','admin']];
const num=t=>{const m=t.match(/(\d+(?:\.\d+)?)\s*(兆|億|百万|万)?/);if(!m)return null;let v=+m[1];const u=m[2];return {v,u}};
function bestArmyFor(dest){const mk=myKey();const L=(EA.world.armies||[]).filter(a=>a.k===mk&&a.status==='idle');let best=null;L.forEach(a=>{const r=findPath(a,dest);if(!r)return;const sc=armyAtk(a,P[dest].terr,P[dest].coast)/(1+r.sec/120);if(!best||sc>best.sc)best={a,r,sc}});return best}
async function runRule(t,say,call){
  if(!alive()){say('まずは建国しましょう。地図でベージュの土地をタップしてください');return}
  const N=EA.me.n,st=EA.me.st||{};const nm=findNamed(t);
  if(/状況|報告|レポート|どう|いま/.test(t)&&!/開拓|攻|宣戦|つくる|作|建/.test(t)){const ws=Object.values(EA.rel||{}).filter(r=>r.war&&(r.a===myKey()||r.b===myKey())).length;const mm=EA.me.mission;say('ご報告します。国庫 '+fm(N.money)+'（毎時の収支 '+fm((st.inc_h||0)-(st.up_h||0))+'）、領土 '+st.prov+'州、総合戦力 '+(st.pw||0).toLocaleString()+'。人的資源 '+Math.floor(N.mp)+'千人。'+(ws?'戦争中の相手が'+ws+'つあります。':'いまは平和です。')+(mm?'次の一手は「'+mm.t+'」です。':''));return}
  if(/短縮|完成させ|仕上げ/.test(t)){let n=0;for(const x of timerList()){if(secLeft(x.d)<=60){const r=await call('geo_speed',{p_kind:x.kind,p_id:x.id,p_item:null},true);if(r&&r.ok)n++}}say(n?n+'件を完成させました！':'残り1分以内の工事や生産はありません');if(n){SFX('win');refreshAll()}return}
  if(/スカウト/.test(t)){closeModal();scout((N.items||{}).scout>0?'ticket':'medal');return}
  if(/報酬|給料/.test(t)){const r=await call('geo_pay',{},true);say(r&&r.ok?'元首報酬 '+fy(r.yen)+' をビジネスの星に送りました':(r&&r.msg)||'受け取れませんでした');if(r&&r.ok){SFX('win');refreshMe()}return}
  if(/税/.test(t)){const n=num(t);if(n&&(!Number.isInteger(n.v)||n.v>60||/-\s*\d/.test(t)))return say('税率は0〜60%の整数で指定してください。');if(!n){say('税率は何%にしますか？「税率を30%に」のように言ってください');return}const v=Math.max(0,Math.min(60,Math.round(n.v)));const r=await call('geo_set',{p:{tax:v}},true);say(r&&r.ok?'税率を'+v+'%にしました。'+(v>20?'20%をこえると安定度が下がりはじめます':'国民は喜んでいます'):'変えられませんでした');refreshMe();return}
  if(/研究(?!所)/.test(t)){const w=TECHW.find(x=>t.includes(x[0]));if(!w){say('どの研究ですか？ 経済・陸軍・海空・インフラ・兵站・行政 から選べます');return}const r=await call('geo_research',{p_k:w[1]},true);say(r&&r.ok?TECH[w[1]][0]+'の研究を始めました（'+ftime(r.secs)+'）':(r&&r.msg)||'研究できませんでした');refreshMe();return}
  if(/遷都|首都を移|首都に(?:する|して|変|移)/.test(t)){
    if(!nm||ownerOf(nm.prov)!==myKey())return say('どの州を首都にしますか？ 自分の州を指定してください');
    return ACT.capital({place:t},say,call)
  }
  const rw=RESW.find(x=>t.includes(x[0]));if(rw&&/買|売/.test(t)){const n=num(t);if(n&&(!Number.isSafeInteger(n.v)||n.v<1||n.v>500||n.u))return say('取引量は1〜500の整数で指定してください。');const q=Math.max(1,Math.min(500,Math.round(n?n.v:10)));const r=await call('geo_trade',{p_res:rw[1],p_qty:/売/.test(t)?-q:q},true);say(r&&r.ok?RESN[rw[1]]+'を'+q+(/売/.test(t)?'売りました':'買いました')+'（'+fm(r.amount)+'）':(r&&r.msg)||'取引できませんでした');refreshMe();return}
  const fw=FACW.find(x=>t.includes(x[0]));if(fw&&/建|強化|つく|作|上げ/.test(t)){let id=nm&&ownerOf(nm.prov)===myKey()?nm.prov:N.capital;const k=fw[1];if(nm&&ownerOf(nm.prov)!==myKey())return say('自分の州を指定してください');if(!nm&&!t.includes('首都')&&/[^に]+に/.test(t.split(fw[0])[0]))return say('建設先の名前が見つかりません。');if(!nm&&!t.includes('首都')){if(k==='mine'){const l=myLands().find(l=>(P[l.id].res||[]).slice(1).some(v=>v>0));if(l)id=l.id}if(k==='yard'){const l=myLands().find(l=>P[l.id].coast);if(l)id=l.id}if(k!=='gov'&&(EA.me.bq||[]).some(q=>q.prov===id)){const l=myLands().find(l=>!(EA.me.bq||[]).some(q=>q.prov===l.id)&&(k!=='yard'||P[l.id].coast));if(l)id=l.id}}
    const r=await call('geo_build',{p_prov:id,p_kind:k},true);say(r&&r.ok?P[id].name+'で'+FACN[k]+'の工事を始めました（Lv'+r.lv+'・'+ftime(r.secs)+'）':(r&&r.msg)||'建てられませんでした');if(r&&r.ok){SFX('open');refreshMe()}return}
  const uw=UNITW.find(x=>t.includes(x[0]));if(uw&&/つく|作|生産|訓練|集め|増や|\d/.test(t)&&!/攻|進/.test(t)){const u=uw[1];const n=num(t);if(n&&(!Number.isSafeInteger(n.v)||n.v<1||n.u))return say('数量は1以上の整数を指定してください。');if(!nm&&!t.includes('首都')&&/[^で]+で/.test(t.split(uw[0])[0]))return say('生産する州の名前が見つかりません。');const L=myLands().filter(l=>(!nm||nm.prov===l.id)&&(!t.includes('首都')||N.capital===l.id)&&((l.b||{})[UFAC[u]]|0)>0&&!(EA.me.tq||[]).some(q=>q.prov===l.id&&q.unit===u)).sort((a,b)=>((b.b||{})[UFAC[u]]|0)-((a.b||{})[UFAC[u]]|0));
    if(!L.length){say(((EA.me.tq||[]).some(q=>q.unit===u)?FACN[UFAC[u]]+'はいま生産中です。':UNITF[u]+'をつくるには'+FACN[UFAC[u]]+'が必要です。「'+FACN[UFAC[u]]+'を建てて」と命令してください'));return}
    const id=L[0].id;const vmax=5+5*facLv(id,UFAC[u]);const q=Math.max(1,Math.min(vmax,Math.round(n?n.v:5)));const r=await call('geo_train',{p_prov:id,p_unit:u,p_n:q},true);say(r&&r.ok?P[id].name+'で'+UNITF[u]+'×'+q+'の生産を始めました（'+ftime(r.secs)+'）':(r&&r.msg)||'つくれませんでした');if(r&&r.ok){SFX('open');refreshMe()}return}
  if(/宣戦/.test(t)){if(!nm||!nm.key&&ownerOf(nm.prov)==='x'){say('どの国に宣戦しますか？ 国の名前を入れてください（例：大阪国に宣戦布告）');return}const k=nm.key||ownerOf(nm.prov);if(k===myKey()){say('自分の国です');return}
    if(!await confirmEa(keyName(k)+'に宣戦布告','本当に宣戦しますか？','宣戦布告',true)){say('宣戦はやめました');return}const r=await call('geo_dip',{p_target:k,p_act:'war'},true);say(r&&r.ok?keyName(k)+'に宣戦布告しました。軍を送りましょう':(r&&r.msg)||'できませんでした');refreshWorld();return}
  const tw=[['同盟','ally'],['不可侵','nap'],['貿易','trade'],['講和','peace']].find(x=>t.includes(x[0]));if(tw){if(!nm){say('どの国とですか？');return}const k=nm.key||ownerOf(nm.prov);const r=await call('geo_dip',{p_target:k,p_act:tw[1]},true);say(r&&r.ok?(r.offer?'提案を送りました':keyName(k)+'と'+tw[0]+'が成立しました！'):(r&&r.msg)||'成立しませんでした');refreshAll();return}
  if(/援助/.test(t)){if(!nm){say('どの国に援助しますか？');return}const k=nm.key||ownerOf(nm.prov);const n=num(t);let v=n?n.v:500;if(n&&n.u==='億')v*=100;else if(n&&n.u==='兆')v*=1e6;else if(n&&n.u==='万')v/=100;
    v=Math.round(v);if(!Number.isSafeInteger(v)||v<1)return say('援助の金額は百万ドル以上にしてください');
    if(!await confirmEa('援助する',keyName(k)+'に'+alliMoney(v)+'を送ります。','送る'))return say('援助はやめました');
    const r=await call('geo_dip',{p_target:k,p_act:'aid',p_data:{money:Math.round(v)}},true);say(r&&r.ok?keyName(k)+'に'+fm(v)+'を援助しました'+(r.op!=null?'（関係 '+r.op+'）':''):(r&&r.msg)||'できませんでした');refreshMe();return}
  if(/開拓/.test(t)){if(!nm&&!/^(?:自動で|おまかせで|次を|となりを|隣を|1か所)?開拓/.test(t))return say('開拓先の名前が見つかりません。');const id=nm?nm.prov:claimTarget();if(id==null){say('開拓できる土地が見つかりません');return}const r=await call('geo_claim',{p_prov:id},true);say(r&&r.ok?P[id].name+'に開拓団を送りました（'+fm(r.cost)+'・'+ftime(r.secs)+'）':(r&&r.msg)||'開拓できませんでした');if(r&&r.ok){SFX('open');refreshAll()}return}
  if(/攻|討伐|進|向か|送|移動|行け|占領/.test(t)){let dest=nm?nm.prov:(/討伐|武装/.test(t)?milTarget():null);if(dest==null){say('どこへ向かいますか？ 州や国の名前を入れてください（例：奈良県を討伐、大阪国に攻めこめ）');return}
    if(nm&&nm.key&&nm.key!=='x'){/* 国の名前なら首都をめざす */}
    const k=ownerOf(dest);const mk=myKey();if(k!=='x'&&k!==mk&&!isAlly(mk,k)&&!isWar(mk,k)&&!allyFight(dest,mk)){if(!await confirmEa(keyName(k)+'に宣戦布告','攻めこむには宣戦布告が必要です','宣戦布告',true)){say('進軍はやめました');return}const r0=await call('geo_dip',{p_target:k,p_act:'war'},true);if(!r0||!r0.ok){say((r0&&r0.msg)||'宣戦できませんでした');return}await refreshWorld()}
    const am=t.match(/第(\d+)軍/);let pick=null;if(am){const a=(EA.world.armies||[]).find(x=>x.k===mk&&x.status==='idle'&&x.name==='第'+am[1]+'軍');if(a){const r=findPath(a,dest);if(r)pick={a,r}}}if(!pick&&!am)pick=bestArmyFor(dest);
    if(!pick){say('送れる軍がありません。道がつながっていないか、軍がいません');return}const r=await call('geo_move',{p_army:pick.a.id,p_path:pick.r.path},true);
    say(r&&r.ok?pick.a.name+'（'+unitStr(pick.a.units)+'）を'+P[dest].name+'へ向かわせました。到着まで約'+ftime(pick.r.sec)+'。'+(EA.mil.get(dest)||isWar(mk,ownerOf(dest))?'到着したら戦闘です':''):(r&&r.msg)||'動かせませんでした');if(r&&r.ok){SFX('open');refreshWorld()}return}
  say('すみません、その命令はまだわかりません。「できること」とたずねると、使える命令の一覧を出します')}
function cmdSugg(){const s=['状況を教えて','できること'];if(!alive())return s;const c=claimTarget();if(c!=null)s.push(strip(P[c].name)+'を開拓');const m=milTarget();if(m!=null)s.push(strip(P[m].name)+'を討伐');
  if(maxFac('camp'))s.push('歩兵を10つくる');else s.push('訓練所を建てて');if(govLv()<3)s.push('政府庁舎を強化');const t=cpuTarget();if(t!=null)s.push(keyName(ownerOf(t))+'に宣戦布告');s.push('税率を20%に','スカウト','残り1分の工事を完成させて');return s}
function drawCmd(){const log=$('eaCmdLog');if(!log)return;log.innerHTML=EA.cmdLog.slice(-14).map(x=>x.q?'<div class="q">'+esc2(x.q)+'</div>':'<div class="a'+(x.think?' think':'')+'">'+advImg()+'<div>'+esc2(x.a)+'</div></div>').join('');log.scrollTop=log.scrollHeight}
function openCmd(){navOn('cmd');if(!EA.cmdLog.length)EA.cmdLog.push({a:'閣下、ご命令を。下の例をタップして入力し、内容を確認してから送信してください。'});
  panel('cmd','<div class="ea-ph"><span class="ea-ui" style="color:#ff8a6a">'+ico('cmd')+'</span><h3>参謀ミナト<small class="ea-aist">ことばで命令できます</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div><div class="ea-cmdlog" id="eaCmdLog" role="log" aria-live="polite" style="overflow-wrap:anywhere"></div><div class="ea-sugg">'+cmdSugg().map(s=>'<button class="ea-chip" style="min-height:40px" data-sg="'+esc2(s)+'">'+esc2(s)+'</button>').join('')+'</div><div class="ea-row" style="flex-wrap:nowrap"><input class="ea-in" id="eaCmdIn" aria-label="参謀への命令" style="min-width:0;height:44px" placeholder="例：全軍で奈良県を攻撃して" enterkeyhint="send"><button class="ea-b pri" id="eaCmdGo" aria-label="命令を送信" style="height:44px;min-width:44px">'+ico('send')+'</button></div>',true);
  drawCmd();cmdHead();
  const input=$('eaCmdIn'),send=$('eaCmdGo');send.disabled=!!cmdPending?.active();
  const go=()=>{const t=input.value.trim();if(!t||send.disabled)return;input.value='';H(6);runCmd(t)};
  send.onclick=go;
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){e.preventDefault();if(!e.repeat)go()}};
  $('eaPanel').querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>{H(5);input.value=b.dataset.sg;input.focus()})}

/* ===== 参謀ミナト v2：命令の実行（AI ＋ ことばのルール） ===== */
const SCRN={facilities:()=>openLand('build'),research:()=>openLand('tech'),market:()=>openLand('mkt'),biz:()=>openLand('biz'),policy:()=>openLand('set'),overview:()=>openLand('home'),army:()=>openArmy('list'),march:()=>openArmy('mv'),cmdr:()=>openArmy('cmdr'),capt:()=>openArmy('capt'),reports:()=>openArmy('rep'),make:()=>openArmy('make'),diplomacy:()=>openDip(),alliance:()=>openAlli('home'),world:()=>openWorld('news'),wars:()=>openWorld('war'),rank:()=>openWorld('rank'),events:()=>openWorld('ev'),chat:()=>openChat('all')};
const SCRW=[['チャット','chat'],['施設','facilities'],['研究','research'],['市場','market'],['ビジネス','biz'],['政策','policy'],['概要','overview'],['行軍','march'],['指揮官','cmdr'],['隊長','capt'],['レポート','reports'],['生産','make'],['外交','diplomacy'],['連合軍','alliance'],['ニュース','world'],['戦争','wars'],['ランキング','rank'],['決断','events'],['イベント','events'],['軍','army']];
const UNITK={inf:'歩兵',art:'砲兵',arm:'戦車',air:'航空',nav:'艦隊'};
const myArm=()=>(EA.world&&EA.world.armies||[]).filter(a=>a.k===myKey());
const warsOf=()=>Object.values(EA.rel||{}).filter(r=>r.war&&(r.a===myKey()||r.b===myKey())).map(r=>r.a===myKey()?r.b:r.a);
function placeOf(name,own){if(!name)return null;if(name==='首都'||name==='自国の首都')return {prov:EA.me.n.capital};const nm=findNamed(String(name));if(!nm)return null;if(own&&ownerOf(nm.prov)!==myKey())return null;return nm}
function nationOf(name){const nm=name&&findNamed(String(name));if(!nm)return null;const k=nm.key||ownerOf(nm.prov);return k&&k!=='x'&&k!==myKey()?k:null}
function provFor(k,nm){const N=EA.me.n;if(nm&&ownerOf(nm.prov)===myKey())return nm.prov;if(k==='gov')return N.capital;const busy=new Set((EA.me.bq||[]).map(q=>q.prov));
  const ok=l=>(k!=='yard'||P[l.id].coast)&&(k!=='mine'||(P[l.id].res||[]).slice(1).some(v=>v>0));const L=myLands().filter(ok);if(!L.length)return N.capital;
  L.sort((a,b)=>(busy.has(a.id)-busy.has(b.id))||(((a.b||{})[k]|0)-((b.b||{})[k]|0))||(P[b.id].gdp-P[a.id].gdp));return L[0].id}
function aiCtx(){const m=EA.me,N=m.n,st=m.st||{};const A=myArm();const fc={};myLands().forEach(l=>{for(const k in (l.b||{})){const v=l.b[k]|0;if(!v)continue;const c=fc[k]||(fc[k]={n:0,max:0});c.n++;c.max=Math.max(c.max,v)}});
  return {国名:N.full_name||N.name,政体:N.gov,首都:P[N.capital]&&P[N.capital].name,政府庁舎Lv:govLv(),州の数:st.prov,国庫:fm(N.money),税収毎時:fm(st.inc_h||0),維持費毎時:fm(st.up_h||0),収支毎時:fm((st.inc_h||0)-(st.up_h||0)),税率:N.tax,安定度:Math.round(N.stab),人的資源千人:Math.floor(N.mp),
    資源:Object.fromEntries(Object.entries(N.res||{}).map(([k,v])=>[RESN[k]||k,Math.round(v*10)/10])),工事:(m.bq||[]).map(q=>P[q.prov].name+'・'+FACN[q.k]+'Lv'+q.lvl),工事枠:bslots(),予約:(m.bplan||[]).length,
    生産中:(m.tq||[]).map(q=>P[q.prov].name+'・'+UNITF[q.unit]+'×'+q.n),施設:Object.fromEntries(Object.entries(fc).map(([k,c])=>[FACN[k],c.n+'州・最高Lv'+c.max])),
    軍:A.slice(0,12).map(a=>({名前:a.name,場所:P[a.prov]&&P[a.prov].name,部隊:unitStr(a.units),状態:a.status==='move'?'行軍中':a.status==='rally'?'出発待ち':a.status==='battle'?'戦闘中':a.status==='train'?'訓練中':'待機',体力:Math.round((a.hp||0)*100)+'%'})),
    戦争中:warsOf().map(keyName),おすすめ開拓:(c=>c!=null?P[c].name:null)(claimTarget()),おすすめ討伐:(c=>c!=null?P[c].name:null)(milTarget()),研究中:m.research||null,チケット:N.items||{}}}

const ACT={
  async status(o,say,call){const m=EA.me,N=m.n,st=m.st||{};const A=myArm();const c=s=>A.filter(a=>a.status===s).length;const ws=warsOf();
    say('国庫 '+fm(N.money)+'（毎時の収支 '+fm((st.inc_h||0)-(st.up_h||0))+'）、'+st.prov+'州、安定度 '+Math.round(N.stab)+(N.tax==null?'':'、税率 '+N.tax+'%')+'。軍は待機'+c('idle')+'・行軍'+(c('move')+c('rally'))+'・戦闘'+c('battle')+'。工事 '+(m.bq||[]).length+'/'+bslots()+(m.bplan&&m.bplan.length?'（予約'+m.bplan.length+'件）':'')+'。'+(ws.length?'戦争中：'+ws.map(keyName).join('、'):'いまは平和です')+'。')},
  async build(o,say,call){const k=o.fac;if(!FACN[k])return say('どの施設ですか？');const id=provFor(k,placeOf(o.place));const lv=facLv(id,k);
    let r=await call('geo_build',{p_prov:id,p_kind:k},true);
    if(r&&r.ok){say(P[id].name+'で'+FACN[k]+'の工事を始めました（Lv'+r.lv+'・'+ftime(r.secs)+'）');SFX('open');return}
    if(r&&(r.need==='slot'||/工事中/.test(r.msg||''))){r=await call(lv>0?'geo_bulk_build2':'geo_bulk_build3',{p_kind:k,p_provs:[id]},true);if(r&&(r.ok||r.reserved||r.started||r.n)){say(P[id].name+'の'+FACN[k]+'を予約しました。工事枠があくと自動で始まります');return}}
    say((r&&r.msg)||'建てられませんでした')},
  async bulk_build(o,say,call){const k=o.fac;if(!FACN[k])return say('どの施設ですか？');const L=myLands();const has=L.filter(l=>{const v=(l.b||{})[k]|0;return v>=1&&v<10}),none=L.filter(l=>!((l.b||{})[k]|0)&&(k!=='yard'||P[l.id].coast)&&(k!=='mine'||(P[l.id].res||[]).slice(1).some(v=>v>0))&&k!=='gov');
    const mode=o.mode==='new'||o.mode==='up'?o.mode:(none.length?'new':'up');
    if(mode==='new'){if(!none.length)return say(FACN[k]+'がない州はありません');const r=await call('geo_bulk_build3',{p_kind:k,p_provs:none.map(l=>l.id)},true);say(r&&r.ok?FACN[k]+'を'+(r.n??none.length)+'か所に建てる予約をしました'+(r.skipped?'（'+r.skipped+'か所は条件が合わず対象外）':'')+'。工事枠があくたびに始まります':(r&&r.msg)||'建てられませんでした')}
    else{if(!has.length)return say(FACN[k]+'を持っている州がありません');const r=await call('geo_bulk_build2',{p_kind:k,p_provs:has.map(l=>l.id)},true);say(r&&(r.started||r.reserved)?FACN[k]+'：'+(r.started?r.started+'か所で工事開始':'')+(r.reserved?(r.started?'・':'')+r.reserved+'か所を予約':''):(r&&r.msg)||'強化できませんでした')}},
  async plan(o,say,call){const nm=placeOf(o.place,true);const id=nm?nm.prov:EA.me.n.capital;const lv=Math.max(1,Math.min(10,Math.round(+o.level||2)));const kinds=FAC.filter(k=>k!=='gov'||id===EA.me.n.capital);
    const r=await call('geo_prov_plan',{p_prov:id,p_level:lv,p_kinds:kinds},true);say(r&&r.ok?(r.ups?P[id].name+'の施設をLv'+lv+'まで整備します（工事'+r.ups+'回・約'+fm(r.est)+'）。工事枠があくたびに進みます':P[id].name+'はもうLv'+lv+'までそろっています（または条件が合いません）'):(r&&r.msg)||'整備できませんでした')},
  async train(o,say,call){const u=o.unit;if(!UFAC[u])return say('どの部隊ですか？');const nm=placeOf(o.place,true);let L=myLands().filter(l=>((l.b||{})[UFAC[u]]|0)>0&&!(EA.me.tq||[]).some(q=>q.prov===l.id&&q.unit===u));
    if(nm)L=L.filter(l=>l.id===nm.prov);L.sort((a,b)=>(nm&&b.id===nm.prov)-(nm&&a.id===nm.prov)||facLv(b.id,UFAC[u])-facLv(a.id,UFAC[u]));
    if(!L.length)return say(((EA.me.tq||[]).some(q=>q.unit===u)?FACN[UFAC[u]]+'はいま生産中です':UNITF[u]+'をつくるには'+FACN[UFAC[u]]+'が必要です'));
    const id=L[0].id;const vmax=5+5*facLv(id,UFAC[u]);const q=Math.max(1,Math.min(vmax,Math.round(+o.n||vmax)));const r=await call('geo_train',{p_prov:id,p_unit:u,p_n:q},true);say(r&&r.ok?P[id].name+'で'+UNITF[u]+'×'+q+'の生産を始めました（'+ftime(r.secs)+'）':(r&&r.msg)||'つくれませんでした');if(r&&r.ok)SFX('open')},
  async bulk_train(o,say,call){const u=o.unit;if(!UFAC[u])return say('どの部隊ですか？');const fac=UFAC[u];const busy=new Set((EA.me.tq||[]).filter(q=>q.fac===fac).map(q=>q.prov));const plan={};
    myLands().forEach(l=>{const lv=(l.b||{})[fac]|0;if(lv<1||busy.has(l.id))return;const mx=5+5*lv;plan[l.id]=Math.min(mx,Math.max(1,Math.round(+o.n||mx)))});
    if(!Object.keys(plan).length)return say(FACN[fac]+'が空いている州がありません');const r=await call('geo_bulk_train2',{p_unit:u,p_plan:plan},true);say(r&&r.started?UNITF[u]+'：'+r.started+'か所で合計'+r.units+'部隊の生産を始めました（'+fm(r.cost)+'）':(r&&r.msg)||'生産できませんでした');if(r&&r.started)SFX('open')},
  async attack(o,say,call){const nm=placeOf(o.place)||(o.place?null:(()=>{const m=milTarget();return m!=null?{prov:m}:null})());if(!nm)return say('どこを攻めますか？ 州や国の名前を教えてください');let dest=nm.prov;const mk=myKey();
    if(nm.key&&nm.key!=='x'&&nm.key!==mk){/* 国名なら首都 */}
    const k=ownerOf(dest);if(k===mk)return say('自分の州です。集める場合は「'+P[dest].name+'に集結」と入力してください');
    if(k!=='x'&&!isAlly(mk,k)&&!isWar(mk,k)&&!allyFight(dest,mk)){if(!await confirmEa(keyName(k)+'に宣戦布告','攻めこむには宣戦布告が必要です。宣戦しますか？','宣戦布告',true))return say('進軍はやめました');const r0=await call('geo_dip',{p_target:k,p_act:'war'},true);if(!r0||!r0.ok)return say((r0&&r0.msg)||'宣戦できませんでした');await refreshWorld()}
    let L=myArm().filter(a=>a.status==='idle');if(o.armies&&o.armies.length){const names=o.armies.map(String);L=L.filter(a=>names.includes(a.name));if(names.some(n=>!L.some(a=>a.name===n)))return say('指定した軍が見つからないか、待機中ではありません')}
    let rows=L.map(a=>({a,r:findPath(a,dest)})).filter(x=>x.r);if(!rows.length)return say('送れる待機中の軍がありません（道がない・軍がいない）');
    if(!o.all&&!(o.armies&&o.armies.length)){const b=bestArmyFor(dest);rows=b?[{a:b.a,r:b.r}]:rows.slice(0,1)}
    if(rows.length===1){const x=rows[0];const r=await call('geo_move',{p_army:x.a.id,p_path:x.r.path},true);say(r&&r.ok?x.a.name+'（'+unitStr(x.a.units)+'）を'+P[dest].name+'へ。到着まで約'+ftime(x.r.sec):(r&&r.msg)||'動かせませんでした');if(r&&r.ok)SFX('open');return}
    const r=await call('geo_move_group',{p_dest:dest,p_moves:rows.map(x=>({a:x.a.id,path:x.r.path}))},true);const mx=Math.max(...rows.map(x=>x.r.sec));
    say(r&&r.ok?(r.n||rows.length)+'軍で'+P[dest].name+'を同時攻撃！ 全軍そろって約'+ftime(mx)+'後に到着します':(r&&r.msg)||'動かせませんでした');if(r&&r.ok)SFX('open')},
  async gather(o,say,call){const nm=placeOf(o.place,true);if(!nm)return say('集結先は自分の州を指定してください');const dest=nm.prov;let n=0,ng=0;for(const a of myArm().filter(a=>a.status==='idle'&&a.prov!==dest)){const r0=findPath(a,dest);if(!r0){ng++;continue}const r=await call('geo_move',{p_army:a.id,p_path:r0.path},true);if(r&&r.ok)n++;else ng++}
    say(n?n+'つの軍が'+P[dest].name+'へ向かいました'+(ng?'（'+ng+'つは道がなく行けません）':''):'集められる待機中の軍がありません')},
  async heal(o,say,call){const L=myArm().filter(a=>a.hp<0.999&&a.status!=='battle');if(!L.length)return say('体力が減っている軍はありません');const cost=L.reduce((s,a)=>s+healCost(a),0);
    if(!await confirmEa('軍をまとめて回復',L.length+'つの軍を全回復します（約'+fm(cost)+'）','回復する'))return say('回復はやめました');let n=0;for(const a of L){const r=await call('geo_army_heal',{p_a:a.id},true);if(r&&r.ok)n++}say(n+'つの軍を回復しました');if(n)SFX('win')},
  async tax(o,say,call){const v=Math.max(0,Math.min(60,Math.round(+o.n)));if(isNaN(v))return say('税率は何%にしますか？');const r=await call('geo_set',{p:{tax:v}},true);say(r&&r.ok?'税率を'+v+'%にしました'+(v>20?'。20%をこえると安定度が下がりはじめます':''):'変えられませんでした')},
  async research(o,say,call){const k=o.mode||o.act;if(!TECH[k])return say('どの研究ですか？ 経済・陸軍・海空・インフラ・兵站・行政');const r=await call('geo_research',{p_k:k},true);say(r&&r.ok?TECH[k][0]+'の研究を始めました（'+ftime(r.secs)+'）':(r&&r.msg)||'研究できませんでした')},
  async trade(o,say,call){const k=o.res;if(!RESN[k])return say('どの資源ですか？');const q=Math.max(1,Math.min(500,Math.round(+o.n||10)));const sell=o.mode==='sell';const r=await call('geo_trade',{p_res:k,p_qty:sell?-q:q},true);say(r&&r.ok?RESN[k]+'を'+q+(sell?'売りました':'買いました')+'（'+fm(r.amount)+'）':(r&&r.msg)||'取引できませんでした')},
  async war(o,say,call){const k=nationOf(o.nation||o.place);if(!k)return say('どの国ですか？');if(!await confirmEa(keyName(k)+'に宣戦布告','本当に宣戦しますか？','宣戦布告',true))return say('宣戦はやめました');const r=await call('geo_dip',{p_target:k,p_act:'war'},true);say(r&&r.ok?keyName(k)+'に宣戦布告しました':(r&&r.msg)||'できませんでした')},
  async dip(o,say,call){const k=nationOf(o.nation||o.place);if(!k)return say('どの国とですか？');const act=['ally','nap','trade','peace','aid'].includes(o.act)?o.act:'nap';const NM={ally:'同盟',nap:'不可侵条約',trade:'貿易協定',peace:'講和',aid:'援助'};
    const r=await call('geo_dip',act==='aid'?{p_target:k,p_act:'aid',p_data:{money:Math.max(1,Math.round(+o.n||500))}}:{p_target:k,p_act:act},true);say(r&&r.ok?(act==='aid'?keyName(k)+'に'+fm(+o.n||500)+'を援助しました':r.offer?keyName(k)+'に'+NM[act]+'を提案しました':keyName(k)+'と'+NM[act]+'が成立しました！'):(r&&r.msg)||'成立しませんでした')},
  async cancel(o,say,call){const k=nationOf(o.nation||o.place);if(!k)return say('どの国との条約ですか？');const act=['ally','nap','trade'].includes(o.act)?o.act:'nap';const NM={ally:'同盟',nap:'不可侵条約',trade:'貿易協定'};
    if(!await confirmEa(NM[act]+'を解消',keyName(k)+'との'+NM[act]+'を解消します'+(act==='nap'?'（安定度 −10）':''),'解消する',true))return say('解消はやめました');const r=await call('geo_dip',{p_target:k,p_act:'cancel_'+act},true);say(r&&r.ok?keyName(k)+'との'+NM[act]+'を解消しました':(r&&r.msg)||'できませんでした')},
  async claim(o,say,call){const nm=placeOf(o.place);const id=nm?nm.prov:claimTarget();if(id==null)return say('開拓できる土地が見つかりません');const r=await call('geo_claim',{p_prov:id},true);say(r&&r.ok?P[id].name+'に開拓団を送りました（'+fm(r.cost)+'・'+ftime(r.secs)+'）':(r&&r.msg)||'開拓できませんでした')},
  async auto_claim(o,say,call){const n=Math.max(1,Math.min(5,Math.round(+o.n||3)));const got=[];let msg='';for(let i=0;i<n;i++){const id=claimTarget();if(id==null)break;const r=await call('geo_claim',{p_prov:id},true);if(!r||!r.ok){msg=(r&&r.msg)||'';break}got.push(P[id].name);EA.claims.set(id,[id,myKey()]);}
    say(got.length?got.length+'か所に開拓団を送りました：'+got.join('、')+(msg?'（'+msg+'）':''):msg||'開拓できる土地が見つかりません');refreshWorld()},
  async capital(o,say,call){const nm=placeOf(o.place,true);if(!nm)return say('どの州を首都にしますか？（自分の州）');if(!await confirmEa('首都を移す',P[nm.prov].name+'を首都にします（安定度 −5）','移す'))return say('やめました');const r=await call('geo_set',{p:{capital:nm.prov}},true);say(r&&r.ok?P[nm.prov].name+'を首都にしました':(r&&r.msg)||'できませんでした')},
  async open(o,say,call){const f=SCRN[o.screen];if(!Object.hasOwn(SCRN,o.screen)||!f)return say('その画面はわかりません');f();return 'opened'},
  async scout(o,say,call){scout((EA.me.n.items||{}).scout>0?'ticket':'medal');return 'opened'},
  async gacha(o,say,call){const n=+o.n===100?100:+o.n===10?10:1;const have=(EA.me.n.items||{}).capt|0;if(have<n)return say('隊長チケットが足りません（'+have+'枚）。戦闘に勝つと1枚もらえます');await captPull(n);return 'opened'},
  async speed(o,say,call){let n=0;for(const x of timerList()){if(secLeft(x.d)<=60){const r=await call('geo_speed',{p_kind:x.kind,p_id:x.id,p_item:null},true);if(r&&r.ok)n++}}say(n?n+'件を完成させました！':'残り1分以内の工事や生産はありません');if(n)SFX('win')},
  async pay(o,say,call){const r=await call('geo_pay',{},true);say(r&&r.ok?'元首報酬 '+fy(r.yen)+' をビジネスの星に送りました':(r&&r.msg)||'受け取れませんでした')},
};
const HELP='できること（文章でOK）：\n・「状況は？」「戦争してる国は？」\n・「首都に訓練所を建てて」「農場を全部の州に建てて」「訓練所をまとめて強化」\n・「京都府を全部Lv3に整備」\n・「歩兵を10つくる」「全部の訓練所で歩兵をつくって」\n・「全軍で奈良県を攻撃」「軍を東京都に集めて」「軍を回復」\n・「税率20%」「経済の研究」「鉄を20買う」\n・「大阪国と同盟」「〇〇国との不可侵を解消」\n・「3か所開拓して」「市場を開いて」「隊長ガチャ10連」\n・「鉄鉱石がある州をさがして」';

// ことばのルール（AIが使えないとき・使い切ったとき）
function ruleParse(t){const nm=findNamed(t);const fw=FACW.find(x=>t.includes(x[0]));const uw=UNITW.find(x=>t.includes(x[0]));const n=num(t);const all=/全部|全て|すべて|まとめて|一括|全軍|ぜんぶ|みんな/.test(t);
  if(/できること|ヘルプ|使い方|何ができ|なにができ/.test(t))return [{t:'help'}];
  if(/開いて|見せて|ひらいて|画面/.test(t)){const s=SCRW.find(x=>t.includes(x[0]));if(s)return [{t:'open',screen:s[1]}]}
  {const rw=RESW.find(x=>t.includes(x[0]));if(rw&&/どこ|さがし|探し|ある州|ある場所|とれる/.test(t))return [{t:'find_res',res:rw[1]}];if(/非金属/.test(t)&&/どこ|さがし|探し/.test(t))return [{t:'find_res',res:'metal'}]}
  if(/回復|治療|なおして|治して/.test(t))return [{t:'heal'}];
  if(/解消|破棄|やめる|打ち切/.test(t)&&/同盟|不可侵|貿易/.test(t))return [{t:'cancel',nation:t,act:/同盟/.test(t)?'ally':/貿易/.test(t)?'trade':'nap'}];
  if(/ガチャ/.test(t))return [{t:'gacha',n:n?n.v:1}];
  if(/整備|そろえ|揃え/.test(t)||(/Lv|レベル/i.test(t)&&nm&&!fw)){const m=t.match(/(?:Lv|レベル)\s*(\d+)/i)||t.match(/(\d+)/);return [{t:'plan',place:nm?t:null,level:m?+m[1]:2}]}
  if(uw&&all&&/つく|作|生産|訓練/.test(t))return [{t:'bulk_train',unit:uw[1],n:n?n.v:null}];
  if(/状況|報告/.test(t)&&!/開拓|攻|宣戦|つく|作|建/.test(t))return [{t:'status'}];
  if(fw&&all&&/建|つく|作/.test(t)&&!/強化|上げ/.test(t))return [{t:'bulk_build',fac:fw[1],mode:'new'}];
  if(fw&&all&&/強化|上げ|レベル/.test(t))return [{t:'bulk_build',fac:fw[1],mode:'up'}];
  if(uw&&all&&/つく|作|生産|訓練/.test(t))return [{t:'bulk_train',unit:uw[1],n:n?n.v:null}];
  if(/開拓/.test(t)&&!nm&&n&&n.v>1)return [{t:'auto_claim',n:n.v}];
  if(/集め|集合|集結/.test(t)&&nm)return [{t:'gather',place:t}];
  if(/攻|討伐|占領|進軍|向か/.test(t)&&all)return nm||/武装|討伐/.test(t)?[{t:'attack',place:nm?t:null,all:true}]:[{t:'say',x:'攻撃する州や国の名前を指定してください。'}];
  if(/安定度/.test(t)&&/\?|？|は$|いくつ|どう/.test(t))return [{t:'say',x:'いまの安定度は'+Math.round(EA.me.n.stab)+'です。税率が20%をこえる・戦争中・政体などで下がり、低いほど税収が減ります（100で満額、0で半分）'}];
  if(/戦争/.test(t)&&/どこ|国は|相手|\?|？/.test(t)){const w=warsOf();return [{t:'say',x:w.length?'戦争中の相手：'+w.map(keyName).join('、'):'いまはどの国とも戦争していません'}]}
  return null}

async function aiAsk(t){const scope=generation;if(isPlayerWorld())return null;if(EA.aiOff&&Date.now()<EA.aiOff)return null;try{const hist=EA.cmdLog.slice(-8,-1).map(x=>x.q?{q:x.q}:{a:x.a});
    const {data,error}=await sb.functions.invoke('minato',{body:{text:t,ctx:aiCtx(),hist}});if(scope!==generation||error||!data)return null;
    if(data.nokey){EA.aiOff=Date.now()+30*60e3;EA.aiState='nokey';return null}if(data.quota){EA.aiOff=Date.now()+(data.quota==='user'?6*3600e3:30*60e3);EA.aiState='quota';return {quota:data.quota}}
    if(!data.ok)return null;EA.aiState='on';EA.aiLeft=data.left;return data}catch(e){return null}}

// 世代、国、画面が変わった時点で、まとめて実行中の後続の操作も止める。
let cmdPending=null;
function cmdProblem(a){
  if(a.t==='plan'&&a.level!=null&&(!Number.isInteger(+a.level)||+a.level<1||+a.level>10))return '整備するレベルは1〜10で指定してください。';
  if(a.t==='auto_claim'&&a.n>5)return '一度に開拓できるのは5か所までです。';
  if(a.t==='trade'&&a.n>500)return '一度に取引できるのは500までです。';
  if((['train','bulk_train','trade','gacha','auto_claim'].includes(a.t)||a.t==='dip'&&a.act==='aid')&&
    a.n!=null&&(!Number.isSafeInteger(+a.n)||+a.n<1))return '数量は1以上の整数で指定してください。';
  if(a.t==='gacha'&&a.n!=null&&![1,10,100].includes(+a.n))return '隊長ガチャは1回・10回・100回から選べます。';
  if(a.t==='tax'&&(a.n==null||!Number.isInteger(+a.n)||+a.n<0||+a.n>60))return '税率は0〜60%の整数で指定してください。';
  if(a.t==='trade'&&!['buy','sell'].includes(a.mode))return '買うか売るかを指定してください。';
  if(a.t==='dip'&&!['ally','nap','trade','peace','aid'].includes(a.act))return 'どの外交を行うか指定してください。';
  if(a.place&&['build','train','plan'].includes(a.t)&&!placeOf(a.place,true))return '指定した州が見つかりません。自分の州の名前を確認してください。';
  if(a.place&&a.t==='claim'&&!placeOf(a.place))return '開拓先の州が見つかりません。';
}
function cmdSummary(a){
  const names={build:'建設',bulk_build:'一括建設',plan:'施設の整備',train:'生産',bulk_train:'一括生産',attack:'進軍',gather:'集結',heal:'回復',tax:'税率の変更',research:'研究',trade:a.mode==='sell'?'売却':'購入',war:'宣戦布告',dip:'外交',cancel:'条約の解消',claim:'開拓',auto_claim:'まとめて開拓',capital:'遷都',scout:'指揮官のスカウト',gacha:'隊長ガチャ',speed:'時間短縮',pay:'元首報酬の受け取り'};
  const action={ally:'同盟',nap:'不可侵',trade:'貿易',peace:'講和',aid:'資金援助'};
  const target=a.nation||a.place||(['build','train','claim','attack'].includes(a.t)?'場所を自動選択':a.t==='plan'?'首都':'');
  const qty=a.t==='plan'?'Lv'+(a.level??2):a.t==='dip'&&a.act==='aid'?alliMoney(+(a.n??500)):a.t==='tax'?a.n+'%':a.n!=null?'×'+a.n:
    ['train','bulk_train'].includes(a.t)?'生産上限まで':a.t==='trade'?'×10':a.t==='gacha'?'×1':'';
  return [names[a.t],action[a.act],target,FACN[a.fac],UNITF[a.unit],RESN[a.res],a.t==='research'?TECH[a.mode||a.act]?.[0]:'',a.all?'全軍':'',a.armies?.join?.('・'),qty].filter(Boolean).join('　')
}
async function runActs(acts,say,call,active,ai=false){
  const list=acts.slice(0,5);
  for(const a of list){
    if(!['help','say'].includes(a.t)&&!Object.hasOwn(ACT,a.t))return say('まだ対応していない命令です。');
    const err=cmdProblem(a);if(err)return say(err)
  }
  const writes=list.filter(a=>!['status','help','say','find_res','open','war','capital','heal','cancel','scout','gacha'].includes(a.t));
  if(writes.length&&(ai||writes.some(a=>['bulk_train','bulk_build','auto_claim','plan','attack','gather'].includes(a.t)))){
    if(!await confirmEa('命令の確認',writes.map(cmdSummary).join(' ／ '),'実行する'))return say('命令を取り消しました。')
  }
  for(const a of list){
    if(!active())return;
    if(a.t==='help'){say(HELP);continue}
    if(a.t==='say'){say(a.x);continue}
    const r=await ACT[a.t](a,say,call);if(r==='opened')return
  }
  if(active()&&list.some(a=>!['help','say','status'].includes(a.t)))refreshAll()
}

async function runCmd(t){
  t=String(t||'').trim().replace(/[０-９．％－]/g,c=>c.normalize('NFKC'));if(!t||cmdPending?.active())return;
  const here=panelGuard(),owner=myKey(),founded=EA.me?.n?.founded,log=EA.cmdLog;
  const job=cmdPending={active:()=>here()&&owner===myKey()&&founded===EA.me?.n?.founded};
  const active=()=>cmdPending===job&&job.active();
  const call=async(...args)=>{if(!active())throw job;const result=await rpc(...args);if(!active())throw job;return result};
  const say=s=>{if(active()){log.push({a:s});drawCmd()}};
  log.push({q:t});if(log.length>60)log.splice(0,log.length-60);
  const send=$('eaCmdGo');if(send)send.disabled=true;
  const loading={a:'…',think:1};
  const clear=()=>{const idx=log.indexOf(loading);if(idx>=0)log.splice(idx,1)};
  try{
    drawCmd();
    if(!alive())return say('まずは建国しましょう。地図でベージュの土地をタップしてください');
    if(/(?:買|売|生産|訓練|援助|歩兵|機甲|戦車|航空|艦隊|ガチャ|開拓|つく|作)/.test(t)&&/(?:-\s*\d|(?:^|[^\d.])0+(?:\.0+)?(?![\d.]))/.test(t))return say('数量は1以上で指定してください。');
    const quick=ruleParse(t);
    const simple=quick&&['help','open','say','find_res','status'].includes(quick[0].t);
    if(!simple){
      log.push(loading);drawCmd();
      const r=await aiAsk(t);clear();if(!active())return;
      if(r?.ok){
        const acts=Array.isArray(r.actions)?r.actions.filter(a=>a?.t):[];
        if(r.reply)say(r.reply);
        if(acts.length)await runActs(acts,say,call,active,true);
        return
      }
      if(r?.quota)say(r.quota==='user'?'今日のAI参謀の回数を使い切りました。ここからは決まった言い方の命令で動きます':'AI参謀が混み合っています。しばらくは決まった言い方の命令で動きます')
    }
    if(quick)return await runActs(quick,say,call,active);
    await runRule(t,say,call);if(active())refreshAll()
  }catch(e){if(e!==job)say('実行結果を確認できません。再送する前に国の状態を確認してください。')}
  finally{
    clear();
    if(cmdPending===job){cmdPending=null;if(send)send.disabled=false;drawCmd();cmdHead()}
  }
}

function cmdHead(){const s=document.querySelector('.ea-ph small.ea-aist');if(!s)return;s.textContent=EA.aiState==='on'?'AI参謀 ・ 今日あと'+(EA.aiLeft??'?')+'回':EA.aiState==='quota'?'きょうのAIは終了（ことば命令で動きます）':'ことばで命令できます'}

/* ===== チャット（全体・連合軍・個人） ===== */
const comms=(()=>{
  const tabs=[['all','全体','globe'],['alli','連合軍','people'],['dm','個人','send']];
  const miniPref='ea_chat_map'; // 旧 ea_cm は初回起動でも 1 が保存されたため引き継がない。
  let view,watching,miniRO,mode=null,frame=0;
  const fresh=s=>s===EA.chat&&s.gen===generation&&s.wid===EA.wid&&s.owner===myKey();
  const visible=()=>EA.on&&alive()&&!document.hidden&&!$('eaUI')?.inert&&$('eaUI')?.classList.contains('on');
  const here=v=>v&&v===view&&fresh(v.s)&&EA.panelKey==='chat:'+v.tab&&v.root===$('eaComms')&&$('eaPanel').classList.contains('on');
  const alliance=()=>EA.alli&&!EA.alli.none&&EA.alli.id!=null?'a:'+EA.alli.id:null;
  const count=n=>n>99?'99+':String(n);
  const name=x=>x.nm||x.pn||'国名なし';
  const clock=at=>{
    const d=new Date(at);
    if(!Number.isFinite(+d))return '';
    return (d.toDateString()===new Date().toDateString()?'':(d.getMonth()+1)+'/'+d.getDate()+' ')+d.getHours()+':'+String(d.getMinutes()).padStart(2,'0')
  };
  function state(){
    if(!EA.chat||!fresh(EA.chat)){
      let mini=false;try{mini=localStorage.getItem(miniPref)==='1'}catch(e){}
      EA.chat={owner:myKey(),gen:generation,wid:EA.wid,tab:'all',peer:null,rooms:new Map(),mini,serial:0,th:null};
    }
    return EA.chat
  }
  function room(s,ch){
    let r=s.rooms.get(ch);
    if(r)s.rooms.delete(ch);
    else r={ch,list:[],last:0,draft:'',revision:0,read:0};
    s.rooms.set(ch,r);
    // この世界の下書きを残し、古い履歴から解放する。
    if(s.rooms.size>12)for(const [k,o] of s.rooms){
      if(k!==ch&&!o.draft&&!o.sending&&!o.loading){s.rooms.delete(k);break}
    }
    return r
  }
  function unread(s,ch,n){
    return (s.rooms.get(ch)?.read||0)>s.threadStart?0:Math.max(0,Number(n)||0)
  }
  function counters(s){
    const th=s.th||{};
    return {all:unread(s,'all',th.all),alli:unread(s,alliance(),th.alli),
      dm:(th.dms||[]).reduce((a,d)=>a+unread(s,'u:'+d.other,d.unread),0)}
  }
  function badge(){
    const b=$('eaChat');if(!b)return;
    const s=alive()&&me?state():null;
    const c=s&&s.th?counters(s):null;
    const n=c&&s.meAtRead===EA.me?c.alli+c.dm:Math.max(0,Number(EA.me?.chat_n)||0);
    if(b.dataset.unread!==String(n)){
      b.dataset.unread=n;b.innerHTML=ico('chat')+(n?'<span class="ea-badge">'+count(n)+'</span>':'');
      b.classList.toggle('ring',n>0);b.setAttribute('aria-label',n?'チャット 未読'+n+'件':'チャット')
    }
    if(here(view)&&s){
      for(const [id] of tabs){
        const n=c?.[id]||0,el=$('ecUnread-'+id),txt=n?count(n):'';
        if(el&&el.textContent!==txt)el.textContent=txt
      }
    }
    if(!s||watching!==$('eaUI')||s.mounted!==true)mount(s)
  }
  function msg(x){
    const mine=x.uid===me.id,n=esc2(name(x));
    const who=mine?'':'<button type="button" class="ec-from" data-cu="'+esc2(x.uid)+'" data-cn="'+n+'" aria-label="'+n+'の国情報・個人チャット・通報">'+
      (x.flag?flagImg(x.flag,27,18):ico('flag',17))+'<b>'+n+'</b>'+(x.tag?'<em>'+esc2(x.tag)+'</em>':'')+
      (x.pn&&x.nm?'<small>'+esc2(x.pn)+'</small>':'')+'</button>';
    return '<div class="ec-msg'+(mine?' ec-own':'')+'" data-cid="'+Number(x.id)+'">'+who+
      '<div><p dir="auto">'+esc2(x.b)+'</p><time>'+clock(x.at)+'</time></div></div>'
  }
  function bottom(v){
    v.stick=true;v.newCount=0;v.jump.hidden=true;v.box.scrollTop=v.box.scrollHeight
  }
  function draw(v){
    const {box,r}=v;
    if(!r.list.length){
      const txt=r.fetchError?'メッセージを取得できませんでした':r.loaded?'まだメッセージはありません':'読み込み中…';
      if(box.textContent!==txt)box.innerHTML='<p class="ec-empty">'+txt+'</p>';
      return
    }
    const add=r.list.filter(x=>+x.id>v.last);
    if(!add.length)return;
    if(!v.last)box.replaceChildren();
    const oldHeight=v.stick?0:box.scrollHeight;
    while(box.firstElementChild&&+box.firstElementChild.dataset.cid<+r.list[0].id)box.firstElementChild.remove();
    if(!v.stick)box.scrollTop-=oldHeight-box.scrollHeight;
    box.insertAdjacentHTML('beforeend',add.map(msg).join(''));v.last=r.last;
    if(v.stick)bottom(v);
    else{v.newCount+=add.length;v.jump.querySelector('span').textContent='新着 '+count(v.newCount)+'件';v.jump.hidden=false}
  }
  function status(v){
    const r=v.r,el=$('ecStatus');
    const text=r.sendError||r.fetchError||'';
    if(el.textContent!==text)el.textContent=text;
    if(v.stick&&text)bottom(v)
  }
  function compose(v){
    const {input,go,r}=v;
    const disabled=!!r.sending||!input.value.trim();
    if(go.disabled!==disabled)go.disabled=disabled;
    const pending=!!r.sending;
    if(go.classList.contains('busy')!==pending){
      go.classList.toggle('busy',pending);go.setAttribute('aria-label',pending?'送信中':'送信')
    }
    const remain=200-input.value.length,txt=remain<=30?'残り'+remain+'文字':'';
    if(v.count.textContent!==txt)v.count.textContent=txt
  }
  // geo_chat_get は既読も記録する。画面に表示しているチャンネルだけを取得する。
  async function pull(s,r,afterSend=false){
    if(!visible()||!fresh(s)||r.ch.startsWith('a:')&&r.ch!==alliance())return;
    if(r.loading){if(afterSend)r.again=true;return}
    r.loading=true;
    const data=await rpc('geo_chat_get',{p_ch:r.ch,p_after:r.last},true);
    r.loading=false;
    if(!fresh(s))return;
    if(r.ch.startsWith('a:')&&r.ch!==alliance()){s.rooms.delete(r.ch);if(here(view)&&view.r===r)open('alli');return}
    if(data?.ok){
      r.fetchError='';r.loaded=true;r.read=++s.serial;
      for(const x of data.list||[])if(+x.id>r.last){r.list.push(x);r.last=+x.id}
      if(r.list.length>80)r.list.splice(0,r.list.length-80);
      if(s.th)badge()
    }else r.fetchError=data?.msg||'受信できません。自動で再接続します';
    if(here(view)&&view.r===r){
      if(view.tab==='alli'&&alliance()!==r.ch)return open('alli');
      if(view.tab==='alli'&&data?.ok===false){
        EA.alliAt=0;s.rooms.delete(r.ch);view.r=null;
        view.body.innerHTML='<div class="ec-empty"><p>連合軍の会話を表示できません</p><button class="ea-b pri" id="eaChGoA">所属を確認</button></div>';
        $('eaChGoA').onclick=()=>open('alli');return
      }
      draw(view);status(view)
    }
    if(s.mini&&r.ch==='all')miniLog(r);
    if(r.again){r.again=false;if(here(view)&&view.r===r)pull(s,r)}
  }
  async function threads(s,force=false){
    if(s.fetching||(!force&&Date.now()-s.threadAt<15000))return;
    s.fetching=true;
    const start=++s.serial,T=await rpc('geo_chat_threads',{},true);
    s.fetching=false;
    if(!fresh(s))return;
    if(T?.ok){
      s.th=T;s.threadAt=Date.now();s.threadStart=start;s.meAtRead=EA.me;s.thError=false;badge()
    }else s.thError=true;
    if(here(view)&&view.search)contacts(view)
  }
  async function send(v){
    if(!here(v)||!visible()||v.ime)return;
    const {s,r,input}=v,raw=input.value,body=raw.replace(/\s+/g,' ').trim(),revision=r.revision;
    if(!body||r.sending)return;
    if(v.tab==='alli'&&r.ch!==alliance())return open('alli');
    r.draft=raw;r.sending=true;r.sendError='';compose(v);status(v);
    const res=await rpc('geo_chat_send',{p_ch:r.ch,p_body:body},true);
    r.sending=false;
    if(!fresh(s))return;
    if(res?.ok){
      if(revision===r.revision)r.draft='';
      s.threadAt=0
    }else r.sendError=res?.msg||'送信結果を確認できません。履歴を確認してください';
    // 送信中に書き始めた次の下書きや、切り替え先の入力欄を消さない。
    if(!here(view)||view.r!==r)return;
    if(res?.ok){
      if(revision===r.revision&&view.input.value===raw&&!view.ime){view.input.value='';resizeInput(view)}
      bottom(view);SFX('tap')
    }
    compose(view);status(view);
    if(res?.ok||!res)pull(s,r,true)
  }
  function resizeInput(v){
    if(v.autoSize||v.resize)return;
    v.resize=requestAnimationFrame(()=>{
      v.resize=0;if(!here(v))return;
      const i=v.input;i.style.height='auto';i.style.height=Math.min(100,i.scrollHeight+2)+'px'
    })
  }
  function bindRoom(v,ch){
    const r=v.r=room(v.s,ch);
    v.body.innerHTML='<div class="ec-log"><div id="eaChatBox" aria-label="メッセージ" aria-live="polite" role="log" tabindex="0"></div>'+
      '<button id="ecJump" type="button" hidden>'+ico('up',16)+'<span>最新へ</span></button></div>'+
      '<div class="ec-write"><div role="status" id="ecStatus"></div><div class="ec-entry">'+
      '<textarea id="eaChIn" maxlength="200" rows="1" enterkeyhint="send" autocomplete="off" aria-label="メッセージ、200文字まで" placeholder="'+
        (v.tab==='dm'?'個人メッセージ':v.tab==='alli'?'連合軍に送信':'全体に送信')+'"></textarea>'+
      '<button type="button" disabled id="eaChGo" aria-label="送信">'+ico('send',21)+'</button></div>'+
      '<div class="ec-note"><small>個人情報は書かず、やさしい言葉で</small><span id="ecCount"></span></div></div>';
    Object.assign(v,{box:$('eaChatBox'),input:$('eaChIn'),go:$('eaChGo'),jump:$('ecJump'),count:$('ecCount'),
      stick:true,last:0,newCount:0,autoSize:window.CSS?.supports('field-sizing','content')});
    const {input,go,box,jump}=v;
    input.value=r.draft;compose(v);draw(v);status(v);if(r.draft)resizeInput(v);
    jump.onclick=()=>bottom(v);
    box.onscroll=()=>{
      const near=box.scrollHeight-box.scrollTop-box.clientHeight<40;
      if(near===v.stick)return;
      v.stick=near;v.newCount=0;jump.hidden=near;
      if(!near)jump.querySelector('span').textContent='最新へ'
    };
    box.onclick=e=>{
      const f=e.target.closest('[data-cu]');
      if(f&&here(v))chatWho(f.dataset.cu,f.dataset.cn,+f.closest('[data-cid]').dataset.cid)
    };
    if(window.ResizeObserver){
      v.ro=new ResizeObserver(()=>{if(here(v)&&v.stick)bottom(v)});v.ro.observe(box)
    }
    input.oninput=()=>{
      if(!here(v))return;
      r.draft=input.value;r.revision++;
      if(r.sendError){r.sendError='';status(v)}
      compose(v);resizeInput(v)
    };
    input.oncompositionstart=()=>{v.ime=true};input.oncompositionend=()=>{v.ime=false};
    input.onkeydown=e=>{
      if(e.key!=='Enter'||e.isComposing||e.keyCode===229||v.ime||e.shiftKey)return;
      e.preventDefault();if(!e.repeat)send(v)
    };
    go.onpointerdown=e=>{if(document.activeElement===input)e.preventDefault()};
    go.onclick=()=>send(v)
  }
  const fold=matchText;
  function contacts(v){
    if(!here(v))return;
    const s=v.s,q=fold(v.search.value),seen=new Set([myKey()]),recent=[],others=[];
    const add=(x,list,sub)=>{
      const id=x.other||x.uid||(x.k?.startsWith('u:')&&x.k.slice(2));
      if(!id||seen.has('u:'+id))return;
      const nm=x.nm||x.full||x.name||'国名なし';
      if(q&&!fold(nm+' '+(x.leader||EA.nat?.['u:'+id]?.leader||'')).includes(q))return;
      seen.add('u:'+id);
      list.push({id,nm,sub,flag:x.flag,at:x.at,n:unread(s,'u:'+id,x.unread)})
    };
    for(const x of s.th?.dms||[])add(x,recent,x.last);
    for(const x of EA.alli?.members||[])add(x,others,'連合軍の仲間');
    for(const x of EA.world?.nations||[])if(x.k?.startsWith('u:'))add(x,others,[x.title,x.leader].filter(Boolean).join(' '));
    const row=x=>{
      const draft=s.rooms.get('u:'+x.id)?.draft;
      return '<button type="button" data-pu="'+esc2(x.id)+'" data-pn="'+esc2(x.nm)+'">'+
        (x.flag?flagImg(x.flag,30,20):ico('flag',20))+'<span><b>'+esc2(x.nm)+'</b><small>'+
        (draft?'<em>下書き</em> '+esc2(draft):esc2(x.sub||''))+'</small></span>'+
        (x.n?'<strong>'+count(x.n)+'</strong>':x.at?'<time>'+clock(x.at)+'</time>':'')+'</button>'
    };
    const text=(s.thError?'<p class="ec-empty">履歴の読み込みを再試行します</p>':'')+
      (recent.length?'<h4>最近の会話</h4>'+recent.map(row).join(''):'')+
      (others.length?'<h4>新しく話す</h4>'+others.slice(0,v.limit).map(row).join(''):'')+
      (others.length>v.limit?'<button type="button" id="ecMore">さらに表示</button>':'')||
      '<p class="ec-empty">'+(!s.th?'読み込み中…':q?'一致する国がありません':'まだ話せる国がありません')+'</p>';
    if(v.results!==text){
      const prev=v.people.scrollTop;
      v.people.innerHTML=text;v.people.scrollTop=prev;v.results=text
    }
  }
  function inbox(v){
    v.body.innerHTML='<input id="eaChFind" type="search" enterkeyhint="search" autocomplete="off" aria-label="国名・プレイヤー名で検索" placeholder="国名・プレイヤー名で検索"><div id="eaChCand"></div>';
    v.search=$('eaChFind');v.people=$('eaChCand');v.limit=24;
    v.search.oninput=()=>{
      clearTimeout(v.findT);v.findT=setTimeout(()=>{v.people.scrollTop=0;v.limit=24;contacts(v)},100)
    };
    v.search.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229)v.search.blur()};
    v.people.onclick=e=>{
      if(e.target.closest('#ecMore')){v.limit+=24;contacts(v);return}
      const b=e.target.closest('[data-pu]');if(b)open('dm',{uid:b.dataset.pu,nm:b.dataset.pn})
    };
    contacts(v);alliLoad().then(()=>contacts(v))
  }
  async function join(v){
    v.body.innerHTML='<p class="ec-empty">連合軍を確認中…</p>';
    const A=await alliLoad();
    if(!here(v))return;
    if(!A||!alliance()){
      v.body.innerHTML='<div class="ec-empty"><p>'+(A?'連合軍に入ると、仲間だけで話せます':'連合軍の情報が取得できませんでした')+
        '</p><button class="ea-b pri" id="eaChGoA">'+(A?'連合軍をさがす':'もう一度試す')+'</button></div>';
      $('eaChGoA').onclick=()=>A?openAlli('list'):open('alli');return
    }
    $('ecTitle').textContent=A.name||'連合軍';bindRoom(v,alliance());mode=null;sync()
  }
  function open(tab,peer){
    if(!alive())return startFound();
    const s=state();
    if(!tab){tab=s.tab;peer=s.peer}
    if(!tabs.some(t=>t[0]===tab))tab='all';
    if(tab!=='dm'||!peer?.uid||'u:'+peer.uid===myKey())peer=null;
    dispose();navOn('');s.tab=tab;s.peer=peer;
    const title=peer?peer.nm||'個人チャット':tab==='alli'?'連合軍':tab==='dm'?'個人チャット':'チャット';
    const head='<section id="eaComms" aria-label="チャット"><div class="ec-head">'+
      (peer?'<button id="eaChBack" aria-label="会話一覧に戻る">'+ico('back',21)+'</button>':'')+
      '<div><small>'+esc2(wName())+'</small><h3 id="ecTitle">'+esc2(title)+'</h3></div>'+
      '<button data-x aria-label="チャットを閉じる">'+ico('x',21)+'</button></div>'+
      '<div class="ec-tabs" aria-label="送信先">'+tabs.map(([id,label,ic])=>'<button data-tb="'+id+'" aria-pressed="'+(id===tab)+'">'+
        ico(ic,16)+label+'<strong id="ecUnread-'+id+'"></strong></button>').join('')+
      (typeof EA.summit==='function'?'<button id="eaChSummit" aria-label="G7 首脳会議を開く">'+ico('gov',16)+'G7</button>':'')+'</div>';
    const toggle=tab==='all'?'<label class="ec-toggle"><input type="checkbox" id="eaChMini" '+(s.mini?'checked':'')+'>地図に全体チャットを表示</label>':'';
    panel('chat:'+tab,head+'<div id="ecBody"></div>'+toggle+'</section>',true);
    const v=view={s,tab,root:$('eaComms'),body:$('ecBody')};
    $('eaPanel').classList.add('ec-open');
    v.root.querySelectorAll('[data-tb]').forEach(b=>b.onclick=()=>{
      if(here(v)&&(b.dataset.tb!==tab||peer)){H(4);open(b.dataset.tb)}
    });
    if($('eaChSummit'))$('eaChSummit').onclick=()=>{H(5);EA.summit(()=>{if(fresh(s))open(tab,peer)})};
    if($('eaChMini'))$('eaChMini').onchange=e=>setMini(s,e.target.checked);
    if(peer)$('eaChBack').onclick=()=>open('dm');
    if(tab==='alli')join(v);
    else if(tab==='dm'&&!peer)inbox(v);
    else bindRoom(v,peer?'u:'+peer.uid:'all');
    fit();badge();sync()
  }
  // ソフトキーボードに隠れる分だけ入力欄を上げる。
  function fit(){
    if(frame||!here(view))return;
    frame=requestAnimationFrame(()=>{
      frame=0;if(!here(view))return;
      const p=$('eaPanel'),vv=window.visualViewport;
      const keyboard=vv&&Math.abs(vv.scale-1)<.05&&innerHeight-vv.height>90;
      p.classList.toggle('ec-key',!!keyboard);
      if(keyboard){
        p.style.setProperty('--ec-key',Math.max(0,innerHeight-vv.height-vv.offsetTop)+'px');
        p.style.setProperty('--ec-height',Math.round(vv.height)+'px')
      }
      if(view.stick)bottom(view)
    })
  }
  function dispose(){
    if(!view)return;
    view.ro?.disconnect();clearTimeout(view.findT);
    if(view.resize)cancelAnimationFrame(view.resize);
    const p=$('eaPanel');
    p.classList.remove('ec-open','ec-key');
    p.style.removeProperty('--ec-key');p.style.removeProperty('--ec-height');view=null
  }
  function miniLog(r){
    const el=$('eaCMLog');if(!el)return;
    const x=r.list.at(-1);
    const text=x?name(x)+'　'+x.b:r.fetchError?'全体チャットを再接続中':'全体チャットを開く';
    if(el.textContent!==text)el.textContent=text
  }
  function positionMini(){
    if(!$('eaCM')?.classList.contains('on')||EA.panelKey)return;
    const h=Math.max($('eaTim')?.offsetHeight||0,$('eaMis')?.offsetHeight||0);
    $('eaCM').style.bottom='calc(var(--nav) + '+(h?h+18:8)+'px)'
  }
  function setMini(s,on){
    s.mini=on;try{localStorage.setItem(miniPref,on?'1':'0')}catch(e){}
    mount(s)
  }
  function mount(s){
    const el=$('eaCM'),ui=$('eaUI');if(!el||!ui)return;
    if(ui!==watching){
      watching=ui;
      const obs=new MutationObserver(sync);
      obs.observe(ui,{attributes:true,attributeFilter:['class','inert']});
      obs.observe($('eaPanel'),{childList:true});
      document.addEventListener('visibilitychange',sync);
      window.addEventListener('resize',fit);
      window.visualViewport?.addEventListener('resize',fit);
      window.visualViewport?.addEventListener('scroll',fit);
      $('eaCMLog').onclick=()=>open('all');
      $('eaCMClose').onclick=()=>setMini(state(),false);
      if(window.ResizeObserver)miniRO=new ResizeObserver(positionMini)
    }
    if(s)s.mounted=true;
    miniRO?.disconnect();el.classList.toggle('on',!!s?.mini);
    if(s?.mini){
      miniLog(room(s,'all'));
      for(const id of ['eaTim','eaMis'])if($(id))miniRO?.observe($(id))
    }
    sync()
  }
  function poll(){
    const s=EA.chat;
    if(!visible()||!s||!fresh(s)){sync();return}
    const v=here(view)?view:null;
    if(v){
      if(v.r&&v.tab==='alli'&&alliance()!==v.r.ch)return open('alli');
      threads(s);
      if(v.r)pull(s,v.r)
    }else if(s.mini&&!EA.panelKey)pull(s,room(s,'all'))
  }
  function sync(){
    if(view&&(!here(view)||!EA.on||!alive())){
      if(view.root===$('eaComms')){
        if(EA.panelKey?.startsWith('chat:'))closePanel();
        view.root.remove()
      }
      dispose()
    }
    const s=EA.chat;
    const next=visible()&&s&&fresh(s)?(view||(s.mini&&!EA.panelKey?s:null)):null;
    if(next===mode)return;
    clearInterval(EA.chatT);mode=next;
    if(!mode)return;
    if(view)fit();else positionMini();
    if(view?.search)s.threadAt=0;
    poll();EA.chatT=setInterval(poll,view?.r?4000:15000)
  }
  return {open,badge}
})();
const openChat=EA.openChat=comms.open;
const chatBadge=comms.badge;
function chatWho(uid,nm,cid){const scope=generation;const m=$('eaModal');m.innerHTML='<div class="ea-mc"><div class="ea-ev-b"><h4>'+esc2(nm||'')+'</h4><div class="ea-list">'+
    '<button class="ea-li" data-ww="dm"><span class="ea-ui">'+ico('chat')+'</span><div class="t"><b>個人チャットで話す</b></div></button>'+
    '<button class="ea-li" data-ww="go"><span class="ea-ui">'+ico('pin')+'</span><div class="t"><b>この国を地図で見る</b></div></button>'+
    '<button class="ea-li" data-ww="rep"><span class="ea-ui" style="color:#ff8a7a">'+ico('flag')+'</span><div class="t"><b>このメッセージを通報</b><small>いやな言葉・個人情報など</small></div></button>'+
    '</div><div class="ea-row"><button class="ea-b big" id="eaNo">とじる</button></div></div></div>';m.classList.add('on');$('eaNo').onclick=closeModal;
  m.querySelectorAll('[data-ww]').forEach(b=>b.onclick=async()=>{const a=b.dataset.ww;closeModal();if(a==='dm')return openChat('dm',{uid,nm});
    if(a==='go'){const N=(EA.nat||{})['u:'+uid];const p=N&&P[N.capital??N.cap];if(p){closePanel();setMode('map');flyTo(p.lon,p.lat,3);selectProv(p.id)}else toast('この国を地図に表示できません');return}
    if(a==='rep'){if(!await confirmEa('通報する','このメッセージを運営に知らせます','通報する',true)||scope!==generation)return;const r=await rpc('geo_chat_report',{p_id:cid},true);if(scope===generation)advSay(r?.msg||(r?.ok?'通報しました。ありがとう':'通報できませんでした'))}})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#eaPanel [data-chat]');if(b){e.stopPropagation();const k=b.dataset.chat;const N=(EA.nat||{})[k]||{};openChat('dm',{uid:k.slice(2),nm:N.full||'相手'})}},true);

/* ===== 連合軍の強化（レベル・金庫・号令・手伝い・記録） ===== */
const ABUFF={atk:['⚔','総攻撃令','1時間、全員の攻撃 +15%',3000],def:['🛡','鉄壁令','1時間、全員の守り +15%',3000],heal:['💊','全軍治療','戦闘中を除く全軍の体力 +50%',2000]};
// 寄付は百万ドル単位。使う金額を端数まで確認できるよう、概算表示の fm と区別する。
function alliMoney(v){
  return v===0?'0ドル':v<100?v+'百万ドル':(v/100).toLocaleString('ja-JP',{maximumFractionDigits:2})+'億ドル'
}
function alliOrderIcon(k){
  if(k==='atk')return ico('sword',21);
  const d=k==='def'?'M12 2 3.5 5.5V11Q4 18 12 22 20 18 20.5 11V5.5Z M8 11.5l3 3 5-6':'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z';
  return '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+d+'"/></svg>'
}
function alliPowerH(A){
  const off=A.role==='leader'||A.role==='officer',bank=+A.bank||0;
  const lv=+A.lv||1,need=+A.need||300,xp=+A.xp||0,progress=lv>=10?100:Math.min(100,Math.max(0,xp/need*100));
  const bf=A.buff||{},now=srvNow(),effects={atk:'攻撃 +15%・1時間',def:'守り +15%・1時間',heal:'全軍の体力 +50%'};
  const orders=Object.keys(ABUFF).map(k=>{
    const B=ABUFF[k],until=bf[k]?new Date(bf[k]).getTime():0,on=until>now;
    const shortfall=Math.max(0,B[3]-bank);
    const price=on?'あと <span data-cd="'+esc2(bf[k])+'">'+ftime((until-now)/1000)+'</span>':shortfall?'あと'+alliMoney(shortfall)+'必要':alliMoney(B[3]);
    return '<button class="ea-union-action ea-order'+(on?' on':'')+'" data-abf="'+k+'" '+(!off||on||shortfall?'disabled':'')+'>'+
      alliOrderIcon(k)+'<b>'+B[1]+'</b><span>'+effects[k]+'</span><strong>'+price+'</strong></button>';
  }).join('');
  return '<details class="ea-union-lv"><summary><b>Lv.'+lv+'</b><span class="ea-union-gauge">'+
    '<span><b>連合軍レベル</b><span>'+(lv>=10?'最高レベル':xp+' / '+need+' 経験値')+'</span></span>'+
    '<span class="ea-union-bar" role="progressbar" aria-label="連合軍の経験値" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(progress)+'"><i style="width:'+progress+'%"></i></span>'+
    '<span><span>全員の攻撃・守り <b>+'+(+A.bonus||0)+'%</b></span><span>合計 '+(+A.prov||0)+'州</span></span></span></summary>'+
    '<p class="ea-union-note">'+(lv<10?'次のレベルまであと'+Math.max(0,need-xp)+'経験値。':'')+'占領で＋20、制圧で＋8、寄付は1億ドルごとに＋1。仲間の工事を手伝っても経験値が入ります。</p></details>'+
    '<div class="ea-union-social"><button class="ea-union-action" id="eaAChat">'+ico('chat',17)+'連合軍チャット</button>'+
    (A.demo?'':'<button class="ea-union-action" id="eaAInv">'+ico('people',17)+'友だちを招待</button>')+'</div>'+
    '<details class="ea-union-vault"><summary>'+ico('coin',18)+'連合金庫 <strong>'+alliMoney(bank)+'</strong><b>寄付する</b></summary>'+
    '<div class="ea-union-pay"><button class="ea-union-action" data-adon="100">1億</button><button class="ea-union-action" data-adon="1000">10億</button>'+
    '<label><input id="eaADonation" inputmode="decimal" autocomplete="off" placeholder="金額" aria-label="寄付する金額（億ドル）" maxlength="14">億ドル</label>'+
    '<button class="ea-union-action" data-adon="x">確認</button></div><p class="ea-union-note">1億ドルから寄付できます。経験値は1億ドルごとに＋1、1回の上限は＋500です。</p></details>'+
    '<div class="ea-union-orders"><h4>号令 <small>'+(off?'連合金庫から支払い':ico('lock',13)+'リーダー・幹部専用')+'</small></h4>'+orders+'</div>'+
    '<button class="ea-union-action" id="eaAHelp"'+(A.demo?' disabled':'')+'>'+ico('hand',18)+'仲間の工事をまとめて手伝う<span>'+(A.demo?'対象なし':'時間 −10%')+'</span></button>'
}
function alliLogH(A){const L=A.log||[];if(!L.length)return '';return '<div class="ea-sec">'+ico('book',14)+'活動の記録</div><div class="ea-alog">'+L.slice(0,15).map(x=>'<div><span>'+esc2(x.icon||'・')+'</span><p>'+esc2(x.txt)+'</p><time>'+tz(x.at)+'</time></div>').join('')+'</div>'}
function alliPowerBind(A,pn){
  const here=panelGuard(),input=$('eaADonation'),payments=pn.querySelectorAll('[data-adon]');
  let pending=false;
  if(input)input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)pn.querySelector('[data-adon="x"]').click()};
  payments.forEach(b=>b.onclick=async()=>{
    if(pending)return;
    const custom=b.dataset.adon==='x',amount=custom?input.value.normalize('NFKC').trim():'';
    const v=custom?Math.round(Number(amount)*100):+b.dataset.adon;
    if((custom&&!/^\d+(?:\.\d{1,2})?$/.test(amount))||!Number.isSafeInteger(v)||v<100){
      advSay('1億ドル以上の金額を小数第2位までで入力してください');return;
    }
    if(EA.me?.n?.money<v)return advSay('国庫の残高が足りません。いまの残高は'+fm(EA.me.n.money)+'です');
    pending=true;payments.forEach(x=>x.disabled=true);
    try{
      if(!await confirmEa('連合金庫に寄付',alliMoney(v)+'を寄付します。連合軍の経験値 ＋'+Math.min(500,Math.floor(v/100)),'寄付する'))return;
      if(!here())return;const r=await rpc('geo_alli_donate',{p_money:v});
      if(r&&r.ok){
        SFX('win');popNote('💰','寄付しました','+'+alliMoney(v)+' → 連合金庫','#ffd36a');
        EA.alli=null;await refreshMe();if(here())await openAlli('home');
      }
    }finally{pending=false;payments.forEach(x=>x.disabled=false)}
  });
  pn.querySelectorAll('[data-abf]').forEach(b=>b.onclick=async()=>{
    if(b.disabled||!['leader','officer'].includes(A.role))return;
    const k=b.dataset.abf,B=ABUFF[k];
    if(!await confirmEa(B[1]+'を発令',B[2]+'（金庫から '+alliMoney(B[3])+'）','発令する'))return;
    if(!here())return;b.disabled=true;
    try{
      const r=await rpc('geo_alli_buff',{p_kind:k});
      if(r&&r.ok){SFX('win');celebrate('alli','「'+B[1]+'」発令！',B[2],B[0]);EA.alli=null;if(here())await openAlli('home')}
    }finally{b.disabled=false}
  });
  const hp=$('eaAHelp');if(hp)hp.onclick=async()=>{hp.disabled=true;const r=await rpc('geo_alli_help_all',{},true);if(r&&r.ok){SFX('win');popNote('🤝','工事を手伝いました',r.people+'か国・'+r.builds+'件の工事が10%短縮','#9fffb0');EA.alli=null;if(here())openAlli('home')}else if(here()){advSay((r&&r.msg)||'手伝える工事はありません');hp.disabled=false}};
  const ch=$('eaAChat');if(ch)ch.onclick=()=>openChat('alli');const iv=$('eaAInv');if(iv)iv.onclick=earthInvite}
async function earthInvite(){let link=location.origin;try{if(typeof appLink==='function')link=appLink()}catch(e){}const txt=isPlayerWorld()
    ?'地球戦争で「'+wName()+'」に集まろう！\n「世界」→「サーバー」→「みんなの世界」で「#'+(EA.wid-999999)+'」を検索してね。\n'+link
    :'アツマル・アースでいっしょに国をつくって、連合軍を組もう！\nこのリンクから入ってね\n'+link;
  try{if(navigator.share){await navigator.share({text:txt});return}}catch(e){if(e?.name==='AbortError')return}
  try{await navigator.clipboard.writeText(txt);toast('招待文をコピーしました')}
  catch(e){toast(isPlayerWorld()?'共有できませんでした。世界の名前と番号を友だちに伝えてね':'共有できませんでした。アツマルのURLを友だちに伝えてね')}}



/* ===== 資源のくわしい説明・資源さがし ===== */
const RESUSE={food:['歩兵をつくる（1部隊に1）','歩兵の維持（1部隊 1日0.5）','国民の食事（人口が多いほど多く使う）','足りなくなると安定度が大きく下がる'],
  energy:['戦車・航空・艦隊をつくる（2〜3）','戦車・航空・艦隊の維持（1日1.2〜2）','0になると軍が弱くなる'],
  iron:['砲兵（2）・戦車（4）・艦隊（6）をつくる','戦車工場（Lv×5）・造船所（Lv×4）を建てる'],
  metal:['航空団をつくる（1部隊に2）','空軍基地を建てる（Lv×3）'],
  rare:['航空団をつくる（1部隊に1）','空軍基地を建てる（Lv×1）']};
const RESGET={food:['農場を建てる（1レベルごとに+40%）','食料の数字が大きい州ほどたくさんとれる'],
  energy:['発電所を建てる（1レベルで1日+6）','エネルギー★の州を持つ（鉱山で増える）'],
  iron:['鉄鉱石★の州を持つ','その州に鉱山を建てる（1レベルごとに+50%）'],
  metal:['非鉄金属★の州を持つ','その州に鉱山を建てる（1レベルごとに+50%）'],
  rare:['レアメタル★の州を持つ','その州に鉱山を建てる（1レベルごとに+50%）']};
function provResDay(id,k){const p=P[id];if(!p||!p.res)return 0;const v=+p.res[RES.indexOf(k)]||0;const b=(ownerOf(id)===myKey()&&(EA.lands||{})[id]&&(EA.lands[id].b))||((myLands().find(l=>l.id===id)||{}).b)||{};const mine=b.mine|0,farm=b.farm|0,pow=b.power|0;
  if(k==='food')return {v,now:(v*5+2)*(1+0.4*farm),next:(v*5+2)*(1+0.4*(farm+1)),lv:farm,fac:'farm'};let now=v>0?v*3*(1+0.5*mine):0,next=v>0?v*3*(1+0.5*(mine+1)):0;if(k==='energy'){now+=6*pow}return {v,now,next,lv:mine,fac:'mine'}}
const WH_COST=[[5000,300],[20000,600],[80000,1000],[300000,1500]];function whLv(){const s=(EA.me&&EA.me.n&&EA.me.n.stats)||{};return Math.max(0,Math.min(4,+s.wh_lv|0))}function resCap(){return 5000+2500*whLv()}
function whBox(k,up){if(isPlayerWorld())return '';const lv=whLv(),cap=resCap();let h='<div class="ea-wh'+(up?' up':'')+'"><div class="ea-wh-h"><b>'+ico('lock',13)+'倉庫 Lv'+(lv+1)+'</b><small>どの資源も <i class="ea-wh-cap">'+cap+'</i> までためられます</small></div><div class="ea-wh-pips">'+[0,1,2,3,4].map(i=>'<u class="'+(i<=lv?'on':'')+(up&&i===lv?' new':'')+'"></u>').join('')+'</div>';
  if(lv<4){const c=WH_COST[lv];h+='<div class="ea-row"><button class="ea-b ok" data-rdo="wh|'+k+'">倉庫を広げる（'+cap+' → '+(cap+2500)+'）</button></div><small class="ea-wh-c">お金 '+fm(c[0])+' と 鉄鉱石 '+c[1]+' を使います。すぐに広がります</small>'}else h+='<small class="ea-wh-c">いちばん大きい倉庫です</small>';return h+'</div>'}
function resDetail(k,prov,whUp){if(!alive())return;const N=EA.me.n,st=EA.me.st||{};const have=+(N.res||{})[k]||0,pr=(st.prod||{})[k]||0,nd=(st.need||{})[k]||0;const CAP=resCap(),FULL=have>=CAP-0.5;
  let ph='';if(prov!=null&&P[prov]){const d=provResDay(prov,k);const ok=ownerOf(prov),mine=ok===myKey();const stars=k==='food'?(+d.v).toFixed(1):'★'.repeat(Math.max(1,Math.min(3,Math.round(d.v))));
    ph='<div class="ea-resp"><b>'+esc2(P[prov].name)+' の '+RESN[k]+' '+stars+'</b><small>'+(k==='food'?'この州の食料のとれやすさ。農場を建てるとさらに増えます':'この州の地下にある量（★1〜3）。★が多いほどたくさんとれます')+'</small>'+
      '<div class="ea-resp-n"><div><small>'+(mine?'いま':'自分の州なら')+'</small><b>1日 +'+d.now.toFixed(1)+'</b></div><div><small>'+FACN[d.fac]+'Lv'+(d.lv+1)+'にすると</small><b>1日 +'+d.next.toFixed(1)+'</b></div></div>'+
      (mine?'<div class="ea-row"><button class="ea-b ok" data-rdo="build|'+prov+'|'+d.fac+'">'+FACN[d.fac]+'を'+(d.lv?'強化':'建てる')+'</button></div>':ok==='x'&&!EA.mil.get(prov)?'<div class="ea-row"><button class="ea-b ok" data-rdo="claim|'+prov+'">この州を開拓する</button></div>':'<small style="opacity:.75">いまは '+esc2(keyName(ok))+' の土地です</small>')+'</div>'}
  const m=$('eaModal');m.innerHTML='<div class="ea-mc"><div class="ea-ev-b"><h4><i class="ea-resdot" style="background:'+RESC[k]+'"></i>'+RESN[k]+'</h4>'+
    '<div class="ea-grid"><div><small>持っている</small><b>'+have.toFixed(1)+'<i class="ea-capof"> / '+CAP+'</i>'+(FULL?'<em class="ea-capmax">上限</em>':'')+'</b></div><div><small>1日にとれる</small><b>+'+pr.toFixed(1)+'</b></div><div><small>1日に使う</small><b>−'+nd.toFixed(1)+'</b></div></div><div class="ea-capbar'+(FULL?' full':have>=CAP*0.8?' near':'')+'" title="倉庫 '+Math.round(Math.min(have,CAP)/CAP*100)+'%"><u style="--w:'+Math.min(100,have/CAP*100).toFixed(1)+'%"></u></div>'+(nd>pr?'<p style="margin:8px 0 0;font-size:12.5px;color:#ffb3a8">⚠ 使う量のほうが多いです。'+(have>0?'このままだと約'+(have/(nd-pr)<1?Math.max(1,Math.round(have/(nd-pr)*24))+'時間':(have/(nd-pr)).toFixed(1)+'日')+'でなくなります':'いま足りていません')+'</p>':'')+(FULL?'<p class="ea-capnote">'+ico('lock',13)+'倉庫がいっぱいです（どの資源も'+CAP+'まで）。これ以上はたまらないので、市場で売ったり、工事や生産に使ったりすると、また増えていきます。'+(whLv()<4&&!isPlayerWorld()?'下の「倉庫を広げる」で、ためられる量をふやせます。':'')+'</p>':'')+whBox(k,whUp)+ph+
    (EA.canFreight?'<div class="ea-row"><button class="ea-b" data-rdo="freight|'+k+'">'+ico('send',16)+'入植先へ送る</button></div>':'')+
    '<div class="ea-sec">何に使う？</div><ul class="ea-resl">'+RESUSE[k].map(x=>'<li>'+esc2(x)+'</li>').join('')+'</ul>'+
    '<div class="ea-sec">どうやって手に入れる？</div><ul class="ea-resl">'+RESGET[k].map(x=>'<li>'+esc2(x)+'</li>').join('')+'<li>市場で買う</li><li>戦闘に勝ったときの戦利品</li><li>同盟国から贈ってもらう</li></ul>'+
    '<div class="ea-row"><button class="ea-b pri" data-rdo="find|'+k+'">🔎 '+RESN[k]+'がある州をさがす</button></div><div class="ea-row"><button class="ea-b" data-rdo="mkt">市場で買う</button><button class="ea-b" id="eaNo">とじる</button></div></div></div>';
  m.classList.add('on');$('eaNo').onclick=closeModal;
  m.querySelectorAll('[data-rdo]').forEach(b=>b.onclick=async()=>{const [a,x,y]=b.dataset.rdo.split('|');closeModal();
    if(a==='freight'&&EA.canFreight)return EA.openOrbit?.(3,'freight',EA.mode,x);
    if(a==='find')return resFind(x);if(a==='mkt')return openLand('mkt');
    if(a==='wh'){const lv=whLv(),c=WH_COST[lv];if(!c)return;const mo=+(EA.me.n.money)||0,ir=+((EA.me.n.res||{}).iron)||0;if(mo<c[0]||ir<c[1]){advSay('倉庫を広げるには、お金 '+fm(c[0])+'（いま '+fm(mo)+'）と 鉄鉱石 '+c[1]+'（いま '+Math.floor(ir)+'）が必要です','warn');return}if(!await confirmEa('倉庫を広げる','ためられる量：'+resCap()+' → '+(resCap()+2500)+'（どの資源も）。使うもの：お金 '+fm(c[0])+'（のこり '+fm(mo-c[0])+'）、鉄鉱石 '+c[1]+'（のこり '+Math.floor(ir-c[1])+'）。すぐに広がります。国をつくりなおすと、倉庫も最初の5000にもどります。','広げる'))return;const r=await rpc('geo_wh_build',{});if(r&&r.ok){SFX('open');H(12);advSay('倉庫を広げました。どの資源も'+r.cap+'までためられます');await refreshMe();resDetail(x,null,true)}return}
    if(a==='claim'){const r=await rpc('geo_claim',{p_prov:+x});if(r&&r.ok){SFX('open');advSay(P[+x].name+'に開拓団を送りました');refreshAll()}return}
    if(a==='build'){const r=await rpc('geo_build',{p_prov:+x,p_kind:y});if(r&&r.ok){SFX('open');advSay(P[+x].name+'で'+FACN[y]+'の工事を始めました');refreshMe()}}})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-resi]');if(b){e.stopPropagation();H(5);const [k,p]=b.dataset.resi.split('|');resDetail(k,p===''?null:+p)}},true);
const NEWMINE={"iron":[27,34,38,86,164,230,249,275,298,347,436,712,748,852,958,1029,1092,1109,1153,1155,1163,1237,1275,1465,1536,1583,1630,1672,1859,1925,1946,1960,2081,2083,2134,2136,2220,2267,2280,2283,2351,2458,2642,2671,2726],"metal":[18,64,324,348,385,451,467,582,690,701,767,776,787,867,869,963,1001,1029,1065,1076,1104,1140,1145,1227,1256,1392,1427,1441,1534,1556,1844,2188,2217,2300,2403,2416,2434,2449,2476,2502],"rare":[18,38,140,152,183,225,245,289,315,337,405,417,455,573,763,870,979,1000,1014,1026,1027,1137,1183,1235,1378,1406,1448,1468,1483,1694,1754,2013,2100,2231,2417,2456]},NEWMINE_UNTIL=Date.parse('2026-12-22T15:00:00Z');
function isNewMine(id,k){return Date.now()<NEWMINE_UNTIL&&NEWMINE[k]&&NEWMINE[k].indexOf(id)>=0}
function newMinesNote(){if(Date.now()>=NEWMINE_UNTIL||!alive())return;try{if(localStorage.getItem('ea_mines1208'))return;localStorage.setItem('ea_mines1208','1')}catch(e){return}
  const d=document.createElement('div');d.className='ea-mines';const ks=['iron','metal','rare'];
  d.innerHTML='<div class="mn-c"><small>WORLD NEWS</small><b>新しい鉱山が見つかりました</b><p>世界のあちこちで、鉄鉱石・非鉄金属・レアメタルがとれる州が増えました。地図で光っている州を開拓・占領すると手に入ります。</p><div class="mn-n">'+ks.map((k,i)=>'<button data-mk="'+k+'" style="--d:'+(0.18+i*0.08)+'s"><i style="background:'+RESC[k]+'"></i><span>'+RESN[k]+'</span><b>+'+NEWMINE[k].length+'</b></button>').join('')+'</div><button class="mn-x">あとで</button></div>';
  ($('eaUI')||document.body).appendChild(d);requestAnimationFrame(()=>d.classList.add('on'));H(10);
  const end=()=>{d.classList.remove('on');d.classList.add('out');setTimeout(()=>d.remove(),320)};
  d.querySelector('.mn-x').onclick=end;d.onclick=e=>{if(e.target===d)end()};d.querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>{end();setMode('map');resFind(b.dataset.mk)})}
function resFind(k,flt){if(!alive())return startFound();const ri=RES.indexOf(k);const N=EA.me.n,cap=N.capital,mk=myKey();flt=flt||'all';EA.resHL=k;EA.baseDirty=true;EA.dirty=true;resBanner();
  let L=[];P.forEach(p=>{if(!p||!p.res)return;const v=+p.res[ri]||0;if(v<=0.05||(k==='food'&&v<1))return;const o=ownerOf(p.id);const st=o===mk?'mine':o==='x'?(EA.mil.get(p.id)?'mil':'free'):o.startsWith('c:')?'cpu':isAlly(mk,o)?'ally':'other';L.push({id:p.id,v,o,st,km:legKm(cap,p.id)})});
  const cnt={all:L.length,free:L.filter(x=>x.st==='free').length,mine:L.filter(x=>x.st==='mine').length};
  if(flt!=='all')L=L.filter(x=>x.st===flt);L.sort((a,b)=>(Math.round(b.v)-Math.round(a.v))||(a.km-b.km));
  const STN={mine:['自国','good'],free:['開拓できる','gold'],mil:['武装勢力',''],cpu:['CPU',''],ally:['味方',''],other:['ほかの国','']};
  panel('resf:'+k+':'+flt,'<div class="ea-ph"><span class="ea-ui" style="color:'+RESC[k]+'">🔎</span><h3>'+RESN[k]+'がある州<small>地図で光っている州です ・ 首都から近い順</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>'+
    '<div class="ea-chips">'+RES.map(x=>'<button class="ea-chip'+(x===k?' gold':'')+'" data-rfk="'+x+'"><i style="background:'+RESC[x]+'"></i>'+RESN[x]+'</button>').join('')+'</div>'+
    '<div class="ea-chips">'+[['all','全部'],['free','開拓できる'],['mine','自国']].map(([f,t])=>'<button class="ea-chip'+(f===flt?' good':'')+'" data-rff="'+f+'">'+t+' '+cnt[f]+'</button>').join('')+'</div>'+
    (L.length?'<div class="ea-list">'+L.slice(0,40).map(x=>{const S=STN[x.st];const d=provResDay(x.id,k);return '<button class="ea-li" data-rfp="'+x.id+'"><span class="ea-ui" style="color:'+RESC[k]+';font-size:12px;font-weight:900">'+(k==='food'?x.v.toFixed(1):'★'.repeat(Math.max(1,Math.min(3,Math.round(x.v)))))+'</span><div class="t"><b>'+esc2(P[x.id].name)+' <span class="ea-chip '+S[1]+'">'+S[0]+'</span>'+(isNewMine(x.id,k)?' <span class="ea-new">NEW</span>':'')+'</b><small>'+(x.st==='mine'?'':esc2(keyName(x.o))+' ・ ')+'首都から約'+Math.round(x.km).toLocaleString()+'km ・ 1日 +'+d.now.toFixed(1)+(d.lv?'':'（'+FACN[d.fac]+'で増える）')+'</small></div>'+ico('pin',16)+'</button>'}).join('')+'</div>':'<p style="font-size:12.5px;opacity:.8">見つかりませんでした</p>')+
    '<div class="ea-row"><button class="ea-b" id="eaRfOff">地図の光を消す</button></div>',true);
  const pn=$('eaPanel');pn.querySelectorAll('[data-rfk]').forEach(b=>b.onclick=()=>resFind(b.dataset.rfk,flt));pn.querySelectorAll('[data-rff]').forEach(b=>b.onclick=()=>resFind(k,b.dataset.rff));
  pn.querySelectorAll('[data-rfp]').forEach(b=>b.onclick=()=>{const p=P[+b.dataset.rfp];closePanel();setMode('map');flyTo(p.lon,p.lat,Math.max(V.s,3));selectProv(p.id)});
  $('eaRfOff').onclick=()=>{resHLoff();closePanel()}}
function resHLoff(){EA.resHL=null;EA.baseDirty=true;EA.dirty=true;resBanner()}
function resBanner(){let b=$('eaResHL');const ui=$('eaUI');if(!ui)return;if(!EA.resHL){if(b)b.remove();return}if(!b){b=document.createElement('div');b.id='eaResHL';ui.appendChild(b)}
  b.innerHTML='<button data-rh="list"><i style="background:'+RESC[EA.resHL]+'"></i>'+RESN[EA.resHL]+'がある州を表示中</button><button data-rh="x">✕</button>';b.onclick=e=>{const x=e.target.closest('[data-rh]');if(!x)return;H(4);x.dataset.rh==='x'?resHLoff():resFind(EA.resHL)}}
ACT.find_res=async(o,say)=>{if(!RESN[o.res])return say('どの資源ですか？');resFind(o.res);return 'opened'};

/* ===== 攻撃されたときの緊急演出 ===== */
EA.alSeen=new Set();EA.alInit=false;
function alertCheck(){const w=EA.world;if(!w||!alive())return;const mk=myKey();const ui=$('eaUI');EA.alHide=EA.alHide||new Set();
  const B=(w.battles||[]).filter(b=>b.kind==='war'&&b.def===mk&&b.att!==mk);
  const myP=new Set(myLands().map(l=>l.id));
  const E=(w.armies||[]).filter(a=>a.status==='move'&&a.k!==mk&&isWar(mk,a.k)&&a.path&&a.path.slice(Math.max(0,a.step-1)).some(p=>myP.has(p)));
  const cur=new Set(B.map(b=>'b'+b.prov).concat(E.map(a=>'a'+a.id)));
  if(!EA.alInit){EA.alInit=true;cur.forEach(x=>EA.alSeen.add(x))}
  const fresh=[...cur].filter(x=>!EA.alSeen.has(x));EA.alSeen.forEach(x=>{if(!cur.has(x)){EA.alSeen.delete(x);EA.alHide.delete(x)}});fresh.forEach(x=>EA.alSeen.add(x));
  const vis=[...cur].filter(x=>!EA.alHide.has(x));
  if(ui)ui.classList.toggle('alarm',B.length>0&&vis.some(x=>x[0]==='b'));let bn=$('eaAlert');
  if(vis.length){if(!bn&&ui){bn=document.createElement('div');bn.id='eaAlert';ui.appendChild(bn)}
    const vb=B.filter(b=>!EA.alHide.has('b'+b.prov)),ve=E.filter(a=>!EA.alHide.has('a'+a.id));
    let txt,go;if(vb.length){const b0=vb[0];txt='攻撃を受けています：'+(P[b0.prov]?P[b0.prov].name:'')+(vb.length>1?' ほか'+(vb.length-1)+'州':'')+' ・ '+keyName(b0.att);go=b0.prov}
    else{const a0=ve[0];const tgt=a0.path.slice(Math.max(0,a0.step-1)).find(p=>myP.has(p));const n=Object.values(a0.units||{}).reduce((s,v)=>s+(+v||0),0);txt='敵軍が接近中：'+keyName(a0.k)+'（'+n+'部隊）→ '+(P[tgt]?P[tgt].name:'')+(ve.length>1?' ほか'+(ve.length-1)+'軍':'');go=tgt}
    bn.innerHTML='<button class="al-go"><b>⚠</b> '+esc2(txt)+'</button><button class="al-x" aria-label="とじる">✕</button>';
    bn.querySelector('.al-go').onclick=()=>{H(6);const p=P[go];if(!p)return;closePanel();setMode('map');flyTo(p.lon,p.lat,Math.max(V.s,3));selectProv(p.id)};
    bn.querySelector('.al-x').onclick=()=>{H(4);vis.forEach(x=>EA.alHide.add(x));bn.remove();if(ui)ui.classList.remove('alarm')}}
  else if(bn)bn.remove();
  const fb=fresh.filter(x=>x[0]==='b'),fa=fresh.filter(x=>x[0]==='a');
  if(fb.length){const b=B.find(z=>'b'+z.prov===fb[0]);if(b)emergency(b,fb.length)}
  else if(fa.length){const a=E.find(z=>'a'+z.id===fa[0]);if(a){const tgt=a.path.slice(Math.max(0,a.step-1)).find(p=>myP.has(p));emergency({prov:tgt,att:a.k,approach:a},fa.length)}}}
function siren(){let i=0;const t=setInterval(()=>{BL(i%2?660:880,.28,.09,'sawtooth');if(++i>=8)clearInterval(t)},300)}
function emergency(b,n){const p=P[b.prov];if(!p)return;const ui=$('eaUI');if(!ui||!ui.classList.contains('on')||document.hidden)return;if(document.querySelector('.ea-emg'))return;H([300,120,300,120,500]);siren();
  const d=document.createElement('div');d.className='ea-emg';d.innerHTML='<button class="emg-x" aria-label="とじる">✕</button><div class="ic">🚨</div><h2>緊急事態</h2><p>'+(b.approach?esc2(keyName(b.att))+' の軍が<br><b>'+esc2(p.name)+'</b> に向かっています！':'<b>'+esc2(p.name)+'</b> が<br>'+esc2(keyName(b.att))+' に攻撃されています！')+(n>1?'<br>（ほか'+(n-1)+'州も攻撃を受けています）':'')+'</p><div class="row"><button class="go">🛡 防衛に向かう</button><button class="no">地図で見る</button></div>';
  document.body.appendChild(d);const close=()=>d.remove();const tm=setTimeout(close,9000);d.querySelector('.emg-x').onclick=()=>{clearTimeout(tm);close()};d.onclick=e=>{if(e.target===d){clearTimeout(tm);close()}};
  d.querySelector('.go').onclick=()=>{clearTimeout(tm);close();closePanel();setMode('map');flyTo(p.lon,p.lat,Math.max(V.s,3));sendArmyList(b.prov)};
  d.querySelector('.no').onclick=()=>{clearTimeout(tm);close();closePanel();setMode('map');flyTo(p.lon,p.lat,Math.max(V.s,3));selectProv(p.id)}}

/* ランキングの行をタップ → その国・連合軍を見る */
document.addEventListener('click',async e=>{const r=e.target.closest&&e.target.closest('#eaPanel [data-rkk]');if(r){e.stopPropagation();H(5);const k=r.dataset.rkk;const N=(EA.nat||{})[k];const pid=N&&N.capital!=null?N.capital:(()=>{let x=null;EA.ownMap.forEach((kk,id)=>{if(kk===k&&x==null)x=id});return x})();if(pid==null||!P[pid])return advSay('この国の場所が見つかりませんでした');const p=P[pid];closePanel();setMode('map');flyTo(p.lon,p.lat,Math.max(V.s,2.8));selectProv(pid);return}
  const a=e.target.closest&&e.target.closest('#eaPanel [data-alv]');if(a&&!e.target.closest('button')){e.stopPropagation();H(5);const here=panelGuard(),I=await rpc('geo_alli_info',{p_aid:+a.dataset.alv},true);if(!here()||!I?.ok||$('eaModal').classList.contains('on'))return;const m=$('eaModal');
    m.innerHTML='<div class="ea-mc"><div class="ea-ev-b"><h4>'+alliTag(I)+' '+esc2(I.name)+'</h4><p style="font-size:12px;opacity:.8">Lv'+(I.lv||1)+' ・ '+(I.members||[]).length+' / 10か国 ・ '+(I.prov||0)+'州'+(I.motto?'<br>「'+esc2(I.motto)+'」':'')+'</p><div class="ea-list" style="max-height:46vh;overflow:auto">'+(I.members||[]).map(x=>'<button class="ea-li" data-amc="'+x.cap+'">'+flagImg(x.flag,26,17)+'<div class="t"><b>'+esc2(x.full)+'</b><small>'+({leader:'👑 リーダー',officer:'⭐ 幹部',member:'メンバー'}[x.role]||'')+' ・ '+esc2(x.leader||'')+' ・ '+x.prov+'州</small></div>'+ico('pin',14)+'</button>').join('')+'</div><div class="ea-row"><button class="ea-b big" id="eaNo">とじる</button></div></div></div>';
    m.classList.add('on');$('eaNo').onclick=closeModal;m.querySelectorAll('[data-amc]').forEach(b=>b.onclick=()=>{const p=P[+b.dataset.amc];closeModal();if(!p)return;closePanel();setMode('map');flyTo(p.lon,p.lat,Math.max(V.s,2.8));selectProv(p.id)})}},true);

/* ===== 古代兵器（ワールドボス） ===== */
let BOSSES=[];const BIM={};function bImg(k){const src=IMG['boss_'+k];if(!src)return null;let im=BIM[k];if(!im){im=new Image();im.onload=()=>EA.dirty=true;im.src=src;BIM[k]=im}return im.complete&&im.naturalWidth?im:null}
const BOSSK={golem:{ic:'🗿',c:'#d8b27f',t:'大地を砕く古代の巨人兵器。守りがとても固い（ダメージが入りにくい）'},dragon:{ic:'🐉',c:'#ff5a3c',t:'炎を吐く機械仕掛けの竜。反撃がはげしい（軍の被害が大きい）'},kraken:{ic:'🦑',c:'#5ab0ff',t:'海から現れた巨大な獣。体力がとても多い'}};
const bossAt=pid=>(EA.world&&EA.world.boss||[]).find(b=>b.prov===pid);
let radRequest=0,radChecked=0;
async function refreshRad(){
  const scope=generation,request=++radRequest;
  const r=await rpc('geo_rad_list',{},true);
  if(scope!==generation||request!==radRequest||!Array.isArray(r))return;
  radChecked=Date.now();
  const before=EA.rad||new Set(),ids=new Set(r.filter(id=>P[id]));
  if(before.size===ids.size&&r.every(id=>before.has(id)))return;
  EA.rad=ids;EA.dirty=true;
  if(EA.panelKey==='prov:'+EA.sel&&before.has(EA.sel)!==ids.has(EA.sel))selectProv(EA.sel,EA.provTab,true)
}
let radPat=null;
function radPattern(g){
  // 汚染された州：くすんだ黄土色の斜線。どの拡大でも見分けられる濃さにする。
  if(radPat)return radPat;
  try{const c=document.createElement('canvas');c.width=c.height=10;const x=c.getContext('2d');
    x.strokeStyle='rgba(214,176,72,.55)';x.lineWidth=1.6;x.beginPath();x.moveTo(-2,12);x.lineTo(12,-2);x.moveTo(-2,2);x.lineTo(2,-2);x.moveTo(8,12);x.lineTo(12,8);x.stroke();
    radPat=g.createPattern(c,'repeat')}catch(e){radPat='rgba(214,176,72,.3)'}
  return radPat
}
function drawRad(g,s,vis){
  if(!EA.rad?.size)return;
  const pat=radPattern(g),lw=1.4/s;
  if(pat&&pat.setTransform&&typeof DOMMatrix!=='undefined'){try{pat.setTransform(new DOMMatrix().scale(1/s))}catch(e){}}
  g.save();
  for(const id of EA.rad){const p=P[id];if(!p||!vis(p))continue;
    g.fillStyle='rgba(84,64,36,.34)';g.fill(p.path);
    g.fillStyle=pat;g.fill(p.path);
    g.strokeStyle='rgba(232,192,84,.75)';g.lineWidth=lw;g.setLineDash&&g.setLineDash([4/s,3/s]);g.stroke(p.path)}
  g.setLineDash&&g.setLineDash([]);g.restore()
}
function drawBosses(g,now){BOSSES=[];const L=(EA.world&&EA.world.boss)||[];for(const b of L){const p=P[b.prov];if(!p)continue;const x=wrapX(p.lx),y=sy(p.ly)-6;if(x<-60||x>V.w+60||y<-60||y>V.h+60)continue;const K=BOSSK[b.kind]||BOSSK.golem;const t=atlasMotion.matches?0:now;
    const R=24+Math.min(10,b.lv*2);const pulse=1+Math.sin(t*2)*.035;
    g.save();g.globalAlpha=.18+Math.sin(t*2)*.055;g.fillStyle=K.c;g.beginPath();g.arc(x,y,R*1.7*pulse,0,7);g.fill();g.restore();
    g.lineWidth=1.8;g.strokeStyle=K.c;g.setLineDash([8,5]);g.lineDashOffset=-t*9;g.beginPath();g.arc(x,y,R+7,0,7);g.stroke();g.setLineDash([]);
    g.fillStyle='rgba(20,6,10,.95)';g.beginPath();g.arc(x,y,R,0,7);g.fill();g.lineWidth=3.5;g.strokeStyle='#ffd23f';g.stroke();
    const bi=bImg(b.kind);if(bi){g.save();g.beginPath();g.arc(x,y,R-1.5,0,7);g.clip();const sz=R*2.3;g.drawImage(bi,x-sz/2,y-sz/2+Math.sin(t*2)*1.5,sz,sz);g.restore();g.lineWidth=3.5;g.strokeStyle='#ffd23f';g.beginPath();g.arc(x,y,R,0,7);g.stroke()}
    else{g.font='800 13px sans-serif';g.fillStyle='#ffc670';g.textAlign='center';g.textBaseline='middle';g.fillText('ボス',x,y+.5)}g.textAlign='center';g.textBaseline='middle';
    g.font='900 10px sans-serif';const lb='Lv'+b.lv;const w=g.measureText(lb).width+10;g.fillStyle='#ffd23f';rr(g,x-w/2,y-R-12,w,13,6.5);g.fill();g.fillStyle='#3a1a00';g.fillText(lb,x,y-R-5.3);
    const bw=R*2.4,f=Math.max(0,Math.min(1,b.hp/b.hpmax));g.fillStyle='rgba(0,0,0,.65)';rr(g,x-bw/2,y+R+5,bw,7,3.5);g.fill();g.fillStyle=f>.5?'#ff4d4d':f>.2?'#ff9a3c':'#ffd23f';rr(g,x-bw/2+1,y+R+6,(bw-2)*f,5,2.5);g.fill();
    BOSSES.push({x,y,b})}
}
async function bossPanel(b0){H(6);const here=panelGuard(),info=await rpc('geo_boss_info',{p_id:b0.id},true);if(!here())return;const I=info?.id?info:b0;const b=I.id?I:b0;const K=BOSSK[b.kind]||BOSSK.golem;const p=P[b.prov];const f=Math.max(0,Math.min(1,b.hp/b.hpmax));
  const R=I.rank||[];
  panel('boss:'+b.id,'<div class="ea-ph"><span class="ea-ui" style="font-size:22px">'+K.ic+'</span><h3>'+esc2(b.name)+' <span class="ea-chip gold">Lv'+b.lv+'</span><small>'+esc2(p?p.name:'')+' ・ 去るまで <span data-cd="'+b.expires+'">…</span></small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>'+
    '<div class="ea-boss"><div class="ea-boss-ic" style="--bc:'+K.c+'">'+(IMG['boss_'+b.kind]?'<img src="'+IMG['boss_'+b.kind]+'" alt="">':K.ic)+'</div><div class="ea-boss-hp"><div><u style="width:'+(f*100)+'%"></u></div><b>HP '+Math.round(b.hp).toLocaleString()+' / '+Math.round(b.hpmax).toLocaleString()+'</b></div></div>'+
    '<p style="font-size:12px;opacity:.85;line-height:1.6;margin:6px 0">'+esc2(K.t)+'。とても強いので、1つの軍ではまず倒せません。連合軍や同時攻撃でみんなで攻めよう。攻撃した軍は大きな被害を受けます（全滅することも）。</p>'+
    '<div class="ea-sec">🎁 たおしたときの報酬（ダメージが多いほど多い）</div><p style="font-size:12px;opacity:.85;line-height:1.6;margin:0 0 6px">お金 最大 '+fm(20000*b.lv)+' ・ エネルギー・鉄鉱石・非鉄金属・レアメタル ・ 隊長チケット（1位は'+(3+b.lv)+'枚）・ 時間短縮 ・ 勲章 ・ 連合軍の経験値</p>'+
    '<div class="ea-sec">⚔ ダメージランキング <small style="opacity:.7;margin-left:6px">あなた '+(I.mine||0).toLocaleString()+'</small></div>'+
    (!info?.id?'<p class="ea-note">最新の順位を確認できませんでした。</p>':R.length?'<div class="ea-list">'+R.map((r,i)=>'<div class="ea-li'+(r.me?' me':'')+'"><b style="width:22px;text-align:center;color:'+(i<3?['#ffcf4a','#d8e0f0','#e0a070'][i]:'#9fb4c8')+'">'+(i+1)+'</b>'+flagImg(r.flag,24,16)+'<div class="t"><b>'+esc2(r.nm||'？')+'</b></div><b style="color:#ff8a7a">'+(+r.d).toLocaleString()+'</b></div>').join('')+'</div>':'<p style="font-size:12px;opacity:.7">まだだれも攻撃していません。一番乗りをねらおう！</p>')+
    '<div class="ea-row"><button class="ea-b pri big" id="eaBossGo">⚔ 軍を送って攻撃する</button></div><div class="ea-row"><button class="ea-b" id="eaBossMap">'+ico('pin')+'場所を見る</button>'+(EA.alli&&!EA.alli.none?'<button class="ea-b" id="eaBossRally">📣 連合軍で招集</button>':'')+'</div>',true);
  const update=document.createElement('button');update.className='ea-b';update.style.cssText='width:100%;height:44px;margin:6px 0';update.textContent='HPと順位を更新';
  update.onclick=async()=>{update.disabled=true;try{await bossPanel(b)}finally{update.disabled=false}};
  $('eaBossGo').parentElement.before(update);
  $('eaBossGo').onclick=()=>sendArmyList(b.prov);$('eaBossMap').onclick=()=>{closePanel();setMode('map');flyTo(p.lon,p.lat,Math.max(V.s,3))};
  const rl=$('eaBossRally');if(rl)rl.onclick=()=>{H(6);rallyStart(b.prov)}}
setTimeout(()=>{try{if(EA._t)EA._t.bossPanel=bossPanel}catch(e){}},0);

/* 古代兵器が出現したときのお知らせ */
EA.bossSeen=null;
function bossWatch(){const L=(EA.world&&EA.world.boss)||[];if(EA.bossSeen==null){EA.bossSeen=new Set(L.map(b=>b.id));return}
  const nw=L.filter(b=>!EA.bossSeen.has(b.id));L.forEach(b=>EA.bossSeen.add(b.id));if(!nw.length)return;const b=nw[0];const ui=$('eaUI');if(!ui||!ui.classList.contains('on')||document.hidden||document.querySelector('.ea-emg'))return;
  const K=BOSSK[b.kind]||BOSSK.golem;const p=P[b.prov];H([120,60,120]);try{BL(180,.5,.12,'sawtooth');setTimeout(()=>BL(140,.7,.12,'sawtooth'),450)}catch(e){}
  const d=document.createElement('div');d.className='ea-emg ea-bossin';d.innerHTML=(IMG.boss_emblem?'<img class="emb" src="'+IMG.boss_emblem+'" alt="">':'<div class="ic">'+K.ic+'</div>')+'<h2>古代兵器 出現</h2>'+(IMG['boss_'+b.kind]?'<img class="bim" src="'+IMG['boss_'+b.kind]+'" alt="">':'')+'<p><b>'+esc2(b.name)+'（Lv'+b.lv+'）</b>が<br>'+esc2(p?p.name:'')+' にあらわれた！<br><small>3時間で去ってしまう。みんなで倒して報酬をゲットしよう</small></p><div class="row"><button class="go">⚔ 見に行く</button><button class="no">あとで</button></div>';
  document.body.appendChild(d);const close=()=>d.remove();const tm=setTimeout(close,10000);d.querySelector('.no').onclick=()=>{clearTimeout(tm);close()};
  d.querySelector('.go').onclick=()=>{clearTimeout(tm);close();if(!p)return;closePanel();setMode('map');flyTo(p.lon,p.lat,Math.max(V.s,3));const here=panelGuard();setTimeout(()=>{if(here()&&!$('eaModal').classList.contains('on')&&bossAt(p.id)?.id===b.id)bossPanel(b)},atlasMotion.matches?0:700)}}
/* 国から手を打つ場所へ直接移動する。値は直近の国情報だけで試算。 */
function nationReport(hours=24){
  $('eaAdv')?.remove();
  if(!alive())return startFound();
  const {n,st={}}=EA.me;
  const rows=RES.map(k=>{
    const value=+n.res?.[k]||0,net=(st.prod?.[k]||0)-(st.need?.[k]||0);
    return {k,value,net,limit:net<0?24*value/-net:Infinity,estimate:Math.min(resCap(),Math.max(0,value+net*hours/24))}
  });
  const net=(st.inc_h||0)-(st.up_h||0),alerts=[];
  const timed=h=>h<=0?'不足中':h<1?'1時間以内に不足':'約'+Math.floor(h)+'時間で不足';
  if(+n.money<0||net<0&&n.money/-net<=hours)alerts.push(['land','国庫',timed(+n.money<0?0:n.money/-net)]);
  for(const r of rows.sort((a,b)=>a.limit-b.limit))if(r.limit<=hours)alerts.push([r.k,RESN[r.k],timed(r.limit)]);
  const battles=(EA.world.battles||[]).filter(x=>x.att===myKey()||x.def===myKey());
  const display=v=>v.toLocaleString('ja-JP',{maximumFractionDigits:1});
  const action=(key,ic,label,val,warn=false)=>'<button type="button" data-brief="'+key+'" class="ea-br-action'+(warn?' urgent':'')+'">'+ico(ic,17)+'<b>'+esc2(label)+'</b><span>'+esc2(val)+'</span>'+ico('back',15)+'</button>';
  const name=esc2(n.full_name);
  panel('brief','<div class="ea-ph"><h3>国の状況<small>'+name+' ・ '+esc2(wName())+'</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>'+
    '<div class="ea-brief"><div class="ea-br-money"><small>国庫の見込み</small><b>'+fm(+n.money+hours*net)+'</b><span>'+(net>0?'＋':'')+fm(net)+'／時</span></div>'+
    '<div class="ea-br-term">'+[6,12,24].map(h=>'<button data-term="'+h+'" aria-pressed="'+(h===hours)+'">'+h+'時間後</button>').join('')+'</div>'+
    (battles.length?action('battle','sword','交戦中',battles.length+'か所',true):'')+
    alerts.map(([key,name,desc])=>action(key,key==='land'?'coin':key,name,desc,true)).join('')+
    '<div class="ea-br-stocks"><div><span>資源</span><span>現在</span><span>１日の収支</span><span>'+hours+'時間後</span></div>'+
    rows.map(r=>'<button data-brief="'+r.k+'"><span style="color:'+RESC[r.k]+'">'+ico(r.k,14)+RESN[r.k]+'</span><span>'+display(r.value)+(r.value>=resCap()-0.5?'<em class="ea-capmax">上限</em>':'')+'</span><span>'+(r.net>0?'＋':'')+display(r.net)+'</span><b class="'+(r.limit<=hours?'loss':'')+'">'+display(r.estimate)+'</b></button>').join('')+
    '</div><p>いまの収支が続いた場合の目安です。資源をタップすると、増やす方法を確認できます。</p>'+
    action('mkt','shop','市場','資源を売買')+action('find','pin','州を探す','地名・国名から')+
    action('army','sword','軍の配備',myArm().length+'軍')+action('tech','tech','研究',n.research?'研究中':maxFac('lab')?'次の研究を選ぶ':'研究所を建てる')+
    (EA.me.mission?action('mis','flag','次の一手',EA.me.mission.t):'')+'</div>',true);
  const p=$('eaPanel');
  for(const b of p.querySelectorAll('[data-term]'))b.onclick=()=>nationReport(+b.dataset.term);
  for(const b of p.querySelectorAll('[data-brief]'))b.onclick=()=>{
    const k=b.dataset.brief;
    if(!alive())return closePanel();
    if(RES.includes(k))return resDetail(k);
    if(k==='find')return provinceSearch();
    if(k==='mis')return EA.me.mission?missionDetail():nationReport(hours);
    if(k==='battle'){
      const point=battles[0]?.prov;
      if(P[point]&&EA.world.sight?.includes(point)){setMode('map');flyTo(P[point].lon,P[point].lat,5);return selectProv(point)}
      return openArmy('rep')
    }
    if(k==='army')return openArmy('list');
    openLand(k==='land'?'home':k==='tech'&&!maxFac('lab')?'build':k)
  };
}
const availableLand=id=>ownerOf(id)==='x'&&!EA.mil.get(id)&&!EA.claims.has(id)&&!EA.rad?.has(id);
function provinceSearch(){
  $('eaAdv')?.remove();
  if(!ready||!EA.world)return;
  const founding=!alive();
  const heading=founding?'建国できる州':'州を探す';
  const choices=founding?[['all','すべて'],['port','海ぞい'],['iron','鉄鉱石'],['rare','レアメタル']]:[['all','すべて'],['mine','自国'],['expand','開拓候補'],['port','海ぞい']];
  panel('locations','<div class="ea-ph">'+ico('pin',22)+'<h3>'+heading+'<small>'+esc2(wName())+' ・ '+(founding?'建国前に州の情報を確認できます':'州を選ぶと地図に移動します')+'</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>'+
    '<input class="ea-in" type="search" id="eaPlace" maxlength="40" aria-label="州名・国名で検索" placeholder="州名や国名を入力　例：日本">'+
    '<div class="ea-br-term">'+choices.map(([k,t])=>'<button data-area="'+k+'">'+t+'</button>').join('')+'</div>'+
    '<div class="ea-area-count" aria-live="polite"></div><div id="eaResults"></div>',true);
  const root=$('eaPanel'),list=$('eaResults'),field=$('eaPlace'),tabs=root.querySelectorAll('[data-area]');
  const norm=v=>String(v||'').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));
  const names=P.map(p=>norm([p.name,p.cn,p.cc].join(' ')));
  let filter='all',count=18;
  function draw(){
    const q=norm(field.value.trim());
    for(const b of tabs)b.setAttribute('aria-pressed',String(filter===b.dataset.area));
    const mk=myKey(),towns=P.filter(p=>{
      if(founding&&!availableLand(p.id))return false;
      if(filter==='mine'&&ownerOf(p.id)!==mk||filter==='port'&&!p.coast)return false;
      if(filter==='expand'&&(!availableLand(p.id)||!adjMine(p.id)))return false;
      if(RES.includes(filter)&&!p.res?.[RES.indexOf(filter)])return false;
      if(q&&!names[p.id].includes(q)&&!norm(keyName(ownerOf(p.id))).includes(q))return false;
      return true
    });
    towns.sort((a,b)=>+(!founding&&ownerOf(b.id)===mk)-+(!founding&&ownerOf(a.id)===mk)||b.gdp-a.gdp||a.id-b.id);
    root.querySelector('.ea-area-count').textContent=towns.length?towns.length.toLocaleString()+'州 ・ '+(founding?'GDP順':'自国を優先、GDP順'):'該当する州がありません。検索条件を変えてみてね。';
    list.innerHTML=towns.slice(0,count).map(p=>{
      const k=ownerOf(p.id),state=EA.rad?.has(p.id)?'汚染中':EA.mil.get(p.id)?'武装勢力':EA.claims.has(p.id)?'開拓中':k.startsWith('c:')?'CPU '+keyName(k):keyName(k);
      return '<button data-location="'+p.id+'"><span><strong>'+esc2(p.name)+'</strong><small>'+esc2(p.cn)+' ・ '+esc2(TERN[p.terr])+(p.coast?' ・ 海ぞい':'')+'</small></span><b>'+esc2(founding?fm(p.gdp):state)+'</b>'+ico('back',15)+'</button>'
    }).join('')+(count<towns.length?'<button class="ea-b" data-next>さらに表示</button>':'');
  }
  field.oninput=()=>{count=18;draw()};
  for(const b of tabs)b.onclick=()=>{filter=b.dataset.area;count=18;draw()};
  list.onclick=e=>{
    if(e.target.closest('[data-next]')){count+=18;draw();return}
    const b=e.target.closest('[data-location]');if(!b)return;
    const p=P[+b.dataset.location];if(founding===alive())return closePanel();
    if(founding&&!availableLand(p.id)){draw();toast('この州は建国できなくなりました');return}
    closePanel();setMode('map');flyTo(p.lon,p.lat,5);
    if(founding){EA.found={step:1};foundPick(p.id)}else selectProv(p.id)
  };
  draw()
}

/* ---------- 建国 ---------- */
function startFound(){if(!me){toast('ログインしてね');return}if(alive()){EA.found=null;openLand('home');return}if(!EA.me){toast('読みこみ中です。少し待ってね');return}
  if(!EA.wpicked&&EA.worlds&&(!EA.worlds.has||isPlayerWorld())&&(EA.worlds.worlds||[]).length>1){worldPicker(startFound);return}
  closePanel();EA.found={step:1};EA.pol=true;setMode('map');missionCard();timersDock();hint('ベージュの州をタップ ・ 右上から検索');
  if(V.s<1.6){const m=merc(137,36);V.cx=m[0];V.cy=m[1];V.s=2.2;clampV()}EA.dirty=true;
  advSay('建国できるのは、まだ誰も治めていない土地（ベージュ）です。赤いドクロの武装勢力やCPUの都市国家の土地はえらべません',null,5200)}
function foundPick(id){$('eaAdv')?.remove();const p=P[id];const k=ownerOf(id);EA.sel=id;EA.dirty=true;H(6);const ml=EA.mil.get(id);const cl=EA.claims.get(id);const ok=availableLand(id);
  panel('fp:'+id,'<div class="ea-ph"><span class="ea-dot" style="background:'+(ok?XCOL:keyColor(k))+'"></span><h3>'+esc2(p.name)+'<small>'+esc2(p.cn)+' ・ '+TERN[p.terr]+(p.coast?' ・ 海ぞい':'')+'</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div><div class="ea-grid"><div><small>人口</small><b>'+fp(p.pop)+'</b></div><div><small>GDP（年）</small><b>'+fm(p.gdp)+'</b></div><div><small>税収の目安／日</small><b>'+fm(p.gdp*.25*.85)+'</b></div><div><small>面積</small><b>'+p.area.toLocaleString()+'km²</b></div></div>'+resChips(p.res,id)+
    (ok?'<p style="font-size:12px;opacity:.8;margin:6px 0">ここから、となりの土地を開拓したり、武装勢力を倒したりして国を広げていきます。'+(p.coast?'海ぞいなので造船所で海の向こうにも行けます。':'')+'</p><div class="ea-row"><button class="ea-b pri big shine" id="eaHere">'+ico('flag')+'この土地で建国する</button></div>':'<p style="font-size:12.5px;opacity:.85">'+(EA.rad?.has(id)?'汚染中で建国できません':k.startsWith('u:')?'ここにはもう国があります':k.startsWith('c:')?'ここは'+esc2(keyName(k))+'（CPU）の土地です':ml?'武装勢力がいる土地です':'ほかの国が開拓中です')+'。ベージュの土地をえらんでね。</p>')+'<div class="ea-row"><button class="ea-b" id="eaOtherPlace">ほかの候補を探す</button></div>');
  $('eaOtherPlace').onclick=provinceSearch;
  const b=$('eaHere');if(b)b.onclick=()=>{if(!availableLand(id))return foundPick(id);EA.found={step:2,prov:id};hint(null);foundForm()}}
function foundForm(){const F=EA.found;const N=F.edit&&EA.me&&EA.me.n;
  if(N&&F.flag==null){
    F.flag=N.flag?JSON.parse(JSON.stringify(N.flag)):null;
    const suffix=SUFFIX.find(s=>N.name+s===N.full_name);
    F.custom=suffix==null;F.suf=suffix||'';
  }
  const group=(k,label,summary='')=>'<details class="ea-config" data-section="'+k+'"'+(F.sections?.includes(k)?' open':'')+'><summary>'+label+'<small>'+esc2(summary)+'</small></summary>';
  F.name=F.name??(N?N.name:'');F.suf=F.suf??(N?'':'共和国');F.full=F.full??(N?N.full_name:'');F.gov=F.gov||(N?N.gov:'rep');F.title=F.title||(N?N.title:'大統領');F.color=F.color||(N?N.color:NATPAL[Math.floor(Math.random()*NATPAL.length)]);F.flag=F.flag||{p:'h3',c:['#e63946','#ffffff','#1d3557'],e:'star',ec:'#ffd23f'};F.motto=F.motto??(N?N.motto||'':'');
  const fl=F.flag;const COLS=['#e63946','#ffffff','#1d3557','#ffd23f','#2a9d8f','#000000','#f4a261','#3a86ff','#8338ec','#06d6a0','#ff006e','#8d0801'];
  const full=()=>F.custom?F.full:(F.name||'○○')+(F.suf||'');
  panel('found','<div class="ea-ph"><h3>'+(F.edit?'国の設定':'建国する')+'<small>'+(F.edit?'':'場所：'+esc2(P[F.prov].name))+'</small></h3><button class="ea-b" data-x>'+ico('x')+'</button></div>'+
    '<div style="display:flex;gap:12px;align-items:center;margin:4px 0 10px"><canvas id="eaFlagPv" width="150" height="100" style="width:96px;height:64px;border-radius:5px;box-shadow:0 0 0 1px rgba(255,255,255,.3)"></canvas><div><b id="eaFullPv" style="font-size:17px">'+esc2(full())+'</b><div style="font-size:12px;opacity:.75">'+esc2(F.title)+' '+esc2(me&&me.name||'')+'</div></div></div>'+
    '<label class="ea-sec" for="eaNm">国名（12文字まで）</label><input autocomplete="off" class="ea-in" id="eaNm"  maxlength="12" value="'+esc2(F.name)+'" placeholder="例：アツマル">'+
    group('name',F.edit?'正式名称と元首':'国のしくみ',F.edit?F.title:GOV[F.gov][0])+
    '<div class="ea-sec">正式名称</div><div class="ea-chips">'+SUFFIX.map(s=>'<button class="ea-chip'+(!F.custom&&F.suf===s?' on':'')+'" data-suf="'+s+'">'+s+'</button>').join('')+'<button class="ea-chip'+(F.custom?' on':'')+'" data-suf="__">自由に入力</button></div>'+(F.custom?'<input class="ea-in" id="eaFull" aria-label="正式名称" maxlength="24" value="'+esc2(F.full)+'">':'')+
    (F.edit?'':'<div class="ea-sec">政治体制</div><div class="ea-sel">'+Object.keys(GOV).map(g=>'<button data-gv="'+g+'" class="'+(F.gov===g?'on':'')+'"><b>'+GOV[g][0]+'</b><small>'+GOV[g][1]+'</small></button>').join('')+'</div>')+
    '<div class="ea-sec">元首の呼び名</div><div class="ea-chips">'+TITLES.map(t=>'<button class="ea-chip'+(F.title===t?' on':'')+'" data-ti="'+t+'">'+t+'</button>').join('')+'</div>'+
    '</details>'+group('flag','国旗と領土の色')+
    '<div class="ea-sec">地図での国の色</div><div class="ea-sw">'+NATPAL.map(c=>'<button data-col="'+c+'" class="'+(F.color===c?'on':'')+'" style="background:'+c+'"></button>').join('')+'</div>'+
    '<div class="ea-sec">国旗：もよう</div><div class="ea-chips">'+[['h3','横3色'],['v3','縦3色'],['h2','横2色'],['cross','十字'],['diag','ななめ'],['tri','三角'],['border','わく']].map(([k,n])=>'<button class="ea-chip'+(fl.p===k?' on':'')+'" data-fp="'+k+'">'+n+'</button>').join('')+'</div>'+
    [0,1,2].map(i=>'<div class="ea-sec">国旗：色'+(i+1)+'</div><div class="ea-sw">'+COLS.map(c=>'<button data-fc="'+i+'|'+c+'" class="'+(fl.c[i]===c?'on':'')+'" style="background:'+c+'"></button>').join('')+'</div>').join('')+
    '<div class="ea-sec">国旗：しるし</div><div class="ea-chips">'+[['none','なし'],['star','星'],['circle','円'],['moon','月'],['sun','太陽'],['dia','ひし形']].map(([k,n])=>'<button class="ea-chip'+(fl.e===k?' on':'')+'" data-fe="'+k+'">'+n+'</button>').join('')+'</div>'+
    '</details>'+group('motto','国のモットー','任意')+
    '<label for="eaMotto" class="ea-sec">国のモットー（なくてもOK）</label><div style="display:flex;gap:8px;align-items:center"><input class="ea-in" id="eaMotto" maxlength="40" style="flex:1;min-width:0" value="'+esc2(F.motto)+'" placeholder="例：みんなで集まれば強くなる"><button class="ea-chip" id="eaMottoRnd" type="button" style="flex:none">おまかせ</button></div></details>'+
    '<div class="ea-row" style="margin-top:14px"><button class="ea-b pri big shine" id="eaDoFound">'+(F.edit?'保存する':'建国する！')+'</button></div>',true);
  const pv=$('eaFlagPv').getContext('2d');pv.clearRect(0,0,150,100);flagDraw(pv,fl,150,100);
  const pnl=$('eaPanel');
  const re=()=>{
    F.sections=[...pnl.querySelectorAll('details[open]')].map(el=>el.dataset.section);
    const y=pnl.scrollTop;foundForm();pnl.scrollTop=y;
  };
  const shades={'#e63946':'赤','#ffffff':'白','#1d3557':'紺','#ffd23f':'黄','#2a9d8f':'青緑','#000000':'黒','#f4a261':'橙','#3a86ff':'青','#8338ec':'紫','#06d6a0':'緑','#ff006e':'ピンク','#8d0801':'深紅','#ff5a4e':'朱色','#ff9f1c':'オレンジ','#3ddc97':'緑','#2ec4ff':'水色','#4361ee':'青','#9b5de5':'紫','#f15bb5':'ピンク','#00bbf9':'空色'};
  pnl.querySelectorAll('[data-col],[data-fc]').forEach(b=>{
    const [i,col]=b.dataset.fc?.split('|')||['',b.dataset.col];
    b.setAttribute('aria-label',(i===''?'領土の色':'国旗の色'+(+i+1))+' '+(shades[col]||col));
    b.setAttribute('aria-pressed',String(b.classList.contains('on')))
  });
  $('eaNm').oninput=e=>{F.name=e.target.value;$('eaFullPv').textContent=full()};if($('eaFull'))$('eaFull').oninput=e=>{F.full=e.target.value;$('eaFullPv').textContent=full()};$('eaMotto').oninput=e=>F.motto=e.target.value;const _mr=$('eaMottoRnd');if(_mr)_mr.onclick=()=>{const L='知恵こそ国の礎,守りに明日の光あり,信頼が国を強くする,一歩先に勝機あり,繁栄は協力から,備えが未来を守る,焦らず機を見極めよ,平和こそ最大の宝,民の声は国の力,小さな策が大局を変える,同盟は未来への橋,築く力は守る力,強さとは選べること,豊かさは工夫から,地図の先に夢を描け,一手に未来を託せ,堅実な歩みが国を育てる,技術は明日を開く鍵,国境を越えて知恵を結べ,資源を生かし道を開け,誇りは行動で示せ,勝利より信義を重んじよ,変化を読み好機をつかめ,勇気と知恵で進め,民と共に栄えよ,計画は繁栄の始まり,逆境こそ工夫の時,一国の力は結束に宿る,未来は今日の一手から,静かな決断が道を拓く'.split(',');let v;do{v=L[Math.random()*L.length|0]}while(v===F.motto&&L.length>1);F.motto=v;const mi=$('eaMotto');mi.value=v;mi.classList.remove('ea-mpop');void mi.offsetWidth;mi.classList.add('ea-mpop')};
  pnl.querySelectorAll('[data-suf]').forEach(b=>b.onclick=()=>{if(b.dataset.suf==='__'){F.full=full();F.custom=true}else{F.custom=false;F.suf=b.dataset.suf}re()});
  pnl.querySelectorAll('[data-gv]').forEach(b=>b.onclick=()=>{F.gov=b.dataset.gv;re()});pnl.querySelectorAll('[data-ti]').forEach(b=>b.onclick=()=>{F.title=b.dataset.ti;re()});
  pnl.querySelectorAll('[data-col]').forEach(b=>b.onclick=()=>{F.color=b.dataset.col;re()});pnl.querySelectorAll('[data-fp]').forEach(b=>b.onclick=()=>{fl.p=b.dataset.fp;re()});
  pnl.querySelectorAll('[data-fc]').forEach(b=>b.onclick=()=>{const [i,c]=b.dataset.fc.split('|');fl.c[+i]=c;re()});pnl.querySelectorAll('[data-fe]').forEach(b=>b.onclick=()=>{fl.e=b.dataset.fe;re()});
  $('eaDoFound').onclick=async()=>{const nm=(F.name||'').trim();if(!nm){$('eaNm').focus();toast('国名を入れてね');return}const fu=F.custom?full().trim():nm+(F.suf||'');if(!fu){const field=$('eaFull');if(field){field.closest('details').open=true;field.focus()}toast('正式名称を入れてね');return}_dis('eaDoFound',true);
    const here=panelGuard(),stamp=generation,button=$('eaDoFound');
    if(F.edit){
      const r=await rpc('geo_set',{p:{name:nm,full:fu,flag:fl,color:F.color,title:F.title,motto:F.motto}});
      button.disabled=false;
      if(r?.ok&&stamp===generation){
        if(here()){EA.found=null;advSay('保存しました')}
        await refreshAll();if(here())openLand('home')
      }
      return
    }
    if(!availableLand(F.prov)){EA.found={step:1};hud();toast('この州に建国できません。別の候補を選んでね');return provinceSearch()}
    const r=await rpc('geo_found',{p_prov:F.prov,p_name:nm,p_full:fu,p_flag:fl,p_color:F.color,p_gov:F.gov,p_title:F.title});
    if(!r?.ok||stamp!==generation){button.disabled=false;return}
    if(F.motto)await rpc('geo_set',{p:{motto:F.motto}},true);
    if(stamp!==generation)return;
    const id=F.prov,show=here();
    EA.found=null;hint(null);if(show)closePanel();
    await refreshAll();
    if(show&&stamp===generation&&alive()&&!EA.panelKey)foundFx(fu,id)
  }
}
function foundFx(name,id){const p=P[id];setMode('map');flyTo(p.lon,p.lat,4);try{bzFanfare&&bzFanfare(true)}catch(e){}confettiS(160);H([20,40,20]);fxClaim(id);
  $('eaFx').innerHTML='<div class="ea-found"><small>建国</small><b>'+esc2(name)+'</b><small>'+esc2(p.name)+'に新しい国が生まれた</small></div>';const scope=generation;setTimeout(()=>{if(scope!==generation)return;$('eaFx').innerHTML='';hud();missionCard();timersDock();if(!EA.panelKey&&!$('eaModal').classList.contains('on'))intro()},atlasMotion.matches?900:2900)}

/* ---------- 入る・出る・毎フレーム ---------- */
let pollT=0,uiT=0,lastDraw=0,lastPoll=0,lastMe=0;
function busyWorld(){const w=EA.world;if(!w)return false;const mk=myKey();let c=false;EA.claims.forEach(x=>{if(x[1]===mk)c=true});if(c)return true;if(w.battles.some(b=>b.att===mk||b.def===mk||isAlly(mk,b.att)))return true;return w.armies.some(a=>a.status==='move'&&a.k===mk)}
function mapFrameDelay(){
  if(EA.fx.length)return 42;
  if(!atlasMotion.matches){
    if(EA.plan||EA.target!=null||EA.pickPre?.length)return 55;
    if(BOSSES.length||armyCache?.view?.wars.length||EA.claims.size)return V.s<1.9?145:80
  }
  if(armyCache?.moving||EA.claims.size)return atlasMotion.matches?750:V.s<1.9?230:92;
  return Infinity
}
function soonTimer(){return (EA.timers||[]).some(t=>secLeft(t.d)<90)}
window.earthEnter=async function(){
  build();
  const v=++visit,current=()=>v===visit&&EA.on;
  clearInterval(pollT);clearInterval(uiT);
  changing=ready=resyncing=false;generation++;syncState();
  EA.on=true;$('eaUI').classList.add('on');document.body.classList.add('in-earth');
  let failure='地図を読み込めませんでした';
  try{
    loadUI('地図を読み込んでいます…',.1);
    glInit();setMode(EA.mode||'globe');
    if(!EA.loaded)await loadWorld();
    if(!current())return;
    failure='追加機能を読み込めませんでした';
    loadUI('世界を確認しています…',.4);
    if(!frontier){
      const {createFrontier}=await readWithin(import(extraAttempt?'./earth-frontier.js?v=12&retry='+extraAttempt:'./earth-frontier.js?v=12'));
      if(!current())return;
      frontier=createFrontier({EA,provinces:P,$,ico,esc:esc2,alive,sb,toast,H,SFX,panel,closePanel,confirmEa,openLand,openArmy,openWorld,startFound,switchWorld,wName,isPlayerWorld,navOn,setMode,earthInvite,flagBitmap,resBar,refreshAll,selectProv,pName,fm,rpc,myArm,myLands,findPath,sendArmyList});
    }
    failure='サーバーに接続できませんでした';
    if(!me&&EA.account){clearWorld(1);EA.account=null;EA.worlds=null}
    if(me){
      await loadWid(v);if(!current())return;
      if(!isPlayerWorld()&&!await seedIfNeeded())throw Error('seed');
      if(!current())return;
    }
    failure='最新の世界と国の情報を取得できませんでした';
    loadUI('国と地図を同期しています…',.76);
    await refreshAll();if(!current())return;
    if(!EA.world||!worldOK||(me&&(!EA.me||!nationOK)))throw Error('sync');
    ready=true;loadUI(null);tickUI();EA.dirty=true;if(me&&!alive())frontier?.badge();
  }catch(e){
    if(current()){if(EA.loaded&&!frontier)extraAttempt++;loadUI(failure,-1)}
    return
  }
  if(alive()){const c=P[EA.me.n.capital];if(c){GL.tlon=c.lon;GL.tlat=c.lat;const m=merc(c.lon,c.lat);V.cx=m[0];V.cy=m[1];V.s=2.6;clampV()}const boot=generation;setTimeout(()=>{if(boot!==generation||!current()||EA.panelKey||EA.found||$('eaModal').classList.contains('on'))return;let x=false;try{x=!!localStorage.getItem('ea_explain')}catch(e){}if(!x)explain();else setTimeout(()=>{if(boot===generation&&current()&&!EA.panelKey&&!$('eaModal').classList.contains('on'))newMinesNote()},900)},700)}
  else if(me){const boot=generation;setTimeout(()=>{if(boot!==generation||!current()||alive()||EA.panelKey||EA.found||$('eaModal').classList.contains('on'))return;explain()},600)}
  lastPoll=lastMe=Date.now();clearInterval(pollT);pollT=setInterval(()=>{if(!EA.on||document.hidden||$('eaUI').inert)return;const now=Date.now();if(changing||resyncing||now-lastPoll<5000&&now-lastMe<12000)return;const fast=busyWorld()||soonTimer();if(!waitingWorld&&now-lastPoll>=(fast||!worldOK?5000:15000)){lastPoll=now;refreshWorld()}if(!waitingNation&&now-lastMe>=(!nationOK?6000:fast?12000:30000)){lastMe=now;refreshMe()}},1000);
  clearInterval(uiT);uiT=setInterval(()=>{if(EA.on&&!document.hidden&&!$('eaUI').inert)tickUI()},500)};
window.earthExit=function(){
  visit++;generation++;ready=false;changing=false;
  clearTimeout(EA.bpT);clearTimeout(EA.autoT);clearTimeout(nukeClock);endNukeAim();
  clearInterval(advTy);clearTimeout(advT);$('eaAdv')?.remove();
  EA.found=null;EA.sel=null;EA.multiPick=null;EA.pickPre=null;EA.org=null;
  $('eaFx')?.replaceChildren();$("eaAlert")?.remove();EA.alInit=false;
  nukeBusy=false;nukePending=null;document.querySelectorAll('.ea-emg').forEach(e=>e.remove());
  closePanel();loadUI(null);stopMapMotion();stopGlobeMotion();atlasTravel=atlasWide=null;EA.on=false;cancelAnimationFrame(moneyAnim);frontier?.reset();clearInterval(pollT);clearInterval(uiT);const u=$('eaUI');if(u)u.classList.remove('on');document.body.classList.remove('in-earth');cancelMove();closeModal()};
window.earthStep=function(dt){if(!EA.on||!GL.scene||!GL.mat||!EA.loaded||document.hidden||EA.panelKey==='ax-orbit'||$('eaLoad')?.classList.contains('on'))return;
  // スマホでマップ全体がパネルの下に隠れている間、同じ地球儀を描画し続けない。
  if((EA.panelKey?.startsWith('ax-')||EA.panelKey==='summit'||EA.panelKey?.startsWith('chat:'))&&innerWidth<=640&&
    (EA.mode==='map'||(GL.cw===innerWidth&&GL.ch===innerHeight)))return;
  if(EA.mode==='globe'){
    const frame=performance.now(),elapsed=frame-(GL.lastFrame||0),reduced=atlasMotion.matches;
    if(!GL.pressed&&!reduced&&(Math.abs(GL.vlon)>.15||Math.abs(GL.vlat)>.15)){
      const fade=Math.exp(-10.5*dt),reach=(1-fade)/10.5;
      GL.tlon+=GL.vlon*reach;GL.tlat=Math.max(-70,Math.min(80,GL.tlat+GL.vlat*reach));
      GL.vlon*=fade;GL.vlat*=fade;GL.repaint=true;
    }
    const direct=GL.pressed||reduced||frame<(GL.movingTo||0)&&GL.tdist===GL.dist;
    const factor=direct?1:1-Math.exp(-dt*15);
    GL.lon+=(GL.tlon-GL.lon)*factor;GL.lat+=(GL.tlat-GL.lat)*factor;GL.dist+=(GL.tdist-GL.dist)*factor;
    if(!GL.pressed&&!reduced&&frame>=(GL.holdTo||0)&&!EA.found&&!$('eaPanel').classList.contains('on')&&!$('eaModal').classList.contains('on'))GL.tlon+=dt*1.2;
    const rate=Math.abs(GL.tlon-GL.lon)+Math.abs(GL.tlat-GL.lat)+Math.abs(GL.tdist-GL.dist)*90;
    const fast=frame<(GL.movingTo||0)||rate>1||Math.abs(GL.vlon)>8||Math.abs(GL.vlat)>8;
    if(GL.mat.uniforms.uFast&&GL.mat.uniforms.uFast.value!==fast){
      GL.mat.uniforms.uFast.value=fast;GL.repaint=true;
    }
    // 視点操作中は入力に追従。自転中は約30fps、静止中は時刻と画像の差分だけを描画。
    if(!ovDirty&&!GL.repaint&&GL.cw===innerWidth&&GL.ch===innerHeight&&elapsed<(rate>.32?0:rate>.001?31:1000))return;
    GL.lastFrame=frame;GL.repaint=false;
    const v=ll2v(GL.lon,GL.lat).multiplyScalar(GL.dist);GL.cam.position.copy(v);GL.cam.up.set(0,1,0);GL.cam.lookAt(0,0,0);const cw=Math.max(1,innerWidth),ch=Math.max(1,innerHeight);
    // 初期距離4では縦画面の幅の約92%に収め、下のチャットから少し離す。タップ判定も同じカメラ。
    const lift=Math.round(Math.min(ch*.058,Math.max(0,(ch-.92*cw)/2-150))*Math.min(1,Math.max(0,GL.dist-3)));
    if(GL.cw!==cw||GL.ch!==ch||GL.lift!==lift){
      GL.cw=cw;GL.ch=ch;GL.lift=lift;GL.cam.fov=Math.max(38,2*Math.atan(.281*ch/cw)/D2R);
      GL.cam.setViewOffset(cw,ch,0,lift,cw,ch)}
    if(!GL.sunAt||frame-GL.sunAt>30000){GL.mat.uniforms.uSun.value.copy(sunDir());GL.sunAt=frame}drawOverlay();renderer.render(GL.scene,GL.cam)}
  else{stepMapMotion(dt);const now=performance.now();if(EA.dirty||(EA.mapFinish&&now>=EA.mapFinish)||now-lastDraw>=mapFrameDelay()){EA.dirty=false;lastDraw=now;drawMap()}}};
EA._t={celebrate,popNote,skinShop,vInfo:()=>({V:{cx:V.cx,cy:V.cy,s:V.s,w:V.w,h:V.h},L:myLands().map(l=>[l.id,P[l.id].name,Math.round(wrapX(P[l.id].lx)),Math.round(sy(P[l.id].ly)),P[l.id].bb])}),toggleHome,cpuDip,orgArmy,resPick,explain,setMode,selectProv,foundPick,openLand,openArmy,openDip,openWorld,selectArmy,planMove,flyTo,startFound,showEvent,runCmd,guide,intro,openCmd,facDetail,trainDlg,sendArmyList,scout,missionDetail,refreshAll};
})();
