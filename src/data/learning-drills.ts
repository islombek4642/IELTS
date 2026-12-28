import type { LocalizedText } from "@/types/ielts";

export interface MicroDrillQuestion {
  id: string;
  question: LocalizedText;
  options: string[];
  correctIndex: number;
  explanation: LocalizedText;
}

export interface LearningModuleGuide {
  strategySteps: LocalizedText[];
  commonTraps: LocalizedText[];
  passageOrScript?: string;
  drills: MicroDrillQuestion[];
  mockHref: string;
}

export const LISTENING_GUIDES: Record<string, LearningModuleGuide> = {
  "part-1": {
    mockHref: "/mock/listening",
    strategySteps: [
      {
        uz: "Audio boshlanishidan oldin 30 soniyada bo‘sh joydan oldingi va keyingi so‘zlarni o‘qing (ism, sana, narx yoki telefon raqami kutilayotganini aniqlang).",
        ru: "За 30 секунд до начала аудио просмотрите слова до и после пропуска (определите, ожидается ли имя, дата, цена или номер).",
        en: "Use the 30-second preview to predict the word type needed (name, date, price, or phone number).",
      },
      {
        uz: "So‘z chekloviga (masalan, ONE WORD AND/OR A NUMBER) qat'iy amal qiling.",
        ru: "Строго соблюдайте лимит слов (например, ONE WORD AND/OR A NUMBER).",
        en: "Strictly obey the word limit (e.g. ONE WORD AND/OR A NUMBER).",
      },
    ],
    commonTraps: [
      {
        uz: "Suhbatdosh avval noto‘g‘ri sana yoki narxni aytib, darhol 'Oh, sorry, actually it's...' deb tuzatadi — doim oxirgi tasdiqlangan javobni yozing.",
        ru: "Собеседник часто называет дату или цену и сразу поправляет себя («Actually, no...») — записывайте последний вариант.",
        en: "Speakers frequently self-correct dates, prices, or postcodes — always wait for the final confirmed detail.",
      },
    ],
    passageOrScript:
      "Receptionist: Good morning, Riverside Sports Centre. Can I take your surname? / Caller: Yes, it's Henderson, H-E-N-D-E-R-S-O-N. / Receptionist: And when would you like to start? / Caller: This Tuesday, the 14th... oh wait, my shift changed, so let's make it Thursday the 16th of May. / Receptionist: That's £35 per month, or £30 if you pay annually.",
    drills: [
      {
        id: "l-p1-1",
        question: {
          uz: "Yuqoridagi dialogga ko‘ra, a'zolik qaysi sanadan boshlanadi?",
          ru: "Согласно диалогу, с какой даты начинается абонемент?",
          en: "Based on the dialogue, on which date does the membership start?",
        },
        options: ["14th May", "16th May", "30th May"],
        correctIndex: 1,
        explanation: {
          uz: "Qo‘ng‘iroq qiluvchi avval 14-sanani aytadi, lekin darhol 'oh wait, my shift changed, so let's make it Thursday the 16th of May' deb tuzatadi.",
          ru: "Звонящий сначала называет 14-е число, но сразу исправляет на 16 мая.",
          en: "The caller initially says the 14th, then self-corrects to Thursday the 16th of May.",
        },
      },
    ],
  },
  "form-note-completion": {
    mockHref: "/mock/listening",
    strategySteps: [
      {
        uz: "Sarlavha va o‘q belgilariga qarab ma'ruza yoki suhbat oqimini kuzatib boring.",
        ru: "Следите за заголовками и пунктами списка, чтобы не потерять место в аудио.",
        en: "Follow headings and bullet points to track where the speaker is in the recording.",
      },
    ],
    commonTraps: [
      {
        uz: "Savolda 'cost of...' deb yozilgan bo‘lsa va siz javobga '£' yoki 'dollars' ni qayta yozsangiz, so‘z limiti buzilishi mumkin.",
        ru: "Не дублируйте единицы измерения или предлоги, которые уже стоят рядом с пропуском.",
        en: "Avoid repeating prepositions or currency symbols already printed next to the gap.",
      },
    ],
    passageOrScript:
      "Guide: Welcome to the City Museum. Our temporary exhibition on Ancient Ceramics runs until Friday, and entry to the main hall is free, though the special workshop requires a £12 booking fee.",
    drills: [
      {
        id: "l-fnc-1",
        question: {
          uz: "Complete the note: 'Special workshop fee: £______'",
          ru: "Заполните пропуск: 'Special workshop fee: £______'",
          en: "Complete the note: 'Special workshop fee: £______'",
        },
        options: ["free", "12", "£12"],
        correctIndex: 1,
        explanation: {
          uz: "£ belgisi allaqachon berilgani uchun faqat '12' yoziladi.",
          ru: "Знак £ уже указан перед пропуском, поэтому пишем только 12.",
          en: "Because the £ symbol is already printed before the blank, write '12'.",
        },
      },
    ],
  },
};

export const READING_GUIDES: Record<string, LearningModuleGuide> = {
  "true-false-not-given": {
    mockHref: "/mock/reading",
    strategySteps: [
      {
        uz: "Savoldagi asosiy faktlarni (ot, son, fe'l, cheklovchi so‘zlar: 'only', 'always', 'most') belgilang.",
        ru: "Выделите ключевые факты и ограничители (only, always, most) в утверждении.",
        en: "Underline key facts and qualifiers (only, always, most, never) in the statement.",
      },
      {
        uz: "Matnda aynan shu joyni toping: ma'no bir xil bo‘lsa TRUE, qarama-qarshi bo‘lsa FALSE, matnda umuman aytilmagan bo‘lsa NOT GIVEN.",
        ru: "Сравните смысл с текстом: совпадает — TRUE, противоречит — FALSE, информации нет — NOT GIVEN.",
        en: "Match meaning against the text: same = TRUE, contradicts = FALSE, absent = NOT GIVEN.",
      },
    ],
    commonTraps: [
      {
        uz: "FALSE va NOT GIVEN ni adashtirmang: FALSE da matnda aniq zid ma'lumot bo‘ladi; NOT GIVEN da esa tasdiqlovchi ham, inkor qiluvchi ham dalil yo‘q.",
        ru: "Не путайте FALSE и NOT GIVEN: для FALSE в тексте должно быть прямое противоречие.",
        en: "Don't confuse FALSE with NOT GIVEN: FALSE requires an explicit contradiction in the text.",
      },
    ],
    passageOrScript:
      "During the 19th century, urban planners in London initially resisted underground railways due to concerns over ventilation. However, once steam-powered trains were adapted with condensers in 1863, passenger numbers exceeded expectations.",
    drills: [
      {
        id: "r-tfng-1",
        question: {
          uz: "Statement: 'London planners immediately welcomed the idea of underground railways.'",
          ru: "Утверждение: 'London planners immediately welcomed the idea of underground railways.'",
          en: "Statement: 'London planners immediately welcomed the idea of underground railways.'",
        },
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        correctIndex: 1,
        explanation: {
          uz: "Matnda 'initially resisted' (dastlab qarshilik ko‘rsatgan) deyilgan — bu 'immediately welcomed' ga to‘g‘ridan-to‘g‘ri zid, demak FALSE.",
          ru: "В тексте сказано «initially resisted» (сначала сопротивлялись), что прямо противоречит утверждению — FALSE.",
          en: "The text says they 'initially resisted', which directly contradicts 'immediately welcomed' -> FALSE.",
        },
      },
      {
        id: "r-tfng-2",
        question: {
          uz: "Statement: 'Ticket prices in 1863 were lower than horse-drawn bus fares.'",
          ru: "Утверждение: 'Ticket prices in 1863 were lower than horse-drawn bus fares.'",
          en: "Statement: 'Ticket prices in 1863 were lower than horse-drawn bus fares.'",
        },
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        correctIndex: 2,
        explanation: {
          uz: "Matnda chipta narxlari yoki avtobuslar haqida umuman ma'lumot berilmagan — NOT GIVEN.",
          ru: "В тексте нет никакой информации о ценах на билеты или автобусах — NOT GIVEN.",
          en: "Ticket prices and bus fares are never mentioned in the passage -> NOT GIVEN.",
        },
      },
    ],
  },
  "matching-headings": {
    mockHref: "/mock/reading",
    strategySteps: [
      {
        uz: "Avval barcha sarlavhalarni (i–viii) o‘qing va ularning asosiy farqini belgilang.",
        ru: "Сначала прочитайте все заголовки (i–viii) и отметьте их главные отличия.",
        en: "Read all headings first and note the core focus of each.",
      },
      {
        uz: "Paragrafning birinchi va oxirgi jumlasini o‘qib, umumiy g‘oyani (Topic Sentence) toping — bitta detalga aldanmang.",
        ru: "Ищите главную мысль всего абзаца, а не совпадение одного отдельного слова.",
        en: "Identify the main idea of the whole paragraph rather than matching a single isolated word.",
      },
    ],
    commonTraps: [
      {
        uz: "Paragrafda bitta so‘z sarlavhadagi so‘z bilan bir xil bo‘lsa ham, agar u faqat misol bo‘lsa, asosiy sarlavha bo‘la olmaydi.",
        ru: "Одинаковое слово в абзаце и заголовке часто бывает ловушкой, если оно встречается лишь в примере.",
        en: "Exact word matches are often traps when the word only appears inside a minor example.",
      },
    ],
    passageOrScript:
      "Paragraph B: Although solar panels have dropped in price by 80% over the past decade, storing that energy during cloudy weeks remains expensive. Lithium-ion batteries degrade after several thousand cycles, prompting engineers to test compressed-air caverns and molten-salt tanks.",
    drills: [
      {
        id: "r-mh-1",
        question: {
          uz: "Paragraph B uchun eng mos sarlavhani tanlang:",
          ru: "Выберите наиболее подходящий заголовок для Paragraph B:",
          en: "Choose the best heading for Paragraph B:",
        },
        options: [
          "i. How solar panels are manufactured",
          "ii. Challenges and alternatives in energy storage",
          "iii. Why governments stopped funding solar power",
        ],
        correctIndex: 1,
        explanation: {
          uz: "Paragraf asosiy e'tiborni energiyani saqlash qiyinchiliklari ('storing... remains expensive') va muqobil yechimlarga qaratadi.",
          ru: "Весь абзац посвящён трудностям хранения энергии и поиску альтернатив.",
          en: "The paragraph focuses on the cost/difficulty of energy storage and alternative methods.",
        },
      },
    ],
  },
};

const DEFAULT_LISTENING_GUIDE: LearningModuleGuide = {
  mockHref: "/mock/listening",
  strategySteps: [
    {
      uz: "Savoldagi kalit so‘zlarni belgilang va audioda ularning sinonimlarini kuting.",
      ru: "Подчеркните ключевые слова в вопросе и ожидайте их синонимы в аудио.",
      en: "Underline keywords in the question and listen for paraphrases or synonyms.",
    },
    {
      uz: "Javob o‘tib ketsa, to‘xtab qolmang — keyingi savolga diqqatni qarating.",
      ru: "Если пропустили ответ, не застревайте — сразу переключайтесь на следующий вопрос.",
      en: "If you miss an answer, move on immediately so you don't lose the next question.",
    },
  ],
  commonTraps: [
    {
      uz: "Chalg‘ituvchi variantlar (distractors): barcha variantlar audioda tilga olinishi mumkin, lekin faqat bittasi savol shartiga mos keladi.",
      ru: "Дистракторы: все варианты могут прозвучать в записи, но лишь один точно отвечает на вопрос.",
      en: "Distractors: all options may be mentioned in the audio, but only one accurately answers the prompt.",
    },
  ],
  passageOrScript:
    "Tutor: Many students assume the library stays open until midnight during exams, whereas in fact it closes at 10 p.m., while the 24-hour study hub on the second floor remains accessible.",
  drills: [
    {
      id: "l-def-1",
      question: {
        uz: "Imtihon paytida asosiy kutubxona soat nechada yopiladi?",
        ru: "Во сколько закрывается основная библиотека во время экзаменов?",
        en: "What time does the main library close during exams?",
      },
      options: ["Midnight", "10 p.m.", "Open 24 hours"],
      correctIndex: 1,
      explanation: {
        uz: "'Midnight' — bu noto‘g‘ri taxmin ('assume'), '24-hour' esa faqat 2-qavatdagi study hub ga tegishli. Asosiy kutubxona 10 p.m. da yopiladi.",
        ru: "Midnight — ошибочное предположение, 24 часа работает только зал на 2 этаже. Библиотека закрывается в 10 p.m.",
        en: "Midnight is a false assumption, and 24-hour applies to the study hub. The library closes at 10 p.m.",
      },
    },
  ],
};

const DEFAULT_READING_GUIDE: LearningModuleGuide = {
  mockHref: "/mock/reading",
  strategySteps: [
    {
      uz: "Matnni so‘zma-so‘z tarjima qilmang: Skimming (umumiy g‘oya) va Scanning (kerakli faktni qidirish) texnikasidan foydalaning.",
      ru: "Не переводите текст дословно: используйте Skimming и Scanning для быстрого поиска фактов.",
      en: "Avoid word-by-word translation: combine skimming for structure with scanning for specific facts.",
    },
    {
      uz: "Savoldagi so‘zlarning matndagi sinonimlarini topib, ikki marta tekshiring.",
      ru: "Ищите перефразированные версии ключевых слов из вопроса в тексте.",
      en: "Locate paraphrased equivalents of the question's keywords in the passage.",
    },
  ],
  commonTraps: [
    {
      uz: "Tashqi bilimga tayanmang — faqat matnda yozilgan ma'lumot asosida javob bering.",
      ru: "Не опирайтесь на фоновые знания — отвечайте строго по тексту.",
      en: "Never rely on outside knowledge; answer strictly from what is stated in the text.",
    },
  ],
  passageOrScript:
    "Researchers found that vertical farms use up to 95% less water than open-field agriculture because nutrient-rich mist is recirculated inside sealed chambers.",
  drills: [
    {
      id: "r-def-1",
      question: {
        uz: "Nima uchun vertikal fermalar suvni kamroq sarflaydi?",
        ru: "Почему вертикальные фермы расходуют меньше воды?",
        en: "Why do vertical farms consume less water?",
      },
      options: [
        "They rely on natural rainfall",
        "Nutrient mist is recycled in closed rooms",
        "The crops require no water at all",
      ],
      correctIndex: 1,
      explanation: {
        uz: "Matnda 'recirculated inside sealed chambers' (yopiq kameralarda qayta aylantiriladi) deb aniq tushuntirilgan.",
        ru: "В тексте указано, что питательный туман циркулирует повторно в закрытых камерах.",
        en: "The text states nutrient-rich mist is recirculated inside sealed chambers.",
      },
    },
  ],
};

export function getListeningGuide(slug: string): LearningModuleGuide {
  return LISTENING_GUIDES[slug] ?? DEFAULT_LISTENING_GUIDE;
}

export function getReadingGuide(slug: string): LearningModuleGuide {
  return READING_GUIDES[slug] ?? DEFAULT_READING_GUIDE;
}

export const SPEAKING_PRACTICE_CARDS: Record<
  string,
  { question: string; tips: LocalizedText[] }[]
> = {
  "part-1": [
    {
      question: "Do you prefer working or studying in the morning or at night? Why?",
      tips: [
        {
          uz: "2–3 ta aniq jumla bilan javob bering: to‘g‘ridan-to‘g‘ri javob + sabab + qisqa misol.",
          ru: "Отвечайте в 2–3 предложения: прямой ответ + причина + короткий пример.",
          en: "Aim for 2–3 sentences: direct answer + reason + brief personal example.",
        },
      ],
    },
    {
      question: "What kind of music do you usually listen to when you want to relax?",
      tips: [
        {
          uz: "'I like...' o‘rniga 'I'm really into...' yoki 'I tend to unwind with...' kabi iboralarni ishlating.",
          ru: "Вместо простого «I like» используйте «I'm really into...» или «I tend to unwind with...».",
          en: "Upgrade 'I like' to natural collocations like 'I tend to unwind with...'.",
        },
      ],
    },
    {
      question: "How has your hometown changed over the last few years?",
      tips: [
        {
          uz: "Present Perfect ('has become', 'have built') va o‘tmish bilan taqqoslash ('used to be') dan foydalaning.",
          ru: "Используйте Present Perfect и сравнение с прошлым ('used to be').",
          en: "Use Present Perfect ('has grown') and 'used to be' to show change over time.",
        },
      ],
    },
    {
      question: "Do you spend much time reading books or articles? What topics interest you?",
      tips: [
        {
          uz: "Ha/Yo‘q deb to‘xtamang — qaysi janr va qachon o‘qishingizni ham ayting.",
          ru: "Не ограничивайтесь «да/нет» — уточните жанр и когда вы обычно читаете.",
          en: "Avoid short yes/no answers — mention preferred genres and when you read.",
        },
      ],
    },
    {
      question: "How often do you use public transport, and what do you like or dislike about it?",
      tips: [
        {
          uz: "Chastota ravishlari ('on a daily basis', 'every now and then') va bitta ijobiy/salbiy tomonni ayting.",
          ru: "Используйте наречия частоты и назовите один плюс или минус.",
          en: "Use frequency phrases ('on a daily basis') and give one concrete pro or con.",
        },
      ],
    },
    {
      question: "Is there a daily routine you try to follow on weekdays?",
      tips: [
        {
          uz: "Vaqt ketma-ketligi ('first thing in the morning', 'later on') bilan ravon bog‘lang.",
          ru: "Связывайте события по времени ('first thing in the morning', 'later on').",
          en: "Link your day smoothly with time markers ('first thing in the morning', 'later on').",
        },
      ],
    },
  ],
  "part-2": [
    {
      question:
        "Describe an object that is important to you. You should say: what the object is, where you got it, how long you have had it, and explain why it is important to you.",
      tips: [
        {
          uz: "Tense-Timeline (PDF Toolkit): hozirgi holat (Setup) -> qayerdan olganingiz (Past Simple) -> o‘tmishdagi voqea (Past Perfect) -> bugungi ahamiyati (Present Perfect) -> kelajak.",
          ru: "Tense-Timeline (из PDF Toolkit): настоящее -> прошлое -> Past Perfect -> Present Perfect -> будущее.",
          en: "Use the 5-stage Tense-Timeline from your PDF Toolkit: Setup -> Backstory -> Turning point -> Present impact -> Future.",
        },
      ],
    },
    {
      question:
        "Describe a teacher who has influenced you. You should say: who this teacher is, what subject they taught, what they were like, and explain how they influenced you.",
      tips: [
        {
          uz: "O‘qituvchi xarakterini aniq sifatlar ('patient', 'demanding yet fair') va bitta real dars voqeasi bilan tasvirlang.",
          ru: "Опишите характер учителя точными прилагательными и приведите один конкретный случай из урока.",
          en: "Describe the teacher's personality with vivid adjectives and one specific classroom memory.",
        },
      ],
    },
    {
      question:
        "Describe a place you visited that you found relaxing. You should say: where the place is, when you went there, what you did there, and explain why you found it relaxing.",
      tips: [
        {
          uz: "Joyning muhitini (tovush, havo, manzara) tasvirlab, 2 daqiqalik nutqni to‘ldiring.",
          ru: "Опишите атмосферу места (звуки, воздух, пейзаж), чтобы уверенно говорить 2 минуты.",
          en: "Include sensory details (atmosphere, sounds, scenery) to sustain a natural 2-minute talk.",
        },
      ],
    },
    {
      question:
        "Describe a time when you helped someone. You should say: who you helped, what the situation was, what you did, and explain how you felt about it.",
      tips: [
        {
          uz: "Voqeani ketma-ketlikda aytib, oxirida tuyg‘ularingiz va xulosangizga ko‘proq vaqt ajrating.",
          ru: "Расскажите историю по порядку и уделите особое внимание вашим эмоциям и выводу.",
          en: "Narrate the situation clearly and spend enough time explaining how it made you feel.",
        },
      ],
    },
    {
      question:
        "Describe a skill you learned outside of school or university. You should say: what the skill is, when and where you learned it, who helped you, and explain how it has been useful.",
      tips: [
        {
          uz: "Ko‘nikmani o‘rganishdagi qiyinchilik va hozirgi foydasini misol bilan tushuntiring.",
          ru: "Объясните, что было сложным в обучении и как этот навык помогает вам сейчас.",
          en: "Highlight an initial challenge you overcame and how the skill benefits you today.",
        },
      ],
    },
  ],
  "part-3": [
    {
      question:
        "Why do some people find it harder to learn new practical skills as they get older?",
      tips: [
        {
          uz: "O‘zingiz haqingizda emas, jamiyat haqida umumiy fikr bildiring; sabab va oqibat bog‘lovchilaridan foydalaning.",
          ru: "Говорите обобщённо о людях и обществе, используя аргументы и сравнения.",
          en: "Speak abstractly about society rather than only yourself; develop cause-and-effect points.",
        },
      ],
    },
    {
      question:
        "How has modern technology changed the way teachers and students interact in classrooms?",
      tips: [
        {
          uz: "O‘tmish va hozirni solishtiring ('Whereas in the past..., nowadays...') hamda ikki tomonlama fikr ayting.",
          ru: "Сравните прошлое и настоящее ('Whereas in the past..., nowadays...') и покажите обе стороны.",
          en: "Compare past and present ('Whereas in the past..., nowadays...') and weigh both pros and cons.",
        },
      ],
    },
    {
      question:
        "Do you think people today value material possessions more than experiences? Why?",
      tips: [
        {
          uz: "Avlodlar o‘rtasidagi farqni (yoshlar vs kattalar) keltirib, javobingizni kengaytiring.",
          ru: "Расширьте ответ через сравнение разных поколений (молодёжь и старшее поколение).",
          en: "Extend your answer by contrasting different age groups or lifestyles.",
        },
      ],
    },
    {
      question:
        "Why do many people prefer visiting natural places rather than busy cities to reduce stress?",
      tips: [
        {
          uz: "Shahar shovqini va tabiat sokinligi ta'sirini aniq sabablar bilan solishtiring.",
          ru: "Сравните влияние городского шума и спокойствия природы с конкретными аргументами.",
          en: "Contrast urban overstimulation with the restorative effect of nature using clear examples.",
        },
      ],
    },
    {
      question:
        "In what ways can communities encourage people to help one another more often?",
      tips: [
        {
          uz: "Bir nechta amaliy yechim (volontyorlik, mahalla tadbirlari) keltirib, natijasini tushuntiring.",
          ru: "Предложите 2–3 практических решения (волонтёрство, локальные инициативы) и их эффект.",
          en: "Offer two distinct solutions (e.g., local volunteering, shared spaces) and explain their impact.",
        },
      ],
    },
    {
      question:
        "Should schools focus more on practical life skills or academic subjects? What is the right balance?",
      tips: [
        {
          uz: "Bir tomonlama javob bermang — muvozanatli nuqtai nazar ('While academic literacy is essential, practical skills...') bildiring.",
          ru: "Избегайте крайностей — покажите баланс ('While academic literacy is essential...').",
          en: "Give a balanced evaluation ('While academic foundations matter, practical skills...').",
        },
      ],
    },
  ],
};

