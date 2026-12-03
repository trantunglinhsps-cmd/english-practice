/* FCE Practice AI – nội dung đề luyện (tự soạn theo định dạng Cambridge B2 First Reading & Use of English).
   Khoảng trống trong bài đọc được đánh dấu [[số câu]]. Đoạn văn cách nhau bằng một dòng trống. */
window.FCE_TESTS = [
  {
    id: "t1",
    label: "Đề 1 (Full P1–7)",
    title: "Đề 1 – Reading & Use of English (Part 1–7)",
    examMinutes: 75,
    parts: [
      {
        n: 1, section: "READING", type: "mc-cloze", points: 1,
        heading: "Part 1: Multiple-choice cloze",
        title: "Urban Gardening",
        instructions: "For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap.",
        passage: `Over the last decade, urban gardening has [[1]] from a niche hobby into a global movement. Residents of crowded cities are transforming balconies, rooftops, and abandoned lots into productive green spaces. Not only does growing your own herbs and vegetables [[2]] grocery bills, but it also provides a welcome [[3]] from the stress of fast-paced city life. Community gardens, in particular, play a vital [[4]] in bringing neighbours together. People of all ages share tools, swap seeds, and exchange [[5]] on how to deal with common garden pests. Environmentalists point out that even small patches of greenery help [[6]] air quality and attract essential pollinators such as bees. Although beginners occasionally struggle with limited sunlight or poor soil, most quickly [[7]] that patience and regular care are the real keys to a [[8]] harvest.`,
        questions: [
          { n: 1, opts: ["evolved", "increased", "risen", "climbed"], ans: 0, ex: "evolve from X into Y = phát triển từ… thành…. Các từ còn lại chỉ sự tăng về số lượng, không đi với 'into a movement'." },
          { n: 2, opts: ["shrink", "reduce", "drop", "decline"], ans: 1, ex: "Cần ngoại động từ có tân ngữ 'grocery bills' → reduce. Shrink/drop/decline thường dùng như nội động từ." },
          { n: 3, opts: ["exit", "flight", "escape", "departure"], ans: 2, ex: "Cụm cố định: a welcome escape from sth = một sự giải thoát dễ chịu khỏi điều gì." },
          { n: 4, opts: ["position", "function", "duty", "role"], ans: 3, ex: "Collocation: play a vital role in (doing) sth." },
          { n: 5, opts: ["guidance", "tips", "instructions", "directions"], ans: 1, ex: "exchange tips on how to… = trao đổi mẹo. 'Instructions/directions' là chỉ dẫn chính thức, không 'trao đổi' giữa hàng xóm." },
          { n: 6, opts: ["improve", "rise", "grow", "gain"], ans: 0, ex: "help (to) + V nguyên mẫu + tân ngữ: help improve air quality. 'Rise' là nội động từ." },
          { n: 7, opts: ["study", "teach", "learn", "train"], ans: 2, ex: "learn that… = nhận ra/rút ra rằng… (qua trải nghiệm)." },
          { n: 8, opts: ["winning", "successful", "fortunate", "lucky"], ans: 1, ex: "a successful harvest = một vụ thu hoạch thành công." }
        ]
      },
      {
        n: 2, section: "UOE", type: "open-cloze", points: 1,
        heading: "Part 2: Open cloze",
        title: "The History of Chocolate",
        instructions: "For questions 9–16, read the text below and think of the word which best fits each gap. Use only ONE word in each gap.",
        passage: `Chocolate has been enjoyed [[9]] thousands of years. The ancient peoples of Central America were [[10]] first to grow cacao, and they drank it as a bitter liquid, [[11]] was often flavoured with chilli. It was not [[12]] the sixteenth century that chocolate arrived in Europe, where sugar was added to make it [[13]] attractive to European tastes.

For a long time, chocolate was so expensive that only the rich could afford [[14]]. However, thanks [[15]] new machinery in the nineteenth century, prices fell dramatically, and chocolate became something that almost [[16]] could enjoy.`,
        questions: [
          { n: 9, ans: ["for"], ex: "for + khoảng thời gian (thì hiện tại hoàn thành)." },
          { n: 10, ans: ["the"], ex: "the first to do sth." },
          { n: 11, ans: ["which"], ex: "Mệnh đề quan hệ không xác định sau dấu phẩy → which (không dùng that)." },
          { n: 12, ans: ["until", "till"], ex: "It was not until… that… = mãi đến… thì mới…." },
          { n: 13, ans: ["more"], ex: "So sánh hơn: more attractive." },
          { n: 14, ans: ["it"], ex: "afford + tân ngữ; 'it' thay cho chocolate." },
          { n: 15, ans: ["to"], ex: "thanks to = nhờ có." },
          { n: 16, ans: ["everyone", "everybody", "anyone", "anybody"], ex: "almost everyone = gần như ai cũng…." }
        ]
      },
      {
        n: 3, section: "UOE", type: "word-formation", points: 1,
        heading: "Part 3: Word formation",
        title: "Working from Home",
        instructions: "For questions 17–24, read the text below. Use the word given in capitals to form a word that fits in the gap.",
        passage: `In recent years, remote work has grown enormously in [[17]]. Many employees report greater [[18]] with their jobs, pointing to the [[19]] to organise their own hours and avoid long journeys to the office.

However, working alone every day can feel surprisingly [[20]], and some people find it hard to stay [[21]] without colleagues around them. Experts recommend creating a clear [[22]] between work and home life, for example by using a separate room as an office. [[23]], technology now offers plenty of solutions: video calls and messaging apps make [[24]] with colleagues quick and easy.`,
        questions: [
          { n: 17, stem: "POPULAR", ans: ["popularity"], ex: "Sau giới từ 'in' cần danh từ: popularity." },
          { n: 18, stem: "SATISFY", ans: ["satisfaction"], ex: "greater + danh từ: satisfaction (with sth)." },
          { n: 19, stem: "ABLE", ans: ["ability"], ex: "the ability to do sth." },
          { n: 20, stem: "LONE", ans: ["lonely"], ex: "feel + tính từ: lonely." },
          { n: 21, stem: "MOTIVATE", ans: ["motivated"], ex: "stay + tính từ: motivated (có động lực)." },
          { n: 22, stem: "SEPARATE", ans: ["separation"], ex: "a clear + danh từ: separation between A and B." },
          { n: 23, stem: "FORTUNE", ans: ["fortunately"], ex: "Trạng từ đứng đầu câu, nghĩa tích cực: Fortunately." },
          { n: 24, stem: "COMMUNICATE", ans: ["communication"], ex: "make + tân ngữ (danh từ) + tính từ: make communication easy." }
        ]
      },
      {
        n: 4, section: "UOE", type: "transform", points: 2,
        heading: "Part 4: Key word transformation",
        title: "Key word transformation",
        instructions: "For questions 25–30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between two and five words, including the word given.",
        questions: [
          { n: 25, s1: "I haven't seen my cousin for three years.", key: "LAST", before: "The", after: "my cousin was three years ago.", marks: "last time | i saw", ans: ["last time i saw"], ex: "The last time I saw sb was + thời gian + ago." },
          { n: 26, s1: "It's a pity I didn't study harder for the exam.", key: "WISH", before: "I", after: "harder for the exam.", marks: "wish | i had studied/i'd studied", ans: ["wish i had studied", "wish i'd studied"], ex: "Tiếc nuối về quá khứ: wish + quá khứ hoàn thành." },
          { n: 27, s1: "People say the hotel was built in 1820.", key: "SAID", before: "The hotel", after: "in 1820.", marks: "is said | to have been built", ans: ["is said to have been built"], ex: "Bị động tường thuật: S + is said + to have been + V3 (hành động trong quá khứ)." },
          { n: 28, s1: "Tom didn't come to the party because he was ill.", key: "OWING", before: "Tom didn't come to the party", after: "illness.", marks: "owing to | his", ans: ["owing to his"], ex: "owing to + danh từ/cụm danh từ = because of." },
          { n: 29, s1: "Could you turn down the music, please?", key: "MIND", before: "Would", after: "down the music, please?", marks: "you mind | turning", ans: ["you mind turning"], ex: "Would you mind + V-ing?" },
          { n: 30, s1: "It wasn't necessary for us to bring food, but we did.", key: "NEED", before: "We", after: "food.", marks: "needn't have/need not have | brought", ans: ["needn't have brought", "need not have brought"], ex: "needn't have + V3 = đã làm nhưng hoá ra không cần thiết." }
        ]
      },
      {
        n: 5, section: "READING", type: "mc-reading", points: 2,
        heading: "Part 5: Multiple choice",
        title: "Finding my voice",
        instructions: "You are going to read an extract from an article by a student. For questions 31–36, choose the answer (A, B, C or D) which you think fits best according to the text.",
        passage: `When my English teacher suggested I join the school debating club, I laughed. I was the kind of student who would rather fail a test than put my hand up in class, and the idea of standing in front of an audience arguing about politics or science filled me with horror. But Mrs Patel was persistent. "You think more clearly than anyone in this class," she told me. "You just don't let anyone hear it." Eventually, more to stop her asking than out of any real interest, I agreed to attend a single meeting.

That first evening confirmed all my fears. The other members seemed to know each other well, and they spoke with a confidence that I found almost frightening. When the club captain, a tall boy called Marcus, asked me what I thought about the motion being discussed, my mind went completely blank. I mumbled something about needing more time to think, and he smiled kindly and moved on. I left convinced I would never return.

What changed my mind was, oddly enough, a piece of homework. The following week, we were asked to write an essay on whether school uniforms should be abolished. I found myself filling page after page, enjoying the process of building an argument and anticipating what someone on the other side might say. When Mrs Patel returned it, she had written a single line at the bottom: "Now say this out loud."

So I went back. For the first few weeks I only listened, taking notes on how the best speakers structured their points. I noticed that the ones who impressed me most were not necessarily the loudest. Marcus, for instance, often paused for several seconds before answering a difficult question, and rather than making him seem uncertain, it gave his words more weight. I began to suspect that what I had always considered my weakness – my tendency to think carefully before speaking – might actually be useful.

My first real debate came two months later. I had prepared for days, and my hands were shaking as I stood up. I spoke too quickly at the start, and I lost my place at one point, but something happened halfway through. One of our opponents made a claim I knew was based on outdated figures, and without thinking about my nerves, I challenged it. The room went quiet, and then the judge nodded. We did not win that evening, but walking home I felt something I had never associated with public speaking: excitement.

Three years on, I am the captain of the club. I still get nervous before every debate, and I have accepted that I probably always will. What has changed is how I interpret that feeling. Where once I saw it as a sign that I was not cut out for this, I now see it as evidence that I care about doing well. Every September, I look out for the quiet students at the back of the room, the ones who seem desperate not to be noticed. I know exactly what they are thinking, and I know they are wrong.`,
        questions: [
          { n: 31, q: "Why did the writer agree to attend the debating club for the first time?", opts: ["to get better marks in English", "to overcome a fear of speaking in class", "to stop the teacher from repeating the suggestion", "out of curiosity about the topics discussed"], ans: 2, ex: "Đoạn 1: \"more to stop her asking than out of any real interest\"." },
          { n: 32, q: "What happened during the writer's first evening at the club?", opts: ["Marcus was impatient with the writer.", "The writer was unable to give an opinion.", "The writer disagreed with the motion.", "The other members ignored the writer."], ans: 1, ex: "Đoạn 2: \"my mind went completely blank\" – không nói được ý kiến." },
          { n: 33, q: "What made the writer decide to return to the club?", opts: ["a teacher's comment on a written task", "an argument with classmates about uniforms", "a conversation with Marcus", "a wish to prove the teacher wrong"], ans: 0, ex: "Đoạn 3: lời phê \"Now say this out loud\" trên bài luận." },
          { n: 34, q: "What did the writer notice about Marcus?", opts: ["He was the loudest speaker in the club.", "He found difficult questions hard to answer.", "His pauses made his arguments more convincing.", "He spoke with very little preparation."], ans: 2, ex: "Đoạn 4: việc ngừng lại \"gave his words more weight\"." },
          { n: 35, q: "During the first real debate, the writer", opts: ["forgot about being nervous after spotting a mistake.", "spoke calmly from beginning to end.", "persuaded the judge to award the team victory.", "realised some of the writer's own figures were out of date."], ans: 0, ex: "Đoạn 5: \"without thinking about my nerves, I challenged it\"." },
          { n: 36, q: "In the final paragraph, the writer suggests that", opts: ["the nervousness has finally gone away.", "feeling nervous can be a positive sign.", "quiet students should not be forced to debate.", "being captain is harder than expected."], ans: 1, ex: "Đoạn 6: lo lắng là \"evidence that I care about doing well\"." }
        ]
      },
      {
        n: 6, section: "READING", type: "gapped", points: 2,
        heading: "Part 6: Gapped text",
        title: "Into the Sand",
        subtitle: "Ultra-runner Leo Hartmann describes what it takes to complete one of the world's toughest footraces: 250 kilometres across the desert in six days.",
        instructions: "You are going to read an article about a desert race. Six sentences have been removed from the article. Choose from the sentences A–G the one which fits each gap (37–42). There is one extra sentence which you do not need to use.",
        passage: `The first thing that hits you is the heat. Even at seven in the morning, when the race starts each day, the temperature is already well above thirty degrees. By midday it can reach fifty. [[37]] Runners carry everything they need for the week on their backs – food, a sleeping bag, emergency equipment – and are given only a fixed amount of water at each checkpoint.

I first heard about the race eight years ago, from a colleague who had taken part. [[38]] At the time I had never run further than ten kilometres, and the idea of crossing a desert on foot seemed ridiculous. But the image stayed in my mind, and a year later I signed up for my first marathon.

Training for a desert race is not simply a matter of running long distances. [[39]] I spent months running with a heavy pack, and even trained in a heated room at a local sports centre so that my body would get used to the conditions. Mental preparation is just as important. Many runners who are physically capable of finishing drop out because they cannot cope with the loneliness.

On the third day of my first attempt, I nearly became one of them. [[40]] My feet were covered in blisters, I had fallen behind my planned schedule, and for several hours I hadn't seen another competitor. I sat down on a rock and seriously considered pressing the emergency button on my tracker.

What stopped me was a small thing. [[41]] Then he handed me a handful of salted nuts, said "See you at the finish," and kept going. I have no idea why that simple gesture made such a difference, but I got up and walked to the next checkpoint.

I have now completed the race four times. People often ask me why I keep going back, given how much I suffer. [[42]] Out there, life becomes very simple: you eat, you drink, you move forward. Everything else disappears, and I find a kind of peace I have never experienced anywhere else.`,
        sentences: {
          A: "An older runner I had never met before stopped beside me and asked if I was all right.",
          B: "You also need to prepare your body for the weight and the temperature.",
          C: "The honest answer is that the suffering is part of what I love.",
          D: "She showed me photographs of a line of tiny figures crossing enormous orange dunes.",
          E: "It was not the physical pain that got to me so much as the sense of being completely alone.",
          F: "Many runners say that the night stages are the most beautiful part of the race.",
          G: "On top of that, competitors must be almost entirely self-sufficient."
        },
        questions: [
          { n: 37, ans: "G", ex: "\"On top of that\" nối tiếp khó khăn về nhiệt độ; câu sau giải thích \"self-sufficient\" (tự mang mọi thứ)." },
          { n: 38, ans: "D", ex: "\"She\" = the colleague; \"the image\" ở câu sau chỉ những bức ảnh." },
          { n: 39, ans: "B", ex: "\"also … weight and temperature\" → câu sau: chạy với balo nặng và tập trong phòng nóng." },
          { n: 40, ans: "E", ex: "\"one of them\" = những người bỏ cuộc vì cô đơn; câu sau: nhiều giờ không thấy ai." },
          { n: 41, ans: "A", ex: "\"Then he handed me…\" – \"he\" là người chạy lớn tuổi." },
          { n: 42, ans: "C", ex: "Trả lời câu hỏi \"why I keep going back\"." }
        ]
      },
      {
        n: 7, section: "READING", type: "matching", points: 1,
        heading: "Part 7: Multiple matching",
        title: "Learning an instrument as an adult",
        instructions: "You are going to read an article in which four adults talk about learning a musical instrument. For questions 43–52, choose from the people (A–D). The people may be chosen more than once.",
        people: [
          { id: "A", name: "Rosa – cello", text: `I always regretted giving up the piano as a child, so when I retired I decided to try the cello. My first teacher was very strict and focused entirely on technique, which almost put me off completely. After six months I switched to a teacher who let me play pieces I actually liked, even if they were simplified versions, and my enthusiasm came back immediately. I practise for about forty minutes every morning, before the rest of the house wakes up. My neighbours have been remarkably patient, although one did once ask whether I was in pain!` },
          { id: "B", name: "Tomasz – drums", text: `I took up the drums at thirty-five, mainly as a way of dealing with stress from work. I didn't want lessons at first – I thought I could learn everything from online videos. That worked for a while, but I developed some bad habits that took months to correct once I finally found a teacher. Now I play in a band with three friends from work. We're not very good, but we perform at a local café once a month and it's the highlight of my week. Playing with others has taught me far more than practising alone ever did.` },
          { id: "C", name: "Aiko – guitar", text: `My children were learning guitar at school, and I wanted to be able to help them, so I started at the same time. It's been fascinating to compare our progress. They pick up new songs much faster than I do, but I understand the theory behind what we're playing better than they do, so we help each other. The hardest thing for me has been finding time. Between work and family, I often only manage to practise at weekends, and I can feel the difference when I don't play for a few days.` },
          { id: "D", name: "Ben – violin", text: `Everyone told me the violin was the worst instrument to start as an adult, and for the first year I thought they were right. The sound I produced was terrible, and I was embarrassed to practise when anyone could hear. What kept me going was setting myself small, specific goals – playing one scale perfectly, or getting through a short piece without stopping. Recording myself every month was also useful, because it was the only way I could see that I was improving. Last spring I played in public for the first time, at a friend's wedding, which I would never have imagined possible.` }
        ],
        questions: [
          { n: 43, q: "initially tried to learn without a teacher", ans: "B", ex: "\"I didn't want lessons at first… online videos\"." },
          { n: 44, q: "found that a change of teacher renewed their interest", ans: "A", ex: "\"switched to a teacher… my enthusiasm came back\"." },
          { n: 45, q: "learns alongside members of their family", ans: "C", ex: "\"My children were learning guitar… I started at the same time\"." },
          { n: 46, q: "was warned that their choice of instrument would be difficult", ans: "D", ex: "\"Everyone told me the violin was the worst instrument to start\"." },
          { n: 47, q: "has received a comment about the noise they make", ans: "A", ex: "Hàng xóm hỏi \"whether I was in pain\"." },
          { n: 48, q: "struggles to practise regularly", ans: "C", ex: "\"The hardest thing… finding time… only at weekends\"." },
          { n: 49, q: "used recordings to track their progress", ans: "D", ex: "\"Recording myself every month\"." },
          { n: 50, q: "started playing to cope with pressure from their job", ans: "B", ex: "\"a way of dealing with stress from work\"." },
          { n: 51, q: "felt self-conscious about others hearing them play", ans: "D", ex: "\"embarrassed to practise when anyone could hear\"." },
          { n: 52, q: "believes playing with other people is more beneficial than practising alone", ans: "B", ex: "\"Playing with others has taught me far more…\"." }
        ]
      }
    ]
  },

  {
    id: "t2",
    label: "Đề 2 (P1–4)",
    title: "Đề 2 – Use of English (Part 1–4)",
    examMinutes: 45,
    parts: [
      {
        n: 1, section: "READING", type: "mc-cloze", points: 1,
        heading: "Part 1: Multiple-choice cloze",
        title: "The Power of Sleep",
        instructions: "For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap.",
        passage: `Most adults need between seven and nine hours of sleep a night, yet many people try to [[1]] by on far less. Scientists warn that this can [[2]] a serious effect on concentration and mood, and over time it may [[3]] to health problems such as heart disease.

One common cause of poor sleep is technology. The blue light from phones and tablets [[4]] with the hormones that tell our bodies it is time to rest, so it is a good idea to [[5]] a habit of reading a paper book instead. Keeping to a regular sleep [[6]] also helps, even at weekends, when it is [[7]] to stay in bed until noon. Small changes like these can make a big [[8]] to how we feel during the day.`,
        questions: [
          { n: 1, opts: ["go", "get", "make", "come"], ans: 1, ex: "get by (on sth) = xoay xở, sống được với (ít ỏi)." },
          { n: 2, opts: ["make", "do", "have", "take"], ans: 2, ex: "have an effect on sth." },
          { n: 3, opts: ["cause", "result", "bring", "lead"], ans: 3, ex: "lead to sth. (result in, cause sth – không đi với 'to')." },
          { n: 4, opts: ["interferes", "disturbs", "prevents", "stops"], ans: 0, ex: "interfere with sth = cản trở. Chỉ 'interfere' đi với 'with'." },
          { n: 5, opts: ["do", "make", "take", "keep"], ans: 1, ex: "make a habit of (doing) sth." },
          { n: 6, opts: ["diary", "plan", "schedule", "programme"], ans: 2, ex: "a regular sleep schedule = lịch ngủ đều đặn." },
          { n: 7, opts: ["attractive", "tempting", "appealing", "inviting"], ans: 1, ex: "It is tempting to do sth = thật dễ bị cám dỗ làm gì." },
          { n: 8, opts: ["change", "effect", "impact", "difference"], ans: 3, ex: "make a (big) difference to sth." }
        ]
      },
      {
        n: 2, section: "UOE", type: "open-cloze", points: 1,
        heading: "Part 2: Open cloze",
        title: "Volunteering Abroad",
        instructions: "For questions 9–16, read the text below and think of the word which best fits each gap. Use only ONE word in each gap.",
        passage: `More and more young people are choosing to spend a gap year volunteering abroad. [[9]] the experience can be extremely rewarding, it is important to choose carefully. Some organisations charge high fees but give very [[10]] back to local communities. Before signing up, find out exactly [[11]] your money will be spent, and ask former volunteers [[12]] they would recommend the programme.

Most importantly, think about what skills you can offer. Teaching, for [[13]], requires patience and a good level of English, [[14]] building projects may need physical strength. If you do your research, you are [[15]] likely to have an unforgettable experience that will stay with you for the [[16]] of your life.`,
        questions: [
          { n: 9, ans: ["although", "while", "whilst", "though"], ex: "Liên từ nhượng bộ đầu câu: Although/While…, …." },
          { n: 10, ans: ["little"], ex: "very little + danh từ không đếm được (ngụ ý: rất ít)." },
          { n: 11, ans: ["how", "where"], ex: "find out how/where your money will be spent." },
          { n: 12, ans: ["whether", "if"], ex: "ask sb whether/if… (câu hỏi Yes/No gián tiếp)." },
          { n: 13, ans: ["example", "instance"], ex: "for example / for instance." },
          { n: 14, ans: ["while", "whereas", "whilst"], ex: "Liên từ đối lập hai vế: while/whereas." },
          { n: 15, ans: ["more"], ex: "be more likely to do sth." },
          { n: 16, ans: ["rest"], ex: "for the rest of your life." }
        ]
      },
      {
        n: 3, section: "UOE", type: "word-formation", points: 1,
        heading: "Part 3: Word formation",
        title: "The Rise of Electric Cars",
        instructions: "For questions 17–24, read the text below. Use the word given in capitals to form a word that fits in the gap.",
        passage: `Sales of electric cars have risen [[17]] quickly over the past five years. For many buyers, the main [[18]] is the dramatic [[19]] in running costs, since electricity is much cheaper than petrol. Electric cars are also far less [[20]], which makes city streets more pleasant.

Critics point out, however, that the [[21]] of batteries has an environmental impact that is often [[22]]. In addition, charging points remain [[23]] in many rural areas. To encourage drivers to make the switch, several governments now offer [[24]] incentives such as tax reductions.`,
        questions: [
          { n: 17, stem: "EXPECT", ans: ["unexpectedly"], ex: "Trạng từ bổ nghĩa 'quickly', nghĩa phủ định: unexpectedly." },
          { n: 18, stem: "ATTRACT", ans: ["attraction"], ex: "the main + danh từ: attraction." },
          { n: 19, stem: "REDUCE", ans: ["reduction"], ex: "a dramatic reduction in sth." },
          { n: 20, stem: "NOISE", ans: ["noisy"], ex: "far less + tính từ: noisy." },
          { n: 21, stem: "PRODUCE", ans: ["production"], ex: "the production of batteries." },
          { n: 22, stem: "ESTIMATE", ans: ["underestimated"], ex: "Ngữ cảnh phê phán: bị đánh giá thấp → underestimated." },
          { n: 23, stem: "SUFFICIENT", ans: ["insufficient"], ex: "Nghĩa phủ định (không đủ): insufficient." },
          { n: 24, stem: "FINANCE", ans: ["financial"], ex: "Tính từ trước danh từ: financial incentives." }
        ]
      },
      {
        n: 4, section: "UOE", type: "transform", points: 2,
        heading: "Part 4: Key word transformation",
        title: "Key word transformation",
        instructions: "For questions 25–30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between two and five words, including the word given.",
        questions: [
          { n: 25, s1: "I'm sure she forgot about the meeting.", key: "MUST", before: "She", after: "about the meeting.", marks: "must have | forgotten", ans: ["must have forgotten"], ex: "Suy đoán chắc chắn về quá khứ: must have + V3." },
          { n: 26, s1: "The film was so boring that we left early.", key: "SUCH", before: "It was", after: "that we left early.", marks: "such a | boring film", ans: ["such a boring film"], ex: "such + a + adj + N + that…." },
          { n: 27, s1: "Somebody stole Maria's bike last night.", key: "HAD", before: "Maria", after: "last night.", marks: "had her bike | stolen", ans: ["had her bike stolen"], ex: "have sth done (gặp phải việc gì do người khác gây ra)." },
          { n: 28, s1: "\"Don't touch the paintings,\" the guard told us.", key: "NOT", before: "The guard told", after: "the paintings.", marks: "us | not to touch", ans: ["us not to touch"], ex: "Câu mệnh lệnh phủ định gián tiếp: tell sb not to do sth." },
          { n: 29, s1: "I'd prefer to stay at home tonight.", key: "RATHER", before: "I", after: "at home tonight.", marks: "would rather/'d rather | stay", ans: ["would rather stay", "'d rather stay"], ex: "would rather + V nguyên mẫu." },
          { n: 30, s1: "He started playing the guitar ten years ago.", key: "BEEN", before: "He", after: "the guitar for ten years.", marks: "has been/'s been | playing", ans: ["has been playing", "'s been playing"], ex: "Hiện tại hoàn thành tiếp diễn + for + khoảng thời gian." }
        ]
      }
    ]
  },

  {
    id: "t3",
    label: "Đề 3 (P1–4)",
    title: "Đề 3 – Use of English (Part 1–4)",
    examMinutes: 45,
    parts: [
      {
        n: 1, section: "READING", type: "mc-cloze", points: 1,
        heading: "Part 1: Multiple-choice cloze",
        title: "Museums in the Digital Age",
        instructions: "For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap.",
        passage: `Museums around the world are finding new ways to [[1]] visitors. Many now [[2]] virtual tours, allowing people to explore collections without [[3]] their homes. Inside the buildings, interactive screens have [[4]] the place of traditional printed labels.

Children who once paid little [[5]] to glass cases full of old objects now happily [[6]] hours on hands-on activities. Some critics [[7]] that technology distracts visitors from the objects themselves, but most curators believe the benefits far [[8]] the drawbacks.`,
        questions: [
          { n: 1, opts: ["pull", "attract", "drag", "tempt"], ans: 1, ex: "attract visitors = thu hút khách tham quan." },
          { n: 2, opts: ["give", "present", "offer", "supply"], ans: 2, ex: "offer virtual tours = cung cấp (dịch vụ) tham quan ảo." },
          { n: 3, opts: ["leaving", "departing", "exiting", "quitting"], ans: 0, ex: "leave home (ngoại động từ). Depart thường đi với 'from'." },
          { n: 4, opts: ["made", "got", "held", "taken"], ans: 3, ex: "take the place of sth = thay thế." },
          { n: 5, opts: ["notice", "attention", "interest", "regard"], ans: 1, ex: "pay attention to sth." },
          { n: 6, opts: ["pass", "use", "spend", "take"], ans: 2, ex: "spend time on sth / (in) doing sth." },
          { n: 7, opts: ["argue", "discuss", "debate", "dispute"], ans: 0, ex: "argue that… = lập luận rằng…. Discuss/debate không đi với mệnh đề 'that'." },
          { n: 8, opts: ["exceed", "overcome", "outnumber", "outweigh"], ans: 3, ex: "the benefits outweigh the drawbacks = lợi nhiều hơn hại." }
        ]
      },
      {
        n: 2, section: "UOE", type: "open-cloze", points: 1,
        heading: "Part 2: Open cloze",
        title: "Why Do Cats Purr?",
        instructions: "For questions 9–16, read the text below and think of the word which best fits each gap. Use only ONE word in each gap.",
        passage: `Most cat owners are familiar [[9]] the gentle sound of purring. For a long time, people assumed that cats purr only [[10]] they are happy. In fact, cats purr when they are frightened or in pain [[11]] well, so the sound probably has more than one purpose.

Some scientists believe purring may [[12]] cats heal themselves. The vibrations, [[13]] are produced at a particular frequency, are thought to strengthen bones. [[14]] this is true, it could explain why cats recover so quickly from injuries. Whatever the reason, the sound certainly has a calming effect [[15]] humans too: many owners say that stroking a purring cat is one of the best ways [[16]] relax after a stressful day.`,
        questions: [
          { n: 9, ans: ["with"], ex: "be familiar with sth." },
          { n: 10, ans: ["when", "if"], ex: "only when… = chỉ khi…." },
          { n: 11, ans: ["as"], ex: "as well = cũng." },
          { n: 12, ans: ["help"], ex: "help sb (to) do sth." },
          { n: 13, ans: ["which"], ex: "Mệnh đề quan hệ không xác định (giữa hai dấu phẩy) → which." },
          { n: 14, ans: ["if"], ex: "If this is true, … (câu điều kiện loại 1)." },
          { n: 15, ans: ["on"], ex: "have an effect on sb/sth." },
          { n: 16, ans: ["to"], ex: "the best way to do sth." }
        ]
      },
      {
        n: 3, section: "UOE", type: "word-formation", points: 1,
        heading: "Part 3: Word formation",
        title: "Learning a Language",
        instructions: "For questions 17–24, read the text below. Use the word given in capitals to form a word that fits in the gap.",
        passage: `Learning a new language is a [[17]] task, but the benefits are enormous. A good [[18]] of another language can open doors at work and makes travel far more [[19]]. Research even suggests that it may delay memory [[20]] in old age.

Many learners give up because progress seems [[21]] slow. The key to success is [[22]]: ten minutes of daily practice is more [[23]] than an occasional long study session. And don't worry about making mistakes – they are completely [[24]], and every learner makes them.`,
        questions: [
          { n: 17, stem: "CHALLENGE", ans: ["challenging"], ex: "a + tính từ + danh từ: a challenging task." },
          { n: 18, stem: "KNOW", ans: ["knowledge"], ex: "a good knowledge of sth." },
          { n: 19, stem: "ENJOY", ans: ["enjoyable"], ex: "more + tính từ: enjoyable." },
          { n: 20, stem: "LOSE", ans: ["loss"], ex: "memory loss = suy giảm trí nhớ (danh từ ghép)." },
          { n: 21, stem: "BEAR", ans: ["unbearably"], ex: "Trạng từ bổ nghĩa 'slow': unbearably (chậm không chịu nổi)." },
          { n: 22, stem: "CONSISTENT", ans: ["consistency"], ex: "is + danh từ: consistency (sự đều đặn)." },
          { n: 23, stem: "EFFECT", ans: ["effective"], ex: "more + tính từ: effective." },
          { n: 24, stem: "AVOID", ans: ["unavoidable"], ex: "Nghĩa: không thể tránh khỏi → unavoidable." }
        ]
      },
      {
        n: 4, section: "UOE", type: "transform", points: 2,
        heading: "Part 4: Key word transformation",
        title: "Key word transformation",
        instructions: "For questions 25–30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between two and five words, including the word given.",
        questions: [
          { n: 25, s1: "It's not worth repairing this old printer.", key: "POINT", before: "There's", after: "this old printer.", marks: "no point/no point in | repairing", ans: ["no point repairing", "no point in repairing"], ex: "There's no point (in) + V-ing." },
          { n: 26, s1: "Despite the rain, the match continued.", key: "EVEN", before: "The match continued", after: "raining.", marks: "even though | it was", ans: ["even though it was"], ex: "even though + mệnh đề (S + V)." },
          { n: 27, s1: "I've never been to Paris before.", key: "FIRST", before: "This is", after: "been to Paris.", marks: "the first time | i have/i've", ans: ["the first time i have", "the first time i've"], ex: "This is the first time + S + have + V3." },
          { n: 28, s1: "Please don't tell anyone about this.", key: "KEEP", before: "Please", after: "yourself.", marks: "keep this/keep it | to", ans: ["keep this to", "keep it to"], ex: "keep sth to yourself = giữ bí mật." },
          { n: 29, s1: "It would be a good idea for you to book tickets in advance.", key: "BETTER", before: "You", after: "tickets in advance.", marks: "had better/'d better | book", ans: ["had better book", "'d better book"], ex: "had better + V nguyên mẫu." },
          { n: 30, s1: "The exam was easier than I expected.", key: "AS", before: "The exam was", after: "I expected.", marks: "not as/not so | difficult as/hard as", ans: ["not as difficult as", "not as hard as", "not so difficult as", "not so hard as"], ex: "not as + adj + as = không… bằng." }
        ]
      }
    ]
  }
];
