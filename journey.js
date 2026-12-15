/* FCE Practice – "Hành trình khám phá thế giới": bản đồ nhiều nước, mỗi nước một tình huống đóng vai hội thoại.
   Nhân vật của người chơi là "Bạn đồng hành" tạo ở trang Tổng quan (buddy.js). Dữ liệu: journey-data*.js (window.FCE_JOURNEY), hình minh hoạ: journey-scene.js.
   Tiến độ lưu ở localStorage: FCE_NS + "journey" = { [id]: { stars, best, plays, last } }. */
(function () {
  "use strict";

  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NS = () => window.FCE_NS || "fce:";
  const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(NS() + k)); return v == null ? d : v; } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(NS() + k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* Thứ tự hành trình (đi vòng quanh thế giới); nước nào không có trong danh sách sẽ xếp cuối */
  const ORDER = ["vn", "th", "sg", "id", "au", "nz", "jp", "kr", "cn", "np", "in", "ae", "tr", "eg", "ke", "za", "ma", "es", "fr", "ie", "uk", "nl", "de", "ch", "it", "gr", "ca", "us", "mx", "pe", "br", "ar"];
  let sorted = null;
  const DATA = () => {
    const src = window.FCE_JOURNEY || [];
    if (!sorted || sorted.n !== src.length) {
      const rank = c => { const i = ORDER.indexOf(c.id); return i < 0 ? 999 : i; };
      sorted = src.slice().sort((a, b) => rank(a) - rank(b)); sorted.n = src.length;
    }
    return sorted;
  };
  const root = () => document.getElementById("journeyView");
  const prog = () => get("journey", {});
  const buddy = () => (window.FCEBuddy ? window.FCEBuddy.load() : null);
  const buddyName = () => (window.FCEBuddy && window.FCEBuddy.name ? window.FCEBuddy.name() : "Bạn");
  function buddySvg(cls, attrs) {
    if (!window.FCEBuddy) return "";
    let s = window.FCEBuddy.svg(Object.assign({}, window.FCEBuddy.load(), { nobg: !!(attrs && /nobg/.test(cls || "")) }), cls);
    if (attrs) s = s.replace("<svg ", "<svg " + attrs + " ");
    return s;
  }
/* Giọng đọc: nhân vật bản địa đọc giọng nam/nữ theo npc.g; câu của bạn đọc bằng giọng bạn chọn (journeyVoice: f/m).
   Có file thu sẵn (tools/tts-kokoro.rb) thì phát file: vai "J:<mã nước>" cho nhân vật, "JF"/"JM" cho bạn.
   Chưa có thì đọc bằng giọng trình duyệt; bạn dùng vai giọng thứ hai (F2/M2) để khác giọng nhân vật khi hai bên cùng giới. */
const myVoice = () => (get("journeyVoice", "f") === "m" ? "m" : "f");
const npcRole = () => (G && G.c.npc.g === "f" ? "F" : "M");
const myRole = () => (myVoice() === "m" ? "M2" : "F2");
function say(t, who) {
  if (!window.FCESpeak) return;
  const rec = who === "me" ? (myVoice() === "m" ? "JM" : "JF") : G ? "J:" + G.c.id : "";
  const has = !!(rec && window.FCESpeak.recorded(rec, t));
  if (!has && !window.FCESpeak.available) return;
  const role = who === "me" ? myRole() : who === "npc" ? npcRole() : null;
  let pitch = 1;
  const V = window.FCESkills && window.FCESkills.voice;
  if (who === "me" && V && V(myRole()) && V(myRole()) === V(npcRole())) pitch = myVoice() === "m" ? 0.88 : 1.15; // buộc dùng chung giọng thì đổi cao độ
  window.FCESpeak.speak(t, { rec, rate: has ? 1 : 0.92, role, pitch });
}
const voiceBtn = () => `<button class="btn btn-ghost btn-sm" data-jr="myvoice" title="Giọng đọc câu trả lời của bạn">${myVoice() === "m" ? "👨 Giọng của bạn: Nam" : "👩 Giọng của bạn: Nữ"}</button>`;
  const auto = () => get("journeyAuto", true);
  const stars = n => "★".repeat(n) + "☆".repeat(3 - n);

  /* Mở khoá lần lượt: nước thứ i mở khi nước i-1 đã hoàn thành */
  function unlocked(i) { if (i === 0) return true; const p = prog(), prev = DATA()[i - 1]; return !!(prev && p[prev.id]); }
  function currentIdx() { const p = prog(), d = DATA(); const i = d.findIndex(c => !p[c.id]); return i < 0 ? d.length - 1 : i; }

  /* ---------- Bản đồ thế giới kiểu tranh vẽ (phép chiếu chữ nhật) ---------- */
  const W = 792, H = 396;
  const px = (lon, lat) => [((lon + 180) * 2.2).toFixed(1), ((80 - lat) * 2.6).toFixed(1)];
  /* [châu lục, đường viền]: na Bắc Mỹ, sa Nam Mỹ, eu châu Âu, af châu Phi, as châu Á, oc châu Đại Dương */
  const LAND = [
    ["na", [[-168,65],[-140,70],[-95,72],[-80,63],[-60,55],[-55,47],[-70,42],[-76,35],[-81,25],[-90,29],[-97,26],[-97,18],[-88,15],[-83,9],[-79,8],[-92,15],[-105,20],[-112,29],[-117,33],[-124,40],[-125,49],[-135,58],[-150,60],[-165,60]]],
    ["na", [[-50,82],[-25,80],[-20,70],[-42,60],[-55,65],[-60,76]]],
    ["sa", [[-79,8],[-60,10],[-50,0],[-35,-6],[-40,-22],[-48,-28],[-58,-38],[-65,-42],[-68,-54],[-73,-50],[-72,-40],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-78,2]]],
    ["as", [[26,40],[36,36],[35,31],[44,13],[52,16],[57,25],[62,25],[67,24],[73,18],[77,8],[80,15],[88,22],[92,22],[98,16],[100,6],[103,1],[104,3],[101,8],[100,13],[103,9],[105,10],[109,12],[108,21],[117,24],[122,30],[121,37],[126,38],[129,35],[130,42],[141,47],[143,59],[160,61],[170,66],[180,68],[180,72],[140,73],[110,77],[80,73],[60,70],[45,68],[40,67],[45,55],[40,45],[30,42]]],
    ["eu", [[-10,36],[-9,43],[-2,44],[-5,48],[2,51],[8,54],[10,58],[5,60],[10,64],[18,70],[30,71],[40,67],[45,55],[40,45],[28,41],[26,38],[22,37],[19,42],[13,45],[16,40],[12,38],[8,44],[3,43],[0,39],[-5,36]]],
    ["eu", [[-5,50],[1,51],[2,53],[-1,55],[-2,58],[-5,58],[-4,54],[-5,52]]], ["eu", [[-10,51.5],[-6,52],[-6,55],[-8,55.3],[-10,54]]],
    ["af", [[-17,21],[-10,30],[-6,35],[10,37],[20,32],[32,31],[35,28],[43,12],[51,12],[42,-2],[40,-15],[35,-24],[27,-34],[19,-35],[15,-27],[12,-15],[13,-5],[9,4],[-5,5],[-13,8],[-17,14]]],
    ["af", [[44,-25],[50,-15],[49,-12],[44,-17]]],
    ["as", [[130,31],[135,34],[140,35],[141,39],[142,43],[145,44],[141,45],[139,40],[136,36],[131,34]]],
    ["as", [[95,5],[98,4],[106,-6],[101,-3]]], ["as", [[109,1],[117,7],[119,1],[116,-4],[110,-3]]],
    ["oc", [[131,-1],[141,-3],[150,-10],[141,-9]]],
    ["oc", [[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-26],[151,-34],[146,-39],[138,-35],[131,-31],[115,-34],[113,-26]]],
    ["oc", [[172,-35],[178,-38],[174,-41],[167,-46],[170,-45]]]
  ].map(([k, poly]) => [k, "M" + poly.map(p => px(p[0], p[1]).join(" ")).join(" L") + " Z"]);
  const ANTARCTICA = "M40 396 L48 372 Q90 362 130 370 Q170 360 215 368 Q260 358 300 366 Q350 356 395 364 Q445 355 490 365 Q540 357 585 366 Q630 358 675 368 Q715 362 752 372 L760 396 Z";
  /* Trang trí: [x, y, emoji, cỡ chữ, lớp chuyển động] – đặt tránh các lá cờ */
  const DECO = [
    [80, 52, "🐻", 18], [158, 48, "🌲", 13], [44, 70, "🌲", 12], [200, 66, "🦌", 15], [252, 74, "🗽", 15], [194, 118, "🍔", 13], [148, 135, "🌵", 14],
    [315, 30, "🐻‍❄️", 16],
    [292, 222, "🌴", 13], [282, 243, "⚽", 11], [289, 322, "🦜", 14], [248, 332, "🐸", 11],
    [482, 52, "🏰", 14], [372, 92, "🥐", 10],
    [403, 197, "🦁", 18], [452, 176, "🦒", 17], [398, 152, "🐪", 14], [472, 256, "🦓", 15], [414, 266, "🐘", 18],
    [560, 54, "🪆", 14], [632, 52, "🌲", 12], [700, 58, "🌲", 12], [614, 100, "🏯", 15], [690, 152, "🐼", 17], [584, 176, "🐅", 15], [525, 95, "🐫", 13],
    [749, 264, "🦘", 16], [700, 290, "🐨", 13],
    [318, 384, "🐧", 16], [338, 386, "🐧", 13], [568, 382, "🐧", 15], [210, 383, "🦭", 12],
    [330, 205, "🐋", 20, "jr-bob"], [86, 248, "🐬", 15, "jr-bob"], [536, 312, "🐳", 18, "jr-bob"], [770, 205, "🐬", 13, "jr-bob"],
    [330, 118, "⛵", 15, "jr-bob"], [338, 328, "🚢", 18, "jr-bob"], [640, 330, "🛳️", 15, "jr-bob"],
    [655, 24, "✈️", 15, "jr-fly"], [430, 352, "✈️", 13, "jr-fly"],
    [742, 98, "🍣", 11], [760, 170, "🐟", 10], [120, 320, "🐟", 10], [22, 160, "🐋", 14, "jr-bob"], [400, 16, "🦭", 11]
  ];
  const LABELS = [
    [128, 122, "North America"], [250, 206, "South America"], [432, 40, "Europe"], [442, 232, "Africa"],
    [602, 76, "Asia"], [712, 258, "Australia"], [452, 387, "Antarctica"]
  ];
  const OCEANS = [
    [520, 16, "Arctic Ocean"], [60, 196, "Pacific Ocean", 28], [748, 140, "Pacific Ocean", 62],
    [334, 172, "Atlantic Ocean", -62], [586, 268, "Indian Ocean", 12]
  ];
  const WAVES = [[40,110],[250,170],[360,250],[520,200],[620,290],[700,190],[150,280],[480,330],[90,150],[740,345],[230,350],[560,240]];

  function map() {
    const d = DATA(), p = prog(), cur = currentIdx();
    const pts = d.map(c => px(c.lon, c.lat).map(Number));
    const route = pts.slice(1).map((b, i) => {
      const a = pts[i], mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 30;
      return `<path class="jr-route${p[d[i].id] ? " done" : ""}" d="M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}"/>`;
    }).join("");
    const pins = d.map((c, i) => {
      const [x, y] = pts[i], done = p[c.id], open = unlocked(i);
      const cls = "jr-pin" + (done ? " done" : "") + (open ? "" : " locked") + (i === cur ? " cur" : "");
      return `<g class="${cls}" ${open ? `data-jr="open:${c.id}" tabindex="0" role="button"` : ""} aria-label="${esc(c.country)}${open ? "" : " (chưa mở)"}">
        <title>${esc(c.flag + " " + c.country + " – " + c.title)}</title>
        <circle class="jr-pin-ring" cx="${x}" cy="${y}" r="11"/>
        <text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="12">${open ? c.flag : "🔒"}</text>
        ${done ? `<text class="jr-pin-stars" x="${x}" y="${y + 21}" text-anchor="middle" font-size="7.5">${stars(done.stars)}</text>` : ""}
      </g>`;
    }).join("");
    const [bx, by] = pts[cur] || [0, 0];
    const me = buddySvg("jr-map-buddy", `x="${bx - 18}" y="${by - 50}" width="36" height="36"`);
    const txt = (arr, cls) => arr.map(([x, y, t, r]) => `<text class="${cls}" x="${x}" y="${y}" text-anchor="middle"${r ? ` transform="rotate(${r} ${x} ${y})"` : ""}>${t}</text>`).join("");
    const deco = DECO.map(([x, y, e, s, c]) => `<text${c ? ` class="${c}"` : ""} x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-size="${Math.round(s * 1.3)}">${e}</text>`).join("");
    return `<svg class="jr-map" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bản đồ hành trình">
      <rect class="jr-sea" x="0" y="0" width="${W}" height="${H}" rx="18"/>
      <g class="jr-waves">${WAVES.map(([x, y]) => `<path d="M${x} ${y} q4 -4 8 0 t8 0"/>`).join("")}</g>
      <line class="jr-equator" x1="0" y1="208" x2="${W}" y2="208"/>
      <g class="jr-halo">${LAND.map(([, dd]) => `<path d="${dd}"/>`).join("")}<path d="${ANTARCTICA}"/></g>
      <g class="jr-land">${LAND.map(([k, dd]) => `<path class="jr-c-${k}" d="${dd}"/>`).join("")}<path class="jr-c-an" d="${ANTARCTICA}"/></g>
      ${txt(OCEANS, "jr-ocean")}
      <g class="jr-deco" aria-hidden="true">${deco}</g>
      ${txt(LABELS, "jr-cont")}
      ${route}${pins}${me}
    </svg>`;
  }

  function home() {
    const d = DATA(), p = prog();
    const done = d.filter(c => p[c.id]).length, starSum = d.reduce((s, c) => s + (p[c.id] ? p[c.id].stars : 0), 0);
    const cards = d.map((c, i) => {
      const r = p[c.id], open = unlocked(i);
      return `<button class="jr-card${r ? " done" : ""}" ${open ? `data-jr="open:${c.id}"` : "disabled"}>
        <span class="jr-card-flag">${open ? c.flag : "🔒"}</span>
        <span class="jr-card-body"><strong>${esc(c.country)} · ${esc(c.city)}</strong><span>${esc(c.title)}</span><small>${esc(c.skill)}</small></span>
        <span class="jr-card-st">${r ? `<span class="jr-stars">${stars(r.stars)}</span>` : open ? "Bắt đầu →" : "Chưa mở"}</span>
      </button>`;
    }).join("");
    root().innerHTML = `
      <div class="page-head"><div><h1>🌍 Hành trình khám phá thế giới</h1>
        <p class="muted">Cùng ${esc(buddyName())} du lịch vòng quanh thế giới. Ở mỗi nước, bạn hoá thân vào một vai và chọn câu trả lời tiếng Anh phù hợp nhất để hoàn thành cuộc hội thoại.</p></div></div>
      <div class="jr-summary">
        <div class="jr-passport">${buddySvg("jr-pass-buddy")}<div><strong>Hộ chiếu của ${esc(buddyName())}</strong><span>${done}/${d.length} nước • ${starSum}/${d.length * 3} ★</span>
          <div class="jr-stamps">${d.map(c => `<span class="jr-stamp${p[c.id] ? " on" : ""}" title="${esc(c.country)}">${c.flag}</span>`).join("")}</div></div></div>
      </div>
      <div class="jr-map-wrap">${map()}</div>
      <p class="muted jr-hint">Bấm vào lá cờ trên bản đồ hoặc chọn bên dưới. Hoàn thành một nước để mở khoá nước tiếp theo. Mỗi nước hoàn thành được cộng XP (mỗi ngày một lần).</p>
      <div class="jr-cards">${cards}</div>`;
  }

  /* ---------- Màn chơi ---------- */
  let G = null; // { c, i, pts, tries, wrong:Set, picked, order, log:[] }

  function stage(c) {
    const SC = window.FCEJourneyScene; if (!SC) return "";
    return SC.scene(c, { mood: G.mood, speaker: G.speaker, buddy: (x, y, w, h) => buddySvg("jr-sc-buddy nobg", `x="${x}" y="${y}" width="${w}" height="${h}"`) });
  }
  const npcFace = () => (window.FCEJourneyScene ? window.FCEJourneyScene.face(G.c.npc.look, "jr-npc-face") : G.c.npc.ic);

  function start(id) {
    const c = DATA().find(x => x.id === id); if (!c) return;
    G = { c, i: -1, pts: 0, tries: 0, wrong: new Set(), picked: null, order: [], log: [], mood: "neutral", speaker: null };
    render();
  }
  function nextTurn() {
    const c = G.c; G.i++; G.tries = 0; G.wrong = new Set(); G.picked = null;
    if (G.i >= c.turns.length) return finish();
    const t = c.turns[G.i];
    G.order = shuffle(t.opts.map((_, k) => k));
    G.log.push({ who: "npc", t: t.npc, vi: t.vi });
    G.mood = "talk"; G.speaker = "npc";
    render();
    if (auto()) say(t.npc, "npc");
  }
  function choose(k) {
    const t = G.c.turns[G.i], o = t.opts[k];
    if (G.picked != null || G.wrong.has(k)) return;
    if (o.s === 0) { G.wrong.add(k); G.tries++; G.fb = { cls: "bad", o }; G.mood = "confused"; G.speaker = "npc"; render(); return; }
    G.pts += G.tries === 0 ? o.s : Math.max(0, o.s - 1);
    G.picked = k; G.fb = { cls: o.s === 2 ? "good" : "ok", o, best: o.s === 2 ? null : t.opts.find(x => x.s === 2).t };
    G.log.push({ who: "me", t: o.t });
    G.mood = o.s === 2 ? "happy" : "neutral"; G.speaker = "me";
    render();
    if (auto()) say(o.t, "me"); // đọc câu trả lời bạn đã chọn (câu sai không đọc để tránh nghe nhầm mẫu sai)
  }
  function finish() {
    const c = G.c, max = c.turns.length * 2;
    const st = G.pts >= max - 1 ? 3 : G.pts >= Math.ceil(max * 0.6) ? 2 : 1;
    const p = prog(), r = p[c.id] || { stars: 0, best: 0, plays: 0 };
    const first = !p[c.id];
    r.stars = Math.max(r.stars, st); r.best = Math.max(r.best, G.pts); r.plays++; r.last = new Date().toISOString().slice(0, 10);
    p[c.id] = r; set("journey", p);
    let xp = 0;
    if (window.FCELevel) xp = window.FCELevel.add(5 + st * 5, "journey:" + c.id) || 0;
    G.end = { st, xp, first };
    G.log.push({ who: "npc", t: c.end.npc, vi: c.end.vi });
    G.mood = "happy"; G.speaker = "npc";
    render();
    if (auto()) say(c.end.npc, "npc");
  }

  function msg(m, idx) {
    if (m.who === "npc") return `<div class="jr-msg npc"><span class="jr-ava jr-npc-ava">${npcFace()}</span>
      <div class="jr-bub"><div class="jr-who">${esc(G.c.npc.name)}</div><div class="jr-en">${esc(m.t)}</div><div class="jr-vi">${esc(m.vi)}</div>
      <div class="jr-tools"><button class="jr-mini" data-jr="say:${idx}" title="Nghe lại">🔊</button><button class="jr-mini" data-jr="vi">Dịch</button></div></div></div>`;
    return `<div class="jr-msg me"><div class="jr-bub"><div class="jr-who">${esc(buddyName())}</div><div class="jr-en">${esc(m.t)}</div>
      <div class="jr-tools"><button class="jr-mini" data-jr="say:${idx}" title="Nghe câu của bạn">🔊</button></div></div><span class="jr-ava">${buddySvg("jr-me-ava")}</span></div>`;
  }

  function render() {
    const el = root(); if (!el) return;
    if (!G) return home();
    const c = G.c, n = c.turns.length;
    const top = `<div class="jr-top"><button class="btn btn-ghost btn-sm" data-jr="map">← Bản đồ</button>
      <div class="jr-top-t">${c.flag} <strong>${esc(c.title)}</strong></div>
      <span class="jr-top-btns">${voiceBtn()}<button class="btn btn-ghost btn-sm" data-jr="auto" aria-pressed="${auto()}">${auto() ? "🔊 Tự đọc: Bật" : "🔇 Tự đọc: Tắt"}</button></span></div>`;
    const left = `<div class="jr-left"><div class="jr-scene-wrap">${stage(c)}</div>
      <div class="jr-cap"><span>📍 ${esc(c.city)}, ${esc(c.country)}</span><span>🎭 ${esc(buddyName())}: ${esc(c.role)}</span><span>🗣️ ${esc(c.npc.name)}: ${esc(c.npc.role)}</span></div></div>`;
    const wrap = right => `<div class="jr-game">${top}<div class="jr-play">${left}<div class="jr-right">${right}</div></div></div>`;
    if (G.i < 0) {
      el.innerHTML = wrap(`
        <div class="jr-intro jr-box"><h3>${c.flag} ${esc(c.title)}</h3>
          <p>${esc(c.intro)}</p>
          <ul class="jr-roles"><li>🎭 <strong>Vai của bạn:</strong> ${esc(c.role)} – ${esc(buddyName())}</li>
          <li>${c.npc.ic} <strong>Nói chuyện với:</strong> ${esc(c.npc.name)} (${esc(c.npc.role)})</li>
          <li>🎯 <strong>Kỹ năng:</strong> ${esc(c.skill)}</li></ul>
          <p class="muted">Có ${n} lượt hội thoại. Chọn câu tự nhiên và lịch sự nhất. Mẹo: sau khi chọn, bấm 🔊 và đọc to theo để luyện Speaking.</p>
          <button class="btn btn-primary" data-jr="go">Bắt đầu hội thoại ✈️</button>
        </div>`);
      return;
    }
    const dots = `<div class="jr-dots">${c.turns.map((_, k) => `<span class="${k < G.i || (k === G.i && (G.picked != null || G.end)) ? "on" : k === G.i ? "cur" : ""}"></span>`).join("")}</div>`;
    const log = `<div class="jr-chat" id="jrChat">${G.log.map(msg).join("")}</div>`;
    let bottom = "";
    if (G.end) {
      const max = n * 2;
      bottom = `<div class="jr-end jr-box">
        <div class="jr-end-stars">${stars(G.end.st)}</div>
        <h2>${G.end.st === 3 ? "Xuất sắc!" : G.end.st === 2 ? "Làm tốt lắm!" : "Hoàn thành!"} ${c.flag}</h2>
        <p>Điểm hội thoại: <strong>${G.pts}/${max}</strong>${G.end.xp ? ` • +${Math.round(G.end.xp)} XP` : ""}${G.end.first ? ` • Đã đóng dấu hộ chiếu ${esc(c.country)}!` : ""}</p>
        ${G.end.st < 3 ? `<p class="muted">Chơi lại để chọn được câu tự nhiên nhất ngay từ lần đầu và đạt 3 sao.</p>` : ""}
        <div class="jr-end-btns"><button class="btn btn-ghost" data-jr="again">↺ Chơi lại</button><button class="btn btn-ghost" data-jr="map">🗺️ Về bản đồ</button>
        ${nextId() ? `<button class="btn btn-primary" data-jr="open:${nextId()}">Nước tiếp theo →</button>` : ""}</div></div>`;
    } else {
      const t = c.turns[G.i];
      const opts = G.order.map(k => {
        const o = t.opts[k], wrong = G.wrong.has(k), chosen = G.picked === k;
        return `<button class="jr-opt${wrong ? " wrong" : ""}${chosen ? " chosen" : ""}" data-jr="pick:${k}" ${wrong || G.picked != null ? "disabled" : ""}>${esc(o.t)}</button>`;
      }).join("");
      const fb = G.fb && (G.picked != null || G.fb.cls === "bad") ? `<div class="jr-fb ${G.fb.cls}">
          <strong>${G.fb.cls === "good" ? "✅ Rất tự nhiên!" : G.fb.cls === "ok" ? "🙂 Chấp nhận được" : "❌ Chưa ổn – thử câu khác nhé"}</strong> ${esc(G.fb.o.fb)}
          ${G.fb.best ? `<div class="jr-best">Câu hay hơn: <em>${esc(G.fb.best)}</em></div>` : ""}</div>` : "";
      bottom = `<div class="jr-turn jr-box"><div class="jr-turn-h">Lượt ${G.i + 1}/${n} – ${esc(buddyName())} sẽ nói:</div>
        <div class="jr-opts">${opts}</div>${fb}
        ${G.picked != null ? `<div class="jr-next"><button class="btn btn-primary" data-jr="next">${G.i + 1 < n ? "Tiếp tục →" : "Kết thúc hội thoại"}</button></div>` : ""}</div>`;
    }
    el.innerHTML = wrap(`${dots}${log}${bottom}`);
    const ch = document.getElementById("jrChat"); if (ch) ch.scrollTop = ch.scrollHeight;
  }
  function nextId() {
    const d = DATA(), i = d.findIndex(x => x.id === G.c.id), nx = d[i + 1];
    return nx && unlocked(i + 1) ? nx.id : null;
  }

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-jr]"); if (!b || !root() || !root().contains(b)) return;
    const [act, arg] = b.dataset.jr.split(":");
    if (act === "open") start(arg);
    else if (act === "map") { G = null; if (window.FCESpeak) window.FCESpeak.stop(); home(); }
    else if (act === "go") nextTurn();
    else if (act === "pick") choose(Number(arg));
    else if (act === "next") { G.fb = null; nextTurn(); }
    else if (act === "again") start(G.c.id);
    else if (act === "auto") { set("journeyAuto", !auto()); if (!auto() && window.FCESpeak) window.FCESpeak.stop(); render(); }
    else if (act === "say") { const m = G && G.log[Number(arg)]; if (m) say(m.t, m.who); }
    else if (act === "myvoice") { set("journeyVoice", myVoice() === "m" ? "f" : "m"); render(); say("Hi! This is my voice.", "me"); }
    else if (act === "vi") b.closest(".jr-msg").classList.toggle("show-vi");
    if (act === "open" || act === "map" || act === "go" || act === "again") { const m = document.querySelector(".content"); if (m) m.scrollTop = 0; window.scrollTo(0, 0); }
  });
  document.addEventListener("keydown", e => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".jr-pin[data-jr]")) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
  });

  window.FCEJourney = { render: () => { G = null; home(); } };
})();
