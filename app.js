const $ = id => document.getElementById(id);
const nav = $('nav'), menu = $('menu');

menu.onclick = () => menu.setAttribute('aria-expanded', nav.classList.toggle('open'));

let entered = false;
function route(){
  const about = location.hash === '#about';
  $('about').hidden = !about;
  $('hero').hidden = about || entered;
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
  const { createGalaxy } = await import('./engines/galaxy.js');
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
  $('reset').onclick = () => { entered = false; route(); galaxy.reset(); };
  document.querySelectorAll('a[href="#home"]').forEach(a => a.addEventListener('click', () => $('reset').click()));

  if(!document.fullscreenEnabled) $('full').hidden = true;
  $('full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();

  $('space').addEventListener('webglcontextlost', () => fail('The graphics context was lost. Reload the page and choose Low graphics.'));
} catch (error) {
  console.error(error);
  fail('The 3D galaxy could not start. Check your internet connection and that your browser supports WebGL, then reload.');
}
