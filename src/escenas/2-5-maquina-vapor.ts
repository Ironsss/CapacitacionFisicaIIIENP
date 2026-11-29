import type { BufferGeometry, Material, Mesh, MeshStandardMaterial } from 'three';
import type { FabricaEscena } from '../lib/escena3d';

// Máquina de vapor: el calor entra en la caldera, el vapor mueve el pistón y el pistón gira el volante.
const escena: FabricaEscena = ({ THREE, scene, camera, controls, paleta, textura, etiqueta }) => {
  camera.position.set(1, 3.6, 10.8);
  controls.target.set(0.2, 1.4, 0);
  controls.minDistance = 5;
  controls.maxDistance = 16;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minAzimuthAngle = -Math.PI / 3;
  controls.maxAzimuthAngle = Math.PI / 3;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 0.55));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2);
  sol.position.set(4, 9, 6);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6 });
  sol.shadow.radius = 4;
  scene.add(sol);
  const luzFuego = new THREE.PointLight(0xff8a30, 6, 6);
  luzFuego.position.set(-3, 0.7, 1.3);
  scene.add(luzFuego);

  const piso = textura(512, 512, (g, w, h) => {
    g.fillStyle = '#4a5f78';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.14)';
    g.lineWidth = 3;
    for (let i = 0; i <= 8; i++) {
      g.beginPath(); g.moveTo((i * w) / 8, 0); g.lineTo((i * w) / 8, h); g.stroke();
      g.beginPath(); g.moveTo(0, (i * h) / 8); g.lineTo(w, (i * h) / 8); g.stroke();
    }
  });
  piso.wrapS = piso.wrapT = THREE.RepeatWrapping;
  piso.repeat.set(5, 3);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(20, 12), new THREE.MeshStandardMaterial({ map: piso, roughness: 0.85 }));
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  scene.add(suelo);

  const ladrillo = textura(256, 256, (g, w, h) => {
    g.fillStyle = '#8a3b2a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3a1a14';
    g.lineWidth = 4;
    for (let r = 0; r < 8; r++) {
      const y = (r * h) / 8;
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
      for (let c = 0; c < 4; c++) {
        const x = ((c + (r % 2) * 0.5) * w) / 4;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h / 8); g.stroke();
      }
    }
  });
  const mCobre = new THREE.MeshStandardMaterial({ color: 0xb87333, metalness: 0.9, roughness: 0.32 });
  const mAcero = new THREE.MeshStandardMaterial({ color: 0xb8bec8, metalness: 0.95, roughness: 0.28 });
  const mHierro = new THREE.MeshStandardMaterial({ color: 0x2b2f36, metalness: 0.7, roughness: 0.5 });
  const malla = (geo: BufferGeometry, m: Material, x: number, y: number, z = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;
    scene.add(o);
    return o;
  };

  // Caldera sobre el hogar
  malla(new THREE.BoxGeometry(2.6, 0.8, 1.3), new THREE.MeshStandardMaterial({ map: ladrillo, roughness: 0.9 }), -3, 0.4);
  malla(new THREE.CylinderGeometry(0.72, 0.72, 2.6, 40), mCobre, -3, 1.55).rotation.z = Math.PI / 2;
  for (const s of [-1, 1]) {
    malla(new THREE.SphereGeometry(0.72, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mCobre, -3 + s * 1.3, 1.55).rotation.z = -s * Math.PI / 2;
  }
  for (let i = -1; i <= 1; i++) malla(new THREE.TorusGeometry(0.73, 0.04, 8, 40), mAcero, -3 + i * 0.85, 1.55).rotation.y = Math.PI / 2;
  malla(new THREE.CylinderGeometry(0.16, 0.2, 0.9, 16), mHierro, -3.8, 2.5);
  malla(new THREE.CylinderGeometry(0.1, 0.1, 2.2, 12), mAcero, -1.9, 2.0).rotation.z = Math.PI / 2;
  malla(new THREE.CylinderGeometry(0.1, 0.1, 0.7, 12), mAcero, -0.9, 1.7);

  // Puerta del hogar y llamas
  const puerta = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.5), new THREE.MeshBasicMaterial({ color: 0x120805 }));
  puerta.position.set(-3, 0.35, 0.66);
  scene.add(puerta);
  const llamas: Mesh[] = [];
  const mLlama = new THREE.MeshBasicMaterial({ color: 0xff8a1f, transparent: true, opacity: 0.9 });
  for (let i = 0; i < 6; i++) {
    const l = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 12), mLlama);
    l.position.set(-3.45 + i * 0.18, 0.5, 0.7);
    scene.add(l);
    llamas.push(l);
  }

  // Cilindro, pistón, biela y volante (plano z = 0, eje a la altura cy)
  const cy = 1.55;
  malla(new THREE.CylinderGeometry(0.5, 0.5, 1.7, 32), mAcero, -0.15, cy).rotation.z = Math.PI / 2;
  malla(new THREE.CylinderGeometry(0.58, 0.58, 0.1, 32), mHierro, -1.0, cy).rotation.z = Math.PI / 2;
  malla(new THREE.CylinderGeometry(0.58, 0.58, 0.1, 32), mHierro, 0.7, cy).rotation.z = Math.PI / 2;
  malla(new THREE.BoxGeometry(2.6, 0.12, 0.5), mHierro, 1.5, cy - 0.35);
  const cx = 3.2, r = 0.45, L = 2.0;
  const volante = new THREE.Group();
  volante.position.set(cx, cy, 0.1);
  scene.add(volante);
  const llanta = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.09, 16, 48), mHierro);
  llanta.castShadow = true;
  volante.add(llanta);
  for (let i = 0; i < 6; i++) {
    const rad = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.95, 8), mHierro);
    rad.position.set(Math.cos((i * Math.PI) / 3) * 0.47, Math.sin((i * Math.PI) / 3) * 0.47, 0);
    rad.rotation.z = (i * Math.PI) / 3 - Math.PI / 2;
    volante.add(rad);
  }
  const buje = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 16), mAcero);
  buje.rotation.x = Math.PI / 2;
  volante.add(buje);
  const marca = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshStandardMaterial({ color: paleta.azul, emissive: paleta.azul, emissiveIntensity: 0.4 }));
  marca.position.set(0.95, 0, 0.1);
  volante.add(marca);
  const biela = malla(new THREE.BoxGeometry(1, 0.09, 0.08), mAcero, 0, cy, 0.3);
  const varilla = malla(new THREE.CylinderGeometry(0.05, 0.05, 0.9, 12), mAcero, 0, cy, 0);
  varilla.rotation.z = Math.PI / 2;
  const piston = malla(new THREE.CylinderGeometry(0.46, 0.46, 0.18, 32), mHierro, 0, cy);
  piston.rotation.z = Math.PI / 2;

  // Vapor saliendo por el escape
  const puffs: Mesh[] = [];
  for (let i = 0; i < 14; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, roughness: 1 }));
    scene.add(p);
    puffs.push(p);
  }

  // Flecha del calor (naranja) y etiquetas
  const aQ = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-3.3, 0.02, 1.35), 0.9, new THREE.Color(paleta.naranja).getHex(), 0.3, 0.2);
  scene.add(aQ);
  const eQ = etiqueta('Q: calor que entra', paleta.naranja, 1.3);
  eQ.position.set(-4.6, 0.3, 1.5);
  scene.add(eQ);
  const eW = etiqueta('W = ?  (trabajo)', paleta.azul, 1.3);
  eW.position.set(cx, 3.1, 0);
  scene.add(eW);
  const eV = etiqueta('vapor', '#ffffff', 0.8);
  eV.position.set(-1.9, 2.55, 0);
  scene.add(eV);

  return {
    update(t) {
      const th = t * 2.2;
      const px = cx + r * Math.cos(th);
      const py = cy + r * Math.sin(th);
      volante.rotation.z = th;
      const xc = px - Math.sqrt(L * L - (r * Math.sin(th)) ** 2);
      biela.position.set((xc + px) / 2, (cy + py) / 2, 0.3);
      biela.scale.x = Math.hypot(px - xc, py - cy);
      biela.rotation.z = Math.atan2(py - cy, px - xc);
      varilla.position.x = xc - 0.45;
      piston.position.x = xc - 0.9;
      for (const [i, l] of llamas.entries()) {
        const f = 1 + 0.35 * Math.sin(t * 11 + i * 1.7) + 0.2 * Math.sin(t * 17 + i);
        l.scale.set(1, f, 1);
        l.position.y = 0.45 + 0.21 * f;
      }
      luzFuego.intensity = 5.5 + Math.sin(t * 13) * 1.2;
      aQ.scale.setScalar(1 + 0.08 * Math.sin(t * 5));
      for (const [i, p] of puffs.entries()) {
        const u = (t * 0.35 + i / puffs.length) % 1;
        p.position.set(-3.8 + u * 0.5, 3.0 + u * 1.7, 0);
        p.scale.setScalar(0.5 + u * 1.6);
        (p.material as MeshStandardMaterial).opacity = 0.55 * (1 - u);
      }
    },
  };
};
export default escena;
