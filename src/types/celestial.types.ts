/**
 * Definiciones de tipos para los cuerpos celestes del Sistema Solar.
 *
 * Convenciones de unidades:
 *  - Masa:           kilogramos (kg)
 *  - Radio:          kilómetros (km)
 *  - Distancia:      Unidades Astronómicas (UA) — 1 UA ≈ 1.495978707e8 km
 *  - Periodos:       días terrestres (orbital) y horas (rotación)
 *  - Color:          string CSS (hex, rgb, etc.)
 *
 * Los campos opcionales (`null`) cubren el caso de datos astronómicos no
 * disponibles. Los consumidores deben validarlos o derivarlos por fórmulas
 * físicas (ej. Kepler) antes de usarlos.
 */

/** Vector cartesiano 2D en UA (Unidades Astronómicas). */
export interface Vector2D {
  readonly x: number;
  readonly y: number;
}

/** Tipo discriminado para distinguir cuerpos en runtime sin `instanceof`. */
export type BodyKind = 'star' | 'planet';

/**
 * Datos crudos de un cuerpo celeste tal como se almacenan en el archivo
 * de constantes. Sin estado de simulación.
 */
export interface ICelestialBodyData {
  readonly id: string;
  readonly name: string;
  readonly kind: BodyKind;
  readonly mass: number;          // kg
  readonly radius: number;        // km
  readonly color: string;         // CSS color
  /** Distancia media al Sol en UA. `0` para el Sol. */
  readonly distanceAU: number;
  /** Periodo orbital en días terrestres. `null` para el Sol o si falta el dato. */
  readonly orbitalPeriod: number | null;
  /** Periodo de rotación en horas. Negativo = retrógrada. `null` si no disponible. */
  readonly rotationPeriod: number | null;
  /** Ángulo orbital inicial en radianes (para que no arranquen todos alineados). */
  readonly initialAngle?: number;
}

/** Datos específicos de un planeta — garantiza que `distanceAU > 0`. */
export interface IPlanetData extends ICelestialBodyData {
  readonly kind: 'planet';
}

/** Datos específicos del Sol (o cualquier estrella central). */
export interface IStarData extends ICelestialBodyData {
  readonly kind: 'star';
  readonly distanceAU: 0;
}

/** Estado de simulación mutable de un cuerpo en órbita. */
export interface IOrbitState {
  /** Ángulo actual en radianes, normalizado a [0, 2π). */
  currentAngle: number;
  /** Posición cartesiana actual en UA, derivada de `currentAngle`. */
  position: Vector2D;
}

/** Configuración de escalado logarítmico inyectada al renderer. */
export interface IScaleConfig {
  /** Factor multiplicador para el radio (resultado en píxeles base). */
  readonly radiusFactor: number;
  /** Factor multiplicador para la distancia orbital (resultado en píxeles base). */
  readonly distanceFactor: number;
  /** Base del logaritmo (típicamente 10). */
  readonly logBase: number;
  /** Radio mínimo en píxeles para garantizar visibilidad de cuerpos pequeños. */
  readonly minRadiusPx: number;
}

/** Estado global del sistema solar, expuesto a los componentes UI. */
export interface ISimulationState {
  /** Multiplicador del tiempo: 1 = tiempo real, 1e6 = 1 millón de veces más rápido. */
  timeScale: number;
  /** Si `true`, la animación está pausada. */
  isPaused: boolean;
  /** Tiempo simulado transcurrido en días terrestres desde el inicio. */
  elapsedSimDays: number;
}
