// Procedural cel-shaded island city for the hero. Loaded lazily after first paint.
import * as THREE from 'three';
import { gsap } from 'gsap';
import { animate } from 'animejs';

const VIEW_DIR = new THREE.Vector3(1, 0.82, 1).normalize();
const GROUND = 1.2;
const SEA_R = 13;

// x, z position, label height and camera zoom for each district.
const LAYOUT = {
  tools: { x: -5, z: 1.5, top: 3.2 },
  work: { x: -0.5, z: -3.5, top: 5.6 },
  lab: { x: 4.5, z: -1, top: 4.1 },
  studio: { x: -1, z: 4, top: 3.3 },
  contact: { x: 10.2, z: 4.2, top: 2.6, y: 0 },
};

function supportsWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!c.getContext('webgl2');
  } catch {
    return false;
  }
}

export async function createCity3D({ mount, labelsEl, districts, palette, onHover, onSelect, onFail }) {
  if (!supportsWebGL()) throw new Error('WebGL2 unavailable');

  const C = Object.fromEntries(Object.entries(palette).map(([k, v]) => [k, new THREE.Color(v)]));

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = 'city3d';
  canvas.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 220);
  const view = { tx: 0, ty: 0.6, tz: 0, zoom: 1 };

  // Cel shading: three hard tone steps.
  const tones = new THREE.DataTexture(new Uint8Array([90, 175, 255]), 3, 1, THREE.RedFormat);
  tones.minFilter = tones.magFilter = THREE.NearestFilter;
  tones.needsUpdate = true;
  const mats = new Map();
  const toon = (name) => {
    if (!mats.has(name)) mats.set(name, new THREE.MeshToonMaterial({ color: C[name], gradientMap: tones }));
    return mats.get(name);
  };
  const inkMat = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });

  // Inverted-hull ink outline, scaled per axis so the line stays about the same width.
  function add(parent, geo, color, [x = 0, y = 0, z = 0] = [], { outline = 0.06, rx = 0, ry = 0, rz = 0 } = {}) {
    const mesh = new THREE.Mesh(geo, typeof color === 'string' ? toon(color) : color);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    if (outline) {
      geo.computeBoundingBox();
      const size = geo.boundingBox.getSize(new THREE.Vector3());
      const center = geo.boundingBox.getCenter(new THREE.Vector3());
      const hull = new THREE.Mesh(geo, inkMat);
      const s = (v) => (v > 0.001 ? 1 + (2 * outline) / v : 1);
      hull.scale.set(s(size.x), s(size.y), s(size.z));
      hull.position.set(center.x * (1 - hull.scale.x), center.y * (1 - hull.scale.y), center.z * (1 - hull.scale.z));
      mesh.add(hull);
    }
    parent.add(mesh);
    return mesh;
  }
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cyl = (rt, rb, h, seg = 10) => new THREE.CylinderGeometry(rt, rb, h, seg);

  // Lights
  scene.add(new THREE.HemisphereLight(C.mango, C.grape, 1.4));
  const sunLight = new THREE.DirectionalLight(C.cream, 2.6);
  sunLight.position.set(6, 12, 9);
  scene.add(sunLight);

  // Retro striped sun, a billboard behind the sea disc.
  const up = new THREE.Vector3(0, 1, 0).sub(VIEW_DIR.clone().multiplyScalar(VIEW_DIR.y)).normalize();
  const sunMat = new THREE.ShaderMaterial({
    uniforms: { top: { value: C.mango }, mid: { value: C.sunset }, bottom: { value: C.flamingo } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec2 vUv; uniform vec3 top; uniform vec3 mid; uniform vec3 bottom;
      void main(){
        float d = length(vUv - 0.5);
        if (d > 0.5) discard;
        float y = vUv.y;
        if (y < 0.55 && fract(y * 11.0) < (0.55 - y) * 1.6) discard;
        vec3 col = y > 0.5 ? mix(mid, top, (y - 0.5) * 2.0) : mix(bottom, mid, y * 2.0);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), sunMat);
  sun.position.copy(up.clone().multiplyScalar(6)).add(VIEW_DIR.clone().multiplyScalar(-60));
  scene.add(sun);

  // Sea: a floating diorama disc with animated waves and foam rings.
  const sea = new THREE.Group();
  scene.add(sea);
  const waterMat = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, deep: { value: C.sky }, shallow: { value: C.lagoon }, foam: { value: C.cream }, radius: { value: SEA_R } },
    vertexShader: `uniform float t; varying vec2 vP;
      void main(){
        vec3 p = position;
        vP = p.xy;
        p.z += sin(p.x * 0.9 + t * 1.4) * 0.07 + cos(p.y * 1.1 + t) * 0.07;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `uniform float t; uniform vec3 deep; uniform vec3 shallow; uniform vec3 foam; uniform float radius; varying vec2 vP;
      void main(){
        float r = length(vP);
        if (r > radius) discard;
        vec3 col = r < 10.6 ? shallow : deep;
        float ring = step(0.93, sin(r * 2.4 - t * 1.6));
        float waves = step(0.97, sin(vP.x * 1.3 + sin(vP.y * 0.7 + t) * 1.5 + t * 0.6)) * step(10.0, r);
        col = mix(col, foam, max(ring * step(9.7, r) * step(r, radius - 0.3), waves));
        if (r > radius - 0.18) col = foam;
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(SEA_R * 2, SEA_R * 2, 40, 40), waterMat);
  water.rotation.x = -Math.PI / 2;
  sea.add(water);
  add(sea, new THREE.CylinderGeometry(SEA_R, SEA_R, 0.5, 48, 1, true), 'sky', [0, -0.25, 0], { outline: 0 });
  add(sea, cyl(SEA_R, SEA_R - 0.8, 1.8, 48), 'night', [0, -1.4, 0], { outline: 0.1 });

  // Island
  const island = new THREE.Group();
  scene.add(island);
  add(island, cyl(9.5, 9.9, 1.1, 14), 'mango', [0, 0.25, 0], { ry: 0.2, outline: 0.08 });
  add(island, cyl(8.6, 8.9, 0.4, 14), 'lagoon', [0, 1.0, 0], { ry: 0.45, outline: 0.06 });
  [[-6.6, -3.2, 1.2], [2, 6.2, 0.9], [6.8, -4.4, 1], [-3.8, -6.2, 0.8]].forEach(([x, z, s]) => {
    const hill = add(island, new THREE.IcosahedronGeometry(s, 0), 'lagoon', [x, GROUND, z], { outline: 0.05 });
    hill.scale.y = 0.45;
  });

  // Track + train
  const TRACK = { rx: 6.9, rz: 5.6 };
  const ballast = new THREE.Mesh(new THREE.RingGeometry(6.55, 7.25, 64), toon('grape'));
  ballast.rotation.x = -Math.PI / 2;
  ballast.scale.y = TRACK.rz / TRACK.rx;
  ballast.position.y = GROUND + 0.02;
  island.add(ballast);
  [6.75, 7.05].forEach((r) => {
    const rail = new THREE.Mesh(new THREE.TorusGeometry(r, 0.04, 3, 72), toon('ink'));
    rail.rotation.x = -Math.PI / 2;
    rail.scale.y = TRACK.rz / TRACK.rx;
    rail.position.y = GROUND + 0.06;
    island.add(rail);
  });
  const train = [];
  for (let i = 0; i < 3; i++) {
    const car = new THREE.Group();
    add(car, box(1.0, 0.5, 0.5), 'mango', [0, 0.3, 0], { outline: 0.04 });
    add(car, box(1.02, 0.14, 0.52), 'maroon', [0, 0.14, 0], { outline: 0 });
    add(car, box(0.96, 0.08, 0.46), 'maroon', [0, 0.59, 0], { outline: 0 });
    add(car, box(0.7, 0.14, 0.53), 'night', [0, 0.36, 0], { outline: 0 });
    car.position.y = GROUND + 0.04;
    island.add(car);
    train.push(car);
  }

  // Palms
  function palm(x, z, s = 1, lean = 0.2) {
    const g = new THREE.Group();
    g.position.set(x, GROUND, z);
    g.scale.setScalar(s);
    g.rotation.y = x * 1.7 + z;
    add(g, cyl(0.07, 0.12, 1.7, 5), 'maroon', [0.15, 0.8, 0], { rz: -lean, outline: 0.04 });
    const crown = new THREE.Group();
    crown.position.set(0.32, 1.65, 0);
    for (let i = 0; i < 6; i++) {
      const leaf = add(crown, box(1.1, 0.05, 0.3), 'lagoon', [0, 0, 0], { outline: 0.035 });
      leaf.rotation.set(0, (i / 6) * Math.PI * 2, -0.45);
      leaf.position.set(Math.cos((i / 6) * Math.PI * 2) * 0.45, -0.12, -Math.sin((i / 6) * Math.PI * 2) * 0.45);
    }
    add(crown, new THREE.IcosahedronGeometry(0.14, 0), 'maroon', [0, -0.05, 0], { outline: 0.03 });
    g.add(crown);
    island.add(g);
    return crown;
  }
  const crowns = [
    palm(-7.4, 0.5, 1.1), palm(-6.8, 3.4, 0.9), palm(-2.8, -1.3, 0.8), palm(2.2, 2.4, 0.9), palm(7.4, 1.2, 1),
    palm(1.8, -6.4, 0.85), palm(-4.2, 6.2, 1), palm(5.6, 5.2, 0.85), palm(2.6, -2.2, 0.7),
  ];

  // Lighthouse on its own rock
  const light = new THREE.Group();
  light.position.set(-9.2, 0, -7.4);
  scene.add(light);
  add(light, new THREE.DodecahedronGeometry(1.5, 0), 'grape', [0, -0.2, 0], { outline: 0.06 }).scale.y = 0.55;
  const bands = ['flamingo', 'cream', 'flamingo', 'cream'];
  bands.forEach((c, i) => add(light, cyl(0.52 - (i + 1) * 0.05, 0.52 - i * 0.05, 0.7, 10), c, [0, 0.75 + i * 0.7, 0], { outline: 0.05 }));
  add(light, cyl(0.3, 0.3, 0.42, 8), 'mango', [0, 3.5, 0], { outline: 0.04 });
  add(light, new THREE.ConeGeometry(0.42, 0.5, 8), 'ink', [0, 3.95, 0], { outline: 0 });
  const beamMat = new THREE.MeshBasicMaterial({ color: C.mango, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const beamGeo = new THREE.ConeGeometry(0.9, 7, 10, 1, true);
  beamGeo.translate(0, -3.5, 0);
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.rotation.z = Math.PI / 2;
  const beamPivot = new THREE.Group();
  beamPivot.position.y = 3.5;
  beamPivot.add(beam);
  light.add(beamPivot);

  // Sea-link style cable-stayed bridge heading off the island edge
  const bridge = new THREE.Group();
  bridge.position.set(6.4, 0, -6.4);
  bridge.rotation.y = Math.PI / 4;
  scene.add(bridge);
  add(bridge, box(4.2, 0.22, 1.1), 'cream', [2.0, 0.95, 0], { outline: 0.05 });
  [0.9, 3.6].forEach((x) => add(bridge, box(0.3, 1.2, 0.3), 'night', [x, 0.3, 0], { outline: 0.04 }));
  const pylonX = 2.2;
  add(bridge, box(0.3, 3.6, 0.3), 'cream', [pylonX, 2.6, -0.42], { rx: -0.1, outline: 0.05 });
  add(bridge, box(0.3, 3.6, 0.3), 'cream', [pylonX, 2.6, 0.42], { rx: 0.1, outline: 0.05 });
  add(bridge, box(0.32, 0.3, 1.2), 'flamingo', [pylonX, 4.3, 0], { outline: 0.04 });
  const cablePts = [];
  [-1.9, -1.3, -0.7, 0.7, 1.3, 1.9].forEach((dx) => {
    [-0.45, 0.45].forEach((z) => cablePts.push(new THREE.Vector3(pylonX, 4.2, z * 0.6), new THREE.Vector3(pylonX + dx, 1.05, z)));
  });
  bridge.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(cablePts), new THREE.LineBasicMaterial({ color: C.flamingo })));

  // Clouds
  const clouds = [];
  [[-8, 7.5, -2, 1], [6, 8.5, -9, 1.3], [-2, 9, 8, 0.9], [11, 7, 2, 1.1]].forEach(([x, y, z, s]) => {
    const g = new THREE.Group();
    [[0, 0, 0, 0.9], [0.9, -0.1, 0.2, 0.7], [-0.9, -0.15, 0, 0.65], [0.3, 0.4, -0.2, 0.6]].forEach(([a, b, c, r]) =>
      add(g, new THREE.IcosahedronGeometry(r, 0), 'cream', [a, b, c], { outline: 0.05 }),
    );
    g.position.set(x, y, z);
    g.scale.setScalar(s);
    g.userData.speed = 0.25 + s * 0.15;
    scene.add(g);
    clouds.push(g);
  });

  // Districts
  const groups = new Map();
  const rings = new Map();
  const extras = {};

  function district(id) {
    const L = LAYOUT[id];
    const g = new THREE.Group();
    g.position.set(L.x, L.y ?? GROUND, L.z);
    g.rotation.y = Math.PI / 4;
    g.userData.district = id;
    const blob = new THREE.Mesh(new THREE.CircleGeometry(1.9, 20), new THREE.MeshBasicMaterial({ color: C.ink, transparent: true, opacity: 0.22, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.03;
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.25, 32), new THREE.MeshBasicMaterial({ color: C.mango, transparent: true, opacity: 0, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    if (id !== 'contact') g.add(blob);
    g.add(ring);
    rings.set(id, ring);
    groups.set(id, g);
    scene.add(g);
    return g;
  }

  // 1. Tools arcade with a neon sign
  {
    const g = district('tools');
    add(g, box(2.6, 1.7, 2), 'grape', [0, 0.85, 0], { outline: 0.07 });
    add(g, box(2.9, 0.22, 2.3), 'night', [0, 1.81, 0], { outline: 0.05 });
    add(g, box(0.8, 1.0, 0.1), 'mango', [0, 0.5, 1.02], { outline: 0.04 });
    [-0.85, 0.85].forEach((x) => add(g, box(0.55, 0.45, 0.08), 'sky', [x, 0.95, 1.02], { outline: 0.03 }));
    for (let i = 0; i < 5; i++) add(g, box(0.52, 0.12, 0.5), i % 2 ? 'cream' : 'flamingo', [-1.04 + i * 0.52, 1.6, 1.22], { rx: 0.5, outline: 0 });
    add(g, box(2.3, 0.9, 0.14), 'ink', [0, 2.45, 0.4], { outline: 0.04 });
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 512;
    signCanvas.height = 192;
    const signTex = new THREE.CanvasTexture(signCanvas);
    signTex.colorSpace = THREE.SRGBColorSpace;
    const drawSign = () => {
      const ctx = signCanvas.getContext('2d');
      ctx.fillStyle = palette.night;
      ctx.fillRect(0, 0, 512, 192);
      ctx.font = '400 104px Bungee, "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = palette.flamingo;
      ctx.shadowBlur = 26;
      ctx.fillStyle = palette.flamingo;
      ctx.fillText('ARCADE', 256, 104);
      ctx.shadowBlur = 0;
      ctx.fillStyle = palette.cream;
      ctx.fillText('ARCADE', 252, 98);
      signTex.needsUpdate = true;
    };
    drawSign();
    document.fonts?.load('104px Bungee').then(drawSign, () => {});
    const signMat = new THREE.MeshBasicMaterial({ map: signTex });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.76), signMat);
    sign.position.set(0, 2.45, 0.48);
    g.add(sign);
    extras.signMat = signMat;
  }

  // 2. Work HQ office tower
  {
    const g = district('work');
    add(g, box(1.7, 4.4, 1.7), 'sky', [0, 2.2, 0], { outline: 0.07 });
    for (let i = 0; i < 6; i++) add(g, box(1.74, 0.2, 1.74), 'mango', [0, 0.8 + i * 0.6, 0], { outline: 0 });
    add(g, box(1.25, 0.45, 1.25), 'night', [0, 4.62, 0], { outline: 0.05 });
    add(g, cyl(0.04, 0.04, 0.9, 5), 'ink', [0, 5.3, 0], { outline: 0 });
    extras.beacon = add(g, new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshBasicMaterial({ color: C.flamingo }), [0, 5.8, 0], { outline: 0.03 });
    add(g, box(1.3, 1.6, 1.3), 'cream', [1.3, 0.8, 0.2], { outline: 0.06 });
    add(g, box(0.5, 0.7, 0.06), 'mango', [0, 0.35, 0.86], { outline: 0.03 });
  }

  // 3. The lab: dome with a satellite dish
  {
    const g = district('lab');
    add(g, cyl(1.7, 1.8, 0.55, 14), 'lagoon', [0, 0.27, 0], { outline: 0.06 });
    add(g, new THREE.SphereGeometry(1.45, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), 'cream', [0, 0.55, 0], { outline: 0.07 });
    add(g, new THREE.TorusGeometry(1.2, 0.09, 4, 20), 'flamingo', [0, 1.25, 0], { rx: Math.PI / 2, outline: 0 });
    add(g, box(0.5, 0.6, 0.1), 'sky', [0, 0.85, 1.4], { outline: 0.03 });
    const dish = new THREE.Group();
    dish.position.set(0.3, 2.0, 0);
    add(dish, cyl(0.06, 0.06, 0.8, 5), 'ink', [0, 0.3, 0], { outline: 0 });
    const bowl = add(dish, new THREE.SphereGeometry(0.75, 12, 5, 0, Math.PI * 2, 0, Math.PI / 3.2), new THREE.MeshToonMaterial({ color: C.mango, gradientMap: tones, side: THREE.DoubleSide }), [0, 1.35, 0], { rx: Math.PI * 0.82, outline: 0.04 });
    add(bowl, cyl(0.03, 0.03, 0.6, 4), 'ink', [0, 0.45, 0], { outline: 0 });
    g.add(dish);
    extras.dish = dish;
  }

  // 4. Film studio with a clapper on the roof
  {
    const g = district('studio');
    add(g, box(3, 1.5, 2.1), 'sunset', [0, 0.75, 0], { outline: 0.07 });
    add(g, box(3.2, 0.16, 2.3), 'ink', [0, 1.58, 0], { outline: 0 });
    add(g, box(1.1, 1.0, 0.08), 'mango', [-0.6, 0.5, 1.07], { outline: 0.03 });
    add(g, box(0.6, 0.4, 0.08), 'cream', [0.8, 0.95, 1.07], { outline: 0.03 });
    const clapper = new THREE.Group();
    clapper.position.set(0.2, 1.66, 0.1);
    add(clapper, box(1.5, 0.95, 0.16), 'ink', [0, 0.48, 0], { outline: 0.04 });
    [-0.45, 0, 0.45].forEach((x) => add(clapper, box(0.2, 0.75, 0.17), 'cream', [x, 0.48, 0], { rz: 0.3, outline: 0 }));
    const stick = new THREE.Group();
    stick.position.set(-0.75, 1.0, 0);
    add(stick, box(1.55, 0.22, 0.18), 'cream', [0.77, 0.11, 0], { outline: 0.04 });
    [0.3, 0.8, 1.3].forEach((x) => add(stick, box(0.18, 0.23, 0.19), 'ink', [x, 0.11, 0], { rz: 0.4, outline: 0 }));
    clapper.add(stick);
    g.add(clapper);
    extras.stick = stick;
  }

  // 5. Contact pier with a mailbox
  {
    const g = district('contact');
    g.rotation.y = -0.39;
    add(g, box(4.6, 0.16, 1.3), 'sunset', [-0.6, 0.55, 0], { outline: 0.05 });
    for (let i = 0; i < 5; i++) add(g, box(0.06, 0.17, 1.32), 'maroon', [-2.6 + i * 0.95, 0.56, 0], { outline: 0 });
    [-2.4, -0.8, 0.8].forEach((x) => [-0.55, 0.55].forEach((z) => add(g, cyl(0.08, 0.08, 1.2, 5), 'night', [x, 0, z], { outline: 0.03 })));
    add(g, cyl(0.06, 0.06, 1.0, 5), 'ink', [1.1, 1.1, 0], { outline: 0 });
    add(g, box(0.75, 0.5, 0.5), 'flamingo', [1.1, 1.75, 0], { outline: 0.05 });
    add(g, new THREE.CylinderGeometry(0.25, 0.25, 0.75, 10, 1, false, 0, Math.PI), 'flamingo', [1.1, 2.0, 0], { rz: Math.PI / 2, outline: 0.05 });
    add(g, box(0.06, 0.25, 0.4), 'ink', [1.48, 1.78, 0], { outline: 0 });
    const flag = new THREE.Group();
    flag.position.set(0.82, 1.7, 0.27);
    add(flag, box(0.05, 0.55, 0.05), 'ink', [0, 0.27, 0], { outline: 0 });
    add(flag, box(0.26, 0.18, 0.04), 'mango', [0.13, 0.46, 0], { outline: 0.02 });
    g.add(flag);
    extras.flag = flag;
    const blob = rings.get('contact');
    blob.position.set(1.1, 0.65, 0);
    blob.scale.setScalar(0.5);
  }

  // Floating sticker labels (HTML, so they stay crisp)
  const labels = new Map();
  labelsEl.innerHTML = '';
  districts.forEach((d, i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.tabIndex = -1;
    el.className = `label3d sticker sticker--${d.color}`;
    el.style.setProperty('--tilt', `${[-4, 3, -2, 4, -3][i % 5]}deg`);
    el.textContent = d.name;
    el.addEventListener('click', () => onSelect?.(d.id));
    el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && onHover?.(d.id));
    el.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && onHover?.(null));
    labelsEl.appendChild(el);
    labels.set(d.id, el);
  });

  // Sizing: frame the island so every district fits, including narrow phones.
  let width = 1;
  let height = 1;
  function resize() {
    width = Math.max(1, mount.clientWidth);
    height = Math.max(1, mount.clientHeight);
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const fitW = aspect < 0.8 ? 17.5 : 26;
    const fitH = aspect < 0.8 ? 18 : 21;
    const halfW = Math.max(fitW / 2, (fitH / 2) * aspect);
    const halfH = halfW / aspect;
    camera.left = -halfW;
    camera.right = halfW;
    camera.top = halfH;
    camera.bottom = -halfH;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(mount);
  mount.appendChild(canvas);
  resize();

  // Picking
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const pickables = [...groups.values()];
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(pickables, true)[0];
    let o = hit?.object;
    while (o && !o.userData.district) o = o.parent;
    return o?.userData.district ?? null;
  }
  let hovered = null;
  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const id = pick(e);
    if (id !== hovered) {
      hovered = id;
      canvas.style.cursor = id ? 'pointer' : '';
      onHover?.(id);
    }
  };
  const onLeave = () => {
    if (hovered) onHover?.(null);
    hovered = null;
  };
  let down = null;
  const onDown = (e) => (down = { x: e.clientX, y: e.clientY });
  const onUp = (e) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) return;
    const id = pick(e);
    if (id) onSelect?.(id);
  };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    onFail?.(new Error('WebGL context lost'));
  });

  // Animation loop
  const clock = new THREE.Clock();
  const tmp = new THREE.Vector3();
  let active = null;
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    waterMat.uniforms.t.value = t;

    train.forEach((car, i) => {
      const a = t * 0.22 - i * 0.165;
      car.position.x = Math.cos(a) * TRACK.rx;
      car.position.z = Math.sin(a) * TRACK.rz;
      car.rotation.y = -Math.atan2(Math.cos(a) * TRACK.rz, -Math.sin(a) * TRACK.rx);
    });
    beamPivot.rotation.y = t * 0.9;
    clouds.forEach((c) => {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 16) c.position.x = -16;
    });
    crowns.forEach((c, i) => (c.rotation.z = Math.sin(t * 1.3 + i) * 0.06));
    extras.dish.rotation.y = t * 0.5;
    extras.stick.rotation.z = Math.max(0, Math.sin(t * 2.2)) * 0.5;
    extras.beacon.visible = Math.sin(t * 4) > -0.2;
    extras.signMat.color.setScalar(Math.sin(t * 13) > 0.97 ? 0.55 : 1);
    extras.flag.rotation.z = active === 'contact' ? -Math.PI / 2 : THREE.MathUtils.lerp(extras.flag.rotation.z, 0, 0.1);
    rings.forEach((ring, id) => {
      const on = id === active;
      ring.material.opacity += ((on ? 0.9 : 0) - ring.material.opacity) * 0.15;
      if (id !== 'contact') ring.scale.setScalar(1 + (on ? Math.sin(t * 5) * 0.05 : 0));
    });

    camera.position.set(view.tx, view.ty, view.tz).addScaledVector(VIEW_DIR, 60);
    camera.lookAt(view.tx, view.ty, view.tz);
    if (camera.zoom !== view.zoom) {
      camera.zoom = view.zoom;
      camera.updateProjectionMatrix();
    }
    sun.quaternion.copy(camera.quaternion);

    renderer.render(scene, camera);

    groups.forEach((g, id) => {
      const L = LAYOUT[id];
      tmp.set(L.x, (L.y ?? GROUND) + L.top * g.scale.y, L.z).project(camera);
      const el = labels.get(id);
      const x = (tmp.x * 0.5 + 0.5) * width;
      const y = (-tmp.y * 0.5 + 0.5) * height;
      el.style.transform = `translate(-50%, -100%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(var(--tilt))`;
      el.classList.toggle('is-active', id === active);
    });
  }

  let running = false;
  const setPaused = (paused) => {
    if (paused === !running) return;
    running = !paused;
    if (running) clock.getDelta();
    renderer.setAnimationLoop(running ? frame : null);
  };
  setPaused(false);
  frame();

  let triangles = 0;
  scene.traverse((o) => {
    if (o.isMesh) {
      const g = o.geometry;
      triangles += (g.index ? g.index.count : g.attributes.position.count) / 3;
    }
  });

  return {
    kind: '3d',
    el: canvas,
    triangles,
    focus(id) {
      const L = id && LAYOUT[id];
      const portrait = width / height < 0.8;
      gsap.to(view, {
        tx: L ? L.x : 0,
        ty: L ? (L.y ?? GROUND) + 1.2 : 0.6,
        tz: L ? L.z : 0,
        zoom: L ? (portrait ? 1.25 : 1.35) : 1,
        duration: 1.1,
        ease: 'power3.inOut',
        overwrite: true,
      });
    },
    highlight(id) {
      active = id;
    },
    bounce(id) {
      const g = groups.get(id);
      if (!g) return;
      animate(g.scale, {
        y: [{ to: 0.82, duration: 110 }, { to: 1.18, duration: 170 }, { to: 1, duration: 700, ease: 'outElastic(1, .4)' }],
        x: [{ to: 1.12, duration: 110 }, { to: 0.94, duration: 170 }, { to: 1, duration: 700, ease: 'outElastic(1, .4)' }],
        z: [{ to: 1.12, duration: 110 }, { to: 0.94, duration: 170 }, { to: 1, duration: 700, ease: 'outElastic(1, .4)' }],
      });
    },
    setPaused,
    destroy() {
      setPaused(true);
      ro.disconnect();
      labelsEl.innerHTML = '';
      canvas.remove();
      renderer.dispose();
    },
  };
}
