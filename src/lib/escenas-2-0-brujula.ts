import type { Ctx, FabricaEscena } from './escena3d';
import { luces, suelo, tubo } from './escenas-2-comun';

// Brújula bajo un cable recto conectado a una pila. Norte = -z, este = +x.
// Módulo auxiliar de 2-0-brujula-cable y 2-0-brujula-invertida (no se usa directamente).
export default (() => undefined) as FabricaEscena;

export function construir(c: Ctx, conCorriente: boolean, desviacionDeg: number) {
  const { THREE, scene, camera, controls, paleta, textura, etiqueta } = c;
  camera.position.set(3.4, 3.6, 5.4);
  controls.target.set(1.0, 0, 0);
  controls.minDistance = 4;
  controls.maxDistance = 14;
  controls.maxPolarAngle = Math.PI * 0.48;
  luces(c, 6);
  suelo(c, 9, '#4a5f78');

  const cobre = new THREE.MeshStandardMaterial({ color: 0xc8743a, roughness: 0.3, metalness: 1 });
  const plastico = new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.5 });

  // Brújula: caja, esfera graduada y aguja
  const caja = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.12, 48), new THREE.MeshStandardMaterial({ color: 0x20242b, roughness: 0.4, metalness: 0.6 }));
  caja.position.y = 0.06;
  caja.castShadow = caja.receiveShadow = true;
  scene.add(caja);
  const carátula = textura(512, 512, (g, w, h) => {
    g.fillStyle = '#f4efe2';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#555';
    g.lineWidth = 3;
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const r1 = i % 6 === 0 ? 0.82 : 0.9;
      g.beginPath();
      g.moveTo(w / 2 + Math.sin(a) * r1 * w * 0.5, h / 2 - Math.cos(a) * r1 * h * 0.5);
      g.lineTo(w / 2 + Math.sin(a) * 0.96 * w * 0.5, h / 2 - Math.cos(a) * 0.96 * h * 0.5);
      g.stroke();
    }
    g.fillStyle = '#222';
    g.font = 'bold 60px system-ui';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('N', w / 2, 80);
    g.fillText('S', w / 2, h - 80);
    g.fillText('E', w - 80, h / 2);
    g.fillText('O', 80, h / 2);
  });
  const cara = new THREE.Mesh(new THREE.CircleGeometry(1.0, 48), new THREE.MeshStandardMaterial({ map: carátula, roughness: 0.4 }));
  cara.rotation.x = -Math.PI / 2;
  cara.position.y = 0.125;
  cara.receiveShadow = true;
  scene.add(cara);
  const aguja = new THREE.Group();
  aguja.position.y = 0.2;
  const puntaN = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.8, 4), new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.35, metalness: 0.5 }));
  puntaN.rotation.x = -Math.PI / 2;
  puntaN.position.z = -0.4;
  const puntaS = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.8, 4), new THREE.MeshStandardMaterial({ color: 0xe9ecef, roughness: 0.35, metalness: 0.5 }));
  puntaS.rotation.x = Math.PI / 2;
  puntaS.position.z = 0.4;
  puntaN.castShadow = puntaS.castShadow = true;
  aguja.add(puntaN, puntaS);
  scene.add(aguja);

  // Circuito: pila a la derecha, cable recto paralelo a la aguja sobre la brújula
  const P = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const ruta = [P(2.6, 0.12, -2.2), P(2.6, 0.12, -2.5), P(0, 0.12, -2.5), P(0, 0.42, -2.5), P(0, 0.42, 2.5), P(0, 0.12, 2.5), P(2.6, 0.12, 2.5), P(2.6, 0.12, 2), P(2.6, 0.12, -0.5)];
  for (let i = 0; i < ruta.length - 1; i++) {
    const a = ruta[i], b = ruta[i + 1];
    if (i === 7) continue; // tramo del interruptor
    tubo(c, [a.x, a.y, a.z], [b.x, b.y, b.z], 0.05, cobre);
  }
  tubo(c, [2.6, 0.12, 2], [2.6, 0.12, 0.5], 0.05, cobre);
  // pila
  const pila = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.7, 24), new THREE.MeshStandardMaterial({ color: 0x1971c2, roughness: 0.35, metalness: 0.6 }));
  pila.rotation.x = Math.PI / 2;
  pila.position.set(2.6, 0.4, -1.35);
  pila.castShadow = true;
  const polo = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 16), new THREE.MeshStandardMaterial({ color: 0xcfd4da, metalness: 1, roughness: 0.25 }));
  polo.rotation.x = Math.PI / 2;
  polo.position.set(2.6, 0.4, -2.26);
  scene.add(pila, polo);
  tubo(c, [2.6, 0.12, -2.2], [2.6, 0.4, -2.2], 0.05, cobre);
  tubo(c, [2.6, 0.12, -0.5], [2.6, 0.4, -0.5], 0.05, cobre);
  // interruptor
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 2), plastico);
  base.position.set(2.6, 0.05, 1.25);
  base.castShadow = base.receiveShadow = true;
  scene.add(base);
  const palanca = new THREE.Group();
  palanca.position.set(2.6, 0.2, 2);
  const barra = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.06, 1.5), new THREE.MeshStandardMaterial({ color: 0xcfd4da, metalness: 1, roughness: 0.25 }));
  barra.position.z = -0.75;
  barra.castShadow = true;
  palanca.add(barra);
  palanca.rotation.x = conCorriente ? 0 : 0.8;
  scene.add(palanca);
  tubo(c, [2.6, 0.12, 2], [2.6, 0.2, 2], 0.05, cobre);
  tubo(c, [2.6, 0.12, 0.5], [2.6, 0.2, 0.5], 0.05, cobre);

  const y = (t: string, col: string, x: number, yy: number, z: number, e = 0.8) => {
    const s = etiqueta(t, col, e);
    s.position.set(x, yy, z);
    scene.add(s);
  };
  y('cable largo', '#ffd8a8', -1.2, 1.0, 1.9, 1.0);
  y('brújula', '#ffffff', -1.7, 0.5, 0.5, 1.0);
  y(conCorriente ? 'pila normal' : 'pila', paleta.azul, 3.9, 1.1, -1.35, 1.1);
  y('+', '#ff8787', 3.4, 0.9, -2.4, 1.2);
  y('−', '#a5d8ff', 3.4, 0.9, -0.2, 1.2);
  y(conCorriente ? 'interruptor cerrado' : 'interruptor abierto', '#ffffff', 3.1, 1.0, 1.25, 0.95);

  // portadores de carga (flujo de corriente convencional, de + a −)
  const largos: number[] = [];
  let total = 0;
  for (let i = 0; i < ruta.length - 1; i++) {
    const d = ruta[i].distanceTo(ruta[i + 1]);
    largos.push(d);
    total += d;
  }
  const N = 34;
  const cargas = Array.from({ length: N }, () => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffc400, emissiveIntensity: 0.7, roughness: 0.3 }));
    m.visible = conCorriente;
    scene.add(m);
    return m;
  });
  const enRuta = (s: number, out: import('three').Vector3) => {
    s = ((s % total) + total) % total;
    for (let i = 0; i < largos.length; i++) {
      if (s <= largos[i]) return out.lerpVectors(ruta[i], ruta[i + 1], s / largos[i]);
      s -= largos[i];
    }
    return out.copy(ruta[0]);
  };
  const tmp = new THREE.Vector3();
  const aDef = (-desviacionDeg * Math.PI) / 180;
  return {
    update(t: number) {
      if (conCorriente) {
        cargas.forEach((m, i) => m.position.copy(enRuta((i / N) * total + t * 1.1, tmp)));
        aguja.rotation.y = aDef + 0.02 * Math.sin(t * 2);
      } else {
        aguja.rotation.y = 0.03 * Math.sin(t * 1.3);
      }
    },
  };
}
