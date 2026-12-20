// 暦の短景。天空の円を日と月が乗り継ぎ、水面に同じ光を返す。
window.Festival.almanac=function(from,to){
 const {sin,cos,PI}=Math, tau=PI*2;
 const ease=(a,b,t)=>{
  const k=Math.max(0,Math.min(1,(t-a)/(b-a)));
  return k*k*(3-2*k);
 };
 const colors=[
  [0x141934,0x945778,0xffc6a5,0xffb79e],
  [0x041b36,0x12617a,0xffd89a,0xffd384],
  [0x241432,0x9b3e42,0xffae54,0xff8842],
  [0x0c1434,0x415483,0xb8d4eb,0xc3e6ff],
  [0x03091b,0x122652,0x6866a7,0xbcdfff]
 ];
 function mix(a,b,t){
  return 'rgb('+[16,8,0].map(i=>Math.round(((a>>i)&255)*(1-t)+((b>>i)&255)*t)).join(',')+')';
 }
 const font=getComputedStyle(document.documentElement).getPropertyValue('--serif').trim()||'serif';
 // Fixed points avoid flicker when the browser changes its frame rate.
 let seed=1221;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const list=(n,make)=>Array.from({length:n},(_,i)=>make(i));
 const points=list(230,()=>[random(),random(),random(),random()]);
 const motifs=points.slice(0,52);
 const noise=document.createElement('canvas');
 noise.width=noise.height=168;
 const tex=noise.getContext('2d');
 for(let i=0;i<6600;i++){
  tex.fillStyle=random()<.5?'#ffe8ae19':'#02091826';
  tex.fillRect(random()*168,random()*168,random()*2,.6+random());
 }
 const ridges=list(4,i=>{
  const ridge=new Path2D(),trees=new Path2D();
  const phase=i*1.83;
  for(let x=-45;x<=435;x++){
   const y=-(i===3?1:23+i*3)-(30+9*i)*cos(x*.012+phase)-13*sin(x*.038+phase)-
    5*sin(x*.092-2*phase)-2*sin(x*.26)-random()*2-i*.0025*(x-195)**2/3;
   const top=Math.min(-.4,y+12*i);
   if(x===-45)ridge.moveTo(x,top);
   else ridge.lineTo(x,top);
   if(i>0&&top<-4&&random()<.48){
    const r=(1+random()*random()*3.5)*i;
    trees.moveTo(x-.22*r,top+2);trees.lineTo(x,top-r);trees.lineTo(x+.25*r,top+2);
   }
  }
  ridge.lineTo(435,5);ridge.lineTo(-45,5);ridge.closePath();ridge.addPath(trees);
  return ridge;
 });
 const gate=new Path2D('M-44 -60Q0 -51 44 -60L41 -54Q0 -46 -41 -54ZM-38 -53H38V-49H-38ZM-35 -41H35V-37H-35ZM-3 -50H3V-38H-3ZM-25 -52H-19L-22 0H-29ZM19 -52H25L29 0H22ZM-30 -10H-21V0H-30ZM21 -10H30V0H21Z');
 const cloud=new Path2D('M-20 -9H78Q87 -9 87 -4Q87 0 83 0H58C55 0 55 4 58 4H133C142 4 142 10 133 10H92C89 10 89 13 92 13H101C109 13 109 18 101 18H-20Z');
 const petal=new Path2D('M0 8Q-9 0 -4 -7L-1 -5L1 -8Q8 -5 0 8Z');
 const leaf=new Path2D('M-1 4L-6 7L-4 3L-10 0L-5 0L-8 -7L-3 -4L0 -12L3 -4L8 -7L5 0L10 0L4 3L6 7L1 4L1 10H0Z');
 let grain;
 return (c,w,h,p)=>{
  c.save();
  const cx=w*.5,cy=h*.314,R=Math.min(w*.39,h*.198),lake=h*.693;
  const dusk=ease(.03,.34,p),dawn=ease(.37,.78,p),night=dusk-dawn;
  const color=colors[4].map((v,i)=>p<.36?mix(colors[from][i],v,dusk):mix(v,colors[to][i],dawn));
  function disk(x,y,r,fill){
   c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill();
  }
  function halo(x,y,r,fill,opacity){
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,fill);g.addColorStop(1,'transparent');
   c.globalAlpha=opacity;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.globalAlpha=1;
  }
  function wash(y0,y1,...stops){
   const g=c.createLinearGradient(0,y0,0,y1);
   stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));
   return g;
  }
  c.globalAlpha=1;
  c.fillStyle=wash(0,lake,color[0],color[0],color[1],color[2]);c.fillRect(0,0,w,h);
  halo(cx,lake-12,265,color[3],.34);
  c.fillStyle='#ffedcc';
  for(const [x,y,z,k] of points){
   c.globalAlpha=(.16+night*.77)*(.62+.37*sin(p*18+k*27));
   c.fillRect(x*w,y*h*.55,.6+z*z*1.3,.8+z*z);
  }
  // A single star crosses the dial at midnight.
  if(p>.26&&p<.5){
   const t=(p-.26)/.24,x=cx+R*(.9-1.9*t),y=cy+R*(t-.48);
   const tail=c.createLinearGradient(x,y,x+56,y-30);
   tail.addColorStop(0,'#ffefbf');tail.addColorStop(1,'#ffefbf00');
   c.globalAlpha=.97*sin(t*PI);c.fillStyle=tail;
   c.beginPath();c.moveTo(x-1,y-1);c.lineTo(x+56,y-30);c.lineTo(x+1,y+1);c.fill();
   disk(x,y,1.5,'#fff5d9');
  }
  // Gilded dial and its quarter marks.
  c.save();c.translate(cx,cy);c.rotate(tau*(.25*ease(0,.88,p)-.25));
  c.strokeStyle='#ffe1a6';c.lineWidth=.75;
  for(const [r,a] of [[R,.68],[R-4,.26],[R+16,.25]]){
   c.globalAlpha=a;c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
  }
  c.beginPath();
  for(let i=0;i<96;i++){
   const n=i%24===0?16:i%4===0?9:3;
   c.moveTo(R+2,0);c.lineTo(R+2+n,0);c.rotate(tau/96);
  }
  c.globalAlpha=.66;c.stroke();
  for(let i=0;i<4;i++){
   c.rotate(PI*.5);c.beginPath();c.moveTo(R-4,0);c.lineTo(R+9,-3);
   c.lineTo(R+22,0);c.lineTo(R+9,3);c.fillStyle='#ffe5a4';c.fill();
  }
  c.restore();
  const moon=ease(.135,.25,p)-ease(.485,.59,p);
  const angle=PI*(-.28+.78*ease(0,.19,p)+2*ease(.19,.54,p)+1.56*ease(.54,.96,p));
  const sx=cx+R*cos(angle),sy=cy+R*sin(angle),sr=30+7*moon;
  halo(sx,sy,137,color[3],.48);

  c.save();c.beginPath();c.arc(sx,sy,sr,0,tau);c.clip();
  if(moon>0){
   c.beginPath();c.rect(sx-sr,sy-sr,2*sr,2*sr);
   c.moveTo(sx+14+2*sr*(1-moon)+sr*.95,sy-7);
   c.arc(sx+14+2*sr*(1-moon),sy-7,sr*.95,0,tau);c.clip('evenodd');
  }
  disk(sx,sy,sr,wash(sy-sr,sy+sr,'#fffef1',mix(0xffefb2,0xfff9de,moon),color[3]));
  c.fillStyle='#c5732c';c.globalAlpha=.19;
  for(const [x,y,z] of points)c.fillRect(sx+sr*(2*x-1),sy+sr*(2*y-1),1+z*2.5,.42+z);
  c.restore();
  // Two layers of kasumi haze drift across the sun.
  for(let i=0;i<6;i++){
   c.save();const side=i%2?-1:1;
   c.translate((side<0?w:0)+side*(-30+36*sin(4*p+i*4)),h*(.075+i*.093));c.scale(side*(.75+.15*sin(i)),.76);
   c.fillStyle=wash(-10,18,'#ffdf9a','#c79546');c.globalAlpha=.21+.10*sin(i+4*p);
   c.fill(cloud);c.strokeStyle='#ffe2a0';c.lineWidth=.86;c.globalAlpha=.58;c.stroke(cloud);
   c.restore();
  }
  for(let i=0;i<4;i++){
   c.save();
   c.translate(6*(i+1)*(1-2*ease(0,1,p)),lake-[.068,.041,.023,0][i]*h);
   c.scale(1,h/755);
   c.fillStyle=wash(-95,7,color[0],i===3?'#09152b':color[1]);
   c.globalAlpha=[.39,.56,.83,1][i];c.fill(ridges[i]);
   c.strokeStyle='#fce5a856';c.lineWidth=.52;c.stroke(ridges[i]);c.restore();
  }
  // A torii and its inverted, rippling reflection.
  const gx=w*.754,gy=lake+14;
  c.fillStyle=wash(lake,h,color[1],color[0],'#050c1e');c.fillRect(0,lake,w,h-lake);
  c.save();c.translate(gx,gy);c.scale(.88,.88);
  c.fillStyle='#101327';c.fill(gate);
  c.lineWidth=.8;c.strokeStyle='#ffcc80';c.beginPath();c.moveTo(-44,-60);c.quadraticCurveTo(0,-51,44,-60);c.stroke();
  c.restore();
  c.save();c.translate(gx,gy);c.fillStyle='#0c1029';c.globalAlpha=.63;
  for(let i=0;i<11;i++){
   c.save();c.beginPath();c.rect(-46,i*3.8,92,3.5);c.clip();
   c.translate((.3+i*.21)*sin(i*2.1+p*11.6),0);c.scale(.88,-.68);c.fill(gate);
   c.restore();
  }
  c.restore();
  halo(sx,lake,98,color[3],.45);
  for(let i=0;i<points.length;i++){
   const [u,v,z,k]=points[i],r=v*v;
   const glint=i%2===0,span=2+(1+r)*z*11;
   const x=(glint?sx+(u-.5)*(37+r*88):w*u)+sin(p*21+k*56)*6,y=lake+r*.226*h;
   c.globalAlpha=(glint?.92:.24)*(1-r)*(.67+.33*cos(k*29+p*22));
   c.fillStyle=glint?'#fff0b9':i%3?color[3]:'#051028';c.fillRect(x-span*.5,y,span,.6+z);
  }
  c.globalAlpha=1;
  for(const [u,v,z,k] of motifs){
   const n=p*.72+v,phase=k*53+p*17;
   const x=w*((u+.48+.25*p)%1)+24*sin(n*8+k*tau),y=h*(n%1);
   const type=p<.46?from:to;
   const alpha=(p<.46?1-ease(.14,.46,p):ease(.46,.74,p))*(.4+z*.6)*(.19+.81*ease(66,134,Math.hypot(x-cx,y-cy)));
   c.save();c.translate(x,y);c.rotate(phase*.37);
   const s=.25+.76*z*z;
   c.scale(s*(.55+.4*sin(phase)),s);
   c.globalAlpha=alpha;
   if(type===0){c.fillStyle='#ffbec7';c.fill(petal)}
   if(type===1){
    const a=alpha*(.6+.4*sin(phase));halo(0,0,13,'#ffd958',a*.73);
    c.globalAlpha=a;disk(0,0,2.75,'#fffbb8');
   }
   if(type===2){c.fillStyle=v>.45?'#ff6032':'#ffba46';c.fill(leaf)}
   if(type===3)disk(0,0,2.8,'#e1f9ff');
   c.restore();
  }
  const reveal=ease(.51,.73,p);
  if(reveal){
   c.textAlign='center';c.textBaseline='middle';
   c.globalAlpha=reveal;c.fillStyle=wash(cy-70,cy+42,'#fffdea','#ffebb7','#ffcc7a');
   c.font='700 '+Math.round(R*.65)+'px '+font;
   c.fillText('春夏秋冬'[to],cx,cy-R*.08+16*(1-reveal));
   const sub=ease(.61,.8,p);
   c.globalAlpha=sub;c.fillStyle='#fff6d9';c.font='600 17px '+font;
   const text=['桜、ひらく','蛍、舞う','山、染まる','雪、積もる'][to];
   [...text].forEach((ch,i)=>c.fillText(ch,cx+22*(i-(text.length-1)/2),cy+R*.455+7*(1-sub)));
  }
  if(!grain)grain=c.createPattern(noise,'repeat');
  c.fillStyle=grain;c.globalAlpha=.55;c.fillRect(0,0,w,h);
  c.restore();
 };
};
