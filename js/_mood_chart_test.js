// Проверка геометрии SVG-графика: NaN, границы, подписи, анимация.
const fs = require('fs');
const path = 'C:/Users/Daniil/Games/TelegramProject/life-os-frontend/js/mood.js';
// Маркер @@PART3@@ — вырезаем, чтобы не тащить UI в тест
let src = fs.readFileSync(path, 'utf8');
src = src.replace(/\s*\/\/ @@PART3@@\s*/, '\n');

const sandbox = `
const window = {};
const state = { moodLog: [], sleepLog: [] };
function escHtml(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
${src}
return { Core: window.__MOOD_CORE, state, buildChartSvg: window.__moodBuildChart, CHART: window.__moodChart, labelStepFor: window.__moodLabelStep };
`;
const S = new Function(sandbox)();
const { buildChartSvg, CHART, labelStepFor } = S;

let fail = 0;
function ok(name, cond, detail) {
  if (cond) console.log('  ok   ' + name);
  else { fail++; console.log('  FAIL ' + name + (detail !== undefined ? ' :: ' + JSON.stringify(detail) : '')); }
}
function mkLog(pairs) { return pairs.map(([d, s]) => ({ date: d, score: s, note: '', energy: null, anxiety: null })); }
function addDays(base, k) {
  const d = new Date(base + 'T00:00:00');
  d.setDate(d.getDate() + k);
  return d.toISOString().slice(0, 10);
}
// все числа в строке, округлённые до 2 знаков
function nums(html) {
  return (html.match(/-?\d+\.?\d*/g) || []).map(Number);
}
function checkNoNaN(html, label) {
  ok(label + ': нет NaN/Infinity', !/NaN|Infinity|undefined|null/.test(html), (html.match(/.{0,40}(NaN|Infinity|undefined|null).{0,40}/) || [])[0]);
}
// проверяет, что все cx/cy/x1/x2/точечные координаты внутри viewBox
function checkBounds(html, label, n) {
  const bad = [];
  const re = /(cx|cy|x1|y1|x2|y2)="(-?[\d.]+)"/g;
  let m;
  while ((m = re.exec(html))) {
    const v = parseFloat(m[2]);
    const isX = /x/.test(m[1]);
    const max = isX ? CHART.W : CHART.H;
    if (!isFinite(v) || v < -0.01 || v > max + 0.01) bad.push(m[1] + '=' + v);
  }
  // текстовые y тоже проверяем
  const re2 = /<text x="(-?[\d.]+)" y="(-?[\d.]+)"/g;
  while ((m = re2.exec(html))) {
    const x = parseFloat(m[1]), y = parseFloat(m[2]);
    if (x < CHART.L - 40 || x > CHART.R + 12 || y < 0 || y > CHART.H) bad.push('text(' + x + ',' + y + ')');
  }
  ok(label + ': координаты внутри viewBox', bad.length === 0, bad.slice(0, 5));
}

console.log('\n[пустой журнал]');
const e0 = buildChartSvg([], { uid: 't0' });
ok('0 записей -> empty', e0.empty === true && e0.n === 0);
ok('0 записей: текст «НУЖНО МИНИМУМ 2 ЗАПИСИ»', /НУЖНО МИНИМУМ 2 ЗАПИСИ/.test(e0.html));
checkNoNaN(e0.html, '0 записей');
checkBounds(e0.html, '0 записей', 0);

console.log('\n[1 запись]');
const e1 = buildChartSvg(mkLog([['2026-12-03', 7]]), { uid: 't1' });
ok('1 запись -> empty', e1.empty === true);
ok('1 запись: упомянуто «ЕСТЬ 1»', /ЕСТЬ 1/.test(e1.html));
ok('1 запись: показано значение 7/10', /7\/10/.test(e1.html));
ok('1 запись: НЕТ линии (нет деления на n-1)', !/class="mood-line"/.test(e1.html));
checkNoNaN(e1.html, '1 запись');
checkBounds(e1.html, '1 запись', 1);

console.log('\n[2 записи]');
const l2 = mkLog([['2026-12-02', 4], ['2026-12-03', 8]]);
const e2 = buildChartSvg(l2, { uid: 't2' });
ok('2 записи -> не empty', e2.empty !== true && e2.n === 2);
checkNoNaN(e2.html, '2 записи');
checkBounds(e2.html, '2 записи', 2);
const xs2 = [...e2.html.matchAll(/<circle class="[^"]*"|class="mood-dot[^"]*" cx="([\d.]+)" cy="([\d.]+)"/g)].map(m => [m[1], m[2]]);
ok('2 записи: ровно 2 точки', (e2.html.match(/class="mood-dot/g) || []).length === 2, (e2.html.match(/class="mood-dot/g) || []).length);
// Первая точка на левом краю, последняя на правом
const dotX = [...e2.html.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="[\d.]+" class="mood-dot/g)].map(m => +m[1]);
ok('2 записи: x[0] = L (40)', Math.abs(dotX[0] - CHART.L) < 0.01, dotX);
ok('2 записи: x[1] = R (346)', Math.abs(dotX[1] - CHART.R) < 0.01, dotX);
const dotY = [...e2.html.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="[\d.]+" class="mood-dot/g)].map(m => +m[2]);
// score 4 -> y = 16 + 184*(10-4)/9 = 138.67 ; score 8 -> y = 16 + 184*2/9 = 56.89
ok('2 записи: y(score=4) = 138.67', Math.abs(dotY[0] - (16 + 184 * 6 / 9)) < 0.01, dotY[0]);
ok('2 записи: y(score=8) = 56.89', Math.abs(dotY[1] - (16 + 184 * 2 / 9)) < 0.01, dotY[1]);
ok('2 записи: линия из 2 сегментов (M...L...), 1 L', /class="mood-line"/.test(e2.html) && (e2.html.match(/class="mood-line"/g) || []).length === 1);
const lineD = (e2.html.match(/<path d="((?:M|L)[^"]+)" class="mood-line"/) || [])[1] || '';
ok('2 записи: path начинается с M и содержит один L', /^M[\d.,]+ L[\d.,]+$/.test(lineD), lineD);
ok('2 записи: есть заливка (area)', /class="mood-area"/.test(e2.html));
ok('2 записи: есть средняя линия', /class="mood-avg-line"/.test(e2.html));
// среднее (4+8)/2 = 6 -> y = 16+184*4/9 = 97.78
const avgY = +(e2.html.match(/class="mood-avg-line" y1="([\d.]+)"/) || e2.html.match(/y1="([\d.]+)"[^>]*class="mood-avg-line"/) || [])[1];
ok('2 записи: средняя = 6.0 в тексте', /сред\. 6\.0/.test(e2.html), (e2.html.match(/сред\. [\d.]+/) || [])[0]);
ok('2 записи: 2 подписи дат', (e2.html.match(/class="mood-axis-text" text-anchor="(?:start|end|middle)">\d\d\.\d\d</g) || []).length === 2, (e2.html.match(/class="mood-axis-text" text-anchor="(?:start|end|middle)">\d\d\.\d\d/g) || []).length);
ok('анимация задана (stroke-dasharray)', /stroke-dasharray:\d+;stroke-dashoffset:\d+/.test(e2.html));

console.log('\n[30 записей]');
const l30 = mkLog(Array.from({ length: 30 }, (_, i) => [addDays('2026-11-04', i), (i % 10) + 1]));
const e30 = buildChartSvg(l30, { uid: 't30' });
ok('30 записей -> 30 точек', (e30.html.match(/class="mood-dot/g) || []).length === 30);
checkNoNaN(e30.html, '30 записей');
checkBounds(e30.html, '30 записей', 30);
const dx30 = [...e30.html.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="[\d.]+" class="mood-dot/g)].map(m => +m[1]);
ok('30 записей: первая x = L', Math.abs(dx30[0] - CHART.L) < 0.01, dx30[0]);
ok('30 записей: последняя x = R', Math.abs(dx30[29] - CHART.R) < 0.01, dx30[29]);
ok('30 записей: шаг ровный ~10.55', Math.abs((dx30[1] - dx30[0]) - (306 / 29)) < 0.02, dx30[1] - dx30[0]);
const labels30 = [...e30.html.matchAll(/class="mood-axis-text" text-anchor="(?:start|end|middle)">((?:0[1-9]|[12]\d|3[01])\.(?:0[1-9]|1[0-2]))</g)].map(m => m[1]);
ok('30 записей: подписей дат <= 8 (не каша)', labels30.length <= 8, labels30.length);
ok('30 записей: подписей >= 4', labels30.length >= 4, labels30.length);
ok('30 записей: подписаны начало и конец периода', labels30[0] === '03.11' && labels30[labels30.length - 1] === '02.12', labels30);

console.log('\n[более 30 записей -> берём последние 30]');
const l45 = mkLog(Array.from({ length: 45 }, (_, i) => [addDays('2026-10-01', i), 5]));
const e45 = buildChartSvg(l45, { uid: 't45' });
ok('45 записей -> на графике 30', e45.n === 30 && (e45.html.match(/class="mood-dot/g) || []).length === 30);
checkNoNaN(e45.html, '45 записей');

console.log('\n[крайние значения шкалы]');
const lEdge = mkLog([['2026-12-01', 1], ['2026-12-02', 10], ['2026-12-03', 1]]);
const eEdge = buildChartSvg(lEdge, { uid: 'tE' });
const ey = [...eEdge.html.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="[\d.]+" class="mood-dot/g)].map(m => +m[2]);
ok('score=1 -> y = B (200)', Math.abs(ey[0] - CHART.B) < 0.01, ey[0]);
ok('score=10 -> y = T (16)', Math.abs(ey[1] - CHART.T) < 0.01, ey[1]);
checkBounds(eEdge.html, 'крайние значения', 3);
// все равные значения -> средняя совпадает с линией, деления на 0 нет
const lSame = mkLog([['2026-12-01', 6], ['2026-12-02', 6], ['2026-12-03', 6], ['2026-12-04', 6]]);
const eSame = buildChartSvg(lSame, { uid: 'tS' });
checkNoNaN(eSame.html, 'все значения равны');
ok('равные значения: средняя = 6.0', /сред\. 6\.0/.test(eSame.html));
ok('равные значения: линия существует', /class="mood-line"/.test(eSame.html));

console.log('\n[цвета точек]');
// среднее (2+10+4)/3 = 5.33 ; 2 -> -3.33 (low), 10 -> +4.67 (high), 4 -> -1.33 (norm)
const lColor = mkLog([['2026-12-01', 2], ['2026-12-02', 10], ['2026-12-03', 4]]);
const eColor = buildChartSvg(lColor, { uid: 'tC' });
ok('провал (< среднего на 2+) -> mood-dot-low', /mood-dot-low/.test(eColor.html));
ok('выше среднего на 2+ -> mood-dot-high', /mood-dot-high/.test(eColor.html));
ok('около среднего -> mood-dot-norm', /mood-dot-norm/.test(eColor.html));
ok('последняя точка помечена is-last', /is-last/.test(eColor.html));

console.log('\n[шаг подписи дат]');
ok('n=2 -> шаг 1', labelStepFor(2) === 1);
ok('n=8 -> шаг 1', labelStepFor(8) === 1);
ok('n=9 -> шаг 2', labelStepFor(9) === 2, labelStepFor(9));
ok('n=30 -> шаг 5 (=> 6 подписей)', labelStepFor(30) === 5, labelStepFor(30));
ok('n=6 подписей <= 8', Math.ceil(30 / labelStepFor(30)) <= 8);

console.log('\n[худший случай: все 30 точек равны 1]');
const lFlat = mkLog(Array.from({ length: 30 }, (_, i) => [addDays('2026-11-04', i), 1]));
const eFlat = buildChartSvg(lFlat, { uid: 'tF' });
checkNoNaN(eFlat.html, '30 одинаковых');
checkBounds(eFlat.html, '30 одинаковых', 30);

console.log('\n[каждая запись по отдельности для n=1..30]');
let bad = [];
for (let n = 0; n <= 30; n++) {
  const log = Array.from({ length: n }, (_, i) => [addDays('2026-11-04', i), (i * 7 % 10) + 1]);
  const r = buildChartSvg(mkLog(log), { uid: 'n' + n });
  if (/NaN|Infinity|undefined/.test(r.html)) bad.push('n=' + n + ' NaN');
  if (n >= 2) {
    const dots = (r.html.match(/class="mood-dot/g) || []).length;
    if (dots !== n) bad.push('n=' + n + ' dots=' + dots);
  }
  const xs = [...r.html.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="[\d.]+" class="mood-dot/g)].map(m => +m[1]);
  for (const x of xs) if (x < CHART.L - 0.01 || x > CHART.R + 0.01) bad.push('n=' + n + ' x=' + x);
}
ok('n=0..30: ни одной NaN и ни одной точки вне области', bad.length === 0, bad.slice(0, 5));

console.log('\n[XSS в графике]');
const evil = mkLog([['2026-12-01', 5], ['2026-12-02', 6]]);
evil[0].date = '<img src=x onerror=alert(1)>';
const eX = buildChartSvg(evil, { uid: 'tX' });
ok('дата с HTML не попадает в SVG как тег', !/<img/.test(eX.html));

console.log('\n' + '-'.repeat(50));
console.log(fail ? 'ПРОВАЛОВ: ' + fail : 'ГЕОМЕТРИЯ ГРАФИКА ВЕРНА');
process.exit(fail ? 1 : 0);
