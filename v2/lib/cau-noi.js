/* cau-noi.js - nối các game 3D có sẵn (tự ghi localStorage) vào hồ sơ/tài khoản v2.
 * <script src="../../lib/cau-noi.js" data-game="ten-game" data-tien-to="v2.boToan."></script> đặt TRƯỚC script của game. */
(function () {
  const { game, tienTo } = document.currentScript.dataset;
  const khoa = () => Object.keys(localStorage).filter(k => k.startsWith(tienTo));
  const gom = () => { const o = {}; khoa().sort().forEach(k => { o[k] = localStorage.getItem(k); }); return o; };
  const cat = () => ((Luu.lay(game) || {}).luu || {}).o || {};
  let hen = 0, daGhi = false;
  try {
    const o = cat(); khoa().forEach(k => localStorage.removeItem(k)); for (const k in o) localStorage.setItem(k, o[k]);
    const dau = JSON.stringify(gom()), goc = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      goc.call(this, k, v); if (this !== localStorage || !String(k).startsWith(tienTo)) return;
      daGhi = true; clearTimeout(hen); hen = setTimeout(luu, 400);
    };
    addEventListener('pagehide', () => { if (hen) luu(); }, true);
    // máy khác vừa chơi: tài khoản có bản mới hơn thì mở lại game với bản đó
    Luu.sanSang.then(() => { const m = {}, c = cat(); Object.keys(c).sort().forEach(k => { m[k] = c[k]; }); if (!daGhi && Luu.ai.loai === 'tk' && JSON.stringify(m) !== dau && Object.keys(m).length) location.reload(); });
  } catch (e) { console.warn(e); }
  function luu() { clearTimeout(hen); hen = 0; Luu.vanDo(game, { o: gom() }); }
})();
