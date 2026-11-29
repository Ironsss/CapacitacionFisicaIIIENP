import type * as T from 'three';
import type { FabricaEscena } from '../lib/escena3d';

// Un mosquito vuela contra el parabrisas de un camión. Cámara lenta (el camión real va a ~25 m/s).
// El mosquito está muy agrandado (el real mide ~5 mm). Sólo se dibujan las velocidades (azul), no las fuerzas.
const escena: FabricaEscena = ({ THREE, scene, camera, controls, paleta, textura, etiqueta }) => {
  camera.position.set(9.5, 3.6, 11.5);
  controls.target.set(0.5, 1.9, 0);
  controls.minDistance = 5;
  controls.maxDistance = 26;
  controls.maxPolarAngle = Math.PI * 0.49;

  scene.background = new THREE.Color(0x9ec9ee);
  scene.fog = new THREE.Fog(0x9ec9ee, 40, 140);
  scene.add(new THREE.HemisphereLight(0xe8f2ff, 0x555555, 0.7));
  const sol = new THREE.DirectionalLight(0xffffff, 2.6);
  sol.position.set(-5, 12, 8);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -16, right: 16, top: 8, bottom: -8, far: 40 });
  sol.shadow.radius = 4;
  scene.add(sol);

  const asfalto = textura(1024, 256, (g, w, h) => {
    g.fillStyle = '#3c3f45';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},.07)`;
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    g.fillStyle = '#f2d34a';
    for (let i = 0; i < 8; i++) g.fillRect(i * 128 + 20, h / 2 - 4, 70, 8);
    g.fillStyle = '#e8e8e8';
    g.fillRect(0, 8, w, 6);
    g.fillRect(0, h - 14, w, 6);
  });
  asfalto.wrapS = THREE.RepeatWrapping;
  asfalto.repeat.set(3, 1);
  const camino = new THREE.Mesh(new THREE.PlaneGeometry(60, 10), new THREE.MeshStandardMaterial({ map: asfalto, roughness: 0.9 }));
  camino.rotation.x = -Math.PI / 2;
  camino.receiveShadow = true;
  scene.add(camino);
  const pasto = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ color: 0x5f8f48, roughness: 1 }));
  pasto.rotation.x = -Math.PI / 2;
  pasto.position.set(0, -0.02, 0);
  pasto.receiveShadow = true;
  scene.add(pasto);

  // Camión (cabina al frente, hacia +x)
  const camion = new THREE.Group();
  const pintura = new THREE.MeshStandardMaterial({ color: 0xc8372d, roughness: 0.35, metalness: 0.4 });
  const caja = new THREE.MeshStandardMaterial({ color: 0xeef0f2, roughness: 0.55, metalness: 0.1 });
  const cabina = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3, 2.5), pintura);
  cabina.position.set(-1.1, 1.9, 0);
  const remolque = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.4, 2.5), caja);
  remolque.position.set(-5.2, 2.1, 0);
  const chasis = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.3, 2), new THREE.MeshStandardMaterial({ color: 0x25272b, roughness: 0.7 }));
  chasis.position.set(-4, 0.6, 0);
  const cristal = new THREE.MeshPhysicalMaterial({ color: 0x1f3f5c, roughness: 0.05, metalness: 0.2, clearcoat: 1, transparent: true, opacity: 0.85 });
  const parabrisas = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.2, 2.2), cristal);
  parabrisas.position.set(0.02, 2.4, 0);
  const defensa = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 2.5), new THREE.MeshStandardMaterial({ color: 0xcfd3d8, roughness: 0.25, metalness: 0.9 }));
  defensa.position.set(0.1, 0.75, 0);
  const llantaG = new THREE.CylinderGeometry(0.55, 0.55, 0.45, 32);
  const llantaM = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.9 });
  const rinM = new THREE.MeshStandardMaterial({ color: 0xcfd3d8, roughness: 0.3, metalness: 0.9 });
  const ruedas: T.Mesh[] = [];
  for (const x of [-0.9, -4.2, -5.4, -6.6]) {
    for (const z of [-1.2, 1.2]) {
      const l = new THREE.Mesh(llantaG, llantaM);
      l.rotation.x = Math.PI / 2;
      l.position.set(x, 0.55, z);
      const rin = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.47, 16), rinM);
      l.add(rin);
      ruedas.push(l);
      camion.add(l);
    }
  }
  const faroM = new THREE.MeshStandardMaterial({ color: 0xfff2b0, emissive: 0xfff2b0, emissiveIntensity: 0.6 });
  for (const z of [-0.9, 0.9]) {
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), faroM);
    f.position.set(0.05, 0.95, z);
    f.scale.x = 0.4;
    camion.add(f);
  }
  camion.add(cabina, remolque, chasis, parabrisas, defensa);
  camion.traverse((m) => { m.castShadow = true; m.receiveShadow = true; });
  scene.add(camion);
  const letraC = etiqueta('Camión', '#ffffff', 1.6);
  scene.add(letraC);

  // Mosquito
  const mosq = new THREE.Group();
  const cuerpoM = new THREE.MeshStandardMaterial({ color: 0x2a2320, roughness: 0.6 });
  const tx = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), cuerpoM);
  tx.scale.set(1.5, 0.9, 0.9);
  const ab = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.22, 6, 10), cuerpoM);
  ab.rotation.z = Math.PI / 2;
  ab.position.x = 0.22;
  const cab = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), cuerpoM);
  cab.position.x = -0.18;
  const trompa = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 6), cuerpoM);
  trompa.rotation.z = Math.PI / 2;
  trompa.position.x = -0.3;
  mosq.add(tx, ab, cab, trompa);
  for (let i = 0; i < 3; i++) {
    for (const s of [-1, 1]) {
      const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.3, 4), cuerpoM);
      pata.position.set(-0.05 + i * 0.07, -0.13, s * 0.08);
      pata.rotation.x = s * 0.5;
      mosq.add(pata);
    }
  }
  const alaM = new THREE.MeshStandardMaterial({ color: 0xdfe8f0, transparent: true, opacity: 0.55, roughness: 0.2, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const ala = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.14), alaM);
    ala.geometry.rotateX(-Math.PI / 2);
    ala.geometry.translate(0, 0, s * 0.07);
    const piv = new THREE.Group();
    piv.position.set(0, 0.07, 0);
    piv.userData.s = s;
    piv.add(ala);
    mosq.add(piv);
  }
  mosq.traverse((m) => { m.castShadow = true; });
  mosq.scale.setScalar(3);
  scene.add(mosq);
  const letraM = etiqueta('Mosquito', '#ffffff', 1.6);
  scene.add(letraM);

  const flecha = (len: number) => {
    const a = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), len, new THREE.Color(paleta.azul).getHex(), 0.3, 0.2);
    scene.add(a);
    return a;
  };
  const aC = flecha(2.2);
  const aM = flecha(1.2);
  const letraVc = etiqueta('v', paleta.azul, 2.2);
  const letraVm = etiqueta('v', paleta.azul, 2.2);
  scene.add(letraVc, letraVm);

  const T0 = 6.5;
  const vC = 4;
  const vM = 0.7;
  const yM = 2.4;
  const dX = new THREE.Vector3(1, 0, 0);
  const dM = new THREE.Vector3(-1, 0, 0);
  return {
    update(t) {
      const tau = t % T0;
      const frente = -7 + vC * tau;
      camion.position.x = frente;
      for (const r of ruedas) r.rotation.y = -(frente * 1.8);
      const xm0 = 3 - vM * tau;
      const choque = frente + 0.12 + 0.1 > xm0;
      const aleteo = Math.sin(t * 60) * 0.9;
      if (!choque) {
        mosq.position.set(xm0, yM + Math.sin(t * 5) * 0.04, 0);
        mosq.scale.set(3, 3, 3);
        mosq.rotation.set(0, 0, 0);
        mosq.children.forEach((c) => { if (c.userData.s) c.rotation.x = c.userData.s * aleteo; });
        aM.setDirection(dM);
        aM.visible = true;
      } else { // aplastado contra el cristal, avanza con el camión
        mosq.position.set(frente + 0.12, yM, 0.1);
        mosq.scale.set(0.4, 3.2, 3.2);
        mosq.children.forEach((c) => { if (c.userData.s) c.rotation.x = c.userData.s * 1.4; });
        aM.setDirection(dX);
      }
      aM.position.copy(mosq.position).add(new THREE.Vector3(0, 0.75, 0));
      letraVm.position.copy(aM.position).addScaledVector(choque ? dX : dM, 1.7);
      letraM.position.set(mosq.position.x, yM + 1.4, 0);
      aC.position.set(frente + 0.3, 4.3, 0);
      letraVc.position.set(frente + 3.1, 4.3, 0);
      letraC.position.set(frente - 3.3, 4.6, 0);
    },
  };
};
export default escena;
