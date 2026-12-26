(function () {
  'use strict';
  const { khoi, tao } = Khoi, D = Khung.D;
  const MUC = { 3: { dau: 8, max: 17, tang: .008, thua: 1.25 }, 4: { dau: 9, max: 21, tang: .01, thua: 1 }, 5: { dau: 10, max: 24, tang: .013, thua: .85 } };
  const XA = -75; let d, vang, khien, vongKhien, keTiep, M;
  const RAO = () => tao('rao'), DAM = () => khoi([['hop', '#ffc21a', [0, 1.75, 0], [1.9, .8, .5]], ...[-.7, -.23, .23, .7].map(x => ['hop', '#2c2f45', [x, 1.75, .02], [.18, .82, .5], [0, 0, .5]]), ...[-.9, .9].map(x => ['hop', '#5a607d', [x, 1.05, 0], [.14, 2.1, .3]])]),
    KHOI = () => khoi([['hop', '#a45cff', [0, .65, 0], [1.6, 1.3, 1.1]], ['hop', '#8a3fe8', [0, 1.9, 0], [1.3, 1.2, 1]], ['hop', '#ffffff', [0, .65, .56], [.5, .5, .02]], ['hop', '#ffffff', [0, 1.9, .51], [.36, .36, .02]]]);
  const LOAI = { rao: { ve: RAO, cao: [0, .9] }, dam: { ve: DAM, cao: [1.25, 2.6] }, khoi: { ve: KHOI, cao: [0, 2.5] } };
  const can = (lan, z, l) => d.dat(LOAI[l].ve(), lan, z, { loai: 'can', cao: LOAI[l].cao, sau: .4, rong: 1.05 });
  const loai = () => { const r = Math.random(); return r < .42 ? 'rao' : r < .78 ? 'dam' : 'khoi'; }, lan = () => D.nguyen(0, 2);
  function hangVang(l, z, vong) { const n = D.nguyen(5, 8); for (let i = 0; i < n; i++) { const y = vong ? .5 + Math.sin(i / (n - 1) * Math.PI) * 1.4 : .45; d.dat(tao('xu'), l, z - i * 2.3, { loai: 'vang', y, cao: [y - .2, y + .9], xoay: 4, sau: .5 }); } }
  function sinh() {
    const r = Math.random(), trong = lan();
    if (r < .22) { const l = lan(); can(l, XA, loai()); if (Math.random() < .65) hangVang((l + D.nguyen(1, 2)) % 3, XA + 3); }
    else if (r < .45) { for (let i = 0; i < 3; i++) if (i !== trong) can(i, XA - D.nguyen(0, 2), loai()); hangVang(trong, XA + 2); }
    else if (r < .6) { for (let i = 0; i < 3; i++) can(i, XA, 'rao'); if (Math.random() < .6) hangVang(lan(), XA + 6, true); }
    else if (r < .73) for (let i = 0; i < 3; i++) can(i, XA, 'dam');
    else if (r < .88) { const a = lan(); can(a, XA, loai()); can((a + D.nguyen(1, 2)) % 3, XA - 17, loai()); hangVang((a + 1) % 3, XA - 3); return 17; }
    else { const l = lan(); hangVang(l, XA, true); if (Math.random() < .5) d.dat(tao('khien'), l, XA - 20, { loai: 'khien', y: .4, xoay: 2, cao: [.2, 1.6] }); }
    return 0;
  }
  const diem = () => Math.floor(d.di) + vang * 12;
  function dung(g) { M = MUC[g.lop]; vang = 0; khien = false; keTiep = 6; d = DuongChay(g, { nhanVat: tao('robot'), dat: '#8a6fd1', duong: '#3a3f63', le: '#5de8ff', canh: ['thong', 'da', 'nha', 'cay', 'bui'], cham: e => cham(g, e) }); d.toc = M.dau;
    vongKhien = new THREE.Mesh(new THREE.SphereGeometry(1.15, 20, 14), new THREE.MeshBasicMaterial({ color: '#5de8ff', transparent: true, opacity: .28, depthWrite: false })); vongKhien.position.y = .95; vongKhien.visible = false; vongKhien.userData.rieng = true; d.nv.add(vongKhien); }
  function cham(g, e) {
    if (e.loai === 'vang') { vang++; g.keu.nhat(); g.hat(e.o.position, { n: 5, mau: ['#ffc21a', '#fff0a8'], manh: 2.5 }); d.bo(e); return; }
    if (e.loai === 'khien') { khien = true; vongKhien.visible = true; g.keu.dung(); g.bao('Có khiên, đỡ được một lần va', 1.6); d.bo(e); return; }
    if (d.batTu > 0) return false;
    if (khien) { khien = false; vongKhien.visible = false; d.batTu = 1.2; g.keu.no(); g.rung(1); g.hat(e.o.position, { n: 24, mau: ['#5de8ff', '#ffffff'] }); d.bo(e); return; }
    d.nga = d.dung = true; d.nv.dien('buon', 0); g.keu.no(); g.rung(1.5); g.hat([d.x, 1, 0], { n: 30 }); const s = diem(), l = g.luot;
    g.chay(.5, t => { d.nv.rotation.x = t * 1.4; d.nv.position.z = t * .6; }, 'ra').then(() => g.cho(.5)).then(() => { if (l === g.luot) g.ket({ diem: s, sao: s >= 1500 ? 3 : s >= 800 ? 2 : s >= 300 ? 1 : 0, khen: s >= 800 ? 'Em chạy giỏi quá!' : 'Rô bốt va phải vật cản rồi!', chiTiet: `Chạy ${Math.floor(d.di)} m, nhặt ${vang} đồng vàng.` }); });
  }
  Khung.game({
    slug: 'robot-nhat-vang', ten: 'Rô Bốt Nhặt Vàng', lop: [3, 4, 5], macDinh: 4, ban2d: 'game-chung/robot-nhat-vang/', vuot: 'cham', nutChoi: 'Bắt đầu chạy',
    moTa: 'Rô bốt tự chạy về phía trước. Em né chướng ngại vật và gom thật nhiều vàng.',
    cachChoi: ['Mũi tên trái, phải hoặc vuốt ngang: đổi làn', 'Mũi tên lên, vuốt lên hoặc chạm: nhảy qua rào đỏ', 'Mũi tên xuống hoặc vuốt xuống: trượt dưới dầm vàng'],
    canh: { troi: ['#2a2468', '#7a4fc0', '#ffb58a'], suong: [32, 78], duoi: '#7a5fc8', sangNen: 1.8 },
    manCho(g) { dung(g); d.toc = 6; g.khung({ tu: [-4.5, 3, -6.5], nhin: [1.4, 1.2, 0], rong: 5 }); },
    batDau(g) { dung(g); for (let i = 0; i < 4; i++) hangVang([1, 0, 2, 1][i], -14 - i * 15); g.hud({ diem: 0, muc: { Vàng: 0 } }); },
    phim(g, k) { d.phim(k); },
    capNhat(g, dt) {
      if (!d) return; d.chay(dt); if (!g.dangChoi || d.nga) return;
      d.toc = Math.min(M.max, M.dau + d.di * M.tang); keTiep -= d.toc * dt; if (keTiep <= 0) keTiep = sinh() + (d.toc * .95 + D.ngau(9, 19)) * M.thua;
      g.hud({ diem: diem(), muc: { Vàng: vang } });
    }
  });
  window.__game = { get d() { return d; }, sinh };
})();
