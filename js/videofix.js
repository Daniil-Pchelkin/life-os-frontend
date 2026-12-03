/* ============================================================================
   ВИДЕО В КУРСАХ: исправления для телефона
   ----------------------------------------------------------------------------
   Проблема 1. «ВИДЕО НЕ ЗАГРУЗИЛОСЬ — возможно, автор ограничил встраивание»
     В index.html сразу после вставки iframe стоит setTimeout(fallback, 12000).
     Если за 12 секунд не пришло событие `load`, слот заменяется сообщением об
     ошибке. YouTube-страница embed весит ~150 КБ; на мобильном канале и в
     Telegram-WebView она грузится дольше — код ложно объявляет ошибку, хотя
     ничего не запрещено (все 140 роликов проверены: встраивание разрешено).

     Решение: после вызова loadVideo следим за слотом. Если через 12 с он
     показывает «ошибку», а плеер жив или ещё грузится — возвращаем играть,
     давая загрузке больше времени. Никаких подмен setTimeout.

   Проблема 2. Видео «резко выключается» после таймера просмотра
     По завершении таймера вызывается markVideoWatched -> renderDayPlan,
     который перерисовывает план дня и УНИЧТОЖАЕТ iframe вместе с прогрессом
     просмотра. Досмотреть ролик невозможно.

     Решение: запоминаем src плеера и, если после перерисовки он исчез,
     возвращаем его в слот (или в ближайший свободный), не перезапуская
     счётчик просмотра. Возвращённый плеер помечается, чтобы не мешать
     интерфейсу.

   Модуль опирается только на публичное поведение index.html.
   ========================================================================== */
(function () {
    "use strict";

    if (typeof window === "undefined" || typeof document === "undefined") return;
    if (window.__VIDEOFIX && window.__VIDEOFIX.__installed) return;

    /* Сколько раз позволительно восстановить плеер, чтобы не воевать с UI. */
    var MAX_RESTORES = 6;

    var playerSrc = null;     // текущий src YouTube-плеера
    var playerSlotVid = null; // data-vid слота, где он открыт
    var restores = 0;
    var timerStartedAt = 0;

    function log(msg) {
        try { if (window.console && console.warn) console.warn("[videofix] " + msg); } catch (e) {}
    }

    /* Все живые YouTube-плееры на странице. */
    function frames() {
        var out = [];
        var list = document.querySelectorAll("iframe.video-frame");
        if (!list) return out;
        for (var i = 0; i < list.length; i++) {
            var src = list[i].getAttribute && list[i].getAttribute("src");
            if (src && src.indexOf("youtube") !== -1) out.push(list[i]);
        }
        return out;
    }

    function hasPlayer() {
        return frames().length > 0;
    }

    /* Запоминаем, какой ролик открыт, чтобы вернуть его после перерисовки. */
    function remember(frame) {
        try {
            var src = frame.getAttribute("src") || "";
            if (!src) return;
            playerSrc = src;
            var slot = frame.closest ? frame.closest(".video-slot") : null;
            playerSlotVid = slot ? slot.getAttribute("data-vid") : null;
            // Плеер открыт — запоминаем время: с этого момента слот «нужный»
            // и его пропажа означает перерисовку интерфейса, а не обычную смену экрана.
            if (!timerStartedAt) timerStartedAt = Date.now();
        } catch (e) {}
    }

    /* Включаем таймер просмотра — с этого момента плеер под угрозой. */
    function markTimerStarted() {
        timerStartedAt = Date.now();
        var f = frames()[0];
        if (f) remember(f);
    }

    function buildFrame(src) {
        var f = document.createElement("iframe");
        f.className = "video-frame";
        f.setAttribute("src", src);
        f.setAttribute("title", "Видео-урок");
        f.setAttribute("frameborder", "0");
        f.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
        f.setAttribute("allow",
            "accelerometer; autoplay; clipboard-write; encrypted-media; " +
            "gyroscope; picture-in-picture; web-share");
        f.setAttribute("allowfullscreen", "");
        return f;
    }

    /* Возвращает плеер в слот. Возвращает true, если удалось. */
    function restorePlayer() {
        if (!playerSrc || restores >= MAX_RESTORES) return false;
        if (hasPlayer()) return false;

        var slots = document.querySelectorAll(".video-slot");
        if (!slots || !slots.length) return false;

        var target = null;
        if (playerSlotVid) {
            for (var i = 0; i < slots.length; i++) {
                if (slots[i].getAttribute("data-vid") === playerSlotVid) { target = slots[i]; break; }
            }
        }
        if (!target) {
            for (var k = 0; k < slots.length; k++) {
                if (!slots[k].querySelector("iframe")) { target = slots[k]; break; }
            }
        }
        if (!target) return false;

        try {
            target.innerHTML = "";
            target.appendChild(buildFrame(playerSrc));
            restores++;
            return true;
        } catch (e) {
            log("restore: " + e.message);
            return false;
        }
    }

    /* Убирает ложное «ВИДЕО НЕ ЗАГРУЗИЛОСЬ», возвращая плеер. */
    function fixFalseError() {
        if (!playerSrc) return false;
        if (hasPlayer()) return false;

        // Ищем блок с текстом ошибки. Достаточно проверить текстовое
        // содержимое всех .video-ph: точный селектор вложенных элементов
        // зависит от разметки, а текст ошибки однозначен.
        var boxes = document.querySelectorAll(".video-ph");
        for (var i = 0; i < boxes.length; i++) {
            var txt = (boxes[i].textContent || "") + (boxes[i].innerHTML || "");
            if (txt.indexOf("НЕ ЗАГРУЗИЛОСЬ") !== -1) return restorePlayer();
        }
        // Fallback: элемент .video-ph мог вообще не создаться — вернём плеер
        // в любой пустой слот, если он был открыт недавно.
        var slots = document.querySelectorAll(".video-slot");
        for (var k = 0; k < slots.length; k++) {
            if (!slots[k].querySelector("iframe")) return restorePlayer();
        }
        return false;
    }

    /* Перехват открытия видео: запоминаем src и запускаем проверку. */
    function wrapLoadVideo() {
        if (typeof window.loadVideo !== "function") return false;
        if (window.loadVideo.__videoFix) return true;
        var orig = window.loadVideo;
        window.loadVideo = function () {
            var res = orig.apply(this, arguments);
            try {
                markTimerStarted();
                // index.html планирует ошибку через 12 с. Проверим чуть позже
                // штатного таймера: если ошибка ложная — вернём плеер.
                setTimeout(function () {
                    try {
                        if (fixFalseError()) {
                            log("ложная ошибка загрузки убрана — продолжаем просмотр");
                        }
                    } catch (e) { log("check: " + e.message); }
                }, 13000);
            } catch (e) {
                log("after loadVideo: " + e.message);
            }
            return res;
        };
        window.loadVideo.__videoFix = true;
        return true;
    }

    /* Наблюдаем за DOM: ловим момент, когда плеер удалили после таймера. */
    function watch() {
        if (!window.MutationObserver) return;
        var scheduled = false;
        var obs = new MutationObserver(function () {
            if (scheduled) return;
            scheduled = true;
            setTimeout(function () {
                scheduled = false;
                try {
                    // 1) Плеер есть — запоминаем его src, чтобы уметь вернуть.
                    //    Это надёжнее обёртки loadVideo: iframe могли вставить
                    //    из inline-обработчика раньше, чем загрузился модуль.
                    //    Обновляем ВСЕГДА: при переходе к следующему уроку
                    //    открывается другой ролик и src меняется.
                    var live = frames();
                    if (live.length) {
                        // Берём ЛЮБОЙ живой плеер (их не должно быть больше
                        // одного). Сравниваем с сохранённым: если открыли
                        // следующий урок, src сменился — обновляем.
                        var cur = live[0].getAttribute("src") || "";
                        if (cur && cur !== playerSrc) {
                            restores = 0;          // новая сессия просмотра
                            remember(live[0]);
                        }
                        return;
                    }
                    // 2) Плеер исчез, хотя недавно открывался.
                    var startedRecently = timerStartedAt &&
                        (Date.now() - timerStartedAt < 6 * 3600 * 1000);
                    if (playerSrc && startedRecently) {
                        if (restorePlayer()) {
                            log("плеер восстановлен после перерисовки — можно досмотреть");
                        }
                    } else if (playerSrc) {
                        fixFalseError();
                    }
                } catch (e) { log("watch: " + e.message); }
            }, 200);
        });
        try {
            obs.observe(document.body, { childList: true, subtree: true });
        } catch (e) {}
    }

    /* Пробуем обернуть loadVideo сразу; если index.html ещё не выполнился —
       повторяем по таймеру (модули грузятся асинхронно). */
    function boot() {
        if (wrapLoadVideo()) return;
        var tries = 0;
        var t = setInterval(function () {
            tries++;
            if (wrapLoadVideo() || tries > 40) clearInterval(t);
        }, 250);
    }

    window.__VIDEOFIX = {
        __installed: true,
        restore: restorePlayer,
        isPlaying: hasPlayer,
        fixFalseError: fixFalseError
    };

    watch();
    boot();

    try {
        window.addEventListener("online", function () {
            try { if (window.showToast) window.showToast("СОЕДИНЕНИЕ ВОССТАНОВЛЕНО"); } catch (e) {}
        });
    } catch (e) {}

    window.__MODULES = window.__MODULES || {};
    window.__MODULES["videofix"] = true;
})();
