(function () {
  'use strict';
  const { khoi, tao, vua, chu } = Khoi, D = Khung.D;
  // Tốc độ, tỉ lệ bom và mức tăng tốc theo lớp giữ như bản 2D (đơn vị: % màn hình mỗi giây); M đổi sang mét
  const LOP = { 2: { sp: 26, bom: .16, tang: .35 }, 3: { sp: 33, bom: .24, tang: .55 }, 4: { sp: 40, bom: .32, tang: .72 } }, M = .375, XA = -62;
  const MAY = [['manhinh', 'màn hình'], ['banphim', 'bàn phím', .85], ['chuot', 'con chuột', .6], ['loa', 'cái loa'], ['tainghe', 'tai nghe'], ['micro', 'micro'], ['usb', 'USB', .7], ['thungmay', 'thùng máy']];
  let d, c, tim, sp, quang, nhat, dem, loi, gan;

  /* hành lang trường: bên trái là dãy phòng học, bên phải là lan can nhìn ra sân */
  const TUONG = '#ffdf9e', XANHLA = '#2f8f6b', KEM = '#fff6df', GACH = '#b5533c';
  function khucHanhLang(k, i) {
    const p = [['hop', TUONG, [-4.7, 2.2, 0], [1.4, 4.5, 30.1]], ['hop', GACH, [-3.98, .35, 0], [.08, .7, 30.1]], ['hop', KEM, [-4.6, 4.55, 0], [1.9, .3, 30.1]],
      ['hop', KEM, [4.05, .42, 0], [.3, .84, 30.1]], ['hop', GACH, [4.05, .9, 0], [.5, .14, 30.1]]];
    for (const z of [-7.5, 7.5]) {
      p.push(['hop', KEM, [-3.97, 1.5, z], [.1, 3.05, 2.1]], ['hop', XANHLA, [-3.93, 1.42, z], [.1, 2.8, 1.7]], ['hop', '#ffd84d', [-3.86, 1.35, z + .6], [.08, .14, .14]], ['hop', '#8fd8ff', [-3.87, 2.1, z], [.04, .8, 1.1]]);
      for (const s of [-1, 1]) p.push(['hop', KEM, [-3.97, 2, z + s * 3.7], [.1, 1.9, 2.8]], ['hop', '#8fd8ff', [-3.93, 2, z + s * 3.7], [.1, 1.6, 2.5]], ['hop', KEM, [-3.88, 2, z + s * 3.7], [.06, 1.6, .1]], ['hop', XANHLA, [-3.9, 1.02, z + s * 3.7], [.3, .1, 2.9]]);
      p.push(['hop', KEM, [4.05, 2.3, z], [.46, 4.6, .46]], ['hop', GACH, [4.05, 4.6, z], [.7, .24, .7]], ['hop', '#6a7090', [-3.55, 3.75, z + 1.3], [.95, .06, .06]]);
    }
    k.add(khoi(p));
    [['Phòng máy', '#1f6fd0'], ['Lớp ' + (2 + i % 3) + 'A', '#c02238']].forEach(([s, m], j) => { const b = chu(i % 2 && !j ? 'Thư viện' : s, .42, { nen: m, mau: '#ffffff' }); b.position.set(-3.25, 3.42, j ? 8.8 : -6.2); k.add(b); });
    const dat = (id, x, z, s, o) => { const v = tao(id, o); v.position.set(x, -.05, z); v.scale.setScalar(s); k.add(v); };
    dat('cay', 8.6, -9, 1.7); dat('cay', 10.5, 3, 2); dat('bui', 6.2, 9, 1.4); dat('hoa', 5.6, -3, 1.5, { mau: ['#ff6f9f', '#ffc21a', '#ff8a3c'][i % 3] }); dat('hoa', 6.3, -1.6, 1.3); if (i % 2) dat('codich', 13, 11, 2.6);
    if (i === 2) dat('nha', 21, 0, 2.6, { tuong: '#ffe9bd', mai: GACH });
  }
  function dung(g) {
    c = LOP[g.lop]; sp = c.sp; tim = 5; quang = nhat = dem = 0; loi = -9;
    d = DuongChay(g, { nhanVat: tao('robot', { mau: '#ff7a3c' }), dat: '#a9cf8c', duong: '#f0d3b0', vach: '#d99a6c', le: GACH, day: 0, them: khucHanhLang, cham: e => cham(g, e) }); d.toc = sp * M;
  }
  const diem = () => Math.floor(quang) + nhat * 10, veHud = g => g.hud({ diem: diem(), tim: [tim, Math.max(5, tim)] });
  function vongSan(mau) { return ['tru', mau, [0, .02, 0], [1.5, .03, 1.5]]; }
  function sinh(z = XA) {
    const r = Math.random(), pt = tim < 6 ? .05 : 0, lan = D.nguyen(0, 2), sau = .55 + d.toc * .013, o = new THREE.Group(); let e;
    if (r < pt) { const t = tao('tim'); t.scale.setScalar(1.3); o.add(t, khoi([vongSan('#ff9aa6!')])); e = { loai: 'tim', xoay: 2 }; }
    else if (r < pt + c.bom) { const bom = Math.random() < .5, t = tao(bom ? 'bom' : 'chop'); t.scale.setScalar(bom ? 1.45 : 1.35); o.add(t); e = { loai: 'xau' }; }
    else { const [id, ten, ng] = D.chon(MAY), v = vua(tao(id), 1.25), t = new THREE.Group(); if (ng) { v.rotation.x = ng; v.position.y = .3; } t.add(v); t.position.y = .22; o.add(t, khoi([vongSan('#ffffff!'), ['tru', '#35c6e8!', [0, .03, 0], [1.25, .03, 1.25]]])); e = { loai: 'may', ten, xoay: 1.6 }; }
    return d.dat(o, lan, z, Object.assign(e, { sau, rong: 1, cao: [0, 1.6] }));
  }
  function cham(g, e) {
    if (e.loai === 'may') { nhat++; g.keu.nhat(); g.hat([d.x, 1.2, 0], { n: 6, mau: ['#35c6e8', '#ffffff'], manh: 2.5 }); g.bay('+10', d.nv); g.bao(e.ten[0].toUpperCase() + e.ten.slice(1), 1.1); if (g.t - loi > .65) { loi = g.t; g.noi(e.ten); } d.bo(e); return; }
    if (e.loai === 'tim') { tim = Math.min(6, tim + 1); g.keu.dung(); g.bao('Thêm một trái tim', 1.2, 'ok'); d.bo(e); return; }
    if (d.batTu > 0) return false;
    tim--; d.batTu = 1.2; g.keu.no(); g.rung(1); g.hat([d.x, .9, -.4], { n: 22, mau: ['#2a2d42', '#ff8a3c', '#ffc21a'] }); d.bo(e); veHud(g);
    if (tim > 0) return;
    d.nga = d.dung = true; d.batTu = 0; d.nv.visible = true; d.nv.dien('buon', 0); const l = g.luot, s = diem();
    g.chay(.5, t => { d.nv.rotation.x = -t * .25; }, 'ra').then(() => g.cho(.8)).then(() => { if (l !== g.luot) return;
      g.ket({ diem: s, sao: s >= 600 ? 3 : s >= 300 ? 2 : s >= 100 ? 1 : 0, khen: s >= 300 ? 'Rô bốt chạy giỏi quá!' : 'Hết tim rồi, thử lại nhé!', chiTiet: `Rô bốt nhặt được ${nhat} thiết bị.` }); });
  }
  Khung.game({
    slug: 'robot-chay', ten: 'Rô Bốt Chạy', lop: [2, 3, 4], macDinh: 3, ban2d: 'game-chung/robot-chay/', vuot: true, nutChoi: 'Bắt đầu chạy',
    moTa: 'Rô bốt chạy dọc hành lang trường. Em giúp bạn nhặt thiết bị máy tính và né bom, né chóp.',
    cachChoi: ['Mũi tên trái, phải hoặc vuốt ngang: đổi làn', 'Chạm nửa trái, nửa phải màn hình cũng đổi làn', 'Có 5 tim, nhặt trái tim để thêm (nhiều nhất 6)'],
    canh: { troi: ['#58b8f0', '#bfe8ff', '#fff3d6'], suong: [38, 88], duoi: '#d8b58c', sangNen: 1.75, nang: 1.9 },
    manCho(g) { dung(g); d.toc = 5; const x = [[1, 0, -7], [0, 2, -11], [3, 0, -16], [7, 2, -20]]; x.forEach(([i, l, z]) => { const v = vua(tao(MAY[i][0]), 1.3); v.position.y = .1; const o = new THREE.Group(); o.add(v); d.dat(o, l, z, { xoay: 1.2, da: true }); }); g.khung({ tu: [3, 3, -7.5], nhin: [-.6, 1.3, 0], rong: 5 }); },
    batDau(g) { dung(g); sinh(XA + 14); veHud(g); },
    phim(g, k) { if (k === 'trai' || k === 'phai') d.phim(k); },
    nhan(g, k, e) { if (k === 'xuong') gan = [e.clientX, e.clientY]; else if (k === 'len' && gan) { if (g.dangChoi && Math.hypot(e.clientX - gan[0], e.clientY - gan[1]) < 24) d.phim(e.clientX < innerWidth / 2 ? 'trai' : 'phai'); gan = null; } },
    capNhat(g, dt) {
      if (!d) return; d.chay(dt); if (!g.dangChoi || d.nga) return;
      sp += c.tang * dt; d.toc = sp * M; quang += sp * dt * .14; dem += dt;
      if (dem >= Math.max(.42, .95 - (sp - c.sp) * .006)) { dem = 0; sinh(); }
      veHud(g);
    }
  });
  window.__game = { get d() { return d; }, get tim() { return tim; }, get nhat() { return nhat; }, get sp() { return sp; }, sinh, dat(loai, lan, z) { let e; do { if (e) d.bo(e); e = sinh(z); } while (e.loai !== loai); e.o.position.x = d.LAN[lan]; return e; } };
})();
