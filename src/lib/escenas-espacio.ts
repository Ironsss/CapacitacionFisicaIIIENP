// Utilidades compartidas por las escenas 3D de las lecciones 1.6-1.9 (espacio, Tierra, Luna, rastros).
import type * as TipoThree from 'three';
import type { Ctx } from './escena3d';

/** Fondo negro azulado con estrellas y poca luz ambiental (la de entorno se atenúa). */
export function fondoEspacial({ THREE, scene }: Ctx, intensidadEntorno = 0.12) {
  scene.background = new THREE.Color(0x03060d);
  scene.environmentIntensity = intensidadEntorno;
  const n = 900;
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = Math.random() * 2 - 1;
    const a = Math.random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    p.set([s * Math.cos(a) * 900, u * 900, s * Math.sin(a) * 900], i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, sizeAttenuation: false, fog: false });
  scene.add(new THREE.Points(g, m));
}

/** Sol lejano: luz direccional con sombras suaves que cubre `alcance` unidades. */
export function luzSolar({ THREE, scene }: Ctx, dir: TipoThree.Vector3, alcance: number, intensidad = 3) {
  const sol = new THREE.DirectionalLight(0xfff4e0, intensidad);
  sol.position.copy(dir).setLength(alcance * 3);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -alcance, right: alcance, top: alcance, bottom: -alcance, near: 1, far: alcance * 8 });
  sol.shadow.radius = 3;
  sol.shadow.bias = -0.0005;
  scene.add(sol);
  scene.add(new THREE.HemisphereLight(0x6f8fd0, 0x101018, 0.18));
  return sol;
}

function ruido(sem: number) {
  let s = sem;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

/** Tierra: océanos, continentes difusos, casquetes polares y nubes (textura procedural equirrectangular). */
export function crearTierra(c: Ctx, radio: number) {
  const { THREE, textura } = c;
  const r = ruido(7);
  const mapa = textura(1024, 512, (g, w, h) => {
    const oc = g.createLinearGradient(0, 0, 0, h);
    oc.addColorStop(0, '#1d4f86'); oc.addColorStop(0.5, '#0f3f7a'); oc.addColorStop(1, '#1d4f86');
    g.fillStyle = oc;
    g.fillRect(0, 0, w, h);
    const continente = (x: number, y: number, rx: number, ry: number) => {
      for (let i = 0; i < 26; i++) {
        const dx = (r() - 0.5) * rx * 1.4, dy = (r() - 0.5) * ry * 1.4;
        const rad = 14 + r() * 38;
        const gr = g.createRadialGradient(x + dx, y + dy, 2, x + dx, y + dy, rad);
        gr.addColorStop(0, i % 3 ? '#4f8a3f' : '#8a8a4a');
        gr.addColorStop(1, 'rgba(79,138,63,0)');
        g.fillStyle = gr;
        g.beginPath(); g.arc(x + dx, y + dy, rad, 0, 7); g.fill();
      }
    };
    continente(w * 0.22, h * 0.32, 130, 90); // Norteamérica
    continente(w * 0.31, h * 0.68, 60, 110); // Sudamérica
    continente(w * 0.53, h * 0.35, 80, 60); // Europa
    continente(w * 0.55, h * 0.57, 80, 100); // África
    continente(w * 0.72, h * 0.34, 170, 80); // Asia
    continente(w * 0.86, h * 0.72, 50, 35); // Oceanía
    g.fillStyle = '#e8f1f8';
    g.fillRect(0, 0, w, h * 0.06); g.fillRect(0, h * 0.94, w, h * 0.06);
    for (let i = 0; i < 90; i++) {
      const x = r() * w, y = h * 0.1 + r() * h * 0.8, rx = 20 + r() * 70;
      const gr = g.createRadialGradient(x, y, 2, x, y, rx);
      gr.addColorStop(0, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.save(); g.translate(x, y); g.scale(1, 0.3); g.translate(-x, -y);
      g.beginPath(); g.arc(x, y, rx, 0, 7); g.fill(); g.restore();
    }
  });
  const grupo = new THREE.Group();
  const tierra = new THREE.Mesh(new THREE.SphereGeometry(radio, 64, 48), new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.75, metalness: 0 }));
  tierra.castShadow = true;
  tierra.receiveShadow = true;
  const atm = new THREE.Mesh(
    new THREE.SphereGeometry(radio * 1.03, 48, 32),
    new THREE.MeshBasicMaterial({ color: 0x5aa8ff, transparent: true, opacity: 0.16, side: THREE.BackSide, depthWrite: false }),
  );
  grupo.add(tierra, atm);
  return { grupo, tierra };
}

/** Luna gris con cráteres y mares oscuros. */
export function crearLuna(c: Ctx, radio: number) {
  const { THREE, textura } = c;
  const r = ruido(11);
  const mapa = textura(512, 256, (g, w, h) => {
    g.fillStyle = '#9a9a9c';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      g.fillStyle = 'rgba(60,60,66,.45)';
      g.beginPath(); g.ellipse(w * (0.3 + r() * 0.4), h * (0.3 + r() * 0.4), 30 + r() * 40, 20 + r() * 25, 0, 0, 7); g.fill();
    }
    for (let i = 0; i < 160; i++) {
      const x = r() * w, y = r() * h, rad = 2 + r() * r() * 16;
      g.strokeStyle = 'rgba(40,40,44,.5)'; g.lineWidth = 1.5;
      g.fillStyle = 'rgba(210,210,212,.18)';
      g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); g.stroke();
    }
  });
  const luna = new THREE.Mesh(new THREE.SphereGeometry(radio, 48, 32), new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.95 }));
  luna.castShadow = true;
  luna.receiveShadow = true;
  return luna;
}

/** Rastro: línea con búfer circular de `n` puntos. */
export function crearRastro({ THREE, scene }: Ctx, n: number, color: number | string) {
  const pos = new Float32Array(n * 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setDrawRange(0, 0);
  const linea = new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85 }));
  linea.frustumCulled = false;
  scene.add(linea);
  let k = 0;
  return {
    linea,
    agrega(v: TipoThree.Vector3) {
      if (k === n) { pos.copyWithin(0, 3); k--; }
      pos.set([v.x, v.y, v.z], k * 3);
      k++;
      g.setDrawRange(0, k);
      g.attributes.position.needsUpdate = true;
    },
    borra() { k = 0; g.setDrawRange(0, 0); },
  };
}

/** Satélite pequeño: cuerpo dorado con dos paneles solares y antena. `s` = tamaño aproximado. */
export function crearSatelite({ THREE }: Ctx, s: number, color = 0xd9b23a) {
  const g = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(s * 0.5, s * 0.5, s * 0.5), new THREE.MeshStandardMaterial({ color, metalness: 0.9, roughness: 0.3 }));
  const panel = new THREE.MeshStandardMaterial({ color: 0x1c3b78, metalness: 0.6, roughness: 0.35 });
  const a = new THREE.Mesh(new THREE.BoxGeometry(s * 0.7, s * 0.03, s * 0.4), panel);
  const b = a.clone();
  a.position.x = s * 0.62;
  b.position.x = -s * 0.62;
  const antena = new THREE.Mesh(new THREE.SphereGeometry(s * 0.17, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.4, metalness: 0.5 }));
  antena.position.y = s * 0.25;
  for (const m of [cuerpo, a, b, antena]) m.castShadow = true;
  g.add(cuerpo, a, b, antena);
  return g;
}

/** Libera geometrías, materiales y texturas de todo lo que cuelga de la escena. */
export function liberar(scene: TipoThree.Scene) {
  scene.traverse((o) => {
    const m = o as TipoThree.Mesh;
    m.geometry?.dispose();
    const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
    for (const mt of mats) {
      (mt as TipoThree.MeshStandardMaterial).map?.dispose();
      mt.dispose();
    }
  });
}
