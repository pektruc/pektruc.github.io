(function () {
  'use strict';
  const { khoi, tao, chu } = Khoi, T = THREE, D = Khung.D, { doc, vuaKhung, khiDoiCo, chieu, dinh, day, vanh, phang, gop, dam } = Chung, PI = Math.PI;
  const MAU = MAU_GHEP, LOAI = LOAI_HINH, SON = MAU_SON, DAY = .2, HUT = .78, Z0 = .34, hoa = s => s[0].toUpperCase() + s.slice(1);
  const KHEN = ['Đúng rồi!', 'Giỏi quá!', 'Tuyệt vời!', 'Hay lắm!', 'Chính xác!', 'Siêu quá!'];

  /* ---------- hình học ---------- */
  /** Đỉnh của mảnh p, tính từ tâm p.x p.y, đơn vị mét, y hướng lên. */
  function dinhManh(p) { if (p.t === 'c') return dinh('tron', p.r / 50); if (p.t !== 't') return dinh('vuong', p.w / 100, p.h / 100, .1); const d = p.p.map(([x, y]) => [(x - p.x) / 100, (p.y - y) / 100]), s = (d[1][0] - d[0][0]) * (d[2][1] - d[0][1]) - (d[1][1] - d[0][1]) * (d[2][0] - d[0][0]); return s < 0 ? d.reverse() : d; }
  const hopBao = p => { const d = dinhManh(p), x = d.map(q => q[0]), y = d.map(q => q[1]); return { x0: Math.min(...x), x1: Math.max(...x), y0: Math.min(...y), y1: Math.max(...y) }; };
  /** Hai mảnh cùng chữ ký thì đổi chỗ cho nhau được. */
  const kyHieu = p => p.t === 'c' ? 'c' + p.r : p.t === 't' ? 't' + p.p.map(q => Math.round(q[0] - p.x) + ':' + Math.round(q[1] - p.y)).sort().join('|') : p.t + p.w + 'x' + p.h;
  const nam = (p, x, y) => { const a = (x - p.x) / 100, b = (p.y - y) / 100, d = dinhManh(p); let k = false; for (let i = 0, j = d.length - 1; i < d.length; j = i++) if ((d[i][1] > b) !== (d[j][1] > b) && a < (d[j][0] - d[i][0]) * (b - d[i][1]) / (d[j][1] - d[i][1]) + d[i][0]) k = !k; return k; };
  MAU.forEach(m => { m.manh.forEach((p, i) => { p.b = hopBao(p); p.ky = kyHieu(p); p.lop = 0; m.manh.slice(0, i).forEach(q => { const dx = (p.x - q.x) / 100, dy = (q.y - p.y) / 100, e = .02; if (p.b.x0 + dx < q.b.x1 - e && p.b.x1 + dx > q.b.x0 + e && p.b.y0 + dy < q.b.y1 - e && p.b.y1 + dy > q.b.y0 + e) p.lop = Math.max(p.lop, q.lop + 1); }); p.z = p.lop * (DAY + .01); }); });
  const matTren = (m, x, y) => Math.max(0, ...m.manh.filter(p => nam(p, x, y)).map(p => p.z + DAY));
  /** Trang trí của mẫu (mắt, miệng, cửa sổ...), gốc toạ độ ở giữa khung 600 x 400. Trả về {tinh, banh, khoiBay}. */
  function trangTri(m) {
    const X = x => (x - 300) / 100, Y = y => (200 - y) / 100, ds = [], g = new T.Group(), banh = [], khoiBay = [];
    for (const k of m.tt) {
      if (k[0] === 'o') { const z = matTren(m, k[1], k[2]) + (k[5] ? .05 : 0), r = k[3] / 50; ds.push(['tru', k[4], [X(k[1]), Y(k[2]), z + .02], [r, .06, r], [PI / 2, 0, 0]]); }
      else if (k[0] === 'h') ds.push(['hop', k[5], [X(k[1]), Y(k[2]), matTren(m, k[1], k[2]) + .02], [k[3] / 100, k[4] / 100, .06]]);
      else if (k[0] === 'v') k[1].slice(1).forEach((b, i) => { const a = k[1][i], x = X(b[0]) - X(a[0]), y = Y(b[1]) - Y(a[1]), w = k[2] / 100, z = Math.max(.1, matTren(m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)); ds.push(['hop', k[3], [X((a[0] + b[0]) / 2), Y((a[1] + b[1]) / 2), z + .02], [Math.hypot(x, y) + w * .7, w * 1.2, .05], [0, 0, Math.atan2(y, x)]]); });
      else if (k[0] === 'q') { const q = khoi([['tru', '#cbd5e1', [0, 0, 0], [.27, .06, .27], [PI / 2, 0, 0]], ['hop', '#475569', [0, 0, .035], [.24, .04, .02]], ['hop', '#475569', [0, 0, .035], [.04, .24, .02]]]); q.position.set(X(k[1]), Y(k[2]), matTren(m, k[1], k[2]) + .03); banh.push(q); g.add(q); }
      else { const q = khoi([['cau', '#eef2f8', [0, 0, 0], [k[3] / 45, k[3] / 45, k[3] / 45]]]); q.position.set(X(k[1]), Y(k[2]), .15); q.userData.y = q.position.y; khoiBay.push(q); g.add(q); }
    }
    if (ds.length) g.add(khoi(ds)); return { g, banh, khoiBay };
  }
  const vienCua = c => dam(c === '#ffffff' ? '#cbd5e1' : c, -.38);
  /** Cả mẫu đã lắp và tô màu gốc, gộp một khối (dùng cho kệ trưng bày). */
  function mauNho(m) { const g = new T.Group(); g.add(gop(m.manh.flatMap(p => { const d = dinhManh(p), o = [(p.x - 300) / 100, (200 - p.y) / 100, p.z]; return [[day(d, DAY), p.col, o], [vanh(d, .035, .02), vienCua(p.col), [o[0], o[1], o[2] + DAY - .012]]]; }))); g.add(trangTri(m).g); return g; }

  /* ---------- cảnh trong khung sân khấu: toạ độ 600 x 400 ---------- */
  function phongCanh(k) {
    const X = x => (x - 300) / 100, Y = y => (400 - y) / 100, r = [], H = (m, x, y, w, h, z = .06, d = .06, q = 0) => r.push(['hop', m, [X(x), Y(y), z], [w / 100, h / 100, d], [0, 0, q]]), O = (m, x, y, a, z = .06, d = .08) => r.push(['tru', m, [X(x), Y(y), z], [a / 50, d, a / 50], [PI / 2, 0, 0]]);
    const may = (x, y, s) => { O('#ffffff', x, y, 18 * s, .1); O('#ffffff', x + 22 * s, y - 10 * s, 22 * s, .11); O('#ffffff', x + 46 * s, y, 17 * s, .1); H('#ffffff', x + 23 * s, y + 9 * s, 50 * s, 16 * s, .1); };
    const nang = (x, y) => { for (let i = 0; i < 12; i++) { const a = i * PI / 6; H('#fbbf24', x + 50 * Math.cos(a), y - 50 * Math.sin(a), 16, 6, .06, .06, a); } O('#fde047', x, y, 34, .08); };
    const bong = (x, y, m) => { H('#16a34a', x, y + 14, 5, 28, .22); for (let i = 0; i < 5; i++) { const a = i * 1.2566; O(m, x + 8 * Math.cos(a), y + 8 * Math.sin(a), 6.5, .24); } O('#fde047', x, y, 5, .27); };
    const doi = (m, y, z) => { for (let i = 0; i < 5; i++) O(m, 86 + i * 107, y + 105 - (i % 2) * 14, 84, z, .06); };
    const nen = { vuon: '#a5dcfb', nuoc: '#2aa9c4', troi: '#a9d3fb', vutru: '#2a2263', bien: '#a5dcfb', duong: '#a5dcfb' }[k]; H(nen, 300, 200, 600, 400, 0, .06);
    if (k === 'vuon') { nang(525, 65); may(50, 60, 1); may(380, 40, .75); H('#4cc36c', 300, 378, 600, 46, .16, .3); H('#86dc93', 300, 358, 600, 14, .12, .2); bong(60, 340, '#f472b6'); bong(110, 352, '#fb923c'); bong(500, 342, '#a78bfa'); bong(550, 354, '#f472b6'); bong(455, 356, '#facc15'); }
    if (k === 'nuoc') { H('#49c0d6', 120, 200, 46, 398, .035, .02, 0); H('#49c0d6', 310, 200, 34, 398, .035, .02, 0); H('#49c0d6', 515, 200, 46, 398, .035, .02, 0); [[40, '#22c55e'], [80, '#16a34a'], [520, '#22c55e'], [560, '#15803d'], [150, '#16a34a']].forEach(([x, c]) => { for (let i = 0; i < 6; i++) H(c, x + (i % 2 ? 6 : -6), 370 - i * 27, 10, 34, .12, .08, (i % 2 ? 1 : -1) * .4); }); H('#fde08a', 300, 385, 600, 30, .16, .3); O('#f9a8d4', 430, 372, 9, .28); O('#fdba74', 110, 374, 8, .28); [[30, 120, 8], [95, 60, 6], [180, 40, 9], [500, 90, 9], [560, 50, 6], [540, 170, 7], [60, 210, 6]].forEach(([x, y, a]) => { O('#ffffff', x, y, a, .05); O('#5fcbe0', x, y, a * .72, .065); }); }
    if (k === 'troi') { nang(80, 70); may(400, 60, 1.2); may(470, 320, .9); may(30, 260, .8); may(230, 360, .7); }
    if (k === 'vutru') { for (let i = 0, s = 42; i < 40; i++) { s = s * 16807 % 2147483647; const x = s % 590 + 5; s = s * 16807 % 2147483647; const y = s % 390 + 5; r.push(['cau8', '#ffffff!', [X(x), Y(y), .05], [.035 + i % 3 * .015, .035 + i % 3 * .015, .03]]); } O('#fb923c', 500, 300, 46, .1, .12); O('#fdba74', 485, 285, 10, .15); O('#fdba74', 515, 318, 7, .15); H('#fde68a', 500, 300, 160, 9, .18, .04, .3); O('#fef9c3', 95, 85, 34, .08); O('#e9dfa0', 84, 78, 8, .1); O('#e9dfa0', 106, 98, 6, .1); }
    if (k === 'bien') { nang(520, 70); may(60, 70, 1.1); may(200, 40, .8); H('#2f9fe0', 300, 345, 600, 112, .12, .2); for (let i = 0; i < 10; i++) O('#2f9fe0', 30 + i * 60, 298, 24, .12, .2); H('#1b7fc0', 300, 375, 600, 50, .2, .3); for (let i = 0; i < 9; i++) O('#1b7fc0', 34 + i * 67, 360, 22, .2, .3); }
    if (k === 'duong') { nang(520, 62); may(70, 60, 1); may(260, 45, .8); doi('#86dc93', 210, .06); H('#64748b', 300, 331, 600, 82, .14, .24); for (let i = 0; i < 10; i++) H('#ffffff', 27 + i * 60, 350, 34, 6, .27, .02); H('#4cc36c', 300, 388, 600, 26, .2, .36); bong(40, 366, '#f472b6'); bong(560, 366, '#a78bfa'); }
    return khoi(r);
  }

  /* ---------- trạng thái ---------- */
  let o, mi, m, pha, manh, oTr, loi, diem, saoMau, saoHop, ke, son, mauSon, hop, tt, nut = {}, so = 0, demTo, saoBay = [], t0 = 0;
  const S0 = () => doc() ? { x: 0, y: 3.55 } : { x: -1.72, y: 0 }, W = (x, y, z = 0) => { const s = S0(); return [s.x + (x - 300) / 100, s.y + (400 - y) / 100, z]; };
  const khay = () => doc() ? { x: 0, y: 1.6, w: 6.1, h: 3, c: 5, r: 2, sc: 5, sr: 3 } : { x: 3.12, y: 2, w: 3.1, h: 4, c: 3, r: 3, sc: 3, sr: 5 };
  const choKhay = (i, c, r) => { const k = khay(); return [k.x + ((i % c) - (c - 1) / 2) * (k.w - .15) / c, k.y + ((r - 1) / 2 - (i / c | 0)) * (k.h - .1) / r, .26]; };
  const veHud = g => { if (pha === 'ke') return g.hud({ diem, buoc: [Object.keys(saoMau).length, MAU.length] }); const n = m.manh.length; g.hud({ diem, buoc: [oTr.filter(x => x.day).length + demTo(), n * 2] }); };
  demTo = () => oTr.filter(x => x.to).length;
  const luu = g => g.luuVan({ diem, sao: saoMau });
  const bay = (g, giu, ds) => { for (const k in nut) nut[k].style.display = ds.includes(k) ? '' : 'none'; };
  function phong(g) { g.goc.add(khoi([['hop', '#f0b48a', [0, 4, -.75], [44, 26, .3]], ['hop', '#e39d6f', [0, -4.2, -.5], [44, 7, .3]], ...Array.from({ length: 12 }, (_, i) => ['hop', '#f5c19b', [(i - 5.5) * 1.9, 4, -.59], [.5, 26, .02]])])); }
  function donCanh(g) { so++; [...g.goc.children].forEach(Khoi.boHan); [manh, ke, son].forEach(a => a && a.forEach(x => x.k && x.k.bo())); if (oTr) oTr.forEach(x => x.k && x.k.bo()); manh = ke = son = oTr = tt = hop = null; saoBay = []; }

  /* ---------- kệ chọn hình ---------- */
  function moKe(g) {
    donCanh(g); pha = 'ke'; phong(g); const d = doc(), c = d ? 2 : 4, r = d ? 4 : 2, w = 2.3, h = 1.95, ds = [['hop', '#a9622f', [0, 0, -.35], [c * w + .24, r * h + .24, .2]]], mauO = ['#fff1cf', '#cfeef7', '#ffe0e6', '#d9d5fa', '#cfe7ff', '#dff3d3', '#d5ecff', '#ffe9c9'];
    for (let i = 0; i <= c; i++) ds.push(['hop', '#c67a41', [(i - c / 2) * w, 0, .05], [.13, r * h + .13, .8]]); for (let i = 0; i <= r; i++) ds.push(['hop', '#c67a41', [0, (i - r / 2) * h, .05], [c * w + .13, .13, .8]]);
    g.goc.add(khoi(ds));
    ke = MAU.map((m, i) => { const o = new T.Group(); o.position.set((i % c - (c - 1) / 2) * w, ((r - 1) / 2 - (i / c | 0)) * h, 0); o.add(khoi([['hop', mauO[i], [0, 0, -.2], [w - .1, h - .1, .06]]]));
      const v = mauNho(m); v.scale.setScalar(.37); v.position.set(0, .16, -.1); o.add(v); const t = chu(m.ten, .3, { nen: '#ffffff', mau: '#3d2c9e', le: .3 }); t.position.set(0, -.72, .47); o.add(t);
      const s = saoMau[m.id] || 0; for (let k = 0; k < s; k++) { const x = tao('sao'); x.scale.setScalar(.32); x.position.set((k - (s - 1) / 2) * .34, .6, .3); o.add(x); }
      g.goc.add(o); return { o, v, k: g.cham(o, () => moMau(g, i)) }; });
    const xong = Object.keys(saoMau).length; bay(g, 0, xong ? ['het'] : []); veHud(g); g.bao('Chọn một hình để ghép'); khungHinh(g); g.noi('Em chọn một hình để ghép nhé!');
  }
  function khungHinh(g) {
    if (pha === 'ke') { const d = doc(), x = d ? 2.42 : 4.72, y = d ? 4 : 2.05; vuaKhung(g, [[-x, -y, .4], [x, -y, .4], [-x, y, .4], [x, y, .4]], [0, .06, 1], { duoi: 64 }); g.vungBong(0, -1, 7); return; }
    const k = khay(), s = S0(), x0 = Math.min(s.x - 3.15, k.x - k.w / 2), x1 = Math.max(s.x + 3.15, k.x + k.w / 2), y1 = s.y + 4.15; vuaKhung(g, [[x0, -.1, .2], [x1, -.1, .2], [x0, y1, .2], [x1, y1, .2]], [0, .05, 1], { duoi: 66, ben: 8 }); g.vungBong(0, 2, 7.5);
  }

  /* ---------- ghép ---------- */
  function sanKhau(g) {
    const s = S0(), a = khoi([['hop', '#8f4d24', [0, 4.08, .2], [6.3, .16, .75]], ['hop', '#8f4d24', [0, -.08, .2], [6.3, .16, .75]], ['hop', '#8f4d24', [-3.08, 2, .2], [.16, 4.2, .75]], ['hop', '#8f4d24', [3.08, 2, .2], [.16, 4.2, .75]], ...[-1, 1].flatMap(x => [0, 4].map(y => ['tru', '#ffc21a', [x * 3.08, y + (y ? .08 : -.08), .6], [.1, .04, .1], [PI / 2, 0, 0]]))]);
    a.position.set(s.x, s.y, 0); g.goc.add(a); const c = phongCanh(m.canh); c.position.set(s.x, s.y, 0); g.goc.add(c);
    const k = khay(); g.goc.add(khoi([['hop', '#8f4d24', [k.x, k.y, -.12], [k.w + .16, k.h + .16, .2]], ['hop', '#4a6a92', [k.x, k.y, -.03], [k.w, k.h, .1]]]));
  }
  function khoiManh(p, ruot, vien) {
    const d = dinhManh(p), n = new T.Group(), th = new T.Mesh(day(d, DAY), new T.MeshLambertMaterial({ color: ruot })), v = new T.Mesh(vanh(d, Math.min(.04, Math.min(p.b ? p.b.x1 - p.b.x0 : 1, p.b.y1 - p.b.y0) * .13), .025), new T.MeshLambertMaterial({ color: vien }));
    v.position.z = DAY - .015; for (const x of [th, v]) { x.castShadow = x.receiveShadow = true; x.userData.rieng = true; n.add(x); } n.than = th.material; n.vien = v.material; return n;
  }
  function moMau(g, i, giu) {
    const cu = giu && { oTr, manh, pha }; donCanh(g); mi = i; m = MAU[i]; phong(g); sanKhau(g); if (!giu) { pha = 'ghep'; loi = 0; }
    hop = new T.Group(); hop.position.set(...W(300, 200, Z0)); g.goc.add(hop);
    oTr = m.manh.map((p, j) => { const d = dinhManh(p), L = LOAI[p.t], v = new T.Mesh(vanh(d, Math.min(.06, Math.min(p.b.x1 - p.b.x0, p.b.y1 - p.b.y0) * .13), .04), new T.MeshBasicMaterial({ color: L.vien })), r = new T.Mesh(phang(d), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .62 })), q = new T.Group(); r.position.z = .01; v.userData.rieng = r.userData.rieng = true; q.add(r, v); q.position.set(...W(p.x, p.y, Z0 + p.z)); g.goc.add(q); return { p, j, o: q, v: v.material, r: r.material, day: false, to: null }; });
    if (giu) cu.oTr.forEach((x, j) => { if (x.day) { oTr[j].to = x.to; oTr[j].giu = 1; } });
    const n = m.manh.length, k = khay(), cu2 = giu && cu.manh ? cu.manh.map(x => ({ j: x.j, sai: x.sai, dat: x.dat, i: x.i })) : D.xao(m.manh.map((_, j) => j)).map((j, i) => ({ j, sai: 0, dat: false, i }));
    manh = cu2.map(x => { const p = m.manh[x.j], L = LOAI[p.t], q = khoiManh(p, L.ruot, L.vien), w = p.b.x1 - p.b.x0, h = p.b.y1 - p.b.y0, cw = (k.w - .15) / k.c, ch = (k.h - .1) / k.r, s = Math.min(D.kep(Math.max(w, h) * .62, .72, 1.1) / Math.max(w, h), cw * .84 / w, ch * .84 / h), c = choKhay(x.i, k.c, k.r);
      Object.assign(x, { p, o: q, s, tam: [c[0] - (p.b.x0 + p.b.x1) / 2 * s, c[1] - (p.b.y0 + p.b.y1) / 2 * s, .03] }); if (x.dat) { Khoi.boHan(q); return x; } q.position.set(...x.tam); q.scale.set(s, s, .7); g.goc.add(q);
      x.k = Chung.keo(g, q, { mat: 'dung', nang: 1.15, khiNhac() { q.scale.setScalar(1); if (!THUW) g.noi(hoa(L.ten)); }, khiKeo() { doGan(g, x); }, khiTha() { tha(g, x); } }, [(p.b.x0 + p.b.x1) / 2, (p.b.y0 + p.b.y1) / 2]); return x; });
    if (giu) { oTr.forEach(x => { if (x.giu) lapO(x); }); if (cu.pha !== 'ghep') { sangTo(g, true); if (cu.pha === 'xong') { pha = 'to'; xongTo(g, true); } } }
    if (pha === 'ghep') { bay(g, 0, ['ke', 'goiY']); if (!giu) { g.bao(`Ghép thành <b>${m.goi}</b> nhé!`, 0); g.noi(`Em hãy ghép các hình để tạo thành ${m.goi} nhé!`); } }
    khungHinh(g); veHud(g);
  }
  const THUW = /[?&]thu\b/.test(location.search);
  function ganNhat(g, x) { let b = null, d = HUT; const s = m.manh[x.j].ky; for (const q of oTr) { if (q.day || q.p.ky !== s) continue; const v = chieu(g, x.o.position, q.o.position.z), k = Math.hypot(v.x - q.o.position.x, v.y - q.o.position.y); if (k < d) { d = k; b = q; } } return b; }
  function doGan(g, x) { const b = ganNhat(g, x); oTr.forEach(q => { if (!q.day) { q.r.color.set(q === b ? '#fff27a' : '#ffffff'); q.r.opacity = q === b ? .95 : .62; } }); }
  function lapO(q) { q.day = true; q.o.visible = false; const L = LOAI[q.p.t]; q.m = khoiManh(q.p, L.ruot, L.vien); q.m.position.set((q.p.x - 300) / 100, (200 - q.p.y) / 100, q.p.z); hop.add(q.m); }
  function tha(g, x) {
    const b = ganNhat(g, x), v = chieu(g, x.o.position, Z0), s = S0(); oTr.forEach(q => { q.r.color.set('#ffffff'); q.r.opacity = .62; }); const L = LOAI[x.p.t];
    if (!b) { x.o.userData.ve(); x.o.scale.set(x.s, x.s, .7); if (Math.abs(v.x - s.x) < 3 && v.y > s.y && v.y < s.y + 4) { x.sai++; loi++; g.keu.sai(); g.bao(`Chưa đúng chỗ, em tìm ô <b>${L.ten}</b> vừa khít nhé`, 3, 'ko'); g.noi('Chưa đúng rồi, em thử lại nhé!'); if (x.sai >= 2) chiO(g, x); } return; }
    x.k.bo(); x.dat = true; Khoi.boHan(x.o); lapO(b); g.phong(b.m, 1.25, 1, .25); const c = x.sai ? 5 : 10; diem += c; const w = b.o.position; g.bay('+' + c, [w.x, w.y, 1]); g.hat([w.x, w.y, 1], { n: 14, manh: 2.4 }); g.keu.dung(); veHud(g);
    const con = oTr.filter(q => !q.day).length, k = D.chon(KHEN), l = so; if (con) { g.bao(`${k} Còn ${con} hình nữa`, 1.8, 'ok'); g.noi(k); } else { pha = 'cho'; g.cho(.6).then(() => { if (l === so && g.dangChoi) sangTo(g); }); }
  }
  async function chiO(g, x) { const q = oTr.find(q => !q.day && q.p.ky === m.manh[x.j].ky), l = so; if (!q) return; g.lac(x.o); for (let i = 0; i < 6; i++) { if (l !== so || q.day) return; q.r.color.set(i % 2 ? '#ffffff' : '#ff9f1c'); q.r.opacity = i % 2 ? .62 : 1; await g.cho(.3); } }
  function goiY(g) {
    if (pha === 'ghep') { const x = manh.find(x => !x.dat); if (!x) return; const t = LOAI[x.p.t].ten; chiO(g, x); g.bao(`<b>${hoa(t)}</b> đang lắc đặt vào ô nhấp nháy`, 3); g.noi(hoa(t) + ' này đặt vào ô đang nhấp nháy nhé'); }
    else if (pha === 'to') { const q = oTr.find(q => !q.to); if (!q) return; g.phong(q.m, 1.3, 1, .6); g.bao('Hình đang phồng lên chưa được tô màu', 2.6); g.noi('Hình này chưa được tô màu nè'); }
  }

  /* ---------- tô màu ---------- */
  function sangTo(g, giu) {
    pha = 'to'; const k = khay(); manh.forEach(x => x.k && x.k.bo()); tt = trangTri(m); hop.add(tt.g);
    oTr.forEach((q, i) => { const c = q.to || '#ffffff'; if (giu) { q.m.than.color.set(c); q.m.vien.color.set(q.to ? vienCua(c) : '#475569'); } else g.cho(.05 + i * .08).then(() => { if (q.m && !q.to) { q.m.than.color.set('#ffffff'); q.m.vien.color.set('#475569'); } }); q.k = g.cham(q.m, () => to(g, q)); });
    son = SON.map(([c, ten], i) => { const o = new T.Group(), tay = c === '#ffffff'; o.add(tay ? khoi([['hop', '#fda4af', [0, 0, .12], [.6, .4, .24], [0, 0, .5]], ['hop', '#7fa9f5', [.14, .08, .12], [.28, .42, .25], [0, 0, .5]]]) : khoi([['tru', '#eef1f7', [0, 0, .1], [.68, .24, .68], [PI / 2, 0, 0]], ['tru', c, [0, 0, .21], [.54, .06, .54], [PI / 2, 0, 0]]]));
      const p = choKhay(i, k.sc, k.sr); o.position.set(p[0], p[1], .05); g.goc.add(o); if (!giu) g.phong(o, .01, 1, .35); return { o, c, ten, k: g.cham(o, () => chonSon(g, i)) }; });
    if (!mauSon) mauSon = SON[0][0]; danhDau(); bay(g, 0, ['ke', 'goiY', 'toLai', 'anh']);
    if (!giu) { g.keu.thang(); g.hat(W(300, 120, 1), { n: 50, manh: 5 }); g.bao(`Ghép xong rồi! Chọn màu rồi chạm vào hình để tô`, 5, 'ok'); g.noi(`Hoan hô! Em đã ghép xong ${m.goi}. Bây giờ hãy chọn màu và tô thật đẹp nhé!`); veHud(g); }
  }
  const danhDau = () => son.forEach(s => { const c = s.c === mauSon; s.chon = c; s.o.position.z = c ? .4 : .05; if (c && !s.v) { s.v = khoi([['vong', '#3d2c9e', [0, 0, .12], [.92, .1, .92], [PI / 2, 0, 0]]]); s.o.add(s.v); } if (s.v) s.v.visible = c; });
  function chonSon(g, i) { mauSon = son[i].c; danhDau(); g.keu.nhat(); g.noi(son[i].ten === 'tẩy' ? 'Cục tẩy' : 'Màu ' + son[i].ten); }
  function to(g, q) {
    if (pha !== 'to' && pha !== 'xong') return; const tay = mauSon === '#ffffff', cu = q.to; q.to = tay ? null : mauSon; q.m.than.color.set(mauSon); q.m.vien.color.set(tay ? '#475569' : vienCua(mauSon)); g.keu.cham(); g.phong(q.m, 1.12, 1, .25);
    if (!cu && q.to) { diem += 2; g.bay('+2', q.m); } veHud(g); const l = so; if (pha === 'to' && oTr.every(q => q.to)) { pha = 'cho'; g.cho(.45).then(() => { if (l === so && g.dangChoi) { pha = 'to'; xongTo(g); } }); }
  }
  function xongTo(g, giu) {
    pha = 'xong'; t0 = g.t; const s = loi <= 1 ? 3 : loi <= 4 ? 2 : 1; if (!giu) { diem += 20; saoMau[m.id] = Math.max(s, saoMau[m.id] || 0); luu(g); g.keu.thang(); for (const x of [150, 450]) g.hat(W(x, 100, 1), { n: 60, manh: 5 }); g.bay('+20', W(300, 150, 1)); g.bao(`${hoa(m.goi)} đã sống dậy rồi!`, 0, 'ok'); g.noi(`Tuyệt vời! ${m.goi} của em thật đẹp!`); }
    for (let i = 0; i < s; i++) { const x = tao('sao'), v = W(300 + (i - (s - 1) / 2) * 95, 52, 1.2); x.position.set(v[0], v[1] - .25, v[2]); x.scale.setScalar(.01); g.goc.add(x); saoBay.push(x); g.chay(.4, t => x.scale.setScalar(Math.max(.01, t * .8)), 'nay', i * .2); }
    const het = Object.keys(saoMau).length === MAU.length; nut.tiep.textContent = het ? 'Xem kết quả' : doc() ? 'Hình tiếp' : 'Hình tiếp: ' + MAU[tiep()].ten; bay(g, 0, doc() ? ['ke', 'anh', 'tiep'] : ['ke', 'toLai', 'anh', 'tiep']); veHud(g);
  }
  function tiep() { for (let i = 1; i <= MAU.length; i++) { const j = (mi + i) % MAU.length; if (!saoMau[MAU[j].id]) return j; } return (mi + 1) % MAU.length; }
  function toLai(g) { if (pha !== 'to' && pha !== 'xong') return; oTr.forEach(q => { q.to = null; q.m.than.color.set('#ffffff'); q.m.vien.color.set('#475569'); }); saoBay.forEach(Khoi.boHan); saoBay = []; hop.position.set(...W(300, 200, Z0)); hop.rotation.set(0, 0, 0); hop.scale.setScalar(1); oTr.forEach(q => q.m.scale.setScalar(1)); pha = 'to'; bay(g, 0, ['ke', 'goiY', 'toLai', 'anh']); g.bao('Chọn màu rồi chạm vào hình để tô', 3); veHud(g); }
  function anhCuaEm(g) { const c = new T.PerspectiveCamera(24, 1.5, .1, 100), p = W(300, 200, .2); c.position.set(p[0], p[1] + .3, 4.2 / 2 / Math.tan(12 * PI / 180) + .5); c.lookAt(...p); saoBay.forEach(s => { s.visible = false; }); const u = Chung.chupAnh(g, c, 1200, 800); saoBay.forEach(s => { s.visible = true; }); return u; }
  function ket(g) { const n = Object.keys(saoMau).length, t = Object.values(saoMau).reduce((a, b) => a + b, 0); donCanh2(); g.ket({ diem, sao: t >= 20 ? 3 : t >= 10 ? 2 : 1, khen: n === MAU.length ? 'Em đã làm xong cả 8 hình!' : 'Em ghép hình khéo lắm!', chiTiet: `Em đã ghép và tô ${n}/${MAU.length} hình, được ${t} sao.` }); }
  const donCanh2 = () => { so++; };

  Khung.game({
    slug: 'xuong-ghep-hinh', ten: 'Xưởng Ghép Hình Vui', lop: [1], ban2d: 'lop-1/xuong-ghep-hinh/', coVanDo: true, nutChoi: 'Vào xưởng',
    moTa: 'Ghép hình tròn, vuông, tam giác, chữ nhật rồi tô màu.', cachChoi: ['Chọn một hình trên kệ', 'Kéo từng mảnh vào ô cùng màu viền', 'Tô màu xong, hình sẽ sống dậy'],
    canh: { troi: ['#f0b48a', '#f0b48a'], suong: null, duoi: '#fff0e2', sangNen: 2.5, nang: 1.9 },
    manCho(g) { khiDoiCo(null); saoMau = {}; ke = manh = son = oTr = null; pha = 'dau'; phong(g); const d = doc(); MAU.slice(0, d ? 6 : 8).forEach((m, i) => { const v = mauNho(m), c = 2, x = (i % c - .5) * 3, y = -((i / c | 0) - (d ? 1 : 1.5)) * 2; v.scale.setScalar(.62); v.position.set(x, y, 0); g.goc.add(khoi([['hop', ['#fff1cf', '#cfeef7', '#ffe0e6', '#d9d5fa'][(i + (i / 2 | 0)) % 4], [x, y, -.2], [2.8, 1.85, .16]]])); g.goc.add(v); }); g.khung({ tu: [0, 1, 12], nhin: [0, d ? -.2 : 0, 0], rong: 6.3, cao: d ? 6.9 : 8.6 }); g.vungBong(0, 0, 7); },
    batDau(g, vd) {
      diem = vd ? vd.diem : 0; saoMau = vd ? vd.sao : {}; mauSon = null; ke = manh = son = oTr = null;
      nut = { ke: g.nut('Kệ hình', () => moKe(g), 'trai'), tiep: g.nut('Hình tiếp', () => Object.keys(saoMau).length === MAU.length ? ket(g) : moMau(g, tiep()), 'phai'), goiY: g.nut('Gợi ý', () => goiY(g), 'phai'), toLai: g.nut('Tô lại', () => toLai(g), 'phai'), anh: g.nut('Tải ảnh', () => { Chung.taiVe(anhCuaEm(g), 'xuong-ghep-hinh-' + m.id); g.keu.dung(); }, 'phai'), het: g.nut('Kết thúc', () => ket(g), 'phai') };
      moKe(g); let d = doc(); khiDoiCo(() => { if (!g.dangChoi) return; if (d !== doc()) { if (pha === 'cho') return setTimeout(() => dispatchEvent(new Event('resize')), 900); d = doc(); if (pha === 'ke') moKe(g); else moMau(g, mi, true); } khungHinh(g); });
    },
    capNhat(g) {
      if (pha === 'ke' && ke) ke.forEach((x, i) => { x.v.rotation.y = Math.sin(g.t * 1.2 + i) * .25; });
      saoBay.forEach((x, i) => { x.rotation.y = Math.sin(g.t * 2 + i) * .5; });
      if (pha !== 'xong' || !hop) return; const t = g.t - t0, s = Math.sin, p = W(300, 200, Z0), P = (x, y, r = 0, k = 1) => { hop.position.set(p[0] + x, p[1] + y, p[2]); hop.rotation.z = r; hop.scale.setScalar(k); };
      ({ tho: () => P(0, 0, 0, 1 + s(t * 3) * .025), boi: () => P(s(t * 1.4) * .45, s(t * 2.3) * .16, s(t * 2.8) * .07), nhun: () => P(s(t * 1.3) * .3, s(t * 3.4) * .22), bay: () => P(s(t * 9) * .02, .12 + s(t * 1.8) * .12), lac: () => P(0, s(t * 2) * .06, s(t * 1.7) * .07), chay: () => P(s(t * 1.2) * .5, Math.abs(s(t * 9)) * .03), luon: () => P(s(t) * .4, s(t * 1.8) * .22, s(t * 1.8 + 1) * .06), nhay: () => P(0, Math.abs(s(t * 4)) * .28) })[m.dong]();
      oTr.forEach((q, i) => { if (q.p.a === 'canh') q.m.scale.set(1, .75 + Math.abs(s(t * 16)) * .3, 1); if (q.p.a === 'lua') q.m.scale.set(1, .85 + Math.abs(s(t * 14)) * .3, 1); });
      if (tt) { tt.banh.forEach(b => { b.rotation.z = -s(t * 1.2) * 5; }); tt.khoiBay.forEach((k, i) => { const c = (t * .5 + i / 3) % 1; k.position.y = k.userData.y + c * .5; k.scale.setScalar(Math.max(.01, Math.sin(c * PI)) * 1.3); }); }
    }
  });
  window.__game = { MAU, moMau: i => moMau(Thu.g, i), moKe: () => moKe(Thu.g), ket: () => ket(Thu.g), anh: () => anhCuaEm(Thu.g), get ke() { return ke; }, get manh() { return manh; }, get oTr() { return oTr; }, get son() { return son; }, get pha() { return pha; }, get diem() { return diem; }, get loi() { return loi; }, get sao() { return saoMau; },
    dich: (x, xa) => { const q = oTr.find(q => !q.day && (xa ? q.p.ky !== x.p.ky : q.p.ky === x.p.ky)); return q && Thu.g.manHinh(q.o.position); },
    ghep: () => manh.filter(x => !x.dat).forEach(x => { const q = oTr.find(q => !q.day && q.p.ky === x.p.ky); x.o.position.copy(q.o.position); tha(Thu.g, x); }), toHet: () => oTr.forEach((q, i) => { mauSon = q.p.col === '#ffffff' ? '#fde68a' : q.p.col; to(Thu.g, q); }) };
})();
