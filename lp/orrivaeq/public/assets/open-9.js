// Discovery is independent of the game socket. Only public hosts announce.
window.openGrid = (() => {
 const el=id=>document.getElementById(id)
 const topic='realtime:orrivaeq-open-9',rooms=new Map()
 let api,ws,joined=false,ref=1,interval,retry,timeout,search=false,publicRoom=false,offer=null,last=0,started=0
 let pong=0
 function name(code){
  const colors=['紅','紺','金','銀','紫','白','碧','黒']
  const animals=['ハヤブサ','オオカミ','イルカ','ツバメ','シャチ','キツネ','ヒョウ','タカ','カワセミ','クロネコ','ライオン','リス']
  const n=[...code].reduce((x,c)=>(31*x+c.charCodeAt(0))>>>0,0)
  return colors[n%8]+'の'+animals[(n>>>3)%12]+' '+(10+(n>>>8)%90)
 }
 function send(event,payload={},channel=topic){
  if(ws?.readyState===1&&ws.bufferedAmount<64000)ws.send(JSON.stringify({topic:channel,event,payload,ref:String(ref++)}))
 }
 function cast(data){if(joined)send('broadcast',{type:'broadcast',event:'grid',payload:data})}
 function announce(){
  if(!joined||!offer)return
  cast(offer);last=Date.now()
 }
 function draw(expire=false){
  if(!search)return
  const list=el('openList')
  if(expire)for(const [key,row] of rooms)if(Date.now()-row.at>15500){row.button.remove();rooms.delete(key)}
  const label=!joined?(retry?'再接続中…':'接続中…'):rooms.size?rooms.size+' 部屋':Date.now()-started<2200?'検索中…':'募集中の部屋はありません'
  if(el('openState').textContent!==label)el('openState').textContent=label
  if(list.hidden===!!rooms.size)list.hidden=!rooms.size
 }
 function receive(data){
  if(!data||!joined)return
  if(data.ask===1){if(Date.now()-last>550)announce();return}
  if(!search||typeof data.code!=='string'||!api.valid.test(data.code))return
  const {code,count}=data
  let row=rooms.get(code)
  if(count===0){row?.button.remove();rooms.delete(code);draw();return}
  if(!Number.isInteger(count)||count<1||count>3)return
  if(!row){
   if(rooms.size>=64)return
   const button=document.createElement('button'),title=document.createElement('strong'),num=document.createElement('span'),go=document.createElement('b')
   const i=+code[0]
   title.textContent=i===4?'鬼ごっこ · 街':'レース · '+api.courses[i][1]
   const sub=document.createElement('small')
   sub.textContent=name(code)
   title.append(sub)
   button.style.borderLeftColor=i===4?'#eeae75':api.courses[i][3]
   go.textContent='参加 ›'
   button.append(title,num,go)
   button.onclick=()=>{
    if(!joined||Date.now()-row.at>15500){draw(true);return}
    if(i!==4&&i!==api.current){
     const url=new URL(api.url(i));url.hash='open='+code;location.assign(url.href)
    }else enter(code)
   }
   row={button,num};rooms.set(code,row);el('openList').append(button)
  }
  row.at=Date.now();row.num.textContent=count+' / 4';draw()
 }
 function note(){
  if(!publicRoom)return
  el('openNote').textContent=search?'':!offer?'自由参加 · 募集停止中':joined?'自由参加 · 募集中':'自由参加 · 一覧に接続中…'
 }
 function connect(){
  if(ws||(!search&&!offer))return
  retry=null;ref=1
  const socket=ws=new WebSocket(api.endpoint)
  timeout=setTimeout(()=>socket.close(),12000)
  socket.onopen=()=>{if(ws===socket)send('phx_join',{config:{broadcast:{self:false,ack:false},presence:{key:'',enabled:false},postgres_changes:[],private:false}})}
  socket.onmessage=e=>{
   if(ws!==socket)return
   let msg;try{msg=JSON.parse(e.data)}catch{return}
   if(msg?.topic==='phoenix'&&msg.event==='phx_reply'){pong=Date.now();return}
   if(msg?.topic!==topic)return
   if(msg.event==='phx_reply'&&msg.ref==='1'&&msg.payload?.status==='ok'){
    clearTimeout(timeout);joined=true;pong=started=Date.now()
    if(search)cast({ask:1});else announce()
    note();draw()
   }else if(msg.event==='broadcast')receive(msg.payload?.payload)
   else if(['phx_error','phx_close','phx_reply'].includes(msg.event)&&msg.payload?.status!=='ok')socket.close()
  }
  socket.onclose=()=>{
   if(ws!==socket)return
   clearTimeout(timeout);ws=null;joined=false;rooms.clear();el('openList').replaceChildren()
   retry=setTimeout(connect,2800);draw();note()
  }
  let beats=0
  clearInterval(interval)
  interval=setInterval(()=>{
   if(joined&&Date.now()-pong>27500){socket.close();return}
   if(++beats%12===0)send('heartbeat',{},'phoenix')
   if(Date.now()-last>=5000)announce()
   draw(true)
  },1000)
 }
 function stop(){
  if(offer)cast({code:offer.code,count:0})
  clearInterval(interval);clearTimeout(timeout);clearTimeout(retry)
  retry=null;offer=null;joined=false;search=false
  ws?.close();ws=null;rooms.clear();el('openList').replaceChildren()
 }
 function tab(open){
  stop();search=open
  el('openTab').setAttribute('aria-pressed',open)
  el('privateTab').setAttribute('aria-pressed',!open)
  el('joinLine').hidden=open;el('openBrowse').hidden=!open
  el('hostCar').textContent='車両 '+api.car()+' で参加　·　'+(open?'誰でも参加できます':'招待した人だけで対戦')
  el('hostRace').firstChild.textContent=open?'レースを募集':'レースを作る'
  el('hostTag').firstChild.textContent=open?'鬼ごっこを募集':'鬼ごっこを作る'
  if(open){draw();connect()}
 }
 function enter(code,host=false){
  stop();publicRoom=true;el('openNote').hidden=false;el('joinLine2').hidden=true
  api.enter(code,host)
 }
 return {
  init(config){
   api=config
   el('openTab').onclick=()=>tab(true);el('privateTab').onclick=()=>tab(false)
   function create(i){
    const code=i+api.random()
    if(search)enter(code,true);else api.enter(code,true)
   }
   el('hostRace').onclick=()=>create(api.current);el('hostTag').onclick=()=>create(4)
   const code=location.hash.slice(6)
   if(location.hash.startsWith('#open=')&&api.valid.test(code)&&+code[0]===api.current){
    history.replaceState(null,'',location.pathname+location.search);enter(code)
   }
   document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&(search||offer)&&joined){
     if(Date.now()-pong>27500)ws.close()
     else if(search){draw(true);cast({ask:1})}else announce()
    }
   })
   window.addEventListener('pagehide',stop)
   window.addEventListener('pageshow',e=>{if(e.persisted&&!el('social').hidden&&!el('chooseRoom').hidden&&el('joinLine').hidden)tab(true)})
  },
  choose(error){
   const open=error?publicRoom:true
   publicRoom=false;el('openNote').hidden=true;el('joinLine2').hidden=false
   el('sTop').textContent='ONLINE　/　2–4 PLAYERS';el('sTitle').textContent='オンライン対戦';tab(open)
  },
  status(s,code){
   if(!publicRoom)return
   el('sTop').textContent='部屋名　/　'+name(code)
   if(!s.host){el('openNote').textContent='自由参加 · '+(s.players.length>1?'参加中':'接続中…');return}
   if(s.connected&&s.players.length<4&&!s.players.some(p=>p.busy)){
    if(offer?.count!==s.players.length){offer={code,count:s.players.length};connect();announce()}
    if(s.players.length===1)el('lobbyNote').textContent='参加者を待っています。2〜4人でスタートできます。'
   }else if(offer)stop()
   note()
  },
  get rated(){return publicRoom},stop
 }
})()
