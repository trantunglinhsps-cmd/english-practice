/* FCE Practice AI – tài khoản và tiến độ trên Firebase (Authentication + Cloud Firestore).
   Chỉ dùng khi firebase-config.js đã điền window.FCE_FIREBASE. Dùng chung cho web học (auth.js, sync.js) và trang quản trị (admin.js).

   Dữ liệu trên Firestore:
   - usernames/{tên}: { uid, email } – tra tên đăng nhập ra email đăng nhập (chỉ đọc từng tên, không liệt kê được)
   - users/{uid}    : { name, username, email (email thật, có thể trống), createdAt, lastActive, disabled?, summary: { xp, level, title, vocabKnown, dictSets, writeSets, tests, lastTest } }
   - progress/{uid} : { keys: { [tên mục]: { t: thời điểm sửa, d: "dữ liệu dạng JSON", cl? } }, updatedAt }
   Quyền truy cập (ai đọc/sửa được gì) do Firestore Rules quyết định – xem FIREBASE.md. */
(function () {
  "use strict";
  const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
  let fb = null, loading = null, firstUser = null;

  function init() {
    if (fb) return Promise.resolve(fb);
    if (loading) return loading;
    loading = Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-auth.js"), import(SDK + "firebase-firestore.js")])
      .then(([A, U, F]) => {
        const app = A.initializeApp(window.FCE_FIREBASE);
        const auth = U.getAuth(app), db = F.getFirestore(app);
        fb = { A, U, F, app, auth, db };
        firstUser = new Promise(res => { const off = U.onAuthStateChanged(auth, u => { off(); res(u); }); });
        return fb;
      });
    return loading;
  }

  const ERR = {
    "auth/invalid-credential": "invalid_credentials", "auth/wrong-password": "invalid_credentials", "auth/user-not-found": "invalid_credentials",
    "auth/invalid-login-credentials": "invalid_credentials", "auth/email-already-in-use": "email_taken", "auth/invalid-email": "bad_email",
    "auth/missing-email": "bad_email", "auth/weak-password": "bad_password", "auth/too-many-requests": "rate_limited",
    "auth/network-request-failed": "network", "auth/user-disabled": "account_disabled", "permission-denied": "permission_denied",
    "auth/popup-blocked": "popup_blocked", "auth/popup-closed-by-user": "cancelled", "auth/cancelled-popup-request": "cancelled", "auth/account-exists-with-different-credential": "email_taken",
    "auth/operation-not-allowed": "not_configured", "auth/configuration-not-found": "not_configured", "unavailable": "network"
  };
  const wrap = e => { const m = ERR[e && e.code] || (e && /^auth\/(api-key-not-valid|invalid-api-key)/.test(e.code) ? "bad_config" : null) || (e && e.code === "auth/unauthorized-domain" ? "bad_domain" : null) || (e && /^[a-z_]+$/.test(e.message) ? e.message : "cloud_error"); const x = new Error(m); x.raw = e; return x; };
  const guard = fn => async (...a) => { try { return await fn(...a); } catch (e) { throw wrap(e); } };

  /* Tài khoản chỉ có tên đăng nhập (không nhập email) vẫn cần một "email" để Firebase đăng nhập:
     dùng địa chỉ giả <tên>@FAKE (đuôi .invalid không bao giờ nhận thư). */
  const FAKE = "users.fce-practice.invalid";
  const isFake = e => !e || String(e).toLowerCase().endsWith("@" + FAKE);
  const realEmail = e => isFake(e) ? "" : e;
  const NAME_RE = /^[a-z0-9._-]{3,30}$/;
  const isAdminUser = u => !!u && !isFake(u.email) && (window.FCE_ADMINS || []).map(s => String(s).toLowerCase()).includes(u.email.toLowerCase());
  const userOut = (u, p) => u && {
    uid: u.uid, email: realEmail(u.email), username: (p && p.username) || (isFake(u.email) ? u.email.split("@")[0] : ""),
    name: u.displayName || (p && p.name) || (u.email || "").split("@")[0], verified: u.emailVerified, admin: isAdminUser(u)
  };

  async function ensureProfile(u, name, username) {
    const { F, db } = fb, ref = F.doc(db, "users", u.uid), snap = await F.getDoc(ref);
    if (!snap.exists()) {
      const p = { name: name || u.displayName || (realEmail(u.email) || "").split("@")[0] || username || "Học viên", email: realEmail(u.email), username: username || (isFake(u.email) ? u.email.split("@")[0] : ""), createdAt: F.serverTimestamp(), lastActive: F.serverTimestamp() };
      await F.setDoc(ref, p);
      return p;
    }
    const p = snap.data();
    if (p.disabled) { await fb.U.signOut(fb.auth); throw new Error("account_disabled"); }
    return p;
  }

  /* Tóm tắt tiến độ để trang quản trị xem nhanh (tính từ dữ liệu đang lưu trên máy). */
  function summary(ns) {
    const get = k => { try { return JSON.parse(localStorage.getItem(ns + k)); } catch (e) { return null; } };
    const lv = window.FCELevel ? window.FCELevel.info() : null, L = get("level") || {};
    const vocab = get("vocab") || {}, hist = get("history") || [], last = hist[0];
    return {
      xp: lv ? lv.xp : Math.floor(L.xp || 0), level: lv ? lv.level : null, title: lv ? lv.title : "", streak: L.streak || 0, days: L.days || 0,
      vocabKnown: Object.values(vocab).filter(v => v && v.k).length,
      dictSets: Object.keys(get("dictation") || {}).length,
      writeSets: Object.keys(get("writeTr") || {}).length,
      tests: hist.length,
      lastTest: last ? { label: last.testLabel || last.testId || "", pts: last.pts, max: last.max, date: last.date } : null
    };
  }

  const api = {
    init,
    async currentUser() {
      await init();
      try { await fb.U.getRedirectResult(fb.auth); } catch (e) { /* đăng nhập Google bằng chuyển trang bị huỷ */ }
      const u = fb.auth.currentUser || await firstUser; if (!u) return null;
      return userOut(u, await ensureProfile(u));
    },
    /* id = tên đăng nhập hoặc email */
    login: guard(async (id, password) => {
      await init();
      const email = await api.emailOf(id);
      if (!email) throw new Error("invalid_credentials");
      const c = await fb.U.signInWithEmailAndPassword(fb.auth, email, password);
      return userOut(c.user, await ensureProfile(c.user));
    }),
    /* Tra tên đăng nhập → email đăng nhập (email giữ nguyên). */
    async emailOf(id) {
      await init();
      id = String(id || "").trim();
      if (id.includes("@")) return id;
      const n = id.toLowerCase(); if (!NAME_RE.test(n)) return null;
      const snap = await fb.F.getDoc(fb.F.doc(fb.db, "usernames", n));
      return snap.exists() ? snap.data().email : null;
    },
    register: guard(async (username, password, name, email) => {
      await init();
      const n = String(username).toLowerCase();
      if (!NAME_RE.test(n)) throw new Error("bad_username");
      if ((await fb.F.getDoc(fb.F.doc(fb.db, "usernames", n))).exists()) throw new Error("username_taken");
      const authEmail = email ? String(email).trim().toLowerCase() : n + "@" + FAKE;
      const c = await fb.U.createUserWithEmailAndPassword(fb.auth, authEmail, password);
      try { await fb.F.setDoc(fb.F.doc(fb.db, "usernames", n), { uid: c.user.uid, email: authEmail }); }
      catch (e) { try { await c.user.delete(); } catch (x) { /* bỏ qua */ } throw new Error("username_taken"); } // có người vừa lấy tên này
      await fb.U.updateProfile(c.user, { displayName: name });
      const p = await ensureProfile(c.user, name, n);
      if (email) { try { fb.auth.languageCode = "vi"; await fb.U.sendEmailVerification(c.user); } catch (e) { /* không bắt buộc */ } }
      return userOut(c.user, p);
    }),
    loginGoogle: guard(async () => {
      await init();
      const prov = new fb.U.GoogleAuthProvider();
      prov.setCustomParameters({ prompt: "select_account" });
      // Chỉ dùng cửa sổ bật lên: kiểu chuyển trang (redirect) bị trình duyệt mới làm mất phiên khi web không chạy trên tên miền firebaseapp.com
      const c = await fb.U.signInWithPopup(fb.auth, prov);
      return userOut(c.user, await ensureProfile(c.user, c.user.displayName));
    }),
    logout: guard(async () => { await init(); await fb.U.signOut(fb.auth); }),
    /* id = tên đăng nhập hoặc email; tài khoản không có email thật thì không gửi được */
    resetPassword: guard(async id => {
      await init();
      const email = await api.emailOf(id);
      if (!email) throw new Error("reset_unknown");
      if (isFake(email)) throw new Error("no_email");
      fb.auth.languageCode = "vi"; await fb.U.sendPasswordResetEmail(fb.auth, email);
    }),
    isFakeEmail: isFake,
    resendVerification: guard(async () => { await init(); if (fb.auth.currentUser) await fb.U.sendEmailVerification(fb.auth.currentUser); }),
    isAdmin: () => !!fb && isAdminUser(fb.auth.currentUser),

    /* ---- tiến độ của người đang đăng nhập ---- */
    getProgress: guard(async () => {
      await init(); const u = fb.auth.currentUser; if (!u) throw new Error("expired");
      const snap = await fb.F.getDoc(fb.F.doc(fb.db, "progress", u.uid)), keys = {};
      const raw = snap.exists() ? snap.data().keys || {} : {};
      Object.entries(raw).forEach(([k, v]) => { if (v && typeof v === "object") { let d = null; try { d = JSON.parse(v.d); } catch (e) { d = null; } keys[k] = { t: Number(v.t) || 0, d, cl: v.cl }; } });
      return keys;
    }),
    putProgress: guard(async (keys, ns) => {
      await init(); const u = fb.auth.currentUser; if (!u) throw new Error("expired");
      const out = {};
      Object.entries(keys).forEach(([k, v]) => { out[k] = { t: v.t, d: JSON.stringify(v.d === undefined ? null : v.d) }; if (v.cl != null) out[k].cl = v.cl; });
      if (JSON.stringify(out).length > 900000) throw new Error("toolarge");
      await fb.F.setDoc(fb.F.doc(fb.db, "progress", u.uid), { keys: out, updatedAt: fb.F.serverTimestamp() }, { merge: true });
      await fb.F.setDoc(fb.F.doc(fb.db, "users", u.uid), { lastActive: fb.F.serverTimestamp(), summary: summary(ns), name: u.displayName || "" }, { merge: true });
    }),

    /* ---- quản trị (Firestore Rules chỉ cho email quản trị làm các việc này) ---- */
    listUsers: guard(async () => {
      await init();
      const snap = await fb.F.getDocs(fb.F.collection(fb.db, "users"));
      const ms = v => (v && v.toMillis ? v.toMillis() : v || 0);
      return snap.docs.map(d => { const x = d.data(); return Object.assign({}, x, { uid: d.id, createdAt: ms(x.createdAt), lastActive: ms(x.lastActive) }); });
    }),
    userProgress: guard(async uid => {
      await init();
      const snap = await fb.F.getDoc(fb.F.doc(fb.db, "progress", uid)), out = {};
      Object.entries(snap.exists() ? snap.data().keys || {} : {}).forEach(([k, v]) => { try { out[k] = JSON.parse(v.d); } catch (e) { /* bỏ qua */ } });
      return out;
    }),
    setDisabled: guard(async (uid, disabled) => { await init(); await fb.F.updateDoc(fb.F.doc(fb.db, "users", uid), { disabled: !!disabled }); }),
    deleteUserData: guard(async uid => {
      await init();
      const snap = await fb.F.getDoc(fb.F.doc(fb.db, "users", uid)), un = snap.exists() ? snap.data().username : "";
      await fb.F.deleteDoc(fb.F.doc(fb.db, "progress", uid));
      if (un) await fb.F.deleteDoc(fb.F.doc(fb.db, "usernames", un)); // giải phóng tên đăng nhập
      await fb.F.deleteDoc(fb.F.doc(fb.db, "users", uid));
    })
  };

  window.FCECloud = api;
  /* Nguồn dữ liệu cho sync.js (thay cho API PHP). */
  window.FCE_SYNC_BACKEND = {
    label: "Firebase",
    get: () => api.getProgress(),
    put: keys => api.putProgress(keys, window.FCE_NS)
  };
})();
