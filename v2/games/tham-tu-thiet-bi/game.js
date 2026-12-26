(function () {
  'use strict';
  const { khoi, tao, vua, bien, chu } = Khoi, D = Khung.D, PI = Math.PI;
  /* 20 thiết bị, câu hỏi và nhóm cùng công dụng: chép từ game-chung/tham-tu-thiet-bi. [id, tên, tên đọc, câu hỏi, hình 3D, nghiêng] */
  const DS = [
    ['manhinh', 'Màn hình', 'màn hình', 'Thiết bị nào dùng để hiển thị hình ảnh và chữ cho em xem?'],
    ['banphim', 'Bàn phím', 'bàn phím', 'Thiết bị nào dùng để gõ (nhập) chữ và số vào máy tính?', 0, .45],
    ['chuot', 'Chuột', 'con chuột', 'Thiết bị nào dùng để di chuyển con trỏ và nhấp chọn trên màn hình?', 0, .3],
    ['cpu', 'Thùng máy (CPU)', 'thùng máy', 'Thiết bị nào là bộ não của máy tính, dùng để xử lí dữ liệu?', 'thungmay'],
    ['loa', 'Loa', 'cái loa', 'Thiết bị nào phát âm thanh to cho nhiều người cùng nghe?'],
    ['tainghe', 'Tai nghe', 'tai nghe', 'Thiết bị nào dùng để nghe âm thanh một mình mà không làm ồn người khác?'],
    ['micro', 'Micro', 'cái micro', 'Thiết bị nào dùng để thu (ghi lại) giọng nói của em?'],
    ['webcam', 'Webcam', 'webcam', 'Thiết bị nào dùng để quay hình khi gọi video?'],
    ['mayin', 'Máy in', 'máy in', 'Thiết bị nào dùng để in tài liệu ra giấy?'],
    ['mayquet', 'Máy quét', 'máy quét', 'Thiết bị nào dùng để quét ảnh, giấy tờ đưa vào máy tính?'],
    ['maychieu', 'Máy chiếu', 'máy chiếu', 'Thiết bị nào dùng để chiếu hình lên màn ảnh lớn cho cả lớp xem?'],
    ['usb', 'USB', 'u ét bê', 'Thiết bị nhỏ nào dùng để mang dữ liệu đi và cắm vào cổng USB?', 0, .5],
    ['ocung', 'Ổ cứng', 'ổ cứng', 'Thiết bị nào dùng để lưu trữ dữ liệu bên trong máy tính?', 0, .5],
    ['thenho', 'Thẻ nhớ', 'thẻ nhớ', 'Thiết bị nào dùng để lưu ảnh cho máy ảnh và điện thoại?'],
    ['router', 'Bộ phát wifi', 'bộ phát wai phai', 'Thiết bị nào dùng để phát wifi, giúp máy kết nối Internet?'],
    ['laptop', 'Laptop', 'láp tóp', 'Thiết bị nào là máy tính gọn nhẹ, gập lại được để mang đi?'],
    ['tablet', 'Máy tính bảng', 'máy tính bảng', 'Thiết bị nào là máy tính màn hình cảm ứng, cầm trên tay?'],
    ['dienthoai', 'Điện thoại', 'điện thoại', 'Thiết bị nào dùng để nghe gọi và nhắn tin?'],
    ['odien', 'Ổ điện', 'ổ điện', 'Thiết bị nào dùng để cắm lấy điện cho máy hoạt động?'],
    ['odiacd', 'Ổ đĩa CD', 'ổ đĩa cê đê', 'Thiết bị nào dùng để đọc và ghi đĩa CD, DVD?', 'diacd', .2]
  ].map(([id, ten, doc, q, hinh, ngh]) => ({ id, ten, doc, q, hinh: hinh || id, ngh: ngh || 0 }));
  const TIM = id => DS.find(d => d.id === id), TONG = DS.length;
  /* Thiết bị cùng nhóm công dụng không bao giờ nằm chung một câu, để mỗi câu chỉ có một đáp án */
  const GROUPS = { storage: ['usb', 'ocung', 'thenho', 'odiacd'], audioout: ['loa', 'tainghe'], computer: ['cpu', 'laptop', 'tablet', 'dienthoai'], display: ['manhinh', 'maychieu'] };
  const nhom = id => Object.keys(GROUPS).find(k => GROUPS[k].includes(id)) || id;
  const KHEN = ['Giỏi quá!', 'Chính xác!', 'Đúng rồi!', 'Tuyệt vời!', 'Hay lắm!'];
  const oDien = () => khoi([['hop', '#f7f8ff', [0, .5, 0], [.86, 1, .16]], ['hop', '#c5cbe0', [0, .5, .07], [.72, .86, .06]], ...[.72, .3].flatMap(y => [['tru', '#f7f8ff', [0, y, .1], [.36, .05, .36], [PI / 2, 0, 0]], ...[-.08, .08].map(x => ['tru', '#23263c', [x, y, .12], [.07, .04, .07], [PI / 2, 0, 0]])])]);
  const hinh = (d, co) => { const o = d.id === 'odien' ? oDien() : tao(d.hinh); o.rotation.set(d.ngh, d.ngh ? 0 : .2, 0); return vua(o, co); };

  let doc, ds, i, diem, saoN, hong, khoaBam, vat, cur, sai, nhacLai, kinh, kinhToi, thamTu, the, goi, bo, tam;
  const COT = () => doc ? 5 : 10, HANG = () => doc ? 4 : 2, OW = () => doc ? 1.02 : .86;
  const choThe = k => { const c = COT(), w = OW(); return new THREE.Vector3(tam[0] + (k % c - (c - 1) / 2) * w, tam[1] + ((HANG() - 1) / 2 - Math.floor(k / c)) * (w + .06), -3.72); };
  function vanPhong(g) {
    const R = g.goc, w = OW(), BW = COT() * w + .3, BH = HANG() * (w + .06) + .3, TW = doc ? 5.7 : 9.6, TS = doc ? 6 : 4.3; tam = doc ? [0, 4] : [.7, 1.8];
    R.add(khoi([['hop', '#3a3357', [0, 3, -4.1], [26, 16, .3]], ['hop', '#5b3b2a', [0, -2.6, 2], [26, .3, 14]], ['hop', '#4b4270', [0, -1.6, -3.9], [26, 1.9, .12]], ['hop', '#6a5f97', [0, -.6, -3.86], [26, .14, .16]]]));
    R.add(khoi([['hop', '#6b4226', [tam[0], tam[1], -3.86], [BW + .24, BH + .24, .14]], ['hop', '#cf9d62', [tam[0], tam[1], -3.8], [BW, BH, .1]]]));   // bảng ghim vụ án
    const TZ = doc ? .3 : .1;
    R.add(khoi([['hop', '#7d4a28', [0, -.15, TZ], [TW, .3, TS]], ['hop', '#5f3619', [0, -.34, TZ], [TW - .3, .16, TS - .3]], ['hop', '#f0d9ab', [0, .012, TZ], [TW - .5, .03, TS - .45]], ['hop', '#c9a566', [0, .005, TZ], [TW - .36, .03, TS - .31]], ...[-1, 1].flatMap(a => [-1, 1].map(b => ['hop', '#5f3619', [a * (TW / 2 - .4), -1.4, TZ + b * (TS / 2 - .4)], [.3, 2.4, .3]]))]));
    the = []; for (let k = 0; k < TONG; k++) { const p = choThe(k), t = khoi([['hop', '#fff7e2', [0, 0, 0], [w * .84, w * .84, .03]], ['cau', '#e8354a', [0, w * .36, .05], [.09, .09, .09]]]); t.position.copy(p); t.rotation.z = Math.sin(k * 7) * .06; R.add(t); const s = chu('?', w * .5, { mau: '#c9a566' }); s.position.set(0, -.02, .03); t.add(s); the.push({ t, s }); }
    // luồng sáng của đèn bàn
    const lx = doc ? -2.35 : 4.25, lz = doc ? -2.4 : -1.6, den = tao('den'); den.position.set(lx, .03, lz); den.scale.setScalar(doc ? 1.05 : 1.5); den.rotation.y = doc ? .7 : -.7; R.add(den);
    const vang = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#fff0b8', transparent: true, opacity: .32, depthWrite: false })); vang.rotation.x = -PI / 2; vang.position.set(0, .035, TZ); vang.scale.set(TW * .44, TS * .42, 1); vang.userData.rieng = true; R.add(vang);
    thamTu = tao('robot', { mau: '#a8703a' }); thamTu.userData.dau.add(khoi([['tru', '#7a4f28', [0, .7, 0], [1.2, .07, 1.1]], ['tru', '#8f5e30', [0, .86, 0], [.78, .32, .7]], ['tru', '#e8354a', [0, .77, 0], [.8, .1, .72]]])); thamTu.kieu = 'dung';
    if (doc) { thamTu.position.set(1.9, -.75, -3.25); thamTu.scale.setScalar(1.05); } else { thamTu.position.set(-4.75, -.9, -2.95); thamTu.scale.setScalar(1.35); thamTu.rotation.y = .3; } R.add(thamTu);
    // kính lúp soi theo tay em
    kinh = new THREE.Group(); const k = khoi([['vong', '#ffc21a', [0, 0, 0], [2.2, .05, 2.2], [PI / 2, 0, 0]], ['tru', '#7a4f28', [1.12, -1.12, 0], [.17, 1, .17], [0, 0, PI / 4]], ['tru', '#ffc21a', [.8, -.8, 0], [.2, .24, .2], [0, 0, PI / 4]]]);
    const kg = new THREE.Mesh(new THREE.CircleGeometry(.9, 32), new THREE.MeshBasicMaterial({ color: '#cfefff', transparent: true, opacity: .16, depthWrite: false })); kg.userData.rieng = true; k.traverse(c => { c.castShadow = false; }); kinh.add(k, kg); kinh.scale.setScalar(doc ? .88 : 1); kinh.rotation.x = -(doc ? 43 : 30) * PI / 180; R.add(kinh); kinhToi = null; kinhNghi(true);
  }
  const NGHI = () => doc ? [2.1, .3, 4.2] : [5.7, .7, 1.7];
  function kinhNghi(ngay) { kinhToi = new THREE.Vector3(...NGHI()); if (ngay) kinh.position.copy(kinhToi); }
  const soi = o => { kinhToi = o.getWorldPosition(new THREE.Vector3()); const a = (doc ? 43 : 30) * PI / 180; kinhToi.y += (o.cao || 1) / 2 + Math.sin(a) * .9; kinhToi.z += Math.cos(a) * .9; };
  function ngam(g, muot) {
    const A = innerWidth, B = innerHeight, ph = doc ? 43 : 30, a = ph * PI / 180, tren = doc ? 190 : 122, duoi = doc ? 74 : 40, w = doc ? 5.75 : 9.7;
    const lo = doc ? 3.3 : 2.2, thap = -lo * Math.sin(a), cao0 = (tam[1] + (doc ? 2.4 : 1.12)) * Math.cos(a) + 3.75 * Math.sin(a), h = (cao0 - thap) * (doc ? .97 : 1.02);   // chiều cao cảnh khi nhìn chếch xuống
    const cao = Math.max(h * B / (B - tren - duoi), w * B / A), giua = (cao0 + thap) / 2 - (doc ? .1 : .25) + (tren - duoi) / 2 / B * cao, nz = doc ? -.2 : -.6, ny = (giua + nz * Math.sin(a)) / Math.cos(a);
    g.khung({ tu: [0, ny + Math.sin(a) * 2, nz + Math.cos(a) * 2], nhin: [0, ny, nz], rong: w, cao, muot }); g.vungBong(0, 0, 7.5);
  }

  /* ---------- luật chơi ---------- */
  const veHud = g => g.hud({ diem, buoc: [Math.min(i + 1, TONG), TONG], muc: doc ? {} : { Sao: saoN } });
  const hoi = g => { nhacLai = 0; g.bao(cur.q); };
  const nhac = (g, s, giay, loai) => { g.bao(s, 0, loai); nhacLai = giay ? g.t + giay : 0; };
  function luaChon(dung, lop) {
    const n = lop === 4 ? D.nguyen(6, 8) : D.nguyen(4, 5);
    return D.xao([dung, ...D.xao(DS.filter(d => d.id !== dung.id && nhom(d.id) !== nhom(dung.id))).slice(0, n - 1)]);
  }
  const HANGS = () => doc ? { 4: [2, 2], 5: [2, 3], 6: [3, 3], 7: [2, 3, 2], 8: [3, 3, 2] } : { 4: [4], 5: [2, 3], 6: [3, 3], 7: [3, 4], 8: [4, 4] };
  function bayBan(g, chon) {
    const hs = HANGS()[chon.length], dx = doc ? 1.78 : chon.length > 6 ? 2.05 : 2.4, dz = doc ? 1.85 : 1.95, co = doc ? 1.3 : chon.length === 4 ? 1.6 : 1.4; let n = 0; vat = [];
    hs.forEach((sl, r) => { for (let c = 0; c < sl; c++) { const d = chon[n++], v = new THREE.Group(), o = hinh(d, co); v.add(o); v.d = d; v.x0 = (c - (sl - 1) / 2) * dx + (doc ? 0 : .1 + (sl === hs[0] && hs[1] === sl ? (r ? .5 : -.5) : 0)); v.position.set(v.x0, .03, (doc ? .35 : .25) + (r - (hs.length - 1) / 2) * dz); g.goc.add(v); vat.push(v); v.cao = o.userData.kt.y;
      v.scale.setScalar(.001); g.chay(.3, t => v.scale.setScalar(Math.max(.001, t)), 'nay', n * .05); } });
    bo = vat.map(v => g.cham(v, () => bam(g, v)));
  }
  function ten(v, nen) { if (v.nhan) return; const canh = vat.some(x => x !== v && x.nhan && Math.abs(x.position.z - v.position.z) < .5 && Math.abs(x.position.x - v.position.x) < 2.6); v.nhan = bien(v.d.ten, doc ? .31 : .36, { nen, mau: '#fff', sau: false }); v.nhan.renderOrder = 9; v.nhan.position.set(0, v.cao + (canh ? .72 : .3), 0); v.add(v.nhan); }
  const vongSang = (v, m) => { const r = khoi([['vong', m + '!', [0, .06, 0], [1.75, .1, 1.75]]]); v.add(r); v.vong = r; };
  function cau(g) {
    (bo || []).forEach(b => b.bo()); (vat || []).forEach(Khoi.boHan); cur = TIM(ds[i]); sai = 0; goi = null; khoaBam = false; thamTu.kieu = 'dung'; kinhNghi();
    bayBan(g, luaChon(cur, g.lop)); veHud(g); hoi(g); g.noi(cur.q);
  }
  async function bam(g, v) {
    if (khoaBam) return; const l = g.luot, dv = vat.find(x => x.d.id === cur.id); soi(v);
    if (v === dv) {
      khoaBam = true; goi = null; v.scale.setScalar(1); const them = sai ? 5 : 10; diem += them; saoN++; veHud(g); g.keu.dung(); g.noi(D.chon(KHEN)); nhac(g, 'Đúng rồi! Đó là ' + cur.ten, 0, 'ok'); g.bay('+' + them, v); thamTu.kieu = 'vui';
      if (!v.nhan) ten(v, '#16803f'); g.hat(v.getWorldPosition(new THREE.Vector3()).setY(1), { n: 22, manh: 3, to: .1 });
      await g.cho(.75); if (l !== g.luot) return; if (v.nhan) v.nhan.visible = false; if (v.vong) v.vong.visible = false; kinhNghi();
      await ghim(g, v, i); if (l !== g.luot) return;
    } else {
      sai++; g.keu.sai(); v.position.x = v.x0; g.lac(v); ten(v, '#c02238');
      if (sai < 2) { nhac(g, 'Chưa đúng. Em xem thiết bị đang nhấp nháy nhé!', 1.8, 'ko'); ten(dv, '#3d2c9e'); vongSang(dv, '#ffd21a'); goi = dv; return; }
      khoaBam = true; goi = null; dv.scale.setScalar(1); hong.push(cur.id); if (!dv.nhan) ten(dv, '#16803f'); if (dv.vong) Khoi.boHan(dv.vong); vongSang(dv, '#2fd06a'); thamTu.kieu = 'buon'; soi(dv);
      nhac(g, 'Chưa đúng. Đáp án là: ' + cur.ten, 0, 'ko'); await Promise.all([g.noi('Đáp án đúng là ' + cur.doc), g.cho(2.1)]); if (l !== g.luot) return; ghimHong(i);
    }
    i++; if (i >= TONG) return het(g); g.luuVan({ ds, i, diem, saoN, hong }); cau(g);
  }
  async function ghim(g, v, k) {                             // vật bay lên ghim vào bảng vụ án
    const p = choThe(k), a = v.position.clone(), s = OW() * .62 / Math.max(v.cao, 1.3); the[k].s.visible = false; vat = vat.filter(x => x !== v);
    await g.chay(.55, t => { v.position.lerpVectors(a, p, t); v.position.y += Math.sin(t * PI) * .6 - t * v.cao * s / 2; v.position.z += t * .16; v.scale.setScalar(D.pha(1, s, t)); }); g.keu.gan();
  }
  function ghimHong(k) { const o = the[k]; Khoi.boHan(o.s); o.s = chu('?', OW() * .55, { mau: '#e8354a' }); o.s.position.set(0, -.02, .03); o.t.add(o.s); }
  function dungBang(g) { for (let k = 0; k < i; k++) { if (hong.includes(ds[k])) { ghimHong(k); continue; } const o = hinh(TIM(ds[k]), OW() * .62), p = choThe(k); the[k].s.visible = false; o.position.set(p.x, p.y - o.userData.kt.y / 2, p.z + .16); g.goc.add(o); } }
  function het(g) {
    const r = saoN / TONG;
    g.ket({ diem, sao: r === 1 ? 3 : r >= .7 ? 2 : r >= .35 ? 1 : 0, khen: r === 1 ? 'Xuất sắc! Em là thám tử giỏi!' : r >= .35 ? 'Em làm tốt lắm!' : 'Em điều tra lại lần nữa nhé!', chiTiet: `Em tìm đúng ${saoN} trên ${TONG} thiết bị.`, onLai: hong.map(id => `<b>${TIM(id).ten}</b>: ${TIM(id).q.replace(/^Thiết bị (nhỏ )?nào (dùng để |là )?/, '').replace('?', '')}`) });
  }
  function datLai() { doc = innerWidth < innerHeight; vat = []; bo = []; goi = null; nhacLai = 0; khoaBam = false; hong = []; }
  Khung.game({
    slug: 'tham-tu-thiet-bi', ten: 'Thám Tử Thiết Bị Máy Tính', lop: [3, 4], ban2d: 'game-chung/tham-tu-thiet-bi/', coVanDo: true, nutChoi: 'Nhận vụ án',
    moTa: 'Mỗi câu hỏi cho biết một công dụng. Em tìm thiết bị làm được việc đó trên bàn thám tử. Có 20 câu cho 20 thiết bị.',
    cachChoi: ['Đúng ngay được 10 điểm, đúng lần hai được 5 điểm', 'Sai lần hai thì chuyển câu', 'Lớp 3 có 4 đến 5 thiết bị, lớp 4 có 6 đến 8 thiết bị'],
    canh: { troi: ['#1d1838', '#3a3357'], suong: null, duoi: '#8a76a8', sangNen: 1.45, nang: 2.1, mauNang: '#ffe2ac' },
    manCho(g) { datLai(); ds = DS.map(d => d.id); i = 7; vanPhong(g); dungBang(g); i = 0; bayBan(g, ['laptop', 'tainghe', 'mayin', 'micro', 'router', 'manhinh'].map(TIM)); bo.forEach(b => b.bo()); kinhToi.copy(kinh.position); if (doc) { soi(vat[1]); } ngam(g); },
    batDau(g, vd) { datLai(); if (vd) ({ ds, i, diem, saoN, hong } = vd); else { ds = D.xao(DS.map(d => d.id)); i = 0; diem = 0; saoN = 0; } vanPhong(g); if (i) dungBang(g); ngam(g); cau(g); g.nut('Nghe lại', () => { if (!khoaBam) { hoi(g); g.noi(cur.q); } }, 'trai'); },
    nhan(g, k, e) { if (!g.dangChoi || khoaBam || !vat || e.pointerType !== 'mouse' || k === 'len') return; let gan = 95, o = null; for (const v of vat) { const [x, y] = g.manHinh(v, v.cao / 2), d = Math.hypot(x - e.clientX, y - e.clientY); if (d < gan) { gan = d; o = v; } } if (o) soi(o); else kinhNghi(); },
    capNhat(g, dt) {
      if (thamTu) thamTu.dien(thamTu.kieu, g.t); if (kinh && kinhToi) kinh.position.lerp(kinhToi, Math.min(1, dt * 9)); if (goi) goi.scale.setScalar(1 + Math.abs(Math.sin(g.t * 5)) * .16);
      if (g.dangChoi && nhacLai && g.t > nhacLai && !khoaBam) hoi(g);
    }
  });
  window.__game = { DS, luaChon, nhom, get vat() { return vat; }, get dich() { return vat.find(v => v.d.id === cur.id); }, get sai() { return vat.filter(v => v.d.id !== cur.id); }, get so() { return { diem, dung: saoN, i, hong: hong.length, n: vat.length }; }, dat(o) { i = o.i; } };
})();
