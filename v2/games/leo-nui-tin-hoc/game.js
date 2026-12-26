(function () {
  'use strict';
  const { khoi, tao, chu } = Khoi, D = Khung.D, CAO = 15, TRAI = [5, 10];
  let nv, bac, tim, diem, sai, kho, quyen, cur, luot, viTri;
  // 15 bậc đi vòng quanh núi, bậc 0 là chân núi
  const cho = b => { const a = -.5 + b * .62, r = 8.4 - b * .43; return new THREE.Vector3(Math.sin(a) * r, b * 1.02, Math.cos(a) * r); };
  const goc = b => -.5 + b * .62;
  // cây nằm giữa máy quay và người leo ở mấy bậc thấp thì bỏ, kẻo che mất nhân vật
  function cheMay(a, r) {
    const x = Math.sin(a) * r, z = Math.cos(a) * r;
    for (let b = 0; b <= 6; b++) { const p = cho(b), k = goc(b) + .18, dx = Math.sin(k), dz = Math.cos(k), t = Math.max(-1, Math.min(13, (x - p.x) * dx + (z - p.z) * dz)); if (Math.hypot(x - p.x - dx * t, z - p.z - dz * t) < 3.4) return true; }
    return false;
  }
  function nui(g) {
    const R = g.goc, d = [];
    for (let i = 0; i < 9; i++) d.push(['cau8', ['#8a7a6a', '#97877a', '#a39488', '#a9a3a6', '#b4b2bd', '#c6c8d6', '#dfe5f2', '#f3f7ff', '#ffffff'][i], [0, i * 1.75, 0], [15.4 - i * 1.6, 5.2, 15.4 - i * 1.6]]);
    d.push(['hop', '#7ccf6a', [0, -.6, 0], [120, 1, 120]], ['cau8', '#69b95a', [0, -.6, 0], [21, 3, 21]]); R.add(khoi(d));
    const cay = (id, n, r0, r1) => { for (let i = 0; i < n; i++) { let a, r, lan = 0; do { a = D.ngau(0, 6.28); r = D.ngau(r0, r1); } while (cheMay(a, r) && ++lan < 40); if (lan >= 40) continue; const o = tao(id); o.position.set(Math.sin(a) * r, -.12, Math.cos(a) * r); o.scale.setScalar(D.ngau(1, 1.7)); R.add(o); } };
    cay('thong', 26, 12, 26); cay('cay', 10, 13, 26); cay('da', 8, 11, 20);
    viTri = [];
    for (let b = 0; b <= CAO; b++) {
      const p = cho(b), trai = TRAI.includes(b), w = trai ? 3.6 : b === CAO ? 4 : 2.1, bd = khoi([['hop', trai ? '#ffc21a' : b === CAO ? '#ffffff' : '#d9a066', [0, -.18, 0], [w, .34, w * .82]], ['hop', '#8c5a34', [0, -.5, -.1], [w * .8, .4, w * .6]]]);
      bd.position.copy(p); bd.rotation.y = goc(b); R.add(bd); viTri.push(bd);
      if (b && b < CAO) { const t = chu(b, .62, { nen: '#3d2c9e', mau: '#ffffff', vuong: 1, bo: 40 }); t.position.set(w * .33, .32, w * .41 + .03); bd.add(t); }
      if (trai) { const l = tao('leu', { mau: b === 5 ? '#ff8a3c' : '#3f8cff' }); l.scale.setScalar(.72); l.position.set(-.8, 0, -.7); bd.add(l); }
      if (b === CAO) { const c = tao('codich'); c.position.set(1, 0, -.5); c.scale.setScalar(1.4); bd.add(c); }
    }
    for (let i = 0; i < 9; i++) { const m = tao('may'), a = i * .7, r = 17 + (i % 3) * 3; m.position.set(Math.sin(a) * r, 6 + (i * 2.3) % 11, Math.cos(a) * r); m.scale.setScalar(1.3); m.userData.a = a; m.userData.r = r; R.add(m); }
  }
  function nhin(g, b, muot) { const p = cho(b), a = goc(b) + .18; g.khung({ tu: [p.x + Math.sin(a) * 9.5, p.y + 3.6, p.z + Math.cos(a) * 9.5], nhin: [p.x, p.y + 1.1, p.z], rong: 6.4, muot }); g.vungBong(p.x, p.z, 10); g.nang.position.y += p.y; g.nang.target.position.y = p.y; }
  function dungCanh(g, b) { nui(g); nv = tao('nguoileonui'); nv.scale.setScalar(1.05); nv.position.copy(cho(b)); nv.rotation.y = goc(b); nv.kieu = 'dung'; g.goc.add(nv); nhin(g, b); }
  const hang = b => b <= 5 ? 1 : b <= 10 ? 2 : 3;
  function lay(t) { if (!kho[t].length) kho[t] = D.xao(NH.map((q, i) => i).filter(i => NH[i].lv === t && NH[i] !== cur)); return kho[t].shift(); }
  const veHud = g => g.hud({ diem, tim: [tim, 3], buoc: [bac, CAO] });
  const luu = g => g.luuVan({ bac, tim, diem, sai, kho, quyen });
  const dap = s => ICON[s] ? ICON[s].s : s;

  async function leo(g) {
    const a = cho(bac), b = cho(bac + 1), ga = goc(bac), gb = goc(bac + 1); bac++; nhin(g, bac, 1.1); nv.kieu = 'nhay'; g.keu.nhay();
    await g.chay(.95, t => { nv.position.lerpVectors(a, b, t); nv.position.y += Math.sin(t * Math.PI) * 1.3; nv.rotation.y = ga + (gb - ga) * t + Math.sin(t * Math.PI) * 1.2; });
    nv.kieu = 'dung'; veHud(g);
    if (TRAI.includes(bac) || bac === CAO) { nv.kieu = 'vui'; g.keu.thang(); g.hat(nv.position.clone().setY(nv.position.y + 2.2), { n: 50, manh: 4.5 }); if (bac < CAO) g.bao('Tới trạm nghỉ! Em đã leo được ' + bac + ' bậc.', 1.8, 'ok'); await g.cho(1.7); nv.kieu = 'dung'; }
  }
  async function choi(g) {
    const l = luot = g.luot;
    while (bac < CAO && tim > 0) {
      const i = lay(hang(bac + 1)), q = cur = NH[i]; g.bao('');
      const kq = await g.hoi({
        phan: `Bậc ${bac + 1}. ${q.s}`, cau: q.q, hinh: q.fig, dapAn: q.a.map(x => ICON[x] && q.pic ? dap(x) + (q.nolab ? '' : `<small>${ICON[x].n}</small>`) : x), ghiNho: (q.pic ? `Đáp án: ${ICON[q.a[0]].n}. ` : '') + q.m,
        tiep: k => k.dung ? 'Leo tiếp' : tim > 0 ? 'Câu khác' : 'Xem kết quả',
        troGiup: [
          { ten: '50:50', tat: quyen[0], lam: b => { quyen[0] = 1; D.xao(b.nut.filter(n => +n.dataset.i)).slice(0, 2).forEach(n => n.classList.add('bo')); luu(g); } },
          { ten: 'Hỏi cả lớp', tat: quyen[1], lam: b => { quyen[1] = 1; const con = b.nut.filter(n => !n.classList.contains('bo')); let r = 100 - D.nguyen(45, 68), pc = new Map(con.filter(n => !+n.dataset.i).map(n => [n, 100 - r])); const kh = con.filter(n => +n.dataset.i); kh.forEach((n, k) => { const v = k === kh.length - 1 ? r : Math.round(Math.random() * r * .7); pc.set(n, v); r -= v; });
            b.ghi('Cả lớp chọn: ' + b.nut.map(n => `<b>${n.querySelector('b').textContent}</b> ${pc.get(n) || 0}%`).join(', ')); luu(g); } },
          { ten: 'Hỏi cô', tat: quyen[2], lam: b => { quyen[2] = 1; b.ghi('<b>Cô gợi ý:</b> ' + q.g); g.noi('Cô gợi ý: ' + q.g); luu(g); } }],
        khiChon: k => { if (k.dung) { diem += 10; g.bay('+10', nv); nv.kieu = 'vui'; } else { tim--; sai.push(i); nv.kieu = 'buon'; g.rung(.6); } veHud(g); }
      });
      if (l !== g.luot) return; if (kq.dung) await leo(g); else nv.kieu = 'dung'; if (l !== g.luot) return; luu(g);
    }
    if (bac === CAO) { nv.kieu = 'vui'; const p = cho(CAO); g.khung({ tu: [p.x * 1 + 6, p.y + 3, p.z + 10], nhin: [p.x, p.y + 1, p.z], rong: 7, muot: 1.5 }); await g.cho(2); }
    if (l !== g.luot) return;
    const s = bac >= 15 ? 3 : bac >= 10 ? 2 : bac >= 5 ? 1 : 0;
    g.ket({ diem, sao: s, khen: ['Đọc lại Sổ tay rồi thử lần nữa nhé!', 'Khá lắm! Ôn thêm rồi leo tiếp.', 'Giỏi lắm! Sắp tới đỉnh rồi.', 'Em đã lên tới đỉnh núi!'][s], chiTiet: `Leo được ${bac} trên ${CAO} bậc.`, onLai: [...new Set(sai)].map(i => `<b>${NH[i].q}</b><br>${NH[i].m}`) });
  }
  function soTay(g, dong) { g.the('<h2>Sổ tay ôn tập</h2>' + Object.values(PHAN_HOC).map(s => `<h3>${s}</h3><ul>${[...new Set(NH.filter(q => q.s === s).map(q => q.m))].map(m => `<li>${m}</li>`).join('')}</ul>`).join(''), [{ ten: 'Đóng sổ tay', lam: dong }]); }
  Khung.game({
    slug: 'leo-nui-tin-hoc', ten: 'Leo Núi Tin Học', lop: [4], ban2d: 'lop-4/leo-nui-tin-hoc/', coVanDo: true, nutChoi: 'Bắt đầu leo núi',
    moTa: 'Trả lời đúng để leo 15 bậc lên đỉnh núi. Ôn tập Học kì 1, Tin học lớp 4.',
    cachChoi: ['Em có 3 trái tim, trả lời sai mất 1 tim và nhận câu khác', 'Bậc 5 và bậc 10 là trạm nghỉ', 'Có 3 quyền trợ giúp, mỗi quyền dùng 1 lần'],
    nutPhu: [{ ten: 'Sổ tay ôn tập', lam: soTay }],
    canh: { troi: ['#4aa3ea', '#a9dcff', '#eef9ff'], suong: [32, 85], duoi: '#a7b6d8' },
    manCho(g) { dungCanh(g, 3); g.khung({ tu: [6, 9, 27], nhin: [0, 7.5, 0], rong: 17, cao: 19 }); g.vungBong(0, 0, 18); },
    batDau(g, vd) {
      cur = null; if (vd) ({ bac, tim, diem, sai, kho, quyen } = vd); else { bac = 0; tim = 3; diem = 0; sai = []; quyen = [0, 0, 0]; kho = { 1: [], 2: [], 3: [] }; }
      dungCanh(g, bac); veHud(g); choi(g);
    },
    capNhat(g) { if (nv) nv.dien(nv.kieu, g.t); g.goc.children.forEach(m => { if (m.name === 'may') { const a = m.userData.a + g.t * .015; m.position.x = Math.sin(a) * m.userData.r; m.position.z = Math.cos(a) * m.userData.r; } }); }
  });
})();
