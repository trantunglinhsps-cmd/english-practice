# Giọng đọc AI thu sẵn cho phần Listening (Google Cloud Text-to-Speech)

Sau khi làm xong, mọi đoạn nghe được đọc bằng giọng AI chất lượng cao (Chirp 3 HD). Mỗi đoạn có người nói riêng, xen giọng Anh, Úc, Mỹ, Ấn Độ như đề Cambridge, và mọi học viên trên mọi máy nghe giống nhau. Câu nào chưa có file thì trang tự đọc bằng giọng của trình duyệt như trước.

**Chi phí:** 30 đề hiện có khoảng 195.000 ký tự. Gói Chirp 3 HD có 1 triệu ký tự miễn phí mỗi tháng (theo bảng giá lúc viết; xem lại tại cloud.google.com/text-to-speech/pricing). Google vẫn yêu cầu gắn thẻ thanh toán.

---

## Phần 1 – Tạo khoá trên Google Cloud (bạn tự làm, chỉ một lần)

1. Vào <https://console.cloud.google.com>, đăng nhập Google, đồng ý điều khoản.
2. Thanh trên cùng → chọn dự án → **New Project** → đặt tên (ví dụ `fce-tts`) → **Create**. Chọn dự án vừa tạo.
3. Menu ☰ → **Billing** → gắn tài khoản thanh toán (thẻ) cho dự án.
4. Khuyên làm: **Billing → Budgets & alerts → Create budget**, đặt 1 USD để Google báo email nếu có phát sinh phí.
5. Ô tìm kiếm trên cùng gõ **Cloud Text-to-Speech API** → **Enable**.
6. Menu ☰ → **APIs & Services → Credentials → Create credentials → API key**. Bấm vào khoá vừa tạo:
   - **API restrictions → Restrict key → chọn Cloud Text-to-Speech API** → **Save**.
7. Bấm **Show key / Copy** để sao chép khoá.

## Phần 2 – Lưu khoá trên máy (không gửi khoá cho ai, không dán vào chat)

Sau khi đã sao chép khoá, mở **Terminal** và chạy:

```bash
pbpaste > ~/.fce-tts-key && chmod 600 ~/.fce-tts-key
```

Khoá nằm trong thư mục cá nhân của bạn, **ngoài** thư mục web, nên không bị đưa lên GitHub.

## Phần 3 – Tạo file âm thanh

Trong Terminal, đi vào thư mục web rồi chạy lần lượt:

```bash
cd ~/CareerAssistantAI/english-practice
```

```bash
ruby tools/tts-gen.rb --dry-run
```
(chỉ đếm số câu và ký tự, không tốn phí)

```bash
ruby tools/tts-gen.rb --limit 5
```
(thử 5 câu; mở trang, vào Listening Đề 1 nghe thử)

```bash
ruby tools/tts-gen.rb
```
(tạo tất cả; mất khoảng 15–30 phút, có thể chạy lại bất cứ lúc nào – câu đã có file sẽ bỏ qua)

Xong thì commit và push bằng GitHub Desktop (thư mục `audio/` khoảng 60–80 MB).

## Về sau

- **Thêm đề mới:** chạy lại `ruby tools/tts-gen.rb` – chỉ tạo câu mới.
- **Sửa câu trong đề:** câu đã sửa sẽ được tạo file mới khi chạy lại; file cũ không còn dùng có thể để nguyên.
- **Đổi giọng một đoạn:** sửa tên giọng trong `audio/cast.json`, xoá các file mp3 của đoạn đó, chạy lại.
- **Lỗi 403 / API key not valid:** kiểm tra đã Enable API, khoá đúng, và khoá được phép dùng Cloud Text-to-Speech API.
