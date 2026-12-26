(function () {
  'use strict';
  const { khoi, tao, vua, nhuom, bien } = Khoi, D = Khung.D;
  /* 11 thiết bị của bản 2D (lop-3/tim-thiet-bi): [id, tên hiện, tên đọc, hình 3D, nghiêng về phía em] */
  const DS = [['manhinh', 'màn hình', 'cái màn hình'], ['banphim', 'bàn phím', 'bàn phím', 0, 1.05], ['chuot', 'con chuột', 'con chuột', 0, .75], ['cpu', 'CPU', 'thùng máy', 'thungmay'], ['loa', 'cái loa', 'cái loa'], ['odien', 'ổ điện', 'ổ điện'],
    ['tainghe', 'tai nghe', 'tai nghe'], ['micro', 'micro', 'cái micro'], ['camera', 'camera', 'cái camera', 'webcam'], ['usb', 'USB', 'cái u ét bê', 0, 1.05], ['mayin', 'máy in', 'máy in']].map(([id, ten, doc, hinh, ngh]) => ({ id, ten, doc, hinh: hinh || id, ngh: ngh || 0 }));
  const KHEN = ['Giỏi quá!', 'Chính xác!', 'Đúng rồi!', 'Tuyệt vời!', 'Hay lắm!'], TOI = '#2a2452';
  const oDien = () => khoi([['hop', '#f7f8ff', [0, .5, 0], [.86, 1, .16]], ['hop', '#c5cbe0', [0, .5, .07], [.72, .86, .06]], ...[.72, .3].flatMap(y => [['tru', '#f7f8ff', [0, y, .1], [.36, .05, .36], [Math.PI / 2, 0, 0]], ...[-.08, .08].map(x => ['tru', '#23263c', [x, y, .12], [.07, .04, .07], [Math.PI / 2, 0, 0]])])]);
  function thietBi(d, co) { const o = d.id === 'odien' ? oDien() : tao(d.hinh); o.rotation.set(d.ngh, d.ngh ? 0 : -.28, 0); return vua(o, co); }

  /* ---------- căn phòng ---------- */
  const PHONG = [
    { ten: 'Phòng học', tuong: '#cfe0fb', chan: '#7f9bd6', san: '#c08d5b', tham: '#f0b84a', mon: ['ban', 'sach', 'tu', 'ban'] },
    { ten: 'Phòng khách', tuong: '#ffe2b8', chan: '#e09a5a', san: '#9c6b45', tham: '#d9534f', mon: ['sofa', 'tu', 'sach', 'sofa'] },
    { ten: 'Phòng ngủ', tuong: '#e6d5fb', chan: '#a884dd', san: '#b9875d', tham: '#6fb7e8', mon: ['tu', 'giuong', 'giuong', 'sach'] },
    { ten: 'Phòng bếp', tuong: '#c9efdc', chan: '#5fb591', san: '#d8c6ab', tham: '#ff9d6e', mon: ['bep', 'bep', 'tu', 'ban'] },
    { ten: 'Thư viện', tuong: '#ffd6d2', chan: '#d67d78', san: '#8f6243', tham: '#5fa978', mon: ['sach', 'ban', 'sach', 'tu'] }
  ];
  const chan4 = (m, w, h, s) => [-1, 1].flatMap(a => [-1, 1].map(b => ['hop', m, [a * (w / 2 - .1), h / 2, b * (s / 2 - .1)], [.12, h, .12]]));
  const MON = {                                              // [độ cao mặt để đồ, khối], rộng 1,9 m, sâu 1 m
    ban: [1.1, [['hop', '#d9a066', [0, 1.04, 0], [1.9, .12, 1.05]], ...chan4('#a86f3c', 1.8, .98, .95), ['hop', '#c48a52', [.5, .74, 0], [.7, .46, .9]], ['hop', '#8c5a34', [.5, .74, .46], [.3, .06, .04]]]],
    tu: [1.15, [['hop', '#f4f1ff', [0, .56, 0], [1.9, 1.06, 1]], ['hop', '#b8a2e6', [0, 1.11, 0], [1.98, .08, 1.06]], ...[-.46, .46].flatMap(x => [['hop', '#dcd2f7', [x, .56, .5], [.84, .88, .05]], ['cau', '#7a5fc0', [x * .3, .6, .55], [.1, .1, .1]]])]],
    sach: [1.2, [['hop', '#a86f3c', [0, .58, -.42], [1.9, 1.16, .08]], ...[-.91, .91].map(x => ['hop', '#8c5a34', [x, .6, 0], [.08, 1.2, .9]]), ...[.04, .62, 1.16].map(y => ['hop', '#a86f3c', [0, y, 0], [1.9, .08, .92]]), ...[0, 1].flatMap(j => Array.from({ length: 11 }, (_, i) => ['hop', ['#e8354a', '#3f7dff', '#ffc21a', '#2fb562', '#a45cff', '#ff8a3c'][(i * 5 + j * 2) % 6], [-.78 + i * .155, .3 + j * .57, .1], [.12, .4 + (i * 7 + j) % 3 * .04, .6]]))]],
    sofa: [.78, [['hop', '#3a9c74', [0, .9, -.4], [1.94, 1.1, .3]], ['hop', '#4cb98b', [0, .56, .08], [1.6, .44, .9]], ...[-.86, .86].map(x => ['hop', '#2b7f5d', [x, .6, .06], [.26, .8, 1]]), ...chan4('#5f3827', 1.8, .3, .9)]],
    giuong: [.8, [['hop', '#a86f3c', [0, .7, -.48], [1.94, 1.4, .1]], ['hop', '#8c5a34', [0, .3, .05], [1.9, .3, 1.05]], ['hop', '#ffffff', [0, .56, .05], [1.84, .26, 1]], ['hop', '#6fa8ff', [0, .71, .1], [1.88, .16, .96]], ['hop', '#ffffff', [0, .84, -.34], [1, .16, .28]]]],
    bep: [1.18, [['hop', '#ffffff', [0, .56, 0], [1.9, 1.08, 1]], ['hop', '#4a5170', [0, 1.13, 0], [1.96, .1, 1.08]], ...[-.46, .46].flatMap(x => [['hop', '#ff9d6e', [x, .5, .5], [.84, .8, .05]], ['hop', '#b85a2e', [x, .82, .54], [.36, .05, .05]]])]]
  };
  const KE = m => [['hop', m, [0, -.05, .05], [1.55, .1, .8]], ...[-.55, .55].map(x => ['hop', '#6a5a4a', [x, -.2, -.2], [.08, .24, .3]])];
  const cuaSo = () => khoi([['hop', '#ffffff', [0, .52, -.3], [1.5, 1.2, .1]], ['hop', '#9fdcff!', [0, .52, -.25], [1.32, 1.02, .04]], ['hop', '#7ccf6a!', [0, .16, -.235], [1.32, .3, .04]], ['hop', '#fff0a0!', [.38, .78, -.235], [.22, .22, .04]], ['hop', '#ffffff', [0, .52, -.2], [.07, 1.05, .05]], ['hop', '#ffffff', [0, .52, -.2], [1.34, .07, .05]]]);
  const tranh = () => khoi([['hop', '#8c5a34', [0, .5, -.3], [1.1, .9, .08]], ['hop', '#fff7e2', [0, .5, -.26], [.96, .76, .04]], ['cau', '#ff8a3c', [-.2, .6, -.24], [.28, .28, .04]], ['hop', '#58c46f', [0, .24, -.24], [.94, .2, .04]], ['hop', '#6fa8ff', [.2, .44, -.24], [.3, .24, .04]]]);
  const chau = () => khoi([['tru', '#e0703c', [0, .18, 0], [.44, .36, .44]], ['tru', '#5f3827', [0, .37, 0], [.38, .02, .38]], ...[0, 1, 2, 3, 4].map(i => ['hop', ['#3fa757', '#58c46f', '#2e8a48'][i % 3], [Math.sin(i * 1.26) * .15, .66, Math.cos(i * 1.26) * .15], [.12, .62, .05], [Math.cos(i * 1.26) * .4, 0, -Math.sin(i * 1.26) * .4]])]);
  const sachChong = () => khoi([['hop', '#e8354a', [0, .09, 0], [.7, .16, .5]], ['hop', '#ffc21a', [.04, .25, 0], [.62, .14, .46], [0, .2, 0]], ['hop', '#3f7dff', [-.03, .39, 0], [.56, .13, .42], [0, -.15, 0]]]);
  const bongDa = () => khoi([['cau', '#ff5a6e', [0, .32, 0], [.64, .64, .64]], ['vong', '#ffffff', [0, .32, 0], [.68, .16, .68], [.4, 0, .3]]]);
  const TRANG_TRI = { tuong: [cuaSo, tranh, cuaSo, tranh], mat: [chau, sachChong, chau], san: [bongDa, () => vua(tao('tho'), .95), () => vua(tao('hopqua'), .7), () => vua(tao('ghe'), .95), () => vua(tao('cap'), .85)] };

  let doc, W, H, phongs, thu, cur, diem, dung, sai, gio, i, khoaBam, nhacLai, bo, nutEl;
  const RONG = () => W + 1.4;
  function xepPhong(g, so, ds) {                             // dựng một phòng, trả về các vật thiết bị
    const p = PHONG[thu[so % PHONG.length]], G = new THREE.Group(), cot = doc ? 3 : 4, b = doc ? 1.82 : 2.16, X = c => (c - (cot - 1) / 2) * b, ZT = -1.55;
    G.position.x = so * RONG(); g.goc.add(G);
    G.add(khoi([['hop', p.san, [0, -.15, .3], [W, .3, 5]], ['hop', p.tuong, [0, H / 2, -2.25], [W, H, .24]], ...[-1, 1].map(s => ['hop', p.tuong, [s * (W / 2 + .1), H / 2, .3], [.24, H, 5.1]]), ['hop', p.chan, [0, .2, -2.1], [W, .4, .08]], ...[-1, 1].map(s => ['hop', p.chan, [s * (W / 2 - .04), .2, .3], [.06, .4, 5]]), ['hop', p.chan, [0, H - .1, -2.1], [W, .16, .1]], ['tru', p.tham, [0, .012, 1.35], [W * .84, .03, 2.1]], ['tru', '#fff4dc', [0, .02, 1.35], [W * .74, .03, 1.75]]]));
    const cho = [];                                          // chỗ có thể để đồ
    for (let c = 0; c < cot; c++) {
      const [cao, ks] = MON[p.mon[c]], m = khoi(ks); m.position.set(X(c), 0, ZT); m.scale.x = b / 2.16; G.add(m);
      cho.push({ k: 'mat', x: X(c), y: cao, z: ZT + .18 });
      (doc ? [2.65, 4.2, 5.75] : [2.75]).forEach((y, r) => cho.push({ k: 'tuong', x: X(c), y: y + ((c + r + so) % 2 ? .22 : -.04), z: -1.72, mau: p.chan }));
      cho.push({ k: 'san', x: X(c), y: 0, z: 1.15 + (c % 2 ? .45 : 0) });
    }
    const xao = D.xao(cho), vat = ds.map((d, n) => {
      const s = xao[n], o = thietBi(d, 1.12), v = new THREE.Group(); v.add(o); v.d = d; v.x0 = s.x; v.y0 = s.y; v.position.set(s.x, s.y, s.z); G.add(v);
      if (s.k === 'tuong') { const k = khoi(KE(s.mau)); k.position.set(s.x, s.y, s.z); G.add(k); }
      nhuom(o, TOI); v.o = o; return v;
    });
    const dem = { tuong: so, mat: so, san: so };
    xao.slice(ds.length).forEach(s => { if (s.k === 'san' && dem.san - so > 1) return; const a = TRANG_TRI[s.k], o = a[dem[s.k]++ % a.length](); o.position.set(s.x, s.y, s.z); G.add(o); });
    return { G, vat, ten: p.ten };
  }
  /* Đặt máy quay để khung w x h (đáy tại y0) nằm gọn dưới dòng yêu cầu và trên hàng nút */
  function ngam(g, x, w, h, muot) {
    const A = innerWidth, B = innerHeight, tren = doc ? 165 : 128, duoi = 66, cao = Math.max(h * B / (B - tren - duoi), w * B / A), y = h / 2 + (tren - duoi) / 2 / B * cao + (doc ? 0 : .12);
    const z = doc ? 0 : -.6; g.khung({ tu: [x, y + .75, z + 2.4], nhin: [x, y - (doc ? 0 : .5), z], rong: w, cao, muot }); g.vungBong(x, 0, doc ? 6 : 6.5);
  }
  const veHud = g => { const k = g.cheDo; g.hud({ diem, buoc: k === 'muoi' ? [Math.min(i + 1, 10), 10] : null, gio: k === 'gio' ? gio : null, muc: k === 'muoi' ? {} : k === 'vohan' ? { 'Phòng': i + 1 } : { 'Tìm đúng': dung } }); };
  const yeuCau = g => { nhacLai = 0; g.bao(`Hãy tìm: <b style="color:#ffe066">${cur.dich.ten}</b>`); };
  const nhac = (g, s, giay, loai) => { g.bao(s, 0, loai); nhacLai = g.t + giay; };
  const docYC = g => g.noi('Hãy tìm ' + cur.dich.doc);

  function vaoPhong(g) {
    const n = D.nguyen(5, 7), ds = D.xao(DS).slice(0, n); let dich; do { dich = D.chon(ds); } while (cur && dich.id === cur.dich.id && ds.length > 1);
    if (phongs.length > 1) Khoi.boHan(phongs.shift().G);
    cur = xepPhong(g, i, ds); cur.dich = dich; cur.sai = 0; cur.goi = null; phongs.push(cur); bo.forEach(b => b.bo()); bo = cur.vat.map(v => g.cham(v, () => chon(g, v)));
    ngam(g, i * RONG(), doc ? W : W * .8, doc ? H : 5.45, i ? .75 : 0); veHud(g); yeuCau(g); docYC(g); khoaBam = false;
  }
  async function chon(g, v) {
    if (khoaBam) return; const l = g.luot;
    if (v.d.id !== cur.dich.id) {
      diem = Math.max(0, diem - 5); sai++; cur.sai++; veHud(g); g.keu.sai(); v.position.x = v.x0; g.lac(v);
      nhac(g, 'Chưa đúng, em thử lại nhé!', 1.3, 'ko'); if (cur.sai >= 2 && !cur.goi) { cur.goi = cur.vat.find(x => x.d.id === cur.dich.id); nhuom(cur.goi.o, null); const h = khoi([['vong', '#ffd21a!', [0, .56, -.12], [1.55, .09, 1.55], [Math.PI / 2, 0, 0]]]); cur.goi.add(h); }
      return;
    }
    khoaBam = true; cur.goi = null; diem += 10; dung++; veHud(g); nhuom(v.o, null); g.keu.dung(); g.noi(D.chon(KHEN)); nhac(g, 'Đúng rồi! Đây là ' + cur.dich.ten, 9, 'ok');
    const p = v.getWorldPosition(new THREE.Vector3()); g.bay('+10', v); g.hat(p.clone().setY(p.y + .7), { n: 26, manh: 3, to: .11 });
    await g.chay(.85, t => { v.position.y = v.y0 + Math.sin(Math.min(1, t * 1.4) * Math.PI) * .5; v.position.z += .012; v.scale.setScalar(1 + Math.sin(t * Math.PI) * .28); v.rotation.y = t * Math.PI * 2; }, 'deu');
    if (l !== g.luot || !g.dangChoi) return; i++;
    if (g.cheDo === 'muoi' && i >= 10) { i = 9; return het(g); }
    vaoPhong(g);
  }
  function het(g) {
    const k = g.cheDo; let sao, ct;
    if (k === 'muoi') { sao = diem >= 90 ? 3 : diem >= 60 ? 2 : 1; ct = `Em đã tìm xong 10 phòng, chọn nhầm ${sai} lần.`; }
    else { sao = dung >= 12 ? 3 : dung >= 6 ? 2 : dung ? 1 : 0; ct = `${k === 'gio' ? 'Hết giờ! ' : ''}Em tìm đúng ${dung} thiết bị, chọn nhầm ${sai} lần.`; }
    g.ket({ diem, sao, khen: sao ? 'Em thật giỏi!' : 'Em thử lại lần nữa nhé!', chiTiet: ct });
  }
  function datLai() { doc = innerWidth < innerHeight; W = doc ? 5.7 : 8.9; H = doc ? 7.2 : 4.3; phongs = []; bo = []; cur = null; i = 0; diem = dung = sai = 0; gio = 60; nhacLai = 0; khoaBam = false; }
  Khung.game({
    slug: 'tim-thiet-bi', ten: 'Tìm Thiết Bị Trong Phòng', lop: [3], ban2d: 'lop-3/tim-thiet-bi/', nutChoi: 'Vào phòng',
    moTa: 'Các thiết bị đang nấp trong bóng tối. Em nhìn hình dáng và tìm đúng thiết bị được gọi tên.',
    cachChoi: ['Bấm vào thiết bị cần tìm, đúng thì được 10 điểm', 'Bấm nhầm bị trừ 5 điểm', 'Nhầm 2 lần, thiết bị đúng sẽ sáng lên'],
    cheDo: [{ id: 'muoi', ten: '10 phòng' }, { id: 'vohan', ten: 'Vô hạn' }, { id: 'gio', ten: '60 giây' }],
    canh: { troi: ['#2b2458', '#5a4a9c'], suong: null, duoi: '#b3a6cf', sangNen: 1.8, nang: 1.9 },
    manCho(g) { datLai(); thu = [0, 1, 2, 3, 4]; const p = xepPhong(g, 0, ['manhinh', 'tainghe', 'mayin', 'loa', 'camera', 'micro'].map(id => DS.find(d => d.id === id))); p.vat.forEach((v, k) => { if (k % 2) nhuom(v.o, null); }); ngam(g, 0, W, H); },
    batDau(g) { datLai(); thu = D.xao([0, 1, 2, 3, 4]); vaoPhong(g); g.nut('Nghe lại', () => { if (!khoaBam) { yeuCau(g); docYC(g); } }, 'trai'); if (g.cheDo === 'vohan') g.nut('Kết thúc', () => g.dangChoi && het(g), 'phai'); },
    capNhat(g, dt) {
      if (!g.dangChoi || !cur) return; if (nhacLai && g.t > nhacLai && !khoaBam) yeuCau(g);
      if (cur.goi) { const s = 1 + Math.abs(Math.sin(g.t * 5)) * .22; cur.goi.scale.setScalar(s); }
      if (g.cheDo === 'gio') { gio -= dt; veHud(g); if (gio <= 0) { gio = 0; het(g); } }
    }
  });
  window.__game = { get cur() { return cur; }, get dich() { return cur.vat.find(v => v.d.id === cur.dich.id); }, get sai() { return cur.vat.filter(v => v.d.id !== cur.dich.id); }, get so() { return { diem, dung, sai, i, gio }; } };
})();
