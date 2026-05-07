/**
 * Fórmulas físicas para mecánica orbital.
 *
 * Simplificación del prototipo: asumimos órbitas CIRCULARES (excentricidad = 0).
 * Esto es suficientemente preciso visualmente — la excentricidad real máxima
 * es Mercurio con e ≈ 0.205, que produce una órbita levemente ovalada pero
 * no perceptible a esta escala.
 *
 * Para una simulación más rigurosa habría que resolver la ecuación de Kepler:
 *   M = E − e·sin(E)
 * donde M es la anomalía media y E la anomalía excéntrica. Lo dejamos como
 * mejora futura.
 */

import type { Vector2D } from '../types/celestial.types.js';
import { G, SECONDS_PER_DAY } from '../data/constants.js';

/**
 * Tercera Ley de Kepler:
 *   T² = (4π² / GM) × a³
 *
 * Despejando T:
 *   T = 2π × √(a³ / GM)
 *
 * @param semiMajorAxisM Semi-eje mayor en metros.
 * @param centralMassKg  Masa del cuerpo central en kg (típicamente el Sol).
 * @returns Periodo orbital en segundos.
 *
 * Uso: validar/derivar `orbitalPeriod` cuando falta el dato.
 */
export function keplerThirdLaw(semiMajorAxisM: number, centralMassKg: number): number {
  if (semiMajorAxisM <= 0 || centralMassKg <= 0) {
    throw new RangeError(
      `keplerThirdLaw: parámetros deben ser positivos (a=${semiMajorAxisM}, M=${centralMassKg})`,
    );
  }
  const aCubed = semiMajorAxisM ** 3;
  return 2 * Math.PI * Math.sqrt(aCubed / (G * centralMassKg));
}

/**
 * Avance angular durante un intervalo de tiempo, asumiendo órbita circular
 * con velocidad angular constante:
 *
 *   ω = 2π / T          (velocidad angular en rad/s)
 *   Δθ = ω × Δt         (avance angular)
 *
 * @param orbitalPeriodDays Periodo orbital en días terrestres.
 * @param deltaSimSeconds   Tiempo simulado transcurrido en segundos.
 * @returns Avance angular en radianes.
 */
export function angularAdvance(orbitalPeriodDays: number, deltaSimSeconds: number): number {
  if (orbitalPeriodDays <= 0) {
    throw new RangeError(`angularAdvance: periodo orbital debe ser positivo, recibido: ${orbitalPeriodDays}`);
  }
  const periodSeconds = orbitalPeriodDays * SECONDS_PER_DAY;
  const angularVelocity = (2 * Math.PI) / periodSeconds; // rad/s
  return angularVelocity * deltaSimSeconds;
}

/**
 * Normaliza un ángulo al rango [0, 2π) — evita drift acumulativo de Δθ
 * con `timeScale` muy grandes.
 */
export function normalizeAngle(angleRad: number): number {
  const twoPi = 2 * Math.PI;
  const remainder = angleRad % twoPi;
  return remainder < 0 ? remainder + twoPi : remainder;
}

/**
 * Conversión de coordenadas polares (radio, ángulo) a cartesianas (x, y).
 *
 *   x = r × cos(θ)
 *   y = r × sin(θ)
 *
 * Convención: ángulo θ = 0 apunta hacia +X, sentido antihorario.
 */
export function polarToCartesian(radius: number, angleRad: number): Vector2D {
  return {
    x: radius * Math.cos(angleRad),
    y: radius * Math.sin(angleRad),
  };
}
