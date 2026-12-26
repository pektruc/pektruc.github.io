(function () {
  'use strict';
  const { khoi, tao, chu, rai } = Khoi, D = Khung.D;
  /* Câu hỏi chép từ game-chung/game-tho-san-hat-de, đáp án đúng là chỉ số d; hai hình nút điều khiển vẽ lại */
  const NUT_PHAT = '<svg viewBox="0 0 120 120" width="110"><rect width="120" height="120" rx="16" fill="#1c2438"/><circle cx="60" cy="60" r="44" fill="#2f7fd6" stroke="#a9d4ff" stroke-width="5"/><path d="M48 38v44l36-22z" fill="#fff"/></svg>';
  const THANH_TIENG = '<svg viewBox="0 0 220 90" width="200"><rect width="220" height="90" rx="16" fill="#1c2438"/><path d="M22 36v18h13l17 15V21L35 36z" fill="#fff"/><path d="M62 33q10 12 0 24" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M88 45h108" stroke="#6b7898" stroke-width="7" stroke-linecap="round"/><path d="M88 45h64" stroke="#5db4ff" stroke-width="7" stroke-linecap="round"/><circle cx="152" cy="45" r="12" fill="#fff"/></svg>';
  const CAU = [
    { q: 'Phần mềm nào giúp em xem video để tìm hiểu về truyền thống văn hóa, lịch sử một cách trực quan, sinh động hơn?', a: ['Windows Media Player', "Kiran's Typing Tutor", 'UniKey', 'Word 2016'], d: 0 },
    { q: 'Nút điều khiển trên phần mềm Windows Media Player dùng để?', h: NUT_PHAT, a: ['Tạm dừng video', 'Phát video', 'Điều chỉnh âm thanh', 'Xem đoạn video sắp đến'], d: 1 },
    { q: 'Nút điều khiển trên phần mềm Windows Media Player dùng để?', h: THANH_TIENG, a: ['Tạm dừng video', 'Chạy video', 'Điều chỉnh âm thanh', 'Xem đoạn video sắp đến'], d: 2 }
  ];
  const X = [-2.35, -.8, .8, 2.35], YH = 3.05, GIO = [1.4, 0, 1.75];
  let soc, hat, la, diem, dung, bat, sai;

  function rung(g) {
    const R = g.goc, dat = (id, x, z, s = 1, o) => { const v = tao(id, o); v.position.set(x, 0, z); v.scale.setScalar(s); v.rotation.y = D.ngau(-.5, .5); R.add(v); return v; };
    const V = '#7a4a2a', V2 = '#8f5a34';
    R.add(khoi([['hop', '#6fae4e', [0, -.25, -6], [70, .5, 40]], ['tru', '#8fc65f', [0, -.02, .6], [9, .1, 5.4]], ['tru', '#c9a26b', [0, .03, .9], [5.8, .06, 3]]]));
    // cây sồi già: thân, rễ, hốc, cành ngang treo hạt
    R.add(khoi([['tru', V, [0, 2.6, -1.9], [1.9, 5.4, 1.7]], ['tru', V2, [-.55, 2.2, -1.5], [.8, 4.4, .8]], ['tru', V2, [.6, 2, -1.55], [.7, 4, .7]],
      ...[-1, 1].flatMap(s => [['hop', V, [s * 1.05, .25, -1.5], [1.3, .45, .6], [0, -s * .5, -s * .3]], ['hop', V, [s * 1.9, 4.45, -1.1], [3.1, .5, .55], [0, s * .22, s * .06]]]),
      ['tru', '#3a2216', [0, 1.55, -1.04], [.9, .1, 1.1], [Math.PI / 2, 0, 0]], ['vong', V2, [0, 1.55, -1], [1.15, .16, 1.35], [Math.PI / 2, 0, 0]],
      ['cau8', '#3f8f45', [0, 6.6, -2], [6.4, 3, 3.6]], ['cau8', '#58ab4e', [-2.7, 5.7, -1.6], [3.4, 2, 2.6]], ['cau8', '#4c9d49', [2.8, 5.8, -1.7], [3.4, 2.1, 2.6]], ['cau8', '#79bf57', [.4, 6, -.6], [2.6, 1.5, 1.8]]]));
    for (const [x, z, s] of [[-6, -4, 1.9], [-4.3, -7, 2.2], [5.8, -4.5, 2], [4.2, -8, 2.3], [-9, -8, 2.6], [9, -8, 2.5], [0, -11, 2.8], [-7.5, -13, 3], [7, -13, 3]]) dat(x < 0 ? 'cay' : 'thong', x, z, s);
    dat('bui', -3.7, -1.6, 1.2); dat('bui', 3.8, -1.7, 1.3); dat('da', -4.4, .3, .8); dat('nam', -3.1, 1.5, .9); dat('nam', -3.6, 1, .6); dat('nam', 4.1, .6, .8);
    R.add(rai([['hop', '#4c9d49', [0, .12, 0], [.05, .24, .05]], ['hop', '#79bf57', [.09, .09, 0], [.05, .18, .05]]], Array.from({ length: 60 }, () => { const a = D.ngau(0, 6.28), r = D.ngau(4.3, 11); return [Math.cos(a) * r, 0, Math.sin(a) * r * .6 - 1, a, D.ngau(.8, 1.7)]; })));
    // giỏ đan
    const gio = khoi([['tru', '#b9803f', [0, .3, 0], [1.15, .6, 1.15]], ['tru', '#5c3a1c', [0, .59, 0], [1, .04, 1]], ['vong', '#d9a45c', [0, .6, 0], [1.4, .14, 1.4]], ['vong', '#d9a45c', [0, .28, 0], [1.38, .1, 1.38]]], GIO); gio.scale.setScalar(.75); R.add(gio);
    la = Array.from({ length: 9 }, (_, i) => { const o = khoi([['hop', ['#e8a13a', '#d9742b', '#9dbb45'][i % 3], [0, 0, 0], [.2, .02, .13]]]); o.userData.p = [D.ngau(-5, 5), D.ngau(0, 6), D.ngau(-1, 2.4), D.ngau(0, 6)]; R.add(o); return o; });
    soc = tao('soc'); soc.scale.setScalar(1.35); soc.position.set(0, 0, 1.1); soc.rotation.y = .2; soc.kieu = 'dung'; R.add(soc); hat = [];
  }
  const nhin = (g, muot) => { g.khung({ tu: [0, 3.5, 11], nhin: [0, 2.75, 0], rong: 6.9, cao: 6.6, muot }); g.vungBong(0, 0, 7); };
  const nghiGio = i => [GIO[0] + [-.2, .2, 0][i], .4, GIO[2] + [0, .02, -.2][i]];

  function treo(g, bamDuoc) {
    hat.forEach(h => Khoi.boHan(h)); hat = X.map((x, i) => {
      const h = new THREE.Group(), v = tao('hatde'), c = chu('ABCD'[i], .52, { nen: '#fff4cf', mau: '#5a2c10', vuong: 1, bo: 60 }), day = khoi([['hop', '#e6cf9a', [0, 1.1, -.05], [.05, .8, .05]]]);
      v.scale.setScalar(1.15); v.position.y = -.45; c.position.set(0, 0, .5); h.add(v, c, day); h.day = day; h.chu = c; h.position.set(x, YH, -.55); h.i = i; g.goc.add(h); g.phong(h, 0, 1, .45);
      if (bamDuoc) g.cham(h, () => { const b = document.querySelector(`#kBang .da[data-i="${i}"]`); if (b && !b.disabled) b.click(); });
      return h;
    });
  }
  const veHud = (g, i) => g.hud({ diem, buoc: [i, CAU.length] });

  async function hai(g, i, ok, d) {                 // sóc chạy tới dưới hạt đã chọn, nhảy lên hái
    const l = g.luot, h = hat[i], x0 = soc.position.x; bat = 1;
    soc.kieu = 'chay'; soc.rotation.y = X[i] > x0 ? 1.2 : -1.2; await g.chay(.35 + Math.abs(X[i] - x0) * .12, t => { soc.position.x = x0 + (X[i] - x0) * t; });
    if (l !== g.luot) return; soc.rotation.y = 0; soc.kieu = 'nhay'; g.keu.nhay(); await g.chay(.28, t => { soc.position.y = t * .9; }, 'ra'); if (l !== g.luot) return;
    h.day.visible = false; g.chay(.3, t => { soc.position.y = (1 - t) * .9; }, 'vao');
    if (ok) {
      h.chu.visible = false; g.chay(.6, t => { h.scale.setScalar(1 - t * .58); }); await g.den(h, nghiGio(dung - 1), .7, { vong: 1 }); if (l !== g.luot) return;
      g.keu.gan(); g.hat([GIO[0], 1, GIO[2]], { n: 26, manh: 3, mau: ['#ffc21a', '#ff8a3c', '#8fc65f'] }); g.goc.attach(h); hat = hat.filter(o => o !== h); soc.rotation.y = .3; soc.kieu = 'vui';
    } else {
      await g.den(h, [X[i], .35, .2], .5, { kieu: 'vao' }); if (l !== g.luot) return;
      g.keu.gan(); g.hat([X[i], .5, .2], { n: 18, manh: 2.4, mau: ['#8a4b22', '#d9a96c'] }); h.visible = false; soc.kieu = 'buon';
      const p = hat[d]; if (p) for (let k = 0; k < 2; k++) await g.chay(.4, t => p.scale.setScalar(1 + Math.sin(t * Math.PI) * .3));
    }
  }
  async function choi(g) {
    const l = g.luot, t0 = g.t;
    for (let i = 0; i < CAU.length; i++) {
      const c = CAU[i]; let xong; treo(g, true); soc.kieu = 'dung'; veHud(g, i);
      await g.hoi({ phan: `Câu ${i + 1} trên ${CAU.length}`, cau: c.q, hinh: c.h, dapAn: c.a, dung: c.d, giuThuTu: true, tiep: i + 1 < CAU.length ? 'Câu tiếp theo' : 'Xem kết quả',
        khiChon(k) { const s = document.querySelector('#kBang .da.sai'), n = k.dung ? c.d : +s.dataset.i; if (k.dung) { diem += 10; dung++; g.bay('+10', soc); } else sai.push(`<b>${c.q}</b><br>${c.h ? c.h + '<br>' : ''}${c.a[c.d]}`); veHud(g, i + 1); xong = hai(g, n, k.dung, c.d); } });
      await xong; if (l !== g.luot) return; const x = soc.position.x; if (x && i + 1 < CAU.length) { soc.kieu = 'chay'; soc.rotation.y = x > 0 ? -1.2 : 1.2; await g.chay(.4, t => { soc.position.x = x * (1 - t); }); if (l !== g.luot) return; soc.rotation.y = .2; }
    }
    const s = Math.round(g.t - t0), gio = String(s / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    g.ket({ diem, sao: dung, khen: ['Sóc còn đói, em thử lại nhé!', 'Được một hạt rồi, em chơi lại nhé!', 'Giỏi lắm! Sóc có hai hạt dẻ.', 'Đầy giỏ hạt dẻ cho sóc rồi!'][dung], chiTiet: `Số câu đúng: ${dung}/${CAU.length}. Thời gian: ${gio}.`, onLai: sai });
  }
  Khung.game({
    slug: 'game-tho-san-hat-de', ten: 'Thợ Săn Hạt Dẻ', lop: [3, 4], ban2d: 'game-chung/game-tho-san-hat-de/', nutChoi: 'Vào rừng',
    moTa: 'Trả lời câu hỏi về phần mềm máy tính để sóc hái được hạt dẻ.',
    cachChoi: ['Mỗi câu có 4 hạt dẻ A, B, C, D', 'Chọn trên bảng hoặc bấm thẳng vào hạt dẻ', 'Trả lời đúng được 10 điểm và một hạt vào giỏ'],
    canh: { troi: ['#7cc4d8', '#cfeec2', '#f4f7c9'], suong: [16, 42], duoi: '#8fae6a' },
    manCho(g) { rung(g); treo(g, false); nhin(g); },
    batDau(g) { diem = 0; dung = 0; sai = []; rung(g); nhin(g); choi(g); },
    capNhat(g) {
      soc.dien(soc.kieu, g.t); hat.forEach(h => { if (h.day.visible) h.rotation.z = Math.sin(g.t * 1.4 + h.i * 1.3) * .06; });
      la.forEach(o => { const [x, y, z, a] = o.userData.p, k = 6 - (g.t * .5 + y) % 6; o.position.set(x + Math.sin(g.t + a) * .5, k, z); o.rotation.set(g.t + a, a, Math.sin(g.t * 2 + a)); });
    }
  });
})();
