'use strict';
window.Festival.summer = function summer(api){
  const {w,h,preview,reduce}=api, TAU=Math.PI*2, R=51;
  const random=(a,b)=>a+(b-a)*Math.random(),clamp=(a,x,b)=>Math.max(a,Math.min(b,x));
  const fish=[],rings=[],drops=[],flashes=[],pops=[];
  let t=0,remaining=40,papers=3,quality=1,total=0,caught=0,best=0,held=false,x=0,y=0;
  let firstTry=true;
  let updated='',endTime=0,ended=false,nextGold=6,birth=0;
  // Hand-painted dorsal view. Cache the small overlapping scales and enamel eyes,
  // while the living fins, twin tails and highlights follow each fish's beat.
  const colors=[
    ['#fff4ae','#ff8c28','#ef3216','#ad0817','#ffd585','#ff6032'],
    ['#fffef5','#fff4d4','#ffd8a4','#d96348','#fffbcc','#fff0db'],
    ['#ffffd0','#fff666','#f6b105','#bc5108','#ffffaa','#ffbf19']
  ];
  const circle=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
  const oval=(g,x,y,rx,ry,c)=>{
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()
  };
  const brush=new Map();
  const paint=(g,d,c)=>{
    if(!brush.has(d))brush.set(d,new Path2D(d));
    g.fillStyle=c;g.fill(brush.get(d))
  };
  function ink(g,coords,stops){
    const q=coords.length===4?g.createLinearGradient(...coords):g.createRadialGradient(...coords);
    stops.forEach((c,i)=>q.addColorStop(i/(stops.length-1),c));
    return q;
  }
  function portrait(kind){
    const cv=document.createElement('canvas');
    cv.width=256;cv.height=208;
    const g=cv.getContext('2d'), p=colors[kind];
    g.translate(128,104);g.scale(5,5);
    g.lineJoin='round';g.lineCap='round';
    const body=new Path2D('M20 0 C20 -9 12 -15 2 -15 C-9 -15 -13 -6 -22 -3 L-22 3 C-11 7 -10 15 2 15 C12 15 20 9 20 0Z');
    g.fillStyle=ink(g,[7,-5,0,3,0,19],[p[0],p[1],p[2],p[3]]);
    g.fill(body);
    g.save();g.clip(body);
    if(kind===1){
      const red=ink(g,[0,-16,2,14],['#ff902d','#fc3821','#d91618']);
      paint(g,'M5 -15 Q9 -11 6 -7 C3 -5 2 1 7 1 Q5 8 10 7 L18 18 L26 -21Z',red);
      paint(g,'M-20 2 Q-12 -1 -11 -6 C-4 -9 1 -1 -4 4 Q-1 8 4 7 L4 18 L-17 11Z',red);
      circle(g,0,-10,2.6,red);circle(g,-14,-2,1.6,red);
    }
    for(let i=0;i<6;i++)for(let j=-4;j<=4;j++){
      const u=5-i*4,v=j*4+(i%2)*2;
      g.lineWidth=.68;g.strokeStyle='rgba(131,35,1,.20)';
      g.beginPath();g.arc(u,v,2.7,2.12,4.16);g.stroke();
      g.lineWidth=.72;g.strokeStyle='rgba(255,255,215,.43)';
      g.beginPath();g.arc(u+.45,v+.7,2.5,2.42,4.18);g.stroke();
    }
    for(const s of [-1,1]){
      g.save();g.scale(1,s);
      paint(g,'M15 4 Q11 12 3 14 Q8 11 6 3 Q9 7 15 4Z','#8f130b1f');
      g.lineWidth=.7;g.strokeStyle='#ffefbfaf';
      g.stroke(new Path2D('M7 3 Q8 12 2 14'));
      g.restore();
    }
    paint(g,'M-19 0 C-10 -4 -1 -2 1 0 C-5 3 -12 1 -19 0Z',p[3]+'93');
    paint(g,'M-19 0 Q-6 -6 2 -1 Q-4 -2 -19 0Z',p[0]);
    paint(g,'M-9 -8 C-6 -15 5 -14 8 -10 Q4 -11 1 -8 Q-1 -10 -9 -8Z','#fffbd980');
    oval(g,11,-4,3.4,1.6,'#fffed093');
    circle(g,7,-5,1,'#fffee8');
    g.restore();
    g.strokeStyle=p[4]+'ae';g.lineWidth=.7;g.stroke(body);
    for(const s of [-1,1]){
      g.save();g.scale(1,s);
      circle(g,14.1,8.5,3.4,p[3]);circle(g,14.4,8.6,2.9,'#ffdb71');
      circle(g,14.8,8.7,2.3,'#171327');circle(g,15.5,8.1,.81,'#fff');
      g.restore();
    }
    oval(g,19.6,0,1.45,2.6,p[1]);oval(g,20,0,.64,1.7,p[3]);
    return cv;
  }
  const bodies=summer.portraits??=colors.map((_,i)=>portrait(i));
  const finRays=new Path2D('M0 0Q-3 13 -21 13M0 0Q-6 9 -15 11M0 0Q-6 5 -12 7');
  function drawFish(g,f){
    const {kind,angle,s,beat}=f,p=colors[kind],wave=Math.sin(beat);
    g.save();g.translate(f.x,f.y);
    g.scale(s,s);
    g.globalAlpha*=Math.min(1,f.age*4);
    g.save();g.translate(3,8);g.rotate(angle);
    oval(g,0,1,20,14,'#03153460');oval(g,-22,0,17,7,'#0315344a');
    g.restore();g.rotate(angle);
    g.save();
    g.translate(-16,0);g.rotate(wave*.33);
    const fin=ink(g,[1,0,-42,0],[p[3],p[5]+'ec',p[4]+'87']);
    for (const side of [-1,1]){
      g.save();g.scale(1,side);
      const q=side*Math.cos(beat-.65)*7;
      g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-18,2,-18,24+q,-42,19+q);
      g.bezierCurveTo(-26,17+q,-36,3+q,-14,1+q*.3);
      g.quadraticCurveTo(-6,0,-2,-3);g.closePath();
      g.fillStyle=fin;g.fill();g.strokeStyle=p[4]+'db';g.lineWidth=.62;g.stroke();
      g.strokeStyle=p[4]+'9b';g.lineWidth=.55;
      for(let j=0;j<3;j++){
        g.beginPath();g.moveTo(-3,0);
        g.bezierCurveTo(-19,3,-20,19+q-j*6,-36+j*4,18+q-j*6);g.stroke();
      }
      g.restore();
    }
    g.rotate(-wave*.24);
    paint(g,'M0 -2 C-12 1 -21 -8 -33 0 Q-24 -1 -19 2 Q-11 5 0 2Z',p[5]+'c9');
    g.restore();
    for(const side of [-1,1]){
      g.save();g.scale(1,side);g.translate(8,10);
      g.rotate(.35*side*Math.sin(beat+.5));
      paint(g,'M0 0 Q-2 14 -22 13 Q-15 12 -14 5 Q-9 -2 0 0Z',ink(g,[0,0,-16,13],[p[2],p[4]+'a3']));
      g.strokeStyle=p[4]+'be';g.lineWidth=.74;
      g.stroke(finRays);
      g.restore();
    }
    g.drawImage(bodies[kind],-25.6,-20.8,51.2,41.6);
    g.restore();
  }

  // Light washi screen with a lacquer rim and binding. It goes underneath the fish.
  function makePoi(){
    const cv=document.createElement('canvas');
    cv.width=372;cv.height=726;
    const g=cv.getContext('2d');
    g.scale(3,3);g.translate(62,62);
    g.lineCap='round';g.lineJoin='round';
    g.fillStyle=ink(g,[-7,0,7,0],['#9b2511','#ff7937','#ffbc6a','#ed3d21','#760e04']);
    g.beginPath();g.roundRect(-7,50,14,preview?46:123,7);g.fill();
    for(let i=0;i<(preview?4:10);i++)oval(g,0,66+i*9,7.15,.9,'#fff098d9');
    for(let i=0;i<4;i++)oval(g,0,53+i*2,8,1.3,i%2?'#f4b542':'#fff18c');
    circle(g,0,0,R,ink(g,[-22,-22,0,0,0,55],['#fffedf65','#fff4cc5c','#ffeaca96']));
    for(let j=0;j<350;j++){
      const a=j*2.4,r=Math.sqrt(j/350)*(R-3);
      const px=Math.sin(a)*r,py=Math.cos(a)*r;
      g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.sin(j*9)*2,py+Math.cos(j)*2);
      g.lineWidth=.48;g.strokeStyle='#fffbe29c';g.stroke();
    }
    g.beginPath();g.arc(0,0,R,0,TAU);
    g.strokeStyle='#831915';g.lineWidth=7;g.stroke();
    g.strokeStyle=ink(g,[-36,-40,34,38],['#fff7ae','#ff842d','#ff3425','#d80c1b','#ff9649']);
    g.lineWidth=5;g.stroke();
    g.beginPath();g.arc(0,0,R+1,0,TAU);g.strokeStyle='#fff19e';g.lineWidth=1;g.stroke();
    return cv;
  }
  const poi=makePoi();
  function net(g,px,py,scale,health,alpha=1){
    g.save();g.translate(px,py);g.rotate(-.57);g.scale(scale,scale);
    g.globalAlpha*=alpha;g.drawImage(poi,-62,-62,124,242);
    if(health<1){
      g.rotate(.57);g.beginPath();g.arc(0,0,R-4,-Math.PI/2,TAU*health-Math.PI/2);
      g.strokeStyle=health>.32?'#b9ffe9':'#ff7041';g.lineWidth=3.4;g.stroke();
      if(health<.32){
        g.strokeStyle='#793617b3';g.lineWidth=1.4;
        g.stroke(new Path2D('M-31 -35l8 12 7 -3 6 13M37 29l-9 -7 2 -5 -9 -7'));
      }
    }
    g.restore();
  }
  function ring(px,py,size=40,strength=.7){
    rings.push({x:px,y:py,size,strength,a:0})
  }
  function splash(px,py,color){
    ring(px,py,89);ring(px,py,57,.55);
    if(reduce)return;
    for(let i=0;i<14;i++){
      const a=TAU*i/14,v=random(85,230);
      drops.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v-58,a:0,r:random(1.5,4),color:i%4?'#cfffff':color});
    }
  }
  function popup(msg,color){
    let py=y<182?y+82:y-49;
    const px=clamp(90,x,w-90);
    for(const prior of pops){
      if(Math.abs(prior.x-px)<140&&Math.abs(prior.y-py)<28)py+=py<h-129?31:-31;
    }
    pops.push({msg,color,x:px,y:py,a:0});
  }
  function hud(){
    const next=Math.ceil(remaining)+'秒 ・ ポイ'+papers+'枚';
    if(next!==updated){updated=next;api.status(next)}
  }
  function wear(n){
    quality=Math.max(0,quality-n);
    if(quality>0)return false;
    quality=1;papers--;held=false;
    if(!papers)endTime=t+.75;
    api.vibrate(32);api.tone(42,.23,.038,'triangle');
    popup('ポイが破れた','#ffb887');splash(x,y,'#ffd47a');hud();
    return true;
  }
  function spawn(kind,initial=false){
    const px=initial?random(42,w-42):Math.random()<.5?26:w-26;
    const a=(px<w/2?0:Math.PI)+random(-.85,.85);
    fish.push({x:px,y:random(134,h-105),angle:a,beat:random(0,TAU),kind,
      s:random(.82,1.03)*(kind===2?.9:1),age:initial?2:0,
      speed:[53,71,94][kind]*random(.8,1.2),seed:random(0,TAU),dash:0});
  }
  if(!preview){
    for(let i=0;i<10;i++){
      spawn(i%3===0?1:0,true);
      const f=fish[i];
      f.x=w*(i%2?.73:.27)+random(-30,30);
      f.y=h*.31+Math.floor(i/2)*(h*.69-96)/4+random(-14,14);
    }
    api.score(0);hud()
  }
  function swim(dt){
    if(nextGold<=t){
      if(!fish.some(f=>f.kind===2))spawn(2);
      nextGold=t+random(6,9);
    }
    if(fish.length<10&&t>=birth){spawn(Math.random()<.33?1:0);birth=t+.26}
    for(const f of fish){
      f.age+=dt;
      const fatigue=1+t*.014+(f.kind===2?.3:0);
      const v=f.speed*fatigue*(1+.22*Math.sin(t*3+f.seed)+f.dash);
      const a=f.angle;
      let vx=Math.cos(a),vy=Math.sin(a);
      const bump=(n,lo,hi)=>Math.max(0,lo-n)-Math.max(0,n-hi);
      vx+=bump(f.x,67,w-67)*.068;
      vy+=bump(f.y,168,h-128)*.068;
      for(const other of fish){
        if(other===f)continue;
        const dx=f.x-other.x,dy=f.y-other.y,d=Math.hypot(dx,dy);
        if(d<42&&d>0){vx+=dx*(42-d)*.0024;vy+=dy*(42-d)*.0024}
      }
      const dir=Math.atan2(vy,vx)+.42*Math.sin(t*2.4+f.seed);
      const delta=Math.atan2(Math.sin(dir-a),Math.cos(dir-a));
      f.angle+=clamp(-5.7,delta*4,5.7)*dt;
      f.beat+=dt*(5.8+v*.025);
      f.x=clamp(23,f.x+Math.cos(f.angle)*v*dt,w-23);
      f.y=clamp(118,f.y+Math.sin(f.angle)*v*dt,h-85);
      f.dash=Math.max(0,f.dash-2.6*dt);
    }
    if(!reduce&&Math.random()<dt*3){
      const f=fish[Math.floor(Math.random()*fish.length)];
      if(f)ring(f.x+17*Math.cos(f.angle),f.y+17*Math.sin(f.angle),random(13,22),.31);
    }
  }
  function down(px,py){
    if(ended||endTime||held)return;
    x=px;y=py;held=true;ring(x,y,69,.46);
    api.tone(71,.08,.018);
  }
  function move(px,py){
    if(!held)return;
    if(!reduce&&Math.hypot(px-x,py-y)>9&&rings.length<16)ring(x,y,35,.19);
    x=px;y=py;
  }
  function up(px,py){
    if(!held||endTime||ended)return;
    move(px,py);held=false;
    const first=firstTry;firstTry=false;
    const set=fish.filter(f=>Math.hypot(f.x-x,f.y-y)<=R);
    const points=set.reduce((sum,f)=>sum+[10,20,50][f.kind],0)*set.length;
    if(set.length){
      caught+=set.length;best=Math.max(best,set.length);total+=points;api.score(total);
      for(const f of set){
        fish.splice(fish.indexOf(f),1);
        flashes.push({...f,a:0});
      }
      const gold=set.some(f=>f.kind===2);
      splash(x,y,gold?'#ffd75e':'#9dfff8');
      popup((set.length>1?set.length+'匹まとめて  ':gold?'金の魚  ':'')+'+'+points,gold||set.length>1?'#ffdf70':'#fff8e3');
      api.vibrate(10);api.tone(76,.18,.05);api.tone(gold?91:83,.26,.04,'sine',.065);
      if(set.length>1)api.tone(88,.33,.04,'sine',.135);
      wear(.06);if(birth<=t)birth=t+.47
    }else if(first&&t<1){
      quality=1;popup('魚の上で離そう','#d9ffff');return;
    }else if(!wear(.34)){
      splash(x,y,'#c5edff');popup('空振り','#ffd4c2');api.tone(53,.14,.035);
    }
    for(const f of fish)if(Math.hypot(f.x-x,f.y-y)<110)f.dash=.83;
  }
  function cancel(){held=false}
  function update(dt){
    if(ended)return;
    t+=dt;
    if(preview)return;
    if(!endTime){
      remaining=Math.max(0,40-t);hud();
      if(!remaining){endTime=t+.44;held=false}
      else{
        swim(dt);
        if(held)wear(dt*.21)
      }
    }else if(t>=endTime){
      ended=true;api.end(total,caught+'匹すくった　'+(best>1?'一度に最大'+best+'匹':papers?'時間切れ':'ポイ切れ'));return;
    }
    for(const group of [flashes,pops,rings,drops]){
      for(let i=group.length-1;i>=0;i--){
        const a=group[i];a.a+=dt;
        if(a.vx!==undefined){a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=440*dt}
        if(a.a>(group===flashes?.39:group===drops?.55:group===pops?.86:1))group.splice(i,1);
      }
    }
  }
  function waterRing(g,px,py,r,alpha){
    g.save();g.translate(px,py);
    g.globalAlpha*=alpha;
    g.beginPath();g.ellipse(0,0,r,r*.86,0,0,TAU);
    g.strokeStyle='#baf5ff';g.lineWidth=1.1;g.stroke();
    g.beginPath();g.ellipse(0,0,r+4,r*.86+3,0,1.6,3.2);
    g.strokeStyle='#ffefd8';g.lineWidth=1.7;g.stroke();
    g.restore()
  }
  function cover(g){
    const s=reduce?0:t, scale=Math.min(1,h/746),u=Math.sin(s*1.45);
    g.save();g.translate(w*.5,h*.435);g.scale(scale,scale);
    for(let j=0;j<3;j++){
      const phase=(s*.4+j/3)%1;
      waterRing(g,10,-13,67+94*phase,.48*(1-phase))
    }
    for(let j=0;j<11;j++){
      const a=j*2.4+s*.028,r=100+17*Math.sin(4*j+s),px=Math.cos(a)*r*1.15,py=Math.sin(a)*r*.93;
      g.save();g.translate(px,py);const k=.76+Math.sin(s*2+j)*.33;g.scale(k,k);
      if(j%3===2)paint(g,'M0 -8Q1 -1 6 0Q1 1 0 8Q-1 1 -6 0Q-1 -1 0 -8Z','#fffad7');
      else{
        g.beginPath();g.arc(0,0,2+j%4,0,TAU);g.strokeStyle='#b7fbffab';g.lineWidth=.9;g.stroke();
        circle(g,-1,-1,.92,'#fff');
      }
      g.restore();
    }
    net(g,12,-10+u*3,1.64,1,.99);
    drawFish(g,{kind:0,x:38+u*9,y:-23+Math.cos(s)*8,s:2.53,angle:-.6+u*.13,beat:s*3.5,age:1});
    drawFish(g,{kind:1,x:-62-u*9,y:-65+u*6,s:1.55,angle:2.58+u*.14,beat:s*3+1,age:1});
    drawFish(g,{kind:2,x:54-u*6,y:82-u*7,s:1.28,angle:2.81+u*.15,beat:s*4,age:1});
    g.restore();
  }
  function caption(g,txt,cx,cy,size,color){
    g.textAlign='center';g.textBaseline='middle';
    g.font='bold '+size+'px system-ui,sans-serif';
    g.lineWidth=4;g.lineJoin='round';g.strokeStyle='#071534bb';g.strokeText(txt,cx,cy);
    g.fillStyle=color;g.fillText(txt,cx,cy);
  }
  function draw(g){
    if(preview){cover(g);return}
    for(const ring of rings)waterRing(g,ring.x,ring.y,ring.size*(.32+.68*ring.a),ring.strength*(1-ring.a));
    if(held)net(g,x,y,1,quality);
    for(const f of fish){
      if(f.kind===2){
        const a=t*2;
        for(let j=0;j<3;j++){
          g.save();g.translate(f.x+Math.sin(a+j*2.1)*28,f.y+Math.cos(a+j*2.1)*28);
          paint(g,'M0 -6Q1 -1 5 0Q1 1 0 6Q-1 1 -5 0Q-1 -1 0 -6Z','#fffcb6');g.restore()
        }
      }
      drawFish(g,f);
      if(held&&Math.hypot(f.x-x,f.y-y)<=R){
        g.beginPath();g.arc(f.x,f.y,21*f.s,0,TAU);g.strokeStyle='#fffbb6';g.lineWidth=1.7;g.stroke();
      }
    }
    for(const f of flashes){
      g.save();g.globalAlpha=1-f.a/.39;
      g.translate(0,reduce?0:-f.a*100);drawFish(g,f);g.restore();
    }
    for(const d of drops){
      g.save();g.globalAlpha=1-d.a/.55;
      oval(g,d.x,d.y,d.r*.7,d.r,d.color);g.restore();
    }
    for(const a of pops){
      g.save();g.globalAlpha=Math.min(1,(.86-a.a)*4);
      caption(g,a.msg,a.x,a.y-(reduce?0:a.a*36),21,a.color);g.restore()
    }
    caption(g,'紙の強さ',w/2-75,h-47,13,'#fff8dc');
    g.save();g.lineCap='round';g.lineWidth=8;g.strokeStyle='#00162bc9';
    g.beginPath();g.moveTo(w/2-35,h-47);g.lineTo(w/2+100,h-47);g.stroke();
    g.strokeStyle=quality>.32?'#8cfce9':'#ff8655';g.lineWidth=5;
    if(papers){g.beginPath();g.moveTo(w/2-35,h-47);g.lineTo(w/2-35+135*quality,h-47);g.stroke()}
    g.restore();
  }
  return {down,move,up,cancel,update,draw};
};
