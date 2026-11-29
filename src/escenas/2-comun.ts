import type { Ctx, FabricaEscena } from '../lib/escena3d';

// Utilidades compartidas por las escenas de la Unidad 2 (no es una escena: no se usa con escena="…").
export default (() => undefined) as FabricaEscena;

/** Luz de cielo + sol con sombra suave (shadow map 1024). */
export function luces({ THREE, scene }: Ctx, alcance = 6, pos: [number, number, number] = [5, 9, 4]) {
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 0.55));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2);
  sol.position.set(...pos);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -alcance, right: alcance, top: alcance, bottom: -alcance, far: 40 });
  sol.shadow.radius = 4;
  sol.shadow.bias = -0.0004;
  scene.add(sol);
}

/** Suelo circular con cuadrícula procedural. */
export function suelo({ THREE, scene, textura }: Ctx, radio = 9, color = '#4a5f78', rep = 4) {
  const tx = textura(512, 512, (g, w, h) => {
    g.fillStyle = color;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.16)';
    g.lineWidth = 3;
    for (let i = 0; i <= 8; i++) {
      g.beginPath(); g.moveTo((i * w) / 8, 0); g.lineTo((i * w) / 8, h); g.stroke();
      g.beginPath(); g.moveTo(0, (i * h) / 8); g.lineTo(w, (i * h) / 8); g.stroke();
    }
  });
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.repeat.set(rep, rep);
  const m = new THREE.Mesh(new THREE.CircleGeometry(radio, 64), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85 }));
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  scene.add(m);
  return m;
}

/** Cilindro entre dos puntos (cable, varilla). */
export function tubo({ THREE, scene }: Ctx, a: [number, number, number], b: [number, number, number], r: number, mat: import('three').Material) {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, va.distanceTo(vb), 12), mat);
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  m.castShadow = true;
  scene.add(m);
  return m;
}
