(function () {
  'use strict';
  const { khoi, tao } = Khoi, D = Khung.D;
  // Phần 2, Bài 1: từ thông tin chọn quyết định đúng (đáp án đầu tiên đúng)
  const CAU = [
    ['Trời mưa khi mẹ chuẩn bị đi làm.', ['Đưa áo mưa cho mẹ.', 'Mặc đồ thể thao.', 'Rủ bạn đi đá bóng.']],
    ['Hôm nay có tiết Giáo dục thể chất.', ['Mang giày thể thao đi học.', 'Mặc áo mưa đi học.', 'Ở nhà xem tivi.']],
    ['Minh ra khỏi nhà để đi đá bóng.', ['Mặc đồ thể thao, đi giày yêu thích.', 'Mặc đồng phục.', 'Mang theo cặp sách.']],
    ['Minh ra khỏi nhà để đi học.', ['Mặc đồng phục.', 'Mặc đồ ngủ.', 'Mặc đồ đá bóng.']],
    ['Thư viện trường có quyển Truyện cổ tích Việt Nam.', ['Rủ bạn lên thư viện mượn đọc.', 'Ở nhà đi ngủ.', 'Ra sân đá bóng.']]];
  const DICH = 20, NUA = 5.2, CAO = 8.4, V = 1.15;                 // V: đổi tốc độ rơi của bản 2D sang mét mỗi giây
  let nv, roi, diem, tim, x, toi, nhip, nghi, bo, iCau, hoiSinh, onLai, vui, buon, may, chuot;
  const tia = new THREE.Raycaster(), ch = new THREE.Vector2();

  /* đảo mây lúc bình minh: sân gỗ tròn, khinh khí cầu, bậc mây phía sau */
  const CAU_BAY = m => [['cau', m, [0, 2.6, 0], [2.4, 2.7, 2.4]], ['tru', '#ffffff', [0, 2.6, 0], [2.44, .3, 2.44]], ['non', m, [0, 1.25, 0], [1.3, -1, 1.3]], ['hop', '#a2622b', [0, .25, 0], [.7, .5, .7]], ...[-.28, .28].flatMap(a => [-.28, .28].map(b => ['hop', '#6b4a2f', [a, .75, b], [.04, .7, .04]]))];
  function canh(g) {
    const p = [['tru', '#8a5a78', [0, -1.2, 0], [12.4, 1.5, 6.4]], ['non', '#74486a', [0, -3.4, 0], [10.6, -3.2, 5.4]], ['tru', '#9ddf9a', [0, -.36, 0], [13, .3, 7]], ['tru', '#e9b27c', [0, -.14, 0], [12, .26, 4.6]]];
    for (let i = -5; i <= 5; i++) p.push(['hop', i % 2 ? '#f2c190' : '#dfa56d', [i * 1.02, .0, 0], [.98, .06, Math.sqrt(1 - Math.pow(i / 6.1, 2)) * 4.3]]);
    g.goc.add(khoi(p));
    const m = (id, X, z, s, o) => { const v = tao(id, o); v.position.set(X, -.22, z); v.scale.setScalar(s); g.goc.add(v); return v; };
    m('bui', -4.6, -2.3, 1); m('hoa', -3.4, -2.6, 1.2); m('hoa', 3.7, -2.6, 1.2, { mau: '#ffffff' }); m('bui', 4.8, -2.2, 1); m('hoa', -5.6, 1.7, 1, { mau: '#ffffff' }); m('hoa', 5.5, 1.8, 1); m('nam', 2.6, -2.75, .9);
    may = []; for (let i = 0; i < 11; i++) { const v = tao('may'), s = D.ngau(1.4, 2.6); v.scale.setScalar(s); v.position.set(-17 + i * 3.4, D.ngau(-7, -3.5), D.ngau(-13, -5)); v.userData.v = D.ngau(.12, .3); g.goc.add(v); may.push(v); }
    for (const [X, y, z, s, c] of [[-8.6, 3.6, -9, 1.1, '#ff8fb5'], [8.8, 5, -11, 1.2, '#7ac4f2'], [4.6, 7.6, -17, 1, '#ffd36b'], [-4.2, 7.4, -19, .9, '#a5dcb0']]) { const v = khoi(CAU_BAY(c)); v.position.set(X, y, z); v.scale.setScalar(s); v.userData.y = y; g.goc.add(v); may.push(v); }
    nv = tao('soc'); nv.scale.setScalar(1.15); nv.position.z = .2; g.goc.add(nv);
    g.vungBong(0, 0, 9); g.khung({ tu: [0, 4.6, 14.5], nhin: [0, 3.55, 0], rong: 11.6, cao: 10 });
  }
  const veHud = g => g.hud({ buoc: [diem, DICH], tim: [Math.max(0, tim), 3] });
  function tha(bom, X = D.ngau(-NUA, NUA), y = CAO) {
    const o = new THREE.Group(), v = tao(bom ? 'bom' : 'sao'), b = khoi([['tru', bom ? '#c2334d!' : '#fff1a8!', [0, 0, 0], [.8, .02, .8]]]); v.scale.setScalar(bom ? 1.05 : 1); o.add(v); o.position.set(X, y, .2); b.position.set(X, .05, .2);
    nv.parent.add(o, b); const e = { o, b, v, bom, toc: (3 + diem * .05 + Math.random() * 1.2) * V, qx: D.ngau(-2.5, 2.5) }; roi.push(e); return e;
  }
  const bo1 = e => { e.het = true; Khoi.boHan(e.o); Khoi.boHan(e.b); };
  function batDau(g) { canh(g); roi = []; diem = 0; tim = 3; x = toi = 0; nhip = 0; nghi = false; bo = D.xao(CAU); iCau = hoiSinh = 0; onLai = []; vui = buon = 0; veHud(g); }
  async function het(g) {
    const l = g.luot, q = bo[iCau++ % bo.length]; nghi = true; nv.visible = true; await g.cho(.7); if (l !== g.luot) return;
    const kq = await g.hoi({ phan: 'Hồi sinh bằng kiến thức', cau: `Thông tin: ${q[0]}<br>Em chọn quyết định nào?`, dapAn: q[1], cot: 1, tiep: k => k.dung ? 'Chơi tiếp' : 'Xem kết quả',
      khiChon: k => { if (k.dung) { tim = 2; hoiSinh++; vui = 99; g.hat([x, 1.6, .4], { n: 40, mau: ['#ff8fb5', '#ffffff', '#ffd36b'] }); veHud(g); } else onLai.push(`${q[0]} <b>${q[1][0]}</b>`); } });
    if (l !== g.luot) return; vui = 0;
    if (!kq.dung) return g.ket({ diem, sao: diem >= 10 ? 1 : 0, khen: 'Cố lên, thử lại nhé!', chiTiet: `Em bắt được ${diem} trên ${DICH} sao.`, onLai });
    buon = 0; roi.forEach(bo1); roi = []; nhip = 0; nghi = false; g.bao('Hồi sinh! Em có thêm 2 tim', 1.6, 'ok');
  }
  function cham(g, e) {
    bo1(e); const p = [x, 1.3, .4];
    if (e.bom) { tim--; buon = .8; vui = 0; g.keu.no(); g.rung(1.2); g.hat(p, { n: 26, mau: ['#2a2d42', '#ff8a3c', '#ffc21a'] }); veHud(g); if (tim <= 0) het(g); return; }
    diem++; vui = .35; g.keu.nhat(); g.hat(p, { n: 8, mau: ['#ffc21a', '#fff0a8'], manh: 3 }); g.bay('+1', nv); veHud(g);
    if (diem < DICH) return;
    nghi = true; vui = 99; const l = g.luot; roi.forEach(bo1); roi = []; g.keu.thang(); g.hat([x, 3, 0], { n: 60, manh: 5 });
    g.cho(1.5).then(() => { if (l === g.luot) g.ket({ diem, sao: hoiSinh === 0 ? 3 : hoiSinh === 1 ? 2 : 1, khen: 'Em bắt đủ 20 sao!', chiTiet: hoiSinh ? `Em hồi sinh ${hoiSinh} lần nhờ trả lời đúng.` : 'Em không phải hồi sinh lần nào.' }); });
  }
  function huong(g, e) {                                           // con trỏ hoặc ngón tay ở đâu thì bạn sóc chạy tới đó
    ch.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); tia.setFromCamera(ch, g.may); const r = tia.ray, t = (nv.position.z - r.origin.z) / r.direction.z; toi = D.kep(r.origin.x + r.direction.x * t, -NUA, NUA);
  }
  Khung.game({
    slug: 'bai1-game-hoi-sinh', ten: 'Né Bom, Hồi Sinh Kiến Thức', lop: [3], ban2d: 'lop-3/bai1-game-hoi-sinh/',
    moTa: 'Bạn sóc đứng trên đảo mây hứng sao rơi. Ôn Bài 1: từ thông tin chọn quyết định đúng.',
    cachChoi: ['Kéo ngón tay, đưa chuột hoặc giữ mũi tên trái, phải để chạy', 'Bắt sao, né bom. Đủ 20 sao là thắng', 'Hết 3 tim thì trả lời đúng để hồi sinh với 2 tim'],
    canh: { troi: ['#ff9fb8', '#ffc9b8', '#ffeccb'], suong: [30, 75], duoi: '#e8a9c0', sangNen: 1.9, mauNang: '#fff0d8' },
    manCho(g) { batDau(g); g.hud({ buoc: null, tim: null }); nghi = true; vui = 99; [[-3.4, 5.4, 0], [2.4, 3.6, 0], [-1.6, 3.4, 0], [3.8, 6.2, 1], [.4, 6, 1]].forEach(([X, y, b]) => tha(b, X, y)); g.khung({ tu: [0, 3.6, 12], nhin: [0, 2.7, 0], rong: 9, cao: 7.5 }); },
    batDau,
    nhan(g, k, e) { if (!nv || !g.dangChoi || nghi) { chuot = false; return; } if (k === 'xuong') chuot = true; if (k === 'len') { chuot = false; return; } if (chuot || (e.pointerType === 'mouse' && e.target.tagName === 'CANVAS')) huong(g, e); },
    phim(g, k) { if (!nghi) { if (k === 'trai') toi = Math.max(-NUA, toi - .55); if (k === 'phai') toi = Math.min(NUA, toi + .55); } },
    capNhat(g, dt) {
      if (!nv) return;
      for (const m of may) if (m.userData.v) { m.position.x += m.userData.v * dt; if (m.position.x > 20) m.position.x = -20; } else m.position.y = m.userData.y + Math.sin(g.t * .7 + m.position.x) * .25;
      if (vui > 0) vui -= dt; if (buon > 0) buon -= dt;
      if (!nghi) { if (g.giu.trai) toi = Math.max(-NUA, toi - 9 * dt); if (g.giu.phai) toi = Math.min(NUA, toi + 9 * dt); }
      const cu = x; x += (toi - x) * (1 - Math.exp(-17 * dt)); const v = (x - cu) / Math.max(dt, .001); nv.position.x = x; const quay = Math.abs(v) > .6 ? Math.sign(v) * 1.1 : 0; nv.rotation.y += (quay - nv.rotation.y) * Math.min(1, dt * 14);
      nv.dien(buon > 0 || (nghi && tim <= 0 && g.dangChoi) ? 'buon' : Math.abs(v) > .6 ? 'chay' : vui > 0 ? 'vui' : 'dung', g.t);
      if (nghi || !g.dangChoi) { if (!g.dangChoi) for (const e of roi) e.v.rotation.y += dt; return; }
      nhip += dt; if (nhip >= Math.max(28, 55 - Math.floor(diem / 2)) / 60) { nhip = 0; tha(Math.random() < .32 + Math.min(.25, diem / 100)); }
      for (const e of roi) { if (e.het) continue; e.o.position.y -= e.toc * dt; const y = e.o.position.y; if (e.bom) e.v.rotation.z = Math.sin(g.t * 5 + e.qx) * .2; else e.v.rotation.y += dt * 3; e.b.scale.setScalar(D.kep(1.15 - y / CAO, .2, 1));
        if (y < 1.35 && y > .05 && Math.abs(e.o.position.x - x) < (e.bom ? .58 : .75)) { cham(g, e); if (nghi) return; } else if (y < -.1) { g.hat([e.o.position.x, .15, .2], { n: 4, mau: e.bom ? ['#6a7090'] : ['#fff0a8'], manh: 1.5 }); bo1(e); } }
      roi = roi.filter(e => !e.het);
    }
  });
  window.__game = { get tim() { return tim; }, get diem() { return diem; }, get x() { return x; }, set toi(v) { toi = v; }, get toi() { return toi; }, get roi() { return roi; }, tha, get nv() { return nv; } };
})();
