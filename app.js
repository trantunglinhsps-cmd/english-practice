/* FCE Practice AI – logic làm bài, chấm điểm, thi thử có giờ, lịch sử (lưu trên trình duyệt). */
(function () {
  "use strict";

  const BUILTIN = window.FCE_TESTS || [];
  let TESTS = [];
  function loadTests() {
    let custom = [];
    try { custom = JSON.parse(localStorage.getItem(window.FCE_NS + "customTests") || "[]"); } catch (e) { custom = []; }
    TESTS = BUILTIN.concat(Array.isArray(custom) ? custom.map(t => Object.assign({}, t, { custom: true })) : []);
  }
  loadTests();
  const LETTERS = ["A", "B", "C", "D", "E", "F", "G"];

  /* ---------- Storage (an toàn khi trình duyệt chặn localStorage) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }
  };

  /* ---------- State ---------- */
  const ui = store.get(window.FCE_NS + "ui", {});
  const state = {
    testId: TESTS.some(t => t.id === ui.testId) ? ui.testId : TESTS[0].id,
    partIdx: ui.partIdx || 0,
    paper: ["ruoe", "listening", "writing", "speaking"].includes(ui.paper) ? ui.paper : "ruoe",
    view: store.get(window.FCE_NS + "view", "home"),
    focusQ: null,
    sessions: store.get(window.FCE_NS + "sessions", {}),
    history: store.get(window.FCE_NS + "history", [])
  };

  const $ = sel => document.querySelector(sel);
  const el = {
    testTabs: $("#testTabs"), modeTabs: $("#modeTabs"), examModeBtn: $("#examModeBtn"), partTabs: $("#partTabs"),
    left: $("#leftPane"), right: $("#rightPane"), timer: $("#timer"), timerText: $("#timerText"),
    checkBtn: $("#checkPartBtn"), submitBtn: $("#submitBtn"), resetBtn: $("#resetBtn"),
    practiceView: $("#practiceView"), historyView: $("#historyView"), editorView: $("#editorView"), editBtn: $("#editTestBtn"),
    historyList: $("#historyList"), historyStats: $("#historyStats"),
    modal: $("#resultModal"), resultBody: $("#resultBody"), toast: $("#toast")
  };

  const test = () => TESTS.find(t => t.id === state.testId);
  const part = () => { const t = test(); if (state.partIdx >= t.parts.length) state.partIdx = 0; return t.parts[state.partIdx]; };

  function newSession(mode) {
    const s = { mode: mode || "practice", answers: {}, checked: {}, submitted: false, startedAt: Date.now() };
    if (s.mode === "exam") s.endsAt = Date.now() + test().examMinutes * 60000;
    return s;
  }
  function sess() {
    if (!state.sessions[state.testId]) state.sessions[state.testId] = newSession("practice");
    return state.sessions[state.testId];
  }
  function save() {
    store.set(window.FCE_NS + "sessions", state.sessions);
    store.set(window.FCE_NS + "ui", { testId: state.testId, partIdx: state.partIdx, paper: state.paper });
  }

  /* ---------- Chấm điểm ---------- */
  const norm = s => String(s == null ? "" : s).toLowerCase()
    .replace(/[’‘`´]/g, "'").replace(/[.,!?;:"“”]/g, " ").replace(/\s+/g, " ").trim();

  function hasAnswer(q) {
    const v = sess().answers[q.n];
    return v !== undefined && v !== null && String(v).trim() !== "";
  }
  // Câu trả lời đã chuẩn hoá; Part 4: bỏ phần đầu/cuối câu nếu học viên chép lại (vd "I'd rather…" khi đề có sẵn "I")
  function answerText(p, q) {
    let a = norm(sess().answers[q.n]);
    if (p.type === "transform") {
      const b = norm(q.before), af = norm(q.after);
      if (b && a.startsWith(b + " ")) a = a.slice(b.length + 1);
      else if (b && a.startsWith(b + "'")) a = a.slice(b.length);
      if (af && a.endsWith(" " + af)) a = a.slice(0, -af.length - 1);
    }
    return a;
  }
  function isCorrect(p, q) {
    const v = sess().answers[q.n];
    if (!hasAnswer(q)) return false;
    if (p.type === "mc-cloze" || p.type === "mc-reading") return Number(v) === q.ans;
    if (p.type === "gapped" || p.type === "matching") return v === q.ans;
    const a = answerText(p, q);
    return q.ans.some(x => norm(x) === a);
  }
  /* Part 4 chấm như Cambridge: mỗi câu 2 điểm, chia làm 2 phần (q.marks = "phần 1 | phần 2", các cách viết
     cách nhau bằng "/"). Sai cả câu nhưng đúng trọn một phần thì được 1 điểm. Quá 5 từ thì không có điểm. */
  function halfMark(p, q) {
    if (p.type !== "transform" || !q.marks || !hasAnswer(q) || p.points < 2) return false;
    const a = answerText(p, q);
    if (wordCount(a) > 5) return false;
    const [first, second] = String(q.marks).split("|").map(s => s.split("/").map(norm).filter(Boolean));
    return (first || []).some(x => a === x || a.startsWith(x + " ")) || (second || []).some(x => a === x || a.endsWith(" " + x));
  }
  function qPoints(p, q) {
    if (isCorrect(p, q)) return p.points;
    return halfMark(p, q) ? p.points / 2 : 0;
  }
  // "ok" | "half" | "bad"
  const qStatus = (p, q) => isCorrect(p, q) ? "ok" : halfMark(p, q) ? "half" : "bad";
  const STATUS_CLS = { ok: " correct", half: " partial", bad: " wrong" };
  function partScore(p) {
    let correct = 0, partial = 0, pts = 0;
    p.questions.forEach(q => {
      const s = qStatus(p, q);
      if (s === "ok") correct++; else if (s === "half") partial++;
      pts += qPoints(p, q);
    });
    return { n: p.n, section: p.section, correct, partial, total: p.questions.length, pts, max: p.questions.length * p.points };
  }

  /* ---------- Quy đổi sang thang điểm Cambridge English Scale ----------
     Mốc theo bảng quy đổi đề luyện tập B2 First của Cambridge (Reading tối đa 42, Use of English tối đa 28).
     Giữa các mốc tính nội suy tuyến tính; dưới mốc 122 kéo dài đoạn đầu (chỉ để tính trung bình,
     khi hiển thị ghi "dưới 122" vì Cambridge không báo điểm thấp hơn). */
  const SCALE = {
    READING: { max: 42, pts: [[10, 122], [16, 140], [24, 160], [37, 180], [42, 190]] },
    UOE: { max: 28, pts: [[7, 122], [11, 140], [18, 160], [24, 180], [28, 190]] },
    WRITING: { max: 40, pts: [[10, 122], [16, 140], [24, 160], [34, 180], [40, 190]] },
    LISTENING: { max: 30, pts: [[8, 122], [12, 140], [18, 160], [27, 180], [30, 190]] },
    SPEAKING: { max: 60, pts: [[14, 122], [24, 140], [36, 160], [54, 180], [60, 190]] }
  };
  function toScale(section, raw) {
    const t = SCALE[section].pts;
    if (raw < t[0][0]) return Math.round(t[0][1] - (t[0][0] - raw) * (t[1][1] - t[0][1]) / (t[1][0] - t[0][0]));
    for (let i = 1; i < t.length; i++) {
      const [x0, y0] = t[i - 1], [x1, y1] = t[i];
      if (raw <= x1) return Math.round(y0 + (raw - x0) * (y1 - y0) / (x1 - x0));
    }
    return t[t.length - 1][1];
  }
  const fmtScale = s => s == null ? "–" : s < 122 ? "dưới 122" : String(s);
  function gradeOf(score) {
    if (score == null || score < 122) return { g: "–", text: "Dưới 122 – không được báo điểm", cls: "bad" };
    if (score >= 180) return { g: "A", text: "Grade A – đạt trình độ C1", cls: "ok" };
    if (score >= 173) return { g: "B", text: "Grade B – đạt B2", cls: "ok" };
    if (score >= 160) return { g: "C", text: "Grade C – đạt B2", cls: "ok" };
    if (score >= 140) return { g: "B1", text: "Chưa đạt B2 – nhận chứng chỉ B1", cls: "mid" };
    return { g: "–", text: "122–139: chỉ có phiếu điểm, không có chứng chỉ", cls: "bad" };
  }
  /* Điểm Reading / Use of English và quy đổi. Chỉ quy đổi khi đề đủ phần và đúng thang điểm chuẩn (42 + 28). */
  function sectionScores(parts) {
    const sum = sec => parts.filter(x => x.section === sec).reduce((a, x) => ({ pts: a.pts + x.pts, max: a.max + x.max }), { pts: 0, max: 0 });
    const r = sum("READING"), u = sum("UOE");
    const standard = r.max === SCALE.READING.max && u.max === SCALE.UOE.max;
    if (standard) {
      r.scale = toScale("READING", r.pts); u.scale = toScale("UOE", u.pts);
      // Điểm tổng thật là trung bình 5 kỹ năng; ở đây chỉ có 2 kỹ năng của bài Reading & Use of English
      return { reading: r, uoe: u, overall: Math.round((r.scale + u.scale) / 2), standard };
    }
    return { reading: r, uoe: u, overall: null, standard };
  }
  const answeredCount = p => p.questions.filter(hasAnswer).length;
  const isChecked = p => sess().submitted || !!sess().checked[p.n];
  function correctText(p, q) {
    if (p.type === "mc-cloze" || p.type === "mc-reading") return LETTERS[q.ans] + " – " + q.opts[q.ans];
    if (p.type === "gapped") return q.ans + " – " + p.sentences[q.ans];
    if (p.type === "matching") { const pp = p.people.find(x => x.id === q.ans); return q.ans + " (" + pp.name + ")"; }
    return q.ans.join(" / ");
  }
  function wordCount(v) {
    const s = norm(v);
    if (!s) return 0;
    return s.split(" ").length + (s.match(/'/g) || []).length; // viết tắt (I'd, didn't) tính 2 từ
  }

  /* ---------- Helpers ---------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const range = p => p.questions[0].n + " – " + p.questions[p.questions.length - 1].n;
  const secClass = p => (p.section === "READING" ? "read" : "uoe");
  function toast(msg) {
    el.toast.textContent = msg; el.toast.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => { el.toast.hidden = true; }, 2200);
  }
  function fmtTime(sec) {
    sec = Math.max(0, Math.round(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    const mm = String(m).padStart(2, "0"), ss = String(s).padStart(2, "0");
    return h ? h + ":" + mm + ":" + ss : mm + ":" + ss;
  }

  /* ---------- Render: thanh công cụ ---------- */
  function renderTestTabs() {
    el.testTabs.innerHTML = TESTS.map(t =>
      `<button data-test="${t.id}" class="${t.id === state.testId ? "active" : ""}">${esc(t.label)}</button>`).join("") +
      `<button class="add-test" data-goto-editor title="Thêm đề mới">＋ Thêm đề</button>`;
  }
  function renderToolbar() {
    const s = sess(), p = part();
    el.examModeBtn.textContent = "Thi thử " + test().examMinutes + "p";
    el.modeTabs.querySelectorAll("button").forEach(b => b.classList.toggle("active", b.dataset.mode === s.mode));
    el.checkBtn.textContent = "Kiểm tra Part " + p.n;
    el.checkBtn.hidden = s.mode === "exam";
    el.checkBtn.disabled = isChecked(p);
    el.submitBtn.disabled = s.submitted;
    el.submitBtn.textContent = s.submitted ? "Đã nộp bài" : "Nộp toàn bộ đề";
    el.editBtn.hidden = !test().custom;
    el.timer.hidden = s.mode !== "exam";
    tick();
  }
  function renderPartTabs() {
    el.partTabs.innerHTML = test().parts.map((p, i) => {
      const done = answeredCount(p) === p.questions.length;
      const sc = isChecked(p) ? `<span class="score">${partScore(p).pts}/${partScore(p).max}đ</span>` : "";
      return `<button class="part-tab ${i === state.partIdx ? "active" : ""} ${done ? "done" : ""}" data-part="${i}">
        <span class="badge ${secClass(p)}">${p.section === "READING" ? "READING" : "UOE"}</span>
        <span>Part ${p.n}</span>
        <span class="count">${answeredCount(p)}/${p.questions.length}</span>${sc}
      </button>`;
    }).join("");
  }

  /* ---------- Render: bài đọc (bên trái) ---------- */
  function gapHTML(p, q) {
    const v = sess().answers[q.n];
    let txt = "......", cls = "gap";
    if (hasAnswer(q)) {
      cls += " filled";
      if (p.type === "mc-cloze") txt = q.opts[v];
      else if (p.type === "gapped") { txt = v + " – " + p.sentences[v]; cls += " sentence"; }
      else txt = v;
    }
    if (isChecked(p)) cls += STATUS_CLS[qStatus(p, q)];
    if (state.focusQ === q.n) cls += " focus";
    const stem = p.type === "word-formation" ? ` <span class="stem">${esc(q.stem)}</span>` : "";
    return `<button class="${cls}" data-gap="${q.n}"><span class="gn">(${q.n})</span><span class="gv">${esc(txt)}</span></button>${stem}`;
  }
  function passageHTML(p) {
    const qmap = {}; p.questions.forEach(q => { qmap[q.n] = q; });
    return p.passage.split(/\n\s*\n/).map(par =>
      "<p>" + esc(par).replace(/\[\[(\d+)\]\]/g, (m, n) => `<span class="gap-slot" data-slot="${n}">${gapHTML(p, qmap[n])}</span>`) + "</p>"
    ).join("");
  }
  function renderLeft() {
    const p = part();
    let body = "";
    if (p.type === "transform") {
      body = `<div class="tips">
          <h3>Mẹo làm Part 4</h3>
          <ul>
            <li>Giữ nguyên từ khoá in đậm, không đổi dạng.</li>
            <li>Viết từ 2 đến 5 từ (tính cả từ khoá); viết tắt như <em>didn't, I'd</em> tính là 2 từ.</li>
            <li>Mỗi câu 2 điểm; cần đúng cả ngữ pháp lẫn từ vựng.</li>
          </ul>
        </div>
        <div class="tips example">
          <h3>Ví dụ (0)</h3>
          <p data-css="margin:0 0 8px">A very friendly taxi driver drove us into town.</p>
          <span class="tr-key">DRIVEN</span>
          <p data-css="margin:0">We <strong>were driven into town by</strong> a very friendly taxi driver.</p>
        </div>`;
    } else if (p.type === "matching") {
      body = `<div class="people">${p.people.map(pp => `<div class="person"><h3><span class="letter">${pp.id}</span>${esc(pp.name)}</h3><p>${esc(pp.text)}</p></div>`).join("")}</div>`;
    } else {
      body = `<div class="passage ${p.type === "mc-reading" || p.type === "gapped" ? "prose" : ""}">${passageHTML(p)}</div>`;
    }
    el.left.innerHTML = `<div class="inner">
        <span class="part-label ${secClass(p)}">${p.section === "READING" ? "Reading" : "Use of English"} • ${esc(p.heading)} (${p.questions.length * p.points}đ)</span>
        <h1 class="passage-title">${esc(p.title)}</h1>
        ${p.subtitle ? `<p class="passage-sub">${esc(p.subtitle)}</p>` : ""}
        <p class="instructions">${esc(p.instructions)}</p>
        ${body}
      </div>`;
  }
  function updateGap(p, q) {
    const slot = el.left.querySelector(`[data-slot="${q.n}"]`);
    if (slot) slot.innerHTML = gapHTML(p, q);
  }

  /* ---------- Render: câu hỏi (bên phải) ---------- */
  const RP_TITLES = {
    "mc-cloze": "Chọn đáp án đúng",
    "open-cloze": "Điền MỘT từ vào mỗi chỗ trống",
    "word-formation": "Biến đổi từ in hoa",
    "transform": "Viết lại câu (2–5 từ)",
    "mc-reading": "Chọn đáp án đúng",
    "gapped": "Chọn câu A–G cho mỗi chỗ trống",
    "matching": "Chọn người A–D"
  };

  function feedbackHTML(p, q) {
    if (!isChecked(p)) return "";
    const st = qStatus(p, q);
    const head = st === "ok" ? "✓ Chính xác" : st === "half" ? `◐ Đúng một phần (${qPoints(p, q)}/${p.points} điểm)` : (hasAnswer(q) ? "✗ Chưa đúng" : "— Chưa trả lời");
    return `<div class="feedback ${st}"><strong>${head}.</strong> Đáp án: <strong>${esc(correctText(p, q))}</strong>${q.ex ? `<span class="ex">${esc(q.ex)}</span>` : ""}</div>`;
  }
  function optButtons(p, q, labels, stack) {
    const v = sess().answers[q.n], locked = isChecked(p);
    // Part 6: làm mờ các câu A–G đã dùng cho chỗ trống khác
    const usedSet = new Set(p.type === "gapped" ? p.questions.filter(o => o.n !== q.n).map(o => sess().answers[o.n]).filter(Boolean) : []);
    return `<div class="opts ${stack ? "stack" : ""} ${labels === null ? "letters" : ""}">` +
      (labels === null ? keysFor(p) : labels).map((lab, i) => {
        const val = labels === null ? lab : i;
        const selected = v !== undefined && String(v) === String(val);
        let cls = "opt";
        if (selected) cls += " selected";
        if (locked) {
          const right = labels === null ? val === q.ans : i === q.ans;
          if (right) cls += " is-correct"; else if (selected) cls += " is-wrong";
        }
        if (usedSet.has(val)) cls += " used";
        const inner = labels === null ? esc(lab) : `<span class="k">${LETTERS[i]}</span><span>${esc(lab)}</span>`;
        return `<button class="${cls}" data-q="${q.n}" data-v="${val}" ${locked ? "disabled" : ""}>${inner}</button>`;
      }).join("") + "</div>";
  }
  const keysFor = p => (p.type === "gapped" ? Object.keys(p.sentences) : p.people.map(x => x.id));

  function cardHTML(p, q) {
    const v = sess().answers[q.n] || "", locked = isChecked(p);
    const inputCls = "input" + (locked ? STATUS_CLS[qStatus(p, q)] : "");
    let inner = "";
    switch (p.type) {
      case "mc-cloze":
        inner = optButtons(p, q, q.opts); break;
      case "mc-reading":
        inner = `<p class="qtext">${esc(q.q)}</p>` + optButtons(p, q, q.opts, true); break;
      case "open-cloze":
        inner = `<input class="${inputCls}" data-input="${q.n}" value="${esc(v)}" placeholder="Một từ…" autocomplete="off" autocapitalize="off" spellcheck="false" ${locked ? "disabled" : ""}>`; break;
      case "word-formation":
        inner = `<div class="stem-row"><span class="muted">Từ gốc</span><span class="stem">${esc(q.stem)}</span></div>
          <input class="${inputCls}" data-input="${q.n}" value="${esc(v)}" placeholder="Dạng từ đúng…" autocomplete="off" autocapitalize="off" spellcheck="false" ${locked ? "disabled" : ""}>`; break;
      case "transform": {
        const wc = wordCount(v);
        inner = `<p class="tr-s1">${esc(q.s1)}</p><span class="tr-key">${esc(q.key)}</span>
          <div class="tr-line"><span>${esc(q.before)}</span>
            <input class="${inputCls}" data-input="${q.n}" value="${esc(v)}" placeholder="2–5 từ…" autocomplete="off" autocapitalize="off" spellcheck="false" ${locked ? "disabled" : ""}>
            <span>${esc(q.after)}</span></div>
          <div class="words ${wc && (wc < 2 || wc > 5) ? "bad" : ""}" data-wc="${q.n}">${wc ? wc + " từ" : "0 từ"} • yêu cầu 2–5 từ</div>`;
        break;
      }
      case "gapped":
        inner = optButtons(p, q, null); break;
      case "matching":
        inner = `<p class="qtext">${esc(q.q)}</p>` + optButtons(p, q, null); break;
    }
    return `<div class="qcard ${state.focusQ === q.n ? "focus" : ""}" data-card="${q.n}"><span class="qnum">Câu ${q.n}</span>${inner}${feedbackHTML(p, q)}</div>`;
  }

  function renderRight() {
    const p = part(), t = test();
    const scrollTop = el.right.scrollTop;
    let html = `<h2 class="rp-title">${RP_TITLES[p.type]} (Câu ${range(p)} • ${p.points}đ/câu)</h2>`;
    if (isChecked(p)) {
      const sc = partScore(p);
      html += `<div class="part-result"><span>Part ${p.n}: ${sc.correct}/${sc.total} câu đúng${sc.partial ? ` • ${sc.partial} câu đúng một phần` : ""}</span><span>${sc.pts}/${sc.max} điểm</span></div>`;
    }
    if (p.type === "gapped") {
      const usedSet = new Set(p.questions.map(q => sess().answers[q.n]).filter(Boolean));
      html += `<div class="sentence-bank"><h3>Các câu cho sẵn</h3>${Object.entries(p.sentences).map(([k, s]) =>
        `<div class="sb-item ${usedSet.has(k) ? "used" : ""}"><span class="letter">${k}</span><span>${esc(s)}</span></div>`).join("")}</div>`;
    }
    html += p.questions.map(q => cardHTML(p, q)).join("");
    const prev = state.partIdx > 0, next = state.partIdx < t.parts.length - 1;
    html += `<div class="part-nav">
      <button class="btn btn-ghost" data-nav="-1" ${prev ? "" : "disabled"}>← Part trước</button>
      ${next ? `<button class="btn btn-primary" data-nav="1">Part tiếp theo →</button>` : (sess().submitted ? "" : `<button class="btn btn-success" data-action="submit">Nộp toàn bộ đề</button>`)}
    </div>`;
    el.right.innerHTML = html;
    el.right.scrollTop = scrollTop;
  }

  /* ---------- Chọn bài thi: Reading & UoE / Listening / Writing / Speaking ---------- */
  const PAPER_LIST = [["ruoe", "📖", "Reading & Use of English"], ["listening", "🎧", "Listening"], ["writing", "✍️", "Writing"], ["speaking", "🗣️", "Speaking"]];
  const SK = () => window.FCESkills;
  function renderPaperTabs() {
    $("#paperTabs").innerHTML = PAPER_LIST.map(([id, ic, name]) => {
      const has = id === "ruoe" || (SK() && SK().has(state.testId, id));
      return `<button class="paper-tab ${state.paper === id ? "active" : ""} ${has ? "" : "missing"}" data-paper="${id}">${ic} ${name}${has ? "" : ' <span class="muted">(chưa có)</span>'}</button>`;
    }).join("");
  }
  $("#paperTabs").addEventListener("click", e => {
    const b = e.target.closest("[data-paper]"); if (!b) return;
    state.paper = b.dataset.paper; save(); renderPractice();
  });
  function renderPractice() {
    renderTestTabs(); renderPaperTabs();
    const ruoe = state.paper === "ruoe" || !SK();
    $("#ruoeTools").hidden = !ruoe; el.partTabs.hidden = !ruoe; $("#ruoeWorkspace").hidden = !ruoe;
    $("#skillPane").hidden = ruoe;
    if (ruoe) { if (SK()) SK().leave(); renderToolbar(); renderPartTabs(); renderLeft(); renderRight(); }
    else SK().render($("#skillPane"), state.testId, state.paper);
  }
  const VIEWS = ["home", "vocab", "dictation", "practice", "exam", "history", "editor"];
  function render() {
    if (!VIEWS.includes(state.view)) state.view = "home";
    const s = sess();
    const active = state.view === "practice" && s.mode === "exam" && !s.submitted ? "exam" : state.view;
    document.querySelectorAll(".nav-item").forEach(b => b.classList.toggle("active", b.dataset.go === active));
    VIEWS.forEach(v => { const e = document.getElementById(v + "View"); if (e) e.hidden = state.view !== v; });
    document.body.classList.remove("nav-open");
    if (state.view !== "practice" && SK()) SK().leave();
    switch (state.view) {
      case "practice": renderPractice(); break;
      case "history": renderHistory(); break;
      case "editor": if (window.FCEEditor) window.FCEEditor.render(); break;
      case "home": renderHome(); break;
      case "exam": renderExamHome(); break;
      case "vocab": if (window.FCEVocab) window.FCEVocab.render(); break;
      case "dictation": if (window.FCEDictation) window.FCEDictation.render(); break;
    }
  }
  function go(view) {
    if (state.view !== view) { state.view = view; store.set(window.FCE_NS + "view", view); }
    render();
    const main = document.querySelector(".content"); if (main) main.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  /* ---------- Trang tổng quan ---------- */
  function renderHome() {
    const h = state.history;
    const avg = h.length ? Math.round(h.reduce((a, r) => a + r.pts / r.max * 100, 0) / h.length) + "%" : "–";
    const vs = window.FCEVocab ? window.FCEVocab.stats() : { known: 0, total: 0 };
    const ds = window.FCEDictation ? window.FCEDictation.stats() : { done: 0, total: 0, avg: null };
    const hour = new Date().getHours();
    const hello = hour < 11 ? "Chào buổi sáng" : hour < 18 ? "Chào buổi chiều" : "Chào buổi tối";
    const name = (window.FCE_USER && window.FCE_USER.name) || "bạn";
    const cards = [
      ["vocab", "📚", "Học từ vựng theo chủ đề", `${vs.known}/${vs.total} từ đã thuộc`],
      ["dictation", "🎧", "Luyện Dictation", `${ds.done}/${ds.total} bài đã luyện`],
      ["practice", "📝", "Practice đề", `${TESTS.length} đề • chấm từng Part`],
      ["exam", "⏱️", "Thi thử", "Tính giờ như thi thật"]
    ];
    document.getElementById("homeView").innerHTML = `<div class="page">
      <div class="page-head"><div><h1>${hello}, ${esc(name)}!</h1><p class="muted">Hôm nay bạn muốn luyện gì?</p></div></div>
      <div class="stats">
        <div class="stat"><div class="v">${h.length}</div><div class="l">Lần nộp đề</div></div>
        <div class="stat"><div class="v">${avg}</div><div class="l">Điểm đề trung bình</div></div>
        <div class="stat"><div class="v">${vs.known}</div><div class="l">Từ vựng đã thuộc</div></div>
        <div class="stat"><div class="v">${ds.avg == null ? "–" : ds.avg + "%"}</div><div class="l">Độ chính xác dictation</div></div>
      </div>
      <div class="feature-grid">${cards.map(([v, ic, t, d]) => `<button class="feature" data-go="${v}"><span class="f-ic">${ic}</span><span class="f-t">${t}</span><span class="f-d muted">${d}</span></button>`).join("")}</div>
      <h2 class="sec-title">Bài làm gần đây</h2>
      ${h.length ? h.slice(0, 4).map(r => `<div class="h-item compact"><div><div class="t">${esc(r.testLabel)}<span class="mode-tag ${r.mode}">${r.mode === "exam" ? "THI THỬ" : "LUYỆN TẬP"}</span></div><div class="meta">${new Date(r.date).toLocaleString("vi-VN")}</div></div><div class="sc">${r.pts}/${r.max}</div></div>`).join("")
        : `<div class="empty">Chưa có bài làm nào. Bắt đầu với <button class="link" data-go="practice">Practice đề</button>.</div>`}
    </div>`;
  }

  /* ---------- Trang thi thử ---------- */
  /* Điểm mới nhất của từng kỹ năng cho một đề (lấy từ lịch sử) → điểm tổng 5 kỹ năng */
  function latestScores(testId) {
    const out = {};
    for (const r of state.history) {
      if (r.testId !== testId) continue;
      if (!r.paper) {
        if (out.reading == null && r.sec && r.sec.standard) { out.reading = r.sec.reading.scale; out.uoe = r.sec.uoe.scale; }
      } else if (out[r.paper] == null && r.scale != null) out[r.paper] = r.scale;
    }
    const keys = ["reading", "uoe", "writing", "listening", "speaking"];
    if (keys.every(k => out[k] != null)) out.overall = Math.round(keys.reduce((a, k) => a + out[k], 0) / 5);
    return out;
  }
  function renderExamHome() {
    const sk = SK();
    const cell = (label, v) => `<span class="sc-cell ${v == null ? "none" : ""}"><span>${label}</span><strong>${v == null ? "–" : fmtScale(v)}</strong></span>`;
    document.getElementById("examView").innerHTML = `<div class="page">
      <div class="page-head"><div><h1>Thi thử</h1><p class="muted">Bài thi B2 First gồm 4 bài thi, 5 kỹ năng: Reading &amp; Use of English (75 phút), Writing (80 phút), Listening (~40 phút), Speaking (~14 phút). Làm từng bài trong thời gian giới hạn; đáp án chỉ hiện sau khi nộp. Khi đủ điểm cả 5 kỹ năng, web tính điểm tổng theo thang Cambridge.</p></div></div>
      <div class="exam-grid">${TESTS.map(t => {
        const s = state.sessions[t.id];
        const running = s && s.mode === "exam" && !s.submitted && s.endsAt > Date.now();
        const nq = t.parts.reduce((a, p) => a + p.questions.length, 0);
        const sc = latestScores(t.id), g = sc.overall != null ? gradeOf(sc.overall) : null;
        const skRow = (paper, ic, name, info) => {
          if (!sk || !sk.has(t.id, paper)) return `<div class="paper-row missing"><span>${ic} ${name}</span><span class="muted">chưa có</span></div>`;
          const st = sk.status(t.id, paper);
          const run = st && st.running;
          return `<div class="paper-row"><span>${ic} ${name} <span class="muted">${info}</span>${run ? ` <span class="run-tag">Đang thi${st.left != null ? " – còn " + fmtTime(st.left) : ""}</span>` : ""}</span>
            <span>${run ? `<button class="btn btn-primary btn-sm" data-sk-resume="${t.id}:${paper}">Tiếp tục</button>` : ""}<button class="btn ${run ? "btn-ghost" : "btn-primary"} btn-sm" data-sk-start="${t.id}:${paper}">${run ? "Thi lại" : "Bắt đầu"}</button></span></div>`;
        };
        return `<div class="exam-card">
          <div class="t">${esc(t.label)}</div>
          <div class="paper-row"><span>📖 Reading &amp; Use of English <span class="muted">${nq} câu • ${t.examMinutes}p</span>${running ? ` <span class="run-tag">Đang thi – còn ${fmtTime((s.endsAt - Date.now()) / 1000)}</span>` : ""}</span>
            <span>${running ? `<button class="btn btn-primary btn-sm" data-exam-resume="${t.id}">Tiếp tục</button>` : ""}<button class="btn ${running ? "btn-ghost" : "btn-primary"} btn-sm" data-exam-start="${t.id}">${running ? "Thi lại" : "Bắt đầu"}</button></span></div>
          ${skRow("listening", "🎧", "Listening", "30 câu • 40p")}
          ${skRow("writing", "✍️", "Writing", "2 bài • 80p")}
          ${skRow("speaking", "🗣️", "Speaking", "4 phần • 14p")}
          <div class="sc-grid">${cell("Reading", sc.reading)}${cell("UoE", sc.uoe)}${cell("Writing", sc.writing)}${cell("Listening", sc.listening)}${cell("Speaking", sc.speaking)}</div>
          <div class="overall ${g ? g.cls : ""}">${g ? `Điểm tổng: <strong>${fmtScale(sc.overall)}</strong> – ${esc(g.text)}` : `<span class="muted">Hoàn thành đủ 5 kỹ năng để xem điểm tổng.</span>`}</div>
        </div>`;
      }).join("")}</div>
    </div>`;
  }
  document.getElementById("examView").addEventListener("click", e => {
    const st = e.target.closest("[data-exam-start]"), rs = e.target.closest("[data-exam-resume]");
    const sks = e.target.closest("[data-sk-start]"), skr = e.target.closest("[data-sk-resume]");
    if (sks || skr) {
      const [id, paper] = (sks || skr).dataset[sks ? "skStart" : "skResume"].split(":");
      if (sks && !SK().startExam(id, paper)) return;
      state.testId = id; state.paper = paper; save(); go("practice");
      return;
    }
    if (rs) { state.testId = rs.dataset.examResume; state.partIdx = 0; state.paper = "ruoe"; save(); go("practice"); return; }
    if (!st) return;
    state.paper = "ruoe";
    const id = st.dataset.examStart, t = TESTS.find(x => x.id === id), old = state.sessions[id];
    if (old && Object.keys(old.answers).length && !old.submitted && !confirm("Bài đang làm của " + t.label + " sẽ bị xoá. Bắt đầu thi mới?")) return;
    state.testId = id; state.partIdx = 0; state.focusQ = null;
    state.sessions[id] = newSession("exam");
    save(); go("practice");
    toast("Bắt đầu tính giờ " + t.examMinutes + " phút. Chúc bạn làm bài tốt!");
  });
  document.addEventListener("click", e => {
    const g = e.target.closest("[data-go]"); if (!g) return;
    e.preventDefault(); go(g.dataset.go);
  });
  document.getElementById("navToggle").addEventListener("click", () => document.body.classList.toggle("nav-open"));
  document.getElementById("navScrim").addEventListener("click", () => document.body.classList.remove("nav-open"));

  /* ---------- Tương tác ---------- */
  function setFocus(n, scroll) {
    state.focusQ = n;
    document.querySelectorAll(".qcard.focus, .gap.focus").forEach(x => x.classList.remove("focus"));
    const card = el.right.querySelector(`[data-card="${n}"]`);
    const gap = el.left.querySelector(`[data-gap="${n}"]`);
    if (card) card.classList.add("focus");
    if (gap) gap.classList.add("focus");
    if (scroll === "card" && card) {
      card.scrollIntoView({ behavior: "smooth", block: "center" });
      const inp = card.querySelector("input:not([disabled])");
      if (inp) setTimeout(() => inp.focus({ preventScroll: true }), 250);
    }
    if (scroll === "gap" && gap && window.innerWidth > 1000) gap.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function setAnswer(n, val) {
    const s = sess(), p = part();
    if (isChecked(p)) return;
    if (val === null || val === "") delete s.answers[n]; else s.answers[n] = val;
    save();
    const q = p.questions.find(x => x.n === n);
    updateGap(p, q);
    renderPartTabs();
  }

  el.testTabs.addEventListener("click", e => {
    if (e.target.closest("[data-goto-editor]")) { state.view = "editor"; render(); if (window.FCEEditor) window.FCEEditor.newTest(); return; }
    const b = e.target.closest("[data-test]"); if (!b) return;
    state.testId = b.dataset.test; state.partIdx = 0; state.focusQ = null; save(); render();
    el.left.scrollTop = 0; el.right.scrollTop = 0;
  });
  el.partTabs.addEventListener("click", e => {
    const b = e.target.closest("[data-part]"); if (!b) return;
    goPart(Number(b.dataset.part));
  });
  function goPart(i) {
    state.partIdx = i; state.focusQ = null; save();
    renderToolbar(); renderPartTabs(); renderLeft(); el.right.scrollTop = 0; renderRight(); el.left.scrollTop = 0;
    if (window.innerWidth <= 1000) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  el.left.addEventListener("click", e => {
    const g = e.target.closest("[data-gap]"); if (!g) return;
    setFocus(Number(g.dataset.gap), "card");
  });

  el.right.addEventListener("click", e => {
    const nav = e.target.closest("[data-nav]");
    if (nav) { goPart(state.partIdx + Number(nav.dataset.nav)); return; }
    if (e.target.closest('[data-action="submit"]')) { submitAll(); return; }
    const o = e.target.closest(".opt[data-q]");
    if (o && !o.disabled) {
      const n = Number(o.dataset.q), p = part();
      let val = o.dataset.v;
      if (p.type === "mc-cloze" || p.type === "mc-reading") val = Number(val);
      const cur = sess().answers[n];
      setAnswer(n, String(cur) === String(val) ? null : val);
      state.focusQ = n;
      renderRight();
      setFocus(n, "gap");
      return;
    }
    const card = e.target.closest("[data-card]");
    if (card) setFocus(Number(card.dataset.card), "gap");
  });
  el.right.addEventListener("input", e => {
    const inp = e.target.closest("[data-input]"); if (!inp) return;
    const n = Number(inp.dataset.input);
    setAnswer(n, inp.value);
    const wc = el.right.querySelector(`[data-wc="${n}"]`);
    if (wc) {
      const c = wordCount(inp.value);
      wc.textContent = c + " từ • yêu cầu 2–5 từ";
      wc.classList.toggle("bad", c > 0 && (c < 2 || c > 5));
    }
  });
  el.right.addEventListener("focusin", e => {
    const inp = e.target.closest("[data-input]"); if (inp) setFocus(Number(inp.dataset.input), "gap");
  });
  el.right.addEventListener("keydown", e => {
    if (e.key !== "Enter") return;
    const inp = e.target.closest("[data-input]"); if (!inp) return;
    e.preventDefault();
    const all = [...el.right.querySelectorAll("input[data-input]:not([disabled])")];
    const nx = all[all.indexOf(inp) + 1];
    if (nx) { nx.focus(); nx.scrollIntoView({ behavior: "smooth", block: "center" }); }
  });

  el.modeTabs.addEventListener("click", e => {
    const b = e.target.closest("[data-mode]"); if (!b) return;
    const mode = b.dataset.mode, s = sess();
    if (mode === s.mode) return;
    const hasWork = Object.keys(s.answers).length > 0 && !s.submitted;
    const msg = mode === "exam"
      ? `Bắt đầu thi thử ${test().examMinutes} phút? Bài đang làm của đề này sẽ được xoá, và đáp án chỉ hiện sau khi nộp bài.`
      : "Chuyển sang Luyện tập? Bài thi thử đang làm sẽ bị huỷ.";
    if ((hasWork || mode === "exam") && !confirm(msg)) return;
    state.sessions[state.testId] = newSession(mode);
    state.partIdx = 0; state.focusQ = null; save(); render();
    toast(mode === "exam" ? "Bắt đầu tính giờ. Chúc bạn làm bài tốt!" : "Đã chuyển sang chế độ Luyện tập");
  });

  el.checkBtn.addEventListener("click", () => {
    const p = part(), s = sess();
    if (isChecked(p) || s.mode === "exam") return;
    const missing = p.questions.length - answeredCount(p);
    if (missing > 0 && !confirm(`Còn ${missing} câu chưa trả lời ở Part ${p.n}. Vẫn kiểm tra?`)) return;
    s.checked[p.n] = true; save();
    const sc = partScore(p);
    renderToolbar(); renderPartTabs(); renderLeft(); renderRight();
    el.right.scrollTop = 0;
    toast(`Part ${p.n}: ${sc.correct}/${sc.total} câu đúng`);
  });

  el.submitBtn.addEventListener("click", () => submitAll());
  el.editBtn.addEventListener("click", () => { state.view = "editor"; render(); if (window.FCEEditor) window.FCEEditor.edit(state.testId); });
  el.resetBtn.addEventListener("click", () => {
    const s = sess();
    if (Object.keys(s.answers).length && !confirm("Xoá toàn bộ câu trả lời của đề này và làm lại?")) return;
    resetTest(s.mode);
  });
  function resetTest(mode) {
    state.sessions[state.testId] = newSession(mode);
    state.partIdx = 0; state.focusQ = null; save(); render();
    el.left.scrollTop = 0; el.right.scrollTop = 0;
  }

  function submitAll(auto) {
    const s = sess(), t = test();
    if (s.submitted) return;
    if (!auto) {
      const missing = t.parts.reduce((a, p) => a + p.questions.length - answeredCount(p), 0);
      const msg = missing ? `Bạn còn ${missing} câu chưa làm. Nộp bài ngay?` : "Nộp toàn bộ đề và xem kết quả?";
      if (!confirm(msg)) return;
    }
    s.submitted = true; s.finishedAt = Date.now();
    const parts = t.parts.map(partScore);
    const entry = {
      id: Date.now(), testId: t.id, testLabel: t.label, mode: s.mode, date: s.finishedAt,
      durationSec: Math.round((s.finishedAt - s.startedAt) / 1000),
      pts: parts.reduce((a, x) => a + x.pts, 0), max: parts.reduce((a, x) => a + x.max, 0),
      correct: parts.reduce((a, x) => a + x.correct, 0), total: parts.reduce((a, x) => a + x.total, 0),
      parts, sec: sectionScores(parts)
    };
    state.history.unshift(entry);
    state.history = state.history.slice(0, 200);
    store.set(window.FCE_NS + "history", state.history);
    save(); renderPractice();
    showResult(entry, auto);
  }

  function levelText(pct) {
    if (pct >= 80) return "Rất tốt – vượt chuẩn B2 (tham khảo)";
    if (pct >= 60) return "Đạt mức B2 (tham khảo)";
    if (pct >= 45) return "Gần đạt B2 – luyện thêm nhé";
    return "Cần củng cố thêm ngữ pháp & từ vựng";
  }
  const PAPER_NAME = { listening: "Listening", writing: "Writing", speaking: "Speaking" };
  function historyScale(r) {
    // Bài nộp trước khi có quy đổi không có r.sec nhưng parts có số Part → suy ra kỹ năng
    const parts = r.parts.map(x => ({ ...x, section: x.section || ([1, 5, 6, 7].includes(x.n) ? "READING" : "UOE") }));
    const sec = r.sec || sectionScores(parts);
    if (!sec.standard) return "";
    return `<span class="chip scale">Cambridge ${fmtScale(sec.overall)} • ${gradeOf(sec.overall).g}</span><span class="chip">Reading ${sec.reading.pts}/42</span><span class="chip">UoE ${sec.uoe.pts}/28</span>`;
  }
  const GRADE_COLOR ={ ok: "var(--success)", mid: "#d97706", bad: "var(--danger)" };
  function showResult(r, auto) {
    const pct = Math.round(r.pts / r.max * 100);
    const t = TESTS.find(x => x.id === r.testId);
    const sec = r.sec || sectionScores(r.parts);
    const grade = sec.standard ? gradeOf(sec.overall) : null;
    const color = grade ? GRADE_COLOR[grade.cls] : pct >= 60 ? "var(--success)" : pct >= 45 ? "#d97706" : "var(--danger)";
    const partial = r.parts.reduce((a, x) => a + (x.partial || 0), 0);
    const secRow = (name, s, parts) => s.max ? `<tr class="sec-row"><td>${name} <span class="muted">(${parts})</span></td><td>${s.pts}/${s.max}</td><td>${sec.standard ? `<strong>${fmtScale(s.scale)}</strong>` : "–"}</td></tr>` : "";
    el.resultBody.innerHTML = `
      ${auto ? `<p class="muted" data-css="margin-top:-8px">Hết giờ – bài đã được nộp tự động.</p>` : ""}
      <div class="score-big">
        <div class="ring" data-css="background:conic-gradient(${color} ${pct * 3.6}deg, var(--border) 0)"><div>${grade ? fmtScale(sec.overall).replace("dưới ", "<") : pct + "%"}</div></div>
        <div>
          <div data-css="font-size:24px;font-weight:800">${r.pts}/${r.max} điểm</div>
          <div class="muted">${r.correct}/${r.total} câu đúng${partial ? ` • ${partial} câu đúng một phần` : ""} • ${fmtTime(r.durationSec)}</div>
          <div data-css="font-weight:600;margin-top:6px;color:${color}">${grade ? `${grade.text} (thang Cambridge ${fmtScale(sec.overall)})` : levelText(pct)}</div>
        </div>
      </div>
      ${sec.standard ? `<table class="res-table"><thead><tr><th>Kỹ năng</th><th>Điểm thô</th><th>Thang Cambridge</th></tr></thead><tbody>
        ${secRow("Reading", sec.reading, "Part 1, 5, 6, 7")}
        ${secRow("Use of English", sec.uoe, "Part 2, 3, 4")}
      </tbody></table>
      <p class="muted res-note">Quy đổi theo bảng của Cambridge cho đề luyện tập B2 First. Điểm thật là trung bình cả 5 kỹ năng (thêm Writing, Listening, Speaking); ở đây chỉ tính 2 kỹ năng của bài Reading &amp; Use of English. Mức đạt B2 (160): Reading 24/42, Use of English 18/28.</p>`
      : `<p class="muted res-note">Đề này chưa đủ 7 phần nên chưa quy đổi sang thang điểm Cambridge.</p>`}
      <table class="res-table"><thead><tr><th>Phần</th><th>Câu đúng</th><th>Điểm</th></tr></thead><tbody>
      ${r.parts.map(x => { const p = t.parts.find(pp => pp.n === x.n); return `<tr><td>Part ${x.n} – ${esc(p.heading.split(": ")[1])}</td><td>${x.correct}/${x.total}${x.partial ? ` <span class="muted">(+${x.partial} một phần)</span>` : ""}</td><td>${x.pts}/${x.max}</td></tr>`; }).join("")}
      </tbody></table>`;
    el.modal.hidden = false;
  }
  $("#reviewBtn").addEventListener("click", () => { el.modal.hidden = true; state.view = "practice"; goPart(0); });
  $("#retryBtn").addEventListener("click", () => { el.modal.hidden = true; state.view = "practice"; resetTest(sess().mode === "exam" ? "practice" : sess().mode); });
  el.modal.addEventListener("click", e => { if (e.target === el.modal) el.modal.hidden = true; });
  document.addEventListener("keydown", e => { if (e.key === "Escape") el.modal.hidden = true; });

  /* ---------- Đồng hồ thi thử ---------- */
  function tick() {
    const s = sess();
    if (s.mode !== "exam") return;
    let left;
    if (s.submitted) left = Math.max(0, (s.endsAt - s.finishedAt) / 1000);
    else left = (s.endsAt - Date.now()) / 1000;
    el.timerText.textContent = fmtTime(left);
    el.timer.classList.toggle("warn", left <= 300);
    if (!s.submitted && left <= 0) submitAll(true);
  }
  setInterval(() => { if (state.view === "practice") tick(); }, 1000);

  /* ---------- Lịch sử ---------- */
  function renderHistory() {
    const h = state.history;
    if (!h.length) {
      el.historyStats.innerHTML = "";
      el.historyList.innerHTML = `<div class="empty">Chưa có lần nộp bài nào. Hãy làm một đề và bấm <strong>Nộp toàn bộ đề</strong>.</div>`;
      return;
    }
    const pcts = h.map(r => r.pts / r.max * 100);
    const best = Math.round(Math.max(...pcts)), avg = Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length);
    const totalTime = h.reduce((a, r) => a + r.durationSec, 0);
    el.historyStats.innerHTML = [
      [h.length, "Lần nộp bài"], [best + "%", "Điểm cao nhất"], [avg + "%", "Điểm trung bình"], [fmtTime(totalTime), "Tổng thời gian"]
    ].map(([v, l]) => `<div class="stat"><div class="v">${v}</div><div class="l">${l}</div></div>`).join("");
    el.historyList.innerHTML = h.map(r => {
      const pct = Math.round(r.pts / r.max * 100);
      const d = new Date(r.date);
      return `<div class="h-item">
        <div>
          <div class="t">${esc(r.testLabel)}<span class="mode-tag ${r.mode}">${r.mode === "exam" ? "THI THỬ" : "LUYỆN TẬP"}</span></div>
          <div class="meta">${r.paper ? PAPER_NAME[r.paper] + " • " : "Reading & Use of English • "}${d.toLocaleDateString("vi-VN")} ${d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })} • ${fmtTime(r.durationSec)}${r.total ? ` • ${r.correct}/${r.total} câu đúng` : ""}</div>
        </div>
        <div class="sc" data-css="color:${pct >= 60 ? "var(--success)" : "var(--danger)"}">${r.pts}/${r.max}<div class="meta" data-css="text-align:right">${pct}%</div></div>
        <div class="parts">${r.paper ? `<span class="chip scale">${PAPER_NAME[r.paper]} • Cambridge ${fmtScale(r.scale)}</span>` : historyScale(r)}${r.parts.map(x => `<span class="chip">${x.label || "P" + x.n}: ${x.pts}/${x.max}</span>`).join("")}</div>
      </div>`;
    }).join("");
  }
  $("#clearHistoryBtn").addEventListener("click", () => {
    if (!state.history.length) return;
    if (!confirm("Xoá toàn bộ lịch sử làm bài của tài khoản này? Không thể hoàn tác.")) return;
    state.history = []; store.set(window.FCE_NS + "history", []); renderHistory();
  });


  /* API cho trình soạn đề (editor.js) */
  window.FCEApp = {
    builtinIds: BUILTIN.map(t => t.id),
    reload(openId) {
      loadTests();
      if (openId) { delete state.sessions[openId]; state.testId = openId; state.partIdx = 0; state.focusQ = null; state.view = "practice"; }
      if (!TESTS.some(t => t.id === state.testId)) { state.testId = TESTS[0].id; state.partIdx = 0; }
      save(); render();
    },
    forget(id) { delete state.sessions[id]; save(); },
    go,
    toast,
    // cho skills.js
    scale: toScale, gradeOf, fmtScale,
    addHistory(entry) {
      state.history.unshift(entry); state.history = state.history.slice(0, 200);
      store.set(window.FCE_NS + "history", state.history);
    },
    removeHistory(id) {
      state.history = state.history.filter(r => r.id !== id);
      store.set(window.FCE_NS + "history", state.history);
    }
  };
  render();
})();
