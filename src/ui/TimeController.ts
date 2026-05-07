/**
 * Componente UI para controlar la velocidad de simulación.
 *
 * Renderiza:
 *  - Slider con presets logarítmicos (1× → 10⁸×).
 *  - Botón Pausar/Reanudar.
 *  - Display del tiempo simulado transcurrido (días/años).
 */

import type { SolarSystem } from '../core/SolarSystem.js';
import { TIME_SCALE_PRESETS, DEFAULT_TIME_SCALE, DAYS_PER_YEAR } from '../data/constants.js';

export class TimeController {
  private readonly slider: HTMLInputElement;
  private readonly pauseButton: HTMLButtonElement;
  private readonly elapsedDisplay: HTMLSpanElement;
  private readonly speedLabel: HTMLSpanElement;
  private readonly unsubscribe: () => void;

  public constructor(mountPoint: HTMLElement, private readonly system: SolarSystem) {
    if (!mountPoint) {
      throw new Error('TimeController: mountPoint no proporcionado.');
    }
    mountPoint.innerHTML = this.template();

    const slider = mountPoint.querySelector<HTMLInputElement>('[data-role="speed-slider"]');
    const pauseBtn = mountPoint.querySelector<HTMLButtonElement>('[data-role="pause-btn"]');
    const elapsed = mountPoint.querySelector<HTMLSpanElement>('[data-role="elapsed"]');
    const label = mountPoint.querySelector<HTMLSpanElement>('[data-role="speed-label"]');

    if (!slider || !pauseBtn || !elapsed || !label) {
      throw new Error('TimeController: faltan elementos en el template.');
    }
    this.slider = slider;
    this.pauseButton = pauseBtn;
    this.elapsedDisplay = elapsed;
    this.speedLabel = label;

    // Inicializar con la velocidad por defecto.
    const defaultIdx = TIME_SCALE_PRESETS.findIndex((p) => p.value === DEFAULT_TIME_SCALE);
    this.slider.value = String(defaultIdx >= 0 ? defaultIdx : 0);
    this.updateSpeedLabel(defaultIdx >= 0 ? defaultIdx : 0);

    this.slider.addEventListener('input', this.handleSliderChange);
    this.pauseButton.addEventListener('click', this.handlePauseClick);

    this.unsubscribe = system.onStateChange((state) => {
      const days = state.elapsedSimDays;
      const years = days / DAYS_PER_YEAR;
      const text =
        years >= 1
          ? `${years.toFixed(2)} años`
          : `${days.toFixed(1)} días`;
      this.elapsedDisplay.textContent = text;
      this.pauseButton.textContent = state.isPaused ? '▶ Reanudar' : '⏸ Pausar';
      this.pauseButton.setAttribute('aria-pressed', String(state.isPaused));
    });
  }

  public dispose(): void {
    this.unsubscribe();
    this.slider.removeEventListener('input', this.handleSliderChange);
    this.pauseButton.removeEventListener('click', this.handlePauseClick);
  }

  private readonly handleSliderChange = (): void => {
    const idx = Number(this.slider.value);
    const preset = TIME_SCALE_PRESETS[idx];
    if (!preset) return;
    this.system.setTimeScale(preset.value);
    this.updateSpeedLabel(idx);
  };

  private readonly handlePauseClick = (): void => {
    this.system.togglePause();
  };

  private updateSpeedLabel(idx: number): void {
    const preset = TIME_SCALE_PRESETS[idx];
    if (preset) this.speedLabel.textContent = preset.label;
  }

  private template(): string {
    return `
      <h2 class="hud__heading">Control de Tiempo</h2>
      <div class="time-controller">
        <div class="time-controller__row">
          <label class="time-controller__label" for="speed-slider">
            Velocidad: <span class="time-controller__speed" data-role="speed-label"></span>
          </label>
          <input
            id="speed-slider"
            type="range"
            class="time-controller__slider"
            min="0"
            max="${TIME_SCALE_PRESETS.length - 1}"
            step="1"
            data-role="speed-slider"
            aria-label="Velocidad de simulación"
          />
        </div>
        <div class="time-controller__row time-controller__row--actions">
          <button
            type="button"
            class="time-controller__pause"
            data-role="pause-btn"
            aria-pressed="false"
          >⏸ Pausar</button>
          <span class="time-controller__elapsed">
            Transcurrido: <span data-role="elapsed">0 días</span>
          </span>
        </div>
      </div>
    `;
  }
}
