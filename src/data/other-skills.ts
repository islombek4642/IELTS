import type { LocalizedText } from "@/types/ielts";

export interface SkillSubSection {
  slug: string;
  code: string;
  isMock?: boolean;
  title: LocalizedText;
  description: LocalizedText;
  plannedFeatures: LocalizedText[];
}

export const LISTENING_SECTIONS: SkillSubSection[] = [
  {
    slug: "part-1",
    code: "01",
    isMock: true,
    title: {
      uz: "Part 1 — Kundalik suhbat",
      ru: "Part 1 — Повседневный диалог",
      en: "Part 1 — Everyday Conversation",
    },
    description: {
      uz: "2 kishi o‘rtasidagi kundalik muloqot: ro‘yxatdan o‘tish, bron qilish, raqamlar va imlo aniqligi.",
      ru: "Диалог двух людей: бронирование, регистрация, точность чисел и правописания.",
      en: "Two-speaker everyday dialogue focusing on forms, dates, numbers, and spelling.",
    },
    plannedFeatures: [
      {
        uz: "Raqam, sana va ism-familiya imlo mashqlari",
        ru: "Тренировка чисел, дат и диктовки имён",
        en: "Number, date, and name-spelling drills",
      },
      {
        uz: "Chalg‘ituvchi tuzoqlarni (distractors) aniqlash",
        ru: "Выявление ловушек и самоисправлений диктора",
        en: "Distractor & self-correction detection",
      },
    ],
  },
  {
    slug: "part-2",
    code: "02",
    isMock: true,
    title: {
      uz: "Part 2 — Kundalik monolog",
      ru: "Part 2 — Повседневный монолог",
      en: "Part 2 — Everyday Monologue",
    },
    description: {
      uz: "1 ta ma'ruzachi: bino xaritasi, ekskursiya, tadbir jadvali va yo‘nalishlarni tushunish.",
      ru: "Один спикер: карты помещений, экскурсии, расписания и ориентирование.",
      en: "Single speaker covering maps, tours, local facilities, and schedules.",
    },
    plannedFeatures: [
      {
        uz: "Xarita va sxema (Map Labelling) mashqlari",
        ru: "Интерактивные задания на маркировку карт",
        en: "Interactive map & plan labelling drills",
      },
      {
        uz: "Multiple Choice savollarida kalit so‘z sinonimlari",
        ru: "Работа с синонимами в Multiple Choice",
        en: "Synonym tracking in Multiple Choice",
      },
    ],
  },
  {
    slug: "part-3",
    code: "03",
    isMock: true,
    title: {
      uz: "Part 3 — Akademik muhokama",
      ru: "Part 3 — Академическое обсуждение",
      en: "Part 3 — Academic Discussion",
    },
    description: {
      uz: "Talabalar va o‘qituvchi o‘rtasidagi ilmiy suhbat: kelishuv, rad etish va fikr o‘zgarishlari.",
      ru: "Диалог студентов и преподавателя: согласие, возражения и смена мнений.",
      en: "2–4 speaker academic tutorial focusing on agreement, attitude, and research plans.",
    },
    plannedFeatures: [
      {
        uz: "Spikerlar pozitsiyasini farqlash (Matching)",
        ru: "Различение позиций разных спикеров",
        en: "Speaker attitude & opinion matching",
      },
      {
        uz: "Murakkab akademik sinonimlar tahlili",
        ru: "Разбор сложных академических перефразировок",
        en: "Academic paraphrasing breakdown",
      },
    ],
  },
  {
    slug: "part-4",
    code: "04",
    isMock: true,
    title: {
      uz: "Part 4 — Akademik ma'ruza",
      ru: "Part 4 — Академическая лекция",
      en: "Part 4 — Academic Lecture",
    },
    description: {
      uz: "To‘xtovsiz universitet ma'ruzasi: eslatmalarni to‘ldirish (Note Completion) va tuzilma belgilari.",
      ru: "Непрерывная лекция: заполнение конспекта и отслеживание структуры речи.",
      en: "Continuous university lecture focusing on note completion and signposting.",
    },
    plannedFeatures: [
      {
        uz: "Signposting (nutq yo‘nalishini) kuzatish",
        ru: "Отслеживание маркеров перехода в лекции",
        en: "Signposting & lecture structure tracking",
      },
      {
        uz: "One Word Only / No More Than Two Words qoidalari",
        ru: "Строгая проверка лимита слов и грамматики",
        en: "Word-limit & grammatical fit verification",
      },
    ],
  },
  {
    slug: "form-note-completion",
    code: "05",
    title: {
      uz: "Form / Note / Table Completion",
      ru: "Form / Note / Table Completion",
      en: "Form, Note & Table Completion",
    },
    description: {
      uz: "Bo‘sh joylarni so‘z limiti va grammatik moslik asosida to‘ldirish.",
      ru: "Заполнение пропусков с учётом лимита слов и грамматики.",
      en: "Filling gaps accurately within strict word limits and grammar constraints.",
    },
    plannedFeatures: [
      {
        uz: "Audio oldidan javob turini bashorat qilish (Prediction)",
        ru: "Предсказание части речи и типа ответа до аудио",
        en: "Pre-listening part-of-speech prediction",
      },
      {
        uz: "Imlo va birlik/ko‘plik aniqligi",
        ru: "Проверка орфографии и единственного/множественного числа",
        en: "Spelling & singular/plural accuracy checks",
      },
    ],
  },
  {
    slug: "multiple-choice",
    code: "06",
    title: {
      uz: "Multiple Choice",
      ru: "Multiple Choice",
      en: "Multiple Choice",
    },
    description: {
      uz: "Chalg‘ituvchi variantlarni (distractors) chiqarib tashlash va sinonimlarni tutish.",
      ru: "Отсеивание ловушек и отслеживание синонимов в аудио.",
      en: "Eliminating distractors and catching paraphrased answers in speech.",
    },
    plannedFeatures: [
      {
        uz: "Har bir noto‘g‘ri variant nega tuzoq ekanini tushuntirish",
        ru: "Разбор каждой неверной опции-ловушки",
        en: "AI explanation of why wrong options are traps",
      },
    ],
  },
  {
    slug: "matching",
    code: "07",
    title: {
      uz: "Matching",
      ru: "Matching",
      en: "Matching",
    },
    description: {
      uz: "Spikerlarning fikrlari yoki obyektlarni ro‘yxatdagi variantlarga moslashtirish.",
      ru: "Сопоставление мнений спикеров или объектов со списком опций.",
      en: "Matching speaker opinions, features, or criteria to listed options.",
    },
    plannedFeatures: [
      {
        uz: "Fikr ohangini (rozi / shubhali / qarshi) ajratish",
        ru: "Распознавание отношения спикера (согласие / сомнение)",
        en: "Speaker attitude & stance recognition",
      },
    ],
  },
  {
    slug: "map-diagram-labelling",
    code: "08",
    title: {
      uz: "Map / Plan / Diagram Labelling",
      ru: "Map / Plan / Diagram Labelling",
      en: "Map, Plan & Diagram Labelling",
    },
    description: {
      uz: "Xarita bo‘ylab yo‘nalishlar va bino qismlarini joylashtirish.",
      ru: "Ориентирование по карте и маркировка планов/схем.",
      en: "Following spatial directions on maps, floor plans, and diagrams.",
    },
    plannedFeatures: [
      {
        uz: "Joylashuv predloglari va yo‘nalish fe'llarini mashq qilish",
        ru: "Тренировка предлогов места и ориентирования",
        en: "Spatial prepositions & navigation drills",
      },
    ],
  },
  {
    slug: "sentence-short-answer",
    code: "09",
    title: {
      uz: "Sentence Completion & Short-Answer",
      ru: "Sentence Completion & Short-Answer",
      en: "Sentence Completion & Short-Answer",
    },
    description: {
      uz: "Gaplarni mantiqiy yakunlash va qisqa aniq javoblar yozish.",
      ru: "Завершение предложений и краткие точные ответы.",
      en: "Completing sentences and answering direct questions within word limits.",
    },
    plannedFeatures: [
      {
        uz: "Paraphrase qilingan savol bilan audiodagi iborani bog‘lash",
        ru: "Связывание перефразированного вопроса с аудио",
        en: "Linking paraphrased prompts to exact audio phrases",
      },
    ],
  },
];

export const READING_SECTIONS: SkillSubSection[] = [
  {
    slug: "passage-1",
    code: "01",
    isMock: true,
    title: {
      uz: "Passage 1 — Faktik va tavsifiy matn",
      ru: "Passage 1 — Фактический и описательный текст",
      en: "Passage 1 — Factual & Descriptive Text",
    },
    description: {
      uz: "Tezkor skanerlash, True / False / Not Given va jadval/matn to‘ldirish ko‘nikmalari.",
      ru: "Быстрый сканинг, True / False / Not Given и заполнение таблиц/пропусков.",
      en: "Scanning speed, True / False / Not Given, and note or table completion.",
    },
    plannedFeatures: [
      {
        uz: "Matn ichida dalilni (evidence) belgilash",
        ru: "Подсветка точного доказательства в тексте",
        en: "In-passage evidence highlighting",
      },
      {
        uz: "False vs Not Given farqini AI bilan tushunish",
        ru: "AI-разбор разницы между False и Not Given",
        en: "AI breakdown of False vs Not Given traps",
      },
    ],
  },
  {
    slug: "passage-2",
    code: "02",
    isMock: true,
    title: {
      uz: "Passage 2 — Tahliliy va jarayon matni",
      ru: "Passage 2 — Аналитический текст",
      en: "Passage 2 — Analytical & Process Text",
    },
    description: {
      uz: "Matching Headings, Matching Information va paragrafning asosiy g‘oyasini topish.",
      ru: "Matching Headings, Matching Information и поиск главной идеи абзаца.",
      en: "Matching Headings, Matching Information, and main-idea extraction.",
    },
    plannedFeatures: [
      {
        uz: "Sarlavha moslash (Matching Headings) mashqlari",
        ru: "Пошаговый подбор заголовков к абзацам",
        en: "Step-by-step Matching Headings drills",
      },
      {
        uz: "Summary Completion va sinonimlar xaritasi",
        ru: "Заполнение резюме и карта синонимов",
        en: "Summary completion & synonym mapping",
      },
    ],
  },
  {
    slug: "passage-3",
    code: "03",
    isMock: true,
    title: {
      uz: "Passage 3 — Murakkab bahsli matn",
      ru: "Passage 3 — Сложный дискуссионный текст",
      en: "Passage 3 — Complex Argumentative Text",
    },
    description: {
      uz: "Yes / No / Not Given, muallif nuqtai nazari va murakkab Multiple Choice savollari.",
      ru: "Yes / No / Not Given, позиция автора и сложный Multiple Choice.",
      en: "Yes / No / Not Given, writer's claims, and inference-based Multiple Choice.",
    },
    plannedFeatures: [
      {
        uz: "Muallif ohangi va yashirin da'volarni aniqlash",
        ru: "Анализ тона автора и скрытых утверждений",
        en: "Author tone & implied claim analysis",
      },
      {
        uz: "Vaqt boshqaruvi (20 daqiqalik taymer)",
        ru: "Тайм-менеджмент с 20-минутным таймером",
        en: "20-minute passage pacing mode",
      },
    ],
  },
  {
    slug: "true-false-not-given",
    code: "04",
    title: {
      uz: "True / False / Not Given & Yes / No / Not Given",
      ru: "True / False / Not Given и Yes / No / Not Given",
      en: "True/False/Not Given & Yes/No/Not Given",
    },
    description: {
      uz: "Matndagi fakt yoki muallif fikri qarama-qarshimi (False/No) yoki umuman berilmaganmi (Not Given) — aniq ajratish.",
      ru: "Точное различение противоречия (False/No) и отсутствия информации (Not Given).",
      en: "Distinguishing direct contradiction (False/No) from missing evidence (Not Given).",
    },
    plannedFeatures: [
      {
        uz: "Matndagi aniq dalil jumlasini ko‘rsatib tushuntirish",
        ru: "Разбор с подсветкой точного предложения-доказательства",
        en: "Sentence-level evidence verification",
      },
    ],
  },
  {
    slug: "matching-headings",
    code: "05",
    title: {
      uz: "Matching Headings",
      ru: "Matching Headings",
      en: "Matching Headings",
    },
    description: {
      uz: "Har bir paragrafning asosiy g‘oyasiga mos sarlavha tanlash.",
      ru: "Подбор точного заголовка к главной идее каждого абзаца.",
      en: "Identifying the central aim of each paragraph rather than isolated details.",
    },
    plannedFeatures: [
      {
        uz: "Topic Sentence va umumiy xulosa asosida sarlavha topish",
        ru: "Поиск заголовка через главную мысль абзаца",
        en: "Main-idea vs minor-detail filtering",
      },
    ],
  },
  {
    slug: "matching-information",
    code: "06",
    title: {
      uz: "Matching Information / Features / Endings",
      ru: "Matching Information / Features / Endings",
      en: "Matching Information, Features & Endings",
    },
    description: {
      uz: "Ma'lumot qaysi paragrafda joylashgani, olimlar fikri va gap yakunlarini moslash.",
      ru: "Поиск информации по абзацам, сопоставление имён и окончаний предложений.",
      en: "Locating specific details, matching researchers' claims, and completing sentence endings.",
    },
    plannedFeatures: [
      {
        uz: "Skanerlash va sinonim izlash mashqlari",
        ru: "Упражнения на сканирование и поиск синонимов",
        en: "Targeted scanning & synonym drills",
      },
    ],
  },
  {
    slug: "multiple-choice",
    code: "07",
    title: {
      uz: "Multiple Choice",
      ru: "Multiple Choice",
      en: "Multiple Choice",
    },
    description: {
      uz: "Chalg‘ituvchi variantlarni inkor etib, matn ma'nosiga to‘liq mos javobni topish.",
      ru: "Исключение дистракторов и выбор точного варианта ответа.",
      en: "Eliminating partial truths and extreme qualifiers to pick the exact answer.",
    },
    plannedFeatures: [
      {
        uz: "Chalg‘ituvchi variantlar tahlili",
        ru: "Разбор типичных ловушек в вариантах ответа",
        en: "Distractor elimination walkthroughs",
      },
    ],
  },
  {
    slug: "summary-completion",
    code: "08",
    title: {
      uz: "Summary / Note / Table / Flow-chart Completion",
      ru: "Summary / Note / Table / Flow-chart Completion",
      en: "Summary, Note, Table & Flow-chart Completion",
    },
    description: {
      uz: "Matndan to‘g‘ri so‘zni olish yoki so‘z bankidan (Word Bank) mosini tanlash.",
      ru: "Заполнение резюме и таблиц словами из текста или списка.",
      en: "Completing summaries and charts using exact words or word banks.",
    },
    plannedFeatures: [
      {
        uz: "Grammatik moslik va so‘z chegarasi tekshiruvi",
        ru: "Проверка грамматики и лимита слов",
        en: "Grammar fit & word-limit checks",
      },
    ],
  },
  {
    slug: "diagram-short-answer",
    code: "09",
    title: {
      uz: "Diagram Labelling & Short-Answer",
      ru: "Diagram Labelling & Short-Answer",
      en: "Diagram Labelling & Short-Answer",
    },
    description: {
      uz: "Matn asosida sxema qismlarini belgilash va qisqa savollarga javob berish.",
      ru: "Маркировка схем по тексту и краткие ответы на вопросы.",
      en: "Labelling technical diagrams and answering factual short questions.",
    },
    plannedFeatures: [
      {
        uz: "Vizual sxema bilan matn qismini bog‘lash",
        ru: "Связывание схемы с нужным фрагментом текста",
        en: "Diagram-to-paragraph mapping",
      },
    ],
  },
];

export const SPEAKING_SECTIONS: SkillSubSection[] = [
  {
    slug: "part-1",
    code: "01",
    isMock: true,
    title: {
      uz: "Part 1 — Tanishuv va kundalik savollar",
      ru: "Part 1 — Знакомство и повседневные темы",
      en: "Part 1 — Introduction & Interview",
    },
    description: {
      uz: "4–5 daqiqalik qisqa va tabiiy javoblar: ish, o‘qish, shahar, sevimli mashg‘ulotlar.",
      ru: "4–5 минут естественных ответов: работа, учёба, город, хобби.",
      en: "4–5 minute natural responses on familiar everyday topics.",
    },
    plannedFeatures: [
      {
        uz: "1–2 jumlada qotib qolmasdan javobni kengaytirish",
        ru: "Расширение ответа без заученных шаблонов",
        en: "Natural answer-extension coaching",
      },
      {
        uz: "Ovoz yozish va ravonlik (Fluency) tahlili",
        ru: "Запись голоса и анализ беглости речи",
        en: "Voice recording & fluency diagnostics",
      },
    ],
  },
  {
    slug: "part-2",
    code: "02",
    isMock: true,
    title: {
      uz: "Part 2 — Cue Card (2 daqiqalik monolog)",
      ru: "Part 2 — Cue Card (2-минутный монолог)",
      en: "Part 2 — Individual Long Turn (Cue Card)",
    },
    description: {
      uz: "1 daqiqa tayyorgarlik va 2 daqiqa uzluksiz hikoya qilish ko‘nikmasi.",
      ru: "1 минута подготовки и 2 минуты связного рассказа по карточке.",
      en: "1-minute note-taking and 2-minute structured storytelling.",
    },
    plannedFeatures: [
      {
        uz: "1 daqiqalik reja tuzish taymeri",
        ru: "Таймер на 1 минуту подготовки заметок",
        en: "1-minute guided prep timer",
      },
      {
        uz: "Hikoyani mantiqiy bog‘lash va leksik boyitish",
        ru: "Логическая связность и лексический апгрейд",
        en: "Cohesive storytelling & lexical upgrade",
      },
    ],
  },
  {
    slug: "part-3",
    code: "03",
    isMock: true,
    title: {
      uz: "Part 3 — Chuqur muhokama",
      ru: "Part 3 — Глубокая дискуссия",
      en: "Part 3 — Two-Way Discussion",
    },
    description: {
      uz: "4–5 daqiqalik abstrakt savollar: sabab, solishtirish, kelajak prognozi va dalillash.",
      ru: "4–5 минут абстрактных вопросов: причины, сравнение и аргументация.",
      en: "4–5 minute abstract discussion: comparing, justifying, and speculating.",
    },
    plannedFeatures: [
      {
        uz: "Band 7.5+ uchun murakkab grammatik konstruksiyalar",
        ru: "Сложные грамматические конструкции на Band 7.5+",
        en: "Complex structures for Band 7.5+",
      },
      {
        uz: "AI suhbatdosh bilan jonli savol-javob",
        ru: "Живой диалог с AI-экзаменатором",
        en: "Interactive follow-up questioning with AI",
      },
    ],
  },
];

export const WRITING_TASK1_SECTIONS: SkillSubSection[] = [
  {
    slug: "line-graph",
    code: "01",
    title: {
      uz: "Line Graph — Chiziqli grafik",
      ru: "Line Graph — Линейный график",
      en: "Line Graph",
    },
    description: {
      uz: "Vaqt davomidagi o‘sish, pasayish, cho‘qqi va kesishish nuqtalarini tasvirlash.",
      ru: "Описание трендов во времени: рост, спад, пики и точки пересечения.",
      en: "Describing trends over time, peaks, troughs, and rates of change.",
    },
    plannedFeatures: [
      {
        uz: "Overview-first mashqi: asosiy trendni 2 jumlada jamlash",
        ru: "Тренировка Overview: главные тренды в 2 предложениях",
        en: "Overview-first drill summarizing main trends",
      },
      {
        uz: "Trend fe'llari va ravishlar aniqligi (rose sharply vs steady growth)",
        ru: "Точность глаголов и наречий динамики",
        en: "Accuracy of trend verbs, nouns, and adverbs",
      },
    ],
  },
  {
    slug: "bar-chart",
    code: "02",
    title: {
      uz: "Bar Chart — Ustunli diagramma",
      ru: "Bar Chart — Столбчатая диаграмма",
      en: "Bar Chart",
    },
    description: {
      uz: "Kategoriyalarni solishtirish, eng yuqori va eng past ko‘rsatkichlarni guruhlash.",
      ru: "Сравнение категорий, группировка максимальных и минимальных значений.",
      en: "Comparing categories, grouping extremes, and static vs dynamic comparisons.",
    },
    plannedFeatures: [
      {
        uz: "Ma'lumotlarni mantiqiy guruhlash (Grouping)",
        ru: "Логическая группировка данных по абзацам",
        en: "Logical data grouping across body paragraphs",
      },
      {
        uz: "Solishtirma konstruksiyalar (whereas, while, twice as high)",
        ru: "Сравнительные конструкции (whereas, twice as high)",
        en: "Comparative grammar structures",
      },
    ],
  },
  {
    slug: "pie-chart",
    code: "03",
    title: {
      uz: "Pie Chart — Doiraviy diagramma",
      ru: "Pie Chart — Круговая диаграмма",
      en: "Pie Chart",
    },
    description: {
      uz: "Ulush va foizlarni ifodalash (accounted for, comprised, constituted).",
      ru: "Описание долей и процентов (accounted for, comprised).",
      en: "Expressing proportions, fractions, and percentage shares.",
    },
    plannedFeatures: [
      {
        uz: "Foizlarni kasr va ulushlar bilan almashtirish",
        ru: "Замена процентов на дроби и доли",
        en: "Paraphrasing percentages into fractions & shares",
      },
      {
        uz: "Ikkita Pie Chart o‘rtasidagi o‘zgarishni tahlil qilish",
        ru: "Сравнение изменений между двумя диаграммами",
        en: "Multi-chart comparison mastery",
      },
    ],
  },
  {
    slug: "table",
    code: "04",
    title: {
      uz: "Table — Jadval tahlili",
      ru: "Table — Таблица данных",
      en: "Table",
    },
    description: {
      uz: "Ko‘p sonli raqamlar ichidan eng muhim ko‘rsatkichlarni ajratib olish.",
      ru: "Выбор ключевых показателей из большого объёма цифр.",
      en: "Selecting key highs, lows, and patterns from dense numerical tables.",
    },
    plannedFeatures: [
      {
        uz: "Barcha raqamlarni sanamasdan asosiy farqlarni tanlash",
        ru: "Отбор главных отличий без перечисления всех чисел",
        en: "Selective reporting without listing every figure",
      },
      {
        uz: "Qator va ustun bo‘yicha guruhlash strategiyasi",
        ru: "Стратегия группировки по строкам и столбцам",
        en: "Row vs column grouping strategy",
      },
    ],
  },
  {
    slug: "map",
    code: "05",
    title: {
      uz: "Map — Xarita o‘zgarishlari",
      ru: "Map — Изменения на карте",
      en: "Map",
    },
    description: {
      uz: "Hududiy o‘zgarishlarni Passive Voice va joylashuv predloglari bilan tasvirlash.",
      ru: "Описание изменений территории через Passive Voice и предлоги места.",
      en: "Describing spatial changes using passive voice and location prepositions.",
    },
    plannedFeatures: [
      {
        uz: "Shimol/janub va joylashuv iboralari (to the north of, adjacent to)",
        ru: "Предлоги направления и расположения",
        en: "Directional & spatial prepositions",
      },
      {
        uz: "Was demolished / was replaced by kabi Passive Voice mashqlari",
        ru: "Отработка Passive Voice для перестройки объектов",
        en: "Passive voice transformations for redevelopment",
      },
    ],
  },
  {
    slug: "process-diagram",
    code: "06",
    title: {
      uz: "Process Diagram — Jarayon sxemasi",
      ru: "Process Diagram — Схема процесса",
      en: "Process Diagram",
    },
    description: {
      uz: "Bosqichma-bosqich ishlab chiqarish yoki tabiiy siklni izchil tasvirlash.",
      ru: "Последовательное описание этапов производства или природного цикла.",
      en: "Sequencing linear manufacturing steps or natural cycles clearly.",
    },
    plannedFeatures: [
      {
        uz: "Ketma-ketlik bog‘lovchilari (Initially, Subsequently, Finally)",
        ru: "Связки последовательности этапов",
        en: "Sequencing linkers & stage transitions",
      },
      {
        uz: "Ishlab chiqarishda Passive Voice qo‘llash",
        ru: "Использование Passive Voice в описании процессов",
        en: "Process passive voice accuracy",
      },
    ],
  },
  {
    slug: "mixed-charts",
    code: "07",
    title: {
      uz: "Mixed Charts — Aralash grafiklar",
      ru: "Mixed Charts — Смешанные графики",
      en: "Mixed Charts / Multiple Graphs",
    },
    description: {
      uz: "Ikkita turli grafikni (masalan, Line + Table yoki Bar + Pie) bitta mantiqiy hisobotda bog‘lash.",
      ru: "Объединение двух разных графиков (например, Line + Table) в одном отчёте.",
      en: "Synthesizing two complementary visuals (e.g. Line + Table) into one cohesive report.",
    },
    plannedFeatures: [
      {
        uz: "Ikkala grafik uchun umumiy Overview yozish",
        ru: "Единый Overview для обоих графиков",
        en: "Unified Overview covering both visuals",
      },
      {
        uz: "Body 1 va Body 2 ni ikki grafik orasida teng taqsimlash",
        ru: "Равномерное распределение графиков по абзацам",
        en: "Balanced body paragraph allocation",
      },
    ],
  },
];

export const LISTENING_QUESTION_TYPES = LISTENING_SECTIONS.filter((s) => !s.isMock);
export const LISTENING_MOCK_PARTS = LISTENING_SECTIONS.filter((s) => s.isMock);

export const READING_QUESTION_TYPES = READING_SECTIONS.filter((s) => !s.isMock);
export const READING_MOCK_PASSAGES = READING_SECTIONS.filter((s) => s.isMock);

export function findSkillSubSection(
  sections: SkillSubSection[],
  slug: string
): SkillSubSection | undefined {
  return sections.find((s) => s.slug === slug);
}

