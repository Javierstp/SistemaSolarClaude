/**
 * SolarSystem — orquestador principal.
 *
 * Componente "main" del prototipo. Mantiene:
 *  - El array de cuerpos celestes (Sol + 8 planetas).
 *  - El estado de simulación (timeScale, isPaused, elapsedSimDays).
 *  - El loop de animación (requestAnimationFrame).
 *  - La instancia del Renderer.
 *
 * Expone una API pública mínima para que los componentes UI manipulen la
 * simulación sin acoplarse a su interior.
 */

import { CelestialBody } from './CelestialBody.js';
import { Planet } from './Planet.js';
import { Sun } from './Sun.js';
import { Renderer } from './Renderer.js';
import {
  DEFAULT_SCALE_CONFIG,
  DEFAULT_TIME_SCALE,
  PLANETS,
  SECONDS_PER_DAY,
  SUN,
} from '../data/constants.js';
import type { ISimulationState } from '../types/celestial.types.js';

/** Listener invocado cada frame con el estado actualizado. */
export type StateListener = (state: ISimulationState, bodies: ReadonlyArray<CelestialBody>) => void;

/** Listener invocado cuando el usuario selecciona/deselecciona un cuerpo. */
export type SelectionListener = (body: CelestialBody | null) => void;

export class SolarSystem {
  public readonly bodies: ReadonlyArray<CelestialBody>;
  private readonly renderer: Renderer;
  private rafId: number | null = null;
  private lastTimestamp: number | null = null;

  private state: ISimulationState = {
    timeScale: DEFAULT_TIME_SCALE,
    isPaused: false,
    elapsedSimDays: 0,
  };

  private readonly stateListeners = new Set<StateListener>();
  private readonly selectionListeners = new Set<SelectionListener>();

  public constructor(canvas: HTMLCanvasElement) {
    // Construir Sol + planetas. Errores de validación se propagan.
    const sun = new Sun(SUN);
    const planets = PLANETS.map((p) => new Planet(p));
    this.bodies = [sun, ...planets];

    const maxDistanceAU = Math.max(...this.bodies.map((b) => b.distanceAU));
    this.renderer = new Renderer(canvas, DEFAULT_SCALE_CONFIG, maxDistanceAU);

    // Click → hit test → seleccionar.
    canvas.addEventListener('click', this.handleCanvasClick);
  }

  /** Arranca el loop de animación. */
  public start(): void {
    if (this.rafId !== null) return;
    this.lastTimestamp = null;
    this.rafId = requestAnimationFrame(this.tick);
  }

  /** Detiene el loop de animación y libera recursos. */
  public stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.renderer.dispose();
  }

  // ─── API para UI ──────────────────────────────────────────

  public setTimeScale(scale: number): void {
    if (!Number.isFinite(scale) || scale < 0) {
      throw new RangeError(`setTimeScale: valor inválido ${scale}`);
    }
    this.state = { ...this.state, timeScale: scale };
  }

  public togglePause(): void {
    this.state = { ...this.state, isPaused: !this.state.isPaused };
  }

  public setPaused(paused: boolean): void {
    this.state = { ...this.state, isPaused: paused };
  }

  public getState(): ISimulationState {
    return this.state;
  }

  public getBodyById(id: string): CelestialBody | null {
    return this.bodies.find((b) => b.id === id) ?? null;
  }

  /** Selecciona un cuerpo programáticamente (ej. desde URL hash). */
  public selectBody(id: string | null): void {
    this.renderer.selectedBodyId = id;
    const body = id ? this.getBodyById(id) : null;
    this.emitSelection(body);
  }

  public onStateChange(listener: StateListener): () => void {
    this.stateListeners.add(listener);
    return () => this.stateListeners.delete(listener);
  }

  public onSelectionChange(listener: SelectionListener): () => void {
    this.selectionListeners.add(listener);
    return () => this.selectionListeners.delete(listener);
  }

  // ─── Loop principal ───────────────────────────────────────

  private readonly tick = (now: number): void => {
    this.rafId = requestAnimationFrame(this.tick);

    if (this.lastTimestamp === null) {
      this.lastTimestamp = now;
      this.renderer.render(this.bodies);
      return;
    }

    const deltaRealMs = now - this.lastTimestamp;
    this.lastTimestamp = now;

    if (!this.state.isPaused && deltaRealMs > 0) {
      // Convertir Δt real a Δt simulado.
      const deltaSimSeconds = (deltaRealMs / 1000) * this.state.timeScale;

      for (const body of this.bodies) {
        body.update(deltaSimSeconds);
      }

      this.state = {
        ...this.state,
        elapsedSimDays: this.state.elapsedSimDays + deltaSimSeconds / SECONDS_PER_DAY,
      };
    }

    this.renderer.render(this.bodies);
    this.emitState();
  };

  // ─── Eventos ──────────────────────────────────────────────

  private readonly handleCanvasClick = (event: MouseEvent): void => {
    const rect = (event.currentTarget as HTMLCanvasElement).getBoundingClientRect();
    const cssX = event.clientX - rect.left;
    const cssY = event.clientY - rect.top;
    const hit = this.renderer.hitTest(cssX, cssY, this.bodies);
    this.renderer.selectedBodyId = hit?.id ?? null;
    this.emitSelection(hit);
  };

  private emitState(): void {
    for (const listener of this.stateListeners) {
      listener(this.state, this.bodies);
    }
  }

  private emitSelection(body: CelestialBody | null): void {
    for (const listener of this.selectionListeners) {
      listener(body);
    }
  }
}
