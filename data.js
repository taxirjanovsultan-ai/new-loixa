/* ==================== LUMO AI — CURRICULUM DATA ==================== */
window.APP_DATA = {
  dictionary: {
    urban: { pos: 'adj', trans: 'городской', note: 'Относящийся к городу или мегаполису (IELTS Academic).' },
    microclimate: { pos: 'noun', trans: 'микроклимат', note: 'Локальные климатические условия небольшой территории.' },
    mitigate: { pos: 'verb', trans: 'смягчать, ослаблять', note: 'Часто в IELTS: mitigate the impact / effects.' },
    albedo: { pos: 'noun', trans: 'альбедо (отражательная способность)', note: 'Термин из климатологии: доля отражённого солнечного света.' },
    impervious: { pos: 'adj', trans: 'непроницаемый', note: 'Impervious surfaces — асфальт/бетон, не пропускающие воду.' },
    exacerbate: { pos: 'verb', trans: 'усугублять, обострять', note: 'Синоним C1 для worsen. Антоним: alleviate.' },
    evapotranspiration: { pos: 'noun', trans: 'эвапотранспирация', note: 'Испарение влаги почвой и растениями.' },
    canopy: { pos: 'noun', trans: 'полог (кроны деревьев)', note: 'Tree canopy — верхний ярус крон, создающий тень.' },
    retrofitting: { pos: 'noun', trans: 'модернизация старых зданий', note: 'Установка новых технологий в уже существующие постройки.' },
    ambitious: { pos: 'adj', trans: 'амбициозный, масштабный', note: 'Требующий больших усилий, смелый план.' },
    ubiquitous: { pos: 'adj', trans: 'вездесущий', note: 'Встречающийся повсюду (уровень C1/C2).' },
    chronobiology: { pos: 'noun', trans: 'хронобиология', note: 'Наука о биологических ритмах организма.' },
    circadian: { pos: 'adj', trans: 'циркадный (суточный)', note: 'Circadian rhythm — внутренние 24-часовые часы.' },
    autonomy: { pos: 'noun', trans: 'автономия, самостоятельность', note: 'Свобода принимать решения самостоятельно.' },
    burnout: { pos: 'noun', trans: 'эмоциональное выгорание', note: 'Истощение из-за хронического рабочего стресса.' },
    asynchronous: { pos: 'adj', trans: 'асинхронный', note: 'Не требующий одновременного присутствия участников.' },
    cognitive: { pos: 'adj', trans: 'когнитивный, познавательный', note: 'Связан с мышлением, памятью и вниманием.' },
    fragmented: { pos: 'adj', trans: 'фрагментированный, раздробленный', note: 'Разделённый на мелкие куски, прерывистый.' },
    curious: { pos: 'adj', trans: 'любопытный', note: 'Любит задавать вопросы и узнавать новое!' },
    clockwork: { pos: 'noun/adj', trans: 'часовой механизм', note: 'То, что работает с помощью шестерёнок и пружинок.' },
    whispered: { pos: 'verb (past)', trans: 'прошептал', note: 'От глагола whisper — говорить очень тихо.' },
    lantern: { pos: 'noun', trans: 'фонарь', note: 'Переносной светильник со стеклом.' },
    bravery: { pos: 'noun', trans: 'смелость, храбрость', note: 'Качество человека или героя, который не боится!' },
    telescope: { pos: 'noun', trans: 'телескоп', note: 'Прибор для наблюдения за звёздами и планетами.' },
    astronaut: { pos: 'noun', trans: 'астронавт, космонавт', note: 'Исследователь космоса.' },
    gravity: { pos: 'noun', trans: 'гравитация (притяжение)', note: 'Сила, которая удерживает нас на Земле.' },
    discovery: { pos: 'noun', trans: 'открытие', note: 'Когда ты находишь или узнаёшь что-то совершенно новое!' }
  },

  reading: {
    adults: [
      {
        id: 'read-urban',
        tabLabel: 'Academic • Band 8.0+',
        levelTag: 'Academic • Band 8.0+',
        estTime: '~15 мин',
        durationSec: 1200,
        title: 'The Architecture of Urban Microclimates',
        subtitle: 'How passive design, reflective materials, and green corridors combat urban heat islands.',
        paragraphs: [
          {
            label: 'A',
            sentences: [
              { id: 's1', text: 'As metropolitan populations expand, dense clusters of concrete and asphalt absorb solar radiation throughout the day, creating what climatologists term the Urban Heat Island (UHI) effect.' },
              { id: 's2', text: 'In many megacities, nighttime temperatures remain up to 4°C higher than in surrounding rural districts, which can exacerbate energy demand for air conditioning and increase heat-related health risks.' }
            ]
          },
          {
            label: 'B',
            sentences: [
              { id: 's3', text: 'To mitigate this thermal imbalance, urban planners increasingly turn to passive cooling strategies rather than relying solely on mechanical ventilation.' },
              { id: 's4', text: 'One promising method involves raising the albedo of rooftops and pavements by applying light-colored coatings, allowing surfaces to reflect up to 70% of incoming sunlight.' },
              { id: 's5', text: 'However, engineers warn that high-albedo pavements at street level can inadvertently reflect glare onto adjacent glass facades, raising indoor temperatures if poorly positioned.' }
            ]
          },
          {
            label: 'C',
            sentences: [
              { id: 's6', text: 'Vegetation offers a complementary solution through shading and evapotranspiration.' },
              { id: 's7', text: 'A mature tree canopy can reduce pedestrian-level surface temperatures by more than 10°C, yet impervious soil compacted under city sidewalks often stunts root growth within five years.' },
              { id: 's8', text: 'Consequently, cities such as Singapore and Melbourne now combine structural soil cells with retrofitting incentives to preserve continuous green corridors.' }
            ]
          }
        ],
        questions: [
          {
            id: 'rq1',
            type: 'True / False / Not Given',
            prompt: '1. The Urban Heat Island effect is most noticeable only during winter mornings in rural areas.',
            options: ['TRUE', 'FALSE', 'NOT GIVEN'],
            answer: 'FALSE',
            evidenceId: 's2',
            explanation: 'В предложении (A) сказано, что ночные температуры в мегаполисах выше на 4°C по сравнению с сельскими районами — утверждение противоречит тексту (FALSE).'
          },
          {
            id: 'rq2',
            type: 'True / False / Not Given',
            prompt: '2. Light-colored street pavements always lower temperatures inside nearby buildings.',
            options: ['TRUE', 'FALSE', 'NOT GIVEN'],
            answer: 'FALSE',
            evidenceId: 's5',
            explanation: 'Ловушка со словом "always"! В абзаце B указано, что светлое покрытие на уровне улицы может отражать тепло на соседние стеклянные фасады и повышать температуру внутри.'
          },
          {
            id: 'rq3',
            type: 'Matching Headings',
            prompt: '3. Выберите лучший заголовок для абзаца C:',
            options: [
              'i. Why mechanical cooling outperforms natural shade',
              'ii. Combining urban greenery with subsurface engineering',
              'iii. The history of Singaporean skyscraper laws'
            ],
            answer: 'ii. Combining urban greenery with subsurface engineering',
            evidenceId: 's8',
            explanation: 'Абзац C описывает роль крон деревьев и проблему уплотнённой почвы под тротуарами, которую решают с помощью structural soil cells.'
          },
          {
            id: 'rq4',
            type: 'Multiple Choice',
            prompt: '4. What problem limits the lifespan of city sidewalk trees according to the passage?',
            options: [
              'Excessive sunlight reflected from rooftops',
              'Compacted, impervious soil restricting root expansion',
              'Lack of air conditioning in nearby offices'
            ],
            answer: 'Compacted, impervious soil restricting root expansion',
            evidenceId: 's7',
            explanation: 'В абзаце C прямо указано: "impervious soil compacted under city sidewalks often stunts root growth within five years."'
          }
        ]
      },
      {
        id: 'read-chrono',
        tabLabel: 'General / Academic • Band 7.0',
        levelTag: 'Academic / General • Band 7.0',
        estTime: '~12 мин',
        durationSec: 900,
        title: 'Chronobiology and Asynchronous Work',
        subtitle: 'Why aligning schedules with circadian rhythms boosts deep focus and prevents burnout.',
        paragraphs: [
          {
            label: 'A',
            sentences: [
              { id: 'c1', text: 'For over a century, standardized nine-to-five office hours treated human productivity as uniform across the population.' },
              { id: 'c2', text: 'Modern chronobiology demonstrates that genetic variations shape each person’s circadian rhythm, meaning peak cognitive alertness varies significantly between early risers and evening types.' }
            ]
          },
          {
            label: 'B',
            sentences: [
              { id: 'c3', text: 'Remote teams experimenting with asynchronous communication allow employees greater autonomy over when they tackle complex analytical tasks.' },
              { id: 'c4', text: 'Nevertheless, researchers caution that without clear digital boundaries, flexible hours can blur into fragmented evenings and trigger burnout rather than relieving stress.' }
            ]
          }
        ],
        questions: [
          {
            id: 'cq1',
            type: 'True / False / Not Given',
            prompt: '1. According to chronobiology, everyone reaches maximum concentration at the exact same morning hour.',
            options: ['TRUE', 'FALSE', 'NOT GIVEN'],
            answer: 'FALSE',
            evidenceId: 'c2',
            explanation: 'В абзаце A говорится, что генетические различия определяют циркадный ритм, и пик внимания сильно отличается у «жаворонков» и «сов».'
          },
          {
            id: 'cq2',
            type: 'True / False / Not Given',
            prompt: '2. Asynchronous work guarantees zero stress for every remote employee.',
            options: ['TRUE', 'FALSE', 'NOT GIVEN'],
            answer: 'FALSE',
            evidenceId: 'c4',
            explanation: 'Абзац B предупреждает: без чётких цифровых границ гибкий график превращается в дроблёные вечера и вызывает выгорание (burnout).'
          },
          {
            id: 'cq3',
            type: 'Multiple Choice',
            prompt: '3. What do researchers recommend alongside flexible schedules?',
            options: [
              'Mandatory 8 a.m. video meetings',
              'Clear digital boundaries to protect rest time',
              'Eliminating written documentation'
            ],
            answer: 'Clear digital boundaries to protect rest time',
            evidenceId: 'c4',
            explanation: 'Исследователи подчёркивают важность "clear digital boundaries", чтобы гибкость не приводила к выгоранию.'
          }
        ]
      }
    ],
    kids: [
      {
        id: 'kids-fox',
        tabLabel: '🦊 Story 1 • 5 мин',
        levelTag: 'Kids & Teens • A2',
        estTime: '~5 мин',
        durationSec: 420,
        title: 'Leo the Curious Fox and the Clockwork Tree',
        subtitle: 'Нажимай на любое незнакомое слово, чтобы узнать перевод и заработать звёзды!',
        paragraphs: [
          {
            label: '1',
            sentences: [
              { id: 'k1', text: 'Deep in Whispering Woods lived a curious young fox named Leo who loved collecting shiny gears and tiny lantern bells.' },
              { id: 'k2', text: 'One rainy Tuesday, Leo discovered an ancient oak tree that ticked softly like a giant clockwork watch.' }
            ]
          },
          {
            label: '2',
            sentences: [
              { id: 'k3', text: 'Inside the hollow trunk, an owl whispered that the forest’s starlight engine was missing one golden key.' },
              { id: 'k4', text: 'With bravery and clever thinking, Leo matched the shape of his favorite brass gear to the lock, and warm golden lanterns lit up every branch!' }
            ]
          }
        ],
        questions: [
          {
            id: 'kq1',
            type: 'True / False',
            prompt: '1. Leo was afraid of collecting shiny objects.',
            options: ['TRUE', 'FALSE'],
            answer: 'FALSE',
            evidenceId: 'k1',
            explanation: 'Молодец, что проверил текст! В самом первом предложении сказано, что Лео ОБОЖАЛ ("loved") собирать блестящие шестерёнки.'
          },
          {
            id: 'kq2',
            type: 'Multiple Choice',
            prompt: '2. What sound did the ancient oak tree make?',
            options: [
              'It barked like a puppy',
              'It ticked softly like a clockwork watch',
              'It played loud rock music'
            ],
            answer: 'It ticked softly like a clockwork watch',
            evidenceId: 'k2',
            explanation: 'Точно! "ticked softly like a giant clockwork watch" — дерево тикало, как огромные часики.'
          },
          {
            id: 'kq3',
            type: 'Multiple Choice',
            prompt: '3. How did Leo fix the forest’s starlight engine?',
            options: [
              'He matched his brass gear to the lock',
              'He called a mechanic from the city',
              'He watered the roots with lemonade'
            ],
            answer: 'He matched his brass gear to the lock',
            evidenceId: 'k4',
            explanation: 'Супер! Лео проявил смекалку и подобрал свою латунную шестерёнку к замку.'
          }
        ]
      },
      {
        id: 'kids-space',
        tabLabel: '🚀 Story 2 • 5 мин',
        levelTag: 'Kids & Teens • B1',
        estTime: '~6 мин',
        durationSec: 480,
        title: 'Space Camp Mystery',
        subtitle: 'Короткая космическая история с тренировкой лексики.',
        paragraphs: [
          {
            label: '1',
            sentences: [
              { id: 'ks1', text: 'Maya adjusted her telescope on the roof of Space Camp while the other junior astronaut trainees looked for shooting stars.' },
              { id: 'ks2', text: 'Suddenly, a tiny robot rolled across the zero-gravity test floor carrying a glowing blue seed.' }
            ]
          },
          {
            label: '2',
            sentences: [
              { id: 'ks3', text: 'Their science coach smiled and explained that it was a special discovery experiment: testing how moon plants grow without normal Earth gravity!' }
            ]
          }
        ],
        questions: [
          {
            id: 'ksq1',
            type: 'Multiple Choice',
            prompt: '1. What was the tiny robot carrying?',
            options: ['A pizza slice', 'A glowing blue seed', 'A spare helmet'],
            answer: 'A glowing blue seed',
            evidenceId: 'ks2',
            explanation: 'Верно! Робот вёз светящееся голубое семечко ("a glowing blue seed").'
          },
          {
            id: 'ksq2',
            type: 'True / False',
            prompt: '2. The experiment tested how plants grow with normal Earth gravity.',
            options: ['TRUE', 'FALSE'],
            answer: 'FALSE',
            evidenceId: 'ks3',
            explanation: 'Смотри внимательно на слово "without": растения проверяли БЕЗ обычной земной гравитации!'
          }
        ]
      }
    ]
  },

  listening: {
    adults: [
      {
        id: 'part1',
        tabLabel: 'Part 1 • Everyday',
        title: 'Part 1: Student Accommodation Inquiry',
        accent: '🇬🇧 British Accent (en-GB)',
        lang: 'en-GB',
        distractorSummary: 'В Part 1 экзаменаторы любят называть цену или дату, а затем сразу поправлять себя ("Actually, that was last semester..."). Всегда ждите окончательного подтверждения!',
        lines: [
          { speaker: 'Receptionist', time: '0:00', text: 'Good morning, Westbridge Student Residences. How can I help you today?' },
          { speaker: 'Student', time: '0:06', text: 'Hi! I’m starting my master’s course in September and looking for a quiet studio near the campus.' },
          { speaker: 'Receptionist', time: '0:14', text: 'Sure. Standard studios used to be 680 pounds per month, oh wait — sorry, that was last year’s rate; from September it is 720 pounds including heating.', distractor: '680 pounds per month', note: 'Ловушка: 680 — старая цена, верный ответ 720.' },
          { speaker: 'Student', time: '0:27', text: '720 pounds is fine. What about the deposit deadline? Is it the 15th of August?' },
          { speaker: 'Receptionist', time: '0:34', text: 'The main registration closes on the 15th, yes, though your deposit must arrive by the 12th of August to lock in the room.', distractor: '15th of August', note: 'Ловушка: 15 августа — закрытие регистрации, а депозит нужен до 12 августа!' }
        ],
        questions: [
          {
            id: 'lq1',
            type: 'Gap-Fill / Exact Value',
            prompt: '1. Monthly rent for the studio from September: £_____',
            options: ['680', '720', '750'],
            answer: '720',
            explanation: '680 фунтов — дистрактор (прошлогодняя цена). Актуальная цена — 720.'
          },
          {
            id: 'lq2',
            type: 'Multiple Choice',
            prompt: '2. By which date must the student pay the deposit?',
            options: ['12th August', '15th August', '1st September'],
            answer: '12th August',
            explanation: '15 августа — конец регистрации, но депозит нужно внести именно до 12 августа.'
          }
        ]
      },
      {
        id: 'part2',
        tabLabel: 'Part 2 • Monologue',
        title: 'Part 2: Maritime Museum Audio Tour',
        accent: '🇦🇺 Australian Accent (en-AU)',
        lang: 'en-AU',
        distractorSummary: 'Австралийский акцент часто смягчает гласные (day звучит ближе к "dai", no — ближе к "naow"). Следите за словами-связками изменения маршрута: "originally", "however, due to renovations".',
        lines: [
          { speaker: 'Guide', time: '0:00', text: 'G’day everyone and welcome to the Harbour Maritime Museum! Today our tour starts in the Timber Ship Hall.' },
          { speaker: 'Guide', time: '0:10', text: 'Normally we take groups into the Lighthouse Gallery straight after lunch, however due to ceiling repairs, we will visit the Navigation Instruments Wing instead.', distractor: 'Lighthouse Gallery', note: 'Ловушка: галерея закрыта на ремонт, группа пойдёт в Navigation Instruments Wing.' },
          { speaker: 'Guide', time: '0:23', text: 'Also, please note that flash photography is strictly prohibited near the 18th-century maps, though sketching in the courtyard is warmly encouraged.' }
        ],
        questions: [
          {
            id: 'lq2_1',
            type: 'Multiple Choice',
            prompt: '1. Where will the group go after lunch today?',
            options: ['Lighthouse Gallery', 'Navigation Instruments Wing', 'Courtyard Café'],
            answer: 'Navigation Instruments Wing',
            explanation: 'Lighthouse Gallery названа первой как обычный маршрут, но закрыта на ремонт ("however due to ceiling repairs").'
          },
          {
            id: 'lq2_2',
            type: 'Multiple Choice',
            prompt: '2. What is forbidden near the 18th-century maps?',
            options: ['Sketching', 'Flash photography', 'Whispering'],
            answer: 'Flash photography',
            explanation: '"Flash photography is strictly prohibited" — вспышка запрещена.'
          }
        ]
      },
      {
        id: 'part3',
        tabLabel: 'Part 3 • Seminar',
        title: 'Part 3: Research Discussion on Ocean Microplastics',
        accent: '🇺🇸 American Accent (en-US)',
        lang: 'en-US',
        distractorSummary: 'В Part 3 двое студентов спорят и меняют мнение! Один предлагает вариант, но второй убеждает выбрать другой — правильный ответ обычно звучит в конце согласия.',
        lines: [
          { speaker: 'Maya', time: '0:00', text: 'So Liam, for our marine biology presentation, should we focus on deep-sea fish samples?' },
          { speaker: 'Liam', time: '0:08', text: 'I initially thought fish samples would be compelling, yet our lab data on coastal filter feeders is far more reliable and has fewer gaps.', distractor: 'deep-sea fish samples', note: 'Ловушка: студенты отклоняют fish samples и выбирают coastal filter feeders.' },
          { speaker: 'Maya', time: '0:19', text: 'Good point! Let’s center our slides on coastal filter feeders and compare seasonal rainfall.' }
        ],
        questions: [
          {
            id: 'lq3_1',
            type: 'Multiple Choice',
            prompt: '1. What topic do Maya and Liam finally agree to present?',
            options: ['Deep-sea fish samples', 'Coastal filter feeders', 'Plastic bottle recycling laws'],
            answer: 'Coastal filter feeders',
            explanation: 'Хотя сначала обсуждались fish samples, в итоге оба согласились на "coastal filter feeders".'
          }
        ]
      },
      {
        id: 'part4',
        tabLabel: 'Part 4 • Lecture',
        title: 'Part 4: Behavioral Economics & Choice Overload',
        accent: '🇬🇧 British Academic (en-GB)',
        lang: 'en-GB',
        distractorSummary: 'В академической лекции Part 4 обращайте внимание на перефразирование (paraphrase): в аудио звучит "paralyzed by too many options", а в вопросе — "decision fatigue".',
        lines: [
          { speaker: 'Lecturer', time: '0:00', text: 'In today’s lecture, we examine the paradox of choice, famously illustrated by the jam-tasting study.' },
          { speaker: 'Lecturer', time: '0:10', text: 'When shoppers faced 24 varieties of jam, more people stopped to look, yet only 3 percent actually bought a jar.' },
          { speaker: 'Lecturer', time: '0:20', text: 'Conversely, when the display offered just six options, sales jumped tenfold because consumers avoided cognitive overload.' }
        ],
        questions: [
          {
            id: 'lq4_1',
            type: 'Multiple Choice',
            prompt: '1. What happened when shoppers were offered only 6 jam options instead of 24?',
            options: [
              'Fewer people stopped and nobody bought anything',
              'Sales increased dramatically due to lower cognitive overload',
              'Shoppers complained about quality'
            ],
            answer: 'Sales increased dramatically due to lower cognitive overload',
            explanation: '"Sales jumped tenfold" перефразировано как "sales increased dramatically".'
          }
        ]
      }
    ],
    kids: [
      {
        id: 'kids-pet',
        tabLabel: '🐾 Episode 1 • Pet Rescue',
        title: 'Episode 1: At the Pet Rescue Center',
        accent: '🇬🇧 Friendly British Voice',
        lang: 'en-GB',
        distractorSummary: 'Подсказка от Луи: в историях герои иногда передумывают! Дослушай предложение до конца, чтобы не попасться на хитрое словечко "Wait, actually...".',
        lines: [
          { speaker: 'Mia', time: '0:00', text: 'Look at the puppies! Let’s adopt the brown one with the polka-dot collar.' },
          { speaker: 'Ben', time: '0:07', text: 'Wait, look over there! That little grey kitten just waved her paw at us, and her name tag says Pixel!', distractor: 'brown puppy', note: 'Сначала Миа хотела щенка, но потом ребята выбрали котёнка Pixel!' },
          { speaker: 'Mia', time: '0:17', text: 'Aww, Pixel is adorable! Let’s ask Mom if we can bring Pixel home and buy a green sleeping basket.' }
        ],
        questions: [
          {
            id: 'klq1',
            type: 'Multiple Choice',
            prompt: '1. Which pet do Mia and Ben decide to ask Mom about?',
            options: ['The brown puppy', 'Pixel the grey kitten', 'A talking parrot'],
            answer: 'Pixel the grey kitten',
            explanation: 'Ура! Сначала Миа смотрела на щенка, но потом оба влюбились в серого котёнка Pixel.'
          },
          {
            id: 'klq2',
            type: 'Multiple Choice',
            prompt: '2. What color sleeping basket do they want to buy?',
            options: ['Red', 'Green', 'Blue'],
            answer: 'Green',
            explanation: 'В конце Миа сказала: "buy a green sleeping basket"!'
          }
        ]
      }
    ]
  },

  writing: {
    adults: [
      {
        id: 'task2',
        tabLabel: 'Task 2 • Academic Essay',
        typeTag: 'Task 2 • Opinion / Discussion Essay',
        targetWords: 250,
        durationSec: 2400,
        title: 'Artificial Intelligence in Higher Education',
        prompt: 'Some educators believe that AI tutors will eventually replace human university lecturers, while others argue that human mentorship remains irreplaceable. Discuss both views and give your own opinion. Write at least 250 words.',
        hasChart: false,
        sampleText: `In recent years, artificial intelligence has transformed higher education, sparking debate over whether automated tutors could supplant human university lecturers. While AI offers unprecedented personalization, I firmly believe that human mentorship remains indispensable for genuine intellectual growth.

Proponents of AI-driven instruction emphasize its scalability and round-the-clock availability. Adaptive platforms can diagnose a student's conceptual gaps instantly and tailor practice exercises accordingly, which is rarely feasible in crowded lecture halls. Furthermore, automated feedback reduces administrative burdens on faculty members, allowing institutions to widen access to quality resources.

Nevertheless, human educators provide irreplaceable emotional intelligence, ethical guidance, and spontaneous Socratic debate. A seasoned professor does more than transmit factual knowledge; they inspire curiosity, challenge assumptions in real time, and model critical thinking through lived academic experience. Consequently, relying exclusively on algorithms risks turning learning into passive information consumption.

In conclusion, although AI tutors serve as powerful supplementary tools for personalized practice, they cannot replicate the nuanced mentorship of human lecturers. The most effective universities will integrate both approaches rather than replacing one with the other.`,
        c1Upgrade: 'Чтобы поднять текст до Band 8.0–8.5, замените общие связки вроде "Also" / "I think" на академические конструкции: "A compelling argument in favor of...", "Notwithstanding these advantages,", "pedagogical mentorship", "indispensable catalyst".'
      },
      {
        id: 'task1',
        tabLabel: 'Task 1 • Chart Report',
        typeTag: 'Task 1 • Line/Bar Data Report',
        targetWords: 150,
        durationSec: 1200,
        title: 'Renewable Electricity Share in Three Countries (2015–2025)',
        prompt: 'The chart below illustrates the percentage of electricity generated from renewable sources in Nordia, Solaria, and Veridia between 2015 and 2025. Summarize the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.',
        hasChart: true,
        sampleText: `The bar chart compares the proportion of electricity produced from renewable energy across three nations—Nordia, Solaria, and Veridia—from 2015 to 2025.

Overall, all three countries experienced substantial growth in clean energy adoption over the decade, with Nordia consistently maintaining the highest share throughout the period.

In 2015, Nordia generated 42% of its power from renewables, climbing steadily to 58% in 2020 and reaching a peak of 74% by 2025. Solaria demonstrated the sharpest relative expansion, more than doubling from 18% in 2015 to 49% in 2025. By contrast, Veridia recorded more modest gains, rising gradually from 12% at the beginning of the period to 31% in 2025, remaining the lowest among the three nations.`,
        c1Upgrade: 'Для Task 1 на Band 8.0+ обязательно выделяйте абзац Overview (начинайте с "Overall," без конкретных цифр!) и используйте точные глаголы динамики: "surged", "outpaced", "demonstrated a twofold increase", "lagged behind".'
      }
    ],
    kids: [
      {
        id: 'kids-story',
        tabLabel: '✨ Мини-история (10 мин)',
        typeTag: 'Kids Creative Writing • 40+ слов',
        targetWords: 45,
        durationSec: 600,
        title: 'The Secret Door in My School Backpack',
        prompt: 'Представь, что однажды утром ты открыл(а) свой рюкзак и увидел(а) там крошечную светящуюся дверцу! Куда она ведёт? Напиши мини-историю из 4–6 предложений на английском.',
        starters: [
          'One sunny morning, I opened my backpack and...',
          'Suddenly, a tiny dragon / robot jumped out!',
          'Behind the glowing door, I saw...',
          'In the end, we became best friends.'
        ],
        sampleText: `One sunny morning, I opened my backpack and saw a tiny glowing door inside! I was very surprised, so I quietly peeked through it. Behind the door, there was a magical cloud library full of flying books and friendly owls. A little blue owl gave me a golden pencil that could draw real cupcakes! In the end, I promised to keep the secret safe.`,
        c1Upgrade: 'Совет от Луи: попробуй заменить простые слова like "very big" на яркие слова-краски: "enormous", "sparkling", "magical", "whispered softly"!'
      }
    ]
  },

  speaking: {
    adults: [
      {
        id: 'sp-part1',
        tabLabel: 'Part 1 • Interview',
        partTag: 'Part 1 • Introduction & Everyday Topics',
        isCueCard: false,
        questions: [
          'Do you prefer working or studying in a quiet library or a lively café? Why?',
          'How has technology changed the way people spend their free time in your city?',
          'Are there any skills you would like to learn in the next few years?'
        ],
        templates: [
          'To be completely honest, I lean toward [option A] primarily because it helps me stay in the zone...',
          'Over the past decade, smartphones have completely reshaped how locals unwind after work...'
        ],
        idioms: [
          { phrase: 'in the zone', meaning: 'в состоянии полной концентрации' },
          { phrase: 'unwind after a long day', meaning: 'расслабиться после долгого дня' },
          { phrase: 'broaden my horizons', meaning: 'расширить кругозор' }
        ]
      },
      {
        id: 'sp-part2',
        tabLabel: 'Part 2 • Cue Card (1+2 min)',
        partTag: 'Part 2 • Long Turn Cue Card',
        isCueCard: true,
        questions: [
          'Describe a skill or hobby you learned recently that you found particularly rewarding.'
        ],
        cuePoints: [
          'what the skill or hobby is',
          'how and why you decided to learn it',
          'what challenges you faced at the beginning',
          'and explain why it was rewarding for you.'
        ],
        templates: [
          'I’d like to talk about [skill], which I picked up roughly six months ago...',
          'At first, I hit a bit of a brick wall, yet once I got the hang of it...'
        ],
        idioms: [
          { phrase: 'pick up a skill', meaning: 'освоить навык' },
          { phrase: 'get the hang of something', meaning: 'разобраться, как что-то работает' },
          { phrase: 'pay off in the long run', meaning: 'окупиться в долгосрочной перспективе' }
        ]
      },
      {
        id: 'sp-part3',
        tabLabel: 'Part 3 • Deep Discussion',
        partTag: 'Part 3 • Abstract & Analytical Questions',
        isCueCard: false,
        questions: [
          'Why do some adults feel reluctant to learn completely new technologies compared with younger generations?',
          'Should governments invest more in lifelong adult education or primary schools?'
        ],
        templates: [
          'That’s a multifaceted issue. On the one hand..., yet from a broader socioeconomic standpoint...',
          'A compelling reason for this reluctance is the fear of stepping out of one’s comfort zone...'
        ],
        idioms: [
          { phrase: 'a steep learning curve', meaning: 'крутая кривая обучения (сложно в начале)' },
          { phrase: 'level the playing field', meaning: 'уравнять шансы для всех' },
          { phrase: 'bear fruit', meaning: 'приносить плоды/результат' }
        ]
      }
    ],
    kids: [
      {
        id: 'sp-kids-1',
        tabLabel: '🦊 Let’s Chat! (3–5 мин)',
        partTag: 'Kids Speaking Game • Friendly Chat',
        isCueCard: false,
        questions: [
          'If you could invent a cool robot helper, what superpowers would it have?',
          'What is your favorite animal and why would it make a funny classmate?'
        ],
        templates: [
          'If I had a robot helper, I would name it ... and it could ...',
          'My favorite animal is ... because it is super clever and ...'
        ],
        idioms: [
          { phrase: 'cool as a cucumber', meaning: 'спокойный и невозмутимый' },
          { phrase: 'think outside the box', meaning: 'придумывать необычные идеи' },
          { phrase: 'over the moon', meaning: 'на седьмом небе от счастья!' }
        ]
      }
    ]
  },

  initialVocab: [
    {
      id: 'v1',
      word: 'ubiquitous',
      phonetic: '/juːˈbɪk.wɪ.təs/',
      translation: 'вездесущий, встречающийся повсюду',
      definition: 'Present, appearing, or found everywhere.',
      example: 'Smartphones have become ubiquitous in modern classrooms.',
      source: 'Reading • C1',
      mode: 'adults',
      mastered: false
    },
    {
      id: 'v2',
      word: 'mitigate',
      phonetic: '/ˈmɪt.ɪ.ɡeɪt/',
      translation: 'смягчать, уменьшать (вред)',
      definition: 'To make something less harmful, unpleasant, or severe.',
      example: 'Green roofs help mitigate the urban heat island effect.',
      source: 'Reading • C1',
      mode: 'adults',
      mastered: true
    },
    {
      id: 'v3',
      word: 'exacerbate',
      phonetic: '/ɪɡˈzæs.ə.beɪt/',
      translation: 'усугублять, обострять',
      definition: 'To make a problem, bad situation, or negative feeling worse.',
      example: 'Traffic congestion can exacerbate air pollution in city centers.',
      source: 'Writing • C1',
      mode: 'adults',
      mastered: false
    },
    {
      id: 'v4',
      word: 'indispensable',
      phonetic: '/ˌɪn.dɪˈspen.sə.bəl/',
      translation: 'незаменимый, необходимый',
      definition: 'Absolutely necessary; impossible to do without.',
      example: 'Human mentorship remains indispensable in higher education.',
      source: 'Writing • C1',
      mode: 'adults',
      mastered: false
    },
    {
      id: 'v5',
      word: 'curious',
      phonetic: '/ˈkjʊə.ri.əs/',
      translation: 'любопытный, любознательный',
      definition: 'Eager to know or learn something new.',
      example: 'Leo the curious fox loved exploring the forest.',
      source: 'Kids Story • A2',
      mode: 'kids',
      mastered: true
    },
    {
      id: 'v6',
      word: 'bravery',
      phonetic: '/ˈbreɪ.və.ri/',
      translation: 'смелость, храбрость',
      definition: 'Courageous behavior or character.',
      example: 'With bravery, Leo unlocked the clockwork tree.',
      source: 'Kids Story • A2',
      mode: 'kids',
      mastered: false
    },
    {
      id: 'v7',
      word: 'get the hang of',
      phonetic: '/ɡet ðə hæŋ əv/',
      translation: 'освоить, набить руку',
      definition: 'Learn how to operate or do something smoothly.',
      example: 'Once you get the hang of IELTS timing, it feels much easier.',
      source: 'Speaking • B2/C1',
      mode: 'adults',
      mastered: false
    },
    {
      id: 'v8',
      word: 'over the moon',
      phonetic: '/ˈəʊ.və ðə muːn/',
      translation: 'на седьмом небе от счастья',
      definition: 'Extremely happy and excited.',
      example: 'She was over the moon when she saw her new puppy!',
      source: 'Kids Speaking • B1',
      mode: 'kids',
      mastered: false
    }
  ]
};
