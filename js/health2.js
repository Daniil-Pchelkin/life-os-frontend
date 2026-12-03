/* =====================================================================
   МОДУЛЬ «ЗДОРОВЬЕ 2» (js/health2.js) — расширенный журнал симптомов
   и «АНАЛИЗ ОРГАНИЗМА».
   ---------------------------------------------------------------------
   Зачем:
     во вкладке «ЗДОРОВЬЕ» уже есть сон, биометрия, пульс и давление,
     но нет ответа на вопрос «мне плохо — что это может быть?».
     Этот модуль добавляет:
       * кнопку «У МЕНЯ ПРОБЛЕМА» и каталог из 100+ симптомов
         (телесных и психологических) с поиском, который работает
         без интернета;
       * журнал записей по дням: дата, интенсивность 1..5, длительность,
         температура, заметка;
       * сводку за 30 дней и SVG-графики (частота по неделям,
         средняя интенсивность);
       * «АНАЛИЗ ОРГАНИЗМА» — вывод по правилам с ВЕСАМИ: какие симптомы
         повторяются, сколько дней подряд и сколько раз за 14/30 дней;
       * два раздела вывода — ФИЗИЧЕСКИЕ ВОЗМОЖНЫЕ и ПСИХОЛОГИЧЕСКИЕ
         ВОЗМОЖНЫЕ — с уверенностью 0..100 и объяснением «почему»;
       * уровень действия: домашние меры / записаться к врачу (какому)
         / срочно к врачу;
       * красные флаги поверх всех выводов;
       * связку с коучем: «ДОБАВИТЬ В ПЛАН КОУЧА».

   БЕЗОПАСНОСТЬ:
     * весь текст от пользователя (заметка) идёт ТОЛЬКО через escHtml();
     * в data-атрибуты попадают лишь числа и id, прошедшие белый список;
     * никакого eval / new Function / document.write (CSP запрещает);
     * никаких внешних URL: графика — инлайновый SVG.

   ЧЕСТНОСТЬ:
     это НЕ диагностика. Формулировки всегда вероятностные: «возможно»,
     «похоже на», «признаки, характерные для». Каждый анализ заканчивается
     дисклеймером «Это не диагноз. Решение принимает врач.».

   УСТОЙЧИВОСТЬ:
     состояние оборонительное: модуль работает и без window.state,
     и при мусоре в state.modules.health2 (normalizeState чинит всё).
     Чужой код может перезаписать window.state — поэтому каждое
     обращение читает состояние заново, а не держит ссылку.

   ЧТО МОДУЛЬ КЛАДЁТ В state.modules.health2:
     {
       v: 1,
       symptoms: [ { id, date, items:[{sid, level, duration}], memo, temp, at } ],
       coachTasks: [ { id, title, date, sid, done } ],
       firstSeen: "ГГГГ-ММ-ДД" | null
     }
     Записей не больше 400 — 256 КБ лимит сохранения состояния на сервере.
   ===================================================================== */
(function () {
    "use strict";

    /* =================================================================
       0. КОНСТАНТЫ
       ================================================================= */

    var STATE_VERSION = 1;
    var MAX_RECORDS = 400;          // больше не держим: лимит state 256 КБ
    var MAX_MEMO = 500;             // заметка к записи
    var MAX_ITEMS = 24;             // симптомов в одной записи
    var MAX_COACH_TASKS = 60;
    var MAX_COACH_TITLE = 160;
    var MAX_SESSIONS_SHOWN = 40;    // сколько групп-дней в истории рисуем
    var CHART_WEEKS = 6;            // недель на графике частоты
    var CHART_INT = 12;             // сколько симптомов в графике интенсивности
    var WINDOW_DAYS = 30;           // окно сводки
    var RULE_WINDOW_DAYS = 30;      // окно для правил
    var MIN_RECORDS = 3;            // меньше — «данных мало»
    var DAY_MS = 86400000;
    var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
    var ID_RE = /^[A-Za-z0-9_\-]{1,40}$/;
    var SID_RE = /^[a-z][a-z0-9_]{1,40}$/;

    var SYSTEM = { BODY: "body", MIND: "mind" };
    var SYSTEM_RU = { body: "ТЕЛО", mind: "ПСИХИКА" };

    /* Уровни действия. Порядок важен: чем ниже индекс, тем серьёзнее. */
    var ACTION = {
        EMERGENCY: { id: "emergency", label: "СРОЧНО К ВРАЧУ", short: "СРОЧНО", rank: 3,
                     css: "h2-act-emergency" },
        DOCTOR:    { id: "doctor",    label: "ЗАПИШИТЕСЬ К ВРАЧУ", short: "К ВРАЧУ", rank: 2,
                     css: "h2-act-doctor" },
        HOME:      { id: "home",      label: "ДОМАШНИЕ МЕРЫ", short: "ДОМА", rank: 1,
                     css: "h2-act-home" }
    };

    /* Формулировка уверенности. НИКОГДА не «у вас точно», никогда не диагноз. */
    function confidenceWord(score) {
        if (score >= 70) return "есть основания провериться";
        if (score >= 45) return "требует внимания";
        return "возможно";
    }

    /* =================================================================
       1. КАТАЛОГ СИМПТОМОВ
       =================================================================
       У каждого: id, name, sys ('body' | 'mind'), group (для быстрых групп),
       danger (true — см. раздел красных флагов).
       id — только [a-z0-9_], он попадает в data-атрибуты.              */

    var SYMPTOMS = [
        /* --- температура и инфекция --- */
        { id: "fever",        name: "Температура",                            sys: "body", group: "temp" },
        { id: "chills",       name: "Озноб",                                  sys: "body", group: "temp" },
        { id: "sweating",     name: "Потливость, ночная испарина",             sys: "body", group: "temp" },
        { id: "sore_lymph",   name: "Увеличенные лимфоузлы",                  sys: "body", group: "temp" },
        { id: "lomota",       name: "Ломота в теле",                          sys: "body", group: "temp" },

        /* --- голова --- */
        { id: "headache",     name: "Головная боль",                          sys: "body", group: "head" },
        { id: "dizziness",    name: "Головокружение",                         sys: "body", group: "head" },
        { id: "thunder_head", name: "Резкая головная боль «как удар»",         sys: "body", group: "head", danger: true },
        { id: "stiff_neck",   name: "Не согнуть шею (жёсткая шея)",            sys: "body", group: "head", danger: true },
        { id: "vision_drop",  name: "Резкое снижение зрения",                 sys: "body", group: "head" },
        { id: "eye_pain",     name: "Боль в глазах",                          sys: "body", group: "head" },
        { id: "eye_red",      name: "Покраснение глаз",                       sys: "body", group: "head" },
        { id: "tinnitus",     name: "Шум в ушах",                             sys: "body", group: "head" },
        { id: "ear_pain",     name: "Боль в ухе",                             sys: "body", group: "head" },
        { id: "ear_discharge", name: "Выделения из уха",                      sys: "body", group: "head" },

        /* --- дыхание --- */
        { id: "cough",        name: "Кашель",                                 sys: "body", group: "resp" },
        { id: "sore_throat",  name: "Боль в горле",                           sys: "body", group: "resp" },
        { id: "runny_nose",   name: "Насморк",                                sys: "body", group: "resp" },
        { id: "stuffed_nose", name: "Заложенность носа",                      sys: "body", group: "resp" },
        { id: "dyspnea",      name: "Одышка",                                 sys: "body", group: "resp" },
        { id: "chest_pain",   name: "Боль в груди",                           sys: "body", group: "resp", danger: true },
        { id: "wheeze",       name: "Свистящее дыхание",                      sys: "body", group: "resp" },
        { id: "blood_spit",   name: "Кровь в мокроте",                        sys: "body", group: "resp", danger: true },

        /* --- живот --- */
        { id: "nausea",       name: "Тошнота",                                sys: "body", group: "gi" },
        { id: "vomiting",     name: "Рвота",                                  sys: "body", group: "gi" },
        { id: "blood_vomit",  name: "Рвота с кровью",                         sys: "body", group: "gi", danger: true },
        { id: "diarrhea",     name: "Понос",                                  sys: "body", group: "gi" },
        { id: "constipation", name: "Запор",                                  sys: "body", group: "gi" },
        { id: "heartburn",    name: "Изжога",                                 sys: "body", group: "gi" },
        { id: "belly_right",  name: "Боль в животе справа",                   sys: "body", group: "gi" },
        { id: "belly_left",   name: "Боль в животе слева",                    sys: "body", group: "gi" },
        { id: "belly_center", name: "Боль в животе по центру",                sys: "body", group: "gi" },
        { id: "bloating",     name: "Вздутие живота",                         sys: "body", group: "gi" },
        { id: "blood_stool",  name: "Кровь в кале",                           sys: "body", group: "gi", danger: true },
        { id: "black_stool",  name: "Чёрный стул",                            sys: "body", group: "gi", danger: true },
        { id: "swallow_hard", name: "Трудно глотать",                         sys: "body", group: "gi" },
        { id: "mouth_sores",  name: "Язвочки во рту",                         sys: "body", group: "gi" },

        /* --- мышцы, кости, кожа --- */
        { id: "muscle_pain",  name: "Боль в мышцах",                          sys: "body", group: "skel" },
        { id: "joint_pain",   name: "Боль в суставах",                        sys: "body", group: "skel" },
        { id: "joint_swell",  name: "Опухание суставов",                      sys: "body", group: "skel" },
        { id: "back_pain",    name: "Боль в спине",                           sys: "body", group: "skel" },
        { id: "neck_pain",    name: "Боль в шее",                             sys: "body", group: "skel" },
        { id: "edema",        name: "Отёки",                                  sys: "body", group: "skel" },
        { id: "rash",         name: "Сыпь",                                   sys: "body", group: "skel" },
        { id: "itching",      name: "Зуд кожи",                               sys: "body", group: "skel" },
        { id: "dry_skin",     name: "Сухость кожи",                           sys: "body", group: "skel" },
        { id: "hair_loss",    name: "Выпадение волос",                        sys: "body", group: "skel" },
        { id: "nail_changes", name: "Изменения ногтей",                       sys: "body", group: "skel" },
        { id: "cold_hands",   name: "Холодные руки и ноги",                   sys: "body", group: "skel" },

        /* --- нервная система --- */
        { id: "numbness",     name: "Онемение",                               sys: "body", group: "neuro" },
        { id: "tingling",     name: "Покалывание в руках и ногах",            sys: "body", group: "neuro" },
        { id: "tremor",       name: "Дрожь",                                  sys: "body", group: "neuro" },
        { id: "seizure",      name: "Судороги",                               sys: "body", group: "neuro", danger: true },
        { id: "confusion",    name: "Спутанность сознания",                   sys: "body", group: "neuro", danger: true },
        { id: "faint",        name: "Обморок",                                sys: "body", group: "neuro", danger: true },
        { id: "unconscious",  name: "Потеря сознания",                        sys: "body", group: "neuro", danger: true },
        { id: "speech_loss",  name: "Нарушение речи",                         sys: "body", group: "neuro", danger: true },
        { id: "face_droop",   name: "Перекос лица",                           sys: "body", group: "neuro", danger: true },
        { id: "weak_limb",    name: "Слабость в руке или ноге с одной стороны", sys: "body", group: "neuro", danger: true },
        { id: "memory_loss",  name: "Ухудшение памяти",                       sys: "body", group: "neuro" },
        { id: "restless_legs", name: "Беспокойные ноги",                      sys: "body", group: "neuro" },

        /* --- сердце и давление --- */
        { id: "palpitations", name: "Сердцебиение",                           sys: "body", group: "cardio" },
        { id: "bp_spikes",    name: "Скачки давления",                        sys: "body", group: "cardio" },
        { id: "dizzy_on_rise", name: "Темнеет в глазах при вставании",        sys: "body", group: "cardio" },
        { id: "swollen_legs", name: "Отёки на ногах",                         sys: "body", group: "cardio" },
        { id: "fast_pulse",   name: "Пульс выше 100 в покое",                 sys: "body", group: "cardio" },

        /* --- мочеполовая --- */
        { id: "freq_urine",   name: "Частое мочеиспускание",                  sys: "body", group: "uro" },
        { id: "pain_urine",   name: "Боль при мочеиспускании",                sys: "body", group: "uro" },
        { id: "blood_urine",  name: "Кровь в моче",                           sys: "body", group: "uro", danger: true },
        { id: "no_urine",     name: "Не могу сходить в туалет «по-маленькому»", sys: "body", group: "uro", danger: true },
        { id: "flank_pain",   name: "Боль в боку со стороны поясницы",        sys: "body", group: "uro" },

        /* --- обмен и энергия --- */
        { id: "thirst",       name: "Жажда",                                  sys: "body", group: "energy" },
        { id: "fatigue",      name: "Постоянная усталость",                   sys: "body", group: "energy" },
        { id: "weakness",     name: "Слабость",                               sys: "body", group: "energy" },
        { id: "appetite_lost", name: "Потеря аппетита",                       sys: "body", group: "energy" },
        { id: "overeating",   name: "Переедание",                             sys: "body", group: "energy" },
        { id: "weight_gain",  name: "Набор веса",                             sys: "body", group: "energy" },
        { id: "weight_loss",  name: "Потеря веса без причины",                sys: "body", group: "energy" },
        { id: "day_sleepy",   name: "Сонливость днём",                        sys: "body", group: "energy" },
        { id: "insomnia",     name: "Бессонница",                             sys: "body", group: "energy" },
        { id: "early_wake",   name: "Ранние пробуждения",                     sys: "body", group: "energy" },
        { id: "sugar_craving", name: "Тяга к сладкому",                       sys: "body", group: "energy" },
        { id: "sweat_night",  name: "Промокает бельё ночью",                  sys: "body", group: "energy" },

        /* --- психика: настроение --- */
        { id: "apathy",       name: "Апатия",                                 sys: "mind", group: "mood" },
        { id: "low_mood",     name: "Подавленность",                          sys: "mind", group: "mood" },
        { id: "anhedonia",    name: "Ангедония (ничего не радует)",           sys: "mind", group: "mood" },
        { id: "no_interest",  name: "Потеря интереса к делам",                sys: "mind", group: "mood" },
        { id: "emptiness",    name: "Чувство пустоты",                        sys: "mind", group: "mood" },
        { id: "meaningless",  name: "Мысли «всё бессмысленно»",               sys: "mind", group: "mood" },
        { id: "tearful",      name: "Плаксивость",                            sys: "mind", group: "mood" },
        { id: "mood_swings",  name: "Скачки настроения",                      sys: "mind", group: "mood" },
        { id: "irritability", name: "Раздражительность",                      sys: "mind", group: "mood" },

        /* --- психика: тревога --- */
        { id: "anxiety",      name: "Тревога",                                sys: "mind", group: "anx" },
        { id: "panic",        name: "Панические приступы",                    sys: "mind", group: "anx" },
        { id: "fear",         name: "Постоянный страх",                       sys: "mind", group: "anx" },
        { id: "health_anxiety", name: "Тревога о здоровье",                   sys: "mind", group: "anx" },
        { id: "obsessive_thoughts", name: "Навязчивые мысли",                 sys: "mind", group: "anx" },
        { id: "rituals",      name: "Навязчивые ритуалы",                     sys: "mind", group: "anx" },
        { id: "tension",      name: "Внутреннее напряжение",                  sys: "mind", group: "anx" },

        /* --- психика: эмоции и соцсвязь --- */
        { id: "anger",        name: "Злость",                                 sys: "mind", group: "emo" },
        { id: "rage",         name: "Вспышки гнева",                          sys: "mind", group: "emo" },
        { id: "guilt",        name: "Чувство вины",                           sys: "mind", group: "emo" },
        { id: "shame",        name: "Стыд",                                   sys: "mind", group: "emo" },
        { id: "loneliness",   name: "Одиночество",                            sys: "mind", group: "emo" },
        { id: "isolation",    name: "Социальная изоляция",                    sys: "mind", group: "emo" },
        { id: "concentration", name: "Потеря концентрации",                   sys: "mind", group: "emo" },
        { id: "indecision",   name: "Не могу принять решение",                sys: "mind", group: "emo" },
        { id: "burnout",      name: "Выгорание (работа, учёба)",              sys: "mind", group: "emo" },
        { id: "self_harm",    name: "Мысли о вреде себе",                     sys: "mind", group: "emo", danger: true },
        { id: "suicidal",     name: "«Жить не хочется»",                      sys: "mind", group: "emo", danger: true }
    ];

    var SYM_BY_ID = {};
    (function () {
        for (var i = 0; i < SYMPTOMS.length; i++) SYM_BY_ID[SYMPTOMS[i].id] = SYMPTOMS[i];
    })();

    /* Быстрые группы для экрана выбора симптомов. */
    var GROUPS = [
        { id: "temp",   label: "ТЕМПЕРАТУРА" },
        { id: "head",   label: "ГОЛОВА" },
        { id: "resp",   label: "ДЫХАНИЕ" },
        { id: "gi",     label: "ЖИВОТ" },
        { id: "skel",   label: "МЫШЦЫ И КОЖА" },
        { id: "neuro",  label: "НЕРВЫ" },
        { id: "cardio", label: "СЕРДЦЕ" },
        { id: "uro",    label: "МОЧА" },
        { id: "energy", label: "ЭНЕРГИЯ И СОН" },
        { id: "mood",   label: "ПСИХИКА: НАСТРОЕНИЕ" },
        { id: "anx",    label: "ПСИХИКА: ТРЕВОГА" },
        { id: "emo",    label: "ПСИХИКА: ЭМОЦИИ" }
    ];

    /* Исходы симптома при записи: «есть», «прошло», «стало хуже».
       Нужны, чтобы правила «появилось после…» (абстиненция) работали. */
    var FLAGS = [
        { id: "start",    label: "появилось после…" },
        { id: "stop",     label: "бросил(а) приём" },
        { id: "worse",    label: "стало хуже" },
        { id: "resolved", label: "уже прошло" }
    ];

    /* Длительность: множитель к уверенности, потому что «два дня» и
       «три недели» — это разный вес. */
    var DURATIONS = [
        { id: "d1",   label: "1 день",        mult: 0.7 },
        { id: "d3",   label: "2–3 дня",       mult: 0.85 },
        { id: "w1",   label: "до недели",     mult: 1.0 },
        { id: "w4",   label: "1–4 недели",    mult: 1.25 },
        { id: "m3",   label: "больше месяца", mult: 1.4 }
    ];
    var DUR_MULT = {};
    (function () {
        for (var i = 0; i < DURATIONS.length; i++) DUR_MULT[DURATIONS[i].id] = DURATIONS[i].mult;
    })();

    /* =================================================================
       2. ПРАВИЛА АНАЛИЗА
       =================================================================
       Каждое правило:
         id, sys ('body' | 'mind'), title — «похоже на…» (НЕ диагноз),
         core — ключевые симптомы (основа уверенности),
         extra — симптомы, поддерживающие вывод,
         doctor — к какому врачу,
         minDays — сколько дней с записью нужно, чтобы правило проявилось,
         minScore — порог уверенности, при котором выводим,
         steps — «ЧТО ДЕЛАТЬ» (3..5 шагов),
         note — честная оговорка.

       Вес считается так:
         core   — 22 балла каждый (интенсивность 4-5: ×1.15)
         extra  — 9 баллов каждый
         давность — 10 баллов, если симптом встречался минимум 2 раза
         сет — до 18 баллов за долю совпавших extra
       Потом на число дней и длительность умножается множитель
       «насколько устойчиво» — и получается уверенность 0..100.       */

    var RULES = [
        /* ================= ФИЗИЧЕСКИЕ ================= */
        {
            id: "orrvi", sys: "body", title: "вирусная инфекция (простуда, ОРВИ, грипп)",
            core: ["fever", "sore_throat", "cough"],
            extra: ["runny_nose", "stuffed_nose", "lomota", "headache", "chills", "weakness", "fatigue"],
            doctor: "терапевт", minDays: 2, minScore: 36,
            steps: [
                "Пить жидкость понемногу и часто — вода, чай, морс, бульон.",
                "Температуру до 38,5 без жалоб не сбивать; измерять 2 раза в день и записывать сюда.",
                "Отдых и сон — это лечение, а не «простой»: отменить планы на 2–3 дня.",
                "Запись в журнал каждый день: что меняется — это увидит врач."
            ],
            note: "Если температура выше 39,5 держится 3 дня, появилась одышка или боль в груди — к врачу в тот же день."
        },
        {
            id: "orvi_long", sys: "body", title: "затяжное течение или осложнение после инфекции",
            core: ["fever", "cough"], extra: ["fatigue", "weakness", "chest_pain", "dyspnea", "sweating"],
            doctor: "терапевт", minDays: 10, minScore: 42,
            steps: [
                "Не выжидать: температура или кашель дольше 10 дней — к терапевту без очереди «на потом».",
                "Записать, когда кашель сильнее: ночью, при нагрузке, после еды.",
                "Исключить нагрузку до осмотра врача.",
                "Если при вдохе боль в груди — к врачу сегодня."
            ],
            note: "«Простуда», которая не проходит 2 недели, — не простуда."
        },
        {
            id: "gastritis", sys: "body", title: "признаки, характерные для гастрита или рефлюкса (ГЭРБ)",
            core: ["heartburn", "belly_center"], extra: ["belly_right", "nausea", "bloating", "mouth_sores"],
            doctor: "гастроэнтеролог", minDays: 3, minScore: 38,
            steps: [
                "Не есть за 3 часа до сна и не ложиться сразу после еды — приподнять изголовье.",
                "Есть меньше и чаще: 4–5 раз в день вместо двух больших порций.",
                "Записывать, после какой еды жжёт — это половина диагноза.",
                "К гастроэнтерологу, если жжёт чаще 2 раз в неделю."
            ],
            note: "Изжога почти каждый день — повод для обследования, а не «само пройдёт»."
        },
        {
            id: "ibs", sys: "body", title: "признаки, похожие на раздражённый кишечник",
            core: ["bloating", "diarrhea", "constipation"], extra: ["nausea", "belly_left", "belly_center", "overeating"],
            doctor: "гастроэнтеролог", minDays: 7, minScore: 42,
            steps: [
                "Записывать еду и через сколько часов вздуло — закономерность видна за 2 недели.",
                "Попробовать убрать на 2 недели молоко и сладкие напитки, сравнить записи.",
                "Пить воду и двигаться хотя бы 20 минут в день — это работает на кишечник.",
                "К гастроэнтерологу, если стабильно чередуются понос и запор."
            ],
            note: "Кровь в кале или чёрный стул — не про это правило, это срочно."
        },
        {
            id: "migraine", sys: "body", title: "похоже на мигрень или головную боль напряжения",
            core: ["headache", "dizziness"], extra: ["nausea", "vision_drop", "tinnitus", "insomnia", "eye_pain"],
            doctor: "невролог", minDays: 3, minScore: 36,
            steps: [
                "Вести «дневник головы»: когда, после чего, что не успел до начала.",
                "Спать 7–8 часов — самый доказанный способ без таблеток.",
                "При приступе — тихая тёмная комната и покой на 30–40 минут.",
                "К неврологу, если головная боль мешает работе чаще 2 раз в неделю."
            ],
            note: "«Первая в жизни самая сильная» головная боль — не мигрень, а срочный вызов 112."
        },
        {
            id: "vertigo", sys: "body", title: "возможное нарушение равновесия (вестибулярное)",
            core: ["dizziness", "nausea"], extra: ["tinnitus", "vision_drop", "ear_pain", "headache"],
            doctor: "невролог", minDays: 3, minScore: 40,
            steps: [
                "Оберегать себя: не за руль и не на лестницу, пока кружится.",
                "Вставать медленно: сесть, посидеть 10 секунд, потом встать.",
                "Записать, при каком положении головы кружится сильнее.",
                "К неврологу с этими записями."
            ],
            note: "Головокружение + нарушение речи или перекос лица — это инсульт, звони 112."
        },
        {
            id: "anemia", sys: "body", title: "признаки, характерные для низкого железа (анемии)",
            core: ["fatigue", "weakness"], extra: ["dry_skin", "hair_loss", "cold_hands", "nail_changes", "dizzy_on_rise", "fast_pulse", "pale_skin"],
            doctor: "терапевт", minDays: 10, minScore: 40,
            steps: [
                "Попросить у терапевта направление: ОАК + ферритин (гемоглобин один ничего не решает).",
                "Спросить себя: были ли обильные менструации или кровотечение — это важный факт для врача.",
                "Не пить «железо» без результата анализа — лишнее железо токсично.",
                "Записывать усталость по 1–5 каждый день."
            ],
            note: "Анемия — следствие, а не причина; искать её причину должен врач."
        },
        {
            id: "hypothyroid", sys: "body", title: "признаки, похожие на снижение функции щитовидки",
            core: ["fatigue", "weight_gain"], extra: ["dry_skin", "constipation", "cold_hands", "hair_loss", "day_sleepy", "memory_loss"],
            doctor: "эндокринолог", minDays: 14, minScore: 44,
            steps: [
                "Попросить направление у терапевта: ТТГ и свободный Т4.",
                "Взвешиваться раз в неделю, в одно время —данные только шумят.",
                "Спать 7–8 часов: при щитовидке сон плохо восстанавливает, но его отсутствие всё хуже.",
                "К эндокринологу с результатами."
            ],
            note: "Щитовидка часто «маскируется» под усталость и набор веса."
        },
        {
            id: "hyperthyroid", sys: "body", title: "признаки, похожие на повышенную функцию щитовидки",
            core: ["weight_loss", "palpitations"], extra: ["sweating", "tremor", "insomnia", "irritability", "hot_flashes"],
            doctor: "эндокринолог", minDays: 10, minScore: 42,
            steps: [
                "Сдать ТТГ, свободный Т4 и общий анализ крови.",
                "Записывать пульс утром в покое — это покажет динамику.",
                "Не пить «успокаивающие» вместо обследования.",
                "К эндокринологу: при похудении без усилий — в первую очередь."
            ],
            note: "Потеря веса без изменения питания — не «удачный обмен веществ»."
        },
        {
            id: "diabetes", sys: "body", title: "признаки, характерные для повышенного сахара",
            core: ["thirst", "freq_urine"], extra: ["weight_loss", "weakness", "dry_skin", "itching", "fatigue", "mouth_dry"],
            doctor: "эндокринолог", minDays: 7, minScore: 44,
            steps: [
                "Сдать анализ: глюкоза натощак + гликированный гемоглобин.",
                "Записывать, сколько воды пьёшь и как часто в туалет — это цифры для врача.",
                "Не увеличивать сахар и сладкие напитки, пока не известен результат.",
                "К врачу, даже если «всё нормально» на вид."
            ],
            note: "Жажда и частые походы в туалет вместе — классический повод для анализа."
        },
        {
            id: "uti", sys: "body", title: "похоже на воспаление мочевых путей",
            core: ["pain_urine", "freq_urine"], extra: ["fever", "flank_pain", "blood_urine", "smell_urine", "dark_urine"],
            doctor: "уролог", minDays: 1, minScore: 38,
            steps: [
                "Пить воду и не терпеть позывы, даже если «неудобно».",
                "Сдать общий анализ мочи — самостоятельно, без рецепта не лечить антибиотиками.",
                "Не «сидеть на травах» больше 2 дней: это может уйти выше, в почки.",
                "К врачу, если боль в боку или температура."
            ],
            note: "Боль в боку с температурой — уже не «домашние меры», а врач в течение суток."
        },
        {
            id: "hypertension", sys: "body", title: "возможны колебания артериального давления",
            core: ["bp_spikes", "headache"], extra: ["dizziness", "palpitations", "vision_drop", "tinnitus", "fast_pulse"],
            doctor: "кардиолог", minDays: 3, minScore: 42,
            steps: [
                "Измерять давление утром и вечером, записывать цифры (и пульс).",
                "Убрать кофеин после обеда и добавить соли меньше, чем вы кладёте сейчас.",
                "5 сеансов измерения с записями — уже повод для кардиолога.",
                "Давление 180/110 и выше — к врачу сегодня или 112."
            ],
            note: "«Пониженное» давление тоже требует ответа, если сопровождается обмороками."
        },
        {
            id: "arrhythmia", sys: "body", title: "признаки, характерные для нарушений ритма",
            core: ["palpitations", "fast_pulse"], extra: ["dizziness", "dyspnea", "sweating", "tension", "panic"],
            doctor: "кардиолог", minDays: 2, minScore: 40,
            steps: [
                "Записывать, когда «сердце выпрыгивает»: в покое, при нагрузке, в какой час.",
                "Мерить пульс при приступе и в спокойствии — разница важна для врача.",
                "Пока приступ: сесть, дышать 4 счета вдох / 6 выдох.",
                "К кардиологу с записями; «это от нервов» проверяет врач, а не наоборот."
            ],
            note: "Сердцебиение при тревоге реально, но проверить сердце всё равно нужно."
        },
        {
            id: "allergy", sys: "body", title: "похоже на аллергическую реакцию",
            core: ["rash", "itching"], extra: ["runny_nose", "stuffed_nose", "dyspnea", "bloating", "eye_red"],
            doctor: "дерматолог", minDays: 1, minScore: 34,
            steps: [
                "Записать, что нового появилось: еда, порошок для стирки, лекарства, животные.",
                "Исключить подозреваемое на 3–5 дней и сравнить записи.",
                "Не расчёсывать кожу — это усиливает зуд и заносит инфекцию.",
                "Сыпь с отёком лица, горла или затруднением дыхания — 112 немедленно."
            ],
            note: "Аллергия может быть причиной и «кожи», и «дыхания» одновременно."
        },
        {
            id: "dermatitis", sys: "body", title: "признаки, характерные для кожного воспаления",
            core: ["dry_skin", "itching"], extra: ["rash", "hair_loss", "nail_changes"],
            doctor: "дерматолог", minDays: 7, minScore: 36,
            steps: [
                "Исключить ароматизированные гели и порошки на 2 недели.",
                "Тёплый (не горячий) душ и увлажняющий крем без отдушек сразу после него.",
                "Не чесать: прохладный компресс на зудящий участок на 10 минут.",
                "К дерматологу, если не проходит 2 недели или появились раны."
            ],
            note: "Обычно помогает не «мазь от всего», а исключение раздражителя."
        },
        {
            id: "back_strain", sys: "body", title: "возможна мышечно-скелетная боль (спина или шея)",
            core: ["back_pain", "neck_pain"], extra: ["muscle_pain", "joint_pain", "tingling", "numbness"],
            doctor: "невролог", minDays: 3, minScore: 36,
            steps: [
                "Не лежать неподвижно дольше 2 дней — короткая ходьба по 5 минут.",
                "Не поднимать тяжёлое с наклоном: приседайте с прямой спиной.",
                "Подушка невысокая, рабочее место — экран на уровне глаз.",
                "Онемение в ноге, слабость или недержание — к врачу срочно."
            ],
            note: "Боль в спине почти всегда проходит без «вправлений»."
        },
        {
            id: "arthritis", sys: "body", title: "признаки, похожие на воспаление суставов",
            core: ["joint_pain", "joint_swell"], extra: ["lomota", "fatigue", "muscle_pain", "rash", "joint_swell"],
            doctor: "ревматолог", minDays: 10, minScore: 44,
            steps: [
                "Записывать, какие именно суставы и когда сильнее: утром или к вечеру.",
                "Отметить, есть ли утренняя скованность — сколько минут.",
                "Оставить умеренную нагрузку: без движения хуже.",
                "К ревматологу с записями, если больше 2 недель."
            ],
            note: "Боль в суставах больше 2 недель — повод к ревматологу."
        },
        {
            id: "sinusitis", sys: "body", title: "похоже на синусит",
            core: ["stuffed_nose", "headache"], extra: ["fever", "runny_nose", "sore_throat", "ear_pain"],
            doctor: "лор", minDays: 5, minScore: 38,
            steps: [
                "Промывать нос солевым раствором 2 раза в день.",
                "Пить больше и спать с приподнятым изголовьем.",
                "Не начинать антибиотики самостоятельно «как в прошлый раз».",
                "К ЛОРу, если боль в лице и температура больше 5 дней."
            ],
            note: "Самолечение антибиотиками без врача — плохая идея, даже если «как в прошлый раз»."
        },
        {
            id: "depression_somatic", sys: "body", title: "телесные признаки, часто сопровождающие снижение настроения",
            core: ["fatigue", "appetite_lost"], extra: ["insomnia", "weight_loss", "apathy", "low_mood", "weakness"],
            doctor: "терапевт", minDays: 14, minScore: 38,
            steps: [
                "Сдать базовый набор: ОАК, ферритин, ТТГ — это исключает частые причины.",
                "Параллельно работа с психологом — не «после анализов».",
                "Записывать сон и аппетит каждый день — это то, что видит врач.",
                "См. психологический раздел: иногда ответ там."
            ],
            note: "Настраивать тело и психику одновременно — нормальная тактика."
        },
        {
            id: "sleep_breathing", sys: "body", title: "возможно нарушение дыхания во сне",
            core: ["day_sleepy", "insomnia"], extra: ["fatigue", "memory_loss", "bp_spikes", "headache", "sweating"],
            doctor: "сомнолог", minDays: 14, minScore: 42,
            steps: [
                "Спать на боку и поднять изголовье кровати.",
                "Записать, храпит ли рядом человек и были ли остановки дыхания.",
                "Не пить алкоголь вечером — он ухудшает дыхание во сне.",
                "К сомнологу: исследование сна покажет, есть ли там что лечить."
            ],
            note: "Дневная сонливость при 8 часах сна — не «ленность»."
        },
        {
            id: "dehydration", sys: "body", title: "возможны признаки обезвоживания",
            core: ["thirst", "headache"], extra: ["dizziness", "constipation", "dry_skin", "dark_urine", "mouth_dry"],
            doctor: "терапевт", minDays: 2, minScore: 32,
            steps: [
                "Стакан воды у кровати и бутылка рядом с рабочим местом.",
                "Проверять цвет мочи: тёмная — пить больше.",
                "При рвоте или поносе — раствор для регидратации, а не только вода.",
                "Если жажда не утоляется — это отдельный повод к врачу."
            ],
            note: "Жажда бывает и от сахара — см. правило про повышенный сахар."
        },
        {
            id: "abstinence", sys: "body", title: "симптомы, похожие на отмену (абстиненцию)",
            core: ["tremor", "sweating"], extra: ["anxiety", "insomnia", "irritability", "headache", "tension", "nausea", "palpitations"],
            doctor: "нарколог", minDays: 2, minScore: 34,
            steps: [
                "Записать, от чего именно отмена и когда было последнее употребление.",
                "Пить воду и есть хотя бы что-то лёгкое — гипогликемия усиливает тряску.",
                "Резкая отмена алкоголя опаснее, чем кажется: обсудить с врачом заранее.",
                "Если появилась спутанность или судороги — 112, не «переждать»."
            ],
            note: "Абстиненция приходит волной: пик на 2–3-й день. Тряска и потливость — её визитка."
        },

        /* ================= ПСИХОЛОГИЧЕСКИЕ ================= */
        {
            id: "depression", sys: "mind", title: "признаки, похожие на депрессивное состояние",
            core: ["apathy", "anhedonia", "low_mood"], extra: ["insomnia", "no_interest", "fatigue", "concentration", "guilt", "emptiness", "weight_loss", "appetite_lost", "meaningless"],
            doctor: "психотерапевт", minDays: 14, minScore: 42,
            steps: [
                "Разрешить себе не быть продуктивным: «минимальный режим» — это тоже режим.",
                "Одно маленькое дело в день, записанное с вечера и посильное.",
                "Двигаться 10–20 минут в день — на улице, если возможно.",
                "Записаться к психотерапевту: депрессия лечится, это не «слабость характера».",
                "Спросить, не нужно ли добавить медикаменты — это решает врач, не вы."
            ],
            note: "2+ недели подавленности и потери интереса — повод говорить со специалистом, а не «собраться»."
        },
        {
            id: "panic_disorder", sys: "mind", title: "похоже на паническое расстройство",
            core: ["panic", "anxiety"], extra: ["palpitations", "sweating", "dizziness", "dyspnea", "fear", "tension"],
            doctor: "психотерапевт", minDays: 3, minScore: 42,
            steps: [
                "Во время приступа: 4 счёта вдох — 6 выдох, 5 циклов подряд.",
                "Записать триггер: где, когда, что было до приступа.",
                "После — пройтись по фактам: через 20 минут это проходит всегда.",
                "Не избегать мест, где случалось: избегание усиливает страх."
            ],
            note: "Паническая атака пугает, но приступ сам не опасен. Похожие симптомы бывают и у сердца — проверьтесь."
        },
        {
            id: "gad", sys: "mind", title: "похоже на генерализованное тревожное состояние",
            core: ["anxiety", "tension"], extra: ["insomnia", "irritability", "concentration", "muscle_pain", "fear"],
            doctor: "психотерапевт", minDays: 14, minScore: 40,
            steps: [
                "15 минут в день — «письмо тревоге»: что беспокоит и что реально в вашей власти.",
                "Утренний свет 10 минут и нагрузка 3 раза в неделю по 20 минут.",
                "Ограничить новости и скроллинг — до определённого часа.",
                "Если тревога мешает работе больше 2 недель — к специалисту."
            ],
            note: "Тревога с мышцами и сном — классический набор, который хорошо поддаётся КПТ."
        },
        {
            id: "ocd", sys: "mind", title: "похоже на обсессивно-компульсивное расстройство",
            core: ["rituals", "obsessive_thoughts"], extra: ["anxiety", "shame", "tension"],
            doctor: "психотерапевт", minDays: 7, minScore: 44,
            steps: [
                "Записывать ритуал, а не «объяснять» себе его — 1 запись за раз.",
                "Задержка 30 секунд перед ритуалом, постепенно увеличивать.",
                "Не искать подтверждений в интернете — это кормит тревогу.",
                "К психотерапевту: это один из самых изученных и лечимых диагнозов."
            ],
            note: "Ритуалы приносят облегчение на 5 минут и требуют следующего — это цикл, а не характер."
        },
        {
            id: "burnout", sys: "mind", title: "похоже на эмоциональное выгорание",
            core: ["burnout", "rage"], extra: ["irritability", "apathy", "fatigue", "insomnia", "isolation", "concentration"],
            doctor: "психотерапевт", minDays: 10, minScore: 40,
            steps: [
                "Один полный час в день без телефона и работы.",
                "Выписать, что именно съедает силы, и убрать один пункт.",
                "Поставить в календарь «ничего не делаю», как встречу.",
                "Поговорить с психотерапевтом, если «отдых» уже не помогает."
            ],
            note: "Выгорание — не слабовольность, это перегрузка без восстановления."
        },
        {
            id: "mood_swings_psy", sys: "mind", title: "возможны колебания настроения, стоит обсудить с психиатром",
            core: ["mood_swings"], extra: ["irritability", "insomnia", "overeating", "tearful", "burnout", "emptiness"],
            doctor: "психиатр", minDays: 14, minScore: 34,
            steps: [
                "Вести таблицу настроения 1–5 утром и вечером (или графики «НАСТРОЕНИЕ»).",
                "Не начинать крупных дел в «подъёме» — решения проверять на следующий день.",
                "Следить за сном: короткий сон часто перед подъёмом.",
                "К психиатру, если скачки повторяются месяцами."
            ],
            note: "Отличие нормы от проблемы — частота и последствия, а не яркость чувств."
        },
        {
            id: "social_anxiety", sys: "mind", title: "похоже на социальную тревожность",
            core: ["fear", "isolation"], extra: ["anxiety", "shame", "loneliness", "sweating", "palpitations"],
            doctor: "психотерапевт", minDays: 14, minScore: 38,
            steps: [
                "Одно маленькое социальное действие в день: спросить дорогу, написать знакомому.",
                "После — записать, что реально произошло, а не что нарисовал мозг.",
                "Не «упражняться в смелости» через силу — шаги должны быть маленькими.",
                "К психотерапевту: социальная тревожность хорошо лечится."
            ],
            note: "Реальность почти всегда мягче прогноза — журнал это покажет."
        },
        {
            id: "sleep_psy", sys: "mind", title: "признаки, характерные для расстройства сна",
            core: ["insomnia", "early_wake"], extra: ["tension", "anxiety", "day_sleepy", "mood_swings", "emptiness"],
            doctor: "психотерапевт", minDays: 14, minScore: 36,
            steps: [
                "Вставать в одно и то же время — даже после плохой ночи.",
                "Кровать — только для сна; экран — не в постели.",
                "Если не спится 20 минут — встать, при свете, вернуться через 15 минут.",
                "Кофеин — не позже 6 часов до сна."
            ],
            note: "Сон — фундамент: если он сбит больше 2 недель, начинают с него."
        },
        {
            id: "health_anxiety_psy", sys: "mind", title: "похоже на тревогу о здоровье",
            core: ["health_anxiety"], extra: ["anxiety", "obsessive_thoughts", "palpitations", "sweating", "tension"],
            doctor: "психотерапевт", minDays: 7, minScore: 34,
            steps: [
                "Ограничить проверку тела до 2 раз в день (пульс, температура) — записывать.",
                "Один раз в день — сдать журнал обоим: телу и тревоге.",
                "Проверить организм на всякий случай: ОАК, ТТГ, ЭКГ — это снимает половину тревоги.",
                "Если проверки занимают больше часа в день — к специалисту."
            ],
            note: "Забота о здоровье — хорошо; забота, которая мешает жить, лечится как тревога."
        },
        {
            id: "grief", sys: "mind", title: "похоже на острую реакцию на потерю",
            core: ["tearful", "loneliness"], extra: ["guilt", "apathy", "fatigue", "isolation", "emptiness", "meaningless"],
            doctor: "психотерапевт", minDays: 7, minScore: 36,
            steps: [
                "Не требовать от себя «уже прийти в норму» — у горя свои сроки.",
                "Позвонить одному человеку в день — можно просто послушать.",
                "Дать себе разрешение на слёзы, без стыда.",
                "Если через месяц не становится легче — к специалисту."
            ],
            note: "Горе — не болезнь; но горе, которое не отпускает, имеет смысл обсудить."
        },
        {
            id: "adaptation", sys: "mind", title: "возможно нарушение адаптации из-за перегрузки",
            core: ["tension", "low_mood"], extra: ["irritability", "insomnia", "concentration", "tearful", "overeating", "fatigue"],
            doctor: "психотерапевт", minDays: 7, minScore: 34,
            steps: [
                "Список: что можно уменьшить на этой неделе — хотя бы одну вещь.",
                "Убрать одну обязанность, а не «продолжать всё из последних сил».",
                "Режим: сон, еда, прогулка — по ним стабильность возвращается быстрее всего.",
                "К специалисту, если через месяц нет улучшений."
            ],
            note: "Адаптация обычно восстанавливается сама, если убрать лишнее."
        },
        {
            id: "addiction_psy", sys: "mind", title: "признаки, характерные для зависимости",
            core: ["overeating", "sugar_craving"], extra: ["guilt", "shame", "isolation", "irritability", "insomnia"],
            doctor: "нарколог", minDays: 7, minScore: 34,
            steps: [
                "Записать, какое удовольствие даёт вещество или занятие и что оно забирает.",
                "Отметить, сколько раз в неделю оно происходит — без самоосуждения.",
                "Обсудить это со специалистом — анонимно тоже можно.",
                "Не «бросать всё в понедельник»: сначала один честный шаг."
            ],
            note: "Зависимость — медицинское состояние, а не моральный провал."
        },
        {
            id: "psychosomatic", sys: "mind", title: "возможно, тело отвечает на стресс (психосоматика)",
            core: ["tension", "neck_pain"], extra: ["headache", "muscle_pain", "belly_center", "fatigue", "heartburn"],
            doctor: "психотерапевт", minDays: 14, minScore: 34,
            steps: [
                "Сначала исключить тело: ОАК, ТТГ, осмотр у терапевта.",
                "Дыхание 4–6 и растяжка шеи по 5 минут после рабочего дня.",
                "Записать, в какие дни тело «болит сильнее» — совпадает ли со стрессом.",
                "К психотерапевту, если проверки чистые."
            ],
            note: "Психосоматика — не «придумывание»: симптом реальный, причины — комплексные."
        },
        {
            id: "self_harm_rule", sys: "mind", title: "если появляются мысли о вреде себе — это всегда срочно",
            core: ["self_harm"], extra: ["emptiness", "meaningless"],
            danger: true, forceEmergency: true,
            doctor: "психиатр", minDays: 1, minScore: 101,
            steps: [
                "Набери 112 или 8-800-2000-122 прямо сейчас — это не стыдно, это помощь.",
                "Скажи близкому прямо: «мне плохо, останься со мной».",
                "Не оставайся один до утра — пойди к людям, даже если просто сидеть рядом."
            ],
            note: "Это правило не оценивает уверенность — это всегда срочно."
        },
        {
            id: "irritability_rule", sys: "mind", title: "признаки, характерные для раздражительности на фоне усталости",
            core: ["irritability", "anger"], extra: ["insomnia", "headache", "concentration", "fatigue", "tension"],
            doctor: "терапевт", minDays: 10, minScore: 32,
            steps: [
                "Проверить сон и кофеин — это первое по силе влияния.",
                "Записать, раздражает ли конкретное или «всё вокруг».",
                "Перед разговором на эмоциях — пауза в 3 глубоких вдоха.",
                "Если раздражение постоянное — проверить щитовидку и сон."
            ],
            note: "Раздражительность — часто симптом, а не характер."
        },
        {
            id: "lonely_rule", sys: "mind", title: "возможно затяжное одиночество с реакцией на настроение",
            core: ["loneliness", "isolation"], extra: ["emptiness", "apathy", "low_mood", "meaningless", "insomnia"],
            doctor: "психотерапевт", minDays: 14, minScore: 34,
            steps: [
                "Одно действие в день, где есть другие люди — даже «выйти в магазин» считается.",
                "Писать близкому первым, не ждать, что он угадает.",
                "Записать, что в одиночестве правда тревожит, а что нарисовал страх.",
                "Если пустота не проходит месяц — к специалисту."
            ],
            note: "Одиночество — не слабость; это фактор здоровья, но с ним есть что делать."
        },
        {
            id: "adhd_like", sys: "mind", title: "признаки, похожие на проблемы с концентрацией",
            core: ["concentration", "indecision"], extra: ["fatigue", "insomnia", "tension", "anxiety", "no_interest"],
            doctor: "невролог", minDays: 14, minScore: 36,
            steps: [
                "Записать, в какое время суток голова работает лучше — работать там.",
                "Убрать уведомления на 1 час и проверить результат.",
                "Сон и еда раньше «методик»: без них не работает ничего.",
                "Если это было всю жизнь — обсуждать с врачом, а не винить себя."
            ],
            note: "Концентрация сбивается от сна, стресса и анемии — сначала исключаем это."
        }
    ];

    /* Ссылки на симптом «abstinence» в правилах выше — это правило,
       а не симптом. Заменяем на симптом, если он есть, иначе удаляем. */
    (function () {
        for (var i = 0; i < RULES.length; i++) {
            var r = RULES[i];
            if (r.doctor === "нарколог") r.doctorRu = "нарколог";
            var clean = function (list) {
                var out = [];
                for (var j = 0; j < list.length; j++) if (SYM_BY_ID[list[j]]) out.push(list[j]);
                return out;
            };
            r.core = clean(r.core);
            r.extra = clean(r.extra);
        }
    })();

    var DOCTOR_REC = {
        "терапевт": { who: "терапевт", hint: "с него удобно начать: он направит к узкому специалисту" },
        "невролог": { who: "невролог", hint: "головная боль, головокружение, онемение, судороги" },
        "гастроэнтеролог": { who: "гастроэнтеролог", hint: "живот, изжога, кишечник" },
        "эндокринолог": { who: "эндокринолог", hint: "щитовидка, сахар, вес, жажда" },
        "кардиолог": { who: "кардиолог", hint: "сердце, давление, пульс" },
        "дерматолог": { who: "дерматолог", hint: "кожа, сыпь, зуд" },
        "уролог": { who: "уролог", hint: "мочеиспускание, боль в боку" },
        "лор": { who: "ЛОР", hint: "нос, уши, горло" },
        "ревматолог": { who: "ревматолог", hint: "суставы и утренняя скованность" },
        "сомнолог": { who: "сомнолог", hint: "сон и дневная сонливость" },
        "психотерапевт": { who: "психотерапевт", hint: "тревога, настроение, паника" },
        "психиатр": { who: "психиатр", hint: "тяжёлое состояние, скачки настроения, OCD" },
        "нарколог": { who: "нарколог", hint: "зависимость и абстиненция" }
    };

    /* =================================================================
       3. КРАСНЫЕ ФЛАГИ
       =================================================================
       Это не «предположение», а повод не ждать и набрать 112.
       Правила выведены отдельно, поверх обоих разделов.            */

    var RED_FLAGS = [
        {
            id: "temp_high", title: "Температура 39,5 и выше 3 дня подряд",
            why: "Долгая высокая температура — повод не лечиться дома, а искать причину.",
            check: function (ctx) { return ctx.consecutiveFever >= 3 || ctx.daysWithFever39 >= 3; }
        },
        {
            id: "chest_dyspnea", title: "Боль в груди вместе с одышкой",
            why: "Это сочетание требует исключения сердца и лёгких в первую очередь.",
            check: function (ctx) { return ctx.hasBoth(["chest_pain", "dyspnea"]); }
        },
        {
            id: "confusion", title: "Спутанность сознания",
            why: "Спутанность — тревожный признак и для мозга, и для обмена веществ.",
            check: function (ctx) { return ctx.hasAny(["confusion"]); }
        },
        {
            id: "seizure", title: "Судороги",
            why: "Первый приступ — всегда к врачу, никуда не ехать самому.",
            check: function (ctx) { return ctx.hasAny(["seizure"]); }
        },
        {
            id: "thunderclap", title: "Головная боль «как удар», самая сильная в жизни",
            why: "Так начинается не «просто мигрень» — нужно исключить кровоизлияние.",
            check: function (ctx) { return ctx.hasAny(["thunder_head"]); }
        },
        {
            id: "unconscious", title: "Потеря сознания",
            why: "Обморок с потерей сознания нужно разобрать врачу, особенно если повторяется.",
            check: function (ctx) { return ctx.hasAny(["unconscious", "faint"]); }
        },
        {
            id: "blood", title: "Кровь в моче или кале",
            why: "Кровь не воду не списывать на «съел что-то»: это обязательный визит к врачу.",
            check: function (ctx) { return ctx.hasAny(["blood_urine", "blood_stool", "black_stool", "blood_vomit", "blood_spit"]); }
        },
        {
            id: "stroke", title: "Перекос лица, нарушение речи или слабость с одной стороны",
            why: "Это признаки инсульта: время решает всё. Не ждать «может, пройдёт».",
            check: function (ctx) { return ctx.hasAny(["face_droop", "speech_loss", "weak_limb"]); }
        },
        {
            id: "meningitis", title: "Жёсткая шея при температуре",
            why: "Сочетание похоже на менингит — это неотложное состояние.",
            check: function (ctx) { return ctx.hasBoth(["stiff_neck", "fever"]); }
        },
        {
            id: "self_harm", title: "Мысли о вреде себе",
            why: "Это ВСЕГДА повод не оставаться одному и позвонить прямо сейчас.",
            check: function (ctx) { return ctx.hasAny(["self_harm", "suicidal"]); }
        },
        {
            id: "psy_sharp", title: "Резкое ухудшение по психике",
            why: "Быстрое ухудшение за 2 недели по силе или количеству симптомов — не «плохой день».",
            check: function (ctx) { return ctx.psySharpDecline; }
        },
        {
            id: "no_urine", title: "Не получается сходить в туалет «по-маленькому»",
            why: "Задержка мочи — состояние, которое решается только в клинике.",
            check: function (ctx) { return ctx.hasAny(["no_urine"]); }
        }
    ];

    /* =================================================================
       4. УТИЛИТЫ: экранирование, числа, даты
       ================================================================= */

    /* escHtml — из index.html; локальная копия на случай тестов
       и старых сборок. Экранируем ИМЕННО те символы, пока у escHtml
       не будет fallback. Всё пользовательское идёт сюда. */
    function localEsc(s) {
        return String(s == null ? "" : s)
            .replace(/&/g, "&amp;").replace(/</g, "&lt;")
            .replace(/>/g, "&gt;").replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;").replace(/`/g, "&#96;");
    }

    function esc(s) {
        try {
            if (typeof window.escHtml === "function") return String(window.escHtml(s == null ? "" : s));
        } catch (e) { /* падаем в копию ниже */ }
        return localEsc(s);
    }

    function num(v, fallback) {
        var n;
        if (typeof v === "number") n = v;
        else if (typeof v === "string" && v.trim() !== "") n = Number(v);
        else n = NaN;
        if (!isFinite(n)) return fallback;
        return n;
    }

    function clamp(v, lo, hi) {
        var n = num(v, null);
        if (n === null) return null;
        if (n < lo) n = lo;
        if (n > hi) n = hi;
        return n;
    }

    function intClamp(v, lo, hi, fallback) {
        var n = num(v, null);
        if (n === null) return fallback;
        n = Math.round(n);
        if (n < lo) n = lo;
        if (n > hi) n = hi;
        return n;
    }

    function txt(v, max) {
        if (typeof v !== "string") return "";
        var s = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ");
        var lim = max || 2000;
        if (s.length > lim) s = s.slice(0, lim);
        return s;
    }

    function arrOf(v) { return Array.isArray(v) ? v : []; }
    function objOf(v) { return (v && typeof v === "object" && !Array.isArray(v)) ? v : null; }

    function now() { return Date.now(); }

    function todayStr() { return dateKey(new Date()); }

    function pad2(n) { var s = String(Math.abs(Math.floor(n))); return s.length < 2 ? "0" + s : s; }

    function dateKey(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }

    function parseDay(s) {
        if (typeof s !== "string" || !DATE_RE.test(s)) return null;
        var parts = s.split("-");
        var y = parseInt(parts[0], 10), m = parseInt(parts[1], 10), d = parseInt(parts[2], 10);
        if (!(y >= 1900 && y <= 2200 && m >= 1 && m <= 12 && d >= 1 && d <= 31)) return null;
        var dt = new Date(y, m - 1, d);
        if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
        return dt;
    }

    function dayNum(s) {
        var dt = parseDay(s);
        if (!dt) return null;
        return Math.floor(dt.getTime() / DAY_MS);
    }

    function addDays(s, n) {
        var dt = parseDay(s);
        if (!dt) return null;
        return dateKey(new Date(dt.getTime() + n * DAY_MS));
    }

    function daysBetween(a, b) {
        var x = dayNum(a), y = dayNum(b);
        if (x === null || y === null) return null;
        return y - x;
    }

    var MONTHS_RU = ["ЯНВ", "ФЕВ", "МАР", "АПР", "МАЙ", "ИЮН", "ИЮЛ", "АВГ", "СЕН", "ОКТ", "НОЯ", "ДЕК"];

    function fmtDay(s) {
        var dt = parseDay(s);
        if (!dt) return "—";
        var t = new Date();
        var diff = daysBetween(s, dateKey(t));
        if (diff === 0) return "СЕГОДНЯ";
        if (diff === -1) return "ВЧЕРА";
        return pad2(dt.getDate()) + " " + MONTHS_RU[dt.getMonth()] + " " + dt.getFullYear();
    }

    function pluralRu(n, one, few, many) {
        var a = Math.abs(n) % 100, b = a % 10;
        if (a > 10 && a < 20) return many;
        if (b === 1) return one;
        if (b >= 2 && b <= 4) return few;
        return many;
    }

    function symOf(id) { return SYM_BY_ID[id] || null; }
    function symName(id) { var s = symOf(id); return s ? s.name : ""; }
    function symSys(id) { var s = symOf(id); return s ? s.sys : "body"; }
    function isDangerSym(id) { var s = symOf(id); return !!(s && s.danger); }

    /* Поиск без учёта регистра и ё/е — как требует задание. */
    function normSearch(s) {
        return String(s == null ? "" : s).toLowerCase()
            .replace(/ё/g, "е").replace(/\s+/g, " ").trim();
    }

    /* =================================================================
       5. СОСТОЯНИЕ: нормализация
       ================================================================= */

    function readRoot() {
        try {
            var s = window.state;
            return (s && typeof s === "object" && !Array.isArray(s)) ? s : null;
        } catch (e) { return null; }
    }

    function makeId(prefix) {
        return (prefix || "r") + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
    }

    function normItem(raw) {
        var o = objOf(raw);
        if (!o) return null;
        var sid = typeof o.sid === "string" ? o.sid : "";
        if (!SID_RE.test(sid) || !SYM_BY_ID[sid]) return null;
        var level = intClamp(o.level, 1, 5, 3);
        var dur = typeof o.duration === "string" && DUR_MULT[o.duration] ? o.duration : "d1";
        var flag = typeof o.flag === "string" && startsWithFlag(o.flag) ? o.flag : "";
        return { sid: sid, level: level, duration: dur, flag: flag };
    }

    function startsWithFlag(f) {
        for (var i = 0; i < FLAGS.length; i++) if (FLAGS[i].id === f) return true;
        return false;
    }

    function normRecord(raw) {
        var o = objOf(raw);
        if (!o) return null;
        var date = typeof o.date === "string" && DATE_RE.test(o.date) && parseDay(o.date) ? o.date : null;
        if (!date) return null;
        var id = typeof o.id === "string" && ID_RE.test(o.id) ? o.id : makeId("s");
        var items = [], seen = {};
        var src = arrOf(o.items);
        for (var i = 0; i < src.length && items.length < MAX_ITEMS; i++) {
            var it = normItem(src[i]);
            if (!it) continue;
            if (seen[it.sid]) continue;
            seen[it.sid] = 1;
            items.push(it);
        }
        if (!items.length) return null;
        var temp = clamp(o.temp, 30, 45);
        var at = num(o.at, null);
        if (at === null || at < 0) at = Date.now();
        return {
            id: id,
            date: date,
            items: items,
            memo: txt(typeof o.memo === "string" ? o.memo : "", MAX_MEMO),
            temp: temp === null ? null : Math.round(temp * 10) / 10,
            at: Math.floor(at)
        };
    }

    function normCoachTask(raw) {
        var o = objOf(raw);
        if (!o) return null;
        var title = txt(typeof o.title === "string" ? o.title : "", MAX_COACH_TITLE).trim();
        if (!title) return null;
        var date = typeof o.date === "string" && DATE_RE.test(o.date) && parseDay(o.date) ? o.date : todayStr();
        var id = typeof o.id === "string" && ID_RE.test(o.id) ? o.id : makeId("c");
        var rule = typeof o.rule === "string" && /^[a-z0-9_]{1,40}$/.test(o.rule) ? o.rule : "";
        return { id: id, title: title, date: date, rule: rule, done: o.done === true, at: Math.floor(num(o.at, Date.now())) };
    }

    /* Чистит любую дрянь и возвращает валидное состояние. Никогда не бросает. */
    function normalizeState(v) {
        var raw = objOf(v);
        var out = { v: STATE_VERSION, symptoms: [], coachTasks: [], firstSeen: null };
        if (!raw) return out;
        var list = arrOf(raw.symptoms);
        var recs = [], seenIds = {};
        for (var i = 0; i < list.length; i++) {
            var r = normRecord(list[i]);
            if (!r) continue;
            if (seenIds[r.id]) r.id = makeId("s") + i;
            seenIds[r.id] = 1;
            recs.push(r);
        }
        recs.sort(function (a, b) {
            if (a.date !== b.date) return a.date < b.date ? 1 : -1;
            return (b.at || 0) - (a.at || 0);
        });
        out.symptoms = recs.slice(0, MAX_RECORDS);
        var tasks = arrOf(raw.coachTasks), tk = [], tkSeen = {};
        for (var j = 0; j < tasks.length && tk.length < MAX_COACH_TASKS; j++) {
            var t = normCoachTask(tasks[j]);
            if (!t || tkSeen[t.id]) continue;
            tkSeen[t.id] = 1;
            tk.push(t);
        }
        out.coachTasks = tk;
        var fs = raw.firstSeen;
        out.firstSeen = (typeof fs === "string" && DATE_RE.test(fs) && parseDay(fs)) ? fs : null;
        return out;
    }

    /* Достаёт (и при необходимости создаёт) state.modules.health2. */
    function getState() {
        var root = readRoot();
        if (!root) return normalizeState(null);
        var mods = objOf(root.modules);
        if (!mods) {
            mods = {};
            try { root.modules = mods; } catch (e) { return normalizeState(null); }
        }
        var st = normalizeState(mods.health2);
        try {
            if (objOf(mods.health2) !== st) mods.health2 = st;
        } catch (e) { /* если записать нельзя — работаем с копией */ }
        return st;
    }

    function saveState() {
        try {
            if (typeof window.saveState === "function") { window.saveState(); return; }
            if (typeof window.saveStateLocal === "function") { window.saveStateLocal(); return; }
        } catch (e) { /* сохранение не должно ломать экран */ }
    }

    /* Записывает нормализованное состояние обратно в window.state. */
    function commit(st) {
        var root = readRoot();
        if (!root) return false;
        try {
            if (!objOf(root.modules)) root.modules = {};
            root.modules.health2 = st;
        } catch (e) { return false; }
        saveState();
        return true;
    }

    /* =================================================================
       6. СВОДКА ПО ЖУРНАЛУ
       ================================================================= */

    function windowFrom(records, days) {
        var today = todayStr();
        var out = [];
        for (var i = 0; i < records.length; i++) {
            var d = daysBetween(records[i].date, today);
            if (d === null) continue;
            if (d >= 0 && d < days) out.push(records[i]);
        }
        return out;
    }

    /* Сводка: какие симптомы повторяются, как часто, средняя интенсивность. */
    function buildSummary(records) {
        var win = windowFrom(records, WINDOW_DAYS);
        var by = {}, order = [];
        for (var i = 0; i < win.length; i++) {
            var rec = win[i];
            for (var j = 0; j < rec.items.length; j++) {
                var it = rec.items[j];
                var e = by[it.sid];
                if (!e) {
                    e = by[it.sid] = { sid: it.sid, days: 0, maxLevel: 0, sumLevel: 0, lastDate: "", firstDate: "", dates: [] };
                    order.push(it.sid);
                }
                // один симптом раз в день считаем один раз
                var already = false;
                for (var k = 0; k < rec.items.length; k++) {
                    if (k < j && rec.items[k].sid === it.sid) { already = true; break; }
                }
                if (already) continue;
                e.days++;
                e.sumLevel += it.level;
                if (it.level > e.maxLevel) e.maxLevel = it.level;
                if (!e.firstDate || rec.date < e.firstDate) e.firstDate = rec.date;
                if (!e.lastDate || rec.date > e.lastDate) e.lastDate = rec.date;
                if (e.dates.length < 60) e.dates.push(rec.date);
            }
        }
        var list = [];
        for (var p = 0; p < order.length; p++) {
            var o = by[order[p]];
            o.avgLevel = o.days ? Math.round((o.sumLevel / o.days) * 10) / 10 : 0;
            list.push(o);
        }
        list.sort(function (a, b) { return b.days - a.days || b.avgLevel - a.avgLevel; });
        return {
            days: WINDOW_DAYS,
            records: win.length,
            totalRecords: records.length,
            symptoms: list,
            repeated: list.filter(function (x) { return x.days >= 3; })
        };
    }

    /* Дни подряд: сколько дней в журнале подряд (с последним днём),
       в которые был хотя бы один из симптомов набора. */
    function maxConsecutiveDays(records, matchFn) {
        var dates = {}, i;
        for (i = 0; i < records.length; i++) {
            var rec = records[i];
            if (dates[rec.date]) continue;
            for (var j = 0; j < rec.items.length; j++) {
                if (matchFn(rec.items[j].sid)) { dates[rec.date] = 1; break; }
            }
        }
        var keys = [];
        for (var k in dates) if (Object.prototype.hasOwnProperty.call(dates, k)) keys.push(k);
        keys.sort();
        var best = 0, run = 1;
        for (i = 0; i < keys.length; i++) {
            if (i > 0 && daysBetween(keys[i - 1], keys[i]) === 1) run++;
            else if (i > 0) run = 1;
            if (run > best) best = run;
        }
        return keys.length ? best : 0;
    }

    function lastNDates(n) {
        var out = [];
        var today = todayStr();
        for (var i = n - 1; i >= 0; i--) out.push(addDays(today, -i));
        return out;
    }

    /* Недельная частота записей — для графика: массив по неделям. */
    function weeklyCounts(records) {
        var out = [];
        var today = todayStr();
        for (var w = CHART_WEEKS - 1; w >= 0; w--) {
            var start = addDays(today, -(w * 7 + 6));
            var end = addDays(today, -(w * 7));
            var cnt = 0;
            for (var i = 0; i < records.length; i++) {
                var d = records[i].date;
                if (d >= start && d <= end) cnt++;
            }
            out.push({ start: start, end: end, count: cnt, label: w === 0 ? "ЭТА" : "-" + w });
        }
        return out;
    }

    /* =================================================================
       7. АНАЛИЗ
       ================================================================= */

    function hasBoth(ctx, pair) {
        return !!(ctx.has[pair[0]] && ctx.has[pair[1]]);
    }

    function buildContext(st) {
        var records = st.symptoms;
        var today = todayStr();
        var has = {}, maxLevel = {}, count = {}, maxDur = {}, firstDate = {}, lastDate = {}, flags = {};
        var i, j;
        for (i = 0; i < records.length; i++) {
            var rec = records[i];
            var age = daysBetween(rec.date, today);
            if (age === null || age < 0 || age >= RULE_WINDOW_DAYS) continue;
            for (j = 0; j < rec.items.length; j++) {
                var it = rec.items[j];
                has[it.sid] = true;
                count[it.sid] = (count[it.sid] || 0) + 1;
                if (!maxLevel[it.sid] || it.level > maxLevel[it.sid]) maxLevel[it.sid] = it.level;
                var mult = DUR_MULT[it.duration] || 1;
                if (!maxDur[it.sid] || mult > maxDur[it.sid]) maxDur[it.sid] = mult;
                if (!firstDate[it.sid] || rec.date < firstDate[it.sid]) firstDate[it.sid] = rec.date;
                if (!lastDate[it.sid] || rec.date > lastDate[it.sid]) lastDate[it.sid] = rec.date;
                if (it.flag) flags[it.sid] = it.flag;
            }
        }
        // Температура 39.5+: дни подряд и всего за окно
        var feverDays = {}, fever39 = 0, consec = 0, consecMax = 0, seq = 0, prevKey = null;
        var temps = {};
        for (i = 0; i < records.length; i++) {
            var r = records[i];
            if (typeof r.temp === "number" && r.temp >= 39.5) { feverDays[r.date] = r.temp; }
            for (j = 0; j < r.items.length; j++) {
                if (r.items[j].sid === "fever" && r.items[j].level >= 4 && !feverDays[r.date]) feverDays[r.date] = 39.5;
            }
        }
        var keys = Object.keys(feverDays).sort();
        for (i = 0; i < keys.length; i++) {
            if (prevKey !== null && daysBetween(prevKey, keys[i]) === 1) seq++;
            else seq = 1;
            if (seq > consecMax) consecMax = seq;
            prevKey = keys[i];
            fever39++;
        }
        // резкое ухудшение по психике: психологических симптомов 2+ недели
        // назад не было или было мало, а сейчас много и сильных
        var psyRecent = 0, psyPrev = 0, psyLevelRecent = 0;
        for (i = 0; i < records.length; i++) {
            var rr = records[i];
            var ps = 0, lv = 0;
            for (j = 0; j < rr.items.length; j++) {
                if (rr.items[j].sid && symSys(rr.items[j].sid) === "mind") { ps++; lv += rr.items[j].level; }
            }
            var age2 = daysBetween(rr.date, today);
            if (age2 === null || age2 < 0) continue;
            if (age2 < 7) { psyRecent += ps; psyLevelRecent += lv; }
            else if (age2 >= 14 && age2 < 21) psyPrev += ps;
        }
        var psySharp = (psyRecent >= 5 && psyRecent >= psyPrev + 3) || (psyLevelRecent >= 15 && psyPrev <= 1);

        return {
            today: today,
            records: records,
            scope: windowFrom(records, RULE_WINDOW_DAYS),
            has: has,
            count: count,
            maxLevel: maxLevel,
            maxDur: maxDur,
            firstDate: firstDate,
            lastDate: lastDate,
            flags: flags,
            consecutiveFever: consecMax,
            daysWithFever39: fever39,
            feverDates: keys,
            psySharpDecline: psySharp,
            totalRecords: records.length,
            daysWithRecords: (function () { var seen = {}, n = 0; for (i = 0; i < records.length; i++) if (!seen[records[i].date]) { seen[records[i].date] = 1; n++; } return n; })(),
            hasAny: function (list) {
                for (var k = 0; k < list.length; k++) if (has[list[k]]) return true;
                return false;
            },
            hasBoth: function (pair) { return hasBoth({ has: has }, pair); }
        };
    }

    /* Скоринг одного правила. Возвращает {score, hitCore, hitExtra, why}. */
    function scoreRule(rule, ctx) {
        var core = [], extra = [], reasons = [];
        var base = 0;
        var i;
        for (i = 0; i < rule.core.length; i++) {
            var cid = rule.core[i];
            if (!ctx.has[cid]) continue;
            var lvl = ctx.maxLevel[cid] || 3;
            var w = 22 * (lvl >= 4 ? 1.15 : 1);
            base += w;
            core.push({ sid: cid, level: lvl, days: ctx.count[cid] || 1 });
            reasons.push(symName(cid));
        }
        for (i = 0; i < rule.extra.length; i++) {
            var eid = rule.extra[i];
            if (!ctx.has[eid]) continue;
            base += 9;
            extra.push({ sid: eid, level: ctx.maxLevel[eid] || 3, days: ctx.count[eid] || 1 });
            reasons.push(symName(eid));
        }
        if (!core.length) return { score: 0, core: core, extra: extra, reasons: reasons };
        // давность: сколько симптомов из набора повторялись 2+ раза
        var repeated = 0;
        for (i = 0; i < core.length; i++) if (core[i].days >= 2) repeated++;
        for (i = 0; i < extra.length; i++) if (extra[i].days >= 2) repeated++;
        if (repeated >= 2) base += 10;
        // набор: насколько полно совпал экстра-набор (до 18 баллов)
        if (rule.extra.length) {
            base += Math.round(18 * (extra.length / rule.extra.length));
        }
        // сколько дней подряд
        var matchFn = function (sid) {
            for (var k = 0; k < rule.core.length; k++) if (rule.core[k] === sid) return true;
            for (var m = 0; m < rule.extra.length; m++) if (rule.extra[m] === sid) return true;
            return false;
        };
        var streak = maxConsecutiveDays(ctx.scope, matchFn);
        var spanDays = 0;
        var firsts = [];
        for (i = 0; i < core.length; i++) if (ctx.firstDate[core[i].sid]) firsts.push(ctx.firstDate[core[i].sid]);
        for (i = 0; i < extra.length; i++) if (ctx.firstDate[extra[i].sid]) firsts.push(ctx.firstDate[extra[i].sid]);
        firsts.sort();
        if (firsts.length) spanDays = daysBetween(firsts[0], ctx.today) || 0;
        if (spanDays >= 14) base += 12;
        else if (spanDays >= 7) base += 6;
        if (streak >= 3) base += Math.min(12, streak * 2);
        // длительность на симптоме (пользователь сам отметил)
        var durMult = 1;
        for (i = 0; i < core.length; i++) {
            var m = ctx.maxDur[core[i].sid] || 1;
            if (m > durMult) durMult = m;
        }
        var coverage = (core.length + extra.length * 0.5);
        var score = base * durMult;
        // нормировка: голая тройка core без поддержки не может дать 90
        score = score * (0.55 + 0.45 * Math.min(1, coverage / 4));
        if (core.length === 1 && extra.length <= 1) score *= 0.6;
        score = Math.round(clamp(score, 0, 100));
        if (spanDays > 0) reasons.push("наблюдается " + spanDays + " " + pluralRu(spanDays, "день", "дня", "дней"));
        return {
            score: score,
            core: core,
            extra: extra,
            reasons: reasons,
            streak: streak,
            spanDays: spanDays,
            coverage: core.length + " из " + rule.core.length + " ключевых"
        };
    }

    /* Уровень действия. Пороги общие для тела и психики — пользователю должно
       быть понятно, почему «45» однажды значит «к врачу», а не «по-разному».
       55+ — записаться к врачу (с указанием, к какому), 34–54 — домашние меры.
       Исключение — self_harm_rule: он всегда срочный. */
    function actionFor(rule, score, ctx) {
        if (rule.forceEmergency) return ACTION.EMERGENCY;
        if (score >= 55) return ACTION.DOCTOR;
        return ACTION.HOME;
    }

    function doctorText(rule) {
        var rec = DOCTOR_REC[rule.doctor] || { who: rule.doctor, hint: "" };
        return rec;
    }

    /* Главная функция анализа. Никогда не бросает. Возвращает объект:
       { enough, records, message, physical:[], psychological:[], redFlags:[] } */
    function analyze(input) {
        var st;
        try {
            if (input && typeof input === "object" && Array.isArray(input.symptoms)) st = normalizeState(input);
            else st = normalizeState(getState());
        } catch (e) {
            st = normalizeState(null);
        }
        var ctx;
        try { ctx = buildContext(st); } catch (e) { ctx = null; }
        var res = {
            enough: false,
            records: 0,
            days: 0,
            message: "",
            physical: [],
            psychological: [],
            redFlags: [],
            flags: [],
            disclaimer: "",
            needMore: 0
        };
        if (!ctx) {
            res.message = "Данные журнала пришли в неожиданном виде. Запишите что-нибудь ещё раз.";
            res.disclaimer = "Это не диагноз. Решение принимает врач.";
            return res;
        }
        res.records = ctx.totalRecords;
        res.days = ctx.daysWithRecords;
        res.scopeRecords = ctx.scope.length;

        // Красные флаги считаем всегда — даже при малом числе записей.
        res.redFlags = redFlagList(ctx, st);
        res.flags = res.redFlags;

        if (ctx.totalRecords < MIN_RECORDS) {
            res.enough = false;
            res.needMore = MIN_RECORDS - ctx.totalRecords;
            res.message = "Данных мало: " + ctx.totalRecords + " " +
                pluralRu(ctx.totalRecords, "запись", "записи", "записей") +
                ". Для анализа нужно хотя бы " + MIN_RECORDS + ". Ведите журнал — кнопка «У МЕНЯ ПРОБЛЕМА» " +
                "1–2 раза в день, даже если ничего не болит (тогда просто отметьте «нет»).";
            res.disclaimer = "Это не диагноз. Решение принимает врач.";
            return res;
        }

        res.enough = true;
        var scored = [];
        for (var i = 0; i < RULES.length; i++) {
            var rule = RULES[i];
            var s;
            try { s = scoreRule(rule, ctx); } catch (e) { s = null; }
            if (!s || s.score < rule.minScore) continue;
            var daysForRule = s.spanDays;
            if (!rule.forceEmergency && daysForRule < rule.minDays) continue;
            if (s.core.length < 1) continue;
            var act = actionFor(rule, s.score, ctx);
            scored.push({
                id: rule.id,
                sys: rule.sys,
                title: rule.title,
                confidence: s.score,
                word: confidenceWord(s.score),
                doctor: rule.doctor,
                doctorHint: doctorText(rule).hint,
                action: act,
                steps: rule.steps.slice(0, 5),
                note: rule.note || "",
                why: s.reasons,
                core: s.core,
                extra: s.extra,
                streak: s.streak,
                spanDays: s.spanDays
            });
        }
        scored.sort(function (a, b) { return b.confidence - a.confidence; });
        var body = scored.filter(function (x) { return x.sys === "body"; }).slice(0, 6);
        var mind = scored.filter(function (x) { return x.sys === "mind"; }).slice(0, 6);
        res.physical = body;
        res.psychological = mind;

        // если совсем ничего не набралось
        var anyBody = ctx.hasAny(Object.keys(SYM_BY_ID).filter(function (k) { return SYM_BY_ID[k].sys === "body"; }));
        var anyMind = ctx.hasAny(Object.keys(SYM_BY_ID).filter(function (k) { return SYM_BY_ID[k].sys === "mind"; }));
        if (!body.length && !mind.length) {
            res.message = "Повторяющихся наборов за " + RULE_WINDOW_DAYS + " дней не нашлось. " +
                "Это хорошо: либо симптомов немного, либо они не складываются в картину. " +
                "Продолжайте журнал — анализ становится точнее с каждой записью.";
        }
        if (!body.length && anyBody) res.bodyEmptyHint = "По телу нет устойчивых наборов — пока это похоже на единичные эпизоды.";
        if (!mind.length && anyMind) res.mindEmptyHint = "По психике нет устойчивых наборов — но если «тяжело» уже давно, расскажи это близкому или специалисту.";
        res.disclaimer = "Это не диагноз. Решение принимает врач.";
        return res;
    }

    /* Список сработавших красных флагов. */
    function redFlagList(ctx, st) {
        var out = [];
        for (var i = 0; i < RED_FLAGS.length; i++) {
            var f = RED_FLAGS[i];
            var hit = false;
            try { hit = !!f.check(ctx); } catch (e) { hit = false; }
            if (!hit) continue;
            out.push({
                id: f.id,
                title: f.title,
                why: f.why
            });
        }
        // Самопомощь: если отметили «мысли о вреде себе» — наверх, всегда
        return out;
    }

    /* =================================================================
       8. CSS
       ================================================================= */

    var CSS = [
        '#health2-panel { margin-bottom: 12px; }',
        '#health2-panel .h2 { font-family: "JetBrains Mono", "Rajdhani", monospace; color: var(--text); }',
        '.h2-card { position: relative; background: var(--bg-panel); border: 1px solid var(--line); padding: 12px; margin-bottom: 10px; overflow: hidden; }',
        '.h2-card::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 2px; background: linear-gradient(180deg, var(--amber), transparent 72%); }',
        '.h2-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 8px; }',
        '.h2-title { font-size: 10px; font-weight: 700; letter-spacing: 0.14em; color: var(--amber); }',
        '.h2-sub { font-size: 8px; color: var(--ash); letter-spacing: 0.04em; }',
        '.h2-privacy { border: 1px dashed var(--line-bright); padding: 8px 10px; font-size: 8px; line-height: 1.55; color: var(--ash); margin-bottom: 10px; }',
        '.h2-privacy b { color: var(--amber-dim); }',
        '.h2-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 40px; padding: 8px 12px; cursor: pointer; text-align: center; font-family: "JetBrains Mono", monospace; font-size: 10px; font-weight: 600; letter-spacing: 0.08em; color: var(--amber); background: transparent; border: 1px solid var(--line-bright); text-transform: uppercase; transition: background 0.15s, border-color 0.15s, color 0.15s; min-width: 40px; }',
        '.h2-btn:hover { border-color: var(--amber); background: rgba(226,190,125,0.1); }',
        '.h2-btn:active { transform: scale(0.98); }',
        '.h2-btn-main { width: 100%; padding: 12px; font-size: 11px; font-weight: 700; letter-spacing: 0.12em; color: var(--bg); background: var(--amber); border-color: var(--amber); }',
        '.h2-btn-main:hover { background: var(--amber-bright); border-color: var(--amber-bright); }',
        '.h2-btn-danger { width: 100%; padding: 16px 12px; font-size: 13px; font-weight: 700; letter-spacing: 0.14em; color: #fff; background: var(--danger); border-color: var(--danger); }',
        '.h2-btn-danger:hover { background: #e07a52; border-color: #e07a52; }',
        '.h2-btn-ghost { color: var(--ash); border-color: var(--line); }',
        '.h2-btn-dangerline { color: var(--danger); border-color: var(--danger); }',
        '.h2-btn[disabled] { opacity: 0.4; pointer-events: none; }',
        '.h2-row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }',
        '.h2-row > .g { flex: 1; min-width: 0; }',
        '.h2-grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }',
        '@media (max-width: 360px) { .h2-grid2 { grid-template-columns: 1fr; } }',
        '.h2-fld { display: block; font-size: 8px; color: var(--ash); letter-spacing: 0.08em; }',
        '.h2-fld > span { display: block; margin-bottom: 3px; }',
        '.h2-input { width: 100%; min-height: 40px; background: var(--bg); color: var(--text); border: 1px solid var(--line); padding: 8px 10px; font-family: inherit; font-size: 12px; outline: none; }',
        '.h2-input:focus { border-color: var(--amber); }',
        'textarea.h2-input { min-height: 64px; resize: vertical; line-height: 1.5; }',
        'select.h2-input { -webkit-appearance: none; appearance: none; }',
        '.h2-groups { display: flex; flex-wrap: wrap; gap: 5px; margin: 8px 0; }',
        '.h2-grp { min-height: 32px; padding: 5px 9px; cursor: pointer; font-size: 8px; font-weight: 600; letter-spacing: 0.06em; color: var(--ash); background: transparent; border: 1px solid var(--line); }',
        '.h2-grp.on { color: var(--bg); background: var(--amber); border-color: var(--amber); }',
        '.h2-grp .n { color: var(--amber-dim); margin-left: 3px; }',
        '.h2-grp.on .n { color: var(--bg); }',
        '.chips { display: flex; flex-wrap: wrap; gap: 5px; }',
        '.h2-chip { display: inline-flex; align-items: center; gap: 5px; min-height: 32px; padding: 5px 9px; cursor: pointer; font-size: 9px; color: var(--text); background: transparent; border: 1px solid var(--line); line-height: 1.2; }',
        '.h2-chip .bx { width: 12px; height: 12px; border: 1px solid var(--line-bright); flex: none; display: inline-block; text-align: center; line-height: 11px; font-size: 9px; color: var(--bg); }',
        '.h2-chip.on { color: var(--amber-bright); border-color: var(--amber); background: rgba(226,190,125,0.1); }',
        '.h2-chip.on .bx { background: var(--amber); border-color: var(--amber); }',
        '.h2-chip.danger { color: var(--danger); border-color: rgba(217,107,67,0.55); }',
        '.h2-chip.danger.on { background: rgba(217,107,67,0.16); border-color: var(--danger); }',
        '.h2-sympick { max-height: 320px; overflow-y: auto; border: 1px solid var(--line); padding: 6px; margin-top: 6px; }',
        '.h2-pickrow { display: flex; align-items: center; gap: 8px; padding: 4px 2px; border-bottom: 1px dotted var(--line); }',
        '.h2-pickrow:last-child { border-bottom: 0; }',
        '.h2-pickrow .nm { flex: 1; min-width: 0; font-size: 10px; line-height: 1.35; }',
        '.h2-pickrow.danger .nm { color: var(--danger); }',
        '.h2-pickrow select { min-height: 36px; width: 46px; font-size: 10px; }',
        '.h2-pickrow .dur { min-height: 36px; font-size: 9px; max-width: 112px; }',
        '.h2-pickrow .rm { min-width: 36px; min-height: 36px; padding: 0 6px; font-size: 12px; color: var(--ash); background: none; border: 1px solid var(--line); cursor: pointer; }',
        '.h2-selected { margin-top: 8px; }',
        '.h2-empty { font-size: 9px; color: var(--ash); line-height: 1.6; padding: 10px 2px; text-align: center; }',
        '.h2-micro { font-size: 8px; color: var(--ash); letter-spacing: 0.06em; }',
        '.micro-row .h2-cnt { color: var(--amber); }',
        /* записи */
        '.h2-entry { border: 1px solid var(--line); margin-bottom: 8px; }',
        '.h2-entry-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 7px 9px; border-bottom: 1px solid var(--line); background: rgba(226,190,125,0.03); }',
        '.h2-entry-date { font-size: 9px; letter-spacing: 0.1em; color: var(--amber); font-weight: 700; }',
        '.h2-entry-temp { font-size: 10px; color: var(--danger); font-weight: 700; }',
        '.h2-entry-items { display: flex; flex-wrap: wrap; gap: 4px; padding: 7px 9px; }',
        '.h2-tag { display: inline-flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 4px 7px; font-size: 9px; border: 1px solid var(--line); background: rgba(255,255,255,0.02); }',
        '.h2-tag .lv { display: inline-flex; gap: 2px; }',
        '.h2-tag .lv i { width: 4px; height: 8px; background: var(--line-bright); display: inline-block; }',
        '.h2-tag .lv i.on { background: var(--amber); }',
        '.h2-tag.danger { color: var(--danger); border-color: rgba(217,107,67,0.5); }',
        '.h2-tag.danger .lv i.on { background: var(--danger); }',
        '.h2-memo { font-size: 9px; color: var(--ash); padding: 0 9px 8px; line-height: 1.55; white-space: pre-wrap; word-break: break-word; }',
        '.h2-del { position: absolute; top: 4px; right: 4px; }',
        '.h2-entry-wrap { position: relative; }',
        '.h2-del button { min-width: 36px; min-height: 36px; padding: 0 7px; font-size: 11px; color: var(--ash); background: transparent; border: 1px solid var(--line); cursor: pointer; }',
        '.h2-del button:hover { color: var(--danger); border-color: var(--danger); }',
        /* красный флаг */
        '.h2-flag { border: 1px solid var(--danger); background: rgba(217,107,67,0.09); padding: 12px; margin-bottom: 10px; }',
        '.h2-flag .t { font-size: 13px; font-weight: 700; color: var(--danger); letter-spacing: 0.1em; line-height: 1.4; }',
        '.h2-flag .w { font-size: 9px; color: var(--text); line-height: 1.6; margin-top: 6px; opacity: 0.9; }',
        '.h2-flag .sos { font-family: "Rajdhani", sans-serif; font-size: 22px; font-weight: 700; color: var(--danger); letter-spacing: 0.08em; margin-top: 8px; }',
        '.h2-flag .tel { font-size: 11px; color: var(--text); margin-top: 2px; line-height: 1.6; }',
        '.h2-flag .tel b { color: var(--amber-bright); }',
        '.h2-flag-soft { border-color: var(--amber-dim); background: rgba(226,190,125,0.05); }',
        '.h2-flag-soft .t { color: var(--amber); }',
        '.h2-flag-soft .sos { color: var(--amber); }',
        '.h2-flag-soft .tel b { color: var(--amber-bright); }',
        /* вывод анализа */
        '.h2-sec { margin-bottom: 12px; }',
        '.h2-sec-h { display: flex; align-items: baseline; gap: 8px; margin: 12px 0 6px; padding-bottom: 4px; border-bottom: 1px solid var(--line); }',
        '.h2-sec-h .n { font-size: 10px; font-weight: 700; letter-spacing: 0.14em; color: var(--amber); }',
        '.h2-sec-h .c { font-size: 8px; color: var(--ash); }',
        '.h2-sec-mind .h2-sec-h .n { color: var(--amber-bright); }',
        '.h2-find { border: 1px solid var(--line); margin-bottom: 8px; padding: 10px; background: transparent; }',
        '.h2-find-h { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }',
        '.h2-find-t { font-size: 11px; font-weight: 700; color: var(--text); line-height: 1.4; }',
        '.h2-conf { flex: none; font-family: "Rajdhani", sans-serif; font-size: 19px; font-weight: 700; color: var(--amber); line-height: 1; }',
        '.h2-conf small { display: block; font-size: 7px; font-family: "JetBrains Mono", monospace; color: var(--ash); letter-spacing: 0.08em; text-align: right; margin-top: 2px; }',
        '.h2-bars { display: flex; gap: 2px; margin-top: 6px; }',
        '.h2-bars i { flex: 1; height: 3px; background: var(--line-bright); }',
        '.h2-bars i.on { background: var(--amber); }',
        '.h2-why { font-size: 9px; color: var(--ash); line-height: 1.6; margin-top: 7px; }',
        '.h2-why b { color: var(--text); font-weight: 600; }',
        '.h2-act { display: inline-block; margin-top: 7px; padding: 4px 8px; font-size: 8px; font-weight: 700; letter-spacing: 0.1em; border: 1px solid currentColor; }',
        '.h2-act-home { color: var(--ash); }',
        '.h2-act-doctor { color: var(--amber); }',
        '.h2-act-emergency { color: var(--danger); }',
        '.h2-doctor { font-size: 9px; color: var(--text); margin-top: 6px; line-height: 1.55; }',
        '.h2-doctor b { color: var(--amber-bright); }',
        '.h2-do { margin-top: 8px; padding-top: 7px; border-top: 1px dotted var(--line); }',
        '.h2-do-h { font-size: 8px; font-weight: 700; letter-spacing: 0.12em; color: var(--amber-dim); margin-bottom: 4px; }',
        '.h2-do ol { margin: 0; padding-left: 16px; font-size: 9px; color: var(--ash); line-height: 1.6; }',
        '.h2-do li { margin-bottom: 3px; }',
        '.h2-note { font-size: 8px; color: var(--ash); font-style: italic; line-height: 1.55; margin-top: 6px; }',
        '.h2-find-btns { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px; }',
        '.h2-find-btns .h2-btn { flex: 1; min-width: 120px; }',
        '.h2-disc { border: 1px solid var(--amber-dim); padding: 9px 10px; font-size: 9px; line-height: 1.55; color: var(--amber); letter-spacing: 0.02em; margin-top: 10px; }',
        /* сводка и графики */
        '.h2-stat-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin-bottom: 8px; }',
        '.h2-stat { border: 1px solid var(--line); padding: 6px; text-align: center; }',
        '.h2-stat .v { font-family: "Rajdhani", sans-serif; font-size: 18px; font-weight: 700; color: var(--text); line-height: 1; }',
        '.h2-stat .k { font-size: 7px; color: var(--ash); letter-spacing: 0.06em; margin-top: 3px; line-height: 1.3; }',
        '.h2-chart { width: 100%; height: auto; display: block; margin: 4px 0 8px; }',
        '.h2-chart-lbl { font-size: 7px; fill: var(--ash); font-family: "JetBrains Mono", monospace; }',
        '.h2-chart-bar { fill: rgba(226,190,125,0.45); }',
        '.h2-chart-bar.hi { fill: var(--amber); }',
        '.h2-chart-val { font-size: 8px; fill: var(--amber-bright); font-family: "JetBrains Mono", monospace; }',
        '.h2-repeat-row { display: flex; align-items: center; gap: 6px; padding: 5px 0; border-bottom: 1px dotted var(--line); font-size: 9px; }',
        '.h2-repeat-row .n { flex: 1; min-width: 0; line-height: 1.35; }',
        '.h2-repeat-row .d { color: var(--amber); font-weight: 700; flex: none; }',
        '.h2-repeat-row .avg { color: var(--ash); flex: none; font-size: 8px; }',
        '.h2-trend { font-size: 8px; color: var(--ash); line-height: 1.5; margin-top: 6px; }',
        '.h2-hide { display: none !important; }',
        '@media (max-width: 340px) { .h2-btn-danger { font-size: 11px; padding: 14px 6px; } .h2-conf { font-size: 16px; } }'
    ].join("\n");

    function injectCss() {
        try {
            var d = doc();
            if (!d) return;
            if (d.getElementById("health2-css")) return;
            if (!d.head) return;
            var el = d.createElement("style");
            el.id = "health2-css";
            try { el.textContent = CSS; } catch (e) { el.innerHTML = CSS; }
            d.head.appendChild(el);
        } catch (e) { /* стили не критичны */ }
    }

    /* =================================================================
       9. ИНТЕРФЕЙС: состояние экрана
       ================================================================= */

    var TAB = { OVERVIEW: "overview", PICK: "pick", ANALYSIS: "analysis" };

    var UI = {
        tab: TAB.OVERVIEW,       // 'overview' | 'pick' | 'analysis'
        search: "",              // строка поиска на экране выбора
        group: "",               // быстрая группа
        selected: {},            // { sid: { level, duration, flag } } — черновик записи
        draft: { date: "", memo: "", temp: "" },
        lastAnalysis: null,      // результаты analyze() для показа
        dedupe: null,            // { date, missing: [] } — предложение
        infoOpen: {},            // раскрытые блоки
        coachFlash: "",
        lastRender: 0
    };

    var DOM = { panel: null, lastHtml: "", listeners: false };

    function resetDraft() {
        UI.selected = {};
        UI.draft = { date: todayStr(), memo: "", temp: "" };
    }

    function selectedCount() {
        var n = 0;
        for (var k in UI.selected) if (Object.prototype.hasOwnProperty.call(UI.selected, k)) n++;
        return n;
    }

    function selectedList() {
        var out = [];
        for (var k in UI.selected) {
            if (!Object.prototype.hasOwnProperty.call(UI.selected, k)) continue;
            if (!SYM_BY_ID[k]) continue;
            out.push(k);
        }
        out.sort(function (a, b) {
            var sa = SYM_BY_ID[a], sb = SYM_BY_ID[b];
            if (sa.sys !== sb.sys) return sa.sys === "body" ? -1 : 1;
            return 0;
        });
        return out;
    }

    /* =================================================================
       10. ВСПОМОГАТЕЛЬНЫЕ ЭЛЕМЕНТЫ РАЗМЕТКИ
       ================================================================= */

    function levelBars(level) {
        var h = '<span class="lv">';
        for (var i = 1; i <= 5; i++) h += '<i class="' + (i <= level ? "on" : "") + '"></i>';
        return h + "</span>";
    }

    function confBars(score) {
        var on = Math.round(clamp(score, 0, 100) / 10);
        if (on < 1 && score > 0) on = 1;
        var h = '<span class="h2-bars">';
        for (var i = 1; i <= 10; i++) h += '<i class="' + (i <= on ? "on" : "") + '"></i>';
        return h + "</span>";
    }

    function chipHtml(sid, selected) {
        var s = symSys(sid);
        var cls = "h2-chip" + (selected ? " on" : "") + (isDangerSym(sid) ? " danger" : "");
        var sidSafe = /^[a-z0-9_]{1,40}$/.test(sid) ? sid : "";
        if (!sidSafe) return "";
        return '<button type="button" class="' + cls + '" data-act="toggle-sym" data-sid="' + sidSafe + '" ' +
            'aria-pressed="' + (selected ? "true" : "false") + '">' +
            (s === "mind" ? '<span style="opacity:.7;">PSY</span> ' : '') +
            '<span class="bx">' + (selected ? "✓" : "") + "</span>" + esc(symName(sid)) + "</button>";
    }

    /* =================================================================
       11. ЭКРАНЫ
       ================================================================= */

    function privacyHtml() {
        return '<div class="h2-privacy">' +
            '<b>Хранится только у вас и никому не передаётся.</b> Журнал лежит в вашем сохранении ' +
            'приложения (устройство и ваш аккаунт). Это <b>не</b> медицинская карта и не диагноз — ' +
            'только ваши наблюдения, на которые смотрит врач.' +
            '</div>';
    }

    function overviewHtml(st) {
        var today = todayStr();
        var todayRecs = [], i;
        for (i = 0; i < st.symptoms.length; i++) if (st.symptoms[i].date === today) todayRecs.push(st.symptoms[i]);
        var summary = buildSummary(st.symptoms);
        var coachOpen = st.coachTasks.filter(function (t) { return !t.done; }).length;
        var h = [];

        h.push('<div class="h2-card">');
        h.push('<div class="h2-head"><span class="h2-title">ЖУРНАЛ СИМПТОМОВ</span>' +
            '<span class="h2-sub">' + esc(st.symptoms.length) + " " +
            pluralRu(st.symptoms.length, "запись", "записи", "записей") + '</span></div>');
        h.push('<div class="h2-micro" style="margin-bottom:8px;">Отметь, что не так с телом и психикой. ' +
            'Повторяющиеся симптомы складываются в выводы большего веса.</div>');
        h.push('<button type="button" class="h2-btn h2-btn-danger" data-act="open-pick">У МЕНЯ ПРОБЛЕМА</button>');
        h.push('<div class="h2-row" style="margin-top:8px;">');
        h.push('<button type="button" class="h2-btn h2-btn-ghost g" data-act="open-pick-today">ДОПИСАТЬ ЗА СЕГОДНЯ</button>');
        h.push('<button type="button" class="h2-btn g" data-act="open-analysis">АНАЛИЗ ОРГАНИЗМА</button>');
        h.push('</div>');
        if (coachOpen) {
            h.push('<div class="h2-micro" style="margin-top:8px; color:var(--amber);">В ПЛАНЕ У КОУЧА: ' +
                coachOpen + " " + pluralRu(coachOpen, "задача", "задачи", "задач") + '</div>');
        }
        h.push('</div>');

        h.push(privacyHtml());

        // красные флаги видны сразу при открытии вкладки, а не только в анализе
        var early = analyze(st);
        if (early.redFlags && early.redFlags.length) {
            h.push(redFlagsHtml(early.redFlags));
        }
        if (hasSelfHarmFlag(early.redFlags)) h.push(selfHarmHtml());

        // сводка за 30 дней
        h.push(summaryHtml(summary, st.symptoms, todayRecs.length));

        // история
        h.push(historyHtml(st.symptoms));

        // дисклеймер есть и на журнале, а не только на экране анализа
        h.push(disclaimerHtml());
        return h.join("");
    }

    function summaryHtml(summary, records, todayCount) {
        var h = [];
        h.push('<div class="h2-card">');
        h.push('<div class="h2-head"><span class="h2-title">СВОДКА ЗА ' + WINDOW_DAYS + " ДНЕЙ</span>" +
            '<span class="h2-sub">СЕГОДНЯ: ' + todayCount + '</span></div>');
        var total = 0, avg = 0, n = 0, i;
        for (i = 0; i < summary.symptoms.length; i++) {
            total += summary.symptoms[i].sumLevel;
            n += summary.symptoms[i].days;
        }
        avg = n ? Math.round((total / n) * 10) / 10 : 0;
        h.push('<div class="h2-stat-grid">');
        h.push('<div class="h2-stat"><div class="v">' + summary.records + '</div><div class="k">ЗАПИСЕЙ</div></div>');
        h.push('<div class="h2-stat"><div class="v">' + summary.symptoms.length + '</div><div class="k">РАЗНЫХ СИМПТОМОВ</div></div>');
        h.push('<div class="h2-stat"><div class="v">' + (avg || "—") + '</div><div class="k">СРЕДНЯЯ СИЛА</div></div>');
        h.push('</div>');
        if (!summary.records) {
            h.push('<div class="h2-empty">Пока нет записей за ' + WINDOW_DAYS + ' дней. ' +
                'Нажми «У МЕНЯ ПРОБЛЕМА» — даже одна запись уже что-то значит.</div>');
        } else {
            h.push(weekChartHtml(weeklyCounts(records)));
            h.push(intensityChartHtml(summary.symptoms));
            if (summary.repeated.length) {
                h.push('<div class="h2-micro" style="margin:8px 0 4px; color:var(--amber-dim);">ПОВТОРЯЮТСЯ (3+ ДНЯ)</div>');
                for (i = 0; i < summary.repeated.length && i < 10; i++) {
                    var s = summary.repeated[i];
                    h.push('<div class="h2-repeat-row">' +
                        '<span class="n">' + esc(symName(s.sid)) + '</span>' +
                        '<span class="d">' + s.days + " " + pluralRu(s.days, "день", "дня", "дней") + '</span>' +
                        '<span class="avg">сила ' + esc(s.avgLevel) + '</span></div>');
                }
            }
            var trend = trendText(records);
            if (trend) h.push('<div class="h2-trend">' + esc(trend) + '</div>');
        }
        h.push('</div>');
        return h.join("");
    }

    /* SVG без внешних ресурсов: столбики частоты по неделям. */
    function weekChartHtml(weeks) {
        var W = 300, H = 76, pad = 4, gap = 6;
        var max = 1, i;
        for (i = 0; i < weeks.length; i++) if (weeks[i].count > max) max = weeks[i].count;
        var bw = (W - pad * 2 - gap * (weeks.length - 1)) / weeks.length;
        var svg = '<svg class="h2-chart" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="Частота записей по неделям">';
        for (i = 0; i < weeks.length; i++) {
            var bh = Math.round((H - 18) * (weeks[i].count / max));
            if (weeks[i].count > 0 && bh < 2) bh = 2;
            var x = pad + i * (bw + gap);
            var y = H - 14 - bh;
            svg += '<rect class="h2-chart-bar' + (i === weeks.length - 1 ? " hi" : "") + '" x="' + Math.round(x) +
                '" y="' + y + '" width="' + Math.round(bw) + '" height="' + bh + '"></rect>';
            if (weeks[i].count) {
                svg += '<text class="h2-chart-val" x="' + Math.round(x + bw / 2) + '" y="' + (y - 2) +
                    '" text-anchor="middle">' + weeks[i].count + '</text>';
            }
            svg += '<text class="h2-chart-lbl" x="' + Math.round(x + bw / 2) + '" y="' + (H - 4) +
                '" text-anchor="middle">' + esc(weeks[i].label) + '</text>';
        }
        svg += "</svg>";
        return '<div class="h2-micro" style="color:var(--amber-dim);">ЧАСТОТА: ЗАПИСЕЙ В НЕДЕЛЮ (6 НЕДЕЛЬ)</div>' + svg;
    }

    /* Горизонтальные полосы: средняя интенсивность симптомов. */
    function intensityChartHtml(symList) {
        if (!symList.length) return "";
        var W = 300, rowH = 16, top = 4;
        var list = symList.slice(0, CHART_INT);
        var H = top * 2 + list.length * rowH;
        var labelW = 118, barW = W - labelW - 24;
        var svg = '<svg class="h2-chart" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="Средняя интенсивность симптомов">';
        for (var i = 0; i < list.length; i++) {
            var s = list[i];
            var y = top + i * rowH;
            var name = symName(s.sid);
            if (name.length > 18) name = name.slice(0, 17) + "…";
            var w = Math.max(2, Math.round(barW * (s.avgLevel / 5)));
            svg += '<text class="h2-chart-lbl" x="0" y="' + (y + 11) + '">' + esc(name) + '</text>';
            svg += '<rect class="h2-chart-bar' + (s.avgLevel >= 4 ? " hi" : "") + '" x="' + labelW + '" y="' + (y + 3) +
                '" width="' + w + '" height="8"></rect>';
            svg += '<text class="h2-chart-val" x="' + (W - 2) + '" y="' + (y + 11) + '" text-anchor="end">' + esc(s.avgLevel) + '</text>';
        }
        svg += "</svg>";
        return '<div class="h2-micro" style="color:var(--amber-dim);margin-top:6px;">СРЕДНЯЯ СИЛА (1–5) ЗА ' + WINDOW_DAYS + ' ДНЕЙ</div>' + svg;
    }

    function trendText(records) {
        var a = windowFrom(records, 7), b = windowFrom(records, 14).filter(function (r) {
            return (daysBetween(r.date, todayStr()) || 0) >= 7;
        });
        if (a.length === 0 && b.length === 0) return "";
        if (b.length === 0) return "";
        var d = a.length - b.length;
        if (d > 1) return "За последнюю неделю записей больше, чем за предыдущую: " + a.length + " против " + b.length + ".";
        if (d < -1) return "За последнюю неделю записей меньше, чем за предыдущую: " + a.length + " против " + b.length + ". Это хороший знак.";
        return "Последние две недели по нагрузке примерно одинаковые: " + a.length + " и " + b.length + " записей.";
    }

    function historyHtml(records) {
        var h = [];
        h.push('<div class="h2-card">');
        h.push('<div class="h2-head"><span class="h2-title">ИСТОРИЯ</span><span class="h2-sub">' +
            (records.length ? "ВСЕГО " + records.length : "ПУСТО") + '</span></div>');
        if (!records.length) {
            h.push('<div class="h2-empty">Здесь появятся твои записи. Начинать проще с одного симптома.</div>');
        } else {
            var shown = 0;
            for (var i = 0; i < records.length && shown < MAX_SESSIONS_SHOWN; i++) {
                var r = records[i];
                shown++;
                h.push(entryHtml(r));
            }
            if (records.length > MAX_SESSIONS_SHOWN) {
                h.push('<div class="h2-micro" style="text-align:center;">Показаны последние ' + MAX_SESSIONS_SHOWN + ' из ' + records.length + '</div>');
            }
        }
        h.push('</div>');
        return h.join("");
    }

    function entryHtml(r) {
        var idSafe = ID_RE.test(r.id) ? r.id : "";
        if (!idSafe) return "";
        var h = [];
        h.push('<div class="h2-entry-wrap"><div class="h2-entry">');
        h.push('<div class="h2-entry-top"><span class="h2-entry-date">' + esc(fmtDay(r.date)) + '</span>');
        if (r.temp != null) h.push('<span class="h2-entry-temp">t ' + esc(formatTemp(r.temp)) + '</span>');
        h.push('</div>');
        h.push('<div class="h2-entry-items">');
        for (var i = 0; i < r.items.length; i++) {
            var it = r.items[i];
            h.push('<span class="h2-tag' + (isDangerSym(it.sid) ? " danger" : "") + '">' +
                '<span>' + esc(symName(it.sid)) + '</span>' + levelBars(it.level) + '</span>');
        }
        h.push('</div>');
        if (r.memo) h.push('<div class="h2-memo">' + esc(r.memo) + '</div>');
        h.push('<div class="h2-del"><button type="button" data-act="del-entry" data-id="' + idSafe +
            '" aria-label="Удалить запись">✕</button></div>');
        h.push('</div></div>');
        return h.join("");
    }

    function formatTemp(t) {
        var n = num(t, null);
        if (n === null) return "—";
        return String(Math.round(n * 10) / 10).replace(".", ",");
    }

    /* --- экран выбора симптомов --- */

    function pickHtml() {
        var h = [];
        h.push('<div class="h2-card">');
        h.push('<div class="h2-head"><span class="h2-title">У МЕНЯ ПРОБЛЕМА</span>' +
            '<span class="h2-sub">ВЫБРАНО: ' + selectedCount() + '</span></div>');

        // поиск
        h.push('<label class="h2-fld"><span>ПОИСК СИМПТОМА</span>' +
            '<input class="h2-input" type="text" data-inp="search" value="' + esc(UI.search) +
            '" placeholder="например: голова, тошнота, тревога" autocomplete="off"></label>');

        // быстрые группы
        h.push('<div class="h2-groups">');
        h.push('<button type="button" class="h2-grp' + (!UI.group ? " on" : "") + '" data-act="group" data-group="">ВСЕ<span class="n">' +
            SYMPTOMS.length + '</span></button>');
        for (var g = 0; g < GROUPS.length; g++) {
            var cnt = countInGroup(GROUPS[g].id);
            h.push('<button type="button" class="h2-grp' + (UI.group === GROUPS[g].id ? " on" : "") +
                '" data-act="group" data-group="' + GROUPS[g].id + '">' + esc(GROUPS[g].label) +
                '<span class="n">' + cnt + '</span></button>');
        }
        h.push('</div>');

        // список симптомов
        var list = filterSymptoms(UI.search, UI.group);
        h.push('<div class="h2-sympick">');
        if (!list.length) {
            h.push('<div class="h2-empty">Ничего не нашлось. Попробуй короче: «голова», «сон», «страх».' +
                (selectedCount() ? "<br>Выбранные уже набраны — они ниже." : "") + '</div>');
        }
        for (var i = 0; i < list.length; i++) {
            h.push(chipHtml(list[i], !!UI.selected[list[i]]));
        }
        h.push('</div>');

        // выбранные с интенсивностью и длительностью
        var sel = selectedList();
        if (sel.length) {
            h.push('<div class="h2-selected">');
            h.push('<div class="h2-micro" style="color:var(--amber-dim);margin-bottom:4px;">НАБРАНО — ОЦЕНИ СИЛУ (1–5) И ДЛИТЕЛЬНОСТЬ</div>');
            for (var k = 0; k < sel.length; k++) {
                var sid = sel[k];
                var d = UI.selected[sid];
                if (!d || !SYM_BY_ID[sid]) continue;
                h.push(pickRowHtml(sid, d));
            }
            h.push('</div>');
        } else {
            h.push('<div class="h2-empty">Пока ничего не выбрано. Нажми на симптом выше.</div>');
        }

        // поля записи
        h.push('<div class="h2-grid2" style="margin-top:10px;">');
        h.push('<label class="h2-fld"><span>ДАТА</span><input class="h2-input" type="date" data-inp="date" value="' +
            esc(UI.draft.date) + '"></label>');
        h.push('<label class="h2-fld"><span>ТЕМПЕРАТУРА, °C</span><input class="h2-input" type="number" inputmode="decimal" ' +
            'step="0.1" min="30" max="45" data-inp="temp" value="' + esc(UI.draft.temp) + '" placeholder="необязательно"></label>');
        h.push('</div>');
        h.push('<label class="h2-fld" style="margin-top:6px;"><span>ЗАМЕТКА (' + esc(UI.draft.memo.length) + "/" + MAX_MEMO + ')</span>' +
            '<textarea class="h2-input" data-inp="memo" maxlength="' + MAX_MEMO + '" ' +
            'placeholder="Что было: время, еда, сон, что-то новое">' + esc(UI.draft.memo) + '</textarea></label>');

        h.push('<div class="h2-row" style="margin-top:10px;">');
        h.push('<button type="button" class="h2-btn h2-btn-main g" data-act="save-entry"' +
            (selectedCount() ? "" : " disabled") + '>ЗАПИСАТЬ</button>');
        h.push('</div>');
        h.push('<div class="h2-row" style="margin-top:6px;">');
        h.push('<button type="button" class="h2-btn h2-btn-ghost g" data-act="back-overview">НАЗАД</button>');
        h.push('<button type="button" class="h2-btn h2-btn-ghost g" data-act="clear-sel"' +
            (selectedCount() ? "" : " disabled") + '>СБРОСИТЬ</button>');
        h.push('</div>');
        h.push('</div>');
        return h.join("");
    }

    function countInGroup(gid) {
        var n = 0;
        for (var i = 0; i < SYMPTOMS.length; i++) if (SYMPTOMS[i].group === gid) n++;
        return n;
    }

    function filterSymptoms(query, group) {
        var q = normSearch(query);
        var out = [];
        for (var i = 0; i < SYMPTOMS.length; i++) {
            var s = SYMPTOMS[i];
            if (group && s.group !== group) continue;
            if (q && normSearch(s.name).indexOf(q) === -1) continue;
            out.push(s.id);
        }
        return out;
    }

    function pickRowHtml(sid, d) {
        var s = SYM_BY_ID[sid];
        var sidSafe = /^[a-z0-9_]{1,40}$/.test(sid) ? sid : "";
        if (!sidSafe) return "";
        var h = [];
        h.push('<div class="h2-pickrow' + (s.danger ? " danger" : "") + '">');
        h.push('<span class="nm">' + esc(s.name) + '</span>');
        h.push('<select class="h2-input" data-sel="level" data-sid="' + sidSafe + '" aria-label="Сила симптома">');
        for (var l = 1; l <= 5; l++) {
            h.push('<option value="' + l + '"' + (num(d.level, 3) === l ? " selected" : "") + '>' + l + '</option>');
        }
        h.push('</select>');
        h.push('<select class="h2-input dur" data-sel="duration" data-sid="' + sidSafe + '" aria-label="Длительность">');
        for (var k = 0; k < DURATIONS.length; k++) {
            h.push('<option value="' + DURATIONS[k].id + '"' +
                (d.duration === DURATIONS[k].id ? " selected" : "") + '>' + esc(DURATIONS[k].label) + '</option>');
        }
        h.push('</select>');
        h.push('<button type="button" class="rm" data-act="remove-sym" data-sid="' + sidSafe + '" aria-label="Убрать ' +
            esc(s.name) + '">✕</button>');
        h.push('</div>');
        return h.join("");
    }

    /* --- экран анализа --- */

    function redFlagsHtml(flags) {
        var h = [];
        h.push('<div class="h2-flag">');
        h.push('<div class="t">⚠ КРАСНЫЙ ФЛАГ</div>');
        for (var i = 0; i < flags.length; i++) {
            h.push('<div class="w"><b>' + esc(flags[i].title) + ".</b> " + esc(flags[i].why) + '</div>');
        }
        h.push('<div class="sos">НАБЕРИ 112</div>');
        h.push('<div class="tel">Единый номер экстренных служб: <b>112</b></div>');
        h.push('<div class="tel">Телефон доверия для детей, подростков и родителей: <b>8-800-2000-122</b> (бесплатно, круглосуточно)</div>');
        h.push('<div class="h2-row" style="margin-top:8px;">');
        h.push('<button type="button" class="h2-btn h2-btn-dangerline g" data-act="show-emergency">ПОКАЗАТЬ ЭКСТРЕННЫЙ ЭКРАН</button>');
        h.push('</div>');
        h.push('</div>');
        return h.join("");
    }

    function hasSelfHarmFlag(flags) {
        if (!flags || !flags.length) return false;
        for (var i = 0; i < flags.length; i++) if (flags[i] && flags[i].id === "self_harm") return true;
        return false;
    }

    function selfHarmHtml() {
        var h = [];
        h.push('<div class="h2-flag">');
        h.push('<div class="t">ЕСЛИ ВЫ ДУМАЕТЕ О ТОМ, ЧТОБЫ ПРИЧИНИТЬ СЕБЕ ВРЕД</div>');
        h.push('<div class="w">Пожалуйста, не оставайтесь с этим один на один. Это не слабость и не повод себя винить — ' +
            'это состояние, с которым можно справиться, и помощь есть прямо сейчас. Позвоните, даже если не знаете, что сказать: ' +
            'специалисты на линии умеют слушать.</div>');
        h.push('<div class="sos">112</div>');
        h.push('<div class="tel">Телефон доверия: <b>8-800-2000-122</b> — бесплатно, круглосуточно, анонимно.</div>');
        h.push('<div class="tel">Если вы за границей — наберите экстренный номер своей страны.</div>');
        h.push('<div class="h2-row" style="margin-top:8px;">');
        h.push('<button type="button" class="h2-btn h2-btn-dangerline g" data-act="show-emergency">ПОКАЗАТЬ ЭКСТРЕННЫЙ ЭКРАН</button>');
        h.push('</div>');
        h.push('</div>');
        return h.join("");
    }

    function analysisHtml(st) {
        var res = UI.lastAnalysis;
        var h = [];
        h.push('<div class="h2-card">');
        h.push('<div class="h2-head"><span class="h2-title">АНАЛИЗ ОРГАНИЗМА</span><span class="h2-sub">ЗА ' +
            RULE_WINDOW_DAYS + " ДНЕЙ // " + esc(res ? res.records : 0) + " ЗАП.</span></div>");

        if (!res) {
            h.push('<div class="h2-empty">Нажми «СЧИТАТЬ АНАЛИЗ», чтобы посмотреть, на что похожа картина твоих записей.</div>');
            h.push('<button type="button" class="h2-btn h2-btn-main" data-act="run-analysis">СЧИТАТЬ АНАЛИЗ</button>');
            h.push('</div>');
            h.push(backRowHtml());
            h.push(disclaimerHtml());
            return h.join("");
        }

        if (res.redFlags && res.redFlags.length) h.push(redFlagsHtml(res.redFlags));
        if (hasSelfHarmFlag(res.redFlags)) h.push(selfHarmHtml());

        if (!res.enough) {
            h.push('<div class="h2-find">');
            h.push('<div class="h2-find-t">ДАННЫХ МАЛО ДЛЯ ВЫВОДОВ</div>');
            h.push('<div class="h2-why">' + esc(res.message) + '</div>');
            h.push('</div>');
            h.push('<div class="h2-row" style="margin-top:8px;">');
            h.push('<button type="button" class="h2-btn h2-btn-main g" data-act="open-pick">У МЕНЯ ПРОБЛЕМА</button>');
            h.push('</div>');
        } else {
            h.push('<div class="h2-micro" style="margin-bottom:6px;">Записей: ' + esc(res.records) + " // дней в журнале: " +
                esc(res.days) + '</div>');
            if (res.message) {
                h.push('<div class="h2-find"><div class="h2-why" style="margin-top:0;">' + esc(res.message) + '</div></div>');
            }
            // психология — НАВЕРХУ? Нет: сначала физика, как в ТЗ, потом психика.
            h.push(sectionHtml("ФИЗИЧЕСКИЕ ВОЗМОЖНЫЕ", res.physical, "body", res.bodyEmptyHint));
            h.push(sectionHtml("ПСИХОЛОГИЧЕСКИЕ ВОЗМОЖНЫЕ", res.psychological, "mind", res.mindEmptyHint));
            h.push('<div class="h2-row" style="margin-top:6px;">');
            h.push('<button type="button" class="h2-btn g" data-act="run-analysis">ПЕРЕСЧИТАТЬ</button>');
            h.push('<button type="button" class="h2-btn h2-btn-ghost g" data-act="open-pick">ДОПИСАТЬ СИМПТОМ</button>');
            h.push('</div>');
        }
        h.push('</div>');
        h.push(backRowHtml());
        h.push(disclaimerHtml());
        return h.join("");
    }

    function sectionHtml(title, list, sys, emptyHint) {
        var h = [];
        h.push('<div class="h2-sec' + (sys === "mind" ? " h2-sec-mind" : "") + '">');
        h.push('<div class="h2-sec-h"><span class="n">' + esc(title) + '</span><span class="c">' +
            list.length + " " + pluralRu(list.length, "вывод", "вывода", "выводов") + '</span></div>');
        if (!list.length) {
            h.push('<div class="h2-empty">' + esc(emptyHint || "Устойчивых наборов нет. Это нормально: не каждый симптом складывается в картину.") + '</div>');
        }
        for (var i = 0; i < list.length; i++) {
            h.push(findHtml(list[i], i));
        }
        h.push('</div>');
        return h.join("");
    }

    function findHtml(f, idx) {
        var h = [];
        var ruleSafe = /^[a-z0-9_]{1,40}$/.test(f.id) ? f.id : "";
        h.push('<div class="h2-find" data-find="' + esc(ruleSafe) + '">');
        h.push('<div class="h2-find-h"><span class="h2-find-t">Возможно — ' + esc(f.title) + '</span>' +
            '<span class="h2-conf">' + esc(f.confidence) + '<small>ИЗ 100</small></span></div>');
        h.push(confBars(f.confidence));
        h.push('<div class="h2-micro" style="margin-top:4px;">' + esc(f.word) + '</div>');
        // почему
        var why = [], i, j;
        for (i = 0; i < f.core.length; i++) {
            var cd = f.core[i] && f.core[i].days ? f.core[i].days : 1;
            why.push(symName(f.core[i].sid) + " (" + cd + " " + pluralRu(cd, "день", "дня", "дней") + ")");
        }
        for (j = 0; j < f.extra.length; j++) {
            why.push(symName(f.extra[j].sid));
        }
        h.push('<div class="h2-why"><b>Почему так:</b> ' + why.map(esc).join(", ") +
            (f.spanDays ? '. Наблюдается ' + esc(f.spanDays) + " " + pluralRu(f.spanDays, "день", "дня", "дней") : "") +
            (f.streak >= 2 ? ", подряд " + esc(f.streak) + " " + pluralRu(f.streak, "день", "дня", "дней") : "") + '.</div>');
        // уровень действия
        h.push('<span class="h2-act ' + f.action.css + '">' + esc(actionLine(f)) + '</span>');
        if (f.action !== ACTION.HOME && f.doctor) {
            var d = DOCTOR_REC[f.doctor] || null;
            h.push('<div class="h2-doctor">Записаться к: <b>' + esc(d ? d.who : f.doctor) + '</b>' +
                (d && d.hint ? " — " + esc(d.hint) : "") + '</div>');
        }
        // что делать
        h.push('<div class="h2-do"><div class="h2-do-h">ЧТО ДЕЛАТЬ</div><ol>');
        for (var k = 0; k < f.steps.length; k++) h.push('<li>' + esc(f.steps[k]) + '</li>');
        h.push('</ol></div>');
        if (f.note) h.push('<div class="h2-note">' + esc(f.note) + '</div>');
        var added = isRuleInPlan(ruleSafe);
        h.push('<div class="h2-find-btns">');
        h.push('<button type="button" class="h2-btn' + (added ? " h2-btn-ghost" : "") + '" data-act="coach" data-rule="' +
            esc(ruleSafe) + '"' + (added ? " disabled" : "") + '>' +
            (added ? "✓ УЖЕ В ПЛАНЕ КОУЧА" : "ДОБАВИТЬ В ПЛАН КОУЧА") + '</button>');
        h.push('</div>');
        h.push('</div>');
        return h.join("");
    }

    function actionLine(f) {
        if (f.action === ACTION.DOCTOR) {
            return "ЗАПИШИТЕСЬ К ВРАЧУ" + (f.doctor ? ": " + (DOCTOR_REC[f.doctor] ? DOCTOR_REC[f.doctor].who : f.doctor) : "");
        }
        if (f.action === ACTION.EMERGENCY) return "СРОЧНО К ВРАЧУ / ВЫЗВАТЬ НЕОТЛОЖКУ";
        return "ДОМАШНИЕ МЕРЫ";
    }

    function backRowHtml() {
        return '<div class="h2-row" style="margin-bottom:10px;">' +
            '<button type="button" class="h2-btn h2-btn-ghost" data-act="back-overview">НАЗАД В ЖУРНАЛ</button></div>';
    }

    function disclaimerHtml() {
        return '<div class="h2-disc">Это не диагноз. Решение принимает врач.<br>' +
            '<span style="color:var(--ash);">Выводы — по вашим записям, с учётом повторяемости. Они не заменяют приём и не отменяют визит, ' +
            'если вам плохо.</span></div>';
    }

    /* =================================================================
       12. СБОРКА ПАНЕЛИ И РЕНДЕР
       ================================================================= */

    /* ВАЖНО: в основном скрипте index.html переменная document объявлена через
       `var document = ...` (обёртка над реальным document), поэтому в области
       видимости модуля имя `document` может означать не то, что ждёшь.
       Берём настоящий объект строго из window. */
    function doc() {
        try {
            var d = (typeof window !== "undefined" && window && window.document) ? window.document : null;
            if (d && typeof d.getElementById === "function") return d;
        } catch (e) { /* ниже — запасной путь */ }
        try { return (typeof document !== "undefined" && document) ? document : null; } catch (e2) { return null; }
    }
    window.__H2DOCREF = doc;

    function byId(id) {
        try {
            var d = doc();
            if (!d || typeof d.getElementById !== "function") return null;
            return d.getElementById(id) || null;
        } catch (e) { return null; }
    }

    function panelEl() {
        if (DOM.panel && DOM.panel.parentNode) return DOM.panel;
        DOM.panel = byId("health2-panel");
        return DOM.panel;
    }

    function buildHtml() {
        var st;
        try { st = normalizeState(getState()); } catch (e) { st = normalizeState(null); }
        dedupeCheck(st);
        var h = ['<div class="h2">'];
        if (UI.tab === TAB.PICK) h.push(pickHtml());
        else if (UI.tab === TAB.ANALYSIS) h.push(analysisHtml(st));
        else h.push(overviewHtml(st));
        h.push(emergencyOverlayHtml());
        h.push('</div>');
        try {
            window.__H2DBG = { inside: 1 };
            var ap = Object.getOwnPropertyDescriptor(window.__P, "addEventListener");
            var as = Object.getOwnPropertyDescriptor(document.getElementById("view-health"), "addEventListener");
            window.__H2DBG.aeP = ap ? (ap.value ? "fn" : "nofn") : "none";
            window.__H2DBG.aeS = as ? (as.value ? "fn" : "nofn") : "none";
            try { window.__H2DBG.cmp = (ap && as) ? (ap.value === as.value ? "same" : "diff") : "n/a"; } catch (e14) { window.__H2DBG.cmp = "threw:" + e14.message; }
        } catch (e12) {}
        return h.join("");
    }

    function emergencyOverlayHtml() {
        if (!UI.infoOpen.emergency) return "";
        var h = [];
        h.push('<div class="h2-flag" style="padding:20px 12px; text-align:center; margin-top:10px;">');
        h.push('<div class="t" style="font-family:\'Rajdhani\',sans-serif; font-size:28px;">112</div>');
        h.push('<div class="w" style="font-size:11px; margin-top:8px;">Единый номер экстренных служб. Скажите адрес и что случилось.</div>');
        h.push('<div class="tel" style="font-size:13px; margin-top:10px;">Телефон доверия: <b>8-800-2000-122</b></div>');
        h.push('<div class="row" style="margin-top:10px;">');
        h.push('<button type="button" class="h2-btn g" data-act="hide-emergency">СКРЫТЬ</button>');
        h.push('</div>');
        h.push('</div>');
        return h.join("");
    }

    function render() {
        var panel = ensurePanel() ? panelEl() : null;
        if (!panel) return;
        var html;
        try {
            html = buildHtml();
        } catch (e) {
            try { if (window.console && window.console.warn) window.console.warn("[health2] ошибка сборки разметки", e); } catch (e2) {}
            html = '<div class="h2"><div class="h2-card"><div class="h2-empty">Не удалось построить панель здоровья. ' +
                'Данные журнала не пострадали — обновите экран.</div></div></div>';
        }
        if (html === DOM.lastHtml) return;
        DOM.lastHtml = html;
        try { panel.innerHTML = html; } catch (e) { try { panel.innerHTML = ""; } catch (e2) {} }
        UI.lastRender = now();
    }

    /* =================================================================
       13. ДЕЙСТВИЯ
       ================================================================= */

    function toast(msg) {
        try {
            if (typeof window.showToast === "function") { window.showToast(msg); return; }
        } catch (e) { /* тост не критичен */ }
        try { if (window.console && window.console.log) window.console.log("[health2] " + msg); } catch (e2) {}
    }

    function click(freq) {
        try { if (typeof window.playSoftClick === "function") window.playSoftClick(freq); } catch (e) {}
    }

    function sound(name) {
        try {
            if (name === "burst" && typeof window.burstParticles === "function") window.burstParticles();
            if (name === "error" && typeof window.playGentleError === "function") window.playGentleError();
        } catch (e) { /* эффекты не должны ломать логику */ }
    }

    function confirmBox(msg) {
        try { return typeof window.confirm === "function" ? !!window.confirm(msg) : true; }
        catch (e) { return true; }
    }

    function openPick() {
        UI.tab = TAB.PICK;
        if (!UI.draft.date) UI.draft.date = todayStr();
        UI.search = "";
        UI.group = "";
        click(520);
        render();
    }

    /* «Дописать за сегодня»: подгружаем сегодняшнюю запись в черновик,
       чтобы не создавать вторую запись за тот же день (в истории лишний шум). */
    function openPickToday() {
        var st = normalizeState(getState());
        var today = todayStr();
        resetDraft();
        for (var i = 0; i < st.symptoms.length; i++) {
            if (st.symptoms[i].date !== today) continue;
            var rec = st.symptoms[i];
            for (var j = 0; j < rec.items.length; j++) {
                var it = rec.items[j];
                UI.selected[it.sid] = { level: it.level, duration: it.duration, flag: it.flag || "" };
            }
            UI.draft.memo = rec.memo || "";
            UI.draft.temp = rec.temp != null ? formatTemp(rec.temp) : "";
            break;
        }
        // повторное открытие редактирует ту же запись: запоминаем именно её
        UI.draft.editId = todayRecordId(st, today);
        UI.tab = TAB.PICK;
        UI.search = "";
        UI.group = "";
        click(520);
        render();
    }

    function todayRecordId(st, today) {
        for (var i = 0; i < st.symptoms.length; i++) if (st.symptoms[i].date === today) return st.symptoms[i].id;
        return "";
    }

    function toggleSym(sid) {
        if (!SYM_BY_ID[sid]) return;
        if (UI.selected[sid]) delete UI.selected[sid];
        else {
            if (selectedCount() >= MAX_ITEMS) { toast("МАКСИМУМ " + MAX_ITEMS + " СИМПТОМОВ В ЗАПИСИ"); return; }
            UI.selected[sid] = { level: 3, duration: "d1", flag: "" };
        }
        click(540);
        render();
    }

    function removeSym(sid) {
        if (!UI.selected[sid]) return;
        delete UI.selected[sid];
        click(440);
        render();
    }

    function setSel(sid, key, value) {
        if (!UI.selected[sid]) return;
        if (key === "level") UI.selected[sid].level = intClamp(value, 1, 5, 3);
        else if (key === "duration") {
            if (DUR_MULT[value]) UI.selected[sid].duration = value;
        } else if (key === "flag") {
            UI.selected[sid].flag = startsWithFlag(value) ? value : "";
        }
    }

    function saveEntry() {
        var sel = selectedList();
        if (!sel.length) { toast("ВЫБЕРИ ХОТЯ БЫ ОДИН СИМПТОМ"); sound("error"); return; }
        var date = DATE_RE.test(UI.draft.date) && parseDay(UI.draft.date) ? UI.draft.date : todayStr();
        var tempRaw = String(UI.draft.temp || "").replace(",", ".").trim();
        var temp = null;
        if (tempRaw !== "") {
            var t = num(tempRaw, null);
            if (t === null || t < 30 || t > 45) { toast("ТЕМПЕРАТУРА: ЧИСЛО ОТ 30 ДО 45"); sound("error"); return; }
            temp = Math.round(t * 10) / 10;
        }
        var items = [];
        for (var i = 0; i < sel.length; i++) {
            var d = UI.selected[sel[i]];
            items.push({ sid: sel[i], level: intClamp(d.level, 1, 5, 3), duration: DUR_MULT[d.duration] ? d.duration : "d1", flag: startsWithFlag(d.flag) ? d.flag : "" });
        }
        var st = normalizeState(getState());
        var memo = txt(String(UI.draft.memo || ""), MAX_MEMO);
        var editId = UI.draft.editId || "";
        var updated = false;
        if (editId) {
            for (var k = 0; k < st.symptoms.length; k++) {
                if (st.symptoms[k].id === editId) {
                    st.symptoms[k].date = date;
                    st.symptoms[k].items = items;
                    st.symptoms[k].memo = memo;
                    st.symptoms[k].temp = temp;
                    st.symptoms[k].at = now();
                    updated = true;
                    break;
                }
            }
        }
        if (!updated) {
            st.symptoms.unshift({
                id: makeId("s"),
                date: date,
                items: items,
                memo: memo,
                temp: temp,
                at: now()
            });
        }
        // сортировка и обрезка делает normalizeState
        st = normalizeState({ symptoms: st.symptoms, coachTasks: st.coachTasks, firstSeen: st.firstSeen });
        if (!st.firstSeen && st.symptoms.length) {
            st.firstSeen = st.symptoms[st.symptoms.length - 1].date;
        }
        commit(st);
        resetDraft();
        UI.tab = TAB.OVERVIEW;
        UI.coachFlash = "";
        click(660);
        sound("burst");
        toast(updated ? "ЗАПИСЬ ОБНОВЛЕНА" : "ЗАПИСАНО: " + items.length + " " + pluralRu(items.length, "симптом", "симптома", "симптомов"));
        render();
    }

    function deleteEntry(id) {
        if (!ID_RE.test(id)) return;
        if (!confirmBox("Удалить эту запись из журнала?")) return;
        var st = normalizeState(getState());
        var out = [];
        for (var i = 0; i < st.symptoms.length; i++) if (st.symptoms[i].id !== id) out.push(st.symptoms[i]);
        st.symptoms = out;
        commit(st);
        click(380);
        toast("ЗАПИСЬ УДАЛЕНА");
        render();
    }

    function runAnalysis() {
        var st = normalizeState(getState());
        UI.lastAnalysis = analyze(st);
        UI.tab = TAB.ANALYSIS;
        click(600);
        render();
    }

    function backOverview() {
        UI.tab = TAB.OVERVIEW;
        resetDraft();
        click(420);
        render();
    }

    /* --- коуч --- */

    function isRuleInPlan(ruleId) {
        if (!ruleId) return false;
        var st = normalizeState(getState());
        for (var i = 0; i < st.coachTasks.length; i++) {
            if (st.coachTasks[i].rule === ruleId && !st.coachTasks[i].done) return true;
        }
        return false;
    }

    function findOpenRule(ruleId) {
        var res = UI.lastAnalysis;
        if (!res) return null;
        var all = arrOf(res.physical).concat(arrOf(res.psychological));
        for (var i = 0; i < all.length; i++) if (all[i].id === ruleId) return all[i];
        for (var j = 0; j < RULES.length; j++) if (RULES[j].id === ruleId) {
            return { id: RULES[j].id, title: RULES[j].title, steps: RULES[j].steps, doctor: RULES[j].doctor };
        }
        return null;
    }

    function addToCoach(ruleId) {
        var f = findOpenRule(ruleId);
        if (!f) { toast("НЕ НАШЁЛ ВЫВОД"); return; }
        var st = normalizeState(getState());
        for (var i = 0; i < st.coachTasks.length; i++) {
            if (st.coachTasks[i].rule === ruleId && !st.coachTasks[i].done) { toast("УЖЕ В ПЛАНЕ КОУЧА"); return; }
        }
        var titleTxt = "Здоровье: " + f.title;
        if (String(titleTxt).length > MAX_COACH_TITLE) titleTxt = String(titleTxt).slice(0, MAX_COACH_TITLE);
        var due = todayStr();
        st.coachTasks.unshift({ id: makeId("c"), title: titleTxt, date: due, rule: ruleId, done: false, at: now() });
        if (st.coachTasks.length > MAX_COACH_TASKS) st.coachTasks = st.coachTasks.slice(0, MAX_COACH_TASKS);
        commit(st);
        UI.coachFlash = ruleId;
        click(700);
        sound("burst");
        toast("ДОБАВЛЕНО В ПЛАН КОУЧА");
        refreshCoach();
        render();
    }

    /* В панели видно «в плане у коуча: N» — это число считаем из state.
       Если приложение умеет показать план — просим перерисовать, но
       не падаем, если функций нет или они бросают. */
    function refreshCoach() {
        try { if (typeof window.coach2BuildPlan === "function") window.coach2BuildPlan(); } catch (e) {}
        try { if (typeof window.coach2Render === "function") window.coach2Render(true); } catch (e) {}
    }

    /* =================================================================
       14. ДЕДУПЛИКАЦИЯ: что уже написано, не писать повторно
       ================================================================= */

    function dedupeCheck(st) {
        var dc1 = doc(), dc2 = doc(), dc3 = doc();
        try {
            window.__H2DBG = { s1: dc1 && dc1.getElementById("view-health") ? 1 : 0, s2: dc2 && dc2.getElementById("view-health") ? 1 : 0, s3: dc3 && dc3.getElementById("view-health") ? 1 : 0, eq: (dc1 === dc2) };
        } catch (e4) {}
        try {
            var secA = dc1 && dc1.getElementById("view-health");
            window.__H2DBG.ib = secA ? typeof secA.insertBefore : "nosec";
        } catch (e5) { try { window.__H2DBG.ibErr = String(e5 && e5.message); } catch (e6) {} }
        var today = todayStr();
        var recs = [];
        for (var i = 0; i < st.symptoms.length; i++) {
            if (st.symptoms[i].date === today) recs.push(st.symptoms[i]);
        }
        if (!recs.length) {
            // сегодня записи нет — предложений нет, но «последняя запись» поможет
            UI.dedupe = null;
            return;
        }
        var seen = {}, missing = [];
        for (var j = 0; j < recs.length; j++) {
            for (var k = 0; k < recs[j].items.length; k++) seen[recs[j].items[k].sid] = 1;
        }
        // после сегодняшней записи могли появиться новые симптомы — это норма,
        // поэтому просто помечаем «уже отмечено» и не повторяем туда же
        for (var m = 0; m < SYMPTOMS.length; m++) if (!seen[SYMPTOMS[m].id]) missing.push(SYMPTOMS[m].id);
        UI.dedupe = { date: today, count: recs.length, missing: missing.slice(0, 0) };
    }

    /* =================================================================
       15. ПОДПИСКА НА СОБЫТИЯ ПАНЕЛИ
       ================================================================= */

    function closestAct(el) {
        var cur = el, guard = 0;
        while (cur && guard < 10) {
            if (cur.getAttribute) {
                var a = cur.getAttribute("data-act");
                if (a) return cur;
            }
            cur = cur.parentNode;
            guard++;
        }
        return null;
    }

    function attr(el, name) {
        var v = el.getAttribute ? el.getAttribute(name) : null;
        return v == null ? "" : String(v);
    }

    function onPanelClick(ev) {
        try {
            var t = closestAct(ev && ev.target);
            if (!t) return;
            var act = attr(t, "data-act");
            if (act === "open-pick") { openPick(); return; }
            if (act === "open-pick-today") { openPickToday(); return; }
            if (act === "open-analysis") { runAnalysis(); return; }
            if (act === "run-analysis") { runAnalysis(); return; }
            if (act === "back-overview") { backOverview(); return; }
            if (act === "group") {
                UI.group = attr(t, "data-group");
                if (!/^[a-z]{1,20}$/.test(UI.group)) UI.group = "";
                click(500);
                render();
                return;
            }
            if (act === "toggle-sym") { toggleSym(attr(t, "data-sid")); return; }
            if (act === "remove-sym") { removeSym(attr(t, "data-sid")); return; }
            if (act === "save-entry") { saveEntry(); return; }
            if (act === "del-entry") { deleteEntry(attr(t, "data-id")); return; }
            if (act === "clear-sel") {
                UI.selected = {};
                UI.draft.memo = "";
                UI.draft.temp = "";
                UI.draft.editId = "";
                click(380);
                render();
                return;
            }
            if (act === "coach") { addToCoach(attr(t, "data-rule")); return; }
            if (act === "show-emergency") {
                UI.infoOpen.emergency = true;
                toast("НАБЕРИ 112");
                render();
                return;
            }
            if (act === "hide-emergency") {
                UI.infoOpen.emergency = false;
                render();
                return;
            }
        } catch (e) {
            try { if (window.console && window.console.warn) window.console.warn("[health2] обработчик", e); } catch (e2) {}
        }
    }

    function onPanelInput(ev) {
        var el = ev && ev.target;
        if (!el || !el.getAttribute) return;
        var key = el.getAttribute("data-inp");
        if (key !== "memo" && key !== "search" && key !== "temp" && key !== "date") return;
        var v = el.value == null ? "" : String(el.value);
        if (key === "search") {
            UI.search = txt(v, 60);
            // не перерисовываем поле поиска: иначе теряется курсор и фокус
            renderListOnly();
            return;
        }
        if (key === "memo") {
            UI.draft.memo = txt(v, MAX_MEMO);
            var c = panelEl() && panelEl().querySelector ? panelEl().querySelector('[data-inp="memo"]') : null;
            // счётчик символов в подписи — необязательно
            return;
        }
        if (key === "temp") { UI.draft.temp = txt(v, 10); return; }
        if (key === "date") { UI.draft.date = DATE_RE.test(v) ? v : UI.draft.date; return; }
    }

    /* Перерисовка только списка симптомов при вводе в поиск — иначе
       курсор прыгает в начало на каждой букве. */
    function renderListOnly() {
        var panel = panelEl();
        if (!panel || typeof panel.querySelector !== "function") return;
        var box = panel.querySelector("[data-list='syms']");
        if (!box) { render(); return; }
        // Список — это .h2-sympick внутри карточки; перерисовка всей карточки
        // проще и безопаснее, чем точечная подмена. Но чтобы не прыгал
        // фокус, запоминаем его и восстанавливаем после.
        var active = null, caret = 0;
        try {
            var d = doc();
            if (d && d.activeElement) active = d.activeElement;
            if (active && typeof active.selectionStart === "number") caret = active.selectionStart;
        } catch (e) { active = null; }
        render();
        try {
            if (active && active.getAttribute && active.getAttribute("data-inp") === "search") {
                var again = panel.querySelector('[data-inp="search"]');
                if (again && again.focus) {
                    again.focus();
                    if (typeof again.setSelectionRange === "function") again.setSelectionRange(caret, caret);
                }
            }
        } catch (e) { /* фокус не критичен */ }
    }

    function onChange(ev) {
        var el = ev && ev.target;
        if (!el || !el.getAttribute) return;
        var key = el.getAttribute("data-sel");
        if (!key) return;
        var sid = attr(el, "data-sid");
        setSel(sid, key, el.value);
        click(500);
        render();
    }

    function bindListeners() {
        if (DOM.listeners) return;
        var panel = panelEl();
        if (!panel || typeof panel.addEventListener !== "function") return;
        panel.addEventListener("click", onPanelClick, false);
        panel.addEventListener("input", onPanelInput, false);
        panel.addEventListener("change", onChange, false);
        DOM.listeners = true;
    }

    /* =================================================================
       16. ВСТРАИВАНИЕ И ХУКИ
       ================================================================= */

    function ensurePanel() {
        try {
            var d = doc();
            if (!d) return false;
            var panel = byId("health2-panel");
            if (panel) {
                DOM.panel = panel;
                bindListeners();
                return true;
            }
            var section = byId("view-health");
            if (!section || typeof d.createElement !== "function") return false;
            try { window.__H2DBG = {}; window.__H2DBG.reached02 = 1; } catch (ex0) {}
            try { window.__H2DBG.ok = 1; } catch (ex1) { try { window.__H2DBG.okErr = String(ex1 && ex1.message); } catch (ex1b) {} }
            window.__H2DBG.reached03 = 2;
            try { window.__H2DBG.reached04 = 3; } finally { /* */ }
            panel = d.createElement("div");
            panel.id = "health2-panel";
            if (typeof section.insertBefore === "function") section.insertBefore(panel, section.firstChild || null);
            else section.appendChild(panel);
            DOM.panel = panel;
            bindListeners();
            return true;
        } catch (e) {
            try { window.__H2DBG = { err: String(e && e.message) }; } catch (e2) {}
            return false;
        }
    }

    function onEnter() {
        try {
            injectCss();
            ensurePanel();
            render();
        } catch (e) { /* вкладка не должна ломаться */ }
    }

    /* Хук ровно как в arena.js: оборачиваем window.switchView и ловим
       переход на «health». Оригинал всегда вызывается первым. */
    function hookSwitchView() {
        try {
            if (typeof window.switchView !== "function") return false;
            if (window.switchView.__health2Hooked) return true;
            var orig = window.switchView;
            var wrapped = function (name) {
                var r;
                try { r = orig.apply(this, arguments); } catch (e) { throw e; }
                try { if (name === "health") onEnter(); } catch (e) {}
                return r;
            };
            wrapped.__health2Hooked = true;
            wrapped.__orig = orig;
            try {
                window.switchView = wrapped;
                return true;
            } catch (e) { return false; }
        } catch (e) { return false; }
    }

    /* Вкладку могут открыть и кликом по кнопке с data-view="health". */
    function hookDockClick() {
        try {
            var d = doc();
            if (!d || !d.addEventListener) return;
            d.addEventListener("click", function (ev) {
                try {
                    var t = closestDataView(ev && ev.target);
                    if (t && t.getAttribute("data-view") === "health") setTimeout(onEnter, 0);
                } catch (e) {}
            }, true);
        } catch (e) {}
    }

    function closestDataView(el) {
        var cur = el, guard = 0;
        while (cur && guard < 8) {
            if (cur.getAttribute && cur.getAttribute("data-view")) return cur;
            cur = cur.parentNode;
            guard++;
        }
        return null;
    }

    /* =================================================================
       17. ПУБЛИЧНЫЙ API И ИНИЦИАЛИЗАЦИЯ
       ================================================================= */

    function publicRender() {
        try {
            injectCss();
            if (!ensurePanel()) return;
            render();
        } catch (e) {}
    }

    function init() {
        resetDraft();
        try { injectCss(); } catch (e) {}
        try { ensurePanel(); } catch (e) {}
        try { hookSwitchView(); } catch (e) {}
        try { hookDockClick(); } catch (e) {}
        try { publicRender(); } catch (e) {}
        if (typeof window.switchView !== "function") {
            try {
                if (typeof window.addEventListener === "function") {
                    window.addEventListener("load", function () {
                        try { hookSwitchView(); onEnter(); } catch (e) {}
                    });
                }
            } catch (e) {}
        }
        try {
            if (typeof window.addEventListener === "function") {
                window.addEventListener("load", function () { try { publicRender(); } catch (e) {} });
            }
        } catch (e) {}
    }

    window.Health2Module = {
        render: publicRender,
        onEnter: onEnter,
        analyze: analyze,
        normalizeState: normalizeState,
        SYMPTOMS: SYMPTOMS,
        RULES: RULES,
        RED_FLAGS: RED_FLAGS,
        GROUPS: GROUPS,
        FLAGS: FLAGS,
        DURATIONS: DURATIONS,
        // инструменты для index.html и других модулей
        addRecord: function (rec) {
            var st = normalizeState(getState());
            var items = [], src = arrOf(rec && rec.items);
            for (var i = 0; i < src.length; i++) {
                var it = normItem(src[i]);
                if (it) items.push(it);
            }
            if (!items.length) return false;
            st.symptoms.unshift(normRecord({
                id: makeId("s"), date: (rec && rec.date) || todayStr(), items: items,
                memo: (rec && rec.memo) || "", temp: rec ? rec.temp : null, at: now()
            }));
            var s2 = normalizeState({ symptoms: st.symptoms, coachTasks: st.coachTasks, firstSeen: st.firstSeen });
            return commit(s2);
        },
        coachTasks: function () { return normalizeState(getState()).coachTasks.slice(); },
        openProblem: function () { openPick(); },
        // Только для проверок: внутреннее состояние интерфейса.
        _ui: UI,
        // Диагностика встраивания (используется в автотестах модуля).
        _probePanel: function () {
            var out = {}, d = doc();
            if (!d || typeof d.getElementById !== "function") return { doc: false };
            out.doc = true;
            var section = d.getElementById("view-health");
            var panel = d.getElementById("health2-panel");
            out.hasSection = !!section;
            out.hasPanel = !!panel;
            out.mounted = !!(panel && section && panel.parentNode === section);
            out.firstChild = (section && section.children && section.children[0]) ? (section.children[0].id || section.children[0].tagName) : null;
            return out;
        },
        _buildHtml: function () { return buildHtml(); },
        _buildSummary: buildSummary,
        _getState: getState
    };

    try { init(); } catch (e) {
        try { if (window.console && window.console.warn) window.console.warn("[health2] инициализация не завершена", e); } catch (e2) {}
    }

    window.__MODULES = window.__MODULES || {};
    window.__MODULES["health2"] = true;
})();
