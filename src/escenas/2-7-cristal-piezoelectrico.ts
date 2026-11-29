import type { CanvasTexture } from 'three';
import type { FabricaEscena } from '../lib/escena3d';

// Cristal piezoeléctrico entre dos electrodos, conectado a un voltímetro. Se aprieta, se sostiene y se suelta.
const escena: FabricaEscena = ({ THREE, scene, camera, controls, paleta, textura, etiqueta }) => {
  camera.position.set(2.5, 3.6, 7.5);
  controls.target.set(0, 1.5, 0);
  controls.minDistance = 4;
  controls.maxDistance = 14;
  controls.maxPolarAngle = Math.PI * 0.49;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 0.6));
  const sol = new THREE.DirectionalLight(0xffffff, 2.3);
  sol.position.set(4, 9, 5);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6 });
  sol.shadow.radius = 4;
  scene.add(sol);

  const mesa = textura(512, 512, (g, w, h) => {
    g.fillStyle = '#8a6a48';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      g.strokeStyle = `rgba(60,35,15,${0.08 + Math.random() * 0.15})`;
      g.lineWidth = 1 + Math.random() * 2;
      const y = Math.random() * h;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 6, w * 0.7, y - 6, w, y); g.stroke();
    }
  });
  mesa.wrapS = mesa.wrapT = THREE.RepeatWrapping;
  mesa.repeat.set(3, 2);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(18, 10), new THREE.MeshStandardMaterial({ map: mesa, roughness: 0.6 }));
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  scene.add(suelo);

  const mCobre = new THREE.MeshStandardMaterial({ color: 0xc27a3a, metalness: 0.95, roughness: 0.25 });
  const mAcero = new THREE.MeshStandardMaterial({ color: 0xb8bec8, metalness: 0.95, roughness: 0.3 });
  const mCristal = new THREE.MeshPhysicalMaterial({ color: 0xcfe7ff, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.72, clearcoat: 1, clearcoatRoughness: 0.05, ior: 1.55 });

  const yBase = 0.55;
  const H = 1.4; // altura del cristal en reposo
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.5, 48), mAcero);
  base.position.set(0, 0.25, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  scene.add(base);
  const placaInf = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.1, 6), mCobre);
  placaInf.position.set(0, yBase, 0);
  placaInf.castShadow = true;
  scene.add(placaInf);
  const cristal = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, H, 6), mCristal);
  cristal.castShadow = true;
  scene.add(cristal);
  const placaSup = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.1, 6), mCobre);
  placaSup.castShadow = true;
  scene.add(placaSup);
  const dedo = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.9, 8, 20), new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.6 }));
  dedo.castShadow = true;
  scene.add(dedo);

  // Cables del cristal al voltímetro
  const vx = 3.4;
  const cable = (desde: [number, number, number], hasta: [number, number, number], alto: number, color: number) => {
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(...desde),
      new THREE.Vector3(desde[0] + 0.5, desde[1] + alto * 0.2, desde[2] + 0.2),
      new THREE.Vector3((desde[0] + hasta[0]) / 2, alto, desde[2] + 0.8),
      new THREE.Vector3(hasta[0] - 0.3, hasta[1] + 0.4, hasta[2] + 0.3),
      new THREE.Vector3(...hasta),
    ]);
    const m = new THREE.Mesh(new THREE.TubeGeometry(curva, 40, 0.035, 8), new THREE.MeshStandardMaterial({ color, roughness: 0.6 }));
    m.castShadow = true;
    scene.add(m);
  };
  cable([0.9, yBase, 0.2], [vx - 0.5, 0.7, 0.45], 0.9, 0xd63b3b);
  cable([0.55, yBase + H + 0.1, 0.6], [vx - 0.5, 1.0, 0.45], 3.0, 0x222222);

  // Voltímetro: caja con carátula sin aguja, porque la pregunta es qué marcará
  const caja = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.3, 1.0), new THREE.MeshStandardMaterial({ color: 0x2d3340, roughness: 0.5, metalness: 0.3 }));
  caja.position.set(vx + 0.4, 0.65, 0);
  caja.castShadow = true;
  scene.add(caja);
  const caratula = textura(256, 160, (g, w, h) => {
    g.fillStyle = '#eef3e6';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#222';
    g.fillStyle = '#222';
    g.lineWidth = 3;
    g.beginPath(); g.arc(w / 2, h * 0.95, h * 0.78, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
    for (let i = 0; i <= 8; i++) {
      const a = Math.PI * (1.2 + (0.6 * i) / 8);
      g.beginPath();
      g.moveTo(w / 2 + Math.cos(a) * h * 0.78, h * 0.95 + Math.sin(a) * h * 0.78);
      g.lineTo(w / 2 + Math.cos(a) * h * 0.66, h * 0.95 + Math.sin(a) * h * 0.66);
      g.stroke();
    }
    g.font = '700 54px system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillText('V  ?', w / 2, h * 0.6);
  });
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.88), new THREE.MeshStandardMaterial({ map: caratula, roughness: 0.3 }));
  pantalla.position.set(vx + 0.4, 0.75, 0.51);
  scene.add(pantalla);

  // Fuerza (naranja) y etiquetas
  const aF = new THREE.ArrowHelper(new THREE.Vector3(0, -1, 0), new THREE.Vector3(), 1.2, new THREE.Color(paleta.naranja).getHex(), 0.35, 0.22);
  scene.add(aF);
  const eF = etiqueta('F: fuerza', paleta.naranja, 1.0);
  scene.add(eF);
  const eC = etiqueta('cristal piezoeléctrico', '#ffffff', 1.3);
  eC.position.set(-2.1, 1.3, 0.5);
  scene.add(eC);
  const eV = etiqueta('voltímetro', '#ffffff', 1.0);
  eV.position.set(vx + 0.4, 1.7, 0);
  scene.add(eV);

  // Rótulo dinámico del estado
  const cv = document.createElement('canvas');
  cv.width = 640;
  cv.height = 128;
  const g2 = cv.getContext('2d')!;
  const tx: CanvasTexture = new THREE.CanvasTexture(cv);
  tx.colorSpace = THREE.SRGBColorSpace;
  const estado = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: false, transparent: true }));
  estado.scale.set(3.6, 0.72, 1);
  estado.position.set(0, 4.7, 0);
  estado.renderOrder = 10;
  scene.add(estado);
  let previo = '';
  const rotula = (s: string) => {
    if (s === previo) return;
    previo = s;
    g2.clearRect(0, 0, 640, 128);
    g2.font = '600 54px system-ui, sans-serif';
    g2.textAlign = 'center';
    g2.textBaseline = 'middle';
    g2.lineWidth = 10;
    g2.strokeStyle = 'rgba(0,0,0,.55)';
    g2.strokeText(s, 320, 64);
    g2.fillStyle = '#ffffff';
    g2.fillText(s, 320, 64);
    tx.needsUpdate = true;
  };

  const suave = (u: number) => u * u * (3 - 2 * u);
  return {
    update(t) {
      const c = t % 10;
      // 0-1.5 reposo, 1.5-2.5 apretando, 2.5-8 sostenido, 8-9 soltando, 9-10 reposo
      let p = 0;
      if (c >= 1.5 && c < 2.5) p = suave(c - 1.5);
      else if (c >= 2.5 && c < 8) p = 1;
      else if (c >= 8 && c < 9) p = 1 - suave(c - 8);
      rotula(c < 1.5 ? 'sin fuerza' : c < 2.5 ? 'apretando…' : c < 8 ? `apretado y sostenido: ${(c - 2.5).toFixed(1)} s` : c < 9 ? 'soltando…' : 'sin fuerza');
      const h = H * (1 - 0.1 * p); // deformación exagerada (real: millonésimas)
      cristal.scale.y = h / H;
      cristal.position.y = yBase + 0.05 + h / 2;
      placaSup.position.y = yBase + 0.05 + h + 0.05;
      const ySup = placaSup.position.y + 0.05;
      dedo.position.y = ySup + 0.65 + 0.55 * (1 - p);
      const largo = 0.5 + 0.9 * p;
      aF.position.set(0, dedo.position.y + 1.0 + largo, 0);
      aF.setLength(largo, 0.35, 0.22);
      aF.visible = p > 0.02;
      eF.position.set(1.2, aF.position.y - 0.6, 0);
      eF.visible = p > 0.02;
    },
    dispose() {
      tx.dispose();
    },
  };
};
export default escena;
