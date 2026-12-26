(function () {
  'use strict';
  const { khoi, tao, vua, bong, chu } = Khoi, D = Khung.D, V3 = (...a) => new THREE.Vector3(...a);
  /* Mảnh xếp hình chép nguyên từ lop-4/lap-rap-may-tinh: [màu, [[hàng, cột], ...]] */
  const HINH = {
    chuot: { cols: 3, rows: 4, pieces: [['#ff6b6b', [[0, 1], [1, 0], [1, 1], [1, 2]]], ['#4dabf7', [[2, 0], [2, 1], [2, 2]]], ['#51cf66', [[3, 0], [3, 1], [3, 2]]]] },
    banphim: { cols: 6, rows: 3, pieces: [['#ff6b6b', [[0, 0], [0, 1], [0, 2], [0, 3]]], ['#4dabf7', [[0, 4], [0, 5], [1, 3], [1, 4]]], ['#51cf66', [[1, 0], [1, 1], [1, 2], [2, 0]]], ['#ffd43b', [[1, 5], [2, 4], [2, 5]]], ['#c77dff', [[2, 1], [2, 2], [2, 3]]]] },
    manhinh: { cols: 4, rows: 5, pieces: [['#ff6b6b', [[0, 0], [0, 1], [0, 2], [0, 3]]], ['#4dabf7', [[1, 0], [1, 1], [1, 2], [1, 3]]], ['#51cf66', [[2, 0], [2, 1], [2, 2], [2, 3], [3, 1]]], ['#ffd43b', [[3, 2], [4, 0], [4, 1], [4, 2], [4, 3]]]] },
    thungmay: { cols: 3, rows: 5, pieces: [['#ff6b6b', [[0, 0], [0, 1], [0, 2], [1, 0]]], ['#4dabf7', [[1, 1], [1, 2], [2, 0], [2, 1]]], ['#51cf66', [[2, 2], [3, 0], [3, 1], [3, 2]]], ['#ffd43b', [[4, 0], [4, 1], [4, 2]]]] },
    usb: { cols: 3, rows: 4, pieces: [['#ff6b6b', [[0, 1], [1, 1], [2, 0], [2, 1]]], ['#4dabf7', [[2, 2], [3, 0], [3, 1], [3, 2]]]] },
    loa: { cols: 3, rows: 4, pieces: [['#ff6b6b', [[0, 0], [0, 1], [0, 2], [1, 0]]], ['#4dabf7', [[1, 1], [1, 2], [2, 0], [2, 1]]], ['#51cf66', [[2, 2], [3, 0], [3, 1], [3, 2]]]] }
  };
  /* cho: chỗ đặt trên bàn [x, z]; co: cỡ (mét) */
  const BP = [
    { k: 'chuot', ten: 'Chuột', vai: 'Thiết bị nhập', y: 'Chuột giúp em di chuyển con trỏ và bấm chọn trên màn hình. Bấm nút trái để chọn, nút phải để mở bảng lệnh.', cho: [1.35, .7], co: .6, xoay: 0 },
    { k: 'usb', ten: 'USB', vai: 'Thiết bị nhớ', y: 'USB là bộ nhớ nhỏ gọn dùng để lưu và mang dữ liệu như bài học, hình ảnh đi khắp nơi. Cắm vào máy là dùng được ngay.', cho: [-1.75, .75], co: .55, xoay: .5 },
    { k: 'loa', ten: 'Loa', vai: 'Thiết bị xuất', y: 'Loa phát ra âm thanh: tiếng nhạc, giọng nói, hiệu ứng trò chơi. Nhờ loa em mới nghe được máy tính.', cho: [-2.05, -.45], co: 1.15, xoay: .25 },
    { k: 'manhinh', ten: 'Màn hình', vai: 'Thiết bị xuất', y: 'Màn hình hiển thị chữ, hình ảnh và video để em nhìn thấy máy tính đang làm gì. Đây là thiết bị xuất quan trọng nhất.', cho: [0, -.4], co: 2.1, xoay: 0 },
    { k: 'banphim', ten: 'Bàn phím', vai: 'Thiết bị nhập', y: 'Bàn phím dùng để gõ chữ, số và ra lệnh cho máy tính. Phím dài nhất ở dưới là phím cách (Space).', cho: [0, .7], co: 1.8, xoay: 0 },
    { k: 'thungmay', ten: 'Thùng máy (CPU)', vai: 'Bộ xử lí', y: 'Thùng máy chứa CPU cùng các linh kiện. CPU xử lí mọi phép tính và điều khiển toàn bộ máy tính.', cho: [2.2, -.4], co: 1.75, xoay: -.2 }
  ];
  const O = .72, BAN = 16, NHO = .62, YK = 3.55;         // cỡ ô, vị trí x của bàn, tỉ lệ mảnh trong khay, độ cao tâm khung
  let xong, diem, cur, manh, lapDay, ban, tay, luotSai, bongGoiY, nut = [];

  const nhinBan = (g, muot) => { g.khung({ tu: [BAN, 5.4, 8.2], nhin: [BAN, 2.1, 0], rong: 6.6, muot }); g.vungBong(BAN, 0, 7); };
  const nhinKhung = (g, muot) => { g.khung({ tu: [0, 3.6, 11.5], nhin: [0, 2.75, 0], rong: 7, cao: 6.6, muot }); g.vungBong(0, 0, 7); };
  function phong(g) {
    const R = g.goc, dat = (o, x, y, z, s = 1) => { o.position.set(x, y, z); o.scale.setScalar(s); R.add(o); return o; };
    R.add(khoi([['hop', '#d9b98c', [8, -.1, 2], [70, .2, 20]], ['hop', '#bfe0f5', [8, 9, -3.4], [70, 18, .3]], ['hop', '#ffffff', [8, .25, -3.2], [70, .5, .12]]]));
    dat(tao('ban', { rong: 6, sau: 2.6, cao: 1.4 }), BAN, 0, 0);
    dat(khoi([['hop', '#ffffff', [0, 0, 0], [3.4, 2.4, .1]], ['hop', '#8fd8ff!', [0, 0, .04], [3.1, 2.1, .06]], ['hop', '#ffffff', [0, 0, .08], [.1, 2.2, .06]], ['hop', '#ffffff', [0, 0, .08], [3.2, .1, .06]]]), BAN - 2.6, 5.4, -3.2);
    dat(tao('kesach'), BAN + 5, 0, -2.6, 1.7); dat(tao('kesach'), -6.4, 0, -2.6, 1.7); dat(tao('bang'), BAN + 1.6, 3.1, -3.15, .8); dat(tao('cay'), 6.2, 0, -2, 1.2);
    ban = {};
    BP.forEach(p => {
      const o = dat(vua(tao(p.k), p.co), BAN + p.cho[0], 1.4, p.cho[1]); o.rotation.y = p.xoay; ban[p.k] = o;
      if (xong.includes(p.k)) return; o.visible = false;
      const m = dat(vua(bong(tao(p.k), '#5b6b9a', .22), p.co), BAN + p.cho[0], 1.4, p.cho[1]); m.rotation.y = p.xoay; ban['bong-' + p.k] = m;
    });
    tay = dat(tao('robot'), BAN - 4.4, 0, 1, 1.25); tay.rotation.y = .5; tay.kieu = 'dung';
  }
  const veHud = g => g.hud({ diem, buoc: [xong.length, BP.length] });
  const viTriO = (r, c) => V3((c - (cur.h.cols - 1) / 2) * O, YK + ((cur.h.rows - 1) / 2 - r) * O, 0);

  function moKhung(g) {
    const p = BP.find(p => !xong.includes(p.k)), h = HINH[p.k];
    cur = { p, h, G: new THREE.Group(), o: new Set() }; lapDay = new Map(); luotSai = 0; g.goc.add(cur.G);
    const w = h.cols * O + .5, H = h.rows * O + .5;
    const ds = [['hop', '#8c5a34', [0, YK, -.42], [w + .3, H + .3, .3]], ['hop', '#f0dcc0', [0, YK, -.3], [w, H, .2]], ...[-1, 1].map(s => ['hop', '#8c5a34', [s * (w / 2 - .2), .9, -.5], [.18, 1.9, .2]])];
    h.pieces.forEach(([, o]) => o.forEach(([r, c]) => { cur.o.add(r + ',' + c); const v = viTriO(r, c); ds.push(['hop', '#b99b76', [v.x, v.y, -.19], [O - .06, O - .06, .06]]); }));
    cur.G.add(khoi(ds), khoi([['hop', '#a86f3c', [0, .1, .6], [6.8, .2, 1.5]]]));
    const kt = h.pieces.map(([m, o], i) => {
      const r0 = Math.min(...o.map(x => x[0])), c0 = Math.min(...o.map(x => x[1])), ce = o.map(([r, c]) => [r - r0, c - c0]);
      return { i, m, ce, r0, c0, cr: Math.max(...ce.map(x => x[0])) / 2, cc: Math.max(...ce.map(x => x[1])) / 2 };
    });
    const rong = k => (k.cc * 2 + 1) * O * NHO, HO = .28; let x = -(kt.reduce((a, k) => a + rong(k), 0) + (kt.length - 1) * HO) / 2;
    manh = D.xao(kt).map(k => {
      const ob = khoi(k.ce.flatMap(([r, c]) => { const a = (c - k.cc) * O, b = (k.cr - r) * O; return [['hop', k.m, [a, b, 0], [O - .03, O - .03, .5]], ['tru', k.m, [a, b, .28], [O * .5, .12, O * .5], [Math.PI / 2, 0, 0]]]; }));
      ob.position.set(x + rong(k) / 2, .25 + (k.cr + .5) * O * NHO, .6); x += rong(k) + HO; ob.scale.setScalar(NHO); cur.G.add(ob);
      const pc = Object.assign(k, { ob, dat: null });
      pc.keo = g.keo(ob, { mat: 'dung', nang: .25, khiNhac() { ob.scale.setScalar(1); if (pc.dat) { pc.dat.forEach(o => lapDay.delete(o)); pc.dat = null; } boBong(); }, khiTha() { tha(g, pc); } });
      return pc;
    });
    g.bao(`Lắp ${p.ten}: kéo từng mảnh vào khung`); g.noi('Lắp ráp ' + p.ten); nhinKhung(g, g.t > .1 ? 1 : 0);
  }
  function boBong() { if (bongGoiY) { Khoi.boHan(bongGoiY); bongGoiY = null; } }
  const oCua = (pc, r, c) => pc.ce.map(([a, b]) => (r + a) + ',' + (c + b));
  function tha(g, pc) {
    const v = pc.ob.position, c = Math.round(v.x / O + (cur.h.cols - 1) / 2 - pc.cc), r = Math.round((cur.h.rows - 1) / 2 - (v.y - YK) / O - pc.cr), ks = oCua(pc, r, c);
    if (ks.every(k => cur.o.has(k) && !lapDay.has(k))) {
      ks.forEach(k => lapDay.set(k, pc)); pc.dat = ks; const p = viTriO(r + pc.cr, c + pc.cc);
      g.den(pc.ob, [p.x, p.y, .1], .12); g.keu.gan(); g.hat([p.x, p.y, .5], { n: 6, manh: 1.6, to: .09 });
      if (lapDay.size === cur.o.size) hoanThanh(g); return;
    }
    if (v.y > 1.6) { luotSai++; g.keu.sai(); }           // thả lại xuống khay thì không tính là sai
    pc.ob.userData.ve(); pc.ob.scale.setScalar(NHO);
  }
  async function hoanThanh(g) {
    const l = g.luot, p = cur.p, k = cur, them = Math.max(10, 30 - luotSai * 5);
    manh.forEach(m => m.keo.bo()); nut.forEach(n => { n.disabled = true; });
    diem += them; xong.push(p.k); g.luuVan({ xong, diem }); veHud(g);
    g.keu.thang(); g.bao(''); g.bay('+' + them, [0, 4, 0]); g.hat([0, 4, .6], { n: 60, manh: 5 });
    const o = vua(tao(p.k), 2.4); o.position.set(0, 2.5, .3); k.G.add(o);
    await g.chay(.8, t => { manh.forEach(m => m.ob.scale.setScalar(Math.max(.001, 1 - t))); o.scale.setScalar(Math.max(.001, t)); o.rotation.y = t * 6.6 + .3; });
    await g.cho(.5); nhinBan(g, 1.1); await g.cho(.9); if (l !== g.luot) return; Khoi.boHan(k.G);
    const d = ban[p.k], y = d.position.y; d.visible = true; if (ban['bong-' + p.k]) ban['bong-' + p.k].visible = false; tay.kieu = 'vui';
    await g.chay(.55, t => { d.position.y = y + (1 - t) * 3; }, 'vao'); g.keu.gan(); g.hat(d.position, { n: 14, manh: 2 }); if (l !== g.luot) return;
    const het = xong.length === BP.length;
    g.the(`<h2>${p.ten}</h2><p><b>${p.vai}</b></p><p>${p.y}</p>`, [{ ten: het ? 'Bật máy tính' : 'Lắp bộ phận tiếp theo', lam() { tay.kieu = 'dung'; g.im(); if (het) return batMay(g); moKhung(g); nut.forEach(n => { n.disabled = false; }); } }]);
    g.noi(p.ten + '. ' + p.y);
  }
  async function batMay(g) {
    const l = g.luot, m = ban.manhinh, t = chu('Xin chào!', .34, { mau: '#ffffff', bong: '#241d4f' }); tay.kieu = 'vui'; g.keu.thang(); t.position.set(m.position.x, m.position.y + 1.25, m.position.z + .15); g.goc.add(t);
    for (let i = 0; i < 3; i++) { g.hat([BAN + D.ngau(-2, 2), 4, 0], { n: 40, manh: 4 }); await g.cho(.6); if (l !== g.luot) return; }
    g.ket({ diem, sao: diem >= 160 ? 3 : diem >= 120 ? 2 : 1, khen: 'Em đã lắp xong cả bộ máy tính!', chiTiet: 'Đặt sai chỗ hoặc xem gợi ý thì bộ phận đó được ít điểm hơn.' });
  }
  function goiY(g) {
    const pc = manh.find(m => !m.dat); if (!pc) return; boBong();
    if (oCua(pc, pc.r0, pc.c0).some(k => lapDay.has(k))) { g.bao('Có mảnh đang nằm nhầm chỗ, em kéo ra xếp lại nhé', 2.5); return; }
    luotSai++; const v = viTriO(pc.r0 + pc.cr, pc.c0 + pc.cc); bongGoiY = bong(pc.ob.clone(), '#ffc21a', .75); bongGoiY.position.set(v.x, v.y, .02); bongGoiY.scale.setScalar(1); cur.G.add(bongGoiY); g.lac(pc.ob);
  }
  function xepLai() { boBong(); lapDay.clear(); manh.forEach(m => { m.dat = null; m.ob.scale.setScalar(NHO); m.ob.userData.ve(); }); }

  Khung.game({
    slug: 'lap-rap-may-tinh', ten: 'Lắp Ráp Máy Tính', lop: [4], ban2d: 'lop-4/lap-rap-may-tinh/', coVanDo: true, nutChoi: 'Bắt đầu lắp',
    moTa: 'Ghép các mảnh khối thành từng bộ phận, rồi đặt lên bàn cho đủ một bộ máy tính.',
    cachChoi: ['Kéo mảnh từ khay thả vào khung', 'Đặt nhầm thì kéo mảnh ra xếp lại', 'Xong mỗi bộ phận, em đọc xem nó dùng để làm gì'],
    canh: { troi: ['#bfe0f5', '#eaf6ff'], suong: null, duoi: '#cbb79a' },
    manCho(g) { xong = BP.map(p => p.k); phong(g); nhinBan(g); },
    batDau(g, vd) { bongGoiY = null; xong = vd ? vd.xong.slice() : []; diem = vd ? vd.diem : 0; phong(g); veHud(g); nut = [g.nut('Gợi ý', () => goiY(g), 'phai'), g.nut('Xếp lại', xepLai, 'phai')]; xong.length === BP.length ? (nhinBan(g), batMay(g)) : moKhung(g); },
    capNhat(g) { if (tay) tay.dien(tay.kieu, g.t); if (bongGoiY) bongGoiY.visible = g.t % .8 < .5; }
  });
  window.__game = {
    get xong() { return xong; }, get manh() { return manh; },
    dich: m => { const v = viTriO(m.r0 + m.cr, m.c0 + m.cc); return Thu.g.manHinh([v.x, v.y, .85]); },
    tuGiai(g) { manh.filter(m => !m.dat).forEach(m => { m.ob.position.copy(viTriO(m.r0 + m.cr, m.c0 + m.cc)); m.ob.scale.setScalar(1); tha(g, m); }); }
  };
})();
