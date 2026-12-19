/* ASTRA NØVA · additional curriculum references and visual study topics · 2026–27
   Grades 7–8 are foundation references mapped to NCERT learning. Grade 9–10 topics
   follow the current CBSE Secondary Curriculum 2026–27; Grade 11 follows the
   current CBSE Senior Secondary subject curricula. School sequencing may differ. */
(() => {
  const vault = window.ASTRA_VAULT_STUDY_CONTENT;
  if (!vault) return;

  const formulas = [
    // MATHEMATICS · measurement, plane geometry, circles and 3-D figures
    {title:'Area of an equilateral triangle',expression:'A = (√3/4)a²',category:'Mathematics',gradeBand:['9','10','11'],geoKey:'shape-equilateral-triangle',explanation:'For side a, the altitude is √3a/2. Substitute it into A = ½ × base × height.'},
    {title:'Height of an equilateral triangle',expression:'h = (√3/2)a',category:'Mathematics',gradeBand:['9','10','11'],geoKey:'shape-equilateral-triangle',explanation:'The altitude bisects the base and creates a 30°–60°–90° right triangle.'},
    {title:'Area of a circular segment',expression:'Asegment = (θ/360°)πr² − ½r² sin θ',category:'Mathematics',gradeBand:['9','10'],geoKey:'shape-segment',explanation:'For a central angle θ in degrees, subtract the isosceles triangle area from the sector area.'},
    {title:'Arc length from radians',expression:'s = rθ',category:'Mathematics',gradeBand:['11'],geoKey:'shape-sector',explanation:'This form uses θ in radians. One full revolution is 2π radians and has arc length 2πr.'},
    {title:'Circle: diameter and radius',expression:'d = 2r',category:'Mathematics',gradeBand:['7–8','9','10'],geoKey:'shape-circle',explanation:'The diameter passes through the centre, so it is made of two radii.'},
    {title:'Cyclic quadrilateral: Brahmagupta area',expression:'A = √[(s−a)(s−b)(s−c)(s−d)]',category:'Mathematics',gradeBand:['9','10'],geoKey:'shape-cyclic-quadrilateral',explanation:'For a cyclic quadrilateral with side lengths a, b, c and d, s = (a+b+c+d)/2. The formula is the cyclic-quadrilateral case of the general area relationship.'},
    {title:'Semi-perimeter of a quadrilateral',expression:'s = (a + b + c + d)/2',category:'Mathematics',gradeBand:['9','10'],geoKey:'shape-cyclic-quadrilateral',explanation:'Add all four side lengths and divide by two. In Brahmagupta’s formula, s is the semi-perimeter.'},
    {title:'Cuboid: lateral surface area',expression:'LSA = 2h(l + b)',category:'Mathematics',gradeBand:['7–8','9','10'],geoKey:'shape-cuboid',explanation:'The four side faces unwrap to two rectangles of dimensions l × h and two of dimensions b × h.'},
    {title:'Cube: space diagonal',expression:'d = a√3',category:'Mathematics',gradeBand:['9','10','11'],geoKey:'shape-cube',explanation:'Apply Pythagoras first to a face diagonal a√2, then to the space diagonal with the remaining edge a.'},
    {title:'Cuboid: space diagonal',expression:'d = √(l² + b² + h²)',category:'Mathematics',gradeBand:['9','10','11'],geoKey:'shape-cuboid',explanation:'Apply the three-dimensional Pythagorean relationship to the three mutually perpendicular edges.'},
    {title:'Cone: relation between height, radius and slant height',expression:'l² = r² + h²',category:'Mathematics',gradeBand:['9','10'],geoKey:'shape-cone',explanation:'The vertical height h, radius r and slant height l form a right triangle in an axial cross-section.'},
    {title:'Circle equation: centre at origin',expression:'x² + y² = r²',category:'Mathematics',gradeBand:['11'],explanation:'Every point on the circle is at distance r from the origin.',geoKey:'shape-coordinate-circle'},
    {title:'Circle equation: centre (h, k)',expression:'(x − h)² + (y − k)² = r²',category:'Mathematics',gradeBand:['11'],explanation:'Use the distance formula from a general point (x, y) to the fixed centre (h, k).',geoKey:'shape-coordinate-circle'},
    {title:'Straight line: point-slope form',expression:'y − y₁ = m(x − x₁)',category:'Mathematics',gradeBand:['11'],explanation:'A line with slope m passing through the point (x₁, y₁).'},
    {title:'Straight line: intercept form',expression:'x/a + y/b = 1',category:'Mathematics',gradeBand:['11'],explanation:'The line crosses the x-axis at a and the y-axis at b, provided both intercepts are non-zero.'},
    {title:'Distance from origin to a point',expression:'OP = √(x² + y²)',category:'Mathematics',gradeBand:['9','10','11'],explanation:'Use the Pythagorean theorem on the horizontal and vertical coordinate changes.'},
    {title:'Radians and degrees',expression:'π radians = 180°',category:'Mathematics',gradeBand:['11'],explanation:'Convert degrees to radians by multiplying by π/180; convert radians to degrees by multiplying by 180/π.'},
    {title:'Trigonometric sum identity: sine',expression:'sin(A + B) = sinA cosB + cosA sinB',category:'Mathematics',gradeBand:['11'],explanation:'A standard angle-addition identity for trigonometric functions.'},
    {title:'Trigonometric difference identity: sine',expression:'sin(A − B) = sinA cosB − cosA sinB',category:'Mathematics',gradeBand:['11'],explanation:'The sine difference identity changes the sign of the second term.'},
    {title:'Trigonometric sum identity: cosine',expression:'cos(A + B) = cosA cosB − sinA sinB',category:'Mathematics',gradeBand:['11'],explanation:'The cosine sum identity has a minus sign between the products.'},
    {title:'Trigonometric difference identity: cosine',expression:'cos(A − B) = cosA cosB + sinA sinB',category:'Mathematics',gradeBand:['11'],explanation:'The cosine difference identity has a plus sign between the products.'},
    {title:'Set cardinality: union of two finite sets',expression:'n(A ∪ B) = n(A) + n(B) − n(A ∩ B)',category:'Mathematics',gradeBand:['11'],explanation:'Subtract the intersection once because it is counted in both n(A) and n(B).'},
    {title:'Geometric mean of two positive numbers',expression:'GM = √(ab)',category:'Mathematics',gradeBand:['11'],explanation:'For two positive values a and b, the geometric mean is the square root of their product.'},
    {title:'Variance of a data set (population form)',expression:'σ² = Σ(x − μ)² / N',category:'Mathematics',gradeBand:['11'],explanation:'Population variance is the mean of squared deviations from the population mean μ.'},
    {title:'Standard deviation (population form)',expression:'σ = √[Σ(x − μ)² / N]',category:'Mathematics',gradeBand:['11'],explanation:'Standard deviation is the positive square root of variance and is expressed in the same units as the data.'},
    {title:'Probability: equally likely outcomes',expression:'P(A) = favourable outcomes / total outcomes',category:'Mathematics',gradeBand:['7–8','9','10','11'],explanation:'This classical form applies when the sample space is finite and all outcomes are equally likely.'},

    // PHYSICS · XI motion, rotation, gravitation, fluids, thermal physics and waves
    {title:'Velocity components of a projectile',expression:'uₓ = u cosθ   ·   uᵧ = u sinθ',category:'Physics',gradeBand:['11'],explanation:'Resolve the launch velocity u into perpendicular horizontal and vertical components.'},
    {title:'Horizontal projectile motion',expression:'x = (u cosθ)t',category:'Physics',gradeBand:['11'],explanation:'If air resistance is neglected, horizontal acceleration is zero and horizontal velocity remains constant.'},
    {title:'Vertical projectile motion',expression:'y = (u sinθ)t − ½gt²',category:'Physics',gradeBand:['11'],explanation:'Taking upward as positive, vertical acceleration is −g. Use signed displacement from the launch point.'},
    {title:'Gravitational potential energy: two masses',expression:'U = −GMm/r',category:'Physics',gradeBand:['11'],explanation:'For two point masses, the zero of gravitational potential energy is conventionally chosen at infinite separation.'},
    {title:'Gravitational potential',expression:'V = −GM/r',category:'Physics',gradeBand:['11'],explanation:'Gravitational potential is potential energy per unit test mass at distance r from a spherical mass M.'},
    {title:'Orbital speed in a circular orbit',expression:'v = √(GM/r)',category:'Physics',gradeBand:['11'],explanation:'For a circular orbit, gravitational attraction supplies the required centripetal force.'},
    {title:'Moment of inertia for discrete particles',expression:'I = Σmᵢrᵢ²',category:'Physics',gradeBand:['11'],explanation:'Add each particle’s mass multiplied by the square of its perpendicular distance from the axis.'},
    {title:'Angular acceleration',expression:'α = Δω/Δt',category:'Physics',gradeBand:['11'],explanation:'Angular acceleration is the rate of change of angular velocity.'},
    {title:'Rotational form of Newton’s second law',expression:'τnet = Iα',category:'Physics',gradeBand:['11'],explanation:'For rotation about a fixed axis with constant moment of inertia, net torque equals I times angular acceleration.'},
    {title:'Angular impulse and angular momentum',expression:'τΔt = ΔL',category:'Physics',gradeBand:['11'],explanation:'The angular impulse delivered by a net torque equals the change in angular momentum.'},
    {title:'Stress',expression:'Stress = F/A',category:'Physics',gradeBand:['11'],explanation:'Normal stress is the perpendicular force divided by cross-sectional area.'},
    {title:'Longitudinal strain',expression:'strain = ΔL/L₀',category:'Physics',gradeBand:['11'],explanation:'Strain is the fractional change in length and has no unit.'},
    {title:'Bulk modulus',expression:'B = −Δp/(ΔV/V)',category:'Physics',gradeBand:['11'],explanation:'Bulk modulus measures resistance to a fractional volume change under pressure. The minus sign indicates compression.'},
    {title:'Shear modulus',expression:'G = shear stress / shear strain',category:'Physics',gradeBand:['11'],explanation:'Shear modulus measures resistance to change in shape.'},
    {title:'Buoyant force (Archimedes’ principle)',expression:'Fᵦ = ρfluid g Vdisplaced',category:'Physics',gradeBand:['8','9','11'],explanation:'The upward buoyant force equals the weight of the displaced fluid.'},
    {title:'Continuity relation for incompressible flow',expression:'A₁v₁ = A₂v₂',category:'Physics',gradeBand:['11'],explanation:'For steady incompressible flow, volume flow rate is constant through a tube.'},
    {title:'Bernoulli equation',expression:'p + ½ρv² + ρgh = constant',category:'Physics',gradeBand:['11'],explanation:'For ideal steady flow along a streamline, pressure, kinetic and gravitational potential energy per unit volume sum to a constant.'},
    {title:'Simple harmonic motion: acceleration',expression:'a = −ω²x',category:'Physics',gradeBand:['11'],explanation:'In SHM, acceleration is proportional to displacement from equilibrium and points towards equilibrium.'},
    {title:'Simple harmonic motion: period and angular frequency',expression:'T = 2π/ω   ·   ω = 2πf',category:'Physics',gradeBand:['11'],explanation:'Period T is the time for one cycle, frequency f is cycles per second, and ω is angular frequency.'},
    {title:'SHM speed at displacement x',expression:'v = ω√(A² − x²)',category:'Physics',gradeBand:['11'],explanation:'For ideal SHM with amplitude A, speed is maximum at equilibrium and zero at either turning point.'},
    {title:'Wave angular frequency and wave number',expression:'ω = 2πf   ·   k = 2π/λ',category:'Physics',gradeBand:['11'],explanation:'Angular frequency describes phase change per second; wave number describes phase change per unit distance.'},
    {title:'RMS speed of an ideal gas molecule',expression:'vᵣₘₛ = √(3RT/M)',category:'Physics',gradeBand:['11'],explanation:'For an ideal gas, M is molar mass in kg mol⁻¹ and T is absolute temperature in kelvin.'},
    {title:'Thermal expansion: area',expression:'ΔA ≈ 2αA₀ΔT',category:'Physics',gradeBand:['11'],explanation:'For small temperature changes in an isotropic solid, the area expansion coefficient is approximately twice the linear coefficient.'},

    // CHEMISTRY · current XI units, with secondary foundation tags where relevant
    {title:'Mole fraction of a component',expression:'xᵢ = nᵢ / Σnⱼ',category:'Chemistry',gradeBand:['11'],explanation:'The mole fraction is the moles of one component divided by total moles; all mole fractions sum to 1.'},
    {title:'Dalton’s law of partial pressures',expression:'Ptotal = ΣPᵢ',category:'Chemistry',gradeBand:['11'],explanation:'For a mixture of non-reacting ideal gases, total pressure equals the sum of their partial pressures.'},
    {title:'Kp and Kc relationship',expression:'Kp = Kc(RT)Δn(g)',category:'Chemistry',gradeBand:['11'],explanation:'For gaseous equilibria, Δn(g) is total gaseous product coefficients minus gaseous reactant coefficients.'},
    {title:'Ionic product of water',expression:'Kw = [H⁺][OH⁻]',category:'Chemistry',gradeBand:['11'],explanation:'At a specified temperature, the product of hydrogen-ion and hydroxide-ion concentrations is constant.'},
    {title:'pH and pOH relationship at 25 °C',expression:'pH + pOH = 14',category:'Chemistry',gradeBand:['10','11'],explanation:'This numerical relation is for dilute aqueous solutions at 25 °C, where Kw = 1.0 × 10⁻¹⁴.'},
    {title:'Hess’s law of constant heat summation',expression:'ΔHoverall = ΣΔHsteps',category:'Chemistry',gradeBand:['11'],explanation:'The enthalpy change depends only on initial and final states, not on the route taken.'},
    {title:'Enthalpy from standard formation enthalpies',expression:'ΔrH° = ΣνΔfH°(products) − ΣνΔfH°(reactants)',category:'Chemistry',gradeBand:['11'],explanation:'Multiply each standard enthalpy of formation by its balanced stoichiometric coefficient.'},
    {title:'Enthalpy change from bond enthalpies',expression:'ΔrH ≈ Σ(bonds broken) − Σ(bonds formed)',category:'Chemistry',gradeBand:['11'],explanation:'Bond breaking absorbs energy; bond formation releases energy. The result is an estimate using mean bond enthalpies.'},
    {title:'Gibbs energy and equilibrium',expression:'ΔG = ΔG° + RT ln Q',category:'Chemistry',gradeBand:['11'],explanation:'The reaction quotient Q indicates the current composition. At equilibrium ΔG = 0 and Q = K.'},
    {title:'Equilibrium at standard state',expression:'ΔG° = −RT ln K',category:'Chemistry',gradeBand:['11'],explanation:'The standard Gibbs energy change is linked to the equilibrium constant K at a given temperature.'},
    {title:'Alkane homologous series',expression:'CₙH₂ₙ₊₂',category:'Chemistry',gradeBand:['10','11'],explanation:'General formula for open-chain saturated hydrocarbons with a single-bond carbon skeleton.'},
    {title:'Alkene homologous series',expression:'CₙH₂ₙ',category:'Chemistry',gradeBand:['10','11'],explanation:'General formula for an open-chain hydrocarbon with one carbon–carbon double bond.'},
    {title:'Alkyne homologous series',expression:'CₙH₂ₙ₋₂',category:'Chemistry',gradeBand:['11'],explanation:'General formula for an open-chain hydrocarbon with one carbon–carbon triple bond.'},
    {title:'Atom economy',expression:'Atom economy = (Mr desired product / total Mr reactants) × 100%',category:'Chemistry',gradeBand:['11'],explanation:'A higher atom economy means a greater fraction of reactant atoms are incorporated into the desired product.'},

    // BIOLOGY · useful measurement, cell and ecology relationships
    {title:'Surface-area-to-volume ratio',expression:'SA:V = surface area / volume',category:'Biology',gradeBand:['7–8','9','11'],explanation:'As a similarly shaped cell becomes larger, volume grows faster than surface area, reducing the relative area available for exchange.'},
    {title:'Net primary productivity',expression:'NPP = GPP − R',category:'Biology',gradeBand:['11'],explanation:'Net primary productivity is the energy fixed by producers after subtracting their own respiratory loss.'},
    {title:'Population growth rate',expression:'Growth rate = (births − deaths + immigration − emigration) / time',category:'Biology',gradeBand:['9','10','11'],explanation:'This simple population accounting relation tracks gains and losses over a stated time interval.'},
    {title:'Per-capita birth rate',expression:'b = number of births / (population × time)',category:'Biology',gradeBand:['11'],explanation:'The rate is expressed per individual per unit time for the stated population interval.'},
    {title:'Per-capita death rate',expression:'d = number of deaths / (population × time)',category:'Biology',gradeBand:['11'],explanation:'The rate is expressed per individual per unit time for the stated population interval.'},
    {title:'Ecological efficiency',expression:'Efficiency = (energy transferred to next trophic level / energy at previous level) × 100%',category:'Biology',gradeBand:['9','10','11'],explanation:'Only part of the energy at one trophic level is transferred to the next; much is used in life processes or lost as heat.'},
    {title:'Water potential (component form)',expression:'Ψw = Ψs + Ψp',category:'Biology',gradeBand:['11'],explanation:'Water potential is the sum of solute potential and pressure potential in the stated convention.'},
    {title:'Respiratory quotient',expression:'RQ = volume of CO₂ released / volume of O₂ consumed',category:'Biology',gradeBand:['11'],explanation:'Compare gas volumes over the same period and under the same conditions.'},
    {title:'Biological magnification ratio',expression:'Concentration at higher trophic level / concentration at lower level',category:'Biology',gradeBand:['9','10','11'],explanation:'A comparison ratio can show how a persistent pollutant becomes more concentrated at successive trophic levels.'}
  ];

  const guides = [
    {
      subject:'Mathematics', gradeBand:['9','10'], title:'Visual geometry and mensuration atlas',
      subtitle:'Areas of plane figures · circles · surface area and volume · CBSE secondary reference',
      sections:[
        {heading:'Plane figures',points:['Rectangle: area = length × breadth; perimeter is the total boundary length.','Triangle: use perpendicular height, not a sloping side, in ½ × base × height.','Parallelogram: area is base × perpendicular height.','Trapezium: average the two parallel sides, then multiply by their perpendicular separation.','Rhombus and kite: the diagonal-area formula follows by partitioning the figure into triangles.']},
        {heading:'Circle toolkit',equation:'C = 2πr   ·   A = πr²',body:'A sector is a fraction of a full circle. A segment is the sector minus the triangle formed by the two radii and the chord.',points:['Arc length for θ in degrees: (θ/360°) × 2πr.','Sector area for θ in degrees: (θ/360°) × πr².','Segment area: sector area − triangle area.','For the Class X 2026–27 syllabus, the prescribed segment-angle problems are restricted to 60°, 90° and 120°.']},
        {heading:'Solid figures',points:['Cuboid: three perpendicular dimensions l, b and h.','Cylinder: the curved surface unwraps to a rectangle of width 2πr and height h.','Cone: distinguish vertical height h from slant height l.','Sphere and hemisphere: a hemisphere’s total area includes its circular base.','For combined solids, identify the surfaces that are exposed; do not count joined internal faces.']}
      ]
    },
    {
      subject:'Mathematics', gradeBand:['11'], title:'Class XI mathematics: sets, functions, trigonometry and calculus',
      subtitle:'Senior-secondary pathway · aligned to the CBSE Mathematics 2026–27 course structure',
      sections:[
        {heading:'Sets and functions',points:['A set is a well-defined collection; the empty set has no elements.','Union includes elements in either set; intersection contains only common elements.','A relation is a subset of a Cartesian product. A function assigns exactly one output to every input in its domain.','Domain, codomain and range are different ideas; range is the set of values actually produced.']},
        {heading:'Trigonometric functions',points:['Measure angles in degrees or radians and convert consistently.','Use the unit circle to understand signs in all four quadrants.','Study graphs, periodicity, domain and range of the basic trigonometric functions.','Angle-sum and angle-difference identities connect values at combined angles.']},
        {heading:'Algebra and coordinate geometry',points:['Complex numbers use i² = −1 and are represented in the Argand plane.','Permutations count arrangements; combinations count selections where order does not matter.','The binomial theorem gives coefficients in powers of a sum.','Straight lines and conic sections are studied through geometric and algebraic representations.']},
        {heading:'Calculus and data',points:['A limit describes the value a function approaches.','A derivative represents instantaneous rate of change and the slope of a tangent.','Statistics summarises numerical data; probability models uncertainty using a sample space.']}
      ]
    },
    {
      subject:'Physics', gradeBand:['11'], title:'Class XI physics: fluids, elasticity and thermal physics',
      subtitle:'Mechanical properties of matter · heat · thermodynamics',
      sections:[
        {heading:'Elastic behaviour',equation:'Stress = F/A   ·   strain = ΔL/L₀',body:'Within the linear elastic region, stress is proportional to strain. Young’s modulus is the ratio of longitudinal stress to longitudinal strain.',points:['Stress has SI unit pascal (Pa).','Strain is dimensionless.','Elastic limits matter: the proportional relationship does not hold for every deformation.']},
        {heading:'Fluids',equation:'p = p₀ + ρgh   ·   Fᵦ = ρfluid gVdisplaced',body:'Pressure in a static liquid increases with depth. An immersed body experiences an upward buoyant force equal to the weight of the fluid displaced.',points:['Continuity expresses conservation of mass in steady flow.','Bernoulli’s equation relates pressure, speed and height for ideal flow along a streamline.']},
        {heading:'Thermal physics',equation:'Q = mcΔT   ·   Q = mL',body:'Use specific heat capacity for a temperature change and specific latent heat for a change of state at constant temperature.',points:['Temperature is not the same quantity as heat.','The first law of thermodynamics is an energy-accounting statement.','An ideal gas is a useful model; real gases can deviate from it.']}
      ]
    },
    {
      subject:'Physics', gradeBand:['11'], title:'Class XI physics: rotation, oscillations and waves',
      subtitle:'Angular motion · restoring forces · wave properties',
      sections:[
        {heading:'Rotational motion',equation:'τ = Iα   ·   L = Iω',body:'Torque is the turning effect of a force. Moment of inertia measures how mass is distributed relative to an axis.',points:['Use the perpendicular distance from the axis when calculating a moment.','Angular momentum is conserved when the net external torque is zero.']},
        {heading:'Simple harmonic motion',equation:'a = −ω²x   ·   T = 2π/ω',body:'In simple harmonic motion, acceleration is proportional to displacement and directed towards the equilibrium position.',points:['Displacement is maximum at the turning points.','Speed is maximum at equilibrium.','For a small-angle simple pendulum, T = 2π√(L/g).']},
        {heading:'Waves',equation:'v = fλ',body:'A wave transfers energy. Frequency is the number of cycles per second and wavelength is the distance between corresponding points on adjacent cycles.',points:['Transverse waves have oscillations perpendicular to propagation.','Longitudinal waves have oscillations parallel to propagation.','Superposition explains constructive and destructive interference.']}
      ]
    },
    {
      subject:'Chemistry', gradeBand:['11'], title:'Class XI chemistry: thermodynamics and equilibrium toolkit',
      subtitle:'Enthalpy · Gibbs energy · equilibrium constants · acids and bases',
      sections:[
        {heading:'Thermodynamics',equation:'ΔU = q + w   ·   ΔG = ΔH − TΔS',body:'Define the system and surroundings before assigning signs. Heat and work are energy transfers; internal energy is a state function.',points:['Hess’s law follows because enthalpy is a state function.','Spontaneity depends on Gibbs energy at the stated temperature and pressure.']},
        {heading:'Chemical equilibrium',equation:'Kp = Kc(RT)Δn(g)',body:'The equilibrium constant is written using equilibrium activities or, in school-level concentration and pressure forms, the appropriate powers of concentrations or partial pressures.',points:['The reaction quotient Q compares the current mixture with the equilibrium condition.','A catalyst changes how quickly equilibrium is reached, not the equilibrium constant.','Temperature can change the equilibrium constant.']},
        {heading:'Acid–base equilibrium',equation:'pH = −log[H⁺]   ·   Kw = [H⁺][OH⁻]',body:'pH is logarithmic. Be careful to use molar concentration in mol L⁻¹ and the stated temperature when using Kw.'}
      ]
    },
    {
      subject:'Chemistry', gradeBand:['11'], title:'Class XI chemistry: organic structure and hydrocarbon families',
      subtitle:'Carbon bonding · representations · homologous series · isomerism',
      sections:[
        {heading:'Carbon and covalent bonding',points:['Carbon is tetravalent and can form chains, branches and rings.','Structural formulae show connectivity; condensed and skeletal forms are compact representations.','A sigma bond forms by head-on overlap; a pi bond forms by sideways overlap.']},
        {heading:'Hydrocarbon families',equation:'Alkanes: CₙH₂ₙ₊₂   ·   Alkenes: CₙH₂ₙ   ·   Alkynes: CₙH₂ₙ₋₂',body:'These general formulae apply to the open-chain homologous series with the indicated saturation and one double or triple bond where appropriate.',points:['A homologous series shares a functional pattern and successive members differ by CH₂.','Structural isomers have the same molecular formula but different connectivity.']},
        {heading:'Naming and reactions',points:['Choose the longest suitable parent chain and number it consistently.','Addition reactions are characteristic of carbon–carbon multiple bonds.','Combustion requires oxygen and forms carbon dioxide and water for complete combustion of hydrocarbons.']}
      ]
    },
    {
      subject:'Biology', gradeBand:['11'], title:'Class XI biology: cell membranes and transport',
      subtitle:'Cell structure and function · movement across membranes',
      sections:[
        {heading:'Membrane organisation',points:['The plasma membrane is a selectively permeable phospholipid bilayer with embedded proteins.','Transport proteins help selected substances cross the membrane.','The fluid-mosaic model describes a dynamic membrane rather than a rigid wall.']},
        {heading:'Transport processes',points:['Simple diffusion moves particles down a concentration gradient.','Osmosis is the net movement of water across a selectively permeable membrane from higher water potential towards lower water potential.','Facilitated diffusion uses membrane proteins but does not directly require cellular energy.','Active transport moves substances against a gradient using energy, directly or indirectly.']},
        {heading:'Cell size and exchange',equation:'Surface-area-to-volume ratio = surface area / volume',body:'As a similarly shaped cell grows, its volume increases faster than its surface area. This helps explain why cells remain small or use specialised exchange surfaces.'}
      ]
    },
    {
      subject:'Biology', gradeBand:['11'], title:'Class XI biology: plant physiology essentials',
      subtitle:'Transport in plants · mineral nutrition · photosynthesis · respiration · growth',
      sections:[
        {heading:'Transport in plants',points:['Xylem conducts water and dissolved minerals, mainly from roots towards aerial parts.','Phloem transports organic solutes from sources to sinks; movement can occur in different directions in different sieve tubes.','Transpiration contributes to the movement of water through the plant.']},
        {heading:'Photosynthesis',points:['Light-dependent reactions occur in the thylakoid membranes.','The Calvin cycle occurs in the stroma and uses ATP and NADPH to fix carbon dioxide.','The oxygen released in photosynthesis comes from water splitting, not from carbon dioxide.']},
        {heading:'Respiration and growth',points:['Glycolysis occurs in the cytosol.','The Krebs cycle and electron transport chain occur in mitochondria in eukaryotic cells.','Plant growth involves cell division, elongation and differentiation.']}
      ]
    },
    {
      subject:'Biology', gradeBand:['11'], title:'Class XI biology: human physiology essentials',
      subtitle:'Digestion · breathing · circulation · excretion · neural and endocrine coordination',
      sections:[
        {heading:'Digestion and absorption · formative reinforcement',body:'The CBSE Biology 2026–27 Class XI document lists Digestion and Absorption as formative reinforcement material. Follow the teacher’s school-specific guidance for how it is assessed.',points:['Digestive enzymes catalyse the breakdown of large food molecules into absorbable substances.','Most nutrient absorption occurs in the small intestine, whose villi increase surface area.']},
        {heading:'Respiration and circulation',points:['Gas exchange occurs across thin, moist respiratory surfaces.','Haemoglobin carries most oxygen in blood.','The heart pumps blood through pulmonary and systemic circuits.']},
        {heading:'Excretion and coordination',points:['Nephrons filter blood and selectively reabsorb useful substances.','Neurons transmit signals through electrical changes and chemical synapses.','Endocrine glands release hormones into the blood to regulate target cells.']}
      ]
    }
  ];


  const class12Formulas = [
    {title:'Matrices: order and equality',expression:'A = [aᵢⱼ]ₘₓₙ',category:'Mathematics',gradeBand:['12'],explanation:'A matrix has m rows and n columns. Two matrices are equal only when they have the same order and all corresponding entries are equal.'},
    {title:'Determinant of a 2 × 2 matrix',expression:'|a  b; c  d| = ad − bc',category:'Mathematics',gradeBand:['12'],explanation:'For a square matrix of order two, multiply the main diagonal and subtract the product of the other diagonal.'},
    {title:'Inverse of a 2 × 2 matrix',expression:'A⁻¹ = 1/(ad−bc) [d −b; −c a]',category:'Mathematics',gradeBand:['12'],explanation:'The inverse exists only when det(A) = ad − bc is non-zero.'},
    {title:'Derivative: power rule',expression:'d(xⁿ)/dx = nxⁿ⁻¹',category:'Mathematics',gradeBand:['12'],explanation:'For a differentiable power function, bring the exponent down and reduce the exponent by one.'},
    {title:'Derivative: product rule',expression:'d(uv)/dx = u(dv/dx) + v(du/dx)',category:'Mathematics',gradeBand:['12'],explanation:'Differentiate the first factor and keep the second, then keep the first and differentiate the second.'},
    {title:'Derivative: quotient rule',expression:'d(u/v)/dx = [v u′ − u v′]/v²',category:'Mathematics',gradeBand:['12'],explanation:'Use this form when one differentiable function is divided by another and v is non-zero.'},
    {title:'Indefinite integral: power rule',expression:'∫xⁿ dx = xⁿ⁺¹/(n+1) + C  (n ≠ −1)',category:'Mathematics',gradeBand:['12'],explanation:'Integration reverses differentiation. Always include the constant of integration C.'},
    {title:'Definite integral: basic evaluation',expression:'∫ₐᵇ f(x) dx = F(b) − F(a)',category:'Mathematics',gradeBand:['12'],explanation:'If F′(x) = f(x), evaluate the antiderivative at the upper limit and subtract its value at the lower limit.'},
    {title:'Differential equation: order',expression:'Order = highest order derivative present',category:'Mathematics',gradeBand:['12'],explanation:'The order is identified by the highest derivative in the differential equation.'},
    {title:'Vector: magnitude from components',expression:'|a| = √(a₁² + a₂² + a₃²)',category:'Mathematics',gradeBand:['12'],geoKey:'shape-vector',explanation:'The magnitude is the length of the vector. In three dimensions, use the Pythagorean theorem across the three perpendicular components.'},
    {title:'Vector: dot product',expression:'a · b = |a||b|cos θ = a₁b₁ + a₂b₂ + a₃b₃',category:'Mathematics',gradeBand:['12'],geoKey:'shape-vector',explanation:'The dot product is a scalar. It is zero for non-zero perpendicular vectors.'},
    {title:'Vector: cross-product magnitude',expression:'|a × b| = |a||b|sin θ',category:'Mathematics',gradeBand:['12'],geoKey:'shape-vector',explanation:'The magnitude is the area of the parallelogram formed by the two vectors.'},
    {title:'Conditional probability',expression:'P(A|B) = P(A ∩ B) / P(B),  P(B) > 0',category:'Mathematics',gradeBand:['12'],explanation:'This is the probability of A when event B is known to have occurred.'},
    {title:'Bayes’ theorem',expression:'P(Aᵢ|B) = P(Aᵢ)P(B|Aᵢ) / ΣⱼP(Aⱼ)P(B|Aⱼ)',category:'Mathematics',gradeBand:['12'],explanation:'Bayes’ theorem updates probabilities for mutually exclusive and exhaustive causes after observing B.'},
  ];
  vault.formulas.push(...class12Formulas);
  vault.formulas.push(...formulas);
  const guideKeys = new Set(vault.guides.map(g => `${g.subject}|${g.title}|${(g.gradeBand || []).join(',')}`));
  for (const guide of guides) {
    const key = `${guide.subject}|${guide.title}|${(guide.gradeBand || []).join(',')}`;
    if (!guideKeys.has(key)) { vault.guides.push(guide); guideKeys.add(key); }
  }
  if (vault.geometry) {
    vault.geometry['shape-coordinate-circle'] = {title:'Circle on the Cartesian plane',caption:'The centre is (h, k) and the radius is r. Hover over or select the boundary, radius and centre to see how the equation describes the circle.'};
    vault.geometry['shape-heron-triangle'] = {title:'Heron’s formula · triangle side lengths drawn to scale',caption:'A 13–14–15 triangle is drawn at one scale. Its semi-perimeter is 21 units and its area is 84 square units.'};
    vault.geometry['shape-equilateral-triangle'] = {
      title:'Equilateral triangle · exact height and area',
      caption:'All three sides are equal. The altitude bisects the base and creates two 30°–60°–90° right triangles; the drawing uses one consistent scale.'
    };
    vault.geometry['shape-segment'] = {
      title:'Circular segment · sector minus triangle',
      caption:'The highlighted curved cap is the segment. Its area equals the sector area minus the isosceles triangle formed by the two radii and the chord. This model uses a 90° central angle.'
    };
    vault.geometry['shape-cyclic-quadrilateral'] = {
      title:'Cyclic quadrilateral · four vertices on one circle',
      caption:'All four vertices lie on a common circle. The semi-perimeter s is used in Brahmagupta’s area formula.'
    };
    vault.geometry['shape-circle'] = {
      title:'Circle · radius, diameter and circumference',
      caption:'Every point on the circle is a fixed distance r from centre O. The diameter passes through the centre and equals 2r; area is πr² and circumference is 2πr.'
    };
    vault.geometry['shape-sector'] = {
      title:'Circle sector · fraction of a full turn',
      caption:'A sector is bounded by two radii and the intercepted arc. For central angle θ in degrees, area = (θ/360°)πr² and arc length = (θ/360°)2πr.'
    };
    vault.geometry['shape-cube'] = {
      title:'Cube · equal edges and three-dimensional diagonals',
      caption:'All twelve edges have length a. A face diagonal is a√2; the space diagonal is a√3; volume is a³. The drawing distinguishes the face diagonal from the diagonal through the solid.'
    };
    vault.geometry['shape-cuboid'] = {
      title:'Cuboid · length, breadth and height',
      caption:'The three mutually perpendicular dimensions are l, b and h. Volume = lbh; the space diagonal = √(l² + b² + h²). Opposite faces are equal rectangles.'
    };
    vault.geometry['shape-cone'] = {
      title:'Right circular cone · radius, height and slant height',
      caption:'The perpendicular height h, base radius r and slant height l form a right triangle in an axial cross-section: l² = r² + h². Curved surface area = πrl and volume = ⅓πr²h.'
    };
    vault.geometry['shape-vector'] = {
      title:'Vector · magnitude, components and direction',
      caption:'A vector has both magnitude and direction. In a two-dimensional diagram, perpendicular components x and y form a right triangle, so |v| = √(x² + y²); the angle sets its direction.'
    };
    vault.geometry['shape-rectangle'] = {
      title:'Rectangle · length, breadth and right angles',
      caption:'Opposite sides are equal and all four interior angles are right angles. The area is length × breadth; the diagonal follows from the Pythagorean theorem.'
    };
    vault.geometry['shape-square'] = {
      title:'Square · four equal sides and four right angles',
      caption:'Every side has length a. Area = a², perimeter = 4a and diagonal = a√2. The two diagonals are equal, perpendicular and bisect each other.'
    };
    vault.geometry['shape-triangle'] = {
      title:'Triangle · base and perpendicular height',
      caption:'The altitude is measured perpendicular to the chosen base, not along a sloping side. Area = ½ × base × perpendicular height.'
    };
    vault.geometry['shape-parallelogram'] = {
      title:'Parallelogram · base and perpendicular height',
      caption:'Opposite sides are parallel and equal. The area is base × perpendicular height; the sloping side is not the height unless it is perpendicular to the base.'
    };
    vault.geometry['shape-trapezium'] = {
      title:'Trapezium · one pair of parallel sides',
      caption:'The parallel sides have lengths a and b, and h is their perpendicular separation. Area = ½(a + b)h.'
    };
    vault.geometry['shape-rhombus'] = {
      title:'Rhombus · equal sides and perpendicular diagonals',
      caption:'All four sides are equal. The diagonals bisect each other at right angles; area = ½d₁d₂.'
    };
    vault.geometry['shape-kite'] = {
      title:'Kite · two pairs of adjacent equal sides',
      caption:'The diagonals meet at right angles. One diagonal bisects the other; area = ½ × d₁ × d₂.'
    };
    vault.geometry['shape-semicircle'] = {
      title:'Semicircle · half a circle',
      caption:'A diameter divides a circle into two equal semicircles. Area = ½πr²; perimeter includes the curved half-circumference plus the diameter.'
    };
    vault.geometry['shape-annulus'] = {
      title:'Annulus · area between two concentric circles',
      caption:'The outer radius is R and the inner radius is r. Subtract the inner circle from the outer circle: area = π(R² − r²).'
    };
    vault.geometry['shape-cylinder'] = {
      title:'Cylinder · two equal circular bases',
      caption:'The perpendicular distance between the parallel circular bases is height h. Volume = πr²h; curved surface area = 2πrh.'
    };
    vault.geometry['shape-sphere'] = {
      title:'Sphere · one radius in every direction',
      caption:'Every point on the surface is distance r from the centre. Surface area = 4πr²; volume = 4πr³/3.'
    };
    vault.geometry['shape-hemisphere'] = {
      title:'Hemisphere · half of a sphere',
      caption:'A plane through the centre divides a sphere into two equal hemispheres. Volume = 2πr³/3; curved surface area = 2πr².'
    };
    vault.geometry['shape-regular-polygon'] = {
      title:'Regular polygon · equal sides and equal angles',
      caption:'The centre joins to each vertex with equal radii. The apothem is perpendicular to a side; area = ½ × perimeter × apothem.'
    };
    vault.geometry['shape-triangular-prism'] = {
      title:'Triangular prism · matching triangular ends',
      caption:'The two triangular bases are congruent and parallel. Volume = area of triangular base × prism length.'
    };
    vault.geometry['shape-square-pyramid'] = {
      title:'Square pyramid · square base and triangular faces',
      caption:'Four triangular faces meet at one apex above a square base. Volume = ⅓ × base area × perpendicular height.'
    };
  }
  vault.subjectSourceLinks = {
    ...(vault.subjectSourceLinks||{}),
    Mathematics:[
      {label:'CBSE Class IX Mathematics · 2026–27',url:'https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/Maths_SecP1IX_2026-27.pdf'},
      {label:'CBSE Class X Mathematics · 2026–27',url:'https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/Maths_SecP1X_2026-27.pdf'},
      {label:'CBSE Mathematics Classes XI–XII · 2026–27',url:'https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Maths_SecP2_2026-27.pdf'}
    ],
    Physics:[
      {label:'CBSE Secondary Curriculum IX–X · 2026–27',url:'https://cbseacademic.nic.in/curriculum_2027.html'},
      {label:'CBSE Class X Integrated Science · 2026–27',url:'https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/Science_SecP1_2026-27.pdf'},
      {label:'CBSE Class XI Physics · 2026–27',url:'https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Physics_SecP2_2026-27.pdf'}
    ],
    Chemistry:[
      {label:'CBSE Secondary Curriculum IX–X · 2026–27',url:'https://cbseacademic.nic.in/curriculum_2027.html'},
      {label:'CBSE Class X Integrated Science · 2026–27',url:'https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/Science_SecP1_2026-27.pdf'},
      {label:'CBSE Class XI Chemistry · 2026–27',url:'https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Chemistry_SecP2_2026-27.pdf'}
    ],
    Biology:[
      {label:'CBSE Secondary Curriculum IX–X · 2026–27',url:'https://cbseacademic.nic.in/curriculum_2027.html'},
      {label:'CBSE Class X Integrated Science · 2026–27',url:'https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart1/Science_SecP1_2026-27.pdf'},
      {label:'CBSE Class XI Biology · 2026–27',url:'https://cbseacademic.nic.in/web_material/CurriculumMain27/SecPart2/Biology_SecP2_2026-27.pdf'}
    ]
  };
})();
