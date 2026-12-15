# encoding: utf-8
# Tạo sẵn file âm thanh cho phần Listening bằng Google Cloud Text-to-Speech (giọng Chirp 3 HD).
#
# Cách chạy (trong Terminal, ở thư mục english-practice):
#   ruby tools/tts-gen.rb --dry-run      # chỉ đếm số câu, số ký tự; không gọi Google, không tốn phí
#   ruby tools/tts-gen.rb --limit 5      # thử 5 câu
#   ruby tools/tts-gen.rb                # tạo tất cả câu còn thiếu (câu đã có file thì bỏ qua)
#   ruby tools/tts-gen.rb --only t3      # chỉ đề có mã bắt đầu bằng t3
#
# Khoá API đọc từ biến môi trường GOOGLE_TTS_KEY hoặc file ~/.fce-tts-key (nằm NGOÀI thư mục web).
# Không bao giờ để khoá trong thư mục web: kho GitHub Pages là kho công khai.
#
# Kết quả:
#   audio/<mã>.mp3      – mỗi câu một file; tên file là mã băm của "vai|câu" (trang tính lại mã này để tìm file)
#   audio/manifest.js   – danh sách file đang có, trang nạp file này để biết câu nào có giọng thu sẵn
#   audio/cast.json     – giọng đã chọn cho từng đoạn; giữ lại để lần chạy sau không đổi giọng. Muốn đổi giọng
#                         của một đoạn: sửa tên giọng trong file này, xoá các file mp3 của đoạn đó, chạy lại.
require "json"
require "net/http"
require "uri"
require "base64"
require "fileutils"

ROOT = File.expand_path("..", __dir__)
Dir.chdir(ROOT)
JSC = "/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc"
AUDIO = File.join(ROOT, "audio")
CAST_FILE = File.join(AUDIO, "cast.json")
API = "https://texttospeech.googleapis.com/v1"
FREE_CHARS = 1_000_000   # phần miễn phí mỗi tháng của Chirp 3 HD theo bảng giá (kiểm tra lại trên trang giá của Google)
PRICE_PER_M = 30.0       # USD cho mỗi 1 triệu ký tự vượt phần miễn phí
# Thứ tự giọng vùng khi xoay vòng: giọng Anh là chính, xen giọng Úc, Mỹ, Ấn Độ như đề Cambridge
ACCENTS = %w[en-GB en-GB en-AU en-GB en-US en-GB en-IN]

args = ARGV.dup
dry = args.delete("--dry-run")
limit = (i = args.index("--limit")) ? args[i + 1].to_i : nil
only = (i = args.index("--only")) ? args[i + 1] : nil
WORKERS = 4

# ---------- 1. Danh sách câu cần thu (đọc từ dữ liệu đề bằng jsc) ----------
files = Dir["de/skills-*.js"].sort
plan_json = IO.popen([JSC, "-e", "var window=this;", *files, "tools/tts-plan.js"], &:read)
abort "Không đọc được dữ liệu đề (jsc lỗi)." unless $?.success? && plan_json.start_with?("{")
extracts = JSON.parse(plan_json)["extracts"]
extracts.select! { |e| e["id"] == "narrator" || e["id"].start_with?(only) } if only

FileUtils.mkdir_p(AUDIO)
have = ->(k) { File.exist?(File.join(AUDIO, "#{k}.mp3")) }
todo = {}
extracts.each { |e| e["lines"].each { |l| todo[l["key"]] ||= l.merge("ex" => e["id"]) unless have.(l["key"]) } }
todo = todo.values
todo = todo.first(limit) if limit
chars = todo.sum { |l| l["text"].size }
total_chars = extracts.flat_map { |e| e["lines"] }.uniq { |l| l["key"] }.sum { |l| l["text"].size }
puts "Tổng: #{extracts.size} đoạn, #{total_chars} ký tự. Cần tạo: #{todo.size} file, #{chars} ký tự."
over = [chars - FREE_CHARS, 0].max
puts over.zero? ? "Ước tính: nằm trong phần miễn phí 1 triệu ký tự/tháng (nếu tháng này chưa dùng)." :
                  format("Ước tính phí phần vượt: khoảng %.2f USD.", over / 1e6 * PRICE_PER_M)

def write_manifest   # chỉ ghi file .mp3 của Google; giọng Mac có danh sách riêng (tools/tts-say.rb)
  keys = Dir[File.join(AUDIO, "*.mp3")].map { |f| File.basename(f, ".mp3") }.sort
  File.write(File.join(AUDIO, "manifest.js"),
             "/* Tạo tự động bởi tools/tts-gen.rb – danh sách câu Listening đã có giọng thu sẵn (audio/<mã>.mp3). */\n" \
             "window.FCE_AUDIO = Object.assign(window.FCE_AUDIO || {}, {#{keys.map { |k| "\"#{k}\":1" }.join(",")}});\n")
  keys.size
end

if dry || todo.empty?
  n = write_manifest
  puts dry ? "(Chạy thử: không gọi Google.)" : "Không còn câu nào cần tạo."
  puts "manifest.js: #{n} file."
  exit
end

# ---------- 2. Khoá API ----------
key_file = File.expand_path("~/.fce-tts-key")
KEY = (ENV["GOOGLE_TTS_KEY"] || (File.exist?(key_file) ? File.read(key_file) : "")).strip
abort "Chưa có khoá API: lưu khoá vào file ~/.fce-tts-key (xem hướng dẫn)." if KEY.empty?

def request(method, path, body = nil)
  uri = URI("#{API}/#{path}#{path.include?("?") ? "&" : "?"}key=#{KEY}")
  4.times do |attempt|
    http = Net::HTTP.new(uri.host, uri.port); http.use_ssl = true; http.read_timeout = 60
    req = method == :get ? Net::HTTP::Get.new(uri) : Net::HTTP::Post.new(uri, "Content-Type" => "application/json")
    req.body = JSON.generate(body) if body
    res = http.request(req)
    return JSON.parse(res.body) if res.code == "200"
    msg = (JSON.parse(res.body)["error"]["message"] rescue res.body.to_s[0, 300])
    raise "Google báo lỗi #{res.code}: #{msg}" unless %w[429 500 502 503 504].include?(res.code)
    sleep(2**attempt * 2)
  end
  raise "Google không phản hồi sau nhiều lần thử."
end

# ---------- 3. Chọn giọng ----------
voices = request(:get, "voices")["voices"].select { |v| v["name"].include?("Chirp3-HD") }
pool = Hash.new { |h, k| h[k] = Hash.new { |hh, kk| hh[kk] = [] } }   # pool[giới][vùng] = [tên giọng]
voices.each do |v|
  g = v["ssmlGender"] == "MALE" ? "M" : v["ssmlGender"] == "FEMALE" ? "F" : nil
  loc = v["languageCodes"].find { |c| ACCENTS.include?(c) }
  pool[g][loc] << v["name"] if g && loc
end
pool.each_value { |h| h.each_value(&:sort!) }
abort "Không tìm thấy giọng Chirp 3 HD tiếng Anh. Kiểm tra API đã bật chưa." if pool["M"].empty? || pool["F"].empty?

cast = File.exist?(CAST_FILE) ? JSON.parse(File.read(CAST_FILE)) : { "narrator" => nil, "extracts" => {}, "turn" => { "M" => 0, "F" => 0 } }
cast["narrator"] ||= (pool["F"]["en-GB"] + pool["M"]["en-GB"]).first
used = Hash.new(0)
pick = lambda do |g|
  loop do
    t = cast["turn"][g]; cast["turn"][g] += 1
    loc = ACCENTS[t % ACCENTS.size]
    list = pool[g][loc] - [cast["narrator"]]
    next if list.empty?
    used[loc] += 1
    return list[(t / ACCENTS.size + used[loc]) % list.size]
  end
end
extracts.each do |e|
  next if e["id"] == "narrator"
  c = (cast["extracts"][e["id"]] ||= {})
  e["lines"].map { |l| l["role"] }.uniq.each { |r| c[r] ||= pick.(r[0] == "M" ? "M" : "F") }
end
File.write(CAST_FILE, JSON.pretty_generate(cast))
voice_of = ->(l) { l["ex"] == "narrator" || l["role"] == "N" ? cast["narrator"] : cast["extracts"][l["ex"]][l["role"]] }
puts "Giọng dẫn: #{cast["narrator"]}. Số giọng dùng được: nam #{pool["M"].values.flatten.size}, nữ #{pool["F"].values.flatten.size}."

# ---------- 4. Thu âm ----------
queue = Queue.new; todo.each { |l| queue << l }
done = 0; sent = 0; errors = []; lock = Mutex.new
threads = Array.new(WORKERS) do
  Thread.new do
    until queue.empty?
      l = (queue.pop(true) rescue break)
      name = voice_of.(l)
      begin
        res = request(:post, "text:synthesize", { input: { text: l["text"] }, voice: { languageCode: name[0, 5], name: name },
                                                  audioConfig: { audioEncoding: "MP3" } })
        File.binwrite(File.join(AUDIO, "#{l["key"]}.mp3"), Base64.decode64(res["audioContent"]))
        lock.synchronize { done += 1; sent += l["text"].size; print "\r#{done}/#{todo.size} file, #{sent} ký tự đã gửi   " }
      rescue => err
        lock.synchronize { errors << "#{l["key"]} (#{l["ex"]}): #{err.message}" }
        queue.clear if err.message =~ /\b(400|401|403)\b/   # lỗi khoá/quyền: dừng luôn, khỏi gửi tiếp
      end
    end
  end
end
threads.each(&:join)
puts
n = write_manifest
puts "Xong: #{done} file mới, #{sent} ký tự. manifest.js hiện có #{n} file."
unless errors.empty?
  puts "#{errors.size} câu lỗi (chạy lại lệnh để thử lại các câu này):"
  errors.first(10).each { |e| puts "  - #{e}" }
end
