// @ts-ignore
import * as satellite from 'satellite.js';

export interface LatLonAlt {
  latitude: number; // degrees
  longitude: number; // degrees
  altitudeKm: number; // km
  velocityKmS: number; // km/s
}

export interface Position3D {
  x: number;
  y: number;
  z: number;
}

/**
 * Propagates a TLE to a given date and returns geodetic coordinates (lat, lon, alt) and velocity
 */
export function propagateTLE(tleLine1: string, tleLine2: string, date: Date = new Date()): LatLonAlt | null {
  try {
    const satrec = satellite.twoline2satrec(tleLine1.trim(), tleLine2.trim());
    const positionAndVelocity = satellite.propagate(satrec, date);

    if (!positionAndVelocity.position || typeof positionAndVelocity.position === 'boolean') {
      return null;
    }

    const gmst = satellite.gstime(date);
    const geodetic = satellite.eciToGeodetic(positionAndVelocity.position, gmst);

    const lat = satellite.degreesLat(geodetic.latitude);
    const lon = satellite.degreesLong(geodetic.longitude);
    const alt = geodetic.height;

    // Calculate scalar velocity in km/s
    let vel = 7.5;
    if (positionAndVelocity.velocity && typeof positionAndVelocity.velocity !== 'boolean') {
      const v = positionAndVelocity.velocity;
      vel = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
    }

    return {
      latitude: lat,
      longitude: lon,
      altitudeKm: Math.round(alt),
      velocityKmS: Number(vel.toFixed(2))
    };
  } catch (err) {
    // Return fallback if TLE propagation fails or epoch is out of range
    return null;
  }
}

/**
 * Converts spherical coordinates (lat, lon, altitude) to 3D Cartesian coordinates for Three.js
 * Earth radius is normalized to earthRadiusUnits (e.g. 5.0)
 */
export function latLonAltToCartesian(
  latDeg: number,
  lonDeg: number,
  altKm: number,
  earthRadiusUnits: number = 2.0
): Position3D {
  // Scale altitude relative to Earth real radius (~6371 km)
  const realEarthRadiusKm = 6371.0;
  const radius = earthRadiusUnits * (1 + altKm / realEarthRadiusKm);

  const phi = (90 - latDeg) * (Math.PI / 180);
  const theta = (lonDeg + 180) * (Math.PI / 180);

  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);

  return { x, y, z };
}

/**
 * Generates an array of 3D Cartesian points tracing the orbital path of a satellite
 */
export function generateOrbitalTrail(
  tleLine1: string,
  tleLine2: string,
  segments: number = 64,
  earthRadiusUnits: number = 2.0,
  referenceDate: Date = new Date()
): Position3D[] {
  const points: Position3D[] = [];
  try {
    const satrec = satellite.twoline2satrec(tleLine1.trim(), tleLine2.trim());
    // Orbital period in minutes: T = (2*pi / mean_motion_rad_per_min)
    const meanMotionRadPerMin = satrec.no;
    const periodMinutes = meanMotionRadPerMin > 0 ? (2 * Math.PI) / meanMotionRadPerMin : 95;
    const stepMinutes = periodMinutes / segments;

    for (let i = 0; i <= segments; i++) {
      const stepDate = new Date(referenceDate.getTime() + i * stepMinutes * 60 * 1000);
      const pv = satellite.propagate(satrec, stepDate);
      if (pv.position && typeof pv.position !== 'boolean') {
        const gmst = satellite.gstime(stepDate);
        const geodetic = satellite.eciToGeodetic(pv.position, gmst);
        const lat = satellite.degreesLat(geodetic.latitude);
        const lon = satellite.degreesLong(geodetic.longitude);
        const alt = geodetic.height;

        const pos = latLonAltToCartesian(lat, lon, alt, earthRadiusUnits);
        points.push(pos);
      }
    }
  } catch (e) {
    // Fallback ellipse if TLE fails
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * 2 * Math.PI;
      const r = earthRadiusUnits * 1.15;
      points.push({
        x: r * Math.cos(theta),
        y: r * Math.sin(theta) * 0.4,
        z: r * Math.sin(theta) * 0.9
      });
    }
  }

  return points;
}
