import type * as T from 'three';
import type { FabricaEscena } from '../lib/escena3d';

// Una nave se aleja de la Tierra hasta duplicar su distancia al centro (de d a 2d).
// Regla graduada desde el centro. Nave agrandada; sólo se dibuja la velocidad (azul), no la fuerza.
const escena: FabricaEscena = ({ THREE, scene, camera, controls, paleta, textura, etiqueta }) => {
  camera.position.set(3.6, 2.8, 9.5);
  controls.target.set(3.8, 0, 0);
  controls.minDistance = 6;
  controls.maxDistance = 26;

  const n = 800;
  const pe = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = Math.random() * 2 - 1;
    const f = Math.random() * 2 * Math.PI;
    const s = Math.sqrt(1 - u * u);
    pe.set([80 * s * Math.cos(f), 80 * u, 80 * s * Math.sin(f)], i * 3);
  }
  const gEst = new THREE.BufferGeometry();
  gEst.setAttribute('position', new THREE.BufferAttribute(pe, 3));
  scene.add(new THREE.Points(gEst, new THREE.PointsMaterial({ color: 0xffffff, size: 0.35, sizeAttenuation: false })));
  scene.background = new THREE.Color(0x070b18);

  scene.add(new THREE.AmbientLight(0x7080b0, 0.5));
  const sol = new THREE.DirectionalLight(0xffffff, 3);
  sol.position.set(4, 6, 9);
  scene.add(sol);

  const mapa = textura(1024, 512, (g, w, h) => {
    g.fillStyle = '#1b4f9c';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      g.fillStyle = Math.random() < 0.8 ? '#3f8f4a' : '#c7b27a';
      g.beginPath();
      g.ellipse(Math.random() * w, h * (0.15 + Math.random() * 0.7), 20 + Math.random() * 70, 12 + Math.random() * 35, Math.random() * 3, 0, 7);
      g.fill();
    }
    for (let i = 0; i < 160; i++) {
      g.fillStyle = 'rgba(255,255,255,.22)';
      g.beginPath();
      g.ellipse(Math.random() * w, Math.random() * h, 30 + Math.random() * 60, 4 + Math.random() * 9, 0, 0, 7);
      g.fill();
    }
  });
  const Rt = 1.6;
  const tierra = new THREE.Mesh(new THREE.SphereGeometry(Rt, 64, 48), new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.75 }));
  tierra.rotation.z = 0.41;
  scene.add(tierra);
  scene.add(new THREE.Mesh(
    new THREE.SphereGeometry(Rt * 1.04, 48, 32),
    new THREE.MeshBasicMaterial({ color: 0x5fa8ff, transparent: true, opacity: 0.16, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }),
  ));
  const letraT = etiqueta('Tierra', '#ffffff', 1.8);
  letraT.position.set(0, -Rt - 0.6, 0);
  scene.add(letraT);

  // Regla desde el centro: la distancia d (nave al inicio) y 2d (al final)
  const d = 3.2;
  const regla = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2 * d, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthTest: false }));
  regla.rotation.z = Math.PI / 2;
  regla.position.x = d;
  regla.renderOrder = 5;
  scene.add(regla);
  for (let k = 0; k <= 2; k++) {
    const marca = new THREE.Mesh(new THREE.BoxGeometry(0.03, k === 0 ? 0.3 : 0.5, 0.03), new THREE.MeshBasicMaterial({ color: k === 0 ? 0xffffff : 0xffd43b, depthTest: false }));
    marca.position.x = k * d;
    marca.renderOrder = 5;
    scene.add(marca);
  }
  const tick = (txt: string, x: number, color: string) => {
    const l = etiqueta(txt, color, 1.8);
    l.position.set(x, -0.7, 0);
    scene.add(l);
  };
  tick('centro', 0, '#ffffff');
  tick('d', d, '#ffd43b');
  tick('2d', 2 * d, '#ffd43b');

  // Nave: fuselaje, cono, aletas y tobera
  const construye = (color: number, opacidad: number) => {
    const g = new THREE.Group();
    const casco = new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.7, transparent: opacidad < 1, opacity: opacidad });
    const rojo = new THREE.MeshStandardMaterial({ color: 0xd9483a, roughness: 0.4, metalness: 0.4, transparent: opacidad < 1, opacity: opacidad });
    const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.7, 24), casco);
    const nariz = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 24), rojo);
    nariz.position.y = 0.52;
    const tobera = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.14, 16), new THREE.MeshStandardMaterial({ color: 0x555a63, roughness: 0.4, metalness: 0.9, transparent: opacidad < 1, opacity: opacidad }));
    tobera.position.y = -0.4;
    g.add(cuerpo, nariz, tobera);
    for (let i = 0; i < 3; i++) {
      const al = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.28, 0.22), rojo);
      const a = (i * 2 * Math.PI) / 3;
      al.position.set(0.19 * Math.cos(a), -0.28, 0.19 * Math.sin(a));
      al.rotation.y = -a;
      g.add(al);
    }
    g.rotation.z = -Math.PI / 2; // apunta a +x
    return g;
  };
  const fantasma = construye(0xaab4c8, 0.25);
  fantasma.position.x = d;
  scene.add(fantasma);
  const nave = construye(0xe6e8ec, 1);
  scene.add(nave);
  nave.traverse((m: T.Object3D) => { m.castShadow = false; });
  const letraN = etiqueta('Nave', '#ffffff', 1.8);
  scene.add(letraN);

  const aV = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1.4, new THREE.Color(paleta.azul).getHex(), 0.3, 0.18);
  scene.add(aV);
  const letraV = etiqueta('v', paleta.azul, 2.2);
  scene.add(letraV);

  const T0 = 7; // ciclo
  const tViaje = 5;
  return {
    update(t) {
      const tau = t % T0;
      const u = Math.min(1, tau / tViaje);
      const x = d + d * (u * u * (3 - 2 * u)); // arranque y llegada suaves
      nave.position.set(x, 0, 0);
      aV.position.set(x + 0.55, 0.45, 0);
      letraV.position.set(x + 2.3, 0.45, 0);
      aV.visible = letraV.visible = u < 1;
      letraN.position.set(x, 1.2, 0);
    },
    dispose() {
      gEst.dispose();
    },
  };
};
export default escena;
