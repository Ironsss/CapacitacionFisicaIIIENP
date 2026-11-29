import type { FabricaEscena } from '../lib/escena3d';
import { crearLuna, crearTierra, fondoEspacial, liberar, luzSolar } from '../lib/escenas-espacio';

// Tierra girando (1 día = 6 s), Luna en órbita (27.3 días) y un observador en la playa. El mar se dibuja uniforme.
// Distancia Tierra-Luna reducida a 1/4 de la real.
const escena: FabricaEscena = (c) => {
  const { THREE, scene, camera, controls, etiqueta } = c;
  const R = 4; // radio de la Tierra dibujada
  const D = 60; // real: 60.3 R_T = 241 unidades; se dibuja a 1/4 (Tierra y Luna ~4x más grandes que a escala)
  const DIA = 6; // s por rotación
  const PER_LUNA = 27.32 * DIA;
  camera.position.set(D * 0.45, 36, 46);
  controls.target.set(D * 0.45, 0, 0);
  controls.minDistance = 20;
  controls.maxDistance = 130;
  controls.maxPolarAngle = Math.PI * 0.95;
  fondoEspacial(c);
  const sol = luzSolar(c, new THREE.Vector3(-1, 0.25, 0.3), 45, 3.2);
  sol.shadow.mapSize.set(1024, 1024);

  const { grupo, tierra } = crearTierra(c, R);
  scene.add(grupo);
  const luna = crearLuna(c, R * 0.2725);
  scene.add(luna);
  const orbita = new THREE.Mesh(new THREE.RingGeometry(D - 0.12, D + 0.12, 160), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, side: THREE.DoubleSide }));
  orbita.rotation.x = -Math.PI / 2;
  scene.add(orbita);

  // Observador: poste rojo con bandera, en la superficie a 20° N; gira con la Tierra.
  const lat = THREE.MathUtils.degToRad(20);
  const pin = new THREE.Group();
  const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
  poste.position.y = 0.8;
  const bandera = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.04), new THREE.MeshStandardMaterial({ color: 0xe03131, roughness: 0.5 }));
  bandera.position.set(0.48, 1.35, 0);
  poste.castShadow = bandera.castShadow = true;
  pin.add(poste, bandera);
  pin.position.set(R * Math.cos(lat), R * Math.sin(lat), 0);
  pin.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pin.position.clone().normalize());
  tierra.add(pin);
  // la textura se rota para que el pin quede en el hemisferio con continentes
  tierra.rotation.y = 0.5;

  const eje = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, R * 2.9, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }));
  scene.add(eje);
  const linea = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(D, 0, 0)]), new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 1.2, gapSize: 1.2, transparent: true, opacity: 0.4 }));
  linea.computeLineDistances();
  scene.add(linea);
  const lT = etiqueta('Tierra', '#ffffff', 6);
  lT.position.set(0, R + 4, 0);
  const lL = etiqueta('Luna', '#e9ecef', 6);
  const lP = etiqueta('Playa', '#ff8787', 4.5);
  scene.add(lT, lL, lP);

  const q = new THREE.Vector3();
  return {
    update(t) {
      tierra.rotation.y = 0.5 + (2 * Math.PI * t) / DIA;
      const th = (2 * Math.PI * t) / PER_LUNA;
      luna.position.set(D * Math.cos(th), 0, -D * Math.sin(th));
      luna.rotation.y = th + Math.PI; // rotación sincronizada: siempre la misma cara
      linea.rotation.y = th;
      lL.position.copy(luna.position).add(new THREE.Vector3(0, 4, 0));
      pin.getWorldPosition(q);
      lP.position.copy(q).multiplyScalar(1.35).setY(q.y * 1.35 + 1.4);
    },
    dispose() {
      liberar(scene);
    },
  };
};
export default escena;
