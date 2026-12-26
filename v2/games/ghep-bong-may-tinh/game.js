(function () {
  'use strict';
  const { khoi, tao, vua, chu } = Khoi, T = THREE, D = Khung.D, { doc, vuaKhung, khiDoiCo, chieu } = Chung, PI = Math.PI;
  const nam = o => { const g = new T.Group(); o.rotation.x = PI / 2; g.add(o); return g; };        // vật nằm trên bàn: dựng đứng cho em nhìn thấy mặt
  const nghieng = (o, x, y = 0) => { const g = new T.Group(); o.rotation.set(x, y, 0); g.add(o); return g; };
  const day = (ds, m, r) => ds.slice(1).flatMap((b, i) => { const a = ds[i], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [['tru', m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], [r, l, r], [0, 0, Math.atan2(-x, y)]], ['cau', m, [b[0], b[1], 0], [r, r, r]]]; });
  const cong = Array.from({ length: 23 }, (_, i) => { const t = i / 22; return [-.34 + .72 * t + Math.sin(t * PI * 2) * .2, 1.02 - .62 * t + Math.sin(t * PI * 3) * .13]; });
  /* 10 đồ vật của bản 2D */
  const VAT = [
    { ten: 'Laptop', f: () => nghieng(tao('laptop'), .55), co: 1.3 }, { ten: 'Máy tính bảng', f: () => tao('tablet'), co: 1.25 }, { ten: 'Màn hình', f: () => tao('manhinh'), co: 1.35 },
    { ten: 'Bàn phím', f: () => nam(tao('banphim')), co: 1.45 }, { ten: 'Chuột', f: () => nam(tao('chuot')), co: 1.1 }, { ten: 'Thân máy', f: () => nghieng(tao('thungmay'), .1, .5), co: 1.3 }, { ten: 'Loa', f: () => tao('loa'), co: 1.2 },
    { ten: 'Dây điện', co: 1.3, f: () => khoi([...day(cong, '#3a4560', .09), ['hop', '#ffc21a', [.38, .24, 0], [.34, .3, .24]], ['hop', '#d99a00', [.38, .41, 0], [.18, .08, .18]], ...[-1, 1].map(s => ['hop', '#aab3c8', [.38 + s * .09, .03, 0], [.05, .16, .07]])]) },
    { ten: 'Ổ cắm điện', co: 1.25, f: () => khoi([['hop', '#dfe5f0', [0, .5, 0], [.8, 1, .14]], ['hop', '#ffffff', [0, .5, .07], [.7, .9, .06]], ['tru', '#c9d3e4', [0, .63, .1], [.5, .06, .5], [PI / 2, 0, 0]], ['tru', '#ffffff', [0, .63, .12], [.43, .06, .43], [PI / 2, 0, 0]], ...[-1, 1].map(s => ['hop', '#33405c', [s * .1, .63, .15], [.055, .14, .02]]), ['hop', '#c9d3e4', [0, .22, .1], [.36, .2, .05]], ['hop', '#36c26e', [-.08, .22, .13], [.16, .14, .05]]]) },
    { ten: 'Tai nghe', f: () => tao('tainghe'), co: 1.25 }
  ];
  const KHEN = ['Giỏi quá!', 'Đúng rồi!', 'Chính xác!', 'Tuyệt vời!', 'Hoan hô!'], O = 1.75;
  let vong, ri, diem, sai, daGhep, mieng, bongs, khoa, thoat = 0, robot, denBan;
  const cho = i => doc() ? (i < 3 ? [(i - 1) * O, 0] : [(i - 3.5) * O, 1]) : [(i - 2) * O, 0];
  const yBang = () => doc() ? 6.3 : 3.85, yBan = () => doc() ? 2.2 : 1.05, HK = 2.1;
  const choBong = i => { const [x, r] = cho(i); return [x, yBang() - r * 1.95, .02]; };
  const choVat = i => { const [x, r] = cho(i); return [x, yBan() - r * HK, .85]; };
  function vatThe(v) { const o = v.f(), b = new T.Box3().setFromObject(o), s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), t = new T.Group(), k = v.co * (doc() ? 1 : 1.12) / Math.max(s.x, s.y); o.position.sub(c); t.add(o); t.scale.setScalar(k); const w = new T.Group(); w.add(t); w.userData.cao = s.y * k; return w; }
  function phong(g) {
    const d = doc(), w = d ? 5.6 : 9.3, y1 = yBang() + 1.15, y0 = d ? 3.35 : 2.45, h = y1 - y0, cy = (y1 + y0) / 2, lo = [], R = g.goc;
    R.add(khoi([['hop', '#3e6f7d', [0, 5, -.55], [40, 20, .3]], ['hop', '#345f6c', [0, -1.2, -.35], [40, 3.4, .2]],
      ['hop', '#b06a34', [0, cy, -.28], [w + .34, h + .34, .2]], ['hop', '#f2d3a0', [0, cy, -.2], [w, h, .2]]]));
    for (let x = -w / 2 + .25; x < w / 2 - .1; x += .35) for (let y = y0 + .22; y < y1 - .1; y += .35) lo.push([x, y, -.1]);
    R.add(Khoi.rai([['tru', '#d3ac73', [0, 0, 0], [.07, .02, .07], [PI / 2, 0, 0]]], lo));
    const ds = []; for (let r = 0; r < (d ? 2 : 1); r++) { const y = yBan() - .78 - r * HK; ds.push(['hop', '#c98247', [0, y - .1, .55], [w + 1, .2, 1.5]], ['hop', '#a7652f', [0, y - .26, 1.2], [w + 1, .16, .14]]); }
    if (!d) for (const s of [-1, 1]) ds.push(['hop', '#a7652f', [s * 4.6, -1.4, .8], [.3, 2.6, 1.2]]);
    R.add(khoi(ds));
    for (const s of [-1, 1]) { const o = khoi([['hop', '#2f3550', [0, .6, 0], [.06, 1.2, .06]], ['non', '#ffc21a', [0, 0, 0], [.9, .5, .9]], ['cau', '#fff4c0!', [0, -.2, 0], [.36, .3, .36]]]); o.position.set(s * w * .3, y1 + .75, .7); R.add(o); }
    if (!d) { robot = tao('robot'); robot.position.set(5.75, .15, .5); robot.scale.setScalar(1.25); robot.rotation.y = -.45; robot.kieu = 'dung'; R.add(robot); R.add(khoi([['hop', '#c98247', [5.9, .05, .5], [1.7, .2, 1.6]]])); } else robot = null;
  }
  function khungHinh(g, muot) { const d = doc(), w = d ? 2.72 : 4.75; vuaKhung(g, [[-w, yBang() + 1.1, 0], [w, yBang() + 1.1, 0], [-w, yBan() - .8 - (d ? HK : 0), 1.4], [w + (d ? 0 : 1.6), yBan() - .8 - (d ? HK : 0), 1.4]], [0, .12, 1], { tren: 114, duoi: 14 }, muot); g.vungBong(0, 2, 7.5); }
  const VL_BONG = new T.MeshBasicMaterial({ vertexColors: true }), VL_NHAY = new T.MeshBasicMaterial({ color: '#ff9f1c' });
  /** Bóng của vật: ép mỏng, phủ màu tối, chỉ còn hằn mờ chi tiết bên trong. */
  function toi(o) { const c0 = new T.Color('#4b3b63'); o.traverse(c => { if (!c.isMesh) return; const g = c.geometry.clone(), a = g.attributes.color, q = new T.Color(); for (let i = 0; i < a.count; i++) { q.fromBufferAttribute(a, i); a.setXYZ(i, ...c0.clone().lerp(q, .13).toArray()); } c.geometry = g; c.material = VL_BONG; c.castShadow = c.receiveShadow = false; }); o.scale.z = .04; return o; }
  const veHud = g => g.hud({ diem, buoc: [daGhep, VAT.length] });
  function bangTen(v, p) { const t = chu(v.ten, .27, { nen: '#ffffff', mau: '#3d2c9e', le: .3 }); t.position.set(p[0], p[1] - .93, .06); return t; }

  function moVong(g, giu) {
    [...g.goc.children].forEach(Khoi.boHan); if (mieng) mieng.forEach(m => m.k && m.k.bo()); phong(g); khoa = false;
    const v = vong[ri]; if (!giu) { bongs = D.xao(v).map((v, i) => ({ v, i, day: false })); mieng = D.xao(v).map((v, i) => ({ v, i, xong: false, sai: 0 })); }
    bongs.forEach(b => { const p = choBong(b.i); b.o = toi(vatThe(b.v)); b.o.position.set(...p); g.goc.add(b.o, bangTen(b.v, p)); });
    mieng.forEach(m => { m.o = vatThe(m.v); g.goc.add(m.o); const b = bongs.find(b => b.v === m.v), p = m.xong ? [b.o.position.x, b.o.position.y, .25] : choVat(m.i); m.o.position.set(...p); if (m.xong) { b.o.visible = false; return; }
      m.k = Chung.keo(g, m.o, { mat: 'dung', nang: .5, khiNhac() { g.noi(m.v.ten); }, khiTha() { tha(g, m); } }); if (!giu) g.phong(m.o, .01, 1, .35); });
    khungHinh(g); veHud(g); g.bao('Kéo đồ vật vào đúng bóng của nó');
  }
  /** Bóng nằm dưới vật (nhìn từ máy quay), vùng hút rộng. */
  function bongDuoi(g, m) { const p = chieu(g, m.o.position, .02); let r = null, d = .98; for (const b of bongs) { if (b.day) continue; const k = Math.max(Math.abs(p.x - b.o.position.x), Math.abs(p.y - b.o.position.y)); if (k < d) { d = k; r = b; } } return r; }
  function tha(g, m) {
    if (khoa || m.xong) return; const b = bongDuoi(g, m); if (!b) { m.o.userData.ve(); return; }
    if (b.v !== m.v) { sai++; m.sai++; g.keu.sai(); g.bao('Chưa khớp, em thử bóng khác nhé', 1.8, 'ko'); m.o.userData.ve(); if (m.sai >= 2) nhay(g, bongs.find(x => x.v === m.v)); return; }
    m.xong = b.day = true; m.k.bo(); diem += 10; daGhep++; veHud(g); const p = b.o.position; g.den(m.o, [p.x, p.y, .25], .15); b.o.visible = false; g.keu.dung(); g.bay('+10', m.o); g.hat([p.x, p.y, .6], { n: 18, manh: 2.6 }); vui();
    const l = g.luot, n = g.noi(D.chon(KHEN) + ' Đây là ' + m.v.ten); g.bao(m.v.ten, 1.8, 'ok'); if (mieng.every(x => x.xong)) hetVong(g, l, n);
  }
  const vui = () => { if (robot) { robot.kieu = 'vui'; thoat = 1.4; } };
  const doiVL = (b, m) => b.o.traverse(c => { if (c.isMesh) c.material = m; });
  async function nhay(g, b) { for (let i = 0; i < 4; i++) { doiVL(b, i % 2 ? VL_BONG : VL_NHAY); await g.cho(.3); } doiVL(b, VL_BONG); }
  function goiY(g) { const m = mieng.find(m => !m.xong); if (!m || khoa) return; g.lac(m.o); nhay(g, bongs.find(b => b.v === m.v)); g.noi(m.v.ten + ' ở đây nè'); sai++; }
  async function hetVong(g, l, n) {
    khoa = true; g.luuVan({ vong: vong.map(v => v.map(x => VAT.indexOf(x))), ri: ri + 1, diem, sai }); await g.cho(1.1); await n; if (l !== g.luot) return; g.keu.thang(); g.hat([0, yBang(), 1], { n: 60, manh: 5 }); await g.cho(1); if (l !== g.luot) return;
    ri++; if (ri >= vong.length) return ket(g); moVong(g);
  }
  const ket = g => g.ket({ diem, sao: sai <= 2 ? 3 : sai <= 6 ? 2 : 1, khen: 'Hoàn thành! Em giỏi lắm!', chiTiet: `Em đã treo đủ ${VAT.length} đồ vật lên bảng.` });
  Khung.game({
    slug: 'ghep-bong-may-tinh', ten: 'Ghép Bóng Máy Tính', lop: [1], ban2d: 'lop-1/ghep-bong-may-tinh/', coVanDo: true, nutChoi: 'Bắt đầu ghép',
    moTa: 'Treo từng đồ vật lên đúng cái bóng của nó.', cachChoi: ['Nhìn hình đồ vật ở trên kệ', 'Kéo lên cái bóng giống nó', 'Nghe đọc tên đồ vật'],
    canh: { troi: ['#3e6f7d', '#3e6f7d'], suong: null, duoi: '#b98f6a', sangNen: 1.75, nang: 2 },
    manCho(g) { khiDoiCo(null); mieng = null; phong(g); if (robot) robot.visible = false; VAT.slice(0, 5).forEach((v, i) => { const p = choBong(i), o = vatThe(v), b = toi(vatThe(VAT[i + 5])), q = choVat(i), e = vatThe(VAT[i + 5]); if (i % 2) { o.position.set(p[0], p[1], .25); g.goc.add(o, bangTen(v, p)); } else { b.position.set(...p); g.goc.add(b, bangTen(VAT[i + 5], p)); e.position.set(...q); g.goc.add(e); } });
      g.khung({ tu: [0, doc() ? 5.4 : 3.6, 12], nhin: [0, doc() ? 4.7 : 2.4, 0], rong: doc() ? 6.2 : 9.6, cao: 6 }); g.vungBong(0, 2, 7.5); },
    batDau(g, vd) { mieng = null; if (vd) { vong = vd.vong.map(v => v.map(i => VAT[i])); ri = vd.ri; diem = vd.diem; sai = vd.sai; } else { const a = D.xao(VAT); vong = [a.slice(0, 5), a.slice(5)]; ri = diem = sai = 0; } daGhep = diem / 10;
      if (ri >= vong.length) return ket(g); g.nut('Gợi ý', () => goiY(g), 'phai'); moVong(g); g.noi('Kéo từng đồ vật vào đúng cái bóng của nó nhé!');
      let d = doc(); khiDoiCo(() => { if (!g.dangChoi) return; if (d !== doc()) { d = doc(); moVong(g, true); if (mieng.every(m => m.xong)) khoa = true; } else khungHinh(g); }); },
    capNhat(g, dt) { if (!robot) return; if (thoat > 0 && (thoat -= dt) <= 0) robot.kieu = 'dung'; robot.dien(robot.kieu || 'dung', g.t); }
  });
  window.__game = { get mieng() { return mieng; }, get bongs() { return bongs; }, get diem() { return diem; }, get sai() { return sai; }, dich: (g, m, b) => { b = b || bongs.find(b => b.v === m.v); return g.manHinh(b.o.position); },
    giai(g) { mieng.filter(m => !m.xong).forEach(m => { m.o.position.copy(bongs.find(b => b.v === m.v).o.position); m.o.position.z = .3; tha(g, m); }); } };
})();
