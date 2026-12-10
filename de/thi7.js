/* Đề thi thử 7 – chỉ dùng trong mục Thi thử. Kiểm tra lại từ vựng, ngữ pháp đã luyện nhưng tình huống mới. */
window.FCE_TESTS.push({
  id: "x7",
  use: "exam",
  label: "Đề thi 7 (Thi thử)",
  title: "Đề thi 7 – Reading & Use of English (Part 1–7)",
  examMinutes: 75,
  parts: [
    {
      n: 1, section: "READING", type: "mc-cloze", points: 1,
      heading: "Part 1: Multiple-choice cloze",
      title: "Bringing the Outdoors In",
      instructions: "For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap.",
      passage: `Walk into any young person's flat these days and you are likely to find it full of plants. Sales of houseplants have [[1]] in recent years, especially among people in their twenties and thirties who live in cities and have no garden of their own.

There are several reasons for this trend. Many young people rent small flats where pets are not [[2]], so plants give them something living to look after. Plants are also relatively cheap, and they can [[3]] a dull room to life.

Some people claim that houseplants clean the air in our homes. Although early research seemed to [[4]] this idea, more recent studies suggest that you would need hundreds of plants in a single room to make any real difference. Nevertheless, there is good [[5]] that being surrounded by greenery can improve our mood and help us to concentrate.

Looking after plants can also be relaxing. Many owners say that watering their plants and checking for new leaves is a pleasant [[6]] at the end of a busy day. Social media has played a [[7]] too, with millions of people sharing photos of their collections online.

Of course, not every plant survives. Experts say the most common mistake is giving them too much water – they [[8]] that more plants die from kindness than from neglect.`,
      questions: [
        { n: 1, opts: ["soared", "flown", "lifted", "raised"], ans: 0, ex: "Sales have soared = doanh số tăng vọt. raise/lift là ngoại động từ." },
        { n: 2, opts: ["let", "agreed", "allowed", "admitted"], ans: 2, ex: "pets are not allowed = không được nuôi thú cưng. let không dùng ở bị động." },
        { n: 3, opts: ["take", "bring", "put", "get"], ans: 1, ex: "bring sth to life = làm cho sống động." },
        { n: 4, opts: ["admit", "approve", "agree", "support"], ans: 3, ex: "support an idea = củng cố ý tưởng. agree cần with, approve cần of." },
        { n: 5, opts: ["reason", "point", "sign", "evidence"], ans: 3, ex: "there is good evidence that… = có bằng chứng rõ ràng rằng…" },
        { n: 6, opts: ["routine", "custom", "fashion", "manner"], ans: 0, ex: "a pleasant routine = một thói quen hằng ngày dễ chịu." },
        { n: 7, opts: ["share", "section", "part", "piece"], ans: 2, ex: "play a part = đóng góp một phần." },
        { n: 8, opts: ["play", "joke", "laugh", "smile"], ans: 1, ex: "joke that… = nói đùa rằng. laugh/smile không đi với mệnh đề that." },
      ]
    },
    {
      n: 2, section: "UOE", type: "open-cloze", points: 1,
      heading: "Part 2: Open cloze",
      title: "The Story of the Sandwich",
      instructions: "For questions 9–16, read the text below and think of the word which best fits each gap. Use only ONE word in each gap.",
      passage: `The sandwich is said to have been named [[9]] John Montagu, the fourth Earl of Sandwich, who lived in eighteenth-century England. According to the popular story, the Earl was so fond of playing cards that he refused to leave the table [[10]] to eat. Instead, he asked his servants to bring him slices of meat between two pieces of bread, so that he could eat with one hand [[11]] continuing to play with the other.

Whether this story is true or [[12]], people had of course been eating bread with other food long before the Earl was born. What he did was make the idea fashionable. Soon, other people were asking for "the same as Sandwich", and the name stuck.

Today, the sandwich is one of the [[13]] popular foods in the world. In Britain alone, people eat [[14]] than eleven billion sandwiches a year. It is cheap, quick and can be eaten almost anywhere, which makes it perfect for busy modern lives.

Every country has its own version. Vietnam has the banh mi, Mexico [[15]] the torta, and Italy has the panino. And in recent years, chefs have begun to experiment with ever more unusual fillings – although many people would argue that, [[16]] all, you can't beat a simple cheese sandwich.`,
      questions: [
        { n: 9, ans: ["after"], ex: "be named after sb = được đặt theo tên ai." },
        { n: 10, ans: ["even"], ex: "refused to leave the table even to eat = thậm chí để ăn." },
        { n: 11, ans: ["while", "whilst"], ex: "while continuing… = trong khi vẫn tiếp tục." },
        { n: 12, ans: ["not"], ex: "Whether… or not." },
        { n: 13, ans: ["most"], ex: "one of the most popular…" },
        { n: 14, ans: ["more"], ex: "more than eleven billion." },
        { n: 15, ans: ["has"], ex: "Mexico has the torta – song song với Vietnam has." },
        { n: 16, ans: ["after"], ex: "after all = suy cho cùng." }
      ]
    },
    {
      n: 3, section: "UOE", type: "word-formation", points: 1,
      heading: "Part 3: Word formation",
      title: "Sharing Instead of Owning",
      instructions: "For questions 17–24, read the text below. Use the word given in capitals to form a word that fits in the gap.",
      passage: `In many cities, a [[17]] number of people are choosing to share cars rather than own them. Car-sharing schemes allow members to book a car by the hour using an app, and then pick it up from a parking space near their home.

For people who only drive occasionally, the [[18]] can be considerable. Owning a car involves paying for insurance, repairs and parking, as well as the car itself, and most private cars spend more than ninety per cent of their time [[19]] parked. Sharing a car means paying only for the time you actually use it.

There are environmental [[20]] too. Studies suggest that each shared car replaces up to ten private ones, which reduces traffic and frees up [[21]] space on city streets.

However, car sharing is not for everyone. Families with young children, or people who live in areas where public transport is [[22]], may find it difficult to manage without their own car. Some members also complain about a [[23]] of cars at busy times, such as weekends and public holidays.

Despite these problems, experts predict that car sharing will become [[24]] common over the next decade.`,
      questions: [
        { n: 17, stem: "GROW", ans: ["growing"], ex: "a growing number of = ngày càng nhiều." },
        { n: 18, stem: "SAVE", ans: ["savings"], ex: "the savings can be considerable = khoản tiết kiệm đáng kể." },
        { n: 19, stem: "SIMPLE", ans: ["simply"], ex: "simply parked = chỉ đơn giản là đỗ một chỗ." },
        { n: 20, stem: "ADVANTAGE", ans: ["advantages"], ex: "environmental advantages – danh từ số nhiều." },
        { n: 21, stem: "VALUE", ans: ["valuable"], ex: "valuable space = không gian quý giá." },
        { n: 22, stem: "RELY", ans: ["unreliable"], ex: "public transport is unreliable = không đáng tin cậy." },
        { n: 23, stem: "SHORT", ans: ["shortage"], ex: "a shortage of cars = sự thiếu xe." },
        { n: 24, stem: "INCREASE", ans: ["increasingly"], ex: "increasingly common." }
      ]
    },
    {
      n: 4, section: "UOE", type: "transform", points: 2,
      heading: "Part 4: Key word transformation",
      title: "Key word transformation",
      instructions: "For questions 25–30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between two and five words, including the word given.",
      questions: [
        { n: 25, s1: "I'm sure that Helen left her keys at work.", key: "MUST", before: "Helen", after: "her keys at work.", marks: "must have | left", ans: ["must have left"], ex: "must have + V3 = chắc hẳn đã." },
        { n: 26, s1: "The last bus leaves at midnight.", key: "LATER", before: "There are no buses", after: "midnight.", marks: "later | than", ans: ["later than"], ex: "no… later than = không… muộn hơn." },
        { n: 27, s1: "They say the new museum is very impressive.", key: "SUPPOSED", before: "The new museum", after: "very impressive.", marks: "is supposed | to be", ans: ["is supposed to be", "'s supposed to be"], ex: "be supposed to be = được cho là." },
        { n: 28, s1: "I'd like you to help me with this box.", key: "MIND", before: "Would you", after: "with this box?", marks: "mind | helping me", ans: ["mind helping me"], ex: "Would you mind + V-ing?" },
        { n: 29, s1: "He didn't ask any questions before he started the job.", key: "WITHOUT", before: "He started the job", after: "questions.", marks: "without | asking any", ans: ["without asking any"], ex: "without + V-ing." },
        { n: 30, s1: "Sarah will only come if you invite her personally.", key: "UNLESS", before: "Sarah won't come", after: "personally.", marks: "unless you | invite her", ans: ["unless you invite her"], ex: "unless = if… not." }
      ]
    },
    {
      n: 5, section: "READING", type: "mc-reading", points: 2,
      heading: "Part 5: Multiple choice",
      title: "The island doctor",
      instructions: "You are going to read an article by a doctor who moved to a remote island. For questions 31–36, choose the answer (A, B, C or D) which you think fits best according to the text.",
      passage: `When I told my colleagues at the city hospital that I was moving to an island with a population of six hundred people, most of them thought I was joking. The others thought I was making a terrible mistake. "You'll be bored within a month," said one senior doctor. "There's nothing to do there but treat sheep farmers with colds."

I had my own reasons for going. After ten years in a busy emergency department, I was tired of seeing patients for ten minutes and never finding out what happened to them. I wanted to know the people I was treating. When I saw the advertisement for an island GP, it felt like the answer to a question I hadn't quite asked.

The first winter tested me. The island is only connected to the mainland by a ferry, which is often cancelled when the weather is bad. In my first January, it didn't run for eleven days, and I was the only doctor for a whole community, with no way of sending seriously ill patients to hospital except by helicopter. I learned more about medicine in those eleven days than in many years before.

What surprised me most was how quickly the islanders accepted me. On my first day, I found a bag of fresh vegetables on my doorstep, and by the end of the week I had been invited to dinner by half a dozen families. Of course, there are disadvantages to knowing everyone. I can't go to the shop without someone telling me about their back pain, and it's impossible to keep anything private.

My senior colleague was wrong about one thing: I have never been bored. Because I'm the only doctor, I deal with everything – broken bones, babies, heart problems, mental health. One day I might be stitching a fisherman's hand, the next visiting an elderly woman who lives alone on the far side of the island.

I have been here for six years now. I don't know if I'll stay forever. But I know that I have become a better doctor, and perhaps a better person, by living somewhere where every patient is also a neighbour.`,
      questions: [
        { n: 31, q: "How did the writer's colleagues react to her plan?", opts: ["They were jealous of her.", "They encouraged her to go.", "Most of them did not take it seriously.", "They asked to go with her."], ans: 2, ex: "\"most of them thought I was joking\"." },
        { n: 32, q: "Why did the writer want to leave the city hospital?", opts: ["She did not enjoy emergency medicine.", "She wanted closer relationships with her patients.", "She wanted to live by the sea.", "She was not paid enough."], ans: 1, ex: "\"I wanted to know the people I was treating\"." },
        { n: 33, q: "What does the writer say about her first January?", opts: ["It was a valuable learning experience.", "Many patients had to be sent to hospital.", "The ferry was cancelled for a month.", "She regretted moving to the island."], ans: 0, ex: "\"I learned more about medicine in those eleven days…\"." },
        { n: 34, q: "What does the writer find difficult about island life?", opts: ["the long working hours", "the poor food", "the unfriendly islanders", "the lack of privacy"], ans: 3, ex: "\"it's impossible to keep anything private\"." },
        { n: 35, q: "In the fifth paragraph, the writer emphasises", opts: ["how few patients she sees.", "the danger of her job.", "how tired she is.", "the variety of her work."], ans: 3, ex: "Xử lý mọi thứ – gãy xương, sinh nở, tim mạch…" },
        { n: 36, q: "What does the writer say in the final paragraph?", opts: ["She has decided to stay forever.", "She is planning to return to the city.", "The experience has improved her as a doctor.", "Her colleagues were right about the island."], ans: 2, ex: "\"I have become a better doctor\"." }
      ]
    },
    {
      n: 6, section: "READING", type: "gapped", points: 2,
      heading: "Part 6: Gapped text",
      title: "The Memory Champion",
      subtitle: "Can anyone learn to remember a pack of cards in under a minute? One former 'forgetful' student believes so.",
      instructions: "You are going to read an article about a memory champion. Six sentences have been removed from the article. Choose from the sentences A–G the one which fits each gap (37–42). There is one extra sentence which you do not need to use.",
      passage: `Five years ago, Alex Turner was the kind of student who forgot his homework, lost his keys and couldn't remember his friends' birthdays. Last month, he memorised the order of a shuffled pack of fifty-two playing cards in forty-one seconds. [[37]]

Alex insists that he was not born with a special talent. [[38]] He came across it in a library book, almost by chance, while he was supposed to be revising for his exams.

The technique is known as the "memory palace". You imagine a building you know well, such as your own home, and place the things you want to remember in different rooms. [[39]] To remember a shopping list, for example, you might picture a giant egg sitting on your sofa and a loaf of bread hanging from the kitchen light.

The stranger the images, the better they work. [[40]] "If you imagine a normal egg on a normal table, you'll forget it," Alex explains. "But a talking egg wearing sunglasses? You'll never forget that."

At competitions, memory athletes use the same method for numbers and cards, giving each one a particular character or object. [[41]] Alex practises for up to two hours a day, rather like a musician practising scales.

He believes that everyone can benefit from these techniques, not just competitors. [[42]] "I wish someone had taught me this at school," he says. "It would have saved me a lot of lost keys."`,
      sentences: {
        A: "The brain, it seems, pays more attention to things that are unusual or funny.",
        B: "Instead, he puts his success down to a simple technique that anyone can learn.",
        C: "Later, you take an imaginary walk through the building and 'see' each item where you left it.",
        D: "It takes years of practice to do this at speed.",
        E: "He now runs free workshops for schoolchildren and older people.",
        F: "Some scientists believe that our memories are getting worse because of technology.",
        G: "It was enough to make him national memory champion."
      },
      questions: [
        { n: 37, ans: "G", ex: "Nhớ bộ bài trong 41 giây – đủ để thành vô địch quốc gia." },
        { n: 38, ans: "B", ex: "Không có tài năng bẩm sinh – thành công nhờ một kỹ thuật đơn giản; câu sau: 'He came across it…'." },
        { n: 39, ans: "C", ex: "Đặt đồ trong các phòng – sau đó 'đi dạo' trong tưởng tượng để thấy chúng." },
        { n: 40, ans: "A", ex: "Hình ảnh càng lạ càng tốt – não chú ý điều khác thường; câu sau: quả trứng đeo kính râm." },
        { n: 41, ans: "D", ex: "Dùng cùng phương pháp cho số và bài – cần nhiều năm luyện tập; câu sau: luyện 2 giờ/ngày." },
        { n: 42, ans: "E", ex: "Mọi người đều có lợi – anh mở workshop miễn phí cho học sinh và người lớn tuổi." }
      ]
    },
    {
      n: 7, section: "READING", type: "matching", points: 1,
      heading: "Part 7: Multiple matching",
      title: "How I start my day",
      instructions: "You are going to read an article in which four people describe their morning routines. For questions 43–52, choose from the people (A–D). The people may be chosen more than once.",
      people: [
        { id: "A", name: "Marta – baker", text: `My alarm goes off at half past three, and I'm at the bakery by four. It sounds terrible, and for the first year it was – I was tired all the time. Now my body is used to it, and I actually love the quiet streets and the smell of the first bread coming out of the oven. The downside is that I have to go to bed at eight in the evening, so my social life is limited. My friends have stopped inviting me out on weeknights.` },
        { id: "B", name: "Jamal – student", text: `I'm not a morning person at all. I used to stay in bed until the last possible minute, skip breakfast and run to my first lecture. My grades were suffering, so this year I made a few changes. I put my phone in the kitchen at night so I can't look at it in bed, and I get up half an hour earlier to have a proper breakfast. It's amazing what a difference it's made to my concentration.` },
        { id: "C", name: "Helen – nurse", text: `I work shifts, so I don't really have a routine – some weeks I start at seven in the morning, others at nine at night. That's the hardest part of the job, honestly. What helps is having a few things I always do, whatever the time. I always have a cup of tea in the same mug, and I always spend ten minutes stretching. It sounds silly, but it tells my body that a new day is starting.` },
        { id: "D", name: "Oliver – businessman", text: `I read a book about successful people who get up at five, so I decided to try it. For a month, I got up before dawn to exercise, meditate and plan my day. I felt very virtuous, but also exhausted, and I was falling asleep in meetings by the afternoon. In the end, I realised that the book wasn't written for someone like me. Now I get up at seven and go for a short run, and I'm much happier.` }
      ],
      questions: [
        { n: 43, q: "changed their routine because of problems with their studies", ans: "B", ex: "Điểm số giảm." },
        { n: 44, q: "followed advice that turned out to be unsuitable for them", ans: "D", ex: "Cuốn sách không dành cho người như anh." },
        { n: 45, q: "finds that working hours affect their friendships", ans: "A", ex: "Bạn bè thôi rủ đi chơi tối." },
        { n: 46, q: "uses small habits to help them adjust to changing hours", ans: "C", ex: "Cốc trà, giãn cơ 10 phút." },
        { n: 47, q: "keeps a device out of the bedroom", ans: "B", ex: "Để điện thoại ở bếp." },
        { n: 48, q: "found it hard to adapt at first but now enjoys it", ans: "A", ex: "Năm đầu mệt; nay yêu thích." },
        { n: 49, q: "was too tired to work well later in the day", ans: "D", ex: "Ngủ gật trong cuộc họp buổi chiều." },
        { n: 50, q: "admits that their habit might seem strange to others", ans: "C", ex: "\"It sounds silly\"." },
        { n: 51, q: "enjoys the atmosphere early in the morning", ans: "A", ex: "Đường phố yên tĩnh, mùi bánh mì." },
        { n: 52, q: "has noticed an improvement in their ability to focus", ans: "B", ex: "Cải thiện sự tập trung." }
      ]
    }
  ]
});
