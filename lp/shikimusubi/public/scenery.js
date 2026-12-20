/* Distant elements share the game's clock. Sky and water never intercept touches. */
window.Festival.scenery=function(season,height){
 const tau=Math.PI*2, {sin,cos}=Math;
 let t=0;
 function swallow(c,x,y,s,q){
  // Two wing joints, folded during the downstroke.
  const rise=sin(q),wrist=3.3*rise,tip=10*sin(q-.62);
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(.12*sin(q*.12));
  c.fillStyle='#15325e';
  c.beginPath();c.moveTo(-7,-2.6);c.lineTo(-3,0);
  c.quadraticCurveTo(1,-1.6,4,-1.2);c.lineTo(7,0);c.lineTo(4,.5);
  c.quadraticCurveTo(0,2,-3,.45);c.lineTo(-7,3);c.lineTo(-5,0);c.fill();
  for(const side of [-1,1]){
   c.beginPath();c.moveTo(3,0);c.quadraticCurveTo(.8,wrist+side*2,-1,wrist+side*2);
   c.lineTo(-8,tip+side*2.7);c.quadraticCurveTo(-4,wrist*.64+side*2,-2,.2);c.fill();
  }
  c.restore();
 }
 function sky(c,menu){
  if(!menu)return;
  const x=((t+3.6)%18)*34-50;
  if(x>500)return;
  c.globalAlpha=.84;
  for(let j=0;j<3;j++)swallow(c,x-j*16,height*(.245+.009*sin(.97*t-j*.5))+[0,8,-6][j],[.91,.71,.55][j],t*11+2.4*j);
 }
 function water(c,autumn,menu){
  // Short, broken flecks of reflected lantern or evening sunlight.
  const x=autumn?153:89,y=height*(autumn?.407:.13);
  c.fillStyle=autumn?'#ffbb77':'#ffae51';
  for(let j=0;j<36;j++){
   const r=(j*.618)%1,angle=t*(1+r)+j*2.3,spread=12+29*r;
   const u=(autumn?x:[x,209,328][j%3])+spread*sin(j*107.7)+4*sin(angle);
   const v=y+(autumn?0:(j%3)*height*.042)+r*height*(autumn?.29:.129)+1.4*sin(angle*1.6);
   const k=(1-r)*(.5+.5*cos(angle*2));
   c.globalAlpha=k*(menu?.57:.34);
   c.fillRect(u-5*k,v,1+10*k,.7+.63*k);
  }
  if(autumn||!menu)return;
  c.strokeStyle='#b1f9ff';c.lineWidth=.85;
  for(let j=0;j<12;j++){
   const p=(t*(.09+(j%4)*.012)+j*.227)%1;
   const bx=195+((j%2)*2-1)*(115+48*sin(j*72)+5*sin(20*p+j));
   const by=height*(.685-.46*p);
   c.globalAlpha=.49*sin(p*Math.PI);
   c.beginPath();c.arc(bx,by,1.6+1.2*cos(j)+p,0,tau);c.stroke();
  }
 }
 function village(c){
  // Log fires, woodsmoke rising on a crosswind and slow glints in the night sky.
  const b=.5+.5*sin(t*2.31+.41*sin(t*5.34));
  for(const [x,y] of [[104,.314],[224,.302],[311,.318]]){
   c.globalAlpha=.12+b*.11;
   const light=c.createRadialGradient(x,height*y,0,x,height*y,23);
   light.addColorStop(0,'#ffd97b');light.addColorStop(1,'#ffbf5300');
   c.fillStyle=light;c.fillRect(x-23,height*y-23,46,46);
  }
  c.fillStyle='#e2eaff';
  for(let j=0;j<18;j++){
   const p=(j/18+t*.165)%1;
   const x=219-30*p+4*p*sin(p*11-t*1.4),y=height*(.266-.094*p);
   c.globalAlpha=.063*(1-p);
   c.beginPath();c.ellipse(x,y,2+11*p,2+6*p,.38,0,tau);c.fill();
  }
  const phase=(t+3)%12;
  if(phase>1.12)return;
  const x=318-186*phase,y=height*(.052+.122*phase);
  const tail=c.createLinearGradient(x,y,x+52,y-height*.034);
  tail.addColorStop(0,'#fffdee');tail.addColorStop(1,'#a5e4ff00');
  c.globalAlpha=.81*sin(phase*Math.PI/1.12);
  c.beginPath();c.moveTo(x,y);c.lineTo(x+52,y-height*.034);c.strokeStyle=tail;c.lineWidth=1.1;c.stroke();
  c.beginPath();c.arc(x,y,1.35,0,tau);c.fill();
 }
 return {advance(dt){t+=dt},draw(c,menu){
  c.save();
  if(season===0)sky(c,menu);
  else if(season===3)village(c);
  else water(c,season===2,menu);
  c.restore();
 }};
};
