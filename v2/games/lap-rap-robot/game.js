(function () {
  'use strict';
  const { khoi, tao, chu } = Khoi, T = THREE, D = Khung.D, { doc, vuaKhung, khiDoiCo, chieu, dinh, xoay, co, day, vanh, phang, gop, dam } = Chung, PI = Math.PI;
  const DAY = .18, Z0 = .22, KHEN = ['Giỏi quá!', 'Tuyệt vời!', 'Chính xác!', 'Hay lắm!', 'Đúng rồi!', 'Xuất sắc!'], NHAC = '#2b2f45';
  const KIEU = { square: 'vuong', rect: 'vuong', circle: 'tron', triangle: 'tamgiac', semicircle: 'nguyet', star: 'sao', hexagon: 'lucgiac' }, TENH = { square: 'Hình vuông', rect: 'Hình chữ nhật', circle: 'Hình tròn', triangle: 'Hình tam giác', semicircle: 'Hình bán nguyệt', star: 'Ngôi sao', hexagon: 'Hình lục giác' };
  /* ---------- dữ liệu mẫu đổi sang mét, gốc ở giữa khung 240 x 320 ---------- */
  const tao1 = ([s, x, y, w, h, c, d, r]) => { const p = { s, c, d, w: w / 100, h: h / 100, x: (x + w / 2 - 120) / 100, y: (160 - y - h / 2) / 100, goc: -(r || 0) * PI / 180, ky: s + '|' + c }; p.dinh = xoay(dinh(KIEU[s], p.w, p.h), p.goc); const X = p.dinh.map(q => q[0]), Y = p.dinh.map(q => q[1]); p.b = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; p.lop = 0; return p; };
  const MAU = {}; for (const l in MAU_ROBOT) MAU[l] = MAU_ROBOT[l].map(m => { const a = m.parts.map(tao1); a.forEach((p, i) => a.slice(0, i).forEach(q => { const e = .015, x = p.x - q.x, y = p.y - q.y; if (p.b[0] + x < q.b[2] - e && p.b[2] + x > q.b[0] + e && p.b[1] + y < q.b[3] - e && p.b[3] + y > q.b[1] + e) p.lop = Math.max(p.lop, q.lop + 1); })); a.forEach(p => { p.z = p.lop * (DAY * .55); });
    return { ten: m.name.replace(' (Mẫu 2)', ' Vui Vẻ'), manh: a, thua: (m.decoys || []).map(([s, k, c]) => tao1([s, 120 - k / 2, 160 - k / 2, k, k, c])), them: m.extras || [] }; });
  const ngan = t => t.replace('Rô Bốt ', '');
  /** Trang trí nổi trên mặt mảnh p: mắt, miệng, đồng hồ, bánh răng, bàn phím. Trả về danh sách khối, z = 0 là mặt mảnh. */
  function trangTri(p) {
    const { d, w, h } = p, r = [], k = Math.min(w, h), dia = (x, y, a, m, z = .01) => r.push(['tru', m, [x, y, z], [a * 2, .04, a * 2], [PI / 2, 0, 0]]);
    const que = (x0, y0, x1, y1, n, m, z = .02) => r.push(['hop', m, [(x0 + x1) / 2, (y0 + y1) / 2, z], [Math.hypot(x1 - x0, y1 - y0) + n * .7, n, .03], [0, 0, Math.atan2(y1 - y0, x1 - x0)]]);
    const mieng = (y, s, sau, m, n) => { for (let i = 0; i < 6; i++) { const f = t => [(t - .5) * 2 * s, y - Math.sin(t * PI) * sau], a = f(i / 6), b = f((i + 1) / 6); que(...a, ...b, n, m); } };
    if (d === 'happy') { for (const s of [-1, 1]) { dia(s * .18 * w, .1 * h, k * .14, '#ffffff'); dia(s * .18 * w, .1 * h, k * .08, NHAC, .03); } mieng(-.16 * h, .16 * w, .08 * h, NHAC, .028); }
    if (d === 'tri') { for (const s of [-1, 1]) r.push(['chop', NHAC, [s * .18 * w, .1 * h, .01], [k * .3, k * .26, .05]]); mieng(-.18 * h, .16 * w, .07 * h, NHAC, .028); }
    if (d === 'eyesBig') { for (const s of [-1, 1]) { dia(s * .17 * w, .08 * h, k * .2, '#b9c0d4', .004); dia(s * .17 * w, .08 * h, k * .18, '#ffffff', .02); dia(s * .17 * w, .08 * h, k * .105, NHAC, .035); dia(s * .17 * w - k * .04, .08 * h + k * .04, k * .035, '#ffffff', .05); } mieng(-.2 * h, .14 * w, .08 * h, '#c94f6a', .03); }
    if (d === 'gauge') { for (let i = 0; i < 12; i++) { const a = i * PI / 6, c = Math.cos(a), s = Math.sin(a); que(k * .37 * c, k * .37 * s, k * .43 * c, k * .43 * s, .016, '#7f899d', .005); } que(0, 0, k * .22, k * .26, .03, '#e0577a'); dia(0, 0, .04, '#5b6478', .03); }
    if (d === 'gear') { for (let i = 0; i < 10; i++) { const a = i * PI / 5; r.push(['hop', '#aebad0', [Math.cos(a) * k * .4, Math.sin(a) * k * .4, .01], [k * .16, k * .12, .04], [0, 0, a]]); } dia(0, 0, k * .34, '#c7d0e0', .012); dia(0, 0, k * .15, '#6d7a94', .035); }
    if (d === 'grid') for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) r.push(['hop', '#eaf1fb', [(i - 1.5) * w * .17, (1 - j) * h * .22, .01], [w * .12, h * .15, .05]]);
    return r;
  }
  /** Lò xo, thanh nối, chấm phía sau. */
  function phanThem(m) {
    const X = x => (x - 120) / 100, Y = y => (160 - y) / 100, r = []; for (const e of m.them) {
      if (e[0] === 'dot') { r.push(['tru', e[4], [X(e[1]), Y(e[2]), .05], [e[3] / 50, .08, e[3] / 50], [PI / 2, 0, 0]]); continue; }
      const a = [X(e[1]), Y(e[2])], b = [X(e[3]), Y(e[4])], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || .01, px = -(b[1] - a[1]) / L, py = (b[0] - a[0]) / L, n = e[0] === 'bar' ? 1 : 8, mau = e[0] === 'bar' ? e[6] : e[5], net = e[0] === 'bar' ? e[5] / 100 : .035; let q = a;
      for (let i = 1; i <= n; i++) { const o = n === 1 ? 0 : (i % 2 ? 1 : -1) * .05, c = [a[0] + (b[0] - a[0]) * i / n + px * o, a[1] + (b[1] - a[1]) * i / n + py * o]; r.push(['hop', mau, [(q[0] + c[0]) / 2, (q[1] + c[1]) / 2, .05], [Math.hypot(c[0] - q[0], c[1] - q[1]) + net * .6, net, net], [0, 0, Math.atan2(c[1] - q[1], c[0] - q[0])]]); q = c; }
    } return r.length ? khoi(r) : new T.Group();
  }
  const vienCua = c => dam(c, c === '#ffffff' || c[1] === 'f' && c[3] === 'e' ? -.25 : -.3);
  const khoiManh = (p, o = [0, 0, 0]) => [[day(p.dinh, DAY, .03), p.c, o], [vanh(p.dinh, Math.min(.028, Math.min(p.w, p.h) * .12), .02), vienCua(p.c), [o[0], o[1], o[2] + DAY - .012]]];
  const manhMot = p => { const g = new T.Group(); g.add(gop(khoiManh(p))); return g; };
  const manhDu = p => { const g = manhMot(p), t = trangTri(p); if (t.length) { const k = khoi(t); k.position.z = DAY + .01; k.rotation.z = p.goc; g.add(k); } return g; };
  function robotDu(m) { const g = new T.Group(); g.add(gop(m.manh.flatMap(p => khoiManh(p, [p.x, p.y, p.z]))), phanThem(m)); m.manh.forEach(p => { const t = trangTri(p); if (t.length) { const k = khoi(t); k.position.set(p.x, p.y, p.z + DAY + .01); g.add(k); } }); return g; }

  /* ---------- trạng thái ---------- */
  let ds, li, m, pha, oTr, manh, ke, hop, diem, xong, nut = {}, so = 0, t0 = 0;
  const BO = () => doc() ? { mau: [-1.58, 4.4], san: [.72, 4.35], khay: [0, 1.2, 4.6, 2.35] } : { mau: [-3.1, 2.35], san: [-.72, 1.72], khay: [2.65, 1.72, 3.5, 3.5] };
  const luoiKhay = n => doc() ? (n <= 8 ? [4, 2] : n <= 12 ? [5, 3] : [6, 3]) : (n <= 9 ? [3, 3] : n <= 12 ? [4, 3] : [4, 5]);
  const bay = a => { for (const k in nut) nut[k].style.display = a.includes(k) ? '' : 'none'; };
  const soXong = () => xong.filter(Boolean).length, luu = g => g.luuVan({ kieu: 'lap', diem, xong });
  const veHud = g => g.hud({ diem, buoc: pha === 'ke' ? [soXong(), ds.length] : [oTr.filter(o => o.day).length, oTr.length], muc: { Mẫu: pha === 'ke' || doc() ? null : `${li + 1}/${ds.length}` } });
  function xuong(g) {
    const r = [['hop', '#b9c3e6', [0, 3, -1.1], [40, 24, .3]], ['hop', '#8f9bc9', [0, -.62, -.2], [40, 1, 2.4]], ['hop', '#7683b5', [0, -4.5, .6], [40, 7, .8]]];
    for (let i = -9; i <= 9; i++) r.push(['hop', '#a9b4dc', [i * 1.7, 3, -.93], [.12, 24, .06]]); for (let i = -22; i <= 22; i++) r.push(['hop', i % 2 ? '#ffc93c' : '#3a3f63', [i * .5, -.2, 1.02], [.5, .16, .06], [0, 0, 0]]);
    r.push(['hop', '#6b77a8', [0, 6.6, -.5], [40, .3, .3]]); g.goc.add(khoi(r));
  }
  function don() { so++; [oTr, manh, ke].forEach(a => a && a.forEach(x => x.k && x.k.bo())); }
  function sach(g) { don(); [...g.goc.children].forEach(Khoi.boHan); oTr = manh = ke = hop = null; xuong(g); }

  /* ---------- kệ chọn rô bốt ---------- */
  const luoiKe = n => doc() ? (n <= 6 ? [2, 3] : [3, 4]) : (n <= 6 ? [6, 1] : n <= 10 ? [5, 2] : [6, 2]);
  function moKe(g) {
    sach(g); pha = 'ke'; const [c, r] = luoiKe(ds.length), w = 1.75, h = 2.3, Y = r * h / 2 + .1, k = [['hop', '#4a5590', [0, 0, -.42], [c * w + .2, r * h + .2, .16]]]; for (let i = 0; i <= c; i++) k.push(['hop', '#6875b8', [(i - c / 2) * w, 0, -.05], [.1, r * h + .1, .7]]); for (let i = 0; i <= r; i++) k.push(['hop', '#6875b8', [0, (i - r / 2) * h, -.05], [c * w + .1, .1, .7]]); g.goc.add(khoi(k, [0, Y, 0]));
    ke = ds.map((m, i) => { const o = new T.Group(), v = robotDu(m), t = chu(ngan(m.ten), .23, { nen: '#ffffff', mau: '#3d2c9e', le: .28 }); o.position.set((i % c - (c - 1) / 2) * w, Y + ((r - 1) / 2 - (i / c | 0)) * h, 0); o.add(khoi([['hop', xong[i] ? '#bfeecb' : ['#fff3d6', '#dff1ff', '#ffe5ec', '#e9e4ff'][i % 4], [0, 0, -.3], [w - .1, h - .1, .06]]]));
      v.scale.setScalar(.56); v.position.set(0, .17, -.2); o.add(v); if (t.userData.rong > 1.55) t.scale.setScalar(1.55 / t.userData.rong); t.position.set(0, -.93, .33); o.add(t); if (xong[i]) { const s = tao('sao'); s.scale.setScalar(.42); s.position.set(.62, .7, .15); o.add(s); } g.goc.add(o); return { o, v, k: g.cham(o, () => moMau(g, i)) }; });
    bay(soXong() ? ['het'] : []); veHud(g); g.bao('Chọn rô bốt để lắp'); khungHinh(g);
  }
  function khungHinh(g) {
    if (pha === 'ke') { const [c, r] = luoiKe(ds.length), x = c * .875 + .1, y = r * 1.15 + .1; vuaKhung(g, [[-x, 0, .3], [x, 0, .3], [-x, y * 2, .3], [x, y * 2, .3]], [0, .05, 1], { duoi: 66 }); g.vungBong(0, 2, 8); return; }
    if (pha === 'tudo') return khungTuDo(g);
    const p = doc() ? [[-2.36, -.08], [2.36, 6.2]] : [[-4.05, -.12], [4.45, 3.62]]; vuaKhung(g, [[p[0][0], p[0][1], .1], [p[1][0], p[0][1], .1], [p[0][0], p[1][1], .1], [p[1][0], p[1][1], .1]], [0, .05, 1], { duoi: 66, ben: 8 }); g.vungBong(0, 2, 7);
  }

  /* ---------- lắp ráp ---------- */
  function moMau(g, i, giu) {
    const cu = giu && { o: oTr.map(o => o.day), m: manh.map(x => ({ j: x.j, thua: x.thua, i: x.i, dat: x.dat, sai: x.sai })) }; sach(g); li = i; m = ds[i]; pha = 'lap'; const B = BO(), l = g.lop, r = [];
    /* bảng thiết kế, bệ lắp, khay */
    const [mx, my] = B.mau, [sx, sy] = B.san, [kx, ky, kw, kh] = B.khay; r.push(['hop', '#2b3a78', [mx, my, -.5], [1.62, 2.3, .16]], ['hop', '#3f56a8', [mx, my, -.41], [1.46, 2.14, .06]], ['hop', '#6b77a8', [mx, my + 1.6, -.5], [.08, 1, .08]]);
    for (let q = -2; q <= 2; q++) r.push(['hop', '#4d66bb', [mx + q * .3, my, -.375], [.012, 2.1, .012]]); for (let q = -3; q <= 3; q++) r.push(['hop', '#4d66bb', [mx, my + q * .3, -.375], [1.42, .012, .012]]);
    r.push(['hop', '#6875b8', [sx, sy, -.2], [2.78, 3.62, .2]], ['hop', '#f5f7ff', [sx, sy, -.08], [2.62, 3.46, .1]], ['hop', '#6875b8', [kx, ky, -.2], [kw + .16, kh + .16, .2]], ['hop', '#39406b', [kx, ky, -.08], [kw, kh, .1]]);
    for (const x of [-1, 1]) for (const y of [-1, 1]) r.push(['tru', '#ffc93c', [sx + x * 1.3, sy + y * 1.72, 0], [.13, .14, .13], [PI / 2, 0, 0]]); g.goc.add(khoi(r));
    const mau = robotDu(m); mau.scale.setScalar(.56); mau.position.set(mx, my + .06, -.36); g.goc.add(mau); const bt = chu(ngan(m.ten), .19, { nen: '#ffc93c', mau: '#2b2653', le: .28 }); if (bt.userData.rong > 1.55) bt.scale.setScalar(1.55 / bt.userData.rong); bt.position.set(mx, my - 1.12, -.2); g.goc.add(bt);
    hop = new T.Group(); hop.position.set(sx, sy, Z0 - .1); hop.add(phanThem(m)); g.goc.add(hop);
    oTr = m.manh.map((p, j) => { const o = new T.Group(), to = l !== 4, v = new T.Mesh(vanh(p.dinh, Math.min(.035, Math.min(p.w, p.h) * .14), .03), new T.MeshBasicMaterial({ color: to ? dam(p.c, -.12) : '#8794b8' })), n = new T.Mesh(phang(p.dinh), new T.MeshBasicMaterial({ color: to ? dam(p.c, .68) : '#dbe2f3', transparent: true, opacity: .9 })); n.position.z = .012; v.userData.rieng = n.userData.rieng = true; o.add(v, n); o.position.set(sx + p.x, sy + p.y, Z0 - .1 + p.z + .02); g.goc.add(o); return { p, j, o, n: n.material, nen: '#' + n.material.color.getHexString(), day: false }; });
    const tat = m.manh.concat(m.thua), [c, h] = luoiKhay(tat.length), cw = (kw - .1) / c, ch = (kh - .1) / h, ds2 = cu ? cu.m : D.xao(tat.map((_, j) => j)).map((j, i) => ({ j, i, thua: j >= m.manh.length, dat: false, sai: 0 }));
    manh = ds2.map(x => { x.p = tat[x.j]; if (x.dat) return x; const p = x.p, bw = p.b[2] - p.b[0], bh = p.b[3] - p.b[1], s = Math.min(cw * .8 / bw, ch * .8 / bh, 1.05 / Math.max(bw, bh)), o = manhMot(p), k = [kx + (x.i % c - (c - 1) / 2) * cw, ky + ((h - 1) / 2 - (x.i / c | 0)) * ch, .02]; k[0] -= (p.b[0] + p.b[2]) / 2 * s; k[1] -= (p.b[1] + p.b[3]) / 2 * s; o.position.set(...k); o.scale.set(s, s, .8); g.goc.add(o); x.o = o; x.s = s;
      x.k = Chung.keo(g, o, { mat: 'dung', nang: 1, khiNhac() { o.scale.setScalar(1); if (g.lop === 1) g.noi(TENH[p.s]); }, khiKeo() { sang(ganNhat(g, x)); }, khiTha() { tha(g, x); } }, [(p.b[0] + p.b[2]) / 2, (p.b[1] + p.b[3]) / 2]); return x; });
    if (cu) cu.o.forEach((d, j) => { if (d) lapO(oTr[j]); }); else { g.bao(m.ten); g.noi('Em lắp ' + m.ten + ' nhé!'); }
    bay(['ke', 'goiY']); veHud(g); khungHinh(g);
  }
  function ganNhat(g, x) { const v0 = x.o.position, le = g.lop === 1 ? .44 : .24; let b = null, d = 1e9; for (const o of oTr) { if (o.day || o.p.ky !== x.p.ky) continue; const v = chieu(g, v0, o.o.position.z), dx = v.x - o.o.position.x, dy = v.y - o.o.position.y, q = o.p.b; if (dx < q[0] - le || dx > q[2] + le || dy < q[1] - le || dy > q[3] + le) continue; const k = Math.hypot(dx, dy); if (k < d) { d = k; b = o; } } return b; }
  const sang = b => oTr.forEach(o => { if (!o.day) o.n.color.set(o === b ? '#fff27a' : o.nen); });
  function lapO(o) { o.day = true; o.o.visible = false; o.m = manhDu(o.p); o.m.position.set(o.p.x, o.p.y, o.p.z); hop.add(o.m); }
  function tha(g, x) {
    if (pha !== 'lap') return; const b = ganNhat(g, x); sang(null);
    if (!b) { const v = x.o.position, S = BO().san; if (Math.abs(v.x - S[0]) < 1.5 && Math.abs(v.y - S[1]) < 1.9) { x.sai++; g.keu.sai(); g.bao('Chưa khớp, em xem lại mẫu nhé', 1.6, 'ko'); if (g.lop === 1 && x.sai >= 2 && !x.thua) chi(g, x); } x.o.userData.ve(); x.o.scale.set(x.s, x.s, .8); return; }
    x.k.bo(); x.dat = true; Khoi.boHan(x.o); lapO(b); g.phong(b.m, .6, 1, .22); diem += 10; g.keu.dung(); const w = b.o.position; g.bay('+10', [w.x, w.y - .6, 1]); g.hat([w.x, w.y, .8], { n: 10, manh: 2, to: .09 }); veHud(g); if (g.lop === 1 || Math.random() < .34) g.noi(D.chon(KHEN));
    if (oTr.every(o => o.day)) { const l = so; pha = 'cho'; g.cho(.45).then(() => { if (l === so && g.dangChoi) hoanThanh(g); }); }
  }
  async function chi(g, x) { const o = oTr.find(o => !o.day && o.p.ky === x.p.ky), l = so; if (!o) return; g.lac(x.o); for (let i = 0; i < 6; i++) { if (l !== so || o.day) return; o.n.color.set(i % 2 ? o.nen : '#ff9f1c'); await g.cho(.28); } }
  function goiY(g) { if (pha !== 'lap') return; const x = manh.find(x => !x.dat && !x.thua && oTr.some(o => !o.day && o.p.ky === x.p.ky)); if (x) { chi(g, x); g.bao(`${TENH[x.p.s]} đặt vào ô nhấp nháy`, 2.4); } }
  function hoanThanh(g) {
    pha = 'xong'; t0 = g.t; diem += 25; xong[li] = true; luu(g); veHud(g); const [x, y] = BO().san; manh.filter(x => !x.dat).forEach(x => { x.k.bo(); g.phong(x.o, x.s, .01, .3, 'vao'); }); g.keu.thang(); g.hat([x, y + 1, 1], { n: 70, manh: 5 }); g.bay('+25', [x, y, 1]); g.bao(`Giỏi quá! Em lắp xong ${m.ten}`, 0, 'ok'); g.noi('Hoàn thành! ' + D.chon(KHEN)); nut.tiep.textContent = soXong() === ds.length ? 'Xem kết quả' : doc() ? 'Tiếp theo' : 'Rô bốt tiếp theo'; bay(['ke', 'tiep']);
  }
  function tiep(g) { if (soXong() === ds.length) return ket(g); for (let k = 1; k <= ds.length; k++) { const j = (li + k) % ds.length; if (!xong[j]) return moMau(g, j); } }
  function ket(g) { so++; const n = soXong(); g.ket({ diem, sao: n === ds.length ? 3 : n * 2 >= ds.length ? 2 : 1, khen: n === ds.length ? `Em đã lắp hết ${n} rô bốt!` : 'Em lắp rô bốt giỏi lắm!', chiTiet: `Em đã lắp ${n}/${ds.length} rô bốt.` + (n === ds.length ? ' Giờ em thử Sáng tạo tự do nhé.' : '') }); }

  /* ---------- sáng tạo tự do ---------- */
  const HINH = Object.keys(KIEU); let vat, chon, vien, mauH, bang;
  const banTD = () => doc() ? { w: 4.6, h: 5, y: 3.6, c: 7, cw: .66 } : { w: 7.6, h: 3.5, y: 2.75, c: 7, cw: 1.06 };
  function khungTuDo(g) { const b = banTD(); vuaKhung(g, [[-b.w / 2 - .1, .1, .1], [b.w / 2 + .1, .1, .1], [-b.w / 2 - .1, b.y + b.h / 2 + .1, .1], [b.w / 2 + .1, b.y + b.h / 2 + .1, .1]], [0, .05, 1], { duoi: doc() ? 176 : 66, tren: doc() ? 66 : 70, ben: 8 }); g.vungBong(0, 2, 7); }
  function moTuDo(g, cu) {
    don(); if (vat) vat.forEach(v => v.k && v.k.bo()); if (mauH) mauH.forEach(x => x.k.bo()); [...g.goc.children].forEach(Khoi.boHan); oTr = manh = ke = hop = null; pha = 'tudo'; chon = vien = null; xuong(g); const b = banTD(), y = .58, r = [['hop', '#6875b8', [0, b.y, -.2], [b.w + .18, b.h + .18, .2]], ['hop', '#ffffff', [0, b.y, -.08], [b.w, b.h, .1]], ['hop', '#6875b8', [0, y, -.2], [b.c * b.cw + .3, .98, .2]], ['hop', '#39406b', [0, y, -.08], [b.c * b.cw + .16, .84, .1]]];
    g.goc.add(khoi(r)); mauH = HINH.map((s, i) => { const k = b.cw * .7, p = tao1([s, 0, 0, 100, s === 'rect' ? 60 : s === 'semicircle' ? 55 : 100, MAU_TUDO[i]]), o = manhMot(p); const z = Math.min(k, .66); o.scale.set(z, z, .8); o.position.set((i - 3) * b.cw, y, .02); g.goc.add(o); return { o, k: g.cham(o, () => themHinh(g, s)) }; });
    vat = []; (cu || []).forEach(v => dungVat(g, Object.assign({}, v))); xepLop(); dem(g);
    bay(['xoay', 'mau', 'to', 'nho', 'xoa', 'xoaHet', 'anh']); khungHinh(g); if (!vat.length) g.bao('Chạm một hình ở khay để thêm vào', 3);
  }
  const dem = g => g.hud({ muc: { 'Số hình': vat.length } }), luuTD = g => { dem(g); g.luuVan(vat.length ? { kieu: 'tudo', ds: vat.map(({ s, c, w, h, x, y, goc }) => ({ s, c, w, h, x, y, goc })) } : null); };
  const kep = v => { const b = banTD(); v.x = D.kep(v.x, -b.w / 2 + .15, b.w / 2 - .15); v.y = D.kep(v.y, -b.h / 2 + .15, b.h / 2 - .15); };
  const xepLop = () => vat.forEach((v, i) => { kep(v); v.o.position.set(v.x, banTD().y + v.y, .02 + i * .022); v.o.userData.cho.copy(v.o.position); });
  function dungVat(g, v) { v.o = new T.Group(); g.goc.add(v.o); v.k = g.keo(v.o, { mat: 'dung', nang: .35, khiNhac() { chonVat(v); }, khiTha() { v.x = v.o.position.x; v.y = v.o.position.y - banTD().y; xepLop(); luuTD(g); } }); vat.push(v); veVat(v); return v; }
  function veVat(v) { [...v.o.children].forEach(Khoi.boHan); if (v === chon) vien = null; const p = tao1([v.s, 0, 0, v.w * 100, v.h * 100, v.c]); v.o.add(manhMot(p)); v.o.rotation.z = v.goc; if (v === chon) veVien(v); }
  function veVien(v) { if (vien) Khoi.boHan(vien); vien = null; if (!v) return; const d = co(dinh(KIEU[v.s], v.w, v.h), -.06); vien = new T.Mesh(vanh(d, .045, .04), new T.MeshBasicMaterial({ color: '#ff9f1c' })); vien.position.z = DAY; vien.userData.rieng = true; v.o.add(vien); }
  function chonVat(v) { if (chon !== v) { chon = v; } veVien(v); if (v) { vat = vat.filter(x => x !== v).concat(v); } }
  function themHinh(g, s) { if (vat.length >= 60) return g.bao('Bảng đầy rồi, em xóa bớt hình nhé', 2); const b = banTD(), v = dungVat(g, { s, c: D.chon(MAU_TUDO), w: .68, h: s === 'rect' ? .4 : s === 'semicircle' ? .36 : .68, x: D.ngau(-1, 1), y: D.ngau(-.7, .7), goc: 0 }); chonVat(v); xepLop(); g.phong(v.o, .3, 1, .25); g.keu.nhat(); luuTD(g); if (g.lop === 1) g.noi(TENH[s]); }
  const sua = (g, f) => { if (!chon) return g.bao('Em chạm vào một hình trước nhé', 2); f(chon); veVat(chon); xepLop(); g.keu.cham(); luuTD(g); };
  const phong = (g, f) => sua(g, v => { const k = D.kep(f, .16 / Math.min(v.w, v.h), 3.4 / Math.max(v.w, v.h)); v.w *= k; v.h *= k; });
  function anhTD(g) { const b = banTD(), a = b.w / b.h, c = new T.PerspectiveCamera(20, a, .1, 100); c.position.set(0, b.y, b.h / 2 / Math.tan(10 * PI / 180)); c.lookAt(0, b.y, 0); if (vien) vien.visible = false; const u = Chung.chupAnh(g, c, a > 1 ? 1520 : 920, Math.round((a > 1 ? 1520 : 920) / a)); if (vien) vien.visible = true; return u; }

  Khung.game({
    slug: 'lap-rap-robot', ten: 'Lắp Ráp Rô Bốt Hình Học', lop: [1, 3, 4], macDinh: 3, ban2d: 'game-chung/lap-rap-robot/', coVanDo: true, nutChoi: 'Vào xưởng rô bốt',
    cheDo: [{ id: 'lap', ten: 'Lắp theo mẫu' }, { id: 'tudo', ten: 'Sáng tạo tự do' }],
    moTa: 'Ghép các khối hình thành rô bốt giống bảng thiết kế.', cachChoi: ['Chọn một rô bốt trên kệ', 'Kéo từng khối vào đúng ô trên bệ', 'Lớp 4 có vài khối thừa, em nhìn mẫu cho kỹ'],
    canh: { troi: ['#b9c3e6', '#b9c3e6'], suong: null, duoi: '#dfe4ff', sangNen: 2.3, nang: 1.9 },
    manCho(g) { khiDoiCo(null); oTr = manh = ke = vat = mauH = null; pha = 'dau'; xuong(g); const a = [MAU[3][6], MAU[4][0], MAU[1][3], MAU[4][11], MAU[3][5]], d = doc(); a.slice(0, d ? 4 : 5).forEach((m, i) => { const v = robotDu(m), x = d ? (i % 2 - .5) * 2.6 : (i - 2) * 1.65, y = d ? 4.6 - (i / 2 | 0) * 2.9 : i % 2 ? 1.2 : 3.9; v.scale.setScalar(.82); v.position.set(x, y, 0); g.goc.add(v); v.userData.i = i; g.goc.add(khoi([['hop', '#6875b8', [x, y - 1.36, .1], [2, .14, .8]], ['hop', '#ffc93c', [x, y - 1.36, .52], [2, .08, .04]]])); }); g.khung({ tu: [0, 3.2, 12], nhin: [0, d ? 3 : 2.5, 0], rong: d ? 5.6 : 6.6, cao: d ? 6 : 6.4 }); g.vungBong(0, 2, 8); },
    batDau(g, vd) {
      if (vd) g.cheDo = vd.kieu; oTr = manh = ke = vat = mauH = null;
      const N = (id, s, f, c) => { nut[id] = g.nut(s, () => f(), c); }; nut = {};
      N('ke', 'Kệ rô bốt', () => moKe(g), 'trai'); N('tiep', 'Tiếp theo', () => tiep(g), 'phai'); N('goiY', 'Gợi ý', () => goiY(g), 'phai'); N('het', 'Kết thúc', () => ket(g), 'phai');
      N('xoay', 'Xoay', () => sua(g, v => { v.goc -= PI / 4; })); N('mau', 'Đổi màu', () => sua(g, v => { v.c = MAU_TUDO[(MAU_TUDO.indexOf(v.c) + 1) % MAU_TUDO.length]; })); N('to', 'To hơn', () => phong(g, 1.18)); N('nho', 'Nhỏ lại', () => phong(g, 1 / 1.18));
      N('xoa', 'Xóa', () => { if (!chon) return; const v = chon; v.k.bo(); chon = vien = null; Khoi.boHan(v.o); vat = vat.filter(x => x !== v); g.keu.truot(); luuTD(g); }); N('xoaHet', 'Xóa hết', () => g.the('<h2>Xóa hết hình?</h2>', [{ ten: 'Giữ lại' }, { ten: 'Xóa hết', phu: 1, lam: () => { moTuDo(g); luuTD(g); } }])); N('anh', 'Tải ảnh', () => { Chung.taiVe(anhTD(g), 'robot-cua-em'); g.keu.dung(); });
      let d = doc(); khiDoiCo(() => { if (!g.dangChoi) return; if (d !== doc()) { if (pha === 'cho') return setTimeout(() => dispatchEvent(new Event('resize')), 900); d = doc(); if (pha === 'ke') moKe(g); else if (pha === 'tudo') moTuDo(g, vat); else if (pha === 'xong') { const x = li; moMau(g, x, true); hoanThanh2(g); } else if (pha === 'lap') moMau(g, li, true); } khungHinh(g); });
      if (g.cheDo === 'tudo') { diem = 0; g.noi('Em tự ghép một rô bốt theo ý mình nhé!'); return moTuDo(g, vd && vd.ds); }
      ds = MAU[g.lop]; diem = vd ? vd.diem : 0; xong = vd ? vd.xong : ds.map(() => false); moKe(g); g.noi('Em chọn một rô bốt để lắp nhé!');
    },
    capNhat(g) {
      if (pha === 'ke' && ke) ke.forEach((x, i) => { x.v.rotation.y = Math.sin(g.t * 1.2 + i) * .3; });
      if (pha === 'dau') g.goc.children.forEach(v => { if (v.userData.i !== undefined) v.rotation.y = Math.sin(g.t * 1.2 + v.userData.i) * .3; });
      if (pha === 'xong' && hop) { const t = g.t - t0, y = BO().san[1]; hop.position.y = y + Math.abs(Math.sin(t * 4)) * .14; hop.rotation.z = Math.sin(t * 4) * .05; hop.rotation.y = Math.sin(t * 2) * .35; }
    }
  });
  const hoanThanh2 = g => { pha = 'xong'; t0 = g.t; manh.forEach(x => { if (!x.dat) { x.k.bo(); x.o.visible = false; } }); bay(['ke', 'tiep']); };
  window.__game = { MAU, moMau: i => moMau(Thu.g, i), moKe: () => moKe(Thu.g), get ds() { return ds; }, get ke() { return ke; }, get manh() { return manh; }, get oTr() { return oTr; }, get pha() { return pha; }, get diem() { return diem; }, get vat() { return vat; }, get mauH() { return mauH; }, get chon() { return chon; }, get xong() { return xong; }, anh: () => anhTD(Thu.g), san: () => BO().san,
    dich: x => { const o = oTr.find(o => !o.day && o.p.ky === x.p.ky); return o && Thu.g.manHinh(o.o.position); }, giai: () => manh.filter(x => !x.dat && !x.thua).forEach(x => { x.o.position.copy(oTr.find(o => !o.day && o.p.ky === x.p.ky).o.position); tha(Thu.g, x); }) };
})();
