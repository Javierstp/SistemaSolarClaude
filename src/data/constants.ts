/**
 * Constantes astronómicas del Sistema Solar.
 * Fuente: NASA Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/)
 *
 * Notas:
 *  - Las distancias son al semieje mayor (órbitas reales son elípticas; aquí
 *    aproximamos a circulares con radio = semieje mayor para el prototipo).
 *  - `rotationPeriod` negativo indica rotación retrógrada (Venus, Urano).
 *  - `initialAngle` está pre-distribuido para que los planetas no arranquen
 *    alineados — más estético y permite probar la calculadora de distancias.
 */

import type { IPlanetData, IStarData, IScaleConfig } from '../types/celestial.types.js';

// ─────────────────────────────────────────────────────────────────────────────
// Constantes físicas universales
// ─────────────────────────────────────────────────────────────────────────────

/** Constante de gravitación universal — N·m²/kg² (CODATA 2018). */
export const G = 6.6743e-11;

/** Una Unidad Astronómica en kilómetros (definición IAU 2012). */
export const AU_KM = 1.495978707e8;

/** Segundos en un día terrestre. */
export const SECONDS_PER_DAY = 86_400;

/** Días en un año terrestre (juliano). */
export const DAYS_PER_YEAR = 365.25;

// ─────────────────────────────────────────────────────────────────────────────
// El Sol
// ─────────────────────────────────────────────────────────────────────────────

export const SUN: IStarData = {
  id: 'sun',
  name: 'Sol',
  kind: 'star',
  mass: 1.989e30,
  radius: 696_340,
  color: '#FDB813',
  distanceAU: 0,
  orbitalPeriod: null,
  rotationPeriod: 609.12, // promedio (rotación diferencial real)
};

// ─────────────────────────────────────────────────────────────────────────────
// Los 8 planetas
// ─────────────────────────────────────────────────────────────────────────────

export const PLANETS: ReadonlyArray<IPlanetData> = [
  {
    id: 'mercury',
    name: 'Mercurio',
    kind: 'planet',
    mass: 3.3011e23,
    radius: 2_439.7,
    color: '#8C8680',
    distanceAU: 0.387,
    orbitalPeriod: 87.97,
    rotationPeriod: 1407.6,
    initialAngle: 0.0,
  },
  {
    id: 'venus',
    name: 'Venus',
    kind: 'planet',
    mass: 4.8675e24,
    radius: 6_051.8,
    color: '#E6B87A',
    distanceAU: 0.723,
    orbitalPeriod: 224.70,
    rotationPeriod: -5832.5, // retrógrada
    initialAngle: 0.7,
  },
  {
    id: 'earth',
    name: 'Tierra',
    kind: 'planet',
    mass: 5.972e24,
    radius: 6_371.0,
    color: '#4A90E2',
    distanceAU: 1.000,
    orbitalPeriod: 365.25,
    rotationPeriod: 23.93,
    initialAngle: 1.4,
  },
  {
    id: 'mars',
    name: 'Marte',
    kind: 'planet',
    mass: 6.4171e23,
    radius: 3_389.5,
    color: '#CD5C3A',
    distanceAU: 1.524,
    orbitalPeriod: 686.97,
    rotationPeriod: 24.62,
    initialAngle: 2.1,
  },
  {
    id: 'jupiter',
    name: 'Júpiter',
    kind: 'planet',
    mass: 1.8982e27,
    radius: 69_911,
    color: '#D8A878',
    distanceAU: 5.204,
    orbitalPeriod: 4_332.59,
    rotationPeriod: 9.93,
    initialAngle: 2.8,
  },
  {
    id: 'saturn',
    name: 'Saturno',
    kind: 'planet',
    mass: 5.6834e26,
    radius: 58_232,
    color: '#E8D8A0',
    distanceAU: 9.582,
    orbitalPeriod: 10_759.22,
    rotationPeriod: 10.66,
    initialAngle: 3.5,
  },
  {
    id: 'uranus',
    name: 'Urano',
    kind: 'planet',
    mass: 8.6810e25,
    radius: 25_362,
    color: '#9FE3E8',
    distanceAU: 19.218,
    orbitalPeriod: 30_688.50,
    rotationPeriod: -17.24, // retrógrada
    initialAngle: 4.2,
  },
  {
    id: 'neptune',
    name: 'Neptuno',
    kind: 'planet',
    mass: 1.02413e26,
    radius: 24_622,
    color: '#4166F5',
    distanceAU: 30.07,
    orbitalPeriod: 60_182.00,
    rotationPeriod: 16.11,
    initialAngle: 4.9,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Configuración de escalado visual
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Factores calibrados para escalado logarítmico.
 *
 * Calibración:
 *  - radiusFactor=8: log10(696340)≈5.84 → 47px para el Sol
 *                    log10(2440)≈3.39 → 27px para Mercurio
 *  - distanceFactor=80: log10(0.387+1)≈0.142 → ~11px
 *                       log10(30.07+1)≈1.49 → ~119px
 *  - minRadiusPx=4: garantiza que ningún planeta sea menor a 4 píxeles.
 */
export const DEFAULT_SCALE_CONFIG: IScaleConfig = {
  radiusFactor: 8,
  distanceFactor: 80,
  logBase: 10,
  minRadiusPx: 4,
};

// ─────────────────────────────────────────────────────────────────────────────
// Velocidades temporales preconfiguradas
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Multiplicadores temporales discretos (escala logarítmica).
 * Significado: cuántos segundos simulados transcurren por cada segundo real.
 *
 * 86_400×    → 1 día simulado por segundo real
 * 8.64e6×    → 100 días por segundo
 * 3.15e7×    → 1 año por segundo (≈ Tierra orbita en 1 segundo)
 */
export const TIME_SCALE_PRESETS: ReadonlyArray<{ label: string; value: number }> = [
  { label: 'Tiempo real', value: 1 },
  { label: '1 hora/seg', value: 3_600 },
  { label: '1 día/seg', value: 86_400 },
  { label: '10 días/seg', value: 864_000 },
  { label: '100 días/seg', value: 8_640_000 },
  { label: '1 año/seg', value: 31_557_600 },
  { label: '10 años/seg', value: 315_576_000 },
];

/** Velocidad por defecto al iniciar la app. */
export const DEFAULT_TIME_SCALE = 8_640_000; // 100 días/seg
