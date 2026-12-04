/* FCE Practice AI – trang quản lý người dùng (chỉ email quản trị trong firebase-config.js + Firestore Rules mới xem được).
   Xem danh sách người đăng ký, tiến độ, gửi email đặt lại mật khẩu, khoá/mở khoá, xoá dữ liệu, xuất CSV. */
(function () {
  "use strict";
  const root = document.getElementById("adminRoot");
  const C = window.FCECloud;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtDate = ms => ms ? new Date(ms).toLocaleDateString("vi-VN") : "–";
  const fmtDT = ms => ms ? new Date(ms).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" }) : "–";
  const ago = ms => {
    if (!ms) return "chưa học";
    const d = Math.floor((Date.now() - ms) / 86400000);
    return d <= 0 ? "hôm nay" : d === 1 ? "hôm qua" : d + " ngày trước";
  };
  try { const th = localStorage.getItem("fce.theme"); if (th === "light" || th === "dark") document.documentElement.dataset.theme = th; } catch (e) { /* bỏ qua */ }

  const BADGES = { streak7: "🔥 Lửa không tắt", early: "🐓 Gà gáy sớm", review: "🔁 Không bỏ cuộc", perfect: "🎯 Bách phát bách trúng" };
  const st = { users: [], q: "", sort: "lastActive", open: null, detail: {}, me: null, busy: false };

  function msg(html) { root.innerHTML = `<div class="panel admin-msg">${html}</div>`; }

  async function boot() {
    if (!window.FCE_FIREBASE || !window.FCE_FIREBASE.apiKey) return msg(`<h2>Chưa cấu hình Firebase</h2><p>Hãy làm theo hướng dẫn trong <code>FIREBASE.md</code> rồi điền <code>firebase-config.js</code>.</p>`);
    let me;
    try { me = await C.currentUser(); } catch (e) { return msg(`<h2>Không tải được Firebase</h2><p class="muted">${esc(e.message)}</p>`); }
    if (!me) return msg(`<h2>Chưa đăng nhập</h2><p>Hãy <a href="./">đăng nhập ở trang học</a> bằng email quản trị, rồi quay lại trang này.</p>`);
    st.me = me;
    if (!me.admin) return msg(`<h2>Không có quyền</h2><p>Tài khoản <strong>${esc(me.email)}</strong> không phải quản trị viên. Email quản trị được khai báo trong <code>firebase-config.js</code> và Firestore Rules.</p>`);
    if (!me.verified) return msg(`<h2>Cần xác minh email</h2><p>Để bảo mật, tài khoản quản trị phải xác minh email trước. Mở hộp thư <strong>${esc(me.email)}</strong>, bấm vào liên kết xác minh của Firebase, sau đó <strong>đăng xuất và đăng nhập lại</strong> ở trang học.</p>
      <p><button class="btn btn-primary" data-a="resend">Gửi lại email xác minh</button></p>`);
    await load();
  }
  async function load() {
    root.innerHTML = `<div class="empty">Đang tải danh sách…</div>`;
    try { st.users = await C.listUsers(); }
    catch (e) { return msg(`<h2>Không đọc được danh sách</h2><p>${e.message === "permission_denied" ? "Firestore Rules chưa cho email này quyền quản trị. Kiểm tra lại email trong Rules (xem FIREBASE.md, bước 5)." : esc(e.message)}</p>`); }
    render();
  }

  function filtered() {
    const q = st.q.trim().toLowerCase();
    const list = st.users.filter(u => !q || (u.name || "").toLowerCase().includes(q) || (u.email || "").toLowerCase().includes(q) || (u.username || "").toLowerCase().includes(q));
    const key = { lastActive: u => -(u.lastActive || 0), createdAt: u => -(u.createdAt || 0), xp: u => -((u.summary || {}).xp || 0), name: u => (u.name || "").toLowerCase() }[st.sort];
    return list.sort((a, b) => { const x = key(a), y = key(b); return x < y ? -1 : x > y ? 1 : 0; });
  }

  function render() {
    const all = st.users, week = Date.now() - 7 * 86400000;
    const active = all.filter(u => u.lastActive > week).length, locked = all.filter(u => u.disabled).length;
    const list = filtered();
    root.innerHTML = `
      <div class="page-head"><div><h1>👥 Người dùng</h1><p class="muted">Đăng nhập: ${esc(st.me.email)} • dữ liệu cập nhật khi người học lưu tiến độ</p></div>
        <div class="ed-row"><button class="btn btn-ghost" data-a="reload">↻ Tải lại</button><button class="btn btn-primary" data-a="csv">⬇️ Xuất CSV</button></div></div>
      <div class="stats admin-stats">
        <div class="stat"><div class="v">${all.length}</div><div class="l">Tài khoản</div></div>
        <div class="stat"><div class="v">${active}</div><div class="l">Học trong 7 ngày</div></div>
        <div class="stat"><div class="v">${all.filter(u => (u.summary || {}).tests).length}</div><div class="l">Đã nộp ít nhất 1 đề</div></div>
        <div class="stat"><div class="v">${locked}</div><div class="l">Đang bị khoá</div></div>
      </div>
      <div class="ed-row admin-tools">
        <input class="input" id="q" placeholder="Tìm theo tên hoặc email…" value="${esc(st.q)}">
        <label class="ed-field inline"><span>Sắp xếp</span><select class="input sel" id="sort">
          ${[["lastActive", "Học gần nhất"], ["createdAt", "Mới đăng ký"], ["xp", "XP cao nhất"], ["name", "Tên A–Z"]].map(([v, l]) => `<option value="${v}" ${st.sort === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      </div>
      <div class="panel admin-table-wrap"><table class="admin-table">
        <thead><tr><th>Người dùng</th><th>Đăng ký</th><th>Học gần nhất</th><th>Cấp / XP</th><th>Từ vựng</th><th>Dictation</th><th>Đề đã nộp</th><th></th></tr></thead>
        <tbody>${list.length ? list.map(row).join("") : `<tr><td colspan="8" class="muted">Không có người dùng nào.</td></tr>`}</tbody>
      </table></div>`;
  }
  function row(u) {
    const s = u.summary || {}, open = st.open === u.uid;
    return `<tr class="${u.disabled ? "locked" : ""} ${open ? "open" : ""}">
        <td><strong>${esc(u.name || "(chưa đặt tên)")}</strong>${u.disabled ? ` <span class="badge bad">Đã khoá</span>` : ""}${u.uid === st.me.uid ? ` <span class="badge read">Bạn</span>` : ""}<div class="muted sm">${u.username ? "👤 " + esc(u.username) : ""}${u.username && u.email ? " • " : ""}${u.email ? esc(u.email) : u.username ? "" : "–"}</div></td>
        <td>${fmtDate(u.createdAt)}</td>
        <td title="${fmtDT(u.lastActive)}">${ago(u.lastActive)}</td>
        <td>${s.level ? "Cấp " + s.level : "–"}<div class="muted sm">${s.xp || 0} XP${s.title ? " • " + esc(s.title) : ""}</div></td>
        <td>${s.vocabKnown || 0}</td>
        <td>${s.dictSets || 0} bài</td>
        <td>${s.tests || 0}${s.lastTest ? `<div class="muted sm">gần nhất ${s.lastTest.pts}/${s.lastTest.max}</div>` : ""}</td>
        <td><button class="btn btn-ghost sm" data-a="open" data-id="${u.uid}">${open ? "Đóng" : "Chi tiết"}</button></td>
      </tr>${open ? `<tr class="detail"><td colspan="8">${detail(u)}</td></tr>` : ""}`;
  }
  function detail(u) {
    const d = st.detail[u.uid];
    const actions = `<div class="ed-row admin-actions">
        ${u.email ? `<button class="btn btn-ghost sm" data-a="reset" data-id="${u.uid}">✉️ Gửi email đặt lại mật khẩu</button>`
          : `<span class="muted sm">Tài khoản không có email nên không gửi được email đặt lại mật khẩu. Nếu người này quên mật khẩu: bấm Xoá dữ liệu để giải phóng tên đăng nhập, rồi nhờ họ tạo lại tài khoản.</span>`}
        ${u.uid === st.me.uid ? "" : `<button class="btn btn-ghost sm" data-a="lock" data-id="${u.uid}">${u.disabled ? "🔓 Mở khoá" : "🔒 Khoá tài khoản"}</button>
        <button class="btn btn-ghost sm danger" data-a="del" data-id="${u.uid}">🗑️ Xoá dữ liệu</button>`}</div>`;
    if (!d) return `<div class="muted">Đang tải tiến độ…</div>${actions}`;
    if (d.error) return `<div class="ed-errors">${esc(d.error)}</div>${actions}`;
    const L = d.level || {}, hist = Array.isArray(d.history) ? d.history : [], vocab = d.vocab || {}, dict = d.dictation || {}, tr = d.writeTr || {};
    const badges = Object.keys(L.badges || {});
    return `<div class="admin-detail">
        <div><h4>Chăm chỉ</h4><ul>
          <li>${Math.floor(L.xp || 0)} XP • chuỗi ${L.streak || 0} ngày (dài nhất ${L.best || 0}) • đã học ${L.days || 0} ngày</li>
          <li>Ngày học gần nhất: ${esc(L.last || "–")}</li>
          <li>Huy hiệu: ${badges.length ? badges.map(b => esc(BADGES[b] || b)).join(", ") : "chưa có"}</li>
          <li>Từ vựng: thuộc ${Object.values(vocab).filter(v => v && v.k).length} từ, đã luyện ${Object.keys(vocab).length} từ</li>
          <li>Dictation: ${Object.keys(dict).length} bài${Object.keys(dict).length ? " (" + Object.entries(dict).map(([k, v]) => esc(k) + " " + v.best + "%").join(", ") + ")" : ""}</li>
          <li>Viết câu: ${Object.keys(tr).length} bài${Object.keys(tr).length ? " (" + Object.entries(tr).map(([k, v]) => esc(k) + " " + v.best + "%").join(", ") + ")" : ""}</li>
        </ul></div>
        <div><h4>Đề đã nộp gần đây</h4>${hist.length ? `<table class="admin-mini"><tr><th>Ngày</th><th>Đề</th><th>Chế độ</th><th>Điểm</th></tr>
          ${hist.slice(0, 10).map(h => `<tr><td>${fmtDate(h.date)}</td><td>${esc(h.testLabel || h.testId)}</td><td>${h.mode === "exam" ? "Thi thử" : "Luyện"}</td><td>${h.pts}/${h.max}</td></tr>`).join("")}</table>` : `<p class="muted">Chưa nộp đề nào.</p>`}</div>
      </div>${actions}`;
  }

  function csv() {
    const head = ["Họ tên", "Tên đăng nhập", "Email", "Ngày đăng ký", "Học gần nhất", "Cấp", "XP", "Từ đã thuộc", "Bài dictation", "Bài viết câu", "Đề đã nộp", "Điểm đề gần nhất", "Trạng thái"];
    const rows = filtered().map(u => { const s = u.summary || {}; return [u.name, u.username || "", u.email || "", fmtDate(u.createdAt), fmtDT(u.lastActive), s.level || "", s.xp || 0, s.vocabKnown || 0, s.dictSets || 0, s.writeSets || 0, s.tests || 0, s.lastTest ? s.lastTest.pts + "/" + s.lastTest.max : "", u.disabled ? "Đã khoá" : "Hoạt động"]; });
    const text = "﻿" + [head].concat(rows).map(r => r.map(v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `fce-nguoi-dung-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  root.addEventListener("input", e => { if (e.target.id === "q") { st.q = e.target.value; const pos = e.target.selectionStart; render(); const q = document.getElementById("q"); q.focus(); q.setSelectionRange(pos, pos); } });
  root.addEventListener("change", e => { if (e.target.id === "sort") { st.sort = e.target.value; render(); } });
  root.addEventListener("click", async e => {
    const b = e.target.closest("[data-a]"); if (!b || b.disabled) return;
    const u = st.users.find(x => x.uid === b.dataset.id);
    switch (b.dataset.a) {
      case "resend": try { await C.resendVerification(); b.textContent = "Đã gửi – kiểm tra hộp thư"; b.disabled = true; } catch (err) { alert("Không gửi được: " + err.message); } break;
      case "reload": st.detail = {}; await load(); break;
      case "csv": csv(); break;
      case "open":
        st.open = st.open === u.uid ? null : u.uid; render();
        if (st.open && !st.detail[u.uid]) {
          try { st.detail[u.uid] = await C.userProgress(u.uid); } catch (err) { st.detail[u.uid] = { error: "Không đọc được tiến độ: " + err.message }; }
          render();
        }
        break;
      case "reset":
        if (!confirm(`Gửi email đặt lại mật khẩu tới ${u.email}?`)) break;
        try { await C.resetPassword(u.email); alert(`Đã gửi. ${u.name || u.email} mở email (xem cả Spam) và bấm liên kết để đặt mật khẩu mới.`); } catch (err) { alert("Không gửi được: " + err.message); }
        break;
      case "lock":
        if (!confirm(u.disabled ? `Mở khoá tài khoản ${u.email || u.username}?` : `Khoá tài khoản ${u.email || u.username}? Người này sẽ không đăng nhập và lưu tiến độ được nữa cho tới khi bạn mở khoá.`)) break;
        try { await C.setDisabled(u.uid, !u.disabled); u.disabled = !u.disabled; render(); } catch (err) { alert("Không thực hiện được: " + err.message); }
        break;
      case "del":
        if (!confirm(`Xoá TOÀN BỘ tiến độ học của ${u.name || ""} (${u.email || u.username})?\nKhông thể hoàn tác. Tên đăng nhập (nếu có) được giải phóng để tạo lại. Tài khoản đăng nhập vẫn còn trong Firebase – muốn xoá hẳn, vào Firebase Console → Authentication.`)) break;
        try { await C.deleteUserData(u.uid); st.users = st.users.filter(x => x.uid !== u.uid); st.open = null; render(); } catch (err) { alert("Không xoá được: " + err.message); }
        break;
    }
  });

  boot();
})();
