import type { Mesh, Vector3 } from 'three';
import type { FabricaEscena } from '../lib/escena3d';

// Máquina entre un depósito caliente (600 K) y uno frío (300 K): entra Qc, sale W y se desecha Qf.
const escena: FabricaEscena = ({ THREE, scene, camera, controls, paleta, textura, etiqueta }) => {
  camera.position.set(0, 4.8, 11.8);
  controls.target.set(0, 1.9, 0);
  controls.minDistance = 6;
  controls.maxDistance = 22;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minAzimuthAngle = -Math.PI / 3;
  controls.maxAzimuthAngle = Math.PI / 3;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 0.6));
  const sol = new THREE.DirectionalLight(0xffffff, 2.0);
  sol.position.set(3, 9, 7);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 6, bottom: -6 });
  sol.shadow.radius = 4;
  scene.add(sol);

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
  piso.repeat.set(6, 3);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(24, 12), new THREE.MeshStandardMaterial({ map: piso, roughness: 0.85 }));
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  scene.add(suelo);

  // Depósitos con degradado de temperatura en la pared
  const degradado = (c1: string, c2: string) => {
    const tx = textura(64, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, c1);
      gr.addColorStop(1, c2);
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    });
    return tx;
  };
  const caja = (x: number, c1: string, c2: string, emi: number, colorEmi: number) => {
    const m = new THREE.MeshStandardMaterial({ map: degradado(c1, c2), roughness: 0.45, metalness: 0.2, emissive: colorEmi, emissiveIntensity: emi });
    const o = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.6, 2.6), m);
    o.position.set(x, 1.3, 0);
    o.castShadow = true;
    o.receiveShadow = true;
    scene.add(o);
    return m;
  };
  const mCal = caja(-4.6, '#ff9a3c', '#c0301a', 0.5, 0xff4a10);
  caja(4.6, '#bfe6ff', '#3f87c9', 0.1, 0x2a6fb0);
  const brasa = new THREE.PointLight(0xff6a20, 8, 7);
  brasa.position.set(-4.6, 1.6, 2.2);
  scene.add(brasa);

  // Máquina: carcasa y turbina giratoria
  const mAcero = new THREE.MeshStandardMaterial({ color: 0xb8bec8, metalness: 0.95, roughness: 0.28 });
  const mHierro = new THREE.MeshStandardMaterial({ color: 0x2b2f36, metalness: 0.7, roughness: 0.5 });
  const carcasa = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.2, 48), mAcero);
  carcasa.rotation.x = Math.PI / 2;
  carcasa.position.set(0, 1.5, 0);
  carcasa.castShadow = true;
  scene.add(carcasa);
  const zocalo = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.4, 1.6), mHierro);
  zocalo.position.set(0, 0.2, 0);
  zocalo.castShadow = true;
  scene.add(zocalo);
  const turbina = new THREE.Group();
  turbina.position.set(0, 1.5, 0.62);
  for (let i = 0; i < 8; i++) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.85, 0.05), mHierro);
    a.position.set(0, 0.5, 0);
    const g = new THREE.Group();
    g.add(a);
    g.rotation.z = (i * Math.PI) / 4;
    turbina.add(g);
  }
  scene.add(turbina);
  const cuboR = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 16), mAcero);
  cuboR.rotation.x = Math.PI / 2;
  cuboR.position.set(0, 1.5, 0.66);
  scene.add(cuboR);

  // Flujos de energía: partículas sobre cada flecha
  const hex = (c: string) => new THREE.Color(c).getHex();
  interface Flujo { a: Vector3; b: Vector3; ps: Mesh[] }
  const flujos: Flujo[] = [];
  const flujo = (a: Vector3, b: Vector3, color: string, grosor: number) => {
    const n = 7;
    const m = new THREE.MeshStandardMaterial({ color: hex(color), emissive: hex(color), emissiveIntensity: 0.6, roughness: 0.4 });
    const ps: Mesh[] = [];
    for (let i = 0; i < n; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(grosor, 14, 10), m);
      p.castShadow = true;
      scene.add(p);
      ps.push(p);
    }
    flujos.push({ a, b, ps });
    const dir = b.clone().sub(a);
    const punta = new THREE.ArrowHelper(dir.clone().normalize(), b.clone().addScaledVector(dir.normalize(), -0.45), 0.45, hex(color), 0.45, 0.28);
    scene.add(punta);
  };
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  flujo(V(-3.2, 1.5, 0.9), V(-1.2, 1.5, 0.9), paleta.naranja, 0.17); // Qc, grueso
  flujo(V(0, 2.7, 0.6), V(0, 4.3, 0.6), paleta.azul, 0.12); // W
  flujo(V(1.2, 1.1, 0.9), V(3.2, 1.1, 0.9), paleta.naranja, 0.12); // Qf

  const e1 = etiqueta('Tc = 600 K', paleta.naranja, 1.62);
  e1.position.set(-4.6, 3.3, 0);
  const e2 = etiqueta('Tf = 300 K', '#8fd0ff', 1.62);
  e2.position.set(4.6, 3.3, 0);
  const e3 = etiqueta('Qc: calor que entra', paleta.naranja, 1.49);
  e3.position.set(-2.2, 2.25, 0.9);
  const e4 = etiqueta('W: trabajo útil', paleta.azul, 1.49);
  e4.position.set(0, 4.75, 0.6);
  const e5 = etiqueta('Qf: calor desechado', paleta.naranja, 1.62);
  e5.position.set(2.2, 0.45, 0.9);
  const e6 = etiqueta('máquina', '#ffffff', 0.9);
  e6.position.set(0, 3.0, 0.6);
  scene.add(e1, e2, e3, e4, e5, e6);

  return {
    update(t) {
      turbina.rotation.z = -t * 2.5;
      mCal.emissiveIntensity = 0.45 + 0.1 * Math.sin(t * 4);
      brasa.intensity = 8 + Math.sin(t * 9) * 1.2;
      for (const f of flujos) {
        for (const [i, p] of f.ps.entries()) {
          const u = (t * 0.35 + i / f.ps.length) % 1;
          p.position.lerpVectors(f.a, f.b, u);
          p.scale.setScalar(Math.min(1, u * 8, (1 - u) * 8));
        }
      }
    },
  };
};
export default escena;
