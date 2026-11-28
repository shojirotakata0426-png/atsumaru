/* BRAWL: SMALL WORLD — CPU の動き
   CPU は名前に必ず「CPU」とつけて表示する（人間のふりはしない）。
   強さ（DIFF）と性格（PERS）の組み合わせで動きが変わる。 */
(function(){
const DIFF={
  easy:{n:'かんたん',err:.32,react:.55,fireGap:.9,dmg:.7,lead:0,tro:3},
  normal:{n:'ふつう',err:.16,react:.32,fireGap:.55,dmg:.9,lead:.5,tro:6},
  hard:{n:'むずかしい',err:.07,react:.18,fireGap:.3,dmg:1,lead:.9,tro:9}
};
const PERS={
  bal:{n:'バランス',want:.72,low:.35,bush:.15},
  aggro:{n:'つっこみ',want:.42,low:.18,bush:0},
  sniper:{n:'スナイパー',want:.95,low:.5,bush:.1},
  sneak:{n:'まちぶせ',want:.6,low:.4,bush:.85}
};
const PERS_KEYS=Object.keys(PERS);
function path(B,fx,fy,tx,ty){const W=B.cols,H=B.rows,T=32;const s=[Math.floor(fx/T),Math.floor(fy/T)],g=[Math.max(0,Math.min(W-1,Math.floor(tx/T))),Math.max(0,Math.min(H-1,Math.floor(ty/T)))];
  if(s[0]===g[0]&&s[1]===g[1])return null;const prev=new Int32Array(W*H).fill(-1),q=[s[1]*W+s[0]];prev[q[0]]=q[0];
  for(let qi=0;qi<q.length;qi++){const c=q[qi],cx=c%W,cy=(c/W)|0;if(cx===g[0]&&cy===g[1])break;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const n=ny*W+nx;if(prev[n]>=0||B.block(nx,ny))continue;prev[n]=c;q.push(n)}}
  let c=g[1]*W+g[0];if(prev[c]<0)return null;const st=s[1]*W+s[0];let step=c;while(prev[step]!==st&&step!==st){step=prev[step]}
  return {x:(step%W)*T+16,y:((step/W)|0)*T+16}}
function steer(B,f,tx,ty){if(!B.los(f.x,f.y,tx,ty,true)){const n=path(B,f.x,f.y,tx,ty);if(n){tx=n.x;ty=n.y}}const gx=tx-f.x,gy=ty-f.y,gd=Math.hypot(gx,gy);return gd<6?{mx:0,my:0}:{mx:gx/gd,my:gy/gd}}

function think(f,B,dt){
  const D=DIFF[f.diff||B.diff]||DIFF.normal,P=PERS[f.pers]||PERS.bal;if(f.dead)return{mx:0,my:0};
  if(f.pers==='dummy')return{mx:0,my:0};
  const ai=f.ai||(f.ai={t:0,goal:null,strafe:1,fireT:.6,seenT:-9,lx:0,ly:0,roam:null,tg:null});
  ai.t-=dt;ai.fireT-=dt;
  const e=B.target(f);const st=f.st;
  if(e){ai.seenT=B.time;ai.lx=e.x;ai.ly=e.y;ai.tg=e}
  const tg=e||ai.tg,dx=tg?tg.x-f.x:0,dy=tg?tg.y-f.y:0,dist=Math.hypot(dx,dy)||1,los=!!e&&B.los(f.x,f.y,e.x,e.y);
  const low=f.hp<f.max*P.low,want=st.rg*P.want;
  // 撃つ（投げるキャラは壁ごしでも撃つ）
  if(f.pers==='walker'){if(ai.t<=0||!ai.roam){ai.t=1.2;ai.roam=B.randomOpen()}return steer(B,f,ai.roam.x,ai.roam.y)}
  const vis=!e||!B.onScreen||B.onScreen(f,e);
  if(e&&vis&&(los||st.lob)&&dist<st.rg*.95&&ai.fireT<=0&&B.time-ai.seenT<D.react+1){
    const tt=dist/(st.bs||500);const ax=e.x+(e.vx||0)*tt*D.lead,ay=e.y+(e.vy||0)*tt*D.lead;
    const ang=Math.atan2(ay-f.y,ax-f.x)+(Math.random()*2-1)*D.err;const sr=st.su.rg||st.rg;
    if(f.sc>=st.superNeed&&(st.su.kind==='heal'?f.hp<f.max*.6:st.su.kind==='stealth'||st.su.kind==='jump'?low:dist<sr*.85)){B.fire(f,'super',ang,dist)}
    else if(f.ammo>=1){B.fire(f,'attack',ang,dist);ai.fireT=D.fireGap+Math.random()*.35}}
  if(ai.t<=0){ai.t=.25+Math.random()*.2;
    if(low&&e&&dist<st.rg*1.3){const bush=B.nearestBush(f,e);ai.goal=bush||{x:f.x-dx/dist*120,y:f.y-dy/dist*120}}
    else if(tg&&B.time-ai.seenT<4){if(!los&&!st.lob||dist>want+40||!vis)ai.goal={x:ai.lx,y:ai.ly};else if(dist<want-60)ai.goal={x:f.x-dx/dist*90,y:f.y-dy/dist*90};else{if(Math.random()<.3)ai.strafe*=-1;ai.goal={x:f.x-dy/dist*80*ai.strafe,y:f.y+dx/dist*80*ai.strafe}}}
    else if(Math.random()<P.bush){ai.goal=B.nearestBush(f,f)||ai.goal}
    else{const lead=B.leader(f);if(lead&&Math.hypot(lead.x-f.x,lead.y-f.y)>110)ai.goal={x:lead.x+(Math.random()*60-30),y:lead.y+40};
      else{if(!ai.roam||Math.hypot(ai.roam.x-f.x,ai.roam.y-f.y)<40)ai.roam=B.randomOpen();ai.goal=ai.roam}}}
  if(!ai.goal)return{mx:0,my:0};return steer(B,f,ai.goal.x,ai.goal.y)}
window.BRAWL_CPU={think,steer,DIFF,PERS,PERS_KEYS};
})();
