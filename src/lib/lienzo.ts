// Utilidades compartidas por las simulaciones de canvas.

/** Prepara un canvas que se ajusta al ancho de su contenedor y respeta la densidad de píxeles. */
export function lienzo(canvas: HTMLCanvasElement, alto: (ancho: number) => number, dibujar: () => void) {
  const ctx = canvas.getContext('2d')!;
  const estado = { w: 0, h: 0, dpr: 1, ctx };
  const ajustar = () => {
    const cont = canvas.parentElement!;
    estado.dpr = window.devicePixelRatio || 1;
    estado.w = cont.clientWidth;
    estado.h = alto(estado.w);
    canvas.width = estado.w * estado.dpr;
    canvas.height = estado.h * estado.dpr;
    canvas.style.width = estado.w + 'px';
    canvas.style.height = estado.h + 'px';
    ctx.setTransform(estado.dpr, 0, 0, estado.dpr, 0, 0);
    dibujar();
  };
  new ResizeObserver(ajustar).observe(canvas.parentElement!);
  ajustar();
  return estado;
}

/** Lee un color de las variables CSS de Starlight (para modo claro y oscuro). */
export function colores(el: Element) {
  const cs = getComputedStyle(el);
  const c = (v: string, d: string) => cs.getPropertyValue(v).trim() || d;
  return {
    texto: c('--sl-color-white', '#222'),
    tenue: c('--sl-color-gray-5', '#ccc'),
    medio: c('--sl-color-gray-3', '#888'),
    acento: c('--sl-color-accent', '#6741d9'),
    v: '#1c7ed6',
    a: '#e8590c',
    ok: '#2f9e44',
    mal: '#e03131',
  };
}

export function flecha(ctx: CanvasRenderingContext2D, x0: number, y0: number, dx: number, dy: number, color: string, grosor = 3) {
  const L = Math.hypot(dx, dy);
  if (L < 2) return;
  const ux = dx / L, uy = dy / L, cab = Math.min(12, L * 0.4);
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = grosor;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + dx - ux * cab * 0.8, y0 + dy - uy * cab * 0.8); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x0 + dx, y0 + dy);
  ctx.lineTo(x0 + dx - ux * cab - uy * cab * 0.5, y0 + dy - uy * cab + ux * cab * 0.5);
  ctx.lineTo(x0 + dx - ux * cab + uy * cab * 0.5, y0 + dy - uy * cab - ux * cab * 0.5);
  ctx.closePath(); ctx.fill();
}

export function texto(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, color: string, opts: { tam?: number; alinear?: CanvasTextAlign; peso?: number; base?: CanvasTextBaseline } = {}) {
  ctx.fillStyle = color;
  ctx.font = `${opts.peso ?? 500} ${opts.tam ?? 13}px system-ui, sans-serif`;
  ctx.textAlign = opts.alinear ?? 'left';
  ctx.textBaseline = opts.base ?? 'alphabetic';
  ctx.fillText(s, x, y);
}

/** Ejes cartesianos simples para gráficas. Devuelve funciones de mapeo. */
export function ejes(
  ctx: CanvasRenderingContext2D, w: number, h: number,
  r: { x0: number; x1: number; y0: number; y1: number },
  col: ReturnType<typeof colores>,
  etq: { x: string; y: string },
  marcas = { x: 5, y: 5 },
) {
  const m = { izq: 52, der: 16, arr: 16, aba: 40 };
  const X = (x: number) => m.izq + ((x - r.x0) / (r.x1 - r.x0)) * (w - m.izq - m.der);
  const Y = (y: number) => h - m.aba - ((y - r.y0) / (r.y1 - r.y0)) * (h - m.arr - m.aba);
  ctx.strokeStyle = col.tenue; ctx.lineWidth = 1;
  const fmt = (v: number) => {
    const a = Math.abs(v);
    if (a >= 1e5 || (a < 0.01 && v !== 0)) return v.toExponential(1).replace('e+', 'e');
    if (a >= 1000) return Math.round(v).toLocaleString('es-MX');
    return String(+v.toFixed(2));
  };
  for (let i = 0; i <= marcas.x; i++) {
    const v = r.x0 + ((r.x1 - r.x0) * i) / marcas.x;
    ctx.beginPath(); ctx.moveTo(X(v), Y(r.y0)); ctx.lineTo(X(v), Y(r.y1)); ctx.stroke();
    texto(ctx, fmt(v), X(v), h - m.aba + 16, col.medio, { tam: 11, alinear: 'center' });
  }
  for (let i = 0; i <= marcas.y; i++) {
    const v = r.y0 + ((r.y1 - r.y0) * i) / marcas.y;
    ctx.beginPath(); ctx.moveTo(X(r.x0), Y(v)); ctx.lineTo(X(r.x1), Y(v)); ctx.stroke();
    texto(ctx, fmt(v), m.izq - 6, Y(v) + 4, col.medio, { tam: 11, alinear: 'right' });
  }
  ctx.strokeStyle = col.texto; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(X(r.x0), Y(r.y1)); ctx.lineTo(X(r.x0), Y(r.y0)); ctx.lineTo(X(r.x1), Y(r.y0)); ctx.stroke();
  texto(ctx, etq.x, (m.izq + w - m.der) / 2, h - 6, col.texto, { tam: 12, alinear: 'center', peso: 600 });
  ctx.save(); ctx.translate(13, (m.arr + h - m.aba) / 2); ctx.rotate(-Math.PI / 2);
  texto(ctx, etq.y, 0, 0, col.texto, { tam: 12, alinear: 'center', peso: 600 }); ctx.restore();
  return { X, Y };
}
