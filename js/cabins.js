let { from, to } = urlDates();
let guests = Math.min(8, Math.max(1, parseInt(params().guests, 10) || 1));
const max = $('#f-max'), TOP = +max.max;

const dates = UI.datesField($('#f-dates'), { from, to, onChange(v) { from = v.from; to = v.to; draw(); } });
const steps = () => UI.stepper($('#f-guests'), { value: guests, onChange(v) { guests = v; draw(); } });
steps();
max.addEventListener('input', () => draw());
$('#f-reset').addEventListener('click', () => { from = to = null; guests = 1; max.value = TOP; dates.set(null, null); steps(); draw(); });

function draw() {
  const s = Store.load(), lim = +max.value;
  $('#f-max-t').textContent = lim >= TOP ? 'любая' : 'до ' + rub(lim);
  history.replaceState(null, '', link('cabins.html', { from, to, guests: guests > 1 ? guests : null }));
  const fit = Store.CABINS.filter(c => c.guests >= guests && (lim >= TOP || s.prices[c.id].day <= lim))
    .map(c => ({ c, p: s.prices[c.id], free: !from || Store.isFree(c.id, from, to, s) })).sort((a, b) => b.free - a.free);
  const free = fit.filter(x => x.free).length;
  $('#sum').textContent = from
    ? (free ? `${plural(free, 'домик свободен', 'домика свободны', 'домиков свободны')} ${D.range(from, to)}.` : fit.length ? 'На эти даты всё занято, но рядом есть свободные окна.' : 'Под такие условия домиков нет.')
    : 'Выберите даты, и мы покажем только свободные домики и точную цену.';
  $('#list').innerHTML = fit.map(({ c, p, free }) => {
    let price = `<p class="price"><b>${rub(p.day)}</b> будни<br><b>${rub(p.weekend)}</b> выходные</p>`, to2 = { id: c.id, guests: guests > 1 ? guests : null, from, to }, cta = 'Смотреть домик';
    if (from && free) { const q = Store.quote({ cabin: c.id, from, to }, s); price = `<p class="price"><b class="big">${rub(q.total)}</b><br>за ${plural(q.nights, 'ночь', 'ночи', 'ночей')}</p>`; cta = 'Выбрать'; }
    if (from && !free) {
      const n = Store.nearest(c.id, from, D.nights(from, to));
      price = `<p class="price">Занят на ваши даты.${n ? `<br>Свободен <b>${D.range(n.from, n.to)}</b>` : ''}</p>`;
      if (n) { to2 = { ...to2, ...n }; cta = 'Взять эти даты'; }
    }
    return `<article class="row ${free ? '' : 'row-off'}"><a class="row-img" href="${link('cabin.html', to2)}" tabindex="-1" aria-hidden="true"><img src="${photo(c.id)}" alt="" loading="lazy"></a>
      <div class="row-t"><h2><a href="${link('cabin.html', to2)}">${c.name}</a></h2><p>${c.lead}</p><ul class="facts"><li>до ${plural(c.guests, 'гостя', 'гостей', 'гостей')}</li><li>${c.area} м²</li><li>${c.rooms}</li><li>${c.walk}</li></ul></div>
      <div class="row-p">${price}<a class="btn ${free ? '' : 'btn-line'}" href="${link('cabin.html', to2)}">${cta}</a></div></article>`;
  }).join('') || '<div class="empty"><h2>Таких домиков у нас нет</h2><p>Уменьшите число гостей или поднимите цену. Большая ель принимает до восьми человек.</p></div>';
}
draw();
addEventListener('storage', draw);
