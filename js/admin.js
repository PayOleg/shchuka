let tab = 'all', closeSel = null, timer;
const say = t => { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => el.classList.remove('on'), 2600); };

function stats(s) {
  const t = D.today(), end = D.add(t, 14), live = s.bookings.filter(b => b.status !== 'cancelled');
  let n = 0;
  Store.CABINS.forEach(c => { for (let d = t; d < end; d = D.add(d, 1)) if (live.some(b => b.cabin === c.id && b.from <= d && d < b.to)) n++; });
  const items = [[live.filter(b => b.status === 'new').length, 'ждут ответа'], [live.filter(b => b.from === t).length, 'заездов сегодня'], [Math.round(n / (Store.CABINS.length * 14) * 100) + '%', 'занято на 14 дней'], [rub(live.filter(b => b.to > t).reduce((a, b) => a + b.total, 0)), 'сумма будущих броней']];
  $('#stats').innerHTML = `<dl class="stats">${items.map(([v, k]) => `<div><dd>${v}</dd><dt>${k}</dt></div>`).join('')}</dl>`;
}

function grid(s) {
  const t = D.today(), days = Array.from({ length: 14 }, (_, i) => D.add(t, i)), end = D.add(t, 14);
  let h = '<div class="occ"><span class="occ-n"></span>' + days.map((d, i) => `<span class="occ-d ${Store.isWeekend(d) ? 'we' : ''}" style="grid-column:${i + 2}">${D.fmt(d, { weekday: 'short' })}<b>${+d.slice(8)}</b></span>`).join('');
  Store.CABINS.forEach((c, r) => {
    h += `<span class="occ-n" style="grid-row:${r + 2}">${c.name}</span>` + days.map((d, i) => `<i style="grid-row:${r + 2};grid-column:${i + 2}"></i>`).join('');
    const items = [...s.bookings.filter(b => b.status !== 'cancelled'), ...s.closed.map(x => ({ ...x, status: 'closed' }))];
    items.filter(b => b.cabin === c.id && b.from < end && b.to > t).forEach(b => {
      const a = Math.max(0, D.nights(t, b.from)), z = Math.min(14, D.nights(t, b.to));
      const text = b.status === 'closed' ? 'закрыто' : esc(b.name);
      h += `<span class="occ-b s-${b.status}" style="grid-row:${r + 2};grid-column:${a + 2}/${z + 2}" title="${text}, ${D.range(b.from, b.to)}">${text}</span>`;
    });
  });
  $('#grid').innerHTML = h + '</div>';
}

function orders(s) {
  const names = { all: 'Все', new: 'Новые', confirmed: 'Подтверждённые', cancelled: 'Отменённые' };
  $('#tabs').innerHTML = Object.entries(names).map(([k, v]) => `<button type="button" data-t="${k}" aria-pressed="${k === tab}">${v} ${s.bookings.filter(b => k === 'all' || b.status === k).length}</button>`).join('');
  const list = s.bookings.filter(b => tab === 'all' || b.status === tab).sort((a, b) => b.created - a.created);
  $('#orders').innerHTML = list.map(b => {
    const ex = Store.EXTRAS.filter(e => b.extras.includes(e.id)).map(e => e.name).join(', ');
    return `<article class="ord st-${b.status}"><div><b>${b.id}</b><span class="badge">${Store.STATUSES[b.status].name}</span></div>
      <div><b>${Store.cabin(b.cabin).name}</b><span>${D.range(b.from, b.to)}, ${guestsText(b.guests)}</span>${ex ? `<small>${ex}</small>` : ''}</div>
      <div><b>${esc(b.name)}</b><span>${esc(b.phone)}</span></div><div class="ord-s">${rub(b.total)}</div>
      <div class="acts">${b.status === 'new' ? `<button class="btn" data-s="confirmed" data-id="${b.id}">Подтвердить</button>` : ''}${b.status !== 'cancelled' ? `<button class="btn btn-line" data-s="cancelled" data-id="${b.id}">Отменить</button>` : ''}</div></article>`;
  }).join('') || '<p class="empty">Здесь пока пусто.</p>';
}

function prices(s) {
  $('#prices').innerHTML = `<table><thead><tr><th>Домик</th><th>Будни</th><th>Выходные</th></tr></thead><tbody>${Store.CABINS.map(c => `<tr><th scope="row">${c.name}</th>${['day', 'weekend'].map(k => `<td><input inputmode="numeric" maxlength="7" data-c="${c.id}" data-k="${k}" value="${s.prices[c.id][k]}" aria-label="${c.name}, ${k === 'day' ? 'будни' : 'выходные'}, рублей"></td>`).join('')}</tr>`).join('')}</tbody></table><p class="note">Новая цена сразу появится на сайте. Уже сделанные брони не изменятся.</p>`;
}
function closed(s) {
  $('#closed').innerHTML = s.closed.filter(c => c.to > D.today()).map(c => `<li><span><b>${Store.cabin(c.cabin).name}</b> ${D.range(c.from, c.to)}</span><button class="btn btn-line" type="button" data-open="${c.id}">Открыть</button></li>`).join('');
}
function calendar() {
  closeSel = null; $('#c-go').disabled = true;
  const box = document.createElement('div'); $('#c-cal').replaceChildren(box);
  UI.calendar(box, { cabin: $('#c-cabin').value, onChange(v) { closeSel = v.to ? v : null; $('#c-go').disabled = !v.to; } });
}
function draw() { const s = Store.load(); stats(s); grid(s); orders(s); closed(s); }
function all() { draw(); prices(Store.load()); calendar(); }

$('#c-cabin').innerHTML = Store.CABINS.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
$('#c-cabin').addEventListener('change', calendar);
$('#tabs').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; draw(); $(`[data-t=${tab}]`).focus(); } });
$('#orders').addEventListener('click', e => {
  const b = e.target.closest('[data-s]'); if (!b) return;
  Store.setStatus(b.dataset.id, b.dataset.s); draw(); calendar();
  say(b.dataset.s === 'confirmed' ? `Бронь ${b.dataset.id} подтверждена` : `Бронь ${b.dataset.id} отменена, даты свободны`);
});
$('#prices').addEventListener('change', e => {
  const i = e.target, v = Number(i.value.replace(/\s/g, ''));
  if (!Number.isInteger(v) || v < 500 || v > 500000) { i.value = Store.load().prices[i.dataset.c][i.dataset.k]; return say('Цена должна быть от 500 до 500 000 ₽'); }
  Store.setPrice(i.dataset.c, i.dataset.k, v); i.value = v; say(`${Store.cabin(i.dataset.c).name}: теперь ${rub(v)}`);
});
$('#c-go').addEventListener('click', () => {
  if (!closeSel) return;
  const ok = Store.close($('#c-cabin').value, closeSel.from, closeSel.to);
  $('#c-msg').textContent = ok ? '' : 'На эти даты уже есть бронь. Сначала отмените её.';
  if (ok) say('Даты закрыты'); draw(); calendar();
});
$('#closed').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) { Store.open(b.dataset.open); draw(); calendar(); say('Даты снова открыты'); } });
$('#reset').addEventListener('click', () => { Store.reset(); all(); say('Вернули пример'); });
addEventListener('storage', all);
all();
