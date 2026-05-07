/**
 * Bootstrap del prototipo del Sistema Solar.
 *
 * 1. Resuelve el canvas y los puntos de montaje del HUD.
 * 2. Construye el orquestador `SolarSystem`.
 * 3. Monta los componentes UI sobre los nodos del DOM.
 * 4. Arranca el loop de animación.
 *
 * Maneja errores de inicialización mostrando un mensaje en pantalla
 * en vez de fallar silenciosamente.
 */

import { SolarSystem } from './core/SolarSystem.js';
import { TimeController } from './ui/TimeController.js';
import { DistanceCalculator } from './ui/DistanceCalculator.js';
import { InfoPanel } from './ui/InfoPanel.js';

function getRequiredElement<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) {
    throw new Error(`Elemento requerido no encontrado: ${selector}`);
  }
  return el;
}

function showFatalError(message: string): void {
  const banner = document.createElement('div');
  banner.style.cssText = `
    position: fixed; inset: 0; display: flex; align-items: center;
    justify-content: center; background: #02030a; color: #ff6b6b;
    font-family: system-ui, sans-serif; font-size: 14px; padding: 24px;
    text-align: center; z-index: 9999;
  `;
  banner.textContent = `⚠ ${message}`;
  document.body.appendChild(banner);
}

function bootstrap(): void {
  try {
    const canvas = getRequiredElement<HTMLCanvasElement>('#solar-canvas');
    const timeMount = getRequiredElement<HTMLElement>('#time-controller-mount');
    const distanceMount = getRequiredElement<HTMLElement>('#distance-calculator-mount');
    const infoMount = getRequiredElement<HTMLElement>('#info-panel-mount');

    const system = new SolarSystem(canvas);

    // Componentes UI — cada uno se suscribe al sistema y limpia sus listeners
    // si fuera necesario hacer dispose en un futuro (p. ej. SPA con rutas).
    new TimeController(timeMount, system);
    new DistanceCalculator(distanceMount, system);
    new InfoPanel(infoMount, system);

    system.start();

    // Hot Module Replacement (Vite): detener loop al recargar.
    if (import.meta.hot) {
      import.meta.hot.dispose(() => system.stop());
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error desconocido al iniciar la app.';
    console.error('[bootstrap]', error);
    showFatalError(`No se pudo iniciar la simulación: ${message}`);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
