/**
 * Planeta orbitando al Sol en órbita circular.
 *
 * Implementa la lógica de avance temporal:
 *   - Si falta `orbitalPeriod` en los datos, lo deriva por la 3ª Ley de Kepler.
 *   - En cada `update()` actualiza el ángulo orbital y la posición cartesiana.
 */

import { CelestialBody } from './CelestialBody.js';
import type { IPlanetData, Vector2D } from '../types/celestial.types.js';
import {
  angularAdvance,
  keplerThirdLaw,
  normalizeAngle,
  polarToCartesian,
} from '../utils/physics.js';
import { AU_KM, SECONDS_PER_DAY, SUN } from '../data/constants.js';

export class Planet extends CelestialBody {
  /** Ángulo orbital actual, normalizado a [0, 2π). */
  private _currentAngle: number;

  /** Periodo orbital efectivo (días) — derivado por Kepler si faltaba el dato. */
  public readonly effectiveOrbitalPeriod: number;

  public constructor(data: IPlanetData) {
    super(data);

    if (data.distanceAU <= 0) {
      throw new Error(
        `Planet[${data.name}]: 'distanceAU' debe ser > 0 (los planetas orbitan, no son estáticos).`,
      );
    }

    this.effectiveOrbitalPeriod = this.resolveOrbitalPeriod(data);
    this._currentAngle = normalizeAngle(data.initialAngle ?? 0);
    this._position = this.computePosition();
  }

  public override update(deltaSimSeconds: number): void {
    const deltaAngle = angularAdvance(this.effectiveOrbitalPeriod, deltaSimSeconds);
    this._currentAngle = normalizeAngle(this._currentAngle + deltaAngle);
    this._position = this.computePosition();
  }

  /** Ángulo orbital actual en radianes (lectura). */
  public get currentAngle(): number {
    return this._currentAngle;
  }

  /**
   * Si `data.orbitalPeriod` está disponible, úsalo. Si no, derívalo por la
   * 3ª Ley de Kepler usando la masa del Sol y la distancia orbital.
   */
  private resolveOrbitalPeriod(data: IPlanetData): number {
    if (data.orbitalPeriod !== null && Number.isFinite(data.orbitalPeriod)) {
      return data.orbitalPeriod;
    }
    // Fallback: derivar por Kepler.
    const semiMajorAxisM = data.distanceAU * AU_KM * 1000; // UA → km → m
    const periodSeconds = keplerThirdLaw(semiMajorAxisM, SUN.mass);
    return periodSeconds / SECONDS_PER_DAY;
  }

  /** Posición cartesiana en UA usando la convención: 0 = +X, antihorario. */
  private computePosition(): Vector2D {
    return polarToCartesian(this.distanceAU, this._currentAngle);
  }
}
