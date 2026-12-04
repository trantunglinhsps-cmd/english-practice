/* Cấu hình Firebase – xem hướng dẫn trong FIREBASE.md.
   Chưa điền (để null) thì web chạy như cũ: tài khoản lưu trên trình duyệt của từng máy.
   Điền xong thì mọi người đăng nhập bằng email, tiến độ lưu trên Firebase và bạn quản lý được ở trang admin.html.
   Các giá trị dưới đây KHÔNG phải mật khẩu – Firebase cho phép để công khai; dữ liệu được bảo vệ bằng Firestore Rules. */
window.FCE_FIREBASE = {
  apiKey: "AIzaSyAau1mErVEmDqjV1d8tRMCUylSjPHvrz00",
  authDomain: "english-practice-62e68.firebaseapp.com",
  projectId: "english-practice-62e68",
  storageBucket: "english-practice-62e68.firebasestorage.app",
  messagingSenderId: "835286909897",
  appId: "1:835286909897:web:18daefe35426cc188a1e18"
};

/* Ví dụ sau khi điền (chép từ Firebase Console → Project settings → Your apps → SDK setup and configuration → Config):
window.FCE_FIREBASE = {
  apiKey: "AIza...",
  authDomain: "ten-du-an.firebaseapp.com",
  projectId: "ten-du-an",
  storageBucket: "ten-du-an.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef"
};
*/

/* Email của người quản trị (phải trùng email ghi trong Firestore Rules). Có thể ghi nhiều email. */
window.FCE_ADMINS = ["trantunglinhsps@gmail.com"];
