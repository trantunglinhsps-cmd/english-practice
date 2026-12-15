# encoding: utf-8
# Ghi audio/manifest.js: danh sách câu Listening đã có giọng thu sẵn ĐƯỢC PHÉP đăng công khai.
#   1   = audio/<mã>.mp3 (Google, tools/tts-gen.rb)      "k" = audio/kokoro/<mã>.m4a (Kokoro, tools/tts-kokoro.rb)
# Câu có cả hai thì dùng bản Google. Giọng Mac (tools/tts-say.rb) có danh sách riêng, không nằm ở đây.
def write_public_manifest(audio)
  items = {}
  Dir[File.join(audio, "kokoro", "*.m4a")].each { |f| items[File.basename(f, ".m4a")] = "\"k\"" }
  Dir[File.join(audio, "*.mp3")].each { |f| items[File.basename(f, ".mp3")] = "1" }
  File.write(File.join(audio, "manifest.js"),
             "/* Tạo tự động bởi tools/tts-manifest.rb – câu Listening đã có giọng thu sẵn: 1 = audio/<mã>.mp3, \"k\" = audio/kokoro/<mã>.m4a. */\n" \
             "window.FCE_AUDIO = Object.assign(window.FCE_AUDIO || {}, {#{items.sort.map { |k, v| "\"#{k}\":#{v}" }.join(",")}});\n")
  items.size
end
