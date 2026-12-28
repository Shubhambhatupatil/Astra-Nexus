import { compile, roots, derivative, integral, determinant, stats } from './mathcore.js';
const fmt = n => Number.isFinite(n) ? String(Number(n.toPrecision(8))) : 'undefined';

const TOOLS = {
 'Scientific calculator': { fields:{ Expression:'sin(pi/6) + sqrt(16)' }, help:'Angles in radians. Functions: sin cos tan asin acos atan sqrt abs ln log exp. Constants: pi e.',
   run:([s]) => { if(/(?<![a-z])x(?![a-z])/i.test(s)) throw new Error('Use the graph tool for expressions with x.'); return fmt(compile(s)(0)); } },
 'Graph and calculus': { fields:{ 'f(x)':'x^2 - 4', From:'-5', To:'5' }, help:'Numerical estimates: slope at the midpoint and Simpson’s rule. Unreliable across jumps or gaps.', graph:true,
   run:([s,a,b], f, lo, hi) => `Slope at x = ${fmt((lo+hi)/2)}: ${fmt(Number(derivative(f,(lo+hi)/2).toFixed(6)))}\nIntegral: ${fmt(integral(f,lo,hi))}` },
 'Equation solver': { fields:{ 'Solve f(x) = 0':'x^2 - 5*x + 6', From:'-10', To:'10' }, help:'Finds real roots where the graph changes sign. It can miss roots that only touch zero.', graph:true,
   run:([], f, lo, hi) => { const r = roots(f,lo,hi); return r.length ? 'x = ' + r.map(fmt).join(', ') : 'No sign-change root found in this range.'; } },
 'Determinant': { fields:{ 'Square matrix, rows separated by ;':'2 1; 5 3' }, help:'Gaussian elimination, up to 8 × 8.',
   run:([s]) => { const m = s.split(';').map(r => r.trim().split(/[\s,]+/).map(Number));
     if(m.length > 8 || m.some(r => r.length !== m.length || r.some(n => !Number.isFinite(n)))) throw new Error('Enter a square matrix of numbers.');
     return 'det = ' + fmt(determinant(m)); } },
 'Statistics': { fields:{ 'Data, separated by commas':'2, 4, 4, 4, 5, 5, 7, 9' }, help:'Population standard deviation (divides by n).',
   run:([s]) => Object.entries(stats(s.split(',').map(x => x.trim() ? Number(x) : NaN))).map(([k,v]) => `${k}: ${fmt(v)}`).join('\n') },
 'Dice probability': { fields:{ 'Number of rolls (1 to 100000)':'600' }, help:'Each face has theoretical probability 1/6. Change the number to roll again.',
   run:([s]) => { const n = Number(s); if(!Number.isInteger(n) || n < 1 || n > 1e5) throw new Error('Enter a whole number from 1 to 100000.');
     const c = [0,0,0,0,0,0]; for(let i=0;i<n;i++) c[Math.random()*6|0]++;
     return c.map((k,i) => `${i+1}: ${k} (${(100*k/n).toFixed(1)}%)`).join('\n'); } }
};

function plot(canvas, f, a, b){
  const W = canvas.width = 600, H = canvas.height = 300, g = canvas.getContext('2d');
  const pts = Array.from({length:W+1}, (_,i) => f(a + (b-a)*i/W));
  const ys = pts.filter(Number.isFinite).sort((p,q)=>p-q);
  if(!ys.length) return;
  const lo = Math.min(0, ys[ys.length*.02|0]), hi = Math.max(0, ys[ys.length*.98|0]), span = hi-lo || 1;
  const Y = y => H-10 - (y-lo)/span*(H-20), X = x => (x-a)/(b-a)*W;
  g.fillStyle = '#8fa0d0'; g.fillRect(0,Y(0),W,1); g.fillRect(X(0),0,1,H);
  g.font = '14px sans-serif'; g.fillText(`x: ${a} to ${b}   y: ${fmt(lo)} to ${fmt(hi)}`, 8, 16);
  g.strokeStyle = '#5ee7ff'; g.lineWidth = 2; g.beginPath();
  pts.forEach((y,i) => { const ok = Number.isFinite(y) && (!i || Math.abs(y-pts[i-1]) < span); g[ok && i ? 'lineTo' : 'moveTo'](i, Number.isFinite(y) ? Y(y) : 0); });
  g.stroke();
}

export function createMath(panel){
  panel.innerHTML = '<h2>Mathematics Lab</h2><label>Tool <select></select></label><div></div><p aria-live="polite" style="white-space:pre-line"></p><canvas role="img" aria-label="Graph of the function" style="width:100%"></canvas><small></small>';
  const [select, box, out, canvas, help] = ['select','div','p','canvas','small'].map(s => panel.querySelector(s));
  Object.keys(TOOLS).forEach(n => select.add(new Option(n)));
  function run(){
    const tool = TOOLS[select.value], v = [...box.querySelectorAll('input')].map(i => i.value);
    canvas.hidden = true;
    try {
      if(!tool.graph){ out.textContent = tool.run(v); return; }
      const f = compile(v[0]), a = Number(v[1]), b = Number(v[2]);
      if(!v[1].trim() || !v[2].trim() || !(a < b) || !Number.isFinite(b-a)) throw new Error('“From” must be a number smaller than “To”.');
      out.textContent = tool.run(v, f, a, b);
      canvas.hidden = false; plot(canvas, f, a, b);
    } catch(e){ out.textContent = e.message; }
  }
  function show(){
    const tool = TOOLS[select.value];
    box.replaceChildren(...Object.entries(tool.fields).map(([name, value]) => {
      const l = document.createElement('label'), i = document.createElement('input');
      i.value = value; i.onchange = run; l.append(name, i); return l;
    }));
    help.textContent = tool.help + ' Press Enter or leave a box to update.';
    run();
  }
  select.onchange = show; show();
}
