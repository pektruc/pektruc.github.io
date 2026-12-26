/* luu.js - lưu điểm, lưu ván chơi dở và tài khoản. Dùng chung cho trang chủ v2 và mọi game.
 *
 * Tự nhận nơi đang chạy:
 *   'may'    : web tĩnh (github.io, mở file trực tiếp). Hồ sơ và điểm nằm trong localStorage của máy.
 *   'server' : có v2/api/ (ByetHost). Điểm ghi vào máy trước rồi gửi lên tài khoản, mất mạng thì gửi lại sau.
 *
 * Game chỉ cần:  Luu.lay(khoa) | Luu.ketQua(khoa, {diem, sao}) | Luu.vanDo(khoa, obj hoặc null)
 * khoa = ten-game hoặc ten-game@3 (tách theo lớp).
 */
(function () {
  'use strict';
  const GOC = new URL('..', document.currentScript.src).href;
  const API = GOC + 'api/index.php';
  const TINH = location.protocol === 'file:' || /(^|\.)github\.io$/.test(location.hostname);
  const doc = (k, d) => { try { const v = localStorage.getItem('v2.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const ghi = (k, v) => { try { v === null ? localStorage.removeItem('v2.' + k) : localStorage.setItem('v2.' + k, JSON.stringify(v)); } catch (e) {} };
  const KHACH = { loai: 'khach', id: 'khach', ten: '' };

  let che = TINH ? 'may' : doc('che', 'may');
  let ai = doc('ai', KHACH);
  if (TINH && ai.loai === 'tk') ai = KHACH;
  let hen = 0, dangGui = null, loiMang = false;
  const nghe = [];
  const bao = () => nghe.forEach(f => { try { f(); } catch (e) { console.error(e); } });

  const kho = id => doc('dl.' + (id || ai.id), { g: {}, cho: [] });
  const catKho = (d, id) => ghi('dl.' + (id || ai.id), d);
  function gop(a, b) {
    if (!a) return b; if (!b) return a;
    const m = (a.tl || 0) >= (b.tl || 0) ? a : b;
    return { d: Math.max(a.d || 0, b.d || 0), s: Math.max(a.s || 0, b.s || 0), n: Math.max(a.n || 0, b.n || 0), luu: m.luu || null, tl: m.tl || 0 };
  }

  async function goi(viec, dl, them) {
    const r = await fetch(API, Object.assign({
      method: 'POST', credentials: 'same-origin', cache: 'no-store',
      headers: { 'Content-Type': 'application/json', 'X-V2': '1' },
      body: JSON.stringify(Object.assign({ viec }, dl))
    }, them));
    const j = JSON.parse(await r.text());
    if (typeof j.ok !== 'boolean') throw new Error('sai dang');
    if (!j.ok) { const e = new Error(j.loi || 'Có lỗi, em thử lại nhé.'); e.server = true; e.ma = j.ma; throw e; }
    return j;
  }
  const loiDe = e => e.server ? e.message : 'Không nối được máy chủ. Kiểm tra mạng rồi thử lại.';

  function nhan(muc) {                       // gộp dữ liệu từ máy chủ vào bản trên máy
    const d = kho();
    for (const k in muc || {}) d.g[k] = gop(d.g[k], muc[k]);
    catKho(d);
  }
  function doiAi(m) { ai = m; ghi('ai', m.loai === 'khach' ? null : m); bao(); }

  async function gui(them) {
    clearTimeout(hen); hen = 0;
    if (che !== 'server' || ai.loai !== 'tk') return;
    if (dangGui) { await dangGui; }
    const id = ai.id, d = kho(id); if (!d.cho.length) return;
    const lo = d.cho.slice(0, 20), muc = {}; lo.forEach(k => { muc[k] = d.g[k]; });
    dangGui = goi('luu', { muc, id }, them).then(() => {
      loiMang = false;
      const m = kho(id);
      m.cho = m.cho.filter(k => !(k in muc) || JSON.stringify(m.g[k]) !== JSON.stringify(muc[k]));
      catKho(m, id);
      if (m.cho.length) hen = setTimeout(gui, 1500);
    }).catch(e => {
      loiMang = !e.server;
      if (e.ma === 'het-phien') doiAi(KHACH);
      else hen = setTimeout(gui, 20000);
    }).finally(() => { dangGui = null; bao(); });
    return dangGui;
  }
  function sua(khoa, f) {
    const d = kho(), r = d.g[khoa] || { d: 0, s: 0, n: 0, luu: null, tl: 0 };
    f(r); d.g[khoa] = r;
    if (ai.loai === 'tk' && !d.cho.includes(khoa)) d.cho.push(khoa);
    catKho(d);
    if (ai.loai === 'tk') { clearTimeout(hen); hen = setTimeout(gui, 900); }
    return r;
  }

  const Luu = window.Luu = {
    GOC,
    // link tới bản 2D: cùng repo khi ở github.io hoặc máy cá nhân, còn trên ByetHost thì trỏ về github.io
    v1: p => (TINH || /^(localhost|127\.)/.test(location.hostname) ? GOC + '../' : 'https://pektruc.github.io/') + p,
    get che() { return che; }, get ai() { return ai; }, get loiMang() { return loiMang; },
    lay: k => kho().g[k] || null,
    tatCa: () => kho().g,
    ketQua(k, { diem = 0, sao = 0 } = {}) {
      const cu = (Luu.lay(k) || {}).d || 0;
      const r = sua(k, r => { r.d = Math.max(r.d || 0, Math.round(diem)); r.s = Math.max(r.s || 0, sao); r.n = (r.n || 0) + 1; });
      return { kyLuc: r.d, moi: r.d > cu && cu > 0 };
    },
    vanDo(k, o) { if (!o && !(Luu.lay(k) || {}).luu) return; sua(k, r => { r.luu = o || null; r.tl = Date.now(); }); },
    khiDoi(f) { nghe.push(f); },
    noiLuu() {
      if (ai.loai === 'tk') return loiMang ? 'Đang mất mạng. Điểm của ' + ai.ten + ' giữ trên máy, có mạng sẽ gửi lên.' : 'Điểm lưu vào tài khoản của ' + ai.ten + '.';
      if (ai.loai === 'may') return 'Điểm lưu cho ' + ai.ten + ' trên máy này.';
      return 'Em chưa đăng nhập, điểm lưu tạm trên máy này.';
    },
    moHop, gui, goi, loiDe,
    async dangXuat() {
      if (ai.loai === 'tk') {
        const id = ai.id; await gui();
        try { await goi('dang-xuat', {}); } catch (e) { if (!e.server) throw e; }
        if (!kho(id).cho.length) ghi('dl.' + id, null);
      }
      doiAi(KHACH);
    }
  };

  Luu.sanSang = (async () => {
    if (!TINH) {
      try {
        const j = await goi('toi', {});
        che = 'server'; ghi('che', che);
        if (j.toi) {
          ai = { loai: 'tk', id: 'u' + j.toi.id, ten: j.toi.ten, lop: j.toi.lop, gv: j.toi.gv };
          ghi('ai', ai); nhan(j.muc);
        } else if (ai.loai !== 'khach') { ai = KHACH; ghi('ai', null); }
      } catch (e) { if (che === 'server') loiMang = true; }
    }
    bao(); gui();
  })();
  addEventListener('pagehide', () => { if (hen) gui({ keepalive: true }); });
  addEventListener('online', () => gui());

  /* ---------- hộp đăng nhập ---------- */
  const CSS = `
.lh{border:0;padding:0;border-radius:14px;width:min(430px,calc(100vw - 24px));max-height:calc(100dvh - 24px);color:#241d4f;background:#fff;font:400 16px/1.5 Lexend,"Baloo 2",system-ui,sans-serif;box-shadow:0 18px 60px rgba(24,16,80,.35)}
.lh::backdrop{background:rgba(30,22,84,.55)}
.lh *{box-sizing:border-box}
.lh form,.lh .than{padding:24px 26px 26px;border-left:3px solid #d9364a;margin-left:22px;display:block}
.lh h2{font-size:23px;line-height:1.25;font-weight:650;margin:0 34px 6px 0}
.lh p{margin:0 0 14px;color:#4c4576;font-size:15px}
.lh label{display:block;font-weight:500;margin:12px 0 5px;font-size:15px}
.lh input[type=text],.lh input[type=password],.lh select{width:100%;font:inherit;color:inherit;padding:10px 12px;border:1.5px solid #a9a3cf;border-radius:8px;background:#fff}
.lh input:focus-visible,.lh select:focus-visible,.lh button:focus-visible{outline:3px solid #f7b500;outline-offset:2px}
.lh .o{display:flex;gap:10px;align-items:flex-start;font-weight:400}.lh .o input{width:20px;height:20px;margin:2px 0 0;flex:none}
.lh .nut{width:100%;margin-top:18px;font:inherit;font-weight:600;color:#fff;background:#3d2c9e;border:0;border-radius:8px;padding:12px;cursor:pointer}
.lh .nut:hover{background:#2e2080}.lh .nut[disabled]{opacity:.55;cursor:default}
.lh .phu{font:inherit;color:#3d2c9e;background:none;border:0;padding:8px 0;margin-top:8px;text-decoration:underline;text-underline-offset:3px;cursor:pointer;display:block}
.lh .x{position:absolute;right:10px;top:10px;width:40px;height:40px;border:0;background:none;cursor:pointer;color:#241d4f}
.lh .loi{color:#b3152c;font-weight:500;margin:12px 0 0}.lh .loi:empty{display:none}
.lh ul{list-style:none;margin:0 0 8px;padding:0;border-top:1px solid #d5d1ea}
.lh li{display:flex;border-bottom:1px solid #d5d1ea}
.lh li button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:11px 4px;text-align:left}
.lh li .ten{flex:1;font-weight:600}.lh li .ten small{font-weight:400;color:#4c4576;margin-left:8px;font-size:14px}.lh li .ten:hover{background:#efedfb}
.lh li .bo{color:#b3152c;font-size:14px}`;
  let hop;
  const chu = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lopChon = (v, id) => `<label for="${id}">Lớp</label><select id="${id}">` + [1, 2, 3, 4, 5].map(n => `<option value="${n}"${n === v ? ' selected' : ''}>Lớp ${n}</option>`).join('') + '</select>';
  function ve(html) {
    if (!hop) {
      const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      hop = document.createElement('dialog'); hop.className = 'lh'; document.body.appendChild(hop);
      hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
      hop.addEventListener('keydown', e => e.stopPropagation());
    }
    hop.innerHTML = `<button class="x" type="button" aria-label="Đóng"><svg width="20" height="20" viewBox="0 0 20 20"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>` + html;
    hop.querySelector('.x').onclick = () => hop.close();
    if (!hop.open) hop.showModal();
    const dau = hop.querySelector('input,li button'); if (dau) dau.focus();
    return s => hop.querySelector(s);
  }
  const coDiemKhach = () => Object.keys(kho('khach').g).length > 0;
  function chepKhach() {
    const kh = kho('khach'), d = kho();
    for (const k in kh.g) { d.g[k] = gop(d.g[k], kh.g[k]); if (ai.loai === 'tk' && !d.cho.includes(k)) d.cho.push(k); }
    catKho(d); ghi('dl.khach', null);
  }
  const oChep = () => coDiemKhach() ? '<label class="o"><input type="checkbox" id="lhC"> <span>Điểm chơi thử trên máy này là của em, chép vào luôn</span></label>' : '';

  function moHop(man) {
    if (che === 'server') return ai.loai === 'tk' ? hopToi() : (man === 'moi' ? hopDangKy() : hopDangNhap());
    return ai.loai === 'may' && man !== 'chon' ? hopToi() : hopMay();
  }
  function hopToi() {
    const g = Luu.tatCa(), sao = Object.values(g).reduce((s, r) => s + (r.s || 0), 0);
    const tk = ai.loai === 'tk';
    const $ = ve(`<div class="than"><h2>${chu(ai.ten)}</h2><p>Lớp ${ai.lop}. Đã chơi ${Object.keys(g).length} trò, được ${sao} sao.</p><p>${chu(Luu.noiLuu())}</p>
      ${tk && ai.gv ? `<p><a href="${GOC}giao-vien.html">Mở trang giáo viên</a></p>` : ''}
      <button class="nut" id="lhR">${tk ? 'Đăng xuất' : 'Đổi người chơi'}</button>${tk ? '<button class="phu" id="lhM">Đổi mật khẩu</button>' : ''}<p class="loi" role="alert"></p></div>`);
    $('#lhR').onclick = async () => {
      if (!tk) return hopMay();
      $('#lhR').disabled = true;
      try { await Luu.dangXuat(); hop.close(); } catch (e) { $('.loi').textContent = loiDe(e); $('#lhR').disabled = false; }
    };
    if (tk) $('#lhM').onclick = hopMatKhau;
  }
  function hopMay() {
    const ds = doc('hoso', []);
    const $ = ve(`<form><h2>${ds.length ? 'Ai đang chơi?' : 'Tạo hồ sơ'}</h2><p>Mỗi bạn dùng chung máy có điểm riêng. Hồ sơ nằm trên máy này, đổi máy khác sẽ không thấy.</p>
      ${ds.length ? '<ul>' + ds.map((h, i) => `<li><button type="button" class="ten" data-i="${i}">${chu(h.ten)}<small>Lớp ${h.lop}</small></button><button type="button" class="bo" data-x="${i}">Xóa</button></li>`).join('') + '</ul>' : ''}
      <label for="lhT">${ds.length ? 'Thêm bạn mới' : 'Tên của em'}</label><input id="lhT" type="text" maxlength="30" autocomplete="off">${lopChon(3, 'lhL')}${oChep()}
      <button class="nut">Tạo hồ sơ</button>${ai.loai === 'may' ? '<button type="button" class="phu" id="lhK">Chơi không cần hồ sơ</button>' : ''}<p class="loi" role="alert"></p></form>`);
    hop.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { doiAi(ds[+b.dataset.i]); hop.close(); }; });
    hop.querySelectorAll('[data-x]').forEach(b => { b.onclick = () => {
      if (b.textContent === 'Xóa') { b.textContent = 'Xóa cả điểm?'; return; }
      const [h] = ds.splice(+b.dataset.x, 1); ghi('hoso', ds); ghi('dl.' + h.id, null);
      if (ai.id === h.id) doiAi(KHACH); hopMay();
    }; });
    if ($('#lhK')) $('#lhK').onclick = () => { doiAi(KHACH); hop.close(); };
    $('form').onsubmit = e => {
      e.preventDefault(); const ten = $('#lhT').value.trim().replace(/\s+/g, ' ');
      if (!ten) { $('.loi').textContent = 'Em gõ tên của mình vào nhé.'; return; }
      if (ds.some(h => h.ten.toLowerCase() === ten.toLowerCase())) { $('.loi').textContent = 'Máy này đã có hồ sơ tên ' + ten + '. Chọn ở danh sách phía trên, hoặc thêm họ vào tên.'; return; }
      const h = { loai: 'may', id: 'm' + Date.now().toString(36) + (Math.random() * 1e6 | 0).toString(36), ten, lop: +$('#lhL').value };
      ds.push(h); ghi('hoso', ds); const chep = $('#lhC') && $('#lhC').checked;
      ai = h; if (chep) chepKhach(); doiAi(h); hop.close();
    };
  }
  const O_TK = '<label for="lhU">Tên đăng nhập</label><input id="lhU" type="text" maxlength="20" autocomplete="username" autocapitalize="none" spellcheck="false">';
  function noiForm($, viec, lay) {
    $('form').onsubmit = async e => {
      e.preventDefault(); const nut = $('.nut'); $('.loi').textContent = ''; nut.disabled = true;
      try {
        const chep = $('#lhC') && $('#lhC').checked;
        const j = await goi(viec, lay());
        ai = { loai: 'tk', id: 'u' + j.toi.id, ten: j.toi.ten, lop: j.toi.lop, gv: j.toi.gv };
        ghi('ai', ai); nhan(j.muc); if (chep) chepKhach();
        doiAi(ai); hop.close(); gui();
      } catch (er) { $('.loi').textContent = loiDe(er); nut.disabled = false; }
    };
  }
  function hopDangNhap() {
    const $ = ve(`<form><h2>Đăng nhập</h2><p>Điểm và ván chơi dở của em theo tài khoản, máy nào cũng mở được.</p>${O_TK}
      <label for="lhP">Mật khẩu</label><input id="lhP" type="password" maxlength="60" autocomplete="current-password">
      <label class="o" style="margin-top:14px"><input type="checkbox" id="lhG"> <span>Giữ đăng nhập trên máy này (không chọn ở phòng máy của trường)</span></label>${oChep()}
      <button class="nut">Đăng nhập</button><button type="button" class="phu" id="lhM">Em chưa có tài khoản</button><p style="margin:4px 0 0">Quên mật khẩu thì nhờ cô Trúc đặt lại.</p><p class="loi" role="alert"></p></form>`);
    $('#lhM').onclick = hopDangKy;
    noiForm($, 'dang-nhap', () => ({ tk: $('#lhU').value, mk: $('#lhP').value, giu: $('#lhG').checked }));
  }
  function hopDangKy() {
    const $ = ve(`<form><h2>Tạo tài khoản</h2><p>Không cần email hay số điện thoại.</p>
      <label for="lhT">Tên của em (hiện trong game)</label><input id="lhT" type="text" maxlength="30" autocomplete="off">${lopChon(3, 'lhL')}${O_TK}
      <p style="margin:5px 0 0;font-size:14px">Chữ không dấu và số, từ 3 kí tự. Ví dụ: minhanh3a</p>
      <label for="lhP">Mật khẩu (từ 4 kí tự)</label><input id="lhP" type="password" maxlength="60" autocomplete="new-password">${oChep()}
      <button class="nut">Tạo tài khoản</button><button type="button" class="phu" id="lhM">Em đã có tài khoản</button><p class="loi" role="alert"></p></form>`);
    $('#lhM').onclick = hopDangNhap;
    noiForm($, 'dang-ky', () => ({ ten: $('#lhT').value, lop: +$('#lhL').value, tk: $('#lhU').value, mk: $('#lhP').value }));
  }
  function hopMatKhau() {
    const $ = ve(`<form><h2>Đổi mật khẩu</h2><label for="lhP">Mật khẩu đang dùng</label><input id="lhP" type="password" maxlength="60" autocomplete="current-password">
      <label for="lhN">Mật khẩu mới (từ 4 kí tự)</label><input id="lhN" type="password" maxlength="60" autocomplete="new-password"><button class="nut">Đổi mật khẩu</button><p class="loi" role="alert"></p></form>`);
    $('form').onsubmit = async e => {
      e.preventDefault(); $('.nut').disabled = true;
      try { await goi('doi-mat-khau', { cu: $('#lhP').value, moi: $('#lhN').value }); ve('<div class="than"><h2>Đã đổi mật khẩu</h2><p>Lần sau em đăng nhập bằng mật khẩu mới.</p></div>'); }
      catch (er) { $('.loi').textContent = loiDe(er); $('.nut').disabled = false; }
    };
  }
})();
