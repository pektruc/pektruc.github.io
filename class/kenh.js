/* kenh.js - đường nối giữa máy học sinh và máy cô.
 * Bắt đầu qua hộp thư trên máy chủ, rồi hai máy nối thẳng với nhau (WebRTC). Nối thẳng được thì thôi hỏi máy chủ.
 * Không nối thẳng được (mạng trường chặn) thì hộp thư chuyển tin hộ, chậm hơn khoảng một, hai giây. */
(function () {
  'use strict';
  const { goi } = BC, CHAY = !!window.RTCPeerConnection, ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };
  const nghi = ms => new Promise(r => setTimeout(r, ms));
  const gom = pc => new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); const t = setTimeout(r, 1800); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r(); } }); });
  const EP = /[?&]thu(&|$)/.test(location.search), chiThu = () => EP;     // ?thu : ép đi đường hộp thư để kiểm tra

  /* ----- phía học sinh ----- */
  function KenhHS({ ma, id, the, tu, khiTin, khiMat, nhipCho }) {
    let pc, dc, song = true, hoi = 0, lan = 0, dangHoi = false, henNoi = 0, loi = 0; const toi = { ma, id, the };
    const mo = () => dc && dc.readyState === 'open';
    async function nhan() {
      if (!song || mo() || dangHoi) return; dangHoi = true; let n = 1;
      try {
        const j = await goi('nhan', { ...toi, tu }); loi = 0; n = j.nhip;
        for (const [mid, , nd, tuoi] of j.m) { tu = Math.max(tu, mid); if (nd.k === 'an') { if (pc && nd.v === lan && pc.signalingState === 'have-local-offer') pc.setRemoteDescription({ type: 'answer', sdp: nd.s }).catch(() => {}); } else khiTin(nd, tuoi); }
      } catch (e) { if (e.ma === 'ra') { dung(); return khiMat('ra'); } if (++loi === 3) khiMat('mang'); }
      dangHoi = false; clearTimeout(hoi); if (song && !mo()) hoi = setTimeout(nhan, (pc && pc.connectionState !== 'failed' && Date.now() < henNoi ? 1000 : nhipCho()) * n * (loi ? 2 : 1));
    }
    async function noi() {
      if (!CHAY || !song || mo() || chiThu() || lan >= 4) return; const v = ++lan; henNoi = Date.now() + 12000;
      try {
        if (pc) pc.close(); const p = pc = new RTCPeerConnection(ICE), d = p.createDataChannel('bang');
        d.onopen = () => { if (p !== pc) return; dc = d; clearTimeout(hoi); gui({ k: 'hi' }); };
        d.onmessage = e => { try { khiTin(JSON.parse(e.data), 0); } catch (x) { console.error(x); } };
        const rot = () => { if (p !== pc || !song) return; const da = dc === d; dc = null; pc = null; p.close(); if (da) { lan = Math.min(lan, 2); quayLai(); setTimeout(noi, 2500); } };
        d.onclose = rot; p.onconnectionstatechange = () => { if (p.connectionState === 'failed') rot(); };
        await p.setLocalDescription(await p.createOffer()); await gom(p); if (p !== pc) return;
        await goi('gui', { ...toi, nd: { k: 'of', v, s: p.localDescription.sdp } });
      } catch (e) { if (e.ma === 'ra') { dung(); khiMat('ra'); } }
    }
    async function quayLai() {                 // rơi về hộp thư: bỏ qua thư cũ rồi xin lại tình hình
      try { tu = Math.max(tu, (await goi('lai', toi)).tu); await goi('gui', { ...toi, nd: { k: 'hi' } }); } catch (e) { if (e.ma === 'ra') { dung(); return khiMat('ra'); } }
      nhan();
    }
    async function gui(o) {
      if (mo()) { try { dc.send(JSON.stringify(o)); return true; } catch (e) {} }
      for (let i = 0; i < 4 && song; i++) { try { await goi('gui', { ...toi, nd: o }); return true; } catch (e) { if (e.ma === 'ra') { dung(); khiMat('ra'); return false; } await nghi(700 * (i + 1)); } }
      return false;
    }
    function dung() { song = false; clearTimeout(hoi); const p = pc; pc = dc = null; if (p) p.close(); }
    const thuc = () => { if (document.visibilityState !== 'visible' || !song) return; if (mo()) gui({ k: 'hi' }); else { lan = Math.min(lan, 2); quayLai(); noi(); } };
    document.addEventListener('visibilitychange', thuc);
    nhan(); noi();
    return { gui, dung() { document.removeEventListener('visibilitychange', thuc); dung(); }, get thang() { return !!mo(); }, hoiNgay() { clearTimeout(hoi); nhan(); } };
  }

  /* ----- phía cô: giữ đường nối tới từng máy, dồn thư cho máy không nối thẳng ----- */
  function KenhGV({ ma, tu, kh, khiVao, khiTin, khiDoi, khiHong, coAi, nhipCho }) {
    const M = new Map(); let song = true, hen = 0, cho = [], dangGui = false, loi = 0;
    const mo = id => { const m = M.get(id); return !!(m && m.dc && m.dc.readyState === 'open'); };
    async function tra(id, nd) {
      const cu = M.get(id); if (cu) { M.delete(id); cu.pc.close(); }
      const pc = new RTCPeerConnection(ICE), m = { pc, dc: null }; M.set(id, m);
      pc.ondatachannel = e => { const d = e.channel; const xong = () => { if (M.get(id) !== m) return; m.dc = d; khiDoi(id, true); }; d.onopen = xong; if (d.readyState === 'open') xong();
        d.onmessage = x => { if (x.data.length < 20000 && M.get(id) === m) try { khiTin(id, JSON.parse(x.data), 0); } catch (y) { console.error(y); } }; d.onclose = () => { if (M.get(id) === m) { M.delete(id); pc.close(); khiDoi(id, false); } }; };
      pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' && M.get(id) === m) { M.delete(id); pc.close(); khiDoi(id, false); } };
      try { await pc.setRemoteDescription({ type: 'offer', sdp: nd.s }); await pc.setLocalDescription(await pc.createAnswer()); await gom(pc); if (M.get(id) === m) thu(id, { k: 'an', v: nd.v, s: pc.localDescription.sdp }); } catch (e) { console.error(e); if (M.get(id) === m) M.delete(id); }
    }
    async function nhan() {
      if (!song) return; clearTimeout(hen); let n = 1;
      try {
        const j = await goi('phong-nhan', { ma, tu, kh }); n = j.nhip; if (loi > 1) khiHong(''); loi = 0;
        for (const k of j.k) { kh = Math.max(kh, k.id); khiVao(k); }
        for (const [mid, id, nd, tuoi] of j.m) { tu = Math.max(tu, mid); if (nd && nd.k === 'of') { if (CHAY && coAi(id)) tra(id, nd); } else if (nd) khiTin(id, nd, tuoi); }
      } catch (e) { if (e.ma === 'dong' || e.ma === 'het-phien' || e.ma === 'khong-quyen') { song = false; return khiHong(e.message, true); } if (++loi === 2) khiHong('Mất kết nối với máy chủ, đang thử lại. Các máy đã nối thẳng vẫn chơi bình thường.'); }
      if (song) hen = setTimeout(nhan, nhipCho() * Math.min(n, 2) * (loi ? 2 : 1));
    }
    function thu(den, nd) { cho.push([den, nd]); day(); }
    async function day() {
      if (dangGui || !cho.length || !song) return; dangGui = true; await nghi(25);
      const lo = cho.slice(0, 100); try { await goi('phong-gui', { ma, tin: lo }); cho = cho.filter(t => !lo.includes(t)); } catch (e) { if (e.server) cho = cho.filter(t => !lo.includes(t)); else await nghi(1500); }
      dangGui = false; if (cho.length) day();
    }
    // gửi cho một máy, hoặc gửi mọi máy: máy nối thẳng nhận ngay, các máy còn lại chung một thư
    function gui(id, o) { if (mo(id)) try { M.get(id).dc.send(JSON.stringify(o)); return; } catch (e) {} thu(id, o); }
    function phat(ids, o) { const s = JSON.stringify(o); let con = false; for (const id of ids) { let ok = false; if (mo(id)) try { M.get(id).dc.send(s); ok = true; } catch (e) {} if (!ok) con = true; } if (con) { cho = cho.filter(t => t[0] !== -1 || t[1].k !== o.k); thu(-1, o); } }
    nhan();
    return { gui, phat, thang: mo, cat(id) { const m = M.get(id); M.delete(id); if (m) setTimeout(() => m.pc.close(), 400); }, dung() { song = false; clearTimeout(hen); M.forEach(m => m.pc.close()); M.clear(); }, get viTri() { return { tu, kh }; }, hoiNgay: nhan };
  }
  BC.KenhHS = KenhHS; BC.KenhGV = KenhGV;
})();
