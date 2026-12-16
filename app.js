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
  /* Mỗi đề chỉ dùng cho MỘT mục để câu hỏi không trùng nhau:
     "drill" = Luyện tập theo Part (Đề 1–10: t1–t8, t16, t17), "test" = Luyện đề (Đề 1–10: t9–t15, t18–t20, và đề tự soạn), "exam" = Thi thử (Đề thi 1–10, file de/thi*.js).
     Đề có thể tự khai báo use: "drill" | "test" | "exam"; nếu không thì theo danh sách dưới. */
  const DRILL_IDS = ["t1", "t2", "t3", "t4", "t5", "t6", "t7", "t8"];
  const useOf = t => t.use || (DRILL_IDS.includes(t.id) ? "drill" : "test");
  const DRILL_TESTS = () => TESTS.filter(t => useOf(t) === "drill");
  const PICK_TESTS = () => TESTS.filter(t => useOf(t) === "test");
  const EXAM_TESTS = () => TESTS.filter(t => useOf(t) === "exam");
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
    paper: ["ruoe", "listening", "writing", "speaking", "pick"].includes(ui.paper) ? ui.paper : "pick",
    // Luyện tập theo Part: { skill, testId, n, key, only?: [số câu] (ôn câu sai), review?, queue?: [nhóm ôn tiếp theo] }
    drill: ui.drill && TESTS.some(t => t.id === ui.drill.testId) ? ui.drill : null,
    view: store.get(window.FCE_NS + "view", "home"),
    arg: store.get(window.FCE_NS + "viewArg", null),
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

  const test = () => TESTS.find(t => t.id === (state.drill ? state.drill.testId : state.testId)) || TESTS[0];
  function part() {
    const t = test();
    if (state.drill) {
      const full = t.parts.find(x => x.n === state.drill.n) || t.parts[0];
      if (!state.drill.only) return full;
      // Ôn câu sai: chỉ giữ các câu cần ôn; các chỗ trống khác hiện sẵn đáp án trong bài đọc
      return Object.assign({}, full, { questions: full.questions.filter(q => state.drill.only.includes(q.n)), full });
    }
    if (state.partIdx >= t.parts.length) state.partIdx = 0;
    return t.parts[state.partIdx];
  }

  function newSession(mode) {
    const s = { mode: mode || "practice", answers: {}, checked: {}, submitted: false, startedAt: Date.now() };
    if (s.mode === "exam") s.endsAt = Date.now() + test().examMinutes * 60000;
    return s;
  }
  // Phiên luyện tập theo Part lưu riêng (khoá "drill:t1:5", "review:t1:5"), không đụng tới bài Luyện đề / Thi thử
  const sessKey = () => (state.drill ? state.drill.key : state.testId);
  let sessOverride = null;   // để tính điểm một phiên bất kỳ (danh sách bài luyện tập)
  function sess() {
    if (sessOverride) return sessOverride;
    const k = sessKey();
    if (!state.sessions[k]) state.sessions[k] = newSession("practice");
    return state.sessions[k];
  }
  function withSess(s, fn) { sessOverride = s; try { return fn(); } finally { sessOverride = null; } }
  function save() {
    store.set(window.FCE_NS + "sessions", state.sessions);
    store.set(window.FCE_NS + "ui", { testId: state.testId, partIdx: state.partIdx, paper: state.paper, drill: state.drill });
  }

  /* ---------- Câu sai / đúng một phần (để ôn lại) ----------
     Khoá "R|t1|5|23" (Reading/UoE: đề, Part, câu) hoặc "L|t1|2|12" (Listening). Làm đúng khi ôn → gỡ khỏi danh sách. */
  const MKEY = window.FCE_NS + "mistakes";
  let mistakes = store.get(MKEY, {});
  const XP = (n, k) => window.FCELevel ? window.FCELevel.add(n, k) : 0;
  const AWARD = id => { if (window.FCELevel) window.FCELevel.badge(id); };
  function recordMistakes(prefix, testId, n, list) {
    const before = Object.keys(mistakes).length;
    list.forEach(([qn, st]) => {
      const k = [prefix, testId, n, qn].join("|");
      if (st === "ok") XP(1, "Q|" + k);
      if (st === "ok") delete mistakes[k];
      else if (st === "bad" || st === "half") mistakes[k] = { st, at: Date.now() };
    });
    store.set(MKEY, mistakes);
    if (before >= 3 && !Object.keys(mistakes).length) AWARD("review");
  }
  function recordPart(testId, p) {
    recordMistakes("R", testId, p.n, p.questions.map(q => {
      const st = qStatus(p, q);
      return [q.n, st === "ok" ? "ok" : hasAnswer(q) ? st : null];
    }));
  }
  function mistakeGroups(skill) {
    const map = new Map();
    Object.entries(mistakes).forEach(([k, v]) => {
      const [pre, testId, n, qn] = k.split("|");
      const t = TESTS.find(x => x.id === testId); if (!t) return;
      let sk;
      if (pre === "L") { if (!SK() || !SK().has(testId, "listening")) return; sk = "listening"; }
      else { const p = t.parts.find(x => x.n === +n); if (!p || !p.questions.some(q => q.n === +qn)) return; sk = p.section === "READING" ? "reading" : "uoe"; }
      if (skill && skill !== "all" && sk !== skill) return;
      const gk = sk + "|" + testId + "|" + n;
      if (!map.has(gk)) map.set(gk, { skill: sk, testId, n: +n, only: [], bad: 0, half: 0, order: TESTS.indexOf(t) });
      const g = map.get(gk); g.only.push(+qn); if (v.st === "half") g.half++; else g.bad++;
    });
    const so = ["reading", "uoe", "listening"];
    return [...map.values()].sort((a, b) => so.indexOf(a.skill) - so.indexOf(b.skill) || a.order - b.order || a.n - b.n)
      .map(g => { g.only.sort((x, y) => x - y); return g; });
  }
  const mistakeCount = skill => mistakeGroups(skill).reduce((a, g) => a + g.only.length, 0);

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
  const shortLabel = t => String(t.label).replace(/\s*\([^)]*\)\s*$/, "") || t.label;   // "Đề 1 (Full P1–7)" → "Đề 1"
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
  // Đang làm bài thi thử (bắt đầu từ mục THI THỬ) của bài thi đang mở?
  function examRunning() {
    if (state.drill || state.paper === "pick") return false;
    if (state.paper === "ruoe") { const s = state.sessions[state.testId]; return !!(s && s.mode === "exam" && !s.submitted); }
    const st = SK() && SK().status(state.testId, state.paper);
    return !!(st && st.mode === "exam" && !st.submitted);
  }
  const PAPER_TITLE = { ruoe: "Reading & Use of English", listening: "Listening", writing: "Writing", speaking: "Speaking" };
  // Thanh trên cùng: đường dẫn (Luyện tập › Part › Đề, hoặc Đề › kỹ năng, hoặc Thi thử)
  function renderCrumbs(pick) {
    const d = state.drill, t = test();
    let h;
    if (!d && !pick && examRunning()) {
      h = `<button class="btn btn-ghost btn-sm" data-go="exam">← Thi thử</button><span class="crumb"><strong>⏱️ Thi thử • ${esc(shortLabel(t))} • ${PAPER_TITLE[state.paper]}</strong></span>`;
    } else if (d) {
      const S = SKILLS[d.skill];
      h = `<button class="btn btn-ghost btn-sm" data-drill-back>← ${d.review ? "Ôn câu sai" : esc(S.name)}</button>
        <span class="crumb">${d.review ? `<strong>Ôn câu sai</strong> • ${esc(S.name)} Part ${d.n} • ${esc(shortLabel(t))} • ${d.only.length} câu${d.queue && d.queue.length ? ` • còn ${d.queue.length} nhóm` : ""}`
          : `<strong>${S.ic} ${esc(S.name)} • Part ${d.n}</strong> • ${esc(shortLabel(t))}`}</span>`;
    } else if (pick) h = `<span class="crumb"><strong>📝 ${esc(shortLabel(t))}</strong> • Chọn kỹ năng để luyện</span>`;
    else h = `<button class="btn btn-ghost btn-sm" data-pick-back>← Chọn kỹ năng</button><span class="crumb"><strong>📝 ${esc(shortLabel(t))}</strong></span>`;
    el.testTabs.innerHTML = h;
  }
  function renderToolbar() {
    const s = sess(), p = part(), d = state.drill;
    el.examModeBtn.textContent = "Thi thử " + test().examMinutes + "p";
    el.modeTabs.querySelectorAll("button").forEach(b => b.classList.toggle("active", b.dataset.mode === s.mode));
    // Thi thử bắt đầu từ mục THI THỬ; ở đây chỉ hiện nút để thoát khi đang thi
    el.modeTabs.hidden = !!d || s.mode !== "exam";
    el.checkBtn.textContent = d ? "Kiểm tra" : "Kiểm tra Part " + p.n;
    el.checkBtn.hidden = s.mode === "exam";
    el.checkBtn.disabled = isChecked(p);
    el.submitBtn.hidden = !!d;
    el.submitBtn.disabled = s.submitted;
    el.submitBtn.textContent = s.submitted ? "Đã nộp bài" : "Nộp toàn bộ đề";
    el.editBtn.hidden = !!d || !test().custom;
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
  // Ôn câu sai: chỗ trống không nằm trong phần ôn hiện sẵn đáp án đúng (chữ mờ) để giữ ngữ cảnh
  function givenHTML(p, q) {
    if (!q) return "......";
    const txt = p.type === "mc-cloze" ? q.opts[q.ans] : p.type === "gapped" ? q.ans + " – " + p.sentences[q.ans] : Array.isArray(q.ans) ? q.ans[0] : q.ans;
    return `<span class="gap given" title="Câu này không nằm trong phần ôn"><span class="gn">(${q.n})</span><span class="gv">${esc(txt)}</span></span>`;
  }
  function passageHTML(p) {
    const src = p.full || p;
    const qmap = {}; p.questions.forEach(q => { qmap[q.n] = q; });
    return p.passage.split(/\n\s*\n/).map(par =>
      "<p>" + esc(par).replace(/\[\[(\d+)\]\]/g, (m, n) => qmap[n]
        ? `<span class="gap-slot" data-slot="${n}">${gapHTML(p, qmap[n])}</span>`
        : givenHTML(src, src.questions.find(q => q.n === +n))) + "</p>"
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
    if (state.drill) {
      html += `<div class="part-nav"><button class="btn btn-ghost" data-drill-back>← Danh sách</button>
        ${isChecked(p) ? `<button class="btn btn-primary" data-drill-next>${esc(drillNextInfo().label)}</button>` : `<button class="btn btn-primary" data-action="check">Kiểm tra &amp; xem giải thích</button>`}</div>`;
      el.right.innerHTML = html; el.right.scrollTop = scrollTop;
      return;
    }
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
    const d = state.drill, t = test();
    const paper = d ? SKILLS[d.skill].paper : state.paper;
    const pick = !d && paper === "pick";
    renderCrumbs(pick);
    const exam = examRunning();   // thi như thật: không chuyển sang kỹ năng khác giữa chừng
    $("#paperTabs").hidden = !!d || pick || exam;
    if (!d && !pick && !exam) renderPaperTabs();
    $("#pickPane").hidden = !pick;
    const ruoe = !pick && (paper === "ruoe" || !SK());
    $("#ruoeTools").hidden = !ruoe; el.partTabs.hidden = !ruoe || !!d; $("#ruoeWorkspace").hidden = !ruoe;
    $("#skillPane").hidden = pick || ruoe;
    if (pick) { if (SK()) SK().leave(); renderPick(); return; }
    if (ruoe) { if (SK()) SK().leave(); renderToolbar(); if (!d) renderPartTabs(); renderLeft(); renderRight(); }
    else SK().render($("#skillPane"), t.id, paper, d ? { part: d.n, only: d.only || null, key: d.key, review: !!d.review, next: drillNextInfo().label } : null);
  }

  /* ---------- Thanh bên trái ---------- */
  const SKILLS = {
    reading: { name: "Reading", ic: "📖", paper: "ruoe", section: "READING" },
    uoe: { name: "Use of English", ic: "🧩", paper: "ruoe", section: "UOE" },
    listening: { name: "Listening", ic: "🎧", paper: "listening" },
    writing: { name: "Writing", ic: "✍️", paper: "writing" },
    speaking: { name: "Speaking", ic: "🗣️", paper: "speaking" }
  };
  function renderNav(active) {
    const item = (go, ic, label, extra) => `<button class="nav-item${go === active ? " active" : ""}" data-go="${go}"><span class="ni">${ic}</span><span class="nl">${label}</span>${extra || ""}</button>`;
    const nm = mistakeCount("all");
    document.getElementById("sideNav").innerHTML =
      item("home", "🏠", "Tổng quan") + item("level", "🏅", "Cấp độ & danh hiệu") + item("journey", "🌍", "Hành trình khám phá thế giới") +
      `<div class="nav-label">Học</div>` + item("grammar", "📖", "Tổng ôn kiến thức FCE") + item("vocab", "📚", "Từ vựng theo chủ đề") + item("dictation", "🎧", "Luyện Dictation") + item("sentence", "📝", "Luyện viết câu") +
      `<div class="nav-label">Luyện tập</div>` +
      Object.entries(SKILLS).map(([k, S]) => item("drill:" + k, S.ic, S.name)).join("") +
      item("review", "🔁", "Ôn câu sai", nm ? `<span class="nav-count">${nm}</span>` : "") +
      `<div class="nav-label">Luyện đề</div>` +
      `<div class="nav-tests">${PICK_TESTS().map(t => `<button class="nav-test${"test:" + t.id === active ? " active" : ""}" data-go="test:${t.id}" title="${esc(t.label)}">📝 ${esc(shortLabel(t))}</button>`).join("")}</div>` +
      `<div class="nav-label">Thi thử</div>` + item("exam", "⏱️", "Thi thử như thi thật") + item("history", "📊", "Lịch sử làm bài") +
      `<div class="nav-label">Cài đặt</div>` + item("settings:voice", "🔊", "Giọng đọc") + item("settings:theme", "🌓", "Giao diện sáng / tối") +
      `<div class="nav-label">Giáo viên</div>` + item("editor", "✏️", "Soạn đề");
  }

  const VIEWS = ["home", "level", "journey", "grammar", "vocab", "dictation", "sentence", "practice", "exam", "history", "editor", "drill", "review", "settings"];
  function render() {
    if (!VIEWS.includes(state.view)) state.view = "home";
    if (state.view === "drill" && !SKILLS[state.arg]) state.arg = "reading";
    const s = sess();
    let active = state.view;
    if (state.view === "practice") active = state.drill ? (state.drill.review ? "review" : "drill:" + state.drill.skill) : (examRunning() ? "exam" : "test:" + state.testId);
    else if (state.view === "drill") active = "drill:" + state.arg;
    else if (state.view === "settings") active = "settings:" + (state.arg === "theme" ? "theme" : "voice");
    renderNav(active);
    VIEWS.forEach(v => { const e = document.getElementById(v + "View"); if (e) e.hidden = state.view !== v; });
    document.body.classList.remove("nav-open");
    if (state.view !== "practice" && SK()) SK().leave();
    switch (state.view) {
      case "practice": renderPractice(); break;
      case "history": renderHistory(); break;
      case "editor": if (window.FCEEditor) window.FCEEditor.render(); break;
      case "home": renderHome(); break;
      case "exam": renderExamHome(); break;
      case "grammar": if (window.FCEGrammar) window.FCEGrammar.render(); break;
      case "vocab": if (window.FCEVocab) window.FCEVocab.render(); break;
      case "dictation": if (window.FCEDictation) window.FCEDictation.render(); break;
      case "sentence": if (window.FCESentence) window.FCESentence.render(); break;
      case "level": if (window.FCELevel) window.FCELevel.render(); break;
      case "journey": if (window.FCEJourney) window.FCEJourney.render(); break;
      case "drill": renderDrill(state.arg); break;
      case "review": renderReview(); break;
      case "settings": renderSettings(state.arg); break;
    }
  }
  function setView(view, arg) {
    state.view = view; state.arg = arg || null;
    store.set(window.FCE_NS + "view", view); store.set(window.FCE_NS + "viewArg", state.arg);
  }
  function scrollTop() {
    const main = document.querySelector(".content"); if (main) main.scrollTop = 0;
    window.scrollTo(0, 0);
  }
  /* go("home"), go("drill:reading"), go("test:t1"), go("settings:theme"), go("practice") … */
  function go(target) {
    const i = String(target).indexOf(":");
    const view = i < 0 ? target : target.slice(0, i), arg = i < 0 ? null : target.slice(i + 1);
    if (view === "test") {
      if (!TESTS.some(t => t.id === arg)) return;
      state.testId = arg; state.paper = "pick"; state.drill = null; state.partIdx = 0; state.focusQ = null; save();
      setView("practice");
    } else if (view === "practice") { state.drill = null; save(); setView("practice"); }
    else setView(view, arg);
    render(); scrollTop();
  }

  /* ---------- LUYỆN TẬP: theo kỹ năng → Part → bài (lấy từ các đề) ---------- */
  const RU_DESC = {
    "mc-cloze": "Chọn từ đúng (A–D) cho mỗi chỗ trống trong đoạn văn – collocation, cụm từ cố định, phrasal verb.",
    "open-cloze": "Điền MỘT từ vào mỗi chỗ trống – chủ yếu từ ngữ pháp: giới từ, mạo từ, đại từ, liên từ, trợ động từ.",
    "word-formation": "Biến đổi từ gốc in hoa thành dạng đúng: danh từ, tính từ, trạng từ, tiền tố phủ định, số nhiều…",
    "transform": "Viết lại câu 2–5 từ với từ khoá cho sẵn, giữ nguyên nghĩa. Mỗi câu 2 điểm, có điểm từng phần.",
    "mc-reading": "Đọc bài dài, chọn đáp án A–D – ý chính, chi tiết, thái độ/ý kiến tác giả, từ quy chiếu.",
    "gapped": "Chọn câu A–G điền vào chỗ trống trong bài – chú ý từ nối, đại từ và mạch ý trước/sau.",
    "matching": "Nối câu hỏi với đoạn văn/người A–D – đọc lướt (scan) tìm thông tin, cách diễn đạt tương đương."
  };
  const SKILL_PARTS = {
    listening: {
      1: ["Multiple choice – 8 đoạn ngắn", "8 đoạn hội thoại/độc thoại ngắn không liên quan nhau, mỗi đoạn 1 câu hỏi A–C.", "8 câu"],
      2: ["Sentence completion", "Một người nói khoảng 3 phút; điền từ hoặc cụm từ ngắn nghe được vào 10 câu.", "10 câu"],
      3: ["Multiple matching", "5 người nói về cùng một chủ đề; chọn ý A–H phù hợp với từng người (thừa 3 ý).", "5 câu"],
      4: ["Multiple choice – phỏng vấn", "Một cuộc phỏng vấn/trò chuyện dài khoảng 3–4 phút, 7 câu hỏi A–C.", "7 câu"]
    },
    writing: {
      1: ["Essay (bắt buộc)", "Viết bài luận 140–190 từ: dùng 2 ý cho sẵn và thêm 1 ý của bạn, nêu rõ quan điểm và lý do. Có bài mẫu tham khảo.", "140–190 từ"],
      2: ["Chọn 1 trong 3 đề", "Article, email/letter, review hoặc report – 140–190 từ, đúng thể loại và giọng văn. Có gợi ý dàn ý.", "140–190 từ"]
    },
    speaking: {
      1: ["Phỏng vấn", "Giám khảo hỏi về bản thân: sở thích, học tập, kế hoạch… Trả lời 2–3 câu, có lý do hoặc ví dụ.", "~2 phút"],
      2: ["Nói về 2 bức ảnh", "Thí sinh A so sánh 2 ảnh trong 1 phút, thí sinh B trả lời câu hỏi ngắn; rồi đổi lượt với 2 ảnh khác.", "~4 phút"],
      3: ["Thảo luận cùng bạn thi", "Bàn về 5 gợi ý trong 2 phút rồi thống nhất lựa chọn trong 1 phút.", "~4 phút"],
      4: ["Thảo luận mở rộng", "Trả lời các câu hỏi rộng hơn liên quan đến chủ đề Part 3, nêu ý kiến và lý do.", "~4 phút"]
    }
  };
  function skillParts(skill) {
    const S = SKILLS[skill];
    if (S.paper !== "ruoe") return Object.keys(SKILL_PARTS[skill]).map(Number);
    const ns = new Set();
    DRILL_TESTS().forEach(t => t.parts.forEach(p => { if (p.section === S.section) ns.add(p.n); }));
    return [...ns].sort((a, b) => a - b);
  }
  function setsFor(skill, n) {
    const S = SKILLS[skill];
    if (S.paper === "ruoe") return DRILL_TESTS().filter(t => t.parts.some(p => p.n === n && p.section === S.section));
    return DRILL_TESTS().filter(t => SK() && SK().has(t.id, S.paper));
  }
  function partInfo(skill, n) {
    const S = SKILLS[skill];
    if (S.paper === "ruoe") {
      const p = setsFor(skill, n).map(t => t.parts.find(x => x.n === n))[0];
      return { title: (p.heading.split(": ")[1] || p.heading), desc: RU_DESC[p.type] || "", meta: `${p.questions.length} câu • ${p.points}đ/câu` };
    }
    const [title, desc, meta] = SKILL_PARTS[skill][n];
    return { title, desc, meta };
  }
  function setStatus(skill, n, t) {
    const S = SKILLS[skill];
    if (S.paper !== "ruoe") return SK() ? SK().drillStatus(t.id, S.paper, n) : { cls: "todo", sub: "" };
    const s = state.sessions["drill:" + t.id + ":" + n], p = t.parts.find(x => x.n === n);
    if (!s) return { cls: "todo", sub: "Chưa làm" };
    if (s.checked[n]) {
      const sc = withSess(s, () => partScore(p)), pct = sc.pts / sc.max;
      return { cls: pct >= 0.8 ? "ok" : pct >= 0.5 ? "mid" : "bad", sub: `${sc.correct}/${sc.total} đúng` };
    }
    const a = withSess(s, () => answeredCount(p));
    return a ? { cls: "doing", sub: `Đang làm ${a}/${p.questions.length}` } : { cls: "todo", sub: "Chưa làm" };
  }
  const BADGE = { reading: "read", uoe: "uoe", listening: "lis", writing: "wri", speaking: "spk" };
  function renderDrill(skill) {
    const S = SKILLS[skill], objective = S.paper === "ruoe" || skill === "listening";
    const nm = objective ? mistakeCount(skill) : 0;
    const how = objective ? "Làm xong bấm <strong>Kiểm tra</strong> để xem đáp án và giải thích từng câu. Câu sai hoặc đúng một phần được lưu lại để ôn."
      : skill === "writing" ? "Viết xong bấm <strong>🔍 Chấm sơ bộ</strong> để web nhận xét; có bài mẫu và gợi ý dàn ý."
      : "Giám khảo (giọng máy) hỏi, bạn nói to. Bật ghi âm để nghe lại và để web chấm sơ bộ.";
    document.getElementById("drillView").innerHTML = `<div class="page">
      <div class="page-head"><div><h1>${S.ic} Luyện tập ${esc(S.name)}</h1><p class="muted">Chọn một Part rồi chọn bài (lấy từ Đề 1–8; Luyện đề và Thi thử dùng đề khác nên không trùng câu hỏi). ${how}</p></div></div>
      ${objective ? `<div class="review-banner ${nm ? "" : "none"}">${nm ? `<span>🔁 Bạn có <strong>${nm}</strong> câu sai hoặc đúng một phần trong ${esc(S.name)}.</span><button class="btn btn-primary btn-sm" data-review="${skill}">Ôn lại tất cả</button>` : `<span>✅ Chưa có câu sai nào cần ôn trong ${esc(S.name)}.</span>`}</div>` : ""}
      ${skillParts(skill).map(n => {
        const info = partInfo(skill, n), sets = setsFor(skill, n);
        const done = sets.filter(t => ["ok", "mid", "bad", "done"].includes(setStatus(skill, n, t).cls)).length;
        return `<section class="dr-part">
          <div class="dr-head"><span class="badge ${BADGE[skill]}">PART ${n}</span><strong>${esc(info.title)}</strong><span class="muted">${esc(info.meta)} • đã làm ${done}/${sets.length} bài</span></div>
          <p class="muted dr-desc">${esc(info.desc)}</p>
          <div class="dr-sets">${sets.map(t => { const st = setStatus(skill, n, t); return `<button class="dr-set ${st.cls}" data-drill="${skill}|${t.id}|${n}"><span>${esc(shortLabel(t))}</span><small>${esc(st.sub)}</small></button>`; }).join("")}</div>
        </section>`;
      }).join("")}
    </div>`;
  }
  function openDrill(d) {
    const paper = SKILLS[d.skill].paper;
    d.key = (d.review ? "review:" : "drill:") + (paper === "ruoe" ? "" : paper + ":") + d.testId + ":" + d.n;
    if (d.review) { if (paper === "ruoe") delete state.sessions[d.key]; else if (SK()) SK().resetDrill(d.key); }
    state.drill = d; state.focusQ = null; save();
    setView("practice"); render(); scrollTop();
    el.left.scrollTop = 0; el.right.scrollTop = 0;
  }
  function drillNextInfo() {
    const d = state.drill; if (!d) return { label: "" };
    if (d.review) return d.queue && d.queue.length ? { label: `Nhóm tiếp theo (còn ${d.queue.length}) →` } : { label: "Hoàn thành ôn tập ✓" };
    const sets = setsFor(d.skill, d.n), i = sets.findIndex(t => t.id === d.testId);
    return i >= 0 && i < sets.length - 1 ? { label: `Bài tiếp theo: ${shortLabel(sets[i + 1])} →`, next: sets[i + 1] } : { label: "Về danh sách ✓" };
  }
  function drillNext() {
    const d = state.drill; if (!d) return;
    if (d.review) {
      if (d.queue && d.queue.length) { const [g, ...rest] = d.queue; openDrill(Object.assign({}, g, { review: true, queue: rest })); }
      else { drillBack(); toast("Đã ôn xong! Câu làm đúng đã được gỡ khỏi danh sách."); }
      return;
    }
    const info = drillNextInfo();
    if (info.next) openDrill({ skill: d.skill, testId: info.next.id, n: d.n }); else drillBack();
  }
  function drillBack() {
    const d = state.drill;
    state.drill = null; save();
    go(d && d.review ? "review" : "drill:" + (d ? d.skill : "reading"));
  }
  function startReview(skill) {
    const groups = mistakeGroups(skill);
    if (!groups.length) { toast("Không có câu nào cần ôn."); return; }
    const [g, ...rest] = groups;
    openDrill(Object.assign({}, g, { review: true, queue: rest }));
  }

  /* ---------- Ôn câu sai ---------- */
  function renderReview() {
    const all = mistakeGroups("all"), total = all.reduce((a, g) => a + g.only.length, 0);
    const bySkill = ["reading", "uoe", "listening"].map(k => [k, all.filter(g => g.skill === k)]).filter(([, gs]) => gs.length);
    document.getElementById("reviewView").innerHTML = `<div class="page">
      <div class="page-head"><div><h1>🔁 Ôn câu sai</h1><p class="muted">Các câu bạn đã làm sai hoặc đúng một phần (trong Luyện tập, Luyện đề và Thi thử) của Reading, Use of English và Listening. Khi ôn, câu nào làm đúng sẽ được gỡ khỏi danh sách. Writing và Speaking không có đáp án đúng/sai nên không có ở đây.</p></div>
        ${total ? `<div class="ed-row"><button class="btn btn-primary" data-review="all">Ôn tất cả (${total} câu)</button><button class="btn btn-ghost" data-review-clear>Xoá danh sách</button></div>` : ""}</div>
      ${total ? bySkill.map(([k, gs]) => `<section class="dr-part">
          <div class="dr-head"><span class="badge ${BADGE[k]}">${esc(SKILLS[k].name.toUpperCase())}</span><strong>${gs.reduce((a, g) => a + g.only.length, 0)} câu</strong>
            <button class="btn btn-ghost btn-sm" data-review="${k}">Ôn ${esc(SKILLS[k].name)}</button></div>
          ${gs.map(g => { const t = TESTS.find(x => x.id === g.testId); return `<div class="rv-row"><span><strong>${esc(shortLabel(t))} • Part ${g.n}</strong> <span class="muted">– câu ${g.only.join(", ")}</span><br><span class="muted">${g.bad ? g.bad + " câu sai" : ""}${g.bad && g.half ? ", " : ""}${g.half ? g.half + " câu đúng một phần" : ""}</span></span>
            <button class="btn btn-primary btn-sm" data-review-one="${g.skill}|${g.testId}|${g.n}">Ôn</button></div>`; }).join("")}
        </section>`).join("")
      : `<div class="empty">🎉 Không có câu nào cần ôn. Hãy luyện thêm ở mục <button class="link" data-go="drill:reading">Luyện tập</button>.</div>`}
    </div>`;
  }

  /* ---------- LUYỆN ĐỀ: chọn kỹ năng của một đề ---------- */
  function renderPick() {
    const t = test(), s = state.sessions[t.id], sk = SK(), sc = latestScores(t.id), g = sc.overall != null ? gradeOf(sc.overall) : null;
    const ruoeInfo = sec => {
      const parts = t.parts.filter(p => p.section === sec);
      const nq = parts.reduce((a, p) => a + p.questions.length, 0), max = parts.reduce((a, p) => a + p.questions.length * p.points, 0);
      let prog = "Chưa làm";
      if (s) {
        const done = withSess(s, () => parts.reduce((a, p) => a + answeredCount(p), 0));
        const chk = withSess(s, () => parts.filter(isChecked).map(partScore));
        if (chk.length) prog = `Đã kiểm tra ${chk.length}/${parts.length} part • ${chk.reduce((a, x) => a + x.pts, 0)}/${chk.reduce((a, x) => a + x.max, 0)}đ`;
        else if (done) prog = `Đã làm ${done}/${nq} câu`;
      }
      return { meta: `Part ${parts.map(p => p.n).join(", ")} • ${nq} câu • ${max} điểm`, prog };
    };
    const skInfo = paper => {
      const st = sk && sk.status(t.id, paper);
      return st ? (st.submitted ? "Đã nộp bài" : st.running ? "Đang thi thử" : "Đang làm") : "Chưa làm";
    };
    const cards = [
      ["reading", ruoeInfo("READING"), sc.reading, true],
      ["uoe", ruoeInfo("UOE"), sc.uoe, true],
      ["listening", { meta: "4 part • 30 câu • ~40 phút", prog: skInfo("listening") }, sc.listening, sk && sk.has(t.id, "listening")],
      ["writing", { meta: "2 bài • 140–190 từ/bài • 80 phút", prog: skInfo("writing") }, sc.writing, sk && sk.has(t.id, "writing")],
      ["speaking", { meta: "4 part • ~14 phút", prog: skInfo("speaking") }, sc.speaking, sk && sk.has(t.id, "speaking")]
    ];
    $("#pickPane").innerHTML = `<div class="pick-wrap">
      <div class="pick-head"><div><h2>${esc(t.label)} – chọn kỹ năng để luyện</h2><p class="muted">Luyện từng kỹ năng của đề, kiểm tra từng Part và xem giải thích. Muốn làm như thi thật (tính giờ, chỉ xem đáp án sau khi nộp) hãy vào <button class="link" data-go="exam">Thi thử</button>.</p></div>
        <div class="pick-overall ${g ? g.cls : ""}">${g ? `Điểm tổng gần nhất<strong>${fmtScale(sc.overall)}</strong><span>${esc(g.text)}</span>` : `<span class="muted">Hoàn thành đủ 5 kỹ năng để có điểm tổng.</span>`}</div></div>
      <div class="pick-grid">${cards.map(([k, info, scale, has]) => { const S = SKILLS[k]; return `<button class="pick-card" data-pick="${k}" ${has ? "" : "disabled"}>
          <span class="pk-ic">${S.ic}</span><span class="pk-name">${esc(S.name)}</span>
          <span class="muted pk-meta">${esc(info.meta)}</span>
          <span class="pk-prog">${has ? esc(info.prog) : "Chưa có"}</span>
          ${scale != null ? `<span class="pk-scale">Cambridge ${fmtScale(scale)}</span>` : ""}
          <span class="pk-go">${has ? "Luyện " + esc(S.name) + " →" : ""}</span></button>`; }).join("")}</div>
    </div>`;
  }
  function pickSkill(k) {
    const t = test(), S = SKILLS[k];
    state.paper = S.paper;
    if (S.paper === "ruoe") { const i = t.parts.findIndex(p => p.section === S.section); state.partIdx = i < 0 ? 0 : i; state.focusQ = null; }
    save(); render(); scrollTop();
    el.left.scrollTop = 0; el.right.scrollTop = 0;
  }

  /* ---------- CÀI ĐẶT ---------- */
  const THEME_KEY = "fce.theme";
  function getTheme() { try { return localStorage.getItem(THEME_KEY) || "auto"; } catch (e) { return "auto"; } }
  function setTheme(v) {
    try { localStorage.setItem(THEME_KEY, v); } catch (e) { /* bỏ qua */ }
    if (v === "light" || v === "dark") document.documentElement.dataset.theme = v;
    else delete document.documentElement.dataset.theme;
  }
  function renderSettings(arg) {
    const th = getTheme();
    const root = document.getElementById("settingsView");
    root.innerHTML = `<div class="page">
      <div class="page-head"><div><h1>⚙️ Cài đặt</h1><p class="muted">Áp dụng cho toàn bộ web trên trình duyệt này.</p></div></div>
      <section class="set-card" id="setVoice">
        <h2>🔊 Giọng đọc</h2>
        <p class="muted">Listening, Speaking, Từ vựng, Dictation và Hành trình đã có giọng AI thu sẵn. Giọng chọn ở đây dùng cho Luyện viết câu, đoạn Dictation bạn tự nhập và những câu chưa thu. <strong>Người dẫn</strong> là giọng chính; các giọng nam/nữ dùng cho từng nhân vật.</p>
        <div id="voiceMount"></div>
      </section>
      <section class="set-card" id="setTheme">
        <h2>🌓 Giao diện</h2>
        <div class="theme-opts">${[["light", "☀️", "Sáng", "Nền trắng, dễ đọc ban ngày"], ["dark", "🌙", "Tối", "Nền tối, đỡ mỏi mắt buổi tối"], ["auto", "🖥️", "Theo hệ thống", "Tự đổi theo cài đặt sáng/tối của máy"]]
          .map(([v, ic, n, d]) => `<button class="theme-opt ${th === v ? "active" : ""}" data-theme-set="${v}" aria-pressed="${th === v}"><span class="th-ic">${ic}</span><strong>${n}</strong><span class="muted">${d}</span></button>`).join("")}</div>
      </section>
    </div>`;
    const m = document.getElementById("voiceMount");
    if (SK() && SK().mountVoices) SK().mountVoices(m); else m.innerHTML = `<p class="muted">Trình duyệt này không hỗ trợ đọc văn bản.</p>`;
    if (arg === "theme") { const x = document.getElementById("setTheme"); if (x) x.scrollIntoView({ block: "start" }); }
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
      ["grammar", "📖", "Tổng ôn kiến thức FCE", window.FCEGrammar ? `${window.FCEGrammar.stats().done}/${window.FCEGrammar.stats().total} chủ đề • lý thuyết + bài tập` : "Lý thuyết + bài tập"],
      ["vocab", "📚", "Học từ vựng theo chủ đề", `${vs.known}/${vs.total} từ đã thuộc`],
      ["dictation", "🎧", "Luyện Dictation", `${ds.done}/${ds.total} bài đã luyện`],
      ["sentence", "✍️", "Luyện viết câu", "Dịch câu • tả tranh bằng từ cho sẵn"],
      ["drill:reading", "🎯", "Luyện tập theo Part", "5 kỹ năng • có giải thích đáp án"],
      ["test:" + PICK_TESTS()[0].id, "📝", "Luyện đề", `${PICK_TESTS().length} đề • chọn kỹ năng để luyện`],
      ["exam", "⏱️", "Thi thử", "Tính giờ như thi thật"]
    ];
    document.getElementById("homeView").innerHTML = `<div class="page">
      <div class="page-head"><div><h1>${hello}, ${esc(name)}!</h1><p class="muted">Hôm nay bạn muốn luyện gì?</p></div></div>
      ${window.FCEBuddy ? window.FCEBuddy.card() : ""}
      ${window.FCELevel ? window.FCELevel.homeCard() : ""}
      <div class="stats">
        <div class="stat"><div class="v">${h.length}</div><div class="l">Lần nộp đề</div></div>
        <div class="stat"><div class="v">${avg}</div><div class="l">Điểm đề trung bình</div></div>
        <div class="stat"><div class="v">${vs.known}</div><div class="l">Từ vựng đã thuộc</div></div>
        <div class="stat"><div class="v">${ds.avg == null ? "–" : ds.avg + "%"}</div><div class="l">Độ chính xác dictation</div></div>
      </div>
      <div class="feature-grid">${cards.map(([v, ic, t, d]) => `<button class="feature" data-go="${v}"><span class="f-ic">${ic}</span><span class="f-t">${t}</span><span class="f-d muted">${d}</span></button>`).join("")}</div>
      <h2 class="sec-title">Bài làm gần đây</h2>
      ${h.length ? h.slice(0, 4).map(r => `<div class="h-item compact"><div><div class="t">${esc(r.testLabel)}<span class="mode-tag ${r.mode}">${r.mode === "exam" ? "THI THỬ" : "LUYỆN TẬP"}</span></div><div class="meta">${new Date(r.date).toLocaleString("vi-VN")}</div></div><div class="sc">${r.pts}/${r.max}</div></div>`).join("")
        : `<div class="empty">Chưa có bài làm nào. Bắt đầu với <button class="link" data-go="drill:reading">Luyện tập</button> hoặc <button class="link" data-go="test:${PICK_TESTS()[0].id}">Luyện đề</button>.</div>`}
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
      <div class="page-head"><div><h1>Thi thử</h1><p class="muted">Bài thi B2 First gồm 4 bài thi, 5 kỹ năng: Reading &amp; Use of English (75 phút), Writing (80 phút), Listening (~40 phút), Speaking (~14 phút). Làm từng bài trong thời gian giới hạn; đáp án chỉ hiện sau khi nộp. Khi đủ điểm cả 5 kỹ năng, web tính điểm tổng theo thang Cambridge. Đề thi thử được soạn riêng, không trùng với Luyện tập và Luyện đề: kiến thức đã học nhưng tình huống mới.</p></div></div>
      <div class="exam-grid">${EXAM_TESTS().map(t => {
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
    const g = e.target.closest("[data-go]");
    if (g) { e.preventDefault(); go(g.dataset.go); return; }
    const dr = e.target.closest("[data-drill]");
    if (dr) { const [skill, testId, n] = dr.dataset.drill.split("|"); openDrill({ skill, testId, n: +n }); return; }
    const rv = e.target.closest("[data-review]");
    if (rv) { startReview(rv.dataset.review); return; }
    const ro = e.target.closest("[data-review-one]");
    if (ro) {
      const [skill, testId, n] = ro.dataset.reviewOne.split("|");
      const gr = mistakeGroups(skill).find(x => x.testId === testId && x.n === +n);
      if (gr) openDrill(Object.assign({}, gr, { review: true, queue: [] }));
      return;
    }
    if (e.target.closest("[data-review-clear]")) {
      if (!confirm("Xoá toàn bộ danh sách câu sai cần ôn?")) return;
      mistakes = {}; store.set(MKEY, mistakes); render(); return;
    }
    if (e.target.closest("[data-drill-back]")) { drillBack(); return; }
    if (e.target.closest("[data-drill-next]")) { drillNext(); return; }
    if (e.target.closest("[data-pick-back]")) { state.paper = "pick"; save(); render(); scrollTop(); return; }
    const pk = e.target.closest("[data-pick]");
    if (pk && !pk.disabled) { pickSkill(pk.dataset.pick); return; }
    const th = e.target.closest("[data-theme-set]");
    if (th) { setTheme(th.dataset.themeSet); renderSettings(null); }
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
    if (e.target.closest('[data-action="check"]')) { checkPart(); return; }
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

  function checkPart() {
    const p = part(), s = sess();
    if (isChecked(p) || s.mode === "exam") return;
    const missing = p.questions.length - answeredCount(p);
    if (missing > 0 && !confirm(`Còn ${missing} câu chưa trả lời${state.drill ? "" : " ở Part " + p.n}. Vẫn kiểm tra?`)) return;
    s.checked[p.n] = true; save();
    recordPart(test().id, p);
    const sc = partScore(p);
    XP(5, "P|" + sessKey() + "|" + p.n);
    if (sc.total >= 3 && sc.correct === sc.total) AWARD("perfect");
    render();
    el.right.scrollTop = 0;
    toast(`${state.drill ? "" : "Part " + p.n + ": "}${sc.correct}/${sc.total} câu đúng${sc.partial ? ", " + sc.partial + " câu đúng một phần" : ""}`);
  }
  el.checkBtn.addEventListener("click", checkPart);

  el.submitBtn.addEventListener("click", () => submitAll());
  el.editBtn.addEventListener("click", () => { state.view = "editor"; render(); if (window.FCEEditor) window.FCEEditor.edit(state.testId); });
  el.resetBtn.addEventListener("click", () => {
    const s = sess();
    if (Object.keys(s.answers).length && !confirm("Xoá toàn bộ câu trả lời của đề này và làm lại?")) return;
    resetTest(s.mode);
  });
  function resetTest(mode) {
    state.sessions[sessKey()] = newSession(mode);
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
    t.parts.forEach(p => recordPart(t.id, p));
    XP(20, "E|" + t.id + "|" + s.mode);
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
      if (openId) { delete state.sessions[openId]; state.testId = openId; state.partIdx = 0; state.focusQ = null; state.drill = null; state.paper = "ruoe"; setView("practice"); }
      if (!TESTS.some(t => t.id === state.testId)) { state.testId = TESTS[0].id; state.partIdx = 0; }
      save(); render();
    },
    forget(id) { delete state.sessions[id]; save(); },
    go,
    toast,
    recordMistakes,
    rerender() { if (state.view === "practice") render(); },
    refreshNav() { const a = document.querySelector("#sideNav .active"); renderNav(a ? a.dataset.go : ""); },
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
