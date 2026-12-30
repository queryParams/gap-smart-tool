(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- шапка, появление, активный раздел ---------- */
const top = $('#top');
const onScroll = () => top.classList.toggle('solid', scrollY > 20);
addEventListener('scroll', onScroll, { passive: true }); onScroll();

const rvObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rvObs.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach(e => rvObs.observe(e));

// меню разделов: главные — в шапке, остальные — в «Ещё»; на узком экране все — в «Разделы»
const navx = $('#navx'), navxB = $('#navxB'), navLinks = $$('.nav a, .navx-m a');
const navOpen = on => { navx.classList.toggle('open', on); navxB.setAttribute('aria-expanded', on); };
navxB.onclick = () => navOpen(!navx.classList.contains('open'));
$$('.navx-m a').forEach(a => a.addEventListener('click', () => navOpen(false)));
document.addEventListener('pointerdown', e => { if (!navx.contains(e.target)) navOpen(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && navx.classList.contains('open')) { navOpen(false); navxB.focus(); } });
const secObs = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  navLinks.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
  navxB.classList.toggle('on', !!$(`.navx-m a.on:not(.pri)`));
}), { rootMargin: '-45% 0px -50% 0px' });
$$('.navx-m a[href^="#"]').forEach(a => secObs.observe($(a.getAttribute('href'))));

/* ---------- иконки плашки ---------- */
const IC = {
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="m7.5 12.5 3 3 6-6.5"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5h.01"/></svg>',
  ask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v12H9l-5 4z"/><path d="M10 8.5a2 2 0 1 1 2.8 1.8c-.5.2-.8.6-.8 1.2M12 13.5h.01"/></svg>',
  mic: '<div class="lvl"><i></i><i></i><i></i><i></i></div>',
  no: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 22 20.5H2z"/><path d="M12 10v4.5M12 17.5h.01"/></svg>',
};

/* =========================================================
   ШТАТНАЯ ПОЛОСА ГУ: она внизу и с GAP — как в машине (раскладка из прошивки, 1920×80)
   ========================================================= */
// Климат машины в демо: его показывают и экран «Климат», и штатная полоса
const CL_DEF = { lt: 21.5, rt: 22.0, fan: 3, ls: 0, rs: 0, wheel: false, recirc: false, defrost: false };
const cl = { ...CL_DEF };
// Значки — картинки штатной полосы из прошивки (NavigationAC), одним спрайтом img/hubar.webp: [x, ширина] в px полосы.
// Температуры в спрайте — 18.0…26.0℃ шрифтом ГУ, как их пишет полоса.
const HB_W = 4268;
const HB_CELLS = {wm:[0,72],wl0:[76,72],wl1:[152,72],wl2:[228,72],wl3:[304,72],wl4:[380,72],wl5:[456,72],wl6:[532,72],wl7:[608,72],wl8:[684,72],ls0:[760,46],ls1:[810,46],rs0:[860,46],rs1:[910,46],music:[960,46],music_c:[1010,46],radio:[1060,46],radio_c:[1110,46],phone:[1160,46],phone_c:[1210,46],set:[1260,46],set_c:[1310,46],home:[1360,95],home_c:[1459,95],aqs:[1558,88],t0:[1650,150],t1:[1804,150],t2:[1958,150],t3:[2112,150],t4:[2266,150],t5:[2420,150],t6:[2574,150],t7:[2728,150],t8:[2882,150],t9:[3036,150],t10:[3190,150],t11:[3344,150],t12:[3498,150],t13:[3652,150],t14:[3806,150],t15:[3960,150],t16:[4114,150]};
// [ключ, x, ширина (px полосы), что откроется, подпись]: кнопка шире значка, значок — по центру, где он в прошивке
const HB_KEYS = [
  ['lt', 30, 150, 'Штатный климат', 'откроется на температуре водителя'],
  ['wind', 210, 72],
  ['ls', 295, 80, 'Штатный климат', 'откроется на подогреве сидений'],
  ['music', 660.5, 106, 'Штатная музыка', 'поверх GAP — кнопка руля и голос работают'],
  ['radio', 766.5, 106, 'Штатное радио', 'поверх GAP — кнопка руля и голос работают'],
  ['home', 872.5, 175, 'Штатный главный экран', 'GAP открывается с него значком, как любое приложение'],
  ['phone', 1047.5, 106, 'Телефон', 'поверх GAP — кнопка руля и голос работают'],
  ['set', 1153.5, 106, 'Штатные настройки', 'поверх GAP — кнопка руля и голос работают'],
  ['rs', 1545, 80, 'Штатный климат', 'откроется на подогреве сидений'],
  ['aqs', 1638, 88],
  ['rt', 1740, 150, 'Штатный климат', 'откроется на температуре пассажира'],
];
const bars = [];
const hbCell = (i, k) => { const [x, w] = HB_CELLS[k]; i.style.width = w / 19.2 + 'cqw'; i.style.backgroundPosition = -x / 19.2 + 'cqw 0'; };
const hbTemp = v => 't' + Math.round((v - 18) * 2);
function renderBar(b, v = b.live ? cl : CL_DEF) {
  const ic = k => b.querySelector(`[data-k=${k}] .hbi`);
  hbCell(ic('lt'), hbTemp(v.lt));
  hbCell(ic('rt'), hbTemp(v.rt));
  hbCell(b.querySelector('[data-k=wind] .hbi + .hbi'), 'wl' + v.fan);
  hbCell(ic('ls'), v.ls ? 'ls1' : 'ls0');
  hbCell(ic('rs'), v.rs ? 'rs1' : 'rs0');
}
function renderBars() {
  for (let n = bars.length; n--;) if (!bars[n].isConnected) bars.splice(n, 1);
  bars.forEach(b => renderBar(b));
}
// live — полоса показывает климат демо; остальные показывают то же, что снимки
function mountBar(after, live = false) {
  const b = el('div', 'hubar'); b.live = live;
  HB_KEYS.forEach(([k, x, w, t, s]) => {
    const n = el(t ? 'button' : 'div', 'hb');
    n.dataset.k = k; n.style.left = x / 19.2 + '%'; n.style.width = w / 19.2 + '%';
    const i = el('i', 'hbi'); n.append(i);
    if (HB_CELLS[k]) hbCell(i, k);
    if (k === 'wind') { hbCell(i, 'wm'); n.append(el('i', 'hbi')); }
    if (t) { n.type = 'button'; n.setAttribute('aria-label', t); n.addEventListener('click', e => { e.stopPropagation(); barToast(b, n, t, s); }); }
    b.append(n);
  });
  b.append(el('div', 'hbt'));
  after.classList.add('wbar');
  after.after(b);
  if (live) bars.push(b);
  renderBar(b);
  return b;
}
function barToast(b, n, t, s) {
  const box = b.querySelector('.hbt');
  box.innerHTML = `<b>${t}</b>${s ? `<small>${s}</small>` : ''}`;
  const bw = b.clientWidth, tw = box.offsetWidth, c = n.offsetLeft + n.offsetWidth / 2;
  box.style.left = Math.min(Math.max(c - tw / 2, 6), bw - tw - 6) + 'px';
  box.classList.add('on'); n.classList.add('tap');
  const k = n.dataset.k, i = n.querySelector('.hbi');
  if (HB_CELLS[k + '_c']) hbCell(i, k + '_c');
  clearTimeout(box.t); box.t = setTimeout(() => box.classList.remove('on'), 2600);
  setTimeout(() => { n.classList.remove('tap'); if (HB_CELLS[k + '_c']) hbCell(i, k); }, 220);
}

/* =========================================================
   ГЕРОЙ: живой экран из настоящих снимков; под ним — кнопка руля, голос и скорость
   ========================================================= */
const W = 1920, H = 640, RAIL_W = 196;
const RAIL = [
  { x: 16, y: 88, w: 166, h: 88, to: 'climate', tip: 'Климат' },
  { x: 16, y: 182, w: 166, h: 88, to: 'car', tip: 'Машина' },
  { x: 16, y: 280, w: 166, h: 86, to: 'aa', tip: 'Android Auto' },
  { x: 16, y: 372, w: 166, h: 90, to: 'settings', tip: 'Настройки' },
  { x: 16, y: 540, w: 166, h: 64, to: 'cover', tip: 'Часы: нажмите — откроется заставка' },
];
// Зоны — в координатах кадра 1920×640. go — переход, i — подсказка, act — действие на месте, back — «Назад».
const go = (x, y, w, h, to, tip) => ({ x, y, w, h, to, tip });
const i = (x, y, w, h, tip) => ({ x, y, w, h, info: 1, tip });
const act = (x, y, w, h, tip, fn) => ({ x, y, w, h, tip, fn });
const back = (to, x = 225, y = 22, w = 203, h = 90) => ({ x, y, w, h, to, tip: 'Назад' });
const S = {
  climate: { cap: '<b>Климат.</b> Температура — барабаном, обдув, подогревы руля и сидений — всё на одном экране. Здесь он живой: нажимайте.',
    hot: [i(340, 14, 590, 84, 'Как на штатном экране: питание, AUTO, кондиционер, MAX'),
          act(936, 8, 228, 96, 'Рециркуляция', () => clSet({ recirc: !cl.recirc })),
          act(1168, 8, 236, 96, 'Обдув лобового стекла', () => clSet({ defrost: !cl.defrost })),
          i(1410, 14, 370, 84, 'Обогрев заднего стекла и Sync — тоже здесь'),
          act(250, 190, 270, 128, 'Теплее на 0,5°', () => clTemp('lt', 0.5)),
          act(250, 322, 270, 128, 'Холоднее на 0,5°', () => clTemp('lt', -0.5)),
          act(1590, 190, 280, 128, 'Пассажиру теплее на 0,5°', () => clTemp('rt', 0.5)),
          act(1590, 322, 280, 128, 'Пассажиру холоднее на 0,5°', () => clTemp('rt', -0.5)),
          i(820, 145, 480, 320, 'Куда дует: в приложении — нажатием на ленту потока'),
          ...[1, 2, 3, 4, 5, 6, 7, 8].map(k => act(606 + (k - 1) * 106, 470, 97, 162, 'Обдув: ' + k, () => clSet({ fan: k }))),
          act(224, 508, 160, 124, 'Подогрев сиденья водителя: 1 → 2 → выкл', () => clSet({ ls: (cl.ls + 1) % 3 })),
          act(388, 508, 160, 124, 'Подогрев руля', () => clSet({ wheel: !cl.wheel })),
          act(1648, 508, 164, 124, 'Подогрев сиденья пассажира: 1 → 2 → выкл', () => clSet({ rs: (cl.rs + 1) % 3 }))] },
  car: { cap: '<b>Машина.</b> Окна, багажник, подсветка, старт-стоп и тема приборки. Справа — поездки. Открываются «Все поездки», «Подсветка», «Старт-стоп» и «Тема приборки».',
    hot: [i(229, 27, 281, 131, 'Закрыть все окна. Подписано, какое открыто'),
          i(229, 177, 281, 132, 'Проветрить: все окна на 10 %'),
          i(229, 329, 281, 131, 'Приоткрыть окно водителя. Долгое нажатие — размер щели'),
          i(229, 481, 281, 132, 'Багажник — только в P, открыть с переспросом'),
          i(640, 70, 300, 510, 'Положение каждого окна — прямо на машине'),
          i(1095, 50, 792, 55, 'Пробег и сколько осталось до ТО'),
          i(1095, 105, 792, 235, 'Поездка от запуска двигателя: сейчас и три последних'),
          go(1095, 350, 792, 64, 'journal', 'Все поездки'),
          go(1096, 431, 251, 183, 'light', 'Подсветка'), go(1365, 431, 252, 183, 'startstop', 'Старт-стоп'), go(1635, 431, 252, 183, 'theme', 'Тема приборки')] },
  journal: { cap: '<b>Журнал поездок.</b> Километры, время в пути, стоянки и средняя скорость — по дням, неделям и месяцам. Хранится год.',
    hot: [back('car', 230, 25, 425, 86),
          i(229, 130, 425, 70, 'Дни, недели или месяцы'),
          i(229, 215, 425, 380, 'Итоги за период: поездки, километры, время в пути, стоянки, средняя скорость'),
          i(720, 22, 535, 64, 'Что показать на графике: километры, время в пути или среднюю скорость'),
          i(1580, 22, 307, 64, 'Графиком или списком поездок'),
          i(820, 150, 1060, 360, 'В приложении нажатие на столбик показывает поездки этого дня')] },
  light: { cap: '<b>Подсветка.</b> 42 цвета — нажали, и подсветка сменилась. Или «по режиму вождения», как штатно.',
    hot: [back('car', 228, 25, 198, 108), i(446, 25, 711, 108, 'Включить или выключить подсветку'),
          i(1179, 25, 708, 108, 'Цвет по режиму вождения — как в штатной системе'), i(228, 150, 1660, 465, 'В приложении нажатие на цвет сразу меняет подсветку')] },
  startstop: { cap: '<b>Старт-стоп.</b> Не трогать, помнить последнее или всегда выключать — GAP сделает это при каждом запуске.',
    hot: [back('car'), i(1551, 25, 336, 86, 'Выключить старт-стоп прямо сейчас'), i(228, 135, 1660, 480, 'Что делать со старт-стопом при каждом запуске двигателя')] },
  theme: { cap: '<b>Тема приборки.</b> Штатная, по режиму вождения или свой цвет.',
    hot: [back('car'), i(228, 135, 1660, 480, 'Цвет приборной панели: штатный, по режиму вождения или свой')] },
  settings: { cap: '<b>Настройки.</b> Кнопка руля, сценарии, голос, звук, Wi-Fi и Bluetooth — прямо в приложении. Открываются «Кнопка руля», «Сценарии», «Голос», «Звук» и «Приложение».',
    hot: [go(225, 25, 256, 282, 'button', 'Кнопка руля'), go(506, 25, 256, 282, 'scenarios', 'Сценарии'),
          go(787, 25, 256, 282, 'voice', 'Голос'), go(1068, 25, 256, 282, 'sound', 'Звук'),
          i(1349, 25, 256, 282, 'Комплектация: чего нет в вашей машине, GAP спрячет и не будет включать'),
          i(1631, 25, 256, 282, 'Wi-Fi прямо в приложении — например, раздача с телефона для Android Auto'),
          i(224, 333, 256, 280, 'Bluetooth: сопряжённые телефоны и новые устройства'),
          go(505, 333, 256, 280, 'app', 'Приложение'),
          i(787, 333, 256, 280, 'Диагностические данные: журнал работы — сохранить на флешку и приложить к сообщению об ошибке'),
          i(1068, 333, 256, 280, 'Штатные настройки Android магнитолы'),
          i(1349, 333, 256, 280, 'Часовой пояс и время ГУ'),
          i(1631, 333, 256, 280, 'Условия использования и лицензия: перечитать или отозвать согласие')] },
  button: { cap: '<b>Кнопка руля.</b> Короткое, двойное и долгое нажатие — каждому своё действие. Нажмите на жест — откроется выбор действия.',
    hot: [back('settings'), go(228, 135, 537, 480, 'button-pick', 'Короткое нажатие — выбрать действие'),
          go(789, 135, 537, 480, 'button-pick', 'Двойное нажатие — выбрать действие'), go(1350, 135, 537, 480, 'button-pick', 'Долгое нажатие — выбрать действие')] },
  'button-pick': { cap: '<b>Действие на жест.</b> Подогревы, климат, подсветка, голос или свой сценарий. Занятое другим жестом — отмечено.',
    hot: [back('button', 228, 25, 315, 182), i(560, 25, 1330, 590, 'В приложении выбранное действие встаёт на этот жест')] },
  scenarios: { cap: '<b>Сценарии.</b> Несколько действий разом: по кнопке, по зажиганию, при запуске двигателя, голосом. И «вернуть как было».',
    hot: [back('settings'), i(1578, 25, 309, 86, 'Новый сценарий — до 30, создаются на стоянке'),
          i(225, 172, 780, 135, 'В приложении нажатие на карточку запускает сценарий'), go(1020, 195, 93, 90, 'scenario-edit', '✎ — настроить сценарий'), i(1132, 205, 94, 70, 'Сценарий по зажиганию или двигателю можно выключить на время'),
          i(225, 370, 890, 148, 'Сценарий работает: нажатие на карточку вернёт как было'), go(1131, 397, 93, 92, 'scenario-edit', '✎ — настроить сценарий'),
          i(1305, 140, 580, 150, 'Что работает сейчас и когда вернётся. «Вернуть сейчас» — сразу'), i(1305, 300, 580, 100, 'Что срабатывало сегодня')] },
  'scenario-edit': { cap: '<b>Сценарий.</b> Когда запускать, при каких условиях и что сделать. «Проверить» — выполнить сразу и посмотреть.',
    hot: [back('scenarios'), i(225, 140, 540, 470, 'Когда запускать: кнопка руля, зажигание, запуск двигателя или вручную'),
          i(787, 140, 540, 470, 'Только если: время, дни недели, подключённый телефон'),
          i(1350, 140, 540, 470, 'Что сделать: климат, окна, звук, Android Auto, открыть приложение — и через сколько вернуть как было'),
          i(1264, 25, 236, 86, 'Проверить: выполнить прямо сейчас'), i(1518, 25, 160, 86, 'Удалить сценарий'), go(1696, 25, 191, 86, 'scenarios', 'Сохранить')] },
  voice: { cap: '<b>Голос.</b> Распознаётся прямо на ГУ, без интернета. Если не уверен — переспросит. Открываются «Распознавание» и «Примеры команд».',
    hot: [back('settings', 228, 25, 398, 283),
          i(648, 25, 398, 283, 'Переспрашивать: всегда, когда сомневается, или никогда'), i(1068, 25, 398, 283, 'Отвечать голосом'),
          i(1488, 25, 398, 283, 'Сигналы начала и конца команды'),
          go(228, 331, 398, 284, 'models', 'Распознавание'), go(648, 331, 398, 284, 'commands', 'Примеры команд'),
          i(1068, 331, 398, 284, 'Открывать приложения голосом — включается здесь'), i(1488, 331, 398, 284, 'Как GAP сообщает о событиях: голосом или звуком, музыка в это время тише')] },
  models: { cap: '<b>Распознавание.</b> Встроенная Vosk работает сразу. Vosk+ и GigaAM точнее — их кладут на флешку установки.',
    hot: [back('voice'), i(228, 135, 1660, 480, 'Модель выбирается нажатием. Не загрузится — GAP вернётся на встроенную')] },
  commands: { cap: '<b>Что можно сказать.</b> Справочник команд по разделам. Порядок слов и падежи — свободные.',
    hot: [back('voice', 225, 25, 203, 98), i(440, 25, 1450, 100, 'Разделы справочника: температура, обдув, подогревы, окна, сценарии и другие'),
          i(225, 175, 1660, 150, 'Примеры фраз этого раздела')] },
  sound: { cap: '<b>Звук.</b> Эквалайзер самой машины — для всех источников, включая радио. Свои профили — до десяти.',
    hot: [back('settings'), go(440, 25, 729, 86, 'sound-profiles', 'Свои профили'), i(1191, 25, 696, 86, 'Штатные профили эквалайзера машины'),
          i(228, 135, 941, 480, 'Пять полос эквалайзера: в приложении точки тянут пальцем'), i(1191, 135, 696, 270, 'Глубокий бас, объём сцены, плотность: полосы тянут пальцем'),
          i(1191, 423, 338, 192, 'Тонкомпенсация усилителя'), i(1551, 423, 336, 192, 'Громкость по скорости')] },
  'sound-profiles': { cap: '<b>Свои профили звука.</b> До десяти: эквалайзер, бас, сцена, плотность, тонкомпенсация и громкость по скорости. Включаются нажатием и сценарием.',
    hot: [back('sound'), i(1534, 25, 353, 86, 'Сохранить то, что звучит сейчас, новым профилем'),
          i(225, 135, 1110, 480, 'Профиль включается нажатием, ✎ — изменить'), i(1383, 135, 505, 480, 'Что звучит сейчас')] },
  app: { cap: '<b>Приложение.</b> Заставка на ходу, обновление по воздуху, заводские настройки и удаление в одно нажатие.',
    hot: [back('settings'), i(228, 135, 537, 228, 'Заставка на ходу. Отключить можно только на стоянке, приняв риски на себя. Посмотреть — ползунок скорости под экраном'),
          i(789, 135, 537, 228, 'Уведомления: о запуске — плашкой и голосом, о смене трека — названием сверху на 4 секунды'), i(1350, 135, 537, 228, 'Обновление по воздуху: проверить и поставить — на стоянке'),
          i(228, 387, 537, 228, 'Вернуть заводские: тема приборки, тонкомпенсация, старт-стоп, объём сцены и плотность. Эквалайзер и подсветка остаются'),
          i(789, 387, 537, 228, 'Удалить GAP: вернёт заводские и удалит себя со всеми данными'), i(1350, 387, 537, 228, 'Жесты двумя пальцами на «Климате»')] },
  aa: { cap: '<b>Android Auto</b> с телефона по Wi-Fi — без проводов и без QDLink. На телефоне — бесплатный OvertakeLink.',
    hot: [i(247, 142, 540, 83, 'Что сейчас: ждём телефон, запускаем Android Auto, связь пропала'),
          i(247, 247, 750, 128, 'Как подключить — три шага'), i(247, 408, 303, 75, 'Остановить или снова начать поиск телефона'),
          i(1110, 183, 760, 272, 'Цепочка подключения: красным — где оборвалось и что проверить')] },
};
// Заставки поверх экрана: по часам или кнопке руля — без надписи, на ходу — с ней
const COVER = {
  sum: { cap: '<b>Заставка.</b> Нажали на часы — время, поездка, что играет и заряд телефона. Нажали ещё раз — вернулись. Открывается и кнопкой руля.',
    hot: [i(750, 342, 620, 56, 'Что играет сейчас: Bluetooth, радио или флешка'),
          i(1690, 25, 200, 52, 'Телефон и его заряд'),
          i(420, 410, 1280, 90, 'Поездка от запуска двигателя: в пути, проехали, средняя, сколько стояли')] },
  drive: { cap: '<b>Заставка на ходу.</b> Выше 15 км/ч экран закрывается: остаются время и поездка, а кнопка руля и голос работают. Откроется после полной остановки.',
    hot: [i(0, 84, RAIL_W, 448, 'На ходу меню не отвечает: управление — голосом и кнопкой руля')] },
};
const CHIPS = [['climate', 'Климат'], ['car', 'Машина'], ['journal', 'Журнал поездок'], ['cover', 'Заставка'], ['settings', 'Настройки'],
  ['button', 'Кнопка руля'], ['voice', 'Голос'], ['sound', 'Звук'], ['aa', 'Android Auto']];
const CHIP_OF = { scenarios: 'settings', 'scenario-edit': 'settings', app: 'settings', 'button-pick': 'button',
  models: 'voice', commands: 'voice', 'sound-profiles': 'sound', light: 'car', startstop: 'car', theme: 'car' };
const TOUR = [['climate', 5200], ['car', 5200], ['journal', 5000], ['cover', 5200], ['settings', 2600], ['button', 4200], ['settings', 1800],
  ['voice', 4200], ['settings', 1800], ['sound', 4600], ['aa', 4600]];

const proto = $('#proto'), tip = $('#tip'), finger = $('#finger'), cap = $('#huCap'), halo = $('#haloImg');
const pct = h => `left:${h.x / W * 100}%;top:${h.y / H * 100}%;width:${h.w / W * 100}%;height:${h.h / H * 100}%`;
mountBar(proto, true);
const layers = {};
Object.keys(S).forEach(id => {
  const img = el('img', 'layer'); img.alt = ''; img.decoding = 'async'; img.dataset.src = `img/${id}.webp`;
  proto.insertBefore(img, $('#splash')); layers[id] = img;
});
const load = id => { const i = layers[id]; if (!i.src) i.src = i.dataset.src; };

// --- живой климат: состояния вырезаны из снимков GAP, кадры одной кнопки — столбиком в одной картинке ---
const T_MIN = 18, T_MAX = 26;
const tFrame = v => Math.round((v - T_MIN) * 2);
const CL_UI = {
  lt: { src: 'tdrv', n: 17, x: 236, y: 204, w: 296, h: 232, k: tFrame },
  rt: { src: 'tpas', n: 17, x: 1584, y: 204, w: 296, h: 232, k: tFrame },
  fan: { src: 'fan', n: 8, x: 704, y: 468, w: 748, h: 164, k: v => v - 1 },
  ls: { src: 'seatl', n: 3, x: 224, y: 508, w: 160, h: 124, k: v => v },
  rs: { src: 'seatr', n: 3, x: 1648, y: 508, w: 164, h: 124, k: v => v },
  wheel: { src: 'wheel', n: 2, x: 388, y: 508, w: 160, h: 124, k: v => +v },
  recirc: { src: 'recirc', n: 2, x: 936, y: 8, w: 228, h: 96, k: v => +v },
  defrost: { src: 'defrost', n: 2, x: 1168, y: 8, w: 236, h: 96, k: v => +v },
};
const clBox = el('div', 'cl');
proto.insertBefore(clBox, $('#splash'));
function frame(c, k, dir) {
  if (!c.box) { c.box = el('div', 'st'); c.box.style.cssText = pct(c); clBox.append(c.box); }
  const old = c.box.lastElementChild;
  if (old && +old.dataset.k === k) return;
  const f = el('i'); f.dataset.k = k;
  f.style.cssText = `background-image:url(img/st/${c.src}.webp);background-size:100% ${c.n * 100}%;background-position:0 ${k / (c.n - 1) * 100}%`;
  c.box.append(f);
  if (!old) return;
  if (REDUCED) { old.remove(); return; }
  // барабан температуры проворачивается: выше — новое значение приходит сверху
  const o = { duration: dir ? 260 : 200, easing: 'cubic-bezier(.2,.8,.2,1)' };
  f.animate([{ opacity: 0, transform: `translateY(${-dir * 9}%)` }, { opacity: 1, transform: 'none' }], o);
  old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${dir * 9}%)` }], { ...o, fill: 'forwards' }).onfinish = () => old.remove();
}
function renderClimate(was = cl) {
  Object.entries(CL_UI).forEach(([key, c]) => frame(c, c.k(cl[key]), key === 'lt' || key === 'rt' ? Math.sign(cl[key] - was[key]) : 0));
}
function clSet(p) { const was = { ...cl }; Object.assign(cl, p); renderClimate(was); renderBars(); }
function clTemp(side, d) { clSet({ [side]: Math.min(T_MAX, Math.max(T_MIN, Math.round((cl[side] + d) * 2) / 2)) }); }

// --- заставка: створки, вспышка шва и луч — те же времена и кривая, что в приложении (DrivingLock) ---
const doors = el('div', 'doors', '<i class="dh dt"></i><i class="dh db"></i><i class="dglow"></i><i class="dseam"></i><i class="dbeam"></i><img class="dc" alt="">');
const rsum = el('img', 'rsum'); rsum.alt = '';
const rdim = el('i', 'rdim');
[rsum, rdim, doors].forEach(n => proto.insertBefore(n, $('#plq')));
const [dT, dB] = $$('.dh', doors), dGlow = $('.dglow', doors), dSeam = $('.dseam', doors), dBeam = $('.dbeam', doors), dC = $('.dc', doors);
const c01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
// cubic-bezier(.7, 0, .2, 1) — PathInterpolator створок
const shutter = p => {
  const bx = t => 3 * t * (1 - t) * (1 - t) * 0.7 + 3 * t * t * (1 - t) * 0.2 + t * t * t;
  const by = t => 3 * t * t * (1 - t) + t * t * t;
  let lo = 0, hi = 1, t = p;
  for (let n = 0; n < 24; n++) { t = (lo + hi) / 2; if (bx(t) < p) lo = t; else hi = t; }
  return by(t);
};
const flash = p => p <= 0 || p >= 1 ? 0 : p < 0.25 ? p / 0.25 : 1 - (p - 0.25) / 0.75;
const D = { closed: 0, alpha: 0, raf: 0 };
function drawDoors(seam, beam) {
  dT.style.transform = dB.style.transform = `scaleY(${D.closed})`;
  const s = D.closed > 0.98 ? seam : 0;
  dSeam.style.opacity = s; dGlow.style.opacity = s * 90 / 255;
  if (beam >= 0 && D.closed > 0.98) {
    const w = doors.clientWidth, bw = dBeam.offsetWidth;
    dBeam.style.transform = `translateX(${-bw + beam * (w + bw)}px)`;
    dBeam.style.opacity = beam < 0.15 ? beam / 0.15 : beam > 0.85 ? (1 - beam) / 0.15 : 1;
  } else dBeam.style.opacity = 0;
  dC.style.opacity = D.alpha;
}
function runDoors(closing) {
  cancelAnimationFrame(D.raf);
  doors.classList.add('on');
  proto.classList.add('moving');
  if (REDUCED) { D.closed = D.alpha = closing ? 1 : 0; drawDoors(0, -1); proto.classList.remove('moving'); if (!closing) doors.classList.remove('on'); return; }
  const from = D.closed, aFrom = D.alpha, ms = closing ? 1950 : 950, t0 = performance.now();
  const step = now => {
    const t = Math.min(now - t0, ms);
    let seam, beam = -1;
    if (closing) {
      D.closed = Math.max(from, shutter(c01(t / 750)));
      seam = flash(c01((t - 600) / 1000));
      if (t >= 550 && t <= 1450) beam = (t - 550) / 900;
      D.alpha = Math.max(aFrom, c01((t - 1350) / 600));
    } else {
      D.alpha = aFrom * (1 - c01(t / 200));
      seam = flash(c01(t / 500)) * from;
      D.closed = from * (1 - shutter(c01((t - 200) / 750)));
    }
    drawDoors(seam, beam);
    if (t < ms) { D.raf = requestAnimationFrame(step); return; }
    proto.classList.remove('moving');
    if (!closing) doors.classList.remove('on');
  };
  D.raf = requestAnimationFrame(step);
}
// нажали на заставку — она «дышит», как в приложении
doors.addEventListener('click', () => { if (!REDUCED) dC.animate([{ transform: 'none' }, { transform: 'scale(1.03)', offset: 0.37 }, { transform: 'none' }], { duration: 600, easing: 'ease-out' }); });

// кто закрывает экран: на ходу (выше 15 км/ч, до полной остановки) или водитель — часами и кнопкой руля
let cov = null, asked = false, locked = false;
function syncCover() {
  const want = locked ? 'drive' : asked ? 'sum' : null;
  rsum.classList.toggle('on', want === 'sum');
  rdim.classList.toggle('on', want === 'drive');
  if (want) dC.src = `img/st/cov-${want}.webp`;
  if (want === cov) return;
  const was = cov; cov = want;
  if (!was) runDoors(true); else if (!want) runDoors(false);
  renderHots(); setCap(); markChip();
}
const toggleSummary = () => { if (!locked) { asked = !asked; syncCover(); } };

const tourBox = $('#tour');
const chipBtns = {};
CHIPS.forEach(([id, label]) => {
  const b = el('button', null, label + '<i></i>');
  b.onclick = () => { stopTour(); if (locked) setSpeed(0); show(id); };
  tourBox.append(b); chipBtns[id] = b;
});
const playBtn = el('button', null, '⏵ Показ'); playBtn.title = 'Автопоказ';
playBtn.onclick = () => touring ? stopTour() : startTour();
tourBox.append(playBtn);

let cur = null, tipTimer;
function hots() {
  if (cov === 'drive') return COVER.drive.hot;
  const rail = RAIL.map(r => r.to === 'cover' && cov === 'sum' ? { ...r, tip: 'Часы: нажмите ещё раз — вернётесь' } : r);
  if (cov === 'sum') return [...rail, ...COVER.sum.hot];
  return [...rail.filter(r => r.to !== cur), ...S[cur].hot];
}
// подсказка целиком в кадре: над зоной, иначе под ней, иначе по центру зоны
function showTip(h, ms) {
  tip.textContent = h.tip;
  const sw = proto.clientWidth, sh = proto.clientHeight, pad = Math.max(6, sw * 0.008);
  const tw = tip.offsetWidth, th = tip.offsetHeight;
  const x = h.x / W * sw, y = h.y / H * sh, w = h.w / W * sw, hh = h.h / H * sh;
  let top = y - th - pad;
  if (top < pad) top = y + hh + pad;
  if (top + th > sh - pad) top = y + hh / 2 - th / 2;
  tip.style.left = Math.min(Math.max(x + w / 2 - tw / 2, pad), sw - tw - pad) + 'px';
  tip.style.top = Math.min(Math.max(top, pad), sh - th - pad) + 'px';
  tip.classList.add('on');
  clearTimeout(tipTimer); if (ms) tipTimer = setTimeout(() => tip.classList.remove('on'), ms);
}
function tapFx(h) {
  finger.style.left = (h.x + h.w / 2) / W * 100 + '%'; finger.style.top = (h.y + h.h / 2) / H * 100 + '%';
  finger.classList.remove('go'); void finger.offsetWidth; finger.classList.add('go');
}
function renderHots() {
  $$('.hot', proto).forEach(h => h.remove());
  hots().forEach(h => {
    const d = el('div', 'hot' + (h.info ? ' info' : '')); d.style.cssText = pct(h); d.tabIndex = 0;
    d.setAttribute('role', 'button'); d.setAttribute('aria-label', h.tip);
    const run = () => {
      stopTour();
      if (h.info) { showTip(h, 3200); return; }
      tapFx(h); tip.classList.remove('on');
      if (h.fn) h.fn();
      else if (h.to === 'cover') toggleSummary();
      else setTimeout(() => show(h.to), 160);
    };
    d.onclick = run; d.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); run(); } };
    d.onmouseenter = () => !touring && showTip(h); d.onmouseleave = () => tip.classList.remove('on');
    proto.append(d);
  });
}
// подпись сменяется наплывом: старая гаснет, пока проявляется новая, — без пустого мгновения
function setCap() {
  const html = cov ? COVER[cov].cap : S[cur].cap;
  if (cap.dataset.html === html) return;
  cap.dataset.html = html;
  const old = [...cap.children], n = el('span', null, html);
  cap.append(n);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    n.classList.add('on');
    old.forEach(o => { o.classList.remove('on'); setTimeout(() => o.remove(), 400); });
  }));
}
function markChip() {
  const chip = cov === 'sum' ? 'cover' : CHIP_OF[cur] || cur;
  Object.entries(chipBtns).forEach(([k, b]) => b.classList.toggle('on', k === chip));
}
function show(id) {
  if (id === 'cover') { if (!locked) { asked = true; syncCover(); } return; }
  // переход в раздел убирает заставку по кнопке, как в приложении
  if (asked) { asked = false; syncCover(); }
  if (id === cur) return;
  load(id);
  if (cur) layers[cur].classList.remove('on');
  layers[id].classList.add('on');
  clBox.classList.toggle('on', id === 'climate');
  cur = id;
  renderHots(); setCap(); markChip();
  halo.style.opacity = 0; setTimeout(() => { halo.src = layers[id].src; halo.style.opacity = 1; }, 300);
}

let touring = false, tourI = 0, tourTimer, heroVisible = true;
function runChip(ms) {
  const b = chipBtns[cov === 'sum' ? 'cover' : CHIP_OF[cur] || cur]; if (!b) return;
  b.classList.remove('run'); void b.offsetWidth; b.style.setProperty('--dur', ms + 'ms'); b.classList.add('run');
}
function tourStep() {
  if (!touring) return;
  const [, ms] = TOUR[tourI];
  runChip(ms);
  tourTimer = setTimeout(() => {
    if (!touring) return;
    if (!heroVisible || document.hidden) { tourStep(); return; }
    tourI = (tourI + 1) % TOUR.length;
    const next = TOUR[tourI][0];
    if (S[next]) load(next);
    const h = hots().find(x => x.to === next && !x.info);
    if (h) tapFx(h);
    setTimeout(() => { show(next); tourStep(); }, h ? 420 : 0);
  }, ms);
}
function startTour() {
  touring = true; playBtn.textContent = '⏸ Пауза';
  const i = TOUR.findIndex(t => t[0] === (cov === 'sum' ? 'cover' : cur)); tourI = i < 0 ? 0 : i;
  tourStep();
}
function stopTour() {
  if (!touring) return;
  touring = false; clearTimeout(tourTimer); playBtn.textContent = '⏵ Показ';
  $$('button', tourBox).forEach(b => b.classList.remove('run'));
}
new IntersectionObserver(es => { heroVisible = es[0].isIntersecting; }).observe(proto);

// заставка при загрузке
const hu = $('#hu'), splash = $('#splash');
requestAnimationFrame(() => setTimeout(() => hu.classList.add('in'), 80));
load('climate'); load('car');
setTimeout(() => splash.classList.add('go'), REDUCED ? 0 : 500);
setTimeout(() => {
  show('climate'); renderClimate(); splash.classList.add('off');
  Object.keys(S).forEach(load);
  rsum.src = 'img/st/rail-sum.webp';
  ['sum', 'drive'].forEach(k => { new Image().src = `img/st/cov-${k}.webp`; });
}, REDUCED ? 200 : 2000);
setTimeout(() => { if (!REDUCED) startTour(); }, 3200);

/* ---------- плашка GAP: так приложение показывает, что сделало ---------- */
const plqEl = $('#plq'), plqIc = $('#plqIc'), plqT = $('#plqT'), plqS = $('#plqS'), plqYN = $('#plqYN'), plqBar = $('#plqBar');
let plqTimer, plqBarAnim, seq = 0;
function plaque({ ic = 'ok', t, s = '', hold = 2800, yn = null, bar = 0 }) {
  clearTimeout(plqTimer); if (plqBarAnim) plqBarAnim.cancel();
  plqIc.innerHTML = IC[ic]; plqT.textContent = t; plqS.textContent = s;
  plqYN.innerHTML = ''; plqBar.hidden = !bar; plqEl.classList.toggle('hasbar', !!bar);
  if (yn) {
    const no = el('button', null, 'Нет'), yes = el('button', 'y', 'Да');
    no.onclick = () => yn(false); yes.onclick = () => yn(true);
    plqYN.append(no, yes);
  }
  if (bar && plqBar.firstChild.animate) plqBarAnim = plqBar.firstChild.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: bar, easing: 'linear', fill: 'forwards' });
  plqEl.classList.add('on');
  if (hold) plqTimer = setTimeout(hidePlaque, hold);
}
function hidePlaque() { clearTimeout(plqTimer); plqEl.classList.remove('on'); }
const sleep = ms => new Promise(r => setTimeout(r, ms));

// голосовой цикл: «Слушаю…» → услышанное по словам → результат
async function listen(phrase, then) {
  const my = ++seq;
  plaque({ ic: 'mic', t: 'Слушаю…', s: '', hold: 0 });
  await sleep(700);
  const words = phrase.split(' ');
  for (let i = 1; i <= words.length; i++) { if (my !== seq) return; plqS.textContent = words.slice(0, i).join(' '); await sleep(230); }
  await sleep(450);
  if (my === seq) then();
}

// --- кнопка руля: те же правила, что в приложении (жесты, голос, вопрос «да/нет»); фразу «говорит» страница ---
const st = { ambient: true, smoke: false, winter: false, summer: false };
let lastVoice = null;
const onoff = v => v ? 'вкл' : 'выкл';
const HOLD_MS = 700, DOUBLE_MS = 350, SIGNAL_MS = 450, WORD_MS = 330, LIMIT_MS = 15000;
const ACTIONS = {
  none: ['Не использовать', () => {}],
  wheel: ['Подогрев руля', () => { clSet({ wheel: !cl.wheel }); plaque({ t: cl.wheel ? 'Подогрев руля включён' : 'Подогрев руля выключен' }); }],
  seat: ['Подогрев водителя по кругу', () => { clSet({ ls: (cl.ls + 1) % 3 }); plaque({ t: cl.ls ? 'Подогрев водителя: ' + cl.ls : 'Подогрев водителя выключен' }); }],
  voice: ['Голосовая команда', () => voStart(false)],
  cover: ['Заставка', () => { hidePlaque(); toggleSummary(); }],
  ambient: ['Подсветка', () => { st.ambient = !st.ambient; plaque({ t: st.ambient ? 'Подсветка включена' : 'Подсветка выключена' }); }],
  recirc: ['Рециркуляция', () => { clSet({ recirc: !cl.recirc }); plaque({ t: cl.recirc ? 'Рециркуляция включена' : 'Рециркуляция выключена' }); }],
  defrost: ['Обдув лобового', () => { clSet({ defrost: !cl.defrost }); plaque({ t: cl.defrost ? 'Обдув лобового включён' : 'Обдув лобового выключен' }); }],
  smoke: ['Приоткрыть окно водителя', () => { st.smoke = !st.smoke; plaque({ t: 'Окно водителя', s: st.smoke ? 'приоткрыто на 10 %' : 'закрыто' }); }],
  winter: ['Зима', () => { st.winter = !st.winter; plaque({ t: 'Зима', s: onoff(st.winter) }); }],
  summer: ['Лето', () => { st.summer = !st.summer; plaque({ t: 'Лето', s: onoff(st.summer) }); }],
  repeat: ['Повтор голосовой команды', () => lastVoice ? sayCommand(lastVoice.say, 'повтор последней команды') : plaque({ ic: 'no', t: 'Нечего повторять', s: 'сначала скажите команду' })],
  scen: ['Сценарий «Утро»', () => { clSet({ wheel: true, lt: 22, rt: 22 }); plaque({ t: 'Сценарий «Утро»', s: 'руль и 22° — вернётся через 10 минут', hold: 3600 }); }],
};
// фразы — как в справочнике команд приложения; что они меняют, видно на «Климате» и на штатной полосе
const feel = 'понял ощущение, а не команду';
const PHRASES = [
  ['мне холодно', () => { const was = cl.lt; clTemp('lt', 1); return cl.lt - was === 1 ? { t: 'Температура выше на 1.0°', s: feel } : { t: `Температура: ${cl.lt.toFixed(1)}°` }; }],
  ['температура двадцать два', () => { clTemp('lt', 22 - cl.lt); return { t: 'Температура: 22.0°' }; }],
  ['пассажиру девятнадцать', () => { clTemp('rt', 19 - cl.rt); return { t: 'Температура пассажира: 19.0°' }; }],
  ['обдув максимум', () => { clSet({ fan: 8 }); return { t: 'Обдув: 8' }; }],
  ['руки мёрзнут', () => { clSet({ wheel: true }); return { t: 'Подогрев руля включён', s: feel }; }],
  ['подогрев сиденья на два', () => { clSet({ ls: 2 }); return { t: 'Подогрев сиденья водителя: 2' }; }],
  ['запотело лобовое', () => { clSet({ defrost: true }); return { t: 'Обдув лобового включён', s: feel }; }],
  ['подсветка голубая', () => { st.ambient = true; return { t: 'Цвет подсветки: голубой' }; }],
  ['открой багажник', 'trunk'],
  ['отмена', 'undo'],
];
const PH = Object.fromEntries(PHRASES);
let sayPick = PHRASES[0][0];
function sayCommand(text, note) {
  const before = { ...cl }, r = PH[text]();
  lastVoice = { ...r, say: text, before };
  plaque(note ? { ...r, s: note } : r);
}

// вопрос «Выполнить?»: кнопкой (короткое — да, двойное — нет), голосом или на плашке; 8 с без ответа — «нет»
let question = null;
function dropQ() { if (question) { clearTimeout(question.t); question = null; } }
function openQ(title, onAnswer, ms = 8000) {
  dropQ();
  const a = { end: Date.now() + ms };
  a.answer = yes => { if (question !== a) return; question = null; clearTimeout(a.t); onAnswer(yes); };
  a.show = () => plaque({ ic: 'ask', t: title, s: 'кнопкой руля: короткое — да, двойное — нет', hold: 0, bar: Math.max(1, a.end - Date.now()), yn: a.answer });
  a.t = setTimeout(() => a.answer(false), ms);
  question = a; a.show();
  status('Вопрос: короткое — «да», двойное — «нет»' + (gest.long.value === 'voice' ? ', удержание — ответить голосом.' : '.'));
}
function voiceResult(text) {
  if (question && (text === 'да' || text === 'нет')) { question.answer(text === 'да'); return; }
  dropQ();
  const r = PH[text];
  if (r === 'trunk') openQ('Открыть багажник?', yes => plaque(yes ? { t: 'Багажник открывается', s: 'только на стоянке, в P' } : { ic: 'info', t: 'Отменено', s: '' }));
  else if (r === 'undo') {
    if (lastVoice) clSet(lastVoice.before);
    plaque(lastVoice ? { t: 'Отменено', s: 'вернул как было: ' + lastVoice.t.toLowerCase() } : { ic: 'no', t: 'Нечего отменять', s: '' }); lastVoice = null;
  }
  else if (r) sayCommand(text);
  else plaque({ ic: 'no', t: 'Не понял: «' + text + '»', s: '' });
}

// --- выбор действия на жест: своё выпадающее меню, а не штатный список браузера ---
let ddOpen = null;
function dropdown(label, value, onPick) {
  const box = el('div', 'dd'), btn = el('button', 'dd-b'), menu = el('div', 'dd-m');
  btn.type = 'button'; btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', label);
  menu.setAttribute('role', 'listbox');
  const opts = Object.entries(ACTIONS).map(([a, [name]]) => {
    const o = el('button', null, name); o.type = 'button'; o.dataset.v = a; o.tabIndex = -1; o.setAttribute('role', 'option');
    o.onclick = () => { pick(a); close(); btn.focus(); onPick(a); };
    menu.append(o); return o;
  });
  const pick = a => { box.value = a; btn.innerHTML = `<span>${ACTIONS[a][0]}</span>`; opts.forEach(o => o.setAttribute('aria-selected', o.dataset.v === a)); };
  const close = () => { box.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); if (ddOpen === box) ddOpen = null; };
  const open = () => {
    if (ddOpen) ddOpen.close();
    const r = btn.getBoundingClientRect();
    box.classList.toggle('up', innerHeight - r.bottom < 320 && r.top > innerHeight - r.bottom);
    box.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); ddOpen = box;
    (opts.find(o => o.dataset.v === box.value) || opts[0]).focus({ preventScroll: true });
  };
  box.close = close;
  btn.onclick = () => box.classList.contains('open') ? close() : open();
  btn.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } };
  menu.onkeydown = e => {
    const n = opts.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); opts[Math.min(opts.length - 1, Math.max(0, n + (e.key === 'ArrowDown' ? 1 : -1)))].focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); btn.focus(); }
    else if (e.key === 'Tab') close();
  };
  box.append(btn, menu); pick(value);
  return box;
}
document.addEventListener('pointerdown', e => { if (ddOpen && !ddOpen.contains(e.target)) ddOpen.close(); });

const gestBox = $('#gest'), gest = {}, gestRow = {}, wstat = $('#wstat');
const GEST = [['short', 'Короткое', 'wheel'], ['double', 'Двойное', 'cover'], ['long', 'Удержание', 'voice']];
const status = html => { wstat.innerHTML = html; };
function idleHint() {
  const k = Object.keys(gest).find(x => gest[x].value === 'voice');
  status(!k ? 'Нажмите коротко, дважды или удерживайте 0,7 с.'
    : k === 'long' ? 'Удержание — голос: «скажете» выбранную фразу.'
    : 'Голос — на нажатии: нажмите, «скажете» выбранную фразу, нажмите ещё раз.');
}
GEST.forEach(([k, label, def]) => {
  const row = el('div', 'row', `<b>${label}</b>`);
  gest[k] = dropdown(label + ' нажатие', def, () => { stopTour(); idleHint(); });
  row.append(gest[k]); gestBox.append(row); gestRow[k] = row;
});
idleHint();

// голос без микрофона: сигнал → «Слушаю…» и фраза по словам → отпустили или нажали ещё раз → «Распознаю…» → итог
const vo = { pending: false, listening: false, heard: [], words: [], timers: [] };
function voClear() { vo.timers.forEach(clearTimeout); vo.timers = []; vo.pending = vo.listening = false; }
function voStart(byHold) {
  voClear(); seq++;
  const phrase = question ? 'да' : sayPick;
  vo.words = phrase.split(' '); vo.heard = []; vo.pending = true;
  status(byHold ? 'Сигнал… держите кнопку.' : 'Сигнал…');
  vo.timers.push(setTimeout(() => {
    vo.pending = false; vo.listening = true;
    plaque({ ic: 'mic', t: 'Слушаю…', s: '', hold: 0 });
    status(`Вы говорите: <b>«${phrase}»</b>. ` + (byHold ? 'Договорили — отпустите кнопку.' : 'Договорили — нажмите кнопку ещё раз.'));
    vo.words.forEach((w, i) => vo.timers.push(setTimeout(() => { vo.heard.push(w); plqS.textContent = '«' + vo.heard.join(' ') + '»'; }, (i + 1) * WORD_MS)));
    vo.timers.push(setTimeout(voStop, LIMIT_MS));
  }, SIGNAL_MS));
}
function voCancel(why) {
  voClear();
  if (question) question.show(); else hidePlaque();
  status(why + ' — запись отменена.');
}
function voFail(t, why) {
  plaque({ ic: 'no', t, s: '' }); status(why);
  if (question) vo.timers.push(setTimeout(() => question && question.show(), 1500));
}
function voStop() {
  const text = vo.heard.join(' '), full = vo.heard.length === vo.words.length;
  voClear();
  const my = ++seq;
  plaque({ ic: 'mic', t: 'Распознаю…', s: text ? '«' + text + '»' : '', hold: 0 });
  vo.timers.push(setTimeout(() => {
    if (my !== seq) return;
    if (!text) voFail('Ничего не услышал', 'Закончили раньше, чем начали говорить.');
    else if (!full) voFail('Не понял: «' + text + '»', 'Закончили посреди фразы — услышана только часть.');
    else { status(`Понял: <b>«${text}»</b>`); voiceResult(text); }
  }, 650));
}

// жесты — как в приложении: удержание 0,7 с; если на двойное что-то назначено, одиночное ждёт второго нажатия 0,35 с
const wbtn = $('#wbtn');
const g = { down: false, holding: false, pending: false, second: false, holdVoice: false, holdT: 0, shortT: 0 };
const waitsForDouble = () => !!question || gest.double.value !== 'none';
function hit(k) { gestRow[k].classList.add('hit'); setTimeout(() => gestRow[k].classList.remove('hit'), 900); }
function run(k) {
  const a = gest[k].value, label = GEST.find(x => x[0] === k)[1];
  hit(k);
  if (a === 'none') { status(`<b>${label}</b> — ничего не назначено.`); return; }
  seq++; status(`<b>${label}</b> → ${ACTIONS[a][0]}`); ACTIONS[a][1]();
}
function onShort() {
  if (question) { hit('short'); status('<b>Короткое</b> — ответ «да»'); question.answer(true); return; }
  if (vo.listening) { voStop(); return; }
  if (vo.pending) { voCancel('Нажали ещё раз до сигнала'); return; }
  run('short');
}
function onDouble() {
  if (question) { hit('double'); status('<b>Двойное</b> — ответ «нет»'); question.answer(false); return; }
  run('double');
}
function onHoldStart() {
  if (gest.long.value === 'voice') { hit('long'); g.holdVoice = true; voStart(true); }
  else if (!question) run('long');
}
function onHoldEnd() {
  if (!g.holdVoice) return;
  g.holdVoice = false;
  if (vo.pending) voCancel('Отпустили до сигнала');
  else if (vo.listening) voStop();
}
function press() {
  if (g.down) return;
  stopTour();
  g.down = true; g.holding = false; wbtn.classList.add('down');
  if (g.pending) { g.pending = false; g.second = true; clearTimeout(g.shortT); onDouble(); return; }
  g.holdT = setTimeout(() => { g.holding = true; g.pending = false; wbtn.classList.add('held'); onHoldStart(); }, HOLD_MS);
}
function release() {
  if (!g.down) return;
  g.down = false; wbtn.classList.remove('down', 'held'); clearTimeout(g.holdT);
  if (g.second) { g.second = false; return; }
  if (g.holding) { g.holding = false; onHoldEnd(); return; }
  if (!waitsForDouble()) { onShort(); return; }
  g.pending = true; g.shortT = setTimeout(() => { g.pending = false; onShort(); }, DOUBLE_MS);
}
wbtn.addEventListener('pointerdown', e => { e.preventDefault(); wbtn.setPointerCapture(e.pointerId); press(); });
wbtn.addEventListener('pointerup', release);
wbtn.addEventListener('pointercancel', release);
wbtn.addEventListener('contextmenu', e => e.preventDefault());
wbtn.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); press(); } });
wbtn.addEventListener('keyup', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); release(); } });
wbtn.addEventListener('blur', release);

// --- голос: нажатая фраза звучит сразу и остаётся выбранной для кнопки руля ---
const phBox = $('#phrases');
PHRASES.forEach(([say]) => {
  const b = el('button', 'chip' + (say === sayPick ? ' on' : ''), '«' + say + '»'); b.type = 'button';
  b.onclick = () => {
    stopTour(); sayPick = say;
    $$('.chip', phBox).forEach(c => c.classList.toggle('on', c === b));
    voClear(); listen(say, () => voiceResult(say));
  };
  phBox.append(b);
});

// --- скорость: выше 15 км/ч — заставка, открывается после полной остановки ---
const speed = $('#speed'), speedVal = $('#speedVal'), speedBox = $('#speedBox'), lockCap = $('#lockCap');
function setSpeed(v) {
  speed.value = v; speedVal.textContent = v; speed.style.setProperty('--p', v / 120);
  speedBox.classList.toggle('fast', v > 15);
  if (!locked && v > 15) { locked = true; syncCover(); }
  else if (locked && v < 1) { locked = false; asked = false; syncCover(); }
  lockCap.textContent = locked ? (v > 15 ? 'Экран закрыт заставкой. Голос и кнопка руля работают.' : 'Откроется после полной остановки — до нуля.')
    : v ? 'До 15 км/ч экран открыт.' : 'Потяните — разгонитесь. Выше 15 км/ч экран закроется.';
}
speed.addEventListener('input', () => { stopTour(); setSpeed(+speed.value); });
setSpeed(0);

/* =========================================================
   ВОЗМОЖНОСТИ
   ========================================================= */
const FEATS = [
  { w3: 1, img: 'climate', t: 'Климат на одном экране', p: 'Температура — барабаном, обдув, подогревы руля и сидений. Жесты двумя пальцами: вверх-вниз — температура, вбок — обдув.',
    shots: [['climate', 'Экран климата']],
    list: ['Температура водителя и пассажира, AUTO, A/C, рециркуляция, MAX', 'Обдув лобового, обогрев заднего стекла и зеркал, подогрев форсунок (если есть)', 'Скорость и направление обдува', 'Подогрев руля, подогрев и вентиляция сидений', 'Жесты — на «Климате» и заставке или на всех экранах GAP'] },
  { w3: 1, img: 'car', t: 'Машина и журнал поездок', p: 'Окна, багажник, подсветка и старт-стоп. Поездки за год — графики по дням, неделям и месяцам.',
    shots: [['car', '«Машина»: действия, окна и последние поездки'], ['journal', 'Журнал поездок: нажатие на столбик показывает этот день']],
    list: ['Положение каждого окна; «Закрыть окна», «Проветрить» (в P), «Приоткрыть» окно водителя — и на ходу', 'Багажник: открыть с подтверждением и закрыть, только в P', 'Поездка — от запуска двигателя: в пути, проехали, сколько стояли, средняя', 'Журнал хранит поездки за год; поездки короче 50 м — например, прогрев без езды — в него не попадают; пробег и сколько до ТО', 'Подсветка, старт-стоп и тема приборки — плитками'] },
  { img: 'cover', t: 'Заставка по нажатию на часы', p: 'Время, поездка, что играет и заряд телефона. Открывается и кнопкой руля — даже из другого приложения.',
    shots: [['cover', 'Заставка: часы, что играет, поездка и телефон'], ['plaque', 'Сменился трек — плашка сверху на 4 секунды']],
    list: ['Нажатие на часы в меню слева — заставка, ещё раз — назад', 'Название трека и исполнитель: Bluetooth, радио или флешка', 'Телефон и его заряд, ждущие сценарии «вернуть как было»', 'Плашка о смене трека — выключается в «Приложение» → «Уведомления»'] },
  { img: 'button', t: 'Своя кнопка на руле', p: 'Подогревы, голос, заставка или свой сценарий — на каждое из трёх нажатий.',
    shots: [['button', 'Три нажатия — три действия'], ['button-pick', 'Выбор действия']],
    list: ['Подогрев руля, подогрев и вентиляция сидений по кругу', 'Голосовая команда и её повтор', 'Заставка, подсветка, рециркуляция, обдув лобового', 'Приоткрыть окно водителя, «Зима» и «Лето», свой сценарий', 'На переспрос: короткое — «да», двойное — «нет»'] },
  { img: 'scenarios', t: 'Сценарии', p: 'Несколько действий разом — по кнопке, по зажиганию, при запуске двигателя или голосом. И «вернуть как было».',
    shots: [['scenarios', 'Список сценариев'], ['scenario-edit', 'Настройка сценария']],
    list: ['Климат, окна, подсветка, звук, Wi-Fi и Bluetooth, Android Auto', 'Любое приложение и звонок на номер — например, открыть ворота', 'Условия: время, дни, телефон, P', '«Вернуть как было» — через время или повторным вызовом'] },
  { img: 'voice', t: 'Голос', p: 'Команды и ощущения: «двадцать два», «мне холодно», «запотело лобовое».',
    shots: [['voice', 'Настройки голоса'], ['commands', 'Примеры команд']],
    list: ['Речь никуда не отправляется, записи не сохраняются', 'Переспрашивает, если не уверен; ответить — кнопкой руля, голосом или на экране', 'Голосовые ответы и 17 наборов звуков', 'Модели на выбор: встроенная Vosk или более точные Vosk+ и GigaAM'] },
  { img: 'sound', t: 'Звук машины', p: 'Эквалайзер на 5 полос и глубокий бас — прямо в штатном усилителе, для всех источников, включая радио.',
    shots: [['sound', 'Эквалайзер и эффекты'], ['sound-profiles', 'Свои профили']],
    list: ['Штатные профили с кривой на каждой кнопке', 'Свои профили — до 10, включаются нажатием и сценарием', 'Тонкомпенсация, громкость по скорости', 'Объём сцены и плотность — для музыки по Bluetooth и с флешки'] },
  { img: 'aa', t: 'Android Auto по Wi-Fi', p: 'С телефона, без проводов и без QDLink. На телефоне — бесплатный OvertakeLink.',
    shots: [['aa', 'Экран Android Auto подсказывает, что сделать']],
    list: ['Телефон раздаёт Wi-Fi, ГУ к нему подключается', 'На телефоне — OvertakeLink 1.3.0 или новее: <a href="#install" data-flow="aa">как поставить и подключить</a>', 'Пока телефона нет, экран показывает, что сделать и где оборвалось'] },
];
const bento = $('#bento');
FEATS.forEach((f, i) => {
  const t = el('article', `panel tile rv${f.w3 ? ' w3' : ''}${i % 3 ? ' d' + (i % 3) : ''}`);
  t.tabIndex = 0;
  t.innerHTML = `<div class="shot"><img src="img/${f.img}.webp" alt="${f.t}" loading="lazy"></div>
    <div class="body"><h3>${f.t}</h3><p>${f.p}</p><span class="open">Посмотреть экран →</span></div>`;
  t.onclick = () => openLb(f);
  t.onkeydown = e => { if (e.key === 'Enter') openLb(f); };
  bento.append(t); rvObs.observe(t);
});
const also = el('div', 'panel also rv', '<h3>И ещё:</h3>' + ['Wi-Fi и Bluetooth в приложении', 'Кнопки треков руля — для музыки по Bluetooth', 'Часовой пояс', 'Подсветка — 42 цвета', 'Тема приборки', 'Старт-стоп: помнить или выключать',
  'Обновление по воздуху', 'Вернуть заводские'].map(s => `<span>${s}</span>`).join(''));
bento.append(also); rvObs.observe(also);

const lb = $('#lb');
let lbBack = null;
function openLb(f) {
  lbBack = document.activeElement;
  $('#lbT').textContent = f.t; $('#lbP').textContent = f.p;
  $('#lbShots').innerHTML = f.shots.map(([s, c]) => `<figure style="margin:0"><div class="lbdev"><img src="img/${s}.webp" alt="${c}"></div><figcaption>${c}</figcaption></figure>`).join('');
  $$('#lbShots .lbdev img').forEach(i => mountBar(i));
  $('#lbList').innerHTML = f.list.map(s => `<li>${s}</li>`).join('');
  lb.classList.add('on'); $('#lbX').focus();
}
const closeLb = () => { lb.classList.remove('on'); if (lbBack) lbBack.focus(); };
$('#lbX').onclick = closeLb;
lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });

// «Поддержать»: реквизиты в окне здесь же; ссылка на страницу поддержки остаётся для тех, у кого скрипт не сработал
const dn = $('#dn');
let dnBack = null;
const openDn = () => { dnBack = document.activeElement; dn.classList.add('on'); $('#dnX').focus(); };
const closeDn = () => { dn.classList.remove('on'); if (dnBack) dnBack.focus(); };
$$('a[href$="donate.html"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openDn(); }));
$('#dnX').onclick = closeDn;
dn.addEventListener('click', e => { if (e.target === dn) closeDn(); });
function copyText(s) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s);
  const t = el('textarea'); t.value = s; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0';
  document.body.append(t); t.select();
  try { document.execCommand('copy'); } finally { t.parentNode.removeChild(t); }
  return Promise.resolve();
}
$$('#dn [data-copy]').forEach(b => {
  const label = b.textContent;
  b.addEventListener('click', () => copyText(b.dataset.copy).then(() => {
    b.textContent = 'Скопировано ✓';
    clearTimeout(b.t); b.t = setTimeout(() => { b.textContent = label; }, 1600);
  }, () => {}));
});

/* =========================================================
   ПОДОЙДЁТ ЛИ
   ========================================================= */
const TESTED = ['SW0NL3B0202H5177.00093', 'SW0NL3B0120H5177.00090', 'SW0NL3B0411H5177.00115'];
const fwIn = $('#fwIn'), verdict = $('#verdict');
function setVerdict(kind, icon, title, text) {
  verdict.className = 'verdict' + (kind ? ' ' + kind : '');
  verdict.innerHTML = `<div class="vi">${icon}</div><div><b>${title}</b><span>${text}</span></div>`;
}
function checkFw() {
  const v = fwIn.value.toUpperCase().replace(/\s+/g, '');
  if (!v) return setVerdict('', '?', 'Ждём номер', 'Начало SW0NL3B — у всех прошивок, и у более новых тоже. Совпасть должна вся строка: H5177 в середине и цифры после точки.');
  if (/^\d{2,3}$/.test(v)) {
    const n = +v;
    if ([93, 90, 115].includes(n)) return setVerdict('ok', '✓', `${n}-я — проверена`, `Если вся строка совпадает с ${TESTED.find(t => t.endsWith('.00' + String(n).padStart(3, '0')))}, — подходит. Сверьте её целиком в «О системе».`);
    return setVerdict('', '?', 'Нужна вся строка', 'Введите номер целиком — так, как он написан в «О системе»: начинается с SW0NL3B.');
  }
  if (TESTED.includes(v)) return setVerdict('ok', '✓', 'Подходит', 'Эта прошивка проверена в машине — GAP работает. Можно <a href="#install" data-flow="install">скачивать</a>.');
  const m = v.match(/^SW0NL3B\d{4}H5177\.(\d{5})$/);
  if (m) {
    const n = +m[1];
    if (n >= 86 && n <= 115) return setVerdict('wait', '…', 'Ещё не проверена', 'Та же прошивка, что и проверенные, только другой выпуск. Скорее всего, подойдёт, но её ещё нужно проверить. До проверки GAP установится, а машиной управлять не будет.');
    return setVerdict('no', '✕', 'Не поддерживается', 'Прошивки старее 86 и новее 115 — другая версия Android и другие интерфейсы. Поддержки не будет.');
  }
  if (/^SW0NL3B\d{4}H(?!5177)[0-9A-Z]{4}\.?\d{5}$/.test(v)) return setVerdict('no', '✕', 'Не поддерживается', 'Это другая прошивка: у подходящих в середине строки стоит H5177. Цифры после точки здесь не помогут — у более новой оболочки Belgee X70, например, строка SW0NL3B1017H8AYH.00099.');
  if ('SW0NL3B'.startsWith(v) || (/^SW0NL3B[0-9A-Z.]*$/.test(v) && v.length < 22)) return setVerdict('', '…', 'Продолжайте', 'Вводите строку до конца, вместе с цифрами после точки.');
  setVerdict('', '?', 'По такой строке не сказать', 'Нужна строка из «О системе», которая начинается с SW0NL3B. Номера вида «1.5.3» — это другое.');
}
fwIn.addEventListener('input', checkFw);
$$('.fw-quick .chip').forEach(c => c.onclick = () => { fwIn.value = c.textContent; checkFw(); });

/* =========================================================
   СКАЧАТЬ И «ЧТО НОВОГО»: всё — из выпусков на GitHub
   ========================================================= */
let instName = 'GapSmartTool-…-install.zip', instHref = 'https://github.com/queryParams/gap-smart-tool/releases/latest', instSize = 0, relVer = '';
let remHref = 'https://github.com/queryParams/gap-smart-tool/releases/latest';
const OL = 'https://github.com/queryParams/OvertakeLink';
let olApk = { href: OL + '/releases/latest', name: 'OvertakeLink-….apk', size: 0 };
const mb = n => n < 1048576 ? Math.max(1, Math.round(n / 1024)) + ' КБ' : (n / 1048576).toFixed(n > 104857600 ? 0 : 1).replace('.', ',') + ' МБ';
const ruDate = iso => new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).replace(' г.', '');
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = t => esc(t)
  .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');
// пункты «- …» после «Новое в X:» и до «Файлы:»
function changesOf(body) {
  const lines = (body || '').split(/\r?\n/);
  let i = lines.findIndex(l => /^Новое в /.test(l.trim()));
  const out = [];
  for (i = i < 0 ? 0 : i + 1; i < lines.length; i++) {
    const l = lines[i].trim();
    if (/^Файлы:/.test(l)) break;
    const m = l.match(/^[-*]\s+(.+)/);
    if (!m) continue;
    const e = m[1].match(/^((?:\p{Extended_Pictographic}|\d\uFE0F?\u20E3)[\uFE0F\u200D\p{Extended_Pictographic}]*)\s+(.+)/u);
    out.push(e ? { ic: e[1], t: e[2] } : { ic: '', t: m[1] });
  }
  return out;
}
function showLatest(rel) {
  const ver = rel.tag_name.replace(/^v/, '');
  $$('.js-ver').forEach(e => e.textContent = ver);
  $('#pillVer').textContent = 'Версия ' + ver;
  if (rel.published_at) $('#pillTxt').textContent = 'от ' + ruDate(rel.published_at) + ' · что нового';
  const inst = (rel.assets || []).find(a => /-install\.zip$/.test(a.name));
  const rem = (rel.assets || []).find(a => /remove\.zip$/.test(a.name));
  relVer = ver;
  if (inst) { instHref = inst.browser_download_url; instName = inst.name; instSize = inst.size; }
  if (rem) remHref = rem.browser_download_url;
  if (inst || rem) renderFlow();
}
function showChanges(rels) {
  const box = $('#chg');
  const items = rels.map(r => ({ r, list: changesOf(r.body) })).filter(x => x.list.length);
  if (!items.length) return;
  box.innerHTML = '';
  items.forEach(({ r, list }, i) => {
    const ver = r.tag_name.replace(/^v/, '');
    const v = el('div', 'qa chg-v' + (i ? '' : ' open'));
    v.innerHTML = `<button class="qh" aria-expanded="${!i}"><span><b class="cv">${esc(ver)}</b>${r.published_at ? `<small>${ruDate(r.published_at)}</small>` : ''}</span>${i ? '' : '<em class="tag now">Последняя</em>'}</button>
      <div class="qb"><div><div><ul class="chg-list">${list.map(x => `<li><i>${x.ic ? esc(x.ic) : '•'}</i><span>${inline(x.t)}</span></li>`).join('')}</ul></div></div></div>`;
    const h = v.querySelector('.qh');
    h.onclick = () => { const o = v.classList.toggle('open'); h.setAttribute('aria-expanded', o); };
    box.append(v);
  });
  const all = el('a', 'btn chg-all', 'Все версии на GitHub →');
  all.href = 'https://github.com/queryParams/gap-smart-tool/releases';
  box.append(all);
}
fetch('https://api.github.com/repos/queryParams/gap-smart-tool/releases?per_page=10').then(r => r.ok ? r.json() : null).then(list => {
  if (!Array.isArray(list)) return;
  const rels = list.filter(r => !r.draft && !r.prerelease && /^v\d/.test(r.tag_name || ''));
  if (!rels.length) return;
  showLatest(rels[0]);
  showChanges(rels.slice(0, 4));
}).catch(() => {});
// Ссылки «как установить / обновить / подключить» открывают нужную вкладку — и в ответах, собранных позже.
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-flow]'); if (!a) return;
  lb.classList.remove('on');
  const b = $(`#flowTabs button[data-f="${a.dataset.flow}"]`); if (b) b.click();
});
fetch('https://api.github.com/repos/queryParams/OvertakeLink/releases/latest').then(r => r.ok ? r.json() : Promise.reject()).then(rel => {
  const a = (rel.assets || []).find(x => /\.apk$/.test(x.name)); if (!a) return;
  olApk = { href: a.browser_download_url, name: a.name, size: a.size };
  $$('.js-olapk').forEach(x => x.href = olApk.href); $$('.js-olname').forEach(x => x.textContent = olApk.name); $$('.js-olsize').forEach(x => x.textContent = mb(olApk.size));
}).catch(() => {});

/* =========================================================
   УСТАНОВКА
   ========================================================= */
const ICF = {
  dir: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>',
  apk: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10h10v7a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zm1-4.5 1.2 2A5 5 0 0 1 12 7a5 5 0 0 1 2.8.5L16 5.5l.8.5-1.1 1.9A4.7 4.7 0 0 1 17 9H7a4.7 4.7 0 0 1 1.3-3.1L7.2 6zM10 8a.6.6 0 1 0 0 .01zm4 0a.6.6 0 1 0 0 .01z"/></svg>',
  usb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="7" y="9" width="10" height="13" rx="2"/><path d="M9 9V3h6v6"/></svg>',
  warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/></svg>',
};
const HASH = 'b832bc61472727635baffcf25dd28e9f239273e2';
const FILES = [['dir', HASH], ['doc', 'done.sh'], ['apk', 'GapSmartTool.apk']];
const fileRow = ([k, n], cls = '') => `<div class="file ${k} ${cls}">${ICF[k]}<span>${n}</span></div>`;
const path = arr => `<div class="path">${arr.map((s, i) => `<span${i === arr.length - 1 ? ' class="g"' : ''}>${s}</span>`).join('<i>→</i>')}</div>`;
// снимки телефона по шагам: слева экран, справа пункты; пункты листаются сами, нажатие — выбрать
const phx = items => `<div class="phx"><div class="phx-dev">${items.map(([src, , alt], i) => `<img${i ? '' : ' class="on"'} src="img/${src}.webp" alt="${alt}" loading="lazy">`).join('')}</div>${items.length > 1
  ? `<ol class="phx-l">${items.map(([, c], i) => `<li${i ? '' : ' class="on"'} tabindex="0">${c}</li>`).join('')}</ol>` : `<div class="phx-l one">${items[0][1]}</div>`}</div>`;
let phxTimer;
function bindPhx() {
  clearInterval(phxTimer);
  const imgs = $$('.phx-dev img', viewBox), lis = $$('.phx-l li', viewBox);
  if (lis.length < 2) return;
  let cur = 0;
  const go = k => { cur = k; imgs.forEach((m, j) => m.classList.toggle('on', j === k)); lis.forEach((l, j) => l.classList.toggle('on', j === k)); };
  lis.forEach((l, k) => {
    l.onclick = () => { clearInterval(phxTimer); go(k); };
    l.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); l.onclick(); } };
  });
  if (!REDUCED) phxTimer = setInterval(() => go((cur + 1) % lis.length), 4500);
}

const VIEWS = {
  dl: () => `<h3>Скачайте архив для флешки</h3>
    <a class="ticket" href="${instHref}" style="max-width:600px"><div class="tl"><small>Atlas Pro и Belgee X70 · бесплатно</small><b style="font-size:clamp(30px,3.4vw,46px)">Скачать${relVer ? ' ' + relVer : ''}</b><span style="overflow-wrap:anywhere">${instName}${instSize ? ' · ' + mb(instSize) : ''}</span></div><div class="tr">${ICF.usb.replace('<svg', '<svg style="width:44px;height:44px"')}<span>для флешки</span></div></a>
    <ul class="need"><li><b>Флешка</b> до 32 ГБ — её отформатируем, данные сотрутся.</li><li><b>Компьютер</b> с Windows или macOS. На телефоне тоже можно, если есть чем записать флешку.</li><li>Около <b>15 минут</b>, из них в машине — пара.</li></ul>
    <p class="note">Открылась страница GitHub, а не скачивание — найдите внизу «Assets» и нажмите на файл, который кончается на <code>-install.zip</code>.</p>`,
  fat: () => `<h3>Отформатируйте флешку в FAT32</h3>
    <div class="tabs os" id="osTabs"><button class="on" data-os="win">Windows</button><button data-os="mac">macOS</button></div>
    <div id="osWin"><div class="win"><div class="wt">Форматирование USB-накопителя (E:)<i>✕</i></div><div class="wb">
      <div class="row"><label>Емкость:</label><div class="dd">14,9 ГБ<span>▾</span></div></div>
      <div class="row"><label>Файловая система:</label><div class="dd hl">FAT32<span>▾</span></div></div>
      <div class="row"><label>Метка тома:</label><div class="dd">USB</div></div></div>
      <div class="wbtns"><span class="p">Начать</span><span>Закрыть</span></div></div>
      <p class="note" style="margin-top:14px">«Этот компьютер» → правой кнопкой по флешке → «Форматировать…» → FAT32 → «Начать». Нет FAT32 в списке — флешка больше 32 ГБ, возьмите поменьше.</p></div>
    <div id="osMac" hidden><div class="win mac"><div class="wt"><b></b><b></b><b></b></div><div class="wb">
      <div style="font-weight:600">Стереть «USB»?</div>
      <div class="row"><label>Формат</label><div class="dd hl">MS-DOS (FAT)<span>▾</span></div></div>
      <div class="row"><label>Схема</label><div class="dd hl">Основная загрузочная запись (MBR)<span>▾</span></div></div></div>
      <div class="wbtns"><span>Отменить</span><span class="p">Стереть</span></div></div>
      <p class="note" style="margin-top:14px">«Дисковая утилита» → слева флешка → «Стереть» → MS-DOS (FAT), схема MBR → «Стереть».</p></div>`,
  copy: () => `<h3>Скопируйте три файла прямо на флешку</h3>
    <div class="copy">
      <div class="fbox"><div class="fh">${ICF.dir}<span>${instName.replace(/\.zip$/, '')}</span></div><div id="srcFiles">${FILES.map(f => fileRow(f)).join('')}</div></div>
      <button class="arrow" id="doCopy" aria-label="Скопировать на флешку" style="background:none;cursor:pointer">→</button>
      <div class="fbox usb" id="usbBox"><div class="fh">${ICF.usb}<span>USB-накопитель — сама флешка</span></div><div id="usbFiles"><div class="empty">пусто — нажмите «Скопировать»<br>или перетащите файлы сюда</div></div></div>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn small gold" id="doCopy2">Скопировать на флешку</button><button class="btn small" id="showBad">Как неправильно</button></div>
    <div id="copyRes"></div>
    <p class="note">Архив сначала распакуйте: в Windows — правой кнопкой → «Извлечь всё…», в macOS — двойной щелчок. Скопировали — извлеките флешку: «Безопасное извлечение» в Windows, ⏏ в macOS.</p>`,
  car: () => `<h3>Вставьте флешку в машину</h3>
    <div class="rule">${ICF.warn}<div><b>Флешка — первой после включения экрана</b><span>Вставляли до этого телефон или другую флешку — установка не запустится. Тогда заглушите машину, дождитесь, пока экран погаснет, и начните заново.</span></div></div>
    <div class="car-seq"><div class="dev"><div class="screen" id="cseq">
        <div class="cs on" data-s="0"><div><div class="big" style="color:#333">экран погас</div></div></div>
        <div class="cs" data-s="1"><div><div class="spin"></div><div class="sub">загрузка…</div></div></div>
        <div class="cs home" data-s="2"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
        <div class="cs" data-s="4" style="background:rgba(0,0,0,.82)"><div><div class="spin"></div><div class="big">Установка</div><div class="sub">1–2 минуты, ничего не трогайте</div></div></div>
        <div class="cs" data-s="5"><img src="img/terms.webp" alt="Окно GAP с условиями"></div>
      </div></div>
      <div class="port" id="port"><div class="sock"><div class="stick"></div></div><span>USB-разъём машины</span></div></div>
    <ol class="seq-list" id="seqList"><li>Заглушите машину — экран погаснет</li><li>Заведите или включите зажигание, селектор в P</li><li>Дождитесь, пока экран загрузится</li><li>Вставьте флешку — первой</li><li>Подождите 1–2 минуты, ничего не трогайте</li><li>Откроется GAP: примите условия и сразу выньте флешку</li></ol>
    <p class="note" style="font-size:15px">Готово. Что где в приложении и как настроить — в <a href="guide.html">руководстве</a>.</p>`,
  ota: () => `<h3>Обновление по воздуху</h3>
    ${path(['Настройки', 'Приложение', 'Обновление'])}
    <p class="note" style="font-size:15px">Раз в сутки GAP сам проверяет, нет ли новой версии. Скачивает и ставит — по вашему нажатию и только на стоянке. Нужен интернет у машины, например раздача с телефона.</p>
    <p class="note" style="font-size:15px">В первый раз Android попросит разрешить «Неизвестные источники»: в подсказке GAP нажмите «Дальше» и включите их.</p>`,
  upd: () => `<h3>Обновление флешкой</h3>
    <div class="pair"><div class="tree"><span class="c">Уберите старое:</span><br><s style="color:var(--bad)">📁 ${HASH.slice(0, 12)}…</s><br><s style="color:var(--bad)">📄 done.sh</s><br><s style="color:var(--bad)">📄 GapSmartTool.apk</s><br><span class="g">📁 models</span> <span class="c">— можно оставить</span></div>
    <div class="tree"><span class="c">Положите новое:</span><br>📁 ${HASH.slice(0, 12)}…<br>📄 done.sh<br>📄 GapSmartTool.apk</div></div>
    <p class="note" style="font-size:15px">Дальше — как при установке: вставить флешку первой после включения экрана. Настройки сохранятся.</p>`,
  ver: () => `<h3>Проверьте номер версии</h3>
    <div style="display:flex;gap:22px;align-items:center;flex-wrap:wrap"><div style="width:300px;height:200px;border-radius:14px;border:1px solid var(--edge2);background:#000 url(img/climate.webp) no-repeat;background-size:2880px 960px;background-position:0 -760px"></div>
    <p class="note" style="font-size:15px;flex:1;min-width:220px">Номер — внизу меню слева. Открылась прежняя версия — значит, установка не прошла: проверьте, что на флешке файлы новой версии, а старые удалены. Отчёт — в папке <code>gaptool_…</code> на флешке.</p></div>`,
  mdl: () => `<h3>Скачайте модели распознавания</h3>
    <a class="ticket" href="https://github.com/queryParams/gap-smart-tool/releases/download/stt_models/GapSmartTool-models.zip" style="max-width:560px"><div class="tl"><small>По желанию</small><b style="font-size:clamp(22px,2.6vw,32px)">GapSmartTool-models.zip</b><span>Vosk+ и GigaAM — точнее в шумном салоне</span></div><div class="tr"><span>≈ 300 МБ</span></div></a>
    <p class="note">GAP понимает речь и без них — встроенной моделью Vosk.</p>`,
  mtree: () => `<h3>Папку models — рядом с файлами установки</h3>
    <div class="tree">${ICF.usb.replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px"')} <span class="c">флешка</span><br>📁 ${HASH}<br><span class="g">📁 models</span><br>📄 done.sh<br>📄 GapSmartTool.apk</div>
    <p class="note" style="font-size:15px">Папку <code>models</code> оставляйте на флешке и при обновлениях: то, что уже есть в машине, заново не копируется. Если обновление переставит GAP начисто (так бывает при переходе со старой версии), модели скопируются снова — опять 3–5 минут, а без папки <code>models</code> их придётся ставить заново.</p>`,
  mwait: () => `<h3>Установите как обычно — и подождите</h3>
    <div class="rule">${ICF.warn}<div><b>В первый раз — 3–5 минут</b><span>Модели копируются на магнитолу один раз. Ничего не трогайте, пока не откроется окно GAP.</span></div></div>`,
  mon: () => `<h3>Включите модель</h3>${path(['Настройки', 'Голос', 'Распознавание', 'Vosk+ или GigaAM'])}
    <p class="note" style="font-size:15px">GigaAM точнее всех, Vosk+ — чуть быстрее. Если загрузить модель не получится, GAP сам вернётся на встроенную.</p>`,
  olget: () => `<h3>Установите OvertakeLink на телефон</h3>
    <a class="ticket js-olapk" href="${olApk.href}" style="max-width:560px"><div class="tl"><small>Бесплатно · только с GitHub</small><b style="font-size:clamp(20px,2.2vw,28px);overflow-wrap:anywhere" class="js-olname">${olApk.name}</b><span>Скачивайте прямо на телефоне — нажмите сюда.</span></div><div class="tr"><span class="js-olsize">${olApk.size ? mb(olApk.size) : 'APK'}</span></div></a>
    <p class="note" style="font-size:15px">В Google Play его нет. Все версии — на <a href="${OL}/releases">странице выпусков</a>. Откройте скачанный файл — Android попросит разрешить установку из этого источника: разрешите и нажмите «Установить».</p>
    <div class="rule">${ICF.warn}<div><b>Что нужно телефону</b><span>Android 11 или новее, приложение Android Auto из Google Play, от 4 ГБ оперативной памяти.</span></div></div>`,
  olsetup: () => `<h3>Откройте OvertakeLink — он проведёт по шагам</h3>
    ${phx([['ol-perm', '<span><b>Разрешения</b> — «Выдать разрешения». Микрофон нужен для голосовых команд, уведомления — чтобы OvertakeLink работал в фоне.</span>', 'OvertakeLink, первая настройка, шаг 1 из 5: разрешения'],
      ['ol-battery', '<span><b>Батарея и автозапуск</b> — «Открыть настройки батареи»: «Без ограничений» и автозапуск. Иначе телефон «усыпит» связь.</span>', 'OvertakeLink, первая настройка, шаг 2 из 5: батарея и автозапуск']])}
    <p class="note" style="font-size:15px">Шаг 3 — сервер Android Auto, о нём следующий шаг. Шаг 4 «Кабель» для GAP не нужен — нажмите «Дальше». Шаг 5 — Bluetooth: телефон подключён к машине, как для музыки.</p>`,
  olsrv: () => `<h3>Включите сервер Android Auto</h3>
    <p class="note" style="font-size:15px">На шаге 3 настройки OvertakeLink нажмите «Открыть Android Auto» — откроются настройки Android Auto.</p>
    ${phx([['ol-aa-version', '<span>Прокрутите в самый низ и <b>10 раз подряд нажмите «Версия»</b>.</span>', 'Настройки Android Auto, внизу строка «Версия»'],
      ['ol-aa-dev', '<span>Появится предупреждение — <b>«ОК»</b>. Режим разработчика включён.</span>', 'Android Auto: предупреждение «Изменение настроек», кнопка «ОК»'],
      ['ol-aa-server', '<span><b>⋮</b> справа вверху → <b>«Запустить сервер головного устройства»</b>. В некоторых версиях пункт короче: «Вкл. сервер головного устр-ва».</span>', 'Android Auto: меню ⋮, пункт «Вкл. сервер головного устр-ва»'],
      ['ol-server-ok', '<span>Вернитесь в OvertakeLink: у «Сервер Android Auto» — <b>✓ работает</b>.</span>', 'OvertakeLink, шаг 3 из 5: сервер Android Auto работает']])}
    <div class="rule">${ICF.warn}<div><b>После перезагрузки телефона</b><span>Сервер иногда выключается — OvertakeLink напомнит. Повторите только ⋮ → «Запустить сервер головного устройства»: режим разработчика остаётся.</span></div></div>`,
  olout: () => `<h3>Выберите вывод в GAP</h3>
    ${phx([['ol-output', `<span>OvertakeLink → «Настройки» → «Куда выводить Android Auto» → <b>«В GAP Smart Tool по Wi-Fi»</b>.</span><span>Штатный QDLink и провод не нужны: кабель в этом режиме — только для зарядки.</span>`, 'Настройки OvertakeLink: «Куда выводить Android Auto», выбрано «В GAP Smart Tool по Wi-Fi»']])}`,
  olwifi: () => `<h3>Раздайте Wi-Fi с телефона и подключите к нему ГУ</h3>
    ${phx([['ol-status', `${path(['Телефон', 'Точка доступа', 'Включить'])}${path(['GAP', 'Настройки', 'Wi-Fi', 'Сеть телефона'])}<span>Пока ГУ не подключено к раздаче, OvertakeLink пишет «Ищем GAP Smart Tool» — так и должно быть.</span><span>Мобильный интернет для этого не нужен. Он нужен только картам и онлайн-сервисам Android Auto.</span>`, 'OvertakeLink: «Ищем GAP Smart Tool» и готовность по пунктам']])}`,
  olgo: () => `<h3>Откройте Android Auto в GAP</h3>${path(['GAP', 'Android Auto'])}
    <p class="note" style="font-size:15px">GAP сам найдёт телефон, и картинка появится. В первый раз Android Auto попросит на телефоне принять условия — сделайте это на стоянке.</p>
    <p class="note" style="font-size:15px">Что-то не так — экран Android Auto в GAP показывает цепочку «Wi-Fi ГУ → OvertakeLink → Android Auto», где оборвалось и что проверить. Подробно — на <a href="${OL}">странице OvertakeLink</a>.</p>`,
  rapp: () => `<h3>Удаление из приложения — на стоянке, без флешки</h3>${path(['Настройки', 'Приложение', 'Удалить GAP', 'Удалить', 'ОК'])}
    <p class="note" style="font-size:15px">GAP вернёт заводские: тему приборки «по режиму вождения», тонкомпенсацию, объём сцены и плотность, старт-стоп. Подсветка, эквалайзер, громкость по скорости, часовой пояс, сети Wi-Fi и сопряжённые телефоны остаются как есть. Затем удалит себя со всеми файлами — на ГУ от него ничего не останется.</p>
    <div class="rule">${ICF.warn}<div><b>Пока возвращаются заводские — не выключайте зажигание</b><span>Экран закроет чёрная заставка «Возвращаем заводские настройки…». Если машина не ответит, GAP предупредит и предложит удалить без заводских.</span></div></div>
`,
  rstick: () => `<h3>Флешка удаления</h3>
    <ol class="seq-list"><li class="on">Скачайте из того же выпуска <a href="${remHref}"><code>GapSmartTool-remove.zip</code></a></li><li class="on">Флешка FAT32, на неё — содержимое архива</li><li class="on">Вставьте первой после включения экрана</li><li class="on">Через 1–2 минуты откроются настройки ГУ — выньте флешку</li></ol>
    <p class="note" style="font-size:15px">Перед удалением флешка тоже возвращает заводские: объём сцены, плотность и старт-стоп — всегда, тему приборки и тонкомпенсацию — если машина ответит. На флешке появится папка <code>gaptool_removed_…</code> с отчётом: что вернулось и удалилось ли приложение.</p>
    <p class="note" style="font-size:15px">Версия старее 1.2.0 заводские не вернёт: в 1.1.0 сначала нажмите в приложении «Авто» → «Вернуть заводские», в более старых — сначала обновитесь.</p>`,
};
const FLOWS = {
  install: [['Скачайте архив', 'Один файл для флешки — с GitHub проекта.', 'dl'],
    ['Подготовьте флешку', 'Формат FAT32, до 32 ГБ — другие машина не читает.', 'fat'],
    ['Скопируйте три файла', 'Распакуйте архив и положите всё прямо на флешку, не в папку.', 'copy'],
    ['Вставьте в машину', 'Первой после включения экрана, в P. Через 1–2 минуты откроется GAP.', 'car']],
  update: [['По воздуху', 'Если стоит 2.0.0 или новее и у машины есть интернет.', 'ota'],
    ['Или флешкой', 'Как установка, но сначала уберите с флешки старые файлы.', 'upd'],
    ['Проверьте версию', 'Номер — внизу меню слева.', 'ver']],
  models: [['Скачайте модели', 'Около 300 МБ, одни для всех версий начиная с 2.1.0.', 'mdl'],
    ['Положите папку models', 'Рядом с файлами установки, в корень флешки.', 'mtree'],
    ['Установите как обычно', 'В первый раз — 3–5 минут.', 'mwait'],
    ['Включите', '«Настройки» → «Голос» → «Распознавание».', 'mon']],
  aa: [['Установите OvertakeLink', 'Бесплатное приложение для телефона на Android 11 или новее.', 'olget'],
    ['Пройдите первую настройку', 'Разрешения и батарея — по подсказкам.', 'olsetup'],
    ['Включите сервер Android Auto', 'Единственный хитрый шаг.', 'olsrv'],
    ['Выберите вывод в GAP', 'В настройках OvertakeLink.', 'olout'],
    ['Раздайте Wi-Fi', 'Точка доступа на телефоне, ГУ — к ней.', 'olwifi'],
    ['Откройте Android Auto в GAP', 'Картинка появится сама.', 'olgo']],
  remove: [['Из приложения', 'Проще всего: на стоянке, без флешки.', 'rapp'],
    ['Или флешкой', 'Если приложение не открывается, удалить из него не выходит или версия старее 2.0.0.', 'rstick']],
};
const stepsBox = $('#steps'), viewBox = $('#view');
let flow = 'install', stepI = 0, seqTimer;
function renderFlow() {
  stepsBox.innerHTML = '';
  FLOWS[flow].forEach(([t, p], i) => {
    const s = el('div', 'step' + (i === stepI ? ' on' : '') + (i < stepI ? ' done' : ''), `<div class="n">${i + 1}</div><div><h3>${t}</h3><p>${p}</p></div>`);
    s.onclick = () => { stepI = i; renderFlow(); if (innerWidth < 1080) viewBox.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    stepsBox.append(s);
  });
  const [, , v] = FLOWS[flow][stepI];
  const last = stepI === FLOWS[flow].length - 1;
  viewBox.innerHTML = `<div class="vw on">${VIEWS[v]()}<div class="nextbar"><span class="note">Шаг ${stepI + 1} из ${FLOWS[flow].length}</span>${last ? (flow === 'install' ? '<span class="note" style="color:var(--gold)">Готово — GAP работает с каждого включения машины</span>' : flow === 'aa' ? '<span class="note" style="color:var(--gold)">Дальше просто: включили раздачу — Android Auto в GAP</span>' : '') : '<button class="btn small" id="nextStep">Дальше →</button>'}</div></div>`;
  const n = $('#nextStep'); if (n) n.onclick = () => { stepI++; renderFlow(); };
  clearTimeout(seqTimer);
  if (v === 'fat') bindOs();
  if (v === 'copy') bindCopy();
  if (v === 'car') runSeq();
  bindPhx();
}
$$('#flowTabs button').forEach(b => b.onclick = () => {
  $$('#flowTabs button').forEach(x => x.classList.toggle('on', x === b));
  flow = b.dataset.f; stepI = 0; renderFlow();
});
function bindOs() {
  $$('#osTabs button').forEach(b => b.onclick = () => {
    $$('#osTabs button').forEach(x => x.classList.toggle('on', x === b));
    $('#osWin').hidden = b.dataset.os !== 'win'; $('#osMac').hidden = b.dataset.os !== 'mac';
  });
  if (/Mac/.test(navigator.platform)) $('#osTabs button[data-os=mac]').click();
}
function bindCopy() {
  const usb = $('#usbFiles'), box = $('#usbBox'), res = $('#copyRes');
  const good = `<div class="verdict ok mini"><div class="vi">✓</div><div><b>Так и должно быть</b><span>Три вещи — прямо на флешке, в самом её начале. Можно извлекать.</span></div></div>`;
  const doCopy = () => {
    usb.innerHTML = FILES.map((f, i) => fileRow(f, 'fly').replace('class="file', `style="animation-delay:${i * .15}s" class="file`)).join('');
    box.classList.remove('bad'); res.innerHTML = good;
  };
  $('#doCopy').onclick = doCopy; $('#doCopy2').onclick = doCopy;
  $('#showBad').onclick = () => {
    usb.innerHTML = `<div class="file dir fly">${ICF.dir}<span>${instName.replace(/\.zip$/, '')}</span></div>` + FILES.map(f => fileRow(f, 'fly').replace('class="file', 'style="margin-left:26px;opacity:.6" class="file')).join('');
    box.classList.add('bad');
    res.innerHTML = `<div class="verdict no mini"><div class="vi">✕</div><div><b>Частая ошибка: файлы в папке</b><span>Машина их не увидит, и установка не запустится. Нужны три вещи в корне флешки — нажмите «Скопировать на флешку».</span></div></div>`;
  };
  $$('#srcFiles .file').forEach(f => { f.draggable = true; f.addEventListener('dragstart', e => e.dataTransfer.setData('text/plain', 'gap')); });
  box.addEventListener('dragover', e => { e.preventDefault(); box.classList.add('drop'); });
  box.addEventListener('dragleave', () => box.classList.remove('drop'));
  box.addEventListener('drop', e => { e.preventDefault(); box.classList.remove('drop'); doCopy(); });
}
function runSeq() {
  const scr = $('#cseq'), port = $('#port'), items = $$('#seqList li');
  const scrBar = scr.nextElementSibling && scr.nextElementSibling.classList.contains('hubar') ? scr.nextElementSibling : mountBar(scr);
  const STATE = [0, 1, 2, 2, 4, 5], DUR = [1600, 1700, 1500, 1500, 2600, 3400];
  let i = 0;
  const step = () => {
    if (!scr.isConnected) return;
    items.forEach((li, k) => { li.classList.toggle('on', k === i); li.classList.toggle('done', k < i); });
    $$('.cs', scr).forEach(c => c.classList.toggle('on', +c.dataset.s === STATE[i]));
    scrBar.classList.toggle('off', STATE[i] < 2);
    port.classList.toggle('in', i >= 3 && i <= 4);
    seqTimer = setTimeout(() => { i = (i + 1) % STATE.length; step(); }, DUR[i]);
  };
  items.forEach((li, k) => li.onclick = () => { clearTimeout(seqTimer); i = k; step(); });
  step();
}
renderFlow();

/* ---------- чего не будет ---------- */
$('#nopeMore').onclick = e => { const l = $('#nopeList'); l.classList.toggle('all'); e.target.textContent = l.classList.contains('all') ? 'Свернуть' : 'Показать всё'; };

/* =========================================================
   ВОПРОСЫ И ПОИСК
   ========================================================= */
const ISSUES = 'https://github.com/queryParams/gap-smart-tool/issues/new/choose';
const FAQ = [
  { id: 'q-fw', c: 'start', q: 'Это прошивка? Мне перепрошьют ГУ?', k: 'прошивка перепрошивка прошить перепрошьют firmware', at: 'nofw',
    s: 'Нет. GAP — приложение: прошивка остаётся штатной, её номер не меняется. Машиной оно управляет теми же командами, что и штатные экраны. Удаляется одной кнопкой.' },
  { id: 'q-get', c: 'start', q: 'Где скачать? Это платно?', k: 'скачать ссылка репозиторий github гитхаб телеграм apk архив файл взять найти загрузить платно бесплатно цена деньги стоит купить', at: 'install',
    s: 'Здесь, в разделе «Скачать и установить», — бесплатно. Если GAP вам установили за деньги, вы платили за работу установщика, а не за приложение.' },
  { id: 'q-warranty', c: 'start', q: 'Что с гарантией? Что делать перед дилером?', k: 'гарантия слетит дилер сервис то официальный', at: 'a-warranty',
    s: 'Прошивку GAP не трогает. Но приложение неофициальное: риски — на том, кто решил его поставить. Перед дилером удалите GAP в приложении.' },
  { id: 'q-fit', c: 'start', q: 'Подойдёт ли моей машине? Как узнать прошивку?', k: 'подойдет подходит совместимость модель прошивка номер версия комплектация', at: 'fit',
    s: 'Только Atlas Pro и Belgee X70 с проверенной прошивкой — сравните главный экран или введите номер прошивки.' },
  { id: 'q-otherfw', c: 'start', q: 'У меня другая прошивка. Будет работать?', k: 'другая прошивка поддержка работать 86 115 новая старая дамп sw0nl3b h5177 h8ayh 99',
    a: '<p>Сейчас GAP работает на трёх прошивках: 90, 93 и 115 — все проверены в машине. Полные номера — в разделе <a href="#fit">«Подойдёт ли»</a>.</p><p>Номер с H5177 и цифрами после точки от 86 до 115 — та же прошивка, только другой выпуск. Такие добавляются по одной, после проверки. Скорее всего, ваша подойдёт, но пока её нет в списке, GAP установится, а машиной управлять не будет.</p><p>Остальные не поддерживаются: старее 86, новее 115 и без H5177 — например, более новая оболочка Belgee X70.</p>' },
  { id: 'q-car', c: 'start', q: 'Подойдёт для Coolray, Monjaro, Tugella или другой машины?', k: 'coolray кулрей monjaro монжаро tugella тугелла emgrand okavango другая машина',
    a: '<p>Нет. GAP работает только на ГУ Geely Atlas Pro и Belgee X70 с <a href="#fit">проверенной прошивкой</a>.</p><p>У других машин своё ГУ со своей системой и командами. Мы проверяли это на дампе ГУ Coolray: там совсем другая платформа и другая версия Android, и под неё нужна отдельная разработка, а не правка. Для бесплатного проекта это слишком, поэтому другие машины не планируются.</p><p>Поставить GAP на другую машину можно, но работать он не будет — и сам покажет почему.</p>' },
  { id: 'q-stick', c: 'install', q: 'Флешка должна всегда стоять в машине?', k: 'флешка оставить стоять всегда вынуть', at: 'a-stick',
    s: 'Нет, после установки выньте: иначе при каждом включении установка запустится снова и может вернуть старую версию.' },
  { id: 'q-whichstick', c: 'install', q: 'Какая нужна флешка?', k: 'флешка размер объем формат fat32 exfat ntfs гб',
    a: '<p>До 32 ГБ, в формате FAT32 — другие машина не читает. Всё, что на ней было, при форматировании сотрётся. Как отформатировать — в <a href="#install">установке</a>.</p>' },
  { id: 'q-update', c: 'install', q: 'Как обновить?', k: 'обновить обновление новая версия по воздуху',
    a: '<p>Если стоит 2.0.0 или новее и у машины есть интернет — по воздуху: «Настройки» → «Приложение» → «Обновление». GAP и сам раз в сутки проверяет новую версию; ставит по вашему нажатию и только на стоянке.</p><p>Или флешкой — как установку: удалите с флешки старые файлы, скопируйте новые и вставьте флешку в машину. Настройки сохранятся.</p>' },
  { id: 'q-noopen', c: 'trouble', q: 'Окно GAP так и не открылось', k: 'не открылось не открывается не запускается не устанавливается ничего не происходит окно установка',
    a: '<p>Скорее всего, флешку вставили не первой после включения экрана. Выньте её, заглушите машину, дождитесь, пока экран погаснет, заведите и вставьте флешку снова — первой.</p><p>Не помогло — проверьте, что три файла лежат прямо в корне флешки, а не в папке, и что флешка в FAT32. После каждой попытки на флешке остаётся папка <code>gaptool_…</code> с отчётом — приложите её к обращению в <a href="' + ISSUES + '">Issues</a>.</p>' },
  { id: 'q-oldver', c: 'trouble', q: 'Ставил новую версию, а открылась старая', k: 'старая версия прежняя не обновилось накатила накатилась обновление',
    a: '<p>Значит, новая установка не прошла. Номер версии — внизу меню слева. Проверьте, что на флешке файлы именно новой версии: перед копированием удалите старые <code>done.sh</code>, <code>GapSmartTool.apk</code> и папку с длинным названием.</p><p>После каждой попытки на флешке появляется папка <code>gaptool_…</code> с отчётом — если не получается, приложите её к обращению в <a href="' + ISSUES + '">Issues</a>.</p>' },
  { id: 'q-remove', c: 'use', q: 'Как удалить приложение и всё вернуть?', k: 'удалить вернуть снести убрать заводские откатить',
    a: '<p>В самом приложении, на стоянке: «Настройки» → «Приложение» → «Удалить GAP». Не открывается — флешкой удаления. Пошагово, с тем, что вернётся и что останется, — в <a href="#install" data-flow="remove">«Установка» → «Удалить»</a>.</p><p>Только вернуть заводские, не удаляя GAP: «Настройки» → «Приложение» → «Заводские настройки» → «Вернуть».</p>' },
  { id: 'q-reset', c: 'use', q: 'Сброс к заводским в настройках ГУ удалит GAP?', k: 'сброс заводские настройки гу удалит',
    a: '<p>Нет. Сброс стирает настройки всех приложений, и GAP после этого не работает, пока снова не примут условия. Для удаления — кнопка в приложении.</p>' },
  { id: 'q-net', c: 'use', q: 'Нужен ли интернет? Что приложение отправляет?', k: 'интернет сеть отправляет данные приватность слежка онлайн', at: 'a-net',
    s: 'Нет. Голос распознаётся прямо в машине; интернет нужен только для обновления по воздуху. Журнал работы остаётся в магнитоле.' },
  { id: 'q-bg', c: 'use', q: 'GAP сам откроется при включении? Его нужно каждый раз открывать?', k: 'открывать открывается каждый раз сам сразу фон автозапуск запуск лаунчер launcher рабочий стол главный экран по умолчанию включении',
    a: '<p>Сам GAP не открывается: это не рабочий стол (лаунчер), а обычное приложение. При включении ГУ, как и раньше, открывается штатный главный экран, а GAP запускают руками — как любое приложение.</p><p>Но открывать его каждый раз и не нужно. После того как вы примете условия, кнопка руля, голос и сценарии работают в фоне с каждого включения машины. Открывать GAP нужно, только чтобы что-то настроить или посмотреть.</p><p>Хотите, чтобы он открывался сам, — сделайте сценарий: «Настройки» → «Сценарии» → «+ Новый сценарий», «Когда запускать» — «Завели двигатель», действие — «Открыть приложение» → «GAP Smart Tool». Так же можно открывать любое другое приложение.</p>' },
  { id: 'q-aa', c: 'use', q: 'Как включить Android Auto?', k: 'android auto андроид авто аа overtakelink qdlink телефон wifi беспроводной карплей carplay 16 17 версия android',
    a: '<p>Нужен телефон на Android 11 или новее с бесплатным приложением <a href="https://github.com/queryParams/OvertakeLink">OvertakeLink</a>. Коротко: скачать его с GitHub и пройти первую настройку, выбрать в нём «В GAP Smart Tool по Wi-Fi», включить на телефоне точку доступа и подключить к ней ГУ в GAP («Настройки» → «Wi-Fi»). Провода и штатный QDLink не нужны.</p><p>Пошагово, с хитрым шагом про сервер Android Auto, — в разделе <a href="#install" data-flow="aa">«Установка» → «Android Auto»</a>.</p><p>Пока телефона нет, экран Android Auto в GAP показывает, что сделать и где оборвалось. Подключайте телефон на стоянке: на ходу экран подключения закрыт заставкой, а уже идущий Android Auto остаётся открытым.</p><p>На Android 17 OvertakeLink пока не работает. На Android 16 возможны частый поиск Wi-Fi и «разъезжание» картинки — это особенность самого Android 16, со стороны OvertakeLink сделано всё, что можно.</p>' },
  { id: 'q-aamusic', c: 'trouble', q: 'Музыка в Android Auto не включается сама, кнопки руля не листают треки', k: 'музыка android auto андроид авто аа не играет не включается сама автоматически автовоспроизведение кнопки руля треки переключение листать звук радио bluetooth блютуз',
    a: '<p>Включите в настройках Android Auto на телефоне «Автоматически включать музыку». Тогда при подключении музыка заиграет сама, если в прошлую поездку она играла.</p><p>Пока музыка не играет, кнопки треков на руле управляют штатным источником — радио или флешкой: так устроено ГУ. Запустите музыку на экране Android Auto — дальше листайте с руля.</p>' },
  { id: 'q-voice', c: 'use', q: 'Голос плохо понимает команды', k: 'голос не понимает распознавание плохо шум команды микрофон vosk gigaam',
    a: '<p>Поставьте модели точнее — Vosk+ или GigaAM: они лучше справляются с шумным салоном (в <a href="#install">установке</a> — вкладка «Голос точнее»). Список команд — в приложении: «Голос» → «Примеры команд».</p><p>Свободные фразы, как умный ассистент, GAP не понимает: магнитоле не хватит мощности, поэтому команды — по списку.</p>' },
  { id: 'q-radio', c: 'use', q: 'Почему объём сцены и плотность не действуют на радио?', k: 'радио объем сцены плотность звук эквалайзер',
    a: '<p>Радио идёт к усилителю мимо Android, а эти два эффекта накладываются на звук Android: музыку по Bluetooth и с флешки. Эквалайзер, глубокий бас, тонкомпенсация и громкость по скорости — настройки самой машины, они действуют на все источники, включая радио.</p>' },
  { id: 'q-cn', c: 'use', q: 'Пока говорит голос, кнопки громкости показывают плашку на китайском', k: 'китайский иероглифы громкость плашка навигация',
    a: '<p>Чтобы музыка стихала на время команды, GAP занимает звуковой канал штатного навигатора — по-другому приглушить музыку на этом ГУ нельзя. Поэтому в этот момент кнопки громкости показывают громкость навигации («导航音量»). На голос и музыку она не влияет: меняйте громкость, когда голос молчит.</p>' },
  { id: 'q-fuel', c: 'use', q: 'Почему нет топлива, расхода и запаса хода?', k: 'топливо бензин расход запас хода температура двигателя охлаждающей ож обороты аккумулятор напряжение elm elm327 obd элм адаптер будет', at: 'fuel',
    s: 'Машина не передаёт их магнитоле, поэтому в GAP их нет. Возможно, появятся через отдельный адаптер — без сроков и обещаний.' },
  { id: 'q-nope', c: 'use', q: 'Можно управлять люком или памятью сидений?', k: 'люк сиденья память регистратор камера', at: 'nope',
    s: 'Нет: для этого нужно лезть в блоки машины, а GAP этого не делает.' },
  { id: 'q-ask', c: 'use', q: 'Можно попросить доработку? Когда следующее обновление?', k: 'доработка доработать добавить функцию сделайте сделать просьба пожелание заказ предложение идея когда обновление сроки скоро ждать', at: 'zen',
    s: 'GAP делается для себя, а не на заказ: просьбы о доработках не принимаются. Обновления выходят, когда готовы, — сроков нет.' },
  { id: 'q-donate', c: 'use', q: 'Я поддержал автора — это что-то даёт?', k: 'донат задонатил поддержал поддержка перевод деньги заплатил оплатил приоритет', at: 'zen',
    s: 'Спасибо! Поддержка добровольная и помогает проекту развиваться, но не даёт приоритета, особого отношения и права на доработки.' },
  { id: 'q-lock', c: 'use', q: 'Можно отключить заставку на ходу?', k: 'заставка блокировка экран на ходу отключить выключить движении скорость 15 км ч смотреть пользоваться',
    a: '<p>Можно, только на стоянке (P): «Настройки» → «Приложение» → «Заставка на ходу». GAP предупредит, что нажатия на экран в движении отвлекают от дороги и могут привести к ДТП, травмам и гибели людей. Кнопка «Понимаю и беру риски на себя — отключить» станет доступна через 15 секунд.</p><p>После этого экран GAP доступен на любой скорости, а пользоваться им в движении — ваше решение и ваша ответственность. На ходу безопаснее голос и кнопка руля — для этого они и сделаны.</p>' },
  { id: 'q-trim', c: 'use', q: 'В моей машине нет подсветки или старт-стопа', k: 'нет подсветки старт-стоп стартстоп комплектация базовая вентиляция форсунки спрятать лишнее',
    a: '<p>Отметьте это в «Настройки» → «Комплектация»: чего нет в машине, GAP спрячет и не будет включать.</p>' },
  { id: 'q-wifi', c: 'use', q: 'После включения машины не включаются Wi-Fi или Bluetooth', k: 'wifi wi-fi вайфай bluetooth блютуз не включается выключен сам при запуске',
    a: '<p>«Настройки» → «Wi-Fi» или «Bluetooth» → «При запуске ГУ» → «всегда включать». GAP включит их сам, если прошивка этого не сделала.</p>' },
  { id: 'q-loud', c: 'use', q: 'Тонкомпенсация сама выключается', k: 'тонкомпенсация loudness выключается сама сбрасывается громкость задний ход',
    a: '<p>Это усилитель: он сам выключает тонкомпенсацию при смене громкости и после заднего хода. Если она включена в GAP, приложение сразу включает её снова.</p>' },
  { id: 'q-novoice', c: 'trouble', q: 'Голос не слышит команду', k: 'голос не слышит не реагирует не отвечает молчит кнопка распознавание загружается',
    a: '<p>Проверьте, что на нужный жест назначена «Голосовая команда»: «Настройки» → «Кнопка руля». Сразу после включения магнитолы подождите, пока загрузится распознавание: на плитке «Голос» → «Распознавание» пропадёт «загружается…».</p>' },
  { id: 'q-scen', c: 'trouble', q: 'Сценарий не сработал', k: 'сценарий не сработал не запустился не работает зажигание двигатель',
    a: '<p>Откройте «Настройки» → «Сценарии»: в блоке «Сегодня» видно, срабатывал ли сценарий и чем кончилось. Проверьте условия «Только если» (время, дни, телефон) и выключатель на карточке сценария по зажиганию или двигателю.</p>' },
  { id: 'q-tz', c: 'trouble', q: 'Часовой пояс вернулся обратно, на приборке другое время', k: 'часовой пояс время часы приборка не приняла вернулся',
    a: '<p>Прочитайте плашку. «Приборка не приняла время» — приборка принимает время один раз до полного выключения машины: выберите пояс снова после того, как машина полностью выключится. «Часы ГУ ещё не выставлены» или «Нет связи с приборкой» — попробуйте чуть позже.</p>' },
  { id: 'q-aablink', c: 'trouble', q: 'Android Auto мигает или подтормаживает', k: 'android auto мигает тормозит подтормаживает лагает пропадает картинка зависает',
    a: '<p>Обновите OvertakeLink до 1.3.0 или новее и выключите на телефоне поиск сетей Wi-Fi: в настройках геолокации — «Поиск сетей Wi-Fi». Телефон, который ищет сети, на мгновение отвлекается от раздачи — отсюда мигание.</p>' },
  { id: 'q-pale', c: 'trouble', q: 'Всё бледное, «нет связи» — кнопки не работают', k: 'бледное серое нет связи не работает ничего кнопки не нажимаются данные',
    a: '<p>Если на экране «нет связи», приложение не получает данных от машины. Обычно это проходит само за минуту. Не прошло — сохраните журнал на флешку и <a href="#help">сообщите об ошибке</a>.</p><p>Если ничего не работает, а «нет связи» не горит, — откройте приложение: возможно, не приняты условия (после обновления их могут попросить принять заново) или прошивка не та — тогда GAP покажет это.</p>' },
  { id: 'q-notrip', c: 'trouble', q: 'Прогрел машину и заглушил — поездки в журнале нет', k: 'поездка журнал поездок нет поездки не появилась не записалась прогрев прогрел завел заглушил пропала',
    a: '<p>Так и задумано: это журнал поездок, а не запусков. В него попадают поездки от 50 м — прогрев без езды поездкой не считается.</p>' },
  { id: 'q-issue', c: 'trouble', q: 'Нашли ошибку в приложении — куда писать?', k: 'ошибка баг не работает помощь поддержка написать сломалось issue', at: 'help',
    s: 'В Issues на GitHub, с журналом. Только об ошибках самого приложения — не магнитолы и не машины.' },
];
const TAG = { start: 'перед установкой', install: 'установка', use: 'работа', trouble: 'не работает' };
const SYN = [
  ['прошив', 'перепрош', 'прош', 'firmware'],
  ['скача', 'загруз', 'ссылк', 'репозитор', 'ресурс', 'взят', 'найт', 'где', 'apk', 'архив', 'телеграм', 'гитхаб', 'github', 'файл'],
  ['гарант', 'дилер', 'сервис', 'официал', 'слет'],
  ['удал', 'снест', 'убра', 'верн', 'откат'],
  ['флешк', 'usb', 'накопит'],
  ['интернет', 'сет', 'онлайн'],
  ['подойд', 'подход', 'совмест', 'поддерж', 'модел'],
  ['голос', 'распозна', 'команд', 'vosk', 'gigaam', 'микрофон', 'понима'],
  ['android', 'auto', 'андроид', 'авто', 'аа', 'overtake', 'qdlink', 'carplay', 'карпле'],
  ['обнов', 'апдейт', 'update', 'верси'],
  ['плат', 'деньг', 'стои', 'цен', 'бесплат', 'куп'],
  ['открыв', 'запуска', 'появ', 'окн', 'устанавл', 'установ'],
  ['звук', 'эквалайз', 'бас', 'радио', 'громк'],
];
const STOP = new Set(['как', 'что', 'это', 'ли', 'на', 'в', 'во', 'и', 'а', 'у', 'с', 'со', 'по', 'мне', 'меня', 'мой', 'моя', 'я', 'вы', 'ты', 'он', 'же', 'бы', 'там', 'тут', 'или', 'для', 'от', 'до', 'за', 'не', 'ни', 'да', 'есть', 'будет', 'можно', 'нужно', 'надо', 'ваш', 'gap', 'гап']);
const norm = s => s.toLowerCase().replace(/ё/g, 'е').replace(/<[^>]+>/g, ' ').replace(/[^a-zа-я0-9]+/g, ' ').trim();
const stem = w => { const s = w.replace(/(ами|ями|ого|его|ому|ему|ыми|ими|ешь|ть|ся|сь|ых|их|ой|ей|ий|ый|ая|яя|ое|ее|ые|ие|ую|юю|ом|ем|ам|ям|ах|ях|ов|ев|ет|ут|ют|ит|ат|ят|а|я|о|е|и|ы|у|ю|ь)$/, ''); return s.length >= 3 ? s : w; };
const words = s => norm(s).split(' ').filter(w => w && !STOP.has(w)).map(stem);
const near = (a, b) => (a.length >= 3 && b.startsWith(a)) || (b.length >= 3 && a.startsWith(b));
/* Ответ, который уже есть на странице (at — id блока): в списке вопросов его нет, поиск ведёт к блоку. */
const pageText = n => [...n.querySelectorAll('h3,p,li,b,span')].filter(x => !x.closest('svg')).map(x => x.textContent).join(' ');
FAQ.forEach(f => {
  if (f.at) f.a = `<p>${f.s}</p><p><a href="#${f.at}" class="at-go">Смотреть на странице →</a></p>`;
  f.hw = words(f.q + ' ' + f.k);
  f.bw = words(f.a + (f.at ? ' ' + pageText($('#' + f.at)) : ''));
});
function search(query) {
  const qs = words(query); if (!qs.length) return [];
  const extra = [];
  qs.forEach(q => SYN.forEach(g => { if (g.some(x => near(q, x))) g.forEach(x => extra.push(x)); }));
  return FAQ.map(f => {
    let sc = 0;
    qs.forEach(q => { if (f.hw.some(w => near(q, w))) sc += 3; else if (f.bw.some(w => near(q, w))) sc += 1; });
    new Set(extra).forEach(x => { if (f.hw.some(w => near(x, w))) sc += 0.8; });
    return { f, sc };
  }).filter(r => r.sc >= 1).sort((a, b) => b.sc - a.sc);
}

const faqList = $('#faqList'), fq = $('#fq'), faqNone = $('#faqNone');
let cat = 'all';
FAQ.forEach(f => {
  const qa = el('div', f.at ? 'qa at' : 'qa'); qa.id = f.id;
  qa.innerHTML = `<button class="qh" aria-expanded="false"><span>${f.q}</span><span class="tag">${TAG[f.c]}</span></button><div class="qb"><div><div>${f.a}</div></div></div>`;
  const b = $('.qh', qa);
  b.onclick = () => { const o = qa.classList.toggle('open'); b.setAttribute('aria-expanded', o); };
  if (f.at) $('.at-go', qa).onclick = e => { e.preventDefault(); openAt(f.at); };
  f.node = qa; faqList.append(qa);
});
function filterFaq() {
  const q = fq.value.trim();
  if (q) {
    const res = search(q);
    FAQ.forEach(f => f.node.style.display = 'none');
    res.forEach((r, i) => { r.f.node.style.display = ''; r.f.node.style.order = i; r.f.node.classList.toggle('open', i === 0); });
    faqNone.classList.toggle('on', !res.length);
    faqList.style.display = 'flex'; faqList.style.flexDirection = 'column';
  } else {
    FAQ.forEach(f => { f.node.style.display = !f.at && (cat === 'all' || f.c === cat) ? '' : 'none'; f.node.style.order = ''; });
    faqNone.classList.remove('on'); faqList.style.display = '';
  }
}
fq.addEventListener('input', filterFaq);
filterFaq();
$$('#fcat button').forEach(b => b.onclick = () => { $$('#fcat button').forEach(x => x.classList.toggle('on', x === b)); cat = b.dataset.c; fq.value = ''; filterFaq(); });
function openAt(id) {
  const n = $('#' + id);
  n.scrollIntoView({ behavior: 'smooth', block: 'center' });
  n.classList.remove('at-flash'); void n.offsetWidth; n.classList.add('at-flash');
}
function openFaq(id) {
  const f = FAQ.find(x => x.id === id);
  if (f.at) { openAt(f.at); return; }
  fq.value = ''; cat = 'all'; $$('#fcat button').forEach(x => x.classList.toggle('on', x.dataset.c === 'all')); filterFaq();
  const n = $('#' + id); n.classList.add('open'); $('.qh', n).setAttribute('aria-expanded', true);
  n.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/* ---------- помощник ---------- */
const ask = $('#ask'), askp = $('#askp'), askIn = $('#askIn'), askRes = $('#askRes');
const SUG = ['Это прошивка?', 'Где скачать?', 'Слетит ли гарантия?', 'Окно не открылось', 'Как удалить?', 'Android Auto'];
function renderAsk() {
  const q = askIn.value.trim();
  if (!q) {
    askRes.innerHTML = '<div class="sug"></div>';
    SUG.forEach(s => { const c = el('button', 'chip', s); c.onclick = () => { askIn.value = s; renderAsk(); }; $('.sug', askRes).append(c); });
    return;
  }
  const res = search(q).slice(0, 3);
  askRes.innerHTML = res.length ? '' : `<div class="ar"><b>Не нашёл ответа</b><div>Попробуйте другими словами или загляните в <a href="guide.html">руководство</a> — там описан каждый экран и каждая настройка.</div></div>`;
  res.forEach(({ f }) => {
    const first = f.a.match(/<p>(.*?)<\/p>/)[1];
    const r = el('div', 'ar', `<b>${f.q}</b><div>${first}</div>`);
    const more = el('a', null, f.at ? 'Смотреть на странице →' : 'Открыть ответ целиком →'); more.href = '#' + f.id;
    more.onclick = e => { e.preventDefault(); closeAsk(); openFaq(f.id); };
    r.append(more); askRes.append(r);
  });
}
const openAsk = () => { askp.classList.add('on'); ask.classList.add('hide'); renderAsk(); setTimeout(() => askIn.focus(), 50); };
const closeAsk = () => { askp.classList.remove('on'); ask.classList.remove('hide'); };
ask.onclick = openAsk; $('#askX').onclick = closeAsk;
askIn.addEventListener('input', renderAsk);
addEventListener('keydown', e => { if (e.key === 'Escape') { if (dn.classList.contains('on')) closeDn(); else if (lb.classList.contains('on')) closeLb(); else if (askp.classList.contains('on')) closeAsk(); } });
})();
