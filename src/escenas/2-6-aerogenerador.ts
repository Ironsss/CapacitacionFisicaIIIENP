import type { FabricaEscena } from '../lib/escena3d';

// Dos aerogeneradores idénticos: el de la izquierda recibe viento de 5 m/s y el de la derecha de 10 m/s.
const escena: FabricaEscena = ({ THREE, scene, camera, controls, paleta, textura, etiqueta }) => {
  camera.position.set(-12, 5.5, 8);
  controls.target.set(-2.8, 4.1, 0);
  controls.minDistance = 8;
  controls.maxDistance = 26;
  controls.maxPolarAngle = Math.PI * 0.49;

  scene.add(new THREE.HemisphereLight(0xcfe6ff, 0x4a5a3a, 0.7));
  const sol = new THREE.DirectionalLight(0xfff2dc, 2.4);
  sol.position.set(-6, 12, 8);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 10, bottom: -8 });
  sol.shadow.radius = 4;
  scene.add(sol);

  const pasto = textura(512, 512, (g, w, h) => {
    g.fillStyle = '#4f7a3a';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) {
      g.fillStyle = `hsla(${85 + Math.random() * 30},45%,${25 + Math.random() * 25}%,.5)`;
      g.fillRect(Math.random() * w, Math.random() * h, 2, 5);
    }
  });
  pasto.wrapS = pasto.wrapT = THREE.RepeatWrapping;
  pasto.repeat.set(9, 6);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), new THREE.MeshStandardMaterial({ map: pasto, roughness: 0.95 }));
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  scene.add(suelo);

  const mBlanco = new THREE.MeshStandardMaterial({ color: 0xdde4ea, roughness: 0.35, metalness: 0.1 });
  const mGris = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.4, metalness: 0.6 });
  const rotores: import('three').Group[] = [];
  const turbina = (x: number, z: number) => {
    const torre = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 4.6, 24), mBlanco);
    torre.position.set(x, 2.3, z);
    torre.castShadow = true;
    scene.add(torre);
    const gondola = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.7, 8, 16), mBlanco);
    gondola.rotation.z = Math.PI / 2;
    gondola.position.set(x + 0.1, 4.7, z);
    gondola.castShadow = true;
    scene.add(gondola);
    const rotor = new THREE.Group();
    rotor.position.set(x - 0.55, 4.7, z);
    const cono = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), mGris);
    cono.castShadow = true;
    rotor.add(cono);
    for (let i = 0; i < 3; i++) {
      const pala = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.11, 2.6, 12), mBlanco);
      pala.scale.z = 0.35;
      pala.castShadow = true;
      const brazo = new THREE.Group();
      pala.position.y = 1.45;
      brazo.add(pala);
      brazo.rotation.x = (i * 2 * Math.PI) / 3;
      rotor.add(brazo);
    }
    scene.add(rotor);
    rotores.push(rotor);
  };
  // A se adelanta en x para que, desde la cámara, ambos queden a la misma distancia y se vean del mismo tamaño
  const A = { x: -5.6, z: -3.2, v: 5 };
  const B = { x: 0, z: 3.2, v: 10 };
  turbina(A.x, A.z);
  turbina(B.x, B.z);

  // Viento: rayitas que viajan en +x con rapidez proporcional a v
  const k = 0.45; // unidades de escena por (m/s) y por segundo
  const N = 70;
  const pares = [A, B];
  const malla = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.025, 0.025), new THREE.MeshBasicMaterial({ color: 0x3d8fd8, transparent: true, opacity: 0.6 }), N * 2);
  scene.add(malla);
  const sem = Array.from({ length: N * 2 }, () => [Math.random(), Math.random(), Math.random()]);
  const o = new THREE.Object3D();

  const flecha = (x: number, z: number, v: number) => {
    const a = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(x - 4, 0.4, z), v * 0.32, new THREE.Color(paleta.azul).getHex(), 0.35, 0.2);
    scene.add(a);
  };
  for (const p of pares) flecha(p.x, p.z, p.v);
  const eA = etiqueta('viento v = 5 m/s', paleta.azul, 2);
  eA.position.set(A.x, 8.2, A.z);
  const eB = etiqueta('viento v = 10 m/s', paleta.azul, 2);
  eB.position.set(B.x, 8.2, B.z);
  scene.add(eA, eB);

  return {
    update(t) {
      rotores[0].rotation.x = -t * 0.35 * 5;
      rotores[1].rotation.x = -t * 0.35 * 10;
      let i = 0;
      for (const p of pares) {
        for (let j = 0; j < N; j++, i++) {
          const [a, b, c] = sem[i];
          const largo = 17;
          const x = ((a * largo + t * p.v * k) % largo) - largo * 0.55;
          o.position.set(p.x + x, 0.8 + b * 5, p.z + (c - 0.5) * 4.2);
          o.scale.set(0.25 + p.v * 0.06, 1, 1);
          o.updateMatrix();
          malla.setMatrixAt(i, o.matrix);
        }
      }
      malla.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      malla.geometry.dispose();
    },
  };
};
export default escena;
