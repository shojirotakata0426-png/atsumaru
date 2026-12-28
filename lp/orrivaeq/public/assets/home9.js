/* Q47 / Start line. Reuse the game's controls, session state and course geometry. */
(() => {
  const $ = id => document.getElementById(id)
  const home = $('home'), body = document.body, tools = $('tools')
  if (!home || $('homeTour9')) return
  const modeBar = home.querySelector('.modes'), hero = home.querySelector('h1')
  const ui = {
    garage9: '<path d="m2 10 2.5-5h15l2.5 5v8h-3v-2H5v2H2zM2 10h20m-17 3h3m8 0h3"/>',
    career9: '<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H2q0 6 5 6m10-6h5q0 6-5 6M12 14v5m-5 2h10M10 19h4"/>',
    city: '<path d="m2 5 6-2 8 3 6-2v15l-6 2-8-3-6 2zM8 3v15m8-12v15M3 14l5-4 8 3 6-6"/>',
    friends: '<circle cx="9" cy="8" r="3.6"/><path d="M2 20v-1.5a7 6 0 0 1 14 0V20m0-15a3.5 3.5 0 0 1 0 6.5m2 2q4 1 4 6"/>',
    events9:'<path d="M3 6h5m4 0h9M3 17h10m4 0h4"/><circle cx="10" cy="6" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
    race:'<path d="M5 21V3h15l-3 5 3 5H5m4-9v8m5-8v8M5 8h12"/>',
    solo:'<circle cx="12" cy="13.5" r="8"/><path d="M10 2h4m-2 0v3m6 2 2-2m-8 9 3-4"/>',
    trial:'<path d="M3 20C1 11 13 15 9 4m1 16c-1-6 7-5 5-12m1 12c0-4 7-6 5-11"/>',
    inspect:'<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/><circle cx="12" cy="12" r="4"/>',
    next:'<path d="m9 5 7 7-7 7"/>', prev:'<path d="m15 5-7 7 7 7"/>',
    menu:'<path d="M2 6h20M2 12h20M8 18h14"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-5m0-4v.4"/>',
    arrow:'<path d="M3 12h18m-6-6 6 6-6 6"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>'
  }
  const svg = key => '<svg aria-hidden="true" viewBox="0 0 24 24">'+ui[key]+'</svg>'
  function node(tag,id,parent) {
    const obj = document.createElement(tag)
    if(id)obj.id=id
    if(parent)parent.append(obj)
    return obj
  }
  const button = (id,label,parent) => {
    const b = $(id) || node('button',id)
    b.type='button'
    b.innerHTML = (ui[id]?svg(id):'')+'<span>'+label+'</span>'
    if(parent)parent.append(b)
    return b
  }
  const watch=(target,fn,config={childList:true,subtree:true,characterData:true})=>new MutationObserver(fn).observe(target,config)

  // Keep the full center of the stage open for the live, draggable car.
  const car = node('div','car9',home)
  car.append(hero)
  const insignia=node('div','carInsignia9',car)
  insignia.setAttribute('aria-hidden','true')
  // A compact, slanted Q47 monogram. The main h1 still tracks the selected model.
  insignia.innerHTML='<svg viewBox="0 0 191 79" fill-rule="evenodd"><g transform="translate(28 6) skewX(-23)"><path d="M14 1H47Q56 1 56 11V44Q56 54 45 54H40L53 66H35L22 54H10Q0 54 0 44V15Q0 1 14 1ZM19 12Q14 12 14 17V38Q14 43 19 43H30L20 33H36L42 39V17Q42 12 37 12Z"/><path d="M92 1H109V33H116V44H109V54H95V44H60V32ZM95 14L76 33H95Z"/><path d="M113 1H165V12L136 54H119L150 12H113Z"/></g></svg>'
  const driver = node('div','driver9',car)
  const title = node('div','maker9',driver)
  const type = node('div','kind9',driver)
  const garage = $('garage')
  driver.append(garage)
  $('prevCar').innerHTML=svg('prev')
  $('nextCar').innerHTML=svg('next')
  $('inspect').innerHTML=svg('inspect')+'<span>鑑賞</span><strong id="vehicle" hidden></strong>'
  const seq=node('span','seq9')
  garage.insertBefore(seq,$('nextCar'))
  function updateVehicle(){
    title.textContent = $('carTitle').textContent.trim().split(' ')[0] || 'ORRIVAEQ'
    const text=$('vehicle').textContent
    type.textContent=text.slice(text.indexOf('　')+1)
    car.classList.toggle('q47',text.startsWith('Q47'))
    const next=$('seq').textContent
    if(seq.textContent!==next&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      for(const label of [hero,insignia,type]){
        label.getAnimations().forEach(a=>a.cancel())
        label.animate([{opacity:.15,translate:'-12px 0'},{opacity:1,translate:'0 0'}],{duration:330,easing:'cubic-bezier(.19,.77,.31,1)'})
      }
    }
    seq.textContent=next
  }
  ;['vehicle','seq','carTitle'].forEach(id=>watch($(id),updateVehicle))
  const race = node('section','race9',home)
  const guide=button('homeTour9','',race)
  guide.setAttribute('aria-label','走り方のヒントを見る')
  race.append(modeBar)
  for (const btn of modeBar.querySelectorAll('button'))btn.insertAdjacentHTML('afterbegin',svg(btn.id))
  const details=home.querySelector('.details')
  race.append(details)
  const track=$('courseBtn'), best=$('best')
  const setup = button('events9','条件変更',details)
  setup.insertAdjacentHTML('beforeend','<small id="conditions9"></small>')
  setup.title='天候・周回数・難易度'
  race.append($('start'))
  const nav = node('nav','pit9',home)
  nav.setAttribute('aria-label','遊び方と車両')
  for (const [id,label] of [['garage9','ガレージ'],['career9','大会・試験'],['city','街を走る'],['friends','オンライン']])button(id,label,nav)
  $('paths6').hidden=true
  const menu=button('pitMenu9','メニュー',tools)
  menu.innerHTML=svg('menu')
  menu.title='設定・ランキング・アツマル連携'
  menu.setAttribute('aria-label',menu.title)
  menu.setAttribute('aria-haspopup','dialog')
  const more=node('dialog','more9',body)
  more.setAttribute('aria-labelledby','more9title')
  more.innerHTML='<div class="top9"><h2 id="more9title">メニュー</h2><button aria-label="閉じる">'+svg('close')+'</button></div><div id="pitLinks9"></div><h3>走り方</h3><dl><dt id="modeTip9" data-selected></dt><dd id="target9"></dd><dt>スタート</dt><dd id="homeLaunch9"></dd><dt>追い越し</dt><dd>前の車の真後ろに入ると加速。抜く直前に横へ。</dd><dt>ドリフト</dt><dd>曲がりながら DRIFT を長押し。離して1.15秒、接触せずに走ると得点と加速を獲得。</dd></dl>'
  const links=$('pitLinks9')
  const wireLinks=()=>{
    // The existing account script uses #settings as a direct insertion marker.
    if($('amx-row'))links.append($('amx-row'))
    if($('settings').parentElement!==links)links.prepend($('settings'))
  }
  if(document.readyState==='loading')window.addEventListener('DOMContentLoaded',()=>setTimeout(wireLinks,0),{once:true})
  else wireLinks()
  function openMenu(){
    wireLinks()
    $('homeLaunch9').textContent=body.classList.contains('mobile')?'GO のあと、AUTO か左右の矢印をタップ。手動加速のときは GAS を長押し。停止したらもう一度加速。':'↑ / W で加速、← → / A D で左右に移動。↓ / S でブレーキ、スペースでドリフト。'
    const raceMode=modeBar.querySelector('.chosen')?.id||'solo'
    const [title,tip]=raceMode==='race'?['CPUレース','まずは前の1台を目標に。カーブの手前で減速し、直線で追い越そう。']:raceMode==='trial'?['ドリフト','最初は長いカーブで短く滑らせよう。壁に触れる前に車をまっすぐに。']:['タイムアタック','1周目はコースを覚えよう。次は区間ごとのタイム差で縮められる場所を探そう。']
    $('modeTip9').textContent=title
    $('target9').textContent=tip
    more.showModal()
    more.scrollTop=0
  }
  guide.onclick=menu.onclick=openMenu
  more.addEventListener('keydown',e=>e.stopPropagation())
  more.addEventListener('click',e=>{if(e.target.closest('button'))more.close()
    else if(e.target===more){
      const b=more.getBoundingClientRect()
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)more.close()
    }
  })

  function updateModes(){
    const selected=modeBar.querySelector('.chosen')?.id||'solo'
    for (const btn of modeBar.children)btn.setAttribute('aria-pressed',btn.id===selected)
    const hint=selected==='trial'?'DRIFT を離し、1.15秒接触せず得点':selected==='race'?'前の車の真後ろで加速、横に出て追い越そう':body.classList.contains('mobile')?'GO のあと、アクセルか左右で発進':'↑ / W で加速、← → / A D でステアリング'
    guide.innerHTML=svg('help')+'<span>'+hint+'</span>'
    const opts=window.Q9||{}
    const level = ['初級','中級','上級'][opts.difficulty??1]
    $('conditions9').textContent=(opts.weather==='rain'?'雨':'晴')+' ・ '+(opts.laps||1)+'周'+(selected==='race'?' ・ '+level:'')
  }
  watch(modeBar,updateModes,{attributes:true,attributeFilter:['class'],subtree:true})
  watch(body,updateModes,{attributes:true,attributeFilter:['data-state','class']})
  document.addEventListener('q9change',updateModes)
  updateModes()
  function map(){
    const selected=$('courseList').querySelector('button.active')
    if(!selected||track.querySelector('svg'))return
    const name=track.textContent.replace(/^コース\s*/,'')
    const outline=selected.querySelector('svg').cloneNode(true)
    outline.setAttribute('aria-hidden','true')
    const line=outline.querySelector('polyline')
    if(line){
      const trace=line.cloneNode(false)
      trace.removeAttribute('id')
      trace.setAttribute('pathLength','100')
      trace.setAttribute('class','leadCar9')
      line.parentElement.append(trace)
    }
    const arrow=node('span')
    arrow.innerHTML=svg('next')
    const label=node('span')
    label.className='route9'
    const small=node('small',null,label)
    small.append('コース変更　',$('km'))
    node('strong',null,label).textContent=name
    track.replaceChildren(outline,label,arrow)
    track.setAttribute('aria-label','コース変更　'+name)
    for(const [n,b] of Array.from($('courseList').children).entries()){
      b.style.setProperty('--route',b.querySelector('polyline').getAttribute('stroke'))
      b.dataset.id='0'+(n+1)
      b.setAttribute('aria-pressed',String(selected===b))
    }
  }
  // Changing track reloads the world. Keep the user's event choice for this navigation only.
  const modeKey='q47.pendingCourseMode'
  $('courseList').addEventListener('click',event=>{
    const b=event.target.closest('button')
    if(!b||b.classList.contains('active'))return
    try{
      sessionStorage.setItem(modeKey,JSON.stringify({
        mode:modeBar.querySelector('.chosen')?.id,
        track:[...$('courseList').children].indexOf(b),
        expires:Date.now()+120000
      }))
    }catch{}
  },true)
  try{
    const saved=JSON.parse(sessionStorage.getItem(modeKey))
    sessionStorage.removeItem(modeKey)
    if(saved&&saved.expires>Date.now()&&!location.hash&&+new URL(location.href).searchParams.get('course')===saved.track&&['race','trial'].includes(saved.mode)){
      const ready=new MutationObserver(()=>{
        if(body.dataset.state!=='home')return
        ready.disconnect()
        $(saved.mode).click()
      })
      ready.observe(body,{attributes:true,attributeFilter:['data-state']})
    }
  }catch{}
  watch($('courseList'),map,{childList:true})
  watch(track,map,{childList:true})
  const bestSlot=node('span','record9',race)
  bestSlot.append(best)
  const compactBest=()=>{bestSlot.hidden= !best.textContent || /[–—]/.test(best.textContent) || /\s0 pt$/.test(best.textContent)}
  watch(best,compactBest)
  compactBest()
})()
