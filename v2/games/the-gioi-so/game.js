(function () {
  'use strict';
  const { khoi, tao, vua, chu, bien, nhuom, boHan } = Khoi, D = Khung.D, PI = Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const INK = '#1f2f57', IDS = ['tv', 'dt', 'tb', 'dh'], KHEN = ['Đúng rồi!', 'Giỏi quá!', 'Chính xác!', 'Hay lắm!'], MAU_VO = [['#c9b3f5', '#8f6fe0'], ['#9fdcf2', '#3f9bd1'], ['#ffc9a3', '#ef8354']], APP = ['#2bb673', '#ffc21f', '#e2583e', '#2b5fd9', '#ffffff', '#f06fa8'];
  const hop = (m, o, k, x) => ['hop', m, o, k, x], dat = (o, x = 0, y = 0, z = 0, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); return o; };

  /* ---------- thiết bị ----------
   * Điện thoại 7 x 15 cm, máy tính bảng 17 x 25 cm: CÙNG kiểu vẽ và CÙNG tỉ lệ cm ở mọi trạm, để em phân biệt bằng to hay nhỏ. */
  const CO = { dt: [7, 15, 3], tb: [17, 25, 4] };
  function may(id, cm, vo = 0) {
    const [w, h, cot] = CO[id].map((v, i) => i < 2 ? v * cm : v), b = w * .06, iw = (w - 2 * b) / (cot + .6), s = iw * .66, t = .9 * cm, [c1, c2] = MAU_VO[vo], r = [hop(INK, [0, h / 2, 0], [w, h, t]), hop(c1 + '!', [0, h / 2, t / 2], [w - 2 * b, h - 2 * b, .02]), hop(c2 + '!', [0, h * .24, t / 2 + .006], [w - 2 * b, h * .3, .02])];
    const o = (c, y, m) => r.push(hop(m + '!', [-w / 2 + b + iw * .3 + (c + .5) * iw, y, t / 2 + .014], [s, s, .02])); let k = 0;
    for (let j = 0; j < 3; j++) for (let c = 0; c < cot; c++) o(c, h * .84 - j * iw * 1.06 - s / 2, APP[(k++ * 5 + j) % 6]); for (let c = 0; c < cot; c++) o(c, b + iw * .6, APP[(c + 1) % 6]);
    r.push(['tru', INK, [0, h - b * 1.6, t / 2 + .01], [w * .05, .02, w * .05], [PI / 2, 0, 0]]); return khoi(r);
  }
  const tivi = (rong, tat) => { const o = tat ? khoi([hop('#2c2f45', [0, .5, 0], [1.4, .84, .08]), hop('#3a4666', [0, .52, .04], [1.3, .72, .02]), hop('#56658f', [.12, .52, .052], [.16, .72, .005]), ...[-.42, .42].map(x => hop('#8b90a8', [x, .05, .02], [.08, .12, .36]))]) : tao('tivi'); return dat(o, 0, 0, 0, 0, rong / 1.4); };
  const dongho = rong => dat(tao('dongho'), 0, 0, 0, 0, rong / 1.05), boc = (...o) => { const g = new THREE.Group(); g.add(...o); return g; };
  const thietBi = (id, cm) => id === 'tv' ? tivi(32 * cm) : id === 'dh' ? dongho(19 * cm) : may(id, cm);

  /* ---------- đồ đạc và nhân vật ---------- */
  const sofa = (w, m = '#3a9c74', d = '#2b7f5d') => khoi([hop(m, [0, 1, -.5], [w, 1.5, .36]), hop(d, [0, .5, .1], [w - .3, .5, 1]), hop('#4cb98b' === m ? d : m, [0, .78, .14], [w - .5, .16, .92]), ...[-1, 1].map(s => hop(d, [s * (w / 2 - .05), .68, .05], [.36, .9, 1.1])), ...[-1, 1].map(s => hop('#5f3827', [s * (w / 2 - .2), .12, .3], [.14, .24, .14]))]);
  const tuThap = (w, h) => khoi([hop('#b9773c', [0, h - .05, 0], [w + .1, .1, 1]), hop('#a9683a', [0, h / 2, 0], [w, h - .08, .9]), ...[-1, 1].map(s => hop('#c98a50', [s * w / 4, h / 2, .45], [w / 2 - .12, h - .3, .04])), ...[-1, 1].map(s => ['cau', '#5f3827', [s * .12, h / 2, .5], [.1, .1, .1]])]);
  const ban = (w, h, s = 1) => tao('ban', { rong: w, cao: h, sau: s }), ke = w => khoi([hop('#b9773c', [0, -.06, 0], [w, .12, .8]), ...[-1, 1].map(s => hop('#8a5a2b', [s * (w / 2 - .25), -.24, -.2], [.1, .26, .3]))]);
  const cuaSo = dem => khoi([hop('#ffffff', [0, 0, 0], [1.9, 1.6, .1]), hop(dem ? '#1a2550!' : '#9fdcf2!', [0, 0, .04], [1.7, 1.4, .06]), ...(dem ? [['cau', '#ffe9a0!', [.3, .25, .06], [.55, .55, .06]], ...[[-.5, .4], [-.25, -.1], [.55, -.35], [-.6, -.35]].map(([x, y]) => hop('#ffffff!', [x, y, .07], [.06, .06, .03]))] : [hop('#7cc46a!', [0, -.5, .05], [1.7, .4, .06]), ['cau', '#ffd23b!', [.5, .38, .05], [.36, .36, .06]]]), hop('#ffffff', [0, 0, .09], [.07, 1.42, .04]), hop('#ffffff', [0, 0, .09], [1.72, .07, .04])]);
  const NGUOI = { me: ['cogiao', { ao: '#e2583e', toc: '#5a2e1e', quan: '#7a3d6b' }], bo: ['hocsinhnam', { cap: '', khan: false, ao: '#3a9c74', quan: '#4a4a55', toc: '#2a2320' }], gai: ['hocsinhnu', { cap: '', khan: false, ao: '#ffc21f', quan: '#2b5fd9' }], trai: ['hocsinhnam', { cap: '', khan: false, ao: '#2b8fd9' }], ong: ['hocsinhnam', { cap: '', khan: false, toc: '#d5d8de', ao: '#7d8fb8' }], ba: ['cogiao', { toc: '#e4e2e6', ao: '#b06fc0' }] };
  /** Dựng một người. o: {s cỡ, tay:[[rx,rz] trái, [rx,rz] phải], ngoi, ngu, cui} */
  function nguoi(ai, x, y, z, ry, o = {}) {
    const n = tao(...NGUOI[ai]), u = n.userData, t = o.tay || [[0, .08], [0, .08]]; n.dien('dung', 0); u.tay.forEach((a, i) => a.rotation.set(t[i][0], 0, (i ? 1 : -1) * t[i][1])); if (o.ngoi) u.chan.forEach(c => { c.rotation.x = -1.45; }); if (o.cui) u.dau.rotation.x = o.cui;
    if (o.ngu) u.dau.add(khoi([hop('#ffcfa3', [0, .29, .27], [.44, .16, .05]), ...[-1, 1].map(s => hop('#241d4f', [s * .13, .26, .3], [.13, .03, .02]))])); return dat(n, x, y, z, ry, o.s || 1.4);
  }
  const TRUOC = -1.4, bongThoai = (w, h, x, y, duoiX) => khoi([hop(INK, [x, y, -.04], [w + .1, h + .1, .1]), hop('#ffffff', [x, y, 0], [w, h, .1]), hop('#ffffff', [duoiX, y - h / 2 - .06, 0], [.34, .34, .1], [0, 0, PI / 4])]);
  /* 8 tranh tình huống của trạm 4, dựng thành cảnh 3D rộng khoảng 5,2 m */
  const TRANH = {
    hoiMe: G => { const m = nguoi('me', -1.15, 0, 0, .75, { s: 1.75, tay: [[0, .08], [TRUOC, .1]] }); m.add(dat(may('dt', .028), .34, 1.08, .52)); G.add(m, nguoi('gai', 1, 0, .2, -.7, { s: 1.3, tay: [[-2.2, .2], [0, .1]] }), bongThoai(1.7, 1.1, 1.35, 3.1, .95), dat(may('dt', .055), .95, 2.7, .12), dat(chu('?', .85, { mau: '#e2583e' }), 1.75, 3.1, .1)); },
    ngoiXa: G => { G.add(dat(sofa(2), -1.6, 0, -.2, .55), nguoi('gai', -1.5, .3, .05, .75, { s: 1.25, ngoi: 1 }), dat(tuThap(1.7, .8), 1.75, 0, -.3, -.55), dat(tivi(1.9), 1.75, .8, -.3, -.55), khoi([hop('#2b5fd9', [.1, .04, 1.15], [2.1, .05, .14]), ['chop', '#2b5fd9', [-1.05, .04, 1.15], [.36, .4, .06], [0, 0, PI / 2]], ['chop', '#2b5fd9', [1.25, .04, 1.15], [.36, .4, .06], [0, 0, -PI / 2]]])); },
    goiOngBa: G => { const e = nguoi('trai', -.35, 0, .3, .2, { s: 1.35, tay: [[0, .1], [.2, 2.75]] }); e.add(dat(may('dt', .024), .41, 1.27, .12, .9)); G.add(nguoi('me', -1.8, 0, -.3, .35, { s: 1.75 }), e, bongThoai(2, 1.75, 1.62, 2.8, .95), nguoi('ong', 1.15, 2.07, .15, .15, { s: .82 }), nguoi('ba', 2.05, 2.07, .15, -.15, { s: .82 })); },
    tatTivi: G => { const e = nguoi('trai', -1.1, 0, .3, .7, { s: 1.55, tay: [[0, .1], [TRUOC, .05]] }); e.add(khoi([hop(INK, [.34, 1.1, .56], [.11, .09, .34]), ['tru', '#e2583e', [.34, 1.16, .64], [.06, .03, .06]]])); G.add(e, dat(tuThap(2.3, .9), 1.35, 0, -.4, -.3), dat(tivi(2.5, 1), 1.35, .9, -.4, -.3)); },
    demKhuya: G => { const s = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.6, 4, 1, true), new THREE.MeshBasicMaterial({ color: '#bfe6ff', transparent: true, opacity: .2, depthWrite: false, side: THREE.DoubleSide })); s.userData.rieng = true; s.rotation.z = -PI / 2; s.position.set(.25, 1.35, .3); G.add(khoi([hop('#35416f', [0, 2.2, -1.1], [5.3, 4.4, .08]), hop('#4a4468', [0, .02, .2], [5.3, .05, 2.7])]), dat(cuaSo(1), .1, 3.1, -1), dat(sofa(2, '#8d6a9c', '#73527f'), -1.6, 0, -.2, .55), nguoi('gai', -1.5, .3, .05, .75, { s: 1.25, ngoi: 1, cui: .25 }), dat(tuThap(1.7, .8), 1.75, 0, -.3, -.55), dat(tivi(1.9), 1.75, .8, -.3, -.55), s); },
    anCom: G => { const e = nguoi('trai', -.1, .2, -.6, .1, { s: 1.75, tay: [[-1.2, .1], [TRUOC, .2]], cui: .12 }); e.add(dat(may('dt', .034, 2), .5, 1, .5, -.35)); G.add(e, dat(ban(4.2, 1.25, 1.3), 0, 0, .45), khoi([['ban', '#ffffff', [-.95, 1.42, .6], [.8, -.42, .8]], ['ban', '#fffbe8', [-.95, 1.7, .6], [.68, .22, .68]], hop('#8a5a2b', [-.7, 1.86, .55], [.05, .05, .9], [.35, .5, 0]), hop('#8a5a2b', [-.58, 1.86, .6], [.05, .05, .9], [.35, .5, 0]), ['tru', '#5fb35a', [1.25, 1.3, .6], [1, .08, 1]], ['cau', '#e2583e', [1.05, 1.42, .6], [.26, .24, .26]], ['cau', '#7cc46a', [1.3, 1.44, .7], [.3, .26, .3]], ['cau', '#ffc21f', [1.45, 1.42, .48], [.24, .22, .24]]])); },
    tayUot: G => { const e = nguoi('gai', -.75, 0, .2, .15, { s: 1.75, tay: [[TRUOC, -.05], [TRUOC, -.05]] }); e.add(dat(may('tb', .036, 1), 0, .2, .6)); const giot = [[-1.7, 1.3], [-1.5, 1], [-1.85, .8], [.2, 1.3], [.4, 1], [.15, .75], [-.2, .55]].flatMap(([x, y]) => [['cau', '#2b8fd9', [x, y, 1.15], [.17, .2, .17]], ['non', '#2b8fd9', [x, y + .13, 1.15], [.14, .18, .14]]]); G.add(e, khoi([...giot, ['tru', '#6cc5ff', [-.75, .03, 1.15], [1.5, .03, .6]], hop('#ffffff', [1.6, 1.5, -.2], [1.6, .5, 1]), hop('#cfe9f7', [1.6, 1.76, -.2], [1.35, .02, .76]), hop('#e9eef5', [1.6, .62, -.2], [.4, 1.25, .4]), ['tru', '#7f8da8', [1.6, 2.05, -.6], [.14, .7, .14]], hop('#7f8da8', [1.6, 2.38, -.4], [.14, .13, .5]), ['cau', '#6cc5ff', [1.6, 2.12, -.18], [.14, .22, .14]]])); },
    boNgu: G => { const e = nguoi('trai', -1.55, 0, .5, .95, { s: 1.4, tay: [[TRUOC, .05], [TRUOC, .15]] }), a = may('dt', .036, 1), z = (s, x, y) => dat(chu('z', s, { mau: '#5a6ea8' }), x, y, .3); a.rotation.x = -.5; G.add(e, dat(ban(1, .95, .9), -.2, 0, .5), dat(boc(a), -.2, .97, .55), dat(sofa(2.3, '#6fa8c9', '#4f88aa'), 1.45, 0, -.3, -.2), nguoi('bo', 1.45, .32, 0, -.2, { s: 1.6, ngoi: 1, ngu: 1, cui: .22 }), z(.7, 1.95, 3.05), z(.5, 2.2, 3.45), z(.36, 2.38, 3.75)); }
  };

  /* ---------- ngôi nhà mở mặt trước ---------- */
  let doc, W, H, P, best, tram, ds, q, pts, sai, saiCau, khoa, noiDung, coc = [], ganDay, choTiep, nutTam = [], bamP = [], chuKe, dongVat, den, muiTen, tieuDe;
  const goc = i => V3((i % 2 - .5) * (W + .35), i < 2 ? H + .35 : 0, 0);
  const khoiTinh = ks => { const o = khoi(ks); o.children.forEach(c => { c.castShadow = false; }); return o; };
  function nha(g) {
    const R = g.goc, TW = 2 * W + .35; P = [];
    TRAM.forEach((t, i) => {
      const G = new THREE.Group(), o = goc(i); G.position.copy(o); R.add(G);
      const v = khoiTinh([hop('#c98d55', [0, -.1, .1], [W, .2, 4.3]), hop(t.tuong, [0, H / 2, -2.05], [W, H, .16]), ...[-1, 1].map(s => hop(t.tuong, [s * (W / 2 + .05), H / 2, .1], [.12, H, 4.3])), hop('#fff7e6', [0, H + .02, .1], [W, .12, 4.3]), hop(t.chan, [0, .22, -1.95], [W, .44, .06]), ...[-1, 1].map(s => hop(t.chan, [s * (W / 2 - .03), .22, .1], [.05, .44, 4.2]))]);
      const bay = trangTri(i); bay.traverse(c => { c.castShadow = false; }); const dc = khoiTinh([['tru', '#5f3827', [0, H - .22, .3], [.05, .5, .05]], ['non', '#e2583e', [0, H - .55, .3], [.9, .4, .9]]]), bd = khoiTinh([['cau', '#fff2a0!', [0, H - .82, .3], [.42, .42, .42]]]); G.add(v, bay, dc, bd);
      const ten = chu(`${i + 1}. ${t.ten}`, doc ? .62 : .78, { mau: '#ffffff', nen: '#3d2c9e', bo: 40 }); if (ten.userData.rong > W - .3) ten.scale.setScalar((W - .3) / ten.userData.rong); ten.position.set(0, .34, 2.45); G.add(ten); const saoG = new THREE.Group(); G.add(saoG);
      P.push({ G, v, bay, bd, ten, saoG });
    });
    R.add(khoiTinh([hop('#e9d3ab', [0, -.32, .1], [TW + .7, .3, 4.5]), hop('#e9d3ab', [0, H + .14, .1], [TW + .5, .3, 4.4]), hop('#e9d3ab', [0, 2 * H + .5, .1], [TW + .5, .3, 4.5]), ...[-1, 0, 1].map(s => hop('#e9d3ab', [s * (TW / 2 + (s ? .12 : 0)), H + .1, .1], [.3, 2 * H + .7, 4.4])),
      hop('#7a4a35', [TW * .28, 2 * H + 2.4, -.8], [.9, 2.4, .9]), hop('#5f3827', [TW * .28, 2 * H + 3.6, -.8], [1.2, .3, 1.2]), ['nem', '#e2583e', [0, 2 * H + .6 + (doc ? 1.7 : 1.55), .1], [TW + 2, doc ? 3.4 : 3.1, 4.9]], hop('#6cba5e', [0, -1, 0], [120, 1.1, 60]), hop('#cbb79a', [0, -.44, 5], [4, .06, 6])]));
    const td = tieuDe = chu(doc ? 'Thế giới số\nquanh em' : 'Thế giới số quanh em', doc ? .9 : 1.05, { mau: '#ffffff', bong: '#8a2f1c' }); td.position.set(0, 2 * H + (doc ? 1.75 : 1.4), 2.62); R.add(td);
    [[-1, 2], [1, 2.6], [-1, 5.4], [1, 6]].forEach(([s, a], k) => R.add(dat(tao(k % 2 ? 'cay' : 'thong'), s * (TW / 2 + a), -.45, -1 + k * .3, k, 2.3))); [-1, 1].forEach(s => [3.4, 4.8].forEach((x, k) => R.add(dat(tao('hoa', { mau: k ? '#ffc21f' : '#ff6f9f' }), s * x, -.45, 4 + k, 0, 1.5))));
    muiTen = khoi([['non', '#ffe066!', [0, 0, 0], [1.1, -1.2, 1.1]]]); R.add(muiTen);
  }
  function trangTri(i) {                                      // đồ bày trong phòng khi nhìn từ ngoài nhà
    const G = new THREE.Group(), k = doc ? .86 : 1.15; G.scale.setScalar(k); if (doc) G.position.y = .5;
    if (i === 0) G.add(dat(tuThap(2.6, .9), -1.3, 0, -.9), dat(tivi(2.7), -1.3, .9, -.9), dat(sofa(2.1), 1.6, 0, .1, -.5), dat(boc(may('tb', .05, 1)), 1.55, .86, .2, -.5));
    if (i === 1) G.add(dat(ban(4.2, 1, 1.2), 0, 0, 0), dat(may('dt', .1), -.85, 1, .1), dat(may('tb', .1), .75, 1, .1));
    if (i === 2) G.add(dat(tuThap(2, 1.1), -1.3, 0, -.5), dat(dongho(1.7), -1.3, 1.1, -.4), nguoi('trai', 1.3, 0, .3, -.25, { s: 1.6, tay: [[.1, 2.6], [0, .1]] }), dat(chu('?', 1.1, { mau: '#e2583e' }), .1, 3, .3));
    if (i === 3) { const e = nguoi('gai', 0, 0, .2, 0, { s: 1.75, tay: [[TRUOC, -.05], [TRUOC, -.05]] }); e.add(dat(may('tb', .034, 2), 0, .24, .6)); G.add(e, khoi([['tru', '#1f9d63', [-1.75, 2.2, 0], [1.2, .2, 1.2], [PI / 2, 0, 0]], hop('#ffffff', [-1.95, 2.1, .13], [.16, .42, .06], [0, 0, .75]), hop('#ffffff', [-1.64, 2.22, .13], [.16, .75, .06], [0, 0, -.65]), ['tru', '#d63c4a', [1.75, 2.2, 0], [1.2, .2, 1.2], [PI / 2, 0, 0]], hop('#ffffff', [1.75, 2.2, .13], [.16, .8, .06], [0, 0, .78]), hop('#ffffff', [1.75, 2.2, .13], [.16, .8, .06], [0, 0, -.78])])); }
    return G;
  }
  function sangDen(i, sang) { const p = P[i]; [p.v, p.bay].forEach(o => nhuom(o, sang ? null : '#8a86bd')); p.bd.visible = sang; }
  /* Đặt máy quay để khung w x h (đáy y0, tâm x) nằm giữa dòng chữ trên và hàng nút dưới */
  function ngam(g, x, y0, w, h, z, o = {}) {
    const A = innerWidth, B = innerHeight, tren = o.tren || (doc ? 190 : 128), duoi = o.duoi || 70, cao = Math.max(h * B / (B - tren - duoi), w * B / A), y = y0 + h / 2 + (tren - duoi) / 2 / B * cao;
    g.khung({ tu: [x, y + (o.cao || .35), z + 3], nhin: [x, y, z], rong: w, cao, muot: o.muot }); const c = y0 + h / 2, r = o.bong || 7; g.vungBong(x, 0, r); g.nang.position.y += c; g.nang.target.position.y = c; g.nang.target.updateMatrixWorld();
  }

  /* ---------- đọc to ---------- */
  const coTieng = () => { try { return localStorage.getItem('v2.tieng') !== '0'; } catch (e) { return true; } }, giongViet = () => window.speechSynthesis ? speechSynthesis.getVoices() : [];
  const thieuGiong = () => { const v = giongViet(); return !window.speechSynthesis || (v.length > 0 && !v.some(x => /^vi/i.test(x.lang))); };
  const noi = (g, s) => { const co = coTieng() && giongViet().some(x => /^vi/i.test(x.lang)); return Promise.all([g.noi(s.replace(/tivi/gi, 'ti vi'), { nhanh: .88 }), g.cho(co ? .8 : Math.max(1.6, s.length * .085))]); };

  /* ---------- khung chơi chung cho 4 trạm ---------- */
  const boNut = () => { nutTam.forEach(n => n.remove()); nutTam = []; document.querySelectorAll('.nutdai.giua').forEach(e => { e.style.bottom = ''; }); }, nut = (g, s, f, cho, mau) => { const b = g.nut(s, f, cho); if (mau) { b.className = 'nut'; b.style.background = mau[0]; b.style.boxShadow = '0 4px 0 ' + mau[1]; } nutTam.push(b); return b; };
  const boCham = () => { coc.forEach(b => b.bo()); coc = []; }, tong = () => best.reduce((a, b) => a + (b ? b.pts : 0), 0);
  const goiY = v => { if (v.goi) return; v.goi = true; v.co0 = v.scale.x; ganDay.push(v); };
  function veNha(g, muot = 1.1) {
    ganDay = []; chuKe++; g.im(); boCham(); boNut(); if (noiDung) boHan(noiDung); noiDung = null; dongVat = []; tram = -1; khoa = false; const nx = best.findIndex(b => !b);
    P.forEach((p, i) => { p.bay.visible = true; p.ten.visible = true; sangDen(i, !!best[i]); bamP[i].tat = false; [...p.saoG.children].forEach(boHan); if (best[i]) for (let k = 0; k < 3; k++) { const s = dat(tao('sao', { mau: k < best[i].sao ? '#ffc21f' : '#7f7ba6' }), (k - 1) * .85, 0, 0, 0, .8); s.children.forEach(c => { c.castShadow = false; }); p.saoG.add(s); } p.saoG.position.set(0, H - 1.05, 1.6); p.saoG.visible = true; });
    tieuDe.visible = true; muiTen.visible = nx >= 0; if (nx >= 0) muiTen.position.copy(goc(nx).add(V3(0, H * .62, 2.5)));
    g.hud({ diem: tong(), buoc: null }); g.bao(nx < 0 ? 'Cả ngôi nhà đã sáng đèn!' : thieuGiong() ? 'Em chọn một phòng. Máy chưa có giọng đọc tiếng Việt, em đọc chữ hoặc nhờ cô đọc giúp nhé!' : 'Em chọn một phòng để vào nhé!');
    if (nx < 0) nut(g, 'Xem kết quả', () => ketQua(g), 'phai', ['#d9364a', '#9d1d30']); nhinNha(g, muot);
  }
  const nhinNha = (g, muot) => ngam(g, 0, -.5, 2 * W + (doc ? 1.6 : 2.4), 2 * H + (doc ? 4 : 3.9), 2, { muot, tren: doc ? 150 : 112, duoi: doc ? 30 : 14, cao: .25, bong: doc ? 13 : 15 });
  function vaoTram(g, i) {
    ganDay = []; chuKe++; g.im(); boCham(); boNut(); if (noiDung) boHan(noiDung); tram = i; q = pts = sai = 0; muiTen.visible = tieuDe.visible = false; dongVat = [];
    P.forEach((p, k) => { bamP[k].tat = true; p.saoG.visible = false; p.ten.visible = p.bay.visible = false; }); sangDen(i, true); P[i].bd.visible = true;
    noiDung = new THREE.Group(); P[i].G.add(noiDung); const o = goc(i); ngam(g, o.x, o.y + .05, W - (doc ? .1 : .5), doc && i === 3 ? 5 : H - (doc ? .3 : .75), -.4, { muot: .9, duoi: i === 3 ? (doc ? 170 : 84) : 70 });
    nut(g, 'Ngôi nhà', () => veNha(g), 'trai'); nut(g, 'Nghe lại', () => { if (!khoa) { g.bao(chuHoi); noi(g, chuHoi); } }, 'phai');
    ds = T[i].soan(); T[i].dung(g); hoi(g);
  }
  let chuHoi = '';
  function hoi(g) { saiCau = 0; khoa = false; ganDay = []; g.hud({ diem: pts, buoc: [q + 1, ds.length] }); chuHoi = T[tram].hoi(g, ds[q]); g.bao(chuHoi); noi(g, chuHoi); }
  async function dung(g, s, v) {
    if (khoa) return; khoa = true; const k = chuKe, p = saiCau ? 5 : 10; pts += p; g.hud({ diem: pts }); g.keu.dung(); g.bay('+' + p, v); const w = v.isObject3D ? v.getWorldPosition(V3()) : V3(...v); g.hat(w.setZ(w.z + .5), { n: 26, manh: 3, to: .1 });
    ganDay.forEach(x => { x.scale.setScalar(x.co0); x.goi = false; }); ganDay = []; const t = D.chon(KHEN) + ' ' + s; g.bao(t, 0, 'ok'); const n = nut(g, 'Tiếp', () => choTiep && choTiep(), 'giua', ['#1f9d63', '#14703f']);
    await Promise.race([noi(g, t).then(() => g.cho(.3)), new Promise(r => { choTiep = r; })]); choTiep = null; if (k !== chuKe) return; g.im(); n.remove(); q++; q < ds.length ? hoi(g) : xongTram(g);
  }
  function nham(g, s, v) { if (khoa) return; saiCau++; sai++; g.keu.sai(); if (v) { if (v.x0 === undefined) v.x0 = v.position.x; v.position.x = v.x0; g.lac(v); } g.bao(s, 0, 'ko'); noi(g, s); }
  async function xongTram(g) {
    const i = tram, s = sai <= 1 ? 3 : sai <= 3 ? 2 : 1, p = pts, t = TRAM[i], l = g.luot; if (!best[i] || p > best[i].pts) best[i] = { pts: p, sao: s }; g.luuVan({ best }); veNha(g); const k = chuKe; bamP.forEach(b => { b.tat = true; }); g.bao('');
    g.keu.thang(); const o = goc(i); for (const dx of [-1, 1]) g.hat([o.x + dx * W / 4, o.y + H * .6, 2.6], { n: 60, manh: 6, to: .24 }); await g.cho(1.3); if (l !== g.luot || k !== chuKe) return;
    const nx = best.findIndex(b => !b), nuts = [nx < 0 ? { ten: 'Xem kết quả', lam: () => ketQua(g) } : { ten: `Sang trạm ${nx + 1}`, lam: () => vaoTram(g, nx) }, { ten: 'Chơi lại trạm này', phu: 1, lam: () => vaoTram(g, i) }, { ten: 'Về ngôi nhà', phu: 1, lam: () => veNha(g, 0) }];
    g.the(`<div class="saos" role="img" aria-label="${s} trên 3 sao">${[0, 1, 2].map(k => Khung.IC.sao(k < s)).join('')}</div><h2>Huy hiệu ${t.huyHieu}</h2><p>Em được ${p} điểm. Phòng này sáng đèn rồi!</p>`, nuts); noi(g, `Em được huy hiệu ${t.huyHieu}!${nx < 0 ? ' Cả ngôi nhà đã sáng đèn.' : ''}`);
  }
  function ketQua(g) { const s = best.reduce((a, b) => a + b.sao, 0); g.ket({ diem: tong(), sao: s >= 11 ? 3 : s >= 7 ? 2 : 1, khen: 'Cả ngôi nhà đã sáng đèn!', chiTiet: GHI_NHO, onLai: IDS.map(id => DEV[id].dung) }); }

  /* ---------- bốn trạm ---------- */
  const T = [
    { // Trạm 1: Tìm trong nhà
      soan: () => D.xao(IDS),
      dung(g) {
        const N = noiDung, L = doc ? { tv: [-1.2, 5.05, -1.85], dh: [-1.95, 3.5, -1.5], dt: [-.65, 3.5, -1.45], den: [1.25, 3.5, -1.5], nc: [2.15, 3.5, -1.45], tb: [-.1, .87, -.55], q: [-2.05, 0, -.3], tl: [1.95, 0, -1.15] } : { tv: [-1.75, 2.45, -1.85], dh: [-2.85, 1.05, -1.35], dt: [-1.75, 1.05, -1.3], den: [-.55, 1.05, -1.35], tb: [1.35, .87, -.9], q: [-4.05, 0, -.5], nc: [2.8, 1.1, -1.35], tl: [3.95, 0, -1.3] };
        const NHAN = doc ? { tv: [-1.2, 5.1], dh: [-1.7, 3.2], dt: [-.95, 2.75], tb: [-.1, .4] } : { tv: [-1.75, 2.5], dh: [-2.7, .8], dt: [-1.75, .35], tb: [1.35, .45] };
        if (doc) N.add(dat(ke(2.7), -1.25, 3.5, -1.5), dat(ke(1.95), 1.7, 3.5, -1.5), dat(cuaSo(), 1.6, 5.9, -1.9), dat(sofa(2.1), -.1, 0, -.75)); else N.add(dat(tuThap(3.5, 1.05), -1.7, 0, -1.4), dat(cuaSo(), 1.35, 3.6, -1.9), dat(sofa(2.1), 1.35, 0, -1.1), dat(tuThap(.95, 1.1), 2.8, 0, -1.4));
        N.add(khoi([['tru', '#e98b74', [doc ? 0 : .4, .02, .9], [doc ? 4.6 : 6.2, .03, 1.9]], ['tru', '#ffd9c9', [doc ? 0 : .4, .03, .9], [doc ? 4 : 5.4, .03, 1.5]]]));
        const cm = .06, tao1 = { tv: () => tivi(doc ? 2.75 : 3), dh: () => dongho(1.15), dt: () => may('dt', cm), tb: () => may('tb', cm, 1), den: () => dat(tao('den'), 0, 0, 0, 0, 1.15), nc: () => dat(tao('noicom'), 0, 0, 0, 0, doc ? 1.05 : .98), q: () => dat(tao('quat'), 0, 0, 0, 0, doc ? 1.5 : 1.7), tl: () => dat(tao('tulanh'), 0, 0, 0, 0, doc ? 1.6 : 1.9) };
        this.vat = {}; for (const id in L) { const o = tao1[id](), v = boc(o); if (id === 'dt' || id === 'tb') o.rotation.x = -.14; v.position.set(...L[id]); v.id1 = id; N.add(v); this.vat[id] = v; coc.push(g.cham(v, () => this.cham(g, v))); }
        this.NHAN = NHAN;
      },
      hoi: (g, id) => `Em hãy chạm vào ${DEV[id].nho}.`,
      cham(g, v) {
        const id = v.id1, can = ds[q]; if (khoa) return;
        if (id !== can) { nham(g, `Đây là ${DEV[id] ? DEV[id].nho : KHAC[id]}. Em tìm ${DEV[can].nho} nhé!`, v); if (saiCau >= 2) goiY(this.vat[can]); return; }
        const t = bien(DEV[id].ten, doc ? .33 : .36, { nen: '#1f9d63', mau: '#ffffff', sau: false }), [x, y] = this.NHAN[id]; t.renderOrder = 5; t.position.set(x, y, v.position.z + .9); noiDung.add(t); dung(g, `Đây là ${DEV[id].nho}. ${DEV[id].y}`, v); g.chay(.5, t => v.scale.setScalar(1 + Math.sin(t * PI) * .16));
      }
    },
    { // Trạm 2: To hay nhỏ. Cả cảnh cùng một tỉ lệ: túi áo rộng 9 cm, bàn tay 10 cm, cặp 26 cm
      soan: () => D.xao(['dt', 'dt', 'dt', 'tb', 'tb', 'tb']).map((id, i) => ({ id, vo: i % 3 })),
      dung(g) {
        const N = noiDung, k = this.k = doc ? .8 : 1.08, c = .1 * k, A = '#4aa3df', x = a => a.map(p => [p[0], p[1], p[2].map(v => v * k), p[3].map(v => v * k), p[4]]);
        const ao = khoi(x([hop(A, [0, 1.55, 0], [2.2, 2.9, .5]), ...[-1, 1].map(s => hop(A, [s * 1.3, 2.2, 0], [.66, 1.5, .46], [0, 0, s * .28])), ...[-1, 1].map(s => hop('#2f83bd', [s * 1.5, 1.52, 0], [.62, .14, .48], [0, 0, s * .28])), hop('#2f83bd', [0, 1.4, .26], [.05, 2.6, .03]), ...[.4, 1.1, 1.8].map(y => ['tru', '#ffffff', [0, y, .29], [.12, .04, .12], [PI / 2, 0, 0]]), ...[-1, 1].map(s => hop('#ffffff', [s * .27, 2.86, .2], [.56, .3, .2], [0, 0, s * -.45])), hop('#2f74a8', [.57, 1.98, .27], [.92, .16, .03]),
          hop('#3b91cd', [.57, 1.42, .47], [.98, 1.04, .06]), hop('#bfe0f5', [.57, 1.84, .51], [.9, .05, .02]), hop('#3b91cd', [.1, 1.42, .36], [.05, 1.04, .24]), hop('#3b91cd', [1.04, 1.42, .36], [.05, 1.04, .24]), hop('#3b91cd', [.57, .92, .36], [.98, .05, .24]), ['tru', '#8a5a2b', [0, 3.12, 0], [.07, .5, .07]], hop('#8a5a2b', [0, 3, -.02], [1.5, .08, .1])]));
        const cap = khoi(x([hop('#a8412f', [0, 1.35, -.42], [2.36, 2.7, .14]), ...[-1, 1].map(s => hop('#a8412f', [s * 1.16, 1.05, -.05], [.14, 2.1, .8])), hop('#8f2f20', [0, .1, -.05], [2.5, .2, .9]), hop('#e2583e', [0, .97, .4], [2.6, 1.86, .16]), hop('#f0765d', [0, .56, .54], [1.84, .84, .16]), hop(INK, [0, .82, .63], [1.56, .04, .02]), hop('#ffc21f', [0, .8, .65], [.24, .18, .04]), ...[-.8, .8].map(s => hop('#ffc21f', [s, 1.5, .5], [.2, .42, .05])), ['vong', '#8f2f20', [0, 2.75, -.42], [.9, .2, .7], [PI / 2, 0, 0]]]));
        const tay = khoi(x([hop('#2b8fd9', [0, .16, 0], [.8, .32, .4]), hop('#f8cfa8', [0, .72, 0], [.82, .9, .26]), ...[[-.31, 1.44, .62], [-.1, 1.56, .82], [.11, 1.52, .76], [.31, 1.4, .54]].map(([a, y, h]) => hop('#f8cfa8', [a, y, 0], [.18, h, .2])), hop('#f8cfa8', [-.53, .86, 0], [.19, .62, .2], [0, 0, .6])]));
        const V = doc ? { ao: [-1.33, 3.95, -1.2], cap: [1.5, 3.95, -1.2], tay: [1.35, .5, .1], may: [-.75, .5, .1] } : { ao: [-3.05, .75, -.9], cap: [3.05, .75, -.9], tay: [1, .7, .3], may: [-.55, .7, .3] }; this.V = V;
        this.o = { dt: boc(ao), tb: boc(cap) }; this.o.dt.position.set(...V.ao); this.o.tb.position.set(...V.cap); tay.position.set(...V.tay); N.add(this.o.dt, this.o.tb, tay);
        if (doc) N.add(dat(ke(2.6), -1.38, 3.9, -1.2), dat(ke(2.35), 1.5, 3.9, -1.2), dat(khoi([hop('#d9a066', [0, .42, 0], [5, .14, 1.4]), hop('#b9773c', [0, .18, 0], [4.6, .36, 1.2])]), 0, 0, .1)); else N.add(dat(khoi([hop('#d9a066', [0, .63, 0], [3.4, .14, 1.4]), hop('#b9773c', [0, .28, 0], [3, .56, 1.2])]), .1, 0, .3), dat(khoi([hop('#d9a066', [0, .68, 0], [2.7, .14, 1.4]), hop('#b9773c', [0, .3, 0], [2.4, .6, 1.2])]), -3.05, 0, -.9), dat(khoi([hop('#d9a066', [0, .68, 0], [2.9, .14, 1.4]), hop('#b9773c', [0, .3, 0], [2.5, .6, 1.2])]), 3.05, 0, -.9));
        [['Túi áo', V.ao], ['Cặp sách', V.cap]].forEach(([s, v]) => { const t = chu(s, .4, { nen: '#3d2c9e', mau: '#ffffff' }); t.position.set(v[0], doc ? v[1] - .42 : .3, v[2] + (doc ? .5 : .75)); N.add(t); });
        this.cho = { dt: V3(V.ao[0] + .57 * k, V.ao[1] + .96 * k, V.ao[2] + .36 * k), tb: V3(V.cap[0], V.cap[1] + .24 * k, V.cap[2] - .05 * k) }; this.cm = c;
        ['dt', 'tb'].forEach(z => coc.push(g.cham(this.o[z], () => this.tha(g, z)))); this.keo = null; this.may = null;
      },
      hoi(g, c) {
        if (this.may) boHan(this.may); if (this.keo) this.keo.bo(); const v = this.may = boc(may(c.id, this.cm, c.vo)); v.position.set(...this.V.may); noiDung.add(v); this.ban = false; g.phong(v, .2, 1, .3);
        this.keo = g.keo(v, { mat: 'dung', nang: .35, khiTha: () => { if (khoa || this.ban) return; const z = ['dt', 'tb'].find(z => this.tren(g, v, this.o[z])); z ? this.tha(g, z, 1) : v.userData.ve(); } }); coc = coc.filter(b => b !== this.cu); coc.push(this.cu = this.keo);
        return q === 0 ? 'Điện thoại bỏ vào túi áo. Máy tính bảng cất vào cặp. Em kéo nhé!' : D.chon(['Máy này to hay nhỏ? Em kéo vào đúng chỗ.', 'So với bàn tay xem! Em kéo máy vào đúng chỗ.']);
      },
      tren(g, v, o) { const [x, y] = g.manHinh(new THREE.Box3().setFromObject(v).getCenter(V3())), b = new THREE.Box3().setFromObject(o), [x0, y0] = g.manHinh([b.min.x, b.min.y, b.max.z]), [x1, y1] = g.manHinh([b.max.x, b.max.y, b.max.z]); return x > x0 - 20 && x < x1 + 20 && y < y0 + 30 && y > y1 - 60; },
      async tha(g, z, keo) {
        if (khoa || this.ban) return; const id = ds[q].id, v = this.may, k = chuKe, ve = () => { if (v.parent && this.may === v && k === chuKe) g.den(v, this.V.may, .32, { vong: keo ? 0 : .5 }).then(() => { this.ban = false; }); };
        if (z === id) { this.keo.bo(); const p = this.cho[z]; dung(g, id === 'dt' ? 'Nhỏ gọn, vừa túi áo là điện thoại.' : 'To như quyển vở là máy tính bảng.', this.o[z]); await g.den(v, [p.x, p.y + (id === 'dt' ? 1.1 : 2) * this.k, p.z], .35); if (v.parent) { await g.den(v, p, .3); g.keu.gan(); } return; }
        this.ban = true; nham(g, id === 'tb' ? 'To quá, không vừa túi áo! Đây là máy tính bảng, em cất vào cặp nhé.' : 'Máy này nhỏ, vừa túi áo. Đây là điện thoại, em bỏ vào túi áo nhé.', this.o[z]); if (saiCau >= 2) goiY(this.o[id]);
        if (!keo) { const o = this.o[z].position; await g.den(v, [(o.x + v.position.x) / 2, o.y + this.k, .6], .3); } else await g.cho(.5); ve();
      }
    },
    { // Trạm 3: Ai nhanh hơn. Nghe mô tả, chọn thiết bị
      soan() { const a = D.xao(IDS).map(id => ({ id, t: D.chon(DEV[id].ta) })), b = D.xao(IDS).filter(id => id !== a[3].id).slice(0, 2).map(id => ({ id, t: DEV[id].ta.find(t => t !== a.find(x => x.id === id).t) })); return a.concat(b); },
      dung(g) {
        this.BE = doc ? [[-1.35, 3.95, -1.1], [1.35, 3.95, -1.1], [-1.35, .95, .2], [1.35, .95, .2]] : [[-2.35, 1.35, -.6], [-.15, 1.35, -.6], [2.05, 1.35, -.6], [4.1, 1.35, -.6]].map(a => [a[0] - .1, a[1], a[2]]);
        this.BE.forEach(([x, y, z]) => noiDung.add(khoi([hop('#ffffff', [x, doc && y > 2 ? y - .55 : y / 2, z], [doc ? 2.3 : 1.95, doc && y > 2 ? 1.1 : y, 1]), hop('#7394e6', [x, y - .04, z], [doc ? 2.45 : 2.05, .1, 1.1])]))); this.vat = [];
        if (!doc) { this.be = nguoi('trai', -4, 0, -.7, .4, { s: 1.6, tay: [[0, .1], [.1, 2.6]] }); noiDung.add(this.be, dat(chu('?', 1.1, { mau: '#e2583e', bong: '#ffffff' }), -3.1, 3.5, -.6)); dongVat.push(this.be); }
      },
      hoi(g, c) {
        this.vat.forEach(v => { v.nut.forEach(b => b.bo()); boHan(v); boHan(v.nhan); }); const cm = .06;
        this.vat = D.xao(IDS).map((id, i) => { const [x, y, z] = this.BE[i], v = boc(thietBi(id, cm)); v.id3 = id; v.position.set(x, y, z); v.nhan = chu(DEV[id].gon, .33, { mau: '#ffffff', nen: '#3d2c9e', bo: 30 }); v.nhan.position.set(x, y - .55, z + .53); noiDung.add(v, v.nhan); v.nut = [v, v.nhan].map(o => { const b = g.cham(o, () => this.cham(g, v)); coc.push(b); return b; }); g.phong(v, .2, 1, .3); return v; });
        return c.t + ' Đó là gì?';
      },
      cham(g, v) {
        if (khoa || v.tat) return; const c = ds[q]; if (v.id3 === c.id) { dung(g, DEV[c.id].dung, v); g.chay(1.2, t => { v.rotation.y = t * PI * 2; v.scale.setScalar(1 + Math.sin(t * PI) * .2); }); return; }
        nham(g, `Chưa phải ${DEV[v.id3].nho}. Nghe lại nhé: ${c.t}`, v); v.tat = true; nhuom(v, '#8a86a8', .35); nhuom(v.nhan, '#9a97b5', .5); if (saiCau >= 2) goiY(this.vat.find(x => x.id3 === c.id));
      }
    },
    { // Trạm 4: Dùng đúng cách. Tranh tình huống, Nên hay Không nên
      soan() { let a; do { a = D.xao([...D.xao(SIT.filter(s => s.ok)).slice(0, 3), ...D.xao(SIT.filter(s => !s.ok)).slice(0, 3)]); } while (a[0].ok === a[1].ok && a[1].ok === a[2].ok); return a; },
      dung() { this.canh = null; noiDung.add(khoi([['tru', '#e98b74', [0, .02, .3], [doc ? 5.5 : 8.2, .04, 3.3]], ['tru', '#ffe6dc', [0, .035, .3], [doc ? 5.1 : 7.7, .04, 3]]])); if (!doc) noiDung.add(dat(tao('kesach'), 4, 0, -1.4, -.15, 1.35), dat(tao('cay'), -4.1, 0, -1.2, 0, 1.25)); },
      hoi(g, c) {
        if (this.canh) boHan(this.canh); const G = this.canh = new THREE.Group(); TRANH[c.tranh](G); G.position.set(0, .06, -.35); const s = doc ? 1 : 1.12; noiDung.add(G); g.phong(G, .4, s, .35); (this.nut || []).forEach(n => n.remove());
        const tra = (v, b) => { if (khoa) return; if (v === c.ok) { this.nut.forEach(n => n.remove()); dung(g, c.vi, [goc(3).x, goc(3).y + 2.2, .5]); } else { b.disabled = true; nham(g, c.ok ? 'Việc này tốt mà! Em chọn lại nhé.' : 'Việc này không tốt đâu. Em chọn lại nhé.', null); g.rung(.4); } };
        const I = d => `<svg viewBox="0 0 24 24" width="26" height="26" style="vertical-align:-5px"><path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg> `;
        this.nut = [nut(g, I('M4 13l5.500 5.500L20 7') + 'Nên', b => tra(1, b), 'giua', ['#1f9d63', '#14703f']), nut(g, I('M6 6l12 12M18 6L6 18') + 'Không nên', b => tra(0, b), 'giua', ['#d63c4a', '#9d1d30'])]; if (doc) this.nut[0].parentNode.style.bottom = '74px';
        return c.t + ' Nên hay không nên?';
      }
    }
  ];

  function datLai() { doc = innerWidth < innerHeight; W = doc ? 5.6 : 9.6; H = doc ? 7.4 : 5.2; coc = []; bamP = []; nutTam = []; ganDay = []; dongVat = []; noiDung = null; choTiep = null; chuKe = (chuKe || 0) + 1; tram = -1; T.forEach(t => { t.nut = null; t.may = null; t.canh = null; t.keo = null; }); }
  Khung.game({
    slug: 'the-gioi-so', ten: 'Thế Giới Số Quanh Em', lop: [1], ban2d: 'lop-1/the-gioi-so/', coVanDo: true, nutChoi: 'Vào nhà',
    moTa: 'Ngôi nhà có 4 phòng. Em vào từng phòng để làm quen tivi, điện thoại, máy tính bảng và đồng hồ số.',
    cachChoi: ['Vào phòng nào trước cũng được', 'Đúng ngay được 10 điểm, sai rồi đúng được 5 điểm', 'Chơi xong phòng nào, phòng đó sáng đèn'],
    canh: { troi: ['#34438f', '#8377c9', '#ffc0a0'], suong: null, duoi: '#d6bfae', sangNen: 2, nang: 1.7 },
    manCho(g) { datLai(); best = [{}, {}, {}, {}]; nha(g); P.forEach((p, i) => { sangDen(i, i % 3 === 0); }); muiTen.visible = false; nhinNha(g); },
    batDau(g, vd) { datLai(); best = vd ? vd.best : [null, null, null, null]; nha(g); bamP = P.map((p, i) => g.cham(p.G, () => vaoTram(g, i))); veNha(g, 0); },
    capNhat(g) {
      if (muiTen && muiTen.visible) muiTen.position.y += Math.sin(g.t * 5) * .012; ganDay.forEach(v => v.scale.setScalar(v.co0 * (1 + Math.abs(Math.sin(g.t * 5)) * .14))); dongVat.forEach(n => { n.userData.dau.rotation.y = Math.sin(g.t * 1.5) * .2; });
    }
  });
  window.__game = { T, P: () => P, goc, vao: i => vaoTram(Thu.g, i), get so() { return { tram, q, pts, sai, saiCau, khoa, best }; }, get ds() { return ds; }, tranh(k) { ds = [SIT.find(s => s.tranh === k)]; q = 0; hoi(Thu.g); } };
})();
