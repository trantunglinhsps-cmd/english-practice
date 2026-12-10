/* Đề thi thử 6 – chỉ dùng trong mục Thi thử. Kiểm tra lại từ vựng, ngữ pháp đã luyện nhưng tình huống mới. */
window.FCE_TESTS.push({
  id: "x6",
  use: "exam",
  label: "Đề thi 6 (Thi thử)",
  title: "Đề thi 6 – Reading & Use of English (Part 1–7)",
  examMinutes: 75,
  parts: [
    {
      n: 1, section: "READING", type: "mc-cloze", points: 1,
      heading: "Part 1: Multiple-choice cloze",
      title: "How Dogs Became Our Friends",
      instructions: "For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap.",
      passage: `Dogs were the first animals to be tamed by humans, but exactly when and where this happened has long been a [[1]] of debate among scientists. Recent studies of ancient bones and DNA suggest that the process began at least fifteen thousand years ago, when groups of wolves started to [[2]] around human camps in search of food.

Over time, the wolves that were least afraid of people were able to get more food and were therefore more likely to survive and have young. Gradually, these animals became tamer and began to [[3]] humans in other ways too – by warning them of danger, for example, or helping them to hunt.

The relationship has been remarkably successful for both sides. Today there are thought to be [[4]] of a billion dogs in the world, while wolves have become rare in many countries. Dogs have also developed an [[5]] ability to understand human behaviour. They can follow a pointing finger, which even chimpanzees find difficult, and they seem to [[6]] when their owners are sad or upset.

Some scientists believe that dogs have changed us too. Living and working [[7]] with dogs may have helped early humans to hunt more successfully and to [[8]] in difficult environments.`,
      questions: [
        { n: 1, opts: ["matter", "case", "subject", "point"], ans: 0, ex: "a matter of debate = vấn đề còn tranh cãi." },
        { n: 2, opts: ["stay", "stand", "hang", "wait"], ans: 2, ex: "hang around = lảng vảng quanh." },
        { n: 3, opts: ["provide", "assist", "attend", "contribute"], ans: 1, ex: "assist humans = hỗ trợ con người. contribute cần to, provide cần for/with." },
        { n: 4, opts: ["beyond", "over", "above", "upwards"], ans: 3, ex: "upwards of + số lượng = hơn. ('over a billion' không đi với 'of')." },
        { n: 5, opts: ["exceeding", "extraordinary", "extreme", "excessive"], ans: 1, ex: "an extraordinary ability = khả năng phi thường." },
        { n: 6, opts: ["notice", "feel", "sense", "touch"], ans: 2, ex: "sense when… = cảm nhận được khi…" },
        { n: 7, opts: ["beside", "near", "next", "alongside"], ans: 3, ex: "work alongside sb = làm việc cùng ai. 'next' cần 'to'." },
        { n: 8, opts: ["survive", "remain", "endure", "last"], ans: 0, ex: "survive in difficult environments = sống sót." }
      ]
    },
    {
      n: 2, section: "UOE", type: "open-cloze", points: 1,
      heading: "Part 2: Open cloze",
      title: "The Psychology of Queuing",
      instructions: "For questions 9–16, read the text below and think of the word which best fits each gap. Use only ONE word in each gap.",
      passage: `Most of us spend a surprising amount of time waiting in queues – at the supermarket, at the bank or on the phone. According [[9]] one estimate, the average person spends around six months of their life queuing. It is no wonder, then, that businesses have studied the psychology of waiting [[10]] carefully.

One of the most important findings is that waiting feels much longer when we have nothing to do. This is [[11]] many lifts have mirrors next to them: people who are looking at themselves notice the time [[12]] than those who are simply standing still.

Uncertainty also makes waiting harder. When we do not know how long we will have to wait, we become anxious and impatient. For this reason, many theme parks display signs telling visitors exactly [[13]] long the wait will be. Interestingly, these signs often overestimate the time, so that visitors are pleasantly surprised [[14]] they reach the front sooner than expected.

Finally, people hate unfairness. We would rather wait longer in a single queue [[15]] watch someone who arrived after us being served first. This explains why many shops have replaced several separate queues with one long line that moves to [[16]] next available assistant.`,
      questions: [
        { n: 9, ans: ["to"], ex: "according to = theo." },
        { n: 10, ans: ["very", "so", "quite"], ex: "very carefully – nhấn mạnh trạng từ." },
        { n: 11, ans: ["why"], ex: "This is why… = Đây là lý do…" },
        { n: 12, ans: ["less"], ex: "notice the time less than… = ít để ý thời gian hơn." },
        { n: 13, ans: ["how"], ex: "exactly how long…" },
        { n: 14, ans: ["when", "if"], ex: "surprised when they reach the front…" },
        { n: 15, ans: ["than"], ex: "would rather… than… = thà… còn hơn…" },
        { n: 16, ans: ["the"], ex: "the next available assistant." }
      ]
    },
    {
      n: 3, section: "UOE", type: "word-formation", points: 1,
      heading: "Part 3: Word formation",
      title: "Working Holidays",
      instructions: "For questions 17–24, read the text below. Use the word given in capitals to form a word that fits in the gap.",
      passage: `Every year, thousands of young people spend their summer on a "working holiday", combining travel with a temporary job. [[17]] jobs include picking fruit on farms, working in hotels and looking after children at summer camps.

For many, the main [[18]] is the chance to see another country without spending a fortune. Accommodation and meals are often provided, so participants can save most of what they earn. But the experience offers much more than money. Working alongside people from different backgrounds helps young people become more [[19]] and confident, and many return home with a much better knowledge of a foreign language.

Employers, too, value the experience. Recruiters say that candidates who have worked abroad often show greater [[20]] and are better at solving problems. "It shows that you can cope with the [[21]]," explains one manager.

However, working holidays are not always easy. The work can be physically demanding and the hours long, and some participants find being away from home [[22]] difficult. Experts advise checking the details of any job [[23]] before accepting it, and making sure that the employer is [[24]].`,
      questions: [
        { n: 17, stem: "TYPE", ans: ["typical"], ex: "Typical jobs = những công việc điển hình." },
        { n: 18, stem: "ATTRACT", ans: ["attraction"], ex: "the main attraction = điểm hấp dẫn chính." },
        { n: 19, stem: "DEPEND", ans: ["independent"], ex: "become more independent = tự lập hơn." },
        { n: 20, stem: "FLEXIBLE", ans: ["flexibility"], ex: "show greater flexibility = linh hoạt hơn." },
        { n: 21, stem: "EXPECT", ans: ["unexpected"], ex: "cope with the unexpected = đối phó với điều bất ngờ (the + tính từ)." },
        { n: 22, stem: "SURPRISE", ans: ["surprisingly"], ex: "surprisingly difficult – trạng từ bổ nghĩa tính từ." },
        { n: 23, stem: "CARE", ans: ["carefully"], ex: "check… carefully." },
        { n: 24, stem: "REPUTATION", ans: ["reputable"], ex: "a reputable employer = nhà tuyển dụng uy tín." }
      ]
    },
    {
      n: 4, section: "UOE", type: "transform", points: 2,
      heading: "Part 4: Key word transformation",
      title: "Key word transformation",
      instructions: "For questions 25–30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between two and five words, including the word given.",
      questions: [
        { n: 25, s1: "My sister doesn't mind getting up early.", key: "USED", before: "My sister", after: "up early.", marks: "is used to | getting", ans: ["is used to getting", "'s used to getting"], ex: "be used to + V-ing = quen với." },
        { n: 26, s1: "I didn't have enough money to buy the jacket.", key: "AFFORD", before: "I", after: "the jacket.", marks: "couldn't/could not | afford to buy", ans: ["couldn't afford to buy", "could not afford to buy", "couldn't afford", "could not afford"], ex: "can't afford (to buy) = không đủ tiền." },
        { n: 27, s1: "\"I'll call you tomorrow,\" Jenny said to me.", key: "PROMISED", before: "Jenny", after: "the next day.", marks: "promised | to call me/she would call me", ans: ["promised to call me", "promised she would call me", "promised to phone me", "promised she'd call me"], ex: "promise to do sth / promise (that) + would." },
        { n: 28, s1: "Someone is repairing our roof at the moment.", key: "BEING", before: "Our roof", after: "at the moment.", marks: "is | being repaired", ans: ["is being repaired"], ex: "Bị động hiện tại tiếp diễn." },
        { n: 29, s1: "It was wrong of you to shout at him.", key: "SHOULDN'T", before: "You", after: "at him.", marks: "shouldn't have | shouted", ans: ["shouldn't have shouted"], ex: "shouldn't have + V3 = lẽ ra không nên." },
        { n: 30, s1: "The restaurant was not as good as we had expected.", key: "THAN", before: "We had expected the restaurant", after: "it was.", marks: "to be | better than", ans: ["to be better than"], ex: "expected sth to be better than it was." }
      ]
    },
    {
      n: 5, section: "READING", type: "mc-reading", points: 2,
      heading: "Part 5: Multiple choice",
      title: "Writing my first novel",
      instructions: "You are going to read an article by a young writer about her first novel. For questions 31–36, choose the answer (A, B, C or D) which you think fits best according to the text.",
      passage: `I wrote the first sentence of my novel on the back of a bus ticket when I was nineteen. I was a student at the time, studying chemistry rather than literature, and I had never shown anything I'd written to anyone. The sentence came into my head on a rainy morning on the way to a lecture, and I was afraid I would forget it. I still have that ticket, stuck on the wall above my desk.

For the next four years, I wrote whenever I could – in the library between lectures, on trains, late at night when my flatmates were asleep. I told nobody what I was doing. Partly, I was embarrassed; I didn't think of myself as a "real" writer. But I also had a feeling that if I talked about the book, I would lose the desire to write it.

When the first draft was finished, I printed it out and read it from beginning to end. It was terrible. The characters were flat, the story wandered off in all directions, and the ending made no sense. I put it in a drawer and didn't look at it for six months. I told myself I had wasted four years.

It was my grandmother who changed my mind. She found the manuscript while helping me move flat and, without asking, took it home and read it. A week later she phoned me. "The middle is a mess," she said, "but the girl on the island – I can't stop thinking about her." It was the first time anyone had talked about my characters as if they were real people.

I rewrote the book three more times. I cut more than half of it, including several chapters I loved, and I changed the ending completely. I sent it to twenty-six literary agents. Twenty-five of them said no. The twenty-sixth asked to meet me, and eighteen months later the book was in the shops.

People often ask me for advice about writing. I don't think I have any secrets. But I do believe that a terrible first draft is not a failure – it is simply the first step. The important thing is to finish it, and then to have the courage to show it to someone.`,
      questions: [
        { n: 31, q: "Why does the writer still have the bus ticket?", opts: ["Her grandmother gave it to her.", "It is from her first day at university.", "She uses it as a bookmark.", "It reminds her of how the novel began."], ans: 3, ex: "Câu đầu tiên của tiểu thuyết viết trên vé xe buýt." },
        { n: 32, q: "Why did the writer keep the novel secret?", opts: ["She wanted to surprise her family.", "She thought that discussing it might stop her writing.", "She was supposed to be studying.", "Her flatmates would have laughed at her."], ans: 1, ex: "\"if I talked about the book, I would lose the desire to write it\"." },
        { n: 33, q: "How did the writer feel after reading her first draft?", opts: ["relieved", "proud", "discouraged", "curious"], ans: 2, ex: "\"It was terrible\" – nghĩ mình phí bốn năm." },
        { n: 34, q: "What was important about her grandmother's comments?", opts: ["She responded to the characters as if they were real.", "She offered to find a publisher.", "She said the book was perfect.", "She suggested a new ending."], ans: 0, ex: "Lần đầu có người nói về nhân vật như người thật." },
        { n: 35, q: "What does the writer say about rewriting the book?", opts: ["She found it easy.", "She removed parts she was fond of.", "She kept the original ending.", "Her agent did most of the work."], ans: 1, ex: "\"including several chapters I loved\"." },
        { n: 36, q: "What is the writer's main advice?", opts: ["Complete your work and let others read it.", "Never show your first draft to anyone.", "Study literature before writing a novel.", "Find an agent as early as possible."], ans: 0, ex: "\"finish it, and then… show it to someone\"." }
      ]
    },
    {
      n: 6, section: "READING", type: "gapped", points: 2,
      heading: "Part 6: Gapped text",
      title: "Bringing a Canal Back to Life",
      subtitle: "For decades it was full of rubbish and weeds. Now an old canal is busy with boats again, thanks to an army of volunteers.",
      instructions: "You are going to read an article about the restoration of a canal. Six sentences have been removed from the article. Choose from the sentences A–G the one which fits each gap (37–42). There is one extra sentence which you do not need to use.",
      passage: `Two hundred years ago, the canal was one of the busiest transport routes in the region, carrying coal, stone and cotton between the towns. But when the railways arrived, the boats gradually disappeared. [[37]] By the 1960s, parts of it had been filled in completely, and the rest was a narrow strip of dirty water full of shopping trolleys.

The restoration began in 1985, when a local schoolteacher, Ray Morton, organised a weekend clean-up. [[38]] "We pulled out bicycles, car tyres, even a piano," he remembers. "It was filthy work, but by the end of the day, we could actually see the water."

Over the next thirty years, volunteers cleared kilometres of canal by hand. [[39]] The most difficult task was rebuilding the locks – the gates that allow boats to move up and down hills – many of which had completely collapsed.

Money was a constant problem. [[40]] Volunteers held sponsored walks, sold cakes and even organised a boat race on the first section to be reopened, which attracted thousands of spectators.

Last summer, the final section of the canal was opened, and boats can now travel its whole length for the first time in a century. [[41]] Walkers, cyclists and fishermen use the path beside the water, and new cafés and shops have opened along the route.

Ray, now in his eighties, still volunteers every Saturday. [[42]] "When people ask me if it was worth it," he says, "I just point at the water."`,
      sentences: {
        A: "Many of them gave up their weekends for years.",
        B: "Without trade, nobody had any reason to look after it.",
        C: "Most of the funding had to be raised by the volunteers themselves.",
        D: "The effect on the local area has been remarkable.",
        E: "He expected a handful of people, but more than eighty turned up.",
        F: "The railway company bought the canal and closed it.",
        G: "These days, he mostly shows visitors around and tells them the canal's story."
      },
      questions: [
        { n: 37, ans: "B", ex: "Thuyền biến mất – không có thương mại, không ai chăm sóc; câu sau: bị lấp, đầy rác." },
        { n: 38, ans: "E", ex: "Tổ chức dọn dẹp – tưởng vài người, hơn 80 người đến; câu sau: 'We pulled out…'." },
        { n: 39, ans: "A", ex: "Tình nguyện viên dọn bằng tay – nhiều người hy sinh cuối tuần nhiều năm." },
        { n: 40, ans: "C", ex: "Tiền là vấn đề – phần lớn tình nguyện viên tự gây quỹ; câu sau: đi bộ gây quỹ, bán bánh." },
        { n: 41, ans: "D", ex: "Mở toàn tuyến – tác động tới khu vực rất rõ; câu sau: người đi bộ, quán mới." },
        { n: 42, ans: "G", ex: "Ray vẫn tình nguyện – giờ chủ yếu dẫn khách tham quan." }
      ]
    },
    {
      n: 7, section: "READING", type: "matching", points: 1,
      heading: "Part 7: Multiple matching",
      title: "Never too late for a new sport",
      instructions: "You are going to read an article in which four adults talk about taking up a new sport. For questions 43–52, choose from the people (A–D). The people may be chosen more than once.",
      people: [
        { id: "A", name: "Nina – rowing", text: `I took up rowing at forty-five, after my children left home and I suddenly had free evenings. I joined a club on the river, and the first few months were humbling – I fell in twice. What I love most is the teamwork. In a boat with seven other people, you have to move in perfect time, and when it goes right, it feels like flying. Last year our crew won a race against much younger teams, which nobody expected, least of all us.` },
        { id: "B", name: "George – table tennis", text: `I was looking for something I could do after a knee operation, and my physiotherapist suggested table tennis. I was sceptical, because I thought of it as a game for teenagers in youth clubs. But it's surprisingly fast and tactical, and it's kept me fit without hurting my knee. The local club has members from eight to eighty-five. My only complaint is that the hall is freezing in winter.` },
        { id: "C", name: "Priya – climbing", text: `A friend dragged me to an indoor climbing wall for her birthday, and I was terrified – I'm scared of heights. But I discovered that when you're concentrating on the next hold, you don't think about how high you are. Climbing has given me a confidence I never had before, and it's spread to other areas of my life. I spoke up in a meeting at work last month, which I would never have done a year ago.` },
        { id: "D", name: "Ken – golf", text: `I always thought golf was boring and expensive. Then I retired, and my brother-in-law lent me his old clubs. I'm still not very good, and it is expensive – the club membership costs a fortune. But I love being outside for four hours, walking and chatting. My wife, who never showed any interest in sport, has now started playing too, and we often go round together on Sunday mornings.` }
      ],
      questions: [
        { n: 43, q: "started the sport on medical advice", ans: "B", ex: "Chuyên viên vật lý trị liệu gợi ý." },
        { n: 44, q: "has overcome a fear through the sport", ans: "C", ex: "Sợ độ cao nhưng vẫn leo." },
        { n: 45, q: "achieved an unexpected success", ans: "A", ex: "Thắng đội trẻ hơn – không ai ngờ." },
        { n: 46, q: "complains about the cost", ans: "D", ex: "Phí hội viên rất đắt." },
        { n: 47, q: "mentions that people of very different ages take part", ans: "B", ex: "Hội viên từ 8 đến 85 tuổi." },
        { n: 48, q: "says the sport has changed their behaviour outside sport", ans: "C", ex: "Tự tin phát biểu trong cuộc họp." },
        { n: 49, q: "now does the sport with a family member", ans: "D", ex: "Chơi cùng vợ sáng Chủ nhật." },
        { n: 50, q: "had more free time because of a change in family life", ans: "A", ex: "Con cái rời nhà, có buổi tối rảnh." },
        { n: 51, q: "is unhappy about the conditions at the place where they play", ans: "B", ex: "Hội trường lạnh cóng mùa đông." },
        { n: 52, q: "thought the sport would be dull", ans: "D", ex: "\"I always thought golf was boring\"." }
      ]
    }
  ]
});
