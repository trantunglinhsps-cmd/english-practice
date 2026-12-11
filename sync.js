/* FCE Practice AI – đồng bộ tiến độ học lên server (../api/fce_progress.php) khi đăng nhập bằng tài khoản server.
   - Khi mở trang: tải bản trên server, gộp với bản trên máy (bản sửa sau cùng thắng; lịch sử nộp đề được gộp từng bài).
   - Khi đang học: mỗi lần dữ liệu thay đổi, tự lưu lên server sau vài giây; khi đóng tab thì lưu ngay.
   Các module khác vẫn đọc/ghi localStorage như bình thường, file này theo dõi các thay đổi đó. */
(function () {
  "use strict";

  const API = (window.FCE_API_BASE || "../api/") + "fce_progress.php";
  /* Có BACKEND (Firebase – xem cloud.js): đồng bộ mọi mục của tài khoản. Không có: API PHP, chỉ các mục trong KEYS. */
  const BACKEND = window.FCE_SYNC_BACKEND || null;
  const KEYS = ["sessions", "history", "customTests", "vocab", "dictation", "dictRate", "voice", "skills", "buddy", "journey"];
  const NS = window.FCE_NS;
  const SKIP = ["_sync", "view", "viewArg"];
  const syncable = name => BACKEND ? !SKIP.includes(name) : KEYS.includes(name);
  function localNames() {
    const out = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(NS)) out.push(k.slice(NS.length)); }
    return out;
  }
  const META = NS + "_sync";
  const origSet = Storage.prototype.setItem, origRemove = Storage.prototype.removeItem;

  const rawGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const rawSet = (k, v) => { try { origSet.call(localStorage, k, v); } catch (e) { /* bỏ qua */ } };
  const rawRemove = k => { try { origRemove.call(localStorage, k); } catch (e) { /* bỏ qua */ } };
  const parse = s => { try { return s == null ? null : JSON.parse(s); } catch (e) { return null; } };

  let meta = parse(rawGet(META)) || {};
  meta.t = meta.t || {}; meta.cl = meta.cl || 0;
  const saveMeta = () => rawSet(META, JSON.stringify(meta));
  const dirty = new Set();
  let timer = null, status = "idle", lastSaved = null, retry = 0, inflight = false;

  /* ---------- Trạng thái hiển thị trong menu tài khoản ---------- */
  const fmt = d => d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  function setStatus(s) {
    status = s;
    const el = document.getElementById("menuMode"), btn = document.getElementById("userBtn");
    const text = {
      synced: "☁️ Đã lưu lên mạng" + (lastSaved ? " lúc " + fmt(lastSaved) : ""),
      saving: "☁️ Đang lưu tiến độ…",
      error: "⚠️ Chưa lưu được lên mạng – sẽ tự thử lại",
      offline: "⚠️ Không kết nối được mạng – tiến độ tạm lưu trên máy này",
      expired: "⚠️ Phiên đăng nhập đã hết hạn – hãy đăng xuất rồi đăng nhập lại",
      toolarge: "⚠️ Dữ liệu quá lớn để lưu lên mạng (giới hạn 1 MB)"
    }[s];
    if (el && text) el.textContent = text;
    if (btn) btn.classList.toggle("sync-warn", ["error", "offline", "expired", "toolarge"].includes(s));
  }

  function readKey(k) { return parse(rawGet(NS + k)); }
  function writeKey(k, d) { if (d === null || d === undefined) rawRemove(NS + k); else rawSet(NS + k, JSON.stringify(d)); }
  function mergeHistory(a, b, cl) {
    const byId = {};
    [a, b].forEach(list => (Array.isArray(list) ? list : []).forEach(r => {
      if (r && r.id != null && Number(r.date || 0) > cl) byId[String(r.id)] = r;
    }));
    return Object.values(byId).sort((x, y) => Number(y.date || 0) - Number(x.date || 0)).slice(0, 300);
  }

  /* ---------- Tải về khi mở trang ---------- */
  async function init() {
    let keys = {};
    if (BACKEND) {
      try { keys = await BACKEND.get(); }
      catch (e) { install(); setStatus(e.message === "expired" ? "expired" : "offline"); return; }
    } else {
    let res;
    try {
      const ctrl = new AbortController(), to = setTimeout(() => ctrl.abort(), 7000);
      res = await fetch(API, { credentials: "same-origin", headers: { Accept: "application/json" }, cache: "no-store", signal: ctrl.signal });
      clearTimeout(to);
    } catch (e) { install(); setStatus("offline"); return; }
    if (res.status === 401) { install(); setStatus("expired"); return; }
    let keys = {};
    try { if (!res.ok) throw new Error(); keys = (await res.json()).keys || {}; } catch (e) { install(); setStatus("offline"); return; }
    }

    const now = Date.now();
    const names = BACKEND ? [...new Set(Object.keys(keys).concat(localNames()))].filter(syncable) : KEYS;
    names.forEach(k => {
      const s = keys[k] && typeof keys[k] === "object" ? keys[k] : null;
      const st = s ? Number(s.t) || 0 : 0, lt = meta.t[k] || 0, hasLocal = rawGet(NS + k) !== null;
      if (k === "history") {
        const cl = Math.max(meta.cl || 0, s ? Number(s.cl) || 0 : 0);
        meta.cl = cl;
        const remote = s && Array.isArray(s.d) ? s.d : [];
        const merged = mergeHistory(readKey(k), remote, cl);
        if (merged.length || hasLocal) writeKey(k, merged);
        if (merged.length !== remote.length || (lt > st && hasLocal)) { meta.t[k] = Math.max(lt, st) || now; dirty.add(k); }
        else meta.t[k] = Math.max(lt, st);
      } else if (s && st > lt) {
        writeKey(k, s.d); meta.t[k] = st;
      } else if (hasLocal && (!s || lt > st)) {
        meta.t[k] = lt || now; dirty.add(k);
      }
    });
    saveMeta();
    install();
    lastSaved = new Date();
    setStatus("synced");
    if (dirty.size) schedule(800);
  }

  /* ---------- Theo dõi thay đổi ---------- */
  function track(k, removed, v) {
    if (typeof k !== "string" || !k.startsWith(NS)) return;
    const name = k.slice(NS.length);
    if (!syncable(name)) return;
    meta.t[name] = Date.now();
    if (name === "history" && (removed || v === "[]")) meta.cl = Date.now();
    saveMeta();
    dirty.add(name);
    schedule(2500);
  }
  let installed = false;
  function install() {
    if (installed) return; installed = true;
    Storage.prototype.setItem = function (k, v) { origSet.call(this, k, v); if (this === localStorage) track(k, false, String(v)); };
    Storage.prototype.removeItem = function (k) { origRemove.call(this, k); if (this === localStorage) track(k, true); };
    window.addEventListener("pagehide", () => push(true));
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") push(true); });
    window.addEventListener("online", () => { if (dirty.size) schedule(500); });
  }
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(() => push(false), ms); }

  /* ---------- Lưu lên server ---------- */
  async function push(keepalive) {
    if (!dirty.size || (inflight && !keepalive) || status === "expired") return;
    clearTimeout(timer);
    const sent = [...dirty];
    const body = { keys: {} };
    sent.forEach(k => {
      body.keys[k] = { t: meta.t[k] || Date.now(), d: readKey(k) };
      if (k === "history") body.keys[k].cl = meta.cl || 0;
    });
    const json = JSON.stringify(body);
    dirty.clear();
    if (!keepalive) { inflight = true; setStatus("saving"); }
    try {
      if (BACKEND) {
        try { await BACKEND.put(body.keys); }
        catch (e) {
          if (e.message === "expired" || e.message === "permission_denied") { sent.forEach(k => dirty.add(k)); setStatus("expired"); return; }
          if (e.message === "toolarge") { setStatus("toolarge"); return; }
          throw e;
        }
        lastSaved = new Date(); retry = 0;
        if (!dirty.size) setStatus("synced"); else schedule(1500);
        return;
      }
      const res = await fetch(API, {
        method: "POST", credentials: "same-origin", keepalive: !!keepalive && json.length < 60000,
        headers: { "Content-Type": "application/json", Accept: "application/json" }, body: json
      });
      if (res.status === 401) { sent.forEach(k => dirty.add(k)); setStatus("expired"); return; }
      if (res.status === 413) { setStatus("toolarge"); return; }
      if (!res.ok) throw new Error(String(res.status));
      lastSaved = new Date(); retry = 0;
      if (!dirty.size) setStatus("synced"); else schedule(1500);
    } catch (e) {
      sent.forEach(k => dirty.add(k));
      if (!keepalive) { setStatus(navigator.onLine === false ? "offline" : "error"); retry++; schedule(Math.min(60000, 4000 * Math.pow(2, retry))); }
    } finally {
      if (!keepalive) inflight = false;
    }
  }

  window.FCESync = {
    init,
    status: () => status,
    async flush() { if (dirty.size) await push(false); }
  };
})();
