/* 地球戦争が初めて開いた時だけ接続。描画ループや戦況には触れない。 */
(() => {
  'use strict';
  function connect(root) {
    const panel = root.querySelector('#eaPanel');
    const bar = root.querySelector('#eaRes');
    const names = {money:'国庫',mp:'人員',food:'食料',energy:'エネルギー',iron:'鉄鉱石',metal:'非鉄金属',rare:'レアメタル'};
    const label = (node, text) => node?.setAttribute('aria-label', text);
    function resources() {
      for (const b of bar.querySelectorAll('.ea-rc[data-rk]')) {
        const icon = b.firstElementChild, name = names[b.dataset.rk];
        if (name && icon && !icon.textContent) icon.append(name);
      }
    }
    function controls() {
      const screen = panel.dataset.screen || '';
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
          const title = b.closest('.ea-li')?.querySelector('.t b')?.textContent;
          if (title) label(b, title + ' を研究');
        }
      }
      if (screen === 'land:mkt') {
        for (const b of panel.querySelectorAll('[data-tr]')) {
          const [item,n] = b.dataset.tr.split('|');
          label(b, names[item] + 'を' + Math.abs(+n) + (+n>0?'買う':'売る'));
        }
      }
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
