/* Liệt kê mọi câu cần thu âm cho Listening, Dictation và Hành trình (chạy bằng jsc, do các tools/tts-*.rb gọi).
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
/* Hành trình khám phá thế giới (khớp với say() trong journey.js): nhân vật vai "J:<mã nước>"; câu của người học (trừ câu sai, trang không đọc)
   có hai bản: vai "JF" (giọng nữ) và "JM" (giọng nam). Chỉ có khi nạp journey-data*.js. */
if (window.FCE_JOURNEY) {
  var mine = {}, me = [];
  var mineAdd = function (t) { if (!mine[t]) { mine[t] = 1; ["JF", "JM"].forEach(function (r) { me.push({ role: r, text: t, key: key(r, t) }); }); } };
  mineAdd("Hi! This is my voice.");
  window.FCE_JOURNEY.forEach(function (c) {
    var r = "J:" + c.id, said = c.turns.map(function (t) { return t.npc; }).concat([c.end.npc]);
    add("journey/" + c.id, said.map(function (t) { return { role: r, sex: c.npc.g === "f" ? "F" : "M", text: t, key: key(r, t) }; }));
    c.turns.forEach(function (t) { t.opts.forEach(function (o) { if (o.s > 0) mineAdd(o.t); }); });
  });
  add("journey/me", me);
}
/* Từ vựng (vai "V"): từ, câu ví dụ, định nghĩa – mỗi loại của mỗi chủ đề một giọng. Không chia nhỏ câu (khớp với speak() trong vocab.js). */
(window.FCE_VOCAB || []).forEach(function (t, i) {
  var D = window.FCE_VOCAB_DEFS || {}, sx = i % 2 ? ["F", "M"] : ["M", "F"];
  var ln = function (s, sex) { return { role: "V", sex: sex, text: s, key: key("V", s) }; };
  add("vocab/" + t.id + "/w", t.words.map(function (w) { return ln(w.w, "F"); }));
  add("vocab/" + t.id + "/x", t.words.map(function (w) { return ln(w.ex, sx[0]); }));
  add("vocab/" + t.id + "/d", t.words.filter(function (w) { return D[w.w]; }).map(function (w) { return ln(D[w.w], sx[1]); }));
});
/* Giám khảo Speaking (vai "E"): câu phải khớp với Speak.build trong skills.js. Chỉ làm khi nạp vocab-data*.js cùng lúc (tts-kokoro.rb). */
if (window.FCE_VOCAB) Object.keys(window.FCE_SKILLS || {}).sort().forEach(function (tid) {
  var d = window.FCE_SKILLS[tid].speaking, arr = [];
  if (!d) return;
  var E = function (s) { arr = arr.concat(lines("E", s)); };
  var ask = function (who, q) { return "Candidate " + who + ", " + (/^I\b/.test(q) ? q : q.charAt(0).toLowerCase() + q.slice(1)); };
  E("Good morning. In this first part of the test, I'd like to ask you some questions about yourself.");
  d.part1.forEach(E);
  d.part2.slice(0, 2).forEach(function (t, i) {
    E((i === 0
      ? "In this part of the test, I'm going to give each of you two photographs. I'd like you to talk about your photographs on your own for about a minute, and also to answer a question about your partner's photographs. Candidate A, it's your turn first. Here are your photographs. "
      : "Thank you. Now, Candidate B, here are your photographs. ") + t.task);
    E("Thank you. " + ask(i === 0 ? "B" : "A", t.followup));
  });
  E("Now, I'd like you to talk about something together for about two minutes. Here are some ideas and a question for you to discuss. First, you have some time to look at the task.");
  E("Now, talk to each other about this question. " + d.part3.question);
  E("Thank you. Now you have about a minute to decide " + d.part3.decide);
  d.part4.forEach(E);
  E("Thank you. That is the end of the test.");
  add("speaking/" + tid, arr);
});
extracts.unshift({ id: "narrator", lines: narr });
print(JSON.stringify({ extracts: extracts }));
