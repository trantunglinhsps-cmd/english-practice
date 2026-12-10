/* Đề thi thử 10 – chỉ dùng trong mục Thi thử. Kiểm tra lại từ vựng, ngữ pháp đã luyện nhưng tình huống mới. */
window.FCE_TESTS.push({
  id: "x10",
  use: "exam",
  label: "Đề thi 10 (Thi thử)",
  title: "Đề thi 10 – Reading & Use of English (Part 1–7)",
  examMinutes: 75,
  parts: [
    {
      n: 1, section: "READING", type: "mc-cloze", points: 1,
      heading: "Part 1: Multiple-choice cloze",
      title: "Forest Bathing",
      instructions: "For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap.",
      passage: `In the 1980s, the Japanese government began to encourage a practice called shinrin-yoku, which can be translated as "forest bathing". Despite its name, it has nothing to do with water. Instead, it simply [[1]] spending time in a forest, walking slowly and paying attention to the sights, sounds and smells around you.

The idea was partly a response to rising levels of stress among office workers in Japan's crowded cities. Since then, scientists have carried [[2]] a large number of studies into its effects. Many of them have found that people who spend time among trees have lower blood pressure and lower levels of stress hormones than people who walk in a city for the same [[3]] of time.

Some researchers believe that trees release natural chemicals into the air which may [[4]] our immune system. Others think the benefits come mainly from the peace and quiet, and from being away from screens and other [[5]].

Whatever the explanation, forest bathing has become popular far beyond Japan. In many countries, trained guides now lead groups through woodland, encouraging them to touch the bark of trees, listen to birdsong and [[6]] deep breaths.

You do not need to [[7]] a guide, however. Experts say that even a short walk in a local park can be good for you, as long as you leave your phone behind and allow yourself to switch [[8]].`,
      questions: [
        { n: 1, opts: ["consists", "involves", "contains", "includes"], ans: 1, ex: "involve + V-ing = bao gồm việc. consist cần 'of'; contain/include không đi với V-ing theo nghĩa này." },
        { n: 2, opts: ["off", "through", "on", "out"], ans: 3, ex: "carry out studies = tiến hành nghiên cứu." },
        { n: 3, opts: ["length", "measure", "extent", "size"], ans: 0, ex: "the same length of time = cùng khoảng thời gian." },
        { n: 4, opts: ["raise", "lift", "boost", "grow"], ans: 2, ex: "boost the immune system = tăng cường hệ miễn dịch." },
        { n: 5, opts: ["distractions", "attractions", "disturbances", "interruptions"], ans: 0, ex: "screens and other distractions = những thứ gây xao nhãng." },
        { n: 6, opts: ["have", "take", "do", "make"], ans: 1, ex: "take a deep breath = hít thở sâu." },
        { n: 7, opts: ["rent", "lend", "hire", "let"], ans: 2, ex: "hire a guide = thuê hướng dẫn viên (thuê người). rent dùng cho nhà, xe." },
        { n: 8, opts: ["over", "away", "out", "off"], ans: 3, ex: "switch off = thả lỏng, thôi nghĩ ngợi." }
      ]
    },
    {
      n: 2, section: "UOE", type: "open-cloze", points: 1,
      heading: "Part 2: Open cloze",
      title: "Why We Love Cooking Shows",
      instructions: "For questions 9–16, read the text below and think of the word which best fits each gap. Use only ONE word in each gap.",
      passage: `Cooking shows are among the most popular programmes on television, and millions of people watch them every week. Strangely, however, many viewers rarely cook [[9]] of the dishes they see. So why do we enjoy watching other people cook?

One explanation is that cooking shows are relaxing. Unlike the news, [[10]] is often full of bad stories, a cooking programme usually has a happy ending: a delicious meal. Watching someone chop vegetables or stir a sauce can be surprisingly calming, [[11]] in the evening after a stressful day.

Competition shows add excitement. Viewers love to see whether contestants will finish their dishes [[12]] time runs out, and many become attached [[13]] their favourite contestant. There is also something satisfying about watching people improve week [[14]] week.

For some viewers, cooking shows are a source of inspiration. Even if they don't attempt the most complicated recipes, they [[15]] pick up useful tips, such as how to cook rice perfectly or which herbs go well with fish.

And of course, there is the simple pleasure of looking at beautiful food. As one viewer put it: "It's [[16]] best way to enjoy a chocolate cake without eating a single calorie."`,
      questions: [
        { n: 9, ans: ["any"], ex: "rarely cook any of… (rarely mang nghĩa phủ định → any)." },
        { n: 10, ans: ["which"], ex: "mệnh đề quan hệ không xác định: which." },
        { n: 11, ans: ["especially", "particularly"], ex: "especially in the evening = đặc biệt là." },
        { n: 12, ans: ["before"], ex: "before time runs out = trước khi hết giờ." },
        { n: 13, ans: ["to"], ex: "become attached to = gắn bó với." },
        { n: 14, ans: ["by", "after"], ex: "week by week / week after week." },
        { n: 15, ans: ["often", "may", "can", "might", "usually"], ex: "they often/may pick up useful tips." },
        { n: 16, ans: ["the"], ex: "the best way to… – so sánh nhất." }
      ]
    },
    {
      n: 3, section: "UOE", type: "word-formation", points: 1,
      heading: "Part 3: Word formation",
      title: "Living in a Smart Home",
      instructions: "For questions 17–24, read the text below. Use the word given in capitals to form a word that fits in the gap.",
      passage: `Imagine a house where the heating turns itself on just before you get home, the lights adjust [[17]] as the sun goes down, and the fridge tells you when you are running out of milk. For a [[18]] number of people, this is already a reality.

Smart homes use devices connected to the internet that can be controlled from a phone or by voice. Supporters say they make life more [[19]] and can also save energy. A smart heating system, for example, learns your daily routine and avoids heating empty rooms, which can lead to [[20]] reductions in energy bills.

Smart technology can also help older or disabled people to live more [[21]], by allowing them to open doors, close curtains or call for help without moving.

However, not everyone is convinced. Some critics worry about [[22]], pointing out that devices which are always listening could collect information about our private lives. Others are concerned about what happens when the technology goes wrong. "My smart lock stopped working one evening," says one [[23]] user. "I spent two hours outside my own front door."

Despite these concerns, sales of smart devices continue to grow, and experts predict that within ten years they will be [[24]] used in most homes.`,
      questions: [
        { n: 17, stem: "AUTOMATIC", ans: ["automatically"], ex: "adjust automatically." },
        { n: 18, stem: "GROW", ans: ["growing"], ex: "a growing number of people." },
        { n: 19, stem: "CONVENIENCE", ans: ["convenient"], ex: "make life more convenient." },
        { n: 20, stem: "SIGNIFY", ans: ["significant"], ex: "significant reductions = giảm đáng kể." },
        { n: 21, stem: "DEPEND", ans: ["independently"], ex: "live more independently = sống tự lập hơn." },
        { n: 22, stem: "PRIVATE", ans: ["privacy"], ex: "worry about privacy = lo về quyền riêng tư." },
        { n: 23, stem: "FRUSTRATE", ans: ["frustrated"], ex: "a frustrated user = người dùng bực bội." },
        { n: 24, stem: "WIDE", ans: ["widely"], ex: "widely used = được sử dụng rộng rãi." }
      ]
    },
    {
      n: 4, section: "UOE", type: "transform", points: 2,
      heading: "Part 4: Key word transformation",
      title: "Key word transformation",
      instructions: "For questions 25–30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between two and five words, including the word given.",
      questions: [
        { n: 25, s1: "It was so foggy that the plane couldn't land.", key: "TOO", before: "It was", after: "the plane to land.", marks: "too foggy | for", ans: ["too foggy for"], ex: "too + adj + for sb + to V." },
        { n: 26, s1: "My parents finally agreed to let me go to the concert.", key: "ALLOWED", before: "I was finally", after: "to the concert.", marks: "allowed | to go", ans: ["allowed to go"], ex: "be allowed to do." },
        { n: 27, s1: "I don't really want to go out this evening.", key: "FEEL", before: "I don't really", after: "out this evening.", marks: "feel like | going", ans: ["feel like going"], ex: "feel like + V-ing = muốn làm gì." },
        { n: 28, s1: "Jane's brother is the person who taught me to swim.", key: "BY", before: "I", after: "Jane's brother.", marks: "was taught to swim | by", ans: ["was taught to swim by"], ex: "Bị động: be taught to do sth by sb." },
        { n: 29, s1: "I'm sure Kate will enjoy the film.", key: "BOUND", before: "Kate", after: "the film.", marks: "is bound | to enjoy", ans: ["is bound to enjoy", "'s bound to enjoy"], ex: "be bound to do = chắc chắn sẽ." },
        { n: 30, s1: "I only realised how much I loved the city when I left it.", key: "UNTIL", before: "I didn't realise how much I loved the city", after: "it.", marks: "until | I left", ans: ["until i left", "until i had left"], ex: "not… until = mãi đến khi… mới." }
      ]
    },
    {
      n: 5, section: "READING", type: "mc-reading", points: 2,
      heading: "Part 5: Multiple choice",
      title: "Learning to sign",
      instructions: "You are going to read an article by a father who learned sign language. For questions 31–36, choose the answer (A, B, C or D) which you think fits best according to the text.",
      passage: `When our daughter, Mia, was born, she seemed perfectly healthy. It was only at her six-week check that a nurse noticed she didn't react to loud noises. A few weeks later, a specialist confirmed what we had begun to fear: Mia was profoundly deaf.

I remember sitting in the car park outside the hospital, unable to drive. I felt as if the future I had imagined for her had disappeared. Would she go to a normal school? Would she have friends? Would I ever be able to have a proper conversation with my own child? My wife, Sophie, was calmer than me. "She's exactly the same baby she was this morning," she said. "We just need to learn how to talk to her."

That was how we began learning British Sign Language. We signed up for an evening class at the local college, and later found a deaf tutor who came to our house once a week. I found it much harder than Sophie did. Sign language is not simply English translated into hand movements; it has its own grammar, and facial expressions are as important as the signs themselves. For months, I felt clumsy and embarrassed, and I often relied on Sophie to translate.

The turning point came when Mia was about eighteen months old. I was reading her a picture book, and she pointed at a cat and made the sign for "cat" – the first sign she had ever made to me. I can't describe the feeling. It was as if a door had opened between us.

Since then, signing has become a normal part of our family life. Mia is now seven, and she signs faster than either of us can follow. She goes to a mainstream school where she has a support worker, and she has plenty of friends, both deaf and hearing. Several of her classmates have even learned some basic signs so that they can chat with her in the playground.

Looking back, I'm ashamed of how I reacted in that hospital car park. Mia's deafness has never limited her as much as my fears did. And learning to sign has given me something unexpected: a much greater awareness of how much we communicate without words.`,
      questions: [
        { n: 31, q: "How was Mia's deafness first discovered?", opts: ["Her parents noticed she didn't respond to them.", "A nurse noticed something during a routine check.", "She failed a hearing test at birth.", "A specialist examined her when she was ill."], ans: 1, ex: "Y tá phát hiện khi khám 6 tuần." },
        { n: 32, q: "How did the writer feel in the hospital car park?", opts: ["determined to find a cure", "angry with the doctors", "worried about Mia's future", "relieved to know the truth"], ans: 2, ex: "Lo về tương lai: trường học, bạn bè, trò chuyện." },
        { n: 33, q: "What does the writer say about learning sign language?", opts: ["It is very similar to spoken English.", "He gave up the evening class.", "It was easier than he had expected.", "He found it more difficult than his wife did."], ans: 3, ex: "\"I found it much harder than Sophie did\"." },
        { n: 34, q: "Why was the moment with the picture book so important?", opts: ["Mia communicated with him directly for the first time.", "It was the first book Mia had enjoyed.", "Mia said her first spoken word.", "He realised Mia could hear a little."], ans: 0, ex: "Dấu hiệu đầu tiên Mia làm với anh." },
        { n: 35, q: "What does the writer say about Mia's classmates?", opts: ["They find it hard to understand her.", "Most of them are deaf.", "Some have learned to communicate with her in sign language.", "They help her with her schoolwork."], ans: 2, ex: "Vài bạn học ký hiệu cơ bản để trò chuyện." },
        { n: 36, q: "What does the writer feel now about his first reaction?", opts: ["Sophie should have been more worried.", "His fears were a bigger problem than Mia's deafness.", "He was right to be worried.", "The doctors should have warned them earlier."], ans: 1, ex: "\"Mia's deafness has never limited her as much as my fears did\"." }
      ]
    },
    {
      n: 6, section: "READING", type: "gapped", points: 2,
      heading: "Part 6: Gapped text",
      title: "Pianos in the Station",
      subtitle: "Why are so many travellers stopping to play music on their way to work?",
      instructions: "You are going to read an article about public pianos in railway stations. Six sentences have been removed from the article. Choose from the sentences A–G the one which fits each gap (37–42). There is one extra sentence which you do not need to use.",
      passage: `It is half past eight on a Monday morning, and the station is full of commuters rushing for their trains. In the middle of the main hall, a young man in a business suit has put down his briefcase and is playing a piece by Chopin on an old upright piano. [[37]] A few people stop to listen, and when he finishes, there is a small round of applause.

Public pianos have appeared in stations, airports and shopping centres in cities all over the world. [[38]] Anyone can sit down and play, whatever their age or ability.

The idea began in 2008, when an artist placed fifteen pianos on the streets of an English city for three weeks. [[39]] Since then, thousands of pianos have been installed in more than sixty countries.

Station staff say the pianos have changed the atmosphere. [[40]] "People talk to each other more," says one station manager. "Strangers sit down and play duets together. It's lovely to see."

Of course, not every performance is a success. [[41]] Some commuters complain about having to listen to the same simple tune again and again, especially when it is played badly.

But most people seem to welcome the pianos. Several performers have even become famous after videos of them playing in stations were shared online. [[42]] For many others, it is simply a chance to bring a moment of beauty into an ordinary day.`,
      sentences: {
        A: "Children who have just started lessons are just as welcome as professionals.",
        B: "They are usually donated by members of the public and painted by local artists.",
        C: "He says it is the only time in the day he gets to practise.",
        D: "The project was so popular that other cities soon asked to copy it.",
        E: "Many of them were stolen or damaged within the first few weeks.",
        F: "Busy, impersonal places have become more friendly and relaxed.",
        G: "One young pianist was offered a recording contract after his video was watched by millions."
      },
      questions: [
        { n: 37, ans: "C", ex: "Chàng trai chơi piano – đây là lúc duy nhất anh được luyện tập." },
        { n: 38, ans: "B", ex: "Đàn có ở khắp nơi – thường do người dân tặng, hoạ sĩ địa phương vẽ." },
        { n: 39, ans: "D", ex: "Bắt đầu năm 2008 – thành công đến mức thành phố khác muốn làm theo; câu sau: hàng nghìn đàn ở hơn 60 nước." },
        { n: 40, ans: "F", ex: "Bầu không khí thay đổi – nơi đông đúc trở nên thân thiện; câu sau: mọi người nói chuyện nhiều hơn." },
        { n: 41, ans: "A", ex: "Không phải buổi diễn nào cũng hay – trẻ mới học cũng được chơi; câu sau: phàn nàn nghe giai điệu đơn giản lặp lại." },
        { n: 42, ans: "G", ex: "Có người nổi tiếng nhờ video – một nghệ sĩ trẻ được ký hợp đồng thu âm." }
      ]
    },
    {
      n: 7, section: "READING", type: "matching", points: 1,
      heading: "Part 7: Multiple matching",
      title: "A present I'll never forget",
      instructions: "You are going to read an article in which four people describe a memorable present they received. For questions 43–52, choose from the people (A–D). The people may be chosen more than once.",
      people: [
        { id: "A", name: "Ruth", text: `For my eighteenth birthday, my grandfather gave me his old camera, the one he'd used to photograph our family for fifty years. I was a bit disappointed at first, to be honest – I'd been hoping for a new phone. But when I started using it, I realised how much more carefully I had to think about each picture, because film is expensive. It's made me a much better photographer. I've since had an exhibition of my black-and-white photos at a local café.` },
        { id: "B", name: "Sanjay", text: `When I passed my exams, my parents gave me a trip to visit my aunt in India, where my mother grew up. I'd never been before. Meeting cousins I'd only seen in photos was incredibly emotional, and my aunt showed me the house where Mum lived as a child. It helped me understand my family's history in a way I never had. I came back with a completely different view of where I come from.` },
        { id: "C", name: "Lucy", text: `My best friend gave me a notebook for my birthday in which she had written down a hundred things she loved about me – one on each page. It must have taken her weeks. I keep it beside my bed, and whenever I'm feeling low, I read a few pages. It's not worth any money, but I'd save it before anything else if my house was on fire. It made me realise that the best presents are the ones that show someone really knows you.` },
        { id: "D", name: "Tom", text: `The best present I ever got was a surprise one: my wife secretly booked me a week of flying lessons for our tenth anniversary. I'd always talked about wanting to fly, but I'd never done anything about it. I was terrified on the first day and nearly asked to stop. By the end of the week, though, I'd flown solo for the first time. I'm now working towards my pilot's licence, which I never would have done without that push.` }
      ],
      questions: [
        { n: 43, q: "was not pleased with the present at first", ans: "A", ex: "Hơi thất vọng vì muốn điện thoại mới." },
        { n: 44, q: "learned more about their family background", ans: "B", ex: "Hiểu lịch sử gia đình." },
        { n: 45, q: "received a present that had taken a long time to make", ans: "C", ex: "Chắc mất vài tuần để viết." },
        { n: 46, q: "was encouraged to do something they had always wanted to do", ans: "D", ex: "Luôn muốn bay nhưng chưa làm." },
        { n: 47, q: "has had their work shown to the public", ans: "A", ex: "Triển lãm ảnh ở quán cà phê." },
        { n: 48, q: "says the present has no financial value", ans: "C", ex: "\"It's not worth any money\"." },
        { n: 49, q: "almost gave up because of fear", ans: "D", ex: "Sợ, suýt xin dừng." },
        { n: 50, q: "met relatives for the first time", ans: "B", ex: "Gặp anh chị em họ lần đầu." },
        { n: 51, q: "uses the present to feel better when they are sad", ans: "C", ex: "Đọc vài trang khi buồn." },
        { n: 52, q: "says the present changed the way they do something", ans: "A", ex: "Phải suy nghĩ kỹ từng tấm ảnh – chụp tốt hơn." }
      ]
    }
  ]
});
