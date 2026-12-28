const $ = id => document.getElementById(id);
const nav = $('nav'), menu = $('menu');

menu.onclick = () => menu.setAttribute('aria-expanded', nav.classList.toggle('open'));

let entered = false;
let onRoute = () => {};
let astroReady, mathReady;
function route(){
  const about = location.hash === '#about';
  const solar = location.hash === '#solar';
  $('about').hidden = !about;
  $('solar').hidden = !solar;
  const earth = location.hash === '#earth';
  $('earth').hidden = !earth;
  const astro = location.hash === '#astro';
  $('astro').hidden = !astro;
  if(astro) astroReady ||= import('./astro.js').then(m => m.createAstro($('astro')))
    .catch(e => { console.error(e); astroReady = null; $('astro').textContent = 'The calculators could not load. Reload the page.'; });
  const math = location.hash === '#math';
  $('math').hidden = !math;
  if(math) mathReady ||= import('./mathlab.js').then(m => m.createMath($('math')))
    .catch(e => { console.error(e); mathReady = null; $('math').textContent = 'The maths lab could not load. Reload the page.'; });
  const lab = ['#blackhole','#exo','#quantum','#future'].includes(location.hash) && location.hash.slice(1);
  $('lab').hidden = !lab;
  if(lab) import('./labs.js').then(m => { if(location.hash === '#'+lab) m.showLab($('lab'), lab); })
    .catch(e => { console.error(e); $('lab').textContent = 'This lab could not load. Reload the page.'; });
  $('hero').hidden = about || solar || earth || astro || math || !!lab || entered;
  onRoute(location.hash);
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', false);
}
addEventListener('hashchange', route);
route();

function fail(message){
  $('fallback').textContent = message;
  $('fallback').hidden = false;
  $('controls').hidden = true;
  $('enter').hidden = true;
}

try {
  const { createGalaxy } = await import('./galaxy.js');
  const galaxy = createGalaxy($('space'));

  let saved = null;
  try { saved = localStorage.getItem('astra-quality'); } catch {}
  const quality = $('quality');
  quality.value = saved || (innerWidth < 800 ? 'low' : 'medium');
  galaxy.setQuality(quality.value);
  quality.onchange = () => {
    galaxy.setQuality(quality.value);
    try { localStorage.setItem('astra-quality', quality.value); } catch {}
  };

  const label = () => $('pause').textContent = galaxy.isPaused() ? 'Resume' : 'Pause';
  label();
  $('pause').onclick = () => { galaxy.togglePause(); label(); };
  $('enter').onclick = () => { entered = true; route(); galaxy.enter(); };
  let solar = null;
  function info(name){
    const b = solar.bodies.find(x => x[0] === name);
    if(!b){ $('info').textContent = 'Choose a world, or tap one in the scene.'; return; }
    const [n,, d, dist, period, grav, temp, moons,, fact] = b;
    const rows = [['Diameter', d.toLocaleString() + ' km'], ['Surface gravity', grav + ' m/s²'],
      ['Your weight vs Earth', Math.round(grav/9.8*100) + '%'], ['Mean temperature', temp + ' °C']];
    if(dist) rows.push([n === 'Moon' ? 'Distance from Earth' : 'Distance from Sun', dist + ' million km'],
      ['Orbit', period.toLocaleString() + ' days']);
    if(moons !== null && n !== 'Moon') rows.push(['Moons', moons]);
    $('info').innerHTML = `<h2>${n}</h2><p>${fact}</p><dl>${rows.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl>`;
  }
  const pick = name => { $('body').value = name; solar.focus(name); info(name); };
  let visit = 0, earth = null, loadingEarth = null;
  onRoute = async hash => {
    const on = hash === '#solar';
    const mine = ++visit;
    $('enter').hidden = on || hash === '#earth' || hash === '#astro' || hash === '#math' || !$('lab').hidden;
    if(hash === '#earth'){
      galaxy.setView(null);
      try {
        loadingEarth ||= import('./earth.js').then(m => m.createEarth($('space'), galaxy.isPaused, $('earth')));
        earth = await loadingEarth;
        if(mine === visit) galaxy.setView(earth);
      } catch (error) {
        console.error(error);
        loadingEarth = null;
        $('earth').textContent = 'The Earth map could not load. Check your connection, then open Earth again.';
      }
      return;
    }
    if(!on){ galaxy.setView(null); return; }
    if(!solar){
      try {
        const { createSolar } = await import('./solar.js');
        if(!solar){
          solar = createSolar($('space'), galaxy.isPaused);
          solar.controls.enabled = false;
          solar.bodies.forEach(b => $('body').add(new Option(b[0], b[0])));
          solar.onPick(pick);
          $('body').onchange = () => pick($('body').value);
          $('speed').oninput = () => { $('days').textContent = $('speed').value; solar.setSpeed(+$('speed').value); };
          info('');
        }
      } catch (error) {
        console.error(error);
        $('info').textContent = 'The solar system could not load. Check your connection and reload.';
        return;
      }
    }
    if(mine === visit) galaxy.setView(solar);
  };
  route();
  $('reset').onclick = () => {
    if(location.hash === '#earth'){ earth?.reset(); return; }
    if(location.hash === '#solar'){ pick(''); return; }
    entered = false; route(); galaxy.reset();
  };
  document.querySelectorAll('a[href="#home"]').forEach(a => a.addEventListener('click', () => $('reset').click()));

  if(!document.fullscreenEnabled) $('full').hidden = true;
  $('full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();

  $('space').addEventListener('webglcontextlost', () => fail('The graphics context was lost. Reload the page and choose Low graphics.'));
} catch (error) {
  console.error(error);
  fail('The 3D galaxy could not start. Check your internet connection and that your browser supports WebGL, then reload.');
}
