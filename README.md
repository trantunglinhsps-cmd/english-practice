# FCE Practice AI

Web luyện thi Cambridge B2 First đủ 5 kỹ năng (Reading, Use of English, Listening, Writing, Speaking): học từ vựng theo chủ đề, luyện dictation, practice đề, thi thử, lịch sử làm bài, công cụ nhập đề.

Thanh menu bên trái:
- **Cấp độ & danh hiệu** – luyện tập được cộng XP (điểm chăm chỉ), lên 10 cấp từ 🐣 Tân binh mới nở đến 👑 Huyền thoại FCE, kèm 4 huy hiệu (học 7 ngày liền, học trước 7 giờ sáng, ôn hết câu sai, đúng 100% một bài). XP chỉ tăng; mỗi câu chỉ tính một lần mỗi ngày. Sửa danh hiệu/mốc XP trong `levels.js` (mảng `LEVELS`).
- **Học** – *Từ vựng theo chủ đề* (Danh sách từ, Thẻ ghi nhớ, Trắc nghiệm, Nghe & viết, Điền từ vào câu, Trò chơi: Nối từ / Xếp chữ / Thử thách 60 giây / Bắn cá mập (gõ từ để bắn, có âm thanh, 3 tốc độ, tàu chở nhân vật Bạn đồng hành; file vocab-shark.js), Đoán từ qua định nghĩa tiếng Anh), *Luyện Dictation*, *Luyện viết câu* (dịch câu Việt → Anh; viết lại câu giữ nguyên nghĩa theo phần mở đầu hoặc từ khoá kiểu FCE Part 4; tả tranh bằng từ cho sẵn, có từ gây nhiễu; tự lưu bài đang làm dở kể cả câu đang viết, có nút quay lại câu trước và làm lại câu). Dictation và các tab Trắc nghiệm / Nghe & viết / Điền từ / Đoán từ cũng có thanh tiến độ từng câu, nút câu trước và tự lưu lượt đang làm dở.
- **Luyện tập** – 5 mục Reading, Use of English, Listening, Writing, Speaking. Chọn Part rồi chọn bài (lấy từ các đề), làm xong bấm Kiểm tra để xem đáp án và giải thích. **Ôn câu sai** gom mọi câu sai/đúng một phần (Reading, UoE, Listening) để làm lại; làm đúng thì câu đó được gỡ khỏi danh sách.
- **Luyện tập theo Part** – bài lấy từ Đề 1–10 (data.js, de4–de8, de16–de17).
- **Luyện đề** – Đề 1–10 (file de9–de15, de18–de20; và đề tự soạn); mỗi đề một mục, mở đề sẽ thấy trang chọn kỹ năng.
- **Thi thử** – Đề thi 1–10, soạn riêng nên không trùng câu hỏi với hai mục trên (dùng kiến thức đã học nhưng tình huống mới). Làm như thi thật: tính giờ, chỉ xem đáp án sau khi nộp, không chuyển kỹ năng giữa chừng.

Mỗi đề chỉ thuộc một mục. Đề có thể ghi `use: "drill"`, `"test"` hoặc `"exam"`; nếu không ghi thì Đề 1–8 vào Luyện tập, còn lại vào Luyện đề (xem `DRILL_IDS` trong `app.js`).
- **Cài đặt** – Giọng đọc (dùng cho cả web) và Giao diện sáng/tối/theo hệ thống.

Web là các file HTML/CSS/JS tĩnh, chạy miễn phí trên **GitHub Pages**. Mặc định tài khoản và tiến độ học lưu trên trình duyệt của từng học viên (đổi máy: menu tài khoản → *Xuất / Nhập tiến độ*).

**Quản lý người dùng:** làm theo [FIREBASE.md](FIREBASE.md) (miễn phí, khoảng 15 phút) để mọi người đăng nhập bằng email, tiến độ lưu trên mạng và bạn xem/quản lý tất cả tài khoản ở trang `admin.html`.

## Cập nhật web (mỗi lần sửa)

1. Sửa file trong thư mục này (hoặc nhờ Claude sửa).
2. Mở **GitHub Desktop** → ô *Summary* ở góc dưới trái ghi ngắn gọn đã sửa gì → bấm **Commit to main**.
3. Bấm **Push origin** ở thanh trên cùng.

Khi sửa file .js/.css, tăng mã phiên bản `VER` trong `auth.js` và `?v=` trong `index.html` (Claude tự làm khi sửa giúp) để trình duyệt của học viên tải bản mới ngay.

Khoảng 1–2 phút sau web tự cập nhật. Học viên đang mở web chỉ cần tải lại trang (có thể mất tới 10 phút do trình duyệt lưu bản cũ).

## Cài đặt lần đầu (chỉ làm một lần)

1. GitHub Desktop → **File → Add Local Repository…** → chọn thư mục này → bấm *create a repository* nếu được hỏi → **Create Repository**.
2. Bấm **Publish repository** → bỏ chọn *Keep this code private* (GitHub Pages miễn phí cần repo công khai) → **Publish Repository**.
3. Trên github.com, mở repo → **Settings → Pages** → *Source*: **Deploy from a branch** → Branch **main**, thư mục **/ (root)** → **Save**.
4. Sau 1–2 phút web có ở `https://<tên-github>.github.io/english-practice/`.

## Các file

| File | Nội dung |
|---|---|
| `index.html`, `styles.css` | Giao diện |
| `auth.js` | Đăng nhập, menu tài khoản, xuất/nhập tiến độ |
| `firebase-config.js` | Cấu hình Firebase và email quản trị (để `null` = không dùng Firebase) |
| `cloud.js` | Đăng nhập email và lưu tiến độ trên Firebase |
| `admin.html`, `admin.js` | Trang quản lý người dùng (chỉ email quản trị) |
| `firestore.rules` | Quyền truy cập dữ liệu, dán vào Firebase Console |
| `FIREBASE.md` | Hướng dẫn bật Firebase từng bước |
| `GOOGLE-TTS.md` | Hướng dẫn tạo giọng đọc AI thu sẵn cho Listening (Google Cloud TTS) |
| `tools/tts-kokoro.rb`, `tools/tts-kokoro.html`, `tools/tts-manifest.rb` | Tạo giọng Listening, Speaking (giám khảo), Từ vựng, Dictation và Hành trình bằng Kokoro (miễn phí, Apache 2.0, được đăng công khai): chạy `ruby tools/tts-kokoro.rb` rồi mở `http://localhost:8004`. Kết quả: `audio/kokoro/`, `audio/manifest.js`, `audio/cast-kokoro.json`. Từ nước ngoài bị đọc sai: thêm cách đọc vào `SAY` trong `tts-kokoro.rb`, xoá file của câu đó rồi chạy lại |
| `tools/tts-gen.rb`, `tools/tts-plan.js` | Công cụ tạo file âm thanh bằng Google (trả phí sau phần miễn phí): `audio/<mã>.mp3`, `audio/manifest.js`, `audio/cast.json` |
| `tools/tts-say.rb` | Giọng Mac miễn phí, **chỉ để tự học trên máy này** (giấy phép macOS không cho đăng công khai; đã có trong `.gitignore`): tạo `audio/<mã>.m4a` (`ruby tools/tts-say.rb --voices` để xem giọng) |
| `steps.js` | Thanh tiến độ dạng ô số (bấm để xem lại câu đã làm) và khoá phím Enter sau khi chấm, dùng chung cho Dictation, Luyện viết câu, Từ vựng |
| `levels.js` | Cấp độ, danh hiệu, huy hiệu, cộng XP, màn chúc mừng lên cấp |
| `sounds/applause.mp3` | Tiếng vỗ tay khi lên cấp |
| `app.js` | Thanh menu, Luyện tập theo Part, Ôn câu sai, Luyện đề, Thi thử, Cài đặt, chấm điểm, lịch sử |
| `grader.js` | Chấm sơ bộ Writing/Speaking ngay trên trình duyệt (không dùng AI) |
| `skills.js` | Bài Listening, Writing, Speaking (giọng AI thu sẵn trong `audio/` nếu có, nếu không thì giọng trình duyệt; ghi âm, tự chấm) |
| `de/skills-t1.js` … `de/skills-t15.js` | Nội dung Listening/Writing/Speaking của Đề 1–15 |
| `data.js` | Đề 1–3 |
| `de/de4.js` … `de/de20.js` | Mỗi đề một file. Luyện tập: data.js (Đề 1–3), de4–de8, de16–de17 (Đề 9–10). Luyện đề: de9–de15, de18–de20 (hiển thị Đề 1–10) |
| `de/thi1.js` … `de/thi10.js` | Đề thi 1–10 cho mục Thi thử (`use: "exam"`) |
| `de/skills-x1.js` … `de/skills-x10.js` | Listening/Writing/Speaking của Đề thi 1–10 |
| `vocab-data.js`, `vocab-data-2.js`, `vocab-data-3.js`, `vocab.js` | Từ vựng theo chủ đề (20 chủ đề × 30 từ = 600 từ; `vocab-data-3.js` chứa 360 từ bổ sung kèm định nghĩa tiếng Anh) |
| `vocab-defs.js` | Định nghĩa tiếng Anh của 240 từ đầu (dùng cho tab Đoán từ) |
| `dictation-data.js`, `dictation-data-2.js`, `dictation-data-3.js`, `dictation.js` | Luyện dictation (15 bài × 20 câu). Thêm hoặc sửa câu thì chạy lại `ruby tools/tts-kokoro.rb` để thu giọng |
| `write-data.js`, `write-data-2.js`, `write.js` | Luyện viết câu: 100 câu dịch (5 bài × 20), 120 câu viết lại (6 bài × 20) và 21 tranh tả bằng từ cho sẵn |
| `vi-data.js` | Bản dịch tiếng Việt cho nút "🇻🇳 Dịch câu" (hiện sau khi Kiểm tra) ở Dictation, Viết lại câu và Tả tranh. Câu mới: thêm dòng `"câu tiếng Anh": "bản dịch"` vào `FCE_VI`; câu chưa có bản dịch sẽ có liên kết Google Dịch |
| `grammar-data.js`, `grammar-data-2.js`, `grammar.js` | Tổng ôn kiến thức FCE (mục Học): 18 chủ đề ngữ pháp & từ vựng, mỗi chủ đề có lý thuyết và 15 bài tập (trắc nghiệm `o`/`a` hoặc điền từ `a: [đáp án]`). Thêm chủ đề: chép một mục trong `FCE_GRAMMAR` |
| `buddy.js` | Bạn đồng hành ở trang Tổng quan: 8 nhân vật vẽ bằng SVG + phụ kiện (mũ, kính, đồ quàng cổ, đồ cầm tay, màu nền), một số món mở khoá theo cấp. Lưu ở khoá `buddy`. Thêm phụ kiện: thêm mục vào `HATS`/`EYES`/`NECK`/`HOLD` và hình vẽ tương ứng |
| `journey-data.js`, `journey-data-2.js`, `journey-data-3.js`, `journey-scene.js`, `journey.js` | Hành trình khám phá thế giới (sau mục Cấp độ): bản đồ 32 nước, mỗi nước một tình huống đóng vai 5 lượt; màn chơi 2 cột (trái: khung cảnh minh hoạ vẽ bằng SVG trong `journey-scene.js`, nét mặt nhân vật đổi theo câu trả lời; phải: hội thoại). Thứ tự hành trình ở `ORDER` trong `journey.js`. Thêm nước: chép một mục trong `FCE_JOURNEY` (có `set` = khung cảnh, `npc.look` = ngoại hình) (mỗi lượt 3 câu trả lời có điểm `s` = 2/1/0). Lưu ở khoá `journey` |
| `editor.js` | Công cụ nhập đề |
| `sync.js` | Đồng bộ tiến độ lên Firebase (hoặc server PHP nếu có) |

Thêm một đề mới thành file riêng: tạo `de/de21.js` (chép cấu trúc từ `de/de20.js`, khai báo `use: "drill" | "test" | "exam"`), rồi thêm `"de/de21.js"` vào danh sách `MODULES` trong `auth.js`.

## Chấm điểm

- Điểm mỗi câu: Part 1, 2, 3, 7 = 1 điểm; Part 4, 5, 6 = 2 điểm (tổng 70).
- Part 4 đúng một trong hai phần (`marks: "phần 1 | phần 2"`) được 1 điểm.
- Reading = Part 1, 5, 6, 7 (42 điểm); Use of English = Part 2, 3, 4 (28 điểm); quy đổi sang Cambridge English Scale theo bảng của Cambridge cho đề luyện tập B2 First.
- Listening: 30 câu, mỗi câu 1 điểm (tối đa 30).
- Writing: 2 bài × 4 tiêu chí × 0–5 điểm (tối đa 40). Nút *Chấm sơ bộ* đưa ra điểm gợi ý và nhận xét (độ dài, bố cục, từ nối, từ vựng, cấu trúc, lỗi thường gặp, đặc điểm thể loại); học viên/giáo viên quyết định điểm cuối.
- Speaking: 5 tiêu chí (Global Achievement tính ×4, các tiêu chí khác ×2), tối đa 60. Khi bật ghi âm, trình duyệt chuyển lời nói thành chữ (Chrome/Edge/Safari) để web chấm sơ bộ; học viên tự chỉnh điểm cuối.
- Điểm tổng = trung bình điểm Cambridge của 5 kỹ năng; Grade A ≥ 180, B 173–179, C 160–172.

Thêm Listening/Writing/Speaking cho đề khác: tạo `de/skills-t16.js` (chép cấu trúc từ `de/skills-t15.js`, đổi `.t15` thành `.t16`), rồi thêm vào `MODULES` trong `auth.js` trước `"skills.js"`. Sau đó chạy `ruby tools/tts-kokoro.rb` (miễn phí) hoặc `ruby tools/tts-gen.rb` (Google, xem GOOGLE-TTS.md) để thu giọng cho đề mới; `ruby tools/tts-say.rb` nếu chỉ nghe trên máy này.

Ảnh Speaking Part 2 và tab Tả tranh: ảnh miễn phí từ [Unsplash](https://unsplash.com) (Unsplash License, dùng tự do, không cần xin phép), nhúng trực tiếp qua `img: "https://images.unsplash.com/photo-…"` trong `part2.photos`. Nếu ảnh không tải được (mất mạng), web tự hiện emoji `icon` thay thế. Đổi ảnh: tìm ảnh trên Unsplash (tránh ảnh "Unsplash+"), mở ảnh, chép mã sau `photo-` vào đường dẫn.

## Xem thử trên máy

Mở Terminal trong thư mục này và chạy `ruby -run -e httpd . -p 8000`, rồi vào http://localhost:8000/.

Lưu ý: repo công khai nên ai cũng xem được mã nguồn, kể cả đáp án các đề.

Tiếng vỗ tay khi lên cấp (`sounds/applause.mp3`): "Applause from 40 People #6" của Joseph Sardin trên [BigSoundBank](https://bigsoundbank.com/applause-from-40-people-6-s3522.html), giấy phép CC0 (dùng tự do). Nếu không tải được file, web tự tạo tiếng vỗ tay trên trình duyệt.
