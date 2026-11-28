/* BRAWL: SMALL WORLD — オンラインの相手さがし・ルーム
   ・Presence で「いま待っている人」を本当の人数だけ数える（ニセの人数は出さない）
   ・いちばん早く待ちはじめた人がホスト。ホストが試合の設定（マップ・チーム・CPU補充）を決めて 'go' を送る
   find({sb, queue, me, onWait(list), onMatch({role,net,cfg,leave}), onFail(msg)}) → {cancel(), startNow()}
   party({sb, code, me, onList(list,isHost), onMatch, onFail}) → {cancel(), start(mode)}  （フレンドとのルーム） */
(function(){
const Q={duel:{max:2,auto:0},boss:{max:2,auto:8},team:{max:6,auto:15}};
function room(sb,id,me,isHost,expect,mkCfg,onMatch,onFail){
  const net={role:isHost?'host':'guest',onmsg:null,send(o){try{ch.send({type:'broadcast',event:'m',payload:o})}catch(e){}}};
  let started=false,hiT=null,failT=null,seen={};seen[me.id]=me;
  const ch=sb.channel('brawl:room:'+id,{config:{broadcast:{self:false,ack:false}}});
  const leave=()=>{clearInterval(hiT);clearTimeout(failT);try{sb.removeChannel(ch)}catch(e){}};
  const go=()=>{if(started)return;started=true;clearInterval(hiT);clearTimeout(failT);const cfg=mkCfg(Object.values(seen));net.send({t:'go',cfg});onMatch({role:'host',net,cfg,leave,room:id})};
  ch.on('broadcast',{event:'m'},({payload:m})=>{if(!m)return;
    if(m.t==='hi'){if(m.p)seen[m.p.id]=m.p;if(isHost&&!started&&expect.every(x=>seen[x]))go();return}
    if(m.t==='go'){if(!isHost&&!started){started=true;clearInterval(hiT);clearTimeout(failT);onMatch({role:'guest',net,cfg:m.cfg,leave,room:id})}return}
    net.onmsg&&net.onmsg(m)});
  ch.subscribe(st=>{if(st!=='SUBSCRIBED')return;if(isHost&&expect.every(x=>seen[x])){go();return}const hi=()=>net.send({t:'hi',p:me});hi();hiT=setInterval(hi,350)});
  failT=setTimeout(()=>{if(started)return;if(isHost&&Object.keys(seen).length>=1&&expect.length>1&&Object.keys(seen).length>1)go();else{leave();onFail&&onFail('相手とつながりませんでした')}},isHost?6000:9000);
  return {leave}}
// ホストが決める試合の設定（人が足りないぶんは CPU）
function makeCfg(mode,humans,hostId,opt){const R=window.BRAWL_RULES,C=window.BRAWL_CHARS,CPU=window.BRAWL_CPU,M=R.MODES[mode],td=R.today();
  const players=[];const per=[M.team[0],M.team[1]];
  const hs=humans.slice().sort((a,b)=>(a.id===hostId?-1:b.id===hostId?1:0));
  hs.forEach((h,i)=>{let team=0;if(mode==='duel')team=i%2;else if(mode==='team')team=(opt&&opt.party)?0:i%2;players.push({id:h.id,name:h.name,ch:C[h.ch]?h.ch:'piko',skin:h.skin||'me',lv:h.lv||1,team,host:h.id===hostId})});
  const pool=window.BRAWL_ORDER;let n=0;
  for(let t=0;t<2;t++){while(players.filter(p=>p.team===t).length<per[t]){const ch=pool[(n*3+t*5+Math.floor(Math.random()*10))%pool.length];players.push({id:'cpu'+t+'_'+n,name:'CPU・'+C[ch].n,ch,team:t,cpu:true,pers:CPU.PERS_KEYS[n%4],diff:'normal'});n++}}
  return {mode,players,map:mode==='boss'?'garden':td.map,boss:td.boss,rule:null}}
function find(o){
  const sb=o.sb,me=o.me,q=Q[o.queue]||Q.duel;let done=false,mm=null,rm=null,list=[],t0=Date.now(),autoT=null;
  const cleanup=()=>{if(mm){try{mm.untrack();sb.removeChannel(mm)}catch(e){}mm=null}clearInterval(autoT)};
  function cancel(){done=true;cleanup();if(rm)rm.leave()}
  function launch(group){const hostId=group[0].id,id=hostId.slice(0,8)+'-'+Date.now().toString(36);
    mm.send({type:'broadcast',event:'match',payload:{room:id,host:hostId,ids:group.map(x=>x.id)}});cleanup();
    rm=room(sb,id,me,true,group.map(x=>x.id),hs=>makeCfg(o.queue,hs,hostId),m=>{if(!done)o.onMatch(m)},o.onFail)}
  mm=sb.channel('brawl:mm:'+o.queue,{config:{presence:{key:me.id},broadcast:{self:false}}});
  mm.on('presence',{event:'sync'},()=>{if(done||rm||!mm)return;
    list=Object.values(mm.presenceState()).map(a=>a&&a[0]).filter(Boolean).sort((a,b)=>a.t-b.t||(a.id<b.id?-1:1));o.onWait&&o.onWait(list);
    if(list[0]&&list[0].id===me.id&&list.length>=q.max)launch(list.slice(0,q.max))});
  mm.on('broadcast',{event:'match'},({payload:p})=>{if(done||rm||!p)return;if((p.ids||[]).includes(me.id)&&p.host!==me.id){cleanup();rm=room(sb,p.room,me,false,[],null,m=>{if(!done)o.onMatch(m)},o.onFail)}});
  mm.subscribe(st=>{if(st==='SUBSCRIBED'&&mm)mm.track(Object.assign({t:Date.now()},me))});
  if(q.auto)autoT=setInterval(()=>{if(done||rm||!mm)return;if(list.length>=2&&list[0].id===me.id&&Date.now()-list[0].t>q.auto*1000)launch(list.slice(0,q.max))},1000);
  return {cancel,count:()=>list.length}}
function party(o){
  const sb=o.sb,me=o.me;let done=false,rm=null,list=[],host=null;
  const ch=sb.channel('brawl:party:'+o.code,{config:{presence:{key:me.id},broadcast:{self:false}}});
  const cleanup=()=>{try{ch.untrack();sb.removeChannel(ch)}catch(e){}};
  ch.on('presence',{event:'sync'},()=>{if(done||rm)return;list=Object.values(ch.presenceState()).map(a=>a&&a[0]).filter(Boolean).sort((a,b)=>a.t-b.t||(a.id<b.id?-1:1));host=list[0]?list[0].id:null;o.onList&&o.onList(list,host===me.id)});
  ch.on('broadcast',{event:'start'},({payload:p})=>{if(done||rm||!p)return;if((p.ids||[]).includes(me.id)){cleanup();rm=room(sb,p.room,me,false,[],null,m=>{if(!done)o.onMatch(m)},o.onFail)}});
  ch.subscribe(st=>{if(st==='SUBSCRIBED')ch.track(Object.assign({t:Date.now()},me))});
  function start(mode){if(host!==me.id||!list.length)return false;const M=window.BRAWL_RULES.MODES[mode],max=M.team[0]+M.team[1];const group=list.slice(0,mode==='duel'?2:mode==='boss'?2:6);
    if(mode==='duel'&&group.length<2)return false;const id='p'+o.code+'-'+Date.now().toString(36);ch.send({type:'broadcast',event:'start',payload:{room:id,ids:group.map(x=>x.id)}});cleanup();
    rm=room(sb,id,me,true,group.map(x=>x.id),hs=>makeCfg(mode,hs,me.id,{party:true}),m=>{if(!done)o.onMatch(m)},o.onFail);return true}
  return {cancel(){done=true;cleanup();if(rm)rm.leave()},start}}
window.BRAWL_ONLINE={find,party,makeCfg,Q,room};
})();
