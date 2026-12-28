import { horizonKm, planetTemp, deltaV, gate } from './labs.js';
let failed = 0;
const check = (name, got, want, tol) => { const ok = Math.abs(got-want) <= tol; if(!ok) failed++; console.log(ok?'PASS':'FAIL', name, got); };
check('Sun horizon km', horizonKm(1), 2.953, .001);
check('Earth equilibrium K', planetTemp(5772,1,1,.3), 255, 1);
check('rocket delta-v', deltaV(4400,8), 9150, 1);
check('H then H gives 0', gate('H', gate('H',[1,0]))[0], 1, 1e-9);
check('H Z H gives 1', gate('H', gate('Z', gate('H',[1,0])))[1], 1, 1e-9);
process.exitCode = failed ? 1 : 0;
