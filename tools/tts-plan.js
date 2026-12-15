/* Liệt kê mọi câu cần thu âm cho phần Listening (chạy bằng jsc, do tools/tts-gen.rb gọi).
   Cách chia câu và câu dẫn phải khớp với skills.js (L.unitSegs, L.segsTwice, TTS.split) để trang tìm đúng file.
   In ra JSON: { extracts: [{ id, lines: [{ role, text, key }] }] } – mỗi "extract" là một đoạn có một nhóm người nói riêng. */
var window = this;

function split(text) {
  var parts = String(text).match(/[^.!?]+[.!?]+["”’)]*|[^.!?]+$/g) || [text];
  var out = [];
  parts.forEach(function (p) { p = p.trim(); if (!p) return; if (out.length && out[out.length - 1].length < 40) out[out.length - 1] += " " + p; else out.push(p); });
  return out;
}
/* Phải giống hệt FCEAudio.key trong skills.js */
function key(role, text) {
  var s = role + "|" + text, h = 0x811c9dc5;
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}
function lines(role, text) { return split(text).map(function (t) { return { role: role, text: t, key: key(role, t) }; }); }

var extracts = [];
function add(id, arr) { if (arr.length) extracts.push({ id: id, lines: arr }); }
function script(id, sc) {
  var arr = [];
  (sc || []).forEach(function (ln) { arr = arr.concat(lines(ln[0], ln[1])); });
  add(id, arr);
}

var narr = [];
function N(text) { narr = narr.concat(lines("N", text)); }
N("Now listen again.");
["one", "two", "three", "four", "five"].forEach(function (w) { N("Speaker " + w + "."); });

Object.keys(window.FCE_SKILLS || {}).sort().forEach(function (tid) {
  var L = window.FCE_SKILLS[tid].listening;
  if (!L || !L.parts) return;
  L.parts.forEach(function (p) {
    var base = tid + "/p" + p.n;
    if (p.type === "mc" && !p.script) {
      (p.questions || []).forEach(function (q) { N(q.context + " " + q.q); script(base + "/q" + q.n, q.script); });
    } else if (p.type === "match") {
      N(p.intro);
      (p.questions || []).forEach(function (q) { script(base + "/q" + q.n, q.script); });
    } else {
      N(p.intro);
      script(base, p.script);
    }
  });
});
/* Dictation: mỗi câu là một file riêng, không chia nhỏ, vai "D" (khớp với dictation.js). Chỉ có khi nạp dictation-data*.js. */
(window.FCE_DICTATION || []).forEach(function (s) {
  s.sentences.forEach(function (t, i) { add("dict/" + s.id + "/" + (i + 1), [{ role: "D", text: t, key: key("D", t) }]); });
});
extracts.unshift({ id: "narrator", lines: narr });
print(JSON.stringify({ extracts: extracts }));
