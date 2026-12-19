/* FCE Practice – trò chơi "Bắn cá mập" trong phần Từ vựng.
   Cá mập mang từ tiếng Anh bơi từ phải sang trái. Gõ đúng các chữ cái của từ để bắn; trúng thì hiện nghĩa tiếng Việt.
   Cá chạm vạch an toàn thì mất 1 tim; hết 3 tim là thua, bắn hết cá là thắng.
   Dùng: FCEShark.start(box, words, { speak, onWord, onEnd, isActive }) • FCEShark.mount(box) • FCEShark.stop(). */
(function () {
  "use strict";

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lettersOf = s => String(s).toLowerCase().replace(/[^a-z]/g, "");
  const LINE = 64;          // vạch an toàn, tính từ mép trái (px)
  const LANES = 5;
  const SHARK = '<svg viewBox="0 0 80 44" width="74" height="41" aria-hidden="true"><path d="M30 13 40 1 46 13Z" fill="#7f9db8"/><path d="M66 22 80 7 76 22 80 37Z" fill="#7f9db8"/><path d="M4 24C12 12 34 10 52 14 60 16 66 20 68 22 66 25 60 29 52 31 34 35 12 33 4 24Z" fill="#b4cbe0"/><path d="M6 25C16 31 36 33 52 30 44 35 20 36 6 25Z" fill="#f1f6fa"/><path d="M32 29 40 40 43 29Z" fill="#7f9db8"/><circle cx="15" cy="20" r="2.3" fill="#0f172a"/><path d="M25 18q-2 4 0 8M29 18q-2 4 0 8M33 18q-2 4 0 8" stroke="#6b879f" stroke-width="1.4" fill="none"/><path d="M6 26q5 2.5 11 .5" stroke="#4b6175" stroke-width="1.3" fill="none"/></svg>';
  const MAX_WORDS = 20;     // mỗi lượt chơi tối đa 20 từ
  let G = null;

  function el(tag, cls, html) { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }

  function build() {
    const stage = el("div", "sg");
    stage.innerHTML = `
      <div class="sg-hud">
        <span class="sg-hearts" aria-label="Số tim còn lại"></span>
        <span class="sg-stat"><strong class="sg-wpm">0</strong> từ/phút</span>
        <span class="sg-stat"><strong class="sg-left">0</strong> cá còn lại</span>
        <span class="sg-score">⭐ <strong>0</strong></span>
        <button type="button" class="sg-btn sg-sound" title="Bật/tắt đọc từ khi bắn trúng"></button>
        <button type="button" class="sg-btn sg-pause" title="Tạm dừng (Esc)">⏸</button>
      </div>
      <div class="sg-bar"><span></span></div>
      <div class="sg-sea">
        <div class="sg-rays"></div>
        <div class="sg-line"><span>VẠCH AN TOÀN</span></div>
        <div class="sg-boat" aria-hidden="true"><svg viewBox="0 0 62 42" width="58" height="40"><rect x="22" y="5" width="13" height="10" rx="3" fill="#f59e0b"/><rect x="27" y="0" width="3" height="7" fill="#64748b"/><ellipse cx="29" cy="26" rx="24" ry="12" fill="#fbbf24"/><circle cx="21" cy="26" r="4" fill="#bae6fd" stroke="#92400e" stroke-width="1.5"/><circle cx="33" cy="26" r="4" fill="#bae6fd" stroke="#92400e" stroke-width="1.5"/><rect x="51" y="22" width="9" height="8" rx="2" fill="#64748b"/><path d="M2 20 9 26 2 32Z" fill="#f59e0b"/></svg></div>
        <input class="sg-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Gõ từ trên con cá mập">
        <div class="sg-overlay"></div>
      </div>
      <p class="muted sg-tip">Gõ chữ cái đầu để ngắm con cá có từ đó (con gần vạch nhất), gõ tiếp cho đủ từ để bắn. Không cần gõ dấu cách hay gạch nối. Esc để tạm dừng.</p>`;
    return stage;
  }

  function start(box, words, opts) {
    stop();
    const list = shuffle(words.filter(w => lettersOf(w.w).length >= 2)).slice(0, MAX_WORDS);
    const stage = build();
    G = {
      opts, stage, queue: list.slice(), total: list.length, sharks: [], hearts: 3, score: 0,
      caught: [], missed: [], good: 0, bad: 0, active: 0, target: null, lastSpawn: -99, clock: 0,
      raf: 0, last: 0, state: "ready", sound: opts.sound !== false, lanes: new Array(LANES).fill(-99)
    };
    const q = s => stage.querySelector(s);
    G.sea = q(".sg-sea"); G.input = q(".sg-input"); G.overlay = q(".sg-overlay"); G.boat = q(".sg-boat");
    q(".sg-pause").addEventListener("click", () => pause(true));
    q(".sg-sound").addEventListener("click", () => { G.sound = !G.sound; if (opts.onSound) opts.onSound(G.sound); hud(); focus(); });
    G.sea.addEventListener("pointerdown", e => { if (G.state === "play" && !e.target.closest("button")) { e.preventDefault(); focus(); } });
    G.input.addEventListener("input", onInput);
    G.input.addEventListener("keydown", e => {
      if (e.key === "Escape") { e.preventDefault(); pause(true); }
      else if (e.key === "Backspace" && G.target) { e.preventDefault(); release(); }
    });
    G.overlay.addEventListener("click", e => { if (e.target.closest("[data-sg=go]")) resume(); });
    overlay(`<div class="sg-card"><div class="sg-big">${SHARK}</div><h3>Bắn cá mập</h3>
      <p>${list.length} con cá mập mang từ trong chủ đề này đang bơi tới. Gõ đúng từ để bắn trúng và xem nghĩa.<br>Có 3 tim; cá chạm vạch an toàn sẽ mất 1 tim.</p>
      <button type="button" class="btn btn-primary" data-sg="go">Bắt đầu</button></div>`);
    mount(box);
    hud();
  }

  function mount(box) {
    if (!G || !box) return;
    if (G.stage.parentNode !== box) box.appendChild(G.stage);
    if (G.state === "play") loop();
  }

  function stop() {
    if (!G) return;
    cancelAnimationFrame(G.raf);
    G.state = "over";
    if (G.stage.parentNode) G.stage.parentNode.removeChild(G.stage);
    G = null;
  }

  function focus() { if (G && G.state === "play") try { G.input.focus({ preventScroll: true }); } catch (e) { G.input.focus(); } }

  function overlay(html) { G.overlay.innerHTML = html || ""; G.overlay.hidden = !html; }

  function resume() {
    if (!G || G.state === "over") return;
    G.state = "play"; overlay(""); G.last = 0;
    focus(); loop();
  }

  function pause(show) {
    if (!G || G.state !== "play") return;
    G.state = "pause"; cancelAnimationFrame(G.raf);
    if (show) overlay(`<div class="sg-card"><h3>Tạm dừng</h3><p>Cá mập đang chờ bạn.</p><button type="button" class="btn btn-primary" data-sg="go">Chơi tiếp</button></div>`);
    G.input.blur();
  }

  function hud() {
    const s = G.stage, mins = G.active / 60000;
    s.querySelector(".sg-hearts").textContent = "❤️".repeat(G.hearts) + "🤍".repeat(3 - G.hearts);
    s.querySelector(".sg-wpm").textContent = mins > 0.05 ? Math.round(G.good / 5 / mins) : 0;
    s.querySelector(".sg-left").textContent = G.queue.length + G.sharks.filter(x => !x.dead).length;
    s.querySelector(".sg-score strong").textContent = G.score;
    s.querySelector(".sg-sound").textContent = G.sound ? "🔊" : "🔇";
    s.querySelector(".sg-bar span").style.width = Math.round((G.caught.length + G.missed.length) / Math.max(1, G.total) * 100) + "%";
  }

  /* ---------- Cá mập ---------- */
  function spawn() {
    const w = G.queue.shift(); if (!w) return;
    const H = G.sea.clientHeight, W = G.sea.clientWidth;
    // chọn làn trống lâu nhất để các con cá không chồng lên nhau
    let lane = 0; G.lanes.forEach((t, i) => { if (t < G.lanes[lane]) lane = i; });
    G.lanes[lane] = G.clock;
    const n = el("div", "sg-shark");
    n.innerHTML = `<span class="sg-fish">${SHARK}</span><span class="sg-word"></span>`;
    G.sea.insertBefore(n, G.overlay);
    const letters = lettersOf(w.w), done = G.caught.length;
    // thời gian bơi tới vạch: từ dài thì chậm hơn; càng bắn được nhiều càng nhanh
    const secs = (8.5 + letters.length * 0.55) * Math.max(0.55, 1 - done * 0.025);
    const sh = { w, letters, typed: 0, n, x: W + 10, y: 16 + lane * ((H - 90) / (LANES - 1)), speed: (W - LINE + 10) / secs, dead: false };
    G.sharks.push(sh);
    word(sh); place(sh);
  }
  function word(sh) {
    let k = 0;
    sh.n.querySelector(".sg-word").innerHTML = sh.w.w.split("").map(ch => {
      if (!/[a-z]/i.test(ch)) return `<i class="${k <= sh.typed && k > 0 ? "on" : ""}">${ch === " " ? "&nbsp;" : esc(ch)}</i>`;
      const on = k < sh.typed; k++;
      return `<b class="${on ? "on" : ""}">${esc(ch)}</b>`;
    }).join("");
    sh.n.classList.toggle("aim", G.target === sh);
  }
  function place(sh) { sh.n.style.transform = `translate(${Math.round(sh.x)}px, ${Math.round(sh.y)}px)`; }

  function release() { const t = G.target; G.target = null; if (t) { t.typed = 0; word(t); } }

  function onInput() {
    const v = G.input.value; G.input.value = "";
    if (G.state !== "play") return;
    for (const ch of v.toLowerCase()) {
      if (!/[a-z]/.test(ch)) continue;
      if (!G.target) {
        const c = G.sharks.filter(s => !s.dead && s.letters[0] === ch).sort((a, b) => a.x - b.x)[0];
        if (!c) { miss(null); continue; }
        G.target = c;
      }
      const t = G.target;
      if (t.letters[t.typed] === ch) {
        t.typed++; G.good++; word(t);
        if (t.typed >= t.letters.length) hit(t);
      } else miss(t);
    }
    hud();
  }
  function miss(t) {
    G.bad++;
    const n = t ? t.n : G.boat;
    n.classList.remove("shake"); void n.offsetWidth; n.classList.add("shake");
  }

  function hit(sh) {
    G.target = null; sh.dead = true;
    G.score += 10 + sh.letters.length; G.caught.push(sh.w);
    // ngư lôi bay từ thuyền tới cá
    const shot = el("div", "sg-shot"), by = G.boat.offsetTop + G.boat.offsetHeight / 2;
    shot.style.transform = `translate(${LINE - 10}px, ${by}px)`;
    G.sea.insertBefore(shot, G.overlay);
    requestAnimationFrame(() => { shot.style.transform = `translate(${Math.round(sh.x)}px, ${Math.round(sh.y + 20)}px)`; });
    setTimeout(() => {
      shot.remove();
      sh.n.classList.add("boom"); sh.n.querySelector(".sg-fish").textContent = "💥";
      const m = el("div", "sg-mean", `<strong>${esc(sh.w.w)}</strong> ${esc(sh.w.vi)}`);
      m.style.transform = `translate(${Math.round(Math.min(sh.x, G.sea.clientWidth - 230))}px, ${Math.round(sh.y + 46)}px)`;
      G.sea.insertBefore(m, G.overlay);
      setTimeout(() => { sh.n.remove(); }, 450);
      setTimeout(() => { m.classList.add("out"); setTimeout(() => m.remove(), 400); }, 1700);
    }, 160);
    if (G.sound && G.opts.speak) G.opts.speak(sh.w.w);
    if (G.opts.onWord) G.opts.onWord(sh.w, true);
  }

  function escaped(sh) {
    sh.dead = true; G.hearts--; G.missed.push(sh.w);
    if (G.target === sh) G.target = null;
    sh.n.classList.add("escaped");
    setTimeout(() => sh.n.remove(), 600);
    const b = G.sea; b.classList.remove("hurt"); void b.offsetWidth; b.classList.add("hurt");
    if (G.opts.onWord) G.opts.onWord(sh.w, false);
  }

  function loop() {
    cancelAnimationFrame(G.raf);
    const g = G;
    const step = ts => {
      if (G !== g || g.state !== "play") return;
      if (!g.stage.isConnected || (g.opts.isActive && !g.opts.isActive()) || document.hidden) { pause(true); return; }
      const dt = g.last ? Math.min(0.05, (ts - g.last) / 1000) : 0; g.last = ts;
      g.clock += dt; g.active += dt * 1000;
      const alive = g.sharks.filter(s => !s.dead);
      const maxAlive = Math.min(4, 2 + Math.floor(g.caught.length / 5));
      const gap = Math.max(1.3, 2.6 - g.caught.length * 0.06);
      if (g.queue.length && (alive.length === 0 || (alive.length < maxAlive && g.clock - g.lastSpawn > gap))) { spawn(); g.lastSpawn = g.clock; }
      alive.forEach(s => {
        s.x -= s.speed * dt; place(s);
        if (s.x <= LINE - 6) escaped(s);
      });
      g.sharks = g.sharks.filter(s => !s.dead);
      if (Math.floor(g.clock * 4) !== Math.floor((g.clock - dt) * 4)) hud();
      if (g.hearts <= 0 || (!g.queue.length && !g.sharks.length)) return end();
      g.raf = requestAnimationFrame(step);
    };
    g.raf = requestAnimationFrame(step);
  }

  function end() {
    hud();
    const g = G, mins = g.active / 60000;
    g.state = "over"; g.input.blur();
    const res = {
      win: g.hearts > 0, score: g.score, caught: g.caught, missed: g.missed.concat(g.queue, g.sharks.filter(s => !s.dead).map(s => s.w)),
      total: g.total, wpm: mins > 0.05 ? Math.round(g.good / 5 / mins) : 0,
      acc: g.good + g.bad ? Math.round(g.good / (g.good + g.bad) * 100) : 100
    };
    setTimeout(() => { if (G === g && g.opts.onEnd) g.opts.onEnd(res); }, 700);
  }

  window.FCEShark = { start, mount, stop, playing: () => !!G && G.state !== "over" };
})();
