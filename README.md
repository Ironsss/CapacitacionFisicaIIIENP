# Física III · Guía interactiva

Curso interactivo de Física III (ENP-UNAM, clave 1401) con simulaciones, deducciones paso a paso y ejercicios autocalificables. Hecho con [Astro](https://astro.build) + [Starlight](https://starlight.astro.build); todas las fórmulas en LaTeX (KaTeX).

## Correr en local

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # genera dist/
```

## Publicar en GitHub Pages

1. Crea un repositorio en GitHub (por ejemplo `fisica3`) y sube este proyecto a la rama `main`.
2. En el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Cada `push` a `main` publica el sitio en `https://<usuario>.github.io/<repo>/`.
   El flujo `.github/workflows/deploy.yml` calcula la URL y la ruta base solo.

## Estructura

```
src/content/docs/        Páginas (MDX). Una carpeta por unidad.
src/components/          Componentes interactivos (ver abajo)
src/lib/katex-macros.mjs Macros de LaTeX compartidas
src/lib/herramientas.ts  Catálogo de la Unidad 0 (enlaces 🧰)
src/styles/custom.css    Estilos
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
