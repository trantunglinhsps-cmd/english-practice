/* FCE Practice AI – học từ vựng theo chủ đề: danh sách, thẻ ghi nhớ, trắc nghiệm, nghe & viết.
   Cũng cung cấp window.FCESpeak (giọng đọc tiếng Anh của trình duyệt) cho phần Dictation. */
(function () {
  "use strict";

  const TOPICS = window.FCE_VOCAB || [];
  const NS = window.FCE_NS || "fce:";
  const store = {
    get(k, d) { try { const v = localStorage.getItem(NS + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }
  };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const toast = m => window.FCEApp && window.FCEApp.toast(m);

  /* ---------- Giọng đọc ---------- */
  const synth = window.speechSynthesis;
  let voices = [];
  function loadVoices() { voices = synth ? synth.getVoices().filter(v => /^en(-|_|$)/i.test(v.lang)) : []; }
  if (synth) { loadVoices(); synth.addEventListener && synth.addEventListener("voiceschanged", () => { loadVoices(); if (window.FCEDictation && view() === "dictation") window.FCEDictation.render(); }); }
  function currentVoice() {
    // Dùng chung giọng "Người dẫn" chọn ở Cài đặt → Giọng đọc
    const sk = window.FCESkills && window.FCESkills.voice && window.FCESkills.voice("N");
    if (sk) return sk;
    const saved = store.get("voice", "");
    return voices.find(v => v.voiceURI === saved) || voices.find(v => /en-GB/i.test(v.lang)) || voices.find(v => /en-US/i.test(v.lang)) || voices[0] || null;
  }
  // Phát file thu sẵn; dùng lại một thẻ <audio> để iPhone/iPad cho phát tiếp sau lần bấm đầu tiên
  let player = null;
  function stopPlayer() { if (player) { player.onended = player.onerror = null; player.pause(); } }
  function playFile(src, rate, onend, fallback) {
    const a = player || (player = new Audio());
    let over = false;
    const once = fn => () => { if (over) return; over = true; a.onended = a.onerror = null; if (fn) fn(); };
    const failed = once(fallback);
    a.onended = once(onend); a.onerror = failed;
    a.src = src; a.defaultPlaybackRate = a.playbackRate = rate;
    const mine = a.onerror, pr = a.play();
    // Bị dừng hoặc chuyển câu giữa chừng (AbortError) thì không đọc lại bằng giọng trình duyệt
    if (pr && pr.catch) pr.catch(() => { if (a.onerror === mine) failed(); });
  }
  window.FCESpeak = {
    available: !!synth,
    voices: () => voices,
    current: currentVoice,
    setVoice(uri) {
      store.set("voice", uri);
      const v = voices.find(x => x.voiceURI === uri);
      if (v && window.FCESkills && window.FCESkills.setVoice) window.FCESkills.setVoice("N", v.name);
    },
    speak(text, opts) {
      opts = opts || {};
      this.stop();
      // opts.rec: vai của file thu sẵn (D = Dictation, J… = Hành trình, V = Từ vựng); câu chưa thu hoặc file lỗi thì đọc bằng giọng trình duyệt
      const src = opts.rec && this.recorded(opts.rec, text);
      if (src) { playFile(src, opts.rate || 1, opts.onend, () => this.speak(text, Object.assign({}, opts, { rec: "" }))); return; }
      if (!synth) { toast("Trình duyệt không hỗ trợ đọc văn bản."); if (opts.onend) opts.onend(); return; }
      const u = new SpeechSynthesisUtterance(text);
      // opts.role: vai giọng (M, F, M2, F2) chọn ở Cài đặt → Giọng đọc; không có thì dùng giọng Người dẫn
      const v = (opts.role && window.FCESkills && window.FCESkills.voice && window.FCESkills.voice(opts.role)) || currentVoice();
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-GB";
      u.rate = opts.rate || 0.95;
      u.pitch = opts.pitch || 1;
      if (opts.onend) { u.onend = opts.onend; u.onerror = opts.onend; }
      synth.speak(u);
    },
    recorded: (role, text) => window.FCESkills && window.FCESkills.recorded ? window.FCESkills.recorded(role, text) : null,
    stop() { stopPlayer(); if (synth) synth.cancel(); }
  };
  const speak = t => window.FCESpeak.speak(t, { rec: "V", rate: window.FCESpeak.recorded("V", t) ? 1 : 0.9 });   // vai V: file thu sẵn của Từ vựng

  /* ---------- Tiến độ ---------- */
  let progress = store.get("vocab", {});
  const pkey = (t, w) => t.id + "|" + w.w;
  const isKnown = (t, w) => !!(progress[pkey(t, w)] && progress[pkey(t, w)].k);
  function mark(t, w, known) {
    const k = pkey(t, w), p = progress[k] || { k: false, c: 0, x: 0 };
    p.k = known; if (known) p.c++; else p.x++;
    progress[k] = p; store.set("vocab", progress);
  }
  const knownCount = t => t.words.filter(w => isKnown(t, w)).length;

  /* ---------- Trạng thái ---------- */
  const root = document.getElementById("vocabView");
  const view = () => { const v = document.querySelector(".view:not([hidden])"); return v ? v.id.replace("View", "") : ""; };
  const st = { topic: null, tab: "list", flash: null, quiz: null, spell: null, gap: null, game: null, guess: null };
  const DEFS = window.FCE_VOCAB_DEFS || {};
  const XP = (n, k) => window.FCELevel ? window.FCELevel.add(n, k) : 0;
  const BADGE = id => { if (window.FCELevel) window.FCELevel.badge(id); };

  const topic = () => TOPICS.find(t => t.id === st.topic);

  /* ---------- Lưu lượt đang làm dở (Trắc nghiệm, Nghe & viết, Điền từ, Đoán từ) ----------
     vocabCur = { "chủ đề|tab": { ... } } – lưu từ dưới dạng chữ, khi mở lại thì tra lại trong chủ đề. */
  const Steps = () => window.FCESteps;
  let vcur = store.get("vocabCur", {});
  const ckey = () => st.topic + "|" + st.tab;
  function saveRun() {
    const t = topic(); if (!t) return;
    const k = ckey(), wq = q => ({ w: q.w.w, dir: q.dir, text: q.text, opts: q.opts.map(o => o.w), picked: q.picked ? q.picked.w : null });
    let data = null, len = 0, i = 0;
    if (st.tab === "quiz" && st.quiz) { data = { qs: st.quiz.qs.map(wq), i: st.quiz.i }; len = st.quiz.qs.length; i = st.quiz.i; }
    if (st.tab === "gap" && st.gap) { data = { qs: st.gap.qs.map(wq), i: st.gap.i }; len = st.gap.qs.length; i = st.gap.i; }
    if (st.tab === "spell" && st.spell) { data = { order: st.spell.order.map(w => w.w), i: st.spell.i, hist: st.spell.hist }; len = st.spell.order.length; i = st.spell.i; }
    if (st.tab === "guess" && st.guess) { data = { order: st.guess.order.map(w => w.w), i: st.guess.i, hist: st.guess.hist }; len = st.guess.order.length; i = st.guess.i; }
    if (!data) return;
    if (i >= len || !len) delete vcur[k]; else vcur[k] = Object.assign(data, { at: Date.now() });
    store.set("vocabCur", vcur);
  }
  function loadRun(t, tab) {
    const d = vcur[t.id + "|" + tab]; if (!d) return false;
    const W = w => t.words.find(x => x.w === w);
    try {
      if (tab === "quiz" || tab === "gap") {
        const qs = d.qs.map(q => ({ w: W(q.w), dir: q.dir, text: q.text, opts: q.opts.map(W), picked: q.picked ? W(q.picked) : null }));
        if (qs.some(q => !q.w || q.opts.some(o => !o))) return false;
        st[tab] = { qs, i: Math.min(d.i || 0, qs.length - 1), score: qs.filter(q => q.picked && q.picked === q.w).length };
      } else {
        const order = d.order.map(W); if (order.some(w => !w)) return false;
        const hist = d.hist || [];
        st[tab] = { order, i: 0, hist, score: hist.filter(h => h && h.ok).length, hint: 0, checked: false, ok: false, value: "" };
        loadStep(st[tab], Math.min(d.i || 0, order.length - 1));
      }
      return true;
    } catch (e) { return false; }
  }
  function loadStep(s, i) { // Nghe & viết / Đoán từ: chuyển tới câu i, lấy lại bài đã làm
    const h = s.hist[i];
    Object.assign(s, { i, checked: !!h, ok: h ? h.ok : false, value: h ? h.value : "", hint: h ? h.hint || 0 : 0 });
  }
  const qStatus = q => q.picked === null ? "" : q.picked === q.w ? "ok" : "bad";
  const hStatus = h => !h ? "" : h.ok ? "ok" : "bad";
  const runBar = (statuses, i) => Steps().html(statuses, i, "data-v");
  const newRunBtn = `<button class="link" data-v="runNew">↺ Lượt mới</button>`;

  /* ---------- Render ---------- */
  function render() {
    if (!st.topic) return renderTopics();
    const t = topic();
    const tabs = [["list", "Danh sách từ"], ["flash", "Thẻ ghi nhớ"], ["quiz", "Trắc nghiệm"], ["spell", "Nghe & viết"], ["gap", "Điền từ"], ["games", "Trò chơi"], ["guess", "Đoán từ"]];
    let body = "";
    if (st.tab === "list") body = listHTML(t);
    if (st.tab === "flash") body = flashHTML(t);
    if (st.tab === "quiz") body = quizHTML(t);
    if (st.tab === "spell") body = spellHTML(t);
    if (st.tab === "gap") body = gapHTML(t);
    if (st.tab === "games") body = gamesHTML(t);
    if (st.tab === "guess") body = guessHTML(t);
    const kc = knownCount(t);
    root.innerHTML = `<div class="page">
      <button class="back" data-v="back">← Tất cả chủ đề</button>
      <div class="page-head"><div><h1>${t.icon} ${esc(t.title)}</h1><p class="muted">${esc(t.vi)} • ${kc}/${t.words.length} từ đã thuộc</p></div>
        <div class="progress" data-css="width:200px;margin-top:12px"><span data-css="width:${Math.round(kc / t.words.length * 100)}%"></span></div></div>
      <div class="tabs-line">${tabs.map(([k, l]) => `<button data-v="tab" data-tab="${k}" class="${st.tab === k ? "active" : ""}">${l}</button>`).join("")}</div>
      ${body}
    </div>`;
    const inp = root.querySelector("#spellInput"); if (inp && !st.spell.checked) inp.focus();
    const gi = root.querySelector("#guessInput"); if (gi && !st.guess.checked) gi.focus();
    mountShark();
  }

  function renderTopics() {
    const total = TOPICS.reduce((a, t) => a + t.words.length, 0), known = TOPICS.reduce((a, t) => a + knownCount(t), 0);
    root.innerHTML = `<div class="page">
      <div class="page-head"><div><h1>Từ vựng theo chủ đề</h1><p class="muted">${TOPICS.length} chủ đề thường gặp trong B2 First • ${known}/${total} từ đã thuộc. Bấm 🔊 để nghe phát âm.</p></div></div>
      <div class="topic-grid">${TOPICS.map(t => {
        const kc = knownCount(t), pct = Math.round(kc / t.words.length * 100);
        return `<button class="topic" data-v="open" data-id="${t.id}">
          <span class="ic">${t.icon}</span><span class="t">${esc(t.title)}</span><span class="m muted">${esc(t.vi)} • ${t.words.length} từ</span>
          <span class="progress"><span data-css="width:${pct}%"></span></span><span class="m muted">${kc}/${t.words.length} đã thuộc</span>
        </button>`;
      }).join("")}</div></div>`;
  }

  function listHTML(t) {
    return `<div class="panel"><table class="word-table"><thead><tr><th></th><th>Từ</th><th>Nghĩa</th><th>Ví dụ</th></tr></thead><tbody>
      ${t.words.map((w, i) => `<tr>
        <td><button class="link" data-v="toggle" data-i="${i}" title="${isKnown(t, w) ? "Đã thuộc – bấm để bỏ" : "Đánh dấu đã thuộc"}"><span class="known-dot ${isKnown(t, w) ? "on" : ""}"></span></button></td>
        <td><div class="w">${esc(w.w)} <button class="link" data-v="say" data-text="${esc(w.w)}" aria-label="Nghe">🔊</button></div><span class="pos">${esc(w.pos)}</span></td>
        <td>${esc(w.vi)}</td>
        <td class="ex">${esc(w.ex)} <button class="link" data-v="say" data-text="${esc(w.ex)}" aria-label="Nghe câu">🔊</button></td>
      </tr>`).join("")}</tbody></table></div>`;
  }

  /* --- Thẻ ghi nhớ --- */
  function newFlash(t, onlyUnknown) {
    let deck = t.words.map((w, i) => i);
    if (onlyUnknown) deck = deck.filter(i => !isKnown(t, t.words[i]));
    st.flash = { deck: shuffle(deck), i: 0, flipped: false, onlyUnknown, got: 0 };
  }
  function flashHTML(t) {
    const f = st.flash;
    if (!f.deck.length) return `<div class="panel result-big"><div class="v">🎉</div><p>Bạn đã thuộc hết từ của chủ đề này.</p><button class="btn btn-primary" data-v="flashAll">Ôn lại tất cả</button></div>`;
    if (f.i >= f.deck.length) {
      return `<div class="panel result-big"><div class="v">${f.got}/${f.deck.length}</div><p>từ bạn đánh dấu đã nhớ trong lượt này.</p>
        <div class="flash-actions"><button class="btn btn-ghost" data-v="flashAll">Ôn lại tất cả</button><button class="btn btn-primary" data-v="flashUnknown">Ôn từ chưa thuộc</button></div></div>`;
    }
    const w = t.words[f.deck[f.i]];
    return `<div class="flash-wrap">
      <div class="quiz-progress" data-css="width:min(560px,100%)"><span>Thẻ ${f.i + 1}/${f.deck.length}${f.onlyUnknown ? " • chỉ từ chưa thuộc" : ""}</span><span><span class="kbd">Space</span> lật thẻ • <span class="kbd">←</span> <span class="kbd">→</span> chuyển</span></div>
      <button class="flashcard ${f.flipped ? "flipped" : ""}" data-v="flip" aria-label="Lật thẻ">
        <div class="flash-inner">
          <div class="face front"><span class="pos">${esc(w.pos)}</span><div class="word">${esc(w.w)}</div><span class="hint">Bấm để xem nghĩa</span></div>
          <div class="face back"><div class="word">${esc(w.w)}</div><div class="vi">${esc(w.vi)}</div><div class="exs">“${esc(w.ex)}”</div></div>
        </div>
      </button>
      <div class="flash-actions">
        <button class="speak" data-v="say" data-text="${esc(w.w)}" aria-label="Nghe">🔊</button>
        <button class="btn btn-danger-soft" data-v="flashNo">✗ Chưa nhớ</button>
        <button class="btn btn-success-soft" data-v="flashYes">✓ Đã nhớ</button>
      </div>
      <div class="flash-actions"><button class="link" data-v="flashPrev" ${f.i === 0 ? "disabled" : ""}>← Thẻ trước</button><button class="link" data-v="flashUnknown">Chỉ ôn từ chưa thuộc</button><button class="link" data-v="flashAll">Xáo lại tất cả</button></div>
    </div>`;
  }

  /* --- Trắc nghiệm --- */
  function newQuiz(t) {
    const qs = shuffle(t.words).slice(0, Math.min(10, t.words.length)).map((w, k) => {
      const dir = k % 2 ? "vi" : "en";
      const others = shuffle(t.words.filter(x => x !== w)).slice(0, 3);
      return { w, dir, opts: shuffle([w, ...others]), picked: null };
    });
    st.quiz = { qs, i: 0, score: 0 };
  }
  function quizHTML(t) {
    const z = st.quiz;
    if (z.i >= z.qs.length) {
      const pct = Math.round(z.score / z.qs.length * 100);
      return `<div class="panel result-big"><div class="v">${z.score}/${z.qs.length}</div><p>${pct >= 80 ? "Xuất sắc! 🎉" : pct >= 50 ? "Khá tốt, ôn thêm một chút nhé." : "Hãy xem lại thẻ ghi nhớ rồi thử lại."}</p>
        <div class="flash-actions"><button class="btn btn-ghost" data-v="tab" data-tab="flash">Ôn thẻ ghi nhớ</button><button class="btn btn-primary" data-v="quizNew">Làm lại</button></div></div>`;
    }
    const q = z.qs[z.i], answered = q.picked !== null;
    const prompt = q.dir === "en" ? `${esc(q.w.w)} <button class="speak" data-v="say" data-text="${esc(q.w.w)}" aria-label="Nghe">🔊</button>` : esc(q.w.vi);
    return `<div class="panel">
      <div class="quiz-progress"><span>Câu ${z.i + 1}/${z.qs.length} • ${q.dir === "en" ? "Chọn nghĩa tiếng Việt" : "Chọn từ tiếng Anh"}</span><span>Điểm: ${z.score} • ${newRunBtn}</span></div>
      ${runBar(z.qs.map(qStatus), z.i)}
      <div class="quiz-q">${prompt}</div>
      <div class="opts">${q.opts.map((o, k) => {
        let cls = "opt";
        if (answered) { if (o === q.w) cls += " is-correct"; else if (o === q.picked) cls += " is-wrong"; }
        return `<button class="${cls}" data-v="quizPick" data-k="${k}" ${answered ? "disabled" : ""}><span class="k">${"ABCD"[k]}</span><span>${esc(q.dir === "en" ? o.vi : o.w)}</span></button>`;
      }).join("")}</div>
      ${!answered && z.i > 0 ? `<div class="part-nav"><button class="btn btn-ghost" data-v="runPrev">← Câu trước</button><span></span></div>` : ""}
      ${answered ? `<div class="feedback ${q.picked === q.w ? "ok" : "bad"}"><strong>${q.picked === q.w ? "✓ Chính xác!" : "✗ Chưa đúng."}</strong> ${esc(q.w.w)} = ${esc(q.w.vi)}<span class="ex">${esc(q.w.ex)}</span></div>
        <div class="part-nav"><button class="btn btn-ghost" data-v="runPrev" ${z.i > 0 ? "" : "disabled"}>← Câu trước</button><button class="btn btn-primary" data-v="quizNext" id="quizNext">${z.i + 1 < z.qs.length ? "Câu tiếp theo →" : "Xem kết quả"}</button></div>` : ""}
    </div>`;
  }

  /* --- Nghe & viết --- */
  function newSpell(t) { st.spell = { order: shuffle(t.words), i: 0, score: 0, checked: false, value: "", ok: false, hist: [] }; }
  const normWord = s => String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z' -]/g, "").replace(/\s+/g, " ").trim();
  function spellHTML() {
    const s = st.spell;
    if (s.i >= s.order.length) {
      return `<div class="panel result-big"><div class="v">${s.score}/${s.order.length}</div><p>từ viết đúng chính tả.</p><button class="btn btn-primary" data-v="spellNew">Luyện lại</button></div>`;
    }
    const w = s.order[s.i];
    return `<div class="panel">
      <div class="quiz-progress"><span>Từ ${s.i + 1}/${s.order.length}</span><span>Đúng: ${s.score} • ${newRunBtn}</span></div>
      ${runBar(s.order.map((_, k) => hStatus(s.hist[k])), s.i)}
      <div class="player" data-css="margin-top:16px">
        <button class="play-btn" data-v="spellSay" aria-label="Nghe từ">▶</button>
        <div><div><strong>Nghe và viết lại từ</strong></div><div class="muted">Gợi ý: <span class="pos">${esc(w.pos)}</span> ${esc(w.vi)}</div></div>
      </div>
      <form data-v="spellForm" class="ed-row">
        <input class="input ${s.checked ? (s.ok ? "correct" : "wrong") : ""}" id="spellInput" value="${esc(s.value)}" placeholder="Gõ từ bạn nghe được…" autocomplete="off" autocapitalize="off" spellcheck="false" ${s.checked ? "disabled" : ""} data-css="flex:1 1 220px;width:auto">
        ${s.checked ? `<button class="btn btn-primary" type="button" data-v="spellNext" id="spellNext">Từ tiếp →</button>` : `<button class="btn btn-primary" type="submit">Kiểm tra</button>`}
      </form>
      ${s.checked ? `<div class="feedback ${s.ok ? "ok" : "bad"}"><strong>${s.ok ? "✓ Chính xác!" : "✗ Đáp án:"}</strong> ${esc(w.w)}<span class="ex">${esc(w.ex)}</span></div>` : ""}
      ${s.i > 0 ? `<div class="part-nav"><button class="btn btn-ghost" data-v="runPrev">← Từ trước</button><span></span></div>` : ""}
    </div>`;
  }

  /* --- Điền từ vào chỗ trống (trắc nghiệm) ---
     Lấy câu ví dụ, khoét từ cần học (nhận cả dạng chia: recycled, fell out with, did it up…). */
  const IRREG = { fall: ["fell", "fallen"], bring: ["brought"], make: ["made"], take: ["took", "taken"], get: ["got", "gotten"], go: ["went", "gone"],
    break: ["broke", "broken"], run: ["ran"], come: ["came"], give: ["gave", "given"], sell: ["sold"], find: ["found"], deal: ["dealt"], pay: ["paid"],
    do: ["did", "done", "does"], have: ["had", "has"], buy: ["bought"], beat: ["beaten"], keep: ["kept"], draw: ["drew", "drawn"], be: ["is", "was", "were"],
    rely: ["relied"], apply: ["applied"], carry: ["carried"], fly: ["flew"], grow: ["grew", "grown"], think: ["thought"], catch: ["caught"], leave: ["left"], hold: ["held"], spend: ["spent"] };
  const WILD = { someone: 1, something: 1 };
  const POSSESSIVE = ["my", "your", "his", "her", "our", "their", "its"];
  function formsOf(tok) {
    const f = new Set([tok, tok + "s", tok + "es", tok + "ed", tok + "d", tok + "ing", tok.replace(/e$/, "") + "ing", tok.replace(/y$/, "ied"), tok.replace(/y$/, "ies"),
      tok + tok.slice(-1) + "ed", tok + tok.slice(-1) + "ing"]);
    (IRREG[tok] || []).forEach(x => f.add(x));
    return f;
  }
  function tokMatch(t, word) {
    if (WILD[t]) return true;
    if (t === "your" || t === "her" || t === "his") return POSSESSIVE.includes(word);
    if (t === "doing") return /ing$/.test(word);
    if (t === "a" || t === "an") return word === "a" || word === "an";
    return formsOf(t).has(word);
  }
  // Trả về { text: câu có các chỗ trống, fills: từ thật trong câu ứng với từng chỗ trống (đúng dạng đã chia) }
  function gapOf(w) {
    const toks = w.w.toLowerCase().split(/\s+/);
    const re = /[A-Za-z][A-Za-z'’-]*/g, words = [];
    let m; while ((m = re.exec(w.ex))) words.push({ s: m.index, e: m.index + m[0].length, t: m[0].toLowerCase().replace(/’/g, "'") });
    const phr = /phr/.test(w.pos);
    for (let i = 0; i < words.length; i++) {
      if (!tokMatch(toks[0], words[i].t)) continue;
      const hit = [i]; let j = i + 1, skipped = false, ok = true;
      for (let k = 1; k < toks.length; k++) {
        if (j < words.length && tokMatch(toks[k], words[j].t)) { hit.push(j); j++; continue; }
        // cụm động từ tách đôi: "did it up", "turned the offer down"
        if (phr && !skipped) { let f = -1; for (let s = j + 1; s <= j + 3 && s < words.length; s++) if (tokMatch(toks[k], words[s].t)) { f = s; break; } if (f > 0) { hit.push(f); j = f + 1; skipped = true; continue; } }
        ok = false; break;
      }
      if (!ok) continue;
      let out = "", last = 0;
      hit.forEach(h => { out += w.ex.slice(last, words[h].s) + "_____"; last = words[h].e; });
      return { text: out + w.ex.slice(last), fills: hit.map(h => w.ex.slice(words[h].s, words[h].e)) };
    }
    return null;
  }
  const blankIn = w => { const g = gapOf(w); return g ? g.text : null; };
  function newGap(t) {
    const pool = shuffle(t.words.filter(w => blankIn(w))).slice(0, 10);
    st.gap = { qs: pool.map(w => {
      const same = t.words.filter(x => x !== w && x.pos === w.pos), other = t.words.filter(x => x !== w && x.pos !== w.pos);
      return { w, text: blankIn(w), opts: shuffle([w, ...shuffle(same).concat(shuffle(other)).slice(0, 3)]), picked: null };
    }), i: 0, score: 0 };
  }
  function gapHTML() {
    const z = st.gap;
    if (!z.qs.length) return `<div class="panel empty">Chủ đề này chưa có câu phù hợp để điền từ.</div>`;
    if (z.i >= z.qs.length) {
      const pct = Math.round(z.score / z.qs.length * 100);
      return `<div class="panel result-big"><div class="v">${z.score}/${z.qs.length}</div><p>${pct >= 80 ? "Xuất sắc! Bạn dùng từ rất chuẩn. 🎉" : pct >= 50 ? "Khá tốt – xem lại các câu sai nhé." : "Hãy xem lại danh sách từ và câu ví dụ rồi thử lại."}</p>
        <div class="flash-actions"><button class="btn btn-ghost" data-v="tab" data-tab="list">Xem danh sách từ</button><button class="btn btn-primary" data-v="gapNew">Làm lại</button></div></div>`;
    }
    const q = z.qs[z.i], answered = q.picked !== null;
    // Mỗi chỗ trống chỉ hiện một từ của đáp án (cụm "cost of living" → cost | of | living)
    const g = gapOf(q.w), fills = g && g.text === q.text ? g.fills : q.w.w.split(/\s+/);
    let n = 0;
    const sentence = esc(q.text).replace(/_____/g, () => `<span class="vgap ${answered ? (q.picked === q.w ? "ok" : "bad") : ""}">${answered ? esc(fills[n++] || "") : "______"}</span>`);
    return `<div class="panel">
      <div class="quiz-progress"><span>Câu ${z.i + 1}/${z.qs.length} • Chọn từ phù hợp điền vào chỗ trống</span><span>Điểm: ${z.score} • ${newRunBtn}</span></div>
      ${runBar(z.qs.map(qStatus), z.i)}
      <p class="muted v-note">Từ trong câu có thể cần chia lại (thì, số nhiều…); đáp án ghi ở dạng gốc.</p>
      <div class="vgap-sentence">${sentence}</div>
      <div class="opts">${q.opts.map((o, k) => {
        let cls = "opt";
        if (answered) { if (o === q.w) cls += " is-correct"; else if (o === q.picked) cls += " is-wrong"; }
        return `<button class="${cls}" data-v="gapPick" data-k="${k}" ${answered ? "disabled" : ""}><span class="k">${"ABCD"[k]}</span><span>${esc(o.w)}</span></button>`;
      }).join("")}</div>
      ${!answered && z.i > 0 ? `<div class="part-nav"><button class="btn btn-ghost" data-v="runPrev">← Câu trước</button><span></span></div>` : ""}
      ${answered ? `<div class="feedback ${q.picked === q.w ? "ok" : "bad"}"><strong>${q.picked === q.w ? "✓ Chính xác!" : "✗ Chưa đúng."}</strong> ${esc(q.w.w)} (${esc(q.w.pos)}) = ${esc(q.w.vi)}<span class="ex">${esc(q.w.ex)} <button class="link" data-v="say" data-text="${esc(q.w.ex)}">🔊</button></span></div>
        <div class="part-nav"><button class="btn btn-ghost" data-v="runPrev" ${z.i > 0 ? "" : "disabled"}>← Câu trước</button><button class="btn btn-primary" data-v="gapNext" id="gapNext">${z.i + 1 < z.qs.length ? "Câu tiếp theo →" : "Xem kết quả"}</button></div>` : ""}
    </div>`;
  }

  /* --- Trò chơi ôn từ vựng --- */
  const GAMES = [
    ["match", "🧩", "Nối từ", "Nối 6 từ tiếng Anh với nghĩa tiếng Việt nhanh nhất có thể."],
    ["scramble", "🔤", "Xếp chữ", "Sắp xếp các chữ cái bị xáo trộn thành từ đúng, có gợi ý nghĩa."],
    ["speed", "⚡", "Thử thách 60 giây", "Chọn nghĩa đúng cho càng nhiều từ càng tốt trong 60 giây."],
    ["shark", "🦈", "Bắn cá mập", "Gõ thật nhanh từ trên lưng cá mập để bắn trước khi chúng bơi tới vạch an toàn."]
  ];
  let gameTimer = null;
  const Shark = () => window.FCEShark;
  function stopGame() { clearInterval(gameTimer); gameTimer = null; if (Shark()) Shark().stop(); }
  const lettersOf = s => s.toLowerCase().replace(/[^a-z]/g, "");
  // Bắn cá mập tự vẽ và chạy trong khung riêng; render() chỉ tạo chỗ trống #sharkBox rồi gắn khung vào
  function mountShark() {
    const g = st.game, box = root.querySelector("#sharkBox");
    if (!g || g.kind !== "shark" || g.res || !box || !Shark()) return;
    if (g.started) { Shark().mount(box); return; }
    g.started = true;
    const t = topic();
    Shark().start(box, t.words, {
      sfx: store.get("sharkSfx", true), onSfx: on => store.set("sharkSfx", on),
      voice: store.get("sharkSound", true), onVoice: on => store.set("sharkSound", on),
      speed: store.get("sharkSpeed", "mid"), onSpeed: sp => store.set("sharkSpeed", sp),
      speak,
      isActive: () => view() === "vocab" && st.game === g,
      onWord: (w, ok) => { mark(t, w, ok); if (ok) XP(1, "V|" + t.id + "|" + w.w + "|shark"); },
      onEnd: res => {
        if (st.game !== g) return;
        // kỷ lục riêng cho từng tốc độ: { slow, mid, fast }
        const bests = sharkBests(), best = bests[res.speed] || 0;
        if (res.score > best) { bests[res.speed] = res.score; store.set("sharkBests", bests); }
        res.best = Math.max(best, res.score);
        if (res.win) { XP(5, "VS|" + t.id); if (!res.missed.length && res.total >= 5) BADGE("perfect"); }
        g.res = res; Shark().stop(); render();
      }
    });
  }
  function sharkBests() {
    const b = store.get("sharkBests", null);
    if (b && typeof b === "object") return b;
    const old = store.get("sharkBest", 0);           // bản đầu chỉ có một kỷ lục (tốc độ Vừa)
    return old ? { mid: old } : {};
  }
  const sharkTop = () => Math.max(0, ...Object.values(sharkBests()).map(Number).filter(n => n > 0));
  function newGame(t, kind) {
    stopGame();
    if (kind === "shark") st.game = { kind };
    else if (kind === "match") {
      const ws = shuffle(t.words).slice(0, 6);
      st.game = { kind, left: shuffle(ws), right: shuffle(ws), sel: null, done: [], wrong: null, mistakes: 0, start: Date.now(), end: null };
    } else if (kind === "scramble") {
      const ws = shuffle(t.words.filter(w => lettersOf(w.w).length >= 4 && lettersOf(w.w).length <= 14)).slice(0, 8);
      st.game = { kind, ws, i: 0, score: 0, ...scrambleFor(ws[0]) };
    } else if (kind === "speed") {
      st.game = { kind, end: Date.now() + 60000, score: 0, total: 0, q: speedQ(t), flash: null, over: false };
      gameTimer = setInterval(() => {
        const g = st.game; if (!g || g.kind !== "speed" || view() !== "vocab") { stopGame(); return; }
        const left = Math.max(0, Math.ceil((g.end - Date.now()) / 1000));
        const el = document.getElementById("gTimer"); if (el) el.textContent = left + "s";
        if (left <= 0) { g.over = true; stopGame(); const k = "speedBest", best = store.get(k, 0); if (g.score > best) store.set(k, g.score); g.best = Math.max(best, g.score); render(); }
      }, 250);
    } else st.game = null;
  }
  function scrambleFor(w) {
    const L = lettersOf(w.w).split("");
    let tiles = shuffle(L.map((c, i) => ({ c, i })));
    if (tiles.map(x => x.c).join("") === L.join("") && L.length > 1) tiles = tiles.slice(1).concat(tiles[0]);
    return { tiles, picked: [], state: null };
  }
  function speedQ(t) {
    const w = shuffle(t.words)[0];
    return { w, opts: shuffle([w, ...shuffle(t.words.filter(x => x !== w)).slice(0, 3)]) };
  }
  function gamesHTML(t) {
    const g = st.game;
    if (!g) return `<div class="game-grid">${GAMES.map(([k, ic, n, d]) => `<button class="game-card" data-v="gameStart" data-game="${k}"><span class="ic">${ic}</span><strong>${n}</strong><span class="muted">${d}</span>${k === "speed" && store.get("speedBest", 0) ? `<span class="best">Kỷ lục: ${store.get("speedBest", 0)} từ</span>` : ""}${k === "shark" && sharkTop() ? `<span class="best">Kỷ lục: ${sharkTop()} điểm</span>` : ""}</button>`).join("")}</div>`;
    const head = `<div class="game-head"><button class="link" data-v="gameMenu">← Chọn trò chơi khác</button><strong>${GAMES.find(x => x[0] === g.kind).slice(1, 3).join(" ")}</strong></div>`;
    if (g.kind === "shark") {
      if (!g.res) return `<div class="panel sg-panel">${head}<div id="sharkBox"></div></div>`;
      const r = g.res;
      const row = w => `<li><button class="link" data-v="say" data-text="${esc(w.w)}" aria-label="Nghe">🔊</button> <strong>${esc(w.w)}</strong> <span class="muted">${esc(w.vi)}</span></li>`;
      return `<div class="panel result-big">${head}
        <div class="v">${r.win ? "🏆" : "🦈"} ${r.score} điểm</div>
        <p>${r.win ? "Bạn đã bắn hết đàn cá mập!" : "Cá mập đã vượt vạch an toàn."} Bắn trúng <strong>${r.caught.length}/${r.total}</strong> từ • ${r.wpm} từ/phút • gõ chính xác ${r.acc}%.<br>Kỷ lục ở tốc độ ${esc(r.speedLabel)}: <strong>${r.best}</strong> điểm.</p>
        ${r.missed.length ? `<div class="sg-missed"><p><strong>Các từ cần ôn lại:</strong></p><ul>${r.missed.map(row).join("")}</ul></div>` : ""}
        <button class="btn btn-primary" data-v="gameStart" data-game="shark">Chơi lại</button></div>`;
    }
    if (g.kind === "match") {
      if (g.end) {
        const sec = Math.round((g.end - g.start) / 1000);
        return `<div class="panel result-big">${head}<div class="v">⏱ ${sec}s</div><p>Nối xong 6 cặp với ${g.mistakes} lần nhầm. ${g.mistakes === 0 ? "Hoàn hảo! 🎉" : ""}</p><button class="btn btn-primary" data-v="gameStart" data-game="match">Chơi lại</button></div>`;
      }
      const col = (list, side) => list.map((w, k) => {
        const done = g.done.includes(w), sel = g.sel && g.sel.side === side && g.sel.w === w, wrong = g.wrong && g.wrong[side] === w;
        return `<button class="m-item ${done ? "done" : ""} ${sel ? "sel" : ""} ${wrong ? "wrong" : ""}" data-v="matchPick" data-side="${side}" data-k="${k}" ${done ? "disabled" : ""}>${esc(side === "L" ? w.w : w.vi)}</button>`;
      }).join("");
      return `<div class="panel">${head}<p class="muted">Bấm một từ bên trái rồi bấm nghĩa đúng bên phải. Nhầm: ${g.mistakes}</p>
        <div class="match-board"><div class="m-col">${col(g.left, "L")}</div><div class="m-col">${col(g.right, "R")}</div></div></div>`;
    }
    if (g.kind === "scramble") {
      if (g.i >= g.ws.length) return `<div class="panel result-big">${head}<div class="v">${g.score}/${g.ws.length}</div><p>từ xếp đúng.</p><button class="btn btn-primary" data-v="gameStart" data-game="scramble">Chơi lại</button></div>`;
      const w = g.ws[g.i], target = w.w, letters = lettersOf(target);
      let p = 0;
      const slots = target.split("").map(ch => /[a-z]/i.test(ch) ? (p < g.picked.length ? `<span class="s-slot on">${esc(g.tiles[g.picked[p++]].c)}</span>` : `<span class="s-slot"></span>`) : `<span class="s-gap">${ch === " " ? "&nbsp;" : esc(ch)}</span>`).join("");
      return `<div class="panel">${head}
        <div class="quiz-progress"><span>Từ ${g.i + 1}/${g.ws.length}</span><span>Đúng: ${g.score}</span></div>
        <p class="s-hint">💡 <span class="pos">${esc(w.pos)}</span> ${esc(w.vi)}</p>
        <div class="s-slots ${g.state || ""}">${slots}</div>
        ${g.state === "ok" || g.state === "show" ? `<div class="feedback ${g.state === "ok" ? "ok" : "bad"}"><strong>${g.state === "ok" ? "✓ Chính xác!" : "Đáp án:"}</strong> ${esc(target)}<span class="ex">${esc(w.ex)}</span></div>
          <div class="part-nav"><span></span><button class="btn btn-primary" data-v="scrNext" id="scrNext">${g.i + 1 < g.ws.length ? "Từ tiếp →" : "Xem kết quả"}</button></div>`
        : `<div class="s-tiles">${g.tiles.map((x, k) => `<button class="s-tile" data-v="scrTile" data-k="${k}" ${g.picked.includes(k) ? "disabled" : ""}>${esc(x.c)}</button>`).join("")}</div>
          <div class="flash-actions"><button class="btn btn-ghost" data-v="scrUndo" ${g.picked.length ? "" : "disabled"}>⌫ Xoá chữ</button><button class="btn btn-ghost" data-v="scrClear">Xếp lại</button><button class="btn btn-ghost" data-v="scrSkip">Bỏ qua</button></div>
          ${g.state === "bad" ? `<div class="feedback bad"><strong>✗ Chưa đúng.</strong> Bấm "Xếp lại" để thử lần nữa.</div>` : ""}`}
        <p class="muted v-note">${letters.length} chữ cái</p></div>`;
    }
    if (g.kind === "speed") {
      if (g.over) return `<div class="panel result-big">${head}<div class="v">${g.score}</div><p>từ đúng trong 60 giây (${g.total} câu). Kỷ lục của bạn: <strong>${g.best}</strong>.</p><button class="btn btn-primary" data-v="gameStart" data-game="speed">Chơi lại</button></div>`;
      const left = Math.max(0, Math.ceil((g.end - Date.now()) / 1000));
      return `<div class="panel">${head}
        <div class="quiz-progress"><span>⏱ <strong id="gTimer">${left}s</strong></span><span>Đúng: ${g.score}/${g.total}</span></div>
        <div class="quiz-q ${g.flash || ""}">${esc(g.q.w.w)}</div>
        <div class="opts">${g.q.opts.map((o, k) => `<button class="opt" data-v="speedPick" data-k="${k}"><span class="k">${"ABCD"[k]}</span><span>${esc(o.vi)}</span></button>`).join("")}</div></div>`;
    }
    return "";
  }

  /* --- Đoán từ qua định nghĩa tiếng Anh --- */
  function newGuess(t) {
    st.guess = { order: shuffle(t.words.filter(w => DEFS[w.w])).slice(0, 10), i: 0, score: 0, hint: 0, checked: false, ok: false, value: "", hist: [] };
  }
  function hintPattern(w, level) {
    // level 1: chữ cái đầu + số chữ; level 2: thêm chữ cái cuối của mỗi từ
    return w.split(" ").map(part => part.split("").map((ch, k, a) => !/[a-z]/i.test(ch) ? ch : (k === 0 || (level > 1 && k === a.length - 1)) ? ch : "_").join(" ")).join("  /  ");
  }
  function guessHTML() {
    const g = st.guess;
    if (!g.order.length) return `<div class="panel empty">Chủ đề này chưa có định nghĩa.</div>`;
    if (g.i >= g.order.length) {
      return `<div class="panel result-big"><div class="v">${g.score}/${g.order.length}</div><p>từ đoán đúng.</p><button class="btn btn-primary" data-v="guessNew">Chơi lại</button></div>`;
    }
    const w = g.order[g.i];
    return `<div class="panel">
      <div class="quiz-progress"><span>Câu ${g.i + 1}/${g.order.length} • Đọc định nghĩa, viết từ được miêu tả</span><span>Đúng: ${g.score} • ${newRunBtn}</span></div>
      ${runBar(g.order.map((_, k) => hStatus(g.hist[k])), g.i)}
      <div class="guess-def">“${esc(DEFS[w.w])}” <button class="link" data-v="say" data-text="${esc(DEFS[w.w])}" aria-label="Nghe">🔊</button></div>
      <p class="muted v-note"><span class="pos">${esc(w.pos)}</span> • ${w.w.split(" ").length > 1 ? w.w.split(" ").length + " từ" : "1 từ"}${g.hint ? ` • Gợi ý: <span class="g-pattern">${esc(hintPattern(w.w, g.hint))}</span>` : ""}</p>
      <form data-v="guessForm" class="ed-row">
        <input class="input ${g.checked ? (g.ok ? "correct" : "wrong") : ""}" id="guessInput" value="${esc(g.value)}" placeholder="Viết từ hoặc cụm từ…" autocomplete="off" autocapitalize="off" spellcheck="false" ${g.checked ? "disabled" : ""} data-css="flex:1 1 220px;width:auto">
        ${g.checked ? `<button class="btn btn-primary" type="button" data-v="guessNext" id="guessNext">Câu tiếp →</button>`
          : `<button class="btn btn-primary" type="submit">Kiểm tra</button><button class="btn btn-ghost" type="button" data-v="guessHint" ${g.hint >= 2 ? "disabled" : ""}>💡 Gợi ý</button><button class="btn btn-ghost" type="button" data-v="guessShow">Xem đáp án</button>`}
      </form>
      ${g.checked ? `<div class="feedback ${g.ok ? "ok" : "bad"}"><strong>${g.ok ? "✓ Chính xác!" : "✗ Đáp án:"}</strong> ${esc(w.w)} = ${esc(w.vi)}<span class="ex">${esc(w.ex)}</span></div>` : ""}
      ${g.i > 0 ? `<div class="part-nav"><button class="btn btn-ghost" data-v="runPrev">← Câu trước</button><span></span></div>` : ""}
    </div>`;
  }
  const normGuess = s => normWord(s).replace(/^(a|an|the|to) /, "");

  /* ---------- Sự kiện ---------- */
  root.addEventListener("click", e => {
    const b = e.target.closest("[data-v]"); if (!b || b.disabled) return;
    const v = b.dataset.v, t = topic();
    switch (v) {
      case "open": st.topic = b.dataset.id; st.tab = "list"; render(); root.scrollTop = 0; window.scrollTo(0, 0); break;
      case "back": st.topic = null; stopGame(); st.game = null; window.FCESpeak.stop(); render(); break;
      case "tab":
        st.tab = b.dataset.tab;
        if (st.tab === "flash") newFlash(t, false);
        if (st.tab === "quiz" && !loadRun(t, "quiz")) newQuiz(t);
        if (st.tab === "gap" && !loadRun(t, "gap")) newGap(t);
        if (st.tab === "guess" && !loadRun(t, "guess")) newGuess(t);
        stopGame(); st.game = null;
        if (st.tab === "spell") { if (!loadRun(t, "spell")) newSpell(t); render(); if (!st.spell.checked) setTimeout(() => speak(st.spell.order[st.spell.i].w), 300); return; }
        render(); break;
      case "say": e.stopPropagation(); speak(b.dataset.text); break;
      case "toggle": { const w = t.words[Number(b.dataset.i)]; mark(t, w, !isKnown(t, w)); render(); break; }
      case "flip": st.flash.flipped = !st.flash.flipped; render(); break;
      case "flashYes": case "flashNo": {
        const f = st.flash, w = t.words[f.deck[f.i]];
        mark(t, w, v === "flashYes"); if (v === "flashYes") f.got++;
        f.i++; f.flipped = false; render(); break;
      }
      case "flashPrev": st.flash.i = Math.max(0, st.flash.i - 1); st.flash.flipped = false; render(); break;
      case "flashAll": newFlash(t, false); render(); break;
      case "flashUnknown": newFlash(t, true); render(); break;
      case "quizPick": {
        const q = st.quiz.qs[st.quiz.i];
        q.picked = q.opts[Number(b.dataset.k)];
        const ok = q.picked === q.w; if (ok) { st.quiz.score++; XP(1, "V|" + t.id + "|" + q.w.w + "|quiz"); }
        mark(t, q.w, ok); Steps().lock(); saveRun(); render();
        focusSafe("#quizNext");
        break;
      }
      case "quizNext": if (Steps().blocked(e)) break; st.quiz.i++; saveRun(); if (st.quiz.i >= st.quiz.qs.length) { XP(5, "VQ|" + t.id); if (st.quiz.score === st.quiz.qs.length && st.quiz.qs.length >= 5) BADGE("perfect"); } render(); break;
      case "quizNew": newQuiz(t); render(); break;
      case "spellSay": speak(st.spell.order[st.spell.i].w); break;
      case "spellNext":
        if (Steps().blocked(e)) break;
        loadStep(st.spell, st.spell.i + 1); saveRun(); render();
        if (st.spell.i < st.spell.order.length && !st.spell.checked) setTimeout(() => speak(st.spell.order[st.spell.i].w), 200);
        break;
      case "spellNew": newSpell(t); render(); setTimeout(() => speak(st.spell.order[0].w), 300); break;
      case "gapPick": {
        const q = st.gap.qs[st.gap.i];
        q.picked = q.opts[Number(b.dataset.k)];
        const ok = q.picked === q.w; if (ok) { st.gap.score++; XP(1, "V|" + t.id + "|" + q.w.w + "|gap"); }
        mark(t, q.w, ok); Steps().lock(); saveRun(); render();
        focusSafe("#gapNext");
        break;
      }
      case "gapNext": if (Steps().blocked(e)) break; st.gap.i++; saveRun(); if (st.gap.i >= st.gap.qs.length) { XP(5, "VG|" + t.id); if (st.gap.score === st.gap.qs.length && st.gap.qs.length >= 5) BADGE("perfect"); } render(); break;
      case "gapNew": newGap(t); render(); break;
      case "gameMenu": stopGame(); st.game = null; render(); break;
      case "gameStart": newGame(t, b.dataset.game); render(); break;
      case "matchPick": {
        const g = st.game, side = b.dataset.side, w = (side === "L" ? g.left : g.right)[Number(b.dataset.k)];
        if (g.wrong) break;
        if (!g.sel || g.sel.side === side) { g.sel = { side, w }; render(); break; }
        if (g.sel.w === w) { g.done.push(w); g.sel = null; if (g.done.length === g.left.length) { g.end = Date.now(); XP(5, "VM|" + t.id); } render(); break; }
        g.mistakes++; g.wrong = { [g.sel.side]: g.sel.w, [side]: w }; g.sel = null; render();
        setTimeout(() => { if (st.game === g) { g.wrong = null; render(); } }, 650);
        break;
      }
      case "scrTile": {
        const g = st.game, k = Number(b.dataset.k);
        if (g.state || g.picked.includes(k)) break;
        g.picked.push(k);
        const w = g.ws[g.i], letters = lettersOf(w.w);
        if (g.picked.length === letters.length) {
          const ok = g.picked.map(i => g.tiles[i].c).join("") === letters;
          g.state = ok ? "ok" : "bad"; if (ok) { g.score++; mark(t, w, true); XP(1, "V|" + t.id + "|" + w.w + "|scr"); }
        }
        render();
        const n = root.querySelector("#scrNext"); if (n) n.focus();
        break;
      }
      case "scrUndo": { const g = st.game; if (g.state !== "ok") { g.picked.pop(); g.state = null; } render(); break; }
      case "scrClear": { const g = st.game; g.picked = []; g.state = null; render(); break; }
      case "scrSkip": { const g = st.game; g.state = "show"; mark(t, g.ws[g.i], false); render(); break; }
      case "scrNext": { const g = st.game; g.i++; if (g.i < g.ws.length) Object.assign(g, scrambleFor(g.ws[g.i])); render(); break; }
      case "speedPick": {
        const g = st.game; if (g.over) break;
        const ok = g.q.opts[Number(b.dataset.k)] === g.q.w;
        g.total++; if (ok) { g.score++; XP(1, "V|" + t.id + "|" + g.q.w.w + "|speed"); } g.flash = ok ? "flash-ok" : "flash-bad";
        g.q = speedQ(t); render(); break;
      }
      case "guessHint": st.guess.hint = Math.min(2, st.guess.hint + 1); st.guess.value = (root.querySelector("#guessInput") || {}).value || ""; render(); break;
      case "guessShow": { const g = st.guess; g.value = (root.querySelector("#guessInput") || {}).value || ""; g.checked = true; g.ok = false; g.hist[g.i] = { value: g.value, ok: false, hint: g.hint }; mark(t, g.order[g.i], false); Steps().lock(); saveRun(); render(); focusSafe("#guessNext"); break; }
      case "guessNext": { if (Steps().blocked(e)) break; loadStep(st.guess, st.guess.i + 1); saveRun(); render(); break; }
      case "runPrev": case "goto": {
        const k = v === "goto" ? Number(b.dataset.k) : null;
        if (st.tab === "quiz" || st.tab === "gap") { const z = st[st.tab]; z.i = k === null ? Math.max(0, z.i - 1) : k; }
        if (st.tab === "spell" || st.tab === "guess") { const z = st[st.tab]; loadStep(z, k === null ? Math.max(0, z.i - 1) : k); }
        saveRun(); render();
        if (st.tab === "spell" && !st.spell.checked) setTimeout(() => speak(st.spell.order[st.spell.i].w), 200);
        break;
      }
      case "runNew":
        delete vcur[ckey()]; store.set("vocabCur", vcur);
        if (st.tab === "quiz") newQuiz(t);
        if (st.tab === "gap") newGap(t);
        if (st.tab === "guess") newGuess(t);
        if (st.tab === "spell") { newSpell(t); render(); setTimeout(() => speak(st.spell.order[0].w), 300); break; }
        render(); break;
      case "guessNew": newGuess(t); render(); break;
    }
  });
  /* Đặt con trỏ vào nút "tiếp" chỉ sau khi đã nhả phím Enter, để cùng một lần bấm Enter
     không bị tính luôn là bấm nút đó (lỗi trên Safari / khi giữ phím lâu). */
  let enterDown = false;
  document.addEventListener("keydown", e => { if (e.key === "Enter") enterDown = true; });
  document.addEventListener("keyup", e => { if (e.key === "Enter") enterDown = false; });
  function focusSafe(sel) {
    const go = () => { const n = root.querySelector(sel); if (n) n.focus(); };
    if (!enterDown) return go();
    const up = ev => { if (ev.key === "Enter") { document.removeEventListener("keyup", up); setTimeout(go, 0); } };
    document.addEventListener("keyup", up);
  }
  root.addEventListener("submit", e => {
    const gf = e.target.closest('[data-v="guessForm"]');
    if (gf) {
      e.preventDefault();
      const g = st.guess, w = g.order[g.i], inp = root.querySelector("#guessInput");
      if (!inp.value.trim()) return;
      g.value = inp.value; g.checked = true; g.ok = normGuess(inp.value) === normGuess(w.w);
      if (g.ok) { g.score++; XP(1, "V|" + st.topic + "|" + w.w + "|guess"); }
      g.hist[g.i] = { value: g.value, ok: g.ok, hint: g.hint };
      mark(topic(), w, g.ok); Steps().lock(); saveRun(); render();
      focusSafe("#guessNext");
      return;
    }
    const f = e.target.closest('[data-v="spellForm"]'); if (!f) return;
    e.preventDefault();
    const s = st.spell, w = s.order[s.i], inp = root.querySelector("#spellInput");
    if (!inp.value.trim()) return;
    s.value = inp.value; s.checked = true; s.ok = normWord(inp.value) === normWord(w.w);
    if (s.ok) { s.score++; XP(1, "V|" + st.topic + "|" + w.w + "|spell"); }
    s.hist[s.i] = { value: s.value, ok: s.ok };
    mark(topic(), w, s.ok); Steps().lock(); saveRun(); render();
    focusSafe("#spellNext");
  });
  document.addEventListener("keydown", e => {
    if (view() !== "vocab" || !st.topic || st.tab !== "flash" || !st.flash) return;
    if (e.target.closest("input, textarea, select")) return;
    const f = st.flash; if (f.i >= f.deck.length) return;
    if (e.key === " ") { e.preventDefault(); f.flipped = !f.flipped; render(); }
    else if (e.key === "ArrowRight") { f.i++; f.flipped = false; render(); }
    else if (e.key === "ArrowLeft" && f.i > 0) { f.i--; f.flipped = false; render(); }
  });

  window.FCEVocab = {
    render,
    stats() {
      return { known: TOPICS.reduce((a, t) => a + knownCount(t), 0), total: TOPICS.reduce((a, t) => a + t.words.length, 0) };
    }
  };
})();
