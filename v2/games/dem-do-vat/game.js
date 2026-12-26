(function () {
  'use strict';
  const { khoi, tao, vua, chu } = Khoi, D = Khung.D, { doc, vuaKhung, khiDoiCo } = Chung, PI = Math.PI;
  const MAN = 15, DEN = '#2c2f45';
  const mat = (y, z, x = .13, k = .09) => [-1, 1].map(s => ['hop', DEN, [s * x, y, z], [k, k * 1.3, .04]]);
  /* 10 đồ vật của bản 2D, dựng thành đồ chơi gỗ, mặt quay về +z */
  const VAT = [
    ['ngôi sao', () => tao('sao')],
    ['mặt trời', () => khoi([['tru', '#ff9a1f', [0, .5, 0], [.62, .2, .62], [PI / 2, 0, 0]], ...Array.from({ length: 8 }, (_, i) => { const a = i * PI / 4; return ['chop', '#ffd23b', [Math.sin(a) * .43, .5 + Math.cos(a) * .43, 0], [.2, .24, .16], [0, 0, -a]]; }), ...mat(.55, .11), ['hop', DEN, [0, .4, .11], [.2, .04, .03]], ['hop', DEN, [-.11, .43, .11], [.04, .05, .03]], ['hop', DEN, [.11, .43, .11], [.04, .05, .03]]])],
    ['bông hoa', () => tao('hoa')],
    ['bong bóng', () => khoi([['cau', '#e8354a', [0, .68, 0], [.62, .72, .62]], ['non', '#b81f35', [0, .3, 0], [.14, .12, .14]], ['cau', '#ffb3bd', [-.14, .85, .22], [.14, .16, .08]], ['hop', '#ffffff', [.02, .14, 0], [.03, .28, .03], [0, 0, .12]]])],
    ['máy bay', () => khoi([['hop', '#ffffff', [0, .42, 0], [1, .24, .24]], ['non', '#e8354a', [.6, .42, 0], [.24, .22, .24], [0, 0, -PI / 2]], ['hop', '#3f8cff', [.03, .3, .24], [.3, .07, .42], [.5, 0, 0]], ['hop', '#3f8cff', [.03, .56, -.2], [.26, .07, .4], [.5, 0, 0]], ['hop', '#e8354a', [-.42, .64, 0], [.18, .3, .07]], ...[-.18, .06, .3].map(x => ['hop', '#7fd4ff', [x, .47, .125], [.13, .11, .02]])])],
    ['quả táo', () => tao('tao')],
    ['con mèo', () => khoi([['hop', '#f39a3d', [0, .22, 0], [.46, .42, .36]], ['hop', '#ffe3c2', [0, .2, .18], [.26, .3, .03]], ['hop', '#f39a3d', [0, .64, .04], [.6, .46, .42]], ['chop', '#f39a3d', [-.2, .95, .04], [.2, .22, .16]], ['chop', '#f39a3d', [.2, .95, .04], [.2, .22, .16]], ...mat(.68, .26, .15), ['hop', '#ff7f95', [0, .58, .26], [.08, .06, .04]], ...[-1, 1].map(s => ['hop', '#ffffff', [s * .23, .55, .26], [.16, .03, .03]]), ['hop', '#d97f25', [.32, .34, -.08], [.12, .44, .12], [0, 0, -.35]]])],
    ['con bướm', () => khoi([['hop', '#5b3a8c', [0, .48, 0], [.12, .66, .14]], ...[-1, 1].flatMap(s => [['tru', '#a45cff', [s * .3, .66, 0], [.48, .09, .46], [PI / 2, 0, 0]], ['tru', '#ff8fc4', [s * .25, .3, 0], [.38, .09, .36], [PI / 2, 0, 0]], ['tru', '#ffe066', [s * .3, .66, .05], [.2, .06, .2], [PI / 2, 0, 0]], ['hop', '#5b3a8c', [s * .1, .92, 0], [.035, .24, .035], [0, 0, -s * .4]]])])],
    ['con cá', () => khoi([['cau', '#2f9be8', [.06, .42, 0], [.8, .56, .36]], ['chop', '#1670b8', [-.45, .42, 0], [.46, .3, .14], [0, 0, -PI / 2]], ['chop', '#1670b8', [.04, .74, 0], [.3, .2, .1]], ['cau', '#ffffff', [.27, .5, .13], [.17, .17, .1]], ['cau', DEN, [.29, .5, .18], [.09, .09, .05]], ['hop', '#ffc21a', [.0, .4, .17], [.08, .3, .05]], ['hop', '#ffc21a', [-.16, .4, .15], [.07, .24, .05]]])],
    ['cầu vồng', () => khoi([...['#e8354a', '#ff9f1c', '#ffd23b', '#36b567', '#3f8cff'].flatMap((m, k) => Array.from({ length: 11 }, (_, i) => { const a = PI * i / 10, r = .56 - k * .085; return ['hop', m, [Math.cos(a) * r, .14 + Math.sin(a) * r, 0], [.09, r * .34, .16], [0, 0, a]]; })), ...[-1, 1].flatMap(s => [['cau', '#ffffff', [s * .39, .13, .03], [.34, .26, .3]], ['cau', '#ffffff', [s * .55, .1, .03], [.24, .2, .26]]])])]
  ];
  const O = 1.12, OT = .98, SANG = () => doc() ? [0, 1.5, .62] : [0, 1.2, .8], NGA = () => doc() ? -.95 : -.75, CO = v => (doc() ? .9 : 1) * (v[0] === 'máy bay' || v[0] === 'cầu vồng' ? 1.08 : .98);
  let man, diem, sai, can, vat, mon, toa, bienDem, bo, xong, bat = null, dauTau;
  const luoi = () => doc() ? { c: 4, r: 6, tc: 5, tr: 3 } : { c: 8, r: 3, tc: 8, tr: 2 };
  const zToa = () => { const l = luoi(); return l.r * O / 2 + l.tr * OT / 2 + .55; };
  const choSan = i => { const l = luoi(); return [(i % l.c - (l.c - 1) / 2) * O, .06, ((i / l.c | 0) - (l.r - 1) / 2) * O]; };
  const choToa = i => { const l = luoi(); return [(i % l.tc - (l.tc - 1) / 2) * OT, .56, zToa() + ((i / l.tc | 0) - (l.tr - 1) / 2) * OT]; };

  function khungHinh(g, muot) {
    const l = luoi(), a = l.c * O / 2, z0 = -l.r * O / 2, z1 = zToa() + l.tr * OT / 2 + .45, b = Math.max(a, l.tc * OT / 2 + .2), p = doc() ? 0 : 1.9;
    vuaKhung(g, [[-b, 0, z0], [b, 0, z0], [-b, .9, z0], [b, .9, z0], [-b, 0, z1], [b + p, 0, z1]], SANG(), { duoi: doc() ? 64 : 10, tren: 116 }, muot); g.vungBong(0, 0, doc() ? 7 : 7.5);
  }
  function phong(g) {
    const R = g.goc, l = luoi(), z = zToa(), w = l.c * O + .5, h = l.r * O + .35, ds = [];
    for (let i = -9; i <= 9; i++) ds.push(['hop', i % 2 ? '#e9c79a' : '#e2bb89', [i * 1.9, -.12, 0], [1.88, .2, 34]]);
    ds.push(['hop', '#1f8f86', [0, -.01, 0], [w, .06, h]], ['hop', '#f6e7c8', [0, .015, 0], [w - .3, .05, h - .3]], ['hop', '#2fb3a7', [0, .03, 0], [w - .46, .05, h - .46]]);
    for (const s of [-1, 1]) ds.push(['hop', '#9aa3b8', [0, .1, z + s * l.tr * OT * .32], [44, .1, .1]]);
    for (let i = -20; i <= 20; i++) ds.push(['hop', '#96633a', [i * .95, .02, z], [.3, .07, l.tr * OT * .64 + .7]]);
    R.add(khoi(ds));
    const khi = [['#e8354a', 'A'], ['#3f8cff', 'B'], ['#ffc21a', 'C']], x = w / 2 + 1.1;
    khi.forEach(([m, c], i) => { for (const s of [-1, 1]) { const o = khoi([['hop', m, [0, .4, 0], [.8, .8, .8]], ['hop', '#fff7e6', [0, .4, .39], [.6, .6, .04]]]), t = chu(c, .55, { mau: m }); t.position.set(0, .42, .42); o.add(t); o.position.set(s * (x + (i % 2) * .5), i === 2 ? .8 : 0, -h / 2 + .4 + i % 2 * 1); if (i === 2) o.position.set(s * (x + .1), .8, -h / 2 + .45); o.rotation.y = s * -.3 + i * .1; R.add(o); } });
  }
  function dungToa(g) {
    const l = luoi(), w = l.tc * OT + .3, d = l.tr * OT + .25, ds = [['hop', '#d9364a', [0, .43, 0], [w, .2, d]], ['hop', '#e4f3ff', [0, .53, 0], [w - .16, .05, d - .16]]];
    for (const s of [-1, 1]) { ds.push(['hop', '#ffc21a', [s * w / 2, .62, 0], [.12, .36, d]]); for (const x of [-.36, .36]) ds.push(['tru', '#3d2c9e', [x * w, .3, s * (d / 2 - .06)], [.56, .14, .56], [PI / 2, 0, 0]], ['tru', '#ffc21a', [x * w, .3, s * (d / 2)], [.24, .14, .24], [PI / 2, 0, 0]]); }
    ds.push(['hop', '#ffc21a', [0, .62, -d / 2], [w, .36, .12]], ['hop', '#8892a8', [w / 2 + .25, .4, 0], [.5, .1, .16]]);
    const t = new THREE.Group(); t.add(khoi(ds)); t.position.z = zToa();
    dauTau = khoi([['hop', '#2f6fe0', [.85, .55, 0], [1.5, .4, 1.05]], ['tru', '#3f8cff', [1.1, .98, 0], [.8, .95, .8], [0, 0, PI / 2]], ['hop', '#e8354a', [.4, 1.2, 0], [.62, .95, 1]], ['hop', '#ffc21a', [.4, 1.72, 0], [.84, .12, 1.2]], ['hop', '#c9f0ff', [.4, 1.35, .5], [.36, .36, .04]], ['tru', '#3d2c9e', [1.35, 1.5, 0], [.24, .4, .24]], ['tru', '#ffc21a', [1.35, 1.72, 0], [.36, .1, .36]], ['cau', '#ffe066!', [1.62, .98, 0], [.26, .3, .3]], ...[-1, 1].flatMap(s => [.45, 1.2].map(x => ['tru', '#3d2c9e', [x, .34, s * .54], [.62, .14, .62], [PI / 2, 0, 0]]))]);
    dauTau.position.x = w / 2 + .3; t.add(dauTau); g.goc.add(t); return t;
  }
  function veDem() {
    if (bienDem) Khoi.boHan(bienDem); const l = luoi(), n = mon.filter(m => m.trong).length;
    bienDem = chu(`${n} / ${can}`, .62, { nen: '#ffffff', vien: '#d9364a', mau: n === can ? '#16803f' : '#3d2c9e' }); bienDem.position.set(0, .5, l.tr * OT / 2 + .42); bienDem.rotation.x = -.85; toa.add(bienDem);
  }
  const ten = () => vat[0], loi = () => `Kéo ${can} ${ten()} lên toa tàu`;
  const doc1 = g => g.noi(loi());
  const veHud = g => g.hud({ diem, buoc: [man - 1, MAN] });

  function moMan(g) {
    xong = false; can = D.nguyen(5, 15); vat = D.chon(VAT.filter(v => !vat || v[0] !== vat[0]));
    const ds = Array(can).fill(vat).map(v => [v, 1]);
    D.xao(VAT.filter(v => v !== vat)).slice(0, D.nguyen(2, 3)).forEach(v => { for (let k = D.nguyen(2, 3); k--;) ds.push([v, 0]); });
    dung(g, D.xao(ds).map(([v, dung], i) => ({ v, dung, trong: false, i })));
  }
  /** Dựng tấm thảm, toa tàu và đồ vật từ danh sách ds (dùng lại khi xoay màn hình). */
  function dung(g, ds, vao = true) {
    [...g.goc.children].forEach(Khoi.boHan); if (mon) mon.forEach(m => m.k && m.k.bo()); bienDem = null; phong(g); toa = dungToa(g); mon = ds;
    const cho = D.xao(Array.from({ length: 24 }, (_, i) => i));
    bo = tao('robot'); bo.visible = false; bo.scale.setScalar(1.5); bo.position.set(0, .06, 0); g.goc.add(bo);
    let n = 0; mon.forEach((m, i) => {
      m.o = vua(m.v[1](), CO(m.v)); m.o.rotation.x = NGA(); if (vao || m.san === undefined) m.san = cho[i]; g.goc.add(m.o);
      m.o.position.set(...(m.trong ? choToa(m.cho = n++) : choSan(m.san)));
      m.k = Chung.keo(g, m.o, { mat: 'san', nang: .55, khiTha() { tha(g, m); } });
      if (vao) g.phong(m.o, .01, 1, .3);
    });
    veDem(); khungHinh(g); veHud(g); g.bao(loi());
    if (vao && man > 1) { const x = toa.position.x; toa.position.x = -14; g.chay(.8, t => { toa.position.x = -14 + (x + 14) * t; }, 'ra'); }
    if (vao) doc1(g);
  }
  function tha(g, m) {
    if (xong) return; const l = luoi(), p = m.o.position, vaoToa = Math.abs(p.x) < l.tc * OT / 2 + .7 && Math.abs(p.z - zToa()) < l.tr * OT / 2 + .55, ve = () => m.o.userData.ve();
    const dat = (q, trong) => { m.trong = trong; m.o.userData.cho.set(...q); ve(); veDem(); };
    if (m.trong) { if (vaoToa) return ve(); dat(choSan(m.san), false); g.keu.sai(); return; }
    if (!vaoToa) return ve();
    if (!m.dung) { sai++; g.keu.sai(); g.noi('Chưa đúng, đây là ' + m.v[0]); g.bao('Đây là ' + m.v[0], 1.6, 'ko'); const l0 = g.luot, m0 = man; ve(); setTimeout(() => { if (l0 === g.luot && m0 === man && !xong && g.dangChoi) g.bao(loi()); }, 1700); return; }
    const co = new Set(mon.filter(x => x.trong).map(x => x.cho)); let i = 0; while (co.has(i)) i++; m.cho = i; dat(choToa(i), true); g.keu.gan(); g.hat(choToa(i), { n: 6, manh: 1.6, to: .09 });
    const n = mon.filter(x => x.trong).length; if (n === can) thang(g); else g.noi(String(n));
  }
  async function thang(g) {
    xong = true; mon.forEach(m => m.k.bo()); const l = g.luot; diem += 10; g.keu.thang(); bo.visible = true; g.phong(bo, .01, 1.7, .45); g.luuVan({ man: man + 1, diem, sai });
    g.hud({ diem, buoc: [man, MAN] }); g.bay('+10', [0, 1.5, 0]); g.hat([0, 1.6, 0], { n: 50, manh: 5 }); g.bao(`Chính xác! ${can} ${ten()}`, 0, 'ok');
    const n = g.noi(`Chính xác! Em đã đếm đúng ${can} ${ten()}.`); await g.cho(1.5); await n; if (l !== g.luot) return;
    const tr = mon.filter(m => m.trong).map(m => m.o); tr.forEach(o => toa.attach(o)); mon.filter(m => !m.trong).forEach(m => g.phong(m.o, 1, 0, .3, 'vao')); g.phong(bo, 1.7, 0, .3, 'vao'); g.keu.nhay();
    await g.chay(1, t => { toa.position.x = t * 17; }, 'vao'); if (l !== g.luot) return;
    if (man >= MAN) return g.ket({ diem, sao: sai <= 3 ? 3 : sai <= 8 ? 2 : 1, khen: 'Em đã chất đồ lên cả 15 chuyến tàu!', chiTiet: sai ? `Có ${sai} lần kéo nhầm đồ vật.` : 'Em không kéo nhầm lần nào.' });
    man++; moMan(g);
  }
  Khung.game({
    slug: 'dem-do-vat', ten: 'Đếm Đồ Vật', lop: [1], ban2d: 'lop-1/dem-do-vat/', coVanDo: true, nutChoi: 'Bắt đầu đếm',
    moTa: 'Đếm đúng số đồ chơi rồi chất lên toa tàu.', cachChoi: ['Nghe xem cần kéo mấy đồ vật', 'Kéo từng cái lên toa tàu', 'Đủ số là tàu chạy'],
    canh: { troi: ['#ffe9c4', '#ffe9c4'], suong: null, duoi: '#d8b48a', sangNen: 1.8 },
    manCho(g) { khiDoiCo(null); mon = null; vat = VAT[0]; can = 7; phong(g); toa = dungToa(g); VAT.forEach((v, i) => { const o = vua(v[1](), CO(v)); o.rotation.x = NGA(); o.position.set(...choSan(doc() ? i + 4 : [3, 4, 5, 6, 7, 11, 12, 13, 14, 15][i])); g.goc.add(o); }); g.khung({ tu: [0, 9, 8], nhin: [0, 0, doc() ? -1.4 : .7], rong: doc() ? 6.6 : 9.4 }); },
    batDau(g, vd) { mon = null; vat = null; man = vd ? vd.man : 1; diem = vd ? vd.diem : 0; sai = vd ? vd.sai : 0; g.nut('Nghe lại', () => doc1(g), 'trai');
      if (man > MAN) { man = MAN; return g.ket({ diem, sao: sai <= 3 ? 3 : sai <= 8 ? 2 : 1, khen: 'Em đã chất đồ lên cả 15 chuyến tàu!' }); } moMan(g);
      let d = doc(); khiDoiCo(() => { if (!g.dangChoi) return; if (d !== doc() && !xong) { d = doc(); dung(g, mon, false); } else khungHinh(g); }); },
    capNhat(g) { if (bo && bo.visible) bo.dien('vui', g.t); }
  });
  window.__game = { get mon() { return mon; }, get can() { return can; }, get man() { return man; }, get diem() { return diem; }, set man(v) { man = v; }, get sai() { return sai; }, choToa, zToa, tha: (g, m) => { m.o.position.set(0, .6, zToa()); tha(g, m); } };
})();
