/**
 * Panel lateral con información detallada del cuerpo seleccionado.
 *
 * Se oculta cuando no hay selección; aparece al hacer click sobre
 * un planeta en el canvas (manejado por SolarSystem.handleCanvasClick).
 */

import type { CelestialBody } from '../core/CelestialBody.js';
import type { SolarSystem } from '../core/SolarSystem.js';
import { AU_KM } from '../data/constants.js';

export class InfoPanel {
  private readonly mountPoint: HTMLElement;
  private readonly unsubscribe: () => void;

  public constructor(mountPoint: HTMLElement, system: SolarSystem) {
    if (!mountPoint) throw new Error('InfoPanel: mountPoint no proporcionado.');
    this.mountPoint = mountPoint;
    this.renderEmpty();

    this.unsubscribe = system.onSelectionChange((body) => {
      if (!body) {
        this.renderEmpty();
      } else {
        this.renderBody(body);
      }
    });
  }

  public dispose(): void {
    this.unsubscribe();
  }

  private renderEmpty(): void {
    this.mountPoint.innerHTML = `
      <h2 class="hud__heading">Información</h2>
      <p class="info-panel__empty">Haz click en un planeta o el Sol para ver sus datos.</p>
    `;
  }

  private renderBody(body: CelestialBody): void {
    const massStr = body.mass.toExponential(3);
    const radiusStr = `${body.radius.toLocaleString('es-ES')} km`;
    const distStr =
      body.distanceAU === 0
        ? '— (centro)'
        : `${body.distanceAU.toFixed(3)} UA · ${(body.distanceAU * AU_KM).toExponential(3)} km`;
    const orbitalStr = body.orbitalPeriod !== null
      ? `${body.orbitalPeriod.toLocaleString('es-ES', { maximumFractionDigits: 2 })} días`
      : '—';
    const rotationStr = body.rotationPeriod !== null
      ? `${Math.abs(body.rotationPeriod).toFixed(2)} h${body.rotationPeriod < 0 ? ' (retrógrada)' : ''}`
      : '—';

    this.mountPoint.innerHTML = `
      <h2 class="hud__heading">
        <span class="info-panel__swatch" style="background:${body.color}" aria-hidden="true"></span>
        ${body.name}
      </h2>
      <dl class="info-panel__data">
        <div><dt>Tipo</dt><dd>${body.kind === 'star' ? 'Estrella' : 'Planeta'}</dd></div>
        <div><dt>Masa</dt><dd>${massStr} kg</dd></div>
        <div><dt>Radio</dt><dd>${radiusStr}</dd></div>
        <div><dt>Distancia al Sol</dt><dd>${distStr}</dd></div>
        <div><dt>Periodo orbital</dt><dd>${orbitalStr}</dd></div>
        <div><dt>Periodo de rotación</dt><dd>${rotationStr}</dd></div>
      </dl>
    `;
  }
}
