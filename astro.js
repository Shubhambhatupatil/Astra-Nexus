import { CALCS, calculate } from './physics.js';

export function createAstro(panel){
  panel.innerHTML = `<h2>Astrophysics Lab</h2><label>Calculator <select></select></label><div></div><p aria-live="polite"></p><small></small>`;
  const [select, fields, out, note] = ['select','div','p','small'].map(s => panel.querySelector(s));
  CALCS.forEach((k,i) => select.add(new Option(k.name, i)));
  function show(){
    const k = CALCS[select.value];
    fields.replaceChildren(...k.inputs.map(([label, value]) => {
      const l = document.createElement('label'), i = document.createElement('input');
      i.value = value; i.inputMode = 'text'; i.oninput = run;
      l.append(label, i); return l;
    }));
    note.textContent = `Assumes: ${k.note} Defaults are rounded reference values. Newtonian formulas except where the equation uses c. G from NIST CODATA.`;
    run();
  }
  function run(){
    const k = CALCS[select.value];
    try {
      const v = calculate(k, [...fields.querySelectorAll('input')].map(i => i.value));
      out.textContent = `${k.eq}  =  ${Number(v.toPrecision(4))} ${k.unit}`;
    } catch (e) { out.textContent = e.message; }
  }
  select.onchange = show; show();
}
