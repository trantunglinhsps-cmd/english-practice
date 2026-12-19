/* FCE Practice – trò chơi "Bắn cá mập" trong phần Từ vựng.
   Cá mập mang từ tiếng Anh bơi từ phải sang trái. Gõ đúng từng chữ cái thì tàu bắn một viên đạn; đủ từ thì cá nổ và hiện nghĩa tiếng Việt.
   Cá chạm vạch an toàn thì mất 1 tim; hết 3 tim là thua, bắn hết cá là thắng.
   Tàu vũ trụ chở nhân vật "Bạn đồng hành" của tài khoản (buddy.js). Âm thanh tạo bằng Web Audio, không tải file.
   Dùng: FCEShark.start(box, words, { speak, onWord, onEnd, isActive, speed, onSpeed, sfx, onSfx, voice, onVoice })
         FCEShark.mount(box) • FCEShark.stop(). */
(function () {
  "use strict";

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lettersOf = s => String(s).toLowerCase().replace(/[^a-z]/g, "");
  const LINE = 100;         // vạch an toàn, tính từ mép trái (px) – đặt ngay trước mũi tàu
  const LANES = 5;
  const MAX_WORDS = 20;     // mỗi lượt chơi tối đa 20 từ
  // t: hệ số thời gian bơi tới vạch, gap: hệ số khoảng cách giữa hai con, more: thêm/bớt số cá cùng lúc
  const SPEEDS = {
    slow: { label: "🐢 Chậm", t: 1.5, gap: 1.4, more: -1 },
    mid:  { label: "🐟 Vừa",  t: 1,   gap: 1,   more: 0 },
    fast: { label: "🚀 Nhanh", t: 0.68, gap: 0.72, more: 1 }
  };
  const SHARK = '<svg viewBox="0 0 80 44" width="74" height="41" aria-hidden="true"><path d="M30 13 40 1 46 13Z" fill="#7f9db8"/><path d="M66 22 80 7 76 22 80 37Z" fill="#7f9db8"/><path d="M4 24C12 12 34 10 52 14 60 16 66 20 68 22 66 25 60 29 52 31 34 35 12 33 4 24Z" fill="#b4cbe0"/><path d="M6 25C16 31 36 33 52 30 44 35 20 36 6 25Z" fill="#f1f6fa"/><path d="M32 29 40 40 43 29Z" fill="#7f9db8"/><circle cx="15" cy="20" r="2.3" fill="#0f172a"/><path d="M25 18q-2 4 0 8M29 18q-2 4 0 8M33 18q-2 4 0 8" stroke="#6b879f" stroke-width="1.4" fill="none"/><path d="M6 26q5 2.5 11 .5" stroke="#4b6175" stroke-width="1.3" fill="none"/></svg>';
  const SAUCER = '<svg class="sg-saucer" viewBox="0 0 96 30" aria-hidden="true"><rect x="82" y="9" width="13" height="6" rx="2.5" fill="#475569"/><ellipse cx="45" cy="14" rx="44" ry="11" fill="#8b5cf6"/><ellipse cx="45" cy="10" rx="34" ry="6" fill="#c4b5fd"/><circle cx="15" cy="17" r="2.6" fill="#fde047"/><circle cx="30" cy="20" r="2.6" fill="#fde047"/><circle cx="45" cy="21" r="2.6" fill="#fde047"/><circle cx="60" cy="20" r="2.6" fill="#fde047"/><circle cx="75" cy="17" r="2.6" fill="#fde047"/><path d="M32 24 40 29h10l8-5" fill="#6d28d9"/></svg>';
  let G = null;

  function el(tag, cls, html) { const n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }

  /* ---------- Âm thanh (Web Audio) ---------- */
  let AC = null;
  function ac() {
    if (!AC) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { AC = new C(); } catch (e) { return null; } }
    if (AC.state === "suspended") AC.resume();
    return AC;
  }
  function tone(f0, f1, dur, type, vol, delay) {
    const a = ac(); if (!a) return;
    const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.03);
  }
  function noise(dur, vol, freq) {
    const a = ac(); if (!a) return;
    const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
    src.buffer = buf; f.type = "lowpass"; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(120, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(a.destination); src.start(t);
  }
  const SFX = {
    shot: () => tone(1250, 420, 0.07, "square", 0.03),
    miss: () => tone(170, 110, 0.12, "sawtooth", 0.035),
    boom: () => { noise(0.45, 0.25, 2200); tone(150, 45, 0.35, "sine", 0.2); },
    hurt: () => { tone(440, 150, 0.4, "triangle", 0.09); noise(0.25, 0.06, 600); },
    win:  () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0, 0.22, "triangle", 0.08, i * 0.12)),
    lose: () => [392, 330, 262].forEach((f, i) => tone(f, 0, 0.3, "triangle", 0.08, i * 0.18))
  };
  const play = k => { if (G && G.sfx) try { SFX[k](); } catch (e) { /* trình duyệt không hỗ trợ âm thanh */ } };

  /* ---------- Nhân vật ngồi trên tàu ---------- */
  function pilot() {
    try {
      const B = window.FCEBuddy;
      if (B && B.svg && B.load) return B.svg(Object.assign({}, B.load(), { nobg: true }), "sg-pilot");
    } catch (e) { /* không có nhân vật thì dùng mặt cười */ }
    return '<span class="sg-pilot-txt">🙂</span>';
  }

  function build() {
    const stage = el("div", "sg");
    stage.innerHTML = `
      <div class="sg-hud">
        <span class="sg-hearts" aria-label="Số tim còn lại"></span>
        <span class="sg-stat"><strong class="sg-wpm">0</strong> từ/phút</span>
        <span class="sg-stat"><strong class="sg-left">0</strong> cá còn lại</span>
        <span class="sg-speed"></span>
        <span class="sg-score">⭐ <strong>0</strong></span>
        <button type="button" class="sg-btn sg-sfx" title="Bật/tắt tiếng bắn và tiếng nổ"></button>
        <button type="button" class="sg-btn sg-voice" title="Bật/tắt đọc từ khi bắn trúng"></button>
        <button type="button" class="sg-btn sg-pause" title="Tạm dừng (Esc)">⏸</button>
      </div>
      <div class="sg-bar"><span></span></div>
      <div class="sg-sea">
        <div class="sg-rays"></div>
        <div class="sg-line"><span>VẠCH AN TOÀN</span></div>
        <div class="sg-ship" aria-hidden="true"><div class="sg-dome">${pilot()}</div>${SAUCER}</div>
        <input class="sg-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Gõ từ trên con cá mập">
        <div class="sg-overlay"></div>
      </div>
      <p class="muted sg-tip">Gõ chữ cái đầu để ngắm con cá có từ đó (con gần vạch nhất), gõ tiếp cho đủ từ để bắn. Không cần gõ dấu cách hay gạch nối. Backspace để bỏ ngắm, Esc để tạm dừng.</p>`;
    return stage;
  }

  function startCard() {
    const n = G.total;
    return `<div class="sg-card"><div class="sg-big">${SHARK}</div><h3>Bắn cá mập</h3>
      <p>${n} con cá mập mang từ trong chủ đề này đang bơi tới. Gõ đúng từ để bắn trúng và xem nghĩa.<br>Có 3 tim; cá chạm vạch an toàn sẽ mất 1 tim.</p>
      <div class="sg-speeds" role="group" aria-label="Tốc độ">${Object.keys(SPEEDS).map(k =>
        `<button type="button" class="sg-spd ${G.speed === k ? "on" : ""}" data-sg-speed="${k}" aria-pressed="${G.speed === k}">${SPEEDS[k].label}</button>`).join("")}</div>
      <button type="button" class="btn btn-primary" data-sg="go">Bắt đầu</button></div>`;
  }

  function start(box, words, opts) {
    stop();
    const list = shuffle(words.filter(w => lettersOf(w.w).length >= 2)).slice(0, MAX_WORDS);
    const stage = build();
    G = {
      opts, stage, queue: list.slice(), total: list.length, sharks: [], hearts: 3, score: 0,
      caught: [], missed: [], good: 0, bad: 0, active: 0, target: null, lastSpawn: -99, clock: 0,
      raf: 0, last: 0, state: "ready", lanes: new Array(LANES).fill(-99),
      sfx: opts.sfx !== false, voice: opts.voice !== false, speed: SPEEDS[opts.speed] ? opts.speed : "mid"
    };
    const q = s => stage.querySelector(s);
    G.sea = q(".sg-sea"); G.input = q(".sg-input"); G.overlay = q(".sg-overlay"); G.ship = q(".sg-ship");
    q(".sg-pause").addEventListener("click", () => pause(true));
    q(".sg-sfx").addEventListener("click", () => { G.sfx = !G.sfx; if (opts.onSfx) opts.onSfx(G.sfx); hud(); focus(); });
    q(".sg-voice").addEventListener("click", () => { G.voice = !G.voice; if (opts.onVoice) opts.onVoice(G.voice); hud(); focus(); });
    G.sea.addEventListener("pointerdown", e => { if (G.state === "play" && !e.target.closest("button")) { e.preventDefault(); focus(); } });
    G.input.addEventListener("input", onInput);
    G.input.addEventListener("keydown", e => {
      if (e.key === "Escape") { e.preventDefault(); pause(true); }
      else if (e.key === "Backspace" && G.target) { e.preventDefault(); release(); }
    });
    G.overlay.addEventListener("click", e => {
      const sp = e.target.closest("[data-sg-speed]");
      if (sp && G.state === "ready") { G.speed = sp.dataset.sgSpeed; if (opts.onSpeed) opts.onSpeed(G.speed); overlay(startCard()); hud(); return; }
      if (e.target.closest("[data-sg=go]")) { ac(); resume(); }   // tạo âm thanh ngay trong cú bấm, trình duyệt mới cho phát
    });
    overlay(startCard());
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
    s.querySelector(".sg-speed").textContent = SPEEDS[G.speed].label;
    s.querySelector(".sg-score strong").textContent = G.score;
    s.querySelector(".sg-sfx").textContent = G.sfx ? "🔊" : "🔇";
    const v = s.querySelector(".sg-voice"); v.textContent = "🗣️"; v.classList.toggle("off", !G.voice);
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
    // thời gian bơi tới vạch: từ dài thì chậm hơn; càng bắn được nhiều càng nhanh; nhân theo tốc độ đã chọn
    const secs = (8.5 + letters.length * 0.55) * Math.max(0.55, 1 - done * 0.025) * SPEEDS[G.speed].t;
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
        if (t.typed >= t.letters.length) hit(t); else fire(t, false);
      } else miss(t);
    }
    hud();
  }
  function bump(n, cls) { n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); }
  function miss(t) {
    G.bad++; play("miss");
    bump(t ? t.n : G.ship, "shake");
  }

  /* Đạn bay từ nòng súng bên phải tàu tới con cá; big = ngư lôi kết liễu */
  function fire(sh, big, done) {
    const sx = G.ship.offsetLeft + G.ship.offsetWidth - 6, sy = G.ship.offsetTop + G.ship.offsetHeight - 22;
    const shot = el("div", big ? "sg-shot big" : "sg-shot");
    shot.style.transform = `translate(${sx}px, ${sy}px)`;
    G.sea.insertBefore(shot, G.overlay);
    bump(G.ship, "recoil");
    play("shot");
    void shot.offsetWidth;
    // nhắm vào thân cá (cá nằm giữa, phía trên chữ), đón trước quãng cá bơi trong lúc đạn bay
    const f = sh.n.querySelector(".sg-fish"), ms = big ? 150 : 110;
    const fx = () => sh.x + f.offsetLeft + f.offsetWidth * 0.4, fy = () => sh.y + f.offsetTop + f.offsetHeight / 2;
    shot.style.transform = `translate(${Math.round(fx() - sh.speed * ms / 1000)}px, ${Math.round(fy())}px)`;
    setTimeout(() => {
      shot.remove();
      if (!G) return;
      const sp = el("div", "sg-spark"); sp.style.translate = `${Math.round(fx() - 11)}px ${Math.round(fy() - 11)}px`;   // dùng translate, không dùng transform: hiệu ứng phóng to (scale) sẽ nhân cả toạ độ transform
      G.sea.insertBefore(sp, G.overlay); setTimeout(() => sp.remove(), 320);
      if (!big) bump(sh.n, "hit");
      if (done) done();
    }, ms);
  }

  function hit(sh) {
    G.target = null; sh.dead = true;
    G.score += 10 + sh.letters.length; G.caught.push(sh.w);
    fire(sh, true, () => {
      play("boom");
      sh.n.classList.add("boom"); sh.n.querySelector(".sg-fish").textContent = "💥";
      const m = el("div", "sg-mean", `<strong>${esc(sh.w.w)}</strong> ${esc(sh.w.vi)}`);
      m.style.transform = `translate(${Math.round(Math.max(LINE + 4, Math.min(sh.x, G.sea.clientWidth - 230)))}px, ${Math.round(sh.y + 46)}px)`;
      G.sea.insertBefore(m, G.overlay);
      setTimeout(() => { sh.n.remove(); }, 450);
      setTimeout(() => { m.classList.add("out"); setTimeout(() => m.remove(), 400); }, 1700);
      if (G.voice && G.opts.speak) { const g = G; setTimeout(() => { if (G === g) g.opts.speak(sh.w.w); }, 220); }
    });
    if (G.opts.onWord) G.opts.onWord(sh.w, true);
  }

  function escaped(sh) {
    sh.dead = true; G.hearts--; G.missed.push(sh.w);
    if (G.target === sh) G.target = null;
    sh.n.classList.add("escaped");
    setTimeout(() => sh.n.remove(), 600);
    play("hurt");
    bump(G.sea, "hurt");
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
      const sp = SPEEDS[g.speed], alive = g.sharks.filter(s => !s.dead);
      const maxAlive = Math.max(1, Math.min(5, 2 + sp.more + Math.floor(g.caught.length / 5)));
      const gap = Math.max(1.3, 2.6 - g.caught.length * 0.06) * sp.gap;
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
      acc: g.good + g.bad ? Math.round(g.good / (g.good + g.bad) * 100) : 100,
      speed: g.speed, speedLabel: SPEEDS[g.speed].label
    };
    setTimeout(() => { if (g.sfx) try { SFX[res.win ? "win" : "lose"](); } catch (e) { /* bỏ qua */ } }, 450);
    setTimeout(() => { if (G === g && g.opts.onEnd) g.opts.onEnd(res); }, 900);
  }

  window.FCEShark = { start, mount, stop, playing: () => !!G && G.state !== "over", SPEEDS };
})();
