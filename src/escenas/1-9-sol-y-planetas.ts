import type { FabricaEscena } from '../lib/escena3d';
import { crearRastro, fondoEspacial, liberar } from '../lib/escenas-espacio';

// Sol y los cuatro planetas interiores con distancias (UA) y periodos reales; 1 año terrestre = 10 s.
// Tamaños muy exagerados (a escala no se verían). Sin números: sólo se muestra lo que se puede observar.
const escena: FabricaEscena = (c) => {
  const { THREE, scene, camera, controls, textura, etiqueta } = c;
  const U = 6; // unidades por UA
  const ANIO = 10;
  camera.position.set(0, 14, 17);
  controls.target.set(0, 0, 0);
  controls.minDistance = 6;
  controls.maxDistance = 30;
  fondoEspacial(c, 0.2);

  const glow = textura(256, 256, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,230,150,1)'); gr.addColorStop(0.25, 'rgba(255,190,80,.55)'); gr.addColorStop(1, 'rgba(255,150,40,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const solMesh = new THREE.Mesh(new THREE.SphereGeometry(0.7, 48, 32), new THREE.MeshBasicMaterial({ color: 0xffd35c }));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.set(5, 5, 1);
  scene.add(solMesh, halo);
  const luz = new THREE.PointLight(0xfff0d0, 450, 0, 2);
  luz.castShadow = true;
  luz.shadow.mapSize.set(1024, 1024);
  scene.add(luz, new THREE.AmbientLight(0x8899bb, 0.25));

  const datos = [
    { n: 'Mercurio', a: 0.387, T: 0.241, r: 0.17, col: '#9a948c', hex: 0xb2aca3 },
    { n: 'Venus', a: 0.723, T: 0.615, r: 0.3, col: '#e8cf9a', hex: 0xe6c88c },
    { n: 'Tierra', a: 1, T: 1, r: 0.32, col: '#4dabf7', hex: 0x3b82c4 },
    { n: 'Marte', a: 1.524, T: 1.881, r: 0.24, col: '#ff8a65', hex: 0xc1593a },
  ];
  const planetas = datos.map((d) => {
    const radio = d.a * U;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(d.r, 32, 24), new THREE.MeshStandardMaterial({ color: d.hex, roughness: 0.8 }));
    mesh.castShadow = mesh.receiveShadow = true;
    const aro = new THREE.Mesh(new THREE.RingGeometry(radio - 0.02, radio + 0.02, 180), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: d.n === 'Tierra' ? 0.45 : 0.18, side: THREE.DoubleSide }));
    aro.rotation.x = -Math.PI / 2;
    const et = etiqueta(d.n, d.col, 2.6);
    scene.add(mesh, aro, et);
    return { ...d, radio, mesh, et, rastro: crearRastro(c, 260, d.hex) };
  });
  const p = new THREE.Vector3();
  return {
    update(t) {
      for (const pl of planetas) {
        const th = ((2 * Math.PI) / (pl.T * ANIO)) * t + pl.a * 2;
        p.set(pl.radio * Math.cos(th), 0, -pl.radio * Math.sin(th));
        pl.mesh.position.copy(p);
        pl.mesh.rotation.y = t * 2;
        pl.rastro.agrega(p);
        pl.et.position.copy(p).add(new THREE.Vector3(0, 1.1, 0));
      }
    },
    dispose() {
      liberar(scene);
    },
  };
};
export default escena;
