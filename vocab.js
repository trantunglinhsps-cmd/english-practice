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
      if (!synth) { toast("Trình duyệt không hỗ trợ đọc văn bản."); return; }
      opts = opts || {};
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = currentVoice();
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-GB";
      u.rate = opts.rate || 0.95;
      if (opts.onend) { u.onend = opts.onend; u.onerror = opts.onend; }
      synth.speak(u);
    },
    stop() { if (synth) synth.cancel(); }
  };
  const speak = t => window.FCESpeak.speak(t, { rate: 0.9 });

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
  const st = { topic: null, tab: "list", flash: null, quiz: null, spell: null };
  const topic = () => TOPICS.find(t => t.id === st.topic);

  /* ---------- Render ---------- */
  function render() {
    if (!st.topic) return renderTopics();
    const t = topic();
    const tabs = [["list", "Danh sách từ"], ["flash", "Thẻ ghi nhớ"], ["quiz", "Trắc nghiệm"], ["spell", "Nghe & viết"]];
    let body = "";
    if (st.tab === "list") body = listHTML(t);
    if (st.tab === "flash") body = flashHTML(t);
    if (st.tab === "quiz") body = quizHTML(t);
    if (st.tab === "spell") body = spellHTML(t);
    const kc = knownCount(t);
    root.innerHTML = `<div class="page">
      <button class="back" data-v="back">← Tất cả chủ đề</button>
      <div class="page-head"><div><h1>${t.icon} ${esc(t.title)}</h1><p class="muted">${esc(t.vi)} • ${kc}/${t.words.length} từ đã thuộc</p></div>
        <div class="progress" data-css="width:200px;margin-top:12px"><span data-css="width:${Math.round(kc / t.words.length * 100)}%"></span></div></div>
      <div class="tabs-line">${tabs.map(([k, l]) => `<button data-v="tab" data-tab="${k}" class="${st.tab === k ? "active" : ""}">${l}</button>`).join("")}</div>
      ${body}
    </div>`;
    const inp = root.querySelector("#spellInput"); if (inp && !st.spell.checked) inp.focus();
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
      <div class="quiz-progress"><span>Câu ${z.i + 1}/${z.qs.length} • ${q.dir === "en" ? "Chọn nghĩa tiếng Việt" : "Chọn từ tiếng Anh"}</span><span>Điểm: ${z.score}</span></div>
      <div class="progress"><span data-css="width:${Math.round(z.i / z.qs.length * 100)}%"></span></div>
      <div class="quiz-q">${prompt}</div>
      <div class="opts">${q.opts.map((o, k) => {
        let cls = "opt";
        if (answered) { if (o === q.w) cls += " is-correct"; else if (o === q.picked) cls += " is-wrong"; }
        return `<button class="${cls}" data-v="quizPick" data-k="${k}" ${answered ? "disabled" : ""}><span class="k">${"ABCD"[k]}</span><span>${esc(q.dir === "en" ? o.vi : o.w)}</span></button>`;
      }).join("")}</div>
      ${answered ? `<div class="feedback ${q.picked === q.w ? "ok" : "bad"}"><strong>${q.picked === q.w ? "✓ Chính xác!" : "✗ Chưa đúng."}</strong> ${esc(q.w.w)} = ${esc(q.w.vi)}<span class="ex">${esc(q.w.ex)}</span></div>
        <div class="part-nav"><span></span><button class="btn btn-primary" data-v="quizNext" id="quizNext">${z.i + 1 < z.qs.length ? "Câu tiếp theo →" : "Xem kết quả"}</button></div>` : ""}
    </div>`;
  }

  /* --- Nghe & viết --- */
  function newSpell(t) { st.spell = { order: shuffle(t.words), i: 0, score: 0, checked: false, value: "", ok: false }; }
  const normWord = s => String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[^a-z' -]/g, "").replace(/\s+/g, " ").trim();
  function spellHTML() {
    const s = st.spell;
    if (s.i >= s.order.length) {
      return `<div class="panel result-big"><div class="v">${s.score}/${s.order.length}</div><p>từ viết đúng chính tả.</p><button class="btn btn-primary" data-v="spellNew">Luyện lại</button></div>`;
    }
    const w = s.order[s.i];
    return `<div class="panel">
      <div class="quiz-progress"><span>Từ ${s.i + 1}/${s.order.length}</span><span>Đúng: ${s.score}</span></div>
      <div class="progress"><span data-css="width:${Math.round(s.i / s.order.length * 100)}%"></span></div>
      <div class="player" data-css="margin-top:16px">
        <button class="play-btn" data-v="spellSay" aria-label="Nghe từ">▶</button>
        <div><div><strong>Nghe và viết lại từ</strong></div><div class="muted">Gợi ý: <span class="pos">${esc(w.pos)}</span> ${esc(w.vi)}</div></div>
      </div>
      <form data-v="spellForm" class="ed-row">
        <input class="input ${s.checked ? (s.ok ? "correct" : "wrong") : ""}" id="spellInput" value="${esc(s.value)}" placeholder="Gõ từ bạn nghe được…" autocomplete="off" autocapitalize="off" spellcheck="false" ${s.checked ? "disabled" : ""} data-css="flex:1 1 220px;width:auto">
        ${s.checked ? `<button class="btn btn-primary" type="button" data-v="spellNext" id="spellNext">Từ tiếp →</button>` : `<button class="btn btn-primary" type="submit">Kiểm tra</button>`}
      </form>
      ${s.checked ? `<div class="feedback ${s.ok ? "ok" : "bad"}"><strong>${s.ok ? "✓ Chính xác!" : "✗ Đáp án:"}</strong> ${esc(w.w)}<span class="ex">${esc(w.ex)}</span></div>` : ""}
    </div>`;
  }

  /* ---------- Sự kiện ---------- */
  root.addEventListener("click", e => {
    const b = e.target.closest("[data-v]"); if (!b || b.disabled) return;
    const v = b.dataset.v, t = topic();
    switch (v) {
      case "open": st.topic = b.dataset.id; st.tab = "list"; render(); root.scrollTop = 0; window.scrollTo(0, 0); break;
      case "back": st.topic = null; window.FCESpeak.stop(); render(); break;
      case "tab":
        st.tab = b.dataset.tab;
        if (st.tab === "flash") newFlash(t, false);
        if (st.tab === "quiz") newQuiz(t);
        if (st.tab === "spell") { newSpell(t); render(); setTimeout(() => speak(st.spell.order[0].w), 300); return; }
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
        const ok = q.picked === q.w; if (ok) st.quiz.score++;
        mark(t, q.w, ok); render();
        const n = root.querySelector("#quizNext"); if (n) n.focus();
        break;
      }
      case "quizNext": st.quiz.i++; render(); break;
      case "quizNew": newQuiz(t); render(); break;
      case "spellSay": speak(st.spell.order[st.spell.i].w); break;
      case "spellNext":
        st.spell.i++; st.spell.checked = false; st.spell.value = ""; render();
        if (st.spell.i < st.spell.order.length) setTimeout(() => speak(st.spell.order[st.spell.i].w), 200);
        break;
      case "spellNew": newSpell(t); render(); setTimeout(() => speak(st.spell.order[0].w), 300); break;
    }
  });
  root.addEventListener("submit", e => {
    const f = e.target.closest('[data-v="spellForm"]'); if (!f) return;
    e.preventDefault();
    const s = st.spell, w = s.order[s.i], inp = root.querySelector("#spellInput");
    if (!inp.value.trim()) return;
    s.value = inp.value; s.checked = true; s.ok = normWord(inp.value) === normWord(w.w);
    if (s.ok) s.score++;
    mark(topic(), w, s.ok); render();
    const n = root.querySelector("#spellNext"); if (n) n.focus();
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
