import * as THREE from "three";

// 1. Create scene, Camera, and Rendering Setup
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector("#bg"),
});

renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
camera.position.setZ(30);

// 2. Creat a basic 3D object (Torus/Cube)
const geometry = new THREE.TorusGeometry(10, 3, 16, 100);
// Using MeshBasicMaterial with a wireframe for now so no lighting is needed. This will be changed to a more complex material later.
const material = new THREE.MeshBasicMaterial({ color: 0x00ff00, wireframe: true });
const torus = new THREE.Mesh(geometry, material);

scene.add(torus);

// 3. Animation Loop
function animate() {
  requestAnimationFrame(animate);

  // Rotate the torus for some basic animation
  torus.rotation.x += 0.01;
  torus.rotation.y += 0.005;
  torus.rotation.z += 0.01;

  renderer.render(scene, camera);
}

animate();

// 4. Handle window resizing
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});