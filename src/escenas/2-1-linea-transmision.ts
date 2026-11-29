import type { FabricaEscena } from '../lib/escena3d';
import { luces, suelo } from '../lib/escenas-2-comun';

// Planta generadora -> transformador elevador -> línea de torres -> ciudad (estado: 40 000 V).
const escena: FabricaEscena = (c) => {
  const { THREE, scene, camera, controls, paleta, textura, etiqueta } = c;
  camera.position.set(1.5, 4, 18);
  controls.target.set(1.8, 2.4, 0);
  controls.minDistance = 7;
  controls.maxDistance = 26;
  controls.maxPolarAngle = Math.PI * 0.48;
  luces(c, 14, [6, 12, 8]);
  suelo(c, 20, '#5b7048', 8);

  const acero = new THREE.MeshStandardMaterial({ color: 0x9aa4ae, roughness: 0.45, metalness: 0.85 });
  const concreto = new THREE.MeshStandardMaterial({ color: 0xc9c5bd, roughness: 0.9 });
  const sombra = <T extends import('three').Object3D>(o: T) => {
    o.traverse((m) => { m.castShadow = true; m.receiveShadow = true; });
    scene.add(o);
    return o;
  };
  const caja = (w: number, h: number, d: number, mat: import('three').Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    return m;
  };

  // Planta: nave, torre de enfriamiento (lathe) y chimenea
  const planta = new THREE.Group();
  planta.add(caja(3, 1.4, 1.8, concreto, -8, 0.7, 0));
  planta.add(caja(3.2, 0.12, 2, new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.6, metalness: 0.4 }), -8, 1.46, 0));
  const torre = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0.9, 0), new THREE.Vector2(0.75, 0.6), new THREE.Vector2(0.55, 1.5), new THREE.Vector2(0.6, 2.3), new THREE.Vector2(0.75, 3)], 28), new THREE.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 0.85, side: THREE.DoubleSide }));
  torre.position.set(-9.8, 0, -1.4);
  planta.add(torre);
  planta.add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, 3.2, 16), new THREE.MeshStandardMaterial({ color: 0xb04a3a, roughness: 0.8 })).translateX(-6.7).translateY(1.6).translateZ(-0.8));
  sombra(planta);

  // Transformador elevador
  const tr = new THREE.Group();
  tr.add(caja(1.3, 1.0, 1.0, new THREE.MeshStandardMaterial({ color: 0x3e7d4f, roughness: 0.5, metalness: 0.5 }), 0, 0.65, 0));
  for (let i = -3; i <= 3; i++) tr.add(caja(0.05, 0.8, 0.35, new THREE.MeshStandardMaterial({ color: 0x356a43, roughness: 0.5, metalness: 0.5 }), i * 0.19, 0.65, 0.62));
  for (let i = -1; i <= 1; i++) tr.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.55, 12), new THREE.MeshStandardMaterial({ color: 0xcfa07a, roughness: 0.3 })).translateX(i * 0.4).translateY(1.4));
  tr.position.set(-5, 0, 0);
  sombra(tr);

  // Torres y cables (3 fases)
  const xs = [-3, 0, 3, 6];
  const zFase = [-0.95, 0, 0.95];
  const altura = 3.4;
  xs.forEach((x) => {
    const torreP = new THREE.Group();
    torreP.add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.32, altura, 4, 1, true).rotateY(Math.PI / 4), acero).translateY(altura / 2));
    torreP.add(caja(0.12, 0.1, 2.3, acero, 0, altura - 0.15, 0));
    torreP.add(caja(0.1, 0.1, 1.6, acero, 0, altura - 0.9, 0));
    zFase.forEach((z) => torreP.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 8), new THREE.MeshStandardMaterial({ color: 0xcfd8dc, roughness: 0.25 })).translateY(altura - 0.32).translateZ(z)));
    torreP.position.x = x;
    sombra(torreP);
  });
  const x0 = -5, x1 = 10;
  const yCable = (x: number) => {
    // catenaria aproximada: pandeo entre torres consecutivas
    const pts = [x0, ...xs, x1];
    for (let i = 0; i < pts.length - 1; i++) {
      if (x >= pts[i] && x <= pts[i + 1]) {
        const u = (x - pts[i]) / (pts[i + 1] - pts[i]);
        const apoyo = (v: number) => (v === x0 ? 1.3 : v === x1 ? 1.2 : altura - 0.55);
        return apoyo(pts[i]) * (1 - u) + apoyo(pts[i + 1]) * u - 4 * 0.25 * u * (1 - u);
      }
    }
    return 3;
  };
  const matCable = new THREE.MeshStandardMaterial({ color: 0xb87333, roughness: 0.3, metalness: 1, emissive: 0xff6a00, emissiveIntensity: 0.3 });
  zFase.forEach((z) => {
    const pts: import('three').Vector3[] = [];
    for (let x = x0; x <= x1; x += 0.25) pts.push(new THREE.Vector3(x, yCable(x), z));
    const tubo = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.045, 8), matCable);
    tubo.castShadow = true;
    scene.add(tubo);
  });

  // Ciudad
  const fachada = textura(128, 256, (g, w, h) => {
    g.fillStyle = '#39424f';
    g.fillRect(0, 0, w, h);
    for (let yy = 12; yy < h - 8; yy += 24)
      for (let xx = 10; xx < w - 10; xx += 24) {
        g.fillStyle = Math.sin(xx * 12.9 + yy * 7.3) > -0.2 ? '#ffd966' : '#2a313b';
        g.fillRect(xx, yy, 12, 14);
      }
  });
  const matEdif = new THREE.MeshStandardMaterial({ map: fachada, emissiveMap: fachada, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.6 });
  const ciudad = new THREE.Group();
  [[0, 0, 1.1, 3.2], [1.4, 0.5, 0.9, 2.2], [1.2, -1.3, 1.2, 1.6], [2.8, -0.3, 1.0, 2.8], [3.0, 1.3, 0.9, 1.4], [-0.3, 1.6, 0.9, 1.9]].forEach(([dx, dz, a, h]) => ciudad.add(caja(a, h, a, matEdif, dx, h / 2, dz)));
  ciudad.position.set(10.8, 0, 0);
  sombra(ciudad);

  // Cargas en movimiento y calor perdido
  const cargas: { m: import('three').Mesh; x: number; z: number }[] = [];
  zFase.forEach((z) => {
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffc400, emissiveIntensity: 0.9 }));
      scene.add(m);
      cargas.push({ m, x: x0 + (i / 14) * (x1 - x0), z });
    }
  });
  const NC = 70;
  const calor = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xff7a1a, size: 0.14, transparent: true, opacity: 0.75, depthWrite: false }));
  const pos = new Float32Array(NC * 3);
  const sem = Array.from({ length: NC }, (_, i) => ({ x: x0 + ((i * 0.6180339) % 1) * (x1 - x0), z: zFase[i % 3], f: (i * 0.37) % 1 }));
  calor.geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  calor.frustumCulled = false;
  scene.add(calor);
  const vapor = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xffffff, size: 0.35, transparent: true, opacity: 0.45, depthWrite: false }));
  const pv = new Float32Array(30 * 3);
  vapor.geometry.setAttribute('position', new THREE.BufferAttribute(pv, 3));
  vapor.frustumCulled = false;
  scene.add(vapor);

  const rot = (txt: string, col: string, x: number, y: number, z: number, e = 0.9) => {
    const s = etiqueta(txt, col, e);
    s.position.set(x, y, z);
    scene.add(s);
  };
  rot('planta', '#ffffff', -6.9, 4.7, 0, 2.6);
  rot('transformador', paleta.verde, -4.6, 2.5, 0, 2.6);
  rot('línea de cobre', '#ffd8a8', 1.5, 4.4, 0, 2.6);
  rot('40 000 V', '#ffffff', 1.5, 5.4, 0, 2.8);
  rot('ciudad', '#ffffff', 10.2, 5.0, 0, 2.6);
  rot('calor perdido', '#ff922b', 1.5, 0.7, 1.8, 2.6);
  rot('¿y con 400 000 V?', '#74c0fc', 1.5, 6.4, 0, 2.8);

  return {
    update(t, dt) {
      matCable.emissiveIntensity = 0.3 + 0.12 * Math.sin(t * 3);
      cargas.forEach((o) => {
        o.x += dt * 1.6;
        if (o.x > x1) o.x = x0;
        o.m.position.set(o.x, yCable(o.x), o.z);
      });
      sem.forEach((s, i) => {
        s.f = (s.f + dt * 0.5) % 1;
        pos[i * 3] = s.x + Math.sin(s.f * 6 + i) * 0.08;
        pos[i * 3 + 1] = yCable(s.x) + s.f * 0.7;
        pos[i * 3 + 2] = s.z;
      });
      calor.geometry.attributes.position.needsUpdate = true;
      for (let i = 0; i < 30; i++) {
        const f = (t * 0.25 + i / 30) % 1;
        pv[i * 3] = -9.8 + Math.sin(i * 2.1) * 0.25 + f * 0.6;
        pv[i * 3 + 1] = 3.1 + f * 1.8;
        pv[i * 3 + 2] = -1.4 + Math.cos(i * 1.7) * 0.25;
      }
      vapor.geometry.attributes.position.needsUpdate = true;
    },
    dispose() {
      calor.geometry.dispose();
      vapor.geometry.dispose();
      fachada.dispose();
    },
  };
};
export default escena;
