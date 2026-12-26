(function () {
  'use strict';
  const { khoi, tao, vua, chu } = Khoi, D = Khung.D, PI = Math.PI;
  /* 8 bộ phận chép từ lop-2/game-may-tinh. sinhDoi: hai bộ phận cùng phát âm thanh, không ra chung trong câu hỏi công dụng */
  const BP = [
    { id: 'manhinh', ten: 'Màn hình', dung: 'Cho em nhìn thấy hình ảnh và chữ.', q: 'giúp em nhìn thấy hình ảnh và chữ' },
    { id: 'thanmay', ten: 'Thân máy', dung: 'Là bộ não giúp máy tính hoạt động.', q: 'là bộ não của máy tính', hinh: 'thungmay' },
    { id: 'banphim', ten: 'Bàn phím', dung: 'Dùng để gõ chữ và số.', q: 'dùng để gõ chữ và số', ngh: .75 },
    { id: 'chuot', ten: 'Chuột', dung: 'Dùng để di chuyển và nhấp chọn.', q: 'dùng để di chuyển con trỏ và nhấp chọn', ngh: .5 },
    { id: 'loa', ten: 'Loa', dung: 'Dùng để phát ra âm thanh cho cả lớp cùng nghe.', q: 'phát ra âm thanh to cho cả lớp cùng nghe', sinhDoi: 'tainghe' },
    { id: 'tainghe', ten: 'Tai nghe', dung: 'Đeo vào tai để nghe âm thanh.', q: 'đeo vào tai để nghe âm thanh', sinhDoi: 'loa' },
    { id: 'laptop', ten: 'Máy tính xách tay', gon: 'Laptop', dung: 'Là máy tính nhỏ gọn, mang đi được.', q: 'là máy tính nhỏ gọn, mang đi được' },
    { id: 'mayin', ten: 'Máy in', dung: 'Dùng để in bài ra giấy.', q: 'dùng để in bài ra giấy' }
  ];
  const KHEN = ['Giỏi quá!', 'Chính xác!', 'Tuyệt vời!', 'Đúng rồi!', 'Xuất sắc!', 'Hoan hô!'], TONG = BP.length, MAU = ['#e8354a', '#2f8fe0', '#2fb562', '#a45cff'];
  const hinh = (p, co) => { const o = tao(p.hinh || p.id); o.rotation.set(p.ngh || 0, p.ngh ? 0 : -.22, 0); return vua(o, co); };
  let doc, cau, i, diem, sao, chuoi, dai, sai, khoaBam, vat, bo, buc, vongBuc, tamBuc, khungAnh, co, goi, nhacLai, trungBay, mayTat;

  const VT = () => doc ? [[-1.35, 2.95, -1.7], [1.35, 2.95, -1.7], [-1.35, .85, .2], [1.35, .85, .2]] : [[-3.9, 1.15, -.5], [-1.3, 1.15, -.9], [1.3, 1.15, -.9], [3.9, 1.15, -.5]];
  const BUC = () => doc ? [0, .3, 2.7] : [0, .3, 2.1], KA = k => doc ? [((k % 4) - 1.5) * 1.22, 6.75 - Math.floor(k / 4) * 1.2, -3.1] : [(k - 3.5) * 1.18, 4.35, -3.1];
  function phongTrungBay(g) {
    const R = g.goc, W = doc ? 14 : 24;
    R.add(khoi([['hop', '#f3ead9', [0, -.15, 0], [W, .3, 14]], ['hop', '#1f7f86', [0, 5, -3.5], [W, 11, .3]], ['hop', '#17636a', [0, .6, -3.32], [W, 1.2, .1]], ['hop', '#ffd36b', [0, 1.24, -3.28], [W, .08, .12]],
      ...Array.from({ length: 9 }, (_, k) => ['hop', '#e5d8bf', [(k - 4) * 2.6, .01, 0], [.05, .02, 13]]), ['hop', '#d8354a', [0, .02, .9], [doc ? 5.3 : 10.6, .03, 5.4]], ['hop', '#ffd36b', [0, .015, .9], [doc ? 5.5 : 10.8, .03, 5.6]]]));
    khungAnh = []; for (let k = 0; k < TONG; k++) { const p = KA(k), o = khoi([['hop', '#ffc94d', [0, 0, 0], [1.06, 1.02, .1]], ['hop', '#0f4a50', [0, 0, .04], [.88, .84, .06]]]); o.position.set(...p); R.add(o); khungAnh.push(o); }
    if (!doc) for (const s of [-1, 1]) { R.add(khoi(Array.from({ length: 5 }, (_, k) => ['tru', k % 2 ? '#b3203a' : '#d8354a', [s * (6.6 + k * .42), 3.4, -2.9], [.5, 7.2, .5]]))); }
    co = null; if (!doc) { co = tao('cogiao', { ao: '#ffb03a', quan: '#3d2c9e' }); co.position.set(-5.75, 0, -1.7); co.scale.setScalar(1.55); co.rotation.y = .45; co.kieu = 'dung'; R.add(co); const c = khoi([['tru', '#e0703c', [0, .3, 0], [.8, .6, .8]], ...Array.from({ length: 7 }, (_, k) => ['hop', ['#3fa757', '#58c46f', '#2e8a48'][k % 3], [Math.sin(k * .9) * .28, 1.25, Math.cos(k * .9) * .28], [.24, 1.5, .08], [Math.cos(k * .9) * .4, 0, -Math.sin(k * .9) * .4]])]); c.position.set(5.85, 0, -1.7); R.add(c); }
    const den = new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: .13, depthWrite: false, side: THREE.DoubleSide });
    VT().forEach(([x, y, z], k) => { const b = khoi([['hop', '#ffffff', [0, y / 2, 0], [1.75, y, 1.25]], ['hop', '#d9dcec', [0, y - .05, 0], [1.95, .12, 1.4]], ['hop', '#d9dcec', [0, .07, 0], [1.95, .14, 1.4]], ['hop', MAU[k], [0, y - .16, 0], [1.8, .08, 1.3]]]); b.position.set(x, 0, z); R.add(b);
      const n = new THREE.Mesh(new THREE.CylinderGeometry(.25, 1.15, 3.6, 24, 1, true), den); n.position.set(x, y + 1.85, z); n.userData.rieng = true; if (!doc) R.add(n); });
    // bục tròn: nơi thả hình và nơi giới thiệu bộ phận vừa tìm được
    tamBuc = BUC(); buc = new THREE.Group(); buc.position.set(tamBuc[0], 0, tamBuc[2]); buc.add(khoi([['tru', '#3d2c9e', [0, .1, 0], [2.5, .2, 2.5]], ['tru', '#ffc94d', [0, .22, 0], [2.3, .08, 2.3]], ['tru', '#5a45c9', [0, .27, 0], [2.1, .06, 2.1]]])); R.add(buc);
    vongBuc = khoi([['vong', '#ffe066!', [0, .34, 0], [2.3, .12, 2.3]]]); vongBuc.visible = false; buc.add(vongBuc);
  }
  function ngam(g) {
    const A = innerWidth, B = innerHeight, tren = doc ? 185 : 125, duoi = doc ? 104 : 30, a = (doc ? 16 : 12) * PI / 180, w = doc ? 5.5 : 9.9, y0 = doc ? -.85 : -.95, y1 = doc ? 7.6 : 5.1, h = y1 - y0;
    const cao = Math.max(h * B / (B - tren - duoi), w * B / A), y = (y0 + y1) / 2 + (tren - duoi) / 2 / B * cao;
    g.khung({ tu: [0, y + Math.sin(a) * 3, Math.cos(a) * 3], nhin: [0, y, 0], rong: w, cao }); g.vungBong(0, 0, doc ? 6 : 8);
  }

  const soanCau = () => D.xao(BP).map((p, k) => { const kieu = Math.random() < .5 ? 'ten' : 'dung', con = BP.filter(x => x !== p && !(kieu === 'dung' && x.id === p.sinhDoi)); return { p, kieu, keo: k % 2 === 1, chon: D.xao([p, ...D.xao(con).slice(0, 3)]) }; });
  const veHud = g => g.hud({ diem, buoc: [Math.min(i + 1, TONG), TONG], muc: doc ? {} : { Sao: sao, 'Chuỗi': chuoi >= 2 ? chuoi : null } });
  const loiHoi = c => c.kieu === 'ten' ? `Em hãy chọn: <b style="color:#ffe066">${c.p.gon || c.p.ten}</b>` : `Bộ phận nào ${c.p.q}?`;
  const docHoi = c => c.kieu === 'ten' ? 'Em hãy chọn ' + c.p.ten : 'Bộ phận nào ' + c.p.q + '?';
  const hoi = g => { nhacLai = 0; const c = cau[i]; g.bao(loiHoi(c) + (c.keo ? ' <small>Kéo hình đúng thả vào bục tròn.</small>' : '')); };
  const nhac = (g, s, giay, loai) => { g.bao(s, 0, loai); nhacLai = giay ? g.t + giay : 0; };

  function moCau(g) {
    const c = cau[i]; bo.forEach(b => b.bo()); vat.forEach(v => { Khoi.boHan(v.bang); Khoi.boHan(v); }); sai = 0; goi = null; khoaBam = false; vongBuc.visible = c.keo; if (co) co.kieu = 'dung';
    vat = c.chon.map((p, k) => { const [x, y, z] = VT()[k], v = new THREE.Group(), o = hinh(p, doc ? 1.55 : 1.7); v.add(o); v.p = p; v.o = o; v.cao = o.userData.kt.y; v.cho = new THREE.Vector3(x, y, z); v.position.copy(v.cho); g.goc.add(v);
      v.bang = chu(p.gon || p.ten, .34, { mau: '#ffffff', nen: MAU[k], bo: 30 }); v.bang.position.set(x, y - .47, z + .66); g.goc.add(v.bang); v.scale.setScalar(.001); g.chay(.35, t => v.scale.setScalar(Math.max(.001, t)), 'nay', k * .07); return v; });
    bo = vat.map(v => c.keo ? g.keo(v, { mat: 'dung', nang: .6, khiNhac() { v.dau = v.position.clone(); }, khiKeo() { vongBuc.scale.setScalar(trenBuc(g, v) ? 1.12 : 1); }, khiTha() { tha(g, v); } }) : g.cham(v, () => chon(g, v)));
    vat.forEach((v, k) => { if (!c.keo) bo.push(g.cham(v.bang, () => chon(g, v))); }); veHud(g); hoi(g);       // không tự đọc câu hỏi: để cô giáo đọc, hoặc bấm nút Nghe câu hỏi
  }
  function trenBuc(g, v) { const [x, y] = g.manHinh(v, v.cao / 2), [bx, by] = g.manHinh([tamBuc[0], .6, tamBuc[2]]), [cx] = g.manHinh([tamBuc[0] + 1.25, .6, tamBuc[2]]), r = cx - bx; return Math.hypot(x - bx, (y - by) * .8) < Math.max(r * 1.25, 50); }
  function tha(g, v) {
    vongBuc.scale.setScalar(1); if (khoaBam) return;
    if (trenBuc(g, v)) return chon(g, v); const xa = v.position.distanceTo(v.cho); v.userData.ve();
    if (xa < 1) nhac(g, 'Em giữ hình rồi kéo xuống bục tròn nhé!', 1.8);
  }
  async function chon(g, v) {
    if (khoaBam) return; const l = g.luot, c = cau[i];
    if (v.p !== c.p) {
      sai++; g.keu.sai(); if (c.keo) v.userData.ve(); else { v.position.copy(v.cho); g.lac(v); } nhac(g, 'Chưa đúng, em thử lại nhé!', 1.5, 'ko'); if (sai === 1) g.noi('Chưa đúng, em thử lại nhé!');
      if (sai >= 2 && !goi) { goi = vat.find(x => x.p === c.p); const r = khoi([['vong', '#ffe066!', [0, .06, 0], [1.9, .12, 1.9]]]); goi.add(r); goi.vong = r; } return;
    }
    khoaBam = true; goi = null; v.scale.setScalar(1); if (v.vong) Khoi.boHan(v.vong); const dau = sai === 0; if (dau) { chuoi++; dai = Math.max(dai, chuoi); sao++; } else chuoi = 0; const thuong = dau && chuoi >= 2 ? 5 : 0; diem += 10 + thuong; veHud(g); g.keu.dung(); if (co) co.kieu = 'vui';
    g.bay('+' + (10 + thuong), v); const khen = D.chon(KHEN), loi = `Đây là ${v.p.ten}. ${v.p.dung}`; nhac(g, `${khen} ${loi}${thuong ? ` <b style="color:#ffe066">Chuỗi ${chuoi}: thêm 5 điểm</b>` : ''}`, 0, 'ok'); vongBuc.visible = true;
    vat.forEach(x => { if (x !== v) g.chay(.3, t => x.scale.setScalar(Math.max(.001, 1 - t))); });
    const a = v.position.clone(), b = new THREE.Vector3(tamBuc[0], .31, tamBuc[2]), nghe = Promise.all([g.noi(khen + ' ' + loi), g.cho(Math.max(2.2, loi.length * .055))]);
    await g.chay(.5, t => { v.position.lerpVectors(a, b, t); v.position.y += Math.sin(t * PI) * .7; }); g.hat([b.x, 1.2, b.z], { n: 40, manh: 3.6, to: .11 }); g.keu.gan(); trungBay = v; await nghe; trungBay = null; if (l !== g.luot) return;
    await treo(g, v, i, .5); if (l !== g.luot) return; vat = vat.filter(x => { Khoi.boHan(x.bang); return x !== v; }); i++; if (i >= TONG) { i = TONG - 1; return het(g); } moCau(g);
  }
  function treo(g, v, k, s) { const p = KA(k), a = v.position.clone(), r = v.rotation.y % (PI * 2), cs = .78 / Math.max(v.cao, v.o.userData.kt.x), dich = t => { v.position.set(D.pha(a.x, p[0], t), D.pha(a.y, p[1] - v.cao * cs / 2, t) + Math.sin(t * PI) * .4, D.pha(a.z, p[2] + .3, t)); v.scale.setScalar(D.pha(1, cs, t)); v.rotation.y = r * (1 - t); }; if (!s) { dich(1); return; } return g.chay(s, dich).then(() => g.keu.gan()); }
  function het(g) {
    const r = sao / TONG, k = r >= .9 ? 0 : r >= .65 ? 1 : r >= .4 ? 2 : 3;
    g.ket({ diem, sao: [3, 2, 1, 0][k], khen: ['Xuất sắc! Em là chuyên gia máy tính!', 'Giỏi lắm! Em nhớ rất tốt!', 'Tốt lắm! Em cố lên nhé!', 'Cố gắng thêm nhé, em làm được mà!'][k], chiTiet: `Đúng ngay lần đầu ${sao} trên ${TONG} câu. Chuỗi đúng dài nhất: ${dai}.` });
  }
  function datLai() { doc = innerWidth < innerHeight; vat = []; bo = []; goi = null; trungBay = null; khoaBam = false; nhacLai = 0; i = diem = sao = chuoi = dai = sai = 0; }
  Khung.game({
    slug: 'game-may-tinh', ten: 'Khám Phá Máy Tính', lop: [2], ban2d: 'lop-2/game-may-tinh/', nutChoi: 'Vào phòng trưng bày',
    moTa: 'Em nghe câu hỏi, tìm đúng bộ phận máy tính trong phòng trưng bày. Có 8 câu.',
    cachChoi: ['Câu thì bấm chọn, câu thì kéo hình thả vào bục tròn', 'Đúng được 10 điểm, đúng liền nhau được thêm 5 điểm', 'Sai 2 lần, hình đúng sẽ sáng vòng vàng'],
    canh: { troi: ['#17636a', '#1f7f86'], suong: null, duoi: '#cbb79a', sangNen: 1.75, nang: 1.9 },
    manCho(g) { datLai(); phongTrungBay(g); ['manhinh', 'loa', 'laptop', 'mayin'].forEach((id, k) => { const o = hinh(BP.find(p => p.id === id), 1.6); o.position.set(...VT()[k]); g.goc.add(o); }); trungBay = hinh(BP[1], 1.5); trungBay.position.set(tamBuc[0], .31, tamBuc[2]); g.goc.add(trungBay);
      BP.forEach((p, k) => { const v = new THREE.Group(), o = hinh(p, 1.6); v.add(o); v.o = o; v.cao = o.userData.kt.y; g.goc.add(v); treo(g, v, k, 0); }); ngam(g); },
    batDau(g) { datLai(); phongTrungBay(g); cau = soanCau(); ngam(g); moCau(g); g.nut('Nghe câu hỏi', () => { if (!khoaBam) { hoi(g); g.noi(docHoi(cau[i])); } }, 'trai'); },
    capNhat(g, dt) {
      if (co) co.dien(co.kieu, g.t); if (trungBay) trungBay.rotation.y += dt * 2.2; if (goi) goi.scale.setScalar(1 + Math.abs(Math.sin(g.t * 5)) * .16);
      if (vongBuc && vongBuc.visible && !khoaBam && g.dangChoi) vongBuc.position.y = Math.abs(Math.sin(g.t * 3)) * .12; if (g.dangChoi && nhacLai && g.t > nhacLai && !khoaBam) hoi(g);
    }
  });
  window.__game = { soanCau, get cau() { return cau[i]; }, get vat() { return vat; }, get dich() { return vat.find(v => v.p === cau[i].p); }, get sai() { return vat.filter(v => v.p !== cau[i].p); }, buc: () => Thu.g.manHinh([tamBuc[0], .8, tamBuc[2]]), get so() { return { diem, sao, chuoi, dai, i, khoaBam }; } };
})();
