/**
 * Renderer del Sistema Solar usando Canvas 2D.
 *
 * Responsabilidades:
 *  - Pintar fondo estrellado (cacheado en off-screen canvas).
 *  - Pintar órbitas como círculos punteados.
 *  - Pintar Sol y planetas con escala logarítmica.
 *  - Pintar etiquetas de los planetas.
 *  - Resaltar el cuerpo seleccionado.
 *  - Manejar resize y HiDPI.
 *  - Hit-detection para clicks sobre planetas.
 *
 * No conoce la simulación: solo recibe un array de `CelestialBody` ya
 * actualizados y pinta su estado actual.
 */

import type { CelestialBody } from './CelestialBody.js';
import type { IScaleConfig, Vector2D } from '../types/celestial.types.js';
import { scaleDistance, scaleRadius, calculateMaxOrbitPx } from '../utils/scaling.js';

const VIEWPORT_MARGIN = 0.9;          // El 90% del semi-lado más corto = órbita máxima
const MIN_HITBOX_PX = 10;             // Hit-box mínimo para clicks
const STAR_COUNT = 400;
const ORBIT_DASH = [2, 6];

export class Renderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly scaleConfig: IScaleConfig;
  private readonly resizeObserver: ResizeObserver;
  private starsCache: HTMLCanvasElement | null = null;
  private viewportZoom = 1;           // píxeles-por-unidad-logarítmica
  private cssWidth = 0;
  private cssHeight = 0;
  private dpr = 1;

  /** ID del cuerpo actualmente seleccionado por el usuario, o null. */
  public selectedBodyId: string | null = null;

  public constructor(
    canvas: HTMLCanvasElement,
    scaleConfig: IScaleConfig,
    private readonly maxDistanceAU: number,
  ) {
    if (!canvas) {
      throw new Error('Renderer: canvas no proporcionado.');
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Renderer: no se pudo obtener contexto 2D del canvas.');
    }
    this.canvas = canvas;
    this.ctx = ctx;
    this.scaleConfig = scaleConfig;

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.canvas);
    this.handleResize();
  }

  /** Limpia listeners. Llamar al desmontar. */
  public dispose(): void {
    this.resizeObserver.disconnect();
    this.starsCache = null;
  }

  /** Pinta un frame completo. */
  public render(bodies: ReadonlyArray<CelestialBody>): void {
    const { ctx, cssWidth, cssHeight } = this;

    ctx.clearRect(0, 0, cssWidth, cssHeight);
    this.drawStarBackground();
    this.drawOrbits(bodies);
    this.drawBodies(bodies);
  }

  /**
   * Devuelve el cuerpo bajo las coordenadas de pantalla (x, y), o null.
   * Útil para detectar clicks. Las coordenadas son CSS pixels relativas
   * al canvas.
   */
  public hitTest(
    cssX: number,
    cssY: number,
    bodies: ReadonlyArray<CelestialBody>,
  ): CelestialBody | null {
    const center = this.getCenter();
    // Iteramos en orden inverso para que los planetas más pequeños/cercanos
    // tengan prioridad sobre los más grandes (que pueden solapar).
    for (let i = bodies.length - 1; i >= 0; i--) {
      const body = bodies[i]!;
      const screenPos = this.worldToScreen(body.getPosition(), center);
      const radiusPx = Math.max(scaleRadius(body.radius, this.scaleConfig), MIN_HITBOX_PX);
      const dx = cssX - screenPos.x;
      const dy = cssY - screenPos.y;
      if (dx * dx + dy * dy <= radiusPx * radiusPx) {
        return body;
      }
    }
    return null;
  }

  // ───────────────────────────────────────────────────────────
  // Privados: dibujo
  // ───────────────────────────────────────────────────────────

  private drawStarBackground(): void {
    if (!this.starsCache) {
      this.starsCache = this.buildStarsCache();
    }
    this.ctx.drawImage(this.starsCache, 0, 0, this.cssWidth, this.cssHeight);
  }

  private buildStarsCache(): HTMLCanvasElement {
    const cache = document.createElement('canvas');
    cache.width = Math.max(1, Math.floor(this.cssWidth));
    cache.height = Math.max(1, Math.floor(this.cssHeight));
    const c = cache.getContext('2d');
    if (!c) return cache;

    // Fondo gradiente radial sutil para simular profundidad cósmica.
    const gradient = c.createRadialGradient(
      cache.width / 2, cache.height / 2, 0,
      cache.width / 2, cache.height / 2, Math.max(cache.width, cache.height) / 1.4,
    );
    gradient.addColorStop(0, '#0a0e1a');
    gradient.addColorStop(1, '#02030a');
    c.fillStyle = gradient;
    c.fillRect(0, 0, cache.width, cache.height);

    // Estrellas pseudo-aleatorias deterministas.
    for (let i = 0; i < STAR_COUNT; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
      const px = (Math.abs(x) * cache.width);
      const py = (Math.abs(y) * cache.height);
      const size = Math.abs((Math.sin(i * 2.345) * 2)) + 0.3;
      const alpha = 0.3 + (Math.abs(Math.cos(i * 3.21)) * 0.7);
      c.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
      c.fillRect(px, py, size, size);
    }
    return cache;
  }

  private drawOrbits(bodies: ReadonlyArray<CelestialBody>): void {
    const { ctx } = this;
    const center = this.getCenter();

    ctx.save();
    ctx.strokeStyle = 'rgba(180, 200, 255, 0.18)';
    ctx.lineWidth = 1;
    ctx.setLineDash(ORBIT_DASH);

    for (const body of bodies) {
      if (body.kind !== 'planet') continue;
      const orbitPx = scaleDistance(body.distanceAU, this.scaleConfig) * this.viewportZoom;
      ctx.beginPath();
      ctx.arc(center.x, center.y, orbitPx, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawBodies(bodies: ReadonlyArray<CelestialBody>): void {
    const { ctx } = this;
    const center = this.getCenter();

    for (const body of bodies) {
      const screenPos = this.worldToScreen(body.getPosition(), center);
      const radiusPx = scaleRadius(body.radius, this.scaleConfig);
      const isSelected = this.selectedBodyId === body.id;

      // Glow sutil para el Sol y para el cuerpo seleccionado.
      if (body.kind === 'star') {
        const haloGradient = ctx.createRadialGradient(
          screenPos.x, screenPos.y, 0,
          screenPos.x, screenPos.y, radiusPx * 3,
        );
        haloGradient.addColorStop(0, 'rgba(253, 184, 19, 0.6)');
        haloGradient.addColorStop(1, 'rgba(253, 184, 19, 0)');
        ctx.fillStyle = haloGradient;
        ctx.beginPath();
        ctx.arc(screenPos.x, screenPos.y, radiusPx * 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cuerpo sólido.
      ctx.fillStyle = body.color;
      ctx.beginPath();
      ctx.arc(screenPos.x, screenPos.y, radiusPx, 0, Math.PI * 2);
      ctx.fill();

      // Borde del seleccionado.
      if (isSelected) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(screenPos.x, screenPos.y, radiusPx + 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Etiqueta (solo planetas).
      if (body.kind === 'planet') {
        ctx.fillStyle = 'rgba(220, 230, 255, 0.85)';
        ctx.font = '11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(body.name, screenPos.x, screenPos.y + radiusPx + 4);
      }
    }
  }

  // ───────────────────────────────────────────────────────────
  // Privados: geometría / resize
  // ───────────────────────────────────────────────────────────

  private getCenter(): Vector2D {
    return { x: this.cssWidth / 2, y: this.cssHeight / 2 };
  }

  /**
   * Transforma una posición del mundo (UA) a coordenadas de pantalla (CSS px).
   * Aplica la escala logarítmica de distancia y centra en el canvas.
   * Invierte el eje Y (canvas crece hacia abajo, queremos +Y arriba).
   */
  private worldToScreen(world: Vector2D, center: Vector2D): Vector2D {
    // Distancia radial en UA → píxeles logarítmicos.
    const radiusAU = Math.sqrt(world.x * world.x + world.y * world.y);
    if (radiusAU === 0) return center;

    const scaledRadiusPx = scaleDistance(radiusAU, this.scaleConfig) * this.viewportZoom;
    const angle = Math.atan2(world.y, world.x);
    return {
      x: center.x + Math.cos(angle) * scaledRadiusPx,
      y: center.y - Math.sin(angle) * scaledRadiusPx, // invertir Y
    };
  }

  private handleResize(): void {
    this.dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    this.cssWidth = rect.width;
    this.cssHeight = rect.height;

    this.canvas.width = Math.max(1, Math.floor(this.cssWidth * this.dpr));
    this.canvas.height = Math.max(1, Math.floor(this.cssHeight * this.dpr));
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Calcular zoom para que la órbita más externa entre con margen.
    const halfShortest = Math.min(this.cssWidth, this.cssHeight) / 2;
    const maxOrbitNativePx = calculateMaxOrbitPx(this.maxDistanceAU, this.scaleConfig);
    this.viewportZoom = (halfShortest * VIEWPORT_MARGIN) / maxOrbitNativePx;

    // Invalidar caché de estrellas para que se regenere al nuevo tamaño.
    this.starsCache = null;
  }
}
