/* gv.js - trang giáo viên: bộ câu hỏi, soạn câu, mở phòng, giao bài, báo cáo. */
(function () {
  'use strict';
  const { h, goi, DAU, HINH, LOAI, vat, anh, so, ngay, nut, nutHinh, bao, loiDe, hoi, loiCau, cauTrong } = BC;
  const app = document.getElementById('app'), MON = ['Tin học', 'Toán', 'Tiếng Việt', 'Tiếng Anh', 'Khám phá', 'Khác'], LINK = location.origin + location.pathname.replace(/[^/]*$/, '');
  let sua = null, luot = 0;     // sua: bộ đang soạn {bo, doi}
  const thu = async f => { try { return await f(); } catch (e) { bao(loiDe(e), 1); if (e.ma === 'het-phien') setTimeout(() => location.reload(), 1500); } };
  const chonLop = (v, f, tat) => h('select', { onchange: e => f(+e.target.value) }, (tat ? [[-1, 'Mọi lớp']] : []).concat([[0, 'Chung'], ...[1, 2, 3, 4, 5].map(i => [i, 'Lớp ' + i])]).map(([x, t]) => h('option', { value: x, selected: x === v }, t)));
  const tenLop = l => +l ? 'Lớp ' + l : 'Chung';
  const o = (nhan, dk, ghi) => h('label.o', h('span', nhan), dk, ghi && h('small', ghi));
  const bat = (nhan, dang, f, ghi) => h('label.bat', h('input', { type: 'checkbox', checked: !!dang, onchange: e => f(e.target.checked) }), h('span', nhan, ghi && h('small', ghi)));

  function khung(muc, ...x) {
    document.body.classList.remove('chieu');
    app.replaceChildren(h('header.dau', h('a.ten', { href: '#bo' }, h('img', { src: 'icon.svg', alt: '' }), 'Bảng Con'), h('nav', [['bo', 'Bộ câu hỏi'], ['giao', 'Bài giao'], ['bao-cao', 'Báo cáo']].map(([k, t]) => h('a', { href: '#' + k, 'aria-current': k === muc ? 'page' : null }, t)), h('a', { href: '../v2/giao-vien.html' }, 'Học sinh')), h('button.tk', { type: 'button', onclick: () => Luu.moHop() }, Luu.ai.ten)), h('main', ...x)); scrollTo(0, 0);
  }

  /* ---------- danh sách bộ câu hỏi ---------- */
  async function trangBo() {
    const l = luot, { ds } = await goi('bo-ds', {}); if (l !== luot) return; let tim = '', lop = -1; const luoi = h('div.ds');
    const ve = () => { const a = ds.filter(b => (lop < 0 || +b.lop === lop) && (b.ten + ' ' + b.mon).toLowerCase().includes(tim));
      luoi.replaceChildren(...a.map(b => h('article', h('div.tt', h('h3', h('a', { href: '#sua/' + b.id }, b.ten)), h('p', [tenLop(b.lop), b.mon, b.so + ' câu'].filter(Boolean).join(', '))),
        h('div.nutds', nut('Chơi', () => moHopChoi(b.id), '', { disabled: !+b.so }), nut('Giao bài', () => hopGiao(b), 'phu', { disabled: !+b.so }), h('a.nut.phu', { href: '#sua/' + b.id }, 'Sửa'), nut('Chép', () => thu(async () => { const { bo } = await goi('bo-lay', { id: b.id }); await goi('bo-luu', { ...bo, id: 0, ten: (bo.ten + ' (bản chép)').slice(0, 80) }); di(); }), 'phu'), nutHinh(HINH.xoa, 'Xóa ' + b.ten, () => hoi('Xóa "' + b.ten + '"?', 'Báo cáo và bài đã giao vẫn giữ nguyên.', 'Xóa', async () => { await goi('bo-xoa', { id: b.id }); di(); }, true)))))); if (!a.length) luoi.append(h('p', ds.length ? 'Không có bộ nào khớp.' : 'Chưa có bộ nào. Tạo bộ mới, dán câu hỏi có sẵn, hoặc lấy một bộ mẫu bên dưới.')); };
    const cu = BC.phongDo();
    khung('bo', cu && h('div.dangdo', h('p', 'Phòng ', h('b', cu.ma), ' (' + cu.ten + ') còn đang mở.'), nut('Quay lại phòng', () => BC.moLaiPhong())),
      h('div.tieude', h('h1', 'Bộ câu hỏi'), h('div.hang', nut('Dán câu hỏi', hopDan, 'phu'), nut('Tạo bộ mới', () => { sua = { bo: { id: 0, ten: '', lop: 3, mon: 'Tin học', cau: [cauTrong('tn')] }, doi: false }; location.hash = '#sua/moi'; }))),
      ds.length > 3 && h('div.loc', h('input', { type: 'search', placeholder: 'Tìm tên bộ', 'aria-label': 'Tìm tên bộ', oninput: e => { tim = e.target.value.trim().toLowerCase(); ve(); } }), chonLop(lop, v => { lop = v; ve(); }, true)), luoi,
      h('section.mau', h('h2', 'Bộ mẫu'), h('div.hang', BC.MAU.map(m => nut(m.ten + ' (' + tenLop(m.lop).toLowerCase() + ')', () => thu(async () => { const j = await goi('bo-luu', { ...m, id: 0 }); location.hash = '#sua/' + j.id; }), 'phu')))));
    ve();
  }

  /* ---------- dán câu hỏi: văn bản hoặc bảng Excel ---------- */
  function tach(s) {
    s = s.replace(/\r/g, '').normalize('NFC'); const ra = [], loi = [];
    if (s.split('\n').filter(d => d.split('\t').length >= 3).length) {      // bảng: câu hỏi, các đáp án, cột cuối là số thứ tự đáp án đúng
      s.split('\n').forEach((d, i) => { const c = d.split('\t').map(x => x.trim().replace(/^"(.*)"$/, '$1')); while (c.length && !c[c.length - 1]) c.pop(); if (c.length < 3) return; const cuoi = c.pop(), dung = cuoi.split(/[,;\s]+/).filter(Boolean).map(x => /^[a-f]$/i.test(x) ? x.toLowerCase().charCodeAt(0) - 97 : +x - 1), da = c.slice(1).filter(Boolean).slice(0, 6); if (!dung.length || dung.some(x => !Number.isInteger(x) || !da[x])) { if (i) loi.push('Dòng ' + (i + 1)); return; } ra.push({ ...cauTrong('tn'), h: c[0], da: da.map(c => ({ c, a: '' })), dung }); });
      return { ra, loi };
    }
    s.split(/\n\s*\n/).forEach((k, i) => {
      const d = k.split('\n').map(x => x.trim()).filter(Boolean); if (!d.length) return; const h = d.shift().replace(/^(câu\s*)?\d+\s*[.:)]\s*/i, ''), da = [], dung = []; let kDung = null, gt = '';
      d.forEach(x => { let m; if ((m = /^(?:đáp án|đ\/a|đa)\s*[:.]?\s*([a-f](?:\s*[,;và ]+\s*[a-f])*)\s*$/i.exec(x))) { kDung = m[1].toLowerCase().match(/[a-f]/g).map(y => y.charCodeAt(0) - 97); return; } if ((m = /^giải thích\s*:\s*(.+)$/i.exec(x))) { gt = m[1]; return; } const sao = /^\*|\*$/.test(x); x = x.replace(/^\*\s*|\s*\*$/g, '').replace(/^[a-f]\s*[.):]\s*/i, '').replace(/^\*\s*/, ''); if (da.length < 6) { if (sao) dung.push(da.length); da.push({ c: x, a: '' }); } });
      const D = (kDung || dung).filter(x => da[x]);
      if (!da.length) { loi.push('Câu ' + (i + 1)); return; }
      if (da.length === 1) ra.push({ ...cauTrong('go'), h, da, gt }); else { const la2 = da.length === 2 && /^đúng$/i.test(da[0].c) && /^sai$/i.test(da[1].c); ra.push({ ...cauTrong(la2 ? 'ds' : 'tn'), h, da, dung: D, gt }); if (!D.length) loi.push('Câu ' + (i + 1) + ' chưa có đáp án đúng'); }
    });
    return { ra, loi };
  }
  function hopDan() {
    const t = h('textarea', { rows: 13, placeholder: 'Bộ phận nào dùng để gõ chữ?\n*Bàn phím\nMàn hình\nLoa\n\nThủ đô của Việt Nam là gì?\nHà Nội' }), kq = h('p.nho', 'Đánh dấu * trước đáp án đúng, cách mỗi câu một dòng trống. Câu chỉ có một đáp án thành câu gõ. Từ Excel thì mỗi dòng là một câu: câu hỏi, các đáp án, rồi số thứ tự đáp án đúng.');
    t.oninput = () => { const r = tach(t.value); if (t.value.trim()) kq.textContent = 'Đọc được ' + r.ra.length + ' câu.' + (r.loi.length ? ' Cần xem lại: ' + r.loi.slice(0, 5).join(', ') + '.' : ''); };
    const d = hoi('Dán câu hỏi', h('div', t, kq), 'Đưa vào', () => { const { ra } = tach(t.value); if (!ra.length) { bao('Chưa đọc được câu nào.', 1); return false; } if (sua && /^#sua/.test(location.hash)) { sua.bo.cau.push(...ra); sua.doi = true; sua.i = sua.bo.cau.length - ra.length; veSua(); } else { sua = { bo: { id: 0, ten: '', lop: 3, mon: 'Tin học', cau: ra }, doi: true }; location.hash = '#sua/moi'; } }); d.classList.add('rong');
  }

  /* ---------- soạn câu ---------- */
  async function trangSua(id) {
    const l = luot; if (id !== 'moi') { if (!sua || sua.bo.id !== +id) { const { bo } = await goi('bo-lay', { id: +id }); if (l !== luot) return; bo.id = +bo.id; bo.lop = +bo.lop; sua = { bo, doi: false }; } } else if (!sua || sua.bo.id) sua = { bo: { id: 0, ten: '', lop: 3, mon: 'Tin học', cau: [cauTrong('tn')] }, doi: false };
    sua.i = 0; veSua();
  }
  async function taiAnh(f) {
    if (!/^image\//.test(f.type)) throw Object.assign(new Error('File này không phải hình.'), { server: true });
    const b = await createImageBitmap(f).catch(() => { throw Object.assign(new Error('Không mở được hình này. Thử hình JPG hoặc PNG.'), { server: true }); }), k = Math.min(1, 960 / Math.max(b.width, b.height)), c = h('canvas'); c.width = Math.max(1, b.width * k | 0); c.height = Math.max(1, b.height * k | 0); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height);
    return (await goi('anh-len', { dl: c.toDataURL('image/jpeg', .82).split(',')[1] })).id;
  }
  const nutAnh = (x, xong, nho) => x.a ? h('div.coanh', anh(x.a, ''), nutHinh(HINH.xoa, 'Bỏ hình', () => { x.a = ''; xong(); })) : h('label.themanh' + (nho ? '.nho2' : ''), { title: 'Thêm hình' }, h('span', { svg: HINH.hinh }), !nho && 'Thêm hình', h('input', { type: 'file', accept: 'image/*', 'aria-label': 'Thêm hình', onchange: e => { const f = e.target.files[0]; if (f) thu(async () => { bao('Đang tải hình lên'); x.a = await taiAnh(f); bao('Đã thêm hình.'); xong(); }); } }));
  function veSua() {
    const { bo } = sua, C = bo.cau; sua.i = Math.max(0, Math.min(sua.i || 0, C.length - 1)); const dau = () => { sua.doi = true; nLuu.disabled = false; nLuu.textContent = 'Lưu'; };
    const luu = async () => { if (!bo.ten.trim()) { bao('Đặt tên cho bộ câu hỏi trước nhé.', 1); ten.focus(); return false; } nLuu.disabled = true; try { const j = await goi('bo-luu', { ...bo, cau: C.map(c => ({ ...c, h: c.h.normalize('NFC'), da: c.da.map(d => ({ ...d, c: d.c.normalize('NFC') })) })) }); bo.id = j.id; sua.doi = false; nLuu.textContent = 'Đã lưu'; luot++; history.replaceState(null, '', '#sua/' + j.id); return true; } catch (e) { nLuu.disabled = false; bao(loiDe(e), 1); return false; } };
    const nLuu = nut(sua.doi || !bo.id ? 'Lưu' : 'Đã lưu', luu, '', { disabled: !sua.doi && !!bo.id }), ten = h('input.tenbo', { value: bo.ten, maxlength: 80, placeholder: 'Tên bộ câu hỏi', 'aria-label': 'Tên bộ câu hỏi', oninput: e => { bo.ten = e.target.value; dau(); } });
    const ben = h('ol.dscau'), giua = h('section.cau');
    const veBen = () => { ben.replaceChildren(...C.map((c, i) => h('li', { 'aria-current': i === sua.i ? 'true' : null }, h('button', { type: 'button', onclick: () => { sua.i = i; veBen(); veCau(); } }, h('b', i + 1), h('span', c.h || 'Câu mới', h('small' + (loiCau(c) ? '.loi' : ''), loiCau(c) || LOAI[c.k])))))); };
    const doi = () => { dau(); veBen(); };
    const veCau = () => {
      const c = C[sua.i]; if (!c) return giua.replaceChildren(h('p', 'Chưa có câu nào. Bấm "Thêm câu".')); const lai = () => { doi(); veCau(); };
      const doiLoai = k => { if (k === c.k) return; const m = cauTrong(k), cu = c.da.filter(d => d.c || d.a); if (k !== 'ds' && k !== 'mo' && c.k !== 'ds' && cu.length) m.da = k === 'go' ? cu.map(d => ({ c: d.c, a: '' })) : cu.length > 1 ? cu : m.da; Object.assign(c, { k, da: m.da, dung: k === 'tn' && c.dung.every(i => m.da[i]) && c.k !== 'ds' ? c.dung : [], tg: m.tg, d: m.d }); lai(); };
      const coDung = c.k === 'tn' || c.k === 'ds', dich = (j, b) => { const [x] = c.da.splice(j, 1); c.da.splice(b, 0, x); lai(); };
      giua.replaceChildren(h('div.loai', { role: 'group', 'aria-label': 'Loại câu' }, Object.entries(LOAI).map(([k, t]) => h('button', { type: 'button', 'aria-pressed': c.k === k ? 'true' : 'false', onclick: () => doiLoai(k) }, t))),
        h('div.hoi', h('textarea', { rows: 3, maxlength: 400, placeholder: 'Câu hỏi', 'aria-label': 'Câu hỏi', value: c.h, oninput: e => { c.h = e.target.value; doi(); } }), nutAnh(c, lai)),
        c.k !== 'mo' && h('p.nho', { tn: 'Bấm dấu tích ở mỗi đáp án đúng. Nhiều đáp án đúng thì các em phải chọn đủ.', ds: 'Chọn đáp án đúng.', go: 'Ghi mọi cách viết được tính là đúng. Không phân biệt chữ hoa, chữ thường.', xep: 'Ghi theo đúng thứ tự. Khi chơi máy tự xáo.', ks: 'Không chấm đúng sai, chỉ đếm số bạn chọn.' }[c.k]),
        h('div.suada', c.da.map((d, j) => h('div', { style: '--m:' + DAU[j % 6].mau }, h('span.dau', c.k === 'xep' || c.k === 'go' ? j + 1 : { svg: DAU[j].svg }), h('input', { value: d.c, maxlength: c.k === 'go' ? 80 : 160, placeholder: 'Đáp án ' + (j + 1), 'aria-label': 'Đáp án ' + (j + 1), oninput: e => { d.c = e.target.value; doi(); } }), c.k !== 'go' && c.k !== 'ds' && nutAnh(d, lai, true),
          coDung && h('button.tich', { type: 'button', 'aria-label': 'Đáp án đúng', 'aria-pressed': c.dung.includes(j) ? 'true' : 'false', svg: HINH.dung, onclick: () => { if (c.k === 'ds') c.dung = [j]; else c.dung = c.dung.includes(j) ? c.dung.filter(x => x !== j) : [...c.dung, j].sort(); lai(); } }),
          c.k === 'xep' && j > 0 && nutHinh(HINH.len, 'Đưa lên', () => dich(j, j - 1)), c.k !== 'ds' && c.da.length > (c.k === 'go' ? 1 : 2) && nutHinh(HINH.sai, 'Bỏ đáp án ' + (j + 1), () => { c.da.splice(j, 1); c.dung = c.dung.filter(x => x !== j).map(x => x > j ? x - 1 : x); lai(); })))),
        c.k !== 'ds' && c.k !== 'mo' && c.da.length < 6 && nut('Thêm đáp án', () => { c.da.push({ c: '', a: '' }); lai(); }, 'phu'),
        h('div.chinh', o('Thời gian', h('select', { onchange: e => { c.tg = +e.target.value; doi(); } }, [...new Set([10, 15, 20, 30, 40, 60, 90, 120, 180, c.tg])].sort((a, b) => a - b).map(s => h('option', { value: s, selected: s === c.tg }, s + ' giây')))), BC.chamDuoc(c) && o('Điểm', h('select', { onchange: e => { c.d = +e.target.value; doi(); } }, [[1, 'Thường'], [2, 'Gấp đôi'], [0, 'Không tính']].map(([v, t]) => h('option', { value: v, selected: v === c.d }, t)))), c.k === 'go' && bat('Phải gõ đúng dấu', c.dau, v => { c.dau = v; doi(); })),
        o('Giải thích sau khi trả lời', h('input', { value: c.gt, maxlength: 400, placeholder: 'Không bắt buộc', oninput: e => { c.gt = e.target.value; dau(); } })),
        h('div.hang', nut('Lên trên', () => { const [x] = C.splice(sua.i, 1); C.splice(--sua.i, 0, x); doi(); veCau(); }, 'phu', { disabled: !sua.i }), nut('Xuống dưới', () => { const [x] = C.splice(sua.i, 1); C.splice(++sua.i, 0, x); doi(); veCau(); }, 'phu', { disabled: sua.i >= C.length - 1 }), nut('Nhân đôi', () => { C.splice(sua.i + 1, 0, JSON.parse(JSON.stringify(c))); sua.i++; doi(); veCau(); }, 'phu'), nut('Xóa câu', () => { C.splice(sua.i, 1); sua.i = Math.max(0, sua.i - 1); doi(); veCau(); }, 'phu xoa')));
    };
    khung('bo', h('div.dausua', ten, chonLop(bo.lop, v => { bo.lop = v; dau(); }), h('select', { 'aria-label': 'Môn', onchange: e => { bo.mon = e.target.value; dau(); } }, [...new Set([...MON, bo.mon].filter(Boolean))].map(m => h('option', { selected: m === bo.mon }, m))), h('div.hang', nut('In đề', () => inDe(bo), 'phu'), nut('Chơi', async () => { if ((sua.doi || !bo.id) && !await luu()) return; moHopChoi(bo.id); }, 'phu'), nLuu)),
      h('div.soan', h('div.ben', ben, h('div.hang', nut('Thêm câu', () => { if (C.length >= 100) return bao('Tối đa 100 câu.', 1); C.splice(sua.i + 1, 0, cauTrong('tn')); if (C.length > 1) sua.i++; doi(); veCau(); }), nut('Dán câu hỏi', hopDan, 'phu'))), giua)); veBen(); veCau();
  }
  function inDe(bo) {
    const w = h('div.in', h('h1', bo.ten || 'Đề'), h('p', 'Họ và tên: ................................................  Lớp: ............'), h('ol', bo.cau.filter(c => !loiCau(c)).map(c => { const t = c.k === 'xep' ? c.da.map((d, i) => c.da[(i + 1) % c.da.length]) : c.da; return h('li', h('p', c.h), c.a && anh(c.a, ''), c.k === 'go' || c.k === 'mo' ? h('p', '.'.repeat(90)) : h('div.lc', t.map((d, i) => h('span', c.k === 'xep' ? '.... ' : 'ABCDEF'[i] + '. ', d.c, d.a && anh(d.a, ''))))); })));
    document.body.append(w); const xong = () => { w.remove(); removeEventListener('afterprint', xong); }; addEventListener('afterprint', xong); Promise.all([...w.querySelectorAll('img')].map(i => i.decode().catch(() => {}))).then(() => print());
  }

  /* ---------- mở phòng và giao bài ---------- */
  const macDinh = () => { try { return JSON.parse(localStorage.getItem('bangcon.cd')) || {}; } catch (e) { return {}; } };
  async function moHopChoi(id) {
    const x = Object.assign({ hien: true, xaoCau: false, xaoDap: true, doi: 0, tuDong: false, docTo: true, nhac: true }, macDinh()), dat = k => v => { x[k] = v; }, cu = BC.phongDo();
    hoi('Mở phòng chơi', h('div.caidat', cu && h('p.loi', 'Phòng ' + cu.ma + ' đang mở dở sẽ bị thay bằng phòng mới.'), o('Cách chơi', h('select', { onchange: e => { x.doi = +e.target.value; } }, [[0, 'Từng em'], [2, 'Chia 2 đội'], [3, 'Chia 3 đội'], [4, 'Chia 4 đội']].map(([v, t]) => h('option', { value: v, selected: v === x.doi }, t)))),
      bat('Hiện câu hỏi trên máy của em', x.hien, dat('hien'), 'Tắt thì các em nhìn bảng lớn, máy chỉ hiện hình và màu.'), bat('Xáo thứ tự câu', x.xaoCau, dat('xaoCau')), bat('Xáo đáp án', x.xaoDap, dat('xaoDap')), bat('Đọc to câu hỏi', x.docTo, dat('docTo'), BC.coGiong() ? '' : 'Trình duyệt này chưa có giọng tiếng Việt.'), bat('Nhạc nền', x.nhac, dat('nhac')), bat('Tự sang câu', x.tuDong, dat('tuDong'))),
      'Mở phòng', async () => { localStorage.setItem('bangcon.cd', JSON.stringify(x)); const { bo } = await goi('bo-lay', { id }); sua = null; if (cu) goi('phong-dong', { ma: cu.ma }).catch(() => {}); await BC.moPhong(bo, x); });
  }
  const guiMa = (ma, ten) => { const link = LINK + '?ma=' + ma, q = qrcode(0, 'M'); q.addData(link); q.make(); hoi(ten, h('div.guima', h('p', 'Mã bài'), h('strong', ma), h('div.qr', { svg: q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }) }), h('input', { value: link, readOnly: true, 'aria-label': 'Đường dẫn', onclick: e => e.target.select() })), 'Chép đường dẫn', async () => { try { await navigator.clipboard.writeText(link); bao('Đã chép.'); } catch (e) { bao('Trình duyệt không cho chép, cô bôi đen đường dẫn rồi chép nhé.', 1); return false; } }); };
  function hopGiao(b) {
    const mai = new Date(Date.now() + 7 * 864e5); let han = h('input', { type: 'date', value: `${mai.getFullYear()}-${String(mai.getMonth() + 1).padStart(2, '0')}-${String(mai.getDate()).padStart(2, '0')}` }), cong = false, xao = true;
    hoi('Giao "' + b.ten + '"', h('div.caidat', o('Hạn làm', han, 'Hết ngày này. Để trống nếu không có hạn.'), bat('Xáo đáp án', true, v => { xao = v; }), bat('Đưa vào mục Tự luyện ở trang học sinh', false, v => { cong = v; }, 'Ai mở trang cũng thấy và làm được.')), 'Giao bài', async () => { const j = await goi('giao-tao', { bo: b.id, han: han.value ? Math.floor(new Date(han.value + 'T23:59:59').getTime() / 1000) : 0, cong, xao }); location.hash = '#giao'; setTimeout(() => guiMa(j.ma, b.ten), 300); });
  }
  async function trangGiao() {
    const l = luot, { ds } = await goi('giao-ds', {}); if (l !== luot) return; const nay = Date.now() / 1000;
    khung('giao', h('div.tieude', h('h1', 'Bài giao')), h('div.ds', ds.map(b => h('article', h('div.tt', h('h3', h('a', { href: '#g/' + b.ma }, b.ten)), h('p', 'Mã ', h('b', b.ma), ', ' + tenLop(b.lop).toLowerCase() + ', ' + b.so + ' câu. ' + (+b.han ? (+b.han < nay ? 'Hết hạn ' : 'Hạn ') + ngay(b.han) : 'Không có hạn') + (+b.cong ? '. Có trong Tự luyện' : ''))), h('p.sl', h('b', b.xong), ' lượt làm xong', +b.luot > +b.xong && ', ' + (b.luot - b.xong) + ' đang làm'),
      h('div.nutds', h('a.nut', { href: '#g/' + b.ma }, 'Kết quả'), nut('Mã và QR', () => guiMa(b.ma, b.ten), 'phu'), +b.han && +b.han < nay ? null : nut('Đóng bài', () => hoi('Đóng bài này?', 'Các em sẽ không làm được nữa. Kết quả vẫn giữ.', 'Đóng bài', async () => { await goi('giao-sua', { ma: b.ma, han: Math.floor(Date.now() / 1000) - 1, cong: 0 }); di(); }), 'phu'), nutHinh(HINH.xoa, 'Xóa ' + b.ten, () => hoi('Xóa bài "' + b.ten + '"?', 'Kết quả của ' + b.luot + ' lượt làm cũng bị xóa.', 'Xóa', async () => { await goi('giao-xoa', { ma: b.ma }); di(); }, true))))), !ds.length && h('p', 'Chưa giao bài nào. Vào Bộ câu hỏi rồi bấm "Giao bài".')));
  }

  /* ---------- báo cáo ---------- */
  async function trangBC() {
    const l = luot, { ds } = await goi('bc-ds', {}); if (l !== luot) return;
    khung('bao-cao', h('div.tieude', h('h1', 'Báo cáo')), h('div.ds', ds.map(b => h('article', h('div.tt', h('h3', h('a', { href: '#bc/' + b.id }, b.ten)), h('p', ngay(b.luc) + ', ' + b.hs + ' em')), h('p.sl', 'Đúng ', h('b', b.tile + '%')), h('div.nutds', h('a.nut', { href: '#bc/' + b.id }, 'Xem'), nutHinh(HINH.xoa, 'Xóa báo cáo', () => hoi('Xóa báo cáo này?', 'Không lấy lại được.', 'Xóa', async () => { await goi('bc-xoa', { id: b.id }); di(); }, true))))), !ds.length && h('p', 'Chơi xong một lượt thì báo cáo tự lưu ở đây.')));
  }
  const chuTL = (c, l) => !l ? '' : typeof l[0] === 'string' ? l[0] : (l[0] || []).map(i => c.da[i] ? c.da[i].c || 'Hình ' + (i + 1) : '').join(c.k === 'xep' ? ' > ' : ', ');
  async function trangCT(kieu, id) {
    const l = luot, { bc } = await goi(kieu === 'g' ? 'giao-lay' : 'bc-lay', kieu === 'g' ? { ma: id } : { id: +id }); if (l !== luot) return; const { cau, hs } = bc.dl, giao = kieu === 'g';
    const cham = cau.map((c, i) => ({ c, i, n: hs.filter(x => x.tl[i]).length, d: hs.filter(x => x.tl[i] && x.tl[i][1]).length })), T = hs.reduce((s, x) => s + x.tong, 0), D = hs.reduce((s, x) => s + x.dung, 0);
    const mau = giao ? x => x.n : () => hs.length;     // chơi trực tiếp: không trả lời tính là chưa đúng
    const kho = cham.filter(x => BC.chamDuoc(x.c) && mau(x)).map(x => ({ ...x, ti: x.d / mau(x) })).sort((a, b) => a.ti - b.ti);
    const dong = (i, c) => { const m = new Map(); hs.forEach(x => { const t = x.tl[i] && chuTL(c, x.tl[i]); if (t) { const y = m.get(t) || { n: 0, ok: x.tl[i][1] }; y.n++; m.set(t, y); } }); return h('ul.chitiet', [...m].sort((a, b) => b[1].n - a[1].n).slice(0, 12).map(([t, y]) => h('li' + (y.ok ? '.ok' : ''), y.ok && h('span.i', { svg: HINH.dung }), t, h('b', y.n)))); };
    const csv = () => { const q = s => { s = String(s ?? ''); if (/^[=+\-@\t]/.test(s) && isNaN(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }, a = [['Hạng', 'Tên', ...(giao ? [] : ['Điểm']), 'Số câu đúng', 'Số câu chấm', ...cau.map((c, i) => 'Câu ' + (i + 1) + ': ' + c.h)], ...hs.map((x, i) => [i + 1, x.ten, ...(giao ? [] : [x.diem]), x.dung, x.tong, ...cau.map((c, j) => x.tl[j] ? chuTL(c, x.tl[j]) + (x.tl[j][1] === null ? '' : x.tl[j][1] ? ' (đúng)' : ' (sai)') : '')])]; const u = URL.createObjectURL(new Blob(['\ufeff' + a.map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })); h('a', { href: u, download: 'bang-con-' + bc.ten.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.csv' }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
    khung(giao ? 'giao' : 'bao-cao', h('div.tieude', h('div', h('h1', bc.ten), h('p', (giao ? 'Mã ' + bc.ma + ', giao ' : '') + ngay(bc.luc) + ', ' + hs.length + (giao ? ' lượt' : ' em') + (T ? '. Đúng ' + Math.round(D / T * 100) + '% số câu' : ''))), h('div.hang', nut('Tải Excel (CSV)', csv, 'phu', { disabled: !hs.length }), kho.some(x => x.ti < .6) && nut('Tạo bộ ôn câu khó', () => { sua = { bo: { id: 0, ten: ('Ôn lại: ' + bc.ten).slice(0, 80), lop: +bc.lop, mon: 'Khác', cau: JSON.parse(JSON.stringify(kho.filter(x => x.ti < .6).sort((a, b) => a.i - b.i).map(x => x.c))) }, doi: true }; location.hash = '#sua/moi'; }))),
      hs.length ? [h('section', h('h2', 'Từng câu'), h('div.tungcau', cham.map(x => h('details', h('summary', h('span.stt', x.i + 1), h('span.ch', x.c.h || 'Câu hình'), BC.chamDuoc(x.c) ? [h('span.vach', h('i' + (mau(x) && x.d / mau(x) < .6 ? '.thap' : ''), { style: `width:${mau(x) ? x.d / mau(x) * 100 : 0}%` })), h('b', (mau(x) ? Math.round(x.d / mau(x) * 100) : 0) + '%')] : [h('span.vach.khong'), h('b', x.n + ' em')]), dong(x.i, x.c))))),
        h('section', h('h2', 'Từng em'), h('div.cuon', h('table', h('thead', h('tr', h('th', 'Hạng'), h('th', 'Tên'), !giao && h('th.so', 'Điểm'), h('th.so', 'Đúng'), giao && h('th', 'Lần cuối'), cau.map((_, i) => h('th.g', i + 1)))), h('tbody', hs.map((x, i) => h('tr', h('td', i + 1), h('td.ten', h('span.av', { svg: vat(x.nv).svg }), x.ten), !giao && h('td.so', so(x.diem)), h('td.so', x.dung + '/' + x.tong), giao && h('td', x.xong ? ngay(x.luc) : 'Đang làm'), cau.map((c, j) => { const t = x.tl[j]; return h('td.g' + (!t || t[1] === null ? '' : t[1] ? '.ok' : '.no'), { title: chuTL(c, t) || 'Không trả lời' }, t ? t[1] === null ? h('span', { svg: '<svg viewBox="0 0 24 24" role="img" aria-label="có trả lời"><circle cx="12" cy="12" r="4" fill="currentColor"/></svg>' }) : h('span', { svg: (t[1] ? HINH.dung : HINH.sai).replace('aria-hidden="true"', `role="img" aria-label="${t[1] ? 'đúng' : 'sai'}"`) }) : ''); })))))))] : h('p', 'Chưa có kết quả nào.'));
  }

  /* ---------- đăng nhập và chuyển trang ---------- */
  function trangVao() {
    const a = Luu.ai; document.body.classList.remove('chieu'); app.replaceChildren(h('main.canvao', h('img', { src: 'icon.svg', alt: '', width: 96, height: 96 }), h('h1', 'Bảng Con'), a.loai === 'tk' ? h('p', 'Tài khoản ' + a.ten + ' là của học sinh. Cô đăng nhập bằng tài khoản giáo viên nhé.') : h('p', Luu.che === 'server' ? 'Đăng nhập bằng tài khoản giáo viên.' : 'Không nối được máy chủ. Kiểm tra mạng rồi tải lại trang.'), nut(a.loai === 'tk' ? 'Đổi tài khoản' : 'Đăng nhập', async () => { if (a.loai === 'tk') await Luu.dangXuat().catch(e => bao(loiDe(e), 1)); Luu.moHop(); }, 'lon', { disabled: Luu.che !== 'server' }), h('a', { href: './' }, 'Trang của học sinh')));
  }
  let hashCu = '';
  async function di() {
    if (BC.dangChoi()) return; const [muc, id] = (location.hash.slice(1) || 'bo').split('/'); if (!Luu.ai.gv) return trangVao();
    if (sua && sua.doi && muc !== 'sua') { if (!confirm('Bộ câu hỏi chưa lưu. Rời đi và bỏ các thay đổi?')) { history.replaceState(null, '', hashCu); return; } sua = null; }
    hashCu = location.hash; luot++; if (muc !== 'sua') sua = null;
    await thu(() => muc === 'sua' ? trangSua(id) : muc === 'giao' ? trangGiao() : muc === 'bao-cao' ? trangBC() : muc === 'bc' || muc === 'g' ? trangCT(muc, id) : trangBo());
  }
  addEventListener('hashchange', di); addEventListener('beforeunload', e => { if ((sua && sua.doi) || (BC.dangChoi() && BC._S().p !== 'het')) e.preventDefault(); });
  BC.khiDongPhong = () => setTimeout(() => { if (!BC.dangChoi()) di(); }, 60); BC._tach = tach;
  let ai0 = null; Luu.sanSang.then(() => { ai0 = Luu.ai.id; di(); Luu.khiDoi(() => { if (Luu.ai.id !== ai0) { ai0 = Luu.ai.id; if (!BC.dangChoi()) { sua = null; di(); } } }); });
})();
