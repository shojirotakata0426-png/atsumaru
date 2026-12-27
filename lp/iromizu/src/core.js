// ===== 色水みち：しくみ（画面に関係しない部分。node でも動く） =====
function hs(s){var h=2166136261>>>0;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0}
function rng(s){var a=hs(String(s))||1;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function pick(R,a){return a[Math.floor(R()*a.length)]}
function shuf(R,a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(R()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function clamp(v,a,b){return v<a?a:v>b?b:v}
// ----- 絵の具（0べに 1きはだ 2あい 3しろ） -----
var PIG=[{n:"べに",c:[214,58,66]},{n:"きはだ",c:[242,190,46]},{n:"あい",c:[46,92,168]},{n:"しろ",c:[236,238,240]}];
// 赤・黄・青の3つから色をつくる立方体（水彩っぽくやわらげた色）
var CUBE=[[250,247,240],[214,58,66],[242,190,46],[234,120,42],[46,92,168],[124,60,138],[58,146,82],[118,86,64]];
function lerp3(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function mixRGB(v){// v=[べに,きはだ,あい,しろ]の量
 var s=v[0]+v[1]+v[2],w=v[3],tot=s+w;if(tot<=1e-12)return[200,214,224];
 if(s<=1e-12)return[206,220,230];
 var m=Math.max(v[0],v[1],v[2]),r=v[0]/m,y=v[1]/m,b=v[2]/m;
 function C(i){return CUBE[i]}
 // 立方体の角：0白 1赤 2黄 3赤黄 4青 5赤青 6黄青 7ぜんぶ
 var c00=lerp3(C(0),C(1),r),c10=lerp3(C(2),C(3),r),c01=lerp3(C(4),C(5),r),c11=lerp3(C(6),C(7),r);
 var c0=lerp3(c00,c10,y),c1=lerp3(c01,c11,y),c=lerp3(c0,c1,b);
 var wf=w/tot;if(wf>0)c=lerp3(c,[250,246,244],wf*0.82);
 return[Math.round(c[0]),Math.round(c[1]),Math.round(c[2])]}
function rgbS(c,a){return a==null?"rgb("+c[0]+","+c[1]+","+c[2]+")":"rgba("+c[0]+","+c[1]+","+c[2]+","+a+")"}
function prop(v){var t=v[0]+v[1]+v[2]+v[3];return t>1e-12?[v[0]/t,v[1]/t,v[2]/t,v[3]/t]:[0,0,0,0]}
function l1(a,b){return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])+Math.abs(a[3]-b[3])}
function gcd(a,b){while(b){var t=b;b=a%b;a=t}return a}
// 割合を小さい整数の比にする（できなければ null）
function ratioOf(p){for(var D=1;D<=24;D++){var n=[],ok=true;for(var i=0;i<4;i++){var x=p[i]*D,k=Math.round(x);if(Math.abs(x-k)>0.035){ok=false;break}n.push(k)}if(ok){var g=0;n.forEach(function(k){g=gcd(g,k)});if(!g)return null;return n.map(function(k){return k/g})}}return null}
function ratioTxt(p){var r=ratioOf(p);if(!r)return null;var a=[];for(var i=0;i<4;i++)if(r[i])a.push(PIG[i].n+r[i]);return a.length===1?PIG[r.indexOf(Math.max.apply(null,r))].n+"だけ":a.join("：")}
var TOL=0.04;
// ----- 盤 -----
// ノード (r,c) の番号 = r*W+c。水路 (r,c)->(r+1,c+d) の番号 = (r*W+c)*3+(d+1)
function eid(P,r,c,d){return(r*P.W+c)*3+(d+1)}
function eFrom(P,e){var n=Math.floor(e/3),d=e%3-1;return{r:Math.floor(n/P.W),c:n%P.W,d:d}}
function eTo(P,e){var f=eFrom(P,e);return{r:f.r+1,c:f.c+f.d}}
function nE(P){return(P.H-1)*P.W*3}
function validE(P,e){if(e<0||e>=nE(P))return false;var f=eFrom(P,e),tc=f.c+f.d;if(tc<0||tc>=P.W)return false;if(P.rocks[f.r*P.W+f.c]||P.rocks[(f.r+1)*P.W+tc])return false;return true}
// ななめが交わる相手（橋のマスなら交わってもよい）
function crossOf(P,e){var f=eFrom(P,e);if(f.d===1)return eid(P,f.r,f.c+1,-1);if(f.d===-1)return eid(P,f.r,f.c-1,1);return-1}
function cellOf(P,e){var f=eFrom(P,e);return f.r*P.W+(f.d===1?f.c:f.c-1)}
function bridgeOk(P,e){return!!P.bridges[cellOf(P,e)]}
// ----- 流す -----
function flow(P,E){// E: 水路のセット（オブジェクト {番号:1}）
 var N=P.W*P.H,amt=new Float64Array(N),mix=[],i;for(i=0;i<N;i++)mix.push([0,0,0,0]);
 var ef={},emix={},out=[];for(i=0;i<N;i++)out.push([]);
 for(var k in E){var e=+k;if(!E[k]||!validE(P,e))continue;var f=eFrom(P,e);out[f.r*P.W+f.c].push(e)}
 P.src.forEach(function(s){amt[s.c]+=1;mix[s.c][s.p]+=1});
 var spill=0,pool=0,spillN=[],poolN=[],bowlAt={};P.bowls.forEach(function(b,j){bowlAt[(P.H-1)*P.W+b.c]=j});
 for(var r=0;r<P.H;r++)for(var c=0;c<P.W;c++){var n=r*P.W+c;if(amt[n]<=1e-12)continue;
  if(r===P.H-1){if(bowlAt[n]==null){spill+=amt[n];spillN.push(n)}continue}
  var o=out[n];if(!o.length){pool+=amt[n];poolN.push(n);continue}
  var a=amt[n]/o.length;o.forEach(function(e){var t=eTo(P,e),tn=t.r*P.W+t.c;ef[e]=a;emix[e]=mix[n].map(function(x){return x/o.length});amt[tn]+=a;for(var q=0;q<4;q++)mix[tn][q]+=mix[n][q]/o.length})}
 var bowls=P.bowls.map(function(b){var n=(P.H-1)*P.W+b.c;return{amt:amt[n],mix:mix[n],p:prop(mix[n])}});
 return{amt:amt,mix:mix,ef:ef,emix:emix,out:out,spill:spill,pool:pool,spillN:spillN,poolN:poolN,bowls:bowls}}
function eCount(E){var n=0;for(var k in E)if(E[k])n++;return n}
function judge(P,E){var F=flow(P,E),ok=P.bowls.map(function(b,j){var x=F.bowls[j];return x.amt>1e-9&&l1(x.p,b.t)<=TOL}),clear=ok.every(function(x){return x}),waste=F.spill+F.pool>1e-9,n=eCount(E);
 var st=clear?1+(!waste?1:0)+(!waste&&n<=P.par?1:0):0;return{F:F,ok:ok,clear:clear,waste:waste,n:n,stars:st}}
// ----- 問題をつくる -----
function genPuzzle(o,seed){var R=rng("iro:"+seed);
 for(var a=0;a<4;a++){for(var t=0;t<3000;t++){var P=tryGen(o,R);if(P){P.seed=seed;return P}}o=JSON.parse(JSON.stringify(o));if(o.maxE)o.maxE+=6;o.maxSum=(o.maxSum||5)+1}
 return null}
function tryGen(o,R){var W=o.W,H=o.H,P={W:W,H:H,rocks:{},bridges:{},src:[],bowls:[],par:0};
 var cols=shuf(R,range(W)).slice(0,o.ns).sort(function(a,b){return a-b});
 var pigs=shuf(R,o.pig.slice()).slice(0,o.ns);if(o.white&&pigs.indexOf(3)<0){pigs[Math.floor(R()*pigs.length)]=3}
 if(o.white&&pigs.filter(function(p){return p<3}).length<2)return null;
 P.src=cols.map(function(c,i){return{c:c,p:pigs[i]}});
 var bc=shuf(R,range(W)).slice(0,o.nb).sort(function(a,b){return a-b});
 P.bowls=bc.map(function(c){return{c:c,t:null}});
 var nr=o.rocks||0,tries=0;while(nr>0&&tries++<200){var rr=1+Math.floor(R()*(H-2)),cc=Math.floor(R()*W);if(!P.rocks[rr*W+cc]){P.rocks[rr*W+cc]=1;nr--}}
 var nbg=o.bridges||0;tries=0;while(nbg>0&&tries++<200){var br=Math.floor(R()*(H-1)),bc2=Math.floor(R()*(W-1));if(!P.bridges[br*W+bc2]){P.bridges[br*W+bc2]=1;nbg--}}
 // とどく場所（下から）
 var reach=new Uint8Array(W*H);P.bowls.forEach(function(b){reach[(H-1)*W+b.c]=1});
 for(var r=H-2;r>=0;r--)for(var c=0;c<W;c++){if(P.rocks[r*W+c])continue;for(var d=-1;d<=1;d++){var tc=c+d;if(tc>=0&&tc<W&&!P.rocks[(r+1)*W+tc]&&reach[(r+1)*W+tc]){reach[r*W+c]=1;break}}}
 if(!P.src.every(function(s){return reach[s.c]}))return null;
 var E={},wet=new Uint8Array(W*H);P.src.forEach(function(s){wet[s.c]=1});
 for(r=0;r<H-1;r++){var row=[];for(c=0;c<W;c++)if(wet[r*W+c])row.push(c);row=shuf(R,row);
  for(var q=0;q<row.length;q++){c=row[q];var cand=[];for(d=-1;d<=1;d++){var e=eid(P,r,c,d);if(!validE(P,e))continue;var tc2=c+d;if(!reach[(r+1)*W+tc2])continue;var x=crossOf(P,e);if(x>=0&&E[x]&&!bridgeOk(P,e))continue;cand.push(e)}
   if(!cand.length)return null;
   // 集まりやすさ：すでにぬれている所へ向かう水路を少しえらびやすく
   cand=shuf(R,cand);if(R()<(o.merge||0.35)){cand.sort(function(a,b){return(wet[(r+1)*W+eTo(P,b).c]?1:0)-(wet[(r+1)*W+eTo(P,a).c]?1:0)})}
   var k=1,u=R();if(u<o.split)k=2;if(u<o.split*(o.tri||0.12))k=3;k=Math.min(k,cand.length);
   for(var z=0;z<k;z++){E[cand[z]]=1;wet[eTo(P,cand[z]).r*W+eTo(P,cand[z]).c]=1}}}
 var F=flow(P,E);if(F.spill+F.pool>1e-9)return null;
 for(var j=0;j<P.bowls.length;j++){if(F.bowls[j].amt<1e-9)return null;P.bowls[j].t=F.bowls[j].p;var ro=ratioOf(P.bowls[j].t);if(!ro)return null;if(Math.max.apply(null,ro)>(o.maxR||3)||ro.reduce(function(a,b){return a+b},0)>(o.maxSum||5))return null}
 // 色がにすぎない・つまらない問題をはぶく
 for(j=0;j<P.bowls.length;j++)for(var j2=j+1;j2<P.bowls.length;j2++)if(l1(P.bowls[j].t,P.bowls[j2].t)<(o.dist||0.3))return null;
 var mixed=P.bowls.filter(function(b){return b.t.filter(function(x){return x>1e-9}).length>=2}).length;if(mixed<(o.minMix||1))return null;
 var pure=P.bowls.length-mixed;if(pure>(o.maxPure==null?1:o.maxPure))return null;
 if(o.uneven&&!P.bowls.some(function(b){var a=b.t.filter(function(x){return x>1e-9});return a.length>=2&&Math.max.apply(null,a)/Math.min.apply(null,a)>1.4}))return null;
 if(o.white&&!P.bowls.some(function(b){return b.t[3]>1e-9&&b.t[3]<0.999}))return null;
 if(o.needBridge){var used=false;for(var k2 in E){var e2=+k2,x2=crossOf(P,e2);if(x2>=0&&E[x2]){used=true;break}}if(!used)return null}
 if(o.needRock){// 岩が道をふさいでいること（岩の真上に水が来る）
  var hit=false;for(var n in P.rocks){var rr2=Math.floor(n/W),cc2=n%W;for(d=-1;d<=1;d++){var c3=cc2-d;if(c3>=0&&c3<W&&wet[(rr2-1)*W+c3])hit=true}}if(!hit)return null}
 var ne=eCount(E);if(o.maxE&&ne>o.maxE)return null;if(o.minE&&ne<o.minE)return null;
 P.par=ne;P.sol=Object.keys(E).map(Number).sort(function(a,b){return a-b});return P}
function range(n){var a=[];for(var i=0;i<n;i++)a.push(i);return a}
// ----- むずかしさ -----
var LV=[
 {name:"一の皿",sub:"やさしい",o:{W:5,H:6,ns:2,nb:2,pig:[0,1,2],split:0.25,dist:0.35,minMix:1,maxPure:1,maxR:3,maxSum:4,maxE:16}},
 {name:"二の皿",sub:"ふつう",o:{W:6,H:7,ns:3,nb:3,pig:[0,1,2],split:0.3,dist:0.3,minMix:2,maxPure:1,rocks:2,uneven:true,maxR:3,maxSum:5,maxE:24}},
 {name:"三の皿",sub:"むずかしい",o:{W:7,H:8,ns:3,nb:3,pig:[0,1,2,3],split:0.38,dist:0.28,minMix:3,maxPure:0,rocks:3,bridges:2,uneven:true,maxR:4,maxSum:6,maxE:32}}];
// 水路めぐり：6つの庭×6
var CH=[
 {name:"はじめの庭",sub:"上の色水を、下の器へみちびく",o:{W:4,H:5,ns:2,nb:2,pig:[0,1,2],split:0.12,dist:0.4,minMix:0,maxPure:2,maxE:12}},
 {name:"まぜる庭",sub:"水路が合わさると、色がまざる",o:{W:5,H:6,ns:2,nb:2,pig:[0,1,2],split:0.2,dist:0.35,minMix:1,maxPure:1,merge:0.6}},
 {name:"わける庭",sub:"分かれ道で、水は同じ量ずつ分かれる",o:{W:5,H:6,ns:3,nb:3,pig:[0,1,2],split:0.4,dist:0.3,minMix:2,maxPure:1,uneven:true,maxE:24}},
 {name:"岩の庭",sub:"岩のところは通れない",o:{W:6,H:7,ns:3,nb:3,pig:[0,1,2],split:0.32,dist:0.3,minMix:2,maxPure:1,rocks:3,needRock:true,maxE:26}},
 {name:"しろ水の庭",sub:"しろをまぜると、やさしい色になる",o:{W:6,H:7,ns:3,nb:3,pig:[0,1,2,3],white:true,split:0.35,dist:0.28,minMix:2,maxPure:1,rocks:1,maxE:28,maxSum:6}},
 {name:"かけ橋の庭",sub:"橋のマスだけ、ななめの水路が交われる",o:{W:7,H:8,ns:4,nb:3,pig:[0,1,2,3],split:0.35,dist:0.28,minMix:3,maxPure:0,rocks:2,bridges:3,needBridge:true,maxE:40,maxR:4,maxSum:6}}];
var STG=CH.length*6;
function stageOpt(i){var ch=CH[Math.floor(i/6)],k=i%6,o=JSON.parse(JSON.stringify(ch.o));
 if(k>=3&&o.H<8){o.H+=1}if(k>=5&&o.W<7)o.W+=1;
 return o}
var PZ_CACHE={};
function stagePz(i){var k="s"+i;if(!PZ_CACHE[k])PZ_CACHE[k]=genPuzzle(stageOpt(i),"stage"+i);return PZ_CACHE[k]}
function dailyPz(dk,i){var k="d"+dk+i;if(!PZ_CACHE[k])PZ_CACHE[k]=genPuzzle(LV[i].o,"day"+dk+"-"+i);return PZ_CACHE[k]}
function pracPz(lv,seed){var k="p"+lv+seed;if(!PZ_CACHE[k])PZ_CACHE[k]=genPuzzle(LV[lv].o,"prac"+lv+"-"+seed);return PZ_CACHE[k]}
// ----- じゆう帳（7×10、下は染め布） -----
var FREE={W:7,H:10};
function freeP(srcs){var P={W:FREE.W,H:FREE.H,rocks:{},bridges:{},src:[],bowls:[],par:0,free:true};srcs.forEach(function(p,c){if(p>=0)P.src.push({c:c,p:p})});return P}
function freeStats(P,F){var bot=[],cols={},m=0,sp=0,j=0;for(var c=0;c<P.W;c++){var n=(P.H-1)*P.W+c;if(F.amt[n]>1e-9){bot.push(c);cols[mixRGB(F.mix[n]).join(",")]=1}}
 var inc={};for(var e in F.ef){var t=eTo(P,+e),tn=t.r*P.W+t.c;inc[tn]=(inc[tn]||0)+1}for(var n2 in inc)if(inc[n2]>=2)m++;
 F.out.forEach(function(o,n){if(o.length>=2&&F.amt[n]>1e-9)sp++});
 for(var k in F.ef)j++;
 return{colors:Object.keys(cols).length,merge:m,split:sp,wetE:j,cloth:bot.length}}
// ----- リンクに入れる文字 -----
var B64="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
function encBits(bits){var s="";for(var i=0;i<bits.length;i+=6){var v=0;for(var j=0;j<6;j++)v=v*2+(bits[i+j]?1:0);s+=B64[v]}return s.replace(/A+$/,"")}
function decBits(s,n){var b=[];for(var i=0;i<s.length;i++){var v=B64.indexOf(s[i]);if(v<0)return null;for(var j=5;j>=0;j--)b.push((v>>j)&1)}while(b.length<n)b.push(0);return b.slice(0,n)}
function encE(P,E){var n=nE(P),b=[];for(var i=0;i<n;i++)b.push(E[i]?1:0);return encBits(b)||"A"}
function decE(P,s){if(!/^[A-Za-z0-9_-]{1,80}$/.test(s))return null;var b=decBits(s,nE(P));if(!b)return null;var E={};for(var i=0;i<b.length;i++)if(b[i]){if(!validE(P,i))return null;E[i]=1}
 for(var k in E){var x=crossOf(P,+k);if(x>=0&&E[x]&&!bridgeOk(P,+k))return null}return E}
// じゆう帳：絵の具7つ（0〜4：なし・べに・きはだ・あい・しろ）＋水路
function encFree(srcs,E){var P=freeP(srcs);return srcs.map(function(p){return p+1}).join("")+encE(P,E)}
function decFree(s){var m=/^([0-4]{7})([A-Za-z0-9_-]{1,80})$/.exec(s||"");if(!m)return null;var srcs=m[1].split("").map(function(x){return+x-1});if(!srcs.some(function(p){return p>=0}))return null;var P=freeP(srcs),E=decE(P,m[2]);if(!E)return null;return{srcs:srcs,E:E}}
if(typeof module!=="undefined")module.exports={genPuzzle:genPuzzle,flow:flow,judge:judge,LV:LV,CH:CH,STG:STG,stageOpt:stageOpt,stagePz:stagePz,dailyPz:dailyPz,pracPz:pracPz,encE:encE,decE:decE,encFree:encFree,decFree:decFree,freeP:freeP,freeStats:freeStats,ratioTxt:ratioTxt,ratioOf:ratioOf,mixRGB:mixRGB,eCount:eCount,crossOf:crossOf,bridgeOk:bridgeOk,validE:validE,nE:nE,eid:eid};
