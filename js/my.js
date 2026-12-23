const num = $('#num'), res = $('#result'), err = $('#find-err');
let shown = null, ask = false;
function draw() {
  const b = shown && Store.find(shown);
  if (!b) { res.innerHTML = ''; return; }
  const c = Store.cabin(b.cabin), st = Store.STATUSES[b.status], ex = Store.EXTRAS.filter(e => b.extras.includes(e.id)).map(e => e.name);
  res.innerHTML = `<article class="ticket st-${b.status}"><img src="${photo(b.cabin)}" alt="${c.name}"><div>
    <p class="badge">${st.name}</p><h2>${c.name}</h2><p>${st.text}</p>
    <dl><div><dt>Даты</dt><dd>${D.range(b.from, b.to)}, ${nightsText(D.nights(b.from, b.to))}</dd></div><div><dt>Гости</dt><dd>${b.guests}</dd></div>${ex.length ? `<div><dt>Дополнения</dt><dd>${ex.join(', ')}</dd></div>` : ''}<div><dt>Итого</dt><dd>${rub(b.total)}</dd></div></dl>
    ${b.status === 'cancelled' ? '<a class="btn" href="cabins.html">Выбрать новые даты</a>' : ask ? '<p><b>Точно отменить? Даты сразу освободятся.</b></p><div class="acts"><button class="btn btn-red" data-a="yes">Да, отменить</button><button class="btn btn-line" data-a="no">Оставить</button></div>' : '<button class="btn btn-line" data-a="ask">Отменить бронь</button>'}</div></article>`;
}
function find(v) {
  shown = null; ask = false; err.textContent = '';
  if (!/^\d+$/.test(v)) err.textContent = 'Введите номер цифрами, например 2044';
  else if (!Store.find(v)) err.textContent = `Брони ${v} нет. Проверьте номер`;
  else { shown = v; history.replaceState(null, '', link('my.html', { id: v })); }
  draw();
}
$('#find').addEventListener('submit', e => { e.preventDefault(); find(num.value.trim()); });
res.addEventListener('click', e => {
  const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
  if (a === 'yes') Store.setStatus(shown, 'cancelled');
  ask = a === 'ask'; draw();
});
if (params().id) { num.value = params().id; find(num.value.trim()); }
addEventListener('storage', draw);
