import type { ServiceCategory } from '../types';

export type HvacPartId =
  | 'cabinet'
  | 'filter'
  | 'blower'
  | 'burner'
  | 'exchanger'
  | 'coil'
  | 'drain';

export interface HvacPartSpec {
  id: HvacPartId;
  stepOrder: number;
  name: string;
  shortLabel: string;
  role: string;
  commonProblem: string;
  howToSpot: string;
  rogueValleyTip: string;
  diyOrPro: 'Homeowner Check' | 'Licensed Tech Fix';
  accent: 'ember' | 'alpine';
  /** Rest local position inside HVAC cabinet assembly (Y=0 is floor) */
  assembledPos: [number, number, number];
  /** Offset added at explodeAmount = 1.0 */
  explodeOffset: [number, number, number];
  /** Recommended camera focus point [x, y, z] when inspecting this part */
  focusTarget: [number, number, number];
  /** Recommended camera position [x, y, z] when inspecting this part */
  cameraPos: [number, number, number];
  prefillCategory: ServiceCategory;
  prefillSystemType: string;
  prefillNotes: string;
}

export interface DiagnosticScenario {
  id: string;
  question: string;
  targetPartId: HvacPartId;
  recommendedExplode: number;
  quickVerdict: string;
}

export const HVAC_TEARDOWN_PARTS: HvacPartSpec[] = [
  {
    id: 'cabinet',
    stepOrder: 1,
    name: 'Insulated Service Doors & Cabinet',
    shortLabel: 'Access Doors',
    role: 'Seals positive air pressure inside the air handler and dampens blower and burner sound.',
    commonProblem: 'Door safety interlock switch misaligned or vibration rattle from loose latch panels.',
    howToSpot: 'Unit refuses to power on after a filter swap, or metallic buzzing echoes from the closet.',
    rogueValleyTip: 'Always confirm both upper and lower door switches click flush after inspecting your filter.',
    diyOrPro: 'Homeowner Check',
    accent: 'alpine',
    assembledPos: [0, 1.35, 0.72],
    explodeOffset: [0, 0.08, 1.55],
    focusTarget: [0, 1.35, 0.3],
    cameraPos: [3.2, 2.2, 4.4],
    prefillCategory: 'emergency-repair',
    prefillSystemType: 'Forced-Air Gas Furnace + Central A/C',
    prefillNotes: 'Unit has no power or rattles after access door inspection.',
  },
  {
    id: 'filter',
    stepOrder: 2,
    name: 'Return Air Filter Rack (MERV-13)',
    shortLabel: 'Air Filter',
    role: 'Captures dust, valley pollen, and August wildfire smoke before air enters the blower and coils.',
    commonProblem: 'Smoke-choked or overdue filter starves airflow, overheating the furnace or icing the A/C coil.',
    howToSpot: 'Weak airflow at vents, furnace shutting off mid-cycle, or whistling near the return grille.',
    rogueValleyTip: 'During Southern Oregon wildfire smoke events, inspect MERV-13 filters every 2–3 weeks.',
    diyOrPro: 'Homeowner Check',
    accent: 'ember',
    assembledPos: [-0.88, 0.56, 0],
    explodeOffset: [-1.45, 0, 0.25],
    focusTarget: [-1.4, 0.6, 0.1],
    cameraPos: [-3.4, 1.8, 3.6],
    prefillCategory: 'emergency-repair',
    prefillSystemType: 'Annual Tune-Up & Wildfire Filter Prep',
    prefillNotes: 'Interested in wildfire MERV-13/16 filter cabinet upgrade and airflow static pressure check.',
  },
  {
    id: 'blower',
    stepOrder: 3,
    name: 'Variable-Speed Blower & ECM Motor',
    shortLabel: 'Blower Motor',
    role: 'Pulls return air through the filter and pushes conditioned warm or cool air across every room.',
    commonProblem: 'Failed run capacitor, seized bearings, or dust-caked squirrel-cage blades cutting airflow by 35%.',
    howToSpot: 'Humming sound without air moving, squealing at startup, or warm bedrooms furthest from the unit.',
    rogueValleyTip: 'Upgrading to a variable-speed ECM blower keeps air circulating quietly for continuous smoke filtration.',
    diyOrPro: 'Licensed Tech Fix',
    accent: 'alpine',
    assembledPos: [0, 0.56, 0],
    explodeOffset: [-0.85, -0.1, 1.15],
    focusTarget: [-0.45, 0.58, 0.5],
    cameraPos: [-2.6, 1.4, 4.0],
    prefillCategory: 'emergency-repair',
    prefillSystemType: 'Forced-Air Gas Furnace + Central A/C',
    prefillNotes: 'Blower motor is humming, squealing, or failing to move air through vents.',
  },
  {
    id: 'burner',
    stepOrder: 4,
    name: 'Flame Sensor, Igniter & Gas Burners',
    shortLabel: 'Igniter & Burners',
    role: 'Ignites natural gas cleanly and verifies flame presence within 4 seconds for safe heating.',
    commonProblem: 'Carbon-fouled flame sensor or cracked silicon-nitride igniter—the #1 cause of blowing cold air.',
    howToSpot: 'Furnace lights for 5 seconds then shuts off, or blower runs endlessly pushing chilly air.',
    rogueValleyTip: 'Our stocked Medford vans carry universal igniters and sensors to solve 9 out of 10 cold-air calls on visit one.',
    diyOrPro: 'Licensed Tech Fix',
    accent: 'ember',
    assembledPos: [0, 1.24, 0.36],
    explodeOffset: [0.95, 0, 1.2],
    focusTarget: [0.55, 1.25, 0.85],
    cameraPos: [2.9, 1.9, 3.8],
    prefillCategory: 'emergency-repair',
    prefillSystemType: 'Forced-Air Gas Furnace + Central A/C',
    prefillNotes: 'Furnace lights briefly and shuts off or blows cold air (suspected flame sensor / igniter).',
  },
  {
    id: 'exchanger',
    stepOrder: 5,
    name: 'Primary & Secondary Heat Exchanger',
    shortLabel: 'Heat Exchanger',
    role: 'Transfers combustion heat cleanly into your home’s air stream while keeping exhaust gases sealed.',
    commonProblem: 'Metal fatigue cracks or soot buildup on 15+ year furnaces triggering safety roll-out lockouts.',
    howToSpot: 'Sharp metallic ticking, tripped limit switches, unusual odors, or CO detector warnings.',
    rogueValleyTip: 'We inspect every exchanger with an optical camera and digital combustion analyzer—never guesswork.',
    diyOrPro: 'Licensed Tech Fix',
    accent: 'ember',
    assembledPos: [0, 1.45, -0.18],
    explodeOffset: [0, 0.15, -1.25],
    focusTarget: [0, 1.5, -0.75],
    cameraPos: [3.4, 2.3, -2.9],
    prefillCategory: 'system-replacement',
    prefillSystemType: 'Forced-Air Gas Furnace + Central A/C',
    prefillNotes: 'Requesting heat exchanger camera inspection and 98% AFUE replacement comparison.',
  },
  {
    id: 'coil',
    stepOrder: 6,
    name: 'A-Frame Evaporator Coil & TXV Valve',
    shortLabel: 'Evaporator Coil',
    role: 'Absorbs summer heat from indoor air (or radiates winter warmth in heat-pump mode) through finned copper.',
    commonProblem: 'Frozen ice block from low refrigerant charge, dirty coil fins, or a stuck TXV metering valve.',
    howToSpot: 'Frost on the copper suction line, lukewarm air on 100°F afternoons, or hissing sounds.',
    rogueValleyTip: 'Pairing a clean coil with inverter heat-pump modulation eliminates harsh 20-degree indoor swings.',
    diyOrPro: 'Licensed Tech Fix',
    accent: 'alpine',
    assembledPos: [0, 2.25, 0],
    explodeOffset: [0, 1.05, 0],
    focusTarget: [0, 2.85, 0],
    cameraPos: [3.2, 3.3, 3.6],
    prefillCategory: 'emergency-repair',
    prefillSystemType: 'Central Heat Pump / Dual-Fuel Hybrid',
    prefillNotes: 'Evaporator coil or refrigerant line is freezing over / weak summer cooling.',
  },
  {
    id: 'drain',
    stepOrder: 7,
    name: 'Condensate Drain Pan & Float Switch',
    shortLabel: 'Condensate Drain',
    role: 'Collects moisture pulled from humid air and acidic flue condensate, routing it safely away.',
    commonProblem: 'Algae or lint clogs the PVC trap, tripping the water safety switch and shutting down A/C.',
    howToSpot: 'Water pooling beside the closet base, gurgling pipes, or a completely blank thermostat screen.',
    rogueValleyTip: 'Annual spring drain-line flushing prevents surprise ceiling stains and mid-July shutdowns.',
    diyOrPro: 'Homeowner Check',
    accent: 'alpine',
    assembledPos: [0.85, 1.95, 0.15],
    explodeOffset: [1.4, -0.05, 0.35],
    focusTarget: [1.45, 1.9, 0.3],
    cameraPos: [3.7, 2.2, 3.2],
    prefillCategory: 'emergency-repair',
    prefillSystemType: 'Forced-Air Gas Furnace + Central A/C',
    prefillNotes: 'Water pooling near unit or thermostat blank (suspected clogged condensate drain / float switch).',
  },
];

export const DIAGNOSTIC_SCENARIOS: DiagnosticScenario[] = [
  {
    id: 'cold-air',
    question: 'Why is it blowing cold air?',
    targetPartId: 'burner',
    recommendedExplode: 0.85,
    quickVerdict: 'Check the Flame Sensor & Igniter — #1 winter no-heat culprit.',
  },
  {
    id: 'coil-ice',
    question: 'Why is my coil freezing up?',
    targetPartId: 'coil',
    recommendedExplode: 0.9,
    quickVerdict: 'Inspect the A-Frame Evaporator Coil & restricted filter airflow.',
  },
  {
    id: 'water-leak',
    question: 'Why is water leaking at the base?',
    targetPartId: 'drain',
    recommendedExplode: 0.75,
    quickVerdict: 'A clogged Condensate Trap trips the float switch and overflows.',
  },
  {
    id: 'smoke-airflow',
    question: 'Why is airflow weak in smoke season?',
    targetPartId: 'filter',
    recommendedExplode: 0.7,
    quickVerdict: 'A smoke-loaded MERV-13 Filter starves the entire blower & coil.',
  },
];

export function clampExplodeAmount(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, Number(value.toFixed(3))));
}

/**
 * Computes smoothly staged local position for a mechanical part during tear-down (0 = assembled, 1 = fully exploded).
 * Parts peel away in real service order (doors first, then filter/blower/burners, then inner core) for a playful, realistic teardown!
 */
export function computePartTeardownPosition(
  part: Pick<HvacPartSpec, 'stepOrder' | 'assembledPos' | 'explodeOffset'>,
  explodeAmount: number,
  totalParts = HVAC_TEARDOWN_PARTS.length
): [number, number, number] {
  const t = clampExplodeAmount(explodeAmount);
  if (t === 0) return [...part.assembledPos];

  // Stagger start slightly by service stepOrder while finishing cleanly by t = 1
  const normalizedOrder = (part.stepOrder - 1) / Math.max(1, totalParts);
  const start = normalizedOrder * 0.35;
  const localT = Math.min(1, Math.max(0, (t - start) / (1 - start)));
  // Smooth cubic ease-out for mechanical glide
  const eased = 1 - Math.pow(1 - localT, 3);

  return [
    part.assembledPos[0] + part.explodeOffset[0] * eased,
    part.assembledPos[1] + part.explodeOffset[1] * eased,
    part.assembledPos[2] + part.explodeOffset[2] * eased,
  ];
}

export function getNextRebuildStep(currentAmount: number, direction: 'teardown' | 'rebuild'): number {
  const clamped = clampExplodeAmount(currentAmount);
  const stepSize = 0.25;
  if (direction === 'teardown') {
    return clampExplodeAmount(Math.ceil((clamped + 0.001) / stepSize) * stepSize);
  }
  return clampExplodeAmount(Math.floor((clamped - 0.001) / stepSize) * stepSize);
}

export function getPartById(partId: HvacPartId): HvacPartSpec {
  return (
    HVAC_TEARDOWN_PARTS.find((part) => part.id === partId) ?? HVAC_TEARDOWN_PARTS[0]
  );
}
