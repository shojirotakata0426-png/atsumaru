/* Q47 running display. The simulator owns clocks, scores, steering and playback. */
(() => {
  'use strict'
  const by = id => document.getElementById(id)
  const put = (el, text) => { if (el.textContent !== String(text)) el.textContent = text }
  const add = (el, where, html) => by(el).insertAdjacentHTML(where,html)
  add('clock','afterbegin',`<div id="timing9">
    <span id="position9"><strong id="place9"></strong><small id="field9"></small></span>
    <span id="lap9"></span><span id="wet9" hidden>雨</span>
  </div>`)
  by('clock').append(by('condition'))
  add('clock','beforeend','<ol id="tower9" hidden></ol>')
  const tower=by('tower9'), ranking=Array.from({length:5},()=>{
    const item=document.createElement('li')
    item.innerHTML='<strong></strong><span></span><small></small>'
    tower.append(item)
    return item
  })
  let nextBoard=0, priorRank=-1
  const finished=new WeakMap()
  function leaderboard(cars,slots,names,online,rank,total,finishLine){
    if(!cars||cars.length<2||rank==null||!Number.isFinite(+rank)){show(tower,false);return}
    show(tower,true)
    const now=performance.now()
    if(now<nextBoard&&priorRank===rank)return
    nextBoard=now+170;priorRank=rank
    // For remote play the host decides our position. Avoid presenting a
    // projected order of the other cars as authoritative while packets arrive.
    for(const car of cars)if(car.s>=finishLine&&!finished.has(car))finished.set(car,now)
    const rivals=cars.map((c,i)=>i).slice(1).sort((i,j)=>
      ((finished.get(cars[i])??Infinity)-(finished.get(cars[j])??Infinity))||cars[j].s-cars[i].s)
    rivals.splice(Math.max(0,rank-1),0,0)
    const visible=Math.min(total||cars.length,3)
    const start=Math.max(0,Math.min(rivals.length-visible,rank-2))
    ranking.forEach((li,index)=>{
      const place=start+index,i=rivals[place]
      show(li,i!=null&&index<visible)
      if(li.hidden)return
      li.classList.toggle('self9',i===0)
      put(li.children[0],place+1)
      const player=online?'P'+((slots?.[i]??i)+1):names?.[i]||'CPU '+i
      put(li.children[1],i===0?(online?player+' 自分':'自分'):player)
      const gap=Math.round(Math.abs(cars[i].s-cars[0].s))
      put(li.children[2],!i?'':finished.has(cars[i])?'完走':(place<rank-1?'前 ':'後 ')+gap+'m')
    })
  }
  add('hud','beforeend',`<div id="nav9" hidden>
    <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 28v-7c0-7 3-11 10-11h10M20 3l7 7-7 7"/></svg>
    <span><strong id="dist9"></strong><small id="target9"></small></span>
  </div>
  <div id="grid9" hidden><span></span><span></span><span></span></div>
  <div id="launch9" hidden></div>`)
  add('instruments','afterbegin',`<div id="power9" hidden></div>
  <svg id="dial9" viewBox="0 0 200 106" aria-hidden="true">
    <path class="dialTrack9" d="M8 101A92 92 0 0 1 192 101" />
    <path class="dialHot9" d="M181.25 57.85A92 92 0 0 1 192 101" />
    <path id="tach9" d="M8 101A92 92 0 0 1 192 101" pathLength="100" stroke-dasharray="100" />
    <path class="dialMarks9" d="M8 101A92 92 0 0 1 192 101" pathLength="100" stroke-dasharray=".65 2.475"/>
    <path class="dialFace9" d="M18 101A82 82 0 0 1 182 101" />
  </svg>`)
  add('instruments','beforeend','<div id="rpm9"></div>')
  const dial=by('dial9')
  for(let i=1;i<=8;i++){
    const n=document.createElementNS('http://www.w3.org/2000/svg','text')
    const a=Math.PI*i/8.4
    n.setAttribute('x',100-70*Math.cos(a));n.setAttribute('y',104-70*Math.sin(a))
    n.textContent=i;dial.append(n)
  }
  const spin=by('rpm9')
  const hud=by('hud'), elapsed=by('elapsed'), place=by('place9'), field=by('field9'), lapBox=by('lap9'), wet=by('wet9')
  const nav=by('nav9'), dist=by('dist9'), target=by('target9'), tach=by('tach9'), power=by('power9')
  const throttle=hud.querySelector('[data-drive="throttle"]'), light=by('grid9'), launch=by('launch9')
  const modeNames={solo:'TIME',trial:'PTS'}
  const mobile=()=>document.body.classList.contains('mobile')
  for(const [key,label] of [['throttle','アクセル'],['brake','ブレーキ'],['drift','ドリフト']]){
    hud.querySelector('[data-drive="'+key+'"]').setAttribute('aria-label',label)
  }
  // Leave the existing simulation's labels and controls available to other integrations.
  const show=(el,on)=>{if(el.hidden===!!on)el.hidden=!on}
  let priorRPM=-1, priorLaunch=''
  window.hud9=({car:c,cars,slots,names,track,mode,lap,laps,rank,total,online,weather})=>{
    if(!c)return
    const counting=document.body.dataset.state==='countdown', racing=online||mode==='race', trial=!online&&mode==='trial'
    const rpm=Math.round(Math.min(1,Math.max(0,c.rpm/8400||0))*100)
    put(spin,Math.round((c.rpm||0)/50)*50+' rpm')
    if(priorRPM!==rpm){tach.style.strokeDashoffset=100-rpm;tach.classList.toggle('hot9',rpm>=85);priorRPM=rpm}
    if(racing)leaderboard(cars,slots,names,online,rank,total,(track?.length||Infinity)*(laps||1));else show(tower,false)
    put(place,racing?rank||'–':trial?Math.floor(c.driftPts+c.bank):modeNames.solo)
    put(field,racing?'/ '+total:trial?modeNames.trial:'ATTACK')
    put(lapBox,'LAP '+(lap||1)+' / '+(laps||1))
    show(wet,weather==='rain')
    hud.classList.toggle('critical9',c.hp<35)
    hud.classList.toggle('bank9',!!c.bank&&!c.wreck&&!c.hit)
    hud.classList.toggle('solo9',!racing&&!trial)
    hud.classList.toggle('trial9',trial)
    const auto=throttle.textContent==='AUTO', start=counting||!!c.needsLaunch
    const launchText=start&&!c.wreck?(counting?'GOで':'')+(auto?(mobile()?'AUTO か左右をタップ':'↑ または左右キー'):(mobile()?'GAS を長押し':'↑ キーで加速')):''
    if(priorLaunch!==launchText){
      put(launch,launchText);show(launch,launchText)
      hud.classList.toggle('launch9',!!launchText)
      priorLaunch=launchText
    }
    show(light,counting)
    if(counting){
      const n=Math.min(3,Math.max(1,Number(by('count').textContent)))
      if(light.dataset.n!==String(n))light.dataset.n=n
    }
    const turn=c.corner
    const guide=turn&&!start&&!c.wreck&&turn.distance>=0&&turn.distance<=Math.max(130,c.v*4)&&Number.isFinite(turn.speed)
    show(nav,guide)
    if(guide){
      nav.classList.toggle('left9',turn.dir<0)
      nav.classList.toggle('braking9',c.v*3.6>turn.speed+8)
      put(dist,Math.round(turn.distance)+' m')
      put(target,'目安 '+Math.round(turn.speed)+' km/h')
    }
    const link=c.linkAge>0, boost=c.boost>.015, drafting=c.draft>.04, active=(link||boost||drafting)&&!start&&!c.wreck
    show(power,active)
    if(active){
      put(power,link?'LINK ×'+c.links:boost?'BOOST':'SLIPSTREAM')
      power.style.setProperty('--level',Math.min(1,link?c.linkAge/.7:boost?c.boost:c.draft))
      power.classList.toggle('boost9',boost)
    }
  }
  // Results actions remain within reach when the timing sheet extends past one screen.
  for(const id of ['paused','result']){
    const panel=by(id),actions=document.createElement('section')
    actions.className='finishActions9'
    actions.append(...panel.querySelectorAll(':scope>button'),...panel.querySelectorAll(':scope>a'))
    panel.append(actions)
  }
  const observer=new MutationObserver(()=>{
    const state=document.body.dataset.state
    if(state==='paused'||state==='result'){
      const panel=by(state)
      panel.scrollTop=0
      if(state==='paused')put(by('pauseTime9'),elapsed.textContent)
    }
  })
  add('paused','afterbegin','<span id="pauseTime9"></span>')
  observer.observe(document.body,{attributes:true,attributeFilter:['data-state']})
})()

;(() => {
  const $=id=>document.getElementById(id)
  // Mirror pedal bank and steering as groups, never the actual steer direction.
  const inputs=[['mirrorPads9','左手でペダル操作'],['bigPads9','操作ボタンを大きく']]
  if(typeof navigator.vibrate==='function')inputs.push(['pulsePads9','ボタンを押すと振動'])
  const load=id=>{try{return localStorage.getItem('q47.hud.'+id)==='1'}catch{return false}}
  for(const [id,title] of inputs){
    const label=document.createElement('label'),input=document.createElement('input')
    input.id=id;input.type='checkbox';input.checked=load(id)
    label.className='padSetting9';label.append(title,input);$('save').before(label)
    const apply=()=>$('hud').classList.toggle(id,input.checked)
    apply()
    input.addEventListener('change',()=>{
      apply()
      try{localStorage.setItem('q47.hud.'+id,input.checked?'1':'0')}catch{}
    })
  }
  $('touch').addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'||!e.target.closest('button')||!$('hud').classList.contains('pulsePads9'))return
    try{navigator.vibrate(12)}catch{}
  },{passive:true})
  const toggle=document.createElement('button')
  toggle.type='button';toggle.id='detail9';toggle.setAttribute('aria-controls','stats')
  $('stats').before(toggle)
  const setOpen=open=>{
    $('stats').classList.toggle('summary9',!open)
    toggle.setAttribute('aria-expanded',String(open))
    toggle.textContent=open?'区間タイムを閉じる':'区間タイムを表示'
  }
  toggle.onclick=()=>setOpen(toggle.getAttribute('aria-expanded')!=='true')
  new MutationObserver(()=>{
    if(document.body.dataset.state!=='result')return
    const rows=Array.from($('stats').children).filter(el=>el.tagName==='DIV'&&/^(SECTOR|LAP)\s*\d/i.test(el.textContent))
    for(const row of rows)row.classList.add('timed9')
    toggle.hidden=!rows.length
    setOpen(innerHeight>760)
  }).observe(document.body,{attributes:true,attributeFilter:['data-state']})
})()
