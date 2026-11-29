import type { FabricaEscena } from '../lib/escena3d';
import { crearRastro, crearSatelite, crearTierra, fondoEspacial, liberar, luzSolar } from '../lib/escenas-espacio';

// A: 400 km de altura (r = 1.063 R_T). B: 20 000 km (r = 4.14 R_T). Distancias a escala real;
// los periodos mantienen la proporción real T ~ r^1.5 (A: 92 min = 3 s; B: ~11.9 h = ~23 s). Satélites agrandados.
const escena: FabricaEscena = (c) => {
  const { THREE, scene, camera, controls, paleta, etiqueta } = c;
  const R = 3; // radio de la Tierra (6371 km)
  const km = R / 6371;
  const T_A = 3; // s por vuelta de A
  const sats = [
    { nombre: 'A · 400 km', h: 400, color: paleta.verde, tam: 1.5, inc: 0.0 },
    { nombre: 'B · 20 000 km', h: 20000, color: paleta.naranja, tam: 1.5, inc: 0.0 },
  ].map((s) => {
    const r = (6371 + s.h) * km;
    const T = T_A * Math.pow(r / ((6371 + 400) * km), 1.5);
    return { ...s, r, T, obj: crearSatelite(c, s.tam, s.nombre.startsWith('A') ? 0xd9d9de : 0xd9b23a), rastro: crearRastro(c, 500, s.color), et: etiqueta(s.nombre, s.color, 3.6) };
  });
  camera.position.set(0, 15, 23);
  controls.target.set(0, 0, 0);
  controls.minDistance = 8;
  controls.maxDistance = 60;
  fondoEspacial(c);
  luzSolar(c, new THREE.Vector3(-1, 0.5, 0.7), 18, 3.2);
  const { grupo, tierra } = crearTierra(c, R);
  scene.add(grupo);
  for (const s of sats) {
    const aro = new THREE.Mesh(new THREE.RingGeometry(s.r - 0.025, s.r + 0.025, 160), new THREE.MeshBasicMaterial({ color: s.color, transparent: true, opacity: 0.3, side: THREE.DoubleSide }));
    aro.rotation.x = -Math.PI / 2;
    scene.add(aro, s.obj, s.et);
  }
  const p = new THREE.Vector3();
  return {
    update(t, dt) {
      tierra.rotation.y += dt * 0.12;
      for (const s of sats) {
        const th = (2 * Math.PI * t) / s.T;
        p.set(s.r * Math.cos(th), 0, -s.r * Math.sin(th));
        s.obj.position.copy(p);
        s.obj.lookAt(0, 0, 0);
        s.rastro.agrega(p);
        s.et.position.copy(p).add(new THREE.Vector3(0, 2, 0));
      }
    },
    dispose() {
      liberar(scene);
    },
  };
};
export default escena;
