// Общие данные сайта и админки. Всё хранится только в браузере посетителя.
const Store = (() => {
  const KEY = 'shchuka-el-demo-v1';

  const CABINS = [
    { id: 'storozhka', name: 'Сторожка', guests: 2, area: 18, rooms: '1 комната', place: 'в глубине леса', walk: 'до озера 6 минут',
      lead: 'Самый маленький дом. Стоит дальше всех от дороги, соседей из окон не видно.',
      text: 'Сюда едут вдвоём, чтобы выключить телефон. Одна комната, широкая кровать, стол у окна и крыльцо на двоих. Печку топим к вашему приезду, дрова лежат под навесом.',
      has: ['Двуспальная кровать', 'Дровяная печь', 'Душ и туалет в доме', 'Чайник, плитка, посуда', 'Крыльцо с видом на лес'] },
    { id: 'lesnichiy', name: 'Дом лесничего', guests: 4, area: 42, rooms: '2 комнаты', place: 'на опушке', walk: 'до озера 4 минуты',
      lead: 'Сруб среди старых елей. Подходит семье с детьми: перед домом ровная поляна.',
      text: 'Спальня для взрослых, вторая комната с двумя кроватями и кухня, где помещаются все. На поляне перед домом мангал и стол. До бани две минуты по тропинке.',
      has: ['Двуспальная и две односпальные кровати', 'Кухня с холодильником', 'Душ и туалет в доме', 'Мангал и стол на поляне', 'Детский стульчик по просьбе'] },
    { id: 'zavod', name: 'Тихая заводь', guests: 3, area: 30, rooms: '1 комната и мансарда', place: 'на берегу заводи', walk: 'озеро у порога',
      lead: 'Дом для рыбаков и тех, кто встаёт раньше солнца. Мостки начинаются сразу от крыльца.',
      text: 'Внизу кухня и диван, наверху кровать под скатом крыши. Лодка привязана у мостков, снасти можно взять у нас. На рассвете над водой стоит туман, ради него и просыпаются.',
      has: ['Двуспальная кровать и диван', 'Свои мостки', 'Место для лодки', 'Душ и туалет в доме', 'Холодильник с отделением под улов'] },
    { id: 'lodochny', name: 'Лодочный дом', guests: 4, area: 48, rooms: '2 комнаты', place: 'над водой', walk: 'озеро под окнами',
      lead: 'Длинный синий дом прямо над водой. Из обеих спален видно озеро.',
      text: 'Раньше здесь хранили лодки, теперь живут. Две одинаковые спальни по краям и общая комната посередине, поэтому удобно двум парам. Терраса висит над водой, с неё можно нырять.',
      has: ['Две двуспальные кровати', 'Терраса над водой', 'Кухня в общей комнате', 'Два душа и два туалета', 'Лестница в озеро'] },
    { id: 'bolshaya', name: 'Большая ель', guests: 8, area: 96, rooms: '4 комнаты', place: 'у бани', walk: 'до озера 3 минуты',
      lead: 'Два этажа и веранда. Сюда помещается компания или две семьи сразу.',
      text: 'Три спальни наверху, четвёртая внизу. Большой стол на восьмерых, камин и веранда вдоль всего фасада. Баня в тридцати шагах, так что в халате добежать не холодно.',
      has: ['Четыре спальни, восемь мест', 'Камин в гостиной', 'Кухня со столом на восьмерых', 'Два душа, два туалета', 'Веранда и мангал'] },
  ];

  const EXTRAS = [
    { id: 'banya', name: 'Баня на дровах', note: 'один сеанс, 3 часа', price: 3500, per: 'once' },
    { id: 'boat', name: 'Лодка с вёслами', note: 'за каждые сутки', price: 900, per: 'night' },
    { id: 'fishing', name: 'Снасти для рыбалки', note: 'за всё время', price: 800, per: 'once' },
    { id: 'fire', name: 'Дрова и розжиг для костра', note: 'за всё время', price: 600, per: 'once' },
    { id: 'breakfast', name: 'Завтраки в дом', note: 'с каждого гостя за сутки', price: 450, per: 'guest' },
  ];

  const STATUSES = {
    new: { name: 'Ждёт подтверждения', text: 'Даты уже закреплены за вами. Администратор проверит бронь и подтвердит её.' },
    confirmed: { name: 'Подтверждена', text: 'Всё готово, ждём вас. Заезд с 14:00, выезд до 12:00.' },
    cancelled: { name: 'Отменена', text: 'Бронь отменена, даты снова свободны.' },
  };

  /* Даты храним строками ГГГГ-ММ-ДД. Считаем в UTC, чтобы переводы часов ничего не сдвигали. */
  const D = {
    iso: ms => new Date(ms).toISOString().slice(0, 10),
    ms: s => Date.parse(s + 'T00:00:00Z'),
    valid: s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !isNaN(D.ms(s)) && D.iso(D.ms(s)) === s,
    today: () => { const n = new Date(); return D.iso(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())); },
    add: (s, n) => D.iso(D.ms(s) + n * 864e5),
    nights: (a, b) => Math.round((D.ms(b) - D.ms(a)) / 864e5),
    dow: s => new Date(D.ms(s)).getUTCDay(), // 0 — воскресенье
    fmt: (s, o = { day: 'numeric', month: 'long' }) => new Date(D.ms(s)).toLocaleDateString('ru-RU', { ...o, timeZone: 'UTC' }),
    range(a, b) {
      if (a.slice(0, 7) === b.slice(0, 7)) return `${+a.slice(8)}–${D.fmt(b).replace(' ', '\u00a0')}`;
      return `${D.fmt(a).replace(' ', '\u00a0')} – ${D.fmt(b).replace(' ', '\u00a0')}`;
    },
  };

  function seed() {
    const t = D.today(), at = n => D.add(t, n), ago = h => Date.now() - h * 36e5;
    const fri = (5 - D.dow(t) + 7) % 7; // ближайшая пятница
    return {
      prices: {
        storozhka: { day: 3900, weekend: 4900 },
        lesnichiy: { day: 5900, weekend: 7900 },
        zavod: { day: 5400, weekend: 6900 },
        lodochny: { day: 8900, weekend: 11900 },
        bolshaya: { day: 12900, weekend: 16900 },
      },
      bookings: [
        { id: 2041, cabin: 'bolshaya', from: at(fri), to: at(fri + 2), guests: 7, extras: ['banya', 'fire'], name: 'Марина', phone: '+7 900 555-20-41', total: 37900, status: 'confirmed', created: ago(130) },
        { id: 2042, cabin: 'lodochny', from: at(fri), to: at(fri + 3), guests: 4, extras: ['boat'], name: 'Денис', phone: '+7 900 555-20-42', total: 35400, status: 'confirmed', created: ago(96) },
        { id: 2043, cabin: 'zavod', from: at(1), to: at(4), guests: 2, extras: ['boat', 'fishing'], name: 'Павел', phone: '+7 900 555-20-43', total: 0, status: 'confirmed', created: ago(60) },
        { id: 2044, cabin: 'storozhka', from: at(fri + 7), to: at(fri + 9), guests: 2, extras: ['breakfast'], name: 'Алина', phone: '+7 900 555-20-44', total: 0, status: 'new', created: ago(9) },
        { id: 2045, cabin: 'lesnichiy', from: at(fri + 2), to: at(fri + 5), guests: 4, extras: [], name: 'Сергей', phone: '+7 900 555-20-45', total: 0, status: 'new', created: ago(2) },
        { id: 2046, cabin: 'bolshaya', from: at(fri + 14), to: at(fri + 17), guests: 8, extras: ['banya'], name: 'Ольга', phone: '+7 900 555-20-46', total: 0, status: 'confirmed', created: ago(20) },
      ],
      closed: [{ id: 1, cabin: 'storozhka', from: at(fri + 3), to: at(fri + 5) }],
    };
  }

  let memory = null; // запасной вариант, если браузер запретил хранение

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.prices && Array.isArray(s.bookings) && Array.isArray(s.closed)) return s;
    } catch { /* хранилище недоступно или повреждено: берём пример */ }
    if (memory) return memory;
    const s = seed();
    s.bookings.forEach(b => { b.total = quote(b, s).total; });
    save(s);
    return s;
  }
  function save(s) {
    memory = s;
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* останется в памяти до закрытия вкладки */ }
  }
  function reset() { memory = null; try { localStorage.removeItem(KEY); } catch { /* нечего чистить */ } load(); }

  const cabin = id => CABINS.find(c => c.id === id);
  const isWeekend = s => [5, 6].includes(D.dow(s)); // ночи с пятницы и с субботы

  /* Всё, что занимает домик: живые брони и закрытые даты. День выезда свободен для нового заезда. */
  function spans(id, s = load()) {
    return [...s.bookings.filter(b => b.cabin === id && b.status !== 'cancelled'), ...s.closed.filter(c => c.cabin === id)];
  }
  const nightBusy = (id, day, s) => spans(id, s).some(x => x.from <= day && day < x.to);
  const isFree = (id, from, to, s) => !spans(id, s).some(x => x.from < to && from < x.to);

  function nearest(id, from, nights) {
    const s = load();
    for (let i = 0; i < 120; i++) {
      const a = D.add(from, i);
      if (isFree(id, a, D.add(a, nights), s)) return { from: a, to: D.add(a, nights) };
    }
    return null;
  }

  function quote({ cabin: id, from, to, guests = 1, extras = [] }, s = load()) {
    const p = s.prices[id], n = D.nights(from, to);
    let day = 0, weekend = 0;
    for (let i = 0; i < n; i++) isWeekend(D.add(from, i)) ? weekend++ : day++;
    const lines = [];
    if (day) lines.push({ name: `Будни: ${plural(day, 'ночь', 'ночи', 'ночей')} × ${rub(p.day)}`, sum: day * p.day });
    if (weekend) lines.push({ name: `Выходные: ${plural(weekend, 'ночь', 'ночи', 'ночей')} × ${rub(p.weekend)}`, sum: weekend * p.weekend });
    EXTRAS.filter(e => extras.includes(e.id)).forEach(e => {
      lines.push({ name: e.name, sum: e.price * (e.per === 'night' ? n : e.per === 'guest' ? n * guests : 1) });
    });
    return { nights: n, lines, total: lines.reduce((a, l) => a + l.sum, 0) };
  }

  /* Возвращает бронь или null, если даты успели занять. */
  function book(data) {
    const s = load();
    if (!isFree(data.cabin, data.from, data.to, s)) return null;
    const b = { ...data, id: Math.max(2040, ...s.bookings.map(x => x.id)) + 1, total: quote(data, s).total, status: 'new', created: Date.now() };
    s.bookings.push(b); save(s);
    return b;
  }
  const find = id => load().bookings.find(b => b.id === Number(id));
  function setStatus(id, status) {
    const s = load(), b = s.bookings.find(x => x.id === Number(id));
    if (b) { b.status = status; save(s); }
  }
  function setPrice(id, kind, value) { const s = load(); s.prices[id][kind] = value; save(s); }
  function close(id, from, to) {
    const s = load();
    if (!isFree(id, from, to, s)) return false;
    s.closed.push({ id: Math.max(0, ...s.closed.map(c => c.id)) + 1, cabin: id, from, to }); save(s);
    return true;
  }
  function open(cid) { const s = load(); s.closed = s.closed.filter(c => c.id !== Number(cid)); save(s); }

  function rub(n) { return n.toLocaleString('ru-RU') + '\u00a0₽'; }
  function plural(n, a, b, c) {
    const m = n % 100, k = n % 10;
    return `${n} ${m > 10 && m < 20 ? c : k === 1 ? a : k > 1 && k < 5 ? b : c}`;
  }

  return { KEY, CABINS, EXTRAS, STATUSES, D, load, reset, cabin, nightBusy, isFree, isWeekend, nearest, quote, book, find, setStatus, setPrice, close, open, rub, plural };
})();

const PHOTOS = {
  bolshaya: [['assets/photo/bolshaya-1.webp', 'Двухэтажный сруб с верандой вечером'], ['assets/photo/bolshaya-2.webp', 'Балки и лампы под потолком гостиной'], ['assets/photo/bolshaya-3.webp', 'Огонь в камине']],
  lodochny: [['assets/photo/lodochny-1.webp', 'Синий деревянный дом над водой'], ['assets/photo/lodochny-2.webp', 'Лес отражается в озере'], ['assets/photo/lodochny-3.webp', 'Озеро утром']],
  lesnichiy: [['assets/photo/lesnichiy-1.webp', 'Сруб среди высоких елей'], ['assets/photo/lesnichiy-2.webp', 'Спальня с деревянными стенами'], ['assets/photo/lesnichiy-3.webp', 'Окно в бревенчатой стене']],
  zavod: [['assets/photo/zavod-1.webp', 'Домик у осенней заводи'], ['assets/photo/zavod-2.webp', 'Туман над водой'], ['assets/photo/zavod-3.webp', 'Удочка на мостках на рассвете']],
  storozhka: [['assets/photo/storozhka-1.webp', 'Маленький сруб в тёмном лесу'], ['assets/photo/storozhka-2.webp', 'Огонь в печи'], ['assets/photo/storozhka-3.webp', 'Туман над поляной'], ['assets/photo/storozhka-4.webp', 'Дрова']],
};
