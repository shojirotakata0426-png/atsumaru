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
    // 一覧と同じ季節の図柄を使い、星の汎用アイコンを置き換える。
    const icon = document.getElementById("shIc");
    const season = sheet.dataset.k.slice("shiki_".length);
    if (icon && typeof SK_EMB !== "undefined" && SK_EMB[season]) icon.innerHTML = SK_EMB[season];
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
