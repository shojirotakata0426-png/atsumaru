// ===== めかくし福笑い：しくみ（画面に関係しない部分。node でも動く） =====
var TAU=Math.PI*2,DEG=Math.PI/180;
function hs(s){var h=2166136261>>>0;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0}
function rng(s){var a=hs(String(s))||1;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function pick(R,a){return a[Math.floor(R()*a.length)]}
function shuf(R,a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function clamp(v,a,b){return v<a?a:v>b?b:v}
// ----- パーツの名前と「まわしても同じか」 -----
var ROLE={browL:"まゆ（向かって左）",browR:"まゆ（向かって右）",eyeL:"目",eyeR:"目（もうひとつ）",nose:"はな",mouth:"くち",cheekL:"ほっぺ",cheekR:"ほっぺ（もうひとつ）",whL:"ひげ（向かって左）",whR:"ひげ（向かって右）",mus:"くちひげ",mikan:"みかん",spotL:"まろまゆ",spotR:"まろまゆ（もうひとつ）",spot:"おでこのしるし",band:"はちまき"};
function symOf(P){var k=P.k,t=P.st.t;
 if(k==="cheek"||k==="spot")return 2;
 if(k==="eye")return t==="dot"||t==="round"||t==="kira"?2:t==="almond"?1:0;
 if(k==="nose")return t==="dot"||t==="big"?2:0;
 if(k==="mouth")return t==="o"?2:0;
 return 0}
// ----- お面（12種）。座標は 0〜1000 の正方形 -----
var INK="#2b2220";
function P(r,k,x,y,st,a){return{r:r,k:k,x:x,y:y,a:a||0,st:st}}
var FACES=[
 {id:"ofuku",name:"おふく",sub:"ふっくら笑顔",col:"#e58a6e",
  parts:[P("browL","brow",405,395,{w:72,t:12,c:10}),P("browR","brow",595,395,{w:72,t:12,c:10}),P("eyeL","eye",405,475,{t:"arc",r:28}),P("eyeR","eye",595,475,{t:"arc",r:28}),P("nose","nose",500,565,{t:"dot",r:17,col:"#e39a80"}),P("mouth","mouth",500,650,{t:"smile",w:110}),P("cheekL","cheek",360,590,{r:44}),P("cheekR","cheek",640,590,{r:44})],
  vr:{eye:["arc","dot","almond"],mouth:["smile","open","o"]}},
 {id:"yuki",name:"ゆきだるま",sub:"ぼうしは赤いバケツ",col:"#6f93c4",
  parts:[P("browL","brow",410,415,{w:70,t:10,c:8,col:"#7a5236"},15),P("browR","brow",590,415,{w:70,t:10,c:8,col:"#7a5236"},-15),P("eyeL","eye",410,490,{t:"dot",r:25,col:"#2e2c36"}),P("eyeR","eye",590,490,{t:"dot",r:25,col:"#2e2c36"}),P("nose","carrot",515,585,{w:110}),P("mouth","mouth",500,690,{t:"dots",w:150}),P("cheekL","cheek",360,610,{r:40}),P("cheekR","cheek",640,610,{r:40})],
  vr:{eye:["dot","round","kira"],mouth:["dots","smile","o"]}},
 {id:"hitsuji",name:"ひつじ",sub:"2027年は未年",col:"#c9a26b",
  parts:[P("eyeL","eye",440,525,{t:"almond",r:25}),P("eyeR","eye",560,525,{t:"almond",r:25}),P("nose","nose",500,640,{t:"tri",r:24,col:"#6b4a3a"}),P("mouth","mouth",500,712,{t:"cat",w:78}),P("cheekL","cheek",398,630,{r:30}),P("cheekR","cheek",602,630,{r:30})],
  vr:{eye:["almond","dot","arc"],mouth:["cat","smile","o"]}},
 {id:"oni",name:"おに",sub:"節分にはまだ早い",col:"#d9463a",
  parts:[P("browL","brow",410,410,{w:110,t:26,c:-16},15),P("browR","brow",590,410,{w:110,t:26,c:-16},-15),P("eyeL","eye",410,490,{t:"round",r:36}),P("eyeR","eye",590,490,{t:"round",r:36}),P("nose","nose",500,590,{t:"big",r:34,col:"#9e2b24"}),P("mouth","mouth",500,705,{t:"fang",w:170})],
  vr:{eye:["round","almond"],mouth:["fang","open","wavy"]}},
 {id:"tanuki",name:"たぬき",sub:"おなかもまるい",col:"#a8744a",
  parts:[P("browL","brow",385,410,{w:60,t:11,c:8}),P("browR","brow",615,410,{w:60,t:11,c:8}),P("eyeL","eye",390,500,{t:"round",r:27}),P("eyeR","eye",610,500,{t:"round",r:27}),P("nose","nose",500,598,{t:"big",r:28}),P("mouth","mouth",500,672,{t:"cat",w:92}),P("cheekL","cheek",335,620,{r:32}),P("cheekR","cheek",665,620,{r:32})],
  vr:{eye:["round","kira","dot"],mouth:["cat","smile","open"]}},
 {id:"neko",name:"ねこ",sub:"こたつでまるくなる",col:"#e5994c",
  parts:[P("eyeL","eye",385,500,{t:"almond",r:34}),P("eyeR","eye",615,500,{t:"almond",r:34}),P("nose","nose",500,590,{t:"tri",r:20,col:"#e07a86"}),P("mouth","mouth",500,640,{t:"cat",w:84}),P("whL","whisk",300,612,{s:-1,w:120}),P("whR","whisk",700,612,{s:1,w:120})],
  vr:{eye:["almond","arc","round"],mouth:["cat","o","open"]}},
 {id:"daruma",name:"だるま",sub:"ころんでも起きる",col:"#c8352b",
  parts:[P("browL","brow",418,372,{w:104,t:22,c:22}),P("browR","brow",582,372,{w:104,t:22,c:22}),P("eyeL","eye",425,440,{t:"round",r:30}),P("eyeR","eye",575,440,{t:"round",r:30}),P("nose","nose",500,492,{t:"hook",r:24}),P("mus","mus",500,545,{w:150}),P("mouth","mouth",500,598,{t:"smile",w:64})],
  vr:{eye:["round","dot"],mouth:["smile","o","wavy"]}},
 {id:"kitsune",name:"きつね",sub:"お面屋さんの人気者",col:"#e0823a",
  parts:[P("spotL","spot",425,385,{r:20,col:"#c8402a"}),P("spotR","spot",575,385,{r:20,col:"#c8402a"}),P("eyeL","eye",418,480,{t:"arc",r:30}),P("eyeR","eye",582,480,{t:"arc",r:30}),P("nose","nose",500,690,{t:"dot",r:20}),P("mouth","mouth",500,752,{t:"smile",w:72}),P("spot","spot",500,320,{r:13,col:"#c8402a"})],
  vr:{eye:["arc","almond","kira"],mouth:["smile","cat","o"]}},
 {id:"usagi",name:"うさぎ",sub:"耳がながい",col:"#e7a6b4",
  parts:[P("eyeL","eye",425,565,{t:"kira",r:22}),P("eyeR","eye",575,565,{t:"kira",r:22}),P("nose","nose",500,636,{t:"tri",r:16,col:"#e07a86"}),P("mouth","mouth",500,676,{t:"cat",w:62}),P("cheekL","cheek",375,656,{r:36}),P("cheekR","cheek",625,656,{r:36})],
  vr:{eye:["kira","dot","arc"],mouth:["cat","smile","o"]}},
 {id:"fuji",name:"ふじさん",sub:"初夢の一番",col:"#5a7fb8",
  parts:[P("eyeL","eye",425,575,{t:"dot",r:24}),P("eyeR","eye",575,575,{t:"dot",r:24}),P("nose","nose",500,650,{t:"hook",r:22}),P("mouth","mouth",500,735,{t:"open",w:120}),P("cheekL","cheek",360,680,{r:40}),P("cheekR","cheek",640,680,{r:40})],
  vr:{eye:["dot","arc","round"],mouth:["open","smile","wavy"]}},
 {id:"kagami",name:"かがみもち",sub:"てっぺんにみかん",col:"#e0a14a",
  parts:[P("mikan","mikan",500,318,{r:62}),P("eyeL","eye",445,468,{t:"dot",r:18}),P("eyeR","eye",555,468,{t:"dot",r:18}),P("mouth","mouth",500,660,{t:"smile",w:140}),P("cheekL","cheek",385,505,{r:26}),P("cheekR","cheek",615,505,{r:26})],
  vr:{eye:["dot","arc","kira"],mouth:["smile","open","o"]}},
 {id:"tako",name:"たこ",sub:"はちまきできめる",col:"#e8664f",
  parts:[P("band","band",500,500,{w:420}),P("eyeL","eye",430,600,{t:"round",r:30}),P("eyeR","eye",570,600,{t:"round",r:30}),P("mouth","mouth",500,712,{t:"o",w:56}),P("cheekL","cheek",370,668,{r:34}),P("cheekR","cheek",630,668,{r:34})],
  vr:{eye:["round","dot","almond"],mouth:["o","smile","open"]}}
];
// ----- 1回の福笑いの「問題」をつくる -----
// o: {n:パーツの数, tilt:かたむけるパーツの数, rot:[ありうる回転], hide:置いたら見えない, dim:輪郭の濃さ, mem:おぼえる秒数, f:お面（なければランダム）}
function genCfg(seed,o){var R=rng("cfg|"+seed),fi=o.f!=null?o.f:Math.floor(R()*FACES.length),F=FACES[fi];
 var et=pick(R,F.vr.eye),mt=pick(R,F.vr.mouth);
 var gap=Math.round((R()-.5)*44),ey=Math.round((R()-.5)*36),by=Math.round((R()-.5)*24),ny=Math.round((R()-.5)*30),my=Math.round((R()-.5)*34),mw=.86+R()*.28,cx=Math.round((R()-.5)*26);
 var L=F.parts.map(function(p){var q={r:p.r,k:p.k,x:p.x,y:p.y,a:p.a,st:JSON.parse(JSON.stringify(p.st))},side=q.x<500?-1:q.x>500?1:0;
  if(q.k==="eye"){q.st.t=et;q.x+=side*gap/2;q.y+=ey}
  if(q.k==="brow"){q.x+=side*gap/2;q.y+=ey+by}
  if(q.r==="spotL"||q.r==="spotR"){q.x+=side*gap/2;q.y+=by}
  if(q.r==="nose"){q.y+=ny}
  if(q.k==="mus"){q.y+=Math.round(ny*.6)}
  if(q.r==="mouth"){q.st.t=mt;q.y+=my;q.st.w=Math.round(q.st.w*mw)}
  if(q.k==="cheek"){q.x+=side*cx;q.y+=Math.round(my*.4)}
  if(q.k==="whisk"){q.y+=Math.round(ny*.5)}
  return q});
 var no=L.filter(function(q){return q.r==="nose"})[0],mo=L.filter(function(q){return q.r==="mouth"})[0],no0=F.parts.filter(function(q){return q.r==="nose"})[0],mo0=F.parts.filter(function(q){return q.r==="mouth"})[0];
 if(no&&mo){mo.y=Math.max(mo.y,no.y+Math.round((mo0.y-no0.y)*.85))}
 // 少ない回は、ほっぺ → まゆ → そのほか の順にへらす
 var n=Math.min(o.n||L.length,L.length),keep=L.map(function(p,i){return i});
 var pri=function(p){return p.k==="cheek"?0:p.k==="brow"||p.k==="spot"?1:p.k==="whisk"?2:p.k==="eye"||p.r==="mouth"||p.r==="nose"?9:5};
 var base=function(r){return r.replace(/[LR]$/,"")};
 while(keep.length>n){var lo=null;keep.forEach(function(i){if(pri(L[i])>=9)return;var g=keep.filter(function(j){return base(L[j].r)===base(L[i].r)});if(keep.length-g.length<n)return;if(lo===null||pri(L[i])<pri(L[lo])||(pri(L[i])===pri(L[lo])&&L[i].x>L[lo].x))lo=i});
  if(lo===null)break;var gb=base(L[lo].r);keep=keep.filter(function(j){return base(L[j].r)!==gb})}
 var parts=keep.map(function(i){return L[i]});
 var order=shuf(R,parts.map(function(p,i){return i}));
 var cand=parts.map(function(p,i){return i}).filter(function(i){return symOf(parts[i])<2}),tc=shuf(R,cand).slice(0,Math.min(o.tilt||0,cand.length)),tilt=parts.map(function(){return 0});
 tc.forEach(function(i){var s=symOf(parts[i]),ch=s===1?[45,60,90,-45,-60,-90,30,-30]:[45,60,90,135,180,-45,-60,-90,-135,30,-30];tilt[i]=pick(R,ch)});
 return{seed:seed,f:fi,et:et,mt:mt,parts:parts,order:order,tilt:tilt,rot:o.rot?pick(R,o.rot):0,hide:o.hide!==false,dim:o.dim==null?1:o.dim,mem:o.mem||5}}
// きょうの福笑い：毎日3つ（全員同じ）
var LV=[{name:"やさしい",n:5,tilt:0,rot:0,mem:5},{name:"ふつう",n:6,tilt:2,rot:0,mem:5},{name:"むずかしい",n:9,tilt:2,mem:4}];
function dailyCfg(dk,i){var R=rng("day|"+dk),fs=shuf(R,FACES.map(function(f,j){return j})),hard=R()<.5;
 var o=JSON.parse(JSON.stringify(LV[i]));o.f=fs[i];o.hide=true;
 if(i===2){if(hard)o.rot=[90,180,270];else o.dim=.16}
 return genCfg("d"+dk+"_"+i,o)}
// 福笑いめぐり：6つの間 × 5 = 30
var CH=[{name:"はじめの間",sub:"置いたパーツが見える",b:"みえる"},{name:"めかくしの間",sub:"置いたら見えなくなる",b:"めかくし"},{name:"かたむきの間",sub:"まわして置く",b:"かたむき"},{name:"さかさの間",sub:"お面がまわる",b:"くるり"},{name:"うすやみの間",sub:"輪郭がうすくなる",b:"うすやみ"},{name:"名人の間",sub:"ぜんぶまぜ",b:"名人"}];
var STG=30;
function stageCfg(i){var c=Math.floor(i/5),j=i%5,f=(i*7+3)%12,o={f:f,hide:true,mem:5};
 if(c===0){o.hide=false;o.n=4+Math.min(j,3)}
 else if(c===1){o.n=5+Math.floor(j/2);o.mem=j<3?5:4}
 else if(c===2){o.n=5+Math.floor(j/3);o.tilt=1+Math.floor(j/2)}
 else if(c===3){o.n=5+Math.floor(j/3);o.rot=j<3?[180]:[90,270]}
 else if(c===4){o.n=5+Math.floor(j/3);o.dim=j<3?.22:.08}
 else{o.n=9;o.tilt=2;o.mem=4;o.rot=j%2?[90,180,270]:[0];o.dim=j>=2?.2:1;if(j===4){o.rot=[180];o.dim=.12;o.tilt=3}}
 return genCfg("s"+i,o)}
// れんしゅう・ふたりで：むずかしさ3段
var PL=[{name:"やさしい",o:{n:5,hide:true,mem:5}},{name:"ふつう",o:{n:6,tilt:2,hide:true,mem:5}},{name:"むずかしい",o:{n:9,tilt:2,hide:true,mem:4,rot:[0,90,180,270],dim:.4}}];
function pracCfg(lv,seed){return genCfg("p"+lv+seed,JSON.parse(JSON.stringify(PL[lv].o)))}
// ----- 採点 -----
function angErr(ap,a,sym){if(sym===2)return 0;var d=(((ap-a)%360)+360)%360,e=Math.min(d,360-d);if(sym===1)e=Math.min(e,180-e);return e}
function partScore(p,q){var d=Math.hypot(q.x-p.x,q.y-p.y)/1000,ps=Math.max(0,1-d/.25),e=angErr(q.a,p.a,symOf(p)),as=Math.max(0,1-e/75);return{d:d,e:e,s:100*ps*(.55+.45*as)}}
function sig(p){return p.k+"|"+JSON.stringify(p.st)+"|"+(symOf(p)===2?0:((p.a%360)+360)%360)}
// pl: パーツの順に {x,y,a}。同じ形のパーツ（左右の目など）は入れかえても良いほうで数える
function scoreCfg(cfg,pl){var ps=cfg.parts,used={},res=ps.map(function(){return null});
 ps.forEach(function(p,i){if(res[i])return;var g=[i];ps.forEach(function(p2,j){if(j>i&&!used[j]&&sig(p2)===sig(p))g.push(j)});
  if(g.length===2){var a=g[0],b=g[1],s1=partScore(ps[a],pl[a]),s2=partScore(ps[b],pl[b]),t1=partScore(ps[a],pl[b]),t2=partScore(ps[b],pl[a]);
   if(t1.s+t2.s>s1.s+s2.s+1e-9){res[a]=t1;res[b]=t2;res[a].sw=b;res[b].sw=a}else{res[a]=s1;res[b]=s2}used[b]=1}
  else res[i]=partScore(p,pl[i])});
 var tot=Math.round(res.reduce(function(s,r){return s+r.s},0)/res.length);return{tot:tot,parts:res}}
function starsOf(s){return s>=88?3:s>=74?2:s>=55?1:0}
var TITLES=[[97,"生き写し","本物とならべても、見分けがつかない"],[90,"福がきた","ほとんどぴったり。いい一年になりそう"],[80,"にっこり上手","ちょっとずれて、かえって愛きょうがある"],[68,"ほほえみ顔","よく見ると、どこか見おぼえのある顔"],[54,"ゆかいな顔","見た人がつい笑ってしまう"],[38,"大わらい","パーツがのびのびしている"],[0,"わらい初め","もはや新しい生きもの。今年いちばん笑える"]];
function titleOf(s){for(var i=0;i<TITLES.length;i++)if(s>=TITLES[i][0])return TITLES[i];return TITLES[TITLES.length-1]}
// ----- リンクに入れる形（1パーツ＝x7ビット・y7ビット・角度5ビット） -----
var Q=127,B64="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
function qz(v){return clamp(Math.round(v/1000*Q),0,Q)}
function uq(i){return Math.round(i*1000/Q)}
function qa(a){return((Math.round(a/15)%24)+24)%24}
function quant(q){return{x:uq(qz(q.x)),y:uq(qz(q.y)),a:qa(q.a)*15}}
function encPl(pl){var bits="";pl.forEach(function(q){bits+=("0000000"+qz(q.x).toString(2)).slice(-7)+("0000000"+qz(q.y).toString(2)).slice(-7)+("00000"+qa(q.a).toString(2)).slice(-5)});while(bits.length%6)bits+="0";var s="";for(var i=0;i<bits.length;i+=6)s+=B64[parseInt(bits.slice(i,i+6),2)];return s}
function decPl(s,n){if(!s||!/^[A-Za-z0-9_-]+$/.test(s)||s.length!==Math.ceil(n*19/6))return null;var bits="";for(var i=0;i<s.length;i++)bits+=("000000"+B64.indexOf(s[i]).toString(2)).slice(-6);var pl=[];
 for(var j=0;j<n;j++){var b=bits.slice(j*19,j*19+19),x=parseInt(b.slice(0,7),2),y=parseInt(b.slice(7,14),2),a=parseInt(b.slice(14,19),2);if(a>23)return null;pl.push({x:uq(x),y:uq(y),a:a*15})}return pl}
if(typeof module!=="undefined")module.exports={FACES:FACES,genCfg:genCfg,dailyCfg:dailyCfg,stageCfg:stageCfg,pracCfg:pracCfg,scoreCfg:scoreCfg,encPl:encPl,decPl:decPl,quant:quant,symOf:symOf,STG:STG,titleOf:titleOf,starsOf:starsOf,rng:rng};
