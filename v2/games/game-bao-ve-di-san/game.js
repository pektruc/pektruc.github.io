(function () {
  'use strict';
  const { khoi, tao, vua, chu } = Khoi, D = Khung.D;
  /* Nội dung chép từ lop-3/game-bao-ve-di-san */
  const NHOM = { ls: { ten: 'Lịch sử', mau: '#a8452c', nen: '#d9a07e', phim: 'trai' }, vh: { ten: 'Văn hóa', mau: '#8a5a00', nen: '#f0cf85', phim: 'len' }, tn: { ten: 'Thiên nhiên', mau: '#1c7a45', nen: '#9bd08a', phim: 'phai' } }, KN = ['ls', 'vh', 'tn'];
  const DS = [['phuloi', 'Nhà tù Phú Lợi', 'ls'], ['diadao', 'Địa đạo Tam Giác Sắt', 'ls', 'Địa đạo\nTam Giác Sắt'], ['thuanan', 'Chiến khu Thuận An Hòa', 'ls', 'Chiến khu\nThuận An Hòa'], ['chienkhud', 'Chiến khu Đ (Tân Uyên)', 'ls', 'Chiến khu Đ\n(Tân Uyên)'], ['gom', 'Nghề gốm Bình Dương', 'vh', 'Nghề gốm\nBình Dương'], ['sonmai', 'Sơn mài Tương Bình Hiệp', 'vh', 'Sơn mài\nTương Bình Hiệp'], ['dautieng', 'Hồ Dầu Tiếng', 'tn'], ['laithieu', 'Vườn cây Lái Thiêu', 'tn', 'Vườn cây\nLái Thiêu'], ['thuychau', 'Khu sinh thái Thủy Châu', 'tn', 'Khu sinh thái\nThủy Châu'], ['phuan', 'Làng tre Phú An', 'tn', 'Làng tre\nPhú An']]
    .map(([id, ten, nhom, bien]) => ({ id, ten, nhom, bien: bien || ten.replace(/ (?=\S+ \S+$)/, '\n') }));
  const TH = [
    ['donrac', 'Dọn rác ở khu di tích', 1, 'Đúng rồi! Em giỏi quá.', 'Mình nên dọn rác nhé!'], ['vebay', 'Vẽ bậy lên tường nhà cổ', 0, 'Đúng rồi! Không vẽ bậy nha.', 'Vẽ bậy là không tốt đâu!'],
    ['becanh', 'Bẻ cành cây trong khu di tích', 0, 'Đúng rồi! Mình phải giữ cây xanh.', 'Không nên bẻ cành cây nhé!'], ['borac', 'Bỏ rác đúng nơi quy định', 1, 'Hoan hô! Em rất ngoan.', 'Bỏ rác đúng nơi mới đúng nha!'],
    ['kechuyen', 'Kể cho bạn nghe về di tích quê em', 1, 'Tuyệt vời! Em là sứ giả di sản.', 'Kể cho bạn nghe là tốt đó!'], ['haitrom', 'Hái trộm trái ở vườn Lái Thiêu', 0, 'Đúng rồi! Không được hái trộm nha.', 'Hái trộm là không đúng đâu!'],
    ['vesodo', 'Vẽ sơ đồ tư duy bảo vệ di sản', 1, 'Chính xác! Đó là bài học hôm nay.', 'Vẽ sơ đồ rất ý nghĩa nha!'], ['timhieugom', 'Tìm hiểu nghề gốm Bình Dương', 1, 'Hay quá! Em yêu nghề truyền thống.', 'Tìm hiểu nghề truyền thống là rất tốt!'],
    ['dotlua', 'Đốt lửa trại trong rừng cây', 0, 'Đúng rồi! Đốt lửa dễ cháy rừng.', 'Đốt lửa trong rừng rất nguy hiểm nha!'], ['khacten', 'Khắc tên mình lên đá ở khu di tích', 0, 'Đúng rồi! Không khắc tên lên đá.', 'Khắc lên đá làm hỏng di tích đó!'],
    ['haihoa', 'Hái hoa, bẻ cành ở Làng tre Phú An', 0, 'Đúng rồi! Mình ngắm thôi không hái nha.', 'Không nên hái hoa bẻ cành đâu!'], ['onao', 'Nói chuyện ồn ào trong khu di tích', 0, 'Đúng rồi! Phải giữ trật tự nhé.', 'Mình nên nói nhỏ trong di tích!'],
    ['treotuong', 'Trèo lên tường rào khu di tích', 0, 'Đúng rồi! Vừa nguy hiểm vừa làm hỏng.', 'Trèo tường rất nguy hiểm đó!']
  ].map(([id, cau, nen, dung, sai]) => ({ id, cau, nen, dung, sai }));
  const XA = 60, YB = .32, YD = .62, CO = 1.35;            // chỗ dựng vòng 2, mặt sa bàn, mặt bàn xoay
  const noiTren = t => { t.material.depthTest = false; t.renderOrder = 2; return t; };      // chữ luôn hiện trên mô hình đứng phía trước
  let ban, dat, cur, con, diem, i1, khoa, em, co, doc, vong, on;

  const oNhom = k => { const j = KN.indexOf(k); return doc ? { x: 0, z: -6 + j * 2.72, w: 6.5, d: 2.2 } : { x: (j - 1) * 3.75, z: -1.75, w: 3.6, d: 3.8 }; };
  function choDat(k, n) { const o = oNhom(k), t = DS.filter(d => d.nhom === k).length, cot = doc ? 4 : 2, hang = Math.ceil(t / cot), h = n / cot | 0, c = Math.min(cot, t); return [o.x + (n % cot - (c - 1) / 2) * (doc ? 1.6 : 1.72), YB, o.z + (h - (hang - 1) / 2) * (doc ? 1.75 : 1.88) - (doc ? .16 : .05)]; }
  const zXoay = () => doc ? 2.6 : 2.75;
  function dungBan(g) {                                    // khung gỗ, ba vùng đất, bàn xoay; dựng lại khi xoay màn hình
    doc = innerHeight > innerWidth; if (ban) { ban.children.filter(o => o.nutBam).forEach(o => o.nutBam.bo()); Khoi.boHan(ban); } ban = new THREE.Group(); g.goc.add(ban);
    const W = doc ? 7 : 11.6, zt = doc ? -7.35 : -3.85, zd = doc ? 1.05 : .8;
    ban.add(khoi([['hop', '#7d5231', [0, .02, (zt + zd) / 2], [W, .3, zd - zt]], ['hop', '#d8c6a4', [0, .1, (zt + zd) / 2], [W - .24, .2, zd - zt - .24]], ['hop', '#e9dfca', [0, -.35, 0], [90, .4, 60]], ['tru', '#c4b28c', [0, -.13, zXoay()], [doc ? 6.4 : 9.5, .06, 2.6]], ['tru', '#7d5231', [0, .2, zXoay()], [1.7, .7, 1.7]], ['tru', '#ffc94a', [0, YD - .05, zXoay()], [2, .1, 2]]]));
    KN.forEach(k => {
      const o = oNhom(k), c = NHOM[k], v = khoi([['hop', c.mau, [0, .2, 0], [o.w, .16, o.d]], ['hop', c.nen, [0, .25, -.03], [o.w - .14, .14, o.d - .16]]]), t = chu(c.ten, .4, { nen: c.mau, mau: '#ffffff', bo: 18, le: .22 });
      v.position.set(o.x, 0, o.z); t.position.set(doc ? -o.w / 2 + t.userData.rong / 2 : 0, .36, o.d / 2 + .24); t.rotation.x = -1; v.add(noiTren(t)); if (doc) t.scale.setScalar(.95); ban.add(v); v.nutBam = g.cham(v, () => chon(g, k));
    });
    KN.forEach(k => dat[k].forEach((o, n) => { o.position.set(...choDat(k, n)); o.v.scale.setScalar(doc ? 1 : .77); if (o.ten) o.ten.position.z = doc ? .88 : .76; }));
    if (cur) { cur.position.set(0, YD, zXoay()); cur.userData.cho = cur.position.clone(); }
    em.position.set(doc ? -2.15 : -2.7, -.1, zXoay()); co.position.set(doc ? 2.15 : 2.7, -.1, zXoay()); em.rotation.y = .35; co.rotation.y = -.35;
  }
  function nhin(g, muot) { if (doc) { g.khung({ tu: [0, 8, 3.6], nhin: [0, 0, -1.75], rong: 7.3, muot }); g.vungBong(0, -2, 9); } else { g.khung({ tu: [0, 6.3, 4.5], nhin: [0, .3, -.35], rong: 13.6, muot }); g.vungBong(0, 0, 8); } }
  function gan(m, b) {                                     // bảng tên trước mô hình
    const t = chu(b, .27, { nen: '#ffffff', mau: '#241d4f', le: .14, bo: 14 }); if (t.userData.rong > 1.62) t.scale.setScalar(1.62 / t.userData.rong); t.position.set(0, .3, .88); t.rotation.x = -.85; m.add(noiTren(t)); m.ten = t; if (!doc) t.position.z = .76; return m;
  }
  const veHud = (g, n, t) => g.hud({ diem, buoc: [n, t] });
  const cong = d => { diem = Math.max(0, diem + d); };

  function moi(g) {                                        // đưa di sản tiếp theo lên bàn xoay
    const d = con[i1], o = new THREE.Group(), v = vua(MO_HINH[d.id](), CO); o.add(v); o.v = v; o.d = d; cur = o; o.position.set(0, YD, zXoay()); o.scale.setScalar(1.25); g.goc.add(o); g.phong(o, .01, 1.25, .4);
    o.keo = g.keo(o, { mat: 'san', nang: .5, khiNhac() { if (khoa) return; o.dangKeo = true; }, khiTha() { o.dangKeo = false; if (khoa) return; const p = o.position, k = KN.find(k => { const a = oNhom(k); return Math.abs(p.x - a.x) < a.w / 2 + .1 && Math.abs(p.z - a.z) < a.d / 2 + .2; }); if (k) chon(g, k); else o.userData.ve(); } });
    em.kieu = 'dung'; khoa = 0; veHud(g, i1, con.length); g.bao(`<b class="ten">${d.ten}.</b>Vòng 1: thuộc nhóm nào?`); g.noi(d.ten);
  }
  async function chon(g, k) {
    if (khoa || vong !== 1 || !cur) return; khoa = 1; const l = g.luot, o = cur, d = o.d, ok = d.nhom === k, a = oNhom(k), c = NHOM[d.nhom]; o.keo.bo(); o.dangKeo = false;
    if (!ok) { cong(-2); on.push(`<b>${d.ten}</b>: ${c.ten}`); g.bay('-2', o, '#ffe3e6'); g.keu.sai(); await g.den(o, [a.x, YB + .7, a.z], .4, { vong: .8 }); if (l !== g.luot) return; g.bao(`<b class="ten">Chưa đúng.</b>${d.ten} thuộc nhóm ${c.ten}`, 0, 'ko'); em.kieu = 'buon'; g.noi(`Chưa đúng. ${d.ten} thuộc nhóm ${c.ten}.`); await g.lac(o); if (l !== g.luot) return; }
    else { cong(10); g.keu.dung(); g.bao(`<b class="ten">Đúng rồi!</b>${d.ten} thuộc nhóm ${c.ten}`, 0, 'ok'); em.kieu = 'vui'; g.noi('Đúng rồi!'); g.bay('+10', o); }
    veHud(g, i1 + 1, con.length); const p = choDat(d.nhom, dat[d.nhom].length); dat[d.nhom].push(o); cur = null; const s0 = o.scale.x, r0 = o.v.rotation.y % (Math.PI * 2);
    g.chay(.55, t => { o.scale.setScalar(s0 + (1 - s0) * t); o.v.rotation.y = r0 * (1 - t); if (!doc) o.v.scale.setScalar(1 - .23 * t); }); await g.den(o, p, .6, { vong: 1.2 }); if (l !== g.luot) return;
    gan(o, d.bien); g.keu.gan(); g.hat([p[0], .9, p[2]], { n: ok ? 26 : 6, manh: 3 }); await g.cho(ok ? .9 : 1.7); if (l !== g.luot) return;
    i1++; if (i1 < con.length) moi(g); else vong2(g);
  }
  function canhHai(g) {                                    // sân nhỏ cho các tình huống
    g.goc.add(khoi([['tru', '#7fbf58', [XA, -.15, 0], [9, .3, 6.4]], ['tru', '#dcc79a', [XA, -.02, .3], [6, .08, 3.6]], ['hop', '#e9dfca', [XA, -.5, 0], [60, .4, 60]]]));
    for (const [id, x, z, s] of [['cay', -3.3, -2, 1.1], ['bui', -2.4, -2.1, 1], ['cay', 3.7, -1.4, 1], ['hoa', -3.4, .4, .9], ['hoa', 3.6, .6, .9], ['da', 3, -2.2, .8]]) { const o = tao(id); o.position.set(XA + x, 0, z); o.scale.setScalar(s); g.goc.add(o); }
  }
  async function vong2(g) {
    const l = g.luot; khoa = 1; em.kieu = co.kieu = 'vui'; g.keu.thang(); g.bao('Sa bàn di sản đã đầy đủ!', 0, 'ok'); await g.cho(1.8); if (l !== g.luot) return;
    vong = 2; g.bao('<b class="ten">Vòng 2.</b>Nên hay không nên?'); canhHai(g); const bai = D.xao(TH).slice(0, 5); em.position.set(XA - 1, .02, .5); em.rotation.y = .5; em.kieu = 'dung'; veHud(g, 0, 5);
    g.khung({ tu: [XA + .4, 3, 9], nhin: [XA + .45, 1.15, 0], rong: 5.4, cao: 4.6 }); g.vungBong(XA, 0, 5); await g.cho(1.3); if (l !== g.luot) return; g.bao('');
    for (let i = 0; i < bai.length; i++) {
      const q = bai[i], v = new THREE.Group(); v.add(CANH[q.id]()); v.position.set(XA, 0, 0); g.goc.add(v); g.phong(v, .01, 1, .4); em.kieu = 'dung';
      await g.hoi({ phan: `Vòng 2. Tình huống ${i + 1} trên ${bai.length}`, cau: q.cau, dapAn: ['Nên', 'Không nên'], dung: q.nen ? 0 : 1, giuThuTu: true, cot: 2, tiep: i + 1 < bai.length ? 'Tiếp theo' : 'Xem kết quả',
        khiChon(k) { const s = k.dung ? q.dung : q.sai; document.querySelector('#kBang .ghinho').textContent = s; g.noi(s); cong(k.dung ? 10 : -3); if (k.dung) { em.kieu = 'vui'; g.bay('+10', em); g.hat([XA, 2.6, .5], { n: 26, manh: 3 }); } else { em.kieu = 'buon'; g.bay('-3', em, '#ffe3e6'); on.push(`<b>${q.cau}</b>: ${q.nen ? 'nên' : 'không nên'}`); } veHud(g, i + 1, 5); } });
      if (l !== g.luot) return; Khoi.boHan(v);
    }
    dungBan(g); em.kieu = co.kieu = 'vui'; nhin(g); await g.cho(1.2); if (l !== g.luot) return;
    const s = diem >= 140 ? 3 : diem >= 90 ? 2 : diem >= 40 ? 1 : 0;
    g.ket({ diem, sao: s, khen: ['Cố lên em nhé!', 'Em đã hoàn thành!', 'Em làm tốt lắm!', 'Em giỏi quá!'][s], chiTiet: '<br>Em hãy cùng cô vẽ <b>sơ đồ tư duy</b> bảo vệ di sản Bình Dương nhé!', onLai: on });
  }
  function chung(g) { ban = cur = null; dat = { ls: [], vh: [], tn: [] }; em = tao('hocsinhnu', { cap: '#ffc21a' }); co = tao('cogiao', { ao: '#1fa3a3' }); em.kieu = co.kieu = 'dung'; g.goc.add(em, co); }
  Khung.game({
    slug: 'game-bao-ve-di-san', ten: 'Sứ Giả Di Sản Bình Dương', lop: [3], ban2d: 'lop-3/game-bao-ve-di-san/',
    moTa: 'Bình Dương quê mình có rất nhiều di sản đẹp. Em hãy cùng cô bảo vệ nhé!',
    cachChoi: ['Vòng 1: đặt 10 di sản vào vùng Lịch sử, Văn hóa hoặc Thiên nhiên trên sa bàn', 'Kéo mô hình vào vùng đất, hoặc bấm thẳng vào vùng đất', 'Vòng 2: chọn việc nên làm và không nên làm'],
    canh: { troi: ['#cfe3ea', '#f1ead9'], suong: null, duoi: '#c9b797' },
    manCho(g) { vong = 0; chung(g); DS.forEach(d => { const o = new THREE.Group(); o.add(o.v = vua(MO_HINH[d.id](), CO)); gan(o, d.bien); g.goc.add(o); dat[d.nhom].push(o); }); dungBan(g); nhin(g); if (doc) g.khung({ tu: [0, 8, 2.9], nhin: [0, 0, -2.4], rong: 7.6 }); },
    batDau(g) {
      vong = 1; diem = i1 = 0; on = []; khoa = 1; con = D.xao(DS); chung(g); dungBan(g); nhin(g);
      const nut = KN.map(k => { const b = g.nut(NHOM[k].ten, () => chon(g, k)); b.classList.add(k); return b; }); g.nutNhom = nut; moi(g);
    },
    phim(g, p) { const k = KN.find(k => NHOM[k].phim === p); if (k) chon(g, k); },
    capNhat(g, dt) {
      if (vong < 2 && doc !== innerHeight > innerWidth) { dungBan(g); nhin(g); }
      em.dien(em.kieu, g.t); co.dien(co.kieu, g.t); if (cur && !cur.dangKeo && !khoa) cur.v.rotation.y = Math.sin(g.t * .9) * .5;
      if (g.nutNhom) g.nutNhom.forEach(b => { b.style.display = vong === 1 && doc ? '' : 'none'; });
    }
  });
  window.__game = { get cur() { return cur; }, get tt() { return { diem, i1, vong, khoa }; }, chon: k => chon(Thu.g, k), TH, oNhom, get dat() { return dat; } };
})();
