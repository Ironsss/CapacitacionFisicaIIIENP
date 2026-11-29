// Macros de LaTeX compartidas por el Markdown (build) y los componentes (navegador).
// \cam{...}  resalta en naranja la parte que cambió en un paso.
// \un{m/s}   escribe una unidad con su espacio fino: 3\un{m} → 3 m
// \ops{...}  resalta en azul la operación aplicada.
export const macros = {
  '\\cam': '\\textcolor{e8590c}{#1}',
  '\\ops': '\\textcolor{1c7ed6}{#1}',
  '\\un': '\\,\\mathrm{#1}',
};
