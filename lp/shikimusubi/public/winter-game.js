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
  // Snow puppets: local coordinates share a waist at (0, 14) and root at (0, 51).
  // Cache the illustrated parts; the face and moving joints are articulated at render time.
  const wool=[
    ['#8f1741','#ec3546','#ff7963','#fff2cd'],
    ['#291c75','#6e50c9','#b39bff','#caffff'],
    ['#b14b16','#f99918','#ffdc5a','#fff8c2']
  ];
  const ink='#34243f', line='#64789d';
  function part(x,y,width,height,draw){
    const img=document.createElement('canvas');
    const scale=preview?3:2;
    img.width=width*scale;img.height=height*scale;
    const c=img.getContext('2d');
    c.scale(scale,scale);c.translate(-x,-y);
    c.lineCap=c.lineJoin='round';
    draw(c,(s,f,o,l)=>paint(c,s,f,o,l));
    return dst=>dst.drawImage(img,x,y,width,height);
  }
  const snowPaint=(c,x,y,r)=>gradient(c.createRadialGradient(x-9,y-12,1,x-2,y-4,r),
    ['#fffef5','#fffefa','#ebf7ff','#b2d9fa','#7294d9']);
  const belly=part(-39,-9,78,68,(c,d)=>{
    oval(c,0,25,36,31,snowPaint(c,1,24,39),line,1.2);
    d('M20 46Q30 40 32 30',null,'#ffffffcb',2);
    for(let y of [32,44]){
      oval(c,2,y,3.4,3.25,ink);
      oval(c,1,y-1,1,1,'white');
      oval(c,3,y+1,.8,.6,'#cab9ff');
    }
  });
  const head=part(-35,-43,70,67,(c,d)=>{
    oval(c,0,-10,32,30,snowPaint(c,1,-10,37),line,1.3);
    d('M-28 -9L-27 -3',null,'#ffffffcb',2);
    d('M-31 -15Q-2 -21 31 -14L31 -8Q0 -16 -31 -9Z','#456cb624');
  });
  const ear=part(-14,-61,28,75,(c,d)=>{
    oval(c,0,-24,9.6,32,snowPaint(c,0,-24,37),line,1.2);
    oval(c,0,-28,5.5,22,'#ff9b99');
    d('M-2 -41Q-4 -33 -3 -25',null,'#ffe3d3',1.3);
  });
  const puff=part(-15,-15,30,30,(c,d)=>{
    for(let i=0;i<11;i++) oval(c,Math.cos(i*.57)*8,Math.sin(i*.57)*8,4.1,4.1,'#daeaf8');
    oval(c,0,0,11,11,snowPaint(c,0,2,19));
    for(let i=0;i<9;i++)oval(c,-3+Math.cos(2.4*i)*6,-4+Math.sin(2.4*i)*6,3,3,'#fffefdac');
  });
  const wardrobe=wool.map(([shade,base,lit,trim],k)=>{
    const fabric=c=>gradient(c.createLinearGradient(-35,0,33,9),[shade,base,lit,base,shade]);
    const cap=part(-41,-63,82,53,(c,d)=>{
      const knit=fabric(c);
      if(k!==2){
        d('M-31 -18Q-38 -50 -12 -55Q18 -65 32 -32L31 -19Z',knit,shade,1.4);
        d('M-27 -34Q-2 -44 28 -35M-26 -39Q-4 -48 26 -40',null,trim,1.3);
        for(let x=-24;x<=24;x+=8){
          const y=-35+x*x*.009;
          d('M'+x+' '+y+'l3 4 -3 4 -3 -4Z',trim);
        }
      }
      d('M-32 -14C-42 -17 -38 -30 -26 -31Q0 -37 28 -32C39 -30 40 -17 32 -15Q2 -24 -32 -14',knit,shade,1.3);
      d('M-34 -25Q-10 -37 29 -30',null,'#ffffff89',1.8);
      for(let x=-30;x<=30;x+=5){
        const y=-30+x*x*.005;
        d('M'+x+' '+y+'l1 8',null,'#ffffff45',1.7);
      }
      for(let i=0;i<5;i++)oval(c,21+4*Math.cos(TAU*i/5),-26+4*Math.sin(TAU*i/5),3.4,3.4,trim);
      oval(c,21,-26,2.3,2.3,'#e97b2e');
    });
    const scarf=part(-35,5,70,26,(c,d)=>{
      d('M-28 9Q-4 17 27 8Q34 10 31 18Q28 25 5 24Q-17 25 -29 19Q-35 15 -28 9',fabric(c),shade,1.4);
      d('M-29 12Q-3 21 28 11',null,'#ffffff8a',1.7);
      d('M-24 18Q-3 25 26 17',null,trim,1.3);
      d('M-15 24Q-1 29 21 24L15 27Q-1 30 -15 24','#39558742');
    });
    const tail=part(-45,10,43,49,(c,d)=>{
      d('M-17 14Q-20 33 -38 39L-30 49Q-11 45 -6 18Z',fabric(c),shade,1.2);
      d('M-31 36L-23 45M-28 34L-19 43',null,trim,1.5);
      for(let i=0;i<5;i++)d('M'+(-37+i*1.7)+' '+(39+i*2.15)+'l-4 3',null,base,1.8);
    });
    const glove=part(-12,-16,25,27,(c,d)=>{
      const yarn=gradient(c.createLinearGradient(-9,2,9,1),[shade,base,lit,base]);
      d('M-7 6Q-13 -13 -2 -13Q5 -14 6 -5Q11 -8 10 -3Q10 1 6 5Z',yarn,shade,1.3);
      d('M-7 6L6 5',null,shade,5.6);
      d('M-7 6L6 5M-5 -9Q-1 -12 1 -10',null,trim,2);
      d('M-5 -2L3 -2M-1 -6V2M-4 -5L2 1M-4 1L2 -5',null,trim,1.25);
    });
    return {cap,scarf,tail,glove};
  });
  // Local puppet clock never contributes to play time, steering, or scoring.
  let motion=0;
  function idle(dt){if(!reduce&&!over)motion+=dt}
  const pulse=(a,b,x)=>Math.pow(Math.sin(Math.PI*clamp((x-a)/(b-a),0,1)),2);
  function face(c,phase,lookX,lookY,waving,shock,k){
    c.save();c.translate(lookX*3.4,lookY*1.9);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      oval(c,19,-3,8,5,'#ff9e9a99');
      paint(c,'M15 -2l1 -2M19 -2l1 -2M23 -2l1 -2',null,'#e87c7d',1);
      const wink=preview&&k===0&&side>0&&waving>.86;
      const blink=!reduce&&pulse(.35,.60,phase%3.27);
      c.translate(12,-9);
      if(!shock&&(wink||blink>.79)){
        paint(c,'M-4 1Q0 -4 4 1',null,ink,2.2);
      }else{
        c.scale(shock?1.18:1,shock?1.19:1-.93*blink);
        c.translate(side*lookX*1.45,lookY*1.3);
        oval(c,0,0,3.85,4.75,ink);
        oval(c,-1.15,-1.8,1.5,1.45,'#fff');
        oval(c,1,1.8,.88,.82,'#b4b8fb');
      }
      c.restore();
    }
    if(shock){
      oval(c,0,5,3.7,4.1,ink);oval(c,0,7,2,.92,'#ff8a91');
    }else if(waving>.3){
      paint(c,'M-6 3Q0 5 6 3Q0 16 -6 3',ink,ink,1.5);
      oval(c,0,7,2.8,1.4,'#ff8a91');
    }else paint(c,'M-6 3Q0 10 6 3',null,ink,2);
    c.translate(lookX*1.5,0);
    paint(c,'M-3 -1Q-6 -7 1 -7L10 -4Q11 -3 8 -2L0 0Q-2 0 -3 -1','#ff8b24','#c15540',1);
    paint(c,'M-2 -5L3 -5',null,'#ffe191',1.35);
    c.restore();
  }
  function arm(c,side,k,lift,bend){
    c.save();c.scale(side,1);c.translate(23,24);c.rotate(-lift);
    const segment=(len,angle)=>{
      c.rotate(angle);
      const branch='M-1 0L'+len+' 0';
      paint(c,branch,null,'#513653',4.6);
      paint(c,branch,null,'#bc7a55',1.8);
      c.translate(len,0);
    };
    segment(20,0);segment(17,-bend);
    c.rotate(1.27+.30*Math.sin(bend*4));wardrobe[k].glove(c);c.restore();
  }
  let t=0,score=0,streak=0,hits=0,best=0,last=40,drag=null,shot=null,over=false;
  const duration=40, snow=[],effects=[],labels=[];
  const rows=[.42,.54,.66].map((r,i)=>({
    x:[88,222,130][i],y:r*h,u:Math.min(1,h/765)*[.60,.74,.87][i],dir:i===1?-1:1,
    lean:0,respawn:0,kind:[2,1,0][i],i
  }));
  for(let i=0;i<50;i++) snow.push({x:Math.random()*w,y:Math.random()*h,r:.55+Math.random()*1.95});
  if(!preview){api.score(0);api.status('40秒')}
  function actor(c,x,y,u,k,angle,row=null,impact=0){
    const gear=wardrobe[k],phase=motion+(row?row.i:k)*1.35;
    const free=preview||t===0;
    const wave=!reduce&&free?pulse(0,2.25,(phase+.38)%3.8):0;
    const breath=reduce?0:Math.sin(phase*3.7);
    const drive=reduce||!row||free?0:row.lean;
    const rush=reduce||!row||free?0:Math.sin(phase*6.7);
    const recoil=impact?pulse(0,.62,impact):0;
    const jump=reduce?0:Math.max(0,Math.sin(phase*3.1-1.6))**4*(free?7:1.6);
    const melt=clamp((impact-.37)/.63,0,1);
    const pop=impact?pulse(0,.54,impact):0;
    const bounce=impact?Math.sin(melt*TAU)*6*(1-melt):0;
    const focus=shot?point(shot,shot.time/shot.ttl):drag?[drag.b.x0,drag.b.y0]:[mid,launch];
    const lookX=reduce?0:preview ? .62*Math.sin(phase*1.9):clamp((focus[0]-x)/110,-1,1);
    const lookY=reduce?0:preview ? .27*breath:clamp((focus[1]-y)/145,-1,1);
    const attention=!!shot&&Math.abs(shot.y-y)<45&&Math.abs(shot.x-x)<72;
    const shock=!!impact||attention;
    const roll=angle+.06*drive+.035*rush-.13*pop;
    c.save();c.translate(x,y);c.scale(u,u);
    if(k===2&&!impact){
      const g=gradient(c.createRadialGradient(0,0,0,0,0,84),['#fffab3ed','#ffec7490','#ffcc4e00']);
      oval(c,0,0,84,84,g);
      for(let j=0;j<4;j++)sparkle(c,(j%2?1:-1)*(44+6*(j>>1)),j>1?17:-44,7+3*Math.cos(5*motion+j),'#fffdb4');
    }
    c.globalAlpha*=1-melt*melt;
    oval(c,2,50,49-jump,8,'#29487834');
    oval(c,0,51,35-jump,6,'#203e7355');
    c.translate(0,51-jump-9*pop);c.rotate(roll);
    const squash=breath*.025+pop*.10+rush*.025;
    c.scale(1-squash+.21*melt,1+squash-.80*melt);
    c.translate(0,-51);
    for(const side of [-1,1]){
      const greet=side===(k===1?-1:1)?wave:.12*wave;
      const lift=.30+side*(.14*breath-.26*drive)+.22*greet+.43*recoil+.14*rush;
      const bend=.32+.46*greet+.37*greet*Math.sin(phase*16)+.31*pop;
      arm(c,side,k,lift,bend);
    }
    belly(c);
    c.save();
    c.translate(lookX*1.7,13+breath*.95-6*pop);
    c.rotate(-roll*.65+.10*breath+.11*wave-.05*drive);
    c.translate(0,-13);
    head(c);face(c,phase,lookX,lookY,wave,shock,k);
    if(k===2){
      for(const side of [-1,1]){
        c.save();c.translate(side*8,-25);
        const flick=reduce?0:pulse(.2,.69,(phase+side*.2)%2.32);
        c.rotate(side*(.24+.41*flick+.08*rush+.7*pop)-drive*.13);
        ear(c);c.restore();
      }
    }
    c.save();c.translate(0,-21-19*pop+bounce);
    c.rotate(-pop*.29+breath*.043);c.translate(0,21);
    gear.cap(c);
    if(k!==2){
      c.save();c.translate(-10,-49);
      c.rotate(reduce?0:.44*Math.sin(phase*5.9-.7)-.48*drive-.45*wave);
      c.translate(0,-8-jump*.34-3*pop);puff(c);c.restore();
    }
    c.restore();c.restore();
    c.save();c.translate(-13,16);
    c.rotate(.13*breath+.18*rush+.49*drive+.91*pop+.26*wave);
    c.translate(13,-16);gear.tail(c);c.restore();
    gear.scarf(c);c.restore();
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
      row.respawn=1.4-Math.min(t/75,.51);row.hitAt=t;flurry(row.x,row.y,true,gold);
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
    idle(dt);t+=dt;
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
          r.dir=r.x<mid?1:-1;r.lean=0;
        }
        continue;
      }
      const speed=(37+1.55*t+10*(2-r.i))*(r.kind===2?1.18:1)*(1+.18*Math.sin(t*4+r.i*2));
      r.x+=r.dir*speed*dt;
      r.lean+=(r.dir-r.lean)*(1-Math.exp(-dt*10));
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
  function ball(c,x,y,r,spin=0){
    const col=gradient(c.createRadialGradient(x-r*.28,y-r*.44,1,x,y,r),['#fffef6','#fff','#c8eaff','#86abe6']);
    oval(c,x,y,r,r,col,'#4b74a6',1.2);
    oval(c,x-r*.26,y-r*.37,.53*r,.32*r,'#ffffffa3',null,1,-.48);
    for(let i=1;i<12;i++)oval(c,x+Math.sin(i*3.4+spin)*r*.75,y+Math.cos(i*3.4+spin)*r*.69,.06*r,.05*r,i%3?'#fff':'#89afdf');
  }
  const point=(b,p)=>[b.x0+(b.x-b.x0)*p,b.y0+(b.y-b.y0)*p-4*b.amp*p*(1-p)];
  function draw(c){
    c.lineCap=c.lineJoin='round';
    if(preview){
      const u=Math.min(h/590,1.42),sides=Math.min(1.12,u);
      for(const [dx,dy,s,k,a] of [[-90,-46,.66,1,-.10],[89,-46,.65,2,.11],[0,6,1.22,0,-.02]]){
        actor(c,mid+dx*sides,h*.433+dy*u,(k?sides:u)*s,k,a+Math.sin(motion*2.7+k)*.053);
      }
      for(let i=0;i<8;i++){
        const phase=i*3.7;
        sparkle(c,mid+Math.sin(phase)*111*sides,h*.433+Math.cos(phase)*68*u,5+3*Math.sin(phase+motion*3),'#fff7c9');
      }
    }else{
      for(const r of rows){
        if(r.respawn>.28){
          if(!reduce&&t-r.hitAt<.47)actor(c,r.x,r.y,r.u,r.kind,0,r,(t-r.hitAt+.001)/.472);
          continue;
        }
        const n=r.respawn?1-r.respawn/.28:1;
        // The snow plume indicates the travel direction even just after a rebound.
        if(!reduce&&t>0&&!r.respawn){
          c.save();c.translate(r.x,r.y+49*r.u);c.scale(-r.u*r.dir,r.u);
          for(let j=0;j<9;j++){
            const p=(t*1.55+j*.137)%1;
            c.globalAlpha=.83*(1-p);
            const x=18+p*58,y=-(j%3+1)*6*Math.sin(p*Math.PI);
            oval(c,x,y,5-p*4,4-p*3,'#fff','#ace4ff',.7);
          }
          c.restore();
        }
        const size=reduce?1:1+2.55*(n-1)**3+1.55*(n-1)**2;
        actor(c,r.x,r.y+(1-size)*51*r.u,r.u*size,r.kind,reduce?0:.045*Math.sin(motion*5.6+r.i),r);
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
          const dy=reduce?0:3*Math.sin(motion*5);
          c.save();c.translate(mid,launch+36+dy);
          paint(c,'M-10 0L0 6L10 0M-10 8L0 14L10 8',null,'#fff',6);
          paint(c,'M-10 0L0 6L10 0M-10 8L0 14L10 8',null,'#235488',3);c.restore();
        }
        ball(c,x,y,26);
      }else{
        const p=shot.time/shot.ttl;
        if(!reduce)for(let i=1;i<8;i++)oval(c,...point(shot,Math.max(0,p-i*.025)),12-i,12-i,'#ffffff70');
        ball(c,...point(shot,p),26-16*p,reduce?0:6*p);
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
        c.save();c.translate(clamp(v.x,51,w-51),v.y-(reduce?0:37+24*v.time));
        c.globalAlpha=Math.min(1,(.9-v.time)*4);
        c.textAlign='center';c.font='900 28px system-ui';c.lineWidth=5;
        c.strokeStyle=v.gold?'#8c3c22':'#263863';c.fillStyle=v.gold?'#ffed94':'#fff';
        c.strokeText(v.label,0,0);c.fillText(v.label,0,0);
        c.font='bold 14px system-ui';c.strokeText(v.sub,0,20);c.fillText(v.sub,0,20);c.restore();
      }
    }
    c.beginPath();
    for(const f of snow){
      const x=(f.x+10*Math.sin(motion+f.y)+w)%w,y=(f.y+f.r*motion*19)%h;
      c.moveTo(x+f.r,y);c.arc(x,y,f.r,0,TAU);
    }
    c.fillStyle='#ffffffaa';c.fill();
  }
  return {idle,update,draw,down,move,up,cancel(){drag=null}};
};
