// Catálogo de la Unidad 0. Cada paso algebraico puede enlazar aquí con herramienta="0.x".
export const herramientas: Record<string, { titulo: string; slug: string }> = {
  '0.1': { titulo: 'Notación científica y potencias de 10', slug: '0-1-notacion-cientifica' },
  '0.2': { titulo: 'Prefijos SI y conversión de unidades', slug: '0-2-conversion-unidades' },
  '0.3': { titulo: 'Despejes: operaciones inversas', slug: '0-3-despejes' },
  '0.4': { titulo: 'Fracciones y fracciones compuestas', slug: '0-4-fracciones' },
  '0.5': { titulo: 'Potencias y raíces', slug: '0-5-potencias-raices' },
  '0.6': { titulo: 'Proporcionalidad', slug: '0-6-proporcionalidad' },
  '0.7': { titulo: 'Ángulos, radianes y trigonometría', slug: '0-7-angulos-trigonometria' },
  '0.8': { titulo: 'Vectores y diagramas de cuerpo libre', slug: '0-8-vectores' },
  '0.9': { titulo: 'Gráficas, pendiente y linealización', slug: '0-9-graficas-linealizacion' },
  '0.10': { titulo: 'Análisis dimensional y cifras significativas', slug: '0-10-analisis-dimensional' },
};

export function enlaceHerramienta(id: string): { href: string; titulo: string } {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const h = herramientas[id];
  return h
    ? { href: `${base}/unidad-0/${h.slug}/`, titulo: h.titulo }
    : { href: `${base}/unidad-0/`, titulo: `Herramienta ${id}` };
}
