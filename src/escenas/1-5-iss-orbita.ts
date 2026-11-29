import type * as T from 'three';
import type { FabricaEscena } from '../lib/escena3d';

// La ISS (400 km de altura) y la Tierra con las proporciones REALES: R = 6 371 km, órbita a 6 771 km del centro.
// Periodos en proporción real (92 min contra 24 h). La estación está agrandada unas 30 veces para que se vea.
const escena: FabricaEscena = ({ THREE, scene, camera, controls, paleta, textura, etiqueta }) => {
  camera.position.set(3, 10.5, 10.5);
  controls.target.set(0, 0, 0);
  controls.minDistance = 5;
  controls.maxDistance = 24;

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
  sol.position.set(8, 4, 8);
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
  const Rt = 3; // 6 371 km
  const r = (Rt * 6771) / 6371;
  const tierra = new THREE.Mesh(new THREE.SphereGeometry(Rt, 96, 64), new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.75 }));
  tierra.rotation.z = 0.41;
  scene.add(tierra);
  scene.add(new THREE.Mesh(
    new THREE.SphereGeometry(Rt * 1.03, 48, 32),
    new THREE.MeshBasicMaterial({ color: 0x5fa8ff, transparent: true, opacity: 0.16, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }),
  ));
  const letraT = etiqueta('R = 6 371 km', '#ffffff', 2.2);
  letraT.position.set(0, -Rt - 0.7, 0);
  scene.add(letraT);

  const anillo = new THREE.Mesh(new THREE.RingGeometry(r - 0.01, r + 0.01, 160), new THREE.MeshBasicMaterial({ color: 0x9db4ff, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
  anillo.rotation.x = -Math.PI / 2;
  scene.add(anillo);

  // Regla radial: del centro a la superficie (R) y de ahí a la estación (400 km), con marcas.
  const regla = new THREE.Group();
  const lineaR = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, Rt, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthTest: false }));
  lineaR.rotation.z = Math.PI / 2;
  lineaR.position.x = Rt / 2;
  lineaR.renderOrder = 5;
  const lineaH = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, r - Rt, 8), new THREE.MeshBasicMaterial({ color: 0xffd43b }));
  lineaH.rotation.z = Math.PI / 2;
  lineaH.position.x = (Rt + r) / 2;
  regla.add(lineaR, lineaH);
  scene.add(regla);

  // ISS simplificada: módulos cilíndricos, armazón y 4 paneles solares con celdas
  const iss = new THREE.Group();
  const blanco = new THREE.MeshStandardMaterial({ color: 0xe6e8ec, roughness: 0.35, metalness: 0.7 });
  const celdas = textura(128, 64, (g, w, h) => {
    g.fillStyle = '#c9892b';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#6b4310';
    g.lineWidth = 2;
    for (let i = 0; i <= 10; i++) { g.beginPath(); g.moveTo((i * w) / 10, 0); g.lineTo((i * w) / 10, h); g.stroke(); }
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, (i * h) / 4); g.lineTo(w, (i * h) / 4); g.stroke(); }
  });
  const panelM = new THREE.MeshStandardMaterial({ map: celdas, roughness: 0.3, metalness: 0.6 });
  const trusa = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.05), blanco);
  const modulo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.55, 16), blanco);
  modulo.rotation.x = Math.PI / 2;
  iss.add(trusa, modulo);
  for (const x of [-0.7, 0.7]) {
    for (const z of [-0.18, 0.18]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.01, 0.3), panelM);
      p.position.set(x, 0, z);
      iss.add(p);
    }
  }
  iss.traverse((m: T.Object3D) => { m.castShadow = false; });
  scene.add(iss);
  const brillo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: textura(128, 128, (g, w, h) => {
      const gr = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
      gr.addColorStop(0, 'rgba(255,230,140,1)');
      gr.addColorStop(1, 'rgba(255,200,60,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    }),
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  brillo.scale.set(1, 1, 1);
  scene.add(brillo);
  const letraI = etiqueta('ISS · 400 km', '#ffd43b', 2.2);
  scene.add(letraI);

  const aV = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1.6, new THREE.Color(paleta.azul).getHex(), 0.3, 0.18);
  scene.add(aV);
  const letraV = etiqueta('v', paleta.azul, 2.2);
  scene.add(letraV);

  const w = (2 * Math.PI) / 16; // 16 s por vuelta (la real: 92 min)
  const dir = new THREE.Vector3();
  return {
    update(t) {
      const th = w * t;
      const c = Math.cos(th);
      const s = -Math.sin(th);
      iss.position.set(r * c, 0, r * s);
      iss.rotation.y = th;
      brillo.position.copy(iss.position);
      regla.rotation.y = th;
      tierra.rotation.y = (w * t) / 15.65; // 24 h contra 92 min
      dir.set(-s, 0, c).normalize();
      aV.position.copy(iss.position);
      aV.setDirection(dir);
      letraV.position.copy(iss.position).addScaledVector(dir, 2.1);
      letraI.position.set(r * c, 0.9, r * s);
    },
    dispose() {
      gEst.dispose();
    },
  };
};
export default escena;
