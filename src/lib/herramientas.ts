// Catálogo de la Unidad 0. Cada paso algebraico puede enlazar aquí con herramienta="0.x".
export const herramientas: Record<string, string> = {
  '0.1': 'Notación científica y potencias de 10',
  '0.2': 'Prefijos SI y conversión de unidades',
  '0.3': 'Despejes: operaciones inversas',
  '0.4': 'Fracciones y fracciones compuestas',
  '0.5': 'Potencias y raíces',
  '0.6': 'Proporcionalidad',
  '0.7': 'Ángulos, radianes y trigonometría',
  '0.8': 'Vectores y diagramas de cuerpo libre',
  '0.9': 'Gráficas, pendiente y linealización',
  '0.10': 'Análisis dimensional y cifras significativas',
};

export function enlaceHerramienta(id: string): { href: string; titulo: string } {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return { href: `${base}/unidad-0/#u${id.replace('.', '-')}`, titulo: herramientas[id] ?? `Herramienta ${id}` };
}
