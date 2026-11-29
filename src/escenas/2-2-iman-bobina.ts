import type { FabricaEscena } from '../lib/escena3d';
import { luces, suelo, tubo } from '../lib/escenas-2-comun';

// Polo norte de un imán que se acerca a una bobina conectada a un foco. La luz depende de la rapidez del imán.
const escena: FabricaEscena = (c) => {
  const { THREE, scene, camera, controls, paleta, textura, etiqueta } = c;
  camera.position.set(0.5, 3.8, 8.5);
  controls.target.set(-0.8, 1.8, 0);
  controls.minDistance = 4;
  controls.maxDistance = 15;
  controls.maxPolarAngle = Math.PI * 0.48;
  luces(c, 7);
  suelo(c, 10, '#4a5f78');

  const cobre = new THREE.MeshStandardMaterial({ color: 0xc8743a, roughness: 0.28, metalness: 1 });
  const banco = new THREE.Mesh(new THREE.BoxGeometry(11, 0.2, 2.6), new THREE.MeshStandardMaterial({ color: 0x9c6b3c, roughness: 0.7 }));
  banco.position.set(-0.5, 0.35, 0);
  banco.castShadow = banco.receiveShadow = true;
  scene.add(banco);
  const riel = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 10, 12).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xb8c0c8, metalness: 1, roughness: 0.25 }));
  riel.position.set(-0.5, 0.52, 0);
  scene.add(riel);

  // Bobina helicoidal (12 espiras) en el eje x, a la altura y = 1.3
  const Y0 = 1.3, R = 0.8, L = 1.6, VUELTAS = 12;
  const pts: import('three').Vector3[] = [];
  for (let i = 0; i <= VUELTAS * 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    pts.push(new THREE.Vector3(-L / 2 + (i / (VUELTAS * 24)) * L, Y0 + R * Math.cos(a), R * Math.sin(a)));
  }
  const bobina = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 480, 0.035, 6), cobre);
  bobina.castShadow = true;
  scene.add(bobina);
  [-0.5, 0.5].forEach((x) => {
    const sop = new THREE.Mesh(new THREE.BoxGeometry(0.08, Y0 - 0.45, 0.1), new THREE.MeshStandardMaterial({ color: 0x343a40, roughness: 0.6 }));
    sop.position.set(x * 1.4, 0.45 + (Y0 - 0.45) / 2 - 0.4, 0);
    sop.castShadow = true;
    scene.add(sop);
  });

  // Foco con poste
  const BX = 0, BY = 3.0, BZ = -1.3;
  const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, BY - 0.25, 12), new THREE.MeshStandardMaterial({ color: 0x495057, roughness: 0.5, metalness: 0.6 }));
  poste.position.set(BX, (BY - 0.25) / 2 + 0.45, BZ);
  poste.castShadow = true;
  scene.add(poste);
  const casquillo = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.3, 20), new THREE.MeshStandardMaterial({ color: 0xcfd4da, metalness: 1, roughness: 0.3 }));
  casquillo.position.set(BX, BY - 0.15, BZ);
  const matVidrio = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0, emissive: 0xffd24a, emissiveIntensity: 0 });
  const vidrio = new THREE.Mesh(new THREE.SphereGeometry(0.4, 28, 20), matVidrio);
  vidrio.position.set(BX, BY + 0.28, BZ);
  const matFilam = new THREE.MeshStandardMaterial({ color: 0x333333, emissive: 0xffa94d, emissiveIntensity: 0, roughness: 0.4 });
  const filamento = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 20), matFilam);
  filamento.position.set(BX, BY + 0.3, BZ);
  const luz = new THREE.PointLight(0xffd070, 0, 5, 1.6);
  luz.position.set(BX, BY + 0.3, BZ);
  scene.add(casquillo, vidrio, filamento, luz);
  // cables bobina -> foco
  tubo(c, [-L / 2, Y0 + R, 0], [-L / 2, Y0 + R + 0.5, BZ * 0.5], 0.03, cobre);
  tubo(c, [-L / 2, Y0 + R + 0.5, BZ * 0.5], [-0.15, BY - 0.3, BZ], 0.03, cobre);
  tubo(c, [L / 2, Y0 + R, 0], [L / 2, Y0 + R + 0.5, BZ * 0.5], 0.03, cobre);
  tubo(c, [L / 2, Y0 + R + 0.5, BZ * 0.5], [0.15, BY - 0.3, BZ], 0.03, cobre);

  // Imán de barra: N (rojo) hacia la bobina
  const grupo = new THREE.Group();
  const rojo = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.35, metalness: 0.5 });
  const azul = new THREE.MeshStandardMaterial({ color: 0x1c6dd0, roughness: 0.35, metalness: 0.5 });
  const letra = (txt: string, col: string) => new THREE.MeshStandardMaterial({
    map: textura(256, 256, (g, w, h) => {
      g.fillStyle = col; g.fillRect(0, 0, w, h);
      g.fillStyle = '#fff'; g.font = 'bold 170px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(txt, w / 2, h / 2 + 8);
    }), roughness: 0.35, metalness: 0.5,
  });
  const mN = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.5), [letra('N', '#d62828'), rojo, rojo, rojo, rojo, rojo]);
  mN.position.x = 0.4;
  const mS = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.5), [azul, letra('S', '#1c6dd0'), azul, azul, azul, azul]);
  mS.position.x = -0.4;
  const vFlecha = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0.9, 0.6, 0), 1, new THREE.Color(paleta.azul).getHex(), 0.3, 0.18);
  grupo.add(mN, mS);
  grupo.children.forEach((m) => { m.castShadow = true; });
  grupo.position.y = Y0;
  scene.add(grupo, vFlecha);
  const lv = etiqueta('v', paleta.azul, 1.6);
  scene.add(lv);

  const lbl = (t: string, col: string, x: number, y: number, z: number, e = 0.9) => {
    const s = etiqueta(t, col, e);
    s.position.set(x, y, z);
    scene.add(s);
  };
  lbl('bobina de cobre', '#ffd8a8', 2.3, 0.95, 1.3, 1.5);
  lbl('foco', '#ffffff', 1.0, BY + 0.9, BZ, 1.5);

  const suave = (u: number) => u * u * (3 - 2 * u);
  const posX = (t: number) => {
    const s = t % 6;
    if (s < 2.2) return -4.5 + 3.5 * suave(s / 2.2);
    if (s < 3.2) return -1.0;
    return -1.0 - 3.5 * suave((s - 3.2) / 2.8);
  };
  let prev = posX(0);
  return {
    update(t, dt) {
      const x = posX(t);
      const v = dt > 0 ? (x - prev) / dt : 0;
      prev = x;
      grupo.position.x = x;
      const vis = Math.abs(v) > 0.05;
      vFlecha.visible = lv.visible = vis;
      if (vis) {
        vFlecha.position.set(x + 0.4, 0.55 + Y0, 0);
        vFlecha.setDirection(new THREE.Vector3(Math.sign(v), 0, 0));
        vFlecha.setLength(0.5 + Math.min(1.4, Math.abs(v) * 0.7), 0.3, 0.18);
        lv.position.set(x + 0.4 + Math.sign(v) * 1.2, Y0 + 0.75, 0);
      }
      const brillo = Math.min(1, Math.abs(v) / 2.2) ** 1.5;
      matVidrio.emissiveIntensity = brillo * 1.2;
      matFilam.emissiveIntensity = brillo * 3;
      luz.intensity = brillo * 6;
    },
  };
};
export default escena;
