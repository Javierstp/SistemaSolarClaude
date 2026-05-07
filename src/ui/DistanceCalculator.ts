/**
 * Calculadora dinámica de distancia entre dos cuerpos celestes.
 *
 * Renderiza:
 *  - Dos selectores con todos los cuerpos del sistema.
 *  - Display que muestra la distancia actual en km y UA.
 *
 * Se actualiza en cada frame, ya que la distancia cambia conforme los
 * planetas orbitan.
 */

import type { SolarSystem } from '../core/SolarSystem.js';
import { distanceBetween, formatAU, formatKilometers } from '../utils/distance.js';

export class DistanceCalculator {
  private readonly selectA: HTMLSelectElement;
  private readonly selectB: HTMLSelectElement;
  private readonly auDisplay: HTMLSpanElement;
  private readonly kmDisplay: HTMLSpanElement;
  private readonly warning: HTMLParagraphElement;
  private readonly unsubscribe: () => void;

  public constructor(mountPoint: HTMLElement, private readonly system: SolarSystem) {
    if (!mountPoint) {
      throw new Error('DistanceCalculator: mountPoint no proporcionado.');
    }
    mountPoint.innerHTML = this.template();

    const a = mountPoint.querySelector<HTMLSelectElement>('[data-role="select-a"]');
    const b = mountPoint.querySelector<HTMLSelectElement>('[data-role="select-b"]');
    const au = mountPoint.querySelector<HTMLSpanElement>('[data-role="distance-au"]');
    const km = mountPoint.querySelector<HTMLSpanElement>('[data-role="distance-km"]');
    const warn = mountPoint.querySelector<HTMLParagraphElement>('[data-role="warning"]');
    if (!a || !b || !au || !km || !warn) {
      throw new Error('DistanceCalculator: faltan elementos en el template.');
    }
    this.selectA = a;
    this.selectB = b;
    this.auDisplay = au;
    this.kmDisplay = km;
    this.warning = warn;

    // Defaults: Tierra ↔ Marte (par interesante para mostrar variación).
    this.selectA.value = 'earth';
    this.selectB.value = 'mars';

    this.selectA.addEventListener('change', this.handleSelectionChange);
    this.selectB.addEventListener('change', this.handleSelectionChange);

    this.unsubscribe = system.onStateChange(() => this.updateDisplay());
    this.updateDisplay();
  }

  public dispose(): void {
    this.unsubscribe();
    this.selectA.removeEventListener('change', this.handleSelectionChange);
    this.selectB.removeEventListener('change', this.handleSelectionChange);
  }

  private readonly handleSelectionChange = (): void => {
    this.updateDisplay();
  };

  private updateDisplay(): void {
    const a = this.system.getBodyById(this.selectA.value);
    const b = this.system.getBodyById(this.selectB.value);

    if (!a || !b) {
      this.auDisplay.textContent = '—';
      this.kmDisplay.textContent = '—';
      this.warning.textContent = 'Selecciona dos cuerpos para calcular su distancia.';
      this.warning.hidden = false;
      return;
    }

    if (a.id === b.id) {
      this.auDisplay.textContent = '0 UA';
      this.kmDisplay.textContent = '0 km';
      this.warning.textContent = 'Has seleccionado el mismo cuerpo dos veces.';
      this.warning.hidden = false;
      return;
    }

    const result = distanceBetween(a.getPosition(), b.getPosition());
    this.auDisplay.textContent = formatAU(result.au);
    this.kmDisplay.textContent = formatKilometers(result.km);
    this.warning.hidden = true;
  }

  private template(): string {
    const options = this.system.bodies
      .map((body) => `<option value="${body.id}">${body.name}</option>`)
      .join('');
    return `
      <h2 class="hud__heading">Calculadora de Distancia</h2>
      <div class="distance-calc">
        <div class="distance-calc__pair">
          <label class="distance-calc__field">
            <span>Cuerpo A</span>
            <select data-role="select-a" aria-label="Cuerpo A">${options}</select>
          </label>
          <span class="distance-calc__sep" aria-hidden="true">↔</span>
          <label class="distance-calc__field">
            <span>Cuerpo B</span>
            <select data-role="select-b" aria-label="Cuerpo B">${options}</select>
          </label>
        </div>
        <dl class="distance-calc__result">
          <dt>UA</dt><dd data-role="distance-au">—</dd>
          <dt>km</dt><dd data-role="distance-km">—</dd>
        </dl>
        <p class="distance-calc__warning" data-role="warning" hidden></p>
      </div>
    `;
  }
}
