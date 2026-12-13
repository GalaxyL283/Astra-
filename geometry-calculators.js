/* ASTRA NØVA · GEOMETRY reference and live formula calculators
   Vanilla JavaScript. All dimensions use one selected unit per calculation. */
(() => {
  'use strict';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const pi = Math.PI;
  const fmt = n => Number.isFinite(n) ? Number(n.toFixed(4)).toString() : '—';
  const field = (key,label,unit='length',value='',required=true,help='') => ({key,label,unit,value,required,help});
  const positive = v => Number.isFinite(v) && v > 0;

  const SHAPES = {
    circle:{group:'2D Shapes',name:'Circle',fields:[field('r','Radius · r','length','5')],metrics:v=>[
      m('Area','A = πr²',pi*v.r*v.r,2,`A = π × ${fmt(v.r)}²`),m('Circumference','C = 2πr = πd',2*pi*v.r,1,`C = 2 × π × ${fmt(v.r)}`),m('Diameter','d = 2r',2*v.r,1,`d = 2 × ${fmt(v.r)}`)],diagram:v=>circleSvg(v.r)},
    semicircle:{group:'2D Shapes',name:'Semicircle',fields:[field('r','Radius · r','length','5')],metrics:v=>[
      m('Area','A = ½πr²',.5*pi*v.r*v.r,2,`A = ½ × π × ${fmt(v.r)}²`),m('Curved arc length','L = πr',pi*v.r,1,`L = π × ${fmt(v.r)}`),m('Perimeter','P = πr + 2r',pi*v.r+2*v.r,1,`P = π × ${fmt(v.r)} + 2 × ${fmt(v.r)}`),m('Diameter','d = 2r',2*v.r,1,`d = 2 × ${fmt(v.r)}`)],diagram:v=>semiSvg(v.r)},
    sector:{group:'2D Shapes',name:'Sector',fields:[field('r','Radius · r','length','5'),field('theta','Central angle · θ','angle','90')],metrics:v=>{
      const arc=(v.theta/360)*2*pi*v.r,area=(v.theta/360)*pi*v.r*v.r;
      return [m('Sector area','A = (θ / 360°)πr²',area,2,`A = (${fmt(v.theta)} ÷ 360) × π × ${fmt(v.r)}²`),m('Arc length','L = (θ / 360°)2πr',arc,1,`L = (${fmt(v.theta)} ÷ 360) × 2π × ${fmt(v.r)}`),m('Sector perimeter','P = L + 2r',arc+2*v.r,1,`P = ${fmt(arc)} + 2 × ${fmt(v.r)}`),m('Chord length','c = 2r sin(θ/2)',2*v.r*Math.sin(v.theta*pi/360),1,`c = 2 × ${fmt(v.r)} × sin(${fmt(v.theta/2)}°)`)];},diagram:v=>sectorSvg(v.r,v.theta)},
    segment:{group:'2D Shapes',name:'Circular segment',fields:[field('r','Radius · r','length','5'),field('theta','Central angle · θ','angle','90')],metrics:v=>{
      const a=(v.theta/360)*pi*v.r*v.r,tri=.5*v.r*v.r*Math.sin(v.theta*pi/180),chord=2*v.r*Math.sin(v.theta*pi/360),arc=(v.theta/360)*2*pi*v.r;
      return [m('Minor segment area','A = sector area − triangle area',a-tri,2,`A = (${fmt(v.theta)} ÷ 360)π × ${fmt(v.r)}² − ½ × ${fmt(v.r)}² × sin(${fmt(v.theta)}°)`),m('Chord length','c = 2r sin(θ/2)',chord,1,`c = 2 × ${fmt(v.r)} × sin(${fmt(v.theta/2)}°)`),m('Minor segment perimeter','P = arc + chord',arc+chord,1,`P = ${fmt(arc)} + ${fmt(chord)}`),m('Major segment area','Amajor = πr² − Aminor',pi*v.r*v.r-(a-tri),2,`Amajor = ${fmt(pi*v.r*v.r)} − ${fmt(a-tri)}`)];},diagram:v=>segmentSvg(v.r,v.theta)},
    annulus:{group:'2D Shapes',name:'Annulus / ring',fields:[field('R','Outer radius · R','length','6'),field('r','Inner radius · r','length','3')],metrics:v=>[
      m('Area of ring','A = π(R² − r²)',pi*(v.R*v.R-v.r*v.r),2,`A = π × (${fmt(v.R)}² − ${fmt(v.r)}²)`),m('Outer circumference','Co = 2πR',2*pi*v.R,1,`Co = 2π × ${fmt(v.R)}`),m('Inner circumference','Ci = 2πr',2*pi*v.r,1,`Ci = 2π × ${fmt(v.r)}`),m('Ring width','w = R − r',v.R-v.r,1,`w = ${fmt(v.R)} − ${fmt(v.r)}`)],diagram:v=>annulusSvg(v.R,v.r)},
    square:{group:'2D Shapes',name:'Square',fields:[field('a','Side · a','length','5')],metrics:v=>[
      m('Area','A = a²',v.a*v.a,2,`A = ${fmt(v.a)}²`),m('Perimeter','P = 4a',4*v.a,1,`P = 4 × ${fmt(v.a)}`),m('Diagonal','d = a√2',v.a*Math.SQRT2,1,`d = ${fmt(v.a)} × √2`)],diagram:v=>polygonSvg('square',v)},
    rectangle:{group:'2D Shapes',name:'Rectangle',fields:[field('l','Length · l','length','8'),field('b','Breadth · b','length','4')],metrics:v=>[
      m('Area','A = lb',v.l*v.b,2,`A = ${fmt(v.l)} × ${fmt(v.b)}`),m('Perimeter','P = 2(l + b)',2*(v.l+v.b),1,`P = 2 × (${fmt(v.l)} + ${fmt(v.b)})`),m('Diagonal','d = √(l² + b²)',Math.hypot(v.l,v.b),1,`d = √(${fmt(v.l)}² + ${fmt(v.b)}²)`)],diagram:v=>polygonSvg('rectangle',v)},
    parallelogram:{group:'2D Shapes',name:'Parallelogram',fields:[field('b','Base · b','length','7'),field('h','Perpendicular height · h','length','4'),field('a','Side · a','length','5')],metrics:v=>[
      m('Area','A = bh',v.b*v.h,2,`A = ${fmt(v.b)} × ${fmt(v.h)}`),m('Perimeter','P = 2(a + b)',2*(v.a+v.b),1,`P = 2 × (${fmt(v.a)} + ${fmt(v.b)})`)],diagram:v=>polygonSvg('parallelogram',v)},
    rhombus:{group:'2D Shapes',name:'Rhombus',fields:[field('d1','Diagonal 1 · d₁','length','8'),field('d2','Diagonal 2 · d₂','length','6')],metrics:v=>{
      const s=Math.hypot(v.d1/2,v.d2/2);return [m('Area','A = ½d₁d₂',.5*v.d1*v.d2,2,`A = ½ × ${fmt(v.d1)} × ${fmt(v.d2)}`),m('Side length','a = ½√(d₁² + d₂²)',s,1,`a = ½√(${fmt(v.d1)}² + ${fmt(v.d2)}²)`),m('Perimeter','P = 4a',4*s,1,`P = 4 × ${fmt(s)}`)];},diagram:v=>polygonSvg('rhombus',v)},
    trapezium:{group:'2D Shapes',name:'Trapezium',fields:[field('a','Parallel side 1 · a','length','8'),field('b','Parallel side 2 · b','length','5'),field('h','Perpendicular height · h','length','4'),field('c','Non-parallel side · c','length','4'),field('d','Non-parallel side · d','length','5')],metrics:v=>[
      m('Area','A = ½(a + b)h',.5*(v.a+v.b)*v.h,2,`A = ½ × (${fmt(v.a)} + ${fmt(v.b)}) × ${fmt(v.h)}`),m('Perimeter','P = a + b + c + d',v.a+v.b+v.c+v.d,1,`P = ${fmt(v.a)} + ${fmt(v.b)} + ${fmt(v.c)} + ${fmt(v.d)}`)],diagram:v=>polygonSvg('trapezium',v)},
    triangle:{group:'2D Shapes',name:'Triangle',fields:[field('b','Base · b','length','6'),field('h','Perpendicular height · h','length','4'),field('a','Side · a','length','5'),field('c','Side · c','length','5')],metrics:v=>[
      m('Area','A = ½bh',.5*v.b*v.h,2,`A = ½ × ${fmt(v.b)} × ${fmt(v.h)}`),m('Perimeter','P = a + b + c',v.a+v.b+v.c,1,`P = ${fmt(v.a)} + ${fmt(v.b)} + ${fmt(v.c)}`)],diagram:v=>polygonSvg('triangle',v)},
    vector:{group:'2D Shapes',name:'2D vector',fields:[field('x','Horizontal component · x','signed','3'),field('y','Vertical component · y','signed','4')],metrics:v=>{const mag=Math.hypot(v.x,v.y),angle=(Math.atan2(v.y,v.x)*180/pi+360)%360;return [m('Vector magnitude','|v| = √(x² + y²)',mag,1,`|v| = √(${fmt(v.x)}² + ${fmt(v.y)}²)`),{...m('Direction from +x axis','θ = atan2(y, x)',angle,0,`θ = atan2(${fmt(v.y)}, ${fmt(v.x)})`),valueUnit:'°'}, {...m('Horizontal component','vₓ = x',v.x,1,`vₓ = ${fmt(v.x)}`),valueUnit:'component'}, {...m('Vertical component','vᵧ = y',v.y,1,`vᵧ = ${fmt(v.y)}`),valueUnit:'component'}];},diagram:v=>vectorSvg(v.x,v.y)},
    kite:{group:'2D Shapes',name:'Kite',fields:[field('d1','Long diagonal · d₁','length','8'),field('d2','Short diagonal · d₂','length','5'),field('a','First side · a','length','4'),field('b','Second side · b','length','6')],metrics:v=>[
      m('Area','A = ½d₁d₂',.5*v.d1*v.d2,2,`A = ½ × ${fmt(v.d1)} × ${fmt(v.d2)}`),m('Perimeter','P = 2(a + b)',2*(v.a+v.b),1,`P = 2 × (${fmt(v.a)} + ${fmt(v.b)})`)],diagram:v=>polygonSvg('kite',v)},
    'general-quadrilateral':{group:'2D Shapes',name:'General quadrilateral',fields:[field('q','Diagonal · q','length','8'),field('h1','Perpendicular height 1 · h₁','length','3'),field('h2','Perpendicular height 2 · h₂','length','4'),field('a','Side · a','length','4'),field('b','Side · b','length','5'),field('c','Side · c','length','6'),field('d','Side · d','length','7')],metrics:v=>[
      m('Area','A = ½q(h₁ + h₂)',.5*v.q*(v.h1+v.h2),2,`A = ½ × ${fmt(v.q)} × (${fmt(v.h1)} + ${fmt(v.h2)})`),m('Perimeter','P = a + b + c + d',v.a+v.b+v.c+v.d,1,`P = ${fmt(v.a)} + ${fmt(v.b)} + ${fmt(v.c)} + ${fmt(v.d)}`)],diagram:v=>polygonSvg('general-quadrilateral',v)},
    cube:{group:'3D Shapes',name:'Cube',fields:[field('a','Edge length · a','length','4')],metrics:v=>[
      m('Lateral surface area','LSA = 4a²',4*v.a*v.a,2,`LSA = 4 × ${fmt(v.a)}²`),m('Total surface area','TSA = 6a²',6*v.a*v.a,2,`TSA = 6 × ${fmt(v.a)}²`),m('Volume','V = a³',v.a**3,3,`V = ${fmt(v.a)}³`),m('Space diagonal','d = a√3',v.a*Math.sqrt(3),1,`d = ${fmt(v.a)} × √3`)],diagram:v=>solidSvg('cube',v)},
    cuboid:{group:'3D Shapes',name:'Cuboid',fields:[field('l','Length · l','length','6'),field('b','Breadth · b','length','4'),field('h','Height · h','length','3')],metrics:v=>[
      m('Lateral surface area','LSA = 2h(l + b)',2*v.h*(v.l+v.b),2,`LSA = 2 × ${fmt(v.h)} × (${fmt(v.l)} + ${fmt(v.b)})`),m('Total surface area','TSA = 2(lb + bh + hl)',2*(v.l*v.b+v.b*v.h+v.h*v.l),2,`TSA = 2 × (${fmt(v.l)}×${fmt(v.b)} + ${fmt(v.b)}×${fmt(v.h)} + ${fmt(v.h)}×${fmt(v.l)})`),m('Volume','V = lbh',v.l*v.b*v.h,3,`V = ${fmt(v.l)} × ${fmt(v.b)} × ${fmt(v.h)}`),m('Space diagonal','d = √(l² + b² + h²)',Math.sqrt(v.l*v.l+v.b*v.b+v.h*v.h),1,`d = √(${fmt(v.l)}² + ${fmt(v.b)}² + ${fmt(v.h)}²)`)],diagram:v=>solidSvg('cuboid',v)},
    cylinder:{group:'3D Shapes',name:'Cylinder',fields:[field('r','Radius · r','length','3'),field('h','Height · h','length','7')],metrics:v=>[
      m('Curved surface area','CSA = 2πrh',2*pi*v.r*v.h,2,`CSA = 2π × ${fmt(v.r)} × ${fmt(v.h)}`),m('Total surface area','TSA = 2πr(r + h)',2*pi*v.r*(v.r+v.h),2,`TSA = 2π × ${fmt(v.r)} × (${fmt(v.r)} + ${fmt(v.h)})`),m('Volume','V = πr²h',pi*v.r*v.r*v.h,3,`V = π × ${fmt(v.r)}² × ${fmt(v.h)}`)],diagram:v=>solidSvg('cylinder',v)},
    cone:{group:'3D Shapes',name:'Cone',fields:[field('r','Radius · r','length','3'),field('h','Perpendicular height · h','length','4')],metrics:v=>{const sl=Math.hypot(v.r,v.h);return [m('Slant height','l = √(r² + h²)',sl,1,`l = √(${fmt(v.r)}² + ${fmt(v.h)}²)`),m('Curved surface area','CSA = πrl',pi*v.r*sl,2,`CSA = π × ${fmt(v.r)} × ${fmt(sl)}`),m('Total surface area','TSA = πr(l + r)',pi*v.r*(sl+v.r),2,`TSA = π × ${fmt(v.r)} × (${fmt(sl)} + ${fmt(v.r)})`),m('Volume','V = ⅓πr²h',pi*v.r*v.r*v.h/3,3,`V = ⅓ × π × ${fmt(v.r)}² × ${fmt(v.h)}`)];},diagram:v=>solidSvg('cone',v)},
    sphere:{group:'3D Shapes',name:'Sphere',fields:[field('r','Radius · r','length','3')],metrics:v=>[
      m('Surface area','SA = 4πr²',4*pi*v.r*v.r,2,`SA = 4π × ${fmt(v.r)}²`),m('Volume','V = ⁴⁄₃πr³',4*pi*v.r**3/3,3,`V = ⁴⁄₃ × π × ${fmt(v.r)}³`)],diagram:v=>solidSvg('sphere',v)},
    hemisphere:{group:'3D Shapes',name:'Hemisphere',fields:[field('r','Radius · r','length','3')],metrics:v=>[
      m('Curved surface area','CSA = 2πr²',2*pi*v.r*v.r,2,`CSA = 2π × ${fmt(v.r)}²`),m('Total surface area','TSA = 3πr²',3*pi*v.r*v.r,2,`TSA = 3π × ${fmt(v.r)}²`),m('Volume','V = ⅔πr³',2*pi*v.r**3/3,3,`V = ⅔ × π × ${fmt(v.r)}³`)],diagram:v=>solidSvg('hemisphere',v)},
    frustum:{group:'3D Shapes',name:'Frustum of a cone',fields:[field('R','Larger radius · R','length','5'),field('r','Smaller radius · r','length','2'),field('h','Vertical height · h','length','4')],metrics:v=>{const l=Math.hypot(v.h,v.R-v.r);return [m('Slant height','l = √(h² + (R − r)²)',l,1,`l = √(${fmt(v.h)}² + (${fmt(v.R)} − ${fmt(v.r)})²)`),m('Curved surface area','CSA = π(R + r)l',pi*(v.R+v.r)*l,2,`CSA = π × (${fmt(v.R)} + ${fmt(v.r)}) × ${fmt(l)}`),m('Total surface area','TSA = π(R + r)l + πR² + πr²',pi*(v.R+v.r)*l+pi*v.R*v.R+pi*v.r*v.r,2,`TSA = ${fmt(pi*(v.R+v.r)*l)} + π×${fmt(v.R)}² + π×${fmt(v.r)}²`),m('Volume','V = ⅓πh(R² + Rr + r²)',pi*v.h*(v.R*v.R+v.R*v.r+v.r*v.r)/3,3,`V = ⅓ × π × ${fmt(v.h)} × (${fmt(v.R)}² + ${fmt(v.R)}×${fmt(v.r)} + ${fmt(v.r)}²)`)];},diagram:v=>solidSvg('frustum',v)},
    'triangular-prism':{group:'3D Shapes',name:'Triangular prism',fields:[field('b','Triangle base · b','length','4'),field('ht','Triangle height · h','length','3'),field('a','Triangle side · a','length','3'),field('c','Triangle side · c','length','4'),field('L','Prism length · L','length','8')],metrics:v=>{const Ab=.5*v.b*v.ht,P=v.a+v.b+v.c;return [m('Triangle base area','Ab = ½bh',Ab,2,`Ab = ½ × ${fmt(v.b)} × ${fmt(v.ht)}`),m('Lateral surface area','LSA = (a + b + c)L',P*v.L,2,`LSA = (${fmt(v.a)} + ${fmt(v.b)} + ${fmt(v.c)}) × ${fmt(v.L)}`),m('Total surface area','TSA = LSA + 2Ab',P*v.L+2*Ab,2,`TSA = ${fmt(P*v.L)} + 2 × ${fmt(Ab)}`),m('Volume','V = AbL',Ab*v.L,3,`V = ${fmt(Ab)} × ${fmt(v.L)}`)];},diagram:v=>solidSvg('triangular-prism',v)},
    'square-pyramid':{group:'3D Shapes',name:'Square pyramid',fields:[field('a','Base edge · a','length','4'),field('h','Vertical height · h','length','5')],metrics:v=>{const s=Math.hypot(v.h,v.a/2);return [m('Slant height','s = √(h² + (a/2)²)',s,1,`s = √(${fmt(v.h)}² + (${fmt(v.a)} ÷ 2)²)`),m('Lateral surface area','LSA = 2as',2*v.a*s,2,`LSA = 2 × ${fmt(v.a)} × ${fmt(s)}`),m('Total surface area','TSA = a² + 2as',v.a*v.a+2*v.a*s,2,`TSA = ${fmt(v.a)}² + 2 × ${fmt(v.a)} × ${fmt(s)}`),m('Volume','V = ⅓a²h',v.a*v.a*v.h/3,3,`V = ⅓ × ${fmt(v.a)}² × ${fmt(v.h)}`)];},diagram:v=>solidSvg('square-pyramid',v)},
    'hollow-cylinder':{group:'3D Shapes',name:'Hollow cylinder',fields:[field('R','Outer radius · R','length','4'),field('r','Inner radius · r','length','2'),field('h','Height · h','length','6')],metrics:v=>[
      m('Combined curved surface area','CSA = 2πh(R + r)',2*pi*v.h*(v.R+v.r),2,`CSA = 2π × ${fmt(v.h)} × (${fmt(v.R)} + ${fmt(v.r)})`),m('Total surface area','TSA = CSA + 2π(R² − r²)',2*pi*v.h*(v.R+v.r)+2*pi*(v.R*v.R-v.r*v.r),2,`TSA = ${fmt(2*pi*v.h*(v.R+v.r))} + 2π(${fmt(v.R)}² − ${fmt(v.r)}²)`),m('Volume of material','V = πh(R² − r²)',pi*v.h*(v.R*v.R-v.r*v.r),3,`V = π × ${fmt(v.h)} × (${fmt(v.R)}² − ${fmt(v.r)}²)`)],diagram:v=>solidSvg('hollow-cylinder',v)},
    torus:{group:'3D Shapes',name:'Torus',fields:[field('R','Major radius · R','length','5'),field('r','Tube radius · r','length','1')],metrics:v=>[
      m('Surface area','SA = 4π²Rr',4*pi*pi*v.R*v.r,2,`SA = 4π² × ${fmt(v.R)} × ${fmt(v.r)}`),m('Volume','V = 2π²Rr²',2*pi*pi*v.R*v.r*v.r,3,`V = 2π² × ${fmt(v.R)} × ${fmt(v.r)}²`)],diagram:v=>solidSvg('torus',v)},
    tetrahedron:{group:'3D Shapes',name:'Regular tetrahedron',fields:[field('a','Edge length · a','length','4')],metrics:v=>[
      m('Total surface area','TSA = √3a²',Math.sqrt(3)*v.a*v.a,2,`TSA = √3 × ${fmt(v.a)}²`),m('Volume','V = a³/(6√2)',v.a**3/(6*Math.sqrt(2)),3,`V = ${fmt(v.a)}³ ÷ (6√2)`) ],diagram:v=>solidSvg('tetrahedron',v)}
  };
  function m(name,formula,value,power,substitution){return {name,formula,value,power,substitution};}

  function circleSvg(r=5){return `<svg viewBox="0 0 320 205" class="geometry-diagram-svg" role="img" aria-label="Circle with radius, diameter and centre marked"><circle cx="145" cy="98" r="70" fill="#EFE8D8" stroke="#101E2E" stroke-width="3"/><circle cx="145" cy="98" r="3.5" fill="#101E2E"/><path d="M145 98L205 62" stroke="#101E2E" stroke-width="3"/><path d="M75 98H215" stroke="#101E2E" stroke-dasharray="5 4" stroke-width="2"/><text x="175" y="74">r = ${fmt(r)}</text><text x="145" y="119" text-anchor="middle">O</text><text x="145" y="188" text-anchor="middle">Diameter = ${fmt(2*r)}</text></svg>`;}
  function semiSvg(r=5){return `<svg viewBox="0 0 320 205" class="geometry-diagram-svg" role="img" aria-label="Semicircle with radius and diameter marked"><path d="M65 140 A95 95 0 0 1 255 140Z" fill="#EFE8D8" stroke="#101E2E" stroke-width="3"/><path d="M65 140H255M160 140L222 78" stroke="#101E2E" stroke-width="2.5"/><text x="195" y="100">r = ${fmt(r)}</text><text x="160" y="164" text-anchor="middle">d = ${fmt(2*r)}</text></svg>`;}
  function sectorSvg(r=5,theta=90){const a=Math.max(1,Math.min(360,theta)),rad=a*pi/180,cx=145,cy=112,R=77,start=-pi/2,end=start+rad,x1=cx+R*Math.cos(start),y1=cy+R*Math.sin(start),x2=cx+R*Math.cos(end),y2=cy+R*Math.sin(end),large=a>180?1:0,path=a>=359.5?`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#EFE8D8" stroke="#101E2E" stroke-width="2.6"/>`:`<path d="M${cx} ${cy}L${x1} ${y1}A${R} ${R} 0 ${large} 1 ${x2} ${y2}Z" fill="#EFE8D8" stroke="#101E2E" stroke-width="2.6"/>`;return `<svg viewBox="0 0 320 205" class="geometry-diagram-svg" role="img" aria-label="Sector showing central angle, radius and arc"><g>${path}<path d="M${cx} ${cy}L${x1} ${y1}M${cx} ${cy}L${x2} ${y2}" stroke="#101E2E" stroke-width="2.6"/><circle cx="${cx}" cy="${cy}" r="3.5" fill="#101E2E"/></g><text x="148" y="108">θ = ${fmt(theta)}°</text><text x="178" y="70">r = ${fmt(r)}</text><text x="145" y="190" text-anchor="middle">Arc length and sector area</text></svg>`;}
  function segmentSvg(r=5,theta=90){const a=Math.max(1,Math.min(180,theta)),rad=a*pi/180,cx=145,cy=118,R=76,start=-pi/2-rad/2,end=-pi/2+rad/2,x1=cx+R*Math.cos(start),y1=cy+R*Math.sin(start),x2=cx+R*Math.cos(end),y2=cy+R*Math.sin(end);return `<svg viewBox="0 0 320 205" class="geometry-diagram-svg" role="img" aria-label="Minor circular segment bounded by a chord and an arc"><circle cx="${cx}" cy="${cy}" r="${R}" fill="#EFE8D8" stroke="#101E2E" stroke-width="2.5"/><path d="M${x1} ${y1}A${R} ${R} 0 0 1 ${x2} ${y2}L${x1} ${y1}Z" fill="#EFE8D8" stroke="#101E2E" stroke-width="2.5"/><path d="M${cx} ${cy}L${x1} ${y1}M${cx} ${cy}L${x2} ${y2}" stroke="#101E2E" stroke-width="1.8" stroke-dasharray="4 3"/><text x="145" y="30" text-anchor="middle">Minor segment</text><text x="145" y="196" text-anchor="middle">r = ${fmt(r)} · θ = ${fmt(theta)}°</text></svg>`;}
  function annulusSvg(R=6,r=3){const inner=76*(r/R);return `<svg viewBox="0 0 320 205" class="geometry-diagram-svg" role="img" aria-label="Annulus showing outer and inner radii"><circle cx="145" cy="102" r="76" fill="#EFE8D8" stroke="#101E2E" stroke-width="2.5"/><circle cx="145" cy="102" r="${inner}" fill="#EFE8D8" stroke="#101E2E" stroke-width="2.5"/><path d="M145 102L221 102M145 102L${145+inner} ${102-inner*.5}" stroke="#101E2E" stroke-width="2.4"/><text x="188" y="92">R = ${fmt(R)}</text><text x="${153+inner}" y="${94-inner*.5}">r = ${fmt(r)}</text><text x="145" y="195" text-anchor="middle">Ring = outer circle − inner circle</text></svg>`;}
  function vectorSvg(x=3,y=4){const max=Math.max(1,Math.abs(Number(x)||0),Math.abs(Number(y)||0)),scale=92/max,cx=160,cy=105,tx=cx+Number(x)*scale,ty=cy-Number(y)*scale;return `<svg viewBox="0 0 320 205" class="geometry-diagram-svg" role="img" aria-label="Vector from the origin with horizontal and vertical components"><defs><marker id="vector-head" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#101E2E"/></marker></defs><path d="M48 105H274M160 184V20" stroke="#101E2E" stroke-width="1.8"/><path d="M${cx} ${cy}H${tx}V${ty}" stroke="#EFE8D8" stroke-width="2.3" stroke-dasharray="5 4" fill="none"/><path d="M${cx} ${cy}L${tx} ${ty}" stroke="#101E2E" stroke-width="4" marker-end="url(#vector-head)"/><circle cx="${cx}" cy="${cy}" r="4" fill="#101E2E"/><text x="${cx-12}" y="${cy+17}">O</text><text x="${(cx+tx)/2}" y="${cy+17}" text-anchor="middle">x = ${fmt(x)}</text><text x="${tx+8}" y="${(cy+ty)/2}">y = ${fmt(y)}</text><text x="${tx+8}" y="${ty-8}">v</text></svg>`;}
  function polygonSvg(type,v={}){
    let path='',labels='',stroke='#101E2E';
    const fit=(w,h,maxW=210,maxH=132)=>{const scale=Math.min(maxW/Math.max(w,.001),maxH/Math.max(h,.001));return {w:w*scale,h:h*scale,scale};};
    if(type==='square'){
      const a=Math.max(.1,Number(v.a||5)),q=112,x=(320-q)/2,y=35;
      path=`<rect x="${x}" y="${y}" width="${q}" height="${q}" rx="2"/>`;
      labels=`<path d="M${x} ${y+q}L${x+q} ${y}" stroke="#101E2E" stroke-dasharray="5 4"/><text x="160" y="${y-8}" text-anchor="middle">a = ${fmt(a)}</text><text x="${x+q+8}" y="${y+q/2}">a</text><text x="160" y="${y+q+22}" text-anchor="middle">d = a√2</text>`;
    }else if(type==='rectangle'){
      const l=Math.max(.1,Number(v.l||8)),b=Math.max(.1,Number(v.b||4)),q=fit(l,b),x=(320-q.w)/2,y=(180-q.h)/2;
      path=`<rect x="${x}" y="${y}" width="${q.w}" height="${q.h}" rx="2"/>`;
      labels=`<path d="M${x} ${y+q.h}L${x+q.w} ${y}" stroke="#101E2E" stroke-dasharray="5 4"/><text x="160" y="${y-8}" text-anchor="middle">l = ${fmt(l)}</text><text x="${x+q.w+9}" y="${y+q.h/2}">b = ${fmt(b)}</text>`;
    }else if(type==='parallelogram'){
      const b=Math.max(.1,Number(v.b||7)),h=Math.max(.1,Number(v.h||4)),a=Math.max(h,Number(v.a||5)),q=fit(b,h,205,122),off=Math.min(54,Math.sqrt(Math.max(0,a*a-h*h))*q.scale),x=(320-q.w)/2,y=165;
      path=`M${x+off} ${y-q.h}L${x+q.w+off} ${y-q.h}L${x+q.w} ${y}L${x} ${y}Z`;
      labels=`<path d="M${x+off} ${y-q.h}V${y}" stroke="#101E2E" stroke-dasharray="5 4"/><text x="160" y="${y+20}" text-anchor="middle">base b = ${fmt(b)}</text><text x="${x+off+8}" y="${y-q.h/2}">h</text><text x="${x+q.w+off+4}" y="${y-q.h/2}">a</text>`;
    }else if(type==='rhombus'){
      const d1=Math.max(.1,Number(v.d1||8)),d2=Math.max(.1,Number(v.d2||6)),q=fit(d1,d2,205,142),cx=160,cy=101;
      path=`M${cx} ${cy-q.h/2}L${cx+q.w/2} ${cy}L${cx} ${cy+q.h/2}L${cx-q.w/2} ${cy}Z`;
      labels=`<path d="M${cx-q.w/2} ${cy}H${cx+q.w/2}M${cx} ${cy-q.h/2}V${cy+q.h/2}" stroke="#101E2E" stroke-dasharray="5 4"/><text x="${cx+q.w/2+6}" y="${cy-5}">d₁=${fmt(d1)}</text><text x="${cx+7}" y="${cy-q.h/2-7}">d₂=${fmt(d2)}</text>`;
    }else if(type==='trapezium'){
      const a=Math.max(.1,Number(v.a||8)),b=Math.max(.1,Number(v.b||5)),h=Math.max(.1,Number(v.h||4)),q=fit(Math.max(a,b),h,210,122),top=a*q.scale,bottom=b*q.scale,x=(320-bottom)/2,y=166,ty=166-q.h;
      path=`M${x+(bottom-top)/2} ${ty}H${x+(bottom+top)/2}L${x+bottom} ${y}H${x}Z`;
      labels=`<path d="M${x+(bottom-top)/2} ${ty}V${y}" stroke="#101E2E" stroke-dasharray="5 4"/><text x="160" y="${ty-7}" text-anchor="middle">a = ${fmt(a)}</text><text x="160" y="${y+19}" text-anchor="middle">b = ${fmt(b)}</text><text x="${x+(bottom-top)/2+7}" y="${(ty+y)/2}">h = ${fmt(h)}</text>`;
    }else if(type==='kite'){
      const d1=Math.max(.1,Number(v.d1||8)),d2=Math.max(.1,Number(v.d2||5)),q=fit(d1,d2,205,145),cx=160,cy=101;
      path=`M${cx} ${cy-q.h/2}L${cx+q.w/2} ${cy}L${cx} ${cy+q.h/2}L${cx-q.w/2} ${cy}Z`;
      labels=`<path d="M${cx} ${cy-q.h/2}V${cy+q.h/2}M${cx-q.w/2} ${cy}H${cx+q.w/2}" stroke="#101E2E" stroke-dasharray="5 4"/><text x="${cx+q.w/2+7}" y="${cy-4}">d₁</text><text x="${cx+7}" y="${cy-q.h/2-7}">d₂</text>`;
    }else if(type==='general-quadrilateral'){
      const d=Math.max(.1,Number(v.q||8)),h1=Math.max(.1,Number(v.h1||3)),h2=Math.max(.1,Number(v.h2||4)),q=fit(d,h1+h2,205,140),cx=160,cy=100,diag=q.w;
      path=`M${cx-diag/2} ${cy+q.h/2}L${cx-diag/2+diag*.12} ${cy-q.h/2}L${cx+diag/2} ${cy-q.h/2+q.h*.18}L${cx+diag/2-4} ${cy+q.h/2}Z`;
      labels=`<path d="M${cx-diag/2+diag*.12} ${cy-q.h/2}L${cx+diag/2-4} ${cy+q.h/2}" stroke="#101E2E" stroke-dasharray="5 4"/><text x="160" y="${cy+4}">d = ${fmt(d)}</text><text x="${cx-diag/2+20}" y="${cy}">h₁</text><text x="${cx+diag/2-30}" y="${cy+10}">h₂</text>`;
    }else{
      const b=Math.max(.1,Number(v.b||6)),h=Math.max(.1,Number(v.h||4)),q=fit(b,h,205,145),cx=160,baseY=160,topY=baseY-q.h;
      path=`M${cx-q.w/2} ${baseY}L${cx+q.w/2} ${baseY}L${cx+q.w*.08} ${topY}Z`;
      labels=`<path d="M${cx+q.w*.08} ${topY}V${baseY}" stroke="#101E2E" stroke-dasharray="5 4"/><text x="160" y="${baseY+19}" text-anchor="middle">base = ${fmt(b)}</text><text x="${cx+q.w*.08+7}" y="${(baseY+topY)/2}">h = ${fmt(h)}</text>`;
    }
    return `<svg viewBox="0 0 320 205" class="geometry-diagram-svg" role="img" aria-label="${esc(type)} diagram proportional to the entered dimensions"><g fill="#EFE8D8" stroke="${stroke}" stroke-width="3" stroke-linejoin="round">${path}</g><g fill="#101E2E" font-size="12.5" font-weight="700">${labels}</g></svg>`;
  }
  function solidSvg(type,v={}){let svg='';switch(type){case'cube':svg='<path d="M75 72L155 28L248 72L168 116Z M75 72V160L168 205V116 M168 116L248 72V160L168 205"/>';break;case'cuboid':svg='<path d="M68 73L160 34L262 68L169 108Z M68 73V157L169 195V108 M169 108L262 68V151L169 195"/>';break;case'cylinder':svg='<ellipse cx="160" cy="52" rx="74" ry="24"/><path d="M86 52V154M234 52V154"/><path d="M86 154A74 24 0 0 0 234 154"/><path d="M86 154A74 24 0 0 1 234 154" stroke-dasharray="5 4"/>';break;case'cone':svg='<ellipse cx="160" cy="157" rx="76" ry="23"/><path d="M160 30L84 157M160 30L236 157"/><path d="M160 30V157" stroke-dasharray="5 4"/>';break;case'sphere':svg='<circle cx="160" cy="105" r="78"/><ellipse cx="160" cy="105" rx="78" ry="28" fill="none" stroke-dasharray="5 5"/><path d="M160 105L228 67"/>';break;case'hemisphere':svg='<path d="M82 130A78 78 0 0 1 238 130Z"/><path d="M82 130A78 25 0 0 0 238 130"/><path d="M82 130A78 25 0 0 1 238 130" stroke-dasharray="5 4"/>';break;case'frustum':svg='<ellipse cx="160" cy="65" rx="39" ry="15"/><ellipse cx="160" cy="155" rx="82" ry="27"/><path d="M121 65L78 155M199 65L242 155"/><path d="M160 65V155" stroke-dasharray="5 4"/>';break;case'triangular-prism':svg='<path d="M65 152L112 56L160 152Z M160 152L207 56L255 152Z M112 56H207"/><path d="M65 152H160L255 152" stroke-dasharray="5 4"/>';break;case'square-pyramid':svg='<path d="M160 25L72 157L248 157Z M160 25L160 194L72 157M160 194L248 157"/><path d="M160 25V194" stroke-dasharray="5 4"/>';break;case'hollow-cylinder':svg='<ellipse cx="160" cy="54" rx="86" ry="30"/><ellipse cx="160" cy="54" rx="40" ry="14" fill="#EFE8D8"/><path d="M74 54V157M246 54V157M120 54V157M200 54V157"/><ellipse cx="160" cy="157" rx="86" ry="28" stroke-dasharray="5 4"/>';break;case'torus':svg='<ellipse cx="160" cy="105" rx="112" ry="60"/><ellipse cx="160" cy="105" rx="48" ry="24" fill="#EFE8D8"/><path d="M55 105Q70 45 160 45Q250 45 265 105" stroke-dasharray="5 4"/>';break;default:svg='<path d="M160 28L75 164L245 164Z M160 28L160 164"/><path d="M75 164L200 104L245 164" stroke-dasharray="5 4"/>';}
    return `<svg viewBox="0 0 320 215" class="geometry-diagram-svg" role="img" aria-label="${esc(type)} three-dimensional geometry diagram"><g fill="#EFE8D8" fill-opacity=".62" stroke="#101E2E" stroke-width="3" stroke-linejoin="round">${svg}</g><g fill="#101E2E" font-size="13" font-weight="700"><text x="160" y="205" text-anchor="middle">Dimensioned 3D model</text></g></svg>`;}

  function solidLiveSvg(type,v={}){
    const t=type,fmtDim=x=>fmt(Number(x||0));let body='',labels='';
    if(t==='cube'){
      const a=Number(v.a||4);body='<path d="M80 74L154 34L240 75V162L166 204L80 162Z M80 74L166 116L240 75M166 116V204M80 162L166 204"/>';
      labels=`<text x="160" y="218" text-anchor="middle">Edge a = ${fmtDim(a)}</text>`;
    }else if(t==='sphere'){
      const r=Number(v.r||3);body='<circle cx="160" cy="105" r="76"/><ellipse cx="160" cy="105" rx="76" ry="27" fill="none" stroke-dasharray="5 4"/><path d="M160 105L226 66"/>';
      labels=`<text x="198" y="76">r = ${fmtDim(r)}</text>`;
    }else if(t==='hemisphere'){
      const r=Number(v.r||3);body='<path d="M82 132A78 78 0 0 1 238 132Z"/><path d="M82 132A78 25 0 0 0 238 132"/><path d="M82 132A78 25 0 0 1 238 132" stroke-dasharray="5 4"/><path d="M160 132L210 75"/>';
      labels=`<text x="190" y="91">r = ${fmtDim(r)}</text><text x="160" y="174" text-anchor="middle">Circular base</text>`;
    }else if(t==='tetrahedron'){
      const a=Number(v.a||4);body='<path d="M160 27L70 169L250 169Z M160 27L160 169M70 169L205 103L250 169"/><path d="M160 27L205 103" stroke-dasharray="5 4"/>';
      labels=`<text x="160" y="195" text-anchor="middle">Edge a = ${fmtDim(a)}</text>`;
    }else if(t==='cuboid'){
      const l=Number(v.l),b=Number(v.b),h=Number(v.h),scale=Math.min(150/l,85/b,125/h),w=l*scale,d=b*scale*.68,hh=h*scale*.65,x=54,y=161;
      body=`<path d="M${x} ${y-hh}H${x+w}V${y}H${x}Z"/><path d="M${x} ${y-hh}L${x+d} ${y-hh-d*.55}H${x+w+d}L${x+w} ${y-hh}Z"/><path d="M${x+w} ${y-hh}L${x+w+d} ${y-hh-d*.55}V${y-d*.55}L${x+w} ${y}Z"/>`;
      labels=`<text x="${x+w/2}" y="${y+19}" text-anchor="middle">l = ${fmtDim(l)}</text><text x="${x+w+d+4}" y="${y-hh-d*.45}">b = ${fmtDim(b)}</text><text x="${x-8}" y="${y-hh/2}" text-anchor="end">h = ${fmtDim(h)}</text>`;
    }else if(t==='cylinder'){
      const r=Number(v.r),h=Number(v.h),rad=64,hh=Math.max(42,Math.min(126, h/r*24)),cx=160,top=36+Math.max(0,126-hh)/2;
      body=`<ellipse cx="${cx}" cy="${top}" rx="${rad}" ry="${rad*.27}"/><path d="M${cx-rad} ${top}V${top+hh}M${cx+rad} ${top}V${top+hh}"/><path d="M${cx-rad} ${top+hh}A${rad} ${rad*.27} 0 0 0 ${cx+rad} ${top+hh}"/><path d="M${cx-rad} ${top+hh}A${rad} ${rad*.27} 0 0 1 ${cx+rad} ${top+hh}" stroke-dasharray="5 4"/>`;
      labels=`<text x="${cx+rad+9}" y="${top+hh/2}">h = ${fmtDim(h)}</text><text x="${cx+12}" y="${top-8}">r = ${fmtDim(r)}</text>`;
    }else if(t==='cone'){
      const r=Number(v.r),h=Number(v.h),rad=62,hh=Math.max(48,Math.min(138,h/r*27)),cx=160,base=176;
      body=`<ellipse cx="${cx}" cy="${base}" rx="${rad}" ry="${rad*.28}"/><path d="M${cx} ${base-hh}L${cx-rad} ${base}M${cx} ${base-hh}L${cx+rad} ${base}"/><path d="M${cx} ${base-hh}V${base}" stroke-dasharray="5 4"/>`;
      labels=`<text x="${cx+7}" y="${base-hh/2}">h = ${fmtDim(h)}</text><text x="${cx+rad+7}" y="${base+4}">r = ${fmtDim(r)}</text>`;
    }else if(t==='frustum'){
      const R=Number(v.R),r=Number(v.r),h=Number(v.h),rad=75,topR=rad*r/R,hh=Math.max(50,Math.min(125,h/R*24)),cx=160,base=174,top=base-hh;
      body=`<ellipse cx="${cx}" cy="${top}" rx="${topR}" ry="${topR*.27}"/><ellipse cx="${cx}" cy="${base}" rx="${rad}" ry="${rad*.27}"/><path d="M${cx-topR} ${top}L${cx-rad} ${base}M${cx+topR} ${top}L${cx+rad} ${base}"/>`;
      labels=`<text x="${cx+topR+8}" y="${top+7}">r = ${fmtDim(r)}</text><text x="${cx+rad+8}" y="${base}">R = ${fmtDim(R)}</text><text x="${cx+8}" y="${(top+base)/2}">h = ${fmtDim(h)}</text>`;
    }else if(t==='hollow-cylinder'){
      const R=Number(v.R),r=Number(v.r),h=Number(v.h),rad=76,inner=rad*r/R,hh=Math.max(45,Math.min(118,h/R*22)),cx=160,top=45;
      body=`<ellipse cx="${cx}" cy="${top}" rx="${rad}" ry="${rad*.28}"/><ellipse cx="${cx}" cy="${top}" rx="${inner}" ry="${inner*.28}"/><path d="M${cx-rad} ${top}V${top+hh}M${cx+rad} ${top}V${top+hh}M${cx-inner} ${top}V${top+hh}M${cx+inner} ${top}V${top+hh}"/><ellipse cx="${cx}" cy="${top+hh}" rx="${rad}" ry="${rad*.28}" stroke-dasharray="5 4"/>`;
      labels=`<text x="${cx+rad+8}" y="${top+hh/2}">h = ${fmtDim(h)}</text><text x="${cx+4}" y="${top-8}">R = ${fmtDim(R)}</text><text x="${cx+inner+6}" y="${top+18}">r = ${fmtDim(r)}</text>`;
    }else if(t==='square-pyramid'){
      const a=Number(v.a),h=Number(v.h),w=160,hh=Math.max(48,Math.min(136,h/a*38)),cx=160,base=174;
      body=`<path d="M${cx} ${base-hh}L${cx-w/2} ${base-28}L${cx} ${base}L${cx+w/2} ${base-28}Z"/><path d="M${cx} ${base-hh}L${cx} ${base}M${cx-w/2} ${base-28}L${cx+w/2} ${base-28}" stroke-dasharray="5 4"/>`;
      labels=`<text x="${cx}" y="${base+16}" text-anchor="middle">a = ${fmtDim(a)}</text><text x="${cx+8}" y="${base-hh/2}">h = ${fmtDim(h)}</text>`;
    }else if(t==='triangular-prism'){
      const b=Number(v.b),ht=Number(v.ht),L=Number(v.L),scale=Math.min(120/b,100/ht,110/L),bw=b*scale,th=ht*scale,depth=L*scale*.65,x=45,y=170;
      body=`<path d="M${x} ${y}L${x+bw/2} ${y-th}L${x+bw} ${y}Z M${x+depth} ${y-depth*.42}L${x+bw/2+depth} ${y-th-depth*.42}L${x+bw+depth} ${y-depth*.42}Z M${x} ${y}L${x+depth} ${y-depth*.42}M${x+bw/2} ${y-th}L${x+bw/2+depth} ${y-th-depth*.42}M${x+bw} ${y}L${x+bw+depth} ${y-depth*.42}"/>`;
      labels=`<text x="${x+bw/2}" y="${y+17}" text-anchor="middle">b = ${fmtDim(b)}</text><text x="${x+bw/2+8}" y="${y-th/2}">h = ${fmtDim(ht)}</text><text x="${x+bw+depth+3}" y="${y-depth*.55}">L = ${fmtDim(L)}</text>`;
    }else if(t==='torus'){
      const R=Number(v.R),r=Number(v.r),outer=86,inner=outer*Math.max(.22,Math.min(.72,r/R)),minor=outer-inner;
      body=`<ellipse cx="160" cy="105" rx="${outer}" ry="${outer*.48}"/><ellipse cx="160" cy="105" rx="${inner}" ry="${inner*.42}" fill="#EFE8D8"/><path d="M${160+inner} 105L${160+outer} 105" stroke="#101E2E" stroke-width="2.5"/><path d="M160 105L160 ${105-minor*.45}" stroke="#101E2E" stroke-width="2.5"/>`;
      labels=`<text x="160" y="198" text-anchor="middle">R = ${fmtDim(R)} · r = ${fmtDim(r)}</text>`;
    }else{
      const original=solidSvg(type,v);
      return original.replace('Dimensioned 3D model',`${esc(type)} · dimensions shown in the calculator`);
    }
    return `<svg viewBox="0 0 320 215" class="geometry-diagram-svg" role="img" aria-label="${esc(t)} proportional model based on entered dimensions"><g fill="#EFE8D8" fill-opacity=".62" stroke="#101E2E" stroke-width="3" stroke-linejoin="round">${body}</g><g fill="#101E2E" font-size="12.5" font-weight="700">${labels}</g></svg>`;
  }
  const POSTERS = [
    {title:'Circle geometry',subtitle:'Area, circumference, semicircle, sector, segment and arc length',group:'2D',items:[['Full circle','A = πr²','C = 2πr = πd',circleSvg()],['Semicircle','A = ½πr²','P = πr + 2r',semiSvg()],['Sector','A = (θ/360°)πr²','L = (θ/360°)2πr',sectorSvg()],['Arc length','L = rθ (θ in radians)','L = (θ/360°)2πr',sectorSvg()],['Circular segment','Aminor = sector − triangle','Chord = 2r sin(θ/2)',segmentSvg()],['Annulus / ring','A = π(R² − r²)','Width = R − r',annulusSvg()]]},
    {title:'2D quadrilaterals and figures',subtitle:'Area, perimeter, diagonals and figure properties',group:'2D',items:[['Square','A = a²','P = 4a · d = a√2',polygonSvg('square')],['Rectangle','A = lb','P = 2(l + b) · d = √(l²+b²)',polygonSvg('rectangle')],['Parallelogram','A = bh','P = 2(a + b)',polygonSvg('parallelogram')],['Rhombus','A = ½d₁d₂','P = 4a',polygonSvg('rhombus')],['Trapezium','A = ½(a + b)h','P = a + b + c + d',polygonSvg('trapezium')],['Triangle','A = ½bh','Heron: A = √s(s−a)(s−b)(s−c)',polygonSvg('triangle')],['Kite','A = ½d₁d₂','P = 2(a + b)',polygonSvg('kite')],['General quadrilateral','A = ½d(h₁ + h₂)','P = a + b + c + d',polygonSvg('general-quadrilateral')]]},
    {title:'Coordinate geometry and vectors',subtitle:'Components, magnitude and direction in a coordinate plane',group:'2D',items:[['2D vector','v = xi + yj','|v| = √(x² + y²) · θ = atan2(y, x)',vectorSvg(3,4)]]},
    {title:'3D geometry',subtitle:'Curved/lateral surface area, total surface area and volume',group:'3D',items:[['Cube','LSA = 4a² · TSA = 6a²','V = a³',solidSvg('cube')],['Cuboid','LSA = 2h(l+b) · TSA = 2(lb+bh+hl)','V = lbh',solidSvg('cuboid')],['Cylinder','CSA = 2πrh · TSA = 2πr(r+h)','V = πr²h',solidSvg('cylinder')],['Cone','CSA = πrl · TSA = πr(l+r)','V = ⅓πr²h',solidSvg('cone')],['Sphere','SA = 4πr²','V = ⁴⁄₃πr³',solidSvg('sphere')],['Hemisphere','CSA = 2πr² · TSA = 3πr²','V = ⅔πr³',solidSvg('hemisphere')],['Frustum','CSA = π(R+r)l','V = ⅓πh(R²+Rr+r²)',solidSvg('frustum')],['Triangular prism','LSA = (a+b+c)L','V = ½bhL',solidSvg('triangular-prism')],['Square pyramid','LSA = 2as · TSA = a²+2as','V = ⅓a²h',solidSvg('square-pyramid')],['Hollow cylinder','CSA = 2πh(R+r)','V = πh(R²−r²)',solidSvg('hollow-cylinder')],['Torus','SA = 4π²Rr','V = 2π²Rr²',solidSvg('torus')],['Regular tetrahedron','TSA = √3a²','V = a³/(6√2)',solidSvg('tetrahedron')]]}
  ];
  const SHAPE_DESCRIPTIONS={
    'Full circle':'A circle contains all points in a plane that are a fixed distance r from its centre.',
    'Semicircle':'A semicircle is half of a circle. Its perimeter includes both the curved arc and the diameter.',
    'Sector':'A sector is the region enclosed by two radii and the arc between them.',
    'Arc length':'An arc is a measured part of a circle’s circumference. Its length depends on the central angle.',
    'Circular segment':'A circular segment is the region between a chord and its corresponding arc.',
    'Annulus / ring':'An annulus is the area between two concentric circles with outer radius R and inner radius r.',
    'Square':'A square has four equal sides and four right angles. Its diagonals are equal and perpendicular.',
    'Rectangle':'A rectangle has two pairs of equal opposite sides and four right angles. Its diagonals are equal.',
    'Parallelogram':'A parallelogram has two pairs of parallel opposite sides. Its area uses perpendicular height.',
    'Rhombus':'A rhombus has four equal sides. Its diagonals bisect each other at right angles.',
    'Trapezium':'A trapezium has one pair of parallel sides. The perpendicular distance between them is its height.',
    'Triangle':'A triangle has three sides. Its area can be found from base and perpendicular height or Heron’s formula.',
    'Kite':'A kite has two pairs of adjacent equal sides. Its diagonals intersect at right angles.',
    'General quadrilateral':'A general quadrilateral has four sides. Splitting it along a diagonal helps find its area.',
    '2D vector':'A vector has both magnitude and direction. Its components describe its horizontal and vertical parts.',
    'Cube':'A cube has six equal square faces, twelve equal edges and eight vertices.',
    'Cuboid':'A cuboid has six rectangular faces. Its length, breadth and height determine its volume.',
    'Cylinder':'A cylinder has two parallel circular bases joined by one curved surface.',
    'Cone':'A cone has one circular base and a curved surface that meets at a vertex. Slant height differs from perpendicular height.',
    'Sphere':'A sphere is the set of points at a fixed distance r from its centre.',
    'Hemisphere':'A hemisphere is half of a sphere, formed by a plane through its centre.',
    'Frustum':'A frustum is the portion of a cone left after its top is cut by a plane parallel to the base.',
    'Triangular prism':'A triangular prism has two congruent triangular bases joined by three rectangular faces.',
    'Square pyramid':'A square pyramid has a square base and four triangular side faces meeting at one apex.',
    'Hollow cylinder':'A hollow cylinder has an outer radius R and an inner radius r, leaving a circular tube wall.',
    'Torus':'A torus is a ring-shaped solid formed by revolving a circle around an axis in its plane.',
    'Regular tetrahedron':'A regular tetrahedron has four equilateral triangular faces and six equal edges.'
  };
  function shapeCard(name,f1,f2,svg,index,group){
    const description=SHAPE_DESCRIPTIONS[name]||'Use the labelled diagram to connect each dimension with the matching geometric relation.';
    return `<article class="geometry-shape-card" data-geometry-type="${group}" data-geometry-name="${esc(name)}" data-formula-one="${esc(f1)}" data-formula-two="${esc(f2)}">
      <div class="geometry-shape-card-head"><span class="geometry-shape-index">${String(index).padStart(2,'0')}</span><h3>${esc(name)}</h3><span class="geometry-shape-type">${group} · ${group==='2D'?'PLANE FIGURE':'SOLID'}</span></div>
      <div class="geometry-shape-formula">${esc(f1)}</div>
      <p class="geometry-shape-description">${esc(description)}</p>
      <details class="geometry-shape-approach"><summary>GEOMETRIC APPROACH <span>＋</span></summary><div class="geometry-shape-approach-body"><div class="geometry-shape-mini-diagram">${svg}</div><p>${esc(description)}</p><div class="geometry-shape-secondary-formula"><span>RELATED RELATION</span><b>${esc(f2)}</b></div></div></details>
      <div class="geometry-shape-card-actions"><button type="button" class="geometry-shape-expand" data-geometry-expand aria-label="Expand ${esc(name)} reference">⛶ Expand</button></div>
    </article>`;
  }
  function shapeWidget(group){
    const items=POSTERS.filter(p=>p.group===group).flatMap(p=>p.items);
    const subtitle=group==='2D'?'Circles, plane figures, quadrilaterals and vectors':'Solids, curved surfaces, area and volume';
    return `<section class="geometry-shape-section geometry-category-widget geometry-category-${group.toLowerCase()}"><header class="geometry-shape-section-head"><div><span class="geometry-card-kicker">ASTRA GEOMETRY LIBRARY · ${group}</span><h2>${group==='2D'?'Plane geometry':'Solid geometry'}</h2><p>${subtitle}</p></div><b>${items.length} SHAPES</b></header><div class="geometry-shape-card-grid">${items.map(([name,f1,f2,svg],i)=>shapeCard(name,f1,f2,svg,i+1,group)).join('')}</div></section>`;
  }

  function renderShapeOptions(){return `<optgroup label="2D Shapes">${Object.entries(SHAPES).filter(([,s])=>s.group==='2D Shapes').map(([key,s])=>`<option value="${key}">${esc(s.name)}</option>`).join('')}</optgroup><optgroup label="3D Shapes">${Object.entries(SHAPES).filter(([,s])=>s.group==='3D Shapes').map(([key,s])=>`<option value="${key}">${esc(s.name)}</option>`).join('')}</optgroup>`;}
  function renderFields(shape){const s=SHAPES[shape]||SHAPES.circle;return s.fields.map(f=>`<label class="geometry-input-field"><span>${esc(f.label)}</span><div class="geometry-input-wrap"><input type="number" step="any" ${f.unit==='signed'?'':'min="0"'} inputmode="decimal" data-geometry-input="${f.key}" value="${esc(f.value)}" placeholder="Enter value" aria-label="${esc(f.label)}" ${f.required?'required':''}><small>${f.unit==='angle'?'degrees':f.unit==='signed'?'signed component':'shape unit'}</small></div>${f.help?`<small class="geometry-field-help">${esc(f.help)}</small>`:''}</label>`).join('');}
  function renderResults(shape,values,unit){const s=SHAPES[shape]||SHAPES.circle;const metrics=s.metrics(values),labels={1:unit,2:`${unit}²`,3:`${unit}³`};return metrics.map((r,i)=>`<article class="geometry-result-card"><div class="geometry-result-top"><span>${esc(r.name)}</span><b>${fmt(r.value)} ${r.valueUnit==='component'?unit:r.valueUnit||labels[r.power]||unit}</b></div><div class="geometry-result-formula">${esc(r.formula)}</div><details class="geometry-substitution"><summary>STEP-BY-STEP SUBSTITUTION</summary><p>${esc(r.substitution)}</p><b>= ${fmt(r.value)} ${r.valueUnit==='component'?unit:r.valueUnit||labels[r.power]||unit}</b></details><button type="button" class="geometry-copy-result" data-geometry-copy="${i}">COPY RESULT</button></article>`).join('');}
  function drawPreview(shape,values){const s=SHAPES[shape]||SHAPES.circle;if(shape==='vector')return vectorSvg(values.x,values.y);if(['square','rectangle','parallelogram','rhombus','trapezium','triangle','kite','general-quadrilateral'].includes(shape))return polygonSvg(shape,values);if(shape==='circle')return circleSvg(values.r);if(shape==='semicircle')return semiSvg(values.r);if(shape==='sector')return sectorSvg(values.r,values.theta);if(shape==='segment')return segmentSvg(values.r,values.theta);if(shape==='annulus')return annulusSvg(values.R,values.r);return solidLiveSvg(shape,values);}
  function metricOptions(shape){
    const item=SHAPES[shape]||SHAPES.circle;
    const defaults=Object.fromEntries(item.fields.map(f=>[f.key,Number(f.value)]));
    return item.metrics(defaults).map((m,i)=>`<option value="${i}">${esc(m.name)}</option>`).join('');
  }
  function selectedMetricResult(shape,values,unit,index){
    const item=SHAPES[shape]||SHAPES.circle,rows=item.metrics(values),row=rows[Math.max(0,Math.min(rows.length-1,Number(index)||0))]||rows[0];
    const suffix=row.valueUnit==='component'?unit:row.valueUnit||(row.power===1?unit:row.power===2?`${unit}²`:row.power===3?`${unit}³`: '');
    return `<article class="geometry-result-card geometry-result-feature"><div class="geometry-result-top"><span>${esc(row.name)}</span><b>${fmt(row.value)} ${esc(suffix)}</b></div><div class="geometry-result-formula">${esc(row.formula)}</div><details class="geometry-substitution"><summary>STEP-BY-STEP SUBSTITUTION</summary><p>${esc(row.substitution)}</p><b>= ${fmt(row.value)} ${esc(suffix)}</b></details><button type="button" class="geometry-copy-result" data-geometry-copy="0">COPY RESULT</button></article>`;
  }
  function collectValues(panel,shape){
    const item=SHAPES[shape]||SHAPES.circle,values={},errors=[];
    item.fields.forEach(f=>{const input=panel.querySelector(`[data-geometry-input="${f.key}"]`),raw=input?.value??'',v=Number(raw);values[f.key]=v;if(!input||raw.trim()===''||!Number.isFinite(v)){errors.push(`${f.label} is required.`);}else if(f.unit!=='signed'&&v<=0){errors.push(`${f.label} must be greater than zero.`);}});
    if(shape==='vector'&&values.x===0&&values.y===0)errors.push('A zero vector has magnitude zero and no defined direction. Change x or y.');
    if(shape==='sector'&&(values.theta>=360||values.theta<=0))errors.push('A sector angle must be greater than 0° and less than 360°.');
    if(shape==='segment'&&(values.theta>180||values.theta<=0))errors.push('For the minor segment model, use a central angle greater than 0° and no greater than 180°.');
    if(['annulus','frustum','hollow-cylinder','torus'].includes(shape)&&Number.isFinite(values.R)&&Number.isFinite(values.r)&&values.R<=values.r)errors.push('Outer radius R must be greater than inner radius r.');
    return {values,errors};
  }
  function calculateIn(panel){
    const shape=panel.querySelector('#geometry-shape')?.value||'circle',unit=panel.querySelector('#geometry-unit')?.value||'cm',metricIndex=Number(panel.querySelector('#geometry-metric')?.value||0);
    const {values,errors}=collectValues(panel,shape),box=panel.querySelector('#geometry-validation'),result=panel.querySelector('#geometry-results'),diagram=panel.querySelector('#geometry-live-diagram'),preview=panel.querySelector('#geometry-formula-preview');
    if(box){box.textContent=errors[0]||'';box.classList.toggle('hidden',!errors.length);}
    if(errors.length){if(result)result.innerHTML='<div class="geometry-result-empty">Enter valid dimensions to calculate the selected quantity.</div>';if(diagram)diagram.innerHTML='';if(preview)preview.innerHTML='<span class="geometry-formula-muted">The formula will appear here after you choose a shape and quantity.</span>';return;}
    try{
      const item=SHAPES[shape],rows=item.metrics(values),row=rows[metricIndex]||rows[0];
      if(preview)preview.innerHTML=`<span class="geometry-formula-label">SELECTED FORMULA · ${esc(row.name)}</span><strong>${esc(row.formula)}</strong><small>Enter the values below; the result updates as you type.</small>`;
      if(result)result.innerHTML=selectedMetricResult(shape,values,unit,metricIndex);
      if(diagram)diagram.innerHTML=drawPreview(shape,values);
    }catch(err){if(result)result.innerHTML='<div class="geometry-result-empty">These dimensions could not be calculated. Check the inputs.</div>';console.error('[ASTRA GEOMETRY]',err);}
  }
  function updateMetricOptions(panel){
    const shape=panel.querySelector('#geometry-shape')?.value||'circle',select=panel.querySelector('#geometry-metric');
    if(!select)return;const previous=select.value;
    select.innerHTML=metricOptions(shape);
    if([...select.options].some(o=>o.value===previous))select.value=previous;
  }
  function renderReference(){return `<section class="geometry-page" id="astra-geometry-page">
    <section class="geometry-hero"><div class="geometry-hero-copy"><span class="geometry-eyebrow">ASTRA NØVA · GEOMETRY REFERENCE</span><h1>GEOMETRY</h1><p>Explore the shape. Understand the dimensions. Learn the properties behind every formula.</p><div class="geometry-hero-pills"><span>2D FIGURES</span><span>3D SOLIDS</span><span>EXAM DIAGRAMS</span></div></div></section>
    <section class="geometry-overview"><div class="geometry-overview-card"><b>2D GEOMETRY</b><span>Circles · Triangles · Quadrilaterals · Vectors</span></div><div class="geometry-overview-card"><b>3D GEOMETRY</b><span>Surface area · Volume · Solids</span></div></section>
    <div class="geometry-category-grid">${shapeWidget('2D')}${shapeWidget('3D')}</div>
    <section class="geometry-open-calculator"><div><span class="geometry-eyebrow">INTERACTIVE TOOL</span><h2>Need a numerical answer?</h2><p>Choose a shape and the exact quantity you want to calculate. The formula appears before the inputs.</p></div><button type="button" class="btn btn-primary" data-page="formula-calculator">OPEN FORMULA CALCULATOR ↗</button></section>
    <section class="geometry-reference-note"><b>REFERENCE NOTE</b><p>These are standard school geometry relations. For examination answers, follow the notation, rounding and assumptions specified by your current textbook or teacher. For cones and pyramids, perpendicular height is distinct from slant height.</p></section>
  </section>`;}
  function renderCalculator(){return `<section class="geometry-calculator-page" id="geometry-calculator-page">
    <section class="geometry-calculator-intro"><span class="geometry-eyebrow">ASTRA NØVA · INTERACTIVE TOOL</span><h1>Formula Calculator</h1><p>Choose a shape, choose what you want to find, view the formula, then enter the dimensions. Your answer updates automatically.</p><div class="geometry-calculator-intro-meta"><span>2D SHAPES</span><span>3D SOLIDS</span><span>STEP-BY-STEP</span><span>LIVE ANSWERS</span></div></section>
    <section class="geometry-calculator-panel" id="geometry-calculator-panel">
      <div class="geometry-calculator-heading"><span>01 · CHOOSE THE SHAPE & QUANTITY</span><h2>What would you like to calculate?</h2><p>Pick a shape first, then choose the measurement. ASTRA displays the matching formula before you enter any numbers.</p></div>
      <div class="geometry-calculator-toolbar geometry-calculator-toolbar-three"><label><span>1 · SELECT A SHAPE</span><select id="geometry-shape">${renderShapeOptions()}</select></label><label><span>2 · WHAT TO FIND</span><select id="geometry-metric">${metricOptions('circle')}</select></label><label><span>UNIT</span><select id="geometry-unit"><option>cm</option><option>m</option><option>in</option></select></label></div>
      <div class="geometry-formula-preview" id="geometry-formula-preview"><span class="geometry-formula-label">SELECTED FORMULA · AREA</span><strong>A = πr²</strong><small>Enter the values below; the result updates as you type.</small></div>
      <div class="geometry-calculator-grid"><section class="geometry-input-panel"><h3>03 · ENTER THE DIMENSIONS</h3><div id="geometry-fields">${renderFields('circle')}</div><div id="geometry-validation" class="geometry-validation hidden" role="alert"></div></section><section class="geometry-model-panel"><h3>LIVE SHAPE PREVIEW</h3><div id="geometry-live-diagram">${circleSvg()}</div><p>Illustrative diagram with dimensions labelled from your entries.</p></section></div>
      <section class="geometry-results-panel"><div class="geometry-results-heading"><h3>04 · FINAL ANSWER</h3><span>LIVE CALCULATION</span></div><div id="geometry-results">${selectedMetricResult('circle',{r:5},'cm',0)}</div></section>
      <p class="geometry-calculator-note">Use the same length unit for all dimensions in one calculation. Angles are entered in degrees. π is evaluated using JavaScript's built-in precision.</p>
    </section>
  </section>`;}
  function refreshPanel(panel){const shape=panel.querySelector('#geometry-shape')?.value||'circle';const fields=panel.querySelector('#geometry-fields');if(fields)fields.innerHTML=renderFields(shape);updateMetricOptions(panel);calculateIn(panel);}
  document.addEventListener('change',e=>{const panel=e.target.closest('#geometry-calculator-panel');if(!panel)return;if(e.target.id==='geometry-shape'){refreshPanel(panel);return;}if(e.target.id==='geometry-unit'||e.target.id==='geometry-metric'||e.target.matches('[data-geometry-input]'))calculateIn(panel);});
  document.addEventListener('input',e=>{const panel=e.target.closest('#geometry-calculator-panel');if(panel&&e.target.matches('[data-geometry-input]'))calculateIn(panel);});
  document.addEventListener('click',async e=>{const button=e.target.closest('[data-geometry-copy]');if(!button)return;const panel=button.closest('#geometry-calculator-panel'),shape=panel?.querySelector('#geometry-shape')?.value||'circle',unit=panel?.querySelector('#geometry-unit')?.value||'cm',metricIndex=Number(panel?.querySelector('#geometry-metric')?.value||0),s=SHAPES[shape],values={};(s?.fields||[]).forEach(f=>values[f.key]=Number(panel.querySelector(`[data-geometry-input="${f.key}"]`)?.value));if(!s||s.fields.some(f=>!Number.isFinite(values[f.key])||(f.unit!=='signed'&&values[f.key]<=0))||(shape==='vector'&&values.x===0&&values.y===0))return;const row=s.metrics(values)[metricIndex];if(!row)return;const suffix=row.valueUnit==='component'?unit:row.valueUnit||(row.power===1?unit:row.power===2?`${unit}²`:row.power===3?`${unit}³`:'');const text=`${s.name} — ${row.name}: ${fmt(row.value)} ${suffix}\nFormula: ${row.formula}\nSubstitution: ${row.substitution}`;try{await navigator.clipboard.writeText(text);button.textContent='COPIED ✓';setTimeout(()=>button.textContent='COPY RESULT',1300);}catch{button.textContent='COPY NOT AVAILABLE';setTimeout(()=>button.textContent='COPY RESULT',1500);}});
  // Geometry diagrams stay compact in the reference grid. A clear action opens a readable, full-screen model.
  document.addEventListener('click',e=>{
    const trigger=e.target.closest('[data-geometry-expand]');
    if(!trigger)return;
    const card=trigger.closest('.geometry-shape-card');if(!card)return;
    const title=card.dataset.geometryName||'Geometry diagram';
    const formulas=[card.dataset.formulaOne,card.dataset.formulaTwo].filter(Boolean);
    const svg=card.querySelector('.geometry-diagram-svg');if(!svg)return;
    const description=card.querySelector('.geometry-shape-description')?.textContent||'Study the labelled diagram and connect each dimension to its formula.';
    document.querySelector('.geometry-model-backdrop')?.remove();
    const backdrop=document.createElement('div');backdrop.className='geometry-model-backdrop';backdrop.innerHTML=`<section class="geometry-model-dialog" role="dialog" aria-modal="true" aria-label="${esc(title)} expanded diagram"><header><div><span>ASTRA NØVA · GEOMETRY REFERENCE</span><h2>${esc(title)}</h2></div><button type="button" class="geometry-model-return" data-geometry-close>RETURN ↙</button></header><div class="geometry-model-art">${svg.outerHTML}</div><div class="geometry-model-formulas">${formulas.map(x=>`<p>${esc(x)}</p>`).join('')}</div><section class="geometry-model-detail"><h3>Understanding ${esc(title)}</h3><p>${esc(description)}</p><p>Use the Formula Calculator to substitute your own measurements and calculate the required quantity, with a step-by-step substitution.</p><button type="button" class="geometry-model-calculator" data-page="formula-calculator" data-geometry-close>OPEN FORMULA CALCULATOR ↗</button></section><p class="geometry-model-hint">Press Escape or RETURN to minimise this diagram.</p></section>`;
    (document.querySelector('#app-shell')||document.body).append(backdrop);backdrop.querySelector('[data-geometry-close]')?.focus();
    const close=()=>{backdrop.remove();document.removeEventListener('keydown',onKey);trigger.focus();};
    const onKey=ev=>{if(ev.key==='Escape'){ev.preventDefault();close();}};
    document.addEventListener('keydown',onKey);
    backdrop.addEventListener('click',ev=>{if(ev.target===backdrop||ev.target.closest('[data-geometry-close]'))close();});
  });

  window.ASTRA_GEOMETRY={render:renderReference,renderCalculator,refresh(){const panel=document.querySelector('#geometry-calculator-panel');if(panel)calculateIn(panel);},shapeCount:Object.keys(SHAPES).length,preview(shape,values){return drawPreview(shape,values);},calculate(shape,values){const item=SHAPES[shape];if(!item)throw new Error('Unknown geometry shape: '+shape);for(const f of item.fields){if(!Number.isFinite(Number(values[f.key]))||(f.unit!=='signed'&&Number(values[f.key])<=0))throw new Error(f.label+' must be a valid '+(f.unit==='signed'?'number':'positive dimension')+'.');}if(['annulus','frustum','hollow-cylinder','torus'].includes(shape)&&Number(values.R)<=Number(values.r))throw new Error('Outer radius R must be greater than inner radius r.');if(shape==='sector'&&(Number(values.theta)>=360||Number(values.theta)<=0))throw new Error('A sector angle must be greater than 0° and less than 360°.');if(shape==='segment'&&(Number(values.theta)>180||Number(values.theta)<=0))throw new Error('A minor segment angle must be greater than 0° and no greater than 180°.');if(shape==='vector'&&Number(values.x)===0&&Number(values.y)===0)throw new Error('A zero vector has no defined direction.');return item.metrics(Object.fromEntries(Object.entries(values).map(([k,v])=>[k,Number(v)])));}};
})();
