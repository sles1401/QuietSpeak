import type { PromptItem } from '../types';

export const BUILTIN_PROMPTS: PromptItem[] = [
  // ========================
  // ENGLISH PROMPTS
  // ========================
  {
    id: 'en-qs-1',
    language: 'en',
    category: 'quick-starter',
    title: 'One small thing today',
    promptText: 'Right now, the main thing on my mind is...',
    scriptNote: 'Keep your voice relaxed. Pause after "right now" before finishing the thought.',
    fragments: [
      {
        stepLabel: 'Context',
        text: 'This morning / Earlier today...',
      },
      {
        stepLabel: 'Core Idea',
        text: 'I noticed that I felt...',
      },
      {
        stepLabel: 'Quick Detail',
        text: 'Mostly because...',
      },
    ],
  },
  {
    id: 'en-qs-2',
    language: 'en',
    category: 'quick-starter',
    title: 'A quiet preference',
    promptText: 'When I want to unwind after a busy day, I usually...',
    scriptNote: 'Aim for one complete sentence out loud, even if it is only 8 words.',
    fragments: [
      {
        stepLabel: 'Context',
        text: 'At the end of the day...',
      },
      {
        stepLabel: 'Core Idea',
        text: 'I like to keep things simple by...',
      },
      {
        stepLabel: 'Quick Detail',
        text: 'It helps me reset because...',
      },
    ],
  },
  {
    id: 'en-mm-1',
    language: 'en',
    category: 'micro-monologue',
    title: 'Describe your current space',
    promptText: 'Look around the room you are in. Describe three things you see and how the space feels.',
    scriptNote: 'Use simple concrete nouns and sensory words (warm, quiet, bright, cluttered).',
    fragments: [
      {
        stepLabel: 'Context',
        text: 'Right now I am sitting in...',
      },
      {
        stepLabel: 'Core Idea',
        text: 'Near me, there is a... and a...',
      },
      {
        stepLabel: 'Quick Detail',
        text: 'Overall, the atmosphere feels...',
      },
    ],
  },
  {
    id: 'en-mm-2',
    language: 'en',
    category: 'micro-monologue',
    title: 'Something I learned recently',
    promptText: 'Share one small thing you figured out or noticed this week—no need to make it profound.',
    scriptNote: 'Speak as if leaving a casual 60-second voice note for a close friend.',
    fragments: [
      {
        stepLabel: 'Context',
        text: 'A couple of days ago, I was...',
      },
      {
        stepLabel: 'Core Idea',
        text: 'I realized that...',
      },
      {
        stepLabel: 'Quick Detail',
        text: 'Next time, I might try...',
      },
    ],
  },
  {
    id: 'en-sh-1',
    language: 'en',
    category: 'shadowing',
    title: 'Gentle pace shadowing',
    promptText: 'I do not need to speak fast to be understood. Taking a breath between thoughts is completely natural.',
    scriptNote: 'Listen once, then shadow softly at 0.9x speed, matching the pauses.',
    fragments: [
      {
        stepLabel: 'Chunk 1',
        text: 'I do not need to speak fast...',
      },
      {
        stepLabel: 'Chunk 2',
        text: '...to be understood.',
      },
      {
        stepLabel: 'Chunk 3',
        text: 'Taking a breath between thoughts is completely natural.',
      },
    ],
  },

  // ========================
  // MANDARIN PROMPTS
  // ========================
  {
    id: 'zh-qs-1',
    language: 'zh',
    category: 'quick-starter',
    title: '今天的心情 (Today’s mood)',
    promptText: '今天我觉得有点累，但是还不错。',
    romanization: 'Jīntiān wǒ juéde yǒudiǎn lèi, dànshì hái búcuò.',
    translation: 'Today I feel a little tired, but still pretty good.',
    scriptNote: 'Tone tip: "yǒudiǎn" (3rd + 3rd) shifts to 2nd + 3rd (yóudiǎn). "búcuò" uses 2nd tone before 4th.',
    fragments: [
      {
        stepLabel: 'Context',
        text: '今天...',
        romanization: 'Jīntiān...',
        translation: 'Today...',
      },
      {
        stepLabel: 'Core Idea',
        text: '我觉得有点...',
        romanization: 'Wǒ juéde yǒudiǎn...',
        translation: 'I feel a bit...',
      },
      {
        stepLabel: 'Quick Detail',
        text: '不过现在我想休息一下。',
        romanization: 'Búguò xiànzài wǒ xiǎng xiūxi yíxià.',
        translation: 'However, right now I want to rest a little.',
      },
    ],
  },
  {
    id: 'zh-qs-2',
    language: 'zh',
    category: 'quick-starter',
    title: '喝一杯水 (Simple intention)',
    promptText: '我现在想去喝一杯温水，然后慢慢继续。',
    romanization: 'Wǒ xiànzài xiǎng qù hē yì bēi wēnshuǐ, ránhòu mànmàn jìxù.',
    translation: 'Right now I want to go drink a cup of warm water, then slowly continue.',
    scriptNote: 'Tone tip: "yì bēi" (一 shifts to 4th tone before 1st tone bēi). Keep "mànmàn" crisp.',
    fragments: [
      {
        stepLabel: 'Context',
        text: '我现在...',
        romanization: 'Wǒ xiànzài...',
        translation: 'Right now I...',
      },
      {
        stepLabel: 'Core Idea',
        text: '想去喝一杯水 / 茶。',
        romanization: 'Xiǎng qù hē yì bēi shuǐ / chá.',
        translation: 'Want to go drink a cup of water / tea.',
      },
      {
        stepLabel: 'Quick Detail',
        text: '然后慢慢继续。',
        romanization: 'Ránhòu mànmàn jìxù.',
        translation: 'Then slowly continue.',
      },
    ],
  },
  {
    id: 'zh-mm-1',
    language: 'zh',
    category: 'micro-monologue',
    title: '我的一天 (My day in 3 chunks)',
    promptText: '用简单的中文说说你今天做了什么，或者待会儿打算做什么。',
    romanization: 'Yòng jiǎndān de Zhōngwén shuōshuo nǐ jīntiān zuòle shénme, huòzhě dāihuìr dǎsuàn zuò shénme.',
    translation: 'Use simple Mandarin to say what you did today, or what you plan to do in a bit.',
    scriptNote: 'Tone tip: Focus on keeping 1st tones flat and high (jīntiān) and 4th tones short and falling (zuò).',
    fragments: [
      {
        stepLabel: 'Context',
        text: '今天早上我...',
        romanization: 'Jīntiān zǎoshang wǒ...',
        translation: 'This morning I...',
      },
      {
        stepLabel: 'Core Idea',
        text: '刚才我忙着...',
        romanization: 'Gāngcái wǒ mángzhe...',
        translation: 'Just now I was busy with...',
      },
      {
        stepLabel: 'Quick Detail',
        text: '待会儿我打算...',
        romanization: 'Dāihuìr wǒ dǎsuàn...',
        translation: 'In a little while I plan to...',
      },
    ],
  },
  {
    id: 'zh-mm-2',
    language: 'zh',
    category: 'micro-monologue',
    title: '喜欢的小事 (A small thing I enjoy)',
    promptText: '说一件让你觉得很放松的小事，比如散步、听音乐或者喝咖啡。',
    romanization: 'Shuō yí jiàn ràng nǐ juéde hěn fàngsōng de xiǎoshì, bǐrú sànbù, tīng yīnyuè huòzhě hē kāfēi.',
    translation: 'Mention one small thing that makes you feel relaxed, like walking, listening to music, or drinking coffee.',
    scriptNote: 'Tone tip: "yí jiàn" (一 becomes 2nd tone before 4th tone jiàn).',
    fragments: [
      {
        stepLabel: 'Context',
        text: '平时累的时候...',
        romanization: 'Píngshí lèi de shíhou...',
        translation: 'Usually when I am tired...',
      },
      {
        stepLabel: 'Core Idea',
        text: '我喜欢...',
        romanization: 'Wǒ xǐhuan...',
        translation: 'I like to...',
      },
      {
        stepLabel: 'Quick Detail',
        text: '因为这让我觉得很舒服。',
        romanization: 'Yīnwèi zhè ràng wǒ juéde hěn shūfu.',
        translation: 'Because this makes me feel very comfortable.',
      },
    ],
  },
  {
    id: 'zh-sh-1',
    language: 'zh',
    category: 'shadowing',
    title: '慢一点没关系 (Slow is okay)',
    promptText: '说得慢一点没关系，重要的是把意思说出来。',
    romanization: 'Shuō de màn yìdiǎn méi guānxi, zhòngyào de shì bǎ yìsi shuō chūlái.',
    translation: 'It is okay to speak a little slowly; what matters is getting the meaning out.',
    scriptNote: 'Tone tip: Keep "méi guānxi" light on the final syllable (neutral tone).',
    fragments: [
      {
        stepLabel: 'Chunk 1',
        text: '说得慢一点没关系，',
        romanization: 'Shuō de màn yìdiǎn méi guānxi,',
        translation: 'Speaking a bit slowly is okay,',
      },
      {
        stepLabel: 'Chunk 2',
        text: '重要的是',
        romanization: 'zhòngyào de shì',
        translation: 'what matters is',
      },
      {
        stepLabel: 'Chunk 3',
        text: '把意思说出来。',
        romanization: 'bǎ yìsi shuō chūlái.',
        translation: 'speaking the meaning out loud.',
      },
    ],
  },
  {
    id: 'zh-note-intro',
    language: 'zh',
    category: 'quick-starter',
    title: '自我介绍 (Perkenalan diri)',
    promptText: '你好！我的名字是…，我今年…岁，很高兴认识你。',
    romanization: 'Nǐhǎo! Wǒ de míngzi shì..., wǒ jīnnián... suì, hěn gāoxìng rènshi nǐ.',
    translation: 'Halo! Nama saya..., tahun ini saya berumur... tahun, senang berkenalan denganmu.',
    scriptNote: 'Dari catatan Bab 1–2: Ganti titik-titik dengan namamu dan umurmu.',
    fragments: [
      {
        stepLabel: 'Context',
        text: '你好！我的名字是…，你可以叫我…',
        romanization: 'Nǐhǎo! Wǒ de míngzi shì..., nǐ kěyǐ jiào wǒ...',
        translation: 'Halo! Nama saya..., kamu bisa panggil saya...',
      },
      {
        stepLabel: 'Core Idea',
        text: '我今年…岁，我是学生 / 在公司工作。',
        romanization: 'Wǒ jīnnián... suì, wǒ shì xuésheng / zài gōngsī gōngzuò.',
        translation: 'Tahun ini umur saya... tahun, saya pelajar / kerja di kantor.',
      },
      {
        stepLabel: 'Quick Detail',
        text: '很高兴认识你！',
        romanization: 'Hěn gāoxìng rènshi nǐ!',
        translation: 'Senang berkenalan denganmu!',
      },
    ],
  },
  {
    id: 'zh-note-family',
    language: 'zh',
    category: 'micro-monologue',
    title: '我的家人 (Cerita keluarga)',
    promptText: '我家有四口人：爸爸、妈妈、弟弟和我。爸爸是医生，妈妈是老师。',
    romanization: 'Wǒ jiā yǒu sì kǒu rén: bàba, māma, dìdi hé wǒ. Bàba shì yīshēng, māma shì lǎoshī.',
    translation: 'Keluarga saya ada 4 orang: ayah, ibu, adik laki-laki, dan saya. Ayah dokter, ibu guru.',
    scriptNote: 'Dari catatan Bab 3–4: Pakai 口 (kǒu) untuk menghitung anggota keluarga, lalu sebutkan pekerjaan mereka.',
    fragments: [
      {
        stepLabel: 'Context',
        text: '我家有…口人：爸爸、妈妈…和我。',
        romanization: 'Wǒ jiā yǒu... kǒu rén: bàba, māma... hé wǒ.',
        translation: 'Keluarga saya ada... orang: ayah, ibu... dan saya.',
      },
      {
        stepLabel: 'Core Idea',
        text: '爸爸在医院工作，妈妈是老师。',
        romanization: 'Bàba zài yīyuàn gōngzuò, māma shì lǎoshī.',
        translation: 'Ayah bekerja di rumah sakit, ibu adalah guru.',
      },
      {
        stepLabel: 'Quick Detail',
        text: '晚上，我们一起吃饭、说话。',
        romanization: 'Wǎnshang, wǒmen yìqǐ chīfàn, shuōhuà.',
        translation: 'Malam hari, kami makan dan mengobrol bersama.',
      },
    ],
  },
  {
    id: 'zh-note-routine',
    language: 'zh',
    category: 'micro-monologue',
    title: '每天的作息 (Rutinitas harian)',
    promptText: '我每天早上六点起床。起床以后，我喝水、吃饭。回家以后，我听音乐。',
    romanization: 'Wǒ měitiān zǎoshang liù diǎn qǐchuáng. Qǐchuáng yǐhòu, wǒ hē shuǐ, chīfàn. Huí jiā yǐhòu, wǒ tīng yīnyuè.',
    translation: 'Setiap hari saya bangun jam 6 pagi. Setelah bangun, saya minum air dan makan. Setelah pulang, saya dengar musik.',
    scriptNote: 'Dari catatan Bab 6: Pakai 以前 (sebelum) dan 以后 (sesudah) untuk menyambung aktivitas.',
    fragments: [
      {
        stepLabel: 'Context',
        text: '我每天早上…点起床。',
        romanization: 'Wǒ měitiān zǎoshang... diǎn qǐchuáng.',
        translation: 'Setiap hari saya bangun jam... pagi.',
      },
      {
        stepLabel: 'Core Idea',
        text: '起床以后，我喝水、吃饭，然后去学校 / 上班。',
        romanization: 'Qǐchuáng yǐhòu, wǒ hē shuǐ, chīfàn, ránhòu qù xuéxiào / shàngbān.',
        translation: 'Setelah bangun, saya minum air, makan, lalu pergi ke sekolah / kerja.',
      },
      {
        stepLabel: 'Quick Detail',
        text: '回家以后，我听音乐，晚上十点半睡觉。',
        romanization: 'Huí jiā yǐhòu, wǒ tīng yīnyuè, wǎnshang shí diǎn bàn shuìjiào.',
        translation: 'Setelah pulang, saya dengar musik, jam 10.30 malam tidur.',
      },
    ],
  },
  {
    id: 'zh-note-saturday',
    language: 'zh',
    category: 'shadowing',
    title: '星期六的故事 (Cerita hari Sabtu)',
    promptText: '今天是星期六。早上八点，我起床了。我吃了一个苹果，喝了一杯水。',
    romanization: 'Jīntiān shì xīngqīliù. Zǎoshang bā diǎn, wǒ qǐchuáng le. Wǒ chī le yí gè píngguǒ, hē le yì bēi shuǐ.',
    translation: 'Hari ini hari Sabtu. Jam 8 pagi saya bangun. Saya makan satu apel dan minum segelas air.',
    scriptNote: 'Dari cerita hari Sabtumu: Dengarkan dulu lalu ikuti pelan per bagian.',
    fragments: [
      {
        stepLabel: 'Chunk 1',
        text: '今天是星期六。早上八点，我起床了。',
        romanization: 'Jīntiān shì xīngqīliù. Zǎoshang bā diǎn, wǒ qǐchuáng le.',
        translation: 'Hari ini hari Sabtu. Jam 8 pagi saya bangun.',
      },
      {
        stepLabel: 'Chunk 2',
        text: '我吃了一个苹果，喝了一杯水。',
        romanization: 'Wǒ chī le yí gè píngguǒ, hē le yì bēi shuǐ.',
        translation: 'Saya makan satu apel dan minum segelas air.',
      },
      {
        stepLabel: 'Chunk 3',
        text: '九点半，我和朋友去商店。',
        romanization: 'Jiǔ diǎn bàn, wǒ hé péngyou qù shāngdiàn.',
        translation: 'Jam 9.30, saya dan teman pergi ke toko.',
      },
    ],
  },

  // ========================
  // KOREAN PROMPTS
  // ========================
  {
    id: 'ko-qs-1',
    language: 'ko',
    category: 'quick-starter',
    title: '지금 기분 (Current feeling)',
    promptText: '오늘은 조금 피곤하지만 마음은 편해요.',
    romanization: 'Oneureun jogeum pigonhajiman maeumeun pyeonhaeyo.',
    translation: 'Today I am a little tired, but my mind is at ease.',
    scriptNote: 'Hangul guide: Notice liaison in 오늘 + 은 → [오느른] (o-neu-reun) and 마음 + 은 → [마으믄] (ma-eu-meun).',
    fragments: [
      {
        stepLabel: 'Context',
        text: '오늘은...',
        romanization: 'Oneureun...',
        translation: 'Today...',
      },
      {
        stepLabel: 'Core Idea',
        text: '조금 피곤해요 / 괜찮아요.',
        romanization: 'Jogeum pigonhaeyo / gwaenchanayo.',
        translation: 'I am a bit tired / okay.',
      },
      {
        stepLabel: 'Quick Detail',
        text: '그래서 천천히 하려고 해요.',
        romanization: 'Geuraeseo cheoncheonhi haryeogo haeyo.',
        translation: 'So I am trying to take it slow.',
      },
    ],
  },
  {
    id: 'ko-qs-2',
    language: 'ko',
    category: 'quick-starter',
    title: '잠깐 쉬기 (Taking a brief pause)',
    promptText: '잠깐 물 마시고 다시 시작할게요.',
    romanization: 'Jamkkan mul masigo dasi sijakhalgeyo.',
    translation: 'I will drink some water for a moment and start again.',
    scriptNote: 'Hangul guide: 시작할게요 is pronounced [시자칼께요] with tense ㄲ sound after ㄹ.',
    fragments: [
      {
        stepLabel: 'Context',
        text: '지금 잠깐...',
        romanization: 'Jigeum jamkkan...',
        translation: 'Right now for a moment...',
      },
      {
        stepLabel: 'Core Idea',
        text: '물이나 차를 마시고 싶어요.',
        romanization: 'Murina chareul masigo sipeoyo.',
        translation: 'I want to drink water or tea.',
      },
      {
        stepLabel: 'Quick Detail',
        text: '그 다음에 다시 할게요.',
        romanization: 'Geu daeume dasi halgeyo.',
        translation: 'After that I will do it again.',
      },
    ],
  },
  {
    id: 'ko-mm-1',
    language: 'ko',
    category: 'micro-monologue',
    title: '오늘 할 일 하나 (One thing today)',
    promptText: '오늘 꼭 하고 싶은 일이나 쉬고 싶은 이유를 짧게 말해 보세요.',
    romanization: 'Oneul kkok hago sipeun irina swigo sipeun iyureul jjalpge malhae boseyo.',
    translation: 'Try saying briefly one thing you want to do today, or why you want to rest.',
    scriptNote: 'Hangul guide: Speak in polite -아/어요 endings; keep sentences short rather than chaining long clauses.',
    fragments: [
      {
        stepLabel: 'Context',
        text: '오늘 저는...',
        romanization: 'Oneul jeoneun...',
        translation: 'Today I...',
      },
      {
        stepLabel: 'Core Idea',
        text: '하나만 집중해서 하고 싶어요.',
        romanization: 'Hanaman jipjunghaeseo hago sipeoyo.',
        translation: 'Want to focus on doing just one thing.',
      },
      {
        stepLabel: 'Quick Detail',
        text: '끝나면 편하게 쉴 거예요.',
        romanization: 'Kkeutnamyeon pyeonhage swil geoyeyo.',
        translation: 'When it is done, I will rest comfortably.',
      },
    ],
  },
  {
    id: 'ko-mm-2',
    language: 'ko',
    category: 'micro-monologue',
    title: '좋아하는 시간 (A favorite time of day)',
    promptText: '하루 중에서 가장 좋아하는 시간과 그 이유를 이야기해 보세요.',
    romanization: 'Haru jungeseo gajang joahaneun sigangwa geu iyureul iyagihae boseyo.',
    translation: 'Talk about your favorite time of the day and why you like it.',
    scriptNote: 'Hangul guide: 좋아하다 → [조아하다] (silent ㅎ between vowels).',
    fragments: [
      {
        stepLabel: 'Context',
        text: '하루 중에서 저는 아침/밤을 좋아해요.',
        romanization: 'Haru jungeseo jeoneun achim/bameul joahaeyo.',
        translation: 'In the day, I like morning/night.',
      },
      {
        stepLabel: 'Core Idea',
        text: '그 시간에는 조용해서 좋아요.',
        romanization: 'Geu siganeneun joyonghaeseo joayo.',
        translation: 'It is nice because that time is quiet.',
      },
      {
        stepLabel: 'Quick Detail',
        text: '보통 음악을 듣거나 산책해요.',
        romanization: 'Botong eumageul deutgeona sanchaekhaeyo.',
        translation: 'Usually I listen to music or take a walk.',
      },
    ],
  },
  {
    id: 'ko-sh-1',
    language: 'ko',
    category: 'shadowing',
    title: '완벽하지 않아도 돼요 (No need for perfection)',
    promptText: '완벽하지 않아도 괜찮아요. 한 문장씩 천천히 말해 봐요.',
    romanization: 'Wanbyeokhaji anado gwaenchanayo. Han munjangssik cheoncheonhi malhae bwayo.',
    translation: 'It is okay even if it is not perfect. Let us try speaking slowly, one sentence at a time.',
    scriptNote: 'Hangul guide: 완벽하지 → [완벼카지] (ㄱ+ㅎ aspirates to ㅋ); 한 문장씩 → pause lightly after 씩.',
    fragments: [
      {
        stepLabel: 'Chunk 1',
        text: '완벽하지 않아도 괜찮아요.',
        romanization: 'Wanbyeokhaji anado gwaenchanayo.',
        translation: 'Even if not perfect, it is okay.',
      },
      {
        stepLabel: 'Chunk 2',
        text: '한 문장씩',
        romanization: 'Han munjangssik',
        translation: 'One sentence at a time',
      },
      {
        stepLabel: 'Chunk 3',
        text: '천천히 말해 봐요.',
        romanization: 'cheoncheonhi malhae bwayo.',
        translation: 'try speaking slowly.',
      },
    ],
  },
];
