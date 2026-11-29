import type * as T from 'three';
import type { FabricaEscena } from '../lib/escena3d';

// Carrusel que gira: quien está al centro lanza una pelota hacia B (en la orilla).
// La pelota no tiene fuerzas (sin gravedad ni aire): se mueve con velocidad constante respecto al suelo.
const escena: FabricaEscena = ({ THREE, scene, camera, controls, paleta, textura, etiqueta }) => {
  camera.position.set(2, 8.5, 10.5);
  controls.target.set(1, 0.4, 0.6);
  controls.minDistance = 6;
  controls.maxDistance = 24;
  controls.maxPolarAngle = Math.PI * 0.48;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x4d5a45, 0.55));
  const sol = new THREE.DirectionalLight(0xffffff, 2.4);
  sol.position.set(6, 10, 5);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, far: 40 });
  sol.shadow.radius = 4;
  scene.add(sol);

  const pasto = textura(512, 512, (g, w, h) => {
    g.fillStyle = '#4a7a3a';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) {
      g.fillStyle = `rgba(${40 + Math.random() * 60},${110 + Math.random() * 60},${40 + Math.random() * 40},.35)`;
      g.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
  });
  pasto.wrapS = pasto.wrapT = THREE.RepeatWrapping;
  pasto.repeat.set(5, 5);
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshStandardMaterial({ map: pasto, roughness: 0.95 }));
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  scene.add(suelo);

  const sombra = (o: T.Object3D) => o.traverse((m) => {
    if ((m as T.Mesh).isMesh) { m.castShadow = true; m.receiveShadow = true; }
  });
  const persona = (color: number) => {
    const g = new THREE.Group();
    const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.65, 8, 16), new THREE.MeshStandardMaterial({ color, roughness: 0.55 }));
    const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), new THREE.MeshStandardMaterial({ color: 0xe0ac82, roughness: 0.6 }));
    cuerpo.position.y = 0.55;
    cabeza.position.y = 1.2;
    g.add(cuerpo, cabeza);
    sombra(g);
    return g;
  };

  // Carrusel
  const R = 3;
  const piso = textura(512, 512, (g, w, h) => {
    const n = 12;
    for (let i = 0; i < n; i++) {
      g.fillStyle = i % 2 ? '#e8d9b0' : '#c0523c';
      g.beginPath();
      g.moveTo(w / 2, h / 2);
      g.arc(w / 2, h / 2, w / 2, (i * 2 * Math.PI) / n, ((i + 1) * 2 * Math.PI) / n);
      g.fill();
    }
  });
  const car = new THREE.Group();
  const plato = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.2, 64), [
    new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.6 }),
    new THREE.MeshStandardMaterial({ map: piso, roughness: 0.55 }),
    new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.6 }),
  ]);
  plato.position.y = 0.2;
  car.add(plato);
  const metal = new THREE.MeshStandardMaterial({ color: 0xd8dde3, roughness: 0.25, metalness: 0.9 });
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 12), metal);
    poste.position.set(2.85 * Math.cos(a), 1.6, 2.85 * Math.sin(a));
    car.add(poste);
  }
  const techo = new THREE.Mesh(new THREE.ConeGeometry(3.2, 0.7, 48), new THREE.MeshStandardMaterial({ color: 0xf2f0e6, roughness: 0.5, transparent: true, opacity: 0.35, depthWrite: false }));
  techo.position.y = 3.25;
  car.add(techo);
  const eje = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3, 12), metal);
  eje.position.y = 1.7;
  car.add(eje);
  const yo = persona(0x3b6fd1);
  yo.position.set(0.35, 0.3, 0);
  const b = persona(0xd9487a);
  b.position.set(R - 0.6, 0.3, 0);
  car.add(yo, b);
  sombra(car);
  scene.add(car);
  const letraB = etiqueta('B', '#ffd6e6', 1.8);
  scene.add(letraB);

  const nina = persona(0x8d5fd3);
  nina.position.set(4.6, 0, 3.6);
  nina.rotation.y = -2.2;
  scene.add(nina);
  const letraN = etiqueta('Niña (en el suelo)', '#ffffff', 1.5);
  letraN.position.set(4.6, 2, 3.6);
  scene.add(letraN);

  const letraYo = etiqueta('Tú', '#cfe0ff', 1.8);
  letraYo.position.set(0, 2.1, 0);
  scene.add(letraYo);
  const pelota = new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 16), new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.35 }));
  pelota.castShadow = true;
  scene.add(pelota);
  const aV = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1.3, new THREE.Color(paleta.azul).getHex(), 0.3, 0.18);
  scene.add(aV);
  const letraV = etiqueta('v', paleta.azul, 2.2);
  scene.add(letraV);

  const w = 0.7; // rad/s del carrusel
  const T0 = 6; // duración del ciclo
  const tLanza = 0.8;
  const vp = 3.2; // rapidez de la pelota respecto al suelo
  const dir = new THREE.Vector3();
  return {
    update(t) {
      car.rotation.y = -w * t;
      const aB = w * t; // posición angular de B
      letraB.position.set((R - 0.6) * Math.cos(aB), 2.0, (R - 0.6) * Math.sin(aB));
      const n = Math.floor(t / T0);
      const tau = t - n * T0;
      const aLanz = w * (n * T0 + tLanza);
      dir.set(Math.cos(aLanz), 0, Math.sin(aLanz));
      if (tau < tLanza) { // en la mano, girando con quien lanza
        pelota.position.set(0.35 * Math.cos(aB), 1.2, 0.35 * Math.sin(aB));
        pelota.visible = true;
        aV.visible = letraV.visible = false;
        return;
      }
      const d = 0.35 + vp * (tau - tLanza);
      pelota.visible = aV.visible = letraV.visible = d < 10;
      pelota.position.set(dir.x * d, 1.2, dir.z * d);
      aV.position.copy(pelota.position);
      aV.setDirection(dir);
      letraV.position.copy(pelota.position).addScaledVector(dir, 1.7).setY(1.5);
    },
  };
};
export default escena;
