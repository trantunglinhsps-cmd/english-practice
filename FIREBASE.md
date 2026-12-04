# Bật quản lý người dùng bằng Firebase (miễn phí)

Sau khi làm xong các bước dưới đây:

- Thầy cô đăng nhập theo cách nào cũng được:
  - **tên đăng nhập + mật khẩu** (giống bây giờ, email không bắt buộc), hoặc
  - **email + mật khẩu**, hoặc
  - bấm **Đăng nhập bằng Google** (không cần nhớ mật khẩu).
- Tiến độ học được lưu trên mạng nên học trên máy nào cũng được.
- Bạn vào **admin.html** để xem danh sách người đăng ký, ngày đăng ký, lần học gần nhất, cấp độ/XP, số từ đã thuộc, bài dictation, đề đã nộp và điểm.
- Ở trang đó bạn có thể gửi email đặt lại mật khẩu, khoá/mở khoá tài khoản, xoá dữ liệu và xuất danh sách ra file CSV (mở bằng Excel).

Gói miễn phí (Spark) của Firebase dư sức cho vài trăm người học. Firebase không yêu cầu thẻ thanh toán.

Mất khoảng 15 phút, chỉ làm một lần.

---

## Bước 1 – Tạo dự án Firebase

1. Vào <https://console.firebase.google.com> và đăng nhập bằng tài khoản Google của bạn.
2. Bấm **Create a project** (hoặc **Add project**).
3. Đặt tên, ví dụ `fce-practice`, rồi bấm **Continue**.
4. Ở màn hình Google Analytics, tắt **Enable Google Analytics** (không cần dùng), rồi bấm **Create project**.
5. Khi dự án tạo xong, bấm **Continue**.

## Bước 2 – Bật đăng nhập bằng email

1. Ở menu bên trái, chọn **Build → Authentication** rồi bấm **Get started**.
2. Ở tab **Sign-in method**, chọn **Email/Password**.
3. Bật dòng đầu tiên (**Email/Password**). Dòng *Email link* không cần bật.
4. Bấm **Save**.
5. Vẫn ở tab **Sign-in method**, bấm **Add new provider** → **Google**. Bật **Enable**, chọn email hỗ trợ (email của bạn), rồi bấm **Save**.
6. Chuyển sang tab **Settings → Authorized domains** và bấm **Add domain**.
7. Thêm tên miền web của bạn, ví dụ `ten-github.github.io` (không gõ `https://`, không gõ phần `/english-practice`).
8. Tuỳ chọn: ở **Templates**, bấm biểu tượng 🌐 để chọn ngôn ngữ **Vietnamese**. Email đặt lại mật khẩu sẽ gửi bằng tiếng Việt.

## Bước 3 – Tạo cơ sở dữ liệu Firestore

1. Ở menu bên trái, chọn **Build → Firestore Database** rồi bấm **Create database**.
2. Ở **Location**, chọn `asia-southeast1 (Singapore)` (gần Việt Nam nhất), rồi bấm **Next**.
3. Chọn **Start in production mode** rồi bấm **Create**.

## Bước 4 – Lấy cấu hình và điền vào web

1. Bấm biểu tượng ⚙️ cạnh **Project Overview**, chọn **Project settings**.
2. Kéo xuống mục **Your apps** và bấm biểu tượng **`</>`** (Web).
3. Đặt tên app, ví dụ `fce-web`. Không tích *Firebase Hosting*. Bấm **Register app**.
4. Firebase hiện một đoạn mã có `const firebaseConfig = { apiKey: "...", ... }`. Chép phần trong dấu `{ ... }`.
5. Mở file `firebase-config.js` trong thư mục web và sửa như sau:

```js
window.FCE_FIREBASE = {
  apiKey: "AIza…",
  authDomain: "fce-practice-xxxx.firebaseapp.com",
  projectId: "fce-practice-xxxx",
  storageBucket: "fce-practice-xxxx.appspot.com",
  messagingSenderId: "…",
  appId: "…"
};

window.FCE_ADMINS = ["email-quan-tri-cua-ban@gmail.com"];
```

Các giá trị này **không phải mật khẩu**. Firebase thiết kế để chúng nằm công khai trong web; dữ liệu được bảo vệ bằng Rules ở bước 5.

Nếu muốn, bạn có thể gửi đoạn cấu hình cho Claude để Claude điền giúp.

## Bước 5 – Đặt quyền truy cập (Rules)

1. Vào **Firestore Database → Rules**.
2. Xoá hết nội dung cũ, rồi dán toàn bộ nội dung file `firestore.rules` trong thư mục web.
3. Đổi `email-cua-ban@example.com` thành **đúng email quản trị** đã ghi ở bước 4. Nếu có nhiều người quản trị: `['a@gmail.com', 'b@gmail.com']`.
4. Bấm **Publish**.

Rules đảm bảo những điều sau:

- Mỗi người chỉ đọc và sửa được tiến độ của chính mình.
- Chỉ email quản trị (đã xác minh) mới xem được danh sách và dữ liệu của mọi người.
- Người bị khoá không lưu được tiến độ.

## Bước 6 – Đưa lên web và tạo tài khoản quản trị

1. Trong GitHub Desktop, chọn **Commit to main** rồi **Push origin**. Chờ 1–2 phút để web cập nhật.
2. Mở web và bấm **Đăng nhập bằng Google** bằng **email quản trị** (nếu đó là Gmail).
   - Đăng nhập Google thì email đã được xác minh sẵn, xong ngay.
   - Nếu email quản trị không phải Gmail: chọn **Tạo tài khoản**, điền email quản trị vào ô *Email*, sau đó mở hộp thư bấm liên kết **xác minh email** (xem cả Spam), rồi **đăng xuất và đăng nhập lại**.
3. Menu tài khoản (góc trên bên phải) sẽ có thêm mục **🛠️ Quản lý người dùng**. Hoặc mở thẳng `…/english-practice/admin.html`.

---

## Câu hỏi thường gặp

**Tài khoản cũ (tên đăng nhập) thì sao?**

Sau khi bật Firebase, mọi người tạo tài khoản mới (có thể đặt lại đúng tên đăng nhập cũ). Có hai cách mang tiến độ cũ sang:

- Lần đầu đăng nhập bằng email trên **đúng máy và trình duyệt** đã học trước đây, web sẽ hỏi có muốn chuyển tiến độ của tài khoản cũ sang không.
- Hoặc trước khi bật Firebase, dùng menu tài khoản → *Xuất tiến độ ra file*. Sau khi bật, dùng *Nhập tiến độ từ file*.

**Một thầy cô quên mật khẩu?**

- Tài khoản có khai báo email: ở màn hình đăng nhập, gõ tên đăng nhập hoặc email rồi bấm **Quên mật khẩu?**. Hoặc bạn vào trang quản trị, mở **Chi tiết** và bấm **Gửi email đặt lại mật khẩu**.
- Tài khoản chỉ có tên đăng nhập (không có email): không lấy lại mật khẩu được. Ở trang quản trị, bấm **Xoá dữ liệu** để giải phóng tên đăng nhập, rồi nhờ người đó tạo lại tài khoản. Vì vậy nên khuyên mọi người điền email, hoặc dùng **Đăng nhập bằng Google**.
- Người đăng nhập bằng Google thì không có mật khẩu riêng, không bao giờ quên.

**Xoá hẳn một tài khoản?**

- Ở trang quản trị, bấm **Xoá dữ liệu** để xoá tiến độ.
- Muốn xoá luôn email đăng nhập, vào Firebase Console → **Authentication → Users**, bấm ⋮ cạnh email đó → **Delete account**.

**Muốn tắt Firebase, quay về kiểu cũ?**

Trong `firebase-config.js`, đặt lại `window.FCE_FIREBASE = null;`.
