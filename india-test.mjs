// Run: node india-test.mjs
import { readFileSync } from 'node:fs';
const t = JSON.parse(readFileSync(new URL('./world-ind.json', import.meta.url)));
const { scale:[sx,sy], translate:[tx,ty] } = t.transform;
const arcs = t.arcs.map(a => { let x=0, y=0; return a.map(([dx,dy]) => [(x+=dx)*sx+tx, (y+=dy)*sy+ty]); });
const ring = ids => ids.flatMap(i => i < 0 ? [...arcs[~i]].reverse() : arcs[i]);
const inside = (x,y,r) => r.reduce((c,[x1,y1],i) => { const [x2,y2] = r[(i+1)%r.length];
  return (y1>y) !== (y2>y) && x < (x2-x1)*(y-y1)/(y2-y1)+x1 ? !c : c; }, false);
const at = (lon,lat) => t.objects.countries.geometries.filter(g =>
  (g.type === 'Polygon' ? [g.arcs] : g.arcs).some(p => p.filter(r => inside(lon,lat,ring(r))).length % 2)).map(g => g.properties.name);
const cases = [['Srinagar',74.80,34.08,true], ['Leh',77.58,34.16,true], ['Gilgit',74.31,35.92,true],
  ['Muzaffarabad',73.47,34.37,true], ['Aksai Chin',79.50,35.20,true], ['Shaksgam, western point',76.50,36.00,true],
  ['Itanagar',93.61,27.08,true], ['Tawang',91.87,27.59,true], ['Pune',73.86,18.52,true],
  ['Lahore',74.34,31.55,false], ['Kathmandu',85.32,27.71,false], ['Lhasa',91.11,29.65,false]];
let failed = 0;
for(const [name,lon,lat,india] of cases){
  const found = at(lon,lat), ok = india ? found.join() === 'India' : !found.includes('India');
  if(!ok) failed++;
  console.log(ok ? 'PASS' : 'FAIL', name, found.join(' + ') || 'none');
}
console.log('REVIEW against Survey of India map: 76.8E 36.1N (Shaksgam) =', at(76.8,36.1).join() || 'none');
process.exitCode = failed ? 1 : 0;
