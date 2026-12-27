// ===== 色水みち：画面 =====
var SITE="https://iromizu.pages.dev/",PROJECT="iromizu",SITE_NAME="色水みち",ATSU="https://atsumaru-7sn.pages.dev/",TGR="https://tsunagaru-578.pages.dev/",MATOME="https://matome-2f7.pages.dev/";
var GO="'Zen Kaku Gothic New','Hiragino Sans',sans-serif",FD="'Klee One','Hiragino Mincho ProN',serif";
var DPR=Math.min(3,window.devicePixelRatio||1),RM=false;try{RM=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
function $(i){return document.getElementById(i)}
function atsuUrl(w){return ATSU+"?from="+PROJECT+"_"+w}
function toast(t){var e=$("toast");e.textContent=t;e.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove("on")},2400)}
function copy(t){function ok(){toast("コピーしました")}function fb(){var a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();try{document.execCommand("copy");ok()}catch(e){toast("コピーできませんでした")}a.remove()}if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,fb);else fb()}
function cleanTxt(s,n){return String(s||"").replace(/[\r\n\t<>&"']/g," ").trim().slice(0,n)}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function myName(){try{return cleanTxt(localStorage.getItem("lp_nm")||"",10)}catch(e){return""}}
function setName(n){try{localStorage.setItem("lp_nm",n)}catch(e){}}
function mkCv(w,h){var c=document.createElement("canvas");c.width=w;c.height=h;return c}
function jst(){return new Date(Date.now()+9*3600e3)}
function todayKey(){var d=jst();return d.getUTCFullYear()+String(d.getUTCMonth()+1).padStart(2,"0")+String(d.getUTCDate()).padStart(2,"0")}
function dsLabel(dk){return(+dk.slice(4,6))+"/"+(+dk.slice(6,8))}
function todayStr(){var d=jst();return d.getUTCFullYear()+"."+(d.getUTCMonth()+1)+"."+d.getUTCDate()}
function tm(s){s=Math.max(0,Math.round(s));return s>=60?Math.floor(s/60)+"分"+String(s%60).padStart(2,"0")+"秒":s+"秒"}
var ST=(function(){var d={day:{},st:{},pr:{},works:[],hist:[],snd:1,help:0};try{var s=JSON.parse(localStorage.getItem("irm_v1")||"{}");for(var k in d)if(s[k]!=null)d[k]=s[k]}catch(e){}return d})();
function save(){try{localStorage.setItem("irm_v1",JSON.stringify(ST))}catch(e){}}
function addHist(h){ST.hist=ST.hist.filter(function(x){return x.q!==h.q});ST.hist.unshift(h);ST.hist=ST.hist.slice(0,30);save();renderHist()}
function starSvg(n,max){var o="";for(var i=0;i<(max||3);i++)o+='<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.2 6.6.7-5 4.5 1.4 6.6L12 17.2l-5.9 3.3 1.4-6.6-5-4.5 6.6-.7z" fill="'+(i<n?"#e0a52c":"rgba(36,48,63,.13)")+'"/></svg>';return o}
function starTxt(n){return"★★★".slice(0,n)+"☆☆☆".slice(0,3-n)}
var SCR=["s-home","s-play","s-sum","s-stages","s-prac","s-view"];
function show(id){$("toast").classList.remove("on");SCR.forEach(function(s){var e=$(s);e.hidden=s!==id;if(s===id){e.classList.remove("scr");void e.offsetWidth;e.classList.add("scr")}});window.scrollTo(0,0);HERO.on=id==="s-home";if(HERO.on)heroLoop();if(id!=="s-play")G=null}
function goHome(){G=null;renderHome();show("s-home")}
document.addEventListener("click",function(e){if(e.target.closest("[data-home]"))goHome()});
// ----- 音（その場でつくる） -----
var AC=null;
function snd(kind,i){if(!ST.snd)return;try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();var t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);
 if(kind==="tick"){o.type="sine";o.frequency.setValueAtTime(880+(i||0)*40,t);g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.001,t+.07);o.start(t);o.stop(t+.08)}
 else if(kind==="drop"){o.type="sine";o.frequency.setValueAtTime(520+(i||0)*90,t);o.frequency.exponentialRampToValueAtTime(1100+(i||0)*120,t+.09);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.start(t);o.stop(t+.24)}
 else if(kind==="ok"){[0,1,2].forEach(function(k){var o2=AC.createOscillator(),g2=AC.createGain();o2.connect(g2);g2.connect(AC.destination);o2.type="triangle";o2.frequency.value=[659,784,988][k];g2.gain.setValueAtTime(.0001,t+k*.09);g2.gain.exponentialRampToValueAtTime(.08,t+k*.09+.02);g2.gain.exponentialRampToValueAtTime(.001,t+k*.09+.5);o2.start(t+k*.09);o2.stop(t+k*.09+.55)});o.start(t);o.stop(t+.01)}
 else{o.type="triangle";o.frequency.setValueAtTime(330,t);g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.start(t);o.stop(t+.13)}}catch(e){}}
function sndIcon(){$("sndIc").innerHTML=ST.snd?'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>':'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>'}
$("sndBtn").onclick=function(){ST.snd=ST.snd?0:1;save();sndIcon();if(ST.snd)snd("tick")};sndIcon();
function buzz(n){try{if(navigator.vibrate)navigator.vibrate(n)}catch(e){}}
// ===== 遊ぶ盤 =====
var G=null,BC=$("board"),BX=BC.getContext("2d");
function copyE(E){var o={};for(var k in E)if(E[k])o[k]=1;return o}
function startBoard(P,opt){G={P:P,E:copyE(opt.E||{}),undo:[],tool:"pen",t0:performance.now(),hint:0,A:{},arr:{},bowlA:P.bowls.map(function(){return{lv:0,col:null}}),clothA:[0,0,0,0,0,0,0],opt:opt,cleared:false,fin:false,lastSt:-1};
 if(opt.srcs){G.srcs=opt.srcs.slice()}
 $("plTtl").textContent=opt.ttl;$("plChips").innerHTML=(opt.chips||[]).map(function(x,i){return'<span class="chip'+(i===0?" lv":"")+'">'+esc(x)+'</span>'}).join("");
 $("resArea").hidden=true;$("plArea").hidden=false;$("bowlL").hidden=!!P.free;$("freeArea").hidden=!P.free;$("hintBtn").hidden=!!P.free||!!opt.noHint;$("subBtn").textContent=P.free?"できた！（送る）":"これで決まり";
 $("plHelp").innerHTML=opt.help||"";$("plHelp").hidden=!opt.help;
 $("plWarn").style.display=P.free?"none":"";setTool("pen");show("s-play");G=G;relayout();recalc(true);loop()}
function relayout(){if(!G)return;var wrap=$("bwrap"),ww=wrap.clientWidth||340,P=G.P,L0=lay(P,100),ratio=L0.h/L0.w,avail=Math.max(320,innerHeight-(P.free?250:270)),w=Math.min(ww,avail/ratio);G.L=lay(P,w);BC.style.width=w+"px";BC.style.height=G.L.h+"px";BC.width=Math.round(w*DPR);BC.height=Math.round(G.L.h*DPR);
 var sc=mkCv(BC.width,BC.height),c=sc.getContext("2d");c.scale(DPR,DPR);drawStatic(c,P,G.L);G.bg=sc}
addEventListener("resize",function(){if(G){relayout()}});
function recalc(first){var P=G.P;G.F=flow(P,G.E);if(!P.free){G.J=judge(P,G.E);updBowls()}else{G.J=null;updFree()}updStatus();
 if(!P.free&&G.J.clear&&!G.cleared){G.cleared=true;G.clearAt=performance.now()}if(!P.free&&!G.J.clear)G.cleared=false;$("subBtn").disabled=P.free?eCount(G.E)===0||!G.F.spill:!G.J.clear}
function updStatus(){var P=G.P,n=eCount(G.E);if(P.free){var s=freeStats(P,G.F);$("plWarn").style.display="none";$("plStt").innerHTML="水路 <b>"+n+"</b>本・布に <b>"+s.colors+"</b>色";return}
 var J=G.J,h="水路 <b>"+n+"</b>本<span class=\"par\">（目安 "+P.par+"本）</span>";if(J.clear)h+='　<span class="st3">'+starTxt(J.stars)+'</span>';$("plStt").innerHTML=h;
 var w=$("plWarn");if(J.F.spill>1e-9||J.F.pool>1e-9){w.textContent=J.F.spill>1e-9&&J.F.pool>1e-9?"こぼれた水と、行き止まりのたまりがあります":J.F.spill>1e-9?"器の外にこぼれた水があります（★2つはこぼさない）":"行き止まりにたまった水があります（★2つはたまりなし）";w.style.visibility="visible"}else{w.textContent="";w.style.visibility="hidden"}}
function swatch(col){return'<i class="sw" style="background:'+rgbS(col)+'"></i>'}
function barHtml(p){var h="";for(var i=0;i<4;i++)if(p[i]>1e-6)h+='<i style="flex:'+p[i].toFixed(4)+';background:'+rgbS(PIG[i].c)+(i===3?";box-shadow:inset 0 0 0 1px rgba(80,100,120,.35)":"")+'"></i>';return'<span class="rb2">'+h+'</span>'}
function updBowls(){var P=G.P,J=G.J,L=$("bowlL");L.innerHTML=P.bowls.map(function(b,j){var x=J.F.bowls[j],has=x.amt>1e-9,ok=J.ok[j],rt=ratioTxt(b.t),cr=has?ratioTxt(x.p):null;
 return'<div class="bw'+(ok?" ok":"")+'"><b class="no">'+KAN[j]+'</b><div class="bwm"><div class="tgt">'+swatch(mixRGB(b.t))+'<span>'+esc(rt||"")+'</span></div>'+barHtml(b.t)+'<div class="now">'+(has?swatch(mixRGB(x.mix))+'<span>いま：'+esc(cr||"もう少し")+'</span>':'<span class="dry">まだ水が来ていない</span>')+'</div>'+(has?barHtml(x.p):'<span class="rb2"></span>')+'</div><em>'+(ok?"ぴったり":has&&l1(x.p,b.t)<.2?"おしい":"")+'</em></div>'}).join("")}
function updFree(){var s=freeStats(G.P,G.F);$("freeStat").innerHTML="分かれ道 <b>"+s.split+"</b>・合流 <b>"+s.merge+"</b>・布の色 <b>"+s.colors+"</b>";
 $("potL").innerHTML=G.srcs.map(function(p,i){return'<button class="pot" data-pot="'+i+'" style="--pc:'+(p>=0?rgbS(PIG[p].c):"transparent")+'"><i></i><span>'+(p>=0?PIG[p].n:"なし")+'</span></button>'}).join("")}
$("potL").onclick=function(e){var b=e.target.closest("[data-pot]");if(!b||!G||!G.P.free)return;cyclePot(+b.dataset.pot)};
function cyclePot(i){G.srcs[i]=G.srcs[i]>=3?-1:G.srcs[i]+1;if(!G.srcs.some(function(p){return p>=0}))G.srcs[i]=0;G.P=freeP(G.srcs);G.A={};relayout();recalc();snd("drop",i)}
// ----- アニメ -----
var LOOP=false;
function loop(){if(LOOP)return;LOOP=true;var last=performance.now();(function f(now){if(!G){LOOP=false;return}var dt=Math.min(.05,(now-last)/1000);last=now;step(dt);draw(now/1000);requestAnimationFrame(f)})(last)}
function step(dt){var P=G.P,F=G.F,A=G.A,arr={},sp=RM?999:1;P.src.forEach(function(s){arr[s.c]=1});
 var keys=Object.keys(F.ef).map(Number).sort(function(a,b){return a-b});
 keys.forEach(function(e){var f=eFrom(P,e),from=f.r*P.W+f.c,tgt=mixRGB(F.emix[e]),st=A[e];if(!st)st=A[e]={p:0,col:tgt.slice()};
  if(arr[from]){var was=st.p;st.p=Math.min(1,st.p+dt*sp/0.15);if(was<1&&st.p>=1){var tn=(f.r+1)*P.W+f.c+f.d;if(!G.arr[tn]&&!RM){G.arr[tn]=1;if(f.r+1===P.H-1)snd("drop",f.c%5)}}}else st.p=Math.max(0,st.p-dt*sp/0.1);
  st.col=lerp3(st.col,tgt,Math.min(1,dt*sp*7));if(st.p>=1)arr[(f.r+1)*P.W+f.c+f.d]=1});
 for(var k in A)if(F.ef[k]==null)delete A[k];
 for(var n in G.arr)if(!arr[n])delete G.arr[n];
 P.bowls.forEach(function(b,j){var n=(P.H-1)*P.W+b.c,x=F.bowls[j],B=G.bowlA[j],on=arr[n]&&x.amt>1e-9;B.lv+=((on?1:0)-B.lv)*Math.min(1,dt*sp*5);if(on){var t=mixRGB(x.mix);B.col=B.col?lerp3(B.col,t,Math.min(1,dt*sp*6)):t}});
 if(P.free)for(var c=0;c<P.W;c++){var n2=(P.H-1)*P.W+c;G.clothA[c]+=((arr[n2]?1:0)-G.clothA[c])*Math.min(1,dt*sp*3)}
 G.arrNow=arr;
 if(G.cleared&&!G.celeb&&P.bowls.every(function(b,j){return G.bowlA[j].lv>.9})){G.celeb=performance.now();snd("ok");buzz(20);toast(G.J.stars<3?"器の色がそろった！ ★をふやすか「これで決まり」":"★3つ！「これで決まり」で記録しよう")}
 if(!G.cleared)G.celeb=0}
function draw(t){var c=BX,P=G.P;c.setTransform(1,0,0,1,0,0);c.drawImage(G.bg,0,0);c.setTransform(DPR,0,0,DPR,0,0);
 var A={};for(var k in G.A)A[k]=G.A[k];A.bowl=G.bowlA;A.cloth=G.clothA;
 drawFlow(c,P,G.L,G.E,G.F,A,RM?null:t,G.hl&&performance.now()<G.hlUntil?G.hl:null);
 if(G.celeb&&!RM){var p=(performance.now()-G.celeb)/900;if(p<1){P.bowls.forEach(function(b){var q=nxy(G.L,P.H-1,b.c);c.strokeStyle="rgba(46,92,168,"+(.5*(1-p))+")";c.lineWidth=2;c.beginPath();c.ellipse(q.x,q.y+G.L.g*.1,G.L.g*(.4+p*.5),G.L.g*(.13+p*.18),0,0,7);c.stroke()})}}
 if(G.drag&&G.drag.cur!=null){var q2=nxy(G.L,Math.floor(G.drag.cur/P.W),G.drag.cur%P.W);c.strokeStyle=G.tool==="pen"?"rgba(46,92,168,.55)":"rgba(200,64,42,.55)";c.lineWidth=2;c.beginPath();c.arc(q2.x,q2.y,G.L.g*.28,0,7);c.stroke()}}
// ----- さわる -----
function pt(e){var r=BC.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
function nodeAt(p,rad){var L=G.L,r=Math.round((p.y-L.oy)/L.g),c=Math.round((p.x-L.ox)/L.g);if(r<0||r>=G.P.H||c<0||c>=G.P.W)return null;var q=nxy(L,r,c);if(Math.hypot(q.x-p.x,q.y-p.y)>rad*L.g)return null;return r*G.P.W+c}
function edgeAt(p){var best=null,bd=G.L.g*.24;for(var k in G.E){var f=eFrom(G.P,+k),a=nxy(G.L,f.r,f.c),b=nxy(G.L,f.r+1,f.c+f.d),dx=b.x-a.x,dy=b.y-a.y,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy),0,1),d=Math.hypot(a.x+dx*t-p.x,a.y+dy*t-p.y);if(d<bd&&t>.12&&t<.88){bd=d;best=+k}}return best}
function potAt(p){if(!G.P.free)return null;var L=G.L;if(Math.abs(p.y-(L.oy-L.g*.62))>L.g*.45)return null;var c=Math.round((p.x-L.ox)/L.g);return c>=0&&c<G.P.W&&Math.abs(L.ox+c*L.g-p.x)<L.g*.45?c:null}
function applyEdge(a,b){var P=G.P,W=P.W,ra=Math.floor(a/W),ca=a%W,rb=Math.floor(b/W),cb=b%W;if(Math.abs(ra-rb)!==1||Math.abs(ca-cb)>1)return;if(ra>rb){var t=ra;ra=rb;rb=t;t=ca;ca=cb;cb=t}
 var e=eid(P,ra,ca,cb-ca);if(G.tool==="erase"){if(G.E[e]){delete G.E[e];G.drag.changed=true;snd("tick",-3)}return}
 if(G.E[e])return;if(!validE(P,e)){if(!G.drag.wr){G.drag.wr=1;toast("岩のところは通れません")}return}
 var x=crossOf(P,e);if(x>=0&&G.E[x]&&!bridgeOk(P,e)){delete G.E[x];if(!G.drag.wx){G.drag.wx=1;toast("交わる水路はつくれません（橋のマスだけ交われる）")}}
 G.E[e]=1;G.drag.changed=true;snd("tick",rb)}
BC.addEventListener("pointerdown",function(e){if(!G||G.fin)return;e.preventDefault();if(!AC&&ST.snd){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(x){}}var p=pt(e);
 G.drag={id:e.pointerId,p0:p,cur:nodeAt(p,.48),snap:copyE(G.E),changed:false};try{BC.setPointerCapture(e.pointerId)}catch(x){}});
BC.addEventListener("pointermove",function(e){if(!G||!G.drag||e.pointerId!==G.drag.id)return;e.preventDefault();var p=pt(e),n=nodeAt(p,.4),D=G.drag,W=G.P.W;if(n==null)return;if(D.cur==null){D.cur=n;return}if(n===D.cur)return;
 var cur=D.cur,guard=0;while(cur!==n&&guard++<20){var r=Math.floor(cur/W),c=cur%W,tr=Math.floor(n/W),tc=n%W;if(r===tr){cur=n;break}var nr=r+(tr>r?1:-1),nc=c+clamp(tc-c,-1,1);applyEdge(cur,nr*W+nc);cur=nr*W+nc}
 D.cur=cur;if(D.changed)recalc()});
function endP(e){if(!G||!G.drag||e.pointerId!==G.drag.id)return;var D=G.drag,p=pt(e);G.drag=null;
 if(D.changed){G.undo.push(D.snap);if(G.undo.length>60)G.undo.shift();recalc();return}
 if(Math.hypot(p.x-D.p0.x,p.y-D.p0.y)<G.L.g*.3){var pc=potAt(p);if(pc!=null){cyclePot(pc);return}var ed=edgeAt(p);if(ed!=null){G.undo.push(copyE(G.E));delete G.E[ed];snd("tick",-3);recalc()}}}
BC.addEventListener("pointerup",endP);BC.addEventListener("pointercancel",endP);
function setTool(t){if(G)G.tool=t;$("tPen").classList.toggle("on",t==="pen");$("tErase").classList.toggle("on",t==="erase")}
$("tPen").onclick=function(){setTool("pen")};$("tErase").onclick=function(){setTool("erase")};
$("tUndo").onclick=function(){if(!G||G.fin||!G.undo.length)return;G.E=G.undo.pop();recalc();snd("tick",-2)};
$("tClear").onclick=function(){if(!G||G.fin||!eCount(G.E))return;G.undo.push(copyE(G.E));G.E={};recalc();snd("tick",-4)};
$("hintBtn").onclick=function(){if(!G||G.fin||G.P.free)return;var P=G.P,sol=P.sol,need=null;
 // まちがった水路をひとつ教える → なければ答えの水路をひとつ足す
 for(var i=0;i<sol.length;i++){if(!G.E[sol[i]]){need=sol[i];break}}
 if(need==null){var extra=Object.keys(G.E).map(Number).filter(function(e){return sol.indexOf(e)<0});if(extra.length){G.undo.push(copyE(G.E));delete G.E[extra[0]];G.hint++;recalc();toast("よけいな水路をひとつ消しました（+20秒）");return}toast("もうそろっています");return}
 G.undo.push(copyE(G.E));var x=crossOf(P,need);if(x>=0&&G.E[x]&&!bridgeOk(P,need))delete G.E[x];G.E[need]=1;G.hint++;G.hl=need;G.hlUntil=performance.now()+1800;recalc();toast("水路をひとつ足しました（+20秒）");snd("drop",2)};
$("plBack").onclick=function(){var o=G&&G.opt;G=null;if(o&&o.back)o.back();else goHome()};
$("subBtn").onclick=function(){if(!G||G.fin)return;if(G.P.free){finishFree();return}if(!G.J.clear)return;G.fin=true;var sec=(performance.now()-G.t0)/1000+G.hint*20,J=G.J;
 var res={e:encE(G.P,G.E),s:Math.round(sec),h:G.hint,st:J.stars,n:J.n};G.res=res;$("plArea").hidden=true;$("plWarn").style.visibility="hidden";G.opt.onDone(res)};
// ----- 結果 -----
function resShow(P,res,o){var R=$("resArea");R.hidden=false;
 $("rsStars").innerHTML=starSvg(res.st);$("rsN").innerHTML=res.n+"<small>本</small>";$("rsD").innerHTML="目安 "+P.par+"本 ・ "+tm(res.s)+(res.h?"（ヒント"+res.h+"回 +"+res.h*20+"秒）":"");
 $("rsWhy").innerHTML=['<li class="on">器の色が、ぜんぶそろう</li>','<li class="'+(res.st>=2?"on":"")+'">一滴もこぼさない・たまりもなし</li>','<li class="'+(res.st>=3?"on":"")+'">水路が目安の'+P.par+'本いか</li>'].join("");
 resBtns(o.btns||[]);$("rsCmp").innerHTML="";$("rsShare").innerHTML="";setTimeout(function(){R.scrollIntoView({behavior:RM?"auto":"smooth",block:"start"})},60)}
function resBtns(list){var b=$("rsBtns");b.innerHTML="";list.forEach(function(x){var e=document.createElement("button");e.className="btn "+(x[2]||"ghost");e.textContent=x[0];e.onclick=x[1];b.appendChild(e)})}
function better(a,b){// a が b より良いか
 if(!b)return true;if(a.st!==b.st)return a.st>b.st;if(a.n!==b.n)return a.n<b.n;return a.s<b.s}
// ===== きょうの三皿 =====
function dayRec(dk){return ST.day[dk]||(ST.day[dk]={c:[]})}
function openDaily(dk){var r=dayRec(dk),i=r.c.length;if(i>=3){showSum(dk);return}var P=dailyPz(dk,i);
 startBoard(P,{ttl:dsLabel(dk)+" きょうの三皿　"+LV[i].name,chips:[LV[i].name+"（"+LV[i].sub+"）","全員同じ","器"+P.bowls.length+"つ"].concat(Object.keys(P.rocks).length?["岩"]:[]).concat(Object.keys(P.bridges).length?["かけ橋"]:[]).concat(P.src.some(function(s){return s.p===3})?["しろ水"]:[]),help:i===0&&!ST.help?helpTxt():"",
  onDone:function(res){r.c.push(res);ST.help=1;save();snd("ok");resShow(P,res,{btns:i<2?[["つぎの皿へ（"+LV[i+1].name+"）",function(){openDaily(dk)},"pri"]]:[["三皿の結果を見る",function(){showSum(dk)},"pri"]]});
   if(i===2)addHist({q:dayQ(dk),t:dsLabel(dk)+" きょうの三皿",d:todayStr(),s:"★"+dayStars(dk)+"/9"})}})}
function dayStars(dk){return ST.day[dk].c.reduce(function(a,x){return a+x.st},0)}
function dayQ(dk){var r=ST.day[dk];return"d"+dk+"."+r.c.map(function(x){return x.e+"~"+x.s}).join(".")}
function sumOf(list){var a={st:0,n:0,s:0};list.forEach(function(x){a.st+=x.st;a.n+=x.n;a.s+=x.s});return a}
function showSum(dk){var r=ST.day[dk],S=sumOf(r.c),g=$("sumG");$("sumTtl").textContent=dsLabel(dk)+" きょうの三皿";$("sumSub").textContent="全員同じ三皿";$("sumN").innerHTML=starSvg(Math.min(3,Math.floor(S.st/3)));$("sumT").innerHTML='★'+S.st+'<small> / 9</small>';$("sumD").textContent="水路 "+S.n+"本 ・ "+tm(S.s);
 g.innerHTML="";r.c.forEach(function(x,i){var P=dailyPz(dk,i),E=decE(P,x.e),d=document.createElement("div");d.className="sumr";d.appendChild(staticCv(P,E,150));d.insertAdjacentHTML("beforeend",'<div><b>'+LV[i].name+'</b><span>'+starTxt(x.st)+'</span><span>水路'+x.n+'本（目安'+P.par+'）・'+tm(x.s)+'</span></div>');g.appendChild(d)});
 var q=dayQ(dk),cmp=$("sumCmp");cmp.innerHTML="";if(FRIEND&&FRIEND.k==="d"&&FRIEND.dk===dk)cmpBlock(cmp,FRIEND,r.c.map(function(x){return x}),function(i){return dailyPz(dk,i)},function(i){return LV[i].name});
 shareBlock($("sumShare"),{h3:"友だちにも挑戦してもらう",main:"友だちに挑戦してもらう",text:"色水みち "+dsLabel(dk)+" きょうの三皿：★"+S.st+"/9・水路"+S.n+"本・"+tm(S.s)+"。同じ三皿で勝てる？",one:dsLabel(dk)+"のきょうの三皿 ★"+S.st+"/9 水路"+S.n+"本 "+tm(S.s),url:SITE+"?vs="+q,view:SITE+"?k="+q,col:"#2e5ca8",note:"リンクには、あなたの水路の引き方も入ります。ひらいた人は同じ三皿に挑戦して、ふたりの水路をならべてくらべられます。",img:function(n){return imgDaily(dk,n)}});
 show("s-sum")}
// ===== 水路めぐり =====
function stOpen(i){return i%6===0||!!ST.st[i-1]}
function openStages(){var L=$("chapL");L.innerHTML="";var tot=0;CH.forEach(function(ch,c){var d=document.createElement("div");d.className="chap";var h='<h3>'+esc(ch.name)+'</h3><p>'+esc(ch.sub)+'</p><div class="sg">';
 for(var k=0;k<6;k++){var i=c*6+k,s=ST.st[i];if(s)tot+=s.st;h+='<button class="sb'+(s?" done":"")+'" data-st="'+i+'"'+(stOpen(i)?"":" disabled")+'>'+(k+1)+'<small>'+(s?starTxt(s.st):stOpen(i)?"":"…")+'</small></button>'}
 d.innerHTML=h+'</div>';L.appendChild(d)});$("stgTot").textContent="★"+tot+" / "+STG*3;
 L.onclick=function(e){var b=e.target.closest("[data-st]");if(b&&!b.disabled)playStage(+b.dataset.st)};show("s-stages")}
function playStage(i){var P=stagePz(i),ch=CH[Math.floor(i/6)];
 startBoard(P,{ttl:ch.name+" "+(i%6+1),chips:[ch.name,"器"+P.bowls.length+"つ","目安"+P.par+"本"],help:i===0?helpTxt():i%6===0?'<b>'+esc(ch.name)+'</b>　'+esc(ch.sub):"",back:openStages,
  onDone:function(res){var old=ST.st[i];if(better(res,old))ST.st[i]=res;save();snd("ok");var q="s"+i+"."+res.e+"~"+res.s;
   addHist({q:q,t:"水路めぐり "+ch.name+" "+(i%6+1),d:todayStr(),s:starTxt(res.st)});
   resShow(P,res,{btns:[i+1<STG?["つぎへ",function(){if(stOpen(i+1))playStage(i+1);else openStages()},"pri"]:["めぐりの一覧へ",openStages,"pri"],["もう一回",function(){playStage(i)}]]});
   if(FRIEND&&FRIEND.k==="s"&&FRIEND.i===i)cmpBlock($("rsCmp"),FRIEND,[res],function(){return P},function(){return ch.name+" "+(i%6+1)});
   shareBlock($("rsShare"),{h3:"友だちにも挑戦してもらう",main:"友だちに挑戦してもらう",text:"色水みち「"+ch.name+" "+(i%6+1)+"」を"+starTxt(res.st)+"・水路"+res.n+"本でクリア。もっと少ない本数でできる？",one:"水路めぐり "+ch.name+" "+(i%6+1)+" "+starTxt(res.st)+" 水路"+res.n+"本",url:SITE+"?vs="+q,view:SITE+"?k="+q,col:"#2e5ca8",note:"リンクには、あなたの水路の引き方も入ります。",img:function(n){return imgSingle(P,decE(P,res.e),(n?n+"の":"")+"色水みち","水路めぐり「"+ch.name+" "+(i%6+1)+"」",res)}})}})}
// ===== れんしゅう =====
function rseed(){return Math.random().toString(36).slice(2,8).replace(/[^a-z0-9]/g,"a")}
function openPrac(){var L=$("pracL");L.innerHTML=LV.map(function(l,i){var d=["器2つ・まっすぐな色","器3つ・岩あり・まぜる量がだいじ","器3つ・岩・かけ橋・しろ水"][i];return'<button class="mb" data-lv="'+i+'"><span class="ic"><svg viewBox="0 0 44 44">'+[0,1,2].map(function(k){return'<circle cx="'+(12+k*10)+'" cy="22" r="4" fill="'+(k<=i?["#d63a42","#f2be2e","#2e5ca8"][k]:"rgba(36,48,63,.15)")+'"/>'}).join("")+'</svg></span><div><b>'+l.name+'（'+l.sub+'）</b><span>'+d+'</span></div></button>'}).join("");
 L.onclick=function(e){var b=e.target.closest("[data-lv]");if(b)playPrac(+b.dataset.lv,rseed())};show("s-prac")}
function playPrac(lv,seed){var P=pracPz(lv,seed);
 startBoard(P,{ttl:"れんしゅう　"+LV[lv].name,chips:[LV[lv].name+"（"+LV[lv].sub+"）","器"+P.bowls.length+"つ","目安"+P.par+"本"],back:openPrac,
  onDone:function(res){snd("ok");var q="p"+lv+seed+"."+res.e+"~"+res.s;addHist({q:q,t:"れんしゅう "+LV[lv].name,d:todayStr(),s:starTxt(res.st)});
   resShow(P,res,{btns:[["つぎの問題",function(){playPrac(lv,rseed())},"pri"],["むずかしさをえらぶ",openPrac]]});
   if(FRIEND&&FRIEND.k==="p"&&FRIEND.lv===lv&&FRIEND.seed===seed)cmpBlock($("rsCmp"),FRIEND,[res],function(){return P},function(){return"れんしゅう "+LV[lv].name});
   shareBlock($("rsShare"),{h3:"この問題を友だちに出す",main:"友だちに出題する",text:"色水みちの問題、"+starTxt(res.st)+"・水路"+res.n+"本でといたよ。同じ問題、もっと少ない本数でできる？",one:"色水みち れんしゅう（"+LV[lv].name+"）"+starTxt(res.st)+" 水路"+res.n+"本",url:SITE+"?vs="+q,view:SITE+"?k="+q,col:"#2e5ca8",note:"リンクをひらいた人は、同じ問題に挑戦できます。",img:function(n){return imgSingle(P,decE(P,res.e),(n?n+"の":"")+"色水みち","れんしゅう（"+LV[lv].name+"）",res)}})}})}
// ===== じゆう帳（作って送る） =====
function openFree(base){var srcs=base?base.srcs.slice():[0,-1,1,-1,2,-1,-1],P=freeP(srcs);
 startBoard(P,{ttl:base&&base.relay?"つづきを描く（"+(base.gen+1)+"代目）":"じゆう帳",chips:base&&base.relay?["友だちの水路のつづき","布を染めよう"]:["作って送る","布を染めよう"],E:base?base.E:{},srcs:srcs,noHint:true,base:base||null,
  help:base&&base.relay?"友だちの水路に、好きなだけ足したり消したりして、送りかえそう。上の小皿をタップすると絵の具が変わります。":"上の小皿をタップすると絵の具が変わります（なし・べに・きはだ・あい・しろ）。水路をなぞって、いちばん下の布を染めよう。"})}
function randFree(){var R=rng("rf"+Math.random()),srcs=[-1,-1,-1,-1,-1,-1,-1],k=2+Math.floor(R()*3),cols=shuf(R,[0,1,2,3,4,5,6]).slice(0,k),pg=shuf(R,[0,1,2]).concat(shuf(R,[3,0,1,2]));cols.forEach(function(c,i){srcs[c]=pg[i]});
 var P=freeP(srcs),E={},wet={};P.src.forEach(function(s){wet[s.c]=1});for(var r=0;r<P.H-1;r++)for(var c=0;c<P.W;c++){if(!wet[r*P.W+c])continue;var cand=shuf(R,[-1,0,1]).filter(function(d){return c+d>=0&&c+d<P.W}),n=R()<.3?2:1;
  for(var z=0;z<cand.length&&n>0;z++){var e=eid(P,r,c,cand[z]),x=crossOf(P,e);if(x>=0&&E[x])continue;E[e]=1;wet[(r+1)*P.W+c+cand[z]]=1;n--}}return{srcs:srcs,E:E}}
$("tRand").onclick=function(){if(!G||!G.P.free)return;var o=randFree();G.undo.push(copyE(G.E));G.srcs=o.srcs;G.P=freeP(o.srcs);G.E=o.E;G.A={};relayout();recalc();snd("drop",3)};
function finishFree(){var P=G.P,code=encFree(G.srcs,G.E),b=G.opt.base,gen=b&&b.relay?b.gen+1:1,prev=b&&b.relay?b.code:null,q="w"+gen+"."+(prev?prev+".":"")+code,s=freeStats(P,G.F);
 G.fin=true;$("plArea").hidden=true;snd("ok");
 ST.works=ST.works.filter(function(w){return w.c!==code});ST.works.unshift({c:code,g:gen,d:todayStr()});ST.works=ST.works.slice(0,30);save();
 addHist({q:q,t:gen>1?"じゆう帳（"+gen+"代目の合作）":"じゆう帳",d:todayStr(),s:s.colors+"色"});
 var R=$("resArea");R.hidden=false;$("rsStars").innerHTML="";$("rsN").innerHTML=s.colors+"<small>色の布</small>";$("rsD").innerHTML="水路 "+eCount(G.E)+"本・分かれ道 "+s.split+"・合流 "+s.merge+(gen>1?"・"+gen+"代目":"");$("rsWhy").innerHTML="";
 var keep={srcs:G.srcs.slice(),E:copyE(G.E),code:code,gen:gen,relay:true};resBtns([["もう一枚つくる",function(){openFree()},"pri"],["このつづきを描く",function(){openFree(keep)}]]);
 $("rsCmp").innerHTML="";if(FRIEND&&FRIEND.k==="w")cmpFree($("rsCmp"),FRIEND.cur,{srcs:G.srcs.slice(),E:copyE(G.E)});
 shareBlock($("rsShare"),{h3:"友だちに送る",main:"友だちに送る",text:gen>1?"色水みちで、"+gen+"人目として水路を足したよ（布が"+s.colors+"色）。つづきを描いて送りかえして":"色水みちで、色水の水路を描いて布を染めたよ（"+s.colors+"色）。つづきを描いて送りかえして",one:(gen>1?gen+"代目の合作":"じゆう帳")+"：布が"+s.colors+"色・水路"+eCount(G.E)+"本",url:SITE+"?vs="+q,view:SITE+"?k="+q,col:rgbS(clothCols(P,G.F).filter(Boolean)[0]||[46,92,168]).replace(/rgb\((\d+),(\d+),(\d+)\)/,function(m,a,b2,c){return"#"+[a,b2,c].map(function(x){return(+x).toString(16).padStart(2,"0")}).join("")}),note:"水路と絵の具は、まるごとリンクに入ります（どこにも保存しません）。ひらいた人は、つづきを描いて送りかえせます。",img:function(n){return imgFree(G?G.srcs:decFree(code).srcs,decFree(code).E,n,gen)}});
 setTimeout(function(){R.scrollIntoView({behavior:RM?"auto":"smooth",block:"start"})},60)}
// ===== 友だちとくらべる =====
function cmpBlock(box,F,mine,pzOf,lblOf){var sec=document.createElement("div");sec.className="sec";sec.innerHTML='<h3>友だちとくらべると</h3>';var fr=[],me=[];
 mine.forEach(function(x,i){var P=pzOf(i),fE=F.res[i]&&F.res[i].E;if(!fE)return;var fj=judge(P,fE),fx={st:fj.stars,n:fj.n,s:F.res[i].s},mE=decE(P,x.e);fr.push(fx);me.push(x);
  var t=document.createElement("div");t.innerHTML='<p class="tiny" style="margin:8px 0 4px;font-weight:900;color:var(--ink)">'+esc(lblOf(i))+'</p>';var g=document.createElement("div");g.className="cmp";
  [["友だち",fE,fx],["あなた",mE,x]].forEach(function(y){var d=document.createElement("div");d.appendChild(staticCv(P,y[1],260));d.insertAdjacentHTML("beforeend",'<b>'+starTxt(y[2].st)+'</b>'+y[0]+'：'+y[2].n+'本・'+tm(y[2].s));g.appendChild(d)});t.appendChild(g);sec.appendChild(t)});
 var A=sumOf(me),B=sumOf(fr),win=better(A,B),same=A.st===B.st&&A.n===B.n&&A.s===B.s;
 var v=same?"まったくの引き分け！":win?"あなたの勝ち！":"友だちの勝ち。",why=A.st!==B.st?"★の数で "+A.st+" 対 "+B.st:A.n!==B.n?"★は同じ。水路の本数で "+A.n+" 対 "+B.n:"★も本数も同じ。タイムで "+tm(A.s)+" 対 "+tm(B.s);
 sec.insertAdjacentHTML("beforeend",'<div class="verdict">'+v+'</div><p class="tiny" style="text-align:center;margin-top:2px">'+why+(win?"。この結果を送りかえそう":"。もう一回やれば、きっと勝てる")+'</p>');box.appendChild(sec)}
function cmpFree(box,a,b){var sec=document.createElement("div");sec.className="sec";sec.innerHTML='<h3>友だちとくらべると</h3>';var g=document.createElement("div");g.className="cmp";var st=[];
 [["友だち",a],["あなた",b]].forEach(function(y){var P=freeP(y[1].srcs),F=flow(P,y[1].E),s=freeStats(P,F);st.push(s);var d=document.createElement("div");d.appendChild(staticCv(P,y[1].E,260));d.insertAdjacentHTML("beforeend",'<b>'+s.colors+'色</b>'+y[0]+'：水路'+eCount(y[1].E)+'本');g.appendChild(d)});sec.appendChild(g);
 var both={};[a,b].forEach(function(y){var P=freeP(y.srcs);clothCols(P,flow(P,y.E)).forEach(function(c){if(c)both[c.join(",")]=1})});var n=Object.keys(both).length;
 sec.insertAdjacentHTML("beforeend",'<div class="verdict">ふたりの布をあわせると '+n+'色</div><p class="tiny" style="text-align:center;margin-top:2px">'+(st[1].colors>st[0].colors?"あなたの布のほうが色が多い":st[1].colors<st[0].colors?"友だちの布のほうが色が多い":"色の数は同じ")+'。分かれ道は '+st[0].split+' と '+st[1].split+'</p>');box.appendChild(sec)}
// ===== シェアのかたまり =====
var SBN=0;
function shareBlock(box,R){var p="sb"+(++SBN)+"_",nm=myName();
 box.innerHTML='<a class="atm" href="'+atsuUrl("result")+'">'+ATM_SVG+'<div><b>アツマルで遊ぶ</b><span>友だちとオンラインで遊べるミニゲーム集。登録なしですぐ遊べる</span></div><em>›</em></a>'+
 '<div class="sec"><h3>'+R.h3+'</h3><div class="shb"><button class="btn pri" id="'+p+'nat">'+R.main+'</button><div class="row2"><a class="btn sm b-x" id="'+p+'x" target="_blank" rel="noopener">Xでシェア</a><a class="btn sm b-line" id="'+p+'l" target="_blank" rel="noopener">LINEで送る</a></div><button class="btn sm ghost" id="'+p+'cp">リンクをコピー</button><button class="btn sm ghost" id="'+p+'vw">見るだけのリンクをコピー</button></div><p class="tiny">'+R.note+'</p></div>'+
 '<div class="sec"><h3>アツマルのみんなに見せる</h3><div class="shb"><a class="btn sm b-am" id="'+p+'ap" target="_blank" rel="noopener">広場に投稿</a><a class="btn sm b-amf" id="'+p+'af" target="_blank" rel="noopener">フレンドに送る</a><a class="btn sm b-tg" id="'+p+'at" target="_blank" rel="noopener">ツナガル（SNS）に投稿する</a></div></div>'+
 '<div class="sec"><h3>名前入りの画像</h3><input class="nm" id="'+p+'nm" maxlength="10" placeholder="なまえ（10文字まで・なくてもOK）" autocomplete="off" value="'+esc(nm)+'"><button class="btn sm kin" id="'+p+'img">名前入りの画像を作る</button><p class="tiny">名前はこの端末の中だけで使います（どこにも送りません）。</p></div>'+
 '<div class="sec"><h3>これまでの結果</h3><div class="list histL"></div></div>';
 $(p+"x").href="https://twitter.com/intent/tweet?text="+encodeURIComponent(R.text+" #色水みち")+"&url="+encodeURIComponent(R.url);
 $(p+"l").href="https://social-plugins.line.me/lineit/share?url="+encodeURIComponent(R.url)+"&text="+encodeURIComponent(R.text);
 var qs="t="+encodeURIComponent(SITE_NAME)+"&r="+encodeURIComponent(cleanTxt(R.one,90))+"&u="+encodeURIComponent(R.url)+"&c="+encodeURIComponent(R.col);
 $(p+"ap").href=ATSU+"?lpshare=1&"+qs;$(p+"af").href=ATSU+"?lpshare=1&"+qs+"&to=friends";$(p+"at").href=TGR+"?share=1&"+qs;
 $(p+"nat").onclick=function(){if(navigator.share)navigator.share({title:SITE_NAME,text:R.text,url:R.url}).catch(function(){});else copy(R.text+" "+R.url)};
 $(p+"cp").onclick=function(){copy(R.url)};$(p+"vw").onclick=function(){copy(R.view)};
 $(p+"img").onclick=function(){var n=cleanTxt($(p+"nm").value,10);$(p+"nm").value=n;setName(n);var go=function(){var cv=R.img(n);cv.toBlob(function(b){if(!b)return;var f=new File([b],"iromizu.png",{type:"image/png"});if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:SITE_NAME,text:R.text}).catch(function(){dl(b)});else dl(b)},"image/png")};if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load("600 40px 'Klee One'"),document.fonts.load("900 30px 'Zen Kaku Gothic New'")]).then(go,go);else go()};
 renderHist()}
var ATM_SVG='<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="20" fill="#fff"/><circle cx="15" cy="20" r="4" fill="#e0503a"/><circle cx="29" cy="20" r="4" fill="#2f5fb0"/><circle cx="22" cy="29" r="4" fill="#f0b429"/></svg>';
function dl(b){var u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download="iromizu.png";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);toast("画像を保存しました")}
function renderHist(){document.querySelectorAll(".histL").forEach(function(L){if(!ST.hist.length){L.innerHTML='<div class="empty">まだありません。遊ぶとここに残ります</div>';return}
 L.innerHTML=ST.hist.map(function(h){return'<button class="li" data-q="'+esc(h.q)+'"><div><b>'+esc(h.t)+'</b><br><span>'+esc(h.d)+'</span></div><em>'+esc(h.s)+'</em></button>'}).join("")})}
document.addEventListener("click",function(e){var b=e.target.closest(".li[data-q]");if(!b)return;var F=parseQ(b.dataset.q);if(F)openView(F,true)});
// ===== 名前入りの画像 =====
function fitText(c,t,x,y,mw,fs,ff,wt){var s=fs;c.font=(wt||"600")+" "+s+"px "+ff;while(c.measureText(t).width>mw&&s>20){s-=2;c.font=(wt||"600")+" "+s+"px "+ff}c.fillText(t,x,y)}
function imgBase(title,sub){var W=1080,H=1500,cv=mkCv(W,H),c=cv.getContext("2d");drawPaper(c,{w:W,h:H});
 // 上のにじみ
 [[180,90,[214,58,66]],[540,60,[242,190,46]],[900,95,[46,92,168]]].forEach(function(b){var g=c.createRadialGradient(b[0],b[1],10,b[0],b[1],260);g.addColorStop(0,rgbS(b[2],.22));g.addColorStop(1,rgbS(b[2],0));c.fillStyle=g;c.fillRect(0,0,W,360)});
 c.strokeStyle="rgba(46,92,168,.55)";c.lineWidth=4;c.strokeRect(34,34,W-68,H-68);c.strokeStyle="rgba(46,92,168,.25)";c.lineWidth=2;c.strokeRect(48,48,W-96,H-96);
 c.textAlign="center";c.fillStyle="#24303f";fitText(c,title,W/2,150,W-180,74,FD);c.fillStyle="#5b6778";c.font="700 30px "+GO;c.fillText(sub,W/2,205);return{cv:cv,c:c,W:W,H:H}}
function imgFoot(o,no){var c=o.c,W=o.W,H=o.H;c.textAlign="left";c.fillStyle="#5b6778";c.font="700 26px "+GO;c.fillText("No."+no,90,H-150);c.textAlign="right";c.fillText(todayStr(),W-90,H-150);
 c.textAlign="center";c.fillStyle="#2e5ca8";c.font="900 34px "+GO;c.fillText("#色水みち",W/2,H-100);c.fillStyle="#5b6778";c.font="700 24px "+GO;c.fillText("iromizu.pages.dev　／　アツマルの仲間のサイト",W/2,H-62)}
function shadowDraw(c,cv,x,y,w,h){c.save();c.shadowColor="rgba(60,40,20,.22)";c.shadowBlur=20;c.shadowOffsetY=6;c.fillStyle="#fff";c.fillRect(x,y,w,h);c.restore();c.drawImage(cv,x,y,w,h)}
function imgDaily(dk,n){var o=imgBase((n?n+"の":"")+"色水みち",dsLabel(dk)+"　きょうの三皿（全員同じ問題）"),c=o.c,W=o.W,r=ST.day[dk],S=sumOf(r.c);
 var bw=300,gap=(W-180-bw*3)/2;r.c.forEach(function(x,i){var P=dailyPz(dk,i),E=decE(P,x.e),cv=staticCv(P,E,bw*2),h=cv.height/2,xx=90+i*(bw+gap),y=260+(560-h)/2;shadowDraw(c,cv,xx,y,bw,h);
  c.textAlign="center";c.fillStyle="#24303f";c.font="700 34px "+FD;c.fillText(LV[i].name,xx+bw/2,860);c.fillStyle="#e0a52c";c.font="700 44px "+GO;c.fillText(starTxt(x.st),xx+bw/2,920);c.fillStyle="#5b6778";c.font="700 26px "+GO;c.fillText("水路"+x.n+"本（目安"+P.par+"）",xx+bw/2,966);c.fillText(tm(x.s),xx+bw/2,1004)});
 c.textAlign="center";c.fillStyle="#24303f";c.font="900 110px "+GO;c.fillText("★"+S.st,W/2-40,1160);c.font="900 50px "+GO;c.fillText("/ 9",W/2+130,1160);c.fillStyle="#5b6778";c.font="700 34px "+GO;c.fillText("水路 "+S.n+"本 ・ "+tm(S.s),W/2,1230);
 imgFoot(o,dk.slice(2));return o.cv}
function imgSingle(P,E,title,sub,res){var o=imgBase(title,sub),c=o.c,W=o.W,cv=staticCv(P,E,1100),w=Math.min(620,cv.width/2*0.9),h=cv.height/cv.width*w;if(h>820){h=820;w=cv.width/cv.height*h}shadowDraw(c,cv,(W-w)/2,250,w,h);
 c.textAlign="center";c.fillStyle="#e0a52c";c.font="700 70px "+GO;c.fillText(starTxt(res.st),W/2,1165);c.fillStyle="#24303f";c.font="900 44px "+GO;c.fillText("水路 "+res.n+"本（目安"+P.par+"本）・"+tm(res.s),W/2,1240);
 imgFoot(o,String(hs(encE(P,E))%100000).padStart(5,"0"));return o.cv}
function imgFree(srcs,E,n,gen){var P=freeP(srcs),F=flow(P,E),s=freeStats(P,F),o=imgBase((n?n+"の":"")+"染め布",gen>1?gen+"人でつないだ色水みち":"色水みち　じゆう帳"),c=o.c,W=o.W,cv=staticCv(P,E,1100),h=860,w=cv.width/cv.height*h;shadowDraw(c,cv,(W-w)/2,250,w,h);
 c.textAlign="center";c.fillStyle="#24303f";c.font="900 56px "+GO;c.fillText(s.colors+"色の布",W/2,1200);c.fillStyle="#5b6778";c.font="700 32px "+GO;c.fillText("水路 "+eCount(E)+"本 ・ 分かれ道 "+s.split+" ・ 合流 "+s.merge,W/2,1256);
 imgFoot(o,String(hs(encFree(srcs,E))%100000).padStart(5,"0"));return o.cv}
// ===== 見るだけ =====
function openView(F,mine){var b=$("vwBox");b.innerHTML='<p class="tiny" style="text-align:center;margin:0 0 6px">'+(mine?"あなたの記録":"友だちが送ってくれた色水みち")+'</p>';
 if(F.k==="w"){var P=freeP(F.cur.srcs),s=freeStats(P,flow(P,F.cur.E)),d=document.createElement("div");d.className="vwbig";d.appendChild(staticCv(P,F.cur.E,560));d.insertAdjacentHTML("beforeend",'<p><b>'+s.colors+'色の布</b>　水路'+eCount(F.cur.E)+'本'+(F.gen>1?"・"+F.gen+"代目の合作":"")+'</p>');b.appendChild(d);
  $("vwTry").textContent="つづきを描いて送りかえす";$("vwTry").onclick=function(){if(!mine)FRIEND=F;openFree({srcs:F.cur.srcs,E:F.cur.E,code:F.code,gen:F.gen,relay:true})};$("vwNew").hidden=false;$("vwNew").onclick=function(){if(!mine)FRIEND=F;openFree()};show("s-view");return}
 $("vwNew").hidden=true;ctxList(F).forEach(function(o){var d=document.createElement("div");d.className="sumr";d.style.marginTop="10px";var j=judge(o.P,o.E);d.appendChild(staticCv(o.P,o.E,150));d.insertAdjacentHTML("beforeend",'<div><b>'+esc(o.lbl)+'</b><span>'+starTxt(j.stars)+'</span><span>水路'+j.n+'本（目安'+o.P.par+'）・'+tm(o.s)+'</span></div>');b.appendChild(d)});
 $("vwTry").textContent="同じ問題に挑戦する";$("vwTry").onclick=function(){if(!mine)FRIEND=F;tryF(F)};show("s-view")}
function ctxList(F){if(F.k==="d")return F.res.map(function(x,i){return{P:dailyPz(F.dk,i),E:x.E,s:x.s,lbl:dsLabel(F.dk)+" "+LV[i].name}});if(F.k==="s"){var P=stagePz(F.i),ch=CH[Math.floor(F.i/6)];return[{P:P,E:F.res[0].E,s:F.res[0].s,lbl:"水路めぐり "+ch.name+" "+(F.i%6+1)}]}var p=pracPz(F.lv,F.seed);return[{P:p,E:F.res[0].E,s:F.res[0].s,lbl:"れんしゅう（"+LV[F.lv].name+"）"}]}
function tryF(F){if(F.k==="d"){var r=ST.day[F.dk];if(r&&r.c.length>=3)showSum(F.dk);else openDaily(F.dk)}else if(F.k==="s")playStage(F.i);else playPrac(F.lv,F.seed)}
// ===== リンクの読みとり =====
var FRIEND=null;
function parseRes(P,s){var m=/^([A-Za-z0-9_-]{1,80})~(\d{1,5})$/.exec(s||"");if(!m)return null;var E=decE(P,m[1]);if(!E)return null;var j=judge(P,E);if(!j.clear)return null;return{E:E,s:+m[2]}}
function parseQ(v){if(!v||v.length>500)return null;var m,a,i;
 if((m=/^d(20[2-3]\d[01]\d[0-3]\d)\.(.+)$/.exec(v))){a=m[2].split(".");if(a.length<1||a.length>3)return null;var res=[];for(i=0;i<a.length;i++){var r=parseRes(dailyPz(m[1],i),a[i]);if(!r)return null;res.push(r)}return{k:"d",dk:m[1],res:res}}
 if((m=/^s(\d{1,2})\.(.+)$/.exec(v))&&+m[1]<STG){var r2=parseRes(stagePz(+m[1]),m[2]);return r2?{k:"s",i:+m[1],res:[r2]}:null}
 if((m=/^p([012])([a-z0-9]{3,10})\.(.+)$/.exec(v))){var r3=parseRes(pracPz(+m[1],m[2]),m[3]);return r3?{k:"p",lv:+m[1],seed:m[2],res:[r3]}:null}
 if((m=/^w(\d{1,2})\.(?:([0-4]{7}[A-Za-z0-9_-]+)\.)?([0-4]{7}[A-Za-z0-9_-]+)$/.exec(v))){var cur=decFree(m[3]);if(!cur)return null;var prev=m[2]?decFree(m[2]):null;return{k:"w",gen:+m[1],cur:cur,prev:prev,code:m[3]}}
 return null}
function vsHome(){var b=$("vsBox");b.innerHTML="";if(!FRIEND)return;var F=FRIEND,d=document.createElement("div");d.className="vsb";
 if(F.k==="w"){var P=freeP(F.cur.srcs),s=freeStats(P,flow(P,F.cur.E));d.appendChild(staticCv(P,F.cur.E,200));d.insertAdjacentHTML("beforeend",'<div>友だちから色水の水路がとどきました。布は <b>'+s.colors+'色</b>'+(F.gen>1?"（"+F.gen+"代目の合作）":"")+'。つづきを描いて送りかえす？</div><button class="btn pri" id="vsGo">見て、つづきを描く</button>');b.appendChild(d);$("vsGo").onclick=function(){openView(F,false)};return}
 var L=ctxList(F),S=sumOf(L.map(function(o){var j=judge(o.P,o.E);return{st:j.stars,n:j.n,s:o.s}}));d.appendChild(staticCv(L[0].P,L[0].E,200));
 d.insertAdjacentHTML("beforeend",'<div>友だちの記録（'+esc(F.k==="d"?dsLabel(F.dk)+"のきょうの三皿":L[0].lbl)+'）は <b>★'+S.st+'・水路'+S.n+'本</b>。'+(F.k==="d"?"同じ三皿で、勝てる？":"同じ問題で、勝てる？")+'</div><button class="btn pri" id="vsGo">同じ問題に挑戦する</button>');b.appendChild(d);$("vsGo").onclick=function(){tryF(F)}}
// ===== ホーム =====
function helpTxt(){return'上の<b>小皿</b>から下の<b>器</b>へ、点から点へ指でなぞって水路をつくろう。合流すると色がまざり、分かれ道では水が同じ量ずつ分かれます。水路をタップすると消せます。'}
function renderHome(){var dk=todayKey(),r=ST.day[dk],n=r?r.c.length:0;$("dailyEm").textContent=n>=3?"★"+dayStars(dk)+"/9":n+"/3";
 var c=0,s3=0;for(var i=0;i<STG;i++)if(ST.st[i]){c++;s3+=ST.st[i].st}$("stgEm").textContent=c?"★"+s3+"/"+STG*3:"";$("freeEm").textContent=ST.works.length?ST.works.length+"枚":"";
 var d=jst(),m=d.getUTCMonth(),dd=d.getUTCDate();$("cd").innerHTML=m===0&&dd<=3?"あけましておめでとう　<b>"+d.getUTCFullYear()+"</b>":m===11&&dd>=25?"年越しまで あと <b>"+(32-dd)+"</b> 日":"きょうの三皿は <b>"+dsLabel(dk)+"</b>";
 vsHome();renderHist()}
$("goDaily").onclick=function(){openDaily(todayKey())};$("goStages").onclick=openStages;$("goPrac").onclick=openPrac;$("goFree").onclick=function(){openFree()};
// ----- ホームの絵（水路がのびて色がまざる） -----
var HERO={on:true,run:false,i:0,t0:0,P:null};
function heroLoop(){if(HERO.run)return;HERO.run=true;var cv=$("heroCv");(function f(now){if(!HERO.on){HERO.run=false;return}var r=cv.getBoundingClientRect(),w=Math.round(r.width*DPR),h=Math.round(r.height*DPR);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;HERO.bg=null}
 var T=7000;if(!HERO.P||now-HERO.t0>T){HERO.P=genPuzzle(LV[1].o,"hero"+(HERO.i++));HERO.t0=now;HERO.bg=null}var P=HERO.P,L0=lay(P,100),L=lay(P,Math.min(r.width,r.height/(L0.h/L0.w)));var ox=(r.width-L.w)/2;
 if(!HERO.bg){HERO.bg=mkCv(w,h);var bc=HERO.bg.getContext("2d");bc.scale(DPR,DPR);drawPaper(bc,{w:r.width,h:r.height});bc.translate(ox,(r.height-L.h)/2);drawStatic(bc,P,L)}
 var p=RM?1:Math.min(1,(now-HERO.t0)/4200),k=Math.round(P.sol.length*p),E={};P.sol.slice(0,k).forEach(function(e){E[e]=1});
 var c=cv.getContext("2d");c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.drawImage(HERO.bg,0,0);c.setTransform(DPR,0,0,DPR,ox*DPR,(r.height-L.h)/2*DPR);drawFlow(c,P,L,E,flow(P,E),null,RM?null:now/1000,null,true);
 var out=RM?0:clamp((now-HERO.t0-(T-400))/400,0,1);if(out>0){c.setTransform(1,0,0,1,0,0);c.fillStyle="rgba(248,244,236,"+out+")";c.fillRect(0,0,w,h)}
 if(RM){HERO.run=false;return}requestAnimationFrame(f)})(performance.now())}
// ----- フッター -----
document.querySelectorAll("[data-atm]").forEach(function(a){a.href=atsuUrl(a.dataset.atm)});
document.querySelectorAll(".ftbox").forEach(function(b){b.innerHTML='<div class="ft"><a class="atm" href="'+atsuUrl("footer")+'">'+ATM_SVG+'<div><b>アツマルで遊ぶ</b><span>友だちとオンラインで遊べるミニゲーム集</span></div><em>›</em></a><div class="ft-links"><a href="'+MATOME+'">ほかのあそびサイト<span>アツマルの仲間のサイト一覧</span></a><a href="'+atsuUrl("footer2")+'">アツマル<span>登録なしですぐ遊べる</span></a></div><p>色水みち は アツマル の仲間のサイトです<br>無料・登録不要 ／ 運営：アツマル運営<br>記録は、この端末の中と、送るリンクの中だけに入っています（どこにも保存しません）。</p><nav><a href="'+atsuUrl("contact")+'">お問い合わせ（アツマルの要望箱へ）</a></nav></div>'});
(function(){var q=new URLSearchParams(location.search),k=parseQ(q.get("k")),v=parseQ(q.get("vs"));
 if(v)FRIEND=v;renderHome();if(k){openView(k,false);return}show("s-home")})();
