/* 地球戦争 | 支部は既存の軍団と同じ編成。集結・自動補充はサーバーの行軍と総司令部に任せる。 */
export function createBranches({EA,$,esc,ico,rpc,alive,myArm,myLands,pName,findPath,refreshAll,panel,navOn,openArmy,confirmEa,H,toast}){
  let current=null;
  const labels={hold:'集結・待機',defend:'本拠地を防衛',attack:'自動攻撃',conquer:'CPUを攻撃',conquerp:'自動攻撃',scatter:'分散攻撃',scatterc:'CPUを分散攻撃',reclaim:'奪還・討伐',scatterr:'分散奪還',raid:'討伐',raids:'分散討伐'};
  const units={inf:'歩兵',art:'砲兵',arm:'機甲',air:'航空',nav:'艦隊'};
  const total=a=>Object.values(a.units||{}).reduce((n,x)=>n+Number(x),0);
  const roster=a=>Object.keys(units).filter(k=>a.units?.[k]>0).map(k=>units[k]+Number(a.units[k])).join('・');
  const live=s=>current===s&&EA.on&&EA.wid===s.wid&&alive()&&EA.me.n.uid===s.uid&&EA.panelKey==='army:branches'&&s.root===$('eaBranches')&&$('eaPanel').classList.contains('on');
  const land=id=>myLands().some(l=>l.id===id);
  const option=(id,label,active)=>'<option value="'+esc(id)+'"'+(active?' selected':'')+'>'+esc(label)+'</option>';
  const btn=(act,txt,kind='',id='')=>'<button type="button" class="ea-b '+kind+'" data-br="'+act+'" data-id="'+id+'">'+txt+'</button>';
  const order=(a,b)=>a.id-b.id;
  const lookup=(s,id)=>s.groups.find(g=>g.id===id);
  const joinable=g=>g.mode==='hold'||g.mode==='defend';
  const digest=g=>g?JSON.stringify([g.id,g.home,g.mode,g.name,g.hp_min,g.armies.map(a=>a.id).sort((a,b)=>a-b)]):'';
  const hqKey=q=>q?JSON.stringify([q.grp,q.active,q.size,q.rally,q.reserve,q.mix]):'';
  const read=async()=>{
    const [d,h]=await Promise.all([rpc('geo_auto_list',{},true),rpc('geo_hq_get',{},true)]);
    if(!Array.isArray(d?.groups)||!h||h.ok===false)throw Error('支部の情報を取得できませんでした。');
    return {groups:d.groups,hq:h.hq||null,h}
  };
  const hqArgs=q=>({p_active:q.active,p_mix:q.mix,p_size:q.size,p_rally:q.rally,p_grp:q.grp,p_reserve:q.reserve});
  function reset(){if(current){clearTimeout(current.timer);clearTimeout(current.filter);current=null}}
  function entry(tab){
    return '<button class="br-entry" id="eaBranchOpen" data-from="'+tab+'" type="button">'+ico('flag',20)+
      '<span><b>'+(tab==='make'?'支部に新兵を送る':'軍の支部')+'</b><small>'+(tab==='make'?'自動生産と補充先を設定':'離れた州の軍もまとめて編成・招集')+'</small></span>'+ico('back',18)+'</button>'
  }
  function bind(){
    const b=$('eaBranchOpen');if(!b)return;
    b.onclick=()=>{H(5);open(()=>openArmy(b.dataset.from),b.dataset.from==='make')}
  }
  function open(back,feed=false){
    if(!alive()){toast('建国すると支部を作れます');return}
    reset();navOn('army');
    panel('army:branches','<div class="ea-ph"><button id="brBack" class="ea-b" aria-label="戻る">'+ico('back')+'</button>'+
      '<h3><span id="brTitle">軍の支部</span><small id="brSub">編成と自動補充</small></h3>'+
      '<button class="ea-b" data-x aria-label="閉じる">'+ico('x')+'</button></div>'+
      '<section id="eaBranches"><div id="brNotice" role="status"></div><div id="brBody">支部を確認中…</div></section>',true);
    const s=current={wid:EA.wid,uid:EA.me.n.uid,root:$('eaBranches'),busy:false,serial:0,page:'list',back:typeof back==='function'?back:()=>openArmy('list')};
    $('brBack').onclick=()=>{
      if(!live(s)||s.busy)return;
      H(4);if(s.page==='list'){reset();s.back()}else list(s)
    };
    s.root.onclick=e=>{
      const b=e.target.closest('[data-br]');
      if(!live(s)||!b||b.disabled||s.busy)return;
      H(4);
      const id=Number(b.dataset.id),g=lookup(s,id);
      switch(b.dataset.br){
        case 'reload':return load(s);
        case 'make':return openArmy('make');
        case 'new':return edit(s);
        case 'edit':return edit(s,g);
        case 'save':return save(s);
        case 'drop':return dissolve(s,g);
        case 'call':return summon(s,g);
        case 'feed':return supply(s,g);
        case 'enable':return replenish(s,true);
        case 'stop':return replenish(s,false);
        case 'more':s.form.limit+=36;return rows(s);
        case 'all':case 'none':{
          clearTimeout(s.filter);
          const f=s.form;f.found=filtered(f);
          for(const a of f.found)if(b.dataset.br==='all')f.ids.add(a.id);else f.ids.delete(a.id);
          return rows(s)
        }
      }
    };
    return load(s,feed)
  }
  function notice(s,text='',retry=false){
    if(!live(s))return;
    if(text)$('eaPanel').scrollTop=0;
    $('brNotice').innerHTML=esc(text)+(retry?btn('reload','再読み込み','sm'):'')
  }
  function page(s,id,title,sub,html){
    clearTimeout(s.timer);clearTimeout(s.filter);s.form=null;s.page=id;s.serial++;
    $('brTitle').textContent=title;$('brSub').textContent=sub;
    $('brBody').innerHTML=html;notice(s);$('eaPanel').scrollTop=0
  }
  function busy(s,on){
    s.busy=on;s.root.setAttribute('aria-busy',String(on));$('brBack').disabled=on;
    const f=$('brForm');if(f)f.disabled=on
  }
  async function load(s,feed=false){
    if(!live(s)||s.busy)return;
    busy(s,true);
    try{
      const data=await read();if(!live(s))return;
      Object.assign(s,data);
      const dest=s.groups.find(g=>g.id===s.hq?.grp&&joinable(g))||s.groups.find(joinable);
      if(feed&&dest)supply(s,dest);else list(s)
    }catch(e){
      if(live(s)){if(!s.groups)$('brBody').textContent='';notice(s,e.message,true)}
    }finally{if(live(s))busy(s,false)}
  }
  // 入力画面では自動更新しない。表示中の支部に動きがあるときだけ確認する。
  function poll(s){
    clearTimeout(s.timer);
    if(!s.hq?.active&&!s.groups.some(g=>g.armies.some(a=>a.prov!==g.home||a.status!=='idle')))return;
    s.timer=setTimeout(async()=>{
      if(!live(s)||s.page!=='list')return;
      if(s.busy||document.hidden||$('eaUI')?.inert){poll(s);return}
      const serial=s.serial;
      try{
        const data=await read();
        if(!live(s)||s.page!=='list'||s.busy||s.serial!==serial)return;
        Object.assign(s,data);list(s,true);return
      }catch(e){/* 画面に残った情報を使い続け、次の更新で再試行する */}
      if(live(s)&&s.page==='list')poll(s)
    },6500)
  }
  function list(s,passive=false){
    const claimed=new Set(s.groups.flatMap(g=>g.armies.map(a=>a.id)));
    const armies=myArm(),free=armies.filter(a=>!claimed.has(a.id)).length;
    const assigned=s.hq?.active?lookup(s,s.hq.grp):null;
    let h='<div class="br-bar"><b>未所属 '+free+' 軍</b>'+btn('reload','更新','sm')+'</div>';
    if(!s.groups.length)h+='<p>各地の軍を選ぶと、離れた州からも本拠地へ行軍します。軍の名前や部隊はそのまま残ります。</p>';
    if(free)h+=btn('new',ico('plus',17)+'支部をつくる','pri big br-full');
    else if(!armies.length)h+='<p>支部の開設には自分の軍が必要です。</p>'+btn('make','軍を生産する','pri big br-full');
    else h+='<p>全軍が所属済みです。新しい支部をつくるには、編成で軍を外せます。</p>';
    for(const g of s.groups){
      const stationed=g.armies.filter(a=>a.prov===g.home&&a.status==='idle').length;
      const ready=g.armies.filter(a=>a.prov!==g.home&&a.status==='idle').length;
      const moving=g.armies.filter(a=>a.status==='move'||a.status==='rally').length;
      const n=g.armies.length;
      h+='<article class="br-company"><div class="br-row"><b>'+esc(g.name)+'</b><em>'+esc(labels[g.mode]||'既存の軍団')+'</em></div>'+
        '<div class="br-where">'+ico('pin',14)+esc(pName(g.home))+' ・ '+n+'軍 ・ '+g.armies.reduce((z,a)=>z+total(a),0)+'部隊</div>'+
        '<div class="br-bar"><span>集結 '+stationed+' / '+n+'軍</span><span>'+(!n?'所属なし':stationed===n?'集結済み':[moving?moving+'軍が行軍中':'',ready?ready+'軍が他州で待機':''].filter(Boolean).join(' ・ ')||'任務中')+'</span></div>'+
        '<progress max="'+Math.max(1,n)+'" value="'+stationed+'" aria-label="集結した軍の割合"></progress>'+
        (assigned===g?'<small class="br-feed">新兵の補充先 ・ '+Number(s.hq.size)+'部隊で1軍 ・ '+(n>=12?'満員。新兵は集結地で待機':'あと'+(12-n)+'軍を配属可')+'</small>':'')+
        (!land(g.home)?'<p>本拠地を自国の州に変更してください。</p>':'')+
        '<div class="br-tools">'+btn('edit','編成','',g.id)+
        (joinable(g)?btn('feed',assigned===g?'補充設定':'自動補充','',g.id):'')+
        (ready&&land(g.home)&&joinable(g)?btn('call','一斉招集','pri',g.id):'')+'</div></article>'
    }
    if(s.hq?.active)h+='<div class="br-control"><div><b>全国で自動生産中</b><small>'+esc(s.hq.msg||'新兵を編成しています')+'</small></div>'+
      btn('stop','停止','sm')+'</div>';
    if(!passive||h!==s.listHTML){
      const y=passive?$('eaPanel').scrollTop:0;
      s.listHTML=h;
      page(s,'list','軍の支部',s.groups.length+'支部 ・ 所属 '+claimed.size+'軍',h);
      if(y)$('eaPanel').scrollTop=y
    }
    poll(s)
  }
  function edit(s,g){
    const available=new Map(myArm().map(a=>[a.id,a]));
    for(const other of s.groups)if(other!==g)for(const a of other.armies)available.delete(a.id);
    for(const a of g?.armies||[])available.set(a.id,a);
    if(!g&&!available.size){notice(s,'編成できる軍がありません。',true);return}
    const home=g&&land(g.home)?g.home:EA.me.n.capital;
    const suggest=id=>{
      const label=Array.from(pName(id)).slice(0,10).join('')+'支部';
      return s.groups.some(x=>x.name===label)?'第'+(s.groups.length+1)+'支部':label
    };
    const lands=myLands().slice().sort((a,b)=>(b.id===EA.me.n.capital)-(a.id===EA.me.n.capital)||a.id-b.id);
    const types=g&&!joinable(g)?[g.mode,'hold','defend']:['hold','defend'];
    const html='<fieldset id="brForm"><details id="brSettings"'+(innerHeight>=800?' open':'')+'>'+
      '<summary style="min-height:44px;padding:8px 0;color:var(--ea-mint);cursor:pointer"><span id="brSummary"></span></summary><div class="br-grid">'+
      '<label>支部名<input id="brName" maxlength="12" value="'+esc(g?.name||suggest(home))+'"></label>'+
      '<label>本拠地<select id="brHome">'+lands.map(l=>option(l.id,pName(l.id),l.id===home)).join('')+'</select></label></div>'+
      '<label>任務<select id="brMode">'+types.map(k=>option(k,labels[k]||'既存の任務',k===(g?.mode||'hold'))).join('')+'</select></label>'+
      '</details><p id="brHint"></p><div class="br-grid">'+
      '<input id="brSearch" type="search" autocomplete="off" placeholder="軍・州・兵種" aria-label="州名・軍名・兵種で絞り込み">'+
      '<select id="brStatus" aria-label="状態で絞り込み">'+option('any','すべての軍')+option('idle','待機中')+option('away','本拠地以外で待機')+option('move','行軍中')+option('battle','戦闘中')+option('picked','選択した軍')+'</select></div>'+
      '<div class="br-bar"><b id="brCount"></b>'+btn('all','すべて選択','sm')+btn('none','解除','sm')+'</div>'+
      '<small id="brScope" role="status"></small>'+
      '<div id="brRows"></div>'+(g?btn('drop','支部を解散','br-drop',g.id):'')+
      '<div class="br-save">'+btn('save','編成を保存','pri big br-full')+'</div></fieldset>';
    page(s,'edit',g?'支部を編成':'支部をつくる','所属する軍と未所属の軍から選択',html);
    const ids=new Set((g?.armies||[]).map(a=>a.id));
    const base=Array.from(available.values()).sort((a,b)=>Number(ids.has(b.id))-Number(ids.has(a.id))||a.prov-b.prov||order(a,b));
    const f=s.form={g,base,ids,limit:36};
    const mode=$('brMode');
    const summary=()=>{
      $('brSummary').textContent=$('brSettings').open?'支部の設定を閉じる':
        ($('brName').value.trim()||'支部名を入力')+' ・ '+pName(+$('brHome').value)+' ・ '+(labels[mode.value]||'既存の任務')+' を変更';
    };
    $('brSettings').ontoggle=summary;
    mode.onchange=()=>{
      summary();
      $('brHint').textContent=mode.value==='hold'?'各軍が本拠地へ順次移動し、到着したら待機します。':mode.value==='defend'?'本拠地の近くで敵を迎え撃ち、戦闘後に戻ります。':'現在の自動任務を続けます。追加する軍にも同じ任務が適用されます。'
    };
    mode.onchange();
    let prev=home;
    $('brHome').onchange=e=>{
      if(!g&&$('brName').value===suggest(prev))$('brName').value=suggest(+e.target.value);
      prev=+e.target.value;if($('brStatus').value==='away')rows(s)
    };
    $('brSearch').oninput=()=>{
      clearTimeout(s.filter);s.filter=setTimeout(()=>{if(live(s)&&s.form===f){f.limit=36;rows(s)}},90)
    };
    $('brStatus').onchange=()=>{clearTimeout(s.filter);f.limit=36;rows(s)};
    $('brRows').onchange=e=>{
      const i=e.target;if(!i.matches('input[type=checkbox]'))return;
      if(i.checked)ids.add(+i.value);else ids.delete(+i.value);
      if($('brStatus').value==='picked')rows(s);else count(s)
    };
    rows(s)
  }
  function count(s){
    const f=s.form,n=f.ids.size;
    const inside=f.found.filter(a=>f.ids.has(a.id)).length;
    const scope=f.found.length;
    $('brCount').textContent=n+'軍を選択';
    const all=$('brForm').querySelector('[data-br="all"]'),none=$('brForm').querySelector('[data-br="none"]');
    all.textContent=scope+'軍を選択';all.disabled=inside===scope;
    none.textContent='解除';none.disabled=!inside;
    $('brScope').textContent='該当 '+scope+'軍中 '+inside+'軍を選択'+(n>inside?' ・ 条件外の'+(n-inside)+'軍も選択中':'')+
      (scope>f.limit?'。一括操作には未表示の軍も含みます。':scope!==f.base.length?'。一括操作は該当する軍だけです。':'');
    const b=$('brBody').querySelector('[data-br="save"]');
    b.disabled=!n;b.textContent=f.g?'編成を保存（'+n+'軍）':n?n+'軍で支部をつくる':'軍を選択してください'
  }
  function filtered(f){
    const fold=t=>String(t).normalize('NFKC').trim().toLowerCase();
    const q=fold($('brSearch').value),status=$('brStatus').value,home=+$('brHome').value;
    return f.base.filter(a=>{
      const ok=status==='any'||(status==='picked'?f.ids.has(a.id):status==='away'?a.status==='idle'&&a.prov!==home:
        status==='move'?a.status==='move'||a.status==='rally':a.status===status);
      return ok&&(!q||fold(a.name+' '+pName(a.prov)+' '+roster(a)).includes(q))
    })
  }
  function rows(s){
    const f=s.form;
    f.found=filtered(f);
    const html=f.found.slice(0,f.limit).map(a=>{
      const status=a.status==='idle'?'待機':a.status==='move'||a.status==='rally'?'行軍中':a.status==='battle'?'戦闘中':'任務中';
      return '<label class="br-arm"><input type="checkbox" value="'+a.id+'" '+(f.ids.has(a.id)?'checked':'')+'><span><b>'+
        esc(a.name||'軍')+'</b><small>'+esc(pName(a.prov))+' ・ '+(roster(a)||total(a)+'部隊')+'</small></span><em>'+status+'</em></label>'
    }).join('');
    $('brRows').innerHTML=(html||'<p>該当する軍はありません。</p>')+(f.found.length>f.limit?btn('more','さらに表示（全'+f.found.length+'軍）','br-full'):'');
    count(s)
  }
  function supply(s,g){
    if(!g||!joinable(g)){notice(s,'集結・待機か本拠地を防衛する支部を選んでください。');return}
    const q=s.hq,active=q?.active;
    const target=lookup(s,q?.grp);
    const size=q?.size||20,reserve=q?.reserve??1000;
    const mix=q?.mix||{inf:60,art:25,arm:15};
    const mixText=Object.keys(units).filter(k=>mix[k]).map(k=>units[k]+' '+mix[k]).join(' / ');
    const choices=(array,value,label)=>Array.from(new Set([...array,value])).sort((a,b)=>a-b).map(n=>option(n,label(n),n===value)).join('');
    const html='<fieldset id="brForm"><label>補充先の支部<select id="brTarget">'+
      s.groups.filter(joinable).map(t=>option(t.id,t.name+' ・ '+pName(t.home),t===g)).join('')+'</select></label>'+
      '<p id="brCapacity"></p><div class="br-grid"><label>1軍の大きさ<select id="brSize">'+
      choices([10,20,40,60,100],size,n=>n+'部隊')+'</select></label><label>残す資金<select id="brReserve">'+
      choices([0,1000,5000,20000,50000],reserve,n=>n?(n/100).toLocaleString('ja-JP')+'億ドル':'指定なし')+'</select></label></div>'+
      '<label>生産する部隊の比率<select id="brMix">'+option('keep',(q?'現在':'基本')+' ・ '+mixText,true)+
      option('inf','歩兵のみ')+option('ground','歩兵 60 / 砲兵 25 / 機甲 15')+option('mixed','歩兵 45 / 砲兵 20 / 機甲 15 / 航空 10 / 艦隊 10')+'</select></label>'+
      '<div class="br-explain"><b>'+esc(active?'現在の補充先　'+(target?.name||'指定なし'):'全国の自動生産')+'</b>'+
      '<p>総司令部が各地の空き施設で新兵を作り、選んだ支部に集めます。補充先は全国で1つです。資金や人的資源を使います。</p>'+
      (s.h.demo?'<p>体験版では約12秒で1軍を編成。最初の施設は歩兵用です。</p>':'')+'</div>'+
      '<div class="br-save">'+btn('enable',active?'自動補充の設定を保存':'自動生産と補充を開始','pri big br-full')+'</div></fieldset>';
    page(s,'supply','支部の自動補充','総司令部 ・ '+(+s.h.facs||0)+'施設',html);
    const dest=$('brTarget');
    dest.onchange=()=>{
      const n=lookup(s,+dest.value).armies.length;
      $('brCapacity').textContent='現在 '+n+'軍。'+(n>=12?'満員のため、完成した軍は集結地で待機します。':'12軍まで自動で配属し、以降は集結地で待機します。')
    };
    dest.onchange()
  }
  const conflict=()=>({ok:false,msg:'別の操作で編成や補充先が変わりました。最新の内容を確認してください。'});
  async function commit(s,work,prompt){
    if(!live(s)||s.busy)return;
    clearTimeout(s.timer);s.serial++;busy(s,true);notice(s);
    let saved=false;
    try{
      if(prompt&&(!await confirmEa(...prompt)||!live(s)))return;
      const data=await read();
      if(!live(s))return;
      const r=await work(data);
      if(!live(s)||r?.cancel)return;
      if(!r?.ok){notice(s,r?.msg||'通信を確認できません。再読み込みして結果を確認してください。',true);return}
      saved=true;
      await refreshAll();
      if(!live(s))return;
      const latest=await read();
      if(!live(s))return;
      Object.assign(s,latest);list(s);notice(s,r.msg||'設定を保存しました。');H(8)
    }catch(e){
      if(!live(s))return;
      if(saved)page(s,'list','軍の支部','再読み込みが必要です','');
      notice(s,saved?'操作は完了しました。最新の編成を再読み込みしてください。':'情報を確認できませんでした。',true)
    }finally{
      if(live(s)){
        busy(s,false);
        if(s.page==='list'&&!saved&&s.groups)poll(s)
      }
    }
  }
  function save(s){
    if(!s.form)return;
    const {g,ids}=s.form,home=+$('brHome').value,name=$('brName').value.trim(),mode=$('brMode').value;
    if(!name||!ids.size||!land(home)){$('brSettings').open=true;notice(s,'支部名と自国の本拠地を指定し、1軍以上選んでください。');return}
    const syncHQ=g&&s.hq?.grp===g.id&&g.home!==home;
    const outside=ids.size-filtered(s.form).filter(a=>ids.has(a.id)).length;
    const prompt=outside||syncHQ?['編成の確認',
      (outside?'今の絞り込み条件に合わない'+outside+'軍も含め、計'+ids.size+'軍で保存します。':'')+
      (syncHQ?'新兵の集結地も'+pName(home)+'に変更します。':''),'保存する']:null;
    return commit(s,async d=>{
      if(g&&digest(g)!==digest(lookup(d,g.id)))return conflict();
      if(d.groups.some(t=>t.id!==g?.id&&t.armies.some(a=>ids.has(a.id))))return conflict();
      if(g&&g.home!==home&&hqKey(s.hq)!==hqKey(d.hq))return conflict();
      const r=await rpc('geo_auto_set',{p_id:g?.id??null,p_name:name,p_home:home,p_armies:[...ids],p_mode:mode,p_hp:g?.hp_min??.4},true);
      if(!r?.ok||!live(s))return r;
      if(syncHQ){
        const h=await rpc('geo_hq_set',{...hqArgs(d.hq),p_rally:home},true);
        if(!h?.ok)return {ok:true,msg:'支部は移動しました。自動補充の集結地は設定できなかったので、補充設定を確認してください。'}
      }
      return {ok:true,msg:name+'を'+(g?'更新':'開設')+'しました。'+(mode==='hold'?'順次、本拠地に向かいます。':'')}
    },prompt)
  }
  function dissolve(s,g){
    if(!g)return;
    const linked=s.hq?.grp===g.id;
    const note='所属する軍は残り、支部の自動任務が終了します。'+
      (linked&&s.hq.active?'全国の自動生産は継続し、新兵は集結地で待機します。':'');
    return commit(s,async d=>{
      if(digest(g)!==digest(lookup(d,g.id))||hqKey(s.hq)!==hqKey(d.hq))return conflict();
      if(linked){
        const h=await rpc('geo_hq_set',{...hqArgs(d.hq),p_grp:null},true);
        if(!live(s)||!h?.ok)return h
      }
      const r=await rpc('geo_auto_set',{p_id:g.id,p_armies:[],p_mode:'off',p_name:'',p_home:null,p_hp:.4},true);
      if(!r?.ok&&linked)return {ok:true,msg:'補充先は解除しました。支部の解散結果を確認してください。'};
      return r?.ok?{ok:true,msg:g.name+'を解散しました。'}:r
    },[g.name+'を解散',note,'解散する',true])
  }
  function summon(s,g){
    if(!g||!joinable(g)||!land(g.home)){notice(s,'本拠地を自国の州に変更してください。');return}
    return commit(s,async d=>{
      const t=lookup(d,g.id);if(digest(g)!==digest(t))return conflict();
      const active=new Map(myArm().map(a=>[a.id,a])),moves=[],routes=new Map();
      let left=0,slowest=0,troops=0;
      for(const army of t.armies){
        if(army.prov===g.home||army.status!=='idle')continue;
        const a=active.get(army.id);
        if(!a||a.prov!==army.prov||a.status!=='idle'){left++;continue}
        const key=a.prov+'_'+(a.ck===3?'fast':'normal')+'_'+Object.keys(a.units).filter(k=>a.units[k]).sort().join(',');
        if(!routes.has(key)){
          // 同じ発地・兵種の経路は1回だけ探索。大量招集でも入力処理の時間を残す。
          if(routes.size&&routes.size%6===0){await new Promise(r=>setTimeout(r,0));if(!live(s))return {cancel:true}}
          routes.set(key,findPath(a,g.home))
        }
        const route=routes.get(key),path=route?.path;
        if(!path?.length||path.length>40||path.at(-1)!==g.home){left++;continue}
        slowest=Math.max(slowest,Number(route.sec)||0);troops+=total(a);
        moves.push({a:a.id,path})
      }
      if(!moves.length)return {ok:false,msg:left?'今の配置から本拠地への経路を確認できませんでした。':'招集できる待機中の軍はありません。'};
      const eta=slowest>=60?Math.ceil(slowest/60)+'分':Math.ceil(slowest)+'秒';
      if(!await confirmEa(g.name+'を一斉招集',pName(g.home)+'へ待機中の'+moves.length+'軍（'+troops+'部隊）を送ります。'+
        (slowest?'最後の到着まで約'+eta+'。':'')+(left?'経路や配置を確認できない'+left+'軍は対象外です。':''),'招集する')||!live(s))return {cancel:true};
      const latest=await read();
      if(!live(s))return {cancel:true};
      const now=lookup(latest,g.id);
      if(digest(t)!==digest(now))return conflict();
      const eligible=new Map(now.armies.map(a=>[a.id,a]));
      if(moves.some(({a})=>eligible.get(a)?.status!=='idle'||eligible.get(a).prov!==active.get(a).prov))return conflict();
      // 1命令は最大1,000軍。作成サーバーの経路データ上限（96KiB）にも収める。
      let sent=0;
      for(let i=0;i<moves.length;){
        const start=i;
        let bytes=0;
        while(i<moves.length&&i-start<1000){
          const size=JSON.stringify(moves[i]).length+moves[i].path.length+8;
          if(bytes+size>95000)break;
          bytes+=size;i++
        }
        if(!live(s)||!land(g.home))return sent?{ok:true,msg:sent+'軍に指示しました。本拠地の現在の状況を確認してください。'}:conflict();
        const r=await rpc('geo_move_group',{p_dest:g.home,p_moves:moves.slice(start,i)},true);
        if(!r?.ok)return sent?{ok:true,msg:sent+'軍に指示しました。残りの行軍状況を確認してください。'}:r;
        sent+=Number(r.n??(i-start));left+=Number(r.ng||0)
      }
      if(!sent)return {ok:false,msg:'行軍を開始できた軍はありません。配置を確認してください。'};
      return {ok:true,msg:sent+'軍に'+pName(g.home)+'への行軍を指示しました。'+(left?left+'軍は移動できませんでした。':'')}
    })
  }
  function replenish(s,on){
    const q=s.hq;
    if(!on&&!q)return;
    const target=on?lookup(s,+$('brTarget').value):null;
    if(on&&(!target||!joinable(target)||!land(target.home))){notice(s,'補充先の本拠地を確認してください。');return}
    const mixes={inf:{inf:100},ground:{inf:60,art:25,arm:15},mixed:{inf:45,art:20,arm:15,air:10,nav:10}};
    const args=on?{p_active:true,p_mix:mixes[$('brMix').value]||q?.mix||mixes.ground,p_size:+$('brSize').value,
      p_rally:target.home,p_grp:target.id,p_reserve:+$('brReserve').value}:
      {...hqArgs(q),p_active:false,p_grp:lookup(s,q.grp)?q.grp:null,p_rally:land(q.rally)?q.rally:null};
    const text=on?'全国の空き施設で資金や人的資源を使い、'+target.name+'に'+args.p_size+'部隊ずつ送ります。'+
      (target.armies.length>=12?'支部は満員のため、新兵は集結地で待機します。':'')+
      (args.p_reserve?'残す資金は'+(args.p_reserve/100).toLocaleString('ja-JP')+'億ドルです。':'残す資金の指定はありません。')+
      (q?.active&&q.grp!==target.id?'現在の補充先を変更します。':''):'新しい軍の自動生産を停止します。すでに訓練中の部隊は残ります。';
    return commit(s,async d=>{
      if(hqKey(q)!==hqKey(d.hq)||on&&digest(target)!==digest(lookup(d,target.id)))return conflict();
      const r=await rpc('geo_hq_set',args,true);
      return r?.ok?{ok:true,msg:on?target.name+'への自動補充を設定しました。':'自動生産を停止しました。'}:r
    },[on?'自動補充の確認':'全国の自動生産を停止',text,on?'設定する':'停止する'])
  }
  return {open,entry,bind,reset}
}
