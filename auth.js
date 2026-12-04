/* FCE Practice AI – đăng nhập bằng tên đăng nhập + mật khẩu.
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
  const VER = "20261204k"; // tăng số này mỗi lần sửa để trình duyệt tải bản mới
  const NAME_RE = /^[A-Za-z0-9._-]{3,30}$/;
  const MODULES = ["levels.js", "steps.js", "data.js", "de/de4.js", "de/de5.js", "de/de6.js", "de/de7.js", "de/de8.js", "de/skills-t1.js", "de/skills-t2.js", "de/skills-t3.js", "de/skills-t4.js", "de/skills-t5.js", "de/skills-t6.js", "de/skills-t7.js", "de/skills-t8.js", "vocab-data.js", "vocab-data-2.js", "dictation-data.js", "dictation-data-2.js","dictation-data-3.js", "vocab-defs.js","vocab-data-3.js", "write-data.js","write-data-2.js", "vocab.js", "dictation.js", "write.js", "grader.js", "skills.js", "editor.js", "app.js"];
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

  let mode = "server";     // "server" | "local"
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
    network: "Không kết nối được server. Kiểm tra mạng rồi thử lại."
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
    $("#authMode").innerHTML = mode === "local"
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

  /* ---------- Vào ứng dụng ---------- */
  function loadScripts(list) {
    return list.reduce((p, src) => p.then(() => new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src + "?v=" + VER; s.onload = res; s.onerror = () => rej(new Error(src));
      document.body.appendChild(s);
    })), Promise.resolve());
  }
  let started = false;
  function start(user) {
    if (started) { location.reload(); return; }
    started = true;
    window.FCE_USER = { name: user.name, mode };
    window.FCE_NS = "fce:" + String(user.name).toLowerCase() + ":";
    document.body.classList.remove("booting");
    $("#authScreen").hidden = true;
    $("#appShell").hidden = false;
    $("#userName").textContent = user.name;
    $("#menuName").textContent = user.name;
    $("#menuMode").textContent = mode === "local" ? "Tiến độ lưu trên trình duyệt của máy này" : "Đang tải tiến độ…";
    $("#userAvatar").textContent = (user.name[0] || "H").toUpperCase();
    // Tài khoản server: tải tiến độ từ server về trước khi các module đọc localStorage
    const ready = mode === "server"
      ? loadScripts(["sync.js"]).then(() => window.FCESync.init()).catch(() => { /* vẫn học được, chỉ không đồng bộ */ })
      : Promise.resolve();
    ready.then(() => loadScripts(MODULES)).catch(err => {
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
