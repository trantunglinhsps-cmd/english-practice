# encoding: utf-8
# Tạo sẵn file âm thanh cho phần Listening bằng giọng đọc có sẵn trên máy Mac (MIỄN PHÍ, không cần mạng, không cần khoá).
#
# CHỈ ĐỂ TỰ HỌC TRÊN MÁY NÀY. Giấy phép macOS (mục 2.F) cho dùng giọng hệ thống cho mục đích cá nhân, không cho thu rồi
# đăng/chia sẻ công khai. Vì vậy các file này nằm trong .gitignore và trang chỉ nạp chúng khi mở ở localhost.
# Muốn người khác cũng nghe được thì dùng tools/tts-kokoro.rb (miễn phí) hoặc tools/tts-gen.rb (Google).
#
# Nên tải trước các giọng chất lượng cao (miễn phí) của Apple:
#   Cài đặt hệ thống → Trợ năng → Nội dung được đọc → Giọng hệ thống → Quản lý giọng… → English
#   và tích các giọng có chữ "(Premium)" hoặc "(Enhanced)", ví dụ: Serena, Jamie, Kate, Oliver, Daniel (Anh),
#   Ava, Zoe, Evan, Nathan (Mỹ), Matilda, Lee (Úc), Isha (Ấn Độ), Moira (Ireland).
#
# Cách chạy (trong Terminal, ở thư mục english-practice):
#   ruby tools/tts-say.rb --voices       # xem máy đang có giọng nào dùng được
#   ruby tools/tts-say.rb --limit 5      # thử 5 câu
#   ruby tools/tts-say.rb                # tạo tất cả câu còn thiếu (câu đã có file thì bỏ qua)
#   ruby tools/tts-say.rb --only t3      # chỉ đề có mã bắt đầu bằng t3
#   ruby tools/tts-say.rb --compact      # cho phép dùng giọng thường nếu máy chưa có giọng Premium/Enhanced
#
# Kết quả: audio/<mã>.m4a (mỗi câu một file), audio/manifest-mac.js (danh sách), audio/cast-mac.json (giọng của từng đoạn).
# Câu đã có bản Kokoro hoặc Google thì trang ưu tiên các bản đó.
require "json"
require "fileutils"

ROOT = File.expand_path("..", __dir__)
Dir.chdir(ROOT)
JSC = "/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc"
AUDIO = File.join(ROOT, "audio")
CAST_FILE = File.join(AUDIO, "cast-mac.json")
WORKERS = 4
RATE = 175   # tốc độ đọc (từ/phút); trang còn chỉnh nhanh/chậm khi phát

# Giới tính của các giọng Apple (lệnh say không cho biết). Không có ở đây thì bỏ qua.
FEMALE = %w[Ava Zoe Allison Susan Samantha Joelle Noelle Serena Kate Stephanie Martha Karen Matilda Catherine
            Moira Isha Veena Tessa Fiona Nicky Tara]
MALE = %w[Daniel Oliver Jamie Arthur Malcolm Tom Evan Nathan Alex Aaron Lee Gordon Rishi Aman]

args = ARGV.dup
show = args.delete("--voices")
compact_ok = args.delete("--compact")
limit = (i = args.index("--limit")) ? args[i + 1].to_i : nil
only = (i = args.index("--only")) ? args[i + 1] : nil

# ---------- 1. Giọng có trên máy ----------
voices = `say -v '?'`.lines.map do |line|
  m = line.match(/^(.+?)\s+([a-z]{2}_[A-Z]{2})\s+#/) or next
  name, loc = m[1].strip, m[2]
  base = name.sub(/\s*\(.*\)\z/, "")
  g = FEMALE.include?(base) ? "F" : MALE.include?(base) ? "M" : nil
  next unless g && loc.start_with?("en_")
  q = name =~ /\(Premium\)/ ? 2 : name =~ /\(Enhanced\)/ ? 1 : 0
  { name: name, base: base, loc: loc, g: g, q: q }
end.compact.uniq { |v| v[:name] }
# Mỗi người (cùng tên) chỉ giữ bản tốt nhất
voices = voices.group_by { |v| [v[:base], v[:loc]] }.map { |_, list| list.max_by { |v| v[:q] } }
good = voices.select { |v| v[:q] > 0 }

if show
  puts "Giọng dùng được (#{voices.size}):"
  voices.sort_by { |v| [-v[:q], v[:g], v[:loc]] }.each do |v|
    puts format("  %-28s %s  %s  %s", v[:name], v[:loc], v[:g] == "F" ? "nữ " : "nam", %w[thường Enhanced Premium][v[:q]])
  end
  puts good.empty? ? "\nChưa có giọng Premium/Enhanced nào – nên tải thêm (xem đầu file này)." : "\nCó #{good.size} giọng chất lượng cao."
  exit
end

if good.empty? && !compact_ok
  abort "Máy chưa có giọng Premium/Enhanced nên file tạo ra sẽ giống hệt giọng trình duyệt đang đọc.\n" \
        "Hãy tải giọng (xem đầu file tools/tts-say.rb), hoặc chạy thêm --compact nếu vẫn muốn dùng giọng thường."
end
use = good.empty? ? voices : good
pool = Hash.new { |h, k| h[k] = Hash.new { |hh, kk| hh[kk] = [] } }   # pool[giới][vùng] = [tên giọng]
use.each { |v| pool[v[:g]][v[:loc]] << v[:name] }
pool.each_value { |h| h.each_value(&:sort!) }
abort "Cần ít nhất một giọng nam và một giọng nữ tiếng Anh." if pool["M"].empty? || pool["F"].empty?

# ---------- 2. Danh sách câu cần thu ----------
files = Dir["de/skills-*.js"].sort
plan_json = IO.popen([JSC, "-e", "var window=this;", *files, "tools/tts-plan.js"], &:read)
abort "Không đọc được dữ liệu đề (jsc lỗi)." unless $?.success? && plan_json.start_with?("{")
extracts = JSON.parse(plan_json)["extracts"]
extracts.select! { |e| e["id"] == "narrator" || e["id"].start_with?(only) } if only

FileUtils.mkdir_p(AUDIO)
have = ->(k) { File.exist?(File.join(AUDIO, "#{k}.mp3")) || File.exist?(File.join(AUDIO, "#{k}.m4a")) }

# ---------- 3. Chọn giọng cho từng đoạn (lưu lại để lần sau không đổi) ----------
cast = File.exist?(CAST_FILE) ? JSON.parse(File.read(CAST_FILE)) : { "narrator" => nil, "extracts" => {} }
all_names = use.map { |v| v[:name] }
cast["narrator"] = nil unless all_names.include?(cast["narrator"])
cast["narrator"] ||= (pool["F"]["en_GB"] + pool["M"]["en_GB"] + pool["F"].values.flatten).first
# Chia giọng: trong cùng một phần (vd. t1/p3) ưu tiên người chưa xuất hiện; sau đó chọn giọng đang ít dùng nhất,
# giọng Anh được dùng nhiều gấp đôi giọng vùng khác.
loc_of = use.map { |v| [v[:name], v[:loc]] }.to_h
total = Hash.new(0)
in_part = Hash.new { |h, k| h[k] = Hash.new(0) }
part_of = ->(id) { id.split("/").first(2).join("/") }
cast["extracts"].each do |id, c|
  c.delete_if { |_, name| !all_names.include?(name) }   # giọng đã gỡ khỏi máy thì chọn lại
  c.each_value { |n| total[n] += 1; in_part[part_of.(id)][n] += 1 }
end
pick = lambda do |g, avoid, part|
  list = pool[g].values.flatten - [cast["narrator"]]
  list = pool[g].values.flatten if list.empty?
  list -= avoid unless (list - avoid).empty?
  name = list.min_by { |n| [in_part[part][n], total[n] / (loc_of[n] == "en_GB" ? 2.0 : 1.0), n] }
  total[name] += 1; in_part[part][name] += 1
  name
end
extracts.each do |e|
  next if e["id"] == "narrator"
  c = (cast["extracts"][e["id"]] ||= {})
  e["lines"].map { |l| l["role"] }.uniq.each do |r|
    c[r] ||= r == "N" ? cast["narrator"] : pick.(r[0] == "M" ? "M" : "F", c.values, part_of.(e["id"]))
  end
end
File.write(CAST_FILE, JSON.pretty_generate(cast))

todo = {}
extracts.each { |e| e["lines"].each { |l| todo[l["key"]] ||= l.merge("ex" => e["id"]) unless have.(l["key"]) } }
todo = todo.values
todo = todo.first(limit) if limit
voice_of = ->(l) { l["ex"] == "narrator" || l["role"] == "N" ? cast["narrator"] : cast["extracts"][l["ex"]][l["role"]] }
puts "Giọng dẫn: #{cast["narrator"]}. Giọng dùng: nam #{pool["M"].values.flatten.size}, nữ #{pool["F"].values.flatten.size}" \
     "#{good.empty? ? " (giọng thường)" : ""}. Cần tạo: #{todo.size} file."

def write_manifest
  keys = Dir[File.join(AUDIO, "*.m4a")].map { |f| File.basename(f, ".m4a") }.reject { |k| k.include?(".part") }.sort
  File.write(File.join(AUDIO, "manifest-mac.js"),
             "/* Tạo tự động bởi tools/tts-say.rb – chỉ dùng trên máy này, không đưa lên GitHub. */\n" \
             "window.FCE_AUDIO = {#{keys.map { |k| "\"#{k}\":\"m4a\"" }.join(",")}};\n")
  keys.size
end

# ---------- 4. Thu âm ----------
queue = Queue.new; todo.each { |l| queue << l }
done = 0; errors = []; lock = Mutex.new
threads = Array.new(WORKERS) do
  Thread.new do
    until queue.empty?
      l = (queue.pop(true) rescue break)
      out = File.join(AUDIO, "#{l["key"]}.m4a")
      tmp = out + ".part.m4a"
      aiff = out + ".part.aiff"
      # say ghi thẳng m4a thì mỗi file thừa ~30 KB, nên ghi aiff rồi nén bằng afconvert (AAC 32 kbps, đủ cho giọng nói)
      ok = system("say", "-v", voice_of.(l), "-r", RATE.to_s, "-o", aiff, "--", l["text"]) &&
           system("afconvert", "-f", "m4af", "-d", "aac", "-b", "32000", aiff, tmp)
      FileUtils.rm_f(aiff)
      lock.synchronize do
        if ok && File.size?(tmp)
          File.rename(tmp, out); done += 1; print "\r#{done}/#{todo.size} file   "
        else
          FileUtils.rm_f(tmp); errors << "#{l["key"]} (#{l["ex"]})"
        end
      end
    end
  end
end
threads.each(&:join)
puts
n = write_manifest
puts "Xong: #{done} file mới. manifest-mac.js hiện có #{n} file."
puts "#{errors.size} câu lỗi (chạy lại lệnh để thử lại): #{errors.first(5).join(", ")}" unless errors.empty?
