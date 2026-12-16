/* FCE Practice AI – 3 bài thi còn lại của B2 First: Listening, Writing, Speaking.
   - Listening: âm thanh đọc bằng giọng máy của trình duyệt (Web Speech API) từ lời thoại trong dữ liệu đề.
   - Writing: viết bài, đếm từ, bài mẫu/gợi ý, tự chấm theo 4 tiêu chí của Cambridge (0–5 mỗi tiêu chí).
   - Speaking: giám khảo (giọng AI thu sẵn, vai E) hỏi, đồng hồ đếm thời gian trả lời, ghi âm để nghe lại, tự chấm theo 5 tiêu chí.
   Dữ liệu đề: window.FCE_SKILLS[testId] = { listening, writing, speaking } (file de/skills-*.js).
   Tiến độ: localStorage NS+"skills"; kết quả được thêm vào lịch sử chung qua window.FCEApp.addHistory. */
(function () {
  "use strict";

  const NS = window.FCE_NS;
  const DATA = window.FCE_SKILLS || (window.FCE_SKILLS = {});
  const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }
  };
  const app = () => window.FCEApp;
  const toast = m => app() && app().toast(m);
  // Báo app.js vẽ lại thanh bên / đường dẫn khi trạng thái thi thử thay đổi
  const syncApp = () => { const A = app(); if (A && A.rerender) A.rerender(); };
  const norm = s => String(s == null ? "" : s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.,!?;:"“”]/g, " ").replace(/\s+/g, " ").trim();
  const words = s => { const t = String(s || "").trim(); return t ? t.split(/\s+/).length : 0; };
  const fmtTime = sec => { sec = Math.max(0, Math.round(sec)); return String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0"); };

  const PAPERS = {
    listening: { name: "Listening", icon: "🎧", minutes: 40, max: 30, scale: "LISTENING" },
    writing: { name: "Writing", icon: "✍️", minutes: 80, max: 40, scale: "WRITING" },
    speaking: { name: "Speaking", icon: "🗣️", minutes: 14, max: 60, scale: "SPEAKING" }
  };

  /* ---------- Phiên làm bài ---------- */
  const KEY = NS + "skills";
  let sessions = store.get(KEY, {});
  const saveSessions = () => store.set(KEY, sessions);
  function newSess(paper, mode) {
    const s = { mode: mode || "practice", answers: {}, checked: {}, submitted: false, startedAt: Date.now(), plays: {}, part: 0, scores: {} };
    if (s.mode === "exam" && paper !== "speaking") s.endsAt = Date.now() + PAPERS[paper].minutes * 60000;
    return s;
  }
  // drill: luyện tập theo Part (mục LUYỆN TẬP) – { part, only: [số câu] | null (ôn câu sai), key, review, next: nhãn nút tiếp }
  const cur = { testId: null, paper: null, root: null, drill: null };
  const XP = (n, k) => window.FCELevel ? window.FCELevel.add(n, k) : 0;
  const BADGE = id => { if (window.FCELevel) window.FCELevel.badge(id); };

  const sessKey = () => (cur.drill ? cur.drill.key : cur.testId + ":" + cur.paper);
  function sess() {
    const k = sessKey();
    if (!sessions[k]) sessions[k] = newSess(cur.paper, "practice");
    return sessions[k];
  }
  function data() {
    const d = (DATA[cur.testId] || {})[cur.paper];
    if (!d || !cur.drill || cur.paper !== "listening") return d;
    // Listening luyện theo Part: chỉ một Part, ôn câu sai thì chỉ giữ các câu cần ôn
    const p = d.parts.find(x => x.n === cur.drill.part) || d.parts[0];
    const only = cur.drill.only;
    const one = only ? Object.assign({}, p, { questions: p.questions.filter(q => only.includes(q.n)), firstN: p.questions[0].n }) : p;
    return Object.assign({}, d, { parts: [one] });
  }

  /* ---------- Giọng đọc (Web Speech API) ---------- */
  const TTS = (() => {
    const ok = "speechSynthesis" in window;
    let voices = [];
    // Giọng "đồ chơi"/hiệu ứng của macOS và giọng robot đời cũ – không bao giờ dùng
    const NOVELTY = /bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|albert|junior|deranged|hysterical|grandma|grandpa|\bfred\b|\bralph\b|\bkathy\b/i;
    const ROBOTIC = /\b(eddy|flo|reed|rocko|sandy|shelley)\b|espeak/i;   // giọng tổng hợp kiểu cũ: dùng được nhưng kém tự nhiên
    const MALE = /\bmale\b|daniel|\balex\b|\btom\b|arthur|oliver|aaron|rishi|gordon|reed|\bguy\b|ryan|george|thomas|james|eddy|rocko|eric|christopher|roger|brian|liam|william|evan|nathan|noah|andrew|davis|tony|jason|steffan|connor|elliot|ethan|alfie|harry|lee\b|malcolm|neil|prabhat|mitchell|luke|ken\b|david|mark\b|richard|george/i;
    const FEMALE = /female|samantha|karen|moira|serena|tessa|victoria|kate|martha|fiona|allison|\bava\b|susan|zira|libby|sonia|hazel|catherine|nicky|sandy|shelley|flo\b|stephanie|emma|maisie|hollie|abbie|bella|jenny|aria|michelle|zoe|joelle|natasha|clara|sara\b|mia\b|olivia|amy\b|jane|nancy|ana\b|sienna|isla|freya|aoife|emily|hannah|heather|linda|ellie|amber|ashley|cora|elizabeth|nicole|neerja|leah|molly|yan\b|google us english/i;
    const PREF_KEY = "fce.voices";
    let prefs = (() => { try { return JSON.parse(localStorage.getItem(PREF_KEY)) || {}; } catch (e) { return {}; } })();
    const listeners = [];
    const load = () => {
      voices = ok ? speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang) && !NOVELTY.test(v.name)) : [];
      voices.sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));
      listeners.forEach(f => f());
    };
    // Điểm "tự nhiên" của giọng
    function score(v) {
      const n = v.name;
      let s = 0;
      if (/natural|neural/i.test(n)) s += 100;           // Edge: "Microsoft Sonia Online (Natural)"
      else if (/premium/i.test(n)) s += 90;               // macOS/iOS giọng Premium đã tải
      else if (/enhanced/i.test(n)) s += 80;              // macOS/iOS giọng Enhanced
      else if (/online/i.test(n)) s += 75;
      else if (/^google/i.test(n)) s += 70;               // Chrome: "Google UK English Female"
      else if (/daniel|samantha|karen|moira|tessa|serena|kate|oliver|arthur|martha|rishi|catherine|gordon/i.test(n)) s += 50;
      if (ROBOTIC.test(n)) s -= 40;
      if (/en-GB/i.test(v.lang)) s += 8; else if (/en-(US|IE|AU)/i.test(v.lang)) s += 3;
      return s;
    }
    const gender = v => (FEMALE.test(v.name) && !/\bmale\b/i.test(v.name) ? "F" : MALE.test(v.name) ? "M" : "");
    const byName = name => voices.find(v => v.name === name) || null;
    // Giọng tự động cho mỗi vai: giọng tốt nhất đúng giới tính; vai thứ hai (M2/F2) lấy giọng tốt nhì
    function auto(role) {
      const r = role[0], g = r === "M" ? "M" : r === "F" ? "F" : "";
      let list = g ? voices.filter(v => gender(v) === g) : voices.slice();
      if (!list.length) list = voices.slice();
      if (!g) { // người dẫn: ưu tiên một giọng tốt khác với giọng nam 1 / nữ 1 để dễ phân biệt
        const used = [pick("M"), pick("F")];
        const good = list.filter(v => !used.includes(v) && score(v) >= 50);
        const pool = good.length ? good : list;
        const gbList = pool.filter(v => /en-GB/i.test(v.lang));
        list = gbList.length ? gbList : pool;
      }
      const firstPick = role.length > 1 ? pick(r) : null;
      const alt = firstPick ? list.filter(v => v !== firstPick) : list;
      return (alt.length ? alt : list)[0] || null;
    }
    function pick(role) {
      if (prefs[role]) { const v = byName(prefs[role]); if (v) return v; }
      if (role === "I") return pick("N");
      if (role === "E") return pick("F");   // giám khảo Speaking, khi chưa có file thu sẵn
      return auto(role);
    }
    // Chỉ đổi cao độ khi hai vai buộc phải dùng chung một giọng, để vẫn phân biệt được người nói
    function pitch(role) {
      if (role.length > 1 && pick(role) === pick(role[0])) return role[0] === "M" ? 0.9 : 1.1;
      return 1;
    }
    if (ok) { load(); speechSynthesis.addEventListener("voiceschanged", load); }
    const voiceApi = {
      list: () => voices.slice(),
      score, gender,
      current: role => pick(role),
      pref: role => prefs[role] || "",
      setPref(role, name) {
        if (name) prefs[role] = name; else delete prefs[role];
        try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) { /* bỏ qua */ }
      },
      onChange: f => listeners.push(f),
      bestScore: () => voices.reduce((m, v) => Math.max(m, score(v)), -999)
    };
    function split(text) {
      const parts = String(text).match(/[^.!?]+[.!?]+["”’)]*|[^.!?]+$/g) || [text];
      const out = [];
      parts.forEach(p => { p = p.trim(); if (!p) return; if (out.length && out[out.length - 1].length < 40) out[out.length - 1] += " " + p; else out.push(p); });
      return out;
    }
    /* Giọng thu sẵn (tts-kokoro: audio/kokoro/<mã>.m4a; tts-gen: Google, audio/<mã>.mp3; tts-say: giọng Mac, audio/<mã>.m4a, chỉ ở localhost), danh sách trong audio/manifest.js.
       Mã = băm FNV-1a của "vai|câu" – phải giống hàm key() trong tools/tts-plan.js. Câu chưa có file thì đọc bằng giọng trình duyệt. */
    function audioKey(role, text) {
      const s = role + "|" + text; let h = 0x811c9dc5;
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
      return h.toString(36);
    }
    const recorded = (role, text) => { const k = audioKey(role || "N", text); const v = window.FCE_AUDIO && window.FCE_AUDIO[k]; return v ? "audio/" + (v === "k" ? "kokoro/" + k + ".m4a" : k + (v === "m4a" ? ".m4a" : ".mp3")) : null; };
    const hasRecorded = () => !!(window.FCE_AUDIO && Object.keys(window.FCE_AUDIO).length);
    let player = null;   // dùng lại một thẻ <audio> để iPhone/iPad cho phát liên tiếp sau lần bấm đầu tiên
    const audioEl = () => player || (player = new Audio());
    let token = 0;
    function stop() { token++; if (ok) speechSynthesis.cancel(); if (player) { player.onended = player.onerror = null; player.pause(); } }
    // segs: [{role, text}] hoặc {pause: ms} → danh sách câu (chunk) để phát và tua theo từng câu
    function chunkify(segs) {
      const chunks = [];
      segs.forEach(s => { if (s.pause) chunks.push({ pause: s.pause, mark: s.mark }); else split(s.text).forEach((t, k) => chunks.push({ role: s.role || "N", text: t, mark: k === 0 ? s.mark : undefined })); });
      return chunks;
    }
    // Thời lượng ước tính (giây) của một câu – dùng cho thanh tiến độ
    const dur = (c, rate) => c.pause ? c.pause / 1000 : String(c.text).split(/\s+/).length / (2.6 * (rate || 1)) + 0.3;
    function play(segs, opts) { playChunks(chunkify(segs), opts); }
    function playChunks(chunks, opts) {
      opts = opts || {};
      stop();
      const anyRecorded = chunks.some(c => !c.pause && recorded(c.role, c.text));
      if (!ok && !anyRecorded) { toast("Trình duyệt không hỗ trợ đọc văn bản. Hãy dùng Chrome, Edge hoặc Safari."); if (opts.onEnd) opts.onEnd(); return; }
      const my = ++token;
      let i = opts.start || 0;
      const next = () => {
        if (my !== token) return;
        if (i >= chunks.length) { if (opts.onEnd) opts.onEnd(); return; }
        if (opts.onChunk) opts.onChunk(i);
        const c = chunks[i++];
        if (c.pause) { setTimeout(next, c.pause); return; }
        const src = recorded(c.role, c.text);
        if (src) {
          const a = audioEl();
          let failed = false;
          const fallback = () => { if (failed || my !== token) return; failed = true; speakTTS(c, () => setTimeout(next, 250)); };
          a.onended = () => { if (my === token) setTimeout(next, 300); };
          a.onerror = fallback;
          a.src = src;
          a.playbackRate = opts.rate || 1;
          const pr = a.play();
          if (pr && pr.catch) pr.catch(fallback);
          return;
        }
        speakTTS(c, () => setTimeout(next, 250));
      };
      // Đọc một câu bằng giọng của trình duyệt (khi chưa có file thu sẵn hoặc file lỗi)
      function speakTTS(c, done) {
        if (!ok || my !== token) { done(); return; }
        const u = new SpeechSynthesisUtterance(c.text);
        const v = pick(c.role);
        if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-GB";
        u.rate = opts.rate || 1; u.pitch = pitch(c.role);
        u.onend = () => { if (my === token) done(); };
        u.onerror = () => { if (my === token) done(); };
        speechSynthesis.speak(u);
      }
      next();
    }
    return { play, playChunks, chunkify, dur, stop, ok, voices: voiceApi, hasRecorded, recorded,
      playing: () => (ok && speechSynthesis.speaking) || !!(player && !player.paused) };
  })();

  /* ---------- Bảng chọn giọng đọc (dùng chung cho Listening và Speaking) ---------- */
  const VOICE_ROLES = [["N", "Người dẫn"], ["M", "Giọng nam 1"], ["M2", "Giọng nam 2"], ["F", "Giọng nữ 1"], ["F2", "Giọng nữ 2"]];
  const VOICE_SAMPLE = {
    N: "You will hear people talking in eight different situations. For questions one to eight, choose the best answer.",
    M: "I signed up mainly because I wanted to improve my cooking, and honestly, it's changed the way I shop.",
    M2: "To be honest, I wasn't sure at first, but it turned out to be one of the best decisions I've made.",
    F: "Good morning. In this first part of the test, I'd like to ask you some questions about yourself.",
    F2: "I couldn't believe how quickly the time went. We were there all afternoon and I didn't want to leave."
  };
  function stars(v) { const sc = TTS.voices.score(v); return sc >= 70 ? " ★★ tự nhiên" : sc >= 50 ? " ★ khá" : sc < 0 ? " (giọng máy cũ)" : ""; }
  // Trong bài làm chỉ hiện một dòng; chọn giọng ở Cài đặt → Giọng đọc (dùng cho cả web)
  function voiceLine(role) {
    if (TTS.hasRecorded() && role === "E") return `<div class="sk-vline">🎧 Giọng giám khảo: <strong>giọng AI thu sẵn</strong>. Câu chưa thu sẽ đọc bằng giọng của trình duyệt.</div>`;
    if (TTS.hasRecorded() && (!role || role === "N")) return `<div class="sk-vline">🎧 Giọng đọc: <strong>giọng AI thu sẵn</strong> (nhiều người nói, nhiều giọng vùng). Câu chưa thu sẽ đọc bằng giọng của trình duyệt.</div>`;
    if (!TTS.ok) return "";
    const v = TTS.voices.current(role || "N");
    return `<div class="sk-vline">🔊 Giọng đọc: <strong>${v ? esc(v.name) : "mặc định"}</strong>${v ? esc(stars(v)) : ""} <button class="link" data-go="settings:voice">Đổi giọng trong Cài đặt</button></div>`;
  }
  function voicePanel(roles) {
    const V = TTS.voices, list = V.list();
    if (!TTS.ok) return "";
    const rows = VOICE_ROLES.filter(([r]) => !roles || roles.includes(r)).map(([r, label]) => {
      const curV = V.current(r), pref = V.pref(r);
      const g = r[0] === "N" ? "" : r[0];
      const sorted = g ? list.filter(v => V.gender(v) === g).concat(list.filter(v => V.gender(v) !== g)) : list;
      const opts = sorted.map(v => `<option value="${esc(v.name)}" ${pref === v.name ? "selected" : ""}>${esc(v.name)} (${esc(v.lang)})${stars(v)}${g && V.gender(v) && V.gender(v) !== g ? " – khác giới" : ""}</option>`).join("");
      return `<div class="sk-vrow"><span class="sk-vlabel">${label}</span>
        <select data-sk-voice="${r}"><option value="" ${pref ? "" : "selected"}>Tự động${curV ? " – " + esc(curV.name) : ""}</option>${opts}</select>
        <button class="btn btn-ghost btn-sm" data-sk-vtest="${r}">▶ Nghe thử</button></div>`;
    }).join("");
    const best = V.bestScore();
    const tip = best >= 70 ? "" : `<p class="muted sk-vtip">💡 Trình duyệt này chưa có giọng đọc tự nhiên. Để có giọng hay hơn: mở web bằng <strong>Microsoft Edge</strong> (có sẵn các giọng "Natural" rất giống người thật, miễn phí) hoặc <strong>Google Chrome</strong> (giọng "Google UK English"). Trên Mac/iPhone có thể tải giọng chất lượng cao: <em>Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói hệ thống → Quản lý giọng nói → Tiếng Anh</em>, chọn giọng có chữ <strong>(Premium)</strong> hoặc <strong>(Nâng cao/Enhanced)</strong>, rồi mở lại Safari.</p>`;
    return `<div class="sk-vbody">${list.length ? rows : `<p class="muted">Không tìm thấy giọng tiếng Anh nào trên thiết bị này.</p>`}
      <p class="muted sk-vtip">Giọng được xếp theo độ tự nhiên (★★ là tốt nhất). Lựa chọn được lưu trên máy này và dùng cho toàn bộ web.</p>${tip}</div>`;
  }
  // Bảng chọn giọng trong trang Cài đặt
  let voiceMount = null;
  function mountVoices(el) {
    voiceMount = el;
    el.innerHTML = voicePanel();
    if (el.dataset.skBound) return;
    el.dataset.skBound = "1";
    el.addEventListener("change", e => {
      const vs = e.target.closest("[data-sk-voice]"); if (!vs) return;
      TTS.voices.setPref(vs.dataset.skVoice, vs.value); el.innerHTML = voicePanel(); testVoice(vs.dataset.skVoice);
    });
    el.addEventListener("click", e => { const b = e.target.closest("[data-sk-vtest]"); if (b) testVoice(b.dataset.skVtest); });
  }
  function testVoice(role) { TTS.play([{ role, text: VOICE_SAMPLE[role] || VOICE_SAMPLE.N }]); }

  /* ---------- Khung chung: thanh công cụ, tab Part, đồng hồ ---------- */
  function toolbar(extra) {
    const s = sess();
    const exam = s.mode === "exam";
    const left = exam && s.endsAt ? (s.submitted ? (s.endsAt - (s.finishedAt || Date.now())) : (s.endsAt - Date.now())) / 1000 : null;
    // Thi thử bắt đầu từ mục THI THỬ; khi đang thi chỉ hiện nút thoát
    return `<div class="sk-toolbar">
      ${exam && !cur.drill ? `<div class="seg seg-light"><span class="sk-mode-tag">⏱️ Đang thi thử</span><button data-sk-mode="practice">Thoát thi thử</button></div>` : `<span class="sk-mode-tag ${cur.drill ? "drill" : ""}">${cur.drill ? (cur.drill.review ? "🔁 Ôn câu sai" : "🎯 Luyện tập theo Part") : "📝 Luyện đề"}</span>`}
      ${left != null ? `<div class="timer ${left <= 300 ? "warn" : ""}" id="skTimer">⏱ <span>${fmtTime(left)}</span></div>` : ""}
      <div class="sk-actions">${extra || ""}
        <button class="btn btn-ghost" data-sk="reset">Làm lại</button>
      </div>
    </div>`;
  }
  function setMode(mode) {
    const s = sess();
    if (s.mode === mode) return;
    const dirty = Object.keys(s.answers).length && !s.submitted;
    if (dirty && !confirm(mode === "exam" ? "Chuyển sang thi thử sẽ xoá bài đang làm. Tiếp tục?" : "Thoát chế độ thi thử? Bài đang làm sẽ bị xoá.")) return;
    TTS.stop(); Speak.stop();
    sessions[sessKey()] = newSess(cur.paper, mode);
    saveSessions(); render();
    if (mode === "exam") toast(cur.paper === "speaking" ? "Thi thử Speaking: các phần chạy liên tục như thi thật." : "Bắt đầu tính giờ " + PAPERS[cur.paper].minutes + " phút.");
    syncApp();
  }
  function reset() {
    const s = sess();
    if ((Object.keys(s.answers).length || s.submitted) && !confirm("Xoá bài làm của phần này và làm lại?")) return;
    TTS.stop(); Speak.stop();
    sessions[sessKey()] = newSess(cur.paper, s.mode === "exam" && !s.submitted ? "exam" : "practice");
    saveSessions(); render();
  }
  function addHistory(entry) {
    const t = (window.FCE_TESTS || []).find(x => x.id === cur.testId);
    const A = app();
    const full = Object.assign({
      id: Date.now(), testId: cur.testId, testLabel: t ? t.label : cur.testId, paper: cur.paper,
      mode: sess().mode, date: Date.now(), durationSec: Math.round((Date.now() - sess().startedAt) / 1000), parts: []
    }, entry);
    full.scale = A ? A.scale(PAPERS[cur.paper].scale, full.pts) : null;
    if (A) A.addHistory(full);
    return full;
  }
  function scaleLine(pts) {
    const A = app(); if (!A) return "";
    const sc = A.scale(PAPERS[cur.paper].scale, pts), g = A.gradeOf(sc);
    return `<div class="sk-scale"><span class="big">${A.fmtScale(sc)}</span><span>thang Cambridge • ${esc(g.text)}</span></div>`;
  }

  /* =================================================================== */
  /*  LISTENING                                                          */
  /* =================================================================== */
  const L = {
    unitSegs(p, q) {
      const segs = [];
      const sc = lines => lines.forEach(([role, text]) => segs.push({ role, text }));
      if (p.type === "mc" && !p.script) { segs.push({ role: "N", text: q.context + " " + q.q }, { pause: 1200 }); sc(q.script); }
      else if (p.type === "match") {
        segs.push({ role: "N", text: p.intro }, { pause: 1200 });
        p.questions.forEach((x, i) => { segs.push({ role: "N", text: "Speaker " + ["one", "two", "three", "four", "five"][i] + "." }, { pause: 500 }); sc(x.script); segs.push({ pause: 1500 }); });
      } else { segs.push({ role: "N", text: p.intro }, { pause: 1200 }); sc(p.script); }
      return segs;
    },
    unitKey: (p, q) => (p.type === "mc" && !p.script ? "q" + q.n : "p" + p.n),
    isCorrect(p, q) {
      const v = sess().answers[q.n];
      if (v === undefined || v === null || String(v).trim() === "") return false;
      if (p.type === "mc") return Number(v) === q.ans;
      if (p.type === "match") return v === q.ans;
      const a = norm(v).replace(/^(a|an|the) /, "");
      return q.ans.some(x => { const b = norm(x).replace(/^(a|an|the) /, ""); return a === b; });
    },
    answered: q => { const v = sess().answers[q.n]; return v !== undefined && v !== null && String(v).trim() !== ""; },
    checked: p => sess().submitted || !!sess().checked[p.n],
    partScore(p) { const c = p.questions.filter(q => L.isCorrect(p, q)).length; return { n: p.n, correct: c, total: p.questions.length, pts: c, max: p.questions.length }; },
    // Ghi câu sai để ôn (mục Ôn câu sai); câu trả lời đúng thì gỡ khỏi danh sách
    record(p) {
      const A = app(); if (!A || !A.recordMistakes) return;
      A.recordMistakes("L", cur.testId, p.n, p.questions.map(q => [q.n, L.isCorrect(p, q) ? "ok" : L.answered(q) ? "bad" : null]));
    },

    render() {
      const d = data(), s = sess();
      const parts = d.parts;
      if (s.part >= parts.length) s.part = 0;
      const p = parts[s.part];
      const exam = s.mode === "exam", dr = cur.drill;
      const actions = (exam ? "" : `<button class="btn btn-primary" data-sk="check" ${L.checked(p) ? "disabled" : ""}>Kiểm tra${dr ? "" : " Part " + p.n}</button>`) +
        (dr ? "" : `<button class="btn btn-success" data-sk="submit" ${s.submitted ? "disabled" : ""}>${s.submitted ? "Đã nộp bài" : "Nộp bài Listening"}</button>`);
      const tabs = dr ? "" : parts.map((x, i) => {
        const n = x.questions.filter(L.answered).length;
        const sc = L.checked(x) ? `<span class="score">${L.partScore(x).pts}/${x.questions.length}</span>` : "";
        return `<button class="part-tab ${i === s.part ? "active" : ""} ${n === x.questions.length ? "done" : ""}" data-sk-part="${i}"><span class="badge lis">LISTENING</span><span>Part ${x.n}</span><span class="count">${n}/${x.questions.length}</span>${sc}</button>`;
      }).join("");
      let body = `<div class="sk-card"><h2 class="rp-title">${esc(p.title)}</h2><p class="instructions">${esc(p.instructions)}</p>
        <p class="muted sk-note">${TTS.hasRecorded() ? "" : "🔈 Âm thanh do giọng máy của trình duyệt đọc. "}${exam ? "Thi thử: mỗi đoạn được phát <strong>hai lần liên tiếp</strong> như thi thật, chỉ một lượt; được tạm dừng nhưng không tua." : "Mỗi lượt nghe phát <strong>hai lần</strong> như thi thật. Luyện tập: kéo thanh tiến độ để tua, bấm ⏸ để tạm dừng, nghe lại bao nhiêu lượt tùy ý."}${dr && dr.only ? " <strong>Ôn câu sai:</strong> chỉ hiện các câu cần ôn, bài nghe vẫn phát đầy đủ." : ""}</p>${voiceLine("N")}`;
      if (!(p.type === "mc" && !p.script)) body += L.player(p, null);
      if (p.type === "match") {
        body += `<div class="sentence-bank"><h3>Các lựa chọn</h3>${Object.entries(p.options).map(([k, v]) => `<div class="sb-item"><span class="letter">${k}</span><span>${esc(v)}</span></div>`).join("")}</div>`;
      }
      body += `</div>` + p.questions.map((q, i) => L.card(p, q, i)).join("");
      if (L.checked(p) && (p.script || p.type === "match")) body += L.transcript(p.type === "match" ? p.questions.flatMap((x, i) => [["", "Speaker " + (i + 1)]].concat(x.script)) : p.script, "Lời thoại Part " + p.n);
      if (dr) body += `<div class="part-nav"><button class="btn btn-ghost" data-drill-back>← Danh sách</button>
        ${L.checked(p) ? `<button class="btn btn-primary" data-drill-next>${esc(dr.next)}</button>` : `<button class="btn btn-primary" data-sk="check">Kiểm tra &amp; xem giải thích</button>`}</div>`;
      else body += `<div class="part-nav"><button class="btn btn-ghost" data-sk-nav="-1" ${s.part > 0 ? "" : "disabled"}>← Part trước</button>
        ${s.part < parts.length - 1 ? `<button class="btn btn-primary" data-sk-nav="1">Part tiếp theo →</button>` : (s.submitted ? "" : `<button class="btn btn-success" data-sk="submit">Nộp bài Listening</button>`)}</div>`;
      let result = "";
      if (s.submitted) {
        const tot = parts.reduce((a, x) => a + L.partScore(x).pts, 0);
        result = `<div class="sk-card sk-result"><h3>Kết quả Listening: ${tot}/30</h3>${scaleLine(tot)}
          <div class="chips">${parts.map(x => `<span class="chip">Part ${x.n}: ${L.partScore(x).pts}/${x.questions.length}</span>`).join("")}</div>
          <p class="muted res-note">Mức đạt B2 (160): 18/30 • C1 (180): 27/30.</p></div>`;
      }
      return toolbar(actions) + `<div class="part-tabs sk-tabs">${tabs}</div><div class="sk-body">${result}${body}</div>`;
    },
    /* Trình phát: mỗi bài nghe phát 2 lần (như thi thật), có thanh tiến độ, tạm dừng / tiếp tục.
       Giọng máy không tua được giữa câu nên thanh kéo nhảy tới đầu câu gần nhất. */
    player(p, q) {
      const s = sess(), key = L.unitKey(p, q), exam = s.mode === "exam";
      const used = s.plays[key] || 0, pl = L.pl && L.pl.key === key ? L.pl : null;
      const locked = exam && used >= 1 && !pl;   // thi thử: chỉ một lượt (gồm 2 lần nghe)
      const label = q ? "Nghe đoạn " + q.n : "Nghe Part " + p.n;
      const total = pl ? pl.total : L.estimate(p, q);
      const t = pl ? pl.starts[pl.idx] : 0;
      const btn = pl ? (pl.paused ? "▶ Tiếp tục" : "⏸ Tạm dừng") : locked ? "Đã phát" : "▶ " + label;
      const status = pl ? `Lần ${pl.idx >= pl.second ? 2 : 1}/2${pl.paused ? " • đang tạm dừng" : ""}` : locked ? "Đã nghe 2 lần" : exam ? "Phát 2 lần, không tua" : used ? "Đã nghe " + used + " lượt • mỗi lượt 2 lần" : "Mỗi lượt phát 2 lần";
      return `<div class="sk-player ${pl ? "on" : ""}">
        <div class="sk-pl-row">
          <button class="btn ${pl && !pl.paused ? "btn-ghost" : "btn-primary"}" data-sk-play="${key}" ${locked ? "disabled" : ""}>${btn}</button>
          ${pl && !exam ? `<button class="btn btn-ghost btn-sm" data-sk-stop="${key}" title="Dừng hẳn">⏹</button>` : ""}
          ${exam ? "" : `<select data-sk-rate title="Tốc độ"><option value="0.8" ${L.rate === 0.8 ? "selected" : ""}>Chậm</option><option value="1" ${L.rate === 1 ? "selected" : ""}>Bình thường</option></select>`}
          <span class="muted sk-pl-status" data-sk-status="${key}">${status}</span>
        </div>
        <div class="sk-pl-row">
          <input type="range" class="sk-seek" data-sk-seek="${key}" min="0" max="${Math.ceil(total)}" step="1" value="${Math.floor(t)}" ${exam || locked ? "disabled" : ""} aria-label="Tiến độ nghe">
          <span class="sk-time" data-sk-time="${key}">${fmtTime(t)} / ${fmtTime(total)}</span>
        </div>
      </div>`;
    },
    rate: 1,
    pl: null,          // { key, chunks, starts, total, second, idx, paused, chunkAt }
    get playingKey() { return L.pl && !L.pl.paused ? L.pl.key : null; },
    find(key) {
      const d = data(); let p, q = null;
      if (key[0] === "q") { const n = +key.slice(1); p = d.parts.find(x => x.questions.some(y => y.n === n)); q = p.questions.find(y => y.n === n); }
      else p = d.parts.find(x => x.n === +key.slice(1));
      return { p, q };
    },
    // Lượt nghe = phát lần 1, "Now listen again.", phát lần 2 (bỏ câu giới thiệu)
    segsTwice(p, q) {
      const one = L.unitSegs(p, q);
      return one.concat([{ pause: 2500 }, { role: "N", text: "Now listen again.", mark: "second" }, { pause: 1200 }], one.slice(2));
    },
    build(key) {
      const { p, q } = L.find(key), rate = sess().mode === "exam" ? 1 : L.rate;
      const chunks = TTS.chunkify(L.segsTwice(p, q)), starts = [];
      let acc = 0;
      chunks.forEach(c => { starts.push(acc); acc += TTS.dur(c, rate); });
      starts.push(acc);
      const second = Math.max(0, chunks.findIndex(c => c.mark === "second"));
      return { key, chunks, starts, total: acc, second, idx: 0, paused: false, rate };
    },
    estimate(p, q) {
      const rate = sess().mode === "exam" ? 1 : L.rate;
      return TTS.chunkify(L.segsTwice(p, q)).reduce((a, c) => a + TTS.dur(c, rate), 0);
    },
    play(key) {
      const s = sess(), exam = s.mode === "exam";
      if (L.pl && L.pl.key === key) {           // đang phát → tạm dừng; đang tạm dừng → tiếp tục
        if (L.pl.paused) L.run(L.pl.idx); else { TTS.stop(); L.pl.paused = true; render(); }
        return;
      }
      if (exam && (s.plays[key] || 0) >= 1) return;
      L.halt();
      s.plays[key] = (s.plays[key] || 0) + 1; saveSessions();
      L.pl = L.build(key);
      L.run(0);
    },
    run(from) {
      const pl = L.pl; if (!pl) return;
      pl.idx = Math.max(0, Math.min(from, pl.chunks.length - 1)); pl.paused = false;
      render();
      TTS.playChunks(pl.chunks, {
        start: pl.idx, rate: pl.rate,
        onChunk: i => { if (L.pl === pl) { const lap = (i >= pl.second) !== (pl.idx >= pl.second); pl.idx = i; pl.chunkAt = Date.now(); L.tick(); if (lap) render(); } },
        onEnd: () => { if (L.pl === pl) { L.pl = null; render(); } }
      });
    },
    seek(key, sec) {
      const s = sess(); if (s.mode === "exam") return;
      if (!L.pl || L.pl.key !== key) { L.halt(); s.plays[key] = (s.plays[key] || 0) + 1; saveSessions(); L.pl = L.build(key); }
      const pl = L.pl;
      let i = 0; while (i < pl.chunks.length - 1 && pl.starts[i + 1] <= sec) i++;
      if (pl.paused) { pl.idx = i; render(); } else L.run(i);
    },
    halt() { TTS.stop(); L.pl = null; },
    stopKey(key) { if (L.pl && L.pl.key === key) { L.halt(); render(); } },
    dragging: false,
    // Cập nhật thanh tiến độ mà không vẽ lại cả trang
    tick() {
      const pl = L.pl; if (!pl || !cur.root) return;
      let t = pl.starts[pl.idx];
      if (!pl.paused && pl.chunkAt) t = Math.min(pl.starts[pl.idx + 1], t + (Date.now() - pl.chunkAt) / 1000);
      const r = cur.root.querySelector(`[data-sk-seek="${pl.key}"]`), tm = cur.root.querySelector(`[data-sk-time="${pl.key}"]`);
      if (r && !L.dragging) r.value = Math.floor(t);
      if (tm && !L.dragging) tm.textContent = fmtTime(t) + " / " + fmtTime(pl.total);
    },
    card(p, q) {
      const s = sess(), v = s.answers[q.n], locked = L.checked(p), ok = L.isCorrect(p, q);
      let inner = "";
      if (p.type === "mc") {
        const head = p.script ? `<p class="qtext">${esc(q.q)}</p>` : `<p class="muted ctx">${esc(q.context)}</p><p class="qtext">${esc(q.q)}</p>${L.player(p, q)}`;
        inner = head + `<div class="opts stack">${q.opts.map((o, i) => {
          let cls = "opt" + (v !== undefined && Number(v) === i ? " selected" : "");
          if (locked) { if (i === q.ans) cls += " is-correct"; else if (Number(v) === i) cls += " is-wrong"; }
          return `<button class="${cls}" data-sk-ans="${q.n}" data-v="${i}" ${locked ? "disabled" : ""}><span class="k">${LETTERS[i]}</span><span>${esc(o)}</span></button>`;
        }).join("")}</div>`;
      } else if (p.type === "complete") {
        const [a, b] = q.text.split("___");
        inner = `<p class="qtext complete">${esc(a)}<input class="input inline ${locked ? (ok ? "correct" : "wrong") : ""}" data-sk-input="${q.n}" value="${esc(v || "")}" autocomplete="off" autocapitalize="off" spellcheck="false" ${locked ? "disabled" : ""}>${esc(b || "")}</p>`;
      } else if (p.type === "match") {
        inner = `<p class="qtext">Speaker ${q.n - (p.firstN || p.questions[0].n) + 1}</p><div class="opts letters">${Object.keys(p.options).map(k => {
          let cls = "opt" + (v === k ? " selected" : "");
          if (locked) { if (k === q.ans) cls += " is-correct"; else if (v === k) cls += " is-wrong"; }
          return `<button class="${cls}" data-sk-ans="${q.n}" data-v="${k}" ${locked ? "disabled" : ""}>${k}</button>`;
        }).join("")}</div>`;
      }
      let fb = "";
      if (locked) {
        const right = p.type === "mc" ? LETTERS[q.ans] + " – " + q.opts[q.ans] : p.type === "match" ? q.ans + " – " + p.options[q.ans] : q.ans.join(" / ");
        fb = `<div class="feedback ${ok ? "ok" : "bad"}"><strong>${ok ? "✓ Chính xác" : L.answered(q) ? "✗ Chưa đúng" : "— Chưa trả lời"}.</strong> Đáp án: <strong>${esc(right)}</strong>${q.ex ? `<span class="ex">${esc(q.ex)}</span>` : ""}</div>`;
        if (p.type === "mc" && !p.script) fb += L.transcript(q.script, "Lời thoại đoạn " + q.n);
      }
      return `<div class="qcard"><span class="qnum">Câu ${q.n}</span>${inner}${fb}</div>`;
    },
    transcript(lines, title) {
      return `<details class="sk-script"><summary>📜 ${esc(title)}</summary>${lines.map(([r, t]) => r === "" ? `<p class="sp">${esc(t)}</p>` : `<p><strong>${esc(roleName(r))}:</strong> ${esc(t)}</p>`).join("")}</details>`;
    },
    submit(auto) {
      const s = sess(), d = data();
      if (s.submitted) return;
      if (!auto) {
        const miss = d.parts.reduce((a, p) => a + p.questions.filter(q => !L.answered(q)).length, 0);
        if (!confirm(miss ? `Bạn còn ${miss} câu chưa làm. Nộp bài?` : "Nộp bài Listening và xem kết quả?")) return;
      }
      L.halt();
      s.submitted = true; s.finishedAt = Date.now(); saveSessions();
      d.parts.forEach(L.record);
      XP(20, "EL|" + cur.testId);
      const parts = d.parts.map(L.partScore);
      const pts = parts.reduce((a, x) => a + x.pts, 0);
      addHistory({ pts, max: 30, correct: pts, total: 30, parts });
      render();
      toast((auto ? "Hết giờ – đã nộp bài. " : "") + "Listening: " + pts + "/30");
      syncApp();
    }
  };
  function roleName(r) { return { N: "Narrator", M: "Man", F: "Woman", M2: "Man 2", F2: "Woman 2", I: "Interviewer" }[r] || r; }

  /* =================================================================== */
  /*  WRITING                                                            */
  /* =================================================================== */
  const W_CRITERIA = [
    ["content", "Content (Nội dung)", "5: mọi nội dung đều liên quan đến đề, người đọc được thông tin đầy đủ. • 3: có chỗ lạc đề hoặc thiếu nhỏ, người đọc nhìn chung vẫn nắm được. • 1: lạc đề nhiều hoặc thiếu ý chính. • 0: hoàn toàn không liên quan."],
    ["comm", "Communicative Achievement (Hiệu quả giao tiếp)", "5: đúng thể loại (essay, email, article…), giọng văn phù hợp, giữ được sự chú ý của người đọc, truyền đạt rõ cả ý đơn giản lẫn phức tạp. • 3: đúng thể loại ở mức cơ bản, ý đơn giản rõ ràng. • 1: giọng văn hoặc thể loại chưa phù hợp, ý chỉ truyền đạt được một phần."],
    ["org", "Organisation (Bố cục)", "5: bài mạch lạc, chia đoạn hợp lý, dùng đa dạng từ nối và cách liên kết. • 3: có bố cục, liên kết bằng các từ nối cơ bản (and, but, because, so…). • 1: ý rời rạc, ít liên kết."],
    ["lang", "Language (Ngôn ngữ)", "5: từ vựng đa dạng kể cả từ ít thông dụng, dùng cả cấu trúc đơn giản và phức tạp, lỗi có nhưng không gây hiểu sai. • 3: từ vựng thông dụng dùng phù hợp, cấu trúc đơn giản khá chính xác, lỗi không cản trở việc hiểu. • 1: từ vựng hạn chế, nhiều lỗi gây khó hiểu."]
  ];
  const W = {
    render() {
      const d = data(), s = sess(), exam = s.mode === "exam", dr = cur.drill;
      const actions = (exam && !s.submitted ? "" : `<button class="btn btn-primary" data-sk="w-analyze">🔍 Chấm sơ bộ</button>`) + `<button class="btn btn-ghost" data-sk="download">⬇️ Tải bài viết</button>` +
        (dr ? "" : `<button class="btn btn-success" data-sk="submit" ${s.submitted ? "disabled" : ""}>${s.submitted ? "Đã nộp bài" : "Nộp bài Writing"}</button>`);
      const choice = s.answers.choice;
      const p2 = d.part2.find(x => x.id === choice);
      const showHelp = !exam || s.submitted;
      const t1 = d.part1;
      const card1 = `<div class="sk-card">
        <h2 class="rp-title">Part 1 – Essay (bắt buộc) <span class="muted">• 140–190 từ</span></h2>
        <div class="task-box"><p>${esc(t1.context)}</p><p class="task-q">${esc(t1.question)}</p>
          <p><strong>Notes</strong> – Write about:</p><ol>${t1.notes.map(n => `<li>${esc(n)}</li>`).join("")}<li>…………… (your own idea)</li></ol>
          <p class="muted">Write your essay using all the notes and giving reasons for your point of view.</p></div>
        ${W.editor("p1")}${W.analysis("p1")}
        ${showHelp ? `<details class="sk-script"><summary>📗 Bài mẫu tham khảo (Part 1)</summary>${t1.model.split(/\n\n+/).map(x => `<p>${esc(x)}</p>`).join("")}<p class="muted">${words(t1.model)} từ</p></details>` : ""}
      </div>`;
      const card2 = `<div class="sk-card">
        <h2 class="rp-title">Part 2 – Chọn 1 trong ${d.part2.length} đề <span class="muted">• 140–190 từ</span></h2>
        <div class="w-choices">${d.part2.map((x, i) => `<button class="w-choice ${x.id === choice ? "active" : ""}" data-sk-choose="${x.id}" ${s.submitted ? "disabled" : ""}>
          <span class="w-type">${i + 2}. ${esc(x.type)}</span><span>${esc(x.prompt)}</span></button>`).join("")}</div>
        ${p2 ? `${W.editor("p2")}${W.analysis("p2")}${showHelp ? `<details class="sk-script"><summary>💡 Gợi ý dàn ý (${esc(p2.type)})</summary><ul>${p2.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul></details>` : ""}` : `<p class="muted">Bấm chọn một đề ở trên để bắt đầu viết.</p>`}
      </div>`;
      if (dr) {
        const nav = `<div class="part-nav"><button class="btn btn-ghost" data-drill-back>← Danh sách</button><button class="btn btn-primary" data-drill-next>${esc(dr.next)}</button></div>`;
        return toolbar(actions) + `<div class="sk-body">${dr.part === 1 ? card1 : card2}${nav}</div>`;
      }
      let html = card1 + card2;
      if (s.submitted) html += W.assess();
      return toolbar(actions) + `<div class="sk-body">${html}</div>`;
    },
    showAn: false,
    ctx(k) {
      const d = data(), s = sess();
      if (k === "p1") return { genre: "essay", question: d.part1.question, notes: d.part1.notes };
      const p2 = d.part2.find(x => x.id === s.answers.choice); if (!p2) return null;
      const g = ["essay", "article", "email", "letter", "report", "review"].find(x => x === p2.id || new RegExp("^" + x, "i").test(p2.type)) || "article";
      return { genre: g, prompt: p2.prompt };
    },
    grade(k) {
      const G = window.FCEGrader, c = W.ctx(k), txt = sess().answers[k];
      return G && c && txt && txt.trim() ? G.writing(txt, c) : null;
    },
    analysis(k) {
      const s = sess();
      if (!(W.showAn || s.submitted)) return "";
      const r = W.grade(k);
      if (!r) return "";
      const names = { content: "Content", comm: "Communicative Achievement", org: "Organisation", lang: "Language" };
      const st = r.stats;
      return `<div class="an-card">
        <div class="an-head"><strong>🔍 Chấm sơ bộ ${k === "p1" ? "Part 1" : "Part 2"}</strong><span class="an-total">Điểm gợi ý: <strong>${r.total}/20</strong></span></div>
        <div class="an-scores">${Object.entries(names).map(([c, n]) => `<span class="an-sc"><span>${n}</span><strong>${r.scores[c]}/5</strong></span>`).join("")}</div>
        <div class="chips an-stats"><span class="chip">${st.words} từ</span><span class="chip">${st.paragraphs} đoạn</span><span class="chip">${st.sentences} câu • TB ${st.avgSent} từ/câu</span><span class="chip">${st.linkers} từ nối</span><span class="chip">${st.structures} dạng cấu trúc</span><span class="chip">Đa dạng từ vựng ${st.guiraud}</span></div>
        <ul class="an-list">${r.items.map(x => `<li class="${x.ok ? "ok" : "warn"}">${x.ok ? "✅" : "⚠️"} ${esc(x.text)}</li>`).join("")}</ul>
        ${r.errors.length ? `<div class="an-errs"><strong>Lỗi cần sửa:</strong><ul>${r.errors.map(e => `<li><span class="bad">${esc(e.text)}</span>${e.n > 1 ? ` (${e.n} chỗ)` : ""} → ${esc(e.fix)}</li>`).join("")}</ul></div>` : ""}
        <p class="muted an-note">Điểm do web tự đo (độ dài, bố cục, từ nối, từ vựng, cấu trúc, một số lỗi phổ biến), chỉ để tham khảo – web không hiểu hết ý nghĩa bài viết. ${s.submitted ? "" : "Sửa bài xong bấm lại <strong>🔍 Chấm sơ bộ</strong> để cập nhật."}</p>
      </div>`;
    },
    useSuggest() {
      const s = sess();
      ["p1", "p2"].forEach(k => { const r = W.grade(k); W_CRITERIA.forEach(([c]) => { s.scores[k + "." + c] = r ? r.scores[c] : 0; }); });
      saveSessions(); render(); toast("Đã điền điểm gợi ý – bạn có thể chỉnh lại trước khi lưu.");
    },
    editor(k) {
      const s = sess(), v = s.answers[k] || "", n = words(v);
      return `<textarea class="w-text" data-sk-text="${k}" rows="12" placeholder="Viết bài của bạn ở đây…" ${s.submitted ? "readonly" : ""}>${esc(v)}</textarea>
        <div class="w-count ${n && (n < 140 || n > 190) ? "warn" : n ? "ok" : ""}" data-sk-count="${k}">${n} từ ${n && n < 140 ? "– chưa đủ 140 từ" : n > 190 ? "– vượt 190 từ" : ""}</div>`;
    },
    assess() {
      const s = sess(), sc = s.scores;
      const sel = (task, c) => `<select data-sk-score="${task}.${c}"><option value="">–</option>${[0, 1, 2, 3, 4, 5].map(x => `<option ${sc[task + "." + c] === x ? "selected" : ""}>${x}</option>`).join("")}</select>`;
      const tot = task => W_CRITERIA.reduce((a, [c]) => a + (Number(sc[task + "." + c]) || 0), 0);
      const all = ["p1", "p2"].every(t => W_CRITERIA.every(([c]) => typeof sc[t + "." + c] === "number"));
      const total = tot("p1") + tot("p2");
      return `<div class="sk-card sk-result"><h3>Tự chấm bài Writing</h3>
        <p class="muted">Đọc lại bài, so với bài mẫu/gợi ý và phần chấm sơ bộ, rồi cho điểm 0–5 mỗi tiêu chí (theo thang của Cambridge). Tốt nhất hãy nhờ giáo viên chấm: bấm <strong>Tải bài viết</strong> để gửi.</p>
        ${window.FCEGrader ? `<button class="btn btn-ghost" data-sk="use-suggest">✨ Dùng điểm gợi ý của web</button>` : ""}
        <table class="res-table"><thead><tr><th>Tiêu chí</th><th>Part 1</th><th>Part 2</th></tr></thead><tbody>
        ${W_CRITERIA.map(([c, name, help]) => `<tr><td><details><summary>${esc(name)}</summary><span class="muted">${esc(help)}</span></details></td><td>${sel("p1", c)}</td><td>${sel("p2", c)}</td></tr>`).join("")}
        <tr class="sec-row"><td>Tổng</td><td>${tot("p1")}/20</td><td>${tot("p2")}/20</td></tr></tbody></table>
        <div class="sk-total">Tổng: <strong>${total}/40</strong>${all ? scaleLine(total) : ""}</div>
        <p class="muted res-note">Mức đạt B2 (160): 24/40 • C1 (180): 34/40.</p>
        <button class="btn btn-primary" data-sk="save-score" ${all ? "" : "disabled"}>${s.saved ? "Cập nhật điểm vào lịch sử" : "Lưu điểm vào lịch sử"}</button></div>`;
    },
    submit() {
      const s = sess();
      if (s.submitted) return;
      const n1 = words(s.answers.p1), n2 = words(s.answers.p2);
      if (!s.answers.choice && !confirm("Bạn chưa chọn đề Part 2. Vẫn nộp bài?")) return;
      if ((n1 < 140 || n2 < 140) && !confirm(`Part 1: ${n1} từ, Part 2: ${n2} từ (yêu cầu 140–190). Vẫn nộp bài?`)) return;
      s.submitted = true; s.finishedAt = Date.now(); saveSessions();
      if (n1 + n2 >= 80) XP(15, "W|" + cur.testId + "|" + (cur.drill ? cur.drill.n : "all"));
      render();
      toast("Đã nộp bài. Hãy xem bài mẫu và tự chấm ở cuối trang.");
      syncApp();
    },
    save() {
      const s = sess(), sc = s.scores;
      const total = Object.values(sc).reduce((a, x) => a + (Number(x) || 0), 0);
      if (s.saved) app() && app().removeHistory(s.saved);
      const e = addHistory({ pts: total, max: 40, correct: null, total: null, parts: [
        { n: 1, label: "Part 1", pts: W_CRITERIA.reduce((a, [c]) => a + (sc["p1." + c] || 0), 0), max: 20 },
        { n: 2, label: "Part 2", pts: W_CRITERIA.reduce((a, [c]) => a + (sc["p2." + c] || 0), 0), max: 20 }] });
      s.saved = e.id; saveSessions(); render(); toast("Đã lưu điểm Writing: " + total + "/40");
    },
    download() {
      const s = sess(), d = data(), p2 = d.part2.find(x => x.id === s.answers.choice);
      const user = (window.FCE_USER && window.FCE_USER.name) || "";
      const t = (window.FCE_TESTS || []).find(x => x.id === cur.testId);
      const txt = `FCE Practice – Writing – ${t ? t.label : cur.testId}\nHọc viên: ${user}\nNgày: ${new Date().toLocaleString("vi-VN")}\n\n` +
        `PART 1 – ESSAY\n${d.part1.question}\n\n${s.answers.p1 || ""}\n(${words(s.answers.p1)} từ)\n\n` +
        `PART 2 – ${p2 ? p2.type.toUpperCase() + "\n" + p2.prompt : "(chưa chọn đề)"}\n\n${s.answers.p2 || ""}\n(${words(s.answers.p2)} từ)\n`;
      const url = URL.createObjectURL(new Blob([txt], { type: "text/plain;charset=utf-8" }));
      const a = document.createElement("a"); a.href = url; a.download = `writing-${cur.testId}-${user}.txt`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  };

  /* =================================================================== */
  /*  SPEAKING                                                           */
  /* =================================================================== */
  const S_CRITERIA = [
    ["gv", "Grammar & Vocabulary (Ngữ pháp & từ vựng)", 2, "5: dùng tốt cả cấu trúc đơn giản lẫn phức tạp, từ vựng đa dạng cho các chủ đề quen thuộc và ít quen thuộc. • 3: cấu trúc đơn giản khá chính xác, có thử cấu trúc phức tạp, từ vựng đủ cho chủ đề quen thuộc."],
    ["dm", "Discourse Management (Diễn đạt mạch lạc)", 2, "5: nói dài, ít ngập ngừng, ý liên quan và liên kết bằng nhiều cách. • 3: nói được các câu dài hơn một câu đơn dù đôi khi ngập ngừng, ý nhìn chung liên quan."],
    ["pr", "Pronunciation (Phát âm)", 2, "5: dễ hiểu, ngữ điệu phù hợp, nhấn trọng âm từ và câu đúng, âm rõ. • 3: nhìn chung dễ hiểu, ngữ điệu và trọng âm cơ bản đúng."],
    ["ic", "Interactive Communication (Tương tác)", 2, "5: chủ động bắt đầu và đáp lời, giữ cuộc trao đổi, đưa đến kết luận. • 3: đáp lời phù hợp, giữ được cuộc trao đổi khi có hỗ trợ."],
    ["ga", "Global Achievement (Đánh giá chung)", 4, "5: xử lý tốt các câu hỏi, trả lời đầy đủ và mạch lạc, ít ngập ngừng. • 3: xử lý được câu hỏi về chủ đề quen thuộc, câu trả lời có liên quan."]
  ];
  const PHRASES = {
    1: ["I'd say that… because…", "To be honest, I'm not really into…", "What I enjoy most is…", "For example, last weekend I…"],
    2: ["Both photos show… but in the first one…, whereas in the second…", "It looks as if… / They might be…", "One advantage of… could be…", "I think the people in this photo are probably enjoying…"],
    3: ["Shall we start with…? What do you think?", "That's a good point, but…", "I see what you mean, although…", "So, have we agreed that… is the most…?"],
    4: ["In my opinion…", "It depends on… For instance…", "On the one hand… on the other hand…", "I'm not sure, but I suppose…"]
  };
  const Speak = {
    steps: [], idx: -1, timer: null, endAt: 0, recorder: null, stream: null, recs: {}, micOn: false, running: false,
    build(d) {
      const st = [];
      st.push({ part: 1, say: "Good morning. In this first part of the test, I'd like to ask you some questions about yourself.", wait: 0 });
      d.part1.forEach(q => st.push({ part: 1, say: q, wait: 20, label: q }));
      // Part 2 thi theo cặp: A nói 1 phút về bộ ảnh 1 → B trả lời câu hỏi về ảnh của A;
      // rồi đổi sang bộ ảnh 2: B nói 1 phút → A trả lời câu hỏi về ảnh của B.
      const ask = (who, q) => "Candidate " + who + ", " + (/^I\b/.test(q) ? q : q.charAt(0).toLowerCase() + q.slice(1));
      d.part2.slice(0, 2).forEach((t, i) => {
        const speaker = i === 0 ? "A" : "B", partner = i === 0 ? "B" : "A";
        const lead = i === 0
          ? "In this part of the test, I'm going to give each of you two photographs. I'd like you to talk about your photographs on your own for about a minute, and also to answer a question about your partner's photographs. Candidate A, it's your turn first. Here are your photographs. "
          : "Thank you. Now, Candidate B, here are your photographs. ";
        st.push({ part: 2, turn: speaker, kind: "long", set: i + 1, say: lead + t.task, wait: 60, label: "Thí sinh " + speaker + " – nói về bộ ảnh " + (i + 1), photos: t.photos, question: t.question });
        st.push({ part: 2, turn: partner, kind: "short", set: i + 1, say: "Thank you. " + ask(partner, t.followup), wait: 30, label: "Thí sinh " + partner + " – " + t.followup, photos: t.photos, question: t.followup });
      });
      st.push({ part: 3, say: "Now, I'd like you to talk about something together for about two minutes. Here are some ideas and a question for you to discuss. First, you have some time to look at the task.", wait: 15, label: "Đọc đề (15 giây)", mind: true, noRec: true });
      st.push({ part: 3, say: "Now, talk to each other about this question. " + d.part3.question, wait: 120, label: d.part3.question, mind: true });
      st.push({ part: 3, say: "Thank you. Now you have about a minute to decide " + d.part3.decide, wait: 60, label: "Decide " + d.part3.decide, mind: true });
      d.part4.forEach(q => st.push({ part: 4, say: q, wait: 40, label: q }));
      st.push({ part: 4, say: "Thank you. That is the end of the test.", wait: 0 });
      return st;
    },
    stop() {
      clearInterval(Speak.timer); Speak.timer = null; Speak.running = false; Speak.idx = -1;
      TTS.stop(); Speak.stopRec();
    },
    async mic(on) {
      if (!on) { Speak.micOn = false; if (Speak.stream) { Speak.stream.getTracks().forEach(t => t.stop()); Speak.stream = null; } render(); return; }
      if (!navigator.mediaDevices || !window.MediaRecorder) { toast("Trình duyệt không hỗ trợ ghi âm."); return; }
      try {
        Speak.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        Speak.micOn = true; render();
      } catch (e) { toast("Không dùng được micro (chưa cho phép hoặc không có micro)."); }
    },
    startRec(i) {
      if (!Speak.micOn || !Speak.stream) return;
      try {
        const chunks = [], r = new MediaRecorder(Speak.stream);
        r.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
        r.onstop = () => { if (chunks.length) { if (Speak.recs[i]) URL.revokeObjectURL(Speak.recs[i]); Speak.recs[i] = URL.createObjectURL(new Blob(chunks, { type: r.mimeType })); render(); } };
        r.start(); Speak.recorder = r;
      } catch (e) { /* bỏ qua */ }
    },
    stopRec() { if (Speak.recorder && Speak.recorder.state !== "inactive") Speak.recorder.stop(); Speak.recorder = null; Speak.stopTrans(); },
    /* Chuyển lời nói thành chữ (Web Speech API) để chấm sơ bộ. Chrome/Edge gửi âm thanh lên máy chủ nhận dạng giọng nói
       của Google/Microsoft; Safari xử lý trên máy. Bản chữ được lưu trong bài làm. */
    SR: window.SpeechRecognition || window.webkitSpeechRecognition || null,
    trOn: true,
    tr: null,          // { i, rec, parts: [], confs: [], startAt, active }
    startTrans(i) {
      if (!Speak.SR || !Speak.trOn || !Speak.micOn) return;
      const st = Speak.steps[i]; if (!st) return;
      const t = { i, parts: [], confs: [], startAt: Date.now(), active: true, rec: null };
      const begin = () => {
        if (!t.active) return;
        let rec;
        try { rec = new Speak.SR(); } catch (e) { return; }
        rec.lang = "en-GB"; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
        rec.onresult = ev => {
          let interim = "";
          for (let k = ev.resultIndex; k < ev.results.length; k++) {
            const r = ev.results[k];
            if (r.isFinal) { t.parts.push(r[0].transcript.trim()); if (r[0].confidence > 0) t.confs.push(r[0].confidence); }
            else interim += r[0].transcript;
          }
          t.interim = interim;
          const el = document.getElementById("spLive"); if (el) el.textContent = (t.parts.join(" ") + " " + interim).trim() || "…";
        };
        rec.onerror = ev => { if (ev.error === "not-allowed" || ev.error === "service-not-allowed") { t.active = false; Speak.trOn = false; toast("Trình duyệt không cho dùng nhận dạng giọng nói – vẫn ghi âm bình thường nhưng không chấm sơ bộ được."); } };
        rec.onend = () => { if (t.active) setTimeout(begin, 150); };   // Chrome tự dừng khi im lặng → bật lại
        try { rec.start(); t.rec = rec; } catch (e) { /* bỏ qua */ }
      };
      Speak.tr = t; begin();
    },
    stopTrans() {
      const t = Speak.tr; if (!t) return;
      t.active = false; Speak.tr = null;
      try { if (t.rec) t.rec.stop(); } catch (e) { /* bỏ qua */ }
      const st = Speak.steps[t.i]; if (!st) return;
      const text = (t.parts.join(" ") + " " + (t.interim || "")).replace(/\s+/g, " ").trim();
      const s = sess(); s.answers.tr = s.answers.tr || {};
      s.answers.tr[t.i] = { part: st.part, kind: st.kind || null, turn: st.turn || null, label: st.label || "", text,
        sec: Math.round((Date.now() - t.startAt) / 1000), conf: t.confs.length ? t.confs.reduce((a, b) => a + b, 0) / t.confs.length : null };
      saveSessions();
    },
    run(from, onlyPart) {
      Speak.stop();
      const d = data();
      Speak.steps = Speak.build(d);
      // Làm lại phần nào thì xoá bản chữ cũ của phần đó
      const s = sess(); s.answers.tr = s.answers.tr || {};
      Object.keys(s.answers.tr).forEach(k => { if (!onlyPart || s.answers.tr[k].part === onlyPart) delete s.answers.tr[k]; });
      saveSessions();
      Speak.running = true; Speak.onlyPart = onlyPart || null;
      Speak.go(from);
    },
    go(i) {
      clearInterval(Speak.timer); Speak.stopRec();
      const st = Speak.steps;
      if (i >= st.length || (Speak.onlyPart && st[i] && st[i].part !== Speak.onlyPart)) { Speak.finish(); return; }
      Speak.idx = i; Speak.phase = "say"; render();
      TTS.play([{ role: "E", text: st[i].say }], {   // E = giám khảo
        onEnd: () => {
          if (Speak.idx !== i || !Speak.running) return;
          if (!st[i].wait) { Speak.go(i + 1); return; }
          Speak.phase = "answer"; Speak.endAt = Date.now() + st[i].wait * 1000;
          if (!st[i].noRec) { Speak.startRec(i); Speak.startTrans(i); }
          render();
          Speak.timer = setInterval(() => {
            const left = (Speak.endAt - Date.now()) / 1000;
            const bar = document.getElementById("spBar"), txt = document.getElementById("spLeft");
            if (bar) bar.style.width = Math.max(0, 100 - left / st[i].wait * 100) + "%";
            if (txt) txt.textContent = fmtTime(left);
            if (left <= 0) Speak.go(i + 1);
          }, 250);
        }
      });
    },
    finish() {
      const s = sess();
      Speak.stop();
      if (!Speak.onlyPart || s.mode === "exam") { s.submitted = true; s.finishedAt = Date.now(); }
      s.answers.done = true; saveSessions();
      XP(15, "S|" + cur.testId + "|" + (Speak.onlyPart || "all"));
      render();
      toast("Đã xong. Nghe lại bản ghi và tự chấm ở cuối trang.");
    },
    render() {
      const d = data(), s = sess(), exam = s.mode === "exam", dr = cur.drill;
      const st = Speak.running ? Speak.steps[Speak.idx] : null;
      const actions = s.submitted || dr ? "" : `<button class="btn btn-success" data-sk="sp-done">Kết thúc & tự chấm</button>`;
      let stage = "";
      if (st) {
        const turn = st.turn ? `<div class="sp-turn ${st.turn === "A" ? "a" : "b"}">👤 <strong>Thí sinh ${st.turn}</strong> – ${st.kind === "long" ? "so sánh hai bức ảnh và trả lời câu hỏi phía trên ảnh (khoảng 1 phút)" : "trả lời câu hỏi về ảnh của bạn thi (khoảng 30 giây)"}<span class="muted"> • Bộ ảnh ${st.set}/2</span></div>` : "";
        const extra = st.photos ? `${turn}<div class="sp-q">${esc(st.question)}</div>${Speak.photos(st.photos)}`
          : st.mind ? Speak.mindmap(d.part3) : "";
        stage = `<div class="sk-card sp-stage">
          <div class="sp-head"><span class="badge spk">PART ${st.part}</span><span class="muted">Bước ${Speak.idx + 1}/${Speak.steps.length}</span>
            <span class="sp-rec">${Speak.phase === "answer" && Speak.micOn && !st.noRec ? "🔴 Đang ghi âm" : ""}</span></div>
          <div class="sp-say">${Speak.phase === "say" ? "🗣️ Giám khảo đang nói…" : "🎙️ Đến lượt bạn"}</div>
          <p class="sp-text">${esc(st.say)}</p>${extra}
          ${Speak.phase === "answer" ? `<div class="sp-timer"><div class="sp-bar"><div id="spBar"></div></div><span id="spLeft">${fmtTime((Speak.endAt - Date.now()) / 1000)}</span></div>` : ""}
          ${Speak.phase === "answer" && Speak.tr ? `<div class="sp-live"><span class="muted">📝 Máy nghe được:</span> <span id="spLive">${esc((Speak.tr.parts.join(" ") + " " + (Speak.tr.interim || "")).trim() || "…")}</span></div>` : ""}
          <div class="ed-row"><button class="btn btn-primary" data-sk="sp-next">Tiếp ⏭</button><button class="btn btn-ghost" data-sk="sp-stop">Dừng</button></div>
        </div>`;
      }
      const partsList = (dr ? [dr.part] : [1, 2, 3, 4]).map(n => {
        const info = { 1: ["Phỏng vấn", "~2 phút", "Giám khảo hỏi về bản thân bạn: sở thích, học tập, kế hoạch… Trả lời 2–3 câu, có lý do hoặc ví dụ."],
          2: ["Thi theo cặp: mỗi người nói về 2 bức ảnh", "~4 phút", "Thí sinh A so sánh 2 ảnh trong 1 phút, thí sinh B trả lời ngắn (~30 giây) một câu hỏi về ảnh của A. Sau đó đổi sang 2 ảnh khác: B nói 1 phút, A trả lời câu hỏi. Luyện một mình: tự đóng cả hai vai, hoặc rủ một người bạn."],
          3: ["Thảo luận cùng bạn thi", "~4 phút", "Bàn về 5 gợi ý trong 2 phút rồi thống nhất lựa chọn trong 1 phút. Luyện một mình: tự nói cả hai phía, hoặc rủ một người bạn."],
          4: ["Thảo luận mở rộng", "~4 phút", "Trả lời các câu hỏi rộng hơn liên quan đến chủ đề Part 3, nêu ý kiến và lý do."] }[n];
        return `<div class="sp-part"><div><strong>Part ${n}: ${info[0]}</strong> <span class="muted">${info[1]}</span><p class="muted">${info[2]}</p>
          <details><summary>Mẫu câu hữu ích</summary><ul>${PHRASES[n].map(x => `<li>${esc(x)}</li>`).join("")}</ul></details></div>
          ${exam || Speak.running || dr ? "" : `<button class="btn btn-ghost" data-sk-sp-part="${n}">▶ Luyện Part ${n}</button>`}</div>`;
      }).join("");
      const recList = Object.keys(Speak.recs).length ? `<div class="sk-card"><h3>Bản ghi của bạn</h3><p class="muted">Chỉ lưu tạm trong trang này, tải lại trang sẽ mất.</p>${Object.entries(Speak.recs).map(([i, url]) => {
        const stp = Speak.steps[i] || {}; return `<div class="sp-recrow"><span><span class="badge spk">P${stp.part || ""}</span> ${esc(stp.label || "")}</span><audio controls src="${url}"></audio></div>`; }).join("")}</div>` : "";
      const intro = `<div class="sk-card">
        <h2 class="rp-title">${dr ? `Speaking – Part ${dr.part}` : "Speaking – 4 phần (~14 phút)"}</h2>
        <p class="muted">Giám khảo (giọng AI) đọc câu hỏi, sau đó đồng hồ đếm thời gian để bạn <strong>nói to</strong> câu trả lời. Bật ghi âm để nghe lại và tự đánh giá. ${exam ? "<strong>Thi thử:</strong> 4 phần chạy liên tục, không quay lại được." : ""}</p>
        ${voiceLine("E")}
        <p class="muted sp-trnote">${Speak.SR
          ? (Speak.micOn && Speak.trOn ? "📝 Web sẽ chuyển lời bạn nói thành chữ để <strong>chấm sơ bộ</strong> (Chrome/Edge gửi âm thanh tới dịch vụ nhận dạng giọng nói của Google/Microsoft để chuyển thành chữ; Safari xử lý trên máy)." : "📝 Bấm <strong>Bật ghi âm</strong> để web nghe và <strong>chấm sơ bộ</strong> phần nói của bạn.")
          : "📝 Trình duyệt này không hỗ trợ chuyển giọng nói thành chữ nên không chấm sơ bộ được – hãy dùng Chrome, Edge hoặc Safari."}</p>
        <div class="ed-row">
          <button class="btn ${Speak.micOn ? "btn-ghost" : "btn-primary"}" data-sk="sp-mic">${Speak.micOn ? "🎙️ Tắt ghi âm" : "🎙️ Bật ghi âm"}</button>
          ${Speak.SR ? `<button class="btn btn-ghost" data-sk="sp-tr" title="Chuyển lời nói thành chữ để web chấm sơ bộ">📝 Chấm sơ bộ: ${Speak.trOn ? "Bật" : "Tắt"}</button>` : ""}
          ${Speak.running ? "" : dr ? `<button class="btn btn-success" data-sk-sp-part="${dr.part}">▶ ${s.answers.done ? "Luyện lại" : "Bắt đầu"} Part ${dr.part}</button>`
            : `<button class="btn btn-success" data-sk="sp-all" ${s.submitted ? "disabled" : ""}>▶ ${exam ? "Bắt đầu thi Speaking" : "Chạy cả 4 phần"}</button>`}
        </div></div>`;
      if (dr) {
        const nav = Speak.running ? "" : `<div class="part-nav"><button class="btn btn-ghost" data-drill-back>← Danh sách</button><button class="btn btn-primary" data-drill-next>${esc(dr.next)}</button></div>`;
        return toolbar(actions) + `<div class="sk-body">${stage}${intro}${Speak.running ? "" : `<div class="sk-card">${partsList}</div>`}${recList}${s.answers.done ? Speak.analysis() : ""}${nav}</div>`;
      }
      return toolbar(actions) + `<div class="sk-body">${stage}${intro}${Speak.running ? "" : `<div class="sk-card">${partsList}</div>`}${recList}${s.answers.done || s.submitted ? Speak.assess() : ""}</div>`;
    },
    // Ảnh phóng lớn, không kèm chữ miêu tả. Dữ liệu có thể dùng ảnh thật: photos: [{ img: "img/ten-anh.jpg", icon, text }]
    photos(list) {
      // Ảnh thật (Unsplash) kèm emoji dự phòng: ảnh lỗi/mất mạng → gỡ <img>, emoji hiện lại (xem onImgError)
      return `<div class="sp-photos">${list.map((ph, k) => `<figure class="sp-photo${ph.img ? " has-img" : ""}" role="img" aria-label="Photo ${k + 1}${ph.text ? ": " + esc(ph.text) : ""}">
        <span class="em">${esc(ph.icon || "🖼️")}</span>${ph.img ? `<img src="${esc(ph.img)}" alt="" referrerpolicy="no-referrer">` : ""}
        <span class="sp-ph-tag">Photo ${k + 1}</span></figure>`).join("")}</div>`;
    },
    mindmap(p3) {
      return `<div class="mindmap"><div class="mm-center">${esc(p3.question)}</div>${p3.prompts.map(x => `<div class="mm-item">${esc(x)}</div>`).join("")}</div>`;
    },
    assess() {
      const s = sess(), sc = s.scores;
      const opts = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];
      const all = S_CRITERIA.every(([c]) => typeof sc[c] === "number");
      const total = S_CRITERIA.reduce((a, [c, , w]) => a + (Number(sc[c]) || 0) * w, 0);
      const an = Speak.analysis();
      return an + `<div class="sk-card sk-result"><h3>Tự chấm bài Speaking</h3>
        <p class="muted">Nghe lại bản ghi, cho điểm 0–5 (được cho nửa điểm). 4 tiêu chí đầu nhân 2, đánh giá chung nhân 4 – giống cách giám khảo Cambridge tính, tổng tối đa 60.</p>
        ${Speak.grade() ? `<button class="btn btn-ghost" data-sk="use-suggest">✨ Dùng điểm gợi ý của web</button>` : ""}
        <table class="res-table"><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Hệ số</th></tr></thead><tbody>
        ${S_CRITERIA.map(([c, name, w, help]) => `<tr><td><details><summary>${esc(name)}</summary><span class="muted">${esc(help)}</span></details></td>
          <td><select data-sk-score="${c}"><option value="">–</option>${opts.map(x => `<option value="${x}" ${sc[c] === x ? "selected" : ""}>${x}</option>`).join("")}</select></td><td>×${w}</td></tr>`).join("")}
        </tbody></table>
        <div class="sk-total">Tổng: <strong>${total}/60</strong>${all ? scaleLine(total) : ""}</div>
        <p class="muted res-note">Mức đạt B2 (160): 36/60 • C1 (180): 54/60.</p>
        <button class="btn btn-primary" data-sk="save-score" ${all ? "" : "disabled"}>${s.saved ? "Cập nhật điểm vào lịch sử" : "Lưu điểm vào lịch sử"}</button></div>`;
    },
    grade() {
      const s = sess(), trs = s.answers.tr ? Object.keys(s.answers.tr).sort((a, b) => a - b).map(k => s.answers.tr[k]) : [];
      return window.FCEGrader && trs.length ? window.FCEGrader.speaking(trs) : null;
    },
    analysis() {
      const s = sess(), r = Speak.grade();
      if (!r) return `<div class="sk-card an-card"><strong>🔍 Chấm sơ bộ</strong><p class="muted">Chưa có bản chữ lời nói để chấm. ${Speak.SR ? "Hãy bấm <strong>🎙️ Bật ghi âm</strong> (và để <strong>📝 Chấm sơ bộ: Bật</strong>) rồi luyện lại – web sẽ nghe và chấm sơ bộ." : "Trình duyệt này không hỗ trợ nhận dạng giọng nói – hãy dùng Chrome, Edge hoặc Safari."}</p></div>`;
      const names = { gv: "Grammar & Vocabulary", dm: "Discourse Management", pr: "Pronunciation", ic: "Interactive Communication", ga: "Global Achievement" };
      const st = r.stats, trs = Object.keys(s.answers.tr).sort((a, b) => a - b).map(k => s.answers.tr[k]);
      return `<div class="sk-card an-card">
        <div class="an-head"><strong>🔍 Chấm sơ bộ Speaking</strong><span class="an-total">Điểm gợi ý: <strong>${r.total}/60</strong></span></div>
        <div class="an-scores">${Object.entries(names).map(([c, n]) => `<span class="an-sc"><span>${n}</span><strong>${r.scores[c]}/5</strong></span>`).join("")}</div>
        <div class="chips an-stats"><span class="chip">${st.words} từ</span><span class="chip">${st.answered}/${st.turns} lượt có nói</span>${st.wpm ? `<span class="chip">${st.wpm} từ/phút</span>` : ""}<span class="chip">${st.linkers} từ nối</span><span class="chip">${st.structures} dạng cấu trúc</span><span class="chip">Đa dạng từ vựng ${st.guiraud}</span>${st.conf != null ? `<span class="chip">Độ rõ ${st.conf}%</span>` : ""}</div>
        <ul class="an-list">${r.items.map(x => `<li class="${x.ok ? "ok" : "warn"}">${x.ok ? "✅" : "⚠️"} ${esc(x.text)}</li>`).join("")}</ul>
        ${r.errors.length ? `<div class="an-errs"><strong>Lỗi cần sửa:</strong><ul>${r.errors.map(e => `<li><span class="bad">${esc(e.text)}</span> → ${esc(e.fix)}</li>`).join("")}</ul></div>` : ""}
        <details class="sk-script"><summary>📜 Lời bạn nói (máy nghe được)</summary>${trs.map(t => `<p><span class="badge spk">P${t.part}</span> <span class="muted">${esc(t.label)}</span><br>${t.text ? esc(t.text) : "<em class=\"muted\">(không nghe được)</em>"}</p>`).join("")}</details>
        <p class="muted an-note">Điểm do web tự đo từ bản chữ máy nghe được (độ dài, tốc độ, từ nối, từ vựng, cấu trúc, câu tương tác…). Máy có thể nghe sai, và không đánh giá được ngữ điệu – hãy nghe lại bản ghi để chỉnh điểm.</p>
      </div>`;
    },
    useSuggest() {
      const s = sess(), r = Speak.grade(); if (!r) return;
      S_CRITERIA.forEach(([c]) => { s.scores[c] = r.scores[c]; });
      saveSessions(); render(); toast("Đã điền điểm gợi ý – bạn có thể chỉnh lại trước khi lưu.");
    },
    save() {
      const s = sess(), sc = s.scores;
      const total = S_CRITERIA.reduce((a, [c, , w]) => a + (Number(sc[c]) || 0) * w, 0);
      if (s.saved) app() && app().removeHistory(s.saved);
      const e = addHistory({ pts: total, max: 60, correct: null, total: null, parts: [] });
      s.saved = e.id; s.submitted = true; saveSessions(); render(); toast("Đã lưu điểm Speaking: " + total + "/60");
    }
  };

  /* ---------- Render & sự kiện ---------- */
  const MOD = { listening: L, writing: W, speaking: Speak };
  function render() {
    if (!cur.root) return;
    const d = data();
    if (!d) { cur.root.innerHTML = `<div class="sk-body"><div class="empty">Đề này chưa có phần ${PAPERS[cur.paper].name}. Hiện đã có đủ 5 kỹ năng: ${available().map(id => ((window.FCE_TESTS || []).find(t => t.id === id) || {}).label || id).join(", ") || "chưa có đề nào"}.</div></div>`; return; }
    const focus = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.skText;
    const pos = focus ? document.activeElement.selectionStart : 0;
    const body = cur.root.querySelector(".sk-body"), y = body ? body.scrollTop : 0;
    cur.root.innerHTML = MOD[cur.paper].render();
    const nb = cur.root.querySelector(".sk-body"); if (nb) nb.scrollTop = y;
    if (focus) { const t = cur.root.querySelector(`[data-sk-text="${focus}"]`); if (t) { t.focus(); t.setSelectionRange(pos, pos); } }
  }
  function onClick(e) {
    const b = e.target.closest("[data-sk],[data-sk-mode],[data-sk-part],[data-sk-nav],[data-sk-play],[data-sk-stop],[data-sk-vtest],[data-sk-vtoggle],[data-sk-ans],[data-sk-choose],[data-sk-sp-part]");
    if (!b || b.disabled) return;
    const s = sess();
    if (b.dataset.skMode) return setMode(b.dataset.skMode);
    if (b.dataset.skPart) { s.part = +b.dataset.skPart; saveSessions(); L.halt(); render(); cur.root.querySelector(".sk-body").scrollTop = 0; return; }
    if (b.dataset.skNav) { s.part += +b.dataset.skNav; saveSessions(); L.halt(); render(); cur.root.querySelector(".sk-body").scrollTop = 0; return; }
    if (b.dataset.skPlay) return L.play(b.dataset.skPlay);
    if (b.dataset.skStop) return L.stopKey(b.dataset.skStop);
    if (b.dataset.skVtest) { L.halt(); if (Speak.running) Speak.stop(); render(); return testVoice(b.dataset.skVtest); }
    if (b.dataset.skAns) {
      if (s.submitted) return;
      const n = b.dataset.skAns, v = b.dataset.v, p = data().parts.find(x => x.questions.some(q => String(q.n) === n));
      if (L.checked(p)) return;
      s.answers[n] = p.type === "mc" ? Number(v) : (s.answers[n] === v ? undefined : v);
      saveSessions(); render(); return;
    }
    if (b.dataset.skChoose) { if (s.submitted) return; s.answers.choice = b.dataset.skChoose; saveSessions(); render(); return; }
    if (b.dataset.skSpPart) return Speak.run(Speak.build(data()).findIndex(x => x.part === +b.dataset.skSpPart), +b.dataset.skSpPart);
    switch (b.dataset.sk) {
      case "reset": return reset();
      case "check": {
        const p = data().parts[s.part] || data().parts[0];
        const miss = p.questions.filter(q => !L.answered(q)).length;
        if (miss && !confirm(`Còn ${miss} câu chưa trả lời. Vẫn kiểm tra?`)) return;
        s.checked[p.n] = true; saveSessions(); L.halt(); L.record(p); render();
        const c = L.partScore(p); toast(`${c.correct}/${c.total} câu đúng`);
        if (cur.drill && app()) app().refreshNav && app().refreshNav();
        return;
      }
      case "submit": return MOD[cur.paper].submit();
      case "download": return W.download();
      case "w-analyze": {
        W.showAn = true; render();
        const a = cur.root.querySelector(".an-card");
        if (a) a.scrollIntoView({ behavior: "smooth", block: "center" }); else toast("Hãy viết bài (và chọn đề Part 2) rồi bấm Chấm sơ bộ.");
        return;
      }
      case "use-suggest": return MOD[cur.paper].useSuggest();
      case "save-score": return MOD[cur.paper].save();
      case "sp-mic": return Speak.mic(!Speak.micOn);
      case "sp-tr": Speak.trOn = !Speak.trOn; render(); return;
      case "sp-all": return Speak.run(0, null);
      case "sp-next": return Speak.go(Speak.idx + 1);
      case "sp-stop": Speak.stop(); render(); return;
      case "sp-done": XP(15, "S|" + cur.testId + "|" + (Speak.onlyPart || "all")); Speak.stop(); s.answers.done = true; s.submitted = true; s.finishedAt = Date.now(); saveSessions(); render(); syncApp(); return;
    }
  }
  function onInput(e) {
    const s = sess();
    const sk = e.target.closest("[data-sk-seek]");
    if (sk) { L.dragging = true; const tm = cur.root.querySelector(`[data-sk-time="${sk.dataset.skSeek}"]`); if (tm) tm.textContent = fmtTime(+sk.value) + " / " + fmtTime(+sk.max); return; }
    const inp = e.target.closest("[data-sk-input]");
    if (inp) { s.answers[inp.dataset.skInput] = inp.value; saveSessions(); return; }
    const ta = e.target.closest("[data-sk-text]");
    if (ta) {
      s.answers[ta.dataset.skText] = ta.value; saveSessions();
      const n = words(ta.value), c = cur.root.querySelector(`[data-sk-count="${ta.dataset.skText}"]`);
      if (c) { c.textContent = n + " từ" + (n && n < 140 ? " – chưa đủ 140 từ" : n > 190 ? " – vượt 190 từ" : ""); c.className = "w-count " + (n && (n < 140 || n > 190) ? "warn" : n ? "ok" : ""); }
    }
  }
  function onChange(e) {
    const s = sess();
    const sel = e.target.closest("[data-sk-score]");
    if (sel) { if (sel.value === "") delete s.scores[sel.dataset.skScore]; else s.scores[sel.dataset.skScore] = Number(sel.value); saveSessions(); render(); return; }
    const vs = e.target.closest("[data-sk-voice]");
    if (vs) { TTS.voices.setPref(vs.dataset.skVoice, vs.value); L.halt(); render(); testVoice(vs.dataset.skVoice); return; }
    const sk = e.target.closest("[data-sk-seek]");
    if (sk) { L.dragging = false; L.seek(sk.dataset.skSeek, +sk.value); return; }
    const r = e.target.closest("[data-sk-rate]");
    if (r) { L.rate = Number(r.value); if (L.pl) { const i = L.pl.idx, paused = L.pl.paused, key = L.pl.key; L.halt(); L.pl = L.build(key); L.pl.paused = paused; if (paused) { L.pl.idx = i; render(); } else L.run(i); } else render(); }
  }
  setInterval(() => L.tick(), 300); // thanh tiến độ Listening
  TTS.voices.onChange(() => {
    if (cur.root && !cur.root.hidden && (cur.paper === "listening" || cur.paper === "speaking") && !L.pl && !Speak.running) render();
    if (voiceMount && document.body.contains(voiceMount)) voiceMount.innerHTML = voicePanel();
  });
  // Đồng hồ thi thử
  setInterval(() => {
    if (!cur.root || cur.root.hidden || !cur.paper || !data()) return;
    const s = sess();
    if (s.mode !== "exam" || !s.endsAt || s.submitted) return;
    const left = (s.endsAt - Date.now()) / 1000, t = document.getElementById("skTimer");
    if (t) { t.querySelector("span").textContent = fmtTime(left); t.classList.toggle("warn", left <= 300); }
    if (left <= 0) {
      if (cur.paper === "listening") L.submit(true);
      else if (cur.paper === "writing") { s.submitted = true; s.finishedAt = Date.now(); saveSessions(); render(); toast("Hết giờ – bài Writing đã được nộp."); }
    }
  }, 1000);

  const available = () => Object.keys(DATA).filter(id => DATA[id].listening && DATA[id].writing && DATA[id].speaking);

  window.FCESkills = {
    PAPERS,
    has: (testId, paper) => !!(DATA[testId] && DATA[testId][paper]),
    available,
    /* Gắn vào khung #skillPane của trang Practice */
    render(root, testId, paper, drill) {
      if (cur.root !== root) {
        root.addEventListener("click", onClick);
        root.addEventListener("input", onInput);
        root.addEventListener("change", onChange);
        // sự kiện error của <img> không nổi bọt → bắt ở pha capture
        root.addEventListener("error", e => {
          const img = e.target;
          if (img.tagName !== "IMG" || !img.parentElement || !img.parentElement.classList.contains("sp-photo")) return;
          img.parentElement.classList.remove("has-img");
          img.remove();
        }, true);
      }
      const key = drill ? drill.key : "";
      if (cur.testId !== testId || cur.paper !== paper || (cur.drill ? cur.drill.key : "") !== key) { L.halt(); if (Speak.running) Speak.stop(); }
      cur.root = root; cur.testId = testId; cur.paper = paper; cur.drill = drill || null;
      render();
    },
    leave() { L.halt(); if (Speak.running) Speak.stop(); },
    resetDrill(key) { delete sessions[key]; saveSessions(); },
    // Trạng thái một bài luyện tập theo Part (cho danh sách ở mục LUYỆN TẬP)
    drillStatus(testId, paper, n) {
      const s = sessions["drill:" + paper + ":" + testId + ":" + n], d = (DATA[testId] || {})[paper];
      if (!s || !d) return { cls: "todo", sub: "Chưa làm" };
      if (paper === "listening") {
        const p = d.parts.find(x => x.n === n); if (!p) return { cls: "todo", sub: "" };
        const ok = q => {
          const v = s.answers[q.n];
          if (v === undefined || v === null || String(v).trim() === "") return false;
          if (p.type === "mc") return Number(v) === q.ans;
          if (p.type === "match") return v === q.ans;
          const a = norm(v).replace(/^(a|an|the) /, "");
          return q.ans.some(x => norm(x).replace(/^(a|an|the) /, "") === a);
        };
        if (s.checked[n]) { const c = p.questions.filter(ok).length, pct = c / p.questions.length; return { cls: pct >= 0.8 ? "ok" : pct >= 0.5 ? "mid" : "bad", sub: `${c}/${p.questions.length} đúng` }; }
        const a = p.questions.filter(q => s.answers[q.n] !== undefined && String(s.answers[q.n]).trim() !== "").length;
        return a ? { cls: "doing", sub: `Đang làm ${a}/${p.questions.length}` } : { cls: "todo", sub: "Chưa làm" };
      }
      if (paper === "writing") {
        const w = words(s.answers[n === 1 ? "p1" : "p2"]);
        return w >= 140 ? { cls: "done", sub: `Đã viết ${w} từ` } : w ? { cls: "doing", sub: `Đang viết ${w} từ` } : { cls: "todo", sub: "Chưa làm" };
      }
      return s.answers.done ? { cls: "done", sub: "Đã luyện" } : { cls: "todo", sub: "Chưa làm" };
    },
    mountVoices,
    recorded: TTS.recorded,   // (vai, câu) → đường dẫn file thu sẵn hoặc null
    voice: role => TTS.voices.current(role || "N"),
    setVoice: (role, name) => TTS.voices.setPref(role, name),
    startExam(testId, paper) {
      const k = testId + ":" + paper, old = sessions[k];
      if (old && old.mode === "exam" && !old.submitted && (old.endsAt ? old.endsAt > Date.now() : true) && Object.keys(old.answers).length) {
        if (!confirm("Bài thi thử đang làm dở sẽ bị xoá. Bắt đầu lại?")) return false;
      }
      sessions[k] = newSess(paper, "exam"); saveSessions(); return true;
    },
    status(testId, paper) {
      const s = sessions[testId + ":" + paper];
      if (!s) return null;
      return { mode: s.mode, submitted: s.submitted, running: s.mode === "exam" && !s.submitted && (!s.endsAt || s.endsAt > Date.now()), left: s.endsAt ? (s.endsAt - Date.now()) / 1000 : null };
    }
  };
})();
