/* Đề thi thử 8 – chỉ dùng trong mục Thi thử. Kiểm tra lại từ vựng, ngữ pháp đã luyện nhưng tình huống mới. */
window.FCE_TESTS.push({
  id: "x8",
  use: "exam",
  label: "Đề thi 8 (Thi thử)",
  title: "Đề thi 8 – Reading & Use of English (Part 1–7)",
  examMinutes: 75,
  parts: [
    {
      n: 1, section: "READING", type: "mc-cloze", points: 1,
      heading: "Part 1: Multiple-choice cloze",
      title: "The Story of Tea",
      instructions: "For questions 1–8, read the text below and decide which answer (A, B, C or D) best fits each gap.",
      passage: `After water, tea is the most widely drunk beverage in the world. According to an old Chinese legend, it was discovered nearly five thousand years ago, when a few leaves from a wild tea bush [[1]] to fall into a pot of water that was being boiled for the emperor. He tasted the drink, liked it, and a [[2]] was born.

For centuries, tea was drunk mainly in China and Japan, where it became an important [[3]] of culture and religion. It did not reach Europe until the seventeenth century, when Dutch and Portuguese traders began to bring it back from Asia. At first it was extremely expensive, and only the rich could [[4]] to drink it.

In Britain, tea became so popular that it [[5]] the place of beer as the national drink. The custom of afternoon tea, with sandwiches and cakes, is said to have been started by a duchess who felt hungry in the long gap between lunch and dinner.

Today, tea is grown in more than sixty countries, and every culture has its own way of [[6]] it. In Morocco it is served with fresh mint and plenty of sugar, while in Tibet it is mixed with butter and salt. In recent years, iced tea and bubble tea have become [[7]] among young people, showing that this ancient drink can still [[8]] to changing tastes.`,
      questions: [
        { n: 1, opts: ["occurred", "happened", "chanced", "fell"], ans: 1, ex: "happen to do sth = tình cờ làm gì." },
        { n: 2, opts: ["manner", "habit", "practice", "tradition"], ans: 3, ex: "a tradition was born = một truyền thống ra đời." },
        { n: 3, opts: ["part", "share", "role", "piece"], ans: 0, ex: "an important part of culture. 'role' cần 'in' và đi với 'play'." },
        { n: 4, opts: ["spend", "pay", "afford", "cost"], ans: 2, ex: "afford to do sth = đủ tiền làm gì." },
        { n: 5, opts: ["gave", "made", "took", "got"], ans: 2, ex: "take the place of = thay thế." },
        { n: 6, opts: ["fixing", "doing", "producing", "preparing"], ans: 3, ex: "preparing tea = pha trà." },
        { n: 7, opts: ["modern", "fashionable", "recent", "current"], ans: 1, ex: "become fashionable among = trở thành mốt trong giới…" },
        { n: 8, opts: ["adapt", "fit", "suit", "match"], ans: 0, ex: "adapt to = thích nghi với. fit/suit/match không đi với to." }
      ]
    },
    {
      n: 2, section: "UOE", type: "open-cloze", points: 1,
      heading: "Part 2: Open cloze",
      title: "Why Are Some People Always Late?",
      instructions: "For questions 9–16, read the text below and think of the word which best fits each gap. Use only ONE word in each gap.",
      passage: `We all know someone who is always late. No [[9]] how early they get up, they always seem to arrive ten minutes after everyone else. It is easy to assume that such people are simply rude or disorganised, but psychologists say the explanation may be more complicated [[10]] that.

One reason is that some people are genuinely bad at estimating how long things will take. They might believe that getting ready takes ten minutes, [[11]] in fact it takes twenty. Studies have shown that people who are often late are more [[12]] to underestimate time than those who are always punctual.

Personality also plays a part. People who are optimistic and enjoy doing several things at once are often late, [[13]] they try to fit one more task into the time before they leave. Others find waiting so boring [[14]] they would rather arrive late than early.

If you are someone who is always late, there are things you can do. Experts suggest timing everyday activities to find [[15]] how long they really take, and planning to arrive early rather than exactly on time. And if all [[16]] fails, take a book with you, so that arriving early won't feel like a waste of time.`,
      questions: [
        { n: 9, ans: ["matter"], ex: "No matter how early… = dù dậy sớm thế nào." },
        { n: 10, ans: ["than"], ex: "more complicated than that." },
        { n: 11, ans: ["when", "while", "whereas", "but"], ex: "when in fact = trong khi thực tế." },
        { n: 12, ans: ["likely"], ex: "more likely to = có nhiều khả năng hơn." },
        { n: 13, ans: ["because", "as", "since"], ex: "because – chỉ nguyên nhân." },
        { n: 14, ans: ["that"], ex: "so boring that… = chán đến mức…" },
        { n: 15, ans: ["out"], ex: "find out = tìm hiểu." },
        { n: 16, ans: ["else"], ex: "if all else fails = nếu mọi cách khác đều thất bại." }
      ]
    },
    {
      n: 3, section: "UOE", type: "word-formation", points: 1,
      heading: "Part 3: Word formation",
      title: "Learning by Teaching",
      instructions: "For questions 17–24, read the text below. Use the word given in capitals to form a word that fits in the gap.",
      passage: `There is an old saying that the best way to learn something is to teach it. Now research is showing that this [[17]] contains a great deal of truth. In schools where older students help younger ones with their studies, both groups often show a [[18]] improvement in their results.

For the younger students, the benefits are clear. They receive [[19]] attention and may feel more comfortable asking questions of someone closer to their own age than of a teacher. But it is the older students, the "tutors", who seem to gain the most.

In order to explain an idea [[20]], tutors have to understand it thoroughly themselves. They must organise their thoughts and find simple ways of describing complicated ideas. This process helps them to [[21]] their own knowledge and to notice gaps in their understanding.

Tutoring also builds [[22]]. Many tutors report feeling more confident and responsible, and teachers say that some students who had previously shown little [[23]] in school became much more motivated after taking on the role.

As a result, an [[24]] number of schools are introducing tutoring schemes.`,
      questions: [
        { n: 17, stem: "BELIEVE", ans: ["belief"], ex: "this belief = niềm tin này." },
        { n: 18, stem: "SIGNIFY", ans: ["significant"], ex: "a significant improvement = cải thiện đáng kể." },
        { n: 19, stem: "PERSON", ans: ["personal"], ex: "personal attention = sự quan tâm riêng." },
        { n: 20, stem: "CLEAR", ans: ["clearly"], ex: "explain clearly." },
        { n: 21, stem: "STRONG", ans: ["strengthen"], ex: "strengthen their knowledge = củng cố kiến thức." },
        { n: 22, stem: "CONFIDENT", ans: ["confidence"], ex: "builds confidence – danh từ." },
        { n: 23, stem: "INTERESTING", ans: ["interest"], ex: "shown little interest in = ít quan tâm." },
        { n: 24, stem: "INCREASE", ans: ["increasing"], ex: "an increasing number of schools." }
      ]
    },
    {
      n: 4, section: "UOE", type: "transform", points: 2,
      heading: "Part 4: Key word transformation",
      title: "Key word transformation",
      instructions: "For questions 25–30, complete the second sentence so that it has a similar meaning to the first sentence, using the word given. Do not change the word given. You must use between two and five words, including the word given.",
      questions: [
        { n: 25, s1: "I'd never seen such a beautiful sunset before.", key: "MOST", before: "It was", after: "I had ever seen.", marks: "the most | beautiful sunset", ans: ["the most beautiful sunset"], ex: "So sánh nhất + I had ever seen." },
        { n: 26, s1: "My teacher made me rewrite the essay.", key: "MADE", before: "I", after: "rewrite the essay.", marks: "was made | to", ans: ["was made to"], ex: "Bị động của make sb do: be made to do." },
        { n: 27, s1: "It's a shame I don't have more free time.", key: "WISH", before: "I", after: "more free time.", marks: "wish | I had", ans: ["wish i had", "wish i'd got", "wish i had got"], ex: "wish + quá khứ đơn = tiếc ở hiện tại." },
        { n: 28, s1: "We arrived late because the traffic was terrible.", key: "DUE", before: "We arrived late", after: "terrible traffic.", marks: "due | to the", ans: ["due to the"], ex: "due to + danh từ = because of." },
        { n: 29, s1: "\"Have you finished your homework?\" Dad asked me.", key: "IF", before: "Dad asked me", after: "my homework.", marks: "if I | had finished", ans: ["if i had finished", "if i'd finished"], ex: "Tường thuật câu hỏi Yes/No: if + lùi thì." },
        { n: 30, s1: "You should book a table in advance, or you won't get one.", key: "OTHERWISE", before: "You should book a table in advance,", after: "get one.", marks: "otherwise | you won't/will not", ans: ["otherwise you won't", "otherwise you will not"], ex: "otherwise = nếu không thì." }
      ]
    },
    {
      n: 5, section: "READING", type: "mc-reading", points: 2,
      heading: "Part 5: Multiple choice",
      title: "Behind the camera",
      instructions: "You are going to read an article by a camera operator who films nature documentaries. For questions 31–36, choose the answer (A, B, C or D) which you think fits best according to the text.",
      passage: `People often imagine that my job is one long holiday. I travel to some of the most beautiful places on earth – rainforests, deserts, frozen oceans – and spend my days watching animals. What they don't see are the weeks of waiting, the discomfort and the disappointment that lie behind every few seconds of film.

Take the snow leopard sequence I filmed last year. We spent seven weeks in the mountains of central Asia, living in tents at temperatures of minus thirty degrees. Snow leopards are among the most difficult animals in the world to film: they are rare, they live in remote places, and their grey coats make them almost invisible against the rocks. For the first five weeks, we saw nothing at all. Some of the team began to talk about going home.

Then, on a grey morning in the sixth week, our local guide pointed silently at a ridge about a kilometre away. A female leopard was walking slowly along the skyline with two cubs. I had perhaps four minutes before they disappeared over the top, and my hands were so cold that I could barely operate the camera. Those four minutes became the opening scene of the programme.

I didn't start out wanting to do this. I studied zoology at university, planning to become a researcher, and only picked up a camera because my supervisor needed someone to film animal behaviour for a project. I discovered I had a talent for anticipating what an animal was going to do next, which turned out to be more important than any technical skill.

The industry has changed enormously since I started. Cameras are smaller and cheaper, and drones allow us to film from angles that would have been impossible twenty years ago. But I worry that audiences now expect constant drama. Nature is mostly quiet, and I think there is a danger of giving a false picture of animal life if we only show the exciting moments.

Despite the hardships, I can't imagine doing anything else. Every time I see an animal behaving in a way that has never been filmed before, I feel incredibly lucky. And if our programmes make people care a little more about protecting these creatures, then all the cold nights are worth it.`,
      questions: [
        { n: 31, q: "What does the writer say people misunderstand about her job?", opts: ["how dangerous it is", "how well paid it is", "how much hard work and waiting it involves", "how little she travels"], ans: 2, ex: "Không thấy những tuần chờ đợi, khó chịu, thất vọng." },
        { n: 32, q: "Why are snow leopards difficult to film?", opts: ["They only come out at night.", "They are hard to see and find.", "They move very fast.", "They are aggressive."], ans: 1, ex: "Hiếm, sống ở nơi xa, bộ lông xám gần như vô hình." },
        { n: 33, q: "What problem did the writer face when the leopards appeared?", opts: ["The guide made too much noise.", "The light was too poor.", "Her camera was broken.", "Her hands were too cold to work easily."], ans: 3, ex: "\"my hands were so cold that I could barely operate the camera\"." },
        { n: 34, q: "How did the writer begin her career?", opts: ["by chance, while helping with a project", "by entering a photography competition", "by studying film at university", "by working for a TV company"], ans: 0, ex: "Cầm máy quay vì người hướng dẫn cần người quay cho dự án." },
        { n: 35, q: "What concern does the writer express about modern documentaries?", opts: ["They may not show what nature is really like.", "Equipment is too expensive.", "Audiences are less interested in nature.", "Drones disturb the animals."], ans: 0, ex: "\"a danger of giving a false picture of animal life\"." },
        { n: 36, q: "What makes the difficulties worthwhile for the writer?", opts: ["the awards she has won", "the chance to visit new countries", "the possibility of encouraging people to protect animals", "the money she earns"], ans: 2, ex: "Nếu chương trình khiến người ta quan tâm bảo vệ động vật." }
      ]
    },
    {
      n: 6, section: "READING", type: "gapped", points: 2,
      heading: "Part 6: Gapped text",
      title: "The Seed Library",
      subtitle: "In a small town library, you can now borrow tomatoes as well as books.",
      instructions: "You are going to read an article about a seed library. Six sentences have been removed from the article. Choose from the sentences A–G the one which fits each gap (37–42). There is one extra sentence which you do not need to use.",
      passage: `Next to the shelves of novels and travel guides in the town library stands an old wooden cabinet with dozens of small drawers. Each drawer is labelled with the name of a vegetable, fruit or flower: "Purple beans", "Giant sunflowers", "Grandma's tomatoes". [[37]]

The idea is simple. Members take home a packet of seeds for free and grow the plants in their gardens or on their balconies. [[38]] These are then returned to the library, so that the collection keeps growing.

The library was started by Rosa Mendes, a retired biology teacher. She was worried that many traditional varieties of vegetables were disappearing. [[39]] "Supermarkets sell maybe five kinds of tomato," she says. "But there used to be hundreds, each with its own flavour."

Some of the seeds in the collection have remarkable histories. [[40]] Others came from an elderly farmer who had been saving seeds from the same beans for over sixty years.

Not every borrower manages to return seeds. [[41]] Rosa doesn't mind. "Even if people only grow something once, they've learned something," she says. "And they often come back to try again."

The library also runs gardening workshops, and its most popular event is a seed swap every spring. [[42]] For many people in the town, it has become a highlight of the year.`,
      sentences: {
        A: "At the end of the season, they let some of the plants produce seeds and collect them.",
        B: "Some plants die, and beginners sometimes forget to collect seeds at all.",
        C: "This is the town's seed library, and it is one of the busiest parts of the building.",
        D: "One kind of pumpkin was brought to the town by a family who arrived from Italy in the 1920s.",
        E: "Hundreds of people come along to exchange seeds, plants and advice.",
        F: "Most of these had been replaced by a small number of commercial types.",
        G: "Library staff were not keen on the idea at first."
      },
      questions: [
        { n: 37, ans: "C", ex: "Miêu tả tủ hạt giống → đây là thư viện hạt giống." },
        { n: 38, ans: "A", ex: "Mang hạt về trồng – cuối mùa để cây ra hạt và thu lại; câu sau: 'These are then returned'." },
        { n: 39, ans: "F", ex: "Lo giống truyền thống biến mất – bị thay bằng ít giống thương mại; câu sau: siêu thị bán ~5 loại cà chua." },
        { n: 40, ans: "D", ex: "Hạt giống có lịch sử đặc biệt – bí ngô do gia đình Ý mang đến; câu sau: 'Others'." },
        { n: 41, ans: "B", ex: "Không phải ai cũng trả hạt – cây chết, người mới quên thu hạt." },
        { n: 42, ans: "E", ex: "Sự kiện trao đổi hạt giống – hàng trăm người đến." }
      ]
    },
    {
      n: 7, section: "READING", type: "matching", points: 1,
      heading: "Part 7: Multiple matching",
      title: "Giving my time",
      instructions: "You are going to read an article in which four people talk about their volunteering experiences. For questions 43–52, choose from the people (A–D). The people may be chosen more than once.",
      people: [
        { id: "A", name: "Freya – animal shelter", text: `I volunteer at an animal shelter every Sunday, walking dogs and cleaning cages. I started because I wanted a dog but my flat doesn't allow pets, so this seemed like the next best thing. The hardest part is getting attached to an animal and then seeing it go to a new home. I cried the first time, which the staff found quite funny. Now I try to focus on how happy the dogs are with their new families.` },
        { id: "B", name: "Luis – food bank", text: `I help out at a food bank two evenings a week, sorting donations and packing boxes. Before I started, I had no idea how many people in my own town were struggling to feed their families. Some of them are in full-time work but still can't make ends meet. It's made me much more aware of the problem, and I've started organising collections at my office too. My colleagues have been incredibly generous.` },
        { id: "C", name: "Amira – reading with children", text: `Once a week, I go into a primary school to listen to children read. I was a bit nervous at first because I'd never worked with children and wasn't sure what to do. The teacher gave me some training, which helped a lot. My favourite moment was when a boy who had hated reading asked if he could take a book home. I've also discovered that I'd like to become a teacher, so I'm applying for a training course next year.` },
        { id: "D", name: "Ted – conservation group", text: `I joined a conservation group after I retired. We spend our weekends repairing footpaths, planting trees and clearing rubbish from the river. It's hard physical work, and some days my back really complains. But I love being outdoors, and the group has become a big part of my social life – we always go to the pub afterwards. I'd been worried about feeling lonely after I stopped working, but that hasn't happened at all.` }
      ],
      questions: [
        { n: 43, q: "started volunteering as an alternative to something they couldn't have", ans: "A", ex: "Muốn nuôi chó nhưng căn hộ không cho." },
        { n: 44, q: "has encouraged other people to help", ans: "B", ex: "Tổ chức quyên góp ở văn phòng." },
        { n: 45, q: "has changed their career plans", ans: "C", ex: "Muốn trở thành giáo viên." },
        { n: 46, q: "finds the work physically tiring", ans: "D", ex: "Lao động chân tay vất vả, đau lưng." },
        { n: 47, q: "was given help to prepare for the role", ans: "C", ex: "Giáo viên tập huấn." },
        { n: 48, q: "was surprised by the extent of a social problem", ans: "B", ex: "Không biết nhiều người ở thị trấn khó khăn đến vậy." },
        { n: 49, q: "had feared a problem that did not happen", ans: "D", ex: "Lo cô đơn sau nghỉ hưu – không xảy ra." },
        { n: 50, q: "finds it emotionally difficult to say goodbye", ans: "A", ex: "Gắn bó rồi phải xa con vật." },
        { n: 51, q: "says that other people found their reaction amusing", ans: "A", ex: "Nhân viên thấy buồn cười khi cô khóc." },
        { n: 52, q: "describes a moment when someone's attitude changed", ans: "C", ex: "Cậu bé ghét đọc xin mang sách về." }
      ]
    }
  ]
});
