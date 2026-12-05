/* =====================================================================
   МОДУЛЬ coach2 — УМНЫЙ КОУЧ: ПЕРСОНАЛЬНЫЙ ПЛАН ДНЯ.

   Коуч смотрит на реальные данные пользователя и собирает из них план:
   сон, давление (ЖЁЛ/пульс), настроение, цели, привычки, интерес
   по курсам (state.courseProgress), интересы, работа, рекорды силы,
   серии дней и задания.

   ГЛАВНЫЕ ПРИНЦИПЫ:
   1. Детерминизм: никакой случайности и никаких сетевых запросов.
      Одинаковые данные + одинаковое время → одинаковый план.
   2. Объяснимость: каждый блок несёт массив reasons — «на что смотрел»,
      почему этот блок решил поставить на это время.
   3. Конкретность: у каждого блока время начала И начала следующего,
      длительность и критерий «готово» (writeDone).
   4. Честность: чего не хватает в данных — прямо пишем в «ЧТО УЧТЕНО»
      (строки kind:'missing'), а не выдумываем числа.
   5. Бережность в здоровье: никаких диагнозов и лекарств, только
      «измерьте повторно», «снизьте нагрузку», «обратитесь к врачу, если…».

   АРХИТЕКТУРА: index.html не трогаем.
   * вставляем #coach2-panel первым элементом внутрь #view-coach;
   * renderCoach оборачиваем: сохраняем оригинал (__coach2_prevRender),
     рисуем свой план СВЕРХУ, затем вызываем оригинал — старый «краткий»
     коуч остаётся ниже.
   * coachAdvice НЕ переопределяем (его вызывает старый рендер).
   ===================================================================== */
(function () {
    "use strict";

    window.__MODULES = window.__MODULES || {};

    /* ---------------- КОНСТАНТЫ РЕШЕНИЙ ----------------
       Вынесены наверх, чтобы правила было видно в одном месте. */

    const SLEEP_BAD = 6.5;        // часов: меньше — восстановление и низкая нагрузка
    const SLEEP_LOW  = 7.0;       // часов: меньше — на ногах, без перегруза
    const SLEEP_HIGH = 9.5;       // часов: больше — плавный старт
    const SLEEP_SPREAD = 45;      // минут: разброс отхода ко сну, после которого режим «скачет»
    const BP_SYS_HIGH = 140;      // давление: систолическое настораживает
    const BP_DIA_HIGH = 90;       // давление: диастолическое настораживает
    const BP_CRISIS_SYS = 180;    // для отдельной формулировки «перепроверьте сразу»
    const BP_CRISIS_DIA = 110;
    const BP_GAP_MIN = 10;        // минут между повторными измерениями давления
    const MOOD_LOW = 4;           // настроение 1..10: «низкий» день
    const MOOD_FALL = 2;          // на сколько упало настроение от первой к последней из 3 записей
    const MOOD_EVENING_FROM = 18; // с этого часа блок психики ставится на ближайшее время, а не «днём»
    const HOUR_LATE = 19;         // после этого часа часть дневных блоков пропускается как устаревшая
    const HOUR_REGIMEN = 22;      // после — режим сна
    const XP_PER_MIN = 4;         // ориентир подписи XP в блоке (карточки в index.html дают +40..+80)

    /* ---------------- ЗАЩИЩЁННЫЙ ДОСТУП К ФУНКЦИЯМ index.html ---------------- */

    function gv(name, fallback) {
        if (typeof window[name] !== "undefined" && window[name] !== null) return window[name];
        try { if (typeof globalThis !== "undefined" && typeof globalThis[name] !== "undefined" && globalThis[name] !== null) return globalThis[name]; }
        catch (e) { /* в браузере globalThis === window */ }
        return fallback;
    }

    function st() {
        const s = gv("state", null);
        return s && typeof s === "object" ? s : {};
    }

    function pills() {
        const p = gv("PILLARS", []);
        return Array.isArray(p) && p.length ? p : [
            { id: "mind", short: "РАЗУМ", ru: "Разум и Интеллект" },
            { id: "inner_state", short: "ПСИХИКА", ru: "Психика и Баланс" },
            { id: "body", short: "ТЕЛО", ru: "Тело и Энергия" },
            { id: "career", short: "КАПИТАЛ", ru: "Дело и Капитал" },
            { id: "connections", short: "СОЦИУМ", ru: "Отношения и Социум" }
        ];
    }

    function pillarRu(id) {
        const m = gv("PILLAR_RU", null);
        if (m && typeof m === "object" && m[id]) return String(m[id]);
        const p = pills().find(x => x.id === id);
        return p ? p.short : "—";
    }

    /* Значение для onclick="...". Экранировать escHtml нельзя: апостроф в
       openCourse('id') превратился бы в &#39; и вызов в браузере сломался.
       Действия собираем только сами (switchView / openCourse / имена
       window.__coach2_*), а id курса уже прошёл safeCourseId. Здесь —
       запрет на всё, что может выйти из атрибута. */
    function attrJs(code) {
        const s = String(code == null ? "" : code);
        return s.replace(/["<>&\\\r\n]/g, "");
    }

    /* Экранирование: чужая реализация, но модуль обязан работать и без неё */
    function esc(v) {
        const fn = gv("escHtml", null);
        if (typeof fn === "function") {
            try { return String(fn(v)); } catch (e) { /* падаем в свой вариант */ }
        }
        return String(v == null ? "" : v)
            .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;").replace(/'/g, "&#39;").replace(/`/g, "&#96;");
    }

    /* ---------------- ЧИСЛА И ДАТЫ (защита от NaN/Infinity) ---------------- */

    function num(v, min, max) {
        const n = (typeof v === "number") ? v : parseFloat(String(v == null ? "" : v).replace(",", "."));
        if (!isFinite(n)) return null;
        if (min != null && n < min) return null;
        if (max != null && n > max) return null;
        return n;
    }

    function r1(n) { return Math.round(n * 10) / 10; }
    function pad2(n) { return String(n).padStart(2, "0"); }
    function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
    function plural(n, one, few, many) {
        const a = Math.abs(n) % 100, b = a % 10;
        if (a > 10 && a < 20) return many;
        if (b > 1 && b < 5) return few;
        if (b === 1) return one;
        return many;
    }
    function hhmm(min) {
        const t = clamp(Math.round(min), 0, 24 * 60 - 1);
        return pad2(Math.floor(t / 60)) + ":" + pad2(t % 60);
    }
    function nowMin() { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); }

    function today() {
        const fn = gv("todayKey", null);
        if (typeof fn === "function") {
            try { const v = fn(); if (typeof v === "string" && v) return v; } catch (e) { /* ниже */ }
        }
        const d = new Date();
        return pad2(d.getDate()) + "." + pad2(d.getMonth() + 1) + "." + d.getFullYear();
    }

    /* Ключ даты для сравнения. Поддержаны оба формата проекта:
       'ДД.ММ.ГГГГ' (todayKey) и 'ГГГГ-ММ-ДД' (цели/настроение/привычки).
       Части даты разбираем регуляркой, а НЕ Date.parse: строгий формат
       '03.12' (так пишется дата в bpLog) в некоторых движках разбирается
       как год 2003 — и «сегодня» превращалось в «2 дня назад». */
    const MS_DAY = 86400000;
    function dayKeyOf(v) {
        if (!v) return null;
        const s = String(v).trim();
        const pad = (s.length === 8 && s[1] === "." && s[4] === ".") ? "0" + s : s;
        let m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(pad);
        if (m) return m[3] + "-" + m[2] + "-" + m[1];
        m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
        if (m) return m[1] + "-" + m[2] + "-" + m[3];
        return null;
    }

    /* 'YYYY-MM' — так хранится срок месячной цели (модуль целей). */
    function isMonthKey(v) {
        return typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v.trim());
    }

    /* Момент срока в «индексах дня». Для месячной цели срок — конец месяца,
       поэтому просрочена она только после его окончания. */
    function dueDayIndex(v) {
        if (isMonthKey(v)) {
            const k = v.trim();
            const y = +k.slice(0, 4), mo = +k.slice(5, 7);
            return dayIndex(k + "-" + String(new Date(Date.UTC(y, mo, 0)).getUTCDate()));
        }
        return dayIndex(v);
    }

    /* Индекс дня от ЛЮБОЙ даты проекта: ключ 'ГГГГ-ММ-ДД', а также
       'ДД.ММ.ГГГГ' (todayKey) и 'ГГГГ-ММ-ДД' — всё приводится к одному виду.
       Ранее сюда попадал '03.12.2026' напрямую и возвращался null, из-за чего
       «сегодня» сравнивалось с null и просроченные цели не находились. */
    function dayIndex(key) {
        const k = dayKeyOf(key);
        if (!k) return null;
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(k);
        if (!m) return null;
        const y = +m[1], mo = +m[2], d = +m[3];
        if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
        const t = Date.UTC(y, mo - 1, d);
        return isFinite(t) ? Math.floor(t / MS_DAY) : null;
    }

    function daysAgoOf(v) {
        const a = dayIndex(v);
        const b = dayIndex(today());
        if (a == null || b == null) return null;
        return b - a;
    }

    function isOverdue(due) {
        const d = dueDayIndex(due), t = dayIndex(today());
        return d != null && t != null && d < t;
    }

    function frDate(v) {
        if (isMonthKey(v)) {
            const k = v.trim();
            return k.slice(5, 7) + "." + k.slice(0, 4);      // 'ММ.ГГГГ'
        }
        const k = dayKeyOf(v);
        if (!k) return "—";
        return k.slice(8, 10) + "." + k.slice(5, 7);
    }

    /* ---------------- НОРМАЛИЗАЦИЯ ВХОДНЫХ ДАННЫХ ---------------- */

    function list(v) { return Array.isArray(v) ? v : []; }
    function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }

    /* Единицы привычек: «мл» и «раз» считаем маленькими, остальное — штуки. */
    function habitIsLight(unit) {
        return /^(мл|г|гр|мин|минуты|раз|разы|раз\b)/i.test(String(unit || "").trim());
    }

    /* ---------------- АНАЛИЗ: ВЕКТОРЫ ---------------- */

    function pillarXpSafe(id) {
        const fn = gv("pillarXp", null);
        if (typeof fn === "function") {
            try { const v = num(fn(id), 0); if (v != null) return v; } catch (e) { /* ниже */ }
        }
        const s = st();
        const stat = obj(obj(s.stats)[id]);
        return num(stat.xp, 0) || 0;
    }

    function vectors() {
        const rows = pills().map(p => ({ id: p.id, ru: p.short || pillarRu(p.id), xp: pillarXpSafe(p.id) }));
        const total = rows.reduce((a, r) => a + r.xp, 0);
        const avg = total / rows.length;
        rows.forEach(r => {
            r.gap = Math.max(0, avg - r.xp);
            r.share = total > 0 ? r.xp / total : 0;
        });

        let blocked = false;
        let weak = null, strong = null;
        try {
            const wf = gv("weakestPillar", null), sf = gv("strongestPillar", null);
            if (typeof wf === "function") weak = wf();
            if (typeof sf === "function") strong = sf();
        } catch (e) { blocked = true; /* чужая реализация не должна ломать план */ }

        if (blocked || !rows.some(r => r.id === weak)) {
            // детерминированно: первый по порядку PILLARS среди минимальных XP
            let w = rows[0];
            rows.forEach(r => { if (r.xp < w.xp) w = r; });
            weak = w.id;
        }
        if (blocked || !rows.some(r => r.id === strong)) {
            let b = rows[0];
            rows.forEach(r => { if (r.xp > b.xp) b = r; });
            strong = b.id;
        }
        const wRow = rows.find(r => r.id === weak);
        const sRow = rows.find(r => r.id === strong);
        return {
            rows, total, avg, weak, strong,
            weakGap: wRow ? wRow.gap : 0,
            weakRu: pillarRu(weak),
            strongRu: pillarRu(strong),
            strongXp: sRow ? sRow.xp : 0,
            allZero: total === 0,
            allEven: rows.length > 1 && rows.every(r => r.xp === rows[0].xp)
        };
    }

    /* ---------------- АНАЛИЗ: СОН ---------------- */

    function sleepAnalysis() {
        const log = list(st().sleepLog).map(e => {
            const o = obj(e);
            let h = num(o.hours, 0.5, 20);
            if (h == null) {
                const dfn = gv("sleepDuration", null);
                if (typeof dfn === "function") {
                    try { h = num(dfn(o.bed, o.wake), 0.5, 20); } catch (err) { h = null; }
                }
            }
            return {
                hours: h,
                quality: num(o.quality, 1, 5),
                bed: typeof o.bed === "string" ? o.bed : "",
                wake: typeof o.wake === "string" ? o.wake : "",
                date: dayKeyOf(o.date), ago: daysAgoOf(o.date)
            };
        }).filter(e => e.hours != null);

        // Явная статистика из index.html (14 ночей) — если доступна.
        let stats = null;
        try {
            const sf = gv("sleepStats", null);
            if (typeof sf === "function") stats = sf();
        } catch (e) { stats = null; }
        if (stats && typeof stats === "object") {
            const a = num(stats.avg, 0, 20), sp = num(stats.spread, 0, 600), q = num(stats.quality, 1, 5), ix = num(stats.index, 0, 100);
            stats = a == null ? null : { avg: a, spread: sp, quality: q, index: ix };
        } else {
            stats = null;
        }

        if (!log.length) return { has: false, last: null, stats: null, count: 0 };

        // последняя ночь: вчера (бывают проверки на «вчера сон < 6.5»); если нет — самая свежая
        let last = null;
        const yesterday = log.find(e => e.ago === 1);
        const todayRec = log.find(e => e.ago === 0);     // записали утренний сон сегодня
        if (todayRec) last = todayRec;
        else if (yesterday) last = yesterday;
        else if (log[0]) last = log[0];
        if (!last) return { has: false, last: null, stats: null, count: 0 };

        const lastCandidates = [];
        if (todayRec) lastCandidates.push(todayRec);
        if (yesterday) lastCandidates.push(yesterday);
        if (log[0]) lastCandidates.push(log[0]);
        const coversYesterday = !!(yesterday || todayRec);
        const recent = log.filter(e => e.ago != null && e.ago >= 1 && e.ago <= 7);
        const avgRecent = recent.length ? recent.reduce((a, e) => a + e.hours, 0) / recent.length : null;

        // тренд короче 6 ч в 7 ночах
        const shortNights = log.filter(e => e.ago != null && e.ago >= 1 && e.ago <= 7 && e.hours < SLEEP_BAD).length;

        return {
            has: true,
            last: last,
            lastCandidates: lastCandidates,
            coversYesterday,
            stats,
            count: log.length,
            avgRecent,
            shortNights,
            isOld: last.ago != null && last.ago > 1,
            low: last.hours < SLEEP_BAD,
            soft: last.hours >= SLEEP_BAD && last.hours < SLEEP_LOW,
            high: last.hours > SLEEP_HIGH,
            irregular: !!(stats && stats.spread != null && stats.spread > SLEEP_SPREAD)
        };
    }

    /* ---------------- АНАЛИЗ: ДАВЛЕНИЕ И ПУЛЬС ---------------- */

    function bpAnalysis() {
        const log = list(st().bpLog).map(e => {
            const o = obj(e);
            return {
                sys: num(o.sys, 50, 260), dia: num(o.dia, 30, 160), pulse: num(o.pulse, 30, 220),
                ago: daysAgoOf(o.date)
            };
        }).filter(e => e.sys != null && e.dia != null);
        if (!log.length) return { has: false };

        const last = log[0];
        const prev = log[1] || null;
        const sysHigh = last.sys >= BP_SYS_HIGH || last.dia >= BP_DIA_HIGH;
        const crisis = last.sys >= BP_CRISIS_SYS || last.dia >= BP_CRISIS_DIA;
        const elevated = !sysHigh && (last.sys >= 130 || last.dia >= 85);
        const lastToday = last.ago === 0;
        let cat = null;
        try {
            const f = gv("bpCategory", null);
            if (typeof f === "function") cat = f(last.sys, last.dia);
        } catch (e) { cat = null; }
        return {
            has: true, last, prev, count: log.length,
            sysHigh, crisis, elevated, lastToday,
            catLabel: cat && cat.label ? String(cat.label) : null,
            pulseHigh: last.pulse != null && last.pulse > 90,
            pulseLow: last.pulse != null && last.pulse < 50
        };
    }

    /* ---------------- АНАЛИЗ: НАСТРОЕНИЕ ----------------
       Ожидаемо модуль mood хранит state.moodLog = [{date, score, note, energy, anxiety}].
       Терпим и к score/mood/value и к записям {ts}. */
    function moodValue(o) {
        let v = num(o.score, 1, 10);
        if (v == null) v = num(o.mood, 1, 10);
        if (v == null) v = num(o.value, 1, 10);
        return v;
    }

    /* Первое не-null значение. Обычный `a || b` здесь не годится: 0 (запись
       сделана СЕГОДНЯ) — валидное значение, а не «пусто». */
    function firstNum() {
        for (let i = 0; i < arguments.length; i++) {
            const v = arguments[i];
            if (v != null && isFinite(v)) return v;
        }
        return null;
    }

    function daysAgoAny(v1, v2) {
        return firstNum(daysAgoOf(v1), daysAgoOf(v2));
    }

    function moodAnalysis() {
        const log = list(st().moodLog).map(e => {
            const o = obj(e);
            return {
                v: moodValue(o),
                dk: dayKeyOf(o.date) || dayKeyOf(o.ts),
                ago: daysAgoAny(o.date, o.ts),
                energy: num(o.energy, 1, 5),
                anxiety: num(o.anxiety, 1, 5)
            };
        }).filter(e => e.v != null);
        // Форма ответа одинаковая с данными и без них.
        if (!log.length) return { has: false, count: 0, last3: [], last: null, falling: false, streakFall: false, lowToday: false, low: false, avg3: null, delta: 0, energy: null, anxiety: null };

        const sorted = log.slice().sort((a, b) => {
            const aa = a.ago == null ? 9999 : a.ago, bb = b.ago == null ? 9999 : b.ago;
            return bb - aa;      // хронологически: старые → новые
        });
        const last3 = sorted.slice(-3);
        const first = last3[0].v;
        const last = last3[last3.length - 1].v;
        const falling = last3.length >= 3 && (first - last) >= MOOD_FALL;
        const streakFall = sorted.length >= 2 && sorted[sorted.length - 1].v < sorted[sorted.length - 2].v;
        const lowToday = (sorted[sorted.length - 1].ago === 0 && sorted[sorted.length - 1].v <= MOOD_LOW);
        const avg3 = last3.reduce((a, e) => a + e.v, 0) / last3.length;
        const low = Math.min.apply(null, last3.map(e => e.v)) <= MOOD_LOW;
        return {
            has: true, count: log.length, last3, last,
            falling, streakFall, lowToday, low,
            avg3, delta: first - last,
            energy: last3[last3.length - 1].energy,
            anxiety: last3[last3.length - 1].anxiety
        };
    }

    /* ---------------- АНАЛИЗ: ЦЕЛИ ----------------
       Ожидаемо goals.js: {id, title, horizon:'year'|'month'|'day', done, note, parentId, due, createdAt}. */
    function goalsAnalysis() {
        const all = list(st().goals).map(e => {
            const o = obj(e);
            return {
                id: typeof o.id === "string" ? o.id : String(o.id || ""),
                title: typeof o.title === "string" ? o.title.slice(0, 120) : "",
                horizon: ["year", "month", "day"].indexOf(o.horizon) >= 0 ? o.horizon : "day",
                done: o.done === true,
                due: typeof o.due === "string" ? o.due : ""
            };
        }).filter(g => g.title);
        // Форма ответа одинаковая с данными и без них: пустые массивы вместо
        // undefined — иначе вызывающий код ловит TypeError на пустом state.
        if (!all.length) return { has: false, count: 0, open: [], overdue: [], closest: null, dayGoals: [], doneCount: 0 };

        const open = all.filter(g => !g.done);
        const overdue = open.filter(g => isOverdue(g.due)).sort((a, b) => {
            const da = dueDayIndex(a.due) || 0, db = dueDayIndex(b.due) || 0;
            return da - db;    // самая давно просроченная — первой
        });
        const closest = open.filter(g => {
            const d = dueDayIndex(g.due), t = dayIndex(today());
            return d != null && t != null && d >= t;
        }).sort((a, b) => (dueDayIndex(a.due) || 0) - (dueDayIndex(b.due) || 0))[0] || null;
        const dayGoals = open.filter(g => g.horizon === "day");
        return {
            has: true, count: all.length, open, overdue, closest,
            dayGoals, doneCount: all.length - open.length
        };
    }

    /* ---------------- АНАЛИЗ: ПРИВЫЧКИ ----------------
       Ожидаемо habits.js: state.habits = [{id,name,kind,unit,dailyLimit,...}],
       state.habitLog = [{date, habitId, count}].
       Единица «сигарет» в ежедневном лимите — это штуки, их пишут понятным
       числом; «затяжек» в день может быть сотни, их и считаем «мелкими» (habitIsLight). */
    function habitsAnalysis() {
        const defs = list(st().habits).map(h => obj(h)).filter(h => typeof h.name === "string" && h.name);
        const log = list(st().habitLog).map(e => {
            const o = obj(e);
            return {
                id: typeof o.habitId === "string" ? o.habitId : String(o.habitId || ""),
                count: num(o.count, 0, 1000),
                ago: daysAgoOf(o.date)
            };
        }).filter(e => e.count != null && e.ago != null);

        const byDay = {};
        log.forEach(e => { const k = (e.id || "?") + "|" + e.ago; byDay[k] = (byDay[k] || 0) + e.count; });

        const items = [];
        defs.forEach(h => {
            const id = typeof h.id === "string" ? h.id : String(h.id || "");
            const limit = num(h.dailyLimit, 0, 1000);
            const y = byDay[(id || "?") + "|1"];
            const prev = byDay[(id || "?") + "|2"];
            const todayC = byDay[(id || "?") + "|0"];
            const over = limit != null && (limit === 0 ? (y || 0) > 0 : (y || 0) > limit);
            items.push({
                name: String(h.name).slice(0, 60),
                unit: typeof h.unit === "string" ? String(h.unit).slice(0, 16) : "",
                kind: h.kind === "good" ? "good" : "bad",
                limit, y, prev, today: todayC,
                over,
                brokenYesterday: over,
                brokenStreak: over && prev != null && (limit === 0 ? prev > 0 : prev > limit),
                light: habitIsLight(h.unit),
                hasYesterday: y != null || (limit != null && prev != null)
            });
        });

        const broken = items.filter(i => i.over);
        const logsToday = log.some(e => e.ago === 0);
        const defsMissing = !defs.length && log.length > 0;
        return {
            has: !!defs.length, items, broken,
            worst: broken.slice().sort((a, b) => (b.y || 0) - (a.y || 0))[0] || null,
            totalHabits: defs.length,
            logCount: log.length,
            loggedToday: logsToday,
            defsMissing
        };
    }

    /* ---------------- АНАЛИЗ: КУРСЫ (реальные уроки) ---------------- */

    function coursesList() { return list(gv("COURSES", [])); }

    function courseProgressOf(c) {
        const cp = obj(st().courseProgress);
        const p = obj(cp[c.id]);
        const lessons = list(c.lessons);
        let done = list(p.done).filter(n => Number.isInteger(n) && n >= 0 && n < lessons.length);
        done = done.filter((n, i, a) => a.indexOf(n) === i);
        let cur = Number(p.cur);
        if (!isFinite(cur)) cur = 0;
        cur = clamp(Math.floor(cur), 0, Math.max(0, lessons.length - 1));
        return { done, cur, total: lessons.length, doneCount: done.length };
    }

    /* Незавершённая часть курса: точный следующий модуль + сколько осталось.
       Два вида курсов: обычные (c.lessons, прогресс по модулям) и
       «дневные» (c.hasDayPlan, c.days, прогресс по дням через englishDay/
       englishMax) — у второго lessons нет вообще, поэтому проверку
       c.hasDayPlan делаем ДО проверки lessons. */
    function coursePick(c) {
        if (!c || typeof c.id !== "string" || typeof c.title !== "string") return null;
        const prog = courseProgressOf(c);

        if (c.hasDayPlan === true) {
            const days = list(c.days);
            const totalDays = days.length || 30;
            const dayCur = num(st().englishDay, 1, 400) || 1;
            const dayMax = num(st().englishMax, 1, 400) || 1;
            let dayNo = Math.max(dayCur, dayMax);
            if (dayNo > totalDays) dayNo = totalDays;
            if (dayNo < 1) dayNo = 1;
            const dayRow = days.find(d => num(obj(d).day) === dayNo) || days[dayNo - 1];
            const title = dayRow && typeof obj(dayRow).title === "string" ? obj(dayRow).title : "";
            return {
                id: c.id, title: String(c.title), pillar: c.pillar,
                xp: num(c.xp, 0) || 0,
                moduleNo: dayNo, totalModules: totalDays,
                nextTitle: title,
                remains: Math.max(1, totalDays - dayNo + 1),
                isDayPlan: true, lessonsLength: totalDays
            };
        }

        const lessons = list(c.lessons);
        if (!lessons.length) return null;
        let nextIdx = -1;
        for (let i = 0; i < lessons.length; i++) {
            if (prog.done.indexOf(i) === -1) { nextIdx = i; break; }
        }
        if (nextIdx < 0) return null;    // курс пройден целиком
        const lesson = obj(lessons[nextIdx]);
        return {
            id: c.id, title: String(c.title), pillar: c.pillar,
            xp: num(c.xp, 0) || 0,
            moduleNo: nextIdx + 1, totalModules: lessons.length,
            nextTitle: typeof lesson.title === "string" ? lesson.title : "",
            practice: typeof lesson.practice === "string" ? lesson.practice.slice(0, 160) : "",
            remains: lessons.length - prog.doneCount,
            isDayPlan: false, lessonsLength: lessons.length
        };
    }

    /* Идентификатор курса приходит из собственного COURSES (id задан в коде
       приложения), но в разметку он попадает в onclick. Оставляем только
       [A-Za-z0-9_] — это снимает любую возможность выйти из обработчика,
       даже если COURSES когда-нибудь начнут грузить с сервера.
       Возвращает null, если id небезопасен: такой курс просто не предлагаем. */
    function safeCourseId(id) {
        const s = String(id == null ? "" : id);
        return /^[A-Za-z0-9_]{1,64}$/.test(s) ? s : null;
    }

    function courseSet() {
        const done = new Set(list(st().completedCourses).map(String));
        const out = [];
        coursesList().forEach(c => {
            const o = obj(c);
            if (typeof o.id !== "string" || done.has(o.id)) return;
            if (!safeCourseId(o.id)) return;     // небезопасный id не предлагаем
            const pick = coursePick(o);
            if (pick) out.push(pick);
        });
        return out;
    }

    /* Лучшее совпадение по запросу: точное имя/id, затем подстрока заголовка. */
    function matchCourse(preferredIds, pillars, keyword) {
        const all = courseSet();
        const byId = all.find(c => preferredIds.indexOf(c.id) >= 0);
        if (byId) return byId;
        if (keyword) {
            const re = new RegExp(keyword, "i");
            const byKw = all.find(c => re.test(c.id + " " + c.title));
            if (byKw) return byKw;
        }
        const byPillar = all.find(c => pillars.indexOf(c.pillar) >= 0);
        if (byPillar) return byPillar;
        return all.find(c => c.pillar === vectors().weak) || all[0] || null;
    }

    /* ---------------- АНАЛИЗ: ИНТЕРЕСЫ, РАБОТА, РЕКОРДЫ ---------------- */

    function interestsAnalysis() {
        const catalog = list(gv("INTERESTS", []));
        const ids = list(st().interests).map(String);
        const chosen = ids.map(id => {
            const it = catalog.find(x => obj(x).id === id);
            return { id, label: it && typeof it.label === "string" ? it.label : id.toUpperCase(), pillar: it ? it.pillar : null };
        }).filter(x => x.id);
        const pillarSet = new Set(chosen.map(c => c.pillar).filter(Boolean));
        return {
            has: chosen.length > 0, chosen, pillarSet,
            sport: chosen.some(c => c.id === "sport"),
            labels: chosen.map(c => c.label)
        };
    }

    function workAnalysis() {
        const raw = st().work;
        const work = typeof raw === "string" ? raw.trim().slice(0, 60) : "";
        // «сидячая» работа — явные сидячие профессии. Всё неоднозначное — не считаем
        // сидячим, чтобы не навязывать разминку без основания.
        const reSit = /(разраб|программ|ит-спец|айти|системн|админ|инженер|дизайн|офис|менеджер|бухгалт|аналитик|редактор|диспетчер|оператор|кассир|юрист|переводчик|студент|школ|учеб|студ|учусь|писатель|копирайтер|сео|смм|маркет|библиотек|банк|поддержк|операц|делопроиз|телефон|колл-центр)/i;
        const reActive = /(тренер|фитнес|продав|курьер|монтаж|строит|грузчик|повар|официант|медсестр|массаж|спасател|дворник|кондуктор|такси|водител|груз|кладовщик|парикмахер)/i;
        const sit = !!work && !reActive.test(work) && (reSit.test(work) || /от компьютера|за компьютером|компьютер/i.test(work));
        const active = !!work && reActive.test(work);
        let hint = "";
        if (sit) hint = "работа за компьютером";
        else if (active) hint = "активная работа";
        return { has: !!work, work, sit, active, hint };
    }

    function recordsAnalysis() {
        const recs = obj(st().records);
        const defs = list(gv("RECORD_DEFS", []));
        const filled = defs.filter(d => num(recs[obj(d).id], 0) != null);
        return { has: filled.length > 0, count: filled.length, total: defs.length };
    }

    function healthAnalysis() {
        const h = obj(st().health);
        const w = num(h.weight, 10, 400), ht = num(h.height, 60, 260), age = num(h.age, 5, 120);
        let bmi = null, bmiLabel = null;
        try {
            const f = gv("calcBmi", null), c = gv("bmiCategory", null);
            if (typeof f === "function" && w != null && ht != null) {
                bmi = num(f(w, ht), 5, 80);
                if (bmi != null && typeof c === "function") {
                    const cat = c(bmi);
                    bmiLabel = cat && cat.label ? String(cat.label) : null;
                }
            }
        } catch (e) { bmi = null; }
        const lung = num(h.lung, 0.5, 15);
        return {
            has: !!(w || ht || age || lung || h.sex),
            filled: { w, ht, age, sex: typeof h.sex === "string" && h.sex ? h.sex : null, lung },
            bmi, bmiLabel, lung
        };
    }

    function questsAnalysis() {
        const q = obj(st().quests);
        const done = list(q.done);
        let defs = [];
        try {
            const f = gv("questDefs", null);
            if (typeof f === "function") defs = list(f());
        } catch (e) { defs = []; }
        const total = defs.length || 3;
        const sameDay = (typeof q.date === "string") && (q.date === today());
        return { done: sameDay ? done.length : 0, total, list: defs, claimed: q.claimed === true };
    }

    /* ---------------- СОСТОЯНИЕ ДЛЯ ПАНЕЛИ (переживает перерисовку) ---------------- */
    /* Что раскрыто на экране. По умолчанию — только план на сегодня:
       задачи с галочками по времени суток, до пяти пунктов. Всё остальное
       (почему так, факты, правила, «сколько сделано») — по кнопкам. */
    const UI = {
        explain: false, feedback: null,
        showAll: false,     // показать все пункты дня (а не первые пять)
        done: {},           // ключ блока -> отмечено вручную
        whys: {},           // ключ блока -> «почему так» раскрыто
        more: {},           // ключ блока -> «развернуть» длинный текст
        briefOpen: false,   // подробности плана (факты, победа, завтра)
        doneOpen: false     // лента уже сделанного
    };
    const DONE_STORE = "coach2-done-v1";
    let CLICK_HOOK = "";   // страховочный click-обработчик ставится только один раз
    let WRAPPER = null;    // наша обёртка renderCoach — чтобы не навесить её дважды

    /* ---------------- ГЛАВНОЕ: СБОРКА ПЛАНА ---------------- */

    function buildDayPlan(opts) {
        const o = opts && typeof opts === "object" ? opts : {};
        const nm = num(o.nowMin, 0, 1439) != null ? num(o.nowMin) : nowMin();
        const hr = Math.floor(nm / 60);
        const A = analyze(nm);
        return assemble(A, nm, hr);
    }

    function analyze(nm) {
        return {
            nowMin: nm,
            vec: vectors(),
            sleep: sleepAnalysis(),
            bp: bpAnalysis(),
            mood: moodAnalysis(),
            goals: goalsAnalysis(),
            habits: habitsAnalysis(),
            courses: courseSet(),
            interests: interestsAnalysis(),
            work: workAnalysis(),
            records: recordsAnalysis(),
            health: healthAnalysis(),
            quests: questsAnalysis()
        };
    }

    /* Состояние тела: считается как в bodyAnalytics, но локально и без чужой точки отказа. */
    function bodyScore(A) {
        const parts = [];
        if (A.health.bmi != null) {
            const b = A.health.bmi;
            parts.push(b < 18.5 ? 45 : b < 25 ? 95 : b < 30 ? 60 : 35);
        }
        if (A.health.lung != null) parts.push(clamp(Math.round(A.health.lung * 20), 20, 100));
        if (A.records.total > 0 && A.records.count > 0) parts.push(clamp(Math.round((A.records.count / A.records.total) * 100), 0, 100));
        if (A.sleep.has && A.sleep.stats && A.sleep.stats.index != null) parts.push(A.sleep.stats.index);
        if (!parts.length) return null;
        return Math.round(parts.reduce((a, b) => a + b, 0) / parts.length);
    }

    /* Место блока: слот днём имеет смысл только пока он ещё в будущем.
       Если слот уже прошёл — ставим сразу после текущего блока, а не
       «в прошлое»: иначе у каждого блока появлялась бы пометка «упущено»,
       хотя пользователь только открыл коуча. */
    function placeAfter(cursor, slot, min) {
        let m = Math.max(cursor, min);
        if (num(slot) != null && slot >= min) m = Math.max(m, slot);
        return m;
    }

    function pushBlock(out, b) {
        out.push(b);
    }

    function assemble(A, nm, hr) {
        const V = A.vec;
        const blocks = [];
        const warnings = [];
        const facts = [];
        const why = {};
        const factor = {};
        let cursor = nm + 5;

        /* ---------- 1. СОСТОЯНИЕ ОРГАНИЗМА: ПЕРВОЕ ПРАВИЛО ----------
           Здесь решается восстановительный день и ограничения по нагрузке. */
        const bpHigh = A.bp.has && A.bp.sysHigh;
        const bpCrisis = A.bp.has && A.bp.crisis;
        const sleepLow = A.sleep.has && A.sleep.low;
        const sleepSoft = A.sleep.has && A.sleep.soft;
        const sleepHigh = A.sleep.has && A.sleep.high && !sleepLow;
        const sleepIrregular = A.sleep.has && A.sleep.irregular;
        const bodyLow = (function () { const s = bodyScore(A); return s != null && s < 50; })();

        // предупреждения
        if (sleepLow) {
            const l = A.sleep.last;
            warnings.push({
                kind: "sleep",
                text: "Мало сна: " + r1(l.hours) + " ч" + (A.sleep.coversYesterday ? " в прошлую ночь" : " по последней записи")
                    + ". Снизьте нагрузку: интенсивные тренировки смещаются на завтра, сегодня — ходьба и дыхание."
            });
        } else if (sleepSoft) {
            warnings.push({
                kind: "sleep",
                text: "Сон на грани: " + r1(A.sleep.last.hours) + " ч. План переносит нагрузку в первую половину дня и добавляет запас на отдых."
            });
        } else if (sleepHigh) {
            warnings.push({
                kind: "sleep",
                text: "Сон длиннее обычного: " + r1(A.sleep.last.hours) + " ч. Стартуйте плавно — первые 30 минут без тяжёлых задач."
            });
        }
        if (sleepIrregular) {
            warnings.push({ kind: "sleep", text: "Режим сна скачет: разброс отхода ко сну ±" + Math.round(A.sleep.stats.spread) + " мин. Цель на сегодня — лечь в одно и то же время." });
        }
        if (bpHigh) {
            warnings.push({
                kind: "bp",
                text: A.bp.crisis
                    ? "Давление " + A.bp.last.sys + "/" + A.bp.last.dia + " в последнем замере. Повторите измерение через " + BP_GAP_MIN + " минут, откажитесь от интенсивной нагрузки, не делайте резких наклонов и подъёмов тяжестей."
                    : "Давление " + A.bp.last.sys + "/" + A.bp.last.dia + " в последнем замере: повышено. Измерьте повторно через " + BP_GAP_MIN + " минут и избегайте интенсивной нагрузки."
            });
            warnings.push({
                kind: "bp-help",
                text: "Если повышенное значение держится несколько дней или сопровождается головной болью, головокружением или шумом в ушах — обратитесь к врачу. Приложение не ставит диагнозов и не заменяет консультацию."
            });
        } else if (A.bp.elevated) {
            warnings.push({ kind: "bp", text: "Последний замер " + A.bp.last.sys + "/" + A.bp.last.dia + " — чуть выше комфортного. План держит нагрузку в низкой зоне." });
        }
        if (A.bp.pulseHigh) warnings.push({ kind: "bp", text: "Пульс в последнем замере " + A.bp.last.pulse + " уд/мин — выше обычного покоя. Отдохните 5 минут и замерьте ещё раз." });
        if (A.mood.has && A.mood.lowToday) {
            warnings.push({ kind: "mood", text: "Сегодня настроение " + A.mood.last + "/10. План снял нагрузку и оставил минимальный набор шагов — это нормально." });
        }

        /* ---------- 2. БЛОК ИЗМЕРЕНИЯ ДАВЛЕНИЯ (если требуется повторный замер) ---------- */
        if (bpHigh) {
            const at = placeAfter(cursor, nm, nm + BP_GAP_MIN);
            pushBlock(blocks, {
                time: showTime(at, hr),
                min: at,
                duration: BP_GAP_MIN,
                kind: "body",
                icon: "🩺",
                title: "Повторное измерение давления",
                detail: "Сядьте на 5 минут, не разговаривайте. Измерьте " + A.bp.last.sys + "/" + A.bp.last.dia
                    + " ещё раз и запишите в журнал давления. Сейчас: покой, без интенсивной нагрузки.",
                why: "последний замер " + A.bp.last.sys + "/" + A.bp.last.dia + (bpCrisis ? " — очень высоко" : " — выше " + BP_SYS_HIGH + "/" + BP_DIA_HIGH),
                goal: "запись добавлена в дневник давления",
                action: "switchView('health')",
                actionLabel: "ЖУРНАЛ ДАВЛЕНИЯ",
                xp: 0
            });
            factor.bp = true;
            cursor = at + BP_GAP_MIN;
            why.bp = true;
        }

        /* ---------- 3. ГЛАВНЫЙ БЛОК: СЛАБЕЙШИЙ ВЕКТОР ----------
           Собираем его ДО блока восстановления: если главной задачей дня
           становится сам отдых/движение при слабом ТЕЛЕ, отдельный блок
           «Восстановление» не нужен — он дублировал бы ту же мысль.
           Курс выбирается детерминированно: конкретный курс по смыслу вектора
           → курс по вектору → любой незавершённый по вектору. */
        const weak = V.weak;
        const gapText = V.weakGap > 0
            ? "отставание от среднего " + Math.round(V.weakGap) + " XP"
            : "все векторы равны — начинаем с первого";
        const weakPick = matchCourse(
            weak === "inner_state" ? ["c_meditation"] : [],
            [weak],
            weak === "mind" ? "english|мнемо|памят|эрудит|логик|наук|чтени|скорочт" :
            weak === "inner_state" ? "медитац|стресс|дыхан" :
            weak === "body" ? "сила|тело|сон" :
            weak === "career" ? "время|переговор|деньг|бизнес|финанс" :
            "общени|переговор|речь|эмоц"
        );
        const weakBlock = buildCourseBlock(weakPick, {
            dur: (sleepLow || bpHigh) ? 15 : sleepSoft ? 20 : 25,
            tag: "ГЛАВНАЯ ЗАДАЧА ДНЯ",
            prep: '',
            why: "слабый вектор — " + V.weakRu + " (" + Math.round(pillarXpSafe(weak)) + " XP, " + gapText + ")"
        });
        // Слабый вектор — тело: отдельной тренировки ниже не будет (это был бы дубль),
        // поэтому главным блоком ставим не «модуль курса», а конкретное движение;
        // курс по телу остаётся запасным вариантом на следующий день.
        let mainBlock = weakBlock;
        if (weak === "body") {
            const mv = buildBodyBlock(A, { sleepLow, sleepSoft, bpHigh, sport: A.interests.sport, weakIsBody: true });
            if (mv) {
                mv.why = "слабый вектор — " + V.weakRu + " (" + Math.round(pillarXpSafe(weak)) + " XP, " + gapText + ")";
                mv.icon = "🎯";
                mainBlock = mv;
            }
        }
        // главный блок сам по себе восстановительный — значит отдых уже учтён
        const mainCoversRecovery = !!(mainBlock && sleepLow && weak === "body");

        /* ---------- 4. ВОССТАНОВЛЕНИЕ (мало сна / плохое самочувствие) ---------- */
        if ((sleepLow || bodyLow) && !mainCoversRecovery) {
            const at = showTime(placeAfter(cursor, nm, nm), hr);
            const sameDay = A.sleep.last && A.sleep.last.ago === 0;
            pushBlock(blocks, {
                time: at,
                min: placeAfter(cursor, nm, nm),
                duration: 20,
                kind: "body",
                icon: "🛌",
                title: "Восстановление: 20 минут, без экрана",
                detail: "Вместо тренировки — 20 минут лежать с закрытыми глазами или спокойно походить на воздухе. "
                    + (sameDay
                        ? "Ночью " + r1(A.sleep.last.hours) + " ч — днём 15 минут отдыха дают больше, чем ещё один кофе."
                        : "Вчера " + r1(A.sleep.last.hours) + " ч сна — сегодня 15–20 минут дневного отдыха вернут больше, чем ещё один кофе.")
                    + " Интенсивную тренировку переносим на завтра.",
                why: (sleepLow ? "сон " + r1(A.sleep.last.hours) + " ч (меньше " + SLEEP_BAD + " ч)" : "низкий индекс организма"),
                goal: "20 минут покоя отмечены",
                action: null,
                xp: 0
            });
            factor.recovery = true;
            cursor += 20;
            why.sleep = true;
        }

        /* ---------- 6. СТАВИМ ГЛАВНЫЙ БЛОК В ПЛАН ---------- */
        if (mainBlock) {
            const at = placeAfter(cursor, nm, nm);
            mainBlock.min = at;
            mainBlock.time = showTime(at, hr);
            mainBlock.icon = mainBlock.icon || "🎯";
            blocks.push(mainBlock);
            cursor = at + mainBlock.duration + 5;
            why.weak = true;
            factor.weak = true;
        }

        /* ---------- 7. ТЕЛО ---------- */
        const sport = A.interests.sport;
        const bodyBlock = buildBodyBlock(A, {
            sleepLow, sleepSoft, bpHigh, sport,
            bodyHint: A.work.sit ? "размяться после сидения" : "",
            weakIsBody: weak === "body"
        });
        // Если тело уже получило главный блок дня, отдельную тренировку не дублируем —
        // иначе в плане стоят два силовых блока вместо одного.
        const bodyAlreadyMain = !!(mainBlock && weak === "body");
        if (bodyBlock && !bodyAlreadyMain) {
            const slot = bodyBlock.slot;
            const at = placeAfter(cursor, slot, nm);
            bodyBlock.min = at;
            bodyBlock.time = showTime(at, hr);
            blocks.push(bodyBlock);
            cursor = Math.max(cursor, at + bodyBlock.duration + 5);
            if (A.work.sit) why.work = true;
            if (sport) why.interests = true;
        } else if (bodyBlock && weakBlock && weak === "body") {
            // блок тела «поглощён» главной задачей — интерес к спорту всё равно учтён в ней
            if (sport) why.interests = true;
        }

        /* ---------- 8. РАЗМИНКА (сидячая работа) ---------- */
        if (A.work.sit) {
            const at = placeAfter(cursor, 14 * 60, nm);
            blocks.push({
                time: showTime(at, hr), min: at, duration: 5, kind: "body", icon: "🧍",
                title: "Разминка после обеда: 5 минут",
                detail: "Встаньте: 10 наклонов головы, 10 вращений плечами, 15 приседаний у стола, 30 секунд «кошки-коровы». "
                    + "Работа «" + A.work.work + "» — сидячая, это плата по счёту тела за день у экрана.",
                why: "работа: «" + A.work.work + "» определена как сидячая",
                goal: "5 минут разминки",
                xp: 5,
                action: null
            });
            factor.work = true;
            cursor = Math.max(cursor, at + 5);
            why.work = true;
        } else if (!A.work.has) {
            // нет данных о работе — берём разминку только если тело реально проседает
            if (!sport && (V.weak === "body" || A.records.count === 0)) {
                const at = placeAfter(cursor, 14 * 60, nm);
                blocks.push({
                    time: showTime(at, hr), min: at, duration: 5, kind: "body", icon: "🧍",
                    title: "Разминка: 5 минут",
                    detail: "10 вращений плечами, 15 приседаний, 30 секунд планки. Короткая, без пота — просто разбудить мышцы.",
                    why: "работа не указана, тело — в отстающих или без рекордов",
                    goal: "5 минут разминки",
                    xp: 5,
                    action: null
                });
                cursor = Math.max(cursor, at + 5);
            }
        }

        /* ---------- 9. НАСТРОЕНИЕ (падение или низкий день — мягко) ---------- */
        if (A.mood.has && (A.mood.falling || A.mood.lowToday)) {
            const at = placeAfter(cursor, hr >= MOOD_EVENING_FROM ? nm : 18 * 60, nm);
            const soft = A.mood.lowToday;
            blocks.push({
                time: showTime(at, hr), min: at, duration: 10, kind: "inner_state", icon: "🌿",
                title: soft ? "Тихий блок: 10 минут для психики" : "Блок психики: отметьте, что изменилось",
                detail: "5 минут: 4-4-4-4 — вдох 4 с, пауза 4 с, выдох 4 с, пауза 4 с. Затем 5 минут записи "
                    + "(что изменилось, что помогло). "
                    + (soft ? "Настроение " + A.mood.last + "/10 — план намеренно лёгкий. Это не диагноз, это повод дать себе сойти с высокой передачи."
                            : "Настроение падало: " + A.mood.last3.map(x => x.v).join(" → ") + "/10."),
                why: soft ? "сегодня настроение " + A.mood.last + "/10" : "настроение падает: " + A.mood.last3.map(x => x.v).join(" → "),
                goal: "запись в дневнике",
                xp: 10,
                action: soft ? null : "switchView('diary')",
                actionLabel: soft ? "" : "ДНЕВНИК"
            });
            factor.mood = true;
            cursor = Math.max(cursor, at + 10);
            why.mood = true;
        } else if (A.mood.has && A.mood.count < 3) {
            // настроение есть, но его мало — просим отметить (это данные для завтра)
        }

        /* ---------- 10. ПРОСРОЧЕННЫЕ ЦЕЛИ ---------- */
        if (A.goals.overdue.length) {
            const g = A.goals.overdue[0];
            const at = placeAfter(cursor, hr >= 11 ? nm : 11 * 60, nm);
            blocks.push({
                time: showTime(at, hr), min: at, duration: 15, kind: "career", icon: "📋",
                title: "Разобрать одну просроченную цель",
                detail: "Цель «" + g.title + "» (срок " + frDate(g.due) + ") просрочена. 15 минут: либо новый срок и первый шаг, либо закрыть и убрать. "
                    + "Просрочено " + A.goals.overdue.length + " " + plural(A.goals.overdue.length, "цель", "цели", "целей") + " — на сегодня одна.",
                why: "просроченная цель: «" + g.title + "» (срок " + frDate(g.due) + ")",
                goal: "цель обновлена или закрыта",
                xp: 0,
                action: "switchView('goals')",
                actionLabel: "К ЦЕЛЯМ",
                excerpt: g.title
            });
            factor.goals = true;
            cursor = Math.max(cursor, at + 15);
            why.goals = true;
        } else if (A.goals.has && A.goals.closest && A.goals.closest.horizon !== "day") {
            const g = A.goals.closest;
            const at = placeAfter(cursor, hr >= 11 ? nm : 11 * 60, nm);
            blocks.push({
                time: showTime(at, hr), min: at, duration: 10, kind: "career", icon: "📋",
                title: "Шаг к ближайшей цели",
                detail: "Цель «" + g.title + "», срок " + frDate(g.due) + ". 10 минут: сформулируйте один конкретный шаг и сделайте его сегодня.",
                why: "ближайшая цель по сроку: «" + g.title + "» (" + frDate(g.due) + ")",
                goal: "шаг по цели сделан",
                xp: 0,
                action: "switchView('goals')",
                actionLabel: "К ЦЕЛЯМ",
                excerpt: g.title
            });
            factor.goals = true;
            cursor = Math.max(cursor, at + 10);
            why.goals = true;
        } else if (!A.goals.has) {
            const at = placeAfter(cursor, 20 * 60, nm);
            blocks.push({
                time: showTime(at, hr), min: at, duration: 5, kind: "career", icon: "📋",
                title: "Поставить одну цель на завтра",
                detail: "Одна конкретная цель с датой — «что случится к пятнице». Начните с маленькой: её видно как прогресс уже через день.",
                why: "целей нет — нечего связывать план с горизонтом",
                goal: "цель добавлена",
                xp: 0,
                action: "switchView('goals')",
                actionLabel: "СОЗДАТЬ ЦЕЛЬ"
            });
            cursor = Math.max(cursor, at + 5);
        }

        /* ---------- 11. ПРИВЫЧКИ: не пропусти два дня подряд ---------- */
        if (A.habits.broken.length) {
            const w = A.habits.worst;
            const at = placeAfter(cursor, hr >= HOUR_LATE - 2 ? nm : HOUR_LATE * 60, nm);
            const streakNote = w.brokenStreak
                ? "Превышение уже два дня подряд (" + (w.prev || 0) + " и " + (w.y || 0) + " " + (w.unit || "раз") + ")."
                : "Вчера " + (w.y || 0) + " " + (w.unit || "раз") + " при лимите " + w.limit + ".";
            blocks.push({
                time: showTime(at, hr), min: at, duration: 5, kind: "inner_state", icon: "🛡",
                title: "Привычка «" + w.name + "»: не пропустить два дня подряд",
                detail: streakNote + " Держим планку: вечером по системе «не сегодня». Отметьте, что происходит в момент, когда хочется, — так виден настоящий триггер.",
                why: "привычка «" + w.name + "»: " + (w.y || 0) + " " + (w.unit || "раз") + " вчера при лимите " + w.limit,
                goal: "день без превышения лимита",
                xp: 0,
                action: "switchView('habits')",
                actionLabel: "К ПРИВЫЧКАМ",
                excerpt: w.name
            });
            factor.habits = true;
            cursor = Math.max(cursor, at + 5);
            why.habits = true;
        } else if (A.habits.has && !A.habits.loggedToday) {
            const at = placeAfter(cursor, 21 * 60, nm);
            blocks.push({
                time: showTime(at, hr), min: at, duration: 2, kind: "inner_state", icon: "🛡",
                title: "Отметить привычки за сегодня",
                detail: "Один тап — отметить день. Без записи не видно серии, а серия — самый честный вклад в результат.",
                why: "привычки есть, но за сегодня ещё не отмечены",
                goal: "день отмечен",
                xp: 0,
                action: "switchView('habits')",
                actionLabel: "К ПРИВЫЧКАМ"
            });
            cursor = Math.max(cursor, at + 2);
        }

        /* ---------- 12. ГЛАВНЫЙ ВЕКТОР (закрепляем сильное) ---------- */
        const strongPick = matchCourse([], [V.strong], null);
        if (!V.allZero && strongPick && strongPick.id !== (weakPick && weakPick.id) && !factorsFull(factor) && V.strong !== weak) {
            const cb = buildCourseBlock(strongPick, {
                dur: (sleepLow || bpHigh) ? 10 : 15,
                tag: "ЗАКРЕПЛЕНИЕ",
                prep: "",
                why: "сильный вектор — " + V.strongRu + " (" + Math.round(V.strongXp) + " XP): сравняться по числу дней важнее, чем начать заново"
            });
            if (cb && A.courses.length) {
                const at = placeAfter(cursor, 12 * 60, nm);
                cb.min = at; cb.time = showTime(at, hr); cb.icon = "⚡";
                blocks.push(cb);
                cursor = Math.max(cursor, at + cb.duration + 5);
            }
        }

        /* ---------- 13. СОЦИУМ (если он и есть слабый вектор) ---------- */
        if (weak === "connections") {
            const at = placeAfter(cursor, 19 * 60, nm);
            blocks.push({
                time: showTime(at, hr), min: at, duration: 15, kind: "connections", icon: "💬",
                title: "15 минут: одно живое сообщение",
                detail: "Не «напиши другу», а конкретно: ответьте на сообщение, которое висит третий день, или договоритесь о звонке на выходные. Одно сообщение с вопросом — и разговор оживает.",
                why: "слабый вектор — " + V.weakRu + " (" + Math.round(pillarXpSafe(weak)) + " XP)",
                goal: "сообщение отправлено",
                xp: 10,
                action: "switchView('arena')",
                actionLabel: "К АРЕНЕ"
            });
            cursor = Math.max(cursor, at + 15);
            why.weak = true;
        }

        /* ---------- 14. ЗАДАНИЯ ДНЯ ---------- */
        const q = A.quests;
        if (q.list.length && q.done < q.total) {
            const left = q.list.filter(x => list(st().quests.done).indexOf(String(obj(x).id)) === -1 && today() === (st().quests && st().quests.date));
            const names = left.length ? left.map(x => String(obj(x).text || "")).filter(Boolean) : q.list.map(x => String(obj(x).text || "")).filter(Boolean);
            const at = placeAfter(cursor, 21 * 60 + 30, nm);
            if (at < HOUR_REGIMEN * 60) {
                blocks.push({
                    time: showTime(at, hr), min: at, duration: 10, kind: "quest", icon: "✅",
                    title: "Закрыть задания дня (" + q.done + "/" + q.total + ")",
                    detail: (names.length ? names.slice(0, 3).map((t, i) => (i + 1) + ") " + t).join(" · ") : "Выполните оставшиеся задания дня.")
                        + ". Все задания дня дают +1 к серии — сейчас серия " + (num(st().streak, 0) || 0) + " " + plural(num(st().streak, 0) || 0, "день", "дня", "дней") + ".",
                    why: "задания дня выполнены только на " + q.done + " из " + q.total,
                    goal: "задания отмечены",
                    xp: 0,
                    action: "switchView('coach')",
                    actionLabel: "ЗАДАНИЯ"
                });
                cursor = Math.max(cursor, at + 10);
            }
        }

        /* ---------- 15. РЕЖИМ СНА (вечером) ---------- */
        const bedTime = sleepBedTarget(A);
        if (hr >= 18) {
            const at = Math.max(cursor, bedTime);
            blocks.push({
                time: showTime(at, hr), min: at, duration: 15, kind: "body", icon: "🌙",
                title: "Отбой в " + hhmm(bedTime) + ": 15 минут на переход",
                detail: "Экран — в сторону за 30 минут до " + hhmm(bedTime) + ". Затем 4-7-8: вдох 4 с, пауза 7 с, выдох 8 с — 4 цикла, лёжа в постели. "
                    + (sleepLow ? "Сейчас это главный резерв: недосып бьёт по концентрации и самообладанию сильнее любой мотивации." 
                                : sleepIrregular ? "Цель недели — ровное время засыпания: ±" + Math.round(A.sleep.stats.spread) + " мин сейчас — это много." 
                                : "Ровный отбой — то, что потом окупается утренним планом."),
                why: sleepLow ? "сон " + r1(A.sleep.last.hours) + " ч — ночь важнее дел" :
                       sleepIrregular ? "разброс отхода ко сну ±" + Math.round(A.sleep.stats.spread) + " мин" :
                       "вечер: подготовка следующего дня",
                goal: "свет выключен в " + hhmm(bedTime),
                xp: 0,
                action: "switchView('health')",
                actionLabel: "СОН",
                isBedtime: true
            });
            cursor = Math.max(cursor, at + 15);
        } else if (!A.sleep.has) {
            const at = placeAfter(cursor, 20 * 60, nm);
            blocks.push({
                time: showTime(at, hr), min: at, duration: 2, kind: "body", icon: "🌙",
                title: "Записать ночь",
                detail: "Время отбоя и подъёма — 2 минуты. Пока сон не записан, коуч не может отличить «нет сил от недосыпа» от «нет сил вообще», и план получается одинаковым каждый день.",
                why: "данных о сне нет",
                goal: "ночь записана в разделе «Здоровье»",
                xp: 0,
                action: "switchView('health')",
                actionLabel: "ЗАПИСАТЬ СОН"
            });
            cursor = Math.max(cursor, at + 2);
        }

        /* ---------- 14. УПУЩЕННОЕ: раннее утро прошло ---------- */
        blocks.sort((a, b) => a.min - b.min);
        markPassed(blocks, nm);
        blocks.forEach((b, i) => {
            const next = blocks[i + 1];
            b.next = next ? next.time : "";
        });

        /* ---------- 17. ФОКУС, ПРОГНОЗ, ОКНО, ПРАВИЛА ---------- */
        const focusWhy = focusReason(A, { weakPick, sleepLow, bpHigh });
        const win = A.quests.total > A.quests.done ? A.quests.total - A.quests.done : 0;
        const xpNow = blocks.filter(b => !b.passed && !b.missed).reduce((a, b) => a + (b.xp || 0), 0);
        const xpAll = blocks.reduce((a, b) => a + (b.xp || 0), 0);
        const passed = blocks.filter(b => b.passed).length;

        why.focus = focusWhy;
        why.rules = ruleTrace(A, { sleepLow, bpHigh, sleepIrregular, sleepHigh, bodyLow });

        return {
            date: today(),
            generatedAt: hhmm(nm),
            greeting: greeting(A, nm, hr),
            focusOfDay: {
                pillar: weak,
                ru: V.weakRu,
                why: focusWhy,
                xp: Math.round(pillarXpSafe(weak)),
                gap: Math.round(V.weakGap)
            },
            blocks,
            warnings,
            window: blocks.length ? { from: blocks[0].time, to: blocks[blocks.length - 1].time } : { from: "—", to: "—" },
            win: win ? ("закроете задания дня — серия станет " + ((num(st().streak, 0) || 0) + 1) + " " + plural((num(st().streak, 0) || 0) + 1, "день", "дня", "дней") + " подряд")
                     : (A.sleep.has ? "удержите время отбоя — это лучший вклад в завтрашний день" : "запишете сон и настроение — завтра план станет точнее"),
            tomorrow: tomorrowPreview(A, { sleepLow, weakPick }),
            forecast: { xpNow, xpAll, passed, count: blocks.length },
            facts: buildFacts(A),
            missing: buildMissing(A),
            rules: why.rules,
            explain: why,
            factors: factor
        };
    }

    function factorsFull(f) {
        return !!(f.weak && f.work && f.mood && f.goals && f.habits);
    }

    function focusReason(A, ctx) {
        const V = A.vec;
        if (V.allZero) {
            return "Все векторы пока на нуле — начинаем с «" + V.weakRu + "» по порядку. "
                + "Как только появятся XP, фокус переедет на самый отстающий вектор.";
        }
        let s = "Слабейший вектор — " + V.weakRu + ": " + Math.round(pillarXpSafe(V.weak)) + " XP при среднем " + Math.round(V.avg) + " XP. "
            + (V.weakGap > 0 ? "Отставание " + Math.round(V.weakGap) + " XP. " : "");
        s += "Главный блок дня — по нему.";
        if (ctx.sleepLow) s += " Из-за короткого сна основной блок сокращён и поставлен в спокойное окно.";
        if (ctx.bpHigh) s += " Повышено давление — нагрузка ограничена.";
        return s;
    }

    function greeting(A, nm, hr) {
        const name = (typeof st().username === "string" && st().username.trim()) ? st().username.trim() : "";
        const hello = hr < 5 ? "Доброй ночи" : hr < 12 ? "Доброе утро" : hr < 18 ? "Добрый день" : "Добрый вечер";
        const pre = hello + (name ? ", " + name : "") + ".";
        if (hr < 5 || hr >= 23) return pre + " Время позднее: план ниже — на то, что осталось, а отбой важнее любой галочки.";
        const parts = [];
        if (A.sleep.has) parts.push("сон " + r1(A.sleep.last.hours) + " ч");
        if (A.bp.has) parts.push("давление " + A.bp.last.sys + "/" + A.bp.last.dia);
        if (A.mood.has) parts.push("настроение " + A.mood.last + "/10");
        if (!parts.length) {
            return pre + " Данных пока нет, поэтому план собран из общих принципов. Заполните сон, давление и настроение — и он станет персональным.";
        }
        return pre + " По вашим данным: " + parts.join(", ") + "." + (parts.length < 3 ? " Остальное пока не заполнено — план учитывает то, что есть." : "");
    }

    function sleepBedTarget(A) {
        if (!A.sleep.has) return 23 * 60;
        const w = String(A.sleep.last.wake || "");
        const m = /^(\d{1,2}):(\d{2})$/.exec(w);
        let target = 23 * 60;
        if (m) target = (parseInt(m[1], 10) * 60 + parseInt(m[2], 10)) - 8 * 60;
        const avg = A.sleep.avgRecent;
        if (A.sleep.low && avg != null) target = Math.min(target, 22 * 60 + 30);
        if (target < 20 * 60) target += 24 * 60;
        if (target > 25 * 60) target = 23 * 60;
        if (target >= 24 * 60) target = 23 * 60;   // показываем вечером, а не ночью следующего дня
        return Math.round(target / 5) * 5;
    }

    /* Время блока: пропущенное утро превращается в «сделайте сейчас». */
    function showTime(min, hr) {
        if (min < 60 && hr * 60 < min) return "сейчас";
        return hhmm(min);
    }

    /* Утренние блоки, время которых уже прошло, помечаем «упущено». */
    function markPassed(blocks, nm) {
        blocks.forEach(b => {
            b.passed = false;
            b.missed = false;
            b.now = false;
            b.timeLabel = b.time;
            if (b.min >= nm) return;
            // «делайте сейчас» — если опоздание меньше 45 минут, иначе просто «упущено»
            b.passed = true;
            if (nm - b.min <= 45) {
                b.now = !b.isBedtime;
                if (b.now) b.timeLabel = "сейчас";
            }
        });
    }

    /* ---------------- КОНСТРУКТОРЫ КОНКРЕТНЫХ БЛОКОВ ---------------- */

    function buildCourseBlock(pick, opts) {
        if (!pick) return null;
        const cid = safeCourseId(pick.id);
        if (!cid) return null;                   // небезопасный id не попадает в onclick
        const dur = clamp(opts.dur || 20, 5, 60);
        const mods = pick.isDayPlan ? ("день " + pick.moduleNo + " из " + pick.totalModules) : ("модуль " + pick.moduleNo + " из " + pick.totalModules);
        const nextTitle = pick.nextTitle ? " «" + pick.nextTitle + "»" : "";
        let detail;
        if (pick.isDayPlan) {
            const vocab = (function () {
                const c = coursesList().find(x => obj(x).id === pick.id);
                const dayRow = c && list(c.days).find(d => num(obj(d).day) === pick.moduleNo);
                const v = dayRow ? list(obj(dayRow).vocab) : [];
                const words = v.map(p => String(obj(p)[0] || "")).filter(Boolean);
                if (!words.length) return "";
                return " Выпишите слова: " + words.join(", ") + " — и вслух повторите каждое 3 раза.";
            })();
            detail = dur + " минут: " + mods + " курса «" + pick.title + "»" + nextTitle
                + ". Прочитайте урок, проговорите вслух и отметьте день." + vocab;
        } else {
            detail = dur + " минут: " + mods + " курса «" + pick.title + "»" + nextTitle + ", прочитайте раздел, закройте и объясните своими словами вслух — 2 минуты. Затем ответьте на вопросы теста по этому модулю.";
            if (opts.prep) detail += " " + opts.prep;
        }
        return {
            kind: pick.pillar,
            icon: "📚",
            title: (opts.tag ? opts.tag + ": " : "") + "модуль " + pick.moduleNo + " «" + pick.title + "»",
            detail,
            why: opts.why || "незавершённый курс по нужному вектору",
            goal: "модуль " + pick.moduleNo + " засчитан",
            duration: dur,
            xp: Math.round(dur * XP_PER_MIN),
            action: "openCourse('" + cid + "')",
            actionLabel: "ОТКРЫТЬ КУРС",
            courseId: pick.id,
            excerpt: pick.title
        };
    }

    function buildBodyBlock(A, o) {
        let title, detail, why, goal, dur, xp;
        const spec = [
            A.records.count ? "Ваши рекорды: " + A.records.count + " из " + A.records.total + "." : "",
            o.sport ? "Интерес «СПОРТ» — тело ваш явный приоритет." : "",
            o.bodyHint ? "После сидения особенно важны лёгкие нагрузки." : ""
        ].filter(Boolean).join(" ");

        if (o.sleepLow) {
            if (o.weakIsBody) {
                // Короткий сон + слабое тело: не ставим рядом «отдых» и «ходьбу» —
                // это две версии одного и того же. Один спокойный блок на воздухе.
                title = "ГЛАВНАЯ ЗАДАЧА ДНЯ: восстановление 25 минут на воздухе";
                detail = "Спокойная ходьба 20 минут в комфортном темпе, затем 5 минут лечь и выдохнуть. "
                    + "Никаких ускорений и силовых: после " + r1(A.sleep.last.hours) + " ч сна тело набирает "
                    + "силу через восстановление, а не через перегрузку. " + (spec || "");
                why = "ночь " + r1(A.sleep.last.hours) + " ч — тело восстанавливаем, а не нагружаем";
                goal = "25 минут восстановления";
                dur = 25; xp = 12;
            } else {
                title = "Лёгкое движение: 20 минут на воздухе";
                detail = "Спокойная ходьба 20 минут в комфортном темпе. Никаких ускорений и силовых — после короткого сна это не восстановит, а добьёт. " + (spec || "");
                why = "ночь " + r1(A.sleep.last.hours) + " ч — нагрузка снижена";
                goal = "20 минут ходьбы";
                dur = 20; xp = 10;
            }
        } else if (o.bpHigh) {
            title = "Спокойная ходьба 20 минут, без рывков";
            detail = "Ровный темп, ровное дыхание, без бега и подъёмов по лестнице. " + (spec || "") + " Нагрузку будем наращивать, когда давление вернётся к вашему комфортному.";
            why = "давление " + A.bp.last.sys + "/" + A.bp.last.dia + " — только низкая нагрузка";
            goal = "20 минут ходьбы";
            dur = 20; xp = 10;
        } else if (o.sport) {
            const d = o.sleepSoft ? 12 : 18;
            title = "Тренировка: " + d + " минут по вашему профилю";
            detail = "Разминка 3 мин → 3 подхода отжиманий (или от опоры) / 3 подхода приседаний / планка 3×30 с с отдыхом 45 с. "
                + "Затем запишите лучший результат в рекорды — сегодня есть шанс обновить. " + (spec || "");
            why = "интерес «СПОРТ»" + (o.sleepSoft ? "; сон коротковат — объём урезан" : "");
            goal = "записать хотя бы один рекорд";
            dur = d; xp = 15;
        } else if (o.sleepSoft) {
            title = "Лёгкая тренировка: 15 минут";
            detail = "3 подхода по 10 отжиманий от опоры, 15 приседаний, планка 3×20 с. Умеренно — чтобы потом не пришлось списывать день. " + (spec || "");
            why = "сон " + r1(A.sleep.last.hours) + " ч — объём урезан";
            goal = "15 минут тренировки";
            dur = 15; xp = 12;
        } else {
            title = "Тренировка: 20 минут, 3 подхода";
            detail = "Отжимания 3×10, приседания 3×15, планка 3×30 с, отдых между подходами 60 с. Начинайте с того, что получается чисто, и фиксируйте лучший подход. " + (spec || "");
            why = "тело — основа всего остального; рекордов пока мало";
            goal = "20 минут тренировки";
            dur = 20; xp = 15;
        }
        return {
            kind: "body", icon: "💪", title, detail, why, goal,
            duration: dur, xp,
            // днём — если ещё есть время; иначе блок встанет сразу после основных дел
            slot: o.sleepLow || o.bpHigh ? 10 * 60 + 30 : 15 * 60,
            action: "switchView('records')",
            actionLabel: "РЕКОРДЫ"
        };
    }

    /* ---------------- ЧТО УЧТЕНО / ЧЕГО НЕ ХВАТАЕТ ---------------- */

    function buildFacts(A) {
        const f = [];
        if (A.sleep.has) {
            const l = A.sleep.last;
            f.push({
                label: "СОН", value: r1(l.hours) + " ч" + (l.quality != null ? " · качество " + l.quality + "/5" : ""),
                note: (A.sleep.coversYesterday ? "прошлая ночь" : "последняя запись " + frDate(l.date)) + (A.sleep.stats ? " · индекс " + A.sleep.stats.index : "")
            });
        }
        if (A.bp.has) {
            const b = A.bp.last;
            f.push({
                label: "ДАВЛЕНИЕ", value: b.sys + "/" + b.dia + (b.pulse != null ? " · " + b.pulse : ""),
                note: (b.ago === 0 ? "сегодня" : b.ago === 1 ? "вчера" : b.ago != null ? b.ago + " дн. назад" : "последний замер")
                    + (A.bp.catLabel ? " · " + A.bp.catLabel : "") + (A.bp.count > 1 ? " · замеров " + A.bp.count : "")
            });
        }
        if (A.health.lung != null) f.push({ label: "ЖЁЛ", value: r1(A.health.lung) + " л", note: "замер из раздела «Здоровье»" });
        if (A.health.bmi != null) f.push({ label: "ИМТ", value: A.health.bmi.toFixed(1), note: A.health.bmiLabel || "расчёт по росту и весу" });
        if (A.mood.has) {
            f.push({
                label: "НАСТРОЕНИЕ", value: A.mood.last3.map(x => x.v).join(" → ") + " /10",
                note: A.mood.falling ? "падает" : A.mood.streakFall ? "снижается второй момент" : A.mood.last3.length < 3 ? "записей " + A.mood.count + ", нужно 3 для тренда" : "стабильно"
            });
        }
        if (A.goals.has) {
            f.push({
                label: "ЦЕЛИ", value: A.goals.open.length + " открыто",
                note: (A.goals.overdue.length ? "просрочено " + A.goals.overdue.length : "просроченных нет") + " · выполнено " + A.goals.doneCount
            });
        }
        if (A.habits.has) {
            f.push({
                label: "ПРИВЫЧКИ", value: A.habits.totalHabits + " " + plural(A.habits.totalHabits, "привычка", "привычки", "привычек"),
                note: A.habits.broken.length
                    ? "вчера превышение: " + A.habits.broken.map(x => x.name).slice(0, 2).join(", ")
                    : (A.habits.loggedToday ? "сегодня отмечено" : "за сегодня не отмечено")
            });
        } else if (A.habits.defsMissing) {
            f.push({ label: "ПРИВЫЧКИ", value: "журнал без названий", note: "есть записи лога, но нет самих привычек — лимиты неизвестны" });
        }
        if (A.interests.has) f.push({ label: "ИНТЕРЕСЫ", value: A.interests.labels.slice(0, 5).join(" · "), note: A.interests.sport ? "спорт учтён в блоке тела" : "влияют на выбор курса" });
        if (A.work.has) f.push({ label: "РАБОТА", value: A.work.work, note: A.work.sit ? "сидячая → добавлена разминка" : A.work.active ? "активная — разминка не нужна" : "тип не определён однозначно" });
        if (A.vec.total > 0) {
            f.push({ label: "ВЕКТОРЫ", value: "слабый — " + A.vec.weakRu, note: Math.round(pillarXpSafe(A.vec.weak)) + " XP · отставание от среднего " + Math.round(A.vec.weakGap) });
        }
        if (A.courses.length) {
            const top = A.courses.filter(c => c.pillar === A.vec.weak)[0] || A.courses[0];
            f.push({ label: "КУРСЫ", value: top.title, note: (top.isDayPlan ? "день " + top.moduleNo : "модуль " + top.moduleNo) + " из " + top.totalModules + " · не завершён" });
        }
        if (A.records.has) f.push({ label: "РЕКОРДЫ", value: A.records.count + " из " + A.records.total, note: "влияют на конкретику блока тела" });
        f.push({ label: "СЕРИЯ", value: (num(st().streak, 0) || 0) + " " + plural(num(st().streak, 0) || 0, "день", "дня", "дней"), note: "задания дня: " + A.quests.done + " из " + A.quests.total });
        if (A.nowMin >= 0) f.push({ label: "ВРЕМЯ", value: hhmm(A.nowMin), note: "блоки стоят только на будущее время" });
        return f;
    }

    function buildMissing(A) {
        const miss = [];
        const push = (key, text) => miss.push({ key, text });
        if (!A.sleep.has) push("sleep", "Сон: ночей не записано — план не может оценить восстановление. Запись ночи занимает 2 минуты в разделе «Здоровье».");
        if (!A.bp.has) push("bp", "Давление: журнал пуст — нет предупреждений о нагрузке. Внесите замер в «Здоровье».");
        if (!A.mood.has) push("mood", "Настроение: ни одной записи — не видно, как меняется состояние. Отметьте шкалой 1–10.");
        if (!A.goals.has) push("goals", "Цели: не задано ни одной — план работает без горизонта. Добавьте одну цель на неделю.");
        if (!A.habits.has && !A.habits.defsMissing) push("habits", "Привычки: нет данных — блоки про срывы не строятся.");
        if (!A.interests.has) push("interests", "Интересы: не выбраны — тело и курсы подбираются по общим правилам. Выберите 2–3 ниже.");
        if (!A.work.has) push("work", "Работа: не указана — разминка не добавлена. Впишите сферу, чтобы план учитывал сидячий режим.");
        if (!A.health.filled.w && !A.health.filled.ht) push("health", "Профиль здоровья: нет роста и веса — не считается ИМТ в прогрессе тела.");
        if (!A.records.has) push("records", "Рекорды силы: не записано ни одного — блок тела будет общим.");
        if (!A.courses.length) push("courses", "Курсы: все завершены или данных нет — вместо модуля поставили шаг по вектору.");
        return miss;
    }

    /* ---------------- ОБЪЯСНЕНИЕ ПРАВИЛ ---------------- */

    function ruleTrace(A, c) {
        const r = [];
        const V = A.vec;
        r.push({
            on: true,
            rule: "Слабый вектор получает главный блок",
            detail: V.allZero
                ? "Все векторы на нуле — берём первый по порядку (" + V.weakRu + ")."
                : "Меньше всего XP у «" + V.weakRu + "»: " + Math.round(pillarXpSafe(V.weak)) + " против среднего " + Math.round(V.avg) + ". Основной блок оставлен за ним, у него же стоит основная задача дня."
        });
        r.push({
            on: !!A.sleep.has,
            rule: "Сон < " + SLEEP_BAD + " ч → восстановление и снижение нагрузки",
            detail: !A.sleep.has ? "Пропускается: данных о сне нет." : c.sleepLow
                ? "Включено: последняя ночь " + r1(A.sleep.last.hours) + " ч. Добавлен блок восстановления, тренировка переведена в лёгкую ходьбу."
                : "Проверено: последняя ночь " + r1(A.sleep.last.hours) + " ч — ограничение не понадобилось."
        });
        r.push({
            on: !!A.bp.has,
            rule: "Давление ≥ " + BP_SYS_HIGH + "/" + BP_DIA_HIGH + " → повторный замер и низкая нагрузка",
            detail: !A.bp.has ? "Пропускается: нет замеров давления."
                : c.bpHigh ? "Включено: последний замер " + A.bp.last.sys + "/" + A.bp.last.dia + ". Первым блоком — повторный замер, нагрузка переведена в безопасную зону."
                : "Проверено: последний замер " + A.bp.last.sys + "/" + A.bp.last.dia + " — ниже порога."
        });
        r.push({
            on: !!A.mood.has,
            rule: "Настроение падает (последние 3 записи) → мягкий блок психики",
            detail: !A.mood.has ? "Пропускается: нет записей настроения."
                : (A.mood.falling || A.mood.lowToday) ? "Включено: " + A.mood.last3.map(x => x.v).join(" → ") + " из 10. Блок поставлен в тихое окно и сформулирован без давления."
                : "Проверено: " + A.mood.last3.map(x => x.v).join(" → ") + " — выраженного падения нет."
        });
        r.push({
            on: !!A.goals.has,
            rule: "Просроченные цели → разобрать одну",
            detail: !A.goals.has ? "Пропускается: целей нет — вместо этого шаг «поставить одну цель»."
                : A.goals.overdue.length ? "Включено: просрочено " + A.goals.overdue.length + ", первая — «" + A.goals.overdue[0].title + "» (срок " + frDate(A.goals.overdue[0].due) + ")."
                : "Проверено: просроченных целей нет."
        });
        r.push({
            on: !!A.habits.has,
            rule: "Привычка превысила лимит → «не пропустить два дня подряд»",
            detail: !A.habits.has ? "Пропускается: нет данных по привычкам."
                : A.habits.broken.length ? "Включено: «" + A.habits.worst.name + "» вчера " + (A.habits.worst.y || 0) + " при лимите " + A.habits.worst.limit + "."
                : "Проверено: превышений вчера нет."
        });
        r.push({
            on: A.work.sit,
            rule: "Сидячая работа → разминка в плане",
            detail: !A.work.has ? "Пропускается: работа не указана (впишите её в «ЧТО ВАЖНО ДЛЯ ВАС»)."
                : A.work.sit ? "Включено: «" + A.work.work + "» — сидячая. Разминка в 14:00 и лёгкое движение в блоке тела."
                : A.work.active ? "Пропускается: «" + A.work.work + "» — активная работа, отдельная разминка не нужна."
                : "Пропускается: тип работы по «" + A.work.work + "» не определён однозначно — не навязываем."
        });
        r.push({
            on: A.interests.has,
            rule: "Интересы влияют на конкретику блоков",
            detail: !A.interests.has ? "Пропускается: интересы не выбраны."
                : A.interests.sport ? "Включено: «" + A.interests.labels.join(" · ") + "» — блок тела получил отдельную программу."
                : "Учтено: «" + A.interests.labels.join(" · ") + "» — подбор курсов идёт с приоритетом к ним."
        });
        r.push({
            on: true,
            rule: "Время: только будущие блоки, прошедшие — «упущено»",
            detail: "План строится от текущего времени " + hhmm(A.nowMin) + ". Блоки раньше этого времени помечаются как «упущено», а те, что пропущены меньше чем на 45 минут, — «сделайте сейчас»."
        });
        return r;
    }

    function tomorrowPreview(A, c) {
        if (A.sleep.has && A.sleep.low) return "Если сегодня ляжете вовремя: завтра сон 7+ ч и полный блок тела без урезаний.";
        if (A.goals.overdue.length > 1) return "Завтра — следующая просроченная цель из " + A.goals.overdue.length + ".";
        if (A.habits.broken.length) return "Завтра проверим, удержалась ли серия по «" + A.habits.broken[0].name + "».";
        if (A.vec.weak) return "Завтра основной блок сохранится за «" + A.vec.weakRu + "», пока отставание не закроется.";
        return "Заполните сон и настроение — завтрашний план станет точнее.";
    }

    /* ---------------- КЭШ ПЛАНА (весь день стабилен) ---------------- */

    function planCache() {
        const s = st();
        const c = obj(s.coachPlanCache);
        if (c.date !== today() || !c.plan || typeof c.plan !== "object") return null;
        return c;
    }

    function ensurePlan(force) {
        const s = st();
        const cached = planCache();
        if (!force && cached) return cached.plan;
        const plan = buildDayPlan();
        try {
            s.coachPlanCache = { date: today(), plan };
            const sv = gv("saveState", null);
            if (force && typeof sv === "function") sv();
        } catch (e) { /* кэш не критичен */ }
        return plan;
    }

    /* ---------------- РЕНДЕР ---------------- */

    const KIND_COLOR = {
        body: "#8fd6b4", mind: "#7fb6e2", inner_state: "#8fd6b4",
        career: "#e2be7d", connections: "#b39ddb", quest: "#e8c66a"
    };

    function kindLabel(k) {
        return { body: "ТЕЛО", mind: "РАЗУМ", inner_state: "ПСИХИКА", career: "КАПИТАЛ", connections: "СОЦИУМ", quest: "ЗАДАНИЯ", system: "СИСТЕМА" }[k] || "ПЛАН";
    }

    /* ---------------- СОСТОЯНИЕ «СДЕЛАНО» (только этот день) -------- */

    function dayKey() {
        try {
            const d = new Date();
            return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
        } catch (e) { return "today"; }
    }

    function loadDone() {
        try {
            const raw = gv("localStorage", null);
            const s = raw && typeof raw.getItem === "function" ? raw.getItem(DONE_STORE) : null;
            if (!s) return;
            const o = JSON.parse(s);
            if (!o || o.day !== dayKey() || !o.map) return;
            Object.keys(o.map).forEach(k => { if (o.map[k] === true) UI.done[k] = true; });
        } catch (e) { /* хранилище недоступно — просто нет отметок */ }
    }

    function saveDone() {
        try {
            const raw = gv("localStorage", null);
            if (!raw || typeof raw.setItem !== "function") return;
            raw.setItem(DONE_STORE, JSON.stringify({ day: dayKey(), map: UI.done }));
        } catch (e) { /* приватный режим — не страшно */ }
    }

    function blockKey(b, i) {
        return i + "|" + String(b.time || "") + "|" + String(b.title || "").slice(0, 40);
    }

    function isDone(b, k) { return UI.done[k] === true; }

    /* Время суток — главная группировка: утро / день / вечер. Ночной отбой
       уходит в «вечер», чтобы список не разрастался лишней группой. */
    function dayPart(b) {
        const m = Number(b.min);
        if (b.isBedtime) return { id: "evening", ru: "ВЕЧЕР", mark: "\u25D1" };
        if (isFinite(m) && m < 12 * 60) return { id: "morning", ru: "УТРО", mark: "\u25D0" };
        if (isFinite(m) && m < 18 * 60) return { id: "day", ru: "ДЕНЬ", mark: "\u25D1" };
        return { id: "evening", ru: "ВЕЧЕР", mark: "\u25D2" };
    }

    /* Моноширинные символы вместо эмодзи-картинок: так экран читается как
       пульт, а не как лента соцсети. */
    const PART_ICON = {
        morning: "\u25D0", day: "\u25D1", evening: "\u25D2",
        mind: "\u25B2", body: "\u25A0", inner_state: "\u25C6",
        career: "\u25A3", connections: "\u25CF"
    };

    function blockIcon(b) {
        const k = String(b.kind || "");
        if (b.isBedtime || /bed|sleep/i.test(k)) return "\u263E";
        if (/mind|study|learn|course/i.test(k)) return "\u25B2";
        if (/body|move|sport|walk/i.test(k)) return "\u25A0";
        if (/inner/i.test(k)) return "\u25C6";
        if (/career|work|quest/i.test(k)) return "\u25A3";
        if (/connection|social/i.test(k)) return "\u25CF";
        return "\u25AA";
    }

    /* Длинный текст — не в лоб, а в две строки с кнопкой «развернуть». */
    function clippedText(text, cls, open, key, limit) {
        const s = String(text == null ? "" : text);
        const max = limit || 120;
        if (s.length <= max) return `<div class="${cls}">${esc(s)}</div>`;
        const shown = open ? s : s.slice(0, max - 1).replace(/\s+\S*$/, "") + "…";
        return `<div class="${cls}">${esc(shown)}</div>` +
            `<button class="t-btn c2-mini" onclick="__coach2_more('${attrJs(key)}')">${open ? "СВЕРНУТЬ" : "РАЗВЕРНУТЬ"}</button>`;
    }

    /* Один пункт плана. Ответов на вопросы — три: что сделать (крупно),
       когда (слева) и отметка «сделано» (чекбокс справа). «Почему так» —
       одна кнопка, раскрывает 1–2 строки объяснения. */
    function blockHtml(b, i) {
        const color = KIND_COLOR[b.kind] || "var(--amber)";
        const key = blockKey(b, i);
        const done = isDone(b, key);
        const missed = !!b.missed;
        const isNow = !!b.now;
        const status = done
            ? `<span class="c2-st done">СДЕЛАНО</span>`
            : (isNow ? `<span class="c2-st now">СДЕЛАЙ СЕЙЧАС</span>`
                : (missed ? `<span class="c2-st missed">УПУЩЕНО</span>`
                    : `<span class="c2-st dur">${b.duration ? b.duration + " МИН" : ""}</span>`));
        const xp = b.xp ? `<span class="c2-xp">+${b.xp} XP</span>` : "";
        const whyOpen = !!UI.whys[key];
        const moreOpen = !!UI.more[key];
        const act = b.action
            ? `<button class="t-btn c2-act" onclick="${attrJs(b.action)}">${esc(b.actionLabel || "ОТКРЫТЬ")}</button>`
            : "";
        let out = `<div class="c2-block${done ? " done" : ""}${missed ? " missed" : ""}" style="--c2c:${color}; animation-delay:${(i * 60)}ms;">`;
        out += `<button class="c2-check${done ? " on" : ""}" onclick="__coach2_done('${attrJs(key)}')" aria-label="Отметить">${done ? "\u2713" : ""}</button>`;
        out += `<div class="c2-main">`;
        out += `<div class="c2-row1"><span class="c2-time">${esc(b.timeLabel || b.time)}</span>` +
            `<span class="c2-icon">${esc(blockIcon(b))}</span>` +
            `<span class="c2-title">${esc(b.title)}</span></div>`;
        out += `<div class="c2-meta">${status}${xp}<span class="c2-kind" style="color:${color};">${esc(kindLabel(b.kind))}</span></div>`;
        if (b.detail) out += clippedText(b.detail, "c2-detail", moreOpen, key, 110);
        const whyBtn = b.why
            ? `<button class="t-btn c2-mini" onclick="__coach2_whyone('${attrJs(key)}')">${whyOpen ? "СВЕРНУТЬ" : "ПОЧЕМУ ТАК"}</button>`
            : "";
        if (whyBtn || act) out += `<div class="c2-acts">${whyBtn}${act}</div>`;
        if (whyOpen && b.why) out += `<div class="c2-why"><span class="c2-why-k">ПОЧЕМУ:</span> ${esc(b.why)}</div>`;
        out += `</div></div>`;
        return out;
    }

    /* План дня: полоса прогресса, серия, задачи по времени суток.
       На экране — не больше пяти пунктов, остальные за кнопкой. */
    function planHtml(plan) {
        const blocks = Array.isArray(plan.blocks) ? plan.blocks : [];
        const total = blocks.length;
        const doneN = blocks.filter((b, i) => isDone(b, blockKey(b, i))).length;
        const pct = total ? Math.round(doneN / total * 100) : 0;
        const streakRaw = st();
        const streakN = num(streakRaw && streakRaw.streak, 0, null);
        const streak = streakN == null ? 0 : Math.floor(streakN);

        let out = `<div class="c2-card c2-progress-card">`;
        out += `<div class="c2-k">ПРОГРЕСС · СЕРИЯ</div>`;
        out += `<div class="c2-big">${doneN} / ${total}</div>`;
        out += `<div class="c2-sub">${total ? "пунктов отмечено" : "на сегодня пунктов нет"} · серия <b>${streak}</b> ${plural(streak, "день", "дня", "дней")} подряд</div>`;
        out += `<div class="c2-progress"><i style="width:${pct}%"></i></div>`;
        out += `</div>`;

        if (!total) {
            return out + `<div class="c2-empty">На сегодня блоков нет — отличный день, чтобы отметить прогресс и закрыть задания.</div>`;
        }

        const shown = UI.showAll ? blocks.slice() : blocks.slice(0, 5);
        let lastPart = "";
        for (let i = 0; i < blocks.length; i++) {
            const b = blocks[i];
            if (shown.indexOf(b) < 0) continue;
            const part = dayPart(b);
            if (part.id !== lastPart) {
                lastPart = part.id;
                out += `<div class="c2-sec-h">${part.mark} ${part.ru}</div>`;
            }
            out += blockHtml(b, i);
        }
        if (total > 5) {
            out += `<button class="t-btn c2-wide" onclick="__coach2_all()">${UI.showAll ? "СВЕРНУТЬ" : "ВСЕ ПУНКТЫ · " + total}</button>`;
        }
        return out;
    }

    function factsHtml(plan) {
        const rows = plan.facts.map(f => `
            <div class="c2-fact">
                <span class="c2-fact-k">${esc(f.label)}</span>
                <span class="c2-fact-v">${esc(f.value)}</span>
                <span class="c2-fact-n">${esc(f.note)}</span>
            </div>`).join("");
        const miss = plan.missing.map(m => `
            <div class="c2-miss" data-miss="${esc(m.key)}">
                <span class="c2-miss-ic">○</span><span>${esc(m.text)}</span>
            </div>`).join("");
        return `
            <div class="c2-sec-h">ЧТО УЧТЕНО <span class="c2-note">${plan.facts.length} ${plural(plan.facts.length, "факт", "факта", "фактов")}</span></div>
            <div class="c2-facts">${rows}</div>
            ${plan.missing.length ? `
                <div class="c2-sec-h c2-sec-h2">ЧЕГО НЕ ХВАТАЕТ <span class="c2-note">${plan.missing.length} ${plural(plan.missing.length, "пункт", "пункта", "пунктов")}</span></div>
                <div class="c2-miss-list">${miss}</div>` : ""}`;
    }

    function rulesHtml(plan) {
        const rows = plan.rules.map(r => `
            <div class="c2-rule${r.on ? " on" : ""}">
                <span class="c2-rule-mark">${r.on ? "✓" : "—"}</span>
                <div>
                    <div class="c2-rule-t">${esc(r.rule)}</div>
                    <div class="c2-rule-d">${esc(r.detail)}</div>
                </div>
            </div>`).join("");
        return `<div class="c2-sec-h">КАК ПРИНЯТО РЕШЕНИЕ <span class="c2-note">все правила детерминированы</span></div><div class="c2-rules">${rows}</div>`;
    }

    function feedHtml() {
        if (!UI.feedback) return "";
        const f = UI.feedback;
        const ui = [
            { id: "too_much", label: "СЛИШКОМ МНОГО" },
            { id: "too_little", label: "СЛИШКОМ МАЛО" },
            { id: "off", label: "ПРОШЛО МИМО" }
        ];
        return `<div class="c2-feed">
            <div class="c2-feed-q">БЫЛО ПОЛЕЗНО?</div>
            <div class="c2-feed-row">${ui.map(u => `<button class="t-btn c2-fb${f.picked === u.id ? " on" : ""}" onclick="__coach2_feedback('${u.id}')">${u.label}</button>`).join("")}</div>
            <div class="c2-feed-a">${esc(f.answer)}</div>
        </div>`;
    }

    function warnIcon(kind) {
        const k = String(kind || "");
        if (k === "sleep") return "\u263E";
        if (k === "mood") return "\u25C6";
        if (k === "bp-help") return "\u2139";
        if (k.indexOf("bp") === 0) return "\u2665";
        return "\u25B2";
    }

    /* =================================================================
       СОВЕТЫ: TEXTS + A/B-ЭКСПЕРИМЕНТ
       ================================================================= */

    /* Справочник типов совета. У каждого типа ровно два варианта (A и B):
       вариант A — «цифра и причина», вариант B — «жёсткое одно действие».
       Вариант выбирается по хэшу не нужно — см. advArm(). */
    var ADVICE_BOOK = {
        sleep_low: {
            ru: "мало сна",
            a: {
                by: "A",
                title: "Сон короче 6,5 ч — нагрузка вниз",
                why: "Память закрепляется во сне: после короткой ночи новые уроки усваиваются хуже, а мотивация падает. Поэтому сегодня главное — не ещё одно усилие, а нормальный сон.",
                act: "Перенеси последний блок на 20 минут раньше и выключи экран за час до сна."
            },
            b: {
                by: "B",
                title: "Один шаг вместо плана",
                why: "Когда не выспался, длинный список только давит. Один маленький шаг сохраняет серию и возвращает контроль.",
                act: "Выбери самый короткий блок плана (5–10 минут) и сделай только его."
            }
        },
        sleep_irregular: {
            ru: "сбитый режим",
            a: {
                by: "A",
                title: "Время отхода гуляет — стабилизируй",
                why: "Мозгу важна разница «каждую ночь +- час», она заметнее на самочувствие, чем общая длительность.",
                act: "Поставь будильник на «начать собираться спать» и сдвинь его на 15 минут раньше."
            },
            b: {
                by: "B",
                title: "Один общий узел",
                why: "Сложно ложиться раньше, если нет опоры. Одна постоянная отметка в дне заменяет силу воли.",
                act: "Выбери одно время и запиши его в календарь подсказкой на неделю."
            }
        },
        mood_low: {
            ru: "настроение ниже обычного",
            a: {
                by: "A",
                title: "Настроение падает два дня — начни с тела",
                why: "Резкий спад настроения часто вторичен: плохой сон, мало движения, голод или давление. Сначала проверь тело, потом требуй от головы.",
                act: "Сделай 10 минут ходьбы на улице или у окна и запиши настроение ещё раз вечером."
            },
            b: {
                by: "B",
                title: "Отмена проверки",
                why: "Настроение колеблется — это норма. Один день не приговор; вывод делают по трём-четырём дням, а не по одному.",
                act: "Сегодня ничего не меняй в плане, просто продолжи записи в дневнике."
            }
        },
        bp_high: {
            ru: "давление выше нормы",
            a: {
                by: "A",
                title: "Давление повышено — нагрузку снижаем",
                why: "Высокие цифры — не повод тренироваться «до упаду»: силовая и очень интенсивная нагрузка его ещё поднимут.",
                act: "Замени силовые на спокойную ходьбу и перемерь давление через 2 часа."
            },
            b: {
                by: "B",
                title: "Сначала покой, потом план",
                why: "Замер — это снимок в моменте. Важнее серия: высокие цифры повторяются или это разовая история после стресса?",
                act: "Сядь, дыши ровно 5 минут, перемерь и запиши разницу между замерами."
            }
        },
        habits_over: {
            ru: "лимит привычки превышен",
            a: {
                by: "A",
                title: "Лимит превышен — меняем место, а не силу воли",
                why: "Срывы почти всегда привязаны к месту и ритуалу (кухня, перерыв, бессонница). Убрать триггер проще, чем бороться с желанием.",
                act: "Убери предмет привычки из видного места на один день и отметь результат."
            },
            b: {
                by: "B",
                title: "Правило «плюс один день»",
                why: "Цель — не «никогда», а «на день дольше предыдущего». Короткая цель ощущается выполнимой.",
                act: "Сегодня держись до конца дня и завтра утром запиши честный счёт."
            }
        },
        goal_overdue: {
            ru: "просроченная цель",
            a: {
                by: "A",
                title: "Цель висит дольше срока",
                why: "Просроченная цель незаметно тратит внимание: каждый раз, видя её, ты испытываешь вину, но не движешься. Либо срок новый, либо цель вниз.",
                act: "Открой цель и перенеси срок на конкретную дату — или разбей на шаг на 15 минут."
            },
            b: {
                by: "B",
                title: "Один шаг на 15 минут",
                why: "Пока шаг не назван числом и временем, цель остаётся намерением.",
                act: "Назови ближайший шаг, требующий 15 минут, и сразу впиши в план на сегодня."
            }
        },
        vector_weak: {
            ru: "просевший вектор",
            a: {
                by: "A",
                title: "Все силы уходят в одну сферу",
                why: "Один вектор растёт за счёт остальных и тянет общий баланс вниз.",
                act: "Выбери один блок в самом слабом векторе и поставь его первым в дне."
            },
            b: {
                by: "B",
                title: "Пять минут на слабое звено",
                why: "Минимальный шаг легче включается в день, чем полноценный — и через неделю их набирается достаточно.",
                act: "Сделай 5 минут по слабому вектору прямо сейчас, пока помнишь."
            }
        },
        course_next: {
            ru: "следующий модуль курса",
            a: {
                by: "A",
                title: "Курс стоит — верни ритм",
                why: "Пройденные модули забываются: повторение через день дешевле, чем учить заново.",
                act: "Открой следующий модуль курса и пройди первый экран (2–3 минуты)."
            },
            b: {
                by: "B",
                title: "Модуль — в расписание",
                why: "Дело не в желании, а в месте в дне: если времени у модуля нет, его не будет и в жизни.",
                act: "Поставь блок курса на то же время, что и вчерашний, и отметь его галочкой."
            }
        }
    };

    var ADVICE_TYPES = ["sleep_low", "sleep_irregular", "mood_low", "bp_high", "habits_over", "goal_overdue", "vector_weak", "course_next"];

    /* FNV-1a на 32 бита: одинаковый вход всегда даёт одинаковый хэш —
       значит, один и тот же человек стабильно видит свой вариант. */
    function hash32(s) {
        var h = 0x811c9dc5;
        var str = String(s == null ? "" : s);
        for (var i = 0; i < str.length; i++) {
            h ^= str.charCodeAt(i);
            h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
        }
        return h >>> 0;
    }

    /* Пользовательский «соль»: username + столпы + число блоков. Без Math.random. */
    function abUserSalt() {
        var s = st();
        var bits = [];
        try {
            if (typeof s.username === "string") bits.push(s.username.slice(0, 40));
            var pl = obj(s.pillarXp);
            Object.keys(pl).sort().forEach(function (k) { bits.push(k + ":" + String(num(pl[k], 0) || 0)); });
            if (s.stats && typeof s.stats === "object") bits.push("streak:" + String(num(s.stats.streak, 0) || 0));
        } catch (e) { /* пустой state — соль по умолчанию */ }
        if (!bits.length) bits.push("default-user");
        return bits.join("|");
    }

    /* Контейнер модуля в state — всегда объект, мусор игнорируем. */
    function abBox() {
        var s = st();
        try {
            if (!s.modules || typeof s.modules !== "object") s.modules = {};
            var m = s.modules;
            if (!m.coach2 || typeof m.coach2 !== "object" || Array.isArray(m.coach2)) m.coach2 = {};
            var box = m.coach2;
            if (!box.abArm || typeof box.abArm !== "object" || Array.isArray(box.abArm)) box.abArm = {};
            if (!box.abStats || typeof box.abStats !== "object" || Array.isArray(box.abStats)) box.abStats = {};
            return box;
        } catch (e) { return null; }
    }

    /* Арм закрепляется в state при первом показе: если пользователь однажды
       увидел вариант B, он остаётся с ним до конца эксперимента. */
    function advArm(type) {
        var t = String(type || "");
        if (ADVICE_TYPES.indexOf(t) === -1) return "a";
        var box = abBox();
        if (!box) return (hash32(abUserSalt() + "|" + t) % 2 === 0) ? "a" : "b";
        var cur = box.abArm[t];
        if (cur === "a" || cur === "b") return cur;
        var arm = (hash32(abUserSalt() + "|" + t + "|1") % 2 === 0) ? "a" : "b";
        box.abArm[t] = arm;
        return arm;
    }

    function advText(type, arm) {
        var t = ADVICE_BOOK[type];
        if (!t) return null;
        return t[arm === "b" ? "b" : "a"] || t.a;
    }

    /* Статистика: show — сколько раз совет показан, done — сколько раз
       после показа человек отметил его сделанным. Ключи строго
       ^[a-z][a-z0-9_]*$, чтобы их можно было хранить и проверять автоматом. */
    function abStat(type, field) {
        var t = String(type || "");
        if (!/^[a-z][a-z0-9_]*$/.test(t)) return null;
        if (!/^[a-z][a-z0-9_]*$/.test(String(field || ""))) return null;
        var box = abBox();
        if (!box) return null;
        var row = box.abStats[t];
        if (!row || typeof row !== "object" || Array.isArray(row)) row = box.abStats[t] = {};
        return row;
    }

    function abInc(type, arm, kind) {
        var row = abStat(type, "x");
        if (!row) return false;
        var a = arm === "b" ? "b" : "a";
        var key = a + "_" + (kind === "done" ? "done" : "show");
        var v = num(row[key], 0, 1e6) || 0;
        row[key] = v + 1;
        try { var f = gv("saveState", null); if (typeof f === "function") f(); } catch (e) { /* без сохранения не критично */ }
        return true;
    }

    function abShow(type, arm) { return abInc(type, arm, "show"); }
    function abDone(type, arm) { return abInc(type, arm, "done"); }

    /* Честная сводка: считаем только типы, где набралось достаточно показов. */
    function abSummary() {
        var box = abBox();
        var out = { rows: [], total: 0, fresh: true, verdict: "" };
        if (!box) return out;
        ADVICE_TYPES.forEach(function (t) {
            var row = box.abStats[t] || {};
            var aS = num(row.a_show, 0, 1e9) || 0, aD = num(row.a_done, 0, 1e9) || 0;
            var bS = num(row.b_show, 0, 1e9) || 0, bD = num(row.b_done, 0, 1e9) || 0;
            if (!aS && !bS) return;
            out.total += aS + bS;
            out.rows.push({
                type: t, ru: (ADVICE_BOOK[t] && ADVICE_BOOK[t].ru) || t,
                a: { show: aS, done: aD }, b: { show: bS, done: bD }
            });
        });
        var ready = out.rows.filter(function (r) { return r.a.show >= 10 && r.b.show >= 10; });
        if (!ready.length) {
            out.fresh = true;
            out.verdict = "пока мало данных: нужно по 10 показов на вариант";
            return out;
        }
        out.fresh = false;
        var aS = 0, aD = 0, bS = 0, bD = 0;
        ready.forEach(function (r) { aS += r.a.show; aD += r.a.done; bS += r.b.show; bD += r.b.done; });
        var ra = aS ? aD / aS : 0, rb = bS ? bD / bS : 0;
        if (Math.abs(ra - rb) < 0.05) out.verdict = "разницы почти нет (" + Math.round(ra * 100) + "% и " + Math.round(rb * 100) + "%)";
        else if (ra > rb) out.verdict = "вариант A чаще приводит к действию (" + Math.round(ra * 100) + "% против " + Math.round(rb * 100) + "%)";
        else out.verdict = "вариант B чаще приводит к действию (" + Math.round(rb * 100) + "% против " + Math.round(ra * 100) + "%)";
        return out;
    }

    /* Какой совет уместен прямо сейчас. Возвращает до трёх — больше
       человек всё равно не выполнит за день, а экран превращается в список. */
    function pickAdvices(plan) {
        var A = null;
        try { A = (plan && plan.analysis) ? plan.analysis : analyze(nowMin()); } catch (e) { A = null; }
        var types = [];
        if (A) {
            if (A.sleep && A.sleep.has && A.sleep.low) types.push("sleep_low");
            else if (A.sleep && A.sleep.has && (A.sleep.irregular || A.sleep.soft)) types.push("sleep_irregular");
            if (A.bp && A.bp.has && (A.bp.sysHigh || A.bp.crisis)) types.splice(0, 0, "bp_high");
            if (A.mood && A.mood.has && (A.mood.low || A.mood.falling)) types.push("mood_low");
            if (A.habits && A.habits.has && A.habits.broken.length) types.push("habits_over");
            if (A.goals && A.goals.has && A.goals.overdue.length) types.push("goal_overdue");
            if (A.vec && A.vec.weak && A.vec.allZero !== true && A.vec.allEven !== true && (num(A.vec.weakGap, 0) || 0) >= 1) types.push("vector_weak");
            if (A.courses && A.courses.length) types.push("course_next");
        }
        var seen = {};
        var out = [];
        for (var i = 0; i < types.length && out.length < 3; i++) {
            var t = types[i];
            if (seen[t]) continue;
            seen[t] = true;
            var arm = advArm(t);
            var txt = advText(t, arm);
            if (!txt) continue;
            abShow(t, arm);
            out.push({ type: t, arm: arm, ru: ADVICE_BOOK[t].ru, title: txt.title, why: txt.why, act: txt.act });
        }
        return out;
    }

    function adviceBlockHtml(plan) {
        var list = pickAdvices(plan);
        if (!list.length) {
            return `<div class="c2-card c2-adv">
                <div class="c2-k">СОВЕТ</div>
                <div class="c2-sub">Пока не за что зацепиться: заполняй сон, давление и привычки — и здесь появятся советы по твоим данным.</div>
            </div>`;
        }
        var rows = list.map(function (it) {
            return `<div class="c2-adv-item">
                <div class="c2-adv-t">${esc(it.title)}<span class="c2-adv-a">${it.arm === "b" ? "B" : "A"}</span></div>
                <div class="c2-adv-w"><b>почему</b> ${esc(it.why)}</div>
                <div class="c2-adv-act"><b>одно действие</b> ${esc(it.act)}</div>
                <button class="t-btn c2-adv-done" onclick="__coach2_adv_done('${esc(attrJs(it.type))}')">СДЕЛАЛ</button>
            </div>`;
        }).join("");
        return `<div class="c2-card c2-adv">
            <div class="c2-k">СОВЕТ · ${list.length} ИЗ 3</div>
            ${rows}
        </div>`;
    }

    function abBlockHtml() {
        var s = abSummary();
        if (!s.rows.length) return "";
        var rows = s.rows.map(function (r) {
            var pa = r.a.show ? Math.round(r.a.done / r.a.show * 100) : 0;
            var pb = r.b.show ? Math.round(r.b.done / r.b.show * 100) : 0;
            return `<div class="c2-ab-row"><span class="c2-ab-n">${esc(r.ru)}</span>` +
                `<span class="c2-ab-v">A ${r.a.done}/${r.a.show} (${pa}%)</span>` +
                `<span class="c2-ab-v">B ${r.b.done}/${r.b.show} (${pb}%)</span></div>`;
        }).join("");
        return `<div class="c2-card c2-ab">
            <div class="c2-k">ЭКСПЕРИМЕНТ</div>
            <div class="c2-sub">Советы бывают двух формулировок — A и B. Вариант закреплён за тобой и не меняется, чтобы сравнение было честным.</div>
            ${rows}
            <div class="c2-ab-v" style="margin-top:6px;">${esc(s.verdict)}</div>
        </div>`;
    }

    window.__coach2_adv_done = function (type) {
        click(520);
        var t = String(type || "");
        if (ADVICE_TYPES.indexOf(t) === -1) return;
        var arm = advArm(t);
        abDone(t, arm);
        toast("УЧТЕНО: СОВЕТ ОТМЕЧЕН В ЭКСПЕРИМЕНТЕ");
        renderPanel(false);
    };

    function renderPanel(forceRebuild) {
        const host = document.getElementById("coach2-panel");
        if (!host) return;
        let plan;
        try {
            plan = ensurePlan(forceRebuild);
        } catch (e) {
            host.innerHTML = `<div class="c2-err">Не удалось собрать план: ${esc(String(e && e.message || e))}</div>`;
            return;
        }
        if (!plan) return;
        if (!UI.doneLoaded) { UI.doneLoaded = true; loadDone(); }

        const f = plan.focusOfDay;
        const fcolor = KIND_COLOR[f.pillar] || "var(--amber)";

        const warnHtml = plan.warnings.length ? `
            <div class="c2-warns">
                ${plan.warnings.map(w => `<div class="c2-warn${w.kind.indexOf("bp") === 0 ? " danger" : ""}">
                    <span class="c2-warn-ic">${warnIcon(w.kind)}</span>
                    <span>${esc(w.text)}</span>
                </div>`).join("")}
            </div>` : "";

        host.innerHTML = `
            <div class="c2-panel">
                <div class="c2-head">
                    <div class="c2-head-l">
                        <span class="c2-tag">КОУЧ // ПЛАН НА СЕГОДНЯ</span>
                        <span class="c2-date">${esc(plan.date)} · ${esc(plan.generatedAt)}</span>
                    </div>
                    <div class="c2-head-r">
                        <span class="c2-forecast">+${plan.forecast.xpNow} XP</span>
                    </div>
                </div>

                ${warnHtml}

                ${adviceBlockHtml(plan)}

                ${planHtml(plan)}

                <div class="c2-focus" style="--c2c:${fcolor};">
                    <div class="c2-focus-k">ФОКУС ДНЯ</div>
                    <div class="c2-focus-v">${esc(f.ru)}</div>
                    ${clippedText(f.why, "c2-focus-w", !!UI.more.focus, "focus", 130)}
                    <div class="c2-focus-m">${f.xp} XP · ${f.gap > 0 ? "отставание от среднего " + Math.round(f.gap) + " XP" : "все векторы равны — любой старт сдвинет баланс"}</div>
                </div>

                <div class="c2-actions">
                    <button class="t-btn t-btn-amber c2-btn" onclick="__coach2_rebuild()">ПЕРЕСТРОИТЬ</button>
                    <button class="t-btn c2-btn" onclick="__coach2_why()">${UI.explain ? "СВЕРНУТЬ" : "ПОЧЕМУ ТАК"}</button>
                </div>

                ${UI.explain ? `<div class="c2-explain">${rulesHtml(plan)}</div>` : ""}

                <button class="t-btn c2-wide" onclick="__coach2_brief()">${UI.briefOpen ? "СВЕРНУТЬ ДЕТАЛИ" : "ДЕТАЛИ ПЛАНА"}</button>
                ${UI.briefOpen ? `
                    <div class="c2-brief">
                        <div class="c2-greet">${esc(plan.greeting)}</div>
                        <div class="c2-win">
                            <span class="c2-win-k">ОКНО ДНЯ</span>
                            <span class="c2-win-v">${esc(plan.window.from)} → ${esc(plan.window.to)}</span>
                            <span class="c2-win-k">СЕГОДНЯШНЯЯ ПОБЕДА</span>
                            <span class="c2-win-v">${esc(plan.win)}</span>
                        </div>
                        ${factsHtml(plan)}
                        <div class="c2-tomorrow"><span class="c2-win-k">ЗАВТРА</span> ${esc(plan.tomorrow)}</div>
                    </div>` : ""}

                <div class="c2-done-toggle">
                    <button class="t-btn c2-wide" onclick="__coach2_donelog()">${UI.doneOpen ? "СКРЫТЬ" : "КАК ДЕЛА"}</button>
                    ${UI.doneOpen ? `
                        <div class="c2-brief">
                            <div class="c2-tomorrow"><span class="c2-win-k">ПРОГНОЗ</span> +${plan.forecast.xpNow} XP из +${plan.forecast.xpAll} XP за день</div>
                            ${feedHtml()}
                        </div>` : ""}
                </div>

                ${abBlockHtml()}

                <div class="c2-prediction">Расчёт по вашим данным, без сети: одинаковые данные — одинаковый план.</div>
            </div>`;

        if (typeof window.__coach2_startAnim === "function") {
            try { window.__coach2_startAnim(host); } catch (e) { /* анимация не критична */ }
        }
    }

    /* ---------------- СТИЛИ ---------------- */

    function injectCss() {
        if (!document.head || document.getElementById("coach2-css")) return;
        const css = `
        #coach2-panel { margin-bottom: 12px; max-width: 100%; overflow-x: hidden; }
        #coach2-panel, #coach2-panel * { box-sizing: border-box; }
        .c2-panel {
            max-width: 100%; overflow-wrap: anywhere;
            border: 1px solid var(--line-bright);
            background: linear-gradient(180deg, rgba(226,190,125,0.045), rgba(11,11,13,0.2));
            padding: 12px 11px 14px;
            position: relative;
            overflow: hidden;
        }
        .c2-panel::before {
            content: ""; position: absolute; left: 0; top: 0; width: 2px; height: 100%;
            background: linear-gradient(180deg, var(--amber-bright), transparent 70%);
            opacity: 0.7;
        }
        .c2-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
        .c2-head-l { display: flex; flex-direction: column; gap: 3px; }
        .c2-tag { font-size: 10px; font-weight: 700; letter-spacing: 0.1em; color: var(--amber-bright); }
        .c2-date { font-size: 9px; color: var(--ash); letter-spacing: 0.05em; }
        .c2-forecast { font-size: 9px; color: var(--ash); border: 1px solid var(--line); padding: 3px 6px; white-space: nowrap; }
        .c2-forecast b { color: var(--amber-bright); font-size: 11px; }
        .c2-greet { font-size: 10px; color: var(--text); line-height: 1.55; margin: 9px 0 10px; }
        .c2-focus {
            border: 1px solid var(--line); border-left: 2px solid var(--c2c, var(--amber));
            background: var(--bg-panel-2); padding: 8px 10px; margin-bottom: 10px;
            animation: c2In 0.4s ease backwards;
        }
        .c2-focus-k { font-size: 8px; letter-spacing: 0.14em; color: var(--ash); }
        .c2-focus-v { font-size: 15px; font-weight: 700; color: var(--amber-bright); letter-spacing: 0.04em; margin: 2px 0 4px; }
        .c2-focus-w { font-size: 10px; color: var(--text); line-height: 1.5; }
        .c2-focus-m { font-size: 9px; color: var(--ash); margin-top: 4px; letter-spacing: 0.04em; }
        .c2-warns { display: flex; flex-direction: column; gap: 5px; margin-bottom: 10px; }
        .c2-warn {
            display: flex; gap: 7px; align-items: flex-start;
            border: 1px solid var(--line); border-left: 2px solid var(--amber);
            background: rgba(226,190,125,0.05); padding: 7px 9px;
            font-size: 10px; color: var(--text); line-height: 1.5;
            animation: c2In 0.35s ease backwards;
        }
        .c2-warn.danger { border-left-color: var(--danger); background: rgba(217,107,67,0.07); }
        .c2-warn-ic { flex: none; opacity: 0.9; }
        .c2-win {
            display: grid; grid-template-columns: auto 1fr; gap: 2px 8px;
            border: 1px dashed var(--line-bright); padding: 7px 9px; margin-bottom: 10px;
            font-size: 9px;
        }
        .c2-win-k { color: var(--ash); letter-spacing: 0.08em; }
        .c2-win-v { color: var(--amber-bright); text-align: right; }
        .c2-win2 { grid-template-columns: auto 1fr; margin-top: 10px; margin-bottom: 6px; }
        .c2-win2 .c2-win-v { text-align: left; font-size: 10px; color: var(--text); }
        .c2-tomorrow { font-size: 9px; color: var(--ash); line-height: 1.5; }
        .c2-tomorrow .c2-win-k { color: var(--amber); margin-right: 5px; }
        .c2-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 12px; }
        .c2-btn { font-size: 9px !important; padding: 9px 4px !important; letter-spacing: 0.05em; }
        .c2-sec-h {
            font-size: 9px; letter-spacing: 0.12em; color: var(--amber);
            border-bottom: 1px solid var(--line); padding-bottom: 4px; margin: 12px 0 8px;
            display: flex; justify-content: space-between; align-items: baseline; gap: 8px;
        }
        .c2-sec-h2 { margin-top: 14px; color: var(--ash); }
        .c2-note { font-size: 8px; color: var(--ash); letter-spacing: 0.03em; text-align: right; }
        .c2-blocks { display: flex; flex-direction: column; gap: 7px; }
        .c2-block {
            display: grid; grid-template-columns: 22px 1fr; gap: 9px; align-items: start;
            border: 1px solid var(--line); background: var(--bg-panel-2);
            border-left: 2px solid var(--c2c, var(--amber));
            padding: 9px 10px;
            animation: c2BlockIn 0.42s cubic-bezier(0.22, 1, 0.36, 1) backwards;
        }
        .c2-block.passed, .c2-block.done { opacity: 0.6; }
        .c2-block.done .c2-title { text-decoration: line-through; text-decoration-color: var(--line-bright); }
        .c2-block.passed .c2-detail { text-decoration: none; }
        /* чекбокс: единственное действие на строке, крупная зона нажатия */
        .c2-check {
            width: 20px; height: 20px; padding: 0; margin: 0;
            display: flex; align-items: center; justify-content: center;
            font-family: inherit; font-size: 12px; line-height: 1;
            color: #0b0b0d; background: transparent;
            border: 1px solid var(--line-bright); border-radius: 2px;
            cursor: pointer; -webkit-tap-highlight-color: transparent;
            touch-action: manipulation;
        }
        .c2-check.on { background: #5ed685; border-color: #5ed685; color: #0b0b0d; font-weight: 700; }
        .c2-time {
            font-size: 11px; font-weight: 700; color: var(--amber-bright);
            font-variant-numeric: tabular-nums; letter-spacing: -0.02em;
            flex: none;
        }
        .c2-main { min-width: 0; }
        .c2-row1 { display: flex; gap: 6px; align-items: baseline; flex-wrap: wrap; min-width: 0; }
        .c2-icon { font-size: 11px; line-height: 1.2; flex: none; color: var(--ash); }
        .c2-title { font-size: 12.5px; font-weight: 700; color: var(--amber-bright); line-height: 1.35; word-break: break-word; min-width: 0; }
        .c2-meta { display: flex; flex-wrap: wrap; gap: 7px; align-items: center; margin: 4px 0 4px; font-size: 8px; letter-spacing: 0.06em; }
        .c2-st { color: var(--ash); }
        .c2-st.dur { color: var(--amber); }
        .c2-st.now { color: #e8c66a; font-weight: 700; }
        .c2-st.missed { color: var(--danger); }
        .c2-st.done { color: #5ed685; font-weight: 700; }
        .c2-xp { color: #8fd6b4; font-weight: 700; }
        .c2-kind { font-weight: 700; letter-spacing: 0.1em; }
        .c2-next { color: var(--ash); }
        .c2-detail { font-size: 10px; color: var(--text); line-height: 1.55; }
        .c2-mini {
            font-size: 8px !important; padding: 5px 8px !important; margin-top: 5px;
            letter-spacing: 0.08em !important; color: var(--ash) !important;
            min-height: 24px;
        }
        .c2-mini:hover { color: var(--amber) !important; }
        .c2-wide {
            width: 100% !important; margin-top: 8px;
            font-size: 9px !important; padding: 10px 8px !important;
            letter-spacing: 0.1em !important; min-height: 36px;
            border-style: dashed !important;
        }
        /* карточка прогресса: один вопрос — «сколько сделано» */
        .c2-card {
            border: 1px solid var(--line); background: var(--bg-panel-2);
            padding: 10px 11px; margin-bottom: 10px;
            position: relative; animation: c2In 0.35s ease backwards;
        }
        .c2-k { font-size: 9px; letter-spacing: 0.12em; color: var(--ash); }
        .c2-big {
            font-size: 26px; font-weight: 700; color: var(--amber-bright);
            font-variant-numeric: tabular-nums; letter-spacing: -0.02em; line-height: 1.1; margin: 3px 0 2px;
        }
        .c2-sub { font-size: 9px; color: var(--ash); line-height: 1.45; }
        .c2-sub b { color: var(--text); }
        .c2-progress { height: 6px; background: rgba(255,255,255,0.05); margin-top: 8px; overflow: hidden; }
        .c2-progress i { display: block; height: 100%; width: 0; background: #5ed685; transition: width 0.35s ease; }
        .c2-brief {
            border: 1px dashed var(--line-bright); padding: 10px; margin-top: 8px;
            animation: c2In 0.3s ease backwards;
        }
        .c2-brief .c2-greet { margin-top: 0; }
        .c2-why {
            margin-top: 6px; font-size: 9px; color: var(--ash); line-height: 1.5;
            border-left: 1px solid var(--line-bright); padding-left: 7px;
        }
        .c2-why-k { color: var(--amber); letter-spacing: 0.1em; }
        .c2-acts { margin-top: 7px; }
        .c2-act { font-size: 8px !important; padding: 6px 9px !important; }
        .c2-empty, .c2-err {
            font-size: 10px; color: var(--ash); border: 1px dashed var(--line); padding: 10px;
        }
        .c2-explain {
            border: 1px solid var(--line-bright); background: rgba(0,0,0,0.18);
            padding: 10px; margin-top: 12px; animation: c2In 0.3s ease backwards;
        }
        .c2-rules { display: flex; flex-direction: column; gap: 7px; }
        .c2-rule { display: grid; grid-template-columns: 14px 1fr; gap: 7px; opacity: 0.55; }
        .c2-rule.on { opacity: 1; }
        .c2-rule-mark { color: var(--ash); font-size: 11px; }
        .c2-rule.on .c2-rule-mark { color: #8fd6b4; }
        .c2-rule-t { font-size: 9.5px; color: var(--amber); font-weight: 700; letter-spacing: 0.03em; }
        .c2-rule-d { font-size: 9px; color: var(--text); line-height: 1.5; margin-top: 2px; }
        .c2-facts { display: flex; flex-direction: column; }
        .c2-fact {
            display: grid; grid-template-columns: 78px 1fr; gap: 2px 8px;
            padding: 6px 0; border-bottom: 1px solid var(--line); font-size: 9.5px;
        }
        .c2-fact-k { color: var(--ash); letter-spacing: 0.08em; font-size: 8.5px; }
        .c2-fact-v { color: var(--amber-bright); word-break: break-word; }
        .c2-fact-n { grid-column: 2; color: var(--ash); font-size: 8.5px; line-height: 1.4; }
        .c2-miss-list { display: flex; flex-direction: column; gap: 5px; }
        .c2-miss {
            display: flex; gap: 7px; font-size: 9px; color: var(--ash); line-height: 1.5;
            border-left: 1px solid var(--line); padding: 4px 0 4px 7px;
        }
        .c2-miss-ic { color: var(--danger); flex: none; }
        .c2-feed {
            border: 1px solid var(--line); background: var(--bg-panel-2);
            padding: 9px 10px; margin-top: 12px;
        }
        .c2-feed-q { font-size: 8.5px; color: var(--ash); letter-spacing: 0.1em; margin-bottom: 7px; }
        .c2-feed-row { display: flex; gap: 5px; flex-wrap: wrap; }
        .c2-fb { font-size: 8px !important; padding: 6px 8px !important; }
        .c2-fb.on { color: #0b0b0d !important; background: var(--amber) !important; border-color: var(--amber-bright) !important; }
        .c2-feed-a { font-size: 9.5px; color: var(--text); line-height: 1.5; margin-top: 8px; }
        .c2-prediction { font-size: 8px; color: var(--ash); margin-top: 12px; line-height: 1.5; letter-spacing: 0.03em; }
        /* советы и эксперимент: та же сетка колонки, что у остальных карточек */
        .c2-adv { margin-top: 12px; }
        .c2-adv-item { border-top: 1px solid var(--line); padding: 9px 0 2px; }
        .c2-adv-item:first-of-type { border-top: 0; padding-top: 2px; }
        .c2-adv-t {
            display: flex; align-items: baseline; justify-content: space-between; gap: 8px;
            font-size: 11px; color: var(--text); line-height: 1.4;
        }
        .c2-adv-a {
            flex: none; font-size: 8px; letter-spacing: 0.1em; color: var(--amber);
            border: 1px solid var(--line-bright); padding: 1px 5px;
        }
        .c2-adv-w, .c2-adv-act { font-size: 9px; color: var(--ash); line-height: 1.5; margin-top: 4px; }
        .c2-adv-w b, .c2-adv-act b { color: var(--amber-dim); font-weight: 400; letter-spacing: 0.08em; text-transform: uppercase; font-size: 8px; margin-right: 4px; }
        .c2-adv-act { color: var(--text); }
        .c2-adv-done {
            margin-top: 7px; font-size: 8px !important; padding: 5px 9px !important;
            letter-spacing: 0.1em;
        }
        .c2-ab { margin-top: 12px; }
        .c2-ab-row {
            display: grid; grid-template-columns: 1fr auto auto; gap: 6px;
            font-size: 8.5px; color: var(--ash); padding: 3px 0;
            border-top: 1px solid var(--line); font-variant-numeric: tabular-nums;
        }
        .c2-ab-row:first-of-type { border-top: 0; }
        .c2-ab-n { color: var(--text); overflow-wrap: anywhere; }
        .c2-ab-v { white-space: nowrap; font-variant-numeric: tabular-nums; }
        @keyframes c2In { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
        @keyframes c2BlockIn {
            from { opacity: 0; transform: translateX(-6px); }
            to { opacity: 1; transform: none; }
        }
        .c2-block.c2-noanim { animation: none !important; opacity: 1 !important; transform: none !important; }
        @media (prefers-reduced-motion: reduce) {
            .c2-block, .c2-warn, .c2-focus, .c2-explain { animation-duration: 0.12s !important; }
        }
        @media (max-width: 360px) {
            .c2-actions { grid-template-columns: 1fr; }
            .c2-big { font-size: 22px; }
            .c2-title { font-size: 12px; }
        }
        `;
        const el = document.createElement("style");
        el.id = "coach2-css";
        el.textContent = css;
        document.head.appendChild(el);
    }

    /* ---------------- КНОПКИ И ОБРАТНАЯ СВЯЗЬ ---------------- */

    function toast(msg) {
        const f = gv("showToast", null);
        if (typeof f === "function") { try { f(msg); return; } catch (e) { /* ниже */ } }
    }
    function click(freq) {
        const f = gv("playSoftClick", null);
        if (typeof f === "function") { try { f(freq || 520); } catch (e) { /* звук не важен */ } }
    }

    function composeAnswer(kind, plan) {
        if (kind === "too_much") {
            const keep = plan.blocks.filter(b => !b.passed).slice(0, 1);
            const title = keep.length ? keep[0].title : "один самый короткий блок";
            return "Понял. Оставляю только «" + title + "» на сегодня, остальное — в запас. План — не долг: лучше один стабильный шаг, чем сорванная серия.";
        }
        if (kind === "too_little") {
            const extra = buildExtraBlock(plan);
            if (extra) {
                const fixed = Object.assign({}, plan, { blocks: plan.blocks.concat([extra]) });
                return "Добавил +" + (extra.duration || 10) + " мин: «" + extra.title + "». " + (extra.detail || "");
            }
            return "Запас ниже — признак хороших данных: сон и нагрузка в норме. Можно добить задания дня или записать рекорд.";
        }
        if (kind === "off") {
            return "Ок. Отметьте, что было не по плану: если виноват сон — план снизит нагрузку, если сбилось время — переставлю блоки после «ПЕРЕСТРОИТЬ».";
        }
        return "Спасибо, учту.";
    }

    function buildExtraBlock(plan) {
        const A = analyze(nowMin());
        const nb = plan.blocks.filter(b => !b.passed);
        const lastEnd = nb.reduce((m, b) => Math.max(m, b.min + (b.duration || 0)), nowMin());
        const at = lastEnd + 5;
        if (at >= HOUR_REGIMEN * 60) return null;
        if (!A.sleep.has || A.sleep.low) {
            return {
                time: hhmm(at), min: at, timeLabel: hhmm(at), duration: 10, kind: "body", icon: "🚶",
                title: "Ещё 10 минут ходьбы в спокойном темпе",
                detail: "Без ускорений: ровное дыхание, ровный темп. Добор движения — лучший способ, когда час свободен.",
                why: "по обратной связи «мало»",
                goal: "10 минут ходьбы", xp: 8
            };
        }
        return {
            time: hhmm(at), min: at, timeLabel: hhmm(at), duration: 15, kind: A.vec.weak, icon: "📖",
            title: "Дополнительные 15 минут по вектору «" + A.vec.weakRu + "»",
            detail: "Повторите прошлый модуль курса и проговорите вслух три вывода, которые стоит запомнить.",
            why: "по обратной связи «мало»",
            goal: "повторение сделано", xp: 15
        };
    }

    /* Публичный API для кнопок (без eval в обработчиках) */
    window.__coach2_rebuild = function () {
        click(600);
        renderPanel(true);
        toast("ПЛАН ПЕРЕСТРОЕН ПО ТЕКУЩИМ ДАННЫМ");
    };
    window.__coach2_why = function () {
        click(480);
        UI.explain = !UI.explain;
        renderPanel(false);
        if (UI.explain) {
            const el = document.querySelector("#coach2-panel .c2-explain");
            if (el && el.scrollIntoView) { try { el.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) { /* старый WebView */ } }
        }
    };
    window.__coach2_feedback = function (kind) {
        click(540);
        const plan = ensurePlan(false);
        UI.feedback = { picked: kind, answer: composeAnswer(kind, plan) };
        renderPanel(false);
    };
    /* Отметка пункта плана: чекбокс — единственное действие на строке. */
    window.__coach2_done = function (key) {
        click(500);
        const k = String(key || "");
        if (!k) return;
        if (UI.done[k]) delete UI.done[k]; else UI.done[k] = true;
        saveDone();
        renderPanel(false);
    };
    window.__coach2_whyone = function (key) {
        click(380);
        const k = String(key || "");
        if (!k) return;
        UI.whys[k] = !UI.whys[k];
        renderPanel(false);
    };
    window.__coach2_more = function (key) {
        click(380);
        const k = String(key || "");
        if (!k) return;
        UI.more[k] = !UI.more[k];
        renderPanel(false);
    };
    window.__coach2_all = function () {
        click(420);
        UI.showAll = !UI.showAll;
        renderPanel(false);
    };
    window.__coach2_brief = function () {
        click(420);
        UI.briefOpen = !UI.briefOpen;
        renderPanel(false);
    };
    window.__coach2_donelog = function () {
        click(420);
        UI.doneOpen = !UI.doneOpen;
        renderPanel(false);
    };

    /* Подсветка круга внимания: анимация последовательного появления уже в CSS,
       этот хук оставлен для совместимости (например, тесты). */
    window.__coach2_startAnim = function (host) {
        if (!host || !host.querySelectorAll) return;
        const rows = host.querySelectorAll(".c2-block");
        for (let i = 0; i < rows.length; i++) {
            rows[i].style.animationDelay = (i * 60) + "ms";
        }
    };

    /* ---------------- МОНТАЖ ПАНЕЛИ ---------------- */

    function ensurePanel() {
        if (typeof document === "undefined" || !document.getElementById) return null;
        let host = document.getElementById("coach2-panel");
        if (host && host.parentNode) return host;
        const section = document.getElementById("view-coach");
        if (!section) return null;
        host = document.createElement("div");
        host.id = "coach2-panel";
        host.className = "t-panel";
        try {
            section.insertBefore(host, section.firstChild || null);
        } catch (e) {
            try { section.appendChild(host); } catch (e2) { return null; }
        }
        return host;
    }

    function installHook() {
        const g = window;
        // Оригинал запоминаем один раз: повторная инициализация не должна
        // вызывать старый рендер дважды и не должна уходить в рекурсию.
        if (typeof g.renderCoach !== "function") return;
        if (WRAPPER && g.renderCoach === WRAPPER) return;      // уже наш хук
        if (!(typeof g.__coach2_prevRender === "function")) {
            g.__coach2_prevRender = g.renderCoach;
        } else {
            // кто-то переопределил renderCoach уже после нас — запоминаем этот
            // вариант как актуальный оригинал, чтобы не потерять чужой рендер
            g.__coach2_prevRender = g.renderCoach;
        }
        const orig = g.__coach2_prevRender;
        WRAPPER = function () {
            // свой план сверху — со своей защитой от ошибок,
            // затем оригинальный «краткий» коуч ниже (он никуда не делся)
            try {
                ensurePanel();
                renderPanel(false);
            } catch (e) {
                if (typeof console !== "undefined" && console.warn) console.warn("[coach2] рендер плана:", e);
            }
            try {
                return orig.apply(this, arguments);
            } catch (e) {
                if (typeof console !== "undefined" && console.warn) console.warn("[coach2] исходный рендер коуча:", e);
                return undefined;
            }
        };
        g.renderCoach = WRAPPER;
    }

    function init() {
        if (typeof document === "undefined" || !document.head) return;
        injectCss();
        ensurePanel();
        installHook();
        // Дополнительный обработчик на клик для старых WebView: только если
        // switchView вообще отсутствует (иначе обёртка вешает это сама).
        if (!CLICK_HOOK && typeof document.addEventListener === "function") {
            CLICK_HOOK = "on";
            document.addEventListener("click", function (ev) {
                const t = ev && ev.target;
                if (!t || !t.closest) return;
                if (t.closest('[data-view="coach"]')) {
                    try { ensurePanel(); renderPanel(false); } catch (e) { /* не мешаем переходу вкладки */ }
                }
            }, { passive: true });
        }
        // Первый рендер, если вкладка коуча уже отрисована
        try { renderPanel(false); } catch (e) { /* не падаем при инициализации */ }
        // Пробуем подхватить рендер, если наш хук поставился раньше renderCoach
        let tries = 0;
        const timer = setInterval(function () {
            tries++;
            installHook();
            const host = ensurePanel();
            if (host && !host.firstChild) { try { renderPanel(false); } catch (e) { /* ждём следующий тик */ } }
            if (host && host.firstChild && typeof window.__coach2_prevRender === "function") clearInterval(timer);
            if (tries > 40) clearInterval(timer);   // ~20 секунд
        }, 500);
    }

    /* ---------------- ЭКСПОРТ ДЛЯ ПРОВЕРКИ ---------------- */

    window.coach2BuildPlan = function (nowMinOverride) {
        return buildDayPlan({ nowMin: nowMinOverride });
    };
    window.coach2Render = function (force) {
        injectCss();
        ensurePanel();
        renderPanel(!!force);
    };
    window.coach2RenderHtml = function (nowMinOverride) {
        // для проверок на пустом state без DOM-панели
        const plan = buildDayPlan({ nowMin: nowMinOverride });
        return { plan, html: plan.blocks.map(blockHtml).join("") + factsHtml(plan) + rulesHtml(plan) };
    };

    /* Публичный API модуля советов: нужен и приложению (перерисовать
       экран коуча), и проверкам (советы, статистика эксперимента). */
    function normalizeState(v) {
        // Советы живут производными от state, но контейнер эксперимента
        // держим в форме — чужой мусор в modules.coach2 не должен ломать рендер.
        try { abBox(); } catch (e) { /* пустой state — не повод падать */ }
        return v;
    }

    window.Coach2Module = {
        version: 2,
        render: function () { try { injectCss(); } catch (e) {} try { ensurePanel(); } catch (e) {} renderPanel(false); },
        onEnter: function () { window.Coach2Module.render(); },
        buildPlan: function (nowMinOverride) { return buildDayPlan({ nowMin: nowMinOverride }); },
        renderHtml: function (nowMinOverride) { return window.coach2RenderHtml(nowMinOverride); },
        normalizeState: normalizeState,
        advices: function (plan) {
            var p = plan;
            if (!p) { try { p = ensurePlan(false); } catch (e) { p = null; } }
            return pickAdvices(p);
        },
        advTypes: function () { return ADVICE_TYPES.slice(); },
        advBook: function () { return ADVICE_BOOK; },
        abArm: function (t) { return advArm(t); },
        abSummary: function () { return abSummary(); },
        advShow: function (t, a) { return abShow(t, a); },
        advDone: function (t, a) { return abDone(t, a); },
        advHtml: function (plan) { return adviceBlockHtml(plan || ensurePlan(false)); },
        abHtml: function () { return abBlockHtml(); },
        hash: function (s) { return hash32(s); },
        _ui: UI
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }

    window.__MODULES["coach2"] = true;
})();
