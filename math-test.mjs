// Run: node math-test.mjs
import { compile, roots, derivative, integral, determinant, stats } from './mathcore.js';
let failed = 0;
const check = (name, got, want) => { const ok = Math.abs(got-want) < 1e-5; if(!ok) failed++; console.log(ok?'PASS':'FAIL', name, got); };
check('precedence', compile('2+3*4')(), 14);
check('unary minus and power', compile('-2^2')(), -4);
check('right associative power', compile('2^3^2')(), 512);
check('trig', compile('sin(pi/6)+sqrt(16)')(), 4.5);
const r = roots(compile('x^2-5*x+6'), -10, 10);
check('root 1', r[0], 2); check('root 2', r[1], 3);
check('no false root at a jump', roots(compile('1/x'), -1.0003, 1).length, 0);
check('derivative', derivative(compile('x^3'), 2), 12);
check('integral', integral(compile('sin(x)'), 0, Math.PI), 2);
check('determinant', determinant([[2,1],[5,3]]), 1);
check('standard deviation', stats([2,4,4,4,5,5,7,9]).populationSD, 2);
for(const bad of ['2x', 'alert(1)', 'constructor', '(1+2', '']){
  try { compile(bad); failed++; console.log('FAIL accepted', bad); } catch { console.log('PASS rejects', JSON.stringify(bad)); }
}
process.exitCode = failed ? 1 : 0;
