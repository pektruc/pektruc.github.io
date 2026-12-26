(function () {
  'use strict';
  const { khoi, tao } = Khoi, T = THREE, D = Khung.D, { doc, vuaKhung, khiDoiCo, chieu } = Chung, PI = Math.PI;
  /* 104 phím của bản 2D: [x, y, rộng, chữ, chữ phụ, cao], đơn vị là một phím */
  const PHIM = [
    [0, 0, 1, 'Esc'], [2, 0, 1, 'F1'], [3, 0, 1, 'F2'], [4, 0, 1, 'F3'], [5, 0, 1, 'F4'], [6.5, 0, 1, 'F5'], [7.5, 0, 1, 'F6'], [8.5, 0, 1, 'F7'], [9.5, 0, 1, 'F8'], [11, 0, 1, 'F9'], [12, 0, 1, 'F10'], [13, 0, 1, 'F11'], [14, 0, 1, 'F12'], [15.5, 0, 1, 'PrtSc'], [16.5, 0, 1, 'ScrLk'], [17.5, 0, 1, 'Pause'],
    [0, 1.5, 1, '`', '~'], [1, 1.5, 1, '1', '!'], [2, 1.5, 1, '2', '@'], [3, 1.5, 1, '3', '#'], [4, 1.5, 1, '4', '$'], [5, 1.5, 1, '5', '%'], [6, 1.5, 1, '6', '^'], [7, 1.5, 1, '7', '&'], [8, 1.5, 1, '8', '*'], [9, 1.5, 1, '9', '('], [10, 1.5, 1, '0', ')'], [11, 1.5, 1, '-', '_'], [12, 1.5, 1, '=', '+'], [13, 1.5, 2, 'Backspace'],
    [15.5, 1.5, 1, 'Insert'], [16.5, 1.5, 1, 'Home'], [17.5, 1.5, 1, 'PgUp'], [19, 1.5, 1, 'Num', 'Lock'], [20, 1.5, 1, '/'], [21, 1.5, 1, '*'], [22, 1.5, 1, '-'],
    [0, 2.5, 1.5, 'Tab'], [1.5, 2.5, 1, 'Q'], [2.5, 2.5, 1, 'W'], [3.5, 2.5, 1, 'E'], [4.5, 2.5, 1, 'R'], [5.5, 2.5, 1, 'T'], [6.5, 2.5, 1, 'Y'], [7.5, 2.5, 1, 'U'], [8.5, 2.5, 1, 'I'], [9.5, 2.5, 1, 'O'], [10.5, 2.5, 1, 'P'], [11.5, 2.5, 1, '[', '{'], [12.5, 2.5, 1, ']', '}'], [13.5, 2.5, 1.5, '\\', '|'],
    [15.5, 2.5, 1, 'Delete'], [16.5, 2.5, 1, 'End'], [17.5, 2.5, 1, 'PgDn'], [19, 2.5, 1, '7', 'Home'], [20, 2.5, 1, '8', '\u2191'], [21, 2.5, 1, '9', 'PgUp'], [22, 2.5, 1, '+', '', 2],
    [0, 3.5, 1.75, 'Caps', 'Lock'], [1.75, 3.5, 1, 'A'], [2.75, 3.5, 1, 'S'], [3.75, 3.5, 1, 'D'], [4.75, 3.5, 1, 'F'], [5.75, 3.5, 1, 'G'], [6.75, 3.5, 1, 'H'], [7.75, 3.5, 1, 'J'], [8.75, 3.5, 1, 'K'], [9.75, 3.5, 1, 'L'], [10.75, 3.5, 1, ';', ':'], [11.75, 3.5, 1, "'", '"'], [12.75, 3.5, 2.25, 'Enter'], [19, 3.5, 1, '4', '\u2190'], [20, 3.5, 1, '5'], [21, 3.5, 1, '6', '\u2192'],
    [0, 4.5, 2.25, 'Shift'], [2.25, 4.5, 1, 'Z'], [3.25, 4.5, 1, 'X'], [4.25, 4.5, 1, 'C'], [5.25, 4.5, 1, 'V'], [6.25, 4.5, 1, 'B'], [7.25, 4.5, 1, 'N'], [8.25, 4.5, 1, 'M'], [9.25, 4.5, 1, ',', '<'], [10.25, 4.5, 1, '.', '>'], [11.25, 4.5, 1, '/', '?'], [12.25, 4.5, 2.75, 'Shift'], [16.5, 4.5, 1, '\u2191'], [19, 4.5, 1, '1', 'End'], [20, 4.5, 1, '2', '\u2193'], [21, 4.5, 1, '3', 'PgDn'], [22, 4.5, 1, 'Enter', '', 2],
    [0, 5.5, 1.25, 'Ctrl'], [1.25, 5.5, 1.25, 'Win'], [2.5, 5.5, 1.25, 'Alt'], [3.75, 5.5, 6.25, 'Space'], [10, 5.5, 1.25, 'Alt'], [11.25, 5.5, 1.25, 'Win'], [12.5, 5.5, 1.25, 'Menu'], [13.75, 5.5, 1.25, 'Ctrl'], [15.5, 5.5, 1, '\u2190'], [16.5, 5.5, 1, '\u2193'], [17.5, 5.5, 1, '\u2192'], [19, 5.5, 2, '0', 'Ins'], [21, 5.5, 1, '.', 'Del']
  ].map(([x, y, w, chu, phu = '', h = 1], i) => ({ i, x, y, w, h, chu, phu, ky: [w, h, chu, phu].join('_') }));
  const N = PHIM.length, CAO = .42, HUT = 1.3, YP = .3;
  /* Màn hẹp chia bàn phím làm ba phần, mỗi lần xem một phần: [từ x, đến x, tên] */
  const VUNG = [[-.3, 8.5, 'Trái'], [6.7, 15.4, 'Giữa'], [14.8, 23.4, 'Phải']], vungCua = p => { const x = p.x + p.w / 2; return x < 7.7 ? 0 : x < 15.2 ? 1 : 2; };
  const ten = p => ({ Win: 'Windows', PgUp: 'Page Up', PgDn: 'Page Down', PrtSc: 'Print Screen', ScrLk: 'Scroll Lock', Space: 'phím cách' })[p.chu] || (p.chu + (/^(Caps|Num)$/.test(p.chu) ? ' Lock' : ''));
  const X = x => x - 11.5, Zz = y => y - 3.25, tam = p => [X(p.x + p.w / 2), YP, Zz(p.y + p.h / 2)];
  const mauPhim = p => p.chu === 'Esc' ? '#ff6b5e' : p.chu === 'Enter' ? '#ffb52e' : p.chu === 'Space' ? '#ffd9a3' : p.chu.length > 1 && !/^F\d/.test(p.chu) || /[\u2190-\u2193]/.test(p.chu) ? '#8fc3e8' : /^F\d/.test(p.chu) ? '#a9dcc3' : '#fffaf0';

  /* ---------- bảng chữ dùng chung một tấm hình ---------- */
  const OA = 128, CT = 16, HG = 8; let anhChu;
  function veChu() {
    const cv = document.createElement('canvas'); cv.width = OA * CT; cv.height = OA * HG; const c = cv.getContext('2d'); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff';
    PHIM.forEach((p, i) => { const x = i % CT * OA + OA / 2, y = (i / CT | 0) * OA + OA / 2, dai = p.chu.length > 2, mt = /[\u2190-\u2193]/;
      const viet = (s, y, co, w = OA - 14) => { if (mt.test(s)) { const a = { '\u2190': PI, '\u2192': 0, '\u2191': -PI / 2, '\u2193': PI / 2 }[s], r = co * .42; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(r, 0); c.lineTo(0, -r * .8); c.lineTo(0, -r * .28); c.lineTo(-r, -r * .28); c.lineTo(-r, r * .28); c.lineTo(0, r * .28); c.lineTo(0, r * .8); c.closePath(); c.fill(); c.restore(); return; } c.font = `700 ${co}px "Baloo 2", sans-serif`; const d = c.measureText(s).width; if (d > w) c.font = `700 ${co * w / d | 0}px "Baloo 2", sans-serif`; c.fillText(s, x, y + co * .06); };
      const c1 = p.chu === 'Space' ? 'Phím cách' : p.chu; if (p.phu === 'Lock') { viet(p.chu, y - 24, 46); viet(p.phu, y + 24, 46); } else if (p.phu) { const pd = p.phu.length > 1; viet(p.phu, y - 32, pd ? 34 : 46); viet(p.chu, y + 24, dai ? 44 : 66); } else viet(c1, y, p.chu.length === 1 ? 88 : dai ? 48 : 60, p.w > 1.2 ? OA - 4 : OA - 14); });
    anhChu = new T.CanvasTexture(cv); anhChu.colorSpace = T.SRGBColorSpace; anhChu.anisotropy = 4;
  }
  /** Ghi 6 đỉnh của nhãn phím p vào mảng pos/uv tại chỗ thứ k. */
  function nhan(pos, uv, k, p, [x, y, z]) { const a = .46, u0 = p.i % CT / CT, v1 = 1 - (p.i / CT | 0) / HG, u1 = u0 + 1 / CT, v0 = v1 - 1 / HG; [[-a, a, u0, v0], [a, a, u1, v0], [a, -a, u1, v1], [-a, a, u0, v0], [a, -a, u1, v1], [-a, -a, u0, v1]].forEach(([dx, dz, u, v], j) => { pos.set([x + dx, y, z + dz], (k * 6 + j) * 3); uv.set([u, v], (k * 6 + j) * 2); }); }
  function luoiNhan(ds, mau, mo) { const pos = new Float32Array(ds.length * 18), uv = new Float32Array(ds.length * 12), g = new T.BufferGeometry(); ds.forEach(([p, o], k) => o && nhan(pos, uv, k, p, o)); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: anhChu, color: mau, transparent: true, opacity: mo, depthWrite: false })); m.frustumCulled = false; m.userData.rieng = true; return m; }
  const vlNhan = new Map();
  const mu = (w, h, m) => { const a = w - .08, b = h - .08; return khoi([['hop', m, [0, CAO * .4, 0], [a, CAO * .8, b]], ['hop', m, [0, CAO * .72, -.02], [a - .14, CAO * .56, b - .14]]]); };
  function phimKhoi(p) { const o = mu(p.w, p.h, mauPhim(p)), n = luoiNhan([[p, [0, CAO + .012, -.02]]], '#2b2653', 1); n.material.map = anhChu; n.geometry.computeBoundingSphere(); o.add(n); return o; }

  /* ---------- trạng thái ---------- */
  let dat, thuTu, diem, sai, goi, chuoi, hien, vung, khay, bo, nhanDat, nhanMo, oMo, nut = [], robot, vui = 0, het, sang;
  const hep = () => innerWidth < innerHeight * 1.15, soDat = () => dat.filter(Boolean).length, zK = () => hep() ? 6.1 : 5.55;
  const khayK = () => hep() ? { w: 8.6, r: 3, x: X((VUNG[vung][0] + VUNG[vung][1]) / 2) } : { w: 22, r: 2, x: 0 };
  const veHud = g => g.hud({ diem, buoc: [soDat(), N], muc: { Chuỗi: chuoi > 1 && !hep() ? chuoi : null } });
  const luu = g => g.luuVan({ dat: dat.map(Number).join(''), diem, sai, goi });
  function dungCanh(g) {
    const R = g.goc, ds = [['hop', '#2f3f6b', [0, -.42, 2], [70, .3, 44]], ['hop', '#3a4d80', [0, -.25, 1.6], [28, .08, 15.5]], ['hop', '#26304f', [0, -.02, 0], [24.4, .44, 7.9]], ['hop', '#3a4668', [0, .12, 0], [23.6, .24, 7.1]]];
    for (let i = -6; i <= 6; i++) ds.push(['hop', '#44588f', [i * 2.1, -.205, 1.6], [.04, .02, 15.3]]); for (let i = -3; i <= 4; i++) ds.push(['hop', '#44588f', [0, -.205, i * 2.1], [27.6, .02, .04]]);
    PHIM.forEach(p => { const [x, , z] = tam(p); ds.push(['hop', '#1b2340', [x, .235, z], [p.w - .1, .03, p.h - .1]]); });
    for (const x of [19.3, 20.6, 21.9]) ds.push(['tru', '#7dffa8!', [X(x + .3), .26, Zz(.5)], [.18, .06, .18]]);
    R.add(khoi(ds));
    /* đồ nghề quanh bàn */
    R.add(khoi([['tru', '#ffb52e', [15.3, .05, -1], [.5, 2.2, .5], [PI / 2, 0, 0]], ['tru', '#cfd6e6', [15.3, .05, 1.2], [.18, 2.4, .18], [PI / 2, 0, 0]], ['tru', '#e8556a', [-15.4, .4, -1.5], [2, 1.1, 2]], ['tru', '#5b2f1c', [-15.4, .93, -1.5], [1.7, .08, 1.7]], ['vong', '#e8556a', [-16.6, .4, -1.5], [1, .3, 1], [PI / 2, 0, 0]], ['hop', '#8fc3e8', [-15.4, 0, 2.6], [2.2, .5, 3]], ['hop', '#fffaf0', [-15.3, 0, 2.62], [2.15, .36, 2.95]]]));
    if (!hep()) { robot = tao('robot'); robot.position.set(10.6, -.2, -4.75); robot.scale.setScalar(1.05); robot.rotation.y = -.25; R.add(robot); } else robot = null;
    /* phím đã lắp: mỗi cỡ phím một lưới dùng chung */
    bo = {}; PHIM.forEach(p => { const k = p.w + '_' + p.h; (bo[k] = bo[k] || { n: 0, ds: [] }).ds.push(p); });
    for (const k in bo) { const [w, h] = k.split('_').map(Number), m0 = mu(w, h, '#ffffff').children[0], m = new T.InstancedMesh(m0.geometry, m0.material, bo[k].ds.length); m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; R.add(m); bo[k].m = m; }
    nhanDat = luoiNhan(PHIM.map(p => [p, null]), '#2b2653', 1); nhanMo = luoiNhan(PHIM.map(p => [p, [tam(p)[0], .335, tam(p)[2]]]), '#dfe6ff', .8); R.add(nhanMo, nhanDat); nhanMo.visible = hien;
    oMo = new T.Group(); R.add(oMo);
    dat.forEach((d, i) => d && themPhim(PHIM[i]));
  }
  function themPhim(p) { const b = bo[p.w + '_' + p.h], [x, y, z] = tam(p), i = b.n++; b.m.setMatrixAt(i, new T.Matrix4().makeTranslation(x, y - .02, z)); b.m.setColorAt(i, new T.Color(mauPhim(p))); b.m.count = b.n; b.m.instanceMatrix.needsUpdate = true; b.m.instanceColor.needsUpdate = true;
    const a = nhanDat.geometry.attributes; nhan(a.position.array, a.uv.array, p.i, p, [x, y - .02 + CAO + .014, z - .02]); a.position.needsUpdate = a.uv.needsUpdate = true; const q = nhanMo.geometry.attributes.position; for (let k = p.i * 6; k < p.i * 6 + 6; k++) q.setXYZ(k, 0, -9, 0); q.needsUpdate = true; }

  /* ---------- khay ---------- */
  /** Xếp các phím còn lại vào khay theo thứ tự xáo sẵn, phím dài chiếm nhiều chỗ hơn; phím nào không vừa thì chờ lượt. */
  function xepKhay(g, dau) {
    const K = khayK(), H = 1.24, hang = Array.from({ length: K.r }, () => []), rong = Array(K.r).fill(0), chon = [], cap = Array(K.r).fill(K.w - .5);
    const con = thuTu.filter(i => !dat[i] && (!hep() || vungCua(PHIM[i]) === vung)), cu = new Map(khay.map(k => [k.p.i, k]));
    con.sort((a, b) => (cu.has(b) ? 1 : 0) - (cu.has(a) ? 1 : 0));
    for (const i of con) { const p = PHIM[i], w = p.w + .3; let r = p.h > 1 ? -1 : rong.findIndex(x => x + w <= K.w - .4); if (p.h > 1) { for (let q = 0; q + 1 < K.r; q++) if (Math.max(rong[q], rong[q + 1]) + w <= K.w - .4 && !hang.some(h => h.some(c => c.cao))) { r = q; break; } } if (r < 0) continue; if (p.h > 1) { const x = Math.max(rong[r], rong[r + 1]); hang[r].push({ i, x, w, cao: 1 }); rong[r] = rong[r + 1] = x + w; } else { hang[r].push({ i, x: rong[r], w }); rong[r] += w; } chon.push(i); }
    const gi = new Set(chon); khay.filter(k => !gi.has(k.p.i)).forEach(k => { k.k.bo(); Khoi.boHan(k.o); }); khay = khay.filter(k => gi.has(k.p.i)); const maxR = Math.max(...rong, 1);
    hang.forEach((h, r) => h.forEach(c => { const p = PHIM[c.i], v = [K.x - maxR / 2 + c.x + c.w / 2, 0, zK() + (r - (K.r - 1) / 2 + (c.cao ? .5 : 0)) * H]; let k = khay.find(k => k.p.i === c.i);
      if (!k) { const o = phimKhoi(p); k = { p, o }; o.position.set(...v); if (!dau) { o.position.x += 3; o.scale.setScalar(.01); g.phong(o, .01, 1, .3); } g.goc.add(o); k.k = Chung.keo(g, o, { mat: 'san', nang: .75, khiNhac() { sangO(p); }, khiKeo() { sangO(p, ganNhat(g, k)); }, khiTha() { tha(g, k); } }); khay.push(k); }
      k.o.userData.cho.set(...v); if (dau) k.o.position.set(...v); else g.den(k.o, v, .3); }));
  }
  function veKhay(g) { if (khayK.m) Khoi.boHan(khayK.m); const K = khayK(), h = K.r * 1.24 + .3; khayK.m = khoi([['hop', '#d98a4b', [K.x, -.16, zK()], [K.w + .5, .24, h + .4]], ['hop', '#7a4a2a', [K.x, -.08, zK()], [K.w + .1, .16, h]], ['hop', '#8d5834', [K.x, -.02, zK()], [K.w, .08, h - .1]]]); g.goc.add(khayK.m); }
  /** Tô sáng các ô hợp với phím đang cầm (chỉ khi đang bật gợi ý chữ), ô gần nhất sáng hơn. */
  function sangO(p, gan) { const k = p ? p.ky + (gan ? gan.i : '') : ''; if (sang === k) return; sang = k; [...oMo.children].forEach(Khoi.boHan); if (!p) return; PHIM.forEach(q => { if (dat[q.i] || q.ky !== p.ky || (!hien && q !== gan)) return; themSang(q, q === gan ? '#7dffa8' : '#ffd84d', q === gan ? .85 : .5); }); }
  function themSang(q, mau, mo) { const [x, , z] = tam(q), m = new T.Mesh(new T.BoxGeometry(q.w - .06, .12, q.h - .06), new T.MeshBasicMaterial({ color: mau, transparent: true, opacity: mo })); m.position.set(x, .3, z); m.userData.rieng = true; oMo.add(m); return m; }
  function ganNhat(g, k) { const v = chieu(g, k.o.position, YP, 'y'); let b = null, d = HUT; PHIM.forEach(q => { if (dat[q.i] || q.ky !== k.p.ky) return; const [x, , z] = tam(q), e = Math.hypot(x - v.x, z - v.z); if (e < d) { d = e; b = q; } }); return b; }
  function tha(g, k) {
    const q = ganNhat(g, k); sangO(null); if (het) return;
    if (!q) { const v = k.o.position; if (v.z < zK() - khayK().r * .62 - .4) { sai++; chuoi = 0; g.keu.sai(); veHud(g); g.bao('Chưa đúng ô, em thử lại nhé', 1.5, 'ko'); } k.o.userData.ve(); return; }
    k.k.bo(); Khoi.boHan(k.o); khay = khay.filter(x => x !== k); dat[q.i] = true;
    /* hai phím giống hệt nhau (Ctrl, Alt, Win) đổi chỗ được: ô nào đã lắp thì phím còn lại nhận ô kia */
    if (q.i !== k.p.i) { const j = thuTu.indexOf(q.i); if (j >= 0) thuTu[j] = k.p.i, thuTu[thuTu.indexOf(k.p.i)] = q.i; const kh = khay.find(x => x.p.i === q.i); if (kh) kh.p = PHIM[k.p.i]; }
    themPhim(q); const [x, , z] = tam(q); chuoi++; const c = 10 + Math.min(chuoi - 1, 5) * 2; diem += c; g.keu.gan(); g.hat([x, .8, z], { n: 8, manh: 2, to: .14 }); g.bay('+' + c, [x, 0, z]); veHud(g); luu(g); vui = .9;
    if (chuoi >= 5 && chuoi % 5 === 0) { g.noi(`Chuỗi ${chuoi} phím đúng liên tiếp, giỏi lắm!`); g.bao(`${chuoi} phím đúng liên tiếp!`, 1.8, 'ok'); }
    if (soDat() === N) return thang(g);
    if (hep() && !PHIM.some(p => !dat[p.i] && vungCua(p) === vung)) { g.bao('Xong phần này! Sang phần khác nào', 2, 'ok'); doiVung(g, [0, 1, 2].find(v => PHIM.some(p => !dat[p.i] && vungCua(p) === v))); } else xepKhay(g);
  }
  async function thang(g) { het = true; const l = g.luot; g.keu.thang(); g.bao('Bàn phím đã đủ 104 phím!', 0, 'ok'); vuaKhung(g, [[-12.2, 0, -3.9], [12.2, 0, -3.9], [-12.2, 0, 3.9], [12.2, 0, 3.9]], [0, 1, .75], {}, .8); g.vungBong(0, 0, 13); vui = 9; for (let i = 0; i < 4; i++) { g.hat([D.ngau(-8, 8), 1, D.ngau(-2, 2)], { n: 40, manh: 6, to: .25 }); await g.cho(.5); if (l !== g.luot) return; }
    const p = sai + goi; g.ket({ diem, sao: p <= 8 ? 3 : p <= 25 ? 2 : 1, khen: 'Em đã lắp xong bàn phím!', chiTiet: 'Em đã đặt đủ 104 phím vào đúng chỗ.' }); }
  async function goiY(g) {
    if (het) return; const k = khay[0]; if (!k) return; goi++; const q = PHIM.find(q => !dat[q.i] && q.ky === k.p.ky), l = g.luot; g.lac(k.o); g.bao(`Phím <b>${ten(k.p)}</b> nằm ở ô nhấp nháy`, 2.4); const m = themSang(q, '#ff9f1c', .95); sang = '?'; for (let i = 0; i < 6; i++) { m.visible = i % 2 === 0; await g.cho(.28); if (l !== g.luot) return; } if (m.parent) Khoi.boHan(m); if (sang === '?') sang = '';
  }
  function khungHinh(g, muot) {
    const K = khayK(), h = K.r * .62 + .4;
    if (hep()) { const [a, b] = VUNG[vung]; vuaKhung(g, [[X(a), 0, -3.6], [X(b), 0, -3.6], [X(a), 0, zK() + h], [X(b), 0, zK() + h]], [0, 1, .42], { tren: 112, duoi: 122, ben: 2 }, muot); g.vungBong(K.x, 1.5, 8.5); }
    else { vuaKhung(g, [[-11.9, 0, -3.7], [11.9, 0, -3.7], [-11.4, 0, zK() + h], [11.4, 0, zK() + h]], [0, 1, .34], { tren: 114, duoi: 62, ben: 6 }, muot); g.vungBong(0, 1, 13.5); }
  }
  function doiVung(g, v) { if (het || !hep()) return; vung = v; nutVung.forEach((n, i) => { n.style.background = i === v ? '#3d2c9e' : ''; n.style.color = i === v ? '#fff' : ''; }); veKhay(g); khay.forEach(k => { k.k.bo(); Khoi.boHan(k.o); }); khay = []; xepKhay(g, true); khungHinh(g, .6); }
  let nutVung = [];
  function dungVan(g) { het = false; sang = ''; [...g.goc.children].forEach(Khoi.boHan); khayK.m = null; if (khay) khay.forEach(k => k.k.bo()); khay = []; dungCanh(g); veKhay(g); xepKhay(g, true); khungHinh(g); veHud(g); nutVung.forEach((n, i) => { n.style.display = hep() ? '' : 'none'; n.style.background = i === vung ? '#3d2c9e' : ''; n.style.color = i === vung ? '#fff' : ''; }); }
  function vanMoi() { dat = Array(N).fill(false); thuTu = D.xao(PHIM.map(p => p.i)); diem = sai = goi = chuoi = 0; vung = 0; }

  Khung.game({
    slug: 'lap-rap-ban-phim', ten: 'Lắp Ráp Bàn Phím', lop: [3, 4], ban2d: 'game-chung/lap-rap-ban-phim/', coVanDo: true, nutChoi: 'Bắt đầu lắp',
    moTa: 'Bàn phím bị tháo hết phím. Em hãy lắp lại đủ 104 phím.', cachChoi: ['Kéo phím từ khay thả vào đúng ô', 'Tắt chữ mờ để tự nhớ chỗ của phím', 'Lắp đúng liên tiếp được thêm điểm'],
    canh: { troi: ['#2f3f6b', '#2f3f6b'], suong: null, duoi: '#9fb0e0', sangNen: 2, nang: 1.9 },
    tao() { veChu(); },
    manCho(g) { khiDoiCo(null); dat = PHIM.map((p, i) => i * 7 % 10 < 7); hien = true; khay = []; het = true; dungCanh(g); const v = PHIM.filter(p => !dat[p.i]).slice(0, 14); v.forEach((p, i) => { const o = phimKhoi(p); o.position.set(-9 + i % 7 * 3, -.15, 5.1 + (i / 7 | 0) * 1.7); o.rotation.y = i * 1.3 % .8 - .4; g.goc.add(o); }); g.khung({ tu: [0, 15, 11], nhin: [0, 0, 1], rong: doc() ? 17 : 27 }); g.vungBong(0, 1, 14); },
    batDau(g, vd) {
      khay = []; vanMoi(); hien = true; if (vd) { dat = [...vd.dat].map(c => c === '1'); diem = vd.diem; sai = vd.sai; goi = vd.goi; vung = Math.max(0, [0, 1, 2].find(v => PHIM.some(p => !dat[p.i] && vungCua(p) === v)) || 0); }
      nutVung = VUNG.map(([, , t], i) => g.nut(t, () => doiVung(g, i), 'giua')); nutVung[0].parentNode.style.bottom = '66px';
      nut = [g.nut('Tắt chữ mờ', b => { hien = !hien; nhanMo.visible = hien; b.textContent = hien ? 'Tắt chữ mờ' : 'Bật chữ mờ'; g.keu.cham(); }, 'trai'), g.nut('Chỉ chỗ', () => goiY(g), 'phai'), g.nut('Làm lại', () => g.the('<h2>Tháo hết phím ra?</h2><p>Em sẽ lắp lại từ đầu, điểm về 0.</p>', [{ ten: 'Lắp tiếp' }, { ten: 'Làm lại', phu: 1, lam() { vanMoi(); g.luuVan(null); g.keu.truot(); dungVan(g); } }]), 'phai')];
      dungVan(g); g.bao('Kéo từng phím vào đúng ô', 3.5); g.noi('Hãy kéo từng phím vào đúng vị trí để lắp lại bàn phím nhé!');
      let d = hep(); khiDoiCo(() => { if (!g.dangChoi || het) return; if (d !== hep()) { d = hep(); dungVan(g); } else khungHinh(g); });
    },
    capNhat(g, dt) { if (vui > 0) vui -= dt; if (robot) robot.dien(vui > 0 ? 'vui' : 'dung', g.t); }
  });
  window.__game = { PHIM, get khay() { return khay; }, get dat() { return dat; }, get diem() { return diem; }, get sai() { return sai; }, get vung() { return vung; }, soDat, zK, dich: k => { const q = PHIM.find(q => !dat[q.i] && q.ky === k.p.ky); return Thu.g.manHinh(tam(q)); },
    lap(n) { while (n-- > 0 && khay.length) { const k = khay[0], q = PHIM.find(q => !dat[q.i] && q.ky === k.p.ky); k.o.position.set(...tam(q)); tha(Thu.g, k); } } };
})();
