// Safe expression parser (no eval) and numerical tools.
const F = { sin:Math.sin, cos:Math.cos, tan:Math.tan, asin:Math.asin, acos:Math.acos, atan:Math.atan,
  sqrt:Math.sqrt, abs:Math.abs, ln:Math.log, log:Math.log10, exp:Math.exp };
const C = { pi:Math.PI, e:Math.E };

export function compile(text){
  const src = String(text).replace(/\s+/g,''), t = src.match(/(\d+\.?\d*|\.\d+)(e[+-]?\d+)?|[a-z]+|./gi) || [];
  let i = 0;
  const bad = () => { throw new Error('Check the expression. Write 2*x, not 2x.'); };
  const eat = s => t[i] === s && ++i;
  const chain = (next, ops) => () => {
    let a = next();
    while(Object.hasOwn(ops, t[i])){ const op = ops[t[i++]], l = a, r = next(); a = x => op(l(x), r(x)); }
    return a;
  };
  const group = () => { const a = expr(); if(!eat(')')) bad(); return a; };
  function atom(){
    const k = t[i++];
    if(k === undefined) bad();
    if(k === '(') return group();
    if(/^[\d.]/.test(k)){ const n = Number(k); if(!Number.isFinite(n)) bad(); return () => n; }
    if(k === 'x') return x => x;
    if(Object.hasOwn(C, k)) return () => C[k];
    if(Object.hasOwn(F, k) && eat('(')){ const a = group(); return x => F[k](a(x)); }
    bad();
  }
  function unary(){ if(eat('-')){ const a = unary(); return x => -a(x); } return power(); }
  function power(){ const a = atom(); if(eat('^')){ const b = unary(); return x => a(x) ** b(x); } return a; }
  const term = chain(unary, { '*':(a,b)=>a*b, '/':(a,b)=>a/b });
  const expr = chain(term, { '+':(a,b)=>a+b, '-':(a,b)=>a-b });
  if(src.length > 200) bad();
  const f = expr();
  if(i !== t.length) bad();
  return f;
}

export function roots(f, a, b, n = 2000){
  const out = [], add = r => { if(!out.some(q => Math.abs(q-r) < 1e-6)) out.push(r); };
  let x0 = a, y0 = f(a);
  for(let k=1;k<=n;k++){
    const x1 = a + (b-a)*k/n, y1 = f(x1);
    if(y0 === 0) add(x0);
    else if(y0*y1 < 0){
      let l = x0, h = x1;
      for(let j=0;j<60;j++){ const m = (l+h)/2; if(f(l)*f(m) <= 0) h = m; else l = m; }
      if(Math.abs(f(l)) < 1e-6) add(l);   // rejects jumps such as 1/x
    }
    x0 = x1; y0 = y1;
  }
  if(y0 === 0) add(x0);
  return out;
}
export const derivative = (f, x, h = 1e-5) => (f(x+h) - f(x-h)) / (2*h);
export function integral(f, a, b, n = 1000){          // Simpson's rule
  const h = (b-a)/n; let s = f(a) + f(b);
  for(let k=1;k<n;k++) s += f(a+k*h) * (k%2 ? 4 : 2);
  return s*h/3;
}
export function determinant(matrix){
  const m = matrix.map(r => [...r]); let d = 1;
  for(let c=0;c<m.length;c++){
    let p = c; for(let r=c+1;r<m.length;r++) if(Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
    if(Math.abs(m[p][c]) < 1e-12) return 0;
    if(p !== c){ [m[p],m[c]] = [m[c],m[p]]; d = -d; }
    d *= m[c][c];
    for(let r=c+1;r<m.length;r++){ const k = m[r][c]/m[c][c]; for(let j=c;j<m.length;j++) m[r][j] -= k*m[c][j]; }
  }
  return d;
}
export function stats(v){
  if(!v.length || v.some(n => !Number.isFinite(n))) throw new Error('Enter numbers separated by commas.');
  const s = [...v].sort((a,b)=>a-b), n = s.length, mean = s.reduce((a,b)=>a+b,0)/n;
  return { count:n, mean, median:(s[(n-1)>>1] + s[n>>1])/2, min:s[0], max:s[n-1],
    populationSD:Math.sqrt(s.reduce((a,x)=>a+(x-mean)**2,0)/n) };
}
