/* ============================================================================
   МОДУЛЬ «ГЛАВНАЯ» — командный центр дня
   ============================================================================
   Подключается загрузчиком APP_MODULES из index.html (после nav.js), поэтому
   к моменту загрузки в глобальном скоупе уже есть: state, saveState(),
   showToast(), escHtml(), todayIso(), switchView(), playSoftClick(),
   renderAll(). Значения let/const/function из index.html — НЕ свойства window,
   поэтому берём их через typeof, а не через window.X.

   Панель #home-panel вставляется ПЕРВОЙ в #view-home — перед панелью
   голосового помощника (#assistant-panel), которую модуль не трогает.

   Одна панель, шесть секций:
     1. СЕГОДНЯ       — строка-статус и три главных действия дня;
     2. БАЛАНС        — три кольца (ТЕЛО / РАЗУМ / ДУХ) по реальным данным;
     3. СИЛА ДНЯ      — одна фраза, детерминированно меняется раз в сутки;
     4. ПУЛЬС         — 7 столбиков по дням недели: сколько действий сделано;
     5. СЛЕДУЮЩИЙ ШАГ — ровно одна рекомендация с кнопкой;
     6. БЫСТРЫЕ ДЕЙСТВИЯ — ряд плиток-переходов в разделы.

   ГЛАВНЫЕ ПРАВИЛА:
     * render() не бросает исключение ни при каком state: {}, null,
       {modules:null}, {modules:{home:"мусор"}} и даже если state нет вовсе;
     * все числа проходят через num()/int(): в разметке не бывает NaN и
       undefined;
     * нет данных — честная подпись «пока нет данных», а НЕ выдуманный процент;
     * каждая пользовательская строка (имя привычки, название цели или курса)
       попадает в innerHTML ТОЛЬКО через esc();
     * никаких внешних ресурсов, eval, new Function, document.write и
       бесконечных setInterval — анимации только в CSS;
     * интерактив — через addEventListener (делегирование на панели).
   ========================================================================== */
(function () {
    "use strict";

    if (typeof window === "undefined" || typeof document === "undefined") return;

    var PANEL_ID = "home-panel";
    var STYLE_ID = "home-css";

    /* =================================================================
       0. ХЕЛПЕРЫ
       ================================================================= */

    /* Экранирование: escHtml() из index.html, иначе свой запасной вариант. */
    function esc(s) {
        if (typeof escHtml === "function") {
            try { return escHtml(s); } catch (e) { /* падаем на свой вариант */ }
        }
        return String(s == null ? "" : s)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;")
            .replace(/`/g, "&#96;");
    }

    /* Число из мусора с ограничением. Нет числа → null. */
    function num(v, min, max) {
        var n;
        if (typeof v === "number") n = v;
        else if (typeof v === "string" && v.trim() !== "") n = Number(v);
        else n = NaN;
        if (!isFinite(n)) return null;
        if (typeof min === "number" && n < min) n = min;
        if (typeof max === "number" && n > max) n = max;
        return n;
    }

    function int(v, min, max) {
        var n = num(v, min, max);
        return n === null ? null : Math.round(n);
    }

    function arr(v) { return Array.isArray(v) ? v : []; }
    function obj(v) { return (v && typeof v === "object" && !Array.isArray(v)) ? v : null; }
    function str(v) { return typeof v === "string" ? v : ""; }
    function pad2(n) { n = Number(n); if (!isFinite(n)) n = 0; return (n < 10 ? "0" : "") + n; }
    function clamp01(x) { return x < 0 ? 0 : (x > 1 ? 1 : x); }

    /* Обрезка по символам (Array.from — не по UTF-16 юнитам). */
    function cut(s, max) {
        var a = Array.from(String(s == null ? "" : s));
        if (a.length <= max) return a.join("");
        return a.slice(0, Math.max(0, max - 1)).join("") + "…";
    }

    /* Целый процент 0..100, никогда не NaN. */
    function pctOf(part, total) {
        var p = num(part, 0), t = num(total, 0);
        if (p === null || t === null || t <= 0) return 0;
        return Math.round(clamp01(p / t) * 100);
    }

    /* stroke-dasharray для кольца: длина дуги и всей окружности. */
    function ringDash(pct, r) {
        var c = 2 * Math.PI * r;
        var safe = int(pct, 0, 100);
        if (safe === null) safe = 0;
        var arc = Math.max(0.001, safe / 100) * c;
        return (Math.round(arc * 100) / 100) + " " + (Math.round(c * 100) / 100);
    }

    /* plural(3, "день", "дня", "дней") → "3 дня" (число не входит). */
    function plural(n, one, few, many) {
        var k = Math.abs(Number(n) || 0) % 100;
        var k1 = k % 10;
        if (k > 10 && k < 20) return many;
        if (k1 > 1 && k1 < 5) return few;
        if (k1 === 1) return one;
        return many;
    }

    /* Корень состояния приложения. Может отсутствовать вовсе — тогда null. */
    function rootState() {
        try {
            if (typeof window.state === "object" && window.state !== null && !Array.isArray(window.state)) {
                return window.state;
            }
        } catch (e) { /* геттер может бросать — не наша проблема */ }
        try {
            if (typeof state === "object" && state !== null && !Array.isArray(state)) return state;
        } catch (e2) { /* state объявлен не в этом скоупе */ }
        return null;
    }

    /* state.modules — только объект; строка/массив/число считаются пустыми. */
    function modulesOf(st) {
        return st ? obj(st.modules) : null;
    }

    function moduleOf(st, key) {
        var m = modulesOf(st);
        return m ? obj(m[key]) : null;
    }

    /* Локальная ISO-дата БЕЗ toISOString(): он переводит в UTC и может дать
       вчера/завтра относительно локальной зоны. */
    function isoOf(d) {
        if (!(d instanceof Date) || !isFinite(d.getTime())) d = new Date();
        return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
    }

    function todayIsoSafe() {
        try {
            if (typeof todayIso === "function") {
                var t = todayIso();
                if (typeof t === "string" && /^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
            }
        } catch (e) { /* тихо */ }
        return isoOf(new Date());
    }

    /* Разбор ISO «ГГГГ-ММ-ДД» в UTC-полночь: арифметика дней не зависит от
       перехода на летнее время. Мусор → null. */
    function parseIso(s) {
        if (typeof s !== "string") return null;
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
        if (!m) return null;
        var y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
        var ts = Date.UTC(y, mo - 1, d);
        var c = new Date(ts);
        if (c.getUTCFullYear() !== y || c.getUTCMonth() !== mo - 1 || c.getUTCDate() !== d) return null;
        return ts;
    }

    function isoFromTs(ts) {
        var d = new Date(ts);
        return d.getUTCFullYear() + "-" + pad2(d.getUTCMonth() + 1) + "-" + pad2(d.getUTCDate());
    }

    function daysAgo(iso, todayTs) {
        var t = parseIso(iso);
        if (t === null) return null;
        return Math.round((todayTs - t) / 86400000);
    }

    var MONTH_NOM = ["январь", "февраль", "март", "апрель", "май", "июнь",
        "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];
    var DAYS_FULL = ["Воскресенье", "Понедельник", "Вторник", "Среда",
        "Четверг", "Пятница", "Суббота"];
    /* Столбики «ПУЛЬСА» — понедельник … воскресенье. */
    var DAYS_SHORT = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"];

    /* =================================================================
       1. ДАННЫЕ ИЗ STATE (только читаем, ничего не пишем)
       ================================================================= */

    /* Привычки: [{id, name, kind:"good"|"bad"}]. */
    function habitList(st) {
        var out = [], raw = arr(st ? st.habits : null), seen = {};
        for (var i = 0; i < raw.length && out.length < 80; i++) {
            var h = obj(raw[i]);
            if (!h) continue;
            var id = str(h.id).slice(0, 64);
            if (!id || seen[id]) continue;
            var name = cut(str(h.name).trim() || str(h.title).trim(), 40);
            if (!name) continue;
            seen[id] = true;
            out.push({ id: id, name: name, kind: h.kind === "bad" ? "bad" : "good" });
        }
        return out;
    }

    /* Отметки привычек: {ISO-дата → {habitId → количество}}. */
    function habitIndex(st) {
        var idx = {}, raw = arr(st ? st.habitLog : null);
        for (var i = 0; i < raw.length; i++) {
            var e = obj(raw[i]);
            if (!e) continue;
            var date = str(e.date).slice(0, 10);
            if (!parseIso(date)) continue;
            var hid = str(e.habitId).slice(0, 64);
            if (!hid) continue;
            var c = int(e.count, 0, 1000);
            if (c === null || c <= 0) continue;
            var day = idx[date] || (idx[date] = {});
            day[hid] = Math.min(1000, (day[hid] || 0) + c);
        }
        return idx;
    }

    /* Дневник: {'ISO-дата → true} по непустым записям. */
    function diaryDates(st) {
        var set = {}, raw = arr(st ? st.diary : null);
        for (var i = 0; i < raw.length; i++) {
            var e = obj(raw[i]);
            if (!e) continue;
            var date = str(e.date).slice(0, 10);
            if (!parseIso(date)) continue;
            if (str(e.text).trim() !== "" || int(e.mood, 1, 10) !== null) set[date] = true;
        }
        return set;
    }

    /* Настроение: [{date, score}] отсортировано по дате. */
    function moodList(st) {
        var out = [], raw = arr(st ? st.moodLog : null);
        for (var i = 0; i < raw.length && out.length < 400; i++) {
            var e = obj(raw[i]);
            if (!e) continue;
            var date = str(e.date).slice(0, 10);
            var score = int(e.score, 1, 10);
            if (!parseIso(date) || score === null) continue;
            out.push({ date: date, score: score });
        }
        out.sort(function (a, b) { return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0); });
        return out;
    }

    function moodOn(list, date) {
        for (var i = 0; i < list.length; i++) if (list[i].date === date) return list[i].score;
        return null;
    }

    /* Сон: {'ISO-дата → часы}. В sleepLog дата бывает и ДД.ММ.ГГГГ (старый
       формат todayKey()) — такой поддерживаем тоже. */
    function sleepHours(st) {
        var map = {}, raw = arr(st ? st.sleepLog : null);
        for (var i = 0; i < raw.length; i++) {
            var e = obj(raw[i]);
            if (!e) continue;
            var date = str(e.date).slice(0, 10);
            var m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(date);
            if (m) date = m[3] + "-" + m[2] + "-" + m[1];
            if (!parseIso(date)) continue;
            var h = num(e.hours, 0, 24);
            if (h === null || h <= 0) continue;
            map[date] = h;
        }
        return map;
    }

    /* Замеры давления/пульса за последние 3 дня. */
    function bpRecent(st, todayTs) {
        var raw = arr(st ? st.bpLog : null), n = 0, sum = 0;
        for (var i = 0; i < raw.length; i++) {
            var e = obj(raw[i]);
            if (!e) continue;
            var d = daysAgo(str(e.date).slice(0, 10), todayTs);
            if (d === null || d < 0 || d > 2) continue;
            n++;
            var p = int(e.pulse, 30, 250);
            if (p !== null) sum += p;
        }
        return { count: n, pulseAvg: n > 0 && sum > 0 ? Math.round(sum / n) : null };
    }

    /* Цели: [{title, horizon, done, due}]. */
    function goalList(st) {
        var out = [], raw = arr(st ? st.goals : null);
        for (var i = 0; i < raw.length && out.length < 300; i++) {
            var g = obj(raw[i]);
            if (!g) continue;
            var title = cut(str(g.title).trim(), 80);
            if (!title) continue;
            out.push({
                title: title,
                horizon: str(g.horizon),
                done: g.done === true,
                due: str(g.due).slice(0, 10)
            });
        }
        return out;
    }

    /* Курсы из каталога index.html (COURSES — const, не свойство window). */
    function courseCatalog() {
        try {
            if (typeof COURSES !== "undefined" && Array.isArray(COURSES)) return COURSES;
        } catch (e) { /* COURSES объявлен не в этом скоупе */ }
        return [];
    }

    /* Прогресс курса: {done: n, total: n}. Для дневных курсов (hasDayPlan)
       прогресс — это englishDay/englishMax, для остальных — courseProgress. */
    function courseStats(st, course) {
        var c = obj(course);
        if (!c) return null;
        var id = str(c.id);
        if (!id) return null;
        var prog = obj(st ? st.courseProgress : null) || {};
        var entry = obj(prog[id]);
        var done = arr(entry ? entry.done : null).length;
        var total = 0;
        if (c.hasDayPlan === true) {
            total = arr(c.days).length;
            var today = int(st ? st.englishDay : null, 1, 500);
            var max = int(st ? st.englishMax : null, 1, 500);
            if (today !== null) done = Math.max(done, today);
            if (max !== null) done = Math.max(done, max);
        } else {
            total = arr(c.lessons).length || arr(c.modules).length;
        }
        if (done > total) done = total;
        return { id: id, title: cut(str(c.title).trim() || id, 60), done: done, total: total };
    }

    /* Первый незаконченный курс каталога (для «СЛЕДУЮЩЕГО ШАГА»). */
    function nextCourse(st) {
        var list = courseCatalog();
        for (var i = 0; i < list.length && i < 60; i++) {
            var s = courseStats(st, list[i]);
            if (!s || s.total <= 0) continue;
            if (s.done < s.total) return s;
        }
        return null;
    }

    /* Курсы «в процессе»: начат, но не закончен. */
    function coursesInProgress(st) {
        var out = [], list = courseCatalog();
        for (var i = 0; i < list.length && i < 60; i++) {
            var s = courseStats(st, list[i]);
            if (s && s.total > 0 && s.done > 0 && s.done < s.total) out.push(s);
        }
        out.sort(function (a, b) { return pctOf(b.done, b.total) - pctOf(a.done, a.total); });
        return out;
    }

    /* План дня из коуча (planCache в state.coachPlanCache кэширует план). */
    function coachPlan(st) {
        var cache = obj(st ? st.coachPlanCache : null);
        var plan = cache ? obj(cache.plan) : null;
        return plan;
    }

    /* Следующие невыполненные блоки плана коуча. */
    function coachNextBlocks(st, limit) {
        var plan = coachPlan(st);
        if (!plan) return [];
        var out = [], blocks = arr(plan.blocks);
        for (var i = 0; i < blocks.length && out.length < limit; i++) {
            var b = obj(blocks[i]);
            if (!b || b.passed === true) continue;
            var title = cut(str(b.title).trim(), 60);
            if (!title) continue;
            out.push({
                title: title,
                time: cut(str(b.time).trim(), 12),
                kind: str(b.kind),
                goal: cut(str(b.goal).trim(), 40)
            });
        }
        return out;
    }

    /* Сообщения коуча — касаются здоровья (давление, сон, настроение). */
    function coachHealthWarning(st) {
        var plan = coachPlan(st);
        if (!plan) return null;
        var warns = arr(plan.warnings);
        for (var i = 0; i < warns.length; i++) {
            var w = obj(warns[i]);
            if (!w) continue;
            var kind = str(w.kind);
            if (kind.indexOf("bp") === 0) {
                return { kind: "bp", text: cut(str(w.text).trim(), 160) };
            }
            if (kind === "mood" || kind === "sleep") {
                return { kind: kind, text: cut(str(w.text).trim(), 160) };
            }
        }
        return null;
    }

    /* =================================================================
       2. СВОДНАЯ КАРТИНА ДНЯ (один снимок на один render)
       ================================================================= */

    function snapshot() {
        var st = rootState();
        var now = new Date();
        var today = todayIsoSafe();
        var todayTs = parseIso(today) || Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
        var dow = new Date(todayTs).getUTCDay();               // 0 — ВС

        var habits = habitList(st);
        var hIdx = habitIndex(st);
        var moods = moodList(st);
        var diary = diaryDates(st);
        var sleep = sleepHours(st);
        var goals = goalList(st);

        /* --- серия привычек: подряд идущие дни с хотя бы одной отметкой --- */
        var markedDays = 0, habitCounts = {};
        for (var k in hIdx) {
            if (!Object.prototype.hasOwnProperty.call(hIdx, k)) continue;
            var tot = 0;
            for (var hid in hIdx[k]) {
                if (!Object.prototype.hasOwnProperty.call(hIdx[k], hid)) continue;
                tot += hIdx[k][hid];
            }
            if (tot > 0) { markedDays++; habitCounts[k] = tot; }
        }
        var streak = int(st ? st.streak : null, 0, 100000);
        if (streak === null) streak = 0;
        var dayStreak = 0;
        if (markedDays > 0) {
            for (var back = 0; back < 400; back++) {
                var dk = isoFromTs(todayTs - back * 86400000);
                if (!habitCounts[dk]) {
                    /* сегодня ещё не отмечено — серия считается от вчера */
                    if (back === 0) continue;
                    break;
                }
                dayStreak++;
            }
        }
        var shownStreak = Math.max(streak, dayStreak);

        /* --- отметки сегодня и за неделю (пн–вс текущей недели) --- */
        var mondayOffset = (dow + 6) % 7;                     // ПН = 0
        var week = [], todayIndex = mondayOffset;
        for (var i = 0; i < 7; i++) {
            var wk = isoFromTs(todayTs - (mondayOffset - i) * 86400000);
            var marks = habitCounts[wk] || 0;
            if (diary[wk]) marks += 1;
            if (moodOn(moods, wk) !== null) marks += 1;
            week.push({ date: wk, marks: int(marks, 0, 100000) || 0, isToday: wk === today });
        }
        var todayMarks = week[todayIndex] ? (int(week[todayIndex].marks, 0, 100000) || 0) : 0;

        /* --- привычки: сколько отмечено сегодня --- */
        var habitsDone = 0;
        var todayHabit = hIdx[today] || {};
        for (var x = 0; x < habits.length; x++) {
            if ((todayHabit[habits[x].id] || 0) > 0) habitsDone++;
        }

        /* --- сон за последние сутки --- */
        var sleepLast = sleep[today];
        if (sleepLast === undefined) sleepLast = sleep[isoFromTs(todayTs - 86400000)];
        sleepLast = num(sleepLast, 0, 24);

        /* --- настроение --- */
        var moodToday = moodOn(moods, today);
        var moodWindow = [], moodSum = 0;
        for (var j = 0; j < 7; j++) {
            var mk = isoFromTs(todayTs - j * 86400000);
            var ms = moodOn(moods, mk);
            if (ms !== null) { moodWindow.push(ms); moodSum += ms; }
        }
        var moodAvg = moodWindow.length >= 3 ? Math.round(moodSum / moodWindow.length) : null;
        var moodFalling = false, last3 = [];
        for (var q = 2; q >= 0; q--) {
            var s3 = moodOn(moods, isoFromTs(todayTs - q * 86400000));
            if (s3 === null) { last3 = []; break; }
            last3.push(s3);
        }
        if (last3.length === 3) moodFalling = last3[0] > last3[1] && last3[1] > last3[2];

        /* --- цели --- */
        var goalsOpen = [], goalsDone = 0, overdue = 0, monthGoals = 0, monthDone = 0;
        for (var gi = 0; gi < goals.length; gi++) {
            var g = goals[gi];
            if (g.horizon === "month") {
                monthGoals++;
                if (g.done) monthDone++;
            }
            if (g.done) { goalsDone++; continue; }
            goalsOpen.push(g);
            if (g.due && g.due.length >= 7 && g.due < today) overdue++;
        }

        /* --- курсы --- */
        var courses = coursesInProgress(st);
        var next = nextCourse(st);

        return {
            st: st,
            today: today,
            dow: dow,
            week: week,
            todayMarks: todayMarks,
            streak: shownStreak,
            dayStreak: dayStreak,
            habits: habits,
            habitsDone: habitsDone,
            habitsMarked: todayMarks,
            moods: moods,
            moodToday: moodToday,
            moodAvg: moodAvg,
            moodFalling: moodFalling,
            moodLast3: last3,
            diaryToday: !!diary[today],
            diaryDays: Object.keys(diary).length,
            sleepLast: sleepLast,
            bp: bpRecent(st, todayTs),
            goals: goals,
            goalsOpen: goalsOpen,
            goalsDone: goalsDone,
            goalsOverdue: overdue,
            monthGoals: monthGoals,
            monthDone: monthDone,
            courses: courses,
            nextCourse: next,
            todayTs: todayTs
        };
    }

    /* =================================================================
       3. ТРИ КОЛЬЦА БАЛАНСА
       =================================================================
       Каждое кольцо — среднее по трём показателям. Показатель без данных
       не учитывается; если не учтён НИ ОДИН — процент 0 и подпись
       «пока нет данных» (честно, без выдумки). */

    function ringBody(s) {
        var parts = [];
        if (s.sleepLast !== null && s.sleepLast > 0) parts.push({ v: clamp01(s.sleepLast / 8), note: "сон " + (Math.round(s.sleepLast * 10) / 10) + " ч" });
        if (s.bp.count > 0) {
            var p = s.bp.pulseAvg;
            if (p !== null) parts.push({ v: p >= 50 && p <= 90 ? 1 : (p >= 40 && p <= 110 ? 0.6 : 0.25), note: "пульс " + p });
        }
        var walks = 0;
        for (var i = 0; i < s.week.length; i++) if (s.week[i].marks > 0) walks++;
        if (walks > 0) parts.push({ v: clamp01(walks / 7), note: "активных дней " + walks });
        if (!parts.length) return { title: "ТЕЛО", pct: 0, note: "пока нет данных", parts: [] };
        var sum = 0;
        for (var j = 0; j < parts.length; j++) sum += parts[j].v;
        return {
            title: "ТЕЛО",
            pct: Math.round(clamp01(sum / parts.length) * 100),
            note: parts.length === 3 ? "" : "учтено " + parts.length + " из 3",
            parts: parts
        };
    }

    function ringMind(s) {
        var parts = [];
        for (var i = 0; i < s.courses.length && i < 3; i++) {
            var c = s.courses[i];
            var cs = "сейчас: ";
            if (c.course && c.course.hasDayPlan && c.course.days && c.course.days.length) {
                var dn = Math.min(c.done + 1, c.course.days.length);
                var dt = c.course.days[dn - 1] && str(c.course.days[dn - 1].title);
                if (dt) cs += "день " + dn + " · " + dt;
            }
            if (cs === "сейчас: ") cs += cut(c.title, 16);
            parts.push({ v: clamp01(c.done / Math.max(1, c.total)), note: cs });
        }
        if (!parts.length) {
            var next = s.nextCourse;
            if (next) return { title: "РАЗУМ", pct: 0, note: cut(next.title, 18) + " — не начат", parts: [] };
            return { title: "РАЗУМ", pct: 0, note: "пока нет данных", parts: [] };
        }
        var sum = 0;
        for (var j = 0; j < parts.length; j++) sum += parts[j].v;
        return { title: "РАЗУМ", pct: Math.round(clamp01(sum / parts.length) * 100), note: "", parts: parts };
    }

    function ringSpirit(s) {
        var parts = [];
        if (s.moodAvg !== null) parts.push({ v: clamp01(s.moodAvg / 10), note: "настроение за неделю " + s.moodAvg + "/10" });
        else if (s.moods.length) {
            /* Данных мало для среднего, но отметка есть — честно показываем её,
               чтобы кольцо «ДУХ» не выглядело пустым при живом дневнике. */
            var lastMood = s.moods[s.moods.length - 1];
            parts.push({ v: clamp01(lastMood.score / 10), note: "последнее настроение " + lastMood.score + "/10" });
        }
        if (s.diaryDays > 0) parts.push({ v: clamp01(s.diaryDays / 7), note: "здоровье: записей за неделю " + s.diaryDays });
        if (s.habitsMarked > 0) parts.push({ v: clamp01(s.habitsMarked / 5), note: "привычек отмечено " + s.habitsMarked });
        if (!parts.length) return { title: "ДУХ", pct: 0, note: "пока нет данных", parts: [] };
        var sum = 0;
        for (var j = 0; j < parts.length; j++) sum += parts[j].v;
        return { title: "ДУХ", pct: Math.round(clamp01(sum / parts.length) * 100), note: "", parts: parts };
    }

    function ringHtml(ring, r, x, y) {
        var total = 3;                                       // всего три показателя
        var have = arr(ring.parts).length;
        var cls = "hm-ring";
        if (have === 0) cls += " empty";
        return ""
            + '<div class="hm-ring-wrap">'
            + '<svg class="' + cls + '" viewBox="0 0 72 72" width="72" height="72" aria-hidden="true">'
            + '<circle class="hm-ring-bg" cx="' + x + '" cy="' + y + '" r="' + r + '"></circle>'
            + '<circle class="hm-ring-val" cx="' + x + '" cy="' + y + '" r="' + r + '" '
            + 'stroke-dasharray="' + ringDash(ring.pct, r) + '" stroke-dashoffset="0"></circle>'
            + '<text class="hm-ring-txt" x="' + x + '" y="' + y + '" text-anchor="middle" dominant-baseline="central">'
            + ring.pct + '%</text>'
            + '</svg>'
            + '<div class="hm-ring-cap">' + esc(ring.title) + '</div>'
            + '<div class="hm-ring-note">' + esc(ring.note || (((ring.parts || []).length) + " сигнал(а) — сумма дополнена до полного круга"))
                + '</div>'
            + '</div>';
    }

    /* Подписи сигналов под кольцами: чтобы процент было из чего проверить. */
    function ringPartsHtml(s) {
        var rings = [ringBody(s), ringMind(s), ringSpirit(s)];
        var out = '<div class="hm-ring-parts">';
        for (var i = 0; i < rings.length; i++) {
            var parts = arr(rings[i].parts);
            out += '<div class="hm-ring-pitem">'
                + '<span class="hm-ring-pname">' + esc(rings[i].title) + '</span>';
            if (!parts.length) {
                out += '<span class="hm-dim">пока нет данных</span>';
            } else {
                var names = [];
                for (var j = 0; j < parts.length; j++) names.push(str(parts[j].note));
                out += esc(names.join(" · "));
            }
            out += '</div>';
        }
        return out + '</div>';
    }

    /* =================================================================
       4. СИЛА ДНЯ — 66 фраз, детерминированно по дате
       ================================================================= */

    var LINES = [
        ["дисциплина", "Дисциплина — это уважение к тому, кто ты есть и кем станешь."],
        ["дисциплина", "Мотивация просыпается утром, дисциплина — в 18:00."],
        ["дисциплина", "Начни с двух минут. Дальше тело подхватит и не заметит, как ты втянулся."],
        ["дисциплина", "Маленький шаг каждый день бьёт большой рывок раз в месяц."],
        ["дисциплина", "Не жди настроения. Сделай действие — настроение подтянется следом."],
        ["дисциплина", "Один день под контролем стоит десяти обещаний."],
        ["дисциплина", "Скука в повторении — это и есть рост в чистом виде."],
        ["дисциплина", "Не ломай цепочку. Второй пропуск дороже первого."],
        ["дисциплина", "Система вместо силы воли: убери лишний выбор — останется действие."],
        ["дисциплина", "Ты не обязан быть быстрым. Ты обязан быть последовательным."],
        ["дисциплина", "Трудное делается по частям. Части делаются сейчас."],
        ["отдых", "Отдых — не награда за работу, а её условие."],
        ["отдых", "Сон — самый дешёвый рычаг для тела и головы. Ложись раньше хотя бы сегодня."],
        ["отдых", "Умеешь остановиться вовремя — значит, умеешь и продолжать долго."],
        ["отдых", "День без нагрузки — тоже день программы, а не провал."],
        ["отдых", "Выспись. Решения, принятые уставшим, дороже всего обходятся."],
        ["отдых", "Дай голове пустоту: 10 минут без экрана возвращают больше, чем час ленты."],
        ["отдых", "Прогулка без цели — самая недооценённая тренировка."],
        ["отдых", "Тормозишь по расписанию — дольше держишь скорость."],
        ["страх", "Страх показывает направление, а не запрет."],
        ["страх", "Делай, пока страшно маленьким шагом. Смелость тоже тренируется."],
        ["страх", "Страх перед стартом почти всегда больше самого старта."],
        ["страх", "Сомнение не лечится думанием — оно лечится первым действием."],
        ["страх", "Провал — это данные. Данные не оскорбляют."],
        ["страх", "Ты уже переживал вещи, которые тогда казались невозможными."],
        ["страх", "Пусть будет не идеально, зато начато."],
        ["страх", "Вопрос не «получится ли», а «что уже можно попробовать сегодня»."],
        ["страх", "Неуверенность уменьшается пропорционально сделанному."],
        ["страх", "Боязнь показаться глупым стоит дороже самой глупости."],
        ["страх", "Напиши худший сценарий на бумаге — он обычно короче, чем страшно."],
        ["деньги", "Деньги любят отчёт. Каждая записанная трата — шаг к спокойствию."],
        ["деньги", "То, что не записано, утекает дважды: из кармана и из внимания."],
        ["деньги", "Богатство начинается не с дохода, а с порядка в расходах."],
        ["деньги", "Сначала заплати себе — даже с маленькой суммы."],
        ["деньги", "Копейка под контролем — зачаток рубля под контролем."],
        ["деньги", "Трать на то, что возвращается в виде сил, знаний или времени."],
        ["деньги", "Финансовый спокойный сон начинается с одной таблицы и честности."],
        ["деньги", "Инвестиция без действия — фантазия. Начни с малого, но начни."],
        ["люди", "Окружение — это арендная плата за твои привычки."],
        ["люди", "Скажи близкому, что ты делаешь и зачем. Один свидетель держит крепче."],
        ["люди", "Слушать — это тоже действие, и часто самое сильное."],
        ["люди", "Не поучай, спрашивай. Вопрос открывает, совет закрывает."],
        ["люди", "Люди не читают мысли. Звук голоса — обычная суперсила."],
        ["люди", "Хороший разговор — это инвестиция с самой высокой доходностью."],
        ["люди", "Позвони тому, кому давно не звонил. Три минуты стоят дорого."],
        ["люди", "Просить о помощи — признак системы, а не слабости."],
        ["люди", "Границы — это не про отказ, а про уважение к себе и к другому."],
        ["тело", "Тело — это инструмент, а не приложение. Ему тоже нужна зарядка."],
        ["тело", "Вода. Ещё раз вода. Голова не любит пересыхать."],
        ["тело", "Сон до полуночи стоит двух часов после неё."],
        ["тело", "Спина, плечи, шея: пять минут разминки — и день другой."],
        ["тело", "Движение — лучшее лекарство от тупика в голове."],
        ["тело", "Усталость — это не повод бросить, это повод по-другому распределить силы."],
        ["тело", "Тренировка сегодня — это капля энергии завтра."],
        ["тело", "Дыши медленнее: вдох на четыре, выдох на четыре. Мир подождёт."],
        ["тело", "Ешь медленно. Сытость приходит позже, чем тарелка."],
        ["тело", "Солнце и свежий воздух меняют настроение физически, а не понарошку."],
        ["тело", "Замер — это разговор с телом, где оно наконец слышит."],
        ["осознанность", "Ты — не свои мысли. Ты — тот, кто их замечает."],
        ["осознанность", "Что важно сегодня? Один ответ лучше десяти планов."],
        ["осознанность", "Пиши то, что думаешь. Дневник чистит голову, как окно."],
        ["осознанность", "Делай одно дело. Многозадачность — это способ делать всё плохо сразу."],
        ["осознанность", "Обрати внимание на то, что уже работает. Это топливо."],
        ["осознанность", "Скажи себе спасибо за вчерашний шаг. Без этого двигаться труднее."],
        ["осознанность", "Уменьши масштаб: не «всю жизнь», а «следующие 20 минут»."],
        ["осознанность", "Плохой день — это день, а не диагноз."],
        ["осознанность", "Каждый вечер — ревизия не успехов, а внимания."],
        ["осознанность", "Проверь, что ты сейчас читаешь — это тоже выбор."]
    ];

    /* Детерминированный индекс: не прыгает от рендера к рендеру, меняется
       раз в сутки (считаем от 1 января 1970 по локальной дате). */
    function lineOfDay(todayTs) {
        if (!LINES.length) return null;
        var ts = typeof todayTs === "number" && isFinite(todayTs)
            ? todayTs
            : (parseIso(todayIsoSafe()) || 0);
        var n = Math.floor(ts / 86400000);
        if (!isFinite(n)) n = 0;
        var i = ((n % LINES.length) + LINES.length) % LINES.length;
        var line = LINES[i];
        return { theme: line[0], text: line[1], index: i };
    }

    /* =================================================================
       5. РАЗМЕТКА ПАНЕЛИ
       ================================================================= */

    function secHead(title, right) {
        return '<div class="hm-sec-h"><span class="hm-sec-t">' + esc(title) + '</span>'
            + (right ? '<span class="hm-sec-r">' + right + '</span>' : '')
            + '</div>';
    }

    /* Строка статуса: «Вторник, 04.12 · серия 12 дней · 3 действия на сегодня». */
    function statusLine(s) {
        var d = new Date(s.todayTs);
        var dayName = DAYS_FULL[d.getUTCDay()] || "Сегодня";
        var dm = pad2(d.getUTCDate()) + "." + pad2(d.getUTCMonth() + 1);
        var bits = [];

        bits.push('<b>' + esc(dayName) + ', ' + esc(dm) + '</b>');

        if (s.streak > 0) {
            bits.push('серия <b class="hm-ok">' +
                esc(s.streak + " " + plural(s.streak, "день", "дня", "дней")) + '</b>');
        } else {
            bits.push('серия <b class="hm-dim">не начата</b>');
        }

        if (s.goalsOverdue > 0) {
            bits.push('<b class="hm-bad">' + s.goalsOverdue + ' ' +
                plural(s.goalsOverdue, "просрочено", "просрочено", "просрочено") + '</b>');
        }

        var left = dayActions(s).length;
        if (left > 0) {
            bits.push('<b class="hm-amber">' + left + '</b> ' +
                plural(left, "действие", "действия", "действий") + ' на сегодня');
        } else {
            bits.push('действий на сегодня нет — <b class="hm-amber">отдохни</b>');
        }
        return bits.join(' · ');
    }

    /* Три главных действия дня. Каждое: {title, hint, action, label}. */
    function dayActions(s) {
        var out = [];
        var push = function (title, hint, action, label) {
            out.push({ title: title, hint: hint, action: action, label: label });
        };

        /* 1. Ближайшие блоки плана коуча (если это не начало дня). */
        var nb = coachNextBlocks(s.st, 1)[0];
        if (nb) {
            var th = nb.time ? nb.time + " · " : "";
            push(nb.title, th + (nb.goal || "из плана дня"), 'switchView("coach")', "ПЛАН");
        }

        /* 2. Целевое действие: просроченная цель, затем цель дня/месяца. */
        if (out.length < 3) {
            for (var i = 0; i < s.goalsOpen.length && out.length < 3; i++) {
                var g = s.goalsOpen[i];
                if (g.due && g.due.length >= 7 && g.due < s.today) {
                    push(g.title, "цель просрочена — новый срок или первый шаг", 'switchView("goals")', "ЦЕЛИ");
                    break;
                }
            }
        }
        if (out.length < 3) {
            var dayGoal = null, monthGoal = null;
            for (var j = 0; j < s.goalsOpen.length; j++) {
                if (!dayGoal && s.goalsOpen[j].horizon === "day") dayGoal = s.goalsOpen[j];
                if (!monthGoal && s.goalsOpen[j].horizon === "month") monthGoal = s.goalsOpen[j];
                if (dayGoal && monthGoal) break;
            }
            var pick = dayGoal || monthGoal;
            if (pick) push(pick.title, dayGoal ? "цель дня" : "цель месяца", 'switchView("goals")', "ЦЕЛИ");
        }

        /* 3. Курс: продолжить начатый или начать следующий. */
        if (out.length < 3) {
            var c = s.courses[0] || s.nextCourse;
            if (c) {
                push("Продолжить: " + c.title,
                    "день " + c.done + " из " + c.total,
                    'switchView("courses")', "КУРС");
            }
        }

        /* 4. Привычки, если ещё не отмечены. */
        if (out.length < 3 && s.habits.length && s.habitsDone < s.habits.length) {
            push("Отметить привычки", "отмечено " + s.habitsDone + " из " + s.habits.length,
                'switchView("habits")', "ПРИВЫЧКИ");
        }

        /* 5. Настроение. */
        if (out.length < 3 && s.moodToday === null) {
            push("Отметить настроение", "одна цифра за день — и статистика оживёт",
                'switchView("health")', "НАСТРОЕНИЕ");
        }

        /* 6. Дневник. */
        if (out.length < 3 && !s.diaryToday) {
            push("Записать день в дневник", "2–3 строки: что было, что помогло",
                'switchView("diary")', "ДНЕВНИК");
        }

        /* 7. Сон, если за последние сутки нет записи. */
        if (out.length < 3 && s.sleepLast === null) {
            push("Записать сон", "сколько часов спал — это вход для расчётов тела",
                'switchView("health")', "СОН");
        }

        /* 8. Заспаться не получилось: позаниматься. */
        if (out.length < 3 && s.habits.length === 0) {
            push("Создать первую привычку", "одно повторяющееся действие каждый день",
                'switchView("habits")', "ПРИВЫЧКИ");
        }

        return out.slice(0, 3);
    }

    function actionsHtml(s) {
        var list = dayActions(s);
        if (!list.length) {
            return '<div class="hm-empty">На сегодня действий нет: всё отмечено. Это не провал, это результат — отдохни с чистой совестью.</div>';
        }
        var out = '<div class="hm-acts">';
        for (var i = 0; i < list.length; i++) {
            var a = list[i];
            out += '<button type="button" class="hm-act" data-act="go" data-view="' + esc(actionView(a.action)) + '">'
                + '<span class="hm-act-n">' + pad2(i + 1) + '</span>'
                + '<span class="hm-act-body">'
                + '<span class="hm-act-t">' + esc(a.title) + '</span>'
                + '<span class="hm-act-h">' + esc(a.hint) + '</span>'
                + '</span>'
                + '<span class="hm-act-go">' + esc(a.label) + ' ›</span>'
                + '</button>';
        }
        return out + '</div>';
    }

    /* Из 'switchView("coach")' достаём имя вкладки. */
    function actionView(action) {
        var m = /data-view="([a-z_]+)"/.exec(str(action)) || /switchView\("([a-z_]+)"\)/.exec(str(action));
        return m ? m[1] : "";
    }

    function pulseHtml(s) {
        var max = 1, i;
        for (i = 0; i < s.week.length; i++) if (s.week[i].marks > max) max = s.week[i].marks;
        var out = '<div class="hm-pulse">';
        for (i = 0; i < s.week.length; i++) {
            var d = s.week[i];
            var h = d.marks > 0 ? Math.max(8, Math.round((d.marks / max) * 100)) : 2;
            var cls = "hm-bar" + (d.isToday ? " today" : (d.marks > 0 ? " on" : " off"));
            out += '<div class="hm-bar-col" title="' + esc(d.date + ": " + d.marks) + '">'
                + '<span class="hm-bar-v">' + (d.marks > 0 ? d.marks : '·') + '</span>'
                + '<span class="' + cls + '" style="height:' + h + '%;"></span>'
                + '<span class="hm-bar-d">' + esc(DAYS_SHORT[i]) + '</span>'
                + '</div>';
        }
        out += '</div>';
        var sum = 0;
        for (i = 0; i < s.week.length; i++) sum += s.week[i].marks;
        var note = sum > 0
            ? "за неделю " + sum + " " + plural(sum, "действие", "действия", "действий")
            : "пока нет данных";
        out += '<div class="hm-pulse-note">' + esc(note)
            + (sum > 0 ? ' · сегодня ' + s.todayMarks + ' ' + plural(s.todayMarks, "действие", "действия", "действий") : "")
            + '</div>';
        return out;
    }

    /* СЛЕДУЮЩИЙ ШАГ — ровно одна рекомендация по правилам. */
    function nextStep(s) {
        /* Правило 1: курс не закончен и начат — продолжить его. */
        if (s.courses.length) {
            var c = s.courses[0];
            return {
                why: "курс начат, но не закончен",
                title: "Продолжить курс: " + c.title,
                text: "Пройдено " + pctOf(c.done, c.total) + "% (" + c.done + " из " + c.total + ").",
                label: "К КУРСАМ", action: "courses"
            };
        }
        /* Правило 2: ещё нет ни одной цели месяца. */
        if (s.monthGoals === 0) {
            return {
                why: "нет цели на месяц",
                title: "Поставить цель на месяц",
                text: "Цель месяца задаёт шаг внутри года и даёт курсу понятное назначение.",
                label: "К ЦЕЛЯМ", action: "goals"
            };
        }
        /* Правило 3: настроение падало три дня подряд. */
        if (s.moodFalling) {
            return {
                why: "настроение падает три дня подряд",
                title: "Загляни в здоровье",
                text: "Настроение " + s.moodLast3.join(" → ") + " /10. В разделе «Здоровье» — настроение, "
                    + "сон и давление в одном месте.",
                label: "ЗДОРОВЬЕ", action: "health"
            };
        }
        /* Правило 4: серия привычек нулевая. */
        if (s.habits.length === 0 || s.dayStreak === 0) {
            return {
                why: s.habits.length === 0 ? "нет ни одной привычки" : "серия привычек — 0 дней",
                title: s.habits.length === 0 ? "Начать привычку" : "Возобновить привычку",
                text: "Одно действие каждый день — самая надёжная база для остальных разделов.",
                label: "К ПРИВЫЧКАМ", action: "habits"
            };
        }
        /* Правило 5: коуч просит обратить внимание на здоровье. */
        var warn = coachHealthWarning(s.st);
        if (warn) {
            return {
                why: "коуч отметил состояние организма",
                title: warn.kind === "bp" ? "Измерить давление повторно" : "Сверить состояние с коучем",
                text: warn.text,
                label: "ЗДОРОВЬЕ", action: "health"
            };
        }
        /* Правило 6: курс ещё не начат. */
        var nx = s.nextCourse;
        if (nx) {
            return {
                why: "курсы пока не начаты",
                title: "Начать курс: " + nx.title,
                text: "Всё остальное в порядке — самое время добавить новые знания.",
                label: "К КУРСАМ", action: "courses"
            };
        }
        /* Правило 7: всё закрыто. */
        return {
            why: "все базовые направления закрыты",
            title: "Заглянуть в план коуча",
            text: "Базовые вещи закрыты. Коуч соберёт следующий шаг по твоим данным.",
            label: "КОУЧ", action: "coach"
        };
    }

    function nextStepHtml(s) {
        var n = nextStep(s);
        return '<div class="hm-next">'
            + '<div class="hm-next-why">ПОЧЕМУ: ' + esc(n.why) + '</div>'
            + '<div class="hm-next-t">' + esc(n.title) + '</div>'
            + '<div class="hm-next-x">' + esc(n.text) + '</div>'
            + '<button type="button" class="hm-next-btn" data-act="go" data-view="' + esc(n.action) + '">'
            + esc(n.label) + ' ›</button>'
            + '</div>';
    }

    var QUICK = [
        { label: "ЗАПИСАТЬ ТРАТУ", icon: "₽", view: "finance" },
        { label: "НАСТРОЕНИЕ", icon: "☺", view: "health" },
        { label: "НОВЫЙ ВЫЗОВ", icon: "⚔", view: "arena" },
        { label: "СЛОВО ДНЯ", icon: "◍", view: "vocab" },
        { label: "ДНЕВНИК", icon: "✎", view: "diary" },
        { label: "КУРСЫ", icon: "▣", view: "courses" }
    ];

    function quickHtml() {
        var out = '<div class="hm-quick">';
        for (var i = 0; i < QUICK.length; i++) {
            var q = QUICK[i];
            out += '<button type="button" class="hm-q" data-act="go" data-view="' + esc(q.view) + '">'
                + '<span class="hm-q-ico">' + esc(q.icon) + '</span>'
                + '<span class="hm-q-l">' + esc(q.label) + '</span>'
                + '</button>';
        }
        return out + '</div>';
    }

    function balanceHtml(s) {
        var nums = [ringBody(s), ringMind(s), ringSpirit(s)];
        var sum = 0, n = 0, empty = 0;
        for (var i = 0; i < nums.length; i++) {
            sum += nums[i].pct;
            n++;
            if (!nums[i].parts.length) empty++;
        }
        var body = '<div class="hm-rings">';
        for (var j = 0; j < nums.length; j++) body += ringHtml(nums[j], 30, 36, 36);
        body += '</div>';
        body += ringPartsHtml(s);
        if (empty === n) {
            body += '<div class="hm-empty">Пока нет данных: отметь настроение, запиши сон или открой курс — кольца оживут.</div>';
        } else {
            var avg = Math.round(sum / n);
            body += '<div class="hm-rings-note">средний баланс по трём кольцам · <b class="hm-amber">' + avg + '%</b></div>';
        }
        return body;
    }

    function forceOfDayHtml(s) {
        var line = lineOfDay(s.todayTs);
        if (!line) return '<div class="hm-empty">пока нет данных</div>';
        return '<div class="hm-force">'
            + '<div class="hm-force-t">' + esc(line.text) + '</div>'
            + '<div class="hm-force-th">// ' + esc(line.theme) + '</div>'
            + '</div>';
    }

    function buildHtml(s) {
        return ""
            + '<div class="hm-head">'
            + '<span class="hm-brand">ГЛАВНАЯ // ЦЕНТР ДНЯ</span>'
            + '<span class="hm-brand-r">' + esc(s.today) + '</span>'
            + '</div>'
            + '<div class="hm-status">' + statusLine(s) + '</div>'

            + '<div class="hm-sec">'
            + secHead("СЕГОДНЯ", '<span>' + s.goalsDone + ' цел. закрыто</span>')
            + actionsHtml(s)
            + '</div>'

            + '<div class="hm-sec">'
            + secHead("ТРИ КОЛЬЦА БАЛАНСА")
            + balanceHtml(s)
            + '</div>'

            + '<div class="hm-sec">'
            + secHead("СИЛА ДНЯ")
            + forceOfDayHtml(s)
            + '</div>'

            + '<div class="hm-sec">'
            + secHead("ПУЛЬС НЕДЕЛИ")
            + pulseHtml(s)
            + '</div>'

            + '<div class="hm-sec">'
            + secHead("СЛЕДУЮЩИЙ ШАГ")
            + nextStepHtml(s)
            + '</div>'

            + '<div class="hm-sec">'
            + secHead("БЫСТРЫЕ ДЕЙСТВИЯ")
            + quickHtml()
            + '</div>';
    }

    /* =================================================================
       6. CSS
       ================================================================= */

    function css() {
        return "" +
            "#" + PANEL_ID + "{font-family:'JetBrains Mono',monospace;}" +
            "#" + PANEL_ID + " .hm-head{display:flex;justify-content:space-between;align-items:baseline;" +
            "gap:8px;font-size:9px;letter-spacing:.12em;color:var(--ash);text-transform:uppercase;margin-bottom:6px;}" +
            "#" + PANEL_ID + " .hm-brand{color:var(--amber);} " +
            "#" + PANEL_ID + " .hm-brand-r{color:var(--ash-dark);}" +
            "#" + PANEL_ID + " .hm-status{font-size:10px;line-height:1.5;color:var(--text);" +
            "letter-spacing:.02em;padding-bottom:10px;border-bottom:1px solid var(--line);margin-bottom:10px;}" +
            "#" + PANEL_ID + " .hm-status b{font-weight:700;color:var(--text);}" +
            "#" + PANEL_ID + " .hm-ok{color:#5ed685;}" +
            "#" + PANEL_ID + " .hm-bad{color:#e05c5c;}" +
            "#" + PANEL_ID + " .hm-amber{color:var(--amber);}" +
            "#" + PANEL_ID + " .hm-dim{color:var(--ash);}" +
            "#" + PANEL_ID + " .hm-sec{padding:9px 0;border-bottom:1px dashed var(--line);}" +
            "#" + PANEL_ID + " .hm-sec:last-child{border-bottom:none;padding-bottom:0;}" +
            "#" + PANEL_ID + " .hm-sec-h{display:flex;justify-content:space-between;align-items:baseline;" +
            "font-size:9px;font-weight:700;letter-spacing:.12em;color:var(--ash);text-transform:uppercase;" +
            "margin-bottom:7px;}" +
            "#" + PANEL_ID + " .hm-sec-r{color:var(--ash-dark);font-weight:400;letter-spacing:.06em;}" +
            "#" + PANEL_ID + " .hm-empty{font-size:9px;line-height:1.5;color:var(--ash);" +
            "border-left:2px solid var(--line-bright);padding-left:8px;}" +
            /* --- главные действия --- */
            "#" + PANEL_ID + " .hm-acts{display:flex;flex-direction:column;gap:5px;}" +
            "#" + PANEL_ID + " .hm-act{display:flex;align-items:center;gap:9px;width:100%;text-align:left;" +
            "background:var(--bg-panel-2);border:1px solid var(--line);border-left:2px solid var(--amber-dim);" +
            "padding:7px 9px;min-height:38px;cursor:pointer;color:var(--text);" +
            "font-family:'JetBrains Mono',monospace;transition:border-color .15s,background .15s;}" +
            "#" + PANEL_ID + " .hm-act:active{background:rgba(226,190,125,.1);border-left-color:var(--amber);}" +
            "#" + PANEL_ID + " .hm-act-n{flex:0 0 auto;font-size:9px;color:var(--amber-dim);letter-spacing:.06em;}" +
            "#" + PANEL_ID + " .hm-act-body{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px;}" +
            "#" + PANEL_ID + " .hm-act-t{font-size:11px;line-height:1.25;color:var(--text);overflow-wrap:anywhere;}" +
            "#" + PANEL_ID + " .hm-act-h{font-size:9px;line-height:1.25;color:var(--ash);overflow-wrap:anywhere;}" +
            "#" + PANEL_ID + " .hm-act-go{flex:0 0 auto;font-size:8px;letter-spacing:.08em;color:var(--amber);}" +
            /* --- кольца --- */
            "#" + PANEL_ID + " .hm-rings{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;}" +
            "#" + PANEL_ID + " .hm-ring-wrap{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0;}" +
            "#" + PANEL_ID + " .hm-ring{width:72px;height:72px;max-width:100%;}" +
            "#" + PANEL_ID + " .hm-ring-bg{fill:none;stroke:var(--line);stroke-width:5;}" +
            "#" + PANEL_ID + " .hm-ring-val{fill:none;stroke:var(--amber);stroke-width:5;stroke-linecap:butt;" +
            "transform:rotate(-90deg);transform-origin:36px 36px;" +
            "transition:stroke-dasharray .45s ease;animation:hm-ring-in .6s ease both;}" +
            "#" + PANEL_ID + " .hm-ring.empty .hm-ring-val{stroke:var(--line-bright);stroke-dasharray:0 999;}" +
            "#" + PANEL_ID + " .hm-ring-txt{fill:var(--text);font-size:13px;font-weight:700;" +
            "font-family:'JetBrains Mono',monospace;}" +
            "#" + PANEL_ID + " .hm-ring.empty .hm-ring-txt{fill:var(--ash);}" +
            "#" + PANEL_ID + " .hm-ring-cap{font-size:9px;font-weight:700;letter-spacing:.12em;color:var(--ash);}" +
            "#" + PANEL_ID + " .hm-ring-note{font-size:8px;line-height:1.3;color:var(--ash-dark);text-align:center;" +
            "overflow-wrap:anywhere;}" +
            "#" + PANEL_ID + " .hm-rings-note{font-size:9px;color:var(--ash);margin-top:6px;text-align:center;}" +
            "#" + PANEL_ID + " .hm-ring-parts{margin-top:7px;display:flex;flex-direction:column;gap:3px;border-top:1px solid var(--line);padding-top:6px;}" +
            "#" + PANEL_ID + " .hm-ring-pitem{font-size:8.5px;line-height:1.5;color:var(--ash);display:flex;gap:5px;}" +
            "#" + PANEL_ID + " .hm-ring-pname{flex:0 0 auto;color:var(--amber-dim);letter-spacing:.1em;}" +
            /* --- сила дня --- */
            "#" + PANEL_ID + " .hm-force{border-left:2px solid var(--amber);padding:2px 0 2px 10px;}" +
            "#" + PANEL_ID + " .hm-force-t{font-size:12px;line-height:1.45;color:var(--text);overflow-wrap:anywhere;}" +
            "#" + PANEL_ID + " .hm-force-th{font-size:8px;letter-spacing:.12em;color:var(--ash);" +
            "text-transform:uppercase;margin-top:4px;}" +
            /* --- пульс --- */
            "#" + PANEL_ID + " .hm-pulse{display:grid;grid-template-columns:repeat(7,1fr);gap:4px;" +
            "align-items:end;height:64px;}" +
            "#" + PANEL_ID + " .hm-bar-col{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;" +
            "height:100%;gap:2px;min-width:0;}" +
            "#" + PANEL_ID + " .hm-bar-v{font-size:8px;color:var(--ash);line-height:1;}" +
            "#" + PANEL_ID + " .hm-bar{display:block;width:100%;max-width:18px;background:var(--line-bright);" +
            "min-height:2px;transition:height .4s ease;}" +
            "#" + PANEL_ID + " .hm-bar.on{background:var(--amber-dim);}" +
            "#" + PANEL_ID + " .hm-bar.today{background:var(--amber);box-shadow:0 0 6px rgba(226,190,125,.45);}" +
            "#" + PANEL_ID + " .hm-bar.off{background:var(--line);}" +
            "#" + PANEL_ID + " .hm-bar-d{font-size:8px;color:var(--ash-dark);line-height:1;}" +
            "#" + PANEL_ID + " .hm-pulse-note{font-size:9px;color:var(--ash);margin-top:5px;}" +
            /* --- следующий шаг --- */
            "#" + PANEL_ID + " .hm-next{border:1px solid var(--line-bright);background:var(--bg-panel-2);" +
            "padding:8px 9px;}" +
            "#" + PANEL_ID + " .hm-next-why{font-size:8px;letter-spacing:.1em;color:var(--ash-dark);" +
            "text-transform:uppercase;margin-bottom:3px;}" +
            "#" + PANEL_ID + " .hm-next-t{font-size:12px;line-height:1.3;color:var(--amber-bright);" +
            "overflow-wrap:anywhere;margin-bottom:3px;}" +
            "#" + PANEL_ID + " .hm-next-x{font-size:9px;line-height:1.45;color:var(--ash);" +
            "overflow-wrap:anywhere;margin-bottom:7px;}" +
            "#" + PANEL_ID + " .hm-next-btn{width:100%;min-height:32px;background:transparent;" +
            "border:1px solid var(--amber);color:var(--amber);font-family:'JetBrains Mono',monospace;" +
            "font-size:9px;letter-spacing:.12em;cursor:pointer;transition:background .15s,color .15s;}" +
            "#" + PANEL_ID + " .hm-next-btn:active{background:var(--amber);color:#0b0b0d;}" +
            /* --- быстрые действия --- */
            "#" + PANEL_ID + " .hm-quick{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;}" +
            "#" + PANEL_ID + " .hm-q{display:flex;flex-direction:column;align-items:center;justify-content:center;" +
            "gap:2px;min-height:44px;padding:5px 2px;background:var(--bg-panel-2);" +
            "border:1px solid var(--line);color:var(--ash);cursor:pointer;" +
            "font-family:'JetBrains Mono',monospace;transition:border-color .15s,color .15s;" +
            "overflow-wrap:anywhere;}" +
            "#" + PANEL_ID + " .hm-q:active{border-color:var(--amber);color:var(--amber);}" +
            "#" + PANEL_ID + " .hm-q-ico{font-size:13px;line-height:1;color:var(--amber-dim);}" +
            "#" + PANEL_ID + " .hm-q-l{font-size:8px;line-height:1.2;letter-spacing:.06em;text-align:center;}" +
            "@media (min-width:720px){" +
            "#" + PANEL_ID + " .hm-quick{grid-template-columns:repeat(6,1fr);}" +
            "#" + PANEL_ID + " .hm-rings{max-width:420px;margin:0 auto;}" +
            "}" +
            "@keyframes hm-ring-in{from{stroke-dasharray:0 999;}to{}}" +
            "@media (prefers-reduced-motion:reduce){" +
            "#" + PANEL_ID + " .hm-ring-val," + "#" + PANEL_ID + " .hm-bar{animation:none;transition:none;}" +
            "}";
    }

    function injectCss() {
        try {
            if (!document.head || typeof document.createElement !== "function") return false;
            if (document.getElementById(STYLE_ID)) return true;
            var s = document.createElement("style");
            s.id = STYLE_ID;
            s.textContent = css();
            document.head.appendChild(s);
            return true;
        } catch (e) { return false; }
    }

    /* =================================================================
       7. ПАНЕЛЬ: вставка, поиск, отрисовка
       ================================================================= */

    function panelEl() {
        try { return document.getElementById(PANEL_ID); } catch (e) { return null; }
    }

    function ensurePanel() {
        try {
            if (!document || typeof document.createElement !== "function") return false;
            var p = panelEl();
            if (p) return true;
            var host = document.getElementById("view-home");
            if (!host) return false;
            p = document.createElement("div");
            p.id = PANEL_ID;
            p.className = "t-panel hm-panel";
            /* ПЕРВОЙ в #view-home — перед панелью помощника. */
            if (typeof host.insertBefore === "function") {
                host.insertBefore(p, host.firstChild || null);
            } else if (typeof host.appendChild === "function") {
                host.appendChild(p);
            } else {
                return false;
            }
            bindDelegation(p);
            return true;
        } catch (e) { return false; }
    }

    /* Делегирование кликов: одна функция на панель, никаких onclick. */
    function go(view) {
        var v = str(view);
        if (!v || !/^[a-z_]{2,20}$/.test(v)) return false;
        var target = null;
        try { target = document.getElementById("view-" + v); } catch (e) { target = null; }
        if (!target) return false;                     // раздел не смонтирован
        try {
            if (typeof switchView === "function") { switchView(v); return true; }
        } catch (e2) { /* падаем на запасной путь */ }
        try {
            if (typeof playSoftClick === "function") playSoftClick(660);
        } catch (e3) { /* тихо */ }
        try {
            var all = document.querySelectorAll ? document.querySelectorAll(".view") : [];
            for (var i = 0; i < all.length; i++) if (all[i].classList) all[i].classList.remove("active");
            var tgt = document.getElementById("view-" + v);
            if (tgt && tgt.classList) tgt.classList.add("active");
        } catch (e4) { /* тихо */ }
        return true;
    }

    function bindDelegation(p) {
        try {
            if (!p || typeof p.addEventListener !== "function") return;
            if (p.__hmBound) return;
            p.__hmBound = true;
            p.addEventListener("click", function (ev) {
                try {
                    var t = ev && ev.target;
                    var guard = 0;
                    while (t && guard < 6) {
                        var act = t.getAttribute ? t.getAttribute("data-act") : null;
                        if (act === "go") {
                            var view = t.getAttribute("data-view") || "";
                            go(view);
                            return;
                        }
                        t = t.parentNode;
                        guard++;
                    }
                } catch (e) { /* клик не должен ломать экран */ }
            });
        } catch (e) { /* тихо */ }
    }

    /* Единственная точка отрисовки. Не бросает исключение никогда. */
    function render() {
        try {
            var st = rootState();
            var p = panelEl();
            if (!p) {
                if (!ensurePanel()) return false;
                p = panelEl();
                if (!p) return false;
            }
            var s = snapshot();
            var html;
            try {
                html = buildHtml(s);
            } catch (eBuild) {
                /* Внутренняя ошибка сборки — показываем честную заглушку,
                   а не пустой экран и не мусор в разметке. */
                html = '<div class="hm-head"><span class="hm-brand">ГЛАВНАЯ // ЦЕНТР ДНЯ</span>'
                    + '<span class="hm-brand-r">' + esc(s ? s.today : "") + '</span></div>'
                    + '<div class="hm-empty">Пока нет данных для сводки — отметь привычку, запиши настроение или открой курс.</div>';
            }
            /* Сравнение с прошлой разметкой: лишние перерисовки мигают
               анимацией колец и столбиков. */
            if (p.__hmHtml === html) return true;
            p.__hmHtml = html;
            p.innerHTML = html;
            return true;
        } catch (e) {
            try { if (window.console && console.warn) console.warn("[home] render:", e && e.message); } catch (e2) {}
            return false;
        }
    }

    /* Публичный API модуля. */
    window.HomeModule = {
        render: render,
        ensurePanel: ensurePanel,
        /* Диагностика для проверок: снимок без побочных эффектов. */
        snapshot: function () {
            try { return snapshot(); } catch (e) { return null; }
        },
        lineOfDay: function (ts) { return lineOfDay(ts); },
        nextStep: function () {
            try { return nextStep(snapshot()); } catch (e) { return null; }
        },
        LINES: LINES
    };

    /* =================================================================
       8. ИНИЦИАЛИЗАЦИЯ
       ================================================================= */

    function init() {
        try {
            injectCss();
            ensurePanel();
            render();
        } catch (e) {
            try { if (window.console && console.warn) console.warn("[home] init:", e && e.message); } catch (e2) {}
        }
        window.__MODULES = window.__MODULES || {};
        window.__MODULES["home"] = true;
    }

    if (typeof document !== "undefined" && document.readyState === "loading") {
        try { document.addEventListener("DOMContentLoaded", init); }
        catch (e) { init(); }
    } else {
        init();
    }

    /* Модуль считается загруженным сразу: флаг не должен зависеть от DOM. */
    window.__MODULES = window.__MODULES || {};
    window.__MODULES["home"] = true;
})();
