<p align="center"><img src="src/assets/cognitgar-logo.png" alt="Cognitgar.ai" width="260"></p>

# Física III · Guía interactiva

Curso en línea de **Física III** de la Escuela Nacional Preparatoria (ENP-UNAM, clave 1401) para estudiar solo o con un asesor. Cada fórmula se deduce, cada despeje se justifica y cada conversión de unidades se hace a la vista, con simulaciones y ejercicios autocalificables.

**Creado por [Cognitgar.ai](https://www.linkedin.com/company/cognitgarai/).**

**Sitio:** https://ironsss.github.io/CapacitacionFisicaIIIENP/

![Portada de la guía](docs/img/portada.png)

## Qué incluye

| Sección | Contenido |
| --- | --- |
| **Unidad 0 · Caja de herramientas** | 10 herramientas matemáticas (notación científica, conversiones, despejes, fracciones, potencias, proporcionalidad, trigonometría, vectores, gráficas, análisis dimensional). No está en el programa oficial, pero el resto la necesita. |
| **Unidad 1 · Movimiento de satélites** | 9 lecciones: sistemas de referencia, MCU, Kepler, Newton, gravitación, energía de enlace, satélites naturales y artificiales, Sistema Solar. |
| **Unidad 2 · Generación de energía eléctrica** | 10 lecciones: electricidad básica, plantas y transmisión, Faraday, calor y trabajo, transformaciones, eficiencia, tipos de energía, piezoeléctricos, superconductores, sustentabilidad. |
| **Diagnóstico inicial** | 17 reactivos de prerrequisitos; al final dice qué herramientas repasar. |
| **Formulario imprimible** | Constantes y fórmulas de todo el curso, con hoja de estilos para imprimir. |
| **Banco de problemas** | 24 problemas tipo examen (12 por unidad) con valores aleatorios, pistas y solución paso a paso. |
| **Guía del asesor** | Planes de sesión, preconcepciones, prácticas de laboratorio y correspondencia con el programa oficial. |

En total son 29 lecciones, 25 simulaciones interactivas y 160 ejercicios con valores aleatorios y diagnóstico de errores. Los ejemplos son mexicanos: Laguna Verde, Cerro Prieto, La Venta, Mexsat, la red de 127 V / 60 Hz.

### Animaciones 3D en las preguntas detonadoras

Cada pregunta de predicción que describe una situación física trae una **animación 3D** (Three.js, con luces, sombras y materiales realistas) que muestra el escenario para que no haya que imaginarlo: un carrusel visto desde dentro y desde fuera, dos satélites a distintas alturas, un imán y una espira, una presa, un aerogenerador. Se puede girar con el ratón, pausar y reiniciar. Hay 26 escenas, todas procedurales (sin archivos externos), y se cargan solo cuando aparecen en pantalla.

| | | |
| --- | --- | --- |
| ![Carrusel](docs/img/3d-carrusel.png) | ![Órbitas](docs/img/3d-orbitas.png) | ![Generador](docs/img/3d-faraday.png) |
| **1.1** Marcos de referencia | **1.8** Satélite a 400 km y a 20 000 km | **2.2** Espira en un campo magnético |

Para añadir una: crea `src/escenas/<id>.ts` (copia `mcu-piedra.ts`) y escribe `escena="<id>"` en el `<Predice>`.

### Cada lección sigue seis bloques

1. Pregunta detonadora y predicción (método POE).
2. Simulación con retos de exploración.
3. El modelo, con deducciones paso a paso.
4. Conversiones de unidades con factores unitarios.
5. Ejemplos resueltos.
6. Errores típicos, ejercicios y lista «¿Ya lo dominas?».

## Capturas

| | |
| --- | --- |
| ![Unidad 0](docs/img/unidad-0.png) | ![Diagnóstico inicial](docs/img/diagnostico.png) |
| **Unidad 0:** índice de herramientas | **Diagnóstico inicial** con ejercicios autocalificables |
| ![Simulación de órbitas](docs/img/sim-orbitas.png) | ![Simulación del generador](docs/img/sim-faraday.png) |
| **Lección 1.8:** constructor de órbitas | **Lección 2.2:** generador y ley de Faraday |
| ![Formulario](docs/img/formulario.png) | ![Banco de problemas](docs/img/banco.png) |
| **Formulario** de constantes y fórmulas | **Banco de problemas** tipo examen |

## Correr en local

Requiere Node.js 22 o superior.

```bash
npm ci
npm run dev        # http://localhost:4321
npm run build      # genera dist/
```

Después de cualquier cambio de contenido, el build debe terminar con «Complete!» y sin errores de LaTeX:

```bash
npm run build && ! grep -rl "katex-error" dist --include=*.html && echo "LaTeX OK"
```

## Publicación

El sitio se publica solo con GitHub Pages. Cada `push` a `main` ejecuta `.github/workflows/deploy.yml`, que compila y despliega en `https://<usuario>.github.io/<repo>/`; el flujo calcula la URL y la ruta base a partir del nombre del repositorio. En **Settings → Pages**, la fuente debe ser **GitHub Actions**.

## Estructura

```
src/content/docs/        Páginas (MDX). Una carpeta por unidad
src/components/          Componentes interactivos y simulaciones
src/escenas/             Escenas 3D de las preguntas detonadoras (Three.js)
src/lib/escena3d.ts      Infraestructura de las escenas 3D
src/lib/katex-macros.mjs Macros de LaTeX compartidas
src/lib/herramientas.ts  Catálogo de la Unidad 0 (enlaces 🧰)
src/styles/custom.css    Estilos (incluida la hoja de impresión)
docs/img/                Capturas del README
CLAUDE.md                Convenciones de contenido para quien escriba lecciones
```


## Componentes para escribir lecciones

### `<PasoAPaso>` + `<Paso>`: deducciones y despejes

```mdx
<PasoAPaso titulo="Despejar r de a = v²/r">
<Paso expr="a_c = \frac{v^2}{r}" inicio>
La incógnita está dividiendo.
</Paso>
<Paso op="\times r" opTexto="en ambos lados" expr="a_c\,\cam{r} = v^2" herramienta="0.3">
Lo contrario de dividir es multiplicar.
</Paso>
</PasoAPaso>
```

- `expr`: resultado del paso (LaTeX). `op`: la operación (LaTeX) y `opTexto` su complemento en texto.
- `herramienta="0.x"`: enlaza a la Unidad 0.
- `\cam{...}` resalta en naranja lo que cambió; `\un{m/s}` escribe unidades.

### `<Conversor>`: conversión con factores unitarios (las unidades se tachan solas)

```mdx
<Conversor titulo="72 km/h a m/s" inicio="72|km|h"
  factores="1000|m|1|km :: 1|h|3600|s"
  porques="Un km son 1000 m. || Una hora son 3600 s."
  calculo="\dfrac{72\times 1000}{3600}\un{m/s}" resultado="20\un{m/s}" />
```

### `<Ejercicio>`: valores aleatorios, pistas, solución y diagnóstico de errores

```mdx
<Ejercicio titulo="La rueda de la fortuna" nivel="básico"
  vars="r=10:40:1; T=60:300:10"
  enunciado="Una rueda de [[r]] m de radio tarda [[T]] s en dar una vuelta. ¿Rapidez?"
  respuesta="2*pi*r/T" unidad="\text{m/s}"
  pistas="Pista 1 || Pista 2"
  solucion="$v = \dfrac{2\pi([[r]])}{[[T]]} \approx [[= 2*pi*r/T]]\un{m/s}$"
  errores="r/T :: Olvidaste el 2π." />
```

- `vars`: `nombre=min:max:paso` (aleatorio) o `nombre=valor` (fijo).
- `[[r]]` inserta una variable; `[[= expr | cifras]]` inserta un cálculo (`| 0` lo deja tal cual, útil para enteros y exponentes).
- Además de los `errores` propios, detecta solo los factores 10ⁿ, 2, 2π, 60, 3600 y 3.6.

### Otros

- `<Predice pregunta="…" opciones="A || B || C" correcta={1}>explicación</Predice>`: predicción tipo POE.
- `<NotaAsesor titulo="…">…</NotaAsesor>`: bloque plegable para el asesor (se abre con el "modo asesor").
- `<Formula titulo="…" expr="…">nota</Formula>`: tarjeta del formulario (va dentro de `<div class="formulario">`).
- `<SimMCU />`, `<SimProporcion />`, `<SimCirculo />`, `<SimVectores />`, `<SimLinealizacion />` y `<TraductorNotacion />`: simulaciones (canvas + controles + cálculo en vivo con KaTeX). Las utilidades comunes están en `src/lib/lienzo.ts`.
- `Conversor` acepta unidades compuestas separadas por espacio (`inicio="5|kW h"`).
- `Ejercicio` acepta `sinDiagnostico` y el formato `[[= expr | 0]]` (número tal cual).

## Programa

Unidad 0 (herramientas matemáticas) → Unidad 1 (Movimiento de satélites, 1.1–1.9) → Unidad 2 (Generación de energía eléctrica, 2.0–2.9) → formulario, diagnóstico y banco de examen.
