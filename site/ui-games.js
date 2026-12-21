/* 四季のあそびは惑星メニューの対象外。練習と本番を同じ画面に収める。 */
(() => {
  'use strict';
  const sheet = document.getElementById('sheet');
  const body = document.getElementById('shBody');
  if (!body || !sheet) return;

  function seasonalGuide() {
    if (!sheet.dataset.k?.startsWith('shiki_') || sheet.classList.contains('planet-menu')) return;
    const card = body.querySelector(':scope > .card > ol.rules')?.parentElement;
    if (!card) return;
    const guide = document.createElement('details');
    guide.className = 'game-guide';
    const label = document.createElement('summary');
    const tip = document.createElement('span');
    tip.textContent = '指でかごを左右に動かそう';
    label.append('あそびかた', tip);
    card.before(guide);
    guide.append(label,card);
    body.querySelector(':scope > .card:first-child')?.classList.add('game-best');
    body.querySelector('#arGo')?.parentElement.classList.add('game-start');
  }

  new MutationObserver(seasonalGuide).observe(body,{childList:true});
  seasonalGuide();
})();
