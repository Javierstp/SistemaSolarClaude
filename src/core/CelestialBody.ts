/**
 * Clase abstracta base para cualquier cuerpo celeste (estrella, planeta...).
 *
 * Encapsula los datos inmutables (masa, radio, color) y expone una interfaz
 * común que el `Renderer` puede consumir sin saber el subtipo concreto.
 */

import type {
  BodyKind,
  ICelestialBodyData,
  Vector2D,
} from '../types/celestial.types.js';

export abstract class CelestialBody {
  public readonly id: string;
  public readonly name: string;
  public readonly kind: BodyKind;
  public readonly mass: number;       // kg
  public readonly radius: number;     // km
  public readonly color: string;
  public readonly distanceAU: number;
  public readonly orbitalPeriod: number | null;
  public readonly rotationPeriod: number | null;

  protected _position: Vector2D = { x: 0, y: 0 };

  protected constructor(data: ICelestialBodyData) {
    this.validateData(data);
    this.id = data.id;
    this.name = data.name;
    this.kind = data.kind;
    this.mass = data.mass;
    this.radius = data.radius;
    this.color = data.color;
    this.distanceAU = data.distanceAU;
    this.orbitalPeriod = data.orbitalPeriod;
    this.rotationPeriod = data.rotationPeriod;
  }

  /**
   * Avanza el estado del cuerpo en `deltaSimSeconds` segundos simulados.
   * Implementación específica en cada subclase.
   */
  public abstract update(deltaSimSeconds: number): void;

  /** Posición cartesiana actual en UA. */
  public getPosition(): Vector2D {
    return this._position;
  }

  /**
   * Validación de datos críticos. Lanza errores descriptivos si algún campo
   * obligatorio falta o tiene valor inválido.
   */
  private validateData(data: ICelestialBodyData): void {
    if (!data.id || !data.name) {
      throw new Error(`CelestialBody: 'id' y 'name' son requeridos.`);
    }
    if (!Number.isFinite(data.mass) || data.mass <= 0) {
      throw new Error(`CelestialBody[${data.name}]: 'mass' debe ser positivo, recibido: ${data.mass}`);
    }
    if (!Number.isFinite(data.radius) || data.radius <= 0) {
      throw new Error(`CelestialBody[${data.name}]: 'radius' debe ser positivo, recibido: ${data.radius}`);
    }
    if (!Number.isFinite(data.distanceAU) || data.distanceAU < 0) {
      throw new Error(`CelestialBody[${data.name}]: 'distanceAU' debe ser >= 0, recibido: ${data.distanceAU}`);
    }
  }
}
