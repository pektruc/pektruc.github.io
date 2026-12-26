(function () {
  'use strict';
  const { khoi, tao, chu, rai } = Khoi, D = Khung.D;
  // Phần 3, Bài 1: ba dạng thông tin. 0 chữ, 1 hình ảnh, 2 âm thanh
  const CAU = [['Dòng chữ tên trường', 0], ['Biển: "Muốn biết phải hỏi"', 0], ['Tên sách in trên bìa', 0], ['Hình vẽ trên bức tranh', 1], ['Màu và hình các thùng rác', 1], ['Đèn giao thông màu đỏ', 1],
    ['Tiếng chim hót', 2], ['Tiếng chuông báo thức', 2], ['Tiếng trống trường', 2]], DANG = ['Chữ', 'Hình ảnh', 'Âm thanh'], MAU = ['#2563eb', '#15803d', '#a21caf'];
  const DICH = 8, MAN = 3, XA = 34;                                // ba đảo nằm cách nhau XA mét
  let nv, thuyen, xu, man, nhat, ngoc, ruong, sao3, khoa, kieu, cho, nut3;

  /* cảnh: ba hòn đảo trên biển, mỗi đảo một kiểu */
  const DUA = [...[0, 1, 2, 3, 4].map(i => ['tru', i % 2 ? '#a9713f' : '#b98150', [i * i * .055, .35 + i * .62, 0], [.34 - i * .03, .68, .34 - i * .03], [0, 0, -.08 * i]]), ...[0, 1, 2, 3, 4, 5, 6].flatMap(i => { const a = i * .9; return [['hop', i % 2 ? '#3fae58' : '#57c56c', [.95 + Math.cos(a) * .7, 3.3, Math.sin(a) * .7], [1.4, .1, .46], [0, -a, -.12]], ['hop', '#358f4b', [.95 + Math.cos(a) * 1.55, 3.05, Math.sin(a) * 1.55], [.9, .1, .34], [0, -a, -.6]]]; }), ['cau', '#7a4b26', [.8, 3.05, .25], [.32, .32, .32]], ['cau', '#7a4b26', [1.15, 3.02, .1], [.3, .3, .3]]];
  const NGOC = m => [['chop', m[0], [0, .72, 0], [.9, .42, .9]], ['chop', m[1], [0, .28, 0], [.9, -.5, .9]], ['hop', '#ffffff!', [.14, .74, .26], [.1, .1, .04], [-.5, 0, .7]]];
  const TUI = [['cau', '#b9783f', [0, .36, 0], [.86, .74, .8]], ['tru', '#d9a066', [0, .74, 0], [.36, .16, .36]], ['cau', '#ffc21a', [0, .84, 0], [.34, .22, .34]], ['tru', '#ffc21a', [0, .38, .39], [.36, .06, .36], [Math.PI / 2, 0, 0]]];
  const VAT = [() => khoi(NGOC(['#7ff0ff', '#2fc4ee'])), () => khoi(NGOC(['#ff9ac2', '#ef4d8d'])), () => khoi(NGOC(['#b9f58a', '#4cc35c'])), () => tao('xu'), () => khoi(TUI)];
  function dao(g, i) {
    const k = new THREE.Group(); k.position.x = i * XA; g.goc.add(k);
    const cat = ['#ffe2a0', '#f7d9a8', '#e9c9a0'][i], p = [['tru', '#7fe3e0', [0, -.62, 0], [18.4, .1, 14.4]], ['tru', '#d9b36c', [0, -.6, 0], [15.6, .6, 11.8]], ['tru', cat, [0, -.25, 0], [15, .5, 11.2]], ['ban', cat, [-5.6, .1, -2.4], [4.4, .5, 3.2]]];
    if (i === 1) p.push(['tru', '#7fc96b', [0, -.2, -3.6], [11.5, .5, 3.6]], ['tru', '#8fd67a', [4.6, -.12, -3.2], [4, .5, 3]]);
    if (i === 2) p.push(['cau8', '#6b5a63', [0, .4, -5.6], [7.6, 5, 4.6]], ['cau8', '#7d6a72', [-1.6, 1.8, -5.8], [4.4, 4.4, 3.6]], ['cau8', '#8d7a80', [1.2, 2.4, -6], [3.8, 4.2, 3.2]], ['cau8', '#5a4b54', [3.6, .2, -4.6], [2.4, 2, 2]], ['hop', '#7fe3ff', [.2, 1.6, -3.55], [.9, 3.6, .3]], ['tru', '#7fe3ff', [.2, .06, -3], [2.4, .08, 1.2]]);
    k.add(khoi(p)); const m = (o, x, z, s, r = 0) => { o.position.set(x, 0, z); o.scale.setScalar(s); o.rotation.y = r; k.add(o); };
    m(khoi(DUA), -6.1, -2.7, 1.15, .3); m(khoi(DUA), 6, -3.1, 1, 2.6); if (i === 0) { m(tao('leu', { mau: '#ff8a3c' }), 2.6, -4, 1.1, -.3); m(khoi(DUA), -3.8, -4.1, .9, 1.4); m(tao('da'), -6.4, 1.4, 1); }
    if (i === 1) { for (const [x, z, s] of [[-3.6, -4, 1.5], [-1.2, -4.5, 1.7], [3.6, -4.2, 1.6]]) m(tao('cay'), x, z, s); m(tao('nam'), 1.4, -3.4, 2); m(tao('nam'), 2.2, -3.8, 1.4); m(tao('hoa'), -2.4, -3.1, 1.3); }
    if (i === 2) { m(tao('codich'), -3.6, -3.7, 1.4); m(tao('da'), 6.5, .8, 1.1); m(tao('bui'), 4.8, -3, 1.2); }
    m(tao('da'), 6.6, 2, .7); return k;
  }
  function canh(g) {
    g.goc.add(khoi([['hop', '#28aecb', [XA, -1.1, 0], [260, .6, 170]]]));
    g.goc.add(rai([['hop', '#7fdcea', [0, 0, 0], [1.6, .04, .14]]], Array.from({ length: 90 }, () => { let x, z; do { x = D.ngau(-24, XA * 2 + 24); z = D.ngau(-34, 14); } while ([0, 1, 2].some(i => Math.hypot((x - i * XA) / 10.5, z / 8.5) < 1)); return [x, -.79, z, 0, D.ngau(.7, 1.6)]; })));
    for (let i = 0; i < 9; i++) { const v = tao('may'); v.position.set(-16 + i * 13, 7 + i % 3 * 1.6, -30 - i % 2 * 6); v.scale.setScalar(2.2); g.goc.add(v); }
    [0, 1, 2].forEach(i => dao(g, i));
    thuyen = khoi([['hop', '#b5652f', [0, 0, 0], [2.6, .5, 1.3]], ['nem', '#b5652f', [1.55, 0, 0], [.5, .8, 1.3], [0, 0, -Math.PI / 2]], ['hop', '#e2a063', [0, .22, 0], [2.3, .1, 1.05]], ['tru', '#8a5a34', [-.5, 1.5, 0], [.1, 2.8, .1]], ['hop', '#fff6df', [.25, 1.8, 0], [1.4, 1.5, .06]], ['hop', '#ff8a3c', [.25, 1.8, 0], [1.42, .36, .08]]]); g.goc.add(thuyen);
    nv = tao('hocsinhnu', { cap: '#ffb020' }); g.goc.add(nv); kieu = 'dung';
  }
  const X = () => (man - 1) * XA;
  function nhin(g, muot) { g.khung({ tu: [X(), 8.6, 12.6], nhin: [X(), .5, -.3], rong: 12.4, muot }); g.vungBong(X(), 0, 11); }
  function denDao() { nv.position.set(X() - .95, 0, -1.7); nv.rotation.y = 0; thuyen.position.set(X() - 7.6, -.55, 4.6); thuyen.rotation.y = .5; ruong = tao('ruong'); ruong.scale.setScalar(1.35); ruong.position.set(X() + .75, 0, -1.9); nv.parent.add(ruong); }
  const veHud = g => g.hud({ muc: { Màn: man + '/' + MAN, Nhặt: nhat + '/' + DICH, Xu: xu } });

  /* nhặt ngọc */
  function themNgoc(g) {
    let x, z, n = 0; do { x = D.ngau(-5.2, 5.2); z = D.ngau(-1.2, 3.9); } while (++n < 80 && ((x / 6.2) ** 2 + (z / 4.8) ** 2 > 1 || (Math.abs(x) < 2.3 && z < .3) || ngoc.some(o => Math.hypot(o.position.x - X() - x, o.position.z - z) < 1.7)));
    const o = new THREE.Group(), v = D.chon(VAT)(); v.scale.setScalar(1.25); o.add(v, khoi([['tru', '#fff3b0!', [0, .02, 0], [1.25, .02, 1.25]]])); o.v = v; o.position.set(X() + x, .02, z); g.goc.add(o); ngoc.push(o); g.phong(o, 0, 1, .28); o.nutBam = g.cham(o, () => nhatNgoc(g, o));
  }
  function nhatNgoc(g, o) {
    if (cho || o.xong) return; o.xong = true; o.nutBam.bo(); ngoc = ngoc.filter(q => q !== o); xu++; nhat++; g.keu.nhat(); g.hat(o.position.clone().setY(.7), { n: 8, mau: ['#ffc21a', '#ffffff'], manh: 2.5 }); g.bay('+1', o); veHud(g);
    nv.rotation.y = Math.atan2(o.position.x - nv.position.x, o.position.z - nv.position.z); kieu = 'nhay'; const l = g.luot; g.cho(.3).then(() => { if (l === g.luot && !cho) kieu = 'dung'; });
    ruong.mo && ruong.mo(.8); o.children[1].visible = false; g.den(o, [ruong.position.x, .7, ruong.position.z + .1], .45, { vong: 1.6 }).then(() => { Khoi.boHan(o); if (l === g.luot && !cho) ruong.mo(.25); });
    if (nhat >= DICH) xongMan(g); else themNgoc(g);
  }
  function batDauMan(g) { nhat = 0; cho = false; ngoc = []; ruong.mo(.25); for (let i = 0; i < 4; i++) themNgoc(g); veHud(g); }

  /* hết màn: nhận thưởng hoặc trả lời để nhân đôi */
  async function xongMan(g) {
    const l = g.luot; cho = true; ngoc.forEach(o => { o.nutBam.bo(); Khoi.boHan(o); }); ngoc = []; kieu = 'vui'; await g.cho(.9); if (l !== g.luot) return; ruong.mo(0);
    g.the(`<h2>Qua màn ${man}!</h2><p>Em nhặt được <b>${DICH} xu</b>.</p><p>Muốn nhân đôi (x2)? Chọn đúng dạng thông tin cho cả 3 ví dụ.</p>`, [{ ten: 'Nhân đôi x2', lam: () => doiThuong(g, l) }, { ten: 'Bỏ qua, lấy thường', phu: 1, lam: () => sangMan(g, l) }]);
  }
  async function doiThuong(g, l) {
    kieu = 'dung'; ruong.visible = false; nv.position.set(X() - 1.53, 0, -1.5); nv.rotation.y = 0; g.khung({ tu: [X(), 5.6, 9.6], nhin: [X(), .9, -.2], rong: 9.6, muot: .8 });
    sao3 = [0, 1, 2].map(i => { const o = new THREE.Group(), r = tao('ruong'), b = chu(DANG[i], .62, { nen: MAU[i], mau: '#ffffff', vien: '#ffffff' }); r.scale.setScalar(1.75); b.position.set(0, .46, 1.35); b.rotation.x = -.5; o.add(r, b); o.r = r; r.mo(0); o.position.set(X() + (i - 1) * 3.05, 0, .2); g.goc.add(o); g.phong(o, 0, 1, .4); return o; });
    const de = D.xao(CAU).slice(0, 3); let dungHet = true;
    for (let n = 0; n < 3; n++) {
      const q = de[n]; g.bao(`Ví dụ ${n + 1}/3: <b>${q[0]}</b>`); g.noi(q[0] + '. Đây là dạng thông tin nào?');
      const c = await new Promise(r => { khoa = r; nut3 = sao3.map((o, i) => g.cham(o, () => r(i))); }); nut3.forEach(b => b.bo()); nut3 = null; khoa = null; if (l !== g.luot) return;
      const dung = c === q[1], o = sao3[q[1]], t = chu(q[0], .4, { nen: '#fff9e6', mau: '#5a3a1a', vien: '#c98a4b' }); t.position.set(X(), 3, .6); g.goc.add(t); g.keu.gan();
      sao3[c].r.mo(1); await g.den(t, [sao3[c].position.x, 1.3, .3], .5, { vong: .5 }); if (l !== g.luot) return; Khoi.boHan(t);
      if (dung) { g.keu.dung(); kieu = 'vui'; g.hat(o.position.clone().setY(1.6), { n: 22, manh: 3 }); g.bao(`Đúng rồi! <b>${q[0]}</b>: ${DANG[q[1]].toLowerCase()}`, 0, 'ok'); }
      else { dungHet = false; g.keu.sai(); kieu = 'buon'; g.lac(sao3[c]); g.chay(.9, k => { o.position.y = Math.abs(Math.sin(k * Math.PI * 2)) * .5; }, 'deu'); g.bao(`Chưa đúng. <b>${q[0]}</b>: ${DANG[q[1]].toLowerCase()}`, 0, 'ko'); o.r.mo(1); onLai.push(`${q[0]}: <b>${DANG[q[1]].toLowerCase()}</b>`); }
      await g.cho(dung ? 1.4 : 2.2); if (l !== g.luot) return; sao3.forEach(s => s.r.mo(0)); kieu = 'dung';
    }
    if (dungHet) { xu += DICH; nhan++; kieu = 'vui'; g.keu.thang(); sao3.forEach(s => { s.r.mo(1); g.hat(s.position.clone().setY(1.4), { n: 24, mau: ['#ffc21a', '#ffe98a'], manh: 4.5 }); }); g.bay('+' + DICH, nv); g.bao(`Chính xác! Thưởng x2, thêm ${DICH} xu`, 0, 'ok'); }
    else g.bao('Chưa đúng hết, em nhận thưởng thường nhé.', 0, '');
    veHud(g); await g.cho(1.8); if (l !== g.luot) return; sao3.forEach(Khoi.boHan); ruong.visible = true; g.bao(''); sangMan(g, l);
  }
  let onLai = [], nhan = 0;
  async function sangMan(g, l) {
    if (man >= MAN) { nv.position.set(X() - .95, 0, -1.7); kieu = 'vui'; ruong.mo(1); nhin(g, .8); await g.cho(1.2); if (l !== g.luot) return;
      return g.ket({ diem: xu, sao: nhan === 3 ? 3 : nhan ? 2 : 1, khen: 'Em đã đi hết ba hòn đảo!', chiTiet: nhan ? `Em nhân đôi được ${nhan} lần.` : 'Lần sau em thử nhân đôi nhé.', onLai: [...new Set(onLai)] }); }
    const a = X(); nv.position.set(a - 7.4, -.3, 4.6); kieu = 'dung'; man++; const b = X(); nhin(g, 1.6); g.bao('Lên thuyền sang đảo ' + man, 1.8); g.keu.truot();
    await g.chay(1.9, t => { const x = a - 7.6 + (b - a) * t, z = 4.6 + Math.sin(t * Math.PI) * 4.4; thuyen.position.set(x, -.55 + Math.sin(t * 20) * .06, z); thuyen.rotation.set(0, .5 - t * .5 + (t > .5 ? (t - .5) : 0), 0); nv.position.set(x + .3, -.3, z); nv.rotation.y = Math.PI / 2; }); if (l !== g.luot) return;
    Khoi.boHan(ruong); denDao(); batDauMan(g);
  }
  Khung.game({
    slug: 'bai1-game-thuong-x2', ten: 'Săn Kho Báu', lop: [3], ban2d: 'lop-3/bai1-game-thuong-x2/', nutChoi: 'Bắt đầu tìm',
    moTa: 'Đi thuyền qua ba hòn đảo tìm kho báu. Ôn Bài 1: ba dạng thông tin.',
    cachChoi: ['Chạm vào ngọc, xu, túi vàng để nhặt. Đủ 8 món là qua màn', 'Muốn thưởng x2 thì chọn đúng rương Chữ, Hình ảnh, Âm thanh cho 3 ví dụ'],
    canh: { troi: ['#2f9fe6', '#8fdcf5', '#d9f7f4'], suong: [45, 120], duoi: '#bfe0d8', sangNen: 1.8 },
    manCho(g) { man = 1; canh(g); denDao(); ruong.mo(1); kieu = 'vui'; ngoc = []; cho = true; [[0, 2.3, .4], [3, -1.6, 1], [4, .8, 1.5]].forEach(([i, x, z]) => { const v = VAT[i](); v.scale.setScalar(1.2); v.position.set(x, 0, z); g.goc.add(v); }); g.khung({ tu: [2.6, 4, 8.6], nhin: [0, 1, -1.4], rong: 6.6 }); },
    batDau(g) { man = 1; xu = 0; nhan = 0; onLai = []; sao3 = nut3 = null; canh(g); denDao(); nhin(g); batDauMan(g); },
    capNhat(g, dt) {
      if (!nv) return; nv.dien(kieu, g.t); for (const o of ngoc) { o.v.rotation.y += dt * 1.6; o.v.position.y = .12 + Math.sin(g.t * 3 + o.position.x) * .08; }
    }
  });
  window.__game = { get ngoc() { return ngoc; }, get xu() { return xu; }, get man() { return man; }, get cho() { return cho; }, get sao3() { return sao3; }, CAU, chon(i) { if (khoa) khoa(i); }, get khoa() { return !!khoa; }, get nv() { return nv; } };
})();
