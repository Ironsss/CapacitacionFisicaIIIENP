import type { FabricaEscena } from '../lib/escena3d';
import { luces, suelo, tubo } from '../lib/escenas-2-comun';

// Experimento de Joule: dos pesas bajan, giran unas paletas dentro de agua en un recipiente aislado.
const escena: FabricaEscena = (c) => {
  const { THREE, scene, camera, controls, paleta, etiqueta } = c;
  camera.position.set(5, 3.6, 6.4);
  controls.target.set(0, 1.9, 0);
  controls.minDistance = 5;
  controls.maxDistance = 16;
  controls.maxPolarAngle = Math.PI * 0.48;
  luces(c, 6, [4, 10, 6]);
  suelo(c, 9, '#4a5f78');

  const acero = new THREE.MeshStandardMaterial({ color: 0xb8c0c8, roughness: 0.25, metalness: 1 });
  const metalOscuro = new THREE.MeshStandardMaterial({ color: 0x495057, roughness: 0.5, metalness: 0.6 });
  const hilo = new THREE.MeshStandardMaterial({ color: 0xf1e3c4, roughness: 0.7 });

  // Recipiente: pared aislante, vidrio, agua y tapa
  const aisl = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 1.5, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0xe9e2cf, roughness: 0.95, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }));
  aisl.position.y = 0.75;
  const vidrio = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 1.4, 48, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
  vidrio.position.y = 0.75;
  const agua = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 1.05, 48), new THREE.MeshPhysicalMaterial({ color: 0x4dabf7, roughness: 0.08, transparent: true, opacity: 0.5 }));
  agua.position.y = 0.6;
  const fondo = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.1, 48), new THREE.MeshStandardMaterial({ color: 0xcfc7b2, roughness: 0.9 }));
  fondo.position.y = 0.05;
  fondo.receiveShadow = fondo.castShadow = true;
  const tapa = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.1, 48), new THREE.MeshStandardMaterial({ color: 0xcfc7b2, roughness: 0.9 }));
  tapa.position.y = 1.55;
  tapa.castShadow = true;
  scene.add(fondo, aisl, vidrio, agua, tapa);

  // Paletas fijas en la pared
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    [0.45, 0.85].forEach((y) => {
      const v = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, 0.04), metalOscuro);
      v.position.set(Math.cos(a) * 0.82, y, Math.sin(a) * 0.82);
      v.rotation.y = -a + Math.PI / 2;
      scene.add(v);
    });
  }

  // Eje con paletas, tambor y bobinado
  const eje = new THREE.Group();
  const barra = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.4, 16), acero);
  barra.position.y = 1.9;
  eje.add(barra);
  [0.45, 0.85].forEach((y, k) => {
    for (let i = 0; i < 2; i++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.3, 0.05), acero);
      p.position.y = y;
      p.rotation.y = i * (Math.PI / 2) + k * (Math.PI / 4);
      eje.add(p);
    }
  });
  const r = 0.16;
  const tambor = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.14, 24), new THREE.MeshStandardMaterial({ color: 0xc8743a, roughness: 0.3, metalness: 1 }));
  tambor.position.y = 3.3;
  eje.add(tambor);
  const marca = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 0.04), new THREE.MeshStandardMaterial({ color: 0xff6b6b, roughness: 0.4 }));
  marca.position.set(r + 0.02, 3.3, 0);
  eje.add(marca);
  eje.traverse((m) => { m.castShadow = true; });
  scene.add(eje);

  // Estructura y poleas
  const poste = (x: number, z: number) => tubo(c, [x, 0, z], [x, 3.0, z], 0.05, metalOscuro);
  const ZP = 2.2;
  poste(r, ZP); poste(-r, -ZP);
  const viga = tubo(c, [0, 3.85, -ZP], [0, 3.85, ZP], 0.05, metalOscuro);
  void viga;
  tubo(c, [0, 3.45, 0], [0, 3.85, 0], 0.05, metalOscuro);
  [[r, ZP], [-r, -ZP]].forEach(([x, z]) => {
    const pol = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 28), acero);
    pol.rotation.z = Math.PI / 2;
    pol.position.set(x, 3.0, z);
    pol.castShadow = true;
    scene.add(pol);
  });
  // Hilos y pesas
  const tH = (x: number, z0: number, z1: number) => tubo(c, [x, 3.3, z0], [x, 3.3, z1], 0.012, hilo);
  tH(r, 0, ZP); tH(-r, 0, -ZP);
  const matPesa = new THREE.MeshStandardMaterial({ color: 0xd4a017, roughness: 0.3, metalness: 1 });
  const ZW = ZP + 0.3;
  const hiloV = [r, -r].map((x, i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8), hilo);
    m.position.set(x, 1, i ? -ZW : ZW);
    scene.add(m);
    return m;
  });
  const pesas = [r, -r].map((x, i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.5, 28), matPesa);
    m.position.set(x, 2, i ? -ZW : ZW);
    m.castShadow = true;
    scene.add(m);
    return m;
  });

  // Termómetro (lectura fija: sólo se indica dónde está)
  const ter = new THREE.Group();
  ter.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.5, 16), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.05 })).translateY(0.85));
  ter.add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 12), new THREE.MeshStandardMaterial({ color: 0xe03131, roughness: 0.3 })).translateY(0.5));
  ter.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshStandardMaterial({ color: 0xe03131, roughness: 0.3 })).translateY(0.1));
  ter.position.set(1.75, 0, 0);
  ter.traverse((m) => { m.castShadow = true; });
  scene.add(ter);
  tubo(c, [1.75, 0.1, 0], [1.2, 0.5, 0], 0.012, acero);

  // Trazadores en el agua
  const tr = Array.from({ length: 12 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
    scene.add(m);
    return { m, a: (i / 12) * Math.PI * 2, rr: 0.45 + 0.4 * ((i * 0.37) % 1), y: 0.3 + 0.7 * ((i * 0.61) % 1) };
  });

  const lbl = (t: string, col: string, x: number, y: number, z: number, e = 0.9) => {
    const s = etiqueta(t, col, e);
    s.position.set(x, y, z);
    scene.add(s);
  };
  lbl('pesa', '#ffe8a3', 1.1, 2.0, ZW, 1.4);
  lbl('paletas', '#ffffff', -1.5, 0.75, 0.9, 1.4);
  lbl('agua', '#a5d8ff', 1.2, 0.25, 1.1, 1.4);
  lbl('recipiente aislado', '#f1ead4', 0, 2.4, 0, 1.7);
  lbl('termómetro', '#ffffff', 2.5, 1.95, 0, 1.5);

  // Ciclo: bajan 5 s (rapidez constante), reposo 1 s, se vuelven a subir 2 s
  const TOP = 2.0, BOT = 0.5, C = 8;
  return {
    update(t) {
      const s = t % C;
      const u = s < 5 ? s / 5 : s < 6 ? 1 : 1 - (s - 6) / 2;
      const y = TOP + (BOT - TOP) * u;
      const giroTotal = ((TOP - y) / r) * 0.35;
      eje.rotation.y = -giroTotal;
      pesas.forEach((p, i) => {
        p.position.y = y;
        hiloV[i].position.y = (y + 0.25 + 3.0) / 2;
        hiloV[i].scale.y = 3.0 - (y + 0.25);
      });
      tr.forEach((o) => {
        const a = o.a - giroTotal * 0.35;
        o.m.position.set(Math.cos(a) * o.rr, o.y, Math.sin(a) * o.rr);
      });
    },
  };
};
export default escena;
