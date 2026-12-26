(function () {
  'use strict';
  const { khoi, tao, vua, rai, boHan } = Khoi, D = Khung.D, el = Khung.el, T = THREE, PI = Math.PI;
  /* Bộ chữ và nhịp độ chép từ lop-3/mua-chu */
  const CHU = [['mèo', 'meo'], ['cá', 'ca'], ['gà', 'ga'], ['chó', 'cho'], ['voi', 'voi'], ['táo', 'tao'], ['hoa', 'hoa'], ['sao', 'sao'], ['nhà', 'nha'], ['cây', 'cay'], ['mây', 'may'], ['mưa', 'mua'], ['tim', 'tim'], ['kem', 'kem'], ['dù', 'du'], ['bóng', 'bong'], ['bánh', 'banh'], ['ô tô', 'oto'], ['trăng', 'trang'], ['thuyền', 'thuyen']].map(([d, k]) => ({ d, k }));
  const boDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/[^a-z]/g, '');
  CHU.forEach(w => { w.a = boDau(w.d); });
  const HANG = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], QUANG = 360, CAO = 8.2;      // QUANG: quãng rơi (px) của bản 2D ở màn hình thường
  const DEN = '#2a2333', hop = (m, o, k, x) => ['hop', m, o, k, x], cau = (m, o, k) => ['cau', m, o, k], tru = (m, o, k, x) => ['tru', m, o, k, x];
  const mat = (x, y, z, k = .09) => [-1, 1].map(s => cau(DEN, [s * x, y, z], [k, k * 1.2, k * .6]));
  /* ---------- hình cho từng chữ ---------- */
  const HINH = {
    meo: () => khoi([cau('#f4a742', [0, .5, 0], [.9, .78, .7]), ...[-1, 1].flatMap(s => [['chop', '#f4a742', [s * .28, .92, 0], [.3, .36, .2], [0, 0, -s * .25]], ['chop', '#ffc9b0', [s * .28, .9, .06], [.16, .22, .14], [0, 0, -s * .25]], ...[-.06, .06].map(d => hop('#ffffff', [s * .42, .38 + d, .3], [.34, .02, .02], [0, 0, s * d * 3]))]), ...mat(.18, .56, .32, .12), cau('#e5604f', [0, .43, .36], [.1, .07, .06]), ...[-.12, 0, .12].map(x => hop('#c97a1e', [x, .83, .16], [.05, .14, .05], [-.6, 0, 0]))]),
    ca: () => khoi([cau('#35b0f0', [-.08, .5, 0], [.9, .6, .36]), ['chop', '#1c86d1', [.48, .5, 0], [.5, .42, .12], [0, 0, PI / 2]], hop('#1c86d1', [-.05, .84, 0], [.34, .2, .07], [0, 0, -.25]), ...[-1, 1].flatMap(s => [cau('#ffffff', [-.32, .57, s * .13], [.14, .14, .08]), cau(DEN, [-.34, .57, s * .165], [.07, .08, .04])]), ...[0, 1, 2].map(i => hop('#ffd23b', [-.08 + i * .16, .5, 0], [.05, .42 - i * .06, .37 - i * .05])), hop('#ff7a6a', [-.51, .44, 0], [.06, .04, .12])]),
    ga: () => khoi([cau('#ffd23b', [.08, .42, 0], [.8, .62, .56]), cau('#ffd23b', [-.26, .82, 0], [.42, .42, .4]), ...[-.1, 0, .1].map((x, i) => cau('#e8354a', [-.26 + x, 1.05 + (i === 1 ? .04 : 0), 0], [.13, .17, .1])), ['chop', '#ff8a1f', [-.53, .8, 0], [.16, .2, .14], [0, 0, PI / 2]], cau('#e8354a', [-.46, .66, 0], [.09, .15, .08]), ...[-1, 1].flatMap(s => [cau(DEN, [-.36, .87, s * .16], [.07, .08, .05]), cau('#f0a800', [.12, .45, s * .26], [.42, .3, .12]), hop('#ff8a1f', [.02, .07, s * .12], [.05, .2, .05]), hop('#ff8a1f', [-.03, 0, s * .12], [.2, .04, .14])]), hop('#e88a00', [.5, .66, 0], [.12, .4, .22], [0, 0, -.5])]),
    cho: () => khoi([cau('#c9915f', [0, .5, 0], [.8, .8, .68]), cau('#f3dcc0', [0, .38, .27], [.4, .32, .3]), ...[-1, 1].map(s => cau('#7a4a24', [s * .42, .55, .02], [.22, .56, .3])), ...mat(.17, .6, .31, .12), cau(DEN, [0, .46, .42], [.16, .11, .08]), hop('#ff7a8a', [0, .22, .38], [.12, .16, .04])]),
    voi: () => khoi([cau('#8fa5b8', [.12, .55, 0], [.86, .7, .62]), cau('#8fa5b8', [-.34, .72, 0], [.52, .54, .5]), ...[-1, 1].flatMap(s => [cau('#7890a5', [-.24, .74, s * .33], [.4, .52, .1]), cau(DEN, [-.55, .8, s * .15], [.06, .08, .06]), hop('#ffffff', [-.58, .52, s * .13], [.2, .05, .05], [0, 0, .4]), tru('#7890a5', [-.12, .15, s * .17], [.2, .34, .2]), tru('#7890a5', [.36, .15, s * .17], [.2, .34, .2])]), ...[0, 1, 2, 3].map(i => cau('#8fa5b8', [-.6 - [0, .06, .08, .15][i], .6 - i * .15, 0], [.2 - i * .02, .24, .2 - i * .02])), hop('#7890a5', [.56, .55, 0], [.04, .34, .04], [0, 0, .3])]),
    tao: () => tao('tao'), hoa: () => tao('hoa'), sao: () => tao('sao'), nha: () => tao('nha'), cay: () => tao('cay'), may: () => tao('may'), tim: () => tao('tim'),
    mua: () => khoi([cau('#aebccd', [-.22, .8, 0], [.52, .42, .4]), cau('#c3cfdd', [.1, .88, 0], [.62, .54, .46]), cau('#aebccd', [.38, .78, 0], [.42, .36, .36]), ...[[-.28, .38], [0, .28], [.28, .38], [-.14, .08], [.16, .06]].flatMap(([x, y]) => [cau('#2f9bff', [x, y, 0], [.13, .16, .13]), ['non', '#2f9bff', [x, y + .11, 0], [.11, .16, .11]]])]),
    kem: () => khoi([['non', '#d9a05b', [0, .3, 0], [.5, -.7, .5]], cau('#ff8fb3', [-.17, .72, .03], [.42, .4, .4]), cau('#7fd4ff', [.17, .72, .03], [.42, .4, .4]), cau('#fff0a0', [0, .95, 0], [.42, .4, .4]), cau('#e8354a', [0, 1.2, 0], [.14, .14, .14])]),
    du: () => khoi([['ban', '#e8354a', [0, .84, 0], [1.2, .48, 1.2]], ...[0, 1, 2].map(i => hop('#ffffff', [Math.sin(i * 2.09 + .5) * .3, .98, Math.cos(i * 2.09 + .5) * .3], [.1, .05, .5], [.5, i * 2.09 + .5, 0])), tru('#7a4a24', [0, .5, 0], [.06, 1, .06]), ['cau', '#ffc21a', [0, 1.1, 0], [.1, .12, .1]], hop('#7a4a24', [.08, .03, 0], [.2, .06, .06]), hop('#7a4a24', [.17, .08, 0], [.06, .12, .06])]),
    bong: () => khoi([cau('#ffffff', [0, .5, 0], [.96, .96, .96]), ...[[0, 0, 1], [.85, .2, .5], [-.85, .2, .5], [.45, -.8, .45], [-.45, -.8, .45], [0, .85, .5], [0, 0, -1], [.9, -.2, -.45], [-.9, -.2, -.45]].map(v => { const l = Math.hypot(...v), n = v.map(a => a / l); return cau('#2a2d42', [n[0] * .42, .5 + n[1] * .42, n[2] * .42], [.26, .26, .26]); })]),
    banh: () => khoi([tru('#ffe0b8', [0, .2, 0], [1, .34, 1]), tru('#ff7fae', [0, .42, 0], [1.02, .14, 1.02]), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => cau('#ff7fae', [Math.sin(i * .785) * .47, .34, Math.cos(i * .785) * .47], [.2, .22, .14])), tru('#ffffff', [0, .56, 0], [.6, .18, .6]), ...[0, 1, 2, 3, 4].map(i => cau('#e8354a', [Math.sin(i * 1.257) * .38, .53, Math.cos(i * 1.257) * .38], [.12, .12, .12])), tru('#3f8cff', [0, .78, 0], [.08, .3, .08]), ['cau', '#ffc21a!', [0, .99, 0], [.1, .16, .1]]]),
    oto: () => khoi([hop('#e8354a', [0, .32, 0], [1.2, .3, .56]), hop('#ff6072', [-.04, .6, 0], [.68, .3, .5]), hop('#bfe8ff', [-.04, .6, .01], [.56, .2, .52]), hop('#ff6072', [-.04, .6, .02], [.05, .28, .53]), hop('#fff2a0!', [.6, .36, .17], [.03, .1, .12]), ...[-.36, .36].flatMap(x => [-1, 1].flatMap(s => [tru(DEN, [x, .16, s * .27], [.32, .12, .32], [PI / 2, 0, 0]), tru('#d8dcea', [x, .16, s * .335], [.15, .02, .15], [PI / 2, 0, 0])]))]),
    trang: () => khoi(Array.from({ length: 13 }, (_, i) => { const a = .95 + i * .365, w = .1 + Math.sin((i + .5) / 13 * PI) * .24; return cau('#ffd84d', [Math.cos(a) * .42 + .1, .52 + Math.sin(a) * .42, 0], [w + .05, w + .05, .24]); })),
    thuyen: () => khoi([hop('#c9502f', [0, .18, 0], [.9, .24, .4]), ['nem', '#c9502f', [.55, .2, 0], [.24, .3, .4], [0, 0, -PI / 2]], ['nem', '#c9502f', [-.55, .2, 0], [.24, .3, .4], [0, 0, PI / 2]], hop('#ffffff', [0, .29, 0], [1.05, .05, .42]), tru('#7a4a24', [0, .72, 0], [.06, .9, .06]), ...[0, 1, 2, 3].map(i => hop(i % 2 ? '#ffd23b' : '#fff6d8', [.05 + (.5 - i * .12) / 2, .46 + i * .17, 0], [.5 - i * .12, .16, .04])), ...[0, 1, 2].map(i => hop('#7fd4ff', [-.05 - (.36 - i * .1) / 2, .48 + i * .17, 0], [.36 - i * .1, .16, .04])), hop('#e8354a', [.12, 1.2, 0], [.22, .12, .03])])
  };

  let be, vat = [], dang, diem, cap, tim, chuoi, hung, truoc, dem, roi, nhip, toiDa, dai, mua = [], o, dai2, phimO = {}, oChu, oNhan, xw = 5, docCu, daiCu, G, vlBong;
  /* ---------- ô nhập ẩn: mọi chữ gõ đều đi qua sự kiện input vì bộ gõ tiếng Việt chèn chữ qua IME ---------- */
  let nen = 0, docSo = '', saiSo = 0;
  function moO() { nen = boDau(o.value).length; docSo = ''; saiSo = 0; }
  function xetChu() {
    if (!G || !G.dangChoi) { o.value = ''; nen = 0; return; }
    const s = boDau(o.value).slice(nen), them = s.length > docSo.length, cu = docSo; docSo = s; if (!them && s === cu) return;
    if (!dang) { if (them) { G.keu.sai(); moO(); } return; }
    const a = dang.w.a; let j = 0, sai = 0; for (const c of s) { if (c === a[j]) j++; else sai++; if (j === a.length) break; }
    const ti0 = dang.ti; if (j > ti0) dang.ti = j; else if (them && s[s.length - 1] === a[ti0]) dang.ti++;         // bộ gõ xoá rồi chèn lại cả cụm thì chỉ tính phần tiến thêm
    if (dang.ti > ti0) { G.keu.cham(); veChu(dang); if (dang.ti >= a.length) batDuoc(G, dang); else sangPhim(); } else if (them && sai > saiSo) { G.keu.sai(); dang.lac = .35; nhay(oChu); }
    saiSo = sai;
  }
  const nhay = e => { e.classList.remove('lac'); void e.offsetWidth; e.classList.add('lac'); };
  const giuO = () => { if (G && G.dangChoi && document.activeElement !== o && !document.querySelector('#kMan.mo, dialog[open]')) o.focus({ preventScroll: true }); };
  function dungBanPhim() {
    document.head.append(el('style', '', `.mc{position:absolute;left:0;right:0;bottom:0;display:none;gap:10px 26px;align-items:center;justify-content:center;padding:9px 8px max(9px,env(safe-area-inset-bottom));background:#23325a;z-index:4}.mc.mo{display:flex}
      .mcchu{display:flex;gap:5px;align-items:center;justify-content:center;min-width:330px;min-height:60px}.mcchu b{width:50px;height:58px;border-radius:12px;background:#fff;color:#241d4f;display:grid;place-items:center;font-size:36px;line-height:1}.mcchu b.r{background:#26a65b;color:#fff}.mcchu b.k{outline:4px solid #ffc21a}.mcchu i{width:14px}.mcchu span{color:#dfe8ff;font-size:19px}
      .mcp{display:grid;gap:5px}.mcp div{display:flex;gap:5px;justify-content:center}.mcp button{font:inherit;font-weight:700;font-size:22px;line-height:1;width:44px;height:46px;border:0;border-radius:9px;background:#eef2fd;color:#241d4f;padding:0;cursor:pointer;box-shadow:0 3px 0 #0f1a38}.mcp button.s{background:#ffc21a;box-shadow:0 0 0 4px #fff,0 3px 0 #0f1a38}.mcp button.n,.mcp button:active{transform:translateY(3px);box-shadow:none}
      .mcx{display:none;position:absolute;right:8px;top:10px;color:#ffd84d;font-size:22px}.mco{position:absolute;left:50%;bottom:4px;width:2px;height:2px;opacity:0;border:0;padding:0;font-size:16px}.lac{animation:mcl .3s}@keyframes mcl{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
      @media(max-width:860px),(orientation:portrait){.mc{flex-direction:column}.mcchu b{width:44px;height:50px;font-size:31px}}@media(max-width:560px){.mcx{display:block}.mcchu{min-width:0}.mcp{width:100%;grid-template-columns:100%}.mcp button{flex:1;min-width:0;max-width:46px;height:52px}.mcp div:nth-child(2){padding:0 5%}.mcp div:nth-child(3){padding:0 14%}}@media(max-height:480px){.mc{flex-direction:row;padding-top:5px;gap:8px}.mcchu{min-width:220px}.mcchu b{width:34px;font-size:26px}.mcp button{height:36px;width:36px}.mcchu,.mcchu b{min-height:0;height:44px}}`));
    dai2 = el('div', 'mc'); oChu = el('div', 'mcchu'); const p = el('div', 'mcp'); o = el('input', 'mco'); Object.assign(o, { type: 'text', autocomplete: 'off', spellcheck: false }); o.setAttribute('autocapitalize', 'off'); o.setAttribute('autocorrect', 'off'); o.setAttribute('inputmode', 'none'); o.setAttribute('aria-label', 'Gõ chữ vào đây');
    HANG.forEach(h => { const d = el('div'); [...h].forEach(c => { const b = phimO[c] = el('button', '', c); b.tabIndex = -1; b.addEventListener('pointerdown', e => { e.preventDefault(); an(c); o.value += c; xetChu(); giuO(); }); d.append(b); }); p.append(d); });
    oNhan = el('div', 'mcx'); dai2.append(oChu, oNhan, p, o); document.querySelector('.ui').append(dai2);
    o.addEventListener('input', e => { if (e.data && e.data.length === 1) an(boDau(e.data)); xetChu(); if (!e.isComposing && o.value.length > 80) { o.value = ''; moO(); } });
    addEventListener('pointerup', () => setTimeout(giuO, 0)); addEventListener('focus', giuO); addEventListener('keydown', e => { if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) giuO(); }, true);
  }
  function an(c) { const b = phimO[c]; if (!b) return; b.classList.add('n'); setTimeout(() => b.classList.remove('n'), 110); }
  function sangPhim() { for (const c in phimO) phimO[c].classList.toggle('s', !!dang && dang.w.a[dang.ti] === c); veO(); }
  function veO() { let i = 0; oChu.innerHTML = dang ? [...dang.w.d].map(c => c === ' ' ? '<i></i>' : `<b class="${i < dang.ti ? 'r' : i === dang.ti ? 'k' : ''}">${i++, c}</b>`).join('') : '<span>Chờ chữ rơi xuống...</span>'; }

  /* ---------- con phố nhỏ dưới mưa ---------- */
  function nhin(g) {                                             // chừa dải bàn phím phía dưới và thanh điểm phía trên
    const W = innerWidth, H = innerHeight, d = g.dangChoi ? dai2.offsetHeight : 0; docCu = W + 'x' + H; daiCu = d;
    if (!g.dangChoi) { g.khung({ tu: [0, 3.2, 12], nhin: [0, 2.5, 0], rong: 8, cao: 7 }); xw = 4; return; }
    const pm = (H - d - (W < 560 ? 70 : 62)) / CAO, S = H / pm, y = (H / 2 - d - 14) / pm; g.khung({ tu: [0, y + .1, 1], nhin: [0, y, 0], cao: S }); xw = Math.min(6.2, W / pm / 2 - 1.15);
  }
  function canh(g) {
    const R = g.goc, dat = (v, x, y, z, s = 1, r = 0) => { v.position.set(x, y, z); v.scale.setScalar(s); v.rotation.y = r; R.add(v); return v; };
    R.add(khoi([hop('#5f7199', [0, -.3, 6], [90, .6, 22]), hop('#8a98bb', [0, -.12, -6.1], [90, .5, 3]), hop('#c5cde2', [0, .02, -4.6], [90, .3, .3]), ...Array.from({ length: 15 }, (_, i) => hop('#52638a', [-28 + i * 4, .003, 2 + (i % 2)], [3.4, .01, .08]))]));
    [['#ffd9a0', '#c9502f'], ['#bfe3d0', '#3f6fb0'], ['#f7c1c1', '#6a4fa0'], ['#fff0c4', '#2f8f7a'], ['#c9d3f5', '#c9502f'], ['#ffd0a8', '#3f6fb0'], ['#d5efc8', '#8a4f9e'], ['#ffd9a0', '#2f8f7a']].forEach(([a, b], i) => {
      const h = 2.6 + (i * 1.7) % 1.6, x = -12.3 + i * 3.5; R.add(khoi([hop(a, [x, h / 2, -8.6], [3.3, h, 2.4]), ['nem', b, [x, h + .65, -8.6], [3.8, 1.3, 2.7]], hop('#7a4a24', [x - .8, .75, -7.38], [.7, 1.4, .08]), hop('#ffe9a0!', [x + .55, 1.15, -7.38], [.95, .8, .06]), hop('#ffffff', [x + .55, 1.15, -7.34], [.06, .8, .05]), hop('#ffffff', [x + .55, 1.15, -7.34], [.95, .06, .05]), hop(b, [x + .55, 1.68, -7.2], [1.2, .1, .45], [.3, 0, 0]), ...(h > 3.3 ? [hop('#ffe9a0!', [x - .1, 2.6, -7.38], [.6, .6, .06])] : [])])); });
    for (const x of [-7.4, 7.4, -2.6, 2.6]) dat(khoi([tru('#2b3557', [0, 1.7, 0], [.12, 3.4, .12]), tru('#2b3557', [0, .12, 0], [.34, .24, .34]), cau('#ffe9a0!', [0, 3.5, 0], [.46, .5, .46]), ['ban', '#2b3557', [0, 3.76, 0], [.6, .22, .6]]]), x, 0, -4.5);
    R.add(rai([tru('#8fb6e8', [0, .012, 0], [1.9, .012, .8])], [[-5.2, 0, .6, 0, 1], [3.6, 0, 1.4, .2, 1.3], [-1.6, 0, 2.2, 0, .8], [6.6, 0, -.8, 0, 1], [1, 0, -1.6, .1, .9]]));
    mua = [0, 1].map(i => { const m = rai([hop('#cfe4ff!', [0, 0, 0], [.03, .5, .03])], Array.from({ length: 80 }, () => [D.ngau(-13, 13), D.ngau(0, 14), D.ngau(-6, 2.6), 0, D.ngau(.6, 1.1)])); m.children.forEach(c => { c.castShadow = false; c.frustumCulled = false; }); m.position.y = i * 14; R.add(m); return m; });
    be = dat(tao('hocsinhnu', { ao: '#ffc21a', quan: '#ffb000', non: '#ffc21a', cap: null, khan: false }), 0, 0, -1.4, 1.35); be.kieu = 'dung'; g.vungBong(0, 0, 9);
  }
  /* ---------- chữ rơi trong giọt nước ---------- */
  function taoVat(w) {
    const v = new T.Group(), h = vua(HINH[w.k](), 1.25), b = new T.Mesh(new T.SphereGeometry(.98, 28, 20), vlBong); h.position.y = 1.72 - (h.userData.kt.y / 2); h.rotation.y = -.25; b.position.y = 1.72; b.userData = { rieng: false }; b.renderOrder = 2; v.add(h, b);
    const n = w.a.length + (w.d.includes(' ') ? .4 : 0), cv = document.createElement('canvas'); cv.width = Math.round(n * 84 + 20); cv.height = 104; const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace;
    const k = .74 / 104, m = new T.Mesh(new T.PlaneGeometry(cv.width * k, .74), new T.MeshBasicMaterial({ map: t, transparent: true })); m.position.set(0, .37, .95); m.renderOrder = 3; m.userData.rieng = true; v.add(m); return Object.assign(v, { h, b, cv, t, k: cv.width * k });
  }
  function veChu(e) {
    const c = e.o.cv, x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); let i = 0, p = 10; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 66px "Baloo 2", sans-serif';
    for (const k of e.w.d) { if (k === ' ') { p += 34; continue; } x.fillStyle = i < e.ti ? '#26a65b' : e === dang ? '#fff6d0' : '#ffffff'; x.beginPath(); x.roundRect(p + 3, 6, 78, 92, 18); x.fill(); x.lineWidth = 6; x.strokeStyle = e === dang ? '#ffb000' : '#9fb0d8'; x.stroke(); x.fillStyle = i < e.ti ? '#ffffff' : '#241d4f'; x.fillText(k, p + 42, 57); p += 84; i++; } e.o.t.needsUpdate = true;
    if (e === dang) veO();
  }
  function muc() { roi = 38 + (cap - 1) * 10; nhip = Math.max(1.5, 3.4 - (cap - 1) * .28); toiDa = Math.min(1 + Math.floor((cap - 1) / 2), 3); dai = cap <= 1 ? 3 : cap <= 2 ? 4 : cap <= 3 ? 5 : 20; }
  function tha(g, w) { if (!w) { const b = CHU.filter(c => c.a.length <= dai && c !== truoc); w = D.chon(b.length ? b : CHU); } truoc = w; const e = { w, ti: 0, o: taoVat(w), di: 0 }, r = Math.max(0, xw - Math.max(0, e.o.k / 2 - .95)); e.x = D.ngau(-r, r); e.o.position.set(e.x, CAO, 0); g.goc.add(e.o); veChu(e); vat.push(e); return e; }
  function chonDang() { const m = vat.reduce((a, b) => !a || b.di > a.di ? b : a, null); if (m === dang) return; const c = dang; dang = m; if (c && vat.includes(c)) veChu(c); moO(); if (dang) veChu(dang); sangPhim(); }
  const veHud = g => { oNhan.textContent = 'x' + chuoi; g.hud({ diem, tim: [tim, 3], muc: { Cấp: cap, Combo: innerWidth < 560 ? null : 'x' + chuoi } }); };
  const giua = e => new T.Vector3(e.o.position.x, e.o.position.y + 1.72, .4);
  function batDuoc(g, e) {
    vat = vat.filter(v => v !== e); dang = null; const them = 10 * chuoi, p = giua(e); diem += them; chuoi = Math.min(chuoi + 1, 5); hung++; g.keu.dung(); g.noi(e.w.d); g.bay('+' + them, p.clone().setY(Math.min(p.y, CAO - 2.6))); g.hat(p, { n: 24, manh: 4, mau: ['#bfe6ff', '#ffffff', '#ffc21a', '#ff8fb3'] });
    e.o.b.visible = false; const b = e.o.position.clone(), s0 = e.o.h.scale.x, l = g.luot; be.kieu = 'vui'; be.het = g.t + 1; g.chay(.5, t => { e.o.position.set(b.x + (be.position.x - b.x) * t, b.y + (1.2 - b.y) * t + Math.sin(t * PI) * 1, -1.4 * t); e.o.scale.setScalar(Math.max(.01, 1 - t * .95)); }).then(() => boHan(e.o));
    const c = 1 + Math.floor(hung / 6); if (c > cap) { cap = c; muc(); g.keu.thang(); g.bao('Lên cấp ' + cap, 1.3, 'ok'); } veHud(g); moO(); chonDang(); sangPhim();
  }
  function rot(g, e) {
    vat = vat.filter(v => v !== e); if (e === dang) dang = null; tim--; chuoi = 1; g.keu.no(); g.rung(.8); g.hat([e.x, .3, .6], { n: 26, manh: 3.4, mau: ['#8fc4ff', '#cfe4ff', '#ffffff'] }); e.o.b.visible = false; g.chay(.35, t => { e.o.scale.set(1 + t * .3, Math.max(.01, 1 - t), 1); }).then(() => boHan(e.o)); be.kieu = 'buon'; be.het = g.t + 1; g.bao(`Chữ "${e.w.d}" rơi mất rồi`, 1.4, 'ko'); veHud(g); chonDang(); sangPhim();
    if (tim <= 0) { dai2.classList.remove('mo'); daiCu = -1; o.blur(); g.ket({ diem, sao: diem >= 120 ? 3 : diem >= 60 ? 2 : diem > 0 ? 1 : 0, khen: diem >= 120 ? 'Tuyệt vời! Em gõ chữ giỏi lắm!' : diem >= 60 ? 'Giỏi lắm! Em hứng được nhiều chữ!' : 'Cố lên nào, em chơi lại nhé!', chiTiet: `Hứng được ${hung} chữ, lên tới cấp ${cap}.` }); }
  }

  Khung.game({
    slug: 'mua-chu', ten: 'Mưa Chữ', lop: [3], ban2d: 'lop-3/mua-chu/', goChu: true, nutChoi: 'Bắt đầu gõ',
    moTa: 'Mỗi giọt mưa chở một đồ vật. Em gõ đúng tên của nó trước khi giọt mưa chạm đất.',
    cachChoi: ['Phím cần gõ sáng màu vàng', 'Gõ có dấu hay không dấu đều được', 'Hứng liên tiếp thì điểm nhân lên tới 5 lần', 'Rơi mất 3 chữ là hết lượt'],
    canh: { troi: ['#34467c', '#6f8cc4', '#c3d5ee'], suong: [28, 70], duoi: '#8a97c4', sangNen: 2.5, mauNang: '#fff0d0', nang: 1.6 },
    tao(g) { G = g; vlBong = new T.MeshPhongMaterial({ color: '#cfeaff', transparent: true, opacity: .2, shininess: 120, specular: '#ffffff', depthWrite: false }); dungBanPhim(); },
    manCho(g) { dai2.classList.remove('mo'); vat = []; dang = null; canh(g); nhin(g); const hep = innerWidth < innerHeight; [['meo', -2, 3.1], ['oto', 2, 2.6]].forEach(([k, x, y]) => { const e = { w: CHU.find(w => w.k === k), ti: 0 }; e.o = taoVat(e.w); e.o.position.set(x * (hep ? .85 : 1.05), hep ? y : y + .3, 0); g.goc.add(e.o); veChu(e); }); },
    batDau(g) { diem = hung = 0; cap = chuoi = 1; tim = 3; vat = []; dang = truoc = null; muc(); dem = nhip - .4; o.value = ''; moO(); dai2.classList.add('mo'); canh(g); nhin(g); veHud(g); sangPhim(); giuO(); },
    capNhat(g, dt) {
      if (!be) return; for (const m of mua) { m.position.y -= 15 * dt; if (m.position.y < -14) m.position.y += 28; } if (be.kieu !== 'dung' && be.kieu !== 'chay' && g.t > be.het) be.kieu = 'dung';
      if (!g.dangChoi) { be.dien(be.kieu, g.t); return; } if (docCu !== innerWidth + 'x' + innerHeight || daiCu !== dai2.offsetHeight) nhin(g);
      dem += dt; if (dem >= nhip) { dem = 0; if (vat.length < toiDa) tha(g); }
      const tamDat = []; for (const e of vat) { e.di += roi * dt / QUANG; e.o.position.y = CAO * (1 - e.di); e.o.h.rotation.y = Math.sin(g.t * 1.2 + e.x) * .4; if (e.lac > 0) e.lac -= dt; e.o.position.x = e.x + (e.lac > 0 ? Math.sin(e.lac * 55) * .14 : 0); if (e.di >= 1) tamDat.push(e); }
      for (const e of tamDat) if (g.dangChoi) rot(g, e); if (!g.dangChoi) return; chonDang();
      const dich = dang ? D.kep(dang.x + (dang.x > 0 ? -1.7 : 1.7), -xw - .6, xw + .6) : be.position.x, dx = dich - be.position.x; if (be.kieu === 'dung' || be.kieu === 'chay') { be.kieu = Math.abs(dx) > .15 ? 'chay' : 'dung'; be.position.x += Math.sign(dx) * Math.min(Math.abs(dx), 3.4 * dt); }
      be.rotation.y += ((be.kieu === 'chay' ? Math.sign(dx) * 1.1 : dang ? Math.sign(dang.x - be.position.x) * .4 : 0) - be.rotation.y) * Math.min(1, dt * 9); be.dien(be.kieu, g.t);
    }
  });
  window.__game = { CHU, HINH, tha: k => tha(G, CHU.find(w => w.k === k)), get vat() { return vat; }, get dang() { return dang; }, get s() { return { diem, cap, tim, chuoi, hung, ti: dang && dang.ti, chu: dang && dang.w.d, o: o.value, focus: document.activeElement === o }; }, set cap(c) { cap = c; muc(); } };
})();
