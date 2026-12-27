// Run: node physics-test.mjs
import { CALCS, calculate } from './physics.js';
const expected = [11186, 7672, 3.156e7, 1.981e20, 9.820, 2953, 5513, 499.0, 3.828e26];
let failed = 0;
CALCS.forEach((k,i) => {
  const v = calculate(k, k.inputs.map(x => x[1])), ok = Math.abs(v/expected[i]-1) < .002;
  if(!ok) failed++;
  console.log(ok ? 'PASS' : 'FAIL', k.name, v.toPrecision(4), k.unit);
});
for(const bad of ['', '-1', '0', 'abc', 'Infinity']){
  try { calculate(CALCS[5], [bad]); failed++; console.log('FAIL accepted', bad); }
  catch { console.log('PASS rejects', JSON.stringify(bad)); }
}
process.exitCode = failed ? 1 : 0;
