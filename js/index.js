let sFrom = null, sTo = null, sGuests = 2;
UI.datesField($('#s-dates'), { from: null, to: null, onChange: v => { sFrom = v.from; sTo = v.to; } });
UI.stepper($('#s-guests'), { value: 2, onChange: v => { sGuests = v; } });
$('#search').addEventListener('submit', e => { e.preventDefault(); location.href = link('cabins.html', { from: sFrom, to: sTo, guests: sGuests }); });

function draw() {
  const s = Store.load();
  $('#mosaic').innerHTML = ['bolshaya', 'lodochny', 'lesnichiy', 'zavod', 'storozhka'].map(id => {
    const c = Store.cabin(id);
    return `<a href="${link('cabin.html', { id })}"><img src="${photo(id)}" alt="${c.name}, ${c.place}" loading="lazy"><span><b>${c.name}</b><small>до ${plural(c.guests, 'гостя', 'гостей', 'гостей')}, от ${rub(Math.min(s.prices[id].day, s.prices[id].weekend))}</small></span></a>`;
  }).join('');
}
draw();
addEventListener('storage', draw);
