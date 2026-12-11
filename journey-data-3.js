/* Hành trình khám phá thế giới – thêm 10 nước (châu Âu, châu Mỹ). Cấu trúc giống journey-data.js / journey-data-2.js. */
window.FCE_JOURNEY = (window.FCE_JOURNEY || []).concat([
  {
    id: "es", flag: "🇪🇸", country: "Tây Ban Nha", city: "Barcelona", lon: -6, lat: 38,
    set: { type: "table", wall: "#fde68a", lm: "⛪", props: ["🥤", "🗺️"] },
    title: "Làm quen bạn mới ở hostel", skill: "Small talk • hỏi đáp về bản thân (Speaking Part 1)",
    intro: "Buổi tối ở phòng sinh hoạt chung của hostel. Một cô gái cầm cốc nước đi tới bàn bạn đang ngồi.",
    role: "Du khách ở hostel", npc: { name: "Lucía", g: "f", ic: "👩🏽", role: "Du khách người Tây Ban Nha", look: { skin: "#e0ac7e", hair: "curly", hc: "#3b2417", shirt: "#e11d48", hat: "none" } },
    turns: [
      { npc: "Hi! Do you mind if I sit here?", vi: "Chào! Mình ngồi đây có phiền bạn không?",
        opts: [
          { t: "Not at all, go ahead! Where are you from?", s: 2, fb: "Với 'Do you mind…?', trả lời 'Not at all' nghĩa là không phiền – chuẩn!" },
          { t: "OK.", s: 1, fb: "Hiểu được, nhưng 'Not at all' mới là câu đáp đúng kiểu." },
          { t: "Yes, of course, sit.", s: 0, fb: "'Yes' với 'Do you mind…?' nghĩa là CÓ phiền! Hãy nói 'Not at all'." }
        ] },
      { npc: "I'm from Seville, in the south. How about you?", vi: "Mình đến từ Seville, ở miền nam. Còn bạn?",
        opts: [
          { t: "I'm from Vietnam. This is my first time in Spain.", s: 2, fb: "Trả lời + thêm thông tin để câu chuyện tiếp tục." },
          { t: "Vietnam.", s: 1, fb: "Đúng nhưng cụt." },
          { t: "I come from in Vietnam.", s: 0, fb: "Thừa 'in': 'I come from Vietnam.'" }
        ] },
      { npc: "Oh, cool! How long have you been travelling?", vi: "Hay quá! Bạn đi du lịch được bao lâu rồi?",
        opts: [
          { t: "For about two weeks. I started in Madrid and came here by train.", s: 2, fb: "'For + khoảng thời gian' + kể thêm hành trình." },
          { t: "Two weeks.", s: 1, fb: "Đủ ý. Có thể kể thêm." },
          { t: "I am travelling since two weeks.", s: 0, fb: "Sai thì và giới từ: 'I've been travelling for two weeks.'" }
        ] },
      { npc: "What have you enjoyed most about Barcelona so far?", vi: "Đến giờ bạn thích nhất điều gì ở Barcelona?",
        opts: [
          { t: "Definitely the architecture – Gaudí's buildings are incredible.", s: 2, fb: "'Definitely' + lý do cụ thể." },
          { t: "Buildings.", s: 1, fb: "Đúng nhưng ngắn." },
          { t: "I have enjoyed to see buildings.", s: 0, fb: "'enjoy' + V-ing: 'I've enjoyed seeing…'" }
        ] },
      { npc: "A group of us are going to watch the sunset at Bunkers del Carmel later. Do you want to come?", vi: "Lát nữa nhóm mình đi ngắm hoàng hôn ở Bunkers del Carmel. Bạn đi cùng không?",
        opts: [
          { t: "I'd love to! What time are you meeting?", s: 2, fb: "Nhận lời hào hứng + hỏi chi tiết." },
          { t: "Yes.", s: 1, fb: "Đúng nhưng thiếu hào hứng." },
          { t: "Yes, I want to coming.", s: 0, fb: "Sau 'want to' dùng nguyên mẫu: 'come'." }
        ] }
    ],
    end: { npc: "Around seven, right here. See you then!", vi: "Khoảng 7 giờ, ngay đây. Gặp lại sau nhé!" }
  },
  {
    id: "fr", flag: "🇫🇷", country: "Pháp", city: "Paris", lon: 2, lat: 44,
    set: { type: "indoor", wall: "#fef9c3", lm: "🗼", props: ["🖼️"] },
    title: "Bàn luận về tranh ở bảo tàng Louvre", skill: "Nêu ý kiến • so sánh • đưa lý do",
    intro: "Bạn đứng trước bức Mona Lisa trong bảo tàng Louvre. Một hướng dẫn viên thân thiện bắt chuyện với bạn.",
    role: "Khách tham quan bảo tàng", npc: { name: "Camille", g: "f", ic: "👩🏼‍🎨", role: "Hướng dẫn viên bảo tàng", look: { skin: "#f8d5b8", hair: "bun", hc: "#8b5a2b", shirt: "#1e293b", hat: "none", glasses: true } },
    turns: [
      { npc: "This is one of the most famous paintings in the world. What's your first impression?", vi: "Đây là một trong những bức tranh nổi tiếng nhất thế giới. Ấn tượng đầu tiên của bạn là gì?",
        opts: [
          { t: "To be honest, it's smaller than I expected, but her smile is really fascinating.", s: 2, fb: "So sánh 'smaller than I expected' + ý tương phản 'but…' – rất B2." },
          { t: "It's small.", s: 1, fb: "Đúng nhưng chưa phát triển ý." },
          { t: "It is smaller than I am expecting.", s: 0, fb: "Sai thì: 'than I expected'." }
        ] },
      { npc: "Many people say that! Why do you think it's so famous?", vi: "Nhiều người cũng nói vậy! Bạn nghĩ vì sao nó nổi tiếng thế?",
        opts: [
          { t: "I suppose it's partly because of the mystery – nobody knows exactly what she's thinking.", s: 2, fb: "Đưa giả thuyết bằng 'I suppose' + giải thích." },
          { t: "Because it's old.", s: 1, fb: "Có lý do nhưng đơn giản." },
          { t: "Because it is very famous.", s: 0, fb: "Lập luận vòng vo – không trả lời câu hỏi 'vì sao'." }
        ] },
      { npc: "Do you think it's worth queuing for an hour to see it?", vi: "Bạn có nghĩ đáng xếp hàng một tiếng để xem không?",
        opts: [
          { t: "I'm not sure. It's worth seeing once, but there are lots of other amazing works here too.", s: 2, fb: "'worth + V-ing' chuẩn + quan điểm cân bằng." },
          { t: "Yes.", s: 1, fb: "Thiếu lý do." },
          { t: "It is worth to queue.", s: 0, fb: "'worth' + V-ing: 'worth queuing'." }
        ] },
      { npc: "Which do you prefer – modern art or classical art?", vi: "Bạn thích nghệ thuật hiện đại hay cổ điển hơn?",
        opts: [
          { t: "I prefer classical art, because I can appreciate the skill involved.", s: 2, fb: "Lựa chọn + lý do." },
          { t: "Classical.", s: 1, fb: "Đúng nhưng thiếu lý do." },
          { t: "I am prefer classical.", s: 0, fb: "'prefer' là động từ: 'I prefer…'" }
        ] },
      { npc: "Before you go, would you like a recommendation for the rest of your visit?", vi: "Trước khi bạn đi, bạn có muốn tôi gợi ý cho phần còn lại của chuyến tham quan không?",
        opts: [
          { t: "Yes, please – which room shouldn't I miss?", s: 2, fb: "Hỏi gợi ý tự nhiên với 'shouldn't miss'." },
          { t: "Yes.", s: 1, fb: "Đúng nhưng nên hỏi cụ thể." },
          { t: "Yes, recommend me something to see it.", s: 0, fb: "Thừa 'it' và câu ra lệnh. 'What would you recommend?'" }
        ] }
    ],
    end: { npc: "Don't miss the Egyptian collection downstairs. Enjoy!", vi: "Đừng bỏ lỡ bộ sưu tập Ai Cập ở tầng dưới. Chúc vui!" }
  },
  {
    id: "ie", flag: "🇮🇪", country: "Ireland", city: "Dublin", lon: -13, lat: 52,
    set: { type: "counter", sign: "RESTAURANT", lm: "☘️", props: ["☎️", "📒"], wall: "#dcfce7" },
    title: "Gọi điện đặt bàn", skill: "Ngôn ngữ điện thoại • đánh vần tên",
    intro: "Bạn muốn đặt bàn cho 4 người ở một quán pub có nhạc truyền thống Ireland. Bạn gọi điện cho quán.",
    role: "Người gọi điện đặt bàn", npc: { name: "Seán", g: "m", ic: "👨🏻‍🦰", role: "Nhân viên nhà hàng", look: { skin: "#fbe3d0", hair: "short", hc: "#c2410c", shirt: "#15803d", hat: "none", beard: true } },
    turns: [
      { npc: "Good afternoon, The Brazen Head. Seán speaking.", vi: "Chào buổi chiều, quán The Brazen Head. Seán nghe đây.",
        opts: [
          { t: "Hello, I'd like to book a table for Saturday evening, please.", s: 2, fb: "Mở đầu cuộc gọi chuẩn: chào + mục đích." },
          { t: "Table Saturday.", s: 1, fb: "Người nghe hiểu, nhưng như điện tín." },
          { t: "Hello, I want booking table.", s: 0, fb: "Sai: 'I'd like to book a table.'" }
        ] },
      { npc: "Certainly. For how many people?", vi: "Vâng. Cho mấy người ạ?",
        opts: [
          { t: "There'll be four of us.", s: 2, fb: "'There'll be four of us' – cách nói rất tự nhiên." },
          { t: "Four.", s: 1, fb: "Đủ ý." },
          { t: "We are four persons people.", s: 0, fb: "Thừa từ. 'Four people' hoặc 'There'll be four of us.'" }
        ] },
      { npc: "And what time would you like?", vi: "Bạn muốn đặt mấy giờ?",
        opts: [
          { t: "Around half past seven, if possible.", s: 2, fb: "'half past seven' + 'if possible' lịch sự." },
          { t: "Seven thirty.", s: 1, fb: "Đúng nhưng hơi cụt." },
          { t: "At seven and half.", s: 0, fb: "Tiếng Anh nói 'half past seven' hoặc 'seven thirty'." }
        ] },
      { npc: "I'm afraid we're full at 7:30. We could do eight o'clock?", vi: "Tiếc là 7:30 kín chỗ rồi. 8 giờ được không ạ?",
        opts: [
          { t: "Eight is fine. Is there any live music on Saturday?", s: 2, fb: "Linh hoạt chấp nhận + hỏi thêm." },
          { t: "OK eight.", s: 1, fb: "Đúng nhưng cụt." },
          { t: "No, I said 7:30 not eight.", s: 0, fb: "Nhân viên đã nói 7:30 hết chỗ – nên linh hoạt." }
        ] },
      { npc: "Yes, there's traditional music from nine. Can I take a name and phone number?", vi: "Có, nhạc truyền thống từ 9 giờ. Cho tôi xin tên và số điện thoại?",
        opts: [
          { t: "Sure. It's under the name Nguyen – that's N-G-U-Y-E-N. My number is 087 555 1234.", s: 2, fb: "'under the name…' + đánh vần tên – kỹ năng rất cần khi gọi điện." },
          { t: "Nguyen.", s: 1, fb: "Thiếu số điện thoại và nên đánh vần tên." },
          { t: "My name is spell N-G-U-Y-E-N.", s: 0, fb: "Sai: 'My name is spelt…' / 'That's N-G-U-Y-E-N.'" }
        ] }
    ],
    end: { npc: "Lovely. That's four people at eight on Saturday. See you then!", vi: "Tuyệt. Bốn người lúc 8 giờ thứ Bảy. Hẹn gặp!" }
  },
  {
    id: "nl", flag: "🇳🇱", country: "Hà Lan", city: "Amsterdam", lon: 9, lat: 56,
    set: { type: "counter", sign: "BIKE RENTAL", lm: "🌷", props: ["🚲"], wall: "#ffedd5" },
    title: "Thuê xe đạp", skill: "Hỏi giá • hỏi về quy định",
    intro: "Amsterdam là thành phố của xe đạp. Bạn ghé một cửa hàng cho thuê xe gần ga trung tâm.",
    role: "Khách thuê xe đạp", npc: { name: "Daan", g: "m", ic: "🧑🏼", role: "Nhân viên cho thuê xe", look: { skin: "#fbe3d0", hair: "short", hc: "#facc15", shirt: "#ea580c", hat: "none" } },
    turns: [
      { npc: "Hi there! Looking to rent a bike?", vi: "Chào bạn! Muốn thuê xe đạp à?",
        opts: [
          { t: "Yes, please. How much is it for a whole day?", s: 2, fb: "Xác nhận + hỏi giá cụ thể." },
          { t: "Yes. Price?", s: 1, fb: "Cụt. Hỏi đủ câu." },
          { t: "Yes, I look for rent bike.", s: 0, fb: "Sai: 'I'm looking to rent a bike.'" }
        ] },
      { npc: "It's 15 euros for the day, including a lock. Have you cycled in a city before?", vi: "15 euro một ngày, có kèm khoá. Bạn đã từng đạp xe trong thành phố chưa?",
        opts: [
          { t: "Not really – I'm used to quiet roads, so I'm a bit nervous.", s: 2, fb: "'be used to + danh từ' dùng đúng." },
          { t: "No.", s: 1, fb: "Đúng nhưng nên giải thích." },
          { t: "I am used to cycle in quiet roads.", s: 0, fb: "'be used to' + V-ing: 'used to cycling'." }
        ] },
      { npc: "Just remember: always stay in the bike lane and use hand signals when you turn.", vi: "Nhớ nhé: luôn đi trong làn xe đạp và ra hiệu tay khi rẽ.",
        opts: [
          { t: "OK. And am I allowed to cycle on the pavement?", s: 2, fb: "'Am I allowed to…?' – cách hỏi về quy định chuẩn." },
          { t: "Pavement OK?", s: 1, fb: "Hiểu được nhưng cụt." },
          { t: "Do I allowed to cycle on the pavement?", s: 0, fb: "Sai: 'Am I allowed to…?'" }
        ] },
      { npc: "No, that's not allowed – you could get a fine. Would you like a map?", vi: "Không, cấm đấy – có thể bị phạt. Bạn có cần bản đồ không?",
        opts: [
          { t: "Yes, please. Could you mark the best route to Vondelpark?", s: 2, fb: "Nhận + nhờ đánh dấu đường đi lịch sự." },
          { t: "Map, yes.", s: 1, fb: "Đúng nhưng cụt." },
          { t: "Yes, please mark me the route best.", s: 0, fb: "Sai trật tự: 'the best route'." }
        ] },
      { npc: "Here you go. Please bring the bike back by six o'clock.", vi: "Đây. Nhớ trả xe trước 6 giờ nhé.",
        opts: [
          { t: "Will do. What happens if I'm a bit late?", s: 2, fb: "'Will do' = sẽ làm vậy; hỏi trước tình huống." },
          { t: "OK. Late?", s: 1, fb: "Hỏi đủ câu." },
          { t: "What happen if I will be late?", s: 0, fb: "'What happens'; sau 'if' không dùng 'will'." }
        ] }
    ],
    end: { npc: "It's 5 euros for every extra hour. Enjoy the ride!", vi: "Mỗi giờ trễ thêm 5 euro. Đạp xe vui nhé!" }
  },
  {
    id: "de", flag: "🇩🇪", country: "Đức", city: "Berlin", lon: 21, lat: 53,
    set: { type: "table", wall: "#e0e7ff", lm: "🏰", props: ["🥨", "🔑"] },
    title: "Nhận phòng ở nhà host", skill: "Hỏi xin phép • quy tắc trong nhà",
    intro: "Bạn đến Berlin học trao đổi và ở cùng một gia đình người Đức. Bà chủ nhà mở cửa chào bạn.",
    role: "Sinh viên ở homestay", npc: { name: "Mrs Becker", g: "f", ic: "👵🏼", role: "Chủ nhà", look: { skin: "#fbe3d0", hair: "bun", hc: "#cbd5e1", shirt: "#7c3aed", hat: "none", glasses: true } },
    turns: [
      { npc: "Welcome! You must be tired after your journey. Come in!", vi: "Chào mừng! Đi đường chắc cháu mệt lắm. Vào đi!",
        opts: [
          { t: "Thank you – it's so nice to finally meet you. Thanks for having me.", s: 2, fb: "'Thanks for having me' – câu cảm ơn chủ nhà rất chuẩn." },
          { t: "Yes, tired.", s: 1, fb: "Đúng nhưng chưa chào hỏi chủ nhà." },
          { t: "Yes, I must tired.", s: 0, fb: "Thiếu động từ 'be': 'I'm tired.'" }
        ] },
      { npc: "Let me explain a few house rules. We usually have dinner at seven. Is that OK?", vi: "Để bác nói vài quy tắc trong nhà. Nhà mình thường ăn tối lúc 7 giờ. Được chứ?",
        opts: [
          { t: "That's perfect. Can I help with the cooking sometimes?", s: 2, fb: "Đồng ý + chủ động giúp đỡ – khách lý tưởng!" },
          { t: "OK.", s: 1, fb: "Đúng nhưng có thể thân thiện hơn." },
          { t: "Seven is too early for me, change it.", s: 0, fb: "Ra lệnh cho chủ nhà – không phù hợp." }
        ] },
      { npc: "That would be lovely! Also, please take your shoes off inside the house.", vi: "Thế thì tốt quá! À, vào nhà nhớ cởi giày nhé.",
        opts: [
          { t: "Of course, no problem. Where should I leave them?", s: 2, fb: "Tôn trọng quy tắc + hỏi thêm chi tiết." },
          { t: "OK, shoes.", s: 1, fb: "Cụt." },
          { t: "Why I must take off my shoes?", s: 0, fb: "Sai trật tự ('Why must I…?') và nghe như phản đối." }
        ] },
      { npc: "By the door is fine. Here's your key. Do you have any questions?", vi: "Để cạnh cửa là được. Chìa khoá của cháu đây. Cháu có câu hỏi gì không?",
        opts: [
          { t: "Just one – would it be OK if I used the washing machine at the weekend?", s: 2, fb: "'Would it be OK if I + quá khứ' – cách xin phép rất lịch sự." },
          { t: "Washing machine?", s: 1, fb: "Người nghe phải đoán ý." },
          { t: "Can I using the washing machine?", s: 0, fb: "Sau 'can' dùng nguyên mẫu: 'use'." }
        ] },
      { npc: "Of course. Make yourself at home!", vi: "Dĩ nhiên. Cứ tự nhiên như ở nhà nhé!",
        opts: [
          { t: "Thank you so much. I'm sure I'm going to enjoy staying here.", s: 2, fb: "Cảm ơn + bày tỏ niềm vui." },
          { t: "Thanks.", s: 1, fb: "Đúng nhưng đơn giản." },
          { t: "I will make my home here forever.", s: 0, fb: "Hiểu sai thành ngữ: 'Make yourself at home' = cứ tự nhiên." }
        ] }
    ],
    end: { npc: "We're happy to have you. Dinner's at seven!", vi: "Nhà bác rất vui có cháu. 7 giờ ăn tối nhé!" }
  },
  {
    id: "ch", flag: "🇨🇭", country: "Thụy Sĩ", city: "Zermatt", lon: 12, lat: 47,
    set: { type: "counter", sign: "SKI RENTAL", lm: "🏔️", props: ["🎿", "⛷️"], wall: "#e0f2fe" },
    title: "Thuê đồ trượt tuyết", skill: "Kích cỡ • thử đồ • yêu cầu thay đổi",
    intro: "Zermatt phủ đầy tuyết trắng dưới chân núi Matterhorn. Bạn vào cửa hàng thuê đồ trượt tuyết.",
    role: "Người mới tập trượt tuyết", npc: { name: "Luca", g: "m", ic: "🧑🏻", role: "Nhân viên cho thuê đồ", look: { skin: "#f8d5b8", hair: "short", hc: "#6b4423", shirt: "#dc2626", hat: "beanie" } },
    turns: [
      { npc: "Grüezi! What can I do for you?", vi: "Xin chào! Tôi giúp gì được cho bạn?",
        opts: [
          { t: "Hi. I'd like to rent some skis and boots for three days, please.", s: 2, fb: "'rent' = thuê có trả tiền – dùng đúng." },
          { t: "Skis, three days.", s: 1, fb: "Đủ ý nhưng cụt." },
          { t: "I want to borrow you skis for three days.", s: 0, fb: "'borrow' = mượn (không trả tiền), và sai cấu trúc. Dùng 'rent'." }
        ] },
      { npc: "Sure. Are you a beginner or an experienced skier?", vi: "Được. Bạn mới tập hay đã có kinh nghiệm?",
        opts: [
          { t: "I'm a complete beginner, actually. It's my first time on snow.", s: 2, fb: "'complete beginner' – cụm từ tự nhiên." },
          { t: "Beginner.", s: 1, fb: "Đúng nhưng ngắn." },
          { t: "I am beginning skier.", s: 0, fb: "Sai: 'I'm a beginner.'" }
        ] },
      { npc: "OK. What's your shoe size?", vi: "Được. Bạn đi giày cỡ bao nhiêu?",
        opts: [
          { t: "I'm a 40 in European sizes.", s: 2, fb: "'I'm a + size' – cách nói cỡ giày tự nhiên." },
          { t: "Forty.", s: 1, fb: "Đủ ý." },
          { t: "My shoe is size of 40.", s: 0, fb: "Không tự nhiên. 'I'm a size 40.'" }
        ] },
      { npc: "Try these boots. How do they feel?", vi: "Thử đôi giày này. Bạn thấy thế nào?",
        opts: [
          { t: "They're a bit tight around the toes. Could I try a bigger size?", s: 2, fb: "Mô tả chính xác + yêu cầu đổi lịch sự." },
          { t: "Tight.", s: 1, fb: "Đúng nhưng nên đề nghị đổi cỡ." },
          { t: "They feel me very tightly.", s: 0, fb: "Sai: 'They feel very tight.'" }
        ] },
      { npc: "Here's size 41. Would you like a helmet as well? It's 5 francs a day.", vi: "Đây là cỡ 41. Bạn có muốn thuê thêm mũ bảo hiểm không? 5 franc một ngày.",
        opts: [
          { t: "Yes, definitely. Safety first!", s: 2, fb: "Quyết định nhanh + 'Safety first!'" },
          { t: "OK.", s: 1, fb: "Đúng nhưng đơn giản." },
          { t: "No, I am never falling down.", s: 0, fb: "Sai thì và không an toàn cho người mới tập!" }
        ] }
    ],
    end: { npc: "Great choice. Have fun on the slopes!", vi: "Lựa chọn tốt. Trượt tuyết vui nhé!" }
  },
  {
    id: "gr", flag: "🇬🇷", country: "Hy Lạp", city: "Santorini", lon: 25, lat: 37,
    set: { type: "outdoor", sea: true, ground: "#f1f5f9", sky: "#bfdbfe", lm: "⛴️", props: ["🎫"] },
    title: "Lỡ chuyến phà", skill: "Giải quyết sự cố • đổi vé",
    intro: "Bạn chạy hết tốc lực xuống cảng Santorini nhưng chiếc phà đi Athens vừa rời bến!",
    role: "Du khách bị lỡ phà", npc: { name: "Nikos", g: "m", ic: "👨🏻‍✈️", role: "Nhân viên bán vé ở cảng", look: { skin: "#e8b98f", hair: "curly", hc: "#2b2b2b", shirt: "#2563eb", hat: "cap", mo: true } },
    turns: [
      { npc: "Can I help you? You look worried.", vi: "Tôi giúp gì được không? Trông bạn lo lắng quá.",
        opts: [
          { t: "Yes, I've just missed the ferry to Athens. What can I do?", s: 2, fb: "'have just + V3' cho việc vừa xảy ra – chuẩn." },
          { t: "Ferry gone.", s: 1, fb: "Hiểu được nhưng cụt." },
          { t: "I have missed the ferry yesterday.", s: 0, fb: "Không dùng hiện tại hoàn thành với 'yesterday' (và bạn vừa lỡ phà!)." }
        ] },
      { npc: "Don't worry. There's another ferry this evening at 6 p.m.", vi: "Đừng lo. Có một chuyến khác lúc 6 giờ tối nay.",
        opts: [
          { t: "Oh, thank goodness. Can I use the same ticket, or do I need a new one?", s: 2, fb: "Nhẹ nhõm + hỏi hai phương án rõ ràng." },
          { t: "Same ticket?", s: 1, fb: "Hỏi đủ câu." },
          { t: "Can I using the same ticket?", s: 0, fb: "Sau 'can' dùng nguyên mẫu: 'use'." }
        ] },
      { npc: "Unfortunately, you'll need to change it. There's a fee of 15 euros.", vi: "Tiếc là bạn phải đổi vé. Phí 15 euro.",
        opts: [
          { t: "That's OK. Can I change it here?", s: 2, fb: "Chấp nhận nhanh + hỏi thủ tục." },
          { t: "OK, pay.", s: 1, fb: "Cụt." },
          { t: "This is unfair, I won't pay.", s: 0, fb: "Lỗi do bạn lỡ phà – nên chấp nhận lịch sự." }
        ] },
      { npc: "Yes. Would you like an indoor seat or one on the deck?", vi: "Được. Bạn muốn ghế trong khoang hay trên boong?",
        opts: [
          { t: "On the deck, please – I'd like to see the islands.", s: 2, fb: "Lựa chọn + lý do." },
          { t: "Deck.", s: 1, fb: "Đủ ý." },
          { t: "I'd like to sit on deck to seeing.", s: 0, fb: "Sau 'to' chỉ mục đích dùng nguyên mẫu: 'to see the islands'." }
        ] },
      { npc: "Here's your new ticket. You have five hours. Any plans?", vi: "Vé mới của bạn đây. Bạn còn 5 tiếng. Có kế hoạch gì chưa?",
        opts: [
          { t: "I think I'll explore the old town and have lunch by the sea.", s: 2, fb: "'I think I'll…' – kế hoạch quyết định tại chỗ." },
          { t: "Lunch.", s: 1, fb: "Quá ngắn." },
          { t: "I will explore old town and having lunch.", s: 0, fb: "Hai động từ phải cùng dạng: 'explore… and have lunch'." }
        ] }
    ],
    end: { npc: "Lovely. Just be back by half past five!", vi: "Tuyệt. Nhớ quay lại trước 5 giờ rưỡi nhé!" }
  },
  {
    id: "ca", flag: "🇨🇦", country: "Canada", city: "Vancouver", lon: -123.1, lat: 49.3,
    set: { type: "counter", sign: "LANGUAGE SCHOOL", lm: "🍁", props: ["📚"], wall: "#fee2e2" },
    title: "Đăng ký khoá học tiếng Anh", skill: "Hỏi thông tin khoá học • đăng ký",
    intro: "Bạn muốn luyện thi B2 ở Vancouver. Bạn đến văn phòng tư vấn của một trường ngôn ngữ.",
    role: "Học viên muốn đăng ký", npc: { name: "Ms Taylor", g: "f", ic: "👩🏾‍🏫", role: "Nhân viên tư vấn", look: { skin: "#8d5524", hair: "curly", hc: "#1a1a1a", shirt: "#b91c1c", hat: "none", glasses: true } },
    turns: [
      { npc: "Hi, welcome to Maple Language School. How can I help?", vi: "Chào bạn, chào mừng đến trường Maple. Tôi giúp gì được cho bạn?",
        opts: [
          { t: "Hi. I'm interested in your B2 exam preparation course. Could you tell me more about it?", s: 2, fb: "'interested in' + yêu cầu thông tin lịch sự." },
          { t: "B2 course info.", s: 1, fb: "Hiểu được nhưng như ghi chú." },
          { t: "I am interesting about the course of B2.", s: 0, fb: "Sai: 'interested in the B2 course'." }
        ] },
      { npc: "Sure. It's a ten-week course, with classes three evenings a week.", vi: "Được. Khoá học 10 tuần, mỗi tuần học 3 buổi tối.",
        opts: [
          { t: "That sounds ideal, as I work during the day. How many students are there in each class?", s: 2, fb: "Nhận xét + lý do + câu hỏi tiếp theo." },
          { t: "How many students?", s: 1, fb: "Đúng nhưng hơi cụt." },
          { t: "How much students in class?", s: 0, fb: "Danh từ đếm được dùng 'How many'." }
        ] },
      { npc: "A maximum of twelve. Before you join, you'll need to take a placement test.", vi: "Tối đa 12 người. Trước khi vào học, bạn cần làm bài kiểm tra xếp lớp.",
        opts: [
          { t: "No problem. When could I take it?", s: 2, fb: "Đồng ý + hỏi thời gian." },
          { t: "When test?", s: 1, fb: "Sai cấu trúc câu hỏi." },
          { t: "Must I to take a test?", s: 0, fb: "Sau 'must' không có 'to', và cô ấy vừa nói là cần làm." }
        ] },
      { npc: "You could do it now, if you like. It takes about forty minutes.", vi: "Bạn có thể làm ngay bây giờ nếu muốn. Mất khoảng 40 phút.",
        opts: [
          { t: "Great, I'd rather get it done today.", s: 2, fb: "'I'd rather + nguyên mẫu' dùng đúng; 'get it done' tự nhiên." },
          { t: "OK, now.", s: 1, fb: "Đủ ý." },
          { t: "I'd rather to do it today.", s: 0, fb: "Sau 'I'd rather' không có 'to'." }
        ] },
      { npc: "Do you have any other questions?", vi: "Bạn còn câu hỏi nào khác không?",
        opts: [
          { t: "Yes – is there a discount if I pay for the whole course in advance?", s: 2, fb: "'in advance' = trả trước – câu hỏi thông minh." },
          { t: "Discount?", s: 1, fb: "Hỏi đủ câu." },
          { t: "Do you have discount if I will pay before?", s: 0, fb: "Sau 'if' không dùng 'will'; 'in advance' thay cho 'before'." }
        ] }
    ],
    end: { npc: "Yes, ten per cent off. Let's start your test!", vi: "Có, giảm 10%. Mình bắt đầu bài kiểm tra nhé!" }
  },
  {
    id: "pe", flag: "🇵🇪", country: "Peru", city: "Cusco", lon: -72, lat: -13.5,
    set: { type: "table", wall: "#fef3c7", lm: "🦙", props: ["☕", "📷"] },
    title: "Kể chuyến đi Machu Picchu", skill: "Kể chuyện bằng các thì quá khứ",
    intro: "Bạn tình cờ gặp lại một người bạn cũ trong quán cà phê ở Cusco. Cô ấy rất muốn nghe về chuyến đi của bạn.",
    role: "Người kể chuyện", npc: { name: "Sofía", g: "f", ic: "👩🏽", role: "Bạn cũ", look: { skin: "#c68642", hair: "long", hc: "#1a1a1a", shirt: "#f59e0b", hat: "none" } },
    turns: [
      { npc: "I can't believe we've bumped into each other here! What have you been up to?", vi: "Không thể tin mình lại tình cờ gặp nhau ở đây! Dạo này bạn làm gì?",
        opts: [
          { t: "I know, what a coincidence! I've just come back from Machu Picchu.", s: 2, fb: "Phản ứng tự nhiên + 'I've just come back'." },
          { t: "Machu Picchu.", s: 1, fb: "Hiểu được nhưng cụt." },
          { t: "I have went to Machu Picchu.", s: 0, fb: "Sau 'have' dùng V3: 'I've been to…'" }
        ] },
      { npc: "Wow! How did you get there?", vi: "Ôi! Bạn đến đó bằng cách nào?",
        opts: [
          { t: "We took a train to Aguas Calientes and then walked up early in the morning.", s: 2, fb: "Quá khứ đơn cho chuỗi hành động – chuẩn." },
          { t: "Train.", s: 1, fb: "Quá ngắn cho một câu chuyện." },
          { t: "We were taking a train and then walk.", s: 0, fb: "Chuỗi hành động nối tiếp dùng quá khứ đơn: 'took… walked'." }
        ] },
      { npc: "Was it as amazing as everyone says?", vi: "Có tuyệt như mọi người nói không?",
        opts: [
          { t: "Even better! When we arrived, the clouds were clearing and the sun was coming up.", s: 2, fb: "Quá khứ đơn + quá khứ tiếp diễn để tả bối cảnh – rất hay." },
          { t: "Yes, amazing.", s: 1, fb: "Đúng nhưng thiếu chi tiết." },
          { t: "When we arrived, the sun came up was.", s: 0, fb: "Câu lộn xộn. 'the sun was coming up'." }
        ] },
      { npc: "Did anything go wrong?", vi: "Có chuyện gì trục trặc không?",
        opts: [
          { t: "Well, I'd forgotten my passport at the hostel, so I almost didn't get in!", s: 2, fb: "Quá khứ hoàn thành 'I'd forgotten' cho việc xảy ra trước." },
          { t: "I forgot passport.", s: 1, fb: "Thiếu 'my' và chưa kể hậu quả." },
          { t: "I have forgotten passport yesterday.", s: 0, fb: "Không dùng hiện tại hoàn thành với thời điểm quá khứ." }
        ] },
      { npc: "Oh no! So what happened in the end?", vi: "Ôi không! Rồi cuối cùng sao?",
        opts: [
          { t: "Luckily, I had a photo of it on my phone, and they let me in.", s: 2, fb: "Kết thúc câu chuyện rõ ràng; 'let me in' đúng." },
          { t: "It was OK.", s: 1, fb: "Kết chuyện nhạt. Kể cụ thể hơn!" },
          { t: "Luckily they let me to go in.", s: 0, fb: "'let' + nguyên mẫu không 'to': 'let me go in'." }
        ] }
    ],
    end: { npc: "What a story! Let's get another coffee and you can show me your photos.", vi: "Chuyện hay quá! Gọi thêm cà phê rồi cho mình xem ảnh nhé." }
  },
  {
    id: "ar", flag: "🇦🇷", country: "Argentina", city: "Buenos Aires", lon: -58.4, lat: -34.6,
    set: { type: "indoor", wall: "#fce7f3", lm: "💃", props: ["🎶"] },
    title: "Học nhảy tango", skill: "Xin lỗi • khen ngợi • nhờ làm lại",
    intro: "Bạn tham gia lớp học nhảy tango ở khu San Telmo. Thầy giáo mời bạn làm bạn nhảy để làm mẫu!",
    role: "Học viên lớp tango", npc: { name: "Martín", g: "m", ic: "🕺🏻", role: "Thầy dạy tango", look: { skin: "#e8b98f", hair: "short", hc: "#1a1a1a", shirt: "#111827", hat: "none", mo: true } },
    turns: [
      { npc: "Welcome to the class! Have you ever danced tango before?", vi: "Chào mừng đến lớp! Bạn từng nhảy tango chưa?",
        opts: [
          { t: "No, never, but I've always wanted to try.", s: 2, fb: "Trả lời + 'I've always wanted to' thể hiện mong muốn." },
          { t: "No.", s: 1, fb: "Cụt." },
          { t: "No, I have never dance tango.", s: 0, fb: "Sau 'have never' dùng V3: 'danced'." }
        ] },
      { npc: "Great. First, listen to the music and walk to the beat. Like this… one, two.", vi: "Tuyệt. Đầu tiên, nghe nhạc và bước theo nhịp. Thế này… một, hai.",
        opts: [
          { t: "Sorry, could you show me that step again, a bit more slowly?", s: 2, fb: "Nhờ làm lại lịch sự + yêu cầu cụ thể." },
          { t: "Again, please.", s: 1, fb: "Lịch sự nhưng ngắn." },
          { t: "Slowly please do again the step.", s: 0, fb: "Sai trật tự. 'Could you do the step again, slowly?'" }
        ] },
      { npc: "Of course. ... Oops! You stepped on my foot!", vi: "Dĩ nhiên. ... Ối! Bạn giẫm vào chân tôi rồi!",
        opts: [
          { t: "Oh, I'm so sorry! Are you all right?", s: 2, fb: "Xin lỗi + hỏi thăm – phản ứng chuẩn." },
          { t: "Sorry.", s: 1, fb: "Đúng nhưng có thể hỏi thăm thêm." },
          { t: "It's your foot's fault.", s: 0, fb: "Đổ lỗi – không phù hợp." }
        ] },
      { npc: "No problem, it happens to everyone! You're improving quickly.", vi: "Không sao, ai cũng bị vậy! Bạn tiến bộ nhanh đấy.",
        opts: [
          { t: "Thanks, that's really encouraging. I'm starting to enjoy it.", s: 2, fb: "Đáp lời khen tự nhiên ('encouraging' = khích lệ)." },
          { t: "Thanks.", s: 1, fb: "Đúng nhưng đơn giản." },
          { t: "Thanks, I am improving quick.", s: 0, fb: "Bổ nghĩa cho động từ dùng trạng từ: 'quickly'." }
        ] },
      { npc: "Would you like to come to the evening milonga – a social dance – on Friday?", vi: "Thứ Sáu bạn có muốn đến buổi milonga – buổi khiêu vũ giao lưu – không?",
        opts: [
          { t: "I'd love to, although I might just watch the first time!", s: 2, fb: "Nhận lời + chút hài hước với 'although'." },
          { t: "Maybe.", s: 1, fb: "Mơ hồ. Nên trả lời rõ." },
          { t: "I would love to coming.", s: 0, fb: "Sau 'would love to' dùng nguyên mẫu: 'come'." }
        ] }
    ],
    end: { npc: "Watching is a great start. See you on Friday!", vi: "Xem thôi cũng là khởi đầu tốt. Hẹn thứ Sáu!" }
  }
]);
