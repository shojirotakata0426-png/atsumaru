// Spring • fabric and ornaments drawn in local coordinates, without bitmap sprites.
(() => {
'use strict';
const tau=Math.PI*2, sin=Math.sin, cos=Math.cos, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const inks=[
 ['#8d1733','#fa4160','#ff854b','#c7193e','#9a123e','#ffede0'],
 ['#102f67','#0d71b9','#51d4ef','#145699','#103465','#f5f6ff'],
 ['#075653','#079b95','#6de3c0','#087e79','#07534c','#fffede']
];
function grad(c,x,y,u,v,...colors){
 const g=c.createLinearGradient(x,y,u,v); colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s)); return g;
}
function fill(c,f,s,w=1){
 if(f){c.fillStyle=f;c.fill()}
 if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
}
function oval(c,x,y,r,h,f,s,w=1,rot=0){
 c.beginPath();c.ellipse(x,y,r,h,rot,0,tau);fill(c,f,s,w);
}
function flower(c,x,y,r,f,edge='#fff2c0',angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(r/10,r/10);
 c.beginPath();
 for(let k=0;k<5;k++){
  c.moveTo(0,0);c.bezierCurveTo(-5,-5,-4.6,-9,-1.4,-10);
  c.lineTo(0,-8.5);c.lineTo(1.4,-10);c.bezierCurveTo(4.6,-9,5,-5,0,0);
  c.rotate(tau/5);
 }
 fill(c,f,edge,.85);oval(c,0,0,2.25,2.25,'#ffcf52',edge,.55);c.restore();
}
// The hoop steers first. Each rib inherits the previous rib's heading,
// while the travelling silk wave is applied after drag, so it stays visible.
class CarpRig {
 constructor(p,head){
  this.phase=[0,2.15,4.35][p];this.alpha=head;
  this.fin=0;this.fvel=0;this.puff=0;this.flex=0;
  this.wave=0;this.pressure=0;
  this.joints=Array.from({length:17},()=>({heading:head,a:0}));
  this.advance(0,head,0,0);
 }
 pull(force){
  this.fvel=Math.max(-17,this.fvel-13*force);this.pressure=Math.min(1.4,force);
  this.wave=0;
 }
 advance(dt,head,wind,tilt){
  const J=this.joints;
  this.phase+=wind*dt;
  this.wave+=dt;
  const t=this.phase,u=this.wave,force=this.pressure;
  const pulse=q=>q<=0?0:q>=1?0:sin(q*Math.PI)**2;
  this.puff=force*pulse(u/.23);
  this.flex=force*(pulse(u/.19)-.48*pulse((u-.13)/.23));
  this.alpha=head-.105*this.flex+.035*sin(t+.6);
  J[0].heading=this.alpha;
  J[0].a=0;
  const follow=1-Math.exp(-44*dt);
  let x=-40,y=0;
  for(let i=0;i<=16;i++){
   const j=J[i],q=i/16,phase=t-4.65*q;
   const gust=force*pulse((u-.29*q)/.225);
   if(i){
    const prev=J[i-1];
    j.heading+=follow*(prev.heading-j.heading);
    const flutter=(.145+.73*q-.23*q**6)*sin(phase)+.095*q*sin(1.87*t-7.2*q);
    const guide=.86*j.heading+.14*head-tilt*.085*q;
    const a=guide-this.alpha+flutter-.31*gust*q;
    j.a=clamp(a,prev.a-.22,prev.a+.22);
    const tangent=(j.a+prev.a)*.5;
    const length=15*(1-.07*sin(phase+.9)*q+.065*gust);
    x-=length*cos(tangent);y-=length*sin(tangent);
   }
   j.x=x;j.y=y;
   const turn=(.59-.27*q*q*q*q)*j.a;
   const depth=1+Math.min(1,q*6)*(.09*cos(phase)+.12*gust-.11*q*sin(phase)**2);
   j.nx=-sin(turn)*depth;j.ny=cos(turn)*depth;
  }
  this.fvel+=((.49*sin(t+.8)-tilt*.26+.34*this.flex-this.fin)*360-this.fvel*24)*dt;
  this.fin=clamp(this.fin+this.fvel*dt,-.72,.76);
 }
 skin(u,v){
  if(u>=-40)return [u,v];
  const q=Math.min(16,(-40-u)/15),i=Math.min(15,q|0),f=q-i,j=this.joints[i],k=this.joints[i+1];
  let x=j.x+(k.x-j.x)*f,y=j.y+(k.y-j.y)*f;
  if(u< -208){
   // The two flying points unfurl and twist at slightly different times.
   const tip=((-208-u)/63)**2,side=clamp(v/30,-1,1),beat=this.phase-4.65;
   x+=tip*(2+4*sin(beat*2+side*.7)+3*side*cos(beat));
   y+=tip*(8*sin(beat-1.15)+5*sin(this.phase*1.82-1.1*side));
   v*=1+tip*.14*sin(beat*2-.5);
  }
  return [x+v*(j.nx+(k.nx-j.nx)*f),y+v*(j.ny+(k.ny-j.ny)*f)];
 }
}
function streamer(c,x,y,scale,angle,p,rig){
 const t=rig.phase;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);c.lineJoin='round';c.lineCap='round';
 const [ink,main,high,deep,dark,pearl]=inks[p],gold='#ffda7a';
 const M=(u,v)=>c.moveTo(...rig.skin(u,v)),L=(u,v)=>c.lineTo(...rig.skin(u,v));
 const C=(a,b,d,e,u,v)=>c.bezierCurveTo(...rig.skin(a,b),...rig.skin(d,e),...rig.skin(u,v));
 const stroke=(f,s,w)=>{c.closePath();fill(c,f,s,w)};
 // Dorsal edge and fluttering fin.
 c.beginPath();M(-53,-34);
 const fan=10*sin(t+.5)-11*rig.flex;
 C(-78,-57+fan*.5,-104,-56+fan,-138,-55+fan);C(-126,-48+fan,-143,-45+fan,-153,-42+fan);
 C(-143,-39,-162,-35,-169,-30);L(-68,-22);
 stroke(grad(c,0,-56,0,-23,pearl,high,deep),ink,2);
 for(let i=0;i<5;i++){
  c.beginPath();M(-91-i*14,-49+i*3+fan);L(-76-i*13,-29+i);
  fill(c,null,'#fff6bbaa',1.7);
 }
 // Silhouette with a forked, ribbon-like end.
 c.beginPath();M(36,-40);
 C(-3,-45,-27,-45,-58,-44);C(-92,-42,-117,-37,-135,-33);C(-149,-30,-165,-28,-177,-27);C(-211,-24,-230,-32,-271,-48);
 C(-260,-30,-234,-4,-213,0);
 C(-230,6,-257,27,-271,48);C(-224,34,-209,24,-177,27);
 C(-165,28,-149,30,-135,33);C(-117,37,-92,42,-58,44);C(-27,45,-3,45,36,40);c.closePath();
 fill(c,null,'#fff9eeec',scale<.3?12:6);
 fill(c,grad(c,0,-45,0,46,dark,main,high,main,deep,dark),ink,3.5);
 c.save();c.clip();
 // Paint the tail streamers.
 for(const sign of [-1,1]){
  c.beginPath();M(-178,2*sign);C(-206,3*sign,-223,15*sign,-270,41*sign);
  L(-271,47*sign);C(-224,25*sign,-204,20*sign,-174,16*sign);
  stroke(pearl,gold,1.5);
  c.beginPath();M(-185,4*sign);C(-215,9*sign,-246,26*sign,-269,44*sign);fill(c,null,deep,2.5);
  c.beginPath();M(-182,19*sign);C(-202,23*sign,-228,24*sign,-268,46*sign);fill(c,null,gold,2.5);
 }
 // Scallops are attached to the moving cloth. Folds shift down the body.
 for(let k=0;k<5;k++){
  const xx=-168+k*25,sz=.77+k*.068;
  c.save();const [sx,sy]=rig.skin(xx,0),[rx,ry]=rig.skin(xx+5,0),[ux,uy]=rig.skin(xx,1);
  c.transform((rx-sx)*sz/5,(ry-sy)*sz/5,(ux-sx)*sz,(uy-sy)*sz,sx,sy);
  for(let i=-2;i<=2;i++){
   let j=(i+(k%2)*.5)*29;
   c.beginPath();c.moveTo(26,j-15);c.bezierCurveTo(-19,j-16,-19,j+16,26,j+15);
   fill(c,(k+i)%2===0?main:deep,pearl,3.4);
   c.beginPath();c.moveTo(13,j-8);c.bezierCurveTo(-1,j-6,-1,j+6,13,j+8);
   fill(c,null,gold,2.8);
   if(scale>.36){
    const shine=.45+.4*sin(t+xx*.038+i*.45);
    c.beginPath();c.moveTo(3,j-11);c.quadraticCurveTo(-7,j-5,-4,j+1);
    fill(c,null,'rgba(255,251,220,'+shine+')',1.7);
   }
  }
  c.restore();
 }
 // Painted chevrons at the gills and lacquered mouth.
 c.beginPath();M(-49,-49);C(-84,-9,-74,14,-48,50);L(42,50);L(42,-50);
 stroke(grad(c,0,-46,0,45,deep,high,main,main,deep),pearl,5);
 c.beginPath();M(-44,-48);C(-73,-8,-66,14,-42,48);fill(c,null,gold,3);
 c.beginPath();M(20,-47);C(11,-15,13,10,20,47);L(45,47);L(45,-47);
 stroke(grad(c,0,-47,0,47,'#eda451',pearl,'#fffdf5','#ffefcd','#ffb662'),ink,2);
 c.beginPath();M(22,-46);C(15,-12,17,12,23,46);fill(c,null,main,3);
 // Translucent pleats moving in the wind.
 for(let i=0;i<3;i++){
  const u=-8-260*((t/tau*.31+i/3)%1);
  c.save();c.globalAlpha*=clamp(Math.min(-8-u,u+268)/35,0,1);
  c.beginPath();M(u,-55);C(u+22,-24,u+7,17,u+4,57);L(u+35,55);C(u+29,14,u+47,-20,u+10,-55);
  stroke(grad(c,u,0,u+38,0,'#28032300','#1806314f','#fff3b44c','#fffcee00'));c.restore();
 }
 c.beginPath();M(-194,-23);C(-103,-31,-61,-39,30,-31);
 L(30,-21);C(-65,-27,-108,-26,-194,-20);stroke('#fffce340');
 c.beginPath();M(-218,16);C(-139,22,-54,39,35,29);L(36,45);L(-218,45);stroke('#51072838');
 // Specular streak travelling down the foil as it turns into the sun.
 if(scale>.33){
  const phase=(t*.048+.28)%1;
  const u=47-330*phase;
  c.beginPath();M(u,-62);L(u+50,-62);L(u+22,58);L(u-28,58);
  stroke(grad(c,u-8,-4,u+35,7,'#fff7c700','#fffde655','#fff5ab00'));
 }
 // Gold thread along the hems and mouth seam.
 c.setLineDash([3.2,3.8]);
 for(const s of [-1,1]){
  c.beginPath();M(-208,s*23);C(-151,s*18,-101,s*37,-54,s*40);C(-27,s*41,4,s*41,23,s*36);
  fill(c,null,'#ffe4accf',1.55);
 }
 c.beginPath();M(27,-41);C(21,-14,21,15,27,41);fill(c,null,'#a44c37',1.4);
 c.setLineDash([]);
 // Swinging fin shadow.
 c.save();c.translate(...rig.skin(-58,16));c.rotate(rig.fin);
 oval(c,-33,19,34,11,'#470e394d',null,1,-.25);
 c.restore();c.restore();
 // Front fin fans out from behind the eye.
 c.save();c.translate(...rig.skin(-56,15));c.rotate(rig.fin);c.scale(1,1+.115*cos(t)+rig.flex*.12);
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-18,-13,-57,4,-74,20);
 c.bezierCurveTo(-51,15,-48,33,-37,28);c.bezierCurveTo(-20,33,-5,19,0,0);
 stroke(grad(c,0,0,-31,24,high,deep,main),pearl,2.7);
 for(let i=0;i<3;i++){
  c.beginPath();c.moveTo(-8,6+i*2);c.quadraticCurveTo(-24,6+i*5,-52+i*12,15+i*5);
  fill(c,null,gold,2.2);
 }
 c.restore();
 // Concentric traditional koi eye.
 oval(c,-15,-6,28,28,grad(c,0,-31,0,22,'#fff','#ffdc74','#ff963e'),ink,2.8);
 oval(c,-15,-6,23,23,'#162542',pearl,2.4);
 oval(c,-15,-6,17,17,'#ffe796');
 oval(c,-12,-6,13,13,'#121531');
 oval(c,-7+sin(t)*1.1,-12+rig.fin*3,5.8,5.8,'#fff');oval(c,-18,-1,2.4,2.4,'#bcecff');
 oval(c,-10,29,11,3.1,'#ffecd3b0');
 const rim=1+.2*sin(t*.75)+rig.puff*.56;
 oval(c,36,0,9.5*rim,40.8,grad(c,27,0,46,0,'#5b122f',ink,main),gold,3.2);
 oval(c,37,1,5.6*rim,32,'#271532bb','#fffbdc88',1.1);
 c.restore();
}
// Long objects are composed once; a moving gate reuses two compact textures.
function post(top,h){
 const surface=document.createElement('canvas');
 surface.width=200;surface.height=h*2;
 const c=surface.getContext('2d');c.scale(2,2);c.translate(50,top?h:0);
 c.lineCap='round';c.lineJoin='round';
 const paint=(x,y,w,z,f)=>{c.fillStyle=f;c.fillRect(x,y,w,z)};
 const band=(y,w,height,f)=>paint(-w/2,y,w,height,f);
 const brass=grad(c,-21,0,21,0,'#a96b22','#fff1a6','#f0b759','#fff4ad','#ae5a17');
 const indigo=grad(c,-20,0,20,0,'#11152b','#334469','#1d264c','#0f142b');
 if(top){
  // Indigo festival banner, crest and swaying red paper lantern.
  band(-h,34,h-48,'#ffe8b8bf');band(-h,31,h-48,'#11142e');band(-h,28,h-48,indigo);
  for(const x of [-12,11])paint(x,-h,1,h-52,'#e9b04d');
  for(let y=-85;y>-h;y-=47){
   flower(c,0,y,8,'#f09373','#ffe5a9',0);
   for(let i=0;i<3;i++){
    c.beginPath();c.moveTo(-10,y-20-i*3);c.lineTo(0,y-15-i*3);c.lineTo(10,y-20-i*3);fill(c,null,'#ffe6b0a3',1.35);
   }
  }
  band(-62,38,6,indigo);band(-61,37,2,brass);band(-56,22,7,brass);
  c.save();c.beginPath();c.roundRect(-23,-52,46,48,16);
  const glow=c.createRadialGradient(-4,-30,3,0,-29,28);
  glow.addColorStop(0,'#ffc568');glow.addColorStop(.68,'#fb472b');glow.addColorStop(1,'#a51231');
  fill(c,glow,'#761933',1.7);c.clip();
  for(let i=0;i<12;i++){
   const y=-51+i*4;
   c.beginPath();c.moveTo(-24,y);c.quadraticCurveTo(0,y+(6-i)*1.3,24,y);
   fill(c,null,'#65102480',1.2);
  }
  c.restore();
  oval(c,-16,-30,2.5,13,'#ffeb9d99');
  flower(c,0,-28,12,'#fff4cf','#fffce8',-.17);
  band(-55,28,6,indigo);band(-51,26,1,brass);band(-6,28,6,indigo);band(-5,27,1,brass);
 }else{
  // Cut bamboo and ceremonial cord.
  band(10,38,h,'#fff3c9cd');band(10,35,h,'#153733');
  band(9,32,h,grad(c,-16,0,16,0,'#225946','#9bc453','#3d9457','#1c7057','#11433e'));
  paint(-11,15,1.7,h,'#fff8b060');paint(-7,15,.8,h,'#fff8b070');
  for(let y=66;y<h;y+=87){
   band(y,38,7,'#183b39');band(y,37,4,grad(c,-16,0,16,0,'#71a850','#ecdf70','#4e8449','#305f3d'));
   if(y!==66)continue;
   for(const s of [-1,1]){
    c.save();c.translate(13*s,y+2);c.scale(s,1);
    for(let i=0;i<3;i++){
     c.save();c.rotate(-.82+i*.68);
     c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(7,-9,25+i*2,0);c.quadraticCurveTo(13,4,0,0);
     fill(c,['#6fad41','#339457','#116756'][i],'#28553c',.9);
     c.restore();
    }
    c.restore();
   }
  }
  oval(c,0,10,16.8,8.5,'#edcf7d','#154740',2);
  oval(c,0,10,12.5,5.5,'#495620','#fff6c9',1.6);
  for(let i=0;i<2;i++){
   c.beginPath();c.moveTo(-18,27+i*4);c.quadraticCurveTo(0,33+i*4,18,27+i*4);
   fill(c,null,'#7b1a2a',5);fill(c,null,'#da2538',3.5);
   c.setLineDash([4,4]);fill(c,null,'#fff3bf',3.4);c.setLineDash([]);
  }
  for(let i=-1;i<2;i++){
   c.beginPath();c.moveTo(i*10,34);c.lineTo(i*10-3,43);c.lineTo(i*10+1,42);c.lineTo(i*10,52);
   fill(c,null,'#fffcec',3.2);
  }
  flower(c,0,32,7.5,'#f13d42','#ffe397',-.15);
 }
 return surface;
}
function glitter(c,x,y,r,color){
 c.save();c.translate(x,y);c.scale(r,r);c.beginPath();c.moveTo(0,-1);
 for(let i=0;i<4;i++){c.quadraticCurveTo(.06,-.06,1,0);c.rotate(tau/4)}
 fill(c,color);c.restore();
}
function drift(c,w,h,t,count){
 for(let i=0;i<count;i++){
  const x=w+20-((t*(39+i%7*14)+i*73)%(w+40)),y=(i*127+t*(11+i%4*4))%(h+48)-24+sin(t+i)*12;
  c.save();c.translate(x,y);c.rotate(i+t*(i%3-1)+sin(t*1.8+i)*.65);c.scale(.25+.8*Math.abs(cos(t*2+i)),1);
  c.beginPath();c.moveTo(0,6);c.bezierCurveTo(-2,3,-6,-4,-1,-6);c.lineTo(0,-4);c.lineTo(2,-6);
  c.bezierCurveTo(5,-2,3,4,0,6);fill(c,i%2?'#ffdae2ee':'#ff9cafe0','#fff9f2a0',.7);c.restore();
 }
}
function heroAngle(p,t){
 return [-.23+.075*sin(t*1.55),-.18+.075*cos(t*1.21),-.29+.069*sin(t*1.63)][p];
}
function hero(c,w,h,t,rigs,still){
 const mid=h*.425,k=Math.min(1,h/770);
 for(let i=0;!still&&i<9;i++){
  const x=(418-((t*64+i*83)%466)),y=mid+(i-4)*25*k+sin(t+i)*8;
  c.save();c.translate(x,y);c.rotate(-.22);
  c.beginPath();c.moveTo(-42,0);c.bezierCurveTo(28,3,68,-2,82,-4);
  fill(c,null,grad(c,-42,0,82,0,'#ffffff00','#ffffffb0','#ffffff00'),1.5+i%3);
  c.restore();
 }
 // Wind sweeps the three carp in succession. A touch on the round window
 // sends a stronger lift through the same joints used during flight.
 const lift=i=>rigs[i].lift||0;
 streamer(c,249+18*sin(t*.92)+13*lift(1),mid-90*k+6*cos(t*1.7)-16*lift(1),.55*k,rigs[1].alpha,1,rigs[1]);
 streamer(c,284+19*sin(t*1.26)+13*lift(2),mid+87*k+6*sin(t*1.48)-18*lift(2),.46*k,rigs[2].alpha,2,rigs[2]);
 streamer(c,294+12*sin(t)+18*lift(0),mid-6*k+10*sin(t*1.6)-23*lift(0),.845*k,rigs[0].alpha,0,rigs[0]);
 for(let i=0;i<9;i++){
  const x=w*.5+cos(i*2.16)*135*k,y=mid+sin(i*2.16)*95*k;
  glitter(c,x,y,still?3:2+Math.max(0,cos(t*3+i*4.2))*6,'#fffcde');
 }
 drift(c,w,h,still?0:t,still?5:26);
}
window.Festival.spring=function(api){
 const {w,h,reduce,preview,koiWind=!reduce}=api;
 let t=0;
 if(preview){
  const rigs=[0,1,2].map(i=>new CarpRig(i,heroAngle(i,0)));
  let breeze=-10;
  return {gust(){breeze=t},draw(c){hero(c,w,h,t,rigs,reduce)},update(dt){
   if(!koiWind)return;
   while(dt>0){
    const d=Math.min(.01,dt);t+=d;dt-=d;
    if(t-breeze>4.8)breeze=t;
    rigs.forEach((rig,i)=>{
     const age=t-breeze-i*.095;
     if(age>=0&&rig.lastGust!==breeze){rig.lastGust=breeze;rig.pull(1.05)}
     const u=clamp(age/.92,0,1);
     rig.lift=sin(Math.PI*u)**2;
     rig.advance(d,heroAngle(i,t)-.17*sin(tau*u),[5.3,5.97,6.52][i]+.8*cos(t*2+i)+2.4*rig.lift,.22*sin(t*1.3+i));
    });
   }
  }};
 }
 const rig=new CarpRig(0,0),scale=.316;
 let idleTime=0,angleIdle=0;
 function idle(dt){
  if(!koiWind)return;
  while(dt>0){
   const d=Math.min(.01,dt);idleTime+=d;dt-=d;
   rig.advance(d,.116*sin(idleTime*2.5),6.3+.85*cos(idleTime*2),0);
  }
 }
 const ceiling=92, floor=h-22, top=post(true,h),bottom=post(false,h),cx=111;
 const gates=[],fx=[],ribbons=[];
 let y=h*.51,v=0,angle=0,score=0,number=0,passed=0,petals=0,invul=0,dying=0,ended=false,last=-1;
 const status=()=>api.status(petals===3?'お守り 発動中':'桜 '+petals+' / 3');
 status();
 function add(x){
  const n=++number, gap=Math.max(135,Math.min(215,h*.32)-n*2.55);
  const limit=Math.min(h*.205,148),a=n>=6&&n%3!==1?Math.min(42,15+n):0;
  const mid=(ceiling+floor)*.5;
  const u=gates.at(-1)?.base??mid;
  let base=mid;
  if(n>1){
   const direction=u>mid+65?-1:u<mid-65?1:Math.random()>.5?1:-1;
   base=clamp(u+direction*(54+Math.random()*(limit-54)),ceiling+gap/2+a+10,floor-gap/2-a-10);
  }
  gates.push({x,n,base,a,gap,center:base,got:false,done:false});
 }
 add(w-49);
 function burst(x,b,f,count=14){
  if(reduce)return;
  for(let i=0;i<count;i++){
   const a=tau*i/count,s=35+Math.random()*105;
   fx.push({x,y:b,vx:cos(a)*s,vy:sin(a)*s-47,time:0,color:i%3?f:'#fffce4'});
  }
 }
 function toast(x,b,text){
  fx.push({x,y:b,vx:12,vy:-46,time:0,text});
 }
 // A single transform ties the visible cloth, the wake and the tap sparks
 // together as the close-up settles into the playfield before gate one.
 function anchor(){
  const launch=koiWind?1-clamp(t/.56,0,1):0;
  const settle=launch*launch*(3-2*launch);
  return {x:cx+(61+6*cos(idleTime*2))*settle,y:y+(10*sin(idleTime*2.5)-5)*settle,scale:scale+.18*settle};
 }
 function tail(){
  const [u,b]=rig.skin(-211,0),a=rig.alpha,p=anchor();
  return {time:t,x:p.x+p.scale*(u*cos(a)-b*sin(a)),y:p.y+p.scale*(u*sin(a)+b*cos(a))};
 }
 function down(){
  if(dying||ended||t-last<.068)return;
  if(koiWind){
   if(t===0)angleIdle=rig.alpha;
   rig.pull(clamp((v+390)/460,.45,1.45));
  }
  last=t;v=-305;
  api.tone(74,.095,.029);api.tone(81,.085,.012,'sine',.04);
  if(!reduce){
   const end=tail();
   burst(end.x,end.y,'#fff9eb',5);
  }
 }
 function hit(g){
  if(invul>0)return;
  if(petals===3){
   invul=1.08;petals=0;status();api.vibrate(13);
   burst(cx,y,'#ffd248',20);toast(cx+25,y-40,'お守り！');
   api.tone(91,.25,.06);api.tone(86,.28,.04,'sine',.09);
   if(g){v=-140;y=clamp(y,g.center-g.gap/2+30,g.center+g.gap/2-18)}
   else {v=-326;y=floor-15}
  }else{
   dying=.52;burst(cx,y,'#ffb4c5',25);api.vibrate(26);
   api.tone(55,.22,.07,'triangle');api.tone(48,.32,.055,'triangle',.09);
  }
 }
 function tick(dt){
  if(ended)return;
  t+=dt;
  for(let i=fx.length-1;i>=0;i--){
   const f=fx[i];f.time+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;
   if(!f.text)f.vy+=174*dt;
   if(f.time>(f.text ? .82 : .58))fx.splice(i,1);
  }
  if(dying){
   if(koiWind){
    const impact=1-dying/.52;
    rig.advance(dt,angle+.78*impact-.24*sin(impact*Math.PI),5,0);
   }
   dying-=dt;
   if(dying<=0){ended=true;api.end(score,passed+'門を突破　桜 '+(score-passed*10)/5+'個')}
   return;
  }
  invul=Math.max(0,invul-dt);
  const speed=147+Math.min(6,Math.floor(passed/8))*11;
  v=Math.min(v+1040*dt,442);y+=v*dt;
  angle+=(clamp(v/620,-.4,.56)-angle)*(1-Math.exp(-13*dt));
  if(y<ceiling){v=Math.max(0,v);y=ceiling}
  if(y>=floor-10){y=floor-10;hit();if(dying)return}
  if(koiWind)rig.advance(dt,angle+angleIdle*Math.exp(-24*t),speed*.048+Math.abs(v)*.007,clamp(v/360,-1,1));
  else rig.advance(dt,angle,0,0); // No looping wave, but the cloth follows the player's turn.
  if(!reduce){
   ribbons.forEach(r=>r.x-=speed*1.9*dt);
   if(!ribbons.length||ribbons[0].time<t-.012){
    ribbons.unshift(tail());
   }
   while(ribbons.length&&ribbons.at(-1).x< -6)ribbons.pop();
  }
  for(const g of gates){
   g.x-=speed*dt;g.center=g.base+g.a*sin(t*1.72+g.n*6.77);
   const d=g.x-cx,dy=y-g.center;
   if(!g.got&&Math.hypot(d,dy)<29){
    g.got=true;const activated=petals===2;
    if(petals<3){petals++;status()}
    score+=5;api.score(score);
    burst(g.x,g.center,'#ffcd4b');toast(cx+56,y-27,activated?'お守り獲得！':'＋5');
    api.tone(77+petals*2,.2,.05);api.tone(89,.2,.035,'sine',.07);
   }
   // Test two soft discs around the head and midsection. The fluttering tail is free.
   for(const offset of [0,21]){
    const dx=d+offset*cos(angle),a=dy-offset*sin(angle);
    if(Math.abs(dx)<(a<0?30:25)&&Math.abs(a)>g.gap/2-8){
     hit(g);if(dying)return;break;
    }
   }
   if(d< -43&&!g.done){
    g.done=true;passed++;score+=10;api.score(score);
    api.tone([72,74,76,79,81][passed%5],.22,.045,'triangle');
    if(passed%8===0&&passed<=48)toast(w/2,y>=h*.4?h*.25:h*.68,'風が強まる！');
   }
  }
  if(gates[0].x< -63)gates.shift();
  if(gates.at(-1).x<w+60-221)add(gates.at(-1).x+221);
 }
 function draw(c){
  const clock=reduce?0:idleTime+t;
  drift(c,w,h,clock,reduce?5:16);
  const haze=grad(c,0,floor-34,0,h,'#ffffff00','#ffe7ef94','#ffd2ddee');
  c.fillStyle=haze;c.fillRect(0,floor-34,w,56);
  c.beginPath();c.moveTo(0,floor);c.lineTo(w,floor);fill(c,null,'#fffef3bc',1.6);
  for(const g of gates){
   const end=g.center-g.gap/2;
   const phase=clock*3.1+g.n*1.94;
   if(reduce)c.drawImage(top,g.x-50,end-h,100,h);
   else{
    // Cloth follows a traveling breeze. The heavier paper lamp swings
    // underneath its crossbar with a lag. Its center moves at most 3 px.
    const dx=u=>3.1*sin(phase+u*.034);
    c.save();c.translate(g.x,end);
    for(let y=58;y<end;y+=29){
     const n=Math.min(29,h-y),d=dx(y);
     c.save();c.globalAlpha=clamp((end-y-n*.5-46)/48,.12,1);
     c.transform(1,0,(d-dx(y+n))/n,1,d,-y);
     c.drawImage(top,0,2*(h-y-n),200,2*n,-50,-n,100,n+.65);
     c.restore();
    }
    c.translate(dx(58),-58);c.rotate(.068*sin(phase+.48));
    c.drawImage(top,0,2*(h-58),200,116,-50,0,100,58);
    const glow=c.createRadialGradient(0,30,2,0,30,30);
    glow.addColorStop(0,'#fff3ad66');glow.addColorStop(1,'#fff4ca00');
    c.globalAlpha=.68+.3*cos(phase*1.7);
    c.fillStyle=glow;c.fillRect(-30,0,60,60);
    c.restore();
   }
   c.drawImage(bottom,g.x-50,g.center+g.gap/2,100,h);
   if(!g.got){
    oval(c,g.x,g.center,15,15,'#ffefb7','#b77528',1.45);
    flower(c,g.x,g.center,12.4,'#ed4768','#ffb158',clock*.65);
    glitter(c,g.x+10,g.center-10,reduce?4:5+3*cos(clock*5),'#fffde6');
   }
  }
  for(let j=-1;j<=1&&ribbons.length>1;j++){
   c.beginPath();
   let prev;
   ribbons.forEach(({x,y},i)=>{
    const b=y+j*(3+i*.23)+sin(t*9-i*.45)*i*.21;
    if(!i)c.moveTo(x,b);
    else c.quadraticCurveTo(prev.x,prev.b,(prev.x+x)*.5,(prev.b+b)*.5);
    prev={x,b};
   });
   fill(c,null,grad(c,0,0,cx-54,0,'#ffffff00',petals===3?'#ffe999':j===0?'#ffd6a0b0':'#ffffffe3'),j===0?2.6:1.6);
  }
  if(petals===3||invul>0){
   const x=cx-20*cos(angle),b=y-20*sin(angle);
   oval(c,x,b,43,43,'#fff6ba44','#fffbd7',2);
   oval(c,x,b,45,45,null,'#ffb938',1);
   for(let i=0;i<3;i++){const a=i*tau/3+(reduce?0:t*1.8);flower(c,x+cos(a)*43,b+sin(a)*43,5.4,'#ff98b3')}
  }
  c.save();if(dying)c.globalAlpha=.72;
  const recoil=dying&&koiWind?1-dying/.52:0;
  const pose=anchor();
  streamer(c,pose.x-14*recoil,pose.y+30*recoil*recoil-9*sin(recoil*Math.PI),pose.scale,rig.alpha,0,rig);c.restore();
  for(const f of fx){
   c.save();c.globalAlpha=1-(f.time/(f.text ? .82 : .58))**2;
   if(f.text){
    c.lineJoin='round';c.lineWidth=3.8;c.font='bold 18px sans-serif';c.textAlign='center';
    c.strokeStyle='#602331';c.fillStyle='#fff8c9';c.strokeText(f.text,f.x,f.y);c.fillText(f.text,f.x,f.y);
   }else glitter(c,f.x,f.y,5*(1-f.time/.58),f.color);
   c.restore();
  }
 }
 return {draw,down,idle,update(dt){while(dt>0&&!ended){const s=Math.min(dt,1/100);tick(s);dt-=s}},move(){},up(){},cancel(){}};
};
})();
