import type { CanvasTexture, Mesh, MeshStandardMaterial } from 'three';
import type { FabricaEscena } from '../lib/escena3d';

// Alambre de mercurio enfriándose dentro de un criostato con helio líquido, conectado a un óhmetro.
const escena: FabricaEscena = ({ THREE, scene, camera, controls, paleta, textura, etiqueta }) => {
  camera.position.set(1.5, 3.8, 11);
  controls.target.set(0.4, 2.3, 0);
  controls.minDistance = 5;
  controls.maxDistance = 15;
  controls.maxPolarAngle = Math.PI * 0.49;

  scene.add(new THREE.HemisphereLight(0xdfeaff, 0x334455, 0.6));
  const sol = new THREE.DirectionalLight(0xffffff, 2.2);
  sol.position.set(4, 9, 6);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 7, bottom: -5 });
  sol.shadow.radius = 4;
  scene.add(sol);
  const luzHe = new THREE.PointLight(0x5ab4ff, 5, 5);
  luzHe.position.set(0, 1.6, 0.5);
  scene.add(luzHe);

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

  const mAcero = new THREE.MeshStandardMaterial({ color: 0xb8bec8, metalness: 0.95, roughness: 0.28 });
  const mNegro = new THREE.MeshStandardMaterial({ color: 0x2b2f36, metalness: 0.5, roughness: 0.5 });

  // Criostato: vaso de vidrio, helio líquido, tapa y base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.9, 0.3, 48), mNegro);
  base.position.y = 0.15;
  base.castShadow = true;
  base.receiveShadow = true;
  scene.add(base);
  const vidrio = new THREE.Mesh(
    new THREE.CylinderGeometry(1.55, 1.55, 4.0, 48, 1, true),
    new THREE.MeshPhysicalMaterial({ color: 0xdfefff, roughness: 0.05, transparent: true, opacity: 0.22, side: THREE.DoubleSide, clearcoat: 1 }),
  );
  vidrio.position.y = 2.3;
  scene.add(vidrio);
  const helio = new THREE.Mesh(new THREE.CylinderGeometry(1.48, 1.48, 2.5, 48), new THREE.MeshStandardMaterial({ color: 0x2f8ff0, emissive: 0x1d6fc4, emissiveIntensity: 0.6, transparent: true, opacity: 0.75, roughness: 0.15 }));
  helio.position.y = 1.55;
  scene.add(helio);
  const tapa = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 0.2, 48), mNegro);
  tapa.position.y = 4.4;
  tapa.castShadow = true;
  scene.add(tapa);

  // Alambre de mercurio en hélice, colgado de la tapa
  const pts: import('three').Vector3[] = [];
  const vueltas = 6;
  for (let i = 0; i <= 160; i++) {
    const u = i / 160;
    pts.push(new THREE.Vector3(Math.cos(u * vueltas * 2 * Math.PI) * 0.6, 3.6 - u * 1.9, Math.sin(u * vueltas * 2 * Math.PI) * 0.6));
  }
  const mHg = new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 1, roughness: 0.18, emissive: 0x2a7bd0, emissiveIntensity: 0 });
  const alambre = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.05, 10), mHg);
  alambre.castShadow = true;
  scene.add(alambre);
  const varilla = (x: number, y0: number, y1: number) => {
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, y1 - y0, 8), mAcero);
    v.position.set(x, (y0 + y1) / 2, 0);
    v.castShadow = true;
    scene.add(v);
  };
  varilla(0.6, 3.6, 4.5);
  varilla(0.85, 1.7, 4.5);
  const puente = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.25, 8), mAcero);
  puente.rotation.z = Math.PI / 2;
  puente.position.set(0.725, 1.7, 0);
  scene.add(puente);

  // Cables al óhmetro
  const ox = 3.6;
  const cable = (x0: number, z: number, color: number) => {
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(x0, 4.5, 0), new THREE.Vector3(1.5, 5.0, z), new THREE.Vector3(2.8, 3.5, z), new THREE.Vector3(ox - 0.8, 1.3, z * 0.6)]);
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.035, 8), new THREE.MeshStandardMaterial({ color, roughness: 0.6 }));
    m.castShadow = true;
    scene.add(m);
  };
  cable(0.6, 0.25, 0xd63b3b);
  cable(0.85, -0.25, 0x222222);
  const caja = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.5, 1.1), new THREE.MeshStandardMaterial({ color: 0x2d3340, roughness: 0.5, metalness: 0.3 }));
  caja.position.set(ox, 0.75, 0);
  caja.castShadow = true;
  scene.add(caja);
  const lcd = textura(256, 128, (g, w, h) => {
    g.fillStyle = '#c8e6b0';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#1b2a14';
    g.font = '700 70px ui-monospace, monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('R = ?', w / 2, h / 2);
  });
  const pant = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.75), new THREE.MeshStandardMaterial({ map: lcd, roughness: 0.3, emissive: 0x335522, emissiveIntensity: 0.25 }));
  pant.position.set(ox, 0.95, 0.56);
  scene.add(pant);

  // Vapor frío que se derrama por arriba
  const niebla: Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshStandardMaterial({ color: 0xdff2ff, transparent: true, opacity: 0.3, roughness: 1 }));
    scene.add(p);
    niebla.push(p);
  }

  // Termómetro dinámico
  const cv = document.createElement('canvas');
  cv.width = 640;
  cv.height = 160;
  const g2 = cv.getContext('2d')!;
  const tx: CanvasTexture = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  const lectura = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: false, transparent: true }));
  lectura.scale.set(3.2, 0.8, 1);
  lectura.position.set(-3.0, 4.0, 0);
  lectura.renderOrder = 10;
  scene.add(lectura);
  let previo = '';
  const escribe = (s: string, color: string) => {
    if (s === previo) return;
    previo = s;
    g2.clearRect(0, 0, 640, 160);
    g2.font = '700 76px system-ui, sans-serif';
    g2.textAlign = 'center';
    g2.textBaseline = 'middle';
    g2.lineWidth = 12;
    g2.strokeStyle = 'rgba(0,0,0,.6)';
    g2.strokeText(s, 320, 80);
    g2.fillStyle = color;
    g2.fillText(s, 320, 80);
    tx.needsUpdate = true;
  };
  const e1 = etiqueta('alambre de Hg', '#ffffff', 1.3);
  e1.position.set(-2.6, 3.1, 0.5);
  const e2 = etiqueta('helio líquido', '#8fd0ff', 1.1);
  e2.position.set(0, 0.45, 1.8);
  const e3 = etiqueta('óhmetro', '#ffffff', 1.0);
  e3.position.set(ox, 1.9, 0);
  scene.add(e1, e2, e3);

  const dur = 14;
  return {
    update(t) {
      const u = Math.min(1, (t % (dur + 3)) / dur);
      const T = 2 + 298 * Math.exp(-6 * u);
      const frio = Math.min(1, Math.max(0, (300 - T) / 298));
      escribe(`T = ${T.toFixed(T < 20 ? 2 : 0)} K`, new THREE.Color().setHSL(0.6 - 0.55 * (1 - frio), 0.9, 0.7).getStyle());
      (alambre.material as MeshStandardMaterial).emissiveIntensity = 0.35 * frio;
      luzHe.intensity = 4.6 + Math.sin(t * 3) * 0.6;
      for (const [i, p] of niebla.entries()) {
        const f = (t * 0.25 + i / niebla.length) % 1;
        const a = i * 2.4;
        p.position.set(Math.cos(a) * (1.1 + f * 0.9), 4.55, Math.sin(a) * (1.1 + f * 0.9));
        p.position.y = 4.55 + f * 0.9;
        p.scale.setScalar(0.6 + f);
        (p.material as MeshStandardMaterial).opacity = 0.3 * (1 - f);
      }
    },
    dispose() {
      tx.dispose();
    },
  };
};
export default escena;
