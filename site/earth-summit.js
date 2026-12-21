/* 週末の首脳会議。代表国・開会日時・得票はすべてサーバーの値を使う。 */
export function createSummit(ctx){
  const {EA,$,ico,esc,alive,sb,toast,H,SFX,panel,closePanel,confirmEa,openWorld,openLand,openArmy,wName,navOn}=ctx;
  const agenda={
    build:['都市建設','各地の施設を整える'],
    trade:['国際交易','市場で資源を融通し合う'],
    train:['共同訓練','各国で部隊を育てる']
  };
  const followUp={
    build:['施設を見る',()=>openLand('build')],
    trade:['市場を見る',()=>openLand('mkt')],
    train:['部隊の生産を見る',()=>openArmy('make')]
  };
  const day=new Intl.DateTimeFormat('ja-JP',{month:'numeric',day:'numeric',timeZone:'Asia/Tokyo'});
  const clock=new Intl.DateTimeFormat('ja-JP',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Tokyo'});
  const stamp=(at,hm=false)=>(hm?clock:day).format(new Date(at));
  const total=r=>Object.keys(agenda).reduce((s,k)=>s+Number(r.votes[k]||0),0);
  const wid=()=>EA.wid||1;
  const last=d=>d.messages?.at(-1)?.id;
  const allowed=d=>d.open&&d.mine;
  const refresh='<svg aria-hidden="true" class="ea-i" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="M20 10A8 8 0 1 0 19 16M20 4v6h-6"/></svg>';
  let current=null;
  const active=s=>current===s&&EA.on&&EA.panelKey==='summit'&&wid()===s.w&&alive()&&s.root===$('g7Wrap');
  function reset(){
    current?.off?.();
    current=null;
    if(EA.panelKey==='summit'){closePanel();$('g7Wrap')?.remove()}
  }
  function open(back){
    if(!alive()){toast('建国すると、首脳会議に参加できます');return}
    current?.off?.();
    const s=current={w:wid(),d:null,busy:false,next:0,page:'vote',draft:'',seen:null,readyAt:0};
    $('eaAdv')?.remove();
    navOn('world');
    panel('summit','<section class="ax-wrap g7" id="g7Wrap">'+
      '<div class="ax-header"><button id="g7Back" aria-label="戻る">'+ico('back')+'</button><b>G7 首脳会議</b>'+
      '<button id="g7Update" aria-label="会議を更新">'+refresh+'</button><button data-x aria-label="閉じる">'+ico('x')+'</button></div>'+
      '<div id="g7Nav" class="ax-switch"></div><div id="g7Warn" role="status"></div>'+
      '<div id="g7Body"><div class="ax-note">会場を確認しています…</div></div></section>',true);
    s.root=$('g7Wrap');
    $('g7Back').onclick=()=>{H(5);s.off?.();typeof back==='function'?back():openWorld('news')};
    $('g7Update').onclick=()=>query(s);
    $('g7Wrap').onclick=async e=>{
      const b=e.target.closest('button');
      if(!b||b.disabled||!active(s))return;
      const {page,choice,report,goal}=b.dataset;
      if(goal&&Object.hasOwn(followUp,goal)&&s.d?.previous?.winners?.includes(goal)){
        H(5);reset();return followUp[goal][1]();
      }
      if(page&&page!==s.page&&s.d){
        H(5);s.page=page;s.next=Math.min(s.next,Date.now()+3000);
        paint(s,true);return;
      }
      if(choice&&!s.writing&&!s.confirming&&allowed(s.d)&&!s.d.vote){
        const round=s.d.round;
        s.confirming=true;
        try{if(!await confirmEa('「'+agenda[choice][0]+'」に投票','自国の1票を使います。投票後の変更はできません。','投票する'))return}
        finally{s.confirming=false}
        if(active(s)&&round===s.d.round&&s.page==='vote'&&allowed(s.d)&&!s.d.vote)query(s,'vote',choice);
      }
      if(report&&!s.writing&&s.page==='chat'&&allowed(s.d)){
        const {round,demo}=s.d;
        const target=()=>s.d.messages.find(m=>String(m.id)===report&&!m.mine&&!m.reported);
        const m=target();if(!m)return;
        const details=demo?'体験版のため、運営には送信されません。':
          'この発言の内容と発言した国を運営に知らせます。迷惑な発言や個人情報の書き込みに使ってください。';
        if(!await confirmEa(m.nation+'の発言を通報',details,demo?'通報を試す':'通報する',true))return;
        if(active(s)&&s.page==='chat'&&round===s.d.round&&allowed(s.d)){
          if(target())query(s,'report',report);
          else toast('この発言はもう通報できません');
        }
      }
    };
    return query(s);
  }
  function hero(d){
    const role=d.open?(d.mine?'代表国':'見学'):(d.mine?'代表候補':'次回予告');
    const title=d.open?'首脳会議 開催中':'次の首脳会議';
    const when=d.demo?'毎週土・日の会議を再現中':(d.open?stamp(d.end)+'（月）0時 閉会':stamp(d.next)+'（土）0時 開会')+' ・ 日本時間';
    return '<div class="g7Hero"><span>'+(d.demo?'体験版 ・ CPUと練習':esc(wName()))+'　/　'+role+'</span>'+
      '<h3>'+title+'</h3><small>'+ico('clock',15)+when+'</small></div>';
  }
  function schedule(d){
    return '<div class="g7Rule"><b>毎週土曜 0時 〜 月曜 0時</b>（日本時間）'+
      '<p>開会後、最初に会場を開いた時の総合戦力で上位7か国が代表に選ばれます。閉会まで顔ぶれは変わりません。</p>'+
      (d.demo?'<small>体験版では曜日を問わず参加できます。</small>':d.open?'<small>次回は '+stamp(d.next)+'（土）0時 開会</small>':'')+'</div>';
  }
  function history(d){
    const p=d.previous;
    if(!p)return '<p>前回の決議はありません。</p>';
    const keys=p.winners.filter(k=>Object.hasOwn(agenda,k));
    const names=keys.map(k=>agenda[k][0]);
    return '<section class="g7Previous"><span>'+(d.demo?'CPUの投票例':stamp(p.start)+' 開催')+' ・ 前回の決議</span><b>'+
      (names.length?names.join('・'):'投票なし')+'</b><small>'+
      Object.keys(agenda).map(k=>agenda[k][0]+' '+Number(p.votes[k]||0)+'票').join('　')+'</small></section>'+
      keys.map(k=>'<button type="button" class="ax-button" data-goal="'+k+'">'+
        ico(k==='build'?'gov':k==='trade'?'shop':'camp',17)+followUp[k][0]+'</button>').join('');
  }
  function vote(d){
    const can=allowed(d)&&!d.vote;
    const count=total(d);
    const votes=Object.entries(agenda).map(([key,[name,desc]])=>{
      const n=Number(d.votes[key]||0),mine=d.vote===key;
      return '<button class="g7Choice'+(mine?' picked':'')+'" '+(can?'data-choice="'+key+'"':'disabled')+'>'+
          '<i class="g7Thumb '+key+'" aria-hidden="true"></i><span><b>'+name+'</b>'+(mine?'<em>'+ico('check',13)+'自国</em>':'')+
          '<small>'+desc+'</small><progress max="'+(count||1)+'" value="'+n+'" aria-label="'+name+'の得票"></progress></span>'+
          '<strong>'+n+'票</strong>'+(can?'<i class="g7Ballot" aria-hidden="true"></i>':'')+'</button>';
    }).join('');
    return hero(d)+(d.open?
      '<div class="g7Title"><h4>来週、何に協力する？</h4><small>'+count+' / '+d.members.length+' 票</small></div>'+
      '<p>'+(can?'代表国は1国1票。投票したい目標を選ぼう。':d.vote?'投票済みです。会議室で意見を交わそう。':'投票と会議室は代表国限定です。集計は全員が見られます。')+'</p>'+votes:
      '<p>'+(d.mine?'現在、あなたの国は上位7か国に入っています。':'総合戦力で上位7か国に入ると、投票や話し合いに参加できます。')+'</p>'+
      '<button data-page="seats" class="ax-button">'+ico('rank')+'代表候補を見る</button>')+
      '<p>最多票の目標を世界に呼びかけます。共同任務の条件や報酬は変わりません。</p>'+
      history(d)+schedule(d);
  }
  function seats(d){
    return '<div class="g7Title"><h4>'+(d.open?'今回の代表国':'現在の代表候補')+'</h4><small>総合戦力順</small></div>'+
      '<ol class="g7Seats">'+d.members.map(m=>'<li'+(m.mine?' class="picked"':'')+'><i>'+Number(m.rank)+'</i>'+
        '<span><b>'+esc(m.nation)+'</b>'+(m.mine?'<em>自国</em>':'')+'<small>総合戦力 '+Number(m.power).toLocaleString('ja-JP')+'</small></span>'+
        (d.open?m.voted?'<em>'+ico('check',14)+'投票済み</em>':'<small>未投票</small>':'')+'</li>').join('')+'</ol>'+
        (!d.members.length?'<p>現在、代表候補はありません。</p>':'')+schedule(d)+history(d);
  }
  function chat(d){
    if(!allowed(d))return hero(d)+'<div class="ax-note">'+ico('lock',18)+' '+
      (d.open?'会議室は今回の代表国だけが利用できます。':'代表国に選ばれると、開催中に会議室が開きます。')+'</div>'+
      '<button class="ax-button" data-page="seats">'+ico('people')+'代表国を確認</button>'+schedule(d);
    return '<div class="g7Chat"><small>'+ico('lock',14)+(d.demo?'CPUとの練習 ・ 外部への送信なし':'代表国だけの会議室 ・ '+stamp(d.end)+' 0時まで')+'</small>'+
      '<div id="g7Log" role="log" aria-label="会議の発言"></div>'+
      '<button id="g7New" hidden>新着の発言を見る</button>'+
      '<form id="g7Form"><input type="text" class="ea-in" id="g7Text" maxlength="240" enterkeyhint="send" autocomplete="off" aria-label="会議で発言" placeholder="意見を書く（120文字まで）">'+
      '<button id="g7Send" type="submit" aria-label="送信" disabled>'+ico('send',21)+'</button></form>'+
      '<small>本名や学校名などは書かないでね。<span id="g7Count"></span></small></div>';
  }
  function messages(s,force,newPost=true){
    const log=$('g7Log'),jump=$('g7New');
    const follow=force||log.scrollHeight-log.clientHeight-log.scrollTop<42;
    const first=log.firstElementChild;
    const anchor=first&&Array.from(log.children).find(el=>el.offsetTop+el.offsetHeight>log.scrollTop);
    const offset=anchor?anchor.offsetTop-log.scrollTop:0;
    const flag=m=>m.mine?'':'<button type="button" class="g7Flag" data-report="'+esc(m.id)+'" '+
      (m.reported?'disabled aria-label="通報済み"':'aria-label="'+esc(m.nation)+'の発言を通報" title="発言を通報"')+'>'+
      ico(m.reported?'check':'flag',15)+'</button>';
    log.innerHTML=s.d.messages.map(m=>'<div class="g7Line'+(m.mine?' mine':'')+'" data-mid="'+esc(m.id)+'"><small><span>'+
      esc(m.nation)+' ・ '+(s.d.demo?'':stamp(m.at)+' ')+stamp(m.at,true)+'</span>'+flag(m)+'</small><div style="overflow-wrap:anywhere">'+esc(m.text)+'</div></div>').join('')||
      '<div class="ax-note">まだ発言はありません。どの目標に協力したい？</div>';
    if(follow||newPost)jump.hidden=follow;
    if(follow)log.scrollTop=log.scrollHeight;
    else if(anchor){
      const kept=Array.from(log.children).find(el=>el.dataset.mid===anchor.dataset.mid);
      log.scrollTop=kept?kept.offsetTop-offset:0;
    }
    s.seen=last(s.d);
  }
  function sendState(s){
    const button=$('g7Send');if(!button)return;
    const wait=Math.max(0,Math.ceil((s.readyAt-Date.now())/1000));
    if(!wait)s.readyAt=0;
    button.disabled=!s.draft.trim()||s.writing||wait>0;
    if(button.dataset.wait===String(wait))return;
    button.dataset.wait=String(wait);
    button.setAttribute('aria-label',wait?'次の発言まで残り'+wait+'秒':'送信');
    button.innerHTML=wait?wait+'秒':ico('send',21);
  }
  function bindChat(s){
    const input=$('g7Text'),log=$('g7Log'),jump=$('g7New');
    let composing=false,imeEnter=false;
    const sync=()=>{
      // Match PostgreSQL char_length, including supplementary Unicode characters.
      const chars=Array.from(input.value);
      if(chars.length>120&&!composing){
        const caret=input.selectionStart;
        chars.length=120;
        input.value=chars.join('');
        if(caret!=null)input.setSelectionRange(caret,caret);
      }
      s.draft=input.value;
      $('g7Count').textContent=chars.length+'/120';
      sendState(s);
    };
    input.value=s.draft;sync();
    input.oninput=sync;
    input.oncompositionstart=()=>{composing=true};
    input.oncompositionend=()=>{composing=false;sync()};
    input.onkeydown=e=>{
      imeEnter=e.key==='Enter'&&(e.isComposing||e.keyCode===229);
      if(imeEnter)setTimeout(()=>{imeEnter=false},0);
    };
    $('g7Form').onsubmit=e=>{
      e.preventDefault();
      if(!composing&&!imeEnter&&!s.writing&&Date.now()>=s.readyAt&&s.draft.trim())query(s,'say',s.draft.trim());
    };
    jump.onclick=()=>{log.scrollTop=log.scrollHeight;jump.hidden=true};
    log.onscroll=()=>{if(log.scrollHeight-log.clientHeight-log.scrollTop<42)jump.hidden=true};
    const vp=window.visualViewport;
    if(vp){
      const adjust=()=>{
        if(!active(s)||s.page!=='chat'||!input.isConnected)return;
        const panel=$('eaPanel');
        const blocked=Math.max(0,innerHeight-vp.height-vp.offsetTop);
        const keyboard=blocked>100;
        if(keyboard){
          panel.style.setProperty('--g7-top',vp.offsetTop+'px');
          panel.style.setProperty('--g7-height',vp.height+'px');
        }
        panel.classList.toggle('g7Typing',keyboard);
      };
      vp.addEventListener('resize',adjust);vp.addEventListener('scroll',adjust);
      s.off=()=>{
        vp.removeEventListener('resize',adjust);vp.removeEventListener('scroll',adjust);
        const el=$('eaPanel');el.classList.remove('g7Typing');
        el.style.removeProperty('--g7-top');el.style.removeProperty('--g7-height');
        s.off=null;
      };
      adjust();
    }
  }
  function paint(s,change=false,prev=null,action='read'){
    const d=s.d,body=$('g7Body'),nav=$('g7Nav');
    const inChat=s.page==='chat'&&allowed(d);
    if(inChat)s.seen=last(d);
    const unread=allowed(d)&&last(d)&&last(d)!==s.seen;
    const links=[['vote','議題・投票'],['seats',d.open?'代表国':'代表候補'],['chat',(!allowed(d)?ico('lock',13):'')+'会議室'+(unread?'<i aria-label="新着"></i>':'')]]
      .map(([p,label])=>'<button data-page="'+p+'" aria-pressed="'+(s.page===p)+'" class="ax-button'+(p===s.page?' is-on':'')+'">'+label+'</button>').join('');
    if(s.nav!==links){nav.innerHTML=links;s.nav=links}
    if(!change&&inChat&&$('g7Log')){
      const added=last(d)!==last(prev);
      if(added||action==='say'||action==='report'||JSON.stringify(d.messages)!==JSON.stringify(prev.messages))messages(s,action==='say',added);
      return;
    }
    if(!change&&prev&&JSON.stringify([d.members,d.votes,d.vote,d.previous])===JSON.stringify([prev.members,prev.votes,prev.vote,prev.previous]))return;
    s.off?.();
    const y=change?0:body.scrollTop;
    body.innerHTML=({vote,seats,chat})[s.page](d);
    body.scrollTop=y;
    if(inChat){bindChat(s);messages(s,true)}
  }
  async function query(s,action='read',value=''){
    if(!active(s)||s.writing||(s.busy&&action==='read'))return;
    const write=action!=='read',index=s.index=(s.index||0)+1;
    s.busy=true;s.writing=write;
    $('g7Update').disabled=true;
    if(write&&$('g7Send'))$('g7Send').disabled=true;
    let r;
    try{
      const result=await sb.rpc('ax_summit',{p_w:s.w,p_do:action,p_value:value,p_round:write?s.d.round:null});
      if(!result.error)r=result.data;
      else if(result.error.code==='PGRST202')r={msg:'この世界ではまだ会議を開けません。'};
    }catch{}
    if(!active(s)||s.index!==index)return;
    s.busy=s.writing=false;
    $('g7Update').disabled=false;
    const warn=$('g7Warn');
    if(!r?.ok||r.wid!==s.w){
      warn.textContent=r?.msg||'通信できませんでした。右上の更新ボタンで確認できます。';
      if(!s.d)$('g7Body').innerHTML='<button class="ax-button" id="g7Again">もう一度確認する</button>';
      if($('g7Again'))$('g7Again').onclick=()=>query(s);
      if($('g7Text'))$('g7Text').oninput();
      s.next=Date.now()+(write?3000:30000);
      return;
    }
    warn.textContent='';
    const prev=s.d,change=!prev||prev.round!==r.round||prev.open!==r.open||prev.mine!==r.mine;
    s.d=r;
    if(change){s.page='vote';s.draft='';s.seen=last(r);s.readyAt=0}
    if(action==='say')s.readyAt=Date.now()+3000;
    else if(change&&allowed(r)){
      const spoken=r.messages.filter(m=>m.mine).at(-1);
      const elapsed=Date.parse(r.now)-Date.parse(spoken?.at);
      if(elapsed>=0&&elapsed<3000)s.readyAt=Date.now()+3000-elapsed;
    }
    if(action==='say'&&s.draft.trim()===value){
      s.draft='';
      if($('g7Text'))$('g7Text').value='';
    }
    paint(s,change,prev,action);
    if($('g7Text')&&write)$('g7Text').oninput();
    if(write){H(8);SFX('tap');if(action==='vote')toast('「'+agenda[value][0]+'」に投票しました')}
    if(action==='report')toast(r.demo?'体験版のため、運営への送信はありません':'通報を受け付けました');
    const delay=r.open?s.page==='chat'&&r.mine?5000:20000:90000;
    const remaining=Date.parse(r.open?r.end:r.next)-Date.parse(r.now);
    s.next=Date.now()+Math.min(delay,remaining>0?remaining+500:delay);
  }
  function tick(){
    const s=current;if(!s)return;
    if(!active(s)){reset();return}
    if(s.readyAt&&s.page==='chat'&&!document.hidden)sendState(s);
    if(!s.busy&&Date.now()>=s.next&&!document.hidden&&!$('eaUI')?.inert&&!$('eaModal').classList.contains('on'))query(s);
  }
  return {open,reset,tick};
}
