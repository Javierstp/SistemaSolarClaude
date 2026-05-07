/**
 * Utilidades de escalado logarítmico.
 *
 * Motivación: las escalas reales del Sistema Solar tienen rangos enormes:
 *   - Radios: 2.439 km (Mercurio) a 696.340 km (Sol) → factor 285×
 *   - Distancias: 0.387 UA (Mercurio) a 30.07 UA (Neptuno) → factor 78×
 *
 * Si renderizamos lineal, el Sol cubre la pantalla y los planetas son
 * subpíxeles. La escala logarítmica comprime estos rangos manteniendo
 * el orden relativo (los planetas más grandes siguen viéndose más grandes,
 * los más lejanos siguen estando más lejos), pero todos resultan visibles
 * y separables visualmente.
 *
 * Fórmula base:
 *   scaled(value) = log_base(value + offset) × factor
 *
 * El `offset = 1` evita log(0) y asegura que valores muy pequeños no
 * generen resultados negativos.
 */

import type { IScaleConfig } from '../types/celestial.types.js';

/**
 * Escala logarítmica genérica.
 * @param value  Valor real positivo (radio en km, distancia en UA, etc.)
 * @param base   Base del logaritmo (10 por defecto)
 * @param factor Multiplicador final (calibra el resultado a píxeles)
 * @param offset Desplazamiento para evitar log(0). Por defecto 1.
 */
export function logScale(
  value: number,
  base: number = 10,
  factor: number = 1,
  offset: number = 1,
): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`logScale: 'value' debe ser un número finito >= 0, recibido: ${value}`);
  }
  return (Math.log(value + offset) / Math.log(base)) * factor;
}

/**
 * Convierte un radio real (km) a píxeles para el render.
 * Aplica un mínimo de píxeles para garantizar visibilidad de cuerpos pequeños.
 */
export function scaleRadius(radiusKm: number, config: IScaleConfig): number {
  const scaled = logScale(radiusKm, config.logBase, config.radiusFactor);
  return Math.max(scaled, config.minRadiusPx);
}

/**
 * Convierte una distancia orbital (UA) a píxeles para el render.
 * El Sol (distanceAU = 0) queda en el origen.
 */
export function scaleDistance(distanceAU: number, config: IScaleConfig): number {
  if (distanceAU === 0) return 0;
  return logScale(distanceAU, config.logBase, config.distanceFactor);
}

/**
 * Calcula el radio máximo de la órbita más externa (Neptuno) para el ajuste
 * del viewport. Útil para que el `Renderer` decida el zoom inicial.
 */
export function calculateMaxOrbitPx(
  maxDistanceAU: number,
  config: IScaleConfig,
): number {
  return scaleDistance(maxDistanceAU, config);
}
