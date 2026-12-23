// Нарисованная схема базы: домики ведут на свои страницы.
(() => {
  const spots = { storozhka: [92, 70], lesnichiy: [214, 128], bolshaya: [352, 96], zavod: [196, 236], lodochny: [420, 222] };
  let trees = '', seed = 3;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 150; i++) {
    const x = rnd() * 600, y = rnd() * 235, near = Object.values(spots).some(([a, b]) => Math.abs(a - x) < 58 && Math.abs(b - y) < 34) || (Math.abs(x - 470) < 42 && y > 90 && y < 170);
    if (!near && y < 205 - Math.sin(x / 95) * 16) trees += `M${x.toFixed()} ${(y - 15).toFixed()}l6 15h-12z`;
  }
  document.getElementById('map').innerHTML = `<svg viewBox="0 0 600 400" role="group" aria-label="Схема базы">
    <rect class="m-land" width="600" height="400"/><path class="m-tree" d="${trees}"/>
    <path class="m-lake" d="M0 262C60 222 120 250 190 252S330 214 420 238 540 262 600 226V400H0Z"/>
    <path class="m-wave" d="M70 320q12-8 24 0t24 0M260 350q12-8 24 0t24 0M450 310q12-8 24 0t24 0"/>
    <path class="m-path" d="M600 60C520 60 500 100 440 110S290 130 214 142 120 110 92 84M214 142C206 180 200 200 196 226M400 118C420 150 420 180 420 210"/>
    <g class="m-bath"><rect x="458" y="118" width="24" height="18"/><path d="M452 120l18-14 18 14z"/><text x="470" y="156">баня</text></g>
    <text class="m-t" x="592" y="50" text-anchor="end">въезд</text><text class="m-t m-w" x="300" y="312" text-anchor="middle">озеро Еловое</text>
    ${Object.entries(spots).map(([id, [x, y]]) => `<a href="${link('cabin.html', { id })}"><rect class="m-hit" x="${x - 52}" y="${y - 26}" width="104" height="60"/><path d="M${x - 17} ${y}l17-15 17 15h-4v15h-26v-15z"/><text x="${x}" y="${y + 29}">${Store.cabin(id).name}</text></a>`).join('')}</svg>
    <figcaption>Нажмите на домик, чтобы открыть его страницу.</figcaption>`;
})();
