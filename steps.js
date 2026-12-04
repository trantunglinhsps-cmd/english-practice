/* FCE Practice AI – tiện ích dùng chung cho các phần học từng câu:
   - Thanh tiến độ dạng ô số (bấm để xem lại câu đã làm).
   - Khoá phím Enter ngay sau khi chấm, để cùng một lần bấm Enter (giữ phím lâu, bộ gõ tiếng Việt gửi Enter hai lần…)
     không bị tính luôn là "sang câu tiếp" khiến phần kết quả biến mất. */
(function () {
  "use strict";
  let lockedAt = 0, enterDown = false, released = true;
  document.addEventListener("keydown", e => { if (e.key === "Enter") enterDown = true; }, true);
  document.addEventListener("keyup", e => { if (e.key === "Enter") { enterDown = false; released = true; } }, true);
  window.addEventListener("blur", () => { enterDown = false; released = true; });

  const LABEL = { ok: "đúng", half: "gần đúng", bad: "sai", skip: "bỏ qua" };

  window.FCESteps = {
    /* statuses: mảng trạng thái từng câu ("ok" | "half" | "bad" | "skip" | "" chưa làm)
       cur: câu đang xem; attr: thuộc tính sự kiện của module ("data-d", "data-v", "data-w").
       Được bấm vào câu đã làm và câu kế tiếp chưa làm đầu tiên. */
    html(statuses, cur, attr, word) {
      word = word || "Câu";
      let reach = 0;
      statuses.forEach((s, k) => { if (s) reach = Math.max(reach, k + 1); });
      reach = Math.max(reach, cur);
      const done = statuses.filter(Boolean).length;
      return `<div class="steps-wrap"><div class="steps-meta muted sm">Đã làm ${done}/${statuses.length}</div><div class="steps">${statuses.map((s, k) => {
        const can = k <= reach && k !== cur;
        return `<button type="button" class="step${s ? " s-" + s : ""}${k === cur ? " cur" : ""}" ${attr}="goto" data-k="${k}" ${can ? "" : "disabled"} title="${word} ${k + 1}${s ? ": " + LABEL[s] : ""}">${k + 1}</button>`;
      }).join("")}</div></div>`;
    },
    /* Gọi ngay sau khi chấm một câu. */
    lock() { lockedAt = Date.now(); released = !enterDown; },
    /* true nếu thao tác "sang câu tiếp" đến từ bàn phím khi phím Enter dùng để chấm chưa được nhả,
       hoặc quá sớm sau khi chấm (bộ gõ gửi Enter hai lần). Bấm chuột luôn được. */
    blocked(e) {
      const fromKey = !e || e.type === "keydown" || e.detail === 0;
      return fromKey && (!released || Date.now() - lockedAt < 500);
    },
    /* Bộ gõ tiếng Việt đang ghép chữ → bỏ qua phím Enter này. */
    composing(e) { return e.isComposing || e.keyCode === 229; }
  };
})();
