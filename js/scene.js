// Нарисованный лес у озера: день, ночь, отражение и щука.
(() => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const W = 1600, SHORE = 600;

  function spruce(x, base, h) {
    const w = h * (0.17 + rnd() * 0.05), top = base - h, t = 6;
    let l = '', r = '';
    for (let i = 1; i <= t; i++) {
      const y = top + h * 0.93 * i / t, out = w * Math.pow(i / t, 0.85), inn = out * 0.52;
      r += `L${(x + out).toFixed(1)} ${(y + 4).toFixed(1)}L${(x + inn).toFixed(1)} ${(y - 3).toFixed(1)}`;
      l = `L${(x - inn).toFixed(1)} ${(y - 3).toFixed(1)}L${(x - out).toFixed(1)} ${(y + 4).toFixed(1)}` + l;
    }
    return `M${x.toFixed(1)} ${top.toFixed(1)}${r}L${(x + 3).toFixed(1)} ${base}L${(x - 3).toFixed(1)} ${base}${l}Z`;
  }
  function forest(cls, base, min, max, step, skip = () => false) {
    let d = '';
    for (let x = -20; x < W + 20; x += step * (0.6 + rnd() * 0.8)) if (!skip(x)) {
      const low = Math.min(1, Math.max(0.36, (x - 430) / 260)); // слева лес ниже: там стоит заголовок
      d += spruce(x, base + rnd() * 6, (min + rnd() * (max - min)) * low);
    }
    return `<path class="${cls}" d="${d}"/>`;
  }
  function house(x, w, h, roof, wins) {
    const y = SHORE - h; let logs = '';
    for (let i = 1; i < h / 11; i++) logs += `M${x} ${y + i * 11}h${w}`;
    return `<g><rect class="h-wall" x="${x}" y="${y}" width="${w}" height="${h}"/><path class="h-log" d="${logs}"/>
      <rect class="h-roof" x="${x + w * 0.7}" y="${y - roof}" width="13" height="${roof * 0.8}"/>
      <path class="h-roof" d="M${x - 14} ${y + 5}L${x + w / 2} ${y - roof}L${x + w + 14} ${y + 5}Z"/>
      ${wins.map(([a, b, s]) => `<circle class="glow" cx="${x + a + s / 2}" cy="${y + b + s / 2}" r="${s * 2.1}"/><rect class="win" x="${x + a}" y="${y + b}" width="${s}" height="${s * 1.15}"/><path class="h-log" d="M${x + a + s / 2} ${y + b}v${s * 1.15}M${x + a} ${y + b + s * 0.55}h${s}"/>`).join('')}</g>`;
  }
  const smoke = (x, y) => [0, 1, 2].map(i => `<circle class="smoke" style="animation-delay:${-i * 2.3}s" cx="${x}" cy="${y}" r="9"/>`).join('');
  let stars = '', ripples = '', flies = '';
  for (let i = 0; i < 110; i++) stars += `<circle cx="${(rnd() * W).toFixed()}" cy="${(rnd() * 400).toFixed()}" r="${(0.6 + rnd() * 1.4).toFixed(1)}" opacity="${(0.4 + rnd() * 0.6).toFixed(2)}"/>`;
  for (let i = 0; i < 26; i++) { const y = SHORE + 14 + i * 11; ripples += `<path style="animation-delay:${(-rnd() * 6).toFixed(1)}s" d="M${(rnd() * W).toFixed()} ${y}h${(40 + rnd() * 150).toFixed()}"/>`; }
  for (let i = 0; i < 14; i++) flies += `<circle style="animation-delay:${(-rnd() * 5).toFixed(1)}s" cx="${(560 + rnd() * 520).toFixed()}" cy="${(530 + rnd() * 62).toFixed()}" r="2.200"/>`;

  const clear = x => (x > 640 && x < 935) || (x > 1075 && x < 1345);
  const land = forest('t1', SHORE - 4, 120, 210, 26) + forest('t2', SHORE, 170, 290, 34, x => x > 700 && x < 880)
    + `<path class="t3" d="M0 ${SHORE - 9}Q200 ${SHORE - 17} 420 ${SHORE - 10}T820 ${SHORE - 12} 1200 ${SHORE - 10} 1600 ${SHORE - 14}V${SHORE + 1}H0Z"/>`
    + house(735, 150, 68, 58, [[22, 20, 24], [104, 20, 24]]) + house(1160, 104, 52, 44, [[40, 16, 22]])
    + forest('t3', SHORE + 2, 230, 400, 46, x => clear(x) || (x > 560 && x < 1080));

  document.getElementById('scene').innerHTML = `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
    <defs>
      <linearGradient id="gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fbcc0"/><stop offset=".7" stop-color="#dfe9dc"/><stop offset="1" stop-color="#f3e6c4"/></linearGradient>
      <linearGradient id="gn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071522"/><stop offset=".7" stop-color="#143444"/><stop offset="1" stop-color="#2b5557"/></linearGradient>
      <linearGradient id="wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9dbdb4" stop-opacity=".45"/><stop offset="1" stop-color="#2d6462"/></linearGradient>
      <linearGradient id="wn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10303a" stop-opacity=".45"/><stop offset="1" stop-color="#06161d"/></linearGradient>
      <clipPath id="cw"><rect y="${SHORE}" width="1600" height="300"/></clipPath>
      <radialGradient id="gg"><stop offset="0" stop-color="#ffc55c" stop-opacity=".75"/><stop offset="1" stop-color="#ffc55c" stop-opacity="0"/></radialGradient>
      <radialGradient id="fg"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1600" height="${SHORE}" fill="url(#gd)"/><rect class="n" width="1600" height="${SHORE}" fill="url(#gn)"/>
    <g class="n stars">${stars}</g>
    <circle class="sun" cx="1010" cy="330" r="46"/><g class="moon"><circle cx="1010" cy="330" r="38"/></g>
    <g id="land">${land}</g>${smoke(845, 478)}${smoke(1238, 508)}
    <rect y="${SHORE}" width="1600" height="300" fill="url(#gd)"/><rect class="n" y="${SHORE}" width="1600" height="300" fill="url(#gn)"/>
    <g clip-path="url(#cw)"><use href="#land" transform="translate(0 ${SHORE * 2}) scale(1 -1)" opacity=".55"/></g>
    <rect y="${SHORE}" width="1600" height="300" fill="url(#wd)"/><rect class="n" y="${SHORE}" width="1600" height="300" fill="url(#wn)"/>
    <g class="ripples">${ripples}</g>
    <path class="h-roof" d="M770 ${SHORE}h60v7h-60zM788 ${SHORE + 7}h24l22 46h-68zM774 ${SHORE + 53}h4v14h-4zM822 ${SHORE + 53}h4v14h-4z"/>
    <g class="pike" id="pike"><path d="M-52 0C-40-13-8-15 22-10L52-3 60 0 52 4C24 13-30 14-52 0ZM-48 0-72-14-66 0-72 14ZM-34-10-22-24-12-13Z"/><circle cx="38" cy="-4" r="2.400"/></g>
    <g class="splash" id="splash"><ellipse cx="960" cy="690" rx="30" ry="6"/><ellipse cx="960" cy="690" rx="54" ry="11"/></g>
    <g class="fog"><ellipse cx="420" cy="${SHORE + 4}" rx="520" ry="42" fill="url(#fg)"/><ellipse cx="1180" cy="${SHORE - 8}" rx="600" ry="50" fill="url(#fg)"/></g>
    <g class="flies">${flies}</g></svg>`;

  const hero = document.getElementById('hero'), btn = document.getElementById('daynight');
  function night(on) {
    hero.classList.toggle('night', on);
    btn.setAttribute('aria-pressed', on);
    btn.querySelector('span').textContent = on ? 'Вернуть день' : 'Включить ночь';
  }
  btn.addEventListener('click', () => night(!hero.classList.contains('night')));
  const h = new Date().getHours();
  night(h >= 20 || h < 7); // вечером гостя встречает ночной лес

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const jump = () => ['pike', 'splash'].forEach(id => { const e = document.getElementById(id); e.classList.remove('go'); void e.getBoundingClientRect(); e.classList.add('go'); });
    setTimeout(jump, 2500);
    setInterval(() => { if (!document.hidden && scrollY < innerHeight) jump(); }, 13000);
    document.getElementById('scene').addEventListener('click', jump);
  }
})();
