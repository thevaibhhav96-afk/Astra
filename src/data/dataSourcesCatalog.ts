export interface DataSourceEntry {
  id: string;
  name: string;
  organization: string;
  domain: string;
  statusBadge: 'Reference Schema / Demo Sample Loaded — Live API Ready';
  updateCadence: string;
  docUrl: string;
  description: string;
  parametersProvided: string[];
  scientificHonestyNotes: string;
}

export const DATA_SOURCES_CATALOG: DataSourceEntry[] = [
  {
    id: 'celestrak',
    name: 'CelesTrak Orbital Data Services',
    organization: 'Center for Space Standards & Innovation (CSSI) / Dr. T.S. Kelso',
    domain: 'General Perturbations (GP) & Supplemental Element Sets (TLE / OMM)',
    statusBadge: 'Reference Schema / Demo Sample Loaded — Live API Ready',
    updateCadence: 'Every 2 to 4 hours (active constellations: 1 to 2 hours)',
    docUrl: 'https://celestrak.org',
    description: 'The premier open repository for orbital tracking element sets, SATCAT metadata, collision probability estimates, and solar weather space indices.',
    parametersProvided: ['Two-Line Elements (TLE)', 'Orbit Mean-Elements Messages (OMM)', 'NORAD SATCAT IDs', 'Apogee / Perigee', 'Launch Dates', 'Decay Timestamps'],
    scientificHonestyNotes: 'In COSMO VERSE, sample TLE sets are propagated using satellite.js (SGP4 algorithm) for illustrative mission control demonstrations.'
  },
  {
    id: 'nasa-odpo',
    name: 'NASA Orbital Debris Program Office (ODPO)',
    organization: 'NASA Lyndon B. Johnson Space Center',
    domain: 'Orbital Debris Engineering Models (ORDEM) & Breakup Modeling (LEGEND)',
    statusBadge: 'Reference Schema / Demo Sample Loaded — Live API Ready',
    updateCadence: 'Quarterly statistical bulletins & periodic model updates',
    docUrl: 'https://orbitaldebris.jsc.nasa.gov',
    description: 'Lead US agency for characterizing the orbital debris environment, establishing NASA Safety Standard 8719.14 mitigation guidelines, and forecasting long-term Kessler syndrome risks.',
    parametersProvided: ['Spatial Debris Density Distributions', 'Flux vs Size Distributions (>1mm to >10cm)', 'Standard Breakup Models', 'Post-Mission Disposal 25y & 5y Guidelines'],
    scientificHonestyNotes: 'COSMO VERSE references ODPO flux models to calibrate debris risk indices across low Earth orbit altitude bins (300 km to 1400 km).'
  },
  {
    id: 'esa-sdo',
    name: 'ESA Space Debris Office & DISCOS Database',
    organization: 'European Space Operations Centre (ESOC), Darmstadt, Germany',
    domain: 'DISCOS (Database and Information System Characterising Objects in Space)',
    statusBadge: 'Reference Schema / Demo Sample Loaded — Live API Ready',
    updateCadence: 'Annual Space Environment Report & continuous conjunction alerts',
    docUrl: 'https://www.esa.int/Space_Safety/Space_Debris',
    description: 'Provides standardized telemetry on launch history, mass distributions in orbit, operational lifetimes, fragmentation records, and environmental sustainability indices.',
    parametersProvided: ['Spacecraft Mass / Dimensions / Cross-Section', 'Propellant Types & Quantities', 'Historical Fragmentation Events', 'Conjunction Event Frequency'],
    scientificHonestyNotes: 'DISCOS taxonomy directly inspires COSMO VERSE’s 7-dimensional scoring architecture and end-of-life disposal categorization.'
  },
  {
    id: 'isro-netra',
    name: 'ISRO Project NETRA & IS4OM System',
    organization: 'Indian Space Research Organisation (ISRO), Bengaluru, India',
    domain: 'IS4OM (ISRO System for Safe & Sustainable Space Operations Management)',
    statusBadge: 'Reference Schema / Demo Sample Loaded — Live API Ready',
    updateCadence: 'Annual Indian Space Situational Assessment Report (ISSAR) & real-time maneuvers',
    docUrl: 'https://www.isro.gov.in',
    description: 'Safeguards Indian space assets against space debris conjunctions and monitors space weather, operating radar and optical tracking networks with dedicated Collision Avoidance Maneuver (CAM) protocols.',
    parametersProvided: ['Collision Avoidance Maneuver (CAM) Logbooks', 'Spent Upper Stage Passivation Records', 'SpaDeX Docking Telemetry Baselines', 'POEM Stage Repurposing Telemetry'],
    scientificHonestyNotes: 'COSMO VERSE incorporates ISRO’s published ISSAR methodologies for high-conjunction warning tracking and upper-stage passivation benchmarks.'
  },
  {
    id: 'nasa-earthdata',
    name: 'NASA Earthdata & Atmospheric Sciences',
    organization: 'NASA Earth Science Data Systems (ESDS)',
    domain: 'Stratospheric Aerosols, Radiative Forcing, & Ozone Chemistry Baselines',
    statusBadge: 'Reference Schema / Demo Sample Loaded — Live API Ready',
    updateCadence: 'Continuous satellite observations & validated data releases',
    docUrl: 'https://www.earthdata.nasa.gov',
    description: 'Provides comprehensive atmospheric chemistry data, including ozone profile monitoring (OMPS/SAGE III), stratospheric aerosol extinction, and radiative balance modeling.',
    parametersProvided: ['Stratospheric Aerosol Optical Depth (AOD)', 'Ozone Column Density (Dobson Units)', 'Black Carbon Residence Time Profiling', 'Atmospheric Demise Ablation Models'],
    scientificHonestyNotes: 'Used in COSMO VERSE to establish empirical reference baselines for propellant black carbon soot and alumina particulate persistence in the upper atmosphere.'
  }
];
