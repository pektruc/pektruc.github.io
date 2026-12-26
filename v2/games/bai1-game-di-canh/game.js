(function () {
  'use strict';
  const { khoi, tao, chu } = Khoi, D = Khung.D;
  // Phần 1, Bài 1: thông tin (0) hay quyết định (1)
  const CAU = [['Tiếng chuông báo thức reo lên.', 0], ['Minh thức dậy, rời khỏi giường.', 1], ['Minh thấy An cởi mở, dễ nói chuyện.', 0], ['Minh muốn kết bạn với An.', 1],
    ['Khoa thấy trời mưa.', 0], ['Khoa đưa áo mưa cho mẹ.', 1], ['Xem trước bài giúp hiểu bài tốt hơn.', 0], ['An xem trước bài cho hôm sau.', 1]];
  const MAN = 5, SAO = 4, XA = -46;
  // Năm chặng từ nhà tới trường, mỗi chặng một nền trời và cảnh ven đường riêng
  const CHANG = [
    { ten: 'Ngõ nhà Minh', troi: ['#f7a58b', '#ffd6a6', '#fff0cf'] }, { ten: 'Dãy phố', troi: ['#6db9ee', '#c9ebff', '#fff4dc'] }, { ten: 'Công viên', troi: ['#4fb4e6', '#b8ecf0', '#e9f9dc'] },
    { ten: 'Đồng lúa', troi: ['#3f9fe0', '#a5dcf7', '#fdf3bd'] }, { ten: 'Cổng trường', troi: ['#5a8fe0', '#bcd6ff', '#ffe3ea'] }];
  let d, man, tim, diem, sao, bo, iCau, cong, truoc, demCan, demSao, cho, khucs, onLai, hangSao;

  const MAI = ['#e8354a', '#3f7dff', '#2fb562', '#ff8a3c', '#a45cff'], TUONG = ['#fff1cf', '#ffe0d2', '#e2f3ff', '#f2e6ff', '#fff9e8'];
  const LUA = khoiLua(); function khoiLua() { const r = [['hop', '#c9d65a', [0, .06, 0], [5, .12, 5]]]; for (let i = 0; i < 25; i++) r.push(['hop', i % 2 ? '#e3c93f' : '#b8cc45', [-2 + (i % 5) + (i % 2) * .15, .38, -2 + (i / 5 | 0)], [.42, .62, .42]]); return r; }
  const THUNG = [['hop', '#c98a4b', [0, .4, 0], [.9, .8, .8]], ...[.1, .7].map(y => ['hop', '#8f5a2a', [0, y, 0], [.96, .12, .86]]), ['hop', '#8f5a2a', [0, .4, .4], [.95, .1, .06], [0, 0, .6]]];
  const DEN = [['tru', '#3b4668', [0, 1.5, 0], [.14, 3, .14]], ['hop', '#3b4668', [.35, 3, 0], [.8, .1, .1]], ['cau', '#fff2a0!', [.7, 2.86, 0], [.34, .3, .34]]];
  const TRUONG = [['hop', '#ffd98a', [0, 2, 0], [14, 4, 3]], ['hop', '#c4543d', [0, 4.2, 0], [14.6, .5, 3.6]], ['nem', '#c4543d', [0, 5.2, .4], [4.4, 1.6, 3.2]], ...[-5.4, -3.2, 3.2, 5.4].flatMap(x => [1.1, 3].map(y => ['hop', '#8fd8ff', [x, y, 1.52], [1.3, 1, .08]])), ['hop', '#2f8f6b', [0, 1.1, 1.52], [2, 2.2, .1]]];
  const hang = (k, x, z, s, o, xoay = Math.PI / 2) => { o.position.set(x, -.05, z); o.scale.setScalar(s); o.rotation.y = xoay; k.add(o); };
  function trang(k, m) {                                           // cảnh một khúc đường 30 m, chỉ bên trái để không che người chạy
    if (k.userData.canh) Khoi.boHan(k.userData.canh); const c = k.userData.canh = new THREE.Group(); k.add(c); k.userData.man = m;
    if (m === 0) for (let i = 0; i < 4; i++) { hang(c, D.ngau(-9.5, -7.5), -11 + i * 7.4, 1.15, tao('nha', { mai: MAI[(i + 1) % 5], tuong: TUONG[i % 5] })); hang(c, -4.2, -8 + i * 7.4, 1.3, tao('hoa', { mau: MAI[i % 5] })); hang(c, -4.8, -13 + i * 7.4, 1.1, tao('bui')); }
    if (m === 1) { for (let i = 0; i < 5; i++) { const h = [5, 7.5, 6, 8.5, 5.5][i], w = 4.6, p = [['hop', TUONG[i], [0, h / 2, 0], [w, h, 4]], ['hop', MAI[(i + 2) % 5], [0, h + .15, 0], [w + .3, .3, 4.3]], ['hop', MAI[i], [0, 2.1, 2.3], [w - .5, .16, .9]]]; for (let y = 3.1; y < h - .5; y += 1.7) for (const x of [-1.2, 1.2]) p.push(['hop', '#7fc6ee', [x, y, 2.02], [1.1, 1, .06]]); p.push(['hop', '#7fc6ee', [0, .95, 2.02], [w - 1, 1.7, .06]]); hang(c, -9.5, -12 + i * 6, 1, khoi(p)); } for (let i = 0; i < 3; i++) hang(c, -4.4, -10 + i * 10, 1, khoi(DEN), 0); }
    if (m === 2) { for (let i = 0; i < 5; i++) { hang(c, D.ngau(-13, -8), -12 + i * 6, D.ngau(1.3, 1.9), tao('cay', { la: ['#3fa757', '#7bc25a', '#2f9a72'][i % 3] }), i); hang(c, -4.6, -14 + i * 6, 1.4, tao('hoa', { mau: MAI[i] })); } hang(c, -5.4, -4, 1.7, tao('ghe')); hang(c, -5.6, 8, 1.6, tao('nam')); hang(c, -6, 2, 1.4, tao('bui')); c.add(khoi([['tru', '#6cc8ea', [-9, -.02, 9], [6, .08, 5]]])); }
    if (m === 3) { for (let i = 0; i < 5; i++) for (const x of [-7.4, -13]) hang(c, x, -12 + i * 6, 1, khoi(LUA), 0); hang(c, -4.4, -6, 1.4, tao('da')); hang(c, -4.4, 7, 1.2, tao('co')); hang(c, -18, 0, 1.6, tao('nha', { mai: '#c4543d' })); hang(c, -17, 9, 1.8, tao('cay')); }
    if (m === 4) { hang(c, -11, 0, 1, khoi(TRUONG)); hang(c, -5.4, -11, 1.5, tao('codich')); hang(c, -5.4, 11, 1.5, tao('codich')); for (const z of [-13, 13]) hang(c, -9, z, 1.5, tao('cay')); for (const z of [-7, -3.5, 3.5, 7]) hang(c, -4.4, z, 1.2, tao('hoa', { mau: '#ff6f9f' })); }
    // cỏ hoa thấp phía gần máy quay
    const cho = (n, a, b) => Array.from({ length: n }, () => [D.ngau(a, b), -.05, D.ngau(-15, 15), D.ngau(-.5, .5), D.ngau(.9, 1.5)]);
    c.add(Khoi.rai([['hop', '#5cb865', [-.1, .12, 0], [.06, .24, .06]], ['hop', '#6cc873', [0, .17, 0], [.06, .34, .06]], ['hop', '#4ea65a', [.1, .11, 0], [.06, .22, .06]]], cho(16, 2.8, 9)),
      Khoi.rai([['hop', '#4ea65a', [0, .14, 0], [.05, .28, .05]], ['hop', ['#ffffff', '#ffd84d', '#ff8fb5', '#f7a13c', '#c79bff'][m], [0, .33, 0], [.26, .12, .26]], ['hop', '#ffb020', [0, .4, 0], [.1, .06, .1]]], cho(9, 2.9, 9)));
    c.add(khoi([['ban', ['#f0c79a', '#b9cfe6', '#9ed48a', '#a8cf7c', '#b7c9ee'][m], [-34, 3, -6], [26, 9, 20]], ['ban', ['#e8b68c', '#a8c2de', '#86c57a', '#93c06c', '#a5bae6'][m], [-38, 4, 9], [24, 13, 18]]]));
  }
  function cua(n) {                                                // cổng kiến thức: hai cột, bảng tên, hai cánh cửa mở được
    const c = new THREE.Group(), m = MAI[n % 5];
    c.add(khoi([...[-1.9, 1.9].flatMap(x => [['hop', '#ffffff', [x, 1.6, 0], [.6, 3.2, .7]], ['hop', m, [x, .3, 0], [.8, .6, .9]], ['cau', '#ffc21a', [x, 3.95, 0], [.5, .5, .5]]]), ['hop', m, [0, 3.3, 0], [4.8, .8, .8]]]));
    const t = chu('Cổng ' + (n + 1), .6, { mau: '#ffffff' }); t.position.set(0, 3.3, .43); c.add(t);
    c.canh = [-1, 1].map(s => { const k = new THREE.Group(), v = khoi([['hop', '#ffd36b', [-s * .78, 1.4, 0], [1.54, 2.8, .18]], ['hop', '#e8a92e', [-s * .78, .75, .1], [1.2, .9, .06]], ['hop', '#e8a92e', [-s * .78, 2.05, .1], [1.2, 1.1, .06]]]); k.position.set(s * 1.6, 0, 0); k.add(v); c.add(k); k.s = s; return k; });
    const h = chu('?', 1.5, { mau: '#3d2c9e', bong: '#ffffff' }); h.position.set(0, 1.6, .2); c.add(h); c.hoi = h; return c;
  }
  const veHud = g => g.hud({ diem, muc: { Màn: Math.min(man, MAN) + '/' + MAN }, tim: [Math.max(0, tim), 3] });
  const toSao = () => hangSao.forEach((o, i) => { Khoi.nhuom(o, i < sao ? null : '#8b90a8', i < sao ? 1 : .55); o.scale.setScalar(i < sao ? .4 : .32); });   // 4 sao nhỏ trên đầu Minh cho biết đã nhặt mấy sao
  function dung(g, m = 0) {
    khucs = []; man = m + 1; tim = 3; diem = sao = iCau = 0; bo = D.xao(CAU); cong = null; cho = false; onLai = []; demCan = .6; demSao = 0; g.troi(CHANG[m].troi);
    d = DuongChay(g, { nhanVat: tao('hocsinhnam', { cap: '#ff8a3c' }), lan: .9, duong: '#e9cfa2', vach: '#dcb981', le: '#ffffff', dat: '#8fcf7a', day: 0, them: k => { khucs.push(k); trang(k, m); }, cham: e => cham(g, e) });
    d.toc = 9; hangSao = [0, 1, 2, 3].map(i => { const o = tao('sao'); o.position.set(.57 - i * .38, 2.02, 0); d.nv.add(o); return o; }); toSao(); g.khung({ tu: [8.6, 4.3, 6.2], nhin: [-.2, 1.7, -4.2], rong: 8.5 }); g.vungBong(-2, -7, 17);
  }
  function can() { const id = D.chon(['da', 'chop', 'thung']), o = id === 'thung' ? khoi(THUNG) : tao(id); o.scale.setScalar(id === 'da' ? 1.35 : 1.1); d.dat(o, 1, XA, { loai: 'can', cao: [0, .72], sau: .3, rong: 1 }); }
  function themSao() { const y = D.ngau(1.95, 2.4), o = tao('sao'); o.scale.setScalar(1.15); d.dat(o, 1, XA, { loai: 'sao', y, cao: [y, y + 1], sau: .5, xoay: 3 }); }
  function cham(g, e) {
    if (e.loai === 'sao') { diem++; sao++; g.keu.nhat(); g.hat(e.o.position.clone().setY(e.y + .5), { n: 8, mau: ['#ffc21a', '#fff0a8'], manh: 2.5 }); g.bay('+1', d.nv); d.bo(e); veHud(g); toSao(); if (sao >= SAO) datCong(g); return; }
    if (d.batTu > 0) return false;
    tim--; d.batTu = 1.17; g.keu.sai(); g.rung(.8); g.hat([0, .6, -.5], { n: 14, mau: ['#ffffff', '#c9a26b'] }); d.bo(e); veHud(g); if (tim <= 0) het(g);
  }
  function datCong(g) {                                            // đủ sao: dọn đường phía xa rồi đặt cổng
    for (const e of d.vat) if (!e.het && (e.z < -13 || e.loai === 'sao')) d.bo(e);
    sao = 0; const o = cua(man - 1); cong = d.dat(o, 1, -27, { loai: 'cong', da: true }); g.bao('Cổng kiến thức ở phía trước!', 2);
  }
  async function hoi(g) {
    const l = g.luot, q = bo[iCau++ % bo.length]; cho = true; d.dung = true; g.bao('');
    const kq = await g.hoi({ phan: 'Cổng kiến thức ' + man, cau: `"${q[0]}"<br>Câu này là Thông tin hay Quyết định?`, dapAn: ['THÔNG TIN', 'QUYẾT ĐỊNH'], dung: q[1], giuThuTu: true, cot: 1,
      ghiNho: '', tiep: k => k.dung ? 'Qua cổng' : tim > 0 ? 'Chạy tiếp' : 'Xem kết quả',
      khiChon: k => { if (k.dung) { diem += 5; g.bay('+5', d.nv); } else { tim--; onLai.push(q); g.rung(.6); } d.vui = k.dung ? 'vui' : 'buon'; veHud(g); } });
    if (l !== g.luot) return; d.vui = null; const o = cong.o;
    if (kq.dung) {
      g.keu.gan(); g.chay(.3, t => o.hoi.scale.setScalar(Math.max(.001, 1 - t))); await g.chay(.55, t => o.canh.forEach(k => { k.rotation.y = k.s * t * 1.75; })); if (l !== g.luot) return;
      cong = null; man++; if (man > MAN) return thang(g, l);
      for (const k of khucs) if (k.position.z < -32) trang(k, man - 1); g.troi(CHANG[man - 1].troi); d.toc += 1.08; g.bao('Màn ' + man + ': ' + CHANG[man - 1].ten, 2, 'ok'); veHud(g);
    } else {
      if (tim <= 0) return het(g);
      const e = cong; cong = null; g.bao('Cổng chưa mở. Nhặt thêm 4 sao để thử câu khác nhé!', 2.4, 'ko'); await g.chay(.6, t => { o.position.y = -t * 5; }, 'vao'); if (l !== g.luot) return; d.bo(e);
    }
    cho = false; d.dung = false; toSao(); demCan = -.5; demSao = 0;
  }
  async function thang(g, l) {
    man = MAN; d.dung = false; d.toc = 8; g.keu.thang(); await g.cho(1.6); if (l !== g.luot) return; d.dung = true; d.vui = 'vui'; g.hat([0, 3, -1], { n: 60, manh: 5 }); await g.cho(1.5); if (l !== g.luot) return;
    g.ket({ diem, sao: tim >= 3 ? 3 : tim === 2 ? 2 : 1, khen: 'Minh đã tới trường!', chiTiet: 'Em mở được cả 5 cổng.', onLai: chuOn() });
  }
  const chuOn = () => [...new Set(onLai)].map(q => `${q[0]} <b>${q[1] ? 'Quyết định' : 'Thông tin'}</b>`);
  function het(g) {
    const l = g.luot; cho = true; d.dung = d.nga = true; d.batTu = 0; d.nv.visible = true; d.nv.position.y = 0; d.nv.dien('buon', 0);
    g.cho(1).then(() => { if (l === g.luot) g.ket({ diem, sao: man >= 4 ? 1 : 0, khen: 'Hết tim rồi, thử lại nhé!', chiTiet: `Em tới màn ${man} trên ${MAN}.`, onLai: chuOn() }); });
  }
  Khung.game({
    slug: 'bai1-game-di-canh', ten: 'Minh Chạy Vượt Cổng', lop: [3], ban2d: 'lop-3/bai1-game-di-canh/', nutChoi: 'Bắt đầu chạy',
    moTa: 'Cùng Minh chạy từ nhà tới trường qua 5 cổng kiến thức. Ôn Bài 1: thông tin và quyết định.',
    cachChoi: ['Chạm màn hình hoặc phím cách: nhảy né vật cản và nhặt sao', 'Đủ 4 sao thì tới cổng kiến thức, trả lời đúng mới qua màn', 'Có 3 tim, va vật cản hoặc trả lời sai mất 1 tim'],
    canh: { troi: CHANG[0].troi, suong: [36, 82], duoi: '#c9c19a', sangNen: 1.8 },
    manCho(g) { dung(g, 0); d.toc = 5; const o = cua(0); d.dat(o, 1, -5.5, { da: true }); d.dung = true; hangSao.forEach(s => { s.visible = false; }); d.nv.rotation.y = 0; g.khung({ tu: [5.4, 3, 8], nhin: [.2, 1.7, -1.6], rong: 6 }); },
    batDau(g) { dung(g, 0); veHud(g); g.bao('Màn 1: ' + CHANG[0].ten, 2); },
    phim(g, k) { if ((k === 'cach' || k === 'len') && !cho && !d.nga) d.nhay(); },
    nhan(g, k) { if (k === 'xuong' && g.dangChoi && d && !cho && !d.nga) d.nhay(); },
    capNhat(g, dt) {
      if (!d) return; d.chay(dt); if (d.vui) d.nv.dien(d.vui, g.t); if (!g.dangChoi || cho || d.nga) return;
      const cu = khucs.find(k => k.position.z < -60 && k.userData.man !== man - 1); if (cu) trang(cu, man - 1);   // khúc cũ vòng lại thì đổi sang cảnh của màn này
      if (cong) { if (cong.z > -2.6) { if (d.bay) return; hoi(g); } return; }
      demCan += dt; demSao += dt; const nhip = Math.max(64, 120 - man * 8) / 60;
      if (demCan >= nhip) { demCan -= nhip; if (Math.random() < .9) can(); } if (demSao >= 1.3) { demSao = 0; themSao(); }
    }
  });
  window.__game = { get d() { return d; }, get man() { return man; }, get tim() { return tim; }, get diem() { return diem; }, get cho() { return cho; }, get cong() { return cong; } };
})();
