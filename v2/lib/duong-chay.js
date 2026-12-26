/* duong-chay.js - đường chạy 3 làn cho các game chạy: cảnh hai bên cuộn vô tận, nhân vật đổi làn / nhảy / trượt, vật trên đường.
 * const d = DuongChay(g, {nhanVat: Khoi.tao('robot'), ...}); mỗi khung hình gọi d.chay(dt). Nhân vật đứng ở z = 0, chạy về -z. */
window.DuongChay = function (g, o) {
  'use strict';
  const T = THREE, D = g.D, { khoi, rai } = Khoi;
  o = Object.assign({ lan: 2, duong: '#5a6180', vach: '#ffffff', le: '#ffc21a', dat: '#7ccf6a', canh: ['cay', 'cay', 'thong', 'bui', 'hoa', 'da'], xaCanh: [6.5, 22], day: 9, cao: 0 }, o);
  const KHUC = 30, SO = 5, nha = new T.Group(); g.goc.add(nha);
  const nen = khoi([['hop', o.dat, [0, -.3, 0], [90, .5, KHUC + .1]], ['hop', o.duong, [0, -.1, 0], [o.lan * 3 + .9, .2, KHUC + .1]], ...[-1, 1].map(s => ['hop', o.le, [s * (o.lan * 1.5 + .5), .03, 0], [.22, .22, KHUC + .1]]),
    ...[-1, 1].flatMap(s => [0, 1, 2, 3, 4].map(i => ['hop', o.vach, [s * o.lan / 2, .005, -KHUC / 2 + 3 + i * 6], [.13, .02, 2.6]]))]);
  const khuc = Array.from({ length: SO }, (_, i) => {
    const k = new T.Group(); k.add(nen.clone());
    const cho = {}; for (let j = 0; j < o.day * 2; j++) { const id = D.chon(o.canh), s = j % 2 ? 1 : -1; (cho[id] = cho[id] || []).push([s * D.ngau(...o.xaCanh), -.05, D.ngau(-KHUC / 2, KHUC / 2), D.ngau(0, 6.28), D.ngau(.9, 1.6)]); }
    for (const id in cho) { const mau = Khoi.tao(id); mau.updateMatrixWorld(true); mau.traverse(m => { if (!m.isMesh) return; const im = new T.InstancedMesh(m.geometry, m.material, cho[id].length), M = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
      cho[id].forEach(([x, y, z, r, s], n) => im.setMatrixAt(n, M.compose(new T.Vector3(x, y, z), q.setFromAxisAngle(up, r), new T.Vector3(s, s, s)))); im.castShadow = true; im.computeBoundingSphere(); k.add(im); }); }
    if (o.them) o.them(k, i, KHUC); k.position.z = 10 - i * KHUC; nha.add(k); return k;
  });
  const nv = o.nhanVat; nv.rotation.y = Math.PI; g.goc.add(nv);
  const LAN = [-o.lan, 0, o.lan];
  const d = { lan: 1, LAN, nv, x: 0, y: 0, vy: 0, bay: false, truot: 0, toc: 8, di: 0, vat: [], dung: false, nga: false, t: 0, batTu: 0,
    doiLan(k) { const n = D.kep(d.lan + k, 0, 2); if (n !== d.lan) { d.lan = n; g.keu.cham(); } },
    nhay() { if (d.bay) return; d.bay = true; d.vy = 8; d.truot = 0; g.keu.nhay(); },
    cui() { if (d.bay) d.vy = Math.min(d.vy, -7); d.truot = .8; g.keu.truot(); },
    /** Phím chuẩn: trái phải đổi làn, lên nhảy, xuống trượt */
    phim(k) { if (d.nga || d.dung) return; if (k === 'trai') d.doiLan(-1); else if (k === 'phai') d.doiLan(1); else if (k === 'len' || k === 'cach') d.nhay(); else if (k === 'xuong') d.cui(); },
    /** Đặt vật lên đường. v: {loai, cao:[y0,y1] khoảng chắn, sau: nửa bề dày, xoay: quay tại chỗ, y, rong: bề ngang va chạm} */
    dat(obj, lan, z, v = {}) { const e = Object.assign({ o: obj, z, cao: [0, 1.5], sau: .5, rong: 1, y: 0 }, v); obj.position.set(typeof lan === 'number' && lan >= 0 && lan <= 2 && !v.x0 ? LAN[lan] : v.x0 || 0, e.y, z); g.goc.add(obj); d.vat.push(e); return e; },
    bo(e) { e.het = true; Khoi.boHan(e.o); },
    chay(dt) {
      d.t += dt; const v = d.dung ? 0 : d.toc; d.di += v * dt; if (d.batTu > 0) d.batTu -= dt;
      for (const k of khuc) { k.position.z += v * dt; if (k.position.z > KHUC) k.position.z -= KHUC * SO; }
      d.x += (LAN[d.lan] - d.x) * Math.min(1, dt * 11); if (d.bay) { d.vy -= 19 * dt; d.y += d.vy * dt; if (d.y <= 0) { d.y = 0; d.bay = false; g.hat([d.x, .1, 0], { n: 5, manh: 1.5, mau: ['#ffffff', '#d8dcea'] }); } } if (d.truot > 0) d.truot -= dt;
      nv.position.set(d.x, d.y, 0); nv.rotation.z = (d.x - LAN[d.lan]) * .12; nv.visible = !(d.batTu > 0 && d.t % .2 < .09);
      if (nv.dien && !d.nga) nv.dien(d.dung ? 'dung' : d.bay ? 'nhay' : d.truot > 0 ? 'truot' : 'chay', d.t * Math.min(1.5, .75 + d.toc / 26));
      const y1 = d.y + (d.truot > 0 ? .8 : 1.75);
      for (const e of d.vat) { if (e.het) continue; e.z += (v + (e.toi || 0)) * dt; e.o.position.z = e.z; if (e.xoay) e.o.rotation.y += dt * e.xoay; if (e.lam) e.lam(e, dt);
        if (!e.da && Math.abs(e.z) < e.sau + .35 && Math.abs(e.o.position.x - d.x) < e.rong && y1 > e.cao[0] && d.y < e.cao[1] && !d.nga) { if (o.cham && o.cham(e) !== false) e.da = true; }
        if (e.z > 7) d.bo(e); }
      d.vat = d.vat.filter(e => !e.het);
    } };
  g.vungBong(0, -5, 15); g.khung({ tu: [0, 4.6 + o.cao, 7.6], nhin: [0, 1.3, -4.5], rong: 8.2 + (o.lan - 2) * 3 });
  return d;
};
