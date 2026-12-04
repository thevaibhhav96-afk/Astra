export interface PropellantComparison {
  name: string;
  propellantClass: 'Kerosene / LOX' | 'Hydrolox' | 'Methalox' | 'Solid Propellant' | 'Hypergolic';
  sootIndex: number; // 0 to 100 relative severity
  stratosphericOzoneDepletionIndex: number; // 0 to 100
  co2EquivalentPerTonPayload: number; // tons CO2e
  activeExamples: string[];
  atmosphericResidenceYears: number;
  environmentalNotes: string;
}

export const PROPELLANT_COMPARISON_DATA: PropellantComparison[] = [
  {
    name: 'RP-1 / LOX (Kerosene)',
    propellantClass: 'Kerosene / LOX',
    sootIndex: 88,
    stratosphericOzoneDepletionIndex: 45,
    co2EquivalentPerTonPayload: 34.5,
    activeExamples: ['Falcon 9 / Heavy', 'Atlas V (RD-180)', 'Soyuz-2'],
    atmosphericResidenceYears: 4.2,
    environmentalNotes: 'Emits significant submicron black carbon soot directly into the stratosphere (15-50 km), where sunlight absorbs heat and drives local radiative warming.'
  },
  {
    name: 'Hydrolox (LH2 / LOX)',
    propellantClass: 'Hydrolox',
    sootIndex: 2,
    stratosphericOzoneDepletionIndex: 18,
    co2EquivalentPerTonPayload: 12.8,
    activeExamples: ['Delta IV Heavy', 'SLS (Core Stage)', 'Ariane 5/6 Core', 'ISRO GSLV Mk III (C25 Stage)'],
    atmosphericResidenceYears: 1.5,
    environmentalNotes: 'Primary exhaust is water vapor (H2O). High-altitude water vapor can contribute to polar mesospheric clouds and mild catalytic OH ozone loss, but soot is virtually zero.'
  },
  {
    name: 'Methalox (LCH4 / LOX)',
    propellantClass: 'Methalox',
    sootIndex: 28,
    stratosphericOzoneDepletionIndex: 22,
    co2EquivalentPerTonPayload: 21.0,
    activeExamples: ['SpaceX Starship (Raptor)', 'Blue Origin New Glenn (BE-4)', 'Relativity Terran R', 'Vulcan Centaur'],
    atmosphericResidenceYears: 2.1,
    environmentalNotes: 'Burns significantly cleaner than kerosene with ~70% lower soot formation, no sulfur, and minimal coking, enabling high reusability with moderate emissions.'
  },
  {
    name: 'Solid Rocket Motors (HTPB / AP)',
    propellantClass: 'Solid Propellant',
    sootIndex: 96,
    stratosphericOzoneDepletionIndex: 94,
    co2EquivalentPerTonPayload: 52.0,
    activeExamples: ['SLS Boosters', 'Ariane 6 P120C', 'ISRO PSLV (PS1 Boosters)', 'Vega-C'],
    atmosphericResidenceYears: 5.8,
    environmentalNotes: 'Releases high concentrations of hydrogen chloride (HCl) and aluminum oxide (Al2O3) particulates, which actively act as heterogeneous catalytic surfaces for ozone destruction.'
  },
  {
    name: 'Hypergolic (N2H4 / NTO)',
    propellantClass: 'Hypergolic',
    sootIndex: 35,
    stratosphericOzoneDepletionIndex: 65,
    co2EquivalentPerTonPayload: 41.2,
    activeExamples: ['Legacy spacecraft RCS', 'Proton-M Core', 'ISRO PS2/PS4 Stages', 'Long March 2F Core'],
    atmosphericResidenceYears: 3.0,
    environmentalNotes: 'Extremely toxic, volatile, and carcinogenic on the ground during fueling and payload integration, producing nitrous oxides and toxic ground contamination upon aborts.'
  }
];

export interface ReentryMaterialDemise {
  material: string;
  demiseAltitudeKm: number;
  groundSurvivabilityPercent: number;
  atmosphericEndProduct: string;
  environmentalConcern: string;
  recommendation: string;
}

export const REENTRY_MATERIALS_DATA: ReentryMaterialDemise[] = [
  {
    material: 'Aluminum Alloys (Al 6061 / 7075)',
    demiseAltitudeKm: 78,
    groundSurvivabilityPercent: 0.5,
    atmosphericEndProduct: 'Sub-micron Alumina (Al2O3) aerosol smoke',
    environmentalConcern: 'Ozone-depleting catalytic aerosol accumulation in the middle atmosphere.',
    recommendation: 'Use high-purity demisable alloys designed to burn up completely above 70 km.'
  },
  {
    material: 'Titanium Alloys (Ti-6Al-4V)',
    demiseAltitudeKm: 42,
    groundSurvivabilityPercent: 82.0,
    atmosphericEndProduct: 'Solid fused fragments and oxide crusts',
    environmentalConcern: 'High ground casualty kinetic energy (often tanks and propellant manifolds).',
    recommendation: 'Replace with composite overwrapped pressure vessels (COPV) with demisable liners.'
  },
  {
    material: 'Stainless Steel (304 / 316 / 30X)',
    demiseAltitudeKm: 54,
    groundSurvivabilityPercent: 65.0,
    atmosphericEndProduct: 'Dense molten metallic slag and iron oxides',
    environmentalConcern: 'Substantial mass fraction reaches Earth surface or oceans.',
    recommendation: 'Use controlled de-orbit targeted to Point Nemo or uninhabited oceanic corridors.'
  },
  {
    material: 'Silicon Carbide / Optical Glass',
    demiseAltitudeKm: 48,
    groundSurvivabilityPercent: 74.0,
    atmosphericEndProduct: 'Vitrified micro-fragments and particulate ash',
    environmentalConcern: 'Sharp kinetic ground debris and high aerodynamic stability during re-entry.',
    recommendation: 'Fragment mirrors via pre-entry pyrotechnic breakup or lower thermal mass coatings.'
  },
  {
    material: 'Carbon-Fiber Reinforced Polymer (CFRP)',
    demiseAltitudeKm: 85,
    groundSurvivabilityPercent: 4.0,
    atmosphericEndProduct: 'CO2, carbonaceous soot particles',
    environmentalConcern: 'Delamination into lightweight conductive airborne fibers.',
    recommendation: 'Opt for bio-derived epoxy matrices with lower volatile release profiles.'
  }
];

export const SERVICING_AND_REUSABILITY_MILESTONES = [
  {
    program: 'ISRO SpaDeX (Space Docking Experiment)',
    year: '2024–2025',
    category: 'Autonomous On-Orbit Docking',
    significance: 'Demonstrates autonomous rendezvous and docking between two small spacecraft (Chaser and Target) in LEO, forming the foundation for future satellite servicing, refueling, and space station assembly.',
    sustainabilityImpact: 'Enables life extension of high-value payloads rather than premature replacement launches.'
  },
  {
    program: 'ISRO POEM-4 (PSLV Orbital Experimental Module)',
    year: '2024',
    category: 'Spent-Stage Repurposing',
    significance: 'Utilizes the spent 4th stage (PS4) of PSLV as a stabilized, non-debris orbital platform for scientific payloads, complete with solar panels and avionics.',
    sustainabilityImpact: 'Converts rocket debris into an active research platform and de-orbits cleanly to 0 debris.'
  },
  {
    program: 'Northrop Grumman MEV-1 & MEV-2',
    year: '2020–present',
    category: 'Commercial GEO Life Extension',
    significance: 'Mission Extension Vehicles docked with Intelsat 901 and Intelsat 10-02, taking over attitude control and orbit maintenance for satellites that had exhausted their station-keeping fuel.',
    sustainabilityImpact: 'Saved over $600M in replacement satellite manufacturing and launch emissions.'
  },
  {
    program: 'SpaceX Falcon 9 Booster Reuse',
    year: '2015–present',
    category: 'First-Stage Recovery',
    significance: 'Individual Falcon 9 first stages have flown up to 20+ times, reducing embodied carbon of airframe fabrication and raw material mining by over 70% per mission.',
    sustainabilityImpact: 'Decreased raw titanium, lithium-aluminum, and manufacturing energy footprint.'
  }
];
