/* FCE Practice – chấm sơ bộ Writing và Speaking ngay trên trình duyệt (không dùng AI, không gửi bài đi đâu).
   Dựa trên các dấu hiệu đo được: độ dài, chia đoạn, từ nối, độ đa dạng từ vựng, cấu trúc câu, lỗi thường gặp,
   đặc điểm thể loại và mức độ trả lời đúng đề. Điểm chỉ mang tính tham khảo, không thay giám khảo/giáo viên. */
(function () {
  "use strict";

  const STOP = new Set(("a an the and or but so if of to in on at by for with from as is are was were be been being am do does did have has had " +
    "i you he she it we they me him her us them my your his its our their this that these those there here what which who whom whose when where why how " +
    "not no yes very too also just only than then can could will would shall should may might must about into over after before up down out off again " +
    "all any some more most many much such own same other each few both one two three because while although though however etc s t ll ve re d m " +
    "get got go goes going went make makes made think thing things really lot lots way people").split(" "));

  const tokens = text => (String(text || "").match(/[A-Za-z]+(?:['’][A-Za-z]+)?/g) || []);
  const lower = arr => arr.map(w => w.toLowerCase().replace(/’/g, "'"));
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lin = (x, lo, hi) => clamp((x - lo) / (hi - lo), 0, 1);
  const roundTo = (x, step) => Math.round(x / step) * step;
  const stem = w => w.toLowerCase().replace(/(ing|ed|es|s|ly|er|est|ment|ness|tion|ies)$/, "").slice(0, 6);
  const keywords = text => [...new Set(lower(tokens(text)).filter(w => w.length > 3 && !STOP.has(w)).map(stem))];

  /* ---------- Từ nối ---------- */
  const LINKERS = {
    "bổ sung": ["moreover", "furthermore", "in addition", "what is more", "what's more", "besides", "as well as", "not only", "also", "as for", "apart from", "as well", "actually", "by the way", "anyway"],
    "đối lập": ["but", "however", "although", "even though", "whereas", "on the other hand", "nevertheless", "despite", "in spite of", "on the contrary", "while", "yet"],
    "nguyên nhân – kết quả": ["so", "because", "since", "as a result", "therefore", "consequently", "due to", "this means", "so that", "that is why", "which means"],
    "trình tự": ["firstly", "first of all", "to begin with", "secondly", "thirdly", "finally", "lastly", "another", "then"],
    "ví dụ": ["for example", "for instance", "such as", "in particular", "especially"],
    "kết luận": ["in conclusion", "to sum up", "to conclude", "overall", "all in all", "in summary", "on balance"],
    "ý kiến": ["in my opinion", "in my view", "i believe", "personally", "it seems to me", "i would argue", "as far as i'm concerned", "i think", "i feel"]
  };
  function findLinkers(lowText) {
    const found = [], groups = new Set();
    Object.entries(LINKERS).forEach(([g, list]) => list.forEach(l => {
      if (new RegExp("\\b" + l.replace(/ /g, "\\s+").replace(/'/g, "['’]") + "\\b", "i").test(lowText)) { found.push(l); groups.add(g); }
    }));
    return { found, groups: [...groups] };
  }

  /* ---------- Cấu trúc câu ---------- */
  const IRREG = "built|made|done|given|taken|known|seen|written|shown|told|found|kept|left|paid|sold|taught|brought|bought|held|spent|thought|grown|eaten|chosen|driven|broken|spoken|stolen|forgotten|understood|sent|put|cut|run|won|lost|caught";
  const STRUCTS = [
    ["mệnh đề quan hệ", /\b(who|which|whose|whom)\b|,\s*where\b/i],
    ["câu điều kiện", /\bif\b[^.!?]*\b(would|will|could|might|can)\b|\b(would|could)\b[^.!?]*\bif\b|\bunless\b/i],
    ["câu bị động", new RegExp("\\b(is|are|was|were|been|be|being)\\s+(\\w+ed|" + IRREG + ")\\b", "i")],
    ["động từ khuyết thiếu", /\b(should|might|could|must|ought to|may)\b/i],
    ["thì hoàn thành", new RegExp("\\b(have|has|had|'ve|'s)\\s+(never\\s+|already\\s+|just\\s+|always\\s+)?(\\w+ed|been|" + IRREG + ")\\b", "i")],
    ["so sánh", /\b(more|less)\s+\w+\s+than\b|\b\w+er\s+than\b|\bas\s+\w+\s+as\b|\bthe\s+(most|least)\s+\w+/i],
    ["cấu trúc nâng cao (wish/used to/would rather…)", /\b(i wish|if only|would rather|had better|used to|it is worth|not only|no matter|it was not until|what i (like|love|enjoy|mean|want) (most )?is)\b/i],
    ["danh động từ / to-infinitive phức", /\b(enjoy|avoid|consider|suggest|recommend|stop|keep|mind|admit|imagine)\s+\w+ing\b|\b(decided|managed|hope|expect|refuse|promised|tend|seem|appear)\s+to\s+\w+/i]
  ];
  function findStructs(text) { return STRUCTS.filter(([, re]) => re.test(text)).map(([n]) => n); }

  /* ---------- Lỗi thường gặp của người học ---------- */
  const ERRORS = [
    [/\balot\b/gi, "a lot"], [/\b(becouse|beacause|becuase|bacause)\b/gi, "because"], [/\bwich\b/gi, "which"],
    [/\brecieve/gi, "receive"], [/\buntill\b/gi, "until"], [/\bdefinately\b/gi, "definitely"], [/\bbeleive/gi, "believe"],
    [/\benviroment/gi, "environment"], [/\bgoverment/gi, "government"], [/\badress/gi, "address"], [/\b(tommorow|tomorow|tommorrow)\b/gi, "tomorrow"],
    [/\b(sucess|succes)\b/gi, "success"], [/\b(sucessful|succesful|successfull)\b/gi, "successful"], [/\bbegining\b/gi, "beginning"],
    [/\btruely\b/gi, "truly"], [/\boccured\b/gi, "occurred"], [/\bseperate/gi, "separate"], [/\b(neccessary|necesary|neccesary)\b/gi, "necessary"],
    [/\barguement/gi, "argument"], [/\bresponsability/gi, "responsibility"], [/\baccomodation/gi, "accommodation"], [/\bembarass/gi, "embarrass"],
    [/\b(dissapoint|disapoint)/gi, "disappoint"], [/\brealy\b/gi, "really"], [/\bfinaly\b/gi, "finally"], [/\bbeautifull\b/gi, "beautiful"],
    [/\bwellcome\b/gi, "welcome"], [/\bfreind/gi, "friend"], [/\bthier\b/gi, "their"], [/\bstuding\b/gi, "studying"], [/\bwritting\b/gi, "writing"],
    [/\bcomming\b/gi, "coming"], [/\bstoped\b/gi, "stopped"], [/\bprefered\b/gi, "preferred"], [/\bwhith\b/gi, "with"],
    [/\bexcercise/gi, "exercise"], [/\bknowlege/gi, "knowledge"], [/\bopinon/gi, "opinion"], [/\bdiffrent\b/gi, "different"], [/\binterresting\b/gi, "interesting"],
    [/\bmore (better|worse|easier|bigger|cheaper|faster|healthier|happier)\b/gi, "bỏ \"more\" (đã là so sánh hơn)"],
    [/\bmost (best|worst)\b/gi, "bỏ \"most\""],
    [/\bpeople (is|was|has)\b/gi, "people are / were / have"],
    [/\b(phones|students|children|parents|teenagers|friends|things|cars|cities|teachers|schools|adults|books|games|computers)\s+(is|was|has|doesn't)\b/gi, "chủ ngữ số nhiều → are / were / have / don't"],
    [/\b(he|she|it) don't\b/gi, "he/she/it doesn't"], [/\b(he|she) have\b/gi, "he/she has"],
    [/\b(discuss|emphasi[sz]e|mention) about\b/gi, "bỏ \"about\" (discuss something)"], [/\bexplain me\b/gi, "explain to me"],
    [/\bdepends? of\b/gi, "depend on"], [/\bin the other hand\b/gi, "on the other hand"],
    [/\b(informations|advices|furnitures|equipments|homeworks|knowledges|researches|luggages)\b/gi, "danh từ không đếm được, không thêm -s"],
    [/\bmake (a |some )?photos?\b/gi, "take a photo"], [/\b(can|must|should|will) to\b/gi, "bỏ \"to\" sau động từ khuyết thiếu"],
    [/\bdidn't \w+ed\b/gi, "didn't + động từ nguyên mẫu"], [/\bthe most of\b/gi, "most of"],
    [/\bsuggest (me|him|her|us|them) to\b/gi, "suggest that someone (should) do / suggest doing"],
    [/\blook(ing)? forward to (hear|see|meet|receive)\b/gi, "look forward to + V-ing (hearing, seeing…)"],
    [/\bspend(s|ing)? (\w+ )?time to \w+/gi, "spend time + V-ing"],
    [/\bI am agree\b/gi, "I agree"], [/\bas I know\b/gi, "as far as I know"], [/\bin nowadays\b/gi, "nowadays"],
    [/\bfor me,? I think\b/gi, "dùng một trong hai: \"For me,…\" hoặc \"I think…\""], [/\beveryone have\b/gi, "everyone has"],
    [/\bthere (is|was) (many|a lot of \w+s|lots of \w+s|some \w+s)\b/gi, "there are / were + danh từ số nhiều"]
  ].filter(([, fix]) => fix);
  function findErrors(text) {
    const out = [];
    ERRORS.forEach(([re, fix]) => { const m = String(text).match(re); if (m) m.forEach(x => out.push({ text: x, fix })); });
    // "i" viết thường đứng một mình
    const iLow = String(text).match(/(^|[\s(])i(?=[\s',.!?])/g);
    if (iLow) out.push({ text: "i", fix: "viết hoa \"I\"", n: iLow.length });
    // câu bắt đầu bằng chữ thường
    const lowStart = (String(text).match(/[.!?]\s+[a-z]/g) || []).length;
    if (lowStart) out.push({ text: "chữ thường đầu câu", fix: "viết hoa chữ cái đầu câu", n: lowStart });
    return out;
  }

  function sentences(text) {
    return String(text || "").replace(/\n+/g, "\n").replace(/([.!?])["”’)]*\s+/g, "$1\n").split("\n").map(s => s.trim()).filter(s => tokens(s).length);
  }
  function lexStats(toks) {
    const lw = lower(toks), types = new Set(lw);
    const guiraud = lw.length ? types.size / Math.sqrt(lw.length) : 0;
    const content = lw.filter(w => !STOP.has(w));
    const longW = content.filter(w => w.length >= 8).length;
    return { guiraud, longRatio: lw.length ? longW / lw.length : 0, content };
  }
  function repeated(content, exclude) {
    const cnt = {};
    content.filter(w => w.length > 3).forEach(w => { const k = stem(w); if (!exclude.has(k)) { cnt[k] = cnt[k] || { w, n: 0 }; cnt[k].n++; } });
    return Object.values(cnt).filter(x => x.n >= 4).sort((a, b) => b.n - a.n).slice(0, 5);
  }

  /* =================================================================== */
  /*  WRITING                                                            */
  /* =================================================================== */
  const FORMAL = new Set(["essay", "report", "letter"]);
  const GENRE_NAME = { essay: "essay", article: "article", email: "email", letter: "letter (thư trang trọng)", report: "report", review: "review" };

  function genreChecks(genre, text, paras, lowText) {
    const first = (paras[0] || "").trim(), last = (paras[paras.length - 1] || "").trim();
    const firstWords = tokens(first).length;
    const checks = [];
    const add = (ok, good, bad) => checks.push({ ok, text: ok ? good : bad });
    if (genre === "essay") {
      add(paras.length >= 4, "Có mở bài, thân bài và kết bài rõ ràng.", "Essay nên có 4–5 đoạn: mở bài, 2–3 đoạn thân bài (mỗi ý trong Notes một đoạn + ý của bạn), kết bài.");
      add(/\b(in conclusion|to sum up|to conclude|all in all|in summary|on balance|overall)\b/i.test(last), "Có đoạn kết luận với cụm từ kết bài.", "Đoạn cuối nên mở bằng In conclusion / To sum up… và nêu lại quan điểm.");
      add(/\b(in my (opinion|view)|i (strongly )?(believe|think|feel)|personally|i would argue|it seems to me)\b/i.test(lowText), "Nêu rõ quan điểm cá nhân.", "Đề yêu cầu \"giving reasons for your point of view\": hãy nêu rõ quan điểm (In my opinion…, I believe…).");
    } else if (genre === "email" || genre === "letter") {
      const greet = /^(dear|hi|hello|hey)\b/i.test(first);
      add(greet, "Có lời chào mở đầu.", genre === "letter" ? "Thư trang trọng cần mở đầu bằng \"Dear Mr/Ms …,\"." : "Email nên mở đầu bằng lời chào (Hi …, / Dear …,).");
      const signRe = genre === "letter" ? /\b(yours sincerely|yours faithfully|kind regards|best regards|regards)\b/i : /\b(best wishes|love|take care|see you|write soon|cheers|all the best|bye|speak soon|regards|let me know)\b/i;
      add(signRe.test(last) || signRe.test(paras.slice(-2).join(" ")), "Có câu kết thư phù hợp.", genre === "letter" ? "Kết thư trang trọng: \"I look forward to hearing from you. Yours sincerely,\" + họ tên." : "Kết email thân mật: \"Best wishes,\" / \"Write soon!\" + tên.");
      if (genre === "letter") add(/\bi am writing\b/i.test(lowText), "Nêu mục đích viết thư ngay đầu thư.", "Nên nêu mục đích ngay câu đầu: \"I am writing to apply for / complain about…\".");
    } else if (genre === "report") {
      const heads = paras.filter(p => tokens(p).length <= 6 && !/[.!?]$/.test(p.trim()));
      add(heads.length >= 2, "Có tiêu đề và các mục có đề mục.", "Report cần tiêu đề và các mục có đề mục riêng (Introduction / … / Recommendations).");
      add(/\b(aim|purpose) of this report\b|\bthis report (aims|will|is intended)\b/i.test(lowText), "Nêu mục đích báo cáo ở phần mở đầu.", "Mở đầu nên nêu mục đích: \"The aim of this report is to…\".");
      add(/\b(recommend|suggest|would be (a good idea|advisable|beneficial)|should be)\b/i.test(lowText), "Có phần đề xuất.", "Report cần đề xuất cụ thể (I would recommend… / It would be a good idea to…).");
    } else if (genre === "review") {
      add(firstWords <= 8 && !/[.!?]$/.test(first), "Có tiêu đề cho bài review.", "Bài review nên có tiêu đề (tên phim/sách/quán…).");
      add(/\b(recommend|worth|must[- ]see|must[- ]read|don't miss|give it|stars?|out of (five|ten|5|10)|suitable for|would enjoy)\b/i.test(lowText), "Có lời khuyên/đánh giá cho người đọc.", "Review nên kết bằng lời khuyên: có nên xem/dùng không, phù hợp với ai.");
      add(/\b(amazing|brilliant|gripping|stunning|disappointing|predictable|impressive|outstanding|dull|hilarious|moving|superb|terrific|awful|excellent|fascinating|memorable)\b/i.test(lowText), "Dùng tính từ đánh giá rõ ràng.", "Thêm tính từ đánh giá (gripping, stunning, predictable…) để thể hiện ý kiến.");
    } else if (genre === "article") {
      add(firstWords <= 8 && !/[.!?]$/.test(first), "Có tiêu đề cho bài báo.", "Article nên có tiêu đề ngắn, gây tò mò.");
      add(/\?/.test(text), "Có câu hỏi thu hút người đọc.", "Thử thêm câu hỏi tu từ để thu hút người đọc (Have you ever…?).");
      add(/\byou(r)?\b/i.test(lowText), "Nói chuyện trực tiếp với người đọc.", "Article nên nói chuyện trực tiếp với người đọc (you…), giọng văn sinh động.");
    }
    return checks;
  }

  // ctx: { genre, question, notes: [..], prompt }
  function writing(text, ctx) {
    ctx = ctx || {};
    const raw = String(text || "").trim();
    const toks = tokens(raw), wc = toks.length;
    if (!wc) return { empty: true, scores: { content: 0, comm: 0, org: 0, lang: 0 }, total: 0, items: [{ ok: false, text: "Chưa có bài viết." }], stats: {}, errors: [], repeats: [] };
    const lowText = raw.toLowerCase().replace(/’/g, "'");
    const paras = raw.split(/\n\s*\n|\n/).map(p => p.trim()).filter(Boolean);
    const sents = sentences(raw), sentLens = sents.map(s => tokens(s).length);
    const avgSent = sentLens.reduce((a, b) => a + b, 0) / (sentLens.length || 1);
    const longSents = sents.filter(s => tokens(s).length > 40);
    const link = findLinkers(lowText), structs = findStructs(raw), lex = lexStats(toks), errs = findErrors(raw);
    const errCount = errs.reduce((a, e) => a + (e.n || 1), 0);
    const contractions = (raw.match(/\b[A-Za-z]+['’](t|m|re|ve|ll|d)\b/gi) || []).length;
    const genre = ctx.genre || "essay";
    const items = [];
    const push = (ok, t) => items.push({ ok, text: t });

    // Nội dung: trả lời đúng đề
    let cov = 1;
    const myKeys = new Set(keywords(raw));
    if (genre === "essay" && ctx.notes && ctx.notes.length) {
      const covered = ctx.notes.filter(n => keywords(n).some(k => myKeys.has(k)));
      cov = covered.length / ctx.notes.length;
      ctx.notes.forEach(n => push(covered.includes(n), covered.includes(n) ? `Có viết về ý "${n}".` : `Chưa thấy ý "${n}" trong bài – đề bắt buộc viết về ý này.`));
      push(paras.length >= 4, paras.length >= 4 ? "Có chỗ cho ý riêng của bạn (ý thứ 3)." : "Nhớ thêm ý thứ 3 của riêng bạn (your own idea).");
      if (paras.length < 4) cov *= 0.85;
      const qKeys = keywords(ctx.question || "");
      if (qKeys.length) { const qc = qKeys.filter(k => myKeys.has(k)).length / qKeys.length; if (qc < 0.4) { cov *= 0.8; push(false, "Bài ít nhắc tới từ khoá của câu hỏi – kiểm tra xem có trả lời đúng câu hỏi không."); } }
    } else if (ctx.prompt) {
      const qs = (ctx.prompt.match(/[^.?!:]*\?/g) || []).map(q => q.trim()).filter(q => keywords(q).length);
      if (qs.length) {
        const ok = qs.filter(q => { const k = keywords(q); return k.filter(x => myKeys.has(x)).length >= Math.min(1, k.length); });
        cov = ok.length / qs.length;
        qs.forEach(q => push(ok.includes(q), ok.includes(q) ? `Có trả lời ý: "${q}"` : `Có thể chưa trả lời ý: "${q}"`));
      } else {
        const pk = keywords(ctx.prompt);
        cov = pk.length ? clamp(pk.filter(k => myKeys.has(k)).length / (pk.length * 0.35), 0, 1) : 1;
      }
    }
    if (wc < 140) push(false, `Bài có ${wc} từ – chưa đủ 140 từ (yêu cầu 140–190). Bài quá ngắn sẽ bị trừ điểm nội dung.`);
    else if (wc > 190) push(wc <= 210, `Bài có ${wc} từ – vượt 190 từ. ${wc > 210 ? "Viết quá dài dễ lạc đề và mất thời gian." : "Vẫn chấp nhận được, nhưng nên gọn hơn."}`);
    else push(true, `Độ dài ${wc} từ – đúng yêu cầu 140–190 từ.`);

    let content = 1 + 4 * cov;
    if (wc < 140) content -= 1;
    if (wc < 100) content = Math.min(content, 1.5);
    if (wc > 220) content -= 1;

    // Hiệu quả giao tiếp: thể loại + giọng văn
    const gchecks = genreChecks(genre, raw, paras, lowText);
    gchecks.forEach(c => push(c.ok, c.text));
    let comm = 1.5 + 3.5 * (gchecks.length ? gchecks.filter(c => c.ok).length / gchecks.length : 0.7);
    if (FORMAL.has(genre) && contractions > 2) { comm -= 1; push(false, `Có ${contractions} từ viết tắt (don't, I'm…) – ${GENRE_NAME[genre]} cần giọng văn trang trọng, nên viết đầy đủ (do not, I am).`); }
    else if (FORMAL.has(genre)) push(true, "Giọng văn trang trọng, phù hợp thể loại.");
    if (genre === "email" && contractions === 0 && wc > 60) push(true, "Gợi ý: email cho bạn bè có thể dùng từ viết tắt (I'm, can't) cho tự nhiên hơn.");

    // Bố cục
    const paraNeed = genre === "essay" ? 4 : genre === "report" ? 4 : 3;
    const paraScore = paras.length >= paraNeed ? 1 : paras.length === paraNeed - 1 ? 0.6 : paras.length >= 2 ? 0.3 : 0;
    const linkScore = lin(link.found.length, 1, 7);
    const sentScore = avgSent >= 11 && avgSent <= 25 ? 1 : avgSent > 25 ? 0.5 : 0.6;
    let org = 1 + 4 * (0.38 * paraScore + 0.47 * linkScore + 0.15 * sentScore);
    if (longSents.length) org -= 0.5;
    push(paras.length >= paraNeed, paras.length >= paraNeed ? `Chia ${paras.length} đoạn – bố cục rõ ràng.` : `Bài chỉ có ${paras.length} đoạn. Hãy xuống dòng để chia ít nhất ${paraNeed} đoạn, mỗi đoạn một ý.`);
    push(link.found.length >= 5, link.found.length >= 5 ? `Dùng ${link.found.length} từ nối khác nhau (${link.found.slice(0, 6).join(", ")}…).` : `Mới dùng ${link.found.length} từ nối${link.found.length ? " (" + link.found.join(", ") + ")" : ""}. Thêm từ nối đa dạng: However, Moreover, As a result, For instance, On the other hand…`);
    if (longSents.length) push(false, `Có ${longSents.length} câu dài hơn 40 từ – nên tách thành câu ngắn hơn cho dễ đọc.`);
    else if (avgSent < 10) push(false, `Câu khá ngắn (trung bình ${avgSent.toFixed(0)} từ/câu) – thử nối câu bằng which, although, because… để bài mạch lạc hơn.`);

    // Ngôn ngữ
    const exclude = new Set(keywords((ctx.question || "") + " " + (ctx.notes || []).join(" ") + " " + (ctx.prompt || "")));
    const reps = repeated(lex.content, exclude);
    const lexScore = lin(lex.guiraud, 5.2, 8.8), lwScore = lin(lex.longRatio, 0.04, 0.13), stScore = lin(structs.length, 1, 6);
    const errPer100 = errCount / wc * 100;
    let lang = 1 + 4 * (0.4 * lexScore + 0.2 * lwScore + 0.4 * stScore) - Math.min(2, errPer100 * 0.6) - (reps.length >= 3 ? 0.5 : 0);
    push(structs.length >= 4, structs.length >= 4 ? `Dùng nhiều dạng cấu trúc: ${structs.join(", ")}.` : `Mới thấy ${structs.length} dạng cấu trúc${structs.length ? " (" + structs.join(", ") + ")" : ""}. Thêm câu phức: mệnh đề quan hệ (which/who), câu điều kiện, bị động, so sánh…`);
    push(lexScore >= 0.5, lexScore >= 0.5 ? "Từ vựng khá đa dạng." : "Từ vựng còn lặp lại nhiều – thử dùng từ đồng nghĩa và từ vựng theo chủ đề.");
    if (reps.length) push(false, "Từ lặp lại nhiều lần: " + reps.map(r => `"${r.w}" (${r.n} lần)`).join(", ") + ".");
    if (errCount) push(false, `Phát hiện ${errCount} lỗi thường gặp (xem danh sách bên dưới).`);
    else push(true, "Không thấy lỗi chính tả/ngữ pháp thường gặp nào (web chỉ kiểm tra được một số lỗi phổ biến).");

    // Bài quá ngắn: giới hạn mọi tiêu chí
    const cap = wc < 50 ? 1 : wc < 100 ? 2 : 5;
    const fin = x => clamp(Math.round(Math.min(x, cap)), 0, 5);
    const scores = { content: fin(content), comm: fin(comm), org: fin(org), lang: fin(lang) };
    return {
      scores, total: scores.content + scores.comm + scores.org + scores.lang, items, errors: errs, repeats: reps,
      stats: { words: wc, paragraphs: paras.length, sentences: sents.length, avgSent: Math.round(avgSent), linkers: link.found.length, guiraud: Math.round(lex.guiraud * 10) / 10, structures: structs.length, errors: errCount, contractions }
    };
  }

  /* =================================================================== */
  /*  SPEAKING – dựa trên lời nói đã được trình duyệt chuyển thành chữ   */
  /* =================================================================== */
  const COMPARE = /\b(whereas|while|both|but|compared (to|with)|in contrast|on the other hand|unlike|similar|different|the (first|second|other) (one|photo|picture)|in the first|in the second|however)\b/gi;
  const SPECULATE = /\b(might|may|could|probably|perhaps|maybe|looks? (like|as if|as though)|seems?|i (guess|imagine|suppose)|it's possible)\b/gi;
  const INTERACT = /\b(what do you think|do you agree|don't you think|how about|what about|shall we|let's|i agree|i don't agree|i disagree|good point|i see what you mean|you're right|that's true|so we('ve)? agreed?|why don't we|would you|do you think)\b/gi;
  const REASON = /\b(because|since|for example|for instance|such as|the reason|that's why|in my opinion|i think|i believe|on the other hand|it depends)\b/gi;
  const FILLER = /\b(um+|uh+|er+|erm+|hmm+|you know|i mean)\b/gi;
  const count = (re, t) => (String(t).match(re) || []).length;
  // Tốc độ mong đợi (từ/giây) theo phần thi; Part 3 thấp hơn vì chia lượt với bạn thi
  const RATE = { 1: 1.5, long: 1.6, short: 1.3, 3: 1.0, 4: 1.4 };

  // trs: [{ part, kind, label, text, sec, conf }]
  function speaking(trs) {
    trs = (trs || []).filter(Boolean);
    const answered = trs.filter(t => tokens(t.text).length > 0);
    if (!trs.length) return { empty: true };
    const all = trs.map(t => t.text || "").join(". ");
    const toks = tokens(all), wc = toks.length;
    // Tốc độ nói: bỏ Part 3 (thảo luận chia lượt với bạn thi)
    const solo = trs.filter(t => t.part !== 3);
    const secs = solo.reduce((a, t) => a + (t.sec || 0), 0), soloWords = tokens(solo.map(t => t.text || "").join(" ")).length;
    const wpm = secs ? soloWords / (secs / 60) : 0;
    const lex = lexStats(toks), structs = findStructs(all), link = findLinkers(all.toLowerCase()), errs = findErrors(all.replace(/(^|\s)i(?=\s)/g, "$1I"));
    const errCount = errs.filter(e => e.text !== "chữ thường đầu câu").reduce((a, e) => a + (e.n || 1), 0);
    const items = [];
    const push = (ok, t) => items.push({ ok, text: t });

    // Độ dài câu trả lời so với mong đợi
    const ratios = trs.map(t => { const r = t.part === 2 ? RATE[t.kind || "long"] : RATE[t.part] || 1.4; const exp = Math.max(8, (t.sec || 20) * r); return clamp(tokens(t.text).length / exp, 0, 1.2); });
    const lengthScore = clamp(ratios.reduce((a, b) => a + b, 0) / (ratios.length || 1), 0, 1);
    const emptyN = trs.length - answered.length;
    const byPart = p => trs.filter(t => t.part === p);
    const words = arr => arr.reduce((a, t) => a + tokens(t.text).length, 0);

    push(emptyN === 0, emptyN === 0 ? `Trả lời đủ ${trs.length} câu/lượt nói.` : `Có ${emptyN} lượt không nghe được câu trả lời (im lặng hoặc micro chưa nhận).`);
    if (wpm) push(wpm >= 80, wpm >= 80 ? `Tốc độ nói khoảng ${Math.round(wpm)} từ/phút – khá trôi chảy.` : `Tốc độ nói khoảng ${Math.round(wpm)} từ/phút – còn ngập ngừng hoặc nói ít. Ở B2 nên nói liên tục, khoảng 100 từ/phút trở lên.`);
    const p1 = byPart(1); if (p1.length) { const avg = words(p1) / p1.length; push(avg >= 20, avg >= 20 ? `Part 1: trung bình ${Math.round(avg)} từ mỗi câu trả lời – đủ dài.` : `Part 1: trung bình ${Math.round(avg)} từ mỗi câu – nên trả lời 2–3 câu, có lý do hoặc ví dụ.`); }
    const p2l = trs.filter(t => t.part === 2 && t.kind === "long");
    if (p2l.length) {
      const avg = words(p2l) / p2l.length, txt = p2l.map(t => t.text).join(" ");
      push(avg >= 80, avg >= 80 ? `Part 2: nói được khoảng ${Math.round(avg)} từ trong lượt 1 phút.` : `Part 2: mới nói khoảng ${Math.round(avg)} từ trong 1 phút – cố gắng nói kín thời gian.`);
      const cmp = count(COMPARE, txt), spec = count(SPECULATE, txt);
      push(cmp >= 2, cmp >= 2 ? "Part 2: có so sánh hai bức ảnh (whereas, both, but…)." : "Part 2: hãy SO SÁNH hai ảnh (Both photos show…, whereas…, in the first one…) thay vì tả từng ảnh.");
      push(spec >= 2, spec >= 2 ? "Part 2: có phỏng đoán (might, probably, it looks as if…)." : "Part 2: thêm phỏng đoán: They might be…, It looks as if…, Perhaps…");
    }
    const p3 = byPart(3), p3txt = p3.map(t => t.text).join(" "), inter = count(INTERACT, p3txt);
    if (p3.length) push(inter >= 3, inter >= 3 ? `Part 3: có ${inter} câu tương tác với bạn thi (What do you think?, I agree…).` : "Part 3: thêm câu tương tác với bạn thi: What do you think?, Do you agree?, That's a good point, but… Shall we decide…?");
    const p4 = byPart(4); if (p4.length) { const r = count(REASON, p4.map(t => t.text).join(" ")); push(r >= p4.length, r >= p4.length ? "Part 4: có nêu lý do / ví dụ cho ý kiến." : "Part 4: mỗi câu trả lời nên có lý do và ví dụ (because…, for instance…)."); }
    push(link.found.length >= 5, link.found.length >= 5 ? `Dùng ${link.found.length} từ nối khác nhau.` : `Mới dùng ${link.found.length} từ nối – thêm: Actually, On the other hand, For example, What's more…`);
    push(structs.length >= 3, structs.length >= 3 ? `Dùng nhiều dạng cấu trúc: ${structs.join(", ")}.` : "Cấu trúc câu còn đơn giản – thử dùng câu điều kiện, mệnh đề quan hệ, so sánh, I'd rather…");
    const fill = count(FILLER, all);
    if (fill >= 5) push(false, `Có ${fill} từ đệm (um, er, you know…) – thay bằng cụm câu giờ tự nhiên: Well, let me think…, That's an interesting question…`);
    if (errCount) push(false, `Phát hiện ${errCount} lỗi thường gặp trong lời nói (xem bên dưới).`);

    const confs = trs.map(t => t.conf).filter(c => typeof c === "number" && c > 0);
    const conf = confs.length ? confs.reduce((a, b) => a + b, 0) / confs.length : null;
    const lexScore = lin(lex.guiraud, 4.5, 8.5), stScore = lin(structs.length, 1, 5), linkScore = lin(link.found.length, 1, 7), flu = wpm ? lin(wpm, 50, 120) : lengthScore;
    const gv = 1 + 4 * (0.5 * lexScore + 0.5 * stScore) - Math.min(1.5, errCount * 0.3);
    const dm = 1 + 4 * (0.4 * lengthScore + 0.35 * linkScore + 0.25 * flu) - (fill >= 8 ? 0.5 : 0);
    const pr = conf != null ? 1 + 4 * lin(conf, 0.55, 0.92) : 1.5 + 2.5 * Math.min(lengthScore, flu);
    const responded = trs.length ? answered.length / trs.length : 0;
    const ic = 1 + 4 * (0.55 * (p3.length ? lin(inter, 0, 4) : 0.5) + 0.45 * responded);
    const base = [gv, dm, pr, ic].map(x => clamp(x, 0, 5));
    const ga = clamp((base.reduce((a, b) => a + b, 0) / 4) - (emptyN > trs.length / 3 ? 1 : 0), 0, 5);
    const fin = x => clamp(roundTo(x, 0.5), 0, 5);
    const scores = { gv: fin(base[0]), dm: fin(base[1]), pr: fin(base[2]), ic: fin(base[3]), ga: fin(ga) };
    push(conf != null, conf != null ? `Độ rõ khi máy nghe: ${Math.round(conf * 100)}% (dùng làm ước lượng phát âm).` : "Trình duyệt không cho biết độ rõ của giọng nói – điểm phát âm chỉ ước lượng rất sơ bộ, hãy tự nghe lại bản ghi.");
    return {
      scores, total: scores.gv * 2 + scores.dm * 2 + scores.pr * 2 + scores.ic * 2 + scores.ga * 4, items, errors: errs.filter(e => e.text !== "chữ thường đầu câu" && e.text !== "i"),
      stats: { words: wc, answered: answered.length, turns: trs.length, wpm: Math.round(wpm), linkers: link.found.length, structures: structs.length, guiraud: Math.round(lex.guiraud * 10) / 10, conf: conf != null ? Math.round(conf * 100) : null }
    };
  }

  window.FCEGrader = { writing, speaking };
})();
