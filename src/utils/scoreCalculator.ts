export interface MissionProfile {
  id: string;
  name: string;
  tagline: string;
  altitudeKm: number;
  missionLifetimeYears: number;
  disposalStrategy: 'De-orbit <5 yrs' | 'Graveyard Orbit' | 'Uncontrolled Decay';
  fuelMarginPercent: number;
  conjunctionAvoidance: boolean;
  propellantType: 'Hydrolox' | 'Methalox' | 'RP-1/LOX' | 'Solid';
  spacecraftDemisability: 'High (Al-Li, D4D >90%)' | 'Moderate (Standard Al + Ti)' | 'Low (Stainless/Refractory)';
  onOrbitServicingReady: 'High (Grapple & Docking Port)' | 'Moderate (Modular Subsystems)' | 'Low (Monolithic/Non-servicing)';
}

export const PRESET_MISSION_PROFILES: MissionProfile[] = [
  {
    id: 'leo-cubesat',
    name: 'LEO Earth Observation CubeSat (12U)',
    tagline: 'Short-duration optical sensing platform in low orbital shell',
    altitudeKm: 500,
    missionLifetimeYears: 3,
    disposalStrategy: 'De-orbit <5 yrs',
    fuelMarginPercent: 20,
    conjunctionAvoidance: true,
    propellantType: 'Methalox',
    spacecraftDemisability: 'High (Al-Li, D4D >90%)',
    onOrbitServicingReady: 'Moderate (Modular Subsystems)'
  },
  {
    id: 'mega-constellation',
    name: 'Commercial Mega-Constellation Node',
    tagline: 'High-cadence communications spacecraft in dense constellation shell',
    altitudeKm: 550,
    missionLifetimeYears: 5,
    disposalStrategy: 'De-orbit <5 yrs',
    fuelMarginPercent: 25,
    conjunctionAvoidance: true,
    propellantType: 'Methalox',
    spacecraftDemisability: 'High (Al-Li, D4D >90%)',
    onOrbitServicingReady: 'High (Grapple & Docking Port)'
  },
  {
    id: 'geo-serviced',
    name: 'Reusable Upper-Stage / Serviced GEO Platform',
    tagline: 'Long-life geostationary telecommunications node with servicing capability',
    altitudeKm: 35786,
    missionLifetimeYears: 15,
    disposalStrategy: 'Graveyard Orbit',
    fuelMarginPercent: 12,
    conjunctionAvoidance: false,
    propellantType: 'Hydrolox',
    spacecraftDemisability: 'Moderate (Standard Al + Ti)',
    onOrbitServicingReady: 'High (Grapple & Docking Port)'
  }
];

export interface DimensionAssessment {
  dimensionId: string;
  name: string;
  subScore: number; // 0 to 100
  status: 'High' | 'Moderate' | 'Low' | 'Critical';
  weight: number;
  recommendation: string;
}

export interface FullAssessmentResult {
  overallScore: number;
  status: 'High' | 'Moderate' | 'Low' | 'Critical';
  statusColor: string;
  dataConfidencePercent: number;
  dimensions: DimensionAssessment[];
  timestamp: string;
  evaluatedProfile: MissionProfile;
}

export function evaluateMissionSustainability(profile: MissionProfile): FullAssessmentResult {
  // 1. Orbital Debris Risk (20%)
  // Altitudes between 700-900 km have the highest debris density. Lower is safer due to atmospheric drag.
  let debrisSubScore = 85;
  if (profile.altitudeKm >= 700 && profile.altitudeKm <= 950) {
    debrisSubScore -= 30; // Very dense shell
  } else if (profile.altitudeKm > 950 && profile.altitudeKm < 2000) {
    debrisSubScore -= 15;
  }
  if (profile.disposalStrategy === 'Uncontrolled Decay' && profile.altitudeKm > 600) {
    debrisSubScore -= 25;
  }

  // 2. Collision Risk (20%)
  let collisionSubScore = profile.conjunctionAvoidance ? 92 : 45;
  if (profile.altitudeKm > 500 && profile.altitudeKm < 650 && !profile.conjunctionAvoidance) {
    collisionSubScore -= 20; // Constellation shells require active avoidance
  }

  // 3. Satellite Lifetime & Disposal Plan (15%)
  let disposalSubScore = 70;
  if (profile.disposalStrategy === 'De-orbit <5 yrs') {
    disposalSubScore = 95;
  } else if (profile.disposalStrategy === 'Graveyard Orbit') {
    disposalSubScore = profile.altitudeKm > 20000 ? 82 : 40; // Graveyard only valid for GEO/MEO
  } else {
    disposalSubScore = profile.altitudeKm < 450 ? 60 : 25; // High altitude uncontrolled decay is non-compliant
  }

  // 4. Reusability & Repairability (15%)
  let reusabilitySubScore = 50;
  if (profile.onOrbitServicingReady === 'High (Grapple & Docking Port)') {
    reusabilitySubScore = 94;
  } else if (profile.onOrbitServicingReady === 'Moderate (Modular Subsystems)') {
    reusabilitySubScore = 72;
  } else {
    reusabilitySubScore = 38;
  }

  // 5. Fuel Efficiency & Propulsion (10%)
  let fuelSubScore = 60;
  if (profile.fuelMarginPercent >= 20) {
    fuelSubScore = 95;
  } else if (profile.fuelMarginPercent >= 10) {
    fuelSubScore = 78;
  } else {
    fuelSubScore = 40;
  }

  // 6. Launch Environmental Impact (10%)
  let launchSubScore = 70;
  if (profile.propellantType === 'Hydrolox') {
    launchSubScore = 95;
  } else if (profile.propellantType === 'Methalox') {
    launchSubScore = 86;
  } else if (profile.propellantType === 'RP-1/LOX') {
    launchSubScore = 55;
  } else {
    launchSubScore = 28; // Solid rocket boosters
  }

  // 7. Atmospheric Re-entry Impact (10%)
  let reentrySubScore = 70;
  if (profile.spacecraftDemisability === 'High (Al-Li, D4D >90%)') {
    reentrySubScore = 96;
  } else if (profile.spacecraftDemisability === 'Moderate (Standard Al + Ti)') {
    reentrySubScore = 68;
  } else {
    reentrySubScore = 32;
  }

  const dimensions: DimensionAssessment[] = [
    {
      dimensionId: 'orbital_debris_risk',
      name: 'Orbital Debris Risk',
      subScore: Math.max(10, Math.min(100, debrisSubScore)),
      status: debrisSubScore >= 80 ? 'High' : debrisSubScore >= 60 ? 'Moderate' : 'Critical',
      weight: 20,
      recommendation: debrisSubScore < 70 
        ? 'Relocate operational shell away from the crowded 750-850 km sun-synchronous corridor or implement active drag enhancement.' 
        : 'Good orbital regime selection with low baseline spatial debris flux.'
    },
    {
      dimensionId: 'collision_risk',
      name: 'Collision Risk',
      subScore: Math.max(10, Math.min(100, collisionSubScore)),
      status: collisionSubScore >= 80 ? 'High' : collisionSubScore >= 60 ? 'Moderate' : 'Critical',
      weight: 20,
      recommendation: profile.conjunctionAvoidance 
        ? 'Maintain onboard autonomous collision avoidance and automated ephemeris sharing with space surveillance networks.'
        : 'CRITICAL: Spacecraft lacks active conjunction avoidance maneuvers. Must add differential drag or propulsion.'
    },
    {
      dimensionId: 'satellite_lifetime_disposal',
      name: 'Satellite Lifetime & Disposal',
      subScore: Math.max(10, Math.min(100, disposalSubScore)),
      status: disposalSubScore >= 80 ? 'High' : disposalSubScore >= 60 ? 'Moderate' : 'Critical',
      weight: 15,
      recommendation: profile.disposalStrategy === 'De-orbit <5 yrs'
        ? 'Fully aligned with current FCC 5-year post-mission disposal mandates.'
        : 'Transition to active de-orbit disposal to avoid lingering in LEO beyond regulatory limits.'
    },
    {
      dimensionId: 'reusability_repairability',
      name: 'Reusability & Repairability',
      subScore: Math.max(10, Math.min(100, reusabilitySubScore)),
      status: reusabilitySubScore >= 80 ? 'High' : reusabilitySubScore >= 60 ? 'Moderate' : 'Low',
      weight: 15,
      recommendation: profile.onOrbitServicingReady.includes('High')
        ? 'Standardized grapple interfaces enable future refueling and life extension (e.g. MEV / SpaDeX).'
        : 'Integrate mechanical grapple fixtures and modular avionics to support robotic servicing.'
    },
    {
      dimensionId: 'fuel_efficiency',
      name: 'Fuel Efficiency',
      subScore: Math.max(10, Math.min(100, fuelSubScore)),
      status: fuelSubScore >= 80 ? 'High' : fuelSubScore >= 60 ? 'Moderate' : 'Low',
      weight: 10,
      recommendation: profile.fuelMarginPercent >= 15
        ? 'Robust fuel reserves safeguard controlled de-orbit burns.'
        : 'Increase fuel margin above 15% to guarantee end-of-life disposal and collision avoidance.'
    },
    {
      dimensionId: 'launch_environmental_impact',
      name: 'Launch Environmental Impact',
      subScore: Math.max(10, Math.min(100, launchSubScore)),
      status: launchSubScore >= 80 ? 'High' : launchSubScore >= 60 ? 'Moderate' : 'Critical',
      weight: 10,
      recommendation: profile.propellantType === 'Hydrolox' || profile.propellantType === 'Methalox'
        ? 'Low stratospheric soot propellant minimizes climate radiative forcing.'
        : 'Consider rideshares on methane or hydrogen-powered launch vehicles to avoid black carbon soot.'
    },
    {
      dimensionId: 'atmospheric_reentry_impact',
      name: 'Atmospheric Re-entry Impact',
      subScore: Math.max(10, Math.min(100, reentrySubScore)),
      status: reentrySubScore >= 80 ? 'High' : reentrySubScore >= 60 ? 'Moderate' : 'Critical',
      weight: 10,
      recommendation: profile.spacecraftDemisability.includes('High')
        ? 'Design-for-Demise architecture achieves ground casualty expectation below 1:10,000 threshold.'
        : 'Replace titanium propellant tanks and heavy stainless fasteners with demisable aluminum/composite equivalents.'
    }
  ];

  // Calculate overall weighted score
  const weightedSum = dimensions.reduce((acc, dim) => acc + (dim.subScore * dim.weight) / 100, 0);
  const overallScore = Number(weightedSum.toFixed(1));

  let status: 'High' | 'Moderate' | 'Low' | 'Critical' = 'Moderate';
  let statusColor = '#F59E0B';

  if (overallScore >= 80) {
    status = 'High';
    statusColor = '#22C55E';
  } else if (overallScore >= 60) {
    status = 'Moderate';
    statusColor = '#38BDF8';
  } else if (overallScore >= 40) {
    status = 'Low';
    statusColor = '#F59E0B';
  } else {
    status = 'Critical';
    statusColor = '#EF4444';
  }

  return {
    overallScore,
    status,
    statusColor,
    dataConfidencePercent: 92.5,
    dimensions,
    timestamp: new Date().toISOString(),
    evaluatedProfile: profile
  };
}
