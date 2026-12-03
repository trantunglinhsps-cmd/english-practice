/* FCE Practice AI – trình soạn đề: tạo/sửa/xoá đề, dán nhanh phương án & đáp án, xuất/nhập JSON.
   Đề tự soạn lưu ở localStorage window.FCE_NS + "customTests" theo đúng cấu trúc của data.js. */
(function () {
  "use strict";

  const TYPES = {
    "mc-cloze": { name: "Multiple-choice cloze", section: "READING", points: 1, start: 1, count: 8, gaps: true,
      instr: "For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap." },
    "open-cloze": { name: "Open cloze", section: "UOE", points: 1, start: 9, count: 8, gaps: true,
      instr: "For questions 9–16, read the text below and think of the word which best fits each gap. Use only ONE word in each gap." },
    "word-formation": { name: "Word formation", section: "UOE", points: 1, start: 17, count: 8, gaps: true,
      instr: "For questions 17–24, read the text below. Use the word given in capitals to form a word that fits in the gap." },
    "transform": { name: "Key word transformation", section: "UOE", points: 2, start: 25, count: 6,
      instr: "For questions 25–30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between two and five words, including the word given." },
    "mc-reading": { name: "Multiple choice", section: "READING", points: 2, start: 31, count: 6,
      instr: "For questions 31–36, choose the answer (A, B, C or D) which you think fits best according to the text." },
    "gapped": { name: "Gapped text", section: "READING", points: 2, start: 37, count: 6, gaps: true,
      instr: "Six sentences have been removed from the article. Choose from the sentences A–G the one which fits each gap (37–42). There is one extra sentence which you do not need to use." },
    "matching": { name: "Multiple matching", section: "READING", points: 1, start: 43, count: 10,
      instr: "For questions 43–52, choose from the people (A–D). The people may be chosen more than once." }
  };
  const TYPE_ORDER = ["mc-cloze", "open-cloze", "word-formation", "transform", "mc-reading", "gapped", "matching"];
  const LET = "ABCDEFGH".split("");
  const KEY = window.FCE_NS + "customTests", DRAFT_KEY = window.FCE_NS + "editorDraft";

  const root = document.getElementById("editorView");
  const fileInput = document.getElementById("importFile");

  /* ---------- Lưu trữ ---------- */
  function loadCustom() {
    try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(custom)); return true; }
    catch (e) { alert("Không lưu được: bộ nhớ trình duyệt đầy hoặc bị chặn. Hãy xuất file JSON để giữ đề."); return false; }
  }
  function saveDraft() { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch (e) { /* bỏ qua */ } }
  function clearDraft() { try { localStorage.removeItem(DRAFT_KEY); } catch (e) { /* bỏ qua */ } }

  let custom = loadCustom();
  let draft = null;
  try { draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); } catch (e) { draft = null; }
  let errors = [];

  const clone = o => JSON.parse(JSON.stringify(o));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => { t.hidden = true; }, 2600);
  }

  /* ---------- Mô hình ---------- */
  function blankQ(type, n) {
    switch (type) {
      case "mc-cloze": return { n, opts: ["", "", "", ""], ans: null, ex: "" };
      case "mc-reading": return { n, q: "", opts: ["", "", "", ""], ans: null, ex: "" };
      case "open-cloze": return { n, ans: [], ex: "" };
      case "word-formation": return { n, stem: "", ans: [], ex: "" };
      case "transform": return { n, s1: "", key: "", before: "", after: "", ans: [], ex: "" };
      case "gapped": return { n, ans: "", ex: "" };
      case "matching": return { n, q: "", ans: "", ex: "" };
    }
  }
  function blankPart(type) {
    const T = TYPES[type];
    const p = { type, title: "", subtitle: "", instructions: T.instr, points: T.points, start: T.start, passage: "", questions: [] };
    if (!T.gaps) for (let i = 0; i < T.count; i++) p.questions.push(blankQ(type, T.start + i));
    if (type === "gapped") p.sentences = { A: "", B: "", C: "", D: "", E: "", F: "", G: "" };
    if (type === "matching") p.people = ["A", "B", "C", "D"].map(id => ({ id, name: "", text: "" }));
    return p;
  }
  function blankTest() {
    const n = (window.FCE_TESTS || []).length + custom.length + 1;
    return { id: null, label: "Đề " + n, examMinutes: 75, parts: TYPE_ORDER.map(blankPart) };
  }
  function toDraft(t) {
    const d = clone(t);
    delete d.custom;
    d.parts.forEach(p => {
      p.start = p.questions.length ? p.questions[0].n : TYPES[p.type].start;
      p.subtitle = p.subtitle || "";
      p.passage = p.passage || "";
      if (p.type === "gapped" && !p.sentences) p.sentences = {};
      if (p.type === "matching" && !p.people) p.people = [];
    });
    return d;
  }

  function markers(passage) {
    const out = [];
    String(passage || "").replace(/\[\[(\d+)\]\]/g, (m, n) => { out.push(Number(n)); return m; });
    return out;
  }
  function syncGaps(p) {
    if (!TYPES[p.type].gaps) { p.questions.forEach((q, i) => { q.n = Number(p.start) + i; }); return; }
    const old = {}; p.questions.forEach(q => { old[q.n] = q; });
    const seen = new Set();
    p.questions = markers(p.passage).filter(n => !seen.has(n) && seen.add(n)).map(n => old[n] || blankQ(p.type, n));
  }
  const ansText = a => (Array.isArray(a) ? a.join(" / ") : (a || ""));
  const splitAns = s => String(s).split(/[\/|]/).map(x => x.trim()).filter(Boolean);

  /* ---------- Kiểm tra ---------- */
  function validate(d) {
    const errs = [];
    if (!String(d.label || "").trim()) errs.push("Chưa đặt tên đề.");
    if (!(Number(d.examMinutes) > 0)) errs.push("Thời gian thi thử phải lớn hơn 0 phút.");
    if (!d.parts || !d.parts.length) errs.push("Đề cần ít nhất một Part.");
    const allNums = {};
    (d.parts || []).forEach((p, i) => {
      const P = "Part " + (i + 1), T = TYPES[p.type];
      if (!T) { errs.push(P + ": dạng bài không hợp lệ."); return; }
      if (T.gaps || p.type === "mc-reading") {
        if (!String(p.passage || "").trim()) errs.push(P + ": chưa có bài đọc.");
      }
      if (T.gaps) {
        const m = markers(p.passage);
        if (!m.length) errs.push(P + ": bài đọc chưa có chỗ trống nào – chèn [[số câu]] vào bài.");
        const dup = m.filter((n, k) => m.indexOf(n) !== k);
        if (dup.length) errs.push(P + ": chỗ trống bị lặp số " + [...new Set(dup)].join(", ") + ".");
      }
      if (!p.questions.length) errs.push(P + ": chưa có câu hỏi nào.");
      const letters = p.type === "gapped" ? Object.keys(p.sentences || {}).filter(k => String(p.sentences[k]).trim())
        : p.type === "matching" ? (p.people || []).filter(x => String(x.text).trim()).map(x => x.id) : [];
      if (p.type === "gapped" && letters.length < p.questions.length) errs.push(P + ": số câu cho sẵn (A–" + LET[Math.max(0, letters.length - 1)] + ") ít hơn số chỗ trống.");
      if (p.type === "matching" && letters.length < 2) errs.push(P + ": cần ít nhất 2 đoạn văn (người A, B…).");
      p.questions.forEach(q => {
        const Q = P + " – câu " + q.n + ": ";
        if (allNums[q.n]) errs.push(Q + "trùng số câu với " + allNums[q.n] + ". Mỗi câu trong đề phải có số khác nhau.");
        else allNums[q.n] = P;
        if (p.type === "mc-cloze" || p.type === "mc-reading") {
          if (p.type === "mc-reading" && !String(q.q || "").trim()) errs.push(Q + "chưa có nội dung câu hỏi.");
          if (q.opts.some(o => !String(o).trim())) errs.push(Q + "thiếu phương án A–D.");
          if (q.ans === null || q.ans === undefined || q.ans === "") errs.push(Q + "chưa chọn đáp án đúng.");
        } else if (p.type === "gapped" || p.type === "matching") {
          if (p.type === "matching" && !String(q.q || "").trim()) errs.push(Q + "chưa có nội dung câu.");
          if (!q.ans) errs.push(Q + "chưa chọn đáp án đúng.");
          else if (!letters.includes(q.ans)) errs.push(Q + "đáp án " + q.ans + " không có trong danh sách.");
        } else {
          if (!q.ans || !q.ans.length) errs.push(Q + "chưa có đáp án.");
          if (p.type === "word-formation" && !String(q.stem || "").trim()) errs.push(Q + "chưa có từ gốc (in hoa).");
          if (p.type === "transform" && (!String(q.s1 || "").trim() || !String(q.key || "").trim())) errs.push(Q + "thiếu câu gốc hoặc từ khoá.");
        }
      });
    });
    return errs;
  }

  function cleanTest(d) {
    const t = { id: d.id || "c" + Date.now().toString(36), label: d.label.trim(), title: d.label.trim(), examMinutes: Math.round(Number(d.examMinutes)), parts: [] };
    d.parts.forEach((p, i) => {
      const T = TYPES[p.type], tr = s => String(s == null ? "" : s).trim();
      const out = { n: i + 1, section: T.section, type: p.type, points: Number(p.points) > 0 ? Number(p.points) : T.points,
        heading: "Part " + (i + 1) + ": " + T.name, title: tr(p.title) || T.name, instructions: tr(p.instructions) };
      if (tr(p.subtitle)) out.subtitle = tr(p.subtitle);
      if (T.gaps || p.type === "mc-reading") out.passage = tr(p.passage);
      if (p.type === "gapped") { out.sentences = {}; Object.keys(p.sentences).forEach(k => { if (tr(p.sentences[k])) out.sentences[k] = tr(p.sentences[k]); }); }
      if (p.type === "matching") out.people = p.people.filter(x => tr(x.text)).map(x => ({ id: x.id, name: tr(x.name) || x.id, text: tr(x.text) }));
      out.questions = p.questions.map(q => {
        const c = { n: q.n };
        Object.keys(q).forEach(k => {
          if (k === "n") return;
          const v = q[k];
          if (k === "ans") c.ans = Array.isArray(v) ? v.map(tr).filter(Boolean) : (typeof v === "number" ? v : (/^\d+$/.test(String(v)) && (p.type === "mc-cloze" || p.type === "mc-reading") ? Number(v) : tr(v)));
          else if (k === "opts") c.opts = v.map(tr);
          else if (k === "key" || k === "stem") c[k] = tr(v).toUpperCase();
          else if (tr(v) || k !== "ex") c[k] = tr(v);
        });
        return c;
      });
      t.parts.push(out);
    });
    return t;
  }

  /* ---------- Dán nhanh ---------- */
  function parseOptions(text) {
    // "1 A evolved B increased C risen D climbed" hoặc mỗi phương án một dòng; câu hỏi Part 5 nằm trước A.
    const blocks = String(text).replace(/\r/g, "").split(/(?:^|\n)\s*(?=\d{1,2}\s*[.)]?\s+)/).filter(b => b.trim());
    const res = {};
    blocks.forEach(b => {
      const m = b.match(/^\s*(\d{1,2})\s*[.)]?\s+([\s\S]*)$/); if (!m) return;
      const body = m[2];
      const find = (L, from, lineStart) => {
        const re = lineStart ? new RegExp("(^|\\n)\\s*" + L + "\\s*[.):]?\\s+", "g") : new RegExp("(^|\\s)" + L + "\\s*[.):]?\\s+", "g");
        re.lastIndex = from;
        const r = re.exec(body); return r ? { at: r.index, end: r.index + r[0].length } : null;
      };
      for (const lineStart of [true, false]) {
        const pos = []; let from = 0, ok = true;
        for (const L of ["A", "B", "C", "D"]) { const f = find(L, from, lineStart); if (!f) { ok = false; break; } pos.push(f); from = f.end; }
        if (!ok) continue;
        const opts = pos.map((f, i) => body.slice(f.end, i < 3 ? pos[i + 1].at : undefined).replace(/\s+/g, " ").trim());
        res[Number(m[1])] = { q: body.slice(0, pos[0].at).replace(/\s+/g, " ").trim(), opts };
        break;
      }
    });
    return res;
  }
  function parseKey(text, letters) {
    const res = {};
    if (letters) {
      String(text).replace(/(\d{1,2})\s*[.):\-–]?\s*([A-H])\b/g, (m, n, l) => { res[Number(n)] = l; return m; });
      return res;
    }
    const parts = (" " + String(text).replace(/\r/g, "")).split(/(?:^|\s)(\d{1,2})\s*[.):\-–]?\s+/);
    for (let i = 1; i < parts.length; i += 2) {
      const ans = String(parts[i + 1] || "").replace(/\s+/g, " ").trim();
      if (ans) res[Number(parts[i])] = ans;
    }
    return res;
  }

  /* ---------- Render ---------- */
  function sideHTML() {
    const list = custom.length ? custom.map(t => {
      const nq = t.parts.reduce((a, p) => a + p.questions.length, 0);
      return `<div class="ed-item ${draft && draft.id === t.id ? "active" : ""}">
        <div class="ed-item-t">${esc(t.label)}</div>
        <div class="muted ed-item-m">${t.parts.length} Part • ${nq} câu • ${t.examMinutes} phút</div>
        <div class="ed-item-a">
          <button class="link" data-act="edit" data-id="${t.id}">Sửa</button>
          <button class="link" data-act="try" data-id="${t.id}">Làm thử</button>
          <button class="link" data-act="export" data-id="${t.id}">Xuất</button>
          <button class="link danger" data-act="del" data-id="${t.id}">Xoá</button>
        </div></div>`;
    }).join("") : `<p class="muted" data-css="margin:0">Chưa có đề tự soạn.</p>`;
    return `<aside class="ed-side">
      <button class="btn btn-primary full" data-act="new">＋ Tạo đề mới</button>
      <div class="ed-side-row">
        <button class="btn btn-ghost" data-act="import">Nhập JSON</button>
        <button class="btn btn-ghost" data-act="exportAll" ${custom.length ? "" : "disabled"}>Xuất tất cả</button>
      </div>
      <h3>Đề của bạn</h3>${list}
      <p class="muted ed-note">Đề lưu trên trình duyệt này. Nhớ <strong>xuất JSON</strong> để sao lưu hoặc chép sang máy khác.</p>
    </aside>`;
  }

  const inp = (path, val, ph, extra) => `<input class="input" data-path="${path}" value="${esc(val)}" placeholder="${esc(ph || "")}" ${extra || ""}>`;
  const area = (path, val, ph, rows, extra) => `<textarea class="input" data-path="${path}" rows="${rows || 3}" placeholder="${esc(ph || "")}" ${extra || ""}>${esc(val)}</textarea>`;
  const field = (label, html, cls) => `<label class="ed-field ${cls || ""}"><span>${label}</span>${html}</label>`;

  function questionHTML(p, pi, q, qi) {
    const base = `parts.${pi}.questions.${qi}`, T = TYPES[p.type];
    const del = T.gaps ? "" : `<button class="icon-btn" data-act="delQ" data-p="${pi}" data-q="${qi}" title="Xoá câu">✕</button>`;
    let body = "";
    const letterSelect = keys => `<select class="input sel" data-path="${base}.ans"><option value="">– Đáp án –</option>${keys.map(k => `<option ${q.ans === k ? "selected" : ""}>${k}</option>`).join("")}</select>`;
    const mcOpts = () => `<div class="ed-opts">${q.opts.map((o, k) => `<div class="ed-opt">
        <label class="radio" title="Đánh dấu là đáp án đúng"><input type="radio" name="r-${pi}-${qi}" data-path="${base}.ans" data-kind="int" value="${k}" ${Number(q.ans) === k && q.ans !== null && q.ans !== "" ? "checked" : ""}><span>${LET[k]}</span></label>
        ${inp(`${base}.opts.${k}`, o, "Phương án " + LET[k])}</div>`).join("")}</div>`;
    switch (p.type) {
      case "mc-cloze": body = mcOpts(); break;
      case "mc-reading": body = area(`${base}.q`, q.q, "Nội dung câu hỏi", 2) + mcOpts(); break;
      case "open-cloze": body = field("Đáp án (nhiều đáp án cách nhau bằng /)", inp(`${base}.ans`, ansText(q.ans), "vd: until / till", 'data-kind="list"')); break;
      case "word-formation": body = `<div class="ed-grid2">${field("Từ gốc (IN HOA)", inp(`${base}.stem`, q.stem, "POPULAR"))}${field("Đáp án (cách nhau bằng /)", inp(`${base}.ans`, ansText(q.ans), "popularity", 'data-kind="list"'))}</div>`; break;
      case "transform": body = field("Câu gốc", inp(`${base}.s1`, q.s1, "I haven't seen my cousin for three years.")) +
        `<div class="ed-grid3">${field("Từ khoá", inp(`${base}.key`, q.key, "LAST"))}${field("Phần đầu câu 2", inp(`${base}.before`, q.before, "The"))}${field("Phần cuối câu 2", inp(`${base}.after`, q.after, "my cousin was three years ago."))}</div>` +
        field("Đáp án – phần điền vào (cách nhau bằng /)", inp(`${base}.ans`, ansText(q.ans), "last time I saw", 'data-kind="list"')); break;
      case "gapped": body = letterSelect(Object.keys(p.sentences || {})); break;
      case "matching": body = `<div class="ed-grid-q">${inp(`${base}.q`, q.q, "Which person… (nội dung câu)")}${letterSelect((p.people || []).map(x => x.id))}</div>`; break;
    }
    const ex = inp(`${base}.ex`, q.ex, "Giải thích (không bắt buộc)");
    return `<div class="ed-q"><div class="ed-q-h"><span class="qnum">Câu ${q.n}</span>${del}</div>${body}<div class="ed-ex">${ex}</div></div>`;
  }

  function partHTML(p, pi) {
    const T = TYPES[p.type], base = `parts.${pi}`;
    const typeSel = `<select class="input sel" data-act-change="type" data-p="${pi}">${TYPE_ORDER.map(k => `<option value="${k}" ${k === p.type ? "selected" : ""}>${TYPES[k].name}</option>`).join("")}</select>`;
    let body = `<div class="ed-grid2">${field("Tiêu đề bài", inp(`${base}.title`, p.title, T.name))}${field("Điểm mỗi câu", inp(`${base}.points`, p.points, "", 'type="number" min="1" max="5" data-kind="num"'))}</div>`;
    if (p.type === "gapped" || p.type === "mc-reading") body += field("Dòng giới thiệu (không bắt buộc)", inp(`${base}.subtitle`, p.subtitle, "Câu tóm tắt in đậm dưới tiêu đề"));
    body += field("Hướng dẫn", area(`${base}.instructions`, p.instructions, "", 2));

    if (T.gaps) {
      body += `<div class="ed-field"><span>Bài đọc – đánh dấu chỗ trống bằng <code>[[số câu]]</code>, cách đoạn bằng một dòng trống</span>
        ${area(`${base}.passage`, p.passage, "Over the last decade, urban gardening has [[1]] from a niche hobby…", 9, `data-passage="${pi}"`)}
        <div class="ed-row">
          ${field("Số câu đầu tiên", inp(`${base}.start`, p.start, "", 'type="number" min="0" data-kind="num" data-css="width:90px"'), "inline")}
          <button class="btn btn-ghost sm" data-act="insertGap" data-p="${pi}">Chèn chỗ trống tiếp theo</button>
          <span class="muted sm">${p.questions.length} chỗ trống: ${p.questions.map(q => q.n).join(", ") || "–"}</span>
        </div></div>`;
    } else if (p.type === "mc-reading") {
      body += field("Bài đọc (cách đoạn bằng một dòng trống)", area(`${base}.passage`, p.passage, "", 9));
    }
    if (!T.gaps) body += `<div class="ed-row">${field("Số câu đầu tiên", inp(`${base}.start`, p.start, "", 'type="number" min="0" data-kind="num" data-renumber="1" data-css="width:90px"'), "inline")}</div>`;

    if (p.type === "gapped") {
      body += `<div class="ed-field"><span>Các câu cho sẵn (gồm cả câu thừa)</span>${Object.keys(p.sentences).map(k =>
        `<div class="ed-opt"><span class="letter">${k}</span>${inp(`${base}.sentences.${k}`, p.sentences[k], "Câu " + k)}</div>`).join("")}
        <div class="ed-row"><button class="btn btn-ghost sm" data-act="addSentence" data-p="${pi}" ${Object.keys(p.sentences).length >= 8 ? "disabled" : ""}>＋ Thêm câu</button>
        <button class="btn btn-ghost sm" data-act="delSentence" data-p="${pi}" ${Object.keys(p.sentences).length <= 2 ? "disabled" : ""}>Bớt câu cuối</button></div></div>`;
    }
    if (p.type === "matching") {
      body += `<div class="ed-field"><span>Các đoạn văn / người (A, B, C…)</span>${p.people.map((x, k) =>
        `<div class="ed-person"><div class="ed-opt"><span class="letter">${x.id}</span>${inp(`${base}.people.${k}.name`, x.name, "Tên / tiêu đề đoạn " + x.id)}</div>${area(`${base}.people.${k}.text`, x.text, "Nội dung đoạn " + x.id, 4)}</div>`).join("")}
        <div class="ed-row"><button class="btn btn-ghost sm" data-act="addPerson" data-p="${pi}" ${p.people.length >= 8 ? "disabled" : ""}>＋ Thêm đoạn</button>
        <button class="btn btn-ghost sm" data-act="delPerson" data-p="${pi}" ${p.people.length <= 2 ? "disabled" : ""}>Bớt đoạn cuối</button></div></div>`;
    }

    const letters = p.type === "gapped" || p.type === "matching";
    const hasOpts = p.type === "mc-cloze" || p.type === "mc-reading";
    body += `<details class="ed-quick"><summary>Dán nhanh ${hasOpts ? "phương án & " : ""}đáp án</summary>
      ${hasOpts ? `<div class="ed-field"><span>Phương án – mỗi câu bắt đầu bằng số câu, vd: <code>1 A evolved B increased C risen D climbed</code>${p.type === "mc-reading" ? " (câu hỏi đặt trước A)" : ""}</span>
        <textarea class="input" rows="4" data-quick="opts-${pi}"></textarea>
        <div class="ed-row"><button class="btn btn-ghost sm" data-act="quickOpts" data-p="${pi}">Điền phương án</button></div></div>` : ""}
      <div class="ed-field"><span>Đáp án – vd: ${letters || hasOpts ? "<code>1A 2B 3C</code> hoặc mỗi dòng một câu" : "<code>9 for</code>, mỗi dòng một câu; nhiều đáp án cách nhau bằng /"}</span>
        <textarea class="input" rows="4" data-quick="key-${pi}"></textarea>
        <div class="ed-row"><button class="btn btn-ghost sm" data-act="quickKey" data-p="${pi}">Điền đáp án</button></div></div>
    </details>`;

    body += `<div class="ed-qs">${p.questions.length ? p.questions.map((q, qi) => questionHTML(p, pi, q, qi)).join("") :
      `<p class="muted">Chưa có câu nào. ${T.gaps ? "Chèn <code>[[số câu]]</code> vào bài đọc, danh sách câu sẽ tự cập nhật." : ""}</p>`}</div>`;
    if (!T.gaps) body += `<button class="btn btn-ghost sm" data-act="addQ" data-p="${pi}">＋ Thêm câu</button>`;

    const n = draft.parts.length;
    return `<div class="ed-part" id="ed-part-${pi}">
      <div class="ed-part-h">
        <span class="badge ${T.section === "READING" ? "read" : "uoe"}">${T.section === "READING" ? "READING" : "UOE"}</span>
        <strong>Part ${pi + 1}</strong>${typeSel}
        <span class="sp"></span>
        <button class="icon-btn" data-act="upPart" data-p="${pi}" ${pi === 0 ? "disabled" : ""} title="Lên">↑</button>
        <button class="icon-btn" data-act="downPart" data-p="${pi}" ${pi === n - 1 ? "disabled" : ""} title="Xuống">↓</button>
        <button class="icon-btn" data-act="delPart" data-p="${pi}" title="Xoá Part">✕</button>
      </div>
      <div class="ed-part-b">${body}</div></div>`;
  }

  function mainHTML() {
    if (!draft) {
      return `<section class="ed-main"><div class="empty">
        <h2 data-css="margin:0 0 8px;color:var(--text)">Soạn đề luyện thi</h2>
        <p>Tạo đề mới theo định dạng B2 First (Part 1–7), hoặc nhập file JSON đã xuất trước đó.</p>
        <button class="btn btn-primary" data-act="new">＋ Tạo đề mới</button></div></section>`;
    }
    return `<section class="ed-main">
      <details class="tips ed-guide"><summary><strong>Hướng dẫn nhanh</strong></summary><ul>
        <li>Mỗi đề mới có sẵn 7 Part theo thứ tự đề thi thật. Bạn có thể đổi dạng, xoá hoặc thêm Part.</li>
        <li>Part 1, 2, 3, 6: gõ hoặc dán bài đọc, đặt <code>[[1]]</code>, <code>[[2]]</code>… vào chỗ trống. Danh sách câu tự cập nhật khi bạn rời ô bài đọc.</li>
        <li>Đáp án điền từ: nhiều đáp án đúng thì cách nhau bằng dấu <code>/</code>, vd <code>although / though / while</code>. Khi chấm không phân biệt hoa thường.</li>
        <li>Mở mục <em>Dán nhanh</em> để dán cả bảng đáp án (vd <code>1A 2B 3C…</code>) thay vì chọn từng câu.</li>
        <li>Số câu không được trùng nhau giữa các Part trong cùng một đề.</li>
      </ul></details>
      <div class="ed-card"><div class="ed-grid2">
        ${field("Tên đề", inp("label", draft.label, "Đề 4 (Full P1–7)"))}
        ${field("Thời gian thi thử (phút)", inp("examMinutes", draft.examMinutes, "75", 'type="number" min="1" data-kind="num"'))}
      </div></div>
      ${draft.parts.map(partHTML).join("")}
      <div class="ed-row ed-addpart">
        <select class="input sel" id="newPartType">${TYPE_ORDER.map(k => `<option value="${k}">${TYPES[k].name}</option>`).join("")}</select>
        <button class="btn btn-ghost" data-act="addPart">＋ Thêm Part</button>
      </div>
      <div class="ed-footer">
        ${errors.length ? `<div class="ed-errors"><strong>Cần sửa ${errors.length} lỗi trước khi lưu:</strong><ul>${errors.slice(0, 12).map(e => `<li>${esc(e)}</li>`).join("")}${errors.length > 12 ? `<li>… và ${errors.length - 12} lỗi khác</li>` : ""}</ul></div>` : ""}
        <div class="ed-row">
          <span class="muted sm">Bản nháp được tự lưu.</span><span class="sp"></span>
          <button class="btn btn-ghost" data-act="cancel">Huỷ</button>
          <button class="btn btn-primary" data-act="save">Lưu đề</button>
          <button class="btn btn-success" data-act="saveTry">Lưu &amp; làm thử</button>
        </div>
      </div>
    </section>`;
  }

  function render() {
    const y = root.scrollTop;
    root.innerHTML = `<div class="ed-wrap">${sideHTML()}${mainHTML()}</div>`;
    root.scrollTop = y;
  }

  /* ---------- Gán giá trị ---------- */
  function setPath(path, value) {
    const keys = path.split(".");
    let o = draft;
    for (let i = 0; i < keys.length - 1; i++) o = o[keys[i]];
    o[keys[keys.length - 1]] = value;
  }
  function readInput(t) {
    const kind = t.dataset.kind;
    if (kind === "list") return splitAns(t.value);
    if (kind === "int") return Number(t.value);
    if (kind === "num") return t.value === "" ? "" : Number(t.value);
    return t.value;
  }
  root.addEventListener("input", e => {
    const t = e.target;
    if (!draft || !t.dataset.path || t.type === "radio") return;
    setPath(t.dataset.path, readInput(t));
    saveDraft();
  });
  root.addEventListener("change", e => {
    const t = e.target;
    if (!draft) return;
    if (t.dataset.actChange === "type") {
      const pi = Number(t.dataset.p), p = draft.parts[pi];
      const hasContent = p.passage.trim() || p.questions.some(q => JSON.stringify(q) !== JSON.stringify(blankQ(p.type, q.n)));
      if (hasContent && !confirm("Đổi dạng bài sẽ xoá nội dung đã nhập của Part " + (pi + 1) + ". Tiếp tục?")) { t.value = p.type; return; }
      draft.parts[pi] = blankPart(t.value);
      saveDraft(); render(); return;
    }
    if (t.dataset.path) {
      setPath(t.dataset.path, readInput(t));
      if (t.dataset.passage !== undefined) syncGaps(draft.parts[Number(t.dataset.passage)]);
      if (t.dataset.renumber) syncGaps(draft.parts[Number(t.dataset.path.split(".")[1])]);
      saveDraft();
      if (t.dataset.passage !== undefined || t.dataset.renumber || t.type === "radio") render();
    }
  });

  /* ---------- Thao tác ---------- */
  function startEdit(d) { draft = d; errors = []; saveDraft(); render(); root.scrollTop = 0; }
  function confirmDiscard() {
    return !draft || confirm("Bỏ bản nháp đang soạn (" + (draft.label || "chưa đặt tên") + ")?");
  }
  function download(name, obj) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function saveDraftAsTest(openAfter) {
    draft.parts.forEach(syncGaps);
    errors = validate(draft);
    if (errors.length) { render(); const f = root.querySelector(".ed-footer"); if (f) f.scrollIntoView({ behavior: "smooth", block: "end" }); return; }
    const t = cleanTest(draft);
    const idx = custom.findIndex(x => x.id === t.id);
    if (idx >= 0) custom[idx] = t; else custom.push(t);
    if (!persist()) return;
    draft = null; errors = []; clearDraft();
    if (window.FCEApp) { window.FCEApp.forget(t.id); window.FCEApp.reload(openAfter ? t.id : null); }
    if (!openAfter) render();
    toast("Đã lưu " + t.label);
  }

  root.addEventListener("click", e => {
    const b = e.target.closest("[data-act]"); if (!b || b.disabled) return;
    const act = b.dataset.act, pi = Number(b.dataset.p), qi = Number(b.dataset.q), id = b.dataset.id;
    const p = draft && !isNaN(pi) ? draft.parts[pi] : null;
    switch (act) {
      case "new": if (confirmDiscard()) startEdit(blankTest()); break;
      case "edit": { const t = custom.find(x => x.id === id); if (t && (draft && draft.id === id || confirmDiscard())) startEdit(toDraft(t)); break; }
      case "try": if (window.FCEApp) window.FCEApp.reload(id); break;
      case "export": { const t = custom.find(x => x.id === id); if (t) download(t.label, { format: "fce-practice", version: 1, tests: [t] }); break; }
      case "exportAll": download("FCE-de-tu-soan", { format: "fce-practice", version: 1, tests: custom }); break;
      case "import": fileInput.value = ""; fileInput.click(); break;
      case "del": {
        const t = custom.find(x => x.id === id); if (!t) break;
        if (!confirm("Xoá đề \"" + t.label + "\"? Không thể hoàn tác (nên xuất JSON trước nếu cần giữ lại).")) break;
        custom = custom.filter(x => x.id !== id); persist();
        if (draft && draft.id === id) { draft = null; clearDraft(); }
        if (window.FCEApp) { window.FCEApp.forget(id); window.FCEApp.reload(); }
        render(); toast("Đã xoá đề"); break;
      }
      case "cancel": if (confirmDiscard()) { draft = null; errors = []; clearDraft(); render(); } break;
      case "save": saveDraftAsTest(false); break;
      case "saveTry": saveDraftAsTest(true); break;
      case "addPart": {
        const type = root.querySelector("#newPartType").value;
        draft.parts.push(blankPart(type)); saveDraft(); render();
        const el = document.getElementById("ed-part-" + (draft.parts.length - 1)); if (el) el.scrollIntoView({ behavior: "smooth" });
        break;
      }
      case "delPart": if (confirm("Xoá Part " + (pi + 1) + "?")) { draft.parts.splice(pi, 1); saveDraft(); render(); } break;
      case "upPart": case "downPart": {
        const j = act === "upPart" ? pi - 1 : pi + 1;
        [draft.parts[pi], draft.parts[j]] = [draft.parts[j], draft.parts[pi]]; saveDraft(); render(); break;
      }
      case "insertGap": {
        const ta = root.querySelector(`[data-passage="${pi}"]`);
        const used = markers(p.passage);
        const next = used.length ? Math.max(...used) + 1 : Number(p.start) || TYPES[p.type].start;
        const ins = "[[" + next + "]]";
        const s = ta.selectionStart != null ? ta.selectionStart : p.passage.length, en = ta.selectionEnd != null ? ta.selectionEnd : s;
        const before = p.passage.slice(0, s), after = p.passage.slice(en);
        const pad = (before && !/\s$/.test(before) ? " " : "") + ins + (after && !/^\s/.test(after) ? " " : "");
        p.passage = before + pad + after;
        syncGaps(p); saveDraft(); render();
        const ta2 = root.querySelector(`[data-passage="${pi}"]`); if (ta2) { ta2.focus(); const c = (before + pad).length; ta2.setSelectionRange(c, c); }
        break;
      }
      case "addQ": p.questions.push(blankQ(p.type, 0)); syncGaps(p); saveDraft(); render(); break;
      case "delQ": p.questions.splice(qi, 1); syncGaps(p); saveDraft(); render(); break;
      case "addSentence": { const k = LET[Object.keys(p.sentences).length]; if (k) p.sentences[k] = ""; saveDraft(); render(); break; }
      case "delSentence": { const ks = Object.keys(p.sentences); delete p.sentences[ks[ks.length - 1]]; saveDraft(); render(); break; }
      case "addPerson": { const k = LET[p.people.length]; if (k) p.people.push({ id: k, name: "", text: "" }); saveDraft(); render(); break; }
      case "delPerson": p.people.pop(); saveDraft(); render(); break;
      case "quickOpts": {
        const text = root.querySelector(`[data-quick="opts-${pi}"]`).value;
        const parsed = parseOptions(text); let c = 0;
        p.questions.forEach(q => { const r = parsed[q.n]; if (r) { q.opts = r.opts; if (p.type === "mc-reading" && r.q) q.q = r.q; c++; } });
        saveDraft(); render();
        toast(c ? "Đã điền phương án cho " + c + " câu" : "Không đọc được phương án – kiểm tra số câu và các chữ A B C D");
        break;
      }
      case "quickKey": {
        const text = root.querySelector(`[data-quick="key-${pi}"]`).value;
        const letterType = ["mc-cloze", "mc-reading", "gapped", "matching"].includes(p.type);
        const parsed = parseKey(text, letterType); let c = 0;
        p.questions.forEach(q => {
          const v = parsed[q.n]; if (v === undefined) return;
          if (p.type === "mc-cloze" || p.type === "mc-reading") { const k = LET.indexOf(v); if (k >= 0 && k < 4) { q.ans = k; c++; } }
          else if (letterType) { q.ans = v; c++; }
          else { q.ans = splitAns(v); c++; }
        });
        saveDraft(); render();
        toast(c ? "Đã điền đáp án cho " + c + " câu" : "Không tìm thấy đáp án khớp với số câu của Part này");
        break;
      }
    }
  });

  fileInput.addEventListener("change", () => {
    const f = fileInput.files && fileInput.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      let data;
      try { data = JSON.parse(reader.result); } catch (e) { alert("File không phải JSON hợp lệ."); return; }
      const list = Array.isArray(data) ? data : (data && Array.isArray(data.tests) ? data.tests : [data]);
      const builtin = (window.FCEApp && window.FCEApp.builtinIds) || [];
      let added = 0; const bad = [];
      list.forEach((t, i) => {
        if (!t || !Array.isArray(t.parts)) { bad.push("Mục " + (i + 1) + ": không đúng định dạng đề."); return; }
        const d = toDraft(t);
        d.parts.forEach(syncGaps);
        const errs = validate(d);
        if (errs.length) { bad.push((t.label || "Mục " + (i + 1)) + ": " + errs[0]); return; }
        const ct = cleanTest(d);
        if (!ct.id || builtin.includes(ct.id) || custom.some(x => x.id === ct.id)) {
          const same = custom.find(x => x.id === ct.id);
          if (same && confirm("Đề \"" + same.label + "\" đã có. Ghi đè bằng bản trong file?")) { custom[custom.indexOf(same)] = ct; added++; return; }
          ct.id = "c" + Date.now().toString(36) + i;
        }
        custom.push(ct); added++;
      });
      persist();
      if (window.FCEApp) window.FCEApp.reload();
      render();
      alert("Đã nhập " + added + " đề." + (bad.length ? "\n\nBỏ qua:\n" + bad.join("\n") : ""));
    };
    reader.readAsText(f);
  });

  window.FCEEditor = {
    render,
    newTest() { if (!draft) startEdit(blankTest()); else render(); },
    edit(id) { const t = custom.find(x => x.id === id); if (!t) return render(); if (draft && draft.id === id) return render(); if (confirmDiscard()) startEdit(toDraft(t)); else render(); }
  };
})();
