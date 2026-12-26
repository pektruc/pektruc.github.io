/* chung.js - đồ nghề dùng chung cho nhóm game kéo thả: dem-do-vat, ghep-bong-may-tinh, xuong-ghep-hinh, lap-rap-ban-phim, lap-rap-robot */
(function () {
  'use strict';
  const T = THREE, V3 = (...a) => new T.Vector3(...a);
  const doc = () => innerHeight > innerWidth;
  /** Đặt máy quay vừa khít các điểm ds = [[x,y,z]...], nhìn theo hướng huong (từ vật về phía máy), chừa le = {tren, duoi, ben} px cho giao diện. */
  function vuaKhung(g, ds, huong, le = {}, muot = 0) {
    const W = innerWidth, H = innerHeight, x0 = le.ben ?? 10, x1 = W - (le.phai ?? le.ben ?? 10), y0 = le.tren ?? 118, y1 = H - (le.duoi ?? 14), p = ds.map(d => V3(...d)), h = V3(...huong).normalize();
    const C = new T.PerspectiveCamera(g.may.fov, W / H, .1, 400), nhin = p.reduce((a, b) => a.add(b), V3()).divideScalar(p.length); let d = 12;
    for (let i = 0; i < 30; i++) {
      C.position.copy(nhin).addScaledVector(h, d); C.lookAt(nhin); C.updateMatrixWorld();
      const q = p.map(v => v.clone().project(C)).map(v => [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]), a = Math.min(...q.map(v => v[0])), b = Math.max(...q.map(v => v[0])), c = Math.min(...q.map(v => v[1])), e = Math.max(...q.map(v => v[1]));
      const m = 2 * d * Math.tan(C.fov * Math.PI / 360) / H, phai = V3().setFromMatrixColumn(C.matrixWorld, 0), len = V3().setFromMatrixColumn(C.matrixWorld, 1);
      nhin.addScaledVector(phai, ((a + b) / 2 - (x0 + x1) / 2) * m).addScaledVector(len, -((c + e) / 2 - (y0 + y1) / 2) * m);
      d *= 1 + (Math.max((b - a) / (x1 - x0), (e - c) / (y1 - y0)) - 1) * .8;
    }
    g.khung({ tu: nhin.clone().addScaledVector(h, d).toArray(), nhin: nhin.toArray(), muot });
  }
  /** Gọi f mỗi khi cỡ màn hình đổi (sau khi khung đã đổi cỡ). Mỗi trang chỉ giữ một f. */
  let fDoi = null; const khiDoiCo = f => { fDoi = f; }; addEventListener('resize', () => { if (fDoi) fDoi(); });
  /** Điểm trên mặt z = z0 (hoặc y = y0 nếu truc = 'y') nằm đúng dưới vật p khi nhìn từ máy quay. */
  function chieu(g, p, k0, truc = 'z') { const c = g.may.position, t = (k0 - c[truc]) / (p[truc] - c[truc]); return c.clone().lerp(p, t); }
  /** Như g.keo nhưng vật nhấc lên vẫn nằm đúng dưới ngón tay (bù lệch do phối cảnh và do vật đổi cỡ khi nhấc). tam = [x, y] tâm vật so với gốc, tính ở cỡ 1. */
  function keo(g, o, k, tam = [0, 0]) {
    const ax = k.mat === 'san' ? 'y' : 'z', d = V3();
    return g.keo(o, Object.assign({}, k, {
      khiNhac() { const c = o.userData.cho, s = o.scale.x; if (k.khiNhac) k.khiNhac(o); d.copy(chieu(g, c, c[ax] + k.nang, ax)).sub(c); d[ax] = 0; d.x -= tam[0] * (o.scale.x - s); d.y -= tam[1] * (o.scale.x - s); o.position.add(d); },
      khiKeo() { o.position.add(d); if (k.khiKeo) k.khiKeo(o); }, khiTha() { d.set(0, 0, 0); if (k.khiTha) k.khiTha(o); } }));
  }

  /* ---------- hình phẳng: danh sách đỉnh ngược chiều kim đồng hồ, tâm ở gốc, trục y hướng lên ---------- */
  const cung = (n, a0, a1, rx, ry, cx = 0, cy = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / (n - 1); return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  const PI = Math.PI;
  function dinh(k, w, h = w, bo = .14) {
    if (k === 'tron') return cung(41, 0, PI * 2, w / 2, h / 2).slice(0, 40);
    if (k === 'nguyet') return cung(25, 0, PI, w / 2, h).map(([x, y]) => [x, y - h / 2]);
    if (k === 'tamgiac') return [[-w / 2, -h / 2], [w / 2, -h / 2], [0, h / 2]];
    if (k === 'lucgiac') return Array.from({ length: 6 }, (_, i) => { const a = PI / 2 + i * PI / 3; return [w / 2 * Math.cos(a), h / 2 * Math.sin(a)]; });
    if (k === 'sao') { const R = Math.min(w, h) / 2; return Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + i * PI / 5, r = i % 2 ? R * .5 : R; return [r * Math.cos(a), r * Math.sin(a)]; }); }
    const r = Math.min(w, h) * bo, a = w / 2 - r, b = h / 2 - r; return [[a, b, 0], [-a, b, 1], [-a, -b, 2], [a, -b, 3]].flatMap(([x, y, q]) => cung(5, q * PI / 2, (q + 1) * PI / 2, r, r, x, y));
  }
  const xoay = (ds, r) => { const c = Math.cos(r), s = Math.sin(r); return ds.map(([x, y]) => [x * c - y * s, x * s + y * c]); };
  /** Thu (d > 0) hoặc nới (d < 0) đường viền đều một khoảng d. */
  function co(ds, d) { const n = ds.length; return ds.map((p, i) => { const a = ds[(i + n - 1) % n], b = ds[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u) || 1, lv = Math.hypot(...v) || 1, n1 = [-u[1] / lu, u[0] / lu], n2 = [-v[1] / lv, v[0] / lv]; const k = Math.max(.3, 1 + n1[0] * n2[0] + n1[1] * n2[1]); return [p[0] + (n1[0] + n2[0]) * d / k, p[1] + (n1[1] + n2[1]) * d / k]; }); }
  const shape = ds => new T.Shape(ds.map(p => new T.Vector2(...p)));
  /** Khối dày `day` từ hình phẳng, mặt sau ở z = 0, cạnh vát. */
  function day(ds, d, v = .035) { v = Math.min(v, d / 3); return new T.ExtrudeGeometry(shape(ds), { depth: d - v, bevelEnabled: true, bevelSize: v, bevelThickness: v, bevelOffset: -v, bevelSegments: 2 }).translate(0, 0, 0); }
  /** Vành viền dày `r` quanh hình. */
  function vanh(ds, r = .05, d = .05) { const s = shape(ds); s.holes.push(new T.Path(co(ds, r).map(p => new T.Vector2(...p)))); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); }
  const phang = ds => new T.ShapeGeometry(shape(ds));
  /** Gộp [[geometry, màu, [x,y,z]?], ...] thành một mesh màu đỉnh; các geometry vào bị huỷ. */
  function gop(ds, vl) {
    const P = [], N = [], C = [], c = new T.Color();
    for (const [g0, mau, o] of ds) { const g = g0.index ? g0.toNonIndexed() : g0; if (o) g.translate(...o); const p = g.attributes.position.array, n = g.attributes.normal.array; c.set(mau); for (let i = 0; i < p.length; i++) { P.push(p[i]); N.push(n[i]); } for (let i = 0; i < p.length; i += 3) C.push(c.r, c.g, c.b); g0.dispose(); if (g !== g0) g.dispose(); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    const m = new T.Mesh(g, (vl || Khoi.VL.thuong).clone()); m.castShadow = m.receiveShadow = true; m.userData.rieng = true; return m;
  }
  const dam = (m, k) => { const c = new T.Color(m); return '#' + (k < 0 ? c.lerp(new T.Color('#000000'), -k) : c.lerp(new T.Color('#ffffff'), k)).getHexString(); };

  /** Vẽ lại cảnh bằng một bộ vẽ riêng cỡ w x h rồi tải xuống thành PNG. may = máy quay. */
  function chupAnh(g, may, w = 1200, h = 800) {
    const cv = document.createElement('canvas'), R = new T.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(w, h, false);
    may.aspect = w / h; may.updateProjectionMatrix(); may.updateMatrixWorld(); R.render(g.canh, may); const u = cv.toDataURL('image/png'); R.dispose(); R.forceContextLoss(); return u;
  }
  function taiVe(u, ten) { const a = document.createElement('a'); a.href = u; a.download = ten + '.png'; document.body.append(a); a.click(); a.remove(); }
  window.Chung = { doc, vuaKhung, khiDoiCo, chieu, keo, dinh, xoay, co, day, vanh, phang, gop, dam, chupAnh, taiVe, V3 };
})();
