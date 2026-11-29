import type { FabricaEscena } from '../lib/escena3d';

// Piedra girando atada a una cuerda: la velocidad es tangente y la cuerda tira hacia el centro.
const escena: FabricaEscena = ({ THREE, scene, camera, controls, paleta, textura, etiqueta }) => {
  camera.position.set(5.5, 5, 7);
  controls.target.set(0, 0.8, 0);
  controls.minDistance = 4;
  controls.maxDistance = 16;
  controls.maxPolarAngle = Math.PI * 0.49;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 0.5));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2);
  sol.position.set(5, 9, 4);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
  sol.shadow.radius = 4;
  scene.add(sol);

  const cuadricula = textura(512, 512, (g, w, h) => {
    g.fillStyle = '#4a5f78';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.16)';
    g.lineWidth = 3;
    for (let i = 0; i <= 8; i++) {
      g.beginPath(); g.moveTo((i * w) / 8, 0); g.lineTo((i * w) / 8, h); g.stroke();
      g.beginPath(); g.moveTo(0, (i * h) / 8); g.lineTo(w, (i * h) / 8); g.stroke();
    }
  });
  cuadricula.wrapS = cuadricula.wrapT = THREE.RepeatWrapping;
  cuadricula.repeat.set(4, 4);
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshStandardMaterial({ map: cuadricula, roughness: 0.85 }));
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  scene.add(suelo);
  const aro = new THREE.Mesh(new THREE.RingGeometry(2.97, 3.03, 96), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }));
  aro.rotation.x = -Math.PI / 2;
  aro.position.y = 0.01;
  scene.add(aro);

  const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.9, 8, 16), new THREE.MeshStandardMaterial({ color: paleta.acento, roughness: 0.5 }));
  cuerpo.position.y = 0.75;
  cuerpo.castShadow = true;
  const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.6 }));
  cabeza.position.y = 1.55;
  cabeza.castShadow = true;
  scene.add(cuerpo, cabeza);

  const R = 3;
  const mano = new THREE.Vector3(0, 1.25, 0);
  const piedra = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 2), new THREE.MeshStandardMaterial({ color: 0x6b6f76, roughness: 0.85, metalness: 0.1 }));
  piedra.castShadow = true;
  scene.add(piedra);
  const cuerda = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 8), new THREE.MeshStandardMaterial({ color: 0xf1e3c4, roughness: 0.7 }));
  cuerda.castShadow = true;
  scene.add(cuerda);
  const letraV = etiqueta('v', paleta.azul, 0.7);
  const letraF = etiqueta('F', paleta.naranja, 0.7);
  scene.add(letraV, letraF);
  const flecha = (color: string) => {
    const a = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1.4, new THREE.Color(color).getHex(), 0.3, 0.18);
    scene.add(a);
    return a;
  };
  const aV = flecha(paleta.azul);
  const aC = flecha(paleta.naranja);

  const w = 1.6; // rad/s
  const pos = new THREE.Vector3();
  const v = new THREE.Vector3();
  const c = new THREE.Vector3();
  return {
    update(t) {
      const th = w * t;
      pos.set(R * Math.cos(th), 1.25, R * Math.sin(th));
      piedra.position.copy(pos);
      piedra.rotation.y = th * 2;
      cuerda.position.copy(mano).add(pos).multiplyScalar(0.5);
      cuerda.scale.y = mano.distanceTo(pos);
      cuerda.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pos.clone().sub(mano).normalize());
      v.set(-Math.sin(th), 0, Math.cos(th));
      c.set(-Math.cos(th), 0, -Math.sin(th));
      aV.position.copy(pos);
      aV.setDirection(v);
      aC.position.copy(pos);
      aC.setDirection(c);
      letraV.position.copy(pos).addScaledVector(v, 1.85).setY(1.25);
      letraF.position.copy(pos).addScaledVector(c, 1.75).setY(1.25);
    },
  };
};
export default escena;
