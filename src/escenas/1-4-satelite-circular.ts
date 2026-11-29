import type * as T from 'three';
import type { FabricaEscena } from '../lib/escena3d';

// Satélite en órbita circular con rapidez constante. Sólo se dibuja la velocidad (azul):
// la pregunta es justamente cuánto vale la fuerza neta, así que no se dibuja ninguna fuerza.
// Satélite y órbita fuera de escala (el satélite real es más pequeño que un punto a esta escala).
const escena: FabricaEscena = ({ THREE, scene, camera, controls, paleta, textura, etiqueta }) => {
  camera.position.set(4, 5.5, 9.5);
  controls.target.set(0, 0, 0);
  controls.minDistance = 6;
  controls.maxDistance = 22;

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

  scene.add(new THREE.AmbientLight(0x7080b0, 0.45));
  const sol = new THREE.DirectionalLight(0xffffff, 3);
  sol.position.set(8, 4, 6);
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
    g.fillStyle = '#f2f6ff';
    g.fillRect(0, 0, w, h * 0.07);
    g.fillRect(0, h * 0.93, w, h * 0.07);
  });
  const Rt = 2.2;
  const tierra = new THREE.Mesh(new THREE.SphereGeometry(Rt, 64, 48), new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.75 }));
  tierra.rotation.z = 0.41;
  scene.add(tierra);
  const atm = new THREE.Mesh(
    new THREE.SphereGeometry(Rt * 1.04, 48, 32),
    new THREE.MeshBasicMaterial({ color: 0x5fa8ff, transparent: true, opacity: 0.16, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  scene.add(atm);
  const letraT = etiqueta('Tierra', '#ffffff', 1);
  letraT.position.set(0, Rt + 0.7, 0);
  scene.add(letraT);

  const r = 4.2;
  const anillo = new THREE.Mesh(new THREE.RingGeometry(r - 0.012, r + 0.012, 128), new THREE.MeshBasicMaterial({ color: 0x9db4ff, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
  anillo.rotation.x = -Math.PI / 2;
  scene.add(anillo);

  // Satélite: cuerpo dorado, dos paneles solares con celdas, antena
  const sat = new THREE.Group();
  const dorado = new THREE.MeshStandardMaterial({ color: 0xd9b24c, roughness: 0.3, metalness: 0.85 });
  sat.add(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), dorado));
  const celdas = textura(128, 64, (g, w, h) => {
    g.fillStyle = '#1c3f8f';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#9fb6e8';
    g.lineWidth = 2;
    for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo((i * w) / 8, 0); g.lineTo((i * w) / 8, h); g.stroke(); }
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, (i * h) / 4); g.lineTo(w, (i * h) / 4); g.stroke(); }
  });
  const panelMat = new THREE.MeshStandardMaterial({ map: celdas, roughness: 0.3, metalness: 0.6 });
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.02, 0.4), panelMat);
    p.position.x = s * 0.7;
    sat.add(p);
    const brazo = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.25, 8), dorado);
    brazo.rotation.z = Math.PI / 2;
    brazo.position.x = s * 0.25;
    sat.add(brazo);
  }
  const plato = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.4, metalness: 0.5, side: THREE.DoubleSide }));
  plato.position.y = 0.26;
  sat.add(plato);
  sat.traverse((m: T.Object3D) => { m.castShadow = true; });
  sat.scale.setScalar(1.5);
  scene.add(sat);
  const letraS = etiqueta('Satélite', '#ffffff', 1);
  scene.add(letraS);

  const aV = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1.7, new THREE.Color(paleta.azul).getHex(), 0.35, 0.2);
  scene.add(aV);
  const letraV = etiqueta('v', paleta.azul, 2.2);
  scene.add(letraV);

  const w = 0.5; // rad/s
  const dir = new THREE.Vector3();
  return {
    update(t) {
      const th = w * t;
      const x = r * Math.cos(th);
      const z = -r * Math.sin(th);
      sat.position.set(x, 0, z);
      sat.rotation.y = th; // un panel siempre mira a la Tierra
      tierra.rotation.y = t * 0.1;
      dir.set(-Math.sin(th), 0, -Math.cos(th));
      aV.position.set(x, 0, z);
      aV.setDirection(dir);
      letraV.position.set(x, 0, z).addScaledVector(dir, 2.2);
      letraS.position.set(x, 0.9, z);
    },
    dispose() {
      gEst.dispose();
    },
  };
};
export default escena;
