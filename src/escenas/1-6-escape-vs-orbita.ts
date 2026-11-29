import type { FabricaEscena } from '../lib/escena3d';
import { crearRastro, crearSatelite, crearTierra, fondoEspacial, liberar, luzSolar } from '../lib/escenas-espacio';

// Dos objetos salen a la vez, tangentes, desde la superficie: uno con 7.9 km/s (órbita rasante) y otro con 11.2 km/s.
// Física real en unidades GM = R = 1 (integración leapfrog); se dibuja con R = 3.
const escena: FabricaEscena = (c) => {
  const { THREE, scene, camera, controls, paleta, etiqueta } = c;
  const R = 3;
  const REPOSO = 1.6; // s de pausa al final de cada ciclo
  const ORBITA = 3.4; // s reales por vuelta del satélite rasante
  const W = (2 * Math.PI) / ORBITA; // unidades de tiempo simulado por segundo real
  camera.position.set(-4, 17, 30);
  controls.target.set(-4, 0, 3);
  controls.minDistance = 14;
  controls.maxDistance = 60;
  fondoEspacial(c);
  luzSolar(c, new THREE.Vector3(-1, 0.6, 1.2), 24);

  const { grupo, tierra } = crearTierra(c, R);
  scene.add(grupo);

  const sats = [
    { v0: 1, color: paleta.verde, etq: '7.9 km/s', dy: 2.6, obj: crearSatelite(c, 1.1) },
    { v0: Math.SQRT2, color: '#ffe066', etq: '11.2 km/s', dy: 4.6, obj: crearSatelite(c, 1.1, 0xc9ced6) },
  ].map((s) => ({
    ...s,
    x: 1, z: 0, vx: 0, vz: s.v0,
    rastro: crearRastro(c, 1400, s.color),
    aV: new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(), 1, new THREE.Color(paleta.azul).getHex(), 0.5, 0.3),
    aF: new THREE.ArrowHelper(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(), 1, new THREE.Color(paleta.naranja).getHex(), 0.5, 0.3),
    et: etiqueta(s.etq, s.color, 3.4),
  }));
  for (const s of sats) scene.add(s.obj, s.aV, s.aF, s.et);

  const reinicia = () => {
    for (const s of sats) {
      s.x = 1; s.z = 0; s.vx = 0; s.vz = s.v0;
      s.rastro.borra();
    }
  };
  let espera = 0;
  const acc = (x: number, z: number) => {
    const r3 = Math.pow(x * x + z * z, 1.5);
    return [-x / r3, -z / r3];
  };
  const p = new THREE.Vector3();
  const o = {
    update(_t: number, dt: number) {
      tierra.rotation.y += dt * 0.15;
      if (espera > 0) {
        espera -= dt;
        if (espera <= 0) reinicia();
      } else {
        const n = Math.max(1, Math.ceil((dt * W) / 0.004));
        const h = (dt * W) / n;
        for (const s of sats) {
          for (let i = 0; i < n; i++) {
            let [ax, az] = acc(s.x, s.z);
            s.vx += ax * h * 0.5; s.vz += az * h * 0.5;
            s.x += s.vx * h; s.z += s.vz * h;
            [ax, az] = acc(s.x, s.z);
            s.vx += ax * h * 0.5; s.vz += az * h * 0.5;
          }
        }
        if (Math.hypot(sats[1].x, sats[1].z) > 5) espera = REPOSO;
      }
      for (const s of sats) {
        const r = Math.hypot(s.x, s.z);
        p.set(s.x * R, 0, s.z * R);
        s.obj.position.copy(p);
        s.obj.position.y = 0.45;
        s.obj.lookAt(0, 0.45, 0);
        s.rastro.agrega(p.clone().setY(0.45));
        const sp = Math.hypot(s.vx, s.vz);
        const base = p.clone().setY(0.45);
        s.aV.position.copy(base);
        s.aV.setDirection(new THREE.Vector3(s.vx, 0, s.vz).normalize());
        s.aV.setLength(Math.max(0.6, sp * 2.6), 0.5, 0.3);
        s.aF.position.copy(base);
        s.aF.setDirection(new THREE.Vector3(-s.x, 0, -s.z).normalize());
        s.aF.setLength(Math.max(0.6, (2.2 / (r * r)) * 1.2), 0.5, 0.3);
        s.et.position.copy(base).add(new THREE.Vector3(0, s.dy, 0));
      }
    },
    dispose() {
      liberar(scene);
    },
  };
  return o;
};
export default escena;
