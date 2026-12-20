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
  image.width=image.height=400;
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
  const ink=inks[kind];
  path('M0 31Q10 69 37 90',0,'#811122',6);
  path('M0 31Q10 69 37 90',0,ink[4],3);
  c.translate(0,33);
  // 七つの裂片。左右の長さや鋸歯に微差を持たせる。
  function polar(angle,r){return [r*Math.sin(angle),-r*Math.cos(angle)]}
  const tips=[-1.866,-1.224,-.593,0,.592,1.219,1.894];
  const lengths=[70,105,123,137,126,103,65];
  const valleys=[2,31,39,46,44,38,30,2];
  const silhouette=new Path2D(),veins=new Path2D(),ribs=new Path2D();
  const mix=(p,q,f)=>[p[0]*(1-f)+q[0]*f,p[1]*(1-f)+q[1]*f];
  const lobes=[];
  tips.forEach((a,i)=>{
   const center=polar(a,lengths[i]);
   const edges=[];
   veins.moveTo(0,0);veins.lineTo(...center);
   for(const side of [-1,1]){
    const root=polar(a+side*.311,valleys[i+(side>0?1:0)]);
    const n=i===0||i===6?4:6;
    const points=[root];
    for(let k=0;k<n;k++){
     const f=(k+.51)/n, bulge=Math.sin(f*Math.PI)*(i===0||i===6?7:10);
     const s=mix(root,center,f),b=mix(root,center,f+.34/n);
     const tooth=[s[0]+side*Math.cos(a)*bulge,s[1]+side*Math.sin(a)*bulge];
     const tip=[b[0]+side*Math.cos(a)*(bulge+3.4),b[1]+side*Math.sin(a)*(bulge+3.4)];
     points.push(tip,tooth);
     const from=mix([0,0],center,(valleys[i+(side>0?1:0)]/lengths[i]+(1-valleys[i+(side>0?1:0)]/lengths[i])*f)*.83);
     ribs.moveTo(...from);ribs.lineTo(...tip);
    }
    points.push(center);
    edges.push(points);
   }
   const half=new Path2D();half.moveTo(0,0);
   for(const p of edges[0])half.lineTo(...p);
   lobes.push(half);
   for(const p of edges[0].concat(edges[1].reverse()))silhouette.lineTo(...p);
  });
  silhouette.closePath();
  const gradient=c.createLinearGradient(-66,-115,42,49);
  [0,.22,.57,1].forEach((t,i)=>gradient.addColorStop(t,ink[i]));
  path(silhouette,0,'#531126ab',8);
  path(silhouette,gradient,ink[4],3.8);
  c.save();c.clip(silhouette);
  lobes.forEach(o=>path(o,'#fff3ae29'));
  path(ribs,0,'#fff0ac86',1.1);
  path(veins,0,'#61131155',3.2);
  path(veins,0,ink[4],1.7);
  for(let i=0;i<470;i++){
   const x=noise()*200-100,y=noise()*166-134,r=noise()**4*3.4+.6;
   c.fillStyle=noise()>.33?'#fff7b595':'#7d161432';
   c.fillRect(x,y,r,r*.64);
  }
  c.restore();
  return image;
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
   l.s=.91+.09*Math.cos(l.phase+p*12);
  }
  if(!preview){launch(true);api.score(0);api.status('30秒')}
  function strike(l,dir){
   const {x,y,kind}=l;
   l.hit=true;
   if(kind===3){
    combo=0;blink=.25;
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
   if(!reduce)for(const side of [-1,1])halves.push({...l,dir,side,l:.38});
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
   for(const {l} of intersects)strike(l,Math.atan2(dy,dx));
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
  function sprite(c,k,x,y,r,angle,s=1){
   c.save();c.translate(x,y);
   if(k===2){
    const halo=c.createRadialGradient(0,0,8,0,0,r*1.52);
    halo.addColorStop(0,'#ffce0070');halo.addColorStop(1,'#ff8c0000');
    c.fillStyle=halo;c.fillRect(-r*1.6,-r*1.6,r*3.2,r*3.2);
    for(let i=0;i<3;i++){
     const a=TAU*i/3+(reduce?0:t);
     star(c,Math.cos(a)*r*.89,Math.sin(a)*r*.89,(.18+.065*Math.cos(5*a))*r);
    }
   }
   c.rotate(angle);c.scale(s,1);c.drawImage(atlas[k],-r,-r,r*2,r*2);c.restore();
  }
  function slash(c,curve,size){
   c.lineCap='round';c.lineJoin='round';
   for(const [width,color] of [[13,'#ff752435'],[7,'#ffa81696'],[3.2,'#ffef90'],[1.75,'#fff']]){
    c.strokeStyle=color;c.lineWidth=width*size;c.stroke(curve);
   }
  }
  function hero(c){
   const q=reduce?0:t,y=h*.427,scale=Math.min(1,h/745);
   c.save();c.translate(w/2,y);c.scale(scale,scale);
   sprite(c,1,-100,48+7*Math.sin(q*1.4),55,.6+Math.sin(q)*.25);
   sprite(c,2,100,-48+8*Math.sin(q*1.6),64,.41+Math.cos(q*1.3)*.23);
   sprite(c,0,-3,8+5*Math.sin(q*1.45),116,-.36+Math.sin(q*1.13)*.16);
   const curve=new Path2D('M-169 84Q-2 45 161 -94');
   slash(c,curve,.86);
   const v=(q*.58+.59)%1;
   star(c,-169+333*v,84-78*v-100*v*v,21);
   for(let i=0;i<28;i++){
    const x=(i*79%310)-155;
    const dy=(i*37%76)-38;
    star(c,x,10-x*.55-.00093*x*x+dy,2.5+Math.cos(i+q*2.2)*2.4);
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
   for(const l of leaves)if(!l.hit)sprite(c,l.kind,l.x,l.y,l.r,l.a,l.s);
   for(const l of halves){
    c.save();const age=.38-l.l;
    c.globalAlpha=l.l/.38;c.translate(l.x,l.y-92*age+470*age*age);c.rotate(l.dir);
    c.translate(0,l.side*128*age);c.rotate(l.side*age*2.64);
    c.beginPath();c.rect(-54,0,108,l.side*54);c.clip();
    c.rotate(l.a-l.dir);c.scale(l.s,1);
    c.drawImage(atlas[l.kind],-l.r,-l.r,l.r*2,l.r*2);c.restore();
   }
   for(const g of glints){
    c.save();c.translate(g.x,g.y);c.rotate(g.l*9);c.fillStyle=g.col;
    c.globalAlpha=Math.min(1,g.l*4);c.fillRect(0,0,g.r,g.r*1.8);c.restore();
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
  return {update,draw,down,move,up,cancel};
 };
})();
