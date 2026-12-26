(function () {
  'use strict';
  const { khoi, tao, rai, boHan, nhuom } = Khoi, D = Khung.D, T = THREE;
  /* Số liệu chép từ bản 2D: vị trí tính theo % bề ngang và % chiều rơi */
  const TRAI = [['tao', 'táo', 'quả táo'], ['chuoi', 'chuối', 'quả chuối'], ['cam', 'cam', 'quả cam'], ['dau', 'dâu', 'quả dâu'], ['nho', 'nho', 'chùm nho'], ['duahau', 'dưa hấu', 'dưa hấu']];
  const KHEN = ['Giỏi quá!', 'Đúng rồi!', 'Hay lắm!', 'Tuyệt vời!', 'Ngon!'];
  const MUC = { 1: { roi: 15, max: 42, len: 75, nhip: 1.25, nhipMin: .6, bom: .09 }, 2: { roi: 19, max: 54, len: 65, nhip: 1.05, nhipMin: .48, bom: .13 } };
  const MIENG = 1.3, tia = new T.Raycaster(), ch = new T.Vector2(), mp = new T.Plane(new T.Vector3(0, 0, 1), -.85), diem3 = new T.Vector3();
  let M, tho, gio, xepGio, vat, x, dich, xx, diem, con, dem, dung, HW, DINH, docCu, saoBay, soDung, qua, noiCuoi;
  const doc = () => innerHeight > innerWidth, X = p => (p - 50) / 50 * HW, Y = p => DINH - (p + 6) / 92 * (DINH - MIENG);

  function nhin(g) { docCu = doc(); HW = docCu ? 3.2 : 5.9; DINH = docCu ? 12.6 : 7.6; docCu ? g.khung({ tu: [0, 6.3, 16], nhin: [0, 5.2, 0], rong: 7 }) : g.khung({ tu: [0, 4, 14], nhin: [0, 3, 0], rong: 12.4, cao: 8 }); g.vungBong(0, 0, docCu ? 6 : 8); }
  function canh(g) {
    const R = g.goc, dat = (o, x, y, z, s = 1, r = 0) => { o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = r; R.add(o); return o; };
    R.add(khoi([['hop', '#86cf5f', [0, -.3, 0], [120, .6, 70]], ['hop', '#9adb6c', [0, .005, .9], [120, .03, 3.4]], ['cau', '#6fbf5a', [-20, -4, -26], [44, 22, 20]], ['cau', '#7ccb63', [18, -5, -28], [50, 26, 20]], ['cau', '#5fb152', [0, -7, -36], [80, 34, 20]]]));
    R.add(rai([['hop', '#fff6e2', [0, .55, 0], [.26, 1.1, .1]], ['chop', '#fff6e2', [0, 1.2, 0], [.26, .22, .1]]], Array.from({ length: 41 }, (_, i) => [-16 + i * .8, 0, -3.4])));
    R.add(khoi([['hop', '#f2dfbd', [0, .4, -3.48], [33, .14, .08]], ['hop', '#f2dfbd', [0, .85, -3.48], [33, .14, .08]]]));
    // hàng cây ăn quả sau rào, mỗi cây một loại quả
    [[-11.5, 'tao', '#4fa84a'], [-7.4, 'cam', '#5cb552'], [-3.2, 'dau', '#4a9f58'], [3.2, 'cam', '#57b04c'], [7.4, 'tao', '#4aa55a'], [11.5, 'cam', '#5cb552']].forEach(([x, q, la], i) => {
      const c = new T.Group(); c.add(khoi([['tru', '#8c5a34', [0, 1.2, 0], [.55, 2.6, .55]], ['cau8', la, [0, 3.4, 0], [3.4, 2.7, 3]], ['cau8', la, [-1, 2.8, .4], [2, 1.7, 1.9]], ['cau8', '#6cc45c', [.9, 3, .5], [2.1, 1.8, 2]]]));
      for (const [a, b, z] of [[-1.1, 2.8, 1.35], [-.3, 3.6, 1.45], [.5, 2.7, 1.5], [1.2, 3.5, 1.3], [0, 2.2, 1.2]]) { const t = tao(q); t.scale.setScalar(.42); t.position.set(a, b, z); c.add(t); }
      dat(c, x, 0, -6.2 - (i % 2) * 1.6, 1.15 + (i % 3) * .12);
    });
    const hoa = (m, n, z0, z1) => { const o = tao('hoa', { mau: m }); o.updateMatrixWorld(true); o.children.forEach(c => { const im = new T.InstancedMesh(c.geometry, c.material, n), A = new T.Object3D(); for (let i = 0; i < n; i++) { A.position.set(D.ngau(-14, 14), 0, D.ngau(z0, z1)); A.rotation.y = D.ngau(-.5, .5); A.scale.setScalar(D.ngau(.7, 1.2)); A.updateMatrix(); im.setMatrixAt(i, A.matrix); } im.computeBoundingSphere(); R.add(im); }); };
    hoa('#ff6f9f', 14, -3, -1.3); hoa('#ffffff', 14, -3, -1.3); hoa('#ffd23b', 10, 2.6, 4.2);
    for (let i = 0; i < 6; i++) { const m = dat(tao('may'), -15 + i * 6, 9 + (i * 2.7) % 5, -20, 1.5); m.traverse(c => { c.castShadow = false; }); }
    dat(khoi([['cau', '#ffe27a!', [0, 0, 0], [4, 4, 4]]]), 13, 15, -42);
    // thỏ ôm giỏ mây trước bụng
    tho = dat(tao('tho'), 0, 0, 0, 1.4); tho.kieu = 'mang'; gio = new T.Group(); xepGio = new T.Group();
    gio.add(khoi([['tru', '#c98a4a', [0, .2, 0], [.78, .34, .6]], ['tru', '#5f3a1c', [0, .37, 0], [.7, .03, .52]], ['vong', '#8a5a2b', [0, .38, 0], [.96, .16, .76]], ['vong', '#a66d35', [0, .2, 0], [.94, .12, .74]], ['tru', '#a66d35', [0, .04, 0], [.7, .06, .54]]]), xepGio); gio.position.set(0, .3, .55); tho.userData.than.add(gio);
    saoBay = new T.Group(); for (let i = 0; i < 4; i++) { const s = tao('sao'); s.scale.setScalar(.3); s.position.set(Math.sin(i * 1.57) * .6, 0, Math.cos(i * 1.57) * .6); saoBay.add(s); } saoBay.position.set(0, 2.55, 0); saoBay.visible = false; R.add(saoBay);
  }
  const veHud = g => g.hud({ diem, gio: g.cheDo === 'gio' ? con : null });
  function noi(g, s, gap) { if (!gap && g.t - noiCuoi < .7) return; noiCuoi = g.t; g.noi(s); }
  function tha(g) {
    const r = Math.random(), loai = r < M.bom ? 'bom' : r < M.bom + .07 ? 'qua' : 'trai', tr = loai === 'trai' ? D.chon(TRAI) : null, o = new T.Group(), v = tao(tr ? tr[0] : loai === 'bom' ? 'bom' : 'hopqua');
    v.position.y = -.42; o.add(v); o.scale.setScalar(loai === 'trai' ? 1.02 : .98); const e = { o, loai, tr, x: D.ngau(8, 92), y: -6, q: D.ngau(-1.4, 1.4) }; o.position.set(X(e.x), Y(-6) + .5, .85); g.goc.add(o); vat.push(e); return e;
  }
  function hung(g, e) {
    e.het = true; const p = e.o.position.clone();
    if (e.loai === 'bom') { dung = 4; g.keu.no(); g.rung(1); g.hat(p, { n: 30, mau: ['#2a2d42', '#ff8a3c', '#ffc21a', '#8d93ad'] }); boHan(e.o); nhuom(tho, '#8f8ba3'); noi(g, 'Ối, dính bom rồi!', true); veDung(g); return; }
    const them = e.loai === 'qua' ? 20 : 10; diem += them; g.bay(('+' + them + (e.tr ? ' ' + e.tr[1] : ' quà')).replace(/ /g, '&nbsp;'), [D.kep(p.x, -HW + 1.1, HW - 1.1), p.y + .5, p.z]); veHud(g); vaoGio(g, e);
    if (e.loai === 'qua') { g.keu.dung(); g.hat(p, { n: 40, manh: 5 }); noi(g, 'Quà thưởng!'); } else { g.keu.nhat(); g.hat(p, { n: 7, manh: 2.2, to: .1 }); if (Math.random() < .45) noi(g, Math.random() < .5 ? e.tr[2] : D.chon(KHEN)); }
  }
  function vaoGio(g, e) { boHan(e.o); const c = xepGio.children, v = tao(e.tr ? e.tr[0] : 'hopqua'), i = qua++ % 6; if (c.length >= 6) boHan(c[0]); v.scale.setScalar(.33); v.position.set(Math.sin(i * 1.05) * .2, .2, Math.cos(i * 1.05) * .13); v.rotation.y = i; xepGio.add(v); g.chay(.25, t => { gio.scale.set(1 + Math.sin(t * Math.PI) * .18, 1 - Math.sin(t * Math.PI) * .15, 1); }); }
  function veDung(g) { const n = Math.ceil(dung); if (n === soDung) return; soDung = n; g.bao(n > 0 ? `Dính bom, thỏ đứng im ${n} giây` : '', 0, 'ko'); }
  function ket(g) { const s = diem >= 300 ? 3 : diem >= 180 ? 2 : diem >= 60 ? 1 : 0; g.ket({ diem, sao: s, khen: ['Mình chơi lại nhé!', 'Thỏ no bụng rồi!', 'Em hứng giỏi quá!', 'Đầy ắp giỏ trái cây!'][s], chiTiet: `Hứng được ${qua} món vào giỏ.` }); }
  function toiChuot(g, e) { ch.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); tia.setFromCamera(ch, g.may); if (tia.ray.intersectPlane(mp, diem3)) dich = D.kep(50 + diem3.x / HW * 50, 6, 94); }

  Khung.game({
    slug: 'tho-hung-trai-cay', ten: 'Thỏ Hứng Trái Cây', lop: [1, 2], ban2d: 'game-chung/tho-hung-trai-cay/', nutChoi: 'Ra vườn thôi',
    cheDo: [{ id: 'gio', ten: '60 giây' }, { id: 'mai', ten: 'Chơi mãi' }],
    moTa: 'Đưa thỏ chạy qua lại hứng trái cây rơi. Trái nào cũng có điểm!',
    cachChoi: ['Di chuột, kéo ngón tay, hoặc phím trái, phải', 'Hộp quà được thêm 20 điểm', 'Né bom: dính bom thì thỏ đứng im 4 giây'],
    canh: { troi: ['#5db8f5', '#b9e6ff', '#fff3cf'], suong: [45, 110], duoi: '#b9d99a', sangNen: 1.8 },
    manCho(g) { vat = []; dung = 0; x = dich = 50; qua = 0; nhin(g); canh(g); if (!docCu) { HW = 3; g.khung({ tu: [0, 3.4, 9], nhin: [0, 2.2, 0], rong: 8 }); } else g.khung({ tu: [0, 3, 9], nhin: [0, 1.8, 0], rong: 5 }); [['tao', 25, 3.6], ['duahau', 74, 3.2], ['chuoi', 60, 4.6]].forEach(([id, p, y]) => { const o = tao(id); o.position.set((p - 50) / 50 * (docCu ? 2.4 : 3.6), y - (docCu ? .4 : 0), .6); g.goc.add(o); }); },
    batDau(g) { M = MUC[g.lop]; vat = []; x = dich = 50; diem = qua = dung = dem = 0; con = 60; soDung = 0; noiCuoi = -9; nhin(g); canh(g); veHud(g); if (g.cheDo === 'mai') g.nut('Kết thúc', () => ket(g), 'phai'); },
    nhan(g, loai, e) { if (g.dangChoi && loai !== 'len') toiChuot(g, e); },
    phim(g, k) { if (k === 'trai') dich = Math.max(6, dich - 5); if (k === 'phai') dich = Math.min(94, dich + 5); },
    capNhat(g, dt) {
      if (!tho) return; if (!g.dangChoi) { tho.dien('mang', g.t); tho.userData.chan.forEach(c => { c.rotation.x = 0; }); return; }
      if (docCu !== doc()) nhin(g); const im = dung > 0, x0 = x;
      if (im) { dung = Math.max(0, dung - dt); veDung(g); if (!dung) { nhuom(tho, null); g.keu.nhay(); } }
      else { if (g.giu.trai) dich = Math.max(6, dich - 80 * dt); if (g.giu.phai) dich = Math.min(94, dich + 80 * dt); x += (dich - x) * Math.min(1, dt * 12); }
      const v = (x - x0) / dt, chay = Math.abs(v) > 6; tho.position.x = X(x); tho.rotation.y += ((chay ? Math.sign(v) * .5 : 0) - tho.rotation.y) * Math.min(1, dt * 10); tho.dien('mang', g.t * 1.5); if (!chay) tho.userData.chan.forEach(c => { c.rotation.x = 0; }); if (im) tho.userData.dau.rotation.x = .3;
      saoBay.visible = im; saoBay.position.x = X(x); saoBay.rotation.y = g.t * 4;
      const k = Math.min(1, g.t / M.len), toc = M.roi + (M.max - M.roi) * k, nhip = M.nhip + (M.nhipMin - M.nhip) * k; dem += dt; if (dem >= nhip) { dem = 0; tha(g); }
      for (const e of vat) { if (e.het) continue; e.y += toc * dt; e.o.position.set(X(e.x), Y(e.y), .85); e.o.rotation.y = Math.sin(g.t * 1.6 + e.q * 5) * .6; e.o.rotation.z = Math.sin(g.t * 2 + e.x) * .2;
        if (!im && !dung && e.y >= 81 && e.y <= 93 && Math.abs(e.x - x) < 12) hung(g, e);
        else if (e.o.position.y < .35) { e.het = true; g.hat([e.o.position.x, .15, .85], { n: 6, manh: 1.5, to: .1, mau: e.loai === 'bom' ? ['#8d93ad', '#d8dcea'] : ['#b7e88a', '#ffffff'] }); const o = e.o; g.chay(.3, t => { o.scale.set(1 + t * .4, Math.max(.01, 1 - t), 1 + t * .4); o.position.y = .35 * (1 - t) + .05; }).then(() => boHan(o)); } }
      vat = vat.filter(e => !e.het); if (g.cheDo === 'gio') { con = Math.max(0, con - dt); veHud(g); if (con <= 0) ket(g); }
    }
  });
  window.__game = { get vat() { return vat; }, get s() { return { diem, con, dung, x, dich, qua }; }, tha, hung, set dich(v) { dich = v; } };
})();
