// Проверка вычислительного ядра mood.js в изоляции (без DOM).
const fs = require('fs');
const path = 'C:/Users/Daniil/Games/TelegramProject/life-os-frontend/js/mood.js';
const src = fs.readFileSync(path, 'utf8');

const sandbox = `
const window = {};
const state = { moodLog: [], sleepLog: [] };
function escHtml(s){ return String(s==null?"":s); }
${src}
return { Core: window.__MOOD_CORE, state };
`;
const { Core, state } = new Function(sandbox)();

let fail = 0;
function ok(name, cond, detail) {
  if (cond) console.log('  ok   ' + name);
  else { fail++; console.log('  FAIL ' + name + (detail !== undefined ? ' :: ' + JSON.stringify(detail) : '')); }
}

console.log('\n[даты]');
ok('дата валидна', Core.isValidDateKey('2026-12-03'));
ok('31 февраля невалидно', !Core.isValidDateKey('2026-02-31'));
ok('29.02.2026 (не високосный) невалидно', !Core.isValidDateKey('2026-02-29'));
ok('29.02.2024 (високосный) валидно', Core.isValidDateKey('2024-02-29'));
ok('формат ДД.ММ.ГГГГ отвергнут', !Core.isValidDateKey('03.12.2026'));
ok('-1 месяц отвергнут', !Core.isValidDateKey('2026-13-01'));
ok('daysBetween 7 дней', Core.daysBetween('2026-11-24','2026-12-01') === 7, Core.daysBetween('2026-11-24','2026-12-01'));
ok('daysBetween через месяц', Core.daysBetween('2026-01-31','2026-03-01') === 29, Core.daysBetween('2026-01-31','2026-03-01'));

console.log('\n[нормализация]');
const raw = [
  { date: '2026-12-01', score: 7, note: 'ok' },
  { date: '2026-12-01', score: 9, note: 'дубль' },        // должен победить
  { date: '2026-11-30', score: 'x' },                     // мусор score
  { date: 'плохая', score: 5 },                           // мусор дата
  { date: '2026-11-29', score: 11 },                      // вне диапазона
  { date: '2026-11-28', score: 3.4, note: 'a'.repeat(500), energy: 9, anxiety: -2 },
  null, 'строка', 42
];
const n = Core.normalizeMood(raw);
ok('мусор отброшен, дубль схлопнут', n.length === 2, n);
ok('дубль даты = последняя запись', n.find(e => e.date === '2026-12-01').score === 9);
ok('сортировка по возрастанию', n[0].date === '2026-11-28' && n[1].date === '2026-12-01', n.map(e=>e.date));
ok('дробный score округлён', n[0].score === 3, n[0].score);
ok('note обрезан до 200', n[0].note.length === 200, n[0].note.length);
ok('energy вне 1..5 -> null', n[0].energy === null, n[0].energy);
ok('anxiety вне 1..5 -> null', n[0].anxiety === null, n[0].anxiety);

console.log('\n[средние]');
const mk = (arr) => arr.map(([d, s]) => ({ date: d, score: s }));
const today = '2026-12-03';
const log10 = Core.sortedLog.call({}, [])
// подменяем глобальный state через хелпер
function setLog(list) { state.moodLog = list; return Core.sortedLog(); }

const l = setLog(mk([
  ['2026-11-01', 2], ['2026-11-10', 10], ['2026-11-26', 6],
  ['2026-11-27', 8], ['2026-12-01', 5], ['2026-12-02', 9], ['2026-12-03', 7]
]));
ok('7 дней: (8+5+9+7)/4 = 7.25 (27.11..03.12)', Math.abs(Core.averageOver(l, 7, today) - 7.25) < 1e-9, Core.averageOver(l, 7, today));
ok('30 дней: все кроме ноября-01', Math.abs(Core.averageOver(l, 30, today) - (10+6+8+5+9+7)/6) < 1e-9, Core.averageOver(l, 30, today));
ok('90 дней: все 7', Math.abs(Core.averageOver(l, 90, today) - 47/7) < 1e-9, Core.averageOver(l, 90, today));
ok('пустой журнал -> null', Core.averageOver([], 7, today) === null);

const bw = Core.bestWorst(l);
ok('лучший день = 10 (11 ноя)', bw.best.score === 10 && bw.best.date === '2026-11-10', bw.best);
ok('худший день = 2 (1 ноя)', bw.worst.score === 2 && bw.worst.date === '2026-11-01', bw.worst);
const bwEmpty = Core.bestWorst([]);
ok('bestWorst пусто -> null', bwEmpty.best === null && bwEmpty.worst === null);

console.log('\n[тренд]');
// последние 7 суток (27.11..03.12): 8,5,9,7 => 7.25
// предыдущие 7 (20.11..26.11): 6 => 6.0  -> дельта +1.25 => up
const tr = Core.computeTrend(l, today);
ok('тренд up', tr.dir === 'up', tr);
ok('тренд cur=7.25', Math.abs(tr.cur - 7.25) < 1e-9, tr.cur);
ok('тренд prev=6', Math.abs(tr.prev - 6) < 1e-9, tr.prev);
ok('тренд delta=+1.25', Math.abs(tr.delta - 1.25) < 1e-9, tr.delta);

const flatLog = setLog(mk([['2026-11-25',5],['2026-12-02',5],['2026-12-03',5]]));
ok('дельта 0 -> stable', Core.computeTrend(flatLog, today).dir === 'stable');
const upSmall = setLog(mk([['2026-11-26',5],['2026-12-03',5.4]]));
ok('дельта +0.4 < порога -> stable', Core.computeTrend(upSmall, today).dir === 'stable');
const downLog = setLog(mk([['2026-11-26',9],['2026-12-03',4]]));
ok('дельта -5 -> down', Core.computeTrend(downLog, today).dir === 'down');
const onlyRecent = setLog(mk([['2026-12-02',6],['2026-12-03',7]]));
const tr2 = Core.computeTrend(onlyRecent, today);
ok('нет данных за прошлую неделю -> unknown', tr2.dir === 'unknown' && tr2.delta === null, tr2);

console.log('\n[серия >= 7]');
const streakLog = setLog(mk([
  ['2026-11-20', 8], ['2026-11-21', 7], ['2026-11-22', 9], ['2026-11-23', 6],
  ['2026-11-24', 7], ['2026-11-25', 8]
]));
ok('самая длинная серия = 3', Core.longestGoodStreak(streakLog).length === 3, Core.longestGoodStreak(streakLog));
ok('конец серии 22.11', Core.longestGoodStreak(streakLog).end === '2026-11-22');
const gapStreak = setLog(mk([['2026-11-20',8],['2026-11-21',8],['2026-11-25',8],['2026-11-26',8]]));
ok('пропуск дня прерывает серию (2, не 4)', Core.longestGoodStreak(gapStreak).length === 2, Core.longestGoodStreak(gapStreak));
ok('нет хороших дней -> 0', Core.longestGoodStreak(setLog(mk([['2026-12-01',3],['2026-12-02',5]]))).length === 0);

console.log('\n[распределение]');
const dist = Core.distribution(setLog(mk([['2026-12-01',1],['2026-12-02',3],['2026-12-03',4],['2026-12-04',6],['2026-12-05',7],['2026-12-06',10]])));
ok('низкое 2 / среднее 2 / высокое 2', dist.low === 2 && dist.mid === 2 && dist.high === 2 && dist.total === 6, dist);

console.log('\n[серия роста/падения]');
const runUp = setLog(mk([['2026-11-29',4],['2026-11-30',5],['2026-12-01',6],['2026-12-02',7],['2026-12-03',8]]));
const r1 = Core.recentRun(runUp);
ok('рост 4 шага подряд', r1.dir === 'up' && r1.steps === 4, r1);
const runMixed = setLog(mk([['2026-12-01',5],['2026-12-02',6],['2026-12-03',5]]));
ok('смена направления -> 1 шаг then stop', Core.recentRun(runMixed).dir === 'down' && Core.recentRun(runMixed).steps === 1, Core.recentRun(runMixed));
const runFlat = setLog(mk([['2026-12-01',5],['2026-12-02',5]]));
ok('равные значения -> flat', Core.recentRun(runFlat).dir === 'flat' && Core.recentRun(runFlat).steps === 0, Core.recentRun(runFlat));
const runGap = setLog(mk([['2026-11-20',3],['2026-12-03',9]]));
ok('пропуск дней -> нет серии', Core.recentRun(runGap).steps === 0, Core.recentRun(runGap));
ok('одна запись -> нет серии', Core.recentRun(setLog(mk([['2026-12-03',9]]))).steps === 0);

console.log('\n[корреляция со сном]');
function corr(moodPairs, sleepPairs) {
  setLog(mk(moodPairs));
  const l2 = Core.sortedLog();
  return Core.sleepCorrelation(l2, sleepPairs.map(([d,h]) => ({ date: d, hours: h })));
}
const c1 = corr(
  [['2026-11-20',4],['2026-11-21',5],['2026-11-22',9],['2026-11-23',8],['2026-11-24',3],['2026-11-25',7]],
  [['2026-11-20',5],['2026-11-21',5.5],['2026-11-22',8],['2026-11-23',7.5],['2026-11-24',4.5],['2026-11-25',6.5]]
);
ok('6 пар -> достаточно', c1.pairs === 6 && c1.enough, c1);
ok('короткий сон: 3 дня', c1.shortN === 3, c1.shortN);
ok('длинный сон: 2 дня', c1.longN === 2, c1.longN);
ok('среднее короче-6ч = (4+5+3)/3', Math.abs(c1.shortAvg - 4) < 1e-9, c1.shortAvg);
ok('среднее длиннее-7ч = 8.5', Math.abs(c1.longAvg - 8.5) < 1e-9, c1.longAvg);
ok('r = 0.9944 (проверено вручную по формуле Пирсона)', Math.abs(c1.r - 0.9943849620667559) < 1e-9, c1.r);
ok('r в диапазоне [-1;1]', c1.r >= -1 && c1.r <= 1, c1.r);
const cText = Core.sleepInsightText(c1);
ok('текст содержит "связь"', /связ/i.test(cText), cText);
ok('текст НЕ содержит "диагноз"/"депресс"', !/диагноз|депресс|расстройств/i.test(cText), cText);

const c2 = corr(
  [['2026-11-20',4],['2026-11-21',5],['2026-11-22',9]],
  [['2026-11-20',5],['2026-11-21',5.5],['2026-11-22',8]]
);
ok('3 пары < 5 -> enough=false', c2.enough === false, c2);
ok('мало данных -> текст "мало"', /мало/i.test(Core.sleepInsightText(c2)), Core.sleepInsightText(c2));

const c3 = corr([['2026-11-20',5],['2026-11-21',5],['2026-11-22',5],['2026-11-23',5],['2026-11-24',5]],
                [['2026-11-20',7],['2026-11-21',7],['2026-11-22',7],['2026-11-23',7],['2026-11-24',7]]);
ok('нулевая дисперсия -> r = null', c3.r === null, c3.r);
ok('нет записей сна -> мало данных', /мало/i.test(Core.sleepInsightText(corr([['2026-11-20',5]],[]))));

console.log('\n' + '-'.repeat(50));
console.log(fail ? 'ПРОВАЛОВ: ' + fail : 'ВСЕ ПРОВЕРКИ ЯДРА ПРОЙДЕНЫ');
process.exit(fail ? 1 : 0);
