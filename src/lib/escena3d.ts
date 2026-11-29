// Infraestructura de las escenas 3D (Three.js). Cada escena vive en src/escenas/<id>.ts
// y exporta por defecto una función `(c: Ctx) => Escena | void`.
import type * as TipoThree from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export type Three = typeof TipoThree;

export interface Paleta {
  fondo: string;
  texto: string;
  acento: string;
  azul: string;
  naranja: string;
  verde: string;
  rojo: string;
  gris: string;
}

export interface Ctx {
  THREE: Three;
  scene: TipoThree.Scene;
  camera: TipoThree.PerspectiveCamera;
  renderer: TipoThree.WebGLRenderer;
  controls: OrbitControls;
  paleta: Paleta;
  /** Textura procedural dibujada en un canvas 2D (no hay archivos externos). */
  textura: (w: number, h: number, dibujar: (g: CanvasRenderingContext2D, w: number, h: number) => void) => TipoThree.CanvasTexture;
  /** Etiqueta de texto como sprite que siempre mira a la cámara. */
  etiqueta: (txt: string, color?: string, escala?: number) => TipoThree.Sprite;
}

export interface Escena {
  /** t: segundos desde que arrancó; dt: segundos desde el cuadro anterior (ya limitado). */
  update?: (t: number, dt: number) => void;
  dispose?: () => void;
}
export type FabricaEscena = (c: Ctx) => Escena | void;

const escenas = import.meta.glob<{ default: FabricaEscena }>('../escenas/*.ts');

function paletaDe(el: Element): Paleta {
  const cs = getComputedStyle(el);
  const v = (n: string, d: string) => cs.getPropertyValue(n).trim() || d;
  return {
    fondo: v('--sl-color-bg', '#ffffff'),
    texto: v('--sl-color-white', '#222'),
    acento: v('--sl-color-accent', '#6741d9'),
    azul: '#339af0',
    naranja: '#ff922b',
    verde: '#51cf66',
    rojo: '#ff6b6b',
    gris: v('--sl-color-gray-3', '#888'),
  };
}

export async function montar(raiz: HTMLElement) {
  const id = raiz.dataset.escena3d!;
  const lienzo = raiz.querySelector<HTMLElement>('[data-e3d-lienzo]')!;
  const estado = raiz.querySelector<HTMLElement>('[data-e3d-estado]')!;
  const cargar = escenas[`../escenas/${id}.ts`];
  if (!cargar) {
    estado.textContent = `Escena «${id}» no encontrada.`;
    return;
  }

  const [THREE, { OrbitControls }, { RoomEnvironment }, modulo] = await Promise.all([
    import('three'),
    import('three/examples/jsm/controls/OrbitControls.js'),
    import('three/examples/jsm/environments/RoomEnvironment.js'),
    cargar(),
  ]);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  lienzo.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const entorno = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = entorno;
  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 2000);
  camera.position.set(6, 4, 8);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;

  const ctx: Ctx = {
    THREE,
    scene,
    camera,
    renderer,
    controls,
    paleta: paletaDe(raiz),
    textura: (w, h, dibujar) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      dibujar(c.getContext('2d')!, w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    },
    etiqueta: (txt, color = '#ffffff', escala = 1) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 128;
      const g = c.getContext('2d')!;
      g.font = '600 56px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineWidth = 10;
      g.strokeStyle = 'rgba(0,0,0,.55)';
      g.strokeText(txt, 256, 64);
      g.fillStyle = color;
      g.fillText(txt, 256, 64);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true }));
      s.scale.set(2 * escala, 0.5 * escala, 1);
      s.renderOrder = 10;
      return s;
    },
  };

  let esc: Escena | void = modulo.default(ctx);
  const relacion = raiz.dataset.relacion ? Number(raiz.dataset.relacion) : 0.5625;
  const ajustar = () => {
    const w = lienzo.clientWidth;
    const h = Math.round(w * relacion);
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = h + 'px';
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(ajustar).observe(lienzo);
  ajustar();
  estado.hidden = true;

  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pausa = reducido;
  let visible = true;
  let t = 0;
  let previo = performance.now();
  let raf = 0;
  const btnPausa = raiz.querySelector<HTMLButtonElement>('[data-e3d-pausa]')!;
  const btnReiniciar = raiz.querySelector<HTMLButtonElement>('[data-e3d-reiniciar]')!;

  const pinta = () => {
    raf = 0;
    if (!visible) return;
    const ahora = performance.now();
    const dt = Math.min(0.05, (ahora - previo) / 1000);
    previo = ahora;
    if (!pausa) {
      t += dt;
      esc?.update?.(t, dt);
    }
    controls.update();
    renderer.render(scene, camera);
    raf = requestAnimationFrame(pinta);
  };
  const arranca = () => {
    previo = performance.now();
    if (!raf) raf = requestAnimationFrame(pinta);
  };
  const etiquetaPausa = () => {
    btnPausa.textContent = pausa ? '▶ Reanudar' : '⏸ Pausa';
    btnPausa.setAttribute('aria-pressed', String(pausa));
  };
  btnPausa.addEventListener('click', () => {
    pausa = !pausa;
    etiquetaPausa();
  });
  btnReiniciar.addEventListener('click', () => {
    esc?.dispose?.();
    while (scene.children.length) scene.remove(scene.children[0]);
    t = 0;
    esc = modulo.default(ctx);
    pausa = false;
    etiquetaPausa();
  });
  etiquetaPausa();
  new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      if (visible) arranca();
    },
    { rootMargin: '100px' },
  ).observe(raiz);
  esc?.update?.(0, 0);
  controls.update();
  renderer.render(scene, camera);
  arranca();
}
