/* khoi.js - dựng hình khối 3D bằng code: ghép nhiều khối nhỏ thành một mesh, màu nằm trong đỉnh.
 * 1 đơn vị = 1 mét, trục y hướng lên, mặt trước quay về +z, đáy vật thể ở y = 0.
 *
 * Khối: [hình, màu, [x,y,z] tâm, [rộng,cao,sâu], [rx,ry,rz]?]
 *   hình: hop (hộp vát cạnh) | tru (trụ) | non | chop (chóp 4 cạnh) | cau | ban (nửa cầu) | cau8 (cầu khối thô) | nem (nêm mái nhà, đỉnh dọc trục z) | vong (vòng, size = [đường kính, dày, đường kính])
 *   màu có dấu ! ở cuối thì tự sáng: '#ffe000!'
 */
(function () {
  'use strict';
  const T = THREE;
  const kho = new Map(), VL = {};
  VL.thuong = new T.MeshLambertMaterial({ vertexColors: true });
  VL.sang = new T.MeshBasicMaterial({ vertexColors: true });

  function hopVat() {}                       // giữ chỗ cho kiểu 'hop': dựng riêng vì cạnh vát tính theo mét
  const G0 = {
    tru: () => new T.CylinderGeometry(.5, .5, 1, 16), non: () => new T.ConeGeometry(.5, 1, 14),
    chop: () => new T.ConeGeometry(Math.SQRT1_2, 1, 4).rotateY(Math.PI / 4), cau: () => new T.SphereGeometry(.5, 16, 12),
    ban: () => new T.SphereGeometry(.5, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 2, 1).translate(0, -.5, 0),
    cau8: () => new T.IcosahedronGeometry(.5, 1), hop: hopVat,
    vong: () => new T.TorusGeometry(.4, .1, 8, 24).rotateX(Math.PI / 2).scale(1, 5, 1),
    nem: () => { const g = new T.BufferGeometry(); const a = [-.5, -.5, .5], b = [.5, -.5, .5], c = [0, .5, .5], d = [-.5, -.5, -.5], e = [.5, -.5, -.5], f = [0, .5, -.5];
      g.setAttribute('position', new T.Float32BufferAttribute([a, b, c, e, d, f, a, c, f, a, f, d, b, e, f, b, f, c, d, e, b, d, b, a].flat(), 3)); g.computeVertexNormals(); return g; }
  };
  const phang = { cau8: 1, chop: 1 };
  function hop(w, h, d) {                    // hộp vát cạnh 45 độ, 44 tam giác
    const s = [w / 2, h / 2, d / 2], k = Math.min(.035, Math.min(w, h, d) * .18), p = [];
    const P = (tr, sg) => [0, 1, 2].map(i => sg[i] * (i === tr ? s[i] : s[i] - k));
    const tri = (a, b, c) => { const n = [0, 1, 2].map(i => { const j = (i + 1) % 3, l = (i + 2) % 3; return (b[j] - a[j]) * (c[l] - a[l]) - (b[l] - a[l]) * (c[j] - a[j]); });
      const o = n[0] * (a[0] + b[0] + c[0]) + n[1] * (a[1] + b[1] + c[1]) + n[2] * (a[2] + b[2] + c[2]); p.push(...a, ...(o < 0 ? [...c, ...b] : [...b, ...c])); };
    const quad = (a, b, c, e) => { tri(a, b, c); tri(a, c, e); };
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3, l = (i + 2) % 3, S = (a, b, c) => { const r = []; r[i] = a; r[j] = b; r[l] = c; return r; };
      for (const a of [-1, 1]) {
        quad(P(i, S(a, -1, -1)), P(i, S(a, 1, -1)), P(i, S(a, 1, 1)), P(i, S(a, -1, 1)));
        for (const b of [-1, 1]) quad(P(i, S(a, b, -1)), P(i, S(a, b, 1)), P(j, S(a, b, 1)), P(j, S(a, b, -1)));
      }
    }
    for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) tri(P(0, [a, b, c]), P(1, [a, b, c]), P(2, [a, b, c]));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
  }
  function ghep(ds) {
    const pos = [], nor = [], col = [], m = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color();
    for (const [hinh, mau, o, kt, xoay] of ds) {
      if (!G0[hinh]) throw new Error('Không có hình ' + hinh);
      let g = hinh === 'hop' ? hop(...kt) : G0[hinh](); if (g.index) g = g.toNonIndexed();
      q.setFromEuler(new T.Euler(...(xoay || [0, 0, 0])));
      if (phang[hinh]) { g.scale(...kt); g.computeVertexNormals(); m.compose(new T.Vector3(...o), q, new T.Vector3(1, 1, 1)); }
      else m.compose(new T.Vector3(...o), q, hinh === 'hop' ? new T.Vector3(1, 1, 1) : new T.Vector3(...kt));
      g.applyMatrix4(m); c.set(mau.replace('!', ''));
      const a = g.attributes.position.array, b = g.attributes.normal.array;
      if (hinh !== 'hop' && kt[0] * kt[1] * kt[2] < 0) for (const r of [a, b]) for (let i = 0; i < r.length; i += 9) for (let j = 0; j < 3; j++) { const t = r[i + 3 + j]; r[i + 3 + j] = r[i + 6 + j]; r[i + 6 + j] = t; } // lật ngược thì đảo chiều tam giác
      for (let i = 0; i < a.length; i++) { pos.push(a[i]); nor.push(b[i]); }
      for (let i = 0; i < a.length; i += 3) col.push(c.r, c.g, c.b);
      g.dispose();
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.computeBoundingSphere(); return g;
  }
  /** Ghép danh sách khối thành một Group (tối đa 2 mesh: thường + tự sáng). Hình được nhớ lại, gọi nhiều lần không tốn. */
  function khoi(ds, vt) {
    const k = JSON.stringify(ds); let g = kho.get(k);
    if (!g) { const sg = ds.filter(p => p[1].endsWith('!')), th = ds.filter(p => !p[1].endsWith('!')); kho.set(k, g = [th.length && ghep(th), sg.length && ghep(sg)]); }
    const r = new T.Group();
    if (g[0]) { const m = new T.Mesh(g[0], VL.thuong); m.castShadow = m.receiveShadow = true; r.add(m); }
    if (g[1]) { const m = new T.Mesh(g[1], VL.sang); m.castShadow = true; r.add(m); }
    if (vt) r.position.set(...vt);
    return r;
  }
  /** Nhiều bản giống nhau (cây, cỏ, vạch đường...) trong một lần vẽ. vt = [[x,y,z, xoayY?, tỉLệ?], ...] */
  function rai(ds, vt) {
    const mau = khoi(ds), r = new T.Group(), m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
    mau.children.forEach(c => { const i = new T.InstancedMesh(c.geometry, c.material, vt.length); i.castShadow = i.receiveShadow = true;
      vt.forEach(([x, y, z, r = 0, s = 1], j) => i.setMatrixAt(j, m.compose(new T.Vector3(x, y, z), q.setFromAxisAngle(up, r), new T.Vector3(s, s, s)))); i.computeBoundingSphere(); r.add(i); });
    return r;
  }
  /** Tấm chữ: mặt phẳng có chữ, cao h mét. o: {mau, nen, vien, bo, dam, le, haiMat} */
  function chu(s, h = .5, o = {}) {
    const f = 96, le = o.le ?? (o.nen ? .32 : .06), dong = String(s).split('\n'), cv = document.createElement('canvas'), x = cv.getContext('2d');
    const font = `${o.dam === false ? 600 : 700} ${f}px "Baloo 2", Lexend, sans-serif`; x.font = font;
    const w = Math.ceil(Math.max(...dong.map(d => x.measureText(d).width)) + f * le * 2), lh = f * 1.12, H = Math.ceil(lh * dong.length + f * le);
    cv.width = Math.max(w, o.vuong ? H : 0); cv.height = H; const W = cv.width;
    if (o.nen) { x.fillStyle = o.nen; const v = o.vien ? 8 : 0; x.beginPath(); x.roundRect(v, v, W - v * 2, H - v * 2, o.bo ?? 26); x.fill(); if (v) { x.lineWidth = v * 1.6; x.strokeStyle = o.vien; x.stroke(); } }
    x.font = font; x.fillStyle = o.mau || '#241d4f'; x.textAlign = 'center'; x.textBaseline = 'middle';
    dong.forEach((d, i) => { const y = H / 2 + (i - (dong.length - 1) / 2) * lh + f * .06; if (o.bong) { x.lineWidth = 14; x.lineJoin = 'round'; x.strokeStyle = o.bong; x.strokeText(d, W / 2, y); } x.fillText(d, W / 2, y); });
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    const cao = h * dong.length * (1 + (H / (lh * dong.length) - 1));
    const m = new T.Mesh(new T.PlaneGeometry(cao * W / H, cao), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .04, side: o.haiMat ? T.DoubleSide : T.FrontSide }));
    m.userData.rong = cao * W / H; m.userData.cao = cao; m.userData.rieng = true; return m;
  }
  /** Chữ luôn quay mặt về máy quay. */
  function bien(s, h = .5, o = {}) {
    const m = chu(s, h, o), sp = new T.Sprite(new T.SpriteMaterial({ map: m.material.map, transparent: true, depthTest: o.sau !== false }));
    sp.scale.set(m.userData.rong, m.userData.cao, 1); sp.userData = { rong: m.userData.rong, cao: m.userData.cao, rieng: true }; m.geometry.dispose(); return sp;
  }
  /** Tấm hình từ chuỗi <svg> (có viewBox). */
  function anh(svg, w, h) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace;
    const i = new Image(); i.onload = () => { cv.getContext('2d').drawImage(i, 0, 0, cv.width, cv.height); t.needsUpdate = true; };
    let s = /xmlns=/.test(svg) ? svg : svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'); s = s.replace('<svg', `<svg width="${cv.width}" height="${cv.height}"`);
    i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true })); m.userData.rieng = true; return m;
  }
  /** Đổi màu cả vật (nhân với màu gốc). null = trả lại màu gốc. */
  function nhuom(o, mau, mo = 1) {
    o.traverse(c => { if (!c.isMesh) return; c.userData.vl0 = c.userData.vl0 || c.material;
      if (!mau && mo === 1) { c.material = c.userData.vl0; return; }
      const m = c.userData.vl0.clone(); if (mau) m.color.set(mau); if (mo < 1) { m.transparent = true; m.opacity = mo; m.depthWrite = false; } c.material = m; });
    return o;
  }
  /** Bóng mờ một màu của vật thể (ô trống cần lắp vào). */
  function bong(o, mau = '#5b6b9a', mo = .35) {
    const m = new T.MeshLambertMaterial({ color: mau, transparent: true, opacity: mo, depthWrite: false });
    o.traverse(c => { if (c.isMesh) { c.material = m; c.castShadow = false; } }); return o;
  }
  function boHan(o) { o.removeFromParent(); o.traverse(c => { if (c.userData.rieng) { c.geometry && !c.isSprite && c.geometry.dispose(); c.material.map && c.material.map.dispose(); c.material.dispose(); } }); }

  /* ---------- thư viện vật thể ---------- */
  const ds = new Map();
  window.Khoi = { khoi, rai, chu, bien, anh, nhuom, bong, boHan, VL,
    /** Khai báo vật thể. dung(o) trả về Group. o = tuỳ chọn (màu...). */
    them(id, ten, nhom, dung) { ds.set(id, { id, ten, nhom, dung }); },
    /** Tạo vật thể: Khoi.tao('chuot') hoặc Khoi.tao('robot', {mau:'#e33'}) */
    tao(id, o = {}) { const v = ds.get(id); if (!v) throw new Error('Thư viện không có vật thể ' + id); const g = v.dung(o); g.name = id; g.userData.ten = v.ten; return g; },
    ds: () => [...ds.values()], co: id => ds.has(id),
    /** Đo kích thước và đưa vật về vừa khung kt mét (theo cạnh lớn nhất), đáy ở y=0, tâm x z ở 0. Trả về Group bọc ngoài. */
    vua(o, kt) { const b = new T.Box3().setFromObject(o), s = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), k = kt / Math.max(s.x, s.y, s.z), w = new T.Group();
      o.position.sub(new T.Vector3(c.x, b.min.y, c.z)); const t = new T.Group(); t.add(o); t.scale.setScalar(k); w.add(t); w.userData.kt = s.multiplyScalar(k); return w; }
  };
})();
