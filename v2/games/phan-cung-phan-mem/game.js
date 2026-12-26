(function () {
  'use strict';
  const { khoi, tao, vua, chu, anh, rai } = Khoi, D = Khung.D, NHOM = { cung: ['Phần cứng', -1, '#1f62c4'], mem: ['Phần mềm', 1, '#c2480c'] }, KHEN = ['Giỏi quá!', 'Chính xác!', 'Tuyệt vời!', 'Đúng rồi!', 'Xuất sắc!', 'Hay lắm!'];
  const YB = .95, XK = 2.15;                               // mặt băng chuyền, chỗ mở thùng
  let bo, vach, thung, bai, i, diem, tim, chuoi, sai, khoa, nut, dem, den;

  const mayAnh = () => khoi([['hop', '#475569', [0, .36, 0], [1, .62, .34]], ['hop', '#2c2f45', [0, .7, 0], [.4, .16, .3]], ['tru', '#e2e8f0', [0, .36, .2], [.5, .14, .5], [Math.PI / 2, 0, 0]], ['tru', '#1e3a8a', [0, .36, .28], [.36, .08, .36], [Math.PI / 2, 0, 0]], ['tru', '#7fd4ff!', [.07, .43, .325], [.09, .01, .09], [Math.PI / 2, 0, 0]], ['hop', '#ffc21a!', [.36, .56, .175], [.14, .1, .02]], ['tru', '#e8354a', [-.34, .7, 0], [.14, .08, .14]]]);
  /** Vật thật sau khi mở thùng: phần cứng là thiết bị 3D, phần mềm chỉ hiện trên màn hình máy tính. */
  function vatThat(m, co) {
    if (m.nhom === 'cung') return vua(m.mo === 'mayanh' ? mayAnh() : tao(m.mo), co);
    const l = tao('laptop'), t = new THREE.Group(), h = anh(m.hinh, .58, .58); h.position.z = .025; t.add(khoi([['hop', '#ffffff!', [0, 0, 0], [.68, .64, .02]]]), h); t.position.set(0, .485, -.235); t.rotation.x = -.18; l.add(t); return vua(l, co);
  }
  function xuong(g) {
    const R = g.goc; dem = { cung: 0, mem: 0 };
    R.add(khoi([['hop', '#6c7a92', [0, -.1, 2], [40, .2, 14]], ['hop', '#dfe7ef', [0, 6, -3.2], [40, 14, .3]], ['hop', '#aab8c8', [0, .5, -3], [40, 1, .1]], ...[-7, -5.2, 5.2, 7].map(x => ['hop', '#c3cfdb', [x, 6, -3], [.35, 14, .3]]), ['hop', '#ffd23c', [0, .01, 2.1], [40, .02, .16]]]));
    for (const k in NHOM) {
      const [ten, s, mau] = NHOM[k], nhat = k === 'cung' ? '#8fbdf5' : '#ffb27a';
      R.add(khoi([['hop', '#3a4256', [s * 5.9, YB - .1, 0], [10, .16, 1.7]], ...[-.9, .9].map(z => ['hop', mau, [s * 5.9, YB - .06, z], [10, .3, .14]]), ['hop', '#525d75', [s * 5.9, .38, 0], [10, .74, 1.4]]]));
      const b = chu(ten.toUpperCase(), .44, { nen: mau, mau: '#ffffff', bo: 18, le: .2 }); b.position.set(s * 1.92, .42, 1); R.add(b);
      // kệ trưng bày những thứ đã xếp
      R.add(khoi([['hop', nhat, [s * 2.2, 3.85, -2.95], [2.5, 2.7, .1]], ...[0, 1, 2, 3].map(j => ['hop', mau, [s * 2.2, 2.62 + j * .64, -2.62], [2.5, .07, .6]]), ...[-1, 1].map(a => ['hop', mau, [s * 2.2 + a * 1.25, 3.85, -2.62], [.07, 2.75, .6]])]));
    }
    R.add(khoi([['tru', '#3a4256', [0, YB - .08, 0], [1.75, .16, 1.75]], ['tru', '#525d75', [0, .4, 0], [1.4, .8, 1.4]], ['vong', '#ffd23c', [0, YB - .04, 0], [2, .12, 2]],
      ['tru', '#8b98ad', [0, 7.9, 0], [2.4, 4.4, 2.4]], ['vong', '#ffd23c', [0, 5.75, 0], [3, .5, 3]], ['tru', '#2b3245', [0, 5.68, 0], [2.1, .04, 2.1]],
      ['hop', '#525d75', [0, 1.3, -2.1], [1.3, 2.6, 1]], ['hop', '#ffd23c', [0, 2.62, -2.1], [1.6, .12, 1.3]]]));
    vach = [-1, 1].flatMap(s => Array.from({ length: 6 }, (_, j) => { const v = khoi([['hop', s < 0 ? '#5b9bef' : '#ff9550', [0, 0, .22], [.13, .02, .62], [0, -s * .7, 0]], ['hop', s < 0 ? '#5b9bef' : '#ff9550', [0, 0, -.22], [.13, .02, .62], [0, s * .7, 0]]]); v.userData = { s, j }; v.position.y = YB - .01; R.add(v); return v; }));
    bo = tao('robot', { mau: '#ffb020' }); bo.position.set(0, 2.68, -2); bo.scale.setScalar(1.02); bo.kieu = 'dung'; R.add(bo);
  }
  const nhin = g => { g.khung({ tu: [0, 4.3, 10.6], nhin: [0, 3.12, 0], rong: 6.7, cao: 6.4 }); g.vungBong(0, 0, 7); };
  function moiThung(m) {
    const t = new THREE.Group(), n = khoi([['hop', '#d9a066', [0, .08, .8], [1.72, .16, 1.72]], ['hop', '#c98d50', [0, .1, .8], [1.3, .17, .3]]]), h = anh(m.hinh, 1.08, 1.08);
    t.add(khoi([['hop', '#d9a066', [0, .76, 0], [1.6, 1.52, 1.6]], ...[-.72, .72].map(x => ['hop', '#b57a45', [x, .76, .8], [.17, 1.54, .08]]), ...[.09, 1.43].map(y => ['hop', '#b57a45', [0, y, .8], [1.6, .17, .08]]), ['hop', '#ffffff', [0, .76, .81], [1.24, 1.14, .05]]]));
    h.position.set(0, .76, .845); n.position.set(0, 1.52, -.8); t.add(n, h); t.nap = n; return t;
  }
  function xepKe(g, m) { const [, s] = NHOM[m.nhom], n = dem[m.nhom]++, o = vatThat(m, m.nhom === 'cung' ? .42 : .52); o.position.set(s * 2.2 + (n % 4 - 1.5) * .6, 2.66 + (n >> 2) * .64, -2.52); g.goc.add(o); g.phong(o, 0, 1, .4); }
  const veHud = g => g.hud({ diem, tim: [tim, 3], buoc: [i, bai.length], muc: { 'Chuỗi': chuoi >= 2 ? chuoi : null } });
  function hienNut(k) { nut[0].hidden = nut[1].hidden = k; nut[0].style.display = nut[1].style.display = k ? 'none' : ''; nut[2].style.display = k ? '' : 'none'; }

  async function ra(g) {                                   // thùng mới rơi từ ống xuống bàn xoay
    const l = g.luot, m = bai[i]; khoa = 1; hienNut(false); veHud(g); if (thung) { const cu = thung; Khoi.boHan(cu); }
    thung = moiThung(m); thung.position.set(0, 5.8, 0); g.goc.add(thung); bo.kieu = 'dung'; g.bao(`<b class="ten">${m.ten}</b>Đây là gì?`); khoa = 0;
    await g.den(thung, [0, YB, 0], .45, { kieu: 'vao' }); if (l !== g.luot) return; g.keu.cham(); if (!khoa) g.hat([0, YB + .1, .9], { n: 6, manh: 1.6, mau: ['#e8dcc8'], to: .09 });
  }
  async function chon(g, k) {
    if (khoa || !g.dangChoi) return; khoa = 1; const l = g.luot, m = bai[i], dung = k === m.nhom, [ten, s] = NHOM[m.nhom], t = thung; let them = 0;
    if (dung) { chuoi++; them = chuoi >= 3 ? 15 : 10; diem += them; g.keu.dung(); if (chuoi >= 3) g.keu.nhat(); } else { tim--; chuoi = 0; g.keu.sai(); sai.push(m); }
    i++; veHud(g); i--; nut[2].textContent = tim <= 0 || i + 1 >= bai.length ? 'Xem kết quả' : 'Tiếp theo'; hienNut(true); nut[2].disabled = true;
    g.bao(dung ? `<b class="ten">${D.chon(KHEN)}</b>${m.ten} là <b>${ten.toLowerCase()}</b>. ${m.vi}` : `<b class="ten">Chưa đúng</b>${m.ten} là <b>${ten.toLowerCase()}</b>. ${m.vi}`, 0, dung ? 'ok' : 'ko');
    bo.kieu = dung ? 'vui' : 'buon'; if (dung) g.bay('+' + them, t);
    if (t.position.y > YB) { await g.den(t, [0, YB, 0], .12); if (l !== g.luot) return; }
    if (!dung) { await g.den(t, [-s * 1.1, YB, 0], .35); if (l !== g.luot) return; g.rung(.6); }
    await g.den(t, [s * XK, YB, 0], dung ? .55 : .8); if (l !== g.luot) return;
    const v = vatThat(m, 1.45), y = YB + .2; v.position.set(s * XK, y, .1); v.scale.setScalar(.01); g.goc.add(v); g.keu.gan();
    g.hat([s * XK, 2.7, 0], { n: dung ? 26 : 8, manh: 3 }); await g.chay(.5, q => { t.nap.rotation.x = -1.9 * q; v.position.y = y + 1.45 * q; v.scale.setScalar(.2 + .8 * q); v.rotation.y = (1 - q) * 3 * s; }); if (l !== g.luot) return;
    t.vat = v; nut[2].disabled = false; if (!/[?&]thu\b/.test(location.search)) nut[2].focus({ preventScroll: true }); khoa = 2;
  }
  async function tiep(g) {
    if (khoa !== 2) return; khoa = 1; const l = g.luot, m = bai[i], t = thung, v = t.vat, xa = NHOM[m.nhom][1] * 8; g.bao(''); xepKe(g, m);
    if (tim <= 0) return ket(g, false); i++; if (i >= bai.length) return ket(g, true);
    thung = null; g.chay(.3, q => { v.scale.setScalar(Math.max(.001, 1 - q)); }).then(() => Khoi.boHan(v)); g.den(t, [xa, YB, 0], .7, { kieu: 'vao' }).then(() => Khoi.boHan(t)); if (l === g.luot) ra(g);
  }
  function ket(g, het) {
    const k = diem / (bai.length * 10), s = !het ? 0 : k >= .9 ? 3 : k >= .6 ? 2 : 1;      // ngưỡng sao của bản 2D
    g.ket({ diem, sao: s, khen: '', chiTiet: '<br><b>' + (het ? ['', 'Khá lắm! Chơi lại để nhớ lâu hơn nào.', 'Rất tốt! Cố thêm chút nữa nhé.', 'Em là chuyên gia máy tính!'][s] : 'Hết tim rồi. Đừng lo, chơi lại để giỏi hơn nhé!') + '</b> ' + (het ? `Em đã xếp đủ ${bai.length} thứ.` : `Em đã xếp ${i + 1} trên ${bai.length} thứ.`), onLai: sai.map(m => `<b>${m.ten}</b> là ${NHOM[m.nhom][0].toLowerCase()}. ${m.vi}`) });
  }
  Khung.game({
    slug: 'phan-cung-phan-mem', ten: 'Phần Cứng hay Phần Mềm?', lop: [4], ban2d: 'lop-4/phan-cung-phan-mem/', vuot: true,
    moTa: 'Đưa từng thùng hàng vào đúng băng chuyền của nhà máy.',
    cachChoi: ['Phần cứng: sờ được, cầm được, là thiết bị máy móc', 'Phần mềm: chương trình, ứng dụng chạy trên máy, không cầm được', 'Có 25 thùng và 3 trái tim, đúng liền 3 thùng được thưởng thêm 5 điểm'],
    canh: { troi: ['#cfdbe8', '#eef3f8'], suong: null, duoi: '#9aa6bd' },
    manCho(g) { thung = null; xuong(g); MUC.filter(m => m.nhom === 'cung').slice(0, 7).concat(MUC.filter(m => m.nhom === 'mem').slice(0, 6)).forEach(m => xepKe(g, m)); thung = moiThung(MUC[19]); thung.position.set(0, YB, 0); g.goc.add(thung); nhin(g); },
    batDau(g) {
      thung = null; xuong(g); nhin(g); bai = D.xao(MUC); i = diem = chuoi = 0; tim = 3; sai = [];
      nut = [g.nut('Phần cứng', () => chon(g, 'cung')), g.nut('Phần mềm', () => chon(g, 'mem')), g.nut('Tiếp theo', () => tiep(g))]; ['cung', 'mem', 'tiep'].forEach((c, j) => nut[j].classList.add(c));
      const v = khoi([['hop', '#ffffff', [0, 0, 0], [4.2, 1.6, 2.4]]]); v.traverse(c => { if (c.isMesh) { c.material = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); c.castShadow = c.receiveShadow = false; } });
      ['cung', 'mem'].forEach(k => { const o = v.clone(); o.position.set(NHOM[k][1] * 3.1, .6, .2); g.goc.add(o); g.cham(o, () => chon(g, k)); });   // bấm thẳng vào băng chuyền cũng được
      ra(g);
    },
    phim(g, k) { if (k === 'trai') chon(g, 'cung'); else if (k === 'phai') chon(g, 'mem'); else if (k === 'cach') tiep(g); },
    capNhat(g) { bo.dien(bo.kieu, g.t); vach.forEach(v => { const { s, j } = v.userData; v.position.x = s * (1.25 + (j * .8 + g.t * .7) % 4.8); }); if (thung && thung.vat) thung.vat.rotation.y = Math.sin(g.t * 1.5) * .35; }
  });
  window.__game = { get muc() { return bai[i]; }, get tt() { return { i, diem, tim, chuoi, khoa }; }, chon: k => chon(Thu.g, k), tiep: () => tiep(Thu.g) };
})();
