(function () {
  'use strict';
  const $ = s => document.querySelector(s), DS = window.DS_GAME, chu = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MON = ['Tin học', 'Toán', 'Tiếng Việt', 'Tiếng Anh', 'Khám phá', 'Phản xạ', 'Sáng tạo'];
  const m = /^#lop-([1-5])$/.exec(location.hash); let lop = m ? +m[1] : (Luu.ai.lop || 0), mon = '', tuChon = !!m;
  const sao = n => `<span class="sao" role="img" aria-label="${n} trên 3 sao">` + [0, 1, 2].map(i => `<svg viewBox="0 0 24 24"><path d="M12 2l3 6.5 7 .8-5.2 4.800 1.500 7L12 17.600 5.700 21.100l1.500-7L2 9.300l7-.8z" fill="${i < n ? '#f5b400' : '#e3e0f2'}"/></svg>`).join('') + '</span>';
  const diem = id => { let s = -1; const t = Luu.tatCa(); for (const k in t) if (k.split('@')[0] === id && (!lop || !k.includes('@') || k.endsWith('@' + lop))) s = Math.max(s, t[k].n ? t[k].s || 0 : -1); return s; };

  const LOA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9z" fill="currentColor"/><path d="M15.5 8.500a5 5 0 0 1 0 7M18 6a8.500 8.500 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const NGUOI = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#ffd84d"/><circle cx="12" cy="9.500" r="4" fill="currentColor"/><path d="M4.800 20a7.500 7.500 0 0 1 14.400 0A11 11 0 0 1 12 23a11 11 0 0 1-7.200-3z" fill="currentColor"/></svg>';

  /* giọng đọc cho em chưa đọc được chữ */
  const SS = window.speechSynthesis, giong = () => SS && SS.getVoices().find(v => /^vi/i.test(v.lang));
  const xetGiong = () => document.body.classList.toggle('im', !giong()); xetGiong(); if (SS) SS.addEventListener('voiceschanged', xetGiong);
  function doc(s, nut) { const v = giong(); if (!v) return; SS.cancel(); const u = new SpeechSynthesisUtterance(s); u.lang = 'vi-VN'; u.voice = v; u.rate = .92; if (nut) { nut.classList.add('doc'); u.onend = u.onerror = () => nut.classList.remove('doc'); } SS.speak(u); }

  $('#lop').innerHTML = [1, 2, 3, 4, 5, 0].map(l => `<button type="button" data-l="${l}" aria-label="${l ? 'Lớp ' + l : 'Tất cả các lớp'}">${l || 'Tất cả'}</button>`).join('');
  $('#lop').onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; lop = +b.dataset.l; tuChon = true; if (mon && !DS.some(hop)) mon = ''; history.replaceState(null, '', lop ? '#lop-' + lop : location.pathname + location.search); doc(lop ? 'Lớp ' + lop : 'Tất cả'); ve(); $('#tro-choi').scrollIntoView(); };
  $('#mon').onclick = e => { const b = e.target.closest('[data-m]'); if (b) { mon = mon === b.dataset.m ? '' : b.dataset.m; ve(); if (mon) doc(mon); } };
  $('#luoi').onclick = e => { const b = e.target.closest('.nghe'); if (b) { const g = DS.find(g => g.id === b.dataset.id); doc(g.ten + '. ' + g.mo, b); } };
  const hop = g => (!lop || g.lop.includes(lop)) && (!mon || g.mon === mon);

  function ve() {
    document.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.l === lop));
    const co = MON.filter(x => DS.some(g => g.mon === x && (!lop || g.lop.includes(lop))));
    $('#mon').innerHTML = co.map(x => `<button type="button" data-m="${x}" aria-pressed="${x === mon}"><img src="anh/mon/${MON.indexOf(x)}.jpg" alt="" width="78" height="78">${x}</button>`).join('');
    const q = g => g.lop.length > 1 && lop ? '?lop=' + lop : '', a = DS.filter(hop).sort((x, y) => y.co3d - x.co3d);
    $('#luoi').innerHTML = a.map((g, i) => { const s = g.co3d ? diem(g.id) : -1; return `<div class="o"><a href="${g.co3d ? 'games/' + g.id + '/' : Luu.v1(g.duong)}${q(g)}"><span class="anh"><img src="anh/${g.co3d ? '' : 'bia/'}${g.id}.jpg" alt="" width="640" height="400"${i > 3 ? ' loading="lazy"' : ''}></span><h3>${chu(g.ten)}</h3>${s >= 0 ? sao(s) : ''}</a><button class="nghe" type="button" data-id="${g.id}" aria-label="Nghe cách chơi ${chu(g.ten)}">${LOA}</button></div>`; }).join('');
  }
  function veTK() {
    const ai = Luu.ai, sv = Luu.che === 'server';
    $('#nutTK').innerHTML = NGUOI + '<span></span>'; $('#nutTK span').textContent = ai.loai === 'khach' ? (sv ? 'Đăng nhập' : 'Tên em') : ai.ten;
    $('#luuNoi').textContent = sv ? 'Đăng nhập thì điểm và sao của trò chơi 3D theo em sang máy khác. Tài khoản chỉ cần tên, lớp và mật khẩu.' : 'Điểm và sao lưu trên máy này. Nhiều bạn dùng chung máy thì mỗi bạn tạo một tên riêng. Xóa dữ liệu trình duyệt thì điểm cũng mất.';
    $('#gv').hidden = !sv; if (!tuChon && ai.lop) lop = ai.lop; ve();
  }
  $('#nutTK').onclick = () => Luu.moHop(); $('#ban1').href = Luu.v1(''); Luu.khiDoi(veTK); veTK();
  addEventListener('hashchange', () => { const h = /^#lop-([1-5])$/.exec(location.hash); if (h) { lop = +h[1]; tuChon = true; ve(); $('#tro-choi').scrollIntoView(); } });
  if (m) $('#tro-choi').scrollIntoView();

  /* trang vở 3D ở đầu trang */
  const nap = s => new Promise((ok, bad) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = bad; document.head.append(e); });
  (async () => { for (const f of ['three.min', 'khoi', 'vat-the']) await nap('lib/' + f + '.js'); canh(); })().catch(() => { $('#trangVo').remove(); });
  function canh() {
    const cv = $('#trangVo'), vung = cv.parentElement, T = THREE; let R; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: /thu/.test(location.search) }); } catch (e) { cv.remove(); return; }
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; const S = new T.Scene(), C = new T.PerspectiveCamera(30, 1, .1, 200); S.background = new T.Color('#ffffff'); S.fog = new T.Fog('#ffffff', 19, 34);
    S.add(new T.HemisphereLight('#ffffff', '#c9c2ea', 2)); const L = new T.DirectionalLight('#fff4dc', 2); L.position.set(7, 12, 8); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); L.shadow.normalBias = .03; Object.assign(L.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, far: 40 }); S.add(L);
    // giấy ô li: 4 dòng nhỏ một dòng đậm như vở tập viết
    const k = document.createElement('canvas'); k.width = k.height = 512; const x = k.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4; i++) { x.fillStyle = i ? '#dbe4fa' : '#8fa6ea'; x.fillRect(0, i * 128, 512, i ? 4 : 7); x.fillRect(i * 128, 0, i ? 4 : 7, 512); }
    const tx = new T.CanvasTexture(k); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(40, 40); tx.anisotropy = R.capabilities.getMaxAnisotropy();
    const giay = new T.Mesh(new T.PlaneGeometry(80, 80), new T.MeshBasicMaterial({ map: tx })); giay.rotation.x = -Math.PI / 2; S.add(giay);
    const bongDo = new T.Mesh(new T.PlaneGeometry(80, 80), new T.ShadowMaterial({ color: '#3d2c9e', opacity: .2 })); bongDo.rotation.x = -Math.PI / 2; bongDo.position.y = .004; bongDo.receiveShadow = true; S.add(bongDo);
    const le = new T.Mesh(new T.PlaneGeometry(.06, 80), new T.MeshBasicMaterial({ color: '#d9364a' })); le.rotation.x = -Math.PI / 2; le.position.set(-3.5, .006, 0); S.add(le);
    const VAT = [['laptop', 1.2, -.6, 2.5, -.25], ['robot', -1.2, .9, 2.1, .35], ['hocsinhnu', 3.7, .5, 2.1, -.45], ['hocsinhnam', -.4, -2.3, 2.1, .3], ['tao', .55, 2.1, .8, 0], ['chuot', 2.65, 1.5, .85, .5], ['kesach', 4.9, -2.7, 2.7, -.45], ['cogiao', 2.9, -2.9, 2.35, -.1], ['quyensach', -2.3, 2.7, 1.25, .5], ['tho', 4.9, 2.5, 1.6, -.6], ['cay', 7.2, -1.2, 2.9, 0], ['tau', -2.6, -3.6, 2.8, .2], ['xu', 1.95, 3.1, .6, .4], ['butchi', -1.05, 3.3, 1.9, .3], ['thong', 8.1, 1.7, 2.3, 0], ['dongho', 6.35, 1.2, 1.1, -.5], ['nha', -.4, -6.3, 3.4, .15], ['cay', -4.6, -5.4, 3, 1]];
    const vat = VAT.map(([id, a, z, s, r], i) => { const o = Khoi.tao(id), w = Khoi.vua(o, s); w.position.set(a, 0, z); w.rotation.y = r; if (id === 'butchi') { w.children[0].rotation.z = Math.PI / 2; w.children[0].position.y = .15; w.rotation.y = .5; } S.add(w); return { w, o, nhay: -1, p: i * .7, id }; });
    let W, H, song = true, dp = Math.min(devicePixelRatio || 1, 2), nghieng = 0, dich = 0;
    function co() { W = vung.clientWidth; H = vung.clientHeight; R.setPixelRatio(dp); R.setSize(W, H, false); C.aspect = W / H; C.updateProjectionMatrix(); ve3(performance.now() / 1000); }
    function ve3(t) {
      const doc = matchMedia('(max-width:760px),(max-width:1100px) and (orientation:portrait)').matches, d = doc ? 24 : Math.max(17, 17 * Math.min(1.35, 1.75 / (W / H))); C.position.set(Math.sin(nghieng) * d * .85 + 1.2, d * .5, Math.cos(nghieng) * d * .85); C.lookAt(1.2, .8, 0); C.setViewOffset(W, H, doc ? 0 : -W * .24, doc ? -H * .3 : -H * .07, W, H);
      for (const v of vat) { let y = 0; if (v.nhay >= 0) { const u = (t - v.nhay) / .9; if (u >= 1) { v.nhay = -1; $('#goi').classList.remove('mo'); } else y = Math.abs(Math.sin(u * Math.PI * 2)) * (1 - u) * .9; } v.w.position.y = y; if (v.o.dien) v.o.dien(v.nhay >= 0 ? 'vui' : 'dung', t + v.p); if (v.id === 'xu') v.w.rotation.y = t * 1.5; }
      R.render(S, C);
    }
    const tia = new T.Raycaster(), cham = e => { const r = cv.getBoundingClientRect(); tia.setFromCamera(new T.Vector2((e.clientX - r.left) / W * 2 - 1, 1 - (e.clientY - r.top) / H * 2), C); const h = tia.intersectObjects(vat.map(v => v.w), true)[0]; if (!h) return null; let o = h.object; while (o && !vat.some(v => v.w === o)) o = o.parent; return vat.find(v => v.w === o); };
    cv.addEventListener('click', e => { const v = cham(e); if (!v) return; v.nhay = performance.now() / 1000; const b = new T.Box3().setFromObject(v.w), p = new T.Vector3((b.min.x + b.max.x) / 2, b.max.y + .7, (b.min.z + b.max.z) / 2).project(C), g = $('#goi'); g.textContent = v.o.userData.ten; g.style.left = (p.x + 1) / 2 * W + 'px'; g.style.top = Math.max(60, (1 - p.y) / 2 * H) + 'px'; g.classList.add('mo'); if (tinh) { setTimeout(() => g.classList.remove('mo'), 1200); } });
    cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; dich = (e.clientX / innerWidth - .5) * .22; cv.style.cursor = cham(e) ? 'pointer' : ''; });
    let tinh = matchMedia('(prefers-reduced-motion:reduce)').matches; co(); addEventListener('resize', co); document.fonts && document.fonts.load('400 20px "Playwrite VN"', 'ơ');
    new IntersectionObserver(e => { song = e[0].isIntersecting; }).observe(vung);
    let t0 = 0, cham0 = 0, n = 0; if (!tinh) requestAnimationFrame(function lap(t) { const ms = t - t0; t0 = t; if (song && !document.hidden) { nghieng += (dich - nghieng) * .05; ve3(t / 1000); if (++n > 20 && ms < 500) { cham0 = cham0 * .93 + ms * .07; if (cham0 > 34) { if (dp > 1) { dp = 1; cham0 = 16; co(); } else if (cham0 > 70) { tinh = true; return; } } } } requestAnimationFrame(lap); });
  }
})();
