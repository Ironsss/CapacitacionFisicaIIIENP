import type { FabricaEscena } from '../lib/escena3d';

// La Tierra recorre una órbita elíptica con el Sol en un foco.
// Excentricidad exagerada (e = 0.55; la real es 0.017) y tamaños fuera de escala para que se vea la forma.
const escena: FabricaEscena = ({ THREE, scene, camera, controls, paleta, textura, etiqueta }) => {
  camera.position.set(-2.5, 10, 9.5);
  controls.target.set(-2.5, 0, 0);
  controls.minDistance = 8;
  controls.maxDistance = 30;
  controls.maxPolarAngle = Math.PI * 0.49;

  // Estrellas
  const n = 900;
  const pe = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = Math.random() * 2 - 1;
    const f = Math.random() * 2 * Math.PI;
    const s = Math.sqrt(1 - u * u);
    pe.set([90 * s * Math.cos(f), 90 * u, 90 * s * Math.sin(f)], i * 3);
  }
  const gEst = new THREE.BufferGeometry();
  gEst.setAttribute('position', new THREE.BufferAttribute(pe, 3));
  const estrellas = new THREE.Points(gEst, new THREE.PointsMaterial({ color: 0xffffff, size: 0.35, sizeAttenuation: false }));
  scene.add(estrellas);
  scene.background = new THREE.Color(0x070b18);

  scene.add(new THREE.AmbientLight(0x6070a0, 0.35));
  const luz = new THREE.PointLight(0xfff1d6, 5, 0, 0);
  scene.add(luz);

  // Sol con halo
  const sol = new THREE.Mesh(new THREE.SphereGeometry(0.9, 48, 32), new THREE.MeshBasicMaterial({ color: 0xffc23d }));
  scene.add(sol);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: textura(256, 256, (g, w, h) => {
      const r = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
      r.addColorStop(0, 'rgba(255,200,80,.9)');
      r.addColorStop(0.35, 'rgba(255,150,40,.25)');
      r.addColorStop(1, 'rgba(255,120,0,0)');
      g.fillStyle = r;
      g.fillRect(0, 0, w, h);
    }),
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  halo.scale.set(6, 6, 1);
  scene.add(halo);
  const letraS = etiqueta('Sol', '#ffd27a', 1.8);
  letraS.position.set(0, 1.7, 0);
  scene.add(letraS);

  const a = 6;
  const e = 0.55;
  const b = a * Math.sqrt(1 - e * e);
  const pts: InstanceType<typeof THREE.Vector3>[] = [];
  for (let i = 0; i <= 256; i++) {
    const E = (i / 256) * 2 * Math.PI;
    pts.push(new THREE.Vector3(a * (Math.cos(E) - e), 0, b * Math.sin(E)));
  }
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x9db4ff, transparent: true, opacity: 0.55 })));

  // Tierra: océanos, continentes y nubes procedurales, eje inclinado 23.4°
  const mapa = textura(1024, 512, (g, w, h) => {
    g.fillStyle = '#1b4f9c';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      g.fillStyle = Math.random() < 0.8 ? '#3f8f4a' : '#c7b27a';
      g.beginPath();
      const x = Math.random() * w;
      const y = h * (0.15 + Math.random() * 0.7);
      g.ellipse(x, y, 20 + Math.random() * 70, 12 + Math.random() * 35, Math.random() * 3, 0, 7);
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
  const tierra = new THREE.Group();
  const globo = new THREE.Mesh(new THREE.SphereGeometry(0.75, 48, 32), new THREE.MeshStandardMaterial({ map: mapa, roughness: 0.75 }));
  const ejeT = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.2, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const inclina = new THREE.Group();
  inclina.rotation.z = (23.4 * Math.PI) / 180;
  inclina.add(globo, ejeT);
  tierra.add(inclina);
  scene.add(tierra);
  const letraT = etiqueta('Tierra', '#ffffff', 1.8);
  scene.add(letraT);

  const aV = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 2.2, new THREE.Color(paleta.azul).getHex(), 0.45, 0.28);
  scene.add(aV);
  const letraV = etiqueta('v', paleta.azul, 2.2);
  scene.add(letraV);

  const P = 16; // s por vuelta
  const dir = new THREE.Vector3();
  return {
    update(t) {
      const M = 2.2 + (2 * Math.PI * t) / P;
      let E = M;
      for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      const x = a * (Math.cos(E) - e);
      const z = b * Math.sin(E);
      tierra.position.set(x, 0, z);
      globo.rotation.y = t * 3;
      dir.set(-a * Math.sin(E), 0, b * Math.cos(E)).normalize();
      aV.position.set(x, 0, z);
      aV.setDirection(dir);
      letraV.position.set(x, 0, z).addScaledVector(dir, 2.9);
      letraT.position.set(x, 1.5, z);
    },
    dispose() {
      gEst.dispose();
    },
  };
};
export default escena;
