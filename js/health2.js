/* =================================================================
   ZDOROVE MODULE (health2.js)
   ================================================================= */
(function () {
    "use strict";

    window.__H2_SYMPTOM_ROWS = window.__H2_SYMPTOM_ROWS || [];
    (function (R) {
        R.push(

        ["fever", "Температура", "body", "temp"],
        ["subfebrile", "Температура 37–38", "body", "temp"],
        ["fever_high", "Температура выше 39", "body", "temp", 1],
        ["chills", "Озноб", "body", "temp"],
        ["sweating", "Потливость", "body", "temp"],
        ["feverish_3_days", "Температура держится 3 дня", "body", "temp"],
        ["fever_long", "Температура больше недели", "body", "temp"],
        ["headache", "Болит голова", "body", "head"],
        ["head_throbbing", "Пульсирующая боль в голове", "body", "head"],
        ["head_one_side", "Боль с одной стороны головы", "body", "head"],
        ["head_pressure", "Голова как в тисках", "body", "head"],
        ["morning_headache", "Болит голова утром", "body", "head"],
        ["thunder_head", "Внезапная очень сильная боль", "body", "head", 1],
        ["neck_stiff", "Не согнуть шею", "body", "head", 1],
        ["vision_blur", "Мутнеет в глазах", "body", "head"],
        ["light_hurts", "Свет бьёт по глазам", "body", "head"],
        ["sound_hurts", "Звуки раздражают", "body", "head"],
        ["halo_around", "Радужные круги перед глазами", "body", "head"],
        ["head_after_stress", "Голова болит после нагрузки", "body", "head"],
        ["head_half_day", "Боль держится полдня", "body", "head"],
        ["dizziness", "Головокружение", "body", "neuro"],
        ["vertigo_episode", "Всё вращается", "body", "neuro"],
        ["faint", "Была потеря сознания", "body", "neuro", 1],
        ["unconscious", "Сознание спутано", "body", "neuro", 1],
        ["seizure", "Был приступ с судорогами", "body", "neuro", 1],
        ["face_droop", "Перекос лица", "body", "neuro", 1],
        ["speech_loss", "Не получается говорить", "body", "neuro", 1],
        ["weak_side", "Слабость в руке или ноге", "body", "neuro", 1],
        ["tingling", "Покалывание в руках и ногах", "body", "neuro"],
        ["memory_loss", "Провалы в памяти", "body", "neuro"],
        ["movement_hard", "Трудно двигаться", "body", "neuro"],
        ["word_search", "Не могу подобрать слова", "body", "neuro"],
        ["balance_bad", "Плохо держу равновесие", "body", "neuro"],
        ["tremor", "Трясутся руки", "body", "neuro"],
        ["legs_restless", "Ноги не лежат на месте", "body", "neuro"],
        ["night_sweat", "Проливной пот ночью", "body", "neuro"],
        ["dyspnea", "Задыхаюсь", "body", "resp"],
        ["dyspnea_rest", "Задыхаюсь в покое", "body", "resp", 1],
        ["dyspnea_night", "Ночью не хватает воздуха", "body", "resp"],
        ["cough", "Кашель", "body", "resp"],
        ["cough_dry", "Кашель сухой", "body", "resp"],
        ["cough_wet", "Кашель с мокротой", "body", "resp"],
        ["cough_long", "Кашель больше двух недель", "body", "resp"],
        ["cough_blood", "Кровь при кашле", "body", "resp", 1],
        ["runny_nose", "Насморк", "body", "resp"],
        ["stuffed_nose", "Заложен нос", "body", "resp"],
        ["sneeze", "Чихаю", "body", "resp"],
        ["sore_throat", "Болит горло", "body", "resp"],
        ["swallow_hard", "Больно глотать", "body", "resp"],
        ["hoarse", "Осип голос", "body", "resp"],
        ["wheeze", "Свистит в груди", "body", "resp"],
        ["chest_tight", "Сдавливает в груди", "body", "resp"],
        ["sinus_pain", "Пазухи носа болят", "body", "resp"],
        ["ear_pain", "Болит ухо", "body", "resp"],
        ["ear_noise", "Шум в ушах", "body", "resp"],
        ["taste_smell", "Пропали вкус и запах", "body", "resp"],
        ["breath_noise", "Слышно дыхание" , "body", "resp"],
        ["oxygen_low", "Пульсоксиметр низкий" , "body", "resp"],
        ["chest_pain", "Боль в груди", "body", "cardio", 1],
        ["chest_pain_left", "Боль в груди отдаёт в руку", "body", "cardio", 1],
        ["palpitations", "Сильное сердцебиение", "body", "cardio"],
        ["pulse_fast", "Пульс выше 100", "body", "cardio"],
        ["pressure_high", "Давление выше 140", "body", "cardio"],
        ["pressure_low", "Давление ниже 100", "body", "cardio"],
        ["cold_sweat", "Холодный пот", "body", "cardio"],
        ["swollen_legs", "Отекают ноги", "body", "cardio"],
        ["heart_ache_calm", "Сердце ноет в покое", "body", "cardio"],
        ["heart_after_load", "Сердце сжимает после нагрузки", "body", "cardio"],
        ["belly_ache", "Болит живот", "body", "gi"],
        ["belly_upper", "Болит под ложечкой", "body", "gi"],
        ["belly_right", "Болит справа внизу живота", "body", "gi"],
        ["belly_left", "Болит слева в животе", "body", "gi"],
        ["belly_stab", "Боль острая как нож", "body", "gi"],
        ["heartburn", "Изжога", "body", "gi"],
        ["sour_taste", "Кислый привкус во рту", "body", "gi"],
        ["nausea", "Тошнит", "body", "gi"],
        ["vomit", "Рвота", "body", "gi"],
        ["vomit_blood", "Кровь в рвоте", "body", "gi", 1],
        ["spoiled_food", "Ел подозрительную еду", "body", "gi"],
        ["diarrhea", "Диарея", "body", "gi"],
        ["constipation", "Запор", "body", "gi"],
        ["bloating", "Вздутие", "body", "gi"],
        ["blood_stool", "Кровь в стуле", "body", "gi", 1],
        ["black_stool", "Чёрный стул", "body", "gi", 1],
        ["pain_defecation", "Больно ходить в туалет", "body", "gi"],
        ["belly_after_food", "Болит после еды", "body", "gi"],
        ["pain_urine", "Больно мочиться", "body", "uro"],
        ["freq_urine", "Часто хожу в туалет", "body", "uro"],
        ["no_urine", "Моча не идёт", "body", "uro", 1],
        ["blood_urine", "Кровь в моче", "body", "uro", 1],
        ["dark_urine", "Тёмная моча", "body", "uro"],
        ["flank_pain", "Боль в пояснице сбоку", "body", "uro"],
        ["urine_smell", "Моча с запахом", "body", "uro"],
        ["discharge", "Выделения", "body", "uro"],
        ["pelvic_pain", "Тянет внизу живота", "body", "uro"],
        ["back_pain", "Болит спина", "body", "skel"],
        ["neck_pain", "Болит шея", "body", "skel"],
        ["back_pain_left", "Ломит с одной стороны спины", "body", "skel"],
        ["back_after_sleep", "Спина болит после сна", "body", "skel"],
        ["sciatica", "Болит в ногу по задней стороне", "body", "skel"],
        ["joint_pain", "Болят суставы", "body", "skel"],
        ["joint_swell", "Сустав опух", "body", "skel"],
        ["joint_hot", "Сустав горячий", "body", "skel"],
        ["joint_morning", "Суставы скованы утром", "body", "skel"],
        ["toe_pain", "Болит сустав большого пальца", "body", "skel"],
        ["muscle_ache", "Ломота в мышцах", "body", "skel"],
        ["fingers_numb", "Немеют пальцы", "body", "skel"],
        ["long_sitting", "Долго сижу за столом", "body", "skel"],
        ["bruise", "Был удар или падение", "body", "skel"],
        ["swell_injury", "Опухоль после удара", "body", "skel"],
        ["cant_put_weight", "Не наступить на ногу", "body", "skel"],
        ["rash", "Сыпь", "body", "skin"],
        ["itching", "Зуд", "body", "skin"],
        ["hives", "Волдыри как от крапивы", "body", "skin"],
        ["dry_skin", "Сухая кожа", "body", "skin"],
        ["acne_hint", "Высыпания на лице", "body", "skin"],
        ["herpes_lip", "Пузырьки на губе", "body", "skin"],
        ["fungus_hint", "Шелушится между пальцами", "body", "skin"],
        ["hair_loss", "Выпадают волосы", "body", "skin"],
        ["white_plaque", "Налёт в горле", "body", "skin"],
        ["eye_red", "Красный глаз", "body", "skin"],
        ["eye_discharge", "Гной из глаза", "body", "skin"],
        ["eye_bump", "Ячмень на веке", "body", "skin"],
        ["eye_dry", "Сухость в глазах", "body", "skin"],
        ["tooth_pain", "Болит зуб", "body", "skin"],
        ["bleed_gums", "Кровоточат дёсны", "body", "skin"],
        ["mucosa_sores", "Язвочки во рту", "body", "skin"],
        ["allergy_hint", "Аллергия на что-то", "body", "skin"],
        ["fatigue", "Слабость", "body", "energy"],
        ["tired_always", "Постоянно устаю", "body", "energy"],
        ["weak_after_night", "Утром разбитость", "body", "energy"],
        ["weight_up", "Вес вырос", "body", "energy"],
        ["weight_down", "Весу стало меньше", "body", "energy"],
        ["thirst", "Постоянная жажда", "body", "energy"],
        ["appetite_gone", "Пропал аппетит", "body", "energy"],
        ["appetite_up", "Ем больше обычного", "body", "energy"],
        ["urinate_kidney", "Мочусь ночью по несколько раз", "body", "energy"],
        ["sugar_hint", "Сладкое тянет", "body", "energy"],
        ["sun_long", "Долго был на солнце", "body", "energy"],
        ["cold_long", "Долго был на холоде", "body", "energy"],
        ["hot_water_drink", "Пью мало воды", "body", "energy"],
        ["pale", "Бледный вид", "body", "energy"],
        ["cold_hands", "Мёрзнут руки и ноги", "body", "energy"],
        ["hair_dry", "Сухие волосы и ногти", "body", "energy"],
        ["heart_slow", "Пульс ниже 60", "body", "energy"],
        ["swollen_face", "Отекло лицо", "body", "energy"],
        ["hot_flashes", "Приливы жара", "body", "energy"],
        ["cold_intolerant", "Мёрзну в тепле", "body", "energy"],
        ["sudden_hunger", "Внезапно голоден", "body", "energy"],
        ["eat_one_time", "Ем один раз в день", "body", "energy"],
        ["stridor_note", "Дышу с трудом по ночам", "body", "energy"],
        ["snore", "Громко храплю", "body", "energy"],
        ["drowsy_day", "Клонит в сон днём", "body", "energy"],
        ["sleep_insomnia", "Плохо засыпаю", "body", "energy"],
        ["wake_early", "Просыпаюсь ночью", "body", "energy"],
        ["period_pain_sym", "Болит перед месячными", "body", "uro"],
        ["period_irregular", "Месячные нерегулярные", "body", "uro"],
        ["pregnancy_possible", "Возможна беременность", "body", "uro"],
        ["burn_skin", "Кожа обожжена", "body", "skin"],
        ["heat_room", "Был в душном помещении", "body", "energy"],
        ["low_mood", "Плохое настроение", "mind", "mood"],
        ["apathy", "Апатия, ничего не хочется", "mind", "mood"],
        ["anhedonia", "Ничего не радует", "mind", "mood"],
        ["emptiness", "Чувство пустоты", "mind", "mood"],
        ["tearful", "Хочется плакать", "mind", "mood"],
        ["hopeless", "Всё кажется безнадёжным", "mind", "mood"],
        ["mood_swings", "Резкие перепады настроения", "mind", "mood"],
        ["irritable", "Раздражительность", "mind", "mood"],
        ["anger_burst", "Вспышки гнева", "mind", "mood"],
        ["alarm_morning", "Плохо утром", "mind", "mood"],
        ["alarm_evening", "Вечером хуже", "mind", "mood"],
        ["energy_wave", "То подъём, то провал", "mind", "mood"],
        ["months_low_mood", "Плохо больше двух недель", "mind", "mood"],
        ["mood_after_loss", "Плохо после потери", "mind", "mood"],
        ["change_adapt", "Плохо после перемен в жизни", "mind", "mood"],
        ["anxiety", "Тревога", "mind", "anx"],
        ["panic_attack", "Панические эпизоды", "mind", "anx"],
        ["fear_const", "Постоянный страх", "mind", "anx"],
        ["fear_social", "Страшно среди людей", "mind", "anx"],
        ["health_fear", "Страх за здоровье", "mind", "anx"],
        ["obsessive", "Навязчивые мысли", "mind", "anx"],
        ["rituals", "Навязчивые действия", "mind", "anx"],
        ["affects_work", "Мешает работать или учиться", "mind", "anx"],
        ["somatic_lot", "Часто болит тело без причины", "mind", "anx"],
        ["fear_alone", "Страшно остаться одному", "mind", "anx"],
        ["attention_down", "Трудно сосредоточиться", "mind", "anx"],
        ["decide_hard", "Трудно решать", "mind", "anx"],
        ["tension_body", "Напряжение в теле", "mind", "anx"],
        ["bad_forecast", "Жду плохого", "mind", "anx"],
        ["burnout", "Выгорание", "mind", "emo"],
        ["putting_off", "Откладываю дела", "mind", "emo"],
        ["lonely", "Одиночество", "mind", "emo"],
        ["withdrawn", "Скрываюсь от людей", "mind", "emo"],
        ["flashbacks", "Вспышки воспоминаний", "mind", "emo"],
        ["nightmares", "Кошмары", "mind", "emo"],
        ["guilt", "Чувство вины", "mind", "emo"],
        ["self_criticism", "Ругаю себя", "mind", "emo"],
        ["help_new", "Нужно начать заново", "mind", "emo"],
        ["overeating", "Заедаю переживания", "mind", "emo"],
        ["stress_crying", "Слёзы без повода", "mind", "emo"],
        ["restrict_eating", "Строго ограничиваю еду", "mind", "emo"],
        ["binge", "Приступы переедания", "mind", "emo"],
        ["body_bad", "Неприязнь к своему телу", "mind", "emo"],
        ["dependence", "Зависимость от чужого мнения", "mind", "emo"],
        ["hobby_lost", "Бросил любимые занятия", "mind", "emo"],
        ["self_harm", "Мысли о самоповреждении", "mind", "emo", 1],
        ["suicidal", "Мысли о суициде", "mind", "emo", 1],
        ["death_wish", "Хочу исчезнуть", "mind", "emo", 1],
        ["alcohol_hint", "Пью алкоголь", "mind", "emo"],
        ["smoking_hint", "Курю или вейп", "mind", "emo"],
        ["gaming_hint", "Игры занимают всё время", "mind", "emo"],
        ["stress_hint", "В жизни много стресса", "mind", "emo"],
        ["load_high", "Постоянные перегрузки", "mind", "emo"],
        ["sleep_bad", "Плохо сплю", "mind", "emo"],
        ["stomach_psy", "Живот болит от волнения", "mind", "emo"],
        ["heart_psy", "Сердце колотится от волнения", "mind", "emo"],
        ["body_stress", "Тело реагирует на стресс", "mind", "emo"],
        ["cravings_missing", "Тянет к спиртному", "mind", "emo"],
        ["nicotine_missing", "Трудно без сигареты", "mind", "emo"],
        ["control_bad", "Не могу бросить привычку", "mind", "emo"],
        ["substance_morning", "Утром надо выпить", "mind", "emo"],
        ["gaming_control", "Не могу остановить игру", "mind", "emo"],
        ["work_everything", "Работа заполнила всё", "mind", "emo"],
        ["achievement_none", "Ничего не радует от работы", "mind", "emo"],
        ["exhausted", "Опустошённость", "mind", "emo"],
        ["fear_court", "Страх чужих ошибок", "mind", "emo"],
        ["people_use", "Использую других", "mind", "emo"],
        ["control_people", "Хочу контролировать близких", "mind", "emo"],
        ["forget_things", "Забываю мелочи", "mind", "emo"],
        ["start_trouble", "Трудно начать дело", "mind", "emo"],
        ["prone_chaos", "Жизнь в хаосе", "mind", "emo"],
        ["appetite_psy_gone", "Аппетит пропал после стресса", "mind", "emo"],
        ["elevated_energy", "Нет потребности в сне", "mind", "emo"],
        ["spend_money", "Трачу больше обычного", "mind", "emo"],
        ["sleep_short", "Сплю 3–4 часа", "mind", "emo"],
        ["interest_new", "Много новых идей", "mind", "emo"],
        ["suicide_plan", "Есть план суицида", "mind", "emo", 1]

        );
    })(window.__H2_SYMPTOM_ROWS);
    var SYM_BY_ID = {};
    var DANGER_IDS = {};
/**
 * ЧАСТЬ 1: каталог симптомов для новой вкладки «Здоровье».
 * Собирается в момент использования (уже внутри IIFE, где есть esc/arrOf/normSearch).
 * Симптом: { id, name, sys: "body"|"mind", group, danger? }
 */
    var SYMPTOMS = [];

    function addSym(id, name, sys, group, danger) {
        if (!SID_RE.test(id)) return;
        if (SYM_BY_ID[id]) return;
        var s = { id: id, name: name, sys: sys, group: group };
        if (danger) s.danger = true;
        SYMPTOMS.push(s);
        SYM_BY_ID[id] = s;
        if (danger) DANGER_IDS[id] = true;
    }

    /* Тело: температура, голова, нервы, дыхание, сердце, живот, туалет, опора, кожа, силы. */
    
    function buildSymptoms() {
        var __rows = window.__H2_SYMPTOM_ROWS || [];
        var i, r;
        for (i = 0; i < __rows.length; i++) {
            r = __rows[i];
            if (!r || !r.length) continue;
            addSym(r[0], r[1], r[2], r[3], r[4]);
        }
addSym("fever", "Температура", "body", "temp");
    addSym("subfebrile", "Температура 37–38", "body", "temp");
    addSym("fever_high", "Температура выше 39", "body", "temp", true);
    addSym("chills", "Озноб", "body", "temp");
    addSym("sweating", "Потливость", "body", "temp");

    addSym("headache", "Болит голова", "body", "head");
    addSym("head_throbbing", "Пульсирующая боль в голове", "body", "head");
    addSym("head_one_side", "Боль с одной стороны головы", "body", "head");
    addSym("head_pressure", "Голова как в тисках", "body", "head");
    addSym("thunder_head", "Внезапная очень сильная боль", "body", "head", true);
    addSym("neck_stiff", "Не согнуть шею", "body", "head", true);
    addSym("vision_blur", "Мутнеет в глазах", "body", "head");
    addSym("light_hurts", "Свет бьёт по глазам", "body", "head");
    addSym("sound_hurts", "Звуки раздражают", "body", "head");

    addSym("dizziness", "Головокружение", "body", "neuro");
    addSym("vertigo_episode", "Всё вращается", "body", "neuro");
    addSym("faint", "Была потеря сознания", "body", "neuro", true);
    addSym("unconscious", "Сознание спутано", "body", "neuro", true);
    addSym("seizure", "Был приступ с судорогами", "body", "neuro", true);
    addSym("face_droop", "Перекос лица", "body", "neuro", true);
    addSym("speech_loss", "Плохо говорит", "body", "neuro", true);
    addSym("weak_side", "Слабость в руке или ноге", "body", "neuro", true);
    addSym("numb_limb", "Онемение рук или ног", "body", "neuro");
    addSym("tingling", "Покалывание в пальцах", "body", "neuro");
    addSym("tremor", "Дрожат руки", "body", "neuro");
    addSym("memory", "Провалы в памяти", "body", "neuro");
    addSym("restless_legs", "Ноги не сидят на месте", "body", "neuro");

    addSym("cough", "Кашель", "body", "resp");
    addSym("cough_dry", "Кашель сухой", "body", "resp");
    addSym("cough_wet", "Кашель с мокротой", "body", "resp");
    addSym("runny_nose", "Насморк", "body", "resp");
    addSym("stuffed_nose", "Не дышу носом", "body", "resp");
    addSym("sneeze", "Чихание", "body", "resp");
    addSym("sore_throat", "Болит горло", "body", "resp");
    addSym("swallow_hard", "Больно глотать", "body", "resp");
    addSym("hoarse", "Голос осип", "body", "resp");
    addSym("dyspnea", "Одышка при нагрузке", "body", "resp");
    addSym("dyspnea_rest", "Одышка в покое", "body", "resp", true);
    addSym("wheezing", "Свист в груди", "body", "resp");
    addSym("chest_tight", "Грудь сжимает", "body", "resp");
    addSym("sinus_pain", "Давит в пазухах", "body", "resp");
    addSym("ear_pain", "Болит ухо", "body", "resp");
    addSym("ear_discharge", "Течёт из уха", "body", "resp");
    addSym("tinnitus", "Шумит в ушах", "body", "resp");
    addSym("face_swelling", "Опухает лицо", "body", "resp");
    addSym("blood_spit", "Кровь в мокроте", "body", "resp", true);
    addSym("loss_taste_smell", "Пропали вкус и запах", "body", "resp");

    addSym("chest_pain", "Боль в груди", "body", "cardio", true);
    addSym("chest_pressure", "Давит за грудиной", "body", "cardio", true);
    addSym("chest_pain_left", "Боль отдаёт в левую руку", "body", "cardio", true);
    addSym("cold_sweat", "Холодный липкий пот", "body", "cardio", true);
    addSym("palpitations", "Сердце колотится", "body", "cardio");
    addSym("fast_pulse", "Пульс частый", "body", "cardio");
    addSym("bp_high", "Давление выше 140/90", "body", "cardio");
    addSym("bp_low", "Давление ниже 100/60", "body", "cardio");
    addSym("swollen_legs", "Отекают ноги", "body", "cardio");
    addSym("face_flush", "Приливы жара", "body", "cardio");

    addSym("nausea", "Тошнота", "body", "gi");
    addSym("vomit", "Рвота", "body", "gi");
    addSym("belly_ache", "Болит живот", "body", "gi");
    addSym("belly_upper", "Боль в верхней части живота", "body", "gi");
    addSym("belly_right", "Боль справа в животе", "body", "gi");
    addSym("belly_right_low", "Боль справа внизу живота", "body", "gi");
    addSym("heartburn", "Изжога", "body", "gi");
    addSym("sour_taste", "Кислый привкус", "body", "gi");
    addSym("belching", "Отрыжка", "body", "gi");
    addSym("diarrhea", "Понос", "body", "gi");
    addSym("constipation", "Запор", "body", "gi");
    addSym("bloating", "Вздутие", "body", "gi");
    addSym("blood_stool", "Кровь в стуле", "body", "gi", true);
    addSym("black_stool", "Чёрный стул", "body", "gi", true);
    addSym("hemorrhoid", "Боль в заднем проходе", "body", "gi");

    addSym("pain_urine", "Боль при мочеиспускании", "body", "uro");
    addSym("freq_urine", "Часто в туалет по-маленькому", "body", "uro");
    addSym("no_urine", "Давно не было мочи", "body", "uro", true);
    addSym("blood_urine", "Кровь в моче", "body", "uro", true);
    addSym("dark_urine", "Тёмная моча", "body", "uro");
    addSym("flank_pain", "Болит бок или поясница", "body", "uro");
    addSym("discharge", "Выделения", "body", "uro");
    addSym("period_pain", "Сильно болит живот при месячных", "body", "uro");
    addSym("period_missed", "Месячные не пришли", "body", "uro");
    addSym("hot_flashes", "Приливы", "body", "uro");

    addSym("back_pain", "Болит спина", "body", "skel");
    addSym("lumbar_pain", "Простреливает поясницу", "body", "skel");
    addSym("neck_pain", "Болит шея", "body", "skel");
    addSym("joint_pain", "Ноют суставы", "body", "skel");
    addSym("joint_swell", "Сустав опух", "body", "skel");
    addSym("joint_hot", "Сустав горячий и красный", "body", "skel");
    addSym("big_toe", "Болит большой палец ноги", "body", "skel");
    addSym("muscle_pain", "Ломота в мышцах", "body", "skel");
    addSym("stiff_bones", "Не разогнуться", "body", "skel");
    addSym("injury", "Была травма", "body", "skel");

    addSym("rash", "Сыпь", "body", "skin");
    addSym("itching", "Чешется", "body", "skin");
    addSym("dry_skin", "Кожа сухая", "body", "skin");
    addSym("hair_loss", "Выпадают волосы", "body", "skin");
    addSym("eye_red", "Красный глаз", "body", "skin");
    addSym("eye_discharge", "Гноится глаз", "body", "skin");
    addSym("eye_lid_bump", "Ячмень на веке", "body", "skin");
    addSym("tooth_pain", "Болит зуб", "body", "skin");
    addSym("gums_blood", "Кровят дёсны", "body", "skin");

    addSym("fatigue", "Быстро устаю", "body", "energy");
    addSym("weakness", "Слабость", "body", "energy");
    addSym("chronic_fatigue", "Усталость не проходит", "body", "energy");
    addSym("thirst", "Сильная жажда", "body", "energy");
    addSym("appetite_lost", "Нет аппетита", "body", "energy");
    addSym("weight_loss", "Похудел без причины", "body", "energy");
    addSym("weight_gain", "Набрал вес без причины", "body", "energy");
    addSym("pale_skin", "Бледная кожа", "body", "energy");
    addSym("cold_hands", "Мёрзнут руки и ноги", "body", "energy");
    addSym("cold_intolerance", "Всё время холодно", "body", "energy");
    addSym("slow_heal", "Долго заживают раны", "body", "energy");
    addSym("sudden_hunger", "Внезапный голод и дрожь", "body", "energy");
    addSym("sweat_night", "Ночью пробивает пот", "body", "energy");

    /* Психика: настроение, тревога, эмоции, сон, еда. */
    addSym("low_mood", "Тоскливо, плохое настроение", "mind", "mood");
    addSym("apathy", "Апатия, ничего не хочется", "mind", "mood");
    addSym("anhedonia", "Ничего не радует", "mind", "mood");
    addSym("no_interest", "Пропал интерес к делам", "mind", "mood");
    addSym("emptiness", "Внутри пусто", "mind", "mood");
    addSym("meaningless", "Всё кажется бессмысленным", "mind", "mood");
    addSym("hopelessness", "Нет надежды, что станет лучше", "mind", "mood");
    addSym("tearful", "Плаксивость", "mind", "mood");
    addSym("mood_swings", "Эмоциональные качели", "mind", "mood");
    addSym("irritability", "Всё раздражает", "mind", "mood");
    addSym("anger", "Вспышки гнева", "mind", "mood");
    addSym("guilt", "Чувство вины", "mind", "mood");
    addSym("shame", "Стыд", "mind", "mood");
    addSym("mood_high", "Небывалое воодушевление", "mind", "mood");

    addSym("anxiety", "Тревога, напряжение", "mind", "anx");
    addSym("panic", "Были приступы паники", "mind", "anx");
    addSym("fear", "Постоянный страх", "mind", "anx");
    addSym("social_fear", "Страшно в компании людей", "mind", "anx");
    addSym("health_anxiety", "Постоянно проверяю здоровье", "mind", "anx");
    addSym("obsessive_thoughts", "Навязчивые мысли", "mind", "anx");
    addSym("rumination", "Кручу мысли по кругу", "mind", "anx");
    addSym("rituals", "Обязательные ритуалы", "mind", "anx");
    addSym("tension", "Тело как натянутая струна", "mind", "anx");

    addSym("concentration", "Не могу сосредоточиться", "mind", "emo");
    addSym("indecision", "Не могу решить простое", "mind", "emo");
    addSym("slow_mind", "Мысли тормозят", "mind", "emo");
    addSym("burnout", "Выгорание", "mind", "emo");
    addSym("procrastination", "Откладываю всё до последнего", "mind", "emo");
    addSym("loneliness", "Одиночество", "mind", "emo");
    addSym("isolation", "Не хочу ни с кем общаться", "mind", "emo");
    addSym("flashbacks", "Возвращаются тяжёлые воспоминания", "mind", "emo");
    addSym("nightmares", "Кошмары", "mind", "emo");
    addSym("cravings", "Тянет к алкоголю, сигаретам или играм", "mind", "emo");

    addSym("insomnia", "Не могу уснуть", "mind", "sleep");
    addSym("early_wake", "Просыпаюсь в 4–5 утра", "mind", "sleep");
    addSym("day_sleepy", "Днём вырубает", "mind", "sleep");
    addSym("snore", "Храплю", "mind", "sleep");
    addSym("night_breath_stop", "Останавливается дыхание во сне", "mind", "sleep");
    addSym("not_rested", "Сплю, но не отдыхаю", "mind", "sleep");

    addSym("binge", "Приступы переедания", "mind", "eat");
    addSym("strict_eating", "Ем очень мало и боюсь набрать", "mind", "eat");
    addSym("body_hate", "Ненавижу своё тело", "mind", "eat");

    /* Особые: само- и суицидальные мысли. Показываются отдельно, с телефонами. */
    addSym("self_harm", "Мысли о самоповреждении", "mind", "emo", true);
    addSym("suicidal", "Не хочу жить", "mind", "emo", true);

    /* Уточняющие признаки, используемые базой состояний. */
    addSym("urticaria", "Волдыри как от крапивы", "body", "skin");
    addSym("herpes_lips", "Пузырьки на губах", "body", "skin");
    addSym("fungus_skin", "Шелушение между пальцами", "body", "skin");
    addSym("eczema_skin", "Зудящие сухие пятна", "body", "skin");
    addSym("confusion", "Спутанное сознание", "body", "neuro", true);

    /* Группы для сетки выбора: порядок как на экране. */
    
    }

var GROUPS = [
        { id: "temp", label: "ТЕМПЕРАТУРА" },
        { id: "head", label: "ГОЛОВА" },
        { id: "neuro", label: "НЕРВЫ" },
        { id: "resp", label: "ДЫХАНИЕ" },
        { id: "cardio", label: "СЕРДЦЕ" },
        { id: "gi", label: "ЖИВОТ" },
        { id: "uro", label: "ТУАЛЕТ" },
        { id: "skel", label: "СПИНА И СУСТАВЫ" },
        { id: "skin", label: "КОЖА И ГЛАЗА" },
        { id: "energy", label: "СИЛЫ" },
        { id: "sleep", label: "СОН" },
        { id: "mood", label: "НАСТРОЕНИЕ" },
        { id: "anx", label: "ТРЕВОГА" },
        { id: "emo", label: "ЭМОЦИИ" },
        { id: "eat", label: "ЕДА" }
    ];
    var GROUP_LABEL = {};
    for (var gi = 0; gi < GROUPS.length; gi++) GROUP_LABEL[GROUPS[gi].id] = GROUPS[gi].label;

    var FLAGS = [
        { id: "start", label: "Сначала почувствовал" },
        { id: "worse", label: "Ухудшилось" },
        { id: "stop", label: "Проходит" }
    ];
    var DURATIONS = [
        { id: "d1", label: "сегодня", mult: 0.7 },
        { id: "d3", label: "2–3 дня", mult: 0.85 },
        { id: "w1", label: "неделя", mult: 1.0 },
        { id: "w4", label: "2–4 недели", mult: 1.25 },
        { id: "m3", label: "больше месяца", mult: 1.4 }
    ];
    var DUR_MULT = {};
    for (var di = 0; di < DURATIONS.length; di++) DUR_MULT[DURATIONS[di].id] = DURATIONS[di].mult;

/**
 * ЧАСТЬ 2: утилиты, состояние, сводка журнала.
 */
    var STATE_VERSION = 1;
    var MAX_RECORDS = 400;
    var MAX_MEMO = 500;
    var MAX_ITEMS = 24;
    var MAX_COACH_TASKS = 60;
    var MAX_COACH_TITLE = 160;
    var MAX_SESSIONS_SHOWN = 40;
    var CHART_WEEKS = 6;
    var CHART_INT = 12;
    var WINDOW_DAYS = 30;
    var RULE_WINDOW_DAYS = 30;
    var MIN_RECORDS = 3;
    var DAY_MS = 86400000;

    var ID_RE = /^[A-Za-z0-9_-]{1,40}$/;
    var SID_RE = /^[a-z][a-z0-9_]{1,40}$/;
    var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

    var SYSTEM = { BODY: "body", MIND: "mind" };
    var ACTION = {
        EMERGENCY: { id: "emergency", label: "СРОЧНО К ВРАЧУ", rank: 3, css: "h2-act-emergency" },
        DOCTOR: { id: "doctor", label: "ЗАПИСАТЬСЯ К ВРАЧУ", rank: 2, css: "h2-act-doctor" },
        HOME: { id: "home", label: "НАБЛЮДАТЬ ДОМА", rank: 1, css: "h2-act-home" }
    };

    function confidenceWord(score) {
        var n = num(score, 0);
        if (n >= 80) return "очень похоже";
        if (n >= 60) return "вероятно";
        if (n >= 40) return "возможно";
        return "есть основания провериться";
    }

    function localEsc(s) {
        return String(s == null ? "" : s)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function esc(s) {
        try {
            if (typeof window.escHtml === "function") return window.escHtml(s);
        } catch (e) { /* падать из-за чужого хелпера нельзя */ }
        return localEsc(s);
    }

    function num(v, dflt) {
        var n = typeof v === "number" ? v : parseFloat(String(v == null ? "" : v).replace(",", "."));
        return isFinite(n) ? n : (dflt == null ? 0 : dflt);
    }

    function clamp(n, min, max) {
        n = num(n, min);
        if (n < min) n = min;
        if (n > max) n = max;
        return n;
    }

    function intClamp(v, min, max, dflt) {
        var n = Math.round(num(v, dflt == null ? min : dflt));
        if (!isFinite(n)) n = min;
        if (n < min) n = min;
        if (n > max) n = max;
        return n;
    }

    function txt(s, max) {
        var v = String(s == null ? "" : s).replace(/\s+/g, " ").trim();
        if (max && v.length > max) v = v.slice(0, max);
        return v;
    }

    function arrOf(v) {
        return Array.isArray(v) ? v : [];
    }

    function objOf(v) {
        return v && typeof v === "object" && !Array.isArray(v) ? v : {};
    }

    function normSearch(s) {
        var v = String(s == null ? "" : s).toLowerCase().replace(/ё/g, "е");
        return v.replace(/\s+/g, " ").trim();
    }

    function now() {
        try { return new Date().toISOString(); } catch (e) { return ""; }
    }

    function pad2(n) {
        n = intClamp(n, 0, 99, 0);
        return n < 10 ? "0" + n : String(n);
    }

    function dateKey(d) {
        return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
    }

    function dayNum(dateStr) {
        if (!DATE_RE.test(String(dateStr || ""))) return null;
        var p = String(dateStr).split("-");
        var t = Date.UTC(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
        return isFinite(t) ? Math.floor(t / DAY_MS) : null;
    }

    function addDays(dateStr, n) {
        var dn = dayNum(dateStr);
        if (dn === null) return dateStr;
        var d = new Date((dn + num(n, 0)) * DAY_MS);
        return dateKey(d);
    }

    function daysBetween(a, b) {
        var x = dayNum(a), y = dayNum(b);
        if (x === null || y === null) return 0;
        return x - y;
    }

    function todayStr() {
        try { return dateKey(new Date()); } catch (e) { return "1970-01-01"; }
    }

    var MONTHS_RU = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];

    function fmtDay(dateStr) {
        var p = String(dateStr || "").split("-");
        if (p.length !== 3) return String(dateStr || "");
        var m = intClamp(parseInt(p[1], 10), 1, 12, 1);
        return parseInt(p[2], 10) + " " + MONTHS_RU[m - 1];
    }

    function pluralRu(n, one, few, many) {
        var v = Math.abs(Math.round(num(n, 0)));
        var m10 = v % 10, m100 = v % 100;
        if (m100 >= 11 && m100 <= 14) return many;
        if (m10 === 1) return one;
        if (m10 >= 2 && m10 <= 4) return few;
        return many;
    }

    function symName(sid) {
        var ids = String(sid || "");
        if (SYM_BY_ID[ids]) return SYM_BY_ID[ids].name;
        if (KB_SYMPTOM_BY_ID[ids]) return KB_SYMPTOM_BY_ID[ids].name;
        return ids;
    }

    function isDangerSym(sid) {
        return !!DANGER_IDS[String(sid || "")];
    }

    function readRoot() {
        try { return window.state; } catch (e) { return null; }
    }

    function makeId(prefix) {
        var p = String(prefix || "x").replace(/[^A-Za-z0-9_-]/g, "");
        if (!p) p = "x";
        var t = Date.now() % 100000000;
        var r = Math.floor(Math.random() * 1679616).toString(36);
        return (p + t.toString(36) + r).slice(0, 40);
    }

    function normItem(raw) {
        var o = objOf(raw);
        var sid = String(o.sid || "");
        if (!SID_RE.test(sid) || !SYM_BY_ID[sid]) return null;
        var it = {
            sid: sid,
            level: intClamp(o.level, 1, 5, 3),
            duration: DUR_MULT[o.duration] ? o.duration : "d1",
            flag: ""
        };
        if (o.flag === "start" || o.flag === "worse" || o.flag === "stop") it.flag = o.flag;
        return it;
    }

    function normRecord(raw) {
        var o = objOf(raw);
        var date = String(o.date || "");
        if (!DATE_RE.test(date)) return null;
        var items = [], src = arrOf(o.items), i;
        for (i = 0; i < src.length && items.length < MAX_ITEMS; i++) {
            var it = normItem(src[i]);
            if (it) items.push(it);
        }
        if (!items.length) return null;
        var id = String(o.id || "");
        if (!ID_RE.test(id)) id = makeId("s");
        var tmp = null;
        if (o.temp != null && o.temp !== "") {
            var t = num(o.temp, null);
            if (t !== null && t >= 30 && t <= 45) tmp = Math.round(t * 10) / 10;
        }
        return {
            id: id,
            date: date,
            items: items,
            memo: txt(o.memo, MAX_MEMO),
            temp: tmp,
            at: String(o.at || now())
        };
    }

    function normCoachTask(raw) {
        var o = objOf(raw);
        var title = txt(o.title, MAX_COACH_TITLE);
        if (!title) return null;
        var id = String(o.id || "");
        if (!ID_RE.test(id)) id = makeId("c");
        var rule = String(o.rule || "");
        if (!ID_RE.test(rule)) rule = "";
        var date = String(o.date || "");
        if (!DATE_RE.test(date)) date = todayStr();
        return { id: id, title: title, date: date, rule: rule, done: o.done === true, at: String(o.at || now()) };
    }

    function normalizeState(v) {
        var out = { v: STATE_VERSION, symptoms: [], coachTasks: [], firstSeen: "" };
        if (!v || typeof v !== "object" || Array.isArray(v)) return out;
        var recs = arrOf(v.symptoms), i;
        for (i = 0; i < recs.length && out.symptoms.length < MAX_RECORDS; i++) {
            var r = normRecord(recs[i]);
            if (r) out.symptoms.push(r);
        }
        out.symptoms.sort(function (a, b) {
            if (a.date === b.date) return String(b.at).localeCompare(String(a.at));
            return String(b.date).localeCompare(String(a.date));
        });
        var tasks = arrOf(v.coachTasks);
        for (i = 0; i < tasks.length && out.coachTasks.length < MAX_COACH_TASKS; i++) {
            var t = normCoachTask(tasks[i]);
            if (t) out.coachTasks.push(t);
        }
        var fs = String(v.firstSeen || "");
        if (DATE_RE.test(fs)) out.firstSeen = fs;
        else if (out.symptoms.length) out.firstSeen = out.symptoms[out.symptoms.length - 1].date;
        return out;
    }

    function getState() {
        var root = readRoot();
        if (!root || typeof root !== "object") return normalizeState(null);
        var mods = objOf(root.modules);
        return normalizeState(mods.health2);
    }

    function saveState(st) {
        try {
            var root = readRoot();
            if (root && typeof root === "object") {
                root.modules = objOf(root.modules);
                root.modules.health2 = st;
            }
            if (typeof window.saveState === "function") { window.saveState(); return true; }
        } catch (e) { /* ниже пробуем локально */ }
        return saveStateLocal(st);
    }

    function saveStateLocal(st) {
        try {
            var root = readRoot();
            var data = root && typeof root === "object" ? root : { modules: {} };
            data.modules = objOf(data.modules);
            data.modules.health2 = st;
            if (typeof window.localStorage === "object" && window.localStorage && typeof window.localStorage.setItem === "function") {
                window.localStorage.setItem("axiom_state", JSON.stringify(data));
                window.localStorage.setItem("AXIOM_STATE", JSON.stringify(data));
                return true;
            }
        } catch (e) { /* сохранять некуда — не ломаем экран */ }
        return false;
    }

    function commit(st) {
        var saved = normalizeState({ symptoms: st.symptoms, coachTasks: st.coachTasks, firstSeen: st.firstSeen });
        saveState(saved);
        return saved;
    }

    function windowFrom(records, days) {
        var d = intClamp(days, 1, 3650, WINDOW_DAYS);
        var edge = parseInt(String(todayStr()).replace(/-/g, ""), 10);
        var from = addDays(todayStr(), -(d - 1));
        var out = [], i;
        for (i = 0; i < records.length; i++) {
            if (daysBetween(todayStr(), records[i].date) >= 0 && daysBetween(todayStr(), records[i].date) < d) out.push(records[i]);
        }
        return out;
    }

    function buildSummary(records) {
        var scope = windowFrom(records, WINDOW_DAYS);
        var map = {}, order = [], i, j;
        for (i = 0; i < scope.length; i++) {
            var r = scope[i];
            for (j = 0; j < r.items.length; j++) {
                var it = r.items[j];
                if (!map[it.sid]) {
                    map[it.sid] = { sid: it.sid, days: 0, maxLevel: 0, sumLevel: 0, avgLevel: 0, firstDate: r.date, lastDate: r.date, dates: {} };
                    order.push(it.sid);
                }
                var e = map[it.sid];
                if (!e.dates[r.date]) { e.dates[r.date] = 1; e.days++; }
                if (it.level > e.maxLevel) e.maxLevel = it.level;
                if (it.level > (e.levelOn && e.levelOn[r.date] ? e.levelOn[r.date] : 0)) {
                    e.levelOn = e.levelOn || {};
                    e.levelOn[r.date] = it.level;
                }
                if (r.date < e.firstDate) e.firstDate = r.date;
                if (r.date > e.lastDate) e.lastDate = r.date;
            }
        }
        var list = [];
        for (i = 0; i < order.length; i++) {
            var it2 = map[order[i]], sum = 0, key;
            for (key in it2.levelOn) if (Object.prototype.hasOwnProperty.call(it2.levelOn, key)) sum += it2.levelOn[key];
            it2.sumLevel = sum;
            it2.avgLevel = it2.days ? Math.round((sum / it2.days) * 10) / 10 : 0;
            delete it2.levelOn;
            list.push(it2);
        }
        list.sort(function (a, b) {
            if (b.days !== a.days) return b.days - a.days;
            return b.sumLevel - a.sumLevel;
        });
        var repeated = [];
        for (i = 0; i < list.length; i++) if (list[i].days >= 3) repeated.push(list[i]);
        return {
            days: WINDOW_DAYS,
            records: scope.length,
            totalRecords: records.length,
            symptoms: list,
            repeated: repeated
        };
    }

    function maxConsecutiveDays(records, matchFn) {
        var days = {}, i, j;
        for (i = 0; i < records.length; i++) {
            var r = records[i], hit = false;
            for (j = 0; j < r.items.length; j++) if (matchFn(r.items[j].sid, r)) { hit = true; break; }
            if (hit) days[r.date] = 1;
        }
        var best = 0, cur = 0, k;
        for (k = 0; k < 400; k++) {
            var d = addDays(todayStr(), -k);
            if (days[d]) { cur++; if (cur > best) best = cur; }
            else { if (cur > 0 && k > 0) break; cur = 0; }
        }
        return best;
    }

    function lastNDates(n) {
        var out = [];
        for (var k = 0; k < intClamp(n, 1, 60, 7); k++) out.push(addDays(todayStr(), -k));
        return out;
    }

    function weeklyCounts(records) {
        var out = [], w;
        for (w = CHART_WEEKS - 1; w >= 0; w--) {
            var from = -(w * 7 + 6), to = -(w * 7);
            var cnt = 0;
            for (var i = 0; i < records.length; i++) {
                var diff = daysBetween(todayStr(), records[i].date);
                if (diff >= from && diff <= to) cnt++;
            }
            out.push({ label: w === 0 ? "тек" : "-" + w + "н", count: cnt });
        }
        return out;
    }

/**
 * ЧАСТЬ 3: правила анализа журнала (RULES) и справочник врачей.
 * Правило: { id, sys, title, core, extra, doctor, minDays, minScore, steps, note, danger?, forceEmergency? }
 */
    var RULES = [];

    function addRule(core, extra, doctor, minDays, minScore, steps, note) {
        RULES.push({ id: core[0], sys: "body", title: core[1], core: core.slice(2), extra: extra, doctor: doctor, minDays: minDays, minScore: minScore, steps: steps, note: note || "" });
    }

    addRule(["orrvi", "Похоже на ОРВИ", "fever", "cough", "runny_nose", "sore_throat"], ["headache", "fatigue", "chills"], "терапевт", 1, 30,
        ["Пейте тёплое — воду, морс, чай", "Сбивайте температуру только выше 38,5 и если она плохо переносится", "Отдых и сон важнее таблеток", "Если через 3–5 дней не лучше — к врачу"],
        "Простуда — это вирус: антибиотики без врача не нужны.");
    addRule(["gastritis", "Похоже на гастрит", "heartburn", "belly_upper", "nausea"], ["sour_taste", "belching", "appetite_lost"], "гастроэнтеролог", 7, 28,
        ["Ешьте чаще, но меньшими порциями", "Уберите острое, жирное, кислое и алкоголь", "Не ложитесь сразу после еды", "Если боль держится больше двух недель — к гастроэнтерологу"],
        "Антациды без назначения врача — только коротким курсом.");
    addRule(["ibs", "Похоже на раздражённый кишечник", "belly_ache", "bloating", "diarrhea"], ["constipation", "anxiety", "tension"], "гастроэнтеролог", 14, 26,
        ["Пищевой дневник: что и когда ели", "Регулярный приём пищи в одно время", "Спокойные прогулки после еды", "К врачу, если в стуле кровь или вес падает"],
        "СРК часто связан со стрессом, а не с язвой.");
    addRule(["migraine", "Похоже на мигрень", "headache", "head_one_side", "head_throbbing"], ["light_hurts", "nausea", "sound_hurts"], "невролог", 5, 30,
        ["Тёмная тихая комната", "Вода и холод на лоб", "Записывайте, что было перед приступом", "К неврологу, если приступы чаще 4 раз в месяц"],
        "Обезболивающее принимают в первые 30 минут приступа.");
    addRule(["tension_headache", "Похоже на головную боль напряжения", "headache", "head_pressure", "tension"], ["neck_pain", "work_pc", "stress"], "терапевт", 5, 22,
        ["Перерыв у экрана каждые 40 минут", "Разминка шеи и плеч", "Вода и сон по расписанию", "Если боль усиливается от врача-невролога"],
        "При такой боли важно двигаться, а не лежать весь день.");
    addRule(["vertigo", "Похоже на головокружение от вестибулярного расстройства", "dizziness", "vertigo_episode"], ["nausea", "tinnitus", "ear_pain"], "невролог", 2, 20,
        ["Не вставайте резко, держитесь за опору", "Вода и еда понемногу", "Не ездите за рулём во время эпизода", "К неврологу или ЛОРу, если повторяется"],
        "При головокружении с речью или слабостью — сразу 112.");
    addRule(["anemia", "Похоже на малокровие", "fatigue", "pale_skin", "dizziness"], ["cold_hands", "hair_loss", "chronic_fatigue", "bp_low"], "терапевт", 14, 24,
        ["Сдать кровь на гемоглобин и ферритин", "В рацион: мясо, печень, гречка, зелень", "Не пейте чай сразу после еды", "К терапевту за анализом"],
        "Малокровие нельзя лечить одним железом без анализа.");
    addRule(["hypothyroid", "Похоже на снижение щитовидки", "fatigue", "cold_intolerance", "weight_gain"], ["hair_loss", "dry_skin", "slow_mind", "not_rested"], "эндокринолог", 21, 22,
        ["Сдать ТТГ и Т4 свободный", "Не начинать гормоны без врача", "Записывайте сон и вес", "К эндокринологу"],
        "Анализ крови делают утром натощак.");
    addRule(["hyperthyroid", "Похоже на повышенную щитовидку", "palpitations", "weight_loss", "irritability"], ["sweating", "fast_pulse", "anxiety", "heat_intolerance"], "эндокринолог", 14, 22,
        ["Сдать ТТГ и Т4", "Убрать кофеин", "Записывать пульс", "К эндокринологу, если пульс выше 100 в покое"],
        "Не откладывайте: высокая щитовидка истощает сердце.");
    addRule(["diabetes", "Похоже на повышенный сахар", "thirst", "fatigue", "freq_urine"], ["weight_loss", "slow_heal", "vision_blur"], "эндокринолог", 7, 24,
        ["Сдать глюкозу натощак и HbA1c", "Убрать сладкие напитки", "Больше воды", "Если тошнит и дышите часто — 112"],
        "Жажда и частое мочеиспускание — повод для анализа уже через неделю.");
    addRule(["uti", "Похоже на инфекцию мочевых путей", "pain_urine", "freq_urine"], ["belly_ache", "dark_urine", "chills", "blood_urine"], "уролог", 1, 24,
        ["Сдать общий анализ мочи и посев", "Пить больше воды", "Не терпеть, ходить сразу", "Если температура выше 38 — срочно к врачу"],
        "Боль в боку с температурой — это уже про почки.");
    addRule(["hypertension", "Похоже на повышенное давление", "bp_high", "headache"], ["tinnitus", "vision_blur", "face_flush", "palpitations"], "кардиолог", 3, 20,
        ["Мерить давление утром и вечером, записывать", "Убрать солёное и кофеин", "Прогулки 30 минут в день", "К терапевту с дневником давления"],
        "Плохо переносите давление — сбивайте только по назначению врача.");
    addRule(["arrhythmia", "Похоже на перебои в сердце", "palpitations", "fast_pulse"], ["chest_tight", "anxiety", "weakness"], "кардиолог", 1, 18,
        ["Сядьте, дышите спокойно", "Запишите пульс и время эпизода", "Убрать энергетики и кофе", "Если пульс неровный и с болью — 112"],
        "Ощущение перебоев само по себе не опасно, но проверить надо.");
    addRule(["allergy", "Похоже на аллергию", "rash", "itching", "sneeze"], ["runny_nose", "eye_red", "face_swelling"], "аллерголог", 0, 22,
        ["Убрать возможный аллерген: еда, пыль, лекарства", "Прохладный душ и антигистаминное без рецепта по инструкции", "Запишите, когда началось", "Отек лица или губ — 112"],
        "Аллергия может повторяться сезонно.");
    addRule(["dermatitis", "Похоже на воспаление кожи", "rash", "itching", "dry_skin"], ["itching_night", "pain_after_rash"], "дерматолог", 2, 20,
        ["Не чесать, не тереть мочалкой", "Увлажняющий крем без отдушек", "Мягкое мыло, тёплый (не горячий) душ", "К дерматологу, если пятна растут"],
        "Не заклеивайте сыпь пластырем.");
    addRule(["back_strain", "Похоже на мышечную боль в спине", "back_pain", "lumbar_pain"], ["stiff_bones", "muscle_pain", "injury"], "невролог", 0, 18,
        ["Двигайтесь, но без нагрузки и резких поворотов", "Тёплый душ", "Обезболивающая мазь — без рецепта", "Слабость в ноге или мокрый «седло» — 112"],
        "Кровать не лечит: привычный режим помогает быстрее.");

    function addMindRule(core, extra, doctor, minDays, minScore, steps, note) {
        RULES.push({ id: core[0], sys: "mind", title: core[1], core: core.slice(2), extra: extra, doctor: doctor, minDays: minDays, minScore: minScore, steps: steps, note: note || "" });
    }

    addMindRule(["depression", "Похоже на депрессивное состояние", "low_mood", "anhedonia", "empty"], ["apathy", "no_interest", "guilt", "insomnia", "forget"], "психотерапевт", 14, 30,
        ["Напишите, что было интересно раньше, и верните одно маленькое дело", "Сон и еда по расписанию", "Одна прогулка в день", "К психотерапевту — это лечится"],
        "Это не лень и не характер: при депрессии нужна помощь, а не наказание себя.");
    addMindRule(["panic_disorder", "Похоже на панические эпизоды", "panic", "fear"], ["anxiety", "tension", "palpitations", "dizziness"], "психотерапевт", 3, 26,
        ["Медленный вдох 4 секунды — выдох 6 секунд", "Скажите вслух, что это пройдёт", "Записывайте, где и когда случилось", "К психотерапевту или психиатру"],
        "Паническая атака не опасна, но лечится лучше при поддержке.");
    addMindRule(["gad", "Похоже на постоянную тревогу", "anxiety", "tension"], ["rumination", "concentration", "not_rested", "irritability"], "психотерапевт", 14, 26,
        ["Техника 5-4-3-2-1: назовите 5 вещей вокруг", "Дыхание 4-6 перед сном", "Ограничьте чтение плохих новостей", "К психотерапевту"],
        "Тревога — реальное состояние, её лечат.");
    addMindRule(["ocd", "Похоже на навязчивые мысли и ритуалы", "obsessive_thoughts", "rituals"], ["rumination", "anxiety", "concentration"], "психиатр", 7, 24,
        ["Записывайте ритуал и что было перед ним", "Не отменять ритуалы резко", "Одна прогулка без телефона", "К психиатру за план лечения"],
        "Навязчивости не говорят о вас плохо.");
    addMindRule(["burnout", "Похоже на выгорание", "burnout", "chronic_fatigue", "concentration"], ["irritability", "no_interest", "not_rested"], "психолог", 21, 24,
        ["Один выходной без работы и экрана", "Меньше задач на неделю, чем обычно", "Сон 8 часов", "К психологу при затяжном выгорании"],
        "Отдых не лечит перегруз, если вы не уменьшите нагрузку.");
    addMindRule(["ocd", "Похоже на сон с тревогой", "insomnia", "anxiety"], ["rumination", "not_rested", "irritability"], "сомнолог", 7, 24,
        ["Подъём в одно и то же время", "Экран за час до сна", "Не лежать в кровати если не спится — встаньте", "К сомнологу, если месяц без сна"],
        "Мелатонин — только по совету врача.");
    addMindRule(["social_anxiety", "Похоже на социальную тревогу", "social_fear", "anxiety"], ["isolation", "fear", "tension"], "психотерапевт", 21, 22,
        ["Начните с короткого общения — 5 минут, без цели быть удобным", "Подготовьте одну простую тему", "Запишите, что случилось реально, а не в голове", "К психотерапевту"],
        "Страх оценки — тренируемый навык.");
    addMindRule(["self_harm_rule", "Внимание: есть мысли о самоповреждении", "self_harm", "suicidal"], ["hopelessness", "emptiness", "guilt"], "психиатр", 0, 10,
        ["Позвоните на 8-800-2000-122 или 112", "Не оставайтесь один на один", "Уберите то, чем можно навредить себе", "К психологу или психиатру как можно скорее"],
        "Это не слабость — рядом есть люди, которые помогут.");
    RULES[RULES.length - 1].danger = true;

    var DOCTOR_REC = {
        "терапевт": { who: "ТЕРАПЕВТ", hint: "первый шаг почти всегда он" },
        "невролог": { who: "НЕВРОЛОГ", hint: "голова, нервы, спина" },
        "гастроэнтеролог": { who: "ГАСТРОЭНТЕРОЛОГ", hint: "желудок и кишечник" },
        "эндокринолог": { who: "ЭНДОКРИНОЛОГ", hint: "щитовидка и сахар" },
        "кардиолог": { who: "КАРДИОЛОГ", hint: "сердце и давление" },
        "дерматолог": { who: "ДЕРМАТОЛОГ", hint: "кожа и сыпь" },
        "уролог": { who: "УРОЛОГ", hint: "почки и мочевой пузырь" },
        "лор": { who: "ЛОР", hint: "нос, горло, ухо" },
        "психотерапевт": { who: "ПСИХОТЕРАПЕВТ", hint: "беседа и психотерапия" },
        "психиатр": { who: "ПСИХИАТР", hint: "если нужна медикаментозная помощь" },
        "психолог": { who: "ПСИХОЛОГ", hint: "разбор выгорания и нагрузки" },
        "сомнолог": { who: "СОМНОЛОГ", hint: "сон" },
        "аллерголог": { who: "АЛЛЕРГОЛОГ", hint: "аллергия" },
        "ревматолог": { who: "РЕВМАТОЛОГ", hint: "суставы" },
        "нарколог": { who: "НАРКОЛОГ", hint: "зависимости" }
    };

    function scoreRule(rule, ctx) {
        var core = [], extra = [], i;
        for (i = 0; i < rule.core.length; i++) {
            var sid = rule.core[i];
            if (ctx.map[sid]) core.push({ sid: sid, days: ctx.map[sid].days, level: ctx.map[sid].maxLevel });
        }
        if (!core.length) return { score: 0, core: [], extra: [], streak: 0, spanDays: 0 };
        var sum = 0;
        for (i = 0; i < core.length; i++) sum += core[i].level >= 4 ? 1.15 : 1;
        for (i = 0; i < rule.extra.length; i++) if (ctx.map[rule.extra[i]]) extra.push({ sid: rule.extra[i] });
        var cover = rule.core.length ? core.length / rule.core.length : 0;
        var score = 22 * sum * cover;
        score += extra.length * 9;
        var span = 0;
        for (i = 0; i < core.length; i++) {
            var d = parseInt(String(ctx.map[core[i].sid].firstDate).replace(/-/g, "").slice(6), 10);
            if (span === 0 || ctx.map[core[i].sid].days > span) span = ctx.map[core[i].sid].days;
        }
        score += Math.min(12, span * 2);
        if (score > 100) score = 100;
        return { score: Math.round(score), core: core, extra: extra, streak: span, spanDays: span };
    }

/**
 * ЧАСТЬ 4: база знаний о состоянии — HTML-экран «Здоровье».
 */
    var KB_GROUP_IDS = [
        ["", "ВСЁ"],
        ["all_body", "СИМПТОМЫ ТЕЛА"],
        ["all_mind", "СИМПТОМЫ ПСИХИКИ"],
        ["temp", "ТЕМПЕРАТУРА"],
        ["head", "ГОЛОВА"],
        ["neuro", "НЕРВЫ"],
        ["resp", "ДЫХАНИЕ"],
        ["cardio", "СЕРДЦЕ"],
        ["gi", "ЖИВОТ"],
        ["uro", "ТУАЛЕТ"],
        ["skel", "СПИНА И СУСТАВЫ"],
        ["skin", "КОЖА И ГЛАЗА"],
        ["energy", "СИЛЫ"],
        ["sleep", "СОН"],
        ["mood", "НАСТРОЕНИЕ"],
        ["anx", "ТРЕВОГА"],
        ["emo", "ЭМОЦИИ"],
        ["eat", "ЕДА"]
    ];

    var KB_TEMPS = [35.6, 36.6, 37.5, 38.5, 39.2, 39.8];

    var KB_UI = {
        group: "all_body",
        sel: {},
        temp: "",
        duration: "",
        memo: "",
        kind: "all",
        result: null,
        lastRun: 0,
        done: {},
        open: {}
    };

    function kbResetSel() {
        KB_UI.sel = {};
        KB_UI.temp = "";
        KB_UI.duration = "";
        KB_UI.memo = "";
        KB_UI.done = {};
    }

    function kbSelList() {
        var out = [], k;
        for (k in KB_UI.sel) if (Object.prototype.hasOwnProperty.call(KB_UI.sel, k)) out.push(k);
        return out;
    }

    function kbSymList(group) {
        var out = [], i, s;
        for (i = 0; i < SYMPTOMS.length; i++) {
            s = SYMPTOMS[i];
            if (!group) { out.push(s); continue; }
            if (group === "all_body") { if (s.sys === "body") out.push(s); continue; }
            if (group === "all_mind") { if (s.sys === "mind") out.push(s); continue; }
            if (s.group === group) out.push(s);
        }
        return out;
    }

    function kbToggleSym(sid) {
        if (!SYM_BY_ID[sid]) return;
        if (KB_UI.sel[sid]) delete KB_UI.sel[sid];
        else KB_UI.sel[sid] = 1;
        KB_UI.result = null;
        click(520);
        render();
    }

    function kbStepHead(n, title, sub) {
        var h = [];
        h.push('<div class="h2-step-head">');
        h.push('<span class="h2-step-n">' + n + '</span>');
        h.push('<span class="h2-step-t">' + esc(title) + '</span>');
        if (sub) h.push('<span class="h2-step-s">' + esc(sub) + '</span>');
        h.push('</div>');
        return h.join("");
    }

    function kbBlock1Html() {
        var h = [], i, s, g, list;
        var selN = kbSelList().length;
        h.push('<div class="h2-card h2-kb1">');
        h.push(kbStepHead("01", "КАК Я СЕБЯ ЧУВСТВУЮ", selN ? "выбрано: " + selN : "нажмите на симптомы"));
        h.push('<div class="h2-groups">');
        for (g = 0; g < KB_GROUP_IDS.length; g++) {
            var gid = KB_GROUP_IDS[g][0];
            h.push('<button type="button" class="h2-grp' + (KB_UI.group === gid ? " on" : "") +
                '" data-act="kb-group" data-group="' + esc(gid) + '">' + esc(KB_GROUP_IDS[g][1]) + '</button>');
        }
        h.push('</div>');
        list = kbSymList(KB_UI.group);
        h.push('<div class="h2-sympick h2-kb-syms">');
        if (!list.length) h.push('<div class="h2-empty">В этой группе пусто.</div>');
        for (i = 0; i < list.length; i++) {
            s = list[i];
            h.push('<button type="button" class="h2-sym' + (KB_UI.sel[s.id] ? " on" : "") +
                (s.danger ? " red" : "") + (s.sys === "mind" ? " mind" : "") +
                '" data-act="kb-sym" data-sid="' + esc(s.id) + '">' + esc(s.name) + '</button>');
        }
        h.push('</div>');

        var picked = kbSelList();
        if (picked.length) {
            h.push('<div class="h2-micro" style="margin:8px 0 4px; color:var(--amber-dim);">ВЫБРАНО — НАЖМИТЕ, ЧТОБЫ УБРАТЬ</div>');
            h.push('<div class="h2-sympick">');
            for (i = 0; i < picked.length; i++) {
                h.push('<button type="button" class="h2-sym on" data-act="kb-unsym" data-sid="' + esc(picked[i]) + '">' +
                    esc(symName(picked[i])) + ' ✕</button>');
            }
            h.push('</div>');
        }

        h.push('<div class="h2-micro" style="margin:10px 0 4px; color:var(--amber-dim);">ТЕМПЕРАТУРА</div>');
        h.push('<div class="h2-sympick">');
        for (i = 0; i < KB_TEMPS.length; i++) {
            var tv = String(KB_TEMPS[i]).replace(".", ",");
            h.push('<button type="button" class="h2-sym' + (KB_UI.temp === String(KB_TEMPS[i]) ? " on" : "") +
                '" data-act="kb-temp" data-temp="' + esc(String(KB_TEMPS[i])) + '">' + esc(tv) + ' °C</button>');
        }
        h.push('<button type="button" class="h2-sym' + (!KB_UI.temp ? " on" : "") + '" data-act="kb-temp" data-temp="">нет</button>');
        h.push('</div>');

        h.push('<div class="h2-micro" style="margin:10px 0 4px; color:var(--amber-dim);">СКОЛЬКО ЭТО ДЛИТСЯ</div>');
        h.push('<div class="h2-sympick">');
        for (i = 0; i < DURATIONS.length; i++) {
            h.push('<button type="button" class="h2-sym' + (KB_UI.duration === DURATIONS[i].id ? " on" : "") +
                '" data-act="kb-dur" data-dur="' + esc(DURATIONS[i].id) + '">' + esc(DURATIONS[i].label) + '</button>');
        }
        h.push('</div>');

        h.push('<label class="h2-fld" style="margin-top:10px; display:block;"><span>ОПИШИТЕ СВОИМИ СЛОВАМИ</span>' +
            '<textarea class="h2-input" data-kbin="memo" maxlength="' + MAX_MEMO + '" placeholder="например: с вечера ломит тело, температура 38,5, болей в груди нет">' +
            esc(KB_UI.memo) + '</textarea></label>');

        h.push('<div class="h2-row" style="margin-top:10px;">');
        h.push('<button type="button" class="h2-btn h2-btn-main g h2-kb-run" data-act="kb-run">ПРОАНАЛИЗИРОВАТЬ</button>');
        h.push('</div>');
        if (picked.length) {
            h.push('<div class="h2-row" style="margin-top:6px;">');
            h.push('<button type="button" class="h2-btn h2-btn-ghost g" data-act="kb-reset">СБРОСИТЬ ВЫБОР</button>');
            h.push('</div>');
        }
        h.push('</div>');
        return h.join("");
    }

    function kbWord(c) {
        var n = num(c, 0);
        if (n >= 85) return "очень похоже";
        if (n >= 65) return "вероятно";
        if (n >= 35) return "возможно";
        return "маловероятно";
    }

    function kbCardHtml(g, sysLabel) {
        if (!g) return "";
        var h = [];
        h.push('<div class="h2-kbcard' + (g.urgent ? " urgent" : "") + '">');
        h.push('<div class="h2-kbcard-sys">' + esc(sysLabel) + (g.urgent ? " · СРОЧНО" : "") + '</div>');
        h.push('<div class="h2-kbcard-name">' + esc(g.name) + '</div>');
        h.push('<div class="h2-kbconf"><span class="w">' + esc(kbWord(g.confidence)) + '</span><span class="p">' +
            esc(g.confidence) + '%</span></div>');
        h.push(confBars(g.confidence));
        if (g.about) h.push('<div class="h2-why" style="margin-top:6px;">' + esc(g.about) + '</div>');
        var who = g.doctor ? (DOCTOR_REC[g.doctor] ? DOCTOR_REC[g.doctor].who : g.doctor) : "";
        h.push('<div class="h2-kbmeta">' + (who ? "ВРАЧ: " + esc(who) : "") +
            (g.icp ? '<span class="icp">МКБ-10 ' + esc(g.icp) + '</span>' : "") + '</div>');
        if (g.matched && g.matched.length) {
            var names = [];
            for (var i = 0; i < g.matched.length && i < 8; i++) names.push(symName(g.matched[i]));
            h.push('<div class="h2-micro" style="margin-top:4px;">СОВПАЛО: ' + esc(names.join(", ")) + '</div>');
        }
        if (g.repeatLines && g.repeatLines.length) {
            for (var r = 0; r < g.repeatLines.length && r < 4; r++) {
                h.push('<div class="h2-micro h2-kbrep">' + esc(g.repeatLines[r]) + '</div>');
            }
        }
        if (g.missing && g.missing.length) {
            var mn = [];
            for (var m = 0; m < g.missing.length && m < 5; m++) mn.push(symName(g.missing[m]));
            h.push('<div class="h2-micro" style="margin-top:4px; color:var(--ash);">НЕ ХВАТАЕТ ДЛЯ КАРТИНЫ: ' + esc(mn.join(", ")) + '</div>');
        }
        if (g.advice && g.advice.length) {
            h.push('<div class="h2-do"><div class="h2-do-h">ЧТО МОЖНО СДЕЛАТЬ</div><ol>');
            for (var k = 0; k < g.advice.length; k++) h.push('<li>' + esc(g.advice[k]) + '</li>');
            h.push('</ol></div>');
        }
        if (g.danger && g.danger.length) {
            h.push('<div class="h2-kbdanger"><b>СКОРАЯ 112, ЕСЛИ:</b> ' + esc(g.danger.join("; ")) + '</div>');
        }
        if (g.never) h.push('<div class="h2-note"><b>НЕ ДЕЛАЙТЕ:</b> ' + esc(g.never) + '</div>');
        h.push('</div>');
        return h.join("");
    }

    function kbTopPair(phys, ment, kind) {
        var h = [];
        if (kind === "physical") {
            h.push(kbCardHtml(phys, "ФИЗИЧЕСКОЕ"));
            return h.join("");
        }
        if (kind === "mental") {
            h.push(kbCardHtml(ment, "ПСИХОЛОГИЧЕСКОЕ"));
            return h.join("");
        }
        if (!phys && !ment) return "";
        h.push('<div class="h2-kb-pair">');
        if (phys) h.push('<div class="h2-kb-half">' + kbCardHtml(phys, "ФИЗИЧЕСКОЕ") + '</div>');
        if (ment) h.push('<div class="h2-kb-half">' + kbCardHtml(ment, "ПСИХОЛОГИЧЕСКОЕ") + '</div>');
        h.push('</div>');
        return h.join("");
    }

    function kbSosHtml(sos) {
        if (!sos) return "";
        var h = [];
        h.push('<div class="h2-sos">');
        h.push('<div class="h2-sos-t">' + esc(sos.title) + '</div>');
        h.push('<div class="h2-sos-w">' + esc(sos.why) + '</div>');
        h.push('<div class="h2-sos-num">112</div>');
        h.push('<div class="h2-sos-ph">');
        for (var i = 0; i < KB_PHONES.length; i++) {
            h.push('<div class="h2-sos-row"><span>' + esc(KB_PHONES[i].what) + '</span><a href="tel:' +
                esc(KB_PHONES[i].tel.replace(/[^0-9+]/g, "")) + '">' + esc(KB_PHONES[i].tel) + '</a></div>');
        }
        h.push('</div>');
        h.push('<div class="h2-sos-w" style="margin-top:6px;">Не оставайтесь один на один. Позвоните близкому человеку — сейчас, а не завтра.</div>');
        h.push('</div>');
        return h.join("");
    }

    function kbUrgentHtml(urgent) {
        if (!urgent || !urgent.length) return "";
        var h = [];
        h.push('<div class="h2-kburgent">');
        h.push('<div class="h2-kburgent-t">⚠ ТРЕБУЕТ ВНИМАНИЯ СЕЙЧАС</div>');
        for (var i = 0; i < urgent.length && i < 8; i++) {
            h.push('<div class="w">' + esc(urgent[i].why || urgent[i].title || urgent[i].id) + '</div>');
        }
        h.push('<div class="h2-kburgent-t" style="margin-top:6px;">ПОЗВОНИТЕ 112, ЕСЛИ СТАНОВИТСЯ ХУЖЕ</div>');
        h.push('<div class="h2-row"><button type="button" class="h2-btn h2-btn-dangerline g" data-act="show-emergency">ЭКСТРЕННЫЙ ЭКРАН</button></div>');
        h.push('</div>');
        return h.join("");
    }

    function kbBlock2Html(res) {
        var h = [], i, list = [];
        h.push('<div class="h2-card" id="kb-result">');
        h.push(kbStepHead("02", "ЧТО ЭТО МОЖЕТ БЫТЬ", res && res.lastRun ? "разбор готов" : "нажмите ПРОАНАЛИЗИРОВАТЬ выше"));
        if (!res) {
            h.push('<div class="h2-empty">Здесь появится разбор: сначала самое похожее физическое состояние, затем психологическое. Если ничего не наберётся — так и скажем честно.</div>');
            h.push('</div>');
            return h.join("");
        }
        h.push('<div class="h2-kb-chips">');
        var kinds = [["all", "ВСЁ"], ["physical", "ФИЗИЧЕСКОЕ"], ["mental", "ПСИХОЛОГИЧЕСКОЕ"]];
        for (i = 0; i < kinds.length; i++) {
            h.push('<button type="button" class="h2-chip-k' + (KB_UI.kind === kinds[i][0] ? " on" : "") +
                '" data-act="kb-kind" data-kind="' + kinds[i][0] + '">' + kinds[i][1] + '</button>');
        }
        h.push('</div>');
        h.push(kbSosHtml(res.selfHarm));
        if (!res.selfHarm) {
            h.push(kbUrgentHtml(res.urgent));
            if (res.enough === false) {
                h.push('<div class="h2-find"><div class="h2-find-t">НУЖНО ЧУТЬ БОЛЬШЕ ДАННЫХ</div><div class="h2-why">' +
                    esc(res.needMoreText || "Отметьте хотя бы два-три симптома.") + '</div></div>');
            } else {
                var phys = res.physical.length ? res.physical[0] : null;
                var ment = res.mental.length ? res.mental[0] : null;
                var pair = kbTopPair(phys, ment, KB_UI.kind);
                if (pair) h.push(pair);
                else h.push('<div class="h2-empty">Уверенно назвать одно состояние не получается. Это нормально — картина ещё не сложилась. Попробуйте добавить симптомы и пересчитать.</div>');
                if (res.summary) h.push('<div class="h2-why h2-kbsum">' + esc(res.summary) + '</div>');
                if (KB_UI.kind === "all") {
                    if (res.physical.length > 1) {
                        h.push('<div class="h2-micro" style="margin:10px 0 4px; color:var(--amber-dim);">ЕЩЁ ФИЗИЧЕСКИЕ ВАРИАНТЫ</div>');
                        for (i = 1; i < res.physical.length; i++) h.push(kbMiniHtml(res.physical[i], "физ"));
                    }
                    if (res.mental.length > 1) {
                        h.push('<div class="h2-micro" style="margin:10px 0 4px; color:var(--amber-dim);">ЕЩЁ ПСИХОЛОГИЧЕСКИЕ ВАРИАНТЫ</div>');
                        for (i = 1; i < res.mental.length; i++) h.push(kbMiniHtml(res.mental[i], "псих"));
                    }
                } else if (KB_UI.kind === "physical") {
                    for (i = 1; i < res.physical.length; i++) h.push(kbMiniHtml(res.physical[i], "физ"));
                } else {
                    for (i = 1; i < res.mental.length; i++) h.push(kbMiniHtml(res.mental[i], "псих"));
                }
                if (res.text && res.text.length) {
                    h.push('<div class="h2-micro" style="margin-top:6px;">ИЗ ЗАМЕТКИ: ' + esc(res.text.join(", ")) + '</div>');
                }
            }
        }
        h.push('</div>');
        return h.join("");
    }

    function kbMiniHtml(g, tag) {
        if (!g) return "";
        return '<div class="h2-kbmini' + (g.urgent ? " urg" : "") + '">' +
            '<span class="t">' + esc(g.name) + '</span>' +
            '<span class="s">' + esc(tag) + '</span>' +
            '<span class="c">' + esc(kbWord(g.confidence)) + ', ' + esc(g.confidence) + '%</span>' +
            '<div class="h2-micro" style="margin-top:2px;">' + esc(g.about) + '</div>' +
            '</div>';
    }

    function kbBlock3Html(res) {
        var h = [], i;
        h.push('<div class="h2-card">');
        h.push(kbStepHead("03", "ЧТО ДЕЛАТЬ СЕЙЧАС", res ? "шаг за шагом" : "появится после разбора"));
        if (!res) {
            h.push('<div class="h2-empty">План на 3–5 пунктов появится после анализа.</div>');
        } else if (res.selfHarm) {
            h.push('<div class="h2-why">Сейчас важнее всего связаться с живым человеком: позвоните на 112 или на телефон доверия из красного блока выше.</div>');
        } else {
            var steps = arrOf(res.selfCare);
            if (!steps.length) h.push('<div class="h2-empty">Отдельных шагов нет — слушайте тело и записывайте симптомы.</div>');
            for (i = 0; i < steps.length; i++) {
                var key = "s" + i;
                h.push('<label class="h2-kbcheck' + (KB_UI.done[key] ? " on" : "") + '">' +
                    '<input type="checkbox" data-kbchk="' + key + '"' + (KB_UI.done[key] ? " checked" : "") + '>' +
                    '<span class="n">' + (i + 1) + '</span><span class="t">' + esc(steps[i]) + '</span></label>');
            }
            if (res.seeDoctor) h.push('<div class="h2-kbdoctor"><b>К ВРАЧУ:</b> ' + esc(res.seeDoctor) + '</div>');
        }
        h.push('</div>');
        return h.join("");
    }

    function kbBlock4Html(res) {
        var h = [], st = normalizeState(getState()), recs = st.symptoms, i;
        h.push('<div class="h2-card">');
        h.push(kbStepHead("04", "ИСТОРИЯ И ПОВТОРЫ", recs.length ? "записей: " + recs.length : "пока пусто"));
        if (!recs.length) {
            h.push('<div class="h2-empty">Как появится первая запись — здесь будет история и то, что повторяется.</div>');
        } else {
            var reps = null;
            try { reps = kbRepeatIndex(recs); } catch (e) { reps = null; }
            if (reps) {
                var keys = [], k;
                for (k in reps) if (Object.prototype.hasOwnProperty.call(reps, k)) keys.push(k);
                keys.sort(function (a, b) { return reps[b].count - reps[a].count; });
                if (keys.length) {
                    h.push('<div class="h2-micro" style="color:var(--amber-dim);margin-bottom:4px;">ПОВТОРЯЕТСЯ ЧАЩЕ ВСЕГО</div>');
                    for (i = 0; i < keys.length && i < 6; i++) {
                        h.push('<div class="h2-kbrep-row"><span class="n">' + esc(symName(keys[i])) + '</span>' +
                            '<span class="c">' + esc(reps[keys[i]].count) + ' ' + esc(pluralRu(reps[keys[i]].count, "раз", "раза", "раз")) + '</span></div>');
                    }
                }
            }
            h.push('<div class="h2-micro" style="color:var(--amber-dim);margin:8px 0 4px;">ПОСЛЕДНИЕ ЗАПИСИ</div>');
            for (i = 0; i < recs.length && i < 8; i++) {
                var r = recs[i], names = [];
                for (var j = 0; j < r.items.length && j < 6; j++) names.push(symName(r.items[j].sid));
                h.push('<div class="h2-kbrep-row"><span class="n">' + esc(fmtDay(r.date)) + '</span>' +
                    '<span class="c">' + esc(names.join(", ")) + (r.temp != null ? " · t " + esc(formatTemp(r.temp)) : "") + '</span></div>');
            }
        }
        h.push('</div>');
        return h.join("");
    }

    function kbDisclaimHtml() {
        var h = [];
        h.push('<div class="h2-disc">');
        h.push('<div class="h2-disc-t">ЭТО НЕ ДИАГНОЗ</div>');
        h.push('<div class="h2-disc-w">Подсказка, к какому врачу идти и о чём спросить. Диагноз ставит врач. Справочная информация, а не медицинская консультация.</div>');
        h.push('</div>');
        return h.join("");
    }

    function kbHtml() {
        var res = KB_UI.result;
        var h = [];
        h.push('<div class="h2-card h2-kbhead">');
        h.push('<div class="h2-head"><span class="h2-title">ЗДОРОВЬЕ · РАЗБОР СИМПТОМОВ</span><span class="h2-sub">' +
            SYMPTOMS.length + ' СИМПТОМОВ</span></div>');
        h.push('<div class="h2-privacy">Данные хранятся на устройстве. Никуда не отправляются.</div>');
        h.push('</div>');
        h.push(kbDisclaimHtml());
        h.push(kbBlock1Html());
        h.push(kbBlock2Html(res));
        h.push(kbBlock3Html(res));
        if (res && !res.selfHarm && res.hasAnyAnswer === false) h.push("");
        h.push(kbBlock4Html(res));
        return h.join("");
    }

    function kbRunNow() {
        var input = {
            symptoms: kbSelList(),
            temp: KB_UI.temp === "" ? null : num(KB_UI.temp, null),
            memo: KB_UI.memo,
            duration: KB_UI.duration
        };
        var root = objOf(readRoot());
        var profile = objOf(root.health);
        var st = getState();
        var res = null;
        try { res = kbAnalyze(input, st.symptoms, profile); }
        catch (e) {
            try { if (window.console && window.console.warn) window.console.warn("[health2] kbAnalyze", e); } catch (e2) {}
            res = { selfHarm: null, urgent: [], physical: [], mental: [], enough: false, needMore: true, needMoreText: "Не удалось построить разбор. Попробуйте ещё раз.", summary: "", selfCare: [], seeDoctor: "", disclaimer: KB_DISCLAIMER, lastRun: Date.now() };
        }
        res.lastRun = Date.now();
        KB_UI.result = res;
        KB_UI.done = {};
        KB_UI.kind = "all";
        UI.lastAnalysis = res;
        click(640);
        render();
        try {
            var panel = panelEl();
            var box = panel && panel.querySelector ? panel.querySelector("#kb-result") : null;
            if (box && typeof box.scrollIntoView === "function") box.scrollIntoView({ behavior: "smooth", block: "start" });
        } catch (e) {}
    }

/**
 * ЧАСТЬ 5: движок детекции состояний и выбор карточек.
 */
    var KB_CONDITIONS = [];
    var KB_SYMPTOM_BY_ID = {};
    var KB_SYM_GROUPS = KB_GROUP_IDS;
    var KB_DEFS = [];
    var KB_DUR_DAYS = { d1: 1, d3: 3, w1: 7, w2: 14, m1: 45 };
    var KB_REPEAT_DAYS = 14;
    var KB_REPEAT_MIN = 3;
    var KB_MAX_PHYS = 4;
    var KB_MAX_MENT = 3;

    function kbBuildSymptoms() {
        var i, s;
        for (i = 0; i < SYMPTOMS.length; i++) {
            s = SYMPTOMS[i];
            KB_SYMPTOM_BY_ID[s.id] = s;
        }
    }

    var KB_PHONES = [
        { tel: "112", what: "Экстренные службы, если есть опасность для жизни" },
        { tel: "8-800-2000-122", what: "Детский телефон доверия, круглосуточно, бесплатно" },
        { tel: "8-800-100-49-94", what: "Психологическая помощь (Москва), круглосуточно" },
        { tel: "+7 495 989-50-50", what: "Психологическая помощь МЧС" }
    ];

    var KB_DISCLAIMER = "Это не диагноз. Это подсказка, к какому врачу идти и о чём спросить. Диагноз ставит врач.";

    var KB_TEXT_SUICIDE = [
        "не хочу жить", "не хочется жить", "нет смысла жить", "хочу умереть", "ложусь на рельсы",
        "покончить с собой", "покончить с жизнью", "суицид", "самоубийств", "самоповрежд",
        "причинить себе вред", "режу себя", "хочу исчезнуть", "не хочу больше жить", "устал жить",
        "нет сил жить", "хочу чтобы меня не было"
    ];

    var KB_TEXT_URGENT = [
        { sid: "txt_heart_pain", why: "В заметке описана боль в груди — это красный флаг для сердца." },
        { sid: "txt_left_arm", why: "Боль отдаёт в руку или челюсть — признак проблемы с сердцем." },
        { sid: "txt_stroke", why: "В заметке признаки инсульта: перекос лица, речь или слабость." },
        { sid: "txt_thunder", why: "Внезапная очень сильная головная боль — повод для скорой." },
        { sid: "txt_black_stool", why: "Чёрный стул — возможное желудочное кровотечение." },
        { sid: "txt_blood_vomit", why: "Кровь в рвоте — немедленно скорая." },
        { sid: "txt_no_urine", why: "Нет мочи — угроза для почек, нужна скорая." }
    ];

    var KB_TEXT_FEATURES = [
        { id: "txt_heart_pain", name: "боль в груди", terms: ["боль в груди", "за грудиной", "давит в груди", "сжимает в груди", "болит сердце"] },
        { id: "txt_left_arm", name: "боль в левой руке", terms: ["в левую руку", "в левую руку", "отдает в руку", "в челюсть"] },
        { id: "txt_stroke", name: "признаки инсульта", terms: ["перекос", "онемение половины", "не разборчива речь", "не понимает слова"] },
        { id: "txt_thunder", name: "удар в голову", terms: ["как удар", "внезапно очень сильная", "самая сильная в жизни"] },
        { id: "txt_black_stool", name: "чёрный стул", terms: ["черный стул", "черный кал", "мелена"] },
        { id: "txt_blood_vomit", name: "кровь в рвоте", terms: ["кровь в рвоте", "рвота кровью", "рвота с кровью"] },
        { id: "txt_no_urine", name: "нет мочи", terms: ["нет мочи", "не могу пописать", "за сутки не"] },
        { id: "txt_fever", name: "жар", terms: ["температур", "жар", "ломает"] },
        { id: "txt_heartburn", name: "изжога", terms: ["изжог", "жжение за грудиной", "кисло во рту"] },
        { id: "txt_headache", name: "головная боль", terms: ["болит голова", "голова болит", "мигрень"] },
        { id: "txt_back", name: "боль в спине", terms: ["поясниц", "болит спина", "не разогнуться"] },
        { id: "txt_belly", name: "боль в животе", terms: ["болит живот", "живот болит", "режет живот"] },
        { id: "txt_cough", name: "кашель", terms: ["кашел", "кашляю"] },
        { id: "txt_throat", name: "горло", terms: ["горло", "глотать бол"] },
        { id: "txt_rash", name: "высыпания", terms: ["сыпь", "высыпан", "чешется кожа"] },
        { id: "txt_dizzy", name: "головокружение", terms: ["кружит", "голова кругом", "теряю равновесие"] },
        { id: "txt_weak", name: "слабость", terms: ["слабост", "нет сил", "упадок сил"] },
        { id: "txt_tired", name: "усталость", terms: ["устал", "вымотан", "выгорел"] },
        { id: "txt_anxiety", name: "тревога", terms: ["тревог", "переживаю", "накручиваю"] },
        { id: "txt_sad", name: "тоска", terms: ["тоска", "грустно", "плохо на душе", "ничего не радует"] },
        { id: "txt_insomnia", name: "плохой сон", terms: ["не могу уснуть", "плохо сплю", "не сплю"] },
        { id: "txt_panic", name: "паника", terms: ["паник", "страшно", "паническая атака"] },
        { id: "txt_alcohol", name: "алкоголь", terms: ["алкогол", "похмел", "пью", "выпиваю"] },
        { id: "txt_nicotine", name: "курение", terms: ["курю", "сигарет", "вейп", "никотин"] },
        { id: "txt_cravings", name: "тяга", terms: ["тянет", "зависим", "не могу остановиться"] },
        { id: "txt_pregnancy", name: "беременность", terms: ["беременн", "задержка", "тест показал"] }
    ];

    function kbTextId(t) {
        return "txt_" + String(t).replace(/\s+/g, "_");
    }

    function kbTextsIn(memo) {
        var out = [], m = normSearch(memo), i, j, f;
        if (!m) return out;
        for (i = 0; i < KB_TEXT_FEATURES.length; i++) {
            f = KB_TEXT_FEATURES[i];
            for (j = 0; j < f.terms.length; j++) {
                if (m.indexOf(normSearch(f.terms[j])) >= 0) { out.push(f); break; }
            }
        }
        return out;
    }

    function kbParseSigns(signsStr) {
        var out = {}, must = [], parts = String(signsStr || "").split(","), i, p;
        for (i = 0; i < parts.length; i++) {
            p = parts[i].trim();
            if (!p) continue;
            var w = 1, isMust = false;
            if (p.indexOf("!") >= 0) { isMust = true; p = p.replace(/!/g, ""); }
            var star = p.indexOf("*");
            if (star > 0) { w = num(p.slice(star + 1), 1); p = p.slice(0, star); }
            p = p.trim();
            if (!/^[a-z][a-z0-9_]*$/.test(p)) continue;
            if (!(w >= 0)) w = 1;
            if (w > 1.8) w = 1.8;
            out[p] = w;
            if (isMust) must.push(p);
        }
        return { signs: out, must: must };
    }

    function kbParseCompat(compatStr) {
        var out = { red: [], tempMin: null, tempMax: null, ageMax: null, ageMin: null, sex: "", dur: "" };
        var parts = String(compatStr || "").split(","), i, p;
        for (i = 0; i < parts.length; i++) {
            p = parts[i].trim();
            if (!p) continue;
            if (/^age<[0-9]+$/.test(p)) { out.ageMax = parseInt(p.slice(4), 10); continue; }
            if (/^age>[0-9]+$/.test(p)) { out.ageMin = parseInt(p.slice(4), 10); continue; }
            if (/^temp>[0-9.]+$/.test(p)) { out.tempMin = num(p.slice(5), null); continue; }
            if (/^temp<[0-9.]+$/.test(p)) { out.tempMax = num(p.slice(5), null); continue; }
            if (p === "sex:f" || p === "sex:m") { out.sex = p.slice(4); continue; }
            if (p.indexOf("dur:") === 0) { out.dur = p.slice(4); continue; }
            if (/^[a-z][a-z0-9_]*$/.test(p)) out.red.push(p);
        }
        return out;
    }

    function kbCond(spec) {
        if (!Array.isArray(spec) || spec.length < 12) return null;
        var id = String(spec[0] || "");
        if (!/^[a-z][a-z0-9_]*$/.test(id)) return null;
        var name = String(spec[1] || "");
        if (!name) return null;
        var group = spec[2] === "mental" ? "mental" : "physical";
        var parsed = kbParseSigns(spec[7]);
        var compat = kbParseCompat(spec[8]);
        var c = {
            id: id,
            name: name,
            group: group,
            urgent: spec[3] === true,
            icp: String(spec[4] || ""),
            doctor: String(spec[5] || "терапевт"),
            about: String(spec[6] || ""),
            must: parsed.must,
            signs: parsed.signs,
            red: compat.red,
            tempMin: compat.tempMin,
            tempMax: compat.tempMax,
            ageMax: compat.ageMax,
            ageMin: compat.ageMin,
            sex: compat.sex,
            dur: compat.dur,
            advice: String(spec[9] || "").split("|").filter(function (x) { return x.trim() !== ""; }).slice(0, 5),
            danger: String(spec[10] || "").split("|").filter(function (x) { return x.trim() !== ""; }).slice(0, 4),
            never: String(spec[11] || "")
        };
        return c;
    }

    function kbEnsureConditions() {
        if (KB_CONDITIONS.length) return KB_CONDITIONS;
        var out = [], i, c;
        for (i = 0; i < KB_DEFS.length; i++) {
            c = kbCond(KB_DEFS[i]);
            if (c) out.push(c);
        }
        KB_CONDITIONS = out;
        return out;
    }

    function kbConditionList() {
        try { return kbEnsureConditions(); } catch (e) { return KB_CONDITIONS || []; }
    }

    function kbNormalizeInput(input) {
        var o = objOf(input), ids = [], i, s, lvl = {}, dur = {};
        var raw = arrOf(o.symptoms);
        for (i = 0; i < raw.length; i++) {
            s = raw[i];
            if (typeof s === "string") ids.push(s);
            else if (s && typeof s === "object" && s.sid) {
                ids.push(String(s.sid));
                if (s.level != null) lvl[s.sid] = intClamp(s.level, 1, 5, 3);
                if (s.duration) dur[s.sid] = String(s.duration);
            }
        }
        var t = null;
        if (o.temp != null && o.temp !== "") { var tn = num(o.temp, null); if (tn !== null && tn >= 30 && tn <= 45) t = tn; }
        return {
            ids: ids,
            has: function (sid) { return ids.indexOf(sid) >= 0; },
            levels: lvl,
            durations: dur,
            temp: t,
            memo: txt(o.memo, MAX_MEMO),
            duration: o.duration ? String(o.duration) : "",
            age: o.age != null ? num(o.age, null) : null,
            sex: o.sex === "m" || o.sex === "f" ? o.sex : ""
        };
    }

    function kbRepeatIndex(records) {
        var out = {}, i, j, k, r, it, edge = addDays(todayStr(), -(KB_REPEAT_DAYS - 1));
        var recs = arrOf(records);
        for (i = 0; i < recs.length; i++) {
            r = recs[i];
            if (!r || !r.date || r.date < edge) continue;
            for (j = 0; j < arrOf(r.items).length; j++) {
                it = r.items[j];
                if (!out[it.sid]) out[it.sid] = { count: 0, dates: {} };
                if (!out[it.sid].dates[r.date]) { out[it.sid].dates[r.date] = 1; out[it.sid].count++; }
            }
        }
        return out;
    }

    function kbRepeatLine(sid, idx) {
        var e = idx && idx[sid];
        if (!e || e.count < KB_REPEAT_MIN) return "";
        return symName(sid) + ": " + e.count + " " + pluralRu(e.count, "запись", "записи", "записей") + " за " + KB_REPEAT_DAYS + " дней";
    }

    function kbScore(c, inp, textIds, repIdx) {
        var i, sid, w, raw = 0, matched = [], missing = [], repeatLines = [];
        if (c.must.length) {
            for (i = 0; i < c.must.length; i++) if (!inp.has(c.must[i])) return null;
        }
        for (sid in c.signs) {
            if (!Object.prototype.hasOwnProperty.call(c.signs, sid)) continue;
            w = c.signs[sid];
            if (inp.has(sid)) {
                var lvl = inp.levels[sid] || 0;
                var mult = lvl >= 4 ? 1.15 : 1;
                raw += w * mult;
                matched.push(sid);
            } else if (textIds[sid]) {
                raw += w * 0.8;
                matched.push(sid);
            } else {
                missing.push(sid);
            }
        }
        if (repIdx) {
            for (i = 0; i < matched.length; i++) {
                var line = kbRepeatLine(matched[i], repIdx);
                if (line) raw += 0.6;
                if (line) repeatLines.push(line);
            }
        }
        var penalty = 0;
        if (c.tempMin != null && inp.temp != null && inp.temp < c.tempMin) penalty += 5;
        if (c.tempMax != null && inp.temp != null && inp.temp > c.tempMax) penalty += 5;
        if (c.ageMax != null && inp.age != null && inp.age > c.ageMax) penalty += 4;
        if (c.ageMin != null && inp.age != null && inp.age < c.ageMin) penalty += 4;
        if (c.sex && inp.sex && c.sex !== inp.sex) penalty += 6;
        var total = raw - penalty;
        if (total < 0) total = 0;
        var coverage = Object.keys(c.signs).length ? matched.length / Object.keys(c.signs).length : 0;
        if (coverage < 0.5) total *= 0.82;
        if (coverage < 0.34) total *= 0.7;
        return { cond: c, total: total, matched: matched, missing: missing, repeatLines: repeatLines, coverage: coverage };
    }

    function kbSuicidalCheck(inp) {
        if (inp.ids.indexOf("suicidal") >= 0 || inp.ids.indexOf("self_harm") >= 0) return { seen: true, bySymptom: true };
        var m = normSearch(inp.memo), i;
        for (i = 0; i < KB_TEXT_SUICIDE.length; i++) {
            if (m.indexOf(normSearch(KB_TEXT_SUICIDE[i])) >= 0) return { seen: true, byText: KB_TEXT_SUICIDE[i] };
        }
        return { seen: false };
    }

    function kbUrgentCheck(inp, textIds, conds) {
        var out = [], i, c, sid, d;
        for (i = 0; i < inp.ids.length; i++) if (DANGER_IDS[inp.ids[i]]) {
            out.push({ id: inp.ids[i], title: symName(inp.ids[i]), why: "Симптом-красный флаг: " + symName(inp.ids[i]) + "." });
        }
        for (var t = 0; t < KB_TEXT_URGENT.length; t++) {
            if (textIds[KB_TEXT_URGENT[t].sid]) out.push({ id: KB_TEXT_URGENT[t].sid, title: "заметка", why: KB_TEXT_URGENT[t].why });
        }
        if (inp.temp != null && inp.temp >= 39.5) {
            out.push({ id: "temp_high", title: "Высокая температура", why: "Температура " + String(inp.temp).replace(".", ",") + " °C — при плохом самочувствии нужен врач срочно." });
        }
        for (i = 0; i < out.length; i++) {
            for (var j = 0; j < out.length; j++) {
                if (i < j && out[i].id === out[j].id) { out.splice(j, 1); j = i; }
            }
        }
        return out;
    }

    function kbAnalyzeImpl(input, history, profile) {
        var inp = kbNormalizeInput(input);
        var prof = objOf(profile) || {};
        if (inp.age == null && prof.age != null) inp.age = num(prof.age, null);
        if (!inp.sex && (prof.sex === "m" || prof.sex === "f")) inp.sex = prof.sex;
        var textF = kbTextsIn(inp.memo), textIds = {}, tf = [];
        for (var ti = 0; ti < textF.length; ti++) { textIds[textF[ti].id] = 1; tf.push(textF[ti].name); }
        var repIdx = kbRepeatIndex(arrOf(history));
        var conds = kbEnsureConditions();
        var scored = [], i, s;
        for (i = 0; i < conds.length; i++) {
            var g = kbScore(conds[i], inp, textIds, repIdx);
            if (g && g.total > 0) scored.push(g);
        }
        var sod = kbSuicidalCheck(inp);
        var maxRaw = 0;
        for (i = 0; i < scored.length; i++) if (scored[i].total > maxRaw) maxRaw = scored[i].total;
        function toOut(g) {
            var conf = maxRaw > 0 ? Math.round(100 * g.total / maxRaw) : 0;
            if (conf > 95) conf = 95;
            if (conf < 10 && g.total > 0) conf = 10;
            return {
                id: g.cond.id, name: g.cond.name, group: g.cond.group, urgent: g.cond.urgent,
                confidence: conf, word: kbWord(conf), matched: g.matched, missing: g.missing,
                about: g.cond.about, advice: g.cond.advice, danger: g.cond.danger,
                doctor: g.cond.doctor, icp: g.cond.icp, never: g.cond.never,
                repeatLines: g.repeatLines
            };
        }
        var phys = [], ment = [];
        for (i = 0; i < scored.length; i++) {
            var o = toOut(scored[i]);
            if (scored[i].cond.group === "mental") ment.push(o); else phys.push(o);
        }
        function byConf(a, b) {
            if (b.confidence !== a.confidence) return b.confidence - a.confidence;
            return (a.urgent ? -1 : 0) - (b.urgent ? 0 : 0);
        }
        phys.sort(byConf);
        ment.sort(byConf);
        var urgent = kbUrgentCheck(inp, textIds, conds);
        var selfHarm = null;
        if (sod.seen) {
            selfHarm = {
                title: "ОСТАНОВИСЬ И ПОЗВОНИ",
                why: "В выбранных симптомах или заметке есть мысли о том, чтобы причинить себе вред. Такое состояние проходит, и помощь есть прямо сейчас — одним звонком.",
                phones: (function () {
                    if (typeof KB_PHONES === "undefined" || !KB_PHONES) return [];
                    var out = [], ph = KB_PHONES;
                    var keys = ["Экстренные службы", "Детский телефон доверия", "Психологическая помощь (Москва)", "МЧС"];
                    for (var i = 0; i < ph.length; i++) {
                        var p = ph[i];
                        if (typeof p === "string") return ph.slice();
                        out.push({ label: p.what || p.label || keys[i] || "Телефон", num: p.tel || p.num || p.phone || "" });
                    }
                    return out;
                })()
            };
        }
        var res = {
            selfHarm: selfHarm,
            urgent: selfHarm ? [] : urgent,
            physical: phys.slice(0, KB_MAX_PHYS),
            mental: ment.slice(0, KB_MAX_MENT),
            enough: (inp.ids.length >= 2 || (inp.ids.length >= 1 && inp.memo.length > 10)),
            needMore: false,
            needMoreText: "",
            text: tf,
            summary: "",
            selfCare: [],
            seeDoctor: "",
            disclaimer: KB_DISCLAIMER,
            input: { ids: inp.ids, temp: inp.temp, duration: inp.duration }
        };
        if (!res.enough) {
            res.needMore = true;
            res.needMoreText = "Отметьте хотя бы два-три симптома или опишите состояние словами — иначе угадывать нечестно.";
        }
        var top = null;
        if (res.physical.length) top = res.physical[0];
        if (res.mental.length && (!top || res.mental[0].confidence > top.confidence)) top = res.mental[0];
        if (top && res.enough && !selfHarm) {
            res.summary = top.group === "mental"
                ? "Больше всего похоже на психологическое состояние — «" + top.name + "». Тело тоже проверьте, если есть физические симптомы."
                : "Больше всего похоже на физическое состояние — «" + top.name + "».";
            res.selfCare = arrOf(top.advice).slice(0, 5);
            if (!res.selfCare.length) res.selfCare = ["Пейте воду и отдыхайте", "Запишите, как меняется состояние", "Если станет хуже — к врачу"];
            res.seeDoctor = top.doctor ? (DOCTOR_REC[top.doctor] ? DOCTOR_REC[top.doctor].who + " — " + DOCTOR_REC[top.doctor].hint : top.doctor) : "терапевт";
        } else if (!selfHarm && res.enough) {
            res.summary = "Уверенно назвать одно состояние не получается — картина ещё не сложилась. Это нормально.";
            res.selfCare = ["Запишите симптомы ещё раз вечером", "Отметьте температуру", "Если появится что-то пугающее — 112"];
            res.seeDoctor = "терапевт — если состояние не проходит за 2–3 дня";
        }
        return res;
    }

/**
 * ЧАСТЬ 6: общий разбор журнала (analyze), красные флаги, старые правила.
 */
    var RED_FLAGS = [
        { id: "temp_high", title: "Высокая температура", why: "Температура выше 39,5 с сильным недомоганием — повод для врача сегодня." },
        { id: "chest_dyspnea", title: "Боль в груди и одышка", why: "Боль в груди с одышкой или липким потом — признаки проблемы с сердцем. Звоните 112." },
        { id: "stroke", title: "Признаки инсульта", why: "Перекос лица, слабость с одной стороны или неразборчивая речь — 112 немедленно." },
        { id: "meningitis", title: "Боль + не согнуть шею", why: "Сильная головная боль с неподвижной шеей или сыпью — срочно к врачу." },
        { id: "thunderclap", title: "Внезапная сильнейшая головная боль", why: "Боль «как удар» за секунды — повод для скорой." },
        { id: "blood", title: "Кровь в рвоте, стуле или моче", why: "Кровь из ЖКТ или почек — скорую" },
        { id: "black_stool", title: "Чёрный стул", why: "Похоже на кровотечение в желудке — скорую" },
        { id: "no_urine", title: "Нет мочи", why: "Длительное отсутствие мочи угрожает почкам — 112" },
        { id: "confusion", title: "Спутанное сознание", why: "Спутанность на фоне болезни — к врачу срочно" },
        { id: "self_harm", title: "Мысли о вреде себе", why: "Не оставайтесь один — позвоните 112 или на телефон доверия" },
        { id: "temp_fever_2plus", title: "Температура дольше 2 суток", why: "Если температура держится дольше двух суток и не снижается — к врачу" }
    ];

    function hasBoth(ctx, pair) {
        return ctx.hasBoth ? ctx.hasBoth(pair) : false;
    }

    function redFlagList(ctx, st) {
        var out = [], i, f;
        for (i = 0; i < RED_FLAGS.length; i++) {
            f = RED_FLAGS[i];
            var hit = false;
            if (f.id === "temp_high") hit = ctx.consecutiveFever >= 1 && ctx.maxLevel >= 4;
            if (f.id === "chest_dyspnea") hit = ctx.has("chest_pain") && ctx.has("dyspnea");
            if (f.id === "stroke") hit = ctx.has("face_droop") || ctx.has("weak_side") || ctx.has("speech_loss");
            if (f.id === "meningitis") hit = ctx.has("headache") && ctx.has("neck_stiff");
            if (f.id === "thunderclap") hit = ctx.has("thunder_head");
            if (f.id === "blood") hit = ctx.has("blood_vomit") || ctx.has("blood_stool") || ctx.has("blood_urine");
            if (f.id === "black_stool") hit = ctx.has("black_stool");
            if (f.id === "no_urine") hit = ctx.has("no_urine");
            if (f.id === "confusion") hit = ctx.has("confusion") || ctx.has("unconscious");
            if (f.id === "self_harm") hit = ctx.has("self_harm") || ctx.has("suicidal");
            if (f.id === "temp_fever_2plus") hit = ctx.daysWithFever39 >= 2;
            if (hit) out.push({ id: f.id, title: f.title, why: f.why });
        }
        return out;
    }

    function buildContext(st) {
        var records = arrOf(st && st.symptoms);
        var map = {}, i, j;
        var scopeSet = {};
        for (i = 0; i < records.length; i++) {
            var r = records[i];
            if (!DATE_RE.test(String(r.date || ""))) continue;
            var age = daysBetween(todayStr(), r.date);
            if (age < 0 || age >= RULE_WINDOW_DAYS) continue;
            scopeSet[r.date] = 1;
            for (j = 0; j < arrOf(r.items).length; j++) {
                var it = r.items[j];
                if (!map[it.sid]) map[it.sid] = { sid: it.sid, days: 0, maxLevel: 0, firstDate: r.date, lastDate: r.date, dates: {} };
                var e = map[it.sid];
                if (!e.dates[r.date]) { e.dates[r.date] = 1; e.days++; }
                if (it.level > e.maxLevel) e.maxLevel = it.level;
                if (r.date < e.firstDate) e.firstDate = r.date;
                if (r.date > e.lastDate) e.lastDate = r.date;
            }
        }
        var has = function (sid) { return !!map[sid]; };
        var hasAny = function (list) {
            for (var k = 0; k < arrOf(list).length; k++) if (map[list[k]]) return true;
            return false;
        };
        var scope = [], keys = [];
        for (var k2 in scopeSet) if (Object.prototype.hasOwnProperty.call(scopeSet, k2)) keys.push(k2);
        for (i = 0; i < records.length; i++) if (scopeSet[records[i].date]) scope.push(records[i]);
        var maxDur = 0;
        for (var sid in map) if (Object.prototype.hasOwnProperty.call(map, sid) && map[sid].days > maxDur) maxDur = map[sid].days;
        var consecutiveFever = 0;
        for (var d = 0; d < 14; d++) {
            var day = addDays(todayStr(), -d), found = false;
            for (i = 0; i < scope.length; i++) {
                var rr = scope[i];
                if (rr.date !== day) continue;
                if (rr.temp != null && rr.temp >= 37.5) found = true;
                for (j = 0; j < arrOf(rr.items).length; j++) if (rr.items[j].sid === "fever" || rr.items[j].sid === "fever_high") found = true;
            }
            if (found) consecutiveFever++; else if (consecutiveFever > 0 && d > 0) break;
        }
        var daysWithFever39 = 0;
        for (i = 0; i < scope.length; i++) if (scope[i].temp != null && scope[i].temp >= 39) daysWithFever39++;
        var ctx = {
            today: todayStr(),
            records: records,
            scope: scope,
            map: map,
            has: has,
            hasAny: hasAny,
            hasBoth: function (pair) {
                var p = arrOf(pair);
                if (p.length < 2) return false;
                for (var m = 0; m < p.length; m++) if (p[m] && typeof p[m] === "object") return hasAny(p[m]);
                return has(p[0]) && has(p[1]);
            },
            count: keys.length,
            maxLevel: (function () { var mx = 0; for (var s2 in map) if (Object.prototype.hasOwnProperty.call(map, s2) && map[s2].maxLevel > mx) mx = map[s2].maxLevel; return mx; })(),
            maxDur: maxDur,
            daysWithFever39: daysWithFever39,
            consecutiveFever: consecutiveFever,
            totalRecords: records.length,
            daysWithRecords: keys.length,
            psySharpDecline: false,
            flags: []
        };
        return ctx;
    }

    function analyzeImpl(input) {
        var st = (input && Array.isArray(input.symptoms)) ? normalizeState(input) : normalizeState(getState());
        var ctx = buildContext(st);
        var kb = null;
        try { kb = kbAnalyze(input && typeof input === "object" ? input : {}, st.symptoms, objOf(readRoot().health)); }
        catch (e) { kb = null; }
        var res = {
            enough: false,
            records: st.symptoms.length,
            days: ctx.daysWithRecords,
            message: "",
            physical: [],
            psychological: [],
            mental: [],
            redFlags: redFlagList(ctx, st),
            flags: [],
            urgent: [],
            selfCare: [],
            seeDoctor: "",
            selfHarm: null,
            repeat: [],
            summary: "",
            disclaimer: KB_DISCLAIMER,
            needMore: false,
            scopeRecords: ctx.records,
            bodyEmptyHint: "",
            mindEmptyHint: ""
        };
        if (kb) {
            res.enough = !!kb.enough;
            res.needMore = !!kb.needMore;
            res.physical = arrOf(kb.physical);
            res.mental = arrOf(kb.mental);
            res.psychological = res.mental.map(function (x) { var y = {}; for (var k in x) if (Object.prototype.hasOwnProperty.call(x, k)) y[k] = x[k]; y.sys = "mind"; return y; });
            res.urgent = arrOf(kb.urgent);
            res.selfCare = arrOf(kb.selfCare);
            res.seeDoctor = String(kb.seeDoctor || "");
            res.selfHarm = kb.selfHarm || null;
            res.summary = String(kb.summary || "");
            res.message = String(kb.needMoreText || "");
            res.psychological.forEach(function (x) { x.sys = "mind"; });
            res.physical.forEach(function (x) { x.sys = "body"; });
        }
        UI.lastAnalysis = res;
        return res;
    }

    KB_DEFS.push([
        "orrvi", "ОРВИ или грипп", "physical", false, "J00–J11", "терапевт",
        "Самая частая причина температуры и насморка. Горло, нос и кашель — типичная картина простуды.",
        "fever*1.2!, runny_nose*0.9, stuffed_nose*0.6, sore_throat*0.7, cough*0.6, lomota*0.5, headache*0.3, sneezing*0.4",
        "", "пейте тёплое и отдыхайте|сбивайте температуру при 38,5 и выше безрецептурным обезболивающим — уточните дозу у фармацевта|промывайте нос солевым раствором|запишите, как менялось состояние за сутки",
        "0:58:0", "не переносите на ногах с высокой температурой"
    ]);
    KB_DEFS.push([
        "covid", "COVID-19 или похожая вирусная инфекция", "physical", false, "U07.1", "терапевт",
        "Потеря вкуса и запаха, выраженная слабость и температура часто встречаются вместе с этой инфекцией.",
        "loss_taste_smell*1.2!, fever*0.8, fatigue*0.7, cough*0.7, headache*0.4, weakness*0.5",
        "", "проверьте сатурацию, если есть прибор|больше пейте|следите за температурой|изолируйтесь от пожилых родственников",
        "0:58:0|92:112:0", "не занимайтесь спортом до восстановления"
    ]);
    KB_DEFS.push([
        "angina", "Ангина (тонзиллит)", "physical", false, "J03", "лор",
        "Сильная боль в горле, больно глотать, температура и налёт на миндалинах — так нередко выглядит ангина.",
        "sore_throat*1.3!, swallow_hard*1.2, fever*0.9, chills*0.4, headache*0.3",
        "", "покажите горло врачу или лору|тёплое питьё|безрецептурное обезболивающее для горла (сначала уточните у фармацевта)|не сбивайте высокую температуру ниже 38,5 без нужды",
        "0:58:0", "не давите на миндалины и не лечитесь антибиотиками без врача"
    ]);
    KB_DEFS.push([
        "sinusitis", "Синусит", "physical", false, "J01", "лор",
        "Нос заложен с обеих сторон, давление в области лба и щёк, боль усиливается при наклоне.",
        "stuffed_nose*1.2!, sinus_pain*1.2, headache*0.6, fever*0.4, runny_nose*0.5",
        "temp>38.5", "солевой раствор в нос|увлажните воздух|проконсультируйтесь с лором, если заложенность дольше недели|избегайте резких перепадов температуры",
        "0:112:0", "не промывайте нос сильным давлением"
    ]);
    KB_DEFS.push([
        "otitis", "Отит", "physical", false, "H66", "лор",
        "Боль в ухе, может стрелять, температура приложена — часто после простуды.",
        "ear_pain*1.3!, ear_discharge*0.7, fever*0.5, headache*0.2",
        "", "обезболивающее — обсудите с фармацевтом|не капайте ничего до осмотра врача|держите ухо в тепле",
        "0:58:0", "не ковыряйте в ухе ватными палочками"
    ]);
    KB_DEFS.push([
        "pharyngitis", "Фарингит", "physical", false, "J02", "терапевт",
        "Покрасневшее горло без налёта, сухость и першение, часто без температуры.",
        "sore_throat*1.1!, dry_throat*0.8, hoarse*0.4, cough*0.3",
        "", "тёплое питьё|тёплый чай с мёдом (если нет аллергии)|частые полоскания|не курить",
        "0:58:0", "не пейте очень горячие напитки"
    ]);
    KB_DEFS.push([
        "laryngitis", "Ларингит", "physical", false, "J04", "лор",
        "Осиплость или пропавший голос, сухой кашель — часто после крика или простуды.",
        "hoarse*1.3!, dry_throat*0.7, cough*0.5, sore_throat*0.4",
        "", "говорите шёпотом и меньше|тёплое питьё|увлажните воздух|не тренируйте голос",
        "0:58:0", "не шепчите силой — это тоже нагрузка на связки"
    ]);
    KB_DEFS.push([
        "rhinitis", "Ринит (насморк)", "physical", false, "J30", "терапевт",
        "Заложенности носа и чихание без высокой температуры — чаще всего аллергия или простуда.",
        "runny_nose*1.1!, stuffed_nose*1.0, sneezing*0.8, eye_red*0.3",
        "temp>37.6", "промывайте нос солевым раствором|уберите пыльные предметы из спальни|следите, помогает ли проветривание|если длится больше 10 дней — к врачу",
        "0:58:0", "не применяйте сосудосуживающие капли дольше 5 дней"
    ]);
    KB_DEFS.push([
        "bronchitis", "Бронхит", "physical", false, "J20", "терапевт",
        "Кашель с мокротой после простуды, температура обычно небольшая, грудная клетка устаёт.",
        "cough*1.3!, sputum*1.1, cough_wet*1.0, fever*0.4, chest_tight*0.3",
        "", "много воды|проветривайте комнату|не курите и не дышите табачным дымом|к врачу, если кашель дольше 2 недель",
        "0:112:0", "не принимайте антибиотики без назначения врача"
    ]);
    KB_DEFS.push([
        "pneumonia", "Пневмония", "physical", true, "J18", "терапевт",
        "Температура с одышкой, кашель и боль в груди при дыхании — такая картина требует проверки лёгких.",
        "fever*1.0!, dyspnea*1.2!, cough*0.8, chest_tight*0.6, weakness*0.5",
        "red:chest_pain|temp>38.5", "вызовите врача на дом|не ходите на работу|держите воду рядом|измеряйте сатурацию, если есть прибор",
        "0:112:0|39:112:0", "не лечитесь антибиотиками самостоятельно"
    ]);
    KB_DEFS.push([
        "asthma", "Бронхиальная астма или бронхоспазм", "physical", false, "J45", "пульмонолог",
        "Свисты и сжатие в груди, одышка после нагрузки — классическая картина сужения бронхов.",
        "wheezing*1.3!, dyspnea*1.0, chest_tight*1.0, cough_night*0.6",
        "red:dyspnea_rest", "сядьте, откройте окно|если есть ингалятор — используйте по инструкции|избегайте аллергенов и холодного воздуха|к врачу за планом лечения",
        "0:112:0", "не откладывайте помощь, если не хватает воздуха"
    ]);
    KB_DEFS.push([
        "pleuritis", "Плеврит или воспаление оболочки лёгких", "physical", true, "R09", "терапевт",
        "Колющая боль в груди, которая усиливается при глубоком вдохе, — важно исключить воспаление.",
        "chest_pain*1.0!, fever*0.6, dyspnea*0.8, cough*0.4",
        "", "обратитесь к врачу в ближайшие дни|дышите неглубоко, пока болит|уточните, есть ли температура",
        "0:112:0", "не терпите боль и не принимайте антибиотики сами"
    ]);
    KB_DEFS.push([
        "tuberculosis_check", "Туберкулёз (только для проверки)", "physical", true, "A15", "фтизиатр",
        "Кашель больше 3 недель, ночной пот и потеря веса — повод исключить туберкулёз, даже если кажется, что это просто простуда.",
        "cough*1.0!, sweat_night*1.0, weight_loss*1.0, fatigue*0.5",
        "age<3", "сделайте флюорографию или рентген|к фтизиатру|при кашле с кровью — срочно к врачу",
        "0:112:0", "не скрывайте длительный кашель"
    ]);
    KB_DEFS.push([
        "migraine", "Мигрень", "physical", false, "G43", "невролог",
        "Сильная головная боль с одной стороны, тошнота и непереносимость света/звука — типичная мигрень.",
        "head_throbbing*1.3!, head_one_side*1.0, nausea*0.6, light_hurts*0.9, sound_hurts*0.7, vision_blur*0.4",
        "temp>37.5", "в тёмной тихой комнате|спите или отдохните|оборотное обезболивающее на старте приступа — уточните у фармацевта|ведите дневник приступов",
        "0:112:0", "не переносите приступ на ногах, если он повторяется"
    ]);
    KB_DEFS.push([
        "tension_headache", "Головная боль напряжения", "physical", false, "G44.2", "невролог",
        "Голова сдавливает как обручем, боль умеренная и разлитая, часто к вечеру после напряжения.",
        "head_pressure*1.3!, headache*0.6, neck_stiff*0.4, fatigue*0.3",
        "red:thunder_head|temp>37.5", "прогуляйтесь 15 минут|разомните шею и плечи|чаще делайте перерывы за экраном|настройте сон",
        "0:58:0", "не откладывайте обследование, если боль меняет характер"
    ]);
    KB_DEFS.push([
        "meningitis", "Менингит (срочно)", "physical", true, "G00–G03", "скорую помощь",
        "Сильная головная боль, температура и невозможность прижать подбородок к груди — это опасная комбинация.",
        "headache*1.0!, fever*0.8, neck_stiff*1.5!, light_hurts*0.6, confusion*0.8",
        "red:neck_stiff|red:confusion", "звоните 112 сразу|не ждите до утра|сообщите о высокой температуре и ригидности шеи",
        "0:112:0", "не оставайтесь один, пока не приедет помощь"
    ]);
    KB_DEFS.push([
        "thunder_headache", "Внезапная сильнейшая головная боль", "physical", true, "G44.0", "скорую помощь",
        "Боль, которая достигла максимума за секунды — такой сценарий требует исключения кровоизлияния.",
        "thunder_head*1.5!, headaches*0", "red:thunder_head", "звоните 112|не вставайте резко|не принимайте препараты, если сложно глотать",
        "0:112:0", "не ждите «пока само пройдёт»"
    ]);
    KB_DEFS.push([
        "hypertension", "Повышенное давление", "physical", false, "I10", "кардиолог",
        "Головная боль в затылке, шум в ушах и чувство жара нередко сопровождают высокое давление.",
        "bp_high*1.3!, headache*0.4, face_flush*0.5, tinnitus*0.3, chest_pain*0.3",
        "age>35", "измерьте давление через 5 минут покоя|снизьте соль и алкоголь|записывайте цифры|при давлении выше 180 к врачу",
        "0:112:0", "не принимайте препараты от давления по совету знакомых"
    ]);
    KB_DEFS.push([
        "hypotension", "Пониженное давление", "physical", false, "I95", "терапевт",
        "Слабость, потемнение в глазах при вставании и головокружение часто появляются при низком давлении.",
        "bp_low*1.3!, dizziness*0.8, faint*0.6, weakness*0.5, fatigue*0.4",
        "", "пейте больше воды|вставайте медленно|не пропускайте завтрак|измерьте давление лежа и стоя",
        "0:112:0", "не пейте кофе вместо сна"
    ]);
    KB_DEFS.push([
        "arrhythmia", "Нарушение ритма сердца", "physical", false, "I47–I49", "кардиолог",
        "Сердце «замирает» или бьётся быстрее обычного — важно зафиксировать ритм и обсудить с врачом.",
        "palpitations*1.3!, fast_pulse*1.0, chest_tight*0.4, dizziness*0.4",
        "", "посчитайте пульс за минуту|если приступ длится больше 10 минут — вызовите врача|ограничьте кофе и энергетики",
        "0:112:0|67(1):112:0", "не игнорируйте частые перебои"
    ]);
    KB_DEFS.push([
        "angina_heart", "Стенокардия", "physical", true, "I20", "кардиолог",
        "Давящая боль в груди при нагрузке, которая отдаёт в руку, шею или челюсть, — повод проверить сердце.",
        "chest_pain*1.2!, chest_pressure*1.0, chest_pain_left*1.0, dyspnea*0.6, cold_sweat*0.5",
        "red:chest_pain", "при боли в покое — сразу 112|не водите машину с болью в груди|опишите врачу, что вызывает боль",
        "0:112:0", "не «перетерпливайте» боль в груди в надежде, что отпустит"
    ]);
    KB_DEFS.push([
        "heart_attack", "Инфаркт (срочно)", "physical", true, "I21–I22", "скорую помощь",
        "Сильная сжимающая боль в груди, холодный пот и страх — это может быть инфаркт.",
        "chest_pain*1.5!, chest_pain_left*1.2, cold_sweat*0.9, dyspnea*0.8, nausea*0.3",
        "red:chest_pain|red:chest_dyspnea", "звоните 112 немедленно|сядьте и не идите пешком|не принимайте новые лекарства без врача",
        "0:112:0", "не везите себя в больницу своим ходом при сильной боли"
    ]);
    KB_DEFS.push([
        "edema_heart", "Задержка жидкости при проблемах сердца", "physical", false, "I50", "кардиолог",
        "Отёки ног к вечеру, одышка и быстрый набор веса часто связаны с работой сердца.",
        "swollen_legs*1.3!, dyspnea*0.6, fatigue*0.5, weight_gain*0.4",
        "", "поднимите ноги отдыхая|посчитайте, как быстро нарастают отёки|измерьте вес утром|обсудите с кардиологом",
        "0:112:0", "не ограничивайте воду самостоятельно, не обсудив с врачом"
    ]);
    KB_DEFS.push([
        "post_stroke", "Последствия инсульта или риск сосудистой катастрофы", "physical", true, "I63–I64", "невролог",
        "Слабость с одной стороны, онемение и нарушение речи — признаки нарушения кровоснабжения мозга.",
        "weak_side*1.5!, face_droop*1.5, speech_loss*1.5, numbness*0.7",
        "red:stroke", "звоните 112 немедленно|запомните время начала симптомов|не давайте еду и питьё, если трудно глотать",
        "0:112:0", "не ждите, что пройдёт само"
    ]);
    KB_DEFS.push([
        "gastritis", "Гастрит", "physical", false, "K29", "гастроэнтеролог",
        "Жжение и боль в подложечной области после еды, тошнота — чаще всего раздражение слизистой желудка.",
        "belly_upper*1.2!, heartburn*0.8, nausea*0.6, burp*0.5, appetite_lost*0.4",
        "", "ешьте часто и небольшими порциями|уберите острое и кислое на неделю|не ложитесь сразу после еды|если боль не проходит неделю — к врачу",
        "0:112:0", "не принимайте соду от жжения"
    ]);
    KB_DEFS.push([
        "gerd", "ГЭРБ (заброс кислоты из желудка)", "physical", false, "K21", "гастроэнтеролог",
        "Жжение за грудиной и кислый привкус после еды — типичная картина рефлюкса.",
        "heartburn*1.5!, sour_taste*1.0, burp*0.6, chest_pain*0.4, cough*0.2",
        "", "не ешьте за 2–3 часа до сна|спите с приподнятым изголовьем|уберите кофе и алкоголь|если жжение дольше 2 недель — к врачу",
        "0:112:0", "не принимайте препараты без назначения постоянно"
    ]);
    KB_DEFS.push([
        "ulcer", "Язва желудка или двенадцатиперстной кишки", "physical", false, "K25–K26", "гастроэнтеролог",
        "Боль в верхней части живота натощак или ночью — повод обсудить язвенную болезнь с врачом.",
        "belly_upper*1.3!, heartburn*0.7, nausea*0.5, black_stool*0.4, appetite_lost*0.4",
        "red:black_stool", "не ешьте острое и не голодайте|откажитесь от алкоголя|к гастроэнтерологу за обследованием",
        "0:112:0", "не принимайте обезболивающие из группы НПВС натощак"
    ]);
    KB_DEFS.push([
        "gallstones", "Камни в желчном пузыре", "physical", false, "K80", "гастроэнтеролог",
        "Колика в правом подреберье после жирной еды — частый симптом камней.",
        "belly_upper*1.0!, belly_right*0.9, nausea*0.6, vomit*0.3",
        "red:belly_right_strong|temp>38.5", "жирное и жареное уберите|пейте воду|при сильной боли справа — 112",
        "0:112:0", "не лечитесь растительным маслом и «чистками»"
    ]);
    KB_DEFS.push([
        "pancreatitis", "Панкреатит (срочно)", "physical", true, "K85", "скорую помощь",
        "Сильная опоясывающая боль в животе, тошнота и рвота — это требует срочной проверки поджелудочной.",
        "belly_ache*1.2!, belly_upper*1.0, vomit*1.0, nausea*0.8, belly_waist*0.8",
        "red:belly_strong", "звоните 112 или скорую|не ешьте и не пейте до осмотра|примите удобную позу",
        "0:112:0", "не принимайте обезболивающее, чтобы «дождаться утра»"
    ]);
    KB_DEFS.push([
        "appendicitis", "Аппендицит (срочно)", "physical", true, "K35–K37", "скорую помощь",
        "Боль смещается в правый нижний угол живота, усиливается при ходьбе, появляется температура.",
        "belly_right_low*1.5!, belly_ache*1.0, nausea*0.7, fever*0.6, appetite_lost*0.5",
        "red:belly_right_strong|temp>38", "звоните 112 сразу|не ешьте|опишите врачу, как начиналась боль",
        "0:112:0", "не ставьте грелку и не принимайте слабительное"
    ]);
    KB_DEFS.push([
        "gastroenteritis", "Гастроэнтерит", "physical", false, "A09", "терапевт",
        "Понос и рвота вместе с температурой — чаще всего кишечная инфекция.",
        "diarrhea*1.3!, vomit*1.2, nausea*0.8, fever*0.5, belly_ache*0.6",
        "", "пейте воду и солевой раствор маленькими порциями|ешьте легко|держите чистые руки|к врачу, если не можете пить",
        "0:112:0", "не принимайте «останавливающие» препараты без врача"
    ]);
    KB_DEFS.push([
        "food_poisoning", "Пищевое отравление", "physical", false, "A05", "терапевт",
        "Тошнота и понос через несколько часов после подозрительной еды — типичная картина на кухонную инфекцию.",
        "vomit*1.3!, diarrhea*1.3, nausea*1.0, belly_ache*0.7, fever*0.3",
        "", "восполняйте жидкость|ешьте небольшими порциями|следите за цветом мочи|к врачу при крови в стуле",
        "0:112:0", "не принимайте антибиотики без врача"
    ]);
    KB_DEFS.push([
        "ibs", "Синдром раздражённого кишечника", "physical", false, "K58", "гастроэнтеролог",
        "Вздутие, чередование запора и поноса с болью, которая облегчается после туалета.",
        "bloating*1.2!, belly_ache*0.9, diarrhea*0.7, constipation*0.7, mucho_gas*0.8",
        "", "ведите дневник питания|ешьте регулярно|двигайтесь каждый день|обсудите с врачом стресс и сон",
        "0:112:0", "не садитесь на жёсткие диеты самостоятельно"
    ]);
    KB_DEFS.push([
        "constipation", "Запор", "physical", false, "K59.0", "терапевт",
        "Стул реже 3 раз в неделю и натуживание — повод наладить воду, клетчатку и движение.",
        "constipation*1.5!, bloating*0.6, mucho_gas*0.4, belly_ache*0.3",
        "", "пейте больше воды|добавьте клетчатку|не сидите подолгу в туалете|если нет стула дольше недели — к врачу",
        "0:58:0", "не принимайте слабительное постоянно"
    ]);
    KB_DEFS.push([
        "hemorrhoid", "Геморрой или трещина", "physical", false, "K64", "колопроктолог",
        "Боль и кровь при дефекации часто связаны с геморроем или трещиной.",
        "blood_stool*1.2!, pain_defecation*1.2, constipation*0.6, bleeding_paper*1.0",
        "age>18", "пейте воду и добавьте клетчатку|не сидите долго в туалете|тёплые сидячие ванны по 10 минут|к врачу, если кровь часто",
        "0:112:0", "не стесняйтесь — это частая и лечимая проблема"
    ]);
    KB_DEFS.push([
        "cystitis", "Цистит", "physical", false, "N30", "уролог",
        "Резь при мочеиспускании и частые позывы — типичный признак воспаления мочевого пузыря.",
        "pain_urine*1.4!, freq_urine*1.2, dark_urine*0.6, pelvic_pain*0.4",
        "", "пейте воду|не кутайтесь в синтетику|к врачу за анализом мочи|обезболивающее — уточните у фармацевта",
        "0:112:0", "не занимайтесь самолечением антибиотиками"
    ]);
    KB_DEFS.push([
        "pyelonephritis", "Пиелонефрит", "physical", true, "N10–N12", "уролог",
        "Боль в пояснице и температура вместе с проблемами мочеиспускания — повод исключить воспаление почек.",
        "flank_pain*1.4!, fever*1.0, pain_urine*0.7, chills*0.6, lumbar_pain*0.6",
        "temp>38", "к врачу в ближайшие часы|пейте воду|не грей поясницу до осмотра",
        "0:112:0", "не принимайте антибиотики без анализа"
    ]);
    KB_DEFS.push([
        "kidney_stone", "Камень в почке", "physical", false, "N20–N23", "уролог",
        "Сильная волнообразная боль в боку, отдающая в живот и пах, часто с кровью в моче.",
        "flank_pain*1.5!, blood_urine*1.0, pain_urine*0.6, nausea*0.4",
        "red:flank_pain_strong", "пейте воду|примите безрецептурное обезболивающее по инструкции|к врачу при сильной боли или температуре",
        "0:112:0|38:112:0", "не терпите боль часами"
    ]);
    KB_DEFS.push([
        "prostatitis", "Простатит", "physical", false, "N41", "уролог",
        "Боль в области таза, частое мочеиспускание и дискомфорт у мужчин — показания к визиту к урологу.",
        "pelvic_pain*1.2!, freq_urine*1.0, pain_urine*0.6, urine_dribble*0.5",
        "sex:m", "к урологу|пейте воду|избегайте переохлаждения|спите достаточно",
        "0:112:0", "не перегревайтесь в бане при обострении"
    ]);
    KB_DEFS.push([
        "male_uti", "Инфекция мочевых путей (мужчины)", "physical", false, "N39", "уролог",
        "Резь и частое мочеиспускание у мужчин — повод проверить мочевые пути.",
        "pain_urine*1.2!, freq_urine*1.0, discharge*0.6, dark_urine*0.5",
        "sex:m", "к урологу|пейте воду|не задерживайте мочу",
        "0:112:0", "не лечитесь антибиотиками самостоятельно"
    ]);
    KB_DEFS.push([
        "uti", "Инфекция мочевых путей", "physical", false, "N39", "уролог",
        "Частое и болезненное мочеиспускание с мутной мочой — частый признак инфекции.",
        "pain_urine*1.2!, freq_urine*1.1, dark_urine*0.6, flank_pain*0.4",
        "", "пейте воду|к врачу за анализом мочи|если поднимается температура — срочно",
        "0:112:0", "не принимайте антибиотики без врача"
    ]);
    KB_DEFS.push([
        "anemia", "Анемия", "physical", false, "D50–D64", "терапевт",
        "Слабость, бледность, одышка при нагрузке и тяга к льду — возможный дефицит железа.",
        "fatigue*1.0, pale_skin*1.2!, weakness*0.8, cold_hands*0.7, hair_loss*0.4, dyspnea*0.3",
        "", "сдайте общий анализ крови|включите продукты с железом|уточните приём витаминов|не занимайтесь самодиагностикой",
        "0:112:0", "не начинайте железо без анализа"
    ]);
    KB_DEFS.push([
        "hypothyroid", "Гипотиреоз", "physical", false, "E03", "эндокринолог",
        "Зябкость, сухость кожи, набор веса и сонливость часто идут вместе при снижении щитовидной железы.",
        "cold_intolerance*1.2!, fatigue*1.0, weight_gain*0.8, dry_skin*0.8, hair_loss*0.5, constipation*0.4",
        "", "сдайте ТТГ и гормоны щитовидной железы|не садитесь на жёсткие диеты|к эндокринологу",
        "0:112:0", "не принимайте гормоны по совету из интернета"
    ]);
    KB_DEFS.push([
        "hyperthyroid", "Тиреотоксикоз", "physical", false, "E05", "эндокринолог",
        "Тахикардия, потеря веса при хорошем аппетите и потливость — повод проверить щитовидную железу.",
        "palpitations*1.0!, weight_loss*1.0, sweating*0.8, tremor*0.7, heat_intolerance*0.8",
        "", "сдайте ТТГ|к эндокринологу|измерьте пульс",
        "0:112:0", "не решайте вопрос самостоятельно"
    ]);
    KB_DEFS.push([
        "diabetes", "Сахарный диабет или нарушение глюкозы", "physical", false, "E10–E14", "эндокринолог",
        "Постоянная жажда, частое мочеиспускание и потеря веса — комбинация, которую нельзя откладывать.",
        "thirst*1.3!, freq_urine*1.0, weight_loss*0.9, fatigue*0.7, vision_blur*0.4",
        "age>35", "сдайте глюкозу натощак|проверьте HbA1c|обратите внимание на раны и кожу|к эндокринологу",
        "0:112:0", "не «пересиживайте» жажду сладкими напитками"
    ]);
    KB_DEFS.push([
        "hypoglycemia", "Низкий сахар крови", "physical", false, "E16", "эндокринолог",
        "Дрожь, холодный пот и сильный голод после пропуска еды могут быть признаком гипогликемии.",
        "tremor*1.0!, cold_sweat*1.0, hunger_attacks*1.0, weakness*0.8, dizziness*0.6",
        "", "съешьте что-то сладкое и быстрое при симптомах|не пропускайте приёмы пищи|проверьте сахар|к врачу при повторениях",
        "0:112:0", "не садитесь за руль при дрожи и слабости"
    ]);
    KB_DEFS.push([
        "vitamin_d", "Дефицит витамина D", "physical", false, "E55", "терапевт",
        "Усталость, боль в мышцах и низкое настроение зимой могут быть связаны с дефицитом витамина D.",
        "fatigue*0.8!, muscle_pain*0.8, low_mood*0.5, cold_hands*0.3",
        "", "сдайте 25(OH)D|гуляйте на солнце|обсудите с врачом дозу витамина D",
        "0:112:0", "не пейте мегадозы без анализа"
    ]);
    KB_DEFS.push([
        "vitamin_b12", "Дефицит витамина B12", "physical", false, "E53", "терапевт",
        "Покалывание в руках и ногах, утомляемость и бледность — возможный дефицит B12.",
        "tingling*1.0!, fatigue*0.8, pale_skin*0.6, memory*0.5, mouth_sores*0.5",
        "", "сдайте B12 и общий анализ крови|обсудите питание и приём добавок с врачом",
        "0:112:0", "не заменяйте анализ на догадки"
    ]);
    KB_DEFS.push([
        "dehydration", "Обезвоживание", "physical", false, "E86", "терапевт",
        "Тёмная моча, жажда и сухость во рту часто появляются при недостатке жидкости или жаре.",
        "thirst*1.2!, dark_urine*1.0, dry_throat*0.8, dizziness*0.5, fatigue*0.4",
        "", "пейте воду маленькими порциями|избегайте жары|отдыхайте в тени",
        "0:112:0", "не пейте много воды залпом после сильного обезвоживания"
    ]);
    KB_DEFS.push([
        "heat_stroke", "Тепловой удар (срочно)", "physical", true, "T67", "скорую помощь",
        "Горячая сухая кожа, слабость и спутанность в жару — состояние, опасное для жизни.",
        "confusion*1.0!, fatigue*0.8, dizziness*0.8, hot_room*1.0, face_flush*0.7",
        "red:confusion|temp>39.5", "отведите человека в прохладу|снимите лишнюю одежду|звоните 112 при спутанности",
        "0:112:0", "не давайте горячие напитки и не оставляйте одного"
    ]);
    KB_DEFS.push([
        "blood_pressure_crisis", "Гипертонический криз (срочно)", "physical", true, "I16", "скорую помощь",
        "Резкий подъём давления с сильной головной болью и тошнотой опасен для сосудов.",
        "bp_high*1.5!, headache*0.8, face_flush*0.6, chest_pain*0.5, confusion*0.6",
        "red:chest_pain", "измерьте давление|звоните 112 при давлении выше 180/120|не принимайте препараты без меры",
        "0:112:0", "не глотайте сразу горсть таблеток"
    ]);
    KB_DEFS.push([
        "glaucoma_eye", "Глаукома (острое состояние)", "physical", true, "H40", "офтальмолог",
        "Сильная боль в глазу, радуги и падение зрения — экстренный случай для глазного врача.",
        "eye_red*1.0!, vision_blur*0.8, headache*0.5, nausea*0.5",
        "red:eye_pain_strong", "обратитесь в глазную неотложку сегодня|не трите глаз",
        "0:112:0", "не капайте капли без осмотра"
    ]);
    KB_DEFS.push([
        "osteo_radiculitis", "Остеохондроз, радикулит", "physical", false, "M42–M54", "невролог",
        "Боль в спине, отдающая в ногу, после нагрузки или неудобной позы.",
        "back_pain*1.2!, leg_pain_walk*0.8, back_pain_morning*0.8, numbness*0.4",
        "red:loss_of_control", "не поднимайте тяжести|двигайтесь мягко|тёплый сухой компресс не более 20 минут|к врачу, если слабость в ноге",
        "0:112:0", "не делайте самодельных растяжек при острой боли"
    ]);
    KB_DEFS.push([
        "arthritis", "Артрит", "physical", false, "M05–M14", "ревматолог",
        "Утренняя скованность суставов и отёк, больше часа утром — повод проверить суставы.",
        "joint_pain*1.2!, joint_swell*1.0, stiffness_morning*1.0, fatigue*0.3",
        "", "не переохлаждайтесь|ешьте регулярно|к ревматологу за анализом|записывайте утреннюю скованность",
        "0:112:0", "не занимайтесь самомассажем на горячих суставах"
    ]);
    KB_DEFS.push([
        "gout", "Подагра", "physical", false, "M10", "ревматолог",
        "Внезапная боль в большом пальце ноги ночью с покраснением — классический приступ подагры.",
        "big_toe*1.5!, joint_pain*1.0, joint_hot*0.8, red_eye*0",
        "", "пейте воду|не употребляйте алкоголь|примите обезболивающее по инструкции|к врачу",
        "0:112:0", "не перетягивайте ногу эластичным бинтом"
    ]);
    KB_DEFS.push([
        "strain", "Растяжение или мышечная боль", "physical", false, "T14.3", "терапевт",
        "Боль после нагрузки или неудобного движения без отёка и деформации.",
        "muscle_pain*1.2!, strain*1.2, back_pain*0.4",
        "red:injury_severe", "покой и прохладный компресс 15 минут|не растягивайте через боль|постепенно возвращайтесь к нагрузке",
        "0:112:0", "не делайте разогревающие компрессы в первые сутки"
    ]);
    KB_DEFS.push([
        "fracture", "Перелом (срочно)", "physical", true, "S42–S92", "травмпункт",
        "Сильная боль, деформация и невозможность опереться — нужно исключить перелом.",
        "injury*1.0!, swelling_note*0.8, numbness*0.4",
        "red:injury_deformity", "зафиксируйте конечность|звоните 112|не пытайтесь вправить сами",
        "0:112:0", "не вставайте на ногу через боль"
    ]);
    KB_DEFS.push([
        "apnea", "Апноэ во сне", "physical", false, "G47.3", "сомнолог",
        "Остановки дыхания во сне и дневная сонливость — важный фактор риска.",
        "snore*1.2, night_breath_stop*1.5!, day_sleepy*1.0, not_rested*0.8",
        "age>30", "попросите близкого понаблюдать дыхание во сне|не спите на спине|к сомнологу",
        "0:112:0", "не садитесь за руль при сильной дневной сонливости"
    ]);
    KB_DEFS.push([
        "restless_legs", "Синдром беспокойных ног", "physical", false, "G25.8", "сомнолог",
        "Неприятные ощущения в ногах вечером и желание шевелить ими — часто мешает засыпать.",
        "restless_legs*1.5!, insomnia*0.5, fatigue*0.3",
        "", "прогуляйтесь вечером|уберите кофе после 14:00|к сомнологу или неврологу",
        "0:58:0", "не принимайте снотворное без врача"
    ]);
    KB_DEFS.push([
        "chronic_fatigue", "Хроническая усталость", "physical", false, "G93.3", "терапевт",
        "Усталость не проходит после отдыха, плохой сон и снижение сил — нужно исключить причины.",
        "chronic_fatigue*1.4!, fatigue*0.8, concentration*0.5, not_rested*0.5",
        "", "начните с анализов крови и щитовидной железы|настройте сон|постепенно возвращайте нагрузку|к врачу",
        "0:112:0", "не пытайтесь «перетерпеть» и тренироваться через силу"
    ]);
    KB_DEFS.push([
        "pms", "ПМС", "physical", false, "N94.3", "гинеколог",
        "Настроение и тело меняются за неделю до месячных, и симптомы повторяются каждый цикл.",
        "irritability*0.8!, mood_swings*0.8, breast_pain*0.8, bloating*0.6",
        "sex:f|age<45", "ведите календарь симптомов|двигайтесь каждый день|если сильно мешает — к гинекологу",
        "0:112:0", "не списывайте на гормоны любой дискомфорт"
    ]);
    KB_DEFS.push([
        "dysmenorrhea", "Болезненные месячные", "physical", false, "N94.6", "гинеколог",
        "Спастическая боль внизу живота в первые дни цикла с тошнотой и слабостью.",
        "period_pain*1.4!, nausea*0.3, lower_belly*0.8, headache*0.2",
        "sex:f|age<45", "тепло на живот|безрецептурное обезболивающее по инструкции|к гинекологу, если боль мешает жить",
        "0:112:0", "не терпите боль, если она останавливает вашу жизнь"
    ]);
    KB_DEFS.push([
        "menopause", "Климакс", "physical", false, "N95", "гинеколог",
        "Приливы, нарушение сна и перепады настроения в возрасте около 45–55 — типичная картина.",
        "hot_flashes*1.2!, mood_swings*0.6, insomnia*0.4, sweat_night*0.6",
        "sex:f|age>40", "ведите дневник приливов|уберите горячие напитки вечером|к гинекологу за обсуждением терапии",
        "0:112:0", "не меняйте себе гормональную терапию самостоятельно"
    ]);
    KB_DEFS.push([
        "allergy", "Аллергия", "physical", false, "T78", "аллерголог",
        "Реакция на цветение или пищу с зудом и покраснением — вероятна аллергия.",
        "itching*1.2!, rash*1.0, sneezing*0.6, itch_eyes*0.8, runny_nose*0.5",
        "red:allergy_breath", "примите антигистаминное по инструкции|избегайте контакта|при отёке горла — 112",
        "0:112:0", "не проверяйте аллергены самостоятельно"
    ]);
    KB_DEFS.push([
        "urticaria", "Крапивница", "physical", false, "L50", "дерматолог",
        "Волдыри, похожие на ожоги крапивы, с сильным зудом — реакция кожи на раздражитель.",
        "urticaria*1.5!, itching*1.2, rash*0.6",
        "red:allergy_breath", "прохладный компресс|антигистаминное по инструкции|при затруднении дыхания — 112",
        "0:112:0", "не расчёсывайте и не обливайтесь горячей водой"
    ]);
    KB_DEFS.push([
        "conjunctivitis", "Конъюнктивит", "physical", false, "H10", "офтальмолог",
        "Покраснение глаз с отделяемым и зудом — чаще всего воспаление конъюнктивы.",
        "eye_red*1.4!, eye_discharge*1.0, itch_eyes*0.8",
        "", "не трогайте глаза грязными руками|своё полотенце|к врачу за каплями",
        "0:112:0", "не капайте чужие капли"
    ]);
    KB_DEFS.push([
        "stye", "Ячмень", "physical", false, "H00", "офтальмолог",
        "Болезненная шишка на веке с покраснением — чаще всего ячмень.",
        "eye_lid_bump*1.5!, eye_red*0.6, eye_discharge*0.4",
        "", "тёплый компресс 10 минут 3 раза в день|не сдавливайте|к врачу, если не проходит за неделю",
        "0:112:0", "не прокалывайте гнойник"
    ]);
    KB_DEFS.push([
        "dry_eye", "Синдром сухого глаза", "physical", false, "H04.1", "офтальмолог",
        "Жжение и «песок» в глазах после экрана — характерно для сухого глаза.",
        "eye_dry*1.5!, itch_eyes*0.5, vision_blur*0.3",
        "", "делайте паузы за экраном|моргайте чаще|увлажняющие капли обсудите с врачом",
        "0:58:0", "не поддерживайте глаза «работающими» каплями без врача"
    ]);
    KB_DEFS.push([
        "caries", "Кариес", "physical", false, "K02", "стоматолог",
        "Ночная пульсирующая боль и реакция на сладкое — частые признаки кариеса.",
        "tooth_pain*1.5!, cold_sensitive_teeth*1.0",
        "", "чистите зубы 2 раза в день|избегайте сладкого на ночь|к стоматологу",
        "0:112:0", "не прикладывайте обезболивающее прямо на десну"
    ]);
    KB_DEFS.push([
        "gingivitis", "Гингивит", "physical", false, "K05", "стоматолог",
        "Кровоточивость дёсен при чистке зубов — повод к стоматологу.",
        "gums_blood*1.5!, tooth_pain*0.3",
        "", "мягкая щётка|чистите аккуратно, но регулярно|к стоматологу на чистку",
        "0:58:0", "не бросайте чистку из-за крови"
    ]);
    KB_DEFS.push([
        "herpes", "Герпес", "physical", false, "B00", "терапевт",
        "Покалывание и пузырьки на губе перед простудой — типичная герпесная инфекция.",
        "herpes_lips*1.5!, mouth_sores*0.6",
        "", "держите чистую кожу|не целуйтесь и не трогайте пузырьки|противовирусная мазь по инструкции",
        "0:58:0", "не ковыряйте корку"
    ]);
    KB_DEFS.push([
        "fungus", "Грибок кожи или ногтей", "physical", false, "B35", "дерматолог",
        "Зуд и шелушение между пальцами ног или изменение ногтя — вероятна грибковая инфекция.",
        "fungus_skin*1.5!, itch_feet*1.0, nail_changes*0.8, rash*0.3",
        "", "держите кожу сухой|меняйте носки ежедневно|своё полотенце|к дерматологу",
        "0:58:0", "не используйте чужие противогрибковые препараты"
    ]);
    KB_DEFS.push([
        "dermatitis", "Дерматит", "physical", false, "L30", "дерматолог",
        "Шелушение и зуд в ответ на контакт с бытовой химией или косметикой.",
        "dry_skin*1.0, rash*1.0!, itching*1.0, red_patches*0.8",
        "", "уберите новый порошок или крем|прохладный компресс|нейтральный крем|к дерматологу",
        "0:58:0", "не расчёсывайте кожу"
    ]);
    KB_DEFS.push([
        "eczema", "Экзема", "physical", false, "L20", "дерматолог",
        "Сухие зудящие пятна, которые то проходят, то возвращаются — характерно для экзематозной кожи.",
        "eczema_skin*1.5!, itching*1.2, dry_skin*1.0, cracks_hints*0.6",
        "", "увлажняйте кожу|не принимайте горячий душ|одежда из мягких тканей|к дерматологу",
        "0:58:0", "не используйте гормональные мази без врача"
    ]);
    KB_DEFS.push([
        "acne", "Акне", "physical", false, "L70", "дерматолог",
        "Высыпания на лице и спине с жирностью кожи — частая проблема, которая решается с врачом.",
        "rash*1.5!, itching*0.8, red_patches*0.6",
        "age<30", "умывайтесь мягким средством 2 раза в день|не выдавливайте|не пробуйте 5 новых средств сразу|к дерматологу",
        "0:58:0", "не давите воспаления"
    ]);
    KB_DEFS.push([
        "depression", "Депрессивный эпизод", "mental", false, "F32–F33", "психиатр или психотерапевт",
        "Подавленное настроение и потеря интереса в течение 2 недель и дольше — основная картина депрессии. Это лечится.",
        "low_mood*1.4!, anhedonia*1.4!, fatigue*1.0, insomnia*0.9, concentration*0.8, guilt*0.7, hopelessness*0.9, apathy*0.8, appetite_lost*0.5, empty*0",
        "dur:d3", "не оставайтесь один — расскажите близкому|к психотерапевту или психиатру: это обычный приём, а не «слабость»|двигайтесь понемногу каждый день|если мысли о вреде себе — звоните 112",
        "0:112:0", "не ждите «перетерпится» и не начинайте медикаменты без врача"
    ]);
    KB_DEFS.push([
        "dysthymia", "Дистимия (хроническая подавленность)", "mental", false, "F34.1", "психотерапевт",
        "Долгая, тянущаяся месяцами подавленность без яркого эпизода, но с постоянной нехваткой радости.",
        "low_mood*1.2!, apathy*0.7, anhedonia*0.6, fatigue*0.4, hopelessness*0.4",
        "dur:m1", "психотерапия — обычно первый шаг|ведите заметки о настроении|не изолируйтесь|к специалисту",
        "0:112:0", "не считайте это «характером»"
    ]);
    KB_DEFS.push([
        "gad", "Генерализованная тревожность", "mental", false, "F41.1", "психотерапевт",
        "Постоянное напряжение и тревога о разном в течение недель, сложно расслабиться даже без повода.",
        "anxiety*1.2!, worry_many*0.9, tension*0.8, concentration*0.5, insomnia*0.4, irritability*0.4",
        "dur:d3", "дыхательное упражнение 4–6 (вдох 4, выдох 6) 3 минуты|ограничьте кофе|психотерапия хорошо помогает|если сильно мешает жить — к врачу",
        "0:112:0", "не пейте алкоголь, чтобы «успокоиться»"
    ]);
    KB_DEFS.push([
        "panic_disorder", "Панические атаки", "mental", false, "F41.0", "психотерапевт",
        "Внезапные приступы сильного страха с сердцебиением и нехваткой воздуха, страх повторения.",
        "panic*1.5!, fear*1.0, palpitations*0.8, dyspnea*0.6, dizziness*0.4, sweat_note*0",
        "", "напомните: это очень неприятно, но не смертельно|медленное дыхание|избегайте места, где было страшно, постепенно возвращайтесь туда|к психотерапевту",
        "0:112:0", "не заводите привычку ходить везде с «спасательной» таблеткой без врача"
    ]);
    KB_DEFS.push([
        "social_anxiety", "Социальная тревожность", "mental", false, "F40.1", "психотерапевт",
        "Сильное волнение перед выступлениями, знакомствами и звонками с мыслями о оценке другими.",
        "social_fear*1.5!, anxiety*0.8, fear*0.6, avoid_note*0",
        "", "сначала маленькие шаги: 1 звонок или вопрос в магазине|написайте, чего боитесь, и обсудите с психотерапевтом|не избегайте полностью",
        "0:112:0", "не убеждайте себя, что «просто стеснительный» — с этим работают"
    ]);
    KB_DEFS.push([
        "ocd", "ОКР (навязчивые мысли и действия)", "mental", false, "F42", "психотерапевт",
        "Повторяющиеся пугающие мысли и ритуалы проверок или мытья, чтобы уменьшить тревогу.",
        "obsessive_thoughts*1.5!, rituals*1.4, anxiety*0.7, fear*0.5",
        "", "пробуйте откладывать ритуал на 2 минуты|записывайте мысли и реакцию|к психотерапевту (КПТ)",
        "0:112:0", "не пытайтесь «выгнать» мысль силой — это усиливает её"
    ]);
    KB_DEFS.push([
        "ptsd", "ПТСР (посттравматическое состояние)", "mental", false, "F43.1", "психотерапевт",
        "Флешбэки, ночные кошмары и избегание после тяжёлого события — телесная реакция на пережитую опасность.",
        "flashbacks*1.5!, nightmares*1.0, fear*0.6, tension*0.6, avoidance_note*0",
        "", "назовите три предмета вокруг, когда накрывает|не оставайтесь один в тяжести|к специалисту по травме — это существует",
        "0:112:0", "не «пересказывайте» травму себе снова и снова без поддержки"
    ]);
    KB_DEFS.push([
        "acute_stress", "Острая стрессовая реакция", "mental", false, "F43.0", "психотерапевт",
        "После тяжелого события — шок, пустота, слёзы, бессонница. Чаще всего это проходит, но требует поддержки.",
        "tension*0.8, tearful*0.8!, insomnia*0.6, anxiety*0.6, numbness*0.5",
        "dur:d1", "позвоните близкому и скажите, что случилось|не принимайте важных решений сутки|если состояние не улучшается 2 недели — к специалисту",
        "0:112:0", "не оставайтесь в одиночестве с шоком"
    ]);
    KB_DEFS.push([
        "burnout_psy", "Выгорание", "mental", false, "F43.8", "психотерапевт",
        "Истощение от долгой нагрузки: нет сил, всё раздражает, работа кажется бессмысленной.",
        "burnout*1.5!, fatigue*0.8, anhedonia*0.6, irritability*0.6, concentration*0.5, sleep_note*0",
        "", "сократите хотя бы одну нагрузку на 2 недели|обсудите реальные обязанности с руководителем|смените фокус: что восстанавливает вас|к психотерапевту",
        "0:112:0", "не берите ещё больше задач «на силе воли»"
    ]);
    KB_DEFS.push([
        "adaptation", "Расстройство адаптации", "mental", false, "F43.2", "психотерапевт",
        "Симптомы появились в течение месяца после серьёзного изменения (переезд, развод, увольнение).",
        "low_mood*0.9!, anxiety*0.9, tearful*0.5, insomnia*0.4",
        "dur:d3", "обсудите, что изменилось и что вы потеряли|сохраняйте рутину и сон|поддержка близких|к специалисту, если не улучшается «к месяцу»",
        "0:112:0", "не сравнивайте себя с другими «сильными» людьми"
    ]);
    KB_DEFS.push([
        "bipolar_manic", "Биполярное расстройство — подъём", "mental", false, "F31.0–F31.2", "психиатр",
        "Подъём с малым сном, повышенной активностью и разговорами, с растущей тратой денег.",
        "mood_high*1.5!, not_need_sleep*1.3, irritability*0.7, elevated_activity*0.8",
        "", "просите близких помогать скуплями и решениями|сократите траты и ночную активность|к психиатру — важно вовремя",
        "0:112:0", "не принимайте важных решений на пике подъёма"
    ]);
    KB_DEFS.push([
        "bipolar_depressive", "Биполярное расстройство — спад", "mental", false, "F31.3–F31.4", "психиатр",
        "Длительная подавленность, когда раньше случался обратный подъём, — нужно обсудить с психиатром.",
        "low_mood*1.3!, apathy*0.7, fatigue*0.5, anhedonia*0.5",
        "", "к психиатру: важно, чтобы врач знал и о прошлых подъёмах|не начинайте терапию самостоятельно",
        "0:112:0", "не используйте алкоголь и стимуляторы как выход"
    ]);
    KB_DEFS.push([
        "insomnia_psy", "Инсомния (бессонница)", "mental", false, "F51.0", "сомнолог",
        "Сложно засыпать или просыпаетесь ночью и не можете уснуть — сон перестаёт восстанавливать.",
        "insomnia*1.5!, early_wake*1.0, not_rested*1.0, day_sleepy*0.6, anxiety*0.3",
        "dur:d3", "вставайте в одно и то же время|уберите телефон за час до сна|если не спится 20 минут — встаньте и подождите|к сомнологу",
        "0:112:0", "не лежите в постели часами, пытаясь уснуть"
    ]);
    KB_DEFS.push([
        "anorexia", "Растройство пищевого поведения — ограничение", "mental", false, "F50.0–F50.1", "психотерапевт",
        "Страх набрать вес и жёсткие ограничения еды, которые уже влияют на здоровье.",
        "strict_eating*1.4!, body_hate*1.2, weight_loss*0.9, fatigue*0.5",
        "", "не оставайтесь с этим в одиночку|сходите к психотерапевту, который работает с eat-расстройствами|не выясняйте истины в зеркале|врачу обязательно",
        "0:112:0", "не садитесь на «ещё stricter» диету"
    ]);
    KB_DEFS.push([
        "bulimia", "Расстройство пищевого поведения — приступы и очищения", "mental", false, "F50.2", "психотерапевт",
        "Приступы переедания с последующей жаждой «исправить» — стыд и цикл, который важно разорвать с помощью.",
        "binge*1.3!, purge*1.4, body_hate*0.9, shame*0.6",
        "", "старайтесь не оставаться с этим один|психотерапия (КПТ) помогает|запишите триггеры приступов|делайте маленькие шаги",
        "0:112:0", "не превращайте «срыв» в наказание себе"
    ]);
    KB_DEFS.push([
        "bed", "Переедание как расстройство", "mental", false, "F50.8", "психотерапевт",
        "Приступы, когда едите быстро и много, не ощущая вкуса, а потом чувствуете тяжесть и вину.",
        "binge*1.4!, overeating_stress*0.9, shame*0.5, weight_gain*0.4",
        "", "елкайте регулярно, не пропускайте|не держите дома «запретные» запасы|психотерапевт или программ помощи|не стыдите себя",
        "0:112:0", "не переходите к голоданию после приступа"
    ]);
    KB_DEFS.push([
        "alcohol_dep", "Зависимость от алкоголя", "mental", false, "F10", "нарколог",
        "Регулярное употребление, нарастание дозы или желание выпить утром — так выглядит зависимость.",
        "cravings*1.2!, alcohol_hint*1.0, tremor*0.6, insomnia*0.4, irritability*0.4",
        "", "обсудите с наркологом, не снимайте «похмелье» новой дозой|не бросайти резко без врача, если пьёте ежедневно|к специалисту",
        "0:112:0", "не бросайте в одиночку при сильной зависимости — это опасно"
    ]);
    KB_DEFS.push([
        "nicotine_dep", "Зависимость от никотина", "mental", false, "F17", "нарколог",
        "Тяга к сигаретам, раздражение без них и неудачные попытки бросить.",
        "cravings*1.0!, irritability*0.6, anxiety*0.4",
        "", "выберите дату отказа и уберите привычные триггеры|обсудите с врачом вспомогательные средства|каждая попытка — шаг вперёд",
        "0:112:0", "не курите «одну» на стадии удержания"
    ]);
    KB_DEFS.push([
        "gaming_dep", "Игровая зависимость", "mental", false, "F63.0", "психотерапевт",
        "Игры или соцсети забрали сон, работу и живые контакты, а без них тревожно.",
        "isolation*0.6!, insomnia*0.5, concentration*0.4, procrastination*0.5",
        "", "определите часы без экрана|сделайте зону для сна без телефона|к психотерапевту, если не контролируется",
        "0:112:0", "не пытайтесь просто «завязать навсегда за один день» без плана"
    ]);
    KB_DEFS.push([
        "procrastination_psy", "Прокрастинация", "mental", false, "Z73", "психотерапевт",
        "Откладывание важных дел до последнего с постоянным чувством вины — поведенческий паттерн, а не лень.",
        "procrastination*1.4!, concentration*0.5, guilt*0.5, anxious_note*0",
        "", "делите задачу на 5-минутные части|начинайте с самой маленькой|записать, что именно вызывает страх|к психотерапевту",
        "0:112:0", "не наказывайте себя за каждый срыв"
    ]);
    KB_DEFS.push([
        "codependency", "Созависимость", "mental", false, "Z63", "психотерапевт",
        "Ваша жизнь вращается вокруг другого человека, забыты свои потребности, появляется обида и вина.",
        "isolation*0.5, guilt*0.6!, anxiety*0.5, burnout*0.4",
        "", "назовите одно своё желание на месяц|обсудите границы с психотерапевтом|не решайте все проблемы другого",
        "0:112:0", "не спасайте — это не работа"
    ]);
    KB_DEFS.push([
        "grief", "Горе и утрата", "mental", false, "F43.2", "психотерапевт",
        "После потери — тоска, слёзы и пустота. Это нормальная реакция, но ей нужна поддержка.",
        "tearful*1.2!, emptiness*1.0, low_mood*1.0, insomnia*0.5",
        "", "позвольте себе горевать и говорить о человеке|не ставьте сроков «когда надо прийти в себя»|если совсем нет сил и мыслей о вреде — 112|к психологу",
        "0:112:0", "не заглушайте боль алкоголем"
    ]);
    KB_DEFS.push([
        "adhd_like", "Дефицит внимания / СДВГ (для проверки)", "mental", false, "F90", "психиатр",
        "Сложно закончить начатое, отвлекаетесь, забываете — если это всегда, а не только в стрессе.",
        "concentration*1.3!, procrastination*0.6, forgetfulness*1.0, fidgety*0.6",
        "", "попробуйте короткие блоки работы с таймером|записывайте задачи|обсудите с психиатром/психотерапевтом",
        "0:112:0", "не путайте это с ленью — это другая история"
    ]);
    KB_DEFS.push([
        "self_harm_psy", "Самоповреждение (требуется помощь сейчас)", "mental", true, "X60–X84", "скорую помощь",
        "Желание причинить себе вред — сигнал, что сейчас нужна поддержка, а не одиночество.",
        "self_harm*1.5!, emptiness*0.6, hopelessness*0.8",
        "red:self_harm", "не оставайтесь один|звоните 112 или 8-800-2000-122|уберите от себя всё, чем можно пораниться|это не позор — так бывает",
        "0:112:0", "не держите это в себе"
    ]);
    KB_DEFS.push([
        "suicidal_ideation", "Мысли о том, чтобы не жить (нужна помощь сейчас)", "mental", true, "R45", "скорую помощь",
        "Если появляются мысли о смерти или «мне лучше исчезнуть» — это состояние, в котором нужна помощь прямо сейчас.",
        "suicidal*1.5!, hopelessness*0.8, emptiness*0.5",
        "red:suicidal", "позвоните 112 или 8-800-100-49-94|не оставайтесь один|вы не обязаны справляться в одиночку|это проходит с помощью",
        "0:112:0", "не оставайтесь в одиночестве с этим"
    ]);
    KB_DEFS.push([
        "sleep_hygiene", "Нарушения гигиены сна", "mental", false, "Z72.4", "сомнолог",
        "Долгий экран, кофе вечером и беспорядочный режим часто мешают сну сильнее, чем кажется.",
        "insomnia*1.2!, phone_night*1.0, late_note*0.5, day_sleepy*0.4",
        "", "ложитесь и вставайте в одно и то же время|уберите кофе после 14:00|экран за час до сна|спальня прохладная и тёмная",
        "0:58:0", "не пытайтесь «доспать» до обеда"
    ]);

/**
 * ЧАСТЬ 9: стили новой вкладки «Здоровье» (тёмный терминал, акцент var(--amber)).
 */
    function kbCss() {
        if (CSS_KB) return CSS_KB;
        var A = [
            '.h2-card{margin:0 0 10px;padding:11px 11px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg-panel);font-family:"JetBrains Mono",ui-monospace,Consolas,monospace;color:var(--text)}',
            '.h2-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px}',
            '.h2-title{font-size:12px;letter-spacing:.12em;color:var(--amber)}',
            '.h2-sub{font-size:9px;letter-spacing:.08em;color:var(--ash)}',
            '.h2-privacy{font-size:9px;color:var(--ash-dim,#5b564d);line-height:1.4;margin-top:6px}',
            '.h2-micro{font-size:9px;letter-spacing:.06em;color:var(--ash)}',
            '.h2-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}',
            '.h2-grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}',
            '.h2-btn{flex:1;min-height:38px;padding:8px 10px;border-radius:8px;border:1px solid var(--line-bright,#464035);background:transparent;color:var(--text);font-family:inherit;font-size:10px;letter-spacing:.08em;text-transform:uppercase;cursor:pointer}',
            '.h2-btn:hover{border-color:var(--amber)}',
            '.h2-btn[disabled]{opacity:.45}',
            '.h2-btn-main{border-color:var(--amber);background:rgba(226,190,125,.12);color:var(--amber-bright,#f5dfb0)}',
            '.h2-btn-ghost{color:var(--ash)}',
            '.h2-btn-dangerline{border-color:#d96b43;color:#ffb59b}',
            '.h2-fld{display:flex;flex-direction:column;gap:4px;font-size:9px;letter-spacing:.08em;color:var(--ash);margin-top:8px}',
            '.h2-input{width:100%;box-sizing:border-box;padding:8px 9px;border-radius:8px;border:1px solid var(--line);background:var(--bg-panel-2,#151519);color:var(--text);font-family:inherit;font-size:11px}',
            '.h2-input:focus{outline:none;border-color:var(--amber)}',
            'textarea.h2-input{min-height:64px;resize:vertical}',
            '.h2-empty{padding:12px 8px;font-size:10px;color:var(--ash);text-align:center;line-height:1.5}',
            '.h2-groups,.h2-kb-groups,.h2-kb-chips,.h2-kb-syms{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
            '.h2-grp,.h2-chip-k{padding:5px 7px;border:1px solid var(--line);border-radius:6px;background:transparent;color:var(--ash);font-family:inherit;font-size:9px;cursor:pointer}',
            '.h2-grp.on,.h2-chip-k.on{border-color:var(--amber);color:var(--amber)}',
            '.h2-kb-groups{padding-bottom:2px}',
            '.h2-sympick,.h2-kb-syms{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;max-height:260px;overflow:auto}',
            '.h2-sym,.h2-sym2{padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:transparent;color:var(--text);font-family:inherit;font-size:10px;cursor:pointer;line-height:1.3;text-align:left}',
            '.h2-sym.on,.h2-sym2.on{border-color:var(--amber);color:var(--amber-bright,#f5dfb0);background:rgba(226,190,125,.1)}',
            '.h2-sym.red,.h2-sym2.red{border-color:#5c3124}',
            '.h2-sym.mind,.h2-sym2.mind{color:#cfc6ff}',
            '.h2-sym.mind.on,.h2-sym2.mind.on{color:#efe9ff}',
            '.h2-kb-picked{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
            '.h2-picked{display:inline-flex;align-items:center;gap:4px;padding:4px 7px;border:1px solid var(--amber-dim,#7d6945);border-radius:6px;font-size:10px;color:var(--amber-bright,#f5dfb0);background:transparent;font-family:inherit;cursor:pointer}',
            '.h2-kb-run{width:100%;margin-top:12px;min-height:46px;font-size:12px;letter-spacing:.12em}',
            '.h2-kb-runhint{font-size:9px;color:var(--ash);text-align:center;margin-top:6px}',
            '.h2-kbhead .h2-title{font-size:13px}',
            '.h2-kbstate{margin-top:8px;padding:10px;border:1px solid var(--line);border-radius:8px;background:var(--bg-panel-2,#151519);font-size:11px;line-height:1.5}',
            '.h2-step-head{display:flex;align-items:center;gap:8px;margin-bottom:8px}',
            '.h2-step-n{width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--amber-dim,#7d6945);border-radius:50%;font-size:9px;color:var(--amber)}',
            '.h2-step-t{font-size:11px;letter-spacing:.1em;color:var(--amber)}',
            '.h2-step-s{font-size:9px;color:var(--ash)}',
            '.h2-kbsum{margin-top:8px;padding:8px 10px;border-left:2px solid var(--amber);font-size:11px;line-height:1.5;color:var(--text)}',
            '.h2-kb-pair{display:grid;grid-template-columns:1fr;gap:8px;margin-top:8px}',
            '.h2-kbcard{border:1px solid var(--line-bright,#464035);border-radius:10px;padding:10px;background:rgba(226,190,125,.04)}',
            '.h2-kbcard.urgent{border-color:#d96b43;background:rgba(217,107,67,.08)}',
            '.h2-kbcard.mental{border-color:#6f5fc4;background:rgba(111,95,196,.08)}',
            '.h2-kbcard-sys{font-size:9px;letter-spacing:.14em;color:var(--ash)}',
            '.h2-kbcard-name{font-size:13px;line-height:1.35;color:var(--amber-bright,#f5dfb0);margin-top:4px}',
            '.h2-kbcard.mental .h2-kbcard-name{color:#ded6ff}',
            '.h2-kbconf{margin-top:6px;font-size:10px;display:flex;gap:8px;align-items:baseline}',
            '.h2-kbconf .w{letter-spacing:.06em}',
            '.h2-kbconf .p{color:var(--ash);font-size:9px}',
            '.h2-bars{display:inline-flex;gap:2px;margin-left:5px}',
            '.h2-bars i{display:inline-block;width:3px;height:8px;background:var(--line-bright,#464035)}',
            '.h2-bars i.on{background:var(--amber)}',
            '.h2-why{margin-top:6px;font-size:10px;line-height:1.5;color:var(--text);opacity:.9}',
            '.h2-kbmeta{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;font-size:9px;color:var(--ash);letter-spacing:.05em}',
            '.h2-do{margin-top:6px;font-size:10px;line-height:1.5}',
            '.h2-do ol{margin:4px 0 0 16px;padding:0}',
            '.h2-do li{margin:2px 0}',
            '.h2-doctor{margin-top:6px;font-size:9px;letter-spacing:.04em;color:var(--ash)}',
            '.h2-note{margin-top:6px;font-size:9px;line-height:1.5;color:var(--ash)}',
            '.h2-kbmini{margin-top:10px;display:flex;flex-direction:column;gap:6px}',
            '.h2-kbmini-row{border:1px solid var(--line);border-radius:8px;padding:7px 9px;cursor:pointer}',
            '.h2-kbmini-row .k{font-size:11px;color:var(--text)}',
            '.h2-kbmini-row .s{font-size:9px;color:var(--ash);margin-top:2px}',
            '.h2-sos{border:2px solid #d96b43;border-radius:10px;padding:12px;margin-top:8px;background:rgba(217,107,67,.12)}',
            '.h2-sos-t{font-size:12px;letter-spacing:.06em;color:#ffb59b;line-height:1.4}',
            '.h2-sos-w{font-size:11px;line-height:1.5;margin-top:6px;color:var(--text)}',
            '.h2-sos-num{font-size:26px;letter-spacing:.1em;margin-top:8px;color:var(--amber-bright,#f5dfb0)}',
            '.h2-sos-ph{margin-top:8px;display:flex;flex-direction:column;gap:4px;font-size:10px}',
            '.h2-sos-row{display:flex;justify-content:space-between;gap:8px;padding:5px 6px;border:1px solid rgba(217,107,67,.4);border-radius:6px}',
            '.h2-sos-row b{color:var(--amber-bright,#f5dfb0)}',
            '.h2-kburgen{border:1px solid #d96b43;border-radius:10px;padding:10px;background:rgba(217,107,67,.1);margin-top:8px}',
            '.h2-kburgen-t{font-size:11px;letter-spacing:.1em;color:#ffb59b}',
            '.h2-kburgen .w{font-size:10px;line-height:1.5;margin-top:4px}',
            '.h2-kbcheck{display:flex;gap:8px;align-items:flex-start;padding:7px 0;border-bottom:1px dashed var(--line);cursor:pointer}',
            '.h2-kbcheck:last-child{border-bottom:none}',
            '.h2-kbcheck input{margin-top:2px;accent-color:#e2be7d}',
            '.h2-kbcheck .n{font-size:10px;color:var(--ash);min-width:14px}',
            '.h2-kbcheck .t{font-size:11px;line-height:1.45}',
            '.h2-kbcheck.on .t{color:var(--ash);text-decoration:line-through}',
            '.h2-kbrep{margin-top:8px;display:flex;flex-direction:column;gap:4px}',
            '.h2-kbrep-row{display:flex;justify-content:space-between;gap:8px;font-size:10px;padding:4px 0;border-bottom:1px dashed var(--line)}',
            '.h2-kbrep-row .n{color:var(--text)}',
            '.h2-kbrep-row .c{color:var(--amber)}',
            '.h2-kbrep-row .r{color:#ffb59b}',
            '.h2-entry{position:relative;border:1px solid var(--line);border-radius:8px;padding:8px 9px;margin-top:8px}',
            '.h2-entry-top{display:flex;justify-content:space-between;font-size:9px;color:var(--ash)}',
            '.h2-entry-items{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}',
            '.h2-entry-temp{color:var(--amber)}',
            '.h2-tag{display:inline-flex;align-items:center;gap:3px;padding:3px 6px;border:1px solid var(--line-bright,#464035);border-radius:5px;font-size:9px}',
            '.h2-tag.danger{border-color:#d96b43;color:#ffb59b}',
            '.h2-memo{margin-top:6px;font-size:10px;line-height:1.45;color:var(--ash);white-space:pre-wrap;word-break:break-word}',
            '.h2-del{position:absolute;top:6px;right:6px;border:none;background:transparent;color:var(--ash);font-size:11px;cursor:pointer}',
            '.h2-selected{margin-top:10px;border-top:1px dashed var(--line);padding-top:8px}',
            '.h2-pickrow{display:flex;align-items:center;gap:6px;margin-top:6px;font-size:10px}',
            '.h2-pickrow .nm{flex:1}',
            '.h2-pickrow .h2-input{width:auto;min-width:52px;padding:5px 6px;font-size:10px}',
            '.h2-pickrow .rm{border:none;background:transparent;color:#d96b43;font-size:12px;cursor:pointer}',
            '.h2-flag{border:2px solid #d96b43;border-radius:10px;padding:10px;margin:0 0 10px;background:rgba(217,107,67,.12);font-family:"JetBrains Mono",ui-monospace,Consolas,monospace}',
            '.h2-flag.soft{border-width:1px;background:rgba(217,107,67,.07)}',
            '.h2-flag .t{font-size:11px;letter-spacing:.1em;color:#ffb59b}',
            '.h2-flag .w{font-size:10px;line-height:1.5;margin-top:4px}',
            '.h2-flag .sos{font-size:22px;letter-spacing:.1em;color:var(--amber-bright,#f5dfb0);margin-top:6px}',
            '.h2-flag .tel{font-size:10px;color:var(--text)}',
            '.h2-find{border:1px solid var(--line);border-radius:8px;padding:8px 9px;margin-top:8px}',
            '.h2-find-h{display:flex;justify-content:space-between;gap:8px;align-items:baseline}',
            '.h2-find-t{font-size:12px;color:var(--amber-bright,#f5dfb0)}',
            '.h2-conf{font-size:10px;color:var(--ash)}',
            '.h2-stat-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}',
            '.h2-stat{border:1px solid var(--line);border-radius:8px;padding:8px;text-align:center}',
            '.h2-stat .v{font-size:15px;color:var(--amber)}',
            '.h2-stat .k{font-size:8px;letter-spacing:.08em;color:var(--ash);margin-top:2px}',
            '.h2-repeat-row{display:flex;justify-content:space-between;gap:8px;font-size:10px;padding:4px 0;border-bottom:1px dashed var(--line)}',
            '.h2-repeat-row .n{color:var(--text)}',
            '.h2-repeat-row .d{color:var(--ash)}',
            '.h2-disc{border-top:1px solid var(--line);margin-top:10px;padding-top:8px;font-family:"JetBrains Mono",ui-monospace,Consolas,monospace}',
            '.h2-disc-t{font-size:9px;letter-spacing:.12em;color:var(--amber)}',
            '.h2-disc-w{font-size:10px;line-height:1.5;color:var(--ash);margin-top:3px}',
            '.h2-emerg{position:fixed;inset:0;z-index:90;background:rgba(5,5,7,.97);display:flex;flex-direction:column;justify-content:center;padding:24px;text-align:center;font-family:"JetBrains Mono",ui-monospace,Consolas,monospace}',
            '.h2-emerg-t{font-size:12px;letter-spacing:.14em;color:#ffb59b}',
            '.h2-emerg-n{font-size:56px;letter-spacing:.08em;color:var(--amber-bright,#f5dfb0);margin:10px 0}',
            '.h2-emerg-w{font-size:11px;line-height:1.5;color:var(--text)}',
            '.h2-emerg-ph{margin:12px 0;display:flex;flex-direction:column;gap:6px;font-size:11px}',
            '.h2-emerg-ph div{display:flex;justify-content:space-between;gap:10px;border:1px solid var(--line-bright,#464035);border-radius:6px;padding:6px 8px}',
            '.h2-legacy{margin-top:14px;padding-top:10px;border-top:1px solid var(--line)}',
            '@media (min-width:480px){.h2-kb-pair{grid-template-columns:1fr 1fr}}'
        ];
        CSS_KB = A.join("\n");
        return CSS_KB;
    }

    var CSS = "";
    var CSS_KB = "";

    var TAB = { OVERVIEW: "overview", PICK: "pick", ANALYSIS: "analysis" };
    var UI = {
        tab: TAB.OVERVIEW,
        search: "",
        group: "",
        selected: {},
        draft: { date: "", memo: "", temp: "", editId: "" },
        lastAnalysis: null,
        dedupe: null,
        infoOpen: {},
        coachFlash: "",
        lastRender: ""
    };
    var DOM = { panel: null, lastHtml: "", listeners: false };

    function doc() {
        try { if (window.document) return window.document; } catch (e) {}
        var dd = null;
        try { dd = document; } catch (e) { dd = null; }
        return dd;
    }

    function byId(id) {
        try {
            var d = doc();
            if (d && typeof d.getElementById === "function") return d.getElementById(id);
        } catch (e) {}
        return null;
    }

    function panelEl() {
        try {
            var d = doc();
            if (d && typeof d.querySelector === "function") {
                var p = d.querySelector("#health2-panel");
                if (p) return p;
            }
        } catch (e) {}
        return byId("health2-panel") || DOM.panel;
    }

    function resetDraft() {
        UI.draft = { date: todayStr(), memo: "", temp: "", editId: "" };
    }

    function selectedCount() {
        var n = 0, k;
        for (k in UI.selected) if (Object.prototype.hasOwnProperty.call(UI.selected, k)) n++;
        return n;
    }

    function selectedList() {
        var out = [], k;
        for (k in UI.selected) if (Object.prototype.hasOwnProperty.call(UI.selected, k)) out.push(k);
        return out;
    }

    function levelBars(level) {
        var n = intClamp(level, 1, 5, 3), h = '<span class="h2-bars" aria-hidden="true">';
        for (var i = 1; i <= 5; i++) h += '<i class="' + (i <= n ? "on" : "") + '"></i>';
        return h + '</span>';
    }

    function confBars(score) {
        var n = intClamp(Math.round(num(score, 0) / 20), 0, 5), h = '<span class="h2-bars h2-bars-c" aria-hidden="true">';
        for (var i = 1; i <= 5; i++) h += '<i class="' + (i <= n ? "on" : "") + '"></i>';
        return h + '</span>';
    }

    function chipHtml(sid, on) {
        var s = SYM_BY_ID[sid];
        if (!s) return "";
        return '<button type="button" class="h2-sym' + (on ? " on" : "") + (s.danger ? " red" : "") +
            (s.sys === "mind" ? " mind" : "") + '" data-act="toggle-sym" data-sid="' + esc(sid) + '">' + esc(s.name) + '</button>';
    }

    function privacyHtml() {
        return '<div class="h2-privacy">Данные хранятся только на этом устройстве. Ничего не отправляется.</div>';
    }

    function disclaimerHtml() {
        return '<div class="h2-disc"><div class="h2-disc-t">ЭТО НЕ ДИАГНОЗ</div>' +
            '<div class="h2-disc-w">' + esc(KB_DISCLAIMER) + '</div></div>';
    }

    function backRowHtml() {
        return '<div class="h2-row" style="margin-top:8px;"><button type="button" class="h2-btn h2-btn-ghost g" data-act="back-overview">НАЗАД</button></div>';
    }

    function overviewHtml(st) {
        var h = [], recs = st.symptoms, i;
        var summary = buildSummary(recs);
        var todayRecs = [];
        for (i = 0; i < recs.length; i++) if (recs[i].date === todayStr()) todayRecs.push(recs[i]);
        h.push('<div class="h2-card">');
        h.push('<div class="h2-head"><span class="h2-title">ЖУРНАЛ</span><span class="h2-sub">' +
            (recs.length ? "ЗАПИСЕЙ: " + recs.length : "ПОКА ПУСТО") + '</span></div>');
        h.push(privacyHtml());
        h.push('<div class="h2-row" style="margin-top:10px;">');
        h.push('<button type="button" class="h2-btn h2-btn-main g" data-act="open-pick">У МЕНЯ ПРОБЛЕМА</button>');
        h.push('</div>');
        if (todayRecs.length) {
            h.push('<div class="h2-row" style="margin-top:6px;">');
            h.push('<button type="button" class="h2-btn h2-btn-ghost g" data-act="open-pick-today">ДОПИСАТЬ ЗА СЕГОДНЯ</button>');
            h.push('</div>');
        }
        h.push('<div class="h2-row" style="margin-top:6px;">');
        h.push('<button type="button" class="h2-btn h2-btn-ghost g" data-act="open-analysis">РАЗБОР ЖУРНАЛА</button>');
        h.push('</div>');
        h.push('</div>');
        if (recs.length) {
            var early = redFlagList(buildContext(st), st);
            if (early.length) h.push(redFlagsHtml(early, false));
            if (hasSelfHarmFlag(early)) h.push(selfHarmHtml());
        }
        h.push(summaryHtml(summary, todayRecs.length));
        h.push(historyHtml(recs));
        h.push(disclaimerHtml());
        return h.join("");
    }

    function summaryHtml(summary, todayCount) {
        var h = [], total = 0, n = 0, i;
        h.push('<div class="h2-card">');
        h.push('<div class="h2-head"><span class="h2-title">СВОДКА ЗА ' + WINDOW_DAYS + ' ДНЕЙ</span><span class="h2-sub">СЕГОДНЯ: ' +
            todayCount + '</span></div>');
        for (i = 0; i < summary.symptoms.length; i++) { total += summary.symptoms[i].sumLevel; n += summary.symptoms[i].days; }
        var avg = n ? Math.round((total / n) * 10) / 10 : 0;
        h.push('<div class="h2-stat-grid">');
        h.push('<div class="h2-stat"><div class="v">' + summary.records + '</div><div class="k">ЗАПИСЕЙ</div></div>');
        h.push('<div class="h2-stat"><div class="v">' + summary.symptoms.length + '</div><div class="k">СИМПТОМОВ</div></div>');
        h.push('<div class="h2-stat"><div class="v">' + (avg || "—") + '</div><div class="k">СРЕДНЯЯ СИЛА</div></div>');
        h.push('</div>');
        if (!summary.records) {
            h.push('<div class="h2-empty">Пока нет записей за ' + WINDOW_DAYS + ' дней.</div>');
        } else {
            if (summary.repeated.length) {
                h.push('<div class="h2-micro" style="margin:8px 0 4px; color:var(--amber-dim);">ПОВТОРЯЮТСЯ</div>');
                for (i = 0; i < summary.repeated.length && i < 8; i++) {
                    var s = summary.repeated[i];
                    h.push('<div class="h2-repeat-row"><span class="n">' + esc(symName(s.sid)) + '</span><span class="d">' +
                        s.days + ' ' + pluralRu(s.days, "день", "дня", "дней") + '</span></div>');
                }
            }
        }
        h.push('</div>');
        return h.join("");
    }

    function historyHtml(records) {
        var h = [], i;
        h.push('<div class="h2-card">');
        h.push('<div class="h2-head"><span class="h2-title">ИСТОРИЯ</span><span class="h2-sub">' +
            (records.length ? "ВСЕГО " + records.length : "ПУСТО") + '</span></div>');
        if (!records.length) h.push('<div class="h2-empty">Здесь появятся записи о самочувствии.</div>');
        for (i = 0; i < records.length && i < MAX_SESSIONS_SHOWN; i++) h.push(entryHtml(records[i]));
        h.push('</div>');
        return h.join("");
    }

    function entryHtml(r) {
        if (!r || !ID_RE.test(String(r.id || ""))) return "";
        var h = [], i;
        h.push('<div class="h2-entry">');
        h.push('<div class="h2-entry-top"><span class="h2-entry-date">' + esc(fmtDay(r.date)) + '</span>');
        if (r.temp != null) h.push('<span class="h2-entry-temp">t ' + esc(formatTemp(r.temp)) + '</span>');
        h.push('</div><div class="h2-entry-items">');
        for (i = 0; i < r.items.length; i++) {
            h.push('<span class="h2-tag' + (isDangerSym(r.items[i].sid) ? " danger" : "") + '">' + esc(symName(r.items[i].sid)) +
                levelBars(r.items[i].level) + '</span>');
        }
        h.push('</div>');
        if (r.memo) h.push('<div class="h2-memo">' + esc(r.memo) + '</div>');
        h.push('<button type="button" class="h2-del" data-act="del-entry" data-id="' + esc(r.id) + '" aria-label="Удалить">✕</button>');
        h.push('</div>');
        return h.join("");
    }

    function formatTemp(t) {
        var n = num(t, null);
        if (n === null) return "—";
        return String(Math.round(n * 10) / 10).replace(".", ",");
    }

    function countInGroup(gid) {
        var n = 0;
        for (var i = 0; i < SYMPTOMS.length; i++) if (SYMPTOMS[i].group === gid) n++;
        return n;
    }

    function filterSymptoms(query, group) {
        var q = normSearch(query), out = [], i, s;
        for (i = 0; i < SYMPTOMS.length; i++) {
            s = SYMPTOMS[i];
            if (group) {
                if (group === "body" && s.sys !== "body") continue;
                else if (group === "mind" && s.sys !== "mind") continue;
                else if (group !== "body" && group !== "mind" && s.group !== group) continue;
            }
            if (q && normSearch(s.name).indexOf(q) === -1) continue;
            out.push(s.id);
        }
        return out;
    }

    function pickHtml() {
        var h = [], i, list, sel = selectedList();
        h.push('<div class="h2-card">');
        h.push('<div class="h2-head"><span class="h2-title">У МЕНЯ ПРОБЛЕМА</span><span class="h2-sub">ВЫБРАНО: ' + selectedCount() + '</span></div>');
        h.push('<label class="h2-fld" style="display:block;"><span>ПОИСК</span>' +
            '<input class="h2-input" type="text" data-inp="search" value="' + esc(UI.search) + '" placeholder="голова, тошнота, тревога" autocomplete="off"></label>');
        h.push('<div class="h2-groups"><button type="button" class="h2-grp' + (!UI.group ? " on" : "") +
            '" data-act="group" data-group="">ВСЕ</button>');
        for (i = 0; i < GROUPS.length; i++) {
            h.push('<button type="button" class="h2-grp' + (UI.group === GROUPS[i].id ? " on" : "") +
                '" data-act="group" data-group="' + esc(GROUPS[i].id) + '">' + esc(GROUPS[i].label) + '</button>');
        }
        h.push('</div>');
        list = filterSymptoms(UI.search, UI.group);
        h.push('<div class="h2-sympick">');
        for (i = 0; i < list.length; i++) h.push(chipHtml(list[i], !!UI.selected[list[i]]));
        h.push('</div>');
        if (sel.length) {
            h.push('<div class="h2-selected"><div class="h2-micro" style="margin-bottom:4px; color:var(--amber-dim);">СИЛА (1–5) И СКОЛЬКО ДЛИТСЯ</div>');
            for (i = 0; i < sel.length; i++) {
                var d = UI.selected[sel[i]];
                h.push('<div class="h2-pickrow"><span class="nm">' + esc(symName(sel[i])) + '</span>');
                h.push('<select class="h2-input" data-sel="level" data-sid="' + esc(sel[i]) + '">');
                for (var l = 1; l <= 5; l++) h.push('<option value="' + l + '"' + (num(d.level, 3) === l ? " selected" : "") + '>' + l + '</option>');
                h.push('</select>');
                h.push('<select class="h2-input dur" data-sel="duration" data-sid="' + esc(sel[i]) + '">');
                for (var k = 0; k < DURATIONS.length; k++) {
                    h.push('<option value="' + DURATIONS[k].id + '"' + (d.duration === DURATIONS[k].id ? " selected" : "") + '>' +
                        esc(DURATIONS[k].label) + '</option>');
                }
                h.push('</select>');
                h.push('<button type="button" class="rm" data-act="remove-sym" data-sid="' + esc(sel[i]) + '" aria-label="Убрать">✕</button></div>');
            }
            h.push('</div>');
        } else {
            h.push('<div class="h2-empty">Пока ничего не выбрано. Нажмите на симптом выше.</div>');
        }
        h.push('<div class="h2-grid2">');
        h.push('<label class="h2-fld"><span>ДАТА</span><input class="h2-input" type="date" data-inp="date" value="' + esc(UI.draft.date) + '"></label>');
        h.push('<label class="h2-fld"><span>ТЕМПЕРАТУРА</span><input class="h2-input" type="number" inputmode="decimal" step="0.1" min="30" max="45" data-inp="temp" value="' +
            esc(UI.draft.temp) + '" placeholder="необязательно"></label>');
        h.push('</div>');
        h.push('<label class="h2-fld" style="display:block;"><span>ЗАМЕТКА (' + esc(UI.draft.memo.length) + '/' + MAX_MEMO + ')</span>' +
            '<textarea class="h2-input" data-inp="memo" maxlength="' + MAX_MEMO + '">' + esc(UI.draft.memo) + '</textarea></label>');
        h.push('<div class="h2-row"><button type="button" class="h2-btn h2-btn-main g" data-act="save-entry"' +
            (selectedCount() ? "" : " disabled") + '>ЗАПИСАТЬ</button></div>');
        h.push('<div class="h2-row" style="margin-top:6px;">');
        h.push('<button type="button" class="h2-btn h2-btn-ghost g" data-act="back-overview">НАЗАД</button>');
        h.push('<button type="button" class="h2-btn h2-btn-ghost g" data-act="clear-sel"' + (selectedCount() ? "" : " disabled") + '>СБРОСИТЬ</button>');
        h.push('</div>');
        h.push('</div>');
        return h.join("");
    }

    function redFlagsHtml(flags, dark) {
        var h = [], i;
        h.push('<div class="h2-flag' + (dark ? "" : " soft") + '">');
        h.push('<div class="t">⚠ КРАСНЫЙ ФЛАГ</div>');
        for (i = 0; i < flags.length; i++) h.push('<div class="w"><b>' + esc(flags[i].title) + '.</b> ' + esc(flags[i].why) + '</div>');
        h.push('<div class="sos">112</div>');
        h.push('<div class="tel">Бесплатно и круглосуточно: <b>8-800-2000-122</b></div>');
        h.push('<button type="button" class="h2-btn h2-btn-dangerline g" data-act="show-emergency">ЭКСТРЕННЫЙ ЭКРАН</button>');
        h.push('</div>');
        return h.join("");
    }

    function hasSelfHarmFlag(flags) {
        for (var i = 0; i < arrOf(flags).length; i++) if (flags[i] && flags[i].id === "self_harm") return true;
        return false;
    }

    function selfHarmHtml() {
        return kbSosHtml({
            title: "ЕСЛИ ЕСТЬ МЫСЛИ О ВРЕДЕ СЕБЕ — ЭТО НЕ СЛАБОСТЬ",
            why: "Пожалуйста, не оставайтесь с этим один на один. Позвоните прямо сейчас — даже если не знаете, что сказать."
        });
    }

    function analysisHtml() {
        var res = UI.lastAnalysis, h = [];
        h.push('<div class="h2-card">');
        h.push('<div class="h2-head"><span class="h2-title">РАЗБОР ЖУРНАЛА</span><span class="h2-sub">' + RULE_WINDOW_DAYS + ' ДНЕЙ</span></div>');
        if (!res) {
            h.push('<div class="h2-empty">Разбор ищет повторяющиеся сочетания симптомов за последние ' + RULE_WINDOW_DAYS + ' дней.</div>');
        } else if (res.selfHarm) {
            h.push(kbSosHtml(res.selfHarm));
        } else if (!res.enough) {
            h.push('<div class="h2-empty">' + esc(res.message || "Нужно немного больше записей.") + '</div>');
        } else {
            h.push('<div class="h2-why">' + esc(res.summary) + '</div>');
            for (var i = 0; i < res.physical.length; i++) h.push(findHtml(res.physical[i]));
            for (var j = 0; j < res.mental.length; j++) h.push(findHtml(res.mental[j]));
        }
        h.push('<div class="h2-row" style="margin-top:8px;"><button type="button" class="h2-btn g" data-act="run-analysis">ПЕРЕСЧИТАТЬ</button></div>');
        h.push('</div>');
        h.push(backRowHtml());
        h.push(disclaimerHtml());
        return h.join("");
    }

    function findHtml(f) {
        if (!f) return "";
        var h = [];
        h.push('<div class="h2-find">');
        h.push('<div class="h2-find-h"><span class="h2-find-t">' + esc(f.name || "") + '</span><span class="h2-conf">' +
            esc(f.confidence || 0) + '</span></div>');
        h.push(confBars(f.confidence));
        h.push('<div class="h2-micro" style="margin-top:4px;">' + esc(kbWord(f.confidence)) + '</div>');
        if (f.about) h.push('<div class="h2-why">' + esc(f.about) + '</div>');
        if (f.matched && f.matched.length) {
            var names = [];
            for (var i = 0; i < f.matched.length; i++) names.push(symName(f.matched[i]));
            h.push('<div class="h2-micro">СОВПАЛО: ' + esc(names.join(", ")) + '</div>');
        }
        if (f.advice && f.advice.length) {
            h.push('<div class="h2-do"><ol>');
            for (var k = 0; k < f.advice.length; k++) h.push('<li>' + esc(f.advice[k]) + '</li>');
            h.push('</ol></div>');
        }
        if (f.doctor) h.push('<div class="h2-doctor">ВРАЧ: <b>' + esc(DOCTOR_REC[f.doctor] ? DOCTOR_REC[f.doctor].who : f.doctor) + '</b></div>');
        h.push('</div>');
        return h.join("");
    }

    function emergencyOverlayHtml() {
        if (!objOf(UI.infoOpen).emergency) return "";
        var h = [];
        h.push('<div class="h2-emerg">');
        h.push('<div class="h2-emerg-t">ЭКСТРЕННЫЙ ЭКРАН</div>');
        h.push('<div class="h2-emerg-n">112</div>');
        h.push('<div class="h2-emerg-w">Единый номер экстренных служб. Позвоните, если есть опасность для жизни.</div>');
        h.push('<div class="h2-emerg-ph">');
        for (var i = 0; i < KB_PHONES.length; i++) {
            h.push('<div><span>' + esc(KB_PHONES[i].what) + '</span><b>' + esc(KB_PHONES[i].tel) + '</b></div>');
        }
        h.push('</div>');
        h.push('<button type="button" class="h2-btn h2-btn-ghost g" data-act="hide-emergency">ВЕРНУТЬСЯ</button>');
        h.push('</div>');
        return h.join("");
    }

    function buildHtml() {
        var css = kbCss();
        var st = normalizeState(getState());
        var panel = panelEl();
        if (panel) {
            try {
                var sec = byId("view-health");
                if (sec && typeof sec.querySelector === "function") {
                    if (!sec.id) sec.id = "view-health";
                }
            } catch (e) { /* нет секции — рисуем в панель */ }
        }
        var h = [];
        h.push('<style>' + kbCss() + '</style>');
        h.push(kbHtml());
        h.push('<div class="h2-legacy">');
        if (UI.tab === TAB.PICK) h.push(pickHtml());
        else if (UI.tab === TAB.ANALYSIS) h.push(analysisHtml());
        else h.push(overviewHtml(st));
        h.push('</div>');
        h.push(emergencyOverlayHtml());
        return h.join("");
    }


    function render() {
        var panel = panelEl();
        try {
            if (!panel) {
                ensurePanel();
                panel = panelEl();
            }
            if (!panel) return;
            var html = buildHtml();
            if (DOM.lastHtml === html && panel.innerHTML) return;
            DOM.lastHtml = html;
            panel.innerHTML = html;
            UI.lastRender = html;
        } catch (e) {
            try {
                if (panel) panel.innerHTML = '<div class="h2-card"><div class="h2-disc">Экран здоровья временно недоступен. Перезайдите на вкладку.</div></div>';
            } catch (e2) { /* совсем ничего не можем */ }
        }
    }

    /* ============ действия ============ */

    function toast(msg) {
        try { if (typeof window.showToast === "function") { window.showToast(msg); return; } } catch (e) {}
        try { if (window.console && window.console.log) window.console.log("[health2] " + msg); } catch (e2) {}
    }

    function click(freq) {
        try { if (typeof window.playSoftClick === "function") window.playSoftClick(freq); } catch (e) {}
    }

    function sound(name) {
        try {
            if (name === "burst" && typeof window.burstParticles === "function") window.burstParticles();
            if (name === "error" && typeof window.playGentleError === "function") window.playGentleError();
        } catch (e) {}
    }

    function confirmBox(msg) {
        try { return typeof window.confirm === "function" ? !!window.confirm(msg) : true; } catch (e) { return true; }
    }

    function openPick() {
        UI.tab = TAB.PICK;
        if (!UI.draft.date) UI.draft.date = todayStr();
        UI.search = "";
        UI.group = "";
        click(520);
        render();
    }

    function openPickToday() {
        var st = normalizeState(getState()), today = todayStr(), i, j, rec;
        resetDraft();
        for (i = 0; i < st.symptoms.length; i++) {
            if (st.symptoms[i].date !== today) continue;
            rec = st.symptoms[i];
            for (j = 0; j < rec.items.length; j++) {
                UI.selected[rec.items[j].sid] = { level: rec.items[j].level, duration: rec.items[j].duration, flag: rec.items[j].flag || "" };
            }
            UI.draft.memo = rec.memo || "";
            UI.draft.temp = rec.temp != null ? formatTemp(rec.temp) : "";
            UI.draft.editId = rec.id;
            break;
        }
        UI.tab = TAB.PICK;
        UI.search = "";
        UI.group = "";
        click(520);
        render();
    }

    function todayRecordId(st) {
        for (var i = 0; i < st.symptoms.length; i++) if (st.symptoms[i].date === todayStr()) return st.symptoms[i].id;
        return "";
    }

    function toggleSym(sid) {
        if (!SYM_BY_ID[sid]) return;
        if (UI.selected[sid]) delete UI.selected[sid];
        else {
            if (selectedCount() >= MAX_ITEMS) { toast("МАКСИМУМ " + MAX_ITEMS + " СИМПТОМОВ"); return; }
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
        else if (key === "duration" && DUR_MULT[value]) UI.selected[sid].duration = value;
    }

    function saveEntry() {
        var sel = selectedList(), i, temp = null, items = [], k;
        if (!sel.length) { toast("ВЫБЕРИТЕ ХОТЯ БЫ ОДИН СИМПТОМ"); sound("error"); return; }
        var date = DATE_RE.test(UI.draft.date) && dayNum(UI.draft.date) !== null ? UI.draft.date : todayStr();
        var tempRaw = String(UI.draft.temp || "").replace(",", ".").trim();
        if (tempRaw !== "") {
            var t = num(tempRaw, null);
            if (t === null || t < 30 || t > 45) { toast("ТЕМПЕРАТУРА: ОТ 30 ДО 45"); sound("error"); return; }
            temp = Math.round(t * 10) / 10;
        }
        for (i = 0; i < sel.length; i++) {
            var d = UI.selected[sel[i]];
            items.push({ sid: sel[i], level: intClamp(d.level, 1, 5, 3), duration: DUR_MULT[d.duration] ? d.duration : "d1", flag: "" });
        }
        var st = normalizeState(getState());
        var memo = txt(String(UI.draft.memo || ""), MAX_MEMO);
        var editId = UI.draft.editId || "", updated = false;
        if (editId) {
            for (k = 0; k < st.symptoms.length; k++) {
                if (st.symptoms[k].id === editId) {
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
            st.symptoms.unshift({ id: makeId("s"), date: date, items: items, memo: memo, temp: temp, at: now() });
        }
        var saved = commit(st);
        UI.selected = {};
        resetDraft();
        UI.tab = TAB.OVERVIEW;
        click(660);
        sound("burst");
        toast(updated ? "ЗАПИСЬ ОБНОВЛЕНА" : "ЗАПИСАНО: " + items.length);
        KB_UI.result = null;
        DOM.lastHtml = "";
        render();
    }

    function deleteEntry(id) {
        if (!ID_RE.test(String(id || ""))) return;
        if (!confirmBox("Удалить эту запись?")) return;
        var st = normalizeState(getState()), out = [], i;
        for (i = 0; i < st.symptoms.length; i++) if (st.symptoms[i].id !== id) out.push(st.symptoms[i]);
        st.symptoms = out;
        commit(st);
        DOM.lastHtml = "";
        toast("ЗАПИСЬ УДАЛЕНА");
        render();
    }

    function runAnalysis() {
        UI.lastAnalysis = analyze(getState());
        UI.tab = TAB.ANALYSIS;
        click(600);
        DOM.lastHtml = "";
        render();
    }

    function backOverview() {
        UI.tab = TAB.OVERVIEW;
        resetDraft();
        click(420);
        DOM.lastHtml = "";
        render();
    }

    /* ============ слушатели ============ */

    function closestAct(el) {
        var cur = el, guard = 0;
        while (cur && guard < 10) {
            if (cur.getAttribute && cur.getAttribute("data-act")) return cur;
            cur = cur.parentNode;
            guard++;
        }
        return null;
    }

    function attr(el, name) {
        var v = el && el.getAttribute ? el.getAttribute(name) : null;
        return v == null ? "" : String(v);
    }

    function onPanelClick(ev) {
        try {
            var t = closestAct(ev && (ev.target || ev.srcElement));
            if (!t) return;
            var act = attr(t, "data-act");
            if (act === "kb-group") {
                var g = attr(t, "data-group");
                KB_UI.group = /^[a-z_]{0,20}$/.test(g) ? g : "";
                click(500);
                render();
                return;
            }
            if (act === "kb-sym") { kbToggleSym(attr(t, "data-sid")); return; }
            if (act === "kb-unsym") { kbToggleSym(attr(t, "data-sid")); return; }
            if (act === "kb-temp") {
                KB_UI.temp = attr(t, "data-temp");
                KB_UI.result = null;
                click(500);
                render();
                return;
            }
            if (act === "kb-dur") {
                var dd = attr(t, "data-dur");
                KB_UI.duration = KB_UI.duration === dd ? "" : dd;
                KB_UI.result = null;
                click(500);
                render();
                return;
            }
            if (act === "kb-reset") { kbResetSel(); KB_UI.result = null; render(); return; }
            if (act === "kb-run") { kbRunNow(); return; }
            if (act === "kb-kind") {
                var kk = attr(t, "data-kind");
                KB_UI.kind = kk === "physical" || kk === "mental" ? kk : "all";
                click(500);
                render();
                return;
            }
            if (act === "open-pick") { openPick(); return; }
            if (act === "open-pick-today") { openPickToday(); return; }
            if (act === "open-analysis" || act === "run-analysis") { runAnalysis(); return; }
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
            if (act === "clear-sel") { UI.selected = {}; UI.draft.memo = ""; UI.draft.temp = ""; UI.draft.editId = ""; render(); return; }
            if (act === "show-emergency") { UI.infoOpen.emergency = true; toast("НАБЕРИТЕ 112"); render(); return; }
            if (act === "hide-emergency") { UI.infoOpen.emergency = false; render(); return; }
        } catch (e) { /* клик не должен ломать экран */ }
    }

    function onPanelInput(ev) {
        var el = ev && (ev.target || ev.srcElement);
        if (!el || !el.getAttribute) return;
        var v = el.value == null ? "" : String(el.value);
        var kbKey = el.getAttribute("data-kbin");
        if (kbKey === "memo") { KB_UI.memo = txt(v, MAX_MEMO); return; }
        var key = el.getAttribute("data-inp");
        if (key !== "memo" && key !== "search" && key !== "temp" && key !== "date") return;
        if (key === "search") { UI.search = txt(v, 60); renderListOnly(); return; }
        if (key === "memo") { UI.draft.memo = txt(v, MAX_MEMO); return; }
        if (key === "temp") { UI.draft.temp = txt(v, 10); return; }
        if (key === "date" && DATE_RE.test(v)) UI.draft.date = v;
    }

    function renderListOnly() {
        var active = null, caret = 0;
        try {
            var d = doc();
            if (d && d.activeElement) active = d.activeElement;
            if (active && typeof active.selectionStart === "number") caret = active.selectionStart;
        } catch (e) { active = null; }
        DOM.lastHtml = "";
        render();
        try {
            if (active && attr(active, "data-inp") === "search") {
                var again = panelEl() && panelEl().querySelector ? panelEl().querySelector('[data-inp="search"]') : null;
                if (again && again.focus) { again.focus(); if (again.setSelectionRange) again.setSelectionRange(caret, caret); }
            }
        } catch (e) {}
    }

    function onChange(ev) {
        var el = ev && (ev.target || ev.srcElement);
        if (!el || !el.getAttribute) return;
        var chk = el.getAttribute("data-kbchk");
        if (chk) { KB_UI.done[chk] = !!el.checked; return; }
        var key = el.getAttribute("data-sel");
        if (!key) return;
        setSel(attr(el, "data-sid"), key, el.value);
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

    function ensurePanel() {
        try {
            var d = doc();
            if (!d) return false;
            var panel = byId("health2-panel");
            if (panel && panel.parentNode) { DOM.panel = panel; bindListeners(); return true; }
            var section = byId("view-health");
            if (!section || typeof d.createElement !== "function") return false;
            if (!panel) {
                panel = d.createElement("div");
                panel.id = "health2-panel";
                if (typeof section.insertBefore === "function") section.insertBefore(panel, section.firstChild || null);
                else if (typeof section.appendChild === "function") section.appendChild(panel);
            }
            DOM.panel = panel;
            bindListeners();
            return true;
        } catch (e) { return false; }
    }

    function injectCss() {
        try {
            var d = doc();
            if (!d || !d.head) return;
            var id = "health2-css";
            if (d.getElementById && d.getElementById(id)) return;
            var st = d.createElement("style");
            st.id = id;
            st.innerHTML = CSS + kbCss();
            d.head.appendChild(st);
        } catch (e) {}
    }

    function onEnter() {
        try { injectCss(); ensurePanel(); DOM.lastHtml = ""; render(); } catch (e) {}
    }

    function hookSwitchView() {
        try {
            if (typeof window.switchView !== "function" || window.switchView.__health2Hooked) return false;
            var orig = window.switchView;
            var wrapped = function (name) {
                var r = orig.apply(this, arguments);
                try { if (name === "health") onEnter(); } catch (e) {}
                return r;
            };
            wrapped.__health2Hooked = true;
            window.switchView = wrapped;
            return true;
        } catch (e) { return false; }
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

    function hookDockClick() {
        try {
            var d = doc();
            if (!d || !d.addEventListener) return;
            d.addEventListener("click", function (ev) {
                try {
                    var t = closestDataView(ev && (ev.target || ev.srcElement));
                    if (t && t.getAttribute("data-view") === "health") setTimeout(onEnter, 0);
                } catch (e) {}
            }, true);
        } catch (e) {}
    }

    function publicRender() {
        try { injectCss(); if (!ensurePanel()) return; render(); } catch (e) {}
    }

    function init() {
        resetDraft();
        try { injectCss(); } catch (e) {}
        try { ensurePanel(); } catch (e) {}
        try { hookSwitchView(); } catch (e) {}
        try { hookDockClick(); } catch (e) {}
        try { publicRender(); } catch (e) {}
    }

    function kbAllSymptoms() {
        var out = [], i;
        for (i = 0; i < SYMPTOMS.length; i++) out.push(SYMPTOMS[i]);
        return out;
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
        addRecord: function (rec) {
            var st = normalizeState(getState()), items = [], src = arrOf(rec && rec.items), i;
            for (i = 0; i < src.length; i++) { var it = normItem(src[i]); if (it) items.push(it); }
            if (!items.length) return false;
            st.symptoms.unshift({ id: makeId("s"), date: (rec && rec.date) || todayStr(), items: items, memo: (rec && rec.memo) || "", temp: rec ? rec.temp : null, at: now() });
            commit(st);
            return true;
        },
        coachTasks: function () { return normalizeState(getState()).coachTasks.slice(); },
        openProblem: function () { openPick(); },
        ANALYZE_KB: kbAnalyze,
        CONDITIONS: kbConditionList(),
        KB_CONDITIONS: KB_CONDITIONS,
        KB_SYMPTOMS: SYMPTOMS,
        KB_SYM_GROUPS: KB_SYM_GROUPS,
        KB_TEMPS: KB_TEMPS,
        KB_PHONES: KB_PHONES,
        TEXT_FEATURES: KB_TEXT_FEATURES,
        _ui: UI,
        _kbUi: KB_UI,
        _kbHtml: kbHtml,
        _kbRun: kbRunNow,
        _probePanel: function () {
            var out = {}, d = doc(), section = byId("view-health"), panel = byId("health2-panel");
            out.doc = !!d;
            out.hasSection = !!section;
            out.hasPanel = !!panel;
            out.mounted = !!(panel && section && panel.parentNode === section);
            return out;
        },
        _buildHtml: function () { return buildHtml(); },
        _buildSummary: buildSummary,
        _getState: getState
    };

    try {
        buildSymptoms();
        kbBuildSymptoms();
        kbEnsureConditions();
        init();
    } catch (e) {
        try { if (window.console && window.console.warn) window.console.warn("[health2] init", e); } catch (e2) {}
    }

    window.__MODULES = window.__MODULES || {};
    window.__MODULES["health2"] = true;
    function analyze(input) {
        return analyzeImpl(input);
    }

    function kbAnalyze(input, history, profile) {
        return kbAnalyzeImpl(input, history, profile);
    }
})();
