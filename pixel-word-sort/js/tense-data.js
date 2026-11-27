/* =========================================================
   TENSE QUEST – DỮ LIỆU ĐOẠN VĂN
   ---------------------------------------------------------
   Mỗi bài: { title, vi, text, blanks }
   - text: dùng {0}, {1}, {2}… cho chỗ trống
   - B([đáp án ĐÚNG, sai 1, sai 2, sai 3], 'Tên thì', 'Giải thích tiếng Việt')
     → Đáp án đúng LUÔN viết đầu tiên, game sẽ tự xáo thứ tự.
   Cấp càng cao: càng nhiều chỗ trống, đáp án sai càng giống đáp án đúng.
   ========================================================= */

const RANKS = [
  { id: 'newbie',  name: 'Newbie',  vi: 'Mới bắt đầu', color: '#6bcb77', icon: '🐣', desc: 'Hiện tại đơn, hiện tại tiếp diễn, quá khứ đơn' },
  { id: 'fresher', name: 'Fresher', vi: 'Làm quen',    color: '#4d96ff', icon: '🎒', desc: 'Hiện tại hoàn thành, tương lai đơn, be going to' },
  { id: 'junior',  name: 'Junior',  vi: 'Vững vàng',   color: '#9b5de5', icon: '🚀', desc: 'Quá khứ tiếp diễn, quá khứ hoàn thành, HTHT tiếp diễn' },
  { id: 'middle',  name: 'Middle',  vi: 'Thành thạo',  color: '#ff8c42', icon: '⚔️', desc: 'Tương lai hoàn thành, bị động, câu điều kiện' },
  { id: 'senior',  name: 'Senior',  vi: 'Bậc thầy',    color: '#e94f8a', icon: '🧙', desc: 'Đảo ngữ, điều kiện hỗn hợp, wish, high time' },
];

const B = (o, t, w) => ({ o, t, w });

const PASSAGES = {
  newbie: [
    {
      title: 'My Morning', vi: 'Buổi sáng của tôi',
      text: 'Every morning, {0} at six o’clock. Right now, {1} breakfast in the kitchen with my mum. Yesterday, {2} late for school because the bus broke down.',
      blanks: [
        B(['I wake up', 'I am waking up', 'I woke up'], 'Present simple', 'Hiện tại đơn: thói quen lặp lại – dấu hiệu "every morning".'),
        B(['I am eating', 'I eat', 'I ate'], 'Present continuous', 'Hiện tại tiếp diễn: việc đang xảy ra – dấu hiệu "right now".'),
        B(['I was', 'I am', 'I will be'], 'Past simple', 'Quá khứ đơn: việc đã xảy ra – dấu hiệu "yesterday".'),
      ],
    },
    {
      title: 'Lan’s Weekend', vi: 'Cuối tuần của Lan',
      text: 'Lan loves weekends. On Saturdays, {0} her grandmother in the countryside. Look! {1} in the garden with her little dog now. Last Sunday, {2} a big chocolate cake together.',
      blanks: [
        B(['she visits', 'she is visiting', 'she visited'], 'Present simple', 'Hiện tại đơn: việc làm đều đặn – "on Saturdays" (vào mỗi thứ Bảy).'),
        B(['She is playing', 'She plays', 'She played'], 'Present continuous', 'Hiện tại tiếp diễn: "Look!" và "now" cho thấy việc đang diễn ra.'),
        B(['they baked', 'they bake', 'they are baking'], 'Past simple', 'Quá khứ đơn: "last Sunday" là thời điểm đã qua.'),
      ],
    },
    {
      title: 'At School', vi: 'Ở trường',
      text: 'Tom is a student at Green Hill School. {0} English on Mondays and Wednesdays. At the moment, {1} to his teacher carefully. Two days ago, {2} his homework at home, so he felt sad.',
      blanks: [
        B(['He studies', 'He is studying', 'He studied'], 'Present simple', 'Hiện tại đơn: lịch học cố định hằng tuần.'),
        B(['he is listening', 'he listens', 'he listened'], 'Present continuous', 'Hiện tại tiếp diễn: "at the moment" = ngay lúc này.'),
        B(['he forgot', 'he forgets', 'he is forgetting'], 'Past simple', 'Quá khứ đơn: "two days ago" – đã xảy ra và kết thúc.'),
      ],
    },
    {
      title: 'Rainy Season', vi: 'Mùa mưa',
      text: 'In my town, {0} a lot in July. Today {1} heavily, so we are staying at home and playing board games. Last night, {2} so loudly that I couldn’t sleep.',
      blanks: [
        B(['it usually rains', 'it is usually raining', 'it usually rained'], 'Present simple', 'Hiện tại đơn: sự thật / điều thường xảy ra – "usually".'),
        B(['it is raining', 'it rains', 'it rained'], 'Present continuous', 'Hiện tại tiếp diễn: "today… so we are staying at home" – đang mưa lúc nói.'),
        B(['the wind blew', 'the wind blows', 'the wind is blowing'], 'Past simple', 'Quá khứ đơn: "last night".'),
      ],
    },
    {
      title: 'My Best Friend', vi: 'Bạn thân của tôi',
      text: 'My best friend is Minh. {0} next door to me, so we walk to school together. This week, {1} hard for a big maths test. Last summer, {2} to Da Lat with my family and had a great time.',
      blanks: [
        B(['He lives', 'He live', 'He are living'], 'Present simple', 'Hiện tại đơn, chủ ngữ "he" → động từ thêm -s: "lives".'),
        B(['he is studying', 'he study', 'he studied'], 'Present continuous', 'Hiện tại tiếp diễn: việc tạm thời "this week".'),
        B(['we went', 'we go', 'we goes'], 'Past simple', 'Quá khứ đơn: "last summer"; go → went.'),
      ],
    },
  ],

  fresher: [
    {
      title: 'Summer Plans', vi: 'Kế hoạch mùa hè',
      text: 'Hooray! {0} my final exam, so now I feel free. Next month, {1} to Japan – we booked the tickets yesterday. {2} there before, so I’m really excited. Maybe {3} a sushi-making class.',
      blanks: [
        B(['I have just finished', 'I just finish', 'I am finishing', 'I will finish'], 'Present perfect', 'Hiện tại hoàn thành với "just": vừa mới xong, kết quả còn ở hiện tại ("now I feel free").'),
        B(['we are going to travel', 'we travelled', 'we have travelled', 'we travel'], 'Be going to', 'Be going to: kế hoạch đã định sẵn (đã đặt vé).'),
        B(['I have never been', 'I never was', 'I am never', 'I had never been'], 'Present perfect', 'Hiện tại hoàn thành: kinh nghiệm tính đến bây giờ ("never… before").'),
        B(['I will take', 'I took', 'I have taken', 'I take'], 'Future simple', 'Tương lai đơn: dự định chưa chắc chắn, đi với "maybe".'),
      ],
    },
    {
      title: 'A Rainy Office Day', vi: 'Ngày mưa ở văn phòng',
      text: '{0} at this bank since 2022. Last year, {1} a promotion to team leader. Look at those dark clouds – {2}! She forgot her umbrella, but don’t worry, {3} her mine.',
      blanks: [
        B(['My sister has worked', 'My sister works', 'My sister worked', 'My sister is working'], 'Present perfect', 'Hiện tại hoàn thành với "since 2022": bắt đầu trong quá khứ, vẫn còn tiếp tục.'),
        B(['she got', 'she has got', 'she gets', 'she will get'], 'Past simple', 'Quá khứ đơn: "last year" là mốc thời gian đã kết thúc.'),
        B(['it is going to rain', 'it rains', 'it rained', 'it has rained'], 'Be going to', 'Be going to: dự đoán có căn cứ (thấy mây đen).'),
        B(['I will lend', 'I lend', 'I lent', 'I have lent'], 'Future simple', 'Tương lai đơn: quyết định / lời đề nghị ngay lúc nói.'),
      ],
    },
    {
      title: 'The Lost Phone', vi: 'Chiếc điện thoại bị mất',
      text: 'Oh no! {0} my phone, and I can’t find it anywhere. I think {1} it on the bus this morning. “Don’t panic,” says my brother. “{2} the bus company for you right now.” Ten minutes later: good news! Someone {3} it to the lost-and-found office.',
      blanks: [
        B(['I have lost', 'I lose', 'I was losing', 'I will lose'], 'Present perfect', 'Hiện tại hoàn thành: việc trong quá khứ có kết quả ở hiện tại (bây giờ không tìm thấy).'),
        B(['I left', 'I have left', 'I leave', 'I am leaving'], 'Past simple', 'Quá khứ đơn: thời điểm cụ thể đã qua "this morning".'),
        B(['I’ll call', 'I called', 'I’ve called', 'I call'], 'Future simple', 'Tương lai đơn: lời đề nghị giúp đỡ quyết định ngay lúc nói.'),
        B(['has just taken', 'just takes', 'was taking', 'will take'], 'Present perfect', 'Hiện tại hoàn thành với "just": vừa mới xảy ra → tin tốt.'),
      ],
    },
    {
      title: 'Cooking Club', vi: 'Câu lạc bộ nấu ăn',
      text: '{0} every Friday after school. This week, {1} Vietnamese spring rolls. So far this year, {2} more than twenty recipes together. Next Friday, {3} our parents to taste our food.',
      blanks: [
        B(['Our club meets', 'Our club is meeting', 'Our club met', 'Our club has met'], 'Present simple', 'Hiện tại đơn: lịch sinh hoạt lặp lại "every Friday".'),
        B(['we are making', 'we make', 'we made', 'we have made'], 'Present continuous', 'Hiện tại tiếp diễn: hoạt động tạm thời "this week".'),
        B(['we have learnt', 'we learnt', 'we learn', 'we are learning'], 'Present perfect', 'Hiện tại hoàn thành: "so far this year" – tính đến thời điểm hiện tại.'),
        B(['we are going to invite', 'we invited', 'we have invited', 'we invite'], 'Be going to', 'Be going to: dự định cho tương lai đã quyết từ trước.'),
      ],
    },
    {
      title: 'Football Fever', vi: 'Cơn sốt bóng đá',
      text: '{0} football since I was seven. Last Saturday, {1} 3–1 against our biggest rivals. {2} two goals in that match! The final is next week, and I’m sure {3} it too.',
      blanks: [
        B(['I have played', 'I play', 'I played', 'I am playing'], 'Present perfect', 'Hiện tại hoàn thành với "since I was seven": từ đó đến nay.'),
        B(['our team won', 'our team has won', 'our team wins', 'our team is winning'], 'Past simple', 'Quá khứ đơn: "last Saturday".'),
        B(['I scored', 'I have scored', 'I score', 'I am scoring'], 'Past simple', 'Quá khứ đơn: "in that match" – trận đấu đã kết thúc.'),
        B(['we will win', 'we won', 'we have won', 'we win'], 'Future simple', 'Tương lai đơn: dự đoán dựa trên niềm tin ("I’m sure").'),
      ],
    },
  ],

  junior: [
    {
      title: 'A Strange Night', vi: 'Một đêm kỳ lạ',
      text: 'Last night, {0} when the lights suddenly went out. By the time I found a torch, {1}. While {2}, I heard a strange noise in the kitchen. It turned out that {3} through an open window.',
      blanks: [
        B(['I was reading a book', 'I read a book', 'I had read a book', 'I have been reading a book'], 'Past continuous', 'Quá khứ tiếp diễn: việc đang diễn ra thì bị việc khác (mất điện) cắt ngang.'),
        B(['my phone had already died', 'my phone already dies', 'my phone has already died', 'my phone was already dying'], 'Past perfect', 'Quá khứ hoàn thành: việc xảy ra TRƯỚC một mốc quá khứ khác ("by the time I found…").'),
        B(['I was looking for candles', 'I looked for candles', 'I had looked for candles', 'I have looked for candles'], 'Past continuous', 'Quá khứ tiếp diễn sau "while": hành động đang diễn ra làm nền.'),
        B(['the neighbour’s cat had climbed in', 'the neighbour’s cat was climbing in', 'the neighbour’s cat has climbed in', 'the neighbour’s cat climbs in'], 'Past perfect', 'Quá khứ hoàn thành: con mèo đã vào TRƯỚC lúc phát hiện ("it turned out").'),
      ],
    },
    {
      title: 'Waiting for Anna', vi: 'Đợi Anna',
      text: '{0} for Anna for over an hour, and she still isn’t here! She just texted me: apparently {1} on the bus when she realised it was going the wrong way. {2} this kind of thing before, so I’m not surprised. Next time, {3} her the bus number in advance.',
      blanks: [
        B(['I have been waiting', 'I waited', 'I was waiting', 'I had waited'], 'Present perfect continuous', 'HTHT tiếp diễn: việc kéo dài đến tận bây giờ ("for over an hour… still").'),
        B(['she was dozing', 'she dozed', 'she has dozed', 'she has been dozing'], 'Past continuous', 'Quá khứ tiếp diễn: đang ngủ gật thì nhận ra (hành động bị cắt ngang).'),
        B(['She has done', 'She did', 'She was doing', 'She does'], 'Present perfect', 'Hiện tại hoàn thành: kinh nghiệm tính đến hiện tại ("before" không có mốc cụ thể).'),
        B(['I’ll send', 'I sent', 'I’ve sent', 'I was sending'], 'Future simple', 'Tương lai đơn: quyết định cho "next time".'),
      ],
    },
    {
      title: 'The Science Project', vi: 'Dự án khoa học',
      text: '{0} on this project since September. Before we started, {1} a lot of research online. Last week, while {2} the results, we found a big mistake. Luckily, {3} it now, and the project looks great.',
      blanks: [
        B(['Our team has been working', 'Our team worked', 'Our team was working', 'Our team had worked'], 'Present perfect continuous', 'HTHT tiếp diễn với "since September": kéo dài liên tục đến nay.'),
        B(['we had done', 'we have done', 'we were doing', 'we do'], 'Past perfect', 'Quá khứ hoàn thành: việc xảy ra trước "we started".'),
        B(['we were checking', 'we checked', 'we had checked', 'we have checked'], 'Past continuous', 'Quá khứ tiếp diễn sau "while": đang kiểm tra thì phát hiện lỗi.'),
        B(['we have fixed', 'we fixed', 'we had fixed', 'we were fixing'], 'Present perfect', 'Hiện tại hoàn thành: kết quả ở hiện tại ("now… looks great").'),
      ],
    },
    {
      title: 'Grandpa’s Story', vi: 'Chuyện của ông',
      text: 'When Grandpa was young, {0} in a small fishing village. One day, while {1}, a huge storm appeared. {2} such big waves before, so he was terrified. Since that day, {3} the sea with great respect.',
      blanks: [
        B(['he lived', 'he has lived', 'he lives', 'he had been living'], 'Past simple', 'Quá khứ đơn: trạng thái kéo dài trong quá khứ, đã kết thúc ("when Grandpa was young").'),
        B(['he was fishing at sea', 'he fished at sea', 'he has fished at sea', 'he had fished at sea'], 'Past continuous', 'Quá khứ tiếp diễn sau "while": đang đánh cá thì bão đến.'),
        B(['He had never seen', 'He never saw', 'He has never seen', 'He was never seeing'], 'Past perfect', 'Quá khứ hoàn thành: kinh nghiệm tính đến một thời điểm trong quá khứ.'),
        B(['he has treated', 'he treated', 'he was treating', 'he treats'], 'Present perfect', 'Hiện tại hoàn thành với "since that day": từ hôm đó đến nay.'),
      ],
    },
    {
      title: 'Moving House', vi: 'Chuyển nhà',
      text: '{0} in this flat for five years when we finally decided to move. Last month, {1} a lovely house near the river. At the moment, {2} everything into boxes. So far, {3} lots of old toys I’d completely forgotten about!',
      blanks: [
        B(['We had been living', 'We have been living', 'We were living', 'We are living'], 'Past perfect continuous', 'QKHT tiếp diễn: việc kéo dài ("for five years") đến một mốc quá khứ ("when we decided").'),
        B(['we found', 'we have found', 'we had found', 'we were finding'], 'Past simple', 'Quá khứ đơn: "last month".'),
        B(['we are packing', 'we pack', 'we packed', 'we have packed'], 'Present continuous', 'Hiện tại tiếp diễn: "at the moment".'),
        B(['I’ve found', 'I find', 'I’d found', 'I was finding'], 'Present perfect', 'Hiện tại hoàn thành với "so far": tính đến bây giờ.'),
      ],
    },
  ],

  middle: [
    {
      title: 'Deadline Day', vi: 'Ngày hạn chót',
      text: 'By 5 p.m. tomorrow, {0} the final report. This time tomorrow, {1} it to the board of directors. All the figures {2} by the analytics team since Monday. If {3} more time, we would add a few more charts.',
      blanks: [
        B(['we will have finished', 'we will finish', 'we will be finishing', 'we have finished'], 'Future perfect', 'Tương lai hoàn thành: xong TRƯỚC một mốc tương lai ("by 5 p.m. tomorrow").'),
        B(['I will be presenting', 'I will present', 'I will have presented', 'I am presenting'], 'Future continuous', 'Tương lai tiếp diễn: đang làm gì tại một thời điểm cụ thể trong tương lai ("this time tomorrow").'),
        B(['have been checked', 'were checked', 'are checked', 'had been checked'], 'Present perfect passive', 'Bị động hiện tại hoàn thành: "since Monday" + số liệu được kiểm tra.'),
        B(['we had', 'we have', 'we would have', 'we had had'], 'Second conditional', 'Câu điều kiện loại 2: giả định trái hiện tại → If + quá khứ đơn, would + V.'),
      ],
    },
    {
      title: 'The Marathon', vi: 'Cuộc chạy marathon',
      text: '{0} for months, so she was in great shape on race day. By the 30th kilometre, {1} three energy gels. If {2} on that last hill, she would have broken her record. Next year, {3} the race for the fifth time.',
      blanks: [
        B(['She had been training', 'She has been training', 'She was training', 'She is training'], 'Past perfect continuous', 'QKHT tiếp diễn: luyện tập kéo dài TRƯỚC ngày thi (một mốc quá khứ).'),
        B(['she had already eaten', 'she already ate', 'she has already eaten', 'she was already eating'], 'Past perfect', 'Quá khứ hoàn thành: đã xong trước mốc "the 30th kilometre".'),
        B(['she hadn’t slowed down', 'she didn’t slow down', 'she wouldn’t slow down', 'she hasn’t slowed down'], 'Third conditional', 'Điều kiện loại 3: giả định trái quá khứ → If + had (not) V3, would have V3.'),
        B(['she will be running', 'she will have run', 'she has run', 'she would run'], 'Future continuous', 'Tương lai tiếp diễn: sự việc sẽ diễn ra theo lịch trong tương lai.'),
      ],
    },
    {
      title: 'The Old Bridge', vi: 'Cây cầu cũ',
      text: '{0} at the moment, so traffic in the city centre is terrible. {1} in 1985 by a famous engineer. Officials say {2} by the end of the year. If {3} earlier, the cracks wouldn’t have become so dangerous.',
      blanks: [
        B(['The bridge is being repaired', 'The bridge is repaired', 'The bridge has been repaired', 'The bridge was being repaired'], 'Present continuous passive', 'Bị động hiện tại tiếp diễn: đang được sửa "at the moment".'),
        B(['It was designed', 'It has been designed', 'It had been designed', 'It is designed'], 'Past simple passive', 'Bị động quá khứ đơn: năm 1985 là mốc đã qua.'),
        B(['the work will have been completed', 'the work will be completing', 'the work has been completed', 'the work is completing'], 'Future perfect passive', 'Bị động tương lai hoàn thành: hoàn tất trước "the end of the year".'),
        B(['the problem had been noticed', 'the problem was noticed', 'the problem would be noticed', 'the problem has been noticed'], 'Third conditional (passive)', 'Điều kiện loại 3 bị động: If + had been V3 → giả định trái quá khứ.'),
      ],
    },
    {
      title: 'Lost in Hoi An', vi: 'Lạc ở Hội An',
      text: '{0} around the old town for two hours when we realised we were lost. Our phones {1}, so we couldn’t check the map. A kind old man asked us where {2}. If he {3}, we would still be walking in circles now!',
      blanks: [
        B(['We had been walking', 'We have been walking', 'We were walking', 'We walked'], 'Past perfect continuous', 'QKHT tiếp diễn: "for two hours" kéo dài đến mốc "when we realised".'),
        B(['had run out of battery', 'have run out of battery', 'were running out of battery', 'run out of battery'], 'Past perfect', 'Quá khứ hoàn thành: hết pin TRƯỚC lúc cần xem bản đồ.'),
        B(['we were going', 'were we going', 'we are going', 'we had been going'], 'Reported question', 'Câu hỏi gián tiếp: lùi thì + KHÔNG đảo ngữ ("where we were going").'),
        B(['hadn’t helped us', 'didn’t help us', 'wouldn’t help us', 'hasn’t helped us'], 'Mixed conditional', 'Điều kiện hỗn hợp: điều kiện trái quá khứ (had not V3) → kết quả trái hiện tại ("would still be… now").'),
      ],
    },
    {
      title: 'Online Course', vi: 'Khóa học trực tuyến',
      text: 'Since January, {0} three online courses. Right now, {1} for the final test of my marketing course. By the time the course ends, {2} more than forty video lessons. If {3}, I’ll retake it next month.',
      blanks: [
        B(['I have completed', 'I completed', 'I had completed', 'I have been completed'], 'Present perfect', 'Hiện tại hoàn thành với "since January". Cẩn thận: "have been completed" là bị động – sai nghĩa.'),
        B(['I am preparing', 'I prepare', 'I have prepared', 'I was preparing'], 'Present continuous', 'Hiện tại tiếp diễn: "right now".'),
        B(['I will have watched', 'I will watch', 'I would watch', 'I have watched'], 'Future perfect', 'Tương lai hoàn thành: "by the time + hiện tại đơn" → will have V3.'),
        B(['the test is too difficult', 'the test will be too difficult', 'the test would be too difficult', 'the test was too difficult'], 'First conditional', 'Điều kiện loại 1: If + hiện tại đơn (KHÔNG dùng will sau if), will + V.'),
      ],
    },
  ],

  senior: [
    {
      title: 'The Interview', vi: 'Buổi phỏng vấn',
      text: 'Hardly {0} the room when the lead interviewer fired her first question. Looking back now, {1} more about the company beforehand. Had he known the role involved so much travel, {2}. By this time next month, {3} whether he got the job.',
      blanks: [
        B(['had he entered', 'he had entered', 'did he enter', 'has he entered'], 'Inversion (past perfect)', 'Đảo ngữ "Hardly had + S + V3 … when …": vừa mới… thì…'),
        B(['he wishes he had researched', 'he wishes he researched', 'he wishes he would research', 'he wished he has researched'], 'Wish + past perfect', 'Wish + quá khứ hoàn thành: hối tiếc về việc trong quá khứ.'),
        B(['he might not have applied', 'he might not apply', 'he will not have applied', 'he would not apply'], 'Third conditional (inverted)', 'Đảo ngữ điều kiện loại 3: Had + S + V3, S + might/would have V3.'),
        B(['he will have found out', 'he will find out', 'he would have found out', 'he has found out'], 'Future perfect', 'Tương lai hoàn thành: "by this time next month" → sẽ đã biết trước mốc đó.'),
      ],
    },
    {
      title: 'The Old Library', vi: 'Thư viện cổ',
      text: 'Not until 1995 {0} to the public. Since then, {1} by millions of readers. Legend has it that a rare manuscript {2} inside its walls for centuries before workers discovered it. Were the council to cut its funding, {3}.',
      blanks: [
        B(['was the library opened', 'the library was opened', 'was opened the library', 'the library had been opened'], 'Inversion (passive)', 'Đảo ngữ "Not until … + trợ động từ + S": was the library opened.'),
        B(['it has been visited', 'it was visited', 'it had been visited', 'it has visited'], 'Present perfect passive', 'Bị động HTHT với "since then"; "it has visited" là chủ động – sai nghĩa.'),
        B(['had been hidden', 'has been hidden', 'had hidden', 'is hidden'], 'Past perfect passive', 'Bị động QKHT: bị giấu kín trước khi được phát hiện (mốc quá khứ).'),
        B(['the library would have to close', 'the library will have to close', 'the library would have had to close', 'the library has to close'], 'Inverted second conditional', 'Đảo ngữ "Were + S + to V" = If + quá khứ → would + V (giả định hiện tại/tương lai).'),
      ],
    },
    {
      title: 'A Bold Career Change', vi: 'Đổi nghề táo bạo',
      text: '{0} as an accountant for ten years before she finally followed her dream. If she hadn’t taken that weekend cooking course, {1} a chef today. Little {2} that her tiny restaurant would become so famous. By the time it celebrates its tenth anniversary next year, {3} three national awards.',
      blanks: [
        B(['She had been working', 'She has been working', 'She was working', 'She would work'], 'Past perfect continuous', 'QKHT tiếp diễn: kéo dài "for ten years" trước một mốc quá khứ ("before she followed").'),
        B(['she wouldn’t be', 'she wouldn’t have been', 'she won’t be', 'she isn’t'], 'Mixed conditional', 'Điều kiện hỗn hợp: quá khứ (hadn’t taken) → kết quả hiện tại ("today") = would + V.'),
        B(['did she know', 'she knew', 'she did know', 'knew she'], 'Inversion', 'Đảo ngữ "Little + did + S + V": cô ấy chẳng hề biết.'),
        B(['it will have won', 'it will win', 'it would have won', 'it has won'], 'Future perfect', 'Tương lai hoàn thành: "by the time + hiện tại đơn" (tương lai).'),
      ],
    },
    {
      title: 'Climate Report', vi: 'Báo cáo khí hậu',
      text: 'Scientists warn that unless {0}, global temperatures will keep rising. Over the past decade, {1} at an alarming rate. It is high time {2}. Only if we act now {3} the worst effects of climate change.',
      blanks: [
        B(['emissions are cut drastically', 'emissions will be cut drastically', 'emissions would be cut drastically', 'emissions were cut drastically'], 'First conditional (unless)', 'Unless = If… not: mệnh đề unless dùng hiện tại đơn, KHÔNG dùng will.'),
        B(['sea levels have been rising', 'sea levels were rising', 'sea levels had been rising', 'sea levels rise'], 'Present perfect continuous', 'HTHT tiếp diễn: "over the past decade" – kéo dài đến nay.'),
        B(['governments took serious action', 'governments take serious action', 'governments will take serious action', 'governments have taken serious action'], 'It’s high time + past', '"It is high time + S + quá khứ đơn": đã đến lúc phải làm (dù nói về hiện tại).'),
        B(['will we avoid', 'we will avoid', 'would we avoid', 'we avoid'], 'Inversion (only if)', 'Đảo ngữ "Only if + mệnh đề, trợ động từ + S + V": will we avoid.'),
      ],
    },
    {
      title: 'The Butler Did It?', vi: 'Có phải quản gia?',
      text: 'When the detective arrived, she noticed that {0}: the air still smelt of cigars. The butler claimed {1} all evening. Had he really been polishing silver, however, {2} on his hands. Not only {3} the window, but he had also lied about his alibi.',
      blanks: [
        B(['someone had been smoking in the room', 'someone has been smoking in the room', 'someone is smoking in the room', 'someone was smoked in the room'], 'Past perfect continuous', 'QKHT tiếp diễn: dấu vết (mùi xì gà) của hành động kéo dài trước lúc thám tử đến.'),
        B(['he had been polishing silver', 'he has been polishing silver', 'he polishes silver', 'he would polish silver'], 'Reported speech (backshift)', 'Câu tường thuật: "I have been polishing" lùi thì → "he had been polishing".'),
        B(['there would have been no ash', 'there would be no ash', 'there will be no ash', 'there had been no ash'], 'Third conditional (inverted)', 'Đảo ngữ điều kiện loại 3: Had + S + been V-ing → would have V3.'),
        B(['had he broken', 'he had broken', 'did he broke', 'has he broken'], 'Inversion (not only)', 'Đảo ngữ "Not only + trợ động từ + S": had he broken (khớp với "had also lied").'),
      ],
    },
  ],
};
