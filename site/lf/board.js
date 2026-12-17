// 表示専用。既存のホスト・通信・精算に触れず、公開できる札だけを新しい配列にコピーする。
const card = n => {
  if (!Number.isInteger(n) || n < 0 || n >= 52) throw new RangeError('カードの番号');
  return '23456789TJQKA'[n % 13] + 'shdc'[Math.floor(n / 13)];
};
export function project(s, me) {
  const seats = s.seats;
  const board = s.board.map(card);
  const payouts = [];
  const players = seats.map((id, seat) => {
    const paid = s.wamt?.[id] || 0;
    if (paid > 0) payouts.push({seat, amount: paid});
    const reveal = s.showdown && s.show?.[id] && !s.folded?.[id];
    const own = id === me;
    const active = Object.hasOwn(s.holes || {}, id);
    return {
      name: String(s.names[id] || '').slice(0, 20), avatar: seat,
      bot: /^cpu\d+$/.test(id) ? 'CPU' : '', stack: s.chips[id] || 0,
      paid: s.com?.[id] || 0, bet: s.bet?.[id] || 0, folded: !!s.folded?.[id] || !active,
      hole: active && (own || reveal) ? s.holes[id].map(card) : [],
      wins: 0, bestName: reveal ? s.show[id] : '', last: s.la?.[id] || '',
      allin: !!s.allin?.[id]
    };
  });
  const stage = s.over || s.win ? 'end' :
    ({0:'preflop',3:'flop',4:'turn',5:'river'})[board.length];
  return {
    players, board, pot: Object.values(s.com || {}).reduce((a,b) => a+b,0),
    dealer: s.dealer, turn: s.toAct, hand: s.hand, stage,
    finished: !!s.over, log: [...(s.log || [])], payouts,
    config: {bb:s.bb, stack:1000, hands:s.maxHand},
    legal: {call:0, min:0, max:0, canRaise:false}
  };
}

// 子ノードの差分更新がcanvasの解像度を毎回消さないようShadow DOMに置く。
let library;
function loadScene() {
  if (window.LunaFelt?.createScene) return Promise.resolve(window.LunaFelt);
  return library ||= new Promise((ok, fail) => {
    const tag = document.createElement('script');
    tag.src = '/lunafelt.js?v=lf5b';
    tag.onload = () => window.LunaFelt?.createScene ? ok(window.LunaFelt) : fail();
    tag.onerror = fail;
    document.head.append(tag);
  }).catch(e => { library = undefined; throw e; });
}

export function attach(slot, state, uid, theme) {
  if (!customElements.get('lf-table')) {
    customElements.define('lf-table', class extends HTMLElement {
      connectedCallback() {
        this.owner = this.closest('.vs-ov');
        this.canvas = document.createElement('canvas');
        this.canvas.style.cssText = 'display:block;width:100%;height:100%;';
        (this.shadowRoot || this.attachShadow({mode:'open'})).replaceChildren(this.canvas);
        this.canvas.addEventListener('webglcontextlost', () => {
          this.lost = true;
          if (this.owner) delete this.owner.dataset.lf;
        });
        this.canvas.addEventListener('webglcontextrestored', () => {
          this.lost = false;
          if (this.isConnected && this.frame) this.render();
        });
      }
      disconnectedCallback() {
        if (this.owner) delete this.owner.dataset.lf;
        this.owner = this.frame = null;
        try { this.scene?.dispose(); } catch {}
        this.scene = null;
        this.canvas = null;
      }
      async render() {
        if (!this.owner || this.lost || this.failed) return;
        const canvas = this.canvas;
        try {
          if (!this.scene) {
            const lib = await loadScene();
            if (!this.isConnected || this.canvas !== canvas || this.lost || this.scene) return;
            this.scene = lib.createScene(canvas);
          }
          const {view, seat, theme} = this.frame;
          const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
          this.scene.update(view, seat, {
            mode:'game', embedded:true, camera:reduce?'fixed':'cinema', quality:'auto',
            motion:!reduce, short:reduce, highlight:[], theme
          });
          this.owner.dataset.lf = 'ready';
        } catch {
          if (this.canvas !== canvas) return;
          this.failed = true;
          if (this.owner) delete this.owner.dataset.lf;
          try { this.scene?.dispose(); } catch {}
          this.scene = null;
        }
      }
    });
  }
  slot.frame = {view: project(state, uid), seat: Math.max(0, state.seats.indexOf(uid)), theme};
  slot.render();
}
