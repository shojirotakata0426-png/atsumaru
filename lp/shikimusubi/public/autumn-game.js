// もみじ一閃 — 葉脈と金箔は起動時に一度だけ描く。
(()=>{
 'use strict';
 const TAU=Math.PI*2, rand=(a,b)=>a+Math.random()*(b-a);
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const inks=[
  ['#ed3816','#f86614','#ef1611','#8a0027','#ffdf7c'],
  ['#ff7520','#ffbc33','#ff5512','#c81b0d','#fff490'],
  ['#faac14','#fff9a0','#ffd537','#ed7906','#fffad3']
 ];
 function artwork(kind){
  const image=document.createElement('canvas');
  image.width=image.height=kind===3?400:168;
  const c=image.getContext('2d');
  c.translate(200,200);c.scale(1.7,1.7);
  c.lineJoin=c.lineCap='round';
  const path=(p,fill,ink,width)=>{
   const shape=typeof p==='string'?new Path2D(p):p;
   if(fill){c.fillStyle=fill;c.fill(shape)}
   if(ink){c.strokeStyle=ink;c.lineWidth=width;c.stroke(shape)}
  };
  let seed=123;
  const noise=()=>((seed=16807*seed%2147483647)/2147483647);
  if(kind===3){
   // 紫紺のいが。攻撃してはいけないことを赤いばつ印で示す。
   const edge=new Path2D();
   for(let j=0;j<22;j++){
    const a=j*TAU/22, radius=89+15*noise();
    edge.lineTo(Math.cos(a)*radius,Math.sin(a)*radius);
    edge.lineTo(Math.cos(a+.14)*65,Math.sin(a+.14)*65);
   }
   edge.closePath();
   path(edge,'#291a38','#ffb0b0',5);
   for(let i=0;i<22;i++){
    c.rotate(TAU/22);
    path('M-13 -59L0 -88L5 -55Z','#584664');
    path('M-13 -59L-1 -86L-6 -59Z','#afa0b1');
   }
   const chestnut=c.createRadialGradient(-25,-42,1,0,0,74);
   chestnut.addColorStop(0,'#9a644e');chestnut.addColorStop(.45,'#69362d');chestnut.addColorStop(1,'#240f28');
   path('M-4 -73C-12 -51 -63 -44 -63 6C-65 74 67 76 64 5C64 -35 24 -41 -4 -73Z',chestnut,'#190c25',4);
   path('M-60 21Q0 3 63 23C46 66 -41 67 -60 21','#cb8f57','#593044',2);
   for(let k=0;k<27;k++)path('M'+(noise()*69-34)+' '+(22+noise()*17)+'l-1 3',0,'#643831aa',2);
   path('M-43 -19Q-37 -33 -26 -36',0,'#ffca85',6);
   const cross='M-21 -21L21 21M-21 21L21 -21';
   path(cross,0,'#3f1025',23);path(cross,0,'#ff3741',16);path(cross,0,'#fff4e5',9);
   return image;
  }
  // 一枚の裂片を折り目の左右に分けた部品。主脈の根元を回転の支点とする。
  const ink=inks[kind];
  image.height=450;
  c.translate(84,435);c.scale(3,3);c.lineJoin=c.lineCap='round';
  const blade=new Path2D(),v=new Path2D();
  blade.moveTo(0,0);
  for(const sign of [-1,1]){
   const points=[[0,0],[sign*8,-21]];
   for(let i=0;i<8;i++){
    const f=(i+.16)/8,y=-28-f*94;
    const breadth=sign*(10.2+7.3*Math.sin(f*4)+noise()*1.8);
    const ex=breadth+sign*(2.1+noise()*2.4);
    points.push([breadth,y],[ex,y-10-noise()*4],[breadth-sign*2.5,y-8]);
    v.moveTo(0,y+10);v.quadraticCurveTo(breadth*.7,y+1,ex,y-11);
    v.moveTo(breadth*.5,y+2);v.lineTo(breadth*.56,y-4);
   }
   points.push([0,-137]);
   for(const p of sign===1?points.reverse():points)blade.lineTo(...p);
  }
  blade.closePath();
  const grad=c.createLinearGradient(0,-137,0,0);
  [0,.19,.54,1].forEach((f,i)=>grad.addColorStop(f,ink[i===0?1:i===1?0:i]));
  path(blade,0,'#4b0f1dbb',5.6);path(blade,grad,ink[4],2.3);
  c.save();c.clip(blade);
  const fold=c.createLinearGradient(-22,0,22,0);
  for(const [f,color] of [[0,'#ab261111'],[.34,'#ffe09e4d'],[.49,'#fff3c869'],[.5,'#64001a7a'],[1,'#69001c00']])fold.addColorStop(f,color);
  c.fillStyle=fold;c.fillRect(-26,-140,52,144);
  path(v,0,'#78232755',2);path(v,0,'#fff1ad9c',.95);
  for(let i=0;i<325;i++){
   const x=noise()*46-23,y=noise()*133-137,r=noise()**5*3.3+.36;
   c.fillStyle=noise()>.32?'#fff7b599':'#7d161445';
   c.fillRect(x,y,r,r*.6);
  }
  path('M0 0V-134',0,'#540f24aa',3.1);
  path('M0 0V-134',0,ink[4],1.6);
  c.restore();
  return image;
 }
 const rays=[-1.837,-1.198,-.56,0,.594,1.22,1.86],lengths=[.5,.78,.93,1,.91,.76,.53];
 const layers=[0,6,1,5,2,4,3];
 // 二次元の七本の葉脈を時間差でたわませ、風上の裂片に光が回るようにする。
 function maple(c,k,r,angle,phase,roll){
  const s=r/113;
  c.save();c.rotate(angle);c.scale(s,s);
  const bend=Math.sin(phase),curl=Math.sin(phase*.67+.25),flip=Math.cos(roll);
  const front=flip>=0;
  const edge=Math.sin(roll);
  c.transform(flip,.085*bend,.135*edge,.975+.045*curl,0,0);
  c.translate(0,28);
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(11-7*bend,42,42+21*curl,62+7*bend);
  c.strokeStyle='#751527';c.lineWidth=5;c.stroke();
  c.strokeStyle=inks[k][4];c.lineWidth=2.8;c.stroke();
  c.restore();
  const texture=atlas[k];
  for(let j=0;j<7;j++){
   const i=layers[front?j:6-j],a=rays[i],wave=Math.sin(phase*1.56+a*1.29);
   c.save();c.rotate(angle);c.scale(s,s);
   // 葉先ごとの反り返りを残し、真横を向く瞬間にも折り目が見えるようにする。
   c.translate(3.78*edge,28*(.975+.045*curl));
   c.transform(flip+edge*(a*.128+.067*wave),.085*bend,.135*edge,.975+.045*curl,0,0);
   c.rotate(a*(1.01+.055*curl)+wave*.06);
   const twist=wave*.16+.19*Math.sin(roll+a*.94);
   const span=lengths[i]*(.97+.055*Math.sin(phase+a));
   const width=.96+.13*Math.cos(phase*.82+a);
   c.scale(width,span);
   c.transform(1,0,.052*wave,1,0,0);
   const plane=front?1:-1;
   c.scale(plane,1);
   const left=28*(1+twist*plane),right=56-left;
   c.drawImage(texture,0,0,84,450,-left,-145,left+.35,150);
   c.drawImage(texture,84,0,84,450,-.35,-145,right+.35,150);
   c.restore();
  }
 }
 let atlas;
 window.Festival.autumn=function(api){
  atlas??=[0,1,2,3].map(artwork);
  const {w,h,preview,reduce}=api;
  const leaves=[],glints=[],trail=[],halves=[],labels=[];
  let t=0,wave=0,next=0,score=0,combo=0,best=0,lastHit=-1,cut=0,secs=30,over=false;
  let finger=null,start=null,blink=0;
  function scatter(x,y,n,col){
   for(let k=0;k<(reduce?4:n);k++){
    const a=rand(0,TAU),speed=rand(56,251);
    glints.push({x,y,vx:Math.sin(a)*speed,vy:Math.cos(a)*speed-48,l:rand(.22,.53),r:rand(1,3.5),col});
   }
  }
  function launch(first){
   const base=first?3:(wave%4===0||t>21?4:3);
   const bad=wave>0&&(t>16||wave%3!==0)?Math.floor(Math.random()*base):-1;
   let gold=wave%3===2?Math.floor(Math.random()*base):-1;
   if(gold===bad&&gold>=0)gold=(gold+1)%base;
   const height=first?.38:rand(.10,.29), tilt=rand(-.23,.23);
   const duration=first?3.5:rand(2.65,3.1)-.024*t;
   for(let i=0;i<base;i++){
    const f=(i+.5)/base;
    const kind=gold===i?2:bad===i?3:(i+wave)%2;
    const x0=f*(w-24)+12;
    const peak=Math.max(130,133+(h-165)*(height+(f-.5)*tilt+rand(-.042,.042)));
    const l={kind,x0,peak,duration,age:first?.55:rand(-.1,.04),phase:rand(0,TAU),spin:rand(-2,2),r:kind===3?34:kind===2?43:40};
    place(l);leaves.push(l);
   }
   wave++;next=t+(first?2.38:duration*.72);
  }
  function place(l){
   const p=l.age/l.duration; 
   l.x=l.x0+Math.sin(l.phase+4*p)*14;
   l.y=l.peak+(h+58-l.peak)*(p*2-1)**2;
   l.a=l.kind===3?Math.sin(l.phase+p*8)*.18:l.phase+l.age*l.spin;
  }
  if(!preview){launch(true);api.score(0);api.status('30秒')}
  let wait=0;
  function idle(dt){if(!reduce)wait+=dt}
  function pose(l){
   if(l.kind===3)return [reduce?0:l.a];
   const q=reduce?0:t+wait;
   const phase=q*4.14+l.phase;
   // 操作中の葉は正面の幅を半分以上残し、隣の葉とは揺れをずらす。
   const roll=reduce?0:.89*Math.sin(q*2.21+l.phase+l.x0*.012)+.14*Math.sin(phase);
   return [reduce?l.phase:l.a+.31*Math.sin(phase*.78),phase,roll];
  }
  // 斬った瞬間の折れと向きを保存。切り口は実際のなぞり線を基準にする。
  function sever(l,dir,u,v){
   const offset=clamp((v-l.y)*Math.cos(dir)-(u-l.x)*Math.sin(dir),-l.r*.55,l.r*.55);
   const sheet=document.createElement('canvas');sheet.width=sheet.height=216;
   const ctx=sheet.getContext('2d');
   ctx.translate(108,108);ctx.scale(2,2);ctx.rotate(-dir);
   maple(ctx,l.kind,l.r,...pose(l));
   ctx.rotate(dir);
   ctx.globalCompositeOperation='source-atop';
   ctx.fillStyle='#fff9bc';ctx.fillRect(-54,offset-1.75,108,3.5);
   for(const side of [-1,1])halves.push({sheet,dir,side,offset,x:l.x,y:l.y,l:.76});
  }
  function fragment(c,l){
   const age=.76-l.l,q=age/.76;
   const drift=1-Math.exp(-age*4.8),breeze=Math.sin(q*5.3)*19;
   c.save();c.globalAlpha=clamp(l.l/.29,0,1);
   c.translate(l.x+q*breeze+q*q*33,l.y-109*age+304*age*age);
   c.rotate(l.dir);
   c.translate(24*drift,l.offset+l.side*(52*drift+6*Math.sin(q*7)));
   c.rotate(l.side*(q*2.51+.26*Math.sin(q*7)));
   c.transform(1,0,.34*Math.sin(q*6)*l.side,Math.cos(q*(l.side===1?7:5.8)),0,0);
   c.beginPath();c.rect(-54,0,108,l.side*108);c.clip();
   c.drawImage(l.sheet,-54,-54-l.offset,108,108);c.restore();
  }
  function strike(l,dir,u,v){
   const {x,y,kind}=l;
   l.hit=true;
   if(kind===3){
    combo=0;blink=reduce?0:.25;
    score=Math.max(0,score-20);api.score(score);
    labels.push({x,y,text:'−20',col:'#ff9b96',l:.76});
    api.tone(41,.25,.065,'triangle');api.vibrate(38);scatter(x,y,16,'#ff5353');
    return;
   }
   combo=t-lastHit<.75?combo+1:1;
   best=Math.max(best,combo);lastHit=t;cut++;
   const pts=(kind===2?30:10)*Math.min(5,combo);
   score+=pts;api.score(score);
   api.tone([72,76,79,81,84,88][Math.min(combo-1,5)],.15,.04,'triangle');
   if(kind===2)api.tone(91,.28,.036,'sine',.076);
   if(combo===3||kind===2)api.vibrate(12);
   const col=kind===2?'#ffeb6a':'#fff6cb';
   labels.push({x,y,text:'+'+pts,col,l:.67});
   scatter(x,y,kind===2?22:14,col);
   if(!reduce)sever(l,dir,u,v);
  }
  function down(x,y){
   if(over)return;
   finger=start={x,y,t};combo=0;trail.length=0;trail.push(finger);
  }
  function move(x,y){
   if(!finger||over)return;
   const {x:u,y:v}=finger,dx=x-u,dy=y-v,m=dx*dx+dy*dy;
   if(m<1||start&&Math.hypot(x-start.x,y-start.y)<9)return;
   start=null;
   const intersects=[];
   for(const l of leaves){
    if(l.hit||l.y>h-19)continue;
    const q=clamp(((l.x-u)*dx+(l.y-v)*dy)/m,0,1);
    if(Math.hypot(l.x-u-q*dx,l.y-v-q*dy)<l.r*(l.kind===3?.64:.87))intersects.push({q,l});
   }
   intersects.sort((a,b)=>a.q-b.q);
   for(const {l} of intersects)strike(l,Math.atan2(dy,dx),u,v);
   if(!trail.length)trail.push({x:u,y:v,t});
   trail.push(finger={x,y,t});
   if(trail.length>40)trail.shift();
  }
  function cancel(){finger=start=null}
  function up(x,y){if(Number.isFinite(x)&&Number.isFinite(y))move(x,y);cancel()}
  function tick(list,dt,fn){
   for(let i=list.length-1;i>=0;i--){
    const p=list[i];p.l-=dt;
    if(p.l<=0)list.splice(i,1);else if(fn)fn(p);
   }
  }
  function update(dt){
   if(over)return;
   t+=dt;if(preview)return;
   blink=Math.max(0,blink-dt);
   if(t>=30){
    over=true;api.status('0秒');
    api.end(score,cut+'枚獲得　最高'+best+'連斬り');return;
   }
   const now=Math.ceil(30-t);
   if(now!==secs){
    secs=now;api.status(now+'秒');
    if(now<=3)api.tone(67,.09,.035);
   }
   if(t>=next&&t<29.3)launch(false);
   for(let i=leaves.length-1;i>=0;i--){
    const l=leaves[i];l.age+=dt;
    if(l.hit||l.age>l.duration)leaves.splice(i,1);else place(l);
   }
   while(trail.length&&trail[0].t<t-.17)trail.shift();
   tick(glints,dt,g=>{g.x+=g.vx*dt;g.y+=g.vy*dt;g.vy+=480*dt});
   tick(halves,dt);tick(labels,dt);
  }
  function star(c,x,y,r){
   c.save();c.translate(x,y);c.scale(r,r);c.fillStyle='#fffcdc';
   c.beginPath();c.moveTo(0,-1);c.quadraticCurveTo(0,0,.7,0);c.quadraticCurveTo(0,0,0,1);
   c.quadraticCurveTo(0,0,-.7,0);c.quadraticCurveTo(0,0,0,-1);c.fill();c.restore();
  }
  function sprite(c,k,x,y,r,angle,phase,roll){
   c.save();c.translate(x,y);
   if(!preview){
    // 岸の紅葉に重なっても、遊べる葉の輪郭を読めるようにする。
    const shade=c.createRadialGradient(0,0,r*.36,0,0,r*1.24);
    shade.addColorStop(0,'#100823b8');shade.addColorStop(1,'#10082300');
    c.fillStyle=shade;c.fillRect(-r*1.3,-r*1.3,r*2.6,r*2.6);
   }
   if(k===2){
    const halo=c.createRadialGradient(0,0,8,0,0,r*1.52);
    halo.addColorStop(0,'#ffce00af');halo.addColorStop(1,'#ff8c0000');
    c.fillStyle=halo;c.fillRect(-r*1.6,-r*1.6,r*3.2,r*3.2);
    for(let i=0;i<3;i++){
     const a=TAU*i/3+(reduce?0:t);
     star(c,Math.cos(a)*r*.89,Math.sin(a)*r*.89,(.18+.065*Math.cos(5*a))*r);
    }
   }
   if(k===3){c.rotate(angle);c.drawImage(atlas[k],-r,-r,r*2,r*2)}
   else maple(c,k,r,angle,phase,roll);
   c.restore();
  }
  function slash(c,curve,size){
   c.lineCap='round';c.lineJoin='round';
   for(const [width,color] of [[13,'#ff752435'],[7,'#ffa81696'],[3.2,'#ffef90'],[1.75,'#fff']]){
    c.strokeStyle=color;c.lineWidth=width*size;c.stroke(curve);
   }
  }
  function wind(c,q,menu){
   if(reduce)return;
   c.save();
   c.lineCap='round';
   for(let j=0;j<(menu?8:5);j++){
    const age=(q*.61+j*.357)%1;
    const span=menu?520:w+180;
    const x=age*span-(menu?250:90),y=menu?61*Math.sin(j*2.3)+22:110+(h-130)*((j*.235+.3)%1);
    const height=u=>y+Math.sin(u*.014+j*3.1+q)*19-(menu?.39:.08)*(u-15);
    c.globalAlpha=Math.sin(age*Math.PI)*(menu?.64:.34);
    const g=c.createLinearGradient(x-120,0,x,0);
    g.addColorStop(0,'#ffb44700');g.addColorStop(.78,'#ffe7aa');g.addColorStop(1,'#fff3b300');
    c.strokeStyle=g;c.lineWidth=.65+(j%3)*.33;
    c.beginPath();for(let u=x-120;u<=x;u+=5)c.lineTo(u,height(u));c.stroke();
    star(c,x-11,height(x-11),2+j%4);
   }
   c.restore();
  }
  function hero(c){
   const q=reduce?0:t,y=h*.427,scale=Math.min(1,h/745);
   c.save();c.translate(w/2,y);c.scale(scale,scale);
   wind(c,q,true);
   const pulse=Math.sin(q*1.57);
   sprite(c,1,-108+14*Math.sin(q*2),52+15*Math.sin(q*2.5),53+7*pulse,.28+q*1.43,q*3.1,q*2.48);
   sprite(c,2,100+13*Math.sin(q*2.35),-49+17*Math.sin(q*1.6),63-7*pulse,.41-q*.83,q*3.4+1,q*1.94+.42);
   const turn=Math.PI*.5*(1-Math.tanh(Math.cos(q*.63)*7));
   sprite(c,0,-5+10*Math.sin(q*1.56),4+11*Math.sin(q*2.14),115+6*pulse,-.31+.28*Math.sin(q*1.42),q*3.5,turn+.08+.54*Math.sin(2.3*q));
   const curve=new Path2D('M-164 90Q-2 39 161 -95');
   const v=(q*.52+.57)%1;
   c.save();c.globalAlpha=.13+.87*Math.sin(v*Math.PI);
   c.strokeStyle='#ffc567bb';c.lineWidth=.9;
   c.stroke(new Path2D('M-158 85Q-38 42 43 0 M-75 63Q69 -1 157 -86'));
   slash(c,curve,.81);c.restore();
   c.save();c.translate(-164+325*v,90-102*v-83*v*v);
   c.rotate(q*.73);star(c,0,0,26*Math.sin(v*Math.PI));
   c.rotate(Math.PI*.25);star(c,0,0,13*Math.sin(v*Math.PI));c.restore();
   for(let i=0;i<26;i++){
    const u=(i*.321+q*.24)%1,delta=(i*37%76)-38;
    star(c,-164+325*u,90-102*u-83*u*u+delta,(2.5+Math.cos(i+q*2.2)*2.4)*Math.sin(u*Math.PI));
   }
   c.restore();
  }
  function caption(c,txt,x,y,color,size){
   c.font='bold '+size+'px "Noto Serif JP",serif';c.textAlign='center';
   c.strokeStyle='#1b0c24dc';c.lineJoin='round';c.lineWidth=4;
   c.strokeText(txt,x,y);c.fillStyle=color;c.fillText(txt,x,y);
  }
  function draw(c){
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality="medium";
   if(preview){hero(c);return}
   if(blink>0){c.save();c.globalAlpha=blink*.68;c.fillStyle='#ff2244';c.fillRect(0,0,w,h);c.restore()}
   wind(c,t+wait,false);
   for(const l of leaves)if(!l.hit)sprite(c,l.kind,l.x,l.y,l.r,...pose(l));
   for(const l of halves)fragment(c,l);
   for(const g of glints){
    c.save();c.translate(g.x,g.y);c.rotate(g.l*9);c.fillStyle=g.col;
    c.globalAlpha=Math.min(1,g.l*4);if(g.r>2.6)star(c,0,0,g.r*1.9);else c.fillRect(0,0,g.r,g.r*1.8);c.restore();
   }
   if(trail.length>1){
    const line=new Path2D();for(const p of trail)line.lineTo(p.x,p.y);
    const age=t-trail.at(-1).t;c.save();c.globalAlpha=Math.max(0,1-age/.17);
    slash(c,line,1);star(c,trail.at(-1).x,trail.at(-1).y,11);c.restore();
   }
   for(const l of labels){
    c.save();c.globalAlpha=Math.min(1,3*l.l);
    caption(c,l.text,clamp(l.x,30,w-30),Math.max(103,l.y-53+66*l.l),l.col,22);c.restore();
   }
   if(combo>=2&&t-lastHit<.75)caption(c,combo+'連斬り',w/2,99,'#ffed94',21);
  }
  return {update,idle,draw,down,move,up,cancel};
 };
})();
