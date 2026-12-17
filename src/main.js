const { Sim, N } = WaterSim;
const sim = new Sim(1), C = N * N, half = (N - 1) / 2;
const $ = id => document.getElementById(id);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
$('view').appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 500);
camera.position.set(0, 52, 70);
const orbit = new THREE.OrbitControls(camera, renderer.domElement);
orbit.mouseButtons = { LEFT: null, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
orbit.maxPolarAngle = 1.45;
const hemi = new THREE.HemisphereLight(0xdcefff, 0x4a4030, 0.6);
const sunLight = new THREE.DirectionalLight(0xfff1d0, 0.8);
sunLight.position.set(30, 50, 20);
scene.add(hemi, sunLight);
function resize() {
  const e = $('view');
  renderer.setSize(e.clientWidth, e.clientHeight);
  camera.aspect = e.clientWidth / e.clientHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

function grid(material) {
  const geo = new THREE.PlaneGeometry(N - 1, N - 1, N - 1, N - 1);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, material);
  scene.add(mesh);
  return mesh;
}
const land = grid(new THREE.MeshLambertMaterial({ vertexColors: true }));
land.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(C * 3), 3));
const water = grid(new THREE.MeshPhongMaterial({ color: 0x2386d1, transparent: true, opacity: 0.75, shininess: 90 }));

function instances(geo, color) {
  const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color }), C);
  m.frustumCulled = false; scene.add(m); return m;
}
const trees = instances(new THREE.ConeGeometry(0.6, 1.8, 6), 0x1f5c38);
const homes = instances(new THREE.BoxGeometry(0.75, 1, 0.75), 0xc9c4bb);

const cloudMat = new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.85 });
const ball = new THREE.SphereGeometry(2, 10, 8);
const clouds = sim.clouds.map(() => {
  const g = new THREE.Group();
  [[0, 0, 1.3], [2.4, -0.3, 1], [-2.4, -0.3, 1], [1, 0.8, 0.9]].forEach(([x, y, k]) => {
    const m = new THREE.Mesh(ball, cloudMat);
    m.position.set(x, y, 0); m.scale.set(k, k * 0.7, k); g.add(m);
  });
  scene.add(g); return g;
});

const DROPS = 2500, drops = new Float32Array(DROPS * 3);
const rainGeo = new THREE.BufferGeometry();
rainGeo.setAttribute('position', new THREE.BufferAttribute(drops, 3));
const rain = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: 0xbfe3ff, size: 0.25 }));
rain.frustumCulled = false; scene.add(rain);
function reset(i) {
  const c = sim.clouds[i % sim.clouds.length];
  drops[i * 3] = c.x - half + (Math.random() - 0.5) * 9;
  drops[i * 3 + 1] = 8 + Math.random() * 18;
  drops[i * 3 + 2] = c.y - half + (Math.random() - 0.5) * 9;
}
for (let i = 0; i < DROPS; i++) reset(i);

const GREEN = new THREE.Color(0x8fa85a), DRY = new THREE.Color(0xc2a46b), FOREST = new THREE.Color(0x4d7a45),
  CITY = new THREE.Color(0x8b8f94), SNOW = new THREE.Color(0xe8eef0), tmp = new THREE.Color(), o = new THREE.Object3D();
function draw() {
  const lp = land.geometry.attributes.position, col = land.geometry.attributes.color, wp = water.geometry.attributes.position;
  let t = 0, b = 0;
  for (let i = 0; i < C; i++) {
    const h = sim.h[i], w = sim.w[i], k = sim.cover[i], x = i % N, z = Math.floor(i / N);
    lp.setY(i, h);
    wp.setY(i, w > 0.02 ? h + w : h - 0.4);
    if (k === 2) tmp.copy(CITY);
    else if (k === 1) tmp.copy(FOREST);
    else tmp.copy(DRY).lerp(GREEN, Math.min(1, sim.s[i] * 2));
    if (h > 11) tmp.copy(SNOW);
    col.setXYZ(i, tmp.r, tmp.g, tmp.b);
    if (k && w < 0.5 && (x + z) % 2 === 0) {
      const tall = k === 1 ? 1 : 1 + (i * 7919 % 5) * 0.5;
      o.position.set(x - half, h + (k === 1 ? 0.9 : tall / 2), z - half);
      o.scale.set(1, k === 1 ? 1 : tall, 1); o.updateMatrix();
      if (k === 1) trees.setMatrixAt(t++, o.matrix); else homes.setMatrixAt(b++, o.matrix);
    }
  }
  trees.count = t; homes.count = b;
  trees.instanceMatrix.needsUpdate = homes.instanceMatrix.needsUpdate = true;
  lp.needsUpdate = col.needsUpdate = wp.needsUpdate = true;
  land.geometry.computeVertexNormals(); water.geometry.computeVertexNormals();
  land.geometry.computeBoundingSphere();
  sim.clouds.forEach((c, i) => clouds[i].position.set(c.x - half, 26, c.y - half));
  cloudMat.color.setScalar(Math.max(0.4, 1 - sim.vapour / C));
  rain.visible = sim.raining && sim.vapour > 1 && sim.p.rain > 0;
  if (rain.visible) {
    for (let i = 0; i < DROPS; i++) { drops[i * 3 + 1] -= 0.7; if (drops[i * 3 + 1] < 0) reset(i); }
    rainGeo.attributes.position.needsUpdate = true;
  }
  scene.background.setHSL(0.57, 0.45, 0.3 + sim.p.sun * 0.15 - (rain.visible ? 0.1 : 0));
  sunLight.intensity = 0.25 + sim.p.sun * 0.4;
}

// Controls
let tool = 'raise', paused = false, painting = false, pointer = null, seed = 1;
for (const key of ['sun', 'rain', 'wind', 'dir']) $(key).oninput = e => sim.p[key] = +e.target.value;
$('mode').onchange = e => sim.p.mode = e.target.value;
document.querySelectorAll('[data-tool]').forEach(btn => btn.onclick = () => {
  tool = btn.dataset.tool;
  document.querySelectorAll('[data-tool]').forEach(x => x.setAttribute('aria-pressed', x === btn));
});
$('pause').onclick = e => { paused = !paused; e.target.textContent = paused ? 'Resume' : 'Pause'; };
$('new').onclick = () => { sim.generate(++seed); history.length = 0; };
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(), canvas = renderer.domElement;
canvas.oncontextmenu = e => e.preventDefault();
canvas.onpointerdown = e => { if (e.button === 0) { painting = true; pointer = e; } };
canvas.onpointermove = e => pointer = e;
addEventListener('pointerup', () => painting = false);
function paint() {
  const r = canvas.getBoundingClientRect();
  mouse.set((pointer.clientX - r.left) / r.width * 2 - 1, -(pointer.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const hit = ray.intersectObject(land)[0];
  if (hit) sim.paint(hit.point.x + half, hit.point.z + half, +$('size').value, tool);
}

// Readouts
const history = [], g = $('graph').getContext('2d');
const KEYS = [['surface', '#2386d1'], ['soil', '#b07a3c'], ['ground', '#6b5bab'], ['cloud', '#8aa0ab']];
function stats() {
  const sum = a => a.reduce((x, y) => x + y, 0);
  const v = { surface: sum(sim.w), soil: sum(sim.s), ground: sum(sim.g), cloud: sim.vapour };
  const total = v.surface + v.soil + v.ground + v.cloud;
  KEYS.forEach(([k]) => $('v-' + k).textContent = Math.round(v[k]));
  $('v-total').textContent = total.toFixed(1);
  history.push(v); if (history.length > 240) history.shift();
  g.clearRect(0, 0, 240, 90);
  const max = Math.max(...history.flatMap(Object.values));
  for (const [k, c] of KEYS) {
    g.strokeStyle = c; g.lineWidth = 2; g.beginPath();
    history.forEach((p, i) => g.lineTo(i, 88 - p[k] / max * 86));
    g.stroke();
  }
}

let last = performance.now(), acc = 0, frame = 0;
renderer.setAnimationLoop(now => {
  acc += Math.min(0.1, (now - last) / 1000) * 30 * +$('speed').value; last = now;
  if (painting && pointer) paint();
  if (paused) acc = 0;
  for (let n = 0; acc >= 1 && n < 10; n++, acc--) sim.step();
  draw();
  if (frame++ % 10 === 0) stats();
  orbit.update();
  renderer.render(scene, camera);
});
