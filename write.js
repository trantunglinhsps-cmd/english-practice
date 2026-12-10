/* FCE Practice – Luyện viết câu.
   1) Dịch câu: cho câu tiếng Việt, viết câu tiếng Anh; so với nhiều đáp án chấp nhận được (bỏ qua viết tắt, dấu câu, hoa/thường).
   2) Tả tranh: nhìn ảnh, viết 1–2 câu dùng các từ cho sẵn (có từ gây nhiễu). Chấm: số từ phù hợp đã dùng, từ nhiễu, chính tả/ngữ pháp cơ bản. */
(function () {
  "use strict";

  const TR = window.FCE_WRITE_TRANSLATE || [];
  const PIC = window.FCE_WRITE_PICTURE || [];
  const RW = window.FCE_WRITE_REWRITE || [];
  const NS = window.FCE_NS || "fce:";
  const store = {
    get(k, d) { try { const v = localStorage.getItem(NS + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }
  };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const imgURL = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=70`;
  const speak = t => { if (window.FCESpeak) window.FCESpeak.speak(t); };
  const XP = (n, k) => window.FCELevel ? window.FCELevel.add(n, k) : 0;
  const BADGE = id => { if (window.FCELevel) window.FCELevel.badge(id); };


  const root = document.getElementById("sentenceView");
  const st = { mode: null, set: null, i: 0, value: "", checked: false, res: null, hint: false, results: [], answers: [], pic: null };

  /* ---------- Lưu bài đang làm dở ----------
     writeCur = { [mã bài]: { i, answers: [{ value, res, hint }] } } – mỗi bài dịch/viết lại câu nhớ riêng.
     writePicCur = { order, i, answers: [{ value, res, bank }] } – phần tả tranh. */
  let curProg = store.get("writeCur", {});
  const saveCur = () => {
    if (st.mode === "translate" && st.set) {
      st.answers[st.i] = Object.assign({}, st.answers[st.i], { value: st.value, res: st.res, hint: st.hint });
      curProg[st.set] = { i: st.i, answers: st.answers, at: Date.now() };
      store.set("writeCur", curProg);
    } else if (st.mode === "picture" && st.pic) {
      const z = st.pic;
      z.answers[z.i] = { value: z.value, res: z.res, bank: z.bank };
      store.set("writePicCur", { order: z.order, i: z.i, answers: z.answers, at: Date.now() });
    }
  };
  function loadItem(i) { // chuyển tới câu i của bài dịch/viết lại, lấy lại bài đã viết (nếu có)
    const a = st.answers[i] || {};
    Object.assign(st, { i, value: a.value || "", res: a.res || null, hint: !!a.hint });
  }
  function openSet(id, fresh) {
    const saved = !fresh && curProg[id];
    Object.assign(st, { mode: "translate", set: id, answers: saved ? saved.answers || [] : [], saved: false });
    st.results = st.answers.map(a => a && a.res ? (a.res.verdict === "ok" ? 1 : a.res.verdict === "close" ? 0.5 : 0) : undefined);
    loadItem(saved ? Math.min(saved.i || 0, curSet().items.length - 1) : 0);
    if (fresh) { delete curProg[id]; store.set("writeCur", curProg); }
  }
  let trProg = store.get("writeTr", {}), picProg = store.get("writePic", {});

  /* ---------- Chuẩn hoá & so sánh câu ---------- */
  const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
  function normT(s, dHad) {
    let x = " " + String(s).toLowerCase().replace(/[’‘`]/g, "'") + " ";
    x = x.replace(/\ba\.m\./g, "am").replace(/\bp\.m\./g, "pm").replace(/(\d)\s*(am|pm)\b/g, "$1 $2")
      .replace(/\bwon't\b/g, "will not").replace(/\bcan't\b|\bcannot\b/g, "can not").replace(/\bshan't\b/g, "shall not")
      .replace(/n't\b/g, " not").replace(/\bi'm\b/g, "i am").replace(/'re\b/g, " are").replace(/'ve\b/g, " have").replace(/'ll\b/g, " will").replace(/'d\b/g, dHad ? " had" : " would")
      .replace(/\b(he|she|it|that|there|what|who|where|here|this)'s\b/g, "$1 is")
      .replace(/\bha noi\b/g, "hanoi").replace(/\bdanang\b/g, "da nang").replace(/\bgonna\b/g, "going to")
      .replace(/\b(\w{3,})iz(e|ed|es|ing)\b/g, "$1is$2").replace(/\bpractic(e|ed|es|ing)\b/g, "practis$1")
      .replace(/[^a-z0-9\s]/g, " ");
    return x.split(/\s+/).filter(Boolean).map(w => NUM[w] ? String(NUM[w]) : w);
  }
  function lcs(a, b) {
    const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    return L;
  }
  function diff(a, b) { // a = đáp án, b = bài làm (đã chuẩn hoá)
    const L = lcs(a, b), out = []; let i = 0, j = 0;
    while (i < a.length || j < b.length) {
      if (i < a.length && j < b.length && a[i] === b[j]) { out.push({ t: "ok", w: b[j] }); i++; j++; }
      else if (j < b.length && (i >= a.length || L[i][j + 1] >= L[i + 1][j])) { out.push({ t: "bad", w: b[j] }); j++; }
      else { out.push({ t: "miss", w: a[i] }); i++; }
    }
    return { parts: out, sim: (2 * L[0][0]) / Math.max(1, a.length + b.length) };
  }
  const diffHTML = parts => parts.map((p, k) => p.t === "miss" ? `<span class="${k > 0 && parts[k - 1].t === "bad" ? "fix" : "miss"}">${esc(p.w)}</span>` : `<span class="${p.t}">${esc(p.w)}</span>`).join(" ");
  function grade(item, typed) {
    // 'd có thể là "would" hoặc "had" → thử cả hai cách hiểu
    const bs = /'d\b/.test(String(typed).replace(/’/g, "'")) ? [normT(typed), normT(typed, true)] : [normT(typed)];
    let best = null;
    item.en.forEach(ans => bs.forEach(b => { const d = diff(normT(ans), b); if (!best || d.sim > best.sim) best = Object.assign(d, { ans }); }));
    const verdict = best.sim === 1 ? "ok" : best.sim >= 0.8 ? "close" : "bad";
    return { verdict, sim: best.sim, parts: best.parts, ans: best.ans };
  }

  /* ---------- Trang chọn bài ---------- */
  function setCard(s) {
    const p = trProg[s.id];
    return `<div class="exam-card"><div class="ed-row"><span class="badge ${s.id.startsWith("rw-") ? "uoe" : "read"}">${esc(s.level)}</span><span class="t">${esc(s.title)}</span></div>
      <div class="muted">${esc(s.vi)} • ${s.items.length} câu</div>
      ${p ? `<div class="progress"><span data-css="width:${p.best}%"></span></div><div class="muted sm">Cao nhất ${p.best}% • lần gần nhất ${p.last}%</div>` : `<div class="muted sm">Chưa luyện</div>`}
      ${resumeInfo(s) ? `<div class="muted sm w-resume">📌 Đang làm dở: câu ${resumeInfo(s).i + 1}/${s.items.length}</div>
        <div class="ed-row"><button class="btn btn-primary" data-w="trStart" data-id="${s.id}">Làm tiếp</button><button class="btn btn-ghost" data-w="trStart" data-id="${s.id}" data-fresh="1">Làm lại từ đầu</button></div>`
        : `<div><button class="btn btn-primary" data-w="trStart" data-id="${s.id}" data-fresh="1">${p ? "Luyện lại" : "Bắt đầu"}</button></div>`}</div>`;
  }
  const resumeInfo = s => { const c = curProg[s.id]; return c && ((c.answers || []).some(a => a && (a.res || (a.value || "").trim())) || c.i > 0) ? c : null; };
  function resumeBanner() {
    const all = TR.concat(RW).map(s => ({ s, c: resumeInfo(s) })).filter(x => x.c).sort((a, b) => (b.c.at || 0) - (a.c.at || 0));
    const pc = store.get("writePicCur", null), picOn = pc && pc.order && pc.i < pc.order.length && (pc.i > 0 || (pc.answers || []).some(a => a && a.res));
    if (!all.length && !picOn) return "";
    const last = all[0];
    const usePic = picOn && (!last || (pc.at || 0) > (last.c.at || 0));
    return `<div class="panel w-resume-banner"><span>📌 Bạn đang làm dở <strong>${usePic ? "Tả tranh" : esc(last.s.title)}</strong> – ${usePic ? `tranh ${pc.i + 1}/${pc.order.length}` : `câu ${last.c.i + 1}/${last.s.items.length}`}.</span>
      ${usePic ? `<button class="btn btn-primary sm" data-w="picStart">Làm tiếp</button>` : `<button class="btn btn-primary sm" data-w="trStart" data-id="${last.s.id}">Làm tiếp</button>`}</div>`;
  }
  function picResume() {
    const pc = store.get("writePicCur", null);
    return pc && pc.order && pc.order.length === PIC.length && pc.i < pc.order.length && (pc.i > 0 || (pc.answers || []).some(a => a && (a.res || (a.value || "").trim()))) ? pc : null;
  }
  function renderHome() {
    const picDone = PIC.filter(p => picProg[p.img] >= 4).length;
    root.innerHTML = `<div class="page">
      <div class="page-head"><div><h1>📝 Luyện viết câu</h1><p class="muted">Luyện viết câu tiếng Anh đúng ngữ pháp: dịch câu tiếng Việt, viết lại câu và tả tranh bằng từ cho sẵn.</p></div></div>
      ${resumeBanner()}
      <h2 class="w-h2">🇻🇳 → 🇬🇧 Dịch câu</h2>
      <p class="muted">Đọc câu tiếng Việt và viết câu tiếng Anh tương ứng. Có nhiều cách viết đúng; hệ thống không tính viết tắt, dấu câu và chữ hoa.</p>
      <div class="set-grid">${TR.map(setCard).join("")}</div>
      <h2 class="w-h2">✏️ Viết lại câu</h2>
      <p class="muted">Viết lại câu sao cho nghĩa không đổi: bắt đầu bằng phần cho sẵn, hoặc dùng từ khoá in hoa (không đổi dạng từ khoá) như Use of English Part 4.</p>
      <div class="set-grid">${RW.map(setCard).join("")}</div>
      <h2 class="w-h2">🖼️ Tả tranh bằng từ cho sẵn</h2>
      <div class="exam-card w-pic-card"><div class="ed-row"><span class="badge wri">B1–B2</span><span class="t">Nhìn tranh, viết 1–2 câu</span></div>
        <div class="muted">Mỗi tranh có 8 từ gợi ý: 5 từ hợp với tranh và 3 từ gây nhiễu. Dùng ít nhất 4 từ phù hợp (được chia lại: số nhiều, V-ing…) và tránh từ không hợp với tranh. ${PIC.length} tranh.</div>
        <div class="progress"><span data-css="width:${Math.round(picDone / Math.max(1, PIC.length) * 100)}%"></span></div><div class="muted sm">Đã đạt ${picDone}/${PIC.length} tranh</div>
        ${picResume() ? `<div class="muted sm w-resume">📌 Đang làm dở: tranh ${picResume().i + 1}/${picResume().order.length}</div>
          <div class="ed-row"><button class="btn btn-primary" data-w="picStart">Làm tiếp</button><button class="btn btn-ghost" data-w="picStart" data-fresh="1">Bắt đầu lại</button></div>`
          : `<div><button class="btn btn-primary" data-w="picStart" data-fresh="1">${picDone ? "Luyện tiếp" : "Bắt đầu"}</button></div>`}</div>
    </div>`;
  }

  /* ---------- Dịch câu ---------- */
  const curSet = () => TR.concat(RW).find(s => s.id === st.set);
  const isPrefix = (a, b) => a.length <= b.length && a.every((w, k) => w === b[k]);
  const hasSeq = (need, toks) => toks.some((_, k) => need.every((w, j) => toks[k + j] === w));
  function renderTranslate() {
    const set = curSet(), total = set.items.length;
    if (st.i >= total) return renderTrSummary(set);
    const it = set.items[st.i], r = st.res;
    const vmsg = r ? { ok: "✓ Chính xác!", close: "≈ Gần đúng – xem lại phần tô màu.", bad: "✗ Chưa đúng." }[r.verdict] : "";
    root.innerHTML = `<div class="page">
      <button class="back" data-w="home">← Chọn bài khác</button>
      <div class="page-head"><div><h1>${it.q ? "✏️" : "🇻🇳 → 🇬🇧"} ${esc(set.title)}</h1><p class="muted">Trình độ ${esc(set.level)} • Câu ${st.i + 1}/${total}</p></div></div>
      <div class="panel">
        ${window.FCESteps.html(set.items.map((_, k) => { const a = st.answers[k]; return a && a.res ? (a.res.verdict === "close" ? "half" : a.res.verdict) : ""; }), st.i, "data-w")}
        ${it.q ? `<div class="w-orig"><span class="muted sm">Câu gốc</span><div class="w-vi">${esc(it.q)}</div></div>
          <div class="w-task">${it.key ? `Viết lại câu, dùng từ <span class="w-key">${esc(it.key)}</span> (không đổi dạng từ khoá).` : `Viết lại câu, bắt đầu bằng: <strong>${esc(it.start)} …</strong>`}</div>`
          : `<div class="w-vi">${esc(it.vi)}</div>`}
        ${st.hint || r ? `<div class="w-hint">💡 ${esc(it.hint)}</div>` : ""}
        <textarea class="input w-input ${r ? "w-" + r.verdict : ""}" id="wInput" rows="2" placeholder="Viết câu tiếng Anh…" spellcheck="false" ${r ? "disabled" : ""}>${esc(st.value || (!r && it.start ? it.start + " " : ""))}</textarea>
        ${r ? `<div class="feedback ${r.verdict === "bad" ? "bad" : r.verdict === "close" ? "half" : "ok"}"><strong>${vmsg}</strong> ${r.note ? esc(r.note) + " " : ""}${r.verdict !== "ok" ? `Giống đáp án gần nhất ${Math.round(r.sim * 100)}%.` : ""}
            ${r.verdict !== "ok" && st.value.trim() ? `<div class="diff w-diff">${diffHTML(r.parts)}</div><div class="muted sm">Xanh: đúng • Đỏ gạch: thừa/sai • Vàng: thiếu • Xanh đậm: từ đúng thay cho từ sai</div>` : ""}</div>
          <div class="w-answers"><strong>Đáp án tham khảo</strong>${[r.ans].concat(it.en.filter(a => a !== r.ans)).slice(0, 4).map(a => `<div>• ${esc(a)} <button class="link" data-w="say" data-text="${esc(a)}" aria-label="Nghe">🔊</button></div>`).join("")}${it.q && window.FCEViet ? window.FCEViet.html(it.q) : ""}</div>
          <div class="part-nav"><span class="ed-row">${st.i > 0 ? `<button class="btn btn-ghost" data-w="trPrev">← Câu trước</button>` : ""}<button class="btn btn-ghost" data-w="trRetry">↺ Làm lại câu này</button></span><button class="btn btn-primary" data-w="trNext" id="wNext">${st.i + 1 < total ? "Câu tiếp theo →" : "Xem kết quả"}</button></div>`
        : `<div class="ed-row w-actions">${st.i > 0 ? `<button class="btn btn-ghost" data-w="trPrev">← Câu trước</button>` : ""}<button class="btn btn-primary" data-w="trCheck">Kiểm tra</button>
            <button class="btn btn-ghost" data-w="trHint" ${st.hint ? "disabled" : ""}>💡 Gợi ý ngữ pháp</button>
            <button class="btn btn-ghost" data-w="trShow">Xem đáp án</button><span class="muted sm">Enter để kiểm tra, Enter lần nữa để sang câu sau</span></div>`}
      </div></div>`;
    const inp = root.querySelector("#wInput"); if (inp && !r) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    if (r && document.activeElement && root.contains(document.activeElement)) document.activeElement.blur();
  }
  function trCheck(show) {
    const inp = root.querySelector("#wInput"), it = curSet().items[st.i];
    st.value = inp ? inp.value : "";
    const blank = !st.value.trim() || (it.start && normT(st.value).join(" ") === normT(it.start).join(" "));
    if (!show && blank) { inp && inp.focus(); return; }
    st.res = show && blank ? { verdict: "bad", sim: 0, parts: [], ans: it.en[0] } : grade(it, st.value);
    if (show && st.res.verdict !== "ok") st.res.verdict = "bad";
    // Viết lại câu: phải bắt đầu đúng phần cho sẵn / phải có từ khoá
    if (!blank && it.start && !isPrefix(normT(it.start), normT(st.value))) { st.res.verdict = "bad"; st.res.note = `Câu phải bắt đầu bằng "${it.start}".`; }
    if (!blank && it.key && !hasSeq(normT(it.key), normT(st.value))) { st.res.verdict = "bad"; st.res.note = `Câu phải dùng từ khoá "${it.key}".`; }
    st.results[st.i] = st.res.verdict === "ok" ? 1 : st.res.verdict === "close" ? 0.5 : 0;
    if (st.res.verdict === "ok") XP(1, "T|" + st.set + "|" + st.i);
    saveCur(); if (window.FCESteps) window.FCESteps.lock();
    renderTranslate();
  }
  function renderTrSummary(set) {
    const got = st.results.reduce((a, b) => a + (b || 0), 0), pct = Math.round(got / set.items.length * 100);
    if (!st.saved) {
      const p = trProg[set.id] || { best: 0 };
      trProg[set.id] = { best: Math.max(p.best, pct), last: pct }; store.set("writeTr", trProg); st.saved = true;
      delete curProg[set.id]; store.set("writeCur", curProg);
      XP(5, "TS|" + set.id); if (pct === 100) BADGE("perfect");
    }
    root.innerHTML = `<div class="page"><button class="back" data-w="home">← Chọn bài khác</button>
      <div class="panel result-big"><div class="v">${pct}%</div><p>${got}/${set.items.length} điểm (đúng = 1, gần đúng = 0,5). ${pct >= 80 ? "Rất tốt! 🎉" : pct >= 50 ? "Khá tốt – luyện lại để nhớ cấu trúc nhé." : "Đọc lại gợi ý ngữ pháp và thử lại nhé."}</p>
        <div class="w-review">${set.items.map((it, k) => `<div class="rv-row"><span class="badge ${st.results[k] === 1 ? "read" : st.results[k] ? "uoe" : "wri"}">${st.results[k] === 1 ? "Đúng" : st.results[k] ? "Gần đúng" : "Sai"}</span><span>${esc(it.vi || it.q)}<br><span class="muted">${esc(it.en[0])}</span></span></div>`).join("")}</div>
        <div class="flash-actions"><button class="btn btn-ghost" data-w="home">Bài khác</button><button class="btn btn-primary" data-w="trStart" data-id="${set.id}">Luyện lại</button></div></div></div>`;
  }

  /* ---------- Tả tranh ---------- */
  const IRREG = { wear: ["wore", "worn"], ride: ["rode", "ridden"], take: ["took", "taken"], stand: ["stood"], drive: ["drove", "driven"], men: ["men"], television: ["tv"] };
  const wordToks = s => String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/'s\b/g, "").replace(/[^a-z\s-]/g, " ").split(/[\s-]+/).filter(Boolean);
  function uses(toks, w) {
    const stem = w.length > 3 ? w.replace(/e$/, "") : w;
    return toks.some(t => t === w || (IRREG[w] || []).includes(t) || (t.startsWith(stem) && t.length - w.length <= 5 && t.length >= w.length - 1));
  }
  function loadPic(i) { // chuyển tới tranh i, lấy lại bài đã viết và bộ từ của tranh đó
    const z = st.pic, a = (z.answers || [])[i] || {};
    z.i = i; z.value = a.value || ""; z.res = a.res || null;
    if (i < z.order.length) { const p = PIC[z.order[i]]; z.bank = a.bank && a.bank.length ? a.bank : shuffle(p.need.concat(p.extra)); }
  }
  function newPic() {
    const order = shuffle(PIC.map((_, k) => k)).sort((a, b) => (picProg[PIC[a].img] >= 4) - (picProg[PIC[b].img] >= 4));
    st.pic = { order, i: 0, value: "", res: null, bank: null, showModel: false, answers: [] };
    st.pic.bank = shuffle(PIC[order[0]].need.concat(PIC[order[0]].extra));
  }
  function picCheck(text, p) {
    const toks = wordToks(text), raw = text.trim();
    const used = p.need.filter(w => uses(toks, w)), bad = p.extra.filter(w => uses(toks, w));
    const notes = [];
    if (toks.length < 6) notes.push({ ok: false, t: "Câu hơi ngắn – hãy viết ít nhất một câu hoàn chỉnh (6 từ trở lên)." });
    if (!/^[A-Z]/.test(raw)) notes.push({ ok: false, t: "Viết hoa chữ cái đầu câu." });
    if (!/[.!?]["')]?$/.test(raw)) notes.push({ ok: false, t: "Kết thúc câu bằng dấu chấm (.)." });
    if (/\b(is|are|am)\s+(\w+\s+)?\w+ing\b|'re\s+\w+ing\b|'s\s+\w+ing\b/i.test(raw)) notes.push({ ok: true, t: "Dùng thì hiện tại tiếp diễn để tả hành động trong tranh – rất tốt." });
    else notes.push({ ok: false, t: "Gợi ý: khi tả tranh nên dùng hiện tại tiếp diễn (is/are + V-ing)." });
    try {
      const g = window.FCEGrader && window.FCEGrader.writing(raw);
      (g && g.errors || []).filter(e => !/chữ thường đầu câu/.test(e.text)).forEach(e => notes.push({ ok: false, t: `Lỗi thường gặp: "${e.text}" → ${e.fix}` }));
    } catch (e) { /* bỏ qua */ }
    const pass = used.length >= 4 && !bad.length;
    return { used, bad, notes, pass };
  }
  function renderPicture() {
    const z = st.pic;
    if (z.i >= z.order.length) {
      const done = PIC.filter(p => picProg[p.img] >= 4).length;
      root.innerHTML = `<div class="page"><button class="back" data-w="home">← Luyện viết câu</button>
        <div class="panel result-big"><div class="v">${done}/${PIC.length}</div><p>tranh đã đạt (dùng ≥ 4 từ phù hợp, không dùng từ nhiễu).</p>
        <div class="flash-actions"><button class="btn btn-ghost" data-w="home">Quay lại</button><button class="btn btn-primary" data-w="picStart" data-fresh="1">Luyện lại</button></div></div></div>`;
      return;
    }
    const p = PIC[z.order[z.i]], r = z.res;
    const chip = w => {
      let cls = "w-chip";
      if (r) { if (r.used.includes(w)) cls += " ok"; else if (r.bad.includes(w)) cls += " bad"; else if (p.extra.includes(w)) cls += " dim"; else cls += " miss"; }
      return `<button class="${cls}" data-w="chip" data-word="${esc(w)}" ${r ? "disabled" : ""}>${esc(w)}</button>`;
    };
    root.innerHTML = `<div class="page">
      <button class="back" data-w="home">← Luyện viết câu</button>
      <div class="page-head"><div><h1>🖼️ Tả tranh bằng từ cho sẵn</h1><p class="muted">Tranh ${z.i + 1}/${z.order.length}${picProg[p.img] >= 4 ? " • ✓ đã đạt trước đây" : ""}</p></div></div>
      ${window.FCESteps.html(z.order.map((_, k) => { const a = (z.answers || [])[k]; return a && a.res ? (a.res.pass ? "ok" : "bad") : ""; }), z.i, "data-w", "Tranh")}
      <div class="panel w-pic">
        <figure class="w-photo"><img src="${imgURL(p.img)}" alt="Ảnh để tả" referrerpolicy="no-referrer" loading="lazy"><figcaption class="muted sm">Không tải được ảnh – kiểm tra kết nối mạng.</figcaption></figure>
        <div class="w-side">
          <p><strong>Viết 1–2 câu tả tranh.</strong> Dùng ít nhất <strong>4</strong> từ phù hợp bên dưới (có thể chia lại: số nhiều, V-ing, quá khứ…). Có <strong>3 từ không hợp</strong> với tranh – đừng dùng chúng.</p>
          <div class="w-bank">${z.bank.map(chip).join("")}</div>
          <p class="muted sm">Bấm vào một từ để chèn vào bài viết.</p>
          <textarea class="input w-input" id="wInput" rows="3" placeholder="In the picture, …" spellcheck="false" ${r ? "disabled" : ""}>${esc(z.value)}</textarea>
          ${r ? `<div class="feedback ${r.pass ? "ok" : "bad"}"><strong>${r.pass ? "✓ Đạt!" : "✗ Chưa đạt."}</strong> Dùng ${r.used.length}/5 từ phù hợp${r.bad.length ? `; dùng ${r.bad.length} từ không hợp với tranh (${r.bad.map(esc).join(", ")})` : ""}.
              <ul class="w-notes">${r.notes.map(n => `<li class="${n.ok ? "ok" : "bad"}">${n.ok ? "✓" : "•"} ${esc(n.t)}</li>`).join("")}</ul></div>
            <div class="w-answers"><strong>Câu mẫu</strong>${p.model.map(m => `<div>• ${esc(m)} <button class="link" data-w="say" data-text="${esc(m)}" aria-label="Nghe">🔊</button></div>`).join("")}
              <div class="muted sm">Từ không hợp với tranh: ${p.extra.map(esc).join(", ")}</div>${window.FCEViet ? window.FCEViet.html(p.model) : ""}</div>
            <div class="part-nav"><span class="ed-row">${z.i > 0 ? `<button class="btn btn-ghost" data-w="picPrev">← Tranh trước</button>` : ""}<button class="btn btn-ghost" data-w="picRetry">↺ Viết lại</button></span><button class="btn btn-primary" data-w="picNext" id="wNext">${z.i + 1 < z.order.length ? "Tranh tiếp →" : "Xem kết quả"}</button></div>`
          : `<div class="ed-row w-actions">${z.i > 0 ? `<button class="btn btn-ghost" data-w="picPrev">← Tranh trước</button>` : ""}<button class="btn btn-primary" data-w="picCheck">Kiểm tra</button><button class="btn btn-ghost" data-w="picSkip">Bỏ qua</button><span class="muted sm">Ctrl/⌘ + Enter để kiểm tra</span></div>`}
        </div>
      </div></div>`;
    const inp = root.querySelector("#wInput"); if (inp && !r) inp.focus();
  }
  function insertWord(w) {
    const inp = root.querySelector("#wInput"); if (!inp) return;
    const s = inp.selectionStart != null ? inp.selectionStart : inp.value.length, e = inp.selectionEnd != null ? inp.selectionEnd : s;
    const before = inp.value.slice(0, s), after = inp.value.slice(e);
    const ins = (before && !/\s$/.test(before) ? " " : "") + w + (after && /^\S/.test(after) ? " " : "");
    inp.value = before + ins + after; st.pic.value = inp.value;
    const pos = (before + ins).length; inp.focus(); inp.setSelectionRange(pos, pos);
  }

  /* ---------- Render & sự kiện ---------- */
  function render() {
    if (st.mode === "translate" && curSet()) return renderTranslate();
    if (st.mode === "picture" && st.pic) return renderPicture();
    st.mode = null; renderHome();
  }
  function goTop() { root.scrollTop = 0; window.scrollTo(0, 0); }
  root.addEventListener("click", e => {
    const b = e.target.closest("[data-w]"); if (!b || b.disabled) return;
    switch (b.dataset.w) {
      case "home": st.mode = null; render(); goTop(); break;
      case "say": speak(b.dataset.text); break;
      case "trStart": openSet(b.dataset.id, !!b.dataset.fresh); render(); goTop(); break;
      case "trHint": st.value = (root.querySelector("#wInput") || {}).value || ""; st.hint = true; saveCur(); render(); break;
      case "trPrev": saveCur(); loadItem(Math.max(0, st.i - 1)); saveCur(); render(); goTop(); break;
      case "trRetry": st.res = null; st.results[st.i] = undefined; saveCur(); render(); break;
      case "trCheck": trCheck(false); break;
      case "trShow": trCheck(true); break;
      case "goto":
        saveCur();
        if (st.mode === "translate") loadItem(Number(b.dataset.k)); else loadPic(Number(b.dataset.k));
        saveCur(); render(); goTop(); break;
      case "trNext": if (window.FCESteps.blocked(e)) break; saveCur(); loadItem(st.i + 1); if (st.i < curSet().items.length) saveCur(); render(); goTop(); break;
      case "picStart": {
        st.mode = "picture";
        const pc = !b.dataset.fresh && picResume();
        if (pc) { st.pic = { order: pc.order, i: pc.i, answers: pc.answers || [], value: "", res: null, bank: null }; loadPic(pc.i); }
        else { newPic(); store.set("writePicCur", null); }
        render(); goTop(); break;
      }
      case "picPrev": saveCur(); loadPic(Math.max(0, st.pic.i - 1)); saveCur(); render(); goTop(); break;
      case "chip": insertWord(b.dataset.word); break;
      case "picCheck": {
        const z = st.pic, inp = root.querySelector("#wInput"), p = PIC[z.order[z.i]];
        z.value = inp.value; if (!z.value.trim()) { inp.focus(); break; }
        z.res = picCheck(z.value, p);
        if (z.res.pass) XP(2, "WP|" + p.img);
        picProg[p.img] = Math.max(picProg[p.img] || 0, z.res.bad.length ? Math.min(3, z.res.used.length) : z.res.used.length); store.set("writePic", picProg);
        saveCur(); window.FCESteps.lock(); render(); break;
      }
      case "picRetry": st.pic.res = null; saveCur(); render(); break;
      case "picSkip": case "picNext": {
        if (b.dataset.w === "picNext" && window.FCESteps.blocked(e)) break;
        const z = st.pic; saveCur(); loadPic(z.i + 1);
        if (z.i < z.order.length) saveCur(); else store.set("writePicCur", null);
        render(); goTop(); break;
      }
    }
  });
  // Lưu nháp ngay khi gõ, để tải lại trang vẫn còn câu đang viết
  let draftT = null;
  root.addEventListener("input", e => {
    if (e.target.id !== "wInput") return;
    if (st.mode === "picture" && st.pic) st.pic.value = e.target.value; else st.value = e.target.value;
    clearTimeout(draftT); draftT = setTimeout(saveCur, 400);
  });
  /* Phím Enter: lần bấm thứ nhất để chấm, phải nhả phím rồi bấm lần nữa mới sang câu sau.
     (Trước đây con trỏ nhảy sang nút "Câu tiếp theo" ngay khi chấm, nên cùng một lần bấm Enter
     – nhất là trên Safari hoặc khi giữ phím lâu – bị tính luôn là bấm nút đó → nhận xét biến mất.) */
  let enterArmed = true;
  root.addEventListener("keydown", e => {
    if (e.target.id !== "wInput" || e.key !== "Enter") return;
    if (e.isComposing || e.keyCode === 229) return; // đang gõ dấu tiếng Việt (bộ gõ đang ghép chữ)
    if (st.mode === "translate" && !e.shiftKey) { e.preventDefault(); if (e.repeat) return; enterArmed = false; trCheck(false); }
    else if (st.mode === "picture" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); if (e.repeat) return; enterArmed = false; root.querySelector('[data-w="picCheck"]').click(); }
  });
  document.addEventListener("keyup", e => { if (e.key === "Enter") enterArmed = true; });
  document.addEventListener("keydown", e => {
    if (e.key !== "Enter" || e.repeat || root.hidden || e.target.closest("input, textarea, select, button, a")) return;
    if (!enterArmed) { e.preventDefault(); return; }
    const next = st.mode === "translate" && st.res ? root.querySelector('[data-w="trNext"]') : st.mode === "picture" && st.pic && st.pic.res ? root.querySelector('[data-w="picNext"]') : null;
    if (next) { e.preventDefault(); next.click(); }
  });
  // Ảnh lỗi → ẩn ảnh, hiện dòng thông báo
  root.addEventListener("error", e => { if (e.target.tagName === "IMG") { const f = e.target.closest(".w-photo"); if (f) f.classList.add("failed"); e.target.remove(); } }, true);

  window.FCESentence = {
    render,
    stats() {
      const vals = Object.values(trProg);
      return { sets: vals.length, totalSets: TR.length + RW.length, pics: PIC.filter(p => picProg[p.img] >= 4).length, totalPics: PIC.length };
    }
  };
})();
