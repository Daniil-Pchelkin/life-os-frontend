/* Временный тест логики habits.js (не часть проекта, удаляется после проверки). */
const fs = require('fs');
const path = 'C:/Users/Daniil/Games/TelegramProject/life-os-frontend/js/habits.js';
const src = fs.readFileSync(path, 'utf8');

const checks = [];
function ok(name, cond, detail) {
  checks.push({ name, cond: !!cond, detail });
  console.log((cond ? '  ok   ' : '  FAIL ') + name + (cond ? '' : ' :: ' + JSON.stringify(detail)));
}

// --- минимальный DOM-мок ---
function makeEl(tag) {
  const el = {
    tagName: (tag || 'div').toUpperCase(), id: '', className: '', _html: '',
    style: {}, dataset: {}, children: [], parentNode: null,
    classList: { _s: new Set(), add(c) { this._s.add(c); }, remove(c) { this._s.delete(c); }, contains(c) { return this._s.has(c); }, toggle(c, v) { v ? this._s.add(c) : this._s.delete(c); } },
    appendChild(c) { c.parentNode = el; el.children.push(c); return c; },
    insertBefore(c) { c.parentNode = el; el.children.unshift(c); return c; },
    setAttribute(k, v) { el[k === 'data-view' ? 'dataset' : k] = k === 'data-view' ? Object.assign({}, el.dataset, { view: v }) : v; },
    querySelector() { return null; }, querySelectorAll() { return []; },
    addEventListener() {}, remove() {},
  };
  Object.defineProperty(el, 'firstChild', { get() { return el.children[0] || null; } });
  Object.defineProperty(el, 'innerHTML', { get() { return el._html; }, set(v) { el._html = String(v); } });
  Object.defineProperty(el, 'textContent', { get() { return el._html; }, set(v) { el._html = String(v); } });
  return el;
}

const body = makeEl('body');
const head = makeEl('head');
const dock = makeEl('nav');
body.appendChild(dock);
const registry = {};
global.document = {
  readyState: 'complete', head, body, hidden: false,
  addEventListener() {},
  createElement: makeEl,
  querySelector(sel) {
    if (sel === '.bottom-dock') return dock;
    const m = /data-view="([^"]+)"/.exec(sel);
    if (m) return dock.children.find(c => c.dataset.view === m[1]) || null;
    return null;
  },
  getElementById(id) { return registry[id] || null; },
};
global.window = global;
window.document = document;

// элементы, которые создаёт модуль, регистрируем по id при вставке
const origCreate = document.createElement;
document.createElement = (tag) => {
  const e = origCreate(tag);
  const attrs = e.setAttribute;
  e.setAttribute = (k, v) => { attrs(k, v); };
  return e;
};
// section получает id через присваивание — перехватываем через defineProperty на объекте
const sectionSpy = [];
Object.defineProperty(makeEl('section'), 'x', {});

// state и API приложения
let savedCount = 0;
let lastToast = '';
window.state = {};
window.saveState = () => { savedCount++; };
window.showToast = (m) => { lastToast = m; };
window.escHtml = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/`/g, '&#96;');
window.playSoftClick = () => {};
window.burstParticles = () => {};
window.switchView = function () {};
window.renderAll = function () {};
window.confirm = () => true;

// грузим модуль
try {
  new Function(src)();
} catch (e) {
  console.log('ОШИБКА ЗАГРУЗКИ МОДУЛЯ:', e.message);
  process.exit(1);
}

const API = window.HABITS_api;
ok('модуль отметился в __MODULES', window.__MODULES && window.__MODULES.habits === true);
ok('API доступен', !!API);
ok('пустой state инициализирован', Array.isArray(state.habits) && Array.isArray(state.habitLog), state);

// --- служебные ---
const T = API.todayISO();
const D = (n) => API.shiftDay(T, n);   // день со сдвигом от сегодня

function setState(habits, log) {
  state.habits = habits;
  state.habitLog = log;
}
const H = (id, extra) => Object.assign({
  id, name: 'Привычка ' + id, kind: 'bad', unit: 'шт',
  dailyLimit: 2, costPerUnit: 10,
  startedAt: D(-60), quitDate: null, notes: ''
}, extra || {});

console.log('\n[1] валидация normalizeHabits');
{
  const out = API.normalizeHabits([
    { id: 'h1', name: 'x'.repeat(200), kind: 'weird', unit: 'u'.repeat(50), dailyLimit: 99999, costPerUnit: -5, startedAt: '2026-02-30', quitDate: 'abc' },
    { id: 'h1', name: 'дубль id', kind: 'good', dailyLimit: '5', costPerUnit: '1,5', startedAt: '2026-05-01' },
    { id: 'bad id!', name: '  пробелы   внутри  ', kind: 'bad' },
    { id: 'h4', name: '   ' },
    null, 'строка', 42,
  ]);
  ok('мусор отброшен, осталось 3', out.length === 3, out.length);
  ok('имя обрезано до 60', out[0].name.length === 60, out[0].name.length);
  ok('kind нормализован в bad', out[0].kind === 'bad');
  ok('единица обрезана до 16', out[0].unit.length === 16);
  ok('limit не выше 1000', out[0].dailyLimit === 1000, out[0].dailyLimit);
  ok('отрицательная цена -> null', out[0].costPerUnit === null, out[0].costPerUnit);
  ok('несуществующая дата 2026-02-30 -> сегодня', out[0].startedAt === T, out[0].startedAt);
  ok('кривой quitDate -> null', out[0].quitDate === null);
  ok('дубль id получил новый id', out[1].id !== 'h1', out[1].id);
  ok('строковый лимит распарсен', out[1].dailyLimit === 5, out[1].dailyLimit);
  ok('цена с запятой распарсена', out[1].costPerUnit === 1.5, out[1].costPerUnit);
  ok('пробелы схлопнуты', out[2].name === 'пробелы внутри', out[2].name);
  ok('id с пробелами заменён на безопасный', /^[A-Za-z0-9_-]{1,40}$/.test(out[2].id), out[2].id);
  const many = []; for (let i = 0; i < 80; i++) many.push({ id: 'p' + i, name: 'n' + i });
  ok('не больше 50 привычек', API.normalizeHabits(many).length === 50);
  ok('isDateKey: 2026-02-29 (не високосный) = false', API.isDateKey('2026-02-29') === false);
  ok('isDateKey: 2024-02-29 = true', API.isDateKey('2024-02-29') === true);
  ok('isDateKey: 2026-13-01 = false', API.isDateKey('2026-13-01') === false);
}

console.log('\n[2] normalizeLog');
{
  const habits = [{ id: 'h1', name: 'A' }, { id: 'h2', name: 'B' }];
  const log = API.normalizeLog([
    { date: '2026-12-01', habitId: 'h1', count: 2 },
    { date: '2026-12-01', habitId: 'h1', count: 3 },   // дубль -> сумма
    { date: '2026-12-01', habitId: 'ghost', count: 5 }, // удалённая привычка
    { date: '31.12.2026', habitId: 'h1', count: 1 },    // неверный формат
    { date: '2026-12-02', habitId: 'h1', count: 99999 },// обрезка до 1000
    { date: '2026-12-03', habitId: 'h1', count: -4 },   // отрицательное
    { date: '2026-12-03', habitId: 'h2', count: 1 },
    null,
  ], habits.map(h => Object.assign({ kind: 'bad' }, h)));
  ok('осталось 3 записи', log.length === 3, log);
  ok('дубль суммирован (2+3)', log.find(e => e.date === '2026-12-01').count === 5);
  ok('ghost отброшен', !log.some(e => e.habitId === 'ghost'));
  ok('count обрезан до 1000', log.find(e => e.date === '2026-12-02').count === 1000);
  ok('отрицательное не записано', !log.some(e => e.date === '2026-12-03' && e.habitId === 'h1'));
  ok('записи отсортированы по дате', log[0].date === '2026-12-01' && log[2].date === '2026-12-03');

  // ёмкость лога: 50 привычек × 100 дней = 5000 отметок, лог не должен обрезаться
  const many = [];
  for (let i = 0; i < 50; i++) for (let d = 1; d <= 100; d++) {
    many.push({ date: API.shiftDay('2026-06-01', d), habitId: 't' + i, count: 1 });
  }
  const tHabits = []; for (let i = 0; i < 50; i++) tHabits.push({ id: 't' + i });
  const big = API.normalizeLog(many, tHabits);
  ok('5000 записей укладываются, история не вытесняется', big.length === 5000, big.length);
  ok('запись count 0 не хранится', API.normalizeLog([{ date: '2026-12-01', habitId: 'h1', count: 0 }], [{ id: 'h1' }]).length === 0);
}

console.log('\n[3] серии: срывы, пустой лог, дни без записей');
{
  // лимит 2; сегодня T
  // -1: 3 (срыв), -2: 0, -3: 0, -4: 0  -> серия от вчера = 0 (вчера срыв)
  setState([H('h1', { dailyLimit: 2 })], [
    { date: '2026-01-01', habitId: 'h1', count: 5 },          // старый срыв
    { date: D(-4), habitId: 'h1', count: 1 },
    { date: D(-1), habitId: 'h1', count: 3 },
  ]);
  let s = API.computeSummary();
  ok('вчера был срыв -> текущая серия 0', s.habits[0].currentStreak === 0, s.habits[0].currentStreak);
  ok('срыв вчера попал в мотивацию', /Вчера был срыв/.test(API.buildMotivation(s).join(' | ')), API.buildMotivation(s));

  // срыв -5, далее 0 отметок (-4..-1) -> 4 дня "без превышения" (0 не превышает)
  setState([H('h1', { dailyLimit: 2 })], [
    { date: D(-5), habitId: 'h1', count: 4 },
    { date: D(-10), habitId: 'h1', count: 0 },
  ]);
  s = API.computeSummary();
  ok('дни без записей = 0 отметок, серия 4', s.habits[0].currentStreak === 4, s.habits[0].currentStreak);
  ok('лучшая серия учитывает хвост до срыва', s.habits[0].bestStreak >= 4, s.habits[0].bestStreak);

  // пустой лог -> серия от startedAt
  setState([H('h1', { dailyLimit: 2, startedAt: D(-9) })], []);
  s = API.computeSummary();
  ok('пустой лог: серия 9 от startedAt', s.habits[0].currentStreak === 9, s.habits[0].currentStreak);
  ok('пустой лог: best = 9', s.habits[0].bestStreak === 9, s.habits[0].bestStreak);
  ok('пустой лог: hasLog = false', s.hasLog === false);
  ok('пустой лог: motivation про отсутствие отметок', /ни одной отметки/.test(API.buildMotivation(s).join(' | ')));

  // ровно на лимите — не срыв
  setState([H('h1', { dailyLimit: 2, startedAt: D(-5) })], [
    { date: D(-1), habitId: 'h1', count: 2 },
    { date: D(-2), habitId: 'h1', count: 2 },
    { date: D(-3), habitId: 'h1', count: 3 },
    { date: D(-6), habitId: 'h1', count: 0 },
  ]);
  s = API.computeSummary();
  ok('count == лимит не срыв', s.habits[0].currentStreak === 2, s.habits[0].currentStreak);
  ok('best = 2 (дни до срыва)', s.habits[0].bestStreak === 2, s.habits[0].bestStreak);

  // привычка без лимита: любой count > 0 = срыв
  setState([H('h1', { dailyLimit: null, startedAt: D(-6) })], [
    { date: D(-1), habitId: 'h1', count: 1 },
    { date: D(-7), habitId: 'h1', count: 0 },
  ]);
  s = API.computeSummary();
  ok('без лимита: любая отметка разрывает серию', s.habits[0].currentStreak === 0, s.habits[0].currentStreak);
  ok('без лимита: срыв вчера в мотивации', /Вчера был срыв/.test(API.buildMotivation(s).join(' | ')));

  // полезная привычка: превышения не бывает
  setState([H('h1', { kind: 'good', dailyLimit: 1 })], [{ date: D(-1), habitId: 'h1', count: 50 }]);
  s = API.computeSummary();
  ok('полезная: срыв не бывает', s.habits[0].currentStreak === 0 && s.slipYesterdayName === null, s.habits[0].currentStreak);

  // несколько привычек: суммарная серия под контролем рвётся при превышении любой
  setState([H('a', { dailyLimit: 1 }), H('b', { dailyLimit: 5 })], [
    { date: D(-1), habitId: 'a', count: 1 },
    { date: D(-2), habitId: 'b', count: 9 },
  ]);
  s = API.computeSummary();
  ok('суммарная серия под контролем = 1 (вчера ок, позавчера превышение b)', s.totalStreak === 1, s.totalStreak);
  ok('срыв вчера не найден (вчера ok)', s.slipYesterdayName === null);

  // защиты от бесконечного цикла: startedAt в далёком прошлом
  setState([H('h1', { startedAt: '1970-01-01', dailyLimit: null })], []);
  const t0 = Date.now();
  s = API.computeSummary();
  const dt = Date.now() - t0;
  ok('очень длинная история считается быстро (<1000 мс)', dt < 1000, dt + ' мс');
  ok('серия ограничена предохранителем', s.habits[0].currentStreak <= 3650, s.habits[0].currentStreak);
}

console.log('\n[4] деньги');
{
  // цена 10 ₽; история ДО quitDate: 4 и 6 -> среднее 5 -> 50 ₽/день
  setState([H('h1', { costPerUnit: 10, quitDate: D(-9), startedAt: D(-30), dailyLimit: null })], [
    { date: D(-12), habitId: 'h1', count: 4 },
    { date: D(-11), habitId: 'h1', count: 6 },
  ]);
  let s = API.computeSummary();
  let r = s.habits[0];
  ok('дней воздержания после quitDate = 9 (завершённые)', r.saved.days === 9, r.saved.days);
  ok('средний расход 50 ₽/день', r.saved.rate === 50, r.saved.rate);
  ok('сэкономлено 450 ₽', r.saved.money === 450, r.saved.money);

  // без costPerUnit — экономия не считается
  setState([H('h1', { costPerUnit: null, quitDate: D(-9) })], []);
  s = API.computeSummary();
  ok('без цены: money = 0', s.habits[0].saved.money === 0 && s.savedTotal === 0);

  // нет истории, но есть лимит: средний расход = лимит × цена
  setState([H('h1', { costPerUnit: 20, dailyLimit: 3, startedAt: D(-4) })], []);
  s = API.computeSummary();
  ok('нет истории: расход = лимит×цена = 60', s.habits[0].saved.rate === 60, s.habits[0].saved.rate);
  ok('4 завершённых дня (-1..-4) -> 240 ₽', s.habits[0].saved.money === 240, s.habits[0].saved.money);

  // срыв внутри периода воздержания обрывает счёт дней
  setState([H('h1', { costPerUnit: 10, quitDate: D(-6), dailyLimit: null })], [
    { date: D(-3), habitId: 'h1', count: 1 },   // срыв
  ]);
  s = API.computeSummary();
  ok('срыв обрывает дни воздержания (2 дня: -1, -2)', s.habits[0].saved.days === 2, s.habits[0].saved.days);

  // фраза «сэкономлено» больше 1000
  setState([H('h1', { costPerUnit: 200, dailyLimit: 10, startedAt: D(-30) })], [
    { date: D(-40), habitId: 'h1', count: 10 },
  ]);
  s = API.computeSummary();
  const mot = API.buildMotivation(s).join(' | ');
  ok('экономия > 1000 попадает в мотивацию', /Сэкономлено/.test(mot), mot);
  ok('в фразе нет обещаний лечения', !/леч|вылеч|избавит|гарант|здоровье восстанов/i.test(mot), mot);
}

console.log('\n[5] средние и тренд');
{
  // последние 7 завершённых дней: -1..-4 по 2 (8), -5..-7 по 0 при лимите 100 -> без срывов
  const log = [];
  for (let i = 1; i <= 4; i++) log.push({ date: D(-i), habitId: 'h1', count: 2 });
  setState([H('h1', { dailyLimit: 100 })], log);
  const s = API.computeSummary();
  ok('avg7 = 8/7 = 1.143', Math.abs(s.avg7 - 8 / 7) < 0.001, s.avg7);
  ok('avg30 = 8/30 при пустых днях = 0 отметок', Math.abs(s.avg30 - 8 / 30) < 0.001, s.avg30);
  ok('тренд положительный (отметок стало больше)', s.trend7 > 0, s.trend7);
  ok('avg30 конечное число', isFinite(s.avg30), s.avg30);
}

console.log('\n[6] XSS / экранирование');
{
  const evil = '<img src=x onerror=alert(1)>';
  setState([H('h1', { name: evil, unit: '"><script>x</script>' })], []);
  // проверяем, что в списке нет ноды, но карточки формируются в renderView через innerHTML;
  // поэтому рендерим вручную: подменяем getElementById
  const box = makeEl('section'); box.id = 'view-habits';
  const list = makeEl('div'); list.id = 'hb-list';
  const motiv = makeEl('div'); motiv.id = 'hb-motiv';
  const chart = makeEl('div'); chart.id = 'hb-chart-box';
  const summary = makeEl('div'); summary.id = 'hb-summary';
  registry['view-habits'] = box; registry['hb-list'] = list;
  registry['hb-motiv'] = motiv; registry['hb-chart-box'] = chart; registry['hb-summary'] = summary;
  box.classList.add('active');
  window.__HABITS.render();
  const html = list.innerHTML + chart.innerHTML + summary.innerHTML + motiv.innerHTML;
  ok('имя экранировано (нет <img)', html.indexOf('<img') === -1, html.slice(0, 300));
  ok('тег не собран: нет "<" после экранирования', html.indexOf('&lt;img src=x onerror=alert(1)&gt;') !== -1);
  ok('нет «живого» onerror= (только escaped "onerror&#61;"-подобное)', !/\sonerror=/.test(html), (html.match(/.{40}onerror=.{20}/) || [''])[0]);
  ok('подсказка графика без сырого <', !/<\/?img/.test(html));
  ok('нет <script> из unit', html.indexOf('<script>') === -1);
  ok('нет кавычки, рвущей атрибут onclick', !/onclick="HABITS_add\('[^']*"/.test(list.innerHTML));
  ok('карточка отрисована', /hb-card/.test(list.innerHTML));
  ok('SVG-график отрисован', /<svg/.test(chart.innerHTML));
  ok('в графике 30 столбиков', (chart.innerHTML.match(/<rect/g) || []).length === 30, (chart.innerHTML.match(/<rect/g) || []).length);
}

console.log('\n[7] действия: +1 / −1 / удаление');
{
  const box = registry['view-habits']; box.classList.add('active');
  state.habits = []; state.habitLog = [];
  const nameInput = makeEl('input'); nameInput.id = 'hb-f-name'; nameInput.value = 'Сигареты';
  const kindSel = makeEl('select'); kindSel.id = 'hb-f-kind'; kindSel.value = 'bad';
  const unitInput = makeEl('input'); unitInput.id = 'hb-f-unit'; unitInput.value = 'шт';
  const limInput = makeEl('input'); limInput.id = 'hb-f-limit'; limInput.value = '5';
  const costInput = makeEl('input'); costInput.id = 'hb-f-cost'; costInput.value = '20';
  registry['hb-f-name'] = nameInput; registry['hb-f-kind'] = kindSel;
  registry['hb-f-unit'] = unitInput; registry['hb-f-limit'] = limInput; registry['hb-f-cost'] = costInput;
  const before = savedCount;
  window.HABITS_create();
  ok('привычка создана', state.habits.length === 1, state.habits);
  ok('состояние сохранено', savedCount > before);
  ok('поля формы очищены', nameInput.value === '');
  const id = state.habits[0].id;

  window.HABITS_add(id, 1);
  window.HABITS_add(id, 1);
  ok('+1 дважды -> count 2', state.habitLog.length === 1 && state.habitLog[0].count === 2, state.habitLog);
  window.HABITS_add(id, -1);
  ok('−1 -> count 1', state.habitLog[0].count === 1);
  window.HABITS_add(id, -1);
  ok('−1 до нуля удаляет запись', state.habitLog.length === 0, state.habitLog);
  window.HABITS_add(id, -1);
  ok('ниже нуля не уходит', state.habitLog.length === 0);
  for (let i = 0; i < 1200; i++) window.HABITS_add(id, 1);
  ok('счётчик сверху ограничен 1000', state.habitLog[0].count === 1000, state.habitLog[0].count);
  window.HABITS_reset(id);
  ok('сброс дня очищает запись', state.habitLog.length === 0);

  window.HABITS_add('нет-такой', 1);
  ok('несуществующая привычка не ломает', state.habitLog.length === 0);

  // удаление
  window.confirm = () => false;
  window.HABITS_remove(id);
  ok('отказ от confirm не удаляет', state.habits.length === 1);
  window.confirm = () => true;
  window.HABITS_remove(id);
  ok('confirm -> привычка удалена', state.habits.length === 0);
  ok('лог привычки вычищен', state.habitLog.length === 0);
}

console.log('\n[8] кнопка в нижнем меню');
{
  const btn = dock.children.find(c => c.dataset && c.dataset.view === 'habits');
  ok('кнопка habits добавлена в .bottom-dock', !!btn);
  ok('на кнопке номер 10', /<span class="dock-num">10<\/span>/.test(btn.innerHTML), btn.innerHTML);
}

const failed = checks.filter(c => !c.cond);
console.log('\n' + '-'.repeat(50));
console.log('Проверок: ' + checks.length + ', провалено: ' + failed.length);
process.exit(failed.length ? 1 : 0);
