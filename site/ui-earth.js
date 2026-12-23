/* 地球戦争が初めて開いた時だけ接続。描画ループや戦況には触れない。 */
(() => {
  'use strict';
  function connect(root) {
    const panel = root.querySelector('#eaPanel');
    const bar = root.querySelector('#eaRes');
    const names = {money:'国庫',mp:'人員',food:'食料',energy:'エネルギー',iron:'鉄鉱石',metal:'非鉄金属',rare:'レアメタル'};
    const label = (node, text) => node?.setAttribute('aria-label', text);
    const studies = {econ:'f_ind',army:'u_inf',navy:'u_nav',infra:'f_power',logi:'f_camp',admin:'f_gov'};
    let openTrade = '';
    // 価格・残高・推移は常時表示。数量は選んだ資源だけ開き、相場更新後も維持する。
    function market() {
      const rows = [];
      function show(item) {
        openTrade = item;
        for (const row of rows) {
          row.actions.hidden = row.item !== item;
          row.toggle.setAttribute('aria-expanded',String(!row.actions.hidden));
        }
      }
      for (const actions of panel.querySelectorAll('.mk-row .mk-bt')) {
        const item = actions.querySelector('[data-tr]')?.dataset.tr.split('|')[0];
        if (!Object.hasOwn(names,item)) continue;
        for (const b of actions.querySelectorAll('[data-tr]')) {
          const n = Number(b.dataset.tr.split('|')[1]);
          label(b, names[item] + 'を' + Math.abs(n) + (n>0?'買う':'売る'));
        }
        let toggle = actions.previousElementSibling;
        if (!toggle?.classList.contains('ea-trade-toggle')) {
          toggle = document.createElement('button');
          toggle.type = 'button';
          toggle.className = 'ea-trade-toggle';
          toggle.textContent = '売買';
          actions.id = 'eaTrade-' + item;
          toggle.setAttribute('aria-controls',actions.id);
          label(toggle,names[item] + 'の売買');
          actions.before(toggle);
        }
        toggle.onclick = () => show(openTrade === item ? '' : item);
        rows.push({item,actions,toggle});
      }
      show(openTrade);
    }
    function resources() {
      for (const b of bar.querySelectorAll('.ea-rc[data-rk]')) {
        const icon = b.firstElementChild, name = names[b.dataset.rk];
        if (name && icon && !icon.textContent) icon.append(name);
      }
    }
    function controls() {
      const screen = panel.dataset.screen || '';
      if (screen !== 'land:mkt') openTrade = '';
      if (!screen || screen === 'ax-orbit' || screen === 'forge') return;
      for (const b of panel.querySelectorAll('.ea-tabs button')) {
        b.setAttribute('aria-pressed', String(b.classList.contains('on')));
        const short = {biz:'連携',rep:'戦報',rank:'順位',guide:'ガイド'}[b.dataset.tb];
        const text = b.lastChild;
        if (short && text?.nodeType === 3 && text.textContent !== short) {
          label(b, short + '（' + text.textContent + '）');
          const long = document.createElement('span'), compact = document.createElement('span');
          long.className = 'ea-long-name'; long.textContent = text.textContent;
          compact.className = 'ea-short-name'; compact.textContent = short;
          text.replaceWith(long,compact);
        }
      }
      // 国名と国旗は上のナビに残し、パネルは現在の操作を見出しにする。
      if (screen.startsWith('land:') && root.querySelector('#eaNat .ea-flag')) {
        const heading = panel.querySelector(':scope > .ea-ph > h3');
        const flag = heading?.previousElementSibling;
        if (flag?.matches('.ea-flag') && heading.firstChild?.nodeType === 3) {
          flag.remove();
          heading.firstChild.textContent = '国家';
        }
      }
      if (screen.startsWith('world:')) {
        const shortcuts = panel.querySelector('.ax-links');
        const feedback = panel.querySelector(':scope > #eaFeedback');
        if (shortcuts && feedback) {
          label(feedback,'地球戦争の意見箱');
          feedback.textContent = '意見箱';
          feedback.removeAttribute('style');
          shortcuts.append(feedback);
        }
      }
      if (screen === 'land:set' || screen === 'found') {
        for (const b of panel.querySelectorAll('.ea-sel button')) {
          b.setAttribute('aria-pressed',String(b.classList.contains('on')));
        }
      }
      if (screen === 'land:set') {
        const tax = panel.querySelector('#eaTax');
        if (tax) {
          const announce = () => tax.setAttribute('aria-valuetext', tax.value + '％');
          announce();
          tax.addEventListener('input', announce);
        }
      }
      if (screen === 'land:biz') label(panel.querySelector('#eaYen'),'両替する金額（円）');
      if (screen === 'land:build') {
        for (const b of panel.querySelectorAll('.ea-fcb button')) {
          const title = b.closest('.ea-fc')?.querySelector('.ea-fch b')?.textContent || '';
          // 見出し「施設をまとめて操作」と重複する部分を省き、小画面の行末をそろえる。
          const full = b.textContent.replace(/^[＋▶⬆] */,'');
          label(b, title + '　' + full);
          b.textContent = full.replace('まとめて','');
        }
      }
      if (screen === 'land:tech') {
        for (const b of panel.querySelectorAll('[data-rs]')) {
          const row = b.closest('.ea-li');
          const title = row?.querySelector('.t b')?.textContent;
          if (title) label(b, title + ' を研究');
          const icon = row?.querySelector('.ea-ui');
          if (icon && Object.hasOwn(studies,b.dataset.rs)) {
            const img = document.createElement('img');
            img.src = 'geo/img/' + studies[b.dataset.rs] + '.webp';
            img.alt = '';
            img.className = 'ea-study-art';
            img.onerror = () => img.replaceWith(icon);
            icon.replaceWith(img);
          }
        }
      }
      if (screen === 'land:mkt') market();
    }
    new MutationObserver(controls).observe(panel,{childList:true});
    new MutationObserver(resources).observe(bar,{childList:true});
    controls(); resources();
  }
  const root = document.getElementById('eaUI');
  if (root) return connect(root);
  const ready = new MutationObserver(() => {
    const root = document.getElementById('eaUI');
    if (root) { ready.disconnect(); connect(root); }
  });
  ready.observe(document.body,{childList:true});
})();
