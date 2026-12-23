// Общие части страниц: шапка, подвал, календарь, выбор числа гостей.
const { D, rub, plural } = Store;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nightsText = n => plural(n, 'ночь', 'ночи', 'ночей');
const guestsText = n => plural(n, 'гость', 'гостя', 'гостей');
const params = () => Object.fromEntries(new URLSearchParams(location.search));
const link = (page, o) => {
  const q = new URLSearchParams(Object.entries(o).filter(([, v]) => v !== null && v !== undefined && v !== ''));
  return page + (String(q) ? '?' + q : '');
};
/* Даты из адреса страницы: берём только настоящие и не прошедшие. */
function urlDates() {
  const { from, to } = params();
  return D.valid(from) && D.valid(to) && from >= D.today() && from < to && D.nights(from, to) <= 60 ? { from, to } : { from: null, to: null };
}
const photo = (id, n = 1) => `assets/photo/${id}-${n}.webp`;

const MARK = `<svg class="mark" viewBox="0 0 40 53" aria-hidden="true"><path d="M20 1 27 10h-4l7 8h-4l8 9H6l8-9h-4l7-8h-4z"/><path class="mark-fish" d="M13 29 20 32.5 27 29 22.3 36C26 39.5 26 45 20 52 14 45 14 39.5 17.7 36z"/></svg>`;

const UI = {
  header(page) {
    const nav = [['cabins', 'Домики'], ['relax', 'Баня и отдых'], ['my', 'Моя бронь'], ['contacts', 'Контакты']];
    document.write(`
      <a class="skip" href="#main">К содержанию</a>
      <header class="top ${page === 'index' ? 'top-over' : ''}">
        <div class="wrap top-in">
          <a class="logo" href="index.html" aria-label="Щука и ель, на главную">${MARK}<span>Щука и ель</span></a>
          <button class="burger" type="button" aria-expanded="false" aria-controls="nav">Меню</button>
          <nav id="nav" aria-label="Разделы">${nav.map(([p, t]) => `<a href="${p}.html"${p === page ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
        </div>
      </header>`);
    const b = $('.burger'), n = $('#nav');
    const set = on => { b.setAttribute('aria-expanded', on); n.classList.toggle('open', on); b.textContent = on ? 'Закрыть' : 'Меню'; };
    b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  },
  footer() {
    document.write(`
      <footer class="foot"><div class="wrap foot-in">
        <div><a class="logo" href="index.html">${MARK}<span>Щука и ель</span></a>
          <p>Это демо-сайт. База выдумана, брони никуда не отправляются и хранятся только в вашем браузере.</p></div>
        <nav aria-label="Ещё разделы"><a href="cabins.html">Домики</a><a href="relax.html">Баня и отдых</a><a href="my.html">Моя бронь</a><a href="contacts.html">Контакты и вопросы</a></nav>
        <div class="foot-admin"><a class="btn btn-line" href="admin.html">Открыть админку</a><p>Так базу видит её владелец.</p></div>
      </div></footer>`);
  },

  /* Календарь на выбор двух дат. cabin — показывать занятость этого домика. */
  calendar(el, { cabin = null, from = null, to = null, onChange = () => {} } = {}) {
    const today = D.today(), last = D.add(today, 365);
    let month = (from || today).slice(0, 7);
    const busy = d => cabin && Store.nightBusy(cabin, d);
    const can = d => {
      if (d < today || d > last) return false;
      if (from && !to && d > from) return !cabin || Store.isFree(cabin, from, d) || !busy(d);
      return !busy(d);
    };
    const shift = (m, n) => { const [y, k] = m.split('-').map(Number); return D.iso(Date.UTC(y, k - 1 + n, 1)).slice(0, 7); };
    function grid(m, extra) {
      const first = m + '-01', pad = (D.dow(first) + 6) % 7, count = D.nights(first, shift(m, 1) + '-01');
      let cells = '<i></i>'.repeat(pad);
      for (let i = 0; i < count; i++) {
        const d = D.add(first, i), b = d >= today && busy(d), ok = can(d);
        const cls = [b && 'busy', d === from && 'a', d === to && 'b', from && to && d > from && d < to && 'in', Store.isWeekend(d) && 'we'].filter(Boolean).join(' ');
        cells += `<button type="button" data-d="${d}" class="${cls}" ${ok ? '' : 'disabled'} aria-label="${D.fmt(d)}${b ? ', занято' : ''}" aria-pressed="${d === from || d === to}">${i + 1}</button>`;
      }
      const title = D.fmt(first, { month: 'long' }) + ' ' + m.slice(0, 4);
      return `<div class="cal-m ${extra}"><b>${title}</b><div class="cal-g">${['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map(x => `<span>${x}</span>`).join('')}${cells}</div></div>`;
    }
    function draw() {
      const hint = !from ? 'Выберите день заезда' : !to ? 'Теперь день выезда' : `${D.range(from, to)}, ${nightsText(D.nights(from, to))}`;
      el.innerHTML = `<div class="cal"><div class="cal-nav">
        <button type="button" data-go="-1" aria-label="Предыдущий месяц" ${month <= today.slice(0, 7) ? 'disabled' : ''}>←</button>
        <p aria-live="polite">${hint}</p>
        <button type="button" data-go="1" aria-label="Следующий месяц" ${month >= last.slice(0, 7) ? 'disabled' : ''}>→</button></div>
        <div class="cal-ms">${grid(month, '')}${grid(shift(month, 1), 'cal-2')}</div>
        ${cabin ? '<p class="cal-key"><i></i> занято</p>' : ''}</div>`;
    }
    el.addEventListener('click', e => {
      const go = e.target.closest('[data-go]'), day = e.target.closest('[data-d]');
      if (go) { month = shift(month, +go.dataset.go); draw(); $(`[data-go="${go.dataset.go}"]`, el)?.focus(); }
      if (day) {
        const d = day.dataset.d;
        if (from && !to && d > from && (!cabin || Store.isFree(cabin, from, d))) to = d;
        else if (!busy(d)) { from = d; to = null; }
        draw(); $(`[data-d="${d}"]`, el)?.focus(); onChange({ from, to });
      }
    });
    draw();
    return { set(a, b) { from = a; to = b; if (a) month = a.slice(0, 7); draw(); }, draw };
  },

  /* Кнопка с датами, по нажатию открывает календарь. */
  datesField(el, { from, to, onChange }) {
    let cur = { from, to };
    el.innerHTML = `<button type="button" class="field-btn" aria-expanded="false"><small>Заезд и выезд</small><b></b></button><div class="pop" hidden></div>`;
    const btn = $('button', el), pop = $('.pop', el);
    const text = () => { $('b', btn).textContent = cur.from && cur.to ? D.range(cur.from, cur.to) : 'Любые даты'; };
    const show = on => { pop.hidden = !on; btn.setAttribute('aria-expanded', on); };
    const cal = UI.calendar(pop, { from, to, onChange(v) { if (v.to) { cur = v; text(); show(false); btn.focus(); onChange(v); } } });
    btn.addEventListener('click', () => { if (pop.hidden) cal.set(cur.from, cur.to); show(pop.hidden); });
    document.addEventListener('pointerdown', e => { if (!el.contains(e.target)) show(false); });
    el.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { show(false); btn.focus(); } });
    text();
    return { set(a, b) { cur = { from: a, to: b }; text(); } };
  },

  stepper(el, { value, min = 1, max = 8, onChange = () => {} }) {
    el.innerHTML = `<small id="${el.id}-l">Гости</small><div class="step" role="group" aria-labelledby="${el.id}-l"><button type="button" aria-label="Меньше гостей">−</button><output></output><button type="button" aria-label="Больше гостей">+</button></div>`;
    const [a, b] = $$('button', el), o = $('output', el);
    const draw = () => { o.textContent = guestsText(value); a.disabled = value <= min; b.disabled = value >= max; };
    a.addEventListener('click', () => { value--; draw(); onChange(value); });
    b.addEventListener('click', () => { value++; draw(); onChange(value); });
    draw();
  },

  bill(q) {
    return `<dl class="bill">${q.lines.map(l => `<div><dt>${l.name}</dt><dd>${rub(l.sum)}</dd></div>`).join('')}<div class="bill-t"><dt>Итого</dt><dd>${rub(q.total)}</dd></div></dl>`;
  },
};
