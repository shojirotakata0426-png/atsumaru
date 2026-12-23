/* ソーシャル画面だけの補助。既存の送信・既読・申請処理には触れない。 */
(() => {
  const sheet = document.getElementById('sheet');
  const body = document.getElementById('shBody');
  const friends = document.getElementById('frBody');
  if (!sheet || !body || !friends) return;
  function artwork(src,css='community-art') {
    const image=document.createElement('img');
    image.alt='';
    image.src=src;
    image.decoding='async';
    image.className=css;
    return image;
  }

  const stamp = document.getElementById('stampBtn');
  if (stamp) {
    stamp.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 8q0-4 4-4h8q4 0 4 4v6l-6 6H8q-4 0-4-4zM14 20v-3q0-3 3-3h3M9 9v1m6-1v1m-7 3q2 2 4 1"/></svg>';
    stamp.setAttribute('aria-controls','stampRow');
    const row = document.getElementById('stampRow');
    const update = () => stamp.setAttribute('aria-expanded', String(row.classList.contains('on')));
    new MutationObserver(update).observe(row, {attributes:true, attributeFilter:['class']});
    stamp.addEventListener('click', () => {
      const pinned = body.scrollHeight - body.scrollTop - body.clientHeight < 40;
      if (pinned) requestAnimationFrame(() => {
        if (sheet.dataset.k === 'plaza' || sheet.dataset.k === 'dm') body.scrollTop = body.scrollHeight;
      });
    },true);
    update();
  }

  function friendLabels() {
    const input = friends.querySelector('#idIn');
    if (!input) return;
    input.setAttribute('aria-label','友だちのID');
    input.enterKeyHint = 'search';
    for (const button of friends.querySelectorAll('[data-dec], [data-acc]')) {
      const name = button.closest('.frq')?.querySelector('.fr-t b')?.textContent;
      button.setAttribute('aria-label', (name || '相手') + 'の申請を' + (button.hasAttribute('data-dec') ? '断る' : '承認'));
    }
  }
  new MutationObserver(friendLabels).observe(friends,{childList:true,subtree:true});
  friendLabels();

  // リンク・投票カードにはボタンを入れず、全文をそのまま表示。
  function notices() {
    for (const tile of body.querySelectorAll('.nt-ops .nt-tile')) {
      if (tile.firstElementChild) continue;
      const item = tile.closest('.nt-ops');
      const topic = item.querySelector('.nt-cat')?.textContent;
      const headline = item.querySelector('.nt-h')?.textContent || '';
      const src = item.hasAttribute('data-poll') ? 'img/vote_box.webp'
        : item.hasAttribute('data-go') ? IC.chars
        : topic==='地球戦争' ? 'img/sp_planet.webp'
        : topic==='朝刊・夕刊' || /^(朝刊|夕刊)/.test(headline) ? 'img/ic/book.webp'
        : topic==='競馬' || /^競馬/.test(headline) ? IC.race
        : /メンテ|不具合/.test(headline) ? IC.gear
        : 'img/ic/flag.webp';
      tile.replaceChildren(artwork(src));
    }
    for (const mark of body.querySelectorAll('.nt-av > span')) {
      if (mark.textContent==='\u{1F381}'&&!mark.classList.contains('av')) mark.replaceChildren(artwork('img/winter_gift.webp'));
    }
    for (const tab of body.querySelectorAll('[data-ntf]')) {
      tab.setAttribute('aria-pressed',String(tab.classList.contains('on')));
    }
    for (const text of body.querySelectorAll('div.nt-ops:not([data-poll],[data-go]) .nt-b')) {
      if (text.textContent.length < 45 && text.textContent.split('\n').length <= 3) continue;
      if (text.nextElementSibling?.matches('.nt-read')) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'nt-read';
      function fold(compact) {
        text.classList.toggle('compact',compact);
        button.textContent = compact ? '続きを読む' : '閉じる';
        button.setAttribute('aria-expanded',String(!compact));
      }
      fold(true);
      button.onclick = event => {
        event.stopPropagation();
        fold(!text.classList.contains('compact'));
        if (button.getBoundingClientRect().top < body.getBoundingClientRect().top + 56) {
          text.closest('.nt').scrollIntoView({block:'start'});
        }
      };
      text.after(button);
    }
  }

  // 更新履歴は通信せず、表示済みの過去分を絞り込む。
  function updates() {
    const items = [...body.querySelectorAll('.upd-old')];
    if (items.length < 6 || body.querySelector('.update-filter')) return;
    const input = document.createElement('input');
    input.type = 'search';
    input.className = 'update-filter';
    input.placeholder = '過去の更新を検索';
    input.setAttribute('aria-label',input.placeholder);
    const count = document.createElement('div');
    count.className = 'update-count';
    count.setAttribute('role','status');
    const normalize = t => t.normalize('NFKC').toLowerCase();
    const words = items.map(item => normalize(item.textContent));
    input.oninput = () => {
      const query = normalize(input.value.trim());
      let n = 0;
      items.forEach((item,i) => {
        item.hidden = !words[i].includes(query);
        if (!item.hidden) n++;
      });
      count.textContent = query ? (n ? n + '件の更新' : '一致する更新はありません') : '';
    };
    items[0].before(input,count);
  }

  function pressed() {
    for (const b of body.querySelectorAll('[data-mg],[data-mt]')) {
      b.setAttribute('aria-pressed',String(b.classList.contains('on')));
    }
  }
  function refresh() {
    const kind = sheet.dataset.k;
    const icon = document.getElementById('shIc');
    const image = {plaza:'img/tab_plaza.webp',online:'img/tab_friends.webp',
      meets:'img/ic/calendar.webp',upd:'img/sp_rocket.webp',poll:'img/vote_box.webp',
      titles:'img/star_medal.webp',push:'img/tab_plaza.webp'}[kind];
    if (image && icon && !icon.querySelector('img')) {
      icon.classList.add('has-img');
      icon.replaceChildren(artwork(image,'ici shi'));
    }
    if (kind === 'notif') notices();
    if (kind === 'invite' || kind === 'dm') {
      for (const notice of body.querySelectorAll('.note,.sys')) {
        if (/setup_v\d+\.sql/.test(notice.textContent)) notice.textContent=kind==='dm'
          ? 'メッセージを読み込めませんでした。もう一度開いてね。'
          : '招待の記録を読み込めませんでした。あとでまた開いてね。';
      }
    }
    if (kind === 'upd') updates();
    if (kind === 'meets') {
      body.querySelector('#mtNote')?.setAttribute('aria-label','待ち合わせのひとこと');
      for(const button of body.querySelectorAll('[data-mg]')){
        const game=PG[button.dataset.mg];
        if(game && IC[game.pub] && !button.querySelector('img')) button.replaceChildren(artwork(IC[game.pub]),game.name);
      }
      for(const icon of body.querySelectorAll('.mt-c .mt-g')){
        const game=Object.values(PG).find(g=>g.ic===icon.textContent);
        if(game && IC[game.pub]) icon.replaceChildren(artwork(IC[game.pub]));
      }
      pressed();
    }
    if (kind === 'dm' || kind === 'plaza') {
      const input = document.getElementById('chatIn');
      if (input) {
        const recipient = document.getElementById('shT')?.textContent;
        input.setAttribute('aria-label',kind === 'dm' ? recipient + 'さんへのメッセージ' : '広場へのメッセージ');
        input.placeholder = kind === 'dm' ? 'メッセージ' : '広場で話そう';
      }
      body.querySelector('#chatList')?.setAttribute('role','log');
    }
  }
  // シートの入れ替え時だけ実行。長い一覧のスクロール・新着チャットは監視しない。
  new MutationObserver(refresh).observe(body,{childList:true});
  body.addEventListener('click',e => {
    if (sheet.dataset.k === 'meets' && e.target.closest('[data-mg],[data-mt]')) pressed();
  });
  refresh();
})();
