# Prototipo · Sistema Solar Interactivo

Visualización web interactiva del Sistema Solar a escala logarítmica, con
simulación orbital en tiempo real acelerado y calculadora dinámica de
distancias entre cuerpos celestes.

## Stack

- **TypeScript** (interfaces y validación de tipos).
- **Vanilla JS** compilado vía Vite (sin frameworks).
- **Canvas 2D API** para el render.
- **CSS puro** con variables y diseño responsive.

## Ejecución

```bash
npm install
npm run dev
```

Abre <http://localhost:5173>. La app inicia automáticamente con todos los
planetas en posiciones iniciales pre-distribuidas.

### Otros scripts

```bash
npm run typecheck    # Valida tipos sin emitir
npm run build        # Type check + build de producción a /dist
npm run preview      # Sirve el build de producción
```

## Funcionalidades

| Funcionalidad | UI | Lógica |
|---------------|----|--------|
| Órbita en tiempo acelerado | Slider de velocidad (1× → 10⁸×) | `Planet.update()` con avance angular |
| Pausa/reanudación | Botón ⏸/▶ | `SolarSystem.togglePause()` |
| Calculadora de distancias | 2 selectores + display dinámico | `distanceBetween()` cada frame |
| Selección de cuerpo | Click en canvas | `Renderer.hitTest()` |
| Panel informativo | Sidebar derecho | `InfoPanel` reactivo a la selección |
| Responsive | CSS + ResizeObserver | `Renderer.handleResize()` recalcula zoom |

## Físicas implementadas

1. **Tercera Ley de Kepler** — `T = 2π·√(a³/GM)`, fallback si falta el dato.
2. **Avance angular** — `Δθ = (2π/T)·Δt` para órbitas circulares.
3. **Polar → Cartesiana** — `(x, y) = (r·cos θ, r·sin θ)`.
4. **Distancia euclidiana** — `d = √((x₁−x₂)² + (y₁−y₂)²)`.
5. **Escalado logarítmico** — `f(v) = log_b(v+1)·k` para radios y distancias.

## Datos astronómicos

Valores reales de NASA Planetary Fact Sheet (masas en kg, radios en km,
distancias en UA, periodos en días). Ver [`src/data/constants.ts`](src/data/constants.ts).

## Estructura

```
src/
├── main.ts                       # Bootstrap
├── styles/main.css               # Tema oscuro espacial
├── types/celestial.types.ts      # Interfaces TypeScript
├── data/constants.ts             # Datos astronómicos + escalas
├── utils/                        # Funciones puras
│   ├── scaling.ts                # logScale, scaleRadius, scaleDistance
│   ├── physics.ts                # Kepler, polar↔cartesiana
│   └── distance.ts               # distanceBetween, formatters
├── core/
│   ├── CelestialBody.ts          # Clase abstracta base
│   ├── Sun.ts                    # Estrella central estática
│   ├── Planet.ts                 # Planeta con órbita
│   ├── Renderer.ts               # Canvas painter
│   └── SolarSystem.ts            # Orquestador + loop de animación
└── ui/
    ├── TimeController.ts         # Control de velocidad temporal
    ├── DistanceCalculator.ts     # Calculadora de distancias
    └── InfoPanel.ts              # Panel de información del cuerpo
```

## Validación rápida

Después de `npm run dev`:

1. Los 8 planetas deben ser visibles con tamaños distinguibles (Mercurio
   no debe ser invisible, el Sol no debe cubrir la pantalla).
2. Mover el slider acelera/desacelera todos los planetas proporcionalmente.
3. Selecciona Tierra y Marte en la calculadora: la distancia debe oscilar
   entre ~0.52 UA (oposición) y ~2.52 UA (conjunción) conforme orbitan.
4. Click sobre un planeta → panel derecho muestra masa, radio, periodos.
5. Redimensiona la ventana → todo se reajusta sin distorsión.

## Mejoras futuras (no implementadas)

- Excentricidad orbital real (resolver ecuación de Kepler `M = E − e·sin E`).
- Inclinación orbital y vista 3D con WebGL.
- Lunas (al menos Luna, Ío, Europa, Ganímedes, Calisto, Titán).
- Cinturón de asteroides y Cinturón de Kuiper.
- Trayectoria histórica del cuerpo seleccionado.
