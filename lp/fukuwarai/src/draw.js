// ===== 絵（お面の輪郭とパーツ）。座標は 0〜1000 =====
function ell(c,x,y,rx,ry,r){c.beginPath();c.ellipse(x,y,rx,ry,r||0,0,TAU)}
function fs(c,f,s,w){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w||6;c.stroke()}}
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function mirror(c,fn){fn(1);c.save();c.translate(1000,0);c.scale(-1,1);fn(-1);c.restore()}
var OUT={
 ofuku:function(c){ell(c,500,470,345,345);fs(c,"#2d2427");c.beginPath();c.arc(500,150,86,0,TAU);fs(c,"#2d2427");
  ell(c,500,550,312,318);fs(c,"#fbe3cf","#e2b393",6);
  c.fillStyle="#d8473a";for(var i=0;i<5;i++){c.beginPath();c.arc(740+Math.cos(i*TAU/5-1.57)*26,235+Math.sin(i*TAU/5-1.57)*26,20,0,TAU);c.fill()}c.beginPath();c.arc(740,235,12,0,TAU);fs(c,"#f1c14e");
  c.strokeStyle="#e0b155";c.lineWidth=8;c.lineCap="round";c.beginPath();c.moveTo(722,262);c.lineTo(670,318);c.stroke()},
 yuki:function(c){ell(c,500,1010,360,190);fs(c,"#fbfdff","#b7c6d8",8);
  c.beginPath();c.arc(500,545,318,0,TAU);fs(c,"#fdfeff","#b7c6d8",8);
  var g=c.createRadialGradient(420,430,60,500,545,330);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(1,"rgba(150,180,215,.28)");c.beginPath();c.arc(500,545,314,0,TAU);c.fillStyle=g;c.fill();
  rrect(c,245,815,510,70,30);fs(c,"#3f6fb0");c.fillStyle="rgba(255,255,255,.85)";for(var i=0;i<6;i++){c.fillRect(290+i*80,815,26,70)}
  c.beginPath();c.moveTo(335,300);c.lineTo(665,300);c.lineTo(615,105);c.lineTo(385,105);c.closePath();fs(c,"#c8402a","#9a2e1d",6);ell(c,500,300,198,30);fs(c,"#a8321f");
  c.strokeStyle="rgba(255,255,255,.35)";c.lineWidth=14;c.beginPath();c.moveTo(420,135);c.lineTo(395,270);c.stroke()},
 hitsuji:function(c){c.lineCap="round";
  var pts=[];for(var i=0;i<14;i++){var t=i/14*TAU;pts.push([500+Math.cos(t)*262,470+Math.sin(t)*250])}
  c.fillStyle="#e1d3bb";pts.forEach(function(p){c.beginPath();c.arc(p[0],p[1],112,0,TAU);c.fill()});c.fillStyle="#fbf6ea";pts.forEach(function(p){c.beginPath();c.arc(p[0],p[1],104,0,TAU);c.fill()});ell(c,500,470,260,250);c.fill();
  c.strokeStyle="rgba(200,180,150,.35)";c.lineWidth=5;pts.forEach(function(p,i){if(i%2)return;c.beginPath();c.arc(p[0],p[1],60,.5,2.4);c.stroke()});
  mirror(c,function(){c.strokeStyle="#b98a52";c.lineWidth=44;c.beginPath();c.arc(318,395,62,-2.2,2.4);c.stroke();c.strokeStyle="#d4a868";c.lineWidth=32;c.stroke();c.strokeStyle="#a87a45";c.lineWidth=7;c.beginPath();c.arc(318,395,34,-2.2,2.0);c.stroke()});
  mirror(c,function(){ell(c,300,560,82,38,.45);fs(c,"#ecc8a2","#d6a982",5)});
  ell(c,500,585,178,238);fs(c,"#f3d6b8","#d8ae89",5)},
 oni:function(c){c.fillStyle="#27342b";for(var i=0;i<9;i++){c.beginPath();c.arc(250+i*62.5,300-Math.sin(i/8*Math.PI)*40,62,0,TAU);c.fill()}
  mirror(c,function(){c.beginPath();c.moveTo(338,300);c.lineTo(425,292);c.quadraticCurveTo(392,170,352,92);c.quadraticCurveTo(325,200,338,300);c.closePath();fs(c,"#f2c14e","#c4952a",6);c.strokeStyle="#c4952a";c.lineWidth=7;c.beginPath();c.moveTo(347,240);c.lineTo(405,232);c.moveTo(352,180);c.lineTo(392,174);c.stroke()});
  mirror(c,function(){ell(c,215,545,40,70);fs(c,"#d9463a","#a52f27",6)});
  rrect(c,215,250,570,625,190);fs(c,"#d9463a","#a52f27",7);
  c.fillStyle="#27342b";for(var j=0;j<7;j++){c.beginPath();c.arc(300+j*67,292+(j%2)*14,52,0,TAU);c.fill()}
  c.fillStyle="rgba(255,255,255,.12)";ell(c,330,600,60,120,.2);c.fill()},
 tanuki:function(c){mirror(c,function(){c.beginPath();c.arc(305,270,86,0,TAU);fs(c,"#8a5a3a","#6d4529",6);c.beginPath();c.arc(305,275,46,0,TAU);fs(c,"#5b3b29")});
  ell(c,500,548,338,305);fs(c,"#a8744a","#7f5535",6);
  mirror(c,function(){ell(c,388,505,102,74,-.35);fs(c,"#4b3428")});
  ell(c,500,652,150,112);fs(c,"#f6ead8");
  c.save();c.translate(500,262);c.rotate(-.35);ell(c,0,0,62,30);fs(c,"#5d9a4a","#3f7531",5);c.strokeStyle="#3f7531";c.lineWidth=5;c.beginPath();c.moveTo(-58,0);c.lineTo(78,0);c.stroke();c.restore()},
 neko:function(c){mirror(c,function(){c.beginPath();c.moveTo(232,385);c.lineTo(268,108);c.lineTo(455,262);c.closePath();c.lineJoin="round";fs(c,"#e5994c","#c07a35",6);c.beginPath();c.moveTo(278,330);c.lineTo(292,178);c.lineTo(398,268);c.closePath();fs(c,"#f2b3b0")});
  ell(c,500,562,345,300);fs(c,"#eda55a","#c07a35",6);ell(c,500,632,138,86);fs(c,"#fbe7cf");
  c.strokeStyle="#c97a33";c.lineWidth=18;c.lineCap="round";[450,500,550].forEach(function(x,i){c.beginPath();c.moveTo(x,300+(i===1?-8:0));c.lineTo(x,355);c.stroke()})},
 daruma:function(c){ell(c,500,545,385,420);fs(c,"#c8352b","#962419",8);
  c.fillStyle="rgba(255,255,255,.16)";ell(c,300,330,70,130,.5);c.fill();
  ell(c,500,470,228,205);fs(c,"#fbf3e6","#d9b98a",6);
  c.strokeStyle="#e0b155";c.lineWidth=14;c.lineCap="round";mirror(c,function(){c.beginPath();c.arc(370,815,62,-2.8,.9);c.stroke();c.beginPath();c.arc(370,815,26,-2.8,1.6);c.stroke()});
  c.beginPath();c.moveTo(455,760);c.lineTo(545,760);c.lineTo(545,870);c.lineTo(455,870);c.closePath();c.lineWidth=10;c.stroke()},
 kitsune:function(c){c.lineJoin="round";mirror(c,function(){c.beginPath();c.moveTo(285,430);c.lineTo(262,88);c.lineTo(455,300);c.closePath();fs(c,"#e0823a","#c66b26",6);c.beginPath();c.moveTo(300,370);c.lineTo(285,170);c.lineTo(405,305);c.closePath();fs(c,"#fbe9d6")});
  c.beginPath();c.moveTo(190,380);c.bezierCurveTo(190,170,810,170,810,380);c.bezierCurveTo(810,580,610,830,500,875);c.bezierCurveTo(390,830,190,580,190,380);c.closePath();fs(c,"#f2963f","#c66b26",6);
  mirror(c,function(){ell(c,330,575,118,92,.25);fs(c,"#fff6ea")});ell(c,500,705,140,150);fs(c,"#fff6ea");
  c.strokeStyle="#d8473a";c.lineWidth=11;c.lineCap="round";mirror(c,function(){c.beginPath();c.moveTo(352,452);c.quadraticCurveTo(300,420,262,445);c.stroke()})},
 usagi:function(c){mirror(c,function(){c.save();c.translate(410,255);c.rotate(-.12);ell(c,0,0,64,195);fs(c,"#fffdf8","#e3d5c3",6);ell(c,0,18,30,150);fs(c,"#f5c3c8");c.restore()});
  ell(c,500,590,302,278);fs(c,"#fffdf8","#e3d5c3",6);c.fillStyle="rgba(230,215,200,.35)";ell(c,500,800,170,40);c.fill()},
 fuji:function(c){c.beginPath();c.arc(805,215,74,0,TAU);fs(c,"#e0503a");
  c.fillStyle="#fffaf2";[[160,250,60],[215,232,48],[265,256,40]].forEach(function(a){c.beginPath();c.arc(a[0],a[1],a[2],0,TAU);c.fill()});
  c.beginPath();c.moveTo(85,905);c.lineTo(392,250);c.quadraticCurveTo(500,186,608,250);c.lineTo(915,905);c.closePath();fs(c,"#5a7fb8","#3f5f94",6);
  c.beginPath();c.moveTo(392,250);c.quadraticCurveTo(500,186,608,250);c.lineTo(668,330);c.lineTo(622,312);c.lineTo(584,352);c.lineTo(542,316);c.lineTo(500,356);c.lineTo(458,316);c.lineTo(416,352);c.lineTo(378,312);c.lineTo(332,330);c.closePath();fs(c,"#ffffff");
  c.fillStyle="rgba(255,255,255,.14)";c.beginPath();c.moveTo(392,330);c.lineTo(250,640);c.lineTo(300,640);c.lineTo(420,360);c.closePath();c.fill()},
 kagami:function(c){c.beginPath();c.moveTo(262,812);c.lineTo(738,812);c.lineTo(700,935);c.lineTo(300,935);c.closePath();fs(c,"#c88d4a","#a46e33",5);ell(c,500,875,70,28);fs(c,"#9a6630");
  rrect(c,205,772,590,44,10);fs(c,"#d9a35f","#a46e33",5);
  c.beginPath();c.moveTo(250,790);c.lineTo(500,712);c.lineTo(750,790);c.closePath();fs(c,"#ffffff","#e2cfcf",3);c.strokeStyle="#d8473a";c.lineWidth=7;c.beginPath();c.moveTo(262,786);c.lineTo(500,716);c.lineTo(738,786);c.stroke();
  ell(c,500,650,300,150);fs(c,"#fffaf0","#e1d4bd",6);
  mirror(c,function(){c.save();c.translate(420,365);c.rotate(-.5);ell(c,0,0,70,24);fs(c,"#4f8a3a","#3a6d2a",4);c.restore()});
  ell(c,500,470,215,115);fs(c,"#fffaf0","#e1d4bd",6);c.fillStyle="rgba(255,255,255,.8)";ell(c,420,430,60,22,-.2);c.fill()},
 tako:function(c){c.lineCap="round";var T=[[300,770,180,930],[380,800,320,975],[460,815,450,990],[540,815,550,990],[620,800,680,975],[700,770,820,930]];
  T.forEach(function(t){c.strokeStyle="#c4503b";c.lineWidth=66;c.beginPath();c.moveTo(t[0],t[1]);c.quadraticCurveTo((t[0]+t[2])/2+(t[0]<500?-40:40),(t[1]+t[3])/2,t[2],t[3]);c.stroke();c.strokeStyle="#ee7a5f";c.lineWidth=54;c.stroke()});
  c.fillStyle="#c4503b";ell(c,500,650,221,171);c.fill();ell(c,500,400,306,276);c.fill();c.fillStyle="#ee7a5f";ell(c,500,650,215,165);c.fill();ell(c,500,400,300,270);c.fill();
  c.fillStyle="rgba(255,225,205,.45)";[[380,250,34],[470,215,22],[620,260,28],[560,330,16]].forEach(function(a){c.beginPath();c.arc(a[0],a[1],a[2],0,TAU);c.fill()})}
};
var OC={};
function drawOutline(c,f,al){if(al>=1){c.save();c.lineJoin="round";OUT[FACES[f].id](c);c.restore();return}
 if(!OC[f]){var cv=mkCv(800,800),x=cv.getContext("2d");x.scale(.8,.8);x.lineJoin="round";OUT[FACES[f].id](x);OC[f]=cv}
 c.save();c.globalAlpha=al;c.drawImage(OC[f],0,0,1000,1000);c.restore()}
function partRad(p){var s=p.st;switch(p.k){case"brow":return s.w/2+s.t;case"eye":return s.r*1.15;case"nose":return s.r*1.35;case"carrot":return s.w*.62;case"mouth":return s.t==="o"?Math.min(s.w*.5,36):s.w*.58;case"cheek":return s.r;case"spot":return s.r*1.1;case"whisk":return s.w*.56;case"mus":return s.w*.56;case"mikan":return s.r*1.35;case"band":return s.w*.55+30}return 40}
function partShape(c,p){var s=p.st,k=p.k,t=s.t,col=s.col||INK,r=s.r,w=s.w;c.lineCap="round";c.lineJoin="round";
 if(k==="brow"){c.strokeStyle=col;c.lineWidth=s.t;c.beginPath();c.moveTo(-w/2,0);c.quadraticCurveTo(0,-2*s.c,w/2,0);c.stroke()}
 else if(k==="eye"){
  if(t==="dot"){c.beginPath();c.arc(0,0,r*.78,0,TAU);fs(c,col);c.beginPath();c.arc(-r*.25,-r*.25,r*.2,0,TAU);fs(c,"rgba(255,255,255,.8)")}
  else if(t==="kira"){c.beginPath();c.arc(0,0,r,0,TAU);fs(c,col);c.beginPath();c.arc(-r*.32,-r*.32,r*.3,0,TAU);fs(c,"#fff");c.beginPath();c.arc(r*.32,r*.3,r*.13,0,TAU);fs(c,"#fff")}
  else if(t==="round"){c.beginPath();c.arc(0,0,r,0,TAU);fs(c,"#fff",INK,r*.17);c.beginPath();c.arc(0,0,r*.5,0,TAU);fs(c,INK);c.beginPath();c.arc(-r*.16,-r*.18,r*.15,0,TAU);fs(c,"#fff")}
  else if(t==="arc"){c.strokeStyle=col;c.lineWidth=r*.36;c.beginPath();c.moveTo(-r,r*.35);c.quadraticCurveTo(0,-r*.95,r,r*.35);c.stroke()}
  else{c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-r*1.05,r,0);c.quadraticCurveTo(0,r*1.05,-r,0);c.closePath();fs(c,"#fff",INK,r*.16);c.beginPath();c.arc(0,0,r*.42,0,TAU);fs(c,INK);c.beginPath();c.arc(-r*.12,-r*.14,r*.12,0,TAU);fs(c,"#fff")}}
 else if(k==="nose"){
  if(t==="dot"){ell(c,0,0,r,r*.82);fs(c,col)}
  else if(t==="big"){ell(c,0,0,r*1.2,r*.92);fs(c,col);ell(c,-r*.38,-r*.32,r*.32,r*.2,-.4);fs(c,"rgba(255,255,255,.45)")}
  else if(t==="tri"){c.beginPath();c.moveTo(-r,-r*.6);c.lineTo(r,-r*.6);c.lineTo(0,r*.8);c.closePath();fs(c,col,col,r*.4)}
  else{c.strokeStyle=col;c.lineWidth=r*.4;c.beginPath();c.moveTo(-r*.2,-r);c.quadraticCurveTo(r*.95,r*.15,-r*.35,r*.75);c.stroke()}}
 else if(k==="carrot"){c.beginPath();c.moveTo(-w*.36,-w*.17);c.lineTo(w*.6,0);c.lineTo(-w*.36,w*.17);c.quadraticCurveTo(-w*.46,0,-w*.36,-w*.17);c.closePath();fs(c,"#ef8a2e","#c76a1b",5);c.strokeStyle="#c76a1b";c.lineWidth=4;[-.12,.08,.26].forEach(function(f){c.beginPath();c.moveTo(w*f,-w*.12*(1-f));c.lineTo(w*f+8,-w*.02);c.stroke()})}
 else if(k==="mouth"){
  if(t==="smile"){c.strokeStyle=INK;c.lineWidth=10;c.beginPath();c.moveTo(-w/2,-w*.12);c.quadraticCurveTo(0,w*.42,w/2,-w*.12);c.stroke()}
  else if(t==="open"){c.beginPath();c.moveTo(-w/2,-w*.22);c.quadraticCurveTo(0,-w*.12,w/2,-w*.22);c.quadraticCurveTo(w*.42,w*.42,0,w*.42);c.quadraticCurveTo(-w*.42,w*.42,-w/2,-w*.22);c.closePath();fs(c,"#b8392e",INK,7);ell(c,0,w*.24,w*.2,w*.1);fs(c,"#f08a80")}
  else if(t==="cat"){c.strokeStyle=INK;c.lineWidth=8;c.beginPath();c.moveTo(-w/2,-w*.1);c.quadraticCurveTo(-w/4,w*.38,0,-w*.06);c.quadraticCurveTo(w/4,w*.38,w/2,-w*.1);c.stroke()}
  else if(t==="o"){var ro=Math.min(w*.45,30);c.beginPath();c.arc(0,0,ro,0,TAU);fs(c,"#c4503b","#8e3326",6);c.beginPath();c.arc(0,0,ro*.53,0,TAU);fs(c,"#7a2a20")}
  else if(t==="fang"){[-.22,.22].forEach(function(f){var x=w*f,y=w*.2-w*.1;c.beginPath();c.moveTo(x-15,y-4);c.lineTo(x+15,y-4);c.lineTo(x,y+30);c.closePath();fs(c,"#fff",INK,4)});c.strokeStyle=INK;c.lineWidth=12;c.beginPath();c.moveTo(-w/2,-w*.1);c.quadraticCurveTo(0,w*.4,w/2,-w*.1);c.stroke()}
  else if(t==="wavy"){c.strokeStyle=INK;c.lineWidth=9;c.beginPath();c.moveTo(-w/2,0);for(var i=0;i<4;i++){var x0=-w/2+w*i/4;c.quadraticCurveTo(x0+w/8,(i%2?1:-1)*w*.14,x0+w/4,0)}c.stroke()}
  else{for(var j=0;j<5;j++){var u=j/4;c.beginPath();c.arc(-w/2+w*u,Math.sin(Math.PI*u)*w*.22-w*.08,12,0,TAU);fs(c,"#2e2c36")}}}
 else if(k==="cheek"){ell(c,0,0,r,r*.72);fs(c,"rgba(240,140,148,.78)")}
 else if(k==="spot"){ell(c,0,0,r,r*.8);fs(c,col)}
 else if(k==="whisk"){c.strokeStyle=INK;c.lineWidth=6;[-22,0,22].forEach(function(dy){c.beginPath();c.moveTo(-s.s*w/2,dy*.4);c.lineTo(s.s*w/2,dy*1.6);c.stroke()})}
 else if(k==="mus"){c.strokeStyle=INK;c.lineWidth=17;[-1,1].forEach(function(d){c.beginPath();c.moveTo(d*6,-4);c.bezierCurveTo(d*w*.2,-w*.2,d*w*.46,-w*.12,d*w*.47,w*.06);c.quadraticCurveTo(d*w*.42,w*.16,d*w*.34,w*.08);c.stroke()})}
 else if(k==="mikan"){c.beginPath();c.arc(0,0,r,0,TAU);fs(c,"#f39a2b","#d27412",5);ell(c,-r*.35,-r*.32,r*.28,r*.16,-.6);fs(c,"rgba(255,255,255,.5)");c.save();c.translate(r*.32,-r*.98);c.rotate(-.5);ell(c,0,0,r*.45,r*.18);fs(c,"#4f8a3a","#3a6d2a",3);c.restore();c.beginPath();c.arc(0,-r*.92,6,0,TAU);fs(c,"#6b4a2a")}
 else if(k==="band"){rrect(c,-w/2,-24,w,48,22);fs(c,"#fbf6ec","#cfc0a6",4);c.strokeStyle="rgba(200,64,42,.55)";c.lineWidth=5;for(var b=-w/2+20;b<w/2;b+=34){c.beginPath();c.moveTo(b,-20);c.lineTo(b+18,20);c.stroke()}
  ell(c,w/2+8,0,30,24);fs(c,"#fbf6ec","#cfc0a6",4);c.beginPath();c.moveTo(w/2+20,10);c.quadraticCurveTo(w/2+60,40,w/2+52,82);c.moveTo(w/2+28,4);c.quadraticCurveTo(w/2+82,18,w/2+92,54);c.strokeStyle="#cfc0a6";c.lineWidth=20;c.stroke();c.strokeStyle="#fbf6ec";c.lineWidth=13;c.stroke()}}
// パーツを1つ描く（x,y,a は顔の座標・角度）
function drawPart(c,p,x,y,a,al,sh){c.save();c.globalAlpha=al==null?1:al;c.translate(x,y);c.rotate(a*DEG);if(sh!==false){c.shadowColor="rgba(70,35,15,.28)";c.shadowBlur=9;c.shadowOffsetY=4}partShape(c,p);c.restore()}
// 和紙の台
var PAPER=null;
function paperCv(){if(PAPER)return PAPER;var S=500,cv=mkCv(S,S),c=cv.getContext("2d"),R=rng("paper");c.fillStyle="#fbf5ea";c.fillRect(0,0,S,S);c.lineWidth=1;
 for(var i=0;i<260;i++){c.strokeStyle=R()<.6?"rgba(190,160,120,.13)":"rgba(255,255,255,.5)";var x=R()*S,y=R()*S,a=R()*TAU,l=6+R()*22;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l/2+(R()-.5)*4,y+Math.sin(a)*l/2+(R()-.5)*4,x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}
 var g=c.createRadialGradient(S/2,S/2,S*.3,S/2,S/2,S*.75);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(120,80,40,.10)");c.fillStyle=g;c.fillRect(0,0,S,S);PAPER=cv;return cv}
// 盤を描く。o: {rot, dim, parts:[{i,x,y,a,al,sc}], ghost:pl, frame}
function drawBoard(c,cfg,o){c.save();c.drawImage(paperCv(),0,0,1000,1000);c.translate(500,500);c.rotate((o.rot||0)*DEG);c.translate(-500,-500);
 if(o.dim>0)drawOutline(c,cfg.f,o.dim);
 if(o.ghost){c.save();cfg.parts.forEach(function(p,i){drawPart(c,p,p.x,p.y,p.a,.32,false)});c.setLineDash([10,10]);c.strokeStyle="rgba(200,64,42,.75)";c.lineWidth=5;
  o.ghost.forEach(function(q,i){var p=cfg.parts[o.gmap?o.gmap[i]:i];c.beginPath();c.moveTo(q.x,q.y);c.lineTo(p.x,p.y);c.stroke()});c.restore()}
 (o.parts||[]).forEach(function(d){var p=cfg.parts[d.i];if(d.sc!=null&&d.sc!==1){c.save();c.translate(d.x,d.y);c.scale(d.sc,d.sc);c.translate(-d.x,-d.y);drawPart(c,p,d.x,d.y,d.a,d.al);c.restore()}else drawPart(c,p,d.x,d.y,d.a,d.al)});
 c.restore()}
function correctParts(cfg){return cfg.parts.map(function(p,i){return{i:i,x:p.x,y:p.y,a:p.a}})}
function placedParts(pl){return pl.map(function(q,i){return{i:i,x:q.x,y:q.y,a:q.a}})}
function staticCv(cfg,pl,S,ghost){var cv=mkCv(S,S),c=cv.getContext("2d");c.scale(S/1000,S/1000);var sc=pl?scoreCfg(cfg,pl):null;drawBoard(c,cfg,{dim:1,parts:pl?placedParts(pl):correctParts(cfg),ghost:ghost&&pl?pl:null,gmap:sc?sc.parts.map(function(r,i){return r.sw!=null?r.sw:i}):null});return cv}
