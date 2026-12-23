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
  let calCursor = new Date(new Date().getFullYear(),new Date().getMonth(),1), selectedCalDate = isoToday(), calView = 'month';
  let selectedWorldCity = 'Bengaluru';
  const WORLD_CITIES = [
    {name:'Bengaluru',country:'India',zone:'Asia/Kolkata',x:70,y:55},
    {name:'Dubai',country:'UAE',zone:'Asia/Dubai',x:62,y:48},
    {name:'Singapore',country:'Singapore',zone:'Asia/Singapore',x:76,y:65},
    {name:'Tokyo',country:'Japan',zone:'Asia/Tokyo',x:84,y:43},
    {name:'Sydney',country:'Australia',zone:'Australia/Sydney',x:86,y:77},
    {name:'Copenhagen',country:'Denmark',zone:'Europe/Copenhagen',x:51,y:28},
    {name:'London',country:'United Kingdom',zone:'Europe/London',x:46,y:31},
    {name:'Paris',country:'France',zone:'Europe/Paris',x:48,y:35},
    {name:'New York',country:'United States',zone:'America/New_York',x:25,y:38},
    {name:'San Francisco',country:'United States',zone:'America/Los_Angeles',x:18,y:39},
    {name:'Sao Paulo',country:'Brazil',zone:'America/Sao_Paulo',x:33,y:72},
    {name:'Johannesburg',country:'South Africa',zone:'Africa/Johannesburg',x:54,y:72}
  ];
  let pendingFocusPauseNotice = false, networkRecoveryPending = false;
  let activeGame = null, gameInterval = null, gameKeyListener = null, gameAuxKeyListener = null;
  let groupPollTimer = null, groupLastMessageKey = '', groupMentionDirectory = [], groupRefreshInProgress = false;
  let homeworkMode = false;
  let formulaLibraryCache = null;
  let activeVaultSubject = 'Mathematics', activeVaultGrade = 'All', activeVaultSearchTerm = '';
  let activeCellType = 'plant';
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
  function updateFocusDial(){const needle=$('#focus-dial-needle');if(!needle)return;const elapsed=focusElapsedNow(),target=Math.max(1,focusBlock.target||3600),step=Math.min(12,Math.floor(elapsed/target*12));needle.style.transform=`translateX(-50%) rotate(${30+step*30}deg)`;const count=$('#focus-dial-count');if(count)count.textContent=`${step}/12 · ${Math.floor(elapsed/60)} / ${Math.ceil(target/60)} MIN`;const phase=$('#focus-dial-phase');if(phase)phase.textContent=timerState.mode==='break'?'BREAK · DIAL PAUSED':focusBlock.completed?'FOCUS BLOCK COMPLETE':'FOCUS IN PROGRESS';}
  function beginBreakSegment(){const breakSeconds=getFocusPreferences().breakMinutes*60;timerState={...timerState,mode:'break',duration:breakSeconds,remaining:breakSeconds,running:true,startedAt:new Date().toISOString(),endAt:Date.now()+breakSeconds*1000};if(page==='time')renderTimeCentre();else if(page==='dashboard')renderDashboard();}
  function beginFocusSegment(){const remaining=Math.max(0,focusBlock.target-focusBlock.elapsed);if(remaining<=0){focusBlock.completed=true;persistFocusBlock();timerState.running=false;timerState.endAt=null;timerState.remaining=0;toast('Your focus block is complete. Great work.');return;}const duration=Math.min(getFocusPreferences().focusMinutes*60,remaining);timerState={...timerState,mode:'focus',duration,remaining,running:true,startedAt:new Date().toISOString(),endAt:Date.now()+duration*1000};if(page==='time')renderTimeCentre();else if(page==='dashboard')renderDashboard();}
  async function switchFocusToBreak(reason='You switched away from your focus workspace.'){
    if(timerState.mode!=='focus'||!timerState.startedAt||focusBlock.completed)return;
    const elapsed=Math.max(0,Math.min(timerState.duration,Math.floor(timerState.duration-(timerState.running?Math.max(0,Math.ceil((timerState.endAt-Date.now())/1000)):timerState.remaining))));
    const started=timerState.startedAt;
    if(elapsed>=10){focusBlock.elapsed=Math.min(focusBlock.target,focusBlock.elapsed+elapsed);persistFocusBlock();try{await insertRow('focus_sessions',{user_id:currentId(),started_at:started,ended_at:new Date().toISOString(),duration_seconds:elapsed,session_type:'focus'});}catch(err){console.warn('Could not save focus segment:',err.message);}}
    if(focusBlock.breaks<2)focusBlock.breaks+=1;persistFocusBlock();beginBreakSegment();toast(`Break mode started · ${String(getFocusPreferences().breakMinutes).padStart(2,'0')}:00`);
  }
  function persistAlarm(){try{localStorage.setItem(`astra_alarm_${currentId()||'guest'}`,JSON.stringify({time:alarmState.time,fired:alarmState.fired,label:alarmState.label||'ASTRA reminder'}));}catch{}}
  const app = $('#app-shell'), authScreen = $('#auth-screen'), bootScreen = $('#boot-screen'), content = $('#page-content');
  function readPreferences(){try{return JSON.parse(localStorage.getItem('astra_preferences')||'{}')||{};}catch{return {};}}
  function getFocusPreferences(){const p=readPreferences();return {focusMinutes:Math.max(5,Math.min(120,Number(p.focusMinutes)||20)),breakMinutes:Math.max(1,Math.min(30,Number(p.breakMinutes)||5)),distractionBehavior:['ask','pause','continue'].includes(p.distractionBehavior)?p.distractionBehavior:'ask'};}
  function applyWorkspaceAppearance(){const p=readPreferences();const accent=/^#[0-9a-f]{6}$/i.test(p.accentColor||'')?p.accentColor:'#C9879C';app.style.setProperty('--astra-accent',accent);app.dataset.theme=(p.theme==='dark'||p.theme==='beige')?'dark':'light';}
  function pauseFocusTimer(reason='Focus timer paused.'){if(timerState.running&&timerState.endAt){timerState.remaining=Math.max(0,Math.ceil((timerState.endAt-Date.now())/1000));timerState.running=false;timerState.endAt=null;tickFocus();$$('[data-action="focus-toggle"]').forEach(b=>b.textContent='Start focus');toast(reason);}}
  function beforeFocusNavigation(next){if(!timerState.running||timerState.mode!=='focus'||next==='time')return;const behavior=getFocusPreferences().distractionBehavior;if(behavior==='continue')return;if(behavior==='pause'){pauseFocusTimer('Focus timer paused while you moved to another section.');return;}const pause=window.confirm(`Your focus session is running.\n\nPause it before opening ${next.replace(/-/g,' ')}?`);if(pause)pauseFocusTimer('Focus timer paused. Resume it whenever you are ready.');}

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
  // Narrow data bridge for the MK–IV task widget. It exposes task operations only,
  // never the Supabase client, session tokens, profile data or authentication methods.
  window.ASTRA_MK4_TASKS = Object.freeze({
    mode(){return isDemo?'demo':(sb?'cloud':'offline');},
    async list(){
      if(isDemo)return tableLocal('astra_daily_tasks').slice(0,100).map(row=>({
        id:row.id,title:row.title,due:row.due_date||'',priority:row.priority||'normal',
        done:!!row.completed,createdAt:row.created_at,completedAt:row.completed_at||null
      }));
      if(!sb)throw new Error('The cloud database is not connected.');
      const {data,error}=await sb.from('astra_daily_tasks')
        .select('id,title,due_date,priority,completed,completed_at,created_at')
        .eq('user_id',currentId()).order('created_at',{ascending:true}).limit(100);
      if(error)throw error;
      return (data||[]).map(row=>({
        id:row.id,title:row.title,due:row.due_date||'',priority:row.priority||'normal',
        done:!!row.completed,createdAt:row.created_at,completedAt:row.completed_at||null
      }));
    },
    async add(task){
      const title=String(task?.title||'').trim();
      if(!title||title.length>180)throw new Error('Task names must contain 1–180 characters.');
      const payload={
        user_id:isDemo?'demo-student':currentId(),title,
        due_date:task?.due||null,
        priority:['high','normal','low'].includes(task?.priority)?task.priority:'normal',
        completed:false,completed_at:null
      };
      if(isDemo){
        const row={id:uid(),...payload,created_at:new Date().toISOString(),updated_at:new Date().toISOString()};
        tableLocal('astra_daily_tasks').push(row);persistDemo();return row;
      }
      if(!sb)throw new Error('The cloud database is not connected.');
      const {data,error}=await sb.from('astra_daily_tasks').insert(payload).select('id,title,due_date,priority,completed,completed_at,created_at').single();
      if(error)throw error;
      return {id:data.id,title:data.title,due:data.due_date||'',priority:data.priority,done:data.completed,createdAt:data.created_at,completedAt:data.completed_at};
    },
    async toggle(id,completed){
      if(isDemo){
        const rows=tableLocal('astra_daily_tasks'),row=rows.find(item=>item.id===id);
        if(!row)throw new Error('Task not found.');
        row.completed=!!completed;row.completed_at=completed?new Date().toISOString():null;
        persistDemo();return;
      }
      if(!sb)throw new Error('The cloud database is not connected.');
      const values={completed:!!completed,completed_at:completed?new Date().toISOString():null};
      const {data,error}=await sb.from('astra_daily_tasks').update(values).eq('id',id).eq('user_id',currentId()).select('id').maybeSingle();
      if(error)throw error;
      if(!data)throw new Error('Task was not found or you do not have permission to update it.');
    },
    async remove(id){
      if(isDemo){
        const rows=tableLocal('astra_daily_tasks'),next=rows.filter(item=>item.id!==id);
        if(next.length===rows.length)throw new Error('Task not found.');
        demoData.astra_daily_tasks=next;persistDemo();return;
      }
      if(!sb)throw new Error('The cloud database is not connected.');
      const {data,error}=await sb.from('astra_daily_tasks').delete().eq('id',id).eq('user_id',currentId()).select('id').maybeSingle();
      if(error)throw error;
      if(!data)throw new Error('Task was not found or you do not have permission to delete it.');
    },
    async importLegacy(rows){
      const clean=(Array.isArray(rows)?rows:[]).slice(0,100).filter(row=>String(row?.title||'').trim()).map(row=>({
        user_id:isDemo?'demo-student':currentId(),title:String(row.title).trim().slice(0,180),
        due_date:/^\d{4}-\d{2}-\d{2}$/.test(row.due||'')?row.due:null,
        priority:['high','normal','low'].includes(row.priority)?row.priority:'normal',
        completed:!!row.done,completed_at:row.done?(row.completedAt||new Date().toISOString()):null
      }));
      if(!clean.length)return 0;
      if(isDemo){
        const now=new Date().toISOString();
        tableLocal('astra_daily_tasks').push(...clean.map(row=>({id:uid(),...row,created_at:now,updated_at:now})));
        persistDemo();return clean.length;
      }
      if(!sb)throw new Error('The cloud database is not connected.');
      const {error}=await sb.from('astra_daily_tasks').insert(clean);
      if(error)throw error;
      return clean.length;
    }
  });
  // Authenticated, narrowly scoped gateway to the ASTRA narrative Edge Function.
  // Provider credentials and service-role access never enter the browser.
  window.ASTRA_LEARNING_AI = Object.freeze({
    async generate({topicId, sectionId, difficulty = 'standard', grade} = {}) {
      if(!sb || !session?.user)throw new Error('Sign in to ASTRA before generating a lesson supplement.');
      const {data,error}=await sb.functions.invoke('astra-narrative',{
        body:{topicId,sectionId,difficulty,grade}
      });
      if(error){
        let message=error.message||'The ASTRA AI learning service is unavailable.';
        try{
          const context=error.context;
          if(context && typeof context.clone==='function'){
            const payload=await context.clone().json();
            if(payload?.error)message=payload.error;
          }
        }catch{}
        throw new Error(message);
      }
      if(!data?.narrative || !data?.metadata)throw new Error(data?.error||'The AI service returned an incomplete lesson.');
      return data;
    }
  });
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
    try{const saved=JSON.parse(localStorage.getItem(`astra_focus_block_${currentId()}`)||'null');if(saved&&Number.isFinite(saved.elapsed))focusBlock={...focusBlock,...saved};if(!saved||(!saved.elapsed&&!saved.completed&&Number(saved.target)===3600))focusBlock.target=getFocusPreferences().focusMinutes*3*60;}catch{}
    try{homeworkMode=localStorage.getItem(examModeKey())==='1'||localStorage.getItem(`astra_homework_mode_${currentId()}`)==='1';}catch{homeworkMode=false;}
    showApp();applyWorkspaceAppearance();applyHomeworkMode();updateNetworkStatus();
    $('#top-user-name').textContent=profile.display_name||'Student';$('#top-avatar').textContent=initials(profile.display_name);$('#reports-nav')?.classList.toggle('hidden',!isStaff());
    if(profile.avatar_path&&!isDemo){profilePhotoUrl=await getSignedPhoto(profile.avatar_path);if(profilePhotoUrl)$('#top-avatar').innerHTML=`<img src="${profilePhotoUrl}" alt="Profile">`;}else if(profile.avatar_data){$('#top-avatar').innerHTML=`<img src="${profile.avatar_data}" alt="Profile">`;}
    updateHeaderClock();if(window._astraHeaderClock)clearInterval(window._astraHeaderClock);window._astraHeaderClock=setInterval(updateHeaderClock,1000);
    bindRealtime();const route=readAstraRoute();if(route.subject)activeVaultSubject=route.subject;restoreAstraVaultRoute(route);await go(route.page,true);writeAstraRoute(route.page,{cellType:route.cellType,organelle:route.organelle,subject:route.subject||activeVaultSubject},true);
  }
  function updateHeaderClock(){const now=new Date();$('#top-clock').textContent=timeText(now);$('#top-date').textContent=now.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'});}
  function updateNetworkStatus(){const banner=$('#astra-offline-banner'),copy=$('#astra-offline-copy');if(!navigator.onLine)networkRecoveryPending=true;if(!banner)return;banner.classList.toggle('hidden',navigator.onLine&&!networkRecoveryPending);if(copy)copy.textContent=navigator.onLine?'Connection restored. Verify access without closing your current page.':'Connection interrupted. Your open form contents are preserved.';const label=$('#connection-label');if(label){label.textContent=!navigator.onLine?'OFFLINE':isDemo?'LOCAL PREVIEW':networkRecoveryPending?'RECONNECTED · VERIFY':'CLOUD CONNECTED';label.previousElementSibling.style.background=!navigator.onLine?'var(--astra-danger)':isDemo?'var(--gold)':'var(--green)';}}
  window.addEventListener('offline',updateNetworkStatus);window.addEventListener('online',updateNetworkStatus);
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
  const ASTRA_PAGE_ROUTES=new Set(['dashboard','identity','academics','helix','calculator','formulas','geometry','formula-calculator','calendar','attendance','timetable','time','notes','announcements','messages','groupchat','reports','games','album','dailylogs','vortex','settings']);
  function readAstraRoute(){
    const u=new URL(window.location.href),p=u.searchParams.get('page')||'dashboard';
    const subject=u.searchParams.get('subject');return {page:ASTRA_PAGE_ROUTES.has(p)?p:'dashboard',cellType:u.searchParams.get('cell')==='animal'?'animal':u.searchParams.get('cell')==='plant'?'plant':null,organelle:u.searchParams.get('organelle')||null,subject:['Mathematics','Physics','Chemistry','Biology'].includes(subject)?subject:null};
  }
  function writeAstraRoute(next,detail={},replace=false){
    const u=new URL(window.location.href);u.searchParams.set('page',next);u.searchParams.delete('cell');u.searchParams.delete('organelle');
    if(next!=='formulas')u.searchParams.delete('subject');
    if(next==='formulas'&&detail.cellType)u.searchParams.set('cell',detail.cellType);
    if(next==='formulas'&&detail.organelle)u.searchParams.set('organelle',detail.organelle);
    if(next==='formulas'&&(detail.subject||activeVaultSubject))u.searchParams.set('subject',detail.subject||activeVaultSubject);
    const state={...(history.state||{}),astraNava:true,page:next,...detail};
    history[replace?'replaceState':'pushState'](state,'',`${u.pathname}${u.search}${u.hash}`);
  }
  function restoreAstraVaultRoute(route=readAstraRoute()){
    if(!window.ASTRA_VAULT_STUDY_CONTENT)return;
    window.ASTRA_VAULT_STUDY_CONTENT.cellDetailPage=route.cellType?{type:route.organelle?'organelle':'atlas',cellType:route.cellType,...(route.organelle?{key:route.organelle}:{})}:null;
  }

  function referenceLibraryTabs(active='Mathematics',fromGeometryPage=false){
    const subjects=['Mathematics','Geometry','Physics','Chemistry','Biology'];
    return `<nav class="vault-subject-tabs vault-subject-tabs-top reference-library-tabs" aria-label="Reference library sections"><div class="vault-subject-switcher"><label for="vault-subject-select">SUBJECT</label><select id="vault-subject-select" aria-label="Choose formula subject">${subjects.map(name=>`<option value="${name}" ${active===name?'selected':''}>${name}</option>`).join('')}</select><button type="button" class="${fromGeometryPage?'active':''}" data-page="geometry" aria-pressed="${fromGeometryPage}">⌖ GEOMETRY</button></div></nav>`;
  }
  let geometryLoadPromise=null;
  function ensureGeometryModule(){
    if(window.ASTRA_GEOMETRY&&typeof window.ASTRA_GEOMETRY.render==='function')return Promise.resolve(window.ASTRA_GEOMETRY);
    if(geometryLoadPromise)return geometryLoadPromise;
    geometryLoadPromise=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=new URL(`geometry-calculators.js?v=20261213-shape-widgets-v3`,document.baseURI).href;
      script.async=false;
      script.onload=()=>window.ASTRA_GEOMETRY&&typeof window.ASTRA_GEOMETRY.render==='function'?resolve(window.ASTRA_GEOMETRY):reject(new Error('The Geometry script loaded but did not initialise. Check geometry-calculators.js for a runtime error.'));
      script.onerror=()=>reject(new Error(`The Geometry calculator file could not be loaded from ${script.src}. Upload the root geometry-calculators.js file from the update ZIP and preserve its filename.`));
      document.head.appendChild(script);
    }).catch(err=>{geometryLoadPromise=null;throw err;});
    return geometryLoadPromise;
  }

  async function go(next,fromPop=false){
    const homeworkAllowed=new Set(['dashboard','academics','helix','calculator','formulas','geometry','formula-calculator','notes','calendar','attendance','timetable','time']);
    if(homeworkMode&&!homeworkAllowed.has(next)){toast('Exit EXAM MODE to open this section.','error');return;}
    if(next!==page){if(!fromPop&&page)pageTrail.push(page);if(!fromPop)writeAstraRoute(next,{subject:next==='formulas'?activeVaultSubject:undefined},!page);stopGroupPolling();beforeFocusNavigation(next);}
    stopGame();
    page=next;$('#app-shell').classList.toggle('calculator-mode',next==='calculator');$$('.nav-link[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===next));const navGroupMap={dashboard:'HOME',identity:'HOME',notes:'HOME',dailylogs:'HOME',vortex:'HOME',settings:'HOME',academics:'ACADEMICS',helix:'ACADEMICS',calculator:'ACADEMICS',formulas:'ACADEMICS',geometry:'ACADEMICS','formula-calculator':'ACADEMICS',calendar:'CALENDAR',attendance:'CALENDAR',timetable:'CALENDAR',announcements:'ANNOUNCEMENTS',messages:'ANNOUNCEMENTS',groupchat:'ANNOUNCEMENTS',reports:'ANNOUNCEMENTS',time:'TIME CENTER',games:'FUN',album:'FUN'};$$('.nav-group').forEach(g=>{g.open=g.dataset.group===navGroupMap[next];});$('#page-name').textContent=({dashboard:'Overview',identity:'Identity',academics:'Academics',helix:'H.E.L.I.X Assistant',calendar:'Calendar',attendance:'Attendance',timetable:'Timetable',time:'Time Centre',calculator:'Calculator',formulas:'Formula Vault',geometry:'Geometry', 'formula-calculator':'Formula Calculator',notes:'ASTRA SCRIPT',announcements:'Announcements',messages:'Messages',groupchat:'Class Group Chat',reports:'Message reports',games:'Arcade',album:'Albums',dailylogs:'Daily Logs',vortex:'VORTEX Monitor',settings:'Settings'})[next]||next;
    $('#sidebar').classList.remove('open');content.innerHTML='<div class="empty">Loading workspace…</div>';
    try{switch(next){case'dashboard':await renderDashboard();break;case'identity':await renderIdentity();break;case'academics':await renderAcademics();break;case'helix':await renderHelix();break;case'calendar':await renderCalendar();break;case'attendance':await renderAttendance();break;case'timetable':await renderTimetable();break;case'time':renderTimeCentre();break;case'calculator':await renderCalculator();break;case'formulas':await renderFormulas();break;case'geometry':await renderGeometryPage();break;case'formula-calculator':await renderFormulaCalculatorsPage();break;case'notes':await renderNotes();break;case'announcements':await renderAnnouncements();break;case'messages':await renderMessages();break;case'groupchat':await renderGroupChat();break;case'reports':await renderReports();break;case'games':renderGames();break;case'album':await renderAlbum();break;case'dailylogs':await renderDailyLogs();break;case'vertex':renderVortex();break;case'settings':renderSettings();break;default:await renderDashboard();}}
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
    content.innerHTML=heading('YOUR SPACE · YOUR PACE',`Good ${new Date().getHours()<12?'morning':new Date().getHours()<17?'afternoon':'evening'}, ${profile.display_name?.split(' ')[0]||'there'}.`,'Your day, organised in one place.')+
      `<section class="dashboard-hero dashboard-identity-hero card"><div class="dashboard-hero-clock">${analogWatch('dashboard-watch')}</div><div class="student-id-card"><div class="student-id-header"><span>ASTRA NØVA · STUDENT ID</span><span class="student-id-chip">${esc((profile.role||'student').toUpperCase())}</span></div><div class="student-id-main"><div class="student-id-photo">${photo?`<img src="${esc(photo)}" alt="${esc(profile.display_name)} profile photo">`:`<span>${esc(initials(profile.display_name))}</span>`}</div><div class="student-id-info"><h2>${esc(profile.display_name||'Student')}</h2><div class="student-id-username">@${esc(profile.username||'username not set')}</div><div class="student-id-grid"><div><small>CLASS</small><b>${esc(profile.class_name||'Not set')}</b></div><div><small>HOUSE</small><b>${esc(profile.house||'Not set')}</b></div><div><small>RELIGION</small><b>${esc(religionLabel(profile.religion))}</b></div><div><small>MOTHER TONGUE</small><b>${esc(profile.mother_tongue||'Not added')}</b></div><div><small>BLOOD GROUP</small><b>${esc(profile.blood_group||'Not added')}</b></div><div><small>ADMISSION NO.</small><b>${esc(profile.admission_no||'Not set')}</b></div><div><small>DATE OF BIRTH</small><b>${profile.date_of_birth?fmtDate(profile.date_of_birth):'Not added'}</b></div></div></div></div><div class="student-id-footer"><span>MAKE TODAY COUNT.</span><button class="btn btn-quiet small" data-page="identity">Edit profile ↗</button></div></div></section>
      <div class="grid four dashboard-stats"><div class="card stat-card"><div class="stat-icon">◷</div><div><div class="stat-value">${Math.floor(totalFocus/60)}h ${totalFocus%60}m</div><div class="stat-label">FOCUS TIME</div></div></div><div class="card stat-card"><div class="stat-icon">▦</div><div><div class="stat-value">${upcoming.length}</div><div class="stat-label">UPCOMING</div></div></div><div class="card stat-card"><div class="stat-icon">∑</div><div><div class="stat-value">${formulaRows.length+CORE_FORMULAS.length+(window.ASTRA_VAULT_STUDY_CONTENT?.formulas?.length||0)}</div><div class="stat-label">FORMULAS</div></div></div><div class="card stat-card"><div class="stat-icon">✦</div><div><div class="stat-value">${scores.length}</div><div class="stat-label">GAMES PLAYED</div></div></div></div>
      <section class="card dark dashboard-reference-widget">${cardHead('REFERENCE LIBRARY','FIVE SUBJECT AREAS · GRADES 7–11')}<p class="muted-text">Jump straight into a subject reference, with formula models and study guides organised by level.</p><div class="dashboard-reference-buttons"><button data-action="open-vault-subject" data-subject="Mathematics"><span>∑</span><b>MATHEMATICS</b></button><button data-page="geometry"><span>⌖</span><b>GEOMETRY</b></button><button data-action="open-vault-subject" data-subject="Physics"><span>⌁</span><b>PHYSICS</b></button><button data-action="open-vault-subject" data-subject="Chemistry"><span>⚗</span><b>CHEMISTRY</b></button><button data-action="open-vault-subject" data-subject="Biology"><span>✿</span><b>BIOLOGY</b></button></div></section>`+
      `<section class="dashboard-geometry-promo card dark"><div class="dashboard-geometry-icon"><svg viewBox="0 0 76 76" role="img" aria-label="Geometry compass and calculator icon"><path d="M10 61L31 12L64 58Z" fill="none" stroke="#1E293B" stroke-width="3.5" stroke-linejoin="round"/><circle cx="37" cy="36" r="15" fill="#D9C79F" stroke="#1E293B" stroke-width="2.5"/><path d="M37 21V51M22 36H52" stroke="#1E293B" stroke-width="2"/><rect x="47" y="43" width="21" height="25" rx="3" fill="#EFE8D8" stroke="#A78245" stroke-width="2"/><path d="M52 49H63M52 55H55M59 55H63M52 61H55M59 61H63" stroke="#526D82" stroke-width="2" stroke-linecap="round"/></svg></div><div class="dashboard-geometry-copy"><span class="eyebrow">NEW · 2D & 3D SHAPE LAB</span><h3>Geometry Library</h3><p>Explore circle, triangle, quadrilateral and solid-shape references, properties and interactive diagrams.</p></div><button class="btn btn-primary" data-page="geometry">OPEN GEOMETRY ↗</button></section>`+
      `<div class="dashboard-widget-grid"><button class="cradle-dashboard-widget card dark" data-page="calculator" aria-label="Open full-screen scientific calculator"><span class="cradle-widget-kicker">PRECISION TOOL</span><img src="newtons_cradle.gif" alt="Animated Newton’s Cradle"><span class="cradle-widget-caption">SCIENTIFIC CALCULATOR <b>OPEN ↗</b></span></button><section class="card dark helix-dashboard-widget">${cardHead('H.E.L.I.X','ACADEMIC INTELLIGENCE')}<p class="muted-text">Your learning companion. Ask about upcoming exams, chapter progress, attendance or focus records.</p><form id="dashboard-helix-form" class="dashboard-helix-form"><input id="dashboard-helix-question" class="control" maxlength="180" placeholder="Ask H.E.L.I.X something…" required><button class="btn btn-primary small" type="submit">ASK ↗</button></form><div id="dashboard-helix-answer" class="helix-dashboard-answer">SYSTEMS ONLINE · READY WHEN YOU ARE</div><button class="btn btn-quiet small" data-page="helix">Open full H.E.L.I.X ↗</button></section><div class="card dark">${cardHead('FOCUS TIMER',`${getFocusPreferences().focusMinutes*3}-MINUTE BLOCK`)}<div class="focus-widget"><div><div class="eyebrow">${timerState.mode.toUpperCase()} SESSION</div><div class="timer-readout" id="dash-timer">${timerString()}</div><div class="timer-track"><span id="dash-timer-bar" style="width:${timerPercent()}%"></span></div></div><div class="stat-icon">◴</div></div><div class="timer-actions"><button class="btn btn-primary small" data-action="focus-toggle">${timerState.running?'Pause':'Start focus'}</button><button class="btn btn-quiet small" data-action="focus-reset">Reset</button><button class="btn btn-quiet small" data-page="time">Open Time Centre</button></div></div>
      <div class="card dark">${cardHead('UP NEXT','EXAMS & PERSONAL EVENTS')}${upcoming.length?`<div class="list">${upcoming.map(e=>`<div class="list-row"><div class="list-main"><b>${esc(e.title)}</b><small>${fmtDate(e.event_date)} · ${esc(e.kind||'Event')}</small></div><span class="tag dark">${esc(e.kind||'Event')}</span></div>`).join('')}</div>`:'<div class="empty">Nothing scheduled yet. Add an event or exam to get started.</div>'}<button class="btn btn-quiet small" data-page="calendar" style="margin-top:12px">Open calendar</button></div>
      <div class="card dark dashboard-festivals-card">${cardHead('THIS MONTH','FESTIVALS')}${festivalsHtml}<button class="btn btn-quiet small" data-page="calendar" style="margin-top:12px">Full calendar ↗</button></div>
      <div class="card dark dashboard-announcements-card">${cardHead('LATEST ANNOUNCEMENTS','SCHOOL BOARD')}${uniqueAnnouncements.length?`<div class="list">${uniqueAnnouncements.map(a=>`<div class="list-row"><div class="list-main"><b>${esc(a.title||'Announcement')}</b><small>${esc(a.body||'').slice(0,88)}${(a.body||'').length>88?'…':''}</small></div><small>${shortTime(a.created_at)}</small></div>`).join('')}</div>`:'<div class="empty">No announcements yet.</div>'}<button class="btn btn-quiet small" data-page="announcements" style="margin-top:12px">View announcements</button></div>
      <div class="card dark attendance-dashboard-card dashboard-attendance-card">${cardHead('ABSENCE RECORDER','ATTENDANCE')}${absenceRecent||'<div class="empty">No attendance entries recorded yet.</div>'}<button class="btn btn-primary small" data-page="attendance" style="margin-top:12px">Record absence / view attendance ↗</button></div>
      <div class="card dark dashboard-community-card">${cardHead('CLASS COMMUNITY','CHAT & CONNECTION')}<p class="muted-text">Open your class room or start a private conversation.</p><div class="timer-actions"><button class="btn btn-primary small" data-page="groupchat">Class Group Chat ↗</button><button class="btn btn-quiet small" data-page="messages">Direct Message ↗</button></div></div></div>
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
    if(focusBlock.completed||focusBlock.elapsed>=focusBlock.target){focusBlock={elapsed:0,breaks:0,completed:false,target:getFocusPreferences().focusMinutes*3*60};persistFocusBlock();}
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
      else{focusBlock.completed=true;persistFocusBlock();toast(`Your ${Math.round(focusBlock.target/60)}-minute focus block is complete. Great work.`);}
    }else{
      await saveFocusSegment('break',completedDuration,started);
      if(focusBlock.elapsed<focusBlock.target)beginFocusSegment();else{focusBlock.completed=true;persistFocusBlock();timerState.remaining=0;}
    }
    if(page==='time')renderTimeCentre();else if(page==='dashboard')renderDashboard();updateFocusDial();
  }
  function resetFocus(){const mins=getFocusPreferences().focusMinutes;focusBlock={elapsed:0,breaks:0,completed:false,target:mins*3*60};persistFocusBlock();timerState={...timerState,mode:'focus',duration:mins*60,remaining:mins*60,running:false,endAt:null,startedAt:null};tickFocus();if(page==='time')renderTimeCentre();else if(page==='dashboard')renderDashboard();}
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
    const all=[...personal,...exams,...festivals],today=isoToday();
    const dayEvents=date=>all.filter(e=>e.event_date===date).sort((a,b)=>(a.event_type==='Exam'?0:1)-(b.event_type==='Exam'?0:1));
    const eventRow=e=>`<div class="calendar-event-row ${e.scope==='school'?'school-event':''} ${e.event_type==='Festival'?'festival-event':''}"><div class="calendar-event-mark ${e.event_type==='Exam'?'exam-mark':e.event_type==='Festival'?'festival-mark':''}"></div><div class="list-main"><b>${esc(e.title)}</b><small>${esc(e.event_type)} · ${esc(e.notes||'')}${e.scope==='school'?' · School / public':''}</small></div>${!e.system&&(e.user_id===currentId()||(isStaff()&&e.scope==='school'))?`<button class="btn btn-quiet small" data-action="delete-row" data-table="calendar_events" data-id="${e.id}">Remove</button>`:`<span class="tag">${e.event_type==='Exam'?'EXAM':e.event_type==='Festival'?'FESTIVAL':e.scope==='school'?'SCHOOL':'PERSONAL'}</span>`}</div>`;
    let visual='',title='';
    if(calView==='month'){
      const y=calCursor.getFullYear(),m=calCursor.getMonth(),first=new Date(y,m,1),days=new Date(y,m+1,0).getDate(),start=first.getDay();title=calCursor.toLocaleDateString(undefined,{month:'long',year:'numeric'});let cells='';
      for(let i=0;i<start;i++)cells+='<div class="calendar-day outside"></div>';
      for(let d=1;d<=days;d++){const date=`${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,has=dayEvents(date);cells+=`<button class="calendar-day ${date===today?'today':''} ${date===selectedCalDate?'selected':''}" data-action="select-date" data-date="${date}" title="${esc(has.map(x=>x.title).join(' · '))}"><span class="num">${d}</span><br>${has.slice(0,4).map(e=>`<i class="dot ${e.event_type==='Exam'?'exam-dot':e.event_type==='Festival'?'festival-dot':''}"></i>`).join('')}</button>`;}
      visual=`<div class="calendar-grid">${['SUN','MON','TUE','WED','THU','FRI','SAT'].map(x=>`<div class="calendar-day-name">${x}</div>`).join('')}${cells}</div>`;
    }else{
      const anchor=new Date(`${selectedCalDate}T12:00:00`),dates=[];
      if(calView==='week'){const first=new Date(anchor);first.setDate(first.getDate()-first.getDay());for(let i=0;i<7;i++){const d=new Date(first);d.setDate(first.getDate()+i);dates.push(d);}}
      else dates.push(anchor);
      title=calView==='day'?anchor.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'}):`Week of ${dates[0].toLocaleDateString(undefined,{day:'numeric',month:'short'})}`;
      visual=`<div class="calendar-agenda ${calView==='week'?'week-agenda':''}">${dates.map(d=>{const date=d.toISOString().slice(0,10),list=dayEvents(date);return `<section class="calendar-agenda-day ${date===selectedCalDate?'active':''}"><button class="calendar-agenda-date" data-action="select-date" data-date="${date}"><span>${d.toLocaleDateString(undefined,{weekday:'short'})}</span><b>${d.getDate()}</b></button><div class="calendar-agenda-events">${list.length?list.map(eventRow).join(''):`<span class="muted-text">No events scheduled</span>`}</div></section>`;}).join('')}</div>`;
    }
    const selected=dayEvents(selectedCalDate),upcoming=all.filter(e=>e.event_date>=today).sort((a,b)=>a.event_date.localeCompare(b.event_date)).slice(0,6);
    const scopeField=isStaff()?'<label class="field"><span>VISIBILITY</span><select id="event-scope" class="control"><option value="personal">Personal</option><option value="school">School-wide</option></select></label>':'';
    content.innerHTML=heading('PLAN AHEAD','Calendar','A clear view of your schedule, school dates, festivals and examinations.')+
      `<div class="calendar-view-toolbar"><div class="calendar-view-switch">${['month','week','day'].map(v=>`<button class="${calView===v?'active':''}" data-action="calendar-view" data-view="${v}">${v[0].toUpperCase()+v.slice(1)}</button>`).join('')}</div><div class="calendar-toolbar"><button class="icon-btn" data-action="calendar-prev" aria-label="Previous ${calView}">‹</button><b>${title}</b><button class="icon-btn" data-action="calendar-next" aria-label="Next ${calView}">›</button><button class="btn btn-quiet small" data-action="calendar-today">Today</button></div></div>
      <div class="calendar-layout"><section class="card dark calendar-main-panel">${visual}<div class="calendar-legend"><span><i class="dot"></i> Personal & school events</span><span><i class="dot exam-dot"></i> Exams</span><span><i class="dot festival-dot"></i> Festivals</span></div></section><aside class="calendar-side-stack"><section class="card">${cardHead(`EVENTS · ${fmtDate(selectedCalDate)}`,'SELECTED DATE')}${selected.length?`<div class="list">${selected.map(eventRow).join('')}</div>`:'<div class="empty">No events on this date.</div>'}</section><section class="card">${cardHead('COMING UP','NEXT SIX DATES')}${upcoming.length?`<div class="list">${upcoming.map(e=>`<div class="list-row"><div class="list-main"><b>${esc(e.title)}</b><small>${fmtDate(e.event_date)} · ${esc(e.event_type)}</small></div><span class="tag">${e.event_type==='Exam'?'EXAM':e.event_type==='Festival'?'FESTIVAL':e.scope==='school'?'SCHOOL':'PERSONAL'}</span></div>`).join('')}</div>`:'<div class="empty">Nothing upcoming yet.</div>'}</section><section class="card">${cardHead('ADD TO CALENDAR','PERSONAL EVENT')}<form id="event-form" class="grid"><label class="field"><span>TITLE</span><input id="event-title" class="control" required placeholder="What is happening?"></label><div class="field-grid"><label class="field"><span>DATE</span><input id="event-date" class="control" type="date" value="${selectedCalDate}" required></label><label class="field"><span>CATEGORY</span><select id="event-type" class="control"><option>Event</option><option>Birthday</option><option>Celebration</option><option>Exam</option><option>Reminder</option></select></label></div><label class="field"><span>NOTES</span><input id="event-notes" class="control" placeholder="Optional details"></label>${scopeField}<button class="btn btn-primary" type="submit">Save event</button></form></section></aside></div><p class="tiny muted" style="margin-top:10px">Festival dates follow the curated calendar for 2026–2027. Lunar observances can vary by local calendar or moon sighting.</p>`;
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
  function formatWorldTime(zone,withSeconds=false){try{return new Intl.DateTimeFormat(undefined,{hour:'2-digit',minute:'2-digit',...(withSeconds?{second:'2-digit'}:{}),hour12:false,timeZone:zone}).format(new Date());}catch{return '--:--';}}
  function formatWorldDate(zone){try{return new Intl.DateTimeFormat(undefined,{weekday:'long',day:'numeric',month:'short',timeZone:zone}).format(new Date());}catch{return '';}}
  function renderTimeCentre(){
    const prefs=getFocusPreferences(),target=Math.max(1,focusBlock.target||prefs.focusMinutes*3*60),progress=focusElapsedNow(),step=Math.min(12,Math.floor(progress/target*12));
    const selected=WORLD_CITIES.find(c=>c.name===selectedWorldCity)||WORLD_CITIES[0];
    const cityCards=WORLD_CITIES.map(c=>`<button class="world-city-select ${c.name===selected.name?'active':''}" data-action="select-world-city" data-city="${esc(c.name)}"><b>${esc(c.name)}</b><span class="world-time" data-zone="${esc(c.zone)}">--:--</span><small>${esc(c.country)}</small></button>`).join('');
    const pins=WORLD_CITIES.map(c=>`<button class="world-map-pin ${c.name===selected.name?'active':''}" style="left:${c.x}%;top:${c.y}%" data-action="select-world-city" data-city="${esc(c.name)}" title="${esc(c.name)} · ${esc(c.zone)}"><span></span><i>${esc(c.name)}</i></button>`).join('');
    content.innerHTML=heading('TIME · ATTENTION · ROUTINE','Time Centre','Your focus sessions, stopwatch, alarms and time zones.')+
      `<section class="time-section card dark time-focus-section">${cardHead('01 · FOCUS TIMER',`${prefs.focusMinutes} MIN FOCUS · ${prefs.breakMinutes} MIN BREAKS`)}<div class="focus-console"><div class="focus-dial-wrap"><img class="focus-dial-face" src="focus_tachymeter_face.webp" alt="Your original ASTRA focus tachymeter dial"><div class="focus-dial-needle" id="focus-dial-needle" style="transform:translateX(-50%) rotate(${30+step*30}deg)"></div><div class="focus-dial-hub"></div></div><div class="focus-console-readout"><div class="eyebrow" id="focus-dial-phase">${timerState.mode==='break'?'BREAK · DIAL PAUSED':focusBlock.completed?'FOCUS BLOCK COMPLETE':'FOCUS IN PROGRESS'}</div><div class="timer-readout time-large-readout" id="timer-readout">${timerString()}</div><div class="focus-dial-count" id="focus-dial-count">${step}/12 · ${Math.floor(progress/60)} / ${Math.ceil(target/60)} MIN</div><div class="timer-track"><span id="timer-bar" style="width:${timerPercent()}%"></span></div><p class="muted-text">Your uploaded dial remains unchanged. Its hand follows progress across the complete focus block and stays still during breaks.</p><div class="timer-actions"><button class="btn btn-primary" data-action="focus-toggle">${timerState.running?'Pause':'Start focus'}</button><button class="btn btn-quiet" data-action="focus-reset">Reset block</button><button class="btn btn-quiet" data-action="focus-break">Take a ${prefs.breakMinutes}-minute break</button></div><div class="focus-break-count">BREAKS TAKEN <b>${focusBlock.breaks}/2</b> · FOCUS COMPLETED <b>${Math.floor(progress/60)}/${Math.ceil(target/60)} MIN</b></div></div></div><p class="tiny muted">A focus block contains three ${prefs.focusMinutes}-minute focus sessions, separated by two ${prefs.breakMinutes}-minute breaks. Change both durations and your leave-session behaviour in Settings.</p></section>
      <div class="grid two time-secondary-grid"><section class="time-section card dark">${cardHead('02 · STOPWATCH','ELAPSED TIME')}<div class="timer-readout" id="stopwatch-readout">${stopwatchString()}</div><div class="timer-actions" style="margin-top:14px"><button class="btn btn-primary small" data-action="stopwatch-toggle">${stopwatchState.running?'Pause':'Start stopwatch'}</button><button class="btn btn-quiet small" data-action="stopwatch-reset">Reset</button></div></section>
      <section class="time-section card dark">${cardHead('03 · ALARM','BROWSER REMINDER')}<form id="alarm-form" class="chat-compose"><input type="time" id="alarm-time" class="control" value="${esc(alarmState.time)}"><button class="btn btn-primary small" type="submit">Set alarm</button><button class="btn btn-quiet small" type="button" data-action="alarm-clear">Clear</button></form><p class="tiny muted">The alarm is checked while ASTRA is open. Allow browser notifications for an additional desktop alert.</p></section></div>
      <section class="time-section card dark world-clock-section">${cardHead('04 · WORLD CLOCK','LIVE TIME ZONES')}<div class="world-clock-overview"><div class="world-map-shell" role="group" aria-label="Schematic world map with selectable city time zones"><svg viewBox="0 0 1000 520" role="img" aria-label="Stylised world map showing continents"><path class="world-land" d="M100 105L155 67 237 61 280 82 292 121 264 149 253 190 220 216 202 259 167 251 150 216 121 192 93 148Z M242 264L279 278 292 321 280 369 259 428 234 460 219 421 224 376 208 330Z M409 110L454 82 511 90 553 116 586 127 614 151 606 177 568 182 553 211 517 216 501 250 469 252 451 219 420 203 395 161Z M496 253L534 250 560 282 554 335 529 384 503 404 480 366 467 316Z M616 113L678 82 766 92 841 121 873 156 853 181 814 184 788 210 738 202 702 180 669 173 638 151Z M784 294L831 280 867 300 851 333 814 342 789 324Z"/><path class="world-map-graticule" d="M30 130H970M30 260H970M30 390H970M180 30V490M340 30V490M500 30V490M660 30V490M820 30V490"/></svg>${pins}</div><div class="world-selected-city" id="world-selected-city"><span class="eyebrow">SELECTED TIME ZONE</span><h3>${esc(selected.name)}</h3><p>${esc(selected.country)} · ${esc(selected.zone)}</p><strong>${formatWorldTime(selected.zone,true)}</strong><small>${formatWorldDate(selected.zone)}</small></div></div><div class="world-city-grid">${cityCards}</div><p class="tiny muted">Select a city on the map or in the city list. Times update automatically using the device's international time-zone database.</p></section>`;
    startAnalog();updateWorldClocks();if(window._astraWorldClock)clearInterval(window._astraWorldClock);window._astraWorldClock=setInterval(updateWorldClocks,15000);tickFocus();
  }
  function updateWorldClocks(){$$('.world-time').forEach(e=>{e.textContent=formatWorldTime(e.dataset.zone);});const city=WORLD_CITIES.find(c=>c.name===selectedWorldCity);const selected=$('#world-selected-city');if(city&&selected){const clock=selected.querySelector('strong');if(clock)clock.textContent=formatWorldTime(city.zone,true);const date=selected.querySelector('small');if(date)date.textContent=formatWorldDate(city.zone);}}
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
  function formulaSubject(f){const c=String(f.category||'').toLowerCase();return c.includes('geometry')?'Geometry':c.includes('physics')?'Physics':c.includes('chemistry')?'Chemistry':c.includes('biology')?'Biology':'Mathematics';}
  function isGeometryShapeFormula(f){
    const title=String(f.title||'').toLowerCase().trim();
    const key=String(f.geoKey||'').toLowerCase();
    // Algebraic identities and arithmetic shortcuts stay in Mathematics.
    if(/algebraic identity|square of a sum|square of a difference|cube of a sum|cube of a difference|binomial cube identity|difference of two squares|sum of cubes|difference of cubes|squared binomial|square ending in 5|two-digit square|near-100 square|near-base square|next perfect square|next perfect cube|difference of consecutive squares|difference of consecutive cubes/.test(title))return false;
    if(key.startsWith('shape-')||key==='pythagorean')return true;
    const shapeTerm=/\b(circle|semicircle|sector|arc|triangle|square|rectangle|quadrilateral|trapezium|rhombus|parallelogram|kite|polygon|cube|cuboid|cylinder|cone|sphere|hemisphere|frustum|prism|pyramid|annulus|torus)\b/;
    const geometryOperation=/\b(area|perimeter|circumference|surface|volume|diagonal|arc length|angle sum|radius|diameter|heron|tsa|csa|lsa|pythagorean|geometry|geometrical)\b/;
    if(shapeTerm.test(title)&&geometryOperation.test(title))return true;
    return /^(pythagorean theorem|area of a triangle|heron.?s formula|circumference of a circle|area of a circle|surface area of a cube|volume of a cube|cuboid volume|cylinder volume|cylinder curved surface area|cone volume|sphere volume|sphere surface area)$/.test(title);
  }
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
  function geoPart(label,description,shape){return `<g class="geo-part" data-action="select-geo-part" role="button" tabindex="0" data-geo-label="${esc(label)}" data-geo-description="${esc(description)}" aria-label="${esc(label)}: ${esc(description)}">${shape}<title>${esc(description)}</title></g>`;}
  function shapeModelPanel(key,data){
    const c='#53677c', gold='#c6a663', pale='#e6d5b3', green='#b9c9b0', rose='#d7b5aa';
    let svg='';
    if(key==='shape-rectangle')svg=`<svg class="geo-svg shape-model" viewBox="0 0 480 270" role="img" aria-label="Rectangle with proportional length and breadth, right angle and formula labels"><text x="232" y="22" text-anchor="middle" class="geo-caption">Rectangle · the opposite sides are equal</text>${geoPart('Area = l × b','The shaded region is tiled conceptually by unit squares. Its area is the number of rows (breadth b) multiplied by the number of columns (length l).',`<rect x="92" y="48" width="280" height="160" fill="${pale}" fill-opacity=".76" stroke="${gold}" stroke-width="2"/>`)}${geoPart('Length l','The longer horizontal dimension is the length. The drawing uses a 280:160 ratio, approximately 7:4.',`<path d="M92 224H372M92 218V230M372 218V230" stroke="${c}" stroke-width="2"/>`)}${geoPart('Breadth b','The vertical side is the breadth. It is perpendicular to the length.',`<path d="M72 48V208M66 48H78M66 208H78" stroke="${c}" stroke-width="2"/>`)}<path d="M92 192h16v16" fill="none" stroke="${c}" stroke-width="2"/><text x="232" y="246" text-anchor="middle" class="geo-caption">A = lb  ·  P = 2(l + b)</text><text x="49" y="132" class="geo-small">b</text><text x="232" y="240" class="geo-small">l</text></svg>`;
    else if(key==='shape-square')svg=`<svg class="geo-svg shape-model" viewBox="0 0 420 270" role="img" aria-label="Square with four equal sides and right angles"><text x="210" y="22" text-anchor="middle" class="geo-caption">Square · all four sides have the same length</text>${geoPart('Area = a²','The interior is a square array of a-by-a unit squares. Area equals side multiplied by itself.',`<rect x="120" y="42" width="180" height="180" fill="${pale}" stroke="${gold}" stroke-width="2"/>`)}${geoPart('Side a','Each side has length a. The model is a true square: 180 by 180 units.',`<path d="M120 232H300M120 226V238M300 226V238M308 42V222M302 42H314M302 222H314" stroke="${c}" stroke-width="2"/>`)}<path d="M120 204h18v18" fill="none" stroke="${c}" stroke-width="2"/><text x="210" y="251" text-anchor="middle" class="geo-caption">A = a²  ·  P = 4a</text><text x="320" y="137" class="geo-small">a</text></svg>`;
    else if(key==='shape-triangle')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 250" role="img" aria-label="Triangle and perpendicular height"><path d="M70 205H390" stroke="${c}" stroke-width="2"/>${geoPart('½bh','The shaded triangular region is half of a parallelogram with the same base b and perpendicular height h.',`<path d="M70 205L180 42L390 205Z" fill="${pale}" stroke="${gold}" stroke-width="2"/>`)}<path d="M180 42V205H192" fill="none" stroke="${c}" stroke-dasharray="5 4"/><text x="188" y="124">h</text><text x="230" y="230" text-anchor="middle">base b</text><text x="230" y="20" text-anchor="middle" class="geo-caption">A = ½ × base × perpendicular height</text></svg>`;
    else if(key==='shape-parallelogram')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 250" role="img" aria-label="Parallelogram with height"><path d="M105 190L175 58H385L315 190Z" fill="${pale}" stroke="${gold}" stroke-width="2"/>${geoPart('bh','The shaded parallelogram can be rearranged into a rectangle with base b and perpendicular height h. The sloping side is not the height.',`<path d="M105 190L175 58H385L315 190Z" fill="${pale}" fill-opacity=".15" stroke="none"/>`)}<path d="M175 58V190H187" stroke="${c}" stroke-dasharray="5 4" fill="none"/><text x="188" y="130">h</text><text x="245" y="214" text-anchor="middle">base b</text><text x="245" y="26" text-anchor="middle" class="geo-caption">A = b × h</text></svg>`;
    else if(key==='shape-trapezium')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 250" role="img" aria-label="Trapezium with parallel sides a and b"><path d="M150 48H310L390 194H70Z" fill="${pale}" stroke="${gold}" stroke-width="2"/>${geoPart('½(a+b)h','The two parallel sides have lengths a and b. The perpendicular distance h between them multiplies their average length to give the area.',`<path d="M150 48H310L390 194H70Z" fill="${pale}" fill-opacity=".12" stroke="none"/>`)}<path d="M150 48V194H162" stroke="${c}" stroke-dasharray="5 4" fill="none"/><text x="137" y="125">h</text><text x="230" y="38" text-anchor="middle">a</text><text x="230" y="215" text-anchor="middle">b</text><text x="230" y="236" text-anchor="middle" class="geo-caption">A = ½(a + b)h</text></svg>`;
    else if(key==='shape-rhombus')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 250" role="img" aria-label="Rhombus with diagonals"><path d="M230 28L380 125L230 222L80 125Z" fill="${pale}" stroke="${gold}" stroke-width="2"/>${geoPart('d₁ × d₂','The diagonals of this rhombus are perpendicular. They split it into four right triangles whose combined area is half the product of the diagonals.',`<path d="M230 28L380 125L230 222L80 125Z" fill="${pale}" fill-opacity=".10" stroke="none"/>`)}<path d="M80 125H380 M230 28V222" stroke="${c}" stroke-width="2" stroke-dasharray="5 4"/><text x="230" y="115" text-anchor="middle">d₁</text><text x="241" y="48">d₂</text><text x="230" y="244" text-anchor="middle" class="geo-caption">A = ½d₁d₂</text></svg>`;
    else if(key==='shape-kite')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 250" role="img" aria-label="Kite with perpendicular diagonals"><path d="M230 25L360 112L230 222L100 112Z" fill="${rose}" stroke="${gold}" stroke-width="2"/>${geoPart('½d₁d₂','The diagonals cross at right angles in this kite. The four right-triangle areas combine to one-half of diagonal 1 multiplied by diagonal 2.',`<path d="M230 25L360 112L230 222L100 112Z" fill="${rose}" fill-opacity=".12" stroke="none"/>`)}<path d="M100 112H360 M230 25V222" stroke="${c}" stroke-dasharray="5 4" stroke-width="2"/><text x="230" y="101" text-anchor="middle">d₁</text><text x="243" y="45">d₂</text><text x="230" y="244" text-anchor="middle" class="geo-caption">A = ½d₁d₂</text></svg>`;
    else if(key==='shape-vector')svg=`<svg class="geo-svg shape-model" viewBox="0 0 500 300" role="img" aria-label="Vector from origin with horizontal and vertical components and direction angle"><defs><marker id="vector-tip" markerWidth="9" markerHeight="9" refX="7" refY="3" orient="auto"><path d="M0 0L7 3L0 6Z" fill="${gold}"/></marker></defs><path d="M65 238H440M100 260V35" stroke="${c}" stroke-width="1.8"/><path d="M430 232l10 6-10 6M94 45l6-10 6 10" fill="none" stroke="${c}" stroke-width="1.8"/><path d="M100 238L350 78" stroke="${gold}" stroke-width="5" marker-end="url(#vector-tip)"/>${geoPart('Vector A','The arrow is vector A. Its length represents magnitude and its arrowhead shows direction. A vector has both magnitude and direction.',`<path d="M100 238L350 78" stroke="${gold}" stroke-width="5" marker-end="url(#vector-tip)"/>`)}${geoPart('Horizontal component Aₓ = A cos θ','The horizontal component is the adjacent side of the right triangle: Aₓ = A cos θ.',`<path d="M100 238H350" stroke="#6d8fa9" stroke-width="4"/>`)}${geoPart('Vertical component Aᵧ = A sin θ','The vertical component is the opposite side of the right triangle: Aᵧ = A sin θ.',`<path d="M350 238V78" stroke="#78996c" stroke-width="4"/>`)}${geoPart('Direction angle θ','θ is measured anticlockwise from the positive x-axis to the vector.',`<path d="M150 238A50 50 0 0 0 142 211" stroke="${rose}" stroke-width="3" fill="none"/>`)}<path d="M350 78V238H100" stroke="${c}" stroke-dasharray="5 5" fill="none"/><text x="220" y="258" class="geo-small">Aₓ</text><text x="360" y="160" class="geo-small">Aᵧ</text><text x="220" y="118" class="geo-small">A</text><text x="155" y="228" class="geo-small">θ</text><text x="450" y="244" class="geo-small">x</text><text x="106" y="34" class="geo-small">y</text><text x="250" y="290" text-anchor="middle" class="geo-caption">A = Aₓ i + Aᵧ j  ·  |A| = √(Aₓ² + Aᵧ²)</text></svg>`;
    else if(key==='shape-coordinate-circle')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 270" role="img" aria-label="Circle on coordinate axes with centre h k and radius r"><path d="M45 210H420M85 240V24" stroke="${c}" stroke-width="1.8"/><path d="M408 204l12 6-12 6M79 36l6-12 6 12" stroke="${c}" stroke-width="1.8" fill="none"/><circle cx="250" cy="125" r="84" fill="${pale}" fill-opacity=".45" stroke="${gold}" stroke-width="3"/>${geoPart('Centre C(h, k)','The circle’s centre is the fixed point (h, k). Every point on the circle is exactly r units from this centre.',`<circle cx="250" cy="125" r="8" fill="${c}"/>`)}${geoPart('Radius r','The radius is the straight-line distance from the centre to any point on the circumference.',`<path d="M250 125L334 125" stroke="${rose}" stroke-width="5"/>`)}${geoPart('Circle boundary','Every point (x, y) on the circle satisfies (x−h)² + (y−k)² = r². If the centre is the origin, h = 0 and k = 0, giving x² + y² = r².',`<circle cx="250" cy="125" r="84" fill="none" stroke="${gold}" stroke-width="3"/>`)}<path d="M250 125V210 M85 125H250" stroke="${c}" stroke-dasharray="5 4"/><text x="250" y="232" text-anchor="middle" class="geo-small">C(h, k)</text><text x="295" y="116">r</text><text x="432" y="215" class="geo-small">x</text><text x="95" y="20" class="geo-small">y</text><text x="230" y="18" text-anchor="middle" class="geo-caption">(x − h)² + (y − k)² = r²</text></svg>`;
    else if(key==='shape-circle')svg=`<svg class="geo-svg shape-model" viewBox="0 0 500 300" role="img" aria-label="Circle diagram clearly marking centre, radius, diameter, circumference and area"><text x="250" y="20" text-anchor="middle" class="geo-caption">CIRCLE · radius, diameter, circumference and area</text>${geoPart('Area A = πr²','The entire shaded disk is the area enclosed by the circumference. The radius is squared because the area is measured in square units.',`<circle cx="220" cy="153" r="105" fill="${pale}" fill-opacity=".72" stroke="none"/>`)}${geoPart('Circumference C = 2πr','The circumference is the complete curved boundary of the circle: the distance all the way around. It equals π times the diameter, or 2π times the radius.',`<circle cx="220" cy="153" r="105" fill="none" stroke="${gold}" stroke-width="5"/>`)}${geoPart('Radius r','A radius is a line segment from the centre to any point on the circumference.',`<path d="M220 153L325 153" stroke="${c}" stroke-width="4"/>`)}${geoPart('Diameter d = 2r','The diameter is a straight line through the centre joining two points on the circle. It is made of two radii.',`<path d="M115 153H325" stroke="${rose}" stroke-width="3.5"/>`)}<circle cx="220" cy="153" r="5" fill="${c}"/><path d="M220 153V258M115 153H220" stroke="${c}" stroke-dasharray="4 4" fill="none"/><text x="272" y="143" class="geo-small">r</text><text x="220" y="282" text-anchor="middle" class="geo-caption">C = 2πr = πd  ·  A = πr²</text><text x="222" y="143" class="geo-small">O</text></svg>`;
    else if(key==='shape-heron-triangle')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 270" role="img" aria-label="A triangle with side lengths 13, 14 and 15, drawn to scale for Heron's formula"><path d="M95 210L305 210L170 30Z" fill="${pale}" stroke="${gold}" stroke-width="3"/>${geoPart('Side lengths 13, 14, 15','The triangle is drawn to scale at 15 model units per side unit: base 14 is 210 units, side 13 is 195 units and side 15 is 225 units.',`<path d="M95 210L305 210L170 30Z" fill="${pale}" fill-opacity=".1" stroke="none"/>`)}${geoPart('s = 21','Semi-perimeter s = (13 + 14 + 15)/2 = 21.',`<path d="M95 210L170 30L305 210" fill="none" stroke="${rose}" stroke-width="5"/>`)}${geoPart('Area = 84 square units','Heron’s formula gives √[21(21−13)(21−14)(21−15)] = √(21×8×7×6) = √7056 = 84 square units.',`<path d="M95 210L305 210L170 30Z" fill="${green}" fill-opacity=".35" stroke="none"/>`)}<path d="M170 30V210" stroke="${c}" stroke-dasharray="5 4"/><path d="M170 196h14v14" stroke="${c}" fill="none"/><text x="170" y="228" text-anchor="middle" class="geo-small">height = 12</text><text x="100" y="119">13</text><text x="239" y="116">15</text><text x="200" y="230" text-anchor="middle">base = 14</text><text x="220" y="18" text-anchor="middle" class="geo-caption">A = √[s(s−a)(s−b)(s−c)] = 84</text></svg>`;
    else if(key==='shape-equilateral-triangle')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 270" role="img" aria-label="Equilateral triangle with exact 60 degree angles and perpendicular altitude"><path d="M230 36L130 209.205L330 209.205Z" fill="${pale}" stroke="${gold}" stroke-width="2"/>${geoPart('a','All three sides have the same length a. The equilateral triangle is drawn to scale: each side is 200 model units.',`<path d="M230 36L130 209.205L330 209.205Z" fill="${pale}" fill-opacity=".16" stroke="none"/>`)}${geoPart('h = (√3/2)a','The altitude bisects the 200-unit base into two 100-unit halves and forms a 30°–60°–90° triangle. Thus h = √(a² − (a/2)²) = √3a/2.',`<path d="M230 36V209.205" stroke="${c}" stroke-width="2.5" stroke-dasharray="5 4"/>`)}<path d="M230 195h14v14" stroke="${c}" fill="none"/><text x="244" y="128">h</text><text x="230" y="235" text-anchor="middle">a</text><text x="230" y="20" text-anchor="middle" class="geo-caption">A = ½ × a × (√3a/2) = √3a²/4</text><text x="130" y="226" text-anchor="middle" class="geo-small">a</text><text x="330" y="226" text-anchor="middle" class="geo-small">a</text></svg>`;
    else if(key==='shape-segment')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 270" role="img" aria-label="Ninety degree circular segment shown as sector minus triangle"><circle cx="220" cy="143" r="100" fill="none" stroke="${gold}" stroke-width="2"/><path d="M220 143L220 43A100 100 0 0 1 320 143Z" fill="${rose}" fill-opacity=".8" stroke="${gold}" stroke-width="2"/>${geoPart('Sector = (90/360)πr²','The quarter-circle sector occupies 90° out of 360°, so its area is one quarter of πr².',`<path d="M220 143L220 43A100 100 0 0 1 320 143Z" fill="${pale}" fill-opacity=".35" stroke="none"/>`)}${geoPart('Triangle = ½r²','The two straight sides are radii at right angles. Their triangle area is ½ × r × r.',`<path d="M220 143L220 43L320 143Z" fill="${green}" fill-opacity=".65" stroke="${c}" stroke-width="1.5"/>`)}${geoPart('Segment = sector − triangle','The curved cap between the chord and arc is the circular segment. Subtract the triangle from the sector to obtain its area.',`<path d="M220 43A100 100 0 0 1 320 143L220 43Z" fill="${rose}" fill-opacity=".6" stroke="${gold}" stroke-width="2"/>`)}<path d="M220 143V43M220 143H320" stroke="${c}" stroke-width="2"/><path d="M220 127h16v16" stroke="${c}" fill="none"/><text x="205" y="95">r</text><text x="270" y="160">r</text><text x="245" y="118" class="geo-small">90°</text><text x="220" y="20" text-anchor="middle" class="geo-caption">Asegment = (πr²/4) − (r²/2)</text></svg>`;
    else if(key==='shape-cyclic-quadrilateral')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 270" role="img" aria-label="Cyclic quadrilateral with all four vertices on one circumcircle"><circle cx="220" cy="142" r="101" fill="${pale}" fill-opacity=".18" stroke="${gold}" stroke-width="2" stroke-dasharray="5 4"/><path d="M162.64 60.09L301.91 84.64L277.36 223.91L126.03 176.20Z" fill="${green}" fill-opacity=".48" stroke="${gold}" stroke-width="3"/>${geoPart('a, b, c, d','The four sides join four vertices on the same circle. The shape is cyclic because all vertices lie on one circumcircle.',`<path d="M162.64 60.09L301.91 84.64L277.36 223.91L126.03 176.20Z" fill="${green}" fill-opacity=".10" stroke="none"/>`)}${geoPart('s = (a+b+c+d)/2','The semi-perimeter s is half the sum of the four side lengths. It is used in Brahmagupta’s area formula.',`<path d="M162.64 60.09L301.91 84.64L277.36 223.91L126.03 176.20Z" fill="none" stroke="${rose}" stroke-width="5"/>`)}<circle cx="220" cy="142" r="3.5" fill="${c}"/><text x="232" y="73" class="geo-small">a</text><text x="292" y="158" class="geo-small">b</text><text x="202" y="207" class="geo-small">c</text><text x="137" y="119" class="geo-small">d</text><text x="220" y="15" text-anchor="middle" class="geo-caption">A = √[(s−a)(s−b)(s−c)(s−d)]</text><text x="220" y="260" text-anchor="middle" class="geo-small">The four vertices share one circumcircle.</text></svg>`;
    else if(key==='shape-semicircle')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 250" role="img" aria-label="Semicircle and its diameter"><path d="M100 185A110 110 0 0 1 320 185Z" fill="${pale}" stroke="${gold}" stroke-width="2"/>${geoPart('½πr²','The curved half-disk is half the area of a full circle with the same radius.',`<path d="M100 185A110 110 0 0 1 320 185Z" fill="${pale}" fill-opacity=".15" stroke="none"/>`)}${geoPart('2r','The straight base is the diameter and contributes 2r to the perimeter.',`<path d="M100 185H320" stroke="${c}" stroke-width="3"/>`)}<path d="M210 185V75" stroke="${rose}" stroke-dasharray="5 4" stroke-width="2"/><text x="220" y="130">r</text><text x="210" y="225" text-anchor="middle" class="geo-caption">A = ½πr²  ·  P = πr + 2r</text></svg>`;
    else if(key==='shape-sector')svg=`<svg class="geo-svg shape-model" viewBox="0 0 500 300" role="img" aria-label="Circular sector with clearly marked central angle, radii, curved arc, sector area and arc length"><text x="250" y="20" text-anchor="middle" class="geo-caption">SECTOR · the highlighted wedge is a fraction of the full circle</text><circle cx="220" cy="154" r="108" fill="none" stroke="#b8b0a1" stroke-width="2" stroke-dasharray="5 5"/>${geoPart('Sector area A = (θ/360°)πr²','The highlighted wedge is the sector. Its area is the same fraction θ/360° of the full circle area πr².',`<path d="M220 154L328 154A108 108 0 0 0 274 60Z" fill="${pale}" fill-opacity=".9" stroke="${gold}" stroke-width="2"/>`)}${geoPart('Arc length s = (θ/360°)2πr','The curved outer edge is the arc. Its length is the same fraction θ/360° of the full circumference 2πr.',`<path d="M328 154A108 108 0 0 0 274 60" fill="none" stroke="${rose}" stroke-width="7" stroke-linecap="round"/>`)}${geoPart('Radius r','Both straight sides of the sector are radii. Each is the same distance r from the centre to the circumference.',`<path d="M220 154L328 154M220 154L274 60" stroke="${c}" stroke-width="3.5"/>`)}${geoPart('Central angle θ','The angle θ is measured at the centre between the two radii. It determines what fraction of the circle is included.',`<path d="M249 154A29 29 0 0 0 234.5 128.9" fill="none" stroke="${c}" stroke-width="2.5"/>`)}<circle cx="220" cy="154" r="5" fill="${c}"/><text x="270" y="145" class="geo-small">r</text><text x="237" y="125" class="geo-small">θ</text><text x="250" y="282" text-anchor="middle" class="geo-caption">s = (θ/360°)·2πr  ·  A = (θ/360°)·πr²</text></svg>`;
    else if(key==='shape-annulus')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 250" role="img" aria-label="Annulus between two concentric circles"><circle cx="220" cy="126" r="100" fill="${pale}" stroke="${gold}" stroke-width="2"/><circle cx="220" cy="126" r="57" fill="#F2EADB" stroke="${c}" stroke-width="2"/>${geoPart('π(R² − r²)','The ring is the larger disk minus the smaller disk. R is the outer radius and r is the inner radius.',`<path d="M220 26A100 100 0 1 1 219.9 26Z" fill="${pale}" fill-opacity=".08" stroke="none"/>`)}<path d="M220 126H320 M220 126V69" stroke="${c}" stroke-width="2"/><text x="270" y="116">R</text><text x="225" y="93">r</text><text x="220" y="244" text-anchor="middle" class="geo-caption">A = πR² − πr²</text></svg>`;
    else if(key==='shape-cube')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 260" role="img" aria-label="Isometric cube"><path d="M120 95L225 36L330 95L225 155Z" fill="${pale}" stroke="${gold}" stroke-width="2"/><path d="M120 95V205L225 244V155Z" fill="${green}" stroke="${gold}" stroke-width="2"/><path d="M225 155V244L330 205V95Z" fill="${rose}" stroke="${gold}" stroke-width="2"/>${geoPart('a³','The cube volume is edge length a multiplied in three perpendicular directions: a × a × a.',`<path d="M120 95V205L225 244V155Z" fill="${green}" fill-opacity=".08" stroke="none"/>`)}${geoPart('6a²','Six congruent square faces, each with area a², make the total surface area 6a².',`<path d="M120 95L225 36L330 95L225 155Z" fill="${pale}" fill-opacity=".08" stroke="none"/>`)}<text x="102" y="153">a</text><text x="276" y="228">a</text><text x="218" y="22" class="geo-caption">V = a³  ·  TSA = 6a²</text></svg>`;
    else if(key==='shape-cuboid')svg=`<svg class="geo-svg shape-model" viewBox="0 0 480 260" role="img" aria-label="Isometric cuboid with length breadth height"><path d="M90 92L260 40L385 92L215 145Z" fill="${pale}" stroke="${gold}" stroke-width="2"/><path d="M90 92V202L215 245V145Z" fill="${green}" stroke="${gold}" stroke-width="2"/><path d="M215 145V245L385 192V92Z" fill="${rose}" stroke="${gold}" stroke-width="2"/>${geoPart('l × b × h','The volume is the product of three mutually perpendicular dimensions: length, breadth and height.',`<path d="M90 92L260 40L385 92L215 145Z" fill="${pale}" fill-opacity=".08" stroke="none"/>`)}${geoPart('2(lb+bh+hl)','There are two faces of each size: lb, bh and hl. Add their areas in pairs.',`<path d="M90 92V202L215 245V145Z" fill="${green}" fill-opacity=".08" stroke="none"/>`)}<text x="270" y="30">b</text><text x="73" y="153">h</text><text x="306" y="222">l</text><text x="236" y="18" class="geo-caption">V = lbh  ·  TSA = 2(lb + bh + hl)</text></svg>`;
    else if(key==='shape-cylinder')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 260" role="img" aria-label="Cylinder with radius and height"><ellipse cx="220" cy="60" rx="88" ry="26" fill="${pale}" stroke="${gold}" stroke-width="2"/><path d="M132 60V190A88 26 0 0 0 308 190V60" fill="${green}" fill-opacity=".42" stroke="${gold}" stroke-width="2"/><path d="M132 190A88 26 0 0 0 308 190" fill="none" stroke="${gold}" stroke-width="2"/>${geoPart('πr²h','Stacking circular layers of base area πr² through height h gives volume πr²h.',`<path d="M132 60V190A88 26 0 0 0 308 190V60Z" fill="${green}" fill-opacity=".12" stroke="none"/>`)}${geoPart('2πrh','Unroll the curved surface: it becomes a rectangle of height h and width equal to the circular circumference 2πr.',`<path d="M132 60V190M308 60V190" stroke="${c}" stroke-width="2"/>`)}<path d="M220 60H308" stroke="${c}" stroke-width="2"/><text x="265" y="50">r</text><text x="318" y="130">h</text><text x="220" y="230" text-anchor="middle" class="geo-caption">V = πr²h  ·  CSA = 2πrh  ·  TSA = 2πr(h+r)</text></svg>`;
    else if(key==='shape-cone')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 270" role="img" aria-label="Right circular cone with radius height and slant height"><path d="M220 35L120 208A100 25 0 0 0 320 208Z" fill="${pale}" fill-opacity=".7" stroke="${gold}" stroke-width="2"/><ellipse cx="220" cy="208" rx="100" ry="25" fill="none" stroke="${gold}" stroke-width="2"/>${geoPart('⅓πr²h','A cone has one-third the volume of a cylinder with the same circular base and perpendicular height.',`<path d="M220 35L120 208A100 25 0 0 0 320 208Z" fill="${pale}" fill-opacity=".1" stroke="none"/>`)}${geoPart('l','Slant height l runs along the sloping surface from the apex to the circular edge; for a right cone l² = r² + h².',`<path d="M220 35L320 208" stroke="${c}" stroke-width="2"/>`)}<path d="M220 35V208H320" stroke="${c}" stroke-dasharray="5 4" fill="none"/><text x="230" y="130">h</text><text x="270" y="202">r</text><text x="220" y="246" text-anchor="middle" class="geo-caption">V = ⅓πr²h  ·  CSA = πrl</text></svg>`;
    else if(key==='shape-sphere')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 250" role="img" aria-label="Sphere with equator and radius"><circle cx="220" cy="124" r="96" fill="${pale}" stroke="${gold}" stroke-width="2"/><ellipse cx="220" cy="124" rx="96" ry="32" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="5 4"/>${geoPart('4πr²','The full curved surface area of a sphere is four times the area of a great circle.',`<circle cx="220" cy="124" r="96" fill="${pale}" fill-opacity=".12" stroke="none"/>`)}${geoPart('r','The radius is the distance from the centre to any point on the spherical surface.',`<path d="M220 124L316 124" stroke="${rose}" stroke-width="3"/>`)}<circle cx="220" cy="124" r="4" fill="${c}"/><text x="220" y="20" text-anchor="middle" class="geo-caption">SA = 4πr²  ·  V = ⁴⁄₃πr³</text></svg>`;
    else if(key==='shape-hemisphere')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 250" role="img" aria-label="Hemisphere with curved surface and base"><path d="M110 160A110 110 0 0 1 330 160Z" fill="${pale}" stroke="${gold}" stroke-width="2"/><ellipse cx="220" cy="160" rx="110" ry="25" fill="none" stroke="${gold}" stroke-width="2"/>${geoPart('2πr²','The curved surface is half of a sphere’s total surface area.',`<path d="M110 160A110 110 0 0 1 330 160Z" fill="${pale}" fill-opacity=".12" stroke="none"/>`)}${geoPart('πr²','The flat circular base adds πr² to the curved area, making total area 3πr².',`<ellipse cx="220" cy="160" rx="110" ry="25" fill="${green}" fill-opacity=".6" stroke="${c}" stroke-width="1.5"/>`)}<text x="220" y="225" text-anchor="middle" class="geo-caption">CSA = 2πr²  ·  TSA = 3πr²  ·  V = ⅔πr³</text></svg>`;
    else if(key==='shape-regular-polygon')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 250" role="img" aria-label="Regular hexagon divided into equal triangles"><path d="M140 45L260 45L320 145L260 245L140 245L80 145Z" fill="${pale}" stroke="${gold}" stroke-width="2"/>${geoPart('½ × perimeter × apothem','Join the centre to each vertex. The polygon becomes equal triangles, each with a side on the perimeter and perpendicular height equal to the apothem.',`<path d="M200 145L140 45L260 45Z M200 145L260 45L320 145Z M200 145L320 145L260 245Z M200 145L260 245L140 245Z M200 145L140 245L80 145Z M200 145L80 145L140 45Z" fill="${green}" fill-opacity=".32" stroke="${gold}" stroke-width="1"/>`)}<path d="M200 145V45" stroke="${c}" stroke-dasharray="5 4"/><circle cx="200" cy="145" r="4" fill="${c}"/><text x="212" y="96">apothem</text><text x="200" y="18" text-anchor="middle" class="geo-caption">A = ½ × perimeter × apothem</text></svg>`;
    else if(key==='shape-triangular-prism')svg=`<svg class="geo-svg shape-model" viewBox="0 0 480 260" role="img" aria-label="Triangular prism with cross-section and length"><path d="M80 185L140 65L205 185Z" fill="${pale}" stroke="${gold}" stroke-width="2"/><path d="M205 185L300 135L360 15L265 65Z" fill="${rose}" fill-opacity=".6" stroke="${gold}" stroke-width="2"/><path d="M140 65L265 65L360 15M80 185L205 185L300 135" stroke="${gold}" stroke-width="2" fill="none"/>${geoPart('A(base) × L','The prism keeps the same triangular cross-section along its length L. Volume is the cross-sectional area multiplied by that length.',`<path d="M80 185L140 65L205 185Z" fill="${pale}" fill-opacity=".18" stroke="none"/>`)}<text x="140" y="211" text-anchor="middle">triangular base</text><text x="300" y="111">L</text><text x="240" y="240" text-anchor="middle" class="geo-caption">V = area of triangle × prism length</text></svg>`;
    else if(key==='shape-square-pyramid')svg=`<svg class="geo-svg shape-model" viewBox="0 0 460 270" role="img" aria-label="Square pyramid showing base side and vertical height"><path d="M230 35L85 180L230 240L375 180Z" fill="${pale}" stroke="${gold}" stroke-width="2"/><path d="M230 35L85 180L230 145Z" fill="${green}" fill-opacity=".62" stroke="${gold}" stroke-width="2"/><path d="M230 35L375 180L230 145Z" fill="${rose}" fill-opacity=".62" stroke="${gold}" stroke-width="2"/><path d="M230 35V180" stroke="${c}" stroke-dasharray="5 4"/><path d="M230 145V180H265" stroke="${c}" stroke-width="1.5" fill="none"/>${geoPart('⅓a²h','The pyramid’s volume is one-third of a prism with the same square base area a² and perpendicular height h.',`<path d="M230 35L85 180L230 240L375 180Z" fill="${pale}" fill-opacity=".08" stroke="none"/>`)}<text x="242" y="110">h</text><text x="230" y="258" text-anchor="middle" class="geo-caption">V = ⅓a²h</text></svg>`;
    return `<div class="geo-panel"><h4>${esc(data.title)}</h4><p>${esc(data.caption)}</p>${svg}<div class="geo-selected-explanation" aria-live="polite">Select a labelled part of the model to see what it represents and how the formula is built.</div></div>`;
  }
  function organelleThumb(key){
    const art={
      'cell-wall':'<rect x="27" y="22" width="66" height="50" rx="8" fill="#d6dfb4" stroke="#6c8764" stroke-width="8"/><rect x="35" y="30" width="50" height="34" rx="5" fill="#e7efda" stroke="#7e9d80" stroke-width="2"/>',
      'cell-membrane':'<path d="M20 47C20 14 100 14 100 47S20 80 20 47Z" fill="#e4d5b8" stroke="#6d8b9d" stroke-width="5"/><path d="M27 47C27 22 93 22 93 47S27 72 27 47Z" fill="none" stroke="#b18d59" stroke-width="2"/>',
      cytoplasm:'<ellipse cx="60" cy="47" rx="42" ry="27" fill="#dbe3cb" stroke="#8ca08a" stroke-width="2"/>',
      nucleus:'<circle cx="60" cy="47" r="31" fill="#d9c8e0" stroke="#856a9b" stroke-width="2"/><circle cx="60" cy="47" r="10" fill="#795d91"/>',
      nucleolus:'<circle cx="60" cy="47" r="27" fill="#e9e1ee" stroke="#856a9b" stroke-width="2"/><circle cx="60" cy="47" r="12" fill="#795d91"/>',
      mitochondrion:'<ellipse cx="60" cy="47" rx="43" ry="23" fill="#efc4a1" stroke="#9c6b4c" stroke-width="2"/><path d="M27 47q10-22 20 0t20 0t20 0" fill="none" stroke="#9c6b4c" stroke-width="3"/>',
      ribosome:'<circle cx="34" cy="38" r="7" fill="#6d839d"/><circle cx="59" cy="54" r="7" fill="#6d839d"/><circle cx="83" cy="35" r="7" fill="#6d839d"/>',
      'rough-er':'<path d="M18 34q18-20 36 0t36 0M18 49q18-20 36 0t36 0M18 64q18-20 36 0t36 0" fill="none" stroke="#7390a3" stroke-width="4"/><g fill="#6d839d"><circle cx="29" cy="29" r="2.5"/><circle cx="52" cy="39" r="2.5"/><circle cx="78" cy="29" r="2.5"/></g>',
      'smooth-er':'<path d="M18 34q18-20 36 0t36 0M18 49q18-20 36 0t36 0M18 64q18-20 36 0t36 0" fill="none" stroke="#7390a3" stroke-width="4"/>',
      golgi:'<path d="M20 34q40-16 80 0M24 44q36-14 72 0M28 54q32-12 64 0M32 64q28-10 56 0" fill="none" stroke="#b98e50" stroke-width="5" stroke-linecap="round"/>',
      lysosome:'<circle cx="60" cy="47" r="27" fill="#e9d0a8" stroke="#aa7a4b" stroke-width="2"/><circle cx="50" cy="39" r="4" fill="#aa7a4b"/><circle cx="68" cy="54" r="5" fill="#aa7a4b"/>',
      vacuole:'<rect x="25" y="18" width="70" height="58" rx="17" fill="#b9d9d8" stroke="#679798" stroke-width="2"/>',
      chloroplast:'<ellipse cx="60" cy="47" rx="43" ry="23" fill="#b6d18d" stroke="#63805c" stroke-width="2"/><path d="M28 39h64M28 47h64M28 55h64" stroke="#63805c" stroke-width="3"/>',
      peroxisome:'<circle cx="60" cy="47" r="27" fill="#e5d2b6" stroke="#967d5d" stroke-width="2"/><path d="M45 33l30 28M75 33L45 61" stroke="#967d5d" stroke-width="2"/>',
      cytoskeleton:'<path d="M20 68L38 24L70 68L98 23M18 45L100 45" fill="none" stroke="#7795a3" stroke-width="4" stroke-linecap="round"/>',
      centrosome:'<path d="M35 30l50 35M40 65l40-35" stroke="#9279a2" stroke-width="8" stroke-linecap="round"/>',
      vesicle:'<circle cx="60" cy="47" r="27" fill="#e8d4be" stroke="#b58d5f" stroke-width="3"/><circle cx="52" cy="41" r="5" fill="#c4a16e"/>',
      'cilia-flagella':'<path d="M20 66q15-24 0-42M37 66q15-24 0-42M54 66q15-24 0-42M71 66q15-24 0-42M88 66q15-24 0-42" fill="none" stroke="#7891a4" stroke-width="4"/>',
      'nuclear-envelope':'<circle cx="60" cy="47" r="31" fill="#e0d2e8" stroke="#856a9b" stroke-width="4"/><circle cx="60" cy="47" r="24" fill="none" stroke="#9f82ad" stroke-width="2"/>',
      chromatin:'<circle cx="60" cy="47" r="30" fill="#e6d8ea" stroke="#856a9b" stroke-width="2"/><path d="M40 40q10-17 20 0t20 0M40 53q10-17 20 0t20 0" fill="none" stroke="#806a91" stroke-width="3"/>',
      cristae:'<ellipse cx="60" cy="47" rx="42" ry="22" fill="#efc4a1" stroke="#9c6b4c" stroke-width="2"/><path d="M28 47q10-20 20 0t20 0t20 0" fill="none" stroke="#9c6b4c" stroke-width="3"/>',
      'grana-stroma':'<ellipse cx="60" cy="47" rx="43" ry="23" fill="#b6d18d" stroke="#63805c" stroke-width="2"/><path d="M32 39h56M32 45h56M32 51h56M32 57h56" stroke="#63805c" stroke-width="3"/>'
    };
    return `<svg class="organelle-art" viewBox="0 0 120 95" aria-hidden="true">${art[key]||'<circle cx="60" cy="47" r="25" fill="#d9c9a8" stroke="#8c7955" stroke-width="2"/>'}</svg>`;
  }
  function organelleIllustration(key){
    const art={
      cytoplasm:`<path d="M48 116C48 59 105 35 160 42C223 29 278 72 273 127C268 183 218 194 157 188C90 198 48 167 48 116Z" fill="#e5ead4" stroke="#8ca08a" stroke-width="5"/><g fill="#a6b895" opacity=".8"><circle cx="95" cy="87" r="6"/><circle cx="207" cy="76" r="5"/><circle cx="126" cy="151" r="7"/><circle cx="230" cy="147" r="6"/></g><path d="M70 117q42-22 74 0t74 0" fill="none" stroke="#a0b49a" stroke-width="3"/>`,
      nucleus:`<circle cx="160" cy="115" r="82" fill="#e5d9ee" stroke="#8a719d" stroke-width="7"/><circle cx="160" cy="115" r="72" fill="#f0e9f3" stroke="#a58caf" stroke-width="3"/><path d="M100 90q25-35 48 0t47 0t42 0M98 130q25-30 48 0t47 0t42 0M115 155q20-20 38 0t38 0" fill="none" stroke="#9175a2" stroke-width="5"/><circle cx="183" cy="122" r="22" fill="#795f93"/><g fill="#d5c5df"><circle cx="93" cy="82" r="5"/><circle cx="215" cy="75" r="5"/><circle cx="225" cy="148" r="5"/><circle cx="120" cy="184" r="5"/></g>`,
      nucleolus:`<circle cx="160" cy="115" r="82" fill="#e7d9ec" stroke="#9074a4" stroke-width="6"/><circle cx="160" cy="115" r="68" fill="#f4edf4" stroke="#b39cbd" stroke-width="3"/><path d="M105 89q23-23 45 0t45 0M105 137q23-23 45 0t45 0" stroke="#a18aad" stroke-width="5" fill="none"/><circle cx="160" cy="115" r="29" fill="#795f93" stroke="#644879" stroke-width="3"/>`,
      mitochondrion:`<ellipse cx="160" cy="115" rx="125" ry="68" fill="#efd2bd" stroke="#ad7655" stroke-width="7"/><ellipse cx="160" cy="115" rx="111" ry="55" fill="#f6e3d4" stroke="#c18d6e" stroke-width="3"/><path d="M53 116q18-47 38 0t39 0t39 0t39 0t39 0t39 0" fill="none" stroke="#a96f4e" stroke-width="7" stroke-linecap="round"/><path d="M64 93q20 25 39 0t39 0t39 0t39 0t39 0" fill="none" stroke="#c58d6c" stroke-width="4"/>`,
      chloroplast:`<ellipse cx="160" cy="115" rx="128" ry="68" fill="#c9dfa7" stroke="#718b60" stroke-width="7"/><ellipse cx="160" cy="115" rx="115" ry="56" fill="#e2edc9" stroke="#8ba677" stroke-width="3"/><g stroke="#678858" stroke-width="6"><path d="M75 82h64m-64 9h64m-64 9h64M167 82h64m-64 9h64m-64 9h64M95 134h64m-64 9h64m-64 9h64M187 134h48m-48 9h48m-48 9h48"/></g><g stroke="#89a874" stroke-width="3"><path d="M110 72v95M196 72v95M153 72v95"/></g>`,
      golgi:`<g fill="none" stroke="#b58a50" stroke-width="11" stroke-linecap="round"><path d="M54 75q105-48 212 0"/><path d="M45 99q115-44 230 0"/><path d="M53 124q108-39 215 0"/><path d="M70 149q91-31 182 0"/><path d="M91 174q70-22 140 0"/></g><g fill="#e8d7bc" stroke="#b58a50" stroke-width="4"><circle cx="270" cy="66" r="13"/><circle cx="293" cy="102" r="10"/><circle cx="64" cy="170" r="11"/></g>`,
      'rough-er':`<g fill="none" stroke="#718fa8" stroke-width="10" stroke-linecap="round"><path d="M44 76q45-34 90 0t90 0"/><path d="M44 112q45-34 90 0t90 0"/><path d="M44 148q45-34 90 0t90 0"/><path d="M44 184q45-34 90 0t90 0"/></g><g fill="#526d89"><circle cx="54" cy="65" r="6"/><circle cx="94" cy="83" r="6"/><circle cx="140" cy="66" r="6"/><circle cx="185" cy="83" r="6"/><circle cx="222" cy="65" r="6"/><circle cx="80" cy="102" r="6"/><circle cx="125" cy="122" r="6"/><circle cx="173" cy="103" r="6"/><circle cx="212" cy="123" r="6"/></g>`,
      'smooth-er':`<g fill="none" stroke="#718fa8" stroke-width="10" stroke-linecap="round"><path d="M44 76q45-34 90 0t90 0"/><path d="M44 112q45-34 90 0t90 0"/><path d="M44 148q45-34 90 0t90 0"/><path d="M44 184q45-34 90 0t90 0"/></g>`,
      ribosome:`<circle cx="130" cy="115" r="49" fill="#7e94ad"/><circle cx="193" cy="115" r="37" fill="#9fb1c3"/><path d="M92 112q54-27 98 0" stroke="#526d89" stroke-width="4" fill="none"/>`,
      'cell-wall':`<rect x="45" y="34" width="230" height="164" rx="22" fill="#d8e3b9" stroke="#6f8a65" stroke-width="17"/><rect x="61" y="50" width="198" height="132" rx="14" fill="#eef2dc" stroke="#9bb18b" stroke-width="4"/><path d="M75 75h170M75 105h170M75 135h170" stroke="#c0d0a8" stroke-width="3"/>`,
      'cell-membrane':`<g stroke="#7997a5" stroke-width="4"><path d="M35 82H285M35 154H285"/></g><g fill="#dfc89e" stroke="#aa895a" stroke-width="2">${Array.from({length:13},(_,i)=>`<circle cx="${45+i*20}" cy="82" r="7"/><circle cx="${45+i*20}" cy="154" r="7"/>`).join('')}</g><g stroke="#7e8da0" stroke-width="8" stroke-linecap="round"><path d="M95 82v72M175 82v72M245 82v72"/></g><g fill="#8da8b6"><rect x="87" y="91" width="16" height="54" rx="7"/><rect x="167" y="91" width="16" height="54" rx="7"/><rect x="237" y="91" width="16" height="54" rx="7"/></g>`,
      vacuole:`<path d="M67 63Q160 20 251 63Q284 114 250 171Q160 213 69 170Q37 116 67 63Z" fill="#c5e0e2" stroke="#6c9a9d" stroke-width="7"/><path d="M80 83Q158 50 238 83" fill="none" stroke="#e8f3ec" stroke-width="8"/><circle cx="110" cy="118" r="7" fill="#8fb9bd"/><circle cx="194" cy="141" r="9" fill="#8fb9bd"/>`,
      lysosome:`<circle cx="160" cy="115" r="80" fill="#efdbb8" stroke="#ad8250" stroke-width="6"/><g fill="#bd925b"><circle cx="122" cy="85" r="10"/><circle cx="178" cy="82" r="8"/><circle cx="201" cy="128" r="12"/><circle cx="145" cy="152" r="9"/><circle cx="106" cy="132" r="6"/></g>`,
      peroxisome:`<circle cx="160" cy="115" r="78" fill="#e6d7bd" stroke="#9e8a68" stroke-width="6"/><path d="M105 72l110 88M215 72L105 160" stroke="#aa895c" stroke-width="6"/><g fill="#b89a6e"><circle cx="160" cy="115" r="18"/><circle cx="112" cy="115" r="7"/><circle cx="208" cy="115" r="7"/></g>`,
      cytoskeleton:`<g fill="none" stroke-linecap="round"><path d="M40 182L105 49L170 182L230 55L280 174" stroke="#6f8fa4" stroke-width="8"/><path d="M43 85L278 150M55 170L257 62" stroke="#b18b60" stroke-width="5"/><path d="M92 35L245 193" stroke="#9c7d9d" stroke-width="4" stroke-dasharray="8 7"/></g>`,
      centrosome:`<g transform="translate(160 115)"><g transform="rotate(38)"><rect x="-17" y="-62" width="34" height="124" rx="16" fill="#d6c3e2" stroke="#8b72a1" stroke-width="5"/><path d="M-9 -48h18m-18 20h18m-18 20h18m-18 20h18m-18 20h18" stroke="#8b72a1" stroke-width="3"/></g><g transform="rotate(-52)"><rect x="-17" y="-62" width="34" height="124" rx="16" fill="#c7d4e0" stroke="#71859d" stroke-width="5"/><path d="M-9 -48h18m-18 20h18m-18 20h18m-18 20h18m-18 20h18" stroke="#71859d" stroke-width="3"/></g></g>`,
      vesicle:`<circle cx="160" cy="115" r="76" fill="#f1e1c8" stroke="#b28d5e" stroke-width="6"/><circle cx="160" cy="115" r="58" fill="#f8eee0" stroke="#d3b68b" stroke-width="2"/><g fill="#c9a16a"><circle cx="130" cy="95" r="8"/><circle cx="176" cy="88" r="9"/><circle cx="188" cy="138" r="7"/><circle cx="140" cy="151" r="6"/></g>`,
      'cilia-flagella':`<path d="M55 185V82q0-66 30-44q27 20 6 54t-3 75M100 185V70q0-60 32-37q28 23 3 52t-5 100M145 185V72q0-62 32-40q27 23 2 54t-3 99M190 185V82q0-61 30-39q25 23 2 54t-1 88M235 185V73q0-59 29-38q24 19 3 51t-2 99" fill="none" stroke="#7794a7" stroke-width="9" stroke-linecap="round"/>`,
      'nuclear-envelope':`<circle cx="160" cy="115" r="80" fill="#e7d9ec" stroke="#9074a4" stroke-width="9"/><circle cx="160" cy="115" r="65" fill="#f1eaf3" stroke="#b39cbd" stroke-width="4" stroke-dasharray="6 5"/><g fill="#7c668f"><circle cx="160" cy="34" r="4"/><circle cx="216" cy="59" r="4"/><circle cx="240" cy="115" r="4"/><circle cx="216" cy="171" r="4"/><circle cx="160" cy="196" r="4"/><circle cx="104" cy="171" r="4"/><circle cx="80" cy="115" r="4"/><circle cx="104" cy="59" r="4"/></g>`,
      chromatin:`<circle cx="160" cy="115" r="82" fill="#ede3f0" stroke="#927aa4" stroke-width="4"/><path d="M92 88q20-36 38 0t38 0t38 0t38 0M92 120q20-36 38 0t38 0t38 0t38 0M105 151q18-28 35 0t35 0t35 0" fill="none" stroke="#8e709e" stroke-width="6" stroke-linecap="round"/>`,
      cristae:`<ellipse cx="160" cy="115" rx="125" ry="69" fill="#f0d2bd" stroke="#aa7457" stroke-width="7"/><ellipse cx="160" cy="115" rx="108" ry="54" fill="#fae5d8" stroke="#c18a6b" stroke-width="3"/><path d="M57 114q20-46 40 0t40 0t40 0t40 0t40 0" fill="none" stroke="#a96f4f" stroke-width="8"/>`,
      'grana-stroma':`<ellipse cx="160" cy="115" rx="125" ry="69" fill="#d7e6bd" stroke="#779267" stroke-width="7"/><ellipse cx="160" cy="115" rx="110" ry="54" fill="#e9f1d9" stroke="#94ab7c" stroke-width="3"/><g fill="#91ad72" stroke="#668653" stroke-width="3"><rect x="73" y="80" width="47" height="9" rx="4"/><rect x="73" y="92" width="47" height="9" rx="4"/><rect x="73" y="104" width="47" height="9" rx="4"/><rect x="73" y="116" width="47" height="9" rx="4"/><rect x="170" y="80" width="47" height="9" rx="4"/><rect x="170" y="92" width="47" height="9" rx="4"/><rect x="170" y="104" width="47" height="9" rx="4"/><rect x="170" y="116" width="47" height="9" rx="4"/></g>`
    };
    const desc=(window.ASTRA_VAULT_STUDY_CONTENT?.cellOrganelles||[]).find(x=>x.key===key)?.name||'Cell organelle';
    return `<svg class="organelle-hero-svg" viewBox="0 0 320 230" role="img" aria-label="Illustration of ${esc(desc)}">${art[key]||art.vesicle}</svg>`;
  }
  const CELL_IMAGE_HOTSPOTS={
    animal:[
      ['cell-membrane',29,25],['rough-er',48,31],['smooth-er',62,45],['nucleus',49,44],['nuclear-envelope',44,47],['nucleolus',42,49],['chromatin',54,45],['ribosome',68,47],['golgi',64,62],['lysosome',29,55],['mitochondrion',34,67],['cristae',31,69],['centrosome',43,79],['vesicle',74,67],['cytoskeleton',65,79],['cytoplasm',72,86]
    ],
    plant:[
      ['cell-wall',28,24],['cell-membrane',28,35],['rough-er',60,31],['nucleus',61,43],['nuclear-envelope',60,45],['nucleolus',62,43],['chromatin',66,46],['ribosome',71,53],['golgi',70,67],['chloroplast',64,79],['grana-stroma',66,80],['vacuole',43,56],['mitochondrion',33,63],['peroxisome',32,73],['cytoskeleton',35,87],['cytoplasm',72,88]
    ]
  };
  function cellImageCard(type,detailAction='open-organelle'){
    const isPlant=type==='plant',title=isPlant?'PLANT CELL':'ANIMAL CELL',src=isPlant?'plant-cell-exact.webp':'animal-cell-exact.webp';
    const hot=(CELL_IMAGE_HOTSPOTS[type]||[]).map(([key,x,y])=>{const item=(window.ASTRA_VAULT_STUDY_CONTENT?.cellOrganelles||[]).find(o=>o.key===key);if(!item)return '';return `<button type="button" class="cell-image-hotspot cell-click-part" style="left:${x}%;top:${y}%" data-action="${detailAction}" data-organelle="${key}" data-cell-type="${type}" title="${esc(item.name)}" aria-label="Open ${esc(item.name)} details"><span></span></button>`;}).join('');
    return `<figure class="cell-exact-reference cell-exact-${type}"><div class="cell-exact-title">${title}</div><div class="cell-image-stage"><img src="${src}" alt="Exact uploaded ${type} cell diagram with labelled organelles" loading="lazy" onerror="this.onerror=null;this.src='assets/biology/${src}'"><div class="cell-image-hotspots">${hot}</div></div><figcaption>Exact crop from your uploaded comparison image. Click a highlighted organelle to open its detailed reference.</figcaption></figure>`;
  }
  function cellDrawing(type='both'){
    if(type==='plant'||type==='animal')return `<div class="cell-atlas-image-grid single">${cellImageCard(type)}</div>`;
    return `<div class="cell-atlas-image-grid">${cellImageCard('animal')}${cellImageCard('plant')}</div>`;
  }
  function cellAtlasSvg(){
    return `<div class="cell-atlas-gallery"><div class="cell-atlas-exam-note"><b>EXACT UPLOADED EXAM REFERENCE</b><span>These two separate cell diagrams are exact crops from your uploaded comparison image. Click a highlighted marker on either diagram to open that organelle’s full reference page.</span></div>${cellDrawing('both')}<div class="cell-atlas-choice-grid"><article class="cell-atlas-choice"><div class="cell-atlas-choice-head"><b>PLANT CELL</b><span>Right side of the uploaded diagram</span></div><button class="btn btn-secondary small" data-action="open-cell-atlas" data-cell-type="plant">Explore plant cell ↗</button></article><article class="cell-atlas-choice"><div class="cell-atlas-choice-head"><b>ANIMAL CELL</b><span>Left side of the uploaded diagram</span></div><button class="btn btn-secondary small" data-action="open-cell-atlas" data-cell-type="animal">Explore animal cell ↗</button></article></div></div>`;
  }
  function renderOrganellePage(key,type='plant'){
    const item=(window.ASTRA_VAULT_STUDY_CONTENT?.cellOrganelles||[]).find(x=>x.key===key);
    if(!item){toast('Organelle reference not found.');return;}
    activeCellType=type;
    const organelles=window.ASTRA_VAULT_STUDY_CONTENT?.cellOrganelles||[];
    const idx=organelles.findIndex(x=>x.key===key);
    const plantOnly=['cell-wall','chloroplast','grana-stroma','vacuole'];
    const animalOnly=['lysosome','centrosome','cristae'];
    const related=organelles.filter(x=>x.key!==key&&x.key!=='cilia-flagella'&&(type==='plant'?!animalOnly.includes(x.key):!plantOnly.includes(x.key))).slice(0,8);
    content.innerHTML=heading('BIOLOGY · CELL ATLAS',item.name,'Explore one structure at a time: illustration, location, structure, function and exam connections.')+
      `<div class="cell-detail-page cell-detail-long"><button class="btn btn-quiet small" data-action="back-cell-atlas" data-cell-type="${type}">← Back to ${type} cell atlas</button>
        <section class="cell-organelle-feature card"><div class="cell-organelle-feature-art">${organelleIllustration(key)}</div><div class="cell-organelle-feature-copy"><div class="eyebrow">CELL STRUCTURE · ${type.toUpperCase()} CELL VIEW · ${String(idx+1).padStart(2,'0')} / ${organelles.length}</div><h2>${esc(item.name)}</h2><p>${esc(item.summary)}</p><span class="cell-location-pill">${esc(item.seen)}</span></div></section>
        <div class="cell-organelle-long-content">
          <section class="cell-detail-block"><span class="eyebrow">01 · STRUCTURE</span><h3>What does it look like?</h3><p>${esc(item.structure)}</p></section>
          <section class="cell-detail-block"><span class="eyebrow">02 · FUNCTION</span><h3>What does it do?</h3><p>${esc(item.function)}</p></section>
          <section class="cell-detail-block"><span class="eyebrow">03 · LOCATION & CONNECTIONS</span><h3>Where is it found?</h3><p>${esc(item.seen)}. It works as part of a connected cell system rather than in isolation. Link its role to the organelles involved in related cell processes.</p></section>
          <section class="cell-detail-block"><span class="eyebrow">04 · MEMORY LINK</span><h3>A simple analogy</h3><p>${esc(item.analogy)}</p></section>
          <section class="cell-detail-block"><span class="eyebrow">05 · EXAM READY</span><h3>What should you remember?</h3><p>${esc(item.exam)}</p></section>
        </div>
        <div class="cell-related-list"><h3>Continue exploring the cell</h3><p class="muted-text">Choose another structure to open its own illustrated reference page.</p><div class="cell-related-grid">${related.map(x=>`<button class="cell-related-item" data-action="open-organelle" data-organelle="${x.key}" data-cell-type="${type}">${organelleThumb(x.key)}<b>${esc(x.name)}</b></button>`).join('')}</div></div>
      </div>`;
  }
  function cellAtlasItems(type='plant'){
    const isPlant=type==='plant';
    const plantOnly=['cell-wall','chloroplast','grana-stroma','vacuole'];
    const animalOnly=['lysosome','centrosome','cristae'];
    return (window.ASTRA_VAULT_STUDY_CONTENT?.cellOrganelles||[]).filter(x=>x.key!=='cilia-flagella'&&(isPlant?!animalOnly.includes(x.key):!plantOnly.includes(x.key)));
  }
  function openCellOrganelleModal(key,type='plant'){
    const items=cellAtlasItems(type),item=items.find(x=>x.key===key);if(!item)return;
    const index=items.findIndex(x=>x.key===key),previous=items[(index-1+items.length)%items.length],next=items[(index+1)%items.length];
    const root=$('#modal-root');
    root.innerHTML=`<div class="modal-backdrop cell-organelle-backdrop" data-action="close-cell-organelle-modal"><section class="modal-card cell-organelle-dialog" role="dialog" aria-modal="true" aria-labelledby="cell-organelle-title" data-cell-organelle-dialog><header class="cell-organelle-dialog-head"><div><span class="eyebrow">BIOLOGY · ${type.toUpperCase()} CELL · ${String(index+1).padStart(2,'0')} / ${items.length}</span><h2 id="cell-organelle-title">${esc(item.name)}</h2></div><button type="button" class="btn btn-quiet" data-action="close-cell-organelle-modal" aria-label="Close organelle details">×</button></header><div class="cell-organelle-modal-feature"><div class="cell-organelle-modal-art">${organelleIllustration(key)}</div><div><p class="cell-organelle-modal-summary">${esc(item.summary)}</p><span class="cell-location-pill">${esc(item.seen)}</span></div></div><div class="cell-organelle-modal-grid"><article class="cell-organelle-detail-box"><span>01 · STRUCTURE</span><h3>What does it look like?</h3><p>${esc(item.structure)}</p></article><article class="cell-organelle-detail-box"><span>02 · FUNCTION</span><h3>What does it do?</h3><p>${esc(item.function)}</p></article><article class="cell-organelle-detail-box"><span>03 · LOCATION</span><h3>Where is it found?</h3><p>${esc(item.seen)}.</p></article><article class="cell-organelle-detail-box"><span>04 · MEMORY LINK</span><h3>A simple analogy</h3><p>${esc(item.analogy)}</p></article><article class="cell-organelle-detail-box cell-organelle-exam-box"><span>05 · EXAM READY</span><h3>What should you remember?</h3><p>${esc(item.exam)}</p></article></div><footer class="cell-organelle-modal-footer"><button type="button" class="btn btn-quiet small" data-action="cell-organelle-step" data-organelle="${previous.key}" data-cell-type="${type}">← ${esc(previous.name)}</button><button type="button" class="btn btn-primary small" data-action="cell-organelle-step" data-organelle="${next.key}" data-cell-type="${type}">${esc(next.name)} →</button></footer></section></div>`;
  }
  function renderCellAtlasPage(type='plant'){
    activeCellType=type;
    const isPlant=type==='plant',items=cellAtlasItems(type);
    content.innerHTML=heading('BIOLOGY · CELL ATLAS',`${isPlant?'Plant':'Animal'} cell explorer`,'Select a target on the exact diagram or search the structure index. Open any organelle for a full explanation.')+
      `<div class="cell-atlas-full-page cell-explorer-page"><div class="cell-explorer-topline"><button class="btn btn-quiet small" data-action="back-to-vault">← Back to Formula Vault</button><nav class="cell-explorer-tabs" aria-label="Choose cell type"><button type="button" class="${isPlant?'active':''}" data-action="open-cell-atlas" data-cell-type="plant">Plant cell</button><button type="button" class="${!isPlant?'active':''}" data-action="open-cell-atlas" data-cell-type="animal">Animal cell</button></nav></div><div class="cell-explorer-workspace"><section class="cell-explorer-viewer-card"><div class="cell-explorer-toolbar"><div><b>${isPlant?'PLANT CELL':'ANIMAL CELL'}</b><span>EXACT UPLOADED REFERENCE DIAGRAM</span></div><label><input type="checkbox" id="cell-pin-toggle" checked> Show target pins</label></div><div class="cell-explorer-image-holder">${cellImageCard(type,'open-organelle-modal')}</div><p class="cell-explorer-viewer-note">Select a numbered target to inspect the organelle. The original reference image remains unchanged.</p></section><aside class="cell-explorer-index-card"><div class="cell-explorer-index-head"><div><span class="eyebrow">CELL ATLAS INDEX</span><h2>Structures & organelles</h2></div><b>${items.length}</b></div><input type="search" class="cell-explorer-search" id="cell-organelle-search" placeholder="Search structures..." autocomplete="off"><div class="cell-explorer-item-list" id="cell-explorer-item-list">${items.map((x,i)=>`<button type="button" class="cell-explorer-item" data-action="open-organelle-modal" data-organelle="${x.key}" data-cell-type="${type}"><span>${String(i+1).padStart(2,'0')}</span><b>${esc(x.name)}</b><small>${esc(x.seen)}</small></button>`).join('')}</div><p class="cell-explorer-index-foot">Click any item to open its structure, function, location and exam notes.</p></aside></div></div>`;
  }

  function isoPoint(x,y,z,scale,cx=240,baseY=186){return {x:cx+(x-y)*scale*.88,y:baseY+(x+y)*scale*.40-z*scale*.86};}
  function cubePartitionPanel(key,data){
    const diff=key==='cube-binomial-difference',a=72,b=36,inner=a-b,breaks=diff?[0,inner,a]:[0,a,a+b],major=diff?inner:a,colors={'a³':'#d5b56e','a²b':'#e7d9bd','ab²':'#d8b6a9','b³':'#b9c9b0','(a−b)³':'#d5b56e','shell block b³':'#b9c9b0'};
    // Keep the scale note in the function scope: it is rendered after the
    // cuboid loop, so declaring it inside the loop caused a ReferenceError.
    const scaleNote=diff?`Scale model: outer cube edge a = ${a} units; b = ${b} units; inner cube edge a−b = ${inner} units. At this chosen 2:1 ratio, the remaining shell is exactly seven equal b³ blocks. The general algebraic expansion is a³ − 3a²b + 3ab² − b³; its signed terms are an inclusion–exclusion result, not seven separate polynomial terms.`:`a = ${a} model units and b = ${b} model units (a:b = 2:1). The visible cuboids are proportionally scaled and partition the full (a+b) cube.`;
    const svgParts=[];
    for(let ix=0;ix<2;ix++)for(let iy=0;iy<2;iy++)for(let iz=0;iz<2;iz++){
      const x0=breaks[ix],x1=breaks[ix+1],y0=breaks[iy],y1=breaks[iy+1],z0=breaks[iz],z1=breaks[iz+1];
      const dx=x1-x0,dy=y1-y0,dz=z1-z0,ac=[dx,dy,dz].filter(v=>v===major).length,label=diff?((ix===0&&iy===0&&iz===0)?'(a−b)³':'shell block b³'):(ac===3?'a³':ac===2?'a²b':ac===1?'ab²':'b³');
      const v=(x,y,z)=>{const q=isoPoint(x,y,z,1);return `${q.x.toFixed(1)},${q.y.toFixed(1)}`;};
      const top=[v(x0,y0,z1),v(x1,y0,z1),v(x1,y1,z1),v(x0,y1,z1)].join(' ');
      const front=[v(x0,y1,z0),v(x1,y1,z0),v(x1,y1,z1),v(x0,y1,z1)].join(' ');
      const side=[v(x1,y0,z0),v(x1,y1,z0),v(x1,y1,z1),v(x1,y0,z1)].join(' ');
      const center=isoPoint((x0+x1)/2,(y0+y1)/2,z1,1);
      const desc=diff?`${label}. The outer cube edge is a = ${a} units and the inner cube edge is a−b = ${inner} units, with b = ${b} units. The highlighted inner block represents (a−b)³; the seven remaining equal blocks form the shell for this special 2:1 scale model. The general signed expansion is obtained by inclusion–exclusion.`:`This block measures ${dx} × ${dy} × ${dz} model units. ${diff?'The first block is the inner (a−b)³ cube; the other seven equal blocks make up the surrounding shell for this chosen 2:1 scale.':'The full (a+b) cube is split along each axis into lengths a and b. Matching block types have equal volume.'} Its labelled volume is ${label}.`;
      svgParts.push(`<g class="geo-part" data-action="select-geo-part" role="button" tabindex="0" data-geo-label="${label}" data-geo-description="${esc(desc)}" aria-label="${label}: ${esc(desc)}"><title>${esc(desc)}</title><polygon points="${top}" fill="${colors[label]}" stroke="#786443" stroke-width="1.4"/><polygon points="${front}" fill="${colors[label]}" fill-opacity=".82" stroke="#786443" stroke-width="1.4"/><polygon points="${side}" fill="${colors[label]}" fill-opacity=".62" stroke="#786443" stroke-width="1.4"/><text x="${center.x}" y="${center.y-3}" text-anchor="middle" class="cube-block-label">${label}</text></g>`);
    }
    return `<div class="geo-panel"><h4>${esc(data.title)}</h4><p>${esc(data.caption)}</p><svg class="geo-svg cube-partition-svg" viewBox="0 0 480 285" role="img" aria-label="Proportionally scaled isometric cube partition">${svgParts.join('')}</svg><div class="geo-scale-note">${esc(scaleNote)}</div><div class="geo-selected-explanation" aria-live="polite">Select one of the coloured cuboids to inspect its dimensions and volume.</div></div>`;
  }
  function scaledCubePairPanel(key,data){
    const isSum=key==='sum-cubes-factor';
    const cubes=[{x:110,edge:84,label:'a³',caption:'Cube with edge a',desc:'The larger cube has edge a; its volume is a × a × a = a³.'},{x:350,edge:42,label:'b³',caption:'Cube with edge b',desc:'The smaller cube has edge b; its volume is b × b × b = b³. This drawing uses a:b = 2:1.'}];
    const cube=c=>{const sc=.7,originX=c.x,baseY=176,e=c.edge,p=(x,y,z)=>{const q=isoPoint(x,y,z,sc,originX,baseY);return `${q.x},${q.y}`;};return `<g class="geo-part" data-action="select-geo-part" role="button" tabindex="0" data-geo-label="${c.caption}" data-geo-description="${esc(c.desc)}"><title>${esc(c.desc)}</title><polygon points="${p(0,0,e)} ${p(e,0,e)} ${p(e,e,e)} ${p(0,e,e)}" fill="#d5b56e" stroke="#765d37" stroke-width="2"/><polygon points="${p(0,e,0)} ${p(e,e,0)} ${p(e,e,e)} ${p(0,e,e)}" fill="#b9c9b0" stroke="#765d37" stroke-width="2"/><polygon points="${p(e,0,0)} ${p(e,e,0)} ${p(e,e,e)} ${p(e,0,e)}" fill="#d8b6a9" stroke="#765d37" stroke-width="2"/><text x="${originX}" y="${baseY+22}" text-anchor="middle" class="cube-block-label">${c.label}</text></g>`;};
    return `<div class="geo-panel"><h4>${esc(data.title)}</h4><p>${esc(data.caption)}</p><svg class="geo-svg" viewBox="0 0 480 245" role="img" aria-label="Two cubes drawn to a 2 to 1 edge ratio">${cubes.map(cube).join('')}<text x="110" y="24" text-anchor="middle" class="geo-caption">a-cube</text><text x="350" y="82" text-anchor="middle" class="geo-caption">b-cube</text><text x="240" y="232" text-anchor="middle" class="geo-caption">a = 84 model units  ·  b = 42 model units</text></svg><div class="geo-scale-note">${isSum?'The two scaled cubes show the positive volumes a³ and b³. The factorisation is an algebraic identity, not a single rectangular rearrangement.':'The larger cube minus the smaller cube gives the remaining volume. The factorisation follows by expanding and cancelling mixed terms.'}</div><div class="geo-selected-explanation" aria-live="polite">Select either cube to see its dimensions and volume.</div></div>`;
  }
  function geoSvg(key){
    const common=(parts)=>`<div class="geo-part-notes">${parts.map(([label,desc])=>`<span><b>${esc(label)}</b> ${esc(desc)}</span>`).join('')}</div>`;
    const data=window.ASTRA_VAULT_STUDY_CONTENT?.geometry?.[key];if(!data)return '';
    if(key.startsWith('shape-'))return shapeModelPanel(key,data);
    if(key==='cube-sum'||key==='cube-binomial-difference')return cubePartitionPanel(key,data);
    if(key==='sum-cubes-factor'||key==='cube-difference')return scaledCubePairPanel(key,data);
    let svg='';
    if(key==='unit-circle')svg=`<svg class="geo-svg" viewBox="0 0 310 210" role="img" aria-label="Unit circle identity showing sine and cosine coordinates"><circle cx="120" cy="102" r="75" fill="none" stroke="#A88A52" stroke-width="2"/><path d="M40 102H205 M120 20V185" stroke="#83909A" stroke-width="1.2"/><path d="M120 102 L177 53 L177 102 Z" fill="#E8D8B8" stroke="#6B5935" stroke-width="2"/><g class="geo-part"><path d="M120 102H177V53Z" fill="#B7C8B0" fill-opacity=".55" stroke="none"/><title>The point on a unit circle has coordinates (cos θ, sin θ).</title></g><g class="geo-part"><path d="M120 102 L177 53" stroke="#C78F86" stroke-width="4"><title>Radius = 1, the hypotenuse of the right triangle.</title></path><text x="142" y="70" class="geo-small">1</text></g><g class="geo-part"><path d="M120 102H177" stroke="#6B8AA3" stroke-width="4"><title>Horizontal coordinate is cos θ.</title></path><text x="150" y="117" class="geo-small">cos θ</text></g><g class="geo-part"><path d="M177 102V53" stroke="#7C9C70" stroke-width="4"><title>Vertical coordinate is sin θ.</title></path><text x="194" y="79" class="geo-small">sin θ</text></g><path d="M143 102 A23 23 0 0 0 137 86" fill="none" stroke="#A77A32" stroke-width="2"/><text x="147" y="91" class="geo-small">θ</text><text x="120" y="202" text-anchor="middle" class="geo-caption">cos²θ + sin²θ = radius² = 1</text></svg>`;
    else if(key==='square-three')svg=`<svg class="geo-svg" viewBox="0 0 310 230" role="img" aria-label="Square divided into nine regions for a plus b plus c"><text x="155" y="15" text-anchor="middle" class="geo-caption">A square of side a + b + c</text>${[['a²','#D9B96D',42,31,70,70],['ab','#E8D8B8',112,31,48,70],['ac','#E7D0C3',160,31,48,70],['ab','#E8D8B8',42,101,70,48],['b²','#B7C8B0',112,101,48,48],['bc','#E7D0C3',160,101,48,48],['ac','#E7D0C3',42,149,70,48],['bc','#E7D0C3',112,149,48,48],['c²','#D9B96D',160,149,48,48]].map(([label,fill,x,y,w,h])=>`<g class="geo-part"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#6B5935"/><title>${label}: this region is the product of its side lengths. The two matching off-diagonal regions together contribute 2${label.replace(/^[abc]/,'')} where applicable.</title><text x="${x+w/2}" y="${y+h/2}">${label}</text></g>`).join('')}<text x="155" y="216" text-anchor="middle" class="geo-small">a² + b² + c² + 2ab + 2ac + 2bc</text></svg>`;
    else if(key==='cube-binomial-difference')svg=`<svg class="geo-svg" viewBox="0 0 310 190" role="img" aria-label="Signed terms in the cube of a difference"><text x="155" y="17" text-anchor="middle" class="geo-caption">Expand (a − b)³</text>${[['a³','#D9B96D',24],['−3a²b','#E8D8B8',96],['+3ab²','#B7C8B0',168],['−b³','#E7D0C3',240]].map(([label,fill,x])=>`<g class="geo-part"><rect x="${x}" y="50" width="62" height="62" rx="6" fill="${fill}" stroke="#6B5935"/><title>${label}: ${label==='a³'?'the full a cube remains.':label==='−3a²b'?'subtract three equal cuboids with volume a squared times b.':label==='+3ab²'?'add three equal cuboids with volume a times b squared.':'subtract the b cube.'}</title><text x="${x+31}" y="82">${label}</text></g>`).join('')}<text x="155" y="151" text-anchor="middle" class="geo-small">a³ − 3a²b + 3ab² − b³</text><text x="155" y="171" text-anchor="middle" class="geo-small">Signs alternate because the second term is −b.</text></svg>`;
    else if(key==='square-sum')svg=`<svg class="geo-svg" viewBox="0 0 310 235" role="img" aria-label="Square divided into a squared, ab, ab and b squared areas"><text x="156" y="17" text-anchor="middle" class="geo-caption">side = a + b</text><rect x="58" y="34" width="132" height="132" rx="2" fill="#D9B96D" stroke="#6B5935"/><g class="geo-part"><rect x="58" y="34" width="78" height="78" fill="#D8B66A" stroke="#7A6335"/><title>a²: the a by a square contributes area a squared.</title><text x="97" y="77">a²</text></g><g class="geo-part"><rect x="136" y="34" width="54" height="78" fill="#E8D8B8" stroke="#7A6335"/><title>ab: a rectangle with sides a and b has area ab.</title><text x="163" y="77">ab</text></g><g class="geo-part"><rect x="58" y="112" width="78" height="54" fill="#E7D0C3" stroke="#7A6335"/><title>ab: the rotated b by a rectangle also has area ab.</title><text x="97" y="143">ab</text></g><g class="geo-part"><rect x="136" y="112" width="54" height="54" fill="#B7C8B0" stroke="#7A6335"/><title>b²: the b by b square contributes area b squared.</title><text x="163" y="143">b²</text></g><path d="M58 25V30 M136 25V30 M190 25V30 M48 34H53 M48 112H53 M48 166H53" stroke="#37465A"/><text x="97" y="190" text-anchor="middle" class="geo-small">a</text><text x="163" y="190" text-anchor="middle" class="geo-small">b</text><text x="30" y="77" class="geo-small">a</text><text x="30" y="145" class="geo-small">b</text></svg>`;
    else if(key==='square-difference')svg=`<svg class="geo-svg" viewBox="0 0 310 220" role="img" aria-label="An a by a square with two strips removed and the overlap restored"><text x="150" y="17" text-anchor="middle" class="geo-caption">Start with a², remove two ab strips</text><rect x="65" y="35" width="150" height="150" fill="#D9B96D" fill-opacity=".25" stroke="#6B5935" stroke-width="2"/><g class="geo-part"><rect x="65" y="35" width="150" height="60" fill="#E8D8B8" stroke="#6B5935"/><title>−ab: remove a horizontal strip with dimensions a by b.</title><text x="140" y="65">−ab</text></g><g class="geo-part"><rect x="155" y="35" width="60" height="150" fill="#E7D0C3" stroke="#6B5935"/><title>−ab: remove a vertical strip with dimensions b by a. Its top-right overlap is counted in both strips.</title><text x="185" y="130">−ab</text></g><g class="geo-part"><rect x="155" y="35" width="60" height="60" fill="#B7C8B0" stroke="#6B5935"/><title>+b²: the b-by-b corner was removed twice, so add it back once.</title><text x="185" y="65">+b²</text></g><g class="geo-part"><rect x="65" y="95" width="90" height="90" fill="#D9B96D" stroke="#6B5935"/><title>(a − b)²: the remaining lower-left square has both sides equal to a minus b.</title><text x="110" y="140">(a−b)²</text></g><text x="150" y="207" text-anchor="middle" class="geo-small">a² − 2ab + b² = (a − b)²</text></svg>`;
    else if(key==='difference-squares')svg=`<svg class="geo-svg" viewBox="0 0 340 210" role="img" aria-label="Difference of squares rearranged into a rectangle with matching area"><g class="geo-part"><rect x="18" y="40" width="110" height="110" fill="#D9B96D" stroke="#6B5935"/><title>a²: the full square uses side a = 110 model units.</title><text x="73" y="96">a²</text></g><g class="geo-part"><rect x="62" y="84" width="66" height="66" fill="#F4EBDD" stroke="#6B5935"/><title>b²: the removed inner square uses b = 66 model units.</title><text x="95" y="122">b²</text></g><text x="151" y="90" class="geo-caption">rearrange</text><path d="M141 105h28m-8 -6 8 6 -8 6" stroke="#7B6944" fill="none" stroke-width="2"/><g class="geo-part"><rect x="160" y="77" width="176" height="44" fill="#B7C8B0" stroke="#6B5935"/><title>(a − b)(a + b): side lengths 44 and 176 model units. Its area equals 110² minus 66².</title><text x="248" y="101" text-anchor="middle">(a−b)(a+b)</text></g><text x="248" y="141" text-anchor="middle" class="geo-small">44 × 176 = 110² − 66²</text></svg>`;
    else if(key==='squared-binomial-difference')svg=`<svg class="geo-svg" viewBox="0 0 350 195" role="img" aria-label="Difference of two square areas rearranged into a rectangle"><g class="geo-part"><rect x="18" y="34" width="99" height="99" fill="#D9B96D" stroke="#6B5935"/><title>(a + b)²: larger square with side 90 model units.</title><text x="67" y="90">(a+b)²</text></g><g class="geo-part"><rect x="51" y="67" width="33" height="33" fill="#F7F0E3" stroke="#6B5935"/><title>(a − b)²: smaller square with side 30 model units removed from the larger one.</title><text x="67" y="88">(a−b)²</text></g><path d="M124 84h22m-7 -6 7 6 -7 6" stroke="#7B6944" fill="none" stroke-width="2"/><g class="geo-part"><rect x="156" y="51" width="132" height="66" fill="#B7C8B0" stroke="#6B5935"/><title>4ab: rectangle with sides 2a = 120 and 2b = 60 model units; area equals 90² minus 30².</title><text x="222" y="87" text-anchor="middle">4ab = 2a × 2b</text></g><text x="176" y="148" text-anchor="middle" class="geo-small">(a+b)² − (a−b)² = 4ab</text></svg>`;
    else if(key==='square-ending-5')svg=`<svg class="geo-svg" viewBox="0 0 310 180" role="img" aria-label="Square ending in five shortcut"><g class="geo-part"><rect x="24" y="34" width="78" height="78" fill="#D9B96D" stroke="#6B5935"/><title>10a: tens part of the number 10a plus 5.</title><text x="63" y="79">10a</text></g><g class="geo-part"><rect x="102" y="34" width="60" height="78" fill="#E8D8B8" stroke="#6B5935"/><title>5: the units digit is five.</title><text x="132" y="79">5</text></g><text x="183" y="70" class="geo-caption">a × (a + 1)</text><text x="183" y="96" class="geo-caption">then append 25</text><text x="155" y="148" text-anchor="middle" class="geo-small">Example: 35² = 3 × 4 × 100 + 25 = 1225</text></svg>`;
    else if(key==='next-square')svg=`<svg class="geo-svg" viewBox="0 0 310 190" role="img" aria-label="L-shaped border added to a square"><g class="geo-part"><rect x="36" y="32" width="90" height="90" fill="#D9B96D" stroke="#6B5935"/><title>n²: the original n by n square.</title><text x="80" y="82">n²</text></g><g class="geo-part"><rect x="126" y="32" width="34" height="124" fill="#E8D8B8" stroke="#6B5935"/><title>n: first added strip, one unit wide and n units long, plus the corner.</title><text x="143" y="90">n</text></g><g class="geo-part"><rect x="36" y="122" width="90" height="34" fill="#B7C8B0" stroke="#6B5935"/><title>n: second added strip, n units long and one unit wide.</title><text x="80" y="144">n</text></g><g class="geo-part"><rect x="126" y="122" width="34" height="34" fill="#E7D0C3" stroke="#6B5935"/><title>1: the corner unit square completes the border.</title><text x="143" y="144">1</text></g><text x="190" y="83" class="geo-caption">added border</text><text x="190" y="106" class="geo-caption">= 2n + 1</text><text x="155" y="179" text-anchor="middle" class="geo-small">(n + 1)² = n² + 2n + 1</text></svg>`;
    else if(key==='cube-sum')svg=`<svg class="geo-svg" viewBox="0 0 310 190" role="img" aria-label="Schematic volume decomposition of a cube with edge a plus b"><text x="155" y="16" text-anchor="middle" class="geo-caption">schematic volume groups (not to scale)</text>${[['a³','#D9B96D',24,33],['3a²b','#E8D8B8',164,33],['3ab²','#E7D0C3',24,94],['b³','#B7C8B0',164,94]].map(([label,fill,x,y])=>`<g class="geo-part"><rect x="${x}" y="${y}" width="122" height="48" rx="5" fill="${fill}" stroke="#6B5935"/><title>${label}: ${data.parts.find(p=>p[0]===label)?.[1]||'Volume contribution in the cube partition.'}</title><text x="${x+61}" y="${y+29}">${label}</text></g>`).join('')}<text x="155" y="170" text-anchor="middle" class="geo-small">a³ + 3a²b + 3ab² + b³</text></svg>`;
    else if(key==='next-cube')svg=`<svg class="geo-svg" viewBox="0 0 310 190" role="img" aria-label="The added shell between consecutive cube numbers"><text x="155" y="17" text-anchor="middle" class="geo-caption">Growth from (n − 1)³ to n³</text><g class="geo-part"><rect x="24" y="47" width="86" height="86" rx="5" fill="#D9B96D" stroke="#6B5935"/><title>(n − 1)³: volume of the previous cube.</title><text x="67" y="91">(n−1)³</text></g><path d="M120 90h34m-8 -6 8 6 -8 6" stroke="#7B6944" fill="none" stroke-width="2"/><g class="geo-part"><rect x="166" y="47" width="120" height="86" rx="5" fill="#B7C8B0" stroke="#6B5935"/><title>3n² − 3n + 1: the added volume that turns the previous cube into an n by n by n cube.</title><text x="226" y="91">3n²−3n+1</text></g><text x="155" y="159" text-anchor="middle" class="geo-small">n³ = (n − 1)³ + 3n² − 3n + 1</text><text x="155" y="176" text-anchor="middle" class="geo-small">The added shell is the difference between consecutive cubes.</text></svg>`;
    else if(key==='sum-cubes-factor')svg=`<svg class="geo-svg" viewBox="0 0 310 190" role="img" aria-label="Sum of cubes factorisation"><g class="geo-part"><rect x="18" y="48" width="78" height="60" rx="5" fill="#D9B96D" stroke="#6B5935"/><title>a³ + b³: the sum of two cube volumes.</title><text x="57" y="78">a³ + b³</text></g><path d="M103 78h20m-7 -6 7 6 -7 6" stroke="#7B6944" fill="none" stroke-width="2"/><g class="geo-part"><rect x="132" y="38" width="158" height="42" rx="5" fill="#B7C8B0" stroke="#6B5935"/><title>a + b: the linear factor.</title><text x="211" y="59">(a + b)</text></g><g class="geo-part"><rect x="132" y="91" width="158" height="42" rx="5" fill="#E8D8B8" stroke="#6B5935"/><title>a² − ab + b²: the quadratic factor; the negative middle term ensures cancellation when expanded.</title><text x="211" y="112">(a² − ab + b²)</text></g><text x="155" y="160" text-anchor="middle" class="geo-small">a³ + b³ = (a + b)(a² − ab + b²)</text></svg>`;
    else if(key==='three-cube-identity')svg=`<svg class="geo-svg" viewBox="0 0 310 190" role="img" aria-label="Three-variable cube identity in factored form"><g class="geo-part"><rect x="14" y="43" width="100" height="70" rx="5" fill="#D9B96D" stroke="#6B5935"/><title>a³ + b³ + c³ − 3abc: the four-term expression on the left.</title><text x="64" y="78">a³+b³+c³</text><text x="64" y="95">− 3abc</text></g><path d="M119 78h20m-7 -6 7 6 -7 6" stroke="#7B6944" fill="none" stroke-width="2"/><g class="geo-part"><rect x="147" y="33" width="150" height="40" rx="5" fill="#B7C8B0" stroke="#6B5935"/><title>a + b + c: first factor.</title><text x="222" y="55">(a + b + c)</text></g><g class="geo-part"><rect x="147" y="87" width="150" height="52" rx="5" fill="#E8D8B8" stroke="#6B5935"/><title>a² + b² + c² − ab − bc − ca: second factor.</title><text x="222" y="113">(a²+b²+c²−ab−bc−ca)</text></g><text x="155" y="165" text-anchor="middle" class="geo-small">If a + b + c = 0, then a³ + b³ + c³ = 3abc.</text></svg>`;
    else if(key==='cube-difference')svg=`<svg class="geo-svg" viewBox="0 0 310 190" role="img" aria-label="Difference of cubes factorisation"><g class="geo-part"><rect x="18" y="48" width="78" height="60" rx="5" fill="#D9B96D" stroke="#6B5935"/><title>a³ − b³: difference between two cube volumes.</title><text x="57" y="78">a³ − b³</text></g><path d="M103 78h20m-7 -6 7 6 -7 6" stroke="#7B6944" fill="none" stroke-width="2"/><g class="geo-part"><rect x="132" y="38" width="158" height="42" rx="5" fill="#B7C8B0" stroke="#6B5935"/><title>a − b: difference of the edge lengths.</title><text x="211" y="59">(a − b)</text></g><g class="geo-part"><rect x="132" y="91" width="158" height="42" rx="5" fill="#E8D8B8" stroke="#6B5935"/><title>a² + ab + b²: quadratic factor completing the difference-of-cubes product.</title><text x="211" y="112">(a² + ab + b²)</text></g><text x="155" y="160" text-anchor="middle" class="geo-small">a³ − b³ = (a − b)(a² + ab + b²)</text></svg>`;
    else if(key==='pythagorean')svg=`<svg class="geo-svg" viewBox="0 0 310 215" role="img" aria-label="Right triangle with three true square regions on its sides"><path d="M70 140 L70 84 L126 140 Z" fill="#F5EBD7" stroke="#6B5935" stroke-width="2"/><g class="geo-part"><path d="M70 140 L70 84 L14 84 L14 140 Z" fill="#D9B96D" fill-opacity=".8" stroke="#6B5935"/><title>a²: a square with side equal to the first perpendicular side; its area is a squared.</title><text x="42" y="112">a²</text></g><g class="geo-part"><path d="M70 140 L126 140 L126 196 L70 196 Z" fill="#B7C8B0" fill-opacity=".9" stroke="#6B5935"/><title>b²: a square with side equal to the second perpendicular side; its area is b squared.</title><text x="98" y="168">b²</text></g><g class="geo-part"><path d="M70 84 L126 140 L182 84 L126 28 Z" fill="#E7D0C3" stroke="#6B5935"/><title>c²: a square built on the hypotenuse; its area equals the sum of the two smaller square areas.</title><text x="126" y="84">c²</text></g><path d="M70 128v12h12" fill="none" stroke="#6B5935" stroke-width="1.5"/><text x="218" y="73" class="geo-caption">a² + b²</text><text x="218" y="94" class="geo-caption">= c²</text><text x="155" y="209" text-anchor="middle" class="geo-small">The squares are schematic; their side lengths match the triangle sides.</text></svg>`
    const interactive=svg.replace(/<g class="geo-part">([\s\S]*?)<\/g>/g,(full,inner)=>{const desc=[...inner.matchAll(/<title>([\s\S]*?)<\/title>/g)].map(m=>m[1].replace(/<[^>]*>/g,'').trim()).filter(Boolean).join(' ');const clean=inner.replace(/<title>[\s\S]*?<\/title>/g,'');const labelMatch=inner.match(/<text[^>]*>([^<]+)<\/text>/);const label=(labelMatch?.[1]||'Diagram component').trim();return `<g class="geo-part" data-action="select-geo-part" role="button" tabindex="0" data-geo-label="${esc(label)}" data-geo-description="${esc(desc||'Select this component to inspect its mathematical role.')}" aria-label="${esc(label+': '+(desc||'Select this component'))}">${clean}<title>${esc(desc||'Select this component to inspect its mathematical role.')}</title></g>`;});
    return `<div class="geo-panel"><h4>${esc(data.title)}</h4><p>${esc(data.caption)}</p>${interactive}<div class="geo-selected-explanation" aria-live="polite">Select a highlighted part of the model to see what it represents and why it appears in the identity.</div></div>`;
  }
  function atomicModelsSvg(){return `<svg class="atomic-models-svg" viewBox="0 0 940 205" role="img" aria-label="Historical models of the atom: Dalton, Thomson, Rutherford and Bohr">
    <g transform="translate(10 10)">
      <circle cx="95" cy="78" r="46" fill="#D8C7A3" stroke="#9C835B" stroke-width="2.5"/><text x="95" y="82" text-anchor="middle" class="atomic-caption">ATOM</text>
      <text x="95" y="164" text-anchor="middle" class="atomic-caption">DALTON</text><text x="95" y="179" text-anchor="middle" class="atomic-subcaption">solid indivisible sphere</text>
    </g>
    <g transform="translate(235 10)">
      <circle cx="95" cy="78" r="60" fill="#E8D8B8" fill-opacity=".6" stroke="#9C835B" stroke-width="2"/>
      ${[[56,42],[96,34],[134,48],[67,82],[112,87],[87,125],[137,112]].map(([x,y])=>`<text x="${x}" y="${y}" text-anchor="middle" class="atomic-plus">+</text>`).join('')}
      ${[[60,63],[118,46],[88,102],[130,104],[50,111]].map(([x,y])=>`<g class="atomic-electron"><circle cx="${x}" cy="${y}" r="8" fill="#6E849E" stroke="#31465E" stroke-width="1.4"/><text x="${x}" y="${y+4}" class="atomic-minus" text-anchor="middle">−</text></g>`).join('')}
      <text x="95" y="164" text-anchor="middle" class="atomic-caption">THOMSON</text><text x="95" y="179" text-anchor="middle" class="atomic-subcaption">positive sphere + electrons</text>
    </g>
    <g transform="translate(460 10)">
      <circle cx="95" cy="78" r="60" fill="none" stroke="#B9A27A" stroke-dasharray="3 5" stroke-width="1.5"/>
      <circle cx="95" cy="78" r="13" fill="#C78F86" stroke="#8E5B56" stroke-width="2"/><text x="95" y="82" text-anchor="middle" class="atomic-nucleus-label">+</text>
      <g class="atomic-orbit"><animateTransform attributeName="transform" type="rotate" from="0 95 78" to="360 95 78" dur="6s" repeatCount="indefinite"/><circle cx="95" cy="18" r="7" fill="#6E849E" stroke="#31465E"/><circle cx="155" cy="78" r="7" fill="#6E849E" stroke="#31465E"/><circle cx="35" cy="78" r="7" fill="#6E849E" stroke="#31465E"/></g>
      <text x="95" y="164" text-anchor="middle" class="atomic-caption">RUTHERFORD</text><text x="95" y="179" text-anchor="middle" class="atomic-subcaption">compact nucleus · mostly empty space</text>
    </g>
    <g transform="translate(685 10)">
      <circle cx="95" cy="78" r="18" fill="none" stroke="#B58D50" stroke-width="2"/><circle cx="95" cy="78" r="43" fill="none" stroke="#B58D50" stroke-width="2"/><circle cx="95" cy="78" r="60" fill="none" stroke="#B58D50" stroke-width="2"/>
      <circle cx="95" cy="78" r="10" fill="#C78F86" stroke="#8E5B56" stroke-width="2"/><text x="95" y="82" text-anchor="middle" class="atomic-nucleus-label">+</text>
      <g class="atomic-orbit"><animateTransform attributeName="transform" type="rotate" from="0 95 78" to="360 95 78" dur="4.2s" repeatCount="indefinite"/><circle cx="95" cy="35" r="7" fill="#6E849E" stroke="#31465E"/><circle cx="155" cy="78" r="7" fill="#6E849E" stroke="#31465E"/></g>
      <text x="95" y="164" text-anchor="middle" class="atomic-caption">BOHR</text><text x="95" y="179" text-anchor="middle" class="atomic-subcaption">allowed energy shells</text>
    </g></svg>`;}
  function atomicModelsInteractive(){
    let svg=atomicModelsSvg();
    const models=[
      ['translate(10 10)','DALTON · SOLID-SPHERE MODEL','Dalton described atoms as tiny, solid and indivisible particles. Atoms of each element were considered alike, and compounds formed when atoms combined in fixed whole-number ratios. This was an early model; atoms are now known to contain subatomic particles.'],
      ['translate(235 10)','THOMSON · PLUM PUDDING','Thomson proposed that electrons (−) were embedded in a diffuse sphere of positive charge (+). The positive material was spread through the atom rather than concentrated in a nucleus. The model could not explain the large-angle alpha-particle deflections later observed in Rutherford’s gold-foil experiment.'],
      ['translate(460 10)','RUTHERFORD · NUCLEAR MODEL','Rutherford’s scattering results suggested that most of the atom is empty space, with a very small, dense, positively charged nucleus containing most of the atom’s mass. Electrons are shown orbiting schematically; the model did not explain stable electron energies.'],
      ['translate(685 10)','BOHR · QUANTISED ENERGY LEVELS','For hydrogen, Bohr proposed allowed stationary energy levels (shells). An electron changes levels by absorbing or emitting a photon whose energy matches the level difference. The circular paths are a historical model, not the modern orbital model.']
    ];
    models.forEach(([transform,label,description])=>{
      const search=`<g transform="${transform}">`;
      const replace=`<g class="atomic-model-part" data-action="select-atomic-model" role="button" tabindex="0" data-model-label="${label}" data-model-description="${esc(description)}" aria-label="${label}">`;
      svg=svg.replace(search,replace);
    });
    svg=svg.replace(/<title>[\s\S]*?<\/title>/g,'');
    return `<div class="atomic-model-interactive">${svg}<div class="atomic-explanation" aria-live="polite">Select one of the four model diagrams to read its explanation.</div></div>`;
  }
  const SIMPLE_MACHINE_LIST = [
    ['lever','Lever'],['fixed-pulley','Fixed pulley'],['movable-pulley','Movable pulley'],
    ['inclined-plane','Inclined plane'],['wheel-axle','Wheel & axle'],['wedge','Wedge'],['screw','Screw']
  ];
  function simpleMachineSpec(key){
    const n=v=>Number(v||0);
    const range=(key,label,min,max,step,value,unit='')=>({type:'range',key,label,min,max,step,value,unit});
    const choose=(key,label,options,value)=>({type:'select',key,label,options,value,unit:''});
    const specs={
      lever:{
        title:'Lever · move the fulcrum, load and effort',
        controls:[choose('leverClass','Lever class',[['first','First class · fulcrum in middle'],['second','Second class · load in middle'],['third','Third class · effort in middle']],'first'),range('position','Move fulcrum / class middle point',20,80,5,50,'%'),range('loadForce','Load force',10,200,5,100,' N'),range('effortForce','Applied effort',10,200,5,60,' N')],
        draw:v=>{
          const cls=v.leverClass||'first',pos=Number(v.position||50),load=Number(v.loadForce||100),eff=Number(v.effortForce||60);
          let fx,lx,ex,loadLabel='LOAD',effLabel='EFFORT',className='FIRST CLASS';
          if(cls==='second'){fx=112;lx=250+(pos-20)*2.1;ex=580;className='SECOND CLASS';}
          else if(cls==='third'){fx=112;ex=250+(pos-20)*2.1;lx=580;className='THIRD CLASS';}
          else{fx=205+(pos-20)*2.65;lx=112;ex=580;}
          const loadArm=Math.abs(lx-fx),effortArm=Math.abs(ex-fx),required=load*loadArm/Math.max(1,effortArm),loadTorque=load*loadArm,effTorque=eff*effortArm,net=cls==='first'?effTorque-loadTorque:loadTorque-effTorque;
          const tiltDeg=Math.max(-9,Math.min(9,(net/Math.max(loadTorque,effTorque,1))*9));
          const loadY=112,beamY=174,loadArrow=Math.min(53,load*.24),effArrow=Math.min(53,eff*.24);
          return `<svg class="simple-machine-svg" viewBox="0 0 680 310" role="img" aria-label="${className} lever with movable load, applied effort and fulcrum"><defs><marker id="lever-load-arrow" markerWidth="8" markerHeight="8" refX="4" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#B66E60"/></marker><marker id="lever-effort-arrow" markerWidth="8" markerHeight="8" refX="4" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#688B71"/></marker></defs><path d="M70 205H610" stroke="#B9A987" stroke-width="5" stroke-linecap="round"/><g class="lever-moving-beam" transform="rotate(${tiltDeg.toFixed(2)} ${fx} ${beamY})"><path d="M90 ${beamY}H590" stroke="#9C7B43" stroke-width="13" stroke-linecap="round"/><rect x="${lx-26}" y="${loadY}" width="52" height="44" rx="6" fill="#D9B6A9" stroke="#966F65" stroke-width="2"/><path d="M${lx} ${loadY-5-loadArrow}V${loadY-5}" stroke="#B66E60" stroke-width="4" marker-end="url(#lever-load-arrow)"/><text x="${lx}" y="${loadY-60}" text-anchor="middle" class="simple-machine-label">LOAD · ${load} N</text><circle cx="${ex}" cy="${beamY}" r="10" fill="#B9C9B0" stroke="#688B71" stroke-width="2"/>${cls==='first'?`<path d="M${ex} ${beamY+20}V${beamY+20+effArrow}" stroke="#688B71" stroke-width="4" marker-end="url(#lever-effort-arrow)"/>`:`<path d="M${ex} ${beamY+20+effArrow}V${beamY+20}" stroke="#688B71" stroke-width="4" marker-end="url(#lever-effort-arrow)"/>`}<text x="${ex}" y="274" text-anchor="middle" class="simple-machine-label">EFFORT · ${eff} N</text><path d="M${Math.min(lx,fx)} 185V196M${Math.max(lx,fx)} 185V196M${Math.min(ex,fx)} 185V196M${Math.max(ex,fx)} 185V196" stroke="#596B7D" stroke-width="1.3" stroke-dasharray="4 3"/><text x="${(lx+fx)/2}" y="218" text-anchor="middle" class="simple-machine-dim">Load arm ${loadArm.toFixed(0)}</text><text x="${(ex+fx)/2}" y="218" text-anchor="middle" class="simple-machine-dim">Effort arm ${effortArm.toFixed(0)}</text><text x="340" y="22" text-anchor="middle" class="simple-machine-caption">${className} · beam tilts with the net turning moment</text></g><path d="M${fx} ${beamY+15}L${fx-34} 246H${fx+34}Z" fill="#D8C39A" stroke="#856D45" stroke-width="2.5"/><circle cx="${fx}" cy="${beamY}" r="7" fill="#344D67"/><text x="${fx}" y="292" text-anchor="middle" class="simple-machine-label">FULCRUM</text><text x="340" y="44" text-anchor="middle" class="simple-machine-dim">Beam tilt: ${tiltDeg.toFixed(1)}° · ${net===0?'balanced':cls==='first'?(net<0?'load side descends':'effort side descends'):(net>0?'load end descends':'effort end rises')}</text></svg>`;
        },
        result:v=>{const cls=v.leverClass||'first',pos=Number(v.position||50),load=Number(v.loadForce||100),eff=Number(v.effortForce||60);let fx,lx,ex;if(cls==='second'){fx=112;lx=250+(pos-20)*2.1;ex=580;}else if(cls==='third'){fx=112;ex=250+(pos-20)*2.1;lx=580;}else{fx=205+(pos-20)*2.65;lx=112;ex=580;}const la=Math.abs(lx-fx),ea=Math.abs(ex-fx),needed=load*la/Math.max(1,ea),net=cls==='first'?eff*ea-load*la:load*la-eff*ea,balanced=Math.abs(net)<Math.max(80,load*la*.035),name=cls==='first'?'Fulcrum in the middle':cls==='second'?'Load in the middle':'Effort in the middle',example=cls==='first'?'Examples: seesaw and scissors.':cls==='second'?'Examples: wheelbarrow and nutcracker.':'Examples: tweezers and the human forearm.';return `<b>Effort needed for balance: ${needed.toFixed(1)} N</b><span>${name}. ${example} Mechanical advantage = effort arm ÷ load arm = ${(ea/la).toFixed(2)}. Load moment = ${Math.round(load*la)} N·units; effort moment = ${Math.round(eff*ea)} N·units.</span><span class="simple-machine-balance ${balanced?'is-balanced':net>0?'effort-wins':'load-wins'}">${balanced?'Approximately balanced':cls==='first'?(net>0?'Effort moment is greater: the effort side moves down':'Load moment is greater: the load side moves down'):(net>0?'Load moment is greater: the load end moves down':'Effort moment is greater: the effort end moves up')}.</span><span>Try changing the lever class, moving the fulcrum / middle component, then adjusting the load and effort. Ideal balance follows effort × effort arm = load × load arm.</span>`;}
      },

      'fixed-pulley':{
        title:'Fixed pulley · changes direction',
        controls:[range('pull','Pull the free end',0,90,5,30,' cm')],
        draw:v=>{const rise=v.pull*.72, by=190-rise, ey=150+rise;return `<svg class="simple-machine-svg" viewBox="0 0 680 300" role="img" aria-label="Fixed pulley showing load rising as the free rope end is pulled down"><path d="M120 44H550" stroke="#b9a987" stroke-width="8" stroke-linecap="round"/><path d="M300 44V66" stroke="#71859a" stroke-width="5"/><circle cx="300" cy="93" r="38" fill="#e9dfca" stroke="#8c7959" stroke-width="5"/><circle cx="300" cy="93" r="7" fill="#6c7d8d"/><path d="M262 93A38 38 0 0 1 338 93V${ey}" fill="none" stroke="#9c7b43" stroke-width="5"/><path d="M262 93V${by-8}" stroke="#9c7b43" stroke-width="5"/><rect x="226" y="${by-8}" width="72" height="48" rx="7" fill="#d9b6a9" stroke="#966f65" stroke-width="2"/><text x="262" y="${by+21}" text-anchor="middle" class="simple-machine-label">LOAD</text><path d="M338 ${ey-25}V${ey+5}" stroke="#688b71" stroke-width="4"/><path d="M338 ${ey-20}l-8 -12h16Z" fill="#688b71"/><text x="385" y="${Math.min(ey+23,275)}" class="simple-machine-label">PULL DOWN</text><path d="M338 ${ey-15}V${ey+22}" stroke="#688b71" stroke-width="3"/><text x="300" y="252" text-anchor="middle" class="simple-machine-caption">The pulley stays in place; the rope changes the direction of your force.</text></svg>`;},
        result:v=>`<b>Load rise: ${v.pull} cm · Rope pulled: ${v.pull} cm</b><span>Ideal mechanical advantage = 1. A single fixed pulley changes the direction of effort, but does not reduce the ideal force needed.</span>`
      },
      'movable-pulley':{
        title:'Movable pulley · shares the load',
        controls:[range('pull','Pull the free end',0,100,5,40,' cm')],
        draw:v=>{const lift=v.pull*.38,cy=183-lift,tail=158+v.pull*.48;return `<svg class="simple-machine-svg" viewBox="0 0 680 310" role="img" aria-label="Movable pulley with two supporting rope sections"><path d="M105 38H570" stroke="#b9a987" stroke-width="8" stroke-linecap="round"/><path d="M175 40V${cy} A42 42 0 0 0 259 ${cy} L414 78 A34 34 0 0 1 482 78V${tail}" fill="none" stroke="#9c7b43" stroke-width="5"/><circle cx="216" cy="${cy}" r="42" fill="#e9dfca" stroke="#8c7959" stroke-width="5"/><circle cx="448" cy="78" r="34" fill="#e9dfca" stroke="#8c7959" stroke-width="5"/><circle cx="216" cy="${cy}" r="7" fill="#6c7d8d"/><circle cx="448" cy="78" r="6" fill="#6c7d8d"/><path d="M216 ${cy+42}V${cy+57}" stroke="#71859a" stroke-width="4"/><rect x="172" y="${cy+57}" width="88" height="39" rx="7" fill="#d9b6a9" stroke="#966f65" stroke-width="2"/><text x="216" y="${cy+81}" text-anchor="middle" class="simple-machine-label">LOAD</text><path d="M482 ${tail-12}V${tail+19}" stroke="#688b71" stroke-width="4"/><text x="510" y="${Math.min(tail+30,292)}" class="simple-machine-label">EFFORT</text><text x="328" y="271" text-anchor="middle" class="simple-machine-caption">Two rope sections support the moving pulley and share the load.</text></svg>`;},
        result:v=>`<b>Load rise: ${(v.pull/2).toFixed(1)} cm · Rope pulled: ${v.pull} cm</b><span>Ideal mechanical advantage = 2. In an ideal single movable pulley, two supporting rope sections share the load; effort is about half the load.</span>`
      },
      'inclined-plane':{
        title:'Inclined plane · trade force for distance',
        controls:[range('angle','Ramp angle',15,45,5,30,'°'),range('position','Move the block up the ramp',10,90,5,45,'%')],
        draw:v=>{const rad=v.angle*Math.PI/180,L=335,x0=155,y0=248,x1=x0+L*Math.cos(rad),y1=y0-L*Math.sin(rad),t=v.position/100,bx=x0+(x1-x0)*t,by=y0+(y1-y0)*t;return `<svg class="simple-machine-svg" viewBox="0 0 680 310" role="img" aria-label="Movable block on an inclined plane"><path d="M105 250H570" stroke="#b9a987" stroke-width="4"/><path d="M${x0} ${y0}L${x1} ${y1}L${x1} ${y0}Z" fill="#e8deca" stroke="#9c7b43" stroke-width="3"/><g transform="translate(${bx} ${by}) rotate(${-v.angle})"><rect x="-25" y="-42" width="50" height="38" rx="5" fill="#d9b6a9" stroke="#966f65" stroke-width="2"/><text x="0" y="-18" text-anchor="middle" class="simple-machine-label">LOAD</text></g><path d="M${bx-5} ${by-48}l28 -2" stroke="#688b71" stroke-width="4"/><path d="M${bx+20} ${by-50}l-10 -7v14Z" fill="#688b71"/><path d="M${x0} ${y0+12}V${y1-12}" stroke="#71859a" stroke-dasharray="5 4"/><text x="${(x0+x1)/2}" y="285" text-anchor="middle" class="simple-machine-caption">Ramp angle ${v.angle}° · slide the block along the slope</text><text x="${x0+12}" y="${y0-10}" class="simple-machine-dim">height</text><text x="${(x0+x1)/2}" y="${y0+18}" class="simple-machine-dim">ramp length</text></svg>`;},
        result:v=>`<b>Ideal effort for a 100 N load: ${(100*Math.sin(v.angle*Math.PI/180)).toFixed(1)} N</b><span>For a frictionless ramp, ideal mechanical advantage = ramp length ÷ vertical height = 1/sin(${v.angle}°). The longer route reduces the required force.</span>`
      },
      'wheel-axle':{
        title:'Wheel and axle · large radius turns a small axle',
        controls:[range('ratio','Wheel radius ÷ axle radius',2,5,.5,3,' : 1'),range('rotation','Rotate the wheel',0,360,5,45,'°')],
        draw:v=>{const r=88,ar=r/v.ratio,a=v.rotation*Math.PI/180,x=320+Math.cos(a)*r,y=143+Math.sin(a)*r;return `<svg class="simple-machine-svg" viewBox="0 0 680 300" role="img" aria-label="Wheel and axle with adjustable rotation and radius ratio"><circle cx="320" cy="143" r="${r}" fill="#e8deca" stroke="#9c7b43" stroke-width="8"/><circle cx="320" cy="143" r="${ar}" fill="#d7c6a5" stroke="#71859a" stroke-width="5"/><g transform="rotate(${v.rotation} 320 143)"><path d="M320 143H${320+r} M320 143H${320-r} M320 143V${143-r} M320 143V${143+r}" stroke="#9c7b43" stroke-width="4"/><path d="M320 ${143-ar}V${143+ar}" stroke="#71859a" stroke-width="4"/></g><circle cx="320" cy="143" r="7" fill="#344d67"/><path d="M${x} ${y}q70 2 92 60v46" stroke="#688b71" stroke-width="4" fill="none"/><rect x="390" y="248" width="62" height="35" rx="6" fill="#d9b6a9" stroke="#966f65" stroke-width="2"/><text x="421" y="269" text-anchor="middle" class="simple-machine-label">LOAD</text><text x="320" y="18" text-anchor="middle" class="simple-machine-caption">Wheel radius : axle radius = ${v.ratio}:1</text><text x="320" y="294" text-anchor="middle" class="simple-machine-dim">Wheel rotation: ${v.rotation}°</text><path d="M320 143L${x} ${y}" stroke="#688b71" stroke-width="3"/></svg>`;},
        result:v=>`<b>Ideal mechanical advantage: ${v.ratio.toFixed(1)}</b><span>For an ideal wheel and axle, MA = wheel radius ÷ axle radius. Rotate the wheel to see how the input turns the smaller axle.</span>`
      },
      wedge:{
        title:'Wedge · a moving inclined plane that splits material',
        controls:[range('insert','Drive wedge into the split',0,100,5,42,'%'),range('angle','Included wedge angle',12,50,2,24,'°'),range('effortForce','Applied push',20,180,5,80,' N')],
        draw:v=>{const angle=Number(v.angle||24),insert=Number(v.insert||0)/100,half=34+angle*.78,baseX=142+insert*58,tipX=430+insert*18,splitX=310,ratio=Math.max(.05,Math.min(.95,(tipX-splitX)/(tipX-baseX))),gap=Math.max(16,2*half*ratio),topY=150-gap/2-65,bottomY=150+gap/2;return `<svg class="simple-machine-svg simple-machine-wedge-svg" viewBox="0 0 680 320" role="img" aria-label="Side view of a steel wedge driven horizontally between two timber halves. The sloping faces move the halves apart."><defs><linearGradient id="wedgeWood" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ead9b9"/><stop offset="1" stop-color="#c8ad7f"/></linearGradient><linearGradient id="wedgeSteel" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#f4e2e2"/><stop offset=".55" stop-color="#c9879c"/><stop offset="1" stop-color="#8c6472"/></linearGradient><marker id="wedgeEffortArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#6d927e"/></marker><marker id="wedgeLoadArrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#bd7890"/></marker></defs><path d="M52 258H628" stroke="#b9a987" stroke-width="5" stroke-linecap="round"/><rect x="${splitX}" y="${topY}" width="276" height="65" rx="9" fill="url(#wedgeWood)" stroke="#947b56" stroke-width="3"/><path d="M330 ${topY+18}h62m-62 17h40m-40 17h55" stroke="#a98b61" stroke-width="2" opacity=".55"/><rect x="${splitX}" y="${bottomY}" width="276" height="65" rx="9" fill="url(#wedgeWood)" stroke="#947b56" stroke-width="3"/><path d="M330 ${bottomY+18}h62m-62 17h40m-40 17h55" stroke="#a98b61" stroke-width="2" opacity=".55"/><path d="M${baseX} ${150-half}L${tipX} 150L${baseX} ${150+half}Z" fill="url(#wedgeSteel)" stroke="#845f6e" stroke-width="3" stroke-linejoin="round"/><path d="M${baseX+7} ${150-half+7}L${tipX-12} 150" stroke="#fff0eb" stroke-width="4" opacity=".85"/><path d="M76 150H${baseX-8}" stroke="#6d927e" stroke-width="5" marker-end="url(#wedgeEffortArrow)"/><text x="66" y="132" class="simple-machine-label">PUSH · ${v.effortForce} N</text><path d="${splitX+140} ${topY+2}V${topY-30}" stroke="#bd7890" stroke-width="4" marker-end="url(#wedgeLoadArrow)"/><path d="${splitX+140} ${bottomY+63}V${bottomY+93}" stroke="#bd7890" stroke-width="4" marker-end="url(#wedgeLoadArrow)"/><text x="${splitX+230}" y="${topY+14}" class="simple-machine-label">UPPER HALF</text><text x="${splitX+230}" y="${bottomY+75}" class="simple-machine-label">LOWER HALF</text><text x="340" y="25" text-anchor="middle" class="simple-machine-caption">The taper converts a forward push into separating forces.</text><text x="340" y="315" text-anchor="middle" class="simple-machine-dim">Insertion ${v.insert}% · included angle ${angle}° · gap ≈ ${gap.toFixed(0)} model units</text></svg>`;},
        result:v=>{const half=Number(v.angle||24)/2,ma=1/Math.tan(half*Math.PI/180),effort=Number(v.effortForce||80);return `<b>Ideal geometric force ratio ≈ ${ma.toFixed(2)} : 1</b><span>Each face is ${half.toFixed(1)}° from the centre line. A sharper wedge gives greater ideal force advantage but needs more input travel. With ${effort} N of input, this simplified frictionless model gives an approximate separating-force scale of ${(effort*ma).toFixed(1)} N per face. Real friction reduces this.</span><span class="simple-machine-balance effort-wins">The wedge does not create energy: increased force is traded for a longer input distance.</span>`;}
      },
      screw:{
        title:'Screw · rotation becomes linear movement',
        controls:[range('turns','Rotate the handle',0,8,.25,2,' turns'),range('pitch','Thread pitch',1,4,.5,2,' mm / turn')],
        draw:v=>{const down=Math.min(v.turns*v.pitch*4,105),angle=v.turns*360;let threads='';for(let y=88;y<238;y+=12)threads+=`<path d="M290 ${y}l60 8" stroke="#71859a" stroke-width="2"/>`;return `<svg class="simple-machine-svg" viewBox="0 0 680 300" role="img" aria-label="Rotating screw press with adjustable turns and thread pitch"><path d="M165 247H515" stroke="#b9a987" stroke-width="9"/><path d="M205 58H475V95H205Z" fill="#e8deca" stroke="#9c7b43" stroke-width="3"/><g transform="translate(0 ${down})"><rect x="296" y="65" width="48" height="185" rx="7" fill="#d8d8d0" stroke="#71859a" stroke-width="3"/>${threads}<rect x="268" y="48" width="104" height="24" rx="7" fill="#d9b6a9" stroke="#966f65" stroke-width="2"/><g transform="rotate(${angle} 320 60)"><path d="M225 48H415" stroke="#688b71" stroke-width="9" stroke-linecap="round"/><circle cx="225" cy="48" r="9" fill="#688b71"/><circle cx="415" cy="48" r="9" fill="#688b71"/></g></g><text x="320" y="282" text-anchor="middle" class="simple-machine-caption">Each full turn advances the screw by one thread pitch.</text><text x="510" y="117" class="simple-machine-dim">${v.turns} turns</text><text x="510" y="138" class="simple-machine-dim">${v.pitch} mm pitch</text></svg>`;},
        result:v=>`<b>Linear advance: ${(v.turns*v.pitch).toFixed(2)} mm</b><span>Ideal mechanical advantage depends on the handle radius and thread pitch. A smaller pitch gives more force advantage per turn but less forward travel.</span>`
      }
    };
    return specs[key]||specs.lever;
  }
  function simpleMachineInteractive(){
    const tabs=SIMPLE_MACHINE_LIST.map(([key,label])=>`<button type="button" class="simple-machine-tab ${key==='lever'?'active':''}" data-machine-tab="${key}" aria-pressed="${key==='lever'}">${label}</button>`).join('');
    return `<section class="simple-machine-lab" data-simple-machine-lab data-machine="lever"><div class="simple-machine-heading"><div><div class="eyebrow">PHYSICS · INTERACTIVE MODEL LAB</div><h3>Explore seven movable models across the six families of simple machines</h3><p>Choose a machine, then drag its sliders (or use arrow keys). Parts move in the diagram and the force, distance or mechanical advantage explanation updates live.</p></div><span class="simple-machine-badge">MOVABLE MODELS</span></div><nav class="simple-machine-tabs" aria-label="Simple machine models">${tabs}</nav><div class="simple-machine-controls"></div><div class="simple-machine-stage"></div><div class="simple-machine-readout" aria-live="polite"></div><p class="simple-machine-footnote">Models are simplified and idealised. Real machines have friction, so actual effort is usually greater and efficiency is below 100%.</p></section>`;
  }
  function simpleMachineValues(lab){
    const values={};lab.querySelectorAll('[data-machine-input]').forEach(input=>values[input.dataset.machineInput]=input.tagName==='SELECT'?input.value:Number(input.value));return values;
  }
  function drawSimpleMachineLab(lab){
    if(!lab)return;const key=lab.dataset.machine||'lever',spec=simpleMachineSpec(key),values=simpleMachineValues(lab);
    const stage=lab.querySelector('.simple-machine-stage'),readout=lab.querySelector('.simple-machine-readout');
    if(stage)stage.innerHTML=spec.draw(values);if(readout)readout.innerHTML=spec.result(values);
    lab.querySelectorAll('[data-machine-input]').forEach(input=>{const output=input.parentElement.querySelector('output');if(output)output.textContent=`${input.value}${spec.controls.find(c=>c.key===input.dataset.machineInput)?.unit||''}`;});
  }
  function setSimpleMachine(lab,key){
    if(!lab)return;const spec=simpleMachineSpec(key);lab.dataset.machine=key;
    lab.querySelectorAll('[data-machine-tab]').forEach(button=>{const active=button.dataset.machineTab===key;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
    const controls=lab.querySelector('.simple-machine-controls');
    if(controls)controls.innerHTML=spec.controls.map(c=>c.type==='select'?`<label class="simple-machine-control"><span>${c.label}</span><div><select data-machine-input="${c.key}" aria-label="${c.label}">${c.options.map(([value,label])=>`<option value="${value}" ${value===c.value?'selected':''}>${label}</option>`).join('')}</select></div></label>`:`<label class="simple-machine-control"><span>${c.label}</span><div><input type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}" data-machine-input="${c.key}" aria-label="${c.label}"><output>${c.value}${c.unit}</output></div></label>`).join('');
    drawSimpleMachineLab(lab);
  }
  function renderStudyGuide(g,index){
    const cycle=g.cycleKey?cycleDiagram(g.cycleKey):'';
    const diagram=g.diagram==='cell-atlas'||g.diagram==='plant-animal'?cellAtlasSvg():g.diagram==='atomic-models'?atomicModelsInteractive():g.diagram==='simple-machines'?simpleMachineInteractive():'';
    const compare=g.compare?`<div class="table-scroll vault-table-wrap"><table class="vault-table"><thead><tr>${g.compare.headers.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${g.compare.rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
    const hideSections=Boolean(g.diagram==='cell-atlas'||g.diagram==='plant-animal'||g.diagram==='atomic-models');
    const sections=hideSections?'':g.sections.map(sec=>`<section class="vault-guide-section"><h4>${esc(sec.heading)}</h4>${sec.equation?`<div class="vault-equation">${esc(sec.equation)}</div>`:''}${sec.body?`<p>${esc(sec.body)}</p>`:''}${sec.example?`<div class="vault-example"><b>Example</b><p>${esc(sec.example)}</p></div>`:''}${sec.steps?`<ol>${sec.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}${sec.points?`<ul>${sec.points.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</section>`).join('');
    const grade=(g.gradeBand||[]).map(x=>`<span class="vault-grade-pill">${esc(x==='7–8'?'GRADES 7–8':`GRADE ${x}`)}</span>`).join('');
    return `<details class="vault-guide-card" ${g.cycleKey?`id="cycle-guide-${g.cycleKey}"`:''} ${g.diagram==='simple-machines'?'open':''}><summary><span class="vault-guide-index">${String(index+1).padStart(2,'0')}</span><span class="vault-guide-title"><b>${esc(g.title)}</b><small>${esc(g.subtitle||'Study notes and explanations')}</small></span><span class="vault-guide-meta">${grade}</span><span class="vault-guide-open">VIEW ↗</span></summary><div class="vault-guide-content">${diagram}${cycle}${compare}${sections}${g.note?`<p class="vault-note">${esc(g.note)}</p>`:''}</div></details>`;
  }
  function formulaCards(rows){
    if(!rows.length)return '<div class="empty">No formulas match this selection yet.</div>';
    return `<div class="formula-card-grid">${rows.map(f=>{
      const key=geometryKeyForFormula(f),geometry=formulaSubject(f)==='Mathematics'&&key?geoSvg(key):'';
      const grades=(f.gradeBand||[]).map(x=>`<span class="vault-grade-pill">${esc(x==='7–8'?'7–8':x)}</span>`).join('');
      return `<article class="formula-card" data-action="expand-formula-card" title="Click to expand this formula reference"><div class="formula-card-main"><div class="formula-card-title-row"><b>${esc(f.title)}</b><span class="formula-card-grades">${grades}</span></div><div class="formula-expression">${esc(f.expression)}</div><small>${esc(f.explanation||'')}</small>${geometry?`<details class="geo-disclosure"><summary>GEOMETRIC APPROACH <span>＋</span></summary>${geometry}</details>`:''}</div><div class="formula-card-actions"><button type="button" class="btn btn-quiet small formula-expand-btn" data-action="expand-formula-card" aria-label="Expand ${esc(f.title)}">⛶ Expand</button>${f.builtin?'':'<button class="btn btn-quiet small" data-action="delete-row" data-table="formulas" data-id="'+esc(f.id)+'" aria-label="Delete formula">×</button>'}</div></article>`;
    }).join('')}</div>`;
  }
  function formulaListHtml(rows,subject=activeVaultSubject){
    const content=window.ASTRA_VAULT_STUDY_CONTENT||{guides:[],subjectIntros:{}};
    const selected=rows.filter(f=>formulaSubject(f)===subject).filter(f=>!activeVaultSearchTerm||`${f.title} ${f.expression} ${f.category} ${f.explanation}`.toLowerCase().includes(activeVaultSearchTerm));
    const guides=(content.guides||[]).filter(g=>g.subject===subject).filter(g=>!activeVaultSearchTerm||`${g.title} ${g.subtitle} ${(g.sections||[]).map(sec=>[sec.heading,sec.body,sec.equation,sec.example,...(sec.points||[]),...(sec.steps||[])].join(' ')).join(' ')} ${(g.compare?.rows||[]).flat().join(' ')}`.toLowerCase().includes(activeVaultSearchTerm)).sort((a,b)=>{const rank=g=>g.diagram==='simple-machines'?0:g.cycleKey?1:(g.diagram==='cell-atlas'||g.diagram==='plant-animal')?2:3;return rank(a)-rank(b);});
    const intro=content.subjectIntros?.[subject]||{lead:'Study the key ideas, then practise applying them.',description:'Reference material and worked explanations.',accent:'∑'};
    const sourceLinks=(content.subjectSourceLinks?.[subject]||[]).map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)} ↗</a>`).join('');
    const subjectGrade=(g)=>!activeVaultGrade||activeVaultGrade==='All'||!(g.gradeBand||[]).length||(g.gradeBand||[]).includes(activeVaultGrade);
    const isQuadraticFormula=f=>/quadratic|discriminant|quadratic equation|quadratic roots/i.test(`${f.title||''} ${f.expression||''}`);
    const quadraticAllowed=activeVaultGrade==='All'||['10','11','12'].includes(activeVaultGrade);
    const quadraticRows=subject==='Mathematics'&&quadraticAllowed?selected.filter(isQuadraticFormula):[];
    const regularSelected=selected.filter(f=>!isQuadraticFormula(f)&&!(subject==='Mathematics'&&isGeometryShapeFormula(f)));
    const formulaFiltered=[...regularSelected.filter(subjectGrade),...quadraticRows];
    const guideFiltered=guides.filter(subjectGrade);
    // Keep the Simple Machines Lab visible in Physics at every grade filter.
    // It is foundation mechanics (Grades 7–9), but remains useful as revision in later grades.
    const featuredMachineGuide=subject==='Physics'?guides.find(g=>g.diagram==='simple-machines'):null;
    const machineSearchVisible=!activeVaultSearchTerm||/simple|machine|lever|pulley|inclined|wheel|wedge|screw|mechanical advantage|fulcrum|effort|load/.test(activeVaultSearchTerm);
    const featuredMachineMarkup=featuredMachineGuide&&machineSearchVisible?`<section class="vault-featured-machine simple-machine-feature-panel"><div class="simple-machine-feature-intro"><span class="vault-grade-pill">FOUNDATION MECHANICS · GRADES 7–9</span><h3>Simple Machines · Interactive Lab</h3><p>Choose a machine, adjust its parts and forces, and watch the diagram and mechanical-advantage explanation update.</p></div>${simpleMachineInteractive()}</section>`:'';
    const regularGuides=guideFiltered.filter(g=>g.diagram!=='simple-machines');
    const bands=[['7–8','FOUNDATION · GRADES 7–8'],['9','SECONDARY · GRADE 9'],['10','SECONDARY · GRADE 10'],['11','SENIOR SECONDARY · GRADE 11'],['12','SENIOR SECONDARY · GRADE 12']];
    const firstBand=item=>(item.gradeBand||[]).find(b=>bands.some(x=>x[0]===b))||'';
    const core=regularSelected.filter(f=>!(f.gradeBand||[]).length);
    const normalFormulaRows=regularSelected.filter(subjectGrade);
    const regularFormulaGroups=activeVaultGrade==='All'?`${core.length?`<div class="vault-subgroup-title">CORE REFERENCE <span>${core.length}</span></div>${formulaCards(core)}`:''}${bands.map(([band,label])=>{const group=normalFormulaRows.filter(f=>firstBand(f)===band);return group.length?`<div class="vault-subgroup-title">${label}<span>${group.length}</span></div>${formulaCards(group)}`:'';}).join('')}`:formulaCards(normalFormulaRows);
    const quadraticGroup=quadraticRows.length?`<section class="quadratic-review-block"><div class="quadratic-review-head"><span class="vault-grade-pill">GRADE 10 CORE</span><span class="vault-grade-pill">GRADES 11–12 REVISION BRIDGE</span><h3>Quadratic equations · algebra review</h3><p>Quadratic equations are a Grade 10 core topic. They are kept together at the end of Mathematics as a useful algebra bridge for senior-secondary work, not presented as a new Class XI/XII chapter.</p></div>${formulaCards(quadraticRows)}</section>`:'';
    const formulaGroups=regularFormulaGroups+quadraticGroup;
    const guideGroups=activeVaultGrade==='All'?bands.map(([band,label])=>{const group=regularGuides.filter(g=>firstBand(g)===band);return group.length?`<div class="vault-subgroup-title">${label} · STUDY TOPICS <span>${group.length}</span></div><div class="vault-guide-grid">${group.map((g,i)=>renderStudyGuide(g,i)).join('')}</div>`:'';}).join('')+(()=>{const group=regularGuides.filter(g=>!(g.gradeBand||[]).length);return group.length?`<div class="vault-subgroup-title">CORE STUDY TOPICS <span>${group.length}</span></div><div class="vault-guide-grid">${group.map((g,i)=>renderStudyGuide(g,i)).join('')}</div>`:'';})():`<div class="vault-guide-grid">${regularGuides.map((g,i)=>renderStudyGuide(g,i)).join('')}</div>`;
    const levelCount=()=>`${formulaFiltered.length} references · ${guideFiltered.length} study topics`;
    return `<section class="formula-subject-section" data-formula-section="${subject}"><div class="vault-subject-intro"><div class="vault-subject-symbol">${esc(intro.accent)}</div><div><div class="eyebrow">${subject.toUpperCase()} · STUDY PATHWAY</div><h2>${esc(intro.lead)}</h2><p>${esc(intro.description)}</p><div class="vault-curriculum-note">FOUNDATION 7–8 · SECONDARY 9–10 · SENIOR SECONDARY 11–12 <span>Grade 7–8 is NCERT-aligned foundation reference. CBSE Grades 9–10 Science is an integrated subject, grouped here into Physics, Chemistry and Biology for easier navigation; Grades 11–12 use the CBSE 2026–27 senior-secondary subject courses.</span></div><div class="vault-subject-sources">${sourceLinks}</div></div><div class="vault-subject-count">${levelCount()}</div></div><div class="vault-content-block">${featuredMachineMarkup}<div class="vault-guides-heading">FORMULA & CONCEPT REFERENCE <span>${formulaFiltered.length} ITEMS</span></div>${formulaGroups||'<div class="empty">No formulas for this level.</div>'}<div class="vault-guides-heading">DETAILED STUDY MATERIAL <span>${regularGuides.length} TOPICS</span></div>${guideGroups||'<div class="empty">No study topics for this level yet.</div>'}</div></section>`;
  }
  function chemistryElementsTable(){return `<div class="table-scroll chemistry-table-wrap"><table class="chemistry-elements-table"><thead><tr><th>Atomic No.</th><th>Element</th><th>Symbol</th><th>Common valency</th><th>Atomic mass (u)</th></tr></thead><tbody>${ELEMENTS_1_30.map(e=>`<tr><td>${e.z}</td><td>${e.name}</td><td><b>${e.symbol}</b></td><td>${e.valency}</td><td>${e.mass}</td></tr>`).join('')}</tbody></table></div><p class="tiny muted">Valencies shown are common school-level valencies; several transition elements have variable oxidation states. Atomic masses are rounded standard values.</p>`;}
  async function renderGeometryPage(){
    const copy=heading('REFERENCE LIBRARY · MATHEMATICS','GEOMETRY','2D figures, circles, triangles, quadrilaterals and 3D solids — diagrams, properties and exam-ready formula references.');
    content.innerHTML=copy+referenceLibraryTabs('Geometry',true)+'<div class="card geometry-loading-card"><b>Opening Geometry…</b><p class="muted-text">Loading the local shape reference library.</p></div>';
    try{
      const geometry=await ensureGeometryModule();
      content.innerHTML=copy+referenceLibraryTabs('Geometry',true)+geometry.render();
    }catch(err){
      console.error('[ASTRA GEOMETRY LOAD]',err);
      content.innerHTML=copy+referenceLibraryTabs('Geometry',true)+`<div class="card geometry-load-error"><h3>Geometry files could not be opened</h3><p>${esc(err.message||'The local Geometry module is missing.')}</p><p class="tiny muted">Check that <code>geometry-calculators.js</code> is uploaded in the repository root and that the <code>GEOMETRY</code> folder is present.</p><button class="btn btn-primary" data-action="retry-geometry">Retry Geometry</button></div>`;
    }
  }
  async function renderFormulaCalculatorsPage(){
    const copy=heading('GEOMETRY TOOLS','Formula Calculator','Choose a figure, choose the quantity you need, enter its dimensions and follow the calculation step by step.', '<button class="btn btn-secondary small" data-page="geometry">GEOMETRY REFERENCE ↗</button>');
    content.innerHTML=copy+'<div class="card geometry-loading-card"><b>Opening Formula Calculator…</b><p class="muted-text">Preparing the shape and quantity selectors.</p></div>';
    try{
      const geometry=await ensureGeometryModule();
      if(typeof geometry.renderCalculator!=='function')throw new Error('The separate Formula Calculator module is missing. Upload the updated GEOMETRY/geometry-calculators.js and root geometry-calculators.js files.');
      content.innerHTML=copy+geometry.renderCalculator();
      geometry.refresh?.();
    }catch(err){
      console.error('[ASTRA FORMULA CALCULATOR LOAD]',err);
      content.innerHTML=copy+`<div class="card geometry-load-error"><h3>Formula Calculator could not be opened</h3><p>${esc(err.message||'The local calculator module is missing.')}</p><button class="btn btn-primary" data-action="retry-formula-calculator">Retry Calculator</button></div>`;
    }
  }
  function cycleDiagram(type){
    const items=window.ASTRA_VAULT_STUDY_CONTENT?.cycles?.[type]||[];
    if(!items.length)return '';
    const config={
      water:{title:'Water cycle',src:'water-cycle-exact.webp',alt:'Exact uploaded water cycle diagram, separated from the original four-cycle poster',points:{solar:[10,13],evaporation:[82,53],condensation:[62,24],precipitation:[28,33],runoff:[28,63],infiltration:[40,86],transpiration:[48,40]},note:'Select a numbered marker on the actual poster to open that process.'},
      carbon:{title:'Carbon cycle',src:'carbon-cycle-exact.webp',alt:'Exact uploaded carbon cycle diagram, separated from the original four-cycle poster',points:{photosynthesis:[13,38],respiration:[40,42],foodweb:[42,52],decomposition:[51,74],combustion:[82,46],storage:[52,89]},note:'The uploaded poster illustrates land, atmosphere and fossil-fuel stores; ocean exchange is not drawn in this particular image.'},
      nitrogen:{title:'Nitrogen cycle',src:'nitrogen-cycle-exact.webp',alt:'Exact uploaded nitrogen cycle diagram, separated from the original four-cycle poster',points:{fixation:[14,41],ammonification:[38,70],nitrification:[51,88],assimilation:[65,70],foodweb:[69,55],denitrification:[82,41]},note:'Select a numbered marker to explore the soil and atmospheric nitrogen processes.'},
      oxygen:{title:'Oxygen cycle',src:'oxygen-cycle-exact.webp',alt:'Exact uploaded oxygen cycle diagram, separated from the original four-cycle poster',points:{photosynthesis:[13,41],atmosphere:[52,23],respiration:[82,42],decomposition:[52,89],replenishment:[52,52]},note:'The poster links photosynthesis, atmospheric oxygen, respiration, exchange and decomposition.'}
    }[type];
    if(!config)return '';
    const visible=items.filter(item=>config.points[item.key]);
    const markers=visible.map((item,i)=>`<button type="button" class="cycle-node cycle-image-hotspot" style="left:${config.points[item.key][0]}%;top:${config.points[item.key][1]}%" data-action="select-cycle-step" data-cycle-type="${type}" data-cycle-key="${item.key}" title="${esc(item.label)}" aria-label="Open ${esc(item.label)} explanation"><span>${String(i+1).padStart(2,'0')}</span></button>`).join('');
    return `<article class="cycle-interactive cycle-exact-reference cycle-exact-${type}" id="cycle-diagram-${type}"><header class="cycle-card-head"><span class="eyebrow">BIOLOGY · NATURAL CYCLE</span><h3>${esc(config.title)}</h3><p>Tap or click a numbered point on the diagram to reveal its explanation.</p></header><div class="cycle-image-stage"><img src="${config.src}" alt="${esc(config.alt)}" loading="lazy" onerror="this.onerror=null;this.src='assets/biology/${config.src.replace('-exact.webp','-exact.webp')}'"><div class="cycle-image-hotspots">${markers}</div></div><div class="cycle-explanation" aria-live="polite"><span class="cycle-explanation-prompt">Select a numbered part of the image to see the process and why it matters.</span></div><p class="cycle-card-note">${esc(config.note)}</p></article>`;
  }
  function exactCyclePoster(){
    return `<section class="biology-exact-cycle-poster card"><div class="biology-exact-cycle-head"><div><div class="eyebrow">YOUR UPLOADED REFERENCE · FOUR SEPARATE DIAGRAMS</div><h3>Biogeochemical cycles</h3><p>Each cycle is shown in its own card. Click the numbered markers directly on an image; explanations stay hidden until selected.</p></div></div><div class="biology-cycle-grid">${['water','carbon','nitrogen','oxygen'].map(cycleDiagram).join('')}</div></section>`;
  }
  async function renderFormulas(){
    if(window.ASTRA_VAULT_STUDY_CONTENT?.cellDetailPage){const d=window.ASTRA_VAULT_STUDY_CONTENT.cellDetailPage;if(d.type==='organelle')return renderOrganellePage(d.key,d.cellType);if(d.type==='atlas')return renderCellAtlasPage(d.cellType);}
    const formulas=await getFormulaLibrary();
    const guideCount=window.ASTRA_VAULT_STUDY_CONTENT?.guides?.length||0;
    const subjects=['Mathematics','Geometry','Physics','Chemistry','Biology'];
    if(activeVaultSubject==='Geometry'){
      const geometry=await ensureGeometryModule();
      content.innerHTML=heading('REFERENCE LIBRARY','Formula Vault','Explore every shape in compact interactive widgets, then open any shape for its full diagram and formulas.')+referenceLibraryTabs(activeVaultSubject)+`<div class="formula-geometry-host"><div class="geometry-vault-search card"><label for="formula-search">FIND A SHAPE</label><input id="formula-search" class="search-input" placeholder="Search circles, solids, formulas and properties…" autocomplete="off"></div>${geometry.render()}</div>`;
      return;
    }
    const subjectIcons={Mathematics:'∑',Geometry:'⌖',Physics:'⌁',Chemistry:'⚗',Biology:'✿'};
    const subjectTabs=referenceLibraryTabs(activeVaultSubject);
    const gradeTabs=[['All','ALL LEVELS'],['7–8','7–8'],['9','GRADE 9'],['10','GRADE 10'],['11','GRADE 11'],['12','GRADE 12']].map(([value,label])=>`<button type="button" class="vault-grade-tab ${activeVaultGrade===value?'active':''}" data-action="vault-grade" data-grade="${value}" aria-pressed="${activeVaultGrade===value}">${label}</button>`).join('');
    const subjectAction=activeVaultSubject==='Chemistry'?`<button class="btn btn-secondary" data-action="periodic-open">Open periodic table ↗</button>`:'';
    content.innerHTML=heading('REFERENCE LIBRARY','Formula Vault','A structured learning library across Mathematics, Geometry, Physics, Chemistry and Biology.',subjectAction)+
      subjectTabs+
      `<div class="vault-intro card dark"><div><div class="eyebrow">ASTRA STUDY REFERENCE · 2026–27</div><h2>Understand the idea. See the model. Remember the reason.</h2><p>Every subject has its own pathway: formula references, illustrated models, interactive diagrams and exam-ready study notes. Filter by learning level to focus on the material you need.</p><div class="vault-source-links"><a href="https://cbseacademic.nic.in/curriculum_2027.html" target="_blank" rel="noopener">CBSE Curriculum 2026–27 ↗</a><a href="https://ncert.nic.in/textbook.php" target="_blank" rel="noopener">NCERT Textbooks ↗</a></div></div><div class="vault-intro-stats"><b>${formulas.length}</b><span>FORMULA REFERENCES</span><b>${guideCount}</b><span>DETAILED TOPICS</span></div></div>`+
      `<div class="vault-grade-filter"><span>LEARNING LEVEL</span>${gradeTabs}</div>`+
      `<div class="formula-vault-layout"><div class="card formula-add-card">${cardHead('ADD A FORMULA','PERSONAL REFERENCE')}<form id="formula-form" class="grid"><label class="field"><span>FORMULA TITLE</span><input class="control" id="formula-title" required placeholder="e.g. Work done"></label><label class="field"><span>EXPRESSION</span><input class="control" id="formula-expression" required placeholder="W = Fs cos θ"></label><label class="field"><span>SUBJECT</span><select class="control" id="formula-category">${subjects.map(x=>`<option ${x===activeVaultSubject?'selected':''}>${x}</option>`).join('')}</select></label><label class="field"><span>EXPLANATION</span><textarea class="control" id="formula-explanation" placeholder="What it means and when to use it"></textarea></label><button class="btn btn-primary" type="submit">Save formula</button></form><p class="tiny muted">Personal formulas are private to your account. The built-in curriculum references are available to all students.</p></div><div class="card formula-library-card">${cardHead(`${activeVaultSubject.toUpperCase()} COLLECTION`,`${formulas.filter(f=>formulaSubject(f)===activeVaultSubject).length} REFERENCES`)}<input class="search-input" id="formula-search" value="${esc(activeVaultSearchTerm)}" placeholder="Search formulas, derivations, diagrams and topics…"><div id="formula-list">${formulaListHtml(formulas,activeVaultSubject)}</div></div></div>`+
      (activeVaultSubject==='Chemistry'?`<section class="card chemistry-reference-card">${cardHead('CHEMISTRY · ELEMENTS 1–30','ATOMIC NUMBER · VALENCY · ATOMIC MASS')}${chemistryElementsTable()}<button class="btn btn-secondary" data-action="periodic-open">Explore periodic table ↗</button></section>`:'');
    $$('.simple-machine-lab',content).forEach(lab=>setSimpleMachine(lab,'lever'));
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
  function arcadeCardArt(key){
    const art={
      aero:`<svg viewBox="0 0 260 132" aria-hidden="true"><path d="M0 28H260M0 102H260" stroke="#d8c7a4" stroke-opacity=".2" stroke-dasharray="5 8"/><path d="M198 0H225V45H198ZM198 88H225V132H198Z" fill="#d7bb83"/><path d="M90 68l54-16 15 6-15 6-54 12-20-5Z" fill="#f3ead7" stroke="#bd7890" stroke-width="2"/><path d="M101 65L92 45l27 15m-18 8l-10 19 27-14" fill="#bd7890"/><circle cx="76" cy="67" r="4" fill="#f3dca8"/></svg>`,
      rex:`<svg viewBox="0 0 260 132" aria-hidden="true"><path d="M0 112H260" stroke="#d9c7a2" stroke-width="3"/><path d="M48 80h28V56h25v-18h37v18h16v24h-18v15h-14V82h-22v16H85V82H62v15H48Z" fill="#e8dfca" stroke="#a8b6a7" stroke-width="2"/><circle cx="145" cy="51" r="2.5" fill="#1e293b"/><path d="M200 110V56m-10 15h20m-18 15h16" stroke="#bd7890" stroke-width="8" stroke-linecap="round"/></svg>`,
      venom:`<svg viewBox="0 0 260 132" aria-hidden="true"><path d="M30 20V112M70 20V112M110 20V112M150 20V112M190 20V112M230 20V112M20 32H240M20 72H240M20 112H240" stroke="#9fb9b3" stroke-opacity=".17"/><path d="M52 92h42V52h42v40h43" fill="none" stroke="#e8dfca" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="M52 92h42V52h42v40h43" fill="none" stroke="#bd7890" stroke-width="5" stroke-linecap="round"/><circle cx="194" cy="91" r="9" fill="#d8bb7f"/><circle cx="197" cy="88" r="2" fill="#fff4d8"/></svg>`,
      apex:`<svg viewBox="0 0 260 132" aria-hidden="true"><g stroke="#16263b" stroke-width="2"><rect x="68" y="20" width="34" height="34" rx="5" fill="#9eb6c8"/><rect x="104" y="20" width="34" height="34" rx="5" fill="#9eb6c8"/><rect x="140" y="20" width="34" height="34" rx="5" fill="#d5b77e"/><rect x="140" y="56" width="34" height="34" rx="5" fill="#d5b77e"/><rect x="176" y="56" width="34" height="34" rx="5" fill="#bd7890"/><rect x="212" y="56" width="34" height="34" rx="5" fill="#bd7890"/></g></svg>`,
      pursuit:`<svg viewBox="0 0 260 132" aria-hidden="true"><path d="M34 20H226V112H34Z M82 20V54H126V20M174 20V54H130V86H82V112M174 112V86H226" fill="none" stroke="#8ea5be" stroke-width="8" stroke-linejoin="round"/><g fill="#f2e8d6"><circle cx="52" cy="38" r="3"/><circle cx="52" cy="96" r="3"/><circle cx="202" cy="38" r="3"/><circle cx="202" cy="96" r="3"/></g><circle cx="150" cy="66" r="13" fill="#d6bb84"/><path d="M150 66L162 58A15 15 0 0 1 162 74Z" fill="#16263b"/><circle cx="103" cy="66" r="10" fill="#bd7890"/><circle cx="189" cy="66" r="10" fill="#9fb9c5"/></svg>`
    };return art[key]||'';
  }
  function renderGames(){
    const rows=ARCADE_GAMES.map((g,i)=>`<button type="button" class="arcade-picker-row arcade-card-${g.key}" data-action="launch-game" data-game="${g.key}"><span class="arcade-picker-index">0${i+1}</span><span class="arcade-picker-art">${arcadeCardArt(g.key)}</span><span class="arcade-picker-copy"><b>${esc(g.name)}</b><small>${esc(g.tag)} · ${esc(g.description)}</small></span><span class="arcade-picker-open">PREVIEW ↗</span></button>`).join('');
    content.innerHTML=heading('TAKE A BREAK','Arcade','Choose a game to see its controls and instructions before starting.')+
      `<section class="arcade-selection-shell card dark"><div class="arcade-selection-intro"><div><span class="eyebrow">ASTRA ARCADE · FIVE GAMES</span><h2>Take a focused break.</h2><p>Short sessions, responsive controls and personal progress. Choose a title to open its preview.</p></div><div class="arcade-selection-mark">N°<b>05</b><small>GAMES</small></div></div><div class="arcade-picker-list">${rows}</div><div class="arcade-selection-footer"><span>YOUR COLLECTION</span><button class="btn btn-quiet small" data-page="album">Open Albums ↗</button></div></section>`;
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
    let y=h*.48,vy=0,poles=[],coins=[],ticks=0,passed=0,speed=3.8,flapPulse=0;
    const spawn=()=>{const gap=160,center=115+Math.random()*(h-230);poles.push({x:w+30,width:76,top:center-gap/2,bottom:center+gap/2,scored:false});coins.push({x:w+68,y:center,r:11,hit:false,pulse:Math.random()*6.28});};
    const flap=()=>{if(!g.started)g.start();if(g.paused||g.gameOver)return;vy=-7.2;flapPulse=7;arcadeTone(650,.045);};
    function reset(){y=h*.48;vy=0;poles=[];coins=[];ticks=0;passed=0;speed=3.8;flapPulse=0;spawn();g.setScore(0);}
    function step(){ticks++;vy=Math.min(9,vy+.38);y+=vy;if(flapPulse>0)flapPulse--;if(ticks%118===0)spawn();speed=3.8+Math.min(2.2,g.score*.035);for(const p of poles)p.x-=speed;for(const coin of coins)coin.x-=speed;
      for(const p of poles){if(!p.scored&&p.x+p.width<planeX-20){p.scored=true;g.setScore(g.score+1);arcadeTone(820,.06);}const overlaps=planeX+24>p.x&&planeX-24<p.x+p.width;const outsideGap=y-14<p.top||y+14>p.bottom;if(overlaps&&outsideGap){g.end('The plane clipped a pole.');return;}}
      for(const coin of coins){if(!coin.hit&&Math.hypot(coin.x-planeX,coin.y-y)<24){coin.hit=true;g.setScore(g.score+3);arcadeTone(1040,.08);}}
      poles=poles.filter(p=>p.x+p.width>-10);coins=coins.filter(q=>q.x>-20&&!q.hit);if(y<13||y>h-22)g.end('The plane left the flight corridor.');
    }
    function draw(){
      const sky=c.createLinearGradient(0,0,0,h);
      sky.addColorStop(0,'#071626');sky.addColorStop(.42,'#153B55');sky.addColorStop(.74,'#526F7D');sky.addColorStop(1,'#C49A63');
      c.fillStyle=sky;c.fillRect(0,0,w,h);
      const sun=c.createRadialGradient(665,72,4,665,72,98);
      sun.addColorStop(0,'rgba(255,239,201,.94)');sun.addColorStop(.26,'rgba(241,204,146,.32)');sun.addColorStop(1,'rgba(241,204,146,0)');
      c.fillStyle=sun;c.fillRect(555,-20,220,200);c.fillStyle='#F4DDB0';c.beginPath();c.arc(665,72,23,0,Math.PI*2);c.fill();
      c.fillStyle='rgba(238,235,220,.14)';
      for(let i=0;i<5;i++){const x=(i*218-ticks*.34+1100)%1100-120,yy=54+(i%3)*51;c.beginPath();c.ellipse(x,yy,38,8,0,0,Math.PI*2);c.ellipse(x+24,yy-6,23,11,0,0,Math.PI*2);c.ellipse(x+43,yy,28,7,0,0,Math.PI*2);c.fill();}
      c.strokeStyle='rgba(244,232,207,.24)';c.lineWidth=2;
      for(let i=0;i<10;i++){const x=(i*101-ticks*(.6+(i%3)*.17))%(w+125),yy=32+(i%5)*42;c.beginPath();c.moveTo(x,yy);c.lineTo(x+24+(i%4)*12,yy-1);c.stroke();}
      c.fillStyle='#19374A';c.beginPath();c.moveTo(0,235);for(let x=0;x<=w+20;x+=24)c.lineTo(x,188+Math.sin((x+ticks*.2)*.012)*20+Math.sin(x*.024)*8);c.lineTo(w,h-20);c.lineTo(0,h-20);c.closePath();c.fill();
      c.fillStyle='#102B40';c.beginPath();c.moveTo(0,265);for(let x=0;x<=w+20;x+=24)c.lineTo(x,224+Math.sin((x+ticks*.48)*.011)*17+Math.sin(x*.03)*8);c.lineTo(w,h-20);c.lineTo(0,h-20);c.closePath();c.fill();
      c.fillStyle='rgba(11,29,44,.78)';c.fillRect(0,h-23,w,23);c.fillStyle='#C49B63';c.fillRect(0,h-25,w,2);
      for(let i=0;i<18;i++){const x=(i*53-ticks*2.2)%(w+60);c.fillStyle=i%2?'rgba(243,221,174,.58)':'rgba(130,196,198,.48)';c.fillRect((x+w+60)%(w+60),h-17,3,3);}
      // Brass-and-enamel gates; opening dimensions and hitboxes are unchanged.
      for(const p of poles){
        const pylon=(x,yy,ww,hh,capY)=>{
          if(hh<=0)return;
          const metal=c.createLinearGradient(x,0,x+ww,0);
          metal.addColorStop(0,'#556D7B');metal.addColorStop(.16,'#B6B4A3');metal.addColorStop(.34,'#E2CE9F');metal.addColorStop(.68,'#9EABAA');metal.addColorStop(1,'#405D70');
          c.save();c.shadowColor='rgba(5,17,29,.28)';c.shadowBlur=9;c.fillStyle=metal;c.fillRect(x,yy,ww,hh);c.restore();
          c.fillStyle='rgba(6,24,39,.3)';c.fillRect(x+ww-9,yy,9,hh);c.fillStyle='rgba(255,247,223,.5)';c.fillRect(x+8,yy,3,hh);
          c.fillStyle='#8C6B42';c.fillRect(x-7,capY,ww+14,17);c.fillStyle='#E7D3A5';c.fillRect(x-5,capY+2,ww+10,3);
          c.fillStyle='rgba(35,47,52,.38)';for(let sy=yy+22;sy<yy+hh-8;sy+=31)c.fillRect(x+18,sy,ww-36,2);
          c.fillStyle='#F4DCA8';for(let sy=yy+13;sy<yy+hh-7;sy+=35){c.beginPath();c.arc(x+ww/2,sy,2,0,Math.PI*2);c.fill();}
        };
        pylon(p.x,0,p.width,p.top,Math.max(0,p.top-16));pylon(p.x,p.bottom,p.width,h-p.bottom,p.bottom);
      }
      for(const coin of coins){
        const pulse=1+Math.sin(ticks*.13+coin.pulse)*.12;c.save();c.translate(coin.x,coin.y);c.scale(pulse,1);
        c.shadowColor='#F4D89B';c.shadowBlur=16;c.fillStyle='rgba(247,222,163,.14)';c.beginPath();c.arc(0,0,coin.r+6,0,Math.PI*2);c.fill();
        c.strokeStyle='#F4D99B';c.lineWidth=5;c.beginPath();c.arc(0,0,coin.r,0,Math.PI*2);c.stroke();c.shadowBlur=0;c.strokeStyle='#8F6C3F';c.lineWidth=2;c.beginPath();c.arc(0,0,coin.r-5,0,Math.PI*2);c.stroke();c.restore();
      }
      c.save();c.translate(planeX,y);c.rotate(Math.max(-.22,Math.min(.32,vy*.035)));c.shadowColor='rgba(241,207,131,.55)';c.shadowBlur=15;
      c.fillStyle='#9F7A49';c.beginPath();c.moveTo(-25,-3);c.lineTo(-7,-24);c.lineTo(18,-8);c.lineTo(28,0);c.lineTo(15,8);c.lineTo(-8,23);c.lineTo(-24,4);c.closePath();c.fill();
      c.fillStyle='#EDE6D6';c.beginPath();c.moveTo(-39,-7);c.quadraticCurveTo(-24,-12,13,-10);c.lineTo(36,-2);c.lineTo(41,0);c.lineTo(36,4);c.lineTo(13,10);c.quadraticCurveTo(-24,12,-39,7);c.closePath();c.fill();
      c.fillStyle='#C9A46B';c.beginPath();c.moveTo(-6,-5);c.lineTo(-22,-31);c.lineTo(12,-10);c.lineTo(22,-5);c.closePath();c.fill();c.beginPath();c.moveTo(-6,5);c.lineTo(-22,31);c.lineTo(12,10);c.lineTo(22,5);c.closePath();c.fill();
      c.fillStyle='#779BAA';c.beginPath();c.ellipse(9,-3,9,4,-.08,0,Math.PI*2);c.fill();c.fillStyle='#F7DDA7';c.beginPath();c.ellipse(31,0,5,3,0,0,Math.PI*2);c.fill();c.fillStyle='#B58A54';c.fillRect(-39,-8,5,16);c.restore();
      c.save();c.translate(planeX+41,y);c.rotate(ticks*.38);c.strokeStyle='rgba(242,223,182,.9)';c.lineWidth=3;c.beginPath();c.moveTo(0,-17);c.lineTo(0,17);c.stroke();c.strokeStyle='rgba(242,223,182,.55)';c.lineWidth=2;c.beginPath();c.moveTo(-8,-13);c.lineTo(8,13);c.stroke();c.restore();
      c.strokeStyle='rgba(241,220,166,.48)';c.lineWidth=2;c.beginPath();c.moveTo(planeX-54,y);c.lineTo(planeX-75,y);c.stroke();
      if(!g.started){c.fillStyle='#F6ECD8';c.font='800 18px Manrope';c.textAlign='center';c.fillText('PRESS START · SPACE TO FLAP',w/2,h*.78);}c.textAlign='left';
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
    function drawDino(){
      const x=120,y=dinoY;c.save();c.translate(x,y);c.scale(.68,1);c.shadowColor='rgba(8,24,36,.35)';c.shadowBlur=8;c.shadowOffsetY=3;
      if(duck){
        c.fillStyle='#637D70';c.beginPath();c.moveTo(-6,28);c.quadraticCurveTo(3,9,22,12);c.lineTo(39,9);c.quadraticCurveTo(51,9,56,20);c.lineTo(67,20);c.lineTo(66,30);c.lineTo(51,32);c.lineTo(44,40);c.lineTo(30,39);c.lineTo(25,32);c.lineTo(8,37);c.closePath();c.fill();
        c.fillStyle='#E6D4AD';c.beginPath();c.ellipse(35,28,17,6,0,0,Math.PI*2);c.fill();c.fillStyle='#EADCBF';c.beginPath();c.arc(59,17,2.6,0,Math.PI*2);c.fill();
      } else {
        c.fillStyle='#637F72';c.beginPath();c.moveTo(13,34);c.quadraticCurveTo(-1,31,-17,20);c.quadraticCurveTo(-9,39,8,43);c.lineTo(13,45);c.quadraticCurveTo(23,54,39,48);c.lineTo(48,39);c.lineTo(47,19);c.quadraticCurveTo(37,10,26,17);c.lineTo(18,22);c.closePath();c.fill();
        c.fillStyle='#D9C49A';c.beginPath();c.ellipse(31,39,15,8,-.04,0,Math.PI*2);c.fill();
        c.fillStyle='#6F8D7B';c.beginPath();c.moveTo(31,25);c.lineTo(35,9);c.quadraticCurveTo(39,-3,52,1);c.lineTo(61,8);c.lineTo(67,10);c.lineTo(66,17);c.lineTo(56,20);c.lineTo(49,15);c.lineTo(46,31);c.closePath();c.fill();
        c.fillStyle='#B6C7A4';for(let i=0;i<4;i++){const sx=16+i*7;c.beginPath();c.moveTo(sx,20);c.lineTo(sx+3,12+(i%2)*2);c.lineTo(sx+7,21);c.closePath();c.fill();}
        c.strokeStyle='#425F55';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(39,27);c.lineTo(48,34);c.lineTo(53,31);c.stroke();
        c.fillStyle='#F4E6C9';c.beginPath();c.arc(56,8,3,0,Math.PI*2);c.fill();c.fillStyle='#172A3F';c.beginPath();c.arc(57,8,1.5,0,Math.PI*2);c.fill();c.fillStyle='#4C6659';c.beginPath();c.arc(67,14,1.5,0,Math.PI*2);c.fill();
        const leg=Math.sin(dinoStep)*6;c.strokeStyle='#637F72';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(20,43);c.lineTo(18,55+leg);c.lineTo(10,59+leg);c.moveTo(37,43);c.lineTo(40,55-leg);c.lineTo(49,58-leg);c.stroke();
        c.strokeStyle='#D6C49E';c.lineWidth=2;c.beginPath();c.moveTo(18,55+leg);c.lineTo(10,58+leg);c.moveTo(40,55-leg);c.lineTo(49,57-leg);c.stroke();
      }
      c.restore();
    }
    function draw(){
      const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#15283B');sky.addColorStop(.48,'#536D78');sky.addColorStop(.78,'#B18D69');sky.addColorStop(1,'#D9C39A');c.fillStyle=sky;c.fillRect(0,0,w,h);
      const sun=c.createRadialGradient(676,60,3,676,60,82);sun.addColorStop(0,'rgba(255,237,193,.88)');sun.addColorStop(.42,'rgba(239,211,167,.28)');sun.addColorStop(1,'rgba(239,211,167,0)');c.fillStyle=sun;c.fillRect(580,0,190,145);c.fillStyle='#F0D9AD';c.beginPath();c.arc(676,60,22,0,Math.PI*2);c.fill();
      c.fillStyle='rgba(247,236,214,.17)';
      for(let i=0;i<5;i++){const x=(i*220-frame*.22+1000)%1000-90,cy=53+(i%3)*26;c.beginPath();c.ellipse(x,cy,31,6,0,0,Math.PI*2);c.ellipse(x+22,cy-3,19,9,0,0,Math.PI*2);c.fill();}
      // Layered desert mesas.
      c.fillStyle='#65756D';c.beginPath();c.moveTo(0,ground);c.lineTo(0,197);c.lineTo(78,197);c.lineTo(96,179);c.lineTo(148,179);c.lineTo(166,193);c.lineTo(265,193);c.lineTo(286,166);c.lineTo(356,166);c.lineTo(377,190);c.lineTo(492,190);c.lineTo(515,178);c.lineTo(574,178);c.lineTo(596,194);c.lineTo(w,194);c.lineTo(w,ground);c.closePath();c.fill();
      c.fillStyle='#475E58';c.beginPath();c.moveTo(0,ground);c.lineTo(0,233);c.lineTo(92,221);c.lineTo(152,228);c.lineTo(244,205);c.lineTo(315,214);c.lineTo(390,200);c.lineTo(481,224);c.lineTo(580,212);c.lineTo(665,219);c.lineTo(w,205);c.lineTo(w,ground);c.closePath();c.fill();
      c.fillStyle='#B18B61';c.fillRect(0,ground,w,h-ground);c.fillStyle='rgba(234,210,171,.48)';c.fillRect(0,ground,w,3);c.fillStyle='rgba(79,63,46,.25)';c.fillRect(0,ground+25,w,2);
      c.strokeStyle='rgba(81,63,45,.24)';c.lineWidth=2;for(let x=-(frame*speed%72);x<w;x+=72){c.beginPath();c.moveTo(x,ground+16);c.lineTo(x+26,ground+16);c.stroke();}
      c.fillStyle='rgba(78,59,41,.28)';for(let i=0;i<18;i++){const x=(i*83-frame*speed*.42+1000)%1000-70,yy=ground+31+(i%3)*15;c.beginPath();c.ellipse(x,yy,5+(i%3)*2,2,0,0,Math.PI*2);c.fill();}
      for(let i=0;i<7;i++){const x=(i*154-frame*speed*.18+950)%950-60,yy=ground-5+(i%2)*7;c.strokeStyle='#526B5D';c.lineWidth=4;c.beginPath();c.moveTo(x,yy);c.lineTo(x,yy-17);c.moveTo(x,yy-8);c.lineTo(x-8,yy-15);c.moveTo(x,yy-11);c.lineTo(x+9,yy-19);c.stroke();}
      for(const o of obstacles){
        if(o.type==='cactus'){
          c.save();c.translate(o.x,o.y);c.shadowColor='rgba(13,37,31,.22)';c.shadowBlur=5;c.fillStyle='#527A66';
          c.beginPath();c.moveTo(7,o.height);c.lineTo(7,12);c.quadraticCurveTo(7,2,16,2);c.quadraticCurveTo(26,2,26,12);c.lineTo(26,o.height);c.closePath();c.fill();
          c.beginPath();c.moveTo(9,o.height*.55);c.lineTo(0,o.height*.55);c.lineTo(0,o.height*.34);c.quadraticCurveTo(0,o.height*.27,8,o.height*.27);c.lineTo(8,o.height*.4);c.lineTo(13,o.height*.4);c.fill();
          c.beginPath();c.moveTo(24,o.height*.7);c.lineTo(35,o.height*.7);c.lineTo(35,o.height*.47);c.quadraticCurveTo(35,o.height*.39,27,o.height*.39);c.lineTo(27,o.height*.53);c.lineTo(24,o.height*.53);c.fill();
          c.strokeStyle='rgba(235,239,216,.42)';c.lineWidth=2;c.beginPath();c.moveTo(13,9);c.lineTo(13,o.height-7);c.stroke();c.restore();
        } else {
          c.save();c.translate(o.x,o.y);c.fillStyle='#3C4D4A';c.beginPath();c.moveTo(0,13);c.quadraticCurveTo(12,-1,27,8);c.lineTo(44,5);c.lineTo(37,16);c.lineTo(22,19);c.closePath();c.fill();
          const wing=Math.sin(frame*.55)*8;c.fillStyle='#D7C3A3';c.beginPath();c.moveTo(14,12);c.quadraticCurveTo(18,-8-wing,34,5);c.lineTo(25,16);c.fill();c.restore();
        }
      }
      drawDino();
      if(!g.started){c.fillStyle='#F4E8D2';c.font='800 17px Manrope';c.textAlign='center';c.fillText('PRESS START · SPACE TO RUN / JUMP',w/2,130);}c.textAlign='left';
    }
g.reset=reset;g.step=step;g.draw=draw;g.onKey=e=>{const k=e.key.toLowerCase();if([' ','arrowup','w'].includes(k)){jump();return true;}if(['arrowdown','s'].includes(k)){setDuck(true);return true;}return false;};
    gameAuxKeyListener=e=>{if(['ArrowDown','s','S'].includes(e.key))setDuck(false);};window.addEventListener('keyup',gameAuxKeyListener);
    stageControlButtons(g,canvas,jump,'JUMP');const duckBtn=document.createElement('button');duckBtn.type='button';duckBtn.className='btn btn-secondary small';duckBtn.textContent='DUCK';duckBtn.addEventListener('pointerdown',()=>setDuck(true));duckBtn.addEventListener('pointerup',()=>setDuck(false));duckBtn.addEventListener('pointerleave',()=>setDuck(false));canvas.closest('.arcade-shell').querySelector('.arcade-toolbar').insertBefore(duckBtn,canvas.closest('.arcade-shell').querySelector('[data-arcade-control="pause"]'));
  }
  function buildVenomTrail(g){
    const {ctx:c,canvas}=g,n=21,t=20;let snake,dir,next,food,fruits=0,bonusFood=null;
    const randomFood=()=>{let p;do{p={x:Math.floor(Math.random()*n),y:Math.floor(Math.random()*n)};}while(snake.some(s=>s.x===p.x&&s.y===p.y));return p;};
    function reset(){snake=[{x:8,y:10},{x:7,y:10},{x:6,y:10}];dir={x:1,y:0};next={...dir};food=randomFood();bonusFood=null;fruits=0;g.setScore(0);}
    function setDir(d){if(d.x!==-dir.x||d.y!==-dir.y)next=d;}
    function step(){dir=next;const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};if(head.x<0||head.y<0||head.x>=n||head.y>=n||snake.some(p=>p.x===head.x&&p.y===head.y)){g.end('The trail collided with itself or the grid.');return;}snake.unshift(head);if(head.x===food.x&&head.y===food.y){fruits++;g.setScore(g.score+10);food=randomFood();if(fruits%4===0)bonusFood={...randomFood(),ttl:40};arcadeTone(720,.06);}else if(bonusFood&&head.x===bonusFood.x&&head.y===bonusFood.y){g.setScore(g.score+30);bonusFood=null;arcadeTone(1040,.12);}else snake.pop();if(bonusFood&&--bonusFood.ttl<=0)bonusFood=null;}
    function draw(){const grad=c.createLinearGradient(0,0,canvas.width,canvas.height);grad.addColorStop(0,'#102b36');grad.addColorStop(1,'#071a28');c.fillStyle=grad;c.fillRect(0,0,canvas.width,canvas.height);c.strokeStyle='rgba(200,220,215,.08)';c.lineWidth=1;for(let x=0;x<=canvas.width;x+=t){c.beginPath();c.moveTo(x,0);c.lineTo(x,canvas.height);c.stroke();c.beginPath();c.moveTo(0,x);c.lineTo(canvas.width,x);c.stroke();}
      c.save();c.shadowColor='#e4c58b';c.shadowBlur=20;c.fillStyle='#f0d59c';c.beginPath();c.arc(food.x*t+t/2,food.y*t+t/2,7+Math.sin(Date.now()/120)*1.5,0,Math.PI*2);c.fill();c.strokeStyle='#fff5df';c.lineWidth=2;c.stroke();c.restore();if(bonusFood){c.save();c.shadowColor='#c9879c';c.shadowBlur=22;c.fillStyle='#d59aae';c.beginPath();c.arc(bonusFood.x*t+t/2,bonusFood.y*t+t/2,8+Math.sin(Date.now()/90)*2,0,Math.PI*2);c.fill();c.strokeStyle='#fff0f4';c.lineWidth=2;c.stroke();c.restore();}
      snake.forEach((p,i)=>{c.save();c.shadowColor=i?'rgba(174,200,197,.55)':'#d6a0b2';c.shadowBlur=i?5:16;const gr=c.createLinearGradient(p.x*t,p.y*t,p.x*t+t,p.y*t+t);gr.addColorStop(0,i?'#a8bfbb':'#f4dfbd');gr.addColorStop(1,i?'#4d7377':'#bd7890');c.fillStyle=gr;c.beginPath();c.roundRect(p.x*t+1,p.y*t+1,t-2,t-2,6);c.fill();if(i===0){c.shadowBlur=0;c.fillStyle='#15283a';c.beginPath();c.arc(p.x*t+7,p.y*t+7,1.8,0,Math.PI*2);c.arc(p.x*t+14,p.y*t+7,1.8,0,Math.PI*2);c.fill();}c.restore();});c.fillStyle='rgba(239,232,216,.72)';c.font='700 10px "DM Mono"';c.fillText(`FRUIT ${fruits}`,9,13);}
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
    function drawBlock(x,y,type,size=cell){const base=colors[type]||'#d7bd86';c.save();c.shadowColor=base;c.shadowBlur=size>20?8:3;const gr=c.createLinearGradient(x,y,x+size,y+size);gr.addColorStop(0,'#f7ecd5');gr.addColorStop(.2,base);gr.addColorStop(1,'#33465c');c.fillStyle=gr;c.beginPath();c.roundRect(x+1.2,y+1.2,size-2.4,size-2.4,Math.max(3,size*.16));c.fill();c.shadowBlur=0;c.strokeStyle='rgba(255,250,230,.65)';c.lineWidth=Math.max(1,size*.045);c.beginPath();c.moveTo(x+5,y+4);c.lineTo(x+size-5,y+4);c.lineTo(x+size-4,y+size-5);c.stroke();c.fillStyle='rgba(255,255,255,.16)';c.fillRect(x+4,y+4,size-8,Math.max(2,size*.12));c.restore();}
    function draw(){const bg=c.createLinearGradient(0,0,canvas.width,canvas.height);bg.addColorStop(0,'#101f32');bg.addColorStop(1,'#1d3048');c.fillStyle=bg;c.fillRect(0,0,canvas.width,canvas.height);c.fillStyle='#1b3048';c.strokeStyle='rgba(217,190,136,.34)';c.lineWidth=2;c.beginPath();c.roundRect(ox-7,oy-7,cols*cell+14,rows*cell+14,10);c.fill();c.stroke();for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){c.fillStyle='rgba(239,232,216,.025)';c.fillRect(ox+x*cell,oy+y*cell,cell,cell);c.strokeStyle='rgba(211,182,109,.12)';c.strokeRect(ox+x*cell,oy+y*cell,cell,cell);if(board[y][x])drawBlock(ox+x*cell,oy+y*cell,board[y][x]);}
      if(current){let ghostY=current.y;while(!collide(current,current.x,ghostY+1))ghostY++;for(let y=0;y<current.matrix.length;y++)for(let x=0;x<current.matrix[y].length;x++)if(current.matrix[y][x]){c.save();c.globalAlpha=.28;drawBlock(ox+(current.x+x)*cell,oy+(ghostY+y)*cell,current.type);c.restore();}for(let y=0;y<current.matrix.length;y++)for(let x=0;x<current.matrix[y].length;x++)if(current.matrix[y][x])drawBlock(ox+(current.x+x)*cell,oy+(current.y+y)*cell,current.type);}
      c.fillStyle='#f1e5cd';c.font='800 13px Manrope';c.fillText('NEXT PIECE',310,36);c.fillStyle='rgba(239,232,216,.07)';c.beginPath();c.roundRect(302,44,142,82,9);c.fill();preview(nextPiece,310,54);c.fillStyle='#f1e5cd';c.fillText('HOLD',310,164);c.fillStyle='rgba(239,232,216,.07)';c.beginPath();c.roundRect(302,172,142,75,9);c.fill();if(hold)preview({type:hold,matrix:shapes[hold]},310,182);c.fillStyle='#d5b66e';c.font='800 12px "DM Mono"';c.fillText(`LINES  ${lines}`,310,292);c.fillText(`LEVEL  ${level}`,310,316);c.fillText(`SCORE  ${g.score}`,310,340);c.fillStyle='#bd91a0';c.font='800 10px "DM Mono"';c.fillText('CLEAR 10 LINES TO LEVEL UP',310,382);}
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
    function draw(){const mazeBg=c.createLinearGradient(0,0,w,h);mazeBg.addColorStop(0,'#101e2f');mazeBg.addColorStop(1,'#1c3047');c.fillStyle=mazeBg;c.fillRect(0,0,w,h);for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(walls[y][x]){c.fillStyle='#213a53';c.fillRect(x*t,y*t,t,t);c.strokeStyle='rgba(203,188,157,.52)';c.lineWidth=1.2;c.strokeRect(x*t+2,y*t+2,t-4,t-4);c.fillStyle='rgba(255,246,226,.06)';c.fillRect(x*t+4,y*t+4,t-8,3);}else if(pellets.has(`${x},${y}`)){c.fillStyle=power.has(`${x},${y}`)?'#f1d28d':'#e8e0ca';c.beginPath();const r=power.has(`${x},${y}`)?4.6:1.8;c.arc(x*t+t/2,y*t+t/2,r,0,Math.PI*2);c.fill();}}
      // Ghost-house outline and lives counter.
      c.strokeStyle='rgba(214,182,109,.55)';c.strokeRect(8*t+2,8*t+2,5*t-4,5*t-4);ghosts.forEach((gh,i)=>{const x=gh.x*t+t/2,y=gh.y*t+t/2;c.save();c.fillStyle=powerTicks>0?'#6c8aa2':gh.color;c.beginPath();c.arc(x,y-2,8,Math.PI,0);c.lineTo(x+8,y+7);c.lineTo(x+4,y+4);c.lineTo(x,y+8);c.lineTo(x-4,y+4);c.lineTo(x-8,y+7);c.closePath();c.fill();c.fillStyle='#f7f0df';c.beginPath();c.arc(x-3,y-3,2.5,0,Math.PI*2);c.arc(x+3,y-3,2.5,0,Math.PI*2);c.fill();c.fillStyle='#172b3c';c.beginPath();c.arc(x-3,y-3,1,0,Math.PI*2);c.arc(x+3,y-3,1,0,Math.PI*2);c.fill();c.restore();});
      const px=player.x*t+t/2,py=player.y*t+t/2;c.save();c.fillStyle='#ead2a0';c.shadowColor='#d6b778';c.shadowBlur=11;const angle=player.dir===dirs.left?Math.PI:player.dir===dirs.up?-Math.PI/2:player.dir===dirs.down?Math.PI/2:0;const mouth=.18+.16*Math.abs(Math.sin(steps*.6));c.beginPath();c.moveTo(px,py);c.arc(px,py,8,angle+mouth,angle+Math.PI*2-mouth);c.closePath();c.fill();c.restore();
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
  function renderSettings(){
    const pref=readPreferences(),focus=getFocusPreferences();
    content.innerHTML=heading('PREFERENCES','Settings','Fine-tune the workspace, timer and account session.')+
      `<div class="settings-layout grid two"><section class="card">${cardHead('WORKSPACE APPEARANCE','PERSONAL')}<div class="grid"><label class="field"><span>WORKSPACE THEME</span><select id="setting-theme" class="control"><option value="light" ${pref.theme!=='dark'&&pref.theme!=='beige'?'selected':''}>Light theme · Navy & Beige</option><option value="dark" ${pref.theme==='dark'||pref.theme==='beige'?'selected':''}>Dark theme · Navy & Beige</option></select></label><label class="field"><span>ACCENT COLOUR</span><select id="setting-accent" class="control"><option value="#C9879C" ${(pref.accentColor||'#C9879C')==='#C9879C'?'selected':''}>Cherry blossom</option><option value="#C4A36A" ${pref.accentColor==='#C4A36A'?'selected':''}>Muted gold</option><option value="#7F9FBA" ${pref.accentColor==='#7F9FBA'?'selected':''}>Steel blue</option><option value="#83A891" ${pref.accentColor==='#83A891'?'selected':''}>Sage green</option></select></label></div></section>
      <section class="card">${cardHead('FOCUS PREFERENCES','TIME & ATTENTION')}<div class="grid"><label class="field"><span>FOCUS SESSION · MINUTES</span><input id="setting-focus" class="control" type="number" min="5" max="120" step="5" value="${focus.focusMinutes}"></label><label class="field"><span>BREAK · MINUTES</span><input id="setting-break" class="control" type="number" min="1" max="30" value="${focus.breakMinutes}"></label><label class="field"><span>WHEN YOU LEAVE A FOCUS SESSION</span><select id="setting-distraction" class="control"><option value="ask" ${focus.distractionBehavior==='ask'?'selected':''}>Ask whether to pause</option><option value="pause" ${focus.distractionBehavior==='pause'?'selected':''}>Pause automatically</option><option value="continue" ${focus.distractionBehavior==='continue'?'selected':''}>Keep timer running</option></select></label><label class="field"><span>TIME FORMAT</span><select id="setting-time" class="control"><option value="24" ${(pref.timeFormat||'24')==='24'?'selected':''}>24-hour</option><option value="12" ${pref.timeFormat==='12'?'selected':''}>12-hour</option></select></label></div><button class="btn btn-primary" data-action="save-settings" style="margin-top:14px">Save preferences</button><p class="tiny muted" style="margin-top:9px">A focus block contains three focus sessions with two configurable breaks. Changes apply to the next block.</p></section>
      <section class="card">${cardHead('CHANGE PASSWORD','ACCOUNT SECURITY')}<form id="password-change-form"><label class="field"><span>CURRENT PASSWORD</span><input id="password-current" class="control" type="password" autocomplete="current-password" required></label><label class="field"><span>NEW PASSWORD</span><input id="password-new" class="control" type="password" autocomplete="new-password" minlength="12" required></label><label class="field"><span>CONFIRM NEW PASSWORD</span><input id="password-confirm" class="control" type="password" autocomplete="new-password" minlength="12" required></label><button class="btn btn-primary" type="submit">Update password</button></form><p class="tiny muted">Use a unique password of at least 12 characters. Do not share it with anyone.</p></section>
      <section class="card dark">${cardHead('ACCOUNT & PRIVACY','IMPORTANT')}<b>${esc(profile.display_name)}</b><p class="muted-text">${esc(profile.role)} · ${esc(profile.class_name||'No class assigned')}</p><p class="tiny muted">ASTRA uses private profile and album storage, authenticated accounts and row-level database permissions. Never share your password or upload sensitive personal information to a school workspace.</p><button class="btn btn-quiet" data-action="logout">Sign out of ASTRA</button></section>
      <section class="card dark">${cardHead('ABOUT ASTRA NØVA','WEB EDITION')}<div class="row" style="display:flex;gap:15px;align-items:center"><img src="ASTRA_logo_gold_transparent.png" alt="ASTRA NØVA emblem" style="width:76px;height:76px;object-fit:contain;max-width:100%"><div><b>ASTRA NØVA · MK–III WEB</b><div class="muted-text">Student Performance & Productivity System</div><div class="tiny muted">The browser workspace connects to your existing ASTRA Supabase project.</div></div></div></section></div>`;
  }


  function openPeriodicTable(){
    const modal=$('#modal-root');
    modal.innerHTML=`<div class="periodic-overlay" data-action="periodic-close"><section class="periodic-modal" role="dialog" aria-modal="true" aria-labelledby="periodic-title" data-periodic-dialog><div class="card-head"><div><div class="eyebrow">CHEMISTRY REFERENCE</div><h2 id="periodic-title">Periodic Table · All 118 Elements</h2></div><button type="button" class="periodic-close" data-action="periodic-close" aria-label="Close periodic table">×</button></div><p class="muted-text">Select an element to inspect its atomic number, symbol, name and approximate atomic mass. Elements 1–30 also show common school-level valency.</p><div class="periodic-grid full-periodic-grid">${PERIODIC_POSITIONS.map(([z,row,col])=>{const el=PERIODIC_ELEMENTS[z-1];return `<button class="periodic-element" style="grid-column:${col};grid-row:${row}" data-action="periodic-element" data-z="${z}" title="${el.name}"><small>${z}</small><b>${el.symbol}</b><span>${el.name}</span></button>`;}).join('')}</div><div class="periodic-detail" id="periodic-detail">Choose an element above.</div><p class="tiny muted">Atomic masses are approximate display values; consult your prescribed textbook where its rounded values differ.</p></section></div>`;
  }
  // Main event delegation keeps the UI manageable without inline JavaScript handlers.
  window.addEventListener('popstate',async()=>{if(!profile&&!isDemo)return;const route=readAstraRoute();restoreAstraVaultRoute(route);if(route.page==='formulas'&&route.subject)activeVaultSubject=route.subject;await go(route.page,true);});
  document.addEventListener('click',async e=>{
    const groupSummary=e.target.closest('.nav-group > summary');
    if(groupSummary){
      e.preventDefault();
      const group=groupSummary.parentElement.dataset.group;
      const landing={HOME:'dashboard',ACADEMICS:'academics',CALENDAR:'calendar',ANNOUNCEMENTS:'announcements','TIME CENTER':'time',FUN:'games',ARCADE:'games'};
      if(landing[group]){await go(landing[group]);return;}
    }
    const pageBtn=e.target.closest('[data-page]');if(pageBtn){e.preventDefault();await go(pageBtn.dataset.page);return;}
    const machineTab=e.target.closest('[data-machine-tab]');if(machineTab){const lab=machineTab.closest('[data-simple-machine-lab]');setSimpleMachine(lab,machineTab.dataset.machineTab);return;}
    const action=e.target.closest('[data-action]');if(!action)return;const a=action.dataset.action;
    try{
      if(a==='vault-subject'){activeVaultSubject=action.dataset.subject||'Mathematics';activeVaultSearchTerm='';if(window.ASTRA_VAULT_STUDY_CONTENT)window.ASTRA_VAULT_STUDY_CONTENT.cellDetailPage=null;const u=new URL(window.location.href);u.searchParams.set('subject',activeVaultSubject);history.pushState({astraNava:true,page:'formulas',subject:activeVaultSubject},'',`${u.pathname}${u.search}${u.hash}`);await renderFormulas();}
      else if(a==='vault-grade'){activeVaultGrade=action.dataset.grade||'All';await renderFormulas();}
      else if(a==='open-vault-subject'){activeVaultSubject=action.dataset.subject||'Mathematics';activeVaultGrade='All';activeVaultSearchTerm='';if(window.ASTRA_VAULT_STUDY_CONTENT)window.ASTRA_VAULT_STUDY_CONTENT.cellDetailPage=null;await go('formulas');}
      else if(a==='back-to-vault'){if(window.ASTRA_VAULT_STUDY_CONTENT)window.ASTRA_VAULT_STUDY_CONTENT.cellDetailPage=null;writeAstraRoute('formulas');await renderFormulas();}
      else if(a==='open-cell-atlas'){const type=action.dataset.cellType||'plant';window.ASTRA_VAULT_STUDY_CONTENT.cellDetailPage={type:'atlas',cellType:type};writeAstraRoute('formulas',{cellType:type});renderCellAtlasPage(type);}
      else if(a==='back-cell-atlas'){const type=action.dataset.cellType||activeCellType;window.ASTRA_VAULT_STUDY_CONTENT.cellDetailPage={type:'atlas',cellType:type};writeAstraRoute('formulas',{cellType:type});renderCellAtlasPage(type);}
      else if(a==='open-organelle-modal'){openCellOrganelleModal(action.dataset.organelle,action.dataset.cellType||activeCellType);}
      else if(a==='cell-organelle-step'){openCellOrganelleModal(action.dataset.organelle,action.dataset.cellType||activeCellType);}
      else if(a==='close-cell-organelle-modal'){if(e.target.closest('[data-cell-organelle-dialog]')&&!e.target.closest('button'))return;$('#modal-root').innerHTML='';}
      else if(a==='open-organelle'){const key=action.dataset.organelle,type=action.dataset.cellType||activeCellType;window.ASTRA_VAULT_STUDY_CONTENT.cellDetailPage={type:'organelle',key,cellType:type};writeAstraRoute('formulas',{cellType:type,organelle:key});renderOrganellePage(key,type);}
      else if(a==='select-cycle-step'){const list=window.ASTRA_VAULT_STUDY_CONTENT?.cycles?.[action.dataset.cycleType]||[],step=list.find(x=>x.key===action.dataset.cycleKey);if(step){const root=$('#modal-root');root.innerHTML=`<div class="modal-backdrop cycle-process-backdrop" data-action="close-cycle-dialog"><section class="modal-card cycle-process-dialog" role="dialog" aria-modal="true" aria-labelledby="cycle-process-title" data-cycle-dialog><div class="cycle-process-dialog-head"><span class="eyebrow">BIOLOGY · ${esc(String(action.dataset.cycleType||'').toUpperCase())} CYCLE</span><button type="button" class="btn btn-quiet small" data-action="close-cycle-dialog" aria-label="Close process explanation">×</button></div><h2 id="cycle-process-title">${esc(step.label)}</h2><p>${esc(step.detail)}</p><div class="cycle-process-note">Use the numbered diagram markers to explore the other processes in this cycle.</div><button class="btn btn-primary" data-action="close-cycle-dialog">BACK TO CYCLE</button></section></div>`;}}
      else if(a==='close-cycle-dialog'){if(e.target.closest('[data-cycle-dialog]')&&!e.target.closest('button'))return;$('#modal-root').innerHTML='';}
      else if(a==='expand-formula-card'){if(e.target.closest('summary'))return;const card=action.closest('.formula-card'),main=card?.querySelector('.formula-card-main');if(main){const expandedMain=main.cloneNode(true);const geometry=expandedMain.querySelector('.geo-disclosure');if(geometry){geometry.open=true;const summary=geometry.querySelector('summary');if(summary)summary.textContent='GEOMETRIC REPRESENTATION';}const root=$('#modal-root');root.innerHTML=`<div class="modal-backdrop formula-expand-backdrop" data-action="close-formula-expanded"><section class="modal-card formula-expanded-dialog" role="dialog" aria-modal="true" aria-label="Expanded formula reference" data-formula-expanded><div class="formula-expanded-head"><span class="eyebrow">ASTRA · FORMULA + GEOMETRIC MODEL</span><button type="button" class="btn btn-quiet" data-action="close-formula-expanded">RETURN ↙</button></div>${expandedMain.outerHTML}</section></div>`;}}
      else if(a==='close-formula-expanded'){if(e.target.closest('[data-formula-expanded]')&&!e.target.closest('button'))return;$('#modal-root').innerHTML='';}
      else if(a==='jump-cycle-guide'){const target=$(`#cycle-guide-${CSS.escape(action.dataset.cycleKey||'')}`);if(target){target.open=true;target.scrollIntoView({behavior:'smooth',block:'start'});}}
      else if(a==='select-geo-part'){const panel=action.closest('.geo-panel')?.querySelector('.geo-selected-explanation');if(panel){panel.innerHTML=`<b>${esc(action.dataset.geoLabel||'Selected component')}</b><p>${esc(action.dataset.geoDescription||'This component contributes to the displayed model.')}</p>`;$$('.geo-part',action.closest('.geo-panel')).forEach(n=>n.classList.toggle('active',n===action));}}
      else if(a==='select-atomic-model'){const panel=action.closest('.atomic-model-interactive')?.querySelector('.atomic-explanation');if(panel){panel.innerHTML=`<b>${esc(action.dataset.modelLabel||'Atomic model')}</b><p>${esc(action.dataset.modelDescription||'Select the model to read about it.')}</p>`;$$('.atomic-model-part',action.closest('.atomic-model-interactive')).forEach(n=>n.classList.toggle('active',n===action));}}
      else if(a==='periodic-open')openPeriodicTable();
      else if(a==='periodic-close'){if(e.target.closest('[data-periodic-dialog]')&&!e.target.closest('.periodic-close'))return;$('#modal-root').innerHTML='';}
      else if(a==='periodic-element'){const z=Number(action.dataset.z),el=PERIODIC_ELEMENTS[z-1],school=ELEMENTS_1_30.find(x=>x.z===z);if(el)$('#periodic-detail').innerHTML=`<b>${el.z} · ${el.name} (${el.symbol})</b><span>Atomic mass: ${el.mass} u</span>${school?`<span>Common valency: ${school.valency}</span>`:''}`;}
      else if(a==='retry-geometry'){await renderGeometryPage();}
      else if(a==='retry-formula-calculator'){await renderFormulaCalculatorsPage();}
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
      else if(a==='focus-long'){focusBlock={elapsed:0,breaks:0,completed:false,target:getFocusPreferences().focusMinutes*3*60};persistFocusBlock();startFocus('focus');}
      else if(a==='stopwatch-toggle'){if(stopwatchState.running){stopwatchState.elapsed+=Date.now()-stopwatchState.startedAt;stopwatchState.running=false;}else{stopwatchState.startedAt=Date.now();stopwatchState.running=true;}if(page==='time')renderTimeCentre();}
      else if(a==='stopwatch-reset'){stopwatchState={running:false,startedAt:0,elapsed:0,interval:null};if(page==='time')renderTimeCentre();}
      else if(a==='alarm-clear'){alarmState={time:'',fired:false,label:'ASTRA reminder'};persistAlarm();toast('Alarm cleared.');renderTimeCentre();}
      else if(a==='calendar-view'){calView=['month','week','day'].includes(action.dataset.view)?action.dataset.view:'month';calCursor=new Date(`${selectedCalDate}T12:00:00`);await renderCalendar();}
      else if(a==='calendar-today'){selectedCalDate=isoToday();calCursor=new Date(`${selectedCalDate}T12:00:00`);await renderCalendar();}
      else if(a==='calendar-prev'){if(calView==='month')calCursor=new Date(calCursor.getFullYear(),calCursor.getMonth()-1,1);else{const d=new Date(`${selectedCalDate}T12:00:00`);d.setDate(d.getDate()-(calView==='week'?7:1));selectedCalDate=d.toISOString().slice(0,10);calCursor=new Date(d.getFullYear(),d.getMonth(),1);}await renderCalendar();}
      else if(a==='calendar-next'){if(calView==='month')calCursor=new Date(calCursor.getFullYear(),calCursor.getMonth()+1,1);else{const d=new Date(`${selectedCalDate}T12:00:00`);d.setDate(d.getDate()+(calView==='week'?7:1));selectedCalDate=d.toISOString().slice(0,10);calCursor=new Date(d.getFullYear(),d.getMonth(),1);}await renderCalendar();}
      else if(a==='select-date'){selectedCalDate=action.dataset.date;calCursor=new Date(`${selectedCalDate}T12:00:00`);await renderCalendar();}
      else if(a==='select-world-city'){selectedWorldCity=action.dataset.city||'Bengaluru';$$('.world-map-pin').forEach(n=>n.classList.toggle('active',n.dataset.city===selectedWorldCity));$$('.world-city-select').forEach(n=>n.classList.toggle('active',n.dataset.city===selectedWorldCity));updateWorldClocks();const city=WORLD_CITIES.find(c=>c.name===selectedWorldCity);const panel=$('#world-selected-city');if(panel&&city)panel.innerHTML=`<span class="eyebrow">SELECTED TIME ZONE</span><h3>${esc(city.name)}</h3><p>${esc(city.country)} · ${esc(city.zone)}</p><strong>${formatWorldTime(city.zone,true)}</strong><small>${formatWorldDate(city.zone)}</small>`;}
      else if(a==='retry-connection'){if(!navigator.onLine)throw Error('The device is still offline. Your open form contents have not been cleared.');if(isDemo){networkRecoveryPending=false;updateNetworkStatus();toast('Local preview is available.');return;}const {error}=await sb.from('profiles').select('id').eq('id',currentId()).maybeSingle();if(error)throw error;networkRecoveryPending=false;updateNetworkStatus();toast('Connection verified. Your current page has been kept open.');}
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
      else if(a==='return-page'){if(history.state?.astraNava)history.back();else{const previous=pageTrail.pop()||'dashboard';await go(previous,false);}}
      else if(a==='message-member'){currentDmId=action.dataset.id;await go('messages');}
      else if(a==='launch-game'){if(page!=='games')await go('games');launchGame(action.dataset.game);}
      else if(a==='save-note'){const title='ASTRA SCRIPT',body=$('#note-body').value;try{const rows=await selectRows('notes',{filters:{user_id:currentId(),title:'ASTRA SCRIPT'},limit:1});if(rows[0])await updateRow('notes',rows[0].id,{title,body});else await insertRow('notes',{user_id:currentId(),title,body});}catch(err){if(!['42P01','PGRST205','42703'].includes(err?.code)&&!/notes.*(not found|does not exist)/i.test(err?.message||''))throw err;localStorage.setItem(notesStorageKey(),body);}$('#note-status').textContent='Saved just now';toast('ASTRA SCRIPT saved.');}
      else if(a==='edit-mark'){const rows=await selectRows('exams',{filters:{id:action.dataset.id},limit:1});const r=rows[0];if(!r)return;const val=prompt(`Marks obtained (out of ${r.max_marks??'—'}):`,r.obtained_marks??'');if(val===null)return;const n=Number(val);if(!Number.isFinite(n)||n<0||(r.max_marks&&n>r.max_marks)){toast('Enter a valid score.','error');return;}await updateRow('exams',r.id,{obtained_marks:n});toast('Exam result updated.');await renderAcademics();}
      else if(a==='vortex-refresh'){renderVortex();toast('VORTEX diagnostics refreshed.');}
      else if(a==='save-settings'){const focusMinutes=Math.max(5,Math.min(120,Number($('#setting-focus').value)||20)),breakMinutes=Math.max(1,Math.min(30,Number($('#setting-break').value)||5));const pref={...readPreferences(),timeFormat:$('#setting-time').value,focusMinutes,breakMinutes,distractionBehavior:$('#setting-distraction').value,theme:$('#setting-theme').value,accentColor:$('#setting-accent').value};localStorage.setItem('astra_preferences',JSON.stringify(pref));applyWorkspaceAppearance();if(!timerState.running){focusBlock={elapsed:0,breaks:0,completed:false,target:focusMinutes*3*60};persistFocusBlock();timerState={...timerState,mode:'focus',duration:focusMinutes*60,remaining:focusMinutes*60,endAt:null,startedAt:null};}toast('Preferences saved. New timer settings apply to the next focus block.');}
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
  document.addEventListener('keydown',async e=>{if(e.key==='Escape'&&$('#modal-root')?.childElementCount){$('#modal-root').innerHTML='';return;}if((e.target?.matches('.geo-part,.cycle-node,.cell-click-part,.atomic-model-part'))&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));return;}if(e.target?.id==='calc-expression'&&e.key==='Enter'){e.preventDefault();await runCalculatorExpression();return;}if(e.target?.id==='group-body'&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();e.target.form?.requestSubmit();}});
  document.addEventListener('change',async e=>{if(e.target.id==='vault-subject-select'){activeVaultSubject=e.target.value;activeVaultSearchTerm='';writeAstraRoute('formulas',{subject:activeVaultSubject});await go('formulas',true);}if(e.target.matches('[data-machine-input]'))drawSimpleMachineLab(e.target.closest('[data-simple-machine-lab]'));if(e.target.id==='identity-religion'){const wrap=$('#identity-religion-custom-wrap');if(wrap)wrap.style.display=e.target.value==='__custom__'?'':'none';}if(e.target.id==='cell-pin-toggle'){const workspace=e.target.closest('.cell-explorer-workspace');workspace?.classList.toggle('hide-cell-pins',!e.target.checked);}if(e.target.id==='profile-photo'){try{await saveProfilePhoto(e.target.files[0]);}catch(err){dataError(err);}}else if(e.target.id==='exam-schedule-csv'){try{await importExamScheduleCsv(e.target.files?.[0]);e.target.value='';}catch(err){dataError(err);}}else if(e.target.id==='group-room-select'){selectedGroupRoom=e.target.value;await renderGroupChat();}else if(e.target.id==='timetable-class-view'){selectedTimetableClass=e.target.value;await renderTimetable();}});
  document.addEventListener('input',e=>{
    if(e.target.id==='group-body')updateGroupMentionSuggestions(e.target);
    if(e.target.matches('[data-machine-input]'))drawSimpleMachineLab(e.target.closest('[data-simple-machine-lab]'));
    if(e.target.id==='formula-search'){activeVaultSearchTerm=e.target.value.toLowerCase().trim();if(activeVaultSubject==='Geometry'){const q=activeVaultSearchTerm;$$('.geometry-shape-card',content).forEach(card=>card.hidden=Boolean(q&&!`${card.dataset.geometryName||''} ${card.dataset.formulaOne||''} ${card.dataset.formulaTwo||''} ${card.querySelector('.geometry-shape-description')?.textContent||''}`.toLowerCase().includes(q)));$$('.geometry-category-widget',content).forEach(section=>section.hidden=!section.querySelector('.geometry-shape-card:not([hidden])'));}else getFormulaLibrary().then(rows=>{const list=$('#formula-list');if(list&&list.isConnected){list.innerHTML=formulaListHtml(rows,activeVaultSubject);$$('.simple-machine-lab',list).forEach(lab=>setSimpleMachine(lab,'lever'));}});}
    if(e.target.id==='cell-organelle-search'){const q=e.target.value.toLowerCase().trim();$$('.cell-explorer-item').forEach(item=>item.hidden=Boolean(q&&!item.textContent.toLowerCase().includes(q)));}
    if(e.target.id==='people-search'){const q=e.target.value.toLowerCase();const box=$('#people-search-results');if(box)getDirectory().then(people=>{if(!box.isConnected)return;const hits=people.filter(p=>canDirectMessage(p)&&(p.display_name||'').toLowerCase().includes(q));box.innerHTML=hits.map(p=>`<button type="button" class="chat-person" data-action="select-dm" data-id="${p.id}"><span class="chat-person-detail"><b>${esc(p.display_name)}</b></span></button>`).join('')||'<div class="tiny muted">No matching people.</div>';});}
  });
  document.addEventListener('click',async e=>{
    const k=e.target.closest('[data-key]');if(k){const inp=$('#calc-expression');if(!inp)return;const key=k.dataset.key;if(key==='AC')inp.value='';else if(key==='⌫')inp.value=inp.value.slice(0,-1);else if(key==='='){await runCalculatorExpression();return;}else{const insertion=key==='pi'?'pi':key==='e'?'e':key;const start=inp.selectionStart??inp.value.length,end=inp.selectionEnd??inp.value.length;inp.value=inp.value.slice(0,start)+insertion+inp.value.slice(end);const cursor=start+insertion.length;inp.setSelectionRange(cursor,cursor);}inp.focus();}
    const use=e.target.closest('[data-action="calc-use"]');if(use){$('#calc-expression').value=use.dataset.value;$('#calc-expression').focus();}
  });

  document.addEventListener('pointerover',e=>{
    const part=e.target?.closest?.('.geo-part');if(!part)return;
    const panel=part.closest('.geo-panel')?.querySelector('.geo-selected-explanation');if(!panel)return;
    const title=part.querySelector('title')?.textContent?.trim();
    const description=part.dataset.geoDescription||title||'This region is one component of the mathematical model.';
    const label=part.dataset.geoLabel||part.querySelector('text')?.textContent?.trim()||'Diagram component';
    panel.innerHTML=`<b>${esc(label)}</b><p>${esc(description)}</p>`;
  });
  document.addEventListener('focusin',e=>{
    const part=e.target?.closest?.('.geo-part');if(!part)return;
    const panel=part.closest('.geo-panel')?.querySelector('.geo-selected-explanation');if(!panel)return;
    const description=part.dataset.geoDescription||part.querySelector('title')?.textContent?.trim()||'This region is one component of the mathematical model.';
    const label=part.dataset.geoLabel||part.querySelector('text')?.textContent?.trim()||'Diagram component';
    panel.innerHTML=`<b>${esc(label)}</b><p>${esc(description)}</p>`;
  });

  document.addEventListener('visibilitychange',()=>{if(document.hidden&&timerState.mode==='focus'&&timerState.running){const behaviour=getFocusPreferences().distractionBehavior;if(behaviour!=='continue'){pauseFocusTimer('Focus timer paused because ASTRA was left in the background.');pendingFocusPauseNotice=behaviour==='ask';}}else if(!document.hidden&&pendingFocusPauseNotice){pendingFocusPauseNotice=false;const resume=window.confirm('Your focus timer was paused when you left ASTRA. Resume the session now?');if(resume){toggleFocus();toast('Focus session resumed.');}else toast('Your focus timer remains paused.');}});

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
