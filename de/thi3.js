/* Đề thi thử 3 – chỉ dùng trong mục Thi thử. Kiểm tra lại từ vựng, ngữ pháp đã luyện nhưng tình huống mới. */
window.FCE_TESTS.push({
  id: "x3",
  use: "exam",
  label: "Đề thi 3 (Thi thử)",
  title: "Đề thi 3 – Reading & Use of English (Part 1–7)",
  examMinutes: 75,
  parts: [
    {
      n: 1, section: "READING", type: "mc-cloze", points: 1,
      heading: "Part 1: Multiple-choice cloze",
      title: "Tiny Homes, Big Ideas",
      instructions: "For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap.",
      passage: `In many cities, the cost of housing has risen so quickly that young people can no longer [[1]] to buy a home. As a result, a growing number are choosing to live in so-called "tiny homes" – houses of less than thirty square metres, often built on wheels.

Supporters of the tiny-home movement say that living in a small space forces you to think carefully about what you really need. With no room for unnecessary possessions, owners often find that they spend less money and feel less stressed. Many also [[2]] the fact that tiny homes use far less energy than ordinary houses, which [[3]] them a more environmentally friendly choice.

However, tiny homes are not without their problems. In many countries, planning rules make it difficult to find somewhere legal to [[4]] them. Some owners have been forced to move several times after neighbours complained. Living in such a small space can also put a [[5]] on relationships, especially for couples or families with children.

Despite these difficulties, interest continues to grow. Several towns have now [[6]] aside land specifically for tiny-home communities, where residents share gardens, laundry facilities and even tools. For many, the [[7]] of living simply, close to nature and among like-minded people, more than [[8]] up for the lack of space.`,
      questions: [
        { n: 1, opts: ["afford", "manage", "pay", "spend"], ans: 0, ex: "can no longer afford to buy = không còn đủ tiền mua." },
        { n: 2, opts: ["appreciate", "approve", "agree", "object"], ans: 0, ex: "appreciate the fact that… = đánh giá cao việc…. Approve cần 'of', agree cần 'with', object cần 'to'." },
        { n: 3, opts: ["makes", "does", "gets", "turns"], ans: 0, ex: "make sth + adj/noun: makes them a more… choice." },
        { n: 4, opts: ["park", "stand", "stop", "rest"], ans: 0, ex: "park a (house on wheels) = đỗ, đặt." },
        { n: 5, opts: ["strain", "weight", "pressure", "load"], ans: 0, ex: "put a strain on relationships = gây căng thẳng cho các mối quan hệ. ('put pressure on' không dùng mạo từ 'a' thông thường.)" },
        { n: 6, opts: ["set", "put", "laid", "kept"], ans: 0, ex: "set aside = dành riêng." },
        { n: 7, opts: ["benefits", "profits", "earnings", "incomes"], ans: 0, ex: "the benefits of living simply = lợi ích của lối sống giản dị. Profits/earnings/incomes chỉ tiền bạc." },
        { n: 8, opts: ["make", "take", "keep", "put"], ans: 0, ex: "make up for = bù đắp cho (chủ ngữ số nhiều 'the benefits')." }
      ]
    },
    {
      n: 2, section: "UOE", type: "open-cloze", points: 1,
      heading: "Part 2: Open cloze",
      title: "The Science of Smiling",
      instructions: "For questions 9–16, read the text below and think of the word which best fits each gap. Use only ONE word in each gap.",
      passage: `We usually think that we smile because we are happy. But some scientists believe that the opposite may also be true: smiling can actually make [[9]] feel happier. In one famous experiment, volunteers were asked to hold a pencil between their teeth, [[10]] forced their faces into a smile. Those who did so rated cartoons as funnier than those [[11]] held the pencil in their lips.

Smiling also affects the people around us. Studies have shown that it is very difficult [[12]] to smile back when someone smiles at us. This may be [[13]] humans are social animals, and copying other people's expressions helps us to understand how they feel.

Not all smiles are the same, [[14]]. A genuine smile involves the muscles around the eyes as well as the mouth, [[15]] a polite or false smile usually involves only the mouth. Most people can tell the difference instantly, even if they are not aware of how they do it. So next time you are feeling low, try smiling – even if you do not feel like it. You may be surprised at how much [[16]] you feel.`,
      questions: [
        { n: 9, ans: ["us", "you", "people"], ex: "make us feel happier." },
        { n: 10, ans: ["which"], ex: "which = điều đó (mệnh đề quan hệ chỉ cả hành động)." },
        { n: 11, ans: ["who", "that"], ex: "those who… = những người mà…." },
        { n: 12, ans: ["not"], ex: "difficult not to smile back = khó mà không cười lại." },
        { n: 13, ans: ["because"], ex: "This may be because… = có thể là vì…." },
        { n: 14, ans: ["however", "though"], ex: "however/though cuối câu – chỉ sự đối lập." },
        { n: 15, ans: ["while", "whereas", "whilst"], ex: "Liên từ đối lập." },
        { n: 16, ans: ["better"], ex: "how much better you feel." }
      ]
    },
    {
      n: 3, section: "UOE", type: "word-formation", points: 1,
      heading: "Part 3: Word formation",
      title: "Robots in the Kitchen",
      instructions: "For questions 17–24, read the text below. Use the word given in capitals to form a word that fits in the gap.",
      passage: `Not long ago, the idea of a robot cooking your dinner belonged to science fiction. Today, a number of restaurants around the world have [[17]] introduced robot chefs. These machines can make burgers, pizzas and even complicated noodle dishes with remarkable speed and [[18]].

Restaurant owners say robots offer several advantages. They never get tired, they always follow the recipe exactly and they reduce the risk of accidents in busy kitchens. Some customers also find watching a robot at work [[19]] entertaining.

However, many people are [[20]] about the idea. Critics argue that cooking is an art, and that robots lack the [[21]] of a human chef, who can taste food and adjust it. There are also concerns about [[22]], since kitchen jobs are an important source of work for many people, particularly the young.

Supporters reply that robots will take over only the most [[23]] tasks, such as chopping vegetables, leaving human chefs free to concentrate on more creative work. Whether diners will accept food prepared by machines, however, remains [[24]].`,
      questions: [
        { n: 17, stem: "SUCCESS", ans: ["successfully"], ex: "have successfully introduced." },
        { n: 18, stem: "ACCURATE", ans: ["accuracy"], ex: "speed and accuracy = tốc độ và độ chính xác." },
        { n: 19, stem: "SURPRISE", ans: ["surprisingly"], ex: "Trạng từ bổ nghĩa cho 'entertaining'." },
        { n: 20, stem: "ENTHUSIASM", ans: ["unenthusiastic"], ex: "Ngữ cảnh 'However' – không hào hứng." },
        { n: 21, stem: "CREATE", ans: ["creativity"], ex: "lack the creativity = thiếu sự sáng tạo." },
        { n: 22, stem: "EMPLOY", ans: ["unemployment", "employment"], ex: "concerns about unemployment = lo ngại thất nghiệp (cũng chấp nhận 'employment')." },
        { n: 23, stem: "REPEAT", ans: ["repetitive"], ex: "the most repetitive tasks = những việc lặp đi lặp lại nhất." },
        { n: 24, stem: "CERTAIN", ans: ["uncertain"], ex: "remains uncertain = vẫn chưa chắc chắn." }
      ]
    },
    {
      n: 4, section: "UOE", type: "transform", points: 2,
      heading: "Part 4: Key word transformation",
      title: "Key word transformation",
      instructions: "For questions 25–30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between two and five words, including the word given.",
      questions: [
        { n: 25, s1: "It took us three hours to clean the house.", key: "SPENT", before: "We", after: "the house.", marks: "spent three hours | cleaning", ans: ["spent three hours cleaning", "spent 3 hours cleaning"], ex: "spend time + V-ing." },
        { n: 26, s1: "This is the best meal I've ever eaten.", key: "NEVER", before: "I", after: "a better meal.", marks: "have never/'ve never | eaten/had", ans: ["have never eaten", "'ve never eaten", "have never had", "'ve never had"], ex: "So sánh nhất ↔ never + so sánh hơn." },
        { n: 27, s1: "\"Don't forget to lock the door,\" Mum said to me.", key: "REMINDED", before: "Mum", after: "the door.", marks: "reminded me | to lock", ans: ["reminded me to lock"], ex: "remind sb to do sth." },
        { n: 28, s1: "They didn't win because they didn't train hard enough.", key: "WOULD", before: "If they had trained harder, they", after: ".", marks: "would have | won", ans: ["would have won"], ex: "Điều kiện loại 3: would have + V3." },
        { n: 29, s1: "The museum was so crowded that we couldn't see anything.", key: "TOO", before: "The museum was", after: "us to see anything.", marks: "too crowded | for", ans: ["too crowded for"], ex: "too + adj + for sb + to do." },
        { n: 30, s1: "I'm not used to working at night.", key: "ACCUSTOMED", before: "I", after: "at night.", marks: "am not/'m not | accustomed to working", ans: ["am not accustomed to working", "'m not accustomed to working"], ex: "be accustomed to + V-ing." }
      ]
    },
    {
      n: 5, section: "READING", type: "mc-reading", points: 2,
      heading: "Part 5: Multiple choice",
      title: "A summer on the farm",
      instructions: "You are going to read an article by a woman who spent a summer working on an organic farm. For questions 31–36, choose the answer (A, B, C or D) which you think fits best according to the text.",
      passage: `I had never been up before sunrise unless I was catching a plane. So when the farmer, a tall, quiet man called Henrik, told me on my first evening that work started at five, I assumed he was joking. He was not. At ten past five the next morning, he knocked on my door with a cup of coffee and a pair of rubber boots two sizes too big.

I had come to the farm through a scheme that matches volunteers with organic farms around the world. You work five hours a day in exchange for food and a bed. I was twenty-six, had just left a job in advertising that I hated, and wanted, in a vague way that I could not have explained to anyone, to do something real with my hands.

The first week was humbling. I discovered that I could not tell a weed from a carrot seedling, that I was terrified of the goats and that my back, after an hour of bending over vegetable beds, would simply refuse to straighten. Henrik said almost nothing. He would show me a task once, watch me do it badly, and then show me again, with no sign of impatience. I found his silence unsettling at first. Later, I came to see it as a kind of respect.

The other volunteers were an unlikely group: a retired Japanese engineer, two German students and a Canadian nurse taking a year off. In the evenings, we cooked together using whatever the farm had produced that day and argued, in four different accents, about everything from politics to the best way to make bread. Without phones – there was almost no signal – conversation became the main entertainment.

By the end of the summer, I could milk a goat, plant a field of potatoes and drive a tractor, badly. More importantly, I had learned something about patience. Nothing on a farm happens quickly. You plant something and wait, and no amount of worrying makes it grow faster. For someone who had spent years chasing deadlines, this was a revelation.

I did not become a farmer. I went back to the city and found a job with a charity, which suits me far better than advertising ever did. But I still grow tomatoes on my balcony, and every time I pick one, I think of Henrik, silently handing me those enormous boots.`,
      questions: [
        { n: 31, q: "What did the writer think when Henrik mentioned the starting time?", opts: ["that it was too early for her", "that he was not serious", "that she would need an alarm", "that he was testing her"], ans: 1, ex: "\"I assumed he was joking\"." },
        { n: 32, q: "Why had the writer gone to the farm?", opts: ["to learn about organic farming for a new job", "to save money", "to do practical work after leaving a job she disliked", "to improve her language skills"], ans: 2, ex: "Bỏ việc quảng cáo, muốn làm việc thực tế bằng tay." },
        { n: 33, q: "How did the writer's feelings about Henrik's silence change?", opts: ["She found it rude and later annoying.", "She found it strange at first but later valued it.", "She never got used to it.", "She asked him to explain more."], ans: 1, ex: "Lúc đầu thấy bất an, sau thấy đó là sự tôn trọng." },
        { n: 34, q: "What does the writer say about the evenings on the farm?", opts: ["They were usually quiet and lonely.", "The volunteers spent them on their phones.", "Lively discussion was the main entertainment.", "She preferred to spend them alone."], ans: 2, ex: "Không có sóng, trò chuyện là giải trí chính." },
        { n: 35, q: "What does \"a revelation\" suggest about the writer's experience of patience?", opts: ["It was a surprising and important discovery.", "It was something she already knew.", "It was difficult to accept.", "It made her feel anxious."], ans: 0, ex: "Một khám phá bất ngờ và quan trọng với người quen chạy theo deadline." },
        { n: 36, q: "What does the final paragraph show?", opts: ["The writer regrets not becoming a farmer.", "The experience has had a lasting effect on the writer.", "The writer has returned to advertising.", "The writer is planning to visit Henrik again."], ans: 1, ex: "Vẫn trồng cà chua, vẫn nhớ Henrik – ảnh hưởng lâu dài." }
      ]
    },
    {
      n: 6, section: "READING", type: "gapped", points: 2,
      heading: "Part 6: Gapped text",
      title: "The Mountain Library",
      subtitle: "High in the mountains, a donkey carries books to children in remote villages. Writer Paula Reyes joined the journey.",
      instructions: "You are going to read an article about a travelling library. Six sentences have been removed from the article. Choose from the sentences A–G the one which fits each gap (37–42). There is one extra sentence which you do not need to use.",
      passage: `The donkey's name is Bruno, and he knows the way better than anyone. Every Saturday morning, he sets off from a small town at the foot of the mountains, carrying two large wooden boxes full of books. [[37]] Walking beside him is Luis Ramos, a primary school teacher who started the project fifteen years ago.

"When I began teaching here, I noticed that many of my pupils had never owned a book," Luis explains. [[38]] "So I decided that if the children couldn't come to the books, the books would go to the children."

The journey is not easy. The path is steep and rocky, and in places it is barely wide enough for Bruno. [[39]] Luis has never once cancelled a trip, even in heavy rain.

When we arrive at the first village, a crowd of children is already waiting. [[40]] Some of them have walked for an hour to be there. They return the books they borrowed the previous week and spend a long time choosing new ones.

Luis also reads stories aloud, and the children listen in complete silence. [[41]] For many of them, this is the only time anyone reads to them, as their parents work long hours in the fields and some cannot read themselves.

Over the years, the project has grown. Volunteers from the town now help to raise money for new books, and a publisher sends boxes of donations every Christmas. [[42]] "These children are just as clever as children anywhere else," says Luis. "They simply need the chance."`,
      sentences: {
        A: "Their families lived too far from town to visit the library.",
        B: "Several of Luis's former pupils have gone on to university.",
        C: "Inside are more than three hundred books for children of all ages.",
        D: "Bruno himself is now fifteen years old.",
        E: "They shout Bruno's name and run to meet him.",
        F: "Even the youngest ones, who cannot yet read, sit still and stare at the pictures.",
        G: "The round trip takes the whole day."
      },
      questions: [
        { n: 37, ans: "C", ex: "Hai thùng gỗ đầy sách – bên trong có hơn 300 cuốn." },
        { n: 38, ans: "A", ex: "Học sinh chưa từng có sách – nhà quá xa thư viện; câu sau 'couldn't come to the books'." },
        { n: 39, ans: "G", ex: "Hành trình vất vả – đi về mất cả ngày; câu sau: chưa từng huỷ chuyến." },
        { n: 40, ans: "E", ex: "Trẻ em chờ sẵn, gọi tên Bruno và chạy ra đón." },
        { n: 41, ans: "F", ex: "Trẻ nghe im lặng – kể cả bé chưa biết đọc cũng ngồi yên nhìn tranh." },
        { n: 42, ans: "B", ex: "Kết quả dự án: học trò cũ vào đại học; câu sau 'just as clever'." }
      ]
    },
    {
      n: 7, section: "READING", type: "matching", points: 1,
      heading: "Part 7: Multiple matching",
      title: "The best advice I ever received",
      instructions: "You are going to read an article in which four people describe the best piece of advice they have been given. For questions 43–52, choose from the people (A–D). The people may be chosen more than once.",
      people: [
        { id: "A", name: "Maria", text: `When I started my first job, my manager told me, "Never be afraid to say you don't know something." I was terrified of looking stupid, so I'd nod along in meetings without understanding half of what was said. Following her advice was hard at first, but I soon realised that asking questions made people respect me more, not less. I now give the same advice to every new person who joins my team.` },
        { id: "B", name: "Kenji", text: `My grandfather used to say, "Spend money on experiences, not things." I didn't take it seriously when I was young – I wanted the latest phone and the newest trainers. But in my thirties, I started spending more on travel and less on possessions, and I've never been happier. I can't remember most of the things I bought, but I remember every trip in detail.` },
        { id: "C", name: "Leila", text: `A teacher once told me, "You don't have to be the best, you just have to keep going." I was a slow learner at school and often felt discouraged when classmates got better marks. Her words helped me see that progress matters more than comparison. I became a nurse after several attempts at the entrance exam, and I still think of her whenever something feels too difficult.` },
        { id: "D", name: "Oscar", text: `The best advice I got came from a stranger on a train. I was complaining about my job, and an elderly woman sitting opposite said, "If you don't like it, change it – life is too short." It sounds obvious, but hearing it from someone with no reason to flatter me made a real difference. Within a year, I'd retrained as a chef. I never found out her name.` }
      ],
      questions: [
        { n: 43, q: "received advice from someone they had never met before", ans: "D", ex: "Người lạ trên tàu." },
        { n: 44, q: "passes the advice on to others", ans: "A", ex: "\"I now give the same advice to every new person\"." },
        { n: 45, q: "ignored the advice for a long time", ans: "B", ex: "Lúc trẻ không để tâm, đến 30 tuổi mới làm theo." },
        { n: 46, q: "used to compare themselves unfavourably with others", ans: "C", ex: "Nản khi bạn được điểm cao hơn." },
        { n: 47, q: "was afraid of appearing foolish", ans: "A", ex: "\"terrified of looking stupid\"." },
        { n: 48, q: "had to try several times to achieve a goal", ans: "C", ex: "Thi đầu vào nhiều lần." },
        { n: 49, q: "says the advice led them to change career", ans: "D", ex: "Đào tạo lại thành đầu bếp." },
        { n: 50, q: "has clear memories of certain experiences", ans: "B", ex: "\"I remember every trip in detail\"." },
        { n: 51, q: "found that following the advice improved others' opinion of them", ans: "A", ex: "Đặt câu hỏi khiến mọi người tôn trọng hơn." },
        { n: 52, q: "valued the advice partly because of who gave it", ans: "D", ex: "Người không có lý do để nịnh – nên có tác động thật." }
      ]
    }
  ]
});
