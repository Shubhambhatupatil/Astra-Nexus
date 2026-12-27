import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Planet and Moon values: NASA NSSDCA Planetary Fact Sheet (metric). Sun: NASA Sun data, rounded.
// name, colour, diameter km, distance 10^6 km, period days, gravity m/s², temp °C, moons, tilt °, fact
const BODIES = [
 ['Sun','#ffb52e',1392000,0,0,274,5500,null,7.25,'A star. Temperature shown is for its visible surface.'],
 ['Mercury','#9c928a',4879,57.9,88,3.7,167,0,.03,'Smallest planet, with a cratered rocky surface.'],
 ['Venus','#d9b36c',12104,108.2,224.7,8.9,464,0,177.4,'Thick clouds; spins backwards compared with Earth.'],
 ['Earth','#3d7fd6',12756,149.6,365.2,9.8,15,1,23.4,'Has liquid water on its surface.'],
 ['Moon','#b8b8b8',3475,.384,27.3,1.6,-20,0,6.7,'Earth’s natural satellite.'],
 ['Mars','#c1562f',6792,228,687,3.7,-65,2,25.2,'Cold rocky desert coloured by iron oxides.'],
 ['Jupiter','#c9a27e',142984,778.5,4331,23.1,-110,95,3.1,'Largest planet, a gas giant.'],
 ['Saturn','#dcc48e',120536,1432,10747,9,-140,274,26.7,'Gas giant with a bright ring system.'],
 ['Uranus','#8fd6dc',51118,2867,30589,8.7,-195,28,97.8,'Ice giant tipped on its side.'],
 ['Neptune','#4a6fe0',49528,4515,59800,11,-200,16,28.3,'Farthest planet from the Sun; an ice giant.']
];

function texture([name, colour]){
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d'), banded = ['Jupiter','Saturn','Venus','Uranus','Neptune'].includes(name);
  g.fillStyle = colour; g.fillRect(0,0,256,128);
  for(let i=0;i<(banded?40:350);i++){
    g.fillStyle = `rgba(${Math.random()<.5?'0,0,0':'255,255,255'},${name==='Uranus'?.03:.12})`;
    if(banded) g.fillRect(0, Math.random()*128, 256, 1+Math.random()*7);
    else { g.beginPath(); g.arc(Math.random()*256, Math.random()*128, 1+Math.random()*7, 0, 7); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createSolar(canvas, isPaused){
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, .1, 500);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping:true, enablePan:false, minDistance:2, maxDistance:160 });
  scene.add(new THREE.AmbientLight(0xffffff, .35), new THREE.PointLight(0xffffff, 2.5, 0, 0));

  const ring = (r, parent) => parent.add(new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(Array.from({length:128}, (_,i) =>
      new THREE.Vector3(Math.cos(i/128*6.2832)*r, 0, Math.sin(i/128*6.2832)*r))),
    new THREE.LineBasicMaterial({ color:0x33446a })));

  let slot = 0, earth;
  const bodies = BODIES.map(data => {
    const [name,, diameter,, period,,,, tilt] = data;
    const size = name==='Sun' ? 3.5 : .42*Math.sqrt(diameter/4879);
    const Material = name==='Sun' ? THREE.MeshBasicMaterial : THREE.MeshStandardMaterial;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(size, 40, 24), new Material({ map:texture(data) }));
    mesh.rotation.z = THREE.MathUtils.degToRad(tilt);
    const holder = new THREE.Group(); holder.add(mesh);
    const moon = name==='Moon';
    const orbit = moon ? 1.5 : name==='Sun' ? 0 : 7 + slot++*5.2;
    const parent = moon ? earth.holder : scene;
    parent.add(holder); if(orbit) ring(orbit, parent);
    if(name==='Saturn'){
      const r = new THREE.Mesh(new THREE.RingGeometry(size*1.3, size*2.2, 64),
        new THREE.MeshBasicMaterial({ color:0xbfae85, side:THREE.DoubleSide, transparent:true, opacity:.65 }));
      r.rotation.x = Math.PI/2; mesh.add(r);
    }
    const body = { data, name, size, mesh, holder, orbit, period, angle:Math.random()*6.28 };
    mesh.userData.body = body;
    if(name==='Earth') earth = body;
    return body;
  });

  let selected = null, days = 5, onPick = () => {};
  const at = new THREE.Vector3();

  function focus(name){
    selected = bodies.find(b => b.name===name) || null;
    if(selected){
      selected.holder.getWorldPosition(at);
      controls.target.copy(at);
      camera.position.copy(at).add(new THREE.Vector3(0, selected.size*2, selected.size*6));
    } else {
      controls.target.set(0,0,0);
      const k = innerWidth < innerHeight ? 1.8 : 1;
      camera.position.set(0, 45*k, 62*k);
    }
  }
  focus();

  let down;
  canvas.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
  canvas.addEventListener('pointerup', e => {
    if(!controls.enabled || !down || Math.hypot(e.clientX-down[0], e.clientY-down[1]) > 6) return;
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1, 1-e.clientY/innerHeight*2), camera);
    const hit = ray.intersectObjects(bodies.map(b => b.mesh), false)[0];
    if(hit) onPick(hit.object.userData.body.name);
  });

  const before = new THREE.Vector3();
  function update(dt){
    if(camera.aspect !== innerWidth/innerHeight){ camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); }
    if(selected) selected.holder.getWorldPosition(before);
    if(!isPaused()) for(const b of bodies){
      if(b.period) b.angle += dt*days*6.2832/b.period;
      b.mesh.rotateY(dt*.4);
    }
    for(const b of bodies) b.holder.position.set(Math.cos(b.angle)*b.orbit, 0, -Math.sin(b.angle)*b.orbit);
    if(selected){
      selected.holder.getWorldPosition(at);
      camera.position.add(at).sub(before); controls.target.copy(at);
    }
    controls.update();
  }

  return { scene, camera, controls, update, focus, bodies:BODIES,
    setSpeed:v => days = v, onPick:f => onPick = f };
}
