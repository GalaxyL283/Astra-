/* ASTRA NØVA Web Edition — browser-first rebuild based on the user's 2.7.2 desktop build.
   Shared accounts/data/chat require Supabase. Never place a Supabase secret/service-role key here. */
(() => {
  'use strict';
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const esc = (v='') => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmtDate = v => v ? new Date(`${String(v).slice(0,10)}T12:00:00`).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}) : '—';
  const isoToday = () => new Date().toISOString().slice(0,10);
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);
  const timeText = d => {let prefs={};try{prefs=JSON.parse(localStorage.getItem('astra_preferences')||'{}')||{};}catch{}return d.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:prefs.timeFormat==='12'?'h12':'h23'});};
  const shortTime = v => v ? new Date(v).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}) : '';
  const initials = n => String(n||'AN').trim().split(/\s+/).slice(0,2).map(x=>x[0]||'').join('').toUpperCase();
  function uniqueRows(rows,keyFn){const seen=new Set();return rows.filter(row=>{const key=keyFn(row);if(seen.has(key))return false;seen.add(key);return true;});}
  function messageDisplayKey(m,kind='group'){const minute=String(m.created_at||'').slice(0,16);return [kind,m.sender_id||'',m.recipient_id||m.room_key||'',String(m.body||'').trim().replace(/\s+/g,' ').toLowerCase(),minute].join('|');}
  const cfg = window.ASTRA_CONFIG || {};
  let sb = null, session = null, profile = null, isDemo = false, page = 'dashboard';
  let currentDmId = null, realtimeChannels = [], profilePhotoUrl = null, selectedGroupRoom = null, selectedTimetableClass = null;
  const pageTrail=[]; let pinnedDmIds=[]; try{pinnedDmIds=JSON.parse(localStorage.getItem('astra_pinned_dm_v1')||'[]').slice(0,5);}catch{pinnedDmIds=[];}
  let timerState = {mode:'focus',duration:20*60,remaining:20*60,running:false,endAt:null,startedAt:null,interval:null};
  let focusBlock={elapsed:0,breaks:0,completed:false,target:60*60};
  let stopwatchState = {running:false,startedAt:0,elapsed:0,interval:null};
  let alarmState = (()=>{try{return {...{time:'',fired:false,interval:null},...JSON.parse(localStorage.getItem(`astra_alarm_${session?.user?.id||'guest'}`)||'{}')};}catch{return {time:'',fired:false,interval:null};}})();
  let calCursor = new Date(new Date().getFullYear(),new Date().getMonth(),1), selectedCalDate = isoToday();
  let activeGame = null, gameInterval = null, gameKeyListener = null, gameAuxKeyListener = null;
  let groupPollTimer = null, groupLastMessageKey = '', groupMentionDirectory = [], groupRefreshInProgress = false;
  let homeworkMode = false;
  let formulaLibraryCache = null;
  const chatAvatarCache = new Map();
  const CHAT_EMOJIS = ['😀','😃','😄','😂','😊','😉','🙂','😎','🥳','😭','🙏','👏','🙌','👍','👎','❤️','💯','🔥','🎉','🎯','💡','📚','📝','🧠','⚡','✅','❌','⭐','🌟','🚀','🤝','🏆','🎓','☕','✨','🤔'];
  const BOOT_STARTED_AT = Date.now();
  const CORE_FORMULAS = [
    // MATHEMATICS
    ['Algebraic identity: square of a sum','(a + b)² = a² + 2ab + b²','Expansion of the square of a sum.','Mathematics'],
    ['Algebraic identity: square of a difference','(a − b)² = a² − 2ab + b²','Expansion of the square of a difference.','Mathematics'],
    ['Difference of two squares','a² − b² = (a − b)(a + b)','Factorisation identity.','Mathematics'],
    ['Cube of a sum','(a + b)³ = a³ + 3a²b + 3ab² + b³','Expansion of a binomial cube.','Mathematics'],
    ['Cube of a difference','(a − b)³ = a³ − 3a²b + 3ab² − b³','Expansion of a binomial cube.','Mathematics'],
    ['Quadratic formula','x = [−b ± √(b² − 4ac)] / 2a','For ax² + bx + c = 0, where a ≠ 0.','Mathematics'],
    ['Discriminant','D = b² − 4ac','D indicates the nature of the roots of a quadratic equation.','Mathematics'],
    ['Arithmetic progression: nth term','aₙ = a + (n − 1)d','a is the first term and d is the common difference.','Mathematics'],
    ['Arithmetic progression: sum','Sₙ = n/2 [2a + (n − 1)d]','Sum of the first n terms of an AP.','Mathematics'],
    ['Pythagorean theorem','a² + b² = c²','For a right-angled triangle; c is the hypotenuse.','Mathematics'],
    ['Distance formula','d = √[(x₂ − x₁)² + (y₂ − y₁)²]','Distance between two points in a Cartesian plane.','Mathematics'],
    ['Midpoint formula','M = ((x₁ + x₂)/2, (y₁ + y₂)/2)','Midpoint of a line segment.','Mathematics'],
    ['Area of a triangle','A = ½ × base × height','Use perpendicular height.','Mathematics'],
    ['Heron’s formula','A = √[s(s − a)(s − b)(s − c)]','s = (a + b + c)/2 is the semi-perimeter.','Mathematics'],
    ['Circumference of a circle','C = 2πr = πd','r is radius and d is diameter.','Mathematics'],
    ['Area of a circle','A = πr²','Area enclosed by a circle.','Mathematics'],
    ['Surface area of a cube','TSA = 6a²','a is the edge length.','Mathematics'],
    ['Volume of a cube','V = a³','a is the edge length.','Mathematics'],
    ['Cuboid volume','V = lbh','l, b and h are length, breadth and height.','Mathematics'],
    ['Cylinder volume','V = πr²h','r is radius and h is height.','Mathematics'],
    ['Cylinder curved surface area','CSA = 2πrh','Curved surface area of a right circular cylinder.','Mathematics'],
    ['Cone volume','V = ⅓πr²h','r is radius and h is perpendicular height.','Mathematics'],
    ['Sphere volume','V = ⁴⁄₃πr³','Volume of a sphere.','Mathematics'],
    ['Sphere surface area','A = 4πr²','Surface area of a sphere.','Mathematics'],
    ['Trigonometric identity','sin²θ + cos²θ = 1','Fundamental trigonometric identity.','Mathematics'],
    ['Tangent ratio','tan θ = sin θ / cos θ = opposite / adjacent','For an acute angle in a right triangle.','Mathematics'],
    ['Mean','Mean = sum of observations / number of observations','Arithmetic mean of ungrouped data.','Mathematics'],
    ['Probability','P(E) = favourable outcomes / total equally likely outcomes','For equally likely outcomes.','Mathematics'],
    // PHYSICS
    ['Speed','v = distance / time','Average speed; SI unit is m s⁻¹.','Physics'],
    ['Acceleration','a = (v − u) / t','Uniform acceleration; u is initial and v final velocity.','Physics'],
    ['Newton’s second law','F = ma','Net force equals mass multiplied by acceleration.','Physics'],
    ['Momentum','p = mv','Linear momentum; SI unit kg m s⁻¹.','Physics'],
    ['Work','W = Fs cos θ','Work by a constant force; θ is angle between force and displacement.','Physics'],
    ['Power','P = W / t','Rate of doing work.','Physics'],
    ['Kinetic energy','KE = ½mv²','Energy due to motion.','Physics'],
    ['Gravitational potential energy','PE = mgh','Near Earth’s surface.','Physics'],
    ['Pressure','p = F / A','Force acting normally per unit area.','Physics'],
    ['Density','ρ = m / V','Mass per unit volume.','Physics'],
    ['Ohm’s law','V = IR','For an ohmic conductor at constant physical conditions.','Physics'],
    ['Resistance in series','Rₛ = R₁ + R₂ + R₃ + …','Equivalent resistance in a series circuit.','Physics'],
    ['Resistance in parallel','1/Rₚ = 1/R₁ + 1/R₂ + 1/R₃ + …','Equivalent resistance in a parallel circuit.','Physics'],
    ['Electric power','P = VI = I²R = V²/R','Power in an electrical circuit.','Physics'],
    ['Electric charge','Q = It','Charge transferred by a steady current.','Physics'],
    ['Wave speed','v = fλ','f is frequency and λ is wavelength.','Physics'],
    ['Heat energy','Q = mcΔT','Specific heat capacity relation.','Physics'],
    ['Lens formula','1/f = 1/v − 1/u','Cartesian sign convention for a thin lens.','Physics'],
    ['Magnification','m = hᵢ/hₒ = v/u','For a thin lens using Cartesian sign convention.','Physics'],
    ['Mirror formula','1/f = 1/v + 1/u','For spherical mirrors using Cartesian sign convention.','Physics'],
    // CHEMISTRY
    ['Number of moles','n = given mass / molar mass','Amount of substance in moles.','Chemistry'],
    ['Number of particles','N = n × Nₐ','Nₐ ≈ 6.022 × 10²³ mol⁻¹ (Avogadro constant).','Chemistry'],
    ['Molecular mass','Molecular mass = sum of atomic masses','Add the atomic masses of all atoms in a molecule.','Chemistry'],
    ['Mass percentage','Mass % = (mass of component / total mass) × 100','Mass percentage composition of a mixture or compound.','Chemistry'],
    ['Concentration (mass by volume)','Concentration = mass of solute / volume of solution','Use consistent units, commonly g L⁻¹.','Chemistry'],
    ['Density of a substance','ρ = mass / volume','A physical property; commonly g cm⁻³ or kg m⁻³.','Chemistry'],
    ['Law of conservation of mass','Total mass of reactants = total mass of products','For a chemical reaction in a closed system.','Chemistry'],
    ['Valency and formula writing','Total positive valency = total negative valency','Use the simplest whole-number ratio when writing ionic formulae.','Chemistry']
  ].map((f,i)=>({id:`core-formula-${i+1}`,title:f[0],expression:f[1],explanation:f[2],category:f[3],builtin:true}));
  const ELEMENTS_1_30 = [
    [1,'H','Hydrogen','1','1.008'],[2,'He','Helium','0','4.0026'],[3,'Li','Lithium','1','6.94'],[4,'Be','Beryllium','2','9.0122'],[5,'B','Boron','3','10.81'],
    [6,'C','Carbon','4','12.011'],[7,'N','Nitrogen','3, 5','14.007'],[8,'O','Oxygen','2','15.999'],[9,'F','Fluorine','1','18.998'],[10,'Ne','Neon','0','20.180'],
    [11,'Na','Sodium','1','22.990'],[12,'Mg','Magnesium','2','24.305'],[13,'Al','Aluminium','3','26.982'],[14,'Si','Silicon','4','28.085'],[15,'P','Phosphorus','3, 5','30.974'],
    [16,'S','Sulfur','2, 4, 6','32.06'],[17,'Cl','Chlorine','1, 3, 5, 7','35.45'],[18,'Ar','Argon','0','39.948'],[19,'K','Potassium','1','39.098'],[20,'Ca','Calcium','2','40.078'],
    [21,'Sc','Scandium','3','44.956'],[22,'Ti','Titanium','2, 3, 4','47.867'],[23,'V','Vanadium','2, 3, 4, 5','50.942'],[24,'Cr','Chromium','2, 3, 6','51.996'],[25,'Mn','Manganese','2, 4, 7','54.938'],
    [26,'Fe','Iron','2, 3','55.845'],[27,'Co','Cobalt','2, 3','58.933'],[28,'Ni','Nickel','2, 3','58.693'],[29,'Cu','Copper','1, 2','63.546'],[30,'Zn','Zinc','2','65.38']
  ].map(([z,s,n,v,m])=>({z,symbol:s,name:n,valency:v,mass:m}));
  const PERIODIC_ELEMENTS = [{"z":1,"symbol":"H","name":"Hydrogen","mass":1.008},{"z":2,"symbol":"He","name":"Helium","mass":4.003},{"z":3,"symbol":"Li","name":"Lithium","mass":6.941},{"z":4,"symbol":"Be","name":"Beryllium","mass":9.012},{"z":5,"symbol":"B","name":"Boron","mass":10.812},{"z":6,"symbol":"C","name":"Carbon","mass":12.011},{"z":7,"symbol":"N","name":"Nitrogen","mass":14.007},{"z":8,"symbol":"O","name":"Oxygen","mass":15.999},{"z":9,"symbol":"F","name":"Fluorine","mass":18.998},{"z":10,"symbol":"Ne","name":"Neon","mass":20.18},{"z":11,"symbol":"Na","name":"Sodium","mass":22.99},{"z":12,"symbol":"Mg","name":"Magnesium","mass":24.305},{"z":13,"symbol":"Al","name":"Aluminium","mass":26.982},{"z":14,"symbol":"Si","name":"Silicon","mass":28.086},{"z":15,"symbol":"P","name":"Phosphorus","mass":30.974},{"z":16,"symbol":"S","name":"Sulfur","mass":32.067},{"z":17,"symbol":"Cl","name":"Chlorine","mass":35.453},{"z":18,"symbol":"Ar","name":"Argon","mass":39.948},{"z":19,"symbol":"K","name":"Potassium","mass":39.098},{"z":20,"symbol":"Ca","name":"Calcium","mass":40.078},{"z":21,"symbol":"Sc","name":"Scandium","mass":44.956},{"z":22,"symbol":"Ti","name":"Titanium","mass":47.867},{"z":23,"symbol":"V","name":"Vanadium","mass":50.944},{"z":24,"symbol":"Cr","name":"Chromium","mass":51.996},{"z":25,"symbol":"Mn","name":"Manganese","mass":54.938},{"z":26,"symbol":"Fe","name":"Iron","mass":55.845},{"z":27,"symbol":"Co","name":"Cobalt","mass":58.933},{"z":28,"symbol":"Ni","name":"Nickel","mass":58.693},{"z":29,"symbol":"Cu","name":"Copper","mass":63.546},{"z":30,"symbol":"Zn","name":"Zinc","mass":65.39},{"z":31,"symbol":"Ga","name":"Gallium","mass":69.723},{"z":32,"symbol":"Ge","name":"Germanium","mass":72.61},{"z":33,"symbol":"As","name":"Arsenic","mass":74.922},{"z":34,"symbol":"Se","name":"Selenium","mass":78.96},{"z":35,"symbol":"Br","name":"Bromine","mass":79.904},{"z":36,"symbol":"Kr","name":"Krypton","mass":83.8},{"z":37,"symbol":"Rb","name":"Rubidium","mass":85.468},{"z":38,"symbol":"Sr","name":"Strontium","mass":87.62},{"z":39,"symbol":"Y","name":"Yttrium","mass":88.906},{"z":40,"symbol":"Zr","name":"Zirconium","mass":91.224},{"z":41,"symbol":"Nb","name":"Niobium","mass":92.906},{"z":42,"symbol":"Mo","name":"Molybdenum","mass":95.94},{"z":43,"symbol":"Tc","name":"Technetium","mass":98.0},{"z":44,"symbol":"Ru","name":"Ruthenium","mass":101.07},{"z":45,"symbol":"Rh","name":"Rhodium","mass":102.906},{"z":46,"symbol":"Pd","name":"Palladium","mass":106.42},{"z":47,"symbol":"Ag","name":"Silver","mass":107.868},{"z":48,"symbol":"Cd","name":"Cadmium","mass":112.412},{"z":49,"symbol":"In","name":"Indium","mass":114.818},{"z":50,"symbol":"Sn","name":"Tin","mass":118.711},{"z":51,"symbol":"Sb","name":"Antimony","mass":121.76},{"z":52,"symbol":"Te","name":"Tellurium","mass":127.6},{"z":53,"symbol":"I","name":"Iodine","mass":126.904},{"z":54,"symbol":"Xe","name":"Xenon","mass":131.29},{"z":55,"symbol":"Cs","name":"Caesium","mass":132.905},{"z":56,"symbol":"Ba","name":"Barium","mass":137.328},{"z":57,"symbol":"La","name":"Lanthanum","mass":138.906},{"z":58,"symbol":"Ce","name":"Cerium","mass":140.116},{"z":59,"symbol":"Pr","name":"Praseodymium","mass":140.908},{"z":60,"symbol":"Nd","name":"Neodymium","mass":144.24},{"z":61,"symbol":"Pm","name":"Promethium","mass":145.0},{"z":62,"symbol":"Sm","name":"Samarium","mass":150.36},{"z":63,"symbol":"Eu","name":"Europium","mass":151.964},{"z":64,"symbol":"Gd","name":"Gadolinium","mass":157.25},{"z":65,"symbol":"Tb","name":"Terbium","mass":158.925},{"z":66,"symbol":"Dy","name":"Dysprosium","mass":162.5},{"z":67,"symbol":"Ho","name":"Holmium","mass":164.93},{"z":68,"symbol":"Er","name":"Erbium","mass":167.26},{"z":69,"symbol":"Tm","name":"Thulium","mass":168.934},{"z":70,"symbol":"Yb","name":"Ytterbium","mass":173.04},{"z":71,"symbol":"Lu","name":"Lutetium","mass":174.967},{"z":72,"symbol":"Hf","name":"Hafnium","mass":178.49},{"z":73,"symbol":"Ta","name":"Tantalum","mass":180.948},{"z":74,"symbol":"W","name":"Tungsten","mass":183.84},{"z":75,"symbol":"Re","name":"Rhenium","mass":186.207},{"z":76,"symbol":"Os","name":"Osmium","mass":190.23},{"z":77,"symbol":"Ir","name":"Iridium","mass":192.217},{"z":78,"symbol":"Pt","name":"Platinum","mass":195.078},{"z":79,"symbol":"Au","name":"Gold","mass":196.967},{"z":80,"symbol":"Hg","name":"Mercury","mass":200.59},{"z":81,"symbol":"Tl","name":"Thallium","mass":204.383},{"z":82,"symbol":"Pb","name":"Lead","mass":207.2},{"z":83,"symbol":"Bi","name":"Bismuth","mass":208.98},{"z":84,"symbol":"Po","name":"Polonium","mass":209.0},{"z":85,"symbol":"At","name":"Astatine","mass":210.0},{"z":86,"symbol":"Rn","name":"Radon","mass":222.0},{"z":87,"symbol":"Fr","name":"Francium","mass":223.0},{"z":88,"symbol":"Ra","name":"Radium","mass":226.0},{"z":89,"symbol":"Ac","name":"Actinium","mass":227.0},{"z":90,"symbol":"Th","name":"Thorium","mass":232.038},{"z":91,"symbol":"Pa","name":"Protactinium","mass":231.036},{"z":92,"symbol":"U","name":"Uranium","mass":238.029},{"z":93,"symbol":"Np","name":"Neptunium","mass":237.0},{"z":94,"symbol":"Pu","name":"Plutonium","mass":244.0},{"z":95,"symbol":"Am","name":"Americium","mass":243.0},{"z":96,"symbol":"Cm","name":"Curium","mass":247.0},{"z":97,"symbol":"Bk","name":"Berkelium","mass":247.0},{"z":98,"symbol":"Cf","name":"Californium","mass":251.0},{"z":99,"symbol":"Es","name":"Einsteinium","mass":252.0},{"z":100,"symbol":"Fm","name":"Fermium","mass":257.0},{"z":101,"symbol":"Md","name":"Mendelevium","mass":258.0},{"z":102,"symbol":"No","name":"Nobelium","mass":259.0},{"z":103,"symbol":"Lr","name":"Lawrencium","mass":262.0},{"z":104,"symbol":"Rf","name":"Rutherfordium","mass":267.0},{"z":105,"symbol":"Db","name":"Dubnium","mass":268.0},{"z":106,"symbol":"Sg","name":"Seaborgium","mass":269.0},{"z":107,"symbol":"Bh","name":"Bohrium","mass":270.0},{"z":108,"symbol":"Hs","name":"Hassium","mass":269.0},{"z":109,"symbol":"Mt","name":"Meitnerium","mass":278.0},{"z":110,"symbol":"Ds","name":"Darmstadtium","mass":281.0},{"z":111,"symbol":"Rg","name":"Roentgenium","mass":281.0},{"z":112,"symbol":"Cn","name":"Copernicium","mass":285.0},{"z":113,"symbol":"Nh","name":"Nihonium","mass":284.0},{"z":114,"symbol":"Fl","name":"Flerovium","mass":289.0},{"z":115,"symbol":"Mc","name":"Moscovium","mass":288.0},{"z":116,"symbol":"Lv","name":"Livermorium","mass":293.0},{"z":117,"symbol":"Ts","name":"Tennessine","mass":292.0},{"z":118,"symbol":"Og","name":"Oganesson","mass":294.0}];
  const PERIODIC_POSITIONS = [[1,1,1],[18,1,18],[3,2,1],[4,2,2],[5,2,13],[6,2,14],[7,2,15],[8,2,16],[9,2,17],[10,2,18],[11,3,1],[12,3,2],[13,3,13],[14,3,14],[15,3,15],[16,3,16],[17,3,17],[18,3,18],[19,4,1],[20,4,2],[21,4,3],[22,4,4],[23,4,5],[24,4,6],[25,4,7],[26,4,8],[27,4,9],[28,4,10],[29,4,11],[30,4,12],[31,4,13],[32,4,14],[33,4,15],[34,4,16],[35,4,17],[36,4,18],[37,5,1],[38,5,2],[39,5,3],[40,5,4],[41,5,5],[42,5,6],[43,5,7],[44,5,8],[45,5,9],[46,5,10],[47,5,11],[48,5,12],[49,5,13],[50,5,14],[51,5,15],[52,5,16],[53,5,17],[54,5,18],[55,6,1],[56,6,2],[57,6,3],[72,6,4],[73,6,5],[74,6,6],[75,6,7],[76,6,8],[77,6,9],[78,6,10],[79,6,11],[80,6,12],[81,6,13],[82,6,14],[83,6,15],[84,6,16],[85,6,17],[86,6,18],[87,7,1],[88,7,2],[89,7,3],[104,7,4],[105,7,5],[106,7,6],[107,7,7],[108,7,8],[109,7,9],[110,7,10],[111,7,11],[112,7,12],[113,7,13],[114,7,14],[115,7,15],[116,7,16],[117,7,17],[118,7,18],[58,9,4],[59,9,5],[60,9,6],[61,9,7],[62,9,8],[63,9,9],[64,9,10],[65,9,11],[66,9,12],[67,9,13],[68,9,14],[69,9,15],[70,9,16],[71,9,17],[90,10,4],[91,10,5],[92,10,6],[93,10,7],[94,10,8],[95,10,9],[96,10,10],[97,10,11],[98,10,12],[99,10,13],[100,10,14],[101,10,15],[102,10,16],[103,10,17]];
  const FESTIVAL_EVENTS = [{"title":"New Year","date":"2026-01-01","category":"Festival"},{"title":"Makar Sankranti","date":"2026-01-14","category":"Festival"},{"title":"Pongal","date":"2026-01-14","category":"Festival"},{"title":"Republic Day (India)","date":"2026-01-26","category":"Festival"},{"title":"Valentine’s Day","date":"2026-02-14","category":"Festival"},{"title":"Maha Shivaratri","date":"2026-02-15","category":"Festival"},{"title":"Eid al-Fitr","date":"2026-03-21","category":"Festival"},{"title":"Baisakhi","date":"2026-04-14","category":"Festival"},{"title":"Eid al-Adha","date":"2026-05-27","category":"Festival"},{"title":"Friendship Day","date":"2026-08-02","category":"Festival"},{"title":"Indian Independence Day","date":"2026-08-15","category":"Festival"},{"title":"Onam","date":"2026-08-26","category":"Festival"},{"title":"Teachers’ Day (India)","date":"2026-09-05","category":"Festival"},{"title":"Ganesh Chaturthi","date":"2026-09-14","category":"Festival"},{"title":"Navaratri begins","date":"2026-10-11","category":"Festival"},{"title":"Dussehra","date":"2026-10-20","category":"Festival"},{"title":"Halloween","date":"2026-10-31","category":"Festival"},{"title":"Diwali","date":"2026-11-08","category":"Festival"},{"title":"Kannada Rajyotsava","date":"2026-11-01","category":"Festival"},{"title":"Christmas","date":"2026-12-25","category":"Festival"},{"title":"New Year","date":"2027-01-01","category":"Festival"},{"title":"Makar Sankranti","date":"2027-01-15","category":"Festival"},{"title":"Pongal","date":"2027-01-15","category":"Festival"},{"title":"Republic Day (India)","date":"2027-01-26","category":"Festival"},{"title":"Valentine’s Day","date":"2027-02-14","category":"Festival"},{"title":"Maha Shivaratri","date":"2027-03-06","category":"Festival"},{"title":"Eid al-Fitr","date":"2027-03-10","category":"Festival"},{"title":"Baisakhi","date":"2027-04-14","category":"Festival"},{"title":"Eid al-Adha","date":"2027-05-17","category":"Festival"},{"title":"Friendship Day","date":"2027-08-01","category":"Festival"},{"title":"Indian Independence Day","date":"2027-08-15","category":"Festival"},{"title":"Ganesh Chaturthi","date":"2027-09-04","category":"Festival"},{"title":"Teachers’ Day (India)","date":"2027-09-05","category":"Festival"},{"title":"Onam","date":"2027-09-12","category":"Festival"},{"title":"Navaratri begins","date":"2027-09-30","category":"Festival"},{"title":"Dussehra","date":"2027-10-09","category":"Festival"},{"title":"Diwali","date":"2027-10-29","category":"Festival"},{"title":"Halloween","date":"2027-10-31","category":"Festival"},{"title":"Kannada Rajyotsava","date":"2027-11-01","category":"Festival"},{"title":"Christmas","date":"2027-12-25","category":"Festival"}];
  const subjectStorageKey = () => `astra_subjects_${currentId()||'guest'}`;
  const notesStorageKey = () => `astra_script_${currentId()||'guest'}`;
  const timetableStorageKey = () => `astra_timetable_${profile?.class_name||'general'}`;
  function localSubjects(){try{return JSON.parse(localStorage.getItem(subjectStorageKey())||'[]');}catch{return [];}}
  function saveLocalSubjects(rows){localStorage.setItem(subjectStorageKey(),JSON.stringify(rows));}
  function stableSubjectId(name){
    // Deterministic UUID-shaped key: chapters.subject_id can be shared across sessions/devices.
    let h=2166136261;for(const c of name.trim().toLowerCase())h=Math.imul(h^c.charCodeAt(0),16777619);
    const a=(h>>>0).toString(16).padStart(8,'0'),b=(Math.imul(h,2246822519)>>>0).toString(16).padStart(8,'0');
    return `${a}-${b.slice(0,4)}-4${b.slice(5,8)}-a${a.slice(1,4)}-${(a+b).slice(0,12)}`;
  }
  async function loadSubjects(){
    try{return {rows:await selectRows('subjects',{filters:{user_id:currentId()},order:'name'}),cloud:true};}
    catch(err){
      if(['42P01','PGRST205','42703'].includes(err?.code)||/subjects.*(not found|does not exist)|could not find.*subjects/i.test(err?.message||'')){
        console.warn('ASTRA subject table is not present; using stable local subject labels while chapter records remain in Supabase.');
        return {rows:localSubjects(),cloud:false};
      }
      throw err;
    }
  }
  async function saveSubject(name,target){
    const data=await loadSubjects();
    if(data.cloud)return insertRow('subjects',{user_id:currentId(),name,target_score:target,teacher_name:''});
    const rows=data.rows;if(rows.some(x=>x.name.toLowerCase()===name.toLowerCase()))throw Error('That subject already exists.');
    const row={id:stableSubjectId(name),user_id:currentId(),name,target_score:target,teacher_name:''};rows.push(row);saveLocalSubjects(rows);return row;
  }
  async function deleteSubject(subjectId){
    const data=await loadSubjects();
    if(data.cloud)return deleteRow('subjects',subjectId);
    saveLocalSubjects(data.rows.filter(x=>x.id!==subjectId));
    const chapters=await selectRows('chapters',{filters:{user_id:currentId(),subject_id:subjectId}});
    for(const c of chapters)await deleteRow('chapters',c.id);
  }
  async function withChatAvatars(rows){
    const people=(rows||[]).map(p=>({...p}));
    if(!isDemo&&people.length){
      // chat_profile_directory is a deliberately limited directory view. If it is not
      // installed yet, try the existing directory and the signed-in user's readable rows.
      const ids=people.map(p=>p.id).filter(Boolean);
      try{
        if(ids.length){
          const {data,error}=await sb.from('profiles').select('id,avatar_path').in('id',ids);
          if(!error)for(const row of data||[]){const person=people.find(p=>p.id===row.id);if(person&&row.avatar_path)person.avatar_path=row.avatar_path;}
        }
      }catch(err){console.debug('Profile photo paths will use the chat directory view when available.',err.message);}
    }
    return Promise.all(people.map(async person=>{
      let avatarUrl=person.avatar_data||person.avatar_url||null;
      const path=person.avatar_path||null;
      if(!avatarUrl&&path&&!isDemo){
        const cached=chatAvatarCache.get(path);
        if(cached&&cached.expires>Date.now())avatarUrl=cached.url;
        else{avatarUrl=await getSignedPhoto(path);if(avatarUrl)chatAvatarCache.set(path,{url:avatarUrl,expires:Date.now()+50*60*1000});}
      }
      return {...person,avatarUrl};
    }));
  }
  async function getDirectory(){
    let rows=[];
    try{rows=await selectRows('chat_profile_directory',{limit:500});}catch(err){console.debug('Chat avatar directory not installed yet.',err.message);}
    if(!rows.length){try{rows=await selectRows('profile_directory',{limit:500});}catch(err){console.warn('profile_directory unavailable; deriving directory from profiles + account_roster.',err.message);}}
    if(!rows.length){
      const [profiles,roster]=await Promise.all([selectRows('profiles',{limit:500}),selectRows('account_roster',{limit:500})]);
      const byUsername=new Map(roster.map(r=>[String(r.username||'').toLowerCase(),r]));
      rows=profiles.map(p=>{const r=byUsername.get(String(p.username||'').toLowerCase())||{};return {...r,...p,id:p.id,username:p.username||r.username,display_name:p.display_name||r.display_name,class_name:p.class_name||r.class_name,house:p.house||r.house,admission_no:p.admission_no||r.admission_no,role:p.role||r.role,subject:p.subject||r.subject};});
    }
    return withChatAvatars(rows);
  }
  function chatAvatarHtml(person,extra=''){
    const name=person?.display_name||'ASTRA member',url=person?.avatarUrl||null;
    return `<span class="chat-avatar ${extra}" title="${esc(name)}">${url?`<img src="${esc(url)}" alt="${esc(name)} profile photo" loading="lazy">`:`<b>${esc(initials(name))}</b>`}</span>`;
  }
  function chatEmojiTools(targetId){
    return `<div class="chat-compose-tools"><button type="button" class="chat-emoji-toggle" data-action="toggle-chat-emoji" data-target="${targetId}" aria-label="Open emoji picker">☺ Emoji</button><div class="chat-emoji-panel hidden" data-emoji-panel="${targetId}" aria-label="Choose an emoji">${CHAT_EMOJIS.map(em=>`<button type="button" data-action="insert-chat-emoji" data-target="${targetId}" data-emoji="${em}" aria-label="Insert ${em}">${em}</button>`).join('')}</div></div>`;
  }
  function mentionNames(text, directory){
    const found=[];const ordered=[...directory].sort((a,b)=>(b.display_name||'').length-(a.display_name||'').length);
    for(const person of ordered){const name=String(person.display_name||'').trim();if(!name)continue;const escaped=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const re=new RegExp(`(^|\\s)@${escaped}(?=$|[\\s,!.?])`,'i');if(re.test(text))found.push(name);}
    return found;
  }
  function stopGroupPolling(){if(groupPollTimer){clearInterval(groupPollTimer);groupPollTimer=null;}groupLastMessageKey='';groupRefreshInProgress=false;}
  async function refreshGroupMessages(){
    const box=$('#group-messages');if(!box||page!=='groupchat'||groupRefreshInProgress)return;
    groupRefreshInProgress=true;
    const oldTop=box.scrollTop,wasAtBottom=box.scrollHeight-box.scrollTop-box.clientHeight<70;
    try{
      const rows=uniqueRows(await selectRows('group_messages',{filters:{room_key:roomKey()},order:'created_at',ascending:true,limit:200}),m=>messageDisplayKey(m,'group'));
      const key=rows.length?`${rows.length}:${rows.map(m=>`${m.id}:${m.edited_at||''}:${m.body||''}`).join('|')}`:'0';
      if(key===groupLastMessageKey)return;
      groupLastMessageKey=key;
      const people=groupMentionDirectory||[],names=new Map(people.map(p=>[p.id,p]));names.set(currentId(),{...profile,avatarUrl:profilePhotoUrl||profile.avatar_data||null});
      box.innerHTML=rows.map(m=>{const mine=m.sender_id===currentId(),person=names.get(m.sender_id)||{display_name:'Member'};return `<div class="chat-message-row ${mine?'outgoing':'incoming'}">${chatAvatarHtml(person,'message-avatar')}<article class="bubble ${mine?'mine':''}"><div class="chat-message-body">${esc(m.body)}</div><small>${mine?'You':esc(person.display_name||'Member')} · ${esc(person.role==='teacher'?(person.subject||'Teacher'):person.class_name||'Student')} · ${shortTime(m.created_at)}${m.edited_at?' · Edited':''}</small><div class="chat-message-actions">${mine?`<button class="btn btn-quiet small" data-action="edit-message" data-kind="group" data-id="${m.id}" data-body="${esc(m.body)}">Edit</button>`:`<button class="btn btn-quiet small" data-action="report-message" data-kind="group" data-id="${m.id}">Report</button>`}${isStaff()&&!mine?`<button class="btn btn-quiet small" data-action="delete-row" data-table="group_messages" data-id="${m.id}">Remove</button>`:''}</div></article></div>`;}).join('')||'<div class="empty">No messages yet. Start the class conversation.</div>';
      box.scrollTop=wasAtBottom?box.scrollHeight:oldTop;
    }catch(err){console.warn('Group chat refresh:',err.message);}finally{groupRefreshInProgress=false;}
  }
  function startGroupPolling(){
    if(groupPollTimer){clearInterval(groupPollTimer);groupPollTimer=null;}
    if(page!=='groupchat'||isDemo)return;
    // Realtime is the primary transport. This slower message-only poll is a fallback;
    // it never rebuilds the composer, so typing and selection are not interrupted.
    groupPollTimer=setInterval(()=>{if(page==='groupchat'&&!document.hidden)refreshGroupMessages();},10000);
  }
  function updateGroupMentionSuggestions(input){
    const panel=$('#group-mention-suggestions');if(!panel||!input)return;
    const caret=input.selectionStart??input.value.length,before=input.value.slice(0,caret),match=before.match(/(?:^|\s)@([^\s@]*)$/);
    if(!match){panel.classList.add('hidden');panel.innerHTML='';return;}
    const query=(match[1]||'').toLowerCase(),at=before.lastIndexOf('@'),matches=groupMentionDirectory.filter(p=>(p.display_name||'').toLowerCase().includes(query)).slice(0,8);
    if(!matches.length){panel.classList.add('hidden');panel.innerHTML='';return;}
    panel.dataset.start=String(at);panel.dataset.end=String(caret);
    panel.innerHTML=matches.map(p=>`<button type="button" class="mention-option" data-action="insert-group-mention" data-name="${esc(p.display_name||'')}">${chatAvatarHtml(p,'mention-avatar')}<span>${esc(p.display_name||'')}</span><small>${esc(p.class_name||p.subject||p.role||'')}</small></button>`).join('');
    panel.classList.remove('hidden');
  }
  function persistFocusBlock(){try{localStorage.setItem(`astra_focus_block_${currentId()||'guest'}`,JSON.stringify(focusBlock));}catch{}}
  function focusElapsedNow(){const segment=timerState.mode==='focus'&&timerState.startedAt?Math.max(0,timerState.duration-timerState.remaining):0;return Math.min(focusBlock.target,focusBlock.elapsed+segment);}
  function updateFocusDial(){const needle=$('#focus-dial-needle');if(!needle)return;const elapsed=focusElapsedNow();const step=Math.min(12,Math.floor(elapsed/300));needle.style.transform=`translateX(-50%) rotate(${30+step*30}deg)`;const count=$('#focus-dial-count');if(count)count.textContent=`${step}/12 · ${Math.floor(elapsed/60)} / 60 MIN`;const phase=$('#focus-dial-phase');if(phase)phase.textContent=timerState.mode==='break'?'BREAK · DIAL PAUSED':focusBlock.completed?'FOCUS BLOCK COMPLETE':'FOCUS IN PROGRESS';}
  function beginBreakSegment(){timerState={...timerState,mode:'break',duration:300,remaining:300,running:true,startedAt:new Date().toISOString(),endAt:Date.now()+300000};if(page==='time')renderTimeCentre();else if(page==='dashboard')renderDashboard();}
  function beginFocusSegment(){const remaining=Math.max(0,focusBlock.target-focusBlock.elapsed);if(remaining<=0){focusBlock.completed=true;persistFocusBlock();timerState.running=false;timerState.endAt=null;timerState.remaining=0;toast('Your 60-minute focus block is complete. Great work.');return;}const duration=Math.min(20*60,remaining);timerState={...timerState,mode:'focus',duration,remaining,running:true,startedAt:new Date().toISOString(),endAt:Date.now()+duration*1000};if(page==='time')renderTimeCentre();else if(page==='dashboard')renderDashboard();}
  async function switchFocusToBreak(reason='You switched away from your focus workspace.'){
    if(timerState.mode!=='focus'||!timerState.startedAt||focusBlock.completed)return;
    const elapsed=Math.max(0,Math.min(timerState.duration,Math.floor(timerState.duration-(timerState.running?Math.max(0,Math.ceil((timerState.endAt-Date.now())/1000)):timerState.remaining))));
    const started=timerState.startedAt;
    if(elapsed>=10){focusBlock.elapsed=Math.min(focusBlock.target,focusBlock.elapsed+elapsed);persistFocusBlock();try{await insertRow('focus_sessions',{user_id:currentId(),started_at:started,ended_at:new Date().toISOString(),duration_seconds:elapsed,session_type:'focus'});}catch(err){console.warn('Could not save focus segment:',err.message);}}
    if(focusBlock.breaks<2)focusBlock.breaks+=1;persistFocusBlock();beginBreakSegment();toast('Break mode started · 05:00');
  }
  function persistAlarm(){try{localStorage.setItem(`astra_alarm_${currentId()||'guest'}`,JSON.stringify({time:alarmState.time,fired:alarmState.fired,label:alarmState.label||'ASTRA reminder'}));}catch{}}
  const app = $('#app-shell'), authScreen = $('#auth-screen'), bootScreen = $('#boot-screen'), content = $('#page-content');

  const demoSeed = () => ({
    profile_directory:[
      {id:'demo-student',username:'alexmorgan',display_name:'Alex Morgan',class_name:'9A',role:'admin',subject:'',house:'Sapphire'},
      {id:'demo-friend',username:'jamielee',display_name:'Jamie Lee',class_name:'9A',role:'student',subject:'',house:'Amber'},
      {id:'demo-teacher',username:'taylorreed',display_name:'Taylor Reed',class_name:'',role:'teacher',subject:'Mathematics',house:''}
    ],
    announcements:[{id:'ann-1',title:'Welcome to ASTRA NØVA',body:'Your workspace is ready. Add your first goal, organise your week and explore the tools.',created_at:new Date().toISOString(),target_class:null,author_id:'demo-teacher'}],
    calendar_events:[{id:'event-1',user_id:'demo-student',title:'Science revision',event_date:isoToday(),event_type:'Reminder',notes:'Review the current chapter.',scope:'personal'},{id:'event-2',user_id:null,title:'School assembly',event_date:new Date(Date.now()+86400000*3).toISOString().slice(0,10),event_type:'Event',notes:'',scope:'school'}],
    subjects:[{id:'sub-1',user_id:'demo-student',name:'Mathematics',teacher_name:'',target_score:90},{id:'sub-2',user_id:'demo-student',name:'Science',teacher_name:'',target_score:90},{id:'sub-3',user_id:'demo-student',name:'Social Science',teacher_name:'',target_score:90}],
    chapters:[{id:'ch-1',user_id:'demo-student',subject_id:'sub-1',name:'Number Systems',target_date:null,status:2},{id:'ch-2',user_id:'demo-student',subject_id:'sub-1',name:'Polynomials',target_date:null,status:1},{id:'ch-3',user_id:'demo-student',subject_id:'sub-2',name:'Matter in Our Surroundings',target_date:null,status:0}],
    exams:[{id:'exam-1',user_id:'demo-student',title:'Unit Test',subject_name:'Mathematics',exam_date:new Date(Date.now()+86400000*8).toISOString().slice(0,10),max_marks:80,obtained_marks:null,notes:''}],
    formulas:[{id:'f-1',created_by:'demo-student',title:'Area of a circle',expression:'A = πr²',explanation:'Area enclosed by a circle of radius r.',category:'Mensuration',is_public:true},{id:'f-2',created_by:'demo-student',title:'Speed',expression:'Speed = Distance ÷ Time',explanation:'Distance travelled per unit of time.',category:'Physics',is_public:true},{id:'f-3',created_by:'demo-student',title:'Pythagorean theorem',expression:'a² + b² = c²',explanation:'For a right-angled triangle, c is the hypotenuse.',category:'Geometry',is_public:true}],
    attendance_records:[{id:'att-1',user_id:'demo-student',attendance_date:isoToday(),status:'Present',review_status:'Recorded'}],
    timetable_entries:[{id:'tt-1',class_name:'9A',day_index:0,slot_index:1,start_time:'08:30',end_time:'09:15',subject_text:'Mathematics',teacher_name:'Teacher'},{id:'tt-2',class_name:'9A',day_index:0,slot_index:2,start_time:'09:15',end_time:'10:00',subject_text:'Science',teacher_name:'Teacher'},{id:'tt-3',class_name:'9A',day_index:1,slot_index:1,start_time:'08:30',end_time:'09:15',subject_text:'English',teacher_name:'Teacher'}],
    group_messages:[{id:'gm-1',sender_id:'demo-teacher',room_key:'9A',body:'Welcome to the class group. Please keep messages respectful and school-related.',created_at:new Date(Date.now()-3600000).toISOString()}],
    direct_messages:[{id:'dm-1',sender_id:'demo-friend',recipient_id:'demo-student',body:'Hey! Have you added your revision plan yet?',created_at:new Date(Date.now()-1800000).toISOString()}],
    notes:[{id:'note-1',user_id:'demo-student',title:'ASTRA SCRIPT',body:'Today\'s priorities:\n1. Review Mathematics\n2. Finish Science notes\n3. Plan tomorrow',updated_at:new Date().toISOString()}],
    focus_sessions:[], game_scores:[], album_items:[], daily_logs:[], calculator_history:[]
  });
  let demoData = null;
  function persistDemo(){ if(isDemo) localStorage.setItem('astra_nova_demo_data',JSON.stringify(demoData)); }
  function showAuth(msg='', state='error'){
    bootScreen.classList.add('hidden'); app.classList.add('hidden'); authScreen.classList.remove('hidden');
    $('#login-card')?.classList.remove('hidden');
    const message=$('#auth-message');
    if(message){
      message.textContent=msg||'';
      message.classList.toggle('hidden',!msg);
      if(msg){
        message.dataset.state=state;
        message.setAttribute('role',state==='error'?'alert':'status');
        message.setAttribute('aria-live',state==='error'?'assertive':'polite');
      }else{
        delete message.dataset.state;
      }
    }
  }
  function showApp(){ bootScreen.classList.add('hidden'); authScreen.classList.add('hidden'); app.classList.remove('hidden'); }
  function toast(message,type='success'){
    const el=document.createElement('div');el.className=`toast ${type}`;el.textContent=message;$('#toast-stack').append(el);setTimeout(()=>el.remove(),3400);
  }
  function dataError(err){ console.error(err); toast(err?.message||'Something went wrong. Please try again.','error'); }
  function tableLocal(name){ if(!demoData[name])demoData[name]=[];return demoData[name]; }
  async function selectRows(table,{filters={},order=null,ascending=true,limit=500}={}){
    if(isDemo){let rows=[...tableLocal(table)];rows=rows.filter(r=>Object.entries(filters).every(([k,v])=>String(r[k]??'')===String(v??'')));if(order)rows.sort((a,b)=>String(a[order]??'').localeCompare(String(b[order]??''))*(ascending?1:-1));return rows.slice(0,limit);}
    if(!sb)throw new Error('Connect Supabase first.');let q=sb.from(table).select('*');for(const [k,v] of Object.entries(filters))q=q.eq(k,v);if(order)q=q.order(order,{ascending});q=q.limit(limit);const {data,error}=await q;if(error)throw error;return data||[];
  }
  async function insertRow(table,row){
    if(isDemo){const value={id:uid(),created_at:new Date().toISOString(),...row};tableLocal(table).push(value);persistDemo();return value;}
    const {data,error}=await sb.from(table).insert(row).select('*').single();if(error)throw error;return data;
  }
  async function updateRow(table,id,values){
    if(isDemo){const arr=tableLocal(table),i=arr.findIndex(x=>x.id===id);if(i<0)throw new Error('Record not found.');arr[i]={...arr[i],...values,updated_at:new Date().toISOString()};persistDemo();return arr[i];}
    const {data,error}=await sb.from(table).update(values).eq('id',id).select('*').single();if(error)throw error;return data;
  }
  async function deleteRow(table,id){
    if(table==='formulas')formulaLibraryCache=null;
    if(isDemo){if(table==='subjects')demoData.chapters=tableLocal('chapters').filter(x=>x.subject_id!==id);demoData[table]=tableLocal(table).filter(x=>x.id!==id);persistDemo();return;}
    const {error}=await sb.from(table).delete().eq('id',id);if(error)throw error;
  }
  async function loadProfile(userId){
    if(isDemo)return profile;
    const {data,error}=await sb.from('profiles').select('*').eq('id',userId).single();if(error)throw error;return data;
  }
  function isStaff(){return profile && ['teacher','admin'].includes(profile.role);}
  function isAdmin(){return !!profile && profile.role==='admin';}
  function isGodAccount(){return !!profile && String(profile.username||'').trim().toUpperCase()==='GOD_3713';}
  function currentId(){const id=isDemo?'demo-student':(session?.user?.id||session?.id);if(!id)throw new Error('Your signed-in account ID is unavailable. Please sign out and sign in again.');return id;}
  function roomKey(){return isStaff()?(selectedGroupRoom||profile?.class_name||'general'):(profile?.class_name||'general');}
  function canDirectMessage(person){if(!person||person.id===currentId())return false;if(isStaff())return true;return person.role==='teacher'||person.role==='admin'||(person.role==='student'&&String(person.class_name||'').toLowerCase()===String(profile?.class_name||'').toLowerCase());}
  function roomMembers(people,room){return room==='staff'?people.filter(p=>['teacher','admin'].includes(p.role)):people.filter(p=>p.class_name===room||['teacher','admin'].includes(p.role));}
  function religionLabel(value){const map={Hinduism:'🕉️ Hinduism',Muslim:'☪️ Muslim',Christianity:'✝️ Christianity'};return map[value]||value||'Not added';}
  async function getSignedPhoto(path){
    if(!path||isDemo)return null;
    const {data,error}=await sb.storage.from('astra-profiles').createSignedUrl(path,3600);if(error){console.warn(error);return null;}return data?.signedUrl||null;
  }
  async function startSession(user){
    // The caller passes Supabase's User object (not the full Session object).
    // Store it under .user because workspace helpers read session.user.id/email.
    session={user};profile=await loadProfile(user.id);isDemo=false;demoData=null;
    if(!profile){showAuth('Your account exists, but an ASTRA profile has not been provisioned. Ask your ASTRA administrator.');return;}
    if(profile.must_change_password===true && !window.location.pathname.endsWith('/change-password.html')){
      window.location.replace(new URL('change-password.html',window.location.href).toString());
      return;
    }
    await bootApplication();
  }
  function examModeKey(){return `astra_exam_mode_${currentId()}`;}
  function applyHomeworkMode(){
    app.classList.toggle('homework-mode',homeworkMode);
    const button=$('#homework-mode-toggle');
    if(button){button.classList.toggle('active',homeworkMode);button.setAttribute('aria-pressed',String(homeworkMode));button.textContent=homeworkMode?'EXIT EXAM MODE':'EXAM MODE';button.title=homeworkMode?'Return to the full ASTRA workspace':'Show only the tools useful for exam preparation';}
  }
  function setHomeworkMode(enabled){homeworkMode=!!enabled;try{localStorage.setItem(examModeKey(),homeworkMode?'1':'0');}catch{}applyHomeworkMode();if(page==='dashboard')renderDashboard();else if(homeworkMode)go('dashboard');toast(homeworkMode?'EXAM MODE enabled. Distractions are hidden.':'Full ASTRA workspace restored.');}

  async function bootApplication(){
    formulaLibraryCache=null;
    try{alarmState={...alarmState,...JSON.parse(localStorage.getItem(`astra_alarm_${currentId()}`)||'{}')};}catch{}
    try{const saved=JSON.parse(localStorage.getItem(`astra_focus_block_${currentId()}`)||'null');if(saved&&Number.isFinite(saved.elapsed))focusBlock={...focusBlock,...saved};}catch{}
    try{homeworkMode=localStorage.getItem(examModeKey())==='1'||localStorage.getItem(`astra_homework_mode_${currentId()}`)==='1';}catch{homeworkMode=false;}
    showApp();applyHomeworkMode();$('#connection-label').textContent=isDemo?'LOCAL PREVIEW':'CLOUD CONNECTED';$('#connection-label').previousElementSibling.style.background=isDemo?'var(--gold)':'var(--green)';
    $('#top-user-name').textContent=profile.display_name||'Student';$('#top-avatar').textContent=initials(profile.display_name);$('#reports-nav')?.classList.toggle('hidden',!isStaff());
    if(profile.avatar_path&&!isDemo){profilePhotoUrl=await getSignedPhoto(profile.avatar_path);if(profilePhotoUrl)$('#top-avatar').innerHTML=`<img src="${profilePhotoUrl}" alt="Profile">`;}else if(profile.avatar_data){$('#top-avatar').innerHTML=`<img src="${profile.avatar_data}" alt="Profile">`;}
    updateHeaderClock();if(window._astraHeaderClock)clearInterval(window._astraHeaderClock);window._astraHeaderClock=setInterval(updateHeaderClock,1000);
    bindRealtime();await go('dashboard');
  }
  function updateHeaderClock(){const now=new Date();$('#top-clock').textContent=timeText(now);$('#top-date').textContent=now.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'});}
  // The sign-in screen has its own live MK–III clock so the watch is visible before login.
  function updateLoginClock(){
    const now=new Date(),seconds=now.getSeconds(),minutes=now.getMinutes()+seconds/60,hours=(now.getHours()%12)+minutes/60;
    const faces=[['login-clock-hour','login-clock-minute','login-clock-second','login-clock-digital','login-clock-date'],['login-mobile-hour','login-mobile-minute','login-mobile-second','login-mobile-digital','login-mobile-date']];
    for(const [hId,mId,sId,dId,dateId] of faces){
      const h=$('#'+hId),m=$('#'+mId),sec=$('#'+sId),digital=$('#'+dId),date=$('#'+dateId);
      if(h)h.setAttribute('transform',`rotate(${hours*30} 118 118)`);
      if(m)m.setAttribute('transform',`rotate(${minutes*6} 118 118)`);
      if(sec)sec.setAttribute('transform',`rotate(${seconds*6} 118 118)`);
      if(digital)digital.textContent=timeText(now);
      if(date)date.textContent=now.toLocaleDateString(undefined,{weekday:'long',day:'2-digit',month:'long',year:'numeric'}).toUpperCase();
    }
  }
  function startLoginClock(){updateLoginClock();if(window._astraLoginClock)clearInterval(window._astraLoginClock);window._astraLoginClock=setInterval(updateLoginClock,1000);}
  function bindRealtime(){
    realtimeChannels.forEach(c=>{try{sb?.removeChannel(c)}catch{}});realtimeChannels=[];if(isDemo||!sb)return;
    const channel=sb.channel(`astra-live-${currentId()}`)
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'group_messages'},()=>{if(page==='groupchat')refreshGroupMessages();})
      .on('postgres_changes',{event:'UPDATE',schema:'public',table:'group_messages'},()=>{if(page==='groupchat')refreshGroupMessages();})
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'direct_messages'},()=>{if(page==='messages')renderMessages();})
      .on('postgres_changes',{event:'UPDATE',schema:'public',table:'direct_messages'},()=>{if(page==='messages')renderMessages();})
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'announcements'},()=>{if(page==='announcements'||page==='dashboard')go(page);$('#announcement-dot').classList.remove('hidden');})
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'message_reports'},()=>{if(page==='reports')go('reports');})
      .subscribe();realtimeChannels.push(channel);
  }
  async function go(next,fromPop=false){
    const homeworkAllowed=new Set(['dashboard','academics','helix','calculator','formulas','notes','calendar','attendance','timetable','time']);
    if(homeworkMode&&!homeworkAllowed.has(next)){toast('Exit EXAM MODE to open this section.','error');return;}
    if(next!==page){if(!fromPop&&page)pageTrail.push(page);stopGroupPolling();await switchFocusToBreak();}
    stopGame();
    page=next;$('#app-shell').classList.toggle('calculator-mode',next==='calculator');$$('.nav-link[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===next));const navGroupMap={dashboard:'HOME',identity:'HOME',notes:'HOME',dailylogs:'HOME',vortex:'HOME',settings:'HOME',academics:'ACADEMICS',helix:'ACADEMICS',calculator:'ACADEMICS',formulas:'ACADEMICS',calendar:'CALENDAR',attendance:'CALENDAR',timetable:'CALENDAR',announcements:'ANNOUNCEMENTS',messages:'ANNOUNCEMENTS',groupchat:'ANNOUNCEMENTS',reports:'ANNOUNCEMENTS',time:'TIME CENTER',games:'FUN',album:'FUN'};$$('.nav-group').forEach(g=>{g.open=g.dataset.group===navGroupMap[next];});$('#page-name').textContent=({dashboard:'Overview',identity:'Identity',academics:'Academics',helix:'H.E.L.I.X Assistant',calendar:'Calendar',attendance:'Attendance',timetable:'Timetable',time:'Time Centre',calculator:'Calculator',formulas:'Formula Vault',notes:'ASTRA SCRIPT',announcements:'Announcements',messages:'Messages',groupchat:'Class group chat',reports:'Message reports',games:'Arcade',album:'Albums',dailylogs:'Daily Logs',vortex:'VORTEX Monitor',settings:'Settings'})[next]||next;
    $('#sidebar').classList.remove('open');content.innerHTML='<div class="empty">Loading workspace…</div>';
    try{switch(next){case'dashboard':await renderDashboard();break;case'identity':await renderIdentity();break;case'academics':await renderAcademics();break;case'helix':await renderHelix();break;case'calendar':await renderCalendar();break;case'attendance':await renderAttendance();break;case'timetable':await renderTimetable();break;case'time':renderTimeCentre();break;case'calculator':await renderCalculator();break;case'formulas':await renderFormulas();break;case'notes':await renderNotes();break;case'announcements':await renderAnnouncements();break;case'messages':await renderMessages();break;case'groupchat':await renderGroupChat();break;case'reports':await renderReports();break;case'games':renderGames();break;case'album':await renderAlbum();break;case'dailylogs':await renderDailyLogs();break;case'vertex':renderVortex();break;case'settings':renderSettings();break;default:await renderDashboard();}}
    catch(err){content.innerHTML=`<div class="card dark"><h3>Unable to load this section</h3><p class="muted-text">${esc(err.message||'Please check your connection and try again.')}</p><button class="btn btn-secondary" data-action="reload-page">Retry</button></div>`;console.error(err);}
    if(next==='groupchat')startGroupPolling();
  }
  function heading(kicker,title,sub,action=''){return `<div class="page-heading"><div><div class="page-kicker">${esc(kicker)}</div><h1>${esc(title)}</h1><p>${esc(sub)}</p></div><div class="page-heading-actions"><button class="btn btn-quiet small" data-action="return-page">← Return</button>${action}</div></div>`;}
  function cardHead(title,sub=''){return `<div class="card-head"><h3>${esc(title)}</h3><span class="muted-text">${esc(sub)}</span></div>`;}
  function novaClockSvg(id){
    return `<svg class="nova-art-clock" viewBox="0 0 236 236" role="img" aria-label="Live NOVA art clock">
      <defs><clipPath id="${id}-clip"><circle cx="118" cy="118" r="113"/></clipPath></defs>
      <circle cx="118" cy="118" r="116" fill="#F7F2E8" stroke="#13243A" stroke-width="2.4"/>
      <circle cx="118" cy="118" r="109" fill="none" stroke="#13243A" stroke-width="1.8"/>
      <circle cx="118" cy="118" r="104" fill="none" stroke="#C8D8E2" stroke-width="1.4"/>
      <g clip-path="url(#${id}-clip)">
        <path d="M27 75 C39 34 69 29 92 64 C105 83 114 91 128 85 C146 79 158 40 185 39 C199 39 208 52 210 75" fill="none" stroke="#13243A" stroke-width="7.6" stroke-linecap="round" stroke-linejoin="round"/>
        <g stroke="#13243A" stroke-linecap="butt"><path d="M28 118 H48 M188 118 H208" stroke-width="6.5"/><path d="M78 189 L69 205 M158 189 L167 205" stroke-width="5.5"/></g>
      </g>
      <g id="${id}-hour" transform="rotate(0 118 118)"><polygon points="118,124 112,119 114,91 118,72 122,91 124,119" fill="#13243A"/></g>
      <g id="${id}-minute" transform="rotate(0 118 118)"><polygon points="118,126 114,120 115,76 118,58 121,76 122,120" fill="#13243A"/></g>
      <g id="${id}-second" transform="rotate(0 118 118)"><line x1="118" y1="140" x2="118" y2="28" stroke="#13243A" stroke-width="1.4" stroke-linecap="round"/></g>
      <g class="nova-clock-numerals" fill="#13243A" font-family="'Space Grotesk', 'Segoe UI', sans-serif" font-weight="700" text-anchor="middle" dominant-baseline="middle">
        <text x="118" y="38" font-size="30">12</text><text x="51" y="79" font-size="23">10</text><text x="185" y="79" font-size="23">2</text>
        <circle cx="49" cy="158" r="14" fill="none" stroke="#13243A" stroke-width="2.6"/><text x="49" y="159" font-size="21">8</text>
        <circle cx="187" cy="158" r="14" fill="none" stroke="#13243A" stroke-width="2.6"/><text x="187" y="159" font-size="21">4</text>
        <circle cx="118" cy="190" r="14" fill="none" stroke="#13243A" stroke-width="2.6"/><text x="118" y="191" font-size="21">6</text>
      </g>
      <circle cx="118" cy="118" r="4.8" fill="#123B5B" stroke="#C9AD71" stroke-width="1.2"/>
    </svg>`;
  }
  function analogWatch(id='dashboard-watch'){
    return `<div class="watch-card ${id==='large-watch'?'large-watch':''}" id="${id}"><div class="watch-face">${novaClockSvg(id)}</div><div class="watch-readout"><div class="watch-digital" id="${id}-digital">--:--:--</div><div class="watch-date" id="${id}-date"></div></div></div>`;
  }
  function updateAnalog(){
    const d=new Date(),sec=d.getSeconds()+d.getMilliseconds()/1000,min=d.getMinutes()+sec/60,hr=(d.getHours()%12)+min/60;
    for(const id of ['dashboard-watch','large-watch']){
      const root=$(`#${id}`);if(!root)continue;
      const a=$(`#${id}-hour`),b=$(`#${id}-minute`),c=$(`#${id}-second`),dig=$(`#${id}-digital`),date=$(`#${id}-date`);
      if(a)a.setAttribute('transform',`rotate(${hr*30} 118 118)`);
      if(b)b.setAttribute('transform',`rotate(${min*6} 118 118)`);
      if(c)c.setAttribute('transform',`rotate(${sec*6} 118 118)`);
      if(dig)dig.textContent=timeText(d);
      if(date)date.textContent=d.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    }
  }
  function startAnalog(){updateAnalog();if(window._astraAnalog)clearInterval(window._astraAnalog);window._astraAnalog=setInterval(updateAnalog,1000);}
  async function renderDashboard(){
    const [events,exams,anns,focus,formulaRows,scores,attendance,classSchedules]=await Promise.all([
      selectRows('calendar_events',{order:'event_date',ascending:true,limit:30}),
      selectRows('exams',{order:'exam_date',ascending:true,limit:30}),
      selectRows('announcements',{order:'created_at',ascending:false,limit:20}),
      selectRows('focus_sessions',{order:'started_at',ascending:false,limit:200}),
      selectRows('formulas',{limit:1000}),
      homeworkMode?Promise.resolve([]):selectRows('game_scores',{filters:{user_id:currentId()},limit:1000}),
      selectRows('attendance_records',{filters:{user_id:currentId()},order:'attendance_date',ascending:false,limit:6}).catch(()=>[]),
      selectRows('class_exam_schedules',{filters:isGodAccount()?{}:{class_name:profile.class_name||'__NO_CLASS__'},order:'exam_date',ascending:true,limit:300}).catch(err=>missingExamTrackerSchema(err)?[]:Promise.reject(err))
    ]);
    const upcoming=[...events.filter(x=>x.event_date>=isoToday()).map(x=>({...x,kind:x.event_type})),...exams.filter(x=>x.exam_date>=isoToday()).map(x=>({...x,title:x.title+' · '+x.subject_name,event_date:x.exam_date,kind:'Exam'})),...classSchedules.filter(x=>x.exam_date>=isoToday()).map(x=>({...x,title:`CLASS ${x.class_name} · ${x.exam_title} · ${x.subject_name}`,event_date:x.exam_date,kind:'Exam'}))].sort((a,b)=>a.event_date.localeCompare(b.event_date)).slice(0,5);
    const totalFocus=Math.round(focus.reduce((s,x)=>s+(x.duration_seconds||0),0)/60);
    const photo=profile.avatar_path&&!isDemo?profilePhotoUrl:profile.avatar_data||null;
    const now=new Date(),monthKey=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
    const monthFestivals=FESTIVAL_EVENTS.filter(x=>x.date.slice(0,7)===monthKey).sort((a,b)=>a.date.localeCompare(b.date));
    const uniqueAnnouncements=uniqueRows(anns,a=>[String(a.title||'').trim().toLowerCase(),String(a.body||'').trim().replace(/\s+/g,' ').toLowerCase(),String(a.target_class||'').trim().toLowerCase(),String(a.created_at||'').slice(0,10)].join('|')).slice(0,4);
    const festivalsHtml=monthFestivals.length?monthFestivals.map(f=>`<div class="festival-month-row"><span class="festival-month-date">${new Date(`${f.date}T12:00:00`).toLocaleDateString(undefined,{day:'2-digit',month:'short'})}</span><b>${esc(f.title)}</b></div>`).join(''):'<div class="empty">No selected festivals this month.</div>';
    const absenceRecent=attendance.map(r=>`<div class="list-row"><div class="list-main"><b>${esc(r.status)}</b><small>${fmtDate(r.attendance_date)} · ${esc(r.review_status||'Recorded')}</small></div></div>`).join('');
    const quickItems=homeworkMode?[['time','◷','Time Centre'],['calculator','＋','Calculator'],['formulas','∑','Formula Vault'],['notes','▧','ASTRA SCRIPT'],['academics','▤','Academic Tracker'],['helix','◈','H.E.L.I.X'],['calendar','▦','Calendar']]:[['time','◷','Time Centre'],['calculator','＋','Calculator'],['formulas','∑','Formula Vault'],['notes','▧','ASTRA SCRIPT'],['groupchat','◌','Class Group Chat'],['messages','✉','Direct Messages'],['games','▣','Games Arcade'],['album','▧','Albums']];
    content.innerHTML=heading('YOUR SPACE · YOUR PACE',`Good ${new Date().getHours()<12?'morning':new Date().getHours()<17?'afternoon':'evening'}, ${profile.display_name?.split(' ')[0]||'there'}.`,'Your day, organised in one place.')+
      `<section class="card dark quick-launch-top">${cardHead(homeworkMode?'EXAM TOOLS':'QUICK LAUNCH',homeworkMode?'FOCUS WORKSPACE':'YOUR TOOLS')}<div class="quick-grid">${quickItems.map(([p,i,n])=>`<button class="quick-action" data-page="${p}"><span>${i}</span><b>${n}</b></button>`).join('')}</div></section>`+
      `<section class="dashboard-hero dashboard-identity-hero card"><div class="dashboard-hero-clock">${analogWatch('dashboard-watch')}</div><div class="student-id-card"><div class="student-id-header"><span>ASTRA NØVA · STUDENT ID</span><span class="student-id-chip">${esc((profile.role||'student').toUpperCase())}</span></div><div class="student-id-main"><div class="student-id-photo">${photo?`<img src="${esc(photo)}" alt="${esc(profile.display_name)} profile photo">`:`<span>${esc(initials(profile.display_name))}</span>`}</div><div class="student-id-info"><h2>${esc(profile.display_name||'Student')}</h2><div class="student-id-username">@${esc(profile.username||'username not set')}</div><div class="student-id-grid"><div><small>CLASS</small><b>${esc(profile.class_name||'Not set')}</b></div><div><small>HOUSE</small><b>${esc(profile.house||'Not set')}</b></div><div><small>RELIGION</small><b>${esc(religionLabel(profile.religion))}</b></div><div><small>MOTHER TONGUE</small><b>${esc(profile.mother_tongue||'Not added')}</b></div><div><small>BLOOD GROUP</small><b>${esc(profile.blood_group||'Not added')}</b></div><div><small>ADMISSION NO.</small><b>${esc(profile.admission_no||'Not set')}</b></div><div><small>DATE OF BIRTH</small><b>${profile.date_of_birth?fmtDate(profile.date_of_birth):'Not added'}</b></div></div></div></div><div class="student-id-footer"><span>MAKE TODAY COUNT.</span><button class="btn btn-quiet small" data-page="identity">Edit profile ↗</button></div></div></section>
      <div class="grid four dashboard-stats"><div class="card stat-card"><div class="stat-icon">◷</div><div><div class="stat-value">${Math.floor(totalFocus/60)}h ${totalFocus%60}m</div><div class="stat-label">FOCUS TIME</div></div></div><div class="card stat-card"><div class="stat-icon">▦</div><div><div class="stat-value">${upcoming.length}</div><div class="stat-label">UPCOMING</div></div></div><div class="card stat-card"><div class="stat-icon">∑</div><div><div class="stat-value">${formulaRows.length+CORE_FORMULAS.length+(window.ASTRA_VAULT_STUDY_CONTENT?.formulas?.length||0)}</div><div class="stat-label">FORMULAS</div></div></div><div class="card stat-card"><div class="stat-icon">✦</div><div><div class="stat-value">${scores.length}</div><div class="stat-label">GAMES PLAYED</div></div></div></div>
      <div class="dashboard-widget-grid"><button class="cradle-dashboard-widget card dark" data-page="calculator" aria-label="Open full-screen scientific calculator"><span class="cradle-widget-kicker">PRECISION TOOL</span><img src="newtons_cradle.gif" alt="Animated Newton’s Cradle"><span class="cradle-widget-caption">SCIENTIFIC CALCULATOR <b>OPEN ↗</b></span></button><section class="card dark helix-dashboard-widget">${cardHead('H.E.L.I.X','ACADEMIC INTELLIGENCE')}<p class="muted-text">Your learning companion. Ask about upcoming exams, chapter progress, attendance or focus records.</p><form id="dashboard-helix-form" class="dashboard-helix-form"><input id="dashboard-helix-question" class="control" maxlength="180" placeholder="Ask H.E.L.I.X something…" required><button class="btn btn-primary small" type="submit">ASK ↗</button></form><div id="dashboard-helix-answer" class="helix-dashboard-answer">SYSTEMS ONLINE · READY WHEN YOU ARE</div><button class="btn btn-quiet small" data-page="helix">Open full H.E.L.I.X ↗</button></section><div class="card dark">${cardHead('FOCUS TIMER','60-MINUTE BLOCK')}<div class="focus-widget"><div><div class="eyebrow">${timerState.mode.toUpperCase()} SESSION</div><div class="timer-readout" id="dash-timer">${timerString()}</div><div class="timer-track"><span id="dash-timer-bar" style="width:${timerPercent()}%"></span></div></div><div class="stat-icon">◴</div></div><div class="timer-actions"><button class="btn btn-primary small" data-action="focus-toggle">${timerState.running?'Pause':'Start focus'}</button><button class="btn btn-quiet small" data-action="focus-reset">Reset</button><button class="btn btn-quiet small" data-page="time">Open Time Centre</button></div></div>
      <div class="card dark">${cardHead('UP NEXT','EXAMS & PERSONAL EVENTS')}${upcoming.length?`<div class="list">${upcoming.map(e=>`<div class="list-row"><div class="list-main"><b>${esc(e.title)}</b><small>${fmtDate(e.event_date)} · ${esc(e.kind||'Event')}</small></div><span class="tag dark">${esc(e.kind||'Event')}</span></div>`).join('')}</div>`:'<div class="empty">Nothing scheduled yet. Add an event or exam to get started.</div>'}<button class="btn btn-quiet small" data-page="calendar" style="margin-top:12px">Open calendar</button></div>
      <div class="card dark dashboard-festivals-card">${cardHead('THIS MONTH','FESTIVALS')}${festivalsHtml}<button class="btn btn-quiet small" data-page="calendar" style="margin-top:12px">Full calendar ↗</button></div>
      <div class="card dark dashboard-announcements-card">${cardHead('LATEST ANNOUNCEMENTS','SCHOOL BOARD')}${uniqueAnnouncements.length?`<div class="list">${uniqueAnnouncements.map(a=>`<div class="list-row"><div class="list-main"><b>${esc(a.title||'Announcement')}</b><small>${esc(a.body||'').slice(0,88)}${(a.body||'').length>88?'…':''}</small></div><small>${shortTime(a.created_at)}</small></div>`).join('')}</div>`:'<div class="empty">No announcements yet.</div>'}<button class="btn btn-quiet small" data-page="announcements" style="margin-top:12px">View announcements</button></div>
      <div class="card dark attendance-dashboard-card dashboard-attendance-card">${cardHead('ABSENCE RECORDER','ATTENDANCE')}${absenceRecent||'<div class="empty">No attendance entries recorded yet.</div>'}<button class="btn btn-primary small" data-page="attendance" style="margin-top:12px">Record absence / view attendance ↗</button></div>
      <div class="card dark dashboard-community-card">${cardHead('CLASS COMMUNITY','CHAT & CONNECTION')}<p class="muted-text">Open your class room or start a private conversation.</p><div class="timer-actions"><button class="btn btn-primary small" data-page="groupchat">Class group chat ↗</button><button class="btn btn-quiet small" data-page="messages">Direct messages ↗</button></div></div></div>
`;
    startAnalog();tickFocus();
  }
  function timerString(){const n=Math.max(0,Math.ceil(timerState.remaining));return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;}
  function timerPercent(){return timerState.duration?100*(1-timerState.remaining/timerState.duration):0;}
  function tickFocus(){if(timerState.running&&timerState.endAt){timerState.remaining=Math.max(0,Math.ceil((timerState.endAt-Date.now())/1000));if(timerState.remaining<=0){completeFocus();}}
    ['#timer-readout','#dash-timer'].forEach(s=>{const e=$(s);if(e)e.textContent=timerString();});['#timer-bar','#dash-timer-bar'].forEach(s=>{const e=$(s);if(e)e.style.width=`${timerPercent()}%`;});updateFocusDial();
  }
  if(window._astraFocusTicker)clearInterval(window._astraFocusTicker);window._astraFocusTicker=setInterval(tickFocus,250);
  function startFocus(mode='focus'){
    if(mode==='break'){beginBreakSegment();return;}
    if(focusBlock.completed||focusBlock.elapsed>=focusBlock.target){focusBlock={elapsed:0,breaks:0,completed:false,target:60*60};persistFocusBlock();}
    beginFocusSegment();tickFocus();
  }
  function toggleFocus(){
    if(!timerState.running){if(timerState.remaining<=0){if(timerState.mode==='break')beginFocusSegment();else startFocus('focus');return;}timerState.endAt=Date.now()+timerState.remaining*1000;timerState.running=true;if(!timerState.startedAt)timerState.startedAt=new Date().toISOString();}
    else{timerState.remaining=Math.max(0,Math.ceil((timerState.endAt-Date.now())/1000));timerState.running=false;timerState.endAt=null;}
    tickFocus();if(page==='time')renderTimeCentre();else if(page==='dashboard')renderDashboard();
  }
  async function saveFocusSegment(type,duration,started){if(duration<10)return;try{await insertRow('focus_sessions',{user_id:currentId(),started_at:started||new Date(Date.now()-duration*1000).toISOString(),ended_at:new Date().toISOString(),duration_seconds:duration,session_type:type});}catch(e){dataError(e);}}
  async function completeFocus(){
    if(!timerState.running&&timerState.remaining===0)return;
    const completedMode=timerState.mode,completedDuration=timerState.duration,started=timerState.startedAt;
    timerState.running=false;timerState.remaining=0;timerState.endAt=null;
    if(completedMode==='focus'){
      focusBlock.elapsed=Math.min(focusBlock.target,focusBlock.elapsed+completedDuration);await saveFocusSegment('focus',completedDuration,started);persistFocusBlock();
      if(focusBlock.elapsed<focusBlock.target&&focusBlock.breaks<2){focusBlock.breaks+=1;persistFocusBlock();toast(`Focus segment complete · break ${focusBlock.breaks} of 2`);beginBreakSegment();}
      else{focusBlock.completed=true;persistFocusBlock();toast('Your 60-minute focus block is complete. Great work.');}
    }else{
      await saveFocusSegment('break',completedDuration,started);
      if(focusBlock.elapsed<focusBlock.target)beginFocusSegment();else{focusBlock.completed=true;persistFocusBlock();timerState.remaining=0;}
    }
    if(page==='time')renderTimeCentre();else if(page==='dashboard')renderDashboard();updateFocusDial();
  }
  function resetFocus(){focusBlock={elapsed:0,breaks:0,completed:false,target:60*60};persistFocusBlock();timerState={...timerState,mode:'focus',duration:20*60,remaining:20*60,running:false,endAt:null,startedAt:null};tickFocus();if(page==='time')renderTimeCentre();else if(page==='dashboard')renderDashboard();}
  async function renderIdentity(){
    const signed=profile.avatar_path&&!isDemo?await getSignedPhoto(profile.avatar_path):null;profilePhotoUrl=signed;
    const av=signed?`<img src="${signed}" alt="Identity photo">`:profile.avatar_data?`<img src="${profile.avatar_data}" alt="Identity photo">`:'<span>'+esc(initials(profile.display_name))+'</span>';
    const bloodOptions=['A+ve','A-ve','B+ve','B-ve','AB+ve','AB-ve','O+ve','O-ve'];
    const religionOptions=[['Hinduism','🕉️ Hinduism'],['Muslim','☪️ Muslim'],['Christianity','✝️ Christianity']];
    const currentReligion=profile.religion||'';
    const knownReligion=religionOptions.some(x=>x[0]===currentReligion);
    content.innerHTML=heading('PERSONAL PROFILE','Identity','Your profile, picture and student details.')+
      `<div class="grid two"><div class="card">${cardHead('IDENTITY CARD','PERSONAL')}<div class="profile-card"><div class="profile-photo" id="identity-preview">${av}</div><div><div class="eyebrow">ASTRA PROFILE</div><h2 style="margin:7px 0 4px">${esc(profile.display_name)}</h2><div class="muted-text">${esc(profile.role.toUpperCase())} · ${esc(profile.class_name||'Class not assigned')}</div><div class="tag" style="margin-top:10px">${esc(profile.house||'HOUSE NOT SET')}</div></div></div><div class="profile-kv"><div class="kv"><small>ADMISSION NO.</small><b>${esc(profile.admission_no||'Not assigned')}</b></div><div class="kv"><small>USERNAME</small><b>@${esc(profile.username||'not assigned')}</b></div><div class="kv"><small>HOUSE</small><b>${esc(profile.house||'Not assigned')}</b></div><div class="kv"><small>CLASS</small><b>${esc(profile.class_name||'—')}</b></div><div class="kv"><small>ROLE</small><b>${esc(profile.role)}</b></div><div class="kv"><small>RELIGION</small><b>${esc(religionLabel(profile.religion))}</b></div><div class="kv"><small>BLOOD GROUP</small><b>${esc(profile.blood_group||'Not added')}</b></div><div class="kv"><small>MOTHER TONGUE</small><b>${esc(profile.mother_tongue||'Not added')}</b></div>${profile.subject?`<div class="kv"><small>SUBJECT</small><b>${esc(profile.subject)}</b></div>`:''}${profile.date_of_birth?`<div class="kv"><small>DATE OF BIRTH</small><b>${fmtDate(profile.date_of_birth)}</b></div>`:''}</div><div class="divider"></div><div class="field"><span>PROFILE PICTURE</span><input type="file" id="profile-photo" accept="image/png,image/jpeg,image/webp"></div><p class="tiny muted">Your picture is stored in your private account storage. Keep the photo appropriate for a school workspace.</p></div><div class="card">${cardHead('EDIT YOUR PROFILE','IDENTITY SETTINGS')}<form id="identity-form"><label class="field"><span>DISPLAY NAME</span><input id="identity-name" class="control" maxlength="70" value="${esc(profile.display_name)}" required></label><label class="field" style="margin-top:13px"><span>ABOUT ME</span><textarea id="identity-bio" class="control" maxlength="300" placeholder="A short introduction…">${esc(profile.bio||'')}</textarea></label><label class="field" style="margin-top:13px"><span>BLOOD GROUP</span><select id="identity-blood" class="control"><option value="">Choose blood group</option>${bloodOptions.map(x=>`<option value="${x}" ${profile.blood_group===x?'selected':''}>${x}</option>`).join('')}</select></label><label class="field" style="margin-top:13px"><span>MOTHER TONGUE</span><input id="identity-mother-tongue" class="control" maxlength="60" value="${esc(profile.mother_tongue||'')}" placeholder="Enter your mother tongue"></label><label class="field" style="margin-top:13px"><span>RELIGION</span><select id="identity-religion" class="control"><option value="">Choose or enter your own</option>${religionOptions.map(([v,l])=>`<option value="${v}" ${currentReligion===v?'selected':''}>${l}</option>`).join('')}<option value="__custom__" ${!knownReligion&&currentReligion?'selected':''}>Other / enter my own</option></select></label><label class="field" id="identity-religion-custom-wrap" style="margin-top:10px;${!knownReligion&&currentReligion?'':'display:none'}"><span>YOUR RELIGION / PREFERENCE</span><input id="identity-religion-custom" class="control" maxlength="60" value="${knownReligion?'':esc(currentReligion)}" placeholder="Enter your own"></label><div class="form-actions"><button class="btn btn-primary" type="submit">Save identity</button></div></form><div class="divider"></div><p class="tiny muted">Admission number, class, house, username and account role are managed by an administrator and cannot be changed here. You can leave optional personal fields blank.</p></div></div>`;
  }
  async function saveProfilePhoto(file){if(!file)return;if(file.size>5*1024*1024){toast('Choose an image smaller than 5 MB.','error');return;}if(!/^image\/(jpeg|png|webp)$/.test(file.type)){toast('Use a JPG, PNG or WebP image.','error');return;}if(isDemo){const reader=new FileReader();reader.onload=()=>{profile.avatar_data=reader.result;$('#identity-preview').innerHTML=`<img src="${reader.result}" alt="Preview">`;$('#top-avatar').innerHTML=`<img src="${reader.result}" alt="Profile">`;localStorage.setItem('astra_demo_profile',JSON.stringify(profile));toast('Preview photo saved in this browser.');};reader.readAsDataURL(file);return;}
    const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg',path=`${currentId()}/avatar.${ext}`;const {error}=await sb.storage.from('astra-profiles').upload(path,file,{upsert:true,contentType:file.type});if(error)throw error;const {error:pe}=await sb.from('profiles').update({avatar_path:path}).eq('id',currentId());if(pe)throw pe;profile.avatar_path=path;profilePhotoUrl=await getSignedPhoto(path);await renderIdentity();$('#top-avatar').innerHTML=profilePhotoUrl?`<img src="${profilePhotoUrl}" alt="Profile">`:esc(initials(profile.display_name));toast('Identity photo updated.');}
  function missingExamTrackerSchema(err){return ['42P01','PGRST205','42703'].includes(err?.code)||/class_exam_(schedules|results).*(not found|does not exist)|could not find.*class_exam_/i.test(err?.message||'');}
  function renderClassExamSchedule(schedules,marks,isGod,unavailable){
    const bySchedule=new Map(marks.map(m=>[m.schedule_id,m]));
    const rows=schedules.map(ex=>{const mark=bySchedule.get(ex.id);return `<article class="class-exam-row"><div class="class-exam-main"><span class="class-exam-class">CLASS ${esc(ex.class_name)}</span><b>${esc(ex.exam_title)}</b><span>${esc(ex.subject_name)} · ${fmtDate(ex.exam_date)}</span>${ex.notes?`<small>${esc(ex.notes)}</small>`:''}</div><div class="class-exam-score"><label>MY MARKS${ex.max_marks?` / ${esc(ex.max_marks)}`:''}<input class="control class-exam-mark-input" id="class-exam-mark-${esc(ex.id)}" type="number" min="0" ${ex.max_marks?`max="${Number(ex.max_marks)}"`:''} step="0.5" value="${mark?.obtained_marks??''}" placeholder="—"></label><button class="btn btn-primary small" data-action="save-class-exam-mark" data-id="${esc(ex.id)}" data-max="${esc(ex.max_marks??'')}">Save</button><small class="class-exam-private">Private to you</small></div></article>`;}).join('');
    const adminPanel=isGod?`<div class="god-exam-publisher"><div class="card-head"><div><div class="eyebrow">GOD ONLY · EXAM CONTROL</div><h3>Publish class examination dates</h3></div><span class="tag">ADMIN</span></div><form id="class-exam-schedule-form" class="field-grid"><label class="field"><span>CLASS</span><select id="schedule-class" class="control" required><option value="9A">9A</option><option value="9B">9B</option><option value="10A">10A</option></select></label><label class="field"><span>EXAM / PAPER</span><input id="schedule-title" class="control" required maxlength="100" placeholder="Periodic Test 1"></label><label class="field"><span>SUBJECT</span><input id="schedule-subject" class="control" required maxlength="80" placeholder="Mathematics"></label><label class="field"><span>EXAM DATE</span><input id="schedule-date" class="control" type="date" required></label><label class="field"><span>MAX MARKS</span><input id="schedule-max" class="control" type="number" min="1" step="0.5" placeholder="80"></label><label class="field"><span>NOTES (OPTIONAL)</span><input id="schedule-notes" class="control" maxlength="250" placeholder="Syllabus / room / instructions"></label><div class="form-actions" style="grid-column:1/-1"><button class="btn btn-primary" type="submit">Publish examination date ↗</button><button class="btn btn-secondary" type="button" data-action="choose-exam-csv">Upload CSV schedule</button><a class="btn btn-quiet small" href="ASTRA_EXAM_SCHEDULE_TEMPLATE.csv" download>Download CSV template</a><input id="exam-schedule-csv" type="file" accept=".csv,text/csv" class="hidden"></div></form><p class="tiny muted">Published schedules are visible only to the selected class and GOD. CSV headers: class_name, exam_title, subject_name, exam_date, max_marks, notes. Dates must use YYYY-MM-DD or DD/MM/YYYY.</p></div>`:'';
    const scheduleBody=unavailable?`<div class="notice">The shared examination tracker tables are not installed yet. Run <b>ASTRA_EXAM_TRACKER_MIGRATION.sql</b> in Supabase SQL Editor, then refresh this page.</div>`:rows||'<div class="empty">No examination dates have been published for your class yet.</div>';
    return `<section class="card shared-exam-tracker" style="grid-column:1/-1">${cardHead('EXAMINATION TRACKER',isGod?'PUBLISH · REVIEW · RECORD':'YOUR CLASS SCHEDULE · YOUR PRIVATE MARKS')}${adminPanel}<div class="class-exam-list">${scheduleBody}</div><p class="tiny muted">Each student’s marks are private to their own account. GOD can publish dates but cannot see students’ personal marks.</p></section>`;
  }
  function parseExamCsv(text){
    const rows=[];let row=[],field='',quoted=false;
    for(let i=0;i<text.length;i++){const ch=text[i];if(quoted){if(ch==='"'&&text[i+1]==='"'){field+='"';i++;}else if(ch==='"')quoted=false;else field+=ch;}else if(ch==='"')quoted=true;else if(ch===','){row.push(field.trim());field='';}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(field.trim());field='';if(row.some(v=>v!==''))rows.push(row);row=[];}else field+=ch;}
    row.push(field.trim());if(row.some(v=>v!==''))rows.push(row);if(!rows.length)return [];
    const headers=rows.shift().map((h,i)=>(i===0?h.replace(/^\uFEFF/,''):h).toLowerCase().trim());return rows.map(values=>Object.fromEntries(headers.map((h,i)=>[h,values[i]??''])));
  }
  function normalizeExamDate(value){const v=String(value||'').trim();let out='';if(/^\d{4}-\d{2}-\d{2}$/.test(v))out=v;else{const m=v.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);if(m)out=`${m[3]}-${String(m[2]).padStart(2,'0')}-${String(m[1]).padStart(2,'0')}`;}if(!out)return '';const d=new Date(`${out}T00:00:00Z`);return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===out?out:'';}
  async function importExamScheduleCsv(file){
    if(!isGodAccount())throw new Error('Only GOD_3713 can publish class examination schedules.');
    if(isDemo||!sb)throw new Error('Connect to the ASTRA Supabase project before importing a shared schedule.');
    if(!file||file.size>1024*1024)throw new Error('Choose a CSV file smaller than 1 MB.');
    const parsed=parseExamCsv(await file.text());if(!parsed.length)throw new Error('The CSV is empty.');
    const valid=[],allowed=new Set(['9A','9B','10A']);
    for(let i=0;i<parsed.length;i++){const r=parsed[i],class_name=String(r.class_name||'').trim().toUpperCase(),exam_title=String(r.exam_title||r.title||'').trim(),subject_name=String(r.subject_name||r.subject||'').trim(),exam_date=normalizeExamDate(r.exam_date||r.date),maxRaw=String(r.max_marks||'').trim(),max_marks=maxRaw?Number(maxRaw):null,notes=String(r.notes||'').trim();if(!allowed.has(class_name)||!exam_title||!subject_name||!exam_date||!/^\d{4}-\d{2}-\d{2}$/.test(exam_date)||(maxRaw&&(!Number.isFinite(max_marks)||max_marks<=0)))throw new Error(`CSV row ${i+2} is invalid. Check class_name, exam_title, subject_name, exam_date and max_marks.`);valid.push({class_name,exam_title,subject_name,exam_date,max_marks,notes,created_by:currentId()});}
    const {error}=await sb.from('class_exam_schedules').upsert(valid,{onConflict:'class_name,exam_title,subject_name,exam_date'});if(error)throw error;toast(`${valid.length} class examination date(s) published.`);await renderAcademics();
  }
  async function renderAcademics(){
    const [subjectData,exams,chapters]=await Promise.all([loadSubjects(),selectRows('exams',{filters:{user_id:currentId()},order:'exam_date'}),selectRows('chapters',{filters:{user_id:currentId()},order:'name'})]);
    let sharedSchedules=[],myClassMarks=[],examSchemaUnavailable=false;
    if(!isDemo){try{const [schedules,marks]=await Promise.all([selectRows('class_exam_schedules',{filters:isGodAccount()?{}:{class_name:profile.class_name||'__NO_CLASS__'},order:'exam_date',ascending:true,limit:300}),selectRows('class_exam_results',{filters:{user_id:currentId()},limit:1000})]);sharedSchedules=schedules;myClassMarks=marks;}catch(err){if(missingExamTrackerSchema(err))examSchemaUnavailable=true;else throw err;}}
    else examSchemaUnavailable=true;
    const subjects=subjectData.rows;const done=chapters.filter(c=>Number(c.status)===2).length,inProgress=chapters.filter(c=>Number(c.status)===1).length;
    const subjectOptions=subjects.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('');
    const chapterRows=subjects.map(sub=>{const rows=chapters.filter(c=>c.subject_id===sub.id);return `<div class="card" style="margin-top:12px"><div class="card-head"><h3>${esc(sub.name)}</h3><span class="tag">${rows.filter(c=>Number(c.status)===2).length}/${rows.length} COMPLETE</span></div>${rows.length?`<div class="list">${rows.map(c=>{const status=Math.max(0,Math.min(2,Number(c.status)||0)),label=['Not started','In progress','Completed'][status],next=(status+1)%3;return `<div class="list-row"><div class="list-main"><b>${esc(c.name)}</b><small>${c.target_date?'Target '+fmtDate(c.target_date):'No target date'} · ${label}</small></div><button class="btn btn-quiet small" data-action="chapter-status" data-id="${c.id}" data-status="${next}">Next status ↻</button><button class="btn btn-quiet small" data-action="delete-row" data-table="chapters" data-id="${c.id}">×</button></div>`;}).join('')}</div>`:'<div class="empty">No chapters added for this subject.</div>'}</div>`;}).join('');
    const weighted=exams.filter(e=>e.obtained_marks!=null&&Number(e.max_marks)>0);const pct=weighted.length?weighted.reduce((a,e)=>a+Number(e.obtained_marks),0)/weighted.reduce((a,e)=>a+Number(e.max_marks),0)*100:null;
    const publishedSection=renderClassExamSchedule(sharedSchedules,myClassMarks,isGodAccount(),examSchemaUnavailable);
    content.innerHTML=heading('LEARN · TRACK · IMPROVE','Academic Tracker','Subjects, chapter completion, class examination dates and your own recorded marks.',`<button class="btn btn-primary" data-page="helix">◈ Open H.E.L.I.X</button>`)+
      `<div class="grid four"><div class="card stat-card"><div class="stat-icon">▤</div><div><div class="stat-value">${subjects.length}</div><div class="stat-label">SUBJECTS</div></div></div><div class="card stat-card"><div class="stat-icon">✓</div><div><div class="stat-value">${done}/${chapters.length}</div><div class="stat-label">CHAPTERS COMPLETE</div></div></div><div class="card stat-card"><div class="stat-icon">◷</div><div><div class="stat-value">${inProgress}</div><div class="stat-label">IN PROGRESS</div></div></div><div class="card stat-card"><div class="stat-icon">∑</div><div><div class="stat-value">${pct===null?'—':pct.toFixed(1)+'%'}</div><div class="stat-label">PERSONAL AVERAGE</div></div></div></div>`+
      `${!subjectData.cloud?'<div class="notice" style="margin-top:14px">Subject labels are saved in this browser because your supplied Supabase schema has no subjects table. Chapter progress and exam records are still saved to Supabase.</div>':''}`+
      `<div class="grid two" style="margin-top:16px"><div class="card">${cardHead('SUBJECTS','YOUR LEARNING LIST')}<form id="subject-form" class="field-grid"><label class="field"><span>SUBJECT NAME</span><input class="control" id="subject-name" required placeholder="e.g. Mathematics"></label><label class="field"><span>TARGET SCORE (%)</span><input class="control" id="subject-target" type="number" min="0" max="100" placeholder="90"></label><div class="form-actions" style="grid-column:1/-1"><button class="btn btn-primary" type="submit">Add subject</button></div></form><div class="divider"></div>${subjects.length?`<div class="list">${subjects.map(s=>`<div class="list-row"><div class="list-main"><b>${esc(s.name)}</b><small>${esc(s.teacher_name||'Teacher not set')} · Target ${s.target_score??'—'}%</small></div><button class="btn btn-quiet small" data-action="delete-subject" data-id="${s.id}">Remove</button></div>`).join('')}</div>`:'<div class="empty">Add your first subject.</div>'}</div><div class="card">${cardHead('CHAPTER TRACKER','SYLLABUS PROGRESS')}<form id="chapter-form" class="grid"><label class="field"><span>SUBJECT</span><select id="chapter-subject" class="control" required>${subjectOptions||'<option value="">Add a subject first</option>'}</select></label><label class="field"><span>CHAPTER / TOPIC</span><input id="chapter-name" class="control" maxlength="120" required placeholder="e.g. Linear Equations"></label><label class="field"><span>TARGET DATE (OPTIONAL)</span><input id="chapter-date" type="date" class="control"></label><button class="btn btn-primary" type="submit" ${subjects.length?'':'disabled'}>Add chapter</button></form><div class="tiny muted" style="margin-top:10px">Move each chapter through Not started → In progress → Completed.</div></div><div style="grid-column:1/-1">${chapterRows||'<div class="card empty">Add a subject to begin tracking chapters.</div>'}</div>${publishedSection}<div class="card" style="grid-column:1/-1">${cardHead('MY PERSONAL EXAM PLANNER','PRIVATE DATES & RESULTS')}<form id="exam-form" class="grid"><div class="field-grid"><label class="field"><span>EXAM / TEST</span><input id="exam-title" class="control" required placeholder="Unit Test"></label><label class="field"><span>SUBJECT</span><input id="exam-subject" class="control" required placeholder="Science"></label><label class="field"><span>DATE</span><input id="exam-date" class="control" type="date" required></label><label class="field"><span>MAX MARKS</span><input id="exam-max" class="control" type="number" min="1" step="0.5" placeholder="80"></label></div><div class="field-grid"><label class="field"><span>MARKS OBTAINED (OPTIONAL)</span><input id="exam-obtained" class="control" type="number" min="0" step="0.5"></label><label class="field"><span>NOTES</span><input id="exam-notes" class="control" placeholder="Chapters / reminders"></label></div><div class="form-actions"><button class="btn btn-primary" type="submit">Add personal exam</button></div></form></div><div class="card" style="grid-column:1/-1">${cardHead('MY PERSONAL EXAM RECORDS','PRIVATE RESULTS')}<div class="table-wrap"><table><thead><tr><th>EXAM</th><th>SUBJECT</th><th>DATE</th><th>RESULT</th><th></th></tr></thead><tbody>${exams.map(e=>`<tr><td><b>${esc(e.title)}</b><div class="muted-text">${esc(e.notes||'')}</div></td><td>${esc(e.subject_name)}</td><td>${fmtDate(e.exam_date)}</td><td>${e.obtained_marks!=null?`${e.obtained_marks} / ${e.max_marks??'—'}`:'Not entered'}</td><td><button class="btn btn-quiet small" data-action="edit-mark" data-id="${e.id}">Enter marks</button><button class="btn btn-quiet small" data-action="delete-row" data-table="exams" data-id="${e.id}">×</button></td></tr>`).join('')||'<tr><td colspan="5" class="empty">No personal exams added yet.</td></tr>'}</tbody></table></div></div></div>`;
  }
  async function answerHelix(question){
    const q=String(question||'').trim().toLowerCase();
    // Alarm intent is handled locally and remains available across refreshes on this browser.
    if(/\b(set|create|make|add)\b/.test(q)&&/\b(alarm|reminder)\b/.test(q)){
      const m=q.match(/\b(\d{1,2})(?::([0-5]\d))?\s*(am|pm)?\b/);if(!m)return 'Tell me the time as HH:MM (for example, “Set an alarm for 7:30 PM”).';
      let h=Number(m[1]),min=Number(m[2]||0);if(m[3]==='pm'&&h<12)h+=12;if(m[3]==='am'&&h===12)h=0;if(h>23||min>59)return 'That time is not valid. Please try again.';
      alarmState={time:`${String(h).padStart(2,'0')}:${String(min).padStart(2,'0')}`,fired:false,label:'H.E.L.I.X reminder'};persistAlarm();return `Alarm set for ${alarmState.time}. Keep ASTRA open in this browser; browser alarms cannot ring after the browser is fully closed.`;
    }
    const [subjectData,exams,chapters,attendance,focus,classSchedules]=await Promise.all([
      loadSubjects(),selectRows('exams',{filters:{user_id:currentId()},order:'exam_date'}),selectRows('chapters',{filters:{user_id:currentId()},order:'target_date'}),selectRows('attendance_records',{filters:{user_id:currentId()},order:'attendance_date',ascending:false,limit:200}),selectRows('focus_sessions',{filters:{user_id:currentId()},order:'started_at',ascending:false,limit:200}),selectRows('class_exam_schedules',{filters:isGodAccount()?{}:{class_name:profile.class_name||'__NO_CLASS__'},order:'exam_date',ascending:true,limit:300}).catch(err=>missingExamTrackerSchema(err)?[]:Promise.reject(err))
    ]);
    const subjects=subjectData.rows,today=isoToday(),past=exams.filter(e=>e.exam_date<today&&e.obtained_marks!==null&&Number(e.max_marks)>0),upcoming=[...exams.filter(e=>e.exam_date>=today).map(e=>({...e,examLabel:`${e.title} (${e.subject_name})`})),...classSchedules.filter(e=>e.exam_date>=today).map(e=>({...e,examLabel:`Class ${e.class_name}: ${e.exam_title} (${e.subject_name})`}))].sort((a,b)=>a.exam_date.localeCompare(b.exam_date)),completed=chapters.filter(c=>Number(c.status)===2),pending=chapters.filter(c=>Number(c.status)!==2);
    if(/upcoming|exam schedule|exam(s)? (are|is) coming/.test(q))return upcoming.length?`Upcoming examinations:\n${upcoming.slice(0,12).map(e=>`• ${e.examLabel} — ${fmtDate(e.exam_date)}`).join('\n')}`:'No upcoming examinations are recorded. Add them in Academic Tracker.';
    if(/average|marks|score|performance/.test(q)){if(!past.length)return 'There are no completed exam marks to calculate yet. Add results to your exam records.';const got=past.reduce((s,e)=>s+Number(e.obtained_marks),0),possible=past.reduce((s,e)=>s+Number(e.max_marks),0);return `Your weighted average across ${past.length} completed exam records is ${(got/possible*100).toFixed(1)}% (${got} marks out of ${possible}). This is based only on saved results.`;}
    if(/attendance|absence|absent|leave/.test(q)){const abs=attendance.filter(x=>x.status==='Absent').length,leave=attendance.filter(x=>x.status==='Leave').length,present=attendance.filter(x=>x.status==='Present').length;return `Attendance records: ${present} present, ${abs} absent, ${leave} leave. ${attendance.length?`Recorded attendance rate: ${(present/attendance.length*100).toFixed(1)}%.`:'No attendance records are saved yet.'}`;}
    if(/focus|study time|time spent/.test(q)){const seconds=focus.filter(x=>x.session_type==='focus').reduce((s,x)=>s+Number(x.duration_seconds||0),0);return `Saved focus sessions: ${focus.filter(x=>x.session_type==='focus').length}. Total recorded focus time: ${Math.floor(seconds/3600)}h ${Math.floor(seconds%3600/60)}m.`;}
    if(/chapter|work left|incomplete|syllabus/.test(q)){if(!chapters.length)return 'No chapter list is recorded yet. Add subjects and chapters in Academic Tracker.';if(q.includes('subject-wise'))return subjects.map(s=>{const a=chapters.filter(c=>c.subject_id===s.id);return `${s.name}: ${a.filter(c=>Number(c.status)===2).length}/${a.length} completed (${a.filter(c=>Number(c.status)!==2).length} remaining)`}).join('\n')||'Add subjects to organise your chapter tracker.';return `${completed.length} of ${chapters.length} recorded chapters are complete (${(completed.length/chapters.length*100).toFixed(1)}%). ${pending.length?`Remaining: ${pending.slice(0,12).map(c=>c.name).join(', ')}.`:'All recorded chapters are complete.'}`;}
    if(/subject|focus on most|lowest/.test(q)){if(!subjects.length)return 'Add subjects first so I can help review your study plan.';if(!past.length)return `You have ${subjects.length} subject(s) recorded. Add exam marks to compare results.`;const rows=subjects.map(s=>{const rs=past.filter(e=>e.subject_name.toLowerCase()===s.name.toLowerCase()),max=rs.reduce((a,e)=>a+Number(e.max_marks),0),got=rs.reduce((a,e)=>a+Number(e.obtained_marks),0);return {...s,pct:max?got/max*100:null,remaining:chapters.filter(c=>c.subject_id===s.id&&Number(c.status)!==2).length};}).filter(x=>x.pct!==null).sort((a,b)=>a.pct-b.pct);return rows.length?`${rows[0].name} has the lowest recorded average at ${rows[0].pct.toFixed(1)}%, with ${rows[0].remaining} unfinished chapters. Use this as a planning signal, not a prediction.`:'I need exam records with matching subject names before comparing results.';}
    if(/spot|insight|analyse|analyze|summary|how am i doing|data/.test(q)){const total=exams.filter(e=>e.obtained_marks!=null&&Number(e.max_marks)>0),weighted=total.length?total.reduce((a,e)=>a+Number(e.obtained_marks),0)/total.reduce((a,e)=>a+Number(e.max_marks),0)*100:null,done=chapters.filter(c=>Number(c.status)===2).length,focusSec=focus.filter(x=>x.session_type==='focus').reduce((s,x)=>s+Number(x.duration_seconds||0),0);return `ASTRA DATA SNAPSHOT\n• Exam records with marks: ${total.length}${weighted===null?'':` · weighted average ${weighted.toFixed(1)}%`}\n• Chapters completed: ${done}/${chapters.length}\n• Upcoming exams: ${upcoming.length}\n• Recorded focus: ${Math.floor(focusSec/3600)}h ${Math.floor(focusSec%3600/60)}m\n• Attendance records: ${attendance.length}\n\n${upcoming.length?`Next exam: ${upcoming[0].examLabel} on ${fmtDate(upcoming[0].exam_date)}.`:'No upcoming exam date is saved.'}`;}
    if(/hello|help|what can you do/.test(q))return 'I can set browser alarms, list examination dates, calculate weighted averages, review chapter progress, summarise attendance, total focus time and spot patterns in your saved ASTRA records.';
    return 'I could not match that to a saved ASTRA data set. Try: “show upcoming exams”, “calculate my average”, “how many chapters remain”, “check my attendance”, “spot my data”, or “set an alarm for 7:30 PM”.';
  }
  async function renderHelix(){
    const suggestions=["What's my upcoming exam schedule?","What's my weighted average?","How many chapters are still incomplete?","Check my attendance and absences.","Spot data across my ASTRA records.","How much focus time have I recorded?"];
    content.innerHTML=heading('ACADEMIC INTELLIGENCE','H.E.L.I.X','Heuristic Educational & Learning Intelligence X · Answers from your saved ASTRA records.')+
      `<div class="card dark" style="border-color:var(--gold)"><div class="card-head"><h3>◈ H.E.L.I.X</h3><span class="tag dark">ACADEMIC ANALYSIS</span></div><p class="muted-text">Ask H.E.L.I.X to set an alarm, review exams and marks, check attendance, track focus time or spot patterns in your saved records.</p><div id="helix-answer" class="card" style="background:#f0e8d8;color:#142437;white-space:pre-wrap;line-height:1.8">Systems online. Choose a suggested query or write your own question.</div><div class="grid two" style="margin-top:14px">${suggestions.map(q=>`<button class="btn btn-secondary" data-action="helix-query" data-question="${esc(q)}">› ${esc(q)}</button>`).join('')}</div><form id="helix-form" class="chat-compose" style="margin-top:16px"><input id="helix-question" class="control" maxlength="180" placeholder="Ask about your academic progress…" required><button class="btn btn-primary" type="submit">Analyse ↗</button></form><div class="tiny muted" style="margin-top:10px">H.E.L.I.X is a records-based helper. Answers are limited to information saved in your account.</div></div>`;
  }
  async function renderCalendar(){
    const [eventRows,examRows,classScheduleRows]=await Promise.all([selectRows('calendar_events',{order:'event_date',ascending:true,limit:500}),selectRows('exams',{filters:{user_id:currentId()},order:'exam_date',ascending:true,limit:500}),selectRows('class_exam_schedules',{filters:isGodAccount()?{}:{class_name:profile.class_name||'__NO_CLASS__'},order:'exam_date',ascending:true,limit:500}).catch(err=>missingExamTrackerSchema(err)?[]:Promise.reject(err))]);
    const personal=eventRows.filter(e=>e.scope==='school'||e.user_id===currentId());
    const exams=[...examRows.map(e=>({id:`exam-${e.id}`,title:`${e.title} · ${e.subject_name}`,event_date:e.exam_date,event_type:'Exam',notes:e.notes||'',user_id:currentId(),scope:'personal',system:true})),...classScheduleRows.map(e=>({id:`class-exam-${e.id}`,title:`Class ${e.class_name} · ${e.exam_title} · ${e.subject_name}`,event_date:e.exam_date,event_type:'Exam',notes:e.notes||'Published class examination',user_id:null,scope:'school',system:true}))];
    const festivals=FESTIVAL_EVENTS.map(f=>({id:`festival-${f.date}-${f.title}`,title:f.title,event_date:f.date,event_type:'Festival',notes:f.category,user_id:null,scope:'school',system:true}));
    const all=[...personal,...exams,...festivals];
    const y=calCursor.getFullYear(),m=calCursor.getMonth(),first=new Date(y,m,1),days=new Date(y,m+1,0).getDate(),start=first.getDay(),today=isoToday();let cells='';
    for(let i=0;i<start;i++)cells+='<div class="calendar-day outside"></div>';
    for(let d=1;d<=days;d++){const date=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,has=all.filter(e=>e.event_date===date);cells+=`<button class="calendar-day ${date===today?'today':''} ${date===selectedCalDate?'selected':''}" data-action="select-date" data-date="${date}" title="${esc(has.map(x=>x.title).join(' · '))}"><span class="num">${d}</span><br>${has.slice(0,4).map(e=>`<i class="dot ${e.event_type==='Exam'?'exam-dot':e.event_type==='Festival'?'festival-dot':''}"></i>`).join('')}</button>`;}
    const selected=all.filter(e=>e.event_date===selectedCalDate);
    const scopeField=isStaff()?'<label class="field"><span>VISIBILITY</span><select id="event-scope" class="control"><option value="personal">Personal</option><option value="school">School-wide</option></select></label>':'';
    content.innerHTML=heading('PLAN AHEAD','Calendar','Your events, famous festivals and examination dates in one calendar.')+`<div class="grid two"><div class="card dark"><div class="calendar-toolbar"><button class="icon-btn" data-action="calendar-prev">‹</button><b>${calCursor.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</b><button class="icon-btn" data-action="calendar-next">›</button></div><div class="calendar-grid">${['SUN','MON','TUE','WED','THU','FRI','SAT'].map(x=>`<div class="calendar-day-name">${x}</div>`).join('')}${cells}</div><div class="calendar-legend"><span><i class="dot"></i> Events</span><span><i class="dot exam-dot"></i> Exams</span><span><i class="dot festival-dot"></i> Festivals</span></div></div><div class="card">${cardHead(`EVENTS · ${fmtDate(selectedCalDate)}`,'SELECTED DATE')}${selected.length?`<div class="list">${selected.map(e=>`<div class="list-row"><div class="list-main"><b>${esc(e.title)}</b><small>${esc(e.event_type)} · ${esc(e.notes||'')}</small></div>${!e.system&&(e.user_id===currentId()||(isStaff()&&e.scope==='school'))?`<button class="btn btn-quiet small" data-action="delete-row" data-table="calendar_events" data-id="${e.id}">×</button>`:`<span class="tag">${e.system?(e.event_type==='Exam'?'EXAM':'FIXED DATE'):'SCHOOL'}</span>`}</div>`).join('')}</div>`:'<div class="empty">No events on this date.</div>'}<div class="divider"></div>${cardHead('ADD TO CALENDAR','PERSONAL EVENT')}<form id="event-form" class="grid"><label class="field"><span>TITLE</span><input id="event-title" class="control" required placeholder="What is happening?"></label><div class="field-grid"><label class="field"><span>DATE</span><input id="event-date" class="control" type="date" value="${selectedCalDate}" required></label><label class="field"><span>CATEGORY</span><select id="event-type" class="control"><option>Event</option><option>Birthday</option><option>Celebration</option><option>Exam</option><option>Reminder</option></select></label></div><label class="field"><span>NOTES</span><input id="event-notes" class="control" placeholder="Optional details"></label>${scopeField}<button class="btn btn-primary" type="submit">Save event</button></form></div></div><p class="tiny muted" style="margin-top:10px">Festival dates follow the curated Python calendar for 2026–2027. Dates for lunar observances may vary by local calendar or moon sighting.</p>`;
  }
  async function renderAttendance(){
    const [records,people]=await Promise.all([
      selectRows('attendance_records',{filters:isStaff()?{}:{user_id:currentId()},order:'attendance_date',ascending:false,limit:500}),
      isStaff()?getDirectory():Promise.resolve([])
    ]);
    const names=new Map(people.map(p=>[p.id,p.display_name]));
    const present=records.filter(x=>x.status==='Present').length,absent=records.filter(x=>x.status==='Absent').length,leave=records.filter(x=>x.status==='Leave').length,rate=records.length?Math.round(present/records.length*100):0;
    let staffFields='';
    if(isStaff())staffFields=`<label class="field"><span>STUDENT</span><select id="attendance-user" class="control">${people.filter(p=>p.role==='student').map(p=>`<option value="${p.id}">${esc(p.display_name)} · ${esc(p.class_name)}</option>`).join('')}</select></label>`;
    content.innerHTML=heading('YOUR RECORD','Attendance','Review attendance records or submit an absence/leave request.')+`<div class="card dark"><div class="attendance-summary"><div class="kv"><small>PRESENT</small><b>${present}</b></div><div class="kv"><small>ABSENT</small><b>${absent}</b></div><div class="kv"><small>LEAVE</small><b>${leave}</b></div><div class="kv"><small>ATTENDANCE RATE</small><b>${rate}%</b></div></div></div><div class="grid two" style="margin-top:16px"><div class="card">${cardHead(isStaff()?'RECORD ATTENDANCE':'SUBMIT A REQUEST',isStaff()?'STAFF ACTION':'STUDENT ACTION')}<form id="attendance-form" class="grid">${staffFields}<div class="field-grid"><label class="field"><span>DATE</span><input id="attendance-date" class="control" type="date" max="${isoToday()}" value="${isoToday()}" required></label><label class="field"><span>STATUS</span><select id="attendance-status" class="control">${(isStaff()?['Present','Absent','Leave']:['Absent','Leave']).map(x=>`<option>${x}</option>`).join('')}</select></label></div><label class="field"><span>REASON / NOTE</span><input id="attendance-reason" class="control" maxlength="200" placeholder="Optional explanation"></label><button class="btn btn-primary" type="submit">${isStaff()?'Save attendance':'Submit request'}</button></form><p class="tiny muted">Students can submit absence or leave requests. Only staff can record present status and review school attendance.</p></div><div class="card">${cardHead('ATTENDANCE HISTORY','RECENT RECORDS')}<div class="table-wrap"><table><thead><tr><th>DATE</th>${isStaff()?'<th>STUDENT</th>':''}<th>STATUS</th><th>NOTE</th></tr></thead><tbody>${records.map(r=>`<tr><td>${fmtDate(r.attendance_date)}</td>${isStaff()?`<td>${esc(names.get(r.user_id)||'Student')}</td>`:''}<td><span class="pill ${r.status==='Present'?'':'red'}">${esc(r.status)}</span></td><td>${esc(r.reason||'—')}</td></tr>`).join('')||'<tr><td colspan="4" class="empty">No attendance records yet.</td></tr>'}</tbody></table></div></div></div>`;
  }
  async function renderTimetable(){
    const people=isStaff()?await getDirectory():[];
    const classes=[...new Set(['9A','9B','10A',...people.filter(p=>p.role==='student'&&p.class_name).map(p=>p.class_name)].filter(Boolean))].sort((a,b)=>a.localeCompare(b));
    if(isStaff()&&(!selectedTimetableClass||!classes.includes(selectedTimetableClass)))selectedTimetableClass=classes[0]||'general';
    const targetClass=isStaff()?(selectedTimetableClass||'general'):(profile.class_name||'general');
    let rows=[];try{rows=await selectRows('timetable_entries',{filters:{class_name:targetClass},order:'day_index'});}catch(err){if(!['42P01','PGRST205','42703'].includes(err?.code)&&!/timetable_entries.*(not found|does not exist)/i.test(err?.message||''))throw err;try{rows=JSON.parse(localStorage.getItem(timetableStorageKey())||'[]');}catch{rows=[];}}
    const dayNames=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
    const classChooser=isStaff()?`<label class="field compact-field"><span>VIEW CLASS</span><select id="timetable-class-view" class="control">${classes.map(c=>`<option ${c===targetClass?'selected':''}>${esc(c)}</option>`).join('')}</select></label>`:'';
    content.innerHTML=heading('YOUR WEEK','Timetable',`A clear view of the weekly schedule for ${targetClass}.`,classChooser)+`<div class="card">${cardHead(`CLASS ${targetClass}`,'7 DAYS · UP TO 12 PERIODS')} ${dayNames.map((day,i)=>{const dayRows=rows.filter(r=>r.day_index===i).sort((a,b)=>a.slot_index-b.slot_index);return `<div style="margin-bottom:14px"><div class="eyebrow">${day.toUpperCase()}</div>${dayRows.length?dayRows.map(r=>`<div class="list-row"><div class="list-main"><b>${esc(r.subject_text)}</b><small>${esc(r.teacher_name||'')}</small></div><span class="tag">${esc(String(r.start_time||'').slice(0,5))}${r.end_time?' — '+esc(String(r.end_time).slice(0,5)):''}</span>${isStaff()?`<button class="btn btn-quiet small" data-action="delete-row" data-table="timetable_entries" data-id="${r.id}">×</button>`:''}</div>`).join(''):'<div class="muted-text" style="padding:8px 0">No class entries.</div>'}</div>`;}).join('')}</div>${isStaff()?`<div class="card" style="margin-top:15px">${cardHead('EDIT TIMETABLE',`STAFF · ${targetClass}`)}<form id="timetable-form" class="field-grid"><label class="field"><span>DAY</span><select id="tt-day" class="control">${dayNames.map((d,i)=>`<option value="${i}">${d}</option>`).join('')}</select></label><label class="field"><span>PERIOD</span><input id="tt-slot" class="control" type="number" min="1" max="12" value="1"></label><label class="field"><span>SUBJECT</span><input id="tt-subject" class="control" required></label><label class="field"><span>TEACHER</span><input id="tt-teacher" class="control"></label><label class="field"><span>START</span><input id="tt-start" class="control" type="time"></label><label class="field"><span>END</span><input id="tt-end" class="control" type="time"></label><button class="btn btn-primary" type="submit">Save timetable entry</button></form></div>`:''}`;
  }
  function renderTimeCentre(){
    const progress=focusElapsedNow(),step=Math.min(12,Math.floor(progress/300));
    content.innerHTML=heading('TIME · ATTENTION · ROUTINE','Time Centre','A structured 60-minute focus block, then your stopwatch, alarms and world clocks.')+
      `<section class="time-section card dark time-focus-section">${cardHead('01 · FOCUS TIMER','60 MIN FOCUS · 2 × 5 MIN BREAKS')}<div class="focus-console"><div class="focus-dial-wrap"><img class="focus-dial-face" src="focus_tachymeter_face.webp" alt="Focus tachymeter dial"><div class="focus-dial-needle" id="focus-dial-needle" style="transform:translateX(-50%) rotate(${30+step*30}deg)"></div><div class="focus-dial-hub"></div></div><div class="focus-console-readout"><div class="eyebrow" id="focus-dial-phase">${timerState.mode==='break'?'BREAK · DIAL PAUSED':focusBlock.completed?'FOCUS BLOCK COMPLETE':'FOCUS IN PROGRESS'}</div><div class="timer-readout time-large-readout" id="timer-readout">${timerString()}</div><div class="focus-dial-count" id="focus-dial-count">${step}/12 · ${Math.floor(progress/60)} / 60 MIN</div><div class="timer-track"><span id="timer-bar" style="width:${timerPercent()}%"></span></div><p class="muted-text">The hand advances one number for every five minutes of focused time. It freezes during breaks.</p><div class="timer-actions"><button class="btn btn-primary" data-action="focus-toggle">${timerState.running?'Pause':'Start focus'}</button><button class="btn btn-quiet" data-action="focus-reset">Reset block</button><button class="btn btn-quiet" data-action="focus-break">Take a 5-minute break</button></div><div class="focus-break-count">BREAKS TAKEN <b>${focusBlock.breaks}/2</b> · FOCUS COMPLETED <b>${Math.floor(progress/60)}/60 MIN</b></div></div></div><p class="tiny muted">The 60-minute block runs as three 20-minute focus segments with two automatic 5-minute breaks. Leaving the workspace or browser tab during focus starts a break. The dial does not move during break time.</p></section>
      <section class="time-section card dark">${cardHead('02 · STOPWATCH','ELAPSED TIME')}<div class="timer-readout" id="stopwatch-readout">${stopwatchString()}</div><div class="timer-actions" style="margin-top:14px"><button class="btn btn-primary small" data-action="stopwatch-toggle">${stopwatchState.running?'Pause':'Start stopwatch'}</button><button class="btn btn-quiet small" data-action="stopwatch-reset">Reset</button></div></section>
      <section class="time-section card dark">${cardHead('03 · ALARM','BROWSER REMINDER')}<form id="alarm-form" class="chat-compose"><input type="time" id="alarm-time" class="control" value="${alarmState.time}"><button class="btn btn-primary small" type="submit">Set alarm</button><button class="btn btn-quiet small" type="button" data-action="alarm-clear">Clear</button></form><p class="tiny muted">The alarm is checked while ASTRA is open. Allow browser notifications for an additional desktop alert.</p></section>
      <section class="time-section card dark">${cardHead('04 · WORLD CLOCK','REFERENCE TIMES')}<div class="world-clock-grid">${[['Bengaluru','Asia/Kolkata'],['Copenhagen','Europe/Copenhagen'],['London','Europe/London'],['New York','America/New_York']].map(([n,t])=>`<div class="world-clock-card"><div class="eyebrow">${n.toUpperCase()}</div><strong class="world-time" data-zone="${t}">--:--</strong><small>${t}</small></div>`).join('')}</div></section>`;
    startAnalog();updateWorldClocks();if(window._astraWorldClock)clearInterval(window._astraWorldClock);window._astraWorldClock=setInterval(updateWorldClocks,15000);tickFocus();
  }
  function updateWorldClocks(){$$('.world-time').forEach(e=>{try{e.textContent=new Intl.DateTimeFormat(undefined,{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:e.dataset.zone}).format(new Date());}catch{e.textContent='--:--';}});}
  function stopwatchString(){const ms=stopwatchState.elapsed+(stopwatchState.running?Date.now()-stopwatchState.startedAt:0),s=Math.floor(ms/1000),cs=Math.floor((ms%1000)/10);return `${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}.${String(cs).padStart(2,'0')}`;}
  if(window._astraStopwatchTicker)clearInterval(window._astraStopwatchTicker);window._astraStopwatchTicker=setInterval(()=>{const e=$('#stopwatch-readout');if(e&&stopwatchState.running)e.textContent=stopwatchString();},50);
  function updateAlarm(){if(!alarmState.time||alarmState.fired)return;const d=new Date(),now=`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;if(now===alarmState.time){alarmState.fired=true;persistAlarm();toast('Your ASTRA alarm is ringing.','success');if('Notification'in window&&Notification.permission==='granted')new Notification('ASTRA NØVA Alarm',{body:alarmState.label||'Your reminder is due.'});try{const C=window.AudioContext||window.webkitAudioContext;if(C){const c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);o.frequency.value=880;g.gain.value=.08;o.start();setTimeout(()=>{o.stop();c.close();},700);}}catch{}}}
  if(window._astraAlarmTicker)clearInterval(window._astraAlarmTicker);window._astraAlarmTicker=setInterval(updateAlarm,1000);

  // Safe scientific expression parser. Supports long multi-term expressions,
  // implicit multiplication, scientific notation, powers, factorials and functions.
  // It deliberately avoids eval(), Function() and arbitrary JavaScript execution.
  function evaluateExpression(input){
    let source=String(input??'').trim()
      .replace(/[×·]/g,'*').replace(/[÷]/g,'/').replace(/[−–]/g,'-')
      .replace(/π/g,'pi').replace(/√/g,'sqrt');
    if(!source)throw Error('Enter an expression first.');
    if(source.length>512)throw Error('Expression is too long. Use up to 512 characters.');
    const tokens=[];const tokenRe=/\s+|(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|[a-zA-Z]+|[()+\-*/%^!,]/gy;
    let pos=0;
    while(pos<source.length){
      tokenRe.lastIndex=pos;const m=tokenRe.exec(source);
      if(!m)throw Error(`Invalid character: ${source[pos]}`);
      pos=tokenRe.lastIndex;if(/^\s+$/.test(m[0]))continue;
      tokens.push(m[0]);if(tokens.length>256)throw Error('Expression contains too many parts.');
    }
    let i=0;
    const peek=()=>tokens[i];
    const take=()=>tokens[i++];
    const eat=t=>{if(peek()===t){i++;return true;}return false;};
    const isNumber=t=>typeof t==='string'&&/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(t);
    const startsPrimary=t=>t==='('||isNumber(t)||(typeof t==='string'&&/^[a-z]+$/i.test(t));
    const constants={pi:Math.PI,e:Math.E};
    const functions={
      sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,
      sqrt:Math.sqrt,abs:Math.abs,log:Math.log10,ln:Math.log,round:Math.round,
      floor:Math.floor,ceil:Math.ceil,exp:Math.exp,
      min:Math.min,max:Math.max,pow:Math.pow,hypot:Math.hypot
    };
    function factorial(n){
      if(!Number.isInteger(n)||n<0)throw Error('Factorial needs a whole number from 0 to 170.');
      if(n>170)throw Error('Factorial is too large. Maximum is 170!.');
      let out=1;for(let k=2;k<=n;k++)out*=k;return out;
    }
    function expression(){return additive();}
    function additive(){let v=multiplicative();for(;;){if(eat('+'))v+=multiplicative();else if(eat('-'))v-=multiplicative();else return v;}}
    function multiplicative(){
      let v=unary();
      for(;;){
        if(eat('*'))v*=unary();
        else if(eat('/')){const d=unary();if(d===0)throw Error('Division by zero.');v/=d;}
        else if(eat('%')){const d=unary();if(d===0)throw Error('Division by zero.');v%=d;}
        else if(startsPrimary(peek()))v*=unary(); // e.g. 2pi, 3(4+5), 2sin(pi/2)
        else return v;
      }
    }
    function unary(){if(eat('+'))return unary();if(eat('-'))return -unary();return power();}
    function power(){let v=postfix();if(eat('^'))v=Math.pow(v,unary());return v;}
    function postfix(){
      let v=primary();
      for(;;){if(eat('!'))v=factorial(v);else if(eat('%'))v/=100;else return v;}
    }
    function primary(){
      if(eat('(')){const v=expression();if(!eat(')'))throw Error('Missing closing bracket.');return v;}
      const t=peek();
      if(isNumber(t)){take();const n=Number(t);if(!Number.isFinite(n))throw Error('Invalid number.');return n;}
      if(typeof t==='string'&&/^[a-z]+$/i.test(t)){
        take();const name=t.toLowerCase();
        if(Object.prototype.hasOwnProperty.call(constants,name))return constants[name];
        const fn=functions[name];if(!fn)throw Error(`Unknown function or constant: ${name}`);
        if(!eat('('))throw Error(`${name} needs parentheses.`);
        const args=[];if(!eat(')')){do{args.push(expression());}while(eat(','));if(!eat(')'))throw Error('Missing closing bracket.');}
        if(!args.length)throw Error(`${name} needs at least one value.`);
        if(['pow','hypot'].includes(name)&&args.length!==2)throw Error(`${name} needs exactly two values.`);
        if(!['min','max','pow','hypot'].includes(name)&&args.length!==1)throw Error(`${name} needs exactly one value.`);
        if(name==='sqrt'&&args[0]<0)throw Error('Square root of a negative number is not real.');
        if(name==='log'&&args[0]<=0||name==='ln'&&args[0]<=0)throw Error('Logarithms need a positive value.');
        return fn(...args);
      }
      throw Error('Check the expression and brackets.');
    }
    const result=expression();
    if(i<tokens.length)throw Error(`Unexpected input: ${tokens.slice(i).join(' ')}`);
    if(!Number.isFinite(result))throw Error('Result is not finite.');
    return result;
  }
  function formatCalcResult(value){
    if(Object.is(value,-0))return '0';
    if(Number.isInteger(value)&&Math.abs(value)<1e15)return String(value);
    return Number(value.toPrecision(13)).toString();
  }
  async function renderCalculator(){
    const history=await selectRows('calculator_history',{filters:{user_id:currentId()},order:'created_at',ascending:false,limit:30}).catch(()=>[]);
    calcHistory=history.map(x=>({expr:x.expression,result:x.result,id:x.id}));
    const historyHtml=calcHistory.map(x=>`<div class="list-row calc-history-row"><div class="list-main"><b>${esc(x.expr)}</b><small>${esc(x.result)}</small></div><button class="btn btn-quiet small" data-action="calc-use" data-value="${esc(x.expr)}" title="Use expression">Use</button></div>`).join('')||'<div class="empty">Your calculations will appear here.</div>';
    content.innerHTML=`<section class="calculator-workspace" aria-label="ASTRA NØVA scientific calculator">
      <div class="calculator-main-card">
        <div class="calculator-titlebar"><div><div class="eyebrow">ASTRA NØVA · PRECISION TOOL</div><h1>Scientific Calculator</h1></div><span class="calculator-live-mark">READY</span></div>
        <label class="calculator-expression-label" for="calc-expression">EXPRESSION</label>
        <input id="calc-expression" class="control calculator-expression" placeholder="e.g. (125 × 24) + 3.5² − 48" autocomplete="off" inputmode="text" maxlength="512" spellcheck="false">
        <div class="calculator-result-wrap"><span>RESULT</span><output id="calc-result" class="calculator-result" aria-live="polite">0</output></div>
        <div class="calculator-keypad" id="calc-keys">${['AC','⌫','(',')','÷','7','8','9','×','sin(','4','5','6','−','cos(','1','2','3','+','tan(','0','.','pi','^','='].map(k=>`<button class="btn ${['=','AC'].includes(k)?'btn-primary':'btn-secondary'} ${k==='='?'calc-equals':''}" data-key="${k}">${k}</button>`).join('')}${['sqrt(','log(','ln(','abs(','%','!','e','exp(','asin(','acos(','atan(','round(','floor(','ceil(','min(','max(','pow('].map(k=>`<button class="btn btn-secondary" data-key="${k}">${k}</button>`).join('')}</div>
        <div class="calculator-footnote">Radians · sin · cos · tan · √ · log · ln · powers</div>
      </div>
      <aside class="calculator-history-panel"><div class="calculator-history-head"><div class="eyebrow">YOUR WORK</div><h2>History</h2><span>${calcHistory.length} SAVED</span></div><div id="calc-history" class="calc-history-list">${historyHtml}</div></aside>
      <div class="calculator-navy-gutter" aria-hidden="true"></div>
    </section>`;
    $('#calc-expression')?.focus({preventScroll:true});
  }
  let calcHistory=[];
  async function runCalculatorExpression(){
    const input=$('#calc-expression'),output=$('#calc-result');if(!input||!output)return;
    const expression=input.value.trim();if(!expression){output.textContent='Enter an expression';input.focus();return;}
    try{
      const result=evaluateExpression(expression),shown=formatCalcResult(result);
      output.textContent=shown;
      calcHistory.unshift({expr:expression,result:shown});calcHistory=calcHistory.slice(0,100);
      const list=$('#calc-history');if(list)list.innerHTML=calcHistory.map(x=>`<div class="list-row calc-history-row"><div class="list-main"><b>${esc(x.expr)}</b><small>${esc(x.result)}</small></div><button class="btn btn-quiet small" data-action="calc-use" data-value="${esc(x.expr)}" title="Reuse expression">Use</button></div>`).join('');
      try{await insertRow('calculator_history',{user_id:currentId(),expression,result:shown});}
      catch(err){console.warn('Calculation succeeded but history could not sync:',err.message);toast('Calculated successfully; history could not be synced.','error');}
    }catch(err){output.textContent=err.message||'Unable to calculate';}
    input.focus();
  }
  async function getFormulaLibrary(){
    if(formulaLibraryCache)return formulaLibraryCache;
    const saved=await selectRows('formulas',{order:'category',limit:1000});
    const builtIns=[...CORE_FORMULAS,...(window.ASTRA_VAULT_STUDY_CONTENT?.formulas||[]).map((f,i)=>({...f,id:`vault-extra-${i+1}`,builtin:true}))];
    const seen=new Set();
    formulaLibraryCache=[...builtIns,...saved].filter(f=>{const key=`${String(f.title).trim().toLowerCase()}|${String(f.expression).trim().toLowerCase()}`;if(seen.has(key))return false;seen.add(key);return true;});
    return formulaLibraryCache;
  }
  function formulaSubject(f){const c=String(f.category||'').toLowerCase();return c.includes('physics')?'Physics':c.includes('chemistry')?'Chemistry':c.includes('biology')?'Biology':'Mathematics';}
  function geometryKeyForFormula(f){
    if(f.geoKey)return f.geoKey;
    const t=String(f.title||'').toLowerCase(),e=String(f.expression||'').toLowerCase();
    if(/pythagorean/.test(t))return 'pythagorean';
    if(/trigonometric identity/.test(t))return 'unit-circle';
    if(/square of three terms/.test(t))return 'square-three';
    if(/cube of a difference/.test(t))return 'cube-binomial-difference';
    if(/next perfect cube|difference of consecutive cubes/.test(t))return 'next-cube';
    if(/three-cube identity/.test(t))return 'three-cube-identity';
    if(/sum of cubes/.test(t))return 'sum-cubes-factor';
    if(/difference of cubes/.test(t))return 'cube-difference';
    if(/next perfect square/.test(t))return 'next-square';
    if(/square ending in 5/.test(t))return 'square-ending-5';
    if(/squared binomials/.test(t))return 'squared-binomial-difference';
    if(/difference of two squares|difference of consecutive squares/.test(t))return 'difference-squares';
    if(/square of a difference|square.*difference|near-base square/.test(t))return 'square-difference';
    if(/square of a sum|cube of a sum/.test(t))return /cube/.test(t+' '+e)?'cube-sum':'square-sum';
    return '';
  }
  function geoSvg(key){
    const common=(parts)=>`<div class="geo-part-notes">${parts.map(([label,desc])=>`<span><b>${esc(label)}</b> ${esc(desc)}</span>`).join('')}</div>`;
    const data=window.ASTRA_VAULT_STUDY_CONTENT?.geometry?.[key];if(!data)return '';
    let svg='';
    if(key==='unit-circle')svg=`<svg class="geo-svg" viewBox="0 0 310 210" role="img" aria-label="Unit circle identity showing sine and cosine coordinates"><circle cx="120" cy="102" r="75" fill="none" stroke="#A88A52" stroke-width="2"/><path d="M40 102H205 M120 20V185" stroke="#83909A" stroke-width="1.2"/><path d="M120 102 L177 53 L177 102 Z" fill="#E8D8B8" stroke="#6B5935" stroke-width="2"/><g class="geo-part"><path d="M120 102H177V53Z" fill="#B7C8B0" fill-opacity=".55" stroke="none"/><title>The point on a unit circle has coordinates (cos θ, sin θ).</title></g><g class="geo-part"><path d="M120 102 L177 53" stroke="#C78F86" stroke-width="4"><title>Radius = 1, the hypotenuse of the right triangle.</title></path><text x="142" y="70" class="geo-small">1</text></g><g class="geo-part"><path d="M120 102H177" stroke="#6B8AA3" stroke-width="4"><title>Horizontal coordinate is cos θ.</title></path><text x="150" y="117" class="geo-small">cos θ</text></g><g class="geo-part"><path d="M177 102V53" stroke="#7C9C70" stroke-width="4"><title>Vertical coordinate is sin θ.</title></path><text x="194" y="79" class="geo-small">sin θ</text></g><path d="M143 102 A23 23 0 0 0 137 86" fill="none" stroke="#A77A32" stroke-width="2"/><text x="147" y="91" class="geo-small">θ</text><text x="120" y="202" text-anchor="middle" class="geo-caption">cos²θ + sin²θ = radius² = 1</text></svg>`;
    else if(key==='square-three')svg=`<svg class="geo-svg" viewBox="0 0 310 230" role="img" aria-label="Square divided into nine regions for a plus b plus c"><text x="155" y="15" text-anchor="middle" class="geo-caption">A square of side a + b + c</text>${[['a²','#D9B96D',42,31,70,70],['ab','#E8D8B8',112,31,48,70],['ac','#E7D0C3',160,31,48,70],['ab','#E8D8B8',42,101,70,48],['b²','#B7C8B0',112,101,48,48],['bc','#E7D0C3',160,101,48,48],['ac','#E7D0C3',42,149,70,48],['bc','#E7D0C3',112,149,48,48],['c²','#D9B96D',160,149,48,48]].map(([label,fill,x,y,w,h])=>`<g class="geo-part"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#6B5935"/><title>${label}: this region is the product of its side lengths. The two matching off-diagonal regions together contribute 2${label.replace(/^[abc]/,'')} where applicable.</title><text x="${x+w/2}" y="${y+h/2}">${label}</text></g>`).join('')}<text x="155" y="216" text-anchor="middle" class="geo-small">a² + b² + c² + 2ab + 2ac + 2bc</text></svg>`;
    else if(key==='cube-binomial-difference')svg=`<svg class="geo-svg" viewBox="0 0 310 190" role="img" aria-label="Signed terms in the cube of a difference"><text x="155" y="17" text-anchor="middle" class="geo-caption">Expand (a − b)³</text>${[['a³','#D9B96D',24],['−3a²b','#E8D8B8',96],['+3ab²','#B7C8B0',168],['−b³','#E7D0C3',240]].map(([label,fill,x])=>`<g class="geo-part"><rect x="${x}" y="50" width="62" height="62" rx="6" fill="${fill}" stroke="#6B5935"/><title>${label}: ${label==='a³'?'the full a cube remains.':label==='−3a²b'?'subtract three equal cuboids with volume a squared times b.':label==='+3ab²'?'add three equal cuboids with volume a times b squared.':'subtract the b cube.'}</title><text x="${x+31}" y="82">${label}</text></g>`).join('')}<text x="155" y="151" text-anchor="middle" class="geo-small">a³ − 3a²b + 3ab² − b³</text><text x="155" y="171" text-anchor="middle" class="geo-small">Signs alternate because the second term is −b.</text></svg>`;
    else if(key==='square-sum')svg=`<svg class="geo-svg" viewBox="0 0 310 235" role="img" aria-label="Square divided into a squared, ab, ab and b squared areas"><text x="156" y="17" text-anchor="middle" class="geo-caption">side = a + b</text><rect x="58" y="34" width="132" height="132" rx="2" fill="#D9B96D" stroke="#6B5935"/><g class="geo-part"><rect x="58" y="34" width="78" height="78" fill="#D8B66A" stroke="#7A6335"/><title>a²: the a by a square contributes area a squared.</title><text x="97" y="77">a²</text></g><g class="geo-part"><rect x="136" y="34" width="54" height="78" fill="#E8D8B8" stroke="#7A6335"/><title>ab: a rectangle with sides a and b has area ab.</title><text x="163" y="77">ab</text></g><g class="geo-part"><rect x="58" y="112" width="78" height="54" fill="#E7D0C3" stroke="#7A6335"/><title>ab: the rotated b by a rectangle also has area ab.</title><text x="97" y="143">ab</text></g><g class="geo-part"><rect x="136" y="112" width="54" height="54" fill="#B7C8B0" stroke="#7A6335"/><title>b²: the b by b square contributes area b squared.</title><text x="163" y="143">b²</text></g><path d="M58 25V30 M136 25V30 M190 25V30 M48 34H53 M48 112H53 M48 166H53" stroke="#37465A"/><text x="97" y="190" text-anchor="middle" class="geo-small">a</text><text x="163" y="190" text-anchor="middle" class="geo-small">b</text><text x="30" y="77" class="geo-small">a</text><text x="30" y="145" class="geo-small">b</text></svg>`;
    else if(key==='square-difference')svg=`<svg class="geo-svg" viewBox="0 0 310 220" role="img" aria-label="An a by a square with two strips removed and the overlap restored"><text x="150" y="17" text-anchor="middle" class="geo-caption">Start with a², remove two ab strips</text><rect x="65" y="35" width="150" height="150" fill="#D9B96D" fill-opacity=".25" stroke="#6B5935" stroke-width="2"/><g class="geo-part"><rect x="65" y="35" width="150" height="60" fill="#E8D8B8" stroke="#6B5935"/><title>−ab: remove a horizontal strip with dimensions a by b.</title><text x="140" y="65">−ab</text></g><g class="geo-part"><rect x="155" y="35" width="60" height="150" fill="#E7D0C3" stroke="#6B5935"/><title>−ab: remove a vertical strip with dimensions b by a. Its top-right overlap is counted in both strips.</title><text x="185" y="130">−ab</text></g><g class="geo-part"><rect x="155" y="35" width="60" height="60" fill="#B7C8B0" stroke="#6B5935"/><title>+b²: the b-by-b corner was removed twice, so add it back once.</title><text x="185" y="65">+b²</text></g><g class="geo-part"><rect x="65" y="95" width="90" height="90" fill="#D9B96D" stroke="#6B5935"/><title>(a − b)²: the remaining lower-left square has both sides equal to a minus b.</title><text x="110" y="140">(a−b)²</text></g><text x="150" y="207" text-anchor="middle" class="geo-small">a² − 2ab + b² = (a − b)²</text></svg>`;
    else if(key==='difference-squares')svg=`<svg class="geo-svg" viewBox="0 0 330 210" role="img" aria-label="Difference of square areas rearranged as a rectangle"><g class="geo-part"><rect x="18" y="30" width="115" height="115" fill="#D9B96D" stroke="#6B5935"/><title>a²: area of the large square.</title><text x="75" y="93">a²</text></g><g class="geo-part"><rect x="77" y="89" width="56" height="56" fill="#F4EBDD" stroke="#6B5935"/><title>b²: area of the smaller square removed.</title><text x="105" y="122">b²</text></g><text x="151" y="92" class="geo-caption">rearrange</text><path d="M143 105h36m-8 -6 8 6 -8 6" stroke="#7B6944" fill="none" stroke-width="2"/><g class="geo-part"><rect x="194" y="48" width="112" height="78" fill="#B7C8B0" stroke="#6B5935"/><title>(a − b)(a + b): the rearranged rectangle has side lengths a minus b and a plus b.</title><text x="250" y="92">(a−b)(a+b)</text></g><text x="250" y="145" text-anchor="middle" class="geo-small">same remaining area</text></svg>`;
    else if(key==='squared-binomial-difference')svg=`<svg class="geo-svg" viewBox="0 0 310 190" role="img" aria-label="Difference of the squares of a plus b and a minus b"><g class="geo-part"><rect x="18" y="36" width="80" height="80" fill="#D9B96D" stroke="#6B5935"/><title>(a + b)²: area of the larger square.</title><text x="58" y="78">(a+b)²</text></g><g class="geo-part"><rect x="31" y="49" width="54" height="54" fill="#F7F0E3" stroke="#6B5935"/><title>(a − b)²: area of the smaller square removed from the larger one.</title><text x="58" y="78">(a−b)²</text></g><path d="M111 78h25m-7 -6 7 6 -7 6" stroke="#7B6944" fill="none" stroke-width="2"/><g class="geo-part"><rect x="151" y="62" width="130" height="32" fill="#B7C8B0" stroke="#6B5935"/><title>4ab: the remaining difference equals a rectangle with sides 2a and 2b.</title><text x="216" y="78">4ab = (2a)(2b)</text></g><text x="155" y="146" text-anchor="middle" class="geo-small">(a+b)² − (a−b)² = 4ab</text><text x="155" y="164" text-anchor="middle" class="geo-small">Difference of areas equals the rearranged rectangle.</text></svg>`;
    else if(key==='square-ending-5')svg=`<svg class="geo-svg" viewBox="0 0 310 180" role="img" aria-label="Square ending in five shortcut"><g class="geo-part"><rect x="24" y="34" width="78" height="78" fill="#D9B96D" stroke="#6B5935"/><title>10a: tens part of the number 10a plus 5.</title><text x="63" y="79">10a</text></g><g class="geo-part"><rect x="102" y="34" width="60" height="78" fill="#E8D8B8" stroke="#6B5935"/><title>5: the units digit is five.</title><text x="132" y="79">5</text></g><text x="183" y="70" class="geo-caption">a × (a + 1)</text><text x="183" y="96" class="geo-caption">then append 25</text><text x="155" y="148" text-anchor="middle" class="geo-small">Example: 35² = 3 × 4 × 100 + 25 = 1225</text></svg>`;
    else if(key==='next-square')svg=`<svg class="geo-svg" viewBox="0 0 310 190" role="img" aria-label="L-shaped border added to a square"><g class="geo-part"><rect x="36" y="32" width="90" height="90" fill="#D9B96D" stroke="#6B5935"/><title>n²: the original n by n square.</title><text x="80" y="82">n²</text></g><g class="geo-part"><rect x="126" y="32" width="34" height="124" fill="#E8D8B8" stroke="#6B5935"/><title>n: first added strip, one unit wide and n units long, plus the corner.</title><text x="143" y="90">n</text></g><g class="geo-part"><rect x="36" y="122" width="90" height="34" fill="#B7C8B0" stroke="#6B5935"/><title>n: second added strip, n units long and one unit wide.</title><text x="80" y="144">n</text></g><g class="geo-part"><rect x="126" y="122" width="34" height="34" fill="#E7D0C3" stroke="#6B5935"/><title>1: the corner unit square completes the border.</title><text x="143" y="144">1</text></g><text x="190" y="83" class="geo-caption">added border</text><text x="190" y="106" class="geo-caption">= 2n + 1</text><text x="155" y="179" text-anchor="middle" class="geo-small">(n + 1)² = n² + 2n + 1</text></svg>`;
    else if(key==='cube-sum')svg=`<svg class="geo-svg" viewBox="0 0 310 190" role="img" aria-label="Schematic volume decomposition of a cube with edge a plus b"><text x="155" y="16" text-anchor="middle" class="geo-caption">schematic volume groups (not to scale)</text>${[['a³','#D9B96D',24,33],['3a²b','#E8D8B8',164,33],['3ab²','#E7D0C3',24,94],['b³','#B7C8B0',164,94]].map(([label,fill,x,y])=>`<g class="geo-part"><rect x="${x}" y="${y}" width="122" height="48" rx="5" fill="${fill}" stroke="#6B5935"/><title>${label}: ${data.parts.find(p=>p[0]===label)?.[1]||'Volume contribution in the cube partition.'}</title><text x="${x+61}" y="${y+29}">${label}</text></g>`).join('')}<text x="155" y="170" text-anchor="middle" class="geo-small">a³ + 3a²b + 3ab² + b³</text></svg>`;
    else if(key==='next-cube')svg=`<svg class="geo-svg" viewBox="0 0 310 190" role="img" aria-label="The added shell between consecutive cube numbers"><text x="155" y="17" text-anchor="middle" class="geo-caption">Growth from (n − 1)³ to n³</text><g class="geo-part"><rect x="24" y="47" width="86" height="86" rx="5" fill="#D9B96D" stroke="#6B5935"/><title>(n − 1)³: volume of the previous cube.</title><text x="67" y="91">(n−1)³</text></g><path d="M120 90h34m-8 -6 8 6 -8 6" stroke="#7B6944" fill="none" stroke-width="2"/><g class="geo-part"><rect x="166" y="47" width="120" height="86" rx="5" fill="#B7C8B0" stroke="#6B5935"/><title>3n² − 3n + 1: the added volume that turns the previous cube into an n by n by n cube.</title><text x="226" y="91">3n²−3n+1</text></g><text x="155" y="159" text-anchor="middle" class="geo-small">n³ = (n − 1)³ + 3n² − 3n + 1</text><text x="155" y="176" text-anchor="middle" class="geo-small">The added shell is the difference between consecutive cubes.</text></svg>`;
    else if(key==='sum-cubes-factor')svg=`<svg class="geo-svg" viewBox="0 0 310 190" role="img" aria-label="Sum of cubes factorisation"><g class="geo-part"><rect x="18" y="48" width="78" height="60" rx="5" fill="#D9B96D" stroke="#6B5935"/><title>a³ + b³: the sum of two cube volumes.</title><text x="57" y="78">a³ + b³</text></g><path d="M103 78h20m-7 -6 7 6 -7 6" stroke="#7B6944" fill="none" stroke-width="2"/><g class="geo-part"><rect x="132" y="38" width="158" height="42" rx="5" fill="#B7C8B0" stroke="#6B5935"/><title>a + b: the linear factor.</title><text x="211" y="59">(a + b)</text></g><g class="geo-part"><rect x="132" y="91" width="158" height="42" rx="5" fill="#E8D8B8" stroke="#6B5935"/><title>a² − ab + b²: the quadratic factor; the negative middle term ensures cancellation when expanded.</title><text x="211" y="112">(a² − ab + b²)</text></g><text x="155" y="160" text-anchor="middle" class="geo-small">a³ + b³ = (a + b)(a² − ab + b²)</text></svg>`;
    else if(key==='three-cube-identity')svg=`<svg class="geo-svg" viewBox="0 0 310 190" role="img" aria-label="Three-variable cube identity in factored form"><g class="geo-part"><rect x="14" y="43" width="100" height="70" rx="5" fill="#D9B96D" stroke="#6B5935"/><title>a³ + b³ + c³ − 3abc: the four-term expression on the left.</title><text x="64" y="78">a³+b³+c³</text><text x="64" y="95">− 3abc</text></g><path d="M119 78h20m-7 -6 7 6 -7 6" stroke="#7B6944" fill="none" stroke-width="2"/><g class="geo-part"><rect x="147" y="33" width="150" height="40" rx="5" fill="#B7C8B0" stroke="#6B5935"/><title>a + b + c: first factor.</title><text x="222" y="55">(a + b + c)</text></g><g class="geo-part"><rect x="147" y="87" width="150" height="52" rx="5" fill="#E8D8B8" stroke="#6B5935"/><title>a² + b² + c² − ab − bc − ca: second factor.</title><text x="222" y="113">(a²+b²+c²−ab−bc−ca)</text></g><text x="155" y="165" text-anchor="middle" class="geo-small">If a + b + c = 0, then a³ + b³ + c³ = 3abc.</text></svg>`;
    else if(key==='cube-difference')svg=`<svg class="geo-svg" viewBox="0 0 310 190" role="img" aria-label="Difference of cubes factorisation"><g class="geo-part"><rect x="18" y="48" width="78" height="60" rx="5" fill="#D9B96D" stroke="#6B5935"/><title>a³ − b³: difference between two cube volumes.</title><text x="57" y="78">a³ − b³</text></g><path d="M103 78h20m-7 -6 7 6 -7 6" stroke="#7B6944" fill="none" stroke-width="2"/><g class="geo-part"><rect x="132" y="38" width="158" height="42" rx="5" fill="#B7C8B0" stroke="#6B5935"/><title>a − b: difference of the edge lengths.</title><text x="211" y="59">(a − b)</text></g><g class="geo-part"><rect x="132" y="91" width="158" height="42" rx="5" fill="#E8D8B8" stroke="#6B5935"/><title>a² + ab + b²: quadratic factor completing the difference-of-cubes product.</title><text x="211" y="112">(a² + ab + b²)</text></g><text x="155" y="160" text-anchor="middle" class="geo-small">a³ − b³ = (a − b)(a² + ab + b²)</text></svg>`;
    else if(key==='pythagorean')svg=`<svg class="geo-svg" viewBox="0 0 310 215" role="img" aria-label="Right triangle with three true square regions on its sides"><path d="M70 140 L70 84 L126 140 Z" fill="#F5EBD7" stroke="#6B5935" stroke-width="2"/><g class="geo-part"><path d="M70 140 L70 84 L14 84 L14 140 Z" fill="#D9B96D" fill-opacity=".8" stroke="#6B5935"/><title>a²: a square with side equal to the first perpendicular side; its area is a squared.</title><text x="42" y="112">a²</text></g><g class="geo-part"><path d="M70 140 L126 140 L126 196 L70 196 Z" fill="#B7C8B0" fill-opacity=".9" stroke="#6B5935"/><title>b²: a square with side equal to the second perpendicular side; its area is b squared.</title><text x="98" y="168">b²</text></g><g class="geo-part"><path d="M70 84 L126 140 L182 84 L126 28 Z" fill="#E7D0C3" stroke="#6B5935"/><title>c²: a square built on the hypotenuse; its area equals the sum of the two smaller square areas.</title><text x="126" y="84">c²</text></g><path d="M70 128v12h12" fill="none" stroke="#6B5935" stroke-width="1.5"/><text x="218" y="73" class="geo-caption">a² + b²</text><text x="218" y="94" class="geo-caption">= c²</text><text x="155" y="209" text-anchor="middle" class="geo-small">The squares are schematic; their side lengths match the triangle sides.</text></svg>`
    return `<div class="geo-panel"><h4>${esc(data.title)}</h4><p>${esc(data.caption)}</p>${svg}${common(data.parts)}</div>`;
  }
  function cellAtlasSvg(){return `<svg class="cell-atlas-svg" viewBox="0 0 760 330" role="img" aria-label="Transparent-background plant and animal cell diagrams; hover or focus on parts for labels"><g transform="translate(18 22)"><rect x="0" y="20" width="330" height="250" rx="26" fill="#E8E8C9" fill-opacity=".38" stroke="#72835F" stroke-width="10"><title>Cell wall: rigid outer support made mainly of cellulose in plant cells.</title></rect><rect x="12" y="32" width="306" height="226" rx="20" fill="#DFE9D0" fill-opacity=".3" stroke="#547A60" stroke-width="3"><title>Cell membrane: selectively controls what enters and leaves the cell.</title></rect><rect x="100" y="95" width="152" height="130" rx="17" fill="#B9D7D3" fill-opacity=".75" stroke="#5B8A88" stroke-width="2"><title>Central vacuole: stores cell sap and helps maintain turgor pressure.</title></rect><circle cx="68" cy="91" r="27" fill="#D6BDD6" stroke="#87628B" stroke-width="2"><title>Nucleus: contains most of the cell's DNA and helps control cell activities.</title></circle><circle cx="68" cy="91" r="9" fill="#8F6B99"><title>Nucleolus: assembles ribosomal subunits.</title></circle><g fill="#A7BE76" stroke="#547A60" stroke-width="2"><ellipse cx="275" cy="80" rx="24" ry="12"><title>Chloroplast: contains chlorophyll and is a site of photosynthesis.</title></ellipse><ellipse cx="270" cy="224" rx="24" ry="12"><title>Chloroplast: photosynthetic plastid in plant and algal cells.</title></ellipse></g><g fill="#E9B88E" stroke="#A26C4B" stroke-width="2"><ellipse cx="50" cy="190" rx="22" ry="12"><title>Mitochondrion: carries out much of aerobic respiration and ATP production.</title></ellipse></g><path d="M82 142q20 -18 42 0t42 0" stroke="#9D7F55" stroke-width="5" fill="none"><title>Endoplasmic reticulum: membrane network involved in protein or lipid processing.</title></path><g class="cell-labels"><text x="68" y="130">Nucleus</text><text x="176" y="166">Central vacuole</text><text x="275" y="60">Chloroplast</text><text x="54" y="214">Mitochondrion</text><text x="144" y="154">ER</text></g><text x="165" y="290" text-anchor="middle" class="cell-title">PLANT CELL</text></g><g transform="translate(410 22)"><path d="M160 17 C242 17 314 82 309 157 C304 232 238 276 157 264 C68 251 9 205 13 133 C17 61 79 17 160 17Z" fill="#E8D8CF" fill-opacity=".45" stroke="#8A6D7B" stroke-width="4"><title>Cell membrane: flexible boundary that controls exchange with surroundings.</title></path><circle cx="149" cy="137" r="44" fill="#D6BDD6" stroke="#87628B" stroke-width="3"><title>Nucleus: contains genetic material and regulates cell activity.</title></circle><circle cx="149" cy="137" r="14" fill="#8F6B99"><title>Nucleolus: produces ribosomal subunits.</title></circle><g fill="#E9B88E" stroke="#A26C4B" stroke-width="2"><ellipse cx="65" cy="81" rx="28" ry="14"><title>Mitochondrion: releases usable energy during aerobic respiration.</title></ellipse><ellipse cx="240" cy="202" rx="28" ry="14"><title>Mitochondrion: site of many reactions that produce ATP.</title></ellipse></g><g fill="none" stroke="#65899A" stroke-width="5"><path d="M183 66q22 -15 39 0t37 0M183 78q22 -15 39 0t37 0"><title>Rough endoplasmic reticulum: ribosome-studded membranes that help make proteins.</title></path><path d="M36 179q17 -15 32 0t32 0M36 191q17 -15 32 0t32 0"><title>Smooth endoplasmic reticulum: helps make lipids and performs other cell functions.</title></path></g><g fill="#CDAA69" stroke="#8B7047" stroke-width="2"><path d="M206 132q32 -10 45 8q-13 18 -45 8q-13 -8 0 -16Z"><title>Golgi apparatus: modifies, sorts and packages proteins and lipids.</title></path><circle cx="83" cy="220" r="11"><title>Lysosome: enzyme-filled compartment for digestion and recycling.</title></circle></g><g fill="#627A9A"><circle cx="222" cy="103" r="3"><title>Ribosomes: build proteins; some are free and some are attached to rough ER.</title></circle><circle cx="237" cy="112" r="3"/><circle cx="251" cy="103" r="3"/></g><g class="cell-labels"><text x="65" y="55">Mitochondrion</text><text x="149" y="188">Nucleus</text><text x="225" y="160">Golgi</text><text x="83" y="244">Lysosome</text><text x="260" y="47">Rough ER</text><text x="70" y="207">Smooth ER</text></g><text x="165" y="290" text-anchor="middle" class="cell-title">ANIMAL CELL</text></g></svg>`;}
  function atomicModelsSvg(){return `<svg class="atomic-models-svg" viewBox="0 0 720 205" role="img" aria-label="Schematic comparison of Thomson, Rutherford and Bohr atomic models"><g transform="translate(20 10)"><circle cx="95" cy="78" r="60" fill="#E8D8B8" fill-opacity=".48" stroke="#9C835B" stroke-width="2"><title>Thomson model: a diffuse sphere of positive charge.</title></circle>${[[60,48],[118,39],[85,94],[128,105],[49,109]].map(([x,y])=>`<g class="atomic-electron"><circle cx="${x}" cy="${y}" r="7" fill="#6E849E"/><title>Electron embedded in the positively charged sphere.</title><text x="${x}" y="${y+3}" class="atomic-minus">−</text></g>`).join('')}<text x="95" y="164" text-anchor="middle" class="atomic-caption">THOMSON</text><text x="95" y="179" text-anchor="middle" class="atomic-subcaption">plum pudding</text></g><g transform="translate(260 10)"><circle cx="95" cy="78" r="60" fill="none" stroke="#B9A27A" stroke-dasharray="3 5" stroke-width="1.5"><title>Rutherford model: most of the atom is empty space.</title></circle><circle cx="95" cy="78" r="13" fill="#C78F86" stroke="#8E5B56" stroke-width="2"><title>Small, dense, positively charged nucleus containing most of the atom's mass.</title></circle><g class="atomic-electron"><circle cx="95" cy="18" r="7" fill="#6E849E"/><title>Electron shown schematically around the central nucleus.</title></g><g class="atomic-electron"><circle cx="155" cy="78" r="7" fill="#6E849E"/><title>Electron shown schematically around the central nucleus.</title></g><g class="atomic-electron"><circle cx="57" cy="124" r="7" fill="#6E849E"/><title>Electron shown schematically around the central nucleus.</title></g><text x="95" y="164" text-anchor="middle" class="atomic-caption">RUTHERFORD</text><text x="95" y="179" text-anchor="middle" class="atomic-subcaption">nuclear model</text></g><g transform="translate(500 10)"><circle cx="95" cy="78" r="18" fill="none" stroke="#B58D50" stroke-width="2"><title>First allowed energy level (shell) in the Bohr model.</title></circle><circle cx="95" cy="78" r="43" fill="none" stroke="#B58D50" stroke-width="2"><title>Second allowed energy level (shell) in the Bohr model.</title></circle><circle cx="95" cy="78" r="60" fill="none" stroke="#B58D50" stroke-width="2"><title>Outer schematic allowed energy level.</title></circle><circle cx="95" cy="78" r="10" fill="#C78F86" stroke="#8E5B56" stroke-width="2"><title>Central positive nucleus.</title></circle><g class="atomic-electron"><circle cx="95" cy="35" r="7" fill="#6E849E"/><title>Electron on an allowed energy level; transitions between levels involve absorption or emission.</title></g><g class="atomic-electron"><circle cx="155" cy="78" r="7" fill="#6E849E"/><title>Electron on an outer allowed energy level.</title></g><text x="95" y="164" text-anchor="middle" class="atomic-caption">BOHR</text><text x="95" y="179" text-anchor="middle" class="atomic-subcaption">quantised shells</text></g></svg>`;}
  function renderStudyGuide(g,index){
    const flow=g.flow?`<div class="cycle-flow">${g.flow.map((step,i)=>`<div class="cycle-step"><b>${i+1}</b><span>${esc(step)}</span></div>${i<g.flow.length-1?'<span class="cycle-arrow">→</span>':''}`).join('')}</div>`:'';
    const diagram=g.diagram==='cell-atlas'?cellAtlasSvg():g.diagram==='plant-animal'?cellAtlasSvg():g.diagram==='atomic-models'?atomicModelsSvg():'';
    const compare=g.compare?`<div class="table-scroll vault-table-wrap"><table class="vault-table"><thead><tr>${g.compare.headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${g.compare.rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
    const sections=g.sections.map(sec=>`<section class="vault-guide-section"><h4>${esc(sec.heading)}</h4>${sec.equation?`<div class="vault-equation">${esc(sec.equation)}</div>`:''}${sec.body?`<p>${esc(sec.body)}</p>`:''}${sec.example?`<div class="vault-example"><b>Example</b><p>${esc(sec.example)}</p></div>`:''}${sec.steps?`<ol>${sec.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}${sec.points?`<ul>${sec.points.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</section>`).join('');
    return `<details class="vault-guide-card"><summary><span class="vault-guide-index">${String(index+1).padStart(2,'0')}</span><span class="vault-guide-title"><b>${esc(g.title)}</b><small>${esc(g.subtitle||'Study notes and explanations')}</small></span><span class="vault-guide-open">VIEW ↗</span></summary><div class="vault-guide-content">${diagram}${flow}${compare}${sections}${g.note?`<p class="vault-note">${esc(g.note)}</p>`:''}</div></details>`;
  }
  function formulaCards(rows){return rows.length?rows.map(f=>{const mathIdentity=formulaSubject(f)==='Mathematics'&&(/identity|theorem|square of|difference of.*square|squared binomial|near-base square|cube of|sum of cubes|difference of cubes|two-digit square|near-100 square|near-base square|ending in 5|next perfect square|perfect square|perfect cube|consecutive cubes|three-cube/i.test(`${f.title} ${f.expression}`));const key=geometryKeyForFormula(f);const geometry=mathIdentity&&key?geoSvg(key):'';return `<article class="formula-card"><div class="formula-card-main"><b>${esc(f.title)}</b><div class="formula-expression">${esc(f.expression)}</div><small>${esc(f.explanation||'')}</small>${geometry?`<details class="geo-disclosure"><summary>GEOMETRIC APPROACH <span>＋</span></summary>${geometry}</details>`:''}</div>${f.builtin?'':'<div class="row-actions"><button class="btn btn-quiet small" data-action="delete-row" data-table="formulas" data-id="'+esc(f.id)+'" aria-label="Delete formula">×</button></div>'}</article>`;}).join(''):'<div class="empty">No formulas in this section yet.</div>';}
  function formulaListHtml(rows){
    const groups=['Mathematics','Physics','Chemistry','Biology'];
    const content=window.ASTRA_VAULT_STUDY_CONTENT||{guides:[]};
    return groups.map(group=>{const selected=rows.filter(f=>formulaSubject(f)===group),guides=(content.guides||[]).filter(g=>g.subject===group);const desc={Mathematics:'Algebraic identities, square and cube shortcuts, geometry, mensuration and statistics',Physics:'Motion, Newton’s laws, kinematics, work, energy, power and electricity',Chemistry:'Atomic foundations, historical atomic models, chemical laws and calculations',Biology:'Cell biology, life processes, cycles, organisation and classification'}[group];return `<section class="formula-subject-section" data-formula-section="${group}"><div class="formula-section-heading"><span>${group==='Mathematics'?'∑':group==='Physics'?'⌁':group==='Chemistry'?'⚗':'✿'}</span><div><h3>${group.toUpperCase()}</h3><small>${desc}</small></div><b>${selected.length+guides.length}</b></div>${formulaCards(selected)}${guides.length?`<div class="vault-guides-heading">DETAILED STUDY MATERIAL <span>${guides.length} TOPICS</span></div><div class="vault-guide-grid">${guides.map((g,i)=>renderStudyGuide(g,i)).join('')}</div>`:''}</section>`;}).join('');
  }
  function chemistryElementsTable(){return `<div class="table-scroll chemistry-table-wrap"><table class="chemistry-elements-table"><thead><tr><th>Atomic No.</th><th>Element</th><th>Symbol</th><th>Common valency</th><th>Atomic mass (u)</th></tr></thead><tbody>${ELEMENTS_1_30.map(e=>`<tr><td>${e.z}</td><td>${e.name}</td><td><b>${e.symbol}</b></td><td>${e.valency}</td><td>${e.mass}</td></tr>`).join('')}</tbody></table></div><p class="tiny muted">Valencies shown are common school-level valencies; several transition elements have variable oxidation states. Atomic masses are rounded standard values.</p>`;}
  async function renderFormulas(){
    const formulas=await getFormulaLibrary();
    const guideCount=window.ASTRA_VAULT_STUDY_CONTENT?.guides?.length||0;
    content.innerHTML=heading('REFERENCE LIBRARY','Formula Vault','A visual study library for Mathematics, Physics, Chemistry and Biology.',`<button class="btn btn-secondary" data-action="periodic-open">Open periodic table ↗</button>`)+
      `<div class="vault-intro card dark"><div><div class="eyebrow">ASTRA STUDY REFERENCE</div><h2>Understand the idea. Then remember the formula.</h2><p>Open a mathematical identity for its geometric area or volume model. Expand study cards for derivations, diagrams, comparisons and exam-ready notes.</p></div><div class="vault-intro-stats"><b>${formulas.length}</b><span>FORMULA REFERENCES</span><b>${guideCount}</b><span>DETAILED TOPICS</span></div></div>`+
      `<div class="formula-vault-layout"><div class="card formula-add-card">${cardHead('ADD A FORMULA','PERSONAL REFERENCE')}<form id="formula-form" class="grid"><label class="field"><span>FORMULA TITLE</span><input class="control" id="formula-title" required placeholder="e.g. Work done"></label><label class="field"><span>EXPRESSION</span><input class="control" id="formula-expression" required placeholder="W = Fs cos θ"></label><label class="field"><span>SUBJECT</span><select class="control" id="formula-category"><option>Mathematics</option><option>Physics</option><option>Chemistry</option><option>Biology</option></select></label><label class="field"><span>EXPLANATION</span><textarea class="control" id="formula-explanation" placeholder="What it means and when to use it"></textarea></label><button class="btn btn-primary" type="submit">Save formula</button></form><p class="tiny muted">Personal formulas are saved to your account. Core reference material is available to everyone.</p></div><div class="card formula-library-card">${cardHead('FORMULA COLLECTION',`${formulas.length} REFERENCES · ${guideCount} STUDY TOPICS`)}<input class="search-input" id="formula-search" placeholder="Search formulas, derivations, cycles and organelles…"><div id="formula-list">${formulaListHtml(formulas)}</div></div></div>
      <section class="card chemistry-reference-card">${cardHead('CHEMISTRY · ELEMENTS 1–30','ATOMIC NUMBER · VALENCY · ATOMIC MASS')}${chemistryElementsTable()}<button class="btn btn-secondary" data-action="periodic-open">Explore periodic table ↗</button></section>`;
  }
  async function renderNotes(){let n;try{const notes=await selectRows('notes',{filters:{user_id:currentId(),title:'ASTRA SCRIPT'},limit:1});n=notes[0]||{title:'ASTRA SCRIPT',body:''};}catch(err){if(!['42P01','PGRST205','42703'].includes(err?.code)&&!/notes.*(not found|does not exist)/i.test(err?.message||''))throw err;n={title:'ASTRA SCRIPT',body:localStorage.getItem(notesStorageKey())||'',local_only:true};}content.innerHTML=heading('QUICK CAPTURE','ASTRA SCRIPT','A personal scratchpad that saves to your account.')+`<div class="card"><div class="card-head"><input id="note-title" class="notes-title" value="ASTRA SCRIPT" readonly><span class="tag">AUTOSAVE READY</span></div><textarea id="note-body" class="notes-editor" placeholder="Write your thoughts, plans, reminders and ideas here…">${esc(n.body)}</textarea><div class="form-actions"><button class="btn btn-primary" data-action="save-note" data-id="${n.id||''}">Save note</button><span id="note-status" class="tiny muted" style="align-self:center">${n.updated_at?'Last saved '+shortTime(n.updated_at):'Not saved yet'}</span></div></div>`;}
  async function renderAnnouncements(){const fetched=await selectRows('announcements',{order:'created_at',ascending:false,limit:200});const rows=uniqueRows(fetched.filter(a=>isStaff()||!a.target_class||String(a.target_class).toLowerCase()===String(profile.class_name||'').toLowerCase()),a=>[String(a.title||'').trim().toLowerCase(),String(a.body||'').trim().replace(/\s+/g,' ').toLowerCase(),String(a.target_class||'').trim().toLowerCase(),String(a.created_at||'').slice(0,10)].join('|'));content.innerHTML=heading('SCHOOL BOARD','Announcements','Important updates from your teachers and school team.',`<button class="btn btn-secondary" data-page="groupchat">Open Class Group Chat ↗</button>`)+`${isStaff()?`<div class="card" style="margin-bottom:16px">${cardHead('PUBLISH AN ANNOUNCEMENT','STAFF')}<form id="announcement-form" class="grid"><div class="field-grid"><label class="field"><span>TITLE</span><input id="announcement-title" class="control" required placeholder="Announcement title"></label><label class="field"><span>CLASS TARGET (OPTIONAL)</span><select id="announcement-class" class="control"><option value="">All classes</option><option>9A</option><option>9B</option><option>10A</option></select></label></div><label class="field"><span>MESSAGE</span><textarea id="announcement-body" class="control" required maxlength="3000" placeholder="Write the announcement…"></textarea></label><button class="btn btn-primary" type="submit">Publish announcement</button></form></div>`:''}<div class="grid">${rows.map(a=>`<article class="card dark"><div class="card-head"><span class="tag dark">${a.target_class?`CLASS ${esc(a.target_class)}`:'ALL STUDENTS'}</span><span class="muted-text">${fmtDate(a.created_at)}</span></div><h3 style="font-size:17px">${esc(a.title||'Announcement')}</h3><p class="muted-text" style="line-height:1.8;white-space:pre-wrap">${esc(a.body)}</p></article>`).join('')||'<div class="card dark empty">No announcements have been posted yet.</div>'}</div>`;}
  async function renderMessages(){
    const [people,all]=await Promise.all([getDirectory(),selectRows('direct_messages',{order:'created_at',ascending:true,limit:500})]);
    const contacts=people.filter(canDirectMessage);
    if(!currentDmId||!contacts.some(p=>p.id===currentDmId))currentDmId=contacts[0]?.id||null;
    const selected=contacts.find(p=>p.id===currentDmId);
    const msgs=uniqueRows(all.filter(m=>(m.sender_id===currentId()&&m.recipient_id===currentDmId)||(m.sender_id===currentDmId&&m.recipient_id===currentId())),m=>messageDisplayKey(m,'direct'));
    const selfPerson={...profile,avatarUrl:profilePhotoUrl||profile.avatar_data||null};
    const messageHtml=msgs.map(m=>{
      const mine=m.sender_id===currentId(),person=mine?selfPerson:selected;
      return `<div class="chat-message-row ${mine?'outgoing':'incoming'}">${chatAvatarHtml(person,'message-avatar')}<article class="bubble ${mine?'mine':''}"><div class="chat-message-body">${esc(m.body)}</div><small>${mine?'You':esc(selected?.display_name||'User')} · ${shortTime(m.created_at)}${m.edited_at?' · Edited':''}</small><div class="chat-message-actions">${mine?`<button class="btn btn-quiet small" data-action="edit-message" data-kind="direct" data-id="${m.id}" data-body="${esc(m.body)}">Edit</button>`:`<button class="btn btn-quiet small" data-action="report-message" data-kind="direct" data-id="${m.id}">Report</button>`}</div></article></div>`;
    }).join('');
    content.innerHTML=heading('PRIVATE CONVERSATIONS','Messages','Direct conversations between approved ASTRA accounts.',`<button class="btn btn-quiet small" data-action="message-guidelines" aria-label="Messaging guidelines" title="Messaging guidelines">ⓘ</button>`)+
      `<div class="card dark chat-layout chat-layout-optimised"><aside class="chat-sidebar"><div class="chat-sidebar-head"><b>PINNED · UP TO 5</b><span>${Math.min(5,pinnedDmIds.length)}/5</span></div>${contacts.filter(p=>pinnedDmIds.includes(p.id)).map(p=>`<button type="button" class="chat-person pinned-person ${p.id===currentDmId?'active':''}" data-action="select-dm" data-id="${p.id}"><span class="chat-person-detail"><b>${esc(p.display_name)}</b></span></button>`).join('')||'<div class="tiny muted">Pin people from search.</div>'}<div class="chat-sidebar-head" style="margin-top:14px"><b>FIND PEOPLE</b><span>${contacts.length} accounts</span></div><input class="search-input" id="people-search" placeholder="Search eligible people…"><div id="people-search-results"></div></aside><section class="chat-window"><div class="chat-window-head">${selected?chatAvatarHtml(selected,'header-avatar'):''}<div class="chat-window-title"><h3>${selected?esc(selected.display_name):'Select a conversation'}</h3><small>Private conversation</small></div>${selected?`<button class="btn btn-quiet small" data-action="toggle-pin-dm" data-id="${selected.id}">${pinnedDmIds.includes(selected.id)?'Unpin':'Pin person'}</button>`:''}<span class="tag dark">PRIVATE</span></div><div class="chat-messages" id="dm-messages">${messageHtml||'<div class="empty">No messages yet. Start the conversation.</div>'}</div><form id="dm-form" class="chat-compose chat-compose-optimised"><input id="dm-body" class="chat-message-input" maxlength="2000" placeholder="Write a message…" ${selected?'':'disabled'} required>${chatEmojiTools('dm-body')}<button class="btn btn-primary" type="submit" ${selected?'':'disabled'}>Send ↗</button></form><p class="tiny muted chat-safety-note">Keep conversations respectful and school-appropriate. Report concerns to a trusted teacher or administrator.</p></section></div>`;
    const box=$('#dm-messages');if(box)box.scrollTop=box.scrollHeight;
  }
  async function renderGroupChat(fromPoll=false){
    const oldBox=$('#group-messages'),oldTop=oldBox?.scrollTop||0,wasAtBottom=oldBox?oldBox.scrollHeight-oldBox.scrollTop-oldBox.clientHeight<70:true;
    const people=await getDirectory();
    const classes=[...new Set(['9A','9B','10A',...people.filter(p=>p.role==='student'&&p.class_name).map(p=>p.class_name)].filter(Boolean))].sort((a,b)=>a.localeCompare(b));
    const staffRooms=['staff',...classes];
    if(isStaff()&&(!selectedGroupRoom||!staffRooms.includes(selectedGroupRoom)))selectedGroupRoom=classes[0]||'staff';
    const room=roomKey();
    const msgs=uniqueRows(await selectRows('group_messages',{filters:{room_key:room},order:'created_at',ascending:true,limit:200}),m=>messageDisplayKey(m,'group'));
    groupMentionDirectory=roomMembers(people,room);groupLastMessageKey=msgs.length?`${msgs.length}:${msgs.map(m=>`${m.id}:${m.edited_at||''}:${m.body||''}`).join('|')}`:'0';
    const names=new Map(people.map(p=>[p.id,p]));names.set(currentId(),{...profile,avatarUrl:profilePhotoUrl||profile.avatar_data||null});
    const roomChooser=isStaff()?`<label class="field compact-field"><span>OPEN CHAT ROOM</span><select id="group-room-select" class="control"><option value="staff" ${room==='staff'?'selected':''}>Teachers + Admins</option>${classes.map(c=>`<option value="${esc(c)}" ${c===room?'selected':''}>Class ${esc(c)}</option>`).join('')}</select></label>`:'';
    const messageHtml=msgs.map(m=>{
      const mine=m.sender_id===currentId(),person=names.get(m.sender_id)||{display_name:'Member'};
      return `<div class="chat-message-row ${mine?'outgoing':'incoming'}">${chatAvatarHtml(person,'message-avatar')}<article class="bubble ${mine?'mine':''}"><div class="chat-message-body">${esc(m.body)}</div><small>${mine?'You':esc(person.display_name||'Member')} · ${esc(person.role==='teacher'?(person.subject||'Teacher'):person.class_name||'Student')} · ${shortTime(m.created_at)}${m.edited_at?' · Edited':''}</small><div class="chat-message-actions">${mine?`<button class="btn btn-quiet small" data-action="edit-message" data-kind="group" data-id="${m.id}" data-body="${esc(m.body)}">Edit</button>`:`<button class="btn btn-quiet small" data-action="report-message" data-kind="group" data-id="${m.id}">Report</button>`}${isStaff()&&!mine?`<button class="btn btn-quiet small" data-action="delete-row" data-table="group_messages" data-id="${m.id}">Remove</button>`:''}</div></article></div>`;
    }).join('');
    content.innerHTML=heading('CLASS COMMUNITY','Group Chat',`${room==='staff'?'Teachers + Administrators':`Room: ${room}`} · Share updates and helpful reminders.`,`${roomChooser}<button class="btn btn-quiet small" data-action="message-guidelines" aria-label="Messaging guidelines" title="Messaging guidelines">ⓘ</button>`)+
      `<div class="card dark chat-layout chat-layout-optimised"><aside class="chat-sidebar"><div class="chat-sidebar-head"><b>ROOM MEMBERS</b><span>${roomMembers(people,room).length} members</span></div><div class="chat-member-list">${roomMembers(people,room).map(p=>`<div class="chat-person chat-person-action">${chatAvatarHtml(p,'list-avatar')}<span class="chat-person-detail"><b>${esc(p.display_name)}</b><small>${esc(p.role==='teacher'?(p.subject||'Teacher'):p.class_name||'Student')}</small><button class="btn btn-quiet small" data-action="message-member" data-id="${esc(p.id)}">Message privately ↗</button></span></div>`).join('')}</div></aside><section class="chat-window"><div class="chat-window-head"><div class="chat-window-title"><h3>${room==='staff'?'Staff conversation · Teachers + Admins':`Class conversation · ${esc(room)}`}</h3><small>All room members · live updates</small></div><span class="tag dark">LIVE ROOM</span></div><div class="chat-messages" id="group-messages">${messageHtml||'<div class="empty">No messages yet. Start the class conversation.</div>'}</div><form id="group-form" class="chat-compose chat-compose-optimised"><div class="group-compose-input-wrap"><input id="group-body" class="chat-message-input" maxlength="1200" autocomplete="off" placeholder="${room==='staff'?'Message the staff group…':'Message your class…'}" required><div id="group-mention-suggestions" class="group-mention-suggestions hidden" role="listbox" aria-label="Mention suggestions"></div></div>${chatEmojiTools('group-body')}<button class="btn btn-primary" type="submit">Send ↗</button></form><p class="tiny muted chat-safety-note">Type @ only when you want to mention someone. Press ENTER to send. Maximum 1,200 characters.</p></section></div>`;
    const box=$('#group-messages');if(box)box.scrollTop=fromPoll&&!wasAtBottom?oldTop:box.scrollHeight;
  }
  async function updateOwnChatMessage(kind,id,body){
    const table=kind==='direct'?'direct_messages':'group_messages';
    if(isDemo){const row=tableLocal(table).find(x=>x.id===id);if(!row||row.sender_id!==currentId())throw new Error('You can only edit messages you sent.');await updateRow(table,id,{body,edited_at:new Date().toISOString()});return;}
    const {data,error}=await sb.from(table).update({body,edited_at:new Date().toISOString()}).eq('id',id).eq('sender_id',currentId()).select('id').maybeSingle();
    if(error)throw error;if(!data)throw new Error('Message was not updated. Check that the chat-edit SQL patch has been applied and that this is your message.');
  }
  async function renderReports(){
    if(!isStaff())throw new Error('Only authorised staff can review message reports.');
    const [reports,dms,gms]=await Promise.all([
      selectRows('message_reports',{order:'created_at',ascending:false,limit:300}),
      selectRows('direct_messages',{order:'created_at',ascending:false,limit:500}),
      selectRows('group_messages',{order:'created_at',ascending:false,limit:500})
    ]);
    const messageMap=new Map([...dms.map(m=>[`direct:${m.id}`,m]),...gms.map(m=>[`group:${m.id}`,m])]);
    const people=await getDirectory();
    const authorMap=new Map(people.map(p=>[p.id,p.display_name]));
    content.innerHTML=heading('SAFETY & MODERATION','Message Reports','Review messages reported by members. Staff can remove reported content or dismiss a report.')+`<div class="grid">${reports.map(r=>{const msg=messageMap.get(`${r.message_kind}:${r.message_id}`);return `<article class="card dark"><div class="card-head"><span class="tag red">${r.message_kind==='direct'?'PRIVATE MESSAGE':'CLASS CHAT'}</span><span class="muted-text">${shortTime(r.created_at)}</span></div><p class="tiny muted">Reported by ${esc(authorMap.get(r.reporter_id)||'Account')}</p><div class="notice">${esc(msg?.body||'The reported message is no longer available.')}</div><p class="muted-text" style="white-space:pre-wrap"><b>Reason:</b> ${esc(r.reason)}</p><div class="form-actions"><button class="btn btn-quiet small" data-action="dismiss-report" data-id="${r.id}">Dismiss report</button>${msg?`<button class="btn btn-primary small" data-action="remove-reported-message" data-id="${r.id}" data-kind="${r.message_kind}" data-message-id="${r.message_id}">Remove message & close report</button>`:''}</div></article>`;}).join('')||'<div class="card dark empty">No open message reports.</div>'}</div>`;
  }

  // ------------------------- ARCADE -------------------------
  // Self-contained canvas games. Scores are saved privately; no high-score labels
  // are displayed in the arcade navigation or game cards.
  const ARCADE_GAMES = [
    {key:'aero',name:'AeroRush',tag:'FLIGHT',description:'Fly through the narrow gap between each pair of poles.',symbol:'✈'},
    {key:'rex',name:'Age of Rex',tag:'DINO RUNNER',description:'A Chrome-style dinosaur runner. Jump cacti and duck under birds.',symbol:'🦖'},
    {key:'venom',name:'Venom Trail',tag:'SNAKE',description:'Collect energy orbs, grow your trail and avoid collisions.',symbol:'⌁'},
    {key:'apex',name:'Apex Blocks',tag:'BLOCK PUZZLE',description:'A full falling-block puzzle with seven pieces, hold and ghost preview.',symbol:'▦'},
    {key:'pursuit',name:'Pixel Pursuit',tag:'MAZE CHASE',description:'Clear the maze, collect power pellets and outmanoeuvre four ghosts.',symbol:'◉'}
  ];
  function renderGames(){
    content.innerHTML=heading('TAKE A BREAK','Arcade','Five classic-style games, rebuilt for ASTRA NØVA.')+
      `<div class="arcade-page-grid">${ARCADE_GAMES.map(g=>`<article class="arcade-page-card"><div class="arcade-page-icon">${g.symbol}</div><div class="eyebrow">${g.tag}</div><h3>${g.name}</h3><p>${g.description}</p><button class="btn btn-primary small" data-action="launch-game" data-game="${g.key}">PLAY NOW ↗</button></article>`).join('')}<article class="arcade-page-card arcade-album-card"><div class="arcade-page-icon">▧</div><div class="eyebrow">PERSONAL COLLECTION</div><h3>Albums</h3><p>Your private photo collection. Keep your favourite memories and project photos together in one place.</p><button class="btn btn-primary small" data-page="album">OPEN ALBUM ↗</button></article></div>`;
  }
  function renderGameStage(key){
    const game=ARCADE_GAMES.find(x=>x.key===key)||ARCADE_GAMES[0];
    content.innerHTML=heading('ARCADE · GAME SESSION',game.name,game.description)+
      `<div class="game-stage" id="game-stage"><div class="empty">Preparing ${game.name}…</div></div><div class="form-actions"><button class="btn btn-quiet" data-page="games">← Back to arcade</button></div>`;
  }
  function stopGame(){
    if(gameInterval){clearInterval(gameInterval);gameInterval=null;}
    if(gameKeyListener){window.removeEventListener('keydown',gameKeyListener);gameKeyListener=null;}
    if(gameAuxKeyListener){window.removeEventListener('keyup',gameAuxKeyListener);gameAuxKeyListener=null;}
    activeGame=null;
  }
  async function saveScore(key,score){
    const clean=Math.max(0,Math.round(score||0));
    try{const storeKey=`astra_arcade_best_${key}_${currentId()}`;const old=Number(localStorage.getItem(storeKey)||0);localStorage.setItem(storeKey,String(Math.max(old,clean)));}catch{}
    try{await insertRow('game_scores',{user_id:currentId(),game_key:key,score:clean});}catch(err){console.debug('Arcade score could not be synced:',err.message);}
  }
  function arcadeTone(freq=520,duration=.07){
    if(!activeGame||activeGame.muted)return;
    try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;const ctx=arcadeAudioContext||(arcadeAudioContext=new Audio());if(ctx.state==='suspended')ctx.resume();const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(.045,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+duration);osc.connect(gain);gain.connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+duration);}catch{}
  }
  let arcadeAudioContext=null;
  function setupArcadeGame(stage,key,title,description,howTo,controls,width,height,builder,interval=1000/30,extra=''){
    stage.innerHTML=`<div class="arcade-shell" id="arcade-shell">
      <div class="arcade-hud"><div><span class="eyebrow">${title.toUpperCase()}</span><div class="arcade-score-line">SCORE <b id="arcade-score">0</b></div></div><div class="arcade-state" id="arcade-state">READY</div></div>
      <div class="arcade-board-wrap"><canvas id="arcade-canvas" width="${width}" height="${height}" aria-label="${title} game" tabindex="0"></canvas><div class="arcade-overlay" id="arcade-overlay"><div class="arcade-overlay-card"><span class="eyebrow">ASTRA ARCADE</span><h2 id="arcade-overlay-title">${title}</h2><p id="arcade-overlay-copy">${description}</p><div class="arcade-overlay-how"><b>HOW TO PLAY</b><span>${howTo}</span><small>CONTROLS · ${controls}</small></div><button class="btn btn-primary" id="arcade-overlay-button" type="button">START GAME</button></div></div></div>
      <div class="arcade-toolbar"><button class="btn btn-secondary small" type="button" data-arcade-control="pause">PAUSE · P</button><button class="btn btn-secondary small" type="button" data-arcade-control="mute">SOUND ON · M</button><button class="btn btn-quiet small" type="button" data-arcade-control="restart">RESTART · R</button>${extra}</div>
      <div class="arcade-help"><b>CONTROLS</b><span>${controls}</span><span class="muted">P = pause · M = mute · R = restart</span></div>
    </div>`;
    const canvas=$('#arcade-canvas',stage),ctx=canvas.getContext('2d'),overlay=$('#arcade-overlay',stage),overlayTitle=$('#arcade-overlay-title',stage),overlayCopy=$('#arcade-overlay-copy',stage),overlayButton=$('#arcade-overlay-button',stage),scoreNode=$('#arcade-score',stage),stateNode=$('#arcade-state',stage);
    const g={key,title,canvas,ctx,score:0,paused:true,started:false,gameOver:false,muted:false,interval,step:()=>{},draw:()=>{},reset:()=>{},onKey:()=>{},finish:null};
    activeGame=g;
    g.setScore=n=>{g.score=Math.max(0,Math.floor(n));scoreNode.textContent=String(g.score);};
    g.showOverlay=(head,copy,button='RESUME')=>{overlayTitle.textContent=head;overlayCopy.textContent=copy;overlayButton.textContent=button;overlay.classList.remove('hidden');};
    g.start=()=>{if(g.gameOver)return;g.started=true;g.paused=false;overlay.classList.add('hidden');stateNode.textContent='IN PLAY';g.canvas.focus({preventScroll:true});};
    g.pause=()=>{if(g.gameOver)return;g.paused=true;stateNode.textContent='PAUSED';g.showOverlay('PAUSED','Take a moment. Your game is saved in this round.','RESUME');};
    g.resume=()=>{if(g.gameOver)return;g.start();};
    g.togglePause=()=>{if(!g.started){g.start();return;}if(g.paused)g.resume();else g.pause();};
    g.toggleMute=()=>{g.muted=!g.muted;const b=stage.querySelector('[data-arcade-control="mute"]');if(b)b.textContent=g.muted?'SOUND OFF · M':'SOUND ON · M';if(!g.muted)arcadeTone(600,.05);};
    g.end=message=>{if(g.gameOver)return;g.gameOver=true;g.paused=true;stateNode.textContent='ROUND OVER';g.showOverlay('GAME OVER',`${message||'Round complete.'} Final score: ${g.score}.`,'PLAY AGAIN');saveScore(key,g.score);};
    g.restart=()=>{g.gameOver=false;g.started=true;g.paused=false;g.setScore(0);g.reset();stateNode.textContent='IN PLAY';overlay.classList.add('hidden');g.draw();g.canvas.focus({preventScroll:true});};
    g.draw();
    overlayButton.addEventListener('click',()=>{if(g.gameOver)g.restart();else if(g.started&&g.paused)g.resume();else g.start();});
    stage.querySelector('[data-arcade-control="pause"]').addEventListener('click',()=>g.togglePause());
    stage.querySelector('[data-arcade-control="mute"]').addEventListener('click',()=>g.toggleMute());
    stage.querySelector('[data-arcade-control="restart"]').addEventListener('click',()=>g.restart());
    gameKeyListener=e=>{
      if(!activeGame||activeGame!==g)return;
      if(['INPUT','TEXTAREA','SELECT'].includes(e.target?.tagName))return;
      const k=e.key.toLowerCase();
      if(k==='p'){e.preventDefault();g.togglePause();return;}
      if(k==='m'){e.preventDefault();g.toggleMute();return;}
      if(k==='r'){e.preventDefault();g.restart();return;}
      if(!g.started){if([' ','arrowup','enter'].includes(k)){e.preventDefault();g.start();}return;}
      if(g.gameOver||g.paused)return;
      if(g.onKey(e)===true)e.preventDefault();
    };
    window.addEventListener('keydown',gameKeyListener);
    gameInterval=setInterval(()=>{if(!activeGame||activeGame!==g)return;if(!g.paused&&!g.gameOver)g.step();g.draw();},interval);
    return g;
  }
  function launchGame(key){
    stopGame();if(page!=='games'){page='games';$('#page-name').textContent='Arcade';$$('.nav-group').forEach(n=>n.open=n.dataset.group==='FUN');}
    renderGameStage(key);const stage=$('#game-stage');if(!stage)return;
    const specs={
      aero:{title:'AeroRush',description:'Pilot a small aircraft through a tight opening between paired vertical poles.',how:'Keep the plane airborne. Each clean pass through a pole gap earns a point. Touch a pole or the edge of the sky and the run ends.',controls:'SPACE / CLICK / TAP = FLAP'},
      rex:{title:'Age of Rex',description:'A clean, classic offline dinosaur runner.',how:'Run continuously, jump over cactus obstacles and duck beneath low-flying birds. Speed increases as your score rises.',controls:'SPACE / ↑ = JUMP · ↓ = DUCK'},
      venom:{title:'Venom Trail',description:'Guide the growing snake through the neon grid.',how:'Collect each gold orb to grow and earn points. Avoid walls and your own trail.',controls:'ARROW KEYS / WASD'},
      apex:{title:'Apex Blocks',description:'A full falling-block arcade puzzle.',how:'Complete horizontal rows to clear them. Use hold and next-piece previews to plan. The stack reaching the top ends the round.',controls:'← → = MOVE · ↓ = SOFT DROP · ↑ / X = ROTATE · Z = REVERSE ROTATE · SPACE = HARD DROP · C = HOLD'},
      pursuit:{title:'Pixel Pursuit',description:'A classic maze chase with four roaming ghosts.',how:'Collect every pellet. Power pellets let you chase the ghosts briefly. Avoid ghosts while they are active.',controls:'ARROW KEYS / WASD'}
    };
    const s=specs[key]||specs.aero;
    const canvasSize=key==='aero'?[800,440]:key==='rex'?[800,360]:key==='venom'?[420,420]:key==='apex'?[470,600]:[420,420];
    const g=setupArcadeGame(stage,key,s.title,s.description,s.howTo,s.controls,...canvasSize,()=>{},key==='venom'?115:key==='apex'?480:key==='pursuit'?125:1000/30);
    if(key==='aero')buildAeroRush(g);
    else if(key==='rex')buildAgeOfRex(g);
    else if(key==='venom')buildVenomTrail(g);
    else if(key==='apex')buildApexBlocks(g);
    else if(key==='pursuit')buildPixelPursuit(g);
    g.reset();g.draw();
  }
  function buildAeroRush(g){
    const {ctx:c,canvas}=g,w=canvas.width,h=canvas.height,planeX=170;
    let y=h*.48,vy=0,poles=[],ticks=0,passed=0,speed=3.8,flapPulse=0;
    const spawn=()=>{const gap=150,center=115+Math.random()*(h-230);poles.push({x:w+30,width:72,top:center-gap/2,bottom:center+gap/2,scored:false});};
    const flap=()=>{if(!g.started)g.start();if(g.paused||g.gameOver)return;vy=-7.2;flapPulse=7;arcadeTone(650,.045);};
    function reset(){y=h*.48;vy=0;poles=[];ticks=0;passed=0;speed=3.8;flapPulse=0;spawn();g.setScore(0);}
    function step(){ticks++;vy=Math.min(9,vy+.38);y+=vy;if(flapPulse>0)flapPulse--;if(ticks%118===0)spawn();speed=3.8+Math.min(2.2,g.score*.035);for(const p of poles)p.x-=speed;
      for(const p of poles){if(!p.scored&&p.x+p.width<planeX-20){p.scored=true;g.setScore(g.score+1);arcadeTone(820,.06);}const overlaps=planeX+24>p.x&&planeX-24<p.x+p.width;const outsideGap=y-14<p.top||y+14>p.bottom;if(overlaps&&outsideGap){g.end('The plane clipped a pole.');return;}}
      poles=poles.filter(p=>p.x+p.width>-10);if(y<13||y>h-22)g.end('The plane left the flight corridor.');
    }
    function draw(){const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#0b2037');grad.addColorStop(.58,'#234a68');grad.addColorStop(1,'#b18d59');c.fillStyle=grad;c.fillRect(0,0,w,h);
      c.fillStyle='rgba(245,226,185,.8)';c.beginPath();c.arc(660,72,31,0,Math.PI*2);c.fill();
      c.strokeStyle='rgba(242,240,226,.22)';c.lineWidth=3;for(let i=0;i<11;i++){const x=(i*103-ticks*1.1)%(w+120);c.beginPath();c.moveTo(x,50+(i%4)*44);c.lineTo(x+33,50+(i%4)*44);c.stroke();}
      c.fillStyle='#142d41';c.fillRect(0,h-22,w,22);c.fillStyle='#c8a56b';c.fillRect(0,h-23,w,3);
      for(const p of poles){const pole=(x,yy,ww,hh,capY)=>{c.fillStyle='#172c3b';c.fillRect(x+5,yy,ww,hh);c.fillStyle='#c99b58';c.fillRect(x,yy,ww,hh);c.fillStyle='#e2c58e';c.fillRect(x+5,yy+2,7,Math.max(0,hh-4));c.fillStyle='#8a673d';c.fillRect(x-5,capY,ww+10,14);c.fillStyle='rgba(255,241,206,.42)';c.fillRect(x-2,capY+2,4,10);};pole(p.x,0,p.width,p.top,Math.max(0,p.top-14));pole(p.x,p.bottom,p.width,h-p.bottom,p.bottom);}
      // Plane: nose to the right, twin wings, tail and propeller.
      c.save();c.translate(planeX,y);c.rotate(Math.max(-.22,Math.min(.32,vy*.035)));c.shadowColor='#f1cf83';c.shadowBlur=15;
      c.fillStyle='#f1e8d6';c.beginPath();c.moveTo(-34,-7);c.lineTo(18,-10);c.lineTo(36,0);c.lineTo(17,10);c.lineTo(-34,7);c.closePath();c.fill();
      c.fillStyle='#c99f5b';c.beginPath();c.moveTo(-4,-5);c.lineTo(-18,-28);c.lineTo(12,-9);c.lineTo(20,-5);c.closePath();c.fill();c.beginPath();c.moveTo(-4,5);c.lineTo(-17,25);c.lineTo(12,9);c.lineTo(18,5);c.closePath();c.fill();
      c.fillStyle='#7da0b5';c.beginPath();c.ellipse(10,-2,8,3,0,0,Math.PI*2);c.fill();c.fillStyle='#f4d99c';c.fillRect(35,-12,3,24);c.restore();c.fillStyle='rgba(242,220,166,.5)';c.fillRect(planeX-53,y-2,17,3);
      if(!g.started){c.fillStyle='#f6ecd8';c.font='700 18px Manrope';c.textAlign='center';c.fillText('PRESS START · SPACE TO FLAP',w/2,h*.78);}c.textAlign='left';
    }
    g.reset=reset;g.step=step;g.draw=draw;g.onKey=e=>{if([' ','arrowup','w'].includes(e.key.toLowerCase())){flap();return true;}return false;};
    canvas.addEventListener('pointerdown',()=>{if(g.started&&!g.paused)flap();});
    stageControlButtons(g,canvas,flap,'FLAP');
  }
  function stageControlButtons(g,canvas,primary,label='ACTION'){
    const bar=canvas.closest('.arcade-shell')?.querySelector('.arcade-toolbar');if(!bar)return;
    const b=document.createElement('button');b.type='button';b.className='btn btn-primary small';b.textContent=label;b.addEventListener('click',primary);bar.insertBefore(b,bar.firstChild);
  }
  function buildAgeOfRex(g){
    const {ctx:c,canvas}=g,w=canvas.width,h=canvas.height,ground=278;
    let dinoY=ground-58,vy=0,duck=false,obstacles=[],frame=0,speed=6,dinoStep=0;
    function jump(){if(!g.started)g.start();if(g.paused||g.gameOver||duck)return;if(dinoY>=ground-58){vy=-13;arcadeTone(540,.055);}}
    function setDuck(on){duck=on;}
    function reset(){dinoY=ground-58;vy=0;duck=false;obstacles=[];frame=0;speed=6;dinoStep=0;g.setScore(0);}
    function step(){frame++;dinoStep+=.24;vy+=.65;dinoY=Math.min(ground-(duck?31:58),dinoY+vy);if(dinoY>=ground-(duck?30:58))vy=0;
      speed=6+Math.min(7,g.score/130);if(frame%Math.max(42,Math.floor(88-(speed-6)*4))===0){const bird=frame>240&&Math.random()<.27;const height=bird?26:38+Math.random()*22;obstacles.push({x:w+20,type:bird?'bird':'cactus',y:bird?ground-70:ground-height,width:bird?48:24+Math.random()*15,height});}
      for(const o of obstacles)o.x-=speed;obstacles=obstacles.filter(o=>o.x>-70);g.setScore(g.score+1);
      const dh=duck?25:53,dw=duck?58:42,dx=120,dy=dinoY;for(const o of obstacles){const hit=dx+dw-8>o.x+4&&dx+7<o.x+o.width-3&&dy+dh-4>o.y+4&&dy+5<o.y+o.height;if(hit){g.end('The dinosaur hit an obstacle.');return;}}
    }
    function drawDino(){const x=120,y=dinoY;c.save();c.translate(x,y);c.fillStyle='#50565b';c.shadowColor='rgba(0,0,0,.12)';c.shadowBlur=5;
      if(duck){c.fillRect(0,11,57,20);c.fillRect(39,0,25,18);c.fillRect(57,2,15,11);c.fillStyle='#13283b';c.fillRect(65,5,3,3);c.fillStyle='#50565b';c.fillRect(4,29,17,5);c.fillRect(36,29,17,5);}
      else{c.fillRect(11,20,33,29);c.fillRect(31,7,13,20);c.fillRect(40,0,27,17);c.fillRect(57,6,16,10);c.fillRect(3,27,12,8);c.fillStyle='#d8c39a';const leg=Math.sin(dinoStep)*7;c.fillRect(17,45,8,16+leg);c.fillRect(34,45,8,16-leg);c.fillRect(0,26,13,6);c.fillStyle='#12273a';c.fillRect(59,4,4,4);c.fillRect(71,12,7,3);}
      c.restore();}
    function draw(){const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#fafafa');sky.addColorStop(1,'#eeeae2');c.fillStyle=sky;c.fillRect(0,0,w,h);c.fillStyle='rgba(184,146,74,.10)';c.beginPath();c.arc(650,70,35,0,Math.PI*2);c.fill();
      c.strokeStyle='#59636b';c.lineWidth=2;c.beginPath();c.moveTo(0,ground);c.lineTo(w,ground);c.stroke();c.strokeStyle='rgba(45,60,62,.22)';for(let x=-(frame*speed%70);x<w;x+=70){c.beginPath();c.moveTo(x,ground+14);c.lineTo(x+24,ground+14);c.stroke();}
      for(const o of obstacles){if(o.type==='cactus'){c.fillStyle='#4c6a56';c.fillRect(o.x+8,o.y,13,o.height);c.fillRect(o.x,o.y+12,9,6);c.fillRect(o.x,o.y+12,5,17);c.fillRect(o.x+20,o.y+22,10,6);c.fillRect(o.x+26,o.y+8,5,20);}else{c.fillStyle='#394b4b';c.fillRect(o.x+12,o.y+8,27,10);c.fillRect(o.x+33,o.y,12,12);c.fillRect(o.x+3,o.y+3,15,7);const wing=Math.sin(frame*.55)*9;c.fillRect(o.x+15,o.y+2,17,Math.max(2,wing));c.fillStyle='#f4ead9';c.fillRect(o.x+39,o.y+2,3,3);}}
      drawDino();if(!g.started){c.fillStyle='#293d3e';c.font='700 17px Manrope';c.textAlign='center';c.fillText('PRESS START · SPACE TO RUN / JUMP',w/2,130);}c.textAlign='left';}
    g.reset=reset;g.step=step;g.draw=draw;g.onKey=e=>{const k=e.key.toLowerCase();if([' ','arrowup','w'].includes(k)){jump();return true;}if(['arrowdown','s'].includes(k)){setDuck(true);return true;}return false;};
    gameAuxKeyListener=e=>{if(['ArrowDown','s','S'].includes(e.key))setDuck(false);};window.addEventListener('keyup',gameAuxKeyListener);
    stageControlButtons(g,canvas,jump,'JUMP');const duckBtn=document.createElement('button');duckBtn.type='button';duckBtn.className='btn btn-secondary small';duckBtn.textContent='DUCK';duckBtn.addEventListener('pointerdown',()=>setDuck(true));duckBtn.addEventListener('pointerup',()=>setDuck(false));duckBtn.addEventListener('pointerleave',()=>setDuck(false));canvas.closest('.arcade-shell').querySelector('.arcade-toolbar').insertBefore(duckBtn,canvas.closest('.arcade-shell').querySelector('[data-arcade-control="pause"]'));
  }
  function buildVenomTrail(g){
    const {ctx:c,canvas}=g,n=21,t=20;let snake,dir,next,food;
    const randomFood=()=>{let p;do{p={x:Math.floor(Math.random()*n),y:Math.floor(Math.random()*n)};}while(snake.some(s=>s.x===p.x&&s.y===p.y));return p;};
    function reset(){snake=[{x:8,y:10},{x:7,y:10},{x:6,y:10}];dir={x:1,y:0};next={...dir};food=randomFood();g.setScore(0);}
    function setDir(d){if(d.x!==-dir.x||d.y!==-dir.y)next=d;}
    function step(){dir=next;const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};if(head.x<0||head.y<0||head.x>=n||head.y>=n||snake.some(p=>p.x===head.x&&p.y===head.y)){g.end('The trail collided with itself or the grid.');return;}snake.unshift(head);if(head.x===food.x&&head.y===food.y){g.setScore(g.score+10);food=randomFood();arcadeTone(720,.06);}else snake.pop();}
    function draw(){const grad=c.createLinearGradient(0,0,canvas.width,canvas.height);grad.addColorStop(0,'#102b36');grad.addColorStop(1,'#071a28');c.fillStyle=grad;c.fillRect(0,0,canvas.width,canvas.height);c.strokeStyle='rgba(200,220,215,.08)';c.lineWidth=1;for(let x=0;x<=canvas.width;x+=t){c.beginPath();c.moveTo(x,0);c.lineTo(x,canvas.height);c.stroke();c.beginPath();c.moveTo(0,x);c.lineTo(canvas.width,x);c.stroke();}
      c.save();c.shadowColor='#d9b56d';c.shadowBlur=18;c.fillStyle='#e5c27b';c.beginPath();c.arc(food.x*t+t/2,food.y*t+t/2,7+Math.sin(Date.now()/120)*1.2,0,Math.PI*2);c.fill();c.restore();
      snake.forEach((p,i)=>{c.save();c.shadowColor=i?'#75999d':'#e7c987';c.shadowBlur=i?5:14;c.fillStyle=i?`hsl(${190-i*1.2} 27% ${48-i*.35}%)`:'#e8ce98';c.beginPath();c.roundRect(p.x*t+1,p.y*t+1,t-2,t-2,5);c.fill();if(i===0){c.fillStyle='#102332';c.beginPath();c.arc(p.x*t+14,p.y*t+7,1.8,0,Math.PI*2);c.fill();}c.restore();});}
    g.reset=reset;g.step=step;g.draw=draw;g.onKey=e=>{const m={arrowup:{x:0,y:-1},w:{x:0,y:-1},arrowdown:{x:0,y:1},s:{x:0,y:1},arrowleft:{x:-1,y:0},a:{x:-1,y:0},arrowright:{x:1,y:0},d:{x:1,y:0}};const d=m[e.key.toLowerCase()];if(d){setDir(d);return true;}return false;};
    const toolbar=canvas.closest('.arcade-shell').querySelector('.arcade-toolbar');const pad=document.createElement('div');pad.className='arcade-direction-pad';pad.innerHTML='<button type="button" data-dir="0,-1">↑</button><span><button type="button" data-dir="-1,0">←</button><button type="button" data-dir="0,1">↓</button><button type="button" data-dir="1,0">→</button></span>';toolbar.insertBefore(pad,toolbar.querySelector('[data-arcade-control="pause"]'));pad.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('click',()=>{const [x,y]=b.dataset.dir.split(',').map(Number);setDir({x,y});}));
  }
  function buildApexBlocks(g){
    const {ctx:c,canvas}=g,cols=10,rows=20,cell=27,ox=12,oy=22;
    const shapes={I:[[1,1,1,1]],O:[[1,1],[1,1]],T:[[0,1,0],[1,1,1]],S:[[0,1,1],[1,1,0]],Z:[[1,1,0],[0,1,1]],J:[[1,0,0],[1,1,1]],L:[[0,0,1],[1,1,1]]};
    const colors={I:'#77c7d7',O:'#e7c477',T:'#b794d5',S:'#8ebd8d',Z:'#cf8588',J:'#7f9ec9',L:'#d99c6f'};
    let board,bag,nextPiece,current,hold=null,canHold=true,lines=0,fall=0,level=1;
    const clone=m=>m.map(r=>r.slice());
    function newBag(){const a=Object.keys(shapes);for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}bag.push(...a);}
    function take(){if(!bag.length)newBag();const type=bag.shift();return {type,matrix:clone(shapes[type]),x:3,y:0};}
    function collide(piece,x=piece.x,y=piece.y,m=piece.matrix){for(let yy=0;yy<m.length;yy++)for(let xx=0;xx<m[yy].length;xx++)if(m[yy][xx]){const bx=x+xx,by=y+yy;if(bx<0||bx>=cols||by>=rows||(by>=0&&board[by][bx]))return true;}return false;}
    function reset(){board=Array.from({length:rows},()=>Array(cols).fill(null));bag=[];nextPiece=take();current=take();hold=null;canHold=true;lines=0;fall=0;level=1;g.setScore(0);}
    function rotate(m,dir){const h=m.length,w=m[0].length,out=Array.from({length:w},()=>Array(h).fill(0));for(let y=0;y<h;y++)for(let x=0;x<w;x++)out[dir===1?x:w-1-x][dir===1?h-1-y:y]=m[y][x];return out;}
    function lock(){for(let y=0;y<current.matrix.length;y++)for(let x=0;x<current.matrix[y].length;x++)if(current.matrix[y][x]){const by=current.y+y,bx=current.x+x;if(by<0){g.end('The stack reached the top of the board.');return;}board[by][bx]=current.type;}
      let cleared=0;for(let y=rows-1;y>=0;){if(board[y].every(Boolean)){board.splice(y,1);board.unshift(Array(cols).fill(null));cleared++;}else y++;}
      if(cleared){lines+=cleared;const points=[0,100,300,500,800][cleared]||800;level=1+Math.floor(lines/10);g.setScore(g.score+points*level);arcadeTone(720+cleared*80,.12);}current=nextPiece;nextPiece=take();canHold=true;if(collide(current))g.end('No room for the next piece.');}
    function move(dx,dy=0){if(!collide(current,current.x+dx,current.y+dy)){current.x+=dx;current.y+=dy;return true;}if(dy>0)lock();return false;}
    function spin(dir=1){const m=rotate(current.matrix,dir);for(const kick of [0,-1,1,-2,2])if(!collide(current,current.x+kick,current.y,m)){current.x+=kick;current.matrix=m;arcadeTone(500,.04);break;}}
    function drop(){while(!collide(current,current.x,current.y+1))current.y++;lock();}
    function holdPiece(){if(!canHold)return;const old=current.type;if(!hold){hold=old;current=nextPiece;nextPiece=take();}else{current={type:hold,matrix:clone(shapes[hold]),x:3,y:0};hold=old;}canHold=false;if(collide(current))g.end('No room after holding the piece.');}
    function drawBlock(x,y,type,size=cell){c.fillStyle=colors[type]||'#d7bd86';c.fillRect(x+1,y+1,size-2,size-2);c.fillStyle='rgba(255,255,255,.22)';c.fillRect(x+3,y+3,size-6,4);c.fillStyle='rgba(5,18,28,.2)';c.fillRect(x+3,y+size-6,size-6,3);}
    function draw(){c.fillStyle='#091827';c.fillRect(0,0,canvas.width,canvas.height);c.fillStyle='#132b40';c.fillRect(ox-3,oy-3,cols*cell+6,rows*cell+6);for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){c.strokeStyle='rgba(211,182,109,.10)';c.strokeRect(ox+x*cell,oy+y*cell,cell,cell);if(board[y][x])drawBlock(ox+x*cell,oy+y*cell,board[y][x]);}
      if(current){let ghostY=current.y;while(!collide(current,current.x,ghostY+1))ghostY++;for(let y=0;y<current.matrix.length;y++)for(let x=0;x<current.matrix[y].length;x++)if(current.matrix[y][x]){c.save();c.globalAlpha=.28;drawBlock(ox+(current.x+x)*cell,oy+(ghostY+y)*cell,current.type);c.restore();}for(let y=0;y<current.matrix.length;y++)for(let x=0;x<current.matrix[y].length;x++)if(current.matrix[y][x])drawBlock(ox+(current.x+x)*cell,oy+(current.y+y)*cell,current.type);}
      c.fillStyle='#f1e5cd';c.font='700 13px Manrope';c.fillText('NEXT',310,36);preview(nextPiece,310,48);c.fillText('HOLD',310,174);if(hold)preview({type:hold,matrix:shapes[hold]},310,186);c.fillStyle='#d5b66e';c.font='700 12px "DM Mono"';c.fillText(`LINES ${lines}`,310,320);c.fillText(`LEVEL ${level}`,310,342);c.fillText(`SCORE ${g.score}`,310,364);}
    function preview(piece,x,y){const unit=18;piece.matrix.forEach((row,yy)=>row.forEach((v,xx)=>{if(v)drawBlock(x+xx*unit,y+yy*unit,piece.type,unit);}));}
    function step(){fall++;if(fall>=Math.max(5,Math.floor(31-(level-1)*2))){fall=0;move(0,1);}}
    g.reset=reset;g.step=step;g.draw=draw;g.onKey=e=>{const k=e.key.toLowerCase();if(k==='arrowleft'||k==='a'){move(-1);return true;}if(k==='arrowright'||k==='d'){move(1);return true;}if(k==='arrowdown'||k==='s'){if(move(0,1))g.setScore(g.score+1);return true;}if(k==='arrowup'||k==='x'){spin(1);return true;}if(k==='z'){spin(-1);return true;}if(k===' '){drop();return true;}if(k==='c'||k==='shift'){holdPiece();return true;}return false;};
    stageKeyboardFocus(g,canvas);
  }
  function stageKeyboardFocus(g,canvas){canvas.addEventListener('pointerdown',()=>canvas.focus({preventScroll:true}));}
  function buildPixelPursuit(g){
    const {ctx:c,canvas}=g,N=21,t=20,w=canvas.width,h=canvas.height;let walls,pellets,power,player,queued,ghosts,steps=0,powerTicks=0,lives=3;
    const dirs={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
    function makeMaze(){walls=Array.from({length:N},(_,y)=>Array.from({length:N},(_,x)=>x===0||y===0||x===N-1||y===N-1));
      // Open, connected arcade corridors with deliberate turns and side passages.
      for(const y of [4,10,16])for(let x=2;x<N-2;x++)if(![5,10,15].includes(x))walls[y][x]=true;
      for(const x of [4,8,12,16])for(let y=2;y<N-2;y++)if(![4,7,10,13,16].includes(y))walls[y][x]=true;
      // Keep the ghost house and player/exit lanes open.
      for(let y=8;y<=12;y++)for(let x=8;x<=12;x++)walls[y][x]=false;
      walls[1][1]=false;walls[1][2]=false;walls[19][19]=false;walls[19][18]=false;walls[10][1]=false;walls[10][19]=false;
      pellets=new Set();for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++)if(!walls[y][x])pellets.add(`${x},${y}`);
      power=new Set(['1,1','19,1','1,19','19,19']);for(const p of power)pellets.add(p);
      pellets.delete('1,1');
    }
    function can(x,y){return x>=0&&y>=0&&x<N&&y<N&&!walls[y][x];}
    function reset(){makeMaze();player={x:1,y:1,dir:dirs.right};queued=dirs.right;ghosts=[{x:10,y:9,color:'#e47b83',home:{x:10,y:9}},{x:9,y:10,color:'#79c8d2',home:{x:9,y:10}},{x:11,y:10,color:'#d1a5df',home:{x:11,y:10}},{x:10,y:11,color:'#e8b879',home:{x:10,y:11}}];steps=0;powerTicks=0;lives=3;g.setScore(0);}
    function bfsStep(from,target){const q=[{x:from.x,y:from.y,first:null}],seen=new Set([`${from.x},${from.y}`]);while(q.length){const cur=q.shift();if(cur.x===target.x&&cur.y===target.y)return cur.first;for(const d of Object.values(dirs)){const x=cur.x+d.x,y=cur.y+d.y,k=`${x},${y}`;if(!can(x,y)||seen.has(k))continue;seen.add(k);q.push({x,y,first:cur.first||d});}}return null;}
    function collideGhost(){for(const gh of ghosts){if(gh.x===player.x&&gh.y===player.y){if(powerTicks>0){gh.x=gh.home.x;gh.y=gh.home.y;g.setScore(g.score+200);arcadeTone(880,.12);}else{lives--;if(lives<=0){g.end('The ghosts caught you.');return true;}player={x:1,y:1,dir:dirs.right};queued=dirs.right;ghosts.forEach((q,i)=>{q.x=q.home.x;q.y=q.home.y;});break;}}}return false;}
    function step(){steps++;if(can(player.x+queued.x,player.y+queued.y))player.dir=queued;const nx=player.x+player.dir.x,ny=player.y+player.dir.y;if(can(nx,ny)){player.x=nx;player.y=ny;}
      const key=`${player.x},${player.y}`;if(pellets.has(key)){pellets.delete(key);g.setScore(g.score+10);if(power.has(key)){power.delete(key);powerTicks=45;arcadeTone(900,.14);}else arcadeTone(560,.035);}
      if(powerTicks>0)powerTicks--;
      ghosts.forEach((gh,i)=>{if(steps%((powerTicks>0)?3:2)!==i%2)return;let d;if(powerTicks>0){const opts=Object.values(dirs).filter(v=>can(gh.x+v.x,gh.y+v.y));d=opts[Math.floor(Math.random()*opts.length)];}else d=bfsStep(gh,player)||Object.values(dirs).find(v=>can(gh.x+v.x,gh.y+v.y));if(d){gh.x+=d.x;gh.y+=d.y;}});
      if(collideGhost())return;if(!pellets.size)g.end('Maze cleared. Excellent run.');
    }
    function draw(){c.fillStyle='#071725';c.fillRect(0,0,w,h);for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(walls[y][x]){c.fillStyle='#173955';c.fillRect(x*t,y*t,t,t);c.strokeStyle='#52708a';c.strokeRect(x*t+2,y*t+2,t-4,t-4);}else if(pellets.has(`${x},${y}`)){c.fillStyle=power.has(`${x},${y}`)?'#f1d28d':'#e8e0ca';c.beginPath();const r=power.has(`${x},${y}`)?4.6:1.8;c.arc(x*t+t/2,y*t+t/2,r,0,Math.PI*2);c.fill();}}
      // Ghost-house outline and lives counter.
      c.strokeStyle='rgba(214,182,109,.55)';c.strokeRect(8*t+2,8*t+2,5*t-4,5*t-4);ghosts.forEach((gh,i)=>{const x=gh.x*t+t/2,y=gh.y*t+t/2;c.save();c.fillStyle=powerTicks>0?'#6c8aa2':gh.color;c.beginPath();c.arc(x,y-2,8,Math.PI,0);c.lineTo(x+8,y+7);c.lineTo(x+4,y+4);c.lineTo(x,y+8);c.lineTo(x-4,y+4);c.lineTo(x-8,y+7);c.closePath();c.fill();c.fillStyle='#f7f0df';c.beginPath();c.arc(x-3,y-3,2.5,0,Math.PI*2);c.arc(x+3,y-3,2.5,0,Math.PI*2);c.fill();c.fillStyle='#172b3c';c.beginPath();c.arc(x-3,y-3,1,0,Math.PI*2);c.arc(x+3,y-3,1,0,Math.PI*2);c.fill();c.restore();});
      const px=player.x*t+t/2,py=player.y*t+t/2;c.save();c.fillStyle='#f0c86e';c.shadowColor='#e8c675';c.shadowBlur=11;const angle=player.dir===dirs.left?Math.PI:player.dir===dirs.up?-Math.PI/2:player.dir===dirs.down?Math.PI/2:0;const mouth=.18+.16*Math.abs(Math.sin(steps*.6));c.beginPath();c.moveTo(px,py);c.arc(px,py,8,angle+mouth,angle+Math.PI*2-mouth);c.closePath();c.fill();c.restore();
      c.fillStyle='#f2e6cf';c.font='700 11px "DM Mono"';c.fillText(`LIVES ${'●'.repeat(lives)}`,8,14);if(powerTicks>0){c.fillStyle='#d1e2eb';c.fillText('POWER',w-63,14);}}
    g.reset=reset;g.step=step;g.draw=draw;g.onKey=e=>{const m={arrowup:dirs.up,w:dirs.up,arrowdown:dirs.down,s:dirs.down,arrowleft:dirs.left,a:dirs.left,arrowright:dirs.right,d:dirs.right};const d=m[e.key.toLowerCase()];if(d){queued=d;return true;}return false;};
    stageKeyboardFocus(g,canvas);
    const toolbar=canvas.closest('.arcade-shell').querySelector('.arcade-toolbar');const pad=document.createElement('div');pad.className='arcade-direction-pad';pad.innerHTML='<button type="button" data-maze-dir="up">↑</button><span><button type="button" data-maze-dir="left">←</button><button type="button" data-maze-dir="down">↓</button><button type="button" data-maze-dir="right">→</button></span>';toolbar.insertBefore(pad,toolbar.querySelector('[data-arcade-control="pause"]'));pad.querySelectorAll('[data-maze-dir]').forEach(b=>b.addEventListener('click',()=>{queued=dirs[b.dataset.mazeDir];}));
  }

  async function renderAlbum(){const rows=await selectRows('album_items',{filters:{user_id:currentId()},order:'created_at',ascending:false,limit:65});let tiles=[];for(const r of rows){if(isDemo){continue;}const {data,error}=await sb.storage.from('astra-albums').createSignedUrl(r.file_path,3600);if(!error&&data?.signedUrl)tiles.push({...r,url:data.signedUrl});}content.innerHTML=heading('PERSONAL COLLECTION','Albums','A private space for your memories and project photos.')+`<div class="card dark">${cardHead('ADD PHOTOGRAPHS',`${Math.min(rows.length,65)}/65 SLOTS USED`)}<form id="album-form" class="field-grid"><label class="field"><span>IMAGE</span><input type="file" class="control" id="album-file" accept="image/png,image/jpeg,image/webp" required></label><label class="field"><span>CAPTION</span><input class="control" id="album-caption" maxlength="100" placeholder="A moment worth keeping"></label><button class="btn btn-primary" type="submit">Upload photo</button></form><p class="tiny muted">Album images are private to your account. Use appropriate images and never upload someone else's photo without permission.</p></div><div class="card dark" style="margin-top:16px">${cardHead('YOUR ALBUM',`${rows.length} PHOTOS`)}<div class="album-grid">${tiles.map(t=>`<div class="album-tile"><img src="${t.url}" alt="${esc(t.caption)}"><p>${esc(t.caption)}</p><button class="album-remove" type="button" title="Remove photo" aria-label="Remove photo" data-action="delete-album-item" data-id="${t.id}" data-path="${esc(t.file_path)}">×</button></div>`).join('')||'<div class="empty" style="grid-column:1/-1">Your album is empty. Upload your first image.</div>'}</div>${rows.length>=65?'<div class="notice">Your album is full (65 photos). Remove a photo before adding another.</div>':''}${isDemo?'<div class="tiny muted">Album upload is available after connecting your private storage.</div>':''}</div>`;}
  async function renderDailyLogs(){
    const rows=await selectRows('daily_logs',{order:'log_date',ascending:false,limit:180});
    const items=[];
    for(const row of rows){if(isDemo){items.push({...row,url:null});continue;}const {data,error}=await sb.storage.from('astra-daily-logs').createSignedUrl(row.storage_path,1800);if(!error&&data?.signedUrl)items.push({...row,url:data.signedUrl});}
    content.innerHTML=heading('SCHOOL UPDATES','Daily Logs','Shared class records and visual updates from authorised staff.')+
      `${isStaff()?`<div class="card" style="margin-bottom:16px">${cardHead('ADD A DAILY LOG','STAFF ONLY')}<form id="dailylog-form" class="grid"><div class="field-grid"><label class="field"><span>DATE</span><input class="control" id="dailylog-date" type="date" value="${isoToday()}" required></label><label class="field"><span>TITLE</span><input class="control" id="dailylog-title" maxlength="100" value="Daily class log" required></label></div><label class="field"><span>CAPTION / SUMMARY</span><textarea class="control" id="dailylog-caption" maxlength="1000" placeholder="What should students know?"></textarea></label><label class="field"><span>ATTACHMENT (IMAGE OR PDF)</span><input class="control" id="dailylog-file" type="file" accept="image/png,image/jpeg,image/webp,application/pdf" required></label><button class="btn btn-primary" type="submit">Publish daily log</button></form></div>`:''}
      <div class="grid">${items.map(item=>`<article class="card dark"><div class="card-head"><span class="tag dark">${fmtDate(item.log_date)}</span><span class="muted-text">${esc(item.title)}</span></div><p class="muted-text" style="white-space:pre-wrap;line-height:1.7">${esc(item.caption||'')}</p>${item.url?`<a class="btn btn-quiet small" href="${item.url}" target="_blank" rel="noopener">Open attachment ↗</a>`:'<span class="tiny muted">Preview data has no attached file.</span>'}</article>`).join('')||'<div class="card dark empty">No daily logs have been published.</div>'}</div>`;
  }
  function renderVortex(){
    const nav=navigator,mem=nav.deviceMemory?`${nav.deviceMemory} GB reported`:'Not exposed by this browser';
    content.innerHTML=heading('SYSTEM OVERVIEW','VORTEX Monitor','A browser-safe snapshot of this device and ASTRA runtime.')+
      `<div class="grid three"><div class="card dark"><div class="eyebrow">NETWORK</div><div class="timer-readout" id="vortex-network" style="font-size:22px">${nav.onLine?'ONLINE':'OFFLINE'}</div><p class="muted-text">Connection status reported by the browser</p></div><div class="card dark"><div class="eyebrow">DEVICE THREADS</div><div class="timer-readout" style="font-size:22px">${nav.hardwareConcurrency||'—'}</div><p class="muted-text">Logical processor count, if exposed</p></div><div class="card dark"><div class="eyebrow">DEVICE MEMORY</div><div class="timer-readout" style="font-size:22px">${esc(mem)}</div><p class="muted-text">Approximate browser-reported device memory</p></div><div class="card dark"><div class="eyebrow">VIEWPORT</div><div class="timer-readout" style="font-size:22px">${innerWidth} × ${innerHeight}</div><p class="muted-text">Current browser viewport in pixels</p></div><div class="card dark"><div class="eyebrow">BROWSER</div><div class="timer-readout" style="font-size:15px;line-height:1.5">${esc(nav.userAgent.includes('Edg')?'Microsoft Edge':nav.userAgent.includes('Firefox')?'Firefox':nav.userAgent.includes('Chrome')?'Chrome':nav.userAgent.includes('Safari')?'Safari':'Browser')}</div><p class="muted-text">Browser family detected from user agent</p></div><div class="card dark"><div class="eyebrow">ASTRA SESSION</div><div class="timer-readout" id="vortex-uptime" style="font-size:22px">00:00</div><p class="muted-text">Time since this page was opened</p></div></div><div class="card dark" style="margin-top:16px">${cardHead('VORTEX WEB EDITION','CAPABILITY NOTE')}<p class="muted-text" style="line-height:1.8">The original desktop VORTEX could inspect aspects of the Windows computer through local system APIs. A website runs inside the browser security sandbox, so it cannot read full CPU temperatures, processes, device files or private system telemetry. This web edition reports only information the browser is permitted to expose.</p><div class="form-actions"><button class="btn btn-secondary" data-action="vortex-refresh">Refresh diagnostics</button></div></div>`;
    const started=Date.now();if(window._vortexTicker)clearInterval(window._vortexTicker);window._vortexTicker=setInterval(()=>{const e=$('#vortex-uptime');if(e){const s=Math.floor((Date.now()-started)/1000);e.textContent=`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;}const n=$('#vortex-network');if(n)n.textContent=navigator.onLine?'ONLINE':'OFFLINE';},1000);
  }
  function renderSettings(){content.innerHTML=heading('PREFERENCES','Settings','Manage your workspace preferences and account session.')+`<div class="grid two"><div class="card">${cardHead('WORKSPACE','PERSONAL')}<div class="field-grid"><label class="field"><span>TIME FORMAT</span><select id="setting-time" class="control"><option value="24">24-hour</option><option value="12">12-hour</option></select></label><label class="field"><span>STARTING FOCUS MINUTES</span><input id="setting-focus" class="control" type="number" min="5" max="120" value="25"></label></div><button class="btn btn-primary" data-action="save-settings" style="margin-top:14px">Save preferences</button></div><div class="card">${cardHead('CHANGE PASSWORD','ACCOUNT SECURITY')}<form id="password-change-form"><label class="field"><span>CURRENT PASSWORD</span><input id="password-current" class="control" type="password" autocomplete="current-password" required></label><label class="field"><span>NEW PASSWORD</span><input id="password-new" class="control" type="password" autocomplete="new-password" minlength="12" required></label><label class="field"><span>CONFIRM NEW PASSWORD</span><input id="password-confirm" class="control" type="password" autocomplete="new-password" minlength="12" required></label><button class="btn btn-primary" type="submit">Update password</button></form><p class="tiny muted">Use a unique password of at least 12 characters. Do not share it with anyone.</p></div><div class="card dark">${cardHead('ACCOUNT & PRIVACY','IMPORTANT')}<b>${esc(profile.display_name)}</b><p class="muted-text">${esc(profile.role)} · ${esc(profile.class_name||'No class assigned')}</p><p class="tiny muted">ASTRA uses private profile and album storage, authenticated accounts and row-level database permissions. Never share your password or upload sensitive personal information to a school workspace.</p><button class="btn btn-quiet" data-action="logout">Sign out of ASTRA</button></div><div class="card dark">${cardHead('ABOUT ASTRA NØVA','WEB EDITION')}<div class="row" style="display:flex;gap:15px;align-items:center"><img src="ASTRA_logo_gold.png" alt="ASTRA NØVA emblem" style="width:76px;height:76px;object-fit:contain;max-width:100%"><div><b>ASTRA NØVA · MK–III WEB</b><div class="muted-text">Student Performance & Productivity System</div><div class="tiny muted">Web migration baseline based on ASTRA NØVA desktop 2.7.2. This browser app is a separate web implementation; it does not overwrite your desktop database.</div></div></div></div></div>`;const s=JSON.parse(localStorage.getItem('astra_preferences')||'{}');if($('#setting-time'))$('#setting-time').value=s.timeFormat||'24';if($('#setting-focus'))$('#setting-focus').value=s.focusMinutes||25;}

  function openPeriodicTable(){
    const modal=$('#modal-root');
    modal.innerHTML=`<div class="periodic-overlay" data-action="periodic-close"><section class="periodic-modal" role="dialog" aria-modal="true" aria-labelledby="periodic-title" data-periodic-dialog><div class="card-head"><div><div class="eyebrow">CHEMISTRY REFERENCE</div><h2 id="periodic-title">Periodic Table · All 118 Elements</h2></div><button type="button" class="periodic-close" data-action="periodic-close" aria-label="Close periodic table">×</button></div><p class="muted-text">Select an element to inspect its atomic number, symbol, name and approximate atomic mass. Elements 1–30 also show common school-level valency.</p><div class="periodic-grid full-periodic-grid">${PERIODIC_POSITIONS.map(([z,row,col])=>{const el=PERIODIC_ELEMENTS[z-1];return `<button class="periodic-element" style="grid-column:${col};grid-row:${row}" data-action="periodic-element" data-z="${z}" title="${el.name}"><small>${z}</small><b>${el.symbol}</b><span>${el.name}</span></button>`;}).join('')}</div><div class="periodic-detail" id="periodic-detail">Choose an element above.</div><p class="tiny muted">Atomic masses are approximate display values; consult your prescribed textbook where its rounded values differ.</p></section></div>`;
  }
  // Main event delegation keeps the UI manageable without inline JavaScript handlers.
  document.addEventListener('click',async e=>{
    const groupSummary=e.target.closest('.nav-group > summary');
    if(groupSummary){
      e.preventDefault();
      const group=groupSummary.parentElement.dataset.group;
      const landing={HOME:'dashboard',ACADEMICS:'academics',CALENDAR:'calendar',ANNOUNCEMENTS:'announcements','TIME CENTER':'time',FUN:'games'};
      if(landing[group]){await go(landing[group]);return;}
    }
    const pageBtn=e.target.closest('[data-page]');if(pageBtn){e.preventDefault();await go(pageBtn.dataset.page);return;}
    const action=e.target.closest('[data-action]');if(!action)return;const a=action.dataset.action;
    try{
      if(a==='periodic-open')openPeriodicTable();
      else if(a==='periodic-close'){if(e.target.closest('[data-periodic-dialog]')&&!e.target.closest('.periodic-close'))return;$('#modal-root').innerHTML='';}
      else if(a==='periodic-element'){const z=Number(action.dataset.z),el=PERIODIC_ELEMENTS[z-1],school=ELEMENTS_1_30.find(x=>x.z===z);if(el)$('#periodic-detail').innerHTML=`<b>${el.z} · ${el.name} (${el.symbol})</b><span>Atomic mass: ${el.mass} u</span>${school?`<span>Common valency: ${school.valency}</span>`:''}`;}
      else if(a==='reload-page')go(page);
      else if(a==='open-calculator'){await go('calculator');}
      else if(a==='delete-subject'){if(!confirm('Remove this subject and its chapter records?'))return;await deleteSubject(action.dataset.id);toast('Subject removed.');await renderAcademics();}
      else if(a==='delete-album-item'){if(!confirm('Remove this photo from your album?'))return;if(!isDemo){const {error}=await sb.storage.from('astra-albums').remove([action.dataset.path]);if(error)throw error;}await deleteRow('album_items',action.dataset.id);toast('Photo removed.');await renderAlbum();}
      else if(a==='chapter-status'){await updateRow('chapters',action.dataset.id,{status:Number(action.dataset.status)});toast('Chapter progress updated.');await renderAcademics();}
      else if(a==='helix-query'){const answer=await answerHelix(action.dataset.question);$('#helix-answer').textContent=answer;}
      else if(a==='logout')logout();
      else if(a==='toggle-homework-mode')setHomeworkMode(!homeworkMode);
      else if(a==='choose-exam-csv'){if(!isGodAccount())throw new Error('Only GOD_3713 can publish class examination schedules.');$('#exam-schedule-csv')?.click();}
      else if(a==='save-class-exam-mark'){const id=action.dataset.id,input=$(`#class-exam-mark-${CSS.escape(id)}`),raw=input?.value.trim(),max=action.dataset.max?Number(action.dataset.max):null;if(!id||raw==='')throw new Error('Enter your achieved marks first.');const value=Number(raw);if(!Number.isFinite(value)||value<0||(max!==null&&value>max))throw new Error('Enter a valid mark'+(max!==null?` from 0 to ${max}`:'')+'.');if(isDemo||!sb)throw new Error('Connect to Supabase to save your private exam marks.');const {error}=await sb.from('class_exam_results').upsert({schedule_id:id,user_id:currentId(),obtained_marks:value,updated_at:new Date().toISOString()},{onConflict:'schedule_id,user_id'});if(error)throw error;toast('Your private marks were saved.');await renderAcademics();}
      else if(a==='insert-group-mention'){const input=$('#group-body'),panel=$('#group-mention-suggestions');if(input&&panel){const start=Number(panel.dataset.start||input.value.lastIndexOf('@')),end=Number(panel.dataset.end||input.selectionStart||input.value.length),name=action.dataset.name||'';input.setRangeText(`@${name} `,start,end,'end');panel.classList.add('hidden');panel.innerHTML='';input.focus();input.dispatchEvent(new Event('input',{bubbles:true}));}}
      else if(a==='focus-toggle')toggleFocus();
      else if(a==='focus-reset')resetFocus();
      else if(a==='focus-break')await switchFocusToBreak('Manual break');
      else if(a==='focus-long'){focusBlock={elapsed:0,breaks:0,completed:false,target:60*60};persistFocusBlock();startFocus('focus');}
      else if(a==='stopwatch-toggle'){if(stopwatchState.running){stopwatchState.elapsed+=Date.now()-stopwatchState.startedAt;stopwatchState.running=false;}else{stopwatchState.startedAt=Date.now();stopwatchState.running=true;}if(page==='time')renderTimeCentre();}
      else if(a==='stopwatch-reset'){stopwatchState={running:false,startedAt:0,elapsed:0,interval:null};if(page==='time')renderTimeCentre();}
      else if(a==='alarm-clear'){alarmState={time:'',fired:false,label:'ASTRA reminder'};persistAlarm();toast('Alarm cleared.');renderTimeCentre();}
      else if(a==='calendar-prev'){calCursor=new Date(calCursor.getFullYear(),calCursor.getMonth()-1,1);await renderCalendar();}
      else if(a==='calendar-next'){calCursor=new Date(calCursor.getFullYear(),calCursor.getMonth()+1,1);await renderCalendar();}
      else if(a==='select-date'){selectedCalDate=action.dataset.date;await renderCalendar();}
      else if(a==='delete-row'){if(!confirm('Delete this item?'))return;await deleteRow(action.dataset.table,action.dataset.id);toast('Item deleted.');await go(page);}
      else if(a==='message-guidelines'){const root=$('#modal-root');root.innerHTML=`<div class="modal-backdrop" data-action="close-message-guidelines"><section class="modal-card message-guidelines-modal" role="dialog" aria-modal="true" aria-labelledby="message-guidelines-title" data-guidelines-dialog><div class="card-head"><h2 id="message-guidelines-title">Messaging guidelines</h2><button class="btn btn-quiet small" data-action="close-message-guidelines" aria-label="Close">×</button></div><ol><li><b>Be respectful.</b> Treat every member politely; no insults, bullying or harassment.</li><li><b>Keep it school-appropriate.</b> Share relevant, suitable messages only.</li><li><b>Protect privacy.</b> Never post passwords, private details or someone else’s personal information.</li><li><b>Stay in the right room.</b> Students use their own class chat; staff use the staff group or approved conversations.</li><li><b>Think before sending.</b> Avoid spam, rumours and repeated messages; report concerns to a teacher or administrator.</li></ol><button class="btn btn-primary" data-action="close-message-guidelines">I understand</button></section></div>`;}
      else if(a==='close-message-guidelines'){if(e.target.closest('[data-guidelines-dialog]')&&!e.target.closest('button'))return;$('#modal-root').innerHTML='';}
      else if(a==='toggle-chat-emoji'){const panel=document.querySelector(`[data-emoji-panel="${action.dataset.target}"]`);if(panel)panel.classList.toggle('hidden');}
      else if(a==='insert-chat-emoji'){const input=$('#'+action.dataset.target);if(input){const start=input.selectionStart??input.value.length,end=input.selectionEnd??input.value.length,emoji=action.dataset.emoji||'';input.value=input.value.slice(0,start)+emoji+input.value.slice(end);const pos=start+emoji.length;input.setSelectionRange(pos,pos);input.focus();input.dispatchEvent(new Event('input',{bubbles:true}));}const panel=document.querySelector(`[data-emoji-panel="${action.dataset.target}"]`);if(panel)panel.classList.add('hidden');}
      else if(a==='edit-message'){const current=action.dataset.body||'',next=prompt('Edit your message:',current);if(next===null)return;const body=next.trim();if(!body)throw new Error('A message cannot be empty.');if(body.length>2000)throw new Error('Messages can contain up to 2,000 characters.');await updateOwnChatMessage(action.dataset.kind,action.dataset.id,body);toast('Message updated.');if(action.dataset.kind==='direct')await renderMessages();else await renderGroupChat();}
      else if(a==='report-message'){const reason=prompt('Briefly describe why you are reporting this message:');if(!reason||!reason.trim())return;await insertRow('message_reports',{reporter_id:currentId(),message_kind:action.dataset.kind,message_id:action.dataset.id,reason:reason.trim().slice(0,500)});toast('Report sent to the ASTRA moderation team.');}
      else if(a==='dismiss-report'){if(!confirm('Dismiss this report? The message will remain available.'))return;await deleteRow('message_reports',action.dataset.id);toast('Report dismissed.');await renderReports();}
      else if(a==='remove-reported-message'){if(!confirm('Remove this reported message and close the report?'))return;const table=action.dataset.kind==='direct'?'direct_messages':'group_messages';await deleteRow(table,action.dataset.messageId);await deleteRow('message_reports',action.dataset.id);toast('Message removed and report closed.');await renderReports();}
      else if(a==='select-dm'){currentDmId=action.dataset.id;await renderMessages();}
      else if(a==='toggle-pin-dm'){const id=action.dataset.id;if(pinnedDmIds.includes(id))pinnedDmIds=pinnedDmIds.filter(x=>x!==id);else{if(pinnedDmIds.length>=5)throw Error('You can pin up to five people.');pinnedDmIds.push(id);}localStorage.setItem('astra_pinned_dm_v1',JSON.stringify(pinnedDmIds));await renderMessages();}
      else if(a==='return-page'){const previous=pageTrail.pop()||'dashboard';await go(previous,true);}
      else if(a==='message-member'){currentDmId=action.dataset.id;await go('messages');}
      else if(a==='launch-game'){if(page!=='games')await go('games');launchGame(action.dataset.game);}
      else if(a==='save-note'){const title='ASTRA SCRIPT',body=$('#note-body').value;try{const rows=await selectRows('notes',{filters:{user_id:currentId(),title:'ASTRA SCRIPT'},limit:1});if(rows[0])await updateRow('notes',rows[0].id,{title,body});else await insertRow('notes',{user_id:currentId(),title,body});}catch(err){if(!['42P01','PGRST205','42703'].includes(err?.code)&&!/notes.*(not found|does not exist)/i.test(err?.message||''))throw err;localStorage.setItem(notesStorageKey(),body);}$('#note-status').textContent='Saved just now';toast('ASTRA SCRIPT saved.');}
      else if(a==='edit-mark'){const rows=await selectRows('exams',{filters:{id:action.dataset.id},limit:1});const r=rows[0];if(!r)return;const val=prompt(`Marks obtained (out of ${r.max_marks??'—'}):`,r.obtained_marks??'');if(val===null)return;const n=Number(val);if(!Number.isFinite(n)||n<0||(r.max_marks&&n>r.max_marks)){toast('Enter a valid score.','error');return;}await updateRow('exams',r.id,{obtained_marks:n});toast('Exam result updated.');await renderAcademics();}
      else if(a==='vortex-refresh'){renderVortex();toast('VORTEX diagnostics refreshed.');}
      else if(a==='save-settings'){localStorage.setItem('astra_preferences',JSON.stringify({timeFormat:$('#setting-time').value,focusMinutes:Number($('#setting-focus').value)}));timerState.duration=20*60;timerState.remaining=20*60;toast('Preferences saved. The focus cycle remains 60 minutes with two 5-minute breaks.');}
    }catch(err){dataError(err);}
  });
  document.addEventListener('submit',async e=>{const form=e.target;if(!form.id)return;e.preventDefault();try{
    if(form.id==='password-change-form'){if(isDemo||!sb||!session?.user?.email)throw Error('Password changes are available after you sign in to a connected ASTRA account.');const current=$('#password-current').value,next=$('#password-new').value,confirmNext=$('#password-confirm').value;if(next.length<12)throw Error('Choose a new password with at least 12 characters.');if(next!==confirmNext)throw Error('The new passwords do not match.');const {error:reauthError}=await sb.auth.signInWithPassword({email:session.user.email,password:current});if(reauthError)throw Error('Your current password was not correct.');const {error}=await sb.auth.updateUser({password:next});if(error)throw error;form.reset();toast('Password updated successfully.');}
    else if(form.id==='identity-form'){const name=$('#identity-name').value.trim();if(!name)throw Error('Display name is required.');const religionChoice=$('#identity-religion').value;const religion= religionChoice==='__custom__'?$('#identity-religion-custom').value.trim():religionChoice;const values={display_name:name,bio:$('#identity-bio').value.trim(),blood_group:$('#identity-blood').value||null,mother_tongue:$('#identity-mother-tongue').value.trim()||null,religion:religion||null};if(isDemo){profile={...profile,...values};localStorage.setItem('astra_demo_profile',JSON.stringify(profile));demoData.profile_directory=demoData.profile_directory.map(p=>p.id===currentId()?{...p,...values}:p);persistDemo();}else{const {data,error}=await sb.from('profiles').update(values).eq('id',currentId()).select('*').maybeSingle();if(error)throw error;if(!data)throw new Error('No profile row was updated. Check that your profile update policy allows you to edit your own profile.');profile={...profile,...data};}$('#top-user-name').textContent=profile.display_name;toast('Identity saved.');await renderIdentity();}
    else if(form.id==='subject-form'){const name=$('#subject-name').value.trim();await saveSubject(name,$('#subject-target').value?Number($('#subject-target').value):null);toast('Subject added.');await renderAcademics();}
    else if(form.id==='chapter-form'){const subjectId=$('#chapter-subject').value,name=$('#chapter-name').value.trim();if(!subjectId)throw Error('Choose a subject first.');await insertRow('chapters',{user_id:currentId(),subject_id:subjectId,name,target_date:$('#chapter-date').value||null,status:0});toast('Chapter added to your tracker.');await renderAcademics();}
    else if(form.id==='helix-form'){const question=$('#helix-question').value.trim();$('#helix-answer').textContent=await answerHelix(question);}
    else if(form.id==='dashboard-helix-form'){const question=$('#dashboard-helix-question').value.trim(),answerNode=$('#dashboard-helix-answer');if(answerNode)answerNode.textContent='ANALYSING YOUR ASTRA RECORDS…';const answer=await answerHelix(question);if(answerNode)answerNode.textContent=answer;}
    else if(form.id==='exam-form'){const max=$('#exam-max').value,obt=$('#exam-obtained').value;await insertRow('exams',{user_id:currentId(),title:$('#exam-title').value.trim(),subject_name:$('#exam-subject').value.trim(),exam_date:$('#exam-date').value,max_marks:max?Number(max):null,obtained_marks:obt?Number(obt):null,notes:$('#exam-notes').value.trim()});toast('Exam added to your planner.');await renderAcademics();}
    else if(form.id==='class-exam-schedule-form'){if(!isGodAccount())throw new Error('Only GOD_3713 can publish class examination schedules.');if(isDemo||!sb)throw new Error('Connect to the ASTRA Supabase project first.');const maxRaw=$('#schedule-max').value,max=maxRaw?Number(maxRaw):null;if(max!==null&&(!Number.isFinite(max)||max<=0))throw new Error('Enter a valid maximum mark.');const row={class_name:$('#schedule-class').value,exam_title:$('#schedule-title').value.trim(),subject_name:$('#schedule-subject').value.trim(),exam_date:$('#schedule-date').value,max_marks:max,notes:$('#schedule-notes').value.trim(),created_by:currentId()};const {error}=await sb.from('class_exam_schedules').upsert(row,{onConflict:'class_name,exam_title,subject_name,exam_date'});if(error)throw error;toast('Class examination date published.');await renderAcademics();}
    else if(form.id==='event-form'){const date=$('#event-date').value,scope=$('#event-scope')?.value||'personal';await insertRow('calendar_events',{user_id:scope==='personal'?currentId():null,title:$('#event-title').value.trim(),event_date:date,event_type:$('#event-type').value,notes:$('#event-notes').value.trim(),scope});selectedCalDate=date;toast(scope==='school'?'School-wide event published.':'Personal event added.');await renderCalendar();}
    else if(form.id==='attendance-form'){const target=isStaff()?$('#attendance-user').value:currentId(),status=$('#attendance-status').value;if(!isStaff()&&!['Absent','Leave'].includes(status))throw Error('Students can only request absence or leave.');if(isDemo){const old=tableLocal('attendance_records').find(x=>x.user_id===target&&x.attendance_date===$('#attendance-date').value);if(old)Object.assign(old,{status,reason:$('#attendance-reason').value});else await insertRow('attendance_records',{user_id:target,attendance_date:$('#attendance-date').value,status,reason:$('#attendance-reason').value,review_status:isStaff()?'Recorded':'Pending'});}else{const values={user_id:target,attendance_date:$('#attendance-date').value,status,reason:$('#attendance-reason').value,review_status:isStaff()?'Recorded':'Pending',recorded_by:isStaff()?currentId():null};if(isStaff()){const existing=await selectRows('attendance_records',{filters:{user_id:target,attendance_date:values.attendance_date},limit:1});if(existing[0])await updateRow('attendance_records',existing[0].id,{status,reason:values.reason,review_status:'Recorded',recorded_by:currentId()});else await insertRow('attendance_records',values);}else{const existing=await selectRows('attendance_records',{filters:{user_id:target,attendance_date:values.attendance_date},limit:1});if(existing.length)throw Error('A request already exists for that date. Please ask a teacher to review it.');await insertRow('attendance_records',values);}}toast(isStaff()?'Attendance saved.':'Request submitted.');await renderAttendance();}
    else if(form.id==='timetable-form'){const row={class_name:isStaff()?(selectedTimetableClass||'general'):(profile.class_name||'general'),day_index:Number($('#tt-day').value),slot_index:Number($('#tt-slot').value),subject_text:$('#tt-subject').value.trim(),teacher_name:$('#tt-teacher').value.trim(),start_time:$('#tt-start').value||null,end_time:$('#tt-end').value||null,updated_by:currentId()};if(isDemo){const old=tableLocal('timetable_entries').find(x=>x.class_name===row.class_name&&x.day_index===row.day_index&&x.slot_index===row.slot_index);if(old)Object.assign(old,row);else await insertRow('timetable_entries',row);persistDemo();}else{try{const {error}=await sb.from('timetable_entries').upsert(row,{onConflict:'class_name,day_index,slot_index'});if(error)throw error;}catch(err){if(!['42P01','PGRST205','42703'].includes(err?.code)&&!/timetable_entries.*(not found|does not exist)/i.test(err?.message||''))throw err;let local=[];try{local=JSON.parse(localStorage.getItem(timetableStorageKey())||'[]');}catch{}const idx=local.findIndex(x=>x.day_index===row.day_index&&x.slot_index===row.slot_index);if(idx>=0)local[idx]={...local[idx],...row};else local.push(row);localStorage.setItem(timetableStorageKey(),JSON.stringify(local));}}toast('Timetable updated.');await renderTimetable();}
    else if(form.id==='alarm-form'){alarmState={time:$('#alarm-time').value,fired:false,label:'ASTRA reminder'};if(!alarmState.time)throw Error('Choose an alarm time.');persistAlarm();if('Notification'in window&&Notification.permission==='default')Notification.requestPermission();toast(`Alarm set for ${alarmState.time}.`);}
    else if(form.id==='formula-form'){await insertRow('formulas',{created_by:currentId(),title:$('#formula-title').value.trim(),expression:$('#formula-expression').value.trim(),category:$('#formula-category').value,explanation:$('#formula-explanation').value.trim(),is_public:false});formulaLibraryCache=null;toast('Formula saved.');await renderFormulas();}
    else if(form.id==='announcement-form'){if(!isStaff())throw Error('Only teachers and administrators can publish announcements.');await insertRow('announcements',{author_id:currentId(),title:$('#announcement-title').value.trim(),body:$('#announcement-body').value.trim(),target_class:$('#announcement-class').value.trim()||null});toast('Announcement published.');await renderAnnouncements();}
    else if(form.id==='dm-form'){const body=$('#dm-body').value.trim();if(!body||!currentDmId)return;const dmPeople=await getDirectory(),dmTarget=dmPeople.find(p=>p.id===currentDmId);if(!canDirectMessage(dmTarget))throw Error('You can only message students in your own class, teachers and administrators.');await insertRow('direct_messages',{sender_id:currentId(),recipient_id:currentDmId,body});await renderMessages();}
    else if(form.id==='group-form'){const body=$('#group-body').value.trim();if(!body)return;if(body.length>900&&!confirm('This message is longer than 900 characters. Send it anyway?'))return;const directory=await getDirectory(),room=roomKey();if(room==='staff'&&!isStaff())throw Error('Only teachers and administrators can access the staff group.');if(!isStaff()&&room!==profile.class_name)throw Error('Students can only use their own class group.');const eligible=roomMembers(directory,room),mentioned=mentionNames(body,eligible);for(const name of mentioned){if(!eligible.some(p=>(p.display_name||'').toLowerCase()===name.toLowerCase()))throw Error(`@${name} is not a member of this chat room.`);}await insertRow('group_messages',{sender_id:currentId(),room_key:roomKey(),body});await renderGroupChat();}
    else if(form.id==='dailylog-form'){if(!isStaff())throw Error('Only authorised staff can publish daily logs.');const f=$('#dailylog-file').files[0];if(!f)throw Error('Choose an attachment.');if(f.size>10*1024*1024)throw Error('Choose a file smaller than 10 MB.');if(isDemo)throw Error('Connect Supabase to publish shared daily logs.');const ext=f.type==='application/pdf'?'pdf':f.type==='image/png'?'png':f.type==='image/webp'?'webp':'jpg',path=`daily/${currentId()}/${uid()}.${ext}`;const {error}=await sb.storage.from('astra-daily-logs').upload(path,f,{contentType:f.type});if(error)throw error;await insertRow('daily_logs',{teacher_id:currentId(),log_date:$('#dailylog-date').value,title:$('#dailylog-title').value.trim(),caption:$('#dailylog-caption').value.trim(),storage_path:path});toast('Daily log published.');await renderDailyLogs();}
    else if(form.id==='album-form'){const existingPhotos=await selectRows('album_items',{filters:{user_id:currentId()},limit:65});if(existingPhotos.length>=65)throw Error('Your album is full. Remove a photo before uploading another.');const f=$('#album-file').files[0];if(!f)throw Error('Choose an image.');if(f.size>10*1024*1024)throw Error('Choose an image smaller than 10 MB.');if(isDemo)throw Error('Connect Supabase to use private album storage.');const ext=f.type==='image/png'?'png':f.type==='image/webp'?'webp':'jpg',path=`${currentId()}/${uid()}.${ext}`;const {error}=await sb.storage.from('astra-albums').upload(path,f,{contentType:f.type});if(error)throw error;await insertRow('album_items',{user_id:currentId(),file_path:path,caption:$('#album-caption').value.trim()});toast('Photo uploaded to your private album.');await renderAlbum();}
  }catch(err){dataError(err);}});
  document.addEventListener('keydown',async e=>{if(e.target?.id==='calc-expression'&&e.key==='Enter'){e.preventDefault();await runCalculatorExpression();return;}if(e.target?.id==='group-body'&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();e.target.form?.requestSubmit();}});
  document.addEventListener('change',async e=>{if(e.target.id==='identity-religion'){const wrap=$('#identity-religion-custom-wrap');if(wrap)wrap.style.display=e.target.value==='__custom__'?'':'none';}if(e.target.id==='profile-photo'){try{await saveProfilePhoto(e.target.files[0]);}catch(err){dataError(err);}}else if(e.target.id==='exam-schedule-csv'){try{await importExamScheduleCsv(e.target.files?.[0]);e.target.value='';}catch(err){dataError(err);}}else if(e.target.id==='group-room-select'){selectedGroupRoom=e.target.value;await renderGroupChat();}else if(e.target.id==='timetable-class-view'){selectedTimetableClass=e.target.value;await renderTimetable();}});
  document.addEventListener('input',e=>{
    if(e.target.id==='group-body')updateGroupMentionSuggestions(e.target);
    if(e.target.id==='formula-search'){getFormulaLibrary().then(rows=>{const q=e.target.value.toLowerCase();const guides=window.ASTRA_VAULT_STUDY_CONTENT?.guides||[];const guideMatches=guides.filter(g=>`${g.title} ${g.subtitle} ${g.subject} ${(g.sections||[]).map(s=>[s.heading,s.body,s.equation,s.example,...(s.points||[]),...(s.steps||[])].join(' ')).join(' ')} ${(g.compare?.rows||[]).flat().join(' ')}`.toLowerCase().includes(q));const formulaMatches=rows.filter(x=>`${x.title} ${x.expression} ${x.category} ${x.explanation}`.toLowerCase().includes(q));const filteredContent={...window.ASTRA_VAULT_STUDY_CONTENT,guides:guideMatches};const old=window.ASTRA_VAULT_STUDY_CONTENT;window.ASTRA_VAULT_STUDY_CONTENT=filteredContent;$('#formula-list').innerHTML=formulaListHtml(formulaMatches);window.ASTRA_VAULT_STUDY_CONTENT=old;});}
    if(e.target.id==='people-search'){const q=e.target.value.toLowerCase();const box=$('#people-search-results');if(box)getDirectory().then(people=>{if(!box.isConnected)return;const hits=people.filter(p=>canDirectMessage(p)&&(p.display_name||'').toLowerCase().includes(q));box.innerHTML=hits.map(p=>`<button type="button" class="chat-person" data-action="select-dm" data-id="${p.id}"><span class="chat-person-detail"><b>${esc(p.display_name)}</b></span></button>`).join('')||'<div class="tiny muted">No matching people.</div>';});}
  });
  document.addEventListener('click',async e=>{
    const k=e.target.closest('[data-key]');if(k){const inp=$('#calc-expression');if(!inp)return;const key=k.dataset.key;if(key==='AC')inp.value='';else if(key==='⌫')inp.value=inp.value.slice(0,-1);else if(key==='='){await runCalculatorExpression();return;}else{const insertion=key==='pi'?'pi':key==='e'?'e':key;const start=inp.selectionStart??inp.value.length,end=inp.selectionEnd??inp.value.length;inp.value=inp.value.slice(0,start)+insertion+inp.value.slice(end);const cursor=start+insertion.length;inp.setSelectionRange(cursor,cursor);}inp.focus();}
    const use=e.target.closest('[data-action="calc-use"]');if(use){$('#calc-expression').value=use.dataset.value;$('#calc-expression').focus();}
  });

  document.addEventListener('visibilitychange',()=>{if(document.hidden&&timerState.mode==='focus'&&timerState.running){switchFocusToBreak('Browser tab changed.').catch(err=>console.warn(err));}});

  // Demo seed/profile identity for local UI preview only.
  function startDemo(){isDemo=true;session=null;demoData=JSON.parse(localStorage.getItem('astra_nova_demo_data')||'null')||demoSeed();persistDemo();profile={id:'demo-student',username:'alexmorgan',display_name:'Alex Morgan',class_name:'9A',admission_no:'DEMO-001',house:'Sapphire',role:'admin',subject:'',bio:'Curious mind. Always building.',avatar_path:null};const saved=JSON.parse(localStorage.getItem('astra_demo_profile')||'null');if(saved)profile={...profile,...saved};bootApplication();}
  async function login(e){
    e.preventDefault();
    if(!sb){showAuth('ASTRA is not connected to its shared database yet. Complete the Supabase setup, then refresh this page.');return;}
    const username=$('#login-username').value.trim(),password=$('#login-password').value;
    if(!/^[A-Za-z0-9_]{3,32}$/.test(username)){showAuth('Enter your ASTRA username (letters, numbers and underscores only).');$('#login-username').focus();return;}
    if(!password){showAuth('Enter your password.');$('#login-password').focus();return;}
    $('#auth-message').classList.add('hidden');
    const btn=$('#login-form button[type=submit]');btn.disabled=true;btn.textContent='Signing in…';
    try{
      // The Edge Function privately maps username -> Auth email, then returns a normal Supabase session.
      const {data,error}=await sb.functions.invoke('username-login',{body:{action:'login',username,password}});
      if(error){
        let message=error.message||'Unable to sign in.';
        try{const response=error.context;if(response&&typeof response.clone==='function'){const payload=await response.clone().json();if(payload?.error)message=payload.error;}}catch{}
        throw new Error(message);
      }
      if(!data?.access_token||!data?.refresh_token)throw new Error(data?.error||'The login service did not return a valid session.');
      const {data:sessionData,error:setError}=await sb.auth.setSession({access_token:data.access_token,refresh_token:data.refresh_token});
      if(setError)throw setError;
      if(!sessionData?.session?.user)throw new Error('Supabase did not return a signed-in user.');
      await startSession(sessionData.session.user);
    }catch(err){
      console.warn('ASTRA username sign-in failed:',err);
      const detail=String(err?.message||'').toLowerCase();
      if(detail.includes('invalid username or password')||detail.includes('invalid login credentials')){
        showAuth('Username or password is incorrect. Check both and try again. If it still fails, ask GOD to reset your temporary password.','error');
      }else if(/network|fetch|failed to fetch/.test(detail)){
        showAuth('ASTRA could not reach Supabase. Check your internet connection and try again.','error');
      }else{
        showAuth('Sign-in could not be completed: '+(err?.message||'Unknown error')+'. Ask the ASTRA administrator to check the username-login function.','error');
      }
    }finally{btn.disabled=false;btn.innerHTML='Sign in <span>↗</span>';}
  }
  async function logout(){stopGame();stopGroupPolling();timerState.running=false;timerState.endAt=null;if(!isDemo&&sb){const {error}=await sb.auth.signOut();if(error)dataError(error);}isDemo=false;session=null;profile=null;profilePhotoUrl=null;showAuth();}
  async function initialise(){
    startLoginClock();
    $('#login-form').addEventListener('submit',login);
    $('#demo-button')?.addEventListener('click',startDemo);$('#logout-button').addEventListener('click',logout);$('#mobile-menu').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
    const configured=cfg.SUPABASE_URL&&cfg.SUPABASE_PUBLISHABLE_KEY&&window.supabase?.createClient;let existingSession=null;
    if(configured){try{
      sb=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
      const {data,error:sessionError}=await sb.auth.getSession();
      if(sessionError)throw sessionError;
      existingSession=data.session||null;
    }catch(err){console.error('ASTRA Supabase initialisation failed:',err);}}
    // The boot panel is an intentional three-second visual intro; the sign-in form itself is unchanged.
    const wait=Math.max(0,3000-(Date.now()-BOOT_STARTED_AT));if(wait)await new Promise(resolve=>setTimeout(resolve,wait));
    if(existingSession){await startSession(existingSession.user);return;}
    const passwordUpdated=new URLSearchParams(window.location.search).get('password-updated')==='1';
    showAuth(passwordUpdated?'Your password has been updated. Sign in with your ASTRA username and new password.':'',passwordUpdated?'success':'error');
  }
  initialise();
})();
