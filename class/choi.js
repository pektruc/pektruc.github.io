/* choi.js - màn hình chiếu của cô khi chơi trực tiếp. Máy này giữ toàn bộ luật chơi, thời gian và điểm. */
(function () {
  'use strict';
  const { h, goi, DAU, DOI, HINH, CAM, vat, anh, TIENG, amThanh, doc, so, nut, nutHinh, bao, loiDe, hoi, phaoGiay } = BC;
  const KHO = 'bangcon.choi', app = () => document.getElementById('app');
  const DIA = location.host + '/class', LINK = location.origin + location.pathname.replace(/[^/]*$/, '');
  let S = null, K = null, hen = 0, lap = 0, henLuu = 0, henTT = 0, canhBao = '';
  const luu = () => { clearTimeout(henLuu); henLuu = 0; try { localStorage.setItem(KHO, JSON.stringify({ ...S, vt: K ? K.viTri : S.vt, luc: Date.now() })); } catch (e) {} };
  const luuSau = () => { if (!henLuu) henLuu = setTimeout(luu, 400); };
  const dangDo = () => { try { const s = JSON.parse(localStorage.getItem(KHO)); return s && Date.now() - s.luc < 3 * 3600e3 && s.gv === Luu.ai.id ? s : null; } catch (e) { return null; } };
  const ds = () => Object.entries(S.ng).map(([id, x]) => ({ id: +id, ...x })), cau = () => S.cau[S.i], tlCua = x => x.tl[S.i];
  const xepHang = () => { const a = ds().sort((x, y) => y.diem - x.diem || x.id - y.id); let hang = 0; a.forEach((x, i) => { if (!i || x.diem !== a[i - 1].diem) hang = i + 1; x.hang = hang; }); return a; };
  const coMat = x => x.noi !== false;
  function diemDoi() { return DOI.slice(0, S.o.doi).map((d, i) => { const t = ds().filter(x => x.doi === i); return { ...d, i, sl: t.length, diem: t.length ? Math.round(t.reduce((s, x) => s + x.diem, 0) / t.length) : 0 }; }).sort((a, b) => b.diem - a.diem); }

  /* ---------- tin gửi xuống máy học sinh ---------- */
  function tinTT() {
    const o = { k: 'tt', n: S.n = Math.max(S.n + 1, Date.now()), p: S.p, i: S.i, tong: S.cau.length };
    if (S.o.doi) o.doi = Object.fromEntries(ds().map(x => [x.id, x.doi]));
    if (S.i >= 0 && S.p !== 'cho') {
      const c = cau(), t = S.tt[S.i]; o.hien = S.o.hien; o.tg = c.tg * 1000 + S.them; o.con = S.dung ? S.con : Math.max(0, S.het - Date.now()); o.dung = S.dung;
      if (S.p !== 'het') o.c = { k: c.k, h: S.o.hien ? c.h : '', a: S.o.hien ? c.a : '', d: c.d, dau: c.dau, nhieu: c.k === 'tn' && c.dung.length > 1, da: c.k === 'go' ? [] : t.map(x => c.da[x]) };
      if (S.p === 'doc' && c.k === 'xep') o.c.da = [];
      o.xong = ds().filter(tlCua).map(x => x.id);
      if (S.p === 'kq' || S.p === 'bxh' || S.p === 'het') o.kq = { dap: t && S.p === 'kq' ? dapHien(c, t) : [], gt: c.gt, r: Object.fromEntries(xepHang().map(x => { const l = tlCua(x); return [x.id, [l ? l[1] : BC.chamDuoc(c) ? false : null, l ? l[3] : 0, x.diem, x.hang, x.chuoi]]; })) };
    }
    return o;
  }
  const dapHien = (c, t) => c.k === 'go' ? c.da.find(d => d.c).c : c.k === 'xep' ? c.da.map((_, k) => t.indexOf(k)) : c.dung.map(k => t.indexOf(k));
  const phat = () => { clearTimeout(henTT); henTT = 0; K.phat(ds().filter(x => !x.roi).map(x => x.id), tinTT()); };
  const phatSau = () => { if (!henTT) henTT = setTimeout(phat, 300); };

  /* ---------- học sinh vào, trả lời, rời ---------- */
  function khiVao(k) {
    if (S.ng[k.id]) return; const dem = DOI.slice(0, S.o.doi).map((_, i) => ds().filter(x => x.doi === i).length);
    S.ng[k.id] = { ten: k.ten, nv: +k.nv, tk: !!+k.tk, diem: 0, chuoi: 0, tl: {}, noi: true, ...(S.o.doi ? { doi: dem.indexOf(Math.min(...dem)) } : {}) }; TIENG.vao(); luuSau();
    if (S.o.doi && S.p === 'cho') phatSau(); if (S.p === 'cho') veCho(); else veDem();
  }
  function khiTin(id, o, tuoi) {
    const x = S.ng[id]; if (!x || !o) return;
    if (o.k === 'hi') { x.noi = true; x.roi = false; K.gui(id, tinTT()); }
    else if (o.k === 'roi') { x.noi = false; x.roi = true; if (S.p === 'cho') { delete S.ng[id]; goi('phong-duoi', { ma: S.ma, id }).catch(() => {}); } veLaiNguoi(); if (S.p === 'tl') duChua(); }
    else if (o.k === 'cam' && CAM[o.x] && ['cho', 'bxh', 'het'].includes(S.p)) bay(o.x, x);
    else if (o.k === 'ch' && S.p === 'tl' && o.i === S.i && !tlCua(x)) {
      const c = cau(), t = S.tt[S.i], qua = c.tg * 1000 + S.them - (S.dung ? S.con : S.het - Date.now()); let tl = o.tl;
      if (c.k === 'go' || c.k === 'mo') tl = typeof tl === 'string' ? tl.slice(0, 80) : ''; else tl = Array.isArray(tl) ? tl.slice(0, 6).map(k => Number.isInteger(k) && t[k] !== undefined ? t[k] : -1) : [];
      const tre = K.thang(id) ? 1200 : 6000, ms = Math.round(Math.min(qua, c.tg * 1000 + S.them, Math.max(+o.ms || 0, qua - tuoi - tre, 0))), dung = BC.cham(c, tl);
      x.noi = true; x.tl[S.i] = [tl, dung, ms, 0]; luuSau(); TIENG.tra(); veDem(); duChua();
    }
  }
  const khiDoi = (id, noi) => { const x = S.ng[id]; if (!x) return; x.noi = noi; if (S.p === 'cho') veLaiNguoi(); else veDem(); if (S.p === 'tl') duChua(); };
  function veLaiNguoi() { luuSau(); S.p === 'cho' ? veCho() : veDem(); }
  // Đủ người thì thu bài luôn. Máy vừa mất nối được chờ thêm 6 giây vì có thể đang tự nối lại.
  let henDu = 0; function duChua() { clearTimeout(henDu); const a = ds().filter(x => !x.roi), con = a.filter(x => !tlCua(x)); if (!a.some(tlCua) || S.dung) return; if (!con.length) henDu = setTimeout(thuBai, 500); else if (!con.some(coMat)) henDu = setTimeout(thuBai, 6000); }
  function bay(i, x) { if (document.querySelectorAll('.bay').length > 30) return; const e = h('div.bay', { style: `left:${6 + Math.random() * 84}%` }, h('span', { svg: CAM[i].svg }), h('b', x.ten)); document.body.append(e); setTimeout(() => e.remove(), 3200); }

  /* ---------- diễn biến ---------- */
  function sang(p) { S.p = p; clearTimeout(hen); cancelAnimationFrame(lap); clearTimeout(henDu); S.dung = false; luu(); }
  function cauTiep() {
    if (S.i + 1 >= S.cau.length) return ketThuc(); S.i++; S.them = 0; const c = cau(), n = c.da.length, a = [...Array(n).keys()];
    let t = c.k === 'xep' || (S.o.xaoDap && (c.k === 'tn' || c.k === 'ks')) ? BC.tron(a) : a; if (c.k === 'xep' && t.every((x, i) => x === i)) t = [...t.slice(1), t[0]]; S.tt[S.i] = t;
    if (amThanh.nhacNen) amThanh.nhacNen(false); sang('doc'); const cho = 2500 + Math.min(4500, c.h.length * 45); S.het = Date.now() + cho; phat(); veDoc(); const luot = S.i;
    const xong = () => { if (S.p === 'doc' && S.i === luot) moTL(); };
    if (S.o.docTo && BC.coGiong()) { const t0 = Date.now(); doc(c.h).then(() => { hen = setTimeout(xong, Math.max(300, 2000 - (Date.now() - t0))); }); } else hen = setTimeout(xong, cho);
  }
  function moTL() { sang('tl'); S.het = Date.now() + cau().tg * 1000; phat(); veTL(); if (S.o.nhac) amThanh.nhacNen(true); luu(); chayGio(); }
  function chayGio() {
    let cu = -1; cancelAnimationFrame(lap); clearTimeout(hen);
    const f = () => { if (S.p !== 'tl' || S.dung) return; const con = S.het - Date.now(), g = BC.giay(con), e = document.getElementById('gio'); if (e && g !== cu) { e.textContent = g; e.classList.toggle('gap', g <= 5); if (g <= 5 && g > 0 && cu > 0) TIENG.tich(); cu = g; } if (con > 0) lap = requestAnimationFrame(f); };
    f(); const tre = ds().some(x => coMat(x) && !tlCua(x) && !K.thang(x.id)) ? 2600 : 700; hen = setTimeout(thuBai, Math.max(0, S.het - Date.now()) + tre);
  }
  function tamDung() { if (S.p !== 'tl') return; if (S.dung) { S.dung = false; S.het = Date.now() + S.con; chayGio(); duChua(); } else { S.dung = true; S.con = Math.max(0, S.het - Date.now()); clearTimeout(hen); clearTimeout(henDu); } amThanh.nhacNen(!S.dung && S.o.nhac); luu(); phat(); veThanh(); }
  function themGio() { if (S.p !== 'tl') return; S.them += 10000; if (S.dung) S.con += 10000; else S.het += 10000; phat(); if (!S.dung) chayGio(); else document.getElementById('gio').textContent = BC.giay(S.con); luu(); }
  function thuBai() {
    if (S.p !== 'tl') return; const c = cau(), T = c.tg * 1000 + S.them; amThanh.nhacNen(false); sang('kq');
    for (const x of Object.values(S.ng)) { const l = tlCua(x); if (!BC.chamDuoc(c)) continue; if (l && l[1]) { x.chuoi++; l[3] = c.d ? Math.round(1000 * (1 - l[2] / T / 2)) * c.d + Math.min(5, x.chuoi - 1) * 100 : 0; x.diem += l[3]; } else x.chuoi = 0; }
    S.truoc = Object.fromEntries(ds().map(x => [x.id, x.diem - (tlCua(x) ? tlCua(x)[3] : 0)])); luu(); phat(); veKQ(); TIENG.het(); tuDong(9000);
  }
  const tuDong = ms => { if (S.o.tuDong) hen = setTimeout(tiep, ms); };
  function bang() { sang('bxh'); phat(); veBXH(); tuDong(6000); }
  function ketThuc() { sang('het'); if (S.i < 0) S.i = 0; phat(); veHet(); TIENG.thang(); luuBC(); }
  function tiep() { if (S.p === 'cho') { if (!ds().length) return bao('Chưa có bạn nào vào phòng.', 1); cauTiep(); } else if (S.p === 'doc') { if (window.speechSynthesis) speechSynthesis.cancel(); moTL(); } else if (S.p === 'tl') thuBai(); else if (S.p === 'kq') S.i + 1 >= S.cau.length ? ketThuc() : BC.chamDuoc(cau()) ? bang() : cauTiep(); else if (S.p === 'bxh') cauTiep(); }
  let dangLuuBC = false;
  async function luuBC() {
    if (dangLuuBC) return; dangLuuBC = true; const o = document.getElementById('luubc'), xong = S.p === 'het' ? S.cau.slice(0, S.i + 1) : S.cau;
    const g = Object.keys(S.tt).length; try { const j = await goi('bc-luu', { ma: S.ma, bc: S.bc || 0, lop: S.lop, cau: g ? xong : [], hs: ds().map(x => ({ id: x.id, ten: x.ten, nv: x.nv, diem: x.diem, doi: x.doi, tl: x.tl })) }); S.bc = j.id; luu(); if (o) o.replaceChildren(h('a.nut.phu', { href: '#bc/' + j.id, onclick: () => dong(false) }, 'Xem báo cáo')); }
    catch (e) { if (o) o.replaceChildren(h('span', 'Chưa lưu được báo cáo. '), nut('Lưu lại', luuBC, 'phu')); bao(loiDe(e), 1); } dangLuuBC = false;
  }
  async function dong(veTrang = true) {
    clearTimeout(hen); cancelAnimationFrame(lap); clearTimeout(henDu); clearTimeout(henTT); clearTimeout(henLuu); henLuu = 0; amThanh.nhacNen(false); const ma = S.ma, k = K; k.phat(ds().map(x => x.id), { k: 'dong' }); S = null; K = null; localStorage.removeItem(KHO); document.body.classList.remove('chieu'); removeEventListener('keydown', phim);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (veTrang) location.hash = '#bo'; setTimeout(() => { k.dung(); goi('phong-dong', { ma }).catch(() => {}); }, 4500); BC.khiDongPhong && BC.khiDongPhong();
  }

  /* ---------- vẽ màn chiếu ---------- */
  const nd = (d, i) => [h('span.dau', { svg: DAU[i].svg }), d.a && anh(d.a, d.c), d.c && h('span.c', d.c)];
  const thanhMa = () => h('div.mathu', h('span', DIA), h('b', S.ma));
  const khung = (lop, ...x) => app().replaceChildren(h('div.san.' + lop, ...x, h('div.chanm', { id: 'chan' }))) || veChan();
  function veChan() {
    const c = document.getElementById('chan'); if (!c) return; const cuoi = S.i + 1 >= S.cau.length, ten = { cho: 'Bắt đầu', doc: 'Trả lời luôn', tl: 'Thu bài', kq: cuoi ? 'Trao giải' : BC.chamDuoc(cau() || { k: 'ks' }) ? 'Bảng điểm' : 'Câu tiếp theo', bxh: 'Câu tiếp theo' }[S.p];
    c.replaceChildren(h('div.trai', S.p !== 'cho' && S.p !== 'het' && thanhMa(), h('span.ng', { svg: HINH.nguoi }), h('b', ds().filter(coMat).length), canhBao && h('span.cb', canhBao)),
      h('div.phai', S.p === 'tl' && nut(S.dung ? 'Chạy tiếp' : 'Tạm dừng', tamDung, 'phu'), S.p === 'tl' && nut('Thêm 10 giây', themGio, 'phu'), nutHinh(amThanh.tat ? HINH.tat : HINH.loa, amThanh.tat ? 'Bật tiếng' : 'Tắt tiếng', () => { amThanh.doi(); veChan(); }), nutHinh(HINH.to, 'Toàn màn hình', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {})),
        S.p !== 'het' && nutHinh(HINH.sai, 'Kết thúc', () => S.p === 'cho' ? hoi('Đóng phòng?', 'Các em đang chờ sẽ được đưa ra ngoài.', 'Đóng phòng', () => { dong(); }, true) : hoi('Kết thúc sớm?', 'Điểm đến câu này vẫn được tính và lưu vào báo cáo.', 'Kết thúc', () => { if (S.p === 'tl' || S.p === 'doc') { delete S.tt[S.i]; ds().forEach(x => { delete S.ng[x.id].tl[S.i]; }); S.i--; } ketThuc(); }, true)),
        ten && nut(ten, tiep, 'lon')));
  }
  const veThanh = veChan;
  function veQR() { const q = qrcode(0, 'M'); q.addData(LINK + '?ma=' + S.ma); q.make(); return h('div.qr', { svg: q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }), role: 'img', 'aria-label': 'Mã QR để vào phòng' }); }
  function veCho() {
    const a = ds(); let l = document.getElementById('lopcho');
    if (!l) { khung('cho', h('div.moi', h('div', h('p', 'Vào trang'), h('strong.dia', DIA), h('p', 'nhập mã'), h('strong.ma', S.ma.slice(0, 3) + ' ' + S.ma.slice(3))), veQR()), h('div.lopcho', { id: 'lopcho' })); l = document.getElementById('lopcho'); if (S.o.nhac) amThanh.nhacNen(true); }
    const thay = new Set(a.map(x => String(x.id))); [...l.children].forEach(e => { if (!thay.has(e.dataset.id)) e.remove(); });
    if (!a.length) l.replaceChildren(h('p.trong', 'Đang đợi các em vào phòng')); else for (const x of a) { let e = l.querySelector(`[data-id="${x.id}"]`); if (!e) { e = h('button.bangcon', { type: 'button', title: 'Bấm để mời ra', onclick: () => hoi('Mời ' + x.ten + ' ra khỏi phòng?', 'Em ấy có thể vào lại bằng tên khác. Muốn chặn thì khóa phòng.', 'Mời ra', () => duoi(x.id), true) }, h('span.av', { svg: vat(x.nv).svg }), h('b', x.ten)); e.dataset.id = x.id; if (x.doi !== undefined) e.style.setProperty('--go', DOI[x.doi].mau); l.append(e); } e.classList.toggle('mat', !coMat(x)); }
    l.classList.toggle('dong', a.length > 24); veChan(); const c = document.querySelector('#chan .phai'); c.prepend(nut(S.khoa ? 'Mở khóa phòng' : 'Khóa phòng', async () => { try { await goi('phong-khoa', { ma: S.ma, khoa: !S.khoa }); S.khoa = !S.khoa; luu(); veCho(); } catch (e) { bao(loiDe(e), 1); } }, 'phu'));
  }
  function duoi(id) { K.gui(id, { k: 'duoi' }); K.cat(id); delete S.ng[id]; luu(); goi('phong-duoi', { ma: S.ma, id }).catch(() => {}); if (S.p === 'cho') veCho(); }
  const dau = () => h('div.dauc', h('span.sothu', 'Câu ' + (S.i + 1) + '/' + S.cau.length), cau().d === 2 && h('span.x2', 'Điểm gấp đôi'));
  const de = () => h('div.debai' + (cau().a ? '.coanh' : ''), cau().h && h('h1', { className: cau().h.length > 110 ? 'dai' : '' }, cau().h), cau().a && anh(cau().a, ''));
  function veDoc() { khung('doc', dau(), de(), h('div.chuanbi', h('i', { style: `animation-duration:${S.het - Date.now()}ms` }))); }
  function oDap(dungShow) {
    const c = cau(), t = S.tt[S.i]; if (c.k === 'go' || c.k === 'mo') return h('p.huong', c.k === 'go' ? 'Gõ đáp án trên máy của em' : 'Viết câu trả lời trên máy của em');
    return h('div.dapan.n' + t.length + (c.da.some(d => d.a) ? '.cohinh' : ''), t.map((k, i) => h('div' + (dungShow && c.dung.length ? c.dung.includes(k) ? '.dung' : '.mo' : ''), { style: 'background:' + DAU[i].mau }, nd(c.da[k], i), dungShow && c.dung.includes(k) && h('span.tich', { svg: HINH.dung }))));
  }
  function veTL() { khung('tl', dau(), de(), h('div.giua2', h('div.gio', { id: 'gio' }, BC.giay(S.het - Date.now())), h('p.demtl', { id: 'demtl' })), oDap(false), h('div.hang-av', { id: 'av' })); veDem(); }
  function veDem() {
    const d = document.getElementById('demtl'); if (!d || S.p !== 'tl') return veChan(); const a = ds().filter(x => !x.roi), n = a.filter(tlCua).length; d.replaceChildren(h('b', n), ' / ' + a.length + ' bảng giơ lên');
    const o = document.getElementById('av'); for (const x of a) { let e = o.querySelector(`[data-id="${x.id}"]`); if (!e) { e = h('span', { title: x.ten, svg: vat(x.nv).svg }); e.dataset.id = x.id; o.append(e); } e.classList.toggle('gio-len', !!tlCua(x)); e.classList.toggle('mat', !coMat(x)); } veChan();
  }
  function thongKe() {
    const c = cau(), t = S.tt[S.i], tl = ds().map(tlCua).filter(Boolean);
    if (c.k === 'tn' || c.k === 'ds' || c.k === 'ks') return h('div.cot', t.map((k, i) => { const n = tl.filter(l => l[0].includes(k)).length; return h('div', h('b', n), h('i', { style: `background:${DAU[i].mau};height:${tl.length ? n / tl.length * 100 : 0}%` }), h('span.dau', { style: 'background:' + DAU[i].mau, svg: DAU[i].svg })); }));
    if (c.k === 'xep') return h('div.kqxep', h('ol.dungthutu', c.da.map((d, k) => h('li', { style: 'background:' + DAU[t.indexOf(k)].mau }, nd(d, t.indexOf(k))))), h('p.demtl', h('b', tl.filter(l => l[1]).length), ' bạn xếp đúng'));
    const m = new Map(); tl.forEach(l => { const g = BC.gonChu(l[0], c.k === 'go' && c.dau); if (!g) return; const x = m.get(g) || { chu: l[0], n: 0, ok: l[1] }; x.n++; m.set(g, x); }); const a = [...m.values()].sort((x, y) => y.n - x.n), lon = a.length ? a[0].n : 1;
    if (c.k === 'go') return h('div.go-kq', h('p.dapgo', h('span', { svg: HINH.dung }), c.da.find(d => d.c).c), h('ul.go', a.filter(x => !x.ok).slice(0, 8).map(x => h('li', x.chu, h('b', x.n)))), h('p.demtl', h('b', tl.filter(l => l[1]).length), ' bạn gõ đúng'));
    return h('div.may', a.slice(0, 40).map((x, i) => h('button', { type: 'button', title: 'Bấm để ẩn', style: `font-size:${1 + x.n / lon * 1.300}em;color:${['#ffe08a', '#bff0cf', '#cfe3ff', '#ffd0da', '#fff'][i % 5]}`, onclick: e => e.currentTarget.remove() }, x.chu)), !a.length && h('p', 'Chưa có câu trả lời nào'));
  }
  function veKQ() { const c = cau(); khung('kq', dau(), de(), thongKe(), ['tn', 'ds', 'ks'].includes(c.k) && oDap(true), c.gt && h('p.gt', c.gt)); }
  function veBXH() {
    const a = xepHang().slice(0, 7), max = Math.max(1, a[0] ? a[0].diem : 1); khung('bxh', h('h1', 'Bảng điểm'), S.o.doi ? h('div.doi', diemDoi().map(d => h('div', { style: 'background:' + d.mau }, h('span.dau', { svg: d.svg }), h('b', d.ten), h('span', so(d.diem))))) : null,
      h('ol.bxh', a.slice(0, S.o.doi ? 5 : 7).map(x => h('li', h('span.hang', x.hang), h('span.av', { svg: vat(x.nv).svg }), h('b', x.ten), h('span.thanhd', h('i', { style: `width:${x.diem / max * 100}%` })), h('span.d', so(x.diem)), x.chuoi > 1 && h('small', x.chuoi + ' câu liền')))));
  }
  function veHet() {
    const a = xepHang(), b = a.slice(0, 3); khung('het', h('h1', S.o.doi ? diemDoi()[0].ten + ' về nhất' : 'Lên bục nhận giải'), S.o.doi ? h('div.doi', diemDoi().map(d => h('div', { style: 'background:' + d.mau }, h('span.dau', { svg: d.svg }), h('b', d.ten), h('span', so(d.diem))))) : null,
      h('div.buc', [b[1], b[0], b[2]].map((x, i) => x ? h('div.b' + [2, 1, 3][i], h('span.av', { svg: vat(x.nv).svg }), h('b', x.ten), h('span.d', so(x.diem) + ' điểm'), h('i', x.hang)) : h('div'))), a.length > 3 && h('ol.conlai', a.slice(3).map(x => h('li', h('span.hang', x.hang), x.ten, h('span.d', so(x.diem))))));
    const p = document.querySelector('#chan .phai'); p.prepend(h('span', { id: 'luubc' }, S.bc ? h('a.nut.phu', { href: '#bc/' + S.bc, onclick: () => dong(false) }, 'Xem báo cáo') : 'Đang lưu báo cáo')); p.append(nut('Chơi lại', choiLai, 'phu'), nut('Đóng phòng', () => dong(), 'lon')); setTimeout(phaoGiay, 1500);
  }
  function choiLai() { S.bc = 0; S.i = -1; S.tt = {}; S.cau = S.o.xaoCau ? BC.tron(S.cau) : S.cau; for (const x of Object.values(S.ng)) Object.assign(x, { diem: 0, chuoi: 0, tl: {} }); sang('cho'); phat(); app().replaceChildren(); veCho(); }
  function phim(e) { if (!S || document.querySelector('dialog[open]') || e.target.matches('input,textarea')) return; if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'PageDown') { if (S.p === 'het') return; e.preventDefault(); if (e.target.blur) e.target.blur(); if (!e.repeat) tiep(); } else if (e.key === 'p' || e.key === 'P') tamDung(); }

  /* ---------- mở phòng ---------- */
  function noi() {
    document.body.classList.add('chieu'); addEventListener('keydown', phim);
    K = BC.KenhGV({ ma: S.ma, tu: S.vt.tu, kh: S.vt.kh, khiVao, khiTin, khiDoi, coAi: id => !!(S && S.ng[id]), khiHong: (s, han) => { canhBao = s; if (!S) return; veChan(); if (han) bao(s, 1); },
      nhipCho: () => { if (!S) return 5000; const gian = ds().some(x => !x.roi && coMat(x) && !K.thang(x.id)); return S.p === 'cho' ? 1400 : gian ? S.p === 'tl' ? 1000 : 1800 : 3500; } });
  }
  async function moPhong(bo, o) {
    const cauDu = bo.cau.filter(c => !BC.loiCau(c)); if (!cauDu.length) throw Object.assign(new Error('Bộ này chưa có câu nào đủ đáp án.'), { server: true });
    const j = await goi('phong-mo', { ten: bo.ten }); S = { ma: j.ma, gv: Luu.ai.id, ten: bo.ten, lop: +bo.lop || 0, cau: o.xaoCau ? BC.tron(cauDu) : cauDu, o, p: 'cho', i: -1, tt: {}, ng: {}, n: 0, het: 0, con: 0, them: 0, dung: false, khoa: false, vt: { tu: 0, kh: 0 } }; canhBao = ''; app().replaceChildren(); noi(); luu(); veCho();
  }
  function moLai() {                           // cô tải lại trang giữa chừng: dựng lại đúng chỗ đang chơi
    S = dangDo(); if (!S) return false; for (const x of Object.values(S.ng)) x.noi = false; canhBao = ''; app().replaceChildren(); noi();
    if (S.p === 'cho') veCho(); else if (S.p === 'doc') { S.i--; cauTiep(); } else if (S.p === 'tl') { if (!S.dung) { S.con = Math.max(5000, S.het - Date.now()); S.dung = true; } veTL(); document.getElementById('gio').textContent = BC.giay(S.con); } else if (S.p === 'kq') veKQ(); else if (S.p === 'bxh') veBXH(); else veHet();
    phatSau(); return true;
  }
  addEventListener('pagehide', () => { if (S) luu(); });
  BC.moPhong = moPhong; BC.moLaiPhong = moLai; BC.phongDo = dangDo; BC.dangChoi = () => !!S; BC._S = () => S; BC._K = () => K; BC._tiep = tiep;
})();
