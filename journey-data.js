/* Hành trình khám phá thế giới – dữ liệu 12 nước. Mỗi nước một tình huống đóng vai.
   turns: lời nhân vật (npc, vi = dịch) + 3 câu trả lời: s = 2 (tự nhiên, phù hợp nhất), 1 (hiểu được nhưng chưa hay), 0 (sai / không phù hợp – phải chọn lại).
   Câu trả lời đúng viết đầu tiên; trò chơi tự xáo thứ tự.
   set: khung cảnh minh hoạ (type: outdoor | market | counter | indoor | table; lm: biểu tượng địa danh; props: đồ vật), npc.look: ngoại hình nhân vật được vẽ. lon/lat dùng để đặt ghim trên bản đồ (đã xê dịch chút cho các ghim gần nhau không chồng lên nhau). */
window.FCE_JOURNEY = [
  {
    id: "vn", flag: "🇻🇳", country: "Việt Nam", city: "Hà Nội", lon: 107.5, lat: 25,
    set: { type: "outdoor", ground: "#d9f99d", sky: "#fef9c3", lm: "🏯", props: ["🗺️"] },
    title: "Chỉ đường cho du khách", skill: "Chỉ đường • gợi ý món ăn",
    intro: "Bạn đang dạo quanh Hồ Hoàn Kiếm thì một du khách nước ngoài cầm bản đồ, trông có vẻ lạc đường.",
    role: "Người dân địa phương thân thiện", npc: { name: "Emma", g: "f", ic: "🧳", role: "Du khách từ Canada", look: { skin: "#fbe3d0", hair: "long", hc: "#a16207", shirt: "#ef4444", hat: "none" } },
    turns: [
      { npc: "Excuse me, sorry to bother you. Do you speak English?", vi: "Xin lỗi đã làm phiền. Bạn có nói tiếng Anh không?",
        opts: [
          { t: "Yes, a little. How can I help you?", s: 2, fb: "Lịch sự, tự nhiên và mời người ta nói tiếp." },
          { t: "Yes. What?", s: 1, fb: "Đúng nghĩa nhưng nghe cộc lốc. Thêm 'How can I help?' sẽ thân thiện hơn." },
          { t: "No, I'm not bother.", s: 0, fb: "Sai ngữ pháp và lạc ý. 'bother' ở đây là làm phiền – người ta đang hỏi bạn có nói tiếng Anh không." }
        ] },
      { npc: "Great! I'm trying to find the Old Quarter. Is it far from here?", vi: "Tuyệt! Mình đang tìm Phố Cổ. Có xa đây không?",
        opts: [
          { t: "Not at all – it's about a ten-minute walk.", s: 2, fb: "'Not at all' + khoảng cách cụ thể: rõ ràng, tự nhiên." },
          { t: "It is near. Ten minutes.", s: 1, fb: "Hiểu được nhưng hơi rời rạc. Dùng 'It's about a ten-minute walk' sẽ tự nhiên hơn." },
          { t: "Yes, it is far away ten minutes walking.", s: 0, fb: "Sai trật tự từ. Nói 'It's a ten-minute walk' (ten-minute là tính từ ghép, không có -s)." }
        ] },
      { npc: "Could you tell me how to get there?", vi: "Bạn chỉ giúp mình đường đến đó được không?",
        opts: [
          { t: "Sure. Go straight along this street, then turn left at the traffic lights.", s: 2, fb: "Dùng mệnh lệnh + giới từ chỉ đường chuẩn: go straight along, turn left at." },
          { t: "You go straight and left.", s: 1, fb: "Hiểu được nhưng thiếu mốc. Nên thêm 'at the traffic lights / at the corner'." },
          { t: "I will going straight to there.", s: 0, fb: "Sai: 'will going' và 'to there'. Khi chỉ đường dùng câu mệnh lệnh: 'Go straight…'." }
        ] },
      { npc: "Thanks! By the way, what should I eat while I'm here?", vi: "Cảm ơn! Nhân tiện, ở đây mình nên ăn gì?",
        opts: [
          { t: "You really should try phở – it's a noodle soup, and it's delicious for breakfast.", s: 2, fb: "Gợi ý bằng 'You really should try…' kèm giải thích ngắn – rất hay." },
          { t: "Phở. It is good.", s: 1, fb: "Đúng nhưng ngắn quá. Hãy giải thích món đó là gì để du khách hiểu." },
          { t: "You must to eat phở.", s: 0, fb: "Sai: sau 'must' không có 'to'. Gợi ý lịch sự hơn: 'You should try…'." }
        ] },
      { npc: "Sounds amazing. You've been really helpful!", vi: "Nghe tuyệt quá. Bạn giúp mình nhiều lắm!",
        opts: [
          { t: "You're welcome! Enjoy your stay in Hanoi.", s: 2, fb: "Đáp lời cảm ơn + chúc – kết thúc hoàn hảo." },
          { t: "Yes, I am helpful.", s: 1, fb: "Nghe hơi tự khen. Thường đáp 'You're welcome / No problem'." },
          { t: "Not at all, you are welcome to Hanoi helpful.", s: 0, fb: "Câu lộn xộn. Chỉ cần 'You're welcome! Enjoy your stay.'" }
        ] }
    ],
    end: { npc: "Thank you so much. Bye!", vi: "Cảm ơn bạn nhiều. Tạm biệt!" }
  },
  {
    id: "th", flag: "🇹🇭", country: "Thái Lan", city: "Bangkok", lon: 99, lat: 11,
    set: { type: "market", ground: "#7dd3fc", sky: "#fef3c7", lm: "🛕", props: ["🧣", "🥭"] },
    title: "Mặc cả ở chợ nổi", skill: "Hỏi giá • mặc cả lịch sự",
    intro: "Bạn đang ở chợ nổi Damnoen Saduak. Một chiếc thuyền chở đầy khăn lụa và trái cây ghé sát bên bạn.",
    role: "Khách du lịch muốn mua quà", npc: { name: "Malee", g: "f", ic: "👩🏽‍🌾", role: "Người bán hàng trên thuyền", look: { skin: "#c68642", hair: "bun", hc: "#1a1a1a", shirt: "#16a34a", hat: "straw" } },
    turns: [
      { npc: "Hello! Beautiful silk scarves – very good quality. You want to look?", vi: "Xin chào! Khăn lụa đẹp lắm, chất lượng tốt. Bạn xem không?",
        opts: [
          { t: "Yes, please. How much is this blue one?", s: 2, fb: "Đồng ý + hỏi giá đúng mẫu 'How much is…?'." },
          { t: "How much money?", s: 1, fb: "Hiểu được nhưng trống không. Hãy chỉ rõ món: 'How much is this one?'" },
          { t: "How many is it cost?", s: 0, fb: "Sai: tiền dùng 'How much', và không nói 'is it cost'. Đúng: 'How much does it cost?'" }
        ] },
      { npc: "This one is 600 baht. Real silk!", vi: "Cái này 600 baht. Lụa thật đó!",
        opts: [
          { t: "Hmm, that's a bit more than I wanted to spend. Could you do 400?", s: 2, fb: "Mặc cả khéo: nói nhẹ nhàng 'a bit more than…' rồi đề nghị giá." },
          { t: "Too expensive! 400.", s: 1, fb: "Người bán hiểu, nhưng hơi thô. Thêm 'Could you do…?' cho lịch sự." },
          { t: "You are cheating me!", s: 0, fb: "Quá nặng lời, dễ gây mất lòng. Mặc cả nên vui vẻ, lịch sự." }
        ] },
      { npc: "400 is too low for me. 500, OK?", vi: "400 thấp quá. 500 nhé?",
        opts: [
          { t: "How about 450 if I buy two?", s: 2, fb: "'How about…' + điều kiện – cách mặc cả rất tự nhiên." },
          { t: "OK, OK, 500.", s: 1, fb: "Chấp nhận được, nhưng bạn bỏ lỡ cơ hội mặc cả thêm." },
          { t: "If I buy two, you give me cheaper will.", s: 0, fb: "Sai trật tự câu. Dùng 'How about 450 if I buy two?'" }
        ] },
      { npc: "Two scarves, 450 each… OK, deal! Which colours would you like?", vi: "Hai khăn, mỗi cái 450… Được, chốt! Bạn muốn màu gì?",
        opts: [
          { t: "I'll take the blue one and the red one, please.", s: 2, fb: "'I'll take…' là cách chuẩn khi quyết định mua." },
          { t: "Blue and red.", s: 1, fb: "Đủ ý nhưng ngắn. Thêm 'I'll take… please' để lịch sự." },
          { t: "I am taking the colour of blue and red ones.", s: 0, fb: "Rườm rà, không tự nhiên. Chỉ cần 'I'll take the blue one and the red one.'" }
        ] },
      { npc: "Here you are. Do you need a bag?", vi: "Của bạn đây. Bạn cần túi không?",
        opts: [
          { t: "No, thanks – I've got my own bag.", s: 2, fb: "Từ chối lịch sự + lý do. Tốt cho môi trường nữa!" },
          { t: "No.", s: 1, fb: "Đúng nhưng cộc. Luôn thêm 'thanks'." },
          { t: "No, I don't need bag of you.", s: 0, fb: "Sai và nghe thiếu lịch sự. Nói 'No, thanks.'" }
        ] }
    ],
    end: { npc: "Thank you! Have a lovely day at the market!", vi: "Cảm ơn bạn! Chúc một ngày vui ở chợ!" }
  },
  {
    id: "jp", flag: "🇯🇵", country: "Nhật Bản", city: "Tokyo", lon: 139.7, lat: 35.7,
    set: { type: "counter", sign: "TICKETS", lm: "🗻", props: ["🎫"], wall: "#f1f5f9" },
    title: "Mua vé tàu Shinkansen", skill: "Yêu cầu dịch vụ • hỏi thông tin",
    intro: "Bạn ở ga Tokyo, muốn đi tàu cao tốc Shinkansen đến Kyoto. Bạn đến quầy bán vé.",
    role: "Hành khách mua vé", npc: { name: "Mr Sato", g: "m", ic: "👨🏻‍✈️", role: "Nhân viên bán vé", look: { skin: "#f8d5b8", hair: "short", hc: "#1a1a1a", shirt: "#1e3a8a", hat: "cap" } },
    turns: [
      { npc: "Good morning. How may I help you?", vi: "Chào buổi sáng. Tôi có thể giúp gì cho quý khách?",
        opts: [
          { t: "Good morning. I'd like a ticket to Kyoto, please.", s: 2, fb: "'I'd like…, please' – cách yêu cầu lịch sự chuẩn." },
          { t: "Give me one ticket Kyoto.", s: 1, fb: "Hiểu được nhưng thiếu 'to' và hơi ra lệnh. Dùng 'I'd like…'." },
          { t: "I want go Kyoto tickets.", s: 0, fb: "Sai: 'want to go'. Gọn nhất: 'I'd like a ticket to Kyoto, please.'" }
        ] },
      { npc: "Certainly. One way or return?", vi: "Vâng. Vé một chiều hay khứ hồi ạ?",
        opts: [
          { t: "Return, please. I'm coming back on Friday.", s: 2, fb: "Trả lời + thông tin thêm giúp nhân viên làm nhanh hơn." },
          { t: "Two way.", s: 1, fb: "Người ta có thể hiểu, nhưng thuật ngữ đúng là 'return' (Anh) / 'round trip' (Mỹ)." },
          { t: "I return yesterday.", s: 0, fb: "Sai thì và sai nghĩa. Chọn 'Return, please.'" }
        ] },
      { npc: "Would you prefer a reserved seat or a non-reserved seat?", vi: "Quý khách muốn ghế đặt trước hay ghế tự do?",
        opts: [
          { t: "A reserved seat, please – by the window if possible.", s: 2, fb: "Chọn rõ ràng + yêu cầu thêm lịch sự 'if possible'." },
          { t: "Reserved. Window.", s: 1, fb: "Đủ ý nhưng như điện tín. Thêm 'please' và nối câu." },
          { t: "I prefer to sit reserved at the windows.", s: 0, fb: "Không tự nhiên. Nói 'A reserved seat by the window, please.'" }
        ] },
      { npc: "On a clear day, you can see Mount Fuji from seat E, on the right side.", vi: "Hôm trời quang, quý khách có thể thấy núi Phú Sĩ từ ghế E, phía bên phải.",
        opts: [
          { t: "Oh, really? Then seat E would be perfect, thank you.", s: 2, fb: "Phản ứng tự nhiên ('Oh, really?') + quyết định lịch sự." },
          { t: "OK, E.", s: 1, fb: "Đúng nhưng thiếu cảm xúc. Thử 'That would be perfect!'" },
          { t: "I can seeing the Fuji Mountain?", s: 0, fb: "Sai: 'can see', và tên núi là 'Mount Fuji'." }
        ] },
      { npc: "That's 28,000 yen in total. How would you like to pay?", vi: "Tổng cộng 28.000 yên. Quý khách thanh toán bằng gì ạ?",
        opts: [
          { t: "By card, please. Which platform does the train leave from?", s: 2, fb: "Trả lời + hỏi thêm thông tin cần thiết – rất chủ động." },
          { t: "Card.", s: 1, fb: "Đủ ý nhưng cộc lốc. 'By card, please.'" },
          { t: "I pay with card by platform.", s: 0, fb: "Lẫn lộn ý. Tách: 'By card, please. Which platform…?'" }
        ] }
    ],
    end: { npc: "Platform 14. Have a pleasant journey!", vi: "Sân ga số 14. Chúc quý khách thượng lộ bình an!" }
  },
  {
    id: "in", flag: "🇮🇳", country: "Ấn Độ", city: "Delhi", lon: 75, lat: 24,
    set: { type: "table", wall: "#ffedd5", lm: "🕌", props: ["🍛", "🫓"] },
    title: "Gọi món ở nhà hàng", skill: "Gọi món • hỏi về món ăn",
    intro: "Bạn bước vào một nhà hàng nhỏ ở Delhi, mùi gia vị thơm lừng. Bạn chưa ăn cay giỏi lắm.",
    role: "Thực khách lần đầu ăn món Ấn", npc: { name: "Raj", g: "m", ic: "🧑🏽‍🍳", role: "Phục vụ bàn", look: { skin: "#a86b3c", hair: "short", hc: "#1a1a1a", shirt: "#f8fafc", hat: "none", mo: true } },
    turns: [
      { npc: "Welcome! Here's the menu. Are you ready to order, or do you need a few minutes?", vi: "Chào mừng! Thực đơn đây. Bạn gọi món luôn hay cần vài phút?",
        opts: [
          { t: "Could I have a few minutes, please? Everything looks so good.", s: 2, fb: "Xin thêm thời gian lịch sự + một lời khen nhỏ." },
          { t: "Wait.", s: 1, fb: "Nghe như ra lệnh. Dùng 'Could I have a few minutes?'" },
          { t: "I am not ready for ordering me.", s: 0, fb: "Sai ngữ pháp. 'I'm not ready yet' hoặc 'Could I have a few minutes?'" }
        ] },
      { npc: "Of course. Can I recommend anything?", vi: "Dĩ nhiên. Tôi gợi ý món gì nhé?",
        opts: [
          { t: "Yes, please. What's the most popular dish here?", s: 2, fb: "Hỏi gợi ý tự nhiên với 'What's the most popular…?'." },
          { t: "What is good?", s: 1, fb: "Hiểu được nhưng hơi chung chung." },
          { t: "Recommend me the best popularest.", s: 0, fb: "Sai so sánh nhất: 'the most popular'." }
        ] },
      { npc: "Our butter chicken is very popular. It's quite mild, but we can make it spicier.", vi: "Gà bơ của chúng tôi rất được ưa chuộng. Món này khá dịu, nhưng có thể làm cay hơn.",
        opts: [
          { t: "Mild is perfect for me – I'm not very good with spicy food.", s: 2, fb: "Nói rõ sở thích + lý do, dùng 'not very good with' rất tự nhiên." },
          { t: "No spicy.", s: 1, fb: "Phục vụ hiểu, nhưng nói đủ câu: 'Not too spicy, please.'" },
          { t: "I am very spicy, so mild.", s: 0, fb: "'I am spicy' nghĩa là bạn cay! Nói 'I can't eat very spicy food.'" }
        ] },
      { npc: "Would you like rice or naan bread with that?", vi: "Bạn muốn ăn kèm cơm hay bánh naan?",
        opts: [
          { t: "Could I have naan, please? And a glass of water.", s: 2, fb: "Gọi món chuẩn với 'Could I have…' và gọi thêm đồ uống." },
          { t: "Naan and water.", s: 1, fb: "Đủ ý nhưng thiếu 'please'." },
          { t: "I would like eat the naan with drinking water.", s: 0, fb: "Sai: 'would like to eat'. Gọn hơn: 'Naan, please.'" }
        ] },
      { npc: "How was everything?", vi: "Món ăn thế nào ạ?",
        opts: [
          { t: "Absolutely delicious, thank you! Could we have the bill, please?", s: 2, fb: "Khen + xin hoá đơn đúng kiểu ('the bill' – Anh; 'the check' – Mỹ)." },
          { t: "Good. Money please.", s: 1, fb: "Hiểu được nhưng 'Money please' nghe kỳ. Nói 'The bill, please.'" },
          { t: "It was deliciously. Give me pay.", s: 0, fb: "Sai: sau 'was' dùng tính từ 'delicious'. Xin hoá đơn: 'Could I have the bill?'" }
        ] }
    ],
    end: { npc: "I'm so glad you enjoyed it. Please come again!", vi: "Rất vui vì bạn thích. Hẹn gặp lại nhé!" }
  },
  {
    id: "eg", flag: "🇪🇬", country: "Ai Cập", city: "Cairo", lon: 32, lat: 29,
    set: { type: "counter", sign: "TOURS", lm: "🐪", props: ["🗺️"], wall: "#fef3c7" },
    title: "Đặt tour thăm Kim tự tháp", skill: "Hỏi chi tiết • so sánh lựa chọn",
    intro: "Bạn ở một văn phòng du lịch gần Giza, muốn đặt tour tham quan Kim tự tháp vào ngày mai.",
    role: "Du khách đặt tour", npc: { name: "Omar", g: "m", ic: "🧔🏽", role: "Nhân viên văn phòng du lịch", look: { skin: "#b97a4f", hair: "short", hc: "#1a1a1a", shirt: "#0891b2", hat: "none", beard: true } },
    turns: [
      { npc: "Hello, my friend! Are you interested in a tour of the pyramids?", vi: "Chào bạn! Bạn muốn đi tour Kim tự tháp không?",
        opts: [
          { t: "Yes, I am. What kind of tours do you offer?", s: 2, fb: "Xác nhận + hỏi mở để biết các lựa chọn." },
          { t: "Yes. Tour.", s: 1, fb: "Đúng nhưng nên hỏi thêm thông tin." },
          { t: "I am interesting in pyramids.", s: 0, fb: "Nhầm: 'interested' (cảm thấy quan tâm) ≠ 'interesting' (thú vị)." }
        ] },
      { npc: "We have a half-day tour by minibus, or a full-day tour with a camel ride.", vi: "Chúng tôi có tour nửa ngày bằng xe buýt nhỏ, hoặc tour cả ngày có cưỡi lạc đà.",
        opts: [
          { t: "What's the difference in price between the two?", s: 2, fb: "Hỏi so sánh chính xác: 'the difference in price between…'." },
          { t: "Which cheap?", s: 1, fb: "Hiểu ý, nhưng nói 'Which one is cheaper?'" },
          { t: "The camel is more cheap than the bus?", s: 0, fb: "Sai so sánh: 'cheaper', không phải 'more cheap'." }
        ] },
      { npc: "The half-day tour is 30 dollars. The full-day tour is 55, including lunch.", vi: "Tour nửa ngày 30 đô. Tour cả ngày 55 đô, đã gồm bữa trưa.",
        opts: [
          { t: "I think I'll go for the full-day tour – the camel ride sounds fun.", s: 2, fb: "'go for' = chọn; kèm lý do – rất tự nhiên." },
          { t: "Full day.", s: 1, fb: "Đủ ý nhưng ngắn. Thêm lý do sẽ tự nhiên hơn." },
          { t: "I will choose the camel to lunch.", s: 0, fb: "Câu không rõ nghĩa. Nói 'I'll take the full-day tour.'" }
        ] },
      { npc: "Excellent choice. We start at 7 a.m. Is that OK for you?", vi: "Lựa chọn tuyệt vời. Chúng ta bắt đầu lúc 7 giờ sáng. Bạn thấy ổn không?",
        opts: [
          { t: "That's fine. Will you pick me up from my hotel?", s: 2, fb: "Đồng ý + hỏi về dịch vụ đón ('pick sb up')." },
          { t: "OK. Hotel?", s: 1, fb: "Người nghe phải đoán ý. Hỏi rõ: 'Can you pick me up from my hotel?'" },
          { t: "Yes, you will take up me at hotel?", s: 0, fb: "Sai cụm động từ: 'pick me up from my hotel'." }
        ] },
      { npc: "Yes, of course. Is there anything else you'd like to know?", vi: "Vâng, dĩ nhiên. Bạn còn muốn hỏi gì nữa không?",
        opts: [
          { t: "Just one thing – what should I bring with me?", s: 2, fb: "Hỏi lời khuyên hữu ích, dẫn dắt mềm mại bằng 'Just one thing'." },
          { t: "Nothing.", s: 1, fb: "Đúng nhưng hơi cụt. 'No, that's everything, thanks.'" },
          { t: "What I should bringing?", s: 0, fb: "Sai trật tự câu hỏi: 'What should I bring?'" }
        ] }
    ],
    end: { npc: "Bring a hat, sunscreen and plenty of water. See you tomorrow!", vi: "Mang mũ, kem chống nắng và nhiều nước. Hẹn mai gặp!" }
  },
  {
    id: "ke", flag: "🇰🇪", country: "Kenya", city: "Maasai Mara", lon: 36.8, lat: -1.3,
    set: { type: "outdoor", ground: "#e9d8a6", sky: "#fed7aa", lm: "🦒", props: ["🦁"] },
    title: "Đi safari cùng hướng dẫn viên", skill: "Thể hiện cảm xúc • hỏi về quy định",
    intro: "Bạn ngồi trên xe jeep mui trần giữa thảo nguyên Maasai Mara. Phía xa có một đàn sư tử.",
    role: "Khách tham gia safari", npc: { name: "Amani", g: "m", ic: "🧑🏿‍🦱", role: "Hướng dẫn viên safari", look: { skin: "#6b3e26", hair: "short", hc: "#111111", shirt: "#65a30d", hat: "safari" } },
    turns: [
      { npc: "Look over there, near the tree. Can you see the lions?", vi: "Nhìn đằng kia, gần cái cây. Bạn thấy đàn sư tử không?",
        opts: [
          { t: "Wow, yes! I can't believe how close they are!", s: 2, fb: "Thể hiện cảm xúc tự nhiên với 'I can't believe how…'." },
          { t: "Yes, I see lions.", s: 1, fb: "Đúng nhưng thiếu cảm xúc cho một khoảnh khắc đặc biệt!" },
          { t: "Yes, they are very closed.", s: 0, fb: "'closed' = đóng cửa. Gần là 'close' /kləʊs/." }
        ] },
      { npc: "Please stay inside the vehicle and keep your voice down.", vi: "Vui lòng ở trong xe và nói nhỏ thôi.",
        opts: [
          { t: "Of course. Is it all right to take photos?", s: 2, fb: "Tuân thủ + xin phép đúng cách: 'Is it all right to…?'" },
          { t: "OK. Photo?", s: 1, fb: "Hiểu được nhưng nên hỏi đủ câu." },
          { t: "Why? I want to go out for touching.", s: 0, fb: "Không phù hợp và nguy hiểm! Hãy tôn trọng quy định an toàn." }
        ] },
      { npc: "Yes, but please turn off the flash. It can scare the animals.", vi: "Được, nhưng làm ơn tắt đèn flash. Nó có thể làm động vật sợ.",
        opts: [
          { t: "No problem – I didn't realise that. Thanks for telling me.", s: 2, fb: "Đồng ý + cảm ơn vì được nhắc. Rất lịch sự." },
          { t: "OK, no flash.", s: 1, fb: "Được, nhưng thêm lời cảm ơn sẽ thân thiện hơn." },
          { t: "The animals don't scare of me.", s: 0, fb: "Sai cấu trúc ('be scared of') và không nên cãi hướng dẫn viên." }
        ] },
      { npc: "How long have you wanted to come on safari?", vi: "Bạn muốn đi safari từ bao lâu rồi?",
        opts: [
          { t: "Ever since I was a child – I used to watch nature documentaries all the time.", s: 2, fb: "Dùng 'ever since' và 'used to' chuẩn – câu trả lời B2 rất hay." },
          { t: "Long time.", s: 1, fb: "Đúng ý nhưng quá ngắn. Thử 'For a long time / Ever since…'" },
          { t: "I want since I am child.", s: 0, fb: "Sai thì: 'I've wanted to… since I was a child'." }
        ] },
      { npc: "What has been your favourite moment so far?", vi: "Khoảnh khắc bạn thích nhất đến giờ là gì?",
        opts: [
          { t: "Definitely seeing the baby elephants this morning. It was magical.", s: 2, fb: "'Definitely' + chi tiết + cảm nhận – trả lời đầy đủ." },
          { t: "Elephants.", s: 1, fb: "Hiểu được. Hãy kể thêm vì sao bạn thích." },
          { t: "My favourite moment was elephants was babies.", s: 0, fb: "Câu bị lặp động từ. 'Seeing the baby elephants.'" }
        ] }
    ],
    end: { npc: "I'm happy to hear that. Let's head back before sunset.", vi: "Rất vui khi nghe vậy. Mình quay về trước khi mặt trời lặn nhé." }
  },
  {
    id: "it", flag: "🇮🇹", country: "Ý", city: "Rome", lon: 14, lat: 38,
    set: { type: "counter", sign: "BIGLIETTI", lm: "🏛️", props: ["🎟️"], wall: "#fef9c3" },
    title: "Mua vé vào Đấu trường La Mã", skill: "Hỏi giá vé • ưu đãi • thời gian",
    intro: "Bạn xếp hàng trước Đấu trường Colosseum dưới nắng. Đến lượt bạn ở quầy vé.",
    role: "Sinh viên đi du lịch", npc: { name: "Giulia", g: "f", ic: "👩🏻", role: "Nhân viên quầy vé", look: { skin: "#f1c9a5", hair: "long", hc: "#3b2417", shirt: "#0f766e", hat: "none" } },
    turns: [
      { npc: "Buongiorno! How many tickets would you like?", vi: "Chào buổi sáng! Bạn muốn mua mấy vé?",
        opts: [
          { t: "Just one, please. Is there a discount for students?", s: 2, fb: "Trả lời + hỏi ưu đãi ('discount for students')." },
          { t: "One. Student cheap?", s: 1, fb: "Hiểu được nhưng nên hỏi đủ câu." },
          { t: "I am one student, I want discount ticket of student.", s: 0, fb: "Rườm rà, sai. Nói 'Is there a student discount?'" }
        ] },
      { npc: "Yes, if you're under 25. Do you have your student card?", vi: "Có, nếu bạn dưới 25 tuổi. Bạn có thẻ sinh viên không?",
        opts: [
          { t: "Yes, here you are.", s: 2, fb: "'Here you are' – câu chuẩn khi đưa vật gì cho ai." },
          { t: "Yes, take.", s: 1, fb: "Nghe cộc. Dùng 'Here you are / Here it is.'" },
          { t: "Yes, I have it in home.", s: 0, fb: "Nếu để ở nhà thì không dùng được! Và đúng là 'at home'." }
        ] },
      { npc: "Would you like to add the underground tour? It's an extra 9 euros.", vi: "Bạn có muốn thêm tour khu hầm ngầm không? Thêm 9 euro.",
        opts: [
          { t: "What can you see on that tour exactly?", s: 2, fb: "Hỏi rõ trước khi quyết định – rất thông minh." },
          { t: "Maybe. Good?", s: 1, fb: "Hiểu được nhưng mơ hồ." },
          { t: "What are you seeing on underground?", s: 0, fb: "Sai thì; hỏi chung dùng 'What can you see…?'" }
        ] },
      { npc: "You can visit the tunnels where the gladiators waited before their fights.", vi: "Bạn có thể vào các đường hầm nơi đấu sĩ chờ trước khi giao đấu.",
        opts: [
          { t: "That sounds fascinating. I'll take it.", s: 2, fb: "'That sounds…' + quyết định 'I'll take it'." },
          { t: "OK, yes.", s: 1, fb: "Được, nhưng thử thể hiện hứng thú: 'That sounds great!'" },
          { t: "It sounds fascinated.", s: 0, fb: "Nhầm đuôi: vật/việc dùng '-ing' (fascinating)." }
        ] },
      { npc: "Here's your ticket. The underground tour starts at 2 p.m. at gate B.", vi: "Vé của bạn đây. Tour hầm ngầm bắt đầu lúc 2 giờ chiều ở cổng B.",
        opts: [
          { t: "Sorry, could you repeat the time? I didn't quite catch it.", s: 2, fb: "Xin nhắc lại lịch sự – 'I didn't quite catch it' rất tự nhiên." },
          { t: "What?", s: 1, fb: "Có thể nghe thô. Dùng 'Sorry?' hoặc 'Could you repeat that?'" },
          { t: "Repeat again the time.", s: 0, fb: "Ra lệnh và thừa 'again'. 'Could you repeat the time?'" }
        ] }
    ],
    end: { npc: "Two p.m., gate B. Enjoy the Colosseum!", vi: "2 giờ chiều, cổng B. Chúc bạn tham quan vui vẻ!" }
  },
  {
    id: "uk", flag: "🇬🇧", country: "Anh", city: "London", lon: -2, lat: 53,
    set: { type: "counter", sign: "RECEPTION", lm: "🎡", props: ["🛎️", "🔑"], wall: "#e0e7ff" },
    title: "Phàn nàn ở khách sạn", skill: "Phàn nàn lịch sự • đề nghị giải pháp",
    intro: "Bạn vừa nhận phòng khách sạn ở London nhưng máy sưởi không hoạt động và phòng rất lạnh. Bạn xuống quầy lễ tân.",
    role: "Khách nghỉ ở phòng 305", npc: { name: "Oliver", g: "m", ic: "🤵🏼", role: "Lễ tân khách sạn", look: { skin: "#fbe3d0", hair: "short", hc: "#d4a017", shirt: "#111827", hat: "none" } },
    turns: [
      { npc: "Good evening. Is everything all right with your room?", vi: "Chào buổi tối. Phòng của quý khách ổn chứ ạ?",
        opts: [
          { t: "I'm afraid not. The heating in room 305 doesn't seem to be working.", s: 2, fb: "'I'm afraid not' + 'doesn't seem to' – phàn nàn khéo léo kiểu Anh." },
          { t: "No. Heating is broken.", s: 1, fb: "Rõ ý nhưng hơi gắt. 'I'm afraid…' mềm mại hơn." },
          { t: "Your hotel is terrible and cold!", s: 0, fb: "Quá gay gắt. Phàn nàn hiệu quả cần lịch sự và cụ thể." }
        ] },
      { npc: "I'm so sorry about that. Have you tried the switch next to the window?", vi: "Thành thật xin lỗi. Quý khách đã thử công tắc cạnh cửa sổ chưa?",
        opts: [
          { t: "Yes, I've tried that, but nothing happens.", s: 2, fb: "Hiện tại hoàn thành 'I've tried' dùng chuẩn." },
          { t: "Yes, I try.", s: 1, fb: "Nên dùng 'I've tried' (đã thử rồi)." },
          { t: "Of course, do you think I'm stupid?", s: 0, fb: "Mỉa mai, thiếu lịch sự – không giúp giải quyết vấn đề." }
        ] },
      { npc: "I'll send someone up to look at it straight away.", vi: "Tôi sẽ cử người lên kiểm tra ngay.",
        opts: [
          { t: "Thank you. Roughly how long will that take?", s: 2, fb: "Cảm ơn + hỏi thời gian ('roughly' = khoảng)." },
          { t: "When?", s: 1, fb: "Hơi cộc. 'How long will that take?'" },
          { t: "How long time it takes?", s: 0, fb: "Sai: 'How long will it take?' (không dùng 'long time')." }
        ] },
      { npc: "About twenty minutes. Or, if you prefer, we could move you to another room.", vi: "Khoảng 20 phút. Hoặc nếu quý khách muốn, chúng tôi có thể chuyển phòng khác.",
        opts: [
          { t: "Actually, I'd rather change rooms, if that's not too much trouble.", s: 2, fb: "'I'd rather…' + 'if that's not too much trouble' – cực kỳ lịch sự." },
          { t: "Change room.", s: 1, fb: "Đủ ý nhưng giống ra lệnh." },
          { t: "I prefer change than waiting.", s: 0, fb: "Sai cấu trúc: 'I'd prefer to change' / 'I'd rather change'." }
        ] },
      { npc: "Not at all. Here's the key for room 412. Again, I apologise for the inconvenience.", vi: "Không có gì ạ. Đây là chìa khoá phòng 412. Một lần nữa xin lỗi vì sự bất tiện.",
        opts: [
          { t: "That's OK – thank you for sorting it out so quickly.", s: 2, fb: "Chấp nhận lời xin lỗi + cảm ơn ('sort sth out' = giải quyết)." },
          { t: "Fine.", s: 1, fb: "Nghe hơi lạnh lùng. Thêm lời cảm ơn." },
          { t: "You should apologise more.", s: 0, fb: "Không phù hợp – lễ tân đã giải quyết rồi." }
        ] }
    ],
    end: { npc: "You're very welcome. Have a good night's sleep!", vi: "Không có gì ạ. Chúc quý khách ngủ ngon!" }
  },
  {
    id: "us", flag: "🇺🇸", country: "Mỹ", city: "New York", lon: -74, lat: 40.7,
    set: { type: "table", wall: "#ede9fe", lm: "🗽", props: ["📄", "☕"] },
    title: "Phỏng vấn việc làm mùa hè", skill: "Giới thiệu bản thân • nói về điểm mạnh",
    intro: "Bạn được mời phỏng vấn cho công việc hè ở một trại hè gần New York. Người phỏng vấn mỉm cười và bắt tay bạn.",
    role: "Ứng viên trợ giảng trại hè", npc: { name: "Ms Rivera", g: "f", ic: "👩🏽‍💼", role: "Quản lý trại hè", look: { skin: "#d39a6a", hair: "long", hc: "#1a1a1a", shirt: "#4338ca", hat: "none", glasses: true } },
    turns: [
      { npc: "Thanks for coming in today. Could you tell me a little about yourself?", vi: "Cảm ơn bạn đã đến. Bạn giới thiệu đôi chút về mình nhé?",
        opts: [
          { t: "Of course. I'm a university student, and I've worked with children as a volunteer for two years.", s: 2, fb: "Giới thiệu ngắn gọn, liên quan đến công việc, dùng hiện tại hoàn thành." },
          { t: "I am student. I like children.", s: 1, fb: "Thiếu 'a' và quá sơ sài cho buổi phỏng vấn." },
          { t: "My name is written on my CV.", s: 0, fb: "Thiếu thiện chí. Hãy chủ động giới thiệu." }
        ] },
      { npc: "Why are you interested in working at our camp?", vi: "Vì sao bạn quan tâm đến công việc ở trại hè của chúng tôi?",
        opts: [
          { t: "I love outdoor activities, and I'd like to improve my English while helping kids have fun.", s: 2, fb: "Nêu 2 lý do rõ ràng, liên quan cả bản thân lẫn công việc." },
          { t: "Because I need money.", s: 1, fb: "Thật thà, nhưng nên nêu lý do liên quan đến công việc." },
          { t: "I am interesting with camp.", s: 0, fb: "Sai: 'interested in'." }
        ] },
      { npc: "What would you say is your greatest strength?", vi: "Theo bạn, điểm mạnh lớn nhất của bạn là gì?",
        opts: [
          { t: "I'd say I'm very patient. For example, I help my younger cousins with their homework every week.", s: 2, fb: "Nêu điểm mạnh + ví dụ cụ thể – công thức phỏng vấn chuẩn." },
          { t: "I am good.", s: 1, fb: "Quá chung chung. Nêu một phẩm chất cụ thể." },
          { t: "I have no weakness and strength.", s: 0, fb: "Không trả lời câu hỏi và nghe thiếu nghiêm túc." }
        ] },
      { npc: "How would you deal with a child who refused to join in an activity?", vi: "Bạn sẽ xử lý thế nào nếu một đứa trẻ không chịu tham gia hoạt động?",
        opts: [
          { t: "I'd talk to them quietly to find out why, and maybe give them a small role to start with.", s: 2, fb: "Câu điều kiện 'I'd…' + giải pháp tinh tế." },
          { t: "I make them do it.", s: 1, fb: "Nên dùng 'I would…' cho tình huống giả định, và cách xử lý hơi cứng." },
          { t: "I will shout until they join.", s: 0, fb: "Cách xử lý không phù hợp với trẻ em." }
        ] },
      { npc: "Great. Do you have any questions for me?", vi: "Tốt lắm. Bạn có câu hỏi gì cho tôi không?",
        opts: [
          { t: "Yes – what does a typical day at the camp look like?", s: 2, fb: "Hỏi lại người phỏng vấn cho thấy bạn thực sự quan tâm." },
          { t: "No.", s: 1, fb: "Bỏ lỡ cơ hội thể hiện sự quan tâm." },
          { t: "How much holiday I get?", s: 0, fb: "Sai trật tự câu hỏi, và hỏi ngày nghỉ ngay lúc này chưa khéo." }
        ] }
    ],
    end: { npc: "Every day is different! We'll be in touch by Friday. It was nice meeting you.", vi: "Mỗi ngày một khác! Chúng tôi sẽ liên lạc trước thứ Sáu. Rất vui được gặp bạn." }
  },
  {
    id: "mx", flag: "🇲🇽", country: "Mexico", city: "Mexico City", lon: -99.1, lat: 19.4,
    set: { type: "table", wall: "#fecaca", lm: "🌵", props: ["🌮", "🫓"] },
    title: "Lớp học nấu ăn", skill: "Hỏi hướng dẫn • xin nhắc lại • khen ngợi",
    intro: "Bạn tham gia lớp học làm bánh taco ở Mexico City. Đầu bếp đang hướng dẫn cả lớp.",
    role: "Học viên lớp nấu ăn", npc: { name: "Chef Diego", g: "m", ic: "👨🏽‍🍳", role: "Đầu bếp hướng dẫn", look: { skin: "#c68642", hair: "short", hc: "#1a1a1a", shirt: "#f8fafc", hat: "chef", mo: true } },
    turns: [
      { npc: "First, mix the corn flour with warm water. Not too much water!", vi: "Đầu tiên, trộn bột ngô với nước ấm. Đừng cho nhiều nước quá!",
        opts: [
          { t: "Sorry, how much water should I add exactly?", s: 2, fb: "Hỏi rõ số lượng – 'how much… should I add?'" },
          { t: "Water how much?", s: 1, fb: "Hiểu được nhưng sai trật tự." },
          { t: "How many water I put?", s: 0, fb: "Nước không đếm được → 'how much'." }
        ] },
      { npc: "About one cup. Then knead the dough until it feels soft.", vi: "Khoảng một cốc. Sau đó nhào bột đến khi mềm.",
        opts: [
          { t: "Like this? I'm not sure if I'm doing it right.", s: 2, fb: "Hỏi xác nhận tự nhiên 'Like this?' + bày tỏ không chắc." },
          { t: "Is right?", s: 1, fb: "Thiếu chủ ngữ: 'Is this right?'" },
          { t: "I am kneading it softly until the dough feels me.", s: 0, fb: "Câu vô nghĩa. 'Am I doing it right?'" }
        ] },
      { npc: "Perfect! Now, have you ever made tortillas before?", vi: "Hoàn hảo! Giờ, bạn đã từng làm bánh tortilla chưa?",
        opts: [
          { t: "No, never. This is my first time, so I'm a bit nervous!", s: 2, fb: "'This is my first time' + cảm xúc – rất tự nhiên." },
          { t: "No, I didn't.", s: 1, fb: "Câu hỏi hiện tại hoàn thành → đáp 'No, I haven't.'" },
          { t: "Yes, never before.", s: 0, fb: "Mâu thuẫn: 'Yes' + 'never'." }
        ] },
      { npc: "Don't worry! Press the dough flat and cook it for about thirty seconds on each side.", vi: "Đừng lo! Ấn dẹt bột rồi nướng mỗi mặt khoảng 30 giây.",
        opts: [
          { t: "Got it. And should the pan be really hot?", s: 2, fb: "'Got it' = hiểu rồi; hỏi tiếp chi tiết quan trọng." },
          { t: "OK. Hot?", s: 1, fb: "Cụt quá. Hỏi đủ câu." },
          { t: "The pan must hotting?", s: 0, fb: "Sai: 'Should the pan be hot?'" }
        ] },
      { npc: "Yes, very hot. Now taste your taco – what do you think?", vi: "Đúng, thật nóng. Giờ nếm thử taco của bạn – bạn thấy sao?",
        opts: [
          { t: "Mmm, it's amazing! I can't wait to make these for my family.", s: 2, fb: "Khen + 'can't wait to' – thể hiện hào hứng." },
          { t: "Good.", s: 1, fb: "Đúng nhưng thiếu cảm xúc." },
          { t: "It is very tasted.", s: 0, fb: "Sai: 'tasty' hoặc 'It tastes great'." }
        ] }
    ],
    end: { npc: "¡Muy bien! You're a natural chef!", vi: "Tuyệt lắm! Bạn có năng khiếu làm đầu bếp đấy!" }
  },
  {
    id: "br", flag: "🇧🇷", country: "Brazil", city: "Rio de Janeiro", lon: -43.2, lat: -22.9,
    set: { type: "outdoor", sea: true, ground: "#fde7b0", sky: "#bae6fd", lm: "🎭", props: ["🏖️"] },
    title: "Lên kế hoạch đi lễ hội Carnival", skill: "Đề xuất • đồng ý / không đồng ý",
    intro: "Bạn và người bạn mới quen ở hostel đang bàn kế hoạch cho ngày lễ hội Carnival ở Rio.",
    role: "Bạn đồng hành của Lucas", npc: { name: "Lucas", g: "m", ic: "🧑🏽", role: "Bạn cùng hostel", look: { skin: "#b97a4f", hair: "curly", hc: "#1a1a1a", shirt: "#facc15", hat: "none" } },
    turns: [
      { npc: "So, what do you want to do tomorrow? The parade starts at 9 p.m.", vi: "Vậy mai bạn muốn làm gì? Cuộc diễu hành bắt đầu lúc 9 giờ tối.",
        opts: [
          { t: "Why don't we go to the beach in the afternoon and then head to the parade?", s: 2, fb: "Đề xuất bằng 'Why don't we…?' – rất tự nhiên." },
          { t: "Beach, then parade.", s: 1, fb: "Đủ ý nhưng như liệt kê. Dùng 'How about… / Why don't we…'" },
          { t: "We going beach and parade tomorrow will.", s: 0, fb: "Sai trật tự. 'Let's go to the beach and then the parade.'" }
        ] },
      { npc: "Good idea! Should we buy costumes? Everyone wears them.", vi: "Ý hay! Mình có nên mua trang phục không? Ai cũng mặc mà.",
        opts: [
          { t: "Definitely! But let's not spend too much money.", s: 2, fb: "Đồng ý + điều kiện, dùng 'let's not…' chuẩn." },
          { t: "Yes buy.", s: 1, fb: "Hiểu được nhưng cụt." },
          { t: "I agree with you about don't spend money.", s: 0, fb: "Sai: 'agree that we shouldn't spend too much'." }
        ] },
      { npc: "I think we should take a taxi there. The metro will be really crowded.", vi: "Mình nghĩ nên đi taxi. Tàu điện ngầm sẽ rất đông.",
        opts: [
          { t: "I see what you mean, but the roads will be closed. The metro might be quicker.", s: 2, fb: "Phản đối khéo: công nhận ý bạn rồi đưa lý do." },
          { t: "No, metro.", s: 1, fb: "Phản đối hơi gắt và không có lý do." },
          { t: "You are wrong, taxi is stupid.", s: 0, fb: "Thô lỗ. Hãy phản đối lịch sự: 'I see what you mean, but…'" }
        ] },
      { npc: "Hmm, you're right. What time shall we meet?", vi: "Ừm, bạn nói đúng. Mấy giờ mình gặp nhau?",
        opts: [
          { t: "How about 3 o'clock in the hostel lobby?", s: 2, fb: "Đề xuất giờ + địa điểm với 'How about…?'" },
          { t: "Three.", s: 1, fb: "Thiếu địa điểm, nên nói đủ câu." },
          { t: "We meet at 3 o'clock at lobby of hostel yesterday.", s: 0, fb: "Sai thì ('yesterday') và thiếu mạo từ." }
        ] },
      { npc: "Perfect. Oh, I almost forgot – should we invite Sofia too?", vi: "Hoàn hảo. À suýt quên – mình có nên rủ Sofia không?",
        opts: [
          { t: "Sure, the more the merrier!", s: 2, fb: "'The more the merrier' = càng đông càng vui – thành ngữ rất hợp." },
          { t: "OK.", s: 1, fb: "Đúng nhưng thiếu hào hứng." },
          { t: "Yes, more people more happy.", s: 0, fb: "Gần đúng ý nhưng sai cấu trúc. Thành ngữ: 'the more the merrier'." }
        ] }
    ],
    end: { npc: "Great! It's going to be an unforgettable night!", vi: "Tuyệt! Sẽ là một đêm khó quên!" }
  },
  {
    id: "au", flag: "🇦🇺", country: "Úc", city: "Sydney", lon: 151.2, lat: -33.9,
    set: { type: "counter", sign: "PHARMACY", lm: "🏄", props: ["💊", "🧴"], wall: "#ecfeff" },
    title: "Ở hiệu thuốc sau ngày đi biển", skill: "Mô tả vấn đề sức khoẻ • xin lời khuyên",
    intro: "Sau cả ngày lướt sóng ở bãi Bondi, vai bạn đỏ rát vì cháy nắng. Bạn ghé hiệu thuốc gần đó.",
    role: "Khách bị cháy nắng", npc: { name: "Chloe", g: "f", ic: "👩🏼‍⚕️", role: "Dược sĩ", look: { skin: "#fbe3d0", hair: "long", hc: "#eab308", shirt: "#f8fafc", hat: "none" } },
    turns: [
      { npc: "G'day! What can I do for you?", vi: "Chào bạn! Tôi giúp gì được cho bạn?",
        opts: [
          { t: "Hi. I think I've got sunburn on my shoulders, and it really hurts.", s: 2, fb: "Mô tả vấn đề rõ ràng: 'I've got sunburn… it really hurts'." },
          { t: "My shoulder is red.", s: 1, fb: "Đúng nhưng chưa nói rõ vấn đề. 'I've got sunburn.'" },
          { t: "I am burning by the sun yesterday.", s: 0, fb: "Sai thì và cấu trúc. 'I got sunburnt yesterday.'" }
        ] },
      { npc: "Oh dear, that looks painful. How long were you in the sun?", vi: "Ôi, trông đau thật. Bạn ở ngoài nắng bao lâu?",
        opts: [
          { t: "About five hours. I forgot to put on more sunscreen.", s: 2, fb: "Trả lời cụ thể + giải thích. 'put on sunscreen' chuẩn." },
          { t: "Five hours.", s: 1, fb: "Đủ ý. Có thể thêm lý do." },
          { t: "Since five hours.", s: 0, fb: "Không dùng 'since' với khoảng thời gian. 'For about five hours.'" }
        ] },
      { npc: "This gel should help. Apply it three times a day. Do you have any allergies?", vi: "Gel này sẽ giúp ích. Bôi ngày 3 lần. Bạn có dị ứng gì không?",
        opts: [
          { t: "Not that I know of. Can I use it on my face too?", s: 2, fb: "'Not that I know of' = theo tôi biết thì không – rất tự nhiên." },
          { t: "No allergy.", s: 1, fb: "Hiểu được; đủ câu: 'No, I don't have any allergies.'" },
          { t: "I am allergy.", s: 0, fb: "Sai: 'I'm allergic to…' hoặc 'I have an allergy'." }
        ] },
      { npc: "Yes, but keep it away from your eyes. And drink plenty of water.", vi: "Được, nhưng tránh xa mắt. Và uống nhiều nước nhé.",
        opts: [
          { t: "Thanks for the advice. Is it safe to go swimming tomorrow?", s: 2, fb: "Cảm ơn + hỏi tiếp câu hỏi hợp lý." },
          { t: "OK. Swim tomorrow?", s: 1, fb: "Cụt. 'Can I go swimming tomorrow?'" },
          { t: "Thanks for the advices.", s: 0, fb: "'advice' không đếm được – không có 's'." }
        ] },
      { npc: "I'd stay out of the sun for a day or two. If you do go, wear a T-shirt.", vi: "Tôi nghĩ bạn nên tránh nắng một hai ngày. Nếu có đi thì mặc áo phông.",
        opts: [
          { t: "That makes sense. How much do I owe you for the gel?", s: 2, fb: "Đồng ý + hỏi trả tiền lịch sự 'How much do I owe you?'" },
          { t: "OK. Money?", s: 1, fb: "Hỏi đủ câu: 'How much is it?'" },
          { t: "I will wearing T-shirt. How much it is?", s: 0, fb: "Sai: 'will wear', 'How much is it?'" }
        ] }
    ],
    end: { npc: "That's twelve dollars. Take care and slip, slop, slap next time!", vi: "12 đô. Giữ gìn nhé, lần sau nhớ mặc áo, bôi kem, đội mũ!" }
  }
];
