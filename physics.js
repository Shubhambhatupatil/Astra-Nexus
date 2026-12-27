// SI units. G: CODATA 2018/2022. c: exact. sigma: exact-derived.
export const G = 6.67430e-11, c = 299792458, SIGMA = 5.670374419e-8;
const M = ['Central mass (kg)', 5.972e24], R = ['Distance from centre (m)', 6.371e6];

export const CALCS = [
 { name:'Escape velocity', eq:'v = √(2GM/r)', unit:'m/s', inputs:[M,R], f:(m,r)=>Math.sqrt(2*G*m/r), note:'Ignores air drag and rotation.' },
 { name:'Circular orbital velocity', eq:'v = √(GM/r)', unit:'m/s', inputs:[M,['Orbit radius (m)',6.771e6]], f:(m,r)=>Math.sqrt(G*m/r), note:'Circular orbit; orbiting mass much smaller than central mass.' },
 { name:'Orbital period (Kepler’s third law)', eq:'T = 2π√(a³/GM)', unit:'s', inputs:[['Central mass (kg)',1.98847e30],['Semi-major axis (m)',1.495978707e11]], f:(m,a)=>2*Math.PI*Math.sqrt(a**3/(G*m)), note:'Two bodies only; orbiting mass neglected.' },
 { name:'Gravitational force', eq:'F = Gm₁m₂/r²', unit:'N', inputs:[['Mass 1 (kg)',5.972e24],['Mass 2 (kg)',7.342e22],['Centre distance (m)',3.844e8]], f:(a,b,r)=>G*a*b/r**2, note:'Point masses or uniform spheres.' },
 { name:'Gravitational acceleration', eq:'g = GM/r²', unit:'m/s²', inputs:[M,R], f:(m,r)=>G*m/r**2, note:'Spherical body, no rotation.' },
 { name:'Schwarzschild radius', eq:'rₛ = 2GM/c²', unit:'m', inputs:[['Mass (kg)',1.98847e30]], f:m=>2*G*m/c**2, note:'Non-rotating, uncharged black hole.' },
 { name:'Mean density', eq:'ρ = 3M/(4πR³)', unit:'kg/m³', inputs:[['Mass (kg)',5.972e24],['Radius (m)',6.371e6]], f:(m,r)=>3*m/(4*Math.PI*r**3), note:'Average over a sphere.' },
 { name:'Light travel time', eq:'t = d/c', unit:'s', inputs:[['Distance (m)',1.495978707e11]], f:d=>d/c, note:'Vacuum; ignores expansion of the universe.' },
 { name:'Stellar luminosity', eq:'L = 4πR²σT⁴', unit:'W', inputs:[['Star radius (m)',6.957e8],['Surface temperature (K)',5772]], f:(r,t)=>4*Math.PI*r**2*SIGMA*t**4, note:'Treats the star as a blackbody.' }
];

export function calculate(calc, values){
  const nums = values.map(v => String(v).trim() === '' ? NaN : Number(v));
  if(nums.length !== calc.inputs.length || nums.some(n => !Number.isFinite(n) || n <= 0))
    throw new Error('Enter a number greater than zero in every box, for example 5.97e24.');
  const result = calc.f(...nums);
  if(!Number.isFinite(result) || result === 0) throw new Error('These values are too large or small to calculate.');
  return result;
}
