(function () {
  'use strict';
  const { khoi, tao, vua, chu } = Khoi, D = Khung.D, V3 = (...a) => new THREE.Vector3(...a);
  /* Luật chép từ lop-3 và lop-4/ghep-cap-may-tinh: số cặp, bộ hình, thời gian úp lại khi lật sai */
  const TEN = { manhinh: 'Màn hình', banphim: 'Bàn phím', chuot: 'Chuột', loa: 'Loa', mayin: 'Máy in', tainghe: 'Tai nghe', laptop: 'Máy tính\nxách tay', thungmay: 'Thùng máy', usb: 'USB', webcam: 'Webcam' };
  const LUAT = { 3: { kho: Object.keys(TEN).slice(0, 8), cap: 6, up: 1.1, sao: [6, 12] }, 4: { kho: Object.keys(TEN), cap: 8, up: .8, sao: [10, 18] } };
  const DOI = { A: { ten: 'Đội A', mau: '#d9364a', dam: '#a01f35', nhat: '#f7b7bf', nv: ['hocsinhnam', { ao: '#ffd9dd', cap: '#d9364a', quan: '#8f2436' }] }, B: { ten: 'Đội B', mau: '#2a72d4', dam: '#174e9c', nhat: '#b3d2f8', nv: ['hocsinhnu', { ao: '#d6e8ff', cap: '#2a72d4', quan: '#1f57a8' }] }, M: { ten: 'Em', mau: '#6a48d0', dam: '#472ba0', nhat: '#cfc3f5', nv: ['robot', { mau: '#6a48d0' }] } };
  const BX = 1.1, BZ = 1.16, DAY = .14, HUONG = [0, .94, .34], NAM = { banphim: .75, chuot: .6, usb: .7 }, CO = { thungmay: .5, webcam: .54, laptop: .62, loa: .55, mayin: .58, tainghe: .6, manhinh: .64 };
  let ban, luat, ngang, het, mat, nguoi;

  function taoThe(g, b, k) {
    const c = DOI[b.doi], t = new THREE.Group(), la = new THREE.Group(), v = vua(tao(k), CO[k] || .7), giu = new THREE.Group();
    la.add(khoi([['hop', c.mau, [0, .035, 0], [1, .07, 1.06]], ['hop', c.dam, [0, .072, 0], [.8, .02, .86]], ['hop', '#ffffff', [0, -.035, 0], [1, .07, 1.06]]]));
    const h = chu('?', .62, { mau: '#ffffff', vuong: 1 }); h.rotation.x = -Math.PI / 2; h.position.y = .09; la.add(h);
    const n = chu(TEN[k], TEN[k].includes('\n') ? .19 : .23, { mau: '#241d4f', le: .02 }), w = new THREE.Group(); if (n.userData.rong > .94) n.scale.setScalar(.94 / n.userData.rong); n.rotation.x = -Math.PI / 2; n.position.set(0, .075, TEN[k].includes('\n') ? .3 : .37); w.rotation.z = Math.PI; w.add(n); la.add(w);
    const vien = khoi([['hop', '#2fb562!', [0, -.02, 0], [1.1, .05, 1.16]]]); vien.visible = false;
    giu.add(v); t.y0 = NAM[k] ? .3 : .17; giu.position.set(0, t.y0, -.12); giu.rotation.x = NAM[k] || -.15; giu.visible = false; giu.scale.setScalar(.01); la.position.y = DAY / 2;
    t.add(la, giu, vien); Object.assign(t, { la, giu, vien, k, b, mo: false, xong: false }); g.goc.add(t); g.cham(t, () => lat(g, t)); return t;
  }
  const xoay = (g, t, len) => g.chay(.28, q => { const a = len ? q : 1 - q; t.la.rotation.z = Math.PI * a; t.la.position.y = DAY / 2 + Math.sin(q * Math.PI) * .55; t.giu.visible = a > .5; t.giu.scale.setScalar(Math.max(.01, a * 2 - 1)); });

  /** Xếp chỗ hai bàn thẻ: màn ngang để cạnh nhau, màn dọc để trên dưới. */
  function xep(g) {
    ngang = innerWidth > innerHeight; const hai = ban.length === 2, cap = luat.cap, cot = !hai && !ngang && cap === 6 ? 3 : 4, hang = cap * 2 / cot, w = cot * BX, d = hang * BZ;
    if (mat) Khoi.boHan(mat); mat = new THREE.Group(); g.goc.add(mat);
    const W = hai && ngang ? w * 2 + 1 : w, DD = hai && !ngang ? d * 2 + .5 : d;
    mat.add(khoi([['hop', '#c98d50', [0, -.32, 0], [W + 1.5, .4, DD + 1]], ['hop', '#a86f3c', [0, -.6, 0], [W + 1.1, .3, DD + .6]], ['hop', '#8fc9c0', [0, -3.4, 0], [60, .2, 60]], ...[-1, 1].flatMap(x => [-1, 1].map(z => ['hop', '#a86f3c', [x * (W / 2 + .3), -2, z * (DD / 2 + .1)], [.4, 2.8, .4]]))]));
    ban.forEach((b, i) => {
      const x = hai && ngang ? (i ? 1 : -1) * (w / 2 + .5) : 0, z = hai && !ngang ? (i ? 1 : -1) * (d / 2 + .25) : 0, c = DOI[b.doi];
      mat.add(khoi([['hop', c.dam, [x, -.14, z], [w + .3, .08, d + .24]], ['hop', c.nhat, [x, -.12, z], [w + .16, .08, d + .1]]]));
      b.the.forEach((t, j) => t.position.set(x + (j % cot - (cot - 1) / 2) * BX, -.06, z + ((j / cot | 0) - (hang - 1) / 2) * BZ));
      const n = nguoi[i], doc2 = hai && !ngang; n.visible = !doc2; n.position.set(x, -1.45, -d / 2 - 1.25); n.scale.setScalar(1.15); n.rotation.set(-.35, 0, 0);
    });
    g.vungBong(0, 0, Math.max(W, DD) * .75 + 1); khop(g, W + .3, DD + .24, !(hai && !ngang), ngang || hai ? 58 : 100);
  }
  /** Tìm chỗ đặt máy quay để cả bàn (và người đứng sau bàn) vừa khít phần màn hình dưới thanh điểm. */
  function khop(g, w, d, coNguoi, tren) {
    let rong = w * .8, z = 0; const goc4 = [-1, 1].flatMap(x => [-1, 1].map(y => V3(x * w / 2, 0, y * d / 2))), dau = coNguoi ? [V3(0, 1.05, -d / 2 - 1.75)] : [];
    for (let i = 0; i < 40; i++) {
      g.khung({ tu: [0, HUONG[1] * 3, HUONG[2] * 3 + z], nhin: [0, 0, z], rong });
      const p = goc4.map(v => g.manHinh(v)), t = Math.min(...p.concat(dau.map(v => g.manHinh(v))).map(q => q[1])), b = Math.max(...p.map(q => q[1])), x = Math.max(...p.map(q => q[0])), k = Math.max((x - innerWidth / 2) / (innerWidth / 2 - 8), (b - t) / (innerHeight - tren - 10)), lech = (t + b) / 2 - (tren + innerHeight - 10) / 2;
      if (Math.abs(k - 1) < .005 && Math.abs(lech) < 2) break; rong *= 1 + (k - 1) * .8; z += lech / (innerWidth / rong) * .8;
    }
  }
  function veHud(g) {
    if (ban.length === 1) g.hud({ diem: ban[0].ghep * 10, buoc: [ban[0].ghep, luat.cap], muc: { 'Lật sai': ban[0].sai } });
    else g.hud({ muc: Object.fromEntries(ban.map(b => [`<b style="color:${DOI[b.doi].mau};font-size:1.2em">${DOI[b.doi].ten}</b>`, b.ghep + '/' + luat.cap])) });
  }
  async function lat(g, t) {
    const b = t.b, l = g.luot; if (het || b.khoa || t.mo || t.xong) return;
    t.mo = true; b.mo.push(t); g.keu.cham(); if (b.mo.length === 2) b.khoa = true; const hai = b.mo.slice();
    await xoay(g, t, true); if (l !== g.luot || hai.length < 2) return;
    if (hai[0].k === hai[1].k) {
      b.ghep++; b.mo = []; b.khoa = false; hai.forEach(x => { x.xong = true; x.vien.visible = true; }); veHud(g); if (het) return;
      g.keu.dung(); g.bay('+10', t); const n = nguoi[ban.indexOf(b)]; n.vuiToi = g.t + 1.1;
      hai.forEach(x => { g.hat(x.position.clone().setY(.4), { n: 12, manh: 2.6, to: .1 }); g.chay(.5, q => { x.giu.position.y = x.y0 + Math.sin(q * Math.PI) * .4; x.giu.rotation.y = q * Math.PI * 2; }); });
      if (b.ghep === luat.cap) ve(g, b);
    } else {
      b.sai++; veHud(g); if (!het) g.keu.sai(); hai.forEach(x => g.lac(x.la)); await g.cho(luat.up); if (l !== g.luot) return;
      hai.forEach(x => { x.mo = false; xoay(g, x, false); }); b.mo = []; b.khoa = false;
    }
  }
  async function ve(g, b) {                                // một bàn đã ghép hết
    het = true; const l = g.luot, i = ban.indexOf(b), kia = ban[1 - i], m = luat.sao; nguoi[i].vuiToi = 1e9; g.keu.thang(); await g.cho(1.5); if (l !== g.luot) return;
    const sao = b.sai <= m[0] ? 3 : b.sai <= m[1] ? 2 : 1;
    g.ket({ diem: luat.cap * 10, sao, khen: kia ? `${DOI[b.doi].ten} thắng!` : ['', 'Em đã ghép đủ các cặp!', 'Giỏi lắm! Em nhớ tốt đấy.', 'Trí nhớ siêu quá!'][sao],
      chiTiet: kia ? `<br>${DOI[b.doi].ten} về đích trước, lật sai ${b.sai} lần. ${DOI[kia.doi].ten} ghép được ${kia.ghep}/${luat.cap} cặp.` : `Lật sai ${b.sai} lần.` });
  }
  function dung(g, doi) {
    luat = LUAT[g.lop]; het = false; mat = null; const ks = D.xao(luat.kho).slice(0, luat.cap);     // hai đội cùng một bộ hình
    ban = doi.map(d => { const b = { doi: d, mo: [], khoa: false, ghep: 0, sai: 0 }; b.the = D.xao([...ks, ...ks]).map(k => taoThe(g, b, k)); return b; });
    nguoi = doi.map(d => { const n = tao(...DOI[d].nv); n.vuiToi = 0; g.goc.add(n); return n; }); xep(g);
  }
  Khung.game({
    slug: 'ghep-cap-may-tinh', ten: 'Ghép Cặp Bộ Phận Máy Tính', lop: [3, 4], ban2d: 'lop-3/ghep-cap-may-tinh/',
    cheDo: [{ id: 'mot', ten: 'Một mình' }, { id: 'hai', ten: 'Hai đội thi' }],
    moTa: 'Lật thẻ, nhớ chỗ và ghép hai thẻ có cùng một thiết bị.',
    cachChoi: ['Lớp 3 ghép 6 cặp, lớp 4 ghép 8 cặp', 'Lật sai thì hai thẻ úp lại, em nhớ chỗ nhé', 'Hai đội thi: đội nào ghép đủ trước thì thắng'],
    canh: { troi: ['#8fc9c0', '#8fc9c0'], suong: null, duoi: '#c9b8a0', nang: 1.7 },
    manCho(g) { dung(g, ['M']); ban[0].the.forEach((t, i) => { if (i % 3 === 0) { t.la.rotation.z = Math.PI; t.giu.visible = true; t.giu.scale.setScalar(1); } }); },
    batDau(g) { dung(g, g.cheDo === 'hai' ? ['A', 'B'] : ['M']); veHud(g); },
    capNhat(g) { if (ngang !== innerWidth > innerHeight) xep(g); nguoi.forEach(n => n.dien(n.vuiToi > g.t ? 'vui' : 'dung', g.t)); }
  });
  window.__game = { get ban() { return ban; }, get luat() { return luat; }, lat: t => lat(Thu.g, t) };
})();
