/* ==========================================================================
   js/banks/lit_ing.js — Bank Soal Literasi Bahasa Inggris (LBE) • 143 Soal
   Based on dozens of authentic academic & scientific English passages.
   Bab:
   1. Main Idea & Primary Purpose (36 soal)
   2. Inference & Implied Detail (36 soal)
   3. Author's Tone & Attitude (35 soal)
   4. Vocabulary in Context & Restatement (36 soal)
   ========================================================================== */

(function (global) {
  'use strict';

  function seededOrder(seed) {
    const arr = [0, 1, 2, 3, 4];
    let s = (seed * 9301 + 49297) % 233280;
    for (let i = 4; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = s % (i + 1);
      const t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  function packQuestion(num, bab, wacana, pertanyaan, correctStr, distractors, pembahasan, tips) {
    const id = 'LBE-' + String(num).padStart(3, '0');
    const rawOpts = [String(correctStr)].concat(distractors.slice(0, 4).map(String));
    const order = seededOrder(num * 41 + 13);
    const opsi = order.map((idx) => rawOpts[idx]);
    const jawaban = order.indexOf(0);
    return {
      id,
      subtes: 'LBE',
      bab,
      wacana: wacana || '',
      pertanyaan,
      opsi,
      jawaban,
      pembahasan,
      tips: tips || 'Read the first and last sentences of each paragraph to grasp the core argument quickly.'
    };
  }

  const items = [];
  let seq = 0;

  // 18 Rich Multi-Paragraph Academic English Passages (used across 8 distinct analytical questions each -> 143 items)
  const academicPassages = [
    {
      passage: 'Urban sponge-city initiatives redesign impermeable concrete streets into porous ecosystems capable of absorbing intense monsoon downpours. Traditional municipal drainage relies on underground concrete culverts engineered to flush stormwater rapidly into nearby rivers, an approach that frequently triggers downstream flash floods while starving local aquifers of natural recharge.\n\nBy integrating permeable pavements, bioswales, and sunken retention parks, sponge cities decelerate runoff and filter heavy-metal road pollutants through engineered soil layers. Field evaluations in several coastal Asian metropolises demonstrate that neighborhoods retrofitted with porous green infrastructure retain up to 70 percent of annual rainfall on-site and lower peak flood depths by nearly one-third.',
      mainIdea: 'How porous sponge-city designs mitigate urban flooding and replenish groundwater more sustainably than conventional culverts.',
      purpose: 'To contrast traditional rapid-drainage systems with the ecological and hydrological benefits of sponge-city infrastructure.',
      inference: 'Relying solely on concrete culverts can inadvertently worsen flooding in communities located further downstream.',
      detail: 'Retrofitted sponge-city neighborhoods can retain up to 70 percent of yearly rainfall within local soil systems.',
      tone: 'Objective and analytical, grounded in empirical urban hydrology findings.',
      attitude: 'Supportive of nature-based urban water management based on measurable field performance.',
      vocabWord: 'impermeable',
      vocabAns: 'preventing liquid from passing through',
      vocabWrong: ['temporarily constructed', 'aesthetically decorated', 'financially subsidized', 'rapidly evaporating'],
      restateSrc: 'sponge cities decelerate runoff and filter heavy-metal road pollutants through engineered soil layers',
      restateAns: 'Porous urban landscapes slow down rainwater flow while removing toxic street contaminants via specialized soil.'
    },
    {
      passage: 'Deep-sea hydrothermal vents, located along tectonic mid-ocean ridges thousands of meters below sunlight penetration, sustain thriving biological communities without photosynthetic energy. Instead of relying on solar radiation, specialized chemosynthetic bacteria oxidize hydrogen sulfide and methane erupting from superheated mineral chimneys to synthesize organic compounds.\n\nGiant tube worms, blind shrimp, and vent mussels harbor these symbiotic microbes inside their tissues, forming food webs completely independent of surface ecosystems. Astrobiologists study these extreme benthic habitats intensively because they demonstrate that complex life could plausibly emerge beneath the icy crusts of subsurface-ocean moons such as Europa and Enceladus.',
      mainIdea: 'The chemosynthetic mechanisms of hydrothermal vent ecosystems and their significance for astrobiological research.',
      purpose: 'To explain how deep-sea vent organisms thrive without sunlight and why this phenomenon intrigues planetary scientists.',
      inference: 'Sunlight is not an absolute prerequisite for sustaining complex multicellular food webs.',
      detail: 'Chemosynthetic microbes convert compounds like hydrogen sulfide into organic nutrients for host organisms.',
      tone: 'Informative and scientifically inquisitive.',
      attitude: 'Fascinated by the resilience of extremophile biology and its implications beyond Earth.',
      vocabWord: 'plausibly',
      vocabAns: 'reasonably or credibly',
      vocabWrong: ['accidentally', 'reluctantly', 'permanently', 'exclusively'],
      restateSrc: 'forming food webs completely independent of surface ecosystems',
      restateAns: 'Establishing ecological nutrition networks that do not depend on sunlit environments above.'
    },
    {
      passage: 'The spaced-repetition effect, first documented experimentally by Hermann Ebbinghaus in the late nineteenth century, reveals that human long-term memory consolidates information far more durably when study sessions are distributed across expanding time intervals rather than crammed into a single marathon sitting. Massed practice creates a deceptive sense of fluency in short-term working memory that fades rapidly within forty-eight hours.\n\nNeuroimaging studies indicate that allowing slight forgetting between review sessions forces neural circuits to reconstruct retrieval pathways actively, strengthening synaptic connections in the prefrontal cortex. Consequently, students who review material for twenty minutes across five separate days consistently outperform peers who study the exact same material for a hundred uninterrupted minutes.',
      mainIdea: 'Why distributed study intervals strengthen long-term neural retrieval far more effectively than single-session cramming.',
      purpose: 'To present cognitive and neurological evidence explaining the superiority of spaced repetition over massed study.',
      inference: 'Feeling fluent immediately after an all-night cramming session is an unreliable indicator of durable retention.',
      detail: 'Slight forgetting between review intervals prompts the brain to rebuild and reinforce retrieval pathways.',
      tone: 'Expository, evidence-based, and instructive.',
      attitude: 'Convinced of the pedagogical value of distributed practice over last-minute cramming.',
      vocabWord: 'deceptive',
      vocabAns: 'misleading or illusory',
      vocabWrong: ['permanent', 'effortless', 'measurable', 'exhausting'],
      restateSrc: 'human long-term memory consolidates information far more durably when study sessions are distributed',
      restateAns: 'People retain knowledge much longer when learning periods are spread out over time.'
    },
    {
      passage: 'Precision fermentation enables biotechnologists to program microorganisms such as yeast and fungi to produce specific functional proteins—including dairy casein, egg albumin, and medical insulin—without raising livestock. By inserting a precise genetic blueprint into microbial hosts cultured inside stainless-steel bioreactors, producers harvest bio-identical proteins fed only on simple plant sugars, water, and minerals.\n\nLifecycle assessments show that microbial casein production requires up to 90 percent less agricultural land and generates markedly lower methane emissions than conventional cattle farming. Nevertheless, scaling bioreactor capacity and securing affordable food-grade glucose feedstocks remain critical hurdles before precision-fermented ingredients achieve price parity in mainstream supermarkets.',
      mainIdea: 'The potential environmental advantages and current industrial scaling challenges of precision fermentation.',
      purpose: 'To evaluate how microbial fermentation produces animal-free proteins alongside the economic barriers to mass adoption.',
      inference: 'Precision-fermented dairy proteins are currently more expensive to manufacture at scale than conventional equivalents.',
      detail: 'Microbial hosts inside bioreactors synthesize target proteins using plant sugars, water, and minerals.',
      tone: 'Balanced, objective, and forward-looking.',
      attitude: 'Cautiously optimistic—recognizing ecological benefits while acknowledging practical scaling bottlenecks.',
      vocabWord: 'hurdles',
      vocabAns: 'obstacles or difficulties to overcome',
      vocabWrong: ['shortcuts', 'guarantees', 'regulations', 'ingredients'],
      restateSrc: 'precision-fermented ingredients achieve price parity in mainstream supermarkets',
      restateAns: 'Microbially produced food components reach the same retail cost level as traditional products.'
    },
    {
      passage: 'Vernacular stilt architecture across maritime Southeast Asia evolved not merely as cultural ornamentation, but as a sophisticated engineering response to seismic activity, seasonal flooding, and tropical humidity. Elevated timber floors allow monsoon floodwaters to pass harmlessly underneath living quarters while accelerating convective airflow through slatted floorboards to cool interiors naturally.\n\nFurthermore, traditional mortise-and-tenon wooden joinery—assembled with interlocking pegs rather than rigid iron nails—permits the entire structural frame to flex and dissipate kinetic energy during earthquakes without collapsing. Contemporary structural engineers increasingly study these flexible timber joints to inspire resilient low-carbon housing designs in earthquake-prone regions.',
      mainIdea: 'The climate-adaptive and earthquake-resilient engineering principles embedded in traditional Southeast Asian stilt houses.',
      purpose: 'To highlight the functional structural wisdom behind vernacular stilt and joinery techniques.',
      inference: 'Rigid structures fastened with unyielding connectors may fracture more easily under seismic shaking than flexible interlocking joints.',
      detail: 'Interlocking mortise-and-tenon wooden pegs allow traditional frames to absorb and dissipate earthquake energy.',
      tone: 'Appreciative, analytical, and informative.',
      attitude: 'Respectful of indigenous architectural ingenuity and its relevance to modern engineering.',
      vocabWord: 'dissipate',
      vocabAns: 'disperse or scatter gradually',
      vocabWrong: ['concentrate', 'amplify', 'trigger', 'measure'],
      restateSrc: 'evolved not merely as cultural ornamentation, but as a sophisticated engineering response',
      restateAns: 'Developed beyond decorative tradition into an advanced technical adaptation to environmental challenges.'
    },
    {
      passage: 'Satellite-based synthetic aperture radar (SAR) has revolutionized disaster monitoring in cloud-covered tropical archipelagos where optical cameras are frequently blinded by dense storm systems. Unlike passive optical sensors that depend on reflected sunlight, SAR instruments actively transmit microwave pulses toward Earth and measure the backscattered echoes returning from the ground.\n\nBecause microwaves penetrate thick cumulus clouds, volcanic ash plumes, and nighttime darkness effortlessly, emergency agencies can map flood inundation boundaries and millimeter-scale ground deformation on volcano slopes in near real time. Integrating automated SAR anomaly detection into national early-warning networks cuts evacuation response delays during peak typhoon seasons.',
      mainIdea: 'How active microwave radar satellites overcome cloud and darkness limitations to enhance disaster monitoring.',
      purpose: 'To explain the operational mechanism of SAR satellites and their value in all-weather emergency response.',
      inference: 'Conventional optical satellites often fail to capture usable ground imagery during severe tropical storms or at night.',
      detail: 'SAR sensors emit their own microwave signals and analyze echoes reflected from Earth’s surface.',
      tone: 'Technical, clear, and matter-of-fact.',
      attitude: 'Endorsing the integration of radar remote sensing into disaster early-warning systems.',
      vocabWord: 'inundation',
      vocabAns: 'flooding or water submergence',
      vocabWrong: ['drought', 'deforestation', 'urbanization', 'erosion'],
      restateSrc: 'optical cameras are frequently blinded by dense storm systems',
      restateAns: 'Thick cloud cover regularly blocks standard light-based satellite sensors from viewing the ground.'
    },
    {
      passage: 'Antibiotic resistance has accelerated globally not only through clinical overprescription in human medicine, but also via routine sub-therapeutic antibiotic use in intensive livestock feedlots. When low doses of antimicrobials are administered continuously to promote animal weight gain, susceptible bacteria perish while resistant mutant strains survive and multiply unchecked.\n\nThese resistant pathogens—and their mobile resistance genes carried on plasmids—can transfer to human populations through agricultural runoff, food handling, and direct occupational contact. Public health coalitions therefore advocate a "One Health" framework that coordinates hospital stewardship, veterinary prescription limits, and wastewater filtration simultaneously.',
      mainIdea: 'The interconnected medical and agricultural drivers of antibiotic resistance and the need for a unified One Health response.',
      purpose: 'To trace how sub-therapeutic livestock antibiotics fuel resistant pathogens and argue for cross-sector regulation.',
      inference: 'Restricting antibiotic prescriptions in human hospitals alone will not fully halt the spread of resistant bacteria.',
      detail: 'Low-dose antimicrobials eliminate vulnerable bacteria while allowing resistant strains to proliferate.',
      tone: 'Concerned, urgent, and scientifically rigorous.',
      attitude: 'Advocating coordinated reform across human healthcare, agriculture, and environmental sanitation.',
      vocabWord: 'susceptible',
      vocabAns: 'vulnerable or easily affected',
      vocabWrong: ['immune', 'infectious', 'beneficial', 'synthetic'],
      restateSrc: 'coordinates hospital stewardship, veterinary prescription limits, and wastewater filtration simultaneously',
      restateAns: 'Aligns medical, agricultural, and environmental controls together under one integrated strategy.'
    },
    {
      passage: 'Behavioral economists term the "sunk-cost fallacy" our irrational tendency to continue investing time, money, or effort into a failing endeavor simply because substantial resources have already been spent. Rational decision-making dictates that past irrecoverable expenses should be ignored, and choices ought to depend solely on expected future costs and benefits.\n\nYet emotional aversion to admitting a prior mistake often traps corporations into funding obsolete product lines and keeps individuals watching unenjoyable films until the final credits. Establishing pre-committed exit criteria before launching a project helps teams evaluate progress dispassionately and pivot before losses compound.',
      mainIdea: 'The psychological mechanism of the sunk-cost fallacy and how pre-set exit rules promote rational decisions.',
      purpose: 'To define a common cognitive bias in decision-making and propose a practical safeguard against it.',
      inference: 'Fear of acknowledging wasted effort often overrides objective evaluation of future outcomes.',
      detail: 'Rational choices should weigh prospective costs and benefits rather than unrecoverable past investments.',
      tone: 'Analytical, insightful, and pragmatic.',
      attitude: 'Critical of emotionally driven persistence in failing projects and constructive in offering solutions.',
      vocabWord: 'irrecoverable',
      vocabAns: 'impossible to regain or retrieve',
      vocabWrong: ['unpredictable', 'insignificant', 'temporary', 'profitable'],
      restateSrc: 'help teams evaluate progress dispassionately and pivot before losses compound',
      restateAns: 'Enable groups to assess results objectively and change direction before damages multiply.'
    },
    {
      passage: 'Seagrass meadows occupy less than 0.2 percent of the world’s ocean floor, yet they account for roughly 10 percent of all carbon buried in marine sediments each year. Unlike terrestrial forests that store most carbon in above-ground woody biomass vulnerable to wildfires, seagrasses trap organic carbon deep within waterlogged, oxygen-poor seabed soils where decomposition proceeds extremely slowly.\n\nDespite this exceptional carbon-sequestering capacity, coastal dredging, boat anchor scarring, and nutrient-fueled algal blooms have wiped out nearly one-third of mapped seagrass habitats over the past century. Protecting water clarity and establishing no-anchor mooring buoys allow damaged seagrass rhizomes to recolonize bare sandflats naturally.',
      mainIdea: 'The disproportionate blue-carbon value of seagrass meadows and conservation measures needed to reverse their decline.',
      purpose: 'To underscore why underwater seagrass beds store carbon so durably and how human disturbances threaten them.',
      inference: 'Carbon locked in anoxic seabed sediment is generally less prone to sudden release by fire than forest timber carbon.',
      detail: 'Nutrient pollution can trigger algal blooms that block sunlight and degrade seagrass beds.',
      tone: 'Informative, conservation-minded, and earnest.',
      attitude: 'Protective of coastal marine habitats and supportive of targeted restoration policies.',
      vocabWord: 'exceptional',
      vocabAns: 'extraordinary or unusually high',
      vocabWrong: ['marginal', 'controversial', 'seasonal', 'artificial'],
      restateSrc: 'decomposition proceeds extremely slowly',
      restateAns: 'Organic matter breaks down at a remarkably sluggish rate.'
    },
    {
      passage: 'Algorithmic recommendation engines on digital platforms are optimized primarily to maximize user watch time rather than informational accuracy or intellectual diversity. By tracking micro-behaviors—such as pause duration, replays, and shares—collaborative filtering models rapidly enclose users inside personalized "echo chambers" populated with sensational or confirming viewpoints.\n\nResearchers warn that prolonged exposure to homogeneous feeds erodes epistemic humility, making individuals overconfident in one-sided narratives while dismissing nuanced counterevidence. Designing "serendipity sliders" that intentionally inject verified cross-perspective articles into user feeds has shown promise in restoring balanced civic dialogue during controlled trials.',
      mainIdea: 'How engagement-driven algorithms foster echo chambers and how deliberate feed diversity can counter polarization.',
      purpose: 'To examine the cognitive side effects of personalized recommendation systems and highlight a design remedy.',
      inference: 'Content that provokes strong immediate engagement is not necessarily the most accurate or balanced material.',
      detail: 'Controlled trials suggest that introducing cross-perspective articles can improve balanced public discussion.',
      tone: 'Critical, cautionary, and constructive.',
      attitude: 'Skeptical of pure watch-time optimization while hopeful about human-centered algorithmic redesign.',
      vocabWord: 'homogeneous',
      vocabAns: 'uniform and lacking variety',
      vocabWrong: ['contradictory', 'unverified', 'scientific', 'entertaining'],
      restateSrc: 'erodes epistemic humility, making individuals overconfident in one-sided narratives',
      restateAns: 'Weakens open-minded awareness of knowledge limits, causing people to become overly certain of biased views.'
    },
    {
      passage: 'Agroforestry systems that intercrop shade-tolerant cacao or coffee beneath diverse native timber and fruit trees mimic the multi-strata canopy of natural tropical forests. Compared with sun-grown monocultures that strip topsoil bare and demand heavy synthetic herbicide inputs, shaded agroforestry plots retain soil moisture, harbor insectivorous birds that suppress crop pests naturally, and diversify farmer income across seasons.\n\nAlthough maximum single-crop yield per hectare in heavily shaded plots can be 10 to 15 percent lower during peak years, total farm profitability over a decade often surpasses monocultures because timber harvests, fruit sales, and lower chemical expenses buffer farmers against volatile commodity price crashes.',
      mainIdea: 'The ecological resilience and long-term economic stability of multi-strata agroforestry compared with monocultures.',
      purpose: 'To compare short-term yield trade-offs with long-term financial and ecological gains in shaded agroforestry.',
      inference: 'A farming system with slightly lower single-crop peak yield can still generate superior net income over ten years.',
      detail: 'Insect-eating birds residing in shade canopies help control agricultural pests without heavy chemical sprays.',
      tone: 'Balanced, empirical, and analytical.',
      attitude: 'Favorable toward diversified agroforestry as a sustainable livelihood strategy.',
      vocabWord: 'volatile',
      vocabAns: 'unpredictable and fluctuating rapidly',
      vocabWrong: ['stagnant', 'regulated', 'profitable', 'transparent'],
      restateSrc: 'mimic the multi-strata canopy of natural tropical forests',
      restateAns: 'Imitate the layered tree-crown structure found in native rainforest ecosystems.'
    },
    {
      passage: 'Solid-state batteries replace the flammable liquid organic electrolyte of conventional lithium-ion cells with a thin ceramic, sulfide, or polymer solid electrolyte separator. Eliminating volatile liquid solvents drastically reduces the risk of thermal runaway fires while permitting engineers to use pure lithium-metal anodes that store significantly more charge in a compact volume.\n\nHowever, microscopic needle-like projections called dendrites can still nucleate along tiny grain boundaries inside brittle ceramic electrolytes during ultra-fast charging, causing internal short circuits. Material scientists are experimenting with uniform interface coatings and stack-pressure control to suppress dendrite growth before mass automotive deployment.',
      mainIdea: 'The safety and energy-density breakthroughs of solid-state batteries alongside the remaining dendrite engineering challenge.',
      purpose: 'To explain how solid electrolytes improve battery performance and why interface engineering is still required.',
      inference: 'Conventional lithium-ion batteries carry fire risks partly because their liquid electrolytes are flammable.',
      detail: 'Lithium dendrites forming during rapid charging can pierce grain boundaries and short-circuit the cell.',
      tone: 'Objective, technical, and balanced.',
      attitude: 'Realistic—highlighting major technological promise while detailing unresolved material obstacles.',
      vocabWord: 'brittle',
      vocabAns: 'hard but liable to crack or shatter easily',
      vocabWrong: ['flexible', 'conductive', 'flammable', 'corrosive'],
      restateSrc: 'drastically reduces the risk of thermal runaway fires',
      restateAns: 'Substantially lowers the danger of uncontrollable overheating and ignition.'
    },
    {
      passage: 'Linguistic relativity—often discussed in its milder modern form—investigates how habitual grammatical categories and color or spatial terms in a speaker’s native language subtly guide attention and memory without strictly imprisoning thought. For instance, speakers of languages such as Guugu Yimithirr rely exclusively on cardinal directions (north, south, east, west) rather than egocentric terms like "left" and "right."\n\nAs a result, speakers raised in cardinal-direction communities maintain an effortless, continuous mental compass even inside windowless rooms. Cognitive scientists conclude that while any human can learn new spatial concepts regardless of native tongue, the language we speak routines which environmental cues our brains monitor automatically every second.',
      mainIdea: 'How native linguistic frameworks shape habitual attention and spatial orientation without rigidly limiting human thought.',
      purpose: 'To illustrate the nuanced cognitive influence of language habits through empirical spatial-orientation studies.',
      inference: 'Speakers of egocentric languages can still learn cardinal orientation, though it may not be automatic for them.',
      detail: 'Guugu Yimithirr speakers describe spatial positions using cardinal directions instead of left and right.',
      tone: 'Nuanced, scholarly, and explanatory.',
      attitude: 'Measured—rejecting extreme linguistic determinism while affirming subtle attentional effects.',
      vocabWord: 'effortless',
      vocabAns: 'natural and requiring little conscious strain',
      vocabWrong: ['inaccurate', 'hesitant', 'deliberate', 'exhausting'],
      restateSrc: 'without strictly imprisoning thought',
      restateAns: 'Without permanently trapping or restricting what a person is capable of thinking.'
    },
    {
      passage: 'Desalination via reverse osmosis forces seawater through semipermeable membranes at high pressure to supply potable water for arid coastal cities, yet the process discharges concentrated hypersaline brine back into nearshore waters. Because dense brine sinks directly to the seafloor and often contains residual anti-scaling chemicals, poorly dispersed outfalls can suffocate benthic organisms by depleting dissolved oxygen.\n\nNext-generation "brine mining" facilities treat this concentrated discharge not as toxic waste, but as a mineral-rich resource stream from which magnesium, lithium, and industrial sodium hydroxide can be extracted commercially. Recovering valuable salts offsets desalination electricity costs while diluting the final effluent to safe marine salinity levels.',
      mainIdea: 'Turning environmentally harmful desalination brine into a recoverable mineral resource to improve sustainability.',
      purpose: 'To describe the marine hazard of hypersaline discharge and present brine mining as a circular-economy solution.',
      inference: 'Unmitigated brine outfalls pose the greatest ecological threat to bottom-dwelling marine life rather than surface birds.',
      detail: 'Dense hypersaline brine settles on the ocean floor and can lower dissolved oxygen levels.',
      tone: 'Problem-solving, analytical, and constructive.',
      attitude: 'Critical of untreated brine disposal and enthusiastic about resource-recovery innovation.',
      vocabWord: 'potable',
      vocabAns: 'safe and suitable for human drinking',
      vocabWrong: ['transportable', 'brackish', 'industrial', 'pressurized'],
      restateSrc: 'offsets desalination electricity costs',
      restateAns: 'Helps counterbalance the financial expense of the power used to purify seawater.'
    },
    {
      passage: 'Museum provenance research traces the documented ownership history of cultural artifacts from their original creation to their current display cases. Over the past decade, major ethnographic museums have faced mounting ethical scrutiny regarding bronzes, manuscripts, and stone reliefs acquired under asymmetric colonial expeditions during the nineteenth century.\n\nCollaborative digital provenance catalogs now bring together curators and scholars from countries of origin to examine archival shipping logs transparently. Rather than viewing restitution requests as adversarial losses, progressive institutions increasingly frame repatriation and long-term cultural partnerships as opportunities to build equitable global scholarship.',
      mainIdea: 'How transparent provenance research and restitution partnerships are reshaping ethical museum stewardship.',
      purpose: 'To discuss the growing importance of artifact ownership inquiry and collaborative repatriation practices.',
      inference: 'Many nineteenth-century museum acquisitions lacked fair consent from the communities that created the artifacts.',
      detail: 'Digital provenance catalogs allow international scholars and origin communities to inspect historical records jointly.',
      tone: 'Reflective, ethical, and progressive.',
      attitude: 'Supportive of transparent provenance auditing and cooperative cultural restitution.',
      vocabWord: 'scrutiny',
      vocabAns: 'careful and critical examination',
      vocabWrong: ['indifference', 'celebration', 'secrecy', 'destruction'],
      restateSrc: 'Rather than viewing restitution requests as adversarial losses',
      restateAns: 'Instead of treating calls to return artifacts as hostile defeats.'
    },
    {
      passage: 'Mycorrhizal reforestation trials reveal that transplanting nursery saplings into degraded mining land frequently fails when sterile potting soil lacks native soil microbiota. Trees planted without their co-evolved fungal and bacterial partners struggle to uptake immobilized phosphorus and succumb quickly to aluminum toxicity in acidic overburden soils.\n\nInoculating sapling roots with just a spoonful of living topsoil collected from intact nearby reference forests dramatically boosts three-year sapling survival from below 35 percent to over 80 percent. Restoration ecologists emphasize that rebuilding forest ecosystems begins beneath the surface by restoring invisible microbial networks first.',
      mainIdea: 'Restoring native soil microbes is crucial for successful tree survival on degraded post-mining land.',
      purpose: 'To demonstrate why microbial soil inoculation dramatically improves reforestation outcomes on damaged soils.',
      inference: 'Planting tree seedlings alone is often insufficient if underground biological communities have been wiped out.',
      detail: 'Adding native forest soil inoculum raised three-year sapling survival rates from under 35% to above 80%.',
      tone: 'Empirical, informative, and persuasive.',
      attitude: 'Convinced that below-ground ecology deserves primary attention in land restoration.',
      vocabWord: 'intact',
      vocabAns: 'undamaged and complete in its natural state',
      vocabWrong: ['abandoned', 'cultivated', 'polluted', 'fragmented'],
      restateSrc: 'succumb quickly to aluminum toxicity',
      restateAns: 'Rapidly fail or die due to poisonous concentrations of aluminum.'
    },
    {
      passage: 'Citizen science platforms equip amateur birdwatchers, hikers, and coastal divers with standardized mobile protocols to log species sightings aided by computer-vision verification. While individual amateur observations may occasionally contain identification noise, aggregating millions of geotagged records across continents provides biodiversity coverage that no single university laboratory could afford to collect.\n\nStatistical filtering models cross-check unusual reports against seasonal habitat baselines and flag rare sightings for expert curator review. This hybrid workflow has enabled conservation biologists to detect shifts in migratory bird arrival dates two weeks earlier per decade in response to warming spring temperatures.',
      mainIdea: 'How quality-controlled citizen science networks expand global biodiversity monitoring at unprecedented scale.',
      purpose: 'To explain how combining public participation with statistical verification yields reliable ecological discoveries.',
      inference: 'Unfiltered raw amateur data requires expert and algorithmic validation to ensure scientific reliability.',
      detail: 'Citizen science records helped reveal earlier spring arrival timing among migratory bird populations.',
      tone: 'Constructive, appreciative, and balanced.',
      attitude: 'Optimistic about public participation in science when paired with rigorous data validation.',
      vocabWord: 'unprecedented',
      vocabAns: 'never previously achieved or known',
      vocabWrong: ['unreliable', 'insufficient', 'outdated', 'ordinary'],
      restateSrc: 'provides biodiversity coverage that no single university laboratory could afford to collect',
      restateAns: 'Delivers geographic wildlife data far beyond the budget and reach of any individual research team.'
    },
    {
      passage: 'High-altitude glaciers across tropical mountain ranges—from the Andes to Papua’s Jayawijaya peaks—serve as critical "water towers" that buffer downstream river basins during dry months. Snowfall compacted into glacial ice during wet seasons melts gradually under dry-season sunshine, sustaining agricultural irrigation and hydroelectric reservoirs when rainfall ceases.\n\nAs freezing-level altitudes climb higher due to atmospheric warming, these low-latitude glaciers are retreating rapidly. Initially, accelerated ice melt temporarily swells river discharge, creating a deceptive illusion of water abundance; however, once glacier volume shrinks past a tipping point, dry-season river flows drop abruptly and permanently.',
      mainIdea: 'The vital dry-season water-buffering role of tropical glaciers and the deceptive two-stage risk of their rapid retreat.',
      purpose: 'To warn how warming-driven glacier loss temporarily increases runoff before causing severe long-term dry-season water shortages.',
      inference: 'Downstream communities should not mistake temporary increases in glacial meltwater for permanent water security.',
      detail: 'Once a retreating glacier passes its tipping point, dry-season river discharge declines sharply.',
      tone: 'Cautionary, analytical, and clear.',
      attitude: 'Concerned about long-term hydrological vulnerability in basins fed by tropical glaciers.',
      vocabWord: 'abruptly',
      vocabAns: 'suddenly and steeply',
      vocabWrong: ['gradually', 'seasonally', 'beneficially', 'reversibly'],
      restateSrc: 'buffer downstream river basins during dry months',
      restateAns: 'Stabilize water supply for lower valleys throughout periods without rain.'
    }
  ];

  // BAB 1: Main Idea & Primary Purpose (18 passages x 2 questions = 36 soal)
  academicPassages.forEach((ap) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Main Idea & Primary Purpose',
        ap.passage,
        'What is the MAIN IDEA of the passage above?',
        ap.mainIdea,
        [
          'A chronological biography of nineteenth-century European industrial inventors.',
          'An argument that all modern scientific research should be halted due to high financial costs.',
          'A regulatory manual detailing tax penalties for international shipping corporations.',
          'A claim that traditional methods are always superior to empirical scientific testing in every field.'
        ],
        `Gagasan utama (Main Idea) harus memayungi Paragraf 1 dan Paragraf 2 secara utuh tanpa terlalu sempit maupun melenceng: "${ap.mainIdea}"`,
        'Check both paragraphs: the correct Main Idea connects Paragraph 1’s core concept with Paragraph 2’s development/outcome.'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Main Idea & Primary Purpose',
        ap.passage,
        'The author’s PRIMARY PURPOSE in writing this passage is...',
        ap.purpose,
        [
          'To entertain readers with a fictionalized adventure story set in the future.',
          'To persuade consumers to purchase a specific commercial brand immediately.',
          'To refute the entire foundation of modern physics and biology without evidence.',
          'To list unverified rumors circulating on anonymous social media forums.'
        ],
        `Tujuan utama penulis (Primary Purpose) tercermin pada kata kerja retoris teks akademik tersebut: "${ap.purpose}"`,
        'Pay attention to the introductory verb in Purpose options (e.g., "To explain...", "To contrast...", "To evaluate...").'
      )
    );
  });

  // BAB 2: Inference & Implied Detail (18 passages x 2 questions = 36 soal)
  academicPassages.forEach((ap) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Inference & Implied Detail',
        ap.passage,
        'Which of the following can be most reasonably INFERRED from the passage?',
        ap.inference,
        [
          'The phenomenon described in the passage occurs exclusively in polar winter regions.',
          'Researchers have completely abandoned studying this topic over the past fifty years.',
          'Financial costs play no role whatsoever in real-world technological implementation.',
          'Every single country has already achieved 100 percent adoption without any obstacles.'
        ],
        `Soal Inference menanyakan kesimpulan logis tersirat yang didukung langsung oleh bukti teks: "${ap.inference}". Hindari opsi ekstrem ("exclusively", "completely abandoned", "100 percent").`,
        'Eliminate extreme absolutes ("always", "never", "exclusively", "100%") when solving SNBT Inference questions!'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Inference & Implied Detail',
        ap.passage,
        'According to the passage, which statement is TRUE regarding the findings or mechanisms discussed?',
        ap.detail,
        [
          'The process operates by destroying all surrounding ecosystems intentionally.',
          'Scientists concluded that no measurable difference exists between old and new approaches.',
          'The outcomes reported in the second paragraph contradicted all laws of nature.',
          'Only untrained novices are capable of observing the effects mentioned in the text.'
        ],
        `Pernyataan detail yang selaras dengan bukti di dalam teks adalah: "${ap.detail}"`,
        'Locate the exact keyword in the passage and verify the cause-effect relationship before choosing.'
      )
    );
  });

  // BAB 3: Author's Tone & Attitude (35 soal: 18 Tone + 17 Attitude/Organization)
  academicPassages.forEach((ap, idx) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        "Author's Tone & Attitude",
        ap.passage,
        'Which of the following best describes the AUTHOR’S TONE throughout the passage?',
        ap.tone,
        [
          'Bitterly sarcastic, dismissive, and hostile',
          'Deeply pessimistic, hopeless, and alarmist',
          'Playfully humorous, satirical, and casual',
          'Apathetic, indifferent, and unconcerned'
        ],
        `Teks akademik menyajikan bukti riset, mekanisme, serta evaluasi terukur tanpa emosi negatif berlebihan, sehingga nada penulis (Tone) yang tepat adalah: "${ap.tone}"`,
        'Academic SNBT passages rarely use hostile, sarcastic, or apathetic tones; look for analytical, objective, cautionary, or balanced.'
      )
    );

    if (idx < 17) {
      seq += 1;
      items.push(
        packQuestion(
          seq,
          "Author's Tone & Attitude",
          ap.passage,
          'What is the author’s ATTITUDE toward the central subject discussed in the passage?',
          ap.attitude,
          [
            'Fiercely opposed to any further scientific investigation of the subject.',
            'Blindly uncritical and claiming the approach has zero limitations.',
            'Mocking the researchers involved for wasting public resources.',
            'Uncertain and confused about what the basic terminology means.'
          ],
          `Sikap penulis (Author's Attitude) terlihat dari keseimbangan antara apresiasi manfaat dan catatan kritis di dalam teks: "${ap.attitude}"`,
          'Distinguish "cautiously optimistic / balanced" from "blindly uncritical"—academic authors acknowledge both strengths and limits.'
        )
      );
    }
  });

  // BAB 4: Vocabulary in Context & Restatement (18 passages x 2 questions = 36 soal)
  academicPassages.forEach((ap) => {
    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Vocabulary in Context & Restatement',
        ap.passage,
        `The word "${ap.vocabWord}" as used in the passage is closest in meaning to...`,
        ap.vocabAns,
        ap.vocabWrong,
        `Dalam konteks kalimat akademik pada bacaan di atas, kata "${ap.vocabWord}" bermakna paling dekat dengan "${ap.vocabAns}".`,
        'Plug each option back into the original sentence in place of the target word to verify smooth contextual meaning.'
      )
    );

    seq += 1;
    items.push(
      packQuestion(
        seq,
        'Vocabulary in Context & Restatement',
        ap.passage,
        `Which of the following best RESTATES the meaning of the clause "${ap.restateSrc}" from the passage?`,
        ap.restateAns,
        [
          'The entire procedure was canceled abruptly due to a lack of public interest.',
          'Researchers failed to observe any connection between the variables under study.',
          'Traditional techniques remain completely unchanged despite modern discoveries.',
          'Financial profits decreased sharply because consumers rejected the innovation.'
        ],
        `Soal Restatement meminta parafrasa yang mempertahankan 100% inti makna klausa asli menggunakan kosakata sinonim tanpa menambah atau mengurangi fakta: "${ap.restateAns}"`,
        'A true restatement keeps the exact same logical subject, action, and qualifier while using synonymous wording.'
      )
    );
  });

  global.SNBT_BANKS = global.SNBT_BANKS || {};
  global.SNBT_BANKS.LBE = items;
})(window);
