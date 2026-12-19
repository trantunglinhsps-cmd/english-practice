# encoding: utf-8
# Tạo giọng đọc Listening, Dictation, Hành trình, Từ vựng và giám khảo Speaking bằng Kokoro-82M: miễn phí, mã nguồn mở (Apache 2.0), được phép đăng công khai.
# Kokoro chạy ngay trong trình duyệt trên máy này; file này là máy chủ nhỏ giao việc và lưu kết quả.
#
#   1. ruby tools/tts-kokoro.rb
#   2. Mở http://localhost:8004 bằng Chrome/Edge, bấm "Bắt đầu". Dừng lúc nào cũng được, lần sau chạy tiếp câu còn thiếu.
#      (?only=t3 chỉ làm đề 3; ?only=dict chỉ làm Dictation; ?only=journey, ?only=vocab, ?only=speaking: chỉ làm phần đó; ?limit=10 làm thử 10 câu)
#
# Lần đầu trình duyệt tải mô hình từ huggingface.co và thư viện kokoro-js từ cdn.jsdelivr.net (cần mạng).
# Kết quả: audio/kokoro/<mã>.m4a, audio/manifest.js, audio/cast-kokoro.json (giọng của từng đoạn; sửa được).
require "json"
require "fileutils"
require "webrick"
require "tmpdir"
require_relative "tts-manifest"

ROOT = File.expand_path("..", __dir__)
Dir.chdir(ROOT)
PORT = 8004
JSC = "/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc"
AUDIO = File.join(ROOT, "audio")
OUT = File.join(AUDIO, "kokoro")
CAST_FILE = File.join(AUDIO, "cast-kokoro.json")
FileUtils.mkdir_p(OUT)

# Chỉ lấy các giọng được tác giả chấm từ C trở lên (thêm bm_lewis cho đủ giọng nam Anh). b = Anh, a = Mỹ; f = nữ, m = nam.
NARRATOR = "bf_emma"
# Từ vựng: mỗi từ một giọng, đổi lần lượt trong chủ đề; thêm bf_emma cho đủ giọng nữ Anh.
# Sau khi tạo, các từ máy nhận dạng nghe sai được tạo lại bằng giọng khác và ghi vào cast-kokoro.json.
VOCAB_EXTRA = { "F" => %w[bf_emma] }
VOICES = { "F" => %w[bf_isabella af_heart af_bella af_sarah af_aoede af_kore],
           "M" => %w[bm_george bm_fable bm_lewis am_michael am_fenrir am_puck] }
# Hành trình: giọng cố định của người học (nữ/nam); nhân vật không dùng hai giọng này. Nước có giọng Anh/Mỹ hợp hơn thì ghi ở ACCENT.
ME = { "JF" => "bf_emma", "JM" => "bm_george" }
ACCENT = { "vn" => "a", "us" => "a", "ca" => "a", "mx" => "a", "br" => "a", "pe" => "a", "ar" => "a",
           "uk" => "b", "ie" => "b", "au" => "b", "nz" => "b", "za" => "b", "in" => "b" }
# Từ nước ngoài mà Kokoro đánh vần hoặc đọc sai: viết lại theo cách đọc (chỉ đưa cho máy đọc, chữ trên trang giữ nguyên)
SAY = { "phở" => "fuh", "Phở" => "Fuh", "nhà nghỉ" => "nah nee", "¡Muy bien" => "Mooey bee-en", "Gaudí" => "Gowdee", "Seán" => "Shawn",
        "Grüezi" => "Gruetsi", "N-G-U-Y-E-N" => "N, G, U, Y, E, N", "Nguyen" => "Win", "Kia ora" => "Kee-a ora", "Namaste" => "Namastay",
        "Buongiorno" => "Bonjorno", "Derinkuyu" => "Derrinkooyoo", "Aguas Calientes" => "Ahgwas Kally-entess", "Machu Picchu" => "Matchoo Peechoo",
        "Marrakech" => "Marra kesh", "milonga" => "meelonga", "Kyoto" => "Kee-oto", "Mmm" => "Hmm", "room 412" => "room four twelve",
        "room 305" => "room three oh five", "087 555 1234" => "oh eight seven, triple five, one two three four", "full refund" => "full reefund",
        "50 km/h" => "fifty kilometres an hour", "4-4-7-1" => "four, four, seven, one", "Ho Chi Minh" => "Hoe Chee Min" }
# Từ đứng một mình mà Kokoro nhấn sai trọng âm (danh từ/động từ viết giống nhau)
# Khoảng 100 từ/câu ngắn đã được chọn riêng giọng và tốc độ sau khi kiểm tra bằng máy nhận dạng (Whisper): đừng xoá file để tạo lại nếu không cần.
SAY_WORD = { "refund" => "reefund", "graduate" => "gradjooate" }
# Không thêm dấu chấm sau từ đơn: Kokoro sẽ chèn âm thừa ở cuối ("publish" → "publish it")
spoken = lambda do |l|
  SAY_WORD[l["text"]] || SAY.inject(l["text"]) { |s, (a, b)| s.gsub(a, b) }
end

plan = IO.popen([JSC, "-e", "var window=this;", *Dir["de/skills-*.js"].sort, "dictation-data.js", "dictation-data-2.js", "dictation-data-3.js", "journey-data.js", "journey-data-2.js", "journey-data-3.js",
                 "vocab-data.js", "vocab-data-2.js", "vocab-defs.js", "vocab-data-3.js", "tools/tts-plan.js"], &:read)
abort "Không đọc được dữ liệu đề (jsc lỗi)." unless $?.success? && plan.start_with?("{")
EXTRACTS = JSON.parse(plan)["extracts"]

# Chia giọng: trong một phần ưu tiên người chưa xuất hiện, rồi tới giọng đang ít dùng; giọng Anh dùng nhiều gấp đôi giọng Mỹ
cast = File.exist?(CAST_FILE) ? JSON.parse(File.read(CAST_FILE, encoding: "utf-8")) : {}
total = Hash.new(0); in_part = Hash.new { |h, k| h[k] = Hash.new(0) }
part_of = ->(id) { id[/\Ajourney(?=\/)/] || id.split("/").first(2).join("/") }   # vocab/<chủ đề>: chia giọng trong từng chủ đề
cast.each { |id, c| c.each_value { |v| total[v] += 1; in_part[part_of.(id)][v] += 1 } }
EXTRACTS.each do |e|
  next if e["id"] == "narrator"
  c = (cast[e["id"]] ||= {}); part = part_of.(e["id"])
  e["lines"].map { |l| l["role"] }.uniq.each do |r|
    next if c[r]
    next c[r] = NARRATOR if r == "N"
    next c[r] = ME[r] if ME[r]
    next c[r] = NARRATOR if r == "E"   # giám khảo Speaking
    # Dictation (vai D): các câu trong bài xen kẽ nữ, nam
    sex = r == "D" ? (e["id"][/\d+\z/].to_i.odd? ? "F" : "M") : (r[0] == "M" ? "M" : "F")
    sex = e["lines"][0]["sex"] || sex
    list = VOICES[sex] - c.values
    list += VOCAB_EXTRA[sex].to_a if e["id"].start_with?("vocab/")
    if e["id"].start_with?("journey/")
      list -= ME.values
      acc = ACCENT[e["id"].split("/")[1]]
      list = list.select { |n| n[0] == acc } if acc
    end
    v = list.min_by { |n| [in_part[part][n], total[n] / (n[0] == "b" ? 2.0 : 1.0), n] }
    c[r] = v; total[v] += 1; in_part[part][v] += 1
  end
end
File.write(CAST_FILE, JSON.pretty_generate(cast))

JOBS = {}
EXTRACTS.each do |e|
  e["lines"].each do |l|
    JOBS[l["key"]] ||= { key: l["key"], text: spoken.(l), ex: e["id"], voice: e["id"] == "narrator" ? NARRATOR : cast[e["id"]][l["role"]] }
  end
end
done = ->(k) { File.size?(File.join(OUT, "#{k}.m4a")) }

srv = WEBrick::HTTPServer.new(BindAddress: "127.0.0.1", Port: PORT, AccessLog: [], Logger: WEBrick::Log.new($stderr, WEBrick::Log::WARN))
srv.mount_proc("/") do |req, res|
  # Hai header này cho phép trình duyệt chạy đa luồng
  res["Cross-Origin-Opener-Policy"] = "same-origin"
  res["Cross-Origin-Embedder-Policy"] = "credentialless"
  res["Cache-Control"] = "no-store"
  case [req.request_method, req.path]
  when ["GET", "/"]
    res["Content-Type"] = "text/html; charset=utf-8"
    res.body = File.read(File.join(ROOT, "tools/tts-kokoro.html"), encoding: "utf-8")
  when ["GET", "/jobs"]
    only = req.query["only"].to_s; limit = req.query["limit"].to_i
    todo = JOBS.values.reject { |j| done.(j[:key]) }
    todo = todo.select { |j| j[:ex] == only || j[:ex].start_with?(only + "/") } unless only.empty?
    todo = todo.first(limit) if limit > 0
    res["Content-Type"] = "application/json; charset=utf-8"
    res.body = JSON.generate(total: JOBS.size, todo: todo)
  when ["GET", "/all"]   # danh sách mọi câu và file đã tạo, để kiểm tra lại bằng máy nhận dạng giọng nói
    res["Content-Type"] = "application/json; charset=utf-8"
    res.body = JSON.generate(JOBS.values)
  when ["GET", "/clip"]
    k = req.query["key"].to_s
    if JOBS[k] && done.(k)
      res["Content-Type"] = "audio/mp4"; res.body = File.binread(File.join(OUT, "#{k}.m4a"))
    else res.status = 404 end
  when ["POST", "/save"]
    key = req.query_string.to_s[/\Akey=([0-9a-z]+)\z/, 1]
    ok = req["Origin"] == "http://localhost:#{PORT}" && JOBS[key] && req.body.to_s.b.start_with?("RIFF")
    if ok
      Dir.mktmpdir do |d|
        wav, m4a = File.join(d, "a.wav"), File.join(d, "a.m4a")
        File.binwrite(wav, req.body)
        ok = system("afconvert", "-f", "m4af", "-d", "aac", "-b", "40000", wav, m4a) && File.size?(m4a)
        FileUtils.mv(m4a, File.join(OUT, "#{key}.m4a")) if ok
      end
    end
    res.status = ok ? 200 : 400
  when ["POST", "/manifest"]
    res.body = write_public_manifest(AUDIO).to_s
  else
    res.status = 404
  end
end
trap("INT") { srv.shutdown }
trap("TERM") { srv.shutdown }
puts "Còn #{JOBS.keys.count { |k| !done.(k) }}/#{JOBS.size} câu. Mở http://localhost:#{PORT}"
srv.start
write_public_manifest(AUDIO)
