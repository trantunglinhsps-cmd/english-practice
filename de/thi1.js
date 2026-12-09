/* Đề thi thử 1 – chỉ dùng trong mục Thi thử. Kiểm tra lại từ vựng, ngữ pháp đã luyện nhưng tình huống mới. */
window.FCE_TESTS.push({
  id: "x1",
  use: "exam",
  label: "Đề thi 1 (Thi thử)",
  title: "Đề thi 1 – Reading & Use of English (Part 1–7)",
  examMinutes: 75,
  parts: [
    {
      n: 1, section: "READING", type: "mc-cloze", points: 1,
      heading: "Part 1: Multiple-choice cloze",
      title: "Why Do We Put Things Off?",
      instructions: "For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap.",
      passage: `Almost everyone has, at some point, left an important task until the last minute. Psychologists call this habit procrastination, and they have [[1]] out to understand why it is so common. For a long time, it was assumed that people who procrastinate are simply lazy or bad at managing their time. Research suggests, however, that this is not the [[2]].

According to one popular theory, we put off tasks that make us feel uncomfortable, such as filling in a difficult form or starting an essay. Avoiding the task gives us a short-term sense of relief, but in the long run it tends to [[3]] in even more stress. Interestingly, people who [[4]] themselves very high standards are often among the worst procrastinators, because they are afraid of producing work that is less than perfect.

So what can we do? Experts suggest breaking large tasks into smaller steps and [[5]] a start with the easiest one. Removing distractions also helps: simply putting your phone in another room can [[6]] a surprising difference. Another useful technique is to work for twenty-five minutes and then take a short break. Many people find that once they have started, it is much easier to [[7]] going. And if you do slip back into old habits, try not to be too hard on yourself. Feeling guilty only makes it more [[8]] that you will put things off again.`,
      questions: [
        { n: 1, opts: ["set", "taken", "put", "gone"], ans: 0, ex: "set out to do sth = bắt tay vào làm gì (có mục đích)." },
        { n: 2, opts: ["case", "fact", "matter", "truth"], ans: 0, ex: "this is not the case = điều đó không đúng." },
        { n: 3, opts: ["result", "lead", "cause", "end"], ans: 0, ex: "result in = dẫn đến. 'Lead' cần 'to'; 'cause' không đi với 'in'." },
        { n: 4, opts: ["set", "put", "make", "give"], ans: 0, ex: "set (yourself) high standards = đặt tiêu chuẩn cao." },
        { n: 5, opts: ["making", "doing", "taking", "getting"], ans: 0, ex: "make a start = bắt đầu." },
        { n: 6, opts: ["make", "do", "give", "have"], ans: 0, ex: "make a difference = tạo ra khác biệt." },
        { n: 7, opts: ["keep", "stay", "hold", "remain"], ans: 0, ex: "keep going = tiếp tục." },
        { n: 8, opts: ["likely", "able", "capable", "willing"], ans: 0, ex: "it is more likely that… = càng có khả năng…. Able/capable/willing dùng cho người, không đi với 'it… that'." }
      ]
    },
    {
      n: 2, section: "UOE", type: "open-cloze", points: 1,
      heading: "Part 2: Open cloze",
      title: "The First Marathon",
      instructions: "For questions 9–16, read the text below and think of the word which best fits each gap. Use only ONE word in each gap.",
      passage: `According to legend, the marathon race is based on the story of a Greek messenger who ran about forty kilometres from the town of Marathon to Athens [[9]] order to announce a military victory. After delivering his message, he is said to [[10]] collapsed and died.

Whether or not the story is true, it inspired the organisers of the first modern Olympic Games in 1896, who decided to include a long-distance race. The winner was a water carrier called Spyridon Louis, [[11]] became a national hero overnight. It was not [[12]] 1921, however, that the distance was officially fixed at 42.195 kilometres.

Today, marathons are held in cities all [[13]] the world, and they attract runners of every age and ability. Some people run to raise money for charity, [[14]] others simply want to prove to themselves that they can do it. Experts warn that running such a long distance puts the body under enormous strain, so it is important to train properly. Most beginners need at [[15]] four months of preparation. [[16]] matter how fit you are, the last ten kilometres are always the hardest.`,
      questions: [
        { n: 9, ans: ["in"], ex: "in order to = để." },
        { n: 10, ans: ["have"], ex: "be said to have + V3 (bị động tường thuật, sự việc quá khứ)." },
        { n: 11, ans: ["who"], ex: "Mệnh đề quan hệ không xác định chỉ người – không dùng 'that'." },
        { n: 12, ans: ["until", "till"], ex: "It was not until… that… = mãi đến… mới…." },
        { n: 13, ans: ["over", "around", "across"], ex: "all over the world." },
        { n: 14, ans: ["while", "whereas", "whilst"], ex: "Liên từ đối lập." },
        { n: 15, ans: ["least"], ex: "at least = ít nhất." },
        { n: 16, ans: ["no"], ex: "No matter how… = dù… đến đâu." }
      ]
    },
    {
      n: 3, section: "UOE", type: "word-formation", points: 1,
      heading: "Part 3: Word formation",
      title: "Working Abroad",
      instructions: "For questions 17–24, read the text below. Use the word given in capitals to form a word that fits in the gap.",
      passage: `Every year, thousands of young people leave their home countries to work abroad. For many, it is an [[17]] experience that changes the way they see the world. Living in a different culture forces you to become more [[18]] and to solve problems on your own.

Of course, the move is not always easy. Language [[19]] can make simple tasks, such as opening a bank account, extremely stressful. Many people also suffer from [[20]] in the first few months, especially if they have never lived away from their families before.

However, most of those who have worked abroad say the [[21]] far outweigh the difficulties. Employers tend to value international experience highly, since it shows [[22]] and an ability to adapt. Some people enjoy their new life so much that they decide to stay [[23]]. Others return home with new skills, new friends and a much greater [[24]] of other cultures.`,
      questions: [
        { n: 17, stem: "FORGET", ans: ["unforgettable"], ex: "an unforgettable experience (lưu ý 'an')." },
        { n: 18, stem: "DEPEND", ans: ["independent"], ex: "become more independent = tự lập hơn." },
        { n: 19, stem: "DIFFICULT", ans: ["difficulties"], ex: "language difficulties (danh từ số nhiều)." },
        { n: 20, stem: "LONELY", ans: ["loneliness"], ex: "suffer from loneliness = chịu cảm giác cô đơn." },
        { n: 21, stem: "BENEFIT", ans: ["benefits"], ex: "the benefits far outweigh… (số nhiều, động từ 'outweigh')." },
        { n: 22, stem: "CONFIDENT", ans: ["confidence"], ex: "shows confidence = thể hiện sự tự tin." },
        { n: 23, stem: "PERMANENT", ans: ["permanently"], ex: "stay permanently = ở lại lâu dài." },
        { n: 24, stem: "UNDERSTAND", ans: ["understanding"], ex: "a greater understanding of = hiểu biết sâu hơn về." }
      ]
    },
    {
      n: 4, section: "UOE", type: "transform", points: 2,
      heading: "Part 4: Key word transformation",
      title: "Key word transformation",
      instructions: "For questions 25–30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between two and five words, including the word given.",
      questions: [
        { n: 25, s1: "I regret not booking the tickets earlier.", key: "WISH", before: "I", after: "the tickets earlier.", marks: "wish i | had booked/'d booked", ans: ["wish i had booked", "wish i'd booked"], ex: "wish + quá khứ hoàn thành = tiếc về quá khứ." },
        { n: 26, s1: "The heavy snow meant that the plane couldn't take off.", key: "PREVENTED", before: "The heavy snow", after: "off.", marks: "prevented the plane | from taking", ans: ["prevented the plane from taking", "prevented it from taking"], ex: "prevent sb/sth from doing sth." },
        { n: 27, s1: "It would be a good idea for you to see a doctor.", key: "BETTER", before: "You", after: "a doctor.", marks: "had better/'d better | see", ans: ["had better see", "'d better see", "had better go and see"], ex: "had better + V nguyên mẫu." },
        { n: 28, s1: "I'm sure Tom didn't take your keys.", key: "HAVE", before: "Tom", after: "your keys.", marks: "can't have/cannot have/couldn't have | taken", ans: ["can't have taken", "cannot have taken", "couldn't have taken"], ex: "can't have + V3 = chắc chắn đã không." },
        { n: 29, s1: "The weather was so bad that we stayed indoors.", key: "SUCH", before: "It was", after: "that we stayed indoors.", marks: "such | bad weather", ans: ["such bad weather", "such terrible weather", "such awful weather"], ex: "such + (adj) + danh từ không đếm được (weather) – không có 'a'." },
        { n: 30, s1: "Someone is repairing my laptop at the moment.", key: "HAVING", before: "I", after: "at the moment.", marks: "am having/'m having | my laptop repaired", ans: ["am having my laptop repaired", "'m having my laptop repaired", "am having my laptop fixed"], ex: "have sth done (hiện tại tiếp diễn)." }
      ]
    },
    {
      n: 5, section: "READING", type: "mc-reading", points: 2,
      heading: "Part 5: Multiple choice",
      title: "My first year as a teacher",
      instructions: "You are going to read an article by a woman describing her first year as a teacher. For questions 31–36, choose the answer (A, B, C or D) which you think fits best according to the text.",
      passage: `On the morning of my first day as a teacher, I changed my clothes three times. I had spent four years studying education and six months on teaching practice, and I had planned my first lesson down to the minute. None of that stopped my hands from shaking as I walked into a classroom of thirty-two thirteen-year-olds, all of whom fell silent and stared at me as if I had arrived from another planet.

The lesson itself went quite well, or so I thought. It was only at lunchtime, when a colleague gently pointed out that I had been talking with my back to the class for most of the hour, that I realised how much I still had to learn. That colleague, Mr Osei, had been teaching for twenty-five years. He became, without either of us ever saying so, my mentor.

The hardest part of the job was not the teaching but everything around it. I had expected to spend my evenings planning interesting lessons. Instead, I spent them marking, answering emails from parents and filling in forms. By November, I was exhausted. I remember sitting in my car in the school car park one dark evening, too tired even to turn the key, wondering whether I had made a terrible mistake.

What kept me going was a boy called Daniel. He sat at the back, never handed in homework and seemed to have no interest in anything. Mr Osei suggested I stop asking him about homework and ask him instead what he did enjoy. The answer, it turned out, was football statistics. The next week I set a maths task based on the league tables. Daniel finished first and then, to everyone's astonishment, offered to help the student next to him.

I would love to say that everything changed after that. It did not. There were still bad days, lessons that failed completely and parents who complained. But I had learned that behind most difficult behaviour there is a reason, and that finding it is usually more effective than punishment.

On the last day of the year, Daniel left a card on my desk. It said only, "Thanks, Miss. Maths isn't that bad." I keep it in my drawer, and on the days when nothing seems to go right, I take it out and read it again.`,
      questions: [
        { n: 31, q: "How did the writer feel on the morning of her first day?", opts: ["confident because she had prepared well", "nervous despite her preparation", "worried about what to wear to impress the students", "annoyed by the students' behaviour"], ans: 1, ex: "Đã chuẩn bị kỹ nhưng tay vẫn run – lo lắng." },
        { n: 32, q: "What did the writer learn from Mr Osei at lunchtime?", opts: ["that her lesson had been too long", "that she had made a basic mistake", "that the students did not like her", "that she should plan less carefully"], ans: 1, ex: "Cô quay lưng về phía lớp gần cả giờ – lỗi cơ bản." },
        { n: 33, q: "What does the writer say about her evenings?", opts: ["She spent them on tasks she had not expected.", "She enjoyed planning creative lessons.", "She usually stayed late at school.", "She found time to relax."], ans: 0, ex: "Tưởng soạn bài thú vị, thực tế toàn chấm bài, trả lời email, điền giấy tờ." },
        { n: 34, q: "Why does the writer mention sitting in her car in November?", opts: ["to show how much she disliked her colleagues", "to explain why she was often late", "to illustrate how exhausted and unsure she felt", "to describe a problem with her car"], ans: 2, ex: "Quá mệt, tự hỏi mình có chọn sai nghề không." },
        { n: 35, q: "What changed Daniel's attitude?", opts: ["being punished for not doing homework", "a task connected to his own interest", "being moved to the front of the class", "help from another student"], ans: 1, ex: "Bài toán dựa trên bảng xếp hạng bóng đá – sở thích của Daniel." },
        { n: 36, q: "What is the main lesson the writer learned?", opts: ["Strict rules are the key to good behaviour.", "Understanding the cause of behaviour works better than punishment.", "Teachers should not listen to complaints from parents.", "Every lesson must be planned in detail."], ans: 1, ex: "\"finding [the reason] is usually more effective than punishment\"." }
      ]
    },
    {
      n: 6, section: "READING", type: "gapped", points: 2,
      heading: "Part 6: Gapped text",
      title: "Saving the Old Cinema",
      subtitle: "When the town's only cinema was about to be turned into flats, a group of local residents decided to fight back. Reporter Sam Price tells their story.",
      instructions: "You are going to read an article about a group of people who saved a cinema. Six sentences have been removed from the article. Choose from the sentences A–G the one which fits each gap (37–42). There is one extra sentence which you do not need to use.",
      passage: `The Regal Cinema opened in 1936, and for more than seventy years it was the heart of the town. Generations of families watched films there, and many couples had their first date in its red velvet seats. [[37]] Audiences had fallen, the roof was leaking and the owners could no longer afford to keep it open.

When a developer announced plans to knock it down and build flats, retired teacher Margaret Hill decided that something had to be done. [[38]] To her surprise, over two hundred people turned up, and that evening the Friends of the Regal was born.

The group's first task was to raise money. [[39]] They held film nights in the church hall, sold homemade cakes at the market and persuaded local businesses to sponsor individual seats, each with a small brass plaque bearing the sponsor's name.

Eventually, they had enough to buy the building. But the hard work was only beginning. [[40]] Volunteers spent every weekend for two years cleaning, painting and repairing, guided by a retired builder who gave his time for free.

The cinema reopened last spring. [[41]] It now shows the latest films alongside old classics, and it also hosts concerts, talks and a weekly film club for children.

Margaret believes the project has given the town far more than a cinema. [[42]] "People who had lived on the same street for years without speaking now work side by side every weekend," she says. "That's the real happy ending."`,
      sentences: {
        A: "She put up posters inviting anyone who cared about the cinema to a public meeting.",
        B: "By 2010, however, it had closed its doors.",
        C: "Inside, the building was in an even worse state than they had feared.",
        D: "Every one of the five hundred tickets for the opening night was sold within an hour.",
        E: "The developer later offered to buy the building back at a higher price.",
        F: "It has brought people together in a way that nobody expected.",
        G: "They needed almost half a million pounds."
      },
      questions: [
        { n: 37, ans: "B", ex: "Sau phần kể quá khứ huy hoàng, 'however' – rạp đóng cửa; câu sau giải thích lý do." },
        { n: 38, ans: "A", ex: "Margaret dán áp phích mời họp; câu sau: hơn 200 người đến." },
        { n: 39, ans: "G", ex: "Nhiệm vụ đầu tiên là gây quỹ – cần gần nửa triệu bảng; câu sau liệt kê cách gây quỹ." },
        { n: 40, ans: "C", ex: "Công việc khó khăn mới bắt đầu – bên trong tệ hơn dự đoán; câu sau: tình nguyện viên sửa chữa hai năm." },
        { n: 41, ans: "D", ex: "Rạp mở cửa lại – vé đêm khai trương bán hết trong một giờ." },
        { n: 42, ans: "F", ex: "Dự án gắn kết mọi người; câu sau là ví dụ hàng xóm cùng làm việc." }
      ]
    },
    {
      n: 7, section: "READING", type: "matching", points: 1,
      heading: "Part 7: Multiple matching",
      title: "A change of career",
      instructions: "You are going to read an article in which four people describe changing their careers. For questions 43–52, choose from the people (A–D). The people may be chosen more than once.",
      people: [
        { id: "A", name: "Rosa – from banker to baker", text: `I worked in a bank for twelve years and earned a very good salary, but I dreaded Monday mornings. Baking had always been my hobby, and friends kept telling me I should sell my cakes. In the end, I took a six-month course and opened a small bakery. I earn about half of what I used to, and I start work at four in the morning. But I've never once regretted it. The only thing I miss is having colleagues to chat to.` },
        { id: "B", name: "Tom – from engineer to nurse", text: `I'd been an engineer for fifteen years when my father became seriously ill. I spent months visiting him in hospital and was so impressed by the nurses that I started to wonder whether I could do what they did. Retraining at forty-two wasn't easy – I was older than most of my lecturers – and my wife and I had to live on her salary for three years. Some of my old friends thought I was mad. Now they ask me for medical advice.` },
        { id: "C", name: "Aiko – from lawyer to gardener", text: `As a lawyer, I spent ten hours a day indoors staring at a screen. I started gardening at weekends to relax and gradually realised that it was the part of the week I looked forward to most. I didn't make the change overnight: for two years I worked part-time as a lawyer while I built up my gardening business. That meant I always had some income, which made the whole process much less frightening.` },
        { id: "D", name: "Joe – from teacher to software developer", text: `I loved teaching, but after ten years I felt I'd stopped learning myself. I'd always been interested in computers, so I taught myself to code in the evenings using free online courses. It took two years before I felt confident enough to apply for jobs, and I was rejected about thirty times. Eventually, a company that makes educational apps hired me, partly because of my teaching experience. So in a way I haven't left education at all.` }
      ],
      questions: [
        { n: 43, q: "was inspired by people they saw at work", ans: "B", ex: "Ấn tượng với các y tá khi thăm bố ở bệnh viện." },
        { n: 44, q: "changed career gradually to reduce the risk", ans: "C", ex: "Làm luật sư bán thời gian hai năm trong khi xây dựng việc làm vườn." },
        { n: 45, q: "now earns considerably less", ans: "A", ex: "\"I earn about half of what I used to\"." },
        { n: 46, q: "faced many refusals before succeeding", ans: "D", ex: "Bị từ chối khoảng 30 lần." },
        { n: 47, q: "relied on a partner's income for a time", ans: "B", ex: "Sống bằng lương của vợ ba năm." },
        { n: 48, q: "was encouraged by friends to make the change", ans: "A", ex: "Bạn bè bảo nên bán bánh." },
        { n: 49, q: "says the new job is connected to the old one", ans: "D", ex: "Làm ứng dụng giáo dục – \"I haven't left education at all\"." },
        { n: 50, q: "misses the social side of the previous job", ans: "A", ex: "\"The only thing I miss is having colleagues to chat to\"." },
        { n: 51, q: "felt they were no longer developing in the old job", ans: "D", ex: "\"I felt I'd stopped learning myself\"." },
        { n: 52, q: "says other people's opinion of the change has improved", ans: "B", ex: "Bạn cũ nghĩ anh điên, giờ lại hỏi xin lời khuyên y tế." }
      ]
    }
  ]
});
