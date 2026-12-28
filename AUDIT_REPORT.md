# IELTS Mastery — Chuqur Tizimli Audit Hisoboti (`/systematic-debugging`)

**Sana:** 2026-12-28  
**Qamrov:** PostgreSQL datasetlar (`knowledge_chunks`, `learning_prompts`, `learning_drills`, `mock_tests`), IELTS rasmiy qoidalari va baholash mezonlari, API xavfsizligi va UI/UX.

---

## 1. Datasetlar Taqsimoti va Ma'lumotlar Bazasi Auditi

### 1.1. `mock_tests` (195 ta test: 115 Listening, 57 Reading, 23 Writing)
- **[P0 — KRITIK] 9 ta testda `answer_key` bo‘sh (`0` ta javob):**
  - `listening-48-listening`
  - `reading-03-reading`, `reading-09-reading`, `reading-10-reading`, `reading-12-reading`, `reading-25-reading`, `reading-31-reading`, `reading-42-reading`, `reading-46-reading`
  - **Asl sabab (Root Cause):** `scripts/import-html-materials.mjs` ichidagi `extractBalancedObject()` funksiyasi JS `//` va `/* */` izohlarini o‘tkazib yubormaydi. Masalan, `09-reading.html` dagi `// ... silk-producing` yoki izoh ichidagi apostrof (`'`) satr sifatida o‘qilib, yopuvchi qavs topilmay qolgan. `48-listening.html` esa obyekt o‘rniga `answerKey = parseAnswerKey();` funksiyasini chaqiradi.
  - **Oqibati:** Bu 9 ta test topshirilganda `0 / 0` natija chiqadi.
- **[P1] `listening-58-listening` da `audio_url` yo‘q (`null`):**
  - Asl HTML faylda audio havolasi mavjud emas. Test katalogida bunday testni ogohlantirish yoki yashirish kerak.
- **[P1] Ko‘p javobli savollar (`q24-25`, `q25-26`, `q21-23`) tufayli `question_count` 34–39 ko‘rinib qolgan:**
  - 50 dan ortiq Listening/Reading testida `answer_key` uzunligi `34–39` ta kalitdan iborat, chunki 2–3 talik savollar bitta kalit (`q24-25: ['B', 'D']`) sifatida saqlangan.

### 1.2. `learning_drills` (265 ta HTML mashq: 135 Listening, 130 Reading)
- **Ijobiy holat:**
  - `emptyPassageReading: 0`, `missingAudioListening: 0`, `remainingInlineEvents: 0`, `remainingTNote: 0`, `domKeyMismatchCount: 0`.
- **[P1] 2 ta noto‘g‘ri klassifikatsiya qilingan mashq:**
  - `diagram-short-answer` bo‘limidagi `Passage 2 — Questions 24-26` va `Passage 3 — Questions 32-35` da diagramma yoki short-answer kalit so‘zlari yo‘q (`extract-learning-drills.mjs` tasniflash sharti haddan tashqari keng olingan).
- **[P1] 9 ta `answer_key = {}` bo‘lgan mock testlardan mashq ajratilmagan:**
  - Yuqoridagi 9 ta testning javob kaliti bo‘sh bo‘lgani uchun ular `learning_drills` ga kirmay qolgan.

### 1.3. `learning_prompts` (46 ta prompt: 23 Task 1, 23 Task 2)
- **[P1] Task 1 da `line-graph` = `0` ta, `mixed-charts` = `10` ta:**
  - `inferTask1ModuleSlug()` faqat `"line graph"` iborasini qidirgan; `"The chart below..."` deb boshlanadigan chiziqli grafiklar `mixed-charts` ga tushib qolgan. `/writing/task-1/line-graph` ochilganda esa boshqa turdagi grafiklar chiqmoqda.
- **[P1] Task 1 da 3 juft dublikat mavjud:**
  - `02-writing` va `05-writing` (*Huntingdon maps*)
  - `03-writing` va `07-writing` (*five types of work in Australia*)
  - `04-writing` va `10-writing` (*reasons of students to study in a UK university*)
- **[P1] Task 2 dagi 23 ta import qilingan prompt ishlatilmayapti:**
  - `learning_prompts` da `task-2` uchun 23 ta real savol bor, lekin `/writing/task-2` faqat `src/data/task2-modules.ts` dagi 17 ta statik darsni ko‘rsatmoqda.

### 1.4. `knowledge_chunks` (96 ta RAG chunk: 89 Writing, 7 Speaking)
- **[P2] Task 2 ning 3 ta modulida PDF chunklar yo‘q:**
  - `IELTS_Writing_Task_2_Toolkit.pdf` 5 ta bo‘limdan iborat (`agree-disagree`, `discuss-both-views`, `advantages-disadvantages`, `causes-effects`, `two-part-questions`).
  - `problems-solutions`, `causes-solutions` va `positive-negative-development` modullari `knowledge_chunks` da **0 ta** yozuvga ega (faqat statik fallback ishlaydi). Shuningdek `step = 'understand'` uchun ham PDF chunk biriktirilmagan.
- **[P2] `embedding` ustuni `null`:**
  - Barcha 96 ta chunkda `embedding` hozircha bo‘sh (`null`), qidiruv faqat `module_slug + step` filtri orqali ishlamoqda.

---

## 2. IELTS Rasmiy Qoidalari va Baholash Mezonlari Auditi

### 2.1. Listening va Academic Reading Band Konvertatsiyasi (`src/app/api/mock/[slug]/submit/route.ts`)
- **[P0] Ikkala bo‘lim uchun bitta `scoreToBand()` jadvali ishlatilgan:**
  - Rasmiy IELTS Academic Reading da **27–29 = 6.5**, **23–26 = 6.0**, **19–22 = 5.5**, **15–18 = 5.0**.
  - Hozirgi kodda esa **26 = 6.5**, **18 = 5.5**, **16 = 5.0** qilib Listening jadvali Reading ga ham qo‘llangan. Listening va Academic Reading uchun alohida konvertatsiya jadvali bo‘lishi shart.

### 2.2. Ko‘p javobli savollar (`Choose TWO / THREE letters`) ball hisoblash
- **[P0] Har bir to‘g‘ri harf 1 ball emas, butun guruh 1 ball deb hisoblanmoqda:**
  - Rasmiy IELTS da `Questions 24–25` (2 ta harf tanlash) **2 ball** beradi (har bir to‘g‘ri tanlangan harf uchun +1 ball).
  - Hozirgi `submit/route.ts` va `check-drill/route.ts` da `q24-25` bitta element sifatida tekshiriladi (hammasi to‘g‘ri bo‘lsa `1` ball, bittasi xato bo‘lsa `0` ball).

### 2.3. Writing Overall Band hisoblash (`src/app/api/mock/[slug]/submit/route.ts`)
- **[P1] `overallBand` ni backend emas, LLM o‘zi hisoblamoqda:**
  - Rasmiy IELTS Writing da `Overall = (Task 1 + 2 × Task 2) / 3` bo‘lib, eng yaqin `0.5` ga yaxlitlanadi (`.25 -> .5`, `.75 -> 1.0`). LLM matematikani ba'zan xato yaxlitlaydi — buni `submit/route.ts` da deterministik formula bilan hisoblash kerak.
  - Bundan tashqari, `Writing` mockda 4 ta alohida mezon (`TA/TR`, `CC`, `LR`, `GRA`) ballari ham ko‘rsatilishi maqsadga muvofiq.

### 2.4. Listening CDI vaqt qoidasi va Reading `passageHtml`
- **[P2] Listening vaqti:** Hozir `30` daqiqa berilgan; rasmiy kompyuter (CDI) IELTS da audio tugagach qo‘shimcha `2` daqiqa javoblarni tekshirish vaqti (`32` daqiqa) beriladi.

---

## 3. Xavfsizlik, Auth, Kod Sifati (`eslint`) va Saqlash Auditi

- **[P0 — XAVFSIZLIK] Gemini API endpointlarida Auth tekshiruvi yo‘q:**
  - `POST /api/learn/evaluate` va `POST /api/mock/[slug]/submit` (`writing` qismi) `getSessionUser()` ni tekshirmaydi. Tizimga kirmagan foydalanuvchi ham Gemini API kvotasini sarflay oladi.
- **[P1] ESLint (`npm run lint`) — 14 ta muammo (10 ta error, 4 ta warning):**
  - `MockExamRunner.tsx`: `getDropKey` va `getDragMeta` funksiyalari `useEffect` dan keyin e'lon qilingani uchun `react-hooks/immutability` xatosi.
  - `mock/[skill]/page.tsx`, `AppChrome.tsx`, `AppHeader.tsx`, `I18nProvider.tsx`, `SkillLearningStudio.tsx` va boshqalar: `useEffect` ichida sinxron `setState` (`react-hooks/set-state-in-effect`).
  - `method/page.tsx`, `AppHeader.tsx`, `profile/page.tsx`, `FeaturedSkillsCarousel.tsx`: ishlatilmagan o‘zgaruvchilar va `aria-selected` / `window.location.href` ogohlantirishlari.
- **[P1] `/mock` va `/learn` natijalari bazaga saqlanmayapti:**
  - `writing_attempts` va `lesson_progress` faqat `Writing Task 2` uchun ishlaydi. `Full Mock` natijalari, `Listening/Reading` drill natijalari va `Task 1 / Speaking` urinishlari `/progress` sahifasida ko‘rinishi uchun alohida `mock_attempts` (yoki umumiy attempts) jadvali kerak.

---

## 4. Navbatdagi Tuzatish Tartibi (Tavsiya)

1. **P0 (Darhol):**
   - `extractBalancedObject()` ni JS izohlarini (`//`, `/* */`) tushunadigan qilib yangilab, `reading-03..46` va `listening-48` javob kalitlarini bazaga qayta import qilish + `extract-learning-drills.mjs` ni qayta ishlatish.
   - `scoreToBand` ni **Listening** va **Academic Reading** uchun alohida rasmiy jadvallarga ajratish + ko‘p javobli savollarni (`q24-25`) har bir to‘g‘ri harf uchun alohida ball beradigan qilish.
   - `/api/learn/evaluate` va `/api/mock/[slug]/submit` ga `getSessionUser()` himoyasini qo‘shish.
2. **P1 (Keyingi):**
   - Writing Overall Band ni backendda `(task1 + 2 * task2) / 3` formulasi bilan hisoblash.
   - `learning_prompts` dagi 3 ta Task 1 dublikatni tozalash, `line-graph` tasnifini tuzatish va `task-2` dagi 23 ta promptni `/writing/task-2` ga ulash.
   - `diagram-short-answer` dagi 2 ta noto‘g‘ri mashq tasnifini to‘g‘rilash.
3. **P2 (Takomillashtirish):**
   - `causes-effects` PDF chunklarini `causes-solutions` / `problems-solutions` bilan ulash.
   - `mock_attempts` jadvalini qo‘shib, `/progress` sahifasida barcha 4 ta bo‘lim natijalarini ko‘rsatish.
