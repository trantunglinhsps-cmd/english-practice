/* FCE Practice AI – Tổng ôn kiến thức FCE: lý thuyết theo chủ đề + bài tập áp dụng (trắc nghiệm & điền từ), chấm ngay, có giải thích.
   Dữ liệu: grammar-data.js, grammar-data-2.js (window.FCE_GRAMMAR). */
(function () {
  "use strict";

  const TOPICS = window.FCE_GRAMMAR || [];
  const NS = window.FCE_NS || "fce:";
  const store = {
    get(k, d) { try { const v = localStorage.getItem(NS + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }
  };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* **đậm**, *nghiêng*, ~~gạch~~ (sau khi đã esc) */
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/~~(.+?)~~/g, "<s>$1</s>").replace(/\*(.+?)\*/g, "<em>$1</em>");
  const XP = (n, k) => window.FCELevel ? window.FCELevel.add(n, k) : 0;
  const BADGE = id => { if (window.FCELevel) window.FCELevel.badge(id); };
  const Steps = () => window.FCESteps;
  const root = document.getElementById("grammarView");

  /* Chuẩn hoá câu trả lời: chữ thường, bỏ dấu câu, mở rộng dạng viết tắt. */
  function norm(s) {
    return " " + String(s || "").toLowerCase().replace(/[‘’`´]/g, "'").replace(/[.,!?;:"()]/g, " ")
      .replace(/\bwon't\b/g, "will not").replace(/\bcan't\b/g, "cannot").replace(/\bshan't\b/g, "shall not")
      .replace(/n't\b/g, " not").replace(/'m\b/g, " am").replace(/'re\b/g, " are").replace(/'ve\b/g, " have").replace(/'ll\b/g, " will")
      .replace(/\bcan not\b/g, "cannot").replace(/\s+/g, " ").trim();
  }
  /* Thứ tự phương án cố định theo câu (không đổi khi tải lại) nhưng đáp án không luôn ở vị trí đầu. */
  function order(n, seed) {
    const idx = Array.from({ length: n }, (_, k) => k);
    let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    for (let k = n - 1; k > 0; k--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (k + 1); [idx[k], idx[j]] = [idx[j], idx[k]]; }
    return idx;
  }
  const isMC = q => Array.isArray(q.o);
  const answerText = q => isMC(q) ? q.o[q.a] : q.a[0];

  let prog = store.get("grammarProg", {});   // { [id]: { best, last, at } }
  let cur = store.get("grammarCur", {});     // { [id]: { i, answers: [{ v, ok }] } }
  const st = { topic: null, tab: "theory", i: 0, answers: [] };
  const topicOf = id => TOPICS.find(t => t.id === id);

  function save() {
    if (!st.topic) return;
    const t = topicOf(st.topic);
    if (st.i >= t.exercises.length && st.answers.filter(Boolean).length === t.exercises.length) delete cur[st.topic];
    else cur[st.topic] = { i: st.i, answers: st.answers, at: Date.now() };
    store.set("grammarCur", cur);
  }
  const statusOf = a => a ? (a.ok ? "ok" : a.skip ? "skip" : "bad") : "";

  /* ---------- Danh sách chủ đề ---------- */
  function renderList() {
    const groups = [...new Set(TOPICS.map(t => t.group))];
    const done = TOPICS.filter(t => prog[t.id]).length;
    root.innerHTML = `<div class="page">
      <div class="page-head"><div><h1>📖 Tổng ôn kiến thức FCE</h1>
        <p class="muted">Ôn lại ngữ pháp và từ vựng hay gặp trong đề B2 First. Mỗi chủ đề có phần lý thuyết ngắn gọn (giải thích tiếng Việt, ví dụ) và ${TOPICS[0] ? TOPICS[0].exercises.length : 15} bài tập áp dụng chấm ngay, có giải thích. Đã luyện ${done}/${TOPICS.length} chủ đề.</p></div></div>
      ${groups.map(g => `<h2 class="w-h2">${g === "Ngữ pháp" ? "📐" : "📚"} ${esc(g)}</h2>
        <div class="set-grid">${TOPICS.filter(t => t.group === g).map(card).join("")}</div>`).join("")}
    </div>`;
  }
  function card(t) {
    const p = prog[t.id], c = cur[t.id], started = c && (c.i > 0 || (c.answers || []).some(Boolean));
    return `<div class="exam-card g-card"><div class="ed-row"><span class="g-ic">${t.icon}</span><span class="t">${esc(t.title)}</span></div>
      <div class="muted">${esc(t.vi)}</div>
      ${p ? `<div class="progress"><span data-css="width:${p.best}%"></span></div><div class="muted sm">Cao nhất ${p.best}% • lần gần nhất ${p.last}%</div>`
        : `<div class="muted sm">${t.theory.length} mục lý thuyết • ${t.exercises.length} bài tập • ${started ? `📌 đang làm câu ${c.i + 1}` : "chưa luyện"}</div>`}
      <div class="ed-row"><button class="btn btn-ghost" data-g="open" data-id="${t.id}" data-tab="theory">📘 Lý thuyết</button>
        <button class="btn btn-primary" data-g="open" data-id="${t.id}" data-tab="practice">✏️ ${started ? "Làm tiếp" : p ? "Luyện lại" : "Bài tập"}</button></div></div>`;
  }

  /* ---------- Trang chủ đề ---------- */
  function head(t) {
    const k = TOPICS.indexOf(t);
    return `<button class="back" data-g="list">← Tất cả chủ đề</button>
      <div class="page-head"><div><h1>${t.icon} ${esc(t.title)}</h1><p class="muted">${esc(t.group)} • ${esc(t.vi)}</p></div></div>
      <div class="g-tabs"><button class="g-tab ${st.tab === "theory" ? "on" : ""}" data-g="tab" data-tab="theory">📘 Lý thuyết</button>
        <button class="g-tab ${st.tab === "practice" ? "on" : ""}" data-g="tab" data-tab="practice">✏️ Bài tập (${t.exercises.length} câu)</button>
        <span class="g-nav">${k > 0 ? `<button class="link" data-g="open" data-id="${TOPICS[k - 1].id}" data-tab="${st.tab}">← ${esc(TOPICS[k - 1].title)}</button>` : ""}${k < TOPICS.length - 1 ? `<button class="link" data-g="open" data-id="${TOPICS[k + 1].id}" data-tab="${st.tab}">${esc(TOPICS[k + 1].title)} →</button>` : ""}</span></div>`;
  }
  function renderTheory(t) {
    root.innerHTML = `<div class="page">${head(t)}
      ${t.theory.map((s, k) => `<div class="panel g-theory"><h3>${k + 1}. ${md(s.h)}</h3>
        ${s.p ? `<p>${md(s.p)}</p>` : ""}
        ${s.list ? `<ul>${s.list.map(x => `<li>${md(x)}</li>`).join("")}</ul>` : ""}
        ${s.ex ? `<div class="g-ex">${s.ex.map(x => `<div>• ${md(x)}</div>`).join("")}</div>` : ""}</div>`).join("")}
      <div class="part-nav"><span></span><button class="btn btn-primary" data-g="tab" data-tab="practice">Làm ${t.exercises.length} bài tập áp dụng →</button></div>
    </div>`;
  }

  function renderPractice(t) {
    const total = t.exercises.length;
    if (st.i >= total) return renderSummary(t);
    const q = t.exercises[st.i], a = st.answers[st.i];
    let body;
    if (isMC(q)) {
      const ord = order(q.o.length, t.id + st.i);
      body = `<div class="opts stack g-opts">${ord.map((oi, k) => {
        const cls = a ? (oi === q.a ? " is-correct" : (a.v === oi ? " is-wrong" : "")) : "";
        return `<button class="opt${cls}" data-g="pick" data-o="${oi}" ${a ? "disabled" : ""}><span class="k">${"ABCD"[k]}</span><span>${esc(q.o[oi])}</span></button>`;
      }).join("")}</div>`;
    } else {
      body = `<div class="ed-row g-gap"><input class="input ${a ? (a.ok ? "correct" : "wrong") : ""}" id="gInput" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Gõ đáp án…" value="${a ? esc(a.v) : ""}" ${a ? "disabled" : ""}>
        ${a ? "" : `<button class="btn btn-primary" data-g="check">Kiểm tra</button>`}</div>
        ${a ? "" : `<div class="legend"><span><span class="kbd">Enter</span> kiểm tra</span><span>Chỉ điền phần còn thiếu (một hoặc vài từ).</span></div>`}`;
    }
    root.innerHTML = `<div class="page">${head(t)}
      <div class="panel">
        ${Steps().html(t.exercises.map((_, k) => statusOf(st.answers[k])), st.i, "data-g")}
        <div class="g-q">${isMC(q) ? "Chọn đáp án đúng:" : "Điền vào chỗ trống:"}</div>
        <div class="g-stem">${esc(q.q).replace(/___/g, '<span class="g-blank">_____</span>')}</div>
        ${body}
        ${a ? `<div class="feedback ${a.ok ? "ok" : "bad"}"><strong>${a.ok ? "✓ Chính xác!" : "✗ Chưa đúng."}</strong>${a.ok ? "" : ` Đáp án: <strong>${esc(answerText(q))}</strong>${!isMC(q) && q.a.length > 1 ? ` <span class="muted">(chấp nhận: ${q.a.map(esc).join(" / ")})</span>` : ""}.`}
            <span class="ex">💡 ${esc(q.ex)}</span></div>
          <div class="part-nav"><span class="ed-row">${st.i > 0 ? `<button class="btn btn-ghost" data-g="prev">← Câu trước</button>` : ""}<button class="btn btn-ghost" data-g="retry">↺ Làm lại câu này</button></span>
            <button class="btn btn-primary" data-g="next" id="gNext">${st.i + 1 < total ? "Câu tiếp theo →" : "Xem kết quả"}</button></div>`
          : `<div class="part-nav"><span class="ed-row">${st.i > 0 ? `<button class="btn btn-ghost" data-g="prev">← Câu trước</button>` : ""}<button class="btn btn-ghost" data-g="tab" data-tab="theory">📘 Xem lại lý thuyết</button></span>
            <button class="btn btn-ghost" data-g="skip">Bỏ qua</button></div>`}
      </div>
    </div>`;
    const inp = root.querySelector("#gInput"); if (inp && !a) inp.focus();
    else { const n = root.querySelector("#gNext"); if (n) n.focus({ preventScroll: true }); }
  }

  function renderSummary(t) {
    const total = t.exercises.length, right = st.answers.filter(a => a && a.ok).length, pct = Math.round(right / total * 100);
    const k = TOPICS.indexOf(t), nextT = TOPICS[k + 1];
    root.innerHTML = `<div class="page">${head(t)}
      <div class="panel">
        <h2>${pct === 100 ? "🎉" : pct >= 70 ? "👏" : "💪"} Kết quả: ${right}/${total} câu đúng (${pct}%)</h2>
        <p class="muted">${pct >= 80 ? "Bạn đã nắm chắc chủ đề này." : "Xem lại lý thuyết và các câu sai bên dưới rồi làm lại nhé."}</p>
        <div class="h-list">${t.exercises.map((q, j) => { const a = st.answers[j]; return `<div class="h-item compact" role="button" data-g="goto" data-k="${j}" title="Xem lại câu ${j + 1}">
          <div><div>${esc(q.q)}</div><div class="meta">Đáp án: ${esc(answerText(q))}${a && !a.ok ? ` • Bạn chọn: ${esc(isMC(q) ? (q.o[a.v] == null ? "(bỏ qua)" : q.o[a.v]) : (a.v || "(bỏ qua)"))}` : ""}</div></div>
          <div class="sc ${a && a.ok ? "" : "muted"}">${a ? (a.ok ? "✓" : "✗") : "–"}</div></div>`; }).join("")}</div>
        <div class="part-nav"><span class="ed-row"><button class="btn btn-ghost" data-g="restart">↺ Làm lại cả bài</button><button class="btn btn-ghost" data-g="tab" data-tab="theory">📘 Xem lại lý thuyết</button></span>
          ${nextT ? `<button class="btn btn-primary" data-g="open" data-id="${nextT.id}" data-tab="theory">Chủ đề tiếp: ${esc(nextT.title)} →</button>` : `<button class="btn btn-primary" data-g="list">Về danh sách chủ đề</button>`}</div>
      </div>
    </div>`;
  }

  function render() {
    if (!st.topic || !topicOf(st.topic)) { st.topic = null; return renderList(); }
    const t = topicOf(st.topic);
    return st.tab === "practice" ? renderPractice(t) : renderTheory(t);
  }
  const top = () => { const m = document.querySelector(".content"); if (m) m.scrollTop = 0; window.scrollTo(0, 0); };

  function open(id, tab) {
    st.topic = id; st.tab = tab || "theory";
    const c = cur[id];
    st.answers = c ? (c.answers || []).slice() : []; st.i = c ? c.i : 0;
    render(); top();
  }
  function answer(ok, v) {
    const t = topicOf(st.topic), q = t.exercises[st.i];
    st.answers[st.i] = { v, ok };
    if (ok) XP(1, "G|" + t.id + "|" + st.i);
    Steps().lock(); save(); render();
    void q;
  }
  function finishIfDone(t) {
    if (st.i < t.exercises.length) return;
    const total = t.exercises.length, right = st.answers.filter(a => a && a.ok).length, pct = Math.round(right / total * 100);
    const p = prog[t.id] || { best: 0 };
    prog[t.id] = { best: Math.max(p.best || 0, pct), last: pct, at: Date.now() }; store.set("grammarProg", prog);
    XP(5, "GS|" + t.id); if (pct === 100) BADGE("perfect");
    delete cur[t.id]; store.set("grammarCur", cur);
  }
  function go(i) {
    const t = topicOf(st.topic);
    st.i = Math.max(0, Math.min(i, t.exercises.length));
    finishIfDone(t); if (st.i < t.exercises.length) save();
    render(); top();
  }
  function checkGap() {
    const t = topicOf(st.topic), q = t.exercises[st.i], inp = root.querySelector("#gInput");
    const v = inp ? inp.value.trim() : "";
    if (!v) { if (inp) inp.focus(); return; }
    answer(q.a.some(x => norm(x) === norm(v)), v);
  }

  root.addEventListener("click", e => {
    const b = e.target.closest("[data-g]"); if (!b || b.disabled) return;
    switch (b.dataset.g) {
      case "list": st.topic = null; render(); top(); break;
      case "open": open(b.dataset.id, b.dataset.tab); break;
      case "tab": st.tab = b.dataset.tab; render(); top(); break;
      case "pick": { const t = topicOf(st.topic), q = t.exercises[st.i], o = Number(b.dataset.o); answer(o === q.a, o); break; }
      case "check": checkGap(); break;
      case "skip": st.answers[st.i] = { v: null, ok: false, skip: true }; go(st.i + 1); break;
      case "next": if (Steps().blocked(e)) break; go(st.i + 1); break;
      case "prev": go(st.i - 1); break;
      case "goto": st.tab = "practice"; go(Number(b.dataset.k)); break;
      case "retry": st.answers[st.i] = null; save(); render(); break;
      case "restart": st.answers = []; st.i = 0; save(); render(); top(); break;
    }
  });
  root.addEventListener("keydown", e => {
    if (e.key !== "Enter" || e.target.id !== "gInput" || Steps().composing(e)) return;
    e.preventDefault(); checkGap();
  });
  document.addEventListener("keydown", e => {
    if (root.hidden || !st.topic || st.tab !== "practice" || e.key !== "Enter" || e.repeat) return;
    if (e.target.closest("button, textarea, input, select, a")) return;
    const t = topicOf(st.topic); if (st.i >= t.exercises.length || !st.answers[st.i]) return;
    if (Steps().blocked(e)) return;
    e.preventDefault(); go(st.i + 1);
  });

  window.FCEGrammar = {
    render,
    stats() { return { done: TOPICS.filter(t => prog[t.id]).length, total: TOPICS.length }; }
  };
})();
