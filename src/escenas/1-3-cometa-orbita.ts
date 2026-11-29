import type { FabricaEscena } from '../lib/escena3d';

// Cometa en una órbita muy alargada (e = 0.88, parecida a la del Halley, e = 0.97, pero más fácil de ver).
// La velocidad se dibuja con flecha de longitud constante: sólo indica la dirección, no la rapidez.
// Tamaños del Sol y del cometa muy exagerados.
const escena: FabricaEscena = ({ THREE, scene, camera, controls, paleta, textura, etiqueta }) => {
  camera.position.set(-5, 12, 9);
  controls.target.set(-5.2, 0, 0);
  controls.minDistance = 8;
  controls.maxDistance = 34;
  controls.maxPolarAngle = Math.PI * 0.49;

  const n = 900;
  const pe = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = Math.random() * 2 - 1;
    const f = Math.random() * 2 * Math.PI;
    const s = Math.sqrt(1 - u * u);
    pe.set([95 * s * Math.cos(f), 95 * u, 95 * s * Math.sin(f)], i * 3);
  }
  const gEst = new THREE.BufferGeometry();
  gEst.setAttribute('position', new THREE.BufferAttribute(pe, 3));
  scene.add(new THREE.Points(gEst, new THREE.PointsMaterial({ color: 0xffffff, size: 0.35, sizeAttenuation: false })));
  scene.background = new THREE.Color(0x070b18);

  scene.add(new THREE.AmbientLight(0x6070a0, 0.4));
  scene.add(new THREE.PointLight(0xfff1d6, 5, 0, 0));

  scene.add(new THREE.Mesh(new THREE.SphereGeometry(0.6, 48, 32), new THREE.MeshBasicMaterial({ color: 0xffc23d })));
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
  halo.scale.set(4.5, 4.5, 1);
  scene.add(halo);
  const letraS = etiqueta('Sol', '#ffd27a', 1.8);
  letraS.position.set(0, 1.5, 0);
  scene.add(letraS);

  const a = 7;
  const e = 0.88;
  const b = a * Math.sqrt(1 - e * e);
  const pts: InstanceType<typeof THREE.Vector3>[] = [];
  for (let i = 0; i <= 360; i++) {
    const E = (i / 360) * 2 * Math.PI;
    pts.push(new THREE.Vector3(a * (Math.cos(E) - e), 0, b * Math.sin(E)));
  }
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x9db4ff, transparent: true, opacity: 0.5 })));

  // Núcleo irregular
  const nucleoG = new THREE.IcosahedronGeometry(0.4, 3);
  const p = nucleoG.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + 0.22 * Math.sin(v.x * 17) * Math.cos(v.y * 13 + v.z * 9);
    p.setXYZ(i, v.x * k * 1.25, v.y * k, v.z * k);
  }
  nucleoG.computeVertexNormals();
  const rugosa = textura(256, 256, (g, w, h) => {
    g.fillStyle = '#6b655e';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '20,18,16' : '190,185,175'},.3)`;
      g.fillRect(Math.random() * w, Math.random() * h, 5, 5);
    }
  });
  const nucleo = new THREE.Mesh(nucleoG, new THREE.MeshStandardMaterial({ map: rugosa, roughness: 0.95 }));
  const comaTex = textura(128, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(160,210,255,0)');
    gr.addColorStop(1, 'rgba(200,230,255,.75)');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  const mkCola = (rad: number, color: number) => {
    const m = new THREE.Mesh(
      new THREE.ConeGeometry(rad, 1, 32, 1, true),
      new THREE.MeshBasicMaterial({ map: comaTex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    );
    m.position.y = 0.5;
    return m;
  };
  const cola = new THREE.Group();
  cola.add(mkCola(0.45, 0x9ed0ff), mkCola(0.8, 0xfff0d0));
  const cometa = new THREE.Group();
  cometa.add(nucleo, cola);
  scene.add(cometa);
  const letraC = etiqueta('Cometa', '#ffffff', 1.8);
  scene.add(letraC);

  const aV = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 2.0, new THREE.Color(paleta.azul).getHex(), 0.45, 0.28);
  scene.add(aV);
  const letraV = etiqueta('v', paleta.azul, 2.2);
  scene.add(letraV);

  const P = 22;
  const dir = new THREE.Vector3();
  const lejos = new THREE.Vector3();
  const arriba = new THREE.Vector3(0, 1, 0);
  return {
    update(t) {
      const M = 4.2 + (2 * Math.PI * t) / P;
      let E = M;
      for (let i = 0; i < 10; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      const x = a * (Math.cos(E) - e);
      const z = b * Math.sin(E);
      const r = a * (1 - e * Math.cos(E));
      cometa.position.set(x, 0, z);
      nucleo.rotation.y = t * 1.5;
      lejos.set(x, 0, z).normalize(); // la cola apunta lejos del Sol
      cola.quaternion.setFromUnitVectors(arriba, lejos);
      cola.scale.set(1, Math.min(7, 1.3 + 8 / r), 1);
      dir.set(-a * Math.sin(E), 0, b * Math.cos(E)).normalize();
      aV.position.set(x, 0, z);
      aV.setDirection(dir);
      letraV.position.set(x, 0, z).addScaledVector(dir, 2.7);
      letraC.position.set(x, 1.3, z);
    },
    dispose() {
      gEst.dispose();
    },
  };
};
export default escena;
