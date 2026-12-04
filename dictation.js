/* FCE Practice AI – luyện nghe chép chính tả (dictation) bằng giọng đọc của trình duyệt.
   So sánh từng từ với câu gốc, hiện từ đúng / sai / thiếu và độ chính xác. */
(function () {
  "use strict";

  const SETS = window.FCE_DICTATION || [];
  const NS = window.FCE_NS || "fce:";
  const store = {
    get(k, d) { try { const v = localStorage.getItem(NS + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }
  };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const S = () => window.FCESpeak;
  const XP = (n, k) => window.FCELevel ? window.FCELevel.add(n, k) : 0;
  const BADGE = id => { if (window.FCELevel) window.FCELevel.badge(id); };


  const root = document.getElementById("dictationView");
  let progress = store.get("dictation", {});
  const st = { set: null, i: 0, value: "", checked: false, results: [], plays: 0, playing: false, rate: store.get("dictRate", 0.85), custom: null, composing: false };
  const curSet = () => (st.set === "custom" ? st.custom : SETS.find(s => s.id === st.set));

  /* ---------- So sánh từng từ (LCS) ---------- */
  const tokens = s => String(s).replace(/[’‘`]/g, "'").split(/\s+/).filter(Boolean);
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, "").replace(/^'+|'+$/g, "");
  function diff(ref, typed) {
    const a = tokens(ref).filter(w => norm(w)), b = tokens(typed).filter(w => norm(w));
    const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
      L[i][j] = norm(a[i]) === norm(b[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const out = []; let i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && norm(a[i]) === norm(b[j])) { out.push({ t: "ok", w: b[j] }); i++; j++; }
      else if (j < m && (i >= n || L[i][j + 1] >= L[i + 1][j])) { out.push({ t: "bad", w: b[j] }); j++; }
      else { out.push({ t: "miss", w: a[i] }); i++; }
    }
    const ok = out.filter(x => x.t === "ok").length;
    return { parts: out, acc: Math.round(ok / Math.max(n, m, 1) * 100) };
  }
  function diffHTML(parts) {
    return parts.map((p, k) => {
      if (p.t === "ok") return `<span class="ok">${esc(p.w)}</span>`;
      if (p.t === "bad") return `<span class="bad">${esc(p.w)}</span>`;
      const prevBad = k > 0 && parts[k - 1].t === "bad";
      return prevBad ? `<span class="fix">${esc(p.w)}</span>` : `<span class="miss">${esc(p.w)}</span>`;
    }).join(" ");
  }

  /* ---------- Phát âm ---------- */
  function play(rate) {
    const set = curSet(); if (!set) return;
    st.plays++; st.playing = true; updatePlayer();
    S().speak(set.sentences[st.i], { rate: rate || st.rate, onend: () => { st.playing = false; updatePlayer(); } });
  }
  function updatePlayer() {
    const b = root.querySelector("#playBtn"); if (b) { b.classList.toggle("playing", st.playing); b.textContent = st.playing ? "■" : "▶"; }
    const c = root.querySelector("#playCount"); if (c) c.textContent = st.plays ? "Đã nghe " + st.plays + " lần" : "Bấm ▶ để nghe";
  }

  /* ---------- Render ---------- */
  function render() {
    if (!st.set) return renderSets();
    const set = curSet();
    if (st.i >= set.sentences.length) return renderSummary(set);
    const total = set.sentences.length, r = st.checked ? st.results[st.i] : null;
    const voices = S().voices(), cv = S().current();
    root.innerHTML = `<div class="page">
      <button class="back" data-d="back">← Chọn bài khác</button>
      <div class="page-head"><div><h1>🎧 ${esc(set.title)}</h1><p class="muted">${esc(set.vi || "")}${set.level ? " • Trình độ " + esc(set.level) : ""} • Câu ${st.i + 1}/${total}</p></div></div>
      ${S().available ? "" : `<div class="ed-errors">Trình duyệt này không hỗ trợ giọng đọc. Hãy dùng Chrome, Edge hoặc Safari bản mới.</div>`}
      <div class="panel">
        <div class="progress"><span data-css="width:${Math.round(st.i / total * 100)}%"></span></div>
        <div class="player" data-css="margin-top:16px">
          <button class="play-btn" id="playBtn" data-d="play" aria-label="Nghe câu">▶</button>
          <div data-css="flex:1;min-width:160px"><strong>Nghe và chép lại câu</strong><div class="muted" id="playCount"></div></div>
          <button class="btn btn-ghost sm" data-d="slow">🐢 Nghe chậm</button>
          <label class="ed-field inline"><span>Tốc độ</span>
            <select class="input sel" data-d-change="rate">${[[0.7, "Chậm"], [0.85, "Vừa"], [1, "Bình thường"]].map(([v, l]) => `<option value="${v}" ${Number(st.rate) === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
          ${voices.length ? `<span class="ed-field inline d-voice"><span>Giọng</span><strong>${cv ? esc(cv.name) : "mặc định"}</strong><button class="link" data-go="settings:voice">Đổi trong Cài đặt</button></span>` : ""}
        </div>
        <textarea class="input dict-input ${r ? (r.acc === 100 ? "correct" : "wrong") : ""}" id="dictInput" placeholder="Gõ câu bạn nghe được…" spellcheck="false" autocapitalize="off" ${st.checked ? "disabled" : ""}>${esc(st.value)}</textarea>
        <div class="legend"><span><span class="kbd">Enter</span> ${st.checked ? "sang câu tiếp" : "kiểm tra"}</span><span><span class="kbd">Shift</span>+<span class="kbd">Enter</span> xuống dòng</span><span><span class="kbd">Ctrl</span>+<span class="kbd">Space</span> nghe lại</span></div>
        ${r ? `<div class="diff">${diffHTML(r.parts)}</div>
          <div class="legend"><span class="ok">■ đúng</span><span class="bad">■ sai / thừa</span><span class="miss">■ thiếu</span><span class="fix">■ từ đúng thay cho từ sai</span></div>
          <div class="feedback ${r.acc === 100 ? "ok" : "bad"}"><span class="acc">${r.acc}%</span> chính xác<span class="ex">Câu gốc: <strong>${esc(set.sentences[st.i])}</strong> <button class="link" data-d="play">🔊</button></span></div>` : ""}
        <div class="part-nav">
          <button class="btn btn-ghost" data-d="skip" ${st.checked ? "hidden" : ""}>Bỏ qua</button>
          ${st.checked ? `<span></span><button class="btn btn-primary" data-d="next" id="nextBtn">${st.i + 1 < total ? "Câu tiếp theo →" : "Xem kết quả"}</button>`
            : `<button class="btn btn-primary" data-d="check">Kiểm tra</button>`}
        </div>
      </div>
    </div>`;
    updatePlayer();
    const ta = root.querySelector("#dictInput");
    if (!st.checked && ta) ta.focus(); else { const n = root.querySelector("#nextBtn"); if (n) n.focus(); }
  }

  function renderSets() {
    root.innerHTML = `<div class="page">
      <div class="page-head"><div><h1>Luyện Dictation</h1><p class="muted">Nghe câu tiếng Anh và chép lại chính xác. Hệ thống so từng từ và chỉ ra từ sai, từ thiếu. Nên đeo tai nghe để nghe rõ hơn.</p></div></div>
      ${S().available ? "" : `<div class="ed-errors">Trình duyệt này không hỗ trợ giọng đọc. Hãy dùng Chrome, Edge hoặc Safari bản mới.</div>`}
      <div class="set-grid">${SETS.map(s => {
        const p = progress[s.id];
        return `<div class="exam-card"><div class="ed-row"><span class="badge read">${esc(s.level)}</span><span class="t">${esc(s.title)}</span></div>
          <div class="muted">${esc(s.vi)} • ${s.sentences.length} câu</div>
          ${p ? `<div class="progress"><span data-css="width:${p.best}%"></span></div><div class="muted sm">Cao nhất ${p.best}% • lần gần nhất ${p.last}%</div>` : `<div class="muted sm">Chưa luyện</div>`}
          <div><button class="btn btn-primary" data-d="start" data-id="${s.id}">${p ? "Luyện lại" : "Bắt đầu"}</button></div></div>`;
      }).join("")}
        <div class="exam-card"><div class="ed-row"><span class="badge uoe">TỰ NHẬP</span><span class="t">Đoạn văn của bạn</span></div>
          <div class="muted">Dán một đoạn tiếng Anh bất kỳ, hệ thống tách câu và đọc cho bạn chép.</div>
          <div><button class="btn btn-ghost" data-d="compose">Nhập đoạn văn</button></div></div>
      </div>
      ${st.composing ? `<div class="panel" data-css="margin-top:16px">
        <label class="ed-field"><span>Đoạn văn tiếng Anh (mỗi câu kết thúc bằng . ! hoặc ?)</span><textarea class="input" id="customText" rows="6" placeholder="Paste your English text here…"></textarea></label>
        <div class="ed-row" data-css="margin-top:10px"><button class="btn btn-primary" data-d="startCustom">Bắt đầu luyện</button><button class="btn btn-ghost" data-d="composeCancel">Huỷ</button></div></div>` : ""}
    </div>`;
    const ta = root.querySelector("#customText"); if (ta) ta.focus();
  }

  function renderSummary(set) {
    const rs = st.results.filter(Boolean), avg = rs.length ? Math.round(rs.reduce((a, r) => a + r.acc, 0) / set.sentences.length) : 0;
    if (st.set !== "custom" && !st.saved) {
      const p = progress[st.set] || { best: 0 };
      progress[st.set] = { best: Math.max(p.best || 0, avg), last: avg, date: Date.now() };
      store.set("dictation", progress); st.saved = true;
      XP(5, "DS|" + st.set); if (avg === 100) BADGE("perfect");
    }
    root.innerHTML = `<div class="page">
      <button class="back" data-d="back">← Chọn bài khác</button>
      <div class="panel">
        <div class="result-big"><div class="v">${avg}%</div><p>độ chính xác trung bình • ${esc(set.title)}</p></div>
        ${set.sentences.map((s, k) => { const r = st.results[k]; return `<div class="h-item compact"><div><div>${esc(s)}</div>${r && r.acc < 100 ? `<div class="meta">Bạn viết: ${esc(r.typed)}</div>` : ""}</div><div class="sc ${r ? "" : "muted"}">${r ? r.acc + "%" : "bỏ qua"}</div></div>`; }).join("")}
        <div class="flash-actions" data-css="margin-top:16px"><button class="btn btn-ghost" data-d="back">Chọn bài khác</button><button class="btn btn-primary" data-d="restart">Luyện lại bài này</button></div>
      </div></div>`;
  }

  /* ---------- Thao tác ---------- */
  function startSet(id) { S().stop(); st.set = id; st.i = 0; st.value = ""; st.checked = false; st.results = []; st.plays = 0; st.saved = false; render(); window.scrollTo(0, 0); setTimeout(() => play(), 400); }
  function check() {
    const ta = root.querySelector("#dictInput"); if (!ta) return;
    st.value = ta.value;
    if (!st.value.trim()) { ta.focus(); return; }
    const set = curSet(), r = diff(set.sentences[st.i], st.value);
    r.typed = st.value; st.results[st.i] = r; st.checked = true;
    XP(r.acc === 100 ? 2 : r.acc >= 80 ? 1 : 0, "D|" + st.set + "|" + st.i);
    render();
  }
  function next() { S().stop(); st.i++; st.value = ""; st.checked = false; st.plays = 0; render(); if (st.i < curSet().sentences.length) setTimeout(() => play(), 300); }

  root.addEventListener("click", e => {
    const b = e.target.closest("[data-d]"); if (!b || b.disabled) return;
    switch (b.dataset.d) {
      case "start": startSet(b.dataset.id); break;
      case "back": S().stop(); st.set = null; st.composing = false; render(); break;
      case "restart": startSet(st.set); break;
      case "play": if (st.playing) { S().stop(); st.playing = false; updatePlayer(); } else play(); break;
      case "slow": play(0.6); break;
      case "check": check(); break;
      case "skip": S().stop(); st.results[st.i] = null; st.i++; st.value = ""; st.plays = 0; render(); if (st.i < curSet().sentences.length) setTimeout(() => play(), 300); break;
      case "next": next(); break;
      case "compose": st.composing = true; render(); break;
      case "composeCancel": st.composing = false; render(); break;
      case "startCustom": {
        const text = (root.querySelector("#customText").value || "").replace(/\s+/g, " ").trim();
        const sentences = (text.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) || []).map(s => s.trim()).filter(s => s.split(" ").length >= 2).slice(0, 40);
        if (!sentences.length) { window.FCEApp && window.FCEApp.toast("Hãy dán ít nhất một câu tiếng Anh."); break; }
        st.custom = { id: "custom", title: "Đoạn văn của bạn", vi: sentences.length + " câu", sentences };
        st.composing = false; startSet("custom"); break;
      }
    }
  });
  root.addEventListener("change", e => {
    const t = e.target;
    if (t.dataset.dChange === "rate") { st.rate = Number(t.value); store.set("dictRate", st.rate); }
    if (t.dataset.dChange === "voice") { S().setVoice(t.value); play(); }
  });
  root.addEventListener("input", e => { if (e.target.id === "dictInput") st.value = e.target.value; });
  root.addEventListener("keydown", e => {
    if (!st.set) return;
    if (e.key === " " && e.ctrlKey) { e.preventDefault(); play(); return; }
    if (e.key === "Enter" && !e.shiftKey && e.target.id === "dictInput") { e.preventDefault(); check(); }
  });
  document.addEventListener("keydown", e => {
    const v = document.getElementById("dictationView");
    if (!v || v.hidden || !st.set || !st.checked) return;
    if (e.key === "Enter" && !e.target.closest("button, textarea, input")) { e.preventDefault(); next(); }
  });

  window.FCEDictation = {
    render,
    stats() {
      const done = SETS.filter(s => progress[s.id]);
      return { done: done.length, total: SETS.length, avg: done.length ? Math.round(done.reduce((a, s) => a + progress[s.id].best, 0) / done.length) : null };
    }
  };
})();
