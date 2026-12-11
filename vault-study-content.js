/* ASTRA NØVA Formula Vault — built-in school study material. No external dependencies. */
(() => {
  const formulas = [
    // Mathematics — square/cube shortcuts from the supplied reference, plus useful extensions.
    {title:'Square ending in 5',expression:'(10a + 5)² = 100a(a + 1) + 25',category:'Mathematics',explanation:'Multiply the tens digit a by its successor (a + 1), then append 25. Example: 35² = 3 × 4 × 100 + 25 = 1225.',geoKey:'square-ending-5'},
    {title:'Two-digit square',expression:'(10a + b)² = 100a² + 20ab + b²',category:'Mathematics',explanation:'Expand using the square-of-a-sum identity. Here a is the tens digit and b is the units digit.',geoKey:'square-sum'},
    {title:'Near-100 square',expression:'(100 + x)² = 10000 + 200x + x²',category:'Mathematics',explanation:'Use (a + b)² with a = 100. Useful for numbers just above 100.',geoKey:'square-sum'},
    {title:'Near-base square below a base',expression:'(B − x)² = B² − 2Bx + x²',category:'Mathematics',explanation:'For a convenient base B such as 10, 100 or 1000, subtract twice the base-times-difference, then add the difference squared.',geoKey:'square-difference'},
    {title:'Next perfect square',expression:'n² = (n − 1)² + 2n − 1',category:'Mathematics',explanation:'Consecutive square numbers differ by the next odd number: 1, 3, 5, 7, …',geoKey:'next-square'},
    {title:'Difference of consecutive squares',expression:'(n + 1)² − n² = 2n + 1',category:'Mathematics',explanation:'Factor the difference of squares: [(n + 1) − n][(n + 1) + n].',geoKey:'difference-squares'},
    {title:'Sum of cubes',expression:'a³ + b³ = (a + b)(a² − ab + b²)',category:'Mathematics',explanation:'Factorisation identity. Multiplying the right-hand side cancels the middle terms.',geoKey:'cube-sum'},
    {title:'Difference of cubes',expression:'a³ − b³ = (a − b)(a² + ab + b²)',category:'Mathematics',explanation:'Factorisation identity. Check by expanding the product.',geoKey:'cube-difference'},
    {title:'Two-digit cube',expression:'(10a + b)³ = 1000a³ + 300a²b + 30ab² + b³',category:'Mathematics',explanation:'Expand using the binomial cube identity; a is the tens digit and b is the units digit.',geoKey:'cube-sum'},
    {title:'Next perfect cube',expression:'n³ = (n − 1)³ + 3n² − 3n + 1',category:'Mathematics',explanation:'The gap between consecutive cubes grows quadratically.',geoKey:'next-cube'},
    {title:'Difference of consecutive cubes',expression:'n³ − (n − 1)³ = 3n² − 3n + 1',category:'Mathematics',explanation:'Expand (n − 1)³ and subtract; this gives the exact gap between consecutive cubes.',geoKey:'next-cube'},
    {title:'Square of three terms',expression:'(a + b + c)² = a² + b² + c² + 2ab + 2bc + 2ca',category:'Mathematics',explanation:'Square each term and add twice each distinct pairwise product.',geoKey:'square-three'},
    {title:'Difference of two squared binomials',expression:'(a + b)² − (a − b)² = 4ab',category:'Mathematics',explanation:'The a² and b² terms cancel, leaving 2ab + 2ab.',geoKey:'difference-squares'},
    {title:'Pythagorean theorem',expression:'a² + b² = c²',category:'Mathematics',explanation:'For a right-angled triangle, the sum of the areas of the squares on the two shorter sides equals the area of the square on the hypotenuse.',geoKey:'pythagorean'},
    {title:'Prime-factor square-root method',expression:'√N: pair equal prime factors; take one from each pair',category:'Mathematics',explanation:'Write N as a product of primes. Every equal pair contributes one factor outside the square root. This gives an integer root only when all prime exponents are even.',geoKey:'square-sum'},
    {title:'Prime-factor cube-root method',expression:'∛N: group equal prime factors in threes; take one from each triple',category:'Mathematics',explanation:'Write N as a product of primes. Every triple contributes one factor outside the cube root. A perfect cube has prime exponents that are multiples of three.',geoKey:'cube-sum'},
    {title:'Three-cube identity',expression:'a³ + b³ + c³ − 3abc = (a + b + c)(a² + b² + c² − ab − bc − ca)',category:'Mathematics',explanation:'A useful factorisation identity. If a + b + c = 0, then a³ + b³ + c³ = 3abc.',geoKey:'three-cube-identity'},

    // Physics — motion, Newton's laws, work and energy.
    {title:'Uniform-speed distance',expression:'distance = speed × time',category:'Physics',explanation:'For constant speed, multiply speed by elapsed time. For changing speed, use average speed over the full interval.'},
    {title:'Average speed',expression:'Average speed = total distance / total time',category:'Physics',explanation:'Scalar quantity. Use the entire path length divided by the total elapsed time.'},
    {title:'Average velocity',expression:'Average velocity = displacement / time taken',category:'Physics',explanation:'Vector quantity. Direction is the direction of the net displacement.'},
    {title:'Acceleration',expression:'a = (v − u) / t',category:'Physics',explanation:'For uniform acceleration: change in velocity divided by elapsed time. SI unit: m s⁻².'},
    {title:'First equation of motion',expression:'v = u + at',category:'Physics',explanation:'Final velocity after time t under constant acceleration a.'},
    {title:'Second equation of motion',expression:'s = ut + ½at²',category:'Physics',explanation:'Displacement after time t under constant acceleration.'},
    {title:'Third equation of motion',expression:'v² = u² + 2as',category:'Physics',explanation:'Relates velocity, acceleration and displacement without using time.'},
    {title:'Displacement using average velocity',expression:'s = ½(u + v)t',category:'Physics',explanation:'For constant acceleration, average velocity is the arithmetic mean of initial and final velocities.'},
    {title:'Newton’s first law',expression:'ΣF = 0 ⇒ velocity remains constant',category:'Physics',explanation:'An object remains at rest or continues in uniform straight-line motion unless acted on by a non-zero resultant external force.'},
    {title:'Newton’s second law',expression:'F = ma  (constant mass)',category:'Physics',explanation:'The net force equals the rate of change of momentum. For constant mass, this becomes F = ma.'},
    {title:'Newton’s third law',expression:'F₍A on B₎ = −F₍B on A₎',category:'Physics',explanation:'Forces occur in equal-and-opposite pairs acting on two different interacting bodies.'},
    {title:'Weight',expression:'W = mg',category:'Physics',explanation:'Gravitational force on a body near Earth; g is gravitational field strength.'},
    {title:'Momentum',expression:'p = mv',category:'Physics',explanation:'Linear momentum is mass multiplied by velocity. SI unit: kg m s⁻¹.'},
    {title:'Conservation of momentum in one dimension',expression:'m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂',category:'Physics',explanation:'For an isolated system with no net external impulse, total momentum before an interaction equals total momentum afterwards.'},
    {title:'Impulse',expression:'J = FΔt = Δp',category:'Physics',explanation:'For a constant net force, impulse equals force multiplied by time interval and equals change in momentum.'},
    {title:'Work done by a constant force',expression:'W = Fs cos θ',category:'Physics',explanation:'θ is the angle between force and displacement. Work is zero when force is perpendicular to displacement.'},
    {title:'Work–kinetic energy theorem',expression:'Wₙₑₜ = ΔKE = KEfinal − KEinitial',category:'Physics',explanation:'The net work done on an object equals its change in kinetic energy.'},
    {title:'Kinetic energy',expression:'KE = ½mv²',category:'Physics',explanation:'Energy due to motion. Depends on the square of speed.'},
    {title:'Gravitational potential energy',expression:'PE = mgh',category:'Physics',explanation:'Near Earth’s surface, relative to a chosen zero height.'},
    {title:'Mechanical energy',expression:'ME = KE + PE',category:'Physics',explanation:'Sum of kinetic and potential energy. It remains constant when only conservative forces do work.'},
    {title:'Conservation of mechanical energy',expression:'KEᵢ + PEᵢ = KE𝒇 + PE𝒇',category:'Physics',explanation:'When only conservative forces act, the total kinetic plus potential energy is unchanged between initial and final states.'},
    {title:'Power',expression:'P = W / t = ΔE / t',category:'Physics',explanation:'Rate of doing work or transferring energy. SI unit: watt (W).'},
    {title:'Power for force parallel to velocity',expression:'P = Fv',category:'Physics',explanation:'Instantaneous power when force and velocity point in the same direction; more generally P = F · v.'},
    {title:'Efficiency',expression:'Efficiency = (useful output energy / input energy) × 100%',category:'Physics',explanation:'For real processes, efficiency is at most 100%; some input energy is dissipated to the surroundings.'},
    {title:'Centripetal acceleration',expression:'a꜀ = v² / r',category:'Physics',explanation:'Acceleration directed toward the centre of a circular path.'},
    {title:'Centripetal force',expression:'F꜀ = mv² / r',category:'Physics',explanation:'Net inward force required for circular motion.'},
    {title:'Kinetic energy from momentum',expression:'KE = p² / (2m)',category:'Physics',explanation:'Equivalent form of kinetic energy for non-relativistic motion.'},
    {title:'Spring potential energy',expression:'PEₛ = ½kx²',category:'Physics',explanation:'Energy stored in an ideal spring displaced by x from equilibrium; k is spring constant.'},
    {title:'Density',expression:'ρ = m / V',category:'Physics',explanation:'Mass per unit volume. SI unit: kg m⁻³.'},

    // Chemistry — atomic structure and laws.
    {title:'Atomic mass unit',expression:'1 u = 1/12 × mass of one carbon-12 atom',category:'Chemistry',explanation:'The unified atomic mass unit (u) is defined as one twelfth of the mass of an unbound carbon-12 atom in its ground state.'},
    {title:'Mass number',expression:'A = number of protons + number of neutrons',category:'Chemistry',explanation:'Mass number counts the nucleons in one atom. It is a whole number for a particular isotope.'},
    {title:'Atomic number',expression:'Z = number of protons',category:'Chemistry',explanation:'The atomic number identifies the element. A neutral atom has the same number of electrons as protons.'},
    {title:'Average atomic mass',expression:'Σ(isotope mass × fractional abundance)',category:'Chemistry',explanation:'A weighted average of naturally occurring isotopic masses; abundance fractions add to 1.'},
    {title:'Number of neutrons',expression:'neutrons = mass number − atomic number',category:'Chemistry',explanation:'Subtract the number of protons from the mass number.'},
    {title:'Law of conservation of mass',expression:'Total mass of reactants = total mass of products',category:'Chemistry',explanation:'In a closed system, chemical reactions rearrange atoms; they do not create or destroy matter.'},
    {title:'Law of constant proportions',expression:'A pure compound has a fixed mass ratio of its elements',category:'Chemistry',explanation:'A given chemical compound always contains the same elements combined in the same fixed proportion by mass.'},

    // Biology — foundational structures and ecology reference equations.
    {title:'Magnification in biology',expression:'Magnification = image size / actual size',category:'Biology',explanation:'Use the same units for image size and actual size before calculating.'},
    {title:'Photosynthesis word equation',expression:'carbon dioxide + water → glucose + oxygen',category:'Biology',explanation:'Light energy, captured by chlorophyll, drives the process in photosynthetic cells.'},
    {title:'Aerobic respiration word equation',expression:'glucose + oxygen → carbon dioxide + water + energy',category:'Biology',explanation:'Cells release usable energy from glucose; the process mainly occurs in mitochondria in eukaryotic cells.'}
  ];

  const guides = [
    {
      subject:'Mathematics',title:'Square and cube shortcuts — choosing the right identity',subtitle:'Near-base methods · ending in 5 · sign checks · perfect roots',
      sections:[
        {heading:'Near-base square method',equation:'(B ± x)² = B² ± 2Bx + x²',body:'Choose a convenient base B such as 10, 100 or 1000. Let x be the small difference from that base, then keep the sign consistent in the middle term.',example:'98² = (100 − 2)² = 10000 − 400 + 4 = 9604.'},
        {heading:'Numbers ending in 5',equation:'(10a + 5)² = 100a(a + 1) + 25',body:'Multiply the tens digit by the next integer and append 25.',example:'65²: 6 × 7 = 42, then append 25 → 4225.'},
        {heading:'Watch the cube signs',equation:'(a + b)³ = a³ + 3a²b + 3ab² + b³\n(a − b)³ = a³ − 3a²b + 3ab² − b³',points:['For the cube of a sum, all terms are positive when a and b are positive.','For the cube of a difference, the signs alternate +, −, +, −.','Do not confuse (a − b)³ with a³ − b³; they are different expressions.']},
        {heading:'Perfect square and cube roots',body:'Prime-factorise the number. For a square root, group equal primes in pairs and take one from each pair. For a cube root, group equal primes in threes and take one from each triple.',example:'√144 = √(2⁴ × 3²) = 2² × 3 = 12.  ∛216 = ∛(2³ × 3³) = 2 × 3 = 6.'}
      ]
    },
    {
      subject:'Physics',title:'Newton’s three laws of motion',subtitle:'Inertia · resultant force · action–reaction',
      sections:[
        {heading:'First law — law of inertia',equation:'ΣF = 0 ⇒ velocity remains constant',body:'An object remains at rest or continues moving with constant velocity in a straight line unless a non-zero resultant external force acts on it.',points:['Inertia is the tendency to resist a change in motion.','Mass is a measure of inertia: greater mass means greater resistance to acceleration.','A seat belt helps provide the force needed to change a passenger’s motion when a car stops.']},
        {heading:'Second law — force and acceleration',equation:'Fₙₑₜ = Δp / Δt; for constant mass, F = ma',body:'The rate of change of momentum is proportional to the applied resultant force and occurs in the direction of that force.',points:['SI unit of force: newton (N).','1 N is the force that gives a 1 kg mass an acceleration of 1 m s⁻².','For the same force, a larger mass has a smaller acceleration.']},
        {heading:'Third law — action and reaction',equation:'F₍A on B₎ = −F₍B on A₎',body:'Whenever body A exerts a force on body B, body B simultaneously exerts an equal-magnitude force in the opposite direction on body A.',points:['The two forces act on different bodies, so they do not cancel each other on one free-body diagram.','Examples: walking, swimming and rocket propulsion.','Action and reaction are simultaneous; neither force is the cause that happens first.']}
      ]
    },
    {
      subject:'Physics',title:'Derivation of the three equations of motion',subtitle:'Valid for straight-line motion with constant acceleration',
      sections:[
        {heading:'Symbols and assumptions',body:'u = initial velocity; v = final velocity; a = constant acceleration; t = elapsed time; s = displacement. Choose one positive direction and use signed values consistently.',points:['These equations apply only when acceleration is constant.','Use SI units: velocity m s⁻¹, acceleration m s⁻², time s and displacement m.']},
        {heading:'First equation: v = u + at',equation:'a = (v − u)/t  ⇒  v = u + at',steps:['Start with the definition of uniform acceleration: acceleration is change in velocity divided by time.','Multiply both sides by t: at = v − u.','Rearrange to obtain v = u + at.']},
        {heading:'Second equation: s = ut + ½at²',equation:'s = ½(u + v)t = ut + ½at²',steps:['For constant acceleration, the velocity–time graph is a straight line. Its area gives displacement.','The area is a rectangle ut plus a triangle ½ × t × (v − u).','Substitute v − u = at: s = ut + ½t(at) = ut + ½at².']},
        {heading:'Third equation: v² = u² + 2as',equation:'v² = u² + 2as',steps:['Use s = ½(u + v)t and t = (v − u)/a from the first equation.','Substitute: s = ½(u + v)(v − u)/a.','Use (u + v)(v − u) = v² − u², then multiply by 2a: 2as = v² − u².','Rearrange: v² = u² + 2as.']},
        {heading:'Quick selection guide',points:['Need final velocity and time? Use v = u + at.','Need displacement and time? Use s = ut + ½at².','No time is given or needed? Use v² = u² + 2as.']}
      ]
    },
    {
      subject:'Physics',title:'Work, energy and power',subtitle:'How forces transfer energy and how motion stores it',
      sections:[
        {heading:'Work',equation:'W = Fs cos θ',body:'Work is done when a force causes displacement. Only the component of force along the displacement contributes.',points:['SI unit: joule (J).','Positive work adds energy to the object; negative work removes energy.','If force is perpendicular to displacement, work is zero.']},
        {heading:'Kinetic energy (KE)',equation:'KE = ½mv²',body:'Kinetic energy is the energy an object has because it is moving.',points:['It increases with mass.','At fixed mass, doubling speed makes kinetic energy four times as large.']},
        {heading:'Potential energy (PE)',equation:'Gravitational PE = mgh',body:'Gravitational potential energy is stored because of position in a gravitational field, relative to a chosen reference level.',points:['m is mass, g is gravitational field strength and h is vertical height above the reference level.','The reference level may be chosen for convenience; changes in PE are physically important.']},
        {heading:'Mechanical energy (ME)',equation:'ME = KE + PE',body:'Mechanical energy is the sum of kinetic and potential energy. When only conservative forces act, total mechanical energy remains constant.',points:['As a falling object loses gravitational PE, its KE increases.','Air resistance transfers some mechanical energy into thermal energy and sound.']},
        {heading:'Power and efficiency',equation:'P = W/t  ;  efficiency = useful output/input × 100%',body:'Power measures how quickly work is done or energy is transferred. Efficiency compares useful output with total input.',points:['SI unit of power: watt (W), equal to one joule per second.','Efficiency is not a measure of how powerful a device is.']}
      ]
    },
    {
      subject:'Chemistry',title:'Atomic mass and the foundation of atomic mass',subtitle:'Atomic mass unit · isotopes · atomic and mass numbers',
      sections:[
        {heading:'Why a relative scale is used',body:'Atoms are extremely small, so their masses are expressed on a relative scale. The unified atomic mass unit (u) is defined using carbon-12.',equation:'1 u = 1/12 of the mass of one carbon-12 atom',points:['Relative atomic mass has no unit; atomic mass in u is a mass.','The periodic-table atomic mass is often a weighted average of naturally occurring isotopes.']},
        {heading:'Atomic number and mass number',equation:'Z = protons  ;  A = protons + neutrons',points:['The number of protons determines the element.','Atoms of the same element can have different neutron counts; these are isotopes.','In a neutral atom, electrons = protons.']},
        {heading:'Worked identification example',body:'A neutral sodium-23 atom has atomic number 11. It has 11 protons, 11 electrons and 23 − 11 = 12 neutrons.'}
      ]
    },
    {
      subject:'Chemistry',title:'Dalton’s atomic theory',subtitle:'The historical model and its modern refinements',
      sections:[
        {heading:'Main postulates',points:['All matter is made of atoms.','Atoms were described as indivisible and indestructible in ordinary chemical reactions.','Atoms of the same element were described as identical in mass and properties.','Atoms of different elements were described as different.','Atoms combine in simple whole-number ratios to form compounds.','Chemical reactions rearrange atoms; atoms are not created or destroyed in ordinary chemical reactions.']},
        {heading:'Important modern refinements',body:'Dalton’s theory was foundational, but some details were later refined.',points:['Atoms are divisible into subatomic particles.','Atoms of one element can have different masses because of isotopes.','Atoms of different elements can have similar mass numbers.','Nuclear reactions can change atomic nuclei; the simple conservation statement above concerns ordinary chemical reactions.']}
      ]
    },
    {
      subject:'Chemistry',title:'Models of the atom: Thomson, Rutherford and Bohr',subtitle:'How experimental evidence improved atomic models',diagram:'atomic-models',
      sections:[
        {heading:'Thomson — plum-pudding model',body:'The atom was pictured as a sphere of diffuse positive charge with negatively charged electrons embedded in it, making the atom electrically neutral.',points:['It included electrons and positive charge.','It could not explain the large deflections seen in the gold-foil experiment.']},
        {heading:'Rutherford — nuclear model',body:'In the gold-foil experiment, most alpha particles passed through, some were deflected, and a very small number were deflected through large angles.',points:['Most of the atom is empty space.','Nearly all the mass and positive charge are concentrated in a tiny, dense nucleus.','Electrons occupy the space around the nucleus.','The model did not explain why orbiting electrons do not lose energy and collapse into the nucleus.']},
        {heading:'Bohr — quantised shells',body:'Bohr proposed that electrons occupy permitted energy levels (shells) and can move between them by absorbing or emitting a specific amount of energy.',points:['Electrons do not occupy arbitrary energies in the model.','An electron absorbs energy to move to a higher allowed level.','It emits a photon when it moves to a lower allowed level.','The model explains hydrogen’s line spectrum well, but is limited for multi-electron atoms.']}
      ],
      compare:{headers:['Model','Main picture','Key limitation'],rows:[['Thomson','Electrons embedded in positive matter','No compact nucleus'],['Rutherford','Tiny positive nucleus; mostly empty space','Could not explain atomic stability / line spectra'],['Bohr','Electrons in quantised energy levels','Works best for hydrogen-like atoms']]}
    },
    {
      subject:'Chemistry',title:'Important chemical laws',subtitle:'Conservation of mass · constant proportions · conservation of energy',
      sections:[
        {heading:'Law of conservation of mass',body:'In a chemical reaction in a closed system, total mass remains constant because atoms are rearranged rather than created or destroyed.',equation:'Total mass of reactants = total mass of products',points:['Balance chemical equations so each type of atom is counted equally on both sides.','For accurate measurement, include gases and keep the system closed.']},
        {heading:'Law of constant proportions',body:'A pure chemical compound always contains the same elements combined in the same fixed ratio by mass, regardless of its source or method of preparation.',example:'Water has hydrogen and oxygen in a fixed mass ratio of 1 : 8.'},
        {heading:'Conservation of energy in chemical change',body:'Energy is not created or destroyed in a chemical process; it is transferred between the reacting system and its surroundings or transformed between forms.',points:['Exothermic changes transfer energy to the surroundings.','Endothermic changes absorb energy from the surroundings.','Do not confuse conservation of energy with conservation of mass: they describe different conserved quantities.']}
      ]
    },
    {
      subject:'Biology',title:'The water cycle',subtitle:'Continuous movement of water through Earth’s systems',flow:['Evaporation & transpiration','Condensation','Precipitation','Runoff & infiltration','Collection / groundwater'],
      sections:[{heading:'Key processes',points:['Evaporation: liquid water changes into water vapour, mainly due to solar energy.','Transpiration: plants release water vapour from leaves.','Condensation: water vapour cools and forms tiny liquid droplets or ice crystals in clouds.','Precipitation: water returns as rain, snow, sleet or hail.','Runoff flows over land; infiltration moves water into soil and groundwater.']}] 
    },
    {
      subject:'Biology',title:'The carbon cycle',subtitle:'Carbon moves between air, living organisms, oceans and long-term stores',flow:['Photosynthesis','Food-web transfer','Respiration & decomposition','Ocean exchange','Burial / fossil fuels / combustion'],
      sections:[{heading:'Key processes',points:['Photosynthesis removes carbon dioxide from the atmosphere and incorporates carbon into organic molecules.','Carbon moves through food webs when organisms eat plants or other organisms.','Respiration and decomposition return carbon dioxide to the air or water.','Oceans exchange dissolved carbon with the atmosphere and store large amounts of carbon.','Burial can store carbon over geological timescales; burning fossil fuels transfers stored carbon to the atmosphere rapidly.']}] 
    },
    {
      subject:'Biology',title:'The nitrogen cycle',subtitle:'Making atmospheric nitrogen available to living organisms',flow:['Nitrogen fixation','Nitrification','Assimilation','Food-web transfer','Ammonification','Denitrification'],
      sections:[{heading:'Key processes',points:['Nitrogen fixation converts atmospheric N₂ into ammonia or related usable nitrogen compounds, by certain microbes or through lightning and industry.','Nitrification: soil bacteria convert ammonium to nitrite and then nitrate.','Assimilation: plants absorb nitrate or ammonium and build nitrogen-containing molecules such as proteins.','Animals obtain nitrogen by eating plants or other animals.','Ammonification: decomposers convert organic nitrogen in wastes and dead matter to ammonium.','Denitrification: certain bacteria convert nitrate back into nitrogen gas, returning it to the atmosphere.']}] 
    },
    {
      subject:'Biology',title:'The oxygen cycle',subtitle:'Oxygen moves between the atmosphere, water and living systems',flow:['Photosynthesis releases O₂','Oxygen in air & water','Respiration','Decomposition / combustion','Photosynthesis replenishes O₂'],
      sections:[{heading:'Key processes',points:['Photosynthetic organisms release oxygen when they split water during photosynthesis.','Plants, animals and many microbes use oxygen in aerobic respiration.','Decomposition and combustion also consume oxygen in many conditions.','Oxygen cycles through the atmosphere, hydrosphere, rocks and living organisms.']}] 
    },
    {
      subject:'Biology',title:'Cell organelles — structure and functions',subtitle:'Eukaryotic cell atlas · hover an organelle for its role',diagram:'cell-atlas',
      sections:[{heading:'Main organelles and cell structures',points:['Cell membrane: selectively controls movement into and out of the cell.','Cell wall: rigid support outside the membrane in plants, fungi and many other organisms; plant walls contain cellulose.','Cytoplasm: watery matrix where many cellular reactions occur and organelles are suspended.','Nucleus: contains most of the cell’s DNA and coordinates gene expression.','Nucleolus: makes ribosomal subunits.','Mitochondria: carry out most aerobic cellular respiration and make much of the cell’s ATP.','Ribosomes: build proteins.','Rough endoplasmic reticulum: makes and begins processing many proteins for membranes or secretion.','Smooth endoplasmic reticulum: lipid synthesis and other functions, including detoxification in some cells.','Golgi apparatus: modifies, sorts and packages proteins and lipids.','Lysosomes: enzyme-filled compartments that digest and recycle materials; especially prominent in many animal cells.','Vacuoles: storage compartments; plant cells usually have a large central vacuole that helps maintain turgor.','Chloroplasts: photosynthesis in plants and algae; contain chlorophyll.','Other plastids: for example, chromoplasts contain pigments and leucoplasts store materials.','Peroxisomes: break down fatty acids and help detoxify harmful substances.','Cytoskeleton: protein fibres that help cell shape, internal transport and movement.','Centrosome / centrioles: help organise microtubules in many animal cells.','Cilia and flagella: hair-like or whip-like cell projections used for movement or moving fluid across a cell surface.','Nuclear envelope and pores: double membrane around the nucleus with pores controlling exchange with the cytoplasm.','Chromatin / chromosomes: DNA and associated proteins carrying genetic information.','Nucleoid and plasmids (prokaryotes): the nucleoid holds the main DNA molecule; plasmids are smaller DNA circles that may carry additional genes.','Cell junctions / plasmodesmata: structures that connect neighbouring animal or plant cells.','Vesicles: small membrane-bound sacs used for transport and storage.'],note:'Not every cell contains every listed organelle. Prokaryotic cells do not have a membrane-bound nucleus or the membrane-bound organelles found in eukaryotic cells.'}]
    },
    {
      subject:'Biology',title:'Plant cell vs animal cell',subtitle:'Shared eukaryotic structures and key differences',diagram:'plant-animal',
      compare:{headers:['Feature','Typical plant cell','Typical animal cell'],rows:[['Cell wall','Present (cellulose)','Absent'],['Chloroplasts','Present in photosynthetic cells','Absent'],['Large central vacuole','Usually present','Usually absent; smaller vesicles/vacuoles may occur'],['Shape','Often more regular due to wall','Often more flexible / varied'],['Centrioles','Absent in many higher plant cells','Present in many animal cells'],['Lysosomes','Lytic vacuoles perform many similar functions','Commonly present']]},
      sections:[{heading:'Structures shared by both',points:['Both have a cell membrane, cytoplasm, nucleus, mitochondria, ribosomes, endoplasmic reticulum and Golgi apparatus.','Both carry out cellular respiration and use DNA to store genetic information.']}]
    },
    {
      subject:'Biology',title:'Classification of living organisms',subtitle:'Five-kingdom overview and taxonomic hierarchy',
      compare:{headers:['Kingdom','Main features (school-level overview)','Examples'],rows:[['Monera','Prokaryotic, usually unicellular','E. coli, cyanobacteria'],['Protista','Mostly unicellular eukaryotes','Amoeba, Paramecium, Euglena'],['Fungi','Eukaryotic; absorb nutrients; cell walls usually contain chitin','Yeast, Rhizopus, mushroom'],['Plantae','Multicellular; photosynthetic members; cellulose cell walls','Moss, fern, mango'],['Animalia','Multicellular; ingest food; no cell walls','Earthworm, fish, human']]},
      sections:[{heading:'Taxonomic hierarchy',equation:'Kingdom → Phylum / Division → Class → Order → Family → Genus → Species',body:'Phylum is commonly used for animals; division is commonly used for plants in the school-level classification scheme.',points:['As you move down the hierarchy, organisms share more characteristics and the groups become more specific.','A species is the basic unit of classification.','Scientific names use binomial nomenclature: Genus (capitalised) + species (lowercase), usually italicised.','Examples: Homo sapiens, Mangifera indica.']},
        {heading:'Major animal phyla and examples',points:['Porifera — sponges.','Cnidaria (Coelenterata) — Hydra, jellyfish.','Platyhelminthes — Planaria, tapeworm.','Nematoda (Aschelminthes) — Ascaris (roundworm).','Annelida — earthworm, leech.','Arthropoda — cockroach, butterfly, prawn.','Mollusca — snail, octopus.','Echinodermata — starfish.','Chordata — fish, frog, bird, human.']},
        {heading:'Major plant divisions and examples',points:['Thallophyta — Spirogyra and other simple algae (traditional school grouping).','Bryophyta — mosses and liverworts.','Pteridophyta — ferns.','Gymnosperms — Pinus (pine), Cycas.','Angiosperms — flowering plants such as mango and wheat.']},
        {heading:'Example of the hierarchy: human',equation:'Animalia → Chordata → Mammalia → Primates → Hominidae → Homo → Homo sapiens',body:'This traces one organism from a broad kingdom to its species.'}]
    },
    {
      subject:'Biology',title:'Levels of biological organisation',subtitle:'From the smallest living unit to the whole organism',flow:['Cell','Tissue','Organ','Organ system','Organism'],
      sections:[{heading:'Animal example',body:'Muscle cell → muscle tissue → heart → circulatory system → human organism.',points:['Cells are the basic structural and functional units of life.','A tissue is a group of similar cells performing a common function.','An organ contains different tissues working together.','An organ system is a group of organs coordinating major functions.','Organ systems work together to maintain the organism.']},{heading:'Plant example',body:'Palisade cell → photosynthetic tissue → leaf → shoot system → plant organism.'}]
    }
  ];

  const geometry = {
    'unit-circle': {title:'Unit-circle approach to sin²θ + cos²θ = 1',caption:'On a unit circle the radius is 1. The horizontal coordinate is cos θ and the vertical coordinate is sin θ, so the Pythagorean theorem gives cos²θ + sin²θ = 1.',parts:[['cos θ','Horizontal coordinate of the point on the unit circle.'],['sin θ','Vertical coordinate of the point on the unit circle.'],['1','The unit radius is the hypotenuse of the right triangle.']]},
    'square-three': {title:'Area model for (a + b + c)²',caption:'Splitting a square of side a + b + c into a 3-by-3 grid creates three square areas and two copies of each pairwise rectangle.',parts:[['a²','Square region with side a.'],['b²','Square region with side b.'],['c²','Square region with side c.'],['2ab','Two matching rectangles each have area ab.'],['2ac','Two matching rectangles each have area ac.'],['2bc','Two matching rectangles each have area bc.']]},
    'square-sum': {title:'Area model for (a + b)²',caption:'The large square has side (a + b). Splitting each side into a and b creates four rectangles whose areas add to the full square.',parts:[['a²','The a-by-a square has area a².'],['ab','The first a-by-b rectangle has area ab.'],['ab','The second b-by-a rectangle also has area ab.'],['b²','The small b-by-b square has area b².']]},
    'square-difference': {title:'Area model for (a − b)²',caption:'Start with an a-by-a square. Removing two strips of area ab removes the corner square b² twice, so add one b² back.',parts:[['a²','Start with the full square of area a².'],['−ab','Remove the horizontal strip of area ab.'],['−ab','Remove the vertical strip of area ab.'],['+b²','The corner of area b² was subtracted twice, so restore it once.']]},
    'difference-squares': {title:'Rearranging a² − b²',caption:'The area left after removing a b-by-b square from an a-by-a square can be rearranged into a rectangle with sides (a − b) and (a + b).',parts:[['a²','Area of the original large square.'],['b²','Area of the square removed.'],['a − b','One side of the rearranged rectangle.'],['a + b','The other side of the rearranged rectangle.']]},
    'squared-binomial-difference': {title:'Difference of two squared binomials',caption:'The larger square has side a + b and the smaller has side a − b. Their area difference factors into (2b)(2a) = 4ab.',parts:[['(a + b)²','Area of the larger square.'],['(a − b)²','Area of the smaller square removed.'],['2a','One side of the rearranged rectangle.'],['2b','The other side of the rearranged rectangle.']]},
    'square-ending-5': {title:'Why numbers ending in 5 are quick to square',caption:'Write the number as 10a + 5. Expanding gives 100a(a + 1) + 25, so multiply a by its successor and append 25.',parts:[['10a','The tens part of the number.'],['5','The units digit is fixed at 5.'],['a(a + 1)','The tens digit multiplied by its successor.'],['25','The final two digits of the square.']]},
    'next-square': {title:'Consecutive squares differ by an odd strip',caption:'When an n-by-n square grows to an (n + 1)-by-(n + 1) square, the added L-shaped border has area 2n + 1.',parts:[['n²','The original n-by-n square.'],['n','The added strip along one side.'],['n','The added strip along the adjacent side.'],['1','The corner square counted once.']]},
    'next-cube': {title:'The extra volume between consecutive cubes',caption:'Increasing a cube from edge length n − 1 to edge length n adds a shell. The difference is the exact polynomial shown below.',parts:[['(n − 1)³','Volume of the smaller, previous cube.'],['3n² − 3n + 1','The additional volume needed to reach the next cube.'],['n³','Volume of the larger cube after adding the shell.']]},
    'sum-cubes-factor': {title:'Sum of cubes: factor form',caption:'The product on the right expands to a³ + b³ because the mixed terms cancel in pairs.',parts:[['a³ + b³','Sum of the two cube terms.'],['a + b','The linear factor.'],['a² − ab + b²','The quadratic factor; its negative middle term causes cancellation.']]},
    'three-cube-identity': {title:'Three-variable cube identity',caption:'This identity factors a³ + b³ + c³ − 3abc. When the sum a + b + c is zero, the left expression is zero.',parts:[['a + b + c','First factor.'],['a² + b² + c² − ab − bc − ca','Second factor.'],['3abc','When a + b + c = 0, the cube sum equals 3abc.']]},
    'cube-binomial-difference': {title:'Volume terms in (a − b)³',caption:'The binomial expansion contains alternating signed terms. The coefficients 3 count three equal cuboids in each mixed-volume group.',parts:[['a³','Keep the full a-by-a-by-a cube.'],['−3a²b','Subtract three cuboids each with volume a squared times b.'],['+3ab²','Add three cuboids each with volume a times b squared.'],['−b³','Subtract the b-by-b-by-b cube.']]},
    'cube-sum': {title:'Volume model for (a + b)³',caption:'A cube with edge a + b can be partitioned into smaller cubes and cuboids. This schematic groups equal-volume pieces; coefficients count how many matching pieces occur.',parts:[['a³','One a-by-a-by-a cube.'],['3a²b','Three cuboids with dimensions a × a × b.'],['3ab²','Three cuboids with dimensions a × b × b.'],['b³','One b-by-b-by-b cube.']]},
    'cube-difference': {title:'Cube difference and factorisation',caption:'The difference between two cube volumes can be factored. Multiplying (a − b)(a² + ab + b²) cancels all mixed terms and leaves a³ − b³.',parts:[['a³','Volume of the larger a-cube.'],['−b³','Subtract the smaller b-cube.'],['a − b','Difference of the edge lengths.'],['a² + ab + b²','The quadratic factor that completes the product.']]},
    'pythagorean': {title:'Pythagorean area proof',caption:'For a right triangle, the square built on the hypotenuse has the same area as the two squares built on the perpendicular sides combined.',parts:[['a²','Area of the square on one perpendicular side.'],['b²','Area of the square on the other perpendicular side.'],['c²','Area of the square on the hypotenuse.']]}
  };

  window.ASTRA_VAULT_STUDY_CONTENT = {formulas, guides, geometry};
})();
