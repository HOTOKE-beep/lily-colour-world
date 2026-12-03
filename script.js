import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030405);

const camera = new THREE.PerspectiveCamera(
  40,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

camera.position.set(0, 0, 8);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

document.querySelector('#scene').appendChild(renderer.domElement);

// Lighting
scene.add(new THREE.AmbientLight(0xffffff, 1.2));

const light = new THREE.PointLight(0xffd6e8, 100, 30);
light.position.set(3, 4, 5);
scene.add(light);

// Flower group
const flower = new THREE.Group();
scene.add(flower);

// Petal geometry
function createPetal(angle, length, width, color) {
  const geometry = new THREE.BufferGeometry();
  const vertices = [];
  const indices = [];

  const rows = 30;
  const columns = 20;

  for (let i = 0; i <= rows; i++) {
    const t = i / rows;

    for (let j = 0; j <= columns; j++) {
      const u = (j / columns) * 2 - 1;

      const taper = Math.pow(Math.sin(Math.PI * t), 0.65);
      const w = width * taper * Math.sqrt(1 - u * u);

      const x = u * w;
      const y = t * length;
      const z = 0.35 * Math.sin(Math.PI * t)
        + 0.45 * u * u * Math.sin(Math.PI * t)
        - 0.12 * Math.sin(t * Math.PI * 2);

      vertices.push(x, y, z);

      if (i < rows && j < columns) {
        const a = i * (columns + 1) + j;
        const b = a + columns + 1;

        indices.push(a, b, a + 1);
        indices.push(b, b + 1, a + 1);
      }
    }
  }

  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(vertices, 3)
  );

  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const material = new THREE.MeshStandardMaterial({
    color,
    side: THREE.DoubleSide,
    roughness: 0.42,
    metalness: 0
  });

  const petal = new THREE.Mesh(geometry, material);

  petal.rotation.z = -angle;
  petal.rotation.x = -0.25;

  return petal;
}

// Six botanical petals
const colors = [
  0xffe9ef,
  0xf7dce8,
  0xfff1f4,
  0xeecbdc,
  0xffe4ec,
  0xf9d8e6
];

const petals = [];

for (let i = 0; i < 6; i++) {
  const petal = createPetal(
    (i * Math.PI * 2) / 6,
    2.7,
    0.85,
    colors[i]
  );

  petal.rotation.y = i * 0.04;
  flower.add(petal);
  petals.push(petal);
}

// Flower centre
const center = new THREE.Mesh(
  new THREE.SphereGeometry(0.22, 32, 32),
  new THREE.MeshStandardMaterial({
    color: 0xd9a34d,
    roughness: 0.65
  })
);

flower.add(center);

// Stamens
for (let i = 0; i < 6; i++) {
  const angle = (i / 6) * Math.PI * 2;

  const stamen = new THREE.Group();

  const stalk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.025, 0.85, 12),
    new THREE.MeshStandardMaterial({ color: 0xd8b66c })
  );

  stalk.position.y = 0.42;

  const anther = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0x9e7132 })
  );

  anther.position.y = 0.85;

  stamen.add(stalk, anther);
  stamen.rotation.z = angle;
  flower.add(stamen);
}

// Stem
const stem = new THREE.Mesh(
  new THREE.CylinderGeometry(0.045, 0.07, 4, 16),
  new THREE.MeshStandardMaterial({ color: 0x315d37 })
);

stem.position.y = -2;
flower.add(stem);

// Animation
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const t = clock.getElapsedTime();

  flower.rotation.y = Math.sin(t * 0.35) * 0.12;
  flower.rotation.x = Math.sin(t * 0.25) * 0.035;

  petals.forEach((petal, i) => {
    petal.rotation.y =
      Math.sin(t * 0.7 + i) * 0.035;
  });

  renderer.render(scene, camera);
}

animate();

// Responsive
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});
