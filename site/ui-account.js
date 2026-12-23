/* 既存の操作ボタン・判定を保ち、画面の読み順と補助表示だけを整える。 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  function observe(el, fn, options = {childList:true}) {
    if (!el) return;
    new MutationObserver(fn).observe(el, options);
    fn();
  }
  function element(tag, name, label) {
    const node = document.createElement(tag);
    node.className = name;
    node.textContent = label;
    return node;
  }
  function statIcons(root,keys) {
    root?.querySelectorAll(':scope > div').forEach((cell,i)=>{
      const svg=cell.querySelector('svg');
      if(svg&&keys[i])svg.outerHTML=icI(keys[i],'record-art');
    });
  }
  function init() {
    const onb = $('onb'), foot = onb?.querySelector('.ob-foot');
    if (!foot || foot.querySelector('.account-links')) return;
    // 登録とログインを区別。既存の復旧手段をどれも1タップで開けるようにする。
    const links = element('div', 'account-links', '');
    const labels = ['ログイン','合言葉なしで復旧','相談する'];
    for (const btn of foot.querySelectorAll('.ob-help')) {
      const k = btn.matches('.ob-back2') ? 0 : btn.matches('.ob-back3') ? 1 : 2;
      btn.setAttribute('aria-label',labels[k]+'　'+btn.textContent);
      btn.textContent = labels[k];
      links.appendChild(btn);
    }
    if (links.childElementCount) foot.appendChild(links);
    for (const [key, text] of Object.entries({onbName:'なまえ',onbHandle:'フレンド用のID',onbBio:'ひとこと（任意）'})) {
      $(key)?.setAttribute('aria-label',text);
    }
    $('onbHandle')?.setAttribute('aria-describedby','hdlNote');
    $('hdlNote')?.setAttribute('aria-live','polite');
    $('onbErr')?.setAttribute('role','alert');
    const chips=$('obChips');
    if(chips){
      const examples=element('details','ob-examples','');
      chips.before(examples);
      examples.append(element('summary','','例文から選ぶ'),chips);
      const hint=chips.closest('.ob-pane')?.querySelector('p');
      if(hint)hint.textContent='あとで書いてもいいよ';
    }
    const photo = onb.querySelector('.photo-btn');
    if (photo) {
      photo.tabIndex=0;
      photo.setAttribute('role','button');
      photo.addEventListener('keydown',e=>{
        if(e.key==='Enter'||e.key===' '){e.preventDefault();photo.click()}
      });
    }
    observe($('emoGrid'),()=>{
      $('emoGrid').querySelectorAll('button').forEach((btn,i)=>{
        btn.setAttribute('aria-label','アイコン '+(i+1));
        btn.setAttribute('aria-pressed',String(btn.classList.contains('sel')));
      });
    });
    observe($('obSteps'),()=>{
      onb.querySelectorAll('.ob-pane').forEach(pane=>{pane.inert=!pane.matches('.on')});
      onb.querySelectorAll('.ob-steps button').forEach(btn=>{
        if(btn.matches('.on'))btn.setAttribute('aria-current','step');
        else btn.removeAttribute('aria-current');
      });
      $('obBack').disabled=!$('obBack').matches('.show');
    },{subtree:true,attributes:true,attributeFilter:['class']});
    observe($('onbLead'),()=>{
      const lead=$('onbLead');
      if (lead.textContent.startsWith('ようこそ、アツマル星系へ。'))lead.textContent='3ステップで自分だけのパスポートを作ろう';
    });
    // ソフトキーボードが表示されたときにも入力内容と決定ボタンを見せる。
    const vv = window.visualViewport;
    if(vv){
      const fit=()=>{
        const typing = document.activeElement?.matches('#onb input,#akOv input,.xf-c input');
        const small = typing && vv.scale===1 && vv.height+100<innerHeight;
        for(const root of [onb,$('akOv'),document.querySelector('.xf-ov')]){
          if(!root)continue;
          if(small && root.contains(document.activeElement)) {
            root.style.setProperty('--acc-top',vv.offsetTop+'px');
            root.style.setProperty('--acc-height',vv.height+'px');
          } else {
            root.style.removeProperty('--acc-top');
            root.style.removeProperty('--acc-height');
          }
        }
      };
      vv.addEventListener('resize',fit);
      document.addEventListener('focusin',fit);
      document.addEventListener('focusout',fit);
    }

    function markSwitches(root) {
      root.querySelectorAll('button.sw').forEach(btn=>{
        const title=btn.parentElement.querySelector('.ri')?.cloneNode(true);
        title?.querySelector('small')?.remove();
        if(!title)return;
        btn.setAttribute('role','switch');
        btn.setAttribute('aria-label',title.textContent.trim());
        observe(btn,()=>btn.setAttribute('aria-checked',String(btn.classList.contains('on'))),
          {attributes:true,attributeFilter:['class']});
      });
    }
    // ウィジェットを作り直さず、元の行を分類して並べ直す。
    observe($('meBody'),()=>{
      const panel=$('meBody').querySelector('.stg'), list=panel?.querySelector('.list');
      if(!list||panel.classList.contains('account-layout')||!list.querySelector('#rowEdit'))return;
      const first=list.previousElementSibling;
      const progress=panel.querySelector('.bprog'), grid=panel.querySelector('.bgrid');
      const last=progress?.previousElementSibling;
      const help=panel.querySelector('#rowFb')?.closest('.list')?.previousElementSibling;
      if(!first||!last||!grid||!help)return;
      panel.classList.add('account-layout');
      statIcons(panel.querySelector('.me-stats'),['sync','ippo','chars']);
      const edit=panel.querySelector('#meEdit');
      if(edit){
        edit.setAttribute('aria-label','プロフィールを編集');
        edit.append('編集');
      }
      // 同じ操作を並べず、見出しの下で必要な設定だけ開けるようにする。
      const section=(heading,art,...content)=>{
        const group=element('details','my-folder','');
        const label=element('summary','','');
        const icon=element('img','folder-art','');
        icon.src=art;
        icon.alt='';
        icon.decoding='async';
        label.append(icon,...heading.childNodes);
        heading.replaceWith(group);
        group.append(label,...content);
        return group;
      };
      first.textContent='称号とGショップ';
      help.textContent='サポートとアプリ情報';
      const sections=[
        ['通知となかま','img/tab_plaza.webp',['rowPush','v14Auto','swInvite','swQchat','swChatBadge','rowBlock']],
        ['音・振動・画面',IC.gear,['swSound','rgVol','swVib','swMotion','rowGfx','rowFont']],
        ['アプリと引き継ぎ','img/sp_rocket.webp',['rowXfer','rowInstall','rowNews','rowUpd']]
      ];
      let after=list;
      for(const [title,art,ids] of sections){
        const group=element('div','list',''), head=element('div','',title);
        ids.forEach(id=>{const row=list.querySelector('#'+id)?.closest('.row');if(row)group.appendChild(row)});
        after.after(head);
        after=section(head,art,group);
        // ビジネスの星の設定ショートカットはこの行までスクロールする。
        if(group.querySelector('#rowPush')&&document.body.classList.contains('peek'))after.open=true;
      }
      const helpList=panel.querySelector('#rowFb').closest('.list');
      list.querySelectorAll('a[href="request.html"],[onclick*="openSurvey"],[onclick*="tipOpen"]').forEach(row=>helpList.prepend(row));
      const shop=section(first,IC.shop,list);
      shop.after(section(last,'img/star_medal.webp',progress,grid));
      section(help,'img/ic/book.webp',helpList);
      // 行の先頭にある装飾絵文字を同じ線幅の既存アイコンに統一する。
      if(typeof ICON!=='undefined') {
        for (const [sel,key] of Object.entries({
          '#rowTitle':'trophy','#rowPush':'bell','#rowXfer':'install','#rowDel':'block',
          '[href="request.html"]':'mail','[onclick*="openSurvey"]':'info','[onclick*="tipOpen"]':'heart'
        })){
          const label=panel.querySelector(sel+' .ri');
          if(label&&ICON[key]&&label.firstChild?.nodeType===3){
            label.firstChild.textContent=label.firstChild.textContent.replace(/^\S+ +/,'');
            label.insertAdjacentHTML('afterbegin',ICON[key]);
          }
        }
      }
      const vol=$('rgVol');
      if(vol){
        const label=vol.parentElement.querySelector('.ri');
        label.textContent='効果音の大きさ';
        vol.setAttribute('aria-label',label.textContent);
        const val=element('output','my-vol','');
        val.htmlFor.add(vol.id);
        const update=()=>{val.textContent=vol.value+'%'};
        update();
        vol.addEventListener('input',update);
        label.appendChild(val);
      }
      markSwitches(panel);
    });

    observe($('shBody'),()=>{
      const body=$('shBody'), kind=$('sheet')?.dataset.k;
      if(kind==='push'){
        for(const button of body.querySelectorAll('[data-tp]')){
          const label=button.parentElement.querySelector('.ri');
          const art={social:'chars',race:'race'}[button.dataset.tp];
          if(!label||!art||label.querySelector('img'))continue;
          label.textContent=label.textContent.replace(/^\S+ +/,'');
          label.insertAdjacentHTML('afterbegin',icI(art,'topic-icon'));
        }
        markSwitches(body);
      }
      if(kind==='delacct')$('delIn')?.setAttribute('aria-label','確認のため「削除する」と入力');
      if(kind==='titles'){
        body.querySelectorAll('[data-flt],[data-tc]').forEach(btn=>{
          btn.setAttribute('aria-pressed',String(btn.matches('.on')));
        });
      }
      if(kind!=='acshop'||!body.querySelector('.ac-bal')||body.querySelector('.shop-nav'))return;
      const heads=body.querySelectorAll('.card h5');
      if(heads.length<2)return;
      const sections={'ビジネスの星':'biz','一歩の育毛日記':'ippo','Gでしか買えない称号':'trophy'};
      for(const head of heads){
        const art=sections[head.textContent.trim()];
        if(art)head.insertAdjacentHTML('afterbegin',icI(art,'topic-icon'));
      }
      for(const label of body.querySelectorAll('.ac-it>span:first-child')){
        const t=label.firstChild;
        if(t?.nodeType===3)t.textContent=t.textContent.replace(/^[\p{Extended_Pictographic}\uFE0F]+\s*/u,'');
      }
      const nav=element('select','shop-nav','');
      nav.setAttribute('aria-label','ショップの売り場へ移動');
      nav.add(new Option('売り場を選ぶ',''));
      heads.forEach((h,i)=>nav.add(new Option(h.textContent,String(i))));
      nav.onchange=()=>{
        if(nav.value==='')return;
        const dest=heads[+nav.value];
        dest.tabIndex=-1;
        dest.focus({preventScroll:true});
        dest.scrollIntoView({block:'start'});
        nav.value='';
      };
      heads[0].closest('.card').before(nav);
    });

    // 全画面を監視せず、body直下に開くアカウント関連ダイアログだけに適用。
    function modal(node){
      if(node.nodeType!==1)return;
      if(node.id==='akOv'){
        node.setAttribute('role','dialog');
        node.setAttribute('aria-label',node.querySelector('.ak-h b')?.textContent||'アカウント');
        node.querySelector('.ak-msg')?.setAttribute('role','alert');
        node.querySelectorAll('.ak-in').forEach(input=>{
          const label=input.previousElementSibling;
          if(label?.matches('.ak-l'))input.setAttribute('aria-label',label.textContent);
        });
        const login=node.querySelector('#akIn');
        if(login)login.textContent='ログインする';
      }else if(node.matches('.pc-ov')){
        const close=element('button','ac-close','×');
        close.setAttribute('aria-label','プロフィールを閉じる');
        close.onclick=()=>node.click();
        node.setAttribute('role','dialog');
        node.setAttribute('aria-label','プロフィール');
        node.appendChild(close);
        const card=node.querySelector('.pc-card');
        observe(card,()=>{
          statIcons(card.querySelector('.pc-stats'),['sync','ippo','jump','chars']);
          const detail=card.querySelector('.empty span');
          if(detail?.textContent.includes('.sql'))detail.textContent='いったん閉じて、もう一度開いてね。';
        });
      }else if(node.matches('.xf-ov')){
        node.querySelectorAll('#xfIn,#xfIn2').forEach(el=>el.setAttribute('aria-label','8文字の引き継ぎコード'));
      }
    }
    new MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(modal))).observe(document.body,{childList:true});
  }
  if(document.readyState==='loading'||(document.readyState==='interactive'&&!document.querySelector('.ob-help')))document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
