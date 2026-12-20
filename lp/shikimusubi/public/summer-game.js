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
  // The trunk and the gill covers pivot separately. Bake the iridescent
  // texture once at high resolution; the fins and caudal spine stay live.
  function portrait(kind,head){
    const cv=document.createElement('canvas');
    cv.width=256;cv.height=208;
    const g=cv.getContext('2d'),p=colors[kind];
    g.translate(128,104);g.scale(5,5);
    g.lineJoin='round';g.lineCap='round';
    const body=new Path2D(head
      ?'M20 0 C20 -8 13 -14 4 -14 Q0 -9 4 0 Q0 9 4 14 C13 14 20 8 20 0Z'
      :'M12 0 Q12 -15 2 -15 C-9 -15 -14 -6 -20 -4 L-20 4 C-14 6 -9 15 2 15 Q12 15 12 0Z');
    g.fillStyle=ink(g,[4,-5,0,0,0,17],[p[0],p[1],p[2],p[3]]);
    g.fill(body);g.save();g.clip(body);
    if(kind===1){
      const red=ink(g,[0,-16,2,14],['#ff902d','#fc3821','#d91618']);
      paint(g,'M5 -15 Q9 -11 6 -7 C3 -5 2 1 7 1 Q5 8 10 7 L18 18 L26 -21Z',red);
      paint(g,'M-20 2 Q-12 -1 -11 -6 C-4 -9 1 -1 -4 4 Q-1 8 4 7 L4 18 L-17 11Z',red);
      circle(g,0,-10,2.6,red);circle(g,-14,-2,1.6,red);
    }
    if(!head){
      for(let i=0;i<8;i++)for(let j=-5;j<=5;j++){
        const u=7-i*3.34,v=j*3.7+(i%2)*1.85;
        g.fillStyle=ink(g,[u-3,v-2,u-1,v+1],['#fff9af66','#e991250b','#8a0b1038']);
        g.beginPath();g.arc(u,v,2.68,2.1,4.18);g.fill();
        g.strokeStyle='#77261250';g.lineWidth=.53;g.stroke();
        g.lineWidth=.41;g.strokeStyle='#fffbd4a4';
        g.beginPath();g.arc(u+.14,v+.42,2.5,2.37,4.15);g.stroke();
      }
      paint(g,'M-9 -8 C-6 -15 5 -14 8 -10 Q4 -11 1 -8 Q-1 -10 -9 -8Z','#fffbd964');
    }else{
      for(const s of [-1,1]){
        g.save();g.scale(1,s);
        paint(g,'M15 4 Q11 12 3 14 Q7 11 6 3 Q9 7 15 4Z','#8f130b36');
        g.lineWidth=.77;g.strokeStyle='#ffefbfaf';
        g.stroke(new Path2D('M7 3 Q8 12 2 14'));
        g.restore();
      }
      oval(g,11,-4,3.4,1.6,'#fffed0ac');
      circle(g,7,-5,1,'#fffee8');
    }
    g.fillStyle=ink(g,[-3,-15,0,15],['#fffac15c','#ffeb9a05','#66112405','#6d172c5c']);
    g.fillRect(-23,-17,48,34);g.restore();
    g.strokeStyle=p[4]+'ab';g.lineWidth=.6;g.stroke(body);
    if(head)for(const s of [-1,1]){
      g.save();g.scale(1,s);
      circle(g,14.1,8.5,3.6,p[3]);circle(g,14.4,8.6,3.1,'#ffdb71');
      circle(g,14.8,8.7,2.65,ink(g,[14,8,0,14,8,3.3],['#383249','#090b20','#574643']));
      circle(g,15.5,8.1,.87,'#fff');circle(g,14.1,10.1,.46,'#ffd68b');
      g.restore();
    }
    return cv;
  }
  const bodies=summer.portraits??=colors.map((_,i)=>[portrait(i,false),portrait(i,true)]);
  const finRays=new Path2D('M0 0Q-3 13 -21 13M0 0Q-6 9 -15 11M0 0Q-6 5 -12 7M0 0Q-6 3 -10 4');
  const sides=[-1,1];
  // Propulsion travels down four articulations. The membrane is bounded
  // by two independent Bezier edges with curved, interpolated fin rays.
  function tail(g,p,beat,bend,drive){
    g.save();g.translate(-13,0);
    g.rotate(.22*drive*Math.sin(beat-.9)-bend*.58);
    const c1=drive*3.6*Math.sin(beat-1.5)+bend*3;
    const c2=drive*8*Math.sin(beat-2.3)+bend*7;
    const tip=drive*12*Math.sin(beat-3.1)+bend*11;
    const silk=ink(g,[0,0,-47,0],[p[3],p[5]+'f4',p[5]+'bf',p[4]+'7d',p[4]+'35']);
    for(const side of sides){
      const flex=side*Math.sin(beat-2.8),lift=1+.19*flex+.08*Math.cos(beat*2);
      const wide=side*lift, endX=-46-3*flex, endY=tip+wide*19;
      g.beginPath();g.moveTo(-2,side*2);
      g.bezierCurveTo(-19,c1+wide*3,-23,c2+wide*28,endX,endY);
      g.bezierCurveTo(-33,endY-wide*3,-40,tip+wide*7,-31,c2+wide*6);
      g.bezierCurveTo(-22,c2+wide*2,-15,c1-wide*3,-4,-side*2);
      g.closePath();g.fillStyle=silk;g.fill();
      g.lineWidth=.52;g.strokeStyle=p[4]+'ec';g.stroke();
      if(preview){g.save();g.clip()}
      g.beginPath();g.moveTo(-6,side*2);g.bezierCurveTo(-21,c1+wide*4,-23,c2+wide*27,endX,endY);
      g.bezierCurveTo(-36,endY,-19,c2+wide*8,-6,side*2);g.fillStyle='#fffbda44';g.fill();
      g.strokeStyle=p[4]+'a4';g.lineWidth=.44;
      g.beginPath();
      for(let j=0;j<(preview?6:3);j++){
        const k=j/(preview?6:3),m=1-k;
        g.moveTo(-7,side*(1.6-2*k));
        g.bezierCurveTo(-19,c1+wide*(2-6*k),-23,c2+wide*(20-17*k),endX+(preview?4:7)+k*12,
          tip*m+c2*k+wide*(17-11*k));
      }
      g.stroke();if(preview)g.restore();
    }
    g.beginPath();g.moveTo(-4,-3);
    g.bezierCurveTo(-16,c1-4,-24,c2-6,-35,tip);
    g.bezierCurveTo(-23,c2-2,-19,c1+5,-4,3);g.fillStyle=silk;g.fill();
    g.strokeStyle=p[4]+'a1';g.stroke();g.restore();
  }
  function drawFish(g,f){
    const {kind,angle,s,beat}=f,p=colors[kind],turn=reduce?0:f.turn||0;
    const drive=reduce?.4:(1+(f.dash||0)*.26);
    const wave=Math.sin(beat), roll=.11*wave+turn*.14;
    const yaw=angle+wave*.08-turn*.16;
    g.save();g.translate(f.x,f.y);g.scale(s,s);
    g.globalAlpha*=Math.min(1,f.age*4);
    g.save();g.translate(3,8);g.rotate(yaw);
    oval(g,0,1,21,14,'#03153461');oval(g,-25,2,19,7,'#03153442');
    g.restore();g.rotate(yaw);
    g.scale(1,1-roll*roll);
    tail(g,p,beat,turn,drive);
    const veil=ink(g,[0,0,-16,13],[p[3],p[5]+'e8',p[4]+'6b']);
    for(const side of sides){
      g.save();g.scale(1,side);
      // Paired ventral fins fold backward on the power stroke.
      g.save();g.translate(-7,7);g.rotate(.27*Math.cos(beat-1)+.14*side*turn);
      paint(g,'M0 0Q-4 12 -17 9Q-11 7 -11 2Q-5 -2 0 0Z',veil);
      g.restore();
      g.translate(7,10);
      const fan=Math.sin(beat+.6*side);
      g.rotate(.26*fan+.25*side*turn);
      g.scale(1,.86+.2*Math.cos(beat+.6*side));
      paint(g,'M0 0 Q-2 14 -22 13 Q-15 12 -14 5 Q-9 -2 0 0Z',veil);
      g.strokeStyle=p[4]+'cc';g.lineWidth=.65;g.stroke(finRays);g.restore();
    }
    g.drawImage(bodies[kind][0],-25.6,-20.8,51.2,41.6);
    g.save();g.rotate(roll*.85);
    paint(g,'M-18 0 C-10 -5 -2 -4 2 0 C-6 3 -12 1 -18 0Z',p[3]+'97');
    paint(g,'M-18 0 Q-6 -6 2 -1 Q-4 -2 -18 0Z',p[0]);g.restore();
    g.save();g.translate(5,0);g.rotate(turn*.24-.135*Math.sin(beat+.7));g.translate(-5,0);
    g.scale(1,1+.019*Math.cos(beat*1.2));
    g.drawImage(bodies[kind][1],-25.6,-20.8,51.2,41.6);
    oval(g,19.6,0,1.47,2.6,p[1]);oval(g,20,0,.56+.29*wave,1.7,p[3]);
    g.restore();
    const sheen=(Math.sin(beat*.46)+1)*.5;
    g.globalAlpha*=.23+.59*sheen;
    oval(g,-4+sheen*6,-7+roll*11,5.4,1.5,'#fffcd9a6');
    circle(g,-10+sheen*4,-7+roll*9,.91,'#fff');circle(g,9,-6+roll*7,1.1,'#fff');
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
    if(!reduce)rings.push({x:px,y:py,size,strength,a:0})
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
      speed:[53,71,94][kind]*random(.8,1.2),seed:random(0,TAU),dash:0,turn:0});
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
      const yawRate=clamp(-5.7,delta*4,5.7);
      f.angle+=yawRate*dt;
      // Drag delayed behind steering keeps the nose leading the body.
      f.turn+=(yawRate/5.7-f.turn)*(1-Math.exp(-dt*9));
      if(!reduce)f.beat+=dt*(5.8+v*.025);
      f.x=clamp(23,f.x+Math.cos(f.angle)*v*dt,w-23);
      f.y=clamp(118,f.y+Math.sin(f.angle)*v*dt,h-85);
      f.dash=Math.max(0,f.dash-2.6*dt);
    }
    if(!reduce&&Math.random()<dt*3){
      const f=fish[Math.floor(Math.random()*fish.length)];
      if(f)ring(f.x+17*Math.cos(f.angle),f.y+17*Math.sin(f.angle),random(13,22),.31);
    }
  }
  function idle(dt){
    if(reduce||preview||ended)return;
    for(const f of fish)f.beat+=dt*(3+.42*Math.sin(f.seed));
  }
  function lift(g,batch){
    const {x:px,y:py,a,group}=batch,u=clamp(0,a/.56,1);
    const up=reduce?0:1-(1-u)**3;
    const height=38*up, scale=1+up*.18,alpha=Math.min(1,(1-u)*2.7);
    g.save();g.globalAlpha*=alpha;
    if(!reduce){
      oval(g,px+6,py+10,R*1.03,R*.78,'#03143052');
      // Water drains back to the same surface as the rim rises.
      for(let j=0;j<6;j++){
        const q=(u*2.25+j*.29)%1,dx=Math.sin(j*2.2)*42;
        const by=py-height+Math.sqrt(R*R-dx*dx)*.71;
        g.beginPath();g.moveTo(px+dx,by);
        g.quadraticCurveTo(px+dx-1,by+6,px+dx-1,by+(1-q)*height*.65);
        g.lineWidth=1.65*(1-q);g.strokeStyle='#cbfff4c0';g.stroke();
        oval(g,px+dx-1,by+height*(.56+q*q),1.65,3,'#dffffb');
      }
      g.save();g.translate(px,py-height);g.scale(scale,scale*(1-.39*up));
      net(g,0,0,1,1,.95);g.restore();
    }
    for(const f of group){
      const k=reduce?0:a*19;
      f.x=px+f.dx*(1-.36*up);f.y=py+f.dy*(1-.52*up)-height;
      f.beat=f.baseBeat+k;f.s=f.baseSize*scale;
      f.angle=f.heading+Math.sin(k)*.34;drawFish(g,f);
    }
    g.restore();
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
        f.dx=f.x-x;f.dy=f.y-y;f.baseBeat=f.beat;f.baseSize=f.s;f.heading=f.angle;
      }
      flashes.push({group:set,x,y,a:0});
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
        if(a.a>(group===flashes?.56:group===drops?.55:group===pops?.86:1))group.splice(i,1);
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
    g.save();g.translate(12,-10+u*4);g.rotate(Math.sin(s*.9)*.076);
    net(g,0,0,1.64,1,.99);g.restore();
    drawFish(g,{kind:0,x:37+u*14,y:-21+Math.cos(s*1.45)*13,s:2.52,angle:-.56+u*.2,turn:Math.cos(s*1.45)*.36,beat:s*3.7+.36*u,age:1});
    drawFish(g,{kind:1,x:-73-u*13,y:-78+u*6,s:1.47,angle:2.73+u*.13,turn:-u*.38,beat:s*3+1,age:1});
    drawFish(g,{kind:2,x:68-u*12,y:82-u*8,s:1.25,angle:2.92+u*.13,turn:Math.sin(s)*.4,beat:s*4,age:1});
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
    if(!reduce)for(const ring of rings)waterRing(g,ring.x,ring.y,ring.size*(.32+.68*ring.a),ring.strength*(1-ring.a));
    if(held)net(g,x,y,1,quality);
    for(const f of fish){
      if(f.kind===2){
        const a=reduce?0:t*2;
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
    for(const batch of flashes)lift(g,batch);
    for(const d of drops){
      g.save();g.globalAlpha=Math.max(0,1-d.a/.55);
      oval(g,d.x,d.y,d.r*.7,d.r,d.color);g.restore();
    }
    for(const a of pops){
      g.save();g.globalAlpha=clamp(0,(.86-a.a)*4,1);
      caption(g,a.msg,a.x,a.y-(reduce?0:a.a*36),21,a.color);g.restore()
    }
    caption(g,'紙の強さ',w/2-75,h-47,13,'#fff8dc');
    g.save();g.lineCap='round';g.lineWidth=8;g.strokeStyle='#00162bc9';
    g.beginPath();g.moveTo(w/2-35,h-47);g.lineTo(w/2+100,h-47);g.stroke();
    g.strokeStyle=quality>.32?'#8cfce9':'#ff8655';g.lineWidth=5;
    if(papers){g.beginPath();g.moveTo(w/2-35,h-47);g.lineTo(w/2-35+135*quality,h-47);g.stroke()}
    g.restore();
  }
  return {down,move,up,cancel,update,draw,idle};
};
