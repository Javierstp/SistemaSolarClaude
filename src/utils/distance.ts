/**
 * Cálculo de distancias entre cuerpos celestes.
 *
 * Como los cuerpos están en órbitas coplanares (aproximación 2D), usamos
 * la fórmula euclidiana directa entre sus coordenadas cartesianas en UA.
 *
 * Equivalente a la ley de cosenos en coordenadas polares:
 *   d = √(r₁² + r₂² − 2·r₁·r₂·cos(θ₁ − θ₂))
 *
 * Pero más limpio cuando ya tenemos las coordenadas (x, y).
 */

import type { Vector2D } from '../types/celestial.types.js';
import { AU_KM } from '../data/constants.js';

/** Resultado de un cálculo de distancia con representaciones múltiples. */
export interface DistanceResult {
  /** Distancia en Unidades Astronómicas. */
  readonly au: number;
  /** Distancia en kilómetros. */
  readonly km: number;
}

/**
 * Distancia euclidiana entre dos puntos (en UA), retornada también en km.
 */
export function distanceBetween(a: Vector2D, b: Vector2D): DistanceResult {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const au = Math.sqrt(dx * dx + dy * dy);
  return {
    au,
    km: au * AU_KM,
  };
}

/**
 * Formatea una distancia en km usando notación científica para magnitudes
 * grandes y separadores de miles para magnitudes pequeñas.
 */
export function formatKilometers(km: number): string {
  if (!Number.isFinite(km)) return '—';
  if (km === 0) return '0 km';
  if (km >= 1e9) return `${(km / 1e9).toFixed(3)} × 10⁹ km`;
  if (km >= 1e6) return `${(km / 1e6).toFixed(3)} × 10⁶ km`;
  return `${km.toLocaleString('es-ES', { maximumFractionDigits: 0 })} km`;
}

/** Formatea distancia en UA con 4 decimales de precisión. */
export function formatAU(au: number): string {
  if (!Number.isFinite(au)) return '—';
  return `${au.toFixed(4)} UA`;
}
