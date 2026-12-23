const c = Store.cabin(params().id), root = $('#cabin');
if (!c) {
  root.innerHTML = '<section class="wrap head"><h1>Такого домика нет</h1><p class="lead">Возможно, ссылка устарела.</p><a class="btn" href="cabins.html">Все домики</a></section>';
} else {
  document.title = `${c.name} | Щука и ель`;
  let { from, to } = urlDates();
  if (from && !Store.isFree(c.id, from, to)) from = to = null;
  let guests = Math.min(c.guests, Math.max(1, parseInt(params().guests, 10) || Math.min(2, c.guests)));
  const shots = PHOTOS[c.id];
  root.innerHTML = `
    <section class="wrap head cab-h"><p class="crumb"><a href="cabins.html">Домики</a></p><h1>${c.name}</h1><p class="lead">${c.lead}</p></section>
    <section class="wrap gal"><img id="g-main" src="${shots[0][0]}" alt="${shots[0][1]}"><div class="gal-t">${shots.map(([src, alt], i) => `<button type="button" data-i="${i}" aria-pressed="${!i}" aria-label="Фото: ${alt}"><img src="${src}" alt=""></button>`).join('')}</div></section>
    <section class="wrap cab">
      <div class="cab-t"><ul class="facts facts-big"><li>до ${plural(c.guests, 'гостя', 'гостей', 'гостей')}</li><li>${c.area} м²</li><li>${c.rooms}</li><li>${c.walk}</li></ul>
        <p>${c.text}</p><h2>Что внутри</h2><ul class="has">${c.has.map(h => `<li>${h}</li>`).join('')}</ul>
        <h2 id="dates">Свободные даты</h2><div id="cal"></div></div>
      <aside class="panel" aria-label="Ваша бронь"><div id="p-guests" class="field"></div><div id="p-bill" aria-live="polite"></div></aside>
    </section>
    <section class="wrap sec"><h2>Другие дома</h2><div class="others">${Store.CABINS.filter(x => x.id !== c.id).sort((a, b) => Math.abs(a.guests - c.guests) - Math.abs(b.guests - c.guests)).slice(0, 3).map(x => `<a href="${link('cabin.html', { id: x.id })}"><img src="${photo(x.id)}" alt="" loading="lazy"><b>${x.name}</b><small>до ${plural(x.guests, 'гостя', 'гостей', 'гостей')}</small></a>`).join('')}</div></section>`;

  const bill = () => {
    const p = Store.load().prices[c.id];
    $('#p-bill').innerHTML = from && to
      ? `<p class="p-d"><b>${D.range(from, to)}</b>заезд с 14:00, выезд до 12:00</p>${UI.bill(Store.quote({ cabin: c.id, from, to }))}<a class="btn btn-w" href="${link('booking.html', { cabin: c.id, from, to, guests })}">Забронировать</a><p class="note">Баню и лодку добавите на следующем шаге.</p>`
      : `<p class="price"><b class="big">${rub(p.day)}</b> за ночь в будни<br><b>${rub(p.weekend)}</b> в пятницу и субботу</p><a class="btn btn-w" href="#dates">Выбрать даты</a>`;
  };
  const cal = UI.calendar($('#cal'), { cabin: c.id, from, to, onChange(v) { from = v.from; to = v.to; bill(); } });
  UI.stepper($('#p-guests'), { value: guests, max: c.guests, onChange(v) { guests = v; bill(); } });
  bill();
  $('.gal-t').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const [src, alt] = shots[b.dataset.i];
    $('#g-main').src = src; $('#g-main').alt = alt;
    $$('.gal-t button').forEach(x => x.setAttribute('aria-pressed', x === b));
  });
  addEventListener('storage', () => { if (from && to && !Store.isFree(c.id, from, to)) from = to = null; cal.set(from, to); bill(); });
}
