(function () {
  'use strict';
  const { khoi, tao, vua, chu, anh, rai, boHan } = Khoi, D = Khung.D, T = THREE;
  const net = (d, m = '#241d4f', w = 3) => `<path d="${d}" fill="none" stroke="${m}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, o = (x, y, w, h, f, r = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`, tron = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  /* 20 cổng chép từ lop-4/robot-ve-nha, dễ trước khó sau. h: phần cứng, m: phần mềm. Phần cứng: vật 3D trong thư viện, phần mềm: hình hiện trên máy tính xách tay */
  const CONG = [
    ['Chuột máy tính', 'h', 'Chuột cầm được, di chuyển bằng tay.', 'chuot', '<path d="M32 10c-10 0-15 8-15 21v7c0 10 6 17 15 17s15-7 15-17v-7c0-13-5-21-15-21z" fill="#8b90a8"/>' + net('M17 29h30M32 10v19', '#fff') + o(29, 15, 6, 11, '#3f7dff', 3)],
    ['Bàn phím', 'h', 'Bàn phím có các phím bấm được bằng tay.', 'banphim', o(5, 18, 54, 30, '#43475f', 6) + [0, 1, 2, 3, 4, 5].map(i => o(10 + i * 7.6, 23, 5.5, 5.5, '#fff', 1.5) + o(10 + i * 7.6, 31, 5.5, 5.5, '#fff', 1.5)).join('') + o(18, 39, 28, 5, '#fff', 1.5)],
    ['Màn hình', 'h', 'Màn hình là thiết bị nhìn thấy, sờ được.', 'manhinh', o(6, 10, 52, 35, '#2c2f45', 5) + o(10, 14, 44, 27, '#7fd4ff', 2) + o(28, 45, 8, 7, '#8b90a8', 0) + o(19, 51, 26, 5, '#2c2f45', 2)],
    ['Loa', 'h', 'Loa là thiết bị phát ra âm thanh, cầm được.', 'loa', o(17, 6, 30, 52, '#43475f', 5) + tron(32, 39, 11, '#d8dcea') + tron(32, 39, 5, '#3f7dff') + tron(32, 17, 6, '#d8dcea')],
    ['Tai nghe', 'h', 'Tai nghe là thiết bị đeo vào tai được.', 'tainghe', net('M13 40v-7a19 19 0 0 1 38 0v7', '#43475f', 6) + o(7, 35, 13, 20, '#e8354a', 6) + o(44, 35, 13, 20, '#e8354a', 6)],
    ['Máy in', 'h', 'Máy in là máy móc đặt trên bàn, sờ được.', 'mayin', o(18, 7, 28, 17, '#cfd6ea', 2) + o(7, 22, 50, 24, '#6a7090', 5) + o(16, 37, 32, 20, '#fff', 2) + net('M22 44h20M22 50h14', '#3f7dff') + tron(50, 29, 2.5, '#5dff9b')],
    ['Trò chơi điện tử', 'm', 'Trò chơi chạy trên máy là một phần mềm.', '', '<path d="M18 18h28c9 0 14 9 14 20 0 11-9 13-14 5l-3-4H21l-3 4C13 51 4 49 4 38c0-11 5-20 14-20z" fill="#5b3fd0"/>' + net('M19 24v11M13.500 29.500h11', '#fff', 4) + tron(42, 26, 3, '#ffc21a') + tron(49, 31, 3, '#ff7a8a') + tron(42, 35, 3, '#5dff9b')],
    ['USB (thẻ nhớ)', 'h', 'USB cắm vào máy để lưu dữ liệu, cầm được.', 'usb', o(22, 5, 20, 16, '#b9c0d6', 2) + o(26, 10, 4, 5, '#43475f', 0) + o(34, 10, 4, 5, '#43475f', 0) + o(17, 20, 30, 39, '#e8354a', 6) + o(23, 29, 18, 20, '#fff', 2)],
    ['YouTube', 'm', 'YouTube là ứng dụng để xem video.', '', o(5, 10, 54, 44, '#2c2f45', 6) + o(9, 14, 46, 28, '#ffb3a6', 2) + '<path d="M27 19v18l15-9z" fill="#fff"/>' + net('M11 48h42', '#8b90a8', 3) + net('M11 48h16', '#e8354a', 3) + tron(27, 48, 3.500, '#e8354a')],
    ['Webcam', 'h', 'Webcam là thiết bị gắn vào máy, cầm được.', 'webcam', o(11, 9, 42, 32, '#2c2f45', 10) + tron(32, 25, 11, '#d8dcea') + tron(32, 25, 7, '#1b2a6b') + tron(35, 22, 2, '#7fd4ff') + o(28, 41, 8, 8, '#8b90a8', 0) + o(17, 48, 30, 7, '#43475f', 3)],
    ['Paint', 'm', 'Paint là chương trình để vẽ trên máy.', '', '<path d="M32 9C17 9 6 19 6 32s11 23 24 23c5 0 5-4 3-7-3-5 0-9 6-9h9c6 0 10-4 10-10C58 17 46 9 32 9z" fill="#e2b984"/>' + tron(20, 26, 4.500, '#e8354a') + tron(32, 19, 4.500, '#ffc21a') + tron(44, 25, 4.500, '#2fb562') + tron(18, 38, 4.500, '#3f7dff')],
    ['Micro', 'h', 'Micro là thiết bị thu tiếng nói, cầm được.', 'micro', o(23, 5, 18, 31, '#8b90a8', 9) + net('M23 15h18M23 22h18', '#fff', 2) + net('M15 28a17 17 0 0 0 34 0M32 45v9M21 56h22', '#43475f', 4)],
    ['Zalo', 'm', 'Zalo là ứng dụng nhắn tin, gọi điện.', '', '<path d="M13 9h38a7 7 0 0 1 7 7v23a7 7 0 0 1-7 7H28L16 57V46h-3a7 7 0 0 1-7-7V16a7 7 0 0 1 7-7z" fill="#2f7df0"/>' + net('M18 22h28M18 32h18', '#fff', 4)],
    ['Máy chiếu', 'h', 'Máy chiếu chiếu hình lên tường, là thiết bị.', 'maychieu', o(5, 20, 54, 27, '#aab2cc', 6) + tron(43, 33, 10, '#43475f') + tron(43, 33, 6, '#ffe58a') + net('M12 28h15M12 34h15M12 40h15', '#43475f', 2.500) + o(11, 47, 8, 5, '#43475f', 1) + o(45, 47, 8, 5, '#43475f', 1)],
    ['Word', 'm', 'Word là chương trình để gõ văn bản.', '', o(12, 5, 40, 54, '#fff', 4) + '<rect x="12" y="5" width="40" height="54" rx="4" fill="none" stroke="#2b62c9" stroke-width="3"/>' + net('M20 17h24M20 25h24M20 33h24M20 41h14', '#2b62c9')],
    ['Ổ cứng', 'h', 'Ổ cứng là thiết bị lưu trữ, cầm được.', 'ocung', o(12, 5, 40, 54, '#43475f', 5) + tron(32, 26, 15, '#d8dcea') + tron(32, 26, 4, '#8b90a8') + net('M43 49L36 31', '#3f7dff', 4) + tron(44, 50, 4, '#ffc21a')],
    ['PowerPoint', 'm', 'PowerPoint là chương trình làm trình chiếu.', '', o(6, 10, 52, 36, '#d9572f', 4) + o(11, 15, 42, 26, '#fff', 2) + o(17, 28, 7, 10, '#d9572f', 1) + o(28, 22, 7, 16, '#ffc21a', 1) + o(39, 18, 7, 20, '#3f7dff', 1) + net('M32 46v5M22 57l10-6 10 6', '#241d4f')],
    ['Trình duyệt web', 'm', 'Trình duyệt (Cốc Cốc, Chrome) là phần mềm để lướt web.', '', tron(32, 32, 26, '#3f9df5') + net('M6 32h52M32 6v52M32 6c-16 14-16 38 0 52M32 6c16 14 16 38 0 52', '#fff', 2.500)],
    ['Phần mềm diệt virus', 'm', 'Diệt virus là phần mềm bảo vệ máy tính.', '', '<path d="M32 5l23 8v17c0 15-10 24-23 29C19 54 9 45 9 30V13z" fill="#2fb562"/>' + net('M21 31l8 8 15-17', '#fff', 5)],
    ['Windows', 'm', 'Windows là hệ điều hành, là chương trình chạy trên máy.', '', [[7, 7], [34, 7], [7, 34], [34, 34]].map(([x, y]) => o(x, y, 23, 23, '#2f8fe8', 2)).join('')]
  ];
  const N = CONG.length, BUOC = 7, NHOM = { h: 'Phần cứng', m: 'Phần mềm' }, KHEN = ['Giỏi quá!', 'Chính xác!', 'Tuyệt vời!', 'Đúng rồi!', 'Xuất sắc!', 'Hay lắm!', 'Rô bốt tiến lên!'];
  const hinh = i => `<svg viewBox="0 0 64 64">${CONG[i][4]}</svg>`;
  let rb, cong, idx, sao, sai, nhaDen;
  // đường cầu gỗ uốn trên đầm sen, đi về phía -z. s = 0 là bến xuất phát, cổng i đứng ở s = i + 1
  const X = s => Math.sin(s * .75) * 2.6, P = (s, y = 0) => new T.Vector3(X(s), y, -s * BUOC), HUONG = s => Math.atan2(-(X(s + .02) - X(s - .02)), .04 * BUOC);

  function canh(g, mo) {
    const R = g.goc, dai = (N + 2) * BUOC, dat = (v, x, y, z, s = 1, r = 0) => { v.position.set(x, y, z); v.scale.setScalar(s); v.rotation.y = r; R.add(v); return v; };
    R.add(khoi([['hop', '#4fbfc4', [0, -1.1, -dai / 2], [170, .8, dai + 120]]]));
    const van = [], coc = []; for (let s = -.9; s <= N + 1.4; s += .085) { const p = P(s); van.push([p.x, -.09, p.z, HUONG(s)]); if (Math.round(s / .085) % 7 === 0) { const a = HUONG(s), c = Math.cos(a), k = Math.sin(a); for (const d of [-1.55, 1.55]) coc.push([p.x + c * d, -.3, p.z - k * d]); } }
    R.add(rai([['hop', '#d9a066', [0, 0, 0], [3, .16, .52]]], van), rai([['tru', '#8c5a34', [0, 0, 0], [.2, 1.2, .2]], ['cau', '#ffe9a8', [0, .68, 0], [.22, .22, .22]]], coc));
    const rong = (a, b) => D.chon([-1, 1]) * D.ngau(a, b), cho = (n, a, b, y) => Array.from({ length: n }, () => { const s = D.ngau(-2, N + 3); return [X(s) + rong(a, b), y, -s * BUOC, D.ngau(0, 6.28), D.ngau(.8, 1.5)]; });
    R.add(rai([['tru', '#3f9a5c', [0, 0, 0], [1.5, .08, 1.3]], ['tru', '#57b56d', [.9, .01, .6], [.9, .08, .9]]], cho(130, 3, 24, -.66)));
    R.add(rai([...[0, 1, 2, 3, 4, 5].map(i => ['cau', i % 2 ? '#ff8fb8' : '#ffb3cf', [Math.sin(i * 1.047) * .24, .2, Math.cos(i * 1.047) * .24], [.3, .44, .3]]), ['cau', '#ffd84d', [0, .28, 0], [.26, .26, .26]], ['tru', '#3f9a5c', [0, -.02, 0], [1.2, .07, 1.2]]], cho(60, 3, 17, -.62)));
    // cù lao nhỏ có cây hai bên
    for (let i = 0; i < 16; i++) { const s = i * 1.4 - .3, x = X(s) + (i % 2 ? 1 : -1) * D.ngau(8.5, 14), z = -s * BUOC; dat(khoi([['cau8', '#f0d9a0', [0, 0, 0], [7, 1.6, 6]], ['cau8', '#7fca68', [0, .35, 0], [5.6, 1.5, 4.8]]]), x, -.75, z, 1, i); dat(tao(['cay', 'thong', 'cay', 'thong', 'bui'][i % 5]), x, .2, z, 1.5, i); dat(tao(i % 3 ? 'hoa' : 'da'), x + 1.3, .1, z + 1.3, 1.1, i); }
    for (let i = 0; i < 9; i++) { const m = dat(tao('may'), rong(9, 28), D.ngau(9, 14), -i * 19 - 14, D.ngau(1.4, 2.2)); m.traverse(c => { c.castShadow = false; }); }
    cong = CONG.map((c, i) => taoCong(R, i, i < mo));
    // nhà cuối cầu
    const e = P(N + 1.9); R.add(khoi([['cau8', '#f0d9a0', [e.x, -.9, e.z - 2], [16, 2, 13]], ['cau8', '#7fca68', [e.x, -.55, e.z - 2.4], [14, 1.6, 11]]])); dat(tao('nha'), e.x, .1, e.z - 2.6, 1.9); nhaDen = khoi([['hop', '#ffe58a!', [0, 0, 0], [.72, .72, .06]]]); for (const x of [-1.235, 1.235]) { const d = nhaDen.clone(); d.position.set(e.x + x, 1.9, e.z - .9); R.add(d); } dat(tao('cay'), e.x + 4.4, 0, e.z - 2.4, 1.6); dat(tao('codich', { mau: '#2fb562' }), e.x - 3, 0, e.z - .2, 1.2); const t = chu('Nhà của rô bốt', .62, { nen: '#3d2c9e', mau: '#ffffff' }); t.position.set(e.x, 4.1, e.z - .4); R.add(t);
    rb = tao('robot'); rb.kieu = 'dung'; R.add(rb);
  }
  function taoCong(R, i, mo) {
    const s = i + 1, G = new T.Group(), p = P(s); G.position.copy(p); G.rotation.y = HUONG(s); const m = ['#e8553f', '#7a4fd0', '#e08a00', '#2f7fd6'][i / 5 | 0];
    G.add(khoi([...[-1, 1].flatMap(k => [['hop', '#f6efe0', [k * 1.75, .3, 0], [.62, .9, .62]], ['hop', m, [k * 1.75, 1.75, 0], [.42, 2.3, .42]]]), ['hop', m, [0, 2.92, 0], [4.7, .3, .5]], ['hop', '#f6efe0', [0, 3.16, 0], [5.1, .2, .66]]]));
    const sg = chu('Cổng ' + s, .42, { nen: '#ffffff', mau: '#241d4f' }); sg.position.set(0, 2.9, .36); G.add(sg);
    const canhC = [-1, 1].map(k => { const c = new T.Group(); c.position.set(k * 1.52, 0, 0); c.add(khoi([['hop', '#8c5a34', [-k * .74, 1.15, 0], [1.42, 2, .14]], ['hop', '#a86f3c', [-k * .74, 1.75, .08], [1.42, .16, .06]], ['hop', '#a86f3c', [-k * .74, .55, .08], [1.42, .16, .06]]])); G.add(c); return c; });
    // bảng hình treo trước cổng
    const b = new T.Group(); b.add(khoi([['hop', '#241d4f', [0, 0, 0], [1.72, 1.72, .1]], ['hop', '#ffffff', [0, 0, .05], [1.56, 1.56, .06]]])); const h = anh(hinh(i), 1.3, 1.3); h.position.z = .1; b.add(h); b.position.set(0, 4.25, .1); G.add(b);
    R.add(G); const c = { G, canhC, b, s }; if (mo) G.visible = false; return c;
  }
  const quayCanh = (c, t) => { c.canhC[0].rotation.y = 1.75 * t; c.canhC[1].rotation.y = -1.75 * t; };
  const nhinCong = (g, muot) => { const s = idx + 1, p = P(s), a = HUONG(s), h = new T.Vector3(Math.sin(a + .16), 0, Math.cos(a + .16)); g.khung({ tu: [p.x + h.x * 10, 3.9, p.z + h.z * 10], nhin: [p.x, 2.55, p.z], rong: 5.6, cao: 6.1, muot }); g.vungBong(p.x, p.z + 1, 9); };
  const datRobot = s => { rb.position.copy(P(s)); rb.rotation.y = HUONG(s) + Math.PI; };
  const CHO = i => i + 1 - .3;                                    // robot dừng trước cổng, đứng lệch trái để lộ cổng
  const dungCho = i => { const s = CHO(i), a = HUONG(s); rb.position.copy(P(s)); rb.position.x -= Math.cos(a) * .95; rb.position.z += Math.sin(a) * .95; rb.rotation.y = a + .35; };
  const veHud = g => g.hud({ buoc: [idx, N], muc: { Sao: sao } });
  async function hienVat(g, c, i) {                               // trả lời xong: phần cứng thành vật thật, phần mềm hiện trên màn hình máy tính
    const cung = CONG[i][1] === 'h', v = new T.Group(); let m; if (cung) m = vua(tao(CONG[i][3]), 1.5); else { m = vua(tao('laptop'), 1.7); const a = anh(`<svg viewBox="0 0 64 44"><rect width="64" height="44" fill="#fff"/><svg x="14" y="4" width="36" height="36" viewBox="0 0 64 64">${CONG[i][4]}</svg></svg>`, 1.5, 1.03); a.position.set(0, .755, -.345); a.rotation.x = -.18; m.add(a); }
    v.add(khoi([['tru', '#f6efe0', [0, .35, 0], [1.5, .7, 1.5]], ['tru', '#ffc21a', [0, .72, 0], [1.6, .08, 1.6]]]), m); m.position.y = .76; v.position.set(1.0, 0, 1.75); c.G.add(v); c.vat = v; c.m = m; await g.chay(.45, t => { v.scale.setScalar(Math.max(.01, t)); }, 'nay');
  }
  async function di(g) {                                          // qua cổng rồi đi tiếp tới cổng sau
    const l = g.luot, c = cong[idx], a = rb.position.clone(), s0 = CHO(idx); idx++; veHud(g); const cuoi = idx === N, s1 = cuoi ? N + 1.15 : CHO(idx); g.keu.truot(); await g.chay(.4, t => quayCanh(c, t)); if (l !== g.luot) return;
    if (c.vat) { const v = c.vat; c.vat = c.m = null; g.chay(.3, t => v.scale.setScalar(Math.max(.01, 1 - t)), 'vao', .1).then(() => boHan(v)); }
    const mayDi = () => { if (cuoi) { const p = P(N + 1.4); g.khung({ tu: [p.x + 2, 4.2, p.z + 12.5], nhin: [p.x, 2.2, p.z - 1], rong: 9, muot: 1.4 }); g.vungBong(p.x, p.z, 11); } else nhinCong(g, 1.1); };
    // cổng đã qua lặn xuống nước rồi máy quay mới đi theo, kẻo cổng che mất rô bốt
    g.chay(.45, t => { c.G.position.y = -5.6 * t; }, 'vao', .75).then(() => { if (l !== g.luot) return; c.G.visible = false; mayDi(); });
    rb.kieu = 'chay'; const r0 = HUONG(s0); await g.chay(cuoi ? 2.3 : 2, t => { const s = s0 + (s1 - s0) * t, p = P(s), k = Math.max(0, 1 - t * 6), q = cuoi ? 0 : Math.max(0, (t - .86) / .14), h = HUONG(s); p.x -= Math.cos(h) * .95 * q; p.z += Math.sin(h) * .95 * q; rb.position.copy(p); if (k > 0) rb.position.lerp(new T.Vector3(p.x + (a.x - P(s0).x), 0, p.z + (a.z - P(s0).z)), k); rb.rotation.y = q ? h + Math.PI * (1 - q) + .35 * q : r0 + (h - r0) * 1 + Math.PI; }, 'mem'); if (l !== g.luot) return; rb.kieu = 'dung'; if (!cuoi) dungCho(idx);
  }
  async function choi(g) {
    const l = g.luot;
    while (idx < N) {
      const i = idx, [ten, loai, vi] = CONG[i], c = cong[i]; rb.kieu = 'dung';
      const kq = await g.hoi({ phan: `Cổng ${i + 1} trên ${N}`, cau: `${ten} là phần cứng hay phần mềm?`, dapAn: ['Phần cứng', 'Phần mềm'], dung: loai === 'h' ? 0 : 1, giuThuTu: true, cot: 2, ghiNho: vi, tiep: k => !k.dung ? 'Thử lại cổng này' : i + 1 < N ? 'Đi tiếp' : 'Về nhà',
        khiChon: k => { if (k.dung) { sao++; veHud(g); g.bay('+1', c.G, null); g.hat(c.b.getWorldPosition(new T.Vector3()), { n: 26, manh: 3.5 }); g.bao(D.chon(KHEN), 1.4, 'ok'); rb.kieu = 'vui'; if (!c.vat) hienVat(g, c, i); } else { if (!sai.includes(i)) sai.push(i); rb.kieu = 'buon'; g.lac(c.b); if (!c.vat) hienVat(g, c, i); } } });
      if (l !== g.luot) return; g.bao(''); if (!kq.dung) { if (c.vat) { boHan(c.vat); c.vat = c.m = null; } continue; }
      g.luuVan(i + 1 < N ? { idx: i + 1, sao, sai } : null); await di(g); if (l !== g.luot) return;
    }
    rb.kieu = 'vui'; rb.rotation.y = .1; g.keu.thang(); for (let i = 0; i < 3; i++) { g.hat(rb.position.clone().setY(3), { n: 40, manh: 5 }); await g.cho(.6); if (l !== g.luot) return; }
    g.ket({ diem: sao, sao: 3, khen: 'Rô bốt về tới nhà rồi!', chiTiet: `Em mở hết ${N} cổng, đúng ngay lần đầu ${N - sai.length} cổng.`, onLai: sai.map(i => `<b>${CONG[i][0]}: ${NHOM[CONG[i][1]].toLowerCase()}.</b> ${CONG[i][2]}`) });
  }
  Khung.game({
    slug: 'robot-ve-nha', ten: 'Tìm Đường Về Nhà Cho Rô Bốt', lop: [4], ban2d: 'lop-4/robot-ve-nha/', coVanDo: true, nutChoi: 'Lên đường',
    moTa: 'Đưa rô bốt đi trên cầu gỗ qua 20 cổng để về nhà. Mỗi cổng hỏi một thiết bị hoặc ứng dụng.',
    cachChoi: ['Phần cứng: thiết bị máy móc, sờ được, cầm được', 'Phần mềm: chương trình chạy trên máy, không cầm được', 'Chọn đúng nhóm thì cổng mở và em được 1 ngôi sao', 'Chọn sai thì đọc lời nhắc rồi thử lại'],
    canh: { troi: ['#58b7ee', '#bfe9f5', '#ffeccb'], suong: [26, 74], duoi: '#a5d8cf', sangNen: 1.8 },
    manCho(g) { idx = 0; canh(g, 0); datRobot(.62); rb.rotation.y = HUONG(.62) + .3; const p = P(1); innerWidth > innerHeight ? g.khung({ tu: [p.x + 2.5, 3.6, p.z + 11], nhin: [p.x, 2.2, p.z], rong: 9 }) : g.khung({ tu: [p.x + 1.5, 3.6, p.z + 11], nhin: [p.x, 2.5, p.z], rong: 5.6, cao: 6 }); g.vungBong(p.x, p.z, 9); },
    batDau(g, vd) { idx = vd ? vd.idx : 0; sao = vd ? vd.sao : 0; sai = vd ? vd.sai.slice() : []; canh(g, idx); dungCho(idx); veHud(g); nhinCong(g); choi(g); },
    capNhat(g, dt) { if (!rb) return; rb.dien(rb.kieu, g.t); const c = cong && cong[idx]; if (c) { c.b.position.y = 4.25 + Math.sin(g.t * 2) * .06; if (c.m) c.m.rotation.y = Math.sin(g.t * 1.4) * .35 - .15; } }
  });
  window.__game = { CONG, get s() { return { idx, sao, sai }; }, get cong() { return cong; } };
})();
