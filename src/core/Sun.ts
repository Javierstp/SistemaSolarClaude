/**
 * El Sol — cuerpo central estático del sistema.
 *
 * En esta simulación 2D heliocéntrica, el Sol no se mueve (su posición es
 * el origen de coordenadas). Si en el futuro modelamos el baricentro del
 * sistema, el Sol también describiría una pequeña órbita.
 */

import { CelestialBody } from './CelestialBody.js';
import type { IStarData } from '../types/celestial.types.js';

export class Sun extends CelestialBody {
  public constructor(data: IStarData) {
    super(data);
    this._position = { x: 0, y: 0 };
  }

  public override update(_deltaSimSeconds: number): void {
    // No-op: el Sol está en el origen y permanece allí.
  }
}
