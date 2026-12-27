import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const QUALITY = {
  low:    { galaxy: 12000, stars: 1500, ratio: 1,   nebulae: 0 },
  medium: { galaxy: 40000, stars: 4000, ratio: 1.5, nebulae: 14 },
  high:   { galaxy: 90000, stars: 8000, ratio: 2,   nebulae: 28 }
};

const vertex = `
attribute float size; attribute vec3 tint;
uniform float scale; varying vec3 vTint;
void main(){
  vTint = tint;
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  gl_PointSize = clamp(size * scale / -mv.z, 1.0, 24.0);
  gl_Position = projectionMatrix * mv;
}`;
const fragment = `
varying vec3 vTint;
void main(){
  float d = length(gl_PointCoord - 0.5) * 2.0;
  if(d > 1.0) discard;
  gl_FragColor = vec4(vTint, pow(1.0 - d, 1.5));
}`;

const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

function glowTexture(){
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64,64,0,64,64,64);
  r.addColorStop(0,'rgba(255,255,255,1)');
  r.addColorStop(.25,'rgba(255,255,255,.4)');
  r.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0,0,128,128);
  return new THREE.CanvasTexture(c);
}

export function createGalaxy(canvas){
  const renderer = new THREE.WebGLRenderer({ canvas, antialias:false });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, .1, 600);
  const start = new THREE.Vector3(0, 38, 62);
  camera.position.copy(start);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping:true, enablePan:false, minDistance:8, maxDistance:140 });

  const scale = { value: 1 };
  const material = new THREE.ShaderMaterial({
    uniforms:{ scale }, vertexShader:vertex, fragmentShader:fragment,
    transparent:true, depthWrite:false, blending:THREE.AdditiveBlending
  });
  const glow = glowTexture();
  const galaxy = new THREE.Group(), sky = new THREE.Group();
  scene.add(galaxy, sky);

  function points(count, place){
    const pos = new Float32Array(count*3), col = new Float32Array(count*3), size = new Float32Array(count);
    const c = new THREE.Color();
    for(let i=0;i<count;i++) size[i] = place(i, pos, col, c);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos,3));
    geo.setAttribute('tint', new THREE.BufferAttribute(col,3));
    geo.setAttribute('size', new THREE.BufferAttribute(size,1));
    return new THREE.Points(geo, material);
  }

  function sprite(color, size, opacity){
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map:glow, color, opacity, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending }));
    s.scale.setScalar(size);
    return s;
  }

  const armPoint = (r, i, spread) => {
    const a = (i % 4) * Math.PI/2 + r*.16 + gauss()*spread;
    return [Math.cos(a)*r, gauss()*(2.4 - r*.04), Math.sin(a)*r];
  };

  function clear(group){
    group.children.forEach(o => {
      if(o.isPoints) o.geometry.dispose(); else o.material.dispose();
    });
    group.clear();
  }

  let level = QUALITY.medium;
  function setQuality(name){
    level = QUALITY[name] || QUALITY.medium;
    clear(galaxy); clear(sky);
    galaxy.add(points(level.galaxy, (i,p,col,c) => {
      const r = Math.pow(Math.random(),1.7)*40;
      p.set(armPoint(r, i, .55), i*3);
      if(r < 7) c.set('#ffd9a0');
      else c.set(['#9fc4ff','#ffffff','#b79cff','#ffcf9a','#5ee7ff'][Math.random()*5|0]);
      c.multiplyScalar(.35 + Math.random()*.65).toArray(col, i*3);
      return Math.random() < .01 ? 1 : .18 + Math.random()*.3;
    }));
    sky.add(points(level.stars, (i,p,col,c) => {
      new THREE.Vector3().randomDirection().multiplyScalar(150 + Math.random()*150).toArray(p, i*3);
      c.setHSL(.55 + Math.random()*.2, .5, .5 + Math.random()*.4).toArray(col, i*3);
      return .5 + Math.random()*1.1;
    }));
    for(let i=0;i<level.nebulae;i++){
      const s = sprite(i%2 ? '#6b3fd6' : '#1377a8', 8 + Math.random()*9, .12);
      s.position.set(...armPoint(8 + Math.random()*26, i, .15));
      galaxy.add(s);
    }
    galaxy.add(sprite('#ffb866', 20, .7), sprite('#fff4dd', 7, .9));
    resize();
  }

  function resize(){
    const w = innerWidth, h = innerHeight, ratio = Math.min(devicePixelRatio, level.ratio);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w/h;
    camera.fov = w < h ? 75 : 55;
    camera.updateProjectionMatrix();
    scale.value = h*ratio*.5;
  }
  addEventListener('resize', resize);

  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let target = null, last = performance.now();
  controls.addEventListener('start', () => target = null);

  function flyTo(v){
    if(paused){ camera.position.copy(v); target = null; }
    else target = v.clone();
  }

  let view = null;
  renderer.setAnimationLoop(now => {
    const dt = Math.min((now-last)/1000, .05); last = now;
    if(view){ view.update(dt); renderer.render(view.scene, view.camera); return; }
    if(!paused){ galaxy.rotation.y -= dt*.04; sky.rotation.y += dt*.003; }
    if(target){
      camera.position.lerp(target, 1 - Math.exp(-dt*2));
      if(camera.position.distanceTo(target) < .2) target = null;
    }
    controls.update();
    renderer.render(scene, camera);
  });

  return {
    setQuality,
    setView: next => {
      if(view) view.controls.enabled = false;
      view = next; controls.enabled = !view;
      if(view) view.controls.enabled = true;
    },
    enter: () => flyTo(new THREE.Vector3(0, 9, 24)),
    reset: () => flyTo(start),
    togglePause: () => (paused = !paused),
    isPaused: () => paused
  };
}
