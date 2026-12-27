// ===== 色水みち：絵 =====
var KAN=["一","二","三","四","五","六","七"];
function lay(P,w){var g=w/(P.W+0.5),ox=(w-(P.W-1)*g)/2,oy=g*1.2,h=oy+(P.H-1)*g+g*(P.free?1.75:1.05);return{g:g,ox:ox,oy:oy,w:w,h:h}}
function nxy(L,r,c){return{x:L.ox+c*L.g,y:L.oy+r*L.g}}
var PAPER=null;
function paperPat(c){if(!PAPER){PAPER=document.createElement("canvas");PAPER.width=PAPER.height=260;var x=PAPER.getContext("2d"),R=rng("paper");x.fillStyle="#f8f4ec";x.fillRect(0,0,260,260);
  for(var i=0;i<900;i++){x.fillStyle="rgba(150,130,100,"+(R()*0.05)+")";x.fillRect(R()*260,R()*260,1+R()*2,1+R()*2)}
  x.lineCap="round";for(i=0;i<70;i++){x.strokeStyle="rgba(160,140,110,"+(0.04+R()*0.06)+")";x.lineWidth=0.6+R()*0.8;x.beginPath();var a=R()*260,b=R()*260,an=R()*6.28,l=8+R()*22;x.moveTo(a,b);x.quadraticCurveTo(a+Math.cos(an+.5)*l*.5,b+Math.sin(an+.5)*l*.5,a+Math.cos(an)*l,b+Math.sin(an)*l);x.stroke()}}
 return c.createPattern(PAPER,"repeat")}
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function drawPaper(c,L){c.fillStyle=paperPat(c);c.fillRect(0,0,L.w,L.h);var g=c.createRadialGradient(L.w/2,L.h*.45,L.w*.2,L.w/2,L.h*.5,L.h*.75);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(1,"rgba(120,100,70,.10)");c.fillStyle=g;c.fillRect(0,0,L.w,L.h)}
function drawStatic(c,P,L){var g=L.g,r,cc,p;drawPaper(c,L);
 // 橋
 for(var k in P.bridges){var br=Math.floor(k/P.W),bc=k%P.W,a=nxy(L,br,bc);c.save();c.translate(a.x+g/2,a.y+g/2);c.rotate(Math.PI/4);c.fillStyle="#e3cfa6";c.strokeStyle="#a98a58";c.lineWidth=g*.035;rrect(c,-g*.2,-g*.2,g*.4,g*.4,g*.06);c.fill();c.stroke();c.strokeStyle="rgba(150,115,70,.55)";c.lineWidth=g*.02;for(var q=-1;q<=1;q++){c.beginPath();c.moveTo(-g*.2,q*g*.1);c.lineTo(g*.2,q*g*.1);c.stroke()}c.restore()}
 // 点
 for(r=0;r<P.H;r++)for(cc=0;cc<P.W;cc++){if(P.rocks[r*P.W+cc])continue;p=nxy(L,r,cc);c.fillStyle="rgba(40,52,70,.2)";c.beginPath();c.arc(p.x,p.y,g*.055,0,7);c.fill()}
 // 岩
 for(var n in P.rocks){r=Math.floor(n/P.W);cc=n%P.W;p=nxy(L,r,cc);drawRock(c,p.x,p.y,g*.3,+n)}
 // 絵の具の小皿
 P.src.forEach(function(s){p=nxy(L,0,s.c);var y=p.y-g*.62,col=PIG[s.p].c;c.save();c.shadowColor="rgba(60,40,20,.25)";c.shadowBlur=g*.12;c.shadowOffsetY=g*.05;c.fillStyle="#fffdf8";c.beginPath();c.ellipse(p.x,y,g*.33,g*.24,0,0,7);c.fill();c.restore();
  c.strokeStyle="rgba(46,92,168,.55)";c.lineWidth=g*.03;c.beginPath();c.ellipse(p.x,y,g*.33,g*.24,0,0,7);c.stroke();
  var gr=c.createRadialGradient(p.x-g*.06,y-g*.05,g*.02,p.x,y,g*.24);gr.addColorStop(0,rgbS(lerp3(col,[255,255,255],.35)));gr.addColorStop(1,rgbS(col));c.fillStyle=gr;c.beginPath();c.ellipse(p.x,y,g*.24,g*.16,0,0,7);c.fill();
  if(s.p===3){c.strokeStyle="rgba(80,100,120,.4)";c.lineWidth=g*.02;c.beginPath();c.ellipse(p.x,y,g*.24,g*.16,0,0,7);c.stroke()}
  c.fillStyle="rgba(36,48,63,.75)";c.font="700 "+Math.round(g*.21)+"px "+GO;c.textAlign="center";c.fillText(PIG[s.p].n,p.x,y-g*.32)});
 // 器（うしろ側）
 P.bowls.forEach(function(b,j){p=nxy(L,P.H-1,b.c);bowlBack(c,p.x,p.y,g)})}
function drawRock(c,x,y,s,seed){var R=rng("rock"+seed);c.save();c.shadowColor="rgba(40,30,20,.3)";c.shadowBlur=s*.4;c.shadowOffsetY=s*.15;c.fillStyle="#8d8a84";c.beginPath();for(var i=0;i<9;i++){var a=i/9*6.283,rr=s*(.85+R()*.25);if(i)c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.82);else c.moveTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.82)}c.closePath();c.fill();c.restore();
 var gr=c.createRadialGradient(x-s*.35,y-s*.35,s*.1,x,y,s*1.1);gr.addColorStop(0,"rgba(255,255,255,.45)");gr.addColorStop(1,"rgba(0,0,0,.12)");c.fillStyle=gr;c.fill()}
function bowlBack(c,x,y,g){c.fillStyle="rgba(46,92,168,.10)";c.beginPath();c.ellipse(x,y+g*.08,g*.4,g*.13,0,Math.PI,0);c.fill()}
function bowlFront(c,x,y,g,col,lv,tgt,ok,idx){// lv 0..1
 var top=y+g*.08,rx=g*.4;
 // 水
 if(lv>0.01&&col){c.save();c.beginPath();c.ellipse(x,top,rx*.92,g*.11,0,0,7);c.clip();c.fillStyle=rgbS(col,.95);c.fillRect(x-rx,top-g*.2,rx*2,g*.4);c.fillStyle="rgba(255,255,255,.28)";c.beginPath();c.ellipse(x-rx*.25,top-g*.03,rx*.35,g*.035,0,0,7);c.fill();c.restore()}
 // 器のからだ
 c.save();c.shadowColor="rgba(60,40,20,.22)";c.shadowBlur=g*.12;c.shadowOffsetY=g*.06;c.fillStyle="#fffdf8";c.beginPath();c.moveTo(x-rx,top);c.bezierCurveTo(x-rx,top+g*.42,x+rx,top+g*.42,x+rx,top);c.ellipse(x,top,rx,g*.13,0,0,Math.PI);c.closePath();c.fill();c.restore();
 c.strokeStyle="rgba(46,92,168,.6)";c.lineWidth=g*.03;c.beginPath();c.ellipse(x,top,rx,g*.13,0,0,7);c.stroke();
 c.strokeStyle="rgba(46,92,168,.35)";c.lineWidth=g*.02;c.beginPath();c.moveTo(x-rx*.8,top+g*.17);c.quadraticCurveTo(x,top+g*.25,x+rx*.8,top+g*.17);c.stroke();
 // 目標の色（器の前の丸いしるし）
 if(tgt){c.fillStyle="#fff";c.beginPath();c.arc(x,top+g*.23,g*.11,0,7);c.fill();c.fillStyle=rgbS(tgt);c.beginPath();c.arc(x,top+g*.23,g*.085,0,7);c.fill();
  if(ok){c.strokeStyle="#c8402a";c.lineWidth=g*.035;c.beginPath();c.arc(x,top+g*.23,g*.15,0,7);c.stroke()}}
 if(idx!=null){c.fillStyle="rgba(36,48,63,.7)";c.font="700 "+Math.round(g*.2)+"px "+GO;c.textAlign="center";c.fillText(KAN[idx],x,top+g*.58)}}
// 水と水路。A = アニメの状態（null なら全部流れたあと）
function drawFlow(c,P,L,E,F,A,t,hl,quiet){var g=L.g,e,f,a,b,k;
 // 溝
 c.lineCap="round";
 for(k in E){if(!E[k])continue;e=+k;f=eFrom(P,e);a=nxy(L,f.r,f.c);b=nxy(L,f.r+1,f.c+f.d);
  c.strokeStyle="rgba(70,85,105,.16)";c.lineWidth=g*.26;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
  c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=g*.13;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}
 // 水
 var wetN={};P.src.forEach(function(s){wetN[s.c]=1});
 // 小皿からのしずく
 P.src.forEach(function(s){var p=nxy(L,0,s.c),col=PIG[s.p].c;c.strokeStyle=rgbS(col,.85);c.lineWidth=g*.09;c.beginPath();c.moveTo(p.x,p.y-g*.45);c.lineTo(p.x,p.y);c.stroke()});
 for(k in F.ef){e=+k;var st=A?A[e]:null,pr=st?st.p:1;if(pr<=0.001)continue;f=eFrom(P,e);a=nxy(L,f.r,f.c);b=nxy(L,f.r+1,f.c+f.d);var col=st?st.col:mixRGB(F.emix[e]),fl=F.ef[e],w=g*(.11+.09*Math.sqrt(Math.min(fl,2)));
  var x2=a.x+(b.x-a.x)*pr,y2=a.y+(b.y-a.y)*pr;
  c.strokeStyle=rgbS(lerp3(col,[30,30,40],.25),.35);c.lineWidth=w*1.35;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(x2,y2);c.stroke();
  c.strokeStyle=rgbS(col,.92);c.lineWidth=w;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(x2,y2);c.stroke();
  if(t!=null&&pr>=1){c.save();c.strokeStyle="rgba(255,255,255,.45)";c.lineWidth=w*.32;c.setLineDash([g*.05,g*.28]);c.lineDashOffset=-t*g*.9;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();c.restore()}
  if(pr>=1)wetN[(f.r+1)*P.W+f.c+f.d]=1}
 // つなぎ目
 for(var n in wetN){if(F.amt[n]<=1e-9)continue;var r=Math.floor(n/P.W),cc=n%P.W,p=nxy(L,r,cc),cl=mixRGB(F.mix[n]);c.fillStyle=rgbS(cl,.95);c.beginPath();c.arc(p.x,p.y,g*(.1+.06*Math.sqrt(Math.min(F.amt[n],2))),0,7);c.fill()}
 // たまり・こぼれ
 if(!quiet)F.poolN.concat(P.free?[]:F.spillN).forEach(function(n){if(!wetN[n])return;var r=Math.floor(n/P.W),cc=n%P.W,p=nxy(L,r,cc),cl=mixRGB(F.mix[n]),bottom=r===P.H-1,cy=p.y+(bottom?g*.3:0);var gr=c.createRadialGradient(p.x,cy,g*.02,p.x,cy,g*.34);gr.addColorStop(0,rgbS(cl,.7));gr.addColorStop(.7,rgbS(cl,.35));gr.addColorStop(1,rgbS(cl,0));c.fillStyle=gr;c.beginPath();c.ellipse(p.x,cy,g*.36,g*(bottom?.24:.3),0,0,7);c.fill();
  c.strokeStyle="rgba(200,64,42,.75)";c.lineWidth=g*.03;c.setLineDash([g*.06,g*.06]);c.beginPath();c.arc(p.x,cy,g*.3,0,7);c.stroke();c.setLineDash([])});
 // 器（まえ）
 if(!P.free)P.bowls.forEach(function(bw,j){var p=nxy(L,P.H-1,bw.c),x=F.bowls[j],lv=A&&A.bowl?A.bowl[j].lv:(x.amt>1e-9?1:0),col=A&&A.bowl?A.bowl[j].col:(x.amt>1e-9?mixRGB(x.mix):null);bowlFront(c,p.x,p.y,g,col,lv,mixRGB(bw.t.map(function(v){return v})),x.amt>1e-9&&l1(x.p,bw.t)<=TOL&&lv>.9,j)});
 // 染め布（じゆう帳）
 if(P.free)drawCloth(c,P,L,F,A);
 if(hl!=null){f=eFrom(P,hl);a=nxy(L,f.r,f.c);b=nxy(L,f.r+1,f.c+f.d);c.save();c.strokeStyle="rgba(200,64,42,.85)";c.lineWidth=g*.08;c.setLineDash([g*.1,g*.08]);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();c.restore()}}
function clothCols(P,F){var a=[];for(var c=0;c<P.W;c++){var n=(P.H-1)*P.W+c;a.push(F.amt[n]>1e-9?mixRGB(F.mix[n]):null)}return a}
function drawCloth(c,P,L,F,A){var g=L.g,y0=L.oy+(P.H-1)*L.g+g*.32,h=g*1.25,x0=L.ox-g*.5,w=P.W*g;
 c.save();c.shadowColor="rgba(60,40,20,.18)";c.shadowBlur=g*.15;c.shadowOffsetY=g*.05;c.fillStyle="#fbf8f2";c.fillRect(x0,y0,w,h);c.restore();
 c.save();c.beginPath();c.rect(x0,y0,w,h);c.clip();var cols=clothCols(P,F);
 cols.forEach(function(col,i){if(!col)return;var lv=A&&A.cloth?A.cloth[i]:1;if(lv<=0.01)return;var x=L.ox+i*g;var gr=c.createLinearGradient(0,y0,0,y0+h);gr.addColorStop(0,rgbS(col,.95*lv));gr.addColorStop(.75,rgbS(col,.7*lv));gr.addColorStop(1,rgbS(col,.25*lv));c.fillStyle=gr;
  c.beginPath();c.moveTo(x-g*.62,y0);c.bezierCurveTo(x-g*.5,y0+h*.4,x-g*.66,y0+h*.7,x-g*.55,y0+h);c.lineTo(x+g*.55,y0+h);c.bezierCurveTo(x+g*.66,y0+h*.7,x+g*.5,y0+h*.4,x+g*.62,y0);c.closePath();c.fill()});
 c.globalAlpha=.5;c.fillStyle=paperPat(c);c.globalCompositeOperation="multiply";c.fillRect(x0,y0,w,h);c.restore();
 c.strokeStyle="rgba(46,92,168,.25)";c.lineWidth=g*.02;c.strokeRect(x0,y0,w,h)}
// 止まった絵（サムネイル・画像用）
function staticCv(P,E,w,opt){var L=lay(P,w),cv=mkCv(Math.round(L.w),Math.round(L.h)),c=cv.getContext("2d");drawStatic(c,P,L);var F=flow(P,E||{});drawFlow(c,P,L,E||{},F,null,null,null);return cv}
