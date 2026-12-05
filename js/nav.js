/* ============================================================================
   НАВИГАЦИЯ: док в 4 главных раздела + меню «ЕЩЁ»
   ----------------------------------------------------------------------------
   Проблема: модули (цели, дневник, привычки) добавляли свои кнопки в док.
   Кнопок стало 10 на узком экране — каждая шириной ~35 px, попасть трудно.

   Решение:
     * в доке остаются 4 главные вкладки крупными кнопками;
     * остальные разделы переезжают в нижнюю шторку «ЕЩЁ» с крупными
       пунктами (иконка + подпись + описание) и нормальной высотой нажатия;
     * шторку можно закрыть свайпом вниз, тапом по фону или Esc.

   Модуль не трогает разметку в index.html: он только переставляет уже
   существующие кнопки дока в контейнеры, поэтому остаётся совместимым
   с любым порядком загрузки.
   ========================================================================== */
(function () {
    "use strict";

    if (typeof window === "undefined" || typeof document === "undefined") return;
    if (window.__NAV && window.__NAV.__installed) return;

    /* Главные разделы: остаются в доке. Порядок = порядок на экране. */
    var PRIMARY = ["home", "courses", "arena", "vocab", "profile"];

    /* Оформление пунктов меню «ЕЩЁ»: короткая подпись и иконка.
       Неизвестная вкладка получит подпись из своей кнопки дока. */
    var META = {
        vocab: { label: "РЕЧЬ", icon: "◍", hint: "слова, скороговорки, дикция" },
        health: { label: "ЗДОРОВЬЕ", icon: "♥", hint: "давление, пульс, сон" },
        records: { label: "РЕКОРДЫ", icon: "★", hint: "личные достижения" },
        coach: { label: "КОУЧ", icon: "◆", hint: "план на день" },
        goals: { label: "ЦЕЛИ", icon: "◎", hint: "год, месяц, день" },
        diary: { label: "ДНЕВНИК", icon: "✎", hint: "личные записи" },
        habits: { label: "ПРИВЫЧКИ", icon: "◈", hint: "учёт и графики" },
        finance: { label: "ФИНАНСЫ", icon: "₽", hint: "траты, статистика, советник" },
        reports: { label: "ОТЧЁТЫ", icon: "▤", hint: "день, месяц, год и PDF" },
        energy: { label: "ЭНЕРГИЯ", icon: "⚡", hint: "когда ты в форме" }
    };

    var ORDER = ["finance", "reports", "energy", "health", "records", "coach", "goals", "diary", "habits"];

    var sheet = null;      // элемент шторки
    var isOpen = false;

    function log(msg) {
        try { if (window.console && console.warn) console.warn("[nav] " + msg); } catch (e) {}
    }

    function dock() {
        return document.querySelector(".bottom-dock");
    }

    /* --- подготовка стилей ------------------------------------------------ */
    function injectStyle() {
        if (!document.head || document.getElementById("nav-css")) return;
        var css = "" +
            /* док: 4 равные кнопки с большой зоной нажатия */
            ".bottom-dock.nav-enhanced{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;}" +
            ".bottom-dock.nav-enhanced .dock-btn{" +
            "min-height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;" +
            "gap:3px;font-size:9px;padding:8px 2px;border-right:1px solid var(--line);}" +
            ".bottom-dock.nav-enhanced .dock-btn .nav-ico{font-size:15px;line-height:1;}" +
            ".bottom-dock.nav-enhanced .dock-btn.active{background:var(--amber);color:#0b0b0d;}" +
            /* кнопка «ЕЩЁ» */
            ".bottom-dock.nav-enhanced .dock-more{position:relative;}" +
            ".bottom-dock.nav-enhanced .dock-more::after{" +
            "content:'';position:absolute;top:6px;right:8px;width:4px;height:4px;background:var(--amber);" +
            "border-radius:50%;opacity:0;}" +
            ".bottom-dock.nav-enhanced .dock-more.has-new::after{opacity:1;}" +
            /* шторка */
            ".nav-sheet{position:fixed;left:0;right:0;bottom:0;z-index:120;display:none;" +
            "background:#0d0d10;border-top:1px solid var(--amber);" +
            "box-shadow:0 -18px 50px rgba(0,0,0,.7);" +
            "font-family:'JetBrains Mono',monospace;" +
            "padding:0 0 calc(66px + env(safe-area-inset-bottom,0px));" +
            "transform:translateY(100%);transition:transform .22s ease;}" +
            ".nav-sheet.open{display:block;}" +
            ".nav-sheet.shown{transform:translateY(0);}" +
            ".nav-sheet-grab{display:flex;justify-content:center;padding:8px 0 4px;cursor:grab;}" +
            ".nav-sheet-grab i{display:block;width:36px;height:3px;background:var(--line-bright);border-radius:2px;}" +
            ".nav-sheet-title{display:flex;align-items:center;justify-content:space-between;" +
            "padding:2px 14px 8px;font-size:9px;letter-spacing:.1em;color:var(--ash);}" +
            ".nav-sheet-title b{color:var(--amber);font-weight:600;}" +
            ".nav-sheet-list{display:flex;flex-direction:column;gap:1px;background:var(--line);}" +
            ".nav-item{display:flex;align-items:center;gap:12px;padding:14px 16px;background:#0d0d10;" +
            "border:none;width:100%;text-align:left;cursor:pointer;" +
            "font-family:'JetBrains Mono',monospace;color:var(--text);" +
            "min-height:58px;transition:background .12s;}" +
            ".nav-item:active{background:rgba(226,190,125,.16);}" +
            ".nav-item.active{background:rgba(226,190,125,.1);}" +
            ".nav-item.active .nav-item-ico{color:var(--amber);border-color:var(--amber);}" +
            ".nav-item-ico{flex:0 0 34px;width:34px;height:34px;display:flex;align-items:center;" +
            "justify-content:center;border:1px solid var(--line-bright);color:var(--ash);font-size:15px;}" +
            ".nav-item-body{flex:1;min-width:0;}" +
            ".nav-item-label{display:block;font-size:11px;font-weight:700;letter-spacing:.04em;}" +
            ".nav-item-hint{display:block;font-size:8px;color:var(--ash);margin-top:2px;letter-spacing:.02em;}" +
            ".nav-item-go{color:var(--amber);font-size:14px;flex:0 0 auto;}" +
            /* затемнение под шторкой */
            ".nav-veil{position:fixed;inset:0;background:rgba(5,5,7,.66);z-index:110;" +
            "display:none;opacity:0;transition:opacity .2s ease;}" +
            ".nav-veil.open{display:block;}" +
            ".nav-veil.shown{opacity:1;}";
        var st = document.createElement("style");
        st.id = "nav-css";
        st.textContent = css;
        document.head.appendChild(st);
    }

    /* --- читаем кнопки, которые модули уже добавили в док ---------------- */
    function dockButtons() {
        var d = dock();
        if (!d || !d.querySelectorAll) return [];
        var out = [];
        var list = d.querySelectorAll(".dock-btn");
        for (var i = 0; i < list.length; i++) {
            var b = list[i];
            var view = b && b.getAttribute && b.getAttribute("data-view");
            if (!view || view === "__more") continue;
            out.push({ el: b, view: view });
        }
        return out;
    }

    function labelOf(view, btnEl) {
        if (META[view] && META[view].label) return META[view].label;
        // подпись = текст кнопки без номера
        var txt = (btnEl && btnEl.textContent ? btnEl.textContent : "").replace(/\d+/g, "").trim();
        return (txt || view).toUpperCase();
    }

    function iconOf(view) {
        return (META[view] && META[view].icon) || "▸";
    }

    function hintOf(view) {
        return (META[view] && META[view].hint) || "";
    }

    /* --- шторка ---------------------------------------------------------- */
    function buildSheet() {
        if (sheet) return sheet;
        if (!document.body) return null;
        var veil = document.createElement("div");
        veil.className = "nav-veil";
        veil.id = "nav-veil";
        veil.addEventListener("click", function () { closeSheet(); });

        var s = document.createElement("div");
        s.className = "nav-sheet";
        s.id = "nav-sheet";
        s.setAttribute("role", "dialog");
        s.setAttribute("aria-label", "Все разделы");

        var grab = document.createElement("div");
        grab.className = "nav-sheet-grab";
        grab.innerHTML = "<i></i>";

        var title = document.createElement("div");
        title.className = "nav-sheet-title";
        title.innerHTML = "<span>ВСЕ РАЗДЕЛЫ</span><b>ПРОВЕДИТЕ ВНИЗ — ЗАКРЫТЬ</b>";

        var list = document.createElement("div");
        list.className = "nav-sheet-list";
        list.id = "nav-sheet-list";

        s.appendChild(grab);
        s.appendChild(title);
        s.appendChild(list);

        // свайп вниз закрывает шторку
        attachSwipe(s, grab);

        document.body.appendChild(veil);
        document.body.appendChild(s);
        sheet = s;
        return s;
    }

    function attachSwipe(sheetEl, handle) {
        var startY = 0, dragging = false, delta = 0;
        function down(ev) {
            var p = ev.touches ? ev.touches[0] : ev;
            startY = p.clientY; dragging = true; delta = 0;
            sheetEl.style.transition = "none";
        }
        function move(ev) {
            if (!dragging) return;
            var p = ev.touches ? ev.touches[0] : ev;
            delta = Math.max(0, p.clientY - startY);
            sheetEl.style.transform = "translateY(" + delta + "px)";
        }
        function up() {
            if (!dragging) return;
            dragging = false;
            sheetEl.style.transition = "";
            sheetEl.style.transform = "";
            if (delta > 70) closeSheet();
        }
        var target = handle || sheetEl;
        target.addEventListener("touchstart", down, { passive: true });
        target.addEventListener("touchmove", move, { passive: true });
        target.addEventListener("touchend", up);
        target.addEventListener("mousedown", down);
        document.addEventListener("mousemove", move);
        document.addEventListener("mouseup", up);
    }

    function renderSheetList() {
        var list = document.getElementById("nav-sheet-list");
        if (!list) return;
        var items = [];
        var seen = {};
        var btns = dockButtons();

        // сначала известный порядок из ORDER, потом всё, что осталось
        var byView = {};
        btns.forEach(function (b) {
            if (PRIMARY.indexOf(b.view) !== -1) return;
            byView[b.view] = b;
            seen[b.view] = true;
        });
        ORDER.forEach(function (v) {
            if (byView[v]) items.push({ view: v, el: byView[v].el });
        });
        btns.forEach(function (b) {
            if (PRIMARY.indexOf(b.view) !== -1) return;
            if (items.some(function (it) { return it.view === b.view; })) return;
            items.push({ view: b.view, el: b.el });
        });

        var activeView = currentView();
        list.innerHTML = "";
        items.forEach(function (it) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "nav-item" + (it.view === activeView ? " active" : "");
            btn.setAttribute("data-nav-view", it.view);
            var hint = hintOf(it.view);
            btn.innerHTML =
                '<span class="nav-item-ico">' + iconOf(it.view) + '</span>' +
                '<span class="nav-item-body">' +
                    '<span class="nav-item-label">' + escapeHtml(labelOf(it.view, it.el)) + '</span>' +
                    (hint ? '<span class="nav-item-hint">' + escapeHtml(hint) + '</span>' : '') +
                '</span>' +
                '<span class="nav-item-go">›</span>';
            btn.addEventListener("click", function () {
                closeSheet();
                go(it.view);
            });
            list.appendChild(btn);
        });
    }

    function escapeHtml(s) {
        return String(s == null ? "" : s)
            .replace(/&/g, "&amp;").replace(/</g, "&lt;")
            .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    function openSheet() {
        buildSheet();
        if (!sheet) return;
        renderSheetList();
        var veil = document.getElementById("nav-veil");
        isOpen = true;
        sheet.classList.add("open");
        veil.classList.add("open");
        // на следующий кадр — плавный выезд
        try {
            requestAnimationFrame(function () {
                sheet.classList.add("shown");
                veil.classList.add("shown");
            });
        } catch (e) {
            sheet.classList.add("shown");
            veil.classList.add("shown");
        }
        var btn = document.querySelector(".dock-btn[data-view='__more']");
        if (btn) btn.classList.add("active");
    }

    function closeSheet() {
        if (!sheet || !isOpen) return;
        var veil = document.getElementById("nav-veil");
        isOpen = false;
        sheet.classList.remove("shown");
        if (veil) veil.classList.remove("shown");
        setTimeout(function () {
            if (!isOpen && sheet) sheet.classList.remove("open");
            if (veil) veil.classList.remove("open");
            // Подсветку обновляем ПОСЛЕ анимации, но только если шторку не
            // открыли заново. Раньше здесь не вызывался syncActive, и
            // выбранный раздел оставался без подсветки.
            if (!isOpen) syncActive();
        }, 220);
    }

    function currentView() {
        var els = document.querySelectorAll(".view.active");
        if (els && els.length) {
            var id = els[0].id || "";
            if (id.indexOf("view-") === 0) return id.slice(5);
        }
        return "";
    }

    /* Переключение вкладки: используем switchView из index.html, чтобы
       сохранить его побочные эффекты (звук, подсветка дока, renderAll). */
    function go(view) {
        try {
            if (typeof window.switchView === "function") {
                window.switchView(view);
            } else {
                // запасной путь без index.html
                var all = document.querySelectorAll(".view");
                for (var i = 0; i < all.length; i++) all[i].classList.remove("active");
                var target = document.getElementById("view-" + view);
                if (target) target.classList.add("active");
            }
        } catch (e) {
            log("не удалось открыть " + view + ": " + (e && e.message));
        }
        syncActive();
        // модули, которые рисуют лениво, дорисуются по своему sync
        try {
            if (view === "habits" && typeof window.HABITS_sync === "function") window.HABITS_sync();
        } catch (e) {}
    }

    /* --- перестройка дока ------------------------------------------------ */
    function enhanceDock() {
        var d = dock();
        if (!d) return false;

        var btns = dockButtons();
        if (!btns.length) return false;

        d.classList.add("nav-enhanced");

        // 1) прячем всё, что не главное
        var hasExtra = false;
        btns.forEach(function (b) {
            if (PRIMARY.indexOf(b.view) === -1) {
                b.el.style.display = "none";
                b.el.setAttribute("data-nav-hidden", "1");
                hasExtra = true;
            } else {
                b.el.style.display = "";
                b.el.removeAttribute("data-nav-hidden");
                // крупная иконка вместо мелкого номера
                tidyPrimaryButton(b);
            }
        });

        // 2) кнопка «ЕЩЁ»
        if (hasExtra) {
            var more = d.querySelector('.dock-btn[data-view="__more"]');
            if (!more) {
                more = document.createElement("button");
                more.className = "dock-btn dock-more";
                more.setAttribute("data-view", "__more");
                more.setAttribute("type", "button");
                more.innerHTML = '<span class="nav-ico">⋯</span>ЕЩЁ';
                more.addEventListener("click", function (ev) {
                    ev.preventDefault();
                    if (isOpen) closeSheet(); else openSheet();
                });
                d.appendChild(more);
            }
            more.style.display = "";
        }
        syncActive();
        return true;
    }

    var PRIMARY_ICON = {
        home: "◉", courses: "▣", arena: "⚔", profile: "☰",
        health: "♥", records: "★", coach: "◆"
    };

    function tidyPrimaryButton(b) {
        var el = b.el;
        if (!el || el.getAttribute("data-nav-tidy") === "1") return;
        var text = (el.textContent || "").replace(/\d+/g, "").trim();
        if (!text) return;
        el.innerHTML = '<span class="nav-ico">' + (PRIMARY_ICON[b.view] || "▸") + '</span>' +
                       escapeHtml(labelOf(b.view, null));
        el.setAttribute("data-nav-tidy", "1");
    }

    /* Подсветка активного раздела.

       Правило: подсвечивается ровно одна видимая кнопка.
         * открыта главная вкладка (home/courses/…) — она;
         * открыт любой раздел из «ЕЩЁ» — кнопка «ЕЩЁ».

       Скрытые кнопки надо явно гасить: switchView из index.html ставит
       .active по data-view и не знает, что кнопка спрятана — иначе
       подсвечивались бы и невидимая «ПРИВЫЧКИ», и «ЕЩЁ» одновременно. */
    function syncActive() {
        var view = currentView();
        var d = dock();
        if (d) {
            var all = d.querySelectorAll(".dock-btn");
            for (var i = 0; i < all.length; i++) {
                var v = all[i].getAttribute && all[i].getAttribute("data-view");
                if (!v) continue;
                var on;
                if (v === "__more") {
                    on = isOpen || (PRIMARY.indexOf(view) === -1 && view !== "");
                } else if (PRIMARY.indexOf(v) !== -1) {
                    on = (v === view);
                } else {
                    // скрытая кнопка раздела из меню «ЕЩЁ» не подсвечивается
                    on = false;
                }
                all[i].classList.toggle("active", on);
            }
        }
        if (isOpen) {
            var items = document.querySelectorAll(".nav-item");
            for (var j = 0; j < items.length; j++) {
                items[j].classList.toggle("active",
                    items[j].getAttribute("data-nav-view") === view);
            }
        }
    }

    /* --- следим за новыми кнопками -------------------------------------- */
    function watchDock() {
        var d = dock();
        if (!d) return;
        enhanceDock();
        // модули могут добавлять кнопки позже
        try {
            if (window.MutationObserver) {
                var mo = new MutationObserver(function () {
                    enhanceDock();
                });
                mo.observe(d, { childList: true });
            }
        } catch (e) {}
        // страховка на случай, если модуль загрузился совсем поздно
        setTimeout(enhanceDock, 1200);
        setTimeout(enhanceDock, 3000);
    }

    /* --- внешнее API ----------------------------------------------------- */
    window.__NAV = {
        __installed: true,
        open: openSheet,
        close: closeSheet,
        toggle: function () { if (isOpen) closeSheet(); else openSheet(); },
        enhance: enhanceDock,
        sync: syncActive,
        isOpen: function () { return isOpen; },
        PRIMARY: PRIMARY.slice()
    };

    document.addEventListener("keydown", function (ev) {
        if (ev && ev.key === "Escape" && isOpen) closeSheet();
    });

    /* Клик по любой док-кнопке обновляет подсветку */
    document.addEventListener("click", function (ev) {
        var t = ev && ev.target;
        while (t && t.getAttribute) {
            if (t.getAttribute("data-view") && t.classList && t.classList.contains("dock-btn")) {
                setTimeout(syncActive, 0);
                return;
            }
            t = t.parentNode;
        }
    }, true);

    function boot() {
        injectStyle();
        watchDock();
        buildSheet();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }

    window.__MODULES = window.__MODULES || {};
    window.__MODULES["nav"] = true;
})();
