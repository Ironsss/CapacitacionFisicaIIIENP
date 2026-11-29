import type { Mesh, MeshStandardMaterial, PointLight } from 'three';
import type { FabricaEscena } from '../lib/escena3d';

// Un foco LED de 9 W encendido 24 h y una plancha de 1000 W encendida 20 min, cada uno con su reloj.
const escena: FabricaEscena = ({ THREE, scene, camera, controls, paleta, textura, etiqueta }) => {
  camera.position.set(0, 4.6, 12.5);
  controls.target.set(0, 2.9, 0);
  controls.minDistance = 6;
  controls.maxDistance = 16;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minAzimuthAngle = -Math.PI / 3.5;
  controls.maxAzimuthAngle = Math.PI / 3.5;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 0.5));
  const sol = new THREE.DirectionalLight(0xffffff, 1.8);
  sol.position.set(3, 9, 7);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 7, bottom: -5 });
  sol.shadow.radius = 4;
  scene.add(sol);

  const madera = textura(512, 512, (g, w, h) => {
    g.fillStyle = '#9a7650';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) {
      g.strokeStyle = `rgba(60,35,15,${0.08 + Math.random() * 0.15})`;
      g.lineWidth = 1 + Math.random() * 2;
      const y = Math.random() * h;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 6, w * 0.7, y - 6, w, y); g.stroke();
    }
  });
  madera.wrapS = madera.wrapT = THREE.RepeatWrapping;
  madera.repeat.set(4, 2);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(22, 12), new THREE.MeshStandardMaterial({ map: madera, roughness: 0.6 }));
  suelo.rotation.x = -Math.PI / 2;
  suelo.receiveShadow = true;
  scene.add(suelo);

  const xL = -3.6;
  const xR = 3.6;

  // Foco LED en una lámpara de buró
  const mMetal = new THREE.MeshStandardMaterial({ color: 0xb8bec8, metalness: 0.95, roughness: 0.3 });
  const pie = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.2, 40), new THREE.MeshStandardMaterial({ color: 0x2b2f36, metalness: 0.5, roughness: 0.4 }));
  pie.position.set(xL, 0.1, 0);
  pie.castShadow = true;
  scene.add(pie);
  const tallo = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.4, 16), mMetal);
  tallo.position.set(xL, 0.9, 0);
  tallo.castShadow = true;
  scene.add(tallo);
  const casquillo = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.35, 24), mMetal);
  casquillo.position.set(xL, 1.75, 0);
  casquillo.castShadow = true;
  scene.add(casquillo);
  const mFoco = new THREE.MeshStandardMaterial({ color: 0xfff3cf, emissive: 0xffe9a8, emissiveIntensity: 0.55, roughness: 0.25, transparent: true, opacity: 0.92 });
  const foco = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 24), mFoco);
  foco.position.set(xL, 2.55, 0);
  scene.add(foco);
  const luzFoco: PointLight = new THREE.PointLight(0xffe2a0, 3, 7);
  luzFoco.position.set(xL, 2.55, 0.4);
  scene.add(luzFoco);

  // Plancha de vapor sobre una tabla
  const tabla = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 1.9), new THREE.MeshStandardMaterial({ color: 0x4a6fa5, roughness: 0.9 }));
  tabla.position.set(xR, 0.35, 0);
  tabla.castShadow = true;
  tabla.receiveShadow = true;
  scene.add(tabla);
  for (const dx of [-1.3, 1.3]) {
    const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 8), mMetal);
    pata.position.set(xR + dx, 0.15, 0);
    scene.add(pata);
  }
  const forma = new THREE.Shape();
  forma.moveTo(-0.95, -0.5);
  forma.lineTo(0.35, -0.5);
  forma.quadraticCurveTo(1.1, -0.45, 1.3, 0);
  forma.quadraticCurveTo(1.1, 0.45, 0.35, 0.5);
  forma.lineTo(-0.95, 0.5);
  forma.quadraticCurveTo(-1.1, 0, -0.95, -0.5);
  const suela = new THREE.Mesh(new THREE.ExtrudeGeometry(forma, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 20 }), new THREE.MeshStandardMaterial({ color: 0xd5d9df, metalness: 1, roughness: 0.18 }));
  suela.rotation.x = -Math.PI / 2;
  suela.position.set(xR, 0.42, 0);
  suela.castShadow = true;
  scene.add(suela);
  const mCuerpo = new THREE.MeshStandardMaterial({ color: 0xc23b3b, roughness: 0.35, metalness: 0.1 });
  const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.0, 10, 24), mCuerpo);
  cuerpo.rotation.z = Math.PI / 2;
  cuerpo.scale.set(1, 1, 1.0);
  cuerpo.position.set(xR + 0.05, 0.95, 0);
  cuerpo.castShadow = true;
  scene.add(cuerpo);
  const asa = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.07, 12, 32, Math.PI), new THREE.MeshStandardMaterial({ color: 0x1f2329, roughness: 0.5 }));
  asa.position.set(xR - 0.3, 1.25, 0);
  asa.castShadow = true;
  scene.add(asa);
  const piloto = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), new THREE.MeshStandardMaterial({ color: 0xff7a1a, emissive: 0xff7a1a, emissiveIntensity: 1.2 }));
  piloto.position.set(xR + 0.55, 1.35, 0.33);
  scene.add(piloto);
  const luzPlancha = new THREE.PointLight(0xff7a30, 2, 4);
  luzPlancha.position.set(xR + 0.2, 0.7, 0.9);
  scene.add(luzPlancha);

  const vapor: Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.4, roughness: 1 }));
    scene.add(p);
    vapor.push(p);
  }

  // Relojes: cada uno con su propia escala
  const reloj = (x: number, marcas: number, paso: number, rotulos: string[], color: string) => {
    const cara = textura(512, 512, (g, w, h) => {
      g.fillStyle = '#f6f3ea';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#222';
      g.fillStyle = '#222';
      g.lineWidth = 6;
      g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, Math.PI * 2); g.stroke();
      for (let i = 0; i < marcas; i++) {
        const a = (i / marcas) * Math.PI * 2 - Math.PI / 2;
        const grande = i % paso === 0;
        g.lineWidth = grande ? 8 : 3;
        const r1 = w * 0.46;
        const r2 = w * (grande ? 0.36 : 0.41);
        g.beginPath();
        g.moveTo(w / 2 + Math.cos(a) * r1, h / 2 + Math.sin(a) * r1);
        g.lineTo(w / 2 + Math.cos(a) * r2, h / 2 + Math.sin(a) * r2);
        g.stroke();
      }
      g.font = '700 46px system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      rotulos.forEach((s, i) => {
        const a = (i / rotulos.length) * Math.PI * 2 - Math.PI / 2;
        g.fillText(s, w / 2 + Math.cos(a) * w * 0.27, h / 2 + Math.sin(a) * w * 0.27);
      });
    });
    const grupo = new THREE.Group();
    grupo.position.set(x, 4.45, -0.6);
    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.5, 8), mMetal);
    poste.position.set(x, 1.75, -0.7);
    poste.castShadow = true;
    scene.add(poste);
    const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.14, 48), [new THREE.MeshStandardMaterial({ color: 0x2b2f36, metalness: 0.6, roughness: 0.4 }), new THREE.MeshStandardMaterial({ map: cara, roughness: 0.5 }), new THREE.MeshStandardMaterial({ color: 0x2b2f36 })]);
    disco.rotation.x = Math.PI / 2;
    disco.castShadow = true;
    grupo.add(disco);
    const mano = new THREE.Group();
    mano.position.z = 0.1;
    const aguja = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.7, 0.03), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.3 }));
    aguja.position.y = 0.3;
    mano.add(aguja);
    grupo.add(mano);
    scene.add(grupo);
    return mano;
  };
  const manoL = reloj(xL, 24, 6, ['24', '6', '12', '18'], paleta.azul);
  const manoR = reloj(xR, 60, 5, ['0', '15', '30', '45'], paleta.azul);

  const eL = etiqueta('Foco LED · 9 W', paleta.naranja, 1.4);
  eL.position.set(xL, 6.6, 0);
  const eL2 = etiqueta('encendido 24 h', paleta.azul, 1.3);
  eL2.position.set(xL, 6.05, 0);
  const eR = etiqueta('Plancha · 1000 W', paleta.naranja, 1.4);
  eR.position.set(xR, 6.6, 0);
  const eR2 = etiqueta('encendida 20 min', paleta.azul, 1.3);
  eR2.position.set(xR, 6.05, 0);
  scene.add(eL, eL2, eR, eR2);

  const ciclo = 14;
  const dur = 10;
  return {
    update(t) {
      const c = t % ciclo;
      const u = Math.min(1, c / dur);
      const encendido = c < dur;
      // Reloj izquierdo: 24 h = una vuelta. Derecho: 20 min = un tercio de vuelta de una escala de 60 min.
      manoL.rotation.z = -u * Math.PI * 2;
      manoR.rotation.z = -u * (Math.PI * 2) / 3;
      mFoco.emissiveIntensity = encendido ? 0.55 : 0;
      luzFoco.intensity = encendido ? 3 : 0;
      (piloto.material as MeshStandardMaterial).emissiveIntensity = encendido ? 1.2 + 0.3 * Math.sin(t * 6) : 0;
      luzPlancha.intensity = encendido ? 2 : 0;
      mCuerpo.emissive.setHex(encendido ? 0x330808 : 0x000000);
      for (const [i, p] of vapor.entries()) {
        const f = (t * 0.45 + i / vapor.length) % 1;
        p.visible = encendido;
        p.position.set(xR + 0.9 + (i % 3) * 0.2, 0.55 + f * 1.8, 0.3 + Math.sin(i) * 0.3);
        p.scale.setScalar(0.5 + f * 1.8);
        (p.material as MeshStandardMaterial).opacity = 0.45 * (1 - f);
      }
    },
  };
};
export default escena;
