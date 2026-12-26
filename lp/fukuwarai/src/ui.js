// ===== 画面のしくみ =====
var SITE="https://fukuwarai-vu4.pages.dev/",PROJECT="fukuwarai",SITE_NAME="めかくし福笑い",ATSU="https://atsumaru-7sn.pages.dev/",TGR="https://tsunagaru-578.pages.dev/",MATOME="https://matome-2f7.pages.dev/";
var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var DPR=Math.min(2,window.devicePixelRatio||1);
function $(i){return document.getElementById(i)}
function atsuUrl(w){return ATSU+"?from="+PROJECT+"_"+w}
function toast(t){var e=$("toast");e.textContent=t;e.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove("on")},2400)}
function copy(t){function ok(){toast("コピーしました")}function fb(){var a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();try{document.execCommand("copy");ok()}catch(e){toast("コピーできませんでした")}a.remove()}if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,fb);else fb()}
function cleanTxt(s,n){return String(s||"").replace(/[\r\n\t<>&"']/g," ").trim().slice(0,n)}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function myName(){try{return cleanTxt(localStorage.getItem("lp_nm")||"",10)}catch(e){return""}}
function setName(n){try{localStorage.setItem("lp_nm",n)}catch(e){}}
function mkCv(w,h){var c=document.createElement("canvas");c.width=w;c.height=h;return c}
function easeO(p){return 1-Math.pow(1-p,3)}
function easeIO(p){return p<.5?2*p*p:1-2*(1-p)*(1-p)}
function back(p){var s=1.7;p=p-1;return p*p*((s+1)*p+s)+1}
function jst(){return new Date(Date.now()+9*3600e3)}
function todayKey(){var d=jst();return d.getUTCFullYear()+String(d.getUTCMonth()+1).padStart(2,"0")+String(d.getUTCDate()).padStart(2,"0")}
function dsLabel(dk){return(+dk.slice(4,6))+"/"+(+dk.slice(6,8))}
function todayStr(){var d=jst();return d.getUTCFullYear()+"."+(d.getUTCMonth()+1)+"."+d.getUTCDate()}
var ST=(function(){var d={day:{},st:{},seen:{},hist:[],snd:1,fn:["",""]};try{var s=JSON.parse(localStorage.getItem("fkw_v1")||"{}");for(var k in d)if(s[k]!=null)d[k]=s[k]}catch(e){}return d})();
function save(){try{localStorage.setItem("fkw_v1",JSON.stringify(ST))}catch(e){}}
function addHist(h){ST.hist=ST.hist.filter(function(x){return x.q!==h.q});ST.hist.unshift(h);ST.hist=ST.hist.slice(0,30);save();renderHist()}
function seen(f,s){ST.seen[f]=Math.max(ST.seen[f]||0,s);save()}
function starSvg(n){var o="";for(var i=0;i<3;i++)o+='<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.2 6.6.7-5 4.5 1.4 6.6L12 17.2l-5.9 3.3 1.4-6.6-5-4.5 6.6-.7z" fill="'+(i<n?"#e0a52c":"rgba(44,36,32,.13)")+'"/></svg>';return o}
function starTxt(n){return"★★★".slice(0,n)+"☆☆☆".slice(0,3-n)}
var SCR=["s-home","s-play","s-sum","s-stages","s-book","s-prac","s-futari","s-pass","s-fres","s-view"];
function show(id){SCR.forEach(function(s){var e=$(s);e.hidden=s!==id;if(s===id){e.classList.remove("scr");void e.offsetWidth;e.classList.add("scr")}});window.scrollTo(0,0);HERO.on=id==="s-home";if(HERO.on)heroLoop()}
function goHome(){G=null;D=null;drawDrag();renderHome();show("s-home")}
document.querySelectorAll("[data-home]").forEach(function(b){b.onclick=goHome});
// ----- 音（その場で作る。ファイルなし） -----
var AC=null;
function snd(kind,i){if(!ST.snd)return;try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();var t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.connect(g);g.connect(AC.destination);
 var f=kind==="pon"?520+(i||0)*40:kind==="pop"?380+(i||0)*70:kind==="don"?140:660;o.type=kind==="don"?"triangle":"sine";o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*(kind==="don"?.6:1.5),t+.12);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(kind==="don"?.32:.18,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+(kind==="don"?.35:.18));o.start(t);o.stop(t+.4)}catch(e){}}
function sndIcon(){$("sndIc").innerHTML=ST.snd?'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>':'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>'}
$("sndBtn").onclick=function(){ST.snd=ST.snd?0:1;save();sndIcon();if(ST.snd)snd("pon")};
function buzz(n){try{if(navigator.vibrate)navigator.vibrate(n)}catch(e){}}
// ===== 遊ぶ（1つのお面） =====
var G=null,D=null;
var BC=$("board"),BX=BC.getContext("2d"),DC=$("drag"),DX=DC.getContext("2d"),DSC=$("dishCv"),DSX=DSC.getContext("2d");
function fitCv(cv){var r=cv.getBoundingClientRect(),w=Math.max(1,Math.round(r.width*DPR)),h=Math.max(1,Math.round(r.height*DPR));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}return r}
function fitDrag(){DC.width=Math.round(innerWidth*DPR);DC.height=Math.round(innerHeight*DPR)}
window.addEventListener("resize",function(){fitDrag();if(G){render();renderDish()}});
var TW={hide:"めかくし",show:"みえる",tilt:"かたむき",rot:"くるり",dim:"うすやみ"};
function cfgChips(cfg){var a=[];a.push(cfg.hide?"めかくし":"みえる");if(cfg.tilt.some(function(t){return t}))a.push("かたむき");if(cfg.rot)a.push("くるり"+(cfg.rot===180?"（さかさ）":"（よこ）"));if(cfg.dim<1)a.push("うすやみ");a.push("パーツ"+cfg.parts.length+"つ");a.push("おぼえる"+cfg.mem+"秒");return a}
function startPlay(cfg,opt){D=null;drawDrag();
 G={cfg:cfg,opt:opt,phase:"mem",pl:cfg.parts.map(function(){return null}),ang:cfg.parts.map(function(p,i){return p.a+cfg.tilt[i]}),queue:cfg.order.slice(),stack:[],rot:0,dim:1,fade:1,pop:null,view:"mine"};
 $("plTtl").textContent=opt.ttl;$("plChips").innerHTML=(opt.lv?[opt.lv]:[]).concat(cfgChips(cfg)).map(function(t,i){return'<span class="chip'+(opt.lv&&i===0?" lv":(i===(opt.lv?1:0)?" on":""))+'">'+esc(t)+'</span>'}).join("");
 $("memArea").hidden=false;$("plArea").hidden=true;$("resArea").hidden=true;$("memo").hidden=false;$("cloth").style.transition="none";$("cloth").style.height="0";
 show("s-play");sndIcon();fitCv(BC);G.memEnd=performance.now()+cfg.mem*1000;G.memLen=cfg.mem*1000;$("plStt").innerHTML="この顔をおぼえて！";
 $("memGo").onclick=function(){if(G&&G.phase==="mem")toPlace()};
 $("plBack").onclick=opt.back||goHome;
 (function tick(){if(!G||G.phase!=="mem")return;var left=G.memEnd-performance.now();if(left<=0){toPlace();return}$("memoI").style.transform="scaleX("+(left/G.memLen)+")";$("plStt").innerHTML="この顔をおぼえて！ <b>"+(left/1000).toFixed(1)+"</b>秒";render();requestAnimationFrame(tick)})()}
function render(){if(!G)return;var r=fitCv(BC),c=BX;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,BC.width,BC.height);c.scale(BC.width/1000,BC.height/1000);
 var cfg=G.cfg,parts=[],ph=G.phase,o={rot:G.rot,dim:G.dim};
 if(ph==="mem"||ph==="trans"){if(G.fade>0)parts=correctParts(cfg).map(function(d){d.al=G.fade;return d})}
 else if(ph==="place"){if(!cfg.hide)parts=G.pl.map(function(q,i){return q&&{i:i,x:q.x,y:q.y,a:q.a}}).filter(Boolean)}
 else{if(G.view==="true")parts=correctParts(cfg);else{parts=G.stack.map(function(i){var q=G.pl[i],s=G.pop?G.pop[i]:1;return{i:i,x:q.x,y:q.y,a:q.a,sc:s==null?0:s,al:s==null?0:1}}).filter(function(d){return d.al>0});if(G.view==="ghost")o.ghost=G.pl,o.gmap=G.sc.parts.map(function(r,i){return r.sw!=null?r.sw:i})}}
 o.parts=parts;drawBoard(c,cfg,o)}
function cloth(cb,mid){var e=$("cloth");if(RM){if(mid)mid();if(cb)cb();return}e.style.transition="height .32s cubic-bezier(.5,0,.4,1)";e.style.height="calc(100% + 12px)";setTimeout(function(){if(mid)mid();render();e.style.height="0";setTimeout(function(){if(cb)cb()},330)},360)}
function anim(ms,step,done){if(RM){step(1);if(done)done();return}var t0=performance.now();(function f(){if(!G)return;var p=Math.min(1,(performance.now()-t0)/ms);step(p);render();if(p<1)requestAnimationFrame(f);else if(done)done()})()}
function toPlace(){var cfg=G.cfg;G.phase="trans";$("memArea").hidden=true;$("memo").hidden=true;$("plStt").innerHTML="めかくし中…";snd("don");
 cloth(function(){var r0=0,r1=cfg.rot>180?-90:cfg.rot,d0=1,d1=cfg.dim;
  anim(cfg.rot?650:250,function(p){var e=easeIO(p);G.rot=r0+(r1-r0)*e;G.dim=d0+(d1-d0)*e},function(){G.rot=r1;G.phase="place";$("plArea").hidden=false;updPlace()})},function(){G.fade=0});
}
function cur(){return G&&G.queue.length?G.queue[0]:null}
function updPlace(){var n=G.queue.length,ci=cur();
 $("plStt").innerHTML=n?"めかくし中　のこり <b>"+n+"</b>":"";
 $("undoBtn").disabled=!G.stack.length;
 var tl=ci!=null&&G.cfg.tilt[ci]!==0;$("rotL").disabled=$("rotR").disabled=!tl;
 $("dishHint").textContent=tl?"まわしてから置こう":(G.cfg.rot?"お面はまわっています":"つまんで、お面の上へ");
 $("dishLbl").textContent=ci!=null?ROLE[G.cfg.parts[ci].r]||"":"";
 render();renderDish()}
function bScale(){return BC.getBoundingClientRect().width/1000}
function renderDish(){var r=fitCv(DSC),c=DSX;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,DSC.width,DSC.height);if(!G||G.phase!=="place")return;var ci=cur();if(ci==null||(D&&D.pi===ci))return;
 var p=G.cfg.parts[ci],k=Math.min(bScale(),(Math.min(r.width,r.height)/2-20)/partRad(p));c.scale(DPR,DPR);c.translate(r.width/2,r.height/2-2);c.scale(k,k);drawPart(c,p,0,0,G.ang[ci]+G.rot)}
function drawDrag(){var c=DX;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,DC.width,DC.height);if(!D||!G)return;var p=G.cfg.parts[D.pi],k=bScale();
 c.scale(DPR,DPR);if(D.off){c.strokeStyle="rgba(44,36,32,.25)";c.lineWidth=2;c.setLineDash([4,5]);c.beginPath();c.moveTo(D.x,D.y);c.lineTo(D.x,D.y-D.off+10);c.stroke();c.setLineDash([])}
 c.translate(D.x,D.y-D.off);c.scale(k,k);drawPart(c,p,0,0,G.ang[D.pi]+G.rot)}
function toFace(sx,sy){var r=BC.getBoundingClientRect();if(sx<r.left||sx>r.right||sy<r.top||sy>r.bottom)return null;var x=(sx-r.left)/r.width*1000-500,y=(sy-r.top)/r.height*1000-500,a=-G.rot*DEG,cs=Math.cos(a),sn=Math.sin(a);return{x:clamp(500+x*cs-y*sn,0,1000),y:clamp(500+x*sn+y*cs,0,1000)}}
function toScreen(fx,fy){var r=BC.getBoundingClientRect(),a=G.rot*DEG,x=fx-500,y=fy-500;return{x:r.left+(500+x*Math.cos(a)-y*Math.sin(a))/1000*r.width,y:r.top+(500+x*Math.sin(a)+y*Math.cos(a))/1000*r.height}}
function startDrag(e,pi,from){e.preventDefault();if(!AC&&ST.snd)snd("tick");fitDrag();D={pi:pi,from:from,id:e.pointerId,off:e.pointerType==="mouse"?0:Math.min(78,innerHeight*.09),x:e.clientX,y:e.clientY};try{e.target.setPointerCapture(e.pointerId)}catch(x){}renderDish();drawDrag()}
$("dish").addEventListener("pointerdown",function(e){if(!G||G.phase!=="place"||D)return;var ci=cur();if(ci==null)return;startDrag(e,ci,"tray")});
BC.addEventListener("pointerdown",function(e){if(!G||G.phase!=="place"||G.cfg.hide||D)return;var best=null,bd=1e9;G.stack.forEach(function(i){var q=G.pl[i],s=toScreen(q.x,q.y),d=Math.hypot(s.x-e.clientX,s.y-e.clientY);if(d<Math.max(28,partRad(G.cfg.parts[i])*bScale())&&d<bd){bd=d;best=i}});
 if(best==null)return;G.pl[best]=null;G.stack.splice(G.stack.indexOf(best),1);startDrag(e,best,"board");D.off=0;render()});
window.addEventListener("pointermove",function(e){if(!D||e.pointerId!==D.id)return;e.preventDefault();D.x=e.clientX;D.y=e.clientY;drawDrag()},{passive:false});
function endDrag(e,cancel){if(!D||e.pointerId!==D.id)return;if(!cancel&&e.clientX!=null){D.x=e.clientX;D.y=e.clientY}var d=D,f=cancel?null:toFace(d.x,d.y-d.off);D=null;drawDrag();
 if(f){var q=quant({x:f.x,y:f.y,a:G.ang[d.pi]});G.pl[d.pi]=q;var qi=G.queue.indexOf(d.pi);if(qi>=0)G.queue.splice(qi,1);G.stack.push(d.pi);snd("pon",G.stack.length);buzz(8);
  if(!G.queue.length){updPlace();finishPlace();return}}
 else if(d.from==="board"){if(G.queue.indexOf(d.pi)<0)G.queue.unshift(d.pi)}
 updPlace()}
window.addEventListener("pointerup",function(e){endDrag(e,false)});
window.addEventListener("pointercancel",function(e){endDrag(e,true)});
function rotCur(dir){var ci=cur();if(ci==null||!G.cfg.tilt[ci])return;G.ang[ci]+=dir*15;snd("tick");renderDish()}
$("rotL").onclick=function(){rotCur(-1)};$("rotR").onclick=function(){rotCur(1)};
$("undoBtn").onclick=function(){if(!G||G.phase!=="place"||!G.stack.length)return;var i=G.stack.pop();G.pl[i]=null;G.queue.unshift(i);updPlace()};
function finishPlace(){G.phase="done";G.pop={};$("plArea").hidden=true;var pl=G.pl.slice();G.sc=scoreCfg(G.cfg,pl);
 if(G.opt.noReveal){$("plStt").textContent="置きおわりました";setTimeout(function(){if(G)G.opt.onDone(pl,G.sc)},450);return}
 $("plStt").innerHTML="めかくしをとります";setTimeout(reveal,380)}
function reveal(){var cfg=G.cfg;G.phase="reveal";G.pop={};
 cloth(function(){var r0=G.rot,d0=G.dim;anim(cfg.rot?700:300,function(p){var e=easeIO(p);G.rot=r0*(1-e);G.dim=d0+(1-d0)*e},function(){G.rot=0;G.dim=1;
  var k=0;(function nx(){if(!G)return;if(k>=G.stack.length){setTimeout(function(){if(G&&G.phase==="reveal")showResult()},RM?0:240);return}var i=G.stack[k++];snd("pop",k);anim(220,function(p){if(G.pop)G.pop[i]=.4+.6*back(p)},function(){if(G.pop)G.pop[i]=1});setTimeout(nx,RM?0:150)})()})},function(){G.stack.forEach(function(i){G.pop[i]=null})})}
function showResult(){var cfg=G.cfg,sc=G.sc,T=titleOf(sc.tot);G.phase="res";G.pop=null;render();
 $("plStt").innerHTML="";$("resArea").hidden=false;var h=$("rsH");h.className="hanko";h.textContent=T[1];$("rsD").textContent=T[2];
 $("rsStars").innerHTML=G.opt.stars?starSvg(starsOf(sc.tot)):"";
 $("rsTab").innerHTML=cfg.parts.map(function(p,i){return{p:p,r:sc.parts[i]}}).map(function(o){var s=Math.round(o.r.s);return'<tr><td>'+esc(ROLE[o.p.r]||"")+'</td><td style="text-align:right"><span class="bar2"><i style="width:'+s+'%"></i></span></td><td>'+s+'点</td></tr>'}).join("");
 var n=$("rsN"),t0=performance.now();(function f(){var p=RM?1:Math.min(1,(performance.now()-t0)/700);n.innerHTML=Math.round(sc.tot*easeO(p))+"<small>点</small>";if(p<1)requestAnimationFrame(f);else{h.classList.add("on");snd("don")}})();
 setView("mine");G.opt.onDone(G.pl.slice(),sc)}
function setView(v){if(!G)return;G.view=v;["tgMine","tgGhost","tgTrue"].forEach(function(id,i){$(id).classList.toggle("on",["mine","ghost","true"][i]===v)});render()}
$("tgMine").onclick=function(){setView("mine")};$("tgGhost").onclick=function(){setView("ghost")};$("tgTrue").onclick=function(){setView("true")};
function resBtns(list){var b=$("rsBtns");b.innerHTML="";list.forEach(function(x){var e=document.createElement("button");e.className="btn "+(x[2]||"ghost");e.textContent=x[0];e.onclick=x[1];b.appendChild(e)})}
// ===== きょうの福笑い =====
function dayRec(dk){return ST.day[dk]||(ST.day[dk]={c:[]})}
function dayPl(dk,i){var r=ST.day[dk];if(!r||!r.c[i])return null;var cfg=dailyCfg(dk,i);return decPl(r.c[i],cfg.parts.length)}
function openDaily(dk){var r=dayRec(dk),i=r.c.length;if(i>=3){showSum(dk);return}var cfg=dailyCfg(dk,i);
 startPlay(cfg,{ttl:"きょうの福笑い "+(i+1)+"/3「"+FACES[cfg.f].name+"」",lv:LV[i].name,onDone:function(pl,sc){var rr=dayRec(dk);if(rr.c.length===i){rr.c.push(encPl(pl));save()}seen(cfg.f,sc.tot);
  $("rsCmp").innerHTML="";$("rsShare").innerHTML="";
  resBtns(i<2?[["つぎのお面へ（"+LV[i+1].name+"）",function(){openDaily(dk)},"pri"]]:[["3つの結果を見る",function(){showSum(dk)},"pri"]])}})}
function dayQ(dk){var r=ST.day[dk];return"d"+dk+"."+r.c.join(".")}
function showSum(dk){var r=ST.day[dk],tot=0,ss=[];
 var rows=[0,1,2].map(function(i){var cfg=dailyCfg(dk,i),pl=decPl(r.c[i],cfg.parts.length),sc=scoreCfg(cfg,pl);tot+=sc.tot;ss.push(sc.tot);return{cfg:cfg,pl:pl,sc:sc}});
 var T=titleOf(Math.round(tot/3));$("sumTtl").textContent=dsLabel(dk)+" きょうの福笑い";$("sumSub").textContent="3つのお面の合計（300点まんてん）";$("sumN").innerHTML=tot+'<small style="font-size:22px">点</small>';$("sumH").textContent=T[1];
 var g=$("sumG");g.innerHTML="";rows.forEach(function(o,i){var d=document.createElement("div");d.className="sumr";var cv=staticCv(o.cfg,o.pl,184);d.appendChild(cv);d.insertAdjacentHTML("beforeend",'<div><b>'+LV[i].name+'「'+esc(FACES[o.cfg.f].name)+'」</b><span>'+esc(titleOf(o.sc.tot)[1])+'</span></div><em>'+o.sc.tot+'</em>');g.appendChild(d)});
 var q=dayQ(dk);$("sumCmp").innerHTML="";if(FRIEND&&FRIEND.k==="d"&&FRIEND.dk===dk)cmpBlock($("sumCmp"),rows.map(function(o,i){return{cfg:o.cfg,me:o.pl,fr:FRIEND.pls[i],lbl:LV[i].name+"「"+FACES[o.cfg.f].name+"」"}}));
 addHist({t:dsLabel(dk)+" きょうの福笑い",s:"合計"+tot+"点",q:q,d:todayStr()});
 shareBlock($("sumShare"),{h3:"友だちにも挑戦してもらう",main:"友だちに挑戦してもらう",text:"めかくし福笑い "+dsLabel(dk)+"：合計"+tot+"点（"+ss.join("・")+"）。同じお面で勝てる？",one:dsLabel(dk)+"のきょうの福笑い 合計"+tot+"点「"+T[1]+"」",url:SITE+"?vs="+q,view:SITE+"?k="+q,col:"#c8402a",note:"リンクには、あなたが置いたパーツの場所も入ります。ひらいた人は同じお面に挑戦して、ふたりの顔をならべてくらべられます。",img:function(n){return imgDaily(dk,n)}});
 show("s-sum")}
// ===== めぐり =====
function stOpen(i){var j=i%5;return j===0||!!ST.st[i-1]}
function openStages(){var L=$("chapL");L.innerHTML="";CH.forEach(function(ch,c){var d=document.createElement("div");d.className="chap";var h='<h3>'+esc(ch.name)+'</h3><p>'+esc(ch.sub)+'</p><div class="sg">';
 for(var j=0;j<5;j++){var i=c*5+j,r=ST.st[i];h+='<button class="sb'+(r?" done":"")+'" data-st="'+i+'"'+(stOpen(i)?"":" disabled")+'>'+(i+1)+'<small>'+(r?starTxt(starsOf(r.s)):stOpen(i)?"":"―")+'</small></button>'}d.innerHTML=h+'</div>';L.appendChild(d)});show("s-stages")}
$("chapL").addEventListener("click",function(e){var b=e.target.closest("[data-st]");if(b&&!b.disabled)playStage(+b.dataset.st)});
function playStage(i){var cfg=stageCfg(i);startPlay(cfg,{ttl:"めぐり 第"+(i+1)+"面「"+FACES[cfg.f].name+"」",stars:true,back:openStages,onDone:function(pl,sc){var code=encPl(pl),old=ST.st[i];if(!old||sc.tot>old.s)ST.st[i]={s:sc.tot,c:code};save();seen(cfg.f,sc.tot);
  var q="s"+i+"."+code,btn=[["もう一度",function(){playStage(i)}]];if(i<STG-1&&stOpen(i+1))btn.push(["つぎの面へ",function(){playStage(i+1)},"pri"]);else btn.push(["めぐりの一覧",openStages,"pri"]);resBtns(btn);
  $("rsCmp").innerHTML="";if(FRIEND&&FRIEND.k==="s"&&FRIEND.i===i)cmpBlock($("rsCmp"),[{cfg:cfg,me:pl,fr:FRIEND.pls[0],lbl:"第"+(i+1)+"面「"+FACES[cfg.f].name+"」"}]);
  addHist({t:"めぐり 第"+(i+1)+"面",s:sc.tot+"点 "+starTxt(starsOf(sc.tot)),q:q,d:todayStr()});
  shareBlock($("rsShare"),{h3:"友だちにも挑戦してもらう",main:"友だちに挑戦してもらう",text:"めかくし福笑い めぐり第"+(i+1)+"面で"+sc.tot+"点「"+titleOf(sc.tot)[1]+"」。"+(sc.tot>=99?"同じ点、とれる？":(sc.tot+1)+"点以上、とれる？"),one:"福笑いめぐり 第"+(i+1)+"面「"+FACES[cfg.f].name+"」"+sc.tot+"点「"+titleOf(sc.tot)[1]+"」",url:SITE+"?vs="+q,view:SITE+"?k="+q,col:FACES[cfg.f].col,note:"リンクには、あなたが置いたパーツの場所も入ります。",img:function(n){return imgSingle(cfg,pl,(n?n+"の":"")+"福笑い","めぐり 第"+(i+1)+"面「"+FACES[cfg.f].name+"」",starsOf(sc.tot))}})}})}
// ===== れんしゅう・お面帖 =====
function rseed(){return Math.random().toString(36).slice(2,8).replace(/[^a-z0-9]/g,"a")}
function seedFor(lv,f){for(var t=0;t<400;t++){var s=rseed();if(pracCfg(lv,s).f===f)return s}return rseed()}
function playPrac(lv,seed){var cfg=pracCfg(lv,seed);startPlay(cfg,{ttl:"れんしゅう「"+FACES[cfg.f].name+"」",lv:PL[lv].name,onDone:function(pl,sc){seen(cfg.f,sc.tot);var q="p"+lv+seed+"."+encPl(pl);
  resBtns([["同じお面でもう一度",function(){playPrac(lv,seed)}],["新しいお面",function(){playPrac(lv,rseed())},"pri"]]);
  $("rsCmp").innerHTML="";if(FRIEND&&FRIEND.k==="p"&&FRIEND.lv===lv&&FRIEND.seed===seed)cmpBlock($("rsCmp"),[{cfg:cfg,me:pl,fr:FRIEND.pls[0],lbl:"「"+FACES[cfg.f].name+"」"}]);
  addHist({t:"れんしゅう「"+FACES[cfg.f].name+"」",s:sc.tot+"点",q:q,d:todayStr()});
  shareBlock($("rsShare"),{h3:"このお面を友だちに出す",main:"友だちに出題する",text:"めかくし福笑い「"+FACES[cfg.f].name+"」で"+sc.tot+"点「"+titleOf(sc.tot)[1]+"」。同じお面で勝てる？",one:"めかくし福笑い「"+FACES[cfg.f].name+"」"+sc.tot+"点「"+titleOf(sc.tot)[1]+"」",url:SITE+"?vs="+q,view:SITE+"?k="+q,col:FACES[cfg.f].col,note:"リンクをひらいた人は、同じお面・同じ顔だちで挑戦できます。",img:function(n){return imgSingle(cfg,pl,(n?n+"の":"")+"福笑い","れんしゅう「"+FACES[cfg.f].name+"」（"+PL[lv].name+"）",-1)}})}})}
function lvButtons(box,fn){box.innerHTML=PL.map(function(l,i){var d=["パーツ5つ・まっすぐ","パーツ6つ・かたむきあり","パーツぜんぶ・くるり・うすやみ"][i];return'<button class="mb" data-lv="'+i+'"><span class="ic"><svg viewBox="0 0 44 44">'+[0,1,2].map(function(k){return'<circle cx="'+(12+k*10)+'" cy="22" r="4" fill="'+(k<=i?"#c8402a":"rgba(44,36,32,.15)")+'"/>'}).join("")+'</svg></span><div><b>'+l.name+'</b><span>'+d+'</span></div></button>'}).join("");box.onclick=function(e){var b=e.target.closest("[data-lv]");if(b)fn(+b.dataset.lv)}}
lvButtons($("pracL"),function(lv){playPrac(lv,rseed())});
function openBook(){var g=$("bookG");g.innerHTML="";FACES.forEach(function(F,f){var b=document.createElement("button"),cv=mkCv(240,240),c=cv.getContext("2d"),s=ST.seen[f];c.scale(.24,.24);
 if(s!=null)drawBoard(c,{f:f,parts:F.parts},{dim:1,parts:F.parts.map(function(p,i){return{i:i,x:p.x,y:p.y,a:p.a}})});else{c.drawImage(paperCv(),0,0,1000,1000);var t=mkCv(240,240),tc=t.getContext("2d");tc.scale(.24,.24);drawOutline(tc,f,1);tc.setTransform(1,0,0,1,0,0);tc.globalCompositeOperation="source-in";tc.fillStyle="rgba(44,36,32,.16)";tc.fillRect(0,0,240,240);c.drawImage(t,0,0,1000,1000)}
 b.appendChild(cv);b.insertAdjacentHTML("beforeend",(s!=null?esc(F.name):"？？？")+'<span>'+(s!=null?"いちばん "+s+"点":"まだ会っていない")+'</span>');b.onclick=function(){if(s==null){toast("きょうの福笑いや、めぐりで会えます");return}playPrac(1,seedFor(1,f))};g.appendChild(b)});show("s-book")}
// ===== ふたりで =====
var FT=null;
lvButtons($("futL"),function(lv){var a=cleanTxt($("fn1").value,8)||"ひとりめ",b=cleanTxt($("fn2").value,8)||"ふたりめ";ST.fn=[$("fn1").value,$("fn2").value];save();FT={lv:lv,seed:rseed(),nm:[a,b],pl:[],sc:[]};passScr(0)});
function passScr(k){var cfg=pracCfg(FT.lv,FT.seed);$("passSub").textContent=(k+1)+"人目　「"+FACES[cfg.f].name+"」（"+PL[FT.lv].name+"）";$("passWho").textContent=FT.nm[k]+" の番";$("passNote").textContent=k?FT.nm[0]+"さんは置きおわりました。画面を見ないでね":FT.nm[1]+"さんは、画面を見ないでね";
 $("passGo").onclick=function(){startPlay(cfg,{ttl:FT.nm[k]+" の番",noReveal:true,onDone:function(pl,sc){FT.pl[k]=pl;FT.sc[k]=sc.tot;seen(cfg.f,sc.tot);if(k===0)passScr(1);else futRes()}})};G=null;show("s-pass")}
function futRes(){var cfg=pracCfg(FT.lv,FT.seed),box=$("frCmp");G=null;function draw(gh){box.innerHTML="";[0,1].forEach(function(k){var d=document.createElement("div");d.appendChild(staticCv(cfg,FT.pl[k],360,gh));d.insertAdjacentHTML("beforeend",'<b>'+FT.sc[k]+'点</b>'+esc(FT.nm[k])+'<br>'+esc(titleOf(FT.sc[k])[1]));box.appendChild(d)})}
 draw(false);var a=FT.sc[0],b=FT.sc[1];$("frV").textContent=a===b?"引き分け！ ふたりとも"+a+"点":(a>b?FT.nm[0]:FT.nm[1])+" の勝ち！（"+Math.abs(a-b)+"点差）";
 $("frMine").onclick=function(){$("frMine").classList.add("on");$("frGhost").classList.remove("on");draw(false)};$("frGhost").onclick=function(){$("frGhost").classList.add("on");$("frMine").classList.remove("on");draw(true)};$("frMine").classList.add("on");$("frGhost").classList.remove("on");
 $("frAgain").onclick=function(){FT.seed=rseed();FT.pl=[];FT.sc=[];passScr(0)};snd("don");show("s-fres")}
function openFutari(){$("fn1").value=ST.fn[0]||"";$("fn2").value=ST.fn[1]||"";show("s-futari")}
// ===== 友だちとくらべる =====
function cmpBlock(box,L){var me=0,fr=0,h='<div class="sec"><h3>友だちとくらべると</h3>';box.innerHTML="";var sec=document.createElement("div");sec.className="sec";sec.innerHTML='<h3>友だちとくらべると</h3>';
 L.forEach(function(o){var sm=scoreCfg(o.cfg,o.me).tot,sf=scoreCfg(o.cfg,o.fr).tot;me+=sm;fr+=sf;var t=document.createElement("div");t.innerHTML='<p class="tiny" style="margin:6px 0 4px;font-weight:900;color:var(--ink)">'+esc(o.lbl)+'</p>';var g=document.createElement("div");g.className="cmp";
  [["友だち",o.fr,sf],["あなた",o.me,sm]].forEach(function(x){var d=document.createElement("div");d.appendChild(staticCv(o.cfg,x[1],320));d.insertAdjacentHTML("beforeend",'<b>'+x[2]+'点</b>'+x[0]);g.appendChild(d)});t.appendChild(g);sec.appendChild(t)});
 var df=me-fr,v=df>0?"あなたの勝ち！ "+df+"点差":df<0?"友だちの勝ち。あと"+(-df)+"点":"まったくの引き分け！";var line=Math.abs(df)<=3?"ほぼ同じ。ふたりの手の感覚、そっくりかも":df>0?"友だちに、この結果を送りかえそう":"もう一回やれば、きっと勝てる";
 sec.insertAdjacentHTML("beforeend",'<div class="verdict">'+v+'</div><p class="tiny" style="text-align:center;margin-top:2px">'+line+'</p>');box.appendChild(sec)}
// ===== シェアのかたまり =====
var SBN=0;
function shareBlock(box,R){var p="sb"+(++SBN)+"_",nm=myName();
 box.innerHTML='<a class="atm" href="'+atsuUrl("result")+'"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="20" fill="#fff"/><circle cx="15" cy="20" r="4" fill="#e0503a"/><circle cx="29" cy="20" r="4" fill="#2f5fb0"/><circle cx="22" cy="29" r="4" fill="#f0b429"/></svg><div><b>アツマルで遊ぶ</b><span>友だちとオンラインで遊べるミニゲーム集。登録なしですぐ遊べる</span></div><em>›</em></a>'+
 '<div class="sec"><h3>'+R.h3+'</h3><div class="shb"><button class="btn pri" id="'+p+'nat">'+R.main+'</button><div class="row2"><a class="btn sm b-x" id="'+p+'x" target="_blank" rel="noopener">Xでシェア</a><a class="btn sm b-line" id="'+p+'l" target="_blank" rel="noopener">LINEで送る</a></div><button class="btn sm ghost" id="'+p+'cp">リンクをコピー</button><button class="btn sm ghost" id="'+p+'vw">見るだけのリンクをコピー</button></div><p class="tiny">'+R.note+'</p></div>'+
 '<div class="sec"><h3>アツマルのみんなに見せる</h3><div class="shb"><a class="btn sm b-am" id="'+p+'ap" target="_blank" rel="noopener">広場に投稿</a><a class="btn sm b-amf" id="'+p+'af" target="_blank" rel="noopener">フレンドに送る</a><a class="btn sm b-tg" id="'+p+'at" target="_blank" rel="noopener">ツナガル（SNS）に投稿する</a></div></div>'+
 '<div class="sec"><h3>名前入りの画像</h3><input class="nm" id="'+p+'nm" maxlength="10" placeholder="なまえ（10文字まで・なくてもOK）" autocomplete="off" value="'+esc(nm)+'"><button class="btn sm kin" id="'+p+'img">名前入りの画像を作る</button><p class="tiny">名前はこの端末の中だけで使います（どこにも送りません）。</p></div>'+
 '<div class="sec"><h3>これまでの結果</h3><div class="list histL"></div></div>';
 $(p+"x").href="https://twitter.com/intent/tweet?text="+encodeURIComponent(R.text+" #めかくし福笑い")+"&url="+encodeURIComponent(R.url);
 $(p+"l").href="https://social-plugins.line.me/lineit/share?url="+encodeURIComponent(R.url)+"&text="+encodeURIComponent(R.text);
 var qs="t="+encodeURIComponent(SITE_NAME)+"&r="+encodeURIComponent(cleanTxt(R.one,90))+"&u="+encodeURIComponent(R.url)+"&c="+encodeURIComponent(R.col);
 $(p+"ap").href=ATSU+"?lpshare=1&"+qs;$(p+"af").href=ATSU+"?lpshare=1&"+qs+"&to=friends";$(p+"at").href=TGR+"?share=1&"+qs;
 $(p+"nat").onclick=function(){if(navigator.share)navigator.share({title:SITE_NAME,text:R.text,url:R.url}).catch(function(){});else copy(R.text+" "+R.url)};
 $(p+"cp").onclick=function(){copy(R.url)};$(p+"vw").onclick=function(){copy(R.view)};
 $(p+"img").onclick=function(){var n=cleanTxt($(p+"nm").value,10);$(p+"nm").value=n;setName(n);var go=function(){var cv=R.img(n);cv.toBlob(function(b){if(!b)return;var f=new File([b],"fukuwarai.png",{type:"image/png"});if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:SITE_NAME,text:R.text}).catch(function(){dl(b)});else dl(b)},"image/png")};if(document.fonts&&document.fonts.load)Promise.all([document.fonts.load("400 40px 'Yuji Syuku'"),document.fonts.load("900 30px 'Zen Maru Gothic'")]).then(go,go);else go()};
 renderHist()}
function dl(b){var u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download="fukuwarai.png";document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);toast("画像を保存しました")}
function renderHist(){document.querySelectorAll(".histL").forEach(function(L){if(!ST.hist.length){L.innerHTML='<div class="empty">まだありません。遊ぶとここに残ります</div>';return}
 L.innerHTML=ST.hist.map(function(h){return'<button class="li" data-q="'+esc(h.q)+'"><div><b>'+esc(h.t)+'</b><br><span>'+esc(h.d)+'</span></div><em>'+esc(h.s)+'</em></button>'}).join("")})}
document.addEventListener("click",function(e){var b=e.target.closest(".li[data-q]");if(!b)return;var F=parseQ(b.dataset.q);if(F)openView(F,true)});
// ===== 名前入りの画像 =====
var FD="'Yuji Syuku','Hiragino Mincho ProN',serif",GO="'Zen Maru Gothic','Hiragino Sans',sans-serif";
function fitText(c,t,x,y,mw,fs,ff,wt){var s=fs;c.font=(wt||"400")+" "+s+"px "+ff;while(c.measureText(t).width>mw&&s>20){s-=2;c.font=(wt||"400")+" "+s+"px "+ff}c.fillText(t,x,y)}
function imgBase(title,sub){var W=1080,H=1500,cv=mkCv(W,H),c=cv.getContext("2d");c.fillStyle="#f6eee0";c.fillRect(0,0,W,H);
 c.strokeStyle="rgba(200,64,42,.12)";c.lineWidth=4;for(var y=0;y<210;y+=26)for(var x=-40;x<W+40;x+=52){c.beginPath();c.arc(x+(y/26%2)*26,y,22,Math.PI,0);c.stroke()}
 var g=c.createLinearGradient(0,150,0,240);g.addColorStop(0,"rgba(246,238,224,0)");g.addColorStop(1,"#f6eee0");c.fillStyle=g;c.fillRect(0,150,W,90);
 c.strokeStyle="#c8402a";c.lineWidth=6;c.strokeRect(34,34,W-68,H-68);c.strokeStyle="#c99a3c";c.lineWidth=2;c.strokeRect(50,50,W-100,H-100);
 c.textAlign="center";c.fillStyle="#c8402a";fitText(c,title,W/2,150,W-180,72,FD);c.fillStyle="#7a6a5c";c.font="900 30px "+GO;c.fillText(sub,W/2,205);return{cv:cv,c:c,W:W,H:H}}
function imgFoot(o,no){var c=o.c,W=o.W,H=o.H;c.textAlign="left";c.fillStyle="#7a6a5c";c.font="700 26px "+GO;c.fillText("No."+no,90,H-150);c.textAlign="right";c.fillText(todayStr(),W-90,H-150);
 c.textAlign="center";c.fillStyle="#c8402a";c.font="900 34px "+GO;c.fillText("#めかくし福笑い",W/2,H-100);c.fillStyle="#7a6a5c";c.font="700 24px "+GO;c.fillText("fukuwarai-vu4.pages.dev　／　アツマルの仲間のサイト",W/2,H-62)}
function hankoImg(c,t,x,y,s){c.save();c.translate(x,y);c.rotate(-.12);c.font="400 "+s+"px "+FD;var w=c.measureText(t).width+s*.7,h=s*1.45;c.strokeStyle="#c8402a";c.lineWidth=s*.09;rrect(c,-w/2,-h/2,w,h,s*.25);c.stroke();c.fillStyle="#c8402a";c.textAlign="center";c.textBaseline="middle";c.fillText(t,0,s*.04);c.restore();c.textBaseline="alphabetic"}
function imgDaily(dk,n){var o=imgBase((n?n+"の":"")+"福笑い",dsLabel(dk)+"　きょうの福笑い（全員同じお面）"),c=o.c,W=o.W,tot=0;
 [0,1,2].forEach(function(i){var cfg=dailyCfg(dk,i),pl=dayPl(dk,i),sc=scoreCfg(cfg,pl),y=255+i*330;tot+=sc.tot;c.save();c.shadowColor="rgba(120,60,20,.2)";c.shadowBlur=18;c.shadowOffsetY=6;c.drawImage(staticCv(cfg,pl,620),110,y,300,300);c.restore();
  c.textAlign="left";c.fillStyle="#9a7426";c.font="900 28px "+GO;c.fillText(LV[i].name,460,y+62);c.fillStyle="#2c2420";c.font="900 42px "+GO;c.fillText("「"+FACES[cfg.f].name+"」",446,y+120);c.font="900 92px "+GO;c.fillText(sc.tot+"",460,y+230);var w=c.measureText(sc.tot+"").width;c.font="900 34px "+GO;c.fillText("点",470+w,y+230);
  hankoImg(c,titleOf(sc.tot)[1],870,y+190,40)});
 c.textAlign="center";c.fillStyle="#2c2420";c.font="900 50px "+GO;c.fillText("合計 "+tot+"点　「"+titleOf(Math.round(tot/3))[1]+"」",W/2,1290);imgFoot(o,dk.slice(2));return o.cv}
function imgSingle(cfg,pl,title,sub,stars){var o=imgBase(title,sub),c=o.c,W=o.W,sc=scoreCfg(cfg,pl),T=titleOf(sc.tot);c.save();c.shadowColor="rgba(120,60,20,.22)";c.shadowBlur=22;c.shadowOffsetY=8;c.drawImage(staticCv(cfg,pl,1000),190,250,700,700);c.restore();
 c.save();c.shadowColor="rgba(0,0,0,.25)";c.shadowBlur=10;c.drawImage(staticCv(cfg,null,300),830,820,160,160);c.restore();c.fillStyle="#7a6a5c";c.font="700 22px "+GO;c.textAlign="center";c.fillText("お手本",910,1008);
 c.textAlign="center";c.fillStyle="#2c2420";c.font="900 120px "+GO;c.fillText(sc.tot+"点",W/2,1095);hankoImg(c,T[1],W/2,1172,44);c.fillStyle="#7a6a5c";c.font="700 28px "+GO;c.fillText(T[2],W/2,1250);
 if(stars>=0){c.fillStyle="#e0a52c";c.font="700 50px "+GO;c.fillText(starTxt(stars),W/2,1312)}imgFoot(o,String(hs(encPl(pl))%100000).padStart(5,"0"));return o.cv}
// ===== 見るだけ =====
function openView(F,mine){var b=$("vwBox"),L=ctxList(F);b.innerHTML='<p class="tiny" style="text-align:center;margin:0 0 6px">'+(mine?"あなたの記録":"友だちが送ってくれた福笑い")+'</p>';
 L.forEach(function(o){var d=document.createElement("div");d.className="sumr";d.style.marginTop="10px";d.appendChild(staticCv(o.cfg,o.pl,184));var s=scoreCfg(o.cfg,o.pl).tot;d.insertAdjacentHTML("beforeend",'<div><b>'+esc(o.lbl)+'</b><span>'+esc(titleOf(s)[1])+'</span></div><em>'+s+'</em>');b.appendChild(d)});
 $("vwTry").onclick=function(){if(!mine)FRIEND=F;tryF(F)};show("s-view")}
function ctxList(F){if(F.k==="d")return[0,1,2].map(function(i){var cfg=dailyCfg(F.dk,i);return{cfg:cfg,pl:F.pls[i],lbl:dsLabel(F.dk)+" "+LV[i].name+"「"+FACES[cfg.f].name+"」"}});if(F.k==="s"){var c=stageCfg(F.i);return[{cfg:c,pl:F.pls[0],lbl:"めぐり 第"+(F.i+1)+"面「"+FACES[c.f].name+"」"}]}var p=pracCfg(F.lv,F.seed);return[{cfg:p,pl:F.pls[0],lbl:"れんしゅう「"+FACES[p.f].name+"」（"+PL[F.lv].name+"）"}]}
function tryF(F){if(F.k==="d"){var r=ST.day[F.dk];if(r&&r.c.length>=3)showSum(F.dk);else openDaily(F.dk)}else if(F.k==="s")playStage(F.i);else playPrac(F.lv,F.seed)}
// ===== リンクの読みとり =====
var FRIEND=null,CODE="([A-Za-z0-9_-]+)";
function parseQ(v){if(!v||v.length>400)return null;var m;
 if((m=new RegExp("^d(20[2-3]\\d[01]\\d[0-3]\\d)\\."+CODE+"\\."+CODE+"\\."+CODE+"$").exec(v))){var dk=m[1],pls=[];for(var i=0;i<3;i++){var pl=decPl(m[i+2],dailyCfg(dk,i).parts.length);if(!pl)return null;pls.push(pl)}return{k:"d",dk:dk,pls:pls}}
 if((m=new RegExp("^s(\\d{1,2})\\."+CODE+"$").exec(v))&&+m[1]<STG){var pl2=decPl(m[2],stageCfg(+m[1]).parts.length);return pl2?{k:"s",i:+m[1],pls:[pl2]}:null}
 if((m=new RegExp("^p([012])([a-z0-9]{3,10})\\."+CODE+"$").exec(v))){var pl3=decPl(m[3],pracCfg(+m[1],m[2]).parts.length);return pl3?{k:"p",lv:+m[1],seed:m[2],pls:[pl3]}:null}
 return null}
function vsHome(){var b=$("vsBox");b.innerHTML="";if(!FRIEND)return;var F=FRIEND,L=ctxList(F),tot=0;L.forEach(function(o){tot+=scoreCfg(o.cfg,o.pl).tot});
 var d=document.createElement("div");d.className="vsb";d.appendChild(staticCv(L[0].cfg,L[0].pl,192));
 d.insertAdjacentHTML("beforeend",'<div>友だちの福笑い（'+esc(F.k==="d"?dsLabel(F.dk)+"のきょうの福笑い":L[0].lbl)+'）は <b>'+(F.k==="d"?"合計"+tot:tot)+'点</b>。'+(F.k==="d"?"同じ3つのお面で、勝てる？":"同じお面で、勝てる？")+'</div><button class="btn pri" id="vsGo">同じお面に挑戦する</button>');b.appendChild(d);$("vsGo").onclick=function(){tryF(F)}}
// ===== ホーム =====
function renderHome(){var dk=todayKey(),r=ST.day[dk],n=r?r.c.length:0;$("dailyEm").textContent=n>=3?"済み":n+"/3";
 var c=0,s3=0;for(var i=0;i<STG;i++)if(ST.st[i]){c++;s3+=starsOf(ST.st[i].s)}$("stgEm").textContent=c?"★"+s3+"/90":"";var bk=Object.keys(ST.seen).length;$("bookEm").textContent=bk+"/12";
 var d=jst(),ny=Date.UTC(d.getUTCFullYear()+(d.getUTCMonth()===0&&d.getUTCDate()<=7?0:1),0,1),days=Math.ceil((ny-Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()))/864e5);
 $("cd").innerHTML=d.getUTCMonth()===0&&d.getUTCDate()<=7?"あけましておめでとう　<b>"+d.getUTCFullYear()+"</b>":d.getUTCMonth()===11?"お正月まで あと <b>"+days+"</b> 日":"きょうも <b>福笑い</b>";
 vsHome();renderHist()}
$("goDaily").onclick=function(){openDaily(todayKey())};$("goStages").onclick=openStages;$("goPrac").onclick=function(){show("s-prac")};$("goBook").onclick=openBook;$("goFutari").onclick=openFutari;
// ----- ホームの絵（パーツが集まって顔になる） -----
var HERO={on:true,f:0,t0:0,run:false,sc:null};
function heroLoop(){if(HERO.run)return;HERO.run=true;var cv=$("heroCv");(function f(now){if(!HERO.on){HERO.run=false;return}var r=fitCv(cv),c=cv.getContext("2d"),F=FACES[HERO.f],T=4200;
 if(!HERO.t0||now-HERO.t0>T){if(HERO.t0)HERO.f=(HERO.f+1)%FACES.length;F=FACES[HERO.f];HERO.t0=now;var R=rng("hero"+HERO.f+Math.floor(now/T));HERO.sc=F.parts.map(function(){return{x:(R()-.5)*700,y:(R()-.5)*700,a:(R()-.5)*240}})}
 var p=RM?1:clamp((now-HERO.t0-300)/1300,0,1),e=back(p),out=RM?0:clamp((now-HERO.t0-(T-350))/350,0,1);
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.scale(cv.width/1000,cv.height/1000);
 drawBoard(c,{f:HERO.f,parts:F.parts},{dim:1,parts:F.parts.map(function(q,i){var s=HERO.sc[i];return{i:i,x:q.x+s.x*(1-e),y:q.y+s.y*(1-e),a:q.a+s.a*(1-e),al:Math.min(1,p*3)*(1-out)}})});
 if(RM){HERO.run=false;return}requestAnimationFrame(f)})(performance.now())}
// ----- フッター -----
document.querySelectorAll("[data-atm]").forEach(function(a){a.href=atsuUrl(a.dataset.atm)});
document.querySelectorAll(".ftbox").forEach(function(b){b.innerHTML='<div class="ft"><div class="ft-links"><a href="'+atsuUrl("footer")+'">アツマルで遊ぶ<span>友だちとオンラインで遊べるミニゲーム集</span></a><a href="'+MATOME+'">ほかのあそびサイト<span>アツマルの仲間のサイト一覧</span></a></div><p>めかくし福笑い は アツマル の仲間のサイトです<br>無料・登録不要 ／ 運営：アツマル運営<br>記録は、この端末の中と、送るリンクの中だけに入っています（どこにも保存しません）。</p><nav><a href="'+atsuUrl("contact")+'">お問い合わせ（アツマルの要望箱へ）</a></nav></div>'});
fitDrag();
(function(){var q=new URLSearchParams(location.search),k=parseQ(q.get("k")),v=parseQ(q.get("vs"));
 if(v)FRIEND=v;renderHome();if(k){openView(k,false);return}show("s-home")})();
