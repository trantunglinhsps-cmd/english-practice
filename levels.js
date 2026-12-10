/* FCE Practice – Cấp độ & danh hiệu.
   Mỗi hoạt động luyện tập cộng XP (điểm chăm chỉ). XP chỉ tăng, không bao giờ bị trừ.
   - Mỗi câu chỉ được tính XP một lần mỗi ngày (khoá "key"), để làm lại liên tục cũng không "cày" được.
   - Học nhiều ngày liền (chuỗi ngày ≥ 2) được thưởng thêm 10% XP.
   Các module khác gọi: window.FCELevel.add(xp, key) và window.FCELevel.badge(id). */
(function () {
  "use strict";

  const NS = window.FCE_NS || "fce:";
  const store = {
    get(k, d) { try { const v = localStorage.getItem(NS + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(NS + k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } }
  };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // [XP cần đạt, biểu tượng, danh hiệu, lời khen khi lên cấp]
  const LEVELS = [
    [0, "🐣", "Tân binh mới nở", "Chào mừng Thầy Cô đến lớp!"],
    [50, "🐌", "Ốc sên chăm chỉ", "Chậm mà chắc, đi là tới!"],
    [150, "🌱", "Mầm non ngữ pháp", "Thì nào ra thì nấy rồi nhé."],
    [300, "🐝", "Ong thợ từ vựng", "Ngày nào cũng hút mật từ mới."],
    [500, "🎧", "Đôi tai thính như mèo", "Nghe đâu chép đấy!"],
    [800, "✍️", "Cây bút không biết mỏi", "Viết hoài không thấy mệt."],
    [1200, "🦉", "Cú đêm ôn thi", "Đèn sáng, sách mở, quyết tâm cao."],
    [1700, "🥋", "Đai đen Use of English", "Từ khoá nào cũng chặt được."],
    [2300, "🚀", "Tên lửa B2", "Sắp chạm tới vạch đích rồi!"],
    [3000, "👑", "Huyền thoại FCE", "Tăng lương chỉ còn là thủ tục 😄"]
  ];
  const BADGES = {
    streak7: ["🔥", "Lửa không tắt", "Học 7 ngày liên tiếp"],
    early: ["🐓", "Gà gáy sớm", "Luyện tập trước 7 giờ sáng"],
    review: ["🔁", "Không bỏ cuộc", "Ôn lại cho hết các câu sai"],
    perfect: ["🎯", "Bách phát bách trúng", "Làm đúng 100% một bài"]
  };
  const RULES = [
    ["Mỗi câu làm đúng (Reading, Use of English, Listening, tổng ôn kiến thức, từ vựng, dictation, viết câu)", "+1 XP"],
    ["Tả tranh đạt yêu cầu", "+2 XP"],
    ["Hoàn thành một bài / một Part", "+5 XP"],
    ["Viết một bài Writing hoặc làm xong Speaking", "+15 XP"],
    ["Nộp cả một đề (Reading & UoE hoặc Listening)", "+20 XP"],
    ["Học liên tục từ 2 ngày trở lên", "thưởng thêm 10%"]
  ];

  const pad = n => String(n).padStart(2, "0");
  const dayStr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => dayStr(new Date());
  const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayStr(d); };

  let S = Object.assign({ xp: 0, streak: 0, best: 0, last: "", days: 0, badges: {}, seen: { day: "", keys: {} } }, store.get("level", {}));
  const save = () => store.set("level", S);

  function levelOf(xp) { let i = 0; while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++; return i; }
  function info() {
    const xp = Math.floor(S.xp), i = levelOf(xp), L = LEVELS[i], N = LEVELS[i + 1];
    const pct = N ? Math.round((xp - L[0]) / (N[0] - L[0]) * 100) : 100;
    return { xp, level: i + 1, icon: L[1], title: L[2], next: N ? N[0] : null, nextTitle: N ? N[2] : null, pct, streak: S.streak };
  }

  function touchDay() {
    const t = today();
    if (S.last === t) return;
    S.streak = S.last === yesterday() ? S.streak + 1 : 1;
    S.best = Math.max(S.best || 0, S.streak); S.last = t; S.days = (S.days || 0) + 1;
    if (S.streak >= 7) badge("streak7", true);
  }

  /* Cộng XP. key (tuỳ chọn): mỗi key chỉ được tính một lần mỗi ngày. Trả về số XP thực cộng. */
  function add(n, key) {
    if (!n || n < 0) return 0;
    preloadClap();
    const t = today();
    if (S.seen.day !== t) S.seen = { day: t, keys: {} };
    if (key) { if (S.seen.keys[key]) return 0; S.seen.keys[key] = 1; }
    touchDay();
    if (new Date().getHours() < 7) badge("early", true);
    const before = levelOf(Math.floor(S.xp));
    const gain = S.streak >= 2 ? n * 1.1 : n;
    S.xp = Math.round((S.xp + gain) * 10) / 10;
    save();
    const after = levelOf(Math.floor(S.xp));
    if (after > before) celebrate(after);
    refresh();
    return gain;
  }
  function badge(id, quiet) {
    if (!BADGES[id] || S.badges[id]) return;
    S.badges[id] = Date.now(); save();
    const B = BADGES[id];
    pop(`<div class="lv-pop-ic">${B[0]}</div><div><strong>Huy hiệu mới: ${esc(B[1])}</strong><div>${esc(B[2])}</div></div>`);
    if (!quiet) refresh();
  }

  /* ---------- Giao diện ---------- */
  let popEl = null, popT = null;
  function pop(html, big) {
    if (!popEl) {
      popEl = document.createElement("div"); popEl.className = "lv-pop"; popEl.setAttribute("role", "status");
      popEl.addEventListener("click", () => { popEl.hidden = true; });
      document.body.appendChild(popEl);
    }
    popEl.innerHTML = html; popEl.classList.toggle("big", !!big); popEl.hidden = false;
    clearTimeout(popT); popT = setTimeout(() => { popEl.hidden = true; }, big ? 6000 : 4000);
  }
  /* ---------- Hiệu ứng lên cấp toàn màn hình: pháo giấy + tiếng vỗ tay ----------
     Âm thanh tạo bằng Web Audio ngay trên trình duyệt (không cần tải file). Tắt/bật bằng nút trên màn chúc mừng. */
  const soundOn = () => store.get("lvSound", true) !== false;
  let actx = null;
  function audio() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    if (!actx) actx = new AC();
    if (actx.state === "suspended") actx.resume();
    return actx;
  }
  function fanfare(ctx, t0) { // "ta-da": đô – mi – son – đô
    [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + k * 0.12, long = k === 3;
      o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (long ? 0.9 : 0.25));
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + (long ? 1 : 0.3));
    });
  }
  /* Tiếng vỗ tay của một nhóm ~22 người:
     - Mỗi người vỗ đều đặn theo nhịp riêng (3,5–6 lần/giây, hơi lệch), âm sắc riêng (to/nhỏ, trầm/thanh), vị trí trái/phải riêng.
     - Mỗi tiếng vỗ là một xung ngắn, bật rất nhanh rồi tắt trong ~10 ms (giống hai lòng bàn tay chạm nhau), có lẫn chút "thịt" ở dải trầm.
     - Thêm tiếng ồn nền của đám đông và tiếng vang của căn phòng; mọi người bắt đầu và dừng ở thời điểm hơi khác nhau. */
  let clapBufs = null;
  function makeClaps(ctx) {
    const sr = ctx.sampleRate, out = [];
    for (let v = 0; v < 8; v++) {
      const len = Math.floor(sr * 0.05), buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
      const tau = sr * (0.006 + Math.random() * 0.008), body = sr * 0.018, f0 = 180 + Math.random() * 160;
      let lp = 0;
      for (let k = 0; k < len; k++) {
        const atk = Math.min(1, k / (sr * 0.0007));
        const n = Math.random() * 2 - 1; lp += (n - lp) * 0.55; // hơi lọc bớt tiếng xì
        d[k] = atk * (0.8 * lp * Math.exp(-k / tau) + 0.25 * Math.sin(2 * Math.PI * f0 * k / sr) * Math.exp(-k / body));
      }
      out.push(buf);
    }
    return out;
  }
  function roomIR(ctx, sec) { // tiếng vang phòng: tiếng ồn tắt dần, hai kênh khác nhau
    const sr = ctx.sampleRate, len = Math.floor(sr * sec), ir = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / len, 3.5); }
    return ir;
  }
  function applause(ctx, t0, dur) {
    if (!clapBufs) clapBufs = makeClaps(ctx);
    const master = ctx.createGain(); master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
    master.connect(comp).connect(ctx.destination);
    const dry = ctx.createGain(); dry.gain.value = 0.8; dry.connect(master);
    let wet = null;
    if (ctx.createConvolver) { const cv = ctx.createConvolver(); cv.buffer = roomIR(ctx, 1.3); wet = ctx.createGain(); wet.gain.value = 0.35; cv.connect(wet).connect(master); wet = cv; }
    const pan = p => { if (!ctx.createStereoPanner) return null; const n = ctx.createStereoPanner(); n.pan.value = p; return n; };

    // Đám đông: mỗi người một nhịp, bắt đầu/dừng lệch nhau
    const people = 22;
    for (let p = 0; p < people; p++) {
      const rate = 3.5 + Math.random() * 2.5, start = t0 + Math.random() * 0.45, stop = t0 + dur - Math.random() * 1.1;
      const buf = clapBufs[p % clapBufs.length];
      const f = ctx.createBiquadFilter(); f.type = "peaking"; f.frequency.value = 900 + Math.random() * 1800; f.Q.value = 1.2; f.gain.value = 6 + Math.random() * 6;
      const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 120;
      const g = ctx.createGain(); g.gain.value = 0.12 + Math.random() * 0.16;
      const pn = pan(Math.random() * 1.6 - 0.8);
      let node = hp; hp.connect(f).connect(g);
      if (pn) { g.connect(pn); node = pn; } else node = g;
      node.connect(dry); if (wet) node.connect(wet);
      for (let t = start; t < stop; t += (1 / rate) * (0.88 + Math.random() * 0.24)) {
        const x = (t - t0) / dur, env = Math.min(1, x / 0.15) * Math.min(1, (1 - x) / 0.3 + 0.15); // to dần rồi nhỏ dần
        const s = ctx.createBufferSource(), sg = ctx.createGain();
        s.buffer = buf; s.playbackRate.value = 0.85 + Math.random() * 0.35;
        sg.gain.value = env * (0.7 + Math.random() * 0.3);
        s.connect(sg).connect(hp); s.start(t);
      }
    }
    // Tiếng ồn nền rất nhỏ (lấp chỗ trống giữa các tiếng vỗ)
    const nlen = Math.floor(ctx.sampleRate * dur), nb = ctx.createBuffer(1, nlen, ctx.sampleRate), nd = nb.getChannelData(0);
    for (let k = 0; k < nlen; k++) nd[k] = Math.random() * 2 - 1;
    const ns = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain();
    ns.buffer = nb; nf.type = "bandpass"; nf.frequency.value = 1500; nf.Q.value = 0.6;
    ng.gain.setValueAtTime(0.0001, t0); ng.gain.linearRampToValueAtTime(0.035, t0 + 0.5); ng.gain.setValueAtTime(0.035, t0 + dur - 1.2); ng.gain.linearRampToValueAtTime(0.0001, t0 + dur);
    ns.connect(nf).connect(ng).connect(dry); if (wet) ng.connect(wet); ns.start(t0); ns.stop(t0 + dur);
  }
  /* Bản ghi vỗ tay thật: sounds/applause.mp3 – "Applause from 40 People #6", Joseph Sardin, BigSoundBank (CC0).
     Chỉ tải khi người dùng bắt đầu luyện tập (lần cộng XP đầu tiên), không tải lúc mở web.
     Dùng đoạn 1,5 s → 9 s của bản ghi (tiếng vỗ to dần rồi thưa dần). Không tải được thì dùng tiếng vỗ tay tổng hợp ở trên. */
  const CLAP = { url: "sounds/applause.mp3", from: 1.5, len: 7.5, gain: 1.6 };
  let clapRaw = null, clapBuf = null;
  function preloadClap() {
    if (clapRaw || !window.fetch) return;
    clapRaw = fetch(CLAP.url).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).catch(() => null);
  }
  function decodeClap(ctx) {
    if (clapBuf || !clapRaw) return Promise.resolve(clapBuf);
    return clapRaw.then(ab => ab && new Promise(res => {
      const p = ctx.decodeAudioData(ab.slice(0), b => res(b), () => res(null)); // Safari cũ chỉ hỗ trợ kiểu callback
      if (p && p.then) p.then(res, () => res(null));
    })).then(b => (clapBuf = b || null));
  }
  function playClap(ctx, t) {
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = clapBuf;
    g.gain.setValueAtTime(CLAP.gain, t); g.gain.setValueAtTime(CLAP.gain, t + CLAP.len - 1.4); g.gain.linearRampToValueAtTime(0.0001, t + CLAP.len);
    src.connect(g).connect(ctx.destination); src.start(t, CLAP.from, CLAP.len);
  }
  function cheer(noClap) { // noClap: chỉ có kèn chúc mừng, không vỗ tay
    if (!soundOn()) return;
    try {
      const ctx = audio(); if (!ctx) return;
      const t = ctx.currentTime + 0.05; fanfare(ctx, t);
      if (noClap) return;
      if (clapBuf) return playClap(ctx, t + 0.35);
      preloadClap();
      let done = false;
      const fallback = setTimeout(() => { if (!done) { done = true; applause(ctx, Math.max(ctx.currentTime, t + 0.35), 4); } }, 1200);
      decodeClap(ctx).then(b => { if (done) return; done = true; clearTimeout(fallback); if (b) playClap(ctx, Math.max(ctx.currentTime + 0.02, t + 0.35)); else applause(ctx, Math.max(ctx.currentTime, t + 0.35), 4); });
    } catch (e) { /* bỏ qua */ }
  }
  function confetti(canvas) {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
    const c = canvas.getContext("2d"), dpr = window.devicePixelRatio || 1;
    const size = () => { canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener("resize", size);
    const COLORS = ["#f87171", "#fbbf24", "#34d399", "#60a5fa", "#a78bfa", "#f472b6", "#fb923c", "#2dd4bf"];
    const bits = [];
    const burst = (x, n) => { for (let k = 0; k < n; k++) bits.push({ x, y: innerHeight + 10, vx: (Math.random() - 0.5) * 9 + (x < innerWidth / 2 ? 3 : -3), vy: -(11 + Math.random() * 9), r: 4 + Math.random() * 5, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, col: COLORS[k % COLORS.length], round: Math.random() < 0.3 }); };
    burst(innerWidth * 0.15, 90); burst(innerWidth * 0.85, 90);
    const later = setTimeout(() => { burst(innerWidth * 0.5, 120); }, 700);
    let raf, start = performance.now();
    const tick = now => {
      c.clearRect(0, 0, innerWidth, innerHeight);
      bits.forEach(b => {
        b.vy += 0.28; b.vx *= 0.99; b.vy = Math.min(b.vy, 5 + b.r * 0.3); b.x += b.vx + Math.sin((now + b.r * 99) / 300) * 0.6; b.y += b.vy; b.a += b.va;
        c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.fillStyle = b.col;
        if (b.round) { c.beginPath(); c.arc(0, 0, b.r * 0.6, 0, 7); c.fill(); } else c.fillRect(-b.r / 2, -b.r / 4, b.r, b.r / 2);
        c.restore();
      });
      if (now - start < 7000) raf = requestAnimationFrame(tick); else c.clearRect(0, 0, innerWidth, innerHeight);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); clearTimeout(later); removeEventListener("resize", size); };
  }
  function celebrate(i, welcome) {
    const who = (window.FCE_USER && window.FCE_USER.name) || "Thầy Cô";
    const L = LEVELS[i], N = LEVELS[i + 1];
    document.querySelectorAll(".lv-celebrate").forEach(x => x.remove());
    if (popEl) popEl.hidden = true;
    const ov = document.createElement("div");
    ov.className = "lv-celebrate"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", welcome ? "Cấp độ đầu tiên" : "Lên cấp " + (i + 1));
    ov.innerHTML = `<canvas class="lv-confetti" aria-hidden="true"></canvas>
      <div class="lv-cel-card">
        <div class="lv-cel-rays" aria-hidden="true"></div>
        <div class="lv-cel-k">${welcome ? `🎉 Chào mừng ${esc(who)}! Cấp độ đầu tiên của bạn 🎉` : `🎉 Chúc mừng ${esc(who)} đã lên cấp ${i + 1}! 🎉`}</div>
        <div class="lv-cel-ic">${L[1]}</div>
        <div class="lv-cel-t">${esc(L[2])}</div>
        <p class="lv-cel-m">${esc(L[3])}</p>
        <p class="lv-cel-n">${N ? `Cấp tiếp theo: ${N[1]} <strong>${esc(N[2])}</strong> (${N[0].toLocaleString("vi-VN")} XP)` : `${esc(who)} đã đạt danh hiệu cao nhất – thật đáng nể!`}</p>
        <div class="lv-cel-actions"><button class="btn btn-primary" data-lv="close">Tuyệt vời! 💪</button>
          <button class="btn btn-ghost lv-cel-sound" data-lv="sound">${soundOn() ? "🔊 Âm thanh: bật" : "🔇 Âm thanh: tắt"}</button></div>
      </div>`;
    document.body.appendChild(ov);
    const stop = confetti(ov.querySelector("canvas"));
    const close = () => { stop(); ov.classList.add("out"); setTimeout(() => ov.remove(), 250); document.removeEventListener("keydown", onKey, true); };
    const onKey = e => { if (e.key === "Escape" || e.key === "Enter") { e.preventDefault(); e.stopImmediatePropagation(); close(); } };
    setTimeout(() => document.addEventListener("keydown", onKey, true), 600); // tránh phím Enter vừa bấm đóng ngay
    ov.addEventListener("click", e => {
      const b = e.target.closest("[data-lv]");
      if (!b) { if (e.target === ov) close(); return; }
      if (b.dataset.lv === "close") close();
      else { store.set("lvSound", !soundOn()); b.textContent = soundOn() ? "🔊 Âm thanh: bật" : "🔇 Âm thanh: tắt"; if (soundOn()) cheer(welcome); else if (actx) actx.suspend(); }
    });
    ov.querySelector('[data-lv="close"]').focus({ preventScroll: true });
    cheer(welcome); // màn hình chào lần đầu: không có tiếng vỗ tay
  }

  // Huy hiệu cấp độ trên thanh trên cùng (cạnh tên tài khoản)
  function chip() {
    let c = document.getElementById("lvChip");
    if (!c) {
      const menu = document.querySelector(".topbar .user-menu"); if (!menu) return;
      c = document.createElement("button"); c.id = "lvChip"; c.className = "lv-chip"; c.dataset.go = "level";
      menu.parentNode.insertBefore(c, menu);
    }
    const f = info();
    c.title = `Cấp ${f.level}: ${f.title} • ${f.xp} XP`;
    c.innerHTML = `<span class="lv-ic">${f.icon}</span><span class="lv-txt"><span class="lv-name">${esc(f.title)}</span><span class="lv-bar"><span data-css="width:${f.pct}%"></span></span></span><span class="lv-num">${f.level}</span>`;
  }
  function refresh() {
    chip();
    const v = document.getElementById("levelView");
    if (v && !v.hidden) render(v);
    const hc = document.querySelector("#homeView:not([hidden]) .lv-card"); if (hc) hc.outerHTML = homeCard();
  }

  // Thẻ cấp độ ở trang Tổng quan
  function homeCard() {
    const f = info();
    return `<div class="lv-card" data-go="level" role="button" tabindex="0">
      <div class="lv-big">${f.icon}</div>
      <div class="lv-body"><div class="muted sm">Cấp ${f.level} • ${f.xp} XP${f.streak > 1 ? ` • 🔥 ${f.streak} ngày liên tiếp` : ""}</div>
        <div class="lv-title">${esc(f.title)}</div>
        <div class="progress"><span data-css="width:${f.pct}%"></span></div>
        <div class="muted sm">${f.next ? `Còn ${f.next - f.xp} XP nữa để thành <strong>${esc(f.nextTitle)}</strong>` : "Đã đạt cấp cao nhất – xin chúc mừng!"}</div></div>
    </div>`;
  }

  // Trang "Cấp độ & danh hiệu"
  function render(root) {
    root = root || document.getElementById("levelView"); if (!root) return;
    const f = info();
    root.innerHTML = `<div class="page">
      <div class="page-head"><div><h1>🏅 Cấp độ & danh hiệu</h1><p class="muted">Điểm chăm chỉ (XP) tăng khi Thầy Cô luyện tập. XP chỉ tăng, không bao giờ bị trừ – mỗi câu được tính một lần mỗi ngày.</p></div></div>
      ${homeCard().replace(' data-go="level" role="button" tabindex="0"', "")}
      <div class="stats lv-stats">
        <div class="stat"><div class="v">${f.xp}</div><div class="l">Tổng XP</div></div>
        <div class="stat"><div class="v">${S.streak || 0}</div><div class="l">Chuỗi ngày hiện tại</div></div>
        <div class="stat"><div class="v">${S.best || 0}</div><div class="l">Chuỗi dài nhất</div></div>
        <div class="stat"><div class="v">${S.days || 0}</div><div class="l">Số ngày đã học</div></div>
      </div>
      <h2 class="w-h2">Danh hiệu</h2>
      <div class="lv-list">${LEVELS.map((L, i) => {
        const done = f.level > i + 1, cur = f.level === i + 1;
        return `<div class="lv-row ${done ? "done" : cur ? "cur" : "locked"}"><span class="lv-ic">${L[1]}</span>
          <span class="lv-row-t"><strong>Cấp ${i + 1}: ${esc(L[2])}</strong><span class="muted sm">${L[0].toLocaleString("vi-VN")} XP • ${esc(L[3])}</span></span>
          <span class="lv-state">${done ? "✓" : cur ? "Đang ở đây" : "🔒"}</span></div>`;
      }).join("")}</div>
      <h2 class="w-h2">Huy hiệu</h2>
      <div class="lv-badges">${Object.entries(BADGES).map(([id, B]) => `<div class="lv-badge ${S.badges[id] ? "got" : ""}"><span class="lv-ic">${B[0]}</span><strong>${esc(B[1])}</strong><span class="muted sm">${esc(B[2])}</span>${S.badges[id] ? `<span class="sm lv-got">Đạt ngày ${new Date(S.badges[id]).toLocaleDateString("vi-VN")}</span>` : ""}</div>`).join("")}</div>
      <h2 class="w-h2">Cách nhận XP</h2>
      <div class="panel"><table class="lv-rules">${RULES.map(([a, b]) => `<tr><td>${esc(a)}</td><td><strong>${esc(b)}</strong></td></tr>`).join("")}</table></div>
    </div>`;
  }

  // Lần đầu vào ứng dụng: chào mừng bằng màn hình cấp độ "Tân binh mới nở"
  function welcomeOnce() {
    if (S.welcomed) return;
    S.welcomed = 1; save();
    if (S.xp > 0) return; // tài khoản cũ đã có XP thì không hiện
    setTimeout(() => celebrate(0, true), 700);
  }
  window.FCELevel = { add, badge, info, render, homeCard, refresh, celebrate, LEVELS, BADGES };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { chip(); welcomeOnce(); }); else { chip(); welcomeOnce(); }
})();
