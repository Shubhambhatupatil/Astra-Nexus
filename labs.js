export const horizonKm = suns => 2.953 * suns;
export const planetTemp = (starK, starRadiusSun, au, albedo) =>
  starK * Math.sqrt(starRadiusSun*6.957e8 / (2*au*1.495978707e11)) * (1-albedo)**.25;
export const deltaV = (exhaust, ratio) => exhaust * Math.log(ratio);
const r2 = Math.SQRT1_2;
export const gate = (g, [a,b]) => g==='H' ? [(a+b)*r2, (a-b)*r2] : g==='X' ? [b,a] : [a,-b];

const n = v => Number(v.toPrecision(4));
// each lesson: [simple, advanced] for English (en) and Hindi (hi)
const LABS = {
 blackhole: { title:['Black Hole Lab','ब्लैक होल लैब'],
  en:['A black hole has gravity so strong that even light cannot get out once it goes too close. The edge of no return is called the event horizon. We cannot see the black hole itself, but we can see hot glowing gas around it.',
      'For a non-rotating, uncharged black hole the horizon radius is rₛ = 2GM/c², about 2.95 km per solar mass. It grows linearly with mass. It is not a solid surface. Real black holes usually rotate and need the Kerr solution.'],
  hi:['ब्लैक होल का गुरुत्वाकर्षण इतना तेज़ होता है कि बहुत पास जाने पर रोशनी भी बाहर नहीं आ सकती। जहाँ से वापसी नहीं होती, उस सीमा को इवेंट होराइज़न कहते हैं। हम ब्लैक होल को नहीं, उसके आसपास की गर्म चमकती गैस को देख सकते हैं।',
      'बिना घूमने वाले, बिना आवेश वाले ब्लैक होल के होराइज़न की त्रिज्या rₛ = 2GM/c² होती है, यानी हर सौर द्रव्यमान पर लगभग 2.95 km। यह द्रव्यमान के साथ सीधे बढ़ती है। यह कोई ठोस सतह नहीं है। असली ब्लैक होल आम तौर पर घूमते हैं, उनके लिए Kerr हल चाहिए।'],
  inputs:[['Mass (Suns) / द्रव्यमान (सूर्य)',10]], out:([m]) => `rₛ = ${n(horizonKm(m))} km` },
 exo: { title:['Exoplanet Lab','बाह्यग्रह लैब'],
  en:['A planet that goes around another star is an exoplanet. Too close to its star it is very hot, and too far away it is very cold.',
      'Equilibrium temperature: T = T★ √(R★/2a) (1−A)^¼, assuming heat spreads over the whole planet. It ignores the greenhouse effect: Earth gives about 255 K, but its real average surface is about 288 K. It cannot tell us whether life exists.'],
  hi:['जो ग्रह किसी दूसरे तारे के चारों ओर घूमता है, उसे एक्सोप्लैनेट कहते हैं। तारे के बहुत पास हो तो बहुत गर्म, और बहुत दूर हो तो बहुत ठंडा।',
      'संतुलन तापमान: T = T★ √(R★/2a) (1−A)^¼, यह मानकर कि गर्मी पूरे ग्रह पर फैलती है। इसमें ग्रीनहाउस प्रभाव शामिल नहीं है: पृथ्वी के लिए लगभग 255 K आता है, जबकि असली औसत सतह तापमान लगभग 288 K है। इससे यह पता नहीं चलता कि वहाँ जीवन है या नहीं।'],
  inputs:[['Star temperature (K) / तारे का तापमान',5772],['Star radius (Sun = 1) / तारे की त्रिज्या',1],['Distance (AU) / दूरी',1],['Albedo 0–1 / परावर्तन',.3]],
  out:([t,r,a,al]) => al >= 1 ? null : `T = ${n(planetTemp(t,r,a,al))} K` },
 quantum: { title:['Quantum Lab','क्वांटम लैब'],
  en:['A normal switch is either 0 or 1. A qubit can be in a mix of both, called superposition. When we look (measure), we get only 0 or 1.',
      'A state is α|0⟩ + β|1⟩ with |α|² + |β|² = 1. H creates or undoes an equal superposition, X swaps the amplitudes, Z flips the sign of β. Try H, Z, H. This model uses real amplitudes only and has no noise.'],
  hi:['साधारण स्विच या तो 0 होता है या 1। क्यूबिट दोनों के मेल में रह सकता है, जिसे सुपरपोज़िशन कहते हैं। जब हम देखते (मापते) हैं, तो सिर्फ़ 0 या 1 मिलता है।',
      'अवस्था α|0⟩ + β|1⟩ होती है, जहाँ |α|² + |β|² = 1। H बराबर सुपरपोज़िशन बनाता या हटाता है, X आयामों की अदला-बदली करता है, Z, β का चिह्न बदलता है। H, Z, H आज़माएँ। इस मॉडल में सिर्फ़ वास्तविक आयाम हैं और कोई शोर नहीं है।'] },
 future: { title:['Future Tech Lab','भविष्य तकनीक लैब'],
  en:['A rocket moves by throwing hot gas backwards. More fuel and faster gas make the rocket go faster. Rockets work today; fusion power plants are still being developed; faster-than-light travel is only an idea with no evidence that it can be done.',
      'Tsiolkovsky equation: Δv = vₑ ln(m₀/m_f). It ignores gravity and drag. Because of the logarithm, each extra step of speed needs much more propellant.'],
  hi:['रॉकेट गर्म गैस को पीछे फेंककर आगे बढ़ता है। ज़्यादा ईंधन और तेज़ गैस से रॉकेट ज़्यादा तेज़ होता है। रॉकेट आज काम करते हैं; फ्यूज़न बिजलीघर अभी विकसित हो रहे हैं; प्रकाश से तेज़ यात्रा सिर्फ़ एक विचार है, जिसके संभव होने का कोई प्रमाण नहीं है।',
      'त्सिओलकोव्स्की समीकरण: Δv = vₑ ln(m₀/m_f)। इसमें गुरुत्वाकर्षण और वायु-प्रतिरोध शामिल नहीं हैं। लघुगणक के कारण गति का हर अगला कदम बहुत ज़्यादा ईंधन माँगता है।'],
  inputs:[['Exhaust speed (m/s) / गैस की गति',4400],['Start mass ÷ empty mass / भरा ÷ खाली द्रव्यमान',8]],
  out:([v,k]) => k < 1 ? null : `Δv = ${n(deltaV(v,k))} m/s` }
};

export function showLab(panel, id){
  const lab = LABS[id]; let level = 0, lang = 'en', state = [1,0];
  panel.innerHTML = `<h2></h2><select aria-label="Language"><option value="en">English</option><option value="hi">हिन्दी</option></select>
    <select aria-label="Level"><option value="0">Easy / आसान</option><option value="1">Advanced / उन्नत</option></select><div class="text"></div><div class="tool"></div><p aria-live="polite"></p>`;
  const [langSel, levelSel] = panel.querySelectorAll('select');
  const [head, text, tool, out] = ['h2','.text','.tool','p'].map(s => panel.querySelector(s));
  function words(){
    head.textContent = lab.title[lang === 'en' ? 0 : 1];
    text.textContent = lab[lang][level]; text.lang = lang;
  }
  langSel.onchange = () => { lang = langSel.value; words(); };
  levelSel.onchange = () => { level = +levelSel.value; words(); };
  words();
  if(id === 'quantum'){
    const show = () => out.textContent = `0: ${Math.round(state[0]**2*100)}%   1: ${Math.round(state[1]**2*100)}%`;
    for(const g of ['H','X','Z','Reset']){
      const b = document.createElement('button'); b.textContent = g;
      b.onclick = () => { state = g === 'Reset' ? [1,0] : gate(g, state); show(); };
      tool.append(b, ' ');
    }
    show(); return;
  }
  const run = () => {
    const v = [...tool.querySelectorAll('input')].map(i => i.value.trim() === '' ? NaN : Number(i.value));
    const ok = v.every((x,i) => Number.isFinite(x) && (x > 0 || (id === 'exo' && i === 3 && x === 0)));
    out.textContent = (ok && lab.out(v)) || 'Please check the numbers. / संख्याएँ जाँचें।';
  };
  for(const [name, value] of lab.inputs){
    const l = document.createElement('label'), i = document.createElement('input');
    i.value = value; i.inputMode = 'decimal'; i.oninput = run; l.append(name, i); tool.append(l);
  }
  run();
}
