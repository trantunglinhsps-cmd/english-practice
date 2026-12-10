/* Đề thi thử 4 – chỉ dùng trong mục Thi thử. Kiểm tra lại từ vựng, ngữ pháp đã luyện nhưng tình huống mới. */
window.FCE_TESTS.push({
  id: "x4",
  use: "exam",
  label: "Đề thi 4 (Thi thử)",
  title: "Đề thi 4 – Reading & Use of English (Part 1–7)",
  examMinutes: 75,
  parts: [
    {
      n: 1, section: "READING", type: "mc-cloze", points: 1,
      heading: "Part 1: Multiple-choice cloze",
      title: "The Power of a Good Night's Sleep",
      instructions: "For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap.",
      passage: `Most of us know how it feels to wake up after a bad night: we are irritable, we find it hard to concentrate and we [[1]] for coffee as soon as we get out of bed. Yet many people still regard sleep as something they can easily cut back on when life gets busy.

Scientists, however, have become increasingly [[2]] that sleep is essential for both our physical and mental health. While we sleep, the brain sorts through the events of the day and stores important information, which is why students who stay up all night before an exam often [[3]] worse than those who get a full night's rest.

A [[4]] of sleep also affects the body. People who regularly sleep for less than six hours a night are more likely to catch colds, put [[5]] weight and suffer from heart problems. Even a single night of poor sleep can slow down our reactions as much as drinking alcohol does, which makes driving while tired particularly dangerous.

So how can we sleep better? Experts recommend going to bed and getting up at the same time every day, even at weekends. They also suggest avoiding screens for at least an hour before bed, since the light they [[6]] off tricks the brain into thinking it is still daytime. Keeping the bedroom cool, dark and quiet can also make a big [[7]]. Above all, they say, we should stop seeing sleep as a waste of time and start treating it as a [[8]] priority.`,
      questions: [
        { n: 1, opts: ["reach", "catch", "grab", "hold"], ans: 0, ex: "reach for sth = với tay lấy." },
        { n: 2, opts: ["believing", "convinced", "persuasive", "trusting"], ans: 1, ex: "become convinced that… = tin chắc rằng…. Persuasive = có sức thuyết phục (nói về lập luận); believing/trusting không đi với 'that'." },
        { n: 3, opts: ["work", "behave", "perform", "act"], ans: 2, ex: "perform worse = làm bài kém hơn." },
        { n: 4, opts: ["need", "shortage", "loss", "lack"], ans: 3, ex: "a lack of sleep = thiếu ngủ." },
        { n: 5, opts: ["in", "up", "on", "over"], ans: 2, ex: "put on weight = tăng cân." },
        { n: 6, opts: ["give", "put", "send", "take"], ans: 0, ex: "give off light = phát ra ánh sáng." },
        { n: 7, opts: ["result", "change", "effect", "difference"], ans: 3, ex: "make a big difference." },
        { n: 8, opts: ["high", "top", "first", "main"], ans: 1, ex: "a top priority = ưu tiên hàng đầu." }
      ]
    },
    {
      n: 2, section: "UOE", type: "open-cloze", points: 1,
      heading: "Part 2: Open cloze",
      title: "The Woman Who Walked Around the World",
      instructions: "For questions 9–16, read the text below and think of the word which best fits each gap. Use only ONE word in each gap.",
      passage: `In 2010, a Canadian grandmother called Ruth Hale set [[9]] on an extraordinary journey: she decided to walk across her own country, from the Atlantic to the Pacific. She was sixty-two years old and had [[10]] walked more than twenty kilometres in a single day.

Friends tried to persuade her not to go, [[11]] she refused to listen. "If I didn't do it then, I knew I never would," she later explained. She carried everything she needed in a small cart, [[12]] she pulled behind her, and slept in a tent or in the homes of strangers who offered her a bed for the night.

The journey took her [[13]] than eighteen months. Along the way, she met hundreds of people, many of [[14]] had never travelled far from home. She was often amazed by their kindness. "I was offered meals, showers and even money," she says. "Not once did anyone treat me badly."

Since returning home, Ruth has written a book about her experience and gives talks in schools. Her message is simple: it is never too late to do something you have always dreamed [[15]]. "Age is not a reason to stop," she says. "If anything, it is a reason to start before it is too [[16]]."`,
      questions: [
        { n: 9, ans: ["off", "out"], ex: "set off/out on a journey = khởi hành." },
        { n: 10, ans: ["never"], ex: "had never walked = chưa từng đi bộ." },
        { n: 11, ans: ["but"], ex: "Liên từ đối lập." },
        { n: 12, ans: ["which"], ex: "Mệnh đề quan hệ không xác định chỉ vật." },
        { n: 13, ans: ["more"], ex: "more than eighteen months." },
        { n: 14, ans: ["whom"], ex: "many of whom = nhiều người trong số họ." },
        { n: 15, ans: ["of", "about"], ex: "dream of/about sth." },
        { n: 16, ans: ["late"], ex: "before it is too late." }
      ]
    },
    {
      n: 3, section: "UOE", type: "word-formation", points: 1,
      heading: "Part 3: Word formation",
      title: "Learning Through Games",
      instructions: "For questions 17–24, read the text below. Use the word given in capitals to form a word that fits in the gap.",
      passage: `Video games have long had a bad reputation. Parents worry that they are [[17]] and that they keep children away from homework and outdoor play. However, a growing number of teachers believe that games, used [[18]], can be a powerful learning tool.

Supporters point out that many games require players to solve problems, make quick [[19]] and work together as a team. Some schools now use specially designed games to teach subjects such as history and science, and teachers report that pupils who normally show little interest become [[20]] involved.

One reason for this [[21]] is that games give instant feedback. Instead of waiting days for a test result, players can see [[22]] whether they have succeeded and try again if they have failed. This makes mistakes feel less [[23]] and encourages players to keep trying.

Critics, however, warn that not all games are educational, and that too much screen time can still be [[24]] to young people's health. Most experts agree that the key is balance.`,
      questions: [
        { n: 17, stem: "ADDICT", ans: ["addictive"], ex: "games are addictive = gây nghiện." },
        { n: 18, stem: "WISE", ans: ["wisely"], ex: "used wisely = dùng một cách khôn ngoan." },
        { n: 19, stem: "DECIDE", ans: ["decisions"], ex: "make quick decisions." },
        { n: 20, stem: "ACTIVE", ans: ["actively"], ex: "become actively involved = tham gia tích cực." },
        { n: 21, stem: "EFFECTIVE", ans: ["effectiveness"], ex: "this effectiveness = sự hiệu quả." },
        { n: 22, stem: "IMMEDIATE", ans: ["immediately"], ex: "see immediately." },
        { n: 23, stem: "THREAT", ans: ["threatening"], ex: "feel less threatening = bớt đáng sợ." },
        { n: 24, stem: "HARM", ans: ["harmful"], ex: "be harmful to = có hại cho." }
      ]
    },
    {
      n: 4, section: "UOE", type: "transform", points: 2,
      heading: "Part 4: Key word transformation",
      title: "Key word transformation",
      instructions: "For questions 25–30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between two and five words, including the word given.",
      questions: [
        { n: 25, s1: "I only realised I had lost my wallet when I got home.", key: "UNTIL", before: "It was", after: "home that I realised I had lost my wallet.", marks: "not until | i got", ans: ["not until i got", "not until i arrived"], ex: "It was not until… that… = mãi đến… mới…." },
        { n: 26, s1: "You should consider the cost before you decide.", key: "ACCOUNT", before: "You should", after: "before you decide.", marks: "take the cost | into account", ans: ["take the cost into account", "take into account the cost"], ex: "take sth into account = cân nhắc." },
        { n: 27, s1: "Although it rained heavily, the match continued.", key: "SPITE", before: "In", after: "rain, the match continued.", marks: "spite of | the heavy", ans: ["spite of the heavy"], ex: "in spite of + danh từ." },
        { n: 28, s1: "\"Did you finish the report?\" my boss asked me.", key: "WHETHER", before: "My boss asked me", after: "the report.", marks: "whether i | had finished/'d finished", ans: ["whether i had finished", "whether i'd finished"], ex: "Câu hỏi gián tiếp Yes/No – lùi thì quá khứ hoàn thành." },
        { n: 29, s1: "It's possible that she missed the train.", key: "MAY", before: "She", after: "the train.", marks: "may have | missed", ans: ["may have missed"], ex: "may have + V3 = có lẽ đã." },
        { n: 30, s1: "The film was less interesting than I expected.", key: "AS", before: "The film was not", after: "I expected.", marks: "as interesting | as", ans: ["as interesting as"], ex: "not as + adj + as." }
      ]
    },
    {
      n: 5, section: "READING", type: "mc-reading", points: 2,
      heading: "Part 5: Multiple choice",
      title: "The year I gave up my phone",
      instructions: "You are going to read an article by a student who lived without a smartphone for a year. For questions 31–36, choose the answer (A, B, C or D) which you think fits best according to the text.",
      passage: `It started as a bet. My older brother claimed that I couldn't survive a week without my smartphone, and I, with the confidence of an eighteen-year-old who has never been seriously tested, said I could do a year. He laughed. I handed him my phone, bought the cheapest mobile I could find – one that could make calls and send texts and nothing else – and walked out of the shop feeling slightly sick.

The first few weeks were genuinely difficult. I kept reaching into my pocket for a phone that was not there, and I had no idea how much of my day I had spent checking messages until I suddenly had nothing to check. Simple things became complicated. I had to print maps before going anywhere new, ask strangers for directions and arrange to meet friends at a specific time and place – and then actually be there.

What surprised me most was how my friends reacted. A few found it irritating, because I could no longer be added to group chats and often missed last-minute plans. But others seemed almost envious. Several told me they wished they had the courage to do the same. One friend admitted that she checked her phone more than two hundred times a day and hated herself for it.

Gradually, I noticed changes in myself. I slept better, because I was no longer scrolling until two in the morning. I read more books in that year than in the previous five combined. I also became, I think, a better listener. Without a screen to escape into, I paid attention to the people in front of me, and conversations became longer and more interesting.

Not everything was positive. I missed taking photos, and I felt left out when my friends laughed at videos I could not see. When I started university halfway through the year, I found it hard to keep track of timetable changes, which were announced only through an app.

When the year ended, my brother returned my smartphone with a grudging respect. I use it again now, but differently. Notifications are switched off, the phone stays in another room when I am working, and I never take it to bed. I won the bet, but the real prize was discovering that I could control my phone, rather than the other way round.`,
      questions: [
        { n: 31, q: "Why did the writer agree to give up her smartphone?", opts: ["Her parents asked her to.", "She wanted to prove her brother wrong.", "She was spending too much money on it.", "Her phone had broken."], ans: 1, ex: "Cá cược với anh trai." },
        { n: 32, q: "What does the writer say about the first few weeks?", opts: ["She was surprised how easy it was.", "She used her brother's phone in secret.", "She stopped going out.", "She realised how dependent she had been."], ans: 3, ex: "Không biết mình dành bao nhiêu thời gian kiểm tra tin nhắn – nhận ra sự phụ thuộc." },
        { n: 33, q: "How did some of the writer's friends react?", opts: ["They stopped inviting her out.", "They tried to persuade her to give up.", "They admired her decision.", "They thought she was being foolish."], ans: 2, ex: "Một số gần như ghen tị, ước có can đảm như cô." },
        { n: 34, q: "Which change in herself does the writer mention?", opts: ["She became more attentive in conversations.", "She did better in exams.", "She started exercising.", "She made new friends."], ans: 0, ex: "Trở thành người biết lắng nghe hơn." },
        { n: 35, q: "What problem did the writer have at university?", opts: ["Her classmates were unfriendly.", "She could not contact her family.", "She could not find her way around.", "She missed information shared through an app."], ans: 3, ex: "Thay đổi thời khoá biểu chỉ thông báo qua app." },
        { n: 36, q: "What does the writer feel she gained from the experience?", opts: ["the ability to manage her phone use", "money from the bet", "a decision never to use a smartphone again", "her brother's admiration"], ans: 0, ex: "\"I could control my phone, rather than the other way round\"." }
      ]
    },
    {
      n: 6, section: "READING", type: "gapped", points: 2,
      heading: "Part 6: Gapped text",
      title: "Underwater Gardeners",
      subtitle: "Coral reefs around the world are in trouble. Science writer Emma Lord meets a team of divers who are trying to grow them back.",
      instructions: "You are going to read an article about people who restore coral reefs. Six sentences have been removed from the article. Choose from the sentences A–G the one which fits each gap (37–42). There is one extra sentence which you do not need to use.",
      passage: `Ten metres below the surface of the sea, Ana Duarte is gardening. Instead of a spade, she uses a small pair of scissors, and instead of flowers, she is planting tiny pieces of coral onto a metal frame. [[37]] In a year, if all goes well, they will have grown to the size of a football.

Coral reefs cover less than one per cent of the ocean floor, yet they are home to around a quarter of all sea life. [[38]] Rising sea temperatures, pollution and damage from fishing boats have destroyed huge areas of reef, and scientists warn that most could disappear by the end of the century.

Ana's team grows coral in underwater "nurseries", where young pieces are protected until they are strong enough to survive on their own. [[39]] When they are ready, the divers carefully attach them to damaged parts of the reef using a special kind of glue.

The work is slow and physically demanding. Each dive lasts about an hour, and the team often does three dives a day. [[40]] "You come up exhausted, cold and wrinkled like a raisin," Ana laughs. "But it's the best job in the world."

The results so far have been encouraging. [[41]] Fish have returned to areas that were empty just a few years ago, and local fishermen say their catches have improved.

Ana is realistic, however. She knows that replanting coral alone cannot save the world's reefs. [[42]] "What we're doing is buying time," she says. "The real solution is to stop the sea from getting warmer."`,
      sentences: {
        A: "Each piece is no bigger than her thumb.",
        B: "Unless the causes of the damage are dealt with, the problem will continue.",
        C: "Around eighty per cent of the coral they have planted has survived.",
        D: "Some types of coral grow much faster than others.",
        E: "Here, they are cleaned regularly and checked for disease.",
        F: "But they are disappearing at an alarming rate.",
        G: "Between dives, they rest on the boat and record their observations."
      },
      questions: [
        { n: 37, ans: "A", ex: "Mảnh san hô nhỏ – mỗi mảnh không lớn hơn ngón cái; câu sau 'they will have grown'." },
        { n: 38, ans: "F", ex: "Rạn san hô quan trọng nhưng đang biến mất; câu sau nêu nguyên nhân." },
        { n: 39, ans: "E", ex: "Trong 'vườn ươm' ('Here'), san hô được làm sạch và kiểm tra." },
        { n: 40, ans: "G", ex: "Ba lần lặn mỗi ngày – giữa các lần nghỉ trên thuyền." },
        { n: 41, ans: "C", ex: "Kết quả đáng khích lệ – 80% san hô sống sót." },
        { n: 42, ans: "B", ex: "Trồng lại không đủ – phải giải quyết nguyên nhân; câu sau 'buying time'." }
      ]
    },
    {
      n: 7, section: "READING", type: "matching", points: 1,
      heading: "Part 7: Multiple matching",
      title: "My first time abroad alone",
      instructions: "You are going to read an article in which four young people describe their first trip abroad on their own. For questions 43–52, choose from the people (A–D). The people may be chosen more than once.",
      people: [
        { id: "A", name: "Priya – Japan", text: `I'd been dreaming of Japan since I was a child, so when I finished school, I saved for a year and went on my own. I'd planned every single day in detail, which turned out to be a mistake – I was so busy rushing from one place to the next that I hardly had time to enjoy anything. The best moments were the unplanned ones, like getting lost in a tiny street and finding a wonderful little restaurant.` },
        { id: "B", name: "Lucas – Morocco", text: `My parents were very nervous about me travelling alone, and to be honest, so was I. On the first day, I got completely lost in the market and a shopkeeper's son walked me all the way back to my hotel. After that, I relaxed. I learned a few words of Arabic, which made people very friendly. I came home far more confident than when I left, and my parents noticed the difference immediately.` },
        { id: "C", name: "Sofia – Iceland", text: `I chose Iceland because I wanted to see the northern lights. I spent five nights waiting in the cold, and on the last night, just before I gave up, they finally appeared. It was worth every minute. The trip was very expensive, though – much more than I'd expected – and I had to live on bread and cheese for most of it.` },
        { id: "D", name: "Ben – Vietnam", text: `I went to Vietnam with a friend, but we argued on the second day and decided to travel separately. At first, I was annoyed, but being alone turned out to be the best thing that could have happened. I talked to far more people than I would have done otherwise, and I'm still in touch with several of them. My friend and I made up when we got home.` }
      ],
      questions: [
        { n: 43, q: "says too much planning spoiled part of the trip", ans: "A", ex: "Lên kế hoạch quá chi tiết, không kịp tận hưởng." },
        { n: 44, q: "spent more money than they had planned", ans: "C", ex: "Đắt hơn dự kiến nhiều." },
        { n: 45, q: "did not originally intend to travel alone", ans: "D", ex: "Đi với bạn, cãi nhau rồi tách ra." },
        { n: 46, q: "was helped by a local person when they got lost", ans: "B", ex: "Con trai chủ cửa hàng dẫn về khách sạn." },
        { n: 47, q: "had wanted to visit the country for many years", ans: "A", ex: "Mơ về Nhật từ nhỏ." },
        { n: 48, q: "found that learning some of the language helped", ans: "B", ex: "Học vài từ tiếng Ả Rập – người dân thân thiện." },
        { n: 49, q: "has kept in contact with people they met", ans: "D", ex: "Vẫn giữ liên lạc với vài người." },
        { n: 50, q: "nearly missed seeing the thing they had come for", ans: "C", ex: "Đêm cuối, ngay trước khi bỏ cuộc, cực quang mới xuất hiện." },
        { n: 51, q: "says the experience made them more self-assured", ans: "B", ex: "\"far more confident\"." },
        { n: 52, q: "enjoyed unexpected discoveries most", ans: "A", ex: "Những khoảnh khắc không có kế hoạch là đẹp nhất." }
      ]
    }
  ]
});
