import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const CDN = 'https://cdn.jsdelivr.net/npm/';
const W = 2048, H = 1024, RAD = Math.PI/180;

// Natural Earth 5.1.2, 1:10m, India point of view (public domain), simplified with mapshaper.
const INDIA_NOTE = 'Shown as India claims it. Control differs: Pakistan administers Azad Kashmir and Gilgit-Baltistan; China administers Aksai Chin and the Shaksgam Valley (passed to it by Pakistan in 1963, which India does not accept). China also claims Arunachal Pradesh, which India administers.';
async function loadCountries(){
  const { feature } = await import(CDN + 'topojson-client@3.1.0/+esm');
  const res = await fetch(new URL('./world-ind.json', import.meta.url));
  if(!res.ok) throw new Error('Map data ' + res.status);
  const topo = await res.json();
  return feature(topo, topo.objects.countries).features.map(f => {
    const path = new Path2D(); let main = [];
    const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for(const poly of polys) for(const ring of poly){
      let prev = ring[0][0], turn = 0;
      const pts = ring.map(([lon, lat]) => {           // unwrap at the date line
        while(lon + turn - prev > 180) turn -= 360;
        while(lon + turn - prev < -180) turn += 360;
        prev = lon + turn; return [prev, lat];
      });
      if(Math.abs(prev - ring[0][0]) > 180) pts.push([prev, -90], [ring[0][0], -90]);
      if(pts.length > main.length) main = pts;
      for(const shift of [-360, 0, 360]){
        pts.forEach(([lon, lat], i) => path[i ? 'lineTo' : 'moveTo']((lon+shift+180)/360*W, (90-lat)/180*H));
        path.closePath();
      }
    }
    const centre = [0,1].map(k => main.reduce((s,p) => s+p[k], 0)/main.length);
    return { name:f.properties.name, path, centre };
  }).sort((a,b) => a.name.localeCompare(b.name));
}

const toVector = (lon, lat, r) => new THREE.Vector3(
  Math.cos(lat*RAD)*Math.cos(lon*RAD), Math.sin(lat*RAD), -Math.cos(lat*RAD)*Math.sin(lon*RAD)).multiplyScalar(r);

export async function createEarth(canvas, isPaused, panel){
  const countries = await loadCountries();
  const map = document.createElement('canvas'); map.width = W; map.height = H;
  const g = map.getContext('2d');
  const texture = new THREE.CanvasTexture(map); texture.colorSpace = THREE.SRGBColorSpace;

  function draw(chosen){
    g.fillStyle = '#0d3561'; g.fillRect(0,0,W,H);
    g.strokeStyle = '#dfeee0'; g.lineWidth = 1;
    for(const c of countries){ g.fillStyle = c === chosen ? '#ffb347' : '#3f7d54'; g.fill(c.path); g.stroke(c.path); }
    for(let lon=0; lon<=360; lon+=30){ g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(lon/360*W, 0, 1, H); }
    for(let lat=-60; lat<=60; lat+=30){ g.fillStyle = lat ? 'rgba(255,255,255,.18)' : '#ffdf5e'; g.fillRect(0, (90-lat)/180*H, W, lat ? 1 : 3); }
    texture.needsUpdate = true;
  }
  draw();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, .1, 100);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping:true, enablePan:false, minDistance:6.5, maxDistance:40, enabled:false });
  const globe = new THREE.Mesh(new THREE.SphereGeometry(5, 96, 64), new THREE.MeshLambertMaterial({ map:texture }));
  const sun = new THREE.DirectionalLight(0xffffff, 2.6);
  globe.add(sun);   // sunlight stays fixed to the map while the view turns
  scene.add(globe, new THREE.AmbientLight(0xffffff, 1.3));

  panel.innerHTML = `<label>Country <select><option value="">Choose a country</option></select></label>
    <label>Date: <output></output><input type="range" min="1" max="365"></label>
    <p aria-live="polite">Tap the globe to read latitude and longitude.</p>
    <small>Sunlight is approximate, using the current UTC time. Yellow line: equator. Grid: every 30°. Simplified map, not for navigation or legal use. India’s borders follow Natural Earth’s India viewpoint and are not certified by the <a href="https://surveyofindia.gov.in/pages/political-map-of-india">Survey of India</a>. <a href="https://www.naturalearthdata.com/">Natural Earth</a>.</small>`;
  const [select, slider] = [panel.querySelector('select'), panel.querySelector('input')];
  const [dateOut, info] = [panel.querySelector('output'), panel.querySelector('p')];
  countries.forEach((c,i) => select.add(new Option(c.name, i)));

  function setDay(day){
    const tilt = -23.44*Math.cos(2*Math.PI*(day+10)/365);
    const now = new Date(), hours = now.getUTCHours() + now.getUTCMinutes()/60;
    sun.position.copy(toVector(-15*(hours-12), tilt, 20));
    dateOut.textContent = new Date(Date.UTC(2027,0,day)).toLocaleDateString('en-GB', { day:'numeric', month:'long', timeZone:'UTC' })
      + `. Sun overhead near ${Math.abs(tilt).toFixed(1)}° ${tilt < 0 ? 'S' : 'N'}`;
  }
  const today = Math.floor((Date.now() - Date.UTC(new Date().getUTCFullYear(),0,0))/864e5);
  slider.value = today; setDay(today); slider.oninput = () => setDay(+slider.value);

  let spin = true;
  function look(lon, lat){
    globe.updateMatrixWorld();
    camera.position.copy(globe.localToWorld(toVector(lon, lat, innerWidth < innerHeight ? 24 : 15)));
    controls.update();
  }
  function choose(country){
    draw(country);
    if(!country) return;
    spin = false;
    look(...country.centre);
    info.textContent = `${country.name}: highlighted in orange. ${country.name === 'India' ? INDIA_NOTE : ''}`;
  }
  select.onchange = () => choose(countries[select.value]);

  let down;
  canvas.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
  canvas.addEventListener('pointerup', e => {
    if(!controls.enabled || !down || Math.hypot(e.clientX-down[0], e.clientY-down[1]) > 6) return;
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1, 1-e.clientY/innerHeight*2), camera);
    const hit = ray.intersectObject(globe, false)[0];
    if(!hit) return;
    const lon = hit.uv.x*360-180, lat = hit.uv.y*180-90;
    const found = countries.find(c => g.isPointInPath(c.path, (lon+180)/360*W, (90-lat)/180*H));
    select.value = found ? countries.indexOf(found) : '';
    draw(found); spin = false;
    info.textContent = `${Math.abs(lat).toFixed(1)}° ${lat<0?'S':'N'}, ${Math.abs(lon).toFixed(1)}° ${lon<0?'W':'E'}. ${found ? found.name : 'No country in this map here'}. ${found?.name === 'India' ? INDIA_NOTE : ''}`;
  });

  function reset(){ spin = true; select.value = ''; draw(); look(78, 20); }
  reset();

  return { scene, camera, controls, reset,
    update(dt){
      if(camera.aspect !== innerWidth/innerHeight){ camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); }
      if(spin && !isPaused()) globe.rotation.y += dt*.05;
      controls.update();
    }
  };
}
