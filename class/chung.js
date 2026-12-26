/* chung.js - phần dùng chung của Bảng Con: dựng phần tử, hình vẽ, chấm điểm, âm thanh, giọng đọc, gọi máy chủ. */
(function () {
  'use strict';
  const TINH = /(^|\.)github\.io$/.test(location.hostname);
  const API = Luu.GOC + 'api/';

  /* h('div.lop', {thuộc tính}, con...) : chữ luôn vào bằng textContent nên tên học sinh không thành mã HTML được */
  function h(ten, tt, ...con) {
    const [the, ...lop] = ten.split('.'), e = document.createElement(the || 'div'); if (lop.length) e.className = lop.join(' ');
    if (tt !== null && tt !== undefined && (typeof tt !== 'object' || tt instanceof Node || Array.isArray(tt))) { con.unshift(tt); tt = null; }
    for (const k in tt || {}) {
      const v = tt[k]; if (v === null || v === undefined || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'svg') e.innerHTML = v; else if (k === 'style') e.style.cssText = v;
      else if (k in e && !['list', 'form', 'width', 'height'].includes(k)) e[k] = v; else e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...con.flat(3).filter(x => x !== null && x !== undefined && x !== false).map(x => x instanceof Node ? x : String(x))); return e;
  }

  async function goi(viec, dl) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
    try {
      const r = await fetch(API + 'lop.php', { method: 'POST', credentials: 'same-origin', cache: 'no-store', signal: c.signal, headers: { 'Content-Type': 'application/json', 'X-V2': '1' }, body: JSON.stringify(Object.assign({ viec }, dl)) });
      const j = JSON.parse(await r.text());
      if (!j.ok) { const e = new Error(j.loi || 'Có lỗi, thử lại nhé.'); e.server = true; e.ma = j.ma; throw e; }
      return j;
    } finally { clearTimeout(t); }
  }

  /* ---------- sáu dấu đáp án: vừa khác màu vừa khác hình ---------- */
  const DAU = [
    ['Thuyền giấy', '#c42f49', '<path d="M4 27h40l-8 12H12z"/><path d="M24 7l13 17H11z" opacity=".75"/>'],
    ['Lá cây', '#177a4b', '<path d="M40 7C16 7 7 18 9 34c14 4 30-3 31-27z"/><path d="M6 42C12 30 20 22 31 16" fill="none" stroke="#177a4b" stroke-width="3.500" stroke-linecap="round"/><path d="M6 42l5-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'],
    ['Giọt mực', '#3a45b8', '<path d="M24 5c9 12 14 18 14 25a14 14 0 0 1-28 0c0-7 5-13 14-25z"/>'],
    ['Mặt trời', '#ad5a00', '<circle cx="24" cy="24" r="10"/><g stroke="#fff" stroke-width="4.500" stroke-linecap="round"><path d="M24 4v5M24 39v5M4 24h5M39 24h5M10 10l3.500 3.500M34.500 34.500L38 38M38 10l-3.500 3.500M13.500 34.500L10 38"/></g>'],
    ['Đám mây', '#0b7285', '<path d="M14 38a9 9 0 0 1-1-18 12 12 0 0 1 23-1 9.500 9.500 0 0 1-1 19z"/>'],
    ['Bông hoa', '#a3337c', '<g><circle cx="24" cy="12" r="8"/><circle cx="35.500" cy="20.500" r="8"/><circle cx="31" cy="34" r="8"/><circle cx="17" cy="34" r="8"/><circle cx="12.500" cy="20.500" r="8"/></g><circle cx="24" cy="24" r="6" fill="#a3337c"/>']
  ].map(([ten, mau, d]) => ({ ten, mau, svg: `<svg viewBox="0 0 48 48" fill="#fff" aria-hidden="true">${d}</svg>` }));
  const DOI = [0, 1, 2, 3].map(i => ({ ten: 'Đội ' + DAU[i].ten, mau: DAU[i].mau, svg: DAU[i].svg }));

  const I = (d, x = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${d}</svg>`;
  const HINH = {
    dung: I('<path d="M4 13l5.500 5.500L20 6.500"/>'), sai: I('<path d="M6 6l12 12M18 6L6 18"/>'), loa: I('<path d="M4 9v6h3.500L12 19V5L7.500 9z" fill="currentColor"/><path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'), tat: I('<path d="M4 9v6h3.500L12 19V5L7.500 9z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5"/>'),
    khoa: I('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'), mo: I('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.500-2"/>'), to: I('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), len: I('<path d="M6 14l6-6 6 6"/>'), xuong: I('<path d="M6 10l6 6 6-6"/>'),
    choi: I('<path d="M7 4.500v15l12.500-7.500z" fill="currentColor"/>'), dungLai: I('<path d="M8 5v14M16 5v14" stroke-width="4"/>'), them: I('<path d="M12 5v14M5 12h14"/>'), xoa: I('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'), hinh: I('<rect x="3.500" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.500"/><path d="M4 17l5-4 4 3 3-2.500 4 3.500"/>'), nguoi: I('<circle cx="12" cy="8" r="4"/><path d="M4.500 20a7.500 7.500 0 0 1 15 0"/>')
  };
  const CAM = [   // bốn cách bày tỏ, vẽ bằng nét
    ['Vỗ tay', '<svg viewBox="0 0 48 48"><path d="M14 26l-4-8c-1-3 3-4 4-2l5 9-3-13c0-3 4-3 5 0l3 12 0-13c0-3 5-3 5 0l0 14 4-6c2-2 5 0 4 3l-5 13c-2 6-7 9-12 8-4 0-6-3-8-7z" fill="#ffd9a8" stroke="#7a4a1c" stroke-width="2.200" stroke-linejoin="round"/></svg>'],
    ['Thích', '<svg viewBox="0 0 48 48"><path d="M24 41C9 30 6 23 7 16c2-8 12-10 17-1 5-9 15-7 17 1 1 7-2 14-17 25z" fill="#e2364a" stroke="#8d1526" stroke-width="2.200"/></svg>'],
    ['Vui', '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#ffd84d" stroke="#8a6400" stroke-width="2.200"/><path d="M13 21c1-4 6-4 7 0M28 21c1-4 6-4 7 0" fill="none" stroke="#5a4100" stroke-width="2.600" stroke-linecap="round"/><path d="M14 27h20c-1 13-19 13-20 0z" fill="#7d1f2d"/></svg>'],
    ['Khó quá', '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#8fd0ff" stroke="#1d5788" stroke-width="2.200"/><circle cx="17" cy="21" r="3" fill="#143d60"/><circle cx="31" cy="21" r="3" fill="#143d60"/><path d="M16 34c3-6 13-6 16 0" fill="none" stroke="#143d60" stroke-width="2.600" stroke-linecap="round"/><path d="M38 6c4 5 4 8 1 9s-5-2-1-9z" fill="#3a8fdc"/></svg>']
  ].map(([ten, svg]) => ({ ten, svg }));

  /* ---------- mười sáu con vật để đại diện ---------- */
  const mat = (x = 11, y = 34, r = 3.6) => `<circle cx="${32 - x}" cy="${y}" r="${r}" fill="#2b2140"/><circle cx="${32 + x}" cy="${y}" r="${r}" fill="#2b2140"/><circle cx="${33.2 - x}" cy="${y - 1.2}" r="${r / 3}" fill="#fff"/><circle cx="${33.2 + x}" cy="${y - 1.2}" r="${r / 3}" fill="#fff"/>`;
  const cuoi = (y = 44) => `<path d="M27 ${y}q5 5 10 0" fill="none" stroke="#2b2140" stroke-width="2.200" stroke-linecap="round"/>`;
  const hai = s => s + `<g transform="matrix(-1 0 0 1 64 0)">${s}</g>`;
  const mo = (m, d = '#f29a1f') => `<path d="M26 40h12l-6 8z" fill="${d}"/>${m}`;
  const dau = (m, rx = 22, ry = 20, y = 37) => `<ellipse cx="32" cy="${y}" rx="${rx}" ry="${ry}" fill="${m}"/>`;
  const VAT = [
    ['Mèo', '#ffe3bd', hai('<path d="M12 32L13 9l16 12z" fill="#e08a3c"/><path d="M16 24l1-9 8 7z" fill="#ffc9b8"/>') + dau('#f0a052') + '<path d="M32 18v7M25 19l1 5M39 19l-1 5" stroke="#b5601b" stroke-width="2.500" stroke-linecap="round"/>' + mat() + '<path d="M29 40h6l-3 3z" fill="#7a3a2a"/>' + cuoi(43) + hai('<path d="M8 40l9 1M9 46l8-2" stroke="#8a4a18" stroke-width="1.600" stroke-linecap="round"/>')],
    ['Thỏ', '#dff3e2', hai('<path d="M22 24C12 4 18-1 24 4c4 4 4 12 3 19z" fill="#fff"/><path d="M22 18c-4-9-2-12 0-10 2 2 2 6 2 10z" fill="#ffb3c4"/>') + dau('#fff', 20, 19) + mat(9) + '<ellipse cx="32" cy="41" rx="2.500" ry="1.800" fill="#e8718d"/>' + cuoi(43) + hai('<circle cx="17" cy="43" r="3.500" fill="#ffd0da"/>')],
    ['Gấu', '#d9ecff', hai('<circle cx="15" cy="19" r="8" fill="#8a5a3b"/><circle cx="15" cy="19" r="4" fill="#d9a679"/>') + dau('#9c6843') + '<ellipse cx="32" cy="44" rx="10" ry="8" fill="#e6c09a"/>' + mat() + '<ellipse cx="32" cy="40" rx="3.500" ry="2.500" fill="#3a2418"/>' + cuoi(44)],
    ['Ếch', '#fff0b8', hai('<circle cx="18" cy="18" r="9" fill="#4fa84a"/><circle cx="18" cy="18" r="5.500" fill="#fff"/><circle cx="19" cy="18" r="3" fill="#2b2140"/>') + dau('#5cbb55', 24, 18, 38) + '<path d="M17 41q15 12 30 0" fill="none" stroke="#235e2a" stroke-width="2.500" stroke-linecap="round"/>' + hai('<circle cx="14" cy="40" r="3" fill="#f7a6a0"/>')],
    ['Gà con', '#dbe7ff', '<path d="M28 17c-3-9 3-10 4-4 2-6 8-4 4 4z" fill="#e2364a"/>' + dau('#ffd84d', 21, 21, 36) + mat(9, 33) + mo('')],
    ['Cáo', '#e4f0ff', hai('<path d="M10 33L11 8l18 14z" fill="#d9541e"/><path d="M14 22l1-7 7 6z" fill="#3a2418"/>') + '<path d="M9 32c4-14 42-14 46 0 0 12-14 26-23 26S9 44 9 32z" fill="#ec6b2d"/>' + hai('<path d="M10 37c8 0 16 6 22 21-10 0-20-9-22-21z" fill="#fff"/>') + mat(11, 34, 3.2) + '<circle cx="32" cy="55" r="3.500" fill="#2b2140"/>'],
    ['Heo', '#e3f5da', hai('<path d="M12 28l1-15 14 8z" fill="#e87f9b"/>') + dau('#f7a8bb') + mat(12, 32) + '<ellipse cx="32" cy="42" rx="8.500" ry="6" fill="#e87f9b"/><ellipse cx="29" cy="42" rx="1.500" ry="2.500" fill="#8a2f4b"/><ellipse cx="35" cy="42" rx="1.500" ry="2.500" fill="#8a2f4b"/>'],
    ['Trâu', '#ffe9d2', hai('<path d="M17 25C3 24 2 12 7 7c0 8 6 10 14 11z" fill="#d8cdb8"/><ellipse cx="11" cy="32" rx="6" ry="4" fill="#4d4a5c"/>') + dau('#625f73', 19, 21, 37) + '<ellipse cx="32" cy="48" rx="13" ry="9" fill="#a5a2b5"/>' + mat(9, 33) + '<circle cx="27" cy="47" r="2" fill="#3a384a"/><circle cx="37" cy="47" r="2" fill="#3a384a"/>'],
    ['Chim cánh cụt', '#d5f3f7', dau('#26324f', 22, 23, 35) + hai('<ellipse cx="24" cy="37" rx="10" ry="13" fill="#fff"/>') + mat(8, 34) + mo('') + hai('<circle cx="17" cy="43" r="3" fill="#ffc4cc"/>')],
    ['Hổ', '#e7f7d9', hai('<circle cx="15" cy="19" r="7.500" fill="#f0a020"/><circle cx="15" cy="19" r="3.500" fill="#fff"/>') + dau('#ffb52e') + '<path d="M32 17v8M25 18l2 6M39 18l-2 6" stroke="#3a2418" stroke-width="3" stroke-linecap="round"/>' + hai('<path d="M10 35l7 1M11 43l6-1" stroke="#3a2418" stroke-width="3" stroke-linecap="round"/>') + mat(10, 33) + '<ellipse cx="32" cy="44" rx="8" ry="6" fill="#fff"/><path d="M29 40h6l-3 3z" fill="#7a3a2a"/>' + cuoi(44)],
    ['Cú', '#efe4ff', hai('<path d="M12 26l2-15 12 9z" fill="#6b4aa0"/>') + dau('#8460bd', 22, 22, 36) + hai('<circle cx="22" cy="32" r="9.500" fill="#fff"/><circle cx="23" cy="32" r="4.500" fill="#2b2140"/>') + '<path d="M28 39h8l-4 7z" fill="#f29a1f"/>'],
    ['Rùa', '#ffe6ea', '<path d="M8 34C8 12 56 12 56 34z" fill="#8a6a2f"/><path d="M20 20l6 8h12l6-8M26 28l-4 6M38 28l4 6" stroke="#5e4417" stroke-width="2.500" fill="none"/>' + dau('#8ccf6e', 17, 16, 42) + mat(7, 39) + cuoi(48)],
    ['Voi', '#fff2cf', hai('<ellipse cx="10" cy="32" rx="9" ry="14" fill="#8fa3bd"/><ellipse cx="11" cy="32" rx="5" ry="9" fill="#f3c3cb"/>') + dau('#a9bbd2', 18, 19, 32) + '<path d="M27 38h10v14c0 8 9 5 8 0" fill="none" stroke="#a9bbd2" stroke-width="9" stroke-linecap="round"/><path d="M28 47h7M28 52h7" stroke="#7f93ad" stroke-width="2"/>' + mat(9, 31)],
    ['Khỉ', '#dcefff', hai('<circle cx="9" cy="34" r="7.500" fill="#7a4a2c"/><circle cx="9" cy="34" r="4" fill="#f0c49a"/>') + dau('#8a5533', 21, 21, 35) + hai('<circle cx="25" cy="32" r="9" fill="#f5d0a9"/>') + '<ellipse cx="32" cy="44" rx="13" ry="9" fill="#f5d0a9"/>' + mat(7, 32) + cuoi(45)],
    ['Cá', '#d8f6ec', '<path d="M48 35l13-13v27z" fill="#e8632b"/><path d="M24 20c6-10 14-9 16-6l-4 8z" fill="#e8632b"/><ellipse cx="29" cy="36" rx="24" ry="17" fill="#ff8a4c"/><path d="M33 20c6 9 6 23 0 32M42 23c4 8 4 18 0 26" stroke="#fff" stroke-width="3.500" fill="none"/><circle cx="16" cy="33" r="5" fill="#fff"/><circle cx="15" cy="33" r="3" fill="#2b2140"/><path d="M8 43q5 3 9-1" stroke="#2b2140" stroke-width="2.200" fill="none" stroke-linecap="round"/>'],
    ['Khủng long', '#fde7ff', '<path d="M18 20l4-11 6 8 5-11 6 11 7-7 1 13z" fill="#e2364a"/>' + dau('#38a89d', 22, 20, 37) + mat(11, 32) + '<path d="M16 43q16 9 32 0" fill="none" stroke="#14544e" stroke-width="2.500" stroke-linecap="round"/><path d="M22 45l2.500 4 2.500-3zM37 46l2.500 3 2.500-4z" fill="#fff"/>']
  ].map(([ten, nen, d]) => ({ ten, svg: `<svg viewBox="0 0 64 64" role="img" aria-label="${ten}"><circle cx="32" cy="32" r="32" fill="${nen}"/>${d}</svg>` }));
  const vat = i => VAT[((i | 0) % VAT.length + VAT.length) % VAT.length];

  /* ---------- luật câu hỏi. Bản PHP cùng luật nằm trong api/lop.php ---------- */
  const LOAI = { tn: 'Chọn đáp án', ds: 'Đúng hay sai', go: 'Gõ đáp án', xep: 'Sắp thứ tự', ks: 'Hỏi ý kiến', mo: 'Trả lời tự do' };
  const boDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').normalize('NFC');
  const gonChu = (s, dau) => { s = String(s).normalize('NFC').toLowerCase().trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, ''); return dau ? s : boDau(s); };
  const chamDuoc = c => c.k !== 'ks' && c.k !== 'mo';
  function cham(c, tl) {                       // tl theo thứ tự gốc; null = câu không chấm
    if (!chamDuoc(c)) return null;
    if (c.k === 'go') return typeof tl === 'string' && c.da.some(d => d.c && gonChu(d.c, c.dau) === gonChu(tl, c.dau));
    if (!Array.isArray(tl)) return false;
    if (c.k === 'xep') return tl.length === c.da.length && tl.every((x, i) => c.da[x] && c.da[x].c === c.da[i].c && c.da[x].a === c.da[i].a);
    const t = [...new Set(tl)].sort((a, b) => a - b); return t.length === c.dung.length && t.every((x, i) => x === c.dung[i]);
  }
  function loiCau(c) {                         // '' = chơi được
    const day = c.da.filter(d => d.c || d.a);
    if (!c.h && !c.a) return 'Chưa có câu hỏi';
    if (c.k === 'go') return c.da.some(d => d.c) ? '' : 'Chưa có đáp án';
    if (c.k === 'mo') return '';
    if (c.da.length < 2 || day.length < c.da.length) return 'Có ô đáp án để trống';
    return (c.k === 'tn' || c.k === 'ds') && !c.dung.length ? 'Chưa chọn đáp án đúng' : '';
  }
  const tron = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const anh = (id, alt = '') => id ? h('img', { src: API + 'anh.php?i=' + id, alt, draggable: false }) : null;

  /* ---------- âm thanh tự tạo ---------- */
  let AC, tat = false, nhac = 0; try { tat = localStorage.getItem('bangcon.tat') === '1'; } catch (e) {}
  const mo2 = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume().catch(() => {}); } catch (e) {} };
  addEventListener('pointerdown', mo2); addEventListener('keydown', mo2);
  function not(f, luc = 0, dai = .18, to = .12, kieu = 'triangle') {
    if (tat || !AC || AC.state !== 'running') return; const t = AC.currentTime + luc, o = AC.createOscillator(), g = AC.createGain();
    o.type = kieu; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(to, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + dai); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dai + .03);
  }
  const TIENG = {
    vao: () => { not(660); not(880, .09); }, tra: () => not(520, 0, .12), tich: () => not(1150, 0, .05, .05, 'square'), het: () => { not(392, 0, .3); not(330, .16, .4); },
    dung: () => [523, 659, 784, 1047].forEach((f, i) => not(f, i * .08, .25)), sai: () => { not(294, 0, .22, .09); not(247, .16, .34, .09); }, trong: i => not(180 + i * 40, 0, .3, .16), thang: () => [523, 523, 523, 698, 880, 784, 880, 1047].forEach((f, i) => not(f, i * .15, .4, .13))
  };
  function nhacNen(bat) {                      // giai điệu ngũ cung, mỗi lượt một câu nhạc khác
    clearInterval(nhac); nhac = 0; if (!bat) return; const A = [392, 440, 523, 587, 659, 784]; let i = 0, n = 2;
    nhac = setInterval(() => { if (i % 4 === 0) not(A[0] / 2 * (i % 16 < 8 ? 1 : 4 / 3), 0, .5, .05, 'sine'); if (i % 8 !== 7 && Math.random() < .78) { n = Math.max(0, Math.min(5, n + (Math.random() * 5 | 0) - 2)); not(A[n], 0, .3, .035); } i++; }, 260);
  }
  const amThanh = { TIENG, nhacNen, get tat() { return tat; }, doi() { tat = !tat; try { localStorage.setItem('bangcon.tat', tat ? '1' : '0'); } catch (e) {} if (tat && SS) SS.cancel(); return tat; } };

  const SS = window.speechSynthesis; let giong = null;
  const timGiong = () => { giong = SS ? SS.getVoices().find(v => /^vi/i.test(v.lang)) || null : null; document.documentElement.classList.toggle('co-giong', !!giong); };
  timGiong(); if (SS) SS.addEventListener('voiceschanged', timGiong);
  const doc = s => new Promise(xong => { if (tat || !giong || !s) return xong(false); SS.cancel(); const u = new SpeechSynthesisUtterance(s); u.voice = giong; u.lang = 'vi-VN'; u.rate = .92; u.onend = u.onerror = () => xong(true); setTimeout(() => xong(true), 14000); SS.speak(u); });

  /* ---------- vài phần giao diện nhỏ ---------- */
  const giay = ms => Math.max(0, Math.ceil(ms / 1000));
  const so = n => Math.round(n).toLocaleString('vi-VN');
  const ngay = s => new Date(s * 1000).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const nut = (chu, f, lop = '', tt = {}) => h('button.nut' + (lop ? '.' + lop : ''), Object.assign({ type: 'button', onclick: f }, tt), chu);
  const nutHinh = (hinh, ten, f, lop = '') => h('button.nh' + (lop ? '.' + lop : ''), { type: 'button', title: ten, 'aria-label': ten, onclick: f, svg: hinh });
  let henBao; function bao(s, loi) { let b = document.querySelector('.bao'); if (!b) document.body.append(b = h('div.bao', { role: 'status' })); b.textContent = s; b.className = 'bao mo' + (loi ? ' loi' : ''); clearTimeout(henBao); henBao = setTimeout(() => b.classList.remove('mo'), 4200); }
  const loiDe = e => Luu.loiDe(e);
  function hoi(tieuDe, noi, nutChinh, f, nguy) {
    const d = h('dialog.hop', h('h2', tieuDe), noi instanceof Node ? noi : h('p', noi), h('div.hang', nut('Thôi', () => d.close(), 'phu'), nut(nutChinh, async e => { const b = e.currentTarget; b.disabled = true; try { if (await f(d) !== false) d.close(); } catch (x) { bao(loiDe(x), 1); } b.disabled = false; }, nguy ? 'do' : '')));
    d.addEventListener('close', () => d.remove()); d.addEventListener('keydown', e => e.stopPropagation()); document.body.append(d); d.showModal(); return d;
  }
  function phaoGiay() {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const c = h('canvas.phao'); document.body.append(c); const x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight;
    const P = Array.from({ length: 130 }, () => ({ x: Math.random() * W, y: -Math.random() * H * .8, r: 6 + Math.random() * 8, v: 2 + Math.random() * 3.5, a: Math.random() * 6, m: ['#ffd84d', '#ff6b81', '#7be0a4', '#8fd0ff', '#fff'][Math.random() * 5 | 0] })), t0 = performance.now();
    (function ve(t) { x.clearRect(0, 0, W, H); for (const p of P) { p.y += p.v; p.a += .07; x.save(); x.translate(p.x + Math.sin(p.a) * 14, p.y); x.rotate(p.a); x.fillStyle = p.m; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); } if (t - t0 < 6500) requestAnimationFrame(ve); else c.remove(); })(t0);
  }
  const cauTrong = k => ({ k, h: '', a: '', tg: k === 'go' || k === 'xep' || k === 'mo' ? 40 : 20, d: k === 'ks' || k === 'mo' ? 0 : 1, da: k === 'ds' ? [{ c: 'Đúng', a: '' }, { c: 'Sai', a: '' }] : k === 'mo' ? [] : k === 'go' ? [{ c: '', a: '' }] : Array.from({ length: 4 }, () => ({ c: '', a: '' })), dung: [], dau: false, gt: '' });

  window.BC = { TINH, API, h, goi, DAU, DOI, HINH, CAM, VAT, vat, LOAI, gonChu, cham, chamDuoc, loiCau, tron, anh, amThanh, TIENG, doc, coGiong: () => !!giong, giay, so, ngay, nut, nutHinh, bao, loiDe, hoi, phaoGiay, cauTrong };
})();
