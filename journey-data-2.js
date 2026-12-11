/* Hành trình khám phá thế giới – thêm 10 nước (châu Á, châu Đại Dương, Trung Đông, châu Phi). Cấu trúc giống journey-data.js.
   set: khung cảnh minh hoạ (type: outdoor | market | counter | indoor | table), npc.look: ngoại hình nhân vật được vẽ. */
window.FCE_JOURNEY = (window.FCE_JOURNEY || []).concat([
  {
    id: "sg", flag: "🇸🇬", country: "Singapore", city: "Sân bay Changi", lon: 103.8, lat: 1.3,
    set: { type: "counter", sign: "CHECK-IN", lm: "✈️", props: ["🧳"], wall: "#e0f2fe" },
    title: "Làm thủ tục lên máy bay", skill: "Thủ tục sân bay • xử lý sự cố",
    intro: "Bạn đến sân bay Changi để bay về nhà. Bạn kéo vali đến quầy làm thủ tục.",
    role: "Hành khách đi máy bay", npc: { name: "Mei Ling", g: "f", ic: "👩🏻‍✈️", role: "Nhân viên quầy thủ tục", look: { skin: "#f8d5b8", hair: "bun", hc: "#1f1f1f", shirt: "#0e7490", hat: "cap" } },
    turns: [
      { npc: "Good afternoon. May I see your passport and booking reference, please?", vi: "Chào buổi chiều. Cho tôi xem hộ chiếu và mã đặt chỗ được không?",
        opts: [
          { t: "Of course. Here's my passport, and this is the reference on my phone.", s: 2, fb: "Đưa giấy tờ kèm lời giải thích – lịch sự và rõ ràng." },
          { t: "Passport. Here.", s: 1, fb: "Hiểu được nhưng cụt. 'Here's my passport' tự nhiên hơn." },
          { t: "Yes, I may see it.", s: 0, fb: "Nhân viên muốn xem hộ chiếu của bạn, không phải bạn xem. Đáp 'Of course, here you are.'" }
        ] },
      { npc: "Thank you. Are you checking in any bags today?", vi: "Cảm ơn. Hôm nay quý khách có ký gửi hành lý không?",
        opts: [
          { t: "Just this one suitcase, please.", s: 2, fb: "Ngắn gọn, đúng trọng tâm." },
          { t: "One bag.", s: 1, fb: "Đủ ý nhưng thiếu 'please'." },
          { t: "I am check one baggages.", s: 0, fb: "Sai: 'baggage' không đếm được và thiếu '-ing'. 'I'm checking in one bag.'" }
        ] },
      { npc: "I'm afraid it's two kilos over the limit. There's a fee of 30 dollars.", vi: "Tiếc là vali quá 2 kg so với quy định. Phí là 30 đô.",
        opts: [
          { t: "Oh, I see. Could I take a few things out and put them in my hand luggage instead?", s: 2, fb: "Bình tĩnh đề xuất giải pháp bằng 'Could I…?' – rất khéo." },
          { t: "OK, I take things out.", s: 1, fb: "Hiểu được, nhưng nên hỏi xin phép: 'Could I take some things out?'" },
          { t: "That's not my problem, it's your scale.", s: 0, fb: "Đổ lỗi, thiếu lịch sự – không giải quyết được gì." }
        ] },
      { npc: "Of course. ... That's fine now. Would you prefer an aisle or a window seat?", vi: "Được ạ. ... Giờ thì ổn rồi. Quý khách muốn ghế cạnh lối đi hay cạnh cửa sổ?",
        opts: [
          { t: "An aisle seat, please – I like to be able to stretch my legs.", s: 2, fb: "Chọn rõ + lý do ngắn gọn." },
          { t: "Aisle.", s: 1, fb: "Đúng nhưng cộc. Thêm 'please'." },
          { t: "I prefer the seat in the window aisle.", s: 0, fb: "Lẫn lộn hai lựa chọn. Chọn một: 'A window seat, please.'" }
        ] },
      { npc: "Here's your boarding pass. Boarding starts at 9:15 at gate C22.", vi: "Thẻ lên máy bay của quý khách đây. Bắt đầu lên máy bay lúc 9:15 ở cửa C22.",
        opts: [
          { t: "Thanks. Is there time to grab something to eat before boarding?", s: 2, fb: "Cảm ơn + hỏi thêm tự nhiên ('grab something to eat' = ăn nhanh gì đó)." },
          { t: "OK. Food?", s: 1, fb: "Người nghe phải đoán ý. Hỏi đủ câu." },
          { t: "Where is the gate C22 is?", s: 0, fb: "Thừa 'is'. Đúng: 'Where is gate C22?'" }
        ] }
    ],
    end: { npc: "Yes, you have about an hour. Have a pleasant flight!", vi: "Có, quý khách còn khoảng một tiếng. Chúc chuyến bay vui vẻ!" }
  },
  {
    id: "id", flag: "🇮🇩", country: "Indonesia", city: "Bali", lon: 115.2, lat: -8.4,
    set: { type: "outdoor", sea: true, ground: "#fde7b0", sky: "#bae6fd", lm: "🌴", props: ["🏄"] },
    title: "Lớp học lướt sóng", skill: "Hiểu hướng dẫn • hỏi về an toàn",
    intro: "Bãi biển Kuta đầy nắng. Bạn đăng ký buổi học lướt sóng đầu tiên trong đời.",
    role: "Học viên lướt sóng", npc: { name: "Wayan", g: "m", ic: "🏄🏽‍♂️", role: "Huấn luyện viên lướt sóng", look: { skin: "#c68642", hair: "long", hc: "#2b1d14", shirt: "#f97316", hat: "none" } },
    turns: [
      { npc: "Hi! Is this your first time surfing?", vi: "Chào! Đây là lần đầu bạn lướt sóng à?",
        opts: [
          { t: "Yes, it is. I'm a bit nervous, to be honest.", s: 2, fb: "Trả lời + chia sẻ cảm xúc với 'to be honest'." },
          { t: "Yes, first.", s: 1, fb: "Hiểu được nhưng cụt. 'Yes, it's my first time.'" },
          { t: "Yes, I never surfed before time.", s: 0, fb: "Sai: 'I've never surfed before.'" }
        ] },
      { npc: "No worries. Before we go in, I'll explain the safety rules. Are you a confident swimmer?", vi: "Đừng lo. Trước khi xuống nước, mình sẽ giải thích quy tắc an toàn. Bạn bơi có tự tin không?",
        opts: [
          { t: "I'm OK in a pool, but I've never swum in the sea.", s: 2, fb: "Trả lời trung thực, chi tiết, dùng 'I've never swum' đúng." },
          { t: "I can swim a little.", s: 1, fb: "Đúng, nhưng thông tin thêm sẽ giúp huấn luyện viên hơn." },
          { t: "Yes, I am swimming confident.", s: 0, fb: "Sai cấu trúc. 'I'm a confident swimmer.'" }
        ] },
      { npc: "Then stay where the water is waist-deep, and always keep the board beside you, not in front of you.", vi: "Vậy hãy ở chỗ nước ngang hông, và luôn giữ ván bên cạnh, đừng để phía trước.",
        opts: [
          { t: "Got it. And what should I do if I fall off?", s: 2, fb: "'Got it' xác nhận đã hiểu + hỏi tình huống quan trọng." },
          { t: "OK. Fall?", s: 1, fb: "Cụt quá. Hỏi đủ câu." },
          { t: "Why I can't put the board in front?", s: 0, fb: "Sai trật tự câu hỏi: 'Why can't I…?'" }
        ] },
      { npc: "Cover your head with your arms when you come up. Shall we practise standing up on the sand first?", vi: "Lấy tay che đầu khi ngoi lên. Mình tập đứng dậy trên cát trước nhé?",
        opts: [
          { t: "Good idea. Could you show me once more where to put my feet?", s: 2, fb: "Đồng ý + nhờ làm mẫu lịch sự." },
          { t: "Yes. Show me.", s: 1, fb: "Nghe như ra lệnh. Thêm 'Could you…?'" },
          { t: "I am already knowing how to stand.", s: 0, fb: "'know' không dùng thì tiếp diễn. 'I already know…'" }
        ] },
      { npc: "You did really well! How did that feel?", vi: "Bạn làm tốt lắm! Cảm giác thế nào?",
        opts: [
          { t: "Exhausting, but so much fun! I'd love to book another lesson.", s: 2, fb: "Diễn tả cảm xúc phong phú + mong muốn." },
          { t: "Tired.", s: 1, fb: "Đúng nhưng thiếu cảm xúc tích cực." },
          { t: "I felt very excited and tiring.", s: 0, fb: "Người cảm thấy mệt dùng 'tired', không phải 'tiring'." }
        ] }
    ],
    end: { npc: "Great! See you tomorrow at the same time.", vi: "Tuyệt! Hẹn mai cùng giờ nhé." }
  },
  {
    id: "nz", flag: "🇳🇿", country: "New Zealand", city: "Auckland", lon: 174.8, lat: -38.5,
    set: { type: "counter", sign: "ARRIVALS", lm: "🏔️", props: ["🛂"], wall: "#e2e8f0" },
    title: "Nhập cảnh ở sân bay", skill: "Trả lời câu hỏi chính thức",
    intro: "Bạn vừa hạ cánh ở Auckland sau chuyến bay dài. Bạn xếp hàng ở quầy kiểm tra nhập cảnh.",
    role: "Du khách nhập cảnh", npc: { name: "Officer Ngata", g: "m", ic: "👮🏽", role: "Nhân viên biên phòng", look: { skin: "#a86b3c", hair: "short", hc: "#1f1f1f", shirt: "#1e3a8a", hat: "cap", beard: true } },
    turns: [
      { npc: "Kia ora. What's the purpose of your visit to New Zealand?", vi: "Xin chào. Mục đích chuyến thăm New Zealand của bạn là gì?",
        opts: [
          { t: "I'm here on holiday. I'm planning to travel around the South Island.", s: 2, fb: "Trả lời rõ + kế hoạch cụ thể. 'on holiday' chuẩn." },
          { t: "Holiday.", s: 1, fb: "Đủ ý nhưng ngắn. 'I'm here on holiday.'" },
          { t: "My purpose is visiting for holiday travel tourist.", s: 0, fb: "Chồng chất từ. Chỉ cần 'I'm here on holiday.'" }
        ] },
      { npc: "How long are you intending to stay?", vi: "Bạn định ở lại bao lâu?",
        opts: [
          { t: "For three weeks. My return flight is on the 24th.", s: 2, fb: "Trả lời + bằng chứng (vé về) – tạo tin tưởng." },
          { t: "Three week.", s: 1, fb: "Thiếu '-s': 'three weeks'." },
          { t: "I stay since three weeks.", s: 0, fb: "Khoảng thời gian dùng 'for', không dùng 'since'." }
        ] },
      { npc: "Where will you be staying?", vi: "Bạn sẽ ở đâu?",
        opts: [
          { t: "At a hostel in Queenstown for the first week, and then in a campervan.", s: 2, fb: "Chi tiết, có trình tự rõ." },
          { t: "Hostel.", s: 1, fb: "Đủ ý. Thêm địa điểm sẽ tốt hơn." },
          { t: "I will staying with campervan and hostel.", s: 0, fb: "Sai: 'will be staying' / 'will stay'." }
        ] },
      { npc: "Do you have any food, plants or animal products in your bag?", vi: "Trong túi bạn có thực phẩm, cây cối hay sản phẩm từ động vật không?",
        opts: [
          { t: "Just some biscuits. Do I need to declare them?", s: 2, fb: "Thành thật + hỏi lại thủ tục. New Zealand rất nghiêm về khai báo thực phẩm!" },
          { t: "Some biscuits.", s: 1, fb: "Đúng ý nhưng có thể hỏi thêm cần khai báo không." },
          { t: "No, I have only foods of animal.", s: 0, fb: "Mâu thuẫn ('No' nhưng lại có) và sai ngữ pháp." }
        ] },
      { npc: "Packaged biscuits are fine. Enjoy your stay. Anything else I can help with?", vi: "Bánh quy đóng gói thì được. Chúc bạn vui vẻ. Còn gì tôi giúp được không?",
        opts: [
          { t: "Yes, actually – could you tell me where I can catch the airport bus?", s: 2, fb: "Câu hỏi gián tiếp 'could you tell me where I can…' – rất lịch sự." },
          { t: "Bus where?", s: 1, fb: "Hiểu được nhưng cụt." },
          { t: "Where can I catching the bus?", s: 0, fb: "Sau 'can' dùng động từ nguyên mẫu: 'catch'." }
        ] }
    ],
    end: { npc: "Follow the signs to the exit – it's on the left. Welcome to New Zealand!", vi: "Đi theo biển chỉ dẫn ra cửa – ở bên trái. Chào mừng đến New Zealand!" }
  },
  {
    id: "kr", flag: "🇰🇷", country: "Hàn Quốc", city: "Seoul", lon: 127, lat: 37.5,
    set: { type: "counter", sign: "FASHION", lm: "🗼", props: ["👕", "🛍️"], wall: "#fce7f3" },
    title: "Đổi hàng ở cửa hàng quần áo", skill: "Đổi trả hàng • mô tả vấn đề",
    intro: "Hôm qua bạn mua một chiếc áo khoác ở Myeongdong, về nhà mới thấy hơi chật. Bạn quay lại cửa hàng.",
    role: "Khách muốn đổi hàng", npc: { name: "Ji-woo", g: "f", ic: "👩🏻", role: "Nhân viên bán hàng", look: { skin: "#fbe0c8", hair: "long", hc: "#3b2417", shirt: "#ec4899", hat: "none" } },
    turns: [
      { npc: "Hello! Can I help you with anything?", vi: "Xin chào! Tôi giúp gì được cho bạn?",
        opts: [
          { t: "Yes, please. I bought this jacket yesterday, but it's too small. Could I exchange it?", s: 2, fb: "Nêu vấn đề + yêu cầu rõ ràng bằng 'Could I exchange it?'" },
          { t: "Jacket small. Change.", s: 1, fb: "Hiểu được nhưng như điện tín." },
          { t: "I buyed this jacket and it is too smaller.", s: 0, fb: "Sai: quá khứ của 'buy' là 'bought'; 'too small' (không 'smaller')." }
        ] },
      { npc: "Of course. Do you have the receipt?", vi: "Dĩ nhiên. Bạn có hoá đơn không?",
        opts: [
          { t: "Yes, here it is.", s: 2, fb: "Chuẩn khi đưa vật gì." },
          { t: "Yes.", s: 1, fb: "Đúng nhưng nên kèm hành động: 'Here it is.'" },
          { t: "No, but I have receipt in yesterday.", s: 0, fb: "Mâu thuẫn và sai ngữ pháp." }
        ] },
      { npc: "What size would you like instead?", vi: "Bạn muốn đổi sang cỡ nào?",
        opts: [
          { t: "I think I need a medium. Could I try it on first?", s: 2, fb: "Trả lời + xin thử ('try it on')." },
          { t: "Medium.", s: 1, fb: "Đủ ý nhưng ngắn." },
          { t: "I want a more big size of medium.", s: 0, fb: "Sai so sánh: 'a bigger size'." }
        ] },
      { npc: "Sure, the fitting rooms are over there. ... How does it fit?", vi: "Được, phòng thử đồ ở đằng kia. ... Bạn mặc thấy vừa không?",
        opts: [
          { t: "Much better, thanks. Do you have it in black as well?", s: 2, fb: "'Do you have it in + màu?' – câu hỏi mua sắm rất chuẩn." },
          { t: "Good. Black?", s: 1, fb: "Cụt. Hỏi đủ câu." },
          { t: "It fits me very good.", s: 0, fb: "Sau động từ dùng trạng từ: 'It fits well.'" }
        ] },
      { npc: "I'm sorry, black is sold out. We'll get more next week.", vi: "Xin lỗi, màu đen hết hàng rồi. Tuần sau mới có thêm.",
        opts: [
          { t: "That's a shame. I'll just take the grey one, then.", s: 2, fb: "'That's a shame' + quyết định thay thế – tự nhiên." },
          { t: "OK, grey.", s: 1, fb: "Được, nhưng hơi cụt." },
          { t: "Then I will come back in last week.", s: 0, fb: "'last week' là quá khứ – không dùng với 'will'." }
        ] }
    ],
    end: { npc: "Here you go. Thanks for shopping with us!", vi: "Của bạn đây. Cảm ơn bạn đã mua sắm!" }
  },
  {
    id: "cn", flag: "🇨🇳", country: "Trung Quốc", city: "Bắc Kinh", lon: 116.4, lat: 39.9,
    set: { type: "outdoor", ground: "#d6d3d1", sky: "#fde68a", lm: "🏯", props: ["🚕"] },
    title: "Đi taxi trong thành phố", skill: "Nói điểm đến • hỏi giá • trò chuyện",
    intro: "Bạn vẫy một chiếc taxi trước khách sạn ở Bắc Kinh. Tài xế hạ cửa kính và mỉm cười.",
    role: "Hành khách đi taxi", npc: { name: "Mr Wang", g: "m", ic: "👨🏻", role: "Tài xế taxi", look: { skin: "#f3d2b3", hair: "short", hc: "#2b2b2b", shirt: "#facc15", hat: "cap", glasses: true } },
    turns: [
      { npc: "Hello! Where to?", vi: "Chào! Đi đâu đây?",
        opts: [
          { t: "Hi. Could you take me to the Forbidden City, please?", s: 2, fb: "'Could you take me to…, please?' – chuẩn khi đi taxi." },
          { t: "Forbidden City.", s: 1, fb: "Tài xế hiểu, nhưng thêm 'please' lịch sự hơn." },
          { t: "I want you go to Forbidden City.", s: 0, fb: "Sai: 'I want you to take me to…'" }
        ] },
      { npc: "OK. The traffic is quite heavy today. It might take forty minutes.", vi: "Được. Hôm nay đường khá đông. Có thể mất 40 phút.",
        opts: [
          { t: "That's fine. Roughly how much will it cost?", s: 2, fb: "Chấp nhận + hỏi giá ước chừng ('roughly')." },
          { t: "OK. Money?", s: 1, fb: "Nghe kỳ. 'How much will it be?'" },
          { t: "How much it will costs?", s: 0, fb: "Sai trật tự và thừa 's': 'How much will it cost?'" }
        ] },
      { npc: "About 50 yuan. Is this your first time in Beijing?", vi: "Khoảng 50 tệ. Lần đầu bạn đến Bắc Kinh à?",
        opts: [
          { t: "Yes, it is. I've wanted to visit for years.", s: 2, fb: "Hiện tại hoàn thành 'I've wanted… for years' rất tự nhiên." },
          { t: "Yes, first time.", s: 1, fb: "Đủ ý, có thể nói thêm." },
          { t: "Yes, I have came here never.", s: 0, fb: "Sai: 'I've never been here before.'" }
        ] },
      { npc: "You must try Peking duck while you're here!", vi: "Đến đây thì phải ăn thử vịt quay Bắc Kinh!",
        opts: [
          { t: "I'd love to. Do you know a good place that isn't too touristy?", s: 2, fb: "Hưởng ứng + xin gợi ý của người địa phương." },
          { t: "Yes. Where?", s: 1, fb: "Cụt. Hỏi đủ câu." },
          { t: "I already must try it yesterday.", s: 0, fb: "'must' không dùng cho quá khứ. 'I tried it yesterday.'" }
        ] },
      { npc: "Here we are. That's 48 yuan.", vi: "Đến rồi. 48 tệ.",
        opts: [
          { t: "Here's 50 – keep the change. Thanks for the tip about the duck!", s: 2, fb: "'Keep the change' = không cần thối lại. Cảm ơn thân thiện." },
          { t: "Here.", s: 1, fb: "Đúng nhưng thiếu lời cảm ơn." },
          { t: "Keep the changes for you.", s: 0, fb: "Thành ngữ cố định: 'Keep the change.'" }
        ] }
    ],
    end: { npc: "Thank you! Enjoy your visit!", vi: "Cảm ơn! Chúc bạn tham quan vui vẻ!" }
  },
  {
    id: "np", flag: "🇳🇵", country: "Nepal", city: "Pokhara", lon: 87, lat: 30,
    set: { type: "outdoor", ground: "#bbf7d0", sky: "#dbeafe", lm: "🏔️", props: ["🎒"] },
    title: "Chuẩn bị leo núi", skill: "Hỏi thông tin • xin lời khuyên",
    intro: "Ngày mai bạn bắt đầu chuyến trekking ở dãy Annapurna. Hướng dẫn viên đến gặp bạn ở nhà nghỉ.",
    role: "Người đi trekking", npc: { name: "Pemba", g: "m", ic: "🧗🏽‍♂️", role: "Hướng dẫn viên leo núi", look: { skin: "#b97a4f", hair: "short", hc: "#1f1f1f", shirt: "#dc2626", hat: "beanie" } },
    turns: [
      { npc: "Namaste! Are you ready for tomorrow's trek?", vi: "Namaste! Bạn sẵn sàng cho chuyến trekking ngày mai chưa?",
        opts: [
          { t: "Almost! I've got a few questions first, if that's OK.", s: 2, fb: "Trả lời tự nhiên + xin phép hỏi lịch sự." },
          { t: "Yes. Question.", s: 1, fb: "Cụt. 'I have a few questions.'" },
          { t: "I am readying for trek since tomorrow.", s: 0, fb: "Sai: 'I'm ready for the trek.'" }
        ] },
      { npc: "Of course. What would you like to know?", vi: "Dĩ nhiên. Bạn muốn biết gì?",
        opts: [
          { t: "How many hours a day will we be walking?", s: 2, fb: "Câu hỏi rõ, dùng tương lai tiếp diễn chuẩn." },
          { t: "Walk how long?", s: 1, fb: "Sai trật tự. 'How long will we walk?'" },
          { t: "How many hour we walking for day?", s: 0, fb: "Sai nhiều chỗ: 'How many hours a day will we walk?'" }
        ] },
      { npc: "Around six hours. The path is steep in places, so take it slowly.", vi: "Khoảng 6 tiếng. Có đoạn dốc nên cứ đi chậm.",
        opts: [
          { t: "OK. What happens if I start to feel unwell because of the altitude?", s: 2, fb: "Hỏi về tình huống an toàn quan trọng (say độ cao)." },
          { t: "If I'm sick?", s: 1, fb: "Hiểu được nhưng chưa thành câu hỏi đầy đủ." },
          { t: "What if I will feel unwell?", s: 0, fb: "Sau 'if' chỉ điều kiện không dùng 'will': 'What if I feel unwell?'" }
        ] },
      { npc: "Tell me straight away. We'll rest or go down a little. Have you packed warm clothes?", vi: "Báo tôi ngay. Mình sẽ nghỉ hoặc xuống thấp một chút. Bạn đã mang đồ ấm chưa?",
        opts: [
          { t: "Yes, I've packed a fleece and a waterproof jacket. Should I bring anything else?", s: 2, fb: "Trả lời cụ thể + hỏi thêm lời khuyên." },
          { t: "Yes, jacket.", s: 1, fb: "Đủ ý nhưng ngắn." },
          { t: "Yes, I have packed a warm clothes.", s: 0, fb: "'clothes' là số nhiều – không dùng 'a'." }
        ] },
      { npc: "A torch and some snacks would be useful. We leave at six.", vi: "Đèn pin và chút đồ ăn vặt sẽ có ích. 6 giờ mình xuất phát.",
        opts: [
          { t: "Six it is. I'll make sure I get an early night.", s: 2, fb: "'Six it is' = chốt 6 giờ; 'get an early night' = ngủ sớm." },
          { t: "OK, six.", s: 1, fb: "Đúng nhưng đơn giản." },
          { t: "I will wake up at six in yesterday.", s: 0, fb: "Mâu thuẫn thì (will + yesterday)." }
        ] }
    ],
    end: { npc: "Perfect. Sleep well – see you at sunrise!", vi: "Tuyệt. Ngủ ngon – hẹn gặp lúc bình minh!" }
  },
  {
    id: "ae", flag: "🇦🇪", country: "UAE", city: "Dubai", lon: 55.3, lat: 25.2,
    set: { type: "counter", sign: "LOST & FOUND", lm: "🏙️", props: ["🎒"], wall: "#fef3c7" },
    title: "Báo mất đồ ở trung tâm thương mại", skill: "Mô tả đồ vật • kể lại sự việc",
    intro: "Bạn đang dạo trung tâm thương mại lớn nhất Dubai thì phát hiện chiếc ba lô đã biến mất!",
    role: "Người bị mất đồ", npc: { name: "Mr Hassan", g: "m", ic: "👳🏽‍♂️", role: "Nhân viên quầy đồ thất lạc", look: { skin: "#c68642", hair: "short", hc: "#1f1f1f", shirt: "#f8fafc", hat: "none", beard: true } },
    turns: [
      { npc: "Good evening. How can I help you?", vi: "Chào buổi tối. Tôi giúp gì được cho bạn?",
        opts: [
          { t: "Hi. I think I've lost my backpack somewhere in the mall.", s: 2, fb: "Hiện tại hoàn thành 'I've lost' dùng chuẩn cho sự việc vừa xảy ra." },
          { t: "My bag is lost.", s: 1, fb: "Hiểu được, nhưng 'I've lost my bag' tự nhiên hơn." },
          { t: "I have lose my backpack.", s: 0, fb: "Sau 'have' dùng quá khứ phân từ: 'lost'." }
        ] },
      { npc: "I'm sorry to hear that. Can you describe it?", vi: "Rất tiếc. Bạn mô tả nó được không?",
        opts: [
          { t: "It's a small, dark blue backpack with a white logo on the front.", s: 2, fb: "Trật tự tính từ đúng (size → colour) + chi tiết nhận dạng." },
          { t: "Blue bag.", s: 1, fb: "Quá ít chi tiết để tìm." },
          { t: "It is a backpack blue small dark.", s: 0, fb: "Tính từ đứng trước danh từ: 'a small, dark blue backpack'." }
        ] },
      { npc: "When did you last have it?", vi: "Lần cuối bạn thấy nó là khi nào?",
        opts: [
          { t: "About half an hour ago, in the food court on the second floor.", s: 2, fb: "Thời gian + địa điểm cụ thể." },
          { t: "Food court.", s: 1, fb: "Thiếu thời gian." },
          { t: "I last have it since thirty minutes.", s: 0, fb: "Sai thì và giới từ: 'thirty minutes ago'." }
        ] },
      { npc: "Was there anything valuable inside?", vi: "Bên trong có gì giá trị không?",
        opts: [
          { t: "Yes – my wallet and my sunglasses, but luckily not my passport.", s: 2, fb: "Liệt kê rõ ràng, có 'luckily' tự nhiên." },
          { t: "Wallet.", s: 1, fb: "Đúng nhưng ngắn." },
          { t: "Yes, there were many valuable insides.", s: 0, fb: "'inside' ở đây là trạng từ, không thêm 's'. 'There were some valuable things inside.'" }
        ] },
      { npc: "Good news – someone handed in a blue backpack ten minutes ago. Is this it?", vi: "Tin vui – 10 phút trước có người nộp một chiếc ba lô xanh. Có phải cái này không?",
        opts: [
          { t: "Yes, that's it! Thank you so much – I'm so relieved.", s: 2, fb: "Thể hiện cảm xúc ('relieved' = nhẹ cả người) + cảm ơn." },
          { t: "Yes. Thanks.", s: 1, fb: "Đúng nhưng thiếu cảm xúc." },
          { t: "Yes, I am very relieving.", s: 0, fb: "Người cảm thấy dùng '-ed': 'relieved'." }
        ] }
    ],
    end: { npc: "You're welcome. Please check everything is still inside.", vi: "Không có gì. Bạn kiểm tra xem đồ bên trong còn đủ không nhé." }
  },
  {
    id: "tr", flag: "🇹🇷", country: "Thổ Nhĩ Kỳ", city: "Cappadocia", lon: 35, lat: 41,
    set: { type: "outdoor", ground: "#f5d0a9", sky: "#fed7aa", lm: "🎈", props: ["🎈"] },
    title: "Chuyến khinh khí cầu bị hoãn", skill: "Đối phó với thay đổi • sắp xếp lại",
    intro: "4 giờ sáng ở Cappadocia, bạn háo hức chờ bay khinh khí cầu. Nhân viên công ty tour đi về phía bạn với vẻ mặt tiếc nuối.",
    role: "Khách đi khinh khí cầu", npc: { name: "Elif", g: "f", ic: "🧕🏻", role: "Nhân viên công ty tour", look: { skin: "#f1c9a5", hair: "long", hc: "#4a2c1a", shirt: "#7c3aed", hat: "scarf" } },
    turns: [
      { npc: "Good morning. I'm afraid I have some bad news. The balloon flight has been cancelled because of strong wind.", vi: "Chào buổi sáng. Tiếc là có tin không vui. Chuyến bay khinh khí cầu bị huỷ vì gió mạnh.",
        opts: [
          { t: "Oh no, that's disappointing. Is there any chance we could fly tomorrow instead?", s: 2, fb: "Bày tỏ thất vọng có chừng mực + hỏi giải pháp." },
          { t: "Oh. Tomorrow?", s: 1, fb: "Hiểu ý nhưng quá ngắn." },
          { t: "Why you cancel it? I don't care about wind.", s: 0, fb: "Vô lý và thiếu lịch sự – an toàn là trên hết." }
        ] },
      { npc: "Yes, there are still places tomorrow at 5 a.m. Would that suit you?", vi: "Có, sáng mai lúc 5 giờ vẫn còn chỗ. Giờ đó có hợp với bạn không?",
        opts: [
          { t: "That would be great. Will we have to pay anything extra?", s: 2, fb: "Đồng ý + hỏi chi phí phát sinh." },
          { t: "Yes. Pay more?", s: 1, fb: "Cụt. Hỏi đủ câu." },
          { t: "Yes, it suits for me.", s: 0, fb: "'suit' không đi với 'for': 'It suits me.'" }
        ] },
      { npc: "No, there's no extra charge. But if it's cancelled again, you can get a full refund.", vi: "Không, không mất thêm phí. Nếu lại bị huỷ, bạn được hoàn tiền toàn bộ.",
        opts: [
          { t: "That sounds fair. How will I know if tomorrow's flight is going ahead?", s: 2, fb: "'go ahead' = diễn ra như dự kiến – cụm từ hay." },
          { t: "OK. How I know?", s: 1, fb: "Sai trật tự câu hỏi: 'How will I know?'" },
          { t: "I don't want a refund, I want fly.", s: 0, fb: "Thiếu 'to' (want to fly) và hơi gay gắt." }
        ] },
      { npc: "We'll send you a message at 4 a.m. Do you need us to pick you up from your hotel again?", vi: "Chúng tôi sẽ nhắn tin lúc 4 giờ sáng. Bạn có cần đón ở khách sạn nữa không?",
        opts: [
          { t: "Yes, please. I'm staying at the same hotel as today.", s: 2, fb: "'the same … as' dùng đúng." },
          { t: "Yes, hotel.", s: 1, fb: "Đủ ý nhưng cụt." },
          { t: "Yes, please pick up me at the hotel as same.", s: 0, fb: "Đại từ đứng giữa: 'pick me up'; 'the same hotel'." }
        ] },
      { npc: "Perfect, you're booked. In the meantime, can I suggest something to do today?", vi: "Xong rồi, đã đặt cho bạn. Trong lúc chờ, tôi gợi ý việc gì làm hôm nay nhé?",
        opts: [
          { t: "Yes, please! What would you recommend?", s: 2, fb: "Hưởng ứng tích cực + hỏi gợi ý." },
          { t: "OK.", s: 1, fb: "Đúng nhưng thiếu hào hứng." },
          { t: "What do you recommend me to doing?", s: 0, fb: "Sai cấu trúc: 'What do you recommend (doing)?'" }
        ] }
    ],
    end: { npc: "Try the underground city in Derinkuyu – it's amazing!", vi: "Thử đến thành phố ngầm Derinkuyu – tuyệt lắm!" }
  },
  {
    id: "za", flag: "🇿🇦", country: "Nam Phi", city: "Cape Town", lon: 18.4, lat: -33.9,
    set: { type: "outdoor", sea: true, ground: "#fde7b0", sky: "#bfdbfe", lm: "🐧", props: ["🐧"] },
    title: "Họp nhóm dự án bảo tồn", skill: "Đưa ý kiến • đồng ý / phản biện (giống Speaking Part 3)",
    intro: "Bạn làm tình nguyện viên ở bãi biển Boulders – nơi có đàn chim cánh cụt châu Phi. Trưởng nhóm muốn nghe ý kiến của bạn.",
    role: "Tình nguyện viên bảo tồn", npc: { name: "Thabo", g: "m", ic: "🧑🏿", role: "Điều phối viên tình nguyện", look: { skin: "#6b3e26", hair: "curly", hc: "#111111", shirt: "#16a34a", hat: "safari" } },
    turns: [
      { npc: "Thanks for joining our penguin project! We need ideas to protect the beach. What do you think we should do first?", vi: "Cảm ơn bạn tham gia dự án chim cánh cụt! Chúng ta cần ý tưởng bảo vệ bãi biển. Theo bạn nên làm gì trước?",
        opts: [
          { t: "I think we should start by organising a beach clean-up, because plastic is a huge danger to the penguins.", s: 2, fb: "Ý kiến + lý do – đúng công thức Speaking Part 3." },
          { t: "Clean the beach.", s: 1, fb: "Có ý nhưng thiếu lý do." },
          { t: "We should to clean the beach first.", s: 0, fb: "Sau 'should' không có 'to'." }
        ] },
      { npc: "Good idea. What about putting up more signs for tourists?", vi: "Ý hay. Còn dựng thêm biển báo cho khách du lịch thì sao?",
        opts: [
          { t: "That could work, but I'm not sure people really read signs. Maybe guided talks would be more effective.", s: 2, fb: "Phản biện nhẹ nhàng: công nhận rồi đưa phương án khác." },
          { t: "Signs are OK.", s: 1, fb: "Đồng ý nhưng không phát triển ý." },
          { t: "I'm agree with signs.", s: 0, fb: "'agree' là động từ: 'I agree', không dùng 'I'm agree'." }
        ] },
      { npc: "Interesting. Who do you think could give the talks?", vi: "Thú vị đấy. Theo bạn ai có thể thuyết trình?",
        opts: [
          { t: "How about training local students? They'd gain experience, and it wouldn't cost much.", s: 2, fb: "Đề xuất 'How about + V-ing' + hai lợi ích." },
          { t: "Students.", s: 1, fb: "Có ý nhưng cần giải thích." },
          { t: "Students can giving talks.", s: 0, fb: "Sau 'can' dùng nguyên mẫu: 'give'." }
        ] },
      { npc: "I like that. But do you think students would be interested?", vi: "Tôi thích ý đó. Nhưng bạn nghĩ học sinh có hứng thú không?",
        opts: [
          { t: "I'd imagine so, especially if they got a certificate at the end.", s: 2, fb: "'I'd imagine so' + điều kiện cụ thể – lập luận thuyết phục." },
          { t: "Yes, maybe.", s: 1, fb: "Chưa thuyết phục. Thêm lý do." },
          { t: "Yes, they are interesting.", s: 0, fb: "Họ cảm thấy hứng thú: 'interested'." }
        ] },
      { npc: "So, if we had to choose just one idea, which would it be?", vi: "Vậy nếu chỉ chọn một ý tưởng thì chọn cái nào?",
        opts: [
          { t: "On balance, I'd go for the clean-up, since it helps the penguins straight away.", s: 2, fb: "'On balance' + 'I'd go for' – cách chốt quyết định kiểu Part 3." },
          { t: "Clean-up.", s: 1, fb: "Đúng nhưng thiếu lý do." },
          { t: "I choose both ideas is best.", s: 0, fb: "Không trả lời đúng yêu cầu (chọn một) và sai ngữ pháp." }
        ] }
    ],
    end: { npc: "Agreed! Let's start planning it this weekend.", vi: "Đồng ý! Cuối tuần này mình bắt đầu lên kế hoạch nhé." }
  },
  {
    id: "ma", flag: "🇲🇦", country: "Morocco", city: "Marrakech", lon: -9, lat: 29,
    set: { type: "table", wall: "#fed7aa", lm: "🕌", props: ["🫖", "🍵"] },
    title: "Được mời dùng trà ở nhà người dân", skill: "Nhận / từ chối lời mời • phép lịch sự",
    intro: "Sau khi giúp bạn tìm đường trong khu chợ, một người phụ nữ tốt bụng mời bạn về nhà uống trà bạc hà.",
    role: "Khách được mời", npc: { name: "Fatima", g: "f", ic: "🧕🏽", role: "Chủ nhà", look: { skin: "#d39a6a", hair: "long", hc: "#2b1d14", shirt: "#0d9488", hat: "scarf" } },
    turns: [
      { npc: "Welcome to our home! Please, sit down. Would you like some mint tea?", vi: "Chào mừng đến nhà chúng tôi! Mời ngồi. Bạn dùng chút trà bạc hà nhé?",
        opts: [
          { t: "Thank you so much for inviting me. I'd love some.", s: 2, fb: "Cảm ơn lời mời + nhận lời lịch sự 'I'd love some'." },
          { t: "Yes, tea.", s: 1, fb: "Đúng nhưng chưa lịch sự với chủ nhà." },
          { t: "Yes, I would like to drinking.", s: 0, fb: "Sai: 'I'd like to drink' / 'I'd love some.'" }
        ] },
      { npc: "Here you are. Be careful, it's very hot.", vi: "Của bạn đây. Cẩn thận, nóng lắm.",
        opts: [
          { t: "Thank you. Mmm, it smells wonderful. Is it difficult to make?", s: 2, fb: "Khen + hỏi chuyện – giữ cuộc trò chuyện tiếp tục." },
          { t: "Thanks. Hot.", s: 1, fb: "Cụt. Thử khen một câu." },
          { t: "It smells wonderfully.", s: 0, fb: "Sau 'smell' (động từ cảm giác) dùng tính từ: 'wonderful'." }
        ] },
      { npc: "Not really, but we pour it from high up to make foam. Would you like to try?", vi: "Không khó lắm, nhưng phải rót từ trên cao để tạo bọt. Bạn thử không?",
        opts: [
          { t: "I'd love to, but I'm worried I'll spill it everywhere!", s: 2, fb: "Nhận lời vui vẻ, tự trêu mình – rất tự nhiên." },
          { t: "OK, I try.", s: 1, fb: "Nên dùng 'I'll try'." },
          { t: "No, I don't want, it's your job.", s: 0, fb: "Thô lỗ với chủ nhà." }
        ] },
      { npc: "Don't worry! Tell me, how are you finding Marrakech?", vi: "Đừng lo! Kể tôi nghe, bạn thấy Marrakech thế nào?",
        opts: [
          { t: "I'm really enjoying it. The markets are so colourful, although they're a bit overwhelming.", s: 2, fb: "Hiểu đúng 'How are you finding…?' = bạn thấy … thế nào. Có 'although' tạo ý tương phản." },
          { t: "It's nice.", s: 1, fb: "Đúng nhưng chung chung." },
          { t: "I find it by taxi.", s: 0, fb: "Hiểu nhầm: 'How are you finding X?' hỏi cảm nhận, không phải cách tìm đường." }
        ] },
      { npc: "Would you like to stay for dinner?", vi: "Bạn ở lại ăn tối nhé?",
        opts: [
          { t: "That's very kind of you, but I've already arranged to meet a friend. Maybe another time?", s: 2, fb: "Từ chối khéo: cảm ơn + lý do + hẹn dịp khác." },
          { t: "No, thanks.", s: 1, fb: "Lịch sự nhưng hơi lạnh. Thêm lý do." },
          { t: "No, I don't like your food.", s: 0, fb: "Rất bất lịch sự!" }
        ] }
    ],
    end: { npc: "Of course! You're always welcome here.", vi: "Dĩ nhiên rồi! Lúc nào bạn cũng được chào đón ở đây." }
  }
]);
