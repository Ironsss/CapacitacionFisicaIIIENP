import type { FabricaEscena } from '../lib/escena3d';
import { luces } from '../lib/escenas-2-comun';

// Dos clavadistas (60 kg y 90 kg) saltan, uno después del otro, del mismo acantilado. Cámara lenta (x0.6).
const escena: FabricaEscena = (c) => {
  const { THREE, scene, camera, controls, textura, etiqueta } = c;
  camera.position.set(0.5, 4.5, 12.5);
  controls.target.set(1.8, 3.4, 0);
  controls.minDistance = 8;
  controls.maxDistance = 26;
  controls.maxPolarAngle = Math.PI * 0.49;
  luces(c, 12, [6, 12, 8]);

  const H = 6; // altura de caída (m): cima del acantilado sobre el agua
  const roca = textura(256, 256, (g, w, h) => {
    g.fillStyle = '#7d6e5d';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const v = 80 + ((i * 7919) % 70);
      g.fillStyle = `rgba(${v + 30},${v + 15},${v},.35)`;
      g.fillRect((i * 131) % w, (i * 71) % h, 4 + (i % 11), 2 + (i % 7));
    }
  });
  roca.wrapS = roca.wrapT = THREE.RepeatWrapping;
  roca.repeat.set(3, 3);
  const acantilado = new THREE.Mesh(new THREE.BoxGeometry(4.5, 7.5, 5), new THREE.MeshStandardMaterial({ map: roca, roughness: 0.95 }));
  acantilado.position.set(-2.25, 2.25, 0);
  acantilado.castShadow = acantilado.receiveShadow = true;
  scene.add(acantilado);
  const pasto = new THREE.Mesh(new THREE.BoxGeometry(4.55, 0.12, 5.05), new THREE.MeshStandardMaterial({ color: 0x5a8f3d, roughness: 1 }));
  pasto.position.set(-2.25, H + 0.06, 0);
  pasto.receiveShadow = true;
  scene.add(pasto);

  const arena = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshStandardMaterial({ color: 0xc9b37e, roughness: 1 }));
  arena.rotation.x = -Math.PI / 2;
  arena.position.set(8, -1.5, 0);
  arena.receiveShadow = true;
  scene.add(arena);
  const ondas = textura(256, 256, (g, w, h) => {
    g.fillStyle = '#1864ab';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.22)';
    g.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      g.beginPath();
      for (let x = 0; x <= w; x += 8) g.lineTo(x, ((i + 0.5) * h) / 14 + Math.sin(x * 0.07 + i) * 5);
      g.stroke();
    }
  });
  ondas.wrapS = ondas.wrapT = THREE.RepeatWrapping;
  ondas.repeat.set(6, 3);
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshPhysicalMaterial({ map: ondas, roughness: 0.1, metalness: 0, transparent: true, opacity: 0.88 }));
  agua.rotation.x = -Math.PI / 2;
  agua.position.set(8, 0, 0);
  agua.receiveShadow = true;
  scene.add(agua);

  // Clavadistas
  const fig = (color: number, esc: [number, number]) => {
    const g = new THREE.Group();
    const cuerpo = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.7, 6, 14), new THREE.MeshStandardMaterial({ color, roughness: 0.55 }));
    const cabeza = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.6 }));
    cabeza.position.y = 0.72;
    const brazos = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.55, 4, 8), new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.6 }));
    brazos.position.set(0, 0.95, 0);
    const piernas = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.5, 4, 8), new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.6 }));
    piernas.position.y = -0.62;
    const pivote = new THREE.Group();
    pivote.add(cuerpo, cabeza, brazos, piernas);
    pivote.traverse((m) => { m.castShadow = true; });
    pivote.scale.set(esc[0], esc[1], esc[0]);
    g.add(pivote);
    scene.add(g);
    return g;
  };
  const buzos = [
    { g: fig(0xff922b, [1, 1]), t0: 0.5, x0: -0.5, ley: etiqueta('60 kg', '#ffd8a8', 1.8) },
    { g: fig(0x845ef7, [1.35, 1.08]), t0: 3.8, x0: -0.5, ley: etiqueta('90 kg', '#d0bfff', 1.8) },
  ];
  buzos.forEach((b) => scene.add(b.ley));

  // Salpicadura
  const gotas = buzos.map(() => Array.from({ length: 12 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshStandardMaterial({ color: 0xd0ebff, roughness: 0.2, transparent: true, opacity: 0.85 }));
    m.visible = false;
    scene.add(m);
    return { m, vx: Math.cos(i * 2.4) * 1.1, vz: Math.sin(i * 2.4) * 1.1, vy: 2.2 + (i % 4) * 0.5 };
  }));
  const anillos = buzos.map(() => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.02;
    scene.add(m);
    return m;
  });

  // Cota de la altura
  const cotaX = 2.6;
  const cota = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, H, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  cota.position.set(cotaX, H / 2, 0);
  scene.add(cota);
  [0, H].forEach((y) => {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    t.position.set(cotaX, y, 0);
    scene.add(t);
  });
  const lh = etiqueta('misma altura h', '#ffffff', 2.2);
  lh.position.set(cotaX + 1.9, H / 2, 0);
  scene.add(lh);
  const lag = etiqueta('agua', '#a5d8ff', 1.8);
  lag.position.set(6, 0.5, 2);
  scene.add(lag);

  const G = 9.8, K = 0.6, VX = 2.4, CICLO = 9;
  return {
    update(t) {
      const s = t % CICLO;
      ondas.offset.x = t * 0.02;
      buzos.forEach((b, k) => {
        const tau = (s - b.t0) * K;
        const impacto = Math.sqrt((2 * (H + 0.8)) / G);
        const reposoX = k === 1 && s < 3.0 ? -1.4 : k === 1 && s < b.t0 ? -1.4 + (-0.5 + 1.4) * ((s - 3.0) / (b.t0 - 3.0)) : b.x0;
        if (tau < 0) {
          b.g.position.set(reposoX, H + 0.95, 0);
          b.g.rotation.z = 0;
          b.g.visible = true;
        } else if (tau < impacto) {
          const x = b.x0 + VX * tau;
          const y = H + 0.95 - 0.5 * G * tau * tau;
          b.g.position.set(x, y, 0);
          b.g.rotation.z = -Math.min(1, tau / impacto) * 2.2;
          b.g.visible = true;
        } else {
          const u = tau - impacto;
          b.g.position.set(b.x0 + VX * impacto + 0.3 * u, H + 0.95 - 0.5 * G * impacto * impacto - 2.5 * (1 - Math.exp(-2 * u)), 0);
          b.g.rotation.z = -2.2;
          b.g.visible = u < 0.9;
        }
        b.ley.position.set(b.g.position.x, b.g.position.y + 1.6, 0);
        b.ley.visible = b.g.visible && tau < impacto;
        // salpicadura
        const u = tau - impacto;
        const xi = b.x0 + VX * impacto;
        gotas[k].forEach((o) => {
          const ok = u > 0 && u < 1.2;
          o.m.visible = ok;
          if (ok) o.m.position.set(xi + o.vx * u * 0.5, Math.max(0, o.vy * u - 0.5 * 6 * u * u), o.vz * u * 0.5);
        });
        const ring = anillos[k];
        ring.visible = u > 0 && u < 1.5;
        if (ring.visible) {
          ring.position.x = xi;
          ring.scale.setScalar(0.3 + u * 1.6);
          (ring.material as import('three').MeshBasicMaterial).opacity = 0.7 * (1 - u / 1.5);
        }
      });
    },
    dispose() {
      roca.dispose();
      ondas.dispose();
    },
  };
};
export default escena;
