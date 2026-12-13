import type {
  ChimneyServiceItem,
  ChimneyTimelineStep,
  CraftGalleryItem,
  HomeownerReview,
  HvacServiceSpec,
  TriageIssue,
} from '../types';

export const STUDIO_INFO = {
  name: 'Cascade Thermal & Hearth',
  region: 'Medford & Ashland, OR',
  serviceTowns: 'Medford, Ashland, Central Point & Grants Pass',
  phone: '(541) 555-0148',
  phoneHref: 'tel:+15415550148',
  email: 'dispatch@cascadethermal.example',
  ccbLicense: 'OR CCB #248910',
  hours: '24/7 Priority Dispatch · Mon–Sat Studio 7:00 AM–6:00 PM',
} as const;

export const STUDIO_IMAGES = {
  heroHeating: '/src/assets/images/hero_heating_hearth_1797118357728.jpg',
  heroCooling: '/src/assets/images/hero_cooling_interior_1797118358508.jpg',
  craftHeatPump: '/src/assets/images/craft_heat_pump_1797118360084.jpg',
  craftCopperHydronic: '/src/assets/images/craft_copper_hydronic_1797118363134.jpg',
  mechBefore: '/src/assets/images/mech_closet_before_1797118361764.jpg',
  mechAfter: '/src/assets/images/mech_closet_after_1797118383552.jpg',
} as const;

export const TRIAGE_ISSUES: TriageIssue[] = [
  {
    id: 'furnace-cold-air',
    label: 'Furnace Blowing Cold Air',
    shortSpec: 'Priority No-Heat · Avg 90-Min Diagnostic',
    commonCauses: [
      'Fouled flame sensor or failed silicon-nitride igniter interrupting burner lock-in',
      'High-limit switch tripped by a wildfire-smoke clogged MERV filter restricting airflow',
      'Condensate drain trap blockage on 95%+ high-efficiency condensing gas furnaces',
    ],
    typicalWindow: 'Same-day 2-hour arrival window · Most repairs completed in 1 visit',
    safetyNote:
      'If you notice a sulfur or natural gas odor near the furnace closet, shut off the unit at the breaker, exit the home, and call Avista Utilities before requesting mechanical dispatch.',
    prefillCategory: 'emergency-repair',
    prefillSystemType: 'Forced-Air Gas Furnace + Central A/C',
    prefillNotes: 'Furnace blower is running but delivering cold air. Requesting no-heat diagnostic.',
    ctaLabel: 'Dispatch / Request Estimate',
  },
  {
    id: 'heat-pump-frozen',
    label: 'Heat Pump Frozen / Loud',
    shortSpec: 'Defrost & Inverter Fault · Same-Day Service',
    commonCauses: [
      'Failed defrost control board or reversing valve during freezing Rogue Valley fog',
      'Low refrigerant charge causing ice accumulation across the evaporator or outdoor coil',
      'Worn condenser fan bearings or debris creating low-frequency vibration',
    ],
    typicalWindow: 'Priority same-day or next-morning dispatch across Rogue Valley',
    safetyNote:
      'Switch your thermostat to Emergency Heat (EM HEAT) and avoid chipping ice off coil fins with sharp tools—aluminum fins puncture easily and release refrigerant.',
    prefillCategory: 'emergency-repair',
    prefillSystemType: 'Central Heat Pump / Dual-Fuel Hybrid',
    prefillNotes: 'Heat pump unit is icing over or running unusually loud.',
    ctaLabel: 'Dispatch / Request Estimate',
  },
  {
    id: 'chimney-sweep',
    label: 'Chimney Sweep & Inspection',
    shortSpec: 'CSIA-Style Level 1 & 2 · Video Flue Scan',
    commonCauses: [
      'Stage 1–2 creosote glazing from burning Douglas fir or unseasoned local oak',
      'Cracked crown mortar, missing spark arrestor cap, or worn flashing letting rain in',
      'Sticking throat damper or negative draft pulling wood smoke into living spaces',
    ],
    typicalWindow: '75–90 minute on-site sweep with HEPA dust containment & written report',
    safetyNote:
      'Keep the fireplace unused for 24 hours prior to arrival so the firebox and ash bed are completely cool for camera inspection and rotary sweeping.',
    prefillCategory: 'chimney-service',
    prefillSystemType: 'Wood Fireplace / Chimney Flue',
    prefillNotes: 'Requesting annual chimney sweep, creosote check, and winter safety inspection.',
    ctaLabel: 'Dispatch / Request Estimate',
  },
  {
    id: 'efficiency-upgrade',
    label: 'New High-Efficiency Upgrade',
    shortSpec: 'Manual J Load Calc · Up to 98% AFUE / 22 SEER2',
    commonCauses: [
      'Aging 15+ year furnace or A/C driving steep winter gas and August electric bills',
      'Hot/cold bedroom imbalances caused by undersized legacy ductwork or unzoned floors',
      'Adding a ductless mini-split or dual-fuel heat pump eligible for Energy Trust of Oregon rebates',
    ],
    typicalWindow: '60-minute architectural load assessment · Fixed-price written proposal within 24 hours',
    safetyNote:
      'Every installation includes static pressure testing, wildfire-grade MERV-13/16 filtration sizing, permit sign-off under OR CCB #248910, and complete haul-away.',
    prefillCategory: 'system-replacement',
    prefillSystemType: 'Central Heat Pump / Dual-Fuel Hybrid',
    prefillNotes: 'Interested in a Manual J load calculation and high-efficiency Rogue Valley system quote.',
    ctaLabel: 'Dispatch / Request Estimate',
  },
];

/* Curated exclusively around the 3 most popular residential systems used in Southern Oregon */
export const HVAC_SERVICES: HvacServiceSpec[] = [
  {
    index: '01',
    title: 'Central Heat Pumps & Dual-Fuel Hybrid',
    specLine: '#1 Rogue Valley Whole-Home System · Up to 22 SEER2 · -15°F Rated',
    summary:
      'The most popular all-electric and hybrid upgrade across Medford, Central Point, and Grants Pass. Variable-speed inverter heat pumps deliver quiet cooling through 104°F August heat waves and steady warmth during 20°F valley inversions—with optional gas furnace backup.',
    deliverables: [
      'Room-by-room ACCA Manual J sizing for Southern Oregon temperature swings',
      'Custom galvanized sheet-metal plenum & sealed duct transitions',
      'Energy Trust of Oregon & federal tax-credit rebate filing included',
    ],
    warrantyNote: '12-Year Compressor · 10-Year Parts · 5-Year Craftsmanship Warranty',
    prefillCategory: 'system-replacement',
    prefillSystemType: 'Central Heat Pump / Dual-Fuel Hybrid',
    prefillNotes: 'Requesting a Central Inverter Heat Pump or Dual-Fuel Hybrid system proposal.',
    ctaLabel: 'Request Heat Pump Proposal',
  },
  {
    index: '02',
    title: 'Ductless Mini-Split Heat Pumps',
    specLine: 'Top Choice for Ashland Homes & ADUs · 54 dBA Quiet · Multi-Zone',
    summary:
      'Ideal for Ashland’s historic homes, bonus rooms, workshops, and ranch-style houses without central ductwork. Sleek wall-mounted or concealed ceiling cassettes heat and cool each room independently while cutting energy waste up to 40%.',
    deliverables: [
      'Whisper-quiet cold-climate inverter heads with independent room thermostats',
      'Architectural exterior line-hide channels matched to cedar or dark siding',
      'Clean 1-day installation with zero invasive drywall demolition',
    ],
    warrantyNote: '12-Year Parts & Compressor · Eligible for Oregon Mini-Split Rebates',
    prefillCategory: 'system-replacement',
    prefillSystemType: 'Ductless Mini-Split Heat Pump',
    prefillNotes: 'Requesting a Ductless Mini-Split quote for zoned heating and cooling.',
    ctaLabel: 'Quote Ductless Mini-Split',
  },
  {
    index: '03',
    title: 'Forced-Air Gas Furnaces & Central A/C',
    specLine: 'Most Common Existing System · 98% AFUE · 24/7 Repair & Smoke Filtration',
    summary:
      'Full diagnostics, 24/7 no-heat repair, and high-efficiency replacements for Avista natural gas furnaces and split central air conditioners. Stocked vans resolve 88% of service calls on the first visit, with optional MERV-16 wildfire smoke filtration.',
    deliverables: [
      'Digital combustion analyzer, heat exchanger camera & CO safety verification',
      'Wildfire-season MERV-13/16 media cabinet upgrades for clean indoor air',
      'Spring & Autumn 24-point tune-up plans available ($24/mo priority queue)',
    ],
    warrantyNote: '2-Year Repair Guarantee · Lifetime Heat Exchanger on New 98% Units',
    prefillCategory: 'emergency-repair',
    prefillSystemType: 'Forced-Air Gas Furnace + Central A/C',
    prefillNotes: 'Requesting gas furnace / central A/C service, repair, or replacement quote.',
    ctaLabel: 'Book Furnace & A/C Service',
  },
];

export const CHIMNEY_SERVICES: ChimneyServiceItem[] = [
  {
    index: '01',
    title: 'Wood & Gas Fireplace Service',
    specLine: 'Direct-Vent Gas · Architectural Wood Hearths · Sealed Glass',
    description:
      'Precision servicing for direct-vent gas inserts, millivolt/IPI ignition assemblies, thermopiles, and wood-burning zero-clearance hearths. We restore clean flame geometry, clear ceramic glass, and verified draft draw.',
    highlights: [
      'Gas valve manifold pressure & millivolt drop testing',
      'Ceramic glass gasket replacement and refractory panel audit',
      'Blower motor balancing and wall-thermostat calibration',
    ],
  },
  {
    index: '02',
    title: 'CSIA-Style Chimney Sweeps',
    specLine: 'HEPA Negative-Air Dust Control · Zero-Soot Guarantee',
    description:
      'Floor-to-cap creosote removal engineered for clean architectural interiors. We seal the firebox opening with commercial HEPA negative-pressure vacuums so no ash reaches your hearthstone or rugs.',
    highlights: [
      'Rotary nylon & steel-whip sweeping matched to stainless or clay liners',
      'Smoke shelf, firebox, and spark arrestor cap clearing',
      'Drop-cloth corridor protection from front entry to hearth',
    ],
  },
  {
    index: '03',
    title: 'Winter Safety Inspections',
    specLine: 'Level 1 & Level 2 Camera Scans · Insurance & Real Estate Ready',
    description:
      'High-definition internal flue video scoping that exposes hairline clay tile fractures, hidden creosote glazing, and roof flashing leaks before winter storms or home sales.',
    highlights: [
      'HD color video capture of every flue joint and mortar seam',
      'Exterior crown, chase cover, and cricket flashing waterproof check',
      'Timestamped digital inspection dossier delivered same day',
    ],
  },
];

export const CHIMNEY_TIMELINE: ChimneyTimelineStep[] = [
  {
    step: 'Step 01',
    title: 'Hearth Containment & Draft Baseline',
    duration: '15 Min',
    detail:
      'Lay canvas floor protection, establish commercial HEPA negative-pressure containment, and verify baseline firebox draft and damper geometry.',
  },
  {
    step: 'Step 02',
    title: 'Internal HD Flue Video Scan',
    duration: '20 Min',
    detail:
      'Run a 360-degree optical inspection camera up the full chimney liner to document tile seams, clearances, and creosote staging.',
  },
  {
    step: 'Step 03',
    title: 'Precision Rotary Sweep & Cap Service',
    duration: '30 Min',
    detail:
      'Remove soot and Stage 1–2 creosote deposits from flue, smoke chamber, and firebox; clear spark arrestor mesh and inspect roof flashing.',
  },
  {
    step: 'Step 04',
    title: 'Signed Safety Dossier & Burn Readiness',
    duration: '15 Min',
    detail:
      'Review high-resolution interior flue photos with you on-site and issue an OR CCB #248910 safety & insurance compliance certificate.',
  },
];

export const CRAFT_GALLERY_ITEMS: CraftGalleryItem[] = [
  {
    id: 'ashland-heat-pump',
    title: 'Ashland Hillside Inverter Heat Pump',
    location: 'Ashland, OR · 97520',
    specLine: '21.5 SEER2 · 54 dBA Quiet · Architectural Line-Hide',
    image: STUDIO_IMAGES.craftHeatPump,
    alt: 'Modern charcoal inverter heat pump outdoor condenser installed on poured concrete pad against cedar and blackened timber home exterior',
    caption:
      'Concealed matte-charcoal line-set routing, elevated snow-clearance risers, and poured architectural concrete pad designed to disappear against cedar siding.',
    metrics: [
      { label: 'Capacity at 5°F', value: '100% Rated' },
      { label: 'Sound Level', value: '54 dBA' },
      { label: 'Install Time', value: '1.5 Days' },
    ],
  },
  {
    id: 'medford-copper-manifold',
    title: 'Precision Copper Mechanical & Line-Set Header',
    location: 'East Medford, OR · 97504',
    specLine: 'Type-L Copper · Brass Isolation Valves · Strut-Mounted',
    image: STUDIO_IMAGES.craftCopperHydronic,
    alt: 'Precision parallel soldered copper piping manifold with brushed brass isolation ball valves and pressure gauges on charcoal wall',
    caption:
      'Clean parallel copper mechanical piping with independent isolation valves, pressure gauges, and rigid steel mounting built to be serviced effortlessly for decades.',
    metrics: [
      { label: 'System Efficiency', value: '96.2% AFUE' },
      { label: 'Pressure Test', value: '100 PSI / 24h' },
      { label: 'Craft Warranty', value: '5 Years' },
    ],
  },
];

export const BEFORE_AFTER_SPECS = {
  title: '1984 Furnace Closet to 98% AFUE Mechanical Showcase',
  location: 'Jacksonville / West Medford Retrofit · 97530',
  specLine: '98% AFUE Modulating Furnace · Custom Galvanized Plenum · Static Pressure 0.18 in. w.c.',
  summary:
    'Replaced a corroded 1984 68% AFUE furnace and collapsing flex-duct tangle with a sealed variable-speed air handler, shop-bent galvanized sheet-metal supply trunks, and rigid copper line routing.',
  metrics: [
    { label: 'Winter Heating Fuel Drop', value: '-34%' },
    { label: 'Measured Duct Leakage', value: '< 3.2%' },
    { label: 'Turnkey Retrofit Window', value: '1 Day' },
  ],
};

export const HOMEOWNER_REVIEWS: HomeownerReview[] = [
  {
    id: 'rev-ashland',
    name: 'Dr. Claire Lindholm',
    location: 'Ashland, OR · Historic Railroad District',
    projectType: 'Dual-Fuel Inverter Heat Pump & Plenum Rebuild',
    outcomeMetric: '31% lower winter utility bills',
    quote:
      'Our 1998 furnace left the upstairs bedrooms freezing while the living room overheated. Cascade Thermal ran a full room-by-room load calculation, rebuilt the main supply plenum in sheet metal, and every room now holds 69°F silently.',
  },
  {
    id: 'rev-medford',
    name: 'Marcus & Elena Delgado',
    location: 'East Medford, OR · 97504',
    projectType: '9:30 PM Emergency No-Heat Dispatch',
    outcomeMetric: 'Heat restored in 74 minutes',
    quote:
      'Our furnace quit during a 21°F January freeze. When our call rolled to voicemail, we received a text back within 45 seconds, confirmed our zip code, and a senior technician replaced the failed igniter and tested CO levels before 11 PM.',
  },
  {
    id: 'rev-grants-pass',
    name: 'Owen & Ruth Whitaker',
    location: 'Grants Pass, OR · 97526',
    projectType: 'Level 2 Chimney Video Scan & Crown Reseal',
    outcomeMetric: 'Zero indoor dust · Insurance cleared',
    quote:
      'Their chimney tech taped off our stone hearth with a HEPA vacuum, showed us live video of two cracked flue tiles, and completed the sweep and stainless rain cap in under ninety minutes. Spotless work from start to finish.',
  },
];

/* Restricted to the most popular Southern Oregon heating, cooling, and hearth systems */
export const SYSTEM_TYPE_OPTIONS: Record<string, string[]> = {
  'emergency-repair': [
    'Forced-Air Gas Furnace + Central A/C',
    'Central Heat Pump / Dual-Fuel Hybrid',
    'Ductless Mini-Split Heat Pump',
    'Annual Tune-Up & Wildfire Filter Prep',
  ],
  'system-replacement': [
    'Central Heat Pump / Dual-Fuel Hybrid',
    'Ductless Mini-Split Heat Pump',
    'Forced-Air Gas Furnace + Central A/C',
    'Full Ductwork & Mechanical Room Rebuild',
  ],
  'chimney-service': [
    'Wood Fireplace / Chimney Flue',
    'Direct-Vent Gas Fireplace Insert',
    'Wood Stove & Stainless Flue Liner',
    'Real Estate Level 2 Chimney Inspection',
  ],
};
