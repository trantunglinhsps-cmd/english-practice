/* Hành trình khám phá thế giới – vẽ khung cảnh minh hoạ tình huống (SVG, không dùng ảnh ngoài).
   scene(c, st): c = một nước trong FCE_JOURNEY (dùng c.set, c.npc.look), st = { mood, speaker, buddy(x,y,w,h) }.
   mood của nhân vật: neutral | talk | happy | confused. speaker: "npc" | "me" | null (ai đang nói – hiện bong bóng). */
(function () {
  "use strict";
  const INK = "#1f2937";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* Làm sáng / tối một màu hex */
  function shade(hex, f) {
    const n = parseInt(String(hex).replace("#", ""), 16); if (isNaN(n)) return hex;
    const ch = s => { const v = (n >> s) & 255; return Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))); };
    return "#" + [16, 8, 0].map(s => ch(s).toString(16).padStart(2, "0")).join("");
  }

  /* ---------- Nhân vật người (toạ độ riêng 120 x 220, đầu ở (60,58)) ---------- */
  function person(L, mood) {
    L = Object.assign({ skin: "#f1c9a5", hair: "short", hc: "#2b2b2b", shirt: "#3b82f6", hat: "none" }, L || {});
    const sk = L.skin, hc = L.hc, sh = L.shirt, dk = shade(sh, -0.25);
    const scarf = L.hat === "scarf";
    let back = "", front = "";
    if (!scarf) {
      if (L.hair === "long") back = `<rect x="27" y="36" width="66" height="84" rx="30" fill="${hc}"/>`;
      const top = `<path d="M29 58 Q27 24 60 24 Q93 24 91 58 Q86 38 60 38 Q36 38 29 58 Z" fill="${hc}"/>`;
      if (L.hair === "short" || L.hair === "long") front = top;
      else if (L.hair === "bun") front = top + `<circle cx="60" cy="22" r="12" fill="${hc}"/>`;
      else if (L.hair === "curly") front = [[34, 40], [44, 32], [55, 29], [66, 29], [77, 32], [86, 40], [31, 52], [89, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${hc}"/>`).join("");
    }
    const eyes = {
      happy: `<path d="M44 61 q5 -6 10 0 M66 61 q5 -6 10 0" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
      confused: `<circle cx="49" cy="61" r="4.2" fill="${INK}"/><circle cx="71" cy="61" r="4.2" fill="${INK}"/><circle cx="50.4" cy="59.6" r="1.4" fill="#fff"/><circle cx="72.4" cy="59.6" r="1.4" fill="#fff"/>
        <path d="M42 51 L54 47 M78 51 L66 47" stroke="${shade(hc, 0.1)}" stroke-width="2.6" stroke-linecap="round"/>`
    }[mood] || `<ellipse cx="49" cy="61" rx="3.3" ry="4.2" fill="${INK}"/><ellipse cx="71" cy="61" rx="3.3" ry="4.2" fill="${INK}"/><circle cx="50.3" cy="59.4" r="1.3" fill="#fff"/><circle cx="72.3" cy="59.4" r="1.3" fill="#fff"/>
        <path d="M43 50 q6 -3 12 0 M65 50 q6 -3 12 0" fill="none" stroke="${shade(hc, 0.1)}" stroke-width="2.2" stroke-linecap="round"/>`;
    const mouth = {
      talk: `<ellipse cx="60" cy="76" rx="5.5" ry="4.5" fill="#7f1d1d"/><ellipse cx="60" cy="78" rx="3" ry="1.6" fill="#f87171"/>`,
      happy: `<path d="M50 72 Q60 86 70 72 Z" fill="#7f1d1d"/><path d="M53 73 h14" stroke="#fff" stroke-width="2"/>`,
      confused: `<path d="M53 78 q3.5 -3 7 0 q3.5 3 7 0" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`
    }[mood] || `<path d="M53 74 q7 5 14 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
    const hats = {
      cap: `<path d="M30 46 Q30 20 60 20 Q90 20 90 46 Z" fill="${dk}"/><rect x="56" y="40" width="44" height="7" rx="3.5" fill="${shade(dk, -0.2)}"/><circle cx="60" cy="21" r="3" fill="${shade(dk, -0.2)}"/>`,
      chef: `<rect x="36" y="14" width="48" height="28" rx="6" fill="#fff" stroke="#e2e8f0"/><circle cx="42" cy="16" r="12" fill="#fff"/><circle cx="60" cy="9" r="14" fill="#fff"/><circle cx="78" cy="16" r="12" fill="#fff"/><rect x="33" y="34" width="54" height="11" rx="3" fill="#f1f5f9" stroke="#e2e8f0"/>`,
      safari: `<ellipse cx="60" cy="38" rx="46" ry="8" fill="#c9a66b"/><path d="M36 38 Q38 12 60 12 Q82 12 84 38 Z" fill="#d6b77f"/><rect x="36" y="31" width="48" height="6" fill="#8b5e34"/>`,
      straw: `<ellipse cx="60" cy="36" rx="52" ry="10" fill="#eab308"/><path d="M38 36 Q40 14 60 14 Q80 14 82 36 Z" fill="#facc15"/><rect x="38" y="29" width="44" height="6" fill="#dc2626"/>`,
      beanie: `<path d="M28 52 Q28 18 60 18 Q92 18 92 52 Z" fill="${sh}"/><rect x="26" y="44" width="68" height="11" rx="5.5" fill="${shade(sh, 0.35)}"/><circle cx="60" cy="16" r="7" fill="#fff"/>`
    };
    const scarfBack = scarf ? `<path d="M22 70 Q20 20 60 20 Q100 20 98 70 Q98 112 60 116 Q22 112 22 70 Z" fill="${sh}"/>` : "";
    const scarfFront = scarf ? `<path d="M30 58 Q30 30 60 30 Q90 30 90 58 Q84 40 60 40 Q36 40 30 58 Z" fill="${shade(sh, 0.15)}"/>` : "";
    return `
      <ellipse cx="60" cy="219" rx="40" ry="6" fill="#000" opacity=".12"/>
      <rect x="42" y="168" width="15" height="48" rx="6" fill="#334155"/><rect x="63" y="168" width="15" height="48" rx="6" fill="#334155"/>
      <ellipse cx="48" cy="216" rx="11" ry="5" fill="${INK}"/><ellipse cx="72" cy="216" rx="11" ry="5" fill="${INK}"/>
      ${back}${scarfBack}
      <rect x="18" y="106" width="16" height="58" rx="8" fill="${dk}"/><rect x="86" y="106" width="16" height="58" rx="8" fill="${dk}"/>
      <circle cx="26" cy="166" r="7" fill="${sk}"/><circle cx="94" cy="166" r="7" fill="${sk}"/>
      <rect x="28" y="98" width="64" height="80" rx="20" fill="${sh}"/>
      <path d="M50 99 L60 112 L70 99 Z" fill="${shade(sh, 0.4)}"/>
      <rect x="52" y="82" width="16" height="20" rx="5" fill="${shade(sk, -0.08)}"/>
      ${scarf ? "" : `<circle cx="30" cy="62" r="6" fill="${sk}"/><circle cx="90" cy="62" r="6" fill="${sk}"/>`}
      <circle cx="60" cy="58" r="30" fill="${sk}"/>
      ${front}${scarfFront}
      ${L.beard ? `<path d="M31 62 Q33 94 60 94 Q87 94 89 62 Q82 82 60 82 Q38 82 31 62 Z" fill="${hc}"/>` : ""}
      <ellipse cx="41" cy="70" rx="5.5" ry="3.2" fill="#f87171" opacity=".35"/><ellipse cx="79" cy="70" rx="5.5" ry="3.2" fill="#f87171" opacity=".35"/>
      ${eyes}${mouth}
      ${L.mo ? `<path d="M49 71 q5.5 -5 11 -1 q5.5 -4 11 1 q-5 4 -11 1 q-6 3 -11 -1 Z" fill="${hc}"/>` : ""}
      ${L.glasses ? `<g fill="none" stroke="${INK}" stroke-width="2"><circle cx="49" cy="61" r="8.5"/><circle cx="71" cy="61" r="8.5"/><path d="M57.5 61 h5"/></g>` : ""}
      ${hats[L.hat] || ""}`;
  }
  /* Ảnh đại diện tròn (chỉ phần đầu) cho khung chat */
  function face(L, cls) {
    return `<svg class="${cls || ""}" viewBox="16 0 88 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="60" cy="50" r="44" fill="#fef3c7"/>${person(L, "neutral")}</svg>`;
  }

  /* ---------- Khung cảnh 400 x 360 ---------- */
  function bubble(x, y, txt, dir) {
    const tail = dir === "left" ? `M${x + 8} ${y + 34} l-8 12 l18 -10 Z` : `M${x + 44} ${y + 34} l10 12 l-20 -10 Z`;
    return `<g class="jr-sc-bub"><path d="${tail}" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/><rect x="${x}" y="${y}" width="56" height="38" rx="14" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/><text x="${x + 28}" y="${y + 26}" text-anchor="middle" font-size="20">${txt}</text></g>`;
  }
  function windowBox(S) {
    return `<rect x="26" y="28" width="134" height="104" rx="8" fill="${S.sky || "#bae6fd"}" stroke="#fff" stroke-width="7"/>
      <text x="93" y="104" text-anchor="middle" font-size="58">${S.lm || ""}</text>
      <line x1="93" y1="28" x2="93" y2="132" stroke="#fff" stroke-width="4" opacity=".7"/><rect x="20" y="132" width="146" height="9" rx="3" fill="${shade(S.wall || "#e2e8f0", -0.18)}"/>`;
  }
  function scene(c, st) {
    const S = Object.assign({ type: "outdoor", props: [] }, c.set || {}), L = (c.npc && c.npc.look) || {};
    st = st || {};
    const mood = st.mood || "neutral", T = S.type;
    const indoorish = T === "counter" || T === "indoor" || T === "table";
    let bg = "", mid = "", fg = "";
    const props = S.props || [];
    if (!indoorish) {
      bg = `<rect width="400" height="360" fill="${S.sky || "#bae6fd"}"/>
        <circle cx="350" cy="52" r="24" fill="#fde047" opacity=".9"/>
        <g fill="#fff" opacity=".85"><ellipse cx="80" cy="56" rx="34" ry="12"/><ellipse cx="104" cy="48" rx="22" ry="12"/><ellipse cx="250" cy="34" rx="26" ry="9"/></g>
        ${S.sea ? `<rect y="176" width="400" height="62" fill="#60a5fa"/><path d="M0 196 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" fill="none" stroke="#bfdbfe" stroke-width="3"/>` : ""}
        <text x="200" y="${S.sea ? 196 : 222}" text-anchor="middle" font-size="112">${S.lm || ""}</text>
        <rect y="${S.sea ? 232 : 226}" width="400" height="140" fill="${S.ground || "#bbf7d0"}"/>
        <path d="M0 ${S.sea ? 232 : 226} h400" stroke="${shade(S.ground || "#bbf7d0", -0.12)}" stroke-width="3"/>`;
      if (T === "market") {
        const stripes = Array.from({ length: 7 }, (_, i) => `<rect x="${214 + i * 27}" y="96" width="27" height="30" fill="${i % 2 ? "#fff" : "#ef4444"}"/><circle cx="${227.5 + i * 27}" cy="126" r="13.5" fill="${i % 2 ? "#fff" : "#ef4444"}"/>`).join("");
        bg += `<rect x="218" y="100" width="8" height="170" fill="#92400e"/><rect x="390" y="100" width="8" height="170" fill="#92400e"/>${stripes}`;
        fg = `<rect x="206" y="262" width="194" height="16" rx="4" fill="#b45309"/><rect x="214" y="278" width="178" height="60" fill="#d97706"/>
          ${props.map((p, i) => `<text x="${246 + i * 52}" y="264" text-anchor="middle" font-size="34">${p}</text>`).join("")}`;
      } else if (props[0]) {
        fg = `<text x="200" y="338" text-anchor="middle" font-size="46">${props[0]}</text>`;
      }
    } else {
      const wall = S.wall || "#e2e8f0";
      bg = `<rect width="400" height="360" fill="${wall}"/>
        <rect y="0" width="400" height="10" fill="${shade(wall, -0.1)}"/>
        <rect y="244" width="400" height="120" fill="#e9d5b7"/>
        <g stroke="#d6bf9a" stroke-width="2">${[270, 300, 330].map(y => `<line x1="0" y1="${y}" x2="400" y2="${y}"/>`).join("")}</g>
        <rect y="238" width="400" height="8" fill="${shade(wall, -0.22)}"/>
        ${windowBox(Object.assign({}, S, { sky: S.sky || "#bae6fd" }))}`;
      if (T === "counter") {
        bg += S.sign ? `<rect x="206" y="24" width="176" height="40" rx="8" fill="#1e293b"/><text x="294" y="51" text-anchor="middle" font-size="${S.sign.length > 12 ? 13 : 16}" font-weight="700" letter-spacing="1" fill="#fff" font-family="Arial, sans-serif">${esc(S.sign)}</text>` : "";
        fg = `<rect x="196" y="236" width="204" height="16" rx="4" fill="#64748b"/><rect x="204" y="252" width="196" height="96" fill="#94a3b8"/>
          <rect x="220" y="268" width="164" height="58" rx="6" fill="#cbd5e1" opacity=".55"/>
          ${props.map((p, i) => `<text x="${240 + i * 50}" y="240" text-anchor="middle" font-size="32">${p}</text>`).join("")}`;
      } else if (T === "indoor") {
        bg += props.map((p, i) => `<rect x="${214 + i * 92}" y="40" width="76" height="70" rx="4" fill="#fff" stroke="#b45309" stroke-width="5"/><text x="${252 + i * 92}" y="92" text-anchor="middle" font-size="40">${p}</text>`).join("");
      } else if (T === "table") {
        bg += `<line x1="290" y1="0" x2="290" y2="40" stroke="#475569" stroke-width="2"/><path d="M266 40 h48 l-8 18 h-32 Z" fill="#f59e0b"/><ellipse cx="290" cy="60" rx="10" ry="4" fill="#fde68a"/>
          <rect x="6" y="186" width="30" height="150" rx="10" fill="#a16207"/><rect x="364" y="186" width="30" height="150" rx="10" fill="#a16207"/>`;
        fg = `<rect x="118" y="266" width="196" height="14" rx="6" fill="#92400e"/><rect x="134" y="280" width="12" height="70" fill="#78350f"/><rect x="286" y="280" width="12" height="70" fill="#78350f"/>
          ${props.map((p, i) => `<text x="${178 + i * 64}" y="268" text-anchor="middle" font-size="32">${p}</text>`).join("")}`;
      }
    }
    const npcY = T === "counter" ? 96 : T === "table" ? 112 : 120;
    const meY = T === "table" ? 146 : 166;
    mid = `<g class="jr-sc-npc" transform="translate(262 ${npcY})">${person(L, mood)}</g>
      <ellipse cx="102" cy="${meY + 166}" rx="54" ry="7" fill="#000" opacity=".12"/>
      <g class="jr-sc-me">${st.buddy ? st.buddy(14, meY, 176, 176) : ""}</g>`;
    let bub = "";
    if (st.speaker === "npc") bub = bubble(328, npcY - 30, mood === "confused" ? "❓" : "💬", "left");
    else if (st.speaker === "me") bub = bubble(150, meY - 22, mood === "happy" ? "😊" : "💬", "left");
    return `<svg class="jr-scene" viewBox="0 0 400 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(c.title)}">${bg}${mid}${fg}${bub}</svg>`;
  }

  window.FCEJourneyScene = { scene, person, face };
})();
