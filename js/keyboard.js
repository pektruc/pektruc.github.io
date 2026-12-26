/* BẢN CHÉP từ phuc61820.github.io/js/keyboard.js — đừng sửa ở đây, sửa bản gốc rồi chạy tools/sync-keyboard.sh */
/* keyboard.js — bàn phím PC đầy đủ (bố cục Mỹ, 104 phím) dùng chung cho các game, kèm bộ quy tắc Telex.
 *
 * Không cần thư viện. Trình duyệt: window.Keyboard. Node: require('./keyboard.js') (chỉ phần không vẽ).
 *
 * Phần thuần:
 *   Keyboard.LAYOUT             các phần 'fn' | 'main' | 'nav' | 'num', mỗi phần có rows: [[{code,label,shift?,w?,h?,gap?}]]
 *   Keyboard.keyCount(sections) số phím của các phần
 *   Keyboard.codeFor(ch)        ký tự -> {code, shift} hoặc null (vd '@' -> {code:'Digit2', shift:true})
 *   Keyboard.FINGER             code -> ngón tay phụ trách ('lp','lr','lm','li','ri','rm','rr','rp','th')
 *   Keyboard.telex(raw)         chuỗi phím Telex -> chữ có dấu ('meof' -> 'mèo')
 *   Keyboard.telexKeys(text)    chữ -> các bước phím [{k, tip?, tone?}], phím dấu thanh ở cuối mỗi tiếng
 *   Keyboard.nextKey(target, shown)  phím kế tiếp cần bấm, so theo CHỮ ĐANG HIỆN (an toàn khi máy bật Unikey):
 *                               {k, tip?} | {k:'Backspace', tip} khi gõ lệch | null khi đã xong;
 *                               {k:'Backspace', noIme:true, tip} khi máy chưa bật bộ gõ (chữ hiện ra là phím thô 'meof').
 *                               Dấu đặt kiểu cũ hay mới (hòa/hoà) đều tính là đúng.
 *
 * Phần vẽ: Keyboard.create(el, opts) — xem chú thích ở hàm create.
 */
(function (root) {
  'use strict';

  /* ===== Bố cục (đơn vị: 1 = một phím chữ) ===== */
  const K = (code, label, shift, extra) => Object.assign({ code, label }, shift ? { shift } : null, extra || null);
  const letter = (c) => K('Key' + c, c);
  const digitShift = ')!@#$%^&*(';
  const digits = '1234567890'.split('').map((d) => K('Digit' + d, d, digitShift[+d]));

  const LAYOUT = [
    {
      id: 'fn', x: 0, y: 0,
      rows: [[
        K('Escape', 'Esc'),
        K('F1', 'F1', null, { gap: 1 }), K('F2', 'F2'), K('F3', 'F3'), K('F4', 'F4'),
        K('F5', 'F5', null, { gap: 0.5 }), K('F6', 'F6'), K('F7', 'F7'), K('F8', 'F8'),
        K('F9', 'F9', null, { gap: 0.5 }), K('F10', 'F10'), K('F11', 'F11'), K('F12', 'F12'),
        K('PrintScreen', 'PrtSc', null, { gap: 0.25 }), K('ScrollLock', 'ScrLk'), K('Pause', 'Pause'),
      ]],
    },
    {
      id: 'main', x: 0, y: 1.25,
      rows: [
        [K('Backquote', '`', '~'), ...digits, K('Minus', '-', '_'), K('Equal', '=', '+'), K('Backspace', 'Backspace', null, { w: 2 })],
        [K('Tab', 'Tab', null, { w: 1.5 }), ...'QWERTYUIOP'.split('').map(letter),
          K('BracketLeft', '[', '{'), K('BracketRight', ']', '}'), K('Backslash', '\\', '|', { w: 1.5 })],
        [K('CapsLock', 'Caps Lock', null, { w: 1.75 }), ...'ASDFGHJKL'.split('').map(letter),
          K('Semicolon', ';', ':'), K('Quote', "'", '"'), K('Enter', 'Enter', null, { w: 2.25 })],
        [K('ShiftLeft', 'Shift', null, { w: 2.25 }), ...'ZXCVBNM'.split('').map(letter),
          K('Comma', ',', '<'), K('Period', '.', '>'), K('Slash', '/', '?'), K('ShiftRight', 'Shift', null, { w: 2.75 })],
        [K('ControlLeft', 'Ctrl', null, { w: 1.25 }), K('MetaLeft', 'Win', null, { w: 1.25 }), K('AltLeft', 'Alt', null, { w: 1.25 }),
          K('Space', '', null, { w: 6.25 }),
          K('AltRight', 'Alt', null, { w: 1.25 }), K('MetaRight', 'Win', null, { w: 1.25 }),
          K('ContextMenu', 'Menu', null, { w: 1.25 }), K('ControlRight', 'Ctrl', null, { w: 1.25 })],
      ],
    },
    {
      id: 'nav', x: 15.25, y: 1.25,
      rows: [
        [K('Insert', 'Ins'), K('Home', 'Home'), K('PageUp', 'PgUp')],
        [K('Delete', 'Del'), K('End', 'End'), K('PageDown', 'PgDn')],
        [],
        [K('ArrowUp', '↑', null, { gap: 1 })],
        [K('ArrowLeft', '←'), K('ArrowDown', '↓'), K('ArrowRight', '→')],
      ],
    },
    {
      id: 'num', x: 18.5, y: 1.25,
      rows: [
        [K('NumLock', 'Num'), K('NumpadDivide', '/'), K('NumpadMultiply', '*'), K('NumpadSubtract', '-')],
        [K('Numpad7', '7'), K('Numpad8', '8'), K('Numpad9', '9'), K('NumpadAdd', '+', null, { h: 2 })],
        [K('Numpad4', '4'), K('Numpad5', '5'), K('Numpad6', '6')],
        [K('Numpad1', '1'), K('Numpad2', '2'), K('Numpad3', '3'), K('NumpadEnter', 'Enter', null, { h: 2 })],
        [K('Numpad0', '0', null, { w: 2 }), K('NumpadDecimal', '.')],
      ],
    },
  ];

  const keyCount = (sections) =>
    LAYOUT.filter((s) => sections.includes(s.id)).reduce((n, s) => n + s.rows.flat().length, 0);

  /* ký tự -> phím (chỉ cụm chữ chính, đúng phím người học bấm) */
  const CHAR = { ' ': { code: 'Space', shift: false }, '\n': { code: 'Enter', shift: false }, '\t': { code: 'Tab', shift: false } };
  LAYOUT[1].rows.flat().forEach((k) => {
    if (/^Key/.test(k.code)) {
      CHAR[k.label.toLowerCase()] = { code: k.code, shift: false };
      CHAR[k.label] = { code: k.code, shift: true };
    } else if (k.label.length === 1) {
      CHAR[k.label] = { code: k.code, shift: false };
      if (k.shift) CHAR[k.shift] = { code: k.code, shift: true };
    }
  });
  const codeFor = (ch) => (CHAR[ch] ? Object.assign({}, CHAR[ch]) : null);

  /* ngón tay phụ trách (tô màu như sách Tin học) */
  const FINGER = {};
  const setF = (f, codes) => codes.split(' ').forEach((c) => { FINGER[c] = f; });
  setF('lp', 'Backquote Digit1 Tab KeyQ CapsLock KeyA ShiftLeft KeyZ ControlLeft');
  setF('lr', 'Digit2 KeyW KeyS KeyX');
  setF('lm', 'Digit3 KeyE KeyD KeyC');
  setF('li', 'Digit4 Digit5 KeyR KeyT KeyF KeyG KeyV KeyB');
  setF('ri', 'Digit6 Digit7 KeyY KeyU KeyH KeyJ KeyN KeyM');
  setF('rm', 'Digit8 KeyI KeyK Comma');
  setF('rr', 'Digit9 KeyO KeyL Period');
  setF('rp', 'Digit0 Minus Equal Backspace KeyP BracketLeft BracketRight Backslash Semicolon Quote Enter Slash ShiftRight ControlRight');
  setF('th', 'Space AltLeft AltRight');

  /* ===== Telex (lấy từ pektruc game-chung/doan-ten-co, đã dùng trên lớp) ===== */
  const TONE_RE = /[\u0300\u0301\u0303\u0309\u0323]/g;
  const TONE_TABLE = {
    a: ['a', 'á', 'à', 'ả', 'ã', 'ạ'], 'ă': ['ă', 'ắ', 'ằ', 'ẳ', 'ẵ', 'ặ'], 'â': ['â', 'ấ', 'ầ', 'ẩ', 'ẫ', 'ậ'],
    e: ['e', 'é', 'è', 'ẻ', 'ẽ', 'ẹ'], 'ê': ['ê', 'ế', 'ề', 'ể', 'ễ', 'ệ'], i: ['i', 'í', 'ì', 'ỉ', 'ĩ', 'ị'],
    o: ['o', 'ó', 'ò', 'ỏ', 'õ', 'ọ'], 'ô': ['ô', 'ố', 'ồ', 'ổ', 'ỗ', 'ộ'], 'ơ': ['ơ', 'ớ', 'ờ', 'ở', 'ỡ', 'ợ'],
    u: ['u', 'ú', 'ù', 'ủ', 'ũ', 'ụ'], 'ư': ['ư', 'ứ', 'ừ', 'ử', 'ữ', 'ự'], y: ['y', 'ý', 'ỳ', 'ỷ', 'ỹ', 'ỵ'],
  };
  const TONE_OF = { s: 1, f: 2, r: 3, x: 4, j: 5 };
  const DECOMP = {};
  for (const b in TONE_TABLE) TONE_TABLE[b].forEach((ch, ti) => { DECOMP[ch] = [b, ti]; });
  const isV = (ch) => ch in DECOMP;
  const SPECIAL = new Set(['â', 'ă', 'ê', 'ô', 'ơ', 'ư']);

  function telexTok(seq) {
    const out = [];
    let tone = 0;
    for (const raw of seq) {
      const c = raw.toLowerCase();
      if (c in TONE_OF) {
        if (out.some(isV)) { const t = TONE_OF[c]; tone = tone === t ? 0 : t; continue; }
        out.push(c); continue;
      }
      const last = out.length ? out[out.length - 1] : '';
      if (c === 'a' && last === 'a') { out[out.length - 1] = 'â'; continue; }
      if (c === 'e' && last === 'e') { out[out.length - 1] = 'ê'; continue; }
      if (c === 'o' && last === 'o') { out[out.length - 1] = 'ô'; continue; }
      if (c === 'd' && last === 'd') { out[out.length - 1] = 'đ'; continue; }
      if (c === 'w') {
        if (last === 'a') { out[out.length - 1] = 'ă'; continue; }
        if (last === 'o') { out[out.length - 1] = 'ơ'; continue; }
        if (last === 'u') { out[out.length - 1] = 'ư'; continue; }
        out.push('ư'); continue;
      }
      out.push(c);
    }
    if (tone > 0) {
      const vs = [];
      for (let i = 0; i < out.length; i++) if (isV(out[i])) vs.push(i);
      /* u của "qu", i của "gi" là phụ âm đầu, không nhận dấu (quý, già) */
      if (vs.length >= 2 && ((out[vs[0]] === 'u' && out[vs[0] - 1] === 'q') || (out[vs[0]] === 'i' && vs[0] === 1 && out[0] === 'g'))) vs.shift();
      let vi = -1;
      if (vs.length) {
        const sps = vs.filter((i) => SPECIAL.has(out[i]));
        const endsWord = !out.slice(vs[vs.length - 1] + 1).some((c) => /\p{L}/u.test(c));
        /* chữ có mũ/móc nhận dấu; cụm ươ thì dấu vào ơ (chữ có mũ/móc đứng sau) */
        if (sps.length) vi = sps[sps.length - 1];
        else if (vs.length === 1) vi = vs[0];
        /* có phụ âm cuối: dấu vào nguyên âm cuối (toán, hoàng) */
        else if (!endsWord) vi = vs[vs.length - 1];
        /* ba nguyên âm cuối tiếng: nguyên âm giữa (ngoài) */
        else if (vs.length >= 3) vi = vs[1];
        /* hai nguyên âm cuối tiếng: oa, oe, uy theo kiểu mới (hoà, khoẻ, thuỷ), còn lại vào nguyên âm đầu (của, mía) */
        else vi = ['oa', 'oe', 'uy'].includes(out[vs[0]] + out[vs[1]]) ? vs[1] : vs[0];
      }
      if (vi >= 0) { const base = DECOMP[out[vi]][0]; out[vi] = TONE_TABLE[base][tone]; }
    }
    return out.join('');
  }
  const telex = (raw) => raw.split(' ').map(telexTok).join(' ');

  const HAT = {
    'â': ['a', 'a', 'Gõ thêm a để có chữ â'], 'ê': ['e', 'e', 'Gõ thêm e để có chữ ê'], 'ô': ['o', 'o', 'Gõ thêm o để có chữ ô'],
    'ă': ['a', 'w', 'Gõ w để có chữ ă'], 'ơ': ['o', 'w', 'Gõ w để có chữ ơ'], 'ư': ['u', 'w', 'Gõ w để có chữ ư'],
    'đ': ['d', 'd', 'Gõ thêm d để có chữ đ'],
  };
  const TONE_KEY = { '\u0301': ['s', 'dấu sắc'], '\u0300': ['f', 'dấu huyền'], '\u0309': ['r', 'dấu hỏi'], '\u0303': ['x', 'dấu ngã'], '\u0323': ['j', 'dấu nặng'] };

  /* các phím của một chữ: chữ gốc, phím mũ/móc, rồi phím dấu thanh (đánh dấu tone) */
  function keysOf(ch) {
    const d = ch.toLowerCase().normalize('NFD');
    const t = d.match(TONE_RE);
    const b = d.replace(TONE_RE, '').normalize('NFC');
    const ks = HAT[b] ? [{ k: HAT[b][0] }, { k: HAT[b][1], tip: HAT[b][2] }] : [{ k: b }];
    if (t) { const [k, n] = TONE_KEY[t[0]]; ks.push({ k, tip: 'Gõ ' + k + ' để thêm ' + n, tone: true }); }
    return ks;
  }
  const splitWords = (text) => text.normalize('NFC').split(' ');

  /* chữ -> chuỗi phím, phím dấu thanh dồn về cuối mỗi tiếng (vieetj nam) */
  function telexKeys(text) {
    const out = [];
    splitWords(text).forEach((w, wi) => {
      if (wi) out.push({ k: ' ' });
      /* dấu câu cuối tiếng (bạn. ơi,) gõ sau phím dấu thanh */
      const m = w.match(/^(.*?)([^\p{L}]*)$/u);
      let tk = null;
      [...m[1]].forEach((ch) => keysOf(ch).forEach((x) => { if (x.tone) tk = x; else out.push(x); }));
      if (tk) out.push(tk);
      [...m[2]].forEach((ch) => out.push({ k: ch }));
    });
    return out;
  }

  /* bỏ dấu thanh, giữ mũ/móc, chữ thường */
  const tl = (s) => s.normalize('NFD').replace(TONE_RE, '').normalize('NFC').toLowerCase();
  const BACK = { k: 'Backspace', tip: 'Có chữ chưa đúng, bấm Xoá để sửa nhé!' };
  const NO_IME = { k: 'Backspace', noIme: true, tip: 'Máy chưa bật gõ tiếng Việt. Bật Unikey sang chữ V rồi gõ lại nhé!' };
  /* khoá so một tiếng: chỉ chữ cái, bỏ chỗ đặt dấu nhưng giữ loại dấu (hoà = hòa, thuỷ = thủy) */
  const wordKey = (w) => {
    const d = (w || '').normalize('NFD').toLowerCase().replace(/[^\p{L}\u0300-\u036f]/gu, '');
    const t = d.match(TONE_RE);
    return d.replace(TONE_RE, '').normalize('NFC') + (t ? t[0] : '');
  };
  /* số phím đầu của seq tạo ra đúng chữ (bỏ dấu thanh); -1 nếu không có */
  function prefixLen(seq, text) {
    const want = tl(text.normalize('NFC'));
    let typed = '';
    for (let i = 0; i <= seq.length; i++) {
      if (tl(telex(typed)) === want) return i;
      if (i < seq.length) typed += seq[i].k;
    }
    return -1;
  }

  /* phím kế tiếp: tìm số phím k sao cho k phím đầu tạo ra đúng chữ đang hiện (bỏ dấu thanh);
     bỏ qua phím dấu thanh khi tiếng đó đã hiện đủ dấu (Unikey đặt dấu sớm) */
  function nextKey(target, shown) {
    const seq = telexKeys(target);
    const words = splitWords(target).map(wordKey);
    const shownWords = splitWords(shown).map(wordKey);
    let k = prefixLen(seq, shown);
    if (k < 0) {
      /* chữ hiện ra đúng là phím Telex thô (meof): máy chưa bật bộ gõ */
      const conv = telex(shown);
      return conv !== shown.toLowerCase() && prefixLen(seq, conv) >= 0 ? Object.assign({}, NO_IME) : Object.assign({}, BACK);
    }
    let wi = seq.slice(0, k).filter((x) => x.k === ' ').length;
    while (k < seq.length) {
      const x = seq[k];
      if (x.tone && shownWords[wi] === words[wi]) { k++; continue; }
      break;
    }
    if (k >= seq.length) return null;
    return Object.assign({}, seq[k]);
  }

  /* ===== Phần vẽ ===== */
  const ALL_CODES = new Set(LAYOUT.flatMap((s) => s.rows.flat()).map((k) => k.code));
  const LEFT_HAND = new Set(['lp', 'lr', 'lm', 'li']);
  const WORD_LABEL = /^[A-Za-z][a-z]+|^Caps/;

  const CSS = `
.kb{--kb-panel:#1e293b;--kb-cap:#f1f5f9;--kb-text:#0f172a;--kb-edge:#94a3b8;--kb-hint:#facc15;--kb-ok:#22c55e;--kb-bad:#ef4444;
  position:relative;width:100%;background:var(--kb-panel);border-radius:calc(var(--kb-u,40px)*.3);padding:calc(var(--kb-u,40px)*.2);
  box-sizing:border-box;user-select:none;-webkit-user-select:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent;
  font-family:system-ui,-apple-system,'Segoe UI',sans-serif}
body.light-mode .kb{--kb-panel:#cbd5e1;--kb-edge:#64748b}
.kb-box{position:relative;width:100%}
.kb-key{position:absolute;box-sizing:border-box;padding:calc(var(--kb-u,40px)*.05);cursor:pointer}
.kb-cap{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;height:100%;
  box-sizing:border-box;border-radius:calc(var(--kb-u,40px)*.14);background:var(--kb-cap);color:var(--kb-text);
  box-shadow:0 calc(var(--kb-u,40px)*.07) 0 var(--kb-edge);font-size:calc(var(--kb-u,40px)*.38);font-weight:700;line-height:1;
  transition:transform .06s,box-shadow .06s,background-color .15s;overflow:hidden;white-space:nowrap}
.kb-fingers .kb-key[data-f] .kb-cap{background-image:linear-gradient(var(--kb-f),var(--kb-f))}
.kb-key[data-f=lp]{--kb-f:#fecaca}.kb-key[data-f=lr]{--kb-f:#fed7aa}.kb-key[data-f=lm]{--kb-f:#fef08a}.kb-key[data-f=li]{--kb-f:#bbf7d0}
.kb-key[data-f=ri]{--kb-f:#bfdbfe}.kb-key[data-f=rm]{--kb-f:#ddd6fe}.kb-key[data-f=rr]{--kb-f:#fbcfe8}.kb-key[data-f=rp]{--kb-f:#a5f3fc}
.kb-key[data-f=th]{--kb-f:#e2e8f0}
.kb-word .kb-cap{font-size:calc(var(--kb-u,40px)*.22);font-weight:600}
.kb-sh{font-size:.62em;font-weight:600;opacity:.7;margin-bottom:.12em}
.kb-bump .kb-cap::after{content:'';position:absolute;bottom:16%;left:38%;width:24%;height:calc(var(--kb-u,40px)*.05);
  min-height:2px;border-radius:2px;background:currentColor;opacity:.6}
.kb-key.kb-down .kb-cap{transform:translateY(calc(var(--kb-u,40px)*.06));box-shadow:0 calc(var(--kb-u,40px)*.01) 0 var(--kb-edge);filter:brightness(.88)}
.kb-key.kb-hint .kb-cap{outline:calc(var(--kb-u,40px)*.08) solid var(--kb-hint);outline-offset:calc(var(--kb-u,40px)*-.02);animation:kb-blink .9s ease-in-out infinite}
@keyframes kb-blink{50%{outline-color:transparent;transform:scale(.94)}}
.kb-key.kb-latched .kb-cap{outline:calc(var(--kb-u,40px)*.06) solid #38bdf8}
.kb-key.kb-ok .kb-cap{background:var(--kb-ok)!important;background-image:none!important;color:#fff}
.kb-key.kb-bad .kb-cap{background:var(--kb-bad)!important;background-image:none!important;color:#fff}
.kb-key.kb-lock{cursor:default}.kb-key.kb-lock .kb-cap{opacity:.35}
@media (prefers-reduced-motion:reduce){.kb-key.kb-hint .kb-cap{animation:none}}
`;
  function injectStyle() {
    if (document.getElementById('kb-style')) return;
    const st = document.createElement('style');
    st.id = 'kb-style';
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ký tự của phím khi chạm trên màn hình */
  function touchChar(k, shift) {
    if (/^Key/.test(k.code)) return shift ? k.label : k.label.toLowerCase();
    if (k.code === 'Space') return ' ';
    if (k.code === 'Enter' || k.code === 'NumpadEnter') return '\n';
    if (k.code === 'Tab') return '\t';
    if (k.label.length === 1 && !/^Arrow/.test(k.code)) return shift && k.shift ? k.shift : k.label;
    return null;
  }

  /* Keyboard.create(el, opts) -> bàn phím
   *   opts: sections ['main'] | 'fn','main','nav','num'; fingers true (tô màu ngón); bumps true (gờ F/J);
   *         touch true (chạm phím ảo); physical true (phím thật làm phím ảo lún).
   *   key/keys nhận code ('KeyA'), ký tự ('a', '@' — tự thêm Shift tay kia) hoặc mảng.
   *   .hint(keys)         nhấp nháy phím cần bấm (thay hint cũ; null để tắt)
   *   .mark(key, 'ok'|'bad')  tô xanh/đỏ trong 600 ms
   *   .lock(keys) / .only(keys)  khoá phím / chỉ mở các phím này
   *   .clear()            bỏ hết hint, màu, khoá, Shift ảo
   *   .on('press', fn)    fn({code, char, shift, source:'physical'|'touch'}); trả về hàm gỡ
   *   .destroy()          gỡ bàn phím và mọi trình nghe
   * Phím giữ lâu (lặp) không phát press lần nữa. Chữ người chơi gõ nên đọc từ ô nhập thật (bộ gõ Unikey). */
  function create(el, opts) {
    opts = Object.assign({ sections: ['main'], fingers: true, bumps: true, touch: true, physical: true }, opts);
    injectStyle();

    const items = [];
    LAYOUT.forEach((s) => {
      if (!opts.sections.includes(s.id)) return;
      s.rows.forEach((row, ri) => {
        let x = s.x;
        row.forEach((k) => {
          x += k.gap || 0;
          items.push({ k, x, y: s.y + ri, w: k.w || 1, h: k.h || 1 });
          x += k.w || 1;
        });
      });
    });
    const minX = Math.min(...items.map((i) => i.x)), minY = Math.min(...items.map((i) => i.y));
    const W = Math.max(...items.map((i) => i.x + i.w)) - minX, H = Math.max(...items.map((i) => i.y + i.h)) - minY;

    const wrap = document.createElement('div');
    wrap.className = 'kb' + (opts.fingers ? ' kb-fingers' : '');
    const box = document.createElement('div');
    box.className = 'kb-box';
    box.style.paddingTop = (H / W) * 100 + '%';
    wrap.appendChild(box);

    const els = {};
    const keyOf = {};
    const pct = (v, t) => (v / t) * 100 + '%';
    items.forEach(({ k, x, y, w, h }) => {
      const d = document.createElement('div');
      d.className = 'kb-key' + (WORD_LABEL.test(k.label) && !/^F\d/.test(k.label) ? ' kb-word' : '') +
        (opts.bumps && (k.code === 'KeyF' || k.code === 'KeyJ') ? ' kb-bump' : '');
      d.dataset.code = k.code;
      if (FINGER[k.code]) d.dataset.f = FINGER[k.code];
      d.style.left = pct(x - minX, W); d.style.top = pct(y - minY, H);
      d.style.width = pct(w, W); d.style.height = pct(h, H);
      const cap = document.createElement('span');
      cap.className = 'kb-cap';
      if (k.shift && !/^Key/.test(k.code)) {
        const sh = document.createElement('span'); sh.className = 'kb-sh'; sh.textContent = k.shift; cap.appendChild(sh);
      }
      const lb = document.createElement('span'); lb.textContent = k.label; cap.appendChild(lb);
      d.appendChild(cap);
      box.appendChild(d);
      els[k.code] = d;
      keyOf[k.code] = k;
    });
    el.appendChild(wrap);

    /* cỡ chữ theo bề rộng: --kb-u = số px của một phím */
    const fit = () => { const cw = wrap.clientWidth; if (cw) wrap.style.setProperty('--kb-u', (cw / (W + 0.4)) + 'px'); };
    fit();
    let ro = null;
    if (typeof ResizeObserver === 'function') { ro = new ResizeObserver(fit); ro.observe(wrap); }
    else window.addEventListener('resize', fit);

    const listeners = [];
    const locked = new Set();
    const timers = new Set();
    let shiftLatched = false;
    const emit = (ev) => listeners.slice().forEach((fn) => fn(ev));
    const cls = (code, c, on) => { if (els[code]) els[code].classList.toggle(c, on); };
    const all = (c) => wrap.querySelectorAll('.' + c).forEach((n) => n.classList.remove(c));

    /* key/keys -> danh sách code; withShift: thêm Shift tay kia cho ký tự cần Shift */
    function resolve(keys, withShift) {
      const list = keys == null ? [] : Array.isArray(keys) ? keys : [keys];
      const out = [];
      list.forEach((key) => {
        if (ALL_CODES.has(key)) { out.push(key); return; }
        const c = codeFor(key);
        if (!c) return;
        out.push(c.code);
        if (c.shift && withShift) out.push(LEFT_HAND.has(FINGER[c.code]) ? 'ShiftRight' : 'ShiftLeft');
      });
      return out;
    }

    function onDown(e) {
      cls(e.code, 'kb-down', true);
      if (e.repeat || locked.has(e.code)) return;
      emit({ code: e.code, char: e.key && e.key.length === 1 ? e.key : null, shift: !!e.shiftKey, source: 'physical' });
    }
    const onUp = (e) => cls(e.code, 'kb-down', false);
    const onBlur = () => all('kb-down');
    if (opts.physical) {
      window.addEventListener('keydown', onDown);
      window.addEventListener('keyup', onUp);
      window.addEventListener('blur', onBlur);
    }

    function onPointer(e) {
      if (e.cancelable) e.preventDefault(); /* chạm chỗ nào trên bàn phím cũng giữ con trỏ trong ô nhập của game */
      const d = e.target.closest && e.target.closest('.kb-key');
      if (!d || !wrap.contains(d)) return;
      const code = d.dataset.code;
      if (locked.has(code)) return;
      d.classList.add('kb-down');
      const t = setTimeout(() => { d.classList.remove('kb-down'); timers.delete(t); }, 140);
      timers.add(t);
      if (code === 'ShiftLeft' || code === 'ShiftRight') {
        shiftLatched = !shiftLatched;
        cls('ShiftLeft', 'kb-latched', shiftLatched); cls('ShiftRight', 'kb-latched', shiftLatched);
        emit({ code, char: null, shift: shiftLatched, source: 'touch' });
        return;
      }
      const shift = shiftLatched;
      const ch = touchChar(keyOf[code], shift);
      if (ch !== null && shiftLatched) {
        shiftLatched = false;
        cls('ShiftLeft', 'kb-latched', false); cls('ShiftRight', 'kb-latched', false);
      }
      emit({ code, char: ch, shift, source: 'touch' });
    }
    if (opts.touch) wrap.addEventListener('pointerdown', onPointer);

    const api = {
      el: wrap,
      hint(keys) {
        all('kb-hint');
        resolve(keys, true).forEach((c) => cls(c, 'kb-hint', true));
        return api;
      },
      mark(key, kind) {
        const c = kind === 'bad' ? 'kb-bad' : 'kb-ok';
        resolve(key, false).forEach((code) => {
          cls(code, c, true);
          const t = setTimeout(() => { cls(code, c, false); timers.delete(t); }, 600);
          timers.add(t);
        });
        return api;
      },
      lock(keys) {
        resolve(keys, false).forEach((c) => { locked.add(c); cls(c, 'kb-lock', true); });
        return api;
      },
      only(keys) {
        locked.forEach((c) => cls(c, 'kb-lock', false));
        locked.clear();
        const keep = new Set(resolve(keys, true));
        ALL_CODES.forEach((c) => { if (!keep.has(c)) { locked.add(c); cls(c, 'kb-lock', true); } });
        return api;
      },
      clear() {
        ['kb-hint', 'kb-ok', 'kb-bad', 'kb-lock', 'kb-latched'].forEach(all);
        locked.clear();
        shiftLatched = false;
        return api;
      },
      on(type, fn) {
        if (type !== 'press') return () => {};
        listeners.push(fn);
        return () => { const i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); };
      },
      destroy() {
        window.removeEventListener('keydown', onDown);
        window.removeEventListener('keyup', onUp);
        window.removeEventListener('blur', onBlur);
        window.removeEventListener('resize', fit);
        if (ro) ro.disconnect();
        timers.forEach(clearTimeout);
        listeners.length = 0;
        wrap.remove();
      },
    };
    return api;
  }

  const Keyboard = { LAYOUT, keyCount, codeFor, FINGER, telex, telexKeys, nextKey, create };

  if (typeof module === 'object' && module.exports) module.exports = Keyboard;
  else root.Keyboard = Keyboard;
})(typeof window !== 'undefined' ? window : globalThis);
