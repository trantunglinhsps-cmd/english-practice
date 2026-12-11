/* FCE Practice – "Bạn đồng hành": nhân vật dễ thương ở trang Tổng quan, người dùng chọn nhân vật + phụ kiện để trang trí.
   Vẽ hoàn toàn bằng SVG (không tải ảnh ngoài, không dùng style inline nên hợp CSP). Lưu ở localStorage: FCE_NS + "buddy". */
(function () {
  "use strict";

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const KEY = () => (window.FCE_NS || "fce:") + "buddy";
  const INK = "#1f2937";

  /* ---------- Nhân vật ---------- */
  // c: màu chính, d: màu đậm (tai trong, chân), name: tên mặc định
  const CHARS = {
    cat:     { label: "Mèo",       name: "Miu",    c: "#f6a54c", d: "#e08a2e" },
    bunny:   { label: "Thỏ",       name: "Bông",   c: "#fbf7f4", d: "#e9dcd5" },
    bear:    { label: "Gấu",       name: "Mật",    c: "#b07b52", d: "#8f5f3b" },
    panda:   { label: "Gấu trúc",  name: "Tròn",   c: "#ffffff", d: "#2b2b2b" },
    fox:     { label: "Cáo",       name: "Cam",    c: "#f08a3c", d: "#c86a24" },
    penguin: { label: "Chim cánh cụt", name: "Pin", c: "#3b4a63", d: "#2a3649" },
    chick:   { label: "Gà con",    name: "Bé Vàng", c: "#fcd34d", d: "#f2b824" },
    frog:    { label: "Ếch",       name: "Xanh",   c: "#74c47a", d: "#56a75d" }
  };

  /* ---------- Phụ kiện (lv: cấp độ cần đạt để mở khoá) ---------- */
  const HATS = {
    none: { label: "Không" }, party: { label: "Mũ tiệc" }, beanie: { label: "Mũ len" }, bow: { label: "Nơ" },
    flower: { label: "Hoa" }, phones: { label: "Tai nghe" }, grad: { label: "Mũ tốt nghiệp", lv: 3 }, crown: { label: "Vương miện", lv: 5 }
  };
  const EYES = { none: { label: "Không" }, round: { label: "Kính tròn" }, sun: { label: "Kính râm" }, heart: { label: "Kính tim" } };
  const NECK = { none: { label: "Không" }, scarf: { label: "Khăn quàng" }, bowtie: { label: "Nơ cổ" }, bandana: { label: "Khăn tam giác" }, beads: { label: "Vòng cổ" } };
  const HOLD = {
    none: { label: "Không" }, book: { label: "Sách" }, pencil: { label: "Bút chì" }, coffee: { label: "Cà phê" },
    balloon: { label: "Bóng bay" }, flag: { label: "Cờ B2" }, trophy: { label: "Cúp", lv: 4 }
  };
  const BGS = { lavender: "#ede9fe", mint: "#d1fae5", peach: "#ffe4e6", sky: "#e0f2fe", lemon: "#fef3c7", white: "#ffffff" };

  const DEF = { char: "cat", hat: "none", eyes: "none", neck: "scarf", hold: "none", bg: "lavender", name: "" };

  function load() {
    let v = {};
    try { v = JSON.parse(localStorage.getItem(KEY()) || "{}") || {}; } catch (e) { v = {}; }
    const o = Object.assign({}, DEF, v);
    if (!CHARS[o.char]) o.char = DEF.char;
    if (!HATS[o.hat]) o.hat = "none"; if (!EYES[o.eyes]) o.eyes = "none"; if (!NECK[o.neck]) o.neck = "none";
    if (!HOLD[o.hold]) o.hold = "none"; if (!BGS[o.bg]) o.bg = DEF.bg;
    o.name = String(o.name || "").slice(0, 20);
    return o;
  }
  function save(o) { try { localStorage.setItem(KEY(), JSON.stringify(o)); } catch (e) { /* bỏ qua */ } }
  const level = () => (window.FCELevel ? window.FCELevel.info().level : 1);
  const locked = item => !!(item && item.lv && level() < item.lv);
  const nameOf = o => o.name || CHARS[o.char].name;

  /* ---------- Vẽ SVG ---------- */
  function ears(k, C) {
    const c = C.c, d = C.d;
    switch (k) {
      case "cat": return `<path d="M30 46 L36 16 L56 32 Z" fill="${c}"/><path d="M90 46 L84 16 L64 32 Z" fill="${c}"/><path d="M36 38 L39 23 L49 32 Z" fill="#f9a8b8"/><path d="M84 38 L81 23 L71 32 Z" fill="#f9a8b8"/>`;
      case "bunny": return `<ellipse cx="46" cy="18" rx="9" ry="22" fill="${c}" stroke="${d}" stroke-width="1.5"/><ellipse cx="74" cy="18" rx="9" ry="22" fill="${c}" stroke="${d}" stroke-width="1.5"/><ellipse cx="46" cy="20" rx="4.5" ry="15" fill="#f9c3cf"/><ellipse cx="74" cy="20" rx="4.5" ry="15" fill="#f9c3cf"/>`;
      case "bear": return `<circle cx="35" cy="35" r="11" fill="${c}"/><circle cx="85" cy="35" r="11" fill="${c}"/><circle cx="35" cy="35" r="6" fill="#dcae86"/><circle cx="85" cy="35" r="6" fill="#dcae86"/>`;
      case "panda": return `<circle cx="35" cy="35" r="11" fill="${d}"/><circle cx="85" cy="35" r="11" fill="${d}"/>`;
      case "fox": return `<path d="M28 48 L32 12 L56 32 Z" fill="${c}"/><path d="M92 48 L88 12 L64 32 Z" fill="${c}"/><path d="M31 26 L32 12 L42 21 Z" fill="#3a2a20"/><path d="M89 26 L88 12 L78 21 Z" fill="#3a2a20"/>`;
      case "chick": return `<path d="M58 30 Q54 18 60 16 Q60 24 64 18 Q66 26 62 30 Z" fill="${C.d}"/>`;
      case "frog": return `<circle cx="43" cy="34" r="12" fill="${c}"/><circle cx="77" cy="34" r="12" fill="${c}"/>`;
      default: return "";
    }
  }
  function eyesFace(k, C) {
    const dot = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r * 0.8}" ry="${r}" fill="${INK}"/><circle cx="${x + 1.4}" cy="${y - 1.8}" r="1.5" fill="#fff"/>`;
    if (k === "frog") return `<circle cx="43" cy="33" r="7" fill="#fff"/><circle cx="77" cy="33" r="7" fill="#fff"/>${dot(44, 34, 4)}${dot(76, 34, 4)}`;
    if (k === "panda") return `<ellipse cx="47" cy="61" rx="8" ry="10" fill="${C.d}" transform="rotate(-20 47 61)"/><ellipse cx="73" cy="61" rx="8" ry="10" fill="${C.d}" transform="rotate(20 73 61)"/><circle cx="48" cy="60" r="3.2" fill="#fff"/><circle cx="72" cy="60" r="3.2" fill="#fff"/><circle cx="48.6" cy="60.4" r="1.6" fill="${INK}"/><circle cx="71.4" cy="60.4" r="1.6" fill="${INK}"/>`;
    return dot(48, 60, 5) + dot(72, 60, 5);
  }
  function mouth(k) {
    const w = `<path d="M54 72 q3 3.5 6 0 q3 3.5 6 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>`;
    switch (k) {
      case "cat": return `<path d="M57.5 67 h5 l-2.5 3 Z" fill="#f47c96"/>${w}<g stroke="${INK}" stroke-width="1.2" stroke-linecap="round" opacity=".55"><line x1="24" y1="66" x2="38" y2="68"/><line x1="24" y1="73" x2="38" y2="72"/><line x1="96" y1="66" x2="82" y2="68"/><line x1="96" y1="73" x2="82" y2="72"/></g>`;
      case "bunny": return `<ellipse cx="60" cy="68" rx="3" ry="2.2" fill="#f47c96"/>${w}`;
      case "bear": return `<ellipse cx="60" cy="72" rx="13" ry="10" fill="#e8c9a8"/><ellipse cx="60" cy="68" rx="4" ry="3" fill="${INK}"/>${w.replace(/72/, "74")}`;
      case "panda": return `<ellipse cx="60" cy="69" rx="3.5" ry="2.6" fill="${INK}"/>${w}`;
      case "fox": return `<path d="M30 66 Q44 88 60 82 Q76 88 90 66 Q80 90 60 92 Q40 90 30 66 Z" fill="#fff"/><ellipse cx="60" cy="69" rx="3.5" ry="2.6" fill="${INK}"/>${w}`;
      case "penguin": case "chick": return `<path d="M54 68 L66 68 L60 76 Z" fill="#fb923c"/>`;
      case "frog": return `<path d="M44 70 Q60 84 76 70" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
      default: return w;
    }
  }
  function hat(h) {
    switch (h) {
      case "party": return `<path d="M60 0 L44 32 L76 32 Z" fill="#a78bfa"/><path d="M52 16 L68 16 M48 24 L72 24" stroke="#fde68a" stroke-width="3"/><circle cx="60" cy="1" r="4.5" fill="#f472b6"/>`;
      case "beanie": return `<path d="M27 46 Q28 14 60 14 Q92 14 93 46 Z" fill="#ef4444"/><rect x="25" y="40" width="70" height="10" rx="5" fill="#fca5a5"/><circle cx="60" cy="12" r="6" fill="#fff"/>`;
      case "bow": return `<g transform="translate(80 30) rotate(15)"><path d="M0 0 L-14 -9 L-14 9 Z" fill="#f472b6"/><path d="M0 0 L14 -9 L14 9 Z" fill="#f472b6"/><circle r="4" fill="#ec4899"/></g>`;
      case "flower": return `<g transform="translate(82 32)">${[0, 72, 144, 216, 288].map(a => `<circle cx="${(7 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(7 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="5.5" fill="#fbcfe8"/>`).join("")}<circle r="4" fill="#facc15"/></g>`;
      case "phones": return `<path d="M27 62 Q26 20 60 20 Q94 20 93 62" fill="none" stroke="#475569" stroke-width="5" stroke-linecap="round"/><rect x="20" y="54" width="12" height="20" rx="6" fill="#22d3ee"/><rect x="88" y="54" width="12" height="20" rx="6" fill="#22d3ee"/>`;
      case "grad": return `<rect x="44" y="24" width="32" height="10" rx="2" fill="#111827"/><path d="M26 24 L60 11 L94 24 L60 37 Z" fill="#1f2937"/><path d="M60 24 L86 28 L86 40" fill="none" stroke="#facc15" stroke-width="2"/><circle cx="86" cy="42" r="3" fill="#facc15"/>`;
      case "crown": return `<path d="M38 32 L38 14 L49 23 L60 9 L71 23 L82 14 L82 32 Z" fill="#facc15" stroke="#eab308" stroke-width="1.5" stroke-linejoin="round"/><circle cx="60" cy="25" r="3" fill="#ef4444"/><circle cx="47" cy="27" r="2.2" fill="#3b82f6"/><circle cx="73" cy="27" r="2.2" fill="#3b82f6"/>`;
      default: return "";
    }
  }
  function glasses(e, k) {
    const y = k === "frog" ? 34 : 60, l = k === "frog" ? 43 : 48, r = k === "frog" ? 77 : 72;
    switch (e) {
      case "round": return `<g fill="#fff" fill-opacity=".18" stroke="${INK}" stroke-width="2.4"><circle cx="${l}" cy="${y}" r="9.5"/><circle cx="${r}" cy="${y}" r="9.5"/></g><line x1="${l + 9.5}" y1="${y}" x2="${r - 9.5}" y2="${y}" stroke="${INK}" stroke-width="2.4"/>`;
      case "sun": return `<rect x="${l - 11}" y="${y - 7}" width="22" height="14" rx="6" fill="#111827"/><rect x="${r - 11}" y="${y - 7}" width="22" height="14" rx="6" fill="#111827"/><line x1="${l + 11}" y1="${y - 2}" x2="${r - 11}" y2="${y - 2}" stroke="#111827" stroke-width="3"/><path d="M${l - 6} ${y - 3} l4 -2" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/><path d="M${r - 6} ${y - 3} l4 -2" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
      case "heart": {
        const hp = x => `<path d="M${x} ${y + 8} C${x - 14} ${y - 1} ${x - 8} ${y - 12} ${x} ${y - 4} C${x + 8} ${y - 12} ${x + 14} ${y - 1} ${x} ${y + 8} Z" fill="#f472b6" fill-opacity=".85" stroke="#db2777" stroke-width="1.5"/>`;
        return hp(l) + hp(r) + `<line x1="${l + 9}" y1="${y - 2}" x2="${r - 9}" y2="${y - 2}" stroke="#db2777" stroke-width="2"/>`;
      }
      default: return "";
    }
  }
  function neckwear(n) {
    switch (n) {
      case "scarf": return `<rect x="66" y="94" width="11" height="20" rx="3" fill="#dc2626"/><rect x="36" y="89" width="48" height="11" rx="5.5" fill="#ef4444"/><path d="M68 110 h7 M68 106 h7" stroke="#fca5a5" stroke-width="1.5"/>`;
      case "bowtie": return `<path d="M60 99 L47 92 L47 106 Z" fill="#6366f1"/><path d="M60 99 L73 92 L73 106 Z" fill="#6366f1"/><circle cx="60" cy="99" r="4" fill="#4338ca"/>`;
      case "bandana": return `<path d="M42 90 Q60 96 78 90 L60 110 Z" fill="#38bdf8"/><circle cx="53" cy="96" r="1.8" fill="#fff"/><circle cx="66" cy="97" r="1.8" fill="#fff"/><circle cx="60" cy="103" r="1.8" fill="#fff"/>`;
      case "beads": return `<path d="M42 92 Q60 108 78 92" fill="none" stroke="#fbbf24" stroke-width="1.5"/>${[42, 48, 54, 60, 66, 72, 78].map((x, i) => `<circle cx="${x}" cy="${[92, 96.5, 99, 100, 99, 96.5, 92][i]}" r="3" fill="${i % 2 ? "#f472b6" : "#a78bfa"}"/>`).join("")}`;
      default: return "";
    }
  }
  function held(h) {
    switch (h) {
      case "book": return `<g transform="translate(88 98) rotate(-12)"><rect x="-12" y="-10" width="24" height="18" rx="2" fill="#2563eb"/><rect x="-10" y="-8" width="20" height="14" rx="1" fill="#fff"/><line x1="0" y1="-8" x2="0" y2="6" stroke="#2563eb" stroke-width="1.5"/><path d="M-7 -4 h5 M-7 0 h5 M2 -4 h5 M2 0 h5" stroke="#94a3b8" stroke-width="1"/></g>`;
      case "pencil": return `<g transform="translate(92 92) rotate(30)"><rect x="-3.5" y="-20" width="7" height="30" fill="#facc15"/><rect x="-3.5" y="-24" width="7" height="5" fill="#f472b6"/><path d="M-3.5 10 L3.5 10 L0 17 Z" fill="#fde68a"/><path d="M-1.2 14.5 L1.2 14.5 L0 17 Z" fill="${INK}"/></g>`;
      case "coffee": return `<g transform="translate(90 98)"><path d="M-9 -8 L9 -8 L7 10 L-7 10 Z" fill="#fff" stroke="#94a3b8" stroke-width="1.5"/><path d="M9 -4 q7 0 6 6 q-1 4 -7 3" fill="none" stroke="#94a3b8" stroke-width="2"/><rect x="-8" y="-1" width="16" height="5" fill="#a16207"/><path d="M-3 -12 q2 -3 0 -6 M3 -12 q2 -3 0 -6" stroke="#cbd5e1" stroke-width="1.5" fill="none"/></g>`;
      case "balloon": return `<path d="M90 104 Q96 80 100 56" fill="none" stroke="#64748b" stroke-width="1"/><ellipse cx="102" cy="42" rx="11" ry="14" fill="#f87171"/><path d="M99 56 l3 -2 l3 2 Z" fill="#ef4444"/><ellipse cx="98" cy="36" rx="3" ry="4.5" fill="#fff" opacity=".5"/>`;
      case "flag": return `<line x1="90" y1="110" x2="90" y2="70" stroke="#64748b" stroke-width="2"/><path d="M90 70 L114 77 L90 84 Z" fill="#4f46e5"/><text x="96" y="80.5" font-size="8" font-weight="700" font-family="Arial, sans-serif" fill="#fff">B2</text>`;
      case "trophy": return `<g transform="translate(91 96)"><path d="M-9 -12 L9 -12 L7 0 Q0 6 -7 0 Z" fill="#facc15"/><path d="M-9 -9 q-6 0 -5 5 q1 3 6 3 M9 -9 q6 0 5 5 q-1 3 -6 3" fill="none" stroke="#eab308" stroke-width="2"/><rect x="-2" y="3" width="4" height="5" fill="#eab308"/><rect x="-7" y="8" width="14" height="4" rx="1" fill="#a16207"/></g>`;
      default: return "";
    }
  }

  function svg(o, cls) {
    const k = o.char, C = CHARS[k];
    const bodyExtra = k === "penguin" ? `<ellipse cx="60" cy="114" rx="17" ry="15" fill="#fff"/>` : k === "panda" ? `<ellipse cx="60" cy="112" rx="28" ry="18" fill="${C.d}"/><ellipse cx="60" cy="116" rx="16" ry="14" fill="#fff"/>` : "";
    const stroke = (k === "bunny" || k === "panda") ? ` stroke="${C.d === "#2b2b2b" ? "#e5e7eb" : C.d}" stroke-width="1.5"` : "";
    const face = k === "penguin" ? `<path d="M34 64 Q34 42 50 46 Q60 50 70 46 Q86 42 86 64 Q86 90 60 90 Q34 90 34 64 Z" fill="#fff"/>` : "";
    return `<svg class="${cls || "bd-svg"}" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      ${o.nobg ? "" : `<circle cx="60" cy="60" r="60" fill="${BGS[o.bg]}"/>`}
      <ellipse cx="60" cy="112" rx="28" ry="18" fill="${C.c}"${stroke}/>${bodyExtra}
      <ellipse cx="45" cy="106" rx="6" ry="5" fill="${C.d}"/><ellipse cx="75" cy="106" rx="6" ry="5" fill="${C.d}"/>
      ${ears(k, C)}
      <circle cx="60" cy="62" r="32" fill="${C.c}"${stroke}/>${face}
      <ellipse cx="40" cy="71" rx="6" ry="3.5" fill="#f9a8b8" opacity=".75"/><ellipse cx="80" cy="71" rx="6" ry="3.5" fill="#f9a8b8" opacity=".75"/>
      ${eyesFace(k, C)}${mouth(k)}${neckwear(o.neck)}
      ${glasses(o.eyes, k)}${hat(o.hat)}${held(o.hold)}
    </svg>`;
  }

  /* ---------- Lời nhắn của bạn đồng hành ---------- */
  function message(o) {
    const f = window.FCELevel ? window.FCELevel.info() : null;
    const tips = [
      "Mỗi ngày 15 phút là đủ tiến bộ rồi!", "Hôm nay mình luyện một bài Dictation nhé?", "Practice makes perfect! 💪",
      "Học 5 từ mới hôm nay thôi cũng được!", "Nhớ đọc to câu trả lời khi luyện Speaking nha.", "You can do it! B2 đang chờ bạn đó.",
      "Làm sai cũng không sao – xem giải thích là nhớ lâu.", "Thử một Part trong Luyện tập nhé!"
    ];
    if (f && f.streak > 1) tips.push(`🔥 ${f.streak} ngày liên tiếp rồi, giỏi quá!`);
    if (f && f.next) tips.push(`Còn ${f.next - f.xp} XP nữa là lên cấp đó!`);
    const day = Math.floor(Date.now() / 3600000); // đổi lời nhắn mỗi giờ
    return tips[day % tips.length];
  }

  /* ---------- Thẻ ở trang Tổng quan + khung trang trí ---------- */
  let editing = false;
  function opts(group, map, o, draw) {
    return `<div class="bd-opts">${Object.entries(map).map(([id, it]) => {
      const lock = locked(it), on = o[group] === id;
      const thumb = draw(id);
      return `<button class="bd-opt${on ? " on" : ""}${lock ? " lock" : ""}" data-bd-set="${group}:${id}" ${lock ? "disabled" : ""} title="${esc(it.label || "")}${lock ? ` – mở khoá ở cấp ${it.lv}` : ""}" aria-pressed="${on}">
        ${thumb}<span class="bd-opt-l">${lock ? `🔒 Cấp ${it.lv}` : esc(it.label || "")}</span></button>`;
    }).join("")}</div>`;
  }
  function editor(o) {
    const with_ = p => Object.assign({}, o, p);
    return `<div class="bd-editor">
      <div class="bd-row"><label class="bd-lab" for="bdName">Tên</label><input id="bdName" class="input bd-name" maxlength="20" placeholder="${esc(CHARS[o.char].name)}" value="${esc(o.name)}"></div>
      <div class="bd-lab">Nhân vật</div>${opts("char", CHARS, o, id => svg(with_({ char: id, hat: "none", eyes: "none", neck: "none", hold: "none" }), "bd-thumb"))}
      <div class="bd-lab">Mũ & đồ đội đầu</div>${opts("hat", HATS, o, id => svg(with_({ hat: id, hold: "none" }), "bd-thumb"))}
      <div class="bd-lab">Kính</div>${opts("eyes", EYES, o, id => svg(with_({ eyes: id, hold: "none" }), "bd-thumb"))}
      <div class="bd-lab">Đồ quàng cổ</div>${opts("neck", NECK, o, id => svg(with_({ neck: id, hold: "none" }), "bd-thumb"))}
      <div class="bd-lab">Cầm trên tay</div>${opts("hold", HOLD, o, id => svg(with_({ hold: id }), "bd-thumb"))}
      <div class="bd-lab">Màu nền</div><div class="bd-opts">${Object.entries(BGS).map(([id, col]) => `<button class="bd-swatch${o.bg === id ? " on" : ""}" data-bd-set="bg:${id}" title="${id}" aria-pressed="${o.bg === id}"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="${col}" stroke="#cbd5e1"/></svg></button>`).join("")}</div>
      <div class="bd-actions"><button class="btn btn-ghost btn-sm" data-bd="random">🎲 Ngẫu nhiên</button><button class="btn btn-ghost btn-sm" data-bd="reset">↺ Mặc định</button><button class="btn btn-primary btn-sm" data-bd="close">Xong</button></div>
    </div>`;
  }
  function card() {
    const o = load();
    applyHeader(o);
    return `<div class="bd-card${editing ? " editing" : ""}" id="bdCard">
      <div class="bd-main">
        <div class="bd-pic">${svg(o, "bd-svg")}</div>
        <div class="bd-talk">
          <div class="bd-bubble"><strong>${esc(nameOf(o))}:</strong> ${esc(message(o))}</div>
          ${editing ? "" : `<button class="btn btn-ghost btn-sm" data-bd="edit">🎨 Trang trí bạn đồng hành</button>`}
        </div>
      </div>
      ${editing ? editor(o) : ""}
    </div>`;
  }
  function refreshCard() {
    const el = document.getElementById("bdCard"); if (!el) return;
    const y = window.scrollY;
    el.outerHTML = card();
    window.scrollTo(0, y);
  }

  /* Ảnh đại diện nhỏ trên thanh trên cùng */
  function applyHeader(o) {
    const av = document.getElementById("userAvatar"); if (!av) return;
    o = o || load();
    av.classList.add("has-buddy");
    av.innerHTML = svg(o, "bd-avatar");
  }

  document.addEventListener("click", e => {
    const set = e.target.closest("[data-bd-set]");
    if (set && !set.disabled) {
      const [g, id] = set.dataset.bdSet.split(":");
      const o = load(); o[g] = id; save(o); refreshCard(); return;
    }
    const b = e.target.closest("[data-bd]"); if (!b) return;
    const act = b.dataset.bd, o = load();
    if (act === "edit") editing = true;
    else if (act === "close") editing = false;
    else if (act === "reset") save(Object.assign({}, DEF, { name: o.name }));
    else if (act === "random") {
      const pick = map => { const ids = Object.keys(map).filter(id => !locked(map[id])); return ids[Math.floor(Math.random() * ids.length)]; };
      save(Object.assign(o, { char: pick(CHARS), hat: pick(HATS), eyes: pick(EYES), neck: pick(NECK), hold: pick(HOLD), bg: pick(BGS) }));
    }
    refreshCard();
  });
  document.addEventListener("input", e => {
    if (e.target.id !== "bdName") return;
    const o = load(); o.name = e.target.value.slice(0, 20); save(o);
    const s = document.querySelector("#bdCard .bd-bubble strong"); if (s) s.textContent = nameOf(o) + ":";
  });

  window.FCEBuddy = { card, svg, load, applyHeader, name: () => nameOf(load()) };
  applyHeader();
})();
