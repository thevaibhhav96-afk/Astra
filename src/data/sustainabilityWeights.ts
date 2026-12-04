export interface SustainabilityDimension {
  id: string;
  name: string;
  shortName: string;
  weight: number; // percentage (e.g. 20)
  description: string;
  iconName: string;
  benchmark: string;
  category: 'Orbital Safety' | 'Lifecycle Management' | 'Terrestrial & Atmospheric';
}

export const SUSTAINABILITY_DIMENSIONS: SustainabilityDimension[] = [
  {
    id: 'orbital_debris_risk',
    name: 'Orbital Debris Risk',
    shortName: 'Debris Risk',
    weight: 20,
    description: 'Evaluates the spacecraft footprint in congested LEO shells, fragmentation potential, and non-trackable particle generation.',
    iconName: 'ShieldAlert',
    benchmark: '< 5 fragments / mission; zero unpassivated pressure vessels',
    category: 'Orbital Safety'
  },
  {
    id: 'collision_risk',
    name: 'Collision Risk',
    shortName: 'Collision Risk',
    weight: 20,
    description: 'Assesses active conjunction frequency, autonomous collision avoidance readiness, and cumulative collision probability (Pc).',
    iconName: 'Crosshair',
    benchmark: 'Autonomous maneuver threshold Pc < 1e-4 with 99.5% reliability',
    category: 'Orbital Safety'
  },
  {
    id: 'satellite_lifetime_disposal',
    name: 'Satellite Lifetime & Disposal Plan',
    shortName: 'Lifetime & Disposal',
    weight: 15,
    description: 'Tracks adherence to post-mission disposal rules (e.g. FCC 5-year de-orbit rule, graveyard disposal, passivation).',
    iconName: 'ClockAlert',
    benchmark: 'Post-mission de-orbit < 5 years (LEO) or +300 km graveyard (GEO)',
    category: 'Lifecycle Management'
  },
  {
    id: 'reusability_repairability',
    name: 'Reusability & Repairability',
    shortName: 'Reusability',
    weight: 15,
    description: 'Analyzes modular spacecraft architecture, docking adapters for on-orbit servicing, and launch vehicle stage reusability.',
    iconName: 'RefreshCw',
    benchmark: 'Standardized grapple fixture, modular payload bays, >80% booster reuse',
    category: 'Lifecycle Management'
  },
  {
    id: 'fuel_efficiency',
    name: 'Fuel Efficiency & Propulsion',
    shortName: 'Fuel Efficiency',
    weight: 10,
    description: 'Monitors specific impulse (Isp), delta-V margins, green non-toxic propellants, and electric/ion propulsion adoption.',
    iconName: 'Fuel',
    benchmark: 'Delta-V margin > 15% reserve for end-of-life disposal; non-hydrazine',
    category: 'Lifecycle Management'
  },
  {
    id: 'launch_environmental_impact',
    name: 'Launch Environmental Impact',
    shortName: 'Launch Impact',
    weight: 10,
    description: 'Measures carbon equivalent emissions per payload kg, black carbon soot in the stratosphere, and launch site toxicity.',
    iconName: 'Flame',
    benchmark: 'Hydrolox/Methalox preferential index; low stratospheric soot index',
    category: 'Terrestrial & Atmospheric'
  },
  {
    id: 'atmospheric_reentry_impact',
    name: 'Atmospheric Re-entry Impact',
    shortName: 'Re-entry Impact',
    weight: 10,
    description: 'Quantifies ground casualty risk from surviving debris and stratospheric ozone depletion from vaporized alumina (Al2O3).',
    iconName: 'Orbit',
    benchmark: 'Casualty risk < 1:10,000; Design-for-Demise (D4D) > 95% vaporized',
    category: 'Terrestrial & Atmospheric'
  }
];

export interface DimensionScoreInput {
  orbitalDebrisRisk?: number; // 0-100
  collisionRisk?: number;
  satelliteLifetimeDisposal?: number;
  reusabilityRepairability?: number;
  fuelEfficiency?: number;
  launchEnvironmentalImpact?: number;
  atmosphericReentryImpact?: number;
}

export interface CalculatedSustainabilityResult {
  overallScore: number;
  dataConfidencePercent: number;
  dimensionScores: Record<string, number | null>;
  adjustedWeights: Record<string, number>;
  activeDimensionsCount: number;
  status: 'High' | 'Moderate' | 'Low' | 'Critical';
  statusColor: string;
  notes: string[];
}

export function calculateSustainabilityScore(
  inputs: DimensionScoreInput,
  simulateMissing: boolean = false
): CalculatedSustainabilityResult {
  // If simulateMissing is true, randomly or deliberately omit fuelEfficiency and launchEnvironmentalImpact
  const sanitizedInputs: Record<string, number | null> = {
    orbital_debris_risk: inputs.orbitalDebrisRisk ?? 82,
    collision_risk: inputs.collisionRisk ?? 74,
    satellite_lifetime_disposal: inputs.satelliteLifetimeDisposal ?? 65,
    reusability_repairability: inputs.reusabilityRepairability ?? 58,
    fuel_efficiency: simulateMissing ? null : (inputs.fuelEfficiency ?? 72),
    launch_environmental_impact: simulateMissing ? null : (inputs.launchEnvironmentalImpact ?? 60),
    atmospheric_reentry_impact: inputs.atmosphericReentryImpact ?? 68
  };

  let totalAvailableWeight = 0;
  let activeCount = 0;
  const adjustedWeights: Record<string, number> = {};

  SUSTAINABILITY_DIMENSIONS.forEach(dim => {
    if (sanitizedInputs[dim.id] !== null && sanitizedInputs[dim.id] !== undefined) {
      totalAvailableWeight += dim.weight;
      activeCount++;
    }
  });

  const dataCompleteness = (totalAvailableWeight / 100) * 100;
  // Apply a confidence penalty if less than 100% data completeness
  const confidencePenalty = totalAvailableWeight < 100 ? (100 - totalAvailableWeight) * 0.15 : 0;

  let weightedSum = 0;

  SUSTAINABILITY_DIMENSIONS.forEach(dim => {
    const val = sanitizedInputs[dim.id];
    if (val !== null && val !== undefined && totalAvailableWeight > 0) {
      const normalizedWeight = (dim.weight / totalAvailableWeight) * 100;
      adjustedWeights[dim.id] = Number(normalizedWeight.toFixed(1));
      weightedSum += (val * normalizedWeight) / 100;
    } else {
      adjustedWeights[dim.id] = 0;
    }
  });

  const finalScore = Math.max(0, Math.min(100, Number((weightedSum - confidencePenalty).toFixed(1))));

  let status: 'High' | 'Moderate' | 'Low' | 'Critical' = 'Moderate';
  let statusColor = '#F59E0B';

  if (finalScore >= 80) {
    status = 'High';
    statusColor = '#22C55E';
  } else if (finalScore >= 60) {
    status = 'Moderate';
    statusColor = '#38BDF8';
  } else if (finalScore >= 40) {
    status = 'Low';
    statusColor = '#F59E0B';
  } else {
    status = 'Critical';
    statusColor = '#EF4444';
  }

  const notes: string[] = [];
  if (simulateMissing) {
    notes.push('Telemetry Missing: Fuel Efficiency & Launch Environmental Impact omitted to illustrate confidence adjustments.');
    notes.push(`Active weights re-normalized across ${activeCount} observed dimensions (${totalAvailableWeight}% baseline coverage).`);
    notes.push(`Confidence Penalty (-${confidencePenalty.toFixed(1)} pts) applied to reflect missing telemetry uncertainty.`);
  } else {
    notes.push('Complete reference telemetry ingested across all 7 sustainability dimensions.');
  }

  return {
    overallScore: finalScore,
    dataConfidencePercent: Number(dataCompleteness.toFixed(1)),
    dimensionScores: sanitizedInputs,
    adjustedWeights,
    activeDimensionsCount: activeCount,
    status,
    statusColor,
    notes
  };
}
