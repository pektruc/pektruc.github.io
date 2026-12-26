/* khung.js - khung chung cho game 3D v2: cảnh, máy quay, chạm/kéo, giao diện, âm thanh, giọng đọc, lưu điểm. Hướng dẫn: _private/v2/HUONG-DAN.md */
(function () {
  'use strict';
  const T = THREE, THU = /[?&]thu\b/.test(location.search);      // ?thu: không tự chạy, script kiểm thử gọi Thu.chay(giây)
  const $ = (s, g = document) => g.querySelector(s);
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
  const xoaDau = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; };
  const D = { ngau: (a, b) => a + Math.random() * (b - a), nguyen: (a, b) => a + Math.floor(Math.random() * (b - a + 1)), chon: a => a[Math.random() * a.length | 0],
    xao: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; },
    kep: (v, a, b) => Math.max(a, Math.min(b, v)), pha: (a, b, t) => a + (b - a) * t };
  const IC = {
    loa: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    tat: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9z" fill="currentColor"/><path d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    ve: '<svg viewBox="0 0 24 24"><path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    tim: c => `<svg viewBox="0 0 24 24"><path d="M12 21s-8.5-5.4-8.5-11.4A4.7 4.7 0 0 1 12 6.8a4.7 4.7 0 0 1 8.5 2.8C20.5 15.6 12 21 12 21z" fill="${c ? '#e8354a' : 'none'}" stroke="${c ? '#a81a2e' : '#8d87b5'}" stroke-width="1.600"/></svg>`,
    sao: c => `<svg viewBox="0 0 24 24"><path d="M12 2l3 6.500 7 .8-5.200 4.800 1.500 7L12 17.600 5.700 21.100l1.500-7L2 9.300l7-.8z" fill="${c ? '#ffc21a' : '#e3e0f2'}" stroke="${c ? '#c98a00' : '#bdb8da'}"/></svg>`
  };

  /* ---------- âm thanh + giọng đọc ---------- */
  let tieng = true, AC = null; try { tieng = localStorage.getItem('v2.tieng') !== '0'; } catch (e) {}
  function not(f, d = .15, kieu = 'sine', to = .16, tre = 0, f2) {
    if (!tieng || THU) return;
    try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + tre; o.type = kieu; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
      g.gain.setValueAtTime(to, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02); } catch (e) {}
  }
  const KEU = { dung() { not(784, .15); not(1047, .3, 'sine', .16, .12); }, sai() { not(230, .3, 'square', .06, 0, 150); }, cham() { not(520, .07, 'triangle', .1); }, nhat() { not(900, .1, 'triangle', .09, 0, 1500); },
    gan() { not(420, .06, 'square', .06); not(640, .12, 'triangle', .14, .05); }, nhay() { not(320, .16, 'square', .05, 0, 760); }, truot() { not(700, .18, 'sawtooth', .04, 0, 180); }, no() { not(160, .4, 'sawtooth', .12, 0, 45); },
    ban() { not(1100, .16, 'square', .05, 0, 260); }, thang() { [523, 659, 784, 1047].forEach((f, i) => not(f, .3, 'triangle', .16, i * .13)); }, thua() { [392, 330, 262].forEach((f, i) => not(f, .3, 'triangle', .13, i * .17)); } };
  const giong = l => window.speechSynthesis ? speechSynthesis.getVoices().find(v => v.lang.toLowerCase().replace('_', '-').startsWith(l.slice(0, 2))) : null;
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { const m = $('#kMan'); if (m && m.classList.contains('dau') && !$('#kNghe') && window.__veDau) window.__veDau(); };
  let hetDoc = null;
  /** Đọc to; Promise xong khi đọc hết (không có giọng thì chờ theo độ dài câu). */
  function noi(s, o = {}) {
    s = xoaDau(s).replace(/\s*\u2192\s*/g, ', '); const l = o.tieng || 'vi-VN', cho = Math.min(6000, 500 + s.length * 55);
    if (THU) return Promise.resolve(); if (hetDoc) hetDoc();
    if (!tieng || !window.speechSynthesis) return new Promise(r => setTimeout(r, Math.min(cho, 900)));
    speechSynthesis.cancel(); const v = giong(l); if (!v) return new Promise(r => setTimeout(r, Math.min(cho, 1600)));
    return new Promise(r => { const u = new SpeechSynthesisUtterance(s); u.lang = l; u.voice = v; u.rate = o.nhanh || .95; const xong = () => { if (hetDoc === xong) hetDoc = null; r(); }; hetDoc = xong; u.onend = u.onerror = xong; setTimeout(xong, cho * 2 + 2500); speechSynthesis.speak(u); });
  }
  const im = () => { if (window.speechSynthesis) speechSynthesis.cancel(); };

  function game(cf) {
    const q = new URLSearchParams(location.search), lops = cf.lop, lopQ = +q.get('lop');
    const g = { cf, D, dangChoi: false, t: 0, lop: lops.includes(lopQ) ? lopQ : (cf.macDinh || lops[0]), cheDo: cf.cheDo ? cf.cheDo[0].id : null, keu: KEU, not, noi, im };
    const khoa = () => cf.slug + (lops.length > 1 ? '@' + g.lop : '') ;
    document.title = cf.ten; document.body.innerHTML = '';
    const V = el('canvas', 'canh'), ui = el('div', 'ui'); document.body.append(V, ui);
    ui.innerHTML = `<div class="tren"><a class="tron" id="kVe" aria-label="Về trang chủ">${IC.ve}</a><div class="hud" id="kHud"></div><button class="tron" id="kLoa" aria-label="Bật tắt tiếng"></button></div><div class="bao" id="kBao" aria-live="polite"></div><div class="man" id="kMan"></div>`;
    const veNha = () => Luu.GOC + 'index.html#lop-' + g.lop; $('#kVe').href = veNha();
    $('#kVe').onclick = e => { if (g.dangChoi && cf.capNhat && !cf.khongHoi) { e.preventDefault(); hoiThoat(); } };
    const veLoa = () => { $('#kLoa').innerHTML = tieng ? IC.loa : IC.tat; }; veLoa();
    $('#kLoa').onclick = () => { tieng = !tieng; try { localStorage.setItem('v2.tieng', tieng ? '1' : '0'); } catch (e) {} if (!tieng) im(); veLoa(); };

    /* ---------- cảnh ---------- */
    let R;
    try { R = new T.WebGLRenderer({ canvas: V, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: THU }); }
    catch (e) { V.remove(); document.body.classList.add('khong3d'); $('#kMan').innerHTML = `<div class="the"><h1>${cf.ten}</h1><p>Máy này chưa chạy được hình 3D. Em chơi bản 2D nhé.</p>${cf.ban2d ? `<a class="nut" href="${Luu.v1(cf.ban2d)}">Chơi bản 2D</a>` : ''}<a class="phu" href="${veNha()}">Về trang chủ</a></div>`; return; }
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    const S = g.canh = new T.Scene(), C = g.may = new T.PerspectiveCamera(45, 1, .1, 400), c0 = Object.assign({ troi: ['#6fc3ff', '#dff3ff'], suong: [40, 130] }, cf.canh);
    const troi = m => { const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const x = cv.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 256); m.forEach((c, i) => gr.addColorStop(i / (m.length - 1), c)); x.fillStyle = gr; x.fillRect(0, 0, 4, 256);
      const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; if (S.background) S.background.dispose(); S.background = t; S.fog = c0.suong ? new T.Fog(m[m.length - 1], ...c0.suong) : null; };
    g.troi = troi; troi(c0.troi);
    const nen = g.nen = new T.HemisphereLight('#ffffff', c0.duoi || '#b8b2d8', c0.sangNen ?? 1.9), nang = g.nang = new T.DirectionalLight(c0.mauNang || '#fff4dc', c0.nang ?? 2.1);
    nang.castShadow = true; nang.shadow.mapSize.set(1024, 1024); nang.shadow.bias = -.0006; nang.shadow.normalBias = .03; S.add(nen, nang, nang.target);
    /** Vùng có bóng đổ: tâm và bán kính. */
    g.vungBong = (x, z, r) => { nang.target.position.set(x, 0, z); nang.position.set(x + r * .7, r * 1.7, z + r * 1.1); const c = nang.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = .1; c.far = r * 5; c.updateProjectionMatrix(); };
    g.vungBong(0, 0, 9);
    const goc = g.goc = new T.Group(); S.add(goc);                // mọi vật của ván chơi để trong đây, bắt đầu ván mới thì dọn

    let W = 1, H = 1, che = { phai: 0, duoi: 0 }, kh = { tu: [0, 5, 10], nhin: [0, 1, 0], rong: 8, cao: 0 };
    const tu = new T.Vector3(), nhin = new T.Vector3(), dTu = new T.Vector3(), dNhin = new T.Vector3(); let mem = 0;
    function tinhKhung() {                                        // lùi máy quay cho đủ rộng (điện thoại dọc) và chừa chỗ cho bảng câu hỏi
      const w = W * (1 - Math.abs(che.phai)), h = H * (1 - che.duoi), n = new T.Vector3(...kh.nhin), t = new T.Vector3(...kh.tu), d = t.distanceTo(n), tg = Math.tan(C.fov * Math.PI / 360);
      const can = Math.max(kh.rong / 2 / (tg * (w / H)), (kh.cao || 0) / 2 / (tg * (h / H)), d); dNhin.copy(n); dTu.copy(t).sub(n).setLength(can).add(n);
    }
    /** Đặt khung hình: {tu:[x,y,z], nhin:[x,y,z], rong: số mét ít nhất phải thấy theo chiều ngang tại điểm nhìn, cao: theo chiều dọc, muot: giây}. Màn hẹp thì máy quay tự lùi ra. */
    g.khung = (o) => { kh = Object.assign({ rong: 0, cao: 0 }, o); tinhKhung(); if (!o.muot || THU) { tu.copy(dTu); nhin.copy(dNhin); mem = 0; } else mem = o.muot; datMay(); };
    let cx = 0, cy = 0, rung = 0;
    function datMay() { C.position.copy(tu); if (rung > 0) C.position.add(new T.Vector3(D.ngau(-1, 1), D.ngau(-1, 1), 0).multiplyScalar(rung * .12)); C.lookAt(nhin); C.setViewOffset(W, H, W * cx / 2, H * cy / 2, W, H); C.updateMatrixWorld(); }
    g.rung = (s = 1) => { rung = s; };
    let dpr = Math.min(devicePixelRatio || 1, 2);
    function coLai() { W = innerWidth; H = innerHeight; C.aspect = W / H; R.setPixelRatio(dpr); R.setSize(W, H, false); tinhKhung(); tu.copy(dTu); nhin.copy(dNhin); datMay(); }
    addEventListener('resize', () => { chinhBang(); coLai(); });
    function chua(p, d) { che = { phai: p, duoi: d }; tinhKhung(); if (THU) { cx = p; cy = d; tu.copy(dTu); nhin.copy(dNhin); datMay(); } else mem = mem || .5; }

    /* ---------- chuyển động nhỏ ---------- */
    let tw = [];
    const EZ = { vao: t => t * t, ra: t => 1 - (1 - t) * (1 - t), deu: t => t, nay: t => { const s = 1.7; return 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); }, mem: t => t * t * (3 - 2 * t) };
    /** Chạy f(0..1) trong s giây. Promise xong khi hết. */
    g.chay = (s, f, kieu = 'mem', tre = 0) => new Promise(r => { tw.push({ t: -tre, s, f, e: EZ[kieu], r }); });
    g.cho = s => g.chay(s, () => {});
    /** Đưa vật tới vị trí mới, có thể vồng lên. */
    g.den = (o, p, s = .4, k = {}) => { const a = o.position.clone(), b = new T.Vector3(...(p.isVector3 ? p.toArray() : p)); return g.chay(s, t => { o.position.lerpVectors(a, b, t); if (k.vong) o.position.y += Math.sin(t * Math.PI) * k.vong; }, k.kieu); };
    g.phong = (o, a, b, s = .3, kieu = 'nay') => g.chay(s, t => o.scale.setScalar(Math.max(.001, D.pha(a, b, t))), kieu);
    g.lac = o => { const x = o.position.x; return g.chay(.4, t => { o.position.x = x + Math.sin(t * Math.PI * 6) * .12 * (1 - t); }, 'deu'); };

    /* ---------- hạt: tung giấy màu, bụi, tia ---------- */
    const NH = 260, hm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), NH), hs = []; hm.frustumCulled = false; hm.count = 0; S.add(hm); const hM = new T.Object3D(), hC = new T.Color();
    /** Nổ hạt tại vị trí. o: {n, mau:[...], manh, to, roi} */
    g.hat = (p, o = {}) => { const m = o.mau || ['#ff5a6e', '#ffc21a', '#36c26e', '#3f8cff', '#a45cff'], v = o.manh || 4, a = p.isVector3 ? p : new T.Vector3(...p);
      for (let i = 0; i < (o.n || 16) && hs.length < NH; i++) hs.push({ p: a.clone(), v: new T.Vector3(D.ngau(-1, 1), D.ngau(.3, 1.6), D.ngau(-1, 1)).multiplyScalar(v), r: D.ngau(0, 6), s: (o.to || .13) * D.ngau(.6, 1.3), l: D.ngau(.6, 1.2), g: o.roi ?? 9, c: D.chon(m) }); };
    function chayHat(dt) { let n = 0; for (let i = hs.length; i--;) { const h = hs[i]; h.l -= dt; if (h.l <= 0) { hs.splice(i, 1); continue; } h.v.y -= h.g * dt; h.p.addScaledVector(h.v, dt); h.r += dt * 7; }
      for (const h of hs) { hM.position.copy(h.p); hM.rotation.set(h.r, h.r * .7, 0); hM.scale.setScalar(h.s * Math.min(1, h.l * 3)); hM.updateMatrix(); hm.setMatrixAt(n, hM.matrix); hm.setColorAt(n++, hC.set(h.c)); } hm.count = n; hm.instanceMatrix.needsUpdate = true; if (hm.instanceColor) hm.instanceColor.needsUpdate = true; }
    /** Vị trí trên màn hình (px) của một điểm 3D hoặc vật thể. */
    g.manHinh = (p, cao = 0) => { const v = p.isObject3D ? p.getWorldPosition(new T.Vector3()) : p.isVector3 ? p.clone() : new T.Vector3(...p); v.y += cao; v.project(C); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
    /** Chữ bay lên tại vật thể: '+10' */
    g.bay = (s, p, mau) => { const [x, y] = g.manHinh(p, 1), e = el('div', 'bay', s); e.style.cssText = `left:${x}px;top:${y}px;${mau ? 'color:' + mau : ''}`; ui.append(e); setTimeout(() => e.remove(), 1000); };

    /* ---------- chạm và kéo ---------- */
    let bam = [], cam = null, re = null; const tia = new T.Raycaster(), ch = new T.Vector2();
    const bat = e => { ch.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); tia.setFromCamera(ch, C);
      const ok = bam.filter(b => !b.tat && b.o.parent && b.o.visible); let r = tia.intersectObjects(ok.map(b => b.o), true)[0], hit = null;
      if (r) { let o = r.object; while (o && !hit) { hit = ok.find(b => b.o === o); o = o.parent; } }
      if (!hit) {                                                  // ngón tay to hơn con trỏ: bắt vật gần nhất trong 34px
        let gan = 34; for (const b of ok) { const [x, y] = g.manHinh(new T.Box3().setFromObject(b.o).getCenter(new T.Vector3())), d = Math.hypot(x - e.clientX, y - e.clientY); if (d < gan) { gan = d; hit = b; } } }
      return hit; };
    /** Bấm được: g.cham(vật, fn). Trả về nút điều khiển {tat, bo()} */
    g.cham = (o, f) => { const b = { o, f, bo() { bam = bam.filter(x => x !== b); } }; bam.push(b); return b; };
    /** Kéo được. k: {mat:'san' (trượt ngang theo mặt sàn) | 'dung' (mặt phẳng đứng z cố định), nang: nhấc lên khi kéo, khiNhac(o), khiKeo(o), khiTha(o)}; tự nhả về chỗ cũ bằng o.userData.ve() */
    g.keo = (o, k = {}) => { const b = { o, k: Object.assign({ mat: 'dung', nang: .3 }, k), bo() { bam = bam.filter(x => x !== b); } }; o.userData.cho = o.position.clone(); o.userData.ve = () => g.den(o, o.userData.cho, .3); bam.push(b); return b; };
    const mp = new T.Plane(), diem = new T.Vector3(), lech = new T.Vector3();
    const chieu = e => { ch.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); tia.setFromCamera(ch, C); return tia.ray.intersectPlane(mp, diem); };
    V.addEventListener('pointerdown', e => {
      if (cam) return; const b = bat(e); if (cf.nhan) cf.nhan(g, 'xuong', e, tia); if (!b) return;
      if (b.f) { if (g.dangChoi || b.luon) b.f(b.o, e); return; }
      cam = b; try { V.setPointerCapture(e.pointerId); } catch (x) {} const w = b.o.getWorldPosition(new T.Vector3());
      if (b.k.mat === 'san') mp.setFromNormalAndCoplanarPoint(new T.Vector3(0, 1, 0), w.clone().setY(w.y + b.k.nang)); else mp.setFromNormalAndCoplanarPoint(new T.Vector3(0, 0, 1), w.clone().setZ(w.z + b.k.nang));
      lech.set(0, 0, 0); if (chieu(e)) { lech.copy(w).sub(diem); b.k.mat === 'san' ? lech.y = 0 : lech.z = 0; } keoToi(e); KEU.cham(); b.k.khiNhac && b.k.khiNhac(b.o); });
    function keoToi(e) { if (!chieu(e)) return; const p = diem.clone().add(lech); if (cam.o.parent) cam.o.parent.worldToLocal(p); cam.o.position.copy(p); cam.k.khiKeo && cam.k.khiKeo(cam.o); }
    addEventListener('pointermove', e => { if (cam) return keoToi(e); if (cf.nhan) cf.nhan(g, 'di', e, tia); if (e.pointerType === 'mouse' && e.target === V) { const b = bat(e); V.style.cursor = b ? (b.f ? 'pointer' : 'grab') : ''; if (b !== re) { re = b; } } });
    const tha = e => { if (cf.nhan) cf.nhan(g, 'len', e, tia); if (!cam) return; const b = cam; cam = null; b.k.khiTha && b.k.khiTha(b.o); };
    addEventListener('pointerup', tha); addEventListener('pointercancel', tha);

    /* phím và vuốt: trai phai len xuong cach */
    const MP = { ArrowLeft: 'trai', a: 'trai', A: 'trai', ArrowRight: 'phai', d: 'phai', D: 'phai', ArrowUp: 'len', w: 'len', W: 'len', ArrowDown: 'xuong', s: 'xuong', S: 'xuong', ' ': 'cach' };
    g.giu = {}; let vx = 0, vy = 0, vuot = 0;
    addEventListener('keydown', e => { if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return; const k = cf.goChu ? null : MP[e.key];
      if (bangMo) { const i = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : 'abcd'.indexOf(e.key.toLowerCase()); if (e.key && i >= 0) { const b = $('#kBang').querySelectorAll('.da')[i]; if (b && !b.disabled) b.click(); return; } return; }
      if (!g.dangChoi || $('#kMan').classList.contains('mo')) return; if (k) { if (e.target.closest && e.target.closest('button,a') && k === 'cach') return; e.preventDefault(); g.giu[k] = true; if (!e.repeat && cf.phim) cf.phim(g, k); } });
    addEventListener('keyup', e => { const k = MP[e.key]; if (k) g.giu[k] = false; }); addEventListener('blur', () => { g.giu = {}; });
    V.addEventListener('pointerdown', e => { vx = e.clientX; vy = e.clientY; vuot = 1; });
    V.addEventListener('pointermove', e => { if (!vuot || cam || !cf.vuot || !g.dangChoi) return; const dx = e.clientX - vx, dy = e.clientY - vy; if (Math.hypot(dx, dy) < 30) return; vuot = 0; cf.phim(g, Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'phai' : 'trai') : (dy > 0 ? 'xuong' : 'len')); });
    V.addEventListener('pointerup', () => { if (vuot && cf.vuot === 'cham' && !cam && g.dangChoi) cf.phim(g, 'len'); vuot = 0; });

    /* ---------- giao diện ---------- */
    let hud = {};
    /** Cập nhật thanh trên: {diem, tim:[còn,tổng], gio: giây, buoc:[i,n], muc:{nhãn: giá trị}} ; khoá nào null thì ẩn */
    g.hud = o => { Object.assign(hud, o); const h = []; if (hud.buoc) h.push(`<span class="vien"><i class="thanh"><b style="width:${hud.buoc[0] / hud.buoc[1] * 100}%"></b></i>${hud.buoc[0]}/${hud.buoc[1]}</span>`);
      if (hud.diem != null) h.push(`<span class="vien"><small>Điểm</small>${hud.diem}</span>`); for (const k in hud.muc || {}) if (hud.muc[k] != null) h.push(`<span class="vien"><small>${k}</small>${hud.muc[k]}</span>`);
      if (hud.gio != null) h.push(`<span class="vien${hud.gio <= 10 ? ' gap' : ''}"><small>Giây</small>${Math.ceil(hud.gio)}</span>`); if (hud.tim) h.push(`<span class="vien timm">${Array.from({ length: Math.max(hud.tim[1], hud.tim[0]) }, (_, i) => IC.tim(i < hud.tim[0])).join('')}</span>`);
      const s = h.join(''); if (s !== g._h) { g._h = s; $('#kHud').innerHTML = s; $('#kBao').style.top = $('#kHud').getBoundingClientRect().bottom + 10 + 'px'; } };
    let hb = 0;
    /** Dòng yêu cầu/thông báo giữa phía trên. giay = 0: để nguyên tới khi gọi lại; g.bao('') để ẩn. */
    g.bao = (s, giay = 0, loai = '') => { clearTimeout(hb); const b = $('#kBao'); b.className = 'bao ' + loai + (s ? ' mo' : ''); if (s) b.innerHTML = s; if (giay) hb = setTimeout(() => { b.className = 'bao'; }, giay * 1000); };
    /** Nút phụ trong lúc chơi (góc dưới): trả về phần tử button. */
    g.nut = (s, f, cho = 'giua') => { let v = $('.nutdai.' + cho, ui); if (!v) { v = el('div', 'nutdai ' + cho); ui.append(v); } const b = el('button', 'nut nho', s); b.onclick = () => f(b); v.append(b); return b; };
    const boNut = () => ui.querySelectorAll('.nutdai').forEach(e => e.remove());

    let bangMo = false;
    function chinhBang() { if (!bangMo) return; const doc = W < H || innerWidth < innerHeight; const b = $('#kBang'); b.classList.toggle('doc', doc); chua(doc ? 0 : Math.min(.5, b.offsetWidth / innerWidth), doc ? Math.min(.62, b.offsetHeight / innerHeight) : 0); }
    g.dongBang = () => { const b = $('#kBang'); if (b) b.remove(); bangMo = false; chua(0, 0); };
    /** Hỏi một câu. o: {phan, cau, hinh(html), dapAn:[chuỗi html] đáp án đầu tiên đúng (hoặc dung: chỉ số), giuThuTu, lan: số lần được chọn (1), goiY: câu nhắc khi sai lần 1, ghiNho, troGiup:[{ten, lam(b)}], tiep: chữ nút, doc:false, cot}
     *  Trả về {dung, lanChon}. Bảng đóng sau khi bấm nút tiếp. khiChon(kq) gọi ngay lúc biết kết quả, để cảnh 3D phản ứng. */
    g.hoi = o => new Promise(xong => {
      g.dongBang(); const dung = o.dung || 0, thu = o.giuThuTu ? o.dapAn.map((_, i) => i) : D.xao(o.dapAn.map((_, i) => i)); let lan = 0, het = false; bangMo = true;
      const dai = o.dapAn.some(s => xoaDau(s).length > 24), cot = o.cot || (dai && !/<svg/.test(o.dapAn[0]) ? 1 : 2);
      const b = el('div', 'bang'); b.id = 'kBang'; b.innerHTML = `${o.phan ? `<p class="phan">${o.phan}</p>` : ''}<div class="cau"><h2>${o.cau}</h2><button class="doclai" aria-label="Đọc lại">${IC.loa}</button></div>${o.hinh ? `<div class="hinh">${o.hinh}</div>` : ''}
        <div class="dai" style="--cot:${cot}">${thu.map((i, p) => `<button class="da${/<svg/.test(o.dapAn[i]) ? ' coHinh' : ''}" data-i="${i}"><b>${'ABCDEF'[p]}</b><span>${o.dapAn[i]}</span></button>`).join('')}</div>${o.troGiup ? '<div class="tro"></div>' : ''}<div class="ghinho" aria-live="polite"></div>`;
      ui.append(b); $('.doclai', b).onclick = () => noi(o.cau); const gn = $('.ghinho', b);
      (o.troGiup || []).forEach(t => { const n = el('button', 'nut nho', t.ten); n.disabled = !!t.tat; n.onclick = () => { if (!het) { n.disabled = true; t.lam({ bang: b, nut: [...b.querySelectorAll('.da')], dung, ghi: s => { gn.className = 'ghinho mo'; gn.innerHTML = s; chinhBang(); } }); chinhBang(); } }; $('.tro', b).append(n); });
      b.querySelectorAll('.da').forEach(n => { n.onclick = () => { if (het || n.disabled) return; lan++; const ok = +n.dataset.i === dung;
        if (!ok && lan < (o.lan || 1)) { n.classList.add('sai'); n.disabled = true; KEU.sai(); gn.className = 'ghinho mo'; gn.innerHTML = o.goiY || 'Chưa đúng, em chọn lại nhé.'; if (o.doc !== false) noi(gn.innerHTML); chinhBang(); o.khiSai && o.khiSai(lan); return; }
        het = true; b.querySelectorAll('.da').forEach(x => { x.disabled = true; if (+x.dataset.i === dung) x.classList.add('dung'); }); if (!ok) n.classList.add('sai'); KEU[ok ? 'dung' : 'sai']();
        const kq = { dung: ok, lanChon: lan }; gn.className = 'ghinho mo ' + (ok ? 'ok' : 'ko'); gn.innerHTML = `<b>${ok ? 'Đúng rồi!' : 'Chưa đúng.' + (/<svg/.test(o.dapAn[dung]) ? '' : ' Đáp án: ' + o.dapAn[dung])}</b> ${o.ghiNho || ''}`;
        if (o.doc !== false) noi((ok ? 'Đúng rồi! ' : 'Chưa đúng. ') + (o.ghiNho || '')); const tt = el('button', 'nut', (typeof o.tiep === 'function' ? o.tiep(kq) : o.tiep) || 'Câu tiếp theo'); tt.onclick = () => { im(); g.dongBang(); xong(kq); }; b.append(tt); chinhBang(); o.khiChon && o.khiChon(kq); if (!THU) tt.focus({ preventScroll: true }); tt.scrollIntoView({ block: 'nearest' }); }; });
      chinhBang(); if (o.doc !== false) noi(o.cau); });

    /** Hộp nội dung giữa màn hình, có các nút [{ten, lam}] . Trả về hàm đóng. */
    g.the = (html, nut = []) => { const m = $('#kMan'); m.className = 'man mo'; m.innerHTML = `<div class="the">${html}<div class="cacnut"></div></div>`; const dong = () => { m.className = 'man'; m.innerHTML = ''; }; nut.forEach(n => { const b = el('button', n.phu ? 'phu' : 'nut', n.ten); b.onclick = () => { if (n.dong !== false) dong(); n.lam && n.lam(); }; $('.cacnut', m).append(b); }); m.scrollTop = 0; return dong; };
    let dung = false;
    function hoiThoat() { dung = true; im(); g.the('<h2>Nghỉ chơi à?</h2><p>' + (cf.coVanDo ? 'Ván này đã được lưu, lần sau em chơi tiếp được.' : 'Ván này chưa xong nên chưa tính điểm.') + '</p>', [{ ten: 'Chơi tiếp', lam: () => { dung = false; } }, { ten: 'Về trang chủ', phu: 1, dong: false, lam: () => { location.href = veNha(); } }]); }

    g.luuVan = o => Luu.vanDo(khoa(), o);
    let moCach = false; const chu = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    function manDau() {
      im(); g.dangChoi = false; g.dongBang(); boNut(); g.bao(''); hud = {}; g._h = null; $('#kHud').innerHTML = ''; dung = false;
      const m = $('#kMan'); m.className = 'man mo dau';
      const ve = () => { const r = Luu.lay(khoa()) || {}, vd = cf.coVanDo && r.luu;
        m.innerHTML = `<div class="the"><div class="tua"><h1>${cf.ten}</h1>${giong('vi') ? `<button class="doclai" id="kNghe" aria-label="Nghe cách chơi">${IC.loa}</button>` : ''}</div>
          ${lops.length > 1 ? `<div class="chon" role="group" aria-label="Lớp">${lops.map(l => `<button data-l="${l}" aria-pressed="${l === g.lop}">Lớp ${l}</button>`).join('')}</div>` : ''}
          ${cf.cheDo ? `<div class="chon" role="group" aria-label="Cách chơi">${cf.cheDo.map(c => `<button data-c="${c.id}" aria-pressed="${c.id === g.cheDo}">${c.ten}</button>`).join('')}</div>` : ''}
          <div class="cacnut">${vd ? '<button class="nut" id="kTiep">Chơi tiếp ván dở</button>' : ''}<button class="${vd ? 'phu' : 'nut'}" id="kBD">${vd ? 'Bắt đầu lại' : cf.nutChoi || 'Bắt đầu'}</button>${(cf.nutPhu || []).map((n, i) => `<button class="phu" data-p="${i}">${n.ten}</button>`).join('')}</div>
          <p class="luu">${r.n ? `Kỷ lục: ${r.d || 0} điểm. ` : ''}<button class="lk" id="kAi">${Luu.ai.loai === 'khach' ? (Luu.che === 'server' ? 'Đăng nhập' : 'Tạo hồ sơ') : chu(Luu.ai.ten)}</button></p><details class="cachchoi"${moCach ? ' open' : ''}><summary>Cách chơi</summary><p class="mota">${cf.moTa}</p>${cf.cachChoi ? '<ul class="cach">' + cf.cachChoi.map(c => `<li>${c}</li>`).join('') + '</ul>' : ''}</details></div>`;
        $('.cachchoi', m).ontoggle = e => { moCach = e.target.open; }; if ($('#kNghe')) $('#kNghe').onclick = () => noi([cf.ten, cf.moTa, ...(cf.cachChoi || [])].join('. '));
        m.querySelectorAll('[data-l]').forEach(b => { b.onclick = () => { g.lop = +b.dataset.l; $('#kVe').href = veNha(); ve(); }; }); m.querySelectorAll('[data-c]').forEach(b => { b.onclick = () => { g.cheDo = b.dataset.c; ve(); }; });
        m.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => cf.nutPhu[+b.dataset.p].lam(g, manDau); });
        $('#kBD').onclick = () => batDau(null); if (vd) $('#kTiep').onclick = () => batDau(r.luu); $('#kAi').onclick = () => Luu.moHop(); };
      ve(); g._veDau = window.__veDau = ve; donDep(); if (cf.manCho) cf.manCho(g); chua(W > 760 && W > H ? -.36 : 0, W > 760 && W > H ? 0 : .5);
    }
    Luu.khiDoi(() => { if ($('#kMan').classList.contains('dau') && g._veDau) g._veDau(); });
    function donDep() { tw = []; hs.length = 0; bam = []; cam = null; [...goc.children].forEach(Khoi.boHan); }
    function batDau(vd) { im(); KEU.cham(); $('#kMan').className = 'man'; $('#kMan').innerHTML = ''; g.dongBang(); boNut(); donDep(); hud = {}; g._h = null; $('#kHud').innerHTML = ''; g.bao(''); g.luot = (g.luot || 0) + 1; dung = false; g.t = 0; g.giu = {}; g.dangChoi = true; cf.batDau(g, vd); }
    /** Hết ván. o: {diem, sao 0..3, khen, chiTiet(html), onLai:[html], thang} */
    g.ket = o => { if (!g.dangChoi) return; g.dangChoi = false; g.dongBang(); boNut(); g.bao(''); if (cf.coVanDo) g.luuVan(null); const kq = Luu.ketQua(khoa(), o); KEU[o.sao > 0 ? 'thang' : 'thua'](); if (o.sao > 1) for (let i = 0; i < 3; i++) g.hat([D.ngau(-2, 2) + nhin.x, nhin.y + 2, nhin.z], { n: 40, manh: 5 });
      g.the(`<div class="saos" role="img" aria-label="${o.sao} trên 3 sao">${[0, 1, 2].map(i => IC.sao(i < o.sao)).join('')}</div><h2>${o.khen}</h2><p class="so">${o.diem} <small>điểm</small></p><p>${kq.moi ? 'Kỷ lục mới!' : 'Kỷ lục: ' + kq.kyLuc + ' điểm.'} ${o.chiTiet || ''}</p>${o.onLai && o.onLai.length ? `<div class="onlai"><h3>Em ôn lại nhé</h3><ul>${o.onLai.map(s => `<li>${s}</li>`).join('')}</ul></div>` : ''}<p class="luu">${Luu.noiLuu()}</p>`,
        [{ ten: 'Chơi lại', lam: () => batDau(null) }, { ten: cf.cheDo || lops.length > 1 ? 'Đổi cách chơi' : 'Màn đầu', phu: 1, lam: manDau }, { ten: 'Về trang chủ', phu: 1, dong: false, lam: () => { location.href = veNha(); } }]); noi(o.khen); };

    /* ---------- vòng lặp ---------- */
    function buoc(dt) {
      if (dung) return; g.t += dt; const luot = g.luot;
      for (const w of tw.slice()) { w.t += dt; if (w.t < 0) continue; const k = Math.min(1, w.t / w.s); w.f(w.e(k)); if (k >= 1) { tw = tw.filter(x => x !== w); w.r(); } }
      if (cf.capNhat && luot === g.luot) cf.capNhat(g, dt); chayHat(dt); if (rung > 0) rung = Math.max(0, rung - dt * 3);
      const k = THU ? 1 : 1 - Math.exp(-dt * (mem ? 4 / mem : 60)); tu.lerp(dTu, k); nhin.lerp(dNhin, k); const k2 = THU ? 1 : 1 - Math.exp(-dt * 8); cx += (che.phai - cx) * k2; cy += (che.duoi - cy) * k2; datMay();
    }
    /** Máy quay bám theo (game chạy): dịch cả khung mà không mất độ lùi. */
    g.dichMay = (x, y, z) => { const d = new T.Vector3(x, y, z).sub(new T.Vector3(...kh.nhin)); kh.nhin = kh.nhin.map((v, i) => v + d.getComponent(i)); kh.tu = kh.tu.map((v, i) => v + d.getComponent(i)); tu.add(d); nhin.add(d); dTu.add(d); dNhin.add(d); };
    const ve = () => R.render(S, C); let t0 = 0, cham = 0, dem = 0;
    function lap(t) { requestAnimationFrame(lap); const ms = t - t0; t0 = t; if (document.hidden) return; buoc(Math.min(.05, ms / 1000)); ve();
      if (++dem > 60) { cham = cham * .95 + ms * .05; if (cham > 30 && dem % 90 === 0) { if (dpr > 1) { dpr = Math.max(1, dpr - .5); coLai(); } else if (R.shadowMap.enabled && cham > 40) { R.shadowMap.enabled = false; nang.castShadow = false; } else if (dpr > .7) { dpr = .7; coLai(); } cham = 20; } } }
    /* mở lại máy đang ngủ */
    V.addEventListener('webglcontextlost', e => { e.preventDefault(); g.the('<h2>Hình 3D bị ngắt</h2><p>Máy đang thiếu bộ nhớ đồ họa. Tải lại trang để chơi tiếp.</p>', [{ ten: 'Tải lại trang', lam: () => location.reload() }]); });
    window.__loi = window.__loi || [];
    const phong = document.fonts ? Promise.race([Promise.all(['600 20px "Baloo 2"', '700 20px "Baloo 2"'].map(f => document.fonts.load(f, 'aậơ'))), new Promise(r => setTimeout(r, 2500))]).catch(() => {}) : Promise.resolve();
    phong.then(() => { coLai(); if (cf.tao) cf.tao(g); manDau(); if (THU) { window.Thu = { g, cf, S, C, R, batDau, manDau, ve, tam: o => g.manHinh(new T.Box3().setFromObject(o).getCenter(new T.Vector3())),
        async chay(s, dt = .05) { for (let i = 0; i < s / dt; i++) { buoc(dt); await Promise.resolve(); await Promise.resolve(); await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); } ve(); } }; ve(); window.__sanSang = true; } else requestAnimationFrame(t => { t0 = t; lap(t); }); });
    return g;
  }
  window.Khung = { game, D, IC, el, xoaDau };
  window.__loi = []; addEventListener('error', e => window.__loi.push(e.message)); addEventListener('unhandledrejection', e => window.__loi.push('hua: ' + (e.reason && e.reason.message)));
})();
