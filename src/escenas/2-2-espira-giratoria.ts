import type { FabricaEscena } from '../lib/escena3d';
import { luces, suelo } from '../lib/escenas-2-comun';

// Espira girando con rapidez constante entre los polos de un imán (campo B uniforme hacia +x).
const escena: FabricaEscena = (c) => {
  const { THREE, scene, camera, controls, paleta, textura, etiqueta } = c;
  camera.position.set(0.8, 4.0, 8.6);
  controls.target.set(0, 1.5, 0);
  controls.minDistance = 4;
  controls.maxDistance = 14;
  controls.maxPolarAngle = Math.PI * 0.48;
  luces(c, 6);
  suelo(c, 9, '#4a5f78');

  const base = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.18, 3.2), new THREE.MeshStandardMaterial({ color: 0x343a40, roughness: 0.5, metalness: 0.5 }));
  base.position.y = 0.09;
  base.castShadow = base.receiveShadow = true;
  scene.add(base);

  const cara = (letra: string, color: string) =>
    new THREE.MeshStandardMaterial({
      map: textura(256, 256, (g, w, h) => {
        g.fillStyle = color; g.fillRect(0, 0, w, h);
        g.fillStyle = '#fff'; g.font = 'bold 150px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(letra, w / 2, h / 2 + 8);
      }),
      roughness: 0.35, metalness: 0.5,
    });
  const lisa = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.5 });
  const iman = (x: number, rojo: boolean) => {
    const col = rojo ? 0xd62828 : 0x1c6dd0;
    const mats = Array.from({ length: 6 }, () => lisa(col));
    mats[rojo ? 0 : 1] = cara(rojo ? 'N' : 'S', rojo ? '#d62828' : '#1c6dd0');
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.4, 2.2), mats);
    m.position.set(x, 1.5, 0);
    m.castShadow = m.receiveShadow = true;
    scene.add(m);
  };
  iman(-2.4, true);
  iman(2.4, false);

  // Líneas de campo uniforme de N a S
  [-0.9, 0, 0.9].forEach((y) => [-0.8, 0.8].forEach((z) => {
    const a = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1.85, 1.5 + y, z), 3.7, new THREE.Color(paleta.azul).getHex(), 0.3, 0.14);
    scene.add(a);
  }));

  // Eje, manivela y espira
  const acero = new THREE.MeshStandardMaterial({ color: 0xb8c0c8, roughness: 0.25, metalness: 1 });
  const cobre = new THREE.MeshStandardMaterial({ color: 0xc8743a, roughness: 0.28, metalness: 1 });
  const giro = new THREE.Group();
  giro.position.set(0, 0, 0);
  const eje = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.1, 16), acero);
  eje.position.y = 1.65;
  giro.add(eje);
  const W = 1.7, H = 2.0, cy = 1.5;
  const lado = (ax: number, ay: number, bx: number, by: number) => {
    const L = Math.hypot(bx - ax, by - ay);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, L, 12), cobre);
    m.position.set((ax + bx) / 2, (ay + by) / 2, 0);
    m.rotation.z = Math.atan2(by - ay, bx - ax) - Math.PI / 2;
    giro.add(m);
  };
  lado(-W / 2, cy - H / 2, W / 2, cy - H / 2);
  lado(-W / 2, cy + H / 2, W / 2, cy + H / 2);
  lado(-W / 2, cy - H / 2, -W / 2, cy + H / 2);
  lado(W / 2, cy - H / 2, W / 2, cy + H / 2);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), cobre);
    e.position.set((sx * W) / 2, cy + (sy * H) / 2, 0);
    giro.add(e);
  });
  const lamina = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ color: 0x74c0fc, transparent: true, opacity: 0.22, side: THREE.DoubleSide, roughness: 0.2, depthWrite: false }));
  lamina.position.y = cy;
  giro.add(lamina);
  const normal = new THREE.ArrowHelper(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, cy, 0), 1.1, new THREE.Color(paleta.verde).getHex(), 0.25, 0.14);
  giro.add(normal);
  const brazo = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.07, 0.07), acero);
  brazo.position.set(0.45, 3.2, 0);
  const perilla = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshStandardMaterial({ color: 0xf08c00, roughness: 0.4 }));
  perilla.position.set(0.9, 3.2, 0);
  giro.add(brazo, perilla);
  giro.traverse((m) => { if (m !== lamina) m.castShadow = true; });
  scene.add(giro);
  // soportes del eje
  [0.1, 3.3].forEach((yy) => {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 20), new THREE.MeshStandardMaterial({ color: 0x495057, roughness: 0.5, metalness: 0.6 }));
    s.position.y = yy + 0.0;
    if (yy > 1) s.position.y = 3.1;
    s.castShadow = true;
    scene.add(s);
  });

  const lbl = (t: string, col: string, x: number, y: number, z: number, e = 0.9) => {
    const s = etiqueta(t, col, e);
    s.position.set(x, y, z);
    scene.add(s);
  };
  lbl('B', paleta.azul, 0, 3.0, 1.8, 1.6);
  lbl('espira', '#ffd8a8', 0, 0.85, 2.0, 1.6);
  const ln = etiqueta('n', paleta.verde, 1.6);
  scene.add(ln);

  return {
    update(t) {
      giro.rotation.y = 1.0 * t;
      ln.position.set(Math.sin(giro.rotation.y) * 1.45, 1.5, Math.cos(giro.rotation.y) * 1.45);
    },
  };
};
export default escena;
