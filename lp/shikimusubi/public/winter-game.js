// 雪玉まとあて　雪うさぎと三つの雪道
window.Festival.winter = function(api) {
  const {w,h,preview,reduce}=api, mid=w/2, TAU=Math.PI*2, launch=h*.808;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const paint=(c,d,f,s,line=1)=>{
    const p=new Path2D(d);
    if(f){c.fillStyle=f;c.fill(p)}
    if(s){c.strokeStyle=s;c.lineWidth=line;c.stroke(p)}
  };
  function oval(c,x,y,a,b,f,s,line=1,angle=0){
    c.beginPath();c.ellipse(x,y,a,b,angle,0,TAU);
    if(f){c.fillStyle=f;c.fill()}
    if(s){c.lineWidth=line;c.strokeStyle=s;c.stroke()}
  }
  function gradient(g,stops){stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));return g}
  function sparkle(c,x,y,r,color){
    c.save();c.translate(x,y);c.scale(r,r);
    paint(c,'M0 -1Q.08 -.1 .77 0Q.1 .09 0 1Q-.09 .1 -.77 0Q-.1 -.09 0 -1',color);
    c.restore();
  }
  // Render the illustrated targets once. All three share a snow body, but distinct knitwear.
  function portrait(k){
    const a=document.createElement('canvas');a.width=500;a.height=544;
    const c=a.getContext('2d');c.scale(3.4,3.4);c.translate(73,90);
    c.lineCap=c.lineJoin='round';
    const [shade,base,lit,trim]=[
      ['#8f1741','#ec3546','#ff7963','#fff2cd'],
      ['#291c75','#6e50c9','#b39bff','#caffff'],
      ['#b14b16','#f99918','#ffdc5a','#fff8c2']
    ][k];
    const line='#64789d', ink='#34243f';
    const knit=gradient(c.createLinearGradient(-35,0,33,9),[shade,base,lit,base,shade]);
    const snow=(x,y,r)=>gradient(c.createRadialGradient(x-9,y-12,1,x-2,y-4,r),['#fffef5','#fffefa','#ebf7ff','#b2d9fa','#7294d9']);
    const d=(s,f,o,l)=>paint(c,s,f,o,l);
    // Twig hands
    d('M-21 26Q-40 24 -55 7M-48 14L-47 4M-51 11L-60 11M24 25Q44 14 50 -3M46 6L43 -5M47 5L58 0',null,'#513653',4.3);
    d('M-29 24L-54 6M34 18L51 -3',null,'#b97755',1.8);
    oval(c,0,25,36,31,snow(1,24,39),line,1.2);
    oval(c,0,-10,32,30,snow(1,-10,37),line,1.3);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      oval(c,19,-3,8,5,'#ff9e9a99');
      d('M15 -2l1 -2M19 -2l1 -2M23 -2l1 -2',null,'#e87c7d',1);
      oval(c,12,-9,3.65,4.7,ink);
      oval(c,11,-11,1.5,1.45,'#fff');
      oval(c,13,-7,.8,.7,'#b4b8fb');
      c.restore();
    }
    d('M-6 3Q0 10 6 3',null,ink,2);
    d('M-3 -1Q-6 -7 1 -7L10 -4Q11 -3 8 -2L0 0Q-2 0 -3 -1','#ff8b24','#c15540',1);
    d('M-2 -5L3 -5',null,'#ffe191',1.35);
    // Knit cap, rabbit ears on the bonus target
    if(k===2){
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        oval(c,13,-50,9.6,32,snow(14,-54,37),line,1.2,.21);
        oval(c,14,-55,5.5,22,'#ff9b99',null,0,.21);
        c.restore();
      }
    }else{
      d('M-31 -18Q-38 -50 -12 -55Q18 -65 32 -32L31 -19Z',knit,shade,1.4);
      d('M-27 -34Q-2 -44 28 -35M-26 -39Q-4 -48 26 -40',null,trim,1.3);
      for(let x=-24;x<=24;x+=8){
        const y=-35+x*x*.009;
        d('M'+x+' '+y+'l3 4 -3 4 -3 -4Z',trim);
      }
      for(let i=0;i<11;i++) oval(c,-10+Math.cos(i*.57)*8,-57+Math.sin(i*.57)*8,4.1,4.1,'#daeaf8');
      oval(c,-10,-57,11,11,snow(-10,-54,19));
    }
    d('M-32 -14C-42 -17 -38 -30 -26 -31Q0 -37 28 -32C39 -30 40 -17 32 -15Q2 -24 -32 -14',knit,shade,1.3);
    d('M-34 -25Q-10 -37 29 -30',null,'#ffffff89',1.8);
    for(let x=-30;x<=30;x+=5){
      const y=-30+x*x*.005;
      d('M'+x+' '+y+'l1 8',null,'#ffffff45',1.7);
    }
    // A gold plum blossom clasp
    for(let i=0;i<5;i++)oval(c,21+4*Math.cos(TAU*i/5),-26+4*Math.sin(TAU*i/5),3.4,3.4,trim);
    oval(c,21,-26,2.3,2.3,'#e97b2e');
    d('M-17 14Q-20 33 -38 39L-30 49Q-11 45 -6 18Z',knit,shade,1.2);
    d('M-31 36L-23 45M-28 34L-19 43',null,trim,1.5);
    d('M-28 9Q-4 17 27 8Q34 10 31 18Q28 25 5 24Q-17 25 -29 19Q-35 15 -28 9',knit,shade,1.4);
    d('M-29 12Q-3 21 28 11',null,'#ffffff8a',1.7);
    d('M-24 18Q-3 25 26 17',null,trim,1.3);
    for(let y of [32,44]){
      oval(c,2,y,3.2,3.1,ink);
      oval(c,1,y-1,1,1,'white');
    }
    // Rim of reflected light
    d('M20 46Q30 40 32 30M-28 -9L-27 -3',null,'#ffffffcb',2);
    return a;
  }
  const sprites=[0,1,2].map(portrait);
  let t=0,score=0,streak=0,hits=0,best=0,last=40,drag=null,shot=null,over=false;
  const duration=40, snow=[],effects=[],labels=[];
  const rows=[.42,.54,.66].map((r,i)=>({
    x:[88,222,130][i],y:r*h,u:Math.min(1,h/765)*[.60,.74,.87][i],dir:i===1?-1:1,
    respawn:0,kind:[2,1,0][i],i
  }));
  for(let i=0;i<50;i++) snow.push({x:Math.random()*w,y:Math.random()*h,r:.55+Math.random()*1.95});
  if(!preview){api.score(0);api.status('40秒')}
  function actor(c,x,y,u,k,angle){
    c.save();c.translate(x,y);c.scale(u,u);
    if(k===2){
      const g=gradient(c.createRadialGradient(0,0,0,0,0,84),['#fffab3ed','#ffec7490','#ffcc4e00']);
      oval(c,0,0,84,84,g);
      for(let i=0;i<4;i++)sparkle(c,(i%2?1:-1)*(44+6*(i>>1)),i>1?17:-44,7+3*Math.cos(5*t+i),'#fffdb4');
    }
    oval(c,2,50,49,8,'#29487834');
    oval(c,0,51,35,6,'#203e7355');
    c.translate(0,47);c.rotate(angle);c.translate(0,-47);
    c.drawImage(sprites[k],-73,-90,500/3.4,544/3.4);
    c.restore();
  }
  function flurry(x,y,hit,gold=false){
    const n=reduce?5:hit?26:13;
    for(let i=0;i<n;i++){
      const vx=Math.random()*2-1;
      effects.push({x,y,dx:vx*(hit?170:90),dy:-(.35+Math.random())*(hit?160:92),
        r:2+Math.random()*5,life:0,ttl:.32+Math.random()*.29,star:hit&&i%3===1,gold});
    }
  }
  function impact(b){
    const row=rows.find(r=>!r.respawn&&Math.hypot((b.x-r.x)/(45*r.u+8),(b.y-r.y)/(51*r.u+9))<1);
    if(row){
      hits++;streak++;best=Math.max(best,streak);
      const gold=row.kind===2,add=(10+2*Math.min(streak-1,10))*(gold?3:1);
      score+=add;api.score(score);
      row.respawn=1.4-Math.min(t/75,.51);flurry(row.x,row.y,true,gold);
      labels.push({x:row.x,y:row.y-25,time:0,label:'+'+add,sub:streak>1?streak+' 連続':gold?'金うさぎ':'',gold});
      const p=72+Math.min(12,streak);
      api.tone(p,.13,.05);api.tone(p+7,.21,.04,'sine',.065);
      if(gold)api.tone(p+12,.36,.05,'sine',.13);
      api.vibrate(15);
    }else{
      streak=0;flurry(b.x,b.y,false);api.tone(47,.12,.04,'triangle');
    }
  }
  function update(dt){
    if(over)return;
    if(preview&&reduce)return;
    t+=dt;
    if(preview)return;
    const left=Math.max(0,Math.ceil(duration-t));
    if(last!==left){
      last=left;api.status(left+'秒');
      if(left<=5&&left)api.tone(76,.09,.04);
    }
    for(const r of rows){
      if(r.respawn){
        const old=r.respawn;r.respawn=Math.max(0,old-dt);
        if(r.respawn<=.28&&old>.28){
          r.x=60+Math.random()*(w-120);r.kind=Math.random()<.17?2:r.i%2;
          r.dir=r.x<mid?1:-1;
        }
        continue;
      }
      const speed=(37+1.55*t+10*(2-r.i))*(r.kind===2?1.18:1)*(1+.18*Math.sin(t*4+r.i*2));
      r.x+=r.dir*speed*dt;
      if(r.x>w-46||r.x<46){r.dir*=-1;r.x=clamp(r.x,46,w-46)}
    }
    if(shot){
      shot.time+=dt;
      if(shot.time>=shot.ttl){impact(shot);shot=null}
    }
    for(let i=effects.length-1;i>=0;i--){
      const f=effects[i];
      f.x+=f.dx*dt;f.y+=f.dy*dt;f.dy+=545*dt;f.life+=dt;
      if(f.life>f.ttl)effects.splice(i,1);
    }
    for(let i=labels.length-1;i>=0;i--){
      const v=labels[i];v.time+=dt;if(v.time>.9)labels.splice(i,1);
    }
    if(!left&&!shot){
      drag=null;over=true;
      api.end(score,hits+'回命中　最高'+best+'連続');
    }
  }
  function aim(x,y){
    const dx=x-drag.x,dy=y-drag.y;
    // The same motion works from anywhere in the foreground, for either hand.
    const pull=drag.y>h*.715;
    const power=clamp(dy/(h*.137),0,1);
    const tx=clamp(pull?mid-dx*2.18:x,19,w-19);
    const ty=clamp(pull?h*(.683-.285*power):y,.365*h,.704*h);
    const row=rows.find(r=>Math.abs(ty-r.y)<h*.04);
    const depth=(.71-ty/h)/.34;
    return {x:tx,y:row?row.y:ty,time:0,ttl:.31+.24*depth,amp:(.112+.02*depth)*h,
      x0:mid+(pull?clamp(dx,-80,80)*.56:0),y0:launch+(pull?power*.068*h:0)};
  }
  function down(x,y){
    if(over||shot||t>=duration)return;
    drag={x,y};drag.b=aim(x,y);
  }
  function move(x,y){if(drag)drag.b=aim(x,y)}
  function up(x,y){
    if(!drag)return;
    if(t<duration){shot=aim(x,y);api.tone(55,.13,.045,'triangle');api.tone(63,.12,.03,'triangle',.04)}
    drag=null;
  }
  function ball(c,x,y,r){
    const col=gradient(c.createRadialGradient(x-r*.28,y-r*.44,1,x,y,r),['#fffef6','#fff','#c8eaff','#86abe6']);
    oval(c,x,y,r,r,col,'#4b74a6',1.2);
    oval(c,x-r*.26,y-r*.37,.53*r,.32*r,'#ffffffa3',null,1,-.48);
    for(let i=1;i<12;i++)oval(c,x+Math.sin(i*3.4)*r*.75,y+Math.cos(i*3.4)*r*.69,.06*r,.05*r,i%3?'#fff':'#89afdf');
  }
  const point=(b,p)=>[b.x0+(b.x-b.x0)*p,b.y0+(b.y-b.y0)*p-4*b.amp*p*(1-p)];
  function draw(c){
    c.lineCap=c.lineJoin='round';
    if(preview){
      const u=Math.min(h/590,1.42),sides=Math.min(1.12,u);
      for(const [dx,dy,s,k,a] of [[-84,-22,.68,1,-.15],[84,-18,.67,2,.17],[0,0,1.26,0,-.02]]){
        actor(c,mid+dx*sides,h*.433+dy*u,(k?sides:u)*s,k,a+Math.sin(t*2.7+k)*.053);
      }
      for(let i=0;i<8;i++){
        const phase=i*3.7;
        sparkle(c,mid+Math.sin(phase)*111*sides,h*.433+Math.cos(phase)*68*u,5+3*Math.sin(phase+t*3),'#fff7c9');
      }
    }else{
      for(const r of rows){
        if(r.respawn>.28)continue;
        const n=r.respawn?1-r.respawn/.28:1;
        // The snow plume indicates the travel direction even just after a rebound.
        if(!reduce&&!r.respawn){
          c.save();c.translate(r.x,r.y+49*r.u);c.scale(-r.u*r.dir,r.u);
          for(let j=0;j<9;j++){
            const p=(t*1.55+j*.137)%1;
            c.globalAlpha=.83*(1-p);
            const x=18+p*58,y=-(j%3+1)*6*Math.sin(p*Math.PI);
            oval(c,x,y,5-p*4,4-p*3,'#fff','#ace4ff',.7);
          }
          c.restore();
        }
        actor(c,r.x,r.y+(1-n)*30,r.u*n,r.kind,reduce?0:.065*Math.sin(t*5.6+r.i));
      }
      if(!shot){
        const b=drag?.b;
        const x=b?b.x0:mid,y=b?b.y0:launch;
        oval(c,x,y+24,33,6,'#294d884a');
        if(b){
          c.save();
          c.beginPath();c.moveTo(b.x0,b.y0);
          c.quadraticCurveTo((b.x0+b.x)/2,(b.y0+b.y)/2-2*b.amp,b.x,b.y);
          c.strokeStyle='#21468299';c.lineWidth=3;c.setLineDash([1,8]);c.stroke();
          c.restore();
          for(let i=1;i<11;i++)oval(c,...point(b,i/11),3.3,3.3,'white','#184776',.9);
          oval(c,b.x,b.y,23,23,null,'#fff',6);
          oval(c,b.x,b.y,23,23,null,'#d73145',3);
          for(let i=0;i<4;i++){
            c.save();c.translate(b.x,b.y);c.rotate(i*Math.PI/2);
            paint(c,'M15 0H31',null,'white',6);
            paint(c,'M15 0H31',null,'#d73145',3);c.restore();
          }
          oval(c,b.x,b.y,4,4,'#d73145','#fff',1.5);
        }else{
          const dy=reduce?0:3*Math.sin(t*5);
          c.save();c.translate(mid,launch+36+dy);
          paint(c,'M-10 0L0 6L10 0M-10 8L0 14L10 8',null,'#fff',6);
          paint(c,'M-10 0L0 6L10 0M-10 8L0 14L10 8',null,'#235488',3);c.restore();
        }
        ball(c,x,y,26);
      }else{
        const p=shot.time/shot.ttl;
        if(!reduce)for(let i=1;i<8;i++)oval(c,...point(shot,Math.max(0,p-i*.025)),12-i,12-i,'#ffffff70');
        ball(c,...point(shot,p),26-16*p);
      }
      for(const v of labels){
        if(!reduce&&v.time<.29){
          const p=v.time/.29;
          c.globalAlpha=1-p;
          oval(c,v.x,v.y+25,20+46*p,20+46*p,null,v.gold?'#fff187':'#f4fbff',6-p*5);
        }
      }
      for(const f of effects){
        c.globalAlpha=1-f.life/f.ttl;
        if(f.star)sparkle(c,f.x,f.y,f.r*2.2,'#ffe780');
        else oval(c,f.x,f.y,f.r,f.r,f.gold?'#fff4ba':'#fff','#86aed9',.65);
      }
      c.globalAlpha=1;
      for(const v of labels){
        c.save();c.translate(clamp(v.x,51,w-51),v.y-(reduce?0:35*v.time));
        c.globalAlpha=Math.min(1,(.9-v.time)*4);
        c.textAlign='center';c.font='900 28px system-ui';c.lineWidth=5;
        c.strokeStyle=v.gold?'#8c3c22':'#263863';c.fillStyle=v.gold?'#ffed94':'#fff';
        c.strokeText(v.label,0,0);c.fillText(v.label,0,0);
        c.font='bold 14px system-ui';c.strokeText(v.sub,0,20);c.fillText(v.sub,0,20);c.restore();
      }
    }
    for(const f of snow){
      const d=reduce?0:t;
      oval(c,(f.x+10*Math.sin(d+f.y)+w)%w,(f.y+f.r*d*19)%h,f.r,f.r,'#ffffffaa');
    }
  }
  return {update,draw,down,move,up,cancel(){drag=null}};
};
