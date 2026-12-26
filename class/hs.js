/* hs.js - trang học sinh: nhập mã, chọn tên và con vật, trả lời cùng lớp hoặc làm bài cô giao. */
(function () {
  'use strict';
  const { h, goi, DAU, DOI, HINH, CAM, VAT, vat, anh, TIENG, amThanh, doc, giay, so, ngay, nut, nutHinh, bao, loiDe, phaoGiay } = BC;
  const app = document.getElementById('app'), kho = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('bangcon.' + k)); v === null ? localStorage.removeItem('bangcon.' + k) : localStorage.setItem('bangcon.' + k, JSON.stringify(v)); } catch (e) { return null; } };
  const phien = v => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem('bangcon.phong')); v ? sessionStorage.setItem('bangcon.phong', JSON.stringify(v)) : sessionStorage.removeItem('bangcon.phong'); } catch (e) { return null; } };
  const ve = (...x) => { app.replaceChildren(...x.flat()); scrollTo(0, 0); };
  const LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="5" y="4" width="54" height="42" rx="6" fill="#c98a45"/><rect x="10" y="9" width="44" height="32" rx="2" fill="#1c5a47"/><path d="M20 26l8 8 16-18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><rect x="27" y="46" width="10" height="16" rx="4" fill="#c98a45"/></svg>';
  let K = null;     // đường nối của phòng đang chơi

  /* ---------- trang đầu ---------- */
  async function trangDau(maSan) {
    if (K) { K.dung(); K = null; } history.replaceState(null, '', location.pathname);
    const a = Luu.ai, o = h('input', { id: 'ma', inputmode: 'numeric', autocomplete: 'off', maxlength: 7, 'aria-label': 'Mã phòng, 6 số', placeholder: '000000' }), loi = h('p.loi', { role: 'alert' }), n = nut('Vào', null, 'lon', { type: 'submit' });
    const di = async () => { const ma = o.value.replace(/\D/g, ''); loi.textContent = ''; if (ma.length !== 6) { loi.textContent = 'Mã phòng có 6 số.'; o.focus(); return; } n.disabled = true; try { const j = await goi('xem-ma', { ma }); chonTen({ ma, ...j }); } catch (e) { loi.textContent = loiDe(e); n.disabled = false; o.select(); } };
    o.oninput = () => { o.value = o.value.replace(/\D/g, '').slice(0, 6); if (o.value.length === 6) di(); };
    const luyen = h('div'), cua = h('div');
    ve(h('header.dau', h('a.ten', { href: './' }, h('span.logo', { svg: LOGO }), 'Bảng Con'), h('button.tk', { type: 'button', onclick: () => Luu.moHop() }, h('span.i', { svg: HINH.nguoi }), h('span', a.loai === 'tk' ? a.ten : 'Đăng nhập'))),
      h('main.vao', h('form.bang', { onsubmit: e => { e.preventDefault(); di(); } }, h('label', { htmlFor: 'ma' }, 'Mã phòng'), o, n, loi), luyen, cua),
      h('footer', h('a', { href: 'giao-vien.html' }, 'Dành cho giáo viên'), h('a', { href: '../v2/' }, 'Trò chơi')));
    if (maSan) { o.value = maSan; di(); } else if (matchMedia('(pointer:fine)').matches) o.focus();
    try { const { ds } = await goi('bt-ds', {}); if (ds.length) { const lopEm = a.lop || 0, sx = ds.slice().sort((x, y) => (y.lop === lopEm) - (x.lop === lopEm)); luyen.append(h('h2', 'Tự luyện'), h('div.luyen', sx.map(b => h('button', { type: 'button', onclick: () => chonTen({ ma: b.ma, kieu: 'giao', ten: b.ten }) }, h('span.lopso', { style: 'background:' + DAU[(b.lop + 5) % 6].mau }, b.lop || 'Vui'), h('b', b.ten), h('small', b.so + ' câu'))))); } } catch (e) {}
    if (a.loai === 'tk' && !a.gv) try { const { ds } = await goi('cua-toi', {}); if (ds.length) cua.append(h('h2', 'Kết quả của em'), h('ul.cua', ds.slice(0, 12).map(r => h('li', h('b', r.ten), h('span', r.dung + '/' + r.tong + ' câu đúng'), h('span', r.kieu === 'phong' ? 'Hạng ' + r.hang + '/' + r.hs : 'Bài ở nhà'), h('time', ngay(r.luc)))))); } catch (e) {}
  }

  /* ---------- tên và con vật ---------- */
  function chonTen({ ma, kieu, ten: tenBai }) {
    const cu = kho('em') || {}, bt = kieu === 'giao' && (kho('bt') || {})[ma]; if (bt && !chonTen.moi) return lamBai(ma, null, bt); chonTen.moi = false;
    let nv = cu.nv ?? (Math.random() * VAT.length | 0); const a = Luu.ai, o = h('input', { id: 'ten', maxlength: 24, autocomplete: 'off', value: a.loai === 'tk' && !a.gv ? a.ten : cu.ten || '' }), loi = h('p.loi', { role: 'alert' }), n = nut('Sẵn sàng', null, 'lon', { type: 'submit' });
    const o2 = h('div.vat', { role: 'radiogroup', 'aria-label': 'Con vật' }, VAT.map((v, i) => h('button', { type: 'button', role: 'radio', 'aria-label': v.ten, 'aria-checked': i === nv ? 'true' : 'false', svg: v.svg, onclick: e => { nv = i; o2.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-checked', j === i)); TIENG.tra(); doc(v.ten); } })));
    ve(h('main.vao', h('form.bang', { onsubmit: async e => {
      e.preventDefault(); const ten = o.value.trim().replace(/\s+/g, ' ').normalize('NFC'); if (!ten) { loi.textContent = 'Em gõ tên của mình vào nhé.'; o.focus(); return; }
      n.disabled = true; loi.textContent = ''; kho('em', { ten, nv });
      try { if (kieu === 'giao') await lamBai(ma, { ten, nv }); else { const j = await goi('vao', { ma, ten, nv }); const p = { ma, id: j.id, the: j.the, ten: j.ten, nv }; phien(p); vaoPhong(p, j.tu); } }
      catch (x) { loi.textContent = loiDe(x); n.disabled = false; }
    } }, h('p.tenbai', tenBai), h('label', { htmlFor: 'ten' }, 'Tên của em'), o, o2, n, loi)), h('footer', nut('Quay lại', () => trangDau(), 'chu')));
    if (!o.value) o.focus();
  }

  /* ---------- các kiểu trả lời, dùng chung cho chơi trực tiếp và bài ở nhà ---------- */
  function oTraLoi(c, gui, phim) {
    const nd = (d, i) => [h('span.dau', { svg: DAU[i].svg }), d.a && anh(d.a, d.c), d.c && h('span.c', d.c)];
    if (c.k === 'go' || c.k === 'mo') {
      const o = h(c.k === 'mo' ? 'textarea' : 'input', { maxlength: c.k === 'mo' ? 60 : 80, rows: 2, autocomplete: 'off', autocapitalize: 'none', spellcheck: false, 'aria-label': 'Câu trả lời của em' }); setTimeout(() => o.focus(), 60);
      return h('form.go', { onsubmit: e => { e.preventDefault(); const s = o.value.trim().normalize('NFC'); if (s) gui(s); } }, o, c.dau && h('p.nho', 'Gõ đủ dấu nhé'), nut('Gửi', null, 'lon', { type: 'submit' }));
    }
    if (c.k === 'xep') {
      let chon = []; const tren = h('ol.dich'), duoi = h('div.the'), g = nut('Gửi', () => gui(chon), 'lon', { disabled: true });
      const ve2 = () => {
        tren.replaceChildren(...c.da.map((_, j) => j < chon.length ? h('li', h('button', { type: 'button', style: 'background:' + DAU[chon[j]].mau, 'aria-label': 'Bỏ ra', onclick: () => { chon.splice(j, 1); ve2(); } }, nd(c.da[chon[j]], chon[j]))) : h('li.trong', String(j + 1))));
        duoi.replaceChildren(...c.da.map((d, i) => chon.includes(i) ? null : h('button', { type: 'button', style: 'background:' + DAU[i].mau, onclick: () => { chon.push(i); TIENG.tra(); ve2(); } }, nd(d, i))).filter(Boolean)); g.disabled = chon.length < c.da.length;
      }; ve2(); return h('div.xep', tren, duoi, g);
    }
    const chon = new Set(), g = c.nhieu && nut('Gửi', () => gui([...chon].sort()), 'lon', { disabled: true });
    const bs = c.da.map((d, i) => h('button', { type: 'button', style: 'background:' + DAU[i].mau, 'aria-label': d.c || DAU[i].ten, 'aria-pressed': c.nhieu ? 'false' : null, onclick: e => { if (!c.nhieu) return gui([i]); chon.has(i) ? chon.delete(i) : chon.add(i); bs[i].setAttribute('aria-pressed', chon.has(i)); g.disabled = !chon.size; TIENG.tra(); } }, nd(d, i)));
    phim.f = e => { const i = +e.key - 1; if (bs[i]) bs[i].click(); else if (e.key === 'Enter' && g && !g.disabled) g.click(); };
    return h('div.chon' + (c.da.some(d => d.c || d.a) ? '' : '.tron') + (c.da.some(d => d.a) ? '.cohinh' : '') + '.n' + c.da.length, h('div.o', bs), c.nhieu && h('p.nho', 'Chọn mọi đáp án đúng'), g);
  }
  const phim = { f: null }; addEventListener('keydown', e => { if (phim.f && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('dialog[open]')) phim.f(e); });
  const deBai = c => (c.h || c.a) && h('div.de', c.a && anh(c.a, ''), c.h && h('h1', { className: c.h.length > 90 ? 'dai' : '' }, c.h), c.h && h('button.nh.loa', { type: 'button', 'aria-label': 'Đọc câu hỏi', svg: HINH.loa, onclick: () => doc(c.h + '. ' + c.da.map(d => d.c).filter(Boolean).join('. ')) }));
  const dapAn = (c, dap) => typeof dap === 'string' ? h('p.dap', dap) : h(c.k === 'xep' ? 'ol.dap' : 'ul.dap', dap.map(i => h('li', { style: 'background:' + DAU[i].mau }, h('span.dau', { svg: DAU[i].svg }), c.da[i].a && anh(c.da[i].a, c.da[i].c), c.da[i].c && h('span.c', c.da[i].c))));

  /* ---------- phòng trực tiếp ---------- */
  function vaoPhong(P, tu) {
    let T = null, n = 0, daGui = -1, cau = null, het = 0, dhLap = 0, moLuc = 0, nho = P.nho || [], veKhoa = '', nghiHoi = 0;
    const luuP = () => phien({ ...P, nho, daGui }); if (P.daGui >= 0) daGui = P.daGui;
    const doi = () => T && T.doi && T.doi[P.id] !== undefined ? DOI[T.doi[P.id]] : null;
    const thanh = phai => h('header.minh', { style: doi() ? 'background:' + doi().mau : '' }, h('span.av', { svg: vat(P.nv).svg }), h('b', P.ten), doi() && h('span.doi', doi().ten), h('span.phai', phai));
    const cho = (to, nhoS, lop = '') => h('main.cho' + lop, h('div.giua', to, nhoS && h('p', nhoS)));
    function dongHo(e) { cancelAnimationFrame(dhLap); const f = () => { const c = het - Date.now(); e.style.transform = `scaleX(${T.dung ? T.con / T.tg : Math.max(0, Math.min(1, c / T.tg))})`; if (!T.dung && c <= 0 && T.p === 'tl' && daGui !== T.i) { veKhoa = 'het'; phim.f = null; ve(thanh(), cho(h('h1', 'Hết giờ'), 'Nhìn lên bảng nhé')); return; } dhLap = requestAnimationFrame(f); }; f(); }
    function guiTL(tl) {
      if (daGui === T.i) return; daGui = T.i; phim.f = null; TIENG.tra(); cau = { i: T.i, c: T.c, tl }; luuP(); const i = T.i;
      K.gui({ k: 'ch', i, tl, ms: Date.now() - moLuc }).then(ok => { if (!ok && T.i === i && T.p === 'tl') { daGui = -1; veKhoa = ''; hien(); bao('Chưa gửi được, em bấm lại nhé.', 1); } }); hien();
    }
    function hien() {
      const khoa = [T.p, T.i, daGui === T.i, T.dung, T.doi && T.doi[P.id]].join(); if (khoa === veKhoa) return; veKhoa = khoa; cancelAnimationFrame(dhLap); phim.f = null; const c = T.c;
      if (T.p === 'cho') return ve(thanh(nutHinh(HINH.sai, 'Rời phòng', roi)), cho(h('div.bangcon', h('span.av', { svg: vat(P.nv).svg }), h('b', P.ten)), doi() ? 'Em ở ' + doi().ten : 'Em vào rồi. Đợi cô bắt đầu nhé', '.vui'), camXuc());
      const dem = h('span.sothu', (T.i + 1) + '/' + T.tong);
      if (T.p === 'doc') return ve(thanh(dem), h('main.lam', T.hien ? deBai(c) : cho(h('h1', 'Câu ' + (T.i + 1)), 'Nhìn lên bảng'), h('div.chuanbi', h('i', { style: `animation-duration:${T.con}ms` }))));
      if (T.p === 'tl') {
        if (daGui === T.i) return ve(thanh(dem), cho(h('span.hinhto', { svg: HINH.dung }), 'Đã gửi. Đợi các bạn nhé'));
        const v = h('i'), xem = T.hien ? c : { ...c, da: c.da.map(() => ({ c: '', a: '' })) };
        if (T.dung) return ve(thanh(dem), cho(h('span.hinhto', { svg: HINH.dungLai }), 'Cô đang tạm dừng'));
        ve(thanh(dem), h('div.dongho', v), h('main.lam', T.hien && deBai(c), oTraLoi(c.k === 'xep' ? c : xem, guiTL, phim))); dongHo(v); return;
      }
      if (T.p === 'kq') {
        const r = T.kq.r[P.id], co = r && r[0] !== null, dung = r && r[0];
        if (!nho.some(x => x.i === T.i)) { nho.push({ i: T.i, h: T.hien ? c.h : '', ok: r ? r[0] : null, dap: typeof T.kq.dap === 'string' ? T.kq.dap : T.kq.dap.map(i => c.da[i].c || DAU[i].ten).join(c.k === 'xep' ? ', ' : ' và ') }); luuP(); if (co) dung ? TIENG.dung() : TIENG.sai(); }
        return ve(thanh(so(r ? r[2] : 0)), h('main.kq' + (!co ? '' : dung ? '.dung' : '.sai'), h('div.giua', h('span.hinhto', { svg: co && !dung ? HINH.sai : HINH.dung }), h('h1', !r ? 'Em chưa kịp trả lời' : !co ? 'Cảm ơn em' : dung ? 'Đúng rồi' : 'Chưa đúng'), co && dung && h('p.cong', '+' + so(r[1])), r && r[4] > 1 && h('p', 'Đúng ' + r[4] + ' câu liền'),
          (!co || !dung) && T.kq.dap.length > 0 && BC.chamDuoc(c) && h('div', dapAn(c, T.kq.dap)), T.kq.gt && h('p.gt', T.kq.gt), r && r[3] && h('p.hang', 'Hạng ' + r[3]))));
      }
      if (T.p === 'bxh') { const r = T.kq && T.kq.r[P.id]; return ve(thanh(so(r ? r[2] : 0)), cho(h('h1', r && r[3] ? 'Hạng ' + r[3] : 'Xem bảng nhé'), r ? so(r[2]) + ' điểm' : ''), camXuc()); }
      if (T.p === 'het') {
        const r = T.kq.r[P.id] || [null, 0, 0, 0, 0], ch = nho.filter(x => x.ok !== null), d = ch.filter(x => x.ok).length, sai = ch.filter(x => !x.ok); phien(null); if (r[3] && r[3] <= 3) phaoGiay(); TIENG.thang();
        return ve(h('main.ketthuc', h('div.bangcon', h('span.av', { svg: vat(P.nv).svg }), h('b', P.ten)), h('h1', r[3] ? 'Hạng ' + r[3] : 'Xong rồi'), h('p.cong', so(r[2]) + ' điểm'), ch.length > 0 && h('p', 'Đúng ' + d + '/' + ch.length + ' câu'),
          sai.length > 0 && h('section.onlai', h('h2', 'Xem lại'), h('ol', sai.map(x => h('li', { value: x.i + 1 }, h('span', x.h || 'Câu ' + (x.i + 1)), h('b', x.dap))))), nut('Về trang đầu', () => trangDau(), 'lon')));
      }
    }
    let camLuc = 0; const camXuc = () => h('div.cam', CAM.map((c, i) => h('button', { type: 'button', 'aria-label': c.ten, svg: c.svg, onclick: e => { if (!K.thang || Date.now() - camLuc < 700) return; camLuc = Date.now(); const b = e.currentTarget; b.classList.remove('nay'); void b.offsetWidth; b.classList.add('nay'); K.gui({ k: 'cam', x: i }); } })));
    function roi() { BC.hoi('Rời phòng?', 'Em sẽ phải nhập mã để vào lại.', 'Rời phòng', () => { K.gui({ k: 'roi' }); phien(null); setTimeout(trangDau, 150); }, true); }
    function tin(o, tuoi) {
      if (o.k === 'duoi') { raNgoai('Cô đã mời em ra khỏi phòng.'); return; }
      if (o.k === 'dong') { if (!T || T.p !== 'het') raNgoai('Phòng đã đóng.'); return; }
      if (o.k !== 'tt' || o.n <= n) return; const cu = T; n = o.n; T = o; if (o.con !== undefined) { T.con = Math.max(0, o.con - (o.dung ? 0 : tuoi)); het = Date.now() + T.con; }
      if (o.p === 'tl' && (!cu || cu.p !== 'tl' || cu.i !== o.i)) { moLuc = Date.now() - (o.tg - T.con); if (cu && cu.i !== o.i) cau = null; }
      if (o.xong) { if (o.xong.includes(P.id)) daGui = o.i; else if (daGui === o.i && o.p === 'tl' && !cau) daGui = -1; }
      if (o.p === 'cho' || (cu && o.i < cu.i)) { nho = []; daGui = -1; } hien(); if (o.p === 'cho') luuP(); clearTimeout(nghiHoi); if (o.p === 'het' && !K.thang) nghiHoi = setTimeout(() => { if (!K.thang) K.dung(); }, 150000);
    }
    function raNgoai(s) { phien(null); if (K) K.dung(); ve(cho(h('h1', s), ''), h('footer', nut('Về trang đầu', () => trangDau()))); }
    ve(thanh(), cho(h('h1', 'Đang vào phòng'), ''));
    K = BC.KenhHS({ ma: P.ma, id: P.id, the: P.the, tu, khiTin: tin, khiMat: l => l === 'ra' ? (T && T.p === 'het' ? 0 : raNgoai('Phòng đã đóng hoặc em đã rời phòng.')) : bao('Mạng đang chập chờn, em đợi một chút.', 1), nhipCho: () => !T ? 1200 : T.p === 'cho' ? 4000 : T.p === 'doc' ? Math.max(800, Math.min(5000, het - Date.now() + 400)) : T.p === 'tl' ? (daGui === T.i ? 2500 : Math.max(700, Math.min(5000, het - Date.now() + 900))) : T.p === 'kq' ? 3000 : T.p === 'het' ? 5000 : 2500 });
    K.gui({ k: 'hi' });
  }

  /* ---------- bài cô giao ---------- */
  async function lamBai(ma, em, bt) {
    let j; try { j = await goi('bt-vao', bt ? { ma, the: bt, chiLai: 1 } : { ma, ...em }); } catch (e) { if (!bt) throw e; const b = kho('bt') || {}; delete b[ma]; kho('bt', b); if (e.ma !== 'moi') { await trangDau(); return bao(loiDe(e), 1); } chonTen.moi = true; return chonTen({ ma, kieu: 'giao', ten: '' }); }
    kho('bt', { ...(kho('bt') || {}), [ma]: j.the }); const nho = {}; let cuoi = null; const roi = j.roi || {};
    const tiep = () => j.cau.findIndex((_, i) => !(i in roi) && !(i in nho));
    const dau = i => h('header.minh', h('b', j.bai), h('span.phai', h('span.sothu', (i + 1) + '/' + j.cau.length), nutHinh(HINH.sai, 'Để sau', () => trangDau())));
    function cau() {
      const i = tiep(); if (i < 0) return xong(); const c = j.cau[i]; let ban = false;
      const o = oTraLoi(c, async tl => {
        if (ban) return; ban = true; phim.f = null; TIENG.tra(); app.classList.add('ban');
        try { const r = await goi('bt-tra', { ma, the: j.the, i, tl }); cuoi = r; nho[i] = { ok: r.dung, c, dap: r.dap }; sua(i, c, r); }
        catch (e) { ban = false; bao(loiDe(e), 1); } app.classList.remove('ban');
      }, phim);
      ve(dau(i), h('div.dongho', h('i', { style: `transform:scaleX(${i / j.cau.length})` })), h('main.lam', deBai(c), o)); if (BC.coGiong() && (Luu.ai.lop || 9) < 3) doc(c.h);
    }
    function sua(i, c, r) {
      const cham = r.dung !== null; if (cham) r.dung ? TIENG.dung() : TIENG.sai(); const n = nut(tiep() < 0 ? 'Xem kết quả' : 'Câu tiếp theo', () => cau(), 'lon'); phim.f = null;
      ve(dau(i), h('main.kq' + (!cham ? '' : r.dung ? '.dung' : '.sai'), h('div.giua', h('span.hinhto', { svg: cham && !r.dung ? HINH.sai : HINH.dung }), h('h1', !cham ? 'Cảm ơn em' : r.dung ? 'Đúng rồi' : 'Chưa đúng'), cham && !r.dung && [h('p', c.h), dapAn(c, r.dap)], r.gt && h('p.gt', r.gt), n))); n.focus();
    }
    function xong() {
      const b = kho('bt') || {}; delete b[ma]; kho('bt', b); const cham = j.cau.map((c, i) => i in nho ? nho[i].ok : roi[i]).filter(x => x !== null), d = cham.filter(Boolean).length, sai = Object.entries(nho).filter(([, x]) => x.ok === false), ti = cham.length ? d / cham.length : 1;
      TIENG.thang(); if (ti >= .8) phaoGiay();
      ve(h('main.ketthuc', h('div.bangcon', h('span.av', { svg: vat((kho('em') || {}).nv || 0).svg }), h('b', j.ten)), h('h1', 'Đúng ' + d + '/' + cham.length + ' câu'), Luu.ai.loai === 'tk' && h('p', 'Đã lưu vào tài khoản của em'),
        sai.length > 0 && h('section.onlai', h('h2', 'Xem lại'), h('ol', sai.map(([i, x]) => h('li', { value: +i + 1 }, h('span', x.c.h || 'Câu ' + (+i + 1)), h('b', typeof x.dap === 'string' ? x.dap : x.dap.map(k => x.c.da[k].c || DAU[k].ten).join(x.c.k === 'xep' ? ', ' : ' và ')))))),
        h('div.hang', nut('Làm lại', () => chonTen({ ma, kieu: 'giao', ten: j.bai }), 'lon'), nut('Về trang đầu', () => trangDau(), 'phu'))));
    }
    cau();
  }

  /* ---------- mở trang ---------- */
  Luu.sanSang.then(async () => {
    Luu.khiDoi(() => { if (document.getElementById('ma')) trangDau(); });
    const P = phien(), q = (new URLSearchParams(location.search).get('ma') || '').replace(/\D/g, '');
    if (P && (!q || q === P.ma)) { ve(h('main.cho', h('div.giua', h('h1', 'Đang vào lại phòng')))); try { const j = await goi('lai', P); return vaoPhong(P, j.tu); } catch (e) { phien(null); if (!e.server) bao(loiDe(e), 1); } }
    trangDau(q.length === 6 ? q : '');
  });
  window.BCHS = { get K() { return K; } };
})();
