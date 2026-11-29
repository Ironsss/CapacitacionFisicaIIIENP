# CLAUDE.md — Física III · Guía interactiva

Guía tipo curso en línea para la asesoría de Física III (ENP-UNAM, clave 1401). Sirve para que los alumnos estudien solos y para que el asesor los oriente. Se publica en GitHub Pages.

## Comandos

```bash
npm ci            # instalar (usa package-lock.json)
npm run dev       # http://localhost:4321
npm run build     # genera dist/; debe terminar con "Complete!"
```

Verificación obligatoria después de cada cambio de contenido:

```bash
npm run build && ! grep -rl "katex-error" dist/ && echo "LaTeX OK"
```

## Stack

- Astro 7 + Starlight 0.43. Contenido MDX en `src/content/docs/`.
- LaTeX en todo: `remark-math` + `rehype-katex` (pasados por `unified()` de `@astrojs/markdown-remark` en `astro.config.mjs`).
- Despliegue: `.github/workflows/deploy.yml` (Actions → Pages). `SITE` y `BASE_PATH` se inyectan solos desde el nombre del repo. **No pongas rutas absolutas a mano**: usa enlaces relativos o `import.meta.env.BASE_URL`.

## Convenciones de contenido

- Todo en español de México. Decimales con punto. Unidades SI.
- **Toda fórmula va en LaTeX**, también dentro de los componentes.
- Cada lección sigue 6 bloques: 1) pregunta detonadora + `<Predice>`, 2) simulación + retos de exploración, 3) modelo con deducciones `<PasoAPaso>`, 4) conversiones `<Conversor>`, 5) ejemplos resueltos, 6) errores típicos + `<Ejercicio>` (3 a 5, niveles básico/intermedio/reto) + lista "¿Ya lo dominas?". Además, `<NotaAsesor>` al inicio (plan de sesión, preconcepciones) y al final (práctica de laboratorio).
- Ningún paso algebraico se da por hecho: cada `<Paso>` lleva `op` (operación), una explicación del porqué y, si aplica, `herramienta="0.x"` para enlazar a la Unidad 0.
- Usa ejemplos mexicanos cuando se pueda (Laguna Verde, Cerro Prieto, La Venta, Mexsat, red de 127 V / 60 Hz).
- La lección modelo es `src/content/docs/unidad-1/1-2-mcu.mdx`: cópiala como plantilla.

## Componentes (`src/components/`)

La referencia con ejemplos está en `README.md`. Resumen:

| Componente | Uso |
| --- | --- |
| `PasoAPaso` + `Paso` | Deducciones y despejes revelados paso a paso |
| `Conversor` | Conversión con factores unitarios; tacha las unidades solo |
| `Ejercicio` | Valores aleatorios, pistas, solución y diagnóstico de errores |
| `Predice` | Pregunta de predicción (método POE) |
| `NotaAsesor` | Bloque plegable para el asesor |
| `Formula` | Tarjeta del formulario, dentro de `<div class="formulario">` |
| `Escena3D` (vía `<Predice escena="id">`) | Animación 3D con Three.js; la escena es `src/escenas/<id>.ts` (ver `mcu-piedra.ts`). Los helpers compartidos van en `src/lib/`, nunca en `src/escenas/` |
| `SimMCU` | Simulación con canvas; patrón a seguir para nuevas simulaciones |
| `ModoAsesor` | Interruptor del modo asesor (página `/asesor/`) |
| `TraductorNotacion` | Widget de notación científica (0.1) |
| `SimProporcion`, `SimCirculo`, `SimVectores`, `SimLinealizacion` | Simulaciones de la Unidad 0 |

Las simulaciones nuevas usan `src/lib/lienzo.ts` (`lienzo()` para un canvas adaptable, `colores()`, `flecha()`, `texto()`, `ejes()`). Declara `let st = null` **antes** de llamar a `lienzo()`, porque éste dibuja de inmediato. En los paneles de cálculo usa `calc-fila` para renglones de LaTeX y `calc-texto` para texto que debe poder partirse en varias líneas.

## Trampas conocidas (léelas antes de escribir MDX)

- En el texto MDX, `{` y `<` fuera de `$…$` rompen el parseo. Dentro de `$…$` no hay problema.
- El LaTeX en atributos va como string literal (`expr="\frac{a}{b}"`): las barras invertidas se conservan. **No uses comillas dobles dentro**; usa «» o comillas simples.
- En `Ejercicio`, los campos `pistas`, `solucion` y `errores` se separan con `||`, y `errores` usa `expresión :: mensaje`. Los marcadores son `[[var]]` y `[[= expr | cifras]]`; con `| 0` el número sale tal cual (para enteros y exponentes; si no, `27` saldría como `27.0`). Ese LaTeX se renderiza en el navegador. Para respuestas que son factores sin unidades (proporcionalidad) usa `sinDiagnostico`, para que no aparezcan pistas automáticas engañosas ("¿usaste el diámetro?").
- `Conversor` acepta unidades compuestas separadas por espacio: `inicio="5|kW h"` y factores como `1|J|1|W s`.
- Dentro de `expr` usa `\checkmark`, no emojis.
- Macros (`src/lib/katex-macros.mjs`): `\cam{}` (naranja, lo que cambió), `\ops{}` (azul), `\un{m/s}` (unidad; usa `\mathrm`, así que acepta `^`). **Colores en hex sin `#`** (`\textcolor{e03131}{…}`), porque `#` choca con los argumentos de las macros.
- Texto con `$…$` dentro de un `.astro` no se renderiza solo: usa `texMixto()` o `tex()` de `src/lib/tex.ts`.
- Cada lección nueva hay que agregarla a mano al `sidebar` de `astro.config.mjs` y cambiar su estado en el índice de su unidad (`estado-pend` → `estado-ok`).
- Las simulaciones leen sus colores de las variables CSS de Starlight para funcionar en modo claro y oscuro. Pausa la animación cuando no está en pantalla (`IntersectionObserver`).

## Hoja de ruta

1. ✅ Estructura, componentes y lección piloto 1.2.
2. ✅ Unidad 0: herramientas 0.1–0.10, una página cada una (`unidad-0/0-x-*.mdx`). Los enlaces 🧰 se generan desde `src/lib/herramientas.ts`.
3. ✅ Unidad 1: lecciones 1.1–1.9. La deducción central es Fg = Fc → tercera ley de Kepler → órbita geoestacionaria.
4. ✅ Unidad 2: lecciones 2.0–2.9.
5. ✅ Diagnóstico inicial (`diagnostico.mdx`), formulario imprimible (`formulario.mdx`) y banco de problemas (`banco-problemas/`).

Pendiente: probar la impresión del formulario (meta 2 hojas carta; ajustar `@media print` en `custom.css`) y verificar con ratón y teclado reales las simulaciones 1.9, 2.4 y 2.7.

Verifica cada número de los ejemplos con un cálculo en Python antes de escribirlo.
