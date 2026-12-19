/* FCE Practice AI – đăng nhập.
   - Đã điền firebase-config.js: đăng nhập bằng email trên Firebase, tiến độ lưu trên mạng (cloud.js + sync.js), quản lý ở admin.html.
   Nếu chưa điền Firebase thì đăng nhập bằng tên đăng nhập + mật khẩu:
   - Trên hosting có PHP: dùng API sẵn có của dự án (api/auth.php – mật khẩu băm bcrypt, cookie phiên đã ký).
   - Khi không có PHP (vd GitHub Pages, hoặc mở trên máy): chế độ cục bộ, tài khoản và tiến độ lưu trên trình duyệt này
     (mật khẩu băm PBKDF2). Học viên chuyển sang máy khác bằng Xuất/Nhập tiến độ trong menu tài khoản.
   Sau khi đăng nhập, dữ liệu học tập lưu riêng theo từng tài khoản (tiền tố window.FCE_NS). */
(function () {
  "use strict";

  // Trong site CareerAssistantAI web nằm ở /fce/ (API ở ../api/); trên tên miền riêng web nằm ở gốc (API ở api/).
  const EMBEDDED = /\/fce\//.test(location.pathname);
  const API_BASE = window.FCE_API_BASE = EMBEDDED ? "../api/" : "api/";
  const API = API_BASE + "auth.php";
  const VER = "20261219d"; // tăng số này mỗi lần sửa để trình duyệt tải bản mới
  const NAME_RE = /^[A-Za-z0-9._-]{3,30}$/;
  const MODULES = ["levels.js", "steps.js", "data.js", "de/de4.js", "de/de5.js", "de/de6.js", "de/de7.js", "de/de8.js", "de/de9.js", "de/de10.js", "de/de11.js", "de/de12.js", "de/de13.js", "de/de14.js", "de/de15.js", "de/de16.js", "de/de17.js", "de/de18.js", "de/de19.js", "de/de20.js", "de/thi1.js", "de/thi2.js", "de/thi3.js", "de/thi4.js", "de/thi5.js", "de/thi6.js", "de/thi7.js", "de/thi8.js", "de/thi9.js", "de/thi10.js", "de/skills-t1.js", "de/skills-t2.js", "de/skills-t3.js", "de/skills-t4.js", "de/skills-t5.js", "de/skills-t6.js", "de/skills-t7.js", "de/skills-t8.js", "de/skills-t9.js", "de/skills-t10.js", "de/skills-t11.js", "de/skills-t12.js", "de/skills-t13.js", "de/skills-t14.js", "de/skills-t15.js", "de/skills-t16.js", "de/skills-t17.js", "de/skills-t18.js", "de/skills-t19.js", "de/skills-t20.js", "de/skills-x1.js", "de/skills-x2.js", "de/skills-x3.js", "de/skills-x4.js", "de/skills-x5.js", "de/skills-x6.js", "de/skills-x7.js", "de/skills-x8.js", "de/skills-x9.js", "de/skills-x10.js", "vocab-data.js", "vocab-data-2.js", "dictation-data.js", "dictation-data-2.js","dictation-data-3.js", "vocab-defs.js","vocab-data-3.js", "write-data.js","write-data-2.js", "vi-data.js", "grammar-data.js", "grammar-data-2.js", "grammar.js", "vocab-shark.js", "vocab.js", "dictation.js", "write.js", "grader.js", "audio/manifest.js", "skills.js", "editor.js", "buddy.js", "journey-data.js", "journey-data-2.js", "journey-data-3.js", "journey-scene.js", "journey.js", "app.js"];
  const $ = s => document.querySelector(s);

  /* Giao diện sáng/tối (Cài đặt → Giao diện): áp dụng ngay khi mở trang, kể cả màn hình đăng nhập */
  try {
    const th = localStorage.getItem("fce.theme");
    if (th === "light" || th === "dark") document.documentElement.dataset.theme = th;
  } catch (e) { /* bỏ qua */ }

  /* Thay cho thuộc tính style="" (bị CSP của site chặn): phần tử có data-css được gán style qua CSSOM. */
  function applyCss(node) {
    if (node.nodeType !== 1) return;
    if (node.hasAttribute("data-css")) node.style.cssText = node.getAttribute("data-css");
    node.querySelectorAll("[data-css]").forEach(el => { el.style.cssText = el.getAttribute("data-css"); });
  }
  new MutationObserver(muts => muts.forEach(m => {
    m.addedNodes.forEach(applyCss);
    if (m.type === "attributes" && m.target.hasAttribute("data-css")) m.target.style.cssText = m.target.getAttribute("data-css");
  })).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-css"] });

  let mode = "server";     // "server" | "local" | "cloud" (Firebase)
  const CLOUD = !!(window.FCE_FIREBASE && window.FCE_FIREBASE.apiKey);
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  let tab = "login";       // "login" | "register"

  const ERRORS = {
    invalid_credentials: "Sai tên đăng nhập hoặc mật khẩu.",
    account_not_found: "Trình duyệt này chưa có tài khoản tên này. Tài khoản được lưu riêng trên từng trình duyệt và thiết bị, và Safari có thể tự xoá dữ liệu nếu lâu không mở web. Nếu đã xuất file tiến độ, bấm \"Khôi phục tài khoản từ file\" bên dưới; nếu chưa, hãy tạo lại tài khoản cùng tên.",
    storage_blocked: "Trình duyệt đang chặn lưu dữ liệu (có thể do chế độ riêng tư/ẩn danh). Hãy mở web ở cửa sổ thường rồi tạo tài khoản lại.",
    username_taken: "Tên đăng nhập này đã có người dùng. Hãy chọn tên khác.",
    bad_username: "Tên đăng nhập phải dài 3–30 ký tự, chỉ gồm chữ không dấu, số và . _ -",
    bad_password: "Mật khẩu cần 8–72 ký tự và không được trùng tên đăng nhập.",
    rate_limited: "Bạn thử quá nhiều lần. Vui lòng đợi vài phút rồi thử lại.",
    not_configured: "Server chưa sẵn sàng lưu tài khoản (thư mục api/storage chưa ghi được).",
    storage_unavailable: "Server chưa sẵn sàng lưu tài khoản (thư mục api/storage chưa ghi được).",
    mismatch: "Hai mật khẩu chưa khớp nhau.",
    restore_bad: "File này không phải file tiến độ của FCE Practice.",
    restore_old: "File này được xuất từ phiên bản cũ nên chưa có thông tin tài khoản. Hãy tạo tài khoản cùng tên, rồi vào menu tài khoản → Nhập tiến độ từ file.",
    no_crypto: "Trình duyệt không hỗ trợ mã hoá mật khẩu ở chế độ cục bộ (cần mở qua http://localhost hoặc https).",
    network: "Không kết nối được server. Kiểm tra mạng rồi thử lại.",
    email_taken: "Email này đã được dùng để tạo tài khoản. Hãy đăng nhập, hoặc bấm \"Quên mật khẩu?\".",
    no_email: "Tài khoản này không khai báo email nên không tự lấy lại mật khẩu được. Hãy nhờ người quản lý lớp hỗ trợ.",
    reset_unknown: "Không tìm thấy tài khoản với tên đăng nhập hoặc email này.",
    cancelled: "",
    popup_blocked: "Trình duyệt đã chặn cửa sổ đăng nhập Google. Hãy cho phép cửa sổ bật lên (popup) cho trang này rồi bấm lại, hoặc đăng nhập bằng tên đăng nhập/email.",
    bad_email: "Email chưa đúng định dạng (ví dụ: ten@gmail.com).",
    bad_name: "Hãy nhập họ tên (2–40 ký tự).",
    bad_password_cloud: "Mật khẩu cần ít nhất 8 ký tự.",
    account_disabled: "Tài khoản này đã bị quản trị viên tạm khoá. Hãy liên hệ người quản lý lớp.",
    permission_denied: "Không có quyền truy cập dữ liệu. Có thể tài khoản đã bị khoá hoặc Firestore Rules chưa đúng.",
    cloud_load: "Không tải được Firebase. Kiểm tra mạng (hoặc tắt trình chặn quảng cáo) rồi tải lại trang.",
    cloud_error: "Có lỗi khi kết nối Firebase. Vui lòng thử lại.",
    bad_config: "Cấu hình Firebase chưa đúng (apiKey). Kiểm tra lại file firebase-config.js theo FIREBASE.md, bước 4.",
    bad_domain: "Tên miền này chưa được phép đăng nhập. Vào Firebase Console → Authentication → Settings → Authorized domains để thêm (FIREBASE.md, bước 2)."
  };

  /* ---------- Server ---------- */
  async function detectServer() {
    if (/\.github\.io$/.test(location.hostname)) return { mode: "local" }; // GitHub Pages không chạy PHP
    try {
      const r = await fetch(API, { credentials: "same-origin", headers: { Accept: "application/json" }, cache: "no-store" });
      const ct = r.headers.get("content-type") || "";
      if (!r.ok || !ct.includes("json")) return { mode: "local" };
      const d = await r.json();
      if (!d || d.enabled !== true) return { mode: "local", reason: "storage" };
      return { mode: "server", user: d.user };
    } catch (e) {
      return { mode: "local" };
    }
  }
  async function serverPost(body) {
    let r;
    try {
      r = await fetch(API, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) });
    } catch (e) { throw new Error("network"); }
    let d = {};
    try { d = await r.json(); } catch (e) { /* bỏ qua */ }
    if (!r.ok) throw new Error(d.error || "network");
    return d;
  }

  /* ---------- Cục bộ (chỉ để xem thử khi không có PHP) ---------- */
  const LOCAL_ACC = "fce.localAccounts", LOCAL_SES = "fce.localSession";
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } };
  const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
  async function pbkdf2(password, saltHex) {
    if (!window.crypto || !crypto.subtle) throw new Error("no_crypto");
    const salt = new Uint8Array(saltHex.match(/../g).map(h => parseInt(h, 16)));
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
    return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 150000, hash: "SHA-256" }, key, 256));
  }
  /* Chữ có dấu (ậ, ơ…) có thể được bàn phím gửi ở dạng dựng sẵn (NFC) hoặc tổ hợp (NFD), và bàn phím điện thoại
     hay thêm dấu cách ở cuối. Mật khẩu được chuẩn hoá trước khi băm; tài khoản cũ được thử thêm các biến thể. */
  const canonPw = pw => pw.trim().normalize("NFC");
  const pwVariants = pw => [...new Set([canonPw(pw), pw, pw.normalize("NFC"), pw.normalize("NFD"), pw.trim(), pw.trim().normalize("NFD"), pw + " "])];
  function saveAccounts(accounts) {
    localStorage.setItem(LOCAL_ACC, JSON.stringify(accounts)); // ném lỗi nếu trình duyệt không cho lưu
    if (JSON.stringify(lsGet(LOCAL_ACC, {})) !== JSON.stringify(accounts)) throw new Error("storage_blocked");
  }
  function askPersist() { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* bỏ qua */ } }
  async function localAuth(action, username, password) {
    const accounts = lsGet(LOCAL_ACC, {});
    const id = username.toLowerCase();
    if (action === "register") {
      if (accounts[id]) throw new Error("username_taken");
      const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
      accounts[id] = { u: username, salt, hash: await pbkdf2(canonPw(password), salt), c: new Date().toISOString().slice(0, 10) };
      try { saveAccounts(accounts); } catch (e) { throw new Error("storage_blocked"); }
    } else {
      const a = accounts[id];
      if (!a) throw new Error("account_not_found");
      let ok = false, first = true;
      for (const v of pwVariants(password)) {
        if (await pbkdf2(v, a.salt) === a.hash) { ok = true; break; }
        first = false;
      }
      if (!ok) throw new Error("invalid_credentials");
      if (!first) { // nâng cấp mã băm cũ sang dạng chuẩn
        a.hash = await pbkdf2(canonPw(password), a.salt);
        try { saveAccounts(accounts); } catch (e) { /* vẫn cho đăng nhập */ }
      }
    }
    const name = accounts[id].u;
    lsSet(LOCAL_SES, name);
    askPersist();
    return { user: { name } };
  }

  /* ---------- Giao diện đăng nhập ---------- */
  function setTab(t) {
    tab = t;
    document.querySelectorAll("[data-auth-tab]").forEach(b => b.classList.toggle("active", b.dataset.authTab === t));
    $("#confirmRow").hidden = t !== "register";
    $("#authHint").hidden = t !== "register";
    if (mode === "cloud") {
      const reg = t === "register";
      $("#nameRow").hidden = !reg; $("#emailRow").hidden = !reg;
      $("#authUserLabel").textContent = reg ? "Tên đăng nhập" : "Tên đăng nhập hoặc email";
      $("#authHint").textContent = "Tên đăng nhập 3–30 ký tự (chữ không dấu, số, dấu . _ -). Mật khẩu ít nhất 8 ký tự. Có Gmail thì bấm \"Đăng nhập bằng Google\" cho nhanh.";
      $("#forgotBtn").hidden = reg;
      $("#googleBox").hidden = false;
    }
    $("#authSubmit").textContent = t === "register" ? "Tạo tài khoản" : "Đăng nhập";
    $("#authPass").setAttribute("autocomplete", t === "register" ? "new-password" : "current-password");
    showError("");
    if ($("#authInfo")) $("#authInfo").hidden = true;
  }
  function showError(code) {
    const el = $("#authError");
    el.textContent = code ? (ERRORS[code] || "Có lỗi xảy ra, vui lòng thử lại.") : "";
    el.hidden = !code;
    if (code && $("#authInfo")) $("#authInfo").hidden = true;
  }
  function showLogin() {
    document.body.classList.remove("booting");
    $("#authScreen").hidden = false;
    $("#appShell").hidden = true;
    $("#authMode").innerHTML = mode === "cloud"
      ? "Đăng nhập bằng tên đăng nhập, email hoặc Google. Tiến độ học được <strong>lưu trên mạng</strong> – học trên máy nào cũng được."
      : mode === "local"
      ? "Tài khoản và tiến độ học được lưu <strong>trên trình duyệt của máy này</strong>. Muốn học tiếp trên máy khác, hãy dùng <em>Xuất tiến độ ra file</em> trong menu tài khoản."
      : EMBEDDED ? "Dùng chung tài khoản với website CareerAssistantAI." : "";
    $("#authMode").hidden = !$("#authMode").innerHTML;
    if ($("#restoreBtn")) $("#restoreBtn").hidden = mode !== "local";
    setTimeout(() => $("#authUser").focus(), 50);
  }

  $("#authScreen").addEventListener("click", e => {
    const t = e.target.closest("[data-auth-tab]"); if (t) setTab(t.dataset.authTab);
  });
  $("#pwToggle").addEventListener("click", () => {
    const show = $("#authPass").type === "password";
    $("#authPass").type = show ? "text" : "password";
    $("#authPass2").type = show ? "text" : "password";
    $("#pwToggle").textContent = show ? "Ẩn" : "Hiện";
    $("#pwToggle").setAttribute("aria-label", show ? "Ẩn mật khẩu" : "Hiện mật khẩu");
  });
  $("#authForm").addEventListener("submit", async e => {
    e.preventDefault();
    const username = $("#authUser").value.trim(), password = $("#authPass").value;
    if (mode === "cloud") return cloudSubmit(username, password);
    if (tab === "register") {
      if (!NAME_RE.test(username)) return showError("bad_username");
      if (password.length < 8 || password.length > 72 || password.toLowerCase() === username.toLowerCase()) return showError("bad_password");
      if (password !== $("#authPass2").value) return showError("mismatch");
    } else if (!username || !password) {
      return showError("invalid_credentials");
    }
    const btn = $("#authSubmit");
    btn.disabled = true; btn.textContent = "Đang xử lý…"; showError("");
    try {
      const d = mode === "server" ? await serverPost({ action: tab, username, password }) : await localAuth(tab, username, password);
      $("#authPass").value = ""; $("#authPass2").value = "";
      start(d.user);
    } catch (err) {
      showError(err.message);
    } finally {
      btn.disabled = false; btn.textContent = tab === "register" ? "Tạo tài khoản" : "Đăng nhập";
    }
  });

  /* ---------- Firebase ---------- */
  async function cloudSubmit(id, password) {
    const name = $("#authName").value.trim().replace(/\s+/g, " "), email = $("#authEmail").value.trim();
    if (tab === "register") {
      if (name.length < 2 || name.length > 40) return showError("bad_name");
      if (!NAME_RE.test(id)) return showError("bad_username");
      if (email && !EMAIL_RE.test(email)) return showError("bad_email");
      if (password.length < 8) return showError("bad_password_cloud");
      if (password !== $("#authPass2").value) return showError("mismatch");
    } else if (!id || !password) return showError("invalid_credentials");
    const btn = $("#authSubmit");
    btn.disabled = true; btn.textContent = "Đang xử lý…"; showError("");
    try {
      const u = tab === "register" ? await window.FCECloud.register(id, password, name, email) : await window.FCECloud.login(id, password);
      $("#authPass").value = ""; $("#authPass2").value = "";
      start(u);
    } catch (err) {
      showError(err.message);
    } finally {
      btn.disabled = false; btn.textContent = tab === "register" ? "Tạo tài khoản" : "Đăng nhập";
    }
  }
  $("#forgotBtn").addEventListener("click", async () => {
    const id = $("#authUser").value.trim();
    if (!id) { showInfo("Gõ tên đăng nhập hoặc email vào ô phía trên rồi bấm lại \"Quên mật khẩu?\"."); $("#authUser").focus(); return; }
    showError("");
    try { await window.FCECloud.resetPassword(id); showInfo("Đã gửi email đặt lại mật khẩu tới địa chỉ đã đăng ký. Kiểm tra cả thư mục Spam."); }
    catch (err) { showError(err.message); }
  });
  $("#googleBtn").addEventListener("click", async () => {
    const btn = $("#googleBtn"); btn.disabled = true; showError("");
    try { const u = await window.FCECloud.loginGoogle(); if (u) start(u); }
    catch (err) { if (err.message !== "cancelled") showError(err.message); }
    finally { btn.disabled = false; }
  });
  /* Lần đầu đăng nhập Firebase trên máy có tài khoản cũ (lưu trên trình duyệt): đề nghị chuyển tiến độ cũ sang. */
  function maybeMigrate(uid) {
    const flag = "fce.migrated:" + uid;
    if (lsGet(flag, false)) return;
    const ns = window.FCE_NS, mine = Object.keys(localStorage).filter(k => k.startsWith(ns) && !k.endsWith(":_sync"));
    const olds = Object.values(lsGet(LOCAL_ACC, {})).map(a => a.u).filter(u => Object.keys(localStorage).some(k => k.startsWith("fce:" + u.toLowerCase() + ":")));
    if (!olds.length) return;
    lsSet(flag, true);
    const hasProgress = mine.some(k => /:(level|vocab|dictation|history|writeTr)$/.test(k));
    const pick = olds.length === 1 ? olds[0] : prompt(`Máy này có tiến độ của các tài khoản cũ: ${olds.join(", ")}.\nGõ tên tài khoản muốn chuyển sang tài khoản email này (để trống nếu không chuyển):`, olds[0]);
    if (!pick || !olds.includes(pick)) return;
    if (!confirm(`Chuyển tiến độ học của tài khoản cũ "${pick}" (lưu trên máy này) sang tài khoản ${window.FCE_USER.email || window.FCE_USER.username || window.FCE_USER.name}?` + (hasProgress ? "\nTiến độ hiện có của tài khoản email sẽ bị thay thế." : ""))) return;
    const src = "fce:" + pick.toLowerCase() + ":";
    Object.keys(localStorage).filter(k => k.startsWith(src)).forEach(k => {
      const name = k.slice(src.length);
      if (name !== "_sync") localStorage.setItem(ns + name, localStorage.getItem(k));
    });
  }

  /* ---------- Vào ứng dụng ---------- */
  // Tải song song mọi file, nhưng chạy đúng thứ tự trong danh sách (async = false).
  // Trước đây tải lần lượt từng file: 87 file × một lượt mạng ≈ hàng chục giây trên GitHub Pages.
  function loadScripts(list) {
    return Promise.all(list.map(src => new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src + "?v=" + VER; s.async = false;
      s.onload = res; s.onerror = () => rej(new Error(src));
      document.body.appendChild(s);
    })));
  }
  // Tải trước (chưa chạy) trong lúc chờ kiểm tra đăng nhập và tải tiến độ, để lúc vào học file đã có sẵn
  function preload(list) {
    list.forEach(src => {
      const l = document.createElement("link");
      l.rel = "preload"; l.as = "script"; l.href = src + "?v=" + VER;
      document.head.appendChild(l);
    });
  }
  let started = false;
  function start(user) {
    if (started) { location.reload(); return; }
    started = true;
    window.FCE_USER = { name: user.name, mode, email: user.email, username: user.username, uid: user.uid, admin: !!user.admin };
    window.FCE_NS = mode === "cloud" ? "fce:u:" + user.uid + ":" : "fce:" + String(user.name).toLowerCase() + ":";
    if ($("#adminLink")) $("#adminLink").hidden = !user.admin;
    document.body.classList.remove("booting");
    $("#authScreen").hidden = true;
    $("#appShell").hidden = false;
    $("#userName").textContent = user.name;
    $("#menuName").textContent = user.name;
    $("#menuMode").textContent = mode === "local" ? "Tiến độ lưu trên trình duyệt của máy này" : "Đang tải tiến độ…";
    $("#userAvatar").textContent = (user.name[0] || "H").toUpperCase();
    // Tài khoản server: tải tiến độ từ server về trước khi các module đọc localStorage
    const ready = mode === "server" || mode === "cloud"
      ? loadScripts(["sync.js"]).then(() => window.FCESync.init()).then(() => { if (mode === "cloud") maybeMigrate(user.uid); }).catch(() => { /* vẫn học được, chỉ không đồng bộ */ })
      : Promise.resolve();
    // Giọng Mac thu sẵn (tools/tts-say.rb) chỉ dùng khi mở trên chính máy này; không có file thì bỏ qua
    const macVoices = () => /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? loadScripts(["audio/manifest-mac.js"]).catch(() => {}) : null;
    ready.then(macVoices).then(() => loadScripts(MODULES)).catch(err => {
      document.querySelector(".content").innerHTML = `<div class="page"><div class="empty">Không tải được ${err.message}. Hãy tải lại trang.</div></div>`;
    });
  }

  // Menu người dùng
  $("#userBtn").addEventListener("click", e => {
    e.stopPropagation();
    const m = $("#userMenu"); m.hidden = !m.hidden;
    $("#userBtn").setAttribute("aria-expanded", String(!m.hidden));
  });
  document.addEventListener("click", e => { if (!e.target.closest(".user-menu")) $("#userMenu").hidden = true; });
  $("#logoutBtn").addEventListener("click", async () => {
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (mode === "server") {
      try { if (window.FCESync) await window.FCESync.flush(); } catch (e) { /* vẫn thoát */ }
      try { await serverPost({ action: "logout" }); } catch (e) { /* vẫn thoát */ }
    }
    else if (mode === "cloud") {
      try { if (window.FCESync) await window.FCESync.flush(); } catch (e) { /* vẫn thoát */ }
      try { await window.FCECloud.logout(); } catch (e) { /* vẫn thoát */ }
    }
    else { try { localStorage.removeItem(LOCAL_SES); } catch (e) { /* bỏ qua */ } }
    location.reload();
  });

  // Xuất / nhập tiến độ (để chuyển sang máy hoặc trình duyệt khác)
  const PROGRESS_FORMAT = "fce-progress";
  $("#exportProgressBtn").addEventListener("click", () => {
    $("#userMenu").hidden = true;
    const ns = window.FCE_NS, data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(ns) && k !== ns + "_sync") data[k.slice(ns.length)] = localStorage.getItem(k);
    }
    const file = { format: PROGRESS_FORMAT, version: 1, user: window.FCE_USER.name, exported: new Date().toISOString(), data };
    // Kèm mã băm mật khẩu (không phải mật khẩu) để khôi phục được tài khoản trên trình duyệt khác
    if (mode === "local") { const acc = lsGet(LOCAL_ACC, {})[String(window.FCE_USER.name).toLowerCase()]; if (acc) file.account = acc; }
    const url = URL.createObjectURL(new Blob([JSON.stringify(file)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = `fce-tien-do-${window.FCE_USER.name}-${file.exported.slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  $("#importProgressBtn").addEventListener("click", () => { $("#userMenu").hidden = true; $("#progressFile").click(); });
  $("#progressFile").addEventListener("change", async e => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    let file;
    try { file = JSON.parse(await f.text()); } catch (err) { file = null; }
    if (!file || file.format !== PROGRESS_FORMAT || !file.data || typeof file.data !== "object") {
      alert("File này không phải file tiến độ của FCE Practice.");
      return;
    }
    const n = Object.keys(file.data).length;
    if (!confirm(`Nhập tiến độ của "${file.user}" (${n} mục, xuất ngày ${String(file.exported || "").slice(0, 10)}) vào tài khoản "${window.FCE_USER.name}"?\nTiến độ hiện có trên máy này sẽ bị thay bằng dữ liệu trong file.`)) return;
    const ns = window.FCE_NS;
    Object.keys(localStorage).filter(k => k.startsWith(ns) && k !== ns + "_sync").forEach(k => localStorage.removeItem(k));
    Object.entries(file.data).forEach(([k, v]) => { if (typeof v === "string") localStorage.setItem(ns + k, v); });
    if (window.FCESync) { try { await window.FCESync.flush(); } catch (err) { /* thử lại sau */ } }
    location.reload();
  });

  // Khôi phục tài khoản + tiến độ từ file ngay ở màn hình đăng nhập (chế độ cục bộ)
  function showInfo(text) { const el = $("#authInfo"); el.textContent = text || ""; el.hidden = !text; }
  if ($("#restoreBtn")) $("#restoreBtn").addEventListener("click", () => { showError(""); showInfo(""); $("#restoreFile").click(); });
  if ($("#restoreFile")) $("#restoreFile").addEventListener("change", async e => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    let file;
    try { file = JSON.parse(await f.text()); } catch (err) { file = null; }
    if (!file || file.format !== PROGRESS_FORMAT || !file.data || typeof file.data !== "object") {
      showError("restore_bad"); return;
    }
    const acc = file.account;
    if (!acc || !acc.u || !/^[0-9a-f]{32}$/.test(acc.salt || "") || !/^[0-9a-f]{64}$/.test(acc.hash || "") || !NAME_RE.test(acc.u)) {
      showError("restore_old"); return;
    }
    const id = acc.u.toLowerCase(), accounts = lsGet(LOCAL_ACC, {});
    if (accounts[id] && accounts[id].hash !== acc.hash &&
        !confirm(`Trình duyệt này đã có tài khoản "${accounts[id].u}" với mật khẩu khác. Thay bằng tài khoản và tiến độ trong file?`)) return;
    accounts[id] = { u: acc.u, salt: acc.salt, hash: acc.hash, c: acc.c || "" };
    try { saveAccounts(accounts); } catch (err) { showError("storage_blocked"); return; }
    const ns = "fce:" + id + ":";
    Object.keys(localStorage).filter(k => k.startsWith(ns)).forEach(k => localStorage.removeItem(k));
    Object.entries(file.data).forEach(([k, v]) => { if (typeof v === "string") try { localStorage.setItem(ns + k, v); } catch (err) { /* bỏ qua */ } });
    setTab("login");
    $("#authUser").value = acc.u;
    showInfo(`Đã khôi phục tài khoản "${acc.u}" và tiến độ học. Nhập mật khẩu để đăng nhập.`);
    $("#authPass").focus();
  });

  (async function boot() {
    if (CLOUD) {
      mode = "cloud";
      try {
        await loadScripts(["cloud.js"]);
        const u = await window.FCECloud.currentUser();
        if (u) { preload(["sync.js"].concat(MODULES)); return start(u); }
      } catch (err) {
        setTab("login"); showLogin(); showError(err.message === "account_disabled" ? "account_disabled" : "cloud_load"); return;
      }
      setTab("login"); showLogin(); return;
    }
    const s = await detectServer();
    mode = s.mode;
    if (mode === "server" && s.user) return start(s.user);
    if (mode === "local") {
      const name = lsGet(LOCAL_SES, null), acc = lsGet(LOCAL_ACC, {});
      if (name && acc[String(name).toLowerCase()]) return start({ name });
    }
    setTab("login");
    showLogin();
  })();
})();
