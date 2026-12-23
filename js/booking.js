const root = $('#booking'), q = params(), c = Store.cabin(q.cabin), { from, to } = urlDates();
const taken = () => {
  const n = Store.nearest(c.id, from, D.nights(from, to));
  root.innerHTML = `<section class="head"><h1>Эти даты уже заняты</h1><p class="lead">${c.name} занят ${D.range(from, to)}.${n ? ` Ближайшее свободное окно той же длины: ${D.range(n.from, n.to)}.` : ''}</p>
    ${n ? `<a class="btn" href="${link('booking.html', { cabin: c.id, ...n, guests: q.guests })}">Взять ${D.range(n.from, n.to)}</a> ` : ''}<a class="btn btn-line" href="${link('cabin.html', { id: c.id })}">Открыть календарь</a></section>`;
};
if (!c || !from) {
  root.innerHTML = '<section class="head"><h1>Сначала выберите домик и даты</h1><p class="lead">После этого здесь появится итог и форма.</p><a class="btn" href="cabins.html">К домикам</a></section>';
} else if (!Store.isFree(c.id, from, to)) taken();
else {
  const guests = Math.min(c.guests, Math.max(1, parseInt(q.guests, 10) || 1));
  const data = () => ({ cabin: c.id, from, to, guests, extras: $$('[name=extra]:checked').map(x => x.value) });
  root.innerHTML = `<section class="head"><p class="crumb"><a href="${link('cabin.html', { id: c.id, from, to, guests })}">${c.name}, изменить даты</a></p><h1>Бронирование</h1></section>
    <form class="book" id="form" novalidate><div>
      <fieldset><legend>Добавить к отдыху</legend><div class="extras">${Store.EXTRAS.map(e => `<label><input type="checkbox" name="extra" value="${e.id}"${q.extra === e.id ? ' checked' : ''}><span><b>${e.name}</b><small>${e.note}</small></span><em>${rub(e.price)}</em></label>`).join('')}</div></fieldset>
      <fieldset><legend>Как с вами связаться</legend>
        <label class="lab" for="name">Имя</label><input id="name" autocomplete="given-name" maxlength="40" aria-describedby="e-name"><p class="err" id="e-name"></p>
        <label class="lab" for="phone">Телефон</label><input id="phone" type="tel" autocomplete="tel" maxlength="20" placeholder="+7 900 000-00-00" aria-describedby="e-phone"><p class="err" id="e-phone"></p>
        <p class="note">Это демо: данные останутся в вашем браузере, можно вписать любые.</p></fieldset></div>
      <aside class="panel"><img src="${photo(c.id)}" alt=""><h2>${c.name}</h2><p class="p-d"><b>${D.range(from, to)}</b>${nightsText(D.nights(from, to))}, ${guestsText(guests)}</p><div id="bill" aria-live="polite"></div><button class="btn btn-w" type="submit">Забронировать</button></aside></form>`;
  const bill = () => { $('#bill').innerHTML = UI.bill(Store.quote(data())); };
  bill();
  addEventListener('storage', () => { if ($('#form')) bill(); });
  const form = $('#form');
  form.addEventListener('change', bill);
  const check = {
    name: v => (v.trim().length >= 2 ? '' : 'Напишите имя, хотя бы две буквы'),
    phone: v => { const n = v.replace(/\D/g, '').length; return n >= 10 && n <= 12 ? '' : 'Проверьте номер: в нём должно быть 11 цифр'; },
  };
  const test = id => { const m = check[id]($('#' + id).value); $('#e-' + id).textContent = m; $('#' + id).setAttribute('aria-invalid', !!m); return !m; };
  Object.keys(check).forEach(id => $('#' + id).addEventListener('input', () => { if ($('#e-' + id).textContent) test(id); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = Object.keys(check).filter(id => !test(id));
    if (bad.length) return $('#' + bad[0]).focus();
    const b = Store.book({ ...data(), name: $('#name').value.trim(), phone: $('#phone').value.trim() });
    if (!b) { taken(); return scrollTo(0, 0); }
    history.replaceState(null, '', link('my.html', { id: b.id })); // обновление страницы не создаст вторую бронь
    document.title = `Бронь ${b.id} | Щука и ель`;
    root.innerHTML = `<section class="head done"><p>Номер брони</p><h1 tabindex="-1">${b.id}</h1><p class="lead">${c.name}, ${D.range(from, to)}. Даты закреплены за вами, итог ${rub(b.total)}, оплата при заезде.</p>
      <div class="acts"><a class="btn" href="${link('my.html', { id: b.id })}">Посмотреть бронь</a><a class="btn btn-line" href="admin.html#orders">Увидеть её в админке</a></div></section>`;
    scrollTo(0, 0); $('h1', root).focus();
  });
}
