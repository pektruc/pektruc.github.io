(function () {
  'use strict';
  const { khoi, tao, chu, bien, rai, boHan } = Khoi, D = Khung.D, T = THREE, V3 = (...a) => new T.Vector3(...a);
  const SO = 7, GIAY = 60, BAY = { cham: 18.6, vua: 10.8, nhanh: 6.8 };      // giây một thiên thạch bay từ xa tới trạm (đúng nhịp bản 2D)
  const TOC = [{ id: 'cham', ten: 'Chậm' }, { id: 'vua', ten: 'Vừa' }, { id: 'nhanh', ten: 'Nhanh' }];
  let G, lopCu, tu = 1, den = 10, da = [], dich, trung, truot, sai, con, chon, ong, ngam, bang, rb, vom, vomSang, khoaBan, tia = [], docCu;
  const doc = () => innerHeight > innerWidth;
  const mo = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), k = x.createLinearGradient(0, 0, 0, 64); k.addColorStop(0, 'rgba(255,255,255,0)'); k.addColorStop(1, 'rgba(255,255,255,1)'); x.fillStyle = k; x.fillRect(0, 0, 4, 64); return new T.CanvasTexture(c); })();
  const vlDuoi = new T.MeshBasicMaterial({ color: '#ffb35c', map: mo, transparent: true, opacity: .75, depthWrite: false }), hinhDuoi = new T.ConeGeometry(.42, 1.7, 14, 1, true);

  /* ---------- trạm quan sát trên hành tinh cát ---------- */
  function canh(g) {
    const R = g.goc, dat = (o, x, y, z, s = 1, r = 0) => { o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = r; R.add(o); return o; };
    const dat0 = new T.Mesh(new T.SphereGeometry(90, 64, 48), new T.MeshLambertMaterial({ color: '#c9603f' })); dat0.position.y = -90; dat0.receiveShadow = true; dat0.userData.rieng = true; R.add(dat0);
    const cao = (x, z) => Math.sqrt(8100 - x * x - z * z) - 90;
    R.add(rai([['hop', '#ffffff!', [0, 0, 0], [.3, .3, .3]]], Array.from({ length: 130 }, () => [D.ngau(-85, 85), D.ngau(4, 75), D.ngau(-95, -75), 0, D.ngau(.4, 1.3)])));
    for (const [x, z, s] of [[-7, -5, 1.7], [7.5, -3, 1.3], [5, 5, .8], [-5.2, 4, .7], [-14, -12, 2.6], [15, -14, 3], [2, -16, 2]]) dat(khoi([['vong', '#b04e32', [0, 0, 0], [2.4, .5, 2.4]], ['tru', '#8f3b27', [0, -.02, 0], [1.9, .06, 1.9]]]), x, cao(x, z), z, s);
    for (const [x, z, s] of [[-9, -9, 2], [10, -8, 2.4], [-3.9, -4, 1], [4.6, -5, 1.2], [-6.4, 1, .8], [6.8, 1.6, .9]]) dat(khoi([['cau8', '#a8472f', [0, .5, 0], [1.2, 1.7, 1.1]], ['cau8', '#d9775a', [.5, .2, .3], [.7, .7, .6]]]), x, cao(x, z) - .1, z, s, x);
    dat(tao('hanhtinh', { mau: '#6fd6c4', vong: '#d7fff4' }), -26, 19, -62, 7); dat(khoi([['cau', '#ffe7c2', [0, 0, 0], [1, 1, 1]], ['cau', '#ecc998', [-.2, .15, .38], [.25, .25, .2]], ['cau', '#ecc998', [.2, -.1, .4], [.18, .18, .15]]]), 24, 25, -66, 6);
    // nhà trạm: đế bát giác, vòm, khe mở
    dat(khoi([['tru', '#7d86ab', [0, .16, 0], [4.7, .32, 4.7]], ['tru', '#eef1fb', [0, .8, 0], [3.7, 1.1, 3.7]], ['tru', '#ffb648', [0, 1.36, 0], [3.85, .14, 3.85]], ...[-1, 1].flatMap(s => [['tru', '#8ff0ff!', [s * 1.52, .8, 1.02], [.42, .06, .42], [Math.PI / 2, 0, -s * .98]], ['hop', '#7d86ab', [s * 2.7, .5, -.6], [.9, .9, 1]], ['hop', '#8ff0ff!', [s * 2.7, .6, -.09], [.5, .24, .03]]])]), 0, 0, 0);
    vom = dat(khoi([['ban', '#dfe5f7', [0, .65, 0], [3.5, 1.3, 3.5]], ['hop', '#2b3157', [0, 1.02, .5], [.7, .7, 1.35], [-.35, 0, 0]], ['vong', '#ffb648', [0, 1.28, 0], [.95, .16, .95]]]), 0, 1.4, 0);
    ong = new T.Group(); ong.add(khoi([['tru', '#3d4672', [0, .35, 0], [.56, .9, .56]], ['tru', '#eef1fb', [0, 1, 0], [.42, .7, .42]], ['tru', '#ffb648', [0, 1.38, 0], [.54, .14, .54]], ['tru', '#8ff0ff!', [0, 1.46, 0], [.38, .04, .38]]])); ong.position.set(0, 2.55, .1); R.add(ong); ngam = V3(0, 1, -.25).normalize();
    // cột ăng-ten và bồn
    dat(khoi([['tru', '#7d86ab', [0, 1.1, 0], [.12, 2.2, .12]], ['ban', '#eef1fb', [0, 2.3, 0], [1.2, -.4, 1.2]], ['tru', '#ffb648', [0, 2.5, 0], [.06, .5, .06]], ['cau', '#ff6a5a!', [0, 2.8, 0], [.16, .16, .16]]]), 4.1, 0, -1.6, 1).rotation.z = -.2;
    rb = dat(tao('robot', { mau: '#ff8a3c' }), doc() ? -2.45 : -3.3, 0, 1.7, .95, .45); rb.kieu = 'dung';
    vomSang = new T.Mesh(new T.SphereGeometry(3.1, 32, 20, 0, 6.3, 0, 1.6), new T.MeshBasicMaterial({ color: '#8ff0ff', transparent: true, opacity: 0, depthWrite: false })); vomSang.position.y = .1; vomSang.userData.rieng = true; R.add(vomSang);
    bang = dat(khoi([['hop', '#2b3157', [0, 0, 0], [2.9, 1.65, .16]], ['hop', '#ffb648', [0, -.9, 0], [3.06, .14, .24]], ['hop', '#ffb648', [0, .9, 0], [3.06, .14, .24]]]), 0, .98, 2.35); bang.rotation.x = -.06;
    nhin(g); g.vungBong(0, 0, 7);
  }
  function nhin(g) { docCu = doc(); docCu ? g.khung({ tu: [0, 7, 14], nhin: [0, 6, 0], rong: 7 }) : g.khung({ tu: [0, 5, 13], nhin: [0, 4.4, 0], rong: 9 }); }
  function ghiSo(s) { if (bang.so) boHan(bang.so); const m = bang.so = chu(s, 1.45, { mau: '#ffe08a' }); m.position.set(0, .02, .1); bang.add(m); }

  /* ---------- thiên thạch ---------- */
  const lay = () => { const a = D.nguyen(tu, den), b = D.nguyen(tu, den); return { a, b, v: a * b }; };
  function moi(g, i) { const o = new T.Group(), r = tao('thienthach'); r.traverse(c => { c.castShadow = false; }); r.position.y = -.5; const xoay = new T.Group(); xoay.add(r); o.add(xoay);
    const d = new T.Mesh(hinhDuoi, vlDuoi); d.position.set(0, .8, -.35); d.rotation.x = -.35; o.add(d); g.goc.add(o); const m = { i, o, xoay, p: (doc() ? (i % 2) * .16 : 0) + Math.random() * .08, q: D.ngau(.5, 1.2) }; dePhep(m); g.cham(o, () => ban(g, m)); return m; }
  function dePhep(m) { Object.assign(m, lay()); if (m.nhan) boHan(m.nhan); m.nhan = bien(m.a + '×' + m.b, .74, { mau: '#ffffff', bong: '#241738', le: .16 }); m.o.add(m.nhan); m.no = false; m.o.visible = true; }
  const veLai = m => { dePhep(m); m.p = Math.random() * .1; };
  // Đặt theo toạ độ màn hình để phép nhân luôn cách nhau đều, đọc được cả trên điện thoại dọc
  function dat(g, m) {
    const C = g.may, W = innerWidth, H = innerHeight, d = doc(), p = m.p, xa = D.pha(46, 15, p), u = (m.i / (SO - 1) * 2 - 1) * (d ? .84 : .83) * (1 - .14 * p), y = D.pha(d ? 165 : 118, H * (d ? .6 : .49), p) + (d ? 0 : m.i % 2 * H * .11), v = 1 - y / H * 2;
    const h = V3(u, v, .5).unproject(C).sub(C.position).normalize(), f = V3(); C.getWorldDirection(f); m.o.position.copy(C.position).addScaledVector(h, xa / h.dot(f));
    const px = D.kep(Math.min(W / 7 * .92, H * .145), 58, 108) * D.pha(.82, 1.12, p), s = px * 2 * Math.tan(C.fov * Math.PI / 360) * xa / H; m.o.scale.setScalar(s * (chon === m.i ? 1.12 : 1)); m.nhan.position.copy(h).multiplyScalar(-.72);
  }
  function dichMoi(g) { const m = D.chon(da.filter(m => !m.no)); dich = m.v; ghiSo(dich); g.phong(bang, .86, 1, .25); g.noi(String(dich)); khoaBan = false; }
  const nho = (g, em) => { const m = da.find(m => m.v === dich); sai.push(`${m ? `${m.a} × ${m.b} = ${dich}` : dich}<small> (${em})</small>`); };
  const veHud = g => g.hud({ gio: con, muc: { Trúng: trung, Trượt: truot } });
  function vachSang(g, a, b, mau) { const m = new T.Mesh(new T.CylinderGeometry(.1, .1, 1, 8), new T.MeshBasicMaterial({ color: mau, transparent: true })); m.userData.rieng = true; const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); m.scale.y = d.length(); g.goc.add(m); g.chay(.26, t => { m.material.opacity = 1 - t; m.scale.x = m.scale.z = 1 + t; }).then(() => boHan(m)); }
  function ban(g, m) {
    if (!g.dangChoi || m.no || khoaBan) return;
    const b = m.o.position, goc = ong.position; ngam = b.clone().sub(goc).normalize(); ong.quaternion.setFromUnitVectors(V3(0, 1, 0), ngam); const l = g.luot, ok = m.v === dich;
    vachSang(g, goc.clone().addScaledVector(ngam, 1.5), b, ok ? '#8ff0ff' : '#ff8d7a'); g.keu.ban();
    if (ok) { trung++; m.no = khoaBan = true; g.keu.no(); g.keu.dung(); g.bay('+1', b); g.hat(b, { n: 34, manh: 7, to: .5, roi: 4, mau: ['#ffb35c', '#ffe08a', '#a4887a', '#8ff0ff'] }); m.o.visible = false; g.bao(`${m.a} × ${m.b} = ${m.v}`, 1.1, 'ok'); rb.kieu = 'vui'; rb.het = g.t + .9;
      g.cho(.3).then(() => { if (l !== g.luot || !g.dangChoi) return; veLai(m); dichMoi(g); }); }
    else { truot++; nho(g, 'em bắn ' + m.v); g.keu.sai(); m.lac = .4; g.bao(`${m.a} × ${m.b} = ${m.v}, chưa phải ${dich}`, 1.7, 'ko'); rb.kieu = 'buon'; rb.het = g.t + .9; }
    veHud(g);
  }
  function toi(g, m) {                                            // thiên thạch chạm vòm chắn của trạm
    g.hat(m.o.position, { n: 14, manh: 4, to: .3, mau: ['#8ff0ff', '#ffffff', '#a4887a'] }); g.chay(.5, t => { vomSang.material.opacity = .4 * (1 - t); });
    if (m.v === dich && !khoaBan) { truot++; nho(g, 'bay tới trạm'); g.keu.no(); g.rung(1); g.bao(`${m.a} × ${m.b} = ${m.v} bay tới trạm mất rồi`, 1.8, 'ko'); veLai(m); dichMoi(g); veHud(g); } else veLai(m);
  }
  function het(g) {
    const n = trung + truot, cx = n ? Math.round(trung / n * 100) : 0; khoaBan = true;
    g.ket({ diem: trung, sao: trung >= 15 && cx >= 80 ? 3 : trung >= 8 && cx >= 60 ? 2 : trung >= 3 ? 1 : 0, khen: trung >= 8 ? 'Em giữ trạm giỏi lắm!' : 'Hết giờ rồi, mình ôn thêm nhé!', chiTiet: `Mỗi phép nhân đúng được 1 điểm. Độ chính xác ${cx}%, bắn trượt ${truot} lần.`, onLai: sai.slice(0, 12) });
  }
  function bangNhan(g, ve) {
    const m = [{ k: 'Từ', lay: () => tu, dat: v => { tu = D.kep(v, 0, 12); } }, { k: 'Đến', lay: () => den, dat: v => { den = D.kep(v, 1, 12); } }];
    g.the(`<h2>Phạm vi bảng nhân</h2><p>Hai số trong phép nhân nằm trong khoảng này.</p>${m.map((x, i) => `<div class="chon" style="align-items:center"><b style="width:52px">${x.k}</b><button data-i="${i}" data-d="-1" aria-label="${x.k}: bớt 1">−</button><b style="width:40px;text-align:center;font-size:26px" id="pv${i}">${x.lay()}</b><button data-i="${i}" data-d="1" aria-label="${x.k}: thêm 1">+</button></div>`).join('')}`,
      [{ ten: 'Xong', lam() { if (tu > den) [tu, den] = [den, tu]; NUT[0].ten = tenNut(); ve(); } }]);
    document.querySelectorAll('.the [data-d]').forEach(b => { b.onclick = () => { const x = m[+b.dataset.i]; x.dat(x.lay() + +b.dataset.d); document.getElementById('pv' + b.dataset.i).textContent = x.lay(); g.keu.cham(); }; });
  }
  const tenNut = () => `Bảng nhân: ${tu} đến ${den}`, NUT = [{ ten: tenNut(), lam: bangNhan }];

  Khung.game({
    slug: 'thien-thach-nhan', ten: 'Bắn Thiên Thạch Nhân', lop: [3, 4], ban2d: 'game-chung/thien-thach-nhan/', nutChoi: 'Vào trạm quan sát', nutPhu: NUT,
    get cheDo() { if (G && G.lop !== lopCu) { lopCu = G.lop; G.cheDo = lopCu === 3 ? 'cham' : 'vua'; } return TOC; },
    moTa: 'Bảng của trạm hiện một số. Em bắn thiên thạch mang phép nhân có tích bằng số đó, trong 60 giây.',
    cachChoi: ['Chạm vào thiên thạch để bắn', 'Hoặc dùng phím mũi tên để chọn, phím cách để bắn', 'Đừng để thiên thạch đúng bay tới trạm'],
    canh: { troi: ['#0c1440', '#1d3f78', '#3f8f9c', '#ffd9a0'], suong: null, duoi: '#c98a7a', sangNen: 1.7, mauNang: '#ffe2b8', nang: 2.3 },
    tao(g) { G = g; },
    manCho(g) { da = []; canh(g); ghiSo('24'); if (doc()) g.khung({ tu: [0, 5, 14], nhin: [0, 3.2, 0], rong: 7 }); (doc() ? [['3×8', -1.9, 5.3, 0, 1], ['5×4', 1.9, 5.7, 0, 1.1]] : [['3×8', -3.4, 6.4, -2, 1.5], ['5×4', 3.6, 6.8, -2, 1.7], ['6×7', 1, 8.6, -6, 1.5]]).forEach(([s, x, y, z, k]) => { const o = new T.Group(), r = tao('thienthach'), n = bien(s, .74, { mau: '#ffffff', bong: '#241738', le: .16 }); r.position.y = -.5; n.position.set(0, 0, .8); o.add(r, n); o.position.set(x, y, z); o.scale.setScalar(k); g.goc.add(o); }); },
    batDau(g) { trung = truot = 0; sai = []; con = GIAY; chon = -1; khoaBan = false; canh(g); da = Array.from({ length: SO }, (_, i) => moi(g, i)); da.forEach(m => dat(g, m)); dichMoi(g); veHud(g); },
    phim(g, k) { if (k === 'cach') { if (chon >= 0) ban(g, da[chon]); return; } const h = k === 'trai' || k === 'len' ? -1 : 1; let i = chon < 0 ? (h > 0 ? -1 : 0) : chon; for (let n = 0; n < SO; n++) { i = (i + h + SO) % SO; if (!da[i].no) break; } chon = i; g.keu.cham(); veChon(g); },
    capNhat(g, dt) {
      if (!rb) return; if (docCu !== doc() && g.dangChoi) nhin(g); if (rb.kieu !== 'dung' && g.t > rb.het) rb.kieu = 'dung'; rb.dien(rb.kieu, g.t); vom.rotation.y = Math.atan2(ngam.x, 6) * .8; if (!g.dangChoi) return;
      const v = dt / BAY[g.cheDo]; for (const m of da) { if (m.no) continue; m.p += v; m.xoay.rotation.z += dt * m.q * .5; m.xoay.rotation.x += dt * m.q * .3; dat(g, m); if (m.lac > 0) { m.lac -= dt; m.o.position.x += Math.sin(m.lac * 60) * .4; } if (m.p >= 1) toi(g, m); }
      veChon(g); con = Math.max(0, con - dt); veHud(g); if (con <= 0) het(g);
    }
  });
  let vongChon; function veChon(g) { if (chon < 0) return; if (!vongChon || !vongChon.parent) { vongChon = new T.Mesh(new T.RingGeometry(.68, .78, 40), new T.MeshBasicMaterial({ color: '#8ff0ff', depthTest: false, transparent: true })); vongChon.userData.rieng = true; vongChon.renderOrder = 5; g.goc.add(vongChon); } const m = da[chon]; vongChon.visible = !m.no; vongChon.position.copy(m.o.position); vongChon.scale.copy(m.o.scale); vongChon.quaternion.copy(g.may.quaternion); }
  window.__game = { get da() { return da; }, get dich() { return dich; }, get kq() { return { trung, truot, sai, con }; }, ban, set con(v) { con = v; }, dat(t, d) { tu = t; den = d; } };
})();
