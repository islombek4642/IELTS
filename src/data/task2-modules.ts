import type { EssayModule, LessonItem, LessonStepId, ToolkitChunk } from "@/types/ielts";

function buildDefaultToolkit(essayLabel: string): Record<LessonStepId, ToolkitChunk> {
  return {
    understand: {
      step: "understand",
      starters: [
        `Identify the core debate in this ${essayLabel} prompt before writing.`,
        "Underline the absolute qualifiers (e.g., always, completely, only).",
      ],
      structure: [
        "1. Topic (general subject)",
        "2. Specific focus / controversy",
        "3. Exact question instruction",
      ],
      vocabulary: [
        {
          term: "core contention",
          meaning: {
            uz: "asosiy bahsli nuqta",
            ru: "ключевой предмет спора",
            en: "the central point of disagreement",
          },
        },
        {
          term: "scope of the prompt",
          meaning: {
            uz: "savol qamrovi",
            ru: "рамки вопроса",
            en: "boundaries of what the essay must answer",
          },
        },
      ],
    },
    intro: {
      step: "intro",
      starters: [
        "It is often argued that...",
        "While some contend that..., I firmly believe that...",
        "In recent decades, the debate surrounding... has intensified.",
      ],
      structure: [
        "Sentence 1: Paraphrase the background statement",
        "Sentence 2: Clear thesis statement answering the prompt directly",
      ],
      vocabulary: [
        {
          term: "widely debated",
          meaning: {
            uz: "keng muhokama qilinayotgan",
            ru: "широко обсуждаемый",
            en: "discussed by many people with different views",
          },
        },
        {
          term: "compelling case",
          meaning: {
            uz: "ishonarli dalil",
            ru: "убедительный аргумент",
            en: "a strong, persuasive argument",
          },
        },
      ],
    },
    body1: {
      step: "body1",
      starters: [
        "One primary reason why... is that...",
        "First and foremost, it is evident that...",
      ],
      structure: [
        "1. Topic Sentence (clear main idea)",
        "2. Explanation (why/how it works)",
        "3. Concrete Example",
        "4. Mini-link back to thesis",
      ],
      vocabulary: [
        {
          term: "exacerbate",
          meaning: {
            uz: "yanada kuchaytirmoq / og‘irlashtirmoq",
            ru: "усугублять",
            en: "to make a problem or situation worse",
          },
        },
        {
          term: "tangible impact",
          meaning: {
            uz: "sezilarli ta'sir",
            ru: "ощутимое влияние",
            en: "a clear, measurable effect",
          },
        },
      ],
    },
    body2: {
      step: "body2",
      starters: [
        "Furthermore, another crucial aspect to consider is...",
        "On the other hand, critics often point out that...",
      ],
      structure: [
        "1. Transition + Second Topic Sentence",
        "2. Deeper Explanation",
        "3. Supporting Example",
      ],
      vocabulary: [
        {
          term: "mitigate",
          meaning: {
            uz: "yumshatmoq / kamaytirmoq",
            ru: "смягчать",
            en: "to make less severe or harmful",
          },
        },
        {
          term: "long-term viability",
          meaning: {
            uz: "uzoq muddatli barqarorlik",
            ru: "долгосрочная жизнеспособность",
            en: "ability to succeed over a long period",
          },
        },
      ],
    },
    conclusion: {
      step: "conclusion",
      starters: [
        "In conclusion, although..., I maintain that...",
        "To summarize, the evidence suggests that...",
      ],
      structure: [
        "1. Restate thesis in fresh words",
        "2. Summarize main ideas from Body 1 & Body 2",
        "3. Zero new arguments",
      ],
      vocabulary: [
        {
          term: "on balance",
          meaning: {
            uz: "umumiy hisobda",
            ru: "в конечном счёте",
            en: "after considering all arguments",
          },
        },
      ],
    },
    full: {
      step: "full",
      starters: [
        "Check paragraph transitions and lexical variety across all 4 paragraphs.",
      ],
      structure: [
        "Introduction (40-50 words)",
        "Body 1 (90-100 words)",
        "Body 2 (90-100 words)",
        "Conclusion (35-45 words)",
      ],
      vocabulary: [
        {
          term: "cohesive progression",
          meaning: {
            uz: "mantiqiy bog‘liqlik",
            ru: "логическая связность",
            en: "smooth flow of ideas from start to finish",
          },
        },
      ],
    },
  };
}

const SAMPLE_FEEDBACK: LessonItem["sampleFeedback"] = [
  {
    criterion: "Task Response",
    status: "revise",
    sentence: "Remote work has many advantages and disadvantages for companies today.",
    issuePart: "advantages and disadvantages",
    explanation: {
      uz: "Savol sizdan fikringizga qo‘shilasizmi yoki yo‘qmi deb so‘ramoqda. Ikkala tomonni shunchaki sanash aniq pozitsiya bermaydi.",
      ru: "Вопрос спрашивает, согласны ли вы или нет. Простое упоминание плюсов и минусов не даёт чёткой позиции.",
      en: "The prompt asks whether you agree or disagree. Mentioning pros and cons without taking a clear stance weakens your thesis.",
    },
    guidingQuestion: {
      uz: "Sizningcha, masofaviy ish jamiyat uchun ko‘proq foydalimi yoki zararli? Shu fikrni bir jumlada aniq ayting.",
      ru: "Как вы считаете: удалённая работа приносит больше пользы или вреда? Сформулируйте это прямо в одном предложении.",
      en: "Do you believe remote work is largely beneficial or harmful overall? State that stance in one direct sentence.",
    },
    rewriteTask: {
      uz: "Thesis jumlangizni 'I firmly believe that...' yoki 'I largely agree that...' bilan qayta yozing.",
      ru: "Перепишите тезис, начав с 'I firmly believe that...' или 'I largely agree that...'.",
      en: "Rewrite your thesis starting with 'I firmly believe that...' or 'I largely agree that...'.",
    },
  },
  {
    criterion: "Grammar",
    status: "revise",
    sentence: "Many people thinks that working from home reduce stress.",
    issuePart: "thinks / reduce",
    explanation: {
      uz: "'People' ko‘plikdagi ot bo‘lgani uchun fe'lga -s qo‘shilmaydi. 'Working from home' esa birlikda, shuning uchun 'reduces' bo‘lishi kerak.",
      ru: "Существительное 'people' во множественном числе — глагол не требует -s. Герундий 'working from home' в единственном — нужно 'reduces'.",
      en: "Subject-verb agreement: 'people' is plural ('think'), while the gerund subject 'working from home' is singular ('reduces').",
    },
    guidingQuestion: {
      uz: "Har bir gapda ega (subject) birlikdami yoki ko‘plikdami — tekshirib chiqing.",
      ru: "Проверьте в каждом предложении, в каком числе стоит подлежащее.",
      en: "Check each clause: is the grammatical subject singular or plural?",
    },
    rewriteTask: {
      uz: "Shu gapni to‘g‘ri subject-verb agreement bilan qayta yozing.",
      ru: "Перепишите это предложение с правильным согласованием подлежащего и сказуемого.",
      en: "Rewrite the sentence with accurate subject-verb agreement.",
    },
  },
  {
    criterion: "Vocabulary",
    status: "pass",
    sentence: "Digital communication tools have reshaped modern workplace flexibility.",
    issuePart: "reshaped modern workplace flexibility",
    explanation: {
      uz: "Tabiiy va akademik kollokatsiya ishlatilgan ('reshaped', 'workplace flexibility').",
      ru: "Использованы естественные академические коллокации ('reshaped', 'workplace flexibility').",
      en: "Natural academic collocation ('reshaped modern workplace flexibility') fits Band 7+ Lexical Resource.",
    },
    guidingQuestion: {
      uz: "Keyingi paragrafda ham shunday aniq fe'l-ot birikmalarini saqlab qoling.",
      ru: "Сохраняйте такую же точность словосочетаний в следующем абзаце.",
      en: "Maintain this level of collocation precision in your next paragraph.",
    },
    rewriteTask: {
      uz: "O‘zgartirish shart emas — keyingi bosqichga o‘tishga tayyor.",
      ru: "Исправления не требуются — можно двигаться дальше.",
      en: "No rewrite needed for this sentence.",
    },
  },
];

export const TASK2_MODULES: EssayModule[] = [
  {
    id: 1,
    slug: "agree-disagree",
    title: {
      uz: "Agree or Disagree (Fikrga qo‘shilish)",
      ru: "Agree or Disagree (Согласие / Несогласие)",
      en: "Agree or Disagree",
    },
    description: {
      uz: "Aniq pozitsiya bildirish, bir tomonlama yoki muvozanatli dalil qurishni o‘rganing.",
      ru: "Научитесь формулировать чёткую позицию и выстраивать убедительную аргументацию.",
      en: "Learn to take a clear stance and build cohesive arguments from thesis to conclusion.",
    },
    status: "in_progress",
    masteryPercent: 35,
    toolkit: buildDefaultToolkit("Agree or Disagree"),
    lessons: [
      {
        slug: "remote-work-productivity",
        title: {
          uz: "1-dars: Masofaviy ish va unumdorlik",
          ru: "Урок 1: Удалённая работа и продуктивность",
          en: "Lesson 1: Remote Work & Productivity",
        },
        topicTag: "Work & Technology",
        prompt:
          "Some people believe that working from home increases employee productivity, while others argue it harms team collaboration. To what extent do you agree or disagree?",
        keyTerms: ["working from home", "employee productivity", "team collaboration", "to what extent"],
        positionOptions: [
          {
            uz: "To‘liq qo‘shilaman (unumdorlik oshadi)",
            ru: "Полностью согласен (продуктивность растёт)",
            en: "Strongly agree (productivity increases)",
          },
          {
            uz: "Qisman qo‘shilaman (vazifaga bog‘liq)",
            ru: "Частично согласен (зависит от задач)",
            en: "Partially agree (depends on role & structure)",
          },
          {
            uz: "Qo‘shilmayman (jamoaviy ish zarar ko‘radi)",
            ru: "Не согласен (командная работа страдает)",
            en: "Disagree (collaboration suffers overall)",
          },
        ],
        targetWords: 260,
        status: "in_progress",
        currentStep: "intro",
        sampleFeedback: SAMPLE_FEEDBACK,
      },
      {
        slug: "free-university-education",
        title: {
          uz: "2-dars: Bepul oliy ta'lim",
          ru: "Урок 2: Бесплатное высшее образование",
          en: "Lesson 2: Free University Education",
        },
        topicTag: "Education",
        prompt:
          "University education should be free for all students regardless of their financial background. Do you agree or disagree?",
        keyTerms: ["university education", "free for all", "financial background", "agree or disagree"],
        positionOptions: [
          {
            uz: "To‘liq qo‘shilaman (teng imkoniyat)",
            ru: "Полностью согласен (равный доступ)",
            en: "Agree (equal opportunity for all)",
          },
          {
            uz: "Qo‘shilmayman (byudjet va sifat)",
            ru: "Не согласен (нагрузка на бюджет)",
            en: "Disagree (fiscal strain and quality risks)",
          },
        ],
        targetWords: 260,
        status: "locked",
        currentStep: "understand",
        sampleFeedback: SAMPLE_FEEDBACK,
      },
      {
        slug: "public-transport-investment",
        title: {
          uz: "3-dars: Jamoat transportiga investitsiya",
          ru: "Урок 3: Инвестиции в общественный транспорт",
          en: "Lesson 3: Public Transport Investment",
        },
        topicTag: "Urbanization",
        prompt:
          "Governments should invest more money in public transportation than in building new roads. To what extent do you agree or disagree?",
        keyTerms: ["invest more money", "public transportation", "new roads"],
        positionOptions: [
          {
            uz: "Qo‘shilaman (tirbandlik va ekologiya)",
            ru: "Согласен (пробки и экология)",
            en: "Agree (reduces congestion and emissions)",
          },
          {
            uz: "Muvozanatli yondashuv kerak",
            ru: "Нужен сбалансированный подход",
            en: "Balanced approach needed",
          },
        ],
        targetWords: 260,
        status: "locked",
        currentStep: "understand",
        sampleFeedback: SAMPLE_FEEDBACK,
      },
    ],
  },
  {
    id: 2,
    slug: "discuss-both-views",
    title: {
      uz: "Discuss Both Views (Ikkala fikrni muhokama qilish)",
      ru: "Discuss Both Views (Обе точки зрения)",
      en: "Discuss Both Views",
    },
    description: {
      uz: "Har ikki qarashni xolis tahlil qilib, oxirida o‘z xulosangizni berishni o‘rganing.",
      ru: "Научитесь объективно раскрывать обе стороны и формулировать своё мнение.",
      en: "Analyze two opposing viewpoints fairly before presenting your own reasoned opinion.",
    },
    status: "locked",
    masteryPercent: 0,
    toolkit: buildDefaultToolkit("Discuss Both Views"),
    lessons: [
      {
        slug: "children-competitive-sports",
        title: {
          uz: "1-dars: Bolalar va raqobatli sport",
          ru: "Урок 1: Дети и соревновательный спорт",
          en: "Lesson 1: Competitive Sports for Children",
        },
        topicTag: "Society & Youth",
        prompt:
          "Some people think competitive sports teach children valuable life lessons, while others believe they create unnecessary pressure. Discuss both views and give your own opinion.",
        keyTerms: ["competitive sports", "life lessons", "unnecessary pressure", "discuss both views"],
        positionOptions: [
          {
            uz: "Ikkala tomonni ko‘rib chiqib, foydasi ko‘proq deyman",
            ru: "Раскрыть обе стороны и поддержать пользу спорта",
            en: "Discuss both, support balanced competition",
          },
        ],
        targetWords: 270,
        status: "locked",
        currentStep: "understand",
        sampleFeedback: SAMPLE_FEEDBACK,
      },
      {
        slug: "space-exploration-vs-earth",
        title: {
          uz: "2-dars: Kosmos tadqiqoti vs Yer muammolari",
          ru: "Урок 2: Космос или земные проблемы",
          en: "Lesson 2: Space Exploration vs Earth Needs",
        },
        topicTag: "Science & Policy",
        prompt:
          "Some argue that funding space exploration is a waste of resources, while others think it is essential for humanity's future. Discuss both views and give your opinion.",
        keyTerms: ["space exploration", "waste of resources", "humanity's future"],
        positionOptions: [
          {
            uz: "Kosmik tadqiqotlar uzoq muddatda muhim",
            ru: "Космос важен в долгосрочной перспективе",
            en: "Space research drives long-term innovation",
          },
        ],
        targetWords: 270,
        status: "locked",
        currentStep: "understand",
        sampleFeedback: SAMPLE_FEEDBACK,
      },
    ],
  },
  {
    id: 3,
    slug: "advantages-disadvantages",
    title: {
      uz: "Advantages and Disadvantages (Afzallik va kamchiliklar)",
      ru: "Advantages and Disadvantages (Плюсы и минусы)",
      en: "Advantages and Disadvantages",
    },
    description: {
      uz: "Foyda va zarar tomonlarini muvozanatli solishtirish va baholashni mashq qiling.",
      ru: "Тренируйтесь сравнивать преимущества и недостатки в академическом стиле.",
      en: "Compare benefits and drawbacks clearly and weigh which side carries more weight.",
    },
    status: "locked",
    masteryPercent: 0,
    toolkit: buildDefaultToolkit("Advantages and Disadvantages"),
    lessons: [
      {
        slug: "gap-year-before-university",
        title: {
          uz: "1-dars: Universitetdan oldingi bo‘sh yil (Gap Year)",
          ru: "Урок 1: Год перерыва перед университетом",
          en: "Lesson 1: Taking a Gap Year",
        },
        topicTag: "Education",
        prompt:
          "In some countries, young people are encouraged to work or travel for a year between finishing high school and starting university. Do the advantages outweigh the disadvantages?",
        keyTerms: ["work or travel", "high school", "advantages outweigh disadvantages"],
        positionOptions: [
          {
            uz: "Afzalliklari kamchiliklaridan ustun",
            ru: "Преимущества перевешивают недостатки",
            en: "Advantages outweigh disadvantages",
          },
        ],
        targetWords: 265,
        status: "locked",
        currentStep: "understand",
        sampleFeedback: SAMPLE_FEEDBACK,
      },
      {
        slug: "international-tourism-growth",
        title: {
          uz: "2-dars: Xalqaro turizmning o‘sishi",
          ru: "Урок 2: Рост международного туризма",
          en: "Lesson 2: Growth of International Tourism",
        },
        topicTag: "Global Economy",
        prompt:
          "International travel has become much more affordable in recent decades. What are the advantages and disadvantages of this trend?",
        keyTerms: ["international travel", "affordable", "advantages and disadvantages"],
        positionOptions: [
          {
            uz: "Iqtisodiy foyda vs madaniy/ekologik bosim",
            ru: "Экономическая выгода против экологической нагрузки",
            en: "Economic boost vs environmental pressure",
          },
        ],
        targetWords: 265,
        status: "locked",
        currentStep: "understand",
        sampleFeedback: SAMPLE_FEEDBACK,
      },
    ],
  },
  {
    id: 4,
    slug: "problems-solutions",
    title: {
      uz: "Problems and Solutions (Muammo va yechimlar)",
      ru: "Problems and Solutions (Проблемы и решения)",
      en: "Problems and Solutions",
    },
    description: {
      uz: "Muammoni aniq tasvirlab, unga mos realistik yechimlar taklif qilishni o‘rganing.",
      ru: "Научитесь точно формулировать проблемы и предлагать логичные решения.",
      en: "Link specific societal problems directly to practical, realistic policy solutions.",
    },
    status: "locked",
    masteryPercent: 0,
    toolkit: buildDefaultToolkit("Problems and Solutions"),
    lessons: [
      {
        slug: "urban-traffic-congestion",
        title: {
          uz: "1-dars: Shaharlarda tirbandlik muammosi",
          ru: "Урок 1: Проблема пробок в мегаполисах",
          en: "Lesson 1: Urban Traffic Congestion",
        },
        topicTag: "Cities",
        prompt:
          "Traffic congestion is becoming a major issue in many large cities. What problems does this cause, and what solutions can be implemented?",
        keyTerms: ["traffic congestion", "problems", "solutions"],
        positionOptions: [
          {
            uz: "Iqtisodiy yo‘qotish va havo ifloslanishi + jamoat transporti islohoti",
            ru: "Потеря времени и загрязнение + реформа транспорта",
            en: "Lost productivity & pollution + transit reform",
          },
        ],
        targetWords: 265,
        status: "locked",
        currentStep: "understand",
        sampleFeedback: SAMPLE_FEEDBACK,
      },
      {
        slug: "screen-time-sedentary-lifestyle",
        title: {
          uz: "2-dars: Kamharakatlik va ekran vaqti",
          ru: "Урок 2: Малоподвижный образ жизни и экраны",
          en: "Lesson 2: Sedentary Lifestyles",
        },
        topicTag: "Health",
        prompt:
          "People today spend more time sitting in front of screens than ever before. What problems does this create, and how can they be solved?",
        keyTerms: ["sitting in front of screens", "problems", "solved"],
        positionOptions: [
          {
            uz: "Sog‘liq muammolari + maktab va ishxona dasturlari",
            ru: "Проблемы со здоровьем + программы активности",
            en: "Health decline + workplace & school initiatives",
          },
        ],
        targetWords: 265,
        status: "locked",
        currentStep: "understand",
        sampleFeedback: SAMPLE_FEEDBACK,
      },
    ],
  },
  {
    id: 5,
    slug: "two-part-questions",
    title: {
      uz: "Two-part Questions (Ikki qismli savollar)",
      ru: "Two-part Questions (Двойные вопросы)",
      en: "Two-part Questions",
    },
    description: {
      uz: "Ikkita alohida savolning har biriga teng va chuqur javob berishni mashq qiling.",
      ru: "Освойте структуру ответа на два независимых вопроса внутри одного задания.",
      en: "Address both distinct questions evenly across dedicated body paragraphs.",
    },
    status: "locked",
    masteryPercent: 0,
    toolkit: buildDefaultToolkit("Two-part Questions"),
    lessons: [
      {
        slug: "shopping-as-leisure",
        title: {
          uz: "1-dars: Xarid qilish hordiq sifatida",
          ru: "Урок 1: Шопинг как досуг",
          en: "Lesson 1: Shopping as a Leisure Activity",
        },
        topicTag: "Lifestyle",
        prompt:
          "Nowadays, many people treat shopping as a form of entertainment rather than a necessity. Why is this happening, and is it a positive or negative development?",
        keyTerms: ["shopping", "entertainment", "why is this happening", "positive or negative"],
        positionOptions: [
          {
            uz: "Sababi: marketing va savdo markazlari; Baho: ko‘proq salbiy",
            ru: "Причина: маркетинг и ТЦ; Оценка: скорее негативно",
            en: "Driven by marketing; largely negative due to overconsumption",
          },
        ],
        targetWords: 270,
        status: "locked",
        currentStep: "understand",
        sampleFeedback: SAMPLE_FEEDBACK,
      },
      {
        slug: "career-changes-midlife",
        title: {
          uz: "2-dars: Kasbni tez-tez almashtirish",
          ru: "Урок 2: Частая смена карьеры",
          en: "Lesson 2: Frequent Career Changes",
        },
        topicTag: "Work",
        prompt:
          "People today change their jobs and careers much more often than previous generations. Why does this occur, and how does it affect society?",
        keyTerms: ["change jobs", "why does this occur", "affect society"],
        positionOptions: [
          {
            uz: "Texnologiya va moslashuvchanlik; Ta'siri: dinamik, lekin barqarorlik kam",
            ru: "Технологии и гибкость; Влияние: динамика против нестабильности",
            en: "Tech shifts; creates dynamic yet less predictable careers",
          },
        ],
        targetWords: 270,
        status: "locked",
        currentStep: "understand",
        sampleFeedback: SAMPLE_FEEDBACK,
      },
    ],
  },
  {
    id: 6,
    slug: "causes-effects",
    title: {
      uz: "Causes and Effects (Sabab va oqibatlar)",
      ru: "Causes and Effects (Причины и следствия)",
      en: "Causes and Effects",
    },
    description: {
      uz: "Hodisaning ildiz sabablarini uning jamiyatdagi oqibatlari bilan bog‘lashni o‘rganing.",
      ru: "Научитесь связывать глубинные причины явлений с их последствиями.",
      en: "Trace root causes cleanly to their short- and long-term consequences.",
    },
    status: "locked",
    masteryPercent: 0,
    toolkit: buildDefaultToolkit("Causes and Effects"),
    lessons: [
      {
        slug: "fast-food-consumption",
        title: {
          uz: "1-dars: Fast-food iste'moli oshishi",
          ru: "Урок 1: Рост потребления фастфуда",
          en: "Lesson 1: Rising Fast-Food Consumption",
        },
        topicTag: "Health & Diet",
        prompt:
          "In many countries, traditional diets are being replaced by fast food. What are the causes of this trend, and what effects does it have on individuals and society?",
        keyTerms: ["traditional diets", "fast food", "causes", "effects"],
        positionOptions: [
          {
            uz: "Sabab: band turmush tarzi; Oqibat: sog‘liq va tibbiyot xarajatlari",
            ru: "Причина: нехватка времени; Последствия: здоровье и нагрузка на медицину",
            en: "Busy schedules; health decline and healthcare costs",
          },
        ],
        targetWords: 265,
        status: "locked",
        currentStep: "understand",
        sampleFeedback: SAMPLE_FEEDBACK,
      },
      {
        slug: "delaying-parenthood",
        title: {
          uz: "2-dars: Kech oila qurish tendensiyasi",
          ru: "Урок 2: Позднее создание семьи",
          en: "Lesson 2: Delaying Parenthood",
        },
        topicTag: "Demographics",
        prompt:
          "More people are choosing to have children later in life than in the past. What are the reasons for this, and what are its effects on families and society?",
        keyTerms: ["children later in life", "reasons", "effects"],
        positionOptions: [
          {
            uz: "Sabab: karyera va uy-joy narxi; Oqibat: qarish va moliyaviy tayyorgarlik",
            ru: "Причина: карьера и жильё; Последствия: демография и зрелое родительство",
            en: "Career & housing costs; aging demographics vs financial readiness",
          },
        ],
        targetWords: 265,
        status: "locked",
        currentStep: "understand",
        sampleFeedback: SAMPLE_FEEDBACK,
      },
    ],
  },
  {
    id: 7,
    slug: "causes-solutions",
    title: {
      uz: "Causes and Solutions (Sabab va yechimlar)",
      ru: "Causes and Solutions (Причины и решения)",
      en: "Causes and Solutions",
    },
    description: {
      uz: "Sabablarni chuqur tahlil qilib, aynan o‘sha sabablarni bartaraf etuvchi yechimlar yozing.",
      ru: "Анализируйте причины и предлагайте меры, устраняющие именно эти причины.",
      en: "Diagnose why an issue happens and propose targeted solutions that address those causes.",
    },
    status: "locked",
    masteryPercent: 0,
    toolkit: buildDefaultToolkit("Causes and Solutions"),
    lessons: [
      {
        slug: "youth-unemployment",
        title: {
          uz: "1-dars: Yoshlar o‘rtasida ishsizlik",
          ru: "Урок 1: Безработица среди молодёжи",
          en: "Lesson 1: Youth Unemployment",
        },
        topicTag: "Economy",
        prompt:
          "Youth unemployment is rising in many regions despite higher university graduation rates. Why is this happening, and what measures can address it?",
        keyTerms: ["youth unemployment", "graduation rates", "why", "measures"],
        positionOptions: [
          {
            uz: "Sabab: nazariya va amaliyot uzilishi; Yechim: dual ta'lim",
            ru: "Причина: разрыв образования и рынка; Решение: стажировки и практика",
            en: "Skills mismatch; vocational & internship partnerships",
          },
        ],
        targetWords: 265,
        status: "locked",
        currentStep: "understand",
        sampleFeedback: SAMPLE_FEEDBACK,
      },
      {
        slug: "plastic-waste-oceans",
        title: {
          uz: "2-dars: Plastik chiqindilar muammosi",
          ru: "Урок 2: Проблема пластиковых отходов",
          en: "Lesson 2: Plastic Waste Crisis",
        },
        topicTag: "Environment",
        prompt:
          "Despite recycling campaigns, plastic waste continues to increase globally. What are the causes of this, and how can governments and individuals solve it?",
        keyTerms: ["plastic waste", "causes", "governments and individuals"],
        positionOptions: [
          {
            uz: "Sabab: arzon qadoqlash; Yechim: qonuniy cheklov va qayta ishlash",
            ru: "Причина: дешёвая упаковка; Решение: налоги и переработка",
            en: "Cheap single-use packaging; regulation and circular packaging",
          },
        ],
        targetWords: 265,
        status: "locked",
        currentStep: "understand",
        sampleFeedback: SAMPLE_FEEDBACK,
      },
    ],
  },
  {
    id: 8,
    slug: "positive-negative-development",
    title: {
      uz: "Positive or Negative Development",
      ru: "Positive or Negative Development",
      en: "Positive or Negative Development",
    },
    description: {
      uz: "Zamonaviy o‘zgarishlarga aniq baho berish va dalillarni bir yo‘nalishda jamlashni o‘rganing.",
      ru: "Научитесь давать чёткую оценку современным тенденциям и последовательно её защищать.",
      en: "Evaluate whether a modern trend is positive or negative with clear, consistent reasoning.",
    },
    status: "locked",
    masteryPercent: 0,
    toolkit: buildDefaultToolkit("Positive or Negative Development"),
    lessons: [
      {
        slug: "ai-in-daily-decisions",
        title: {
          uz: "1-dars: Kundalik hayotda sun'iy intellekt",
          ru: "Урок 1: ИИ в повседневных решениях",
          en: "Lesson 1: AI in Everyday Decisions",
        },
        topicTag: "Technology",
        prompt:
          "People increasingly rely on artificial intelligence algorithms to make daily decisions about news, shopping, and health. Is this a positive or negative development?",
        keyTerms: ["artificial intelligence", "daily decisions", "positive or negative"],
        positionOptions: [
          {
            uz: "Asosan ijobiy (qulaylik), lekin shaffoflik kerak",
            ru: "В целом позитивно, но нужна прозрачность",
            en: "Largely positive with oversight safeguards",
          },
          {
            uz: "Asosan salbiy (mustaqil fikrlash kamayadi)",
            ru: "В целом негативно (снижение критического мышления)",
            en: "Largely negative due to dependency risks",
          },
        ],
        targetWords: 265,
        status: "locked",
        currentStep: "understand",
        sampleFeedback: SAMPLE_FEEDBACK,
      },
      {
        slug: "cashless-society",
        title: {
          uz: "2-dars: Naqd pulsiz jamiyatga o‘tish",
          ru: "Урок 2: Переход к безналичному обществу",
          en: "Lesson 2: Moving Toward a Cashless Society",
        },
        topicTag: "Finance & Society",
        prompt:
          "Many countries are rapidly moving toward a cashless society where all payments are digital. Is this a positive or negative development?",
        keyTerms: ["cashless society", "digital payments", "positive or negative"],
        positionOptions: [
          {
            uz: "Ijobiy (tezlik va shaffoflik)",
            ru: "Позитивно (скорость и прозрачность)",
            en: "Positive overall (efficiency & transparency)",
          },
        ],
        targetWords: 265,
        status: "locked",
        currentStep: "understand",
        sampleFeedback: SAMPLE_FEEDBACK,
      },
    ],
  },
];

export function getModuleBySlug(slug: string): EssayModule | undefined {
  return TASK2_MODULES.find((m) => m.slug === slug);
}

export function getLessonBySlug(
  moduleSlug: string,
  lessonSlug: string
): { module: EssayModule; lesson: LessonItem } | undefined {
  const mod = getModuleBySlug(moduleSlug);
  if (!mod) return undefined;
  const lesson = mod.lessons.find((l) => l.slug === lessonSlug);
  if (!lesson) return undefined;
  return { module: mod, lesson };
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

