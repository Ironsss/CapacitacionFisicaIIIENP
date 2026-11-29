import type { FabricaEscena } from '../lib/escena3d';
import { crearRastro, crearSatelite, crearTierra, fondoEspacial, liberar, luzSolar } from '../lib/escenas-espacio';

// Satélite en órbita elíptica estable (e = 0.25), integrado con la ley de gravitación (GM = 1, radio terrestre = 1).
const escena: FabricaEscena = (c) => {
  const { THREE, scene, camera, controls, paleta, etiqueta } = c;
  const R = 2.2; // radio de la Tierra dibujada
  const a = 3.2, e = 0.25;
  const rp = a * (1 - e);
  const W = (2 * Math.PI * Math.pow(a, 1.5)) / 9; // 9 s reales por vuelta
  camera.position.set(0, 12, 15);
  controls.target.set(0, 0, 0);
  controls.minDistance = 8;
  controls.maxDistance = 34;
  fondoEspacial(c);
  luzSolar(c, new THREE.Vector3(-1, 0.5, 0.8), 14);
  const { grupo, tierra } = crearTierra(c, R);
  scene.add(grupo);

  const sat = crearSatelite(c, 1.0);
  scene.add(sat);
  const rastro = crearRastro(c, 700, '#ffffff');
  const aV = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(), 1, new THREE.Color(paleta.azul).getHex(), 0.5, 0.3);
  const aF = new THREE.ArrowHelper(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(), 1, new THREE.Color(paleta.naranja).getHex(), 0.5, 0.3);
  const lv = etiqueta('v', paleta.azul, 3);
  const lf = etiqueta('F', paleta.naranja, 3);
  scene.add(aV, aF, lv, lf);

  let x = rp, z = 0, vx = 0, vz = Math.sqrt(((1 + e) / (a * (1 - e))));
  const acc = (px: number, pz: number) => {
    const r3 = Math.pow(px * px + pz * pz, 1.5);
    return [-px / r3, -pz / r3];
  };
  const p = new THREE.Vector3();
  const vd = new THREE.Vector3();
  const fd = new THREE.Vector3();
  return {
    update(_t, dt) {
      tierra.rotation.y += dt * 0.3;
      const n = Math.max(1, Math.ceil((dt * W) / 0.005));
      const h = (dt * W) / n;
      for (let i = 0; i < n; i++) {
        let [ax, az] = acc(x, z);
        vx += ax * h * 0.5; vz += az * h * 0.5;
        x += vx * h; z += vz * h;
        [ax, az] = acc(x, z);
        vx += ax * h * 0.5; vz += az * h * 0.5;
      }
      const r = Math.hypot(x, z);
      p.set(x * R, 0, z * R);
      sat.position.copy(p);
      sat.lookAt(0, 0, 0);
      rastro.agrega(p);
      vd.set(vx, 0, vz);
      const sp = vd.length();
      vd.normalize();
      fd.set(-x, 0, -z).normalize();
      aV.position.copy(p);
      aV.setDirection(vd);
      aV.setLength(sp * 3.2, 0.5, 0.3);
      aF.position.copy(p);
      aF.setDirection(fd);
      aF.setLength((1 / (r * r)) * 3.6, 0.5, 0.3);
      lv.position.copy(p).addScaledVector(vd, sp * 3.2 + 0.8).setY(0.3);
      lf.position.copy(p).addScaledVector(fd, (1 / (r * r)) * 3.6 + 0.8).setY(0.3);
    },
    dispose() {
      liberar(scene);
    },
  };
};
export default escena;
